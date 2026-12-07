"""Build four native HTML/CSS figures from saved, frozen evidence. No JavaScript."""
from pathlib import Path
from html import escape as e
import json
P=Path(__file__).resolve().parents[1]
OUT=P/'native/figures';OUT.mkdir(parents=True,exist_ok=True)
D=json.loads((P/'interactive/evaluation_data.json').read_text())
F=json.loads((P/'editorial/figure_data_v12.json').read_text())

def css(n):
 p=f'nf-{n}'
 return f'''<style>
 .{p}{{--ink:#18344a;--teal:#087e87;--line:#d8e4e9;--muted:#526a78;background:#fff;color:var(--ink);font:16px/1.55 system-ui,-apple-system,Segoe UI,sans-serif;padding:24px;border:1px solid var(--line);border-radius:12px;margin:22px 0;overflow:hidden}}
 .{p} *{{box-sizing:border-box}}.{p} h3{{font-size:25px;line-height:1.25;margin:0 0 12px;color:var(--ink)}}.{p} h4{{font-size:19px;line-height:1.35;margin:20px 0 10px}}.{p} p{{margin:8px 0 15px}}.{p} a{{color:#066f7b;text-underline-offset:3px}}.{p} .{p}-muted{{font-size:14px;color:var(--muted)}}
 .{p} .{p}-switch{{border:0;padding:0;margin:20px 0;min-width:0}}.{p} .{p}-switch>legend{{font-size:14px;font-weight:650;color:var(--muted);margin-bottom:8px}}.{p} .{p}-radio{{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}}.{p} .{p}-tab{{display:inline-block;border:1px solid #bbced7;padding:9px 15px;margin:0 6px 8px 0;border-radius:7px;background:white;color:var(--ink);cursor:pointer;font-size:15px;font-weight:600}}.{p} .{p}-radio:checked+.{p}-tab{{background:var(--ink);border-color:var(--ink);color:white}}.{p} .{p}-radio:focus-visible+.{p}-tab{{outline:3px solid #cc8a34;outline-offset:3px}}.{p} .{p}-panel{{display:none;padding-top:12px}}.{p} .{p}-result{{background:#f0f7f8;border-left:4px solid var(--teal);padding:18px 20px;margin:12px 0 22px}}.{p} .{p}-big{{font-size:36px;line-height:1.2;font-weight:750;font-variant-numeric:tabular-nums;letter-spacing:-.8px}}.{p} .{p}-big small{{font-size:16px;font-weight:500;letter-spacing:0;display:inline-block;color:var(--muted)}}
 .{p} .{p}-bar{{display:grid;grid-template-columns:minmax(155px,1.3fr) minmax(90px,2fr) 95px;gap:12px;align-items:center;margin:17px 0}}.{p} .{p}-track{{height:25px;background:#edf2f5;border-radius:3px;position:relative}}.{p} .{p}-fill{{height:100%;background:var(--teal);border-radius:3px}}.{p} .{p}-value{{text-align:right;font-weight:700;font-variant-numeric:tabular-nums}}.{p} .{p}-bar-label{{font-size:15px}}.{p} .{p}-bar-label small{{display:block;font-size:14px;color:var(--muted)}}.{p} .{p}-axis{{display:flex;justify-content:space-between;font-size:14px;color:var(--muted);margin:4px 107px 12px 0;padding-left:calc((100% - 119px)*.394)}}
 .{p} details{{border-top:1px solid var(--line);padding:12px 0}}.{p} summary{{cursor:pointer;font-weight:650;line-height:1.5}}.{p} summary:focus-visible{{outline:3px solid #cc8a34;outline-offset:4px}}.{p} details[open]>summary{{color:#066f7b;margin-bottom:12px}}.{p} blockquote{{margin:12px 0;padding:12px 16px;border-left:3px solid #8bb7bf;background:#f6f9fa;overflow-wrap:anywhere;font-size:15px}}.{p} code{{font-size:14px;overflow-wrap:anywhere}}.{p} mark{{background:#fff0bc;color:inherit}}.{p} .{p}-cards{{border-top:1px solid var(--line);margin-top:16px}}.{p} .{p}-badge{{font-size:14px;font-weight:600;display:inline-block;background:#e9f3f4;color:#075e66;padding:2px 8px;border-radius:12px;margin-right:8px}}.{p} .{p}-stats{{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin:18px 0}}.{p} .{p}-stat{{padding:12px;background:#f5f8fa;border-bottom:3px solid #9bbdc5}}.{p} .{p}-stat strong{{display:block;font-size:27px}}.{p} .{p}-stat span{{font-size:14px}}.{p} .{p}-images{{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin:16px 0}}.{p} .{p}-images figure{{margin:0;border:1px solid var(--line);border-radius:6px;overflow:hidden}}.{p} .{p}-images img{{display:block;width:100%;height:230px;object-fit:contain;background:white}}.{p} .{p}-images figcaption{{padding:8px 12px;background:#f4f7f9;font-size:14px}}.{p} .{p}-labels{{display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin:14px 0}}.{p} .{p}-labels div{{padding:8px 12px;border:1px solid var(--line);font-size:14px}}.{p} .{p}-labels strong{{display:block;color:#244c61;font-size:15px}}.{p} .{p}-signed .{p}-track{{background:linear-gradient(90deg,#f5e9e7 0%,#f5e9e7 49.7%,#8b9fa9 49.7%,#8b9fa9 50.3%,#e7f2f2 50.3%)}}.{p} .{p}-signed .{p}-fill{{position:absolute;top:0}}.{p} .{p}-flow-number{{display:inline-flex;align-items:center;justify-content:center;width:34px;height:34px;border-radius:50%;background:#18344a;color:white;margin-right:10px;font-size:16px}}.{p} .{p}-step-output{{padding:10px 14px;background:#f0f7f8;border-left:3px solid #087e87;font-size:15px}}.{p} .{p}-filter-note{{margin:12px 0;color:var(--muted);font-size:14px}}
 @media(max-width:620px){{.{p}{{padding:18px 14px}}.{p} h3{{font-size:22px}}.{p} .{p}-big{{font-size:30px}}.{p} .{p}-bar{{grid-template-columns:1fr 85px;gap:7px}}.{p} .{p}-bar-label{{grid-column:1}}.{p} .{p}-track{{grid-column:1/-1;grid-row:2}}.{p} .{p}-value{{grid-column:2;grid-row:1}}.{p} .{p}-axis{{margin:4px 0 12px;padding-left:0}}.{p} .{p}-stats{{grid-template-columns:repeat(2,1fr)}}.{p} .{p}-images img{{height:170px}}.{p} .{p}-labels{{grid-template-columns:1fr}}.{p} .{p}-tab{{font-size:14px;padding:8px 11px}}}}
 </style>'''

