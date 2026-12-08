// Weights come from the original TinyModel release. Accumulate dot products in
// JS numbers and round layer outputs to float32, as in the reference forward.
export function unpackWeights(buffer, spec, format) {
  const weights = {};
  for (const [key, [offset, count]] of Object.entries(spec.fields)) {
    if (format === "bfloat16") {
      const saved = new Uint16Array(buffer, offset, count);
      const bits = new Uint32Array(count);
      for (let j = 0; j < count; j++) bits[j] = saved[j] << 16;
      weights[key] = new Float32Array(bits.buffer);
    } else weights[key] = new Float32Array(buffer, offset, count);
  }
  return weights;
}

function dot(a, b, n = a.length, ai = 0, bi = 0) {
  let sum = 0;
  for (let i = 0; i < n; i++) sum += a[ai + i] * b[bi + i];
  return sum;
}

function linear(x, matrix, bias, width, rows) {
  const batch = x.length / width;
  const y = new Float32Array(batch * rows);
  // Reuse each weight row across four input positions before moving to the next.
  for (let r = 0; r < rows; r++) {
    const start = r * width,
      off = bias ? bias[r] : 0;
    let p = 0;
    for (; p + 3 < batch; p += 4) {
      let a = 0,
        b = 0,
        c = 0,
        d = 0;
      const i0 = p * width,
        i1 = i0 + width,
        i2 = i1 + width,
        i3 = i2 + width;
      for (let k = 0; k < width; k++) {
        const w = matrix[start + k];
        a += x[i0 + k] * w;
        b += x[i1 + k] * w;
        c += x[i2 + k] * w;
        d += x[i3 + k] * w;
      }
      y[p * rows + r] = a + off;
      y[(p + 1) * rows + r] = b + off;
      y[(p + 2) * rows + r] = c + off;
      y[(p + 3) * rows + r] = d + off;
    }
    for (; p < batch; p++) y[p * rows + r] = dot(matrix, x, width, start, p * width) + off;
  }
  return y;
}

function add(a, b) {
  const out = new Float32Array(a.length);
  for (let i = 0; i < a.length; i++) out[i] = a[i] + b[i];
  return out;
}

function attention(q, k, v, width, heads) {
  const count = q.length / width,
    size = width / heads;
  const joined = new Float32Array(q.length),
    last = new Float32Array(heads * count);
  const scores = new Float64Array(count),
    mixed = new Float64Array(size);
  for (let h = 0; h < heads; h++) {
    const ch = h * size;
    for (let t = 0; t < count; t++) {
      const dst = t * width + ch;
      let largest = -Infinity,
        mass = 0;
      for (let s = 0; s <= t; s++) {
        scores[s] = dot(q, k, size, dst, s * width + ch) / Math.sqrt(size);
        largest = Math.max(largest, scores[s]);
      }
      for (let s = 0; s <= t; s++) mass += scores[s] = Math.exp(scores[s] - largest);
      mixed.fill(0);
      for (let s = 0; s <= t; s++) {
        const p = scores[s] / mass,
          src = s * width + ch;
        if (t === count - 1) last[h * count + s] = p;
        for (let j = 0; j < size; j++) mixed[j] += p * v[src + j];
      }
      joined.set(mixed, dst);
    }
  }
  return { joined, last };
}

function projectionWeights(matrix, direction, columns) {
  const out = new Float64Array(columns);
  for (let r = 0; r < direction.length; r++) {
    const w = direction[r],
      offset = r * columns;
    for (let j = 0; j < columns; j++) out[j] += w * matrix[offset + j];
  }
  return out;
}

function prediction(scores, labels) {
  let first = -1,
    second = -1;
  for (let i = 0; i < scores.length; i++) {
    if (first < 0 || scores[i] > scores[first]) {
      second = first;
      first = i;
    } else if (second < 0 || scores[i] > scores[second]) second = i;
  }
  let mass = 0;
  for (const score of scores) mass += Math.exp(score - scores[first]);
  const token = (id) => ({ id, text: labels[id], logit: scores[id], probability: Math.exp(scores[id] - scores[first]) / mass });
  return { winner: token(first), runner_up: token(second), margin: scores[first] - scores[second] };
}

function packed(values) {
  return { values, shape: [1, values.length] };
}
function writes(x, readout) {
  return Float64Array.from(x, (v, i) => v * readout[i]);
}

function coordinates(values, readout, baseline, direct) {
  const terms = writes(values, readout);
  return {
    width: values.length,
    activations: packed(values),
    readout,
    writes: terms,
    baseline,
    residual: direct - baseline - terms.reduce((a, b) => a + b, 0),
  };
}

function pcaBasis(x, direction, direct, key, pca, spec) {
  const width = x.length,
    offset = spec.pca.offsets[key];
  const mean = pca.subarray(offset, offset + width),
    axes = pca.subarray(offset + width);
  const centered = Float64Array.from(x, (v, i) => v - mean[i]);
  const values = new Float64Array(width),
    readout = new Float64Array(width);
  for (let j = 0; j < width; j++) {
    values[j] = dot(centered, axes, width, 0, j * width);
    readout[j] = dot(direction, axes, width, 0, j * width);
  }
  return coordinates(values, readout, dot(mean, direction), direct);
}

