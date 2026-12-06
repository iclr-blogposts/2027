---
layout: distill
title: "Adaptive Inference: When, How, and at What Cost?"
description: >-
  This post examines how foundation models can allocate inference computation
  across inputs, tasks, and deployment settings. It compares forms of adaptive
  inference, their quality and cost trade-offs, deployment challenges, and open
  research questions.
date: 2027-04-30
future: true
htmlwidgets: true
authors:
  - name: Anonymous
bibliography: 2027-04-30-adaptive-inference.bib
toc:
  - name: "1. Introduction: The one-size-fits-all problem"
  - name: "2. What does it mean for inference to be adaptive?"
  - name: "3. What enables adaptivity in models?"
  - name: "4. The many dimensions of adaptive computation"
    subsections:
      - name: "Structural capacity"
      - name: "Information processing"
      - name: "Iterative refinement"
      - name: "System-level adaptivity"
      - name: "Training for adaptive inference"
  - name: "5. Who decides how much computation is enough?"
  - name: "6. Choosing the right form of adaptivity"
  - name: "7. When adaptivity fails: Lessons and open challenges"
    subsections:
      - name: "Efficiency and deployment dimensions"
      - name: "Downstream performance and alignment"
  - name: "8. Towards truly adaptive intelligence"
  - name: "9. Conclusions"
_styles: |
  .adaptive-panels {
    display: grid;
    gap: 12px;
    align-items: end;
    margin: 1.5rem 0 0.5rem;
  }
  .adaptive-panel figure {
    margin: 0;
  }
  .adaptive-panel-name {
    text-align: center;
    font-size: 0.85rem;
    opacity: 0.75;
    margin-top: 0.25rem;
  }
  .adaptive-taxonomy {
    width: 90%;
    margin-inline: auto;
  }
  /* Figure 4: shown smaller than the text column so its labels stay large relative to the plot. */
  .figure-narrow {
    width: 100%;
    max-width: 540px;
    margin-inline: auto;
  }
  .ctrl-hint {
    display: none;
  }
  .ctrl-hint.on {
    display: inline;
    opacity: 0.75;
  }
  svg.ctrl-live {
    display: block;
    width: 100%;
    height: auto;
    -webkit-tap-highlight-color: transparent;
  }
  svg.ctrl-live .ctrl-band {
    pointer-events: none;
    transition: opacity 0.15s ease;
  }
  svg.ctrl-live .ctrl-band path {
    transition: fill-opacity 0.15s ease;
  }
  svg.ctrl-live .ctrl-band.on path {
    fill-opacity: 0.24;
  }
  svg.ctrl-live.is-active .ctrl-band:not(.on) {
    opacity: 0;
  }
  svg.ctrl-live .ctrl-target {
    cursor: pointer;
  }
  svg.ctrl-live .ctrl-part {
    transition: opacity 0.15s ease;
  }
  svg.ctrl-live.is-active .ctrl-part:not(.on) {
    opacity: 0.25;
  }
  svg.ctrl-live .ctrl-strong path {
    stroke-width: 2.2 !important;
  }
  svg.ctrl-live [tabindex]:focus {
    outline: none;
  }
  svg.ctrl-live [tabindex]:focus-visible text {
    text-decoration: underline;
  }
  @media (prefers-reduced-motion: reduce) {
    svg.ctrl-live * {
      transition: none !important;
    }
  }
  /* Figure 6: a horizontal decision path on wide screens; readable cards on mobile. */
  .adaptive-flowchart {
    margin: 1.5rem auto 0.5rem;
  }
  .adaptive-flowchart .flow-steps {
    display: grid;
    grid-template-columns: repeat(5, minmax(0, 1fr));
    gap: 0.75rem;
    list-style: none;
    counter-reset: flow-step;
    margin: 0;
    padding: 0;
  }
  .adaptive-flowchart .flow-step {
    counter-increment: flow-step;
    position: relative;
    min-width: 0;
    margin: 0;
    padding: 0;
  }
  .adaptive-flowchart .flow-step::before {
    content: counter(flow-step);
    position: absolute;
    left: 0;
    top: 0;
    width: 1.6rem;
    height: 1.6rem;
    border-radius: 50%;
    background: var(--global-theme-color);
    color: var(--global-bg-color);
    font-size: 0.85rem;
    font-weight: 700;
    line-height: 1.6rem;
    text-align: center;
  }
  .adaptive-flowchart .flow-step:not(:last-child)::after {
    content: "→";
    position: absolute;
    right: -0.7rem;
    top: 0.15rem;
    color: var(--global-text-color-light);
    font-size: 1rem;
  }
  .adaptive-flowchart .flow-step-title {
    min-height: 3.4rem;
    padding-left: 2rem;
    margin-bottom: 0.45rem;
    font-weight: 700;
    font-size: 16px; /* figure type scale: title */
    line-height: 1.3;
  }
  .adaptive-flowchart .flow-cards {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 0.5rem;
  }
  .adaptive-flowchart .flow-card {
    border: 1px solid var(--global-divider-color);
    border-radius: 8px;
    background: var(--global-bg-color);
    padding: 0.5rem 0.6rem;
    font-size: 13px; /* figure type scale: label */
    font-weight: 400;
    line-height: 1.35;
  }
  .adaptive-flowchart .flow-accent {
    --accent: var(--accent-light);
    border-top: 3px solid var(--accent);
  }
  html[data-theme="dark"] .adaptive-flowchart .flow-accent {
    --accent: var(--accent-dark);
  }
  .adaptive-flowchart .flow-card-final {
    border: 2px solid var(--global-theme-color);
  }
  .adaptive-flowchart .flow-card-title {
    font-weight: 700;
  }
  .adaptive-flowchart .flow-card-detail,
  .adaptive-flowchart .flow-card-items {
    color: var(--global-text-color);
    opacity: 0.78;
    margin-top: 0.15rem;
  }
  .adaptive-flowchart .flow-card-items {
    list-style: none;
    padding: 0;
    margin-bottom: 0;
  }
  .adaptive-flowchart .flow-card-items li {
    margin: 0;
    color: inherit;
    font-size: inherit;
    line-height: 1.35;
  }
  @media (max-width: 1100px) {
    .adaptive-flowchart .flow-steps {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
    .adaptive-flowchart .flow-step:last-child {
      grid-column: 1 / -1;
    }
    .adaptive-flowchart .flow-step::after {
      display: none;
    }
    .adaptive-flowchart .flow-step-title {
      min-height: 2rem;
    }
    .adaptive-flowchart .flow-cards {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
    .adaptive-flowchart .flow-cards-single {
      grid-template-columns: minmax(0, 1fr);
    }
  }
  @media (max-width: 560px) {
    .adaptive-flowchart .flow-steps,
    .adaptive-flowchart .flow-cards {
      grid-template-columns: minmax(0, 1fr);
    }
    .adaptive-flowchart .flow-step:last-child {
      grid-column: auto;
    }
  }
  [id^="fig-"] {
    scroll-margin-top: 4.5rem;
  }
  #fig-2 {
    width: 110%;
    margin-left: -5%;
  }
  .venn-hint {
    display: none;
  }
  .venn-hint.on {
    display: inline;
    opacity: 0.75;
  }
  svg.venn-live {
    display: block;
    width: 100%;
    height: auto;
    -webkit-tap-highlight-color: transparent;
  }
  svg.venn-live .venn-target {
    cursor: pointer;
  }
  svg.venn-live .venn-item {
    transition: opacity 0.15s ease;
  }
  svg.venn-live.is-active .venn-item:not(.on) {
    opacity: 0.2;
  }
  svg.venn-live .venn-overlay {
    opacity: 0;
    transition: opacity 0.15s ease;
    pointer-events: none;
  }
  svg.venn-live .venn-overlay.on {
    opacity: 0.45;
  }
  svg.venn-live .venn-line-strong path {
    stroke-width: 2 !important;
  }
  svg.venn-live [tabindex]:focus {
    outline: none;
  }
  svg.venn-live [tabindex]:focus-visible text {
    text-decoration: underline;
  }
  @media (prefers-reduced-motion: reduce) {
    svg.venn-live * {
      transition: none !important;
    }
  }
  /* Three panels per row only fit legibly in the widest (704px) text column. */
  @media (max-width: 1179px) {
    .adaptive-panels {
      grid-template-columns: minmax(0, 1fr) !important;
      gap: 1rem;
    }
    .adaptive-panel {
      width: 100%;
      max-width: var(--panel-w);
      margin-inline: auto;
    }
  }
---

## 1. Introduction: The one-size-fits-all problem

Humans naturally adjust their cognitive effort to the task at hand. We solve simple arithmetic intuitively, reason deliberately through complex problems, and recognize familiar faces more readily than unfamiliar ones. How much effort we devote to a task depends not only on its inherent complexity, but also on our capabilities, prior experience, desired outcome, and available resources <d-cite key="anderson1990adaptive"></d-cite>. Remarkably, we do not need a different brain for each scenario. Instead, we adapt how we use the one we have. **We argue that adaptivity should likewise be a native property of neural computation, rather than relying on fixed, monolithic models or collections of independent models.**

## 2. What does it mean for inference to be adaptive?

Neural computation can be adapted along two complementary dimensions, also depicted in [Figure 1](#fig-1):

* **Spatial adaptivity:** varying the amount of computation performed within an individual computational step, for instance, by selectively activating different portions of a model or choosing among submodels of different computational costs.
* **Temporal adaptivity:** varying the number of computational steps devoted to solving a task, for instance, by iteratively refining an internal representation or an intermediate solution.

A computational step, here, can be a single inference pass over the network or a recurrent segment of it. These dimensions are not mutually exclusive. An inference system may dynamically adjust both the computational footprint of each step and the number of steps it performs.

We define **adaptive inference as the ability of an inference system to dynamically adjust its computational effort in response to input complexity, task requirements, or available computational resources.** Fundamentally, adaptive inference involves two ingredients: *i) a space of computational alternatives with varying costs* and *ii) a mechanism for navigating this space at runtime*. These alternatives may arise from different configurations of a single model, different models altogether, or different computational trajectories of an iterative inference process. The adaptation mechanism may be external to the model or emerge from its learned behavior.

