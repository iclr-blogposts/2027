// Label placement shared by the widgets in this folder.
// placeLabel tries a few spots around an anchor point and keeps the first one that is clear of the
// obstacles (or, if none is, the one with the most room). Obstacles are a flat list of [x, y] pixel points;
// use segPoints / pathPoints to turn lines and trajectories into points.

// points every `step` px along the segment (x1, y1) -> (x2, y2)
function segPoints(x1, y1, x2, y2, step = 4) {
  const n = Math.max(1, Math.ceil(Math.hypot(x2 - x1, y2 - y1) / step)), pts = [];
  for (let i = 0; i <= n; i++) pts.push([x1 + (x2 - x1) * i / n, y1 + (y2 - y1) * i / n]);
  return pts;
}

// the label's own bounding box as obstacle points (its top and bottom edges), so another label can be placed clear of it
function boxPoints(text, step = 4) {
  const b = text.getBBox();
  return [...segPoints(b.x, b.y, b.x + b.width, b.y, step), ...segPoints(b.x, b.y + b.height, b.x + b.width, b.y + b.height, step)];
}

// pixel points of path[k0..k1] (state per grid step), given the time->px and state->px maps
function pathPoints(path, k0, k1, tx, sy, dt, stride = 2) {
  const pts = [];
  for (let k = k0; k <= k1; k += stride) pts.push([tx(k * dt), sy(path[k])]);
  return pts;
}

// put a label along a segment, rotated to its angle: centred at fraction `at` of the way from (x0, y0) to (x1, y1) and
// lifted `off` px perpendicular to the line, positive to the left of the direction of travel (above an up-right segment).
// The label is middle-anchored and turned about that point, so it reads as a label on the line rather than beside it.
// The rotation is a transform on the label itself: getBBox() keeps reporting the upright box.
function placeLabelAlong(text, x0, y0, x1, y1, opts = {}) {
  const at = opts.at ?? 0.5, off = opts.off ?? 7;
  const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
  const ax = x0 + dx * at + uy * off, ay = y0 + dy * at - ux * off;
  text.setAttribute('transform', `rotate(${(Math.atan2(dy, dx) * 180 / Math.PI).toFixed(2)} ${ax.toFixed(2)} ${ay.toFixed(2)})`);
  text.style.textAnchor = 'middle';
  text.setAttribute('x', ax);
  text.setAttribute('y', ay);
}

// candidate directions around the anchor, in order of preference: [dx, dy] with -1/0/1 entries
const LABEL_CANDS = [[1, -1], [1, 1], [-1, -1], [-1, 1], [0, -1], [0, 1], [1, 0], [-1, 0]];

// opts: dists (px gaps from the anchor to try, nearest first), cands (directions), enough (clearance that
//       counts as "clear"), bounds {x0, y0, x1, y1} the label must stay inside
function placeLabel(text, ax, ay, obstacles, opts = {}) {
  const dists = opts.dists ?? [9, 18, 28], cands = opts.cands ?? LABEL_CANDS, enough = opts.enough ?? 6;
  const put = (cx, cy, d) => {
    text.style.textAnchor = cx > 0 ? 'start' : cx < 0 ? 'end' : 'middle';
    text.setAttribute('x', ax + cx * d);
    text.setAttribute('y', cy > 0 ? ay + d - 3 : ay);
    text.setAttribute('dy', cy < 0 ? -d : cy > 0 ? '1em' : '0.35em');
  };
  let best = null, bestScore = -Infinity, order = 0;
  for (const d of dists) for (const [cx, cy] of cands) {
    put(cx, cy, d);
    const b = text.getBBox();
    let clear = Infinity;
    for (const [px, py] of obstacles) {
      const dx = Math.max(b.x - px, 0, px - (b.x + b.width)), dy = Math.max(b.y - py, 0, py - (b.y + b.height));
      clear = Math.min(clear, Math.hypot(dx, dy));
    }
    const B = opts.bounds;
    const inside = !B || (b.x >= B.x0 && b.y >= B.y0 && b.x + b.width <= B.x1 && b.y + b.height <= B.y1);
    // clear enough -> earlier (nearer, preferred-direction) candidates win; otherwise the roomiest one wins;
    // out of bounds only as a last resort
    const score = (inside ? 0 : -1e6) + Math.min(clear, enough) * 1000 - order++;
    if (score > bestScore) { bestScore = score; best = [cx, cy, d]; }
  }
  put(...best);
}
