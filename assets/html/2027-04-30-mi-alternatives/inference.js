import { forward, saeBasis, unpackWeights } from "./engine.js";
import { makeTokenizer } from "./tokenize.js";

const runtime = new URL("./runtime/", import.meta.url);
let manifest, tokenizer, transliterations, model, axes, current, candidate, recentDictionary;
let controller, dictionaryController;
const send = (type, id, data = {}) => postMessage({ type, id, ...data });

async function readJSON(name) {
  const response = await fetch(new URL(name, runtime));
  if (!response.ok) throw Error("Could not load " + name + ".");
  return response.json();
}

async function asset(file, root, signal, progress) {
  const url = new URL(file.path, root);
  url.searchParams.set("v", file.sha256.slice(0, 16));
  let cache;
  try {
    cache = await self.caches?.open("tinymodel-weights-v1");
  } catch {
    /* Private browsing can disable storage. */
  }
  const cached = await cache?.match(url).catch(() => undefined);
  if (cached) {
    const buffer = await cached.arrayBuffer();
    if (buffer.byteLength === file.bytes) return buffer;
    await cache.delete(url);
  }
  const response = await fetch(url, { signal, credentials: "same-origin" });
  if (!response.ok) throw Error("Could not download " + file.path + " (HTTP " + response.status + ").");
  const reader = response.body.getReader(),
    bytes = new Uint8Array(file.bytes);
  let offset = 0,
    lastUpdate = -Infinity;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    if (offset + value.length > bytes.length) throw Error("Unexpected size for " + file.path + ".");
    bytes.set(value, offset);
    offset += value.length;
    const now = performance.now();
    if (now - lastUpdate > 250) {
      progress(offset, file.bytes);
      lastUpdate = now;
    }
  }
  if (offset !== bytes.length) throw Error("Incomplete download of " + file.path + ". Run again to retry.");
  if (self.crypto?.subtle) {
    const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", bytes));
    const hex = Array.from(digest, (b) => b.toString(16).padStart(2, "0")).join("");
    if (hex !== file.sha256) throw Error("Checksum mismatch for " + file.path + ".");
  }
  signal.throwIfAborted();
  if (cache) {
    try {
      await cache.put(url, new Response(bytes));
    } catch {
      /* A full disk cache does not prevent inference. */
    }
  }
  return bytes.buffer;
}

function downloadProgress(id, label, ticket) {
  return (bytes, total) =>
    send("progress", id, { ticket, message: label + " · " + Math.floor(bytes / 1e6) + " / " + Math.ceil(total / 1e6) + " MB" });
}

async function run({ id, prompt }) {
  controller?.abort();
  dictionaryController?.abort();
  const job = new AbortController();
  controller = job;
  try {
    manifest ??= await readJSON("runtime.json");
    tokenizer ??= makeTokenizer(await readJSON("tokenizer.data"));
    if (/[^\x00-\x7f]/u.test(prompt)) transliterations ??= await readJSON("transliteration.data");
    const ids = tokenizer.encode(prompt, transliterations, manifest.context);
    job.signal.throwIfAborted();
    if (!model) {
      send("progress", id, { message: "Loading TinyModel (88 MB on first use)…" });
      const buffer = await asset(manifest.weights, manifest.root, job.signal, downloadProgress(id, "TinyModel"));
      job.signal.throwIfAborted();
      model = unpackWeights(buffer, manifest.weights, "bfloat16");
    }
    if (!axes) {
      send("progress", id, { message: "Loading the fixed PCA axes…" });
      axes = new Float32Array(await asset(manifest.pca, runtime, job.signal, downloadProgress(id, "PCA axes")));
    }
    job.signal.throwIfAborted();
    const measured = forward(ids, tokenizer.labels, model, manifest, axes, (block) =>
      send("progress", id, { message: "Running block " + block + " of " + manifest.layers + " in your browser…" })
    );
    candidate = { id, sites: measured.sites, direction: measured.direction };
    measured.result.task.prompt = prompt;
    send("result", id, { result: measured.result, dictionaries: Object.keys(manifest.dictionaries) });
  } catch (error) {
    if (!job.signal.aborted) send("error", id, { message: error.message });
  }
}

async function dictionary({ id, site, ticket }) {
  if (current?.id !== id || !manifest.dictionaries[site]) return;
  dictionaryController?.abort();
  const job = new AbortController();
  dictionaryController = job;
  try {
    const file = manifest.dictionaries[site];
    if (recentDictionary?.site !== site) {
      recentDictionary = null;
      const bytes = await asset(file, manifest.root, job.signal, downloadProgress(id, site + " SAE", ticket));
      job.signal.throwIfAborted();
      recentDictionary = { site, tensors: unpackWeights(bytes, file, "float32") };
    }
    if (current?.id !== id) return;
    const coords = saeBasis(current.sites[site], current.direction, recentDictionary.tensors);
    send("sae", id, { site, ticket, coords });
  } catch (error) {
    if (!job.signal.aborted) send("error", id, { ticket, message: error.message });
  }
}

self.onmessage = ({ data }) => {
  if (data.type === "run") run(data);
  else if (data.type === "accept" && candidate?.id === data.id) {
    current = candidate;
    candidate = null;
  } else if (data.type === "sae") dictionary(data);
  else if (data.type === "stop-sae") dictionaryController?.abort();
  else if (data.type === "cancel") {
    controller?.abort();
    dictionaryController?.abort();
    current = candidate = null;
  }
};
