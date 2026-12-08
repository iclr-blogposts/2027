// Figure labels typeset by MathJax, so they match the identities above the widgets.
//
//   const lab = mlabel(svg, 'v_s(x)', [['v', false], ['s', true], ['(x)', false]], { class: 'tv' });
//   const lab2 = mlabelText(svg, 'x + δₓ', { class: 'tv' });   // tex derived from the Unicode string
//
// `tex` is the MathJax input; `parts` is the plain-text fallback, with subscripts as [text, isSub]
// pairs. `mlabelText` takes a label as it is written in the widgets (Unicode subscripts, δ, ∂,
// ∇, ·, ≈) and derives the tex from it; δₓ / δₛ are wrapped in the `dxterm` / `dsterm` classes so
// they keep the green / purple colour code (that needs the `html` MathJax package).
//
// The label starts as an ordinary <text> (the figure still draws if MathJax never loads) and is
// upgraded in place to a nested MathJax SVG once startup has finished. The returned wrapper is
// positioned like a text node: setAttribute('x' | 'y' | 'dy' | 'text-anchor' | 'visibility' | ...),
// style.textAnchor / style.visibility and getBBox() all work, and getComputedTextLength() gives the
// label width.
//
// Add `mlabelStart(callback)` at the end of the widget setup: it upgrades every label built so far,
// then runs `callback` (usually the widget's update / fit routine, as widths have changed).
(function () {
  const NS = 'http://www.w3.org/2000/svg';
  const ready = () => !!(window.MathJax && window.MathJax.tex2svg);
  const labels = [];
  const dyPx = (v, size) => (/em$/.test(v) ? parseFloat(v) * size : parseFloat(v) || 0);

  // plain text with subscripts: parts = [[string, isSub], ...]
  function rich(node, parts) {
    node.textContent = '';
    let shifted = false;
    for (const [txt, sub] of parts || []) {
      const sp = document.createElementNS(NS, 'tspan');
      sp.textContent = txt;
      if (sub && !shifted) { sp.setAttribute('dy', '3'); sp.setAttribute('font-size', '75%'); shifted = true; }
      else if (sub) { sp.setAttribute('font-size', '75%'); }
      else if (shifted) { sp.setAttribute('dy', '-3'); shifted = false; }
      node.appendChild(sp);
    }
  }

  // MathJax SVG for `tex`, sized in `size` px: returns the svg and its width / height / baseline ascent
  function typeset(tex, size) {
    const jax = window.MathJax.tex2svg(tex, { display: false });
    const src = jax && jax.querySelector && jax.querySelector('svg');
    if (!src || !src.getAttribute('viewBox')) return null;
    const vb = src.getAttribute('viewBox').trim().split(/\s+/).map(Number);
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', vb.join(' '));
    const w = vb[2] / 1000 * size, h = vb[3] / 1000 * size, asc = -vb[1] / 1000 * size;
    svg.setAttribute('width', w);
    svg.setAttribute('height', h);
    while (src.firstChild) svg.appendChild(src.firstChild);
    return { svg, w, h, asc };
  }

  // label text as written in the widgets -> tex: Unicode subscripts / operators become math
  function uni2tex(s) {
    return s
      .replace(/δₓ/g, '\\class{dxterm}{\\delta_x}')
      .replace(/δₛ/g, '\\class{dsterm}{\\delta_s}')
      .replace(/δₜ/g, '\\delta_t')
      .replace(/δ/g, '\\delta')
      .replace(/∂ₛ/g, '\\partial_s')
      .replace(/∂ₜ/g, '\\partial_t')
      .replace(/∂ₓ/g, '\\partial_x')
      .replace(/∂/g, '\\partial')
      .replace(/∇ₓ/g, '\\nabla_x')
      .replace(/∇ₜ/g, '\\nabla_t')
      .replace(/∇/g, '\\nabla ')   // trailing space: \nabla is a control word, so '∇F' must not become '\nablaF'
      .replace(/θ/g, '\\theta')
      .replace(/x̂/g, '\\hat{x}')
      .replace(/≈/g, '\\approx')
      .replace(/·/g, '\\cdot ')
      .replace(/²/g, '^2')
      .replace(/⁻¹/g, '^{-1}')
      .replace(/−/g, '-')
      .replace(/‖/g, '\\|')
      .replace(/₀/g, '_0').replace(/₁/g, '_1')
      .replace(/ₜ/g, '_t').replace(/ₓ/g, '_x').replace(/ₛ/g, '_s');
  }

  function mlabelText(parent, str, attrs = {}) {
    return mlabel(parent, uni2tex(str), [[str, false]], attrs);
  }

  function mlabel(parent, tex, parts, attrs = {}) {
    const st = { x: 0, y: 0, dy: 0, anchor: 'start', w: 0, h: 0, asc: 0, size: 13, tex, parts: parts || [[tex, false]] };
    let el = document.createElementNS(NS, 'text');
    for (const k in attrs) el.setAttribute(k, attrs[k]);
    el.classList.add('mlab');
    rich(el, st.parts);
    parent.appendChild(el);
    st.size = parseFloat(getComputedStyle(el).fontSize) || 13;
    st.x = attrs.x !== undefined ? +attrs.x : 0;
    st.y = attrs.y !== undefined ? +attrs.y : 0;
    st.anchor = getComputedStyle(el).textAnchor || 'start';
    if (attrs.dy !== undefined) st.dy = dyPx(attrs.dy, st.size);

    const left = () => st.anchor === 'end' ? st.x - st.w : st.anchor === 'middle' ? st.x - st.w / 2 : st.x;
    function place() {
      if (!st.ready) return;
      el.setAttribute('x', left());
      el.setAttribute('y', st.y + st.dy - st.asc);
    }
    // MathJax paints glyphs with currentColor: make the text colour follow the label's CSS fill
    function tint() {
      if (!st.ready) return;
      const fill = getComputedStyle(el).fill;
      if (fill && fill !== 'none') el.style.color = fill;
    }
    // haloed labels (paint-order: stroke): the class's px strokeWidth is in the 1000-per-em glyph frame
    function halo() {
      if (!st.ready) return;
      const cs = getComputedStyle(el), sw = parseFloat(cs.strokeWidth);
      if (cs.stroke && cs.stroke !== 'none' && sw > 0) el.style.strokeWidth = (sw * 1000 / st.size) + 'px';
    }
    function copyFrom(old, next) {
      for (const a of ['class', 'visibility', 'style']) if (old.hasAttribute(a)) next.setAttribute(a, old.getAttribute(a));
    }

    const api = {
      get el() { return el; },
      get classList() { return el.classList; },
      style: new Proxy({}, {
        get: (_, k) => el.style[k],
        set: (_, k, v) => {
          if (k === 'textAnchor') { st.anchor = v; if (st.ready) place(); }
          el.style[k] = v;
          return true;
        }
      }),
      setAttribute(k, v) {
        if (k === 'x') st.x = +v;
        else if (k === 'y') st.y = +v;
        else if (k === 'dy') st.dy = dyPx(v, st.size);
        else if (k === 'text-anchor') st.anchor = v;
        el.setAttribute(k, v);
        if (st.ready) { place(); if (k === 'class') tint(); }
      },
      getBBox() {
        if (!st.ready) return el.getBBox();
        return { x: left(), y: st.y + st.dy - st.asc, width: st.w, height: st.h };
      },
      getComputedTextLength() { return st.ready ? st.w : el.getComputedTextLength(); },
      // change the label to another widget-style string (Unicode subscripts / operators)
      setText(str) {
        api.setTex(uni2tex(str), [[str, false]]);
      },
      setTex(nextTex, nextParts) {
        st.tex = nextTex; st.parts = nextParts || [[nextTex, false]];
        if (!st.ready) { rich(el, st.parts); return; }
        if (!nextTex) {
          while (el.firstChild) el.removeChild(el.firstChild);
          st.w = st.h = st.asc = 0;
          el.setAttribute('width', 0);
          el.setAttribute('height', 0);
          place();
          return;
        }
        const made = typeset(nextTex, st.size);
        if (!made) return;
        const old = el;
        copyFrom(old, made.svg);
        el = made.svg; st.w = made.w; st.h = made.h; st.asc = made.asc;
        if (old.parentNode) old.parentNode.replaceChild(el, old);
        place(); tint();
      },
      upgrade() {
        if (st.ready || !ready()) return;
        const made = typeset(st.tex, st.size);
        if (!made) return;
        const old = el;
        copyFrom(old, made.svg);
        el = made.svg; st.w = made.w; st.h = made.h; st.asc = made.asc; st.ready = true;
        if (old.parentNode) old.parentNode.replaceChild(el, old);   // a relabelled node may since have been removed
        place(); tint(); halo();
      }
    };
    st.ready = false;
    if (ready()) api.upgrade(); else labels.push(api);
    return api;
  }

  let afterUpgrade = null;
  function start(cb) {
    afterUpgrade = cb || afterUpgrade;
    const run = () => {
      // stop tracking once upgraded: labels made later typeset immediately, so the list cannot grow
      const todo = labels.splice(0);
      todo.forEach(l => l.upgrade());
      if (afterUpgrade) afterUpgrade();
    };
    const go = () => {
      if (window.MathJax && MathJax.startup && MathJax.startup.promise) MathJax.startup.promise.then(run);
    };
    if (window.MathJax && window.MathJax.startup) go(); else addEventListener('load', go);
  }

  // live theme switches: MathJax labels keep the colour they were upgraded with, so follow the fill again
  if (window.matchMedia && matchMedia('(prefers-color-scheme: dark)').addEventListener) {
    matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
      document.querySelectorAll('svg.mlab').forEach(e => {
        const fill = getComputedStyle(e).fill;
        if (fill && fill !== 'none') e.style.color = fill;
      });
    });
  }

  window.mlabel = mlabel;
  window.mlabelText = mlabelText;
  window.mlabelStart = start;
})();
