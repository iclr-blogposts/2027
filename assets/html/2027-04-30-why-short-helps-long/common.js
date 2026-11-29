/* Shared helpers for the animated figures in this post (styles: .anim-fig in distill/post.css).

   A figure is a <figure class="anim-fig" id="..."> holding a Replay button and an empty
   <svg viewBox="...">. Its script builds the SVG once, then hands AnimFig.autoplay a
   render(k, playing) function that draws the figure at step k.

   Figures also share the SWA window bar (windowBar), the line of text that narrates an
   animation (messageLine), the legend, and the way a reader points at one part of a figure
   once its animation has finished (hits). */
window.AnimFig = (function () {
  "use strict";
  const NS = "http://www.w3.org/2000/svg";
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2); // cubic in-out

  // el(tag, attrs, parent) appends a new SVG element to parent (default: the svg itself).
  function maker(svg) {
    return function (tag, attrs, parent) {
      const e = document.createElementNS(NS, tag);
      for (const name in attrs) e.setAttribute(name, attrs[name]);
      (parent || svg).appendChild(e);
      return e;
    };
  }

  // Linear map from the data range [d0, d1] to the pixel range [r0, r1].
  const scale = (d0, d1, r0, r1) => (v) => r0 + ((v - d0) / (d1 - d0)) * (r1 - r0);

  // One plot frame, drawn like the static figures: left and bottom axis lines, tick marks
  // and labels, a title above and an x label below.
  //   box: {l, r, t, b} in viewBox units
  //   o:   {xTicks, yTicks: [{at: position, text}], title, xLabel}
  // Returns the x tick labels, so a figure can highlight one.
  function axes(el, box, o) {
    const g = el("g", { class: "axis" });
    el("path", { d: `M${box.l},${box.t}V${box.b}H${box.r}`, class: "axis-line" }, g);
    const xLabels = o.xTicks.map((t) => {
      el("line", { x1: t.at, x2: t.at, y1: box.b, y2: box.b + 4, class: "axis-line" }, g);
      const label = el("text", { x: t.at, y: box.b + 19, "text-anchor": "middle", class: "tick" }, g);
      label.textContent = t.text;
      return label;
    });
    o.yTicks.forEach((t) => {
      el("line", { x1: box.l - 4, x2: box.l, y1: t.at, y2: t.at, class: "axis-line" }, g);
      el("text", { x: box.l - 8, y: t.at, dy: "0.35em", "text-anchor": "end", class: "tick" }, g).textContent = t.text;
    });
    const mid = (box.l + box.r) / 2;
    if (o.title) el("text", { x: mid, y: box.t - 14, "text-anchor": "middle", class: "title" }, g).textContent = o.title;
    if (o.xLabel) el("text", { x: mid, y: box.b + 38, "text-anchor": "middle", class: "axis-label" }, g).textContent = o.xLabel;
    return xLabels;
  }

  // The bar above a figure: a grey track for the pretraining context, filled in red up to
  // the SWA window, with a readout above it and one labelled stop per window below it.
  //   o: {id, windows (in tokens), names, context (in tokens), x, w, y, h}
  // Returns
  //   set(s): draws the bar at step s. The window is 0 at s = 0 and windows[i] at s = i + 1.
  //   zones:  for each stop, the {x, y, width, height} around it, for pointing at it.
  function windowBar(el, o) {
    const n = o.windows.length;
    const at = (tokens) => o.x + (o.w * tokens) / o.context;

    const readout = el("text", { x: o.x, y: o.y - 12, class: "readout" });
    el("tspan", {}, readout).textContent = "SWA window: ";
    const num = el("tspan", { class: "num" }, readout);
    el("tspan", {}, readout).textContent = " tokens";
    const note = el("tspan", { class: "note" }, readout);

    const clip = el("clipPath", { id: o.id }, el("defs", {}));
    el("rect", { x: o.x, y: o.y, width: o.w, height: o.h, rx: o.h / 2 }, clip);
    el("rect", { x: o.x, y: o.y, width: o.w, height: o.h, rx: o.h / 2, class: "bar-track" });
    const fill = el("rect", {
      x: o.x, y: o.y, width: 0, height: o.h, class: "bar-fill", "clip-path": "url(#" + o.id + ")",
    });
    const stops = o.windows.map((tokens, i) => {
      const x = at(tokens), end = i === n - 1;
      el("line", { x1: x, x2: x, y1: o.y + o.h + 2, y2: o.y + o.h + 7, class: "bar-tick" });
      const label = el("text", { x, y: o.y + o.h + 22, "text-anchor": end ? "end" : "middle", class: "stop" });
      label.textContent = o.names[i];
      if (end) el("tspan", { class: "note" }, label).textContent = " (pretraining context)";
      return label;
    });

    function set(s) {
      const i = Math.min(n - 1, Math.floor(s));
      const tokens = lerp(i ? o.windows[i - 1] : 0, o.windows[i], s - i);
      fill.setAttribute("width", (o.w * tokens) / o.context);
      num.textContent = tokens < 1000 ? String(Math.round(tokens)) : +(tokens / 1024).toFixed(1) + "K";
      note.textContent = tokens >= o.context ? " (full context)" : "";
      const reached = Math.floor(s + 1e-6) - 1;
      stops.forEach((stop, j) => stop.classList.toggle("on", j === reached));
    }

    // one zone per stop, split halfway between neighbouring stops
    const zones = o.windows.map((tokens, i) => {
      const left = i ? (at(o.windows[i - 1]) + at(tokens)) / 2 : o.x;
      const right = i < n - 1 ? (at(tokens) + at(o.windows[i + 1])) / 2 : o.x + o.w;
      return { x: left, y: o.y - 4, width: right - left, height: o.h + 32 };
    });
    return { set, zones };
  }

  // A line of text that changes as the animation goes: one line shows at a time, and the
  // old one fades out before the new one fades in.
  //   o:     {x, y, anchor ("start", "middle" or "end")}
  //   lines: [{text, hot}], hot lines being in the accent colour. To colour part of a line,
  //          give text as a list of pieces, each a string or [string, class] with class
  //          "hot" (accent colour) or "quiet" (grey).
  // Returns
  //   show(i):   shows lines[i], or nothing for i = -1
  //   say(text): shows a line written on the spot
  function messageLine(el, o, lines) {
    const make = (hot) => el("text", { x: o.x, y: o.y, "text-anchor": o.anchor, class: hot ? "message hot" : "message" });
    const fixed = lines.map((line) => {
      const t = make(line.hot);
      [].concat(line.text).forEach((piece) => {
        const [text, cls] = [].concat(piece);
        el("tspan", cls ? { class: cls } : {}, t).textContent = text;
      });
      return t;
    });
    const spare = make(false);
    function show(i) {
      fixed.forEach((t, j) => t.classList.toggle("on", j === i));
      spare.classList.remove("on");
    }
    function say(text) {
      fixed.forEach((t) => t.classList.remove("on"));
      spare.textContent = text;
      spare.classList.add("on");
    }
    return { show, say };
  }

  // Pointing at one of several things. Returns hit(x, y, width, height, i), which adds an
  // invisible zone to the figure: point(i) is called when the pointer enters it, and
  // point(-1) when the pointer leaves. A touch has no hover to leave, so its choice stays
  // until a tap outside every zone. Add the zones last, so that they lie on top.
  function hits(el, point) {
    let pointed = -1;
    function set(i) {
      pointed = i;
      point(i);
    }
    document.addEventListener("pointerdown", (e) => {
      if (pointed >= 0 && !(e.target instanceof Element && e.target.closest(".hit"))) set(-1);
    });
    return function (x, y, width, height, i) {
      const zone = el("rect", { x, y, width, height, class: "hit" });
      zone.addEventListener("pointerenter", () => set(i));
      zone.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") set(-1); });
    };
  }

  // The path of a five-pointed star of outer radius r, centred on the origin.
  function starPath(r) {
    let d = "";
    for (let i = 0; i < 10; i++) {
      const a = (Math.PI * i) / 5 - Math.PI / 2, s = i % 2 ? r * 0.42 : r;
      d += (i ? "L" : "M") + (s * Math.cos(a)).toFixed(2) + "," + (s * Math.sin(a)).toFixed(2);
    }
    return d + "Z";
  }

  // A row of colour swatches with labels, centred on cx with its text baseline at y.
  //   items: [{swatch: class of the swatch, text, star: true for a star instead of a square}]
  function legend(el, items, cx, y) {
    const SIZE = 11, PAD = 6, GAP = 22;
    const g = el("g", { class: "legend" });
    const parts = items.map((item) => {
      const box = item.star
        ? el("path", { d: starPath(SIZE * 0.6), class: "swatch " + item.swatch }, g)
        : el("rect", { y: y - SIZE + 1, width: SIZE, height: SIZE, rx: 2, class: "swatch " + item.swatch }, g);
      const text = el("text", { y }, g);
      text.textContent = item.text;
      return { box, text, star: item.star };
    });
    // The labels' widths depend on the font, so place the row again once the fonts are in.
    function place() {
      const widths = parts.map((p) => SIZE + PAD + p.text.getComputedTextLength());
      let x = cx - (widths.reduce((a, b) => a + b, 0) + GAP * (parts.length - 1)) / 2;
      parts.forEach((p, i) => {
        if (p.star) p.box.setAttribute("transform", `translate(${x + SIZE / 2},${y - SIZE / 2 + 1})`);
        else p.box.setAttribute("x", x);
        p.text.setAttribute("x", x + SIZE + PAD);
        x += widths[i] + GAP;
      });
    }
    place();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(place);
    return g;
  }

  const ICON_REPLAY =
    '<svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true">' +
    '<path d="M10 6a4 4 0 1 1-1.2-2.85"/><path d="M9.4 1.2v2.4H7"/></svg>';

  // Plays render(k, true) from k = 0 to k = last. Each step moves to the next whole k
  // (opts.move ms, eased by opts.ease, cubic in-out by default) and then holds there
  // (opts.hold ms) so the numbers can be read.
  // When it ends, and whenever the figure is at rest, it calls render(last, false).
  //
  // It plays each time half the figure scrolls into view, rewinds to k = 0 once the figure
  // is fully off screen, and replays from the figure's .replay button. Under reduced motion
  // it stays at rest unless Replay is pressed.
  //
  // For a still, add ?<figure id>=<k> to the URL (e.g. ?fig-window-sweep=2.5), or call
  // window.animFigs[<figure id>].at(k).
  function autoplay(fig, render, last, opts) {
    opts = opts || {};
    const MOVE = opts.move || 700, HOLD = opts.hold || 700, DELAY = 300;
    const easing = opts.ease || ease;
    let frame = 0, playing = false, armed = true;

    function stop() {
      cancelAnimationFrame(frame);
      playing = false;
    }
    function play() {
      stop();
      playing = true;
      let t0 = null;
      render(0, true);
      const step = (now) => {
        if (t0 === null) t0 = now + DELAY;
        const elapsed = Math.max(now - t0, 0);
        const seg = Math.floor(elapsed / (MOVE + HOLD));
        if (seg >= last) {
          playing = false;
          render(last, false);
          return;
        }
        render(seg + easing(Math.min(1, (elapsed - seg * (MOVE + HOLD)) / MOVE)), true);
        frame = requestAnimationFrame(step);
      };
      frame = requestAnimationFrame(step);
    }
    function at(k) {
      stop();
      armed = false;
      render(clamp(k, 0, last), true);
    }

    const button = fig.querySelector(".replay");
    if (button) {
      if (!button.querySelector("svg")) button.insertAdjacentHTML("afterbegin", ICON_REPLAY);
      button.addEventListener("click", play);
    }

    const api = { play, at, get playing() { return playing; } };
    (window.animFigs = window.animFigs || {})[fig.id] = api;

    const still = new URLSearchParams(location.search).get(fig.id);
    if (still !== null && !isNaN(parseFloat(still))) {
      at(parseFloat(still));
    } else if (reduced) {
      render(last, false);
    } else {
      render(0, true);
      new IntersectionObserver(
        function (entries) {
          const e = entries[entries.length - 1];
          if (e.intersectionRatio >= 0.5 && armed) {
            armed = false;
            play();
          } else if (!e.isIntersecting) {
            armed = true;
            stop();
            render(0, true);
          }
        },
        { threshold: [0, 0.5] }
      ).observe(fig);
    }
    return api;
  }

  return { reduced, clamp, lerp, ease, maker, scale, axes, windowBar, messageLine, hits, starPath, legend, autoplay };
})();
