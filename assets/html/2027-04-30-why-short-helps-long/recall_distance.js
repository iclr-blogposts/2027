/* Figures 4 and 7: recall accuracy against the distance between the needle and the query.

   A strip on top is the context, with the query pinned at its right end. A needle moves
   away from the query, and each panel's curve is drawn up to the needle's distance. When
   the needle leaves a hybrid's SWA window (dashed line; the grey region is beyond it),
   that panel's window line pulses. Once the animation has finished, pointing at a distance
   (in a panel or on the strip) puts the needle there and shows every hybrid's accuracy.

   Figure 4 stops the needle just past each window and says what happened; Figure 7 (the
   16K extended models, no lines) sweeps it out to 16K in one go.

   Data: blog/recall_head_identify/results/distance/w{128,1024,2048}_{4096,16384}.json on
   the blog branch of rajesh-lab/understanding-long-context, pooled over S-NIAH-1 and
   S-NIAH-2 the way curve() in plot_distance.py does for figures/recall_vs_distance_4k.png
   and recall_vs_distance_16k.png. Every point is 50 samples (25 per task). */
(function () {
  "use strict";
  const A = window.AnimFig;
  if (!A) return;
  const clamp = A.clamp, lerp = A.lerp;

  const tokens = (d) => (d < 1000 ? String(Math.round(d)) : +(d / 1024).toFixed(1) + "K");
  // the nearest power of two (64, 128, ..., 1K, 2K, 4K), for a readout in round numbers
  const roundTokens = (d) => tokens(Math.pow(2, Math.round(Math.log2(d))));

  // cfg: {id: figure id,
  //       context: context length in tokens, contextName,
  //       axis: [first, last] distance on the panels' log axis, ticks: [[distance, text]],
  //       distances: the needle-query distances measured, in tokens,
  //       models: [{name, window (tokens), y: accuracy (%) at each distance}],
  //       steps: the distances the needle stops at; step i sweeps steps[i] to steps[i + 1],
  //       lines: [{from, text, hot}], the line shown once the needle is `from` tokens away,
  //       summary: the line shown at rest (text as for AnimFig.messageLine); both optional,
  //       move, hold: the length of a step and of the pause after it (ms)}
  function recallDistance(cfg) {
    const fig = document.getElementById(cfg.id);
    if (!fig) return;
    const svg = fig.querySelector(":scope > svg");
    const el = A.maker(svg);
    const DIST = cfg.distances, N = DIST.length, LAST = DIST[N - 1];
    const STEPS = cfg.steps.length - 1;
    const LINES = cfg.lines || [];
    const SUMMARY = cfg.summary ? LINES.length : -1;

    // ---------- layout (viewBox units; the viewBox is 720 x 330)
    const STRIP = { x: 10, w: 640, y: 32, h: 14 }; // the context; the query is at its right end
    const LEFT = 58, WIDTH = 200, GAP = 25; // the panels
    const TOP = 134, BOTTOM = 278;
    const R = 2.3; // dot radius
    const box = (p) => ({ l: LEFT + p * (WIDTH + GAP), r: LEFT + p * (WIDTH + GAP) + WIDTH, t: TOP, b: BOTTOM });

    // ---------- the strip
    const at = (d) => STRIP.x + STRIP.w * (1 - d / cfg.context); // a point d tokens before the query
    const readout = el("text", { x: STRIP.x, y: STRIP.y - 12, class: "readout" });
    el("tspan", { class: "num" }, readout).textContent = "Needle";
    el("tspan", {}, readout).textContent = " is ";
    const num = el("tspan", { class: "num" }, readout);
    el("tspan", {}, readout).textContent = " tokens before the query";

    const clip = el("clipPath", { id: cfg.id + "-track" }, el("defs", {}));
    el("rect", { x: STRIP.x, y: STRIP.y, width: STRIP.w, height: STRIP.h, rx: STRIP.h / 2 }, clip);
    el("rect", { x: STRIP.x, y: STRIP.y, width: STRIP.w, height: STRIP.h, rx: STRIP.h / 2, class: "bar-track" });
    const gap = el("rect", {
      y: STRIP.y, height: STRIP.h, class: "bar-fill gap", "clip-path": "url(#" + cfg.id + "-track)",
    });
    // one stop per SWA window, and the far end of the context
    const stops = cfg.models.map((M) => {
      const x = at(M.window);
      el("line", { x1: x, x2: x, y1: STRIP.y + STRIP.h + 2, y2: STRIP.y + STRIP.h + 7, class: "bar-tick" });
      const label = el("text", { x, y: STRIP.y + STRIP.h + 22, "text-anchor": "middle", class: "stop" });
      label.textContent = tokens(M.window);
      return label;
    });
    const far = el("text", { x: STRIP.x, y: STRIP.y + STRIP.h + 22, class: "stop" });
    far.textContent = cfg.contextName + " (start of context)";
    el("rect", { x: STRIP.x + STRIP.w - 3, y: STRIP.y - 4, width: 4, height: STRIP.h + 8, rx: 2, class: "query-pin" });
    el("text", { x: STRIP.x + STRIP.w + 9, y: STRIP.y + STRIP.h / 2, dy: "0.35em", class: "query-label" })
      .textContent = "query";
    const needle = el("circle", { cy: STRIP.y + STRIP.h / 2, r: 7.5, class: "needle" });

    function setNeedle(d) {
      const x = at(d);
      needle.setAttribute("cx", x);
      gap.setAttribute("x", x);
      gap.setAttribute("width", STRIP.x + STRIP.w - x);
      num.textContent = roundTokens(d);
      // the last window the needle has left
      let left = -1;
      cfg.models.forEach((M, i) => { if (d >= M.window && (left < 0 || M.window > cfg.models[left].window)) left = i; });
      stops.forEach((stop, i) => stop.classList.toggle("on", i === left));
    }

    const lines = LINES.concat(cfg.summary ? [{ text: cfg.summary }] : []);
    const message = A.messageLine(el, { x: 360, y: 96, anchor: "middle" }, lines);

    // ---------- the panels
    const log = Math.log;
    const panels = cfg.models.map((M, p) => {
      const b = box(p);
      const xs = A.scale(log(cfg.axis[0]), log(cfg.axis[1]), b.l, b.r);
      const X = (d) => xs(log(d));
      const Y = A.scale(0, 100, b.b, b.t);

      if (M.window < cfg.axis[1]) {
        el("rect", { x: X(M.window), y: b.t, width: b.r - X(M.window), height: b.b - b.t, class: "beyond" });
      }
      A.axes(el, b, {
        title: M.name + " hybrid",
        xTicks: cfg.ticks.map(([d, text]) => ({ at: X(d), text })),
        yTicks: [0, 20, 40, 60, 80, 100].map((v) => ({ at: Y(v), text: p === 0 ? String(v) : "" })),
      });
      const windowLine = el("line", { x1: X(M.window), x2: X(M.window), y1: b.t, y2: b.b, class: "window-line" });
      const pulse = el("line", { x1: X(M.window), x2: X(M.window), y1: b.t, y2: b.b, class: "pulse", visibility: "hidden" });
      const guide = el("line", { y1: b.t, y2: b.b, class: "guide" });
      const line = el("path", { class: "series thin" });
      const pts = DIST.map((d, i) => [X(d), Y(M.y[i])]);
      const dots = pts.map((pt) => el("circle", { cx: pt[0], cy: pt[1], r: R, class: "dot" }));
      const head = el("circle", { r: 4.5, class: "dot on" });
      const value = el("text", { class: "value", "text-anchor": "middle" });
      return { M, b, X, Y, pts, line, dots, head, guide, value, windowLine, pulse };
    });

    const yLabel = el("text", {
      transform: `translate(15,${(TOP + BOTTOM) / 2}) rotate(-90)`, "text-anchor": "middle", class: "axis-label",
    });
    yLabel.textContent = "RULER S-NIAH avg. \u2191";
    const xLabel = el("text", {
      x: (box(0).l + box(cfg.models.length - 1).r) / 2, y: BOTTOM + 40, "text-anchor": "middle", class: "axis-label",
    });
    xLabel.textContent = "Needle-query distance (tokens)";

    // ---------- drawing
    // view: {d:       the curves are drawn up to this distance,
    //        needle:  where the needle is on the strip (a distance),
    //        head:    whether the end of each curve is marked,
    //        message: index into lines, or a line of text,
    //        pulse(p): how far panel p's window line is through its pulse (0 to 1), or null,
    //        focus:   the measured distance being pointed at (index into DIST), or -1}
    function draw(view) {
      setNeedle(view.needle);
      if (typeof view.message === "string") message.say(view.message);
      else message.show(view.message);

      let n = 0; // points reached
      while (n < N && DIST[n] <= view.d) n++;
      // how far the curve has got from point n - 1 towards point n
      const part = n > 0 && n < N ? (log(view.d) - log(DIST[n - 1])) / (log(DIST[n]) - log(DIST[n - 1])) : 0;

      panels.forEach((P, p) => {
        let d = "";
        const add = (x, y) => { d += (d ? "L" : "M") + x + "," + y; };
        P.dots.forEach((dot, i) => {
          dot.setAttribute("visibility", i < n ? "visible" : "hidden");
          if (i < n) add(P.pts[i][0], P.pts[i][1]);
        });
        let tip = n > 0 ? P.pts[n - 1] : null;
        if (part > 0) {
          tip = [lerp(P.pts[n - 1][0], P.pts[n][0], part), lerp(P.pts[n - 1][1], P.pts[n][1], part)];
          add(tip[0], tip[1]);
        }
        P.line.setAttribute("d", d);

        const i = view.focus;
        const mark = i >= 0 ? P.pts[i] : view.head ? tip : null;
        P.head.setAttribute("visibility", mark ? "visible" : "hidden");
        if (mark) {
          P.head.setAttribute("cx", mark[0]);
          P.head.setAttribute("cy", mark[1]);
        }
        P.guide.classList.toggle("on", i >= 0);
        P.value.classList.toggle("on", i >= 0);
        if (i >= 0) {
          const x = P.pts[i][0], v = P.M.y[i];
          P.guide.setAttribute("x1", x);
          P.guide.setAttribute("x2", x);
          // below a high point; above and to the right of a low one, clear of the line that
          // falls to it; and inside the panel's edges
          P.value.setAttribute("x", clamp(x + (v >= 50 ? 0 : 12), P.b.l + 18, P.b.r - 14));
          P.value.setAttribute("y", P.pts[i][1] + (v >= 50 ? 20 : -10));
          P.value.textContent = v + "%";
        }

        const u = view.pulse ? view.pulse(p) : null;
        P.pulse.setAttribute("visibility", u === null ? "hidden" : "visible");
        if (u !== null) {
          P.pulse.setAttribute("stroke-width", lerp(2, 12, u));
          P.pulse.setAttribute("opacity", 0.7 * (1 - u));
        }
      });
    }

    // ---------- playback
    // Step s (k from s to s + 1) moves the needle from steps[s] to steps[s + 1], evenly along
    // the panels' log axis.
    const PULSE = 0.2; // how long a window line pulses for, as a fraction of a step
    const crossing = cfg.models.map((M) => { // the k at which the needle leaves each window
      for (let s = 0; s < STEPS; s++) {
        const a = cfg.steps[s], b = cfg.steps[s + 1];
        if (M.window > a && M.window <= b) return s + (log(M.window) - log(a)) / (log(b) - log(a));
      }
      return Infinity;
    });
    const lineAt = (d) => {
      let i = -1;
      LINES.forEach((line, j) => { if (d >= line.from) i = j; });
      return i;
    };

    let needleAt = LAST; // where the needle is now
    let resting = false; // the animation has finished, so pointing at a distance works
    let tween = 0;

    function render(k, playing) {
      cancelAnimationFrame(tween);
      resting = !playing;
      if (!playing) {
        needleAt = LAST;
        return draw({ d: LAST, needle: LAST, head: false, message: SUMMARY, focus: -1 });
      }
      const s = Math.min(STEPS - 1, Math.floor(k));
      const d = Math.exp(lerp(log(cfg.steps[s]), log(cfg.steps[s + 1]), k - s));
      needleAt = d;
      draw({
        d, needle: d, head: true, message: lineAt(d), focus: -1,
        pulse(p) {
          const u = (k - crossing[p]) / PULSE;
          return u > 0 && u < 1 ? u : null;
        },
      });
    }
    const player = A.autoplay(fig, render, STEPS, { move: cfg.move || 1500, hold: cfg.hold || 750 });

    // ---------- pointing at a distance, once the animation has finished
    // Puts the needle at distance i and shows every hybrid's accuracy there; i = -1 goes back to rest.
    function point(i) {
      if (!resting || player.playing) return;
      cancelAnimationFrame(tween);
      const from = needleAt, to = i < 0 ? LAST : DIST[i], t0 = performance.now();
      const text = i < 0 ? SUMMARY
        : `At ${DIST[i].toLocaleString("en-US")} tokens: ` + cfg.models.map((M) => `${M.name} ${M.y[i]}%`).join(", ");
      const step = (now) => {
        const u = A.reduced ? 1 : clamp((now - t0) / 180, 0, 1);
        needleAt = lerp(from, to, A.ease(u));
        draw({ d: LAST, needle: needleAt, head: false, message: text, focus: i });
        if (u < 1) tween = requestAnimationFrame(step);
      };
      step(t0);
    }
    const hit = A.hits(el, point);
    // one column per measured distance in each panel, split halfway between neighbours
    panels.forEach((P) => {
      DIST.forEach((d, i) => {
        const l = i ? (P.pts[i - 1][0] + P.pts[i][0]) / 2 : P.b.l;
        const r = i < N - 1 ? (P.pts[i][0] + P.pts[i + 1][0]) / 2 : P.b.r;
        hit(l, P.b.t - 8, r - l, P.b.b - P.b.t + 30, i);
      });
    });
    // and the same along the strip, where distance grows to the left
    DIST.forEach((d, i) => {
      const r = i ? (at(DIST[i - 1]) + at(d)) / 2 : STRIP.x + STRIP.w;
      const l = i < N - 1 ? (at(d) + at(DIST[i + 1])) / 2 : STRIP.x;
      hit(l, STRIP.y - 5, r - l, STRIP.h + 10, i);
    });
  }

  recallDistance({
    id: "fig-recall-distance",
    context: 4096, contextName: "4K",
    axis: [56, 4096],
    ticks: [[64, "64"], [256, "256"], [1024, "1K"], [4096, "4K"]],
    distances: [64, 96, 112, 128, 144, 160, 192, 256, 384, 448, 512, 576, 640, 768, 896, 1024, 1152, 1280,
      1536, 1792, 2048, 2304, 2560, 3072, 3584, 3712],
    models: [
      {
        name: "SWA 128", window: 128,
        y: [100, 100, 98, 100, 80, 96, 88, 86, 84, 92, 76, 80, 86, 80, 82, 80, 94, 78, 82, 92, 94, 94, 98, 100, 100, 100],
      },
      {
        name: "SWA 1K", window: 1024,
        y: [100, 100, 100, 100, 100, 98, 100, 100, 100, 100, 96, 92, 100, 96, 96, 70, 0, 6, 6, 0, 10, 16, 12, 24, 36, 18],
      },
      {
        name: "SWA 2K", window: 2048,
        y: [100, 98, 100, 98, 100, 100, 100, 100, 98, 100, 98, 88, 98, 86, 96, 96, 96, 98, 94, 92, 30, 0, 0, 0, 0, 0],
      },
    ],
    // each stop is a little past a window, so that what happens beyond it is on screen
    steps: [56, 120, 256, 1536, 3712],
    lines: [
      { from: 0, text: "Needle inside every window: all three hybrids recall it" },
      { from: 128, text: "Past 128 tokens: SWA 128 still recalls" },
      { from: 1024, text: "Past 1K tokens: SWA 1K collapses", hot: true },
      { from: 2048, text: "Past 2K tokens: SWA 2K collapses", hot: true },
    ],
    summary: ["Recall collapses beyond the window when the ", ["recall heads are SWA", "hot"]],
  });

  recallDistance({
    id: "fig-recall-distance-ext",
    context: 16384, contextName: "16K",
    axis: [56, 16384],
    ticks: [[64, "64"], [256, "256"], [1024, "1K"], [4096, "4K"], [16384, "16K"]],
    distances: [64, 96, 112, 128, 144, 160, 192, 256, 384, 448, 512, 576, 640, 768, 896, 1024, 1152, 1280,
      1536, 1792, 2048, 2304, 2560, 3072, 3584, 4096, 4608, 5120, 6144, 8192, 10240, 12288, 14336, 16000],
    models: [
      {
        name: "SWA 128", window: 128,
        y: [100, 98, 98, 88, 84, 86, 84, 86, 88, 80, 76, 86, 90, 82, 82, 82, 74, 76, 70, 72, 66, 64, 68, 66, 68,
          58, 56, 54, 56, 56, 50, 56, 64, 58],
      },
      {
        name: "SWA 1K", window: 1024,
        y: [100, 98, 100, 100, 100, 100, 100, 96, 96, 96, 86, 84, 96, 92, 90, 70, 12, 8, 10, 4, 6, 6, 8, 8, 6,
          8, 8, 8, 6, 2, 8, 10, 14, 14],
      },
      {
        name: "SWA 2K", window: 2048,
        y: [100, 100, 100, 100, 100, 100, 100, 96, 98, 96, 100, 86, 98, 90, 94, 96, 92, 96, 92, 72, 20, 0, 0, 0, 0,
          0, 0, 0, 0, 0, 0, 0, 0, 0],
      },
    ],
    // each stop is a little past a window, as in Figure 4
    steps: [56, 256, 1536, 3072, 16000],
  });
})();
