---
layout: distill
title: "What Matters for 4-Bit Rollouts in RL Post-Training?"
description: 'Rollout generation is often the dominant bottleneck in RL post-training, which makes low-precision rollouts an attractive way to improve throughput, but reducing rollout precision widens the mismatch between the rollout and training policies and introduces off-policy bias that can destabilize training or degrade accuracy relative to a BF16 baseline. Stable recipes are established for 8-bit rollouts but not for 4-bit ones, so this blog post studies 4-bit rollouts along two axes: quantization-side strategies, like layer coverage, block scale search and residual compensation, and loss-level policy mismatch corrections, like truncated importance sampling and score centering. The accuracy gap that remains with respect to the BF16 baseline splits into a training term, set by how well the correction mitigates the policy mismatch, and an inference term, which comes from serving the policy through the low-precision engine and shrinks only when the mismatch itself is reduced.'
date: 2027-04-30
future: true
htmlwidgets: true
related_posts: false
authors:
  - name: Anonymous
bibliography: 2027-04-30-4-bit-rl-training.bib
toc:
  - name: "1. Primer: RLVR and Policy Mismatch"
  - name: "2. Low-Precision RL with 8-bit Rollouts"
  - name: "3. Pushing Rollout Precision to 4 Bits"
  - name: "4. Experimental Setup: An Ablation Along Two Axes"
    subsections:
      - name: "4.1. Experiment details"
  - name: "5. Quantization-side strategies"
    subsections:
      - name: "5.1. Layer coverage is the dominant axis"
      - name: "5.2. Rollout-side tricks matter less than layer coverage"
      - name: "5.3. Trainer Forward Precision W4A16 QAT"
      - name: "5.4. Rollout numerics"
  - name: "6. Policy mismatch corrections"
  - name: "7. Coding tasks"
  - name: "8. Where the accuracy goes: training versus inference"
  - name: "9. Quantization-Induced Policy Mismatch and Convergence Analysis"
    subsections:
      - name: "9.1. The usefulness of KL divergence as a metric"
      - name: "9.2. Bounding the KL divergence by the quantization error"
      - name: "9.3. Quantization-induced GRPO Gradient Bias and Convergence Analysis"
  - name: "10. Conclusions"

