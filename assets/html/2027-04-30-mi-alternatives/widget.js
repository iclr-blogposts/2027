"use strict";

const byId = (id) => document.getElementById(id);
const number = new Intl.NumberFormat("en", { maximumFractionDigits: 3, signDisplay: "exceptZero" });
const percent = new Intl.NumberFormat("en", { style: "percent", minimumFractionDigits: 1, maximumFractionDigits: 1 });

function logits(value) {
  if (value !== 0 && Math.abs(value) < 0.0005) return "≈0";
  return number.format(value).replace("-", "−");
}

function precise(value) {
  return Number(value.toPrecision(4)).toString().replace("-", "−");
}

function tokenName(text, other) {
  const word = text.trim();
  return word && word !== other.trim() ? word : JSON.stringify(text);
}

function liveDataset(demo, result) {
  // Each edited prompt starts with new coordinates. Empty SAE sites can be loaded
  // individually. The final residual has no dictionary in the original release.
  const pending = { pending: true, width: 25000, ids: [], readout: [], writes: [], activations: { values: [], shape: [1, 0] } };
  const checkpoints = demo.residuals.checkpoints.map(({ id, label, layer, site, stage, sae_unavailable }) => ({
    id,
    label,
    layer,
    site,
    stage,
    sae_unavailable,
    ...result.states[id],
    sae: sae_unavailable ? null : pending,
  }));
  const layers = result.bases.map((layer, i) => {
    for (const branch of ["attention", "mlp"]) {
      layer[branch].site = demo.bases.layers[i][branch].site;
      layer[branch].sae = pending;
    }
    return layer;
  });
  const { task, prediction, accounting } = result;
  return {
    trace: { model: demo.trace.model, layers: result.layers, task, prediction, accounting },
    context: { layers: result.contexts },
    bases: { layers },
    residuals: { checkpoints },
    weights: demo.weights,
  };
}

