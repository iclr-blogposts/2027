---
layout: distill
title: "Run the Zero Control First"
description: >-
  Reproducing an ML paper usually starts with the proposed method: can we get the
  headline numbers to rerun? Across five NeurIPS 2026 papers (on dueling
  bandits, synthetic gradients, linear recurrences, contextual recommendation,
  and preference-based MCMC), the more revealing question was whether the
  benchmark ruler was calibrated at all. Cheap controls like uniform-random
  policies, zero-vector gradient estimators, symmetric hyperparameter grids,
  held-out seeds, ratio plots, and one exact computation pointed to the right
  question in each case. Two claims held up to two decimal places or machine
  precision, one theorem held while its log-scale plot hid a finite-width gap,
  and two headline gains did not survive equal tuning or fresh seeds.
date: 2027-04-30
future: true
htmlwidgets: true
hidden: true

authors:
  - name: Anonymous

bibliography: 2027-04-30-run-the-zero-control-first.bib

toc:
  - name: Four Cheap Controls
  - name: When Baselines Never Leave Random Play
    subsections:
      - name: Constrained MLE Wakes the Rivals
      - name: Asymmetric vs Symmetric Tuning
  - name: When Zero Beats the Metric
    subsections:
      - name: Shrinkage Under an Adaptive Optimizer
      - name: Selecting Hyperparameters on the Reported Seeds
  - name: Log Axes, Finite Width, and a Heavy-Tail Trap
    subsections:
      - name: Dividing Out the Asymptotic Curve
      - name: How Undersampling Fooled Us First
  - name: What Surviving Every Control Looks Like
    subsections:
      - name: Beating the Perceptron Floor in Contextual Recommendation
      - name: Solving the Exact Markov Kernel in Preference Sampling
  - name: Scope and Limitations
  - name: A Pre-Flight Protocol for Empirical Claims
---

