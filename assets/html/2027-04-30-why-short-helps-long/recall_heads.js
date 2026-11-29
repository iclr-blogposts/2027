/* Figures 2 and 8: where each hybrid's top recall heads are.

   Each model is a grid with one square per attention head: 24 layers (rows, layer 0 at the
   bottom) by 16 heads (columns). Grey cells are full-attention NoPE: whole layers in
   Figure 2, the second half of the heads in every layer in Figure 8. The grids are there
   from the start, dimmed.

   In Figure 2, as the window bar steps from 128 to 4K, that window's model comes up and its
   three recall heads pop in and wiggle; a line under the bar says where they are. Figure 8
   (narrate: false) brings its models up the same way, without the line. Once the animation
   has finished, pointing
   at a model (or at its stop on the bar) brings that model up again.

   Data, on the blog branch of rajesh-lab/understanding-long-context: the heads whose removal
   costs the most recall, as picked by figure_heads in blog/recall_head_identify/
   zero_heads_results.py. Figure 2: results/zero_heads/summary.md (the 4K model is the seed 2
   run, results/seed2/zero_heads/summary.md), the red squares of figures/zero_heads_arch.png.
   Figure 8: results/alibi/zero_heads/summary.md, figures/alibi/zero_heads_arch.png. */
(function () {
  "use strict";
  const A = window.AnimFig;
  if (!A) return;
  const clamp = A.clamp, lerp = A.lerp, ease = A.ease;
  const LAYERS = 24, HEADS = 16;

  // cfg: {id: figure id,
  //       models: [{title, heads: [[layer, head]], largest drop in recall first}],
  //       isNoPE(layer, head),
  //       bar: {id, windows, names, context} for a window bar on top, or absent,
  //       messages, messageOf(model): the narration (see MESSAGES below), when narrated,
  //       tally(model): {text, hot} written under a grid, when narrated,
  //       narrate: false for no message line and no counts,
  //       cell, left, gap, top: layout (viewBox units),
  //       legend: [{swatch, text}]}
  function recallHeads(cfg) {
    const fig = document.getElementById(cfg.id);
    if (!fig) return;
    const svg = fig.querySelector(":scope > svg");
    const el = A.maker(svg);
    const TOP = cfg.models.map((M) => M.heads);
    const N = TOP.length;
    const narrate = cfg.narrate !== false;

    // ---------- layout (viewBox units, 720 wide)
    const CELL = cfg.cell; // one attention head
    const GW = HEADS * CELL, GH = LAYERS * CELL;
    const LEFT = cfg.left, GAP = cfg.gap, GRID_T = cfg.top, GRID_B = GRID_T + GH;
    const gridX = (m) => LEFT + m * (GW + GAP);
    const cellY = (layer) => GRID_B - (layer + 0.5) * CELL; // centre of a row
    const HEAD = CELL + 1.5; // a recall head is drawn a little larger than its cell
    const DIM = 0.3; // opacity of a model that is not being shown

    // ---------- timing of one step, as fractions of its move
    const REVEAL = 0.25; // the bar slides and the model comes up
    const START = [0.3, 0.5, 0.7]; // when each head pops in
    const WIGGLE = 0.3; // how long a head wiggles
    const TALLY = 0.85; // when the count under the grid fades in

    // ---------- the window bar and the message line
    const windowBar = cfg.bar && A.windowBar(el, {
      id: cfg.bar.id, windows: cfg.bar.windows, names: cfg.bar.names, context: cfg.bar.context,
      x: 10, w: 700, y: 32, h: 14,
    });
    const message = narrate ? A.messageLine(el, { x: 360, y: 99, anchor: "middle" }, cfg.messages) : null;
    const SUMMARY = narrate ? cfg.messages.length - 1 : -1; // the message at rest
    const messageOf = (m) => (narrate ? cfg.messageOf(m) : -1);

    // ---------- the layer axis, on the first grid
    const axis = el("g", { class: "axis" });
    for (let layer = 0; layer < LAYERS; layer += 4) {
      el("line", { x1: LEFT - 4, x2: LEFT, y1: cellY(layer), y2: cellY(layer), class: "axis-line" }, axis);
      el("text", { x: LEFT - 7, y: cellY(layer), dy: "0.35em", "text-anchor": "end", class: "tick" }, axis).textContent = layer;
    }
    const midY = (GRID_T + GRID_B) / 2, labelX = LEFT - 34;
    el("text", { x: labelX, y: midY, "text-anchor": "middle", transform: `rotate(-90 ${labelX} ${midY})`, class: "axis-label" }, axis)
      .textContent = "Transformer layer";

    // ---------- the models
    let cellLines = "";
    for (let c = 1; c < HEADS; c++) cellLines += `M${c * CELL},0V${GH}`;
    for (let r = 1; r < LAYERS; r++) cellLines += `M0,${r * CELL}H${GW}`;

    const panels = cfg.models.map((M, m) => {
      const heads = M.heads;
      const x = gridX(m), mid = x + GW / 2;
      const g = el("g", { class: "model", opacity: DIM });
      el("text", { x: mid, y: GRID_T - 10, "text-anchor": "middle", class: "title" }, g).textContent = M.title;
      el("rect", { x, y: GRID_T, width: GW, height: GH, class: "grid-open" }, g);
      // the NoPE cells, as whole rows or as runs of columns
      for (let layer = 0; layer < LAYERS; layer++) {
        let run = -1;
        for (let head = 0; head <= HEADS; head++) {
          const nope = head < HEADS && cfg.isNoPE(layer, head);
          if (nope && run < 0) run = head;
          if (!nope && run >= 0) {
            el("rect", { x: x + run * CELL, y: cellY(layer) - CELL / 2, width: (head - run) * CELL, height: CELL, class: "grid-band" }, g);
            run = -1;
          }
        }
      }
      el("path", { d: cellLines, transform: `translate(${x},${GRID_T})`, class: "grid-lines" }, g);
      el("rect", { x, y: GRID_T, width: GW, height: GH, class: "grid-frame" }, g);
      el("text", { x: mid, y: GRID_B + 17, "text-anchor": "middle", class: "axis-label" }, g).textContent = "Attention head";

      let tally = null;
      if (narrate) {
        const t = cfg.tally(m);
        tally = el("text", { x: mid, y: GRID_B + 38, "text-anchor": "middle", class: t.hot ? "tally hot" : "tally" }, g);
        el("tspan", { class: "num" }, tally).textContent = t.num;
        el("tspan", {}, tally).textContent = t.text;
      }

      const marks = heads.map(([layer, head]) => {
        const cx = x + (head + 0.5) * CELL, cy = cellY(layer);
        const ripple = el("circle", { cx, cy, class: "ripple" }, g);
        const square = el("rect", { x: -HEAD / 2, y: -HEAD / 2, width: HEAD, height: HEAD, rx: 1.5, class: "head" }, g);
        return { cx, cy, ripple, square };
      });
      return { g, tally, marks };
    });

    A.legend(el, cfg.legend, 360, GRID_B + (narrate ? 66 : 44));

    // ---------- drawing
    const backOut = (t) => 1 + 4 * Math.pow(t - 1, 3) + 3 * Math.pow(t - 1, 2); // overshoots, then settles at 1

    // One recall head. w is how far it is through its wiggle: null when the head is not there
    // yet, 1 when it is still. With grow it also pops in from nothing; without, it only swells.
    function pose(mark, w, grow) {
      const there = w !== null;
      mark.square.setAttribute("visibility", there ? "visible" : "hidden");
      mark.ripple.setAttribute("visibility", there && w > 0 && w < 1 ? "visible" : "hidden");
      if (!there) return;
      const swing = Math.sin(w * 6 * Math.PI) * Math.pow(1 - w, 1.5); // three swings, dying out
      const scale = grow ? backOut(clamp(w * 3, 0, 1)) : 1 + 0.4 * Math.sin(Math.PI * clamp(w * 2, 0, 1));
      mark.square.setAttribute(
        "transform",
        `translate(${mark.cx + 1.5 * swing},${mark.cy}) rotate(${24 * swing}) scale(${scale})`
      );
      mark.ripple.setAttribute("r", 5 + 12 * (1 - (1 - w) * (1 - w)));
      mark.ripple.setAttribute("opacity", 0.75 * (1 - w));
    }

    // view: {bar: the bar's position (the window is windows[i] at i + 1),
    //        message: index into messages, or -1,
    //        models: [{strength: opacity of the panel, tally: opacity of its count,
    //                  heads: [w of each head, see pose], grow}]}
    function draw(view) {
      if (windowBar) windowBar.set(view.bar);
      if (message) message.show(view.message);
      view.models.forEach((M, m) => {
        const P = panels[m];
        P.g.setAttribute("opacity", M.strength);
        if (P.tally) P.tally.setAttribute("opacity", M.tally);
        P.marks.forEach((mark, h) => pose(mark, M.heads[h], M.grow));
      });
    }

    // ---------- playback
    let bar = 0; // where the bar is now
    let strength = TOP.map(() => DIM); // how strongly each model is drawn now
    let resting = false; // the animation has finished, so pointing at a model works
    let tween = 0;

    // Step m (k from m to m + 1) brings up model m: the bar slides to its window and the model
    // comes up, then its heads pop in one after another, then its count appears. At rest
    // every model is up and the summary is shown.
    function render(k, playing) {
      cancelAnimationFrame(tween);
      resting = !playing;
      const cur = playing ? Math.min(N - 1, Math.floor(k)) : N; // the model being brought up
      const f = k - cur; // how far through its step
      const up = ease(clamp(f / REVEAL, 0, 1));
      const now = (m) => m === cur; // is model m being brought up?
      const done = (m) => m < cur;
      bar = playing ? cur + up : N;
      strength = TOP.map((_, m) => (done(m) ? 1 : now(m) ? lerp(DIM, 1, up) : DIM));
      draw({
        bar,
        // the previous model's message stays for the first moments of a step
        message: !playing ? SUMMARY : !narrate ? -1 : f >= 0.1 ? messageOf(cur) : cur ? messageOf(cur - 1) : -1,
        models: TOP.map((heads, m) => ({
          strength: strength[m],
          tally: done(m) ? 1 : now(m) ? clamp((f - TALLY) / (1 - TALLY), 0, 1) : 0,
          heads: heads.map((_, h) => (done(m) ? 1 : !now(m) || f <= START[h] ? null : clamp((f - START[h]) / WIGGLE, 0, 1))),
          grow: true,
        })),
      });
    }
    // Linear in time: the pieces of a step are eased one by one above.
    const player = A.autoplay(fig, render, N, { move: 1400, hold: 700, ease: (t) => t });

    // ---------- pointing at a model, once the animation has finished
    // Brings model i up and dims the others, slides the bar to its window, shows its message
    // and wiggles its heads again; i = -1 goes back to rest.
    const SLIDE = 180, AGAIN = 450, STAGGER = 90; // ms
    function point(i) {
      if (!resting || player.playing) return;
      cancelAnimationFrame(tween);
      const barFrom = bar, barTo = i < 0 ? N : i + 1, from = strength.slice(), t0 = performance.now();
      const length = i < 0 ? SLIDE : Math.max(SLIDE, AGAIN + STAGGER * (TOP[i].length - 1));
      const step = (now) => {
        const t = A.reduced ? Infinity : now - t0;
        const u = ease(clamp(t / SLIDE, 0, 1));
        bar = lerp(barFrom, barTo, u);
        strength = from.map((s, m) => lerp(s, i < 0 || m === i ? 1 : DIM, u));
        draw({
          bar,
          message: i < 0 ? SUMMARY : messageOf(i),
          models: TOP.map((heads, m) => ({
            strength: strength[m],
            tally: 1,
            heads: heads.map((_, h) => (m === i ? clamp((t - STAGGER * h) / AGAIN, 0, 1) : 1)),
            grow: false,
          })),
        });
        if (t < length) tween = requestAnimationFrame(step);
      };
      step(t0);
    }
    const hit = A.hits(el, point);
    // one zone per model, from its title down to its count
    panels.forEach((P, m) => hit(gridX(m) - GAP / 2, GRID_T - 26, GW + GAP, GH + 70, m));
    // and one zone per stop on the bar
    if (windowBar) windowBar.zones.forEach((z, i) => hit(z.x, z.y, z.width, z.height, i));
  }

  // ---------- Figure 2
  const NAMES = ["128", "512", "1K", "2K", "4K"];
  const isNoPELayer = (layer) => (layer + 1) % 4 === 0; // every fourth layer is full attention with NoPE
  // [layer, head] of each model's top three recall heads, largest drop in recall first
  const TOP = [
    [[19, 14], [7, 7], [19, 4]], // SWA 128
    [[23, 6], [23, 10], [19, 9]], // SWA 512
    [[6, 0], [23, 10], [23, 2]], // SWA 1K
    [[16, 5], [21, 6], [13, 14]], // SWA 2K
    [[6, 6], [21, 11], [8, 7]], // SWA 4K
  ];
  const inSWA = TOP.map((heads) => heads.filter((h) => !isNoPELayer(h[0])).length);
  // The line under the bar. A model's message depends on how many of its top heads are in SWA layers.
  const MESSAGES = [
    { text: "Top recall heads sit in the full-attention (NoPE) layers" },
    { text: "Recall heads start to emerge in SWA layers", hot: true },
    { text: "All top recall heads are now in SWA layers", hot: true },
    { text: "As the window grows, recall heads move from NoPE layers to SWA layers" },
  ];

  recallHeads({
    id: "fig-recall-heads",
    models: TOP.map((heads, m) => ({ title: `SWA ${NAMES[m]} hybrid`, heads })),
    isNoPE: (layer) => isNoPELayer(layer),
    bar: { id: "recall-heads-track", windows: [128, 512, 1024, 2048, 4096], names: NAMES, context: 4096 },
    messages: MESSAGES,
    messageOf: (m) => (inSWA[m] === 0 ? 0 : inSWA[m] < TOP[m].length ? 1 : 2),
    tally: (m) => ({ num: `${inSWA[m]} of ${TOP[m].length}`, text: " in SWA", hot: inSWA[m] > 0 }),
    cell: 7.5, left: 46, gap: 16, top: 134,
    legend: [
      { swatch: "grid-band", text: "Full-attention NoPE layers" },
      { swatch: "grid-open", text: "SWA layers" },
      { swatch: "head", text: "Top recall heads" },
    ],
  });

  // ---------- Figure 8: every layer has 8 ALiBi heads (0 to 7) and 8 NoPE heads (8 to 15)
  const isNoPEHead = (layer, head) => head >= 8;
  const ALIBI_TOP = [
    [[9, 12], [18, 11]], // ALiBi-NoPE SWA 128
    [[9, 7], [11, 7], [11, 6]], // ALiBi-NoPE Full
  ];
  const inALiBi = ALIBI_TOP.map((heads) => heads.filter((h) => !isNoPEHead(h[0], h[1])).length);
  recallHeads({
    id: "fig-alibi-heads",
    models: [
      { title: "ALiBi-NoPE SWA 128", heads: ALIBI_TOP[0] },
      { title: "ALiBi-NoPE Full", heads: ALIBI_TOP[1] },
    ],
    isNoPE: isNoPEHead,
    bar: { id: "alibi-heads-track", windows: [128, 4096], names: ["128", "4K"], context: 4096 },
    messages: [
      { text: "Top recall heads sit in the full-attention (NoPE) heads" },
      { text: "With full attention, top recall heads move to the ALiBi heads", hot: true },
      { text: "As the window grows, recall heads move from NoPE heads to ALiBi heads" },
    ],
    messageOf: (m) => (inALiBi[m] === 0 ? 0 : 1),
    tally: (m) => ({ num: `${inALiBi[m]} of ${ALIBI_TOP[m].length}`, text: " in ALiBi", hot: inALiBi[m] > 0 }),
    cell: 9, left: 212, gap: 40, top: 134,
    legend: [
      { swatch: "grid-band", text: "Full-attention NoPE heads" },
      { swatch: "grid-open", text: "ALiBi heads" },
      { swatch: "head", text: "Top recall heads" },
    ],
  });
})();
