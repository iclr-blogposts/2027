/* Figures 3, 5 and 9: what happens to recall when one attention head is removed.

   One panel per hybrid, with a row per head: no heads removed, the model's top recall heads,
   and random heads. Figure 3 acts out the experiment in three steps:
     1. the top bar grows to the intact model's recall, and a dashed baseline marks it;
     2. the recall heads are removed one after another: each bar starts at the baseline and
        falls to its measured value, leaving the lost part as a faint segment;
     3. the random heads are removed the same way: their bars shiver and stay where they are.
   Figures 5 and 9 (no messages) play the same steps without the narration. Once the
   animation has finished, pointing at a row replays it and spells out its numbers, with the size of the drop
   written beside a recall head's bar.

   Data, on the blog branch of rajesh-lab/understanding-long-context, as printed in the
   summary.md files under blog/recall_head_identify/results (the rows are the ones
   figure_heads in zero_heads_results.py picks for the figures):
   - Figure 3: overall average recall (S-NIAH-1/2 at 512, 1K, 2K and 4K, SWDE and FDA) in
     zero_heads/summary.md; the 4K model is the seed 2 run, seed2/zero_heads/summary.md.
     figures/zero_heads_top3.png.
   - Figure 5: the 16K extensions, scored as combined_rows in plot_ext_compare.py does
     (those six columns plus S-NIAH-1/2 at 8K and 16K, from ext/zero_heads and
     ext/zero_heads_long), rounded to two decimals. figures/ext/zero_heads_top3_combined.png.
   - Figure 9: alibi/zero_heads/summary.md. figures/alibi/zero_heads_top3.png. */