# Post-specific CSS, injected by the distill layout.
_styles: >
  /* Numbered display equations: MathJax reserves a right-hand tag column and sets an
     inline min-width equal to the natural width, which makes wide equations overflow
     the text column and clip. Neutralizing min-width lets the box shrink to the
     column and scroll horizontally instead of being cut off. */
  mjx-container[jax="CHTML"][display="true"] {
    min-width: 0 !important;
    max-width: 100%;
    overflow-x: auto;
    overflow-y: hidden;
    /* Narrow viewports only, where the grid has collapsed and there is no room to
       borrow: 100% is the largest size that keeps a main-text equation inside the
       column, and the proof panels need less still, because their widest lines sit in
       an indented list and have ~65px less room than the panel itself. */
    font-size: 100% !important;
  }
  details mjx-container[jax="CHTML"][display="true"] { font-size: 82% !important; }
  /* On the full grid, which the template switches on at 1180px and where the text
     column reaches 704px and the page column 1072px, display math is raised to the
     119.4% MathJax uses for inline math, so an equation is no smaller than the symbols
     in the sentence that introduces it. The widest equations then need ~90px more than
     the text column, so the band borrows 48px on each side and still sits well inside
     the page column. Proof panels have no grid to borrow from, so theirs is capped at
     the largest size that keeps the widest line inside the panel, with the panel's own
     1.1em of padding handed back to the equation.
     !important throughout: MathJax injects `margin: 1em 0` on exactly these selectors
     at runtime, after this stylesheet, so an equally specific rule here would lose. */
  @media (min-width: 1180px) {
    mjx-container[jax="CHTML"][display="true"] {
      font-size: 119.4% !important;
      margin-inline: -48px !important;
      max-width: calc(100% + 96px) !important;
    }
    details mjx-container[jax="CHTML"][display="true"] {
      font-size: 86% !important;
      margin-inline: -1.1em !important;
      max-width: calc(100% + 2.2em) !important;
    }
  }
  /* Captions, left-aligned and as wide as the figure they describe. al-folio centres
     them, and the distill grid keeps every direct child of d-article in the 704px
     text column, so a caption under a 1072px `l-page` figure was inset by 184px on
     each side. Browsers without :has() keep the old centred, text-width caption. */
  .caption { text-align: left; margin-top: 0.6rem; }
  d-article > div.l-page:has(img) + .caption { grid-column: page; }
  /* And bind the caption to the figure above it: al-folio gives every <figure> a 2.5rem
     bottom margin, which left ~54px of white between a plot and its own caption. The
     PNGs carry a blank border of their own, trimmed to 8px a side, so this much is
     enough. Only figures that are actually followed by a caption lose the margin. */
  d-article figure:has(+ .caption),
  d-article div:has(> figure):has(+ .caption) > figure { margin-bottom: 0; }
  /* Figure 8 stacks two panels under one caption; keep them closer than the default so
     they read as the single figure the caption describes. Both sides have to be set:
     d-article is a grid, so adjacent margins do not collapse. */
  d-article figure:has(+ figure) { margin-bottom: 0.9rem; }
  d-article figure + figure { margin-top: 0; }
  /* Boxed, centred tables. `table.boxed` is set with a kramdown IAL on the line
     after the table. Colours come from al-folio's theme variables so the rules
     follow light/dark mode, with hard-coded fallbacks for the local preview. */
  table.boxed {
    margin: 1.6rem auto;
    width: auto;
    border-collapse: collapse;
    border: 1px solid var(--global-divider-color, #cfcfcf);
  }
  table.boxed th, table.boxed td {
    border: 1px solid var(--global-divider-color, #cfcfcf);
    padding: 0.45rem 1rem;
    text-align: center;
    vertical-align: middle;
  }
  table.boxed thead th {
    background: var(--global-code-bg-color, rgba(0, 0, 0, 0.04));
    font-weight: 600;
  }
  table.boxed tbody tr:hover { background: var(--global-code-bg-color, rgba(0, 0, 0, 0.03)); }

  /* Schematic of the two axes. Lines and neutral text use currentColor so the
     diagram inverts with the page; the two families get fixed hues chosen to be
     distinct from the blue/red used for revision marking. */
  .axt { --q: #0f766e; --c: #a16207; --ln: currentColor;
         margin: 1.7em 0 2em; font-size: 0.9em; line-height: 1.35; }
  .axt .ax-root { width: max-content; max-width: 100%; margin: 0 auto;
    padding: 0.38em 1em; border: 1.5px solid var(--ln); border-radius: 4px;
    font-weight: 600; }
  .axt .ax-stem { width: 1px; height: 1.1em; margin: 0 auto; background: var(--ln); opacity: 0.55; }
  .axt .ax-bar  { height: 1px; margin: 0 25%; background: var(--ln); opacity: 0.55; }
  .axt .ax-cols { display: flex; gap: 1.4em; align-items: flex-start; }
  .axt .ax-col  { flex: 1 1 15em; min-width: 0; }
  .axt .ax-drop { width: 1px; height: 1.1em; margin: 0 auto; background: var(--ln); opacity: 0.55; }
  .axt .ax-head { text-align: center; padding: 0.34em 0.6em; border-radius: 4px;
    font-weight: 600; border: 1.5px solid; }
  .axt .ax-note { text-align: center; opacity: 0.66; font-style: italic;
    font-size: 0.93em; margin: 0.35em 0 0.1em; }
  .axt .ax-leaves { padding-left: 1.5em; margin-top: 0.55em; }
  .axt .ax-leaf { position: relative; margin: 0.42em 0; padding: 0.3em 0.6em;
    border-radius: 4px; border: 1px solid; }
  /* vertical spine: one segment per leaf, the last stopping at its own centre */
  .axt .ax-leaf::before { content: ""; position: absolute; left: -1.5em;
    top: -0.42em; bottom: -0.42em; width: 1px; background: var(--ln); opacity: 0.45; }
  .axt .ax-leaf:first-child::before { top: -0.55em; }
  .axt .ax-leaf:last-child::before { bottom: 50%; }
  /* horizontal stub into each leaf */
  .axt .ax-leaf::after { content: ""; position: absolute; left: -1.5em; top: 50%;
    width: 1.5em; height: 1px; background: var(--ln); opacity: 0.45; }
  .axt .ax-what { display: block; opacity: 0.66; font-size: 0.9em; margin-top: 0.1em; }
  .axt .q .ax-head { border-color: var(--q); background: rgba(15,118,110,0.12); }
  .axt .q .ax-leaf { border-color: var(--q); background: rgba(15,118,110,0.07); }
  .axt .c .ax-head { border-color: var(--c); background: rgba(161,98,7,0.14); }
  .axt .c .ax-leaf { border-color: var(--c); background: rgba(161,98,7,0.08); }
  @media (max-width: 600px) {
    .axt .ax-cols { flex-wrap: wrap; }
    .axt .ax-bar { display: none; }
  }

  .lemma, .theorem {
    border-left: 3px solid rgba(128, 128, 128, 0.45);
    padding: 0.1em 0 0.1em 1.1em;
    margin: 1.6em 0;
  }
  .lemma > :first-child, .theorem > :first-child { margin-top: 0; }
  .lemma > :last-child, .theorem > :last-child { margin-bottom: 0; }
  details.proof {
    margin: 1.4em 0 2em;
    border: 1px solid rgba(128, 128, 128, 0.3);
    border-radius: 6px;
    padding: 0 1.1em;
  }
  details.proof > summary {
    cursor: pointer;
    padding: 0.75em 0;
    font-weight: 600;
    list-style: none;
  }
  details.proof > summary::-webkit-details-marker { display: none; }
  details.proof > summary::marker { content: ""; }
  details.proof > summary::before { content: "\25B8\00a0"; }
  details.proof[open] > summary::before { content: "\25BE\00a0"; }
  details.proof[open] > summary {
    border-bottom: 1px solid rgba(128, 128, 128, 0.2);
    margin-bottom: 1em;
  }
---


## 1. Primer: RLVR and Policy Mismatch
{: id="1-primer-rlvr-and-policy-mismatch"}

Rollouts often dominate wallclock time in RL post-training (~70%) <d-cite key="sheng2024hybridflow"></d-cite>, so low precision is a popular approach for increasing the autoregressive generation throughput during rollouts. RL with verifiable rewards (RLVR) is the standard recipe for post-training reasoning LLMs on tasks like math and code, and its rollouts are generated by an inference engine (vLLM, SGLang) while gradients are computed by a training engine (FSDP, Megatron). The two engines do not agree, and low precision (FP8, (MX/NV)FP4) widens that disagreement into a *training–rollout policy mismatch* that can destabilize training.

**RLVR via GRPO.** The RLVR objective maximizes $$\mathbb{E}_{\tau\sim\pi_\theta}[R(\tau)]$$, where $$\tau$$ is a completion sampled from the policy and $$R(\tau)$$ is its verifiable reward. Optimizing it naively has high variance. PPO <d-cite key="schulman2017ppo"></d-cite> first samples trajectories $$\tau\sim\pi_{\mathrm{old}}$$, then takes several minibatch gradient steps on

$$
\mathbb{E}_{\tau\sim\pi_{\mathrm{old}}} \sum_{t=1}^{\lvert\tau\rvert}
  \min\!\Big(r_t(\theta)\, A(s_t,a_t),\;
  \mathrm{clip}\big(r_t(\theta),\,1-\epsilon_L,\,1+\epsilon_H\big)\, A(s_t,a_t)\Big), \tag{1}
$$

where $$t$$ indexes the token positions of the completion $$\tau$$, so that $$a_t = \tau_t$$ is the token emitted at position $$t$$ and $$s_t$$ is the prompt together with $$\tau_{<t}$$, $$r_t(\theta)=\pi_\theta(a_t\!\mid\!s_t)/\pi_{\mathrm{old}}(a_t\!\mid\!s_t)$$ is the importance ratio, $$A(s_t,a_t)$$ is the advantage, measuring how much better taking token $$a_t$$ at prefix $$s_t$$ turned out than the baseline for that prefix, and it is what carries the reward signal into the per-token update. Reusing a rollout batch for multiple gradient steps makes $$\pi_\theta\neq\pi_{\mathrm{old}}$$, which makes the importance ratio necessary, and the $$\epsilon$$-clipping is what keeps this off-policy reuse stable. To compute the advantage, GRPO <d-cite key="shao2024deepseekmath"></d-cite> samples a group $$\mathcal{G}$$ of $$G$$ responses per prompt and uses the group-relative reward, i.e., for a token of the completion $$\tau \in \mathcal{G}$$,

$$
A(s_t,a_t) \;=\; \frac{R(\tau) - \mu_{\mathcal{G}}}{\sigma_{\mathcal{G}}},
\qquad
\mu_{\mathcal{G}} = \frac{1}{G}\sum_{\tau' \in \mathcal{G}} R(\tau'),
\qquad
\sigma_{\mathcal{G}}^{2} = \frac{1}{G}\sum_{\tau' \in \mathcal{G}} \big(R(\tau') - \mu_{\mathcal{G}}\big)^{2} . \tag{2}
$$

A completion is rewarded only relative to its siblings within the group on the same prompt. The verifier runs only once the completion is finished, so there is a single reward per completion and every token in it carries the same advantage.

**Three policies.** Each step involves three policies: $$\pi_\theta$$ (the trainer, carrying the latest minibatch gradient updates), $$\pi_{\mathrm{old}}$$ (the trainer, snapshotted at the beginning of the batch), and $$\pi_{\mathrm{roll}}$$ (the inference engine, where samples actually come from). The PPO/GRPO loss *assumes* the batch was drawn from $$\pi_{\mathrm{old}}$$,

$$
\mathbb{E}_{ {\color{red}\tau\sim\pi_{\mathrm{old}}}} \sum_{t=1}^{\lvert\tau\rvert}
  \min\!\Big(\tfrac{\pi_\theta}{ {\color{red}\pi_{\mathrm{old}}}} A(s_t,a_t),\;
  \mathrm{clip}\big(\tfrac{\pi_\theta}{ {\color{red}\pi_{\mathrm{old}}}},1-\epsilon_L,1+\epsilon_H\big) A(s_t,a_t)\Big), \tag{3}
$$

but in reality the samples come from a *different* implementation,

$$
\mathbb{E}_{ {\color{blue}\tau\sim\pi_{\mathrm{roll}}}} \sum_{t=1}^{\lvert\tau\rvert}
  \min\!\Big(\tfrac{\pi_\theta}{ {\color{red}\pi_{\mathrm{old}}}} A(s_t,a_t),\;
  \mathrm{clip}\big(\tfrac{\pi_\theta}{ {\color{red}\pi_{\mathrm{old}}}},1-\epsilon_L,1+\epsilon_H\big) A(s_t,a_t)\Big). \tag{4}
$$

Only the distribution the expectation is taken over has changed. The ratio inside the loss is untouched, and that single substitution is the whole of the problem.

**Three sources of mismatch.** The above expressions show three overlapping sources of mismatch:

- **Staleness** ($$\pi_\theta\neq\pi_{\mathrm{old}}$$): Since multiple gradient steps are taken per rollout batch, and in an asynchronous trainer the rollout weights are refreshed only every few steps, rollouts are generated from weights that lag behind $$\pi_\theta$$. This is directly targeted by the importance ratio $$r_t(\theta)$$.
- **Training–inference mismatch** ($$\pi_{\mathrm{old}}\neq\pi_{\mathrm{roll}}$$): Although the loss expression above assumes rollouts came from $$\pi_{\mathrm{old}}$$, they are in fact drawn from a different implementation of the same weights, differing in kernels, sharding, and KV-cache handling.
- **Low-precision rollouts**: Quantizing the rollout engine at inference time widens the training–inference mismatch (i.e., $$\pi_{\mathrm{old}}\neq\pi_{\mathrm{roll}}$$) deliberately, in exchange for throughput.

Of the three, the first has been studied the most: $$\epsilon$$-clipping was designed for staleness and remains the standard response to it. The second and third are the same engine mismatch. The trainer and the rollout engine are separate implementations, so they disagree even at matched precision through differences in kernels, sharding, and KV-cache handling. Generating rollouts in low precision exacerbates that same disagreement, deliberately and by a much larger margin, and it is the only one of the three that is a design choice rather than a consequence of the training setup. That widened engine mismatch is what this post is about.

## 2. Low-Precision RL with 8-bit Rollouts
{: id="2-low-precision-rl-with-8-bit-rollouts"}

Low-precision RL has been studied quite thoroughly for 8-bit rollouts, where a number of methods for handling the policy mismatch have been proposed. We review those methods below, with one question in mind: which of them remain useful once the rollouts drop to 4 bits.

**Corrections for policy mismatch.** Existing methods attack the mismatch at the loss level, and they fall into three families, plus one variant of them used widely enough to state separately. We introduce them in the 8-bit setting, but none is specific to 8 bits, since they correct the rollout-trainer mismatch whatever reason produced it.

- ***Truncated Importance Sampling***: Multiply each token- or sequence-level term by a correction factor <d-cite key="flashrl,qiu2026fp8rlpracticalstablelowprecision,zheng2025stabilizingreinforcementlearningllms,zhou2026aisadaptiveimportancesampling"></d-cite>. Token-level truncated importance sampling (TIS) is the common case, and sequence-level variants reweight whole rollouts instead. TIS reweights each token of the loss by its truncated likelihood ratio

  $$
  \rho_t \;:=\; \min\!\left(c,\; \frac{\pi_{\mathrm{old}}(a_t \mid s_t)}{\pi_{\mathrm{roll}}(a_t \mid s_t)}\right), \tag{5}
  $$

  which turns the mismatched objective of equation (4) into

  $$
  \mathbb{E}_{\tau\sim\pi_{\mathrm{roll}}} \sum_{t=1}^{\lvert\tau\rvert} \rho_t
    \min\!\Big(r_t(\theta)\, A(s_t,a_t),\;
    \mathrm{clip}\big(r_t(\theta),\,1-\epsilon_L,\,1+\epsilon_H\big)\, A(s_t,a_t)\Big). \tag{6}
  $$

  Sequence-level TIS instead applies one weight per completion, outside the sum over tokens: $$\rho_{\mathrm{seq}} = \min\bigl(c,\, \prod_{t} \pi_{\mathrm{old}}(a_t \mid s_t)/\pi_{\mathrm{roll}}(a_t \mid s_t)\bigr)$$. That product is the unbiased correction, since the objective is an expectation over whole completions, but it compounds over every token, so its variance grows with completion length.

- ***Bypass mode***: The default *decoupled* mode keeps the two importance ratios ($$\pi_{\mathrm{old}}/\pi_{\mathrm{roll}}$$ and $$\pi_\theta/\pi_{\mathrm{old}}$$) separate, at the price of a forward pass in the trainer engine to obtain $$\pi_{\mathrm{old}}$$. Bypass instead sets $$\pi_{\mathrm{old}} := \pi_{\mathrm{roll}}$$ and skips that pass, so the ratio in the loss becomes $$\pi_\theta/\pi_{\mathrm{roll}}$$, the product of the *untruncated* likelihood ratio $$\pi_{\mathrm{old}}/\pi_{\mathrm{roll}}$$ and the original $$r_t(\theta)$$. The correction is therefore folded into the ratio rather than dropped, but without the truncation at $$c$$ that bounds its variance.

- ***Adapting the trust region***: Rather than reweight the terms of the loss, these methods change which updates are admitted at all, acting on the $$\epsilon$$-clipping that absorbs staleness and engine mismatch together while assuming only staleness. QuRL <d-cite key="li2026qurlefficientreinforcementlearning"></d-cite> widens the upper clipping bound to undo the shrinkage that truncating the importance weight causes, so a truncated token is not penalized twice. Effective sample size (ESS) clipping <d-cite key="fakoor2026trustbatchonoffpolicy"></d-cite> drops the fixed clip range entirely, setting both a truncation level and a KL penalty weight from the batch's effective sample size. Trust region masking <d-cite key="li2026trustregionmaskinglonghorizon"></d-cite> rejects whole sequences whose largest per-token divergence exceeds a threshold, on the claim that a token-level rule cannot control a sequence-level quantity <d-cite key="zheng2025groupsequencepolicyoptimization,liang2026mirageoptimizingtrainingpolicies"></d-cite>.
- ***Removing the mismatch instead of correcting it***: Match the trainer's forward precision to the rollout's, so nothing is left to correct (Jet-RL <d-cite key="xi2026jetrlenablingonpolicyfp8"></d-cite>).

We run each of these methods on a setup of our own, at 8 bits, before carrying anything to 4.

**FP8 setup.** Qwen3-1.7B with blockwise FP8 rollouts, $$128\!\times\!128$$ on weights and $$1\!\times\!128$$ on activations, against a BF16 trainer on DAPO Math17k <d-cite key="yu2025dapo"></d-cite>. We run two settings, both scored at mean@16: *vanilla math*, Qwen3-1.7B-Base single-turn on held-out math17k, and *tool calling*, Qwen3-1.7B with a Python interpreter available, scored on AIME24. Token TIS is run at $$c=2.0$$. Every column of Figures 1 and 2 repeats the same two references, BF16 rollouts with TIS and uncorrected FP8.

**Collapse.** We use one term throughout for the failure mode an uncorrected mismatch produces. A run has *collapsed* when its validation accuracy turns over and declines from its peak for the rest of training, rather than plateauing. In every collapse we observed, the rollout-trainer KL divergence grew monotonically.

<div class="l-page">
  {% include figure.liquid path="assets/img/2027-04-30-4-bit-rl-training/fp8_base_grid.png" class="img-fluid" alt="FP8 correction ablation on Qwen3-1.7B-Base with no tools: four columns, one per correction family, math17k validation accuracy above and log-scaled rollout-trainer KL below" %}
</div>
<div class="caption" id="fig-1" markdown="span"><strong>Figure 1.</strong> FP8 correction ablation on <strong>Qwen3-1.7B-Base</strong>, single-turn math17k with no tools. Each column is one family of response to the mismatch: ignoring it, correcting it by importance sampling, adapting the trust region, and removing it by matching the trainer's precision to the rollout's. The top row is held-out math17k accuracy (mean@16) and the bottom row is the rollout-trainer KL on a log axis. Two references repeat in every column, BF16 rollouts with TIS (dashed black) and uncorrected FP8 (grey). Uncorrected FP8 climbs past $$10^{0}$$ in KL and reaches zero accuracy by roughly step 400, and the <code>bypass</code> run never leaves the floor. Token TIS and QuRL are the two runs that stay with the BF16 reference for the full 1000 steps.</div>

<div class="l-page">
  {% include figure.liquid path="assets/img/2027-04-30-4-bit-rl-training/fp8_tool_grid.png" class="img-fluid" alt="The same FP8 correction ablation with a Python interpreter available, four columns by correction family, AIME24 accuracy above and log-scaled KL below" %}
</div>
<div class="caption" id="fig-2" markdown="span"><strong>Figure 2.</strong> The same four-column ablation with a Python interpreter available, scored on AIME24 (mean@16). Note that the accuracy scale is not comparable with Figure 1, which reports math17k validation accuracy. The ordering of the runs is unchanged, with one exception worth seeing: the FP8 trainer does not collapse here, but its KL grows monotonically past $$10^{-1}$$, which is the clearest case in these runs of a method buying accuracy while its mismatch gets steadily worse.</div>

The runs show that token TIS reaches the BF16 reference in both settings, holding the rollout-trainer KL near $$10^{-2}$$ while the uncorrected run diverges past $$10^{0}$$ and falls to zero accuracy. QuRL is the only run that ever exceeds the BF16 baseline. Nothing else keeps up: sequence TIS is stable but plateaus well below BF16, ESS clipping trails it, the sequence-level trust region collapses outright, bypass never leaves the floor, and the FP8 trainer collapses late in the vanilla setting while its KL grows monotonically in the tool-calling setting.

**The 8-bit consensus.** At FP8 the mismatch is small enough to correct cheaply, and the literature converges on one answer: FlashRL <d-cite key="flashrl"></d-cite> shows that 8-bit rollouts with token TIS recover full-power RL, FP8-RL <d-cite key="qiu2026fp8rlpracticalstablelowprecision"></d-cite> presents a practical stable FP8 stack with the same correction, the Qwen report <d-cite key="zheng2025stabilizingreinforcementlearningllms"></d-cite> recommends token-level importance sampling as standard practice, and Jet-RL unifies training and rollout precision so that no mismatch remains. Our runs reproduce that conclusion, and they also show why the shortcut of substituting $$\pi_{\mathrm{roll}}$$ for $$\pi_{\mathrm{old}}$$ in the ratio does not work: the $$\epsilon$$-clipping is tuned for $$\pi_\theta/\pi_{\mathrm{old}} = 1$$ on the first minibatch and is brittle to the much larger mismatches quantization produces.

**Token TIS at 4 bits.** We hold the token-level TIS weight $$\rho_t$$ fixed in every 4-bit run that follows. It is the simplest of the corrections that matched BF16 and the cheapest, since the rollout log-probs come back from the sampler and the correction itself is a clamp and a multiply in the loss. QuRL, the one run that did better, is itself TIS plus an adaptive clipping range, so this keeps its core and declines only the increment. TIS is also the de facto stabilizer in low-precision RL <d-cite key="flashrl,qiu2026fp8rlpracticalstablelowprecision,zheng2025stabilizingreinforcementlearningllms,li2026qurlefficientreinforcementlearning"></d-cite>, following Retrace <d-cite key="munos2016safeefficientoffpolicyreinforcement"></d-cite>, which truncates the importance ratio against the behaviour policy $$\mu$$ at 1 so that variance stays bounded while the operator still contracts to the true return. We leave it on even for the BF16-rollout baseline, where it is close to free. Where token TIS alone does not suffice, we stack score centering (SC) <d-cite key="marek2026scorecentering"></d-cite> on top of it.

## 3. Pushing Rollout Precision to 4 Bits
{: id="3-pushing-rollout-precision-to-4-bits"}

**Precision notation.** We write WxAy for a matmul with $$x$$-bit weights and $$y$$-bit activations, so W4A4 quantizes both operands and W4A16 is weight-only, with activations left in BF16. Quantization enters in two places. The rollout engine runs real low-precision kernels, which is where the throughput gain comes from, and the trainer's forward can apply the same rounding in simulation, by fake quantization with master weights and gradients kept in BF16, which we refer to as QAT. The 4-bit formats here are NVFP4 and MXFP4, both FP4 with per-block scales that differ in block size and scale type, plus MXFP8 for the runs that hold activations at 8 bits.

When pushing rollout precision to 4 bits, the logit perturbation is larger than at 8 bits, so more deliberate measures are needed to prevent collapse and to reach the BF16 baseline. Although 4-bit rollouts have been reported in frontier stacks <d-cite key="research2026composer2technicalreport,deepseekai2026deepseekv4highlyefficientmilliontoken"></d-cite>, few public recipes are available. Below, we briefly discuss two that report stable NVFP4 RL training, Humans&amp; <d-cite key="humansandnvfp4"></d-cite> and QUADS <d-cite key="zhuge2026quadsstabilizingnvfp4reinforcement"></d-cite>, both of which apply **W4A4 rollouts**.

They differ in the quantization trick they apply, the precision of the trainer's forward and backward passes, and which layers they cover.

**Humans&amp;** <d-cite key="humansandnvfp4"></d-cite> applies `4/6` block scales on the activations. Its trainer forward is NVFP4, the same precision as the rollout, with a fake-quant backward that reuses the forward's quantized operands, so the trainer runs the same FP4 kernel as the rollout and there is *no* trainer/rollout kernel mismatch. Quantization covers MoE layers only, sparing the last 15% of layers and the shared expert at every layer.

**QUADS** <d-cite key="zhuge2026quadsstabilizingnvfp4reinforcement"></d-cite> instead applies residual compensation (RC), an additive correction on the activation channels carrying the most quantization error, and its trainer uses W4A16 QAT. Its argument against truncated importance sampling (TIS) is that engine differences already perturb the trainer's activations before quantization, so rounding can send the two engines to different grid points and *amplify* that discrepancy rather than preserve it. Which layers are quantized is unspecified.

It is worthwhile to note that neither Humans&amp; nor QUADS uses a loss-level correction; both instead propose tricks that reduce the policy mismatch explicitly. Moreover, both are demonstrated only on MoE architectures, of 25–30B total parameters with roughly 3B active. Smaller models are known to be harder to quantize, and in our experiments the gap to the BF16 baseline is more apparent for a smaller Qwen3-4B-dense model than for a larger Qwen3-30B-A3B-MoE model.

**Two costs of the mismatch.** One of the central themes of this blog is to localize the gap that low-precision rollouts open against the BF16 baseline. Disambiguating it shows that the accuracy of a model trained with low-precision rollouts is affected through two distinct mechanisms, each calling for a different intervention.

The RL-trained checkpoints are validated as an empirical mean over a held-out set $$\mathcal{D}$$ at $$m = 16$$ samples per prompt. For any policy $$\pi$$ and binary verifier reward $$R(\cdot)$$, the validation accuracy is given by

$$
J(\pi) \;:=\; \frac{1}{\lvert\mathcal{D}\rvert}\sum_{x \in \mathcal{D}} \frac{1}{m}\sum_{i=1}^{m} R\bigl(\tau_i^{(x)}\bigr),
\qquad \tau_i^{(x)} \sim \pi(\cdot \mid x). \tag{7}
$$

A checkpoint of stored BF16 master weights $$\theta$$ realizes *two different policies*, depending on which engine runs it. Let $$\pi_\theta$$ be the policy the unquantized engine (i.e., the rollout engine in the BF16 baseline) realizes, and $$\tilde\pi_\theta$$ the policy the quantized rollout engine realizes (i.e., the configurations in which both weights *and* activations are quantized). With $$\theta_{\mathrm{B}}$$ and $$\theta_{\mathrm{Q}}$$ the checkpoints produced by BF16-rollout and 4-bit-rollout training, the gap decomposes as

$$
\underbrace{J(\pi_{\theta_{\mathrm{B}}}) - J(\tilde\pi_{\theta_{\mathrm{Q}}})}_{\text{the gap we plot}}
\;=\;
\underbrace{J(\pi_{\theta_{\mathrm{B}}}) - J(\pi_{\theta_{\mathrm{Q}}})}_{\text{(I) training gap}}
\;+\;
\underbrace{J(\pi_{\theta_{\mathrm{Q}}}) - J(\tilde\pi_{\theta_{\mathrm{Q}}})}_{\text{(II) inference gap}} . \tag{8}
$$

Term (I) is what the policy mismatch does to the gradient during training: it compares two *different checkpoints* under the *same* evaluation ($$\pi(\cdot)$$). Term (II) is what the quantized engine loses on a fixed model: it compares the *same checkpoint* ($$\theta_{\mathrm{Q}}$$) under *two different* evaluations ($$\pi(\cdot)$$ and $$\tilde\pi(\cdot)$$). We measure the training gap and the inference gap separately in Section [8](#8-where-the-accuracy-goes-training-versus-inference), and identify which one is the major contributor to the accuracy gap. Moreover, we distinguish two families of methods in this post based on whether they mitigate the effects of policy mismatch (aka, *policy mismatch corrections*) or explicitly reduce the policy mismatch itself (aka, *quantization-side strategies*).

- **Policy mismatch corrections**: These include TIS, and score centering (SC), which subtracts the rollout-averaged score from every token's update <d-cite key="marek2026scorecentering"></d-cite>. This is a loss-level correction and does not manipulate the quantization numerics of either the trainer or the rollout engine.
- **Quantization-side strategies**: These include, for example, which layers are quantized, the precision format, tricks like RC and ScaleSweep (SS), and, from the trainer's side, weight-only quantization-aware training (QAT). They change the numerics themselves, with the explicit goal of reducing the policy mismatch (measured via KL divergence).

Which family helps therefore depends on which term carries the gap. If runs collapse, that is (I), and a correction can be enough even in the most aggressive configuration we ran. If the 4-bit number is low while the trainer learned perfectly well, that is (II), and quantization-side strategies will help close the accuracy gap.

Within the corrections, typically TIS is sufficient in most of our synchronous RL experiments. But as the sources of mismatch accumulate, for example in asynchronous RL, where staleness adds a second source of mismatch, SC on top of TIS helps, at the cost of additional overhead, and prevents collapse.

## 4. Experimental Setup: An Ablation Along Two Axes
{: id="4-experimental-setup-an-ablation-along-two-axes"}

Our experiments ablate the methods that address the policy mismatch introduced by low-precision rollouts. They fall into two axes, each with its own sub-axes, summarized in Figure [3](#fig-3) below.


<div class="axt">
  <div class="ax-root">Handling the policy mismatch</div>
  <div class="ax-stem"></div>
  <div class="ax-bar"></div>
  <div class="ax-cols">
    <div class="ax-col q">
      <div class="ax-drop"></div>
      <div class="ax-head">Quantization-side strategies</div>
      <div class="ax-note">change the numerics, to reduce the mismatch itself</div>
      <div class="ax-leaves">
        <div class="ax-leaf">Layer coverage<span class="ax-what">which linear projections are quantized</span></div>
        <div class="ax-leaf">Rollout-side tricks<span class="ax-what">ScaleSweep, residual compensation</span></div>
        <div class="ax-leaf">Trainer forward precision<span class="ax-what">W4A16 QAT vs. W4A4 QAT</span></div>
        <div class="ax-leaf">Rollout numerics<span class="ax-what">NVFP4 W4A4, or MXFP4 weights with MXFP8 activations</span></div>
      </div>
    </div>
    <div class="ax-col c">
      <div class="ax-drop"></div>
      <div class="ax-head">Policy mismatch corrections</div>
      <div class="ax-note">Change the loss, mitigate the effect of policy mismatch without changing the engines' numerics</div>
      <div class="ax-leaves">
        <div class="ax-leaf">Truncated importance sampling (TIS)<span class="ax-what">reweights each token by its truncated likelihood ratio</span></div>
        <div class="ax-leaf">Score centering (SC)<span class="ax-what">subtracts the rollout-averaged score from every token's update</span></div>
      </div>
    </div>
  </div>
</div>
<div class="caption" id="fig-3" markdown="span"><strong>Figure 3.</strong> The axes we ablate along in our experiments. Each sub-axis is varied with the others held fixed, so every plot is a controlled comparison.</div>

For **quantization-side strategies**, we vary the four sub-axes as follows:

1. **Layer coverage:** We vary which linear projections are quantized, on both trainer and rollout, along two restrictions that we apply separately and together: sparing the attention projections, and sparing the trailing 15% of layers. The most aggressive configuration quantizes every linear layer, and the most conservative applies both restrictions at once. Embeddings, LM head, and MoE router are always BF16. On the MoE model, the NVFP4 runs quantize the expert gate and up projections to W4A4, but the expert down projection takes a BF16 input and is W4A16 throughout. This is because vLLM fuses the expert GEMMs into one kernel call, and our activation quantization emulation reaches only its input. This does not affect the FFN layers of the dense models, where each projection is a separate call, and the MX runs quantize both expert GEMM inputs.
2. **Rollout-side tricks:** We try two of them. ScaleSweep (SS) <d-cite key="lin2026scalesweepaccuratenvfp4posttraining"></d-cite> is a weight-side alternative to plain absmax: it searches a bounded neighborhood of candidate block scales and keeps the one minimizing a reconstruction objective. Residual Compensation (RC) <d-cite key="zhuge2026quadsstabilizingnvfp4reinforcement"></d-cite> is QUADS's activation-side correction, which subtracts an estimate of the quantization residual over the highest-error channels; the estimate is itself FP4-quantized, so the GEMM stays W4A4.
3. **Trainer forward precision:** We compare W4A16 QAT, weight-only fake-quant with a straight-through estimator, against W4A4 QAT, in which the trainer's forward grid matches the rollout's exactly. Gradients are BF16 in both.
4. **Rollout numerics:** We consider two precision formats for the rollout engine, NVFP4 W4A4 and MXFP4 weights with MXFP8 activations.

The second axis is the **policy mismatch corrections**, where we vary token-level truncated importance sampling (TIS) and score centering (SC). Unless a run is varying this axis, it uses token TIS alone.

### 4.1. Experiment details
{: id="4-1-experiment-details"}

All experiments use the `verl` framework <d-cite key="sheng2024hybridflow"></d-cite> with vLLM rollouts and a Megatron trainer, on H100/H200 nodes.

**Rollout precision.** We begin with NVFP4 W4A4 rollouts. Weights are stored in 4 bits (NVFP4 Marlin kernels, dequantized in-kernel), but H100/H200 GPUs have no FP4 tensor cores, so the 4-bit activations are *simulated*: they are fake-quantized onto the NVFP4 grid (per-token global scale plus per-block FP8 micro-scales) immediately before the GEMM, which is numerically equivalent to a W4A4 matmul but provides no speedup on this hardware. We therefore measure the *numerics* of W4A4 rollouts, not realized throughput. We also run rollouts with MXFP4 weights and MXFP8 activations, fake-quantized onto their own grids the same way.

**Policy mismatch correction.** Token-level truncated importance sampling (TIS) with threshold $$c=2.0$$, in *every* run including the BF16-rollout baseline, where it leaves the measured mismatch unchanged and costs nothing in accuracy. When TIS by itself fails, we also apply SC on top of TIS.

**Models and training regime.** Two settings:

- **Qwen3-4B** (dense), synchronous colocated training. Group size 16, 32 prompts per batch, minibatch size 32 (one on-policy update per rollout batch), up to 500 steps. The coding runs use the same setting on Qwen3-4B-Base, at group size 8 with 64 prompts per batch, max response length 8192, and sampling at $$T=1.0$$, top-$$p=1.0$$.
- **Qwen3-30B-A3B** (MoE). We train this model in both synchronous and asynchronous configurations. The asynchronous one uses disjoint trainer and rollout GPU pools (8 trainer GPUs, 16 rollout GPUs at tensor-parallel 2, per run). Group size 8, 64 prompts per batch, minibatch 64. Rollout weights are frozen for `trigger_parameter_sync_step` $$\in\{4,8\}$$ optimizer steps, so data is up to trigger $$-\,1$$ gradient steps stale. We disable asynchronous weight upload and partial rollouts.

We choose the asynchronous setting for the MoE model to magnify the impact of quantization error: expert layers are comparatively robust to low-bit quantization <d-cite key="kim2023moqe"></d-cite>, so synchronously the layer-coverage and trick configurations were hard to separate from one another. Adding staleness, which compounds with quantization mismatch, spreads them out.

**Task and evaluation.** DAPO Math17k <d-cite key="yu2025dapo"></d-cite>, single-turn with no tool calls, max prompt length 3072 and max response length 16384. We report validation accuracy on AIME24 (mean@16) and the rollout-trainer KL, $$\mathrm{KL}(\pi_{\mathrm{roll}}\!\parallel\!\pi_{\mathrm{old}})$$. The coding runs train on DeepCoder-TACO problems and are scored every tenth step on HumanEval+, MBPP+ and 400 held-out TACO problems. There we report pass@1 over four samples per problem, at a 4096-token cap.

**Optimization.** AdamW with learning rate $$1\!\times\!10^{-6}$$, $$\beta=(0.9,0.95)$$, and $$\epsilon=10^{-15}$$. `seq-mean-token-mean` loss aggregation, asymmetric clipping with $$\epsilon_H=0.27$$, and otherwise `verl` defaults.

## 5. Quantization-side strategies
{: id="5-quantization-side-strategies"}

Section [8](#8-where-the-accuracy-goes-training-versus-inference) splits the accuracy gaps that follow into the training term (I) and the inference term (II) of Equation (8).

### 5.1. Layer coverage is the dominant axis
{: id="5-1-layer-coverage-is-the-dominant-axis"}

We begin by investigating how much selectively skipping the quantization of some layers helps in reducing the policy mismatch to BF16. The rollout stays at NVFP4 W4A4 throughout, and only which projections it quantizes changes. Figures 4a and 4b vary the layer scheme with no rollout-side tricks like ScaleSweep (SS) or Residual Compensation (RC). The layer schemes in these panels are: *all*, every linear including attention q/k/v/o in every layer; *MLP-only* (dense) / *MoE-only* (MoE), attention left in BF16 so only the MLP or expert GEMMs are quantized; *all-except-15%*, everything including attention but only in the first 85% of layers; and *MLP-except-15%* / *MoE-except-15%*, both restrictions at once.

In the asynchronous 30B setting of Figure [4a](#fig-4a), quantizing all projections plateaus, turns over around step 75, and decays for the rest of the run, with the KL climbing as it goes. Keeping the attention projections in BF16 removes the collapse: both *MoE-only* and *MoE-except-15%* track the BF16 baseline to the end of the run, at flat and low KL.

{% include figure.liquid path="assets/img/2027-04-30-4-bit-rl-training/v2_layers_30b_plain.png" class="img-fluid" alt="Qwen3-30B-A3B layer-coverage sweep without tricks: the all-projections run collapses while attention-sparing runs track the baseline, with the collapsing run at three to four times the mismatch KL" %}
<div class="caption" id="fig-4a" markdown="span"><strong>Figure 4a.</strong> <strong>Qwen3-30B-A3B</strong>, fully asynchronous at <code>trigger</code>=4, no tricks, W4A16 QAT trainer. Layer coverage decides stability on the MoE model.</div>

The dense synchronous 4B setting of Figure [4b](#fig-4b) gives the same ordering. Accuracy degrades monotonically with coverage, as does the KL. Every configuration is stable there, so the differences appear as a gap in final evaluation accuracy rather than as a collapse.

{% include figure.liquid path="assets/img/2027-04-30-4-bit-rl-training/v2_layers_4b_plain.png" class="img-fluid" alt="Qwen3-4B layer-coverage sweep without tricks: accuracy separates into bands by layer coverage, with a matching ladder in rollout-trainer KL" %}
<div class="caption" id="fig-4b" markdown="span"><strong>Figure 4b.</strong> The same sweep as in Figure 4a on <strong>Qwen3-4B</strong>, synchronous. Every configuration is stable here, so the layer schemes separate as a gap in accuracy rather than as a collapse.</div>

**Quantizing the final layers matters less than quantizing the attention projections.** Humans&amp; <d-cite key="humansandnvfp4"></d-cite> leaves both the last 15% of layers and the attention projections in BF16, so the two restrictions are not separable from the published recipe. Both help, but they are not interchangeable. On 4B, *all-except-15%* improves on *all* in both accuracy and KL, and *MLP-only* improves on it further. *All-except-15%* skips the trailing layers but still quantizes attention, and it still collapses even with the rollout-side tricks turned on to minimize the mismatch (Figure [5](#fig-5)), while both *MoE-only* variants stay on the baseline.

{% include figure.liquid path="assets/img/2027-04-30-4-bit-rl-training/v2_layers_30b_ssrc.png" class="img-fluid" alt="Qwen3-30B-A3B layer-coverage sweep with the full ScaleSweep plus residual-compensation stack; the all-projections run still collapses" %}
<div class="caption" id="fig-5"><strong>Figure 5.</strong> Skipping the trailing 15% of layers does not substitute for sparing attention. This is the layer-coverage sweep with rollout-side tricks SS+RC enabled to minimize policy mismatch, on <strong>Qwen3-30B-A3B</strong> asynchronous.</div>

### 5.2. Rollout-side tricks matter less than layer coverage
{: id="5-2-rollout-side-tricks-matter-less-than-layer-coverage"}

We now hold the layer scheme fixed and vary the rollout-side tricks instead. The rollout stays at NVFP4 W4A4 with a W4A16 QAT trainer throughout, and only whether the tricks are applied changes. The QAT trainer also reduces the mismatch on its own, which the [next subsection](#5-3-trainer-forward-precision-w4a16-qat) takes up.

Figures 6a and 6b repeat that comparison at the two ends of the coverage axis, with all projections quantized and with attention spared. Crossing the two tricks gives the four labels used here: *plain* (neither), *SS* (ScaleSweep), *RC* (Residual Compensation) and *SS+RC* (both). In both 30B panels SS+RC reduces the minimum $$\mathrm{KL}(\pi_{\mathrm{roll}}\!\parallel\!\pi_{\mathrm{old}})$$ relative to plain, and in both the reduction tracks RC: RC alone reaches the same KL as SS+RC, while SS alone is indistinguishable from plain.

**On 30B the accuracy effect is inconclusive.** With all projections quantized, every trick combination still collapses, and at roughly the same step. Under *MoE-except-15%* no run collapses and the four are within noise of each other and of the baseline.

{% include figure.liquid path="assets/img/2027-04-30-4-bit-rl-training/v2_tricks_30b_all.png" class="img-fluid" alt="Qwen3-30B-A3B quantization-trick sweep under full layer coverage; the tricks reduce the minimum KL but every run still collapses" %}
<div class="caption" id="fig-6a"><strong>Figure 6a.</strong> The tricks are second-order to layer coverage. <strong>Qwen3-30B-A3B</strong> asynchronous with a W4A16 QAT trainer, all projections quantized. SS+RC reduces the minimum mismatch KL, and every run still collapses.</div>

{% include figure.liquid path="assets/img/2027-04-30-4-bit-rl-training/v2_tricks_30b_mlp15.png" class="img-fluid" alt="Qwen3-30B-A3B quantization-trick sweep under MoE-except-15 percent coverage; no run collapses and all four sit within noise of the baseline" %}
<div class="caption" id="fig-6b"><strong>Figure 6b.</strong> The same comparison as Figure 6a, under <em>MoE-except-15%</em>. No run collapses, and the four are within noise of each other and of the baseline.</div>

**On 4B, they help overall.** In the synchronous dense setting the tricks improve final accuracy at both ends of the coverage axis, with more improvement if the quantization is more aggressive: with all projections quantized (Figure 7), the full stack recovers a large part of the gap to the *MLP-except-15%* configuration. Based on the rollout-trainer KL, RC provides the most benefit, with SS only causing marginal KL reduction. In terms of accuracy, however, SS plus RC is better than RC alone.

{% include figure.liquid path="assets/img/2027-04-30-4-bit-rl-training/v2_tricks_4b_all.png" class="img-fluid" alt="Qwen3-4B quantization-trick sweep under full layer coverage" %}
<div class="caption" id="fig-7"><strong>Figure 7.</strong> This is the one place the tricks visibly buy accuracy: <strong>Qwen3-4B</strong> synchronous, all projections quantized, W4A16 QAT trainer.</div>

The KL reduction aligns with theory. The bound quoted here is [Theorem 1](#9-2-bounding-the-kl-divergence-by-the-quantization-error), stated and proved later in the post. In the MLP/expert-only layer scheme the per-token rollout-trainer KL is bounded by $$\tfrac18 D_U^2 L_{\mathrm{LN}}^2\bigl(\sum_\ell \kappa_\ell q_\ell\bigr)^2$$, where $$q_\ell$$ is the activation-quantization error injected by quantized block $$\ell$$, $$\kappa_\ell$$ is the amplification that the sub-layers above $$\ell$$ apply to it, and the remaining constants describe the forward pass. RC reduces $$q_\ell$$ directly, so it lowers the KL ceiling quadratically. SS instead acts on the model weights, which trainer and rollout share, so it does not directly affect $$q_\ell$$; this matches SS alone being indistinguishable from plain in KL. The same weighted sum also upper-bounds the GRPO gradient bias, which leaves a non-vanishing stationarity term quadratic in it. Neither bound speaks to accuracy.

### 5.3. Trainer Forward Precision W4A16 QAT
{: id="5-3-trainer-forward-precision-w4a16-qat"}

A BF16 trainer forward evaluates the master weights at full precision while the rollout engine runs those same weights at 4 bits, so the two policies differ even at identical parameters. Quantization-aware training narrows that gap by letting the trainer's forward pass see quantized weights as well. Across the panels here the rollout stays at NVFP4 W4A4 and token TIS is on in every run, while layer coverage and the rollout-side tricks are fixed within each comparison but differ between panels, which is itself part of the result.

The Humans&amp; rationale for a quantized trainer forward is that it removes the trainer/rollout kernel mismatch. Figures 8 and 9 test this by swapping the weight-only W4A16 QAT trainer for full W4A4 QAT, which puts the trainer's forward on the same grid as the rollout's.

W4A4 QAT increases the mismatch instead of decreasing it. On 4B the two trainers reach the same accuracy at both layer schemes we tried, but W4A4 QAT runs roughly 4x the KL (Figure 8). In the asynchronous 30B setting the extra mismatch is not free: with all projections quantized and SS+RC enabled, W4A4 QAT collapses roughly three times sooner than W4A16 QAT (Figure 9).

{% include figure.liquid path="assets/img/2027-04-30-4-bit-rl-training/v2_qat_4b_mlp15_ssrc.png" class="img-fluid" alt="Qwen3-4B trainer-precision comparison under MoE-except-15 percent with tricks; W4A16 and W4A4 QAT reach the same accuracy but W4A4 runs roughly four times the KL" %}
{% include figure.liquid path="assets/img/2027-04-30-4-bit-rl-training/v2_qat_4b_all_plain.png" class="img-fluid" alt="Qwen3-4B trainer-precision comparison under full coverage without tricks; the two trainers are about 1.4 times apart in KL" %}
<div class="caption" id="fig-8"><strong>Figure 8.</strong> Same accuracy, more mismatch. Gap size depends on the layer scheme. Top: <strong>Qwen3-4B</strong> synchronous, <em>MLP-except-15%</em> with SS+RC, where W4A4 QAT runs roughly 4x the KL of W4A16. Bottom: the same comparison under full coverage with no tricks.</div>

This corroborates the mechanism QUADS proposes <d-cite key="zhuge2026quadsstabilizingnvfp4reinforcement"></d-cite>. The trainer's activations are not the rollout's even at the same nominal precision, and quantizing both to a coarse grid amplifies that difference rather than cancelling it, since two nearby values can round to different grid points. Weight-only QAT is both cheaper and lower-mismatch, and we use it as the default.

{% include figure.liquid path="assets/img/2027-04-30-4-bit-rl-training/v2_qat_30b_all_ssrc.png" class="img-fluid" alt="Qwen3-30B-A3B trainer-precision comparison under full coverage with tricks; W4A4 QAT collapses roughly three times sooner than W4A16" %}
<div class="caption" id="fig-9"><strong>Figure 9.</strong> This is <strong>Qwen3-30B-A3B</strong> asynchronous, all projections with SS+RC: W4A4 QAT collapses.</div>

**The findings survive higher staleness.** Because the 30B runs are fully asynchronous, one obvious worry is that we tuned the conclusion to a particular amount of off-policyness. We repeated the layer-coverage sweep at `trigger`=8 instead of 4, doubling the number of optimizer steps the rollout weights lag behind, so rollout data is up to seven gradient steps stale, and the ordering is unchanged. Quantizing all projections still collapses, while *MoE-except-15%* still reaches the baseline.

{% include figure.liquid path="assets/img/2027-04-30-4-bit-rl-training/v2_layers_30bt8_plain.png" class="img-fluid" alt="Qwen3-30B-A3B layer-coverage sweep at doubled staleness; the collapse versus no-collapse ordering is unchanged" %}
<div class="caption" id="fig-10"><strong>Figure 10.</strong> Same conclusion at <code>trigger</code>=8, double the staleness of <code>trigger</code>=4. This is the layer-coverage sweep on <strong>Qwen3-30B-A3B</strong> asynchronous, with neither SS nor RC applied and token TIS on in every run.</div>

### 5.4. Rollout numerics
{: id="5-4-rollout-numerics"}

We now change the numerical format itself. Coverage is held at the MLP or MoE GEMMs only, and the rollout runs MXFP4 weights with MXFP8 activations in place of NVFP4 W4A4, which is close to what several open-weight releases ship: [GPT-OSS-120B](https://huggingface.co/openai/gpt-oss-120b), [DeepSeek-V4-Pro](https://huggingface.co/deepseek-ai/DeepSeek-V4-Pro) and [MiMo-V2.5-Pro](https://huggingface.co/XiaomiMiMo/MiMo-V2.5-Pro-FP4-DFlash) all carry MXFP4 MoE experts. Figures 11 and 12 vary the correction and the trainer within that format, on the dense 4B and the MoE 30B model respectively.

The MXFP4 weight grid is still coarse enough that it does not make the mismatch benign, even with the activations at 8 bits. Without a policy mismatch correction both models still fail, as they did under NVFP4, and token TIS removes the failure in both.

TIS is not sufficient. With TIS on, although both models train stably, yet neither reaches its BF16-rollout baseline, and on the MoE model that gap is present even in the *synchronous* setting. Adding an MX QAT trainer lowers the mismatch by about an order of magnitude on 4B and recovers part of the gap, but on 30B the same change lowers the KL further still and ends slightly below the TIS-only run in accuracy.

{% include figure.liquid path="assets/img/2027-04-30-4-bit-rl-training/mx_numerics_4b.png" class="img-fluid" alt="Qwen3-4B dense trained with MXFP4-weight, MXFP8-activation rollouts: left panel held-out accuracy against training step for four runs, right panel the rollout-trainer KL on a log axis" %}
<div class="caption" id="fig-11" markdown="span"><strong>Figure 11.</strong> <strong>Qwen3-4B</strong> dense with MXFP4 weights and MXFP8 activations in the rollout engine, against the BF16-rollout baseline (dashed black). Left: held-out accuracy (mean@16). Right: $$\mathrm{KL}(\pi_{\mathrm{roll}}\,\|\,\pi_{\mathrm{old}})$$ on a log axis.</div>

{% include figure.liquid path="assets/img/2027-04-30-4-bit-rl-training/mx_numerics_30b.png" class="img-fluid" alt="The same four-series MXFP4 comparison on the 30B mixture-of-experts model: left panel held-out accuracy against training step, right panel the rollout-trainer KL on a log axis" %}
<div class="caption" id="fig-12" markdown="span"><strong>Figure 12.</strong> The same comparison on the 30B MoE model, synchronous. Left: held-out accuracy (mean@16). Right: $$\mathrm{KL}(\pi_{\mathrm{roll}}\,\|\,\pi_{\mathrm{old}})$$ on a log axis.</div>

## 6. Policy mismatch corrections
{: id="6-policy-mismatch-corrections"}

The quantization-side strategies above all attack the policy mismatch directly, and we measured what each of them does to it through the KL divergence. Every one of those runs held the correction fixed at token-level truncated importance sampling (TIS). Here we take the other route: we leave the mismatch that 4-bit rollouts create in place and ask how far a correction can go in mitigating its effect on training. A correction acts on the training term (I) of Equation (8), and Section [8](#8-where-the-accuracy-goes-training-versus-inference) shows how much of the gap that term carries.

In this section, we hold the quantization fixed (Qwen3-4B synchronous, W4A4 rollout with all projections quantized, no tricks, W4A16 QAT trainer) and vary the policy mismatch correction (Figure [13](#fig-13)). Let us consider TIS and Score Centering (SC) in a unified expression. Both of them change only the per-token gradient of the clipped objective in equation (6), which, assuming no clipping (especially in the synchronous RL case when $$\pi_\theta = \pi_{\mathrm{old}}$$), is

$$
\begin{aligned}
g_t \;&=\; A(s_t,a_t)\Big[\, \psi_t(a_t) \;-\; \lambda\, \mathbb{E}_{v \sim \pi_{\mathrm{roll}}(\cdot \mid s_t)}\big[\psi_t(v)\big] \Big], \\
\psi_t(v) \;&=\; \omega_t(v)\, r_t(v)\, \nabla_\theta \log \pi_\theta(v \mid s_t),
\end{aligned} \tag{9}
$$

where $$r_t(v) = \pi_\theta(v \mid s_t)/\pi_{\mathrm{old}}(v \mid s_t)$$ is the PPO ratio, $$\omega_t$$ is the policy mismatch weight, and $$\lambda$$ switches the centering term on. Those two are what the corrections set, as follows, writing $$\rho_t(v) = \min\!\big(c,\ \pi_{\mathrm{old}}(v \mid s_t)/\pi_{\mathrm{roll}}(v \mid s_t)\big)$$ for the truncated ratio with $$c = 2$$:

| Policy mismatch correction | $$\omega_t(v)$$ | $$\lambda$$ |
|---|---|---|
| none | $$1$$ | $$0$$ |
| untruncated token IS | $$\pi_{\mathrm{old}}(v \mid s_t)/\pi_{\mathrm{roll}}(v \mid s_t)$$ | $$0$$ |
| token TIS | $$\rho_t(v)$$ | $$0$$ |
| SC alone <d-cite key="marek2026scorecentering"></d-cite> | $$1$$ | $$1$$ |
| TIS + SC | $$\rho_t(v)$$ | $$1$$ |
{: .boxed}

**What the correction removes.** Every policy mismatch correction targets the same quantity: the bias of the expected update, because the tokens come from the sampler rather than from the trainer. At position $$t$$, against the on-policy update, that bias splits into two parts,

$$
\begin{aligned}
\mathrm{bias}_t \;&=\; \mathbb{E}_{a\sim\pi_{\mathrm{roll}}}\big[A\,\psi_t(a)\big] - \mathbb{E}_{a\sim\pi_\theta}\big[A\,\nabla_\theta\log\pi_\theta(a\mid s_t)\big] \\
&=\; \underbrace{\bar A_t\,\bar\psi_t}_{\text{drift}} \;+\; \underbrace{\sum_v e_t(v)\,\pi_\theta(v\mid s_t)\,\big(A(s_t,v)-\bar A_t\big)\,\nabla_\theta\log\pi_\theta(v\mid s_t)}_{\text{misweighting}} ,
\end{aligned} \tag{10}
$$

where $$e_t(v) := \pi_{\mathrm{roll}}(v\mid s_t)\,\omega_t(v)/\pi_{\mathrm{old}}(v\mid s_t) - 1$$ is the part of the mismatch that $$\omega_t$$ leaves uncorrected, $$\bar\psi_t := \mathbb{E}_{v\sim\pi_{\mathrm{roll}}(\cdot\mid s_t)}[\psi_t(v)]$$ is the weighted score averaged over what the sampler could have produced, and $$\bar A_t := \mathbb{E}_{v\sim\pi_{\mathrm{roll}}(\cdot\mid s_t)}[A(s_t,v)]$$ is the mean advantage at the position.

The drift moves the policy along $$\bar\psi_t$$, a direction set by $$e_t$$ rather than by the reward; with no correction and $$\pi_\theta = \pi_{\mathrm{old}}$$ it is $$\bar\psi_t = -\nabla_\theta \mathrm{KL}(\pi_{\mathrm{roll}}\,\|\,\pi_\theta)$$, so every step pulls the trainer toward the sampler. The misweighting gives the tokens that the sampler over- or under-produces too much or too little credit for how good they are. Both terms are set by $$e_t$$, and so by $$\omega_t$$: it equals $$\pi_{\mathrm{roll}}/\pi_{\mathrm{old}} - 1$$ with no correction, zero with untruncated IS, which removes both terms at the price of variance, and $$-\big(1 - c\,\pi_{\mathrm{roll}}/\pi_{\mathrm{old}}\big)_+$$ with TIS, nonzero exactly on the tokens where truncation is active.

**Score centering (SC).** Where $$e_t$$ remains non-zero, SC <d-cite key="marek2026scorecentering"></d-cite> leaves $$\omega_t$$ at one and removes the drift directly, subtracting $$\bar\psi_t$$ from $$\psi_t(a_t)$$ in each token's update,

$$
g_t^{\mathrm{SC}} \;=\; A(s_t,a_t)\big[\psi_t(a_t) - \bar\psi_t\big]. \tag{11}
$$

In expectation the subtracted term is the drift, much as a reward baseline centers the advantage. It leaves the misweighting, which would need the advantage of every token that was not sampled. We compute $$\bar\psi_t$$ over the sampler's top-$$k$$ head, which vLLM returns, and approximate the tail from $$\pi_\theta$$; $$k = 32$$ and $$k = 128$$ give the same accuracy, but $$k = 32$$ adds far less generation time.

{% include figure.liquid path="assets/img/2027-04-30-4-bit-rl-training/rev_corrections_4b.png" class="img-fluid" alt="Qwen3-4B policy mismatch correction sweep at fixed quantization: every policy mismatch correction holds the KL flat and reaches the same plateau except the run without one, whose KL climbs" %}
<div class="caption" id="fig-13" markdown="span"><strong>Figure 13.</strong> The policy mismatch correction axis at fixed quantization: <strong>Qwen3-4B</strong> synchronous, W4A4 rollout, all projections, no tricks, W4A16 QAT. Left: AIME24 accuracy (mean@16). Right: the rollout-trainer KL, EMA-smoothed. Only the run without any policy mismatch correction (none) climbs in KL, and it is the only one whose accuracy declines. The inset zooms in on the KL of the other runs. The dashed line is the BF16-rollout baseline.</div>

**Policy mismatch correction is needed.** Without any (none), accuracy tracks the corrected runs for a while and then declines, while its KL climbs away; it is the only run in the sweep whose accuracy declines and the only one whose KL rises, and the decline came before the KL rise. Every corrected run (IS only, TIS, SC, TIS+SC) holds its KL flat and reaches a similar plateau. That SC alone suffices suggests that, at this level of mismatch, the uncorrected run suffers mainly from the drift rather than from the per-token misweighting that importance sampling targets.

**TIS + SC helps only where TIS alone fails.** On the 4B configuration above, adding SC to TIS brings no meaningful gain. The combination matters when the mismatch is larger or compounds over time:

- *Without QAT*, where the mismatch is larger, TIS alone slides. Adding SC removes the slide and brings the run level with the W4A16 QAT one, at an equally flat KL (Figure [14](#fig-14)).
- *In the asynchronous 30B run*, where staleness adds to the mismatch, TIS alone collapses (Figure 4a). With SC added, the run stays above it at every evaluation, reaches the BF16-rollout baseline and holds a flat KL to the end of the run (Figure [15](#fig-15)).

{% include figure.liquid path="assets/img/2027-04-30-4-bit-rl-training/rev_qat_sc_4b.png" class="img-fluid" alt="Qwen3-4B without QAT: TIS alone slides after about 100 steps while TIS plus SC tracks the W4A16 QAT run, at the same doubled KL" %}
<div class="caption" id="fig-14" markdown="span"><strong>Figure 14.</strong> SC in the QAT-free setting: <strong>Qwen3-4B</strong> synchronous, BF16 trainer, W4A4 rollout, all projections, no tricks. TIS alone against TIS plus SC, with the W4A16 QAT run (TIS) for reference. Left: AIME24 accuracy (mean@16). Right: the rollout-trainer KL.</div>

{% include figure.liquid path="assets/img/2027-04-30-4-bit-rl-training/rev_sc_30b.png" class="img-fluid" alt="Qwen3-30B-A3B asynchronous, all projections, plain, TIS versus TIS plus score centering; the TIS-only run collapses while the TIS + SC run keeps improving at a flat KL" %}
<div class="caption" id="fig-15" markdown="span"><strong>Figure 15.</strong> <strong>Qwen3-30B-A3B</strong> fully asynchronous at <code>trigger</code>=4, all projections, no tricks, W4A16 QAT: TIS alone, the collapsing run of Figure 4a, against TIS + SC. Left: AIME24 accuracy (mean@16). Right: the rollout-trainer KL. The dashed line is the BF16-rollout baseline at the same staleness.</div>

Policy mismatch corrections and quantization-side strategies act at different points. A correction does not reduce the mismatch: in the first steps of every run in Figure [13](#fig-13), when all runs still have the same model weights, the KL is the same whichever correction is used. What it does is keep the mismatch that is already there from steering the gradient, and with it the model, in the wrong direction. Layer coverage and residual compensation (RC) instead reduce the mismatch itself, so the KL is lower from the first step and the gradient is distorted less to begin with.

## 7. Coding tasks
{: id="7-coding-tasks"}

Everything so far trains on math. To check that these findings are not specific to that task, we repeat the ablation on code. Qwen3-4B-Base is trained with GRPO on DeepCoder-TACO problems for 500 steps, and the rollout engine is NVFP4 W4A4 as before. Every tenth checkpoint is scored on HumanEval+, MBPP+ and a held-out split of TACO problems, reported as pass@1. We vary the policy mismatch correction and the trainer precision as in the math runs, and we try two layer coverage settings: all linear projections quantized (Figure [16](#fig-16)), and only the FFN layers, with the attention projections left in BF16 (Figure [17](#fig-17)).

<div class="l-page">
  {% include figure.liquid path="assets/img/2027-04-30-4-bit-rl-training/coding4b_kl_and_served_evals.png" class="img-fluid" alt="Four panels for coding RL on Qwen3-4B-Base: rollout-trainer KL on a log axis, then pass@1 on HumanEval+, MBPP+ and TACO, for five runs" %}
</div>
<div class="caption" id="fig-16" markdown="span"><strong>Figure 16.</strong> <strong>Qwen3-4B-Base</strong> trained on DeepCoder-TACO coding problems with 4-bit NVFP4 rollouts, 500 steps. Leftmost panel: per-token $$\mathrm{KL}(\pi_{\mathrm{roll}}\,\|\,\pi_{\mathrm{old}})$$ on the sampled tokens, log scale. The remaining three: pass@1 on HumanEval+, MBPP+ and TACO, each model served in its own rollout precision, 4-bit for the NVFP4 runs and BF16 for the baseline.</div>

<div class="l-page">
  {% include figure.liquid path="assets/img/2027-04-30-4-bit-rl-training/coding4b_ffnonly_kl_and_served_evals.png" class="img-fluid" alt="FFN-only quantization on coding: rollout-trainer KL on a log axis, then pass@1 on HumanEval+, MBPP+ and TACO, for five runs" %}
</div>
<div class="caption" id="fig-17" markdown="span"><strong>Figure 17.</strong> The same setup with only the FFN layers quantized to NVFP4 W4A4; the attention projections stay BF16. Leftmost panel: rollout-trainer KL on a log axis, roughly half that of the all-layer runs in Figure 16. The remaining three: pass@1 with each model served in its rollout precision.</div>

The coding runs behave the same way as the math runs. Without a policy mismatch correction the mismatch runs away mid-training and the run collapses, at both coverage settings; with token-level truncated importance sampling (TIS) every 4-bit configuration trains stably through step 500. Restricting quantization to the FFN layers lowers the mismatch KL, and with it the gap to the BF16-rollout baseline on all three benchmarks. Layer coverage is again the axis that matters most, and the attention projections are again the expensive thing to quantize.

**The same holds in the MX format.** We repeat the coding ablation with the MX rollouts of Section [5.4](#5-4-rollout-numerics), MXFP4 weights with MXFP8 activations, on the dense 4B model (Figure [18](#fig-18)) and on the Qwen3-30B-A3B-Base MoE model (Figure [19](#fig-19)). On 4B the ordering is the same as under NVFP4: without a correction the mismatch runs away mid-training and the run collapses, while both TIS runs train stably and sit a few points below the BF16 baseline. Adding an MX QAT trainer lowers the mismatch KL by about an order of magnitude and closes part of that gap. On 30B both TIS runs stay close to the baseline throughout; no uncorrected run was trained for that model.

<div class="l-page">
  {% include figure.liquid path="assets/img/2027-04-30-4-bit-rl-training/coding4b_mx_kl_and_served_evals.png" class="img-fluid" alt="Four panels for MX coding RL on Qwen3-4B-Base: rollout-trainer KL on a log axis, then pass@1 on HumanEval+, MBPP+ and TACO, for four runs" %}
</div>
<div class="caption" id="fig-18" markdown="span"><strong>Figure 18.</strong> <strong>Qwen3-4B-Base</strong> trained on DeepCoder-TACO with MX rollouts, MXFP4 weights and MXFP8 activations. Leftmost panel: rollout-trainer KL, log scale. The remaining three: pass@1 on HumanEval+, MBPP+ and TACO, each model served in its own rollout precision. For the MX QAT run the KL is measured against the fake-quantized trainer rather than BF16.</div>

<div class="l-page">
  {% include figure.liquid path="assets/img/2027-04-30-4-bit-rl-training/coding30b_mx_kl_and_served_evals.png" class="img-fluid" alt="The same MX coding comparison on Qwen3-30B-A3B-Base: rollout-trainer KL on a log axis, then pass@1 on HumanEval+, MBPP+ and TACO, for three runs" %}
</div>
<div class="caption" id="fig-19" markdown="span"><strong>Figure 19.</strong> <strong>Qwen3-30B-A3B-Base</strong>, the same experiment on the MoE model. Leftmost panel: rollout-trainer KL, log scale. The remaining three: pass@1 with each model served in its own rollout precision. No uncorrected run was trained for this model.</div>

## 8. Where the accuracy goes: training versus inference
{: id="8-where-the-accuracy-goes-training-versus-inference"}

A policy mismatch correction may be enough to keep the 4-bit runs from collapsing, but stability is not the whole story. Even the runs that trained cleanly to their plateau stayed below the BF16-rollout baseline, and that residual gap tracked the layer coverage and the quantization tricks rather than the correction. Recall the decomposition in Equation (8): the checkpoint $$\theta_{\mathrm{Q}}$$ that 4-bit-rollout training produced may simply be a worse model than the BF16-rollout checkpoint $$\theta_{\mathrm{B}}$$, which is the training gap (I), $$J(\pi_{\theta_{\mathrm{B}}}) - J(\pi_{\theta_{\mathrm{Q}}})$$; or $$\theta_{\mathrm{Q}}$$ may be just as good a model and lose its accuracy only when the quantized engine runs it, which is the inference gap (II), $$J(\pi_{\theta_{\mathrm{Q}}}) - J(\tilde\pi_{\theta_{\mathrm{Q}}})$$.

Term (I) is easy to measure: we evaluate the stored BF16 master weights of $$\theta_{\mathrm{Q}}$$ in an unquantized engine, which gives $$J(\pi_{\theta_{\mathrm{Q}}})$$. Evaluated that way, every checkpoint trained with 4-bit rollouts that did not collapse is at parity with the model trained with BF16 rollouts (Figure [20](#fig-20)). On 4B synchronous training the training gap is therefore close to zero, and almost all of the observed gap, including those in Figures 4 and 7, is the inference gap: 4-bit rollouts did not impair learning, they cost accuracy when the trained policy is *evaluated* at 4 bits. A third evaluation with a W4A16 engine, which keeps the 4-bit weights but leaves the activations unquantized, recovers little of it, so the cost sits mostly in the quantized weights. ScaleSweep (SS) shrinks that part: it leaves the training KL unchanged, because trainer and rollout share those weights, but it makes the 4-bit model itself more accurate.

{% include figure.liquid path="assets/img/2027-04-30-4-bit-rl-training/rev_eval_bf16_vs_w4a4.png" class="img-fluid" alt="Same checkpoint evaluated with the W4A4 rollout engine, a W4A16 engine and in BF16: in BF16 every quantized-rollout run matches the BF16-trained baseline, and most of the 4-bit loss is already present with W4A16" %}
<div class="caption" id="fig-20" markdown="span"><strong>Figure 20.</strong> <strong>Qwen3-4B</strong> synchronous, W4A16 QAT, TIS + SC. Each checkpoint evaluated three ways: with its W4A4 rollout engine, with a W4A16 engine that keeps the 4-bit weights but not the activation quantization, and with its BF16 master weights. AIME24 mean@16, one evaluation each.</div>

This is also why no policy mismatch correction in Figure [13](#fig-13) closes the gap: a correction changes what the trainer learns, and the trainer already learns as well as it does with BF16 rollouts. Every run sharing the all-projections, no-tricks W4A4 rollout reaches the same plateau whatever its trainer precision or correction, even across a factor of two in KL (Figure [21](#fig-21)). The rollout configuration, not the KL level, sets the plateau.

{% include figure.liquid path="assets/img/2027-04-30-4-bit-rl-training/rev_kl_vs_plateau.png" class="img-fluid" alt="Plateau accuracy against mean rollout-trainer KL for every Qwen3-4B run, coloured by rollout configuration: runs sharing a rollout configuration share a plateau across a factor of two in KL" %}
<div class="caption" id="fig-21" markdown="span"><strong>Figure 21.</strong> Plateau accuracy (mean over evaluations at steps 30–100) against the mean rollout-trainer KL over the same steps, for every <strong>Qwen3-4B</strong> synchronous run, coloured by rollout configuration. Within the all-projections, no-tricks rollout (blue) the trainer precision and policy mismatch correction vary and the KL spans 0.029–0.066, but the plateau does not move beyond noise except for the uncorrected run.</div>

**The training gap is near zero throughout training.** Figure [20](#fig-20) reads the three evaluations off the final checkpoint of each run. The same comparison can also be made along the whole run, and Figure [22](#fig-22) does that for the MXFP4-rollout run of Figure [11](#fig-11) with a BF16 trainer and TIS: its intermediate checkpoints are re-evaluated with the quantization removed, so the training gap is tracked across training rather than read off at one point. Served in BF16, those checkpoints meet the BF16-rollout baseline early in training and stay on it for the rest of the run, so the training gap is near zero throughout and not only at the final checkpoint.

<div style="max-width: 532px; margin: 0 auto;">
  {% include figure.liquid path="assets/img/2027-04-30-4-bit-rl-training/mx_numerics_4b_bf16_eval.png" class="img-fluid" alt="Validation accuracy against training step for three series: the BF16-rollout baseline, the MXFP4-rollout run with its checkpoints served in BF16, and the same run served in MXFP4" %}
</div>
<div class="caption" id="fig-22" markdown="span"><strong>Figure 22.</strong> Intermediate checkpoints of the <strong>Qwen3-4B</strong> MXFP4-rollout run, served in BF16 (blue) and through the MXFP4 W4A8 engine (grey), against the BF16-rollout baseline (dashed). Term (I) is near zero in this numerical format too, and the visible gap is term (II).</div>

**The same holds for coding tasks.** Figures [23](#fig-23) and [24](#fig-24) repeat the same experiment for the coding runs, at NVFP4 W4A4: the intermediate checkpoints of Figures [16](#fig-16) and [17](#fig-17) are re-evaluated in BF16, at both layer coverage settings. The result is the same. As long as training does not collapse, which is the case whenever TIS is applied, the BF16-served evaluations match the BF16 baseline on all three benchmarks, and the run without TIS stays collapsed. The gap visible when these models are served at 4 bits is therefore the inference term (II) on coding tasks as well.

<div class="l-page">
  {% include figure.liquid path="assets/img/2027-04-30-4-bit-rl-training/coding4b_bf16_served_evals.png" class="img-fluid" alt="The same five coding runs with every checkpoint served in BF16: pass@1 on HumanEval+, MBPP+ and TACO" %}
</div>
<div class="caption" id="fig-23" markdown="span"><strong>Figure 23.</strong> <strong>Qwen3-4B-Base</strong>, the all-layer checkpoints of Figure 16, every one served in BF16. The TIS runs come back to the baseline on all three benchmarks, so the 4-bit penalty in Figure 16 is the cost of <em>serving</em> in 4 bits rather than of what the model learned. The run without TIS stays collapsed.</div>

<div class="l-page">
  {% include figure.liquid path="assets/img/2027-04-30-4-bit-rl-training/coding4b_ffnonly_bf16_served_evals.png" class="img-fluid" alt="The same five FFN-only coding runs with every checkpoint served in BF16: pass@1 on HumanEval+, MBPP+ and TACO" %}
</div>
<div class="caption" id="fig-24" markdown="span"><strong>Figure 24.</strong> <strong>Qwen3-4B-Base</strong>, the FFN-only checkpoints of Figure 17, all served in BF16. Every TIS run returns to the baseline, so the remaining gap in Figure 17 is again the cost of 4-bit serving.</div>

**The MX coding runs split the same way, except on 30B.** Re-evaluating the MX checkpoints in BF16 puts both 4B TIS runs back on the baseline (Figure [25](#fig-25)), so the gap in Figure [18](#fig-18) is the inference term again. On 30B the MX-served and BF16-served evaluations are close to each other (Figure [26](#fig-26)), so the small remaining gap there is not the cost of serving in MX. This is consistent with larger models being more robust to quantization.

<div class="l-page">
  {% include figure.liquid path="assets/img/2027-04-30-4-bit-rl-training/coding4b_mx_bf16_served_evals.png" class="img-fluid" alt="The four MX coding runs on Qwen3-4B-Base with every checkpoint served in BF16: pass@1 on HumanEval+, MBPP+ and TACO" %}
</div>
<div class="caption" id="fig-25" markdown="span"><strong>Figure 25.</strong> <strong>Qwen3-4B-Base</strong>, the MX checkpoints of Figure 18, every one served in BF16. Both TIS runs come back to the baseline on all three benchmarks, so the gap in Figure 18 is the cost of <em>serving</em> in MX. The run without TIS stays collapsed.</div>

<div class="l-page">
  {% include figure.liquid path="assets/img/2027-04-30-4-bit-rl-training/coding30b_mx_bf16_served_evals.png" class="img-fluid" alt="The three MX coding runs on Qwen3-30B-A3B-Base with every checkpoint served in BF16: pass@1 on HumanEval+, MBPP+ and TACO" %}
</div>
<div class="caption" id="fig-26" markdown="span"><strong>Figure 26.</strong> <strong>Qwen3-30B-A3B-Base</strong>, the MX checkpoints of Figure 19, served in BF16. Both runs stay close to the baseline, and the remaining gap is about the same as when they are served in MX.</div>

**Which term matters depends on how the model is served.** The quantized engine is only needed during training. If the final checkpoint is served in BF16, only the training gap (I) applies, and that term is near zero once a correction prevents collapse. The quantization-side strategies are then unnecessary, since SS, RC and sparing the last 15% of layers all act on the inference gap (II). The 4-bit rollouts still give their generation speedup during training, without affecting what the model learns. These strategies are needed only when the trained policy is itself served at 4 bits.

**Overhead of policy mismatch corrections and quantization-side strategies.** TIS is the cheapest, a clamp and a multiply in the loss, and the rollout log-probabilities come from the sampler anyway. W4A16 QAT adds little. SC costs more, since the sampler must return the top-$$k$$ log-probabilities of every generated token, and that cost grows with $$k$$; $$k = 32$$ and $$k = 128$$ reach the same accuracy, so we use $$k = 32$$. The quantization-side strategies are the most expensive: SS costs trainer time, because the fake-quant forward searches the block scales of every quantized weight on every pass, and RC costs generation time, from its extra activation-quantization pass. This blog post is primarily concerned with preserving accuracy, but 4-bit rollouts are adopted for throughput in the first place, so keeping these overheads small through performance optimization matters just as much.

## 9. Quantization-Induced Policy Mismatch and Convergence Analysis
{: id="9-quantization-induced-policy-mismatch-and-convergence-analysis"}

The rest of the post is theoretical. We ask what the rollout-trainer KL divergence actually measures, bound it in terms of the quantization error, and bound the bias that the policy mismatch introduces into the GRPO gradient.

Most papers in low-precision RL report the mean KL divergence between the rollout engine's sampling distribution and the trainer's recomputed distribution, $$\mathrm{KL}(\pi_{\mathrm{roll}}\,\|\,\pi_{\mathrm{old}})$$, averaged over tokens and plotted against the training step <d-cite key="zheng2025stabilizingreinforcementlearningllms,flashrl"></d-cite>. It is one scalar, and it is already computed as a byproduct of the importance-sampling correction. Across our sub-axes its *level* does not transfer, so we read the *trend* instead.

- **Layer coverage** (Figures [4a](#fig-4a), [4b](#fig-4b), [5](#fig-5) and [10](#fig-10)): here the level does track the outcome. Accuracy degrades with coverage and so does the KL, and the configurations that collapse are the ones whose KL rises.
- **Rollout-side tricks** (Figures [6a](#fig-6a), [6b](#fig-6b) and [7](#fig-7)): SS+RC lowers the KL, yet on 30B every trick combination still collapses, and under *MoE-except-15%* the four are within noise of each other.
- **Trainer forward precision** (Figures [8](#fig-8) and [9](#fig-9)): on 4B the two trainers reach the same accuracy at very different KL, and on 30B the higher-KL trainer collapses sooner.
- **Rollout numerics** (Figures [11](#fig-11) and [12](#fig-12)): an MX QAT trainer lowers the KL on both models, but recovers only part of the gap on 4B and ends slightly below the TIS-only run on 30B.
- **Policy mismatch correction** (Figures [13](#fig-13), [14](#fig-14) and [15](#fig-15)): the corrections leave the KL level unchanged while the runs still share the same model weights, and the run whose accuracy declines, the one without any, is the one whose KL rises.

By *trend* we mean the slope of one run's KL over training steps, not its magnitude and not a comparison against another run. A KL that grows monotonically preceded every collapse we saw. A falling KL means nothing on its own: in Figure [2](#fig-2) QuRL's KL falls and its accuracy passes the BF16 reference, while in Figures [9](#fig-9) and [5](#fig-5) the KL falls as the accuracy slides. A flat, low KL is the only pattern that accompanied stable training throughout.

### 9.1. The usefulness of KL divergence as a metric
{: id="9-1-the-usefulness-of-kl-divergence-as-a-metric"}


Let us now consider what the mean KL divergence does and does not say about the importance ratio. Fix any infinitesimally small tolerance $$\varepsilon > 0$$; the supremum of the largest log-ratio over all policy pairs whose KL stays within that tolerance is infinite,

$$\sup\Bigl\{\;\bigl\lVert \log(\pi_{\mathrm{old}}/\pi_{\mathrm{roll}})\bigr\rVert_\infty \;:\; \mathrm{KL}(\pi_{\mathrm{roll}}\,\|\,\pi_{\mathrm{old}}) \le \varepsilon \;\Bigr\} \;=\; +\infty. \tag{12}$$

So a measured KL, however small, places no bound at all on the largest importance ratio in the vocabulary, and that largest ratio is what decides whether token-level truncated importance sampling (TIS) is correcting the gradient or silently discarding part of it.

However, a small KL divergence does control how *often* truncation acts on the importance ratio. The supremum is unbounded, but the probability of sampling a token whose ratio exceeds the clip level is not, and it is bounded linearly by the KL. This is formalized by the following lemma.

<div class="lemma" markdown="1">

**Lemma 1.** Fix a prefix, and write $$\pi_{\mathrm{roll}}$$ and $$\pi_{\mathrm{old}}$$ for the two next-token distributions there. Then for any clip level $$c > 1$$,

$$\Pr_{v \sim \pi_{\mathrm{roll}}}\biggl[\,\frac{\pi_{\mathrm{old}}(v)}{\pi_{\mathrm{roll}}(v)} \;\ge\; c\,\biggr] \;\le\; \frac{\mathrm{KL}(\pi_{\mathrm{roll}}\,\|\,\pi_{\mathrm{old}})}{c - 1 - \log c}. \tag{13}$$

</div>

<details class="proof" markdown="1">
<summary>Proof of Lemma 1</summary>

**Step 1** (reduction to a Bernoulli pair). For notational convenience, write $$q = \pi_{\mathrm{roll}}$$ and $$p = \pi_{\mathrm{old}}$$, and let $$w = p/q$$ denote the untruncated importance ratio. Let $$A = \{v : w(v) \ge c\}$$ be the set of tokens truncation acts on, and set $$a = q(A)$$ and $$b = p(A)$$. We need to bound $$a$$. Since $$p(v) \ge c\,q(v)$$ holds pointwise on $$A$$, summing over $$A$$ gives $$b \ge ca$$. Together with $$b \le 1$$ this confines $$a$$ to $$[0,\,1/c]$$, and the endpoint is trivial, since $$a = 1/c$$ forces $$b = 1$$ and hence $$\mathrm{KL}(q\,\|\,p) = \infty$$. Assume therefore $$a < 1/c$$.

Next, let us discard everything about the sampled token except whether it lies in $$A$$. The distribution of that single bit is given by Bernoulli($$a$$) under $$q$$ and Bernoulli($$b$$) under $$p$$. Applying the log-sum inequality $$\sum_i x_i\log(x_i/y_i) \ge \bigl(\sum_i x_i\bigr)\log\bigl(\sum_i x_i / \sum_i y_i\bigr)$$ once to the tokens in $$A$$ and once to those outside, then adding the two,

$$\mathrm{KL}(q\,\|\,p) \;=\; \sum_{v \in A} q\log\frac{q}{p} \;+\; \sum_{v \notin A} q\log\frac{q}{p} \;\ge\; \underbrace{a\log\frac{a}{b} \;+\; (1-a)\log\frac{1-a}{1-b}}_{=:\;\mathrm{kl}(a\,\|\,b)}. \tag{14}$$

Since $$\partial_b\,\mathrm{kl}(a\,\|\,b) = (b-a)\big/\bigl(b(1-b)\bigr) \ge 0$$ for $$b \ge a$$, the right-hand side is smallest at the smallest admissible $$b$$, namely $$ca$$, so

$$\mathrm{KL}(q\,\|\,p) \;\ge\; \mathrm{kl}(a\,\|\,b) \;\ge\; \mathrm{kl}(a\,\|\,ca). \tag{15}$$

What remains to be shown is a linear bound on $$\varphi(a) := \mathrm{kl}(a\,\|\,ca)$$, regarded as a function of $$a$$ on $$[0,\,1/c)$$ with $$c$$ held fixed. Any bound of the form $$\varphi(a) \ge \lambda a$$ with $$\lambda > 0$$ combines with the display above to give $$a \le \mathrm{KL}(q\,\|\,p)/\lambda$$, which is the assertion, so it suffices to prove one with $$\lambda = c - 1 - \log c$$.

**Step 2** (linear bound). Factoring the clip level out of the binary KL and writing $$r(a) := (1-a)/(1-ca)$$,

$$\varphi(a) \;=\; -a\log c \;+\; (1-a)\log r(a). \tag{16}$$

Differentiating $$\varphi$$ moves both arguments of $$\mathrm{kl}$$ at once, so $$\varphi'$$ is not the partial $$\partial_b\,\mathrm{kl}$$ of Step 1. Using $$(1-a)\,\tfrac{d}{da}\log r = -1 + c\,r$$,

$$\varphi'(a) \;=\; -\log c \;-\; \log r \;-\; 1 \;+\; c\,r, \qquad\text{so}\qquad \varphi'(0) \;=\; c - 1 - \log c, \tag{17}$$

since $$r(0) = 1$$. Set $$g(a) := \varphi(a) - a\,\varphi'(0)$$. Then $$g(0) = 0$$, because $$\varphi(0) = 0$$, and

$$g'(a) \;=\; \varphi'(a) - \varphi'(0) \;=\; \psi\bigl(r(a)\bigr), \qquad \psi(r) \;:=\; c\,(r - 1) - \log r . \tag{18}$$

Now $$\psi(1) = 0$$ and $$\psi'(r) = c - 1/r \ge c - 1 > 0$$ for $$r \ge 1$$, so $$\psi \ge 0$$ on $$[1,\infty)$$; and $$0 \le a < 1/c$$ gives $$1 - a \ge 1 - ca > 0$$, hence $$r(a) \ge 1$$. Therefore $$g' \ge 0$$. A function vanishing at the origin with nonnegative derivative is nonnegative, so $$g \ge 0$$, that is

$$\varphi(a) \;\ge\; a\,(c - 1 - \log c). \tag{19}$$

Equivalently, $$\varphi$$ leaves the origin with slope $$\varphi'(0)$$ and steepens thereafter, so it stays above the straight line $$a \mapsto a\,\varphi'(0)$$.

**Step 3.** Combining Steps 1 and 2 and dividing by $$c - 1 - \log c > 0$$,

$$\Pr_{v \sim q}\bigl[\,w(v) \ge c\,\bigr] \;=\; a \;\le\; \frac{\mathrm{KL}(q\,\|\,p)}{c - 1 - \log c}, \tag{20}$$

which is the assertion of the lemma. $$\blacksquare$$

**Remark** (sharpness). Neither the linear bound nor the constant can be improved. For the constant, any admissible $$\lambda$$ in Step 1 satisfies $$\lambda \le \varphi(a)/a$$ for every $$a$$, so the largest one is $$\inf_a \varphi(a)/a$$; since $$\varphi(0) = 0$$ makes $$\varphi(a)/a$$ a difference quotient at the origin, that infimum is $$\varphi'(0)$$, approached as $$a \to 0$$ and attained nowhere. For the bound as a whole, take $$q = (1-\delta,\,\delta)$$ and $$p = (1-c\delta,\,c\delta)$$. Then $$A$$ is the second token, $$a = \delta$$ and $$b = c\delta$$, so the coarsening in Step 1 discards nothing and $$b = ca$$ holds exactly: both inequalities there are equalities. The only slack is the linear bound of Step 2, whose relative error is $$O(\delta)$$, so the bound is attained as $$\delta \to 0$$.

</details>

**Empirical observation.** Figure [27](#fig-27) plots the measured fraction of tokens whose untruncated importance ratio $$w = \pi_{\mathrm{old}}/\pi_{\mathrm{roll}}$$ reaches the clip level $$c=2$$ against the measured KL, for the token-TIS runs of the configurations above. All points lie below the bound, and it tracks the ordering of the runs. Loose as it is, the bound shows that a smaller KL implies less truncation, and so less bias accumulated across steps.

{% include figure.liquid path="assets/img/2027-04-30-4-bit-rl-training/rev_lemma1_check.png" class="img-fluid" alt="Measured truncation frequency against measured KL for every TIS run, all below the Lemma 1 bound by about an order of magnitude" %}
<div class="caption" id="fig-27" markdown="span"><strong>Figure 27.</strong> Lemma 1 against the logs: the fraction of sampled tokens with $$w \geq 2$$ against the rollout-trainer KL, medians over each run. All runs use TIS only. The dashed line is the bound $$\mathrm{KL}/(c-1-\log c)$$ at $$c=2$$.</div>

### 9.2. Bounding the KL divergence by the quantization error
{: id="9-2-bounding-the-kl-divergence-by-the-quantization-error"}

Lemma 1 takes the KL as given and bounds how often truncation acts. What bounds the KL itself is the quantization scheme.

We read the pre-norm transformer as a flat chain of $$K$$ residual sub-layers $$r_k(h) = h + f_k(\mathrm{LN}_k(h))$$, with the MLP and expert GEMMs quantized to $$b$$ activation bits and the attention projections left in BF16. Let $$\mathcal{Q}$$ index the quantized sub-layers, and for $$\ell \in \mathcal{Q}$$ let $$q_\ell$$ be the activation-quantization error injected at $$\ell$$.

An error injected at $$\ell$$ still has to travel through every sub-layer above it, and each of those both carries it along its skip connection and acts on it through its residual branch. Writing $$\Lambda_j$$ for a Lipschitz constant of the branch $$h \mapsto f_j(\mathrm{LN}_j(h))$$ at sub-layer $$j$$, the worst-case amplification the error picks up on its way out is therefore

$$\kappa_\ell \;:=\; \prod_{j=\ell+1}^{K}\bigl(1 + \Lambda_j\bigr), \qquad\text{and we write}\qquad \kappa_{\mathcal{Q}} \;:=\; \sum_{\ell \in \mathcal{Q}} \kappa_\ell . \tag{21}$$

The $$1$$ in each factor is the skip connection passing the error through untouched and the $$\Lambda_j$$ is the branch acting on it, so $$\kappa_\ell \ge 1$$ always, $$\kappa_K = 1$$ at the top of the network, and $$\kappa_\ell$$ is non-increasing in $$\ell$$: the earlier a sub-layer sits, the more amplification its error meets. Every $$O(\cdot)$$ below hides constants that depend on the model's Lipschitz constants and on the GRPO group size and completion length, but never on the quantization scheme.

<div class="theorem" markdown="1">

**Theorem 1** (rollout–trainer mismatch, abridged). The per-token divergences between the quantized rollout policy and the trainer policy satisfy

$$\mathrm{KL}\bigl(\pi_{\mathrm{roll}}\,\|\,\pi_{\mathrm{old}}\bigr) \;=\; O\Bigl(\bigl(\textstyle\sum_{\ell\in\mathcal{Q}}\kappa_\ell q_\ell\bigr)^{2}\Bigr), \qquad \mathrm{TV}\bigl(\pi_{\mathrm{roll}},\,\pi_{\mathrm{old}}\bigr) \;=\; O\Bigl(\textstyle\sum_{\ell\in\mathcal{Q}}\kappa_\ell q_\ell\Bigr), \tag{22}$$

with the same KL bound in the reverse direction, and along a completion of $$T$$ tokens the sequence-level KL picks up a single factor of $$T$$. At activation bit-width $$b$$ every $$q_\ell = O(2^{-b})$$, so the per-token KL is $$O(\kappa_{\mathcal{Q}}^{2}\,2^{-2b})$$.

</div>

Residual compensation (RC) shrinks the per-block activation-quantization error $$q_\ell$$, and the KL ceiling falls quadratically in the reduction; ScaleSweep (SS) acts on the model weights, which trainer and rollout share under assumption (A1) below, and does not directly affect $$q_\ell$$. The layer schemes instead drop terms from the sum entirely, by leaving sub-layers in BF16. Note that the bound is worst-case in the amplification factors and says nothing about accuracy, so it ranks configurations only loosely.

<details class="proof" markdown="1">
<summary>Setting and assumptions</summary>

Fix a prompt $$x$$ and prefix $$y_{<t}$$, and write $$\pi_{\mathrm{old}}$$ and $$\pi_{\mathrm{roll}}$$ for the trainer's and the rollout's next-token distribution there, with logits $$z$$ and $$\tilde z = z + \delta z$$. Three assumptions are in force.

**(A1) Weight quantization across rollout and trainer.** Rollout and trainer hold the same model weights, both quantized to 4 bits, so the logit deviation $$\delta z$$ is caused by the rollout's activation quantization alone.

**(A2) MLP-only activation quantization.** Read the pre-norm transformer as a flat chain of $$K$$ residual sub-layers $$r_k(h) = h + f_k(\mathrm{LN}_k(h))$$, so that a depth-$$N$$ model gives $$K = 2N$$ sub-layers whose residual branches alternate between attention and MLP. The scheme quantizes the $$L = N$$ MLP blocks $$f_k(a) = W_2^{(k)}\phi(W_1^{(k)}a)$$. The attention sub-layers run at BF16 in both engines and so inject no error of their own, but they still amplify error arriving from below; only that distinction, and the amount of amplification, is used. For rollouts, each of the two MLP matmul inputs is quantized to $$b$$ bits with a per-group absmax scale: $$Q(a) = a + \epsilon$$ with $$\lVert\epsilon\rVert_\infty \le \Delta/2$$ and $$\lVert\epsilon\rVert_2 \le \tfrac12\sqrt{n}\,\Delta$$, where $$\Delta = m/(2^{\,b-1}-1)$$ and $$m = \max_i \lvert a_i \rvert$$.

**(A3) Bounded forward pass.** Every MLP block satisfies $$\lVert W_1^{(k)}\rVert_2 \le B_1$$ and $$\lVert W_2^{(k)}\rVert_2 \le B_2$$; $$\phi$$ is $$L_\phi$$-Lipschitz, each LayerNorm is $$L_{\mathrm{LN}}$$-Lipschitz, and $$W_U$$ is the unembedding matrix. For every sub-layer $$k \in \{1,\dots,K\}$$, attention or MLP, let $$\Lambda_k \in [0,\infty)$$ be a Lipschitz constant of that sub-layer's map $$h \mapsto f_k(\mathrm{LN}_k(h))$$, and let $$\mathcal{Q} \subseteq \{1,\dots,K\}$$ index the quantized sub-layers. For any sub-layer $$\ell$$, set

$$\kappa_\ell \;:=\; \prod_{j=\ell+1}^{K}(1 + \Lambda_j), \tag{23}$$

the worst-case amplification that the sub-layers above $$\ell$$ apply to an error introduced at $$\ell$$. Note $$\kappa_\ell \ge 1$$, that $$\kappa_\ell$$ is non-increasing in $$\ell$$, and that $$\kappa_K = 1$$.

For each quantized sub-layer $$\ell \in \mathcal{Q}$$, let

$$q_\ell \;:=\; B_2\bigl(L_\phi B_1 \lVert\epsilon_1^{(\ell)}\rVert_2 + \lVert\epsilon_2^{(\ell)}\rVert_2\bigr) \tag{24}$$

bound the local perturbation introduced by activation quantization inside sub-layer $$\ell$$, before any propagation through the layers above it. The two terms are the quantization errors at the inputs to the block's first and second matmul, $$\epsilon_1^{(\ell)}$$ and $$\epsilon_2^{(\ell)}$$.

Finally, measure the logit perturbation by its *spread*, $$\Omega := \max_v \delta z_v - \min_v \delta z_v$$, and let $$D_U := \max_{v \ne v'} \lVert W_U^{(v)} - W_U^{(v')}\rVert_2$$ be the unembedding row diameter, $$W_U^{(v)}$$ denoting the $$v$$th row. The spread is the right primitive because the softmax is invariant to a constant shift of all logits, which changes $$\lVert\delta z\rVert_2$$ but not the distribution.

</details>

<details class="proof" markdown="1">
<summary>Theorem 1: Formal statement and proof</summary>

Under (A1)–(A3), the following hold.

1. *(Logit-spread perturbation.)* The spread is bounded as

    $$\Omega \;\le\; D_U L_{\mathrm{LN}} \sum_{\ell\in\mathcal{Q}} \kappa_\ell q_\ell . \tag{25}$$

2. *(Token-level KL and TV.)* The divergences between the two next-token distributions satisfy

    $$\mathrm{KL}(\pi_{\mathrm{roll}}\,\|\,\pi_{\mathrm{old}}) \;\le\; \frac{\Omega^2}{8}, \qquad \mathrm{KL}(\pi_{\mathrm{old}}\,\|\,\pi_{\mathrm{roll}}) \;\le\; \frac{\Omega^2}{8}, \qquad \mathrm{TV}(\pi_{\mathrm{roll}},\,\pi_{\mathrm{old}}) \;\le\; \frac{\Omega}{4}. \tag{26}$$

3. *(Bit-width scaling.)* If all quantized groups satisfy the same upper bound $$m$$ on the absmax scale, then every $$q_\ell \le \bar q := \tfrac12\sqrt{n}\,\tfrac{m}{2^{\,b-1}-1}B_2(L_\phi B_1 + 1)$$, and

    $$\mathrm{KL}(\pi_{\mathrm{roll}}\,\|\,\pi_{\mathrm{old}}) \;\le\; \tfrac18 D_U^2 L_{\mathrm{LN}}^2 \Bigl(\textstyle\sum_{\ell\in\mathcal{Q}}\kappa_\ell\Bigr)^{2} \bar q^{\,2} \;=\; O\bigl(\kappa_{\mathcal{Q}}^2\,2^{-2b}\bigr), \qquad \mathrm{TV}(\pi_{\mathrm{roll}},\,\pi_{\mathrm{old}}) \;=\; O\bigl(\kappa_{\mathcal{Q}}\,2^{-b}\bigr), \tag{27}$$

    where $$\kappa_{\mathcal{Q}} := \sum_{\ell\in\mathcal{Q}}\kappa_\ell$$.

4. *(Sequence level.)* Let $$Q_{\mathrm{seq}}$$ and $$P_{\mathrm{seq}}$$ be the rollout and trainer distributions over a completion of length at most $$T_{\mathrm{seq}}$$. If the per-token logit spread satisfies $$\Omega_t \le \Omega_\star$$ at every position $$t$$ and every prefix in the support of $$Q_{\mathrm{seq}}$$, then

    $$\mathrm{KL}(Q_{\mathrm{seq}}\,\|\,P_{\mathrm{seq}}) \;\le\; \tfrac18 T_{\mathrm{seq}}\,\Omega_\star^2 . \tag{28}$$

**Proof.** Write $$h_k = (r_k \circ \cdots \circ r_1)(h_0)$$ for the trainer's hidden-state stream and $$\tilde h_k$$ for the rollout's, with $$\tilde r_k$$ replacing $$r_k$$ at the quantized blocks, and set $$e_k := \tilde h_k - h_k$$. Note that $$e_0 = 0$$, because the embedding is shared.

**Step 1** (error recursion across one sub-layer). Adding and subtracting the *unquantized* residual branch evaluated at the rollout's own input $$\mathrm{LN}_k(\tilde h_{k-1})$$,

$$e_k \;=\; e_{k-1} \;+\; \underbrace{\bigl[\tilde f_k(\mathrm{LN}_k(\tilde h_{k-1})) - f_k(\mathrm{LN}_k(\tilde h_{k-1}))\bigr]}_{\xi_k\ \text{(local quantization error)}} \;+\; \underbrace{\bigl[f_k(\mathrm{LN}_k(\tilde h_{k-1})) - f_k(\mathrm{LN}_k(h_{k-1}))\bigr]}_{\text{propagation}} . \tag{29}$$

The propagation term is at most $$\Lambda_k\lVert e_{k-1}\rVert_2$$ by the definition of $$\Lambda_k$$ in (A3), so

$$\lVert e_k\rVert_2 \;\le\; (1 + \Lambda_k)\,\lVert e_{k-1}\rVert_2 \;+\; \lVert \xi_k\rVert_2 . \tag{30}$$

**Step 2** (local error at a quantized block). Write $$a = \mathrm{LN}_k(\tilde h_{k-1})$$. The rollout block computes $$\tilde f_k(a) = W_2\,Q(\phi(W_1 Q(a)))$$, while the unquantized block at the same input computes $$f_k(a) = W_2\,\phi(W_1 a)$$. Setting $$\epsilon_1 = Q(a) - a$$ and $$\epsilon_2 = Q(\phi(W_1 Q(a))) - \phi(W_1 Q(a))$$ gives $$\xi_k = W_2\epsilon_2 + W_2\bigl[\phi(W_1(a + \epsilon_1)) - \phi(W_1 a)\bigr]$$, so by the operator-norm bounds of (A3) and the Lipschitz property of $$\phi$$,

$$\lVert \xi_k\rVert_2 \;\le\; B_2\lVert\epsilon_2\rVert_2 + B_2 L_\phi B_1 \lVert\epsilon_1\rVert_2 \;=\; q_k . \tag{31}$$

At a sub-layer $$k \notin \mathcal{Q}$$, which does not quantize activations, $$\xi_k = 0$$.

**Step 3** (propagation through depth). Rollout and trainer share the input embedding by (A1), so $$e_0 = 0$$, and iterating the recursion of Step 1 gives $$\lVert e_K\rVert_2 \le \sum_{k=1}^{K}\lVert\xi_k\rVert_2 \prod_{j=k+1}^{K}(1 + \Lambda_j)$$. The recursion is affine in the $$\xi_k$$, so each injected error carries exactly one weight, and that weight is the amplification of the sub-layers it has yet to traverse, namely $$\kappa_k$$; error injected at the topmost sub-layer reaches $$W_U$$ unamplified. Since $$\xi_k = 0$$ for $$k \notin \mathcal{Q}$$, only the quantized sub-layers contribute, and

$$\lVert e_K\rVert_2 \;\le\; \sum_{\ell\in\mathcal{Q}} \kappa_\ell q_\ell . \tag{32}$$

**Step 4** (from hidden-state error to logit spread). Let $$u := \mathrm{LN}_f(\tilde h_K) - \mathrm{LN}_f(h_K)$$, with $$\mathrm{LN}_f$$ the final LayerNorm, so that $$\delta z = W_U u$$ and $$\lVert u\rVert_2 \le L_{\mathrm{LN}}\lVert e_K\rVert_2$$. By Cauchy–Schwarz,

$$\Omega \;=\; \max_v \langle W_U^{(v)}, u\rangle - \min_{v'} \langle W_U^{(v')}, u\rangle \;=\; \max_{v,v'} \bigl\langle W_U^{(v)} - W_U^{(v')},\, u \bigr\rangle \;\le\; D_U \lVert u\rVert_2 , \tag{33}$$

so $$\Omega \le D_U L_{\mathrm{LN}}\lVert e_K\rVert_2 \le D_U L_{\mathrm{LN}}\sum_{\ell\in\mathcal{Q}}\kappa_\ell q_\ell$$, which is part 1.

**Step 5** (from logit spread to KL). Let $$\lambda := \mathrm{LSE}(z + \delta z) - \mathrm{LSE}(z)$$, where $$\mathrm{LSE}(z) = \log\sum_i e^{z_i}$$ is the log-sum-exp function. For every vocabulary element $$v$$ we have $$\log\bigl(\pi_{\mathrm{roll}}(v)/\pi_{\mathrm{old}}(v)\bigr) = \delta z_v - \lambda$$, and $$\lambda = \log\mathbb{E}_{I\sim\pi_{\mathrm{old}}}\bigl[e^{\delta z_I}\bigr]$$. Therefore

$$\mathrm{KL}(\pi_{\mathrm{old}}\,\|\,\pi_{\mathrm{roll}}) \;=\; \sum_v \pi_{\mathrm{old}}(v)\log\frac{\pi_{\mathrm{old}}(v)}{\pi_{\mathrm{roll}}(v)} \;=\; \lambda - \mathbb{E}_{I\sim\pi_{\mathrm{old}}}[\delta z_I] \;=\; \log\mathbb{E}_{I\sim\pi_{\mathrm{old}}}\bigl[e^{\delta z_I}\bigr] - \mathbb{E}_{I\sim\pi_{\mathrm{old}}}[\delta z_I] . \tag{34}$$

The random variable $$\delta z_I$$ is supported in an interval of width $$\max_v \delta z_v - \min_v \delta z_v = \Omega$$, so Hoeffding's lemma <d-cite key="hoeffding1963"></d-cite> bounds the right-hand side by $$\Omega^2/8$$. For the reverse direction, take $$\pi_{\mathrm{roll}}$$ as the reference distribution and view $$\pi_{\mathrm{old}}$$ as obtained from the logits $$\tilde z$$ by the perturbation $$-\delta z$$; negating the perturbation leaves its spread unchanged at $$\Omega$$, so the same argument gives $$\mathrm{KL}(\pi_{\mathrm{roll}}\,\|\,\pi_{\mathrm{old}}) \le \Omega^2/8$$. Pinsker's inequality then gives $$\mathrm{TV}(\pi_{\mathrm{old}},\,\pi_{\mathrm{roll}}) \le \sqrt{\tfrac12 \mathrm{KL}(\pi_{\mathrm{roll}}\,\|\,\pi_{\mathrm{old}})} \le \Omega/4$$. This is part 2.

**Step 6** (bit-width scaling). Under (A2), $$\lVert\epsilon\rVert_2 \le \tfrac12\sqrt{n}\,\Delta = \tfrac12\sqrt{n}\,m/(2^{\,b-1}-1)$$, so $$q_\ell \le \bar q$$ and $$\sum_{\ell\in\mathcal{Q}}\kappa_\ell q_\ell \le \kappa_{\mathcal{Q}}\bar q$$. Combining this with parts 1 and 2 gives the explicit bound of part 3, and $$\bar q = O(2^{-b})$$ gives its asymptotic form.

**Step 7** (sequence level). For two autoregressive distributions the KL chain rule is an identity,

$$\mathrm{KL}(Q_{\mathrm{seq}}\,\|\,P_{\mathrm{seq}}) \;=\; \sum_{t=1}^{T_{\mathrm{seq}}} \mathbb{E}_{y_{<t}\sim Q_{\mathrm{seq}}}\bigl[\mathrm{KL}(\pi_{\mathrm{roll}}\,\|\,\pi_{\mathrm{old}})\bigr], \tag{35}$$

obtained by telescoping $$\log(Q_{\mathrm{seq}}/P_{\mathrm{seq}})$$ over positions and applying the tower property, the two next-token distributions inside the expectation being those at the sampled prefix $$y_{<t}$$. Bounding each conditional by part 2 under the hypothesis $$\Omega_t \le \Omega_\star$$ and summing over at most $$T_{\mathrm{seq}}$$ positions gives part 4. $$\blacksquare$$

</details>

Assumption (A1) is what keeps the model-weight quantization error out of the KL: dropping QAT breaks it, and the KL doubles at otherwise identical settings.

### 9.3. Quantization-induced GRPO Gradient Bias and Convergence Analysis
{: id="9-3-quantization-induced-grpo-gradient-bias-and-convergence-analysis"}

Theorem 1 bounds the distribution shift. What that shift costs the optimizer is a separate question, and answering it means comparing two updates at the same parameters $$\theta$$: $$g_{\mathrm{exact}}$$, the GRPO gradient computed with the exact trainer policy as the behavior policy, and $$g_{\mathrm{quant}}$$, the one computed with the quantized rollout policy. Write $$P_\theta$$ and $$Q_\theta$$ for the exact-engine and quantized-engine sampling distributions, and write $$\mathcal{H}_{\mathrm{exact}}(\theta) = \mathbb{E}_{\mathcal{G} \sim P_\theta}\bigl[g_{\mathrm{exact}}(\mathcal{G};\theta)\bigr]$$ and $$\mathcal{H}_{\mathrm{quant}}(\theta) = \mathbb{E}_{\mathcal{G} \sim Q_\theta}\bigl[g_{\mathrm{quant}}(\mathcal{G};\theta)\bigr]$$ for the two expected updates over sampled groups $$\mathcal{G}$$, so that each is scored with the behaviour policy from its own engine. Let $$\delta_{\mathrm{quant}} = \mathcal{H}_{\mathrm{quant}}(\theta) - \mathcal{H}_{\mathrm{exact}}(\theta)$$ be their difference. Adding and subtracting a cross term that samples from the quantized engine but scores with the exact update splits it in two:

$$\delta_{\mathrm{quant}} \;=\; \underbrace{\mathbb{E}_{Q_\theta}\bigl[g_{\mathrm{quant}} - g_{\mathrm{exact}}\bigr]}_{\delta_{\mathrm{sur}}} \;+\; \underbrace{\mathbb{E}_{Q_\theta}\bigl[g_{\mathrm{exact}}\bigr] - \mathbb{E}_{P_\theta}\bigl[g_{\mathrm{exact}}\bigr]}_{\delta_{\mathrm{dist}}} . \tag{36}$$

The first term is the change in the surrogate caused by swapping the behavior policy while holding the sampling distribution fixed; the second is the change caused by sampling from a different engine. Only $$\delta_{\mathrm{dist}}$$ is reachable by a KL argument, via Theorem 1 and Pinsker's inequality, which is why $$\delta_{\mathrm{sur}}$$ is assumed bounded rather than derived.

<div class="theorem" markdown="1">

**Theorem 2** (stationarity floor under quantized rollouts, abridged). Suppose the exact-engine expected GRPO update is the gradient of a smooth potential $$F$$ bounded below, the stochastic update is unbiased for the quantized-engine expected update with variance at most $$\sigma^2$$, and the GRPO surrogate's sensitivity to its own behavior policy vanishes at least linearly in the logit perturbation. Then the quantization-induced gradient bias obeys $$\lVert\delta_{\mathrm{quant}}\rVert = O\bigl(\sum_{\ell\in\mathcal{Q}}\kappa_\ell q_\ell\bigr)$$, and $$N$$ steps of SGD at a step size $$\eta$$ small enough relative to the smoothness of $$F$$ give

$$\frac1N\sum_{s=0}^{N-1}\mathbb{E}\bigl[\lVert\nabla F(\theta_s)\rVert^{2}\bigr] \;=\; O\Bigl(\frac{1}{\eta N}\Bigr) \;+\; O\bigl(\eta\sigma^{2}\bigr) \;+\; O\Bigl(\bigl(\textstyle\sum_{\ell\in\mathcal{Q}}\kappa_\ell q_\ell\bigr)^{2}\Bigr). \tag{37}$$

</div>

The first two terms are the usual rate for stochastic gradient descent and vanish as $$N \to \infty$$ and $$\eta \to 0$$. The third does not. Quantized rollouts leave a *stationarity floor* quadratic in the same weighted error sum that bounds the KL, so $$O(\kappa_{\mathcal{Q}}^{2}\,2^{-2b})$$ in the activation bit budget, and the only way to lower it is to shrink that sum. Note that the floor is on the gradient norm of $$F$$ and not on accuracy, and that it describes convergence to a neighbourhood rather than divergence, so it does not predict the collapses we observe.

Theorem 2 therefore speaks to the training gap, term (I) of the decomposition in Equation (8): it bounds how far quantized rollouts can move the checkpoint the trainer converges to, and says nothing about what the quantized engine then loses when it serves that checkpoint, which is term (II). Our measurements put the 4-bit gap almost entirely in term (II), so the floor is consistent with what we see: it is small enough not to be the binding constraint on 4B synchronous training.

<details class="proof" markdown="1">
<summary>Settings and assumptions for Theorem 2</summary>

Recall from part 4 of Theorem 1 that $$\Omega_\star$$ is a uniform upper bound on the per-token logit spread, valid at every position and every prefix in the support of the rollout distribution; write $$\Omega_\star(\theta)$$ for such a bound when that distribution is $$Q_\theta$$. In addition to (A1)–(A3), the convergence analysis assumes the following.

**(B1) Potential function.** There exists an $$L_F$$-smooth potential $$F$$, bounded below by $$F^\star$$, with $$\mathcal{H}_{\mathrm{exact}}(\theta) = \nabla F(\theta)$$, the exact-engine expected GRPO update.

**(B2) Stochastic-gradient oracle.** At optimization step $$s$$ the stochastic update $$g_s$$ obtained from quantized rollouts satisfies $$\mathbb{E}[g_s \mid \theta_s] = \mathcal{H}_{\mathrm{quant}}(\theta_s)$$. Equivalently, with $$\xi_s := g_s - \mathcal{H}_{\mathrm{quant}}(\theta_s)$$ we have $$\mathbb{E}[\xi_s \mid \theta_s] = 0$$ and $$\mathbb{E}[\lVert\xi_s\rVert^2 \mid \theta_s] \le \sigma^2$$ for some $$\sigma > 0$$.

**(B3) Bounded exact-surrogate sample update.** $$\lVert g_{\mathrm{exact}}(\mathcal{G};\theta)\rVert \le G_{\mathrm{grad}}$$ for every group $$\mathcal{G}$$ and every $$\theta$$.

**(B4) Group sampling.** A GRPO group contains $$G_{\mathrm{grp}}$$ conditionally independent completions from the same prompt, each of length at most $$T_{\mathrm{seq}}$$.

**(B5) Behavior-policy sensitivity.** There is a constant $$C_{\mathrm{sur}} < \infty$$, uniform in $$\theta$$ but allowed to depend on $$G_{\mathrm{grp}}$$ and $$T_{\mathrm{seq}}$$, such that $$\lVert\delta_{\mathrm{sur}}(\theta)\rVert \le C_{\mathrm{sur}}\,\Omega_\star(\theta)$$ for every $$\theta$$. Since $$\pi_{\mathrm{roll}} = \pi_{\mathrm{old}}$$ when $$\Omega_\star(\theta) = 0$$, in which case $$\delta_{\mathrm{sur}}(\theta) = 0$$, this assumes only that the surrogate term vanishes at least linearly in the logit spread. It is implied by the pointwise condition $$\lVert g_{\mathrm{quant}}(\mathcal{G};\theta) - g_{\mathrm{exact}}(\mathcal{G};\theta)\rVert \le C_{\mathrm{sur}}\Omega_\star(\theta)$$ holding for every group.

</details>

<details class="proof" markdown="1">
<summary>Theorem 2: Formal statement and proof</summary>

Under (A1)–(A3) and (B1)–(B5), the quantization bias is bounded as $$\lVert\delta_{\mathrm{quant}}(\theta)\rVert \le C_{\mathrm{quant}}\,\Omega_\star(\theta)$$. Furthermore, let $$Q_\star(\theta)$$ satisfy $$\sum_{\ell\in\mathcal{Q}}\kappa_\ell q_\ell \le Q_\star(\theta)$$ uniformly over the prefixes. Then $$\lVert\delta_{\mathrm{quant}}(\theta)\rVert \le C_{\mathrm{quant}} D_U L_{\mathrm{LN}} Q_\star(\theta)$$, where

$$C_{\mathrm{quant}} \;:=\; C_{\mathrm{sur}} + \tfrac12 G_{\mathrm{grad}}\sqrt{G_{\mathrm{grp}} T_{\mathrm{seq}}} . \tag{38}$$

Consider the update $$\theta_{s+1} = \theta_s - \eta g_s$$ with $$\eta \le 1/(4L_F)$$. If $$\lVert\delta_{\mathrm{quant}}(\theta_s)\rVert \le B_{\mathrm{quant}}$$ for every step $$s = 0,\dots,N-1$$, then

$$\frac1N\sum_{s=0}^{N-1}\mathbb{E}\bigl[\lVert\nabla F(\theta_s)\rVert^2\bigr] \;\le\; \frac{4\bigl(F(\theta_0) - F^\star\bigr)}{\eta N} \;+\; 2L_F\eta\sigma^2 \;+\; 3B_{\mathrm{quant}}^2 . \tag{39}$$

In particular, if $$\Omega_\star(\theta_s) \le \bar\Omega$$ uniformly over optimization then one may take $$B_{\mathrm{quant}} = C_{\mathrm{quant}}\bar\Omega$$; if moreover $$Q_\star(\theta_s) \le \bar Q$$ uniformly, then setting $$\bar\Omega = D_U L_{\mathrm{LN}}\bar Q$$ gives

$$\frac1N\sum_{s=0}^{N-1}\mathbb{E}\bigl[\lVert\nabla F(\theta_s)\rVert^2\bigr] \;\le\; \frac{4\bigl(F(\theta_0) - F^\star\bigr)}{\eta N} \;+\; 2L_F\eta\sigma^2 \;+\; 3C_{\mathrm{quant}}^2 D_U^2 L_{\mathrm{LN}}^2 \bar Q^{\,2} . \tag{40}$$

**Proof.** By definition $$\delta_{\mathrm{quant}} = \mathcal{H}_{\mathrm{quant}}(\theta) - \mathcal{H}_{\mathrm{exact}}(\theta)$$, and adding and subtracting the cross term gives the two-way split above. From (B5), $$\lVert\delta_{\mathrm{sur}}\rVert \le C_{\mathrm{sur}}\Omega_\star$$, so it remains to bound $$\delta_{\mathrm{dist}}$$.

**Step 1** (group-level distribution shift). From part 2 of Theorem 1, $$\mathrm{KL}(\pi_{\mathrm{roll}}\,\|\,\pi_{\mathrm{old}}) \le \Omega_\star^2/8$$ at every position and every relevant prefix, so the chain rule of part 4 gives $$\mathrm{KL}(Q_{\mathrm{seq}}\,\|\,P_{\mathrm{seq}}) \le T_{\mathrm{seq}}\Omega_\star^2/8$$. By (B4) the $$G_{\mathrm{grp}}$$ completions are conditionally independent given the prompt under both engines, so $$Q_{\mathrm{grp}} = Q_{\mathrm{seq}}^{\otimes G_{\mathrm{grp}}}$$ and $$P_{\mathrm{grp}} = P_{\mathrm{seq}}^{\otimes G_{\mathrm{grp}}}$$, and KL is additive over product distributions:

$$\mathrm{KL}\bigl(Q_{\mathrm{grp}}\,\|\,P_{\mathrm{grp}}\bigr) \;=\; G_{\mathrm{grp}}\,\mathrm{KL}\bigl(Q_{\mathrm{seq}}\,\|\,P_{\mathrm{seq}}\bigr) \;\le\; \tfrac18 G_{\mathrm{grp}} T_{\mathrm{seq}} \Omega_\star^2 . \tag{41}$$

**Step 2** (from distribution shift to gradient bias). By (B3), $$\lVert g_{\mathrm{exact}}(\mathcal{G};\theta)\rVert \le G_{\mathrm{grad}}$$. For any distributions $$Q, P$$ and any vector $$\psi$$ with $$\lVert\psi\rVert \le G_{\mathrm{grad}}$$ we have $$\lVert\mathbb{E}_Q[\psi] - \mathbb{E}_P[\psi]\rVert \le 2G_{\mathrm{grad}}\,\mathrm{TV}(Q,P)$$, and Pinsker's inequality $$\mathrm{TV}(Q,P) \le \sqrt{\tfrac12\mathrm{KL}(Q\,\|\,P)}$$ turns this into $$\lVert\mathbb{E}_Q[\psi] - \mathbb{E}_P[\psi]\rVert \le G_{\mathrm{grad}}\sqrt{2\,\mathrm{KL}(Q\,\|\,P)}$$. Applying this to $$g_{\mathrm{exact}}$$ at the group level and inserting Step 1,

$$\lVert\delta_{\mathrm{dist}}\rVert \;\le\; G_{\mathrm{grad}}\sqrt{2\,\mathrm{KL}\bigl(Q_{\mathrm{grp}}\,\|\,P_{\mathrm{grp}}\bigr)} \;\le\; G_{\mathrm{grad}}\sqrt{\tfrac14 G_{\mathrm{grp}} T_{\mathrm{seq}} \Omega_\star^2} \;=\; \tfrac12 G_{\mathrm{grad}}\sqrt{G_{\mathrm{grp}} T_{\mathrm{seq}}}\,\Omega_\star . \tag{42}$$

Adding the two contributions gives $$\lVert\delta_{\mathrm{quant}}\rVert \le \lVert\delta_{\mathrm{sur}}\rVert + \lVert\delta_{\mathrm{dist}}\rVert \le C_{\mathrm{quant}}\Omega_\star$$, which is the first claim; substituting $$\Omega_\star(\theta) \le D_U L_{\mathrm{LN}} Q_\star(\theta)$$ from part 1 of Theorem 1 gives the second.

**Step 3** (the optimizer is a biased SGD method). From (B1), $$\mathcal{H}_{\mathrm{exact}}(\theta_s) = \nabla F(\theta_s)$$, and by (B2) $$g_s = \mathcal{H}_{\mathrm{quant}}(\theta_s) + \xi_s$$. Since $$\mathcal{H}_{\mathrm{quant}}(\theta_s) = \mathcal{H}_{\mathrm{exact}}(\theta_s) + \delta_{\mathrm{quant}}(\theta_s)$$, writing $$\delta_s := \delta_{\mathrm{quant}}(\theta_s)$$ gives $$g_s = \nabla F(\theta_s) + \delta_s + \xi_s$$. Quantized rollout generation therefore turns the optimizer into a biased stochastic-gradient method with systematic bias $$\delta_s$$ and zero-mean noise $$\xi_s$$ <d-cite key="ajalloeian2020biased"></d-cite>.

**Step 4** (one-step descent inequality). $$L_F$$-smoothness gives $$F(v) \le F(u) + \langle\nabla F(u), v-u\rangle + \tfrac12 L_F\lVert v-u\rVert^2$$; setting $$u = \theta_s$$, $$v = \theta_{s+1} = \theta_s - \eta g_s$$ and $$a_s := \nabla F(\theta_s)$$ reads $$F(\theta_{s+1}) \le F(\theta_s) - \eta\langle a_s, g_s\rangle + \tfrac12 L_F\eta^2\lVert g_s\rVert^2$$. Taking the conditional expectation given $$\theta_s$$ and using $$\mathbb{E}_s[\xi_s] = 0$$ with $$\mathbb{E}_s\lVert\xi_s\rVert^2 \le \sigma^2$$,

$$\mathbb{E}_s[F(\theta_{s+1})] \;\le\; F(\theta_s) - \eta\lVert a_s\rVert^2 - \eta\langle a_s, \delta_s\rangle + \tfrac12 L_F\eta^2\bigl(\lVert a_s + \delta_s\rVert^2 + \sigma^2\bigr). \tag{43}$$

Young's inequality gives $$-\langle a_s,\delta_s\rangle \le \tfrac12\lVert a_s\rVert^2 + \tfrac12\lVert\delta_s\rVert^2$$ and $$\lVert a_s+\delta_s\rVert^2 \le 2\lVert a_s\rVert^2 + 2\lVert\delta_s\rVert^2$$, so

$$\mathbb{E}_s[F(\theta_{s+1})] \;\le\; F(\theta_s) - \Bigl(\frac{\eta}{2} - L_F\eta^2\Bigr)\lVert a_s\rVert^2 + \Bigl(\frac{\eta}{2} + L_F\eta^2\Bigr)\lVert\delta_s\rVert^2 + \frac{L_F\eta^2}{2}\sigma^2 . \tag{44}$$

For $$\eta \le 1/(4L_F)$$ we have $$\eta/2 - L_F\eta^2 \ge \eta/4$$ and $$\eta/2 + L_F\eta^2 \le 3\eta/4$$, so rearranging and taking total expectations, $$\tfrac{\eta}{4}\mathbb{E}\lVert a_s\rVert^2 \le \mathbb{E}[F(\theta_s) - F(\theta_{s+1})] + \tfrac{3\eta}{4}\mathbb{E}\lVert\delta_s\rVert^2 + \tfrac12 L_F\eta^2\sigma^2$$.

**Step 5** (summing). Summing over $$s = 0,\dots,N-1$$ and using $$F(\theta_N) \ge F^\star$$,

$$\frac1N\sum_{s=0}^{N-1}\mathbb{E}\bigl[\lVert\nabla F(\theta_s)\rVert^2\bigr] \;\le\; \frac{4\bigl(F(\theta_0) - F^\star\bigr)}{\eta N} + 2L_F\eta\sigma^2 + \frac3N\sum_{s=0}^{N-1}\mathbb{E}\lVert\delta_s\rVert^2 . \tag{45}$$

If $$\lVert\delta_s\rVert \le B_{\mathrm{quant}}$$ for every $$s$$, the last term is at most $$3B_{\mathrm{quant}}^2$$, which is the generic bound. Taking $$B_{\mathrm{quant}} = C_{\mathrm{quant}}\bar\Omega$$ replaces it by $$3C_{\mathrm{quant}}^2\bar\Omega^2$$, and $$\bar\Omega \le D_U L_{\mathrm{LN}}\bar Q$$ then yields the final form. $$\blacksquare$$

</details>

## 10. Conclusions
{: id="10-conclusions"}

We saw that quantizing the attention projections destabilizes training, and that sparing them was enough to track the BF16-rollout baseline with no quantization tricks and weight-only QAT (Figures [4a](#fig-4a) and [10](#fig-10)). For W4A4 rollouts with a token-level truncated importance sampling (TIS) correction, exactly one configuration matched that baseline in every setting we ran: quantize the MLP and expert GEMMs, leave the attention projections in BF16, and train with weight-only W4A16 QAT rather than W4A4 QAT (Figures [8](#fig-8) and [9](#fig-9)). Dropping QAT altogether doubles the KL, and accuracy slides after about 100 steps. Excluding the trailing 15% of layers helps on top of that and costs nothing, but it is not what provides the stability.

Regarding the quantization strategy, ScaleSweep (SS) <d-cite key="lin2026scalesweepaccuratenvfp4posttraining"></d-cite> and residual compensation (RC) <d-cite key="zhuge2026quadsstabilizingnvfp4reinforcement"></d-cite> lower the minimum mismatch KL by about 2x under full coverage and about 1.6x once attention is spared (Figures [6a](#fig-6a) and [6b](#fig-6b)), and they help on the dense model (Figure [7](#fig-7)). However, they are inconclusive on the MoE one (Figures [6a](#fig-6a) and [6b](#fig-6b)), and on the dense model we cannot attribute the gain to either trick individually (Figure [7](#fig-7)). We also observed that full W4A4 QAT, which matches the trainer's forward grid to the rollout's, increased the mismatch at identical accuracy: roughly 4x in KL on 4B under *MLP-except-15%* with SS+RC, and about 1.4x under full coverage with no tricks (Figure [8](#fig-8)). On asynchronous 30B it collapsed sooner (Figure [9](#fig-9)).

The policy mismatch correction does not have to be TIS: score centering (SC) alone matches it on 4B, while with no policy mismatch correction accuracy declines and the KL drifts upward (Figure [13](#fig-13)). Adding SC to TIS brings no meaningful gain where TIS suffices, but it removes the slide of the QAT-free run (Figure [14](#fig-14)) and, on the 30B asynchronous run that collapses with TIS alone, keeps the KL flat and the accuracy at 0.715 against 0.435 at step 110 (Figure [15](#fig-15)).

On 4B synchronous training, the remaining gaps to the baseline close when the same checkpoints are evaluated in BF16 (Figure [20](#fig-20)). Where training does not collapse, the mild degradation therefore does not come from quantization corrupting the update direction: training proceeds as well as with BF16 rollouts, and the accuracy is lost only when the policy is evaluated with the 4-bit rollout engine. Which recipe is needed therefore depends on how the model is served. Serving the final checkpoint in BF16 leaves only the training term (I) of Equation (8), so a policy mismatch correction that prevents collapse is enough and the quantization-side strategies are unnecessary. They earn their cost when the trained policy is itself served at 4 bits, which is where the inference term (II) applies.

The absolute level of the rollout-trainer KL does not transfer across the quantization-trick, trainer-precision and policy mismatch correction axes (Figure [21](#fig-21)), so read the trend and not the level. Regardless, Lemma 1 is what keeps the KL level worth logging: it bounds how often truncation acts, though not how large any single truncated ratio is. Theorem 1 constrains the mismatch itself in terms of the quantization error. We ran our experiments on H100/H200, which have no FP4 tensor cores, primarily focusing on accuracy retention.

**Limitations.** Runs were stopped as compute allowed and some stable runs are shorter than the collapsing ones. Every run is a single seed, and every curve value we quote was read off a plot rather than taken from a log. The error recursion model in the theory assumes an ungated MLP $$f(a) = W_2\,\phi(W_1 a)$$ while Qwen3 is SwiGLU, the rounding model is uniform INT4 absmax rather than E2M1 so every $$2^{-b}$$ is an idealization, and MoE routing divergence is a discrete jump (without Lipschitz constant bounds).