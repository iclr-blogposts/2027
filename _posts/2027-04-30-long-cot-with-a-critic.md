---
layout: distill
title: "Scaling Small LLMs to 128K Reasoning with a Critic"
description: "A practical recipe for scaling small LLMs to 128K long-CoT RL by pairing a learned critic with GRPO-style grouped rollouts and calibrated training data. We detail the design choices, ablations, and diagnostics that keep critic-based RL improving past the GRPO plateau and transfer the same recipe across domains."
date: "2027-04-30"
future: true
htmlwidgets: true
authors:
  - name: Anonymous
bibliography: 2027-04-30-long-cot-with-a-critic.bib
toc:
  - name: 1 Diagnosing the GRPO Baseline
  - name: 2 Extending GRPO with a Critic Model
    subsections:
      - name: 2.1 Critic-Based Advantage Estimation
      - name: 2.2 Keeping the Group Structure
      - name: 2.3 Critic Initialization and Warmup Strategy
      - name: 2.4 Overlong Penalty
  - name: 3 Fixing the Data
  - name: 4 The Complete Recipe
  - name: 5 Results and Ablations
    subsections:
      - name: 5.1 Main Results
      - name: 5.2 Ablation
  - name: 6 What’s Inside the Critic
    subsections:
      - name: 6.1 Critic Estimates Difficulty from the Problem Alone
      - name: 6.2 Critic Separates Correct from Incorrect Rollouts
  - name: 7 The n = 1 Case
  - name: 8 Related Work
  - name: 9 Conclusion
_styles:
  'd-article .recipe-resources { background: var(--et-soft); border: 1px solid var(--et-rule); border-left: 3px solid var(--global-theme-color); border-radius: 8px; padding: 0.75rem 1.1rem; margin-bottom: 1.6rem; }

  d-article .recipe-resources { scroll-margin-top: 80px; }

  d-article .recipe-resources p { margin: 0.4rem 0; }

  d-article h2, d-article h3, d-article h4, d-article .recipe-figure { scroll-margin-top: 80px; }

  d-article .recipe-figure { margin-top: 1.5rem; margin-bottom: 1.5rem; }

  d-article .recipe-figure figure { margin: 0; }

  d-article .recipe-figure img { display: block; width: 100%; height: auto; background: #ffffff; }

  d-article .recipe-interactive { display: block; width: 100%; border: 0; background: transparent; }

  d-article .caption { font-size: 0.85rem; line-height: 1.55; margin-top: 0.6rem; }

  d-article { --recipe-series-teal: #c25638; --recipe-series-magenta: #55687d; --recipe-series-baseline: #666c75; --recipe-series-blue: #c25638;
  --recipe-series-orange: #55687d; --recipe-series-green: #967446; --recipe-series-red: #c25638;
  --et-bg: #ffffff; --et-soft: #f6f7f9; --et-track: #eceef2; --et-ink: #181a1f; --et-ink2: #4b525c; --et-muted: #6c737f; --et-rule: #e4e7ec; --et-hair: #eff1f5;
  --et-hero: #c25638; --et-slate: #353840; --et-blue: #64778c; --et-blue-soft: #e6ebf0; --et-sand: #b38d59; --et-sand-soft: #f5efe6; --et-final-row: #f7f8fa; }

  html[data-theme="dark"] d-article { --recipe-series-teal: #e47d60; --recipe-series-magenta: #8ea6bf; --recipe-series-baseline: #98a0ad;
  --recipe-series-blue: #e47d60; --recipe-series-orange: #8ea6bf; --recipe-series-green: #d6b27e; --recipe-series-red: #e47d60;
  --et-bg: #22252a; --et-soft: #2a2e35; --et-track: #31363f; --et-ink: #eceff4; --et-ink2: #c4cad4; --et-muted: #98a0ad; --et-rule: #3a3f48; --et-hair: #2d3139;
  --et-hero: #e47d60; --et-slate: #9aa2af; --et-blue: #8ea6bf; --et-blue-soft: rgba(142,166,191,0.18); --et-sand: #d6b27e; --et-sand-soft: rgba(214,178,126,0.16); --et-final-row: #282c33; }

  d-article .recipe-series-teal, d-article .recipe-series-teal strong { color: var(--recipe-series-teal); }

  d-article .recipe-series-magenta, d-article .recipe-series-magenta strong { color: var(--recipe-series-magenta); }

  d-article .recipe-series-baseline, d-article .recipe-series-baseline strong { color: var(--recipe-series-baseline); }

  d-article .recipe-series-blue, d-article .recipe-series-blue strong { color: var(--recipe-series-blue); }

  d-article .recipe-series-orange, d-article .recipe-series-orange strong { color: var(--recipe-series-orange); }

  d-article .recipe-series-green, d-article .recipe-series-green strong { color: var(--recipe-series-green); }

  d-article .recipe-series-red, d-article .recipe-series-red strong { color: var(--recipe-series-red); }

  d-article .recipe-figure img { background: #ffffff; border-radius: 10px; border: 1px solid var(--et-rule); }

  d-article .recipe-table { overflow-x: auto; max-width: 100%; margin: 1.5rem 0; }

  d-article .et-card { background: var(--et-bg); border: 1px solid var(--et-rule); border-radius: 10px; padding: 1.35rem 1.5rem 1.4rem; margin: 1.5rem 0; scroll-margin-top: 84px; box-shadow: 0 1px 3px rgba(15,23,42,0.045); color: var(--et-ink); font-variant-numeric: tabular-nums; }

  d-article .et-head { padding-bottom: 0.75rem; margin-bottom: 1rem; border-bottom: 1px solid var(--et-rule); }

  d-article .et-eyebrow { font-size: 0.68rem; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; color: var(--et-hero); margin-bottom: 0.25rem; }

  d-article .et-title { font-family: Georgia, "Times New Roman", serif; font-size: 1.15rem; font-weight: 700; color: var(--et-ink); margin: 0 0 0.25rem 0; line-height: 1.35; }

  d-article .et-sub { font-size: 0.82rem; color: var(--et-muted); margin: 0; line-height: 1.45; }

  d-article .et-scroll { overflow-x: auto; max-width: 100%; }

  d-article .et-table { width: 100%; border-collapse: collapse; margin: 0; border: 0; font-size: 0.86rem; line-height: 1.45; }

  d-article .et-table thead th { text-align: left; font-size: 0.76rem; font-weight: 650; color: var(--et-ink2); background: var(--et-soft); padding: 0.55rem 0.7rem; border: 0; border-bottom: 1px solid var(--et-rule); }

  d-article .et-table thead th:first-child { border-radius: 5px 0 0 5px; }

  d-article .et-table thead th:last-child { border-radius: 0 5px 5px 0; }

  d-article .et-table tbody td { padding: 0.68rem 0.7rem; color: var(--et-ink); border: 0; border-bottom: 1px solid var(--et-hair); vertical-align: middle; text-wrap: balance; }

  d-article .et-table tbody tr:last-child td { border-bottom: 0; }

  d-article .et-table tbody tr.et-final td { background: var(--et-final-row); }

  d-article .et-table tbody tr.et-final td:first-child { border-radius: 5px 0 0 5px; }

  d-article .et-table tbody tr.et-final td:last-child { border-radius: 0 5px 5px 0; }

  d-article .et-stage { display: inline-block; font-size: 0.8rem; font-weight: 650; white-space: nowrap; color: var(--et-ink); }

  d-article .et-stage-final { background: var(--et-hero); color: #fff; padding: 0.14rem 0.52rem; border-radius: 4px; }

  d-article .et-bar-cell { min-width: 118px; }

  d-article .et-bar-num { display: flex; justify-content: space-between; align-items: baseline; font-weight: 650; font-size: 0.84rem; margin-bottom: 0.28rem; gap: 0.4rem; }

  d-article .et-pct { font-size: 0.73rem; font-weight: 500; color: var(--et-muted); }

  d-article .et-track { width: 100%; height: 7px; background: var(--et-track); border-radius: 2px; overflow: hidden; }

  d-article .et-fill { height: 100%; border-radius: 2px; box-sizing: border-box; }

  d-article .et-fill-hero { background: var(--et-hero); }

  d-article .et-fill-slate { background: var(--et-slate); }

  d-article .et-fill-blue { background: var(--et-blue-soft); border: 1.3px solid var(--et-blue); }

  d-article .et-fill-sand { background: var(--et-sand-soft); border: 1.3px solid var(--et-sand); }

  d-article .et-muted { color: var(--et-ink2); font-size: 0.82rem; }

  d-article .et-spec-val { text-align: right; white-space: nowrap; }

  d-article .et-pill { display: inline-block; font-size: 0.84rem; font-weight: 650; color: var(--et-ink); background: var(--et-soft); padding: 0.18rem 0.65rem; border-radius: 5px; }

  d-article .et-legend { display: flex; flex-wrap: wrap; gap: 0.5rem 1.1rem; margin-bottom: 0.9rem; font-size: 0.76rem; color: var(--et-ink2); }

  d-article .et-leg-item { display: inline-flex; align-items: center; gap: 0.38rem; }

  d-article .et-sw { width: 14px; height: 7px; border-radius: 1.5px; display: inline-block; box-sizing: border-box; }

  d-article .et-ab-row { display: grid; grid-template-columns: minmax(190px, 285px) 1fr 72px; align-items: center; gap: 0.9rem; padding: 0.42rem 0; }

  d-article .et-ab-label { font-size: 0.86rem; color: var(--et-ink2); line-height: 1.35; }

  d-article .et-ab-label strong { color: var(--et-ink); font-weight: 650; }

  d-article .et-ab-note { display: block; font-size: 0.75rem; color: var(--et-muted); }

  d-article .et-ab-track { height: 10px; background: var(--et-track); border-radius: 2px; overflow: hidden; }

  d-article .et-ab-val { text-align: right; font-size: 0.9rem; font-weight: 650; color: var(--et-ink); white-space: nowrap; }

  d-article .et-ab-val-sub { color: var(--et-ink2); font-weight: 550; }

  d-article .et-delta { font-size: 0.72rem; font-weight: 500; color: var(--et-muted); margin-left: 0.28rem; }

  d-article .et-ab-sec { display: flex; justify-content: space-between; align-items: center; font-size: 0.76rem; font-weight: 650; color: var(--et-hero); margin: 0.95rem 0 0.5rem; padding-top: 0.85rem; border-top: 1px solid var(--et-rule); }

  d-article .et-ab-axis { display: grid; grid-template-columns: minmax(190px, 285px) 1fr 72px; gap: 0.9rem; margin-top: 0.35rem; }

  d-article .et-scale { display: flex; justify-content: space-between; font-size: 0.7rem; color: var(--et-muted); border-top: 1px solid var(--et-rule); padding-top: 0.3rem; }

  d-article .recipe-details { border: 1px solid var(--et-rule); border-radius: 8px; padding: 0.8rem 1rem; margin: 1rem 0; min-width: 0; background: var(--et-bg); }

  d-article .recipe-details summary { cursor: pointer; font-weight: 600; }

  d-article .recipe-details[open] summary { margin-bottom: 1rem; }

  d-article mjx-container[display="true"] { overflow-x: auto; overflow-y: hidden; padding: 0.25rem 0; max-width: 100%; }

  @media (max-width: 640px) { d-article .et-card { padding: 1rem 0.95rem 1.05rem; } d-article .et-ab-row { grid-template-columns: 1fr 64px; gap: 0.3rem 0.6rem; } d-article .et-ab-track { grid-column: 1 / 2; } d-article .et-ab-val { grid-column: 2 / 3; grid-row: 1 / 3; align-self: center; } d-article .et-ab-axis { grid-template-columns: 1fr 64px; } d-article .et-ab-axis > div:first-child { display: none; } }'
---

When training small LLMs with long chain-of-thought (CoT) reinforcement learning, we observe that performance gains are difficult to sustain: training may improve at intermediate stages but degrade later in the run. We trace this instability to two interacting causes: 1) over extremely long reasoning trajectories, the GRPO-style group-average baseline remains a coarse response-level reference, providing limited information for token-level credit assignment and leaving later-stage training vulnerable to performance degradation; 2) the open-source data contain noisy or unverifiable labels and problems whose difficulty is poorly matched to the model being trained, leading to sparse or misleading reward signals.

To address these challenges, we develop a critic-equipped GRPO recipe for long-CoT RL in small LLMs. We retain the group structure of GRPO while introducing a learned value function for token-level credit assignment. We describe the design choices needed to train and use this critic over long trajectories, together with group-based diagnostics for auditing what it learns. To provide reliable supervision, a three-stage data pipeline audits the open-source pool and recalibrates it to the target checkpoint.

In controlled long-CoT experiments, this recipe sustains improvement well past the critic-free GRPO plateau (74% → 81% on AIME 2025; <a href="#figure-1">Figure 1</a>, left). Applied to MiniCPM5-2B, the same recipe yields substantial RL gains across mathematics, coding, science, long-context reasoning, and instruction following, outperforming Qwen3.5-4B on average (<a href="#figure-1">Figure 1</a>, right). Resource availability is described below.

<div class="recipe-resources" markdown="1">

**Reproduction code:** [Anonymous code, training recipe and evaluation instructions](https://anonymous.4open.science/r/long-cot-critic-1704f2/). Model and dataset URLs within the code snapshot are redacted for review.

**Public SFT checkpoint (<a href="#figure-1">Figure 1</a>, right):** [MiniCPM5-2B-SFT](https://huggingface.co/openbmb/MiniCPM5-2B-SFT), the starting checkpoint for the cross-domain MiniCPM5-2B results.

**Controlled-experiment RL initialization checkpoint (<a href="#figure-1">Figure 1</a>, left):** The controlled diagnostic and ablation experiments in <a href="#1-diagnosing-the-grpo-baseline">§1</a>–<a href="#7-the-n-1-case">§7</a> start from a separate long-reasoning checkpoint. Its link is withheld here for double-blind review and will be restored in the camera-ready version.

</div>

<div class="recipe-figure l-page" id="figure-1" markdown="1">

<iframe class="recipe-interactive" src="{{ 'assets/html/2027-04-30-long-cot-with-a-critic/figure-01-interactive.html' | relative_url }}" title="Interactive Figure 1: AIME training curves and cross-domain benchmark comparison" width="100%" height="720" loading="lazy" scrolling="no"></iframe>

<div class="caption" markdown="1">

<strong>Figure 1.</strong> Sustaining long-CoT RL with a learned critic. <strong>Left:</strong> AIME 2025 accuracy during RL under the same data and compute. The critic-free baseline plateaus at 74% around step 154 and drifts afterward; our recipe keeps improving and reaches 81% by step 334 (dots show raw measurements and solid lines are smoothed; same convention for training curves below). <strong>Right:</strong> Dashed orange is the MiniCPM5-2B-SFT starting checkpoint; solid red is MiniCPM5-2B after our RL recipe. All six benchmarks improve substantially, lifting the 2B model above Qwen3.5-4B on average. Axes are normalized to the maximum shown at each vertex; inner rings are compressed.

</div>
</div>

<h2 id="1-diagnosing-the-grpo-baseline"><strong>1 Diagnosing the GRPO Baseline</strong></h2>

To diagnose failure modes, run controlled ablations, and audit the critic cleanly, we conduct our primary experiments on mathematical reasoning, which offers a broad difficulty spectrum and reliable automatic verification. We begin with the standard GRPO recipe described in JustRL<d-cite key="justrl2025"></d-cite> as our baseline. For these controlled experiments, we start from a long-reasoning MiniCPM5-2B initialization checkpoint (separate from the cross-domain MiniCPM5-2B-SFT checkpoint in <a href="#figure-1">Figure 1</a>, right) and train on an initial dataset of roughly 100k problems formed by merging the open-source DAPO-Math<d-cite key="dapo2026"></d-cite>, DeepScaleR<d-cite key="deepscaler2025"></d-cite>, and DeepMath<d-cite key="deepmath2026"></d-cite> datasets. We sample eight rollouts per prompt with a 128k-token generation budget. This run provides a reference for diagnosing which parts of the recipe become fragile in the long-CoT setting.

We first recall the GRPO objective. For each prompt $$q$$, GRPO samples a group of $$n$$ responses, denoted by $$G(q) = \{y_1, \ldots, y_n\}$$, and obtains one outcome reward $$r_i$$ for each response. The response-level advantage is the reward centered by the group mean, broadcast unchanged to every token:

<div class="recipe-equation" markdown="1">

$$
\hat A_i = r_i - \bar r, \qquad \bar r = \frac{1}{n}\sum_{j=1}^{n} r_j, \qquad \hat A_{i,t} = \hat A_i.
$$

</div>

The policy is then updated with the standard clipped surrogate objective.

This GRPO baseline also uses dynamic sampling. For each prompt, we sample a group of responses and retain it only when the sampled rewards have nonzero variance. We oversample candidate groups and continue sampling until enough nonzero-variance groups are collected for the update. We also use the IcePop<d-cite key="icepop2025"></d-cite> stabilizer to keep the run stable.

With this objective and the original dataset, held-out AIME 2025 performance improves during the early and middle stages of training, but progress stalls later in the run (<a href="#figure-2">Figure 2</a>).

<div class="recipe-figure" id="figure-2" markdown="1">

<iframe class="recipe-interactive" src="{{ 'assets/html/2027-04-30-long-cot-with-a-critic/figure-02-interactive.html' | relative_url }}" title="Interactive Figure 2: Over the first 150 steps AIME 2025 climbs from roughly 61% to 74%; across the following 250 steps it gains nothing further." width="100%" height="560" loading="lazy" scrolling="no"></iframe>

<div class="caption" markdown="1">

<strong>Figure 2.</strong> Over the first 150 steps AIME 2025 climbs from roughly 61% to 74%; across the following 250 steps it gains nothing further.

</div>
</div>

We therefore conduct a detailed diagnosis of the training dynamics, focusing on response length, repetition, truncation, and the fraction of zero-variance groups (<a href="#figure-3">Figure 3</a>):

<div class="recipe-figure l-page" id="figure-3" markdown="1">

<iframe class="recipe-interactive" src="{{ 'assets/html/2027-04-30-long-cot-with-a-critic/figure-03-interactive.html' | relative_url }}" title="Interactive GRPO baseline diagnostics: response length, repetition, truncation and zero-variance discards" width="100%" height="700" loading="lazy" scrolling="no"></iframe>

<div class="caption" markdown="1">

<strong>Figure 3.</strong> Diagnostic views of the standard GRPO baseline during long-CoT training: <strong>(a)</strong> held-out AIME 2025 response length, <strong>(b)</strong> repetition fraction, <strong>(c)</strong> truncation ratio, and <strong>(d)</strong> the fraction of sampled groups discarded (the zero-variance drop ratio). At later training steps, responses get longer, and truncation and repetition become more frequent. A large fraction of sampled groups are zero-variance and discarded, wasting substantial rollout compute. Dots show raw evaluation measurements in (a)–(c) and per-step training values in (d); solid lines are smoothed.

</div>
</div>

Three observations stand out in the baseline run. We discuss them separately:

<strong>Evaluation improves, then plateaus.</strong> AIME 2025 accuracy rises from about 61 to 74 by step 150, then remains roughly flat through step 400.

<strong>Response length, truncation, and repetition move together.</strong> Mean response length stays near 30k tokens during the first 100 steps, then climbs to about 50k by step 200 and remains around 45–50k afterward. As responses become longer, truncation rises from around 1% to 6–8%, meaning that more rollouts hit the generation limit; repetition also increases to 2–3%.

<strong>Many rollouts are discarded.</strong> Zero-variance groups account for roughly 55–70% of sampled groups throughout the run. Since each group contains eight complete rollouts but is discarded before the update, more than half of the group-level rollout budget produces no policy gradient.

We address these issues with improvements to both the algorithm and the data. On the algorithm side (<a href="#2-extending-grpo-with-a-critic-model">§2</a>), we equip GRPO with a learned critic, retain the group structure, and add tail-only overlong control to improve credit assignment and limit excessive rollout length. On the data side (<a href="#3-fixing-the-data">§3</a>), we audit the open-source pool and recalibrate its difficulty to the target checkpoint, making the reward signal more reliable and useful for training. We then combine both into the complete recipe (<a href="#4-the-complete-recipe">§4</a>) and evaluate each component (<a href="#5-results-and-ablations">§5</a>).

<h2 id="2-extending-grpo-with-a-critic-model"><strong>2 Extending GRPO with a Critic Model</strong></h2>

To obtain token-level credit assignment, we train a learned critic alongside the policy while retaining GRPO’s grouped rollouts. The critic supplies the value estimates used in advantage estimation; the groups support dynamic sampling, informative critic supervision, and diagnostics. We develop these roles below, then describe critic initialization and warmup and the handling of overlong responses.

We mainly borrow the idea of length-adaptive advantage estimation from VAPO<d-cite key="vapo2025"></d-cite>, and overlong control from DAPO<d-cite key="dapo2026"></d-cite>. Critic warmup or pretraining was discussed in VAPO and SAO<d-cite key="sao2026"></d-cite>, while we dive in and describe a way to determine when the warmup phase is over.

<h3 id="2-1-critic-based-advantage-estimation"><strong>2.1 Critic-Based Advantage Estimation</strong></h3>

Our recipe trains a value model $$V_\phi$$ alongside the policy and computes token-level advantages with generalized advantage estimation (GAE):

<div class="recipe-equation" markdown="1">

$$
\hat A_{i,t}=\sum_{\ell=0}^{|y_i|-t}(\gamma\lambda)^{\ell}\;\delta_{i,t+\ell},
\qquad
\delta_{i,t}=r_{i,t}+\underbrace{\gamma V_\phi(s_{i,t+1})}_{\text{bootstrap}}-\underbrace{V_\phi(s_{i,t})}_{\text{baseline}},
$$

</div>

with $$\gamma=1$$, $$V_\phi(s_{i,\lvert y_i\rvert+1})=0$$, and the outcome reward attached to the final token $$t=\lvert y_i\rvert$$. The value model is trained to regress the observed return, and $$\hat A_{i,t}$$ enters the clipped policy objective of <a href="#1-diagnosing-the-grpo-baseline">§1</a> unchanged.

The value function serves two distinct roles in this estimator. 1) As a <strong>baseline</strong>, subtracting $$V_\phi(s_{i,t})$$ plays the part of the group mean in GRPO: it reduces variance while leaving the policy gradient unbiased, no matter how inaccurate the value estimate is. 2) As a <strong>bootstrap</strong>, $$\gamma V_\phi(s_{i,t+1})$$ replaces part of the Monte-Carlo credit from sampled rollouts, trading a bias — from value estimation error — for a reduction in variance. The decay $$\lambda \in [0, 1]$$ is therefore the knob for this bias–variance trade-off: as $$\lambda \to 1$$ the estimator approaches pure Monte-Carlo credit (unbiased but high-variance), while smaller $$\lambda$$ relies more on the bootstrap (lower variance, but biased by value error).

In long-CoT RL, however, response lengths vary widely, so a fixed $$\lambda$$ behaves very differently on short and long trajectories: the terminal reward reaches the first token with weight $$\lambda^{L-1}$$, which vanishes when $$L = \lvert y_i\rvert$$ grows to tens of thousands of tokens. To decouple the bias–variance trade-off from length, we fix this weight to a constant $$k \in (0, 1)$$ and set

<div class="recipe-equation" markdown="1">

$$
\lambda=k^{1/L}.
$$

</div>

Longer responses receive a $$\lambda$$ closer to 1, keeping the first-token weight at $$\lambda^{L-1} \approx \lambda^L = k$$ regardless of length. Now $$k$$ directly controls the trade-off:

- **Larger $$k$$** stays closer to Monte-Carlo returns, using the critic mainly as a baseline.
- **Smaller $$k$$** leans more on bootstrapping from the critic, lowering variance but demanding a more accurate value model.

We ablate $$k$$ in <a href="#5-2-ablation">§5.2</a>.

<h3 id="2-2-keeping-the-group-structure"><strong>2.2 Keeping the Group Structure</strong></h3>

With a learned value function, our recipe could in principle estimate advantages from a single rollout per prompt — the group mean is no longer needed as a baseline. However, we still keep the group structure, for three reasons.

First, it enables <strong>dynamic sampling</strong>: by discarding all-correct and all-wrong groups and continuing to sample until enough mixed groups fill the batch, training is automatically focused on problems at the frontier of the policy's current ability — too-easy and too-hard problems are filtered out at every step, without any explicit curriculum schedule.

Second, it <strong>makes the critic's supervision more informative.</strong> All rollouts in a group share the same prompt, so the spread of returns within the group separates what a trajectory contributed from what the problem's difficulty already determined. An all-wrong or all-correct group assigns identical return targets to every sampled trajectory, so the critic can fit them from the prompt alone. When such groups dominate the batch, the cheapest way for the critic to reduce its loss is to remain a prompt-only difficulty predictor — nearly constant across the group, offering little token-level discrimination between sibling rollouts. Dynamic sampling keeps the batch filled with mixed-outcome groups, where fitting the targets requires resolving differences between trajectories on the same problem.

Third, it makes <strong>critic diagnostics</strong> straightforward (<a href="#6-what-s-inside-the-critic">§6</a>). Having multiple rollouts per prompt allows us to compute within-group AUC, best-of-group accuracy, and explained variance against the group mean, giving a direct check on whether the critic is working.

As we verify in <a href="#7-the-n-1-case">§7</a>, the recipe does not strictly require groups and still trains at $$n = 1$$, but keeping $$n = 8$$ gives stronger results and makes training much easier to diagnose.

<h3 id="2-3-critic-initialization-and-warmup-strategy"><strong>2.3 Critic Initialization and Warmup Strategy</strong></h3>

Before a newly attached critic can guide policy updates without injecting noisy bootstrap bias (<a href="#2-1-critic-based-advantage-estimation">§2.1</a>), it needs a clean initialization and a warmup phase against the starting policy.

<strong>Initialization.</strong> We initialize the critic from the policy checkpoint, copying the backbone and replacing the output layer with a zero-centered value head. Rather than setting the bias to zero, we initialize it to 0.5 (the starting checkpoint's average pass rate on our training pool, <a href="#3-fixing-the-data">§3</a>). With a zero bias, every initial prediction starts near $$V \approx 0$$, creating a constant 0.5 error that produces large early gradients and perturbs the backbone before the critic can learn meaningful value differences (<a href="#figure-4">Figure 4</a>).

<div class="recipe-figure l-page" id="figure-4" markdown="1">

<iframe class="recipe-interactive" src="{{ 'assets/html/2027-04-30-long-cot-with-a-critic/figure-04-interactive.html' | relative_url }}" title="Interactive Figure 4: Effect of value-head bias initialization on critic warmup, over the first 150 steps" width="100%" height="560" loading="lazy" scrolling="no"></iframe>

<div class="caption" markdown="1">

<strong>Figure 4.</strong> Effect of value-head bias initialization on critic warmup, over the first 150 steps: <strong>(a)</strong> critic value loss and <strong>(b)</strong> critic gradient norm. With the <span class="recipe-series-blue">bias set to the initial pass rate (red)</span>, the loss starts near its floor and the gradient norm stays flat from step one; with a <span class="recipe-series-orange">zero bias (blue)</span>, the first ~30 steps are spent closing a constant offset, with gradient norms an order of magnitude larger, before the two runs converge. Dots are per-step values; lines are smoothed.

</div>
</div>

<strong>Warmup. </strong>We then warm it up before any policy update: the policy is frozen, and the value model is trained on its rollouts, regressing the raw-reward returns, until its estimates are reliable enough to produce advantages.

We track warmup progress with two metrics (<a href="#6-what-s-inside-the-critic">§6</a> gives formal definitions and a fuller audit):

- The within-group AUC: the probability that the critic ranks a correct rollout above an incorrect one from the same prompt, averaged over the batch (random: 0.5, oracle: 1);

- The explained variance: how much return variance the critic's baseline removes.

Warmup ends when the AUC plateaus above 0.55 and the explained variance turns positive (<a href="#figure-5">Figure 5</a>).

<div class="recipe-figure l-page" id="figure-5" markdown="1">

<iframe class="recipe-interactive" src="{{ 'assets/html/2027-04-30-long-cot-with-a-critic/figure-05-interactive.html' | relative_url }}" title="Interactive Figure 5: Critic diagnostics during warmup (shaded region) and early training, measured on the policy's own rollouts" width="100%" height="560" loading="lazy" scrolling="no"></iframe>

<div class="caption" markdown="1">

<strong>Figure 5.</strong> Critic diagnostics during warmup (shaded region) and early training, measured on the policy's own rollouts. <span class="recipe-series-teal">Within-group AUC (left axis)</span> rises from near chance (0.5) to <span class="recipe-series-teal">0.635</span>, and the <span class="recipe-series-magenta">explained variance of the critic's baseline (right axis)</span> is near zero during warmup, then climbs to <span class="recipe-series-magenta">0.084</span> once the policy begins updating. The dashed line marks the end of warmup (step 40), after which within-group AUC stays above 0.55 and explained variance turns reliably positive and begins climbing steadily.

</div>
</div>

<h3 id="2-4-overlong-penalty"><strong>2.4 Overlong Penalty</strong></h3>

We also incorporate DAPO's overlong punishment to counter the length growth observed in <a href="#1-diagnosing-the-grpo-baseline">§1</a>: within a buffer of $$L_{\text{cache}}$$ tokens below the generation cap $$L_{\max}$$, a penalty grows linearly from 0 to −1 and stays at −1 beyond the cap:

<div class="recipe-equation" markdown="1">

$$
r_{\text{length}}(y)=
\begin{cases}
0, & |y| \le L_{\max}-L_{\text{cache}} \newline
\dfrac{(L_{\max}-L_{\text{cache}})-|y|}{L_{\text{cache}}}, & L_{\max}-L_{\text{cache}} < |y| \le L_{\max} \newline
-1, & L_{\max} < |y|
\end{cases}
$$

</div>

The penalty is directly added to the outcome reward when computing the policy's advantage.

One important implementation detail: the punishment must not leak into the critic's supervision. The value model regresses the raw correctness reward $$r$$ only, while $$r_{\text{length}}$$ is added to the terminal reward only when computing the policy's GAE advantage. Because GAE is linear in the terminal reward (with $$\gamma = 1$$), the policy advantage separates cleanly into two terms:

<div class="recipe-equation" markdown="1">

$$
\hat A^{\text{policy}}_{i,t} = \underbrace{\hat A_{i,t}(r_i, V_\phi)}_{\text{correctness GAE}} + \underbrace{\lambda^{|y_i|-t}\,r_{\text{length}}(y_i)}_{\text{overlong penalty}},
$$

</div>

whereas the critic's regression target uses only $$r_i$$ and never sees $$r_{\text{length}}(y_i)$$.

<details class="recipe-details" markdown="1">
<summary>What happens if \(r_{\text{length}}\) enters the value function training procedure?</summary>

The value target becomes $$r + r_{\text{length}}$$. But from an intermediate state, the eventual length of the response is essentially unpredictable — how many more tokens the sampling will run is not decided yet. The penalty component of the target is therefore noise to the critic: irreducible regression error injected into every state of every long rollout, on top of the correctness signal it is supposed to learn (<a href="#figure-6">Figure 6</a>).

<div class="recipe-figure l-page" id="figure-6" markdown="1">

<iframe class="recipe-interactive" src="{{ 'assets/html/2027-04-30-long-cot-with-a-critic/figure-06-interactive.html' | relative_url }}" title="Interactive Figure 6: Effect of leaking the overlong penalty into the critic's training target" width="100%" height="560" loading="lazy" scrolling="no"></iframe>

<div class="caption" markdown="1">

<strong>Figure 6.</strong> Effect of leaking the overlong penalty into the critic's training target. When the <span class="recipe-series-green">penalty is added to the value target (brown)</span>, performance peaks at <span class="recipe-series-green">64</span> by step 54 and fails to recover — the unpredictable length component injects irreducible noise into the critic's regression. The <span class="recipe-series-blue">complete recipe (red)</span> is shown for comparison.

</div>
</div>

</details>

As for the hyperparameter $$L_{\text{cache}}$$, our choice follows the principle of touching as few normal samples as possible. We measured the p95 of the baseline run's rollout lengths and placed the penalty onset just above it: $$L_{\max}-L_{\text{cache}}=102k$$, i.e., $$L_{\text{cache}}=26k$$, hoping to influence only a very few potential abnormal rollouts.

These choices specify how to train and use the critic. Its supervision still depends on the correctness rewards and the groups sampled from the prompt pool, which brings us to the data.

<h2 id="3-fixing-the-data"><strong>3 Fixing the Data</strong></h2>

The critic learns from verifier-derived returns. We therefore audit the initial dataset of roughly 100k problems, formed by merging the open-source DAPO-Math<d-cite key="dapo2026"></d-cite>, DeepScaleR<d-cite key="deepscaler2025"></d-cite>, and DeepMath<d-cite key="deepmath2026"></d-cite> datasets. Despite the widespread use of these sources, the merged dataset still contains several issues that affect both policy learning and critic supervision: some problems do not have a unique, automatically verifiable answer; some labels are incorrect or incompatible with the verifier; and some examples are poorly matched to the checkpoint being trained, providing little useful within-group signal.

We organize the cleaning pipeline around these issues in three stages: making problems verifiable, making rewards trustworthy, and matching the resulting dataset to the target checkpoint.

#### Stage 1: Making Problems Verifiable

1. <strong>Filter by problem type.</strong> We remove multiple-choice and true/false questions, where guessing can earn reward and inject noise directly into the objective; proof-style problems without reliable automatic verification; and multi-part or figure-dependent problems. We retain only <strong>problems with a unique answer that can be checked from the text alone</strong>.

1. <strong>Unify answer formats.</strong> We rewrite prompts and labels to follow a single boxed-answer convention that matches the verifier's extractor.

#### Stage 2: Making Rewards Trustworthy

1. <strong>Audit solvability with an LLM judge.</strong> We use an LLM judge to assess whether each problem statement contains enough information to determine a unique answer, without asking it to solve the problem. We remove clearly unsolvable problems that depend on missing figures or context, contain contradictory or insufficient conditions, or lack a unique answer.

1. <strong>Re-check labels with independent LLM solutions.</strong> After removing unsolvable problems, we collect independent solutions from GLM-5.1, DeepSeek V4 Flash, and GPT-5.5 for every remaining problem. Agreement across these solutions helps identify incorrect labels and confirm reliable ones. We re-check any corrected labels and remove problems for which the models fail to reach a clear consensus.

#### Stage 3: Matching Difficulty to the Target Checkpoint

1. <strong>Offline Filtering.</strong> We use the RL initialization checkpoint to roll out each remaining problem 8 times to estimate its empirical pass rate. This identifies examples that are already trivial, examples in a learnable range, and examples that are currently beyond the model's reach. We remove all-correct examples from the RL training dataset, while retaining genuinely hard problems for future training. Residual all-wrong groups are handled online by dynamic sampling rather than treated as evidence that the problem itself is invalid.

The main purpose of this preprocessing step is to save rollout compute. By removing problems that are already solved by the RL initialization checkpoint, we avoid repeatedly sampling examples that produce all-correct groups and little or no learning signal.

#### Summary: From the Raw Dataset to the RL Dataset

<a href="#table-1">Table 1</a> tracks the dataset size across each cleaning stage, and <a href="#figure-7">Figure 7</a> shows the resulting difficulty breakdown of the final 32,412-problem RL set.

<div class="et-card l-page" id="table-1">
<div class="et-head">
<div class="et-eyebrow">Table 01 · Data Pipeline</div>
<div class="et-title">Data cleaning pipeline: from raw pool to final RL training set</div>
<p class="et-sub">Deduplicated problem counts across three cleaning stages; model-based difficulty grading uses 8 rollouts per problem.</p>
</div>
<div class="et-scroll">
<table class="et-table">
<thead><tr><th style="width:108px;">Stage</th><th style="width:37%;">Operation</th><th style="width:136px;">Remaining</th><th>Main effect</th></tr></thead>
<tbody>
<tr><td><span class="et-stage">Initial dataset</span></td><td>Merge DAPO-Math, DeepScaleR, and DeepMath</td><td class="et-bar-cell"><div class="et-bar-num"><span>103k</span><span class="et-pct">100%</span></div><div class="et-track"><div class="et-fill et-fill-sand" style="width:100%;"></div></div></td><td class="et-muted">Raw starting point</td></tr>
<tr><td><span class="et-stage">Stage 1</span></td><td>Filter unsuitable problem types and normalize answer formats</td><td class="et-bar-cell"><div class="et-bar-num"><span>86k</span><span class="et-pct">83.5%</span></div><div class="et-track"><div class="et-fill et-fill-blue" style="width:83.5%;"></div></div></td><td class="et-muted">Remove problems that cannot be reliably checked</td></tr>
<tr><td><span class="et-stage">Stage 2a</span></td><td>Audit solvability with an LLM judge</td><td class="et-bar-cell"><div class="et-bar-num"><span>74k</span><span class="et-pct">71.8%</span></div><div class="et-track"><div class="et-fill et-fill-blue" style="width:71.8%;"></div></div></td><td class="et-muted">Remove problems with missing figures/context, insufficient conditions, or no unique answer</td></tr>
<tr><td><span class="et-stage">Stage 2b</span></td><td>Re-check labels with independent LLM solutions</td><td class="et-bar-cell"><div class="et-bar-num"><span>62k</span><span class="et-pct">60.2%</span></div><div class="et-track"><div class="et-fill et-fill-slate" style="width:60.2%;"></div></div></td><td class="et-muted">Correct inconsistent labels and remove problems without a clear consensus</td></tr>
<tr class="et-final"><td><span class="et-stage et-stage-final">Stage 3</span></td><td><strong>Roll out the RL initialization checkpoint 8 times per problem and re-grade difficulty</strong></td><td class="et-bar-cell"><div class="et-bar-num"><span>32,412</span><span class="et-pct">31.5%</span></div><div class="et-track"><div class="et-fill et-fill-hero" style="width:31.5%;"></div></div></td><td>Remove problems already solved by the checkpoint and retain the remaining training set</td></tr>
</tbody>
</table>
</div>
</div>

<div class="recipe-figure l-page" id="figure-7" markdown="1">

<iframe class="recipe-interactive" src="{{ 'assets/html/2027-04-30-long-cot-with-a-critic/figure-07-interactive.html' | relative_url }}" title="Interactive Figure 7: Difficulty distribution of the final training set (32,412 problems), stratified by the RL initialization checkpoint's pass rate over 8 rollouts" width="100%" height="560" loading="lazy" scrolling="no"></iframe>

<div class="caption" markdown="1">

<strong>Figure 7.</strong> Difficulty distribution of the final training set (32,412 problems), stratified by the RL initialization checkpoint's pass rate over 8 rollouts. Tier 1: 5/8–7/8 pass (8/8-pass problems are removed); Tier 2: 3/8–4/8; Tier 3: 1/8–2/8; Tier 4: 0/8; Tier 5 (hatched): problems where even the stronger external models (GLM-5.1, DeepSeek V4 Flash, and GPT-5.5) fail on a single trial (though our starting checkpoint occasionally solves some of them).

</div>
</div>

With the prompt pool calibrated and the critic training procedure specified, we can now assemble the full training recipe.

<h2 id="4-the-complete-recipe"><strong>4 The Complete Recipe</strong></h2>

The complete recipe combines the calibrated prompt pool of <a href="#3-fixing-the-data">§3</a> with the critic-equipped updates of <a href="#2-extending-grpo-with-a-critic-model">§2</a>. One training step proceeds as follows. For each prompt we sample $$n=8$$ responses at temperature $$T=1.0$$ under the 128k generation budget. Rollouts are graded by a variant of [math-verify](https://github.com/huggingface/Math-Verify)<d-cite key="mathverify"></d-cite>. We keep a group structure with dynamic sampling that discards the all-correct and all-wrong groups, and we keep sampling fresh prompts until 60 retained ones fill the batch (<a href="#2-2-keeping-the-group-structure">§2.2</a>). The retained rollouts carry two reward streams: the raw correctness reward $$r$$ supervises the value model (<a href="#2-4-overlong-penalty">§2.4</a>), while the penalized reward $$r + r_{\text{length}}$$ — through GAE with the length-adaptive $$\lambda$$ of <a href="#2-1-critic-based-advantage-estimation">§2.1</a> — produces the token-level advantages for the clipped policy update. Training begins with the critic warmup of <a href="#2-3-critic-initialization-and-warmup-strategy">§2.3</a>; thereafter the policy and the value model are updated together at every step.

A few settings worth stating explicitly. The policy trains at a constant learning rate of $$1\times10^{-6}$$ and the value model at $$1\times10^{-5}$$ — the critic learns an order of magnitude faster, which helps it track the moving policy. As in the <a href="#1-diagnosing-the-grpo-baseline">§1</a> baseline, we retain IcePop<d-cite key="icepop2025"></d-cite> with ratio bounds [0.5, 5], masking out policy-gradient losses on tokens whose train–inference probability ratio falls outside this range. The remaining settings are conventional; the released configs contain them all, and we consider none of them load-bearing. <a href="#table-2">Table 2</a> summarizes the core hyperparameters.

<div class="et-card" id="table-2">
<div class="et-head">
<div class="et-eyebrow">Table 02 · Complete Recipe</div>
<div class="et-title">Complete recipe hyperparameters</div>
<p class="et-sub">Core training configuration for the 128k long-CoT critic-equipped RL recipe.</p>
</div>
<div class="et-scroll">
<table class="et-table">
<thead><tr><th>Setting</th><th style="text-align:right;">Value</th></tr></thead>
<tbody>
<tr><td class="et-muted">Rollouts per prompt <i>n</i></td><td class="et-spec-val"><span class="et-pill">8</span></td></tr>
<tr><td class="et-muted">Temperature</td><td class="et-spec-val"><span class="et-pill">1.0</span></td></tr>
<tr><td class="et-muted">Generation budget <i>L</i><sub>max</sub></td><td class="et-spec-val"><span class="et-pill">128k</span></td></tr>
<tr><td class="et-muted">Overlong buffer <i>L</i><sub>cache</sub></td><td class="et-spec-val"><span class="et-pill">26k</span></td></tr>
<tr><td class="et-muted">Batch size (prompts/step)</td><td class="et-spec-val"><span class="et-pill">60</span></td></tr>
<tr><td class="et-muted">Critic influence for first token <i>k</i></td><td class="et-spec-val"><span class="et-pill">0.5</span></td></tr>
<tr><td class="et-muted">Learning rate (policy / value)</td><td class="et-spec-val"><span class="et-pill">1×10<sup>−6</sup> / 1×10<sup>−5</sup></span></td></tr>
<tr><td class="et-muted">Critic warmup steps</td><td class="et-spec-val"><span class="et-pill">Approx 40 steps</span></td></tr>
<tr><td class="et-muted">IcePop ratio bounds</td><td class="et-spec-val"><span class="et-pill">[0.5, 5]</span></td></tr>
</tbody>
</table>
</div>
</div>

<h2 id="5-results-and-ablations"><strong>5 Results and Ablations</strong></h2>

<h3 id="5-1-main-results"><strong>5.1 Main Results</strong></h3>

We now evaluate the complete recipe of <a href="#4-the-complete-recipe">§4</a> using the same starting checkpoint and evaluation protocol as the baseline of <a href="#1-diagnosing-the-grpo-baseline">§1</a>. <a href="#figure-8">Figure 8</a> shows the main result: AIME 2025 rises from 61 to 81 over ~330 steps. The baseline run of <a href="#1-diagnosing-the-grpo-baseline">§1</a> is plotted in blue for reference — where it plateaued around step 160, our run keeps improving through the end of training.

<div class="recipe-figure l-page" id="figure-8" markdown="1">

<iframe class="recipe-interactive" src="{{ 'assets/html/2027-04-30-long-cot-with-a-critic/figure-08-interactive.html' | relative_url }}" title="Interactive AIME 2025 comparison: complete recipe and critic-free baseline" width="100%" height="560" loading="lazy" scrolling="no"></iframe>

<div class="caption" markdown="1">

<strong>Figure 8.</strong> AIME 2025 accuracy of the <span class="recipe-series-blue">complete recipe (red)</span> against the <a href="#1-diagnosing-the-grpo-baseline">§1</a> <span class="recipe-series-orange">baseline (blue)</span>.

</div>
</div>

The training dynamics tell the same story. <a href="#figure-9">Figure 9</a> repeats the diagnostic panels of <a href="#figure-3">Figure 3</a>: response length, repetition, truncation, and the fraction of discarded groups. Each observation of <a href="#1-diagnosing-the-grpo-baseline">§1</a> improves substantially: average response length stays at most 40k rather than climbing toward the cap, with truncation at 3% and repetition at 1%, and the initial discard ratio drops from 55% on the raw dataset to 25% on the calibrated dataset.

<div class="recipe-figure l-page" id="figure-9" markdown="1">

<iframe class="recipe-interactive" src="{{ 'assets/html/2027-04-30-long-cot-with-a-critic/figure-09-interactive.html' | relative_url }}" title="Interactive Figure 9: Diagnostic panels comparing the complete recipe with baseline" width="100%" height="740" loading="lazy" scrolling="no"></iframe>

<div class="caption" markdown="1">

<strong>Figure 9.</strong> Diagnostic panels comparing the <span class="recipe-series-blue">complete recipe</span> with <span class="recipe-series-orange">baseline</span>: <strong>(a)</strong> held-out AIME 2025 response length, <strong>(b)</strong> repetition fraction, <strong>(c)</strong> truncation ratio, and <strong>(d)</strong> the fraction of sampled groups discarded. Dots show raw evaluation measurements in (a)–(c) and per-step training values in (d); lines are smoothed.

</div>
</div>

<h3 id="5-2-ablation"><strong>5.2 Ablation</strong></h3>

We isolate each component by removing it from the full recipe and retraining under identical conditions (<a href="#table-3">Table 3</a>). All runs use the same starting checkpoint and evaluation protocol; scores are AIME 2025 accuracy at peak.

<div class="et-card" id="table-3">
<div class="et-head">
<div class="et-eyebrow">Table 03 · Ablation Study</div>
<div class="et-title">Component ablations on AIME 2025</div>
<p class="et-sub">Peak AIME 2025 accuracy (%) under identical initialization and evaluation protocol (axis range 60–85).</p>
</div>
<div class="et-legend">
<span class="et-leg-item"><i class="et-sw et-fill-hero"></i>Full recipe (best)</span>
<span class="et-leg-item"><i class="et-sw et-fill-slate"></i>Recipe ablations</span>
<span class="et-leg-item"><i class="et-sw et-fill-blue"></i>GRPO variants / no group</span>
<span class="et-leg-item"><i class="et-sw et-fill-sand"></i>Baseline / extreme <i>k</i></span>
</div>
<div class="et-ab-row"><div class="et-ab-label"><strong>Full recipe</strong></div><div class="et-ab-track"><div class="et-fill et-fill-hero" style="width:84%;"></div></div><div class="et-ab-val">81<span class="et-delta">ref</span></div></div>
<div class="et-ab-row"><div class="et-ab-label">Full recipe without cleaned data<span class="et-ab-note">with raw 103k dataset</span></div><div class="et-ab-track"><div class="et-fill et-fill-slate" style="width:76%;"></div></div><div class="et-ab-val et-ab-val-sub">79<span class="et-delta">−2</span></div></div>
<div class="et-ab-row"><div class="et-ab-label">GRPO baseline in <a href="#1-diagnosing-the-grpo-baseline">§1</a> with cleaned data</div><div class="et-ab-track"><div class="et-fill et-fill-blue" style="width:72%;"></div></div><div class="et-ab-val et-ab-val-sub">78<span class="et-delta">−3</span></div></div>
<div class="et-ab-row"><div class="et-ab-label">Full recipe without dynamic sampling</div><div class="et-ab-track"><div class="et-fill et-fill-slate" style="width:68%;"></div></div><div class="et-ab-val et-ab-val-sub">77<span class="et-delta">−4</span></div></div>
<div class="et-ab-row"><div class="et-ab-label"><i>n</i> = 1 (no group)<span class="et-ab-note">see <a href="#7-the-n-1-case">§7</a></span></div><div class="et-ab-track"><div class="et-fill et-fill-blue" style="width:68%;"></div></div><div class="et-ab-val et-ab-val-sub">77<span class="et-delta">−4</span></div></div>
<div class="et-ab-row"><div class="et-ab-label">GRPO baseline in <a href="#1-diagnosing-the-grpo-baseline">§1</a> + overlong penalty<span class="et-ab-note">see <a href="#2-4-overlong-penalty">§2.4</a></span></div><div class="et-ab-track"><div class="et-fill et-fill-blue" style="width:68%;"></div></div><div class="et-ab-val et-ab-val-sub">77<span class="et-delta">−4</span></div></div>
<div class="et-ab-row"><div class="et-ab-label">GRPO baseline in <a href="#1-diagnosing-the-grpo-baseline">§1</a><span class="et-ab-note">without cleaned data</span></div><div class="et-ab-track"><div class="et-fill et-fill-sand" style="width:56%;"></div></div><div class="et-ab-val et-ab-val-sub">74<span class="et-delta">−7</span></div></div>
<div class="et-ab-sec"><span>Critic influence <i>k</i> sweep (0.035 / 0.3 / 0.5 / 0.7)</span><span>Same scale 60–85</span></div>
<div class="et-ab-row"><div class="et-ab-label"><i>k</i> = 0.035</div><div class="et-ab-track"><div class="et-fill et-fill-sand" style="width:36%;"></div></div><div class="et-ab-val et-ab-val-sub">69<span class="et-delta">−12</span></div></div>
<div class="et-ab-row"><div class="et-ab-label"><i>k</i> = 0.3</div><div class="et-ab-track"><div class="et-fill et-fill-slate" style="width:72%;"></div></div><div class="et-ab-val et-ab-val-sub">78<span class="et-delta">−3</span></div></div>
<div class="et-ab-row"><div class="et-ab-label"><strong><i>k</i> = 0.5 (default)</strong></div><div class="et-ab-track"><div class="et-fill et-fill-hero" style="width:84%;"></div></div><div class="et-ab-val">81<span class="et-delta">best</span></div></div>
<div class="et-ab-row"><div class="et-ab-label"><i>k</i> = 0.7</div><div class="et-ab-track"><div class="et-fill et-fill-slate" style="width:76%;"></div></div><div class="et-ab-val et-ab-val-sub">79<span class="et-delta">−2</span></div></div>
<div class="et-ab-axis"><div></div><div class="et-scale"><span>60</span><span>65</span><span>70</span><span>75</span><span>80</span><span>85</span></div><div></div></div>
</div>

First, critic-based credit assignment consistently improves performance under both data settings, with a larger gain on the raw dataset. Compared with GRPO, our method improves AIME 2025 accuracy from 74 to 79 on raw data (+5), and from 78 to 81 on cleaned data (+3). This suggests that finer-grained, trajectory-aware credit assignment is particularly beneficial when the training data contain more noise, while still providing clear gains when the supervision is cleaner and more reliable.

Second, data cleaning itself brings substantial improvements. GRPO improves from 74 to 78 after cleaning, while our method improves from 79 to 81. By removing incorrect labels, unverifiable examples, and low-quality or poorly matched training instances, data cleaning reduces noise and perturbations in the reward signal and provides more reliable supervision for RL.

Overall, the two components are complementary: data cleaning improves the quality of the supervision signal, while the critic improves how credit is assigned along long reasoning trajectories.

The bias–variance knob $$k$$ has a sharp bad end. At $$k = 0.035$$ the estimator leans almost entirely on the bootstrap — the critic's own predictions carry credit backward over most of the trajectory. The critic is not accurate enough for this: the run collapses to 69, with entropy dropping, repetition spiking, and evaluation falling off a cliff. A larger value ($$k = 0.7$$) makes the credit estimation too close to Monte-Carlo estimation, also leading to a performance drop.

$$n = 1$$ (no group) is a qualitatively different regime and is discussed separately in <strong><a href="#7-the-n-1-case">§7</a></strong>.

<h2 id="6-what-s-inside-the-critic"><strong>6 What’s Inside the Critic</strong></h2>

How well does the critic actually predict the final reward? Since it outputs a value at every token, we check two simple properties:

1. **At the start**, right after reading the prompt, its value should reflect how hard the problem is (the expected pass rate).
2. **As the response unfolds**, its value should sharpen into whether this specific rollout is heading toward a right or wrong answer.

A good critic therefore shifts its focus from the **problem** at the start to the **answer** by the end. Next, we measure both capabilities directly: first whether early values predict problem difficulty (<a href="#6-1-critic-estimates-difficulty-from-the-problem-alone">§6.1</a>), and then how well later values separate correct rollouts from incorrect ones (<a href="#6-2-critic-separates-correct-from-incorrect-rollouts">§6.2</a>).

<h3 id="6-1-critic-estimates-difficulty-from-the-problem-alone"><strong>6.1 Critic Estimates Difficulty from the Problem Alone</strong></h3>

For each rollout we average the critic's values over its first 20% of tokens, then average across the group's 8 rollouts, giving one scalar $$\bar v_q$$ per prompt. Across prompts, we correlate this early-value scalar with the empirical pass rate $$\hat p_q$$. We calculate

- <strong>Pearson</strong> — linear correlation between the values and the pass rates:

<div class="recipe-equation" markdown="1">

$$
\rho_{\mathrm{P}}=\frac{\mathrm{Cov}\big(\bar v_q,\,\hat p_q\big)}{\sigma_{\bar v}\,\sigma_{\hat p}}
$$

</div>

- <strong>Spearman</strong> — the same correlation computed on ranks, $$\rho_{\mathrm{S}}=\rho_{\mathrm{P}}\big(\mathrm{rank}(\bar v_q),\,\mathrm{rank}(\hat p_q)\big)$$: sensitive only to whether problems are ordered correctly, not to the scale of the values.

These numbers should be read against a statistical ceiling. Why is the ceiling not 1? In sketch: (1) a problem's true difficulty is never observed directly; an estimate of it only converges as the number of rollouts grows; (2) we would like to correlate the critic's value with the true difficulty, but all we can compute is its correlation with the <em>estimated</em> difficulty — the "difficulty" we have access to is itself a sampling-based estimate; (3) as a consequence, even an oracle predictor that knows the true difficulty in advance does not correlate perfectly with this estimated difficulty. The full derivation is folded below for interested readers.

<details class="recipe-details" markdown="1">
<summary>How the mathematical ceiling is computed</summary>

<strong>Notation.</strong> Let $$y_{qk}\in\{0,1\}$$ be the correctness label of the $$k$$-th rollout of problem $$q$$ (1 = correct), and $$p_q$$ the problem's true pass rate (the probability that the policy solves problem $$q$$). $$p_q$$ cannot be observed directly; it can only be estimated from the $$n=8$$ rollouts the training produced for that problem:

<div class="recipe-equation" markdown="1">

$$
\hat p_q = \frac{1}{n}\sum_{k=1}^{n} y_{qk},\qquad \hat p_q\in\{0,\tfrac18,\tfrac28,\dots,1\}.
$$

</div>

What we actually care about is the correlation between the critic's early value $$v_q$$ and the <strong>true difficulty</strong> $$p_q$$; what we can compute is only its correlation with the <strong>measured pass rate</strong> $$\hat p_q$$ — the "estimated difficulty" of the sketch above. That gap is what determines the ceiling derived below.

<strong>Step 1: decompose the variance of the target.</strong> Write $$\hat p_q = p_q + \epsilon_q$$, where $$\epsilon_q$$ is the sampling error of 8 draws, with mean 0 and independent of $$p_q$$. Since each rollout is a Bernoulli trial with success probability $$p_q$$, $$\mathrm{Var}(\epsilon_q\mid p_q)=p_q(1-p_q)/n$$. Taking the expectation over problems gives the variance decomposition of the measured pass rate:

<div class="recipe-equation" markdown="1">

$$
\mathrm{Var}(\hat p) = \underbrace{\mathrm{Var}(p)}_{\text{spread of true difficulty across problems}} + \underbrace{\frac{E[p(1-p)]}{n}}_{\text{noise from 8 draws}}.
$$

</div>

The left side is directly measurable: the variance of $$\hat p_q$$ over the 60 problems is $$\mathrm{Var}(\hat p)=0.0635$$. Separating the two terms on the right needs one more equation. Apply the law of total variance to a single rollout's 0/1 label:

<div class="recipe-equation" markdown="1">

$$
\mathrm{Var}(y) = \mathrm{Var}(p) + E[p(1-p)],
$$

</div>

where $$\mathrm{Var}(y)$$ is the variance of all 480 rollout labels, measured at 0.236 (batch pass rate $$\approx 0.617$$, binary variance $$0.617\times 0.383$$). Note that the two variances live at different levels: $$\mathrm{Var}(y)$$ is the variance of a <strong>single rollout</strong>, containing the spread across problems plus the luck within a problem; $$\mathrm{Var}(\hat p)$$ is the variance <strong>after averaging 8 rollouts per problem</strong>, where the luck part has been divided by $$n$$. Solving the two equations jointly ($$n=8$$):

<div class="recipe-equation" markdown="1">

$$
\mathrm{Var}(p)=\frac{n\,\mathrm{Var}(\hat p)-\mathrm{Var}(y)}{n-1}=\frac{8\times0.0635-0.236}{7}=0.039,\qquad E[p(1-p)]=0.236-0.039=0.197.
$$

</div>

So within the variance of the measured pass rate, true difficulty accounts for $$0.039$$ and sampling noise for $$0.197/8=0.025$$: <strong>about 40% of the prediction target is noise</strong>.

<strong>Step 2: how a noisy target attenuates correlation.</strong> For any predictor $$v$$, since $$\epsilon$$ is independent of both $$v$$ and $$p$$, the covariance is unaffected by the noise:

<div class="recipe-equation" markdown="1">

$$
\mathrm{cov}(v,\hat p)=\mathrm{cov}(v,\,p+\epsilon)=\mathrm{cov}(v,p).
$$

</div>

Substitute into the definition $$\mathrm{corr}(a,b)=\mathrm{cov}(a,b)/(\sigma_a\sigma_b)$$, rewrite the numerator as $$\mathrm{cov}(v,p)=\mathrm{corr}(v,p)\,\sigma_v\sigma_p$$, and the $$\sigma_v$$ cancels:

<div class="recipe-equation" markdown="1">

$$
\mathrm{corr}(v,\hat p)=\frac{\mathrm{cov}(v,p)}{\sigma_v\,\sigma_{\hat p}}=\frac{\mathrm{corr}(v,p)\,\sigma_v\,\sigma_p}{\sigma_v\,\sigma_{\hat p}}=\mathrm{corr}(v,p)\cdot\frac{\sigma_p}{\sigma_{\hat p}}=\mathrm{corr}(v,p)\cdot\sqrt{\rho},\qquad \rho\equiv\frac{\mathrm{Var}(p)}{\mathrm{Var}(\hat p)}.
$$

</div>

This is an identity that holds for <strong>every individual predictor</strong>: its correlation with the measured target equals its correlation with the true difficulty, times a constant $$\sqrt{\rho}$$ that depends only on the target and not on the predictor. $$\rho$$ is what measurement theory calls <strong>reliability</strong>: the fraction of the measured target's variance that is true signal.

<strong>Step 3: from identity to upper bound.</strong> The only predictor-dependent factor on the right-hand side is $$\mathrm{corr}(v,p)$$, and no correlation coefficient exceeds 1 in absolute value. Taking $$\mathrm{corr}(v,p)\le 1$$ gives a bound that holds for <strong>all</strong> predictors:

<div class="recipe-equation" markdown="1">

$$
\mathrm{corr}(v,\hat p)=\mathrm{corr}(v,p)\cdot\sqrt{\rho}\;\le\;1\cdot\sqrt{\rho}=\sqrt{\rho}.
$$

</div>

Equality is reached only when $$\mathrm{corr}(v,p)=1$$ (an oracle that predicts the true difficulty perfectly). So the "ceiling" is not 1 but $$\sqrt{\rho}$$: the noise built into the target lowers the perfect score. Plugging in the decomposition of Step 1, $$\rho=0.039/0.0635=0.61$$ and the ceiling is $$\sqrt{0.61}\approx0.78$$.

<strong>Step 4: an independent split-half estimate of reliability.</strong> The $$\rho$$ above relies on the variance decomposition. We cross-check it with a method that needs no decomposition and looks only at the data. For each problem, split its 8 rollouts at random into two halves ($$n'=4$$ each), giving two half pass rates $$\hat p^{(A)}_q$$ and $$\hat p^{(B)}_q$$. Both estimate the same $$p_q$$ and share the true variance $$\mathrm{Var}(p)$$, but their sampling errors come from different sets of 4 rollouts and are independent. Their correlation across the 60 problems is therefore exactly the <strong>reliability of a 4-sample estimate</strong>:

<div class="recipe-equation" markdown="1">

$$
r_4=\mathrm{corr}\big(\hat p^{(A)},\hat p^{(B)}\big)=\frac{\mathrm{cov}(\hat p^{(A)},\hat p^{(B)})}{\sigma_{\hat p^{(A)}}\sigma_{\hat p^{(B)}}}=\frac{\mathrm{Var}(p)}{\mathrm{Var}(p)+E[p(1-p)]/4}.
$$

</div>

Averaged over 2000 random splits, we measure $$r_4=0.453$$ (Pearson) and $$0.386$$ (Spearman). As a check, plugging in the numbers of Step 1 gives $$0.039/(0.039+0.197/4)=0.44$$, consistent with the measured 0.453.

<strong>Step 5: extrapolate from 4 samples to 8.</strong> $$r_4$$ is the reliability of a half-length estimate, while what we actually use is the 8-rollout $$\hat p$$, which is more stable and therefore more reliable. The Spearman–Brown formula gives the conversion. Let $$T=\mathrm{Var}(p)$$ and $$E$$ the error variance of each half, so $$r_4=T/(T+E)$$. The full-length estimate is the sum of the two halves (divided by 2, which does not affect correlation): its true variance is $$T+T+2T=4T$$ (the true parts of the two halves are identical, covariance $$T$$), and its error variance is $$E+E=2E$$ (independent errors, covariance 0), hence

<div class="recipe-equation" markdown="1">

$$
r_8=\frac{4T}{4T+2E}=\frac{2T}{2T+E}=\frac{2\,r_4}{1+r_4}=\frac{2\times0.453}{1+0.453}=0.623.
$$

</div>

This is the reliability of the 8-sample pass rate, consistent with the $$\rho=0.61$$ obtained from the decomposition in Step 1.

<strong>Step 6: the ceiling.</strong> Substituting the split-half reliability into the bound of Step 3 (we quote this route because it does not depend on the decomposition; Step 3's direct estimate, 0.78, agrees):

<div class="recipe-equation" markdown="1">

$$
\text{ceiling}=\sqrt{r_8}=\sqrt{0.623}\approx0.79\ \text{(Pearson)}.
$$

</div>

The same procedure in Spearman terms gives $$r_4=0.386$$, $$r_8=0.557$$, and a ceiling of $$\sqrt{0.557}\approx0.75$$. The two metrics have different ceilings, and each measured correlation is compared against its own ceiling.

<strong>Conclusion.</strong> Using only the critic's values over the first 20% of a response, the measured correlations are Spearman 0.52 and Pearson 0.46. Against their respective ceilings, that is $$0.52/0.75\approx70\%$$ and $$0.46/0.79\approx58\%$$ of the attainable signal — most of the difficulty information the target can carry. The same yardstick also points to the right way to sharpen the measurement: the ceiling is low because $$n=8$$ is small. With 32 rollouts per problem, the noise term $$E[p(1-p)]/n$$ shrinks to $$0.006$$, reliability rises to $$\approx0.87$$, and the ceiling to $$\approx0.93$$.

</details>

All diagnostics in this section are computed on a snapshot of one training step: we sample 60 prompts and take the group of 8 rollouts the training produced for each. The resulting ceilings are 0.79 for Pearson and 0.75 for Spearman. The critic, having read only the first 20% of a response, recovers most of what is attainable:

<div class="recipe-table" markdown="1">

| <strong>Correlation with pass rate</strong> | <strong>Critic's early value (first 20%)</strong> | <strong>Mathematical ceiling</strong> |
| ------------------------------------------- | ------------------------------------------------- | ------------------------------------- |
| Spearman                                    | +0.52                                             | +0.75                                 |
| Pearson                                     | +0.46                                             | +0.79                                 |

</div>

<h3 id="6-2-critic-separates-correct-from-incorrect-rollouts"><strong>6.2 Critic Separates Correct from Incorrect Rollouts</strong></h3>

Consider a single response. What needs characterizing is the per-rollout judgment: as the critic reads further into a response, does its estimate move toward that response's eventual outcome, separating it from sibling attempts at the same problem? We characterize this with three readings of the critic's values, <strong>each taken at a position fraction </strong>$$t$$<strong> of the response.</strong>

<strong>1. Within-group AUC</strong>. For a prompt $$q$$, let $$Pos(q)$$ and $$Neg(q)$$ be its correct and incorrect rollouts. At position fraction $$t\in[0,1]$$, read the critic's value at the corresponding token of each rollout,

<div class="recipe-equation" markdown="1">

$$
v_i^t = V_\phi\big(s_{i,\lceil t\cdot|y_i|\rceil}\big),
$$

</div>

and score how often the eventual successes are ranked above the failures:

<div class="recipe-equation" markdown="1">

$$
\mathrm{AUC}^t(q)=\frac{1}{|Pos(q)|\cdot|Neg(q)|}\sum_{i\in Pos(q)}\sum_{j\in Neg(q)}\mathbf{1}\big[v_i^t>v_j^t\big].
$$

</div>

The batch-level metric averages over the prompts of the batch, $$\mathcal{B}$$:

<div class="recipe-equation" markdown="1">

$$
\mathrm{AUC}^t=\frac{1}{|\mathcal{B}|}\sum_{q\in\mathcal{B}}\mathrm{AUC}^t(q).
$$

</div>

Every comparison stays inside one prompt's group, so difficulty — shared by all siblings — cancels out, and whatever discrimination remains is genuinely about the trajectories. A random critic scores $$0.5$$; an oracle scores $$1$$.

<strong>2. Explained variance</strong>. The value's job in the advantage (<a href="#2-1-critic-based-advantage-estimation">§2.1</a>) is to be subtracted as a baseline, so we also measure how much return variance that subtraction removes:

<div class="recipe-equation" markdown="1">

$$
\mathrm{EV}^t = 1-\frac{\mathrm{Var}\big(r_i - v_i^t\big)}{\mathrm{Var}\big(r_i\big)},
$$

</div>

over all rollouts of the batch. We compare this against the GRPO group-mean baseline (estimated by leave-one-out): the same formula with the leave-one-out group mean $$\bar r_{-i} = \frac{1}{n-1}\sum_{j\neq i} r_j$$ in place of $$v_i^t$$, excluding $$r_i$$ itself so the baseline does not use the target rollout's own reward.

<strong>3. Operational value: best-of-group and worst-of-group</strong>. We test the critic as a selector. <strong>Best-of-group</strong>: at position $$t$$, take from each group the rollout with the highest critic value, and average the final rewards of these picks across the batch. A perfect critic would always pick a correct rollout whenever the group contains one, so this number should approach 1. <strong>Worst-of-group</strong> is the mirror image: take the rollout with the lowest value from each group; a perfect critic's picks would approach 0. The reference for both is random selection, whose expected reward equals the pool's average pass rate. The further best-of-group rises above and worst-of-group falls below this line, the more useful the critic is as a judge.

We evaluate all three metrics on the same 60-prompt snapshot, binning each rollout's tokens into five equal segments (0–20%, 20–40%, …, 80–100%) and computing the statistics within each bin in <a href="#figure-10">Figure 10</a>.

<div class="recipe-figure l-page" id="figure-10" markdown="1">

{% include figure.liquid path="assets/img/2027-04-30-long-cot-with-a-critic/figure-10.png" class="img-fluid" alt="Three views of the critic's judgment as a function of position in the response" zoomable=true avoid_scaling=true %}

<div class="caption" markdown="1">

<strong>Figure 10.</strong> Three views of the critic's judgment as a function of position in the response. <strong>(a)</strong> <strong class="recipe-series-teal">Within-group AUC</strong> (filled, left axis) and <span class="recipe-series-magenta"><strong>difficulty correlation Pearson </strong>$$r$$</span> (open, right axis). AUC rises monotonically from <span class="recipe-series-teal">0.57 to 0.67</span>; Pearson $$r$$ declines from <span class="recipe-series-magenta">0.46 to 0.38</span>. <strong>(b)</strong> <strong class="recipe-series-teal">Explained variance of the critic</strong> (filled) versus the <span class="recipe-series-baseline">GRPO group-mean baseline (estimated by leave-one-out, dashed, 0.019)</span>. The critic matches the group mean over the first fifth and pulls away to <strong class="recipe-series-teal">3.7×</strong> by the end. <strong>(c)</strong> Accuracy of the rollout selected by highest (<strong class="recipe-series-teal">best-of-group</strong>) and lowest (<strong class="recipe-series-green">worst-of-group</strong>) critic value, against <span class="recipe-series-baseline">random selection (dashed, 61.7%)</span>. All metrics are computed on a 60-prompt snapshot. Each rollout is divided into five equal-length bins (0–20%, 20–40%, …, 80–100%); all statistics are computed per bin.

</div>
</div>

Three observations stand out.

<strong>The critic's role shifts as the response is generated.</strong> In panel (a), AUC rises while the difficulty correlation falls. Early on, the critic's values largely track problem difficulty — its Pearson $$r$$ with the pass rate is high at the start. As more tokens are generated, the values increasingly reflect the quality of this particular answer rather than the difficulty of the problem: the AUC climbs (the critic gets better at telling siblings apart) while the difficulty correlation drops (its values become less about "which problem is hard" and more about "which rollout is working").

<strong>The critic matches or outperforms the group mean at every stage.</strong> Panel (b) shows that over the first fifth of a response the critic's explained variance (0.018) nearly matches the GRPO group-mean baseline (estimated by leave-one-out, 0.019). From the second fifth onward it pulls steadily away: 1.8× at 20–40%, and 3.7× by the final fifth. We also note that the mathematical ceiling for any prompt-only (difficulty-only) baseline is 0.152 (an oracle that knows each problem's true pass rate $$p_q$$ still cannot predict which individual rollout will be correct before seeing the response). The critic's final-fifth EV of 0.069 reaches 45% of this prompt-only oracle reference, while continuing to climb as it reads further into the trajectory.

<strong>The critic can judge a response well before it is finished.</strong> Panel (c) shows the practical payoff. Even having seen only the first 20% of a response, the critic already separates better trajectories from worse ones based on the early direction of reasoning. This early-token discrimination is exactly the capability that makes a critic worth its cost in long-CoT training. By the final fifth the spread is wide: best-of-group reaches 78.3% and worst-of-group falls to 38.3%, a 40-point gap around the 61.7% baseline, indicating that by the end of a rollout the critic reliably distinguishes correct reasoning from incorrect.

<h2 id="7-the-n-1-case"><strong>7 The n = 1 Case</strong></h2>

We conduct an ablation to explore how the group structure benefits training (<a href="#figure-11">Figure 11</a>). With $$n = 1$$, there are no groups and no dynamic sampling: every prompt enters the batch. Training on the full 32k-problem dataset, the $$n = 1$$ run improves steadily through the first 250 steps, reaching 75, but then slides back. Without dynamic sampling to filter them out, too-easy and too-hard problems accumulate in each batch, diluting the gradient signal and leaving the critic with less informative, prompt-dominated targets (<a href="#2-2-keeping-the-group-structure">§2.2</a>).

A simple remedy is to replace online dynamic sampling with offline re-filtering. At step 304, we re-grade the dataset with the current checkpoint — removing problems it now solves consistently — and resume training on the filtered pool. Performance recovers immediately and climbs to 77 by step 474, narrowing the gap to the 81 achieved by the full $$n = 8$$ recipe.

<div class="recipe-figure l-page" id="figure-11" markdown="1">

<iframe class="recipe-interactive" src="{{ 'assets/html/2027-04-30-long-cot-with-a-critic/figure-11-interactive.html' | relative_url }}" title="Interactive Figure 11: AIME 2025 accuracy for the n = 1 regime" width="100%" height="560" loading="lazy" scrolling="no"></iframe>

<div class="caption" markdown="1">

<strong>Figure 11.</strong> AIME 2025 accuracy for the $$n = 1$$ regime. Training on the <span class="recipe-series-green">full pool (brown)</span> peaks at <span class="recipe-series-green">75%</span> and degrades; switching to an <span class="recipe-series-orange">offline-filtered pool at step 304 (blue)</span> recovers to <span class="recipe-series-orange">77%</span>. The <span class="recipe-series-blue">$$n = 8$$ recipe (red)</span> is shown for reference (<span class="recipe-series-blue">81% at step 334</span>).

</div>
</div>

The 4-point gap between $$n = 1$$ (77%) and $$n = 8$$ (81%) validates the effectiveness of coupling the critic with the group structure — dynamic sampling continuously keeps the training data in the policy's sweet spot, a service that is hard to replicate offline. At the same time, the fact that a simple one-shot re-filtering already recovers most of the loss shows that data-side strategies can go a long way toward compensating for the absence of groups. Whether more frequent or adaptive re-filtering can close the remaining gap is an open question worth exploring.

<h2 id="8-related-work"><strong>8 Related Work</strong></h2>

<strong>Long-CoT RL and Critic-Free Group-Based Recipes.</strong> To avoid training a separate critic as in PPO<d-cite key="ppo2017"></d-cite>, GRPO<d-cite key="deepseekmath2024"></d-cite> uses the group mean reward as a baseline to estimate response-level advantages, a recipe later scaled up in DeepSeek-R1<d-cite key="deepseekr12025"></d-cite>. Follow-up work refines this critic-free paradigm through clipping, loss, and stability improvements, including DAPO<d-cite key="dapo2026"></d-cite>, Dr. GRPO<d-cite key="drgrpo2025"></d-cite>, GSPO<d-cite key="gspo2025"></d-cite>, and IcePop<d-cite key="icepop2025"></d-cite>. DeepScaleR<d-cite key="deepscaler2025"></d-cite> scales long-CoT RL with multi-stage context schedules, whereas JustRL<d-cite key="justrl2025"></d-cite> shows that a simple single-stage GRPO recipe can match more complex pipelines. In our experiments with a 128k-token generation budget, however, the GRPO baseline exhibits length growth and late-stage degradation (<a href="#1-diagnosing-the-grpo-baseline">§1</a>); our recipe keeps dynamic sampling and overlong shaping from this line of work while reintroducing a learned critic (<a href="#2-extending-grpo-with-a-critic-model">§2</a>).

<strong>Critic-Based RL and Credit Assignment in Long-Horizon Reasoning.</strong> Actor–critic methods (PPO<d-cite key="ppo2017"></d-cite> with GAE<d-cite key="gae2016"></d-cite>) provide token-level credit assignment, but naive PPO often collapses under sparse long-CoT rewards due to value initialization bias and reward-signal decay over variable lengths. VC-PPO<d-cite key="vcppo2025"></d-cite> and VAPO<d-cite key="vapo2025"></d-cite> address these issues via value warmup and decoupled or length-adaptive GAE, while SAO<d-cite key="sao2026"></d-cite> pairs value-model designs with single-rollout asynchronous optimization for agentic RL. Building on value warmup and length-adaptive GAE, we examine how checkpoint-specific data calibration, critic training choices, and group-based diagnostics work together for small-model long-CoT RL at 128k context (<a href="#2-extending-grpo-with-a-critic-model">§2</a>–<a href="#7-the-n-1-case">§7</a>).

<strong>Data Curation and Difficulty Calibration in Math RL.</strong> Mathematical reasoning has become a standard testbed for long-CoT RL, offering a wide difficulty spectrum and automatic verification without learned reward models<d-cite key="deepseekr12025"></d-cite>, which has driven open-source datasets such as DAPO-Math<d-cite key="dapo2026"></d-cite>, DeepScaleR<d-cite key="deepscaler2025"></d-cite>, and DeepMath-103K<d-cite key="deepmath2026"></d-cite>. In practice, however, pooling these widely used datasets directly still leaves unverifiable formats, noisy labels, and difficulty mismatch against the target checkpoint (<a href="#1-diagnosing-the-grpo-baseline">§1</a>). We address this with a reproducible three-stage curation and pass-rate calibration pipeline (<a href="#3-fixing-the-data">§3</a>) that consistently improves RL performance (<a href="#5-2-ablation">§5.2</a>).

<h2 id="9-conclusion"><strong>9 Conclusion</strong></h2>

In this blog post, we presented a practical, end-to-end critic-based recipe that sustained performance gains in our small-model long-CoT RL experiments with a 128k-token generation budget. Our work highlights three core takeaways:

- <strong>A detailed guide to training and tuning a critic for small-model long-CoT RL.</strong> We specify the key design choices, hyperparameters, and failure modes: pairing the critic with group-structured dynamic sampling, setting the length-adaptive GAE trade-off $$k$$ and critic/policy learning rates, initializing the value-head bias to the empirical pass rate, deciding when warmup is complete via within-group AUC and explained variance, and keeping overlong penalties out of the critic's regression target (<a href="#2-extending-grpo-with-a-critic-model">§2</a>–<a href="#5-results-and-ablations">§5</a>).
- <strong>A concrete recipe for data calibration.</strong> We lay out a three-stage pipeline that filters for automatically verifiable formats, audits solvability and label consensus with independent LLMs, and recalibrates difficulty to the target checkpoint via empirical pass-rate screening. This trims a raw 103k open-source pool to 32k reliable problems, cuts wasted rollouts, and delivers consistent gains for both GRPO and our recipe (<a href="#3-fixing-the-data">§3</a>, <a href="#5-2-ablation">§5.2</a>).
- <strong>Keeping the group structure for stable training and critic diagnostics.</strong> In our experiments, retaining grouped rollouts ($$n = 8$$) improved performance over the single-rollout setting ($$n = 1$$) even after offline re-filtering (<a href="#7-the-n-1-case">§7</a>). Dynamic sampling keeps mixed-outcome groups, providing supervision for distinguishing trajectories on the same prompt (<a href="#2-2-keeping-the-group-structure">§2.2</a>). The same sibling rollouts also support our group-based diagnostic suite (difficulty correlation against statistical ceilings, within-group AUC, explained variance, and best-/worst-of-group selection) to directly audit whether the critic is working (<a href="#6-what-s-inside-the-critic">§6</a>).

The broader MiniCPM5-2B results (<a href="#figure-1">Figure 1</a>, right) further show substantial gains across mathematical reasoning, coding, science, long-context reasoning, and instruction-following benchmarks after applying this recipe to [MiniCPM5-2B-SFT](https://huggingface.co/openbmb/MiniCPM5-2B-SFT).
