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
// labelSide: 'right' (default) or 'left', the side of the frame the x marks and their labels go on.
// Needs labelplace.js.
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
  const marks = (opts.hlabels || []).map(lab => {
    const line = mk(svg, 'line', { class: 'insetstub' });
    const text = mk(svg, 'text', { class: 'insetxlab', 'text-anchor': LEFT ? 'end' : 'start' }); text.textContent = lab;
    return { line, text };
  });  const front = mk(svg, 'g', {});                                  // arrow, dots, labels

  function update(tc, xc, items) {
    const ix = t => A.x0 + AW / 2 + (t - tc) * kx, iy = x => A.y0 + AH / 2 - (x - xc) * ky;
    const tSpan = AW / kx / 2;
    back.textContent = ''; guidesG.textContent = ''; front.textContent = '';
    // trajectories within the window (one grid step of margin on each side)
    const k0 = Math.max(0, Math.floor((tc - tSpan) / opts.dt) - 1);
    const obs = [];   // obstacles for the velocity label: highlighted trajectory, guides, dashes, arrow
    for (const { path, cls } of opts.paths) {
      const k1 = Math.min(path.length - 1, Math.ceil((tc + tSpan) / opts.dt) + 1);
      let d = '';
      for (let k = k0; k <= k1; k++) d += (k === k0 ? 'M' : 'L') + ix(k * opts.dt).toFixed(2) + ',' + iy(path[k]).toFixed(2);
      mk(back, 'path', { d, class: cls });
      if (cls !== 'bg') for (let k = k0; k <= k1; k++) obs.push([ix(k * opts.dt), iy(path[k])]);
    }
    for (const { t, x, label } of items.guides || []) {
      mk(guidesG, 'line', { x1: ix(t), x2: ix(t), y1: iy(x), y2: A.y1, class: 'guide' });
      mk(guidesG, 'text', { x: ix(t), y: A.y1 + 18, class: 'st' }).textContent = label;
      obs.push(...segPoints(ix(t), iy(x), ix(t), A.y1));
    }
    const shown = (items.hmarks || []).map(([, x], i) => {
      const y = iy(x);
      for (const [k, v] of Object.entries({ x1: EDGE, x2: EDGE + OUT * STUB, y1: y, y2: y })) marks[i].line.setAttribute(k, v);
      return { text: marks[i].text, y: y + FS * 0.3 };
    }).sort((a, b) => a.y - b.y);
    for (let i = 1; i < shown.length; i++) shown[i].y = Math.max(shown[i].y, shown[i - 1].y + GAP);
    for (const m of shown) { m.text.setAttribute('x', EDGE + OUT * (STUB + 4)); m.text.setAttribute('y', m.y); }
    if (items.arrow) {
      const { from: [t0, x0], to: [t1, x1] } = items.arrow;
      mk(front, 'line', { x1: ix(t0), y1: iy(x0), x2: ix(t1), y2: iy(x1), class: 'vel', 'marker-end': 'url(#ah-orange)' });
      obs.push(...segPoints(ix(t0), iy(x0), ix(t1), iy(x1)));
      if (items.vlabel) {
        const l = mk(front, 'text', { class: 'tv' }); l.textContent = items.vlabel;
        placeLabel(l, ix(t1), iy(x1), obs, { bounds: { x0: A.x0, y0: A.y0, x1: A.x1, y1: A.y1 } });
      }
    }
    if (items.dot) mk(front, 'circle', { cx: ix(items.dot[0]), cy: iy(items.dot[1]), r: 7, class: 'dot' });   // bigger than the main plot's: it is a zoom
  }
  return { update };
}

