"""Train the same invertible (monotone-in-x) flow map F(x, s, t) on the toy problem of flow_problem.js
with three objectives, save checkpoints, and export forward / backward trajectories for the widget.

  lag : || d_t F(x,s,t) - v_t(F(x,s,t)) ||^2
  eul : || d_s F(x,s,t) + d_x F(x,s,t) v_s(x) ||^2
  sg  : || d_t F(x,s,t)|_{t=s} - v_s(x) ||^2  +  || F(x,s,t) - sg[F(F(x,s,r),r,t)] ||^2

Usage (conda env main):  python train_flowmaps.py [--steps 20000] [--losses lag eul sg] [--q 0.9]
         python train_flowmaps.py --export-only --q 0.9      # re-evaluate saved checkpoints, no training
Outputs: ckpt/<loss>_<step>.pt and a JSON (merge per-loss JSONs into ../flowmap_training.js with merge_runs.py)
--q: quantiles of p0 whose trajectories are exported (0.9 = HIGHLIGHT_Q of flow_problem.js)
"""
import argparse, json, math, os, time
import torch
import torch.nn as nn
import torch.nn.functional as Fn

torch.set_default_dtype(torch.float64)
HERE = os.path.dirname(os.path.abspath(__file__))

# ---------------- problem (keep in sync with flow_problem.js) ----------------
TW = torch.tensor([0.17, 0.08, 0.25, 0.10, 0.28, 0.12])
TMU = torch.tensor([-3.0, -2.0, -0.7, 0.9, 2.6, 3.3])
TSIG = torch.tensor([0.28, 0.45, 0.28, 0.70, 0.30, 0.35])
WAVE = 0.35
alpha = lambda t: 1 - t
dalpha = lambda t: -torch.ones_like(t)
beta = lambda t: t + WAVE * torch.sin(2 * math.pi * t)
dbeta = lambda t: 1 + 2 * math.pi * WAVE * torch.cos(2 * math.pi * t)


def vel(x, t):
    """exact marginal velocity v_t(x) = E[alpha'_t X0 + beta'_t X1 | X_t = x]; x, t of shape (B,)"""
    a, b, da, db = alpha(t)[:, None], beta(t)[:, None], dalpha(t)[:, None], dbeta(t)[:, None]
    s2 = a * a + b * b * TSIG ** 2
    m = b * TMU
    xx = x[:, None]
    logs = torch.log(TW) - 0.5 * torch.log(s2) - (xx - m) ** 2 / (2 * s2)
    cv = da * a / s2 * (xx - m) + db * (TMU + b * TSIG ** 2 / s2 * (xx - m))
    return (torch.softmax(logs, -1) * cv).sum(-1)


def cdf_t(x, t):
    """CDF of p_t at x; x (B,), t scalar"""
    a, b = 1 - t, t + WAVE * math.sin(2 * math.pi * t)
    sd = torch.sqrt(a * a + b * b * TSIG ** 2)
    return (TW * 0.5 * (1 + torch.erf((x[:, None] - b * TMU) / (sd * math.sqrt(2))))).sum(-1)


def quantile_t(q, t, it=80):
    """quantile of p_t by bisection. The exact flow maps quantiles to quantiles, so this IS the exact trajectory."""
    lo, hi = torch.full_like(q, -15.0), torch.full_like(q, 15.0)
    for _ in range(it):
        mid = (lo + hi) / 2
        below = cdf_t(mid, t) < q
        lo, hi = torch.where(below, mid, lo), torch.where(below, hi, mid)
    return (lo + hi) / 2


def sample_xs(s):
    """x ~ p_s via the interpolant x = alpha_s x0 + beta_s x1"""
    x0 = torch.randn_like(s)
    c = torch.multinomial(TW, s.shape[0], replacement=True)
    x1 = TMU[c] + TSIG[c] * torch.randn_like(s)
    return alpha(s) * x0 + beta(s) * x1


