from common import *
import sys,numpy as np,tarfile,subprocess
checks=[]
def check(task,name,value):checks.append(dict(task=task,name=name,passed=bool(value)))
for id in ['X187','X246','X048','X105','X283','X262']:
 try:
  o=P/'results'/id;fn=o/('completion.json' if id=='X105' else 'result.json');r=json.loads(fn.read_text());check(id,'result and identity exist',(o/'identity.json').is_file())
  if id=='X187':
   a=np.load(o/'activations.npz');A=a['author']>0;B=a['canonical']>0;check(id,'400 finite saved actual activations',len(a['hidden'])==400 and all(np.isfinite(a[k]).all() for k in a.files));check(id,'per-question counts',all(int(A[i].sum())==v['author_active'] and int(B[i].sum())==v['canonical_active'] for i,v in enumerate(r['records'])))
  elif id=='X246':check(id,'8 conditions and exact restoration',len(r['conditions'])==8 and all(len(v)==6 for v in r['conditions'].values()) and all(r['weight_restoration_exact'].values()) and r['final_restored']==r['conditions']['baseline'])
  elif id=='X048':
   ids={x['index'] for x in r['records']};check(id,'full denominator and 24 measurements per valid pair',len(ids)==r['included_pairs'] and len(r['records'])==24*len(ids) and len(ids)+len(r['excluded'])==r['published_pairs']);check(id,'finite measurements',all(np.isfinite([v[k] for k in ['local','downstream','next_token_kl']]).all() for v in r['records']));check(id,'full patch propagates to corrupt reference',all(abs(v['downstream']-v['corrupt'])<1e-4 for v in r['records'] if v['mode']=='full'));check(id,'saved activation coverage',len(list((o/'activations').glob('*.npz')))==len(ids))
  elif id=='X105':check(id,'distinct paired layer/position rows',r['rows']==r['unique_keys'] and r['rows']==64*len(r['positions']))
  elif id=='X283':
   check(id,'208 paired records',len(r['records'])==208 and len({v['id'] for v in r['records']})==208)
   for condition,s in r['summary'].items():check(id,condition+' correct count',sum(v['scores'][condition][v['dimension']]==v['gold'] for v in r['records'])==s['correct'])
  elif id=='X262':
   for c,v in r['conditions'].items():check(id,c+' finite probabilities and score',np.isfinite(v['probabilities']).all() and sum(x==y for x,y in zip(v['predictions'],r['labels']))==v['correct'])
 except Exception as e:checks.append(dict(task=id,name='read/validation',passed=False,error=repr(e)))
write(P/'verification.json',dict(job=os.environ['SLURM_JOB_ID'],checks=checks,passed=sum(x['passed'] for x in checks),failed=sum(not x['passed'] for x in checks)))
# Preserve successful and failed traces together; terminal job success is recorded separately.
files=[p for p in P.rglob('*') if p.is_file() and p.suffix not in ['.gz','.pyc'] and p.name not in ['hashes.json','archive_receipt.json']]
write(P/'hashes.json',{str(f.relative_to(P)):sha(f) for f in files})
archive=P/'results_and_traces.tar.gz'
with tarfile.open(archive,'w:gz') as t:
 for f in files+[P/'hashes.json']:t.add(f,arcname=str(f.relative_to(P)))
write(P/'archive_receipt.json',dict(job=os.environ['SLURM_JOB_ID'],sha256=sha(archive),bytes=archive.stat().st_size,verification_failed=sum(not x['passed'] for x in checks)))
assert all(x['passed'] for x in checks),checks
