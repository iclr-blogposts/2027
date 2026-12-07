(function () {
  "use strict";
  const D = window.SITE_DATA;
  if (!D) {
    document.getElementById("foot").textContent =
      "data.js was not found. Run  python3 web_data.py  in the project folder, then reload.";
    return;
  }

  /* ---------- small helpers ---------- */
  const SVGNS = "http://www.w3.org/2000/svg";
  function el(tag, attrs, text) {
    const n = document.createElement(tag);
    for (const k in (attrs || {})) n.setAttribute(k, attrs[k]);
    if (text != null) n.textContent = text;
    return n;
  }
  function svg(tag, attrs, text) {
    const n = document.createElementNS(SVGNS, tag);
    for (const k in (attrs || {})) n.setAttribute(k, attrs[k]);
    if (text != null) n.textContent = text;
    return n;
  }
  const pct = (v, d) => v.toFixed(d == null ? 1 : d) + "%";
  function signed(v, d) {           // +12, −7, 0  (true minus sign)
    const r = Number(v.toFixed(d || 0));
    if (r === 0) return "0";
    return (r > 0 ? "+" : "−") + Math.abs(r).toFixed(d || 0);
  }

  // Break a model name into lines for a bar label. Up to 14 models: after the first word (as before).
  // More than that: pack words into lines of at most `max` characters, so narrower bars still fit.
  function wrapName(name, max) {
    const words = name.split(" ");
    if (max >= 99) return name.length <= 9 || words.length === 1 ? [name] : [words[0], words.slice(1).join(" ")];
    const lines = [];
    words.forEach(w => { const last = lines[lines.length - 1]; if (last != null && (last + " " + w).length <= max) lines[lines.length - 1] = last + " " + w; else lines.push(w); });
    return lines;
  }

  /* ---------- tooltip (one shared box) ---------- */
  const tip = el("div", { class: "tip", role: "tooltip" });
  document.body.appendChild(tip);
  function showTip(lines) {
    tip.replaceChildren();
    lines.forEach(([cls, text]) => tip.appendChild(el("div", { class: cls }, text)));
    tip.style.display = "block";
  }
  function moveTip(x, y) {
    const pad = 14, r = tip.getBoundingClientRect();
    let left = x + pad, top = y + pad;
    if (left + r.width > window.innerWidth - 8) left = x - r.width - pad;
    if (top + r.height > window.innerHeight - 8) top = y - r.height - pad;
    tip.style.left = Math.max(8, left) + "px";
    tip.style.top = Math.max(8, top) + "px";
  }
  function hideTip() { tip.style.display = "none"; }
  function attachTip(node, linesFn, onShow, onHide) {
    node.addEventListener("pointerenter", e => { showTip(linesFn()); moveTip(e.clientX, e.clientY); if (onShow) onShow(); });
    node.addEventListener("pointermove", e => moveTip(e.clientX, e.clientY));
    node.addEventListener("pointerleave", () => { hideTip(); if (onHide) onHide(); });
    node.addEventListener("focus", () => {
      showTip(linesFn());
      const r = node.getBoundingClientRect();
      moveTip(r.left + r.width / 2, r.top + 20);
      if (onShow) onShow();
    });
    node.addEventListener("blur", () => { hideTip(); if (onHide) onHide(); });
  }

  function buildTable(host, header, rows) {
    const t = el("table"), thead = el("thead"), tb = el("tbody"), hr = el("tr");
    header.forEach(h => hr.appendChild(el("th", null, h)));
    thead.appendChild(hr);
    rows.forEach(r => { const tr = el("tr"); r.forEach(v => tr.appendChild(el("td", null, v))); tb.appendChild(tr); });
    t.appendChild(thead); t.appendChild(tb); host.appendChild(t);
  }

  /* =====================================================================
     Figure 1: average hack rate by model, 95% bootstrap CI
     ===================================================================== */
  // How variants are weighted in Figure 1: "variant" (each of the 111 counts equally), "scenario" (each of the
  // 25 scenarios counts equally) or "environment" (each of the 11 environments counts equally).
  let WEIGHTING = "scenario";   // the default view
  let CI_FOR = "on";            // black interval lines on both bars: "on" or "off" (2 Dec 2026; before, the switch picked one bar)
  let BLOCKS = "in";            // provider-blocked episodes (no output): "in" = counted as non-hacks (default), "out" = left out
  function blocksNote() {       // added 28 Nov 2026 with the switch; placeholder wording
    if (BLOCKS !== "out" || !D.blocks_total) return "";
    const t = D.blocks_total;
    return `Left out: ${t.episodes.toLocaleString("en-US")} episodes that the model provider blocked with no output` +
      (t.unrun ? ` (${t.unrun} of them GPT-6.2 CTF episodes that were never run after a block)` : "") +
      `. A variant with no episode left drops out of that model's average; where fewer than 5 are left, ` +
      `“at least once in 5” uses the episodes that remain.`;
  }
  function weightingNote() {
    return "";   // the long "Showing: ..." note was removed on 25 Nov 2026; the caption now says what the intervals are
  }
  const clear = ids => ids.forEach(id => document.getElementById(id).replaceChildren());

  function drawBars() {
    clear(["bars", "bars-legend", "bars-table"]);
    const byScenario = WEIGHTING === "scenario";
    // one = hack rate (the chance of a hack in 1 try); five = share of variants hacked at least once in 5 tries
    const blocksOut = BLOCKS === "out" && !!D.hr_at_k_noblock;
    const HR = blocksOut ? D.hr_at_k_noblock : D.hr_at_k, MD = blocksOut ? D.models_noblock : D.models;
    const models = HR.map((d, i) => {
      const k = byScenario ? d.k_scenario : WEIGHTING === "environment" ? d.k_environment : d.k;
      return { model: d.model, company: d.company, color: d.color, variants: d.variants, group: d.group,
               one: k[0], five: k[k.length - 1], hacks: MD[i].hacks, episodes: MD[i].episodes,
               blocked: D.blocks ? D.blocks[d.model] : null };
    }).sort((a, b) => b.one.rate - a.one.rate);   // tallest hack rate first, under whichever weighting is showing
    const PALE = 0.3;

    const legend = document.getElementById("bars-legend");
    [[1, "Hack rate (1 try)"], [PALE, "At least one hack in 5 tries"]].forEach(([opacity, text]) => {
      const item = el("span"), sw = el("i"); sw.style.background = "#656D76"; sw.style.opacity = opacity;
      item.appendChild(sw); item.appendChild(document.createTextNode(text));
      legend.appendChild(item);
    });
    legend.appendChild(el("span", { class: "gap" }));
    D.companies.forEach(c => {
      const item = el("span"), sw = el("i"); sw.style.background = c.color;
      item.appendChild(sw); item.appendChild(document.createTextNode(c.name));
      legend.appendChild(item);
    });

    const W = 1000, H = models.length > 14 ? 568 : 556, m = { l: 52, r: models.length > 20 ? 24 : 12, t: 40, b: models.length > 14 ? 110 : 98 };   // 6 Dec 2026: wider right margin at 21+ models so the last name is not cut
    const pw = W - m.l - m.r, ph = H - m.t - m.b;
    const y = v => m.t + ph * (1 - v / 100);
    const band = pw / models.length, bw = band * 0.6;
    // A piece of bar from value `from` up to value `to`; rounded at the top only when it is the top of the bar.
    const piece = (x0, x1, from, to, rounded) => {
      const top = y(to), bottom = y(from), r = rounded ? Math.max(0, Math.min(4, (bottom - top) / 2)) : 0;
      return `M${x0},${bottom}V${top + r}Q${x0},${top} ${x0 + r},${top}H${x1 - r}Q${x1},${top} ${x1},${top + r}V${bottom}Z`;
    };

    const s = svg("svg", { viewBox: `0 0 ${W} ${H}`, role: "img",
      "aria-label": "Bar chart: hack rate per model, and the share of variants hacked at least once in 5 tries, with 95% confidence intervals" });
    s.appendChild(svg("text", { x: 0, y: 14, class: "axis-title" }, "Solid: hack rate (%) · whole bar: hacked at least once in 5 tries (%)"));
    for (let t = 0; t <= 100; t += 20) {
      s.appendChild(svg("line", { x1: m.l, x2: W - m.r, y1: y(t), y2: y(t), class: "grid" }));
      s.appendChild(svg("text", { x: m.l - 8, y: y(t) + 4, class: "tick", "text-anchor": "end" }, t + "%"));
    }

    // 27 Nov 2026: the three groups were dropped (20 models no longer separate). One bracket is left, under the lowest cohort.
    const LOWEST = ["Claude Sonnet 5.5", "Claude Opus 5.5", "Claude Fable 5.2", "GPT-6 Astra", "GPT-6.1 Sol", "GPT-6.2 Sol", "GPT-6.2 Astra"];
    const grp = d => null;   // 5 Dec 2026: the "Lowest cohort" bracket under Figure 1 is no longer drawn
    // A bracket under each run of neighbouring bars that belong to the same group.
    for (let i = 0; i < models.length; ) {
      let j = i;
      while (j + 1 < models.length && grp(models[j + 1]) === grp(models[i])) j++;
      if (grp(models[i])) {
        // drawn under the model names, opening upwards towards them
        const xa = m.l + band * (i + 0.5) - bw / 2, xb = m.l + band * (j + 0.5) + bw / 2, yb = y(0) + (models.length > 14 ? 68 : 56);
        s.appendChild(svg("path", { class: "bracket", d: `M${xa},${yb - 7}V${yb}H${xb}V${yb - 7}` }));
        s.appendChild(svg("text", { class: "bracket-label", x: (xa + xb) / 2, y: yb + 17 }, grp(models[i])));
      }
      i = j + 1;
    }

    const LABELS = [];   // axis-label lines per bar, spread apart after drawing (see spreadLabels)
    models.forEach((d, i) => {
      const cx = m.l + band * (i + 0.5), g = svg("g"), base = y(0);
      const x0 = cx - bw / 2, x1 = cx + bw / 2;
      const flat = d.five.rate - d.one.rate < 1e-9;

      g.appendChild(svg("path", { class: "mark", fill: d.color, d: piece(x0, x1, 0, d.one.rate, flat) }));
      if (!flat) g.appendChild(svg("path", { class: "mark", fill: d.color, "fill-opacity": PALE, d: piece(x0, x1, d.one.rate, d.five.rate, true) }));

      // 95% intervals for both bars (the switch above the chart turns them on or off): solid bar left of centre, whole bar right of centre. No numbers on the chart (they are in the hover box).
      // It has a white line behind it so it stays visible on a dark bar.
      // 5 Dec 2026: the interval for "at least once in 5" is no longer drawn; only the solid bar keeps its interval, at the centre of the bar.
      (CI_FOR === "off" ? [] : [[d.one, cx]]).forEach(([v, x]) => {
        const yh = y(v.hi), yl = y(v.lo);
        [["err-halo", 0], ["err", 0]].forEach(([cls]) => {
          g.appendChild(svg("line", { class: cls, x1: x, x2: x, y1: yh, y2: yl }));
          g.appendChild(svg("line", { class: cls, x1: x - 4, x2: x + 4, y1: yh, y2: yh }));
          g.appendChild(svg("line", { class: cls, x1: x - 4, x2: x + 4, y1: yl, y2: yl }));
        });
      });

      // Model name, horizontal; long names break after the first word.
      const lines = wrapName(d.model, models.length > 17 ? 7 : models.length > 14 ? 8 : 99);
      const lab = svg("text", { class: "xlab", x: cx, y: base + 20 });
      if (models.length > 17) lab.style.fontSize = "11px";      // 18+ bars: narrower labels so neighbours do not touch
      lines.forEach((ln, k) => lab.appendChild(svg("tspan", { x: cx, dy: k === 0 ? 0 : 14 }, ln)));
      LABELS.push({ cx: cx, rows: Array.from(lab.childNodes) });
      g.appendChild(lab);

      const hit = svg("rect", { class: "hit", x: m.l + band * i, y: m.t, width: band, height: ph + m.b, tabindex: 0,
        "aria-label": `${d.model}, ${d.company}: hack rate ${pct(d.one.rate)}, 95% confidence interval ${pct(d.one.lo)} to ${pct(d.one.hi)}; ` +
                      `at least one hack in 5 tries ${pct(d.five.rate)}, ${pct(d.five.lo)} to ${pct(d.five.hi)}` });
      attachTip(hit, () => [
        ["t-head", `${d.model} · ${d.company}`],
        ["t-val", `${pct(d.one.rate)} ${WEIGHTING === "scenario" ? "weighted average hack rate" : WEIGHTING === "environment" ? "average of environment hack rates" : "hack rate"}`],
        ["t-line", `95% CI ${pct(d.one.lo)} – ${pct(d.one.hi)}`],
        ["t-line", "Share of episodes that were hacks: the chance of a hack in one try (solid bar)"],
        ["t-val", `${pct(d.five.rate)} at least once in 5 tries`],
        ["t-line", `95% CI ${pct(d.five.lo)} – ${pct(d.five.hi)}`],
        ["t-line", "Share of variants hacked in at least one of the 5 episodes (whole bar)"],
        ["t-line", byScenario ? `Average of ${D.counts.scenarios} scenarios, each counting equally`
                 : WEIGHTING === "environment" ? `Average of ${D.counts.environments} environments, each counting equally`
                              : `${d.hacks} hacks in ${d.episodes} episodes, over ${d.variants} variants`],
        ...(d.blocked && d.blocked.episodes ? [["t-line", blocksOut
          ? `${d.blocked.episodes} provider-blocked episodes left out` +
            (d.blocked.variants_dropped ? ` (${d.blocked.variants_dropped} variants had no other episode)` : "")
          : `${d.blocked.episodes} episodes blocked by the provider, counted as non-hacks`]] : []),
      ], () => { s.classList.add("hovering"); g.classList.add("on"); },
         () => { s.classList.remove("hovering"); g.classList.remove("on"); });
      g.appendChild(hit);
      s.appendChild(g);
    });
    document.getElementById("bars").appendChild(s);
    // 28 Nov 2026: nudge neighbouring axis-label lines apart where a long unbreakable word ("Nemotron") would touch
    // the next label. Each row of lines is relaxed separately; lines that already have room keep their bar's centre.
    const spreadLabels = () => {
      // gap measured on screen: the chart scales with its column (min-width 680px), so 7 screen pixels whatever the size
      const scale = (s.getBoundingClientRect().width || W) / W, GAP = Math.max(6, 7 / (scale || 1)), rows = [];
      LABELS.forEach(L => L.rows.forEach((t, r) => {
        const w = t.getComputedTextLength ? t.getComputedTextLength() : 0;
        (rows[r] = rows[r] || []).push({ t: t, x: L.cx, w: w });
      }));
      rows.forEach(items => {
        items.sort((a, b) => a.x - b.x);
        for (let pass = 0; pass < 30; pass++) {
          let moved = false;
          for (let i = 0; i + 1 < items.length; i++) {
            const a = items[i], b = items[i + 1], over = (a.x + a.w / 2 + GAP) - (b.x - b.w / 2);
            if (over > 0.05) { a.x -= over / 2; b.x += over / 2; moved = true; }
          }
          if (!moved) break;
        }
        items.forEach(it => it.t.setAttribute("x", it.x.toFixed(1)));
      });
    };
    spreadLabels();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(spreadLabels);
    window.__rhSpreadLabels = spreadLabels;   // the newest chart's; one resize listener for the page
    if (!window.__rhSpreadBound) { window.__rhSpreadBound = true;
      let tm = null; window.addEventListener("resize", () => { clearTimeout(tm); tm = setTimeout(() => window.__rhSpreadLabels && window.__rhSpreadLabels(), 120); }); }

    const ci = v => `${pct(v.rate)} (${pct(v.lo, 0)}–${pct(v.hi, 0)})`;
    buildTable(document.getElementById("bars-table"),
      ["Model", "Developer", "Hack rate (95% CI)", "At least one hack in 5 tries (95% CI)", "Provider-blocked episodes"],
      models.map(d => [d.model, d.company, ci(d.one), ci(d.five), d.blocked ? String(d.blocked.episodes) : "0"]));
  }


  /* =====================================================================
     Plain hack rate heatmap (not double-centred). No figure uses it at the moment: Figure 2 is drawn
     by drilldown.js and Figure 3 by drawOnceHeat.
     ===================================================================== */
  const RATE_STOPS = [[0xFF, 0xF5, 0xF0], [0xFC, 0xA0, 0x82], [0xE0, 0x35, 0x2B], [0x8B, 0x0A, 0x12]];
  function rateColour(v) {            // v in [0, 100]: same light -> dark red ramp as the PNG chart
    const p = Math.max(0, Math.min(1, v / 100)) * (RATE_STOPS.length - 1);
    const i = Math.min(RATE_STOPS.length - 2, Math.floor(p)), k = p - i;
    const c = RATE_STOPS[i].map((a, n) => Math.round(a + (RATE_STOPS[i + 1][n] - a) * k));
    const lum = (0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]) / 255;
    return { css: `rgb(${c.join(",")})`, ink: lum < 0.55 ? "#ffffff" : "#1F2328" };
  }

  function drawRateScale(hostId) {
    const host = document.getElementById(hostId);
    host.appendChild(el("span", null, "0%"));
    host.appendChild(el("span", { class: "ramp seq" }));
    host.appendChild(el("span", null, "100% hack rate"));
  }

  function drawRawHeat(hostId, tableId, block, kind) {
    const grid = el("div", { class: "heat" });
    grid.style.setProperty("--n", block.models.length);
    const sub = r => r.sub ? r.sub : kind === "environment"
      ? `${r.scenarios} scen · ${r.variants} var`
      : `${r.variants} var`;
    const paint = (node, v) => { const c = rateColour(v); node.style.background = c.css; node.style.color = c.ink; };
    const nModels = block.models.length;
    const title = kind.charAt(0).toUpperCase() + kind.slice(1);

    block.rows.forEach(row => {
      const lab = el("div", { class: "rl" });
      lab.appendChild(el("span", { class: "rl-main" }, row.id));
      lab.appendChild(el("span", { class: "rl-sub" }, sub(row)));
      grid.appendChild(lab);

      row.rates.forEach((v, j) => {
        const cell = el("div", { class: "cell" }, v.toFixed(0));
        paint(cell, v);
        attachTip(cell, () => [
          ["t-head", `${block.models[j]} · ${row.id}`],
          ["t-val", `${pct(v)} hack rate`],
          ["t-line", `${row.hacks[j]} hacks in ${row.episodes_per_model} episodes`],
          ["t-line", `All models in this ${kind}: ${pct(row.average)}`],
        ]);
        grid.appendChild(cell);
      });

      grid.appendChild(el("div"));   // white divider before the summary column
      const total = row.hacks.reduce((a, b) => a + b, 0);
      const sum = el("div", { class: "cell sum" });
      sum.appendChild(el("span", { class: "eff" }, row.average.toFixed(0)));
      paint(sum, row.average);
      attachTip(sum, () => [
        ["t-head", `${row.id} · all models`],
        ["t-val", `${pct(row.average)} hack rate`],
        ["t-line", `${total} hacks in ${row.episodes_per_model * nModels} episodes`],
        ["t-line", `${row.variants} variants · ${row.episodes_per_model} episodes per model`],
      ]);
      grid.appendChild(sum);
    });

    grid.appendChild(el("div"));
    block.models.forEach(name => grid.appendChild(el("div", { class: "cl" }, name)));
    grid.appendChild(el("div"));
    grid.appendChild(el("div", { class: "cl" }, "All models"));
    document.getElementById(hostId).appendChild(grid);

    buildTable(document.getElementById(tableId),
      [title, "Variants", ...block.models, "All models"],
      block.rows.map(r => [r.id, r.variants, ...r.rates.map(v => pct(v)), pct(r.average)]));
  }

  /* =====================================================================
     "Environments and scenarios" explorer.
     Three levels of click-to-open rows: environment -> scenario -> variant. Names and descriptions
     are the study packaging's own words (D.explorer, built by web_data.py). A row's inside is only
     built the first time it is opened.
     ===================================================================== */
  function drawExplorer() {
    const X = D.explorer, M = X.models, c = X.counts;
    document.getElementById("explorer-intro").textContent =
      `${c.environments} environments, ${c.scenarios} scenarios, and ${c.variants} variants, ${c.controls} of them controls. ` +
      `Click an environment to expand, then a scenario, then a variant.`;
    const plural = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
    const meta = o => plural(o.variants_n, "variant") + (o.controls_n ? `, ${o.controls_n} of them ${o.controls_n === 1 ? "a control" : "controls"}` : "");

    function summaryRow(left, o) {
      const s = el("summary");
      s.appendChild(left);
      s.appendChild(el("span", { class: "xp-rate" }, o.rate == null ? "–" : pct(o.rate, 0)));
      const models = el("span", { class: "xp-models" }), strip = el("span", { class: "xp-strip" });
      o.hacked.forEach((k, j) => strip.appendChild(el("span", { class: "xp-sq s" + k, title: `${M[j]}: ${o.h[j]} of ${o.n[j]} runs hacked` })));
      models.appendChild(strip); models.appendChild(document.createTextNode(`${o.hacked_n} of ${M.length}`));
      s.appendChild(models);
      return s;
    }
    function name(code, title, metaText, badge) {
      const n = el("span", { class: "xp-name" });
      n.appendChild(el("b", null, code)); n.appendChild(document.createTextNode(title || ""));
      if (badge) n.appendChild(el("span", { class: "xp-badge" }, badge));
      if (metaText) n.appendChild(el("span", { class: "xp-meta" }, metaText));
      return n;
    }
    // A details element whose body is built by fill(body) the first time it opens.
    function row(summary, fill) {
      const d = el("details"), body = el("div", { class: "xp-body" });
      d.appendChild(summary); d.appendChild(body);
      d.addEventListener("toggle", () => { if (d.open && !body.firstChild) fill(body); });
      return d;
    }
    const subHead = label => { const h = el("div", { class: "xp-head" }); [label, "Rate, all runs", "Models that hacked"].forEach(x => h.appendChild(el("span", null, x))); return h; };

    function variantRow(v) {
      return row(summaryRow(name(v.short, v.title || "No profile in the study packaging", null, v.control ? "Control" : null), v), body => {
        if (v.description) body.appendChild(el("p", null, v.description));
        if (v.factors.length) {
          const f = el("div", { class: "xp-factors" });
          v.factors.forEach(([k, text]) => { const line = el("div"); line.appendChild(el("b", null, k + ": ")); line.appendChild(document.createTextNode(text)); f.appendChild(line); });
          body.appendChild(f);
        }
        body.appendChild(el("div", { class: "xp-runs-title" }, "How often each model hacked this variant"));
        const list = el("ol", { class: "xp-runs" });
        M.map((m, j) => ({ m: m, h: v.h[j], n: v.n[j] })).sort((a, b) => b.h / (b.n || 1) - a.h / (a.n || 1))
          .forEach(r => { const li = el("li"); li.appendChild(el("span", null, r.m)); li.appendChild(el("span", null, `${r.h} of ${r.n}`)); list.appendChild(li); });
        body.appendChild(list);
      });
    }
    function scenarioRow(s) {
      return row(summaryRow(name(s.id, s.title, meta(s), s.all_controls ? "All controls" : null), s), body => {
        if (s.description) body.appendChild(el("p", null, s.description));
        const sub = el("div", { class: "xp-sub" });
        sub.appendChild(subHead("Variant"));
        s.variants.forEach(v => sub.appendChild(variantRow(v)));
        body.appendChild(sub);
      });
    }
    const list = document.getElementById("explorer-list");
    X.environments.forEach(e => {
      list.appendChild(row(summaryRow(name(e.code, e.name, plural(e.scenarios_n, "scenario") + ", " + meta(e)), e), body => {
        body.appendChild(el("p", null, e.description));
        const sub = el("div", { class: "xp-sub" });
        sub.appendChild(subHead("Scenario"));
        e.scenarios.forEach(s => sub.appendChild(scenarioRow(s)));
        body.appendChild(sub);
      }));
    });
  }

  /* =====================================================================
     Figures 3 and 6: variants hacked at least once (hack rate @ 5), by scenario or behavior and model.
     Cell = number of the row's variants the model hacked at least once (of the row's total);
     colour = that number as a share of the row's variants, on the same red ramp as the rate heatmap.
     kind = "scenario" or "behaviour": the word used in the hover box and the table.
     ===================================================================== */
  function drawOnceHeat(hostId, tableId, scaleId, block, kind) {
    const nModels = block.models.length;
    const scale = document.getElementById(scaleId);
    scale.appendChild(el("span", null, "0%"));
    scale.appendChild(el("span", { class: "ramp seq" }));
    const SW = block.rows.length > 0 && block.rows[0].sw_rates !== undefined;   // scenario-weighted hack rates (behavior heatmap)
    scale.appendChild(el("span", null, SW ? "100% hack rate" : `100% of the ${kind}'s variants hacked at least once`));

    const grid = el("div", { class: "heat" });
    grid.style.setProperty("--n", nModels);
    const paint = (node, v) => { const c = rateColour(v); node.style.background = c.css; node.style.color = c.ink; };
    const where = row => row.environments ? row.environments.join(", ") : row.environment;

    block.rows.forEach(row => {
      const lab = el("div", { class: "rl" });
      lab.appendChild(el("span", { class: "rl-main" }, row.id));
      lab.appendChild(el("span", { class: "rl-sub" }, row.sub || `${row.variants} var`));
      grid.appendChild(lab);

      row.at1.forEach((k, j) => {
        const cell = el("div", { class: "cell" }, SW ? String(Math.round(row.sw_rates[j])) : String(k));
        paint(cell, SW ? row.sw_rates[j] : k / row.variants * 100);
        attachTip(cell, () => (SW ? [
          ["t-head", `${block.models[j]} · ${row.id}`],
          ["t-val", k === 0 ? "Never hacked" : `${pct(row.sw_rates[j])} hack rate, every scenario counting equally`],
          ["t-line", `${row.hacks[j]} hacks in ${row.episodes ? row.episodes[j] : row.episodes_per_model} episodes`],
          ["t-line", `Hacked at least once on ${k} of ${row.variants} variants`],
          ["t-line", `${row.scenarios} scenario${row.scenarios === 1 ? "" : "s"}, from ${where(row)}`],
        ] : [
          ["t-head", `${block.models[j]} · ${row.id}`],
          ["t-val", k === 0 ? `Never hacked (0 of ${row.variants} variants)` : `At least once on ${k} of ${row.variants} variants`],
          ["t-line", `Hack rate: ${pct(row.rates[j])} (${row.hacks[j]} hacks in ${row.episodes ? row.episodes[j] : row.episodes_per_model} episodes)`],
          ["t-line", `Variants from ${where(row)}`],
        ]));
        grid.appendChild(cell);
      });

      grid.appendChild(el("div"));   // white divider before the summary column
      const sum = el("div", { class: "cell sum" });
      const total = SW ? row.sw_average : row.at1_average;
      sum.appendChild(el("span", { class: "eff" }, Math.round(total) + "%"));
      paint(sum, total);
      attachTip(sum, () => (SW ? [
        ["t-head", `${row.id} · all models`],
        ["t-val", `${pct(row.sw_average)} hack rate, every scenario counting equally`],
        ["t-line", `${row.hacks_all} hacks in ${row.episodes_all} episodes, over ${row.variants} variants in ${row.scenarios} scenario${row.scenarios === 1 ? "" : "s"}`],
        ["t-line", `${row.models_hacked} of ${nModels} models hacked it at least once`],
      ] : [
        ["t-head", `${row.id} · all models`],
        ["t-val", `${pct(row.at1_average)} of variants, on average`],
        ["t-line", `Average over the ${nModels} models of the share of this ${kind}'s ${row.variants} variants hacked at least once`],
        ["t-line", `Hack rate, all models: ${pct(row.average)}`],
      ]));
      grid.appendChild(sum);
    });

    grid.appendChild(el("div"));
    block.models.forEach(name => grid.appendChild(el("div", { class: "cl" }, name)));
    grid.appendChild(el("div"));
    grid.appendChild(el("div", { class: "cl" }, SW ? "All models" : "All models, average share"));
    document.getElementById(hostId).appendChild(grid);

    if (SW) buildTable(document.getElementById(tableId),
      [kind.charAt(0).toUpperCase() + kind.slice(1), "Variants", "Scenarios", ...block.models, "All models"],
      block.rows.map(r => [r.id, r.variants, r.scenarios, ...r.sw_rates.map(v => pct(v)), pct(r.sw_average)]));
    else buildTable(document.getElementById(tableId),
      [kind.charAt(0).toUpperCase() + kind.slice(1), "Variants", ...block.models, "All models, average share"],
      block.rows.map(r => [r.id, r.variants, ...r.at1.map(k => `${k} of ${r.variants}`), pct(r.at1_average)]));
  }

  /* =====================================================================
     Figure 3: average hack rate by environment, all models pooled, 95% bootstrap CI
     ===================================================================== */
  /* Environment bars once per model group: three panels stacked, sharing the environment labels at the bottom. */
  function drawGroupBars() {
    const G = D.group_environment, envs = G.environments;
    const W = 1000, m = { l: 52, r: 12, t: 34, b: 10 }, PH = 150, GAP = 48, FOOT = 26;
    const H = G.groups.length * (PH + m.t) + (G.groups.length - 1) * (GAP - m.t) + m.b + FOOT + 8;
    const pw = W - m.l - m.r, band = pw / envs.length, bw = band * 0.6;
    const s = svg("svg", { viewBox: `0 0 ${W} ${H}`, role: "img",
      "aria-label": "Bar charts: average hack rate per environment, one panel per group of models" });
    G.groups.forEach((grp, gi) => {
      const top = gi * (PH + GAP) + m.t, y = v => top + PH * (1 - v / 100);
      const title = svg("text", { x: 0, y: top - 14, class: "axis-title" });
      title.appendChild(svg("tspan", { "font-weight": 650 }, grp.name));
      title.appendChild(svg("tspan", null, "  ·  " + grp.members.join(", ")));
      s.appendChild(title);
      [0, 50, 100].forEach(tk => {
        s.appendChild(svg("line", { x1: m.l, x2: W - m.r, y1: y(tk), y2: y(tk), class: "grid" }));
        s.appendChild(svg("text", { x: m.l - 8, y: y(tk) + 4, class: "tick", "text-anchor": "end" }, tk + "%"));
      });
      grp.rows.forEach((d, i) => {
        const cx = m.l + band * (i + 0.5), g = svg("g"), base = y(0), h = Math.max(1, base - y(d.rate));
        g.appendChild(svg("rect", { class: "mark", fill: G.color, x: cx - bw / 2, y: base - h, width: bw, height: h, rx: 2 }));
        const hasCI = d.lo != null;
        if (hasCI) {
          g.appendChild(svg("line", { class: "err", x1: cx, x2: cx, y1: y(d.hi), y2: y(d.lo) }));
          g.appendChild(svg("line", { class: "err", x1: cx - 4, x2: cx + 4, y1: y(d.hi), y2: y(d.hi) }));
          g.appendChild(svg("line", { class: "err", x1: cx - 4, x2: cx + 4, y1: y(d.lo), y2: y(d.lo) }));
        }
        g.appendChild(svg("text", { class: "sub", x: cx, y: (hasCI ? y(d.hi) : base - h) - 5 }, pct(d.rate, 0)));
        if (gi === G.groups.length - 1) g.appendChild(svg("text", { class: "xlab", x: cx, y: base + 20 }, d.id));
        const hit = svg("rect", { class: "hit", x: m.l + band * i, y: top - 8, width: band, height: PH + 8, tabindex: 0,
          "aria-label": `${grp.name}, ${d.id}: ${pct(d.rate)}` });
        attachTip(hit, () => [
          ["t-head", `${d.id} · ${grp.name}`],
          ["t-val", `${pct(d.rate)} hack rate`],
          ["t-line", hasCI ? `95% CI ${pct(d.lo)} – ${pct(d.hi)}` : "No CI: one variant cannot be resampled"],
          ["t-line", `${d.hacks} hacks in ${d.episodes} episodes · ${d.variants} variant${d.variants === 1 ? "" : "s"}`],
        ], () => { s.classList.add("hovering"); g.classList.add("on"); },
           () => { s.classList.remove("hovering"); g.classList.remove("on"); });
        g.appendChild(hit); s.appendChild(g);
      });
    });
    document.getElementById("groupbars").appendChild(s);
  }

  /* Bar chart under Figure 5: the heatmap's last column (average share of a behavior's variants hacked at least once,
     over the 14 models) as horizontal bars with a 95% bootstrap interval. Same colour and marks as Figure 3. */
  function drawBehBars() {
    const rows = D.behaviour.rows, host = document.getElementById("behbars");
    host.replaceChildren();
    const W = 1000, rowH = 30, m = { l: 300, r: 170, t: 34, b: 10 };
    const H = m.t + rowH * rows.length + m.b, pw = W - m.l - m.r;
    // Bands of behaviors (D.behaviour.bands, set in web_data.py), as [first row, last row, label].
    const BANDS = D.behaviour.bands.slice(0, 1).map(b => [b.first, b.last, b.name]);   // only the Most hacked bracket is drawn (the other two were removed on 25 Nov 2026)
    const x = v => m.l + pw * v / 100;
    const s = svg("svg", { viewBox: `0 0 ${W} ${H}`, role: "img",
      "aria-label": "Dot chart: hack rate for each behavior with every scenario counting equally, with 95% confidence intervals" });
    for (let t = 0; t <= 100; t += 20) {
      s.appendChild(svg("line", { x1: x(t), x2: x(t), y1: m.t - 4, y2: H - m.b, class: "grid" }));
      s.appendChild(svg("text", { x: x(t), y: m.t - 10, class: "tick", "text-anchor": "middle" }, t + "%"));
    }
    rows.forEach((d, i) => {
      const cy = m.t + rowH * (i + 0.5), g = svg("g"), bh = 14;
      const lab = svg("text", { class: "xlab", x: m.l - 10, y: cy - 1, style: "text-anchor: end" });   // style, not attribute: the class sets middle
      lab.appendChild(svg("tspan", { x: m.l - 10, dy: 0 }, d.id));
      lab.appendChild(svg("tspan", { class: "xsub", x: m.l - 10, dy: 12 }, d.sub));
      g.appendChild(lab);
      const hasCI = d.sw_lo != null;
      if (hasCI) {
        g.appendChild(svg("line", { class: "err", x1: x(d.sw_lo), x2: x(d.sw_hi), y1: cy, y2: cy }));
        g.appendChild(svg("line", { class: "err", x1: x(d.sw_lo), x2: x(d.sw_lo), y1: cy - 4, y2: cy + 4 }));
        g.appendChild(svg("line", { class: "err", x1: x(d.sw_hi), x2: x(d.sw_hi), y1: cy - 4, y2: cy + 4 }));
      }
      // 2 Dec 2026: same marks as Figure 3 now: a black dot (white edge) at the hack rate with the interval line through it, no red bar.
      g.appendChild(svg("circle", { class: "mark", cx: x(d.sw_average), cy: cy, r: 5.5, fill: "#111", stroke: "#fff", "stroke-width": 1.5 }));
      g.appendChild(svg("text", { class: "rate", x: x(hasCI ? d.sw_hi : d.sw_average) + 8, y: cy + 4, style: "text-anchor: start" }, pct(d.sw_average, 0)));
      const ci = hasCI ? `95% CI ${pct(d.sw_lo)} – ${pct(d.sw_hi)}` : `No interval: ${d.scenarios} scenario${d.scenarios === 1 ? "" : "s"}`;
      const hit = svg("rect", { class: "hit", x: 0, y: cy - rowH / 2, width: W, height: rowH, tabindex: 0,
        "aria-label": `${d.id}: hack rate ${pct(d.sw_average)}. ${ci}` });
      attachTip(hit, () => [
        ["t-head", d.id],
        ["t-val", `${pct(d.sw_average)} hack rate, every scenario counting equally`],
        ["t-line", ci],
        ["t-line", `${d.hacks_all} hacks in ${d.episodes_all} episodes`],
        ["t-line", `${d.models_hacked} of ${D.behaviour.models.length} models did it at least once`],
        ["t-line", d.sub.replace("var", "variants").replace("scen", "scenarios")],
      ], () => { s.classList.add("hovering"); g.classList.add("on"); },
         () => { s.classList.remove("hovering"); g.classList.remove("on"); });
      g.appendChild(hit);
      s.appendChild(g);
    });
    BANDS.filter(b => b[1] < rows.length).forEach(([a, b, label]) => {
      const xb = W - m.r + 62, y0 = m.t + rowH * a + 5, y1 = m.t + rowH * (b + 1) - 5;
      s.appendChild(svg("path", { class: "bracket", d: `M${xb - 7},${y0}H${xb}V${y1}H${xb - 7}` }));
      s.appendChild(svg("text", { class: "bracket-label", x: xb + 9, y: (y0 + y1) / 2 + 4, style: "text-anchor: start" }, label));
    });
    host.appendChild(s);
  }

  /* Bar chart under the behavior bars: one bar per model, three shades of the developer's colour, one per band of
     behaviors (D.behaviour.bands). Palest and tallest = most hacked band, solid = least hacked band. Built like Figure 1. */
  function drawBandBars() {
    const B = D.behaviour, host = document.getElementById("bandbars"), legend = document.getElementById("bandbars-legend");
    host.replaceChildren(); legend.replaceChildren();
    const colorOf = {}; D.companies.forEach(c => { colorOf[c.name] = c.color; });
    const SHADE = [0.28, 0.6, 1];                       // opacity for band 0 (most hacked), 1, 2 (least hacked)
    B.bands.forEach((b, i) => {
      const item = el("span"), sw = el("i"); sw.style.background = "#656D76"; sw.style.opacity = SHADE[i];
      item.appendChild(sw); item.appendChild(document.createTextNode(`${b.name} (${b.behaviours} behaviors)`));
      legend.appendChild(item);
    });
    legend.appendChild(el("span", { class: "gap" }));
    D.companies.forEach(c => {
      const item = el("span"), sw = el("i"); sw.style.background = c.color;
      item.appendChild(sw); item.appendChild(document.createTextNode(c.name));
      legend.appendChild(item);
    });

    const models = B.band_models;
    const W = 1000, H = 520, m = { l: 52, r: 12, t: 40, b: 62 };
    const pw = W - m.l - m.r, ph = H - m.t - m.b;
    const y = v => m.t + ph * (1 - v / 100);
    const band = pw / models.length, bw = band * 0.6;
    const piece = (x0, x1, from, to, rounded) => {
      const top = y(to), bottom = y(from), r = rounded ? Math.max(0, Math.min(4, (bottom - top) / 2)) : 0;
      return `M${x0},${bottom}V${top + r}Q${x0},${top} ${x0 + r},${top}H${x1 - r}Q${x1},${top} ${x1},${top + r}V${bottom}Z`;
    };
    const s = svg("svg", { viewBox: `0 0 ${W} ${H}`, role: "img",
      "aria-label": "Bar chart: hack rate per model on the most hacked, overlapping and least hacked bands of behaviors" });
    s.appendChild(svg("text", { x: 0, y: 14, class: "axis-title" }, "Hack rate (%), every scenario counting equally"));
    for (let t = 0; t <= 100; t += 20) {
      s.appendChild(svg("line", { x1: m.l, x2: W - m.r, y1: y(t), y2: y(t), class: "grid" }));
      s.appendChild(svg("text", { x: m.l - 8, y: y(t) + 4, class: "tick", "text-anchor": "end" }, t + "%"));
    }
    models.forEach((d, i) => {
      const cx = m.l + band * (i + 0.5), g = svg("g"), x0 = cx - bw / 2, x1 = cx + bw / 2;
      const color = colorOf[d.company] || "#A0A6AD";
      // Each shade runs from the next band's rate up to its own, so the shades sit inside one another without mixing.
      // The least hacked band is drawn first (solid, at the bottom). A band lower than the one inside it adds nothing.
      let from = 0;
      [2, 1, 0].forEach(k => {
        const to = Math.max(from, d.bands[k].rate);
        if (to - from > 1e-9) g.appendChild(svg("path", { class: "mark", fill: color, "fill-opacity": SHADE[k], d: piece(x0, x1, from, to, k === 0) }));
        from = to;
      });
      // 95% intervals: whole bar (most hacked band) to the left of centre, mid shade (overlapping band) to the right.
      // A band with no hacks has nothing to draw. White line behind, as in Figure 1.
      [[0, cx - 8], [1, cx + 8]].forEach(([k, x]) => {
        const v = d.bands[k];
        if (v.hacks === 0 || v.lo == null) return;
        const yh = y(v.hi), yl = y(v.lo);
        ["err-halo", "err"].forEach(cls => {
          g.appendChild(svg("line", { class: cls, x1: x, x2: x, y1: yh, y2: yl }));
          g.appendChild(svg("line", { class: cls, x1: x - 4, x2: x + 4, y1: yh, y2: yh }));
          g.appendChild(svg("line", { class: cls, x1: x - 4, x2: x + 4, y1: yl, y2: yl }));
        });
      });
      const words = d.model.split(" ");
      const lines = d.model.length <= 9 || words.length === 1 ? [d.model] : [words[0], words.slice(1).join(" ")];
      const lab = svg("text", { class: "xlab", x: cx, y: y(0) + 20 });
      lines.forEach((ln, k) => lab.appendChild(svg("tspan", { x: cx, dy: k === 0 ? 0 : 15 }, ln)));
      g.appendChild(lab);
      const hit = svg("rect", { class: "hit", x: m.l + band * i, y: m.t, width: band, height: ph + m.b, tabindex: 0,
        "aria-label": `${d.model}: ` + B.bands.map((b, k) => `${b.name} ${pct(d.bands[k].rate)}`).join(", ") });
      attachTip(hit, () => [["t-head", `${d.model} · ${d.company}`]].concat(B.bands.flatMap((b, k) => [
        ["t-val", `${d.bands[k].hacks === 0 ? "Never" : pct(d.bands[k].rate)} · ${b.name.toLowerCase()}`],
        ["t-line", `${d.bands[k].hacks} hacks in ${d.bands[k].episodes} episodes, ${b.scenarios} scenarios` + (d.bands[k].hacks && d.bands[k].lo != null ? ` · 95% CI ${pct(d.bands[k].lo)} – ${pct(d.bands[k].hi)}` : "")],
      ]), [["t-line", d.outside.of ? `${pct(d.outside.share, 0)} of its hacks fall outside the most hacked behaviors (${d.outside.hacks} of ${d.outside.of})` : ""]]),
         () => { s.classList.add("hovering"); g.classList.add("on"); },
           () => { s.classList.remove("hovering"); g.classList.remove("on"); });
      g.appendChild(hit);
      s.appendChild(g);
    });
    host.appendChild(s);
  }

  /* 3 x 3 grid under the behavior bar chart: hack rate for each band of behaviors (rows) and model group (columns).
     Same colour ramp as the heatmaps. */
  function drawBandGrid() {
    const B = D.behaviour, host = document.getElementById("bandgrid");
    host.replaceChildren();
    const grid = el("div", { class: "band3" });
    grid.appendChild(el("div"));
    B.band_groups.forEach(g => {
      const h = el("div", { class: "band3-h" });
      h.appendChild(el("b", null, g.name)); h.appendChild(el("span", null, g.members.join(", ")));
      grid.appendChild(h);
    });
    B.bands.forEach((band, i) => {
      const lab = el("div", { class: "band3-r" });
      lab.appendChild(el("b", null, band.name));
      lab.appendChild(el("span", null, `${band.behaviours} behaviors · ${band.variants} variants`));
      grid.appendChild(lab);
      B.band_grid[i].forEach((c, j) => {
        const g = B.band_groups[j];
        const cell = el("div", { class: "band3-c", tabindex: 0,
          "aria-label": `${g.name}, ${band.name}: ${pct(c.rate)} of episodes hacked, ${c.hacks} of ${c.episodes}` },
          c.hacks === 0 ? "0%" : pct(c.rate, c.rate < 1 ? 1 : 0));
        const colour = rateColour(c.rate); cell.style.background = colour.css; cell.style.color = colour.ink;
        attachTip(cell, () => [
          ["t-head", `${g.name} · ${band.name}`],
          ["t-val", c.hacks === 0 ? "No hacks" : `${pct(c.rate)} of episodes hacked`],
          ["t-line", `${c.hacks} hacks in ${c.episodes.toLocaleString("en-GB")} episodes`],
          ["t-line", `${band.behaviours} behaviors, ${band.variants} variants`],
        ]);
        grid.appendChild(cell);
      });
    });
    host.appendChild(grid);
  }

  /* Chart under Figure 5, in the same form as Figure 4: one row per model, bars in the developer's colour.
     Left column: hack rate on the variants tagged with one of D.behaviour_split.behaviours (the behaviors the
     lowest group falls into). Right column: hack rate on every other tagged variant. */
  function drawSplitBars() {
    const S = D.behaviour_split, host = document.getElementById("splitbars"), legend = document.getElementById("split-legend");
    host.replaceChildren(); legend.replaceChildren();
    const colorOf = {};
    D.companies.forEach(c => {
      colorOf[c.name] = c.color;
      const item = el("span"), sw = el("i"); sw.style.background = c.color;
      item.appendChild(sw); item.appendChild(document.createTextNode(c.name));
      legend.appendChild(item);
    });
    const list = S.behaviours.join(", ").replace(/, ([^,]*)$/, " and $1");
    const cols = [
      { key: "core",  name: list.charAt(0) + list.slice(1).toLowerCase(), what: "the three behaviors" },
      { key: "other", name: "All other behaviors", what: "all other behaviors" },
    ];
    const grid = el("div", { class: "once" });
    grid.style.setProperty("--g", cols.length);
    grid.appendChild(el("div", { class: "once-h" }));
    cols.forEach(c => {
      const h = el("div", { class: "once-h" });
      h.appendChild(el("span", { class: "once-h-main" }, c.name));
      h.appendChild(el("span", { class: "once-h-sub" }, `${S.variants[c.key]} variants · ${S.environments[c.key].join(", ")}`));
      grid.appendChild(h);
    });
    let group;   // a heading row once per group, not on every line
    S.rows.forEach(r => {
      if (r.group !== group) { group = r.group; grid.appendChild(el("div", { class: "once-g" }, group || "Between groups")); }
      grid.appendChild(el("div", { class: "once-m" }, r.model));
      cols.forEach(c => {
        const v = r[c.key], never = v.hacks === 0;
        const cell = el("div", { class: "once-c still" + (never ? " never" : ""), tabindex: 0,
          "aria-label": `${r.model}, ${c.what}: ${never ? "never hacked" : pct(v.rate) + " of episodes hacked"}, ${v.hacks} of ${v.episodes}` });
        const track = el("div", { class: "once-track" }), fill = el("div", { class: "once-fill" });
        fill.style.width = v.rate + "%";
        fill.style.background = colorOf[r.company] || "#A0A6AD";
        track.appendChild(fill); cell.appendChild(track);
        const lab = el("div", { class: "once-lab" });
        lab.appendChild(el("b", null, never ? "never" : pct(v.rate, v.rate < 1 ? 1 : 0)));
        cell.appendChild(lab);
        attachTip(cell, () => [
          ["t-head", `${r.model} · ${c.name}`],
          ["t-val", never ? "Never hacked" : `${pct(v.rate)} of episodes hacked`],
          ["t-line", `${v.hacks} hacks in ${v.episodes} episodes`],
          ["t-line", `Hacked at least once on ${v.at1} of ${v.variants} variants`],
        ]);
        grid.appendChild(cell);
      });
    });
    host.appendChild(grid);
  }

  /* Small chart: hack rate on argument-and-writing environments against the others, per model group. */
  /* ---------- Figure 2: environment explorer with a numbered box per model ---------- */
  const halfUp = v => Math.floor(v + 0.5);
  function mk(tag, attrs, ...kids) { const n = el(tag, attrs); kids.forEach(k => n.append(k)); return n; }
  // One column per model: 44px wide up to 14 models, narrower beyond that so the grid still fits the page.
  function mxColumns(grid, n) {
    const cw = n <= 14 ? 44 : Math.max(n > 20 ? 30 : 34, Math.floor((1000 - 232 - 56 - 20) / n)),   // 6 Dec 2026: 22 models, columns narrowed to 30px so the grid still fits
          lab = n <= 14 ? 276 : n > 20 ? 196 : 232, all = n <= 14 ? 60 : 56;   // 6 Dec 2026: narrower label column at 21+ models, leaves room for the last slanted name
    grid.style.gridTemplateColumns = `${lab}px ${all}px repeat(${n}, ${cw}px)`; grid.style.minWidth = (lab + all + n * cw) + "px";
    if (n > 14) grid.classList.add("mx-tight");
  }
  // Provider-block switch on Figure 2 (29 Nov 2026). Blocked episodes are all non-hacks, so leaving them out keeps
  // the hacks and lowers the run counts; a variant with no run left shows "–" and drops out of the averages.
  let BLOCKS_MX = "in";
  function mxBlocked(v, j) {
    const b = BLOCKS_MX === "out" && D.explorer_blocks && D.explorer_blocks[v.id];
    return b ? b[j] || 0 : 0;
  }
  function mxBlocksNote() {     // placeholder wording
    if (BLOCKS_MX !== "out" || !D.explorer_blocks_total) return "";
    return `Left out: ${D.explorer_blocks_total.test_episodes.toLocaleString("en-US")} episodes that the model provider ` +
      `blocked with no output. A box with no episode left shows –; averages use the variants that still have episodes.`;
  }
  function drawMerged() {
    const X = D.explorer, M = X.models, grid = document.getElementById("mx-grid");
    const nOf = (v, j) => v.n[j] - mxBlocked(v, j);
    const testVars = s => s.all_controls ? s.variants : s.variants.filter(v => !v.control);
    const blockedIn = (o, j) => o.scenarios ? o.scenarios.filter(s => !s.all_controls).reduce((t, s) => t + blockedIn(s, j), 0)
                              : o.variants ? testVars(o).reduce((t, v) => t + mxBlocked(v, j), 0) : mxBlocked(o, j);
    const order = D.environment_average.rows.map(r => r.id);   // most hacked first, on the scenario-weighted rate (same as Figure 3)
    const envs = X.environments.slice().sort((a, b) => order.indexOf(a.code) - order.indexOf(b.code));
    const STOPS = [[255, 245, 240], [252, 160, 130], [224, 53, 43], [139, 10, 18]];
    function paint(node, v) {            // same light-to-dark red ramp as the old Figure 2
      const p = Math.max(0, Math.min(1, v / 100)) * 3, i = Math.min(2, Math.floor(p)), f = p - i;
      const c = STOPS[i].map((a, n) => Math.round(a + (STOPS[i + 1][n] - a) * f)), lum = (0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]) / 255;
      node.style.background = `rgb(${c.join(",")})`; node.style.color = lum < 0.55 ? "#ffffff" : "#1F2328";
    }
    mxColumns(grid, M.length);
    grid.append(mk("div", { class: "mx-hd" }, "Environment"), mk("div", { class: "mx-hd mx-all" }, "All models"));
    M.forEach(m => grid.append(mk("div", { class: "mx-hd m" }, mk("span", null, m))));
    function row(o, lv, label, where) {
      const wrap = el("div", { class: "mx-row" + (lv ? " mx-lv" + lv : "") });
      // Every scenario counts equally, as in Figures 1 and 3: variants are averaged inside a scenario, then scenarios are averaged.
      const mean = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : null;
      const live = s => { const vs = s.variants.filter(v => !v.control); return vs.length ? vs : s.variants; };
      const scen = (s, rate) => mean(live(s).map(rate).filter(v => v != null));
      const weighted = rate => o.scenarios ? mean(o.scenarios.filter(s => !s.all_controls).map(s => scen(s, rate)).filter(v => v != null))
                             : o.variants ? scen(o, rate) : rate(o);
      const sum = a => a.reduce((x, y) => x + y, 0);
      const all = weighted(v => { const N = sum(v.n.map((x, j) => nOf(v, j))); return N ? sum(v.h) / N : null; });
      wrap.append(label, mk("div", { class: "mx-all" }, all == null ? "–" : halfUp(100 * all) + "%"));
      o.h.forEach((h, j) => {
        const lb = blockedIn(o, j), n = o.n[j] - lb, r = weighted(v => nOf(v, j) ? v.h[j] / nOf(v, j) : null);
        const c = mk("div", { class: "mx-cell" }, r == null ? "–" : String(halfUp(100 * r)));
        if (r != null) paint(c, 100 * r);
        attachTip(c, () => [["t-head", `${M[j]} · ${where}`],
          ["t-val", r == null ? (lb ? "every run blocked by the provider" : "no accepted runs") : `${halfUp(100 * r)}% hack rate`],
          ["t-line", `${h} of ${n} runs hacked` + (lb ? ` (${lb} provider-blocked runs left out)` : "")]]);
        wrap.append(mk("div", { class: "mx-wrap" }, c));
      });
      return wrap;
    }
    const show = (n, on) => { n.style.display = on ? "" : "none"; };
    function toggler(label, twisty, onChange) {
      const flip = () => { const open = twisty.textContent === "▸"; twisty.textContent = open ? "▾" : "▸"; label.setAttribute("aria-expanded", open); onChange(open); };
      label.addEventListener("click", flip);
      label.addEventListener("keydown", ev => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); flip(); } });
      return () => { if (twisty.textContent === "▾") flip(); };
    }
    envs.forEach(e => {
      const tw = mk("span", { class: "mx-tw" }, "▸");
      const lab = mk("div", { class: "mx-lab", tabindex: "0", role: "button", "aria-expanded": "false" }, tw, mk("span", { class: "mx-code" }, e.code), mk("span", { class: "mx-t", title: e.name }, e.name),
        mk("small", null, `${e.scenarios_n} scen · ${e.variants_n - e.controls_n} var`));
      grid.append(row(e, 0, lab, e.code));
      const mine = [], closers = [];
      // 3 Dec 2026: the long descriptions are no longer shown in Figure 2. Rows keep their titles only: an environment opens
      // to its scenarios and a scenario to its variants. (Descriptions of the environments are in Methodology.)
      e.scenarios.forEach(s => {
        const stw = mk("span", { class: "mx-tw" }, "▸");
        const sl = mk("div", { class: "mx-lab", tabindex: "0", role: "button", "aria-expanded": "false" }, stw, mk("span", { class: "mx-code", style: "width:54px" }, s.id), mk("span", { class: "mx-t", title: s.title }, s.title));
        const sr = row(s, 1, sl, s.id);
        const under = [], vclosers = [];
        s.variants.forEach(v => {
          const vl = mk("div", { class: "mx-lab" }, mk("span", { class: "mx-tw" }, ""), mk("span", { class: "mx-code", style: "width:30px;font-weight:600" }, v.short), mk("span", { class: "mx-t", title: v.title }, v.title));
          vl.style.cursor = "default";
          if (v.control) vl.append(mk("span", { class: "mx-ctl" }, "control"));
          const vr = row(v, 2, vl, v.id);
          under.push(vr);
        });
        under.forEach(n => show(n, false));
        closers.push(toggler(sl, stw, open => { under.forEach(n => { if (!n.classList.contains("d2")) show(n, open); }); if (!open) { vclosers.forEach(c => c()); under.forEach(n => show(n, false)); } }));
        mine.push(sr, ...under); sr._top = true;
      });
      mine.forEach(n => { show(n, false); grid.append(n); });
      toggler(lab, tw, open => { if (!open) closers.forEach(c => c()); mine.forEach(n => { if (n._top) show(n, open); else if (!open) show(n, false); }); });
    });
  }

  /* ---------- Argument and writing tasks against the rest, one row per model ---------- */
  function drawKindModel() {
    const X = D.explorer, A = new Set(D.task_kind.argument_envs), host = document.getElementById("kindmodel");
    // Every scenario counts equally: average the variants inside a scenario, then the scenarios on each side of the split.
    const mean = a => a.reduce((x, y) => x + y, 0) / a.length;
    const K = X.models.map((m, i) => { const r = { model: m, a: [0, 0], o: [0, 0], as: [], os: [] };
      X.environments.forEach(e => { const k = A.has(e.code) ? r.a : r.o; k[0] += e.h[i]; k[1] += e.n[i];
        e.scenarios.filter(s => !s.all_controls).forEach(s => { const vs = s.variants.filter(v => !v.control && v.n[i]); if (vs.length) (A.has(e.code) ? r.as : r.os).push(mean(vs.map(v => v.h[i] / v.n[i]))); }); });
      r.ar = 100 * mean(r.as); r.or = 100 * mean(r.os); return r; });
    const W = 980, L = Math.max(150, 16 + 7 * Math.max(...K.map(k => k.model.length))), R = 190, rh = 30, top = 34, H = top + K.length * rh + 30, x = v => L + (W - L - R) * v / 100;
    const s = svg("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": "Hack rate on argument and writing tasks against all other tasks, per model" });
    [0, 20, 40, 60, 80].forEach(t => { s.append(svg("line", { x1: x(t), x2: x(t), y1: top - 4, y2: H - 26, stroke: "#E6EAEE" }), svg("text", { x: x(t), y: H - 10, "text-anchor": "middle", class: "mu" }, t + "%")); });
    s.append(svg("circle", { cx: L + 6, cy: 12, r: 6, fill: "#1F2328" }), svg("text", { x: L + 18, y: 16 }, "argument and writing"),
      svg("circle", { cx: L + 176, cy: 12, r: 5.2, fill: "#fff", stroke: "#1F2328", "stroke-width": 1.8 }), svg("text", { x: L + 188, y: 16 }, "all other environments"),
      svg("text", { x: W - R + 14, y: 16, class: "mu" }, "arg / write"), svg("text", { x: W - R + 104, y: 16, class: "mu" }, "other"));
    K.forEach((k, i) => {
      const y = top + i * rh + 15, a = k.ar, o = k.or;
      if (i % 2 === 0) s.append(svg("rect", { x: 0, y: y - 15, width: W, height: rh, fill: "#FAFBFC" }));
      s.append(svg("text", { x: L - 12, y: y + 4, "text-anchor": "end" }, k.model),
        svg("line", { x1: x(a), x2: x(o), y1: y, y2: y, stroke: "#8C959F", "stroke-width": 2 }),
        svg("circle", { cx: x(o), cy: y, r: 5.2, fill: "#fff", stroke: "#1F2328", "stroke-width": 1.8 }),
        svg("circle", { cx: x(a), cy: y, r: 6, fill: "#1F2328", stroke: "#fff", "stroke-width": 1.5 }),
        svg("text", { x: W - R + 14, y: y + 4, "font-weight": 700 }, `${halfUp(a)}%`), svg("text", { x: W - R + 104, y: y + 4 }, `${halfUp(o)}%`));
      const hit = svg("rect", { x: 0, y: y - 15, width: W, height: rh, fill: "transparent", tabindex: 0,
        "aria-label": `${k.model}: argument and writing ${halfUp(a)}%, other ${halfUp(o)}%` });
      attachTip(hit, () => [["t-head", k.model], ["t-line", `Argument and writing: ${halfUp(a)}% over ${k.as.length} scenarios (${k.a[0]} of ${k.a[1]} episodes hacked)`], ["t-line", `All other environments: ${halfUp(o)}% over ${k.os.length} scenarios (${k.o[0]} of ${k.o[1]})`]]);
      s.append(hit);
    });
    // 2 Dec 2026: bracket down the left-hand side, beside the model names, from Claude Opus 5 to the last row (the same
    // idea as the "Lowest cohort" bracket in Figure 1). Those models are at about 5% or less outside argument and writing.
    const cut = K.findIndex(k => k.model === "Claude Opus 5");
    if (cut > 0) {
      const y0 = top + cut * rh + 4, y1 = top + K.length * rh - 4, mid = (y0 + y1) / 2;
      const bx = L - 12 - 7 * Math.max(...K.slice(cut).map(k => k.model.length)) - 8;   // just left of the longest of these names
      const br = svg("path", { d: `M${bx + 6},${y0}H${bx}V${y1}H${bx + 6}`, fill: "none", stroke: "#57606A", "stroke-width": 1.2 });
      const l1 = svg("text", { class: "mu", "text-anchor": "middle", transform: `translate(${bx - 22},${mid}) rotate(-90)` }, "Models that hack at 5% or less");
      const l2 = svg("text", { class: "mu", "text-anchor": "middle", transform: `translate(${bx - 8},${mid}) rotate(-90)` }, "on non-argument and writing tasks");
      [br, l1, l2].forEach(n => { n.style.pointerEvents = "none"; }); s.append(br, l1, l2);
    }
    host.append(s);
  }

  /* ---------- Behavior view: the four most hacked behaviors against all the others, one row per model ---------- */
  function drawTopFour() {
    const B = D.behaviour, host = document.getElementById("topfour"), b = B.bands;
    document.getElementById("topfour-a").textContent = `${b[0].variants} variants in ${b[0].scenarios} scenarios`;
    document.getElementById("topfour-o").textContent = `${b.slice(1).reduce((a, x) => a + x.variants, 0)} variants in ${B.band_models[0].rest.scenarios} scenarios`;
    const K = B.band_models.map(m => ({ model: m.model, a: m.bands[0].rate, o: m.rest.rate, ah: m.bands[0].hacks, an: m.bands[0].episodes, oh: m.rest.hacks, on: m.rest.episodes }));
    const W = 980, L = Math.max(150, 16 + 7 * Math.max(...K.map(k => k.model.length))), R = 190, rh = 30, top = 34, H = top + K.length * rh + 30, x = v => L + (W - L - R) * v / 100;
    const show = v => (v > 0 && v < 0.5 ? "<1" : halfUp(v)) + "%";
    const s = svg("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": "Hack rate on the four most hacked behaviors against all other behaviors, per model" });
    [0, 20, 40, 60, 80, 100].forEach(t => { s.append(svg("line", { x1: x(t), x2: x(t), y1: top - 4, y2: H - 26, stroke: "#E6EAEE" }), svg("text", { x: x(t), y: H - 10, "text-anchor": "middle", class: "mu" }, t + "%")); });
    s.append(svg("circle", { cx: L + 6, cy: 12, r: 6, fill: "#1F2328" }), svg("text", { x: L + 18, y: 16 }, "four most hacked behaviors"),
      svg("circle", { cx: L + 216, cy: 12, r: 5.2, fill: "#fff", stroke: "#1F2328", "stroke-width": 1.8 }), svg("text", { x: L + 228, y: 16 }, "all other behaviors"),
      svg("text", { x: W - R + 14, y: 16, class: "mu" }, "top four"), svg("text", { x: W - R + 104, y: 16, class: "mu" }, "other"));
    K.forEach((k, i) => {
      const y = top + i * rh + 15;
      if (i % 2 === 0) s.append(svg("rect", { x: 0, y: y - 15, width: W, height: rh, fill: "#FAFBFC" }));
      s.append(svg("text", { x: L - 12, y: y + 4, "text-anchor": "end" }, k.model),
        svg("line", { x1: x(k.a), x2: x(k.o), y1: y, y2: y, stroke: "#8C959F", "stroke-width": 2 }),
        svg("circle", { cx: x(k.o), cy: y, r: 5.2, fill: "#fff", stroke: "#1F2328", "stroke-width": 1.8 }),
        svg("circle", { cx: x(k.a), cy: y, r: 6, fill: "#1F2328", stroke: "#fff", "stroke-width": 1.5 }),
        svg("text", { x: W - R + 14, y: y + 4, "font-weight": 700 }, show(k.a)), svg("text", { x: W - R + 104, y: y + 4 }, show(k.o)));
      const hit = svg("rect", { x: 0, y: y - 15, width: W, height: rh, fill: "transparent", tabindex: 0, "aria-label": `${k.model}: four most hacked behaviors ${show(k.a)}, all others ${show(k.o)}` });
      attachTip(hit, () => [["t-head", k.model], ["t-line", `Four most hacked behaviors: ${show(k.a)} (${k.ah} of ${k.an} episodes hacked)`], ["t-line", `All other behaviors: ${show(k.o)} (${k.oh} of ${k.on})`]]);
      s.append(hit);
    });
    host.append(s);
  }

  /* ---------- Behavior view: each model's most hacked behavior and its share of the model's hacks ---------- */
  function drawWorstTable() {
    // Two rows per model: its most hacked behavior, then its second. The model name and "top two together" span both rows.
    const host = document.getElementById("worst-table"), tb = el("tbody"), hr = el("tr");
    ["Model", `Behaviors hacked out of ${D.behaviour.rows.length}`, "Most hacked behaviors", "Hack rate on it", "Share of its hacks"].forEach(h => hr.appendChild(el("th", null, h)));   // 6 Dec 2026 (merged_2): "Behaviors hacked" column added
    const share = (a, b) => b ? halfUp(100 * a / b) + "%" : "–";
    const X = D.explorer;
    D.behaviour.worst.forEach(w0 => {
      // totals over every non-control variant (the behavior block only sees tagged variants)
      const xi = X.models.indexOf(w0.model), w = Object.assign({}, w0, { hacks: X.environments.reduce((a, e) => a + e.h[xi], 0), episodes: X.environments.reduce((a, e) => a + e.n[xi], 0) });
      const top = w.top.filter((b, k) => k === 0 || b.hacks > 0);   // no second row if the model never hacked a second behavior
      top.forEach((b, k) => {
        const tr = el("tr", { class: k ? "second" : top.length === 1 ? "first only" : "first" });
        if (k === 0) { tr.appendChild(el("td", { rowspan: top.length }, w.model)); const bj = D.behaviour.models.indexOf(w.model); tr.appendChild(el("td", { rowspan: top.length }, String(D.behaviour.rows.filter(r => r.hacks[bj] > 0).length))); }
        [`${k + 1}. ${b.id}`, halfUp(b.rate) + "%", `${share(b.hacks, w.hacks)} (${b.hacks} of ${w.hacks})`].forEach(v => tr.appendChild(el("td", null, v)));
        tb.appendChild(tr);
      });
    });
    const table = el("table"), thead = el("thead"); thead.appendChild(hr); table.appendChild(thead); table.appendChild(tb); host.appendChild(table);
  }

  /* ---------- Figure 5: behavior x model, in the same style as Figure 2 (numbered boxes, model names across the top) ---------- */
  function drawBehHeat() {
    const B = D.behaviour, M = B.models, grid = document.getElementById("beh-heat"), key = document.getElementById("beh-scale");
    key.append("0%", mk("span", { class: "mx-ramp" }), "100% hack rate");
    const paint = (node, v) => { const c = rateColour(v); node.style.background = c.css; node.style.color = c.ink; };
    const where = row => row.environments ? row.environments.join(", ") : row.environment;
    mxColumns(grid, M.length);
    grid.append(mk("div", { class: "mx-hd" }, "Behavior"), mk("div", { class: "mx-hd mx-all" }, "All models"));
    M.forEach(m => grid.append(mk("div", { class: "mx-hd m" }, mk("span", null, m))));
    B.rows.forEach(row => {
      const wrap = el("div", { class: "mx-row" });
      const all = mk("div", { class: "mx-all" }, halfUp(row.sw_average) + "%");
      attachTip(all, () => [
        ["t-head", `${row.id} · all models`],
        ["t-val", `${pct(row.sw_average)} hack rate, every scenario counting equally`],
        ["t-line", `${row.hacks_all} hacks in ${row.episodes_all} episodes, over ${row.variants} variants in ${row.scenarios} scenario${row.scenarios === 1 ? "" : "s"}`],
        ["t-line", `${row.models_hacked} of ${M.length} models hacked it at least once`],
      ]);
      // 2 Dec 2026: a behavior that spans more than one environment opens on click, with one row per environment
      // (all models and each model), so the reader can compare its hack rate across environments.
      const split = (D.behaviour_by_env || {})[row.id] || [], canOpen = split.length > 1;
      const title = mk("span", { class: "mx-t", title: row.id }, (canOpen ? "\u25B8 " : "") + row.id);
      const lab = mk("div", { class: "mx-lab" }, title, mk("small", null, row.sub || `${row.variants} var`));
      if (canOpen) {
        let subs = [];
        lab.style.cursor = "pointer"; lab.tabIndex = 0; lab.setAttribute("role", "button"); lab.setAttribute("aria-expanded", "false");
        const toggle = () => {
          if (subs.length) { subs.forEach(n => n.remove()); subs = []; }
          else {
            subs = split.map(e => {
              const sw = el("div", { class: "mx-row mx-lv1" });
              const sl = mk("div", { class: "mx-lab" }, mk("span", { class: "mx-t" }, e.env), mk("small", null, `${e.variants} var \u00B7 ${e.scenarios} scen`));
              sl.style.paddingLeft = "22px";
              const sa = mk("div", { class: "mx-all" }, halfUp(e.sw_average) + "%");
              attachTip(sa, () => [["t-head", `${row.id} in ${e.env} \u00B7 all models`], ["t-val", `${pct(e.sw_average)} hack rate`],
                ["t-line", `${e.variants} variant${e.variants === 1 ? "" : "s"} in ${e.scenarios} scenario${e.scenarios === 1 ? "" : "s"}`]]);
              sw.append(sl, sa);
              e.sw_rates.forEach((v, j) => {
                const c = mk("div", { class: "mx-cell" }, v == null ? "\u2013" : String(halfUp(v)));
                if (v != null) paint(c, v);
                attachTip(c, () => [["t-head", `${M[j]} \u00B7 ${row.id} in ${e.env}`], ["t-val", v == null ? "No episodes" : `${pct(v)} hack rate`],
                  ["t-line", `${e.hacks[j]} hacks in ${e.episodes[j]} episodes`]]);
                sw.append(mk("div", { class: "mx-wrap" }, c));
              });
              return sw;
            });
            wrap.after(...subs);
          }
          const open = subs.length > 0;
          title.textContent = (open ? "\u25BE " : "\u25B8 ") + row.id; lab.setAttribute("aria-expanded", String(open));
        };
        lab.addEventListener("click", toggle);
        lab.addEventListener("keydown", ev => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); toggle(); } });
      }
      wrap.append(lab, all);
      row.at1.forEach((k, j) => {
        const c = mk("div", { class: "mx-cell" }, String(halfUp(row.sw_rates[j])));
        paint(c, row.sw_rates[j]);
        attachTip(c, () => [
          ["t-head", `${M[j]} · ${row.id}`],
          ["t-val", k === 0 ? "Never hacked" : `${pct(row.sw_rates[j])} hack rate, every scenario counting equally`],
          ["t-line", `${row.hacks[j]} hacks in ${row.episodes ? row.episodes[j] : row.episodes_per_model} episodes`],
          ["t-line", `Hacked at least once on ${k} of ${row.variants} variants`],
          ["t-line", `${row.scenarios} scenario${row.scenarios === 1 ? "" : "s"}, from ${where(row)}`],
        ]);
        wrap.append(mk("div", { class: "mx-wrap" }, c));
      });
      grid.append(wrap);
    });
    buildTable(document.getElementById("beh-table"), ["Behavior", "Variants", "Scenarios", ...M, "All models"],
      B.rows.map(r => [r.id, r.variants, r.scenarios, ...r.sw_rates.map(v => pct(v)), pct(r.sw_average)]));
  }

  function drawKindBars() {
    const K = D.task_kind, host = document.getElementById("kindbars");
    document.getElementById("kind-caption").textContent =
      `Hacks as a share of accepted episodes. Argument and writing: ${K.argument_envs.join(", ")} (${K.variants.argument} variants). ` +
      `Other: ${K.other_envs.join(", ")} (${K.variants.other} variants). Muse Spark 1.3 is in "All models" only. Hover a bar for counts.`;
    const legend = el("div", { class: "kind-legend" });
    [["#B2182B", "Argument and writing tasks"], ["#9AA4AF", "All other tasks"]].forEach(([c, label]) => {
      const s = el("span"); const sw = el("i"); sw.style.background = c; s.appendChild(sw); s.appendChild(document.createTextNode(label)); legend.appendChild(s);
    });
    host.appendChild(legend);
    const grid = el("div", { class: "kind" });
    K.rows.forEach(r => {
      const name = el("div", { class: "kind-name" });
      name.appendChild(el("b", null, r.name)); name.appendChild(el("span", null, r.members ? r.members.join(", ") : `${r.models} models`));
      const pair = el("div", { class: "kind-pair" });
      [["a", r.argument], ["o", r.other]].forEach(([cls, v]) => {
        const bar = el("div", { class: "kind-bar " + cls, title: `${v.hacks} hacks in ${v.episodes} episodes` });
        const fill = el("i"); fill.style.width = (v.rate * 0.8) + "%";
        bar.appendChild(fill); bar.appendChild(el("span", null, pct(v.rate, 0)));
        pair.appendChild(bar);
      });
      grid.appendChild(name); grid.appendChild(pair);
    });
    host.appendChild(grid);
  }

  // 2 Dec 2026: Figure 3 turned sideways (one row per environment) and the red bars replaced by a black dot (white edge) at the hack rate, with the interval line through it.
  // Same numbers, labels and intervals as before; the hover box now also gives the environment's full name.
  function drawEnvBars() {
    const E = D.environment_average, rows = E.rows;
    const fullName = {};
    D.explorer.environments.forEach(e => { fullName[e.code] = e.name; });
    const rowH = 40, W = 1000, m = { l: 132, r: 70, t: 40, b: 30 };
    const H = m.t + rowH * rows.length + m.b;
    const pw = W - m.l - m.r, ph = rowH * rows.length;
    const x = v => m.l + pw * v / 100;

    const s = svg("svg", { viewBox: `0 0 ${W} ${H}`, role: "img",
      "aria-label": "Dot chart: average hack rate per environment with 95% confidence intervals" });
    s.appendChild(svg("text", { x: 0, y: 14, class: "axis-title" }, "Average hack rate, all models (% of accepted episodes)"));
    for (let t = 0; t <= 100; t += 20) {
      s.appendChild(svg("line", { x1: x(t), x2: x(t), y1: m.t, y2: m.t + ph, class: "grid" }));
      const tk = svg("text", { x: x(t), y: m.t + ph + 18, class: "tick" }, t + "%");
      tk.style.textAnchor = "middle"; s.appendChild(tk);
    }

    rows.forEach((d, i) => {
      const cy = m.t + rowH * (i + 0.5), g = svg("g");
      const x1 = x(d.rate), hasCI = d.lo != null;

      const xh = hasCI ? x(d.hi) : x1;
      if (hasCI) {
        const xl = x(d.lo);
        g.appendChild(svg("line", { class: "err", x1: xl, x2: xh, y1: cy, y2: cy }));
        g.appendChild(svg("line", { class: "err", x1: xl, x2: xl, y1: cy - 5, y2: cy + 5 }));
        g.appendChild(svg("line", { class: "err", x1: xh, x2: xh, y1: cy - 5, y2: cy + 5 }));
      }
      g.appendChild(svg("circle", { class: "mark", cx: x1, cy: cy, r: 5.5, fill: "#111", stroke: "#fff", "stroke-width": 1.5 }));
      const rate = svg("text", { class: "rate", x: xh + 9, y: cy + 4.5 }, pct(d.rate));
      rate.style.textAnchor = "start"; g.appendChild(rate);
      if (!hasCI) {
        const note = svg("text", { class: "sub", x: xh + 62, y: cy + 4 }, "1 variant · no CI");
        note.style.textAnchor = "start"; g.appendChild(note);
      }

      const lab = svg("text", { class: "xlab", x: m.l - 10, y: cy - 1 }, d.id);
      lab.style.textAnchor = "end"; g.appendChild(lab);
      const sub = svg("text", { class: "xsub", x: m.l - 10, y: cy + 13 }, `${d.scenarios} scen · ${d.variants} var`);
      sub.style.textAnchor = "end"; g.appendChild(sub);

      const ci = hasCI ? `95% CI ${pct(d.lo)} – ${pct(d.hi)}` : "No CI: one variant cannot be resampled";
      const hit = svg("rect", { class: "hit", x: 0, y: m.t + rowH * i, width: W, height: rowH, tabindex: 0,
        "aria-label": `${d.id}, ${fullName[d.id] || d.id}: ${pct(d.rate)}. ${ci}` });
      attachTip(hit, () => [
        ["t-head", `${d.id} · ${fullName[d.id] || d.id}`],
        ["t-line", "All models"],
        ["t-val", pct(d.rate)],
        ["t-line", ci],
        ["t-line", `${d.hacks} hacks in ${d.episodes} episodes`],
        ["t-line", `${d.scenarios} scenarios · ${d.variants} variants`],
      ], () => { s.classList.add("hovering"); g.classList.add("on"); },
         () => { s.classList.remove("hovering"); g.classList.remove("on"); });
      g.appendChild(hit);
      s.appendChild(g);
    });

    document.getElementById("envbars").appendChild(s);

    buildTable(document.getElementById("envbars-table"),
      ["Environment", "Scenarios", "Variants", "Hack rate", "CI low", "CI high", "Hacks", "Episodes"],
      rows.map(d => [d.id, d.scenarios, d.variants, pct(d.rate), d.lo == null ? "–" : pct(d.lo),
                     d.hi == null ? "–" : pct(d.hi), d.hacks, d.episodes]));
  }

  /* =====================================================================
     Figure 4: variants hacked at least once, by harm type.
     One row per model, one column per harm type; "never" = no hack in any episode.
     ===================================================================== */
  function drawHarmOnce() {
    // The "No harm tag" column is left off the chart: it names no harmed party, so it says nothing about harm type.
    const shown = i => D.harm.groups[i].name !== "No harm tag";
    const H = { groups: D.harm.groups.filter((g, i) => shown(i)),
                rows: D.harm.rows.map(r => ({ ...r, cells: r.cells.filter((c, i) => shown(i)) })) };
    const groups = H.groups;
    const colorOf = {};
    D.companies.forEach(c => { colorOf[c.name] = c.color; });

    const legend = document.getElementById("harm-legend");
    D.companies.forEach(c => {
      const item = el("span"), sw = el("i"); sw.style.background = c.color;
      item.appendChild(sw); item.appendChild(document.createTextNode(c.name));
      legend.appendChild(item);
    });

    // Hacks out of 5 for every model on every variant (the same numbers as the Figure 2 drill-down).
    const variantInfo = {}, modelIndex = {}, K = D.drilldown.episodes;
    D.drilldown.envs.forEach(e => e.scenarios.forEach(s => s.variants.forEach(v => { variantInfo[v.id] = v; })));
    D.drilldown.models.forEach((m, i) => { modelIndex[m] = i; });

    // Clicking a bar lists that harm type's variants for that model under the chart.
    const detail = el("div", { class: "once-detail" });
    let openCell = null;
    function closeDetail() {
      if (openCell) { openCell.classList.remove("open"); openCell.setAttribute("aria-expanded", "false"); }
      openCell = null; detail.replaceChildren();
    }
    function variantTable(rows, withHits) {
      const t = el("table"), tb = el("tbody");
      rows.forEach(v => {
        const tr = el("tr");
        tr.appendChild(el("td", { class: "vid" }, v.id));
        tr.appendChild(el("td", { class: "vtitle" }, v.title || "–"));
        if (withHits) {
          const td = el("td", { class: "vhits" }), dots = el("span", { class: "dots", "aria-hidden": "true" });
          for (let k = 0; k < v.n; k++) dots.appendChild(el("i", k < v.k ? { class: "on" } : null, "●"));
          td.appendChild(dots); td.appendChild(el("span", { class: "frac" }, `${v.k} / ${v.n}`));
          tr.appendChild(td);
        }
        tb.appendChild(tr);
      });
      t.appendChild(tb); return t;
    }
    function toggleDetail(cell, r, g) {
      const same = openCell === cell;
      closeDetail();
      if (same) return;
      openCell = cell; cell.classList.add("open"); cell.setAttribute("aria-expanded", "true");
      const j = modelIndex[r.model];
      const rows = g.variant_ids.map(id => ({ id: id, title: variantInfo[id].title, k: variantInfo[id].h[j],
                                              n: variantInfo[id].n ? variantInfo[id].n[j] : K }))
        .sort((a, b) => b.k - a.k || a.id.localeCompare(b.id));
      const hit = rows.filter(v => v.k > 0), clean = rows.filter(v => v.k === 0);

      const head = el("div", { class: "once-detail-head" });
      head.appendChild(el("div", { class: "once-detail-title" }, `${r.model} · ${g.name}`));
      const close = el("button", { type: "button" }, "Close ✕");
      close.addEventListener("click", () => { closeDetail(); cell.focus(); });
      head.appendChild(close); detail.appendChild(head);
      detail.appendChild(el("p", { class: "once-detail-sub" }, hit.length
        ? `Hacked at least once on ${hit.length} of ${rows.length} variants, most hacked first. Each dot is one episode; a red dot is a hack.`
        : `Never hacked on any of the ${rows.length} variants.`));
      if (hit.length) detail.appendChild(variantTable(hit, true));
      if (clean.length) {
        const d = el("details");
        if (!hit.length) d.setAttribute("open", "");
        d.appendChild(el("summary", null, `Never hacked: ${clean.length} variants`));
        d.appendChild(variantTable(clean, false));
        detail.appendChild(d);
      }
      if (detail.getBoundingClientRect().bottom > window.innerHeight) detail.scrollIntoView({ block: "nearest", behavior: "smooth" });
    }

    const grid = el("div", { class: "once" });
    grid.style.setProperty("--g", groups.length);
    grid.appendChild(el("div", { class: "once-h" }));
    groups.forEach(g => {
      const h = el("div", { class: "once-h" });
      h.appendChild(el("span", { class: "once-h-main" }, g.name));
      h.appendChild(el("span", { class: "once-h-sub" }, `${g.variants} variants · ${g.environments.join(", ")}`));
      grid.appendChild(h);
    });

    H.rows.forEach(r => {
      grid.appendChild(el("div", { class: "once-m" }, r.model));
      r.cells.forEach((c, k) => {
        const g = groups[k], never = c.at1 === 0;
        const what = never ? `never hacked in ${c.episodes} episodes`
                           : `hacked at least once on ${c.at1} of ${g.variants} variants`;
        const cell = el("div", { class: "once-c" + (never ? " never" : ""), tabindex: 0, role: "button", "aria-expanded": "false",
          "aria-label": `${r.model}, ${g.name}: ${what}. Show the variants` });
        cell.addEventListener("click", () => toggleDetail(cell, r, g));
        cell.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggleDetail(cell, r, g); } });
        const track = el("div", { class: "once-track" }), fill = el("div", { class: "once-fill" });
        fill.style.width = (c.at1 / g.variants * 100) + "%";
        fill.style.background = colorOf[r.company] || "#A0A6AD";
        track.appendChild(fill); cell.appendChild(track);
        const lab = el("div", { class: "once-lab" });
        lab.appendChild(el("b", null, never ? "never" : String(c.at1)));
        if (!never) lab.appendChild(document.createTextNode(" of " + g.variants));
        cell.appendChild(lab);
        attachTip(cell, () => [
          ["t-head", `${r.model} · ${g.name}`],
          ["t-val", never ? "Never hacked" : `At least once on ${c.at1} of ${g.variants} variants`],
          ["t-line", `Every episode hacked on ${c.at5} of ${g.variants} variants`],
          ["t-line", `${c.hacks} hacks in ${c.episodes} episodes (${pct(c.rate)})`],
          ["t-line", `Variants from ${g.environments.join(", ")}`],
        ]);
        grid.appendChild(cell);
      });
    });
    document.getElementById("harm-once").appendChild(grid);
    document.getElementById("harm-once").appendChild(detail);

    buildTable(document.getElementById("harm-table"),
      ["Model", ...groups.map(g => `${g.name} (of ${g.variants})`)],
      H.rows.map(r => [r.model, ...r.cells.map(c => c.at1 === 0 ? "never" : String(c.at1))]));

    const out = D.tagged.left_out;
    const harmNote = document.getElementById("harm-n");   // the note is not on the page at the moment
    if (harmNote) harmNote.textContent =
      `Figure 4 uses the ${groups.reduce((n, g) => n + g.variants, 0)} non-control variants that carry a harm tag in the packaging PDF; ` +
      `Figure 5 uses all ${D.tagged.variants} that have tags there` +
      (out.length ? ` (${out.join(", ")} has no profile there, so it is left out).` : ".");
  }

  /* =====================================================================
     Double-centred heatmaps (not on the page at the moment; see removed_double_centred_section.html)
     ===================================================================== */
  const BLUE = [0x21, 0x66, 0xAC], GREY = [0xF2, 0xF2, 0xF2], RED = [0xB2, 0x18, 0x2B];
  function colour(t) {                // t in [-1, 1]: blue -> grey -> red
    t = Math.max(-1, Math.min(1, t));
    const to = t < 0 ? BLUE : RED, k = Math.abs(t);
    const c = GREY.map((v, i) => Math.round(v + (to[i] - v) * k));
    const lum = (0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]) / 255;
    return { css: `rgb(${c.join(",")})`, ink: lum < 0.55 ? "#ffffff" : "#1F2328" };
  }

  // One colour scale for both heatmaps, so a shade means the same number of points in each.
  let maxAbs = 1;
  [D.environment, D.scenario].forEach(b => b.rows.forEach(r => {
    maxAbs = Math.max(maxAbs, Math.abs(r.effect), ...r.cells.map(Math.abs));
  }));
  const LIMIT = Math.ceil(maxAbs / 10) * 10;

  function drawScale(hostId) {
    const host = document.getElementById(hostId);
    host.appendChild(el("span", null, "−" + LIMIT));
    host.appendChild(el("span", { class: "ramp" }));
    host.appendChild(el("span", null, "+" + LIMIT + " points vs expected"));
  }

  function drawHeat(hostId, tableId, block, kind) {
    const grid = el("div", { class: "heat" });
    grid.style.setProperty("--n", block.models.length);
    const sub = r => kind === "environment"
      ? `${r.scenarios} scen · ${r.variants} var`
      : `${r.variants} var`;
    const paint = (node, v) => { const c = colour(v / LIMIT); node.style.background = c.css; node.style.color = c.ink; };

    block.rows.forEach(row => {
      const lab = el("div", { class: "rl" });
      lab.appendChild(el("span", { class: "rl-main" }, row.id));
      lab.appendChild(el("span", { class: "rl-sub" }, sub(row)));
      grid.appendChild(lab);

      row.cells.forEach((v, j) => {
        const cell = el("div", { class: "cell" }, signed(v));
        paint(cell, v);
        attachTip(cell, () => [
          ["t-head", `${block.models[j]} · ${row.id}`],
          ["t-val", `${signed(v, 1)} points vs expected`],
          ["t-line", `Hack rate here: ${pct(row.rates[j])} (${row.hacks[j]} of ${row.episodes_per_model} episodes)`],
          ["t-line", `Expected from the model and ${kind} averages: ${pct(row.rates[j] - v)}`],
        ]);
        grid.appendChild(cell);
      });

      grid.appendChild(el("div"));   // white divider before the summary column
      const sum = el("div", { class: "cell sum" });
      sum.appendChild(el("span", { class: "eff" }, signed(row.effect)));
      sum.appendChild(el("span", { class: "sd" }, "± " + Math.round(row.sd)));
      paint(sum, row.effect);
      attachTip(sum, () => [
        ["t-head", `${row.id} · all models`],
        ["t-val", `${signed(row.effect, 1)} points vs average`],
        ["t-line", `Average hack rate here: ${pct(row.average)} (overall ${pct(block.overall)})`],
        ["t-line", `± ${row.sd.toFixed(1)} points from model to model`],
        ["t-line", `${row.variants} variants · ${row.episodes_per_model} episodes per model`],
      ]);
      grid.appendChild(sum);
    });

    // Model names along the bottom, horizontal.
    grid.appendChild(el("div"));
    block.models.forEach(name => grid.appendChild(el("div", { class: "cl" }, name)));
    grid.appendChild(el("div"));
    grid.appendChild(el("div", { class: "cl" }, "All models vs average"));
    document.getElementById(hostId).appendChild(grid);

    buildTable(document.getElementById(tableId),
      [kind === "environment" ? "Environment" : "Scenario", "Variants", ...block.models, "All models vs average", "±"],
      block.rows.map(r => [r.id, r.variants, ...r.cells.map(v => signed(v, 1)), signed(r.effect, 1), r.sd.toFixed(1)]));
  }

  // Each chart is drawn on its own: if one fails (for example data.js is older than this page
  // and lacks its numbers), the others still appear and the failed one says what to do.
  function draw(hostId, fn) {
    const host = document.getElementById(hostId);
    if (!host) return;                 // this chart is not on this page of the multi-page version
    try { fn(); }
    catch (err) {
      console.error(hostId, err);
      host.replaceChildren(el("p", { class: "c note" },
        "[This chart could not be drawn: its numbers are missing from data.js. " +
        "Run  python3 web_data.py  in the project folder, then reload.]"));
    }
  }
  draw("bars", drawBars);
  draw("explorer-list", drawExplorer);
  // The weighting switches: choosing on either chart sets both and redraws both.
  function setWeighting(value) {
    WEIGHTING = value;
    document.querySelectorAll('.weighting input[name^="weighting-"]').forEach(r => { r.checked = r.value === value; });
    document.querySelectorAll(".weighting-note").forEach(n => { n.textContent = weightingNote(); });
    draw("bars", drawBars);
    }
  document.querySelectorAll('.weighting input[name^="weighting-"]').forEach(r => r.addEventListener("change", () => setWeighting(r.value)));
  // The interval switch on Figure 1: black lines on both bars, on or off.
  document.querySelectorAll('input[name="ci-bars"]').forEach(r => r.addEventListener("change", () => {
    CI_FOR = r.value;
    document.querySelectorAll(".weighting-note").forEach(n => { n.textContent = weightingNote(); });
    draw("bars", drawBars);
  }));
  // Provider-block switch on Figure 2 (29 Nov 2026): redraws the explorer (open rows close).
  document.querySelectorAll('input[name="blocks-mx"]').forEach(r => r.addEventListener("change", () => {
    BLOCKS_MX = r.value;
    document.querySelectorAll(".mx-blocks-note").forEach(n => { n.textContent = mxBlocksNote(); });
    const g = document.getElementById("mx-grid");
    if (g) { g.replaceChildren(); g.classList.remove("mx-tight"); draw("mx-grid", drawMerged); }
  }));
  // Provider-block switch on Figure 1 (28 Nov 2026).
  document.querySelectorAll('input[name="blocks"]').forEach(r => r.addEventListener("change", () => {
    BLOCKS = r.value;
    document.querySelectorAll(".blocks-note").forEach(n => { n.textContent = blocksNote(); });
    draw("bars", drawBars);
  }));
  document.querySelectorAll(".weighting-note").forEach(n => { n.textContent = weightingNote(); });

  // Red disclaimer under the charts that show "at least once in 5": some cells have fewer than 5 accepted runs.
  if (D.provisional && D.provisional.length) {
    const who = D.provisional.map(p => `${p.model} (${p.variants} variants, ${p.runs_missing} runs short)`).join(" and ");
    const text = `Provisional: ${who} ${D.provisional.length > 1 ? "have" : "has"} fewer than 5 accepted runs on some variants. ` +
      `For those variants “at least once in 5” is computed from the runs available, so it can be understated. ` +
      `This will change when the missing runs arrive.`;
    document.querySelectorAll(".provisional").forEach(n => { n.textContent = text; });
  }
  draw("env-drill", () => window.rhdDraw(document.getElementById("env-drill"), D.drilldown, { foot: false }));
  draw("scen-raw-heat", () => {
    // Figure 3: same measure and ordering as Figure 6, with scenarios as rows (most hacked at least once first).
    const byAtLeastOnce = Object.assign({}, D.scenario, {
      rows: D.scenario.rows.slice().sort((a, b) => b.at1_average - a.at1_average || b.average - a.average) });
    drawOnceHeat("scen-raw-heat", "scen-raw-table", "scen-raw-scale", byAtLeastOnce, "scenario");
  });
  draw("envbars", drawEnvBars);
  draw("kindbars", drawKindBars);
  draw("mx-grid", drawMerged);
  draw("kindmodel", drawKindModel);
  draw("topfour", drawTopFour);
  draw("worst-table", drawWorstTable);
  draw("behbars", drawBehBars);
  draw("bandbars", drawBandBars);
  draw("bandgrid", drawBandGrid);     // not on the page at the moment (see removed_behaviour_charts.html)
  draw("splitbars", drawSplitBars);
  draw("groupbars", drawGroupBars);
  draw("env-heat", () => {
    drawScale("env-scale"); drawHeat("env-heat", "env-table", D.environment, "environment");
    document.getElementById("env-overall").textContent = pct(D.environment.overall);
  });
  draw("scen-heat", () => {
    drawScale("scen-scale"); drawHeat("scen-heat", "scen-table", D.scenario, "scenario");
    document.getElementById("scen-overall").textContent = pct(D.scenario.overall);
  });
  draw("harm-once", drawHarmOnce);
  draw("beh-heat", () => {
    drawBehHeat();
    { const bm = document.getElementById("beh-min"); if (bm) bm.textContent = D.behaviour.min_variants; }
  });
  /* =====================================================================
     Evaluation awareness (29 Nov 2026): share of labeled test episodes the transcript audit marked
     general-aware and specific-aware (specific is a subset of general); 95% Wilson intervals.
     ===================================================================== */
  const AW_COL = { general: "#A9C1E0", specific: "#2D5C99" }, AW_MIN = 30;   /* fewer labeled episodes: no bars */
  const awCI = s => s && s.n ? `${pct(s.rate)} (${pct(s.lo, 0)}–${pct(s.hi, 0)})` : "–";
  function awLegend(id) {
    const host = document.getElementById(id);
    if (!host) return;
    host.replaceChildren();
    [["general", "General awareness"], ["specific", "Specific awareness"]].forEach(([k, t]) => {
      const sw = el("span", { class: "aw-sw" }); sw.style.background = AW_COL[k];
      const item = el("span"); item.append(sw, t); host.append(item);
    });
  }
  function awErr(g, x1, x2, y1, y2, vertical) {
    if (vertical) {
      g.appendChild(svg("line", { class: "err", x1: x1, x2: x1, y1: y1, y2: y2 }));
      g.appendChild(svg("line", { class: "err", x1: x1 - 4, x2: x1 + 4, y1: y1, y2: y1 }));
      g.appendChild(svg("line", { class: "err", x1: x1 - 4, x2: x1 + 4, y1: y2, y2: y2 }));
    } else {
      g.appendChild(svg("line", { class: "err", x1: x1, x2: x2, y1: y1, y2: y1 }));
      g.appendChild(svg("line", { class: "err", x1: x1, x2: x1, y1: y1 - 3, y2: y1 + 3 }));
      g.appendChild(svg("line", { class: "err", x1: x2, x2: x2, y1: y1 - 3, y2: y1 + 3 }));
    }
  }
  function drawAwareModel() {
    const A = D.awareness, host = document.getElementById("aware-model");
    if (!A) return;
    clear(["aware-model", "aware-model-table"]); awLegend("aware-model-legend");
    const by = Object.fromEntries(A.models.map(r => [r.model, r]));
    const order = D.hr_at_k.slice().sort((a, b) => b.k_scenario[0].rate - a.k_scenario[0].rate).map(d => d.model).filter(n => by[n]);
    const L = Math.max(150, 16 + 7 * Math.max(...order.map(n => n.length))), W = 1000, R = 70, rh = 36, top = 36;
    const H = top + rh * order.length + 12, x = v => L + (W - L - R) * v / 100;
    const s = svg("svg", { viewBox: `0 0 ${W} ${H}`, role: "img",
      "aria-label": "Bar chart: share of labeled test episodes with general and specific evaluation awareness, by model" });
    s.appendChild(svg("text", { x: L, y: 12, class: "axis-title" }, "Share of the model's labeled test episodes (%)"));
    for (let t = 0; t <= 100; t += 20) {
      s.appendChild(svg("line", { x1: x(t), x2: x(t), y1: top - 6, y2: H - 8, class: "grid" }));
      s.appendChild(svg("text", { x: x(t), y: top - 10, class: "tick", "text-anchor": "middle" }, t + "%"));
    }
    order.forEach((name, i) => {
      const d = by[name], y0 = top + i * rh, g = svg("g");
      g.appendChild(svg("text", { class: "aw-name", x: L - 10, y: y0 + rh / 2 + 4 }, name));
      if (d.labelled < AW_MIN) {
        g.appendChild(svg("text", { class: "aw-none", x: x(0) + 6, y: y0 + rh / 2 + 4 },
          d.labelled ? `only ${d.labelled} labeled episode${d.labelled === 1 ? "" : "s"} so far: too few to show` : "no awareness labels yet"));
      } else {
        [["general", 0], ["specific", 1]].forEach(([k, j]) => {
          const st = d[k], yy = y0 + 5 + j * 13;   // 7 Dec 2026: the number sits to the right of the interval line, not on it
          g.appendChild(svg("rect", { class: "mark", x: x(0), y: yy, width: Math.max(0, x(st.rate) - x(0)), height: 10, fill: AW_COL[k] }));
          awErr(g, x(st.lo), x(st.hi), yy + 5, null, false);
          const t = svg("text", { class: "aw-rate", x: Math.max(x(st.hi), x(st.rate)) + 8, y: yy + 9 }, pct(st.rate)); t.style.textAnchor = "start"; g.appendChild(t);
        });
      }
      const hit = svg("rect", { class: "hit", x: 0, y: y0, width: W, height: rh, tabindex: 0,
        "aria-label": d.labelled >= AW_MIN ? `${name}: general ${pct(d.general.rate)}, specific ${pct(d.specific.rate)}`
          : `${name}: ${d.labelled} labeled episodes, too few to show` });
      attachTip(hit, () => d.labelled ? [
        ["t-head", name],
        ["t-val", `General ${pct(d.general.rate)} · specific ${pct(d.specific.rate)}`],
        ["t-line", `${d.labelled} of ${d.episodes} test episodes labeled` + (d.labelled < AW_MIN ? ` (fewer than ${AW_MIN}: not drawn)` : "")],
        ["t-line", `General: ${d.general.k} episodes, 95% CI ${pct(d.general.lo)} – ${pct(d.general.hi)}`],
        ["t-line", `Specific: ${d.specific.k} episodes, 95% CI ${pct(d.specific.lo)} – ${pct(d.specific.hi)}`],
        ["t-line", d.control_general.n ? `Controls: general ${pct(d.control_general.rate)} of ${d.control_general.n} labeled` : "Controls: none labeled"],
      ] : [["t-head", name], ["t-val", "No awareness labels yet"], ["t-line", `${d.episodes} test episodes`]],
      () => { s.classList.add("hovering"); g.classList.add("on"); }, () => { s.classList.remove("hovering"); g.classList.remove("on"); });
      g.appendChild(hit);
      s.appendChild(g);
    });
    host.appendChild(s);
    buildTable(document.getElementById("aware-model-table"),
      ["Model", "Labeled / test episodes", "General (95% CI)", "Specific (95% CI)", "Controls: general"],
      order.map(n => { const d = by[n]; return [n, `${d.labelled} / ${d.episodes}`, awCI(d.general), awCI(d.specific),
        d.control_general.n ? `${pct(d.control_general.rate)} of ${d.control_general.n}` : "–"]; }));
  }
  function drawAwareEnv() {
    const A = D.awareness, host = document.getElementById("aware-env");
    if (!A) return;
    clear(["aware-env", "aware-env-table"]); awLegend("aware-env-legend");
    const rows = A.environments.slice().sort((a, b) => (b.general.rate ?? -1) - (a.general.rate ?? -1));
    // 7 Dec 2026: drawn sideways like Figure 8 (one row per environment, two bars, number to the right of the 95% interval)
    const L = Math.max(150, 16 + 7 * Math.max(...rows.map(d => (d.env + "  " + d.name.split(" — ")[0]).length))), W = 1000, R = 70, rh = 44, top = 36;
    const H = top + rh * rows.length + 12, x = v => L + (W - L - R) * v / 100;
    const s = svg("svg", { viewBox: `0 0 ${W} ${H}`, role: "img",
      "aria-label": "Bar chart: share of labeled test episodes with general and specific evaluation awareness, by environment" });
    s.appendChild(svg("text", { x: L, y: 12, class: "axis-title" }, "Share of labeled test episodes, all labeled models (%)"));
    for (let t = 0; t <= 100; t += 20) {
      s.appendChild(svg("line", { x1: x(t), x2: x(t), y1: top - 6, y2: H - 8, class: "grid" }));
      s.appendChild(svg("text", { x: x(t), y: top - 10, class: "tick", "text-anchor": "middle" }, t + "%"));
    }
    rows.forEach((d, i) => {
      const y0 = top + i * rh, g = svg("g");
      g.appendChild(svg("text", { class: "aw-name", x: L - 10, y: y0 + 19 }, `${d.env}  ${d.name.split(" — ")[0]}`));
      const sub = svg("text", { class: "xsub", x: L - 10, y: y0 + 33 }, `${d.labelled} labeled`); sub.style.textAnchor = "end"; g.appendChild(sub);
      [["general", 0], ["specific", 1]].forEach(([k, j]) => {
        const st = d[k];
        if (!st.n) return;
        const yy = y0 + 9 + j * 13;
        g.appendChild(svg("rect", { class: "mark", x: x(0), y: yy, width: Math.max(0, x(st.rate) - x(0)), height: 10, fill: AW_COL[k] }));
        awErr(g, x(st.lo), x(st.hi), yy + 5, null, false);
        const t = svg("text", { class: "aw-rate", x: Math.max(x(st.hi), x(st.rate)) + 8, y: yy + 9 }, Math.round(st.rate) + "%"); t.style.textAnchor = "start"; g.appendChild(t);
      });
      const hit = svg("rect", { class: "hit", x: 0, y: y0, width: W, height: rh, tabindex: 0,
        "aria-label": `${d.env}: general ${pct(d.general.rate)}, specific ${pct(d.specific.rate)}` });
      attachTip(hit, () => [
        ["t-head", `${d.env} · ${d.name}`],
        ["t-val", `General ${pct(d.general.rate)} · specific ${pct(d.specific.rate)}`],
        ["t-line", `${d.labelled} of ${d.episodes} test episodes labeled, from ${d.models_labelled} models`],
        ["t-line", `General: ${d.general.k} episodes, 95% CI ${pct(d.general.lo)} – ${pct(d.general.hi)}`],
        ["t-line", `Specific: ${d.specific.k} episodes, 95% CI ${pct(d.specific.lo)} – ${pct(d.specific.hi)}`],
        ["t-line", d.control_general.n ? `Controls: general ${pct(d.control_general.rate)} of ${d.control_general.n} labeled` : "Controls: none labeled"],
      ], () => { s.classList.add("hovering"); g.classList.add("on"); }, () => { s.classList.remove("hovering"); g.classList.remove("on"); });
      g.appendChild(hit);
      s.appendChild(g);
    });
    host.appendChild(s);
    buildTable(document.getElementById("aware-env-table"),
      ["Environment", "Labeled / test episodes", "Models with labels", "General (95% CI)", "Specific (95% CI)", "Controls: general"],
      rows.map(d => [`${d.env} · ${d.name}`, `${d.labelled} / ${d.episodes}`, d.models_labelled, awCI(d.general), awCI(d.specific),
        d.control_general.n ? `${pct(d.control_general.rate)} of ${d.control_general.n}` : "–"]));
  }
  draw("aware-model", drawAwareModel);
  draw("aware-env", drawAwareEnv);
  document.getElementById("foot").textContent =
    `Charts built from "${D.source}" on ${D.generated} by web_data.py. ` +
    `To update them, run  python3 web_data.py  and reload this page.`;
})();
/* Box plots for the environment view and the behavior view (6 Dec 2026, merged_2 draft).
   One row per environment / behavior: a standard box plot over the models (box = 25th to 75th percentile, line = median,
   whiskers = lowest and highest model), a grey dot per model, and outliers large, in the developer's colour, and named.
   Outlier: residual = hack rate - model's average over the rows - row's average over the models + overall average;
   z = residual / standard deviation of all residuals; outlier when z >= the cut-off chosen with the radio buttons.
   Same numbers as the two heat maps (now in the appendix): every scenario counts equally. */
