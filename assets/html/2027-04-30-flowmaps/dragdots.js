// Drag the orange dots along the time axis, as an alternative to the sliders.
// items: [{ dot: <circle>, input: <input type=range>, always?: bool }]. Pressing within GRAB_PX of a (visible, unless
// `always`) dot and dragging sets that slider from the pointer's horizontal position and fires its 'input' event,
// so the widget's own slider handlers do all the updating (clamping, step snapping and constraints included).
// opts: toT(px) -> time for an svg x coordinate (required); cursorEl: element whose cursor shows the grab hint.
function dragDots(svg, items, opts) {
  const GRAB_PX = 12;
  const cursorEl = opts.cursorEl || svg;
  const state = { active: null, justDragged: false };
  const svgPt = ev => {
    const p = svg.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY;
    return p.matrixTransform(svg.getScreenCTM().inverse());
  };
  // nearest grabbable dot within GRAB_PX of the pointer, or null
  state.near = ev => {
    const p = svgPt(ev);
    let best = null, bd = GRAB_PX;
    for (const it of items) {
      if (!it.always && it.dot.getAttribute('visibility') === 'hidden') continue;
      const d = Math.hypot(p.x - +it.dot.getAttribute('cx'), p.y - +it.dot.getAttribute('cy'));
      if (d < bd) { bd = d; best = it; }
    }
    return best;
  };
  // grab cursor near a dot; only resets the cursor it set itself, so other cursor hints on cursorEl survive
  let hinting = false;
  const hint = on => {
    if (on) { cursorEl.style.cursor = 'grab'; hinting = true; }
    else if (hinting) { cursorEl.style.cursor = ''; hinting = false; }
  };
  const setFrom = ev => {
    state.active.input.value = opts.toT(svgPt(ev).x);
    state.active.input.dispatchEvent(new Event('input'));
  };
  svg.addEventListener('pointerdown', ev => {
    const it = state.near(ev);
    if (!it) return;
    state.active = it; state.justDragged = false;
    try { svg.setPointerCapture(ev.pointerId); } catch (e) { /* synthetic events have no live pointer */ }
    cursorEl.style.cursor = 'grabbing';
    ev.preventDefault();
  });
  svg.addEventListener('pointermove', ev => {
    if (state.active) { state.justDragged = true; setFrom(ev); return; }
    hint(state.near(ev));
  });
  const end = ev => {
    if (!state.active) return;
    state.active = null;
    cursorEl.style.cursor = ''; hinting = false; hint(state.near(ev));
    setTimeout(() => { state.justDragged = false; }, 0);   // lets a click handler see that this was a drag
  };
  svg.addEventListener('pointerup', end);
  svg.addEventListener('pointercancel', end);
  for (const it of items) it.dot.style.touchAction = 'none';
  return state;
}
