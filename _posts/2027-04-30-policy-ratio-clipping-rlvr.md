---
layout: distill
title: "Policy Ratio Clipping in LLM RLVR: From PPO, GRPO, and DAPO to veRL"
description: This post analyzes four-quadrant importance ratio bounds in LLM RLVR and explains why vanilla PPO leaves negative-advantage outliers unclipped. It traces how Dual-Clip PPO became an always-on default in veRL while remaining opt-in across six other open-source frameworks, and examines three regimes where a fixed c = 3.0 cap breaks down.
date: 2027-04-30
future: true
htmlwidgets: true

# Anonymize when submitting for double-blind review
authors:
  - name: Anonymous

# Must match the exact filename of this blogpost
bibliography: 2027-04-30-policy-ratio-clipping-rlvr.bib

# Table of contents (names must match section headings below)
toc:
  - name: Why Vanilla PPO Leaves One Side Unclipped
  - name: When the Restorative Gradient Explodes
  - name: Why Dual-Clip Caps Q4 and Leaves Q2 Open
  - name: Seven Frameworks, One Silent Default, and Where Fixed Caps Fail
  - name: Practical Checklist
---

Open `verl/trainer/ppo/core_algos.py` in `veRL` and inspect the policy loss registered as `"vanilla"`:

```python
# verl/trainer/ppo/core_algos.py
@register_policy_loss("vanilla")
def compute_policy_loss_vanilla(...):
    clip_ratio_c = config.get("clip_ratio_c", 3.0)
    assert clip_ratio_c > 1.0
    ...
    clip_pg_losses1 = torch.maximum(pg_losses1, pg_losses2)
    pg_losses3 = -advantages * clip_ratio_c
    clip_pg_losses2 = torch.minimum(pg_losses3, clip_pg_losses1)
    pg_losses = torch.where(advantages < 0, clip_pg_losses2, clip_pg_losses1)
```

There is no disable flag. Running PPO, GRPO <d-cite key="shao2024deepseekmath"></d-cite>, or DAPO <d-cite key="yu2025dapo"></d-cite> under `veRL`'s `"vanilla"` loss unconditionally applies Dual-Clip PPO <d-cite key="ye2020mastering"></d-cite> at `clip_ratio_c = 3.0`, capping negative-advantage tokens whose ratio exceeds $$3.0$$ unless you pass a sentinel like `1e9`. A code audit of seven open-source LLM RL frameworks (`veRL`, `OpenRLHF`, `slime`, `AReaL`, `ROLL`, `SkyRL`, `NVIDIA NeMo RL`) <d-cite key="pan2026frameworks"></d-cite> shows that all seven implement this exact branch, yet only `veRL` turns it on by default.

Why did a 2020 safeguard from distributed game RL end up in every major LLM RL codebase, and where does a fixed $$c = 3.0$$ cap break down?

## Why Vanilla PPO Leaves One Side Unclipped

In PPO-Clip <d-cite key="schulman2017proximal"></d-cite> and GRPO <d-cite key="shao2024deepseekmath"></d-cite>, each token $$y_t$$ contributes a clipped surrogate parameterized by the importance ratio $$r_t(\theta)$$ and advantage $$\hat{A}_t$$:

$$
L^{\text{CLIP}}_t(\theta) = \min\!\Big(r_t(\theta)\,\hat{A}_t,\; \mathrm{clip}\big(r_t(\theta),\, 1 - \epsilon_{\text{low}},\, 1 + \epsilon_{\text{high}}\big)\,\hat{A}_t\Big), \qquad r_t(\theta) = \frac{\pi_\theta(y_t \mid x, y_{<t})}{\pi_{\theta_{\text{old}}}(y_t \mid x, y_{<t})}.
$$