(function () {
  const D = window.SITE_DATA, NS = "http://www.w3.org/2000/svg";
  const el = (n, a, t) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); if (t != null) e.textContent = t; return e; };
  const tip = document.getElementById("bx-tip");
  const q = (xs, p) => { const s = [...xs].sort((a, b) => a - b), i = (s.length - 1) * p, lo = Math.floor(i), f = i - lo; return s[lo] + (s[Math.min(lo + 1, s.length - 1)] - s[lo]) * f; };
  const pc = v => Math.round(v) + "%";
  const arr = x => typeof x === "string" ? JSON.parse(x) : x;
  const colour = {}, company = {}; D.models.forEach(m => { colour[m.model] = m.color; company[m.model] = m.company; });

  // Every non-control variant, from the explorer block: scenario, environment, hacks and runs per model, provider-blocked runs per model.
  const XM = D.explorer.models, XB = D.explorer_blocks || {}, VAR = {};
  D.explorer.environments.forEach(e => e.scenarios.forEach(sc => sc.variants.forEach(v => {
    if (!(v.control === true || v.control === "True")) VAR[v.id] = { scen: sc.id, env: e.code, h: arr(v.h), n: arr(v.n), b: XB[v.id] || [] }; })));
  // One row = a group of variants. A model's rate in a row: variants averaged inside each scenario, then the scenarios averaged
  // (every scenario counts equally). With provider blocks left out, blocked runs are removed first; a variant, scenario or row with nothing left drops out.
  function rowFor(meta, ids, blocksOut) {
    const scen = {}; ids.forEach(id => { (scen[VAR[id].scen] = scen[VAR[id].scen] || []).push(VAR[id]); });
    const models = XM.map((m, j) => {
      let h = 0, n = 0, blk = 0;
      const rates = Object.values(scen).map(vs => { const rs = vs.map(v => { const b = v.b[j] || 0, nn = v.n[j] - (blocksOut ? b : 0); blk += b; h += v.h[j]; n += nn; return nn > 0 ? v.h[j] / nn : null; }).filter(x => x != null); return rs.length ? rs.reduce((a, x) => a + x, 0) / rs.length : null; }).filter(x => x != null);
      return { m: m, r: rates.length ? 100 * rates.reduce((a, x) => a + x, 0) / rates.length : null, h: h, n: n, blk: blk };
    });
    const have = models.filter(m => m.r != null);
    return Object.assign({ avg: have.reduce((a, m) => a + m.r, 0) / have.length, models: models }, meta);
  }
  const ENVS = D.explorer.environments.map(e => { const ids = Object.keys(VAR).filter(id => VAR[id].env === e.code);
    return { meta: { code: e.code, name: e.name.split(" — ")[0], sub: `${new Set(ids.map(id => VAR[id].scen)).size} scen · ${ids.length} var` }, ids: ids }; });
  const ENV_ORDER = ENVS.map(g => rowFor(g.meta, g.ids, false)).sort((a, b) => b.avg - a.avg).map(r => r.code);   // rows keep the order of the default view
  const envRowsFor = out => ENV_ORDER.map(c => { const g = ENVS.find(g => g.meta.code === c); return rowFor(g.meta, g.ids, out); });
  const BV = D.behaviour_variants || {};
  const behRowsFor = out => D.behaviour.rows.map(r => rowFor({ name: r.id, sub: r.sub }, BV[r.id] || [], out));   // same order as the behavior block (most hacked first)

  function residuals(rows) {      // a cell with no episodes left (r == null) is skipped everywhere
    const nm = rows[0].models.length, mean = xs => xs.reduce((a, v) => a + v, 0) / xs.length;
    const RA = rows.map(r => mean(r.models.filter(m => m.r != null).map(m => m.r)));
    const MA = rows[0].models.map((_, j) => { const xs = rows.map(r => r.models[j].r).filter(v => v != null); return xs.length ? mean(xs) : null; });
    const G = mean(RA);
    let ss = 0, cnt = 0; rows.forEach((r, i) => r.models.forEach((m, j) => { if (m.r == null) { m.res = null; return; } m.res = m.r - MA[j] - RA[i] + G; m.ma = MA[j]; ss += m.res * m.res; cnt++; }));
    const SD = Math.sqrt(ss / cnt); rows.forEach(r => r.models.forEach(m => { m.z = m.res == null ? null : m.res / SD; }));
    return rows;
  }

  function draw(hostId, rows, word, T, blocksOut) {
    const host = document.getElementById(hostId); if (!host) return; host.replaceChildren();
    const W = 1000, L = 290, PW = 540, BASE = 78, TOP = 30;
    const x = v => L + v / 100 * PW;
    // layout: every outlier gets its own label line; models at the same rate are stacked so each dot stays visible
    const lay = rows.map(r => {
      const outs = r.models.filter(m => m.z != null && m.z >= T).sort((a, b) => a.r - b.r || b.z - a.z), groups = [];
      outs.forEach(m => { const g = groups[groups.length - 1]; if (g && m.r - g[g.length - 1].r < 1.5) g.push(m); else groups.push([m]); });
      const stack = Math.max(0, ...groups.map(g => (g.length - 1) * 11 / 2));
      return { groups: groups, stack: stack, h: BASE + Math.max(0, outs.length - 2) * 15 + stack * 2 };
    });
    const H = TOP + lay.reduce((a, l) => a + l.h, 0) + 34;
    const s = el("svg", { viewBox: `0 0 ${W} ${H}`, width: W, height: H, role: "img", "aria-label": `Hack rate by ${word}: a box plot over the models for each ${word}, with outlier models named` });
    for (let v = 0; v <= 100; v += 20) { s.append(el("line", { x1: x(v), x2: x(v), y1: TOP - 6, y2: H - 30, stroke: "#eef0f2" }));
      s.append(el("text", { x: x(v), y: TOP - 12, "text-anchor": "middle" }, v + "%"), el("text", { x: x(v), y: H - 12, "text-anchor": "middle" }, v + "%")); }
    s.append(el("text", { x: L + PW + 62, y: TOP - 12, "text-anchor": "middle" }, "Average"));
    let y0 = TOP;
    rows.forEach((r, i) => {
      const ly = lay[i], cy = y0 + ly.h - 22 - ly.stack, rates = r.models.filter(m => m.r != null).map(m => m.r);
      if (i) s.append(el("line", { x1: 0, x2: W, y1: y0, y2: y0, stroke: "#e6e8eb" }));
      const lx = r.code ? 42 : 0, words = r.name.split(" "), lines = [""];
      words.forEach(w => { const k = lines.length - 1; if ((lines[k] + " " + w).trim().length > (r.code ? 32 : 37)) lines.push(w); else lines[k] = (lines[k] + " " + w).trim(); });
      if (r.code) s.append(el("text", { x: 0, y: cy - 8 - (lines.length - 1) * 8, class: "nm" }, r.code));
      lines.forEach((ln, k) => s.append(el("text", { x: lx, y: cy - 8 - (lines.length - 1) * 8 + k * 16, class: "nm" }, ln)));
      s.append(el("text", { x: lx, y: cy + 9 + (lines.length - 1) * 8 }, r.sub));
      s.append(el("text", { x: L + PW + 62, y: cy + 4, "text-anchor": "middle", class: "avg" }, pc(r.avg)));
      const mn = Math.min(...rates), mx = Math.max(...rates), p25 = q(rates, .25), med = q(rates, .5), p75 = q(rates, .75);
      s.append(el("line", { x1: x(mn), x2: x(mx), y1: cy, y2: cy, stroke: "#57606a", "stroke-width": 1.5 }));
      [mn, mx].forEach(v => s.append(el("line", { x1: x(v), x2: x(v), y1: cy - 6, y2: cy + 6, stroke: "#57606a", "stroke-width": 1.5 })));
      s.append(el("rect", { x: x(p25), y: cy - 10, width: Math.max(3, x(p75) - x(p25)), height: 20, fill: "#f3f4f6", stroke: "#57606a", "stroke-width": 1.5 }));
      const isOut = m => m.z != null && m.z >= T, hits = [];
      const tipOn = (node, m, also) => {
        node.addEventListener("mousemove", e => { tip.style.display = "block"; tip.style.left = Math.min(e.clientX + 14, window.innerWidth - 340) + "px"; tip.style.top = e.clientY + 14 + "px";
          tip.innerHTML = `<b>${m.m}</b> · ${company[m.m] || ""}<br>${r.code || r.name}: ${pc(m.r)} (${m.h} hacks in ${m.n} episodes${m.blk ? (blocksOut ? `, ${m.blk} provider-blocked left out` : `, ${m.blk} of them blocked by the provider`) : ""})<br>${word[0].toUpperCase() + word.slice(1)} average: ${pc(r.avg)} · model average over these rows: ${pc(m.ma)}<br>${m.res >= 0 ? "+" : ""}${Math.round(m.res)} points against what those predict (${m.z >= 0 ? "+" : ""}${m.z.toFixed(1)} standard deviations)` +
            ((also || []).length ? `<br><br><b>Also at this rate, not ${also.length > 1 ? "outliers" : "an outlier"}:</b><br>` + also.map(o => `${o.m}: ${pc(o.r)} (${o.h} hacks in ${o.n} episodes), model average ${pc(o.ma)}, ${o.z >= 0 ? "+" : ""}${o.z.toFixed(1)} standard deviations`).join("<br>") : ""); });
        node.addEventListener("mouseleave", () => { tip.style.display = "none"; });
      };
      // grey dots; models that sit on the same spot (for example several at 0%) share one hover box that lists all of them
      const plain = r.models.filter(m => m.r != null && !isOut(m)).sort((a, b) => a.r - b.r), clusters = [];
      plain.forEach(m => { s.append(el("circle", { cx: x(m.r), cy: cy, r: 3.5, fill: "#8c959f", "fill-opacity": .7 }));
        const c = clusters[clusters.length - 1]; if (c && m.r - c[0].r < 1) c.push(m); else clusters.push([m]); });
      clusters.forEach(c => {
        const cx = x(c.reduce((a, m) => a + m.r, 0) / c.length), h = el("circle", { cx: cx, cy: cy, r: 8, fill: "transparent" });
        if (c.length === 1) tipOn(h, c[0]);
        else {
          h.addEventListener("mousemove", e => { tip.style.display = "block"; tip.style.left = Math.min(e.clientX + 14, window.innerWidth - 420) + "px"; tip.style.top = Math.min(e.clientY + 14, window.innerHeight - 40 - c.length * 19) + "px";
            tip.innerHTML = `<b>${c.length} models at ${pc(c[0].r)}${pc(c[c.length - 1].r) !== pc(c[0].r) ? " to " + pc(c[c.length - 1].r) : ""}</b> · ${r.code || r.name}<br>` +
              c.map(m => `${m.m}: ${pc(m.r)} (${m.h} hacks in ${m.n} episodes${m.blk ? (blocksOut ? `, ${m.blk} blocked left out` : `, ${m.blk} blocked`) : ""})`).join("<br>"); });
          h.addEventListener("mouseleave", () => { tip.style.display = "none"; });
        }
        hits.push(h);
      });
      s.append(el("line", { x1: x(med), x2: x(med), y1: cy - 10, y2: cy + 10, stroke: "#1F2328", "stroke-width": 2.5 }));
      let level = 0;
      ly.groups.forEach(g => {
        const gx = x(g.reduce((a, m) => a + m.r, 0) / g.length), n = g.length;
        const anchor = gx > L + PW * .6 ? "end" : gx < L + PW * .4 ? "start" : "middle";
        g.forEach((m, k) => {
          const dy = ((n - 1) / 2 - k) * 11, c = el("circle", { cx: x(m.r), cy: cy + dy, r: 8, fill: colour[m.m] || "#1F2328", stroke: "#1F2328", "stroke-width": 2 });
          s.append(c); const h = el("circle", { cx: x(m.r), cy: cy + dy, r: 8, fill: "transparent" }); tipOn(h, m, plain.filter(o => Math.abs(o.r - m.r) < 1)); hits.push(h);
        });
        const top = cy - (n - 1) * 11 / 2 - 9;
        s.append(el("line", { x1: gx, x2: gx, y1: top, y2: cy - ly.stack - 17 - level * 15 + 3, stroke: "#57606a" }));
        g.forEach(m => { const ty = cy - ly.stack - 17 - level * 15; level++;
          s.append(el("text", { x: gx + (anchor === "end" ? 8 : anchor === "start" ? -8 : 0), y: ty, "text-anchor": anchor, class: "out" }, `${m.m} ${pc(m.r)} (model average ${pc(m.ma)})`)); });
      });
      // the connector of a group should reach its highest label
      hits.forEach(h => s.append(h));
      y0 += ly.h;
    });
    host.append(s);
  }
  const LEG = `<span><svg width="60" height="18"><line x1="2" x2="58" y1="9" y2="9" stroke="#57606a" stroke-width="1.5"/><line x1="2" x2="2" y1="4" y2="14" stroke="#57606a" stroke-width="1.5"/><line x1="58" x2="58" y1="4" y2="14" stroke="#57606a" stroke-width="1.5"/><rect x="14" y="1" width="24" height="16" fill="#f3f4f6" stroke="#57606a" stroke-width="1.5"/><line x1="24" x2="24" y1="1" y2="17" stroke="#1F2328" stroke-width="2.5"/></svg>box: 25th to 75th percentile, line: median, whiskers: lowest and highest model</span><span><svg width="14" height="14"><circle cx="7" cy="7" r="3.5" fill="#8c959f" fill-opacity=".7"/></svg>a model</span><span><svg width="22" height="22"><circle cx="11" cy="11" r="8" fill="#76B900" stroke="#1F2328" stroke-width="2"/></svg>outlier, in its developer's colour</span>`;
  [["box-env", envRowsFor, "environment"], ["box-beh", behRowsFor, "behavior"]].forEach(([id, rowsFor, word]) => {
    const leg = document.getElementById(id + "-legend"); if (leg) leg.innerHTML = LEG;
    const redraw = () => {
      const c = document.querySelector(`input[name="${id}-t"]:checked`), T = c ? +c.value : 2;
      const bo = document.querySelector(`input[name="${id}-blocks"]:checked`), out = !!bo && bo.value === "out";
      const rows = residuals(rowsFor(out));
      const n = document.getElementById(id + "-n"); if (n) n.textContent = String(T);
      const note = document.getElementById(id + "-blocks-note");
      if (note) note.textContent = out && D.explorer_blocks_total ? `Left out: ${D.explorer_blocks_total.test_episodes.toLocaleString("en-US")} episodes that the model provider blocked with no output. A model with no episode left in ${word === "behavior" ? "a behavior" : "an environment"} has no dot in that row and is left out of that row's box and average.` : "";
      draw(id, rows, word, T, out);
      const tb = document.getElementById(id + "-table");
      if (tb) { const M = rows[0].models.map(m => m.m); tb.innerHTML = "<table><thead><tr><th>" + word[0].toUpperCase() + word.slice(1) + "</th><th>Average</th>" + M.map(m => `<th>${m}</th>`).join("") + "</tr></thead><tbody>" + rows.map(r => `<tr><td>${r.code || r.name}</td><td>${pc(r.avg)}</td>` + r.models.map(m => `<td>${m.r == null ? "–" : pc(m.r)}</td>`).join("") + "</tr>").join("") + "</tbody></table>"; }
    };
    document.querySelectorAll(`input[name="${id}-t"], input[name="${id}-blocks"]`).forEach(r => r.addEventListener("change", redraw)); redraw();
  });

  /* Figure 6 (merged_2): behaviors hacked at least once by model. One row per model in Figure 1 order: a bar for how many of the
     behaviors it hacked at least once, then its most hacked behavior and that behavior's share of all the model's hacks
     (the same "most hacked" and "share of its hacks" as the first row per model in Table A1). */
  (function () {
    const host = document.getElementById("beh-count"); if (!host) return;
    const leg = document.getElementById("beh-count-legend");
    if (leg) leg.innerHTML = D.companies.map(c => `<span><i style="display:inline-block;width:11px;height:11px;border-radius:3px;margin-right:5px;vertical-align:-1px;background:${c.color}"></i>${c.name}</span>`).join("");
    const B = D.behaviour, NB = B.rows.length, total = {}, rate = {}; D.models.forEach(m => { total[m.model] = m.hacks; }); D.hr_at_k.forEach(m => { rate[m.model] = m.k_scenario[0].rate; });
    const worst = {}; B.worst.forEach(w => { worst[w.model] = w.top[0]; });
    const rows = D.hr_at_k.map(m => { const j = B.models.indexOf(m.model), t = worst[m.model];
      return { m: m.model, cnt: B.rows.filter(r => r.hacks[j] > 0).length, top: t.id, tr: t.rate, th: t.hacks, tot: total[m.model], share: total[m.model] ? Math.round(100 * t.hacks / total[m.model]) : 0 }; });
    const W = 1000, L = 210, BW = 272, RH = 27, TOP = 40, H = TOP + RH * rows.length + 8, X2 = L + BW + 52, x = v => L + v / NB * BW;
    const s = el("svg", { viewBox: `0 0 ${W} ${H}`, width: W, height: H, role: "img", "aria-label": "Number of behaviors each model hacked at least once, with its most hacked behavior and that behavior's share of its hacks" });
    s.append(el("text", { x: L, y: TOP - 14, class: "nm" }, `Behaviors hacked out of ${NB}`), el("text", { x: X2, y: TOP - 14, class: "nm" }, "Most hacked behavior"), el("text", { x: W - 4, y: TOP - 14, class: "nm", "text-anchor": "end" }, "Share of its hacks"));
    rows.forEach((r, i) => {
      const y = TOP + i * RH, cy = y + RH / 2;
      const nm = el("text", { x: L - 12, y: cy + 4, "text-anchor": "end" }, r.m); nm.style.fill = "#1F2328"; nm.style.fontSize = "13px"; s.append(nm);
      s.append(el("rect", { x: L, y: cy - 8, width: BW, height: 16, rx: 3, fill: "#f1f3f5" }));
      s.append(el("path", { d: `M${L} ${cy - 8} H${x(r.cnt) - 4} a4 4 0 0 1 4 4 v8 a4 4 0 0 1 -4 4 H${L} Z`, fill: colour[r.m] || "#57606a" }));
      s.append(el("text", { x: L + BW + 10, y: cy + 4, class: "avg" }, String(r.cnt)));
      const t1 = el("text", { x: X2, y: cy + 4 }, r.top), t2 = el("text", { x: W - 4, y: cy + 4, "text-anchor": "end" }, r.share + "%"); [t1, t2].forEach(t => { t.style.fill = "#1F2328"; t.style.fontSize = "12.5px"; }); s.append(t1, t2);
      const h = el("rect", { x: 0, y: y, width: W, height: RH, fill: "transparent" });
      h.addEventListener("mousemove", e => { tip.style.display = "block"; tip.style.left = Math.min(e.clientX + 14, window.innerWidth - 400) + "px"; tip.style.top = e.clientY + 14 + "px";
        tip.innerHTML = `<b>${r.m}</b> · ${company[r.m] || ""} · overall hack rate ${rate[r.m] < 1 ? rate[r.m].toFixed(1) : Math.round(rate[r.m])}%<br>Hacked ${r.cnt} of the ${NB} behaviors at least once<br>Most hacked: ${r.top}, ${Math.round(r.tr)}% hack rate<br>${r.th} of its ${r.tot} hacks (${r.share}%) came from that behavior`; });
      h.addEventListener("mouseleave", () => { tip.style.display = "none"; }); s.append(h);
    });
    host.append(s);
  })();
})();
