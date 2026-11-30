// Shared problem definition for every widget in this folder.
// Edit here to change the target, the interpolant or the solver everywhere at once.
// Loaded with a plain <script src="flow_problem.js"></script> before each widget's own script,
// so the top-level consts/functions below are visible to it.

// Per-widget overrides: define `var FLOW_OPTS = { wave, sigma0, interp }` in a <script> before loading this file.
const OPTS = (typeof FLOW_OPTS !== 'undefined') ? FLOW_OPTS : {};

// ---- problem: p0 = N(0, SIGMA0^2), p1 = Gaussian mixture, independent coupling ----
const SIGMA0 = OPTS.sigma0 ?? 1;  // std of the source p0
const TARGET = [
  { w: 0.17, mu: -3.0, sigma: 0.28 },
  { w: 0.08, mu: -2.0, sigma: 0.45 },
  { w: 0.25, mu: -0.7, sigma: 0.28 },
  { w: 0.10, mu:  0.9, sigma: 0.70 },
  { w: 0.28, mu:  2.6, sigma: 0.30 },
  { w: 0.12, mu:  3.3, sigma: 0.35 }
];
// interpolant X_t = alpha_t X0 + beta_t X1 (X0, X1 independent); alpha_0 = beta_1 = 1, alpha_1 = beta_0 = 0
const WAVE = OPTS.wave ?? 0.35;  // amplitude of the wave in beta_t (0 = linear interpolant)
// interp: 'linear' (default, with optional WAVE) or 'trig' (alpha_t = cos(pi t / 2), beta_t = sin(pi t / 2))
const INTERP = OPTS.interp ?? 'linear';
const HALF_PI = Math.PI / 2;
const ALPHA = INTERP === 'trig' ? t => Math.cos(HALF_PI * t) : t => 1 - t;
const DALPHA = INTERP === 'trig' ? t => -HALF_PI * Math.sin(HALF_PI * t) : t => -1;
const BETA = INTERP === 'trig' ? t => Math.sin(HALF_PI * t) : t => t + WAVE * Math.sin(2 * Math.PI * t);
const DBETA = INTERP === 'trig' ? t => HALF_PI * Math.cos(HALF_PI * t) : t => 1 + 2 * Math.PI * WAVE * Math.cos(2 * Math.PI * t);

// ---- shared display / solver settings ----
const XMIN = -4.5, XMAX = 4.5;  // x range shown in every plot
const NSTEP = 400;              // RK4 steps on [0, 1]
const HIGHLIGHT_Q = 0.9;        // quantile of p0 for the highlighted trajectory (flow map / Lagrangian widgets)

// ---- densities ----
function gauss(x, m, s) {
  const z = (x - m) / s;
  return Math.exp(-0.5 * z * z) / (s * Math.sqrt(2 * Math.PI));
}
// exact marginal p_t(x) of X_t = alpha_t X0 + beta_t X1
function density(x, t) {
  const A = ALPHA(t), B = BETA(t);
  let p = 0;
  for (const c of TARGET) p += c.w * gauss(x, B * c.mu, Math.sqrt(A * A * SIGMA0 * SIGMA0 + B * B * c.sigma * c.sigma));
  return p;
}

// ---- marginal velocity v_t(x) = E[alpha'_t X0 + beta'_t X1 | X_t = x] (responsibilities in log domain) ----
function vel(x, t) {
  const a = ALPHA(t), b = BETA(t), da = DALPHA(t), db = DBETA(t);
  const logs = [], cvs = [];
  let mx = -Infinity;
  for (const c of TARGET) {
    const s2 = a * a * SIGMA0 * SIGMA0 + b * b * c.sigma * c.sigma;
    const m = b * c.mu;
    const l = Math.log(c.w) - 0.5 * Math.log(s2) - (x - m) * (x - m) / (2 * s2);
    logs.push(l);
    // E[da X0 + db X1 | X_t = x, component c]
    cvs.push(da * a * SIGMA0 * SIGMA0 / s2 * (x - m) + db * (c.mu + b * c.sigma * c.sigma / s2 * (x - m)));
    if (l > mx) mx = l;
  }
  let num = 0, den = 0;
  for (let k = 0; k < logs.length; k++) {
    const g = Math.exp(logs[k] - mx);
    num += g * cvs[k]; den += g;
  }
  return num / den;
}

// ---- quantiles of p0 = N(0, SIGMA0^2) (A&S 7.1.26 erf + bisection) ----
function erf(x) {
  const s = x < 0 ? -1 : 1; x = Math.abs(x);
  const u = 1 / (1 + 0.3275911 * x);
  const y = 1 - (((((1.061405429 * u - 1.453152027) * u) + 1.421413741) * u - 0.284496736) * u + 0.254829592) * u * Math.exp(-x * x);
  return s * y;
}
const Phi = x => 0.5 * (1 + erf(x / Math.SQRT2));
function quantile(q) {
  let lo = -8, hi = 8;
  for (let i = 0; i < 60; i++) { const mid = 0.5 * (lo + hi); if (Phi(mid) < q) lo = mid; else hi = mid; }
  return SIGMA0 * 0.5 * (lo + hi);
}

// ---- RK4 trajectory from x at t = 0; returns NSTEP + 1 states on the grid k * dt ----
const dt = 1 / NSTEP;
function integrate(x) {
  const path = [x];
  for (let k = 0; k < NSTEP; k++) {
    const t = k * dt;
    const k1 = vel(x, t);
    const k2 = vel(x + 0.5 * dt * k1, t + 0.5 * dt);
    const k3 = vel(x + 0.5 * dt * k2, t + 0.5 * dt);
    const k4 = vel(x + dt * k3, t + dt);
    x += dt / 6 * (k1 + 2 * k2 + 2 * k3 + k4);
    path.push(x);
  }
  return path;
}