def bar(n,label,v,maximum,text=None,color=None,note=''):
 p=f'nf-{n}';color=color or '#087e87'
 return f'<div class="{p}-bar"><div class="{p}-bar-label">{label}'+(f'<small>{note}</small>' if note else '')+f'</div><div class="{p}-track" aria-hidden="true"><div class="{p}-fill" style="width:{v/maximum*100:.8f}%;background:{color}"></div></div><div class="{p}-value">{text if text is not None else v}</div></div>'

def signed(n,label,v):
 p=f'nf-{n}';w=abs(v)/2.5*100;left=50 if v>=0 else 50-w
 return f'<div class="{p}-bar"><div class="{p}-bar-label">{label}</div><div class="{p}-track" aria-hidden="true"><div class="{p}-fill" style="left:{left}%;width:{w}%;background:{"#087e87" if v>=0 else "#b45f4e"}"></div></div><div class="{p}-value">{v:+.3f}</div></div>'

def switch(n,key,legend,options):
 p=f'nf-{n}';out=f'<fieldset class="{p}-switch"><legend>{legend}</legend>';rules=[]
 for i,(slug,label,html) in enumerate(options):
  ident=f'{p}-{key}-{slug}';panel=f'{ident}-panel'
  out+=f'<input class="{p}-radio" type="radio" name="{p}-{key}" id="{ident}"'+(' checked' if i==0 else '')+f'><label class="{p}-tab" for="{ident}">{label}</label>'
  rules.append(f'.{p} #{ident}:checked~#{panel}{{display:block}}')
 for slug,label,html in options:out+=f'<div class="{p}-panel" id="{p}-{key}-{slug}-panel">{html}</div>'
 return '<style>'+''.join(rules)+'</style>'+out+'</fieldset>'

def write(n,content):
 html=css(n)+f'<section class="nf nf-{n}" aria-label="Figure {n} interactive evidence">'+content+'</section>'
 assert '<script' not in html and '<iframe' not in html and '.svg"' not in html
 (OUT/f'figure-{n}.html').write_text(html)