Vanilla PPO sets $$\epsilon_{\text{low}} = \epsilon_{\text{high}} = \epsilon$$ (typically $$0.2$$). Because `clip(r, 1 - eps, 1 + eps)` looks symmetric around $$r_t = 1$$, it is easy to assume PPO clips equally in all directions. The outer $$\min(\cdot,\cdot)$$ makes it a pessimistic lower bound instead, dividing the $$(r_t, \hat{A}_t)$$ plane centered at $$(1, 0)$$ into two clipped quadrants and two unclipped ones.

When $$\pi_\theta$$ moves in the direction favored by $$\hat{A}_t$$, the outer $$\min$$ selects the clipped branch and zeroes the gradient. In **Q1** ($$\hat{A}_t > 0,\; r_t > 1 + \epsilon_{\text{high}}$$), $$(1+\epsilon_{\text{high}})\hat{A}_t < r_t \hat{A}_t$$; in **Q3** ($$\hat{A}_t < 0,\; r_t < 1 - \epsilon_{\text{low}}$$), multiplying negative $$\hat{A}_t$$ by the larger ratio $$1 - \epsilon_{\text{low}} > r_t$$ produces a more negative value.

When $$\pi_\theta$$ moves *against* $$\hat{A}_t$$, $$\min$$ keeps the unclipped term $$r_t \hat{A}_t$$ active. In **Q2** ($$\hat{A}_t > 0,\; r_t < 1 - \epsilon_{\text{low}}$$), a good token lost probability: at $$\epsilon = 0.2$$ and $$\hat{A}_t = +1$$, a token at $$r_t = 0.7$$ evaluates to $$\min(0.7, 0.8) = 0.7$$ with slope $$+1$$. In **Q4** ($$\hat{A}_t < 0,\; r_t > 1 + \epsilon_{\text{high}}$$), a bad token gained probability: at $$\hat{A}_t = -1$$ and $$r_t = 1.4$$, it evaluates to $$\min(-1.4, -1.2) = -1.4$$ with slope $$-1$$.

Schulman et al. <d-cite key="schulman2017proximal"></d-cite> left Q2 and Q4 unclipped deliberately. Across multi-epoch mini-batch updates, shared weights couple tokens from different prompts. If mini-batch 1 accidentally raises a bad token's probability in prompt B from $$0.10$$ to $$0.15$$ ($$r_t = 1.5$$) before mini-batch 2 visits prompt B, four-sided clipping at $$1.2$$ would trap that token in a zero-gradient dead zone. Leaving Q2 and Q4 unclipped preserves a restorative gradient that pulls $$r_t$$ back toward the trust region. In PyTorch implementations, minimizing `pg_loss = -L_CLIP` flips $$\min$$ to `torch.maximum(-advantages * ratio, -advantages * clipped_ratio)`, so Q2 and Q4 correspond to the regions where `-advantages * ratio` is strictly larger.

GRPO <d-cite key="shao2024deepseekmath"></d-cite> inherits this exact geometry, except it broadcasts one group-normalized outcome advantage $$\hat{A}_i = (R_i - \mathrm{mean}(\mathbf{R})) / \mathrm{std}(\mathbf{R})$$ across every token in response $$i$$. Every incorrect reasoning trace places thousands of tokens into $$\hat{A}_t < 0$$ at once, widening exposure to Q4.

## When the Restorative Gradient Explodes

Vanilla PPO assumes fresh on-policy rollouts at the start of an epoch ($$r_t = 1.0$$), with only modest drift across mini-batches. Large-scale RL breaks that assumption in two regimes.

The first regime is asynchronous rollout staleness. In decoupled actor-learner systems, rollout workers sample from weights $$\pi_{\theta_{\text{old}}}$$ that lag several gradient steps behind $$\pi_\theta$$. Distributed MOBA training encountered this first <d-cite key="ye2020mastering"></d-cite>, and asynchronous agentic LLM stacks such as `AReaL` <d-cite key="zhao2026entr"></d-cite> encounter it whenever long multi-turn rollouts overlap with parameter updates. If a token's probability triples between rollout and update ($$0.05 \to 0.15$$), it enters training at $$r_t = 3.0$$ on step 0.