(function () {
  "use strict";
  const A = window.AnimFig;
  if (!A) return;
  const clamp = A.clamp, lerp = A.lerp, ease = A.ease;
  const two = (v) => v.toFixed(2);

  // cfg: {id: figure id,
  //       models: [{name, title, intact: recall with no heads removed,
  //                 recall, random: [[layer, head, recall without that head]]}],
  //       typeOf(layer, head): "SWA", "NoPE" or "ALiBi",
  //       starred(model, layer, head): whether to star a recall head, if at all,
  //       messages: the narration (one line per step, then the summary), or absent,
  //       left, pitch, barW: layout (viewBox units),
  //       xLabel, legend: [{swatch, text, star}]}
  function recallDrop(cfg) {
    const fig = document.getElementById(cfg.id);
    if (!fig) return;
    const svg = fig.querySelector(":scope > svg");
    const el = A.maker(svg);
    const narrate = !!cfg.messages;

    const PER = Math.max(...cfg.models.map((M) => M.recall.length)); // rows of recall heads
    const RANDOM = Math.max(...cfg.models.map((M) => M.random.length)); // rows of random heads
    const ROWS = 1 + PER + RANDOM; // rows per panel
    const STEPS = 3, SUMMARY = 3;

    // ---------- layout (viewBox units; the viewBox is 720 x 284)
    const LEFT = cfg.left || 58, PITCH = cfg.pitch || 134; // the panels
    const GUTTER_R = LEFT - 10; // right edge of the row group names
    const NAME_X = 11, BAR_X = 54, BAR_W = cfg.barW || 58; // inside a panel: head name, then the bar from 0 to 1
    const ROW = 20, BAR_H = 13, GROUP_GAP = 6, ROWS_T = 58;
    const group = (r) => (r === 0 ? 0 : r <= PER ? 1 : 2); // none, recall heads, random heads
    const rowY = (r) => ROWS_T + r * ROW + group(r) * GROUP_GAP; // top of row r
    const ROWS_B = rowY(ROWS - 1) + ROW;
    const AXIS_Y = ROWS_B + 3;
    const BOX = 7; // the square beside a head name

    // ---------- timing, as fractions of a step
    const GROW = 0.6; // step 1: the top bar grows, then the baseline is drawn
    const STAGGER = 0.25, PLAY = 0.5; // steps 2 and 3: each head starts later than the one above

    const message = A.messageLine(el, { x: 8, y: 22, anchor: "start" }, cfg.messages || []);

    // ---------- the row groups, named once on the left
    [["no heads", "removed"], ["top", "recall", "heads"], ["random", "heads"]].forEach((words, g) => {
      const first = g === 0 ? 0 : g === 1 ? 1 : 1 + PER, last = g === 0 ? 0 : g === 1 ? PER : PER + RANDOM;
      const top = rowY(first), bottom = rowY(last) + ROW, mid = (top + bottom) / 2;
      const text = el("text", { "text-anchor": "end", class: "group" });
      words.forEach((word, i) => {
        el("tspan", { x: GUTTER_R, y: mid + (i - (words.length - 1) / 2) * 12, dy: "0.35em" }, text).textContent = word;
      });
      if (last > first) el("path", { d: `M${GUTTER_R + 7},${top + 3}h-3V${bottom - 3}h3`, class: "bracket" });
    });

    // ---------- the panels
    const panels = cfg.models.map((M, p) => {
      const x0 = LEFT + p * PITCH;
      const X = A.scale(0, 1, x0 + BAR_X, x0 + BAR_X + BAR_W);
      el("text", { x: x0 + (BAR_X + BAR_W) / 2 + 4, y: ROWS_T - 10, "text-anchor": "middle", class: "title small" })
        .textContent = M.title || M.name + " hybrid";

      const axis = el("g", { class: "axis" });
      el("path", { d: `M${X(0)},${ROWS_T}V${AXIS_Y}H${X(1)}`, class: "axis-line" }, axis);
      [[0, "0"], [0.5, "0.5"], [1, "1"]].forEach(([v, text]) => {
        el("line", { x1: X(v), x2: X(v), y1: AXIS_Y, y2: AXIS_Y + 3, class: "axis-line" }, axis);
        el("text", { x: X(v), y: AXIS_Y + 15, "text-anchor": "middle", class: "tick small" }, axis).textContent = text;
      });

      // row r: false for an empty row (a model with fewer heads in a group than another)
      const heads = [null].concat(
        Array.from({ length: PER }, (_, i) => M.recall[i] || false),
        Array.from({ length: RANDOM }, (_, i) => M.random[i] || false)
      );
      const rows = heads.map((head, r) => {
        if (head === false) return null;
        const y = rowY(r), mid = y + ROW / 2;
        const kind = r === 0 ? "none" : r <= PER ? "recall" : "random";
        const value = head ? head[2] : M.intact;
        const type = head ? cfg.typeOf(head[0], head[1]) : "";
        const colour = (head ? "type-" + type.toLowerCase() : "type-none") + (kind === "random" ? " random" : "");
        let box = null, name = null, drop = null, star = null;
        if (head) {
          box = el("rect", { x: x0 + 1, y: mid - BOX / 2, width: BOX, height: BOX, rx: 1.5, class: "head-box " + colour });
          name = el("text", { x: x0 + NAME_X, y: mid, dy: "0.35em", class: "head-name" });
          name.textContent = `L${head[0]}H${head[1]}`;
        }
        const ghost = el("rect", { y: mid - BAR_H / 2, height: BAR_H, class: "bar ghost " + colour });
        const bar = el("rect", { x: X(0), y: mid - BAR_H / 2, height: BAR_H, class: "bar " + colour });
        let dropX = X(M.intact);
        if (kind === "recall" && cfg.starred && cfg.starred(p, head[0], head[1])) {
          star = el("path", { d: A.starPath(4.5), transform: `translate(${X(M.intact) + 6},${mid})`, class: "star" });
          dropX = X(M.intact) + 10;
        }
        if (kind === "recall") {
          drop = el("text", { x: dropX + 2.5, y: mid, dy: "0.35em", class: "drop" });
          drop.textContent = "\u2212" + two(M.intact - value);
        }
        return { kind, head, type, value, box, name, ghost, bar, drop, star };
      });
      // drawn after the bars, so that it runs over them
      const baseline = el("line", { x1: X(M.intact), x2: X(M.intact), y1: ROWS_T, class: "baseline" });
      return { M, x0, X, rows, baseline };
    });

    const below = el("text", { x: 360, y: AXIS_Y + 35, "text-anchor": "middle", class: "axis-label" });
    below.textContent = cfg.xLabel;
    A.legend(el, cfg.legend, 360, AXIS_Y + 59);

    // ---------- drawing
    // One row, u of the way through its play (null: not played yet; 1: done).
    //   none:   the bar grows from nothing to the intact recall.
    //   recall: the bar appears at the baseline and falls to its value; the part it lost stays
    //           as a faint segment. The drop is written beside it only while the row is marked.
    //   random: the same, with a shiver on the way; the bar ends at its value, on or next to the baseline.
    // The square beside a head's name empties as the head is removed.
    function pose(P, R, u, marked) {
      const intact = P.M.intact, there = u !== null;
      R.bar.setAttribute("visibility", there ? "visible" : "hidden");
      R.ghost.setAttribute("visibility", there && R.kind !== "none" ? "visible" : "hidden");
      if (R.drop) R.drop.setAttribute("opacity", there && marked ? clamp((u - 0.75) / 0.25, 0, 1) : 0);
      if (R.star) R.star.setAttribute("opacity", there ? clamp((u - 0.8) / 0.2, 0, 1) : 0);
      if (R.box) R.box.setAttribute("fill-opacity", 1);
      if (!there) return;
      let v;
      if (R.kind === "none") {
        v = intact * ease(u);
      } else {
        const fall = ease(clamp((u - 0.2) / 0.6, 0, 1));
        v = lerp(intact, R.value, fall);
        if (R.kind === "random") {
          const s = clamp((u - 0.2) / 0.8, 0, 1);
          v += 0.05 * Math.sin(s * 8 * Math.PI) * (1 - s);
        }
        R.bar.setAttribute("opacity", clamp(u / 0.15, 0, 1));
        R.box.setAttribute("fill-opacity", 1 - fall);
        R.ghost.setAttribute("x", P.X(Math.min(v, intact)));
        R.ghost.setAttribute("width", P.X(intact) - P.X(Math.min(v, intact)));
      }
      R.bar.setAttribute("width", Math.max(0, P.X(v) - P.X(0)));
    }

    // view: {message: index into messages, -1 for none, or a line of text,
    //        base: how far down the baseline is drawn (0 to 1),
    //        u(p, r): how far row r of panel p is through its play (see pose),
    //        marked: the row being pointed at, as p * ROWS + r, or -1}
    function draw(view) {
      if (typeof view.message === "string") message.say(view.message);
      else message.show(view.message);
      panels.forEach((P, p) => {
        P.baseline.setAttribute("visibility", view.base > 0 ? "visible" : "hidden");
        P.baseline.setAttribute("y2", lerp(ROWS_T, ROWS_B, view.base));
        P.rows.forEach((R, r) => {
          if (!R) return;
          const marked = view.marked === p * ROWS + r;
          pose(P, R, view.u(p, r), marked);
          if (R.name) R.name.classList.toggle("on", marked);
        });
      });
    }

    // ---------- playback
    let resting = false; // the animation has finished, so pointing at a row works
    let tween = 0;
    const REST = narrate ? SUMMARY : -1; // the line at rest

    // Step g (k from g to g + 1) plays row group g in every panel at once.
    function render(k, playing) {
      cancelAnimationFrame(tween);
      resting = !playing;
      const step = playing ? Math.min(STEPS - 1, Math.floor(k)) : STEPS;
      const f = k - step; // how far through the step
      draw({
        // the previous step's line stays for the first moments of a step
        message: !narrate || !playing ? REST : f >= 0.05 ? step : step - 1,
        base: step > 0 ? 1 : clamp((f - GROW) / (1 - GROW), 0, 1),
        u(p, r) {
          const g = group(r);
          if (g !== step) return g < step ? 1 : null;
          if (g === 0) return f > 0 ? clamp(f / GROW, 0, 1) : null;
          const start = STAGGER * ((r - 1) % PER);
          return f > start ? clamp((f - start) / PLAY, 0, 1) : null;
        },
        marked: -1,
      });
    }
    // Linear in time: the pieces of a step are eased one by one above.
    const player = A.autoplay(fig, render, STEPS, { move: 1700, hold: 600, ease: (t) => t });

    // ---------- pointing at a row, once the animation has finished
    function describe(P, R) {
      const model = P.M.name, intact = two(P.M.intact), after = two(R.value);
      if (R.kind === "none") return `${model}: recall with no heads removed is ${intact}`;
      const head = `L${R.head[0]} H${R.head[1]} (${R.type})`;
      if (R.kind === "recall") return `${model}: removing ${head} takes recall from ${intact} to ${after}`;
      return after === intact
        ? `${model}: removing random head ${head} leaves recall at ${intact}`
        : `${model}: removing random head ${head} moves recall from ${intact} to ${after}`;
    }
    // Replays row i (p * ROWS + r) and spells out its numbers; i = -1 goes back to rest.
    const AGAIN = 550; // ms
    function point(i) {
      if (!resting || player.playing) return;
      cancelAnimationFrame(tween);
      if (i < 0) return draw({ message: REST, base: 1, u: () => 1, marked: -1 });
      const p = Math.floor(i / ROWS), r = i % ROWS, t0 = performance.now();
      const text = describe(panels[p], panels[p].rows[r]);
      const step = (now) => {
        const u = A.reduced ? 1 : clamp((now - t0) / AGAIN, 0, 1);
        draw({ message: text, base: 1, u: (q, s) => (q === p && s === r ? u : 1), marked: i });
        if (u < 1) tween = requestAnimationFrame(step);
      };
      step(t0);
    }
    const hit = A.hits(el, point);
    // one zone per row, across the whole panel; a group's zones meet halfway to the next group
    panels.forEach((P, p) => {
      P.rows.forEach((R, r) => {
        if (!R) return;
        const top = rowY(r) - (r > 0 && group(r) !== group(r - 1) ? GROUP_GAP / 2 : 0);
        const bottom = rowY(r) + ROW + (r < ROWS - 1 && group(r) !== group(r + 1) ? GROUP_GAP / 2 : 0);
        hit(P.x0, top, PITCH, bottom - top, p * ROWS + r);
      });
    });
  }

  const isNoPELayer = (layer) => (layer + 1) % 4 === 0; // every fourth layer is full attention with NoPE
  const byLayer = (layer) => (isNoPELayer(layer) ? "NoPE" : "SWA");
  const SWA_LEGEND = [
    { swatch: "bar type-swa", text: "Head in an SWA layer" },
    { swatch: "bar type-nope", text: "Head in a full-attention NoPE layer" },
  ];

  // The line on top of Figures 3 and 9: one per step, then the summary at rest.
  const DROP_MESSAGES = [
    { text: "Recall with no heads removed" },
    { text: "Remove a recall head: recall drops" },
    { text: "Remove a random head: recall barely moves" },
    { text: ["Removing a ", ["recall head", "hot"], " hurts recall whereas removing a ", ["random head", "quiet"], " does not"] },
  ];

  // ---------- Figure 3
  recallDrop({
    id: "fig-recall-drop",
    models: [
      {
        name: "SWA 128", intact: 0.85,
        recall: [[19, 14, 0.67], [7, 7, 0.76], [19, 4, 0.77]],
        random: [[6, 15, 0.85], [16, 5, 0.85], [11, 7, 0.85]],
      },
      {
        name: "SWA 512", intact: 0.75,
        recall: [[23, 6, 0.52], [23, 10, 0.60], [19, 9, 0.61]],
        random: [[10, 5, 0.75], [21, 3, 0.75], [3, 4, 0.76]],
      },
      {
        name: "SWA 1K", intact: 0.65,
        recall: [[6, 0, 0.46], [23, 10, 0.56], [23, 2, 0.56]],
        random: [[0, 2, 0.65], [14, 10, 0.64], [3, 10, 0.65]],
      },
      {
        name: "SWA 2K", intact: 0.63,
        recall: [[16, 5, 0.37], [21, 6, 0.51], [13, 14, 0.56]],
        random: [[0, 11, 0.64], [19, 6, 0.61], [23, 13, 0.62]],
      },
      {
        name: "SWA 4K", intact: 0.71,
        recall: [[6, 6, 0.24], [21, 11, 0.51], [8, 7, 0.66]],
        random: [[12, 0, 0.71], [17, 15, 0.70], [11, 3, 0.71]],
      },
    ],
    typeOf: byLayer,
    messages: DROP_MESSAGES,
    xLabel: "Avg recall accuracy",
    legend: SWA_LEGEND,
  });

  // ---------- Figure 5: the 16K extensions. A star marks a head that was also one of the
  // model's top recall heads before the extension (Figure 3).
  const BEFORE = [
    [[19, 14], [7, 7], [19, 4]],
    [[23, 6], [23, 10], [19, 9]],
    [[6, 0], [23, 10], [23, 2]],
    [[16, 5], [21, 6], [13, 14]],
    [[6, 6], [21, 11], [8, 7]],
  ];
  recallDrop({
    id: "fig-recall-drop-ext",
    models: [
      {
        name: "SWA 128", intact: 0.83,
        recall: [[19, 14, 0.68], [7, 7, 0.72], [19, 4, 0.74]],
        random: [[6, 15, 0.84], [16, 5, 0.83], [11, 7, 0.84]],
      },
      {
        name: "SWA 512", intact: 0.67,
        recall: [[23, 6, 0.41], [23, 10, 0.49], [19, 9, 0.56]],
        random: [[10, 5, 0.67], [3, 4, 0.68]],
      },
      {
        name: "SWA 1K", intact: 0.56,
        recall: [[23, 10, 0.44], [6, 0, 0.45], [23, 2, 0.46]],
        random: [[0, 2, 0.55], [14, 10, 0.54], [3, 10, 0.56]],
      },
      {
        name: "SWA 2K", intact: 0.45,
        recall: [[16, 5, 0.29], [21, 6, 0.32], [13, 14, 0.36]],
        random: [[0, 11, 0.46], [19, 6, 0.46], [23, 13, 0.44]],
      },
      {
        name: "SWA 4K", intact: 0.58,
        recall: [[6, 6, 0.21], [21, 11, 0.39], [8, 7, 0.55]],
        random: [[12, 0, 0.58], [11, 3, 0.57]],
      },
    ],
    typeOf: byLayer,
    starred: (p, layer, head) => BEFORE[p].some((h) => h[0] === layer && h[1] === head),
    // narrower bars leave room for a star and a drop label before the next panel
    pitch: 136, barW: 50,
    xLabel: "Overall accuracy, 512 to 16K",
    legend: SWA_LEGEND.concat([{ swatch: "star", text: "Recall head before extension", star: true }]),
  });

  // ---------- Figure 9: every layer has 8 ALiBi heads (0 to 7) and 8 NoPE heads (8 to 15)
  recallDrop({
    id: "fig-alibi-drop",
    models: [
      {
        name: "ALiBi-NoPE SWA 128", title: "ALiBi-NoPE SWA 128", intact: 0.83,
        recall: [[9, 12, 0.12], [18, 11, 0.54]],
        random: [[8, 2, 0.83], [11, 7, 0.84], [15, 12, 0.84]],
      },
      {
        name: "ALiBi-NoPE Full", title: "ALiBi-NoPE Full", intact: 0.87,
        recall: [[9, 7, 0.58], [11, 7, 0.75], [11, 6, 0.81]],
        random: [[3, 5, 0.87], [8, 13, 0.87], [11, 9, 0.86]],
      },
    ],
    typeOf: (layer, head) => (head >= 8 ? "NoPE" : "ALiBi"),
    messages: DROP_MESSAGES,
    left: 255, pitch: 150,
    xLabel: "Avg recall accuracy",
    legend: [
      { swatch: "bar type-alibi", text: "ALiBi head" },
      { swatch: "bar type-nope", text: "Full-attention NoPE head" },
    ],
  });
})();
