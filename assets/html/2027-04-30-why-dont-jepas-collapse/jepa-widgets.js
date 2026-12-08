// Toy JEPA and live figure widgets for "Why don't JEPAs collapse?"
var JepaToy = (function () {
  function rng32(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function gaussFrom(rand) {
    var spare = null;
    return function () {
      if (spare !== null) { var s = spare; spare = null; return s; }
      var u = 0, v = 0;
      while (u === 0) u = rand();
      v = rand();
      var r = Math.sqrt(-2 * Math.log(u)), th = 2 * Math.PI * v;
      spare = r * Math.sin(th);
      return r * Math.cos(th);
    };
  }

  var D = 3, K = 2;
  var DEFAULTS = {
    seed: 1,
    batch: 128,
    lr: 0.05,
    wd: 0.05,
    clip: 2.0,
    tau: 0.98,
    centers: [0.8, 0.6],
    jitter: [0.6, 0.49],
    noise: [0.4, 0.5, 1.0],
    vcWeight: 1.0,
    sigLambda: 0.02,
    sigDirs: 8,
    sg: true, pred: true, ema: false, vc: false, sig: false
  };

  var KNOTS = [], TRAP = [], PHI = [];
  (function () {
    var n = 17, h = 10 / (n - 1);
    for (var k = 0; k < n; k++) {
      var t = -5 + k * h;
      KNOTS.push(t);
      TRAP.push(k === 0 || k === n - 1 ? h / 2 : h);
      PHI.push(Math.exp(-0.5 * t * t));
    }
  })();

  function eppsPulley(u, wantGrad) {
    var n = u.length, T = 0, g = wantGrad ? new Float64Array(n) : null;
    for (var k = 0; k < KNOTS.length; k++) {
      var t = KNOTS[k], C = 0, S = 0, i;
      for (i = 0; i < n; i++) { C += Math.cos(t * u[i]); S += Math.sin(t * u[i]); }
      C /= n; S /= n;
      var dC = C - PHI[k], w = TRAP[k] * PHI[k];
      T += w * (dC * dC + S * S);
      if (wantGrad) {
        var c2 = 2 * w * t;
        for (i = 0; i < n; i++) g[i] += c2 * (-dC * Math.sin(t * u[i]) + S * Math.cos(t * u[i]));
      }
    }
    return { value: n * T, grad: g };
  }

  function create(opts) {
    var c = {}, k;
    for (k in DEFAULTS) c[k] = DEFAULTS[k];
    for (k in (opts || {})) c[k] = opts[k];
    c.noise = c.noise.slice();
    var rand = rng32(c.seed), gauss = gaussFrom(rand);
    var s = { cfg: c, rand: rand, gauss: gauss, step: 0, loss: NaN };
    s.W = new Float64Array(K * D);
    for (k = 0; k < K * D; k++) s.W[k] = 0.6 * gauss();
    s.P = new Float64Array([1, 0, 0, 1]);
    for (k = 0; k < 4; k++) s.P[k] += 0.1 * gauss();
    s.Wt = new Float64Array(s.W);
    var evalRand = rng32(977), evalGauss = gaussFrom(evalRand);
    s.evalN = 320; s.evalC = new Float64Array(s.evalN * 2); s.evalLab = new Uint8Array(s.evalN);
    s.evalE = new Float64Array(s.evalN * D);
    for (var i = 0; i < s.evalN; i++) {
      var a = evalRand() < 0.5 ? -1 : 1, b = evalRand() < 0.5 ? -1 : 1;
      s.evalLab[i] = (a > 0 ? 1 : 0) + (b > 0 ? 2 : 0);
      s.evalC[2 * i] = a * c.centers[0] + c.jitter[0] * evalGauss();
      s.evalC[2 * i + 1] = b * c.centers[1] + c.jitter[1] * evalGauss();
      for (var d = 0; d < D; d++) s.evalE[D * i + d] = evalGauss();
    }
    return s;
  }

  function sampleBatch(s) {
    var c = s.cfg, n = c.batch, x1 = new Float64Array(n * D), x2 = new Float64Array(n * D);
    for (var i = 0; i < n; i++) {
      var a = s.rand() < 0.5 ? -1 : 1, b = s.rand() < 0.5 ? -1 : 1;
      var c0 = a * c.centers[0] + c.jitter[0] * s.gauss();
      var c1 = b * c.centers[1] + c.jitter[1] * s.gauss();
      x1[D * i] = c0 + c.noise[0] * s.gauss(); x2[D * i] = c0 + c.noise[0] * s.gauss();
      x1[D * i + 1] = c1 + c.noise[1] * s.gauss(); x2[D * i + 1] = c1 + c.noise[1] * s.gauss();
      x1[D * i + 2] = c.noise[2] * s.gauss(); x2[D * i + 2] = c.noise[2] * s.gauss();
    }
    return { x1: x1, x2: x2, n: n };
  }

  function encode(W, x, n) {
    var z = new Float64Array(n * K);
    for (var i = 0; i < n; i++) for (var j = 0; j < K; j++) {
      var v = 0;
      for (var d = 0; d < D; d++) v += W[j * D + d] * x[i * D + d];
      z[i * K + j] = v;
    }
    return z;
  }

  function lossAndGrads(W, P, Wt, batch, c, dirs) {
    var n = batch.n, gW = new Float64Array(K * D), gP = new Float64Array(4);
    var z1 = encode(W, batch.x1, n), z2 = encode(W, batch.x2, n);
    var T = c.ema ? Wt : W;
    var t1 = c.ema ? encode(T, batch.x1, n) : z1, t2 = c.ema ? encode(T, batch.x2, n) : z2;
    var stop = c.sg || c.ema;
    var predW = c.sig ? (1 - c.sigLambda) : 1;
    var pred = 0, i, j, d;
    var gZ1 = new Float64Array(n * K), gZ2 = new Float64Array(n * K);
    function half(za, tb, gZa, gZb) {
      for (var i = 0; i < n; i++) {
        var a0 = za[2 * i], a1 = za[2 * i + 1], p0, p1;
        if (c.pred) { p0 = P[0] * a0 + P[1] * a1; p1 = P[2] * a0 + P[3] * a1; } else { p0 = a0; p1 = a1; }
        var e0 = p0 - tb[2 * i], e1 = p1 - tb[2 * i + 1];
        pred += 0.5 * (e0 * e0 + e1 * e1) / n;
        var s = predW / n;
        if (c.pred) {
          gP[0] += s * e0 * a0; gP[1] += s * e0 * a1; gP[2] += s * e1 * a0; gP[3] += s * e1 * a1;
          gZa[2 * i] += s * (P[0] * e0 + P[2] * e1); gZa[2 * i + 1] += s * (P[1] * e0 + P[3] * e1);
        } else { gZa[2 * i] += s * e0; gZa[2 * i + 1] += s * e1; }
        if (!stop) { gZb[2 * i] -= s * e0; gZb[2 * i + 1] -= s * e1; }
      }
    }
    half(z1, t2, gZ1, gZ2);
    half(z2, t1, gZ2, gZ1);
    var total = predW * pred, vcLoss = 0, sigLoss = 0;

    function varCov(z, gZ) {
      var m0 = 0, m1 = 0, i;
      for (i = 0; i < n; i++) { m0 += z[2 * i]; m1 += z[2 * i + 1]; }
      m0 /= n; m1 /= n;
      var v0 = 0, v1 = 0, c01 = 0;
      for (i = 0; i < n; i++) { var a = z[2 * i] - m0, b = z[2 * i + 1] - m1; v0 += a * a; v1 += b * b; c01 += a * b; }
      v0 /= n; v1 /= n; c01 /= n;
      var s0 = Math.sqrt(v0 + 1e-4), s1 = Math.sqrt(v1 + 1e-4);
      var val = 0.5 * (Math.max(0, 1 - s0) + Math.max(0, 1 - s1)) + c01 * c01;
      var w = c.vcWeight;
      for (i = 0; i < n; i++) {
        var a2 = z[2 * i] - m0, b2 = z[2 * i + 1] - m1;
        if (s0 < 1) gZ[2 * i] += w * (-0.5 * a2 / (n * s0));
        if (s1 < 1) gZ[2 * i + 1] += w * (-0.5 * b2 / (n * s1));
        gZ[2 * i] += w * 2 * c01 * b2 / n; gZ[2 * i + 1] += w * 2 * c01 * a2 / n;
      }
      return val;
    }
    if (c.vc) { vcLoss = varCov(z1, gZ1) + varCov(z2, gZ2); total += c.vcWeight * vcLoss; }

    function sigreg(z, gZ) {
      var val = 0, u = new Float64Array(n), M = dirs.length;
      for (var m = 0; m < M; m++) {
        var ax = dirs[m][0], ay = dirs[m][1];
        for (var i = 0; i < n; i++) u[i] = ax * z[2 * i] + ay * z[2 * i + 1];
        var r = eppsPulley(u, true);
        val += r.value / M;
        var w = 0.5 * c.sigLambda / M;
        for (i = 0; i < n; i++) { gZ[2 * i] += w * r.grad[i] * ax; gZ[2 * i + 1] += w * r.grad[i] * ay; }
      }
      return val;
    }
    if (c.sig) { sigLoss = 0.5 * (sigreg(z1, gZ1) + sigreg(z2, gZ2)); total += c.sigLambda * sigLoss; }

    for (i = 0; i < n; i++) for (j = 0; j < K; j++) for (d = 0; d < D; d++) {
      gW[j * D + d] += gZ1[i * K + j] * batch.x1[i * D + d] + gZ2[i * K + j] * batch.x2[i * D + d];
    }
    return { total: total, pred: pred, vc: vcLoss, sig: sigLoss, gW: gW, gP: gP };
  }

  function randomDirs(s, M) {
    var out = [];
    for (var m = 0; m < M; m++) { var th = Math.PI * s.rand(); out.push([Math.cos(th), Math.sin(th)]); }
    return out;
  }

  function step(s) {
    var c = s.cfg, batch = sampleBatch(s);
    var dirs = c.sig ? randomDirs(s, c.sigDirs) : [];
    var r = lossAndGrads(s.W, s.P, s.Wt, batch, c, dirs), k;
    var gn = 0;
    for (k = 0; k < K * D; k++) gn += r.gW[k] * r.gW[k];
    for (k = 0; k < 4; k++) gn += r.gP[k] * r.gP[k];
    gn = Math.sqrt(gn);
    if (gn > c.clip) { var sc = c.clip / gn; for (k = 0; k < K * D; k++) r.gW[k] *= sc; for (k = 0; k < 4; k++) r.gP[k] *= sc; }
    s.gradNorm = gn;
    for (k = 0; k < K * D; k++) s.W[k] -= c.lr * (r.gW[k] + c.wd * s.W[k]);
    if (c.pred) for (k = 0; k < 4; k++) s.P[k] -= c.lr * (r.gP[k] + c.wd * s.P[k]);
    if (c.ema) for (k = 0; k < K * D; k++) s.Wt[k] = c.tau * s.Wt[k] + (1 - c.tau) * s.W[k];
    else for (k = 0; k < K * D; k++) s.Wt[k] = s.W[k];
    s.loss = r.pred; s.step++;
    return r;
  }

  function embedEval(s) {
    var c = s.cfg, n = s.evalN, x = new Float64Array(n * D);
    for (var i = 0; i < n; i++) {
      x[D * i] = s.evalC[2 * i] + c.noise[0] * s.evalE[D * i];
      x[D * i + 1] = s.evalC[2 * i + 1] + c.noise[1] * s.evalE[D * i + 1];
      x[D * i + 2] = c.noise[2] * s.evalE[D * i + 2];
    }
    return encode(s.W, x, n);
  }
  function spread(z) {
    var n = z.length / 2, m0 = 0, m1 = 0, i;
    for (i = 0; i < n; i++) { m0 += z[2 * i]; m1 += z[2 * i + 1]; }
    m0 /= n; m1 /= n;
    var a = 0, b = 0, c = 0;
    for (i = 0; i < n; i++) { var u = z[2 * i] - m0, v = z[2 * i + 1] - m1; a += u * u; b += v * v; c += u * v; }
    a /= n; b /= n; c /= n;
    var tr = a + b, det = a * b - c * c, disc = Math.sqrt(Math.max(0, tr * tr / 4 - det));
    return { wide: Math.sqrt(Math.max(0, tr / 2 + disc)), narrow: Math.sqrt(Math.max(0, tr / 2 - disc)) };
  }
  function featureUse(s) {
    var out = [];
    for (var d = 0; d < D; d++) out.push(Math.hypot(s.W[d], s.W[D + d]));
    return out;
  }
  function verdict(sp) {
    if (sp.wide < 0.05) return "total collapse";
    if (sp.narrow < 0.05 || sp.narrow / sp.wide < 0.08) return "dimensional collapse";
    return "spread out";
  }

  function scalarFlow(w, p, s, n, eta, stopGrad) {
    var g = p * (s + n) - s, dw, dp;
    if (stopGrad) { dw = -2 * p * w * g; }
    else { dw = -2 * w * (p * p * (s + n) - 2 * p * s + (s + n)); }
    dp = -2 * w * w * g;
    return [dw - eta * w, dp - eta * p];
  }

  return {
    DEFAULTS: DEFAULTS, create: create, step: step,
    randomDirs: randomDirs, embedEval: embedEval, spread: spread, featureUse: featureUse, verdict: verdict,
    eppsPulley: eppsPulley, scalarFlow: scalarFlow, rng32: rng32, gaussFrom: gaussFrom
  };
})();

(function () {
  var T = JepaToy;
  var COL = ['#d9622b', '#2f7fc1', '#7b6bb5', '#3f9a6b'];
  var INK = '#1a1a1a', SOFT = '#6b6b6b', RULE = '#e4e2dd', WARM = '#d9622b', COOL = '#2f7fc1';
  var SANS = '12px -apple-system, "Helvetica Neue", Arial, sans-serif';

  function ctx2d(canvas, w, h) {
    var r = window.devicePixelRatio || 1;
    canvas.width = Math.round(w * r); canvas.height = Math.round(h * r);
    canvas.style.width = w + 'px'; canvas.style.height = h + 'px';
    var c = canvas.getContext('2d'); c.setTransform(r, 0, 0, r, 0, 0);
    return c;
  }
  function mk(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
  }
  function checkbox(label, checked, onchange) {
    var l = mk('label'), i = mk('input');
    i.type = 'checkbox'; i.checked = checked;
    i.addEventListener('change', function () { onchange(i.checked); });
    l.appendChild(i); l.appendChild(document.createTextNode(label));
    l.input = i;
    return l;
  }
  function slider(label, min, max, step, value, fmt, oninput) {
    var l = mk('label'), i = mk('input'), v = mk('span', 'readout', fmt(value));
    i.type = 'range'; i.min = min; i.max = max; i.step = step; i.value = value;
    i.addEventListener('input', function () { v.textContent = fmt(+i.value); oninput(+i.value); });
    l.appendChild(document.createTextNode(label)); l.appendChild(i); l.appendChild(v);
    l.input = i; l.show = function (x) { i.value = x; v.textContent = fmt(x); };
    return l;
  }
  function button(label, onclick) {
    var b = mk('button', '', label); b.type = 'button';
    b.addEventListener('click', onclick);
    return b;
  }

  var LABELS = { sg: 'stop-gradient', pred: 'predictor', ema: 'EMA target', vc: 'variance and covariance terms', sig: 'SIGReg' };
  var toys = [];

  function makeToy(root) {
    var want = (root.dataset.controls || 'sg,pred,ema').split(',');
    var init = (root.dataset.init || '').split(',');
    var sliders = (root.dataset.sliders || '').split(',').filter(Boolean);
    var seed = +(root.dataset.seed || 1);
    var flags = { sg: false, pred: false, ema: false, vc: false, sig: false };
    init.forEach(function (k) { if (k in flags) flags[k] = true; });
    var S = 320, toy = { running: false, visible: true, root: root, max: 30000 };

    var row = mk('div', 'toy-row'), canvas = mk('canvas', 'toy-canvas'), side = mk('div', 'toy-side');
    var c = ctx2d(canvas, S, S);
    var verdict = mk('div', 'verdict'), stepOut = mk('div', 'readout');
    side.appendChild(verdict); side.appendChild(stepOut);
    side.appendChild(mk('div', 'side-h', 'How much of each input the encoder reads'));
    var bars = ['content A', 'content B', 'nuisance'].map(function (name, k) {
      var r = mk('div', 'bar-row'), track = mk('div', 'bar-track'), fill = mk('div', 'bar-fill'), num = mk('span', 'readout');
      if (k === 2) fill.style.background = SOFT;
      track.appendChild(fill); r.appendChild(mk('span', 'bar-name', name)); r.appendChild(track); r.appendChild(num);
      side.appendChild(r);
      return { fill: fill, num: num };
    });
    side.appendChild(mk('div', 'side-h', 'Spread of the embeddings'));
    var spreadOut = mk('div', 'readout'); side.appendChild(spreadOut);
    row.appendChild(canvas); row.appendChild(side); root.appendChild(row);

    var controls = mk('div', 'controls'), boxes = {};
    var runBtn = button('Run', function () { setRunning(!toy.running); });
    controls.appendChild(runBtn);
    controls.appendChild(button('Reset', function () { seed += 1; reset(); }));
    want.forEach(function (k) {
      boxes[k] = checkbox(LABELS[k], flags[k], function (on) { flags[k] = on; sync(); });
      controls.appendChild(boxes[k]);
    });
    var noiseB = 0.5, lambda = 0.02;
    if (root.dataset.noiseb) noiseB = +root.dataset.noiseb;
    if (sliders.indexOf('noiseB') >= 0) controls.appendChild(slider('view noise on B', 0.25, 2.5, 0.05, noiseB,
      function (v) { return v.toFixed(2); }, function (v) { noiseB = v; toy.s.cfg.noise[1] = v; draw(); }));
    if (sliders.indexOf('lambda') >= 0) controls.appendChild(slider('SIGReg weight', -2.3, -0.3, 0.05, Math.log10(lambda),
      function (v) { return Math.pow(10, v).toFixed(3); }, function (v) { lambda = Math.pow(10, v); toy.s.cfg.sigLambda = lambda; }));
    root.appendChild(controls);

    function sync() {
      if (boxes.ema && boxes.sg) {
        if (flags.ema) { flags.sg = true; boxes.sg.input.checked = true; }
        boxes.sg.input.disabled = flags.ema;
      }
      var cfg = toy.s.cfg;
      for (var k in flags) cfg[k] = flags[k];
      if (flags.ema) for (var i = 0; i < toy.s.W.length; i++) toy.s.Wt[i] = toy.s.W[i];
    }
    function reset() {
      toy.s = T.create({ seed: seed, noise: [0.4, noiseB, 1.0], sigLambda: lambda });
      sync(); draw();
    }
    function setRunning(on) {
      toy.running = on; runBtn.textContent = on ? 'Pause' : 'Run';
      runBtn.classList.toggle('on', on);
      if (on) kick();
    }
    function draw() {
      var z = T.embedEval(toy.s), n = z.length / 2, R = 2.6, k = S / (2 * R);
      c.clearRect(0, 0, S, S);
      c.strokeStyle = RULE; c.lineWidth = 1;
      c.beginPath(); c.moveTo(S / 2, 0); c.lineTo(S / 2, S); c.moveTo(0, S / 2); c.lineTo(S, S / 2); c.stroke();
      c.strokeRect(0.5, 0.5, S - 1, S - 1);
      c.globalAlpha = 0.72;
      for (var i = 0; i < n; i++) {
        c.fillStyle = COL[toy.s.evalLab[i]];
        c.beginPath(); c.arc(S / 2 + k * z[2 * i], S / 2 - k * z[2 * i + 1], 2.5, 0, 6.2832); c.fill();
      }
      c.globalAlpha = 1;
      var sp = T.spread(z), v = T.verdict(sp), use = T.featureUse(toy.s);
      verdict.textContent = v;
      verdict.style.color = v === 'spread out' ? INK : WARM;
      stepOut.textContent = 'step ' + toy.s.step;
      use.forEach(function (u, d) {
        bars[d].fill.style.width = Math.min(100, 100 * u / 1.4) + '%';
        bars[d].num.textContent = u.toFixed(2);
      });
      spreadOut.textContent = 'widest ' + sp.wide.toFixed(2) + ', narrowest ' + sp.narrow.toFixed(2);
    }
    toy.tick = function () {
      for (var i = 0; i < 10; i++) T.step(toy.s);
      draw();
      if (toy.s.step >= toy.max) setRunning(false);
    };
    reset();
    toys.push(toy);
    if (root.dataset.auto) {
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(function (es) {
          toy.visible = es[0].isIntersecting;
          if (toy.visible && !toy.started) { toy.started = true; setRunning(true); }
          if (toy.visible) kick();
        }, { threshold: 0.1 }).observe(root);
      } else { setRunning(true); }
    }
    return toy;
  }

  var looping = false;
  function kick() { if (!looping) { looping = true; requestAnimationFrame(loop); } }
  function loop() {
    var any = false;
    toys.forEach(function (t) { if (t.running && t.visible) { t.tick(); any = true; } });
    if (any) requestAnimationFrame(loop); else looping = false;
  }

  function makePhase(root) {
    var Wd = 470, Hd = 380, L = 50, B = 40, Tp = 12, R = 12;
    var w0 = 0, w1 = 1.6, p0 = -0.3, p1 = 1.5, s = 1;
    var st = { sg: true, n: 0.25, eta: 0, user: [] };
    var starts = [[0.8, 0.3], [1.45, 1.25], [0.3, 1.2], [1.2, -0.1], [0.25, 0.55]];
    var canvas = mk('canvas'), c = ctx2d(canvas, Wd, Hd), out = mk('div', 'phase-out');
    canvas.style.cursor = 'crosshair';
    root.appendChild(canvas); root.appendChild(out);
    var controls = mk('div', 'controls');
    controls.appendChild(checkbox('stop-gradient', true, function (on) { st.sg = on; draw(); }));
    controls.appendChild(slider('noise variance n', 0.05, 12, 0.05, st.n, function (v) { return v.toFixed(2); }, function (v) { st.n = v; draw(); }));
    controls.appendChild(slider('weight decay', 0, 0.15, 0.005, st.eta, function (v) { return v.toFixed(3); }, function (v) { st.eta = v; draw(); }));
    controls.appendChild(button('Clear my starts', function () { st.user = []; draw(); }));
    root.appendChild(controls);
    function X(w) { return L + (w - w0) / (w1 - w0) * (Wd - L - R); }
    function Y(p) { return Hd - B - (p - p0) / (p1 - p0) * (Hd - B - Tp); }
    canvas.addEventListener('click', function (e) {
      var r = canvas.getBoundingClientRect();
      var sx = Wd / r.width, sy = Hd / r.height;
      var w = w0 + ((e.clientX - r.left) * sx - L) / (Wd - L - R) * (w1 - w0);
      var p = p0 + (Hd - B - (e.clientY - r.top) * sy) / (Hd - B - Tp) * (p1 - p0);
      if (w < 0 || w > w1 || p < p0 || p > p1) return;
      st.user.push([w, p]); if (st.user.length > 8) st.user.shift();
      draw();
    });
    function path(a) {
      var w = a[0], p = a[1], pts = [[w, p]], dt = 0.004;
      for (var i = 0; i < 90000; i++) {
        var f = T.scalarFlow(w, p, s, st.n, st.eta, st.sg);
        w += dt * f[0]; p += dt * f[1];
        if (i % 25 === 0) pts.push([w, p]);
        if (Math.abs(f[0]) + Math.abs(f[1]) < 2e-5) break;
        if (Math.abs(w) < 1e-4 && i > 2000) break;
      }
      pts.push([w, p]);
      return pts;
    }
    function draw() {
      c.clearRect(0, 0, Wd, Hd);
      c.font = SANS; c.fillStyle = SOFT; c.strokeStyle = RULE; c.lineWidth = 1;
      var i, j;
      for (i = 0; i <= 4; i++) {
        var w = 0.4 * i; c.beginPath(); c.moveTo(X(w), Y(p0)); c.lineTo(X(w), Y(p1)); c.stroke();
        c.textAlign = 'center'; c.fillText(w.toFixed(1), X(w), Hd - B + 16);
      }
      for (i = 0; i <= 6; i++) {
        var p = -0.3 + 0.3 * i; c.beginPath(); c.moveTo(X(w0), Y(p)); c.lineTo(X(w1), Y(p)); c.stroke();
        c.textAlign = 'right'; c.fillText(p.toFixed(1), L - 8, Y(p) + 4);
      }
      c.textAlign = 'center'; c.fillStyle = INK;
      c.fillText('encoder weight w', (L + Wd - R) / 2, Hd - 6);
      c.save(); c.translate(13, (Hd - B + Tp) / 2); c.rotate(-Math.PI / 2); c.fillText('predictor weight p', 0, 0); c.restore();
      c.strokeStyle = '#b9b6ae'; c.fillStyle = '#b9b6ae';
      for (i = 1; i <= 15; i++) for (j = 0; j <= 12; j++) {
        var ww = w0 + (w1 - w0) * i / 16, pp = p0 + (p1 - p0) * (j + 0.5) / 13;
        var f = T.scalarFlow(ww, pp, s, st.n, st.eta, st.sg);
        var dx = f[0] * (Wd - L - R) / (w1 - w0), dy = -f[1] * (Hd - B - Tp) / (p1 - p0), m = Math.hypot(dx, dy);
        if (m < 1e-3) continue;
        var len = Math.min(11, 3 + 3.2 * Math.log(1 + 60 * Math.hypot(f[0], f[1])));
        dx *= len / m; dy *= len / m;
        var x = X(ww), y = Y(pp);
        c.beginPath(); c.moveTo(x - dx / 2, y - dy / 2); c.lineTo(x + dx / 2, y + dy / 2); c.stroke();
        var a = Math.atan2(dy, dx);
        c.beginPath(); c.moveTo(x + dx / 2, y + dy / 2);
        c.lineTo(x + dx / 2 - 4 * Math.cos(a - 0.5), y + dy / 2 - 4 * Math.sin(a - 0.5));
        c.lineTo(x + dx / 2 - 4 * Math.cos(a + 0.5), y + dy / 2 - 4 * Math.sin(a + 0.5)); c.fill();
      }
      c.strokeStyle = WARM; c.lineWidth = 3; c.beginPath(); c.moveTo(X(0), Y(p0)); c.lineTo(X(0), Y(p1)); c.stroke();
      c.save(); c.translate(X(0) + 14, Y(0.2)); c.rotate(-Math.PI / 2); c.fillStyle = WARM; c.textAlign = 'center';
      c.fillText('collapse, w = 0', 0, 0); c.restore();
      var share = s * s / (s + st.n), alive = false, msg;
      c.lineWidth = 1.5; c.strokeStyle = INK; c.fillStyle = INK;
      if (st.sg && st.eta === 0) {
        c.setLineDash([5, 4]); c.beginPath(); c.moveTo(X(0), Y(s / (s + st.n))); c.lineTo(X(w1), Y(s / (s + st.n))); c.stroke(); c.setLineDash([]);
        alive = true;
      } else if (st.sg && share >= 2 * st.eta) {
        var disc = Math.sqrt(4 * s * s - 8 * (s + st.n) * st.eta);
        var hi = (2 * s + disc) / (4 * (s + st.n)), lo = (2 * s - disc) / (4 * (s + st.n));
        c.beginPath(); c.arc(X(hi), Y(hi), 5, 0, 6.2832); c.fill();
        c.beginPath(); c.arc(X(lo), Y(lo), 4, 0, 6.2832); c.fillStyle = '#fff'; c.fill(); c.stroke();
        alive = true;
      }
      starts.concat(st.user).forEach(function (a) {
        var pts = path(a), end = pts[pts.length - 1], dead = Math.abs(end[0]) < 0.02;
        c.strokeStyle = dead ? WARM : COOL; c.lineWidth = 1.8; c.beginPath();
        pts.forEach(function (q, k) { if (k) c.lineTo(X(q[0]), Y(q[1])); else c.moveTo(X(q[0]), Y(q[1])); });
        c.stroke();
        c.fillStyle = '#fff'; c.beginPath(); c.arc(X(a[0]), Y(a[1]), 3.5, 0, 6.2832); c.fill(); c.stroke();
        c.fillStyle = dead ? WARM : COOL; c.beginPath(); c.arc(X(end[0]), Y(Math.max(p0, Math.min(p1, end[1]))), 3.5, 0, 6.2832); c.fill();
      });
      if (!st.sg) msg = 'No stop-gradient. Every start ends on the collapse line.';
      else if (st.eta === 0) msg = 'No weight decay. The weights can rest anywhere on the dashed line, where p = ' + (s / (s + st.n)).toFixed(2) + '.';
      else msg = 'Signal share ' + share.toFixed(3) + (alive ? ' is above ' : ' is below ') + 'twice the weight decay, ' + (2 * st.eta).toFixed(3) +
        (alive ? '. The filled dot is a resting place away from collapse.' : '. Nowhere to rest except collapse.');
      out.textContent = msg;
    }
    draw();
  }

  function makeProj(root) {
    var N = 256, A = 250, Hh = 250, st = { shape: 'round', ang: 40 }, pts;
    var row = mk('div', 'proj-row');
    var c1 = mk('canvas'), c2 = mk('canvas'), c3 = mk('canvas');
    var x1 = ctx2d(c1, A, A), x2 = ctx2d(c2, 290, Hh), x3 = ctx2d(c3, A, Hh);
    [['The embeddings and one direction', c1], ['Their shadow on that direction', c2], ['The test, direction by direction', c3]].forEach(function (p) {
      var col = mk('div', 'proj-col'); col.appendChild(mk('div', 'side-h', p[0])); col.appendChild(p[1]); row.appendChild(col);
    });
    root.appendChild(row);
    var out = mk('div', 'phase-out'); root.appendChild(out);
    var controls = mk('div', 'controls'), btns = {};
    [['round', 'round cloud'], ['flat', 'one direction gone'], ['clumps', 'two clumps'], ['dot', 'a single point']].forEach(function (p) {
      btns[p[0]] = button(p[1], function () { st.shape = p[0]; gen(); draw(); });
      controls.appendChild(btns[p[0]]);
    });
    controls.appendChild(slider('direction', 0, 179, 1, st.ang, function (v) { return v.toFixed(0) + '°'; }, function (v) { st.ang = v; draw(); }));
    root.appendChild(controls);
    var curve = [];
    function gen() {
      var rand = T.rng32(11), g = T.gaussFrom(rand), i, x, y, t;
      pts = new Float64Array(2 * N);
      for (i = 0; i < N; i++) {
        if (st.shape === 'round') { x = g(); y = g(); }
        else if (st.shape === 'flat') { var a = g(), b = 0.06 * g(); t = 0.6; x = a * Math.cos(t) - b * Math.sin(t); y = a * Math.sin(t) + b * Math.cos(t); }
        else if (st.shape === 'clumps') { var u = (rand() < 0.5 ? -0.97 : 0.97) + 0.24 * g(), v = g(); t = 1.05; x = u * Math.cos(t) - v * Math.sin(t); y = u * Math.sin(t) + v * Math.cos(t); }
        else { x = 0.04 * g(); y = 0.04 * g(); }
        pts[2 * i] = x; pts[2 * i + 1] = y;
      }
      curve = [];
      for (var d = 0; d < 180; d += 2) curve.push(stat(d));
      for (var k in btns) btns[k].classList.toggle('on', k === st.shape);
    }
    function project(deg) {
      var a = deg * Math.PI / 180, cx = Math.cos(a), cy = Math.sin(a), u = new Float64Array(N);
      for (var i = 0; i < N; i++) u[i] = cx * pts[2 * i] + cy * pts[2 * i + 1];
      return u;
    }
    function stat(deg) { return T.eppsPulley(project(deg), false).value; }
    function draw() {
      var R = 3.4, k = A / (2 * R), i, a = st.ang * Math.PI / 180;
      x1.clearRect(0, 0, A, A); x1.strokeStyle = RULE; x1.strokeRect(0.5, 0.5, A - 1, A - 1);
      x1.fillStyle = '#8a8780'; x1.globalAlpha = 0.6;
      for (i = 0; i < N; i++) { x1.beginPath(); x1.arc(A / 2 + k * pts[2 * i], A / 2 - k * pts[2 * i + 1], 2.2, 0, 6.2832); x1.fill(); }
      x1.globalAlpha = 1; x1.strokeStyle = COOL; x1.lineWidth = 2;
      x1.beginPath(); x1.moveTo(A / 2 - R * k * Math.cos(a), A / 2 + R * k * Math.sin(a)); x1.lineTo(A / 2 + R * k * Math.cos(a), A / 2 - R * k * Math.sin(a)); x1.stroke();
      var u = project(st.ang), bw = 0.25, nb = 28, hist = new Array(nb).fill(0), Wd = 290, base = Hh - 24;
      for (i = 0; i < N; i++) { var b = Math.floor((u[i] + 3.5) / bw); if (b >= 0 && b < nb) hist[b]++; }
      x2.clearRect(0, 0, Wd, Hh); x2.strokeStyle = RULE; x2.strokeRect(0.5, 0.5, Wd - 1, Hh - 1);
      var top = 0.9, sy = (base - 14) / top;
      x2.fillStyle = COOL; x2.globalAlpha = 0.55;
      for (i = 0; i < nb; i++) {
        var dens = hist[i] / (N * bw), h = Math.min(base - 6, dens * sy);
        x2.fillRect(i * Wd / nb + 1, base - h, Wd / nb - 2, h);
      }
      x2.globalAlpha = 1; x2.strokeStyle = INK; x2.lineWidth = 1.6; x2.beginPath();
      for (i = 0; i <= 140; i++) { var t = -3.5 + 7 * i / 140, y = base - sy * Math.exp(-0.5 * t * t) / 2.5066; if (i) x2.lineTo(i * Wd / 140, y); else x2.moveTo(i * Wd / 140, y); }
      x2.stroke();
      x2.font = SANS; x2.fillStyle = SOFT; x2.textAlign = 'center';
      [-3, -2, -1, 0, 1, 2, 3].forEach(function (t) { x2.fillText(t, (t + 3.5) / 7 * Wd, Hh - 8); });
      var mx = Math.max(4, Math.max.apply(null, curve)) * 1.08, bx = 34, by = Hh - 24, pw = A - bx - 16, ph = by - 12;
      x3.clearRect(0, 0, A, Hh); x3.strokeStyle = RULE; x3.lineWidth = 1; x3.strokeRect(0.5, 0.5, A - 1, Hh - 1);
      x3.font = SANS; x3.fillStyle = SOFT;
      x3.textAlign = 'left'; x3.fillText('0°', bx - 2, Hh - 8);
      x3.textAlign = 'center'; x3.fillText('90°', bx + pw * 0.5, Hh - 8);
      x3.textAlign = 'right'; x3.fillText('180°', A - 6, Hh - 8);
      x3.textAlign = 'right'; x3.fillText('0', bx - 5, by + 4); x3.fillText(mx >= 10 ? mx.toFixed(0) : mx.toFixed(1), bx - 5, 16);
      x3.strokeStyle = INK; x3.lineWidth = 1.6; x3.beginPath();
      curve.forEach(function (v, j) { var x = bx + pw * (2 * j) / 180, y = by - ph * v / mx; if (j) x3.lineTo(x, y); else x3.moveTo(x, y); });
      x3.stroke();
      var mean = curve.reduce(function (p, q) { return p + q; }, 0) / curve.length, now = stat(st.ang);
      x3.strokeStyle = WARM; x3.setLineDash([4, 4]); x3.beginPath(); x3.moveTo(bx, by - ph * mean / mx); x3.lineTo(bx + pw, by - ph * mean / mx); x3.stroke(); x3.setLineDash([]);
      x3.fillStyle = COOL; x3.beginPath(); x3.arc(bx + pw * st.ang / 180, by - ph * now / mx, 4.5, 0, 6.2832); x3.fill();
      out.textContent = 'Statistic for this direction: ' + now.toFixed(2) + '. Average across all directions (what SIGReg adds to the loss): ' + mean.toFixed(2) + '.';
    }
    gen(); draw();
  }

  document.querySelectorAll('.toy').forEach(makeToy);
  document.querySelectorAll('.phase').forEach(makePhase);
  document.querySelectorAll('.proj').forEach(makeProj);
})();