<div id="fig-1" class="adaptive-taxonomy">
  <div class="only-light">
    {% include figure.liquid path="assets/img/2027-04-30-adaptive-inference/adaptive_inference_taxonomy_light.svg" cache_bust=true avoid_scaling=true class="img-fluid" alt="Taxonomy of spatial and temporal adaptivity" %}
  </div>
  <div class="only-dark">
    {% include figure.liquid path="assets/img/2027-04-30-adaptive-inference/adaptive_inference_taxonomy_dark.svg" cache_bust=true avoid_scaling=true class="img-fluid" alt="Taxonomy of spatial and temporal adaptivity" %}
  </div>
</div>

Figure 1: **Taxonomy of adaptive inference.** Computation can be adapted spatially, by varying the computational footprint of individual steps, or temporally, by varying the number of steps performed. The two dimensions can be combined within a single model.

We also distinguish adaptive inference from two closely related concepts: *conditional computation* and *model elasticity*. **Conditional computation** concerns **which computation is performed**, enabling the selective activation of different computational paths without necessarily varying its cost. A prime example is a fixed-top-k Mixture-of-Experts model, which activates different experts while maintaining a fixed activation budget. **Model elasticity** concerns **which computational configurations a model can support** under a shared parameterization. Slimmable networks are a typical example in which submodels of varying widths coexist within the same set of networks, i.e., the supernetwork.