The second regime is train-inference engine mismatch in LLM RLVR. Even in synchronous single-step GRPO, rollouts execute on inference engines (`vLLM` or `SGLang`, often with FP8 KV caches and fused sampling kernels), whereas gradients run on `FSDP` or `Megatron-LM` in BF16 or FP32. Non-associative attention reductions and MoE top-$$k$$ router flips introduce log-probability drift between $$\pi_{\text{infer}}$$ and $$\pi_{\text{train}}$$ <d-cite key="minimax2025m1"></d-cite>, <d-cite key="deepseek2025v32"></d-cite>. Because $$r_t = \exp(\log \pi_{\text{train}} - \log \pi_{\text{infer}})$$, small log-prob errors amplify exponentially: a $$2.3$$-nat gap on a low-probability token ($$10^{-4}$$ vs. $$10^{-3}$$) puts it at $$r_t = 10$$ on step 0, and $$3.0$$ nats pushes it past $$r_t \approx 20$$. Recomputing `old_log_probs` on the training backend hides this mismatch from $$r_t$$ at the cost of silent off-policy bias; using rollout log-probs directly sends those outliers straight into Q4.

OpenAI Five avoided Q4 blow-ups with vanilla PPO because it aggregated roughly $$2.95\text{M}$$-timestep batches in a near-synchronous loop on a single numerical stack, keeping $$r_t \approx 1$$ and diluting rare outliers across millions of frames. Asynchronous MOBA <d-cite key="ye2020mastering"></d-cite>, asynchronous LLM stacks <d-cite key="zhao2026entr"></d-cite>, and split-engine RLVR all inject large off-policy ratios into far smaller mini-batches.

When a negative-advantage token lands deep in Q4, differentiating $$r_t(\theta) = \exp(\log \pi_\theta - \log \pi_{\theta_{\text{old}}})$$ gives the parameter-space gradient:

$$
\nabla_\theta \big(r_t(\theta)\,\hat{A}_t\big) = \hat{A}_t \cdot \nabla_\theta r_t(\theta) = r_t(\theta)\,\hat{A}_t\,\nabla_\theta \log \pi_\theta(y_t \mid x, y_{<t}).
$$

The $$r$$-space slope $$\hat{A}_t$$ is constant, but the parameter-space weight $$r_t(\theta)\hat{A}_t$$ grows linearly with $$r_t$$ without bound. Ten mismatched tokens at $$r_t = 20$$ in a 4,096-token trace carry the gradient weight of 200 on-policy tokens, spiking gradient norms and corrupting Adam's second-moment estimates.

Drag the probe $$r^*$$ to $$4.0$$ with $$A = -1.0$$ below to compare vanilla PPO (dashed) against Dual-Clip at $$c = 3.0$$, or switch presets to inspect $$L(r, A)$$ and $$\partial L / \partial r$$.

<div class="l-page">
  <iframe
    src="{{ 'assets/html/2027-04-30-policy-ratio-clipping-rlvr/quadrant_explorer.html' | relative_url }}"
    frameborder="0"
    scrolling="auto"
    height="640px"
    width="100%"
  ></iframe>
</div>

## Why Dual-Clip Caps Q4 and Leaves Q2 Open

