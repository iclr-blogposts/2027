from pathlib import Path
import json,html,textwrap,base64
V=Path(__file__).resolve().parents[1];W=V.parent;A=V/'assets';I=V/'interactive';I.mkdir(exist_ok=True)
INK='#20334a';MUTED='#5b6c7e';TEAL='#087f8c';GOLD='#af6b21';BLUE='#3c69ad';RED='#bc4b4b';PURPLE='#7951a2'
esc=html.escape
class SVG:
 def __init__(self,w,h,title):
  self.w=w;self.h=h;self.p=[f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}" role="img" aria-label="{esc(title)}"><title>{esc(title)}</title><rect width="100%" height="100%" fill="white"/><style>text{{font-family:Arial,Helvetica,sans-serif}} .node{{cursor:pointer}} .node:hover rect{{stroke:#152c42;stroke-width:3}}</style>']
 def text(self,x,y,t,s=24,c=INK,b=400,anchor='start'): self.p.append(f'<text x="{x}" y="{y}" fill="{c}" font-size="{s}" font-weight="{b}" text-anchor="{anchor}">{esc(str(t))}</text>')
 def rect(self,x,y,w,h,c,r=6):self.p.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{c}" rx="{r}"/>')
 def line(self,x1,y1,x2,y2,c='#dce4eb',sw=1):self.p.append(f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{c}" stroke-width="{sw}"/>')
 def path(self,d,c,opacity=1):self.p.append(f'<path d="{d}" fill="{c}" opacity="{opacity}"/>')
 def lines(self,x,y,t,width=48,s=22,c=MUTED,gap=30):
  for i,line in enumerate(textwrap.wrap(t,width)):self.text(x,y+i*gap,line,s,c)
 def save(self,p):p.write_text(self.string())
 def string(self):return '\n'.join(self.p+['</svg>'])

# Keep the user's four-column layout and its exact ID partition; update final-disposition labels.
d=json.loads((I/'sankey_data.json').read_text());nodes=d['nodes'];links=d['links']
labs={'all':'All papers','entered':'Other code-branch cases','author':'Author-material closeouts','N':'Outside code reproduction','S':'Tested claim supported','L':'Supported with limitations','D':'Counterexample / verified defect','U':'Additional final dispositions','S_detail':'Tested claim supported',
'L_scope_text':'Scope boundary recorded in assessment','U_human':'Insufficient evaluation evidence','U_policy':'Excluded by study scope','U_access':'Author-side access unavailable','U_frozen':'Internal author conditions unavailable','U_mixed':'Evaluation + object gap','aggregate':'Code-entry / material outcomes',
'A_0':'Inputs, evaluation or method settings','A_1':'Weights or intermediate artifacts','A_2':'Core implementation or internal model','A_3':'Run-to-result mapping','A_4':'Historical timing / independence',
'N_0':'Paper-specific code or runner not located','N_1':'Broken or inaccessible entry point','N_2':'Promised future release; not obtained','N_3':'Outside target empirical scope','N_4':'Empty or placeholder repository','N_5':'Data available; analysis code missing','N_6':'Private, review-hidden or request-only','N_7':'Third-party / generic upstream code only','N_8':'Unreleased internal model / environment','N_9':'Withdrawn; execution objects unavailable','N_10':'Candidate repository is a different paper','N_11':'Paper source or static display only'}
for k,n in nodes.items():
 n['label']=labs.get(k,k.split('_',1)[-1].replace('+',' + '));n['count']=len(n['ids'])
groups={k:[l['target'] for l in links if l['source']==k] for k in ['S','L','D','U','aggregate']}
pos={};scale=2.15;y=145
for g,children in groups.items():
 start=y
 for k in children:pos[k]=[1210,y];y+=nodes[k]['count']*scale+29
 end=y-29;pos[g]=[770,(start+end-nodes[g]['count']*scale)/2];y+=38
H=int(y+100)
top=pos['S_detail'][1];upper_end=max(pos[k][1]+nodes[k]['count']*scale for k in groups['U'])
pos['entered']=[375,(top+upper_end-nodes['entered']['count']*scale)/2]
gstart=pos['aggregate'][1];pos['author']=[375,gstart];pos['N']=[375,gstart+nodes['author']['count']*scale+55]
pos['all']=[65,(145+H-160-500*scale)/2]
f=SVG(1900,H,'500-paper evidence map: final dispositions and detailed reasons')
f.text(55,48,'500 PAPERS / FINAL DISPOSITIONS',24,TEAL,700)
for x,t in [(65,'1 · Collection'),(375,'2 · Material route'),(770,'3 · Outcome'),(1210,'4 · Detailed category')]:f.text(x,98,t,23,INK,700)
offset_out={k:0 for k in nodes};offset_in={k:0 for k in nodes}
for l in sorted(links,key=lambda l:(pos[l['source']][0],pos[l['source']][1],pos[l['target']][1])):
 s,t=l['source'],l['target'];x1,y1=pos[s];x2,y2=pos[t];w=l['value']*scale;y1+=offset_out[s];y2+=offset_in[t];offset_out[s]+=w;offset_in[t]+=w;x1+=18
 mid=(x1+x2)/2;path=f'M{x1},{y1} C{mid},{y1} {mid},{y2} {x2},{y2} L{x2},{y2+w} C{mid},{y2+w} {mid},{y1+w} {x1},{y1+w} Z'
 f.path(path,nodes[t]['color'],.29)
for k,n in nodes.items():
 x,y0=pos[k];h=n['count']*scale;f.p.append(f'<g class="node" data-node="{k}" tabindex="0" role="button" aria-label="{esc(n["label"])}: {n["count"]} papers"><title>{esc(n["label"])} · {n["count"]} papers</title>');f.rect(x,y0,18,h,n['color'],0)
 if x==1210:
  f.text(x+30,y0+h/2+7,f'{n["label"]} · {n["count"]}',21)
 else:
  lines=textwrap.wrap(n['label'],23);ty=y0+h/2-14*len(lines)
  f.rect(x+23,ty-23,282,31*(len(lines)+1),'#ffffffee',5)
  for j,line in enumerate(lines):f.text(x+32,ty+j*29,line,22,INK,600)
  f.text(x+32,ty+len(lines)*29,str(n['count']),26,n['color'],700)
 f.p.append('</g>')
f.text(55,H-65,'M · Measurement    I · Independence    G · Scope    C · Causal comparison',22,INK,600)
f.text(55,H-30,f'Every flow uses one linear scale. Each paper has one terminal category. {json.loads((V/"evidence/collection_final500.json").read_text())["counts"]["A"]} author closeouts = {nodes["author"]["count"]} + {nodes["U_access"]["count"]} + {nodes["U_frozen"]["count"]}.',21,MUTED)
f.save(A/'sankey_500_en.svg')
assert all(abs(offset_out[k]-nodes[k]['count']*scale)<1e-6 for k in nodes if offset_out[k])
assert all(abs(offset_in[k]-nodes[k]['count']*scale)<1e-6 for k in nodes if offset_in[k])
term=[k for k in nodes if not any(l['source']==k for l in links)];ids=[i for k in term for i in nodes[k]['ids']];assert len(ids)==len(set(ids))==500