<style>
  html[data-theme="dark"] figcaption,
  html[data-theme="dark"] .caption { color: var(--global-text-color); }
  html[data-theme="dark"] d-article figure img { background: #ffffff; border-radius: 8px; padding: 0.5rem; }
  [id^="fig-"], [id^="tab-"] { scroll-margin-top: 5rem; }
  d-article table { width: 100%; border-collapse: collapse; margin: 1.2rem 0; font-size: 0.92rem; }
  d-article th, d-article td { padding: 0.5rem 0.65rem; border-bottom: 1px solid rgba(128, 128, 128, 0.25); text-align: left; vertical-align: top; }
  d-article th { font-weight: 600; background: rgba(128, 128, 128, 0.08); }
  d-article td.num, d-article th.num { font-variant-numeric: tabular-nums; white-space: nowrap; }
</style>

We set out to reproduce central quantitative claims from five recent NeurIPS 2026 papers (on dueling bandits, synthetic gradients, linear recurrences, contextual recommendation, and preference-based MCMC), writing independent implementations for all five and checking against author code whenever a repo was public. Going in, we expected to spend most of our time chasing subtle implementation bugs or matching obscure hyperparameters. Instead, what surprised us was how often the benchmark ruler itself was uncalibrated, and how little it took to spot it.

On a 30-arm dueling bandit run for $$T = 2{,}000$$ rounds, picking two arms uniformly at random accumulates a mean regret of $$2{,}407 \pm 40.5$$ across 100 instances. In Figure 1(a) of Ben Yahmed et al.'s NeurIPS 2026 paper introducing GINOP <d-cite key="benyahmed2026complexity"></d-cite>, the published curve for the baseline MaxInP <d-cite key="saha2021optimal"></d-cite> ends at $$2{,}385 \pm 10$$<d-footnote>No numerical table accompanies Figure 1(a) in <d-cite key="benyahmed2026complexity"></d-cite>. Calibrating pixel coordinates on the six horizontal gridlines of the raster plot (residual \\(0.4\\) pixels, or \\(4.36\\) regret units per pixel) places the \\(t = 2{,}000\\) markers at \\(405\\) for GINOP, \\(1{,}317\\) for FGTS.CDB, \\(2{,}145\\) for CoLSTIM, and \\(2{,}385\\) for MaxInP.</d-footnote>. One of the three baselines in the plot never beat blind guessing.

In a second NeurIPS 2026 paper, Zhang, Tang, and Koyejo <d-cite key="zhang2026backprop"></d-cite> report that synthetic gradient propagation (`sgprop`) cuts per-sample gradient MSE by $$18\times$$ compared to backpropagation on a noisy-reward MNIST bandit ($$21.0 \times 10^{-3}$$ vs $$380 \times 10^{-3}$$). Running their released repo (`fb5c6e6`) reproduces the direction of that gap (it comes out at $$43\text{–}50\times$$ in their code), until you test a dummy estimator $$\hat{g} \equiv \mathbf{0}$$ that outputs zeros on every step without reading the input. On `sgprop`'s own training run, that zero vector scores an MSE $$19\times$$ lower than `sgprop`; on backpropagation's run, it scores $$480\times$$ lower than backpropagation.

We know by now that deep RL is sensitive to seeds <d-cite key="henderson2018deep"></d-cite>, NLP baselines suffer from unequal tuning <d-cite key="dodge2019show"></d-cite>, and benchmarks carry hidden variance <d-cite key="bouthillier2021accounting,sculley2018winners"></d-cite>. Even so, when you start a reproduction, the instinct is still to code up the proposed method and see if the main table reruns. Across these five papers, putting a degenerate control on the plot *first* pointed us to the right question in every case.

## Four Cheap Controls

You don't need a big compute budget or an elaborate ablation to catch these failure modes. Four quick checks, most of them a few lines of code, decided whether each claim held up, failed to replicate, or needed a sharper explanation. Only two of the five cases used a literal zero control; the others used the same idea of a reference point with known behaviour:

1. **Zero-skill policy floors:** Run a uniform-random policy (or, where scale invariance applies, the infinite-regularisation perceptron limit) to make sure the baselines are actually learning before crediting any gap to a new method.
2. **Zero-vector and rescaled estimators:** Check $$\hat{g} \equiv \mathbf{0}$$ and scalar rescalings $$c\,\hat{g}$$ with $$c \in [0, 1]$$ to see if a proxy loss is rewarding signal quality or just shrinking norms.
3. **Symmetric tuning and held-out seeds:** Give every baseline the same hyperparameter grid as the proposed method, then evaluate the winners on fresh random seeds to separate real gains from selection noise.
4. **Ratio plots and tail-share checks:** Divide Monte Carlo estimates by their claimed asymptotic curve, and print the share of the sample mean carried by the top $$1\%$$ of draws. Log axes can hide finite-width gaps, and heavy tails can trigger false alarms.

<div id="tab-summary"></div>

| Paper (NeurIPS 2026) | Claimed Comparison | Cheap Control Applied | Outcome |
| :--- | :--- | :--- | :--- |
| Ben Yahmed et al. <d-cite key="benyahmed2026complexity"></d-cite> (`GINOP`) | Regret $$\approx 400$$ vs $$1{,}330\text{–}2{,}400$$ for 3 dueling-bandit rivals ($$T=2{,}000$$) | Uniform-random pair floor ($$2{,}407$$) and equal 4-point exploration grid over 100 paired instances | **Not reproduced as stated.** Constrained MLE cuts baseline regret by $$2\text{–}4\times$$; under equal tuning GINOP leads FGTS.CDB by only $$1.6\times$$ (claim needs $$2\times$$), and its edge over MaxInP depends on MaxInP's unstated warm-up. |
| Zhang et al. <d-cite key="zhang2026backprop"></d-cite> (`sgprop`, Table 4) | Reward $$0.602$$ vs $$0.521$$ and $$18\times$$ lower gradient MSE than backprop (3 seeds) | Constant-zero gradient $$\hat{g} \equiv \mathbf{0}$$ and 7 fresh seeds held out from the `sg_lr` sweep | **Not reproduced.** Zero vector gets $$19\times$$ lower MSE than `sgprop`; the reward gain does not replicate on fresh seeds (paired gap over 10 seeds $$-0.055 \pm 0.037$$, `sgprop` ahead on 5 of 10). |
| Seleznova <d-cite key="seleznova2026infinite"></d-cite> (Linear recurrences) | Signal energy $$Q_{n,k}$$ at $$k = c\sqrt{n}$$ follows $$\psi(c) = \frac{2}{c^2}\sinh(c^2/2)$$ for $$n \in [100, 2000]$$ | Ratio $$Q_{n,k}/\psi(c)$$ against exact finite-$$n$$ Theorem 2.1, plus top-$$1\%$$ tail share over $$10^5$$ draws | **Theorem holds; profile gap at $$c \approx 4$$.** The exact Theorem 2.1 values sit $$11\text{–}37\%$$ below $$\psi(c)$$ at the paper's widths, and Monte Carlo agrees with the exact values. |
| Sakaue <d-cite key="sakaue2026projectionfree"></d-cite> (`CoRectron-L`) | Regret $$6.351$$ vs $$15.34$$ (ONS) and $$15.40$$ (OGD) on 10-choose-5 recommendation | Large-regularisation first-order perceptron limit ($$c = 10^3$$) across all 3 methods | **Reproduced ($$6.33$$ vs $$15.34, 15.41$$).** Control shows ONS and OGD are indistinguishable from a plain perceptron ($$15.41$$); only CoRectron-L clearly breaks below it. |
| Smogorghevski et al. <d-cite key="smogorghevski2026metropolis"></d-cite> (`Pref-MH`) | Cumulative TV falls to $$\approx 0.04$$ for $$N \in \{1,2,4\}$$ votes while plug-in MH stalls at $$0.52, 0.38, 0.22$$ | Exact $$241 \times 241$$ Markov transition matrix stationary distribution $$\pi_\infty P = \pi_\infty$$ | **Reproduced to machine precision.** Pref-MH has $$\mathrm{TV}_\infty \approx 10^{-15}$$; plug-in plateaus equal exact stationary bias ($$0.525, 0.374, 0.224$$). |

<div class="caption">
  <b>Table 1.</b> Summary of the five NeurIPS 2026 empirical claims, the calibration control applied to each setup, and the resulting verdict.
</div>

---

## When Baselines Never Leave Random Play

In Ben Yahmed, Abeille, and Calauzènes's linear dueling-bandit benchmark <d-cite key="benyahmed2026complexity"></d-cite>, the learner picks two arms $$x_t, x'_t \in \mathcal{X} \subset \mathbb{R}^d$$ each round under the Bradley-Terry model <d-cite key="bradley1952rank"></d-cite>, observing $$y_t \sim \mathrm{Bernoulli}(\sigma(\langle \theta^*, x_t - x'_t \rangle))$$ with $$\sigma(u) = (1 + e^{-u})^{-1}$$ and $$\|\theta^*\|_2 \le S$$. Regret is measured against the best arm $$x^* = \arg\max_{x \in \mathcal{X}} \langle \theta^*, x \rangle$$:

$$
R_T = \sum_{t=1}^{T} \left( \langle \theta^*, x^* \rangle - \frac{\langle \theta^*, x_t \rangle + \langle \theta^*, x'_t \rangle}{2} \right).
$$

Ben Yahmed, Abeille, and Calauzènes <d-cite key="benyahmed2026complexity"></d-cite> propose GINOP, an optimistic algorithm whose pairwise bonus scales with the local Fisher information matrix $$H_t(\hat{\theta}_t) = \sum_{s=1}^{t-1} \dot{\sigma}((x_s - x'_s)^\top \hat{\theta}_t)(x_s - x'_s)(x_s - x'_s)^\top$$. In their linear benchmark ($$d = 10$$, $$S = 2$$, $$|\mathcal{X}| = 30$$ arms drawn from $$\{\pm 1/\sqrt{d}\}^d$$, $$T = 2{,}000$$, 20 trials), Figure 1(a) shows GINOP flattening near $$R_{2000} \approx 405$$, while FGTS.CDB <d-cite key="li2024feelgood"></d-cite> reaches $$1{,}317$$, CoLSTIM <d-cite key="bengs2022stochastic"></d-cite> reaches $$2{,}145$$, and MaxInP <d-cite key="saha2021optimal"></d-cite> climbs almost linearly to $$2{,}385$$. No code accompanies the paper.

### Constrained MLE Wakes the Rivals

Before tuning anything, we ran a policy that ignores feedback and picks two arms uniformly at random on every round. Across 100 shared instances, uniform random play scores $$R_{2000} = 2{,}406.9 \pm 404.8$$ (standard deviation; standard error of the mean $$\mathrm{SEM} = 40.5$$). The paper's plotted MaxInP curve ($$2{,}385$$) sits half a standard error away from blind guessing. Even CoLSTIM ($$2{,}145$$) recovers less than $$11\%$$ of the gap to zero regret.

Implementing MaxInP, CoLSTIM, and FGTS.CDB from their original specifications <d-cite key="saha2021optimal,bengs2022stochastic,li2024feelgood"></d-cite> with the exact constants listed in Appendix F of <d-cite key="benyahmed2026complexity"></d-cite> looks completely different. All three baselines learn rapidly and curve sublinearly: MaxInP drops from $$2{,}385$$ to $$822.7 \pm 15.4$$ ($$\mathrm{SEM}$$), CoLSTIM drops from $$2{,}145$$ to $$587.0 \pm 9.8$$, and FGTS.CDB drops from $$1{,}317$$ to $$619.7 \pm 32.5$$. FGTS.CDB samples its parameter by Langevin dynamics rather than fitting a constrained MLE, so the explanation below does not cover its gap; we don't know what caused it.

Why would MaxInP or CoLSTIM stall near random play in the paper's run? Because no author code is public, we can't inspect their script directly, so any diagnosis is a hypothesis. Still, one failure mode hit us immediately when we built our own solver. During the first few dozen rounds, pairwise comparisons are often linearly separable. If you fit an unregularised, unconstrained logistic MLE on separable data, $$\|\hat{\theta}_t\|_2$$ shoots off to infinity along a separating hyperplane and exploration freezes. Enforcing the problem's parameter-ball constraint $$\|\hat{\theta}\|_2 \le S$$ (solved via Newton steps with exact KKT bisection on the radial multiplier whenever the unconstrained iterate leaves the radius-$$S$$ ball, shared identically across GINOP, MaxInP, and CoLSTIM) eliminates the divergence.

### Asymmetric vs Symmetric Tuning

Fixing the baselines uncovered a second issue. The paper writes GINOP's exploration bonus up to proportionality, $$\omega_t^2 \propto \beta_t \|x - x'\|_{H_t^{-1}}^2$$, because the theoretical concentration factor $$\beta_t$$ is conservative by orders of magnitude. Any working implementation has to pick a numerical bonus multiplier $$w$$ in units of $$\sqrt{d \log T}$$. Appendix F states $$c_1 = \sqrt{d \log T}$$ (meaning $$w = 1$$) for CoLSTIM, while leaving GINOP's multiplier unstated.

Sweeping $$w \in \{0.05, 0.1, 0.25, 0.5, 1, 2\}$$ on 100 paired instances shows GINOP's regret swinging by $$6.8\times$$ across the grid, from $$197.0 \pm 73.8$$ (sd) at $$w = 0.25$$ up to $$1{,}343.4 \pm 226.9$$ at $$w = 2$$. At $$w = 1$$, the exact scale assigned to CoLSTIM, GINOP scores $$821.0 \pm 149.2$$ and loses to CoLSTIM on **99 of 100** instances.

<div class="l-page" id="fig-dueling">
  <iframe
    src="{{ 'assets/html/2027-04-30-run-the-zero-control-first/dueling_tuning.html' | relative_url }}"
    frameborder="0"
    scrolling="no"
    height="590px"
    width="100%"
  ></iframe>
</div>
<div class="caption">
  <b>Figure 1.</b> Interactive comparison on the 30-arm linear Bradley-Terry dueling bandit (\(d = 10, S = 2, T = 2{,}000\)) across 100 shared instances. Switch between tabs to compare (1) the paper's digitised endpoints against uniform random play, (2) un-tuned defaults at \(w = 1\), (3) tuning GINOP alone, and (4) giving every method the same hyperparameter grid. Use the pills in tabs 2–4 to vary GINOP's exploration scale \(w\).
</div>

Figure 1 separates the three comparison regimes cleanly:

- **Default constants (Setup A, $$w = 1$$):** CoLSTIM ($$587$$) and FGTS.CDB ($$620$$) both outperform GINOP ($$821$$), with CoLSTIM achieving lower regret on 99 of 100 instances.
- **Asymmetric tuning (Setup B, only GINOP tuned to $$w = 0.25$$):** GINOP falls to $$197$$, beating untuned CoLSTIM, FGTS.CDB, and MaxInP by $$3.0\times$$ to $$4.2\times$$ on 98 to 100 instances. This reproduces the qualitative ranking of Figure 1(a) in <d-cite key="benyahmed2026complexity"></d-cite>, though with baseline regrets $$2\text{–}4\times$$ lower than plotted there.
- **Symmetric tuning (Setup C, every method tuned on $$\{0.1, 0.25, 0.5, 1\}$$, and $$\eta \in \{0.25, 1, 4\}$$ for FGTS.CDB):** GINOP's lead over the strongest Thompson-sampling rival shrinks to $$1.6\times$$ (FGTS.CDB at $$\eta = 1$$ scores $$311$$ vs GINOP's $$197$$; 95% paired bootstrap CI on the ratio $$[1.3, 1.9]$$), below the $$2\times$$ the claim needs. MaxInP is harder to pin down. Without a warm-up, tuned MaxInP scored $$155$$ on one machine and $$221$$ on a rerun elsewhere, because a few trials lock onto a bad arm and the mean moves with floating-point noise; either way it sits level with GINOP. With the 300-round random warm-up used by Bengs et al. <d-cite key="bengs2022stochastic"></d-cite>, MaxInP scores $$418$$ and GINOP wins by $$2.3\times$$. The GINOP paper says neither which variant it ran nor how MaxInP was configured. One caveat on our own protocol: Setup C picks each method's constant on the same 100 instances it reports, which is the selection-on-reported-seeds problem we criticise in the next section. Every method gets the same advantage, so the comparison stays fair, but the absolute numbers are optimistic for all of them.

The ordering in Figure 1(a) is consistent with rival curves that were not learning and a tuning knob only GINOP got, a familiar example of the tuning-budget effect Dodge et al. <d-cite key="dodge2019show"></d-cite> documented for neural baselines.

---

## When Zero Beats the Metric

Zhang, Tang, and Koyejo <d-cite key="zhang2026backprop"></d-cite> argue that blending backpropagation with local synthetic-gradient predictors <d-cite key="jaderberg2017decoupled"></d-cite> ($$\lambda = 0.5$$) cuts gradient variance when rewards are noisy. In Table 4 (Appendix K.1), they train a `SparseNet` policy with REINFORCE and Adam <d-cite key="kingma2015adam"></d-cite> on a 10-way MNIST contextual bandit where binary rewards are flipped with probability $$0.4$$. Over 3 seeds at step 1,000, Table 4 reports two wins for `sgprop`:

1. Higher clean evaluation reward for `sgprop` than backpropagation ($$0.602 \pm 0.027$$ versus $$0.521 \pm 0.020$$).
2. An $$18\times$$ reduction in per-sample gradient-estimation MSE against the clean expected gradient ($$21.0 \pm 0.73$$ versus $$380 \pm 15$$, in units of $$10^{-3}$$).

The authors released full code (`github.com/jackyzyb/sgprop`, pinned at commit `fb5c6e6`), allowing direct inspection alongside an independent implementation written from the paper text.

### Shrinkage Under an Adaptive Optimizer

Let $$\bar{g} = \nabla_\theta \mathcal{J}_{\mathrm{clean}}(\theta)$$ denote the exact gradient of the clean objective averaged over 256 validation images, and let $$\hat{g}(x, r)$$ denote a single-sample stochastic gradient computed from one corrupted reward $$r$$. Table 4 evaluates gradient quality by the squared Euclidean error $$\mathrm{MSE}(\hat{g}) = \mathbb{E}[\|\hat{g} - \bar{g}\|_2^2]$$ across hidden-layer parameters.

Expanding that expectation for a rescaled estimator $$c\,\hat{g}$$ with scalar $$c \ge 0$$ reveals the flaw in the metric:

$$
\mathbb{E}\!\left[\|c\,\hat{g} - \bar{g}\|_2^2\right] = c^2\,\mathbb{E}\!\left[\|\hat{g}\|_2^2\right] - 2c\,\mathbb{E}\!\left[\langle \hat{g}, \bar{g} \rangle\right] + \|\bar{g}\|_2^2.
$$

Single-sample REINFORCE gradients with $$40\%$$ reward corruption are almost pure zero-mean variance. In the authors' code averaged over checkpoints 200 to 1,000, $$\mathbb{E}[\|\hat{g}_{\mathrm{BP}}\|_2^2] \approx 296.0 \times 10^{-3}$$, whereas the squared norm of the clean target gradient is tiny: $$\|\bar{g}\|_2^2 = 0.617 \times 10^{-3}$$ along the backpropagation trajectory and $$0.359 \times 10^{-3}$$ along the `sgprop` trajectory. Because $$\mathbb{E}[\|\hat{g}\|_2^2]$$ exceeds $$\|\bar{g}\|_2^2$$ by nearly three orders of magnitude, MSE is dominated by estimator norm.

Consider the dummy estimator $$\hat{g}_{\mathrm{zero}} \equiv \mathbf{0}$$, which outputs zeros for every weight and never looks at the image or reward. Its MSE equals $$\|\bar{g}\|_2^2$$, which depends on the trajectory it is measured along. On `sgprop`'s trajectory it is $$0.359 \times 10^{-3}$$, **$$19\times$$ lower** than `sgprop` at its chosen synthetic-gradient learning rate ($$6.85 \times 10^{-3}$$). On backpropagation's trajectory it is $$0.617 \times 10^{-3}$$, **$$480\times$$ lower** than backpropagation ($$296.1 \times 10^{-3}$$). Even simpler: multiplying backpropagation's own noisy vectors by $$c = 0.15$$ matches `sgprop`'s MSE while keeping the exact same update direction (cosine similarity $$+0.0183$$). Minimising over $$c$$ gives $$c^* = \mathbb{E}[\langle \hat{g}, \bar{g} \rangle] / \mathbb{E}[\|\hat{g}\|_2^2] \approx 8.4 \times 10^{-4}$$, basically indistinguishable from zero.

With mixing weight $$\lambda = 0.5$$ and small synthetic predictors trained at `sg_lr = 1e-5`, `sgprop` roughly halves the backpropagated signal at each layer, pulling per-sample gradient norms toward zero. Because both methods train with Adam <d-cite key="kingma2015adam"></d-cite>, which divides coordinate-wise first moments by running root-mean-square second moments ($$\hat{m}_t / (\sqrt{\hat{v}_t} + \epsilon)$$), scaling gradients by a constant $$c \gg \epsilon$$ barely changes the parameter updates. So a lower MSE driven by norm shrinkage says nothing about learning speed. The scale-free check is cosine similarity $$\cos(\hat{g}, \bar{g})$$, and here the evidence is mixed. In the authors' code at `1e-5`, `sgprop` aligns about $$3\times$$ better than backpropagation ($$0.057 \pm 0.013$$ vs $$0.018 \pm 0.013$$, roughly $$2\sigma$$), though its cosine swings between $$-0.025$$ and $$0.116$$ across checkpoints. In our implementation with the authors' choices the difference disappears ($$0.016 \pm 0.007$$ vs $$0.020 \pm 0.015$$). So `sgprop` may carry a small directional advantage; the $$18\times$$ MSE figure just doesn't measure it.

<div class="l-page" id="fig-sgprop">
  <iframe
    src="{{ 'assets/html/2027-04-30-run-the-zero-control-first/shrinkage_mse.html' | relative_url }}"
    frameborder="0"
    scrolling="no"
    height="580px"
    width="100%"
  ></iframe>
</div>
<div class="caption">
  <b>Figure 2.</b> Interactive diagnostics for Table 4 of <d-cite key="zhang2026backprop"></d-cite> using measurements from the authors' repository (`fb5c6e6`). In Tab 1, drag the scalar multiplier \(c\) to shrink backpropagation's gradient vectors without altering their direction; at \(c = 0\), outputting zero beats `sgprop` by \(19\times\) on MSE. Switch to Tabs 2–4 to compare clean evaluation reward on the 3 sweep-selection seeds (0–2) versus 7 fresh held-out seeds (3–9) and all 10 paired seeds.
</div>

### Selecting Hyperparameters on the Reported Seeds

Did `sgprop` still improve clean evaluation reward? Inspecting `summarize_sweep.py` in the released repository revealed five unstated implementation choices, the most consequential being hyperparameter selection. For `sgprop`, the sweep script runs five synthetic-gradient learning rates $$\{10^{-5}, 3\times 10^{-5}, 10^{-4}, 3\times 10^{-4}, 10^{-3}\}$$ across seeds 0, 1, and 2, picks the rate with the highest step-1,000 evaluation reward on those three seeds (`1e-5`), and reports those exact three runs<d-footnote>The only synthetic-gradient learning rate mentioned in the main paper text is \\(0.005\\) (Table 1). In both the authors' repository and our independent implementation, any rate \\(\ge 3 \times 10^{-4}\\) causes `sgprop` to stall near random-guessing accuracy (\\(0.136\text{–}0.291\\) at step 1,000, with gradient MSE exploding to \\(3{,}837\text{–}75{,}651 \times 10^{-3}\\)).</d-footnote>. Backpropagation runs once on seeds 0–2 with no sweep.

Rerunning the authors' exact Table 4 command on seeds 0–2 gives $$0.571 \pm 0.031$$ for `sgprop` (`1e-5`) versus $$0.550 \pm 0.020$$ for backpropagation at step 1,000: a gap of $$+0.021$$ against a combined standard error of $$0.037$$ (the two SEMs added in quadrature). To test whether even that small lead reflected post-hoc selection on three noisy bandit seeds, we froze the winning rate (`1e-5`) and the runner-up (`3e-5`) and ran **7 fresh seeds (3–9)** in the authors' code:

- On held-out seeds 3–9, backpropagation reaches **$$0.547 \pm 0.029$$**, while `sgprop` at the selected rate `1e-5` drops to **$$0.459 \pm 0.053$$** (a gap of $$-0.088$$), and the runner-up `3e-5` reaches $$0.517 \pm 0.044$$.
- Pooled across all 10 paired seeds (0–9), the step-1,000 paired difference $$\mathrm{sgprop} - \mathrm{backprop}$$ is **$$-0.055 \pm 0.037$$** at `1e-5` (`sgprop` ahead on 5 of 10 seeds) and **$$-0.021 \pm 0.030$$** at `3e-5` (ahead on 4 of 10 seeds).

The pooled gap is about $$1.5$$ standard errors, so this is not evidence that `sgprop` is worse; it is evidence that the reported gain does not replicate. Picking 1 of 5 learning rates on $$n = 3$$ high-variance bandit runs turned noise into an apparent win, a small-sample case of the winner's curse <d-cite key="sculley2018winners,bouthillier2021accounting"></d-cite>.

---

## Log Axes, Finite Width, and a Heavy-Tail Trap

Unlike feedforward networks, linear recurrent units <d-cite key="orvieto2023resurrecting"></d-cite> reuse the same transition matrix $$W \in \mathbb{C}^{n \times n}$$ at every step, breaking the layer-independence assumption behind standard infinite-width proofs. Seleznova <d-cite key="seleznova2026infinite"></d-cite> tracks the expected normalized signal energy $$Q_{n,k} = \frac{1}{n}\mathbb{E}[\|W^k x\|_2^2]$$ for i.i.d. proper complex Gaussian entries $$W_{ij} \sim \mathcal{CN}(0, 1/n)$$ and inputs $$x$$ uniform on the complex sphere of radius $$\sqrt{n}$$.

Theorem 2.1 of <d-cite key="seleznova2026infinite"></d-cite> derives an exact finite-width combinatorial formula:

$$
Q_{n,k} = \frac{1}{n} \sum_{j=0}^{n-1} \binom{k}{j} \binom{n}{j+1} \frac{j!}{n^j},
$$

and shows that in the joint critical limit $$n, k \to \infty$$ with $$k / \sqrt{n} \to c$$, energy converges to the smooth critical profile

$$
\psi(c) = \frac{2}{c^2}\sinh\!\left(\frac{c^2}{2}\right),
$$

which equals $$1.81$$ at $$c = 2$$, $$10.00$$ at $$c = 3$$, and $$186.31$$ at $$c = 4$$, departing sharply from the infinite-width constant $$Q = 1$$. In Figure 2(b), Monte Carlo estimates over $$10^5$$ draws at widths $$n \in \{100, 200, 500, 1000, 2000\}$$ are plotted against $$\psi(c)$$ on a logarithmic vertical axis spanning two orders of magnitude, where all five widths appear to sit directly on the black asymptotic curve.

### Dividing Out the Asymptotic Curve

Evaluating Theorem 2.1 in exact rational arithmetic before running a single simulation shows why a two-decade logarithmic plot is forgiving. At $$c \approx 4$$, the ratio $$Q_{n,k}^{\mathrm{exact}} / \psi(c)$$ is **$$0.634$$** at $$n = 100$$, **$$0.804$$** at $$n = 500$$, **$$0.853$$** at $$n = 1000$$, and **$$0.890$$** at $$n = 2000$$. Because finite-width corrections decay slowly as $$O(n^{-1/2})$$, the exact energy still sits $$3.7\%$$ below $$\psi(4)$$ at width $$n = 20{,}000$$.

This gap needs no simulation to establish: it is the paper's own theorem, evaluated exactly. Monte Carlo is a consistency check on top. Running $$10^5$$ independent matrix draws at every width (batched in full `complex64`/`float64` precision on an NVIDIA A100 with TF32 disabled for $$n \ge 500$$) agrees with Theorem 2.1 everywhere: on all 246 grid points in $$c \in [2, 4]$$, the estimates sit within $$1.6$$ standard errors of $$Q_{n,k}^{\mathrm{exact}}$$ ($$\max |z| = 1.57$$). That maximum is small because the points are not independent: at each width, every depth $$k$$ is computed from the same draws of $$W$$, so neighbouring points move together. Against $$\psi(c)$$ at $$c \approx 4$$, the simulations come in at $$140.8 \pm 7.5$$ versus $$176.5$$ for $$n = 1000$$ and $$144.9 \pm 9.1$$ versus $$173.9$$ for $$n = 2000$$, about $$4.8$$ standard errors below the profile when the three largest widths are combined. Treat that $$z$$-score as secondary: the next section shows that sample standard errors are unreliable at $$c \approx 4$$. As a qualitative scaling law showing that infinite width breaks down around $$k \sim \sqrt{n}$$, the figure makes its point. If you read it as finite-width agreement with $$\psi(c)$$ within Monte Carlo error bars, the log scale hides an $$11\text{–}37\%$$ gap that the paper's own theorem predicts.

<div class="l-page" id="fig-linrec">
  <iframe
    src="{{ 'assets/html/2027-04-30-run-the-zero-control-first/finite_width_tail.html' | relative_url }}"
    frameborder="0"
    scrolling="no"
    height="570px"
    width="100%"
  ></iframe>
</div>
<div class="caption">
  <b>Figure 3.</b> Signal energy \(Q_{n,k}\) in tied complex-Gaussian linear recurrences <d-cite key="seleznova2026infinite"></d-cite>. Toggle between the paper's logarithmic axis (Tab 1) and the ratio \(Q_{n,k} / \psi(c)\) (Tab 2) to see how Theorem 2.1 (solid curves) and \(10^5\)-draw Monte Carlo means peel \(11\text{–}37\%\) below the asymptotic profile beyond \(c \approx 3\). Toggle the right-hand switch to see how a smaller CPU budget (\(5{,}000\) draws at \(n=1000\)) produces a spurious \(-7.2\sigma\) discrepancy due to extreme spectral tails.
</div>

### How Undersampling Fooled Us First

This reproduction also caught a mistake in our own first pass. Before moving widths $$n \ge 500$$ to an A100 GPU, we ran a quick CPU sweep with $$5{,}000$$ matrix draws at $$n = 1000$$ and $$1{,}000$$ draws at $$n = 2000$$. At $$c \approx 4$$, that CPU run landed **$$7.2$$ sample standard errors below Theorem 2.1** at $$n = 1000$$ (and $$-2.6\,\text{SE}$$ at $$n = 2000$$). If we had trusted Gaussian confidence intervals on $$5{,}000$$ draws, we would have falsely claimed a bug in a completely correct theorem.

Inspecting the empirical distribution of per-matrix energies $$\|W^k x\|_2^2 / n$$ exposed the mechanism. Raising a random non-Hermitian matrix $$W$$ to the power $$k \approx 4\sqrt{n}$$ exponentiates rare draws whose leading eigenvalue slightly exceeds unit modulus, creating an extreme right tail:

| Width $$n$$ (at $$c \approx 4$$, $$10^5$$ draws) | Sample Median | Sample Mean | 99th Percentile | Single Largest Draw | Share of Mean from Top $$1\%$$ |
| :--- | ---: | ---: | ---: | ---: | ---: |
| $$100$$ ($$k = 40$$) | $$6.44$$ | $$141.9$$ | $$1{,}377$$ | $$1.28 \times 10^6$$ | $$72.6\%$$ |
| $$500$$ ($$k = 89$$) | $$11.83$$ | $$161.0$$ | $$1{,}486$$ | $$3.90 \times 10^6$$ | $$69.6\%$$ |
| $$1000$$ ($$k = 126$$) | $$14.98$$ | $$140.8$$ | $$1{,}632$$ | $$3.82 \times 10^5$$ | $$60.3\%$$ |
| $$2000$$ ($$k = 178$$) | $$18.85$$ | $$155.6$$ | $$1{,}619$$ | $$5.66 \times 10^5$$ | $$59.3\%$$ |

<div class="caption">
  <b>Table 2.</b> Empirical tail diagnostics for per-matrix signal energy at \(c \approx 4\) across \(10^5\) independent complex Gaussian matrices. Between \(59\%\) and \(73\%\) of the expectation comes from the top \(1\%\) of draws.
</div>

When $$60\text{–}73\%$$ of an expectation lives in the top $$1\%$$ of draws, a small sample misses the tail spikes and systematically underestimates *both* the mean and the variance. Dividing a downward-biased mean shortfall by a downward-biased standard error inflates the $$t$$-statistic: repeating four independent $$5{,}000$$-draw runs at $$n = 500$$ against the known exact value $$139.8$$ produced spurious $$z$$-scores of $$-2.4, -3.2, -1.2$$, and $$-6.3$$, whereas $$10^5$$ draws yielded $$z = +0.53$$ (with a single matrix at $$3.90 \times 10^6$$ shifting the $$10^5$$-draw mean by $$+39$$). Recording a one-line tail diagnostic (median-to-mean ratio and top-$$1\%$$ contribution) catches heavy-tail under-coverage immediately.

---

## What Surviving Every Control Looks Like

Degenerate baselines aren't just for poking holes in shaky results. On the other two NeurIPS 2026 papers, every claim held up cleanly, and the checks showed *why* the methods work. One honest qualification: only the recommendation paper used a degenerate control (the perceptron limit). For the preference sampler, the decisive check was an exact computation, which is only possible because the state space is small.

{% include figure.liquid path="assets/img/2027-04-30-run-the-zero-control-first/reproduced_controls.svg" class="img-fluid" caption="<b>Figure 4.</b> Two NeurIPS 2026 claims that survived every control and gained sharper explanations from them. <b>(A)</b> In Sakaue's 10-choose-5 contextual recommendation benchmark (10 seeds, T = 10,000), sweeping regularisation to the large-c perceptron limit (15.41) shows that ONS and OGD are indistinguishable from an unprojected first-order perceptron, whereas CoRectron-L halves regret to 6.33 (paper: 6.351). <b>(B)</b> In Smogorghevski et al.'s 241-state preference MCMC benchmark (20 chains, 150,000 steps), solving the exact Markov transition matrices confirms that Pref-MH is unbiased to machine precision (TV_∞ ≈ 10⁻¹⁵) while plug-in MH converges to biased stationary distributions (0.525, 0.374, 0.224)." %}

### Beating the Perceptron Floor in Contextual Recommendation

Sakaue <d-cite key="sakaue2026projectionfree"></d-cite> tests `CoRectron-L`, a projection-free second-order learner, on 10-choose-5 contextual recommendation over $$T = 10{,}000$$ rounds. Implementing `CoRectron-L`, Online Newton Step (ONS), and Online Gradient Descent (OGD) from Appendix H.1 across the same 7-point regularisation grid $$c \in \{10^{-3}, \dots, 10^3\}$$ (10 seeds) matched the paper to two decimal places: `CoRectron-L` gets $$6.333$$ (95% CI $$[6.03, 6.64]$$ at $$c = 10^{-3}$$, vs $$6.351$$), ONS gets $$15.344$$ (vs $$15.34$$ at $$c = 10^{-1}$$), and OGD gets $$15.413$$ (vs $$15.40$$ at $$c = 1$$). Taking $$c \to \infty$$ ($$c = 10^3$$) collapses all three methods to an unprojected first-order perceptron scoring **$$15.41$$** (Figure 4A); at $$c \ge 0.1$$, ONS performs **zero** nontrivial Mahalanobis projections (vs $$8{,}615$$ at $$c = 10^{-3}$$, where regret blows up to $$391.5$$). Neither baseline is distinguishable from a plain perceptron (ONS's $$15.344$$ is within noise of $$15.41$$), while `CoRectron-L` extracts second-order logarithmic regret without destabilising early rounds.

### Solving the Exact Markov Kernel in Preference Sampling

Smogorghevski, Rosenfeld, and Romano <d-cite key="smogorghevski2026metropolis"></d-cite> propose `Pref-MH`, replacing plug-in empirical win odds $$K / (N - K)$$ with $$K / (N - K + 1)$$ to keep Metropolis-Hastings unbiased under $$N$$ noisy Bradley-Terry votes per proposal. On their 241-state synthetic target ($$150{,}000$$ steps), both our NumPy implementation (20 chains) and their released notebook (`github.com/Ariels34/Pref-MH` at `07bbb32`, rerun plus 20 disjoint seeds) matched the paper within one standard deviation: `Pref-MH` decays as $$t^{-0.5}$$ to TV $$0.0425, 0.0358, 0.0296$$ for $$N = 1, 2, 4$$, while plug-in MH stalls at $$0.5266, 0.3756, 0.2250$$. Because 241 states fit in memory, we solved the exact $$241 \times 241$$ transition matrices $$\pi_\infty P = \pi_\infty$$ directly, confirming $$\mathrm{TV}(\pi_\infty, \pi) \in [6 \times 10^{-16}, 1.5 \times 10^{-15}]$$ for `Pref-MH` and exact stationary biases of **$$0.5250, 0.3744, 0.2240$$** for plug-in MH at $$N = 1, 2, 4$$ (Figure 4B).

---

## Scope and Limitations

Each reproduction checked one central figure or table rather than every experiment in the five papers. We did not run the $$d \in \{15, 20\}$$, kernelised, or neural experiments in <d-cite key="benyahmed2026complexity"></d-cite>, the supervised or larger RL runs in <d-cite key="zhang2026backprop"></d-cite>, or wall-clock and Kernel-RBF benchmarks in <d-cite key="sakaue2026projectionfree"></d-cite>.

Several caveats apply to the dueling-bandit result in particular. Without author code for <d-cite key="benyahmed2026complexity"></d-cite>, our unconstrained-MLE hypothesis for why their MaxInP matched random play is consistent with the numbers, but a different bug (like an inverted sign or stale covariance) cannot be ruled out. We have not yet discussed these results with the authors. No-warm-up MaxInP is numerically unstable across platforms ($$155$$ vs $$221$$), so we do not claim any ordering between it and GINOP. Setup C used a coarse 4-point grid $$\{0.1, 0.25, 0.5, 1\} \times \sqrt{d \log T}$$ (and $$\eta \in \{0.25, 1, 4\}$$ for FGTS.CDB, which kept high variance at $$\mathrm{sd} = 294$$), tuned on the reported instances; finer grids or held-out tuning could shift exact margins, though not the $$2\text{–}4\times$$ improvement in the baselines from fixing the solver.

---

## A Pre-Flight Protocol for Empirical Claims

These checks take minutes to add and require no new infrastructure. Before crediting a gap to a new algorithm or writing up a reproduction verdict, run these four:

1. **Put the zero-skill policy on every sequential decision plot.** Include uniform-random actions and, where scale invariance applies, the infinite-regularisation first-order limit. If a baseline sits within a couple of standard errors of random play, you are probably looking at a broken solver or a bad constant, not a weak algorithm.
2. **Test $$\hat{y} \equiv \mathbf{0}$$ and scalar rescaling $$c\,\hat{y}$$ on proxy metrics.** For high-variance targets like single-sample policy gradients, report scale-invariant alignment (cosine similarity) alongside norm-sensitive losses whenever the downstream optimizer normalises step size.
3. **Keep tuning seeds separate from reporting seeds, and match grid sizes.** If the proposed method sweeps $$K$$ learning rates or exploration constants on seeds $$0 \dots m-1$$, give every baseline an equivalent $$K$$-point sweep on those same seeds and report final comparisons on disjoint seeds $$m \dots m+n-1$$ <d-cite key="dodge2019show,bouthillier2021accounting"></d-cite>.
4. **Plot ratios to theoretical curves and print top-$$1\%$$ tail shares.** Dividing out an asymptotic profile removes log-scale compression, and checking how much of an empirical mean sits in the top $$1\%$$ of draws stops heavy-tailed observables from generating bogus confidence intervals at modest sample counts.
