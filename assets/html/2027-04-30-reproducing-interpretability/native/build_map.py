from pathlib import Path
import json, html
V=Path(__file__).resolve().parents[1]
d=json.loads((V/'interactive/sankey_data.json').read_text()); nodes=d['nodes']; links=d['links']
records={r['id']:r for r in json.loads((V/'evidence/collection_final500.json').read_text())['records']}
e=lambda x:html.escape(str(x or ''),quote=True)
names={'all':'All papers','entered':'Other code-branch cases','author':'Author-material gaps','N':'Outside code reproduction','S':'Supported claims','L':'Supported with limitations','D':'Counterexamples / defects','U':'Other final outcomes','aggregate':'Code and material outcomes'}
definitions=json.loads((V/'editorial/outcome_definitions.json').read_text())
dims={'M':'Measurement','I':'Independence','G':'Scope','C':'Causal comparison'}
groups=['all','S','L','D','U','aggregate']
positions={'all':(20,110),'entered':(325,40),'author':(325,322),'N':(325,407),'S':(650,30),'L':(650,101),'D':(650,190),'U':(650,307),'aggregate':(650,408)}
texts={'all':(['All papers'],52,252),'entered':(['Other code-branch','cases'],357,91),'author':(['Author-material gaps'],357,328),'N':(['Outside code','reproduction'],357,449),'S':(['Tested claim supported'],681,31),'L':(['Supported with','limitations'],681,96),'D':(['Counterexamples /','verified defects'],681,205),'U':(['Other final outcomes'],681,306),'aggregate':(['Code-entry /','material outcomes'],681,461)}
css='''
.nf-1{font:16px/1.55 system-ui,sans-serif;color:#20334a;border:1px solid #d9e4e9;border-radius:16px;padding:24px;background:#fff;box-sizing:border-box}
.nf-1 *{box-sizing:border-box}.nf-1 .nf1-kicker{font-size:12px;font-weight:750;letter-spacing:.12em;color:#087f8c;text-transform:uppercase}.nf-1 .nf1-title{font:700 28px/1.2 system-ui;margin:8px 0 10px}.nf-1 p{margin:10px 0}.nf-1 .nf1-muted{color:#607080;font-size:14px}
.nf-1>input{position:absolute;opacity:0;width:1px;height:1px}.nf-1 .nf1-tabs{display:flex;flex-wrap:wrap;gap:8px;margin:20px 0}.nf-1 .nf1-tabs label{cursor:pointer;border:1px solid #c4d6db;padding:9px 13px;border-radius:8px;background:#f5f9fa;font:600 14px/1.4 system-ui}.nf-1 .nf1-tabs label b{display:inline-block;margin-left:8px;font-size:17px}
.nf-1 .nf1-map{overflow-x:auto;border:1px solid #e0e8ec;border-radius:10px}.nf-1 svg{display:block;width:100%;min-width:830px;height:auto}.nf-1 svg text{font-family:system-ui,sans-serif}.nf-1 .nf1-view{display:none;margin-top:22px;padding-top:20px;border-top:1px solid #dce5e8}.nf-1 .nf1-view h3{font:700 23px/1.3 system-ui;margin:0 0 10px}.nf-1 .nf1-tiles{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:20px 0}.nf-1 .nf1-tile{padding:17px;border:1px solid #dbe7e9;border-radius:10px;background:#f4f9f9}.nf-1 .nf1-tile b{font-size:29px;display:block;color:#08747c}.nf-1 .nf1-tile span{font-size:14px}
.nf-1 .nf1-meaning{display:none;margin:0 0 18px;padding:16px 18px;border:1px solid #c6dce0;border-left:4px solid #087480;border-radius:9px;background:#f5fafb}.nf-1 .nf1-meaning h3{font:700 19px/1.3 system-ui;margin:0 0 8px}.nf-1 .nf1-meaning p{font-size:15px}.nf-1 .nf1-key{font-weight:600}.nf-1 .nf1-outcome-key{display:grid;grid-template-columns:1fr 1fr;gap:10px 18px;margin-top:14px}.nf-1 .nf1-outcome-key div{border-top:1px solid #d7e4e7;padding-top:10px}.nf-1 .nf1-outcome-key h4{font:650 15px/1.4 system-ui;margin:0 0 5px}.nf-1 .nf1-outcome-key p{font-size:14px;margin:0}.nf-1 .nf1-category-definition{padding:12px 16px;background:#f5fafb;border-bottom:1px solid #dce5e8;font-size:14px}.nf-1 .nf1-category-definition p{margin:6px 0}.nf-1 details{background:#fff;border:1px solid #d6e2e6;border-radius:9px;padding:0;margin:10px 0}.nf-1 summary{font:600 15px/1.5 system-ui;cursor:pointer;padding:13px 16px;color:#234a59}.nf-1 summary .nf1-count{float:right;padding-left:12px;color:#087480;font-size:18px}.nf-1 .nf1-category[open]>summary{background:#eaf4f4}.nf-1 .nf1-papers{padding:8px 14px}.nf-1 .nf1-record summary{font-size:14px;font-weight:550}.nf-1 .nf1-record .nf1-id{font-size:12px;background:#e9f0f3;padding:3px 5px;border-radius:4px;margin-right:8px}.nf-1 .nf1-record-body{padding:0 16px 16px;font-size:14px;overflow-wrap:anywhere}.nf-1 .nf1-record-body p{max-width:none}.nf-1 a{color:#087480}.nf-1 .nf1-defs{font-size:14px;display:flex;flex-wrap:wrap;gap:9px 22px;background:#f3f7fa;padding:14px;border-radius:8px}.nf-1 .nf1-note{padding:12px 15px;background:#f4f8fb;border-left:3px solid #7395ad;font-size:14px}
@media(max-width:650px){.nf-1 .nf1-outcome-key{grid-template-columns:1fr}.nf-1 .nf1-meaning{padding:12px}.nf-1{padding:15px}.nf-1 .nf1-title{font-size:23px}.nf-1 .nf1-tiles{grid-template-columns:1fr 1fr}.nf-1 .nf1-tabs label{font-size:13px;padding:7px 10px}.nf-1 .nf1-papers{padding:5px 7px}}
'''
for g in groups:
 css+=f'#nf1-{g}:checked~.nf1-meanings>.nf1-meaning-{g}{{display:block}}'
 css+=f'#nf1-{g}:checked~.nf1-tabs label[for="nf1-{g}"]{{background:#087480;color:white;border-color:#087480}}#nf1-{g}:focus-visible~.nf1-tabs label[for="nf1-{g}"]{{outline:3px solid #dfb34b}}#nf1-{g}:checked~.nf1-views>.nf1-view-{g}{{display:block}}'
 if g!='all':css+=f'#nf1-{g}:checked~.nf1-map .nf1-flow{{opacity:.05}}#nf1-{g}:checked~.nf1-map .nf1-flow.nf1-route-{g}{{opacity:.55}}'