# ---------------- model ----------------
class FlowMap(nn.Module):
    """F(x,s,t) = x exp((t-s) a) + (t-s) [ b + sum_k w_k tanh(c_k (x - m_k)) ],  w_k, c_k > 0.
    d_x F = exp((t-s) a) + (t-s) sum_k w_k c_k sech^2(.) > 0 for t >= s  => invertible in x; F(x,s,s) = x."""

    def __init__(self, K=32, H=128, nfreq=4):
        super().__init__()
        self.K, self.nfreq = K, nfreq
        din = 3 + 4 * nfreq
        self.net = nn.Sequential(nn.Linear(din, H), nn.SiLU(), nn.Linear(H, H), nn.SiLU(),
                                 nn.Linear(H, H), nn.SiLU(), nn.Linear(H, 2 + 3 * K))
        self.register_buffer('centers', torch.linspace(-4.5, 4.5, K))

    def emb(self, s, t):
        k = torch.arange(1, self.nfreq + 1, dtype=s.dtype) * math.pi
        S, T = s[:, None] * k, t[:, None] * k
        return torch.cat([s[:, None], t[:, None], (t - s)[:, None], S.sin(), S.cos(), T.sin(), T.cos()], -1)

    def forward(self, x, s, t):
        o = self.net(self.emb(s, t))
        K = self.K
        a, b = o[:, 0], o[:, 1]
        w, c = Fn.softplus(o[:, 2:2 + K]), Fn.softplus(o[:, 2 + K:2 + 2 * K] + 0.5)
        m = self.centers + o[:, 2 + 2 * K:]
        h = t - s
        g = b + (w * torch.tanh(c * (x[:, None] - m))).sum(-1)
        return x * torch.exp(h * a) + h * g

    @torch.no_grad()
    def inverse(self, y, s, t, it=70):
        lo, hi = torch.full_like(y, -30.0), torch.full_like(y, 30.0)
        for _ in range(it):
            mid = (lo + hi) / 2
            below = self(mid, s, t) < y
            lo, hi = torch.where(below, mid, lo), torch.where(below, hi, mid)
        return (lo + hi) / 2


# ---------------- losses ----------------
def grad(y, x):
    return torch.autograd.grad(y.sum(), x, create_graph=True)[0]


def sample_st(B):
    u = torch.rand(B, 2)
    return u.min(1).values, u.max(1).values


def loss_lag(model, B):
    s, t = sample_st(B)
    x = sample_xs(s)
    t.requires_grad_(True)
    y = model(x, s, t)
    return ((grad(y, t) - vel(y, t)) ** 2).mean()


def loss_eul(model, B):
    s, t = sample_st(B)
    x = sample_xs(s)
    s.requires_grad_(True); x.requires_grad_(True)
    y = model(x, s, t)
    ds, dx = torch.autograd.grad(y.sum(), (s, x), create_graph=True)
    return ((ds + dx * vel(x, s)) ** 2).mean()


def loss_sg(model, B):
    # diagonal: d_t F at t = s matches v_s(x)
    s = torch.rand(B)
    x = sample_xs(s)
    t = s.clone().requires_grad_(True)
    lv = ((grad(model(x, s, t), t) - vel(x, s)) ** 2).mean()
    # semi-group: F(x,s,t) vs stop-grad F(F(x,s,r),r,t), s < r < t
    u = torch.rand(B, 3).sort(1).values
    s, r, t = u[:, 0], u[:, 1], u[:, 2]
    x = sample_xs(s)
    with torch.no_grad():
        target = model(model(x, s, r), r, t)
    lsg = ((model(x, s, t) - target) ** 2).mean()
    return lv + lsg


LOSSES = {'lag': loss_lag, 'eul': loss_eul, 'sg': loss_sg}


# ---------------- export ----------------
NT = 41
QS = torch.tensor([0.9])   # set from --q in main()
TGRID = torch.linspace(0, 1, NT)


def exact_paths():
    return torch.stack([quantile_t(QS, float(t)) for t in TGRID], 1)   # (NQ, NT)


@torch.no_grad()
def trajectories(model, exact, backward=True):
    NQ = len(QS)
    x0, x1 = exact[:, 0], exact[:, -1]
    fwd, bwd = [], []
    for t in TGRID:
        tt = torch.full((NQ,), float(t))
        fwd.append(model(x0, torch.zeros(NQ), tt))       # F(x0, 0, t)
        if backward:
            bwd.append(model.inverse(x1, tt, torch.ones(NQ)))  # F^{-1}(x1; t, 1): the y with F(y, t, 1) = x1
    return (torch.stack(fwd, 1), torch.stack(bwd, 1)) if backward else torch.stack(fwd, 1)


def ckpt_steps(total):
    base = [0, 25, 50, 100, 200, 400, 700, 1000, 1500, 2000, 3000, 5000, 7500, 10000, 15000, 20000, 30000, 50000]
    return [k for k in base if k < total] + [total]


