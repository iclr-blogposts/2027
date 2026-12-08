/* Shared helpers for every figure in this post. No external libraries. */
(function () {
  'use strict';
  var FB = {};

  FB.reducedMotion = function () {
    return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  };

  FB.el = function (tag, attrs, children) {
    var svgTags = /^(svg|g|line|rect|text|tspan|path|polygon|polyline|circle|marker|defs|title|desc|use|clipPath)$/;
    var node = svgTags.test(tag) ? document.createElementNS('http://www.w3.org/2000/svg', tag) : document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        var v = attrs[k];
        if (v === null || v === undefined || v === false) return;
        if (k === 'text') node.textContent = v;
        else if (k === 'html') node.innerHTML = v;
        else if (k.slice(0, 2) === 'on' && typeof v === 'function') node.addEventListener(k.slice(2), v);
        else node.setAttribute(k, v);
      });
    }
    (children || []).forEach(function (c) { if (c) node.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return node;
  };

  /* Arrowhead marker for straight connectors. Call once per svg. */
  FB.arrowDefs = function (svg, id, color) {
    var defs = FB.el('defs');
    var m = FB.el('marker', { id: id || 'arrow', viewBox: '0 0 10 10', refX: '9', refY: '5', markerWidth: '7', markerHeight: '7', orient: 'auto-start-reverse' });
    m.appendChild(FB.el('path', { d: 'M0,0 L10,5 L0,10 Z', fill: color || '#111111' }));
    defs.appendChild(m);
    svg.appendChild(defs);
  };

  /* Tooltip shared by a figure. */
  FB.tooltip = function () {
    var tip = document.querySelector('.tip') || document.body.appendChild(FB.el('div', { class: 'tip', role: 'tooltip' }));
    return {
      show: function (html, evt) {
        tip.innerHTML = html; tip.style.display = 'block';
        var x = (evt.clientX || 0) + 12, y = (evt.clientY || 0) + 12;
        var w = tip.offsetWidth, h = tip.offsetHeight;
        if (x + w > window.innerWidth - 4) x = Math.max(4, (evt.clientX || 0) - w - 12);
        if (y + h > window.innerHeight - 4) y = Math.max(4, (evt.clientY || 0) - h - 12);
        tip.style.left = x + 'px'; tip.style.top = y + 'px';
      },
      hide: function () { tip.style.display = 'none'; }
    };
  };

  /* Stepper: a sequence of states with Back, Play/Pause, Next, Replay.
     opts = { root, steps: [labels], render: function(i, animate), interval: ms, autoplay: bool }
     Keyboard: Left/Right step, Space toggles play, Home replays. Reduced motion: no autoplay, final-state jump available. */
  FB.stepper = function (opts) {
    var n = opts.steps.length, i = 0, timer = null;
    var bar = FB.el('div', { class: 'controls', role: 'group', 'aria-label': 'Animation controls' });
    var back = FB.el('button', { type: 'button', text: 'Back', 'aria-label': 'Previous step' });
    var play = FB.el('button', { type: 'button', text: 'Play', 'aria-label': 'Play animation' });
    var next = FB.el('button', { type: 'button', text: 'Next', 'aria-label': 'Next step' });
    var replay = FB.el('button', { type: 'button', text: 'Replay', 'aria-label': 'Replay from the start' });
    var end = FB.el('button', { type: 'button', text: 'Show all', 'aria-label': 'Jump to the final state' });
    var label = FB.el('span', { class: 'step-label', 'aria-live': 'polite' });
    [back, play, next, replay, end, label].forEach(function (b) { bar.appendChild(b); });
    // Controls go into opts.host when given, otherwise at the top of opts.root.
    if (opts.host) opts.host.appendChild(bar);
    else opts.root.insertBefore(bar, opts.root.firstChild);

    function stop() { if (timer) { clearInterval(timer); timer = null; } play.textContent = 'Play'; play.setAttribute('aria-label', 'Play animation'); }
    function go(k, animate) {
      i = Math.max(0, Math.min(n - 1, k));
      back.disabled = i === 0; next.disabled = i === n - 1;
      label.textContent = 'Step ' + (i + 1) + ' of ' + n + ': ' + opts.steps[i];
      opts.render(i, animate && !FB.reducedMotion());
    }
    function start() {
      if (i >= n - 1) go(0, true);
      play.textContent = 'Pause'; play.setAttribute('aria-label', 'Pause animation');
      timer = setInterval(function () { if (i >= n - 1) { stop(); return; } go(i + 1, true); }, opts.interval || 2200);
    }
    back.addEventListener('click', function () { stop(); go(i - 1, true); });
    next.addEventListener('click', function () { stop(); go(i + 1, true); });
    play.addEventListener('click', function () { if (timer) stop(); else start(); });
    replay.addEventListener('click', function () { stop(); go(0, true); if (!FB.reducedMotion()) start(); });
    end.addEventListener('click', function () { stop(); go(n - 1, false); });
    document.addEventListener('keydown', function (e) {
      if (e.target && /input|select|textarea/i.test(e.target.tagName)) return;
      if (e.key === 'ArrowRight') { stop(); go(i + 1, true); e.preventDefault(); }
      else if (e.key === 'ArrowLeft') { stop(); go(i - 1, true); e.preventDefault(); }
      else if (e.key === ' ' && e.target === document.body) { if (timer) stop(); else start(); e.preventDefault(); }
      else if (e.key === 'Home') { stop(); go(0, true); }
      else if (e.key === 'End') { stop(); go(n - 1, false); }
    });
    // Reduced motion and no-autoplay both open on the final, complete frame.
    var startAt = (FB.reducedMotion() || !opts.autoplay) ? (opts.initial === undefined ? n - 1 : opts.initial) : 0;
    go(startAt, false);
    if (opts.autoplay && !FB.reducedMotion()) start();
    return { go: go, stop: stop, index: function () { return i; } };
  };

  /* Segmented toggle: returns a group of buttons with aria-pressed. */
  FB.segmented = function (labels, onChange, initial, ariaLabel) {
    var g = FB.el('div', { class: 'seg', role: 'group', 'aria-label': ariaLabel || 'Options' });
    var buttons = labels.map(function (lab, k) {
      var b = FB.el('button', { type: 'button', text: lab, 'aria-pressed': String(k === (initial || 0)) });
      b.addEventListener('click', function () {
        buttons.forEach(function (o, j) { o.setAttribute('aria-pressed', String(j === k)); });
        onChange(k, lab);
      });
      g.appendChild(b);
      return b;
    });
    return g;
  };

  FB.fmt = function (x, d) {
    if (x === null || x === undefined || isNaN(x)) return 'missing';
    return Number(x).toLocaleString('en-US', { maximumFractionDigits: d === undefined ? 0 : d, minimumFractionDigits: d === undefined ? 0 : d });
  };

  /* Animate a numeric attribute linearly (no easing curves); jumps when reduced motion. */
  FB.tween = function (from, to, ms, onFrame, done) {
    if (FB.reducedMotion() || !ms) { onFrame(to); if (done) done(); return; }
    var t0 = null;
    function f(ts) {
      if (t0 === null) t0 = ts;
      var p = Math.min(1, (ts - t0) / ms);
      onFrame(from + (to - from) * p);
      if (p < 1) requestAnimationFrame(f); else if (done) done();
    }
    requestAnimationFrame(f);
  };

  window.FB = FB;
})();