| Quadrant | $$\hat{A}_t$$ | $$r_t(\theta)$$ | Vanilla PPO | Surrogate & Param-Space Weight | Role |
| :--- | :---: | :---: | :--- | :--- | :--- |
| **Q1** | $$> 0$$ | $$> 1 + \epsilon_{\text{high}}$$ | Clipped at $$(1+\epsilon_{\text{high}})\hat{A}_t$$ | Bounded above; weight $$0$$ | Caps positive overshoot |
| **Q2** | $$> 0$$ | $$< 1 - \epsilon_{\text{low}}$$ | Unclipped ($$r_t \hat{A}_t$$) | Bounded in $$[0, (1-\epsilon_{\text{low}})\hat{A}_t]$$; weight $$\to 0$$ | Self-damping restorative gradient |
| **Q3** | $$< 0$$ | $$< 1 - \epsilon_{\text{low}}$$ | Clipped at $$(1-\epsilon_{\text{low}})\hat{A}_t$$ | Bounded above; weight $$0$$ | Limits negative suppression |
| **Q4** | $$< 0$$ | $$> 1 + \epsilon_{\text{high}}$$ | Unclipped ($$r_t \hat{A}_t$$) | Unbounded below ($$\to -\infty$$); weight $$\to -\infty$$ | Restorative near $$1$$; explodes for $$r_t \gg 1$$ |

Q1 and Q3 are already clipped, and Q2 cannot diverge because probabilities are non-negative ($$r_t \ge 0$$): its surrogate remains in $$[0, (1-\epsilon_{\text{low}})\hat{A}_t]$$ and its gradient weight $$r_t \hat{A}_t \to 0$$ as $$r_t \to 0$$. **Q4 is the only unbounded quadrant.**

Dual-Clip PPO <d-cite key="ye2020mastering"></d-cite> caps Q4 with a floor $$c\,\hat{A}_t$$ ($$c > 1$$, commonly $$3.0$$) whenever $$\hat{A}_t < 0$$:

$$
L^{\text{Dual-Clip}}_t(\theta) = \mathbb{I}(\hat{A}_t \ge 0)\, L^{\text{CLIP}}_t(\theta) + \mathbb{I}(\hat{A}_t < 0)\, \max\!\big(L^{\text{CLIP}}_t(\theta),\; c\,\hat{A}_t\big).
$$

In PyTorch minimization form, the inner $$\max$$ becomes `torch.minimum(clip_pg_losses1, -advantages * clip_ratio_c)` under `torch.where(advantages < 0, ...)`. Outside the region $$\hat{A}_t < 0,\; r_t > c$$, both the objective and its gradient match vanilla PPO exactly; mild drift in $$(1+\epsilon_{\text{high}}, c]$$ retains its restorative gradient, while spikes past $$c$$ drop to zero.

Global gradient norm clipping (`max_grad_norm = 1.0`) cannot substitute for per-token Q4 clipping because it acts *after* batch summation. In a 4,096-token batch with 4,095 normal tokens near $$r_t \approx 1$$ and one outlier at $$r_t = 500$$, $$\hat{A}_t = -1$$, that single token dominates the batch gradient. Rescaling the summed vector to norm $$1.0$$ preserves the outlier's direction while dividing the effective step size of the other 4,095 tokens by roughly $$500$$, a failure mode often called batch hijacking. Dual-Clip removes the outlier before summation.

Counting the active bounds makes this design choice clear: vanilla PPO and GRPO clip two quadrants (Q1 and Q3), and Dual-Clip PPO adds a third bound on Q4 while leaving the naturally bounded Q2 quadrant open. Four-quadrant hard clipping, such as ABC-GRPO <d-cite key="liu2026abcgrpo"></d-cite>, adds a fourth floor on Q2 as a trust-region trade-off between Q2 recovery and update variance rather than a divergence guard, since Q2 is already bounded below by $$0$$ and cannot explode.

Q4 Dual-Clip is orthogonal to two other clipping mechanisms widely used in RLVR. DAPO's Clip-Higher <d-cite key="yu2025dapo"></d-cite> sets $$\epsilon_{\text{high}} > \epsilon_{\text{low}}$$ (for example, $$0.28$$ vs. $$0.20$$) to widen Q1 for low-probability positive tokens and slow entropy collapse, while Park et al. <d-cite key="park2025cliplow"></d-cite> formalize the Q3 counterpart (Clip-Low increases entropy; Clip-High decreases it). Neither bounds Q4. CISPO <d-cite key="minimax2025m1"></d-cite> takes a different approach, clipping a detached importance weight that multiplies $$\log \pi_\theta$$:

