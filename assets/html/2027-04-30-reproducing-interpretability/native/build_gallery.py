from pathlib import Path
import json,re
P=Path(__file__).resolve().parents[1]
layout=json.loads((P/'editorial/figure_layout.json').read_text())
titles={item['number']:item['title'] for item in layout}
parts=['''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>V16.1 · Native interactive figures</title><style>html{scroll-behavior:auto}body{margin:0;background:#f4f7f9;color:#20334a;font:17px/1.6 system-ui,sans-serif}main{max-width:1120px;margin:auto;padding:32px 20px}h1{font-size:34px;line-height:1.2}nav{display:flex;flex-wrap:wrap;gap:10px;margin:24px 0}nav a{padding:7px 12px;background:white;border:1px solid #cadbe0;border-radius:6px;color:#176b75;text-decoration:none}.gallery-item{margin:50px 0;scroll-margin-top:20px}.gallery-item>h2{font-size:17px;color:#617788;text-transform:uppercase;letter-spacing:.06em}.nf h3{font-family:system-ui,sans-serif}.nf{max-width:100%;box-sizing:border-box}a{color:#087480}.nf-motivation img{display:block;width:100%;height:auto}.nf-motivation .figure-tools{display:flex;gap:20px;font-size:14px;padding:12px 0}</style></head><body><main><p><a href="ICLR_Blog_EN_V16_1.html">← Read the full blog</a></p><h1>Explore the figures</h1><p>Choose a condition, follow a result, or open the evidence behind it.</p><nav>''']
parts+=['<a href="#gallery-'+str(i)+'">'+str(i)+' · '+t+'</a>' for i,t in titles.items()]
parts+=['<a href="#gallery-matrix">Related work</a></nav>']
for item in layout:
 i=item['number'];t=item['title']
 fragment=(P/'native/figures'/(item['fragment']+'.html')).read_text()
 fragment=re.sub(r'Figure \d+ interactive evidence',f'Figure {i} interactive evidence',fragment)
 parts+=['<section class="gallery-item" id="gallery-'+str(i)+'"><h2>Figure '+str(i)+' · '+t+'</h2>',fragment,'</section>']
parts+=['<section class="gallery-item" id="gallery-matrix"><h2>Related work</h2>',(P/'native/figures/matrix.html').read_text(),'</section></main></body></html>']
(P/'原生交互图集.html').write_text(''.join(parts))