steps=[('Choose a question','Start with a sentence in the paper that can be checked. For a code-correctness feature, ask whether its activations distinguish correct from incorrect code.','Return: the paper passage, the claim and the comparison that would answer it.'),('Match the materials','Follow the paper, author repositories and releases. Connect the code version, model, auxiliary weights, inputs, split and settings that belong to the same experiment.','Return: fixed identities and files, or the exact missing item that prevents the comparison.'),('Choose the comparison','Measurement (M): trace what the operation measures. Independence (I): follow information into selection and evaluation. Scope (G): compare settings and required outcomes. Causal comparisons (C): establish the states and component change.','Return: fixed inputs, conditions, endpoints, denominators and decision rules.'),('Run and keep the observations','The coordinating agent prepares the task; tool-using execution searches, inspects implementations or runs the experiment. Save per-input outputs and actual activations, alongside the environment and commands.','Return: individual observations, model-state checks, outputs and failure traces.'),('Check the result and draw the conclusion','Verify identities, row counts, paired conditions and aggregation. Follow the checked observations back to the claim and explain what they establish.','Return: support, limited support or a verified counterexample/defect; material, access, scope and evaluation gaps keep explicit outcomes.')]
workflow='<h3>Follow one question all the way to its evidence</h3><p>Open a step to see what the agent does and what another researcher receives.</p>'
for i,(title,body,output) in enumerate(steps,1):workflow+=f'<details'+(' open' if i==1 else '')+f'><summary><span class="nf-3-flow-number">{i}</span>{title}</summary><p>{body}</p><p class="nf-3-step-output">{output}</p></details>'
workflow+='<p class="nf-3-muted">Researchers define the question and permitted scope. The agent carries out the work; verification checks both the observations and the conclusion.</p><p><a href="downloads/interpretability-audit/SKILL.md">Read the reusable workflow</a> · <a href="EVIDENCE_INDEX.html#workflow">Inspect the saved task briefs</a></p>'
write(3,workflow)

labels={'M':'Measurement','I':'Independence','G':'Scope','C':'Causal comparisons'}
options=[]
for code,slug,name in [('D','defects','Verified defects'),('L','limits','Limited support')]:
 den=F['denominators'][code];counts=F['dimensions'][code];top='M' if code=='D' else 'G'
 content=f'<div class="nf-4-result"><div class="nf-4-big">{counts[top]} <small>/ {den} papers</small></div><p>{"Contain a measurement defect" if code=="D" else "Have a scope limitation"} · {counts[top]/den*100:.1f}% of this group</p></div>'
 for mode in ['M','I','G','C']:content+=bar(4,f'<strong>{mode}</strong> · {labels[mode]}',counts[mode],den,f'{counts[mode]} / {den}',note=f'{counts[mode]/den*100:.1f}%')
 content+='<div class="nf-4-axis"><span>0%</span><span>50%</span><span>100%</span></div>'
 options.append((slug,f'{name} · {den}',content))
write(4,'<h3>Two kinds of finding, two different responses</h3><p>Measurement problems call for repairing the comparison. Scope limits identify where a result can be used.</p>'+switch(4,'kind','Choose the group and its denominator',options)+'<details><summary>How are these counts defined?</summary><p>The defect view counts dimensions marked as established problems within the 125 defect cases. The limited-support view counts recorded limitations within the 61 limited-support cases. A paper can appear in more than one dimension.</p></details><p><a href="evidence/collection_final500.json">Inspect the 500-paper classifications</a></p>')

culture_options=[]
cul=D['CulTrace'];den=cul['denominator_each']
for chosen,label in [('original','Original culture'),('science','Science control'),('wrong_culture','Wrong culture')]:
 content=f'<div class="nf-5-result"><div class="nf-5-big">{cul[chosen]/den*100:.2f}%</div><p><strong>{cul[chosen]:,} / {den:,}</strong> input–layer records with answer-specific correspondence</p></div>'
 for key,name in [('original','Original culture'),('science','Science control'),('wrong_culture','Wrong culture')]:content+=bar(5,name,cul[key]/den*100,25,f'{cul[key]/den*100:.2f}%',color='#087e87' if key==chosen else '#8ba9ba',note=f'{cul[key]:,} / {den:,}')
 content+='<div class="nf-5-axis"><span>0%</span><span>12.5%</span><span>25%</span></div>'
 culture_options.append((chosen,label,content))
culhtml='<h4>How much decoded content corresponds to the answer?</h4><p>Each condition contains <strong>1,916 inputs × 32 layers = 61,312 records</strong>. Select a condition to inspect its count; all three stay visible for comparison.</p>'+switch(5,'culture','Input condition',culture_options)+'<p class="nf-5-muted">Fixed chart scale: 0–25% correspondence. These are fixed-rubric, model-assisted assessments of the saved decoded content.</p><a href="EVIDENCE_INDEX.html#evaluation_x253">CulTrace per-condition evidence</a>'

