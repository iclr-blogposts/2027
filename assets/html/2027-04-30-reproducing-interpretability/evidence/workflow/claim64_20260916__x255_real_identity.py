from pathlib import Path
import ast,json,hashlib,time,contextlib,os
import torch,transformers,peft
from transformers import AutoModelForSequenceClassification,AutoTokenizer
from peft import PeftConfig,PeftModel
# Publication copy: set this variable to the local research workspace.
R=Path(os.environ['INTERPRETABILITY_WORK_ROOT']); O=R/'claim64_20260916/X255';O.mkdir(exist_ok=True)
SRC=R/'audit_X255/repo/hedonicNeurons/final_top_cover.py'
A=R/'audit_X255/models/llama3_cqtr_adapter_bb10415a'
M=R/'audit_X171/models/llama31_8b_0e9e39f249a1'
D=R/'audit_X160/repo/data/Dolly/test.jsonl'
def sha(p):
 h=hashlib.sha256()
 with p.open('rb') as f:
  for b in iter(lambda:f.read(8*1024*1024),b''):h.update(b)
 return h.hexdigest()
def save(n,x):(O/n).write_text(json.dumps(x,ensure_ascii=False,indent=2))
def main():
 torch.set_num_threads(7);start=time.time()
 original=json.loads((A/'adapter_config.json').read_text());config=dict(original);config['base_model_name_or_path']=str(M)
 local=O/'adapter_local';local.mkdir(exist_ok=True);(local/'adapter_config.json').write_text(json.dumps(config,indent=2))
 for name in ['adapter_model.safetensors']:
  q=local/name
  if not q.exists():q.symlink_to(A/name)
 node=next(n for n in ast.parse(SRC.read_text()).body if isinstance(n,ast.FunctionDef) and n.name=='load_rankmistral')
 exact=ast.get_source_segment(SRC.read_text(),node);(O/'exact_load_function.py').write_text(exact+'\n')
 module=ast.Module(body=[node],type_ignores=[]);exec(compile(module,str(SRC),'exec'),globals())
 rows=[json.loads(x) for x in D.read_text().splitlines()[:8]];assert len(rows)==8 and all(isinstance(x['input'],str) for x in rows)
 save('inputs.json',rows)
 save('environment.json',{'source':str(SRC),'source_sha256':sha(SRC),'code_sha256':sha(Path(__file__)),'data':str(D),'data_sha256':sha(D),'original_adapter_config':original,'local_adapter_config':config,'adapter_weight_sha256':sha(A/'adapter_model.safetensors'),'model':str(M),'model_sha256':{p.name:sha(p) for p in M.iterdir() if p.is_file() and p.suffix in ['.json','.safetensors']},'torch':torch.__version__,'transformers':transformers.__version__,'peft':peft.__version__})
 base,lora,tok=load_rankmistral(str(local),torch.device('cuda:0'))
 layer=base.model.layers[9].mlp.down_proj
 identity={'base_is_lora_base_model_model':base is lora.base_model.model,'same_layer':layer is lora.base_model.model.model.layers[9].mlp.down_proj,'layer_has_adapter':hasattr(layer,'lora_A'),'layer_class':str(type(layer))}
 cache={}
 def hook(mod,args):cache['x']=args[0].detach().cpu().contiguous()
 h=layer.register_forward_pre_hook(hook);results=[]
 try:
  with torch.inference_mode():
   for i,row in enumerate(rows):
    enc=tok(row['input'],return_tensors='pt',truncation=True,max_length=256).to('cuda');acts={}
    for label,obj,disabled in [('base',base,False),('lora',lora,False),('disabled',lora,True)]:
     with lora.disable_adapter() if disabled else contextlib.nullcontext():obj(**enc)
     acts[label]=cache['x'].clone();assert torch.isfinite(acts[label]).all()
    torch.save({'input_ids':enc.input_ids.cpu(),'attention_mask':enc.attention_mask.cpu(),**acts},O/f'item_{i}.pt')
    delta=(acts['lora'].float()-acts['disabled'].float());ref=acts['lora'].float()
    results.append({'item':i,'input_sha256':hashlib.sha256(row['input'].encode()).hexdigest(),'input_tokens':int(enc.input_ids.shape[1]),'activation_shape':list(ref.shape),'base_lora_equal':torch.equal(acts['base'],acts['lora']),'base_lora_max_abs':float((acts['base'].float()-ref).abs().max()),'lora_disabled_max_abs':float(delta.abs().max()),'lora_disabled_relative_l2':float(delta.norm()/ref.norm()),'activation_sha256':sha(O/f'item_{i}.pt')})
    save('partial_results.json',{'identity':identity,'rows':results});print(i,results[-1],flush=True)
 finally:h.remove()
 save('results.json',{'identity':identity,'rows':results});save('exit.json',{'exit_code':0,'seconds':time.time()-start})
if __name__=='__main__':
 try:main()
 except Exception as e:save('exit.json',{'exit_code':1,'error':repr(e)});raise