async function mount() {
  const notice = byId("notice");
  notice.hidden = false;
  const response = await fetch("measurements.json");
  if (!response.ok) throw Error("Could not load the published example.");
  const demo = await response.json();
  const input = byId("prompt"),
    stateMenu = byId("state"),
    navigation = byId("navigate"),
    siteMenu = byId("sae-site");
  const canvas = byId("model"),
    sample = demo.trace.task.prompt;
  let world, states, active, sites, camera, selection, hover, worker;
  let basis = "neuron",
    view = "model",
    serial = 0,
    activeId = 0,
    ticket = 0;
  let pendingRun = null,
    loading = "",
    queue = [],
    message = "",
    modelReady = false,
    loadingAll = false;
  const previouslyLoaded = new Set();

  function updateUI() {
    const dirty = input.value !== active.trace.task.prompt;
    document.querySelector("main").classList.toggle("outdated", dirty);
    byId("forecast").hidden = dirty;
    byId("run").disabled = !input.value || pendingRun?.prompt === input.value;
    byId("reset").disabled = !dirty && !activeId && !pendingRun;
    byId("sae-tools").hidden = !activeId || basis !== "sae";
    const remaining = [...sites.values()].filter((s) => s.sae?.pending).length;
    byId("load-all").textContent = loadingAll
      ? "Stop loading"
      : remaining
        ? "Load all (" + ((remaining * 153705088) / 1e9).toFixed(2) + " GB)"
        : "All " + sites.size + " sites ready";
    byId("load-all").disabled = !remaining || !!pendingRun || !worker;
    byId("load-site").textContent = loading === siteMenu.value && loading ? "Stop" : "Load site (154 MB)";
    byId("load-site").disabled = !sites.get(siteMenu.value)?.sae?.pending || !!pendingRun || !worker;
    byId("download-note").textContent = modelReady
      ? "Runs locally. Live SAE dictionaries load on demand (154 MB per site)."
      : "Runs locally. First run downloads 110 MB. Live SAE views add 154 MB per site.";
    notice.textContent = message || (dirty ? "Map shows the previous input. Run the edited prompt to update it." : "");
    if (loadingAll && loading) notice.textContent += " · " + (sites.size - remaining) + " of " + sites.size + " sites ready";
    notice.hidden = !notice.textContent;
  }

  function updateTotals() {
    const state = states.get(stateMenu.value),
      coords = state[basis];
    const ready = coords && !coords.pending;
    const terms = ready ? coords.writes : [];
    const show = (id, value) => {
      byId(id).textContent = ready ? logits(value) : "—";
    };
    show(
      "positive",
      terms.reduce((sum, v) => sum + Math.max(0, v), 0)
    );
    show(
      "negative",
      terms.reduce((sum, v) => sum + Math.min(0, v), 0)
    );
    byId("offset-name").textContent = { neuron: "Offset", pca: "Corpus mean", sae: "Decoder bias" }[basis];
    show("offset", coords?.baseline);
    show("remainder", coords?.residual);
    byId("total").textContent = logits(state.direct);
    for (const option of navigation.options) if (["positive", "negative"].includes(option.value)) option.disabled = !ready;
  }

  function identify(item) {
    selection = item;
    const detail = byId("detail");
    if (item.available === false) detail.textContent = item.reason;
    else if (item.kind === "unit")
      detail.textContent =
        item.label +
        " · " +
        precise(item.activation) +
        " × " +
        precise(item.coefficient) +
        " = " +
        precise(item.contribution) +
        " logits (coordinate × readout weight, rounded).";
    else if (item.checkpointId) detail.textContent = item.label + " · " + item.summary + ". Select a tile to inspect its contribution.";
    else detail.textContent = item.label + (Number.isFinite(item.value) ? " (" + logits(item.value) + " logits)" : "") + ". " + item.description;
    camera?.invalidate();
  }

  function frame(item, animate) {
    if (item.voxel) camera.flyTo(item.x, item.y, 19, animate);
    else camera.frameBounds(item.bounds, { padding: 25, maxScale: 12, animate });
  }

  function goTo(destination, animate = true) {
    const field = world.target("residual-" + stateMenu.value);
    view = destination;
    if (view === "model") {
      identify(field);
      camera.fit(animate);
      return;
    }
    let item = field;
    if ((view === "positive" || view === "negative") && field.available) {
      const sign = view === "positive" ? 1 : -1;
      for (const unit of field.units) if (sign * unit.contribution > (item === field ? 0 : sign * item.contribution)) item = unit;
    }
    identify(item);
    frame(item, animate);
  }

  function install(data, id) {
    active = data;
    activeId = id;
    const { trace, context, bases, residuals, weights } = data;
    const { winner, runner_up: rival } = trace.prediction;
    for (const [key, token, other] of [
      ["winner", winner, rival],
      ["runner-up", rival, winner],
    ]) {
      const word = tokenName(token.text, other.text);
      byId(key).textContent = word + " " + (token.probability < 0.0005 ? "<0.1%" : percent.format(token.probability));
      byId(key).title = JSON.stringify(token.text) + " · " + token.logit.toFixed(4) + " logits";
      byId("toward-" + key).textContent = "Toward “" + word + "”";
    }
    byId("margin").textContent = "Gap " + logits(trace.prediction.margin) + " logits";
    states = new Map(residuals.checkpoints.map((s) => [s.id, s]));
    sites = new Map([...states].filter(([, s]) => s.sae));
    for (const l of bases.layers) for (const branch of ["attention", "mlp"]) sites.set(branch + "-" + l.index, l[branch]);
    world = window.NeuronModelWorld.create(trace, window.RecallZoomColors.color, context, bases, residuals, weights);
    world.configure({ attention: basis, mlp: basis, residual: basis });
    selection = null;
    hover = null;
    updateTotals();
    if (camera) goTo(view === "manual" ? "state" : view, false);
    updateUI();
  }

  function stopSites() {
    ticket++;
    queue = [];
    loading = "";
    loadingAll = false;
    worker?.postMessage({ type: "stop-sae" });
  }

  function nextSite() {
    if (loading || pendingRun || !activeId || basis !== "sae") return;
    while (queue.length && !sites.get(queue[0])?.sae?.pending) queue.shift();
    loading = queue.shift() ?? "";
    if (!loading) loadingAll = false;
    message = loading ? "Loading the SAE dictionary…" : "";
    if (loading) worker.postMessage({ type: "sae", id: activeId, site: loading, ticket: ++ticket });
    updateUI();
  }

  function requestSites(keys, prioritize = false) {
    if (basis !== "sae" || !activeId || pendingRun || !worker) return;
    keys = keys.filter((key) => sites.get(key)?.sae?.pending);
    if (prioritize && keys.length && loading && keys[0] !== loading) {
      const bulk = loadingAll;
      if (bulk) keys.push(loading, ...queue);
      stopSites();
      loadingAll = bulk;
    }
    queue = [...new Set([...queue, ...keys])].filter((key) => key !== loading);
    nextSite();
    updateUI();
  }

  function currentSite() {
    return sites.has(stateMenu.value) ? stateMenu.value : "";
  }

  function pick(point, zoom) {
    const item = world.hit(point.x, point.y);
    if (!item) return;
    if (item.checkpointId) {
      stateMenu.value = item.checkpointId;
      updateTotals();
    }
    if (basis === "sae" && item.siteKey && sites.has(item.siteKey)) siteMenu.value = item.siteKey;
    view = "manual";
    identify(item);
    if (zoom) frame(item, true);
    if (item.pending) requestSites([item.siteKey], true);
    updateUI();
  }

  function receive({ data }) {
    if (data.ticket != null) {
      if (data.ticket !== ticket || data.id !== activeId) return;
      if (data.type === "progress") message = data.message;
      else if (data.type === "error") {
        stopSites();
        message = data.message + " Select Load site to retry.";
      } else if (data.type === "sae") {
        sites.get(data.site).sae = data.coords;
        previouslyLoaded.add(data.site);
        world.configure({ refresh: data.site });
        hover = null;
        if (data.site === stateMenu.value && (view === "positive" || view === "negative")) goTo(view, false);
        else identify(world.target(selection?.id) ?? world.target("residual-" + stateMenu.value));
        updateTotals();
        loading = "";
        nextSite();
      }
      updateUI();
      return;
    }
    if (data.id !== pendingRun?.id) return;
    if (data.type === "progress") message = data.message;
    else if (data.type === "error") {
      pendingRun = null;
      message = data.message + " The map still shows the last completed input.";
    } else if (data.type === "result") {
      pendingRun = null;
      message = "";
      modelReady = true;
      worker.postMessage({ type: "accept", id: data.id });
      install(liveDataset(demo, data.result), data.id);
      if (basis === "sae") requestSites([siteMenu.value, ...previouslyLoaded]);
    }
    updateUI();
  }

  function submit(event) {
    event.preventDefault();
    if (!input.value || pendingRun?.prompt === input.value) return;
    stopSites();
    try {
      if (!worker) {
        worker = new Worker("inference.js", { type: "module" });
        worker.onmessage = receive;
        worker.onerror = () => {
          stopSites();
          worker.terminate();
          worker = null;
          pendingRun = null;
          message = "The browser worker stopped. Run the prompt again or reset the example.";
          updateUI();
        };
      }
      pendingRun = { type: "run", id: ++serial, prompt: input.value };
      message = "Preparing the model in your browser…";
      updateUI();
      worker.postMessage(pendingRun);
    } catch (error) {
      pendingRun = null;
      message = "Could not start the browser worker. " + error.message;
      updateUI();
    }
  }

  for (const state of demo.residuals.checkpoints) {
    stateMenu.add(new Option(state.label, state.id));
    if (state.sae) siteMenu.add(new Option(state.label, state.id));
  }
  for (const layer of demo.bases.layers)
    for (const branch of ["attention", "mlp"]) {
      siteMenu.add(new Option("Block " + layer.index + " · " + (branch === "mlp" ? "MLP" : branch) + " output", branch + "-" + layer.index));
    }
  stateMenu.value = siteMenu.value = "post-2";
  input.value = sample;
  install(demo, 0);
  if (window !== window.top)
    canvas.addEventListener(
      "wheel",
      (event) => {
        if (document.activeElement !== canvas && !event.ctrlKey) event.stopImmediatePropagation();
      },
      { capture: true, passive: true }
    );
  camera = window.NeuronWorldCamera.create(canvas, {
    bounds: world.bounds,
    maxScale: 34,
    onFrame(f) {
      world.draw(f.ctx, f, { style: "structure", selection, hover });
    },
    onHover(point) {
      const item = point && world.hit(point.x, point.y);
      if (hover?.id !== item?.id) {
        hover = item;
        camera.invalidate();
      }
    },
    onPick: (point) => pick(point, false),
    onActivate: (point) => pick(point, true),
  });
  goTo("model", false);
  for (const id of ["prompt", "basis", "navigate", "zoom-in", "zoom-out", "state"]) byId(id).disabled = false;
  byId("editor").addEventListener("submit", submit);
  input.addEventListener("input", () => {
    if (!pendingRun && !loading) message = "";
    updateUI();
  });
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      byId("editor").requestSubmit();
    }
  });
  byId("reset").addEventListener("click", () => {
    pendingRun = null;
    stopSites();
    worker?.postMessage({ type: "cancel" });
    input.value = sample;
    message = "";
    view = "model";
    stateMenu.value = siteMenu.value = "post-2";
    install(demo, 0);
  });
  byId("basis").addEventListener("change", (event) => {
    const old = selection;
    stopSites();
    if (!pendingRun) message = "";
    basis = event.target.value;
    world.configure({ attention: basis, mlp: basis, residual: basis });
    hover = null;
    updateTotals();
    if (view === "positive" || view === "negative") goTo(view, false);
    else identify((view === "manual" && old && world.fieldFor(old.layer, old.branch)) || world.target("residual-" + stateMenu.value));
    if (basis === "sae") {
      siteMenu.value = currentSite();
      requestSites([siteMenu.value, ...previouslyLoaded]);
    }
    updateUI();
  });
  stateMenu.addEventListener("change", () => {
    siteMenu.value = currentSite();
    updateTotals();
    goTo("state");
    requestSites([siteMenu.value], true);
    updateUI();
  });
  siteMenu.addEventListener("change", () => {
    const key = siteMenu.value;
    if (states.has(key)) {
      stateMenu.value = key;
      updateTotals();
      goTo("state");
    } else {
      const [branch, layer] = key.split("-");
      const field = world.fieldFor(Number(layer), branch);
      view = "manual";
      identify(field);
      frame(field, true);
    }
    requestSites([key], true);
    updateUI();
  });
  byId("load-site").addEventListener("click", () => {
    if (loading && loading === siteMenu.value) {
      stopSites();
      message = "";
      updateUI();
    } else requestSites([siteMenu.value], true);
  });
  byId("load-all").addEventListener("click", () => {
    if (loadingAll) {
      stopSites();
      message = "";
      updateUI();
    } else {
      loadingAll = true;
      requestSites([siteMenu.value, ...sites.keys()]);
    }
  });
  navigation.addEventListener("change", () => {
    if (navigation.value) goTo(navigation.value);
    navigation.value = "";
  });
  byId("zoom-in").addEventListener("click", () => camera.zoomBy(1.5));
  byId("zoom-out").addEventListener("click", () => camera.zoomBy(1 / 1.5));
  updateUI();
}

mount().catch((error) => {
  const notice = byId("notice");
  notice.textContent = "The TinyModel view could not be loaded. Reload the widget to try again.";
  notice.hidden = false;
  console.error(error);
});