svg=[f'<svg viewBox="0 0 940 580" role="img" aria-labelledby="nf1-svg-title nf1-svg-desc"><title id="nf1-svg-title">{nodes["all"]["count"]}-paper collection and outcomes</title><desc id="nf1-svg-desc">{nodes["entered"]["count"]} other code-branch cases; {nodes["author"]["count"]} author-material gaps above {nodes["N"]["count"]} outside code reproduction, merging into {nodes["aggregate"]["count"]}. Select an outcome using the controls above to highlight its route and inspect its papers.</desc>']
for x,t in [(20,'1 · Collection'),(325,'2 · Material route'),(650,'3 · Outcome')]:svg.append(f'<text x="{x}" y="18" font-size="13" font-weight="700" fill="#607080">{t}</text>')
out={};inc={}
for l in links:
 if l['source'] not in positions or l['target'] not in positions:continue
 sx,sy=positions[l['source']]; tx,ty=positions[l['target']];h=l['value']*.6;y1=sy+out.get(l['source'],0);y2=ty+inc.get(l['target'],0);x1=sx+16;mid=(x1+tx)/2;out[l['source']]=out.get(l['source'],0)+h;inc[l['target']]=inc.get(l['target'],0)+h
 classes=' '.join('nf1-route-'+g for g in groups[1:] if set(l['ids'])&set(nodes[g]['ids']))
 svg.append(f'<path class="nf1-flow {classes}" d="M{x1},{y1} C{mid},{y1} {mid},{y2} {tx},{y2} L{tx},{y2+h} C{mid},{y2+h} {mid},{y1+h} {x1},{y1+h}Z" fill="{nodes[l["target"]]["color"]}" opacity=".32"><title>{e(names[l["source"]])} → {e(names[l["target"]])}: {l["value"]}</title></path>')
for k,(x,y) in positions.items():
 n=nodes[k];lines,tx,ty=texts[k];svg.append(f'<rect x="{x}" y="{y}" width="16" height="{n["count"]*.6}" rx="2" fill="{n["color"]}"/>')
 for i,t in enumerate(lines):svg.append(f'<text x="{tx}" y="{ty+i*19}" font-size="16" font-weight="550" fill="#20334a">{e(t)}</text>')
 svg.append(f'<text x="{tx}" y="{ty+len(lines)*19+5}" font-size="22" font-weight="750" fill="{n["color"]}">{n["count"]}<tspan font-size="12" fill="#607080"> papers</tspan></text>')
svg.append('</svg>')
def record(r):
 status_words={'+':'supported','~':'condition-dependent','!':'specific problem','?':'evidence incomplete'}
 ds='; '.join(dict.fromkeys(x['code']+': '+status_words.get(x.get('symbol'), 'recorded') for x in r.get('dimensions',[]) if x.get('code')))
 focus=r['focal_claim_en']; finding=r['reason_en']
 assert focus.strip() and finding.strip(),r['id']
 label={'N':'Material search result','A':'Material search result','EX':'Scope decision','IE':'Evaluation result'}.get(r['disposition'],'Finding')
 if r['id'] in nodes['N_3']['ids']:label='Scope decision'
 if r['id'] in nodes['N_5']['ids']:label='Finding and material status'
 return f'<details class="nf1-record" id="paper-{e(r["id"])}"><summary><span class="nf1-id">{e(r["id"])}</span>{e(r["title"])}</summary><div class="nf1-record-body"><p><strong>{e(r["disposition_label"])}</strong>{" · "+e(ds) if ds else ""}</p><a href="{e(r["url"])}" target="_blank" rel="noopener">Read the original paper ↗</a><p><strong>Check focus</strong><br>{e(focus)}</p><p><strong>{label}</strong><br>{e(finding)}</p></div></details>'
