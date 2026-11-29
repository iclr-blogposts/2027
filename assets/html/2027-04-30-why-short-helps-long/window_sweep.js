/* Figures 1, 6, 10 and 11: long-context performance against the SWA window size.

   A bar on top shows the SWA window (red) inside the 4K pretraining context (grey). As the
   window grows from 128 to 4K, each panel's curve is drawn up to that window's model. Once
   the animation has finished, pointing at a window (in a panel or on the bar) shows that
   model's values.

   windowSweep(cfg) builds one such figure, stepping through the windows one at a time.
   Figures 10 and 11, with only two models, have no bar.

   Data, on the blog branch of rajesh-lab/understanding-long-context:
   - Figure 1: the "Original models (4K)" and "Three training seeds (4K)" tables in
     blog/recall_head_identify/results/final_eval/summary.md. These are the runs that
     plot_window_sweep in final_tables.py draws in figures/window_sweep.png: seed 42 for 128
     to 2K, seed 2 for 4K.
   - Figure 6: RULER at 8K and 16K is the S-NIAH-1/2/3 mean in the "Books3 16K extensions"
     table of the same file (figures/window_sweep_ext.png). The 16K perplexities come from
     training logs that are not on the branch; they are read off that figure (to about 0.01).
   - Figures 10 and 11: the "ALiBi/NoPE head models (4K)" and "ALiBi/NoPE 16K extension"
     tables of the same file (figures/window_sweep_alibi.png and window_sweep_alibi_ext.png). */