// Only the single last position is displayed. Apply the full encoder before
// restricting the decoder projection to the features active at that position.
export function saeBasis(x, direction, tensors) {
  const encoder = tensors["encoder.weight"],
    intercepts = tensors["encoder.bias"];
  const decoder = tensors["decoder.weight"],
    bias = tensors["decoder.bias"];
  const ids = [],
    activations = [],
    coefficients = [];
  for (let i = 0; i < intercepts.length; i++) {
    const a = Math.fround(dot(x, encoder, x.length, 0, i * x.length) + intercepts[i]);
    if (a <= 0) continue;
    let m = 0;
    for (let j = 0; j < x.length; j++) m += decoder[j * intercepts.length + i] * direction[j];
    ids.push(i);
    activations.push(a);
    coefficients.push(m);
  }
  return { ...coordinates(activations, coefficients, dot(bias, direction), dot(x, direction)), width: intercepts.length, ids };
}

export function forward(ids, labels, weights, spec, pca, report) {
  const { width, heads, mlp } = spec,
    n = ids.length;
  const positions = weights.pos_embed,
    embedding = weights["embed.weight"];
  let x = new Float32Array(n * width);
  for (let t = 0; t < n; t++)
    for (let j = 0; j < width; j++) {
      x[t * width + j] = embedding[ids[t] * width + j] + positions[t * width + j];
    }
  const last = (matrix, columns = width) => matrix.slice(-columns);
  const sites = { input: last(x) },
    captured = [];
  for (let i = 0; i < spec.layers; i++) {
    report(i + 1);
    const param = (name) => weights["torso." + i + "." + name];
    const project = (name) => linear(x, param("attn." + name + ".weight"), null, width, width);
    const { joined, last: finalAttention } = attention(project("Q"), project("K"), project("V"), width, heads);
    const attn = linear(joined, param("attn.O.weight"), param("attn.O.bias"), width, width);
    x = add(x, attn);
    sites["mid-" + i] = last(x);
    const neurons = linear(x, param("mlp.read_in.weight"), param("mlp.read_in.bias"), width, mlp);
    for (let j = 0; j < neurons.length; j++) neurons[j] = Math.max(0, neurons[j]);
    const value = linear(neurons, param("mlp.write_out.weight"), param("mlp.write_out.bias"), mlp, width);
    x = add(x, value);
    sites["post-" + i] = last(x);
    sites["attention-" + i] = last(attn);
    sites["mlp-" + i] = last(value);
    captured.push({ head: last(joined), neurons: last(neurons, mlp), finalAttention });
  }
  const outputWeights = weights["lm_head.weight"],
    outputBias = weights["lm_head.bias"];
  const top = prediction(linear(last(x), outputWeights, outputBias, width, spec.vocabulary), labels);
  const direction = Float64Array.from(
    { length: width },
    (_, j) => outputWeights[top.winner.id * width + j] - outputWeights[top.runner_up.id * width + j]
  );
  const traces = [],
    contexts = [],
    bases = [],
    states = {};
  function basis(key, plane) {
    const value = sites[key],
      direct = dot(value, direction);
    return { direct, pca: pcaBasis(value, direction, direct, plane, pca, spec) };
  }
  const chunks = (values) => Array.from({ length: heads }, (_, i) => Array.from(values.subarray((i * width) / heads, ((i + 1) * width) / heads)));
  for (const [i, capture] of captured.entries()) {
    const param = (name) => weights["torso." + i + "." + name];
    const hc = projectionWeights(param("attn.O.weight"), direction, width);
    const nc = projectionWeights(param("mlp.write_out.weight"), direction, mlp);
    const headWrites = chunks(writes(capture.head, hc));
    const attn = basis("attention-" + i, "attention-" + i),
      value = basis("mlp-" + i, "mlp-" + i);
    bases.push({ index: i, attention: attn, mlp: value });
    traces.push({
      index: i,
      attention_output: attn.direct,
      mlp_output: value.direct,
      attention_bias: dot(param("attn.O.bias"), direction),
      mlp_bias: dot(param("mlp.write_out.bias"), direction),
      heads: headWrites.map((row) => row.reduce((a, b) => a + b, 0)),
      neurons: writes(capture.neurons, nc),
    });
    contexts.push({
      index: i,
      final_attention: capture.finalAttention,
      head_context: packed(capture.head),
      post_activation: packed(capture.neurons),
      head_channel_writes: headWrites,
      head_channel_readout: chunks(hc),
      neuron_readout: nc,
    });
  }
  let previous;
  for (const key of Object.keys(sites).filter((key) => !/^(attention|mlp)-/.test(key))) {
    const state = basis(key, "residual");
    const neuron = coordinates(sites[key], direction, 0, state.direct);
    states[key] = { ...state, neuron: { ...neuron, residual: 0 }, delta: previous === undefined ? null : state.direct - previous };
    previous = state.direct;
  }
  const accounting = {
    token_embedding: dot(embedding, direction, width, ids[n - 1] * width),
    position_embedding: dot(positions, direction, width, (n - 1) * width),
    embedding: states.input.direct,
    unembedding_bias: outputBias[top.winner.id] - outputBias[top.runner_up.id],
    final_norm_bias: 0,
  };
  return {
    sites,
    direction,
    result: {
      layers: traces,
      contexts,
      bases,
      states,
      accounting,
      prediction: top,
      task: { input_ids: ids, input_tokens: ids.map((id) => labels[id]), position: n - 1 },
    },
  };
}