def category(k):
 n=nodes[k];label=n['label'];tail=k.split('_',1)[-1]
 if all(x in dims for x in tail.split('+')):label=' + '.join(dims[x] for x in tail.split('+'))
 explanation=''
 if k in definitions['subcategories']:
  info=definitions['subcategories'][k]
  explanation=f'<div class="nf1-category-definition"><p>{e(info["definition"])}</p><p>{e(info["distinction"])}</p></div>'
 return f'<details class="nf1-category" data-category="{e(k)}"><summary><span class="nf1-count">{n["count"]}</span>{e(label)}</summary>'+explanation+'<div class="nf1-papers">'+''.join(record(records[i]) for i in n['ids'])+'</div></details>'
descs={'S':'Open a paper to read the tested claim and saved finding.','L':'The categories below identify the checks that define each recorded limitation. Each combination counts a paper once.','D':'The categories below identify the checks with a demonstrated problem. Each combination counts a paper once.','U':f'{nodes["U_policy"]["count"]} scope exclusions; {nodes["U_access"]["count"]+nodes["U_frozen"]["count"]} access or internal-condition cases; {nodes["U_human"]["count"]+nodes["U_mixed"]["count"]} insufficient-evaluation cases ({nodes["U_human"]["count"]} in the evaluation group and {nodes["U_mixed"]["count"]} with an additional object gap). Open a category for its definition.','aggregate':f'{nodes["author"]["count"]} author-material cases and {nodes["N"]["count"]} code-entry cases join here. The detailed reasons retain their original route.'}
meanings=['<div class="nf1-meaning nf1-meaning-all"><h3>What the outcome labels mean</h3><p>'+e(definitions['overview'])+'</p><div class="nf1-outcome-key">'+''.join(f'<div><h4>{e(names[g])} · {nodes[g]["count"]}</h4><p>{e(definitions["groups"][g]["definition"])}</p></div>' for g in groups[1:])+'</div></div>']
for g in groups[1:]:
 info=definitions['groups'][g]
 extra=f'<p>{descs[g]}</p>' if g=='U' else ''
 meanings.append(f'<div class="nf1-meaning nf1-meaning-{g}"><h3>{e(names[g])} · definition</h3><p>{e(info["definition"])}</p><p class="nf1-key">{e(info["distinction"])}</p>{extra}</div>')
views=['<div class="nf1-view nf1-view-all"><p class="nf1-muted">Select an outcome above to highlight its route and open its detailed categories and paper records.</p></div>']
for g in groups[1:]:
 cats=[l['target'] for l in links if l['source']==g]
 content=''.join(category(k) for k in cats)
 if g=='aggregate':content=f'<h4>Author-material gaps · {nodes["author"]["count"]}</h4>'+''.join(category(k) for k in cats if k.startswith('A_'))+f'<h4>Outside code reproduction · {nodes["N"]["count"]}</h4>'+''.join(category(k) for k in cats if k.startswith('N_'))
 dimension_legend='<div class="nf1-defs">'+''.join(f'<span><b>{k}</b> · {v}</span>' for k,v in dims.items())+'</div>' if g in ('S','L','D') else ''
 views.append(f'<div class="nf1-view nf1-view-{g}"><h3>{e(names[g])} · {nodes[g]["count"]}</h3><p>{descs[g]}</p>'+dimension_legend+content+'</div>')
out='<section class="nf nf-1"><style>'+css+f'</style><div class="nf1-kicker">Follow the evidence</div><div class="nf1-title">Where do the {nodes["all"]["count"]} papers lead?</div><p>Choose an outcome to highlight its route. Open a category, then a paper, to read the finding behind the count.</p>'
out+=''.join(f'<input type="radio" name="nf1-view" id="nf1-{g}"'+(' checked' if g=='all' else '')+'>' for g in groups)
out+='<div class="nf1-tabs">'+''.join(f'<label for="nf1-{g}">{"Overview" if g=="all" else e(names[g])}<b>{nodes[g]["count"]}</b></label>' for g in groups)+'</div><div class="nf1-meanings" aria-live="polite">'+''.join(meanings)+'</div><div class="nf1-map">'+''.join(svg)+'</div><p class="nf1-muted">Band width is proportional to the number of papers. On a narrow screen, scroll the map sideways.</p><div class="nf1-views">'+''.join(views)+'</div></section>'
assert '<script' not in out and '<iframe' not in out
(V/'native/figures/figure-1.html').write_text(out)
print(f'Built native map: {nodes["all"]["count"]} paper records, five outcome panels, proportional flows.')