ratings=json.loads((P/'evidence/evaluation_X158/X158__ratings.json').read_text());assert len(ratings)==102
sage_names={'direct':'Direct match','partial':'Partial match','mismatch':'Mismatch','zero':'No activation evidence'}
counts={k:sum(r['fit']==k for r in ratings) for k in sage_names};assert counts=={'direct':65,'partial':9,'mismatch':24,'zero':4}
sagehtml='<h4>Does the description fit the activating text?</h4><p><strong>3 features · 102 activation-evidence cards.</strong> Choose a category, then open a card to read its original description, tokens and context.</p><div class="nf-5-stats">'+''.join(f'<div class="nf-5-stat"><strong>{counts[k]}</strong><span>{name}</span></div>' for k,name in sage_names.items())+'</div><fieldset class="nf-5-switch"><legend>Filter the 102 cards</legend>'
for i,(key,label) in enumerate([('all','All · 102')]+[(k,f'{v} · {counts[k]}') for k,v in sage_names.items()]):sagehtml+=f'<input class="nf-5-radio" type="radio" name="nf-5-card-filter" id="nf-5-card-{key}"'+(' checked' if i==0 else '')+f'><label class="nf-5-tab" for="nf-5-card-{key}">{label}</label>'
sagehtml+='<style>'+''.join(f'.nf-5 #nf-5-card-{key}:checked~.nf-5-cards>details:not(.nf-5-fit-{key}){{display:none}}' for key in sage_names)+'</style><div class="nf-5-cards">'
for r in ratings:
 evidence=''
 for row in r.get('evidence',[]):
  tok=str(row.get('token_exact',''));context=str(row.get('context_exact',''));escaped=e(context)
  if tok and tok in context:escaped=escaped.replace(e(tok),'<mark>'+e(tok)+'</mark>')
  evidence+=f'<p class="nf-5-muted">Token <code>{e(tok)}</code> · activation <strong>{e(str(row.get("activation","")))}</strong></p><blockquote>{escaped}</blockquote>'
 if not evidence:evidence='<p>No activating excerpt is recorded for this card.</p>'
 sagehtml+=f'<details class="nf-5-fit-{r["fit"]}" data-card-id="{e(r["id"])}"><summary><span class="nf-5-badge">{e(r["id"])}</span>{sage_names[r["fit"]]}</summary><p><strong>Feature description</strong></p><p>{e(r["explanation"])}</p>{evidence}</details>'
sagehtml+='</div></fieldset><p class="nf-5-muted">The categories are model-assisted assessments of the saved cards. Four very small nonzero background-response cards remain in their recorded category and retain their actual activation values.</p><a href="evidence/evaluation_X158/X158__ratings.json">Download all 102 card assessments</a>'
write(5,'<h3>What does the explanation actually describe?</h3>'+switch(5,'study','Explore the study',[('cultrace','CulTrace · decoded content',culhtml),('sage','SAGE · 102 cards',sagehtml)]))

strength_options=[]
for key,name in [('full','Full strength'),('half','Half strength')]:
 v=D['DPN_LE'][key]
 content=f'<div class="nf-6-result"><div class="nf-6-big">{v["trait"]:+.3f} <small>target trait</small></div><div class="nf-6-big">{v["fluency"]:+.3f} <small>fluency</small></div><p>Mean change from baseline · the same 459 questions</p></div><div class="nf-6-signed">'+signed(6,'Target trait',v['trait'])+signed(6,'Fluency',v['fluency'])+'</div><div class="nf-6-axis"><span>−1.25</span><span>0</span><span>+1.25</span></div>'
 strength_options.append((key,name,content))
dpnhtml='<h4>More target behavior, at what fluency cost?</h4><p>Switch between the two measured strengths. Both endpoints use the same <strong>459-question</strong> denominator and fixed <strong>−1.25 to +1.25</strong> score-change scale.</p>'+switch(6,'strength','Intervention strength',strength_options)+'<p class="nf-6-muted">Fixed-rubric, model-assisted scores on saved generations with a 400-token limit. Teal shows an increase; terracotta shows a decrease.</p><a href="EVIDENCE_INDEX.html#evaluation_x362">Inspect the paired DPN-LE results</a>'