def eval_steps(total, n):
    """dense, log-spaced steps where the trajectories are exported (every step at the very start)"""
    g = {0, total} | {int(round(total ** (i / (n - 1)))) for i in range(n)}
    return sorted(k for k in g if k <= total)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--steps', type=int, default=20000)
    ap.add_argument('--batch', type=int, default=512)
    ap.add_argument('--lr', type=float, default=1e-3)
    ap.add_argument('--seed', type=int, default=0)
    ap.add_argument('--losses', nargs='+', default=['lag', 'eul', 'sg'])
    ap.add_argument('--out', default=os.path.join(HERE, 'flowmap_training.json'))
    ap.add_argument('--q', type=float, nargs='+', default=[0.9])
    ap.add_argument('--export-only', action='store_true')
    ap.add_argument('--n-eval', type=int, default=200, help='number of log-spaced export steps (training mode)')
    ap.add_argument('--nq', type=int, default=0, help='if > 0, export NQ evenly spaced quantiles (i+0.5)/NQ instead of --q')
    ap.add_argument('--no-bwd', action='store_true', help='skip the backward trajectories in the export')
    ap.add_argument('--decimals', type=int, default=3)
    ap.add_argument('--no-ckpt', action='store_true', help='do not (over)write the .pt checkpoints')
    args = ap.parse_args()
    global QS
    QS = (torch.arange(args.nq) + 0.5) / args.nq if args.nq > 0 else torch.tensor(args.q)
    os.makedirs(os.path.join(HERE, 'ckpt'), exist_ok=True)

    exact = exact_paths()
    steps = ckpt_steps(args.steps) if args.export_only else eval_steps(args.steps, args.n_eval)
    save = set(ckpt_steps(args.steps))   # .pt checkpoints only at these
    r3 = lambda T: [[round(float(v), args.decimals) for v in row] for row in T]
    out = {'t': [round(float(t), 4) for t in TGRID], 'q': QS.tolist(), 'steps': steps, 'exact': r3(exact), 'runs': {}}
    if os.path.exists(args.out):   # keep runs of losses not retrained now
        prev = json.load(open(args.out))
        if prev.get('steps') == steps:
            out['runs'] = {k: v for k, v in prev['runs'].items() if k not in args.losses}

    if args.export_only:
        for name in args.losses:
            run = {'fwd': [], 'bwd': [], 'err_fwd': [], 'err_bwd': [], 'loss': []}
            model = FlowMap()
            for step in steps:
                model.load_state_dict(torch.load(os.path.join(HERE, 'ckpt', f'{name}_{step}.pt')))
                f, b = trajectories(model, exact)
                run['fwd'].append(r3(f)); run['bwd'].append(r3(b))
                run['err_fwd'].append(round((f - exact).abs().mean().item(), 4))
                run['err_bwd'].append(round((b - exact).abs().mean().item(), 4))
            out['runs'][name] = run
        json.dump(out, open(args.out, 'w'), separators=(',', ':'))
        print('wrote', os.path.abspath(args.out)); return

    for name in args.losses:
        torch.manual_seed(args.seed)   # same initial network for every loss
        model = FlowMap()
        opt = torch.optim.Adam(model.parameters(), lr=args.lr)
        sched = torch.optim.lr_scheduler.CosineAnnealingLR(opt, args.steps, eta_min=args.lr * 0.02)
        run = {'fwd': [], 'loss': []} if args.no_bwd else {'fwd': [], 'bwd': [], 'loss': []}
        ema, t0, steps_set = None, time.time(), set(steps)
        for step in range(args.steps + 1):
            if step in steps_set:
                if args.no_bwd:
                    run['fwd'].append(r3(trajectories(model, exact, backward=False)))
                else:
                    f, b = trajectories(model, exact)
                    run['fwd'].append(r3(f)); run['bwd'].append(r3(b))
                run['loss'].append(None if ema is None else round(ema, 5))
            if step in save and not args.no_ckpt:
                torch.save(model.state_dict(), os.path.join(HERE, 'ckpt', f'{name}_{step}.pt'))
                f, b = trajectories(model, exact)
                ef, eb = (f - exact).abs().mean().item(), (b - exact).abs().mean().item()
                print(f'[{name}] step {step:6d}  loss {ema if ema is not None else float("nan"):.4e}  '
                      f'|fwd err| {ef:.4f}  |bwd err| {eb:.4f}  ({time.time() - t0:.0f}s)', flush=True)
            if step == args.steps:
                break
            loss = LOSSES[name](model, args.batch)
            opt.zero_grad(); loss.backward()
            torch.nn.utils.clip_grad_norm_(model.parameters(), 10.0)
            opt.step(); sched.step()
            ema = loss.item() if ema is None else 0.98 * ema + 0.02 * loss.item()
        out['runs'][name] = run
        json.dump(out, open(args.out, 'w'), separators=(',', ':'))
    print('wrote', os.path.abspath(args.out))


if __name__ == '__main__':
    main()