$$
\mathcal{J}_{\text{CISPO}}(\theta) = \mathrm{sg}\!\Big(\mathrm{clip}\big(r_t(\theta),\, 1 - \epsilon_{\text{low}},\, 1 + \epsilon_{\text{high}}\big)\Big)\,\hat{A}_t \log \pi_\theta(y_t \mid x, y_{<t}).
$$

In deep Q4 ($$\hat{A}_t < 0,\; r_t > c > 1 + \epsilon_{\text{high}}$$), vanilla PPO has an unbounded gradient $$r_t \hat{A}_t \nabla_\theta \log \pi_\theta$$; Dual-Clip PPO has gradient $$0$$, acting as a circuit breaker with a dead zone; and CISPO keeps a bounded weight $$(1+\epsilon_{\text{high}})\hat{A}_t \nabla_\theta \log \pi_\theta$$, yielding an $$O(1/r_t)$$ slope in $$r$$-space without a dead zone.

## Seven Frameworks, One Silent Default, and Where Fixed Caps Fail

An audit of seven open-source LLM RL frameworks <d-cite key="pan2026frameworks"></d-cite> (`veRL`, `OpenRLHF`, `slime`, `AReaL`, `ROLL`, `SkyRL`, `NVIDIA NeMo RL`) shows the same Q4 Dual-Clip branch in every codebase, paired with one asymmetric default. `veRL` enables `clip_ratio_c = 3.0` out of the box (logging `ppo/pg_clipfrac_lower`). The other six (`OpenRLHF` `--actor.dual_clip`, `slime` `--eps-clip-c`, `AReaL` `c_clip`, `ROLL` `dual_clip_loss`, `SkyRL` `policy_loss_type="dual_clip"`, `NVIDIA NeMo RL` `ratio_clip_c`) leave it off by default in their core loss functions, though `AReaL` commonly sets `c_clip = 3.0` in its asynchronous recipes.

Running identical GRPO or DAPO hyperparameters in `veRL` versus `OpenRLHF` or `slime` therefore optimizes different Q4 objectives. `veRL` keeps `clip_ratio_c = 3.0` on by default as a crash guard; the other stacks expose explicit flags for clean ablations. Click any row below to inspect parameter names, minimization formulas, and upstream PyTorch code.

<div class="l-page">
  <iframe
    src="{{ 'assets/html/2027-04-30-policy-ratio-clipping-rlvr/framework_matrix.html' | relative_url }}"
    frameborder="0"
    scrolling="auto"
    height="580px"
    width="100%"
  ></iframe>
</div>

Universal code support does not make a fixed $$c = 3.0$$ cap universally optimal. Three regimes show where a static cutoff breaks down.

In near-on-policy GRPO, $$c = 3.0$$ is too loose. With small mini-batch counts, ratios rarely reach $$3.0$$, so Dual-Clip stays idle while GRPO's sequence-level advantage stamps $$\hat{A}_t < 0$$ onto hundreds of valid intermediate tokens in every incorrect trace. Liu and Chen (ABC-GRPO) <d-cite key="liu2026abcgrpo"></d-cite> show that unclipped Q4 updates across $$r_t \in (1.2, 3.0]$$ still collapse entropy and Pass@$$k$$ diversity; using uniform bounds $$\varepsilon_1 = \varepsilon_2 = \varepsilon_3 = \varepsilon_4 = 0.2$$ (a Q4 cap of $$c = 1.2$$ and a Q2 floor of $$0.8$$) outperforms fixed $$c = 3.0$$. In their Qwen3-4B ablation (Table 4), bounding Q4 alone at $$c = 1.2$$ recovers roughly 72% of ABC-GRPO's Pass@64 gain ($$+7.8$$ of $$+10.9$$), whereas bounding Q2 alone without Q4 reduces Avg@64 by $$1.9$$ points.