(function () {
  "use strict";
  const A = window.AnimFig;
  if (!A) return;
  const lerp = A.lerp;

  // cfg: {id: figure id,
  //       names: the models' labels on the x axes,
  //       bar: {id, windows (tokens), context (tokens)} for a window bar on top, or absent,
  //       top: where the plot frames start (viewBox units),
  //       xLabel,
  //       panels: [{title, y: values, text: values as printed, lim: [low, high], ticks, digits}]}
  function windowSweep(cfg) {
    const fig = document.getElementById(cfg.id);
    if (!fig) return;
    const svg = fig.querySelector(":scope > svg");
    const el = A.maker(svg);
    const NAMES = cfg.names;
    const N = NAMES.length;

    // ---------- layout (viewBox units, 720 wide)
    const PITCH = 240; // width of one panel, including its y tick labels
    const INSET = 12; // gap between the axis lines and the first and last dots
    const R = 5; // dot radius
    const TOP = cfg.top || 112;
    const box = (p) => ({ l: p * PITCH + 44, r: (p + 1) * PITCH - 12, t: TOP, b: TOP + 166 });

    // ---------- the window bar
    const windowBar = cfg.bar && A.windowBar(el, {
      id: cfg.bar.id, windows: cfg.bar.windows, names: NAMES, context: cfg.bar.context, x: 10, w: 700, y: 32, h: 14,
    });

    // ---------- the panels
    // Where a value label goes so that it clears the line on both sides of its dot, and the
    // bottom of the plot frame b.
    function labelPlace(pts, i, b) {
      const x = pts[i][0], y = pts[i][1];
      const roomBelow = y + 20 <= b.b - 4;
      // is the neighbouring dot above this one on screen?
      const prevUp = i > 0 ? pts[i - 1][1] < y : null;
      const nextUp = i < pts.length - 1 ? pts[i + 1][1] < y : null;
      if (pts.length === 2) {
        // the higher dot: above; the lower one: below, or beside it if the frame is too close.
        // Above and below, the labels lean inwards, clear of the y axis and the panel's edge.
        const inward = i ? { x: x + 4, "text-anchor": "end" } : { x: x - 4, "text-anchor": "start" };
        if (!(prevUp || nextUp)) return Object.assign({ y: y - 11 }, inward);
        if (roomBelow) return Object.assign({ y: y + 20 }, inward);
        return i ? { x: x + 9, y: y - 6, "text-anchor": "start" } : { x: x + 10, y: y + 5, "text-anchor": "start" };
      }
      if (prevUp && nextUp) return roomBelow ? { x, y: y + 20, "text-anchor": "middle" } : { x: x + 2, y: y - 11, "text-anchor": "start" }; // valley: below, else above right
      if (prevUp === false && nextUp === false) return { x, y: y - 11, "text-anchor": "middle" }; // peak: above
      if (prevUp === null && nextUp) return { x: x + 10, y: y + 5, "text-anchor": "start" }; // first dot, rising: right
      if (prevUp === true && nextUp === null) return { x: x - 10, y: y + 5, "text-anchor": "end" }; // last dot, after a fall: left
      if (prevUp || nextUp === false) return { x: x - 2, y: y - 11, "text-anchor": "start" }; // falling: above right
      return { x: x + 2, y: y - 11, "text-anchor": "end" }; // rising: above left
    }

    const panels = cfg.panels.map((P, p) => {
      const b = box(p);
      const x = A.scale(0, N - 1, b.l + INSET, b.r - INSET);
      const y = A.scale(P.lim[0], P.lim[1], b.b, b.t);
      const pts = P.y.map((v, i) => [x(i), y(v)]);
      const xLabels = A.axes(el, b, {
        title: P.title,
        xLabel: cfg.xLabel,
        xTicks: NAMES.map((text, i) => ({ at: x(i), text })),
        yTicks: P.ticks.map((v) => ({ at: y(v), text: v.toFixed(P.digits || 0) })),
      });
      const guide = el("line", { y1: b.t, y2: b.b, class: "guide" });
      const line = el("path", { class: "series" });
      const dots = pts.map(() => el("circle", { r: R, class: "dot" }));
      const values = pts.map((pt, i) => {
        const t = el("text", Object.assign({ class: "value" }, labelPlace(pts, i, b)));
        t.textContent = P.text[i];
        return t;
      });
      return { b, pts, xLabels, guide, line, dots, values, step: x(1) - x(0) };
    });

    // ---------- drawing
    // k:     how far the curves are drawn. Dot i is in place from k = i + 1, and travels there
    //        from the previous dot while k is between i and i + 1.
    // bar:   the bar's position, in the same steps (the window is windows[i] at bar = i + 1).
    // shown: the model whose values are labelled, or -1 for none.
    // focus: whether that model is also marked out (larger dots, a guide line, a bold tick).
    function draw(k, bar, shown, focus) {
      if (windowBar) windowBar.set(bar);

      const placed = Math.floor(k + 1e-9), f = k - placed;
      panels.forEach((P) => {
        let d = "";
        P.dots.forEach((dot, i) => {
          let cx = P.pts[i][0], cy = P.pts[i][1], r = R, visible = i < placed;
          if (visible) {
            d += (i ? "L" : "M") + cx + "," + cy;
          } else if (i === placed && f > 0) {
            visible = true;
            if (i === 0) {
              r = R * f; // the first dot grows in place
            } else {
              cx = lerp(P.pts[i - 1][0], cx, f);
              cy = lerp(P.pts[i - 1][1], cy, f);
              d += "L" + cx + "," + cy;
            }
          }
          const marked = focus && i === shown;
          dot.setAttribute("cx", cx);
          dot.setAttribute("cy", cy);
          dot.setAttribute("r", marked ? R + 1.5 : r);
          dot.setAttribute("visibility", visible ? "visible" : "hidden");
          dot.classList.toggle("on", marked);
          P.values[i].classList.toggle("on", i === shown);
          P.xLabels[i].classList.toggle("on", marked);
        });
        P.line.setAttribute("d", d);
        P.guide.classList.toggle("on", focus && shown >= 0);
        if (focus && shown >= 0) {
          P.guide.setAttribute("x1", P.pts[shown][0]);
          P.guide.setAttribute("x2", P.pts[shown][0]);
        }
      });
    }

    // ---------- playback
    let bar = 0; // where the bar is now
    let resting = false; // the animation has finished, so pointing at a window works
    let tween = 0;

    // A dot's value shows from just before the dot lands until the next move starts.
    function render(k, playing) {
      cancelAnimationFrame(tween);
      resting = !playing;
      bar = k;
      const i = Math.floor(k - 0.75);
      draw(k, bar, playing && i >= 0 && k - i < 1.1 ? i : -1, false);
    }
    const player = A.autoplay(fig, render, N);

    // ---------- pointing at a window, once the animation has finished
    // Marks model i in every panel and slides the bar to its window; i = -1 goes back to rest.
    function point(i) {
      if (!resting || player.playing) return;
      cancelAnimationFrame(tween);
      const from = bar, to = i < 0 ? N : i + 1, t0 = performance.now();
      const step = (now) => {
        const u = A.reduced ? 1 : A.clamp((now - t0) / 180, 0, 1);
        bar = lerp(from, to, A.ease(u));
        draw(N, bar, i, i >= 0);
        if (u < 1) tween = requestAnimationFrame(step);
      };
      step(t0);
    }
    const hit = A.hits(el, point);
    // one column per window in each panel, from the title down to the tick labels, kept to
    // the panel when there are few windows
    panels.forEach((P) => {
      P.pts.forEach((pt, i) => {
        const l = Math.max(pt[0] - P.step / 2, P.b.l - 30), r = Math.min(pt[0] + P.step / 2, P.b.r + 10);
        hit(l, P.b.t - 8, r - l, P.b.b - P.b.t + 34, i);
      });
    });
    // and one zone per stop on the bar
    if (windowBar) windowBar.zones.forEach((z, i) => hit(z.x, z.y, z.width, z.height, i));
  }

  const SWEEP = ["128", "512", "1K", "2K", "4K"];
  const BAR = { windows: [128, 512, 1024, 2048, 4096], context: 4096 }; // windows inside the pretraining context

  windowSweep({
    id: "fig-window-sweep",
    names: SWEEP,
    bar: Object.assign({ id: "window-sweep-track" }, BAR),
    xLabel: "SWA size",
    // y: the plotted values. text: the same values as they are printed in summary.md.
    panels: [
      {
        title: "RULER avg. \u2191", // mean S-NIAH-1/2/3 accuracy at 4K (%)
        y: [88.0, 71.7, 45.3, 42.7, 51.3],
        text: ["88.0", "71.7", "45.3", "42.7", "51.3"],
        lim: [30, 100],
        ticks: [30, 40, 50, 60, 70, 80, 90, 100],
      },
      {
        title: "Recall avg. \u2191", // mean SWDE/FDA accuracy (%)
        y: [47.8, 35.9, 32.55, 28.9, 32.65],
        text: ["47.8", "35.9", "32.5", "28.9", "32.7"],
        lim: [20, 60],
        ticks: [20, 30, 40, 50, 60],
      },
      {
        title: "Perplexity \u2193", // final validation perplexity on FineWeb-Edu at 4K
        y: [10.63, 10.74, 10.86, 10.91, 10.98],
        text: ["10.63", "10.74", "10.86", "10.91", "10.98"],
        lim: [10.6125, 10.9975],
        ticks: [10.7, 10.8, 10.9],
        digits: 1,
      },
    ],
  });

  windowSweep({
    id: "fig-window-sweep-ext",
    names: SWEEP,
    bar: Object.assign({ id: "window-sweep-ext-track" }, BAR),
    xLabel: "SWA size",
    panels: [
      {
        title: "RULER avg. @ 8K \u2191",
        y: [64.0, 49.3, 24.7, 19.3, 22.3],
        text: ["64.0", "49.3", "24.7", "19.3", "22.3"],
        lim: [10, 70],
        ticks: [10, 20, 30, 40, 50, 60, 70],
      },
      {
        title: "RULER avg. @ 16K \u2191",
        y: [40.7, 30.0, 6.0, 7.0, 7.0],
        text: ["40.7", "30.0", "6.0", "7.0", "7.0"],
        lim: [0, 50],
        ticks: [0, 10, 20, 30, 40, 50],
      },
      {
        title: "Perplexity @ 16K \u2193", // Books3 at 16K
        y: [14.45, 14.73, 14.89, 15.12, 15.36],
        text: ["14.45", "14.73", "14.89", "15.12", "15.36"],
        lim: [14.4, 15.4],
        ticks: [14.4, 14.6, 14.8, 15.0, 15.2, 15.4],
        digits: 1,
      },
    ],
  });

  const ALIBI = ["128", "full"]; // the ALiBi heads' window

  windowSweep({
    id: "fig-alibi-sweep",
    names: ALIBI,
    top: 56,
    xLabel: "ALiBi window",
    panels: [
      {
        title: "RULER avg. \u2191",
        y: [88.3, 98.3],
        text: ["88.3", "98.3"],
        lim: [30, 100],
        ticks: [30, 40, 50, 60, 70, 80, 90, 100],
      },
      {
        title: "Recall avg. \u2191",
        y: [50.75, 54.7],
        text: ["50.8", "54.7"],
        lim: [0, 80],
        ticks: [0, 20, 40, 60, 80],
      },
      {
        title: "Perplexity \u2193",
        y: [10.46, 10.48],
        text: ["10.46", "10.48"],
        lim: [10.455, 10.485],
        ticks: [10.46, 10.47, 10.48],
        digits: 2,
      },
    ],
  });

  windowSweep({
    id: "fig-alibi-sweep-ext",
    names: ALIBI,
    top: 56,
    xLabel: "ALiBi window",
    panels: [
      {
        title: "RULER avg. @ 8K \u2191",
        y: [46.7, 7.0],
        text: ["46.7", "7.0"],
        lim: [0, 60],
        ticks: [0, 10, 20, 30, 40, 50, 60],
      },
      {
        title: "RULER avg. @ 16K \u2191",
        y: [40.0, 1.0],
        text: ["40.0", "1.0"],
        lim: [0, 50],
        ticks: [0, 10, 20, 30, 40, 50],
      },
      {
        title: "Perplexity @ 16K \u2193",
        y: [14.29, 15.09],
        text: ["14.29", "15.09"],
        lim: [14.2, 15.2],
        ticks: [14.2, 14.4, 14.6, 14.8, 15.0, 15.2],
        digits: 1,
      },
    ],
  });
})();
