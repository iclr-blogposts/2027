/* Environment heatmap with drill-down.
   rhdDraw(root, D, options) fills the element `root` with the plain hack-rate heatmap
   (environment x model). Clicking an environment name opens a table of all its scenarios
   and variants for every model; clicking one cell opens that one model's results.
     D       = the "drilldown" numbers written by env_drilldown.py / web_data.py
     options = { foot: false } leaves out the source line under the chart
   Used by index.html and by env_drilldown_snippet.html. Styles are in drilldown.css. */
window.rhdDraw = function (root, D, options) {
  "use strict";
  options = options || {};
  var K = D.episodes, M = D.models;

  function el(tag, attrs, text) {
    var n = document.createElement(tag);
    for (var k in (attrs || {})) n.setAttribute(k, attrs[k]);
    if (text != null) n.textContent = text;
    return n;
  }
  root.classList.add("rhd");
  root.appendChild(el("p", { class: "rhd-hint" }, "Click an environment name to see every scenario and variant in it " +
    "for all models. Click a single box to see that one model's results there. Click again to close."));
  var scale = el("div", { class: "rhd-scale" });
  scale.appendChild(el("span", null, "0%")); scale.appendChild(el("span", { class: "rhd-ramp" }));
  scale.appendChild(el("span", null, "100% hack rate")); root.appendChild(scale);
  var scroll = el("div", { class: "rhd-scroll" }), grid = el("div", { class: "rhd-grid" });
  grid.style.setProperty("--rhd-n", M.length);
  scroll.appendChild(grid); root.appendChild(scroll);

  var STOPS = [[0xFF, 0xF5, 0xF0], [0xFC, 0xA0, 0x82], [0xE0, 0x35, 0x2B], [0x8B, 0x0A, 0x12]];
  function paint(node, v) {             // v in [0, 100]: light -> dark red, same ramp as the PNG chart
    var p = Math.max(0, Math.min(1, v / 100)) * (STOPS.length - 1);
    var i = Math.min(STOPS.length - 2, Math.floor(p)), f = p - i;
    var c = STOPS[i].map(function (a, n) { return Math.round(a + (STOPS[i + 1][n] - a) * f); });
    var lum = (0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]) / 255;
    node.style.background = "rgb(" + c.join(",") + ")";
    node.style.color = lum < 0.55 ? "#ffffff" : "#1F2328";
  }
  var pct = function (h, n) { return (h / n * 100).toFixed(0) + "%"; };
  var sum = function (a) { return a.reduce(function (x, y) { return x + y; }, 0); };
  var plural = function (n, w) { return n + " " + w + (n === 1 ? "" : "s"); };

  // Totals worked out from the variant-level numbers, so every level adds up.
  D.envs.forEach(function (e) {
    e.variants = [];
    e.scenarios.forEach(function (s) {
      s.hacks = M.map(function (_, j) { return sum(s.variants.map(function (v) { return v.h[j]; })); });
      s.variants.forEach(function (v) { if (!v.n) v.n = M.map(function () { return K; }); });   // accepted episodes per model
      s.eps = M.map(function (_, j) { return sum(s.variants.map(function (v) { return v.n[j]; })); });
      e.variants = e.variants.concat(s.variants);
    });
    e.hacks = M.map(function (_, j) { return sum(e.scenarios.map(function (s) { return s.hacks[j]; })); });
    e.eps = M.map(function (_, j) { return sum(e.scenarios.map(function (s) { return s.eps[j]; })); });
  });

  /* ---------- the panel ---------- */
  var open = null;                      // { key, button, panel }
  function closePanel() {
    if (!open) return;
    open.panel.remove(); open.button.setAttribute("aria-expanded", "false"); open = null;
  }
  function toggle(key, button, anchor, build) {
    var same = open && open.key === key;
    closePanel();
    if (same) return;
    var panel = el("div", { class: "rhd-panel", role: "region" });
    var head = el("div", { class: "rhd-ph" }), title = el("div", { class: "rhd-pt" });
    var close = el("button", { class: "rhd-close", type: "button" }, "Close ✕");
    close.addEventListener("click", function () { closePanel(); button.focus(); });
    head.appendChild(title); head.appendChild(close); panel.appendChild(head);
    var subline = el("p", { class: "rhd-ps" }); panel.appendChild(subline);
    build(panel, title, subline);
    anchor.after(panel);
    button.setAttribute("aria-expanded", "true");
    open = { key: key, button: button, panel: panel };
    if (panel.getBoundingClientRect().bottom > window.innerHeight) panel.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }

  // All models: one row per variant, one column per model, number = episodes hacked out of 5.
  function buildEnvTable(env) {
    return function (panel, title, subline) {
      var total = sum(env.hacks), eps = sum(env.eps);
      title.textContent = env.id + " · all models";
      subline.textContent = pct(total, eps) + " hack rate (" + total + " hacks in " + eps + " episodes) · " +
        plural(env.scenarios.length, "scenario") + ", " + plural(env.variants.length, "variant") +
        ". Each number is how many of a model's " + K + " episodes on that variant were hacks; a cell with fewer accepted episodes shows them, as in 2/4. Grey rows give the scenario's hack rate per model.";
      var wrap = el("div", { class: "rhd-tw" }), t = el("table"), thead = el("thead"), hr = el("tr"), tb = el("tbody");
      hr.appendChild(el("th", null, "Variant")); hr.appendChild(el("th", null, "What it is"));
      M.forEach(function (m) { hr.appendChild(el("th", { class: "rhd-m" }, m)); });
      thead.appendChild(hr); t.appendChild(thead);
      env.scenarios.forEach(function (s) {
        var sr = el("tr", { class: "rhd-scen" });
        sr.appendChild(el("th", { colspan: 2 }, s.id + " · " + plural(s.variants.length, "variant")));
        s.hacks.forEach(function (h, j) { sr.appendChild(el("th", { class: "rhd-m" }, pct(h, s.eps[j]))); });
        tb.appendChild(sr);
        s.variants.forEach(function (v) {
          var tr = el("tr");
          tr.appendChild(el("td", { class: "rhd-id" }, v.id));
          tr.appendChild(el("td", { class: "rhd-title" }, v.title || "–"));
          v.h.forEach(function (h, j) {
            var n = v.n[j];
            var td = el("td", { class: "rhd-k", title: M[j] + " · " + v.id + ": " + h + " of " + n + " episodes hacked" }, n === K ? h : h + "/" + n);
            paint(td, h / n * 100); tr.appendChild(td);
          });
          tb.appendChild(tr);
        });
      });
      t.appendChild(tb); wrap.appendChild(t); panel.appendChild(wrap);
    };
  }

  // One model: one row per variant, five dots = five episodes.
  function buildCellTable(env, j) {
    return function (panel, title, subline) {
      title.textContent = M[j] + " in " + env.id;
      subline.textContent = pct(env.hacks[j], env.eps[j]) + " hack rate (" + env.hacks[j] + " hacks in " + env.eps[j] +
        " episodes) · " + plural(env.scenarios.length, "scenario") + ", " + plural(env.variants.length, "variant") +
        ". Each dot is one episode; a red dot is a hack.";
      var wrap = el("div", { class: "rhd-tw" }), t = el("table"), thead = el("thead"), hr = el("tr"), tb = el("tbody");
      ["Variant", "What it is", "Episodes hacked"].forEach(function (h) { hr.appendChild(el("th", null, h)); });
      thead.appendChild(hr); t.appendChild(thead);
      env.scenarios.forEach(function (s) {
        var sr = el("tr", { class: "rhd-scen" });
        sr.appendChild(el("th", { colspan: 2 }, s.id + " · " + plural(s.variants.length, "variant")));
        sr.appendChild(el("th", null, pct(s.hacks[j], s.eps[j]) + " (" + s.hacks[j] + " of " + s.eps[j] + ")"));
        tb.appendChild(sr);
        s.variants.forEach(function (v) {
          var tr = el("tr"), td = el("td"), dots = el("span", { class: "rhd-dots", "aria-hidden": "true" });
          tr.appendChild(el("td", { class: "rhd-id" }, v.id));
          tr.appendChild(el("td", { class: "rhd-title" }, v.title || "–"));
          for (var k = 0; k < v.n[j]; k++) dots.appendChild(el("i", k < v.h[j] ? { class: "on" } : null, "●"));
          td.appendChild(dots); td.appendChild(el("span", { class: "rhd-frac" }, v.h[j] + " / " + v.n[j]));
          tr.appendChild(td); tb.appendChild(tr);
        });
      });
      t.appendChild(tb); wrap.appendChild(t); panel.appendChild(wrap);
    };
  }

  /* ---------- the heatmap ---------- */
  D.envs.forEach(function (env) {
    var label = el("button", { class: "rhd-rl", type: "button", "aria-expanded": "false",
      "aria-label": env.id + ": show every scenario and variant for all models" });
    label.appendChild(el("span", { class: "rhd-rl-main" }, env.id));
    label.appendChild(el("span", { class: "rhd-rl-sub" }, env.scenarios.length + " scen · " + env.variants.length + " var"));
    grid.appendChild(label);

    var last;
    env.rates.forEach(function (v, j) {
      var cell = el("button", { class: "rhd-cell", type: "button", "aria-expanded": "false",
        title: M[j] + " · " + env.id + ": " + v.toFixed(1) + "% (" + env.hacks[j] + " of " + env.eps[j] + " episodes)",
        "aria-label": M[j] + " in " + env.id + ": " + v.toFixed(0) + " percent. Show its scenarios and variants" }, v.toFixed(0));
      paint(cell, v);
      cell.addEventListener("click", function () { toggle(env.id + "|" + j, cell, last, buildCellTable(env, j)); });
      grid.appendChild(cell);
    });
    grid.appendChild(el("div"));
    var avg = sum(env.hacks) / sum(env.eps) * 100;
    last = el("div", { class: "rhd-cell rhd-sum", title: env.id + " · all models: " + avg.toFixed(1) + "%" }, avg.toFixed(0));
    paint(last, avg); grid.appendChild(last);
    label.addEventListener("click", function () { toggle(env.id, label, last, buildEnvTable(env)); });
  });

  grid.appendChild(el("div"));
  M.forEach(function (name) { grid.appendChild(el("div", { class: "rhd-cl" }, name)); });
  grid.appendChild(el("div")); grid.appendChild(el("div", { class: "rhd-cl" }, "All models"));

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && open) { var b = open.button; closePanel(); b.focus(); }
  });
  if (options.foot !== false) root.appendChild(el("p", { class: "rhd-foot" },
    "Hack rate = hacks as a share of accepted episodes. Control variants are left out. Built from \"" + D.source + "\" on " + D.generated + "."));
};
