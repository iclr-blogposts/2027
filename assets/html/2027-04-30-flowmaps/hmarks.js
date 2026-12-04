// Horizontal marks: a thick orange dashed line from the x axis to a point, labelled on the axis.
// Shared by every widget that marks x / F(x, s, t) on a trajectory.
//
//   const hm = hmarks(svg, ML, ['x', 'F(x, s, t)']);   // create before the dots so the dashes sit beneath them
//   hm.set([{ x: px, y: py }, { x: qx, y: qy, show: false }]);   // one entry per label, same order
//
// The end point's mark, F(x, s, t), is red; every other mark orange. Colours are applied as
// CSS classes (`hmark-l`/`hmark-t` + a role class) so they follow the active colour scheme live
// (see theme.css). Labels are right-aligned just left of the axis; when two get closer than `gap`
// px they are pushed apart. `fontSize` (px) defaults to 13; pass a larger gap with a larger font.
// `make(lab, attrs)` may supply a custom label element (e.g. one typeset by MathJax); it must
// append the element to `svg` and support setAttribute('x'|'y'|'visibility').
function hmarks(svg, axisX, labels, gap = 14, fontSize = 13, make) {
  const NS = 'http://www.w3.org/2000/svg';
  const mk = (tag, attrs) => {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    svg.appendChild(e);
    return e;
  };
  const items = labels.map(lab => {
    const role = lab === 'F(x, s, t)' ? 'hmark-end' : 'hmark-orange';
    const line = mk('line', { class: 'hmark-l ' + role, 'stroke-width': 2, 'stroke-dasharray': '6 4' });
    const attrs = { class: 'hmark-t ' + role, 'font-size': fontSize, 'font-style': 'italic', 'text-anchor': 'end' };
    const text = make ? make(lab, attrs) : mk('text', attrs);
    if (!make) text.textContent = lab;
    return { line, text };
  });
  function set(points) {
    const shown = [];
    items.forEach((it, i) => {
      const p = points[i] || {};
      const on = p.show !== false && p.x !== undefined;
      it.line.setAttribute('visibility', on ? 'visible' : 'hidden');
      it.text.setAttribute('visibility', on ? 'visible' : 'hidden');
      if (!on) return;
      it.line.setAttribute('x1', axisX); it.line.setAttribute('x2', p.x);
      it.line.setAttribute('y1', p.y); it.line.setAttribute('y2', p.y);
      shown.push({ it, y: p.y + fontSize * 0.3 });
    });
    shown.sort((a, b) => a.y - b.y);
    for (let i = 1; i < shown.length; i++) shown[i].y = Math.max(shown[i].y, shown[i - 1].y + gap);
    for (const s of shown) { s.it.text.setAttribute('x', axisX - 8); s.it.text.setAttribute('y', s.y); }
  }
  return { set, items };
}
