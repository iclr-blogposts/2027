(() => {
  "use strict";
  const story = document.querySelector(".chronos-story");
  if (!story || story.querySelector(".nb-pin")) return;

  const frames = [
    { name: "Chronos", title: "A forecast grows one token at a time",
      detail: "Each sampled value returns to the decoder. Change the first draw and the rest of the trajectory can change with it." },
    { name: "Chronos-Bolt", title: "One query fills an entire forecast grid",
      detail: "Sixteen measurements become one input patch. The decoder emits nine quantiles at each of 64 future steps in one pass." },
    { name: "Chronos-2", title: "Attention can travel along two axes",
      detail: "A patch first gathers information along its own series. It can then exchange information with other series at the same patch index." },
    { name: "Chronos-3", title: "A question can span events and windows",
      detail: "Dated event prefixes and marker rows steer 103 non-crossing quantiles; learned window queries estimate quantiles of a sum, max, or min." }
  ];
  const stroke = (d, classes = "") =>
    `<path class="nb-line ${classes}" d="${d}"/>`;
  const draw = (d, classes = "") =>
    `<path class="nb-sketch ${classes}" pathLength="1" d="${d}"/>`;
  const label = (x, y, words, small = false) =>
    `<text x="${x}" y="${y}" text-anchor="middle"${small ? ' class="nb-small"' : ""}>${words}</text>`;
  const tile = (x, y, w, h, fill = "white", line = "#25282e") =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="${fill}" stroke="${line}" stroke-width="1.7"/>`;
  const dot = (x, y, r, fill = "#25282e") => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
  const wave = "M12 143 L29 141 40 127 54 135 67 98 80 115 94 109 108 139 122 125 135 119 146 83 160 104 172 99 186 129 199 113 212 122 226 100";
  const back = stroke("M14 156 Q116 155 229 156", "nb-fine nb-pale");
  function patches() {
    let s = "";
    for (let i = 0; i < 4; i++) s += tile(11 + i * 56, 81, 50, 68, i % 2 ? "white" : "#fff4ab", "#90959d");
    return s + stroke(wave, "nb-fine") + label(119, 193, "numeric patches");
  }
  function grid(rows, cols, x, y, w, h, color) {
    let s = "";
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) s += tile(x + c * (w + 3), y + r * (h + 3), w, h, color(r, c), "#636872");
    }
    return s;
  }
  function aligned() {
    return grid(3, 7, 13, 79, 26, 22, () => "white") +
      draw("M17 93 l21 -5 21 7 23 -12 23 11 25 -4 28 5 28 -8 24 5", "nb-fine") +
      draw("M17 120 l24 -7 27 3 24 6 31 -13 22 3 28 -2 37 7", "nb-fine") +
      draw("M17 145 h44 v-10 h56 v10 h42 v-10 h51", "nb-fine nb-signal") +
      label(115, 193, "aligned series");
  }
  const texts = [
    back + stroke("M12 141 h18 v-13 h25 v-15 h18 v-17 h16 v32 h19 v14 h18 v-29 h19 v-33 h16 v17 h18 v30 h17 v-14 h21 v-16 h11") + label(118, 193, "quantized history"),
    patches(), aligned(),
    stroke("M12 84 Q14 78 22 79 L192 78 Q200 79 200 88 L201 106 Q200 111 193 111 L52 112 L39 122 L40 111 L20 111 Q11 111 12 103 Z") +
      label(107, 101, "dated event", true) +
      stroke("M12 156 L35 153 48 145 64 155 79 138 96 148 108 140 120 153 141 149 157 137 174 144 195 130 218 139", "nb-fine") +
      label(115, 193, "text or numeric input")
  ];
  const outputs = [
    draw("M8 123 L32 119 55 99 79 111 105 83 132 94 156 64 182 76 210 53", "nb-signal") +
      draw("M8 123 L32 119 55 132 80 117 105 128 131 111 156 120 182 102 210 111") +
      draw("M8 123 L32 130 56 120 82 141 106 133 132 153 158 143 182 160 210 151", "nb-pale") +
      dot(8, 123, 4) + label(111, 193, "sampled trajectories"),
    grid(5, 9, 13, 64, 18, 15, (r) => ["white", "#fff9d8", "#ffe872", "#fff9d8", "white"][r]) +
      draw("M12 158 q89 3 188 0", "nb-signal") + label(107, 193, "9 quantiles × 64 steps"),
    grid(3, 7, 12, 79, 25, 22, (r, c) => r === 1 && c === 4 ? "#e5383f" : r === 1 || c === 4 ? "#ffe872" : "white") +
      draw("M19 115 q68 -2 103 0 M136 90 q-1 13 0 19 M136 125 l0 16", "nb-fine") +
      label(111, 193, "time, then group"),
    label(112, 88, "per-step quantiles") +
      stroke("M12 103 Q120 101 212 103", "nb-fine nb-pale") +
      draw("M25 123 v12 q89 2 175 -1 v-12", "nb-signal") +
      label(112, 160, "sum · max · min", true) + label(113, 193, "two forecast modes")
  ];
  const feedback = draw("M689 205 C681 244 498 245 450 184 m-1 9 1 -9 9 2", "nb-fine nb-signal nb-feedback");
  const modelBody = '<path class="nb-box" d="M23 75 Q25 57 43 58 Q84 56 136 59 Q150 60 153 79 L151 150 Q151 169 133 170 Q81 173 39 170 Q21 169 20 152 Z"/>' +
    stroke("M20 122 Q10 121 6 135 M152 119 Q162 116 168 129", "nb-fine") +
    dot(5, 136, 3) + dot(168, 130, 3) + dot(70, 90, 3.2) + dot(98, 90, 3.2) +
    stroke("M76 104 Q86 112 96 103", "nb-fine");
  function scene(f, i) {
    return `<g class="nb-scene" aria-hidden="true">
      <g class="nb-input">${texts[i]}</g>
      ${i === 0 ? feedback : ""}
      <g class="nb-connector">${stroke("M263 125 Q294 123 329 124 m-9 -5 l9 5 -9 6", "nb-fine")}${stroke("M507 124 Q536 126 577 123 m-9 -5 l9 5 -9 6", "nb-fine")}</g>
      <g class="nb-turn">${stroke("M344 138 q5 35 -28 36 h-33 m8 -5 -8 5 8 5", "nb-fine")}</g>
      <g class="nb-model">${modelBody}${label(87, 144, f.name)}</g>
      <g class="nb-output">${outputs[i]}</g>
    </g>`;
  }
  const pin = document.createElement("div");
  pin.className = "nb-pin";
  pin.innerHTML = `<p class="nb-heading"><span class="nb-mark">The shape of a forecast</span></p>
    <svg class="nb-canvas" viewBox="0 0 840 250" aria-hidden="true" focusable="false">${frames.map(scene).join("")}</svg>
    <p class="nb-caption"></p><p class="nb-description"></p>
    <div class="nb-dots" role="group" aria-label="Choose a Chronos generation"></div>
    <button class="nb-next" type="button"></button>`;
  const dots = frames.map((frame, i) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "nb-dot";
    button.setAttribute("aria-label", "Show " + frame.name);
    button.addEventListener("click", () => jump(i));
    pin.querySelector(".nb-dots").append(button);
    return button;
  });
  const fallback = story.querySelector(".nb-fallback");
  story.append(pin);
  story.classList.add("is-ready");
  fallback.hidden = true;
  const scenes = [...pin.querySelectorAll(".nb-scene")];
  const paths = scenes.map(g => [...g.querySelectorAll(".nb-sketch")]);
  const gridCells = [...scenes[1].querySelectorAll(".nb-output rect")];
  const canvas = pin.querySelector("svg");
  const caption = pin.querySelector(".nb-caption");
  const description = pin.querySelector(".nb-description");
  const next = pin.querySelector(".nb-next");
  const manual = matchMedia("(prefers-reduced-motion: reduce), (max-height: 480px)");
  const narrow = matchMedia("(max-width: 650px)");
  let active = -1;
  let pending = false;
  let topInset = 0;
  const clamp = x => Math.min(1, Math.max(0, x));
  function show(i, progress = 1) {
    if (active !== i) {
      active = i;
      scenes.forEach((g, j) => g.classList.toggle("is-active", j === i));
      dots.forEach((d, j) => {
        if (j === i) d.setAttribute("aria-current", "step");
        else d.removeAttribute("aria-current");
        d.dataset.past = String(j < i);
      });
      caption.textContent = frames[i].title;
      description.textContent = frames[i].detail;
      next.textContent = i === 3 ? "Start again ↺" : "Next generation →";
    }
    for (const path of paths[i]) path.style.strokeDashoffset = String(1 - progress);
    if (i === 1) {
      gridCells.forEach((cell, j) => {
        const column = j % 9;
        cell.style.opacity = .18 + .82 * clamp(progress * 10 - column);
      });
    }
  }
  function span() { return story.offsetHeight - pin.offsetHeight; }
  function update() {
    pending = false;
    if (manual.matches) { show(Math.max(0, active)); return; }
    const fraction = clamp((topInset - story.getBoundingClientRect().top) / Math.max(1, span()));
    const phase = fraction * 4;
    const i = Math.min(3, Math.floor(phase));
    const startInk = i === 0 ? .45 : .12;
    show(i, startInk + (1 - startInk) * clamp((phase - i) * 2.45));
  }
  function queued() {
    if (!pending) { pending = true; requestAnimationFrame(update); }
  }
  function jump(i) {
    if (manual.matches) { show(i); return; }
    const start = window.scrollY + story.getBoundingClientRect().top - topInset;
    window.scrollTo({top: start + span() * ((i + .36) / 4), behavior: "instant"});
    update();
  }
  next.addEventListener("click", () => {
    if (active < 3) jump(active + 1);
    else jump(0);
  });
  function resize() {
    const header = document.querySelector("header .navbar.fixed-top, .navbar.fixed-top");
    topInset = header ? Math.max(0, header.getBoundingClientRect().bottom) : 0;
    story.style.setProperty("--nb-top", topInset + "px");
    canvas.setAttribute("viewBox", narrow.matches ? "0 0 455 336" : "0 0 840 250");
    active = -1;
    update();
  }
  window.addEventListener("scroll", queued, {passive:true});
  window.addEventListener("resize", resize);
  manual.addEventListener("change", resize);
  narrow.addEventListener("change", resize);
  document.fonts?.ready.then(queued);
  resize();
})();
