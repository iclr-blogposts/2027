from pathlib import Path
import json,xml.etree.ElementTree as ET
V=Path(__file__).resolve().parents[1]
d=json.loads((V/'editorial/figure_data_v12.json').read_text())
p=V/'assets/findings_v12.svg';ET.register_namespace('','http://www.w3.org/2000/svg');tree=ET.parse(p);root=tree.getroot();ns={'s':'http://www.w3.org/2000/svg'}
texts=root.findall('.//s:text',ns)
for t in texts:
 text=t.text or ''
 if 'records with a counterexample or defect' in text:t.text=f"{d['denominators']['D']} records with a counterexample or defect"
 if 'records supported with limitations' in text:t.text=f"{d['denominators']['L']} records supported with limitations"
 if text.startswith('Measurement: '):t.text=f"Measurement: {d['dimensions']['D']['M']} of {d['denominators']['D']} defect records. Scope: {d['dimensions']['L']['G']} of {d['denominators']['L']} limited-support records."
 if t.get('y')=='436' and t.get('x') in ('464','1009'):t.text=str(d['denominators']['D' if t.get('x')=='464' else 'L'])
for group,codes,x,tx in [('D',['M','I','C','G'],'179','480'),('L',['G','C','M','I'],'724','1025')]:
 for i,c in enumerate(codes):
  val=d['dimensions'][group][c];den=d['denominators'][group]
  label=next(t for t in texts if t.get('x')==tx and t.get('y')==str(230+55*i));label.text=str(val)
  bars=[r for r in root.findall('.//s:rect',ns) if r.get('x')==x and r.get('y')==str(212+55*i) and r.get('fill') in ('#705584','#307971')]
  assert len(bars)==1;bars[0].set('width',f'{285*val/den:.3f}');bars[0].set('data-dimension',group+'-'+c)
root.find('s:desc',ns).text=f"Established defect dimensions among {d['denominators']['D']} records and recorded limitation dimensions among {d['denominators']['L']} records."
tree.write(p,encoding='unicode')
print('Static dimension chart updated from current records.')
