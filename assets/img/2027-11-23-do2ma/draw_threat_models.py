"""Draw the matching threat models of distributed optimization and multi-agent collaboration.

Run: python3 assets/img/2027-11-23-do2ma/draw_threat_models.py
Writes threat-models.svg next to this file and the interactive threat-models.html
under assets/html/2027-11-23-do2ma/. Hovering or focusing an element highlights its
counterpart in the other panel, as in the FedAvg and FoT/FoH workflow figure.
Only Python's standard library is used.
"""
from pathlib import Path
from html import escape
from draw_distributed_systems import server

OUT = Path(__file__).resolve().parent
HTML = OUT.parents[1] / 'html' / OUT.name
NAME = 'threat-models'
LABEL = 'Threat models in distributed optimization and multi-agent collaboration'
W, H = 1120, 384
BLACK = '#000000'
FONT = 'Arial, Helvetica, sans-serif'


def text(lines, x, y, size=15, weight=400):
    return ''.join(f'<text x="{x}" y="{y+i*21}" text-anchor="middle" font-family="{FONT}" font-size="{size}" font-weight="{weight}">{escape(t)}</text>' for i, t in enumerate(lines))


def group(body, match, label, extra=''):
    return f'<g class="match{extra}" data-match="{match}" tabindex="0" role="group" aria-label="{escape(label)}">{body}</g>'


def card(lines, x, y, w, h, match, bad=False):
    # A malicious participant is drawn inverted: black card, white text.
    fill = BLACK if bad else 'white'
    body = f'<rect class="card" x="{x}" y="{y}" width="{w}" height="{h}" rx="9" fill="{fill}" stroke="{BLACK}"/>'
    start = y+h/2-(len(lines)-1)*10.5+5
    body += text(lines, x+w/2, start)
    return group(body, match, ' '.join(lines), ' bad' if bad else '')


def path(points, match):
    d = 'M'+' L'.join(f'{x} {y}' for x, y in points)
    return f'<g class="match connector" data-match="{match}"><path d="{d}" fill="none" stroke="{BLACK}" stroke-width="1.5" stroke-linejoin="round" marker-end="url(#arrow)"/></g>'


PANELS = [
    dict(offset=0, title='Distributed Optimization', server='Server', client='Client',
         bad='Malicious client', data='Private data',
         poison=['1. Poison local data', 'and model updates'],
         craft=['2. Iteratively craft', 'uploaded updates'],
         curious=['3. Curious server', "infers clients'", 'private data']),
    dict(offset=574, title='Multi-Agent Collaboration', server='Server agent', client='Agent',
         bad='Malicious agent', data='Private task',
         poison=['1. Poison chains of', 'thought and reflections'],
         craft=['2. Revise traces into', 'a false memory'],
         curious=['3. Curious server agent', "infers agents'", 'private information']),
]

parts = []
for p in PANELS:
    x = lambda n: n+p['offset']
    parts.append(text([p['title']], x(273), 366, 22, 600))
    parts.append(group(text([p['server']], x(272), 44, 15, 600), 'server', p['server']))
    # Threat 3: honest participants upload, and a curious server infers what they hold.
    for cx in [68, 178]:
        parts.append(path([(x(cx), 274), (x(cx), 244)], '3'))
        parts.append(path([(x(cx), 206), (x(cx), 176), (x(272), 176), (x(272), 130)], '3'))
    parts.append(path([(x(251), 100), (x(226), 100)], '3'))
    # Threats 1 and 2: a malicious participant poisons its local work, then crafts what it uploads.
    parts.append(path([(x(423), 264), (x(423), 244)], '1'))
    parts.append(path([(x(423), 206), (x(423), 129)], '2'))
    parts.append(path([(x(320), 100), (x(294), 100)], '2'))
    parts.append(group(server(x(266), 100, .8), 'server', p['server']))
    parts.append(card(p['curious'], x(20), 59, 206, 82, '3'))
    parts.append(card(p['craft'], x(320), 71, 206, 58, '2'))
    for cx in [68, 178]:
        parts.append(card([p['client']], x(cx-48), 206, 96, 38, 'clients'))
        parts.append(card([p['data']], x(cx-48), 274, 96, 38, '3'))
    parts.append(card([p['bad']], x(348), 206, 150, 38, 'malicious', bad=True))
    parts.append(card(p['poison'], x(320), 264, 206, 58, '1'))

body = '\n'.join(parts)
# No external fonts, scripts, images, or libraries are required by the web figure.
style = '''
text { fill: #000000; }
.bad text { fill: #ffffff; }
.match { outline: none; }
.match text, .match rect, .match path { transition: fill .15s, stroke .15s, filter .15s; }
.match.active text { fill: #2563eb; }
.match.active [stroke] { stroke: #2563eb; }
.match.active .card { fill: #eff6ff; filter: drop-shadow(0 2px 4px #2563eb25); }
.match.active.connector path { marker-end: url(#arrow-blue); }
@media (prefers-reduced-motion: reduce) { .match * { transition: none; } }
'''
defs = '''<defs><marker id="arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 L8 4 L0 8 Z" fill="#000000"/></marker><marker id="arrow-blue" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 L8 4 L0 8 Z" fill="#2563eb"/></marker></defs>'''
svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}" role="img" aria-label="{LABEL}"><style>{style}</style>{defs}<rect width="100%" height="100%" fill="white"/>{body}</svg>'
(OUT/f'{NAME}.svg').write_text(svg)
script = '''
const items = [...document.querySelectorAll('[data-match]')];
function highlight(key) {
  items.forEach(item => item.classList.toggle('active', item.dataset.match === key));
}
items.forEach(item => {
  item.addEventListener('pointerenter', () => highlight(item.dataset.match));
  item.addEventListener('pointerleave', () => highlight(document.activeElement?.dataset.match));
  item.addEventListener('focus', () => highlight(item.dataset.match));
  item.addEventListener('blur', () => highlight(null));
});
'''
(HTML/f'{NAME}.html').write_text(f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Threat models</title><style>html,body{{margin:0;background:white}}svg{{display:block;width:100%;height:auto}}</style></head>
<body>{svg}<script>{script}</script></body></html>''')
print('Wrote threat-models.svg and the interactive threat-models.html.')
