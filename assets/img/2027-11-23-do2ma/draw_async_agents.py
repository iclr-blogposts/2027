"""Draw synchronous versus asynchronous collaboration between a server agent and client agents.

Run: python3 assets/img/2027-11-23-do2ma/draw_async_agents.py
Writes async-client-agents.svg as an editable vector; only Python's standard library is used.

Each row is a timeline. Client agents differ in speed: in the synchronous panel the
fast ones wait for the slowest before the server agent produces the next version; in
the asynchronous panel the server agent produces a new version whenever one arrives.
"""
from pathlib import Path
from html import escape
from draw_distributed_systems import rect, line, circle

OUT = Path(__file__).resolve().parent
NAME = 'async-client-agents'
TITLE = ('Synchronous collaboration, where fast client agents wait for the slowest one, and '
         'asynchronous collaboration, where the server agent updates whenever a client agent finishes')
W, H, PANEL = 1120, 326, 560
INK, WAIT = '#000000', '#dcdcdc'
FONT = 'Arial, Helvetica, sans-serif'
X0, XEND = 160, 516  # start of the timelines and tip of their arrows
SERVER_Y = 48
# (label, speed, row y, pixels of timeline one local task takes)
AGENTS = [
    ('Client agent 1', 'fast', 118, 124),
    ('Client agent 2', 'medium', 180, 186),
    ('Client agent 3', 'slow', 242, 310),
]
SLOWEST = max(a[3] for a in AGENTS)


def text(s, x, y, size=15, weight=400, anchor='middle'):
    return f'<text x="{x}" y="{y}" text-anchor="{anchor}" font-family="{FONT}" font-size="{size}" font-weight="{weight}" fill="{INK}">{escape(s)}</text>'


def arrow(x1, y1, x2, y2):
    return f'<path d="M{x1} {y1} L{x2} {y2}" fill="none" stroke="{INK}" stroke-width="1.5" marker-end="url(#arrow)"/>'


def dot(x, y):
    return circle(x, y, 4, INK)


def version(x, number):
    # A numbered circle on the server row: one version of the shared state.
    return (f'<circle cx="{x}" cy="{SERVER_Y}" r="13" fill="white" stroke="{INK}" stroke-width="1.5"/>'
            + text(str(number), x, SERVER_Y + 5, 14))


def row_label(name, note, y):
    return text(name, 138, y - 3, anchor='end') + text(note, 138, y + 15, 14, anchor='end')


def upload(x, rows, number):
    # The listed rows hand in their result at time x; the server agent produces a new version.
    return (arrow(x, max(rows), x, SERVER_Y + 15)
            + ''.join(dot(x, y) for y in rows)
            + version(x, number))


def frame():
    s = row_label('Server agent', 'version', SERVER_Y)
    for name, speed, y, _ in AGENTS:
        s += row_label(name, speed, y) + arrow(X0, y, XEND, y)
    s += text('time', XEND, AGENTS[-1][2] + 22, 14, anchor='end')
    # Version 0 is handed to every client agent at the start.
    s += line(X0, SERVER_Y + 13, X0, AGENTS[-1][2], INK, 1.5)
    return s + ''.join(dot(X0, a[2]) for a in AGENTS) + version(X0, 0)


def synchronous():
    s = frame()
    for _, _, y, took in AGENTS:
        if took < SLOWEST:
            width = SLOWEST - took - 10  # stop short of the upload line
            s += rect(X0 + took, y - 11, width, 22, 4, WAIT, INK, 1)
            s += text('wait', X0 + took + width / 2, y + 5, 14)
    return s + upload(X0 + SLOWEST, [a[2] for a in AGENTS], 1)


def asynchronous():
    # Every client agent restarts as soon as it finishes, so arrivals interleave.
    arrivals = sorted((k * took, y) for _, _, y, took in AGENTS
                      for k in range(1, 9) if k * took <= SLOWEST)
    return frame() + ''.join(upload(X0 + t, [y], n) for n, (t, y) in enumerate(arrivals, 1))


def main():
    panels = [('Synchronous', synchronous()), ('Asynchronous', asynchronous())]
    body = ''.join(f'<g transform="translate({i * PANEL},0)">{drawing}{text(title, 286, 306, 22, 600)}</g>'
                   for i, (title, drawing) in enumerate(panels))
    defs = (f'<defs><marker id="arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto">'
            f'<path d="M0 0 L8 4 L0 8 Z" fill="{INK}"/></marker></defs>')
    svg = (f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}" role="img" aria-labelledby="title">'
           f'<title id="title">{escape(TITLE)}</title>{defs}<rect width="100%" height="100%" fill="white"/>{body}</svg>\n')
    (OUT / f'{NAME}.svg').write_text(svg)
    print(f'Wrote {NAME}.svg')


if __name__ == '__main__':
    main()
