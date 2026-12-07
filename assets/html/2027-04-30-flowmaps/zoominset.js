// Zoom inset: a small copy of the main plot, magnified around a point of interest and drawn in its own <svg>, with
// the same marks as the main plot: each x value as a short orange dashed mark just outside the frame's right edge,
// labelled right of it (nothing drawn across the inside of the frame),
// black dashed verticals down to the t axis (labelled below it), the velocity arrow and its label, and the dots.
// The time axis is stretched by zoomT and the state axis by zoomX (default 1, i.e. a zoom along t only).
//
//   const zi = zoomInset(insetSvg, { pxT, pxX, zoomT: 3, dt, area: { x0, y0, x1, y1 },
//                                    paths: [{ path, cls }], hlabels: ['x', ...] });
//   zi.update(tc, xc, { hmarks: [[t, x], ...], guides: [{ t, x, label }], arrow: { from: [t, x], to: [t, x] },
//                       dot: [t, x], vlabel: 'v(x)' });
//
// pxT / pxX: main-plot pixels per unit of time / state; area: the inset's plot rectangle (margins hold the labels);
// paths: per-grid-step state arrays (like `main`); hlabels: one label per hmarks entry, in the same order;
// labelSide: 'right' (default) or 'left', the side of the frame the x marks and their labels go on;
// link: { svg, stx, sy } (the main plot's svg and its time / state to px maps): a dashed line from the dot on the main
// plot to the frame (the inset svg must sit in that svg, 1:1);
// arrowMarker: marker id for the velocity arrow's head (default 'ah-orange');
// hclass: optional role class per hlabel (e.g. 'hmark-green'); default orange, end point red;
// hdash: also draw each x mark as a dashed line across the frame, from its edge to the point (for a main plot without marks).
// update(tc, xc, items): items.paths adds trajectories for this frame only ({ path, cls, from }: drawn from grid index from); items.dots adds extra dots
// ({ t, x, cls }); items.zoomX overrides opts.zoomX for this frame; items.dotCls: the main dot's class (default 'dot'); items.lines (optional marker id, shrink px at
// both ends, label at the middle's height with labelCls: outside the frame, or inside left of it with inside: true (inside: 'right' puts it
// on the right of the segment instead), or centred under it with below: true; edge: px out from the marks' edge, to draw
// it outside the frame at that fixed x, e.g. a vertical arrow between two x marks) adds plain segments ({ from: [t, x], to: [t, x], cls }); hlabels with no entry in
// items.hmarks are hidden. The velocity label (items.vlabel) is drawn last, placed clear of the segments and their labels;
// items.vlabelAlong instead puts it on the arrow, rotated to it (true, or { at, off } to move it along the line and lift
// it off it: see placeLabelAlong).
// Needs labelplace.js.
// setLabel: a label's text, with every δₓ (the x step δₛ·vₛ(x)) in its own tspan of class 'dxterm' and every δₛ (the
// s step) in one of class 'dsterm', so a widget can colour them
// opts.makeLabel(parent, str, attrs) may supply a custom label element instead (e.g. `mlabelText`): it must
// append the element to parent and support setAttribute('x' | 'y'), style.visibility and getBBox().
function setLabel(el, str) {
  el.textContent = '';
  str.split(/(δₓ|δₛ)/).forEach(part => {
    if (!part) return;
    if (part !== 'δₓ' && part !== 'δₛ') { el.appendChild(document.createTextNode(part)); return; }
    const sp = document.createElementNS('http://www.w3.org/2000/svg', 'tspan');
    sp.setAttribute('class', part === 'δₓ' ? 'dxterm' : 'dsterm'); sp.textContent = part; el.appendChild(sp);
  });
  return el;
}
function zoomInset(svg, opts) {
  const NS = 'http://www.w3.org/2000/svg';
  const A = opts.area, AW = A.x1 - A.x0, AH = A.y1 - A.y0;
  const zT = opts.zoomT, zX = opts.zoomX ?? 1;
  const kx = opts.pxT * zT, ky = opts.pxX * zX;   // inset px per unit
  const mk = (parent, tag, attrs) => {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    parent.appendChild(e);
    return e;
  };
  const makeLabel = (parent, str, attrs) => opts.makeLabel
    ? opts.makeLabel(parent, str, attrs)
    : setLabel(mk(parent, 'text', attrs), str);
  // white backing (frame, axis labels and all), so whatever the inset sits on does not show through
  const vb = svg.viewBox.baseVal;
  mk(svg, 'rect', { x: 0, y: 0, width: vb.width, height: vb.height, rx: 6, class: 'insetbg' });
  const clip = mk(svg, 'clipPath', { id: 'insetclip' });
  mk(clip, 'rect', { x: A.x0, y: A.y0, width: AW, height: AH });
  const back = mk(svg, 'g', { 'clip-path': 'url(#insetclip)' });   // trajectories
  mk(svg, 'rect', { x: A.x0, y: A.y0, width: AW, height: AH, class: 'axis', fill: 'none' });   // framed, like a magnifier
  const guidesG = mk(svg, 'g', {});
  // x marks outside the right edge: a short dashed stub at the value's height, then its label (labels are pushed
  // apart when close, the stubs stay at the true heights)
  const STUB = 12, GAP = 17, FS = 15;
  const LEFT = opts.labelSide === 'left', EDGE = LEFT ? A.x0 : A.x1, OUT = LEFT ? -1 : 1;   // marks' frame edge, outward
  let marks_k = 0;
  const marks = (opts.hlabels || []).map(lab => {
    const line = mk(svg, 'line', { class: 'insetstub hmark-l' });
    const text = makeLabel(svg, lab, { class: 'insetxlab hmark-t', 'text-anchor': LEFT ? 'end' : 'start' });
    // hclass: optional per-hlabel role class (e.g. 'hmark-green'); default orange, end point red.
    const role = (opts.hclass || [])[marks_k] || (lab === 'F(x, s, t)' ? 'hmark-end' : null);
    if (role) { line.classList.add(role); text.classList.add(role); }
    marks_k++;
    return { line, text };
  });  const front = mk(svg, 'g', {});
  // link to the main plot: one dashed line from the dot to the frame (drawn in the main svg, under the inset)
  let linkG = null;
  if (opts.link) {
    linkG = document.createElementNS(NS, 'g');
    linkG.setAttribute('class', 'zoomlink');
    opts.link.svg.insertBefore(linkG, svg);
  }                                  // arrow, dots, labels

  function update(tc, xc, items) {
    const kyN = items.zoomX ? opts.pxX * items.zoomX : ky;   // items.zoomX: this frame's state-axis zoom
    if (linkG) {   // one dashed line from the dot on the main plot to the frame's near edge, at the zoomed dot's height
      linkG.textContent = '';
      if (items.dot) {
        const { stx, sy } = opts.link, ox = +svg.getAttribute('x'), oy = +svg.getAttribute('y');
        const mx = stx(items.dot[0]), my = sy(items.dot[1]);
        const fx = ox + A.x0 > mx ? ox + A.x0 : ox + A.x1;
        const fy = oy + Math.min(A.y1, Math.max(A.y0, A.y0 + AH / 2 - (items.dot[1] - xc) * kyN));
        const l = document.createElementNS(NS, 'line');
        for (const [k, v] of Object.entries({ x1: mx, y1: my, x2: fx, y2: fy, class: 'zoomconn' })) l.setAttribute(k, v);
        linkG.appendChild(l);
      }
    }
    const ix = t => A.x0 + AW / 2 + (t - tc) * kx, iy = x => A.y0 + AH / 2 - (x - xc) * kyN;
    const tSpan = AW / kx / 2;
    back.textContent = ''; guidesG.textContent = ''; front.textContent = '';
    const sideLabels = [];
    // trajectories within the window (one grid step of margin on each side)
    const k0 = Math.max(0, Math.floor((tc - tSpan) / opts.dt) - 1);
    const obs = [];   // obstacles for the velocity label: highlighted trajectory, guides, dashes, arrow
    for (const { path, cls, from = 0 } of [...opts.paths, ...(items.paths || [])]) {   // from: first grid index drawn
      const k1 = Math.min(path.length - 1, Math.ceil((tc + tSpan) / opts.dt) + 1), ka = Math.max(k0, from);
      if (ka > k1) continue;
      let d = '';
      for (let k = ka; k <= k1; k++) d += (k === ka ? 'M' : 'L') + ix(k * opts.dt).toFixed(2) + ',' + iy(path[k]).toFixed(2);
      mk(back, 'path', { d, class: cls });
      if (cls !== 'bg') for (let k = ka; k <= k1; k++) obs.push([ix(k * opts.dt), iy(path[k])]);
    }
    for (const { t, x, label, cls = 'st' } of items.guides || []) {
      mk(guidesG, 'line', { x1: ix(t), x2: ix(t), y1: iy(x), y2: A.y1, class: 'guide' });
      makeLabel(guidesG, label, { x: ix(t), y: A.y1 + 18, class: cls });
      obs.push(...segPoints(ix(t), iy(x), ix(t), A.y1));
    }
    let arrowPx = null;
    if (items.arrow) {
      const { from: [t0, x0], to: [t1, x1] } = items.arrow;
      mk(front, 'line', { x1: ix(t0), y1: iy(x0), x2: ix(t1), y2: iy(x1), class: 'vel', 'marker-end': `url(#${opts.arrowMarker || 'ah-orange'})` });
      obs.push(...segPoints(ix(t0), iy(x0), ix(t1), iy(x1)));
      arrowPx = [ix(t0), iy(x0), ix(t1), iy(x1)];   // the velocity label waits until the segments below, and their labels, are drawn
    }
    for (const { from: [t0, x0], to: [t1, x1], cls, marker, shrink = 0, label, labelCls, inside, below, edge } of items.lines || []) {
      let [ax, ay, bx, by] = [ix(t0), iy(x0), ix(t1), iy(x1)];
      if (edge !== undefined) ax = bx = EDGE + OUT * edge;   // edge: drawn outside the frame, this many px out from the marks' edge
      const L = Math.hypot(bx - ax, by - ay);
      if (shrink && L > 2 * shrink) {   // stop short of the dots at both ends
        const ux = (bx - ax) / L, uy = (by - ay) / L;
        ax += ux * shrink; ay += uy * shrink; bx -= ux * shrink; by -= uy * shrink;
      }
      mk(front, 'line', { x1: ax, y1: ay, x2: bx, y2: by, class: cls, ...(marker ? { 'marker-end': `url(#${marker})` } : {}) });
      obs.push(...segPoints(ax, ay, bx, by));
      if (label && below) {   // centred just under the segment's middle
        obs.push(...boxPoints(makeLabel(front, label, { x: (ax + bx) / 2, y: Math.max(ay, by) + 19, class: labelCls || '', 'text-anchor': 'middle' })));
      } else if (label && inside) {   // inside the frame, just left of the segment's middle; inside: 'right' puts it on the other side
        const R = inside === 'right';
        obs.push(...boxPoints(makeLabel(front, label, { x: R ? Math.max(ax, bx) + 7 : Math.min(ax, bx) - 7, y: (ay + by) / 2 + 5, class: labelCls || '', 'text-anchor': R ? 'start' : 'end' })));
      } else if (label) {   // outside the frame on the label side, at the segment's middle height (placed with the x marks)
        const tx = makeLabel(front, label, { class: labelCls || '', 'text-anchor': LEFT ? 'end' : 'start' });
        sideLabels.push({ text: tx, y: (ay + by) / 2 + FS * 0.3 });
      }
    }
    if (arrowPx && items.vlabel) {   // last of the frame's labels: it clears the trajectories, the segments and their labels
      const lab = makeLabel(front, items.vlabel, { class: 'tv' + (items.vlabelAlong ? ' vel-lab' : '') });
      if (items.vlabelAlong) placeLabelAlong(lab, ...arrowPx, items.vlabelAlong === true ? {} : items.vlabelAlong);
      else placeLabel(lab, arrowPx[2], arrowPx[3], obs, { bounds: { x0: A.x0, y0: A.y0, x1: A.x1, y1: A.y1 } });
    }
    marks.forEach((m, i) => { const v = i < (items.hmarks || []).length ? 'visible' : 'hidden'; m.line.style.visibility = v; m.text.style.visibility = v; });
    const shown = (items.hmarks || []).map(([t, x], i) => {
      const y = iy(x);
      for (const [k, v] of Object.entries({ x1: EDGE, x2: EDGE + OUT * STUB, y1: y, y2: y })) marks[i].line.setAttribute(k, v);
      if (opts.hdash && y >= A.y0 && y <= A.y1) {   // the stub carried on inside the frame, to the point (under the dots)
        const l = mk(guidesG, 'line', { x1: EDGE, x2: Math.min(A.x1, Math.max(A.x0, ix(t))), y1: y, y2: y, class: 'insetstub hmark-l ' + Array.from(marks[i].line.classList).filter(c => c !== 'insetstub' && c !== 'hmark-l').join(' ') });
      }
      return { text: marks[i].text, y: y + FS * 0.3 };
    }).concat(sideLabels).sort((a, b) => a.y - b.y);
    for (let i = 1; i < shown.length; i++) shown[i].y = Math.max(shown[i].y, shown[i - 1].y + GAP);
    for (const m of shown) { m.text.setAttribute('x', EDGE + OUT * (STUB + 4)); m.text.setAttribute('y', m.y); }
    for (const d of items.dots || []) mk(front, 'circle', { cx: ix(d.t), cy: iy(d.x), r: 7, class: d.cls });
    if (items.dot) mk(front, 'circle', { cx: ix(items.dot[0]), cy: iy(items.dot[1]), r: 7, class: items.dotCls || 'dot' });   // bigger than the main plot's: it is a zoom
  }
  return { update, front };   // front: the group redrawn (cleared) on every update, topmost in the inset
}