Under heavy asynchronous staleness, fixed $$c = 3.0$$ creates dead zones and ignores token entropy. When many negative tokens exceed $$3.0$$, zeroing their gradients slows recovery from stale rollouts. Zhao et al. (ENTR) <d-cite key="zhao2026entr"></d-cite> show that off-policy log-ratio drift scales with local token entropy $$H_t$$: a global threshold lets low-entropy engine mismatch slip through while prematurely clipping high-entropy exploration tokens. Entropy-normalized trust regions replace the static cutoff with an entropy-scaled bound.

When an entire negative trajectory has drifted off-policy, token-level capping acts at the wrong granularity. DeepSeek-V3.2 <d-cite key="deepseek2025v32"></d-cite> uses negative-only Off-Policy Sequence Masking: if $$\hat{A} < 0$$ and sequence-level $$\mathbb{D}_{\mathrm{KL}}(\pi_{\text{old}} \,\|\, \pi_\theta)$$ exceeds a threshold, the entire sequence loss is zeroed, because updating on the remaining tokens under a mismatched prefix distribution is still harmful. Positive sequences remain unmasked so rare high-reward discoveries are preserved.

Fixed $$c = 3.0$$ works well as a cheap circuit breaker against Q4 spikes. Once the bottleneck shifts to coarse credit assignment, heavy staleness, or long-horizon drift, tighter bounds, entropy scaling, or sequence-level masking are needed instead.

## Practical Checklist

1. Log Q1 (`clip_high`), Q3 (`clip_low`), and Q4 (`dual_clip_frac`, or `ppo/pg_clipfrac_lower` in `veRL`) separately; a combined `clipfrac` hides Q4. In clean synchronous GRPO, `dual_clip_frac` stays near $$0$$; bursts of $$10^{-4}\text{–}10^{-3}$$ point to kernel or router-flip outliers; sustained values above $$1\%$$ indicate that staleness or engine drift is silencing negative feedback.
2. Match and report the full triple $$(\epsilon_{\text{low}}, \epsilon_{\text{high}}, c)$$ before comparing `veRL` against any opt-in framework (`OpenRLHF`, `slime`, `AReaL`, `ROLL`, `SkyRL`, `NVIDIA NeMo RL`) <d-cite key="pan2026frameworks"></d-cite>.
3. Tune $$\epsilon_{\text{low}}$$ and $$\epsilon_{\text{high}}$$ for exploration and entropy <d-cite key="yu2025dapo"></d-cite>, <d-cite key="park2025cliplow"></d-cite>, and choose the Q4 guard independently for your regime: tight Q4 bounds for near-on-policy GRPO <d-cite key="liu2026abcgrpo"></d-cite>, entropy-normalized bounds for heavy asynchronous staleness <d-cite key="zhao2026entr"></d-cite>, negative-only sequence KL masking for long-horizon rollouts <d-cite key="deepseek2025v32"></d-cite>, or CISPO to avoid dead zones <d-cite key="minimax2025m1"></d-cite>.
4. Check the 99.9th percentile and max of $$\log \pi_{\text{train}} - \log \pi_{\text{infer}}$$ on step 0 before tuning $$c$$. If FP8 kernels or MoE router flips already produce $$r_t > 3.0$$ before any gradient step, tightening $$c$$ only masks the bug; fix precision alignment, router replay, or engine-boundary importance-sampling correction first.

```python
# Track Q1, Q3, and Q4 clip fractions separately
log_ratio = log_probs - old_log_probs
ratio = torch.exp(log_ratio)

q1_clip_frac = ((advantages > 0) & (ratio > 1.0 + eps_high)).float().mean()
q3_clip_frac = ((advantages < 0) & (ratio < 1.0 - eps_low)).float().mean()
q4_dual_clip_frac = ((advantages < 0) & (ratio > clip_ratio_c)).float().mean()
step0_ratio_p999 = torch.quantile(ratio.detach().float(), 0.999)
```