Adaptive inference, in contrast, concerns **how computational effort is allocated at runtime**. Both conditional computation and elasticity can facilitate adaptivity, but neither is a prerequisite. An elastic model may operate at a statically selected computational budget, while an adaptive inference system may dynamically allocate computation across independently trained, non-elastic models. What characterizes adaptive inference is therefore not a particular architectural design, but the ability to dynamically navigate the quality–cost trade-off. In this post, we primarily focus on making computational adaptivity *an intrinsic property of individual models.* [Figure 2](#fig-2) illustrates the interplay between these three concepts.

<div id="fig-2">
  <div class="only-light">
    {% include figure.liquid path="assets/img/2027-04-30-adaptive-inference/adaptive_inference_venn_light.svg" cache_bust=true avoid_scaling=true class="img-fluid" alt="Overlap between adaptive inference, model elasticity and conditional computation" %}
  </div>
  <div class="only-dark">
    {% include figure.liquid path="assets/img/2027-04-30-adaptive-inference/adaptive_inference_venn_dark.svg" cache_bust=true avoid_scaling=true class="img-fluid" alt="Overlap between adaptive inference, model elasticity and conditional computation" %}
  </div>
</div>

Figure 2: **Adaptivity, elasticity, and conditional computation.** The sets and their overlaps are connected to representative solutions for each region. <span class="venn-hint">Hover over or tap a label, region, or concept name to highlight it.</span>

<script>
  /* Figure 2: swap the static Venn SVGs for inline copies and add highlighting.
     If anything fails, the static images stay in place. */
  (function () {
    var SVGNS = "http://www.w3.org/2000/svg";
    var KEYS = ["C", "E", "A"];
    var CATEGORIES = { C: "conditional", E: "elasticity", A: "adaptive" };
    var FILLS = { C: "patch_2", E: "patch_3", A: "patch_4" };
    var uid = 0;
    var R, CIRCLES;

    function el(name, attrs, parent) {
      var n = document.createElementNS(SVGNS, name);
      for (var k in attrs) n.setAttribute(k, attrs[k]);
      if (parent) parent.appendChild(n);
      return n;
    }
    function byId(svg, id) { return svg.querySelector('[id="' + id + '"]'); }
    // Circle centres and radius, read from the fill paths so a re-export of the notebook needs no edits here.
    function readCircles(svg) {
      CIRCLES = {};
      KEYS.forEach(function (c) {
        var n = byId(svg, FILLS[c]).querySelector("path").getAttribute("d").match(/-?\d+(\.\d+)?/g).map(Number);
        var xs = n.filter(function (v, i) { return i % 2 === 0; }), ys = n.filter(function (v, i) { return i % 2 === 1; });
        var x0 = Math.min.apply(null, xs), x1 = Math.max.apply(null, xs);
        var y0 = Math.min.apply(null, ys), y1 = Math.max.apply(null, ys);
        CIRCLES[c] = [(x0 + x1) / 2, (y0 + y1) / 2];
        R = (x1 - x0) / 2;
      });
    }
    function regionAt(x, y) {
      return KEYS.filter(function (c) {
        var p = CIRCLES[c];
        return Math.hypot(x - p[0], y - p[1]) <= R;
      }).join("");
    }

    function enhance(svg) {
      var pfx = "venn" + uid++ + "-";
      var vb = svg.getAttribute("viewBox").split(/[\s,]+/).map(Number);
      readCircles(svg);
      svg.removeAttribute("width");
      svg.removeAttribute("height");
      svg.classList.add("venn-live");
      var defs = svg.querySelector("defs") || el("defs", {}, svg);
      var axes = byId(svg, "axes_1");
      var outlines = byId(svg, "patch_5");

      KEYS.forEach(function (c) {
        var cp = el("clipPath", { id: pfx + "clip-" + c }, defs);
        el("circle", { cx: CIRCLES[c][0], cy: CIRCLES[c][1], r: R }, cp);
      });
      function overlay(inside, color, key) {
        var outside = KEYS.filter(function (c) { return inside.indexOf(c) < 0; });
        var root = el("g", { class: "venn-overlay", "data-key": key });
        if (outside.length) {
          var m = el("mask", { id: pfx + "mask-" + key }, defs);
          el("rect", { x: vb[0], y: vb[1], width: vb[2], height: vb[3], fill: "white" }, m);
          outside.forEach(function (c) {
            el("circle", { cx: CIRCLES[c][0], cy: CIRCLES[c][1], r: R, fill: "black" }, m);
          });
          root.setAttribute("mask", "url(#" + pfx + "mask-" + key + ")");
        }
        var g = root;
        inside.slice(1).forEach(function (c) {
          g = el("g", { "clip-path": "url(#" + pfx + "clip-" + c + ")" }, g);
        });
        var c0 = CIRCLES[inside[0]];
        el("circle", { cx: c0[0], cy: c0[1], r: R, fill: color }, g);
        axes.insertBefore(root, outlines);
        return root;
      }

      // Each leader line, anchor dot and annotation box describes one set region.
      var items = {};
      for (var k = 1; k <= 7; k++) {
        var use = byId(svg, "PathCollection_" + k).querySelector("use");
        var region = regionAt(+use.getAttribute("x"), +use.getAttribute("y"));
        var box = byId(svg, "AnnotationBbox_" + k);
        var parts = [byId(svg, "line2d_" + k), byId(svg, "PathCollection_" + k), box];
        var color = box.querySelector("text").style.fill;
        items["r:" + region] = { region: region, parts: parts, focus: box, line: parts[0],
          overlay: overlay(region.split(""), color, "r" + region),
          label: Array.prototype.map.call(box.querySelectorAll("text"), function (t) { return t.textContent; }).join(", ") };
      }
      KEYS.forEach(function (c) {
        var parts = Array.prototype.slice.call(svg.querySelectorAll('g[id^="venn-category-' + CATEGORIES[c] + '-"]'));
        var color = byId(svg, FILLS[c]).querySelector("path").style.fill;
        items["c:" + c] = { circle: c, parts: parts, focus: parts[0],
          overlay: overlay([c], color, "c" + c), label: parts[0].textContent.trim() };
      });

      var current = null, pinned = null;
      function show(key) {
        if (key === current) return;
        current = key;
        svg.classList.toggle("is-active", !!key);
        var it = key && items[key];
        Object.keys(items).forEach(function (k2) {
          var other = items[k2], on;
          if (!it) on = false;
          else if (it.region) on = k2 === key || (other.circle && it.region.indexOf(other.circle) >= 0);
          else on = k2 === key || (other.region && other.region.indexOf(it.circle) >= 0);
          on = !!on;
          other.parts.forEach(function (p) { p.classList.toggle("on", on); });
          other.overlay.classList.toggle("on", k2 === key);
          if (other.line) other.line.classList.toggle("venn-line-strong", k2 === key);
        });
      }
      function rest() { show(pinned); }

      Object.keys(items).forEach(function (key) {
        var it = items[key];
        it.parts.forEach(function (p) {
          p.classList.add("venn-item", "venn-target");
          p.addEventListener("pointerenter", function () { show(key); });
        });
        it.focus.setAttribute("tabindex", "0");
        it.focus.setAttribute("role", "button");
        it.focus.setAttribute("aria-label", "Highlight " + it.label);
        it.focus.addEventListener("focus", function () { show(key); });
        it.focus.addEventListener("blur", rest);
        it.focus.addEventListener("keydown", function (ev) {
          if (ev.key === "Enter" || ev.key === " ") {
            ev.preventDefault();
            pinned = pinned === key ? null : key;
            current = undefined;
            show(pinned || key);
          }
        });
        it.parts.forEach(function (p) {
          p.addEventListener("click", function (ev) {
            ev.stopPropagation();
            pinned = pinned === key ? null : key;
            current = undefined;
            show(pinned || key);
          });
        });
      });

      function toSvg(ev) {
        var pt = svg.createSVGPoint();
        pt.x = ev.clientX; pt.y = ev.clientY;
        return pt.matrixTransform(svg.getScreenCTM().inverse());
      }
      svg.addEventListener("pointermove", function (ev) {
        if (ev.target.closest && ev.target.closest(".venn-target")) return;
        var p = toSvg(ev), r = regionAt(p.x, p.y);
        if (r) show("r:" + r); else rest();
      });
      svg.addEventListener("pointerleave", rest);
      svg.addEventListener("click", function (ev) {
        var p = toSvg(ev), r = regionAt(p.x, p.y);
        var key = r ? "r:" + r : null;
        pinned = pinned === key ? null : key;
        current = undefined;
        show(pinned);
      });
      svg.addEventListener("keydown", function (ev) {
        if (ev.key === "Escape") { pinned = null; document.activeElement.blur(); show(null); }
      });
    }

    function init() {
      var imgs = document.querySelectorAll('img[src*="adaptive_inference_venn_"]');
      Array.prototype.forEach.call(imgs, function (img) {
        fetch(img.src).then(function (r) { if (!r.ok) throw r; return r.text(); }).then(function (text) {
          var svg = new DOMParser().parseFromString(text, "image/svg+xml").documentElement;
          if (svg.tagName.toLowerCase() !== "svg") return;
          svg = document.importNode(svg, true);
          svg.setAttribute("role", "group");
          svg.setAttribute("aria-label", img.alt);
          enhance(svg);
          (img.closest("picture") || img).replaceWith(svg);
          var hint = document.querySelector(".venn-hint");
          if (hint) hint.classList.add("on");
        }).catch(function () { /* keep the static image */ });
      });
    }
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
    else init();
  })();
</script>

## 3. What enables adaptivity in models?

The ability to vary neural computation is shaped by three complementary factors: the network's architecture, how it learns, and the organization of its learned representations.

**Architectural inductive biases.** Modern neural architectures are built from composable computational primitives. Residual connections provide a highway through which information and gradients can propagate, while additive transformations allow individual computational contributions to be selectively omitted. Modularity decouples parameter capacity from active computation, whereas weight sharing and recurrence allow computation to extend without increasing the parameter count. Together, these architectural properties expose different dimensions along which computation can be varied.

**The distribution of learning signals.** Backpropagation assigns credit to computational components based on their contributions to the training objective. By changing where supervision is applied, which parameters participate in training, or how long computation continues, we can shape how knowledge and functionality are organized within a network. Intermediate supervision encourages predictive intermediate states, nested sampling encourages ordered representational capacity <d-cite key="devvrit2024matformer"></d-cite>, conditional routing encourages specialization, and variable-horizon training encourages reusable computational operations <d-cite key="geiping2025huginn"></d-cite>. Computational cost itself can also become part of the learning objective.

**The organization of learned computation.** Looking inside trained networks reveals progressively refined predictions <d-cite key="belrose2023tunedlens"></d-cite>, lower-dimensional representational structures whose complexity evolves across layers, and specialized yet overlapping computational mechanisms. Networks can even exhibit a form of *self-repair*, with downstream components partially compensating for missing computations <d-cite key="mcgrath2023hydra"></d-cite>. These properties help explain why alternative computational configurations can remain functional, even in networks not explicitly trained for adaptivity.

## 4. The many dimensions of adaptive computation

Adaptive inference can take many forms, ranging from selectively activating model parameters to dynamically allocating computation across representations and refinement steps. Broadly, structural capacity and information processing vary computation spatially within a single pass, iterative refinement extends it temporally across successive steps, and system-level choices span both. In what follows, we explore how these computational alternatives arise, how they can be exploited at inference, and what it takes to make models capable of operating adaptively.

### Structural capacity

An elastic model is many models in one. Inside its weights sit smaller subnetworks, obtained by varying the number of layers (depth), the number of active neurons or attention heads (width) <d-cite key="devvrit2024matformer"></d-cite>, or the rank of individual weight transformations <d-cite key="zaccone2026flexrank"></d-cite>. Mixture-of-Experts architectures offer another opportunity for adaptivity by varying not only which experts are activated, but also how many and by how much <d-cite key="tastan2026mose"></d-cite>.

At deployment, these dimensions expose a space of subnetworks that can be selected according to the input or computational budget. Widths and ranks need not be uniform across layers, further expanding this space. Parameter sharing enables knowledge sharing and avoids maintaining independent models for each configuration, although reducing the number of active parameters does not necessarily translate into proportional memory or latency savings.

A particularly important property is whether **computation, rather than just parameters, can be shared across configurations**. Early-exiting networks can progressively extend computation from intermediate layers, allowing decisions to be informed by partially computed representations <d-cite key="schuster2022calm,elhoushi2024layerskip"></d-cite>. Conversely, increasing the width or rank of a layer generally invalidates downstream activations, requiring recomputation. Progressive inference changes how a controller can navigate the available subnetworks, by selecting a configuration before execution or by progressively allocating capacity as needed. [Figure 3a](#fig-3a) shows depth, width, and expert count as structural choices.

<div id="fig-3a" class="adaptive-panels" role="group" aria-label="Structural capacity" style="grid-template-columns: 329fr 264fr 308fr;">
  <div class="adaptive-panel" style="--panel-w: 329px;">
    <div class="only-light">
      {% include figure.liquid path="assets/img/2027-04-30-adaptive-inference/depth_light_bg_light_animated.svg" cache_bust=true avoid_scaling=true class="img-fluid" alt="Structural capacity: depth" %}
    </div>
    <div class="only-dark">
      {% include figure.liquid path="assets/img/2027-04-30-adaptive-inference/depth_dark_bg_dark_animated.svg" cache_bust=true avoid_scaling=true class="img-fluid" alt="Structural capacity: depth" %}
    </div>
    <div class="adaptive-panel-name">Depth</div>
  </div>
  <div class="adaptive-panel" style="--panel-w: 264px;">
    <div class="only-light">
      {% include figure.liquid path="assets/img/2027-04-30-adaptive-inference/width_light_bg_light_animated.svg" cache_bust=true avoid_scaling=true class="img-fluid" alt="Structural capacity: width" %}
    </div>
    <div class="only-dark">
      {% include figure.liquid path="assets/img/2027-04-30-adaptive-inference/width_dark_bg_dark_animated.svg" cache_bust=true avoid_scaling=true class="img-fluid" alt="Structural capacity: width" %}
    </div>
    <div class="adaptive-panel-name">Width</div>
  </div>
  <div class="adaptive-panel" style="--panel-w: 308px;">
    <div class="only-light">
      {% include figure.liquid path="assets/img/2027-04-30-adaptive-inference/experts_light_bg_light_animated.svg" cache_bust=true avoid_scaling=true class="img-fluid" alt="Structural capacity: experts" %}
    </div>
    <div class="only-dark">
      {% include figure.liquid path="assets/img/2027-04-30-adaptive-inference/experts_dark_bg_dark_animated.svg" cache_bust=true avoid_scaling=true class="img-fluid" alt="Structural capacity: experts" %}
    </div>
    <div class="adaptive-panel-name">Experts</div>
  </div>
</div>

Figure 3a: **Structural capacity.** An elastic model exposes sub-networks by varying its depth, its width, or the number of active experts.

### Information processing

Rather than varying the network's capacity, we can vary how computation is distributed across representations. Token pruning and merging reduce the number of representations processed, token-level routing selectively allocates layer computation, and sparse attention restricts the interactions between tokens. Adaptivity here need not change the total computational budget. For instance, Mixture-of-Depths learns to redistribute a fixed layer-level budget across tokens, retaining predictable computational shapes <d-cite key="raposo2024mod"></d-cite>.

These approaches differ in the extent to which their decisions are reversible. Selectively accessing context, as in query-aware sparse attention, leaves unselected representations available for future queries. Conversely, pruning tokens, evicting KV-cache entries, or lossily compressing representations reduce the information explicitly available to subsequent computation. Such reductions can save memory but require anticipating the future utility of information, a particularly challenging problem in autoregressive generation <d-cite key="yuan2024kvbenchmark"></d-cite>.

Hybrid architectures introduce another degree of freedom by adapting the computational operators themselves. For instance, dynamically combining linear and softmax attention allows a model to decide which information to incorporate into a fixed-size recurrent state and which warrants explicit retention for future retrieval <d-cite key="deng2026natsl"></d-cite>. **Adaptivity thus extends from allocating computation across representations to determining how information is processed, stored, and retrieved.** [Figure 3b](#fig-3b) illustrates these information-processing choices.

<div id="fig-3b" class="adaptive-panels" role="group" aria-label="Information processing" style="grid-template-columns: 311fr 279fr 316fr;">
  <div class="adaptive-panel" style="--panel-w: 311px;">
    <div class="only-light">
      {% include figure.liquid path="assets/img/2027-04-30-adaptive-inference/context_light_bg_light_animated.svg" cache_bust=true avoid_scaling=true class="img-fluid" alt="Information processing: context" %}
    </div>
    <div class="only-dark">
      {% include figure.liquid path="assets/img/2027-04-30-adaptive-inference/context_dark_bg_dark_animated.svg" cache_bust=true avoid_scaling=true class="img-fluid" alt="Information processing: context" %}
    </div>
    <div class="adaptive-panel-name">Context</div>
  </div>
  <div class="adaptive-panel" style="--panel-w: 279px;">
    <div class="only-light">
      {% include figure.liquid path="assets/img/2027-04-30-adaptive-inference/attention_light_bg_light_animated.svg" cache_bust=true avoid_scaling=true class="img-fluid" alt="Information processing: attention" %}
    </div>
    <div class="only-dark">
      {% include figure.liquid path="assets/img/2027-04-30-adaptive-inference/attention_dark_bg_dark_animated.svg" cache_bust=true avoid_scaling=true class="img-fluid" alt="Information processing: attention" %}
    </div>
    <div class="adaptive-panel-name">Attention</div>
  </div>
  <div class="adaptive-panel" style="--panel-w: 316px;">
    <div class="only-light">
      {% include figure.liquid path="assets/img/2027-04-30-adaptive-inference/operators_light_bg_light_animated.svg" cache_bust=true avoid_scaling=true class="img-fluid" alt="Information processing: operators" %}
    </div>
    <div class="only-dark">
      {% include figure.liquid path="assets/img/2027-04-30-adaptive-inference/operators_dark_bg_dark_animated.svg" cache_bust=true avoid_scaling=true class="img-fluid" alt="Information processing: operators" %}
    </div>
    <div class="adaptive-panel-name">Operators</div>
  </div>
</div>

Figure 3b: **Information processing.** Computation is redistributed across representations by selectively accessing context, sparsifying attention, or choosing the operator.

### Iterative refinement

Instead of varying the computation performed within a single pass, models can expend additional computation through successive transformations of their representations or predictions, without increasing their parameter count.

**Looped Transformers** decouple computational depth from parameter depth by repeatedly applying a shared block to refine latent representations <d-cite key="geiping2025huginn"></d-cite>. The number of iterations can be selected upfront or determined dynamically through learned halting mechanisms or through the evolution of intermediate representations. Additional iterations require no additional model weights, trading parameter footprint for sequential computation.

**Explicit reasoning** extends computation through an explicit scratchpad, allowing models to decompose problems, explore alternatives, backtrack, and verify intermediate solutions. Difficulty-aware allocation of test-time compute can be substantially more efficient than uniform allocation <d-cite key="snell2025scaling"></d-cite>. Reasoning effort can be externally controlled by enforcing token budgets during generation <d-cite key="aggarwal2025l1"></d-cite> or intrinsically regulated by the model itself. These mechanisms are complementary. A system can impose a budget while allowing the model to decide how to spend it.

**Latent vs. explicit reasoning.** While explicit reasoning propagates information through generated tokens, latent reasoning operates directly in the model's representation space, through looping, autoregressive propagation of continuous representations, or internalization of explicit reasoning traces <d-cite key="geiping2025huginn,hao2025coconut"></d-cite>. Explicit reasoning offers greater observability, while latent reasoning bypasses the discrete vocabulary bottleneck, potentially enabling richer representations and more efficient computation. Importantly, the two can coexist through combined discrete and continuous feedback. This introduces another dimension of adaptivity: deciding not only how much to reason, but also in which representation space.

**Denoising** in diffusion models similarly exploits intermediate representations to control the degree of refinement during generation. Beyond choosing when to stop, adapting the denoising schedule can alter the refinement trajectory itself.

What distinguishes iterative approaches is the opportunity to condition future computation on the progress made so far. However, additional computation does not necessarily improve predictions monotonically, and convergence does not imply correctness. [Figure 3c](#fig-3c) illustrates three forms of iterative refinement.

<div id="fig-3c" class="adaptive-panels" role="group" aria-label="Iterative refinement" style="grid-template-columns: 329fr 303fr 286fr;">
  <div class="adaptive-panel" style="--panel-w: 329px;">
    <div class="only-light">
      {% include figure.liquid path="assets/img/2027-04-30-adaptive-inference/looping_light_bg_light_animated.svg" cache_bust=true avoid_scaling=true class="img-fluid" alt="Iterative refinement: looping" %}
    </div>
    <div class="only-dark">
      {% include figure.liquid path="assets/img/2027-04-30-adaptive-inference/looping_dark_bg_dark_animated.svg" cache_bust=true avoid_scaling=true class="img-fluid" alt="Iterative refinement: looping" %}
    </div>
    <div class="adaptive-panel-name">Looping</div>
  </div>
  <div class="adaptive-panel" style="--panel-w: 303px;">
    <div class="only-light">
      {% include figure.liquid path="assets/img/2027-04-30-adaptive-inference/reasoning_light_bg_light_animated.svg" cache_bust=true avoid_scaling=true class="img-fluid" alt="Iterative refinement: reasoning" %}
    </div>
    <div class="only-dark">
      {% include figure.liquid path="assets/img/2027-04-30-adaptive-inference/reasoning_dark_bg_dark_animated.svg" cache_bust=true avoid_scaling=true class="img-fluid" alt="Iterative refinement: reasoning" %}
    </div>
    <div class="adaptive-panel-name">Reasoning</div>
  </div>
  <div class="adaptive-panel" style="--panel-w: 286px;">
    <div class="only-light">
      {% include figure.liquid path="assets/img/2027-04-30-adaptive-inference/denoising_light_bg_light_animated.svg" cache_bust=true avoid_scaling=true class="img-fluid" alt="Iterative refinement: denoising" %}
    </div>
    <div class="only-dark">
      {% include figure.liquid path="assets/img/2027-04-30-adaptive-inference/denoising_dark_bg_dark_animated.svg" cache_bust=true avoid_scaling=true class="img-fluid" alt="Iterative refinement: denoising" %}
    </div>
    <div class="adaptive-panel-name">Denoising</div>
  </div>
</div>

Figure 3c: **Iterative refinement.** Looped blocks, explicit reasoning, and denoising extend computation across successive steps.

### System-level adaptivity

Adaptivity can also operate on numerical representations or across multiple models. Adaptive quantization adjusts the bit-width of weights, activations, or KV-cache entries at runtime from a single stored model <d-cite key="nair2025matquant"></d-cite>. Across separate models, model routing assigns each request upfront to an appropriately sized model <d-cite key="ong2025routellm"></d-cite>, whereas model cascades invoke them sequentially, escalating only when a cheaper model falls short.

Together, these strategies show that adaptivity need not live inside a model's architecture, though they shift the burden onto the deployment stack. Multi-model methods trade architectural elasticity for additional memory and higher escalation latency, while adaptive precision relies on hardware and kernel support to translate lower bit-widths into real speedups. Although our focus remains on single-model adaptivity, these system-level levers serve as practical complements and strong baselines. [Figure 3d](#fig-3d) shows precision, routing, and cascades.

<div id="fig-3d" class="adaptive-panels" role="group" aria-label="System-level adaptivity" style="grid-template-columns: 241fr 316fr 313fr;">
  <div class="adaptive-panel" style="--panel-w: 241px;">
    <div class="only-light">
      {% include figure.liquid path="assets/img/2027-04-30-adaptive-inference/precision_light_bg_light_animated.svg" cache_bust=true avoid_scaling=true class="img-fluid" alt="System-level adaptivity: precision" %}
    </div>
    <div class="only-dark">
      {% include figure.liquid path="assets/img/2027-04-30-adaptive-inference/precision_dark_bg_dark_animated.svg" cache_bust=true avoid_scaling=true class="img-fluid" alt="System-level adaptivity: precision" %}
    </div>
    <div class="adaptive-panel-name">Precision</div>
  </div>
  <div class="adaptive-panel" style="--panel-w: 316px;">
    <div class="only-light">
      {% include figure.liquid path="assets/img/2027-04-30-adaptive-inference/routing_light_bg_light_animated.svg" cache_bust=true avoid_scaling=true class="img-fluid" alt="System-level adaptivity: routing" %}
    </div>
    <div class="only-dark">
      {% include figure.liquid path="assets/img/2027-04-30-adaptive-inference/routing_dark_bg_dark_animated.svg" cache_bust=true avoid_scaling=true class="img-fluid" alt="System-level adaptivity: routing" %}
    </div>
    <div class="adaptive-panel-name">Routing</div>
  </div>
  <div class="adaptive-panel" style="--panel-w: 313px;">
    <div class="only-light">
      {% include figure.liquid path="assets/img/2027-04-30-adaptive-inference/cascades_light_bg_light_animated.svg" cache_bust=true avoid_scaling=true class="img-fluid" alt="System-level adaptivity: cascades" %}
    </div>
    <div class="only-dark">
      {% include figure.liquid path="assets/img/2027-04-30-adaptive-inference/cascades_dark_bg_dark_animated.svg" cache_bust=true avoid_scaling=true class="img-fluid" alt="System-level adaptivity: cascades" %}
    </div>
    <div class="adaptive-panel-name">Cascades</div>
  </div>
</div>

Figure 3d: **System-level adaptivity.** Adaptive precision, model routing, and model cascades adapt computation outside a single model's architecture.

### Training for adaptive inference

Making computational alternatives available does not guarantee that a model can use them effectively. A network trained at full capacity may perform poorly when truncated, a recurrent model trained at a fixed depth may produce unusable intermediate states, and a reasoning model optimized solely for correctness may expend unnecessarily large amounts of computation. Adaptivity must therefore be deliberately cultivated during training.

**Learning across computational budgets.** Intermediate supervision, nested subnetwork sampling, distillation, and variable-depth training encourage models to remain competent across configurations <d-cite key="geiping2025huginn,devvrit2024matformer,elhoushi2024layerskip"></d-cite>. However, shared parameters introduce competing objectives or *interference*, as improving smaller configurations may compromise larger ones. Elasticity can be introduced during pretraining or, depending on the dimension, retrofitted through architectural conversion, decomposition, and continued (pre-)training.

**Composing dynamic trajectories.** Even when individual configurations perform well, dynamically composing them at inference creates distribution shifts: autoregressive tokens attend to mixed-budget histories, iterative steps build on imperfect states, and context compression can discard information needed later. Training with adaptive execution policies helps models handle these cross-step dependencies rather than assuming uniform capacity across steps.

**Learning to spend computation.** Beyond making computational alternatives viable, models can be trained to allocate computation effectively. Budget conditioning and compute-aware reinforcement learning offer examples of this for explicit reasoning <d-cite key="aggarwal2025l1"></d-cite>. Yet assigning credit to intermediate computational decisions remains challenging, particularly when intermediate computation remains unverbalized, as in latent loops or subnetwork slicing.

Ultimately, training for adaptive inference involves learning both the **computational alternatives** and **how to navigate them**. The latter brings us to the question of who decides how much computation is enough.

## 5. Who decides how much computation is enough?

Having the flexibility to vary computation does not by itself make inference adaptive. What makes it adaptive is the mechanism that navigates this flexibility at runtime, the *controller*. Whether selecting a subnetwork, deciding how many latent iterations to perform, or determining the length of a reasoning scratchpad, the controller governs how computational resources are allocated <d-cite key="russell1991metareasoning"></d-cite>. Yet, the controller often receives less attention in isolation than the architecture it steers.

**Allocating computation.** A controller can adapt to the available resources, the input, or both. It may decide upfront which computational path or budget to use or make decisions incrementally as computation unfolds. Progressive inference is particularly attractive in this regard, as computation builds upon previous results, which also provide feedback for subsequent decisions. Importantly, the controller need not estimate how difficult an input is, e.g., ahead of time, but rather *how much it stands to benefit from additional computation* <d-cite key="damani2025howhard"></d-cite>, i.e., progressively. A challenging problem may benefit from extended reasoning, whereas an unsolvable one may simply exhaust its budget without making progress. Equally important is the granularity of control. Effectively, computation can be allocated per request, layer, token, recurrent iteration, or semantic unit within a reasoning trace. Not every part of a computational trajectory warrants the same effort. Finer-grained control creates more opportunities for efficient allocation, but comes at the expense of decision-making overhead and execution heterogeneity.

**Designing and learning the controller.** Controllers range from auxiliary policy networks and gating mechanisms to heuristics operating on signals already available within the network. Control can also be implicit in the model's generative policy, as in reasoning models that learn to regulate their own scratchpad length <d-cite key="aggarwal2025l1"></d-cite>. Controllers may be trained jointly with the underlying model, learned post-hoc through supervised or reinforcement learning, or require no additional training. The controller and the model are interdependent. The former determines which computational paths are exercised, while the quality of these paths informs subsequent allocation decisions. Interestingly, learning useful computational trajectories independently of the halting policy can sometimes be preferable to joint optimization <d-cite key="popescu2026halting"></d-cite>.

**Evaluating the controller.** Evaluating the allocation policy is as important as evaluating the computational alternatives themselves. Two reference points help, which we visualize below in [Figure 4](#fig-4): the best input-independent allocation, optimized across the workload, and a hindsight oracle, optimized for each input with knowledge of the outcomes. At matched average cost, the gap above the input-independent baseline measures the realized adaptive gain, while the gap below the oracle reveals the remaining, potentially unattainable, headroom. Importantly, this oracle should not assume that maximum computation yields maximum quality, as extra computation can actively degrade answers through *overthinking*. This raises a broader research question on whether we should prioritize improving the computational alternatives or better navigating their search space.

<div id="fig-4" class="figure-narrow">
  <div class="only-light">
    {% include figure.liquid path="assets/img/2027-04-30-adaptive-inference/controller_evaluation_A_default.svg" cache_bust=true avoid_scaling=true class="img-fluid" alt="Controller performance relative to input-independent allocation and a hindsight oracle" %}
  </div>
  <div class="only-dark">
    {% include figure.liquid path="assets/img/2027-04-30-adaptive-inference/controller_evaluation_A_default_dark.svg" cache_bust=true avoid_scaling=true class="img-fluid" alt="Controller performance relative to input-independent allocation and a hindsight oracle" %}
  </div>
</div>

Figure 4: **How much of the adaptive potential does the controller realize?** At a matched computational budget, the best input-independent allocation provides a reference baseline, while a hindsight oracle reveals the potential gains from input-dependent allocation. <span class="ctrl-hint">Hover over or tap a gap or its label to highlight it.</span>

<script>
  /* Figure 4: swap the static plots for inline copies and highlight the two
     gaps (as bands between the curves). If anything fails, the images stay. */
  (function () {
    var uid = 0;

    function points(path) {
      var n = path.getAttribute("d").match(/-?[\d.]+/g).map(Number), out = [];
      for (var i = 0; i + 1 < n.length; i += 2) out.push([n[i], n[i + 1]]);
      return out;
    }
    function yAt(pts, x) {
      for (var i = 1; i < pts.length; i++) {
        if (pts[i][0] >= x) {
          var a = pts[i - 1], b = pts[i], t = (x - a[0]) / ((b[0] - a[0]) || 1);
          return a[1] + t * (b[1] - a[1]);
        }
      }
      return null;
    }

    function enhance(svg) {
      var pfx = "ctrl" + uid++ + "-";
      var q = function (id) { return svg.querySelector('[id="' + id + '"]'); };
      svg.removeAttribute("width");
      svg.removeAttribute("height");
      svg.classList.add("ctrl-live");
      // Both theme copies are inlined: keep their arrowhead ids distinct.
      ["leader-gap", "leader-gain"].forEach(function (id) {
        var m = q(id + "-head");
        m.setAttribute("id", pfx + id + "-head");
        q(id).querySelector("path").setAttribute("marker-end", "url(#" + pfx + id + "-head)");
      });

      var grey = points(q("line2d_2").querySelector("path"));
      var blue = points(q("line2d_3").querySelector("path"));
      var green = points(q("line2d_4").querySelector("path"));
      // The faint bands are part of the SVG; hover strengthens one and hides the other.
      var items = {
        gap: { label: q("text_5"), parts: ["text_5", "leader-gap", "patch_6", "line2d_7", "line2d_8"].map(q),
               strong: [q("patch_6"), q("leader-gap")], band: q("band-gap") },
        gain: { label: q("text_4"), parts: ["text_4", "leader-gain", "patch_5", "line2d_5", "line2d_6"].map(q),
                strong: [q("patch_5"), q("leader-gain")], band: q("band-gain") }
      };
      Object.keys(items).forEach(function (k) {
        items[k].parts.forEach(function (p) { p.classList.add("ctrl-part"); });
      });

      var current = null, pinned = null;
      function show(key) {
        if (key === current) return;
        current = key;
        svg.classList.toggle("is-active", !!key);
        Object.keys(items).forEach(function (k) {
          var on = k === key;
          items[k].band.classList.toggle("on", on);
          items[k].parts.forEach(function (p) { p.classList.toggle("on", on); });
          items[k].strong.forEach(function (p) { p.classList.toggle("ctrl-strong", on); });
        });
      }
      function rest() { show(pinned); }
      function toSvg(ev) {
        var pt = svg.createSVGPoint();
        pt.x = ev.clientX; pt.y = ev.clientY;
        return pt.matrixTransform(svg.getScreenCTM().inverse());
      }
      function bandAt(ev) {
        var p = toSvg(ev), g = yAt(green, p.x), b = yAt(blue, p.x), r = yAt(grey, p.x);
        if (g === null || b === null || r === null) return null;
        if (p.y >= g && p.y < b) return "gap";
        if (p.y >= b && p.y <= r) return "gain";
        return null;
      }

      Object.keys(items).forEach(function (key) {
        var it = items[key], name = it.label.textContent.replace(/\s+/g, " ").trim();
        [it.label, it.parts[1]].forEach(function (el) {
          el.classList.add("ctrl-target");
          el.addEventListener("pointerenter", function () { show(key); });
          el.addEventListener("click", function (ev) {
            ev.stopPropagation();
            pinned = pinned === key ? null : key;
            current = undefined;
            show(pinned || key);
          });
        });
        it.label.setAttribute("tabindex", "0");
        it.label.setAttribute("role", "button");
        it.label.setAttribute("aria-label", "Highlight " + name);
        it.label.addEventListener("focus", function () { show(key); });
        it.label.addEventListener("blur", rest);
      });
      svg.addEventListener("pointermove", function (ev) {
        if (ev.target.closest && ev.target.closest(".ctrl-target")) return;
        var k = bandAt(ev);
        if (k) show(k); else rest();
      });
      svg.addEventListener("pointerleave", rest);
      svg.addEventListener("click", function (ev) {
        var k = bandAt(ev);
        pinned = pinned === k ? null : k;
        current = undefined;
        show(pinned);
      });
      svg.addEventListener("keydown", function (ev) {
        if (ev.key === "Escape") { pinned = null; document.activeElement.blur(); show(null); }
      });
    }

    function init() {
      var imgs = document.querySelectorAll('img[src*="controller_evaluation_A_default"]');
      Array.prototype.forEach.call(imgs, function (img) {
        fetch(img.src).then(function (r) { if (!r.ok) throw r; return r.text(); }).then(function (text) {
          var svg = new DOMParser().parseFromString(text, "image/svg+xml").documentElement;
          if (svg.tagName.toLowerCase() !== "svg") return;
          svg = document.importNode(svg, true);
          svg.setAttribute("role", "group");
          svg.setAttribute("aria-label", img.alt);
          enhance(svg);
          (img.closest("picture") || img).replaceWith(svg);
          var hint = document.querySelector(".ctrl-hint");
          if (hint) hint.classList.add("on");
        }).catch(function () { /* keep the static image */ });
      });
    }
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
    else init();
  })();
</script>

## 6. Choosing the right form of adaptivity

<div id="fig-5">
  <div class="only-light">
    {% include figure.liquid path="assets/img/2027-04-30-adaptive-inference/compute_response_curves_animated.svg" cache_bust=true avoid_scaling=true class="img-fluid" alt="Outcome quality versus computational budget for different inputs" %}
  </div>
  <div class="only-dark">
    {% include figure.liquid path="assets/img/2027-04-30-adaptive-inference/compute_response_curves_animated_dark.svg" cache_bust=true avoid_scaling=true class="img-fluid" alt="Outcome quality versus computational budget for different inputs" %}
  </div>
</div>

Figure 5: **Different inputs respond differently to additional computation.** While some inputs benefit from extended computation, others saturate early, remain beyond the model's capabilities, or even deteriorate with additional effort. Colored points and vertical guides mark illustrative stopping budgets: at diminishing returns for rapid saturation, later for continued gains, at peak quality before overthinking, and early when improvement is limited. The best budget depends on the quality–cost trade-off.

The most promising form of adaptivity is not necessarily the one that removes the most computation, but the one that best exploits differences in how inputs respond to computation. Understanding these differences can help us narrow down the design space before committing to a particular mechanism.

**Difficulty does not imply computational demand.** As illustrated in [Figure 5](#fig-5), some inputs are solved with little computation, others benefit from additional processing, and others remain beyond the model's capabilities. Additional computation can even deteriorate an initially correct solution <d-cite key="gema2025inverse"></d-cite>. Importantly, these trajectories depend on both the model and the form of computation being scaled. Even within reasoning, different inputs benefit from different strategies for spending the same budget <d-cite key="snell2025scaling"></d-cite>. Characterizing these responses, rather than difficulty alone, provides a more informative starting point for adaptivity.

**How much versus which computation.** Computational requirements may differ not only in magnitude but also in nature. Some inputs may require more transformations or greater representational capacity, motivating elasticity in depth, width, or rank. Others may benefit from different computational pathways altogether. Mixture-of-Depths <d-cite key="raposo2024mod"></d-cite>, for instance, redistributes a fixed computational budget across token positions, while Mixture of Slimmable Experts <d-cite key="tastan2026mose"></d-cite> exposes both expert selection and expert capacity as degrees of freedom. When resource budgets are predictable or tightly constrained, adapting the allocation of computation rather than its total amount can be particularly attractive.

**Trading computation across dimensions.** Spatial and temporal computation can compensate for one another. A smaller model given more opportunities to reason can outperform a larger one under comparable computational budgets <d-cite key="snell2025scaling"></d-cite>. Conversely, reducing numerical precision can increase the number of reasoning tokens generated, offsetting the original savings <d-cite key="lian2026quantinflates"></d-cite>. Such interactions motivate exploring whether computation removed along one dimension can be compensated for along another and whether particular combinations offer more favorable quality–cost trade-offs than adapting either dimension in isolation.

**Deciding under uncertainty.** The computation an input requires may be difficult to estimate before processing it. Progressive mechanisms, such as early exit, recurrent depth, and iterative reasoning, allow allocation decisions to be deferred until more information becomes available <d-cite key="geiping2025huginn,schuster2022calm"></d-cite>. Their attractiveness depends on whether intermediate states provide reliable evidence of progress and whether computation can be extended without substantial recomputation. When computational demand is readily predictable, upfront configuration selection may instead offer a simpler and more hardware-friendly alternative.

These observations help identify where to look for adaptivity, while practical constraints, model accessibility, training budgets, hardware bottlenecks, and serving workloads further narrow down the alternatives ([Figure 6](#fig-6)). Ultimately, the choice need not be between spatial and temporal adaptivity, but between different ways of investing computation throughout inference.

<div id="fig-6" class="l-page adaptive-flowchart" role="figure" aria-label="Flowchart for choosing adaptive inference mechanisms">
  <ol class="flow-steps">
    <li class="flow-step">
      <div class="flow-step-title">Understand the opportunity</div>
      <div class="flow-cards">
        <div class="flow-card">
          <div class="flow-card-title">What varies across requests?</div>
          <ul class="flow-card-items"><li>Input characteristics</li><li>Quality requirements</li><li>Resource availability</li></ul>
        </div>
        <div class="flow-card">
          <div class="flow-card-title">Where does additional computation make a difference?</div>
        </div>
      </div>
    </li>
    <li class="flow-step">
      <div class="flow-step-title">Identify candidate mechanisms</div>
      <div class="flow-cards">
        <div class="flow-card flow-accent" style="--accent-light: #009e73; --accent-dark: #54d7ae;">
          <div class="flow-card-title">Representational capacity</div>
          <ul class="flow-card-items"><li>Adaptive depth</li><li>Adaptive width</li><li>Adaptive rank</li><li>Adaptive precision</li></ul>
        </div>
        <div class="flow-card flow-accent" style="--accent-light: #0072b2; --accent-dark: #73bdf3;">
          <div class="flow-card-title">Information processing</div>
          <ul class="flow-card-items"><li>Token pruning and merging</li><li>Adaptive attention</li><li>Input resolution</li></ul>
        </div>
        <div class="flow-card flow-accent" style="--accent-light: #cc6677; --accent-dark: #f294a5;">
          <div class="flow-card-title">Capability selection</div>
          <ul class="flow-card-items"><li>Expert selection</li><li>Model routing</li><li>Cascades</li></ul>
        </div>
        <div class="flow-card flow-accent" style="--accent-light: #d58b00; --accent-dark: #f4b85a;">
          <div class="flow-card-title">Iterative refinement</div>
          <ul class="flow-card-items"><li>Looped transformers</li><li>Explicit reasoning</li><li>Search</li><li>Adaptive denoising</li></ul>
        </div>
      </div>
    </li>
    <li class="flow-step">
      <div class="flow-step-title">Refine the candidate mechanisms</div>
      <div class="flow-cards">
        <div class="flow-card">
          <div class="flow-card-title">Can computation be traded across dimensions?</div>
          <div class="flow-card-detail">Independent vs. joint adaptation</div>
        </div>
        <div class="flow-card">
          <div class="flow-card-title">Does the total budget need to vary?</div>
          <div class="flow-card-detail">Fixed-budget redistribution vs. variable effort</div>
        </div>
        <div class="flow-card">
          <div class="flow-card-title">When does reliable evidence become available?</div>
          <div class="flow-card-detail">Upfront selection vs. progressive decisions</div>
        </div>
        <div class="flow-card">
          <div class="flow-card-title">Can incorrect decisions be revised cheaply?</div>
          <div class="flow-card-detail">Computation reuse vs. recomputation</div>
        </div>
      </div>
    </li>
    <li class="flow-step">
      <div class="flow-step-title">Filter by practical feasibility</div>
      <div class="flow-cards">
        <div class="flow-card">
          <div class="flow-card-title">Model accessibility</div>
          <div class="flow-card-detail">API access, frozen weights, post-training, pretraining</div>
        </div>
        <div class="flow-card">
          <div class="flow-card-title">Resource bottlenecks</div>
          <div class="flow-card-detail">Memory, bandwidth, compute, sequential latency</div>
        </div>
        <div class="flow-card">
          <div class="flow-card-title">Serving characteristics</div>
          <div class="flow-card-detail">Batching, concurrency, granularity, runtime support</div>
        </div>
        <div class="flow-card">
          <div class="flow-card-title">Operating requirements</div>
          <div class="flow-card-detail">Quality guarantees, latency budgets, robustness</div>
        </div>
      </div>
    </li>
    <li class="flow-step">
      <div class="flow-step-title">Shortlist</div>
      <div class="flow-cards flow-cards-single">
        <div class="flow-card flow-card-final">
          <div class="flow-card-title">Promising mechanisms and combinations</div>
          <div class="flow-card-detail">Shortlist, prototype and evaluate</div>
        </div>
      </div>
    </li>
  </ol>
</div>

Figure 6: **Navigating the adaptive inference design space.** Identifying where additional computation is valuable, which mechanisms can exploit this opportunity, and whether their benefits survive practical deployment constraints.

## 7. When adaptivity fails: Lessons and open challenges

While adaptivity may be a natural extension of intelligence, several practical failure modes still hinder its deployment in the wild, and those same bottlenecks mark the open challenges with the greatest room for improvement. Broadly speaking, we split them into system and deployment dimensions, and downstream performance and alignment.

### Efficiency and deployment dimensions

**Computational heterogeneity and batching.** Input-dependent computation conflicts with the regularity required for efficient batching. Early exits and looped transformers introduce variable execution depths, while slimmable architectures and adaptive quantization <d-cite key="nair2025matquant"></d-cite> introduce heterogeneous matrix dimensions and numerical precisions. Accommodating these differences through padding or batch partitioning can negate computational savings. While on-device inference typically operates at batch size one and is largely unaffected by batching constraints, datacenter deployments may require either restricting adaptivity, as in SkipDecode <d-cite key="delcorro2023skipdecode"></d-cite>, or redesigning scheduling mechanisms, as in Continuous Depth Batching <d-cite key="schwethelm2026cdb"></d-cite>. The optimal granularity of adaptivity is therefore deployment-dependent, differing between edge and datacenter deployment.

**Per-token routing and KV-cache prefilling.** Token-level adaptivity introduces dependencies between successive routing decisions. When a token exits early or activates a smaller subnetwork, parts of its KV cache may remain unpopulated, preventing subsequent tokens from seamlessly expanding their computational footprint ([Figure 7](#fig-7)). Existing approaches address this by approximating missing representations <d-cite key="schuster2022calm"></d-cite>, enforcing monotonically decreasing exit depths <d-cite key="delcorro2023skipdecode"></d-cite>, or deferring computation and populating missing cache entries when needed. These approaches trade off representation fidelity, routing flexibility, and recomputation overhead. In particular, expanding computation after a prolonged period of reduced computation can introduce latency spikes, making the realized savings dependent not only on the average computational footprint but also on the sequence of routing decisions.

<div id="fig-7">
  <div class="only-light">
    {% include figure.liquid path="assets/img/2027-04-30-adaptive-inference/ragged_batching_kv_cache_light.svg" cache_bust=true avoid_scaling=true class="img-fluid" alt="Ragged batches and backfilling missing KV-cache entries under per-token routing" %}
  </div>
  <div class="only-dark">
    {% include figure.liquid path="assets/img/2027-04-30-adaptive-inference/ragged_batching_kv_cache_dark.svg" cache_bust=true avoid_scaling=true class="img-fluid" alt="Ragged batches and backfilling missing KV-cache entries under per-token routing" %}
  </div>
</div>

Figure 7: **When computational savings introduce systems overheads.** Batching and KV-cache irregularity of shapes under adaptivity.

**Compilation and CUDA Graphs.** Graph compilation optimizes computational graphs for hardware execution, while mechanisms such as CUDA Graphs reduce runtime scheduling overhead. Both benefit from predictable execution patterns, which adaptive inference disrupts through variable computational paths and tensor dimensions. Adaptivity can be accommodated by precompiling computational configurations, expressing dynamic control flow within compiled graphs, or restricting data-dependent routing to statically shaped operators <d-cite key="raposo2024mod"></d-cite>. These approaches trade computational flexibility against graph proliferation, dispatch overhead, and potentially redundant computation. Consequently, the most expressive form of adaptivity is not necessarily the most efficient: computational alternatives must be designed around the granularity at which hardware can execute them efficiently.

**Composability with speculative decoding.** Speculative decoding accelerates autoregressive generation by having a cheaper *drafter* propose multiple tokens sequentially, which the *target* model verifies in parallel, correcting the first rejected token while preserving its output distribution. Adaptive architectures naturally lend themselves to *self-speculative decoding*: a cheaper subnetwork can act as the drafter, while a larger one verifies its predictions, potentially sharing weights, intermediate representations, and KV-cache entries <d-cite key="elhoushi2024layerskip"></d-cite>.<br>
When the target itself is adaptive, the drafter must approximate a family of output distributions to maintain high acceptance rates, while parallel verification must reproduce the target's sequential adaptive behavior to preserve its distribution. Reducing the target's computational footprint also narrows the cost asymmetry between drafting and verification. Speculation and adaptivity must therefore be co-designed, rather than assuming that their individual speedups compose.

**Workload-dependent performance.** Adaptive inference introduces an additional dimension of workload variability. Even for requests with identical sequence lengths, computational cost may differ depending on their semantic content and the computational trajectories they induce. Furthermore, even identical average FLOP counts can translate into different speedups depending on how computational demand is distributed across tokens and requests. For example, in batched serving, co-located requests can alter the boundedness of the workload, even with the same FLOPs <d-cite key="schwethelm2026cdb"></d-cite>. This calls for a departure from conventional evaluation practices. Beyond quality–FLOPs trade-offs, practitioners should evaluate **controller generalization** across in- and out-of-distribution inputs, **computational demand distributions** rather than just averages, and **realized performance** under representative serving workloads.

### Downstream performance and alignment

**Error accumulation and recovery.** Adapting to computational constraints might lead to approximate computation, whether through quantization, pruning, reduced rank, or early exiting, introducing perturbations that can propagate and amplify across network layers, recurrent iterations, and autoregressive generation steps. Adaptive inference introduces an additional degree of freedom: the ability to control where and when these approximations occur. However, expanding computational capacity later does not necessarily recover information lost during earlier computation. Individually well-performing subnetworks may therefore yield suboptimal results when dynamically composed. An interesting direction is to explicitly train models to recover from imperfect intermediate representations. This motivates moving beyond optimizing individual computational configurations towards optimizing the robustness of entire computational trajectories.

**Overthinking and non-monotonic compute scaling.** Additional computation is not merely potentially wasteful; it can also be harmful. In practice, extending test-time budgets can exhibit inverse scaling, actively degrading accuracy by amplifying distractors or spurious framing <d-cite key="gema2025inverse"></d-cite>. In recurrent models, extra iterations likewise do not guarantee improvement, since residual convergence alone does not imply correctness. Maximum computation is therefore not necessarily a safe fallback for the controller.

**Alignment robustness and interpretability.** Aligning a supernetwork does not necessarily guarantee alignment across its constituent subnetworks, as evidenced by LLM compression <d-cite key="xu2024beyondperplexity"></d-cite>. Dynamically composing subnetworks may further expose computational trajectories unseen during post-training. Similarly, mechanistic explanations derived under one computational configuration may not generalize to others. This motivates studying alignment and interpretability across computational budgets and trajectories, rather than solely at the maximum computational footprint.

## 8. Towards truly adaptive intelligence

Despite the breadth of approaches discussed in this post, we have largely explored adaptivity one computational dimension at a time. Yet there is no fundamental reason why these decisions should be made independently. Should a model think longer using a smaller subnetwork or perform fewer iterations at full capacity? Different tasks may favor fundamentally different allocations of the same computational budget.

This also changes what we expect from training. Rather than training a collection of competent subnetworks within a supernetwork, we may need to train models to navigate their computational space, i.e. to recognize when more computation is needed, recover from earlier approximations, and preserve alignment as their computational footprint changes. Understanding how their internal mechanisms evolve across these configurations could be instrumental in achieving this.

At the same time, the best computational decision for a model is not necessarily the best one for the system executing it. A model unaware of batching, memory constraints, or resource contention may make decisions that are theoretically efficient but practically counterproductive. This calls for closer co-design between model architectures, computational controllers and inference runtimes, as well as evaluation practices that reflect their interactions under realistic workloads.

Multimodal models further expand this computational space. A model could inspect an image at progressively higher resolutions, selectively revisit parts of a video, or allocate additional reasoning effort to ambiguous sensory information. Adaptivity could become a mechanism for deciding not only how much computation to perform, but also what information deserves further processing.

Perhaps the next frontier of adaptive inference is not discovering another dimension along which models can scale their computation, but learning how to orchestrate the dimensions we already have ([Figure 8](#fig-8)).

<div id="fig-8">
  <div class="only-light">
    {% include figure.liquid path="assets/img/2027-04-30-adaptive-inference/spatial-temporal-animated.svg" cache_bust=true avoid_scaling=true class="img-fluid" alt="Fixed, spatial, temporal and joint adaptive computation trajectories" %}
  </div>
  <div class="only-dark">
    {% include figure.liquid path="assets/img/2027-04-30-adaptive-inference/spatial-temporal-animated_dark.svg" cache_bust=true avoid_scaling=true class="img-fluid" alt="Fixed, spatial, temporal and joint adaptive computation trajectories" %}
  </div>
</div>

Figure 8: **Towards multidimensional adaptivity.** Rather than independently scaling spatial capacity or computational duration, future models could dynamically orchestrate both, tailoring their computational trajectories to the task at hand.

## 9. Conclusions

Much of the progress in AI has come from scaling the computation available to models. The next opportunity lies in learning how to spend it. The building blocks of adaptive inference are already emerging: models that can vary their capacity, refine their internal representations, and regulate their reasoning effort. Yet providing computational flexibility is only half the challenge. We must also learn how to navigate this flexibility, how to train models that remain capable and aligned across computational trajectories, and how to translate these decisions into tangible efficiency gains on real systems.

We envision a shift from models with a prescribed computational footprint towards models that learn to allocate their own computation. Achieving this will require bringing together advances in model architecture, learning, interpretability, and inference systems, rather than treating them as independent optimization problems. Intelligence should not be measured solely by what a model can achieve given more computation, but also by how effectively it decides where, when, and how much computation to spend.