pairs=json.loads((P/'evidence/evaluation_X185/human_join_20260922__joined30.json').read_text());assert len(pairs)==30
translations={'是':'Yes','否':'No','部分':'Partial','无法判断':'Uncertain'}
groups={'严格筛选':('strict','Strictly screened',10),'明确额外变化':('extra','Clear extra change',10),'仅部分额外变化':('partial','Partial extra change',8),'其余/不确定':('other','Other',2)}
imagehtml='<h4>Did the image edit isolate the intended property?</h4><p><strong>30 image pairs · one human annotator.</strong> Open a pair to inspect both published images, the original human labels and the joined feature-response scores. Pair 989 is expanded first.</p><div class="nf-6-stats"><div class="nf-6-stat"><strong>17</strong><span>Suitable selective controls</span></div><div class="nf-6-stat"><strong>7</strong><span>Partly suitable</span></div><div class="nf-6-stat"><strong>6</strong><span>Unsuitable</span></div><div class="nf-6-stat"><strong>30</strong><span>Purposefully selected pairs</span></div></div><fieldset class="nf-6-switch"><legend>Filter the image pairs by the recorded group</legend>'
for i,(key,label) in enumerate([('all','All · 30')]+[(v[0],f'{v[1]} · {v[2]}') for v in groups.values()]):imagehtml+=f'<input class="nf-6-radio" type="radio" name="nf-6-pair-filter" id="nf-6-pair-{key}"'+(' checked' if i==0 else '')+f'><label class="nf-6-tab" for="nf-6-pair-{key}">{label}</label>'
imagehtml+='<style>'+''.join(f'.nf-6 #nf-6-pair-{v[0]}:checked~.nf-6-cards>details:not(.nf-6-group-{v[0]}){{display:none}}' for v in groups.values())+'</style>'
imagehtml+='<details><summary>Compare the saved group means</summary><p class="nf-6-muted">TAPAS = response to added concepts minus response to removed concepts. The bars below use a common 0–1 scale.</p>'
for g in D['X185']['groups']:imagehtml+=f'<h4>{e(g["name"])}</h4>'+bar(6,'FBMP top 3',g['fbmp_top3'],1,f'{g["fbmp_top3"]:.2f}')+bar(6,'F1 top 1',g['f1_top1'],1,f'{g["f1_top1"]:.2f}',color='#557f9e')
imagehtml+='</details><div class="nf-6-cards">'
for r in sorted(pairs,key=lambda r:(r['pair_id']!=989,r['pair_id'])):
 ident=r['pair_id'];human=r['human_labels'];old=r['old_attribute'].split('::')[-1];new=r['new_attribute'].split('::')[-1];family=r['attribute_family'].removeprefix('has_').replace('_',' ');group=groups[r['group']][0]
 imagehtml+=f'<details class="nf-6-group-{group}" data-pair-id="{ident}"'+(' open' if ident==989 else '')+f'><summary><span class="nf-6-badge">Pair {ident}</span>{e(family.capitalize())}: {e(old)} → {e(new)}</summary><div class="nf-6-images">'
 for kind,label in [('orig','Published original'),('syn','Published edit')]:imagehtml+=f'<figure><img src="assets/x185_pairs/{ident:06d}_{kind}.png" alt="{label} for image pair {ident}" loading="lazy"><figcaption>{label}</figcaption></figure>'
 imagehtml+='</div><div class="nf-6-labels">'
 for key,label in [('目标变化成立','Intended change present'),('背景改变','Background changed'),('姿态/构图改变','Pose / composition changed'),('鸟身份/其他部位改变','Bird identity / other parts changed'),('适合作选择性对照','Suitable as a selective control')]:imagehtml+=f'<div>{label}<strong>{translations.get(human[key],e(str(human[key])))}</strong></div>'
 imagehtml+=f'<div>Recorded group<strong>{groups[r["group"]][1]}</strong></div></div><p>Saved TAPAS: <strong>{r["metrics"]["bmp_f0.5_top3.csv"]["tapas"]:.2f}</strong> (FBMP top 3) · <strong>{r["metrics"]["f1_top1.csv"]["tapas"]:.2f}</strong> (F1 top 1).</p>'
 if ident==796:imagehtml+='<p class="nf-6-muted">Includes the saved human correction for pair 796.</p>'
 imagehtml+='</details>'
imagehtml+='</div></fieldset><p class="nf-6-muted">Images: jokl/syncub, revision 9d4a42db1807f685c3222e26f64e998c79de5a8a. Human judgments and metric joins are preserved per pair.</p><a href="evidence/evaluation_X185/human_join_20260922__joined30.json">Download all 30 joined assessments</a>'
write(6,'<h3>Read the target effect with its context</h3>'+switch(6,'study','Explore the evaluation',[('dpn','DPN-LE · steering strength',dpnhtml),('images','Image pairs · 30 human labels',imagehtml)]))
for n in [3,4,5,6]:print(f'figure-{n}.html: {(OUT/f"figure-{n}.html").stat().st_size:,} bytes')
print('Validated: no script or iframe; 102 SAGE cards and 30 image-pair records generated.')
