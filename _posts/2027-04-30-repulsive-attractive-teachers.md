---
layout: distill
title: "On Repulsive and Attractive Teachers: Separating correctness from behavior in self-distillation"
description: We study how attractive and repulsive self-distillation signals affect language-model behavior. Attraction toward a solution-conditioned teacher can suppress exploration, while one-sided repulsion can push hybrid models out of their configured non-thinking mode without outperforming the same model in thinking mode, and eventually destabilizes training. A contrastive objective that balances attraction toward a correct-solution teacher with repulsion from an incorrect-solution teacher largely cancels shared behavioral shifts and improves non-thinking, instruct-only, and already-thinking models.
date: 2027-04-30
future: true
htmlwidgets: true
related_posts: false

authors:
  - name: Anonymous

bibliography: 2027-04-30-repulsive-attractive-teachers.bib

toc:
  - name: Overview
    subsections:
      - name: What we find
  - name: How self-distillation works
  - name: Attractive distillation can lead to overconfidence
  - name: Moving away from the teacher
  - name: Contrastive self-distillation
    subsections:
      - name: Attraction and repulsion in one objective
      - name: Self-distillation with a contrastive view
  - name: Waking a dormant reasoning prior (Math)
  - name: Improving an instruct-only model (Math)
  - name: Improving an already-thinking model (Reasoning Gym)
  - name: Conclusion and outlook
  - name: Appendix
    subsections:
      - name: Repulsion from a correct-solution teacher on an instruct-only model
      - name: Pooling advantages
      - name: Positive source and thinking context
      - name: Experimental setup
  - name: Self-Distillation Wordle

_styles: >
  mjx-container[jax="CHTML"][display="true"] {
    overflow-y: hidden;
  }
  d-article a[href^="#contrastive-objective-"] {
    cursor: pointer;
    text-decoration: none;
    border-bottom: none;
    transition: opacity 120ms ease;
  }
  d-article a[href="#contrastive-objective-negative"] {
    color: #E47B71 !important;
  }
  d-article a[href="#contrastive-objective-balanced"] {
    color: #65B5A6 !important;
  }
  d-article a[href="#contrastive-objective-positive"] {
    color: #A7C66B !important;
  }
  d-article a[href^="#contrastive-objective-"]:hover {
    opacity: 0.72;
  }
  d-article a[href^="#contrastive-objective-"]:focus-visible {
    outline: 2px solid #1e5f98;
    outline-offset: 2px;
  }
  d-article .plot-narrative-method,
  d-article .plot-narrative-explanation,
  d-article .plot-narrative-reference-value {
    color: var(--narrative-color);
  }
  d-article .plot-narrative-method,
  d-article .plot-narrative-value,
  d-article .plot-narrative-phase,
  d-article .plot-narrative-explanation,
  d-article .plot-narrative-observation {
    cursor: pointer;
  }
  d-article .plot-narrative-value,
  d-article .plot-narrative-phase,
  d-article .plot-narrative-observation {
    color: inherit;
    text-decoration: underline dotted currentColor;
    text-decoration-thickness: 1px;
    text-underline-offset: 0.15em;
  }
  d-article .plot-narrative-explanation {
    text-decoration: underline dotted var(--narrative-color);
    text-decoration-thickness: 1px;
    text-underline-offset: 0.15em;
  }
  d-article a.plot-narrative-explanation,
  d-article a.plot-narrative-observation {
    border-bottom: none;
  }
  d-article a.plot-narrative-explanation {
    color: var(--narrative-color) !important;
  }
  d-article a.plot-narrative-observation {
    color: inherit !important;
  }
  d-article a[href^="#contrastive-objective-"] *,
  d-article a.plot-narrative-explanation *,
  d-article a.plot-narrative-observation * {
    color: inherit;
  }
  d-article .plot-narrative-method:focus-visible,
  d-article .plot-narrative-value:focus-visible,
  d-article .plot-narrative-phase:focus-visible,
  d-article .plot-narrative-explanation:focus-visible,
  d-article .plot-narrative-observation:focus-visible {
    outline: 2px solid #1e5f98;
    outline-offset: 2px;
  }
  d-article .caption,
  d-article .caption p {
    text-align: left;
    line-height: 1.5;
  }
  d-article blockquote {
    margin: 0.95rem 0 1.1rem;
    padding: 0.8rem 0.95rem;
    border-left: none !important;
    border-radius: 8px;
    background: color-mix(in srgb, var(--global-text-color) 4%, transparent);
    color: var(--global-text-color);
    font-size: inherit;
    font-style: normal;
  }
  d-article blockquote p {
    margin: 0;
    font-size: inherit;
    font-style: normal;
  }
  d-article h2 .heading-tag {
    display: inline-block;
    margin-left: 0.4em;
    padding: 0.12em 0.42em;
    border-radius: 5px;
    border: 1px solid color-mix(in srgb, var(--global-text-color) 10%, transparent);
    background: color-mix(in srgb, var(--global-text-color) 6%, transparent);
    color: var(--global-text-color-light);
    font-family: Inconsolata, "Courier New", Courier, monospace;
    font-size: 1rem;
    font-weight: 400;
    line-height: 1.2;
    vertical-align: middle;
  }
  html[data-theme="dark"] d-article h2 .heading-tag {
    color: #a3a3a3;
  }
  html[data-theme="dark"] d-article [style*="--narrative-color: #727272"] {
    --narrative-color: #a3a3a3 !important;
  }
---
<div id="plot-core-story-opener">
  <iframe src="{{ 'assets/html/2027-04-30-repulsive-attractive-teachers/core-story-opener.html' | relative_url }}" title="The fixed student answer “2 plus 2 equals 5” between correct- and incorrect-solution teacher rows that both prefer “Final answer” over “Let me think”; attraction follows the correct teacher while repulsion moves away from the incorrect-solution teacher, so contrastive training cancels their shared behavioral preference and retains the correction from 5 to 4" frameborder="0" scrolling="no" width="100%" style="aspect-ratio: 660 / 294;"></iframe>
</div>
<div class="caption" markdown="1">
*The student generates the answer “2 + 2 = 5”, which is then rescored token by token by two teachers: one conditioned on the correct solution (top row) and one conditioned on an incorrect solution (bottom row). Because both teachers have a solution in their context, they become confident and concise, and prefer phrases such as “Final answer” over reasoning tokens like “Let me think”. The correct-solution teacher additionally carries a correctness signal, which penalizes the final 5 and turns it into a 4. **Attractive self-distillation** moves the student toward the correct-solution teacher and therefore inherits both of its signals at once: correctness improves, but exploration is suppressed and responses get shorter. **Repulsive self-distillation** moves the student away from the incorrect-solution teacher, which reverses its signal and therefore does the opposite: reasoning tokens like “Let me think” are now rewarded, therefore responses get longer and longer until they hit the response cap and training collapses. **Contrastive self-distillation** does both at once, so the shared behavioral shifts largely cancel while the correction from 5 to 4 remains, leaving a signal dominated by correctness.*
</div>

## Overview

If you followed LLM post-training this year, one technique kept showing up: *on-policy distillation* (OPD).

The central promise of OPD is to transfer knowledge and capabilities from a teacher model to a student via the dense, token-level supervision of conventional knowledge distillation.
Instead of imitating expert-level teacher responses (responses the student is unlikely to come up with on its own), the student first generates its own answer. The teacher then rescores this answer token by token, providing a dense training signal along trajectories the student actually follows, including errors the student is likely to make.<d-cite key="lu2025onpolicy"></d-cite>

Self-distillation<d-footnote markdown="span">SDPO ([Hübotter et al., 2026](https://arxiv.org/abs/2601.20802)), SDFT ([Shenfeld et al., 2026](https://arxiv.org/abs/2601.19897)), and OPSD ([Zhao et al., 2026](https://arxiv.org/abs/2601.18734)) independently introduced closely related approaches to on-policy self-distillation around the same time.</d-footnote> takes this idea one step further by using the same model as both student and teacher. Rather than relying on a stronger external teacher, it creates a better-informed teacher distribution by conditioning the same model on privileged information (PI), such as feedback or successful attempts. This distribution is then distilled into the student by scoring the student’s rollouts token by token.

This dense, token-level signal makes on-policy distillation and self-distillation an efficient alternative to RLVR methods such as GRPO,<d-cite key="shao2024deepseekmath"></d-cite> which are bottlenecked by the low information density of scalar rewards. It has therefore become an attractive ingredient in modern post-training recipes. For instance, Cursor uses an SDPO-style objective for targeted textual feedback in Composer 2.5.<d-cite key="cursor2026composer"></d-cite> Recent work also uses self-distillation to learn alignment and personalization from raw user interactions,<d-cite key="kleinebuening2026aligning"></d-cite> while related feedback-conditioned distillation enables online agent adaptation from user replies, tool outputs, and environment state changes.<d-cite key="wang2026openclaw"></d-cite>

However, conditioning a model on privileged information can also lead to unintended behavioral shifts.<d-footnote markdown="span">By behavioral shift we mean a change in response style that isn't directly relevant to performance, such as increased confidence, verbosity or sycophancy.</d-footnote> When the privileged context reveals a complete solution, the resulting teacher can suppress verbalized uncertainty, checking, and exploration, which may lead to overconfidence and a preference for concise responses.<d-cite key="kim2026degrade"></d-cite> How strongly the teacher’s behavior shifts depends on the privileged information it receives.<d-cite key="harne2026privileged"></d-cite> SDPO<d-cite key="hubotter2026sdpo"></d-cite> in its original form remains well suited to settings such as coding feedback, which pinpoints local errors without revealing the full solution. Yet, when the teacher sees a correct solution (e.g., from an expert or from the batch's rollouts), the behavioral shift to concise and confident responses can be very pronounced.

To prevent this suppression of exploration, AntiSD<d-cite key="shen2026antisd"></d-cite> and Rebellious Student<d-cite key="kim2026rebellious"></d-cite> *reverse* the sign of the distillation signal from a teacher conditioned on a correct solution, that is, they *ascend* the KL divergence. Flipping the sign of the objective is surprisingly effective in settings where SDPO's conciseness is harmful to performance. Yet these approaches rely on an additional verification signal through a GRPO loss to reinforce only those explorations that succeeded, and require additional mechanisms that stabilize training.

We study what this sign-reversed distillation signal actually does, by isolating it from GRPO.<d-footnote markdown="span">In the initial experiment ([Figure 4](#plot-antisd-diagnostic)), the repulsive signal moves away from a teacher conditioned on a correct answer, matching AntiSD and Rebellious Student. In all subsequent experiments, **Repulsive** moves away from a teacher conditioned on an incorrect answer.</d-footnote>
We find that repulsion induces a strong behavioral shift, regardless of whether the teacher is conditioned on a correct or an incorrect answer. In hybrid models,<d-footnote markdown="span">By *hybrid models*, we mean models that can operate in either thinking or non-thinking mode.</d-footnote> it pushes the model toward its latent, pre-existing thinking mode. In models without an explicit thinking mode, repulsion does not improve performance and instead mainly inflates response length until [truncation causes collapse](#repulsion-from-a-correct-solution-teacher-on-an-instruct-only-model) (Fig. 10).

Based on these insights, we study the combined signal of attraction and repulsion in a broader *contrastive* framework: balancing attraction toward a teacher conditioned on a correct solution against repulsion from a teacher conditioned on an incorrect one largely cancels the two unintended behavioral shifts, leaving the learning signal largely dominated by correctness, as shown schematically in [Figure 1](#plot-contrastive-hero).

<div id="plot-contrastive-hero">
  <iframe src="{{ 'assets/html/2027-04-30-repulsive-attractive-teachers/contrastive-hero.html' | relative_url }}" title="Attraction toward a correct-solution teacher and repulsion from an incorrect-solution teacher, with their shared preference for concise and confident responses cancelling" frameborder="0" scrolling="no" width="100%" style="aspect-ratio: 660 / 631;"></iframe>
</div>
<div class="caption" markdown="1">
***Figure 1: Contrastive self-distillation cancels opposing behavioral shifts.*** A teacher conditioned on a solution favors concise and confident responses, so distilling it induces a behavioral shift in the student $$\small({\color{#A7C66B}\pmb{\rightarrow} })$$. Repulsion from a solution-conditioned teacher induces the opposite behavioral shift $$\small({\color{#E47B71}\pmb{\leftarrow} })$$ and leads to increased verbalized uncertainty. These behavioral shifts are largely independent of correctness. A contrastive objective $$\small({\color{#65B5A6}\pmb{\uparrow} })$$ balances the two opposing behavioral shifts, leaving the learning signal largely dominated by correctness. The fan of uncertainty around repulsion from a negative teacher illustrates that there are many more ways to be wrong than right.
</div>

### What we find

- **One-sided repulsion primarily shifts behavior.** Repulsion from either a [correct-solution teacher](#plot-antisd-diagnostic) (Fig. 4) or an [incorrect-solution teacher](#plot-math-main) (Fig. 7) drives uncontrolled response growth and becomes unstable without GRPO or additional stabilization.
- **The apparent recovery is an unintended mode switch.** Starting from non-thinking mode, repulsion pushes the hybrid model into its [pre-existing thinking mode](#plot-math-main) (Fig. 7) but does not outperform the [thinking-mode baseline](#plot-math-main); when [thinking is already active](#plot-anagrams-main) (Fig. 9), it mainly causes response length explosion and collapse.
- **Contrastive self-distillation is stable without GRPO.** Attraction toward a correct-solution teacher and repulsion from an incorrect-solution teacher largely cancel their opposing behavioral shifts across [non-thinking](#plot-math-main) (Fig. 7), [Instruct-only](#plot-math-instruct-main) (Fig. 8), and [already-thinking](#plot-anagrams-main) (Fig. 9) models.

## How self-distillation works

Self-distillation starts with the student attempting a task using only the information available at inference time. Given a prompt $$x$$, the student generates a response $$y \sim \pi_\theta(\cdot\mid x)$$. This response is then evaluated in the task's environment, which may provide detailed and informative feedback $${\color{#A7C66B}\boldsymbol{c} }$$, for example, error messages and failing unit tests in coding tasks. The privileged context can equally be a reference solution or a successful attempt.

The same model is then reused as a self-teacher by conditioning it on this privileged context $${\color{#A7C66B}\boldsymbol{c} }$$. Keeping the student’s response $$y$$ fixed, we then rescore the student’s response under the self-teacher, evaluating its next-token distribution at each position along the same trajectory.<d-footnote markdown="span">Note that we do *not* generate a new response from the self-teacher. We only compute the log-probability that the self-teacher assigns to each token of the fixed response generated by the student.</d-footnote> We train the student by minimizing the reverse KL divergence between its next-token distribution and that of the self-teacher:

$$
\mathcal{L}_{\text{SD} }(\theta; {\color{#A7C66B}\boldsymbol{c} }) = \mathbb E_{y \sim \pi_\theta(\cdot|x)} \left[ \sum_{t=1}^{|y|} D_{\text{KL} }\large(\underbrace{\pi_\theta(\cdot|x, y_{\lt t})}_{\text{student} } \,\|\, \underbrace{\pi_{\bar\theta}(\cdot|x, {\color{#A7C66B}\boldsymbol{c} }, y_{\lt t})}_{ {\color{#A7C66B}\text{self-teacher} } }\large) \right]
$$

where $$\pi_\theta(\cdot\vert x, y_{\lt t})$$ is the student's next-token distribution given the prompt and previous tokens, and $$\pi_{\bar\theta}(\cdot\vert x, {\color{#A7C66B}\boldsymbol{c} }, y_{\lt t})$$ is the teacher's distribution when additionally conditioned on the context $${\color{#A7C66B}\boldsymbol{c} }$$. Here $$\bar\theta$$ denotes the teacher parameters, which are treated as fixed during the student update, as are the sampled prefixes and the teacher predictions. For brevity, we write the student and teacher distributions at position $$t$$ as

$$
p_S^t=\pi_\theta(\cdot\mid x,y_{\lt t}),
\qquad
{\color{#A7C66B}\boldsymbol{p_c^t} }=\pi_{\bar\theta}(\cdot\mid x,{\color{#A7C66B}\boldsymbol{c} },y_{\lt t}).
$$

This objective has two equivalent perspectives: it moves the student's distribution toward the teacher through on-policy distillation, or, from an on-policy RL perspective, uses the following teacher-to-student log-probability ratio as a token-level advantage:

$$
A_t^{\mathrm{SDPO} }({\color{#A7C66B}\boldsymbol{c} })
:= \log \frac{ {\color{#A7C66B}\boldsymbol{p_c^t} }(y_t)}{p_S^t(y_t)}
= \log {\color{#A7C66B}\boldsymbol{p_c^t} }(y_t) - \log p_S^t(y_t).
$$

Intuitively, this loss provides a learning signal for every token: tokens that are more likely under the context-conditioned self-teacher than under the student, $${\color{#A7C66B}\boldsymbol{p_c^t} }(y_t) > p_S^t(y_t)$$, receive a positive advantage and are reinforced, while tokens that are less likely are suppressed. The same update can therefore be read either as moving the student toward the teacher or as nudging the policy to increase its expected token-level reward $$A_t^{\mathrm{SDPO} }$$. See SDPO<d-cite key="hubotter2026sdpo"></d-cite> for the full derivations and further details. For exposition, we write all objectives in this post with the reverse KL divergence. In all experiments, we instead use the sampled-token generalized JSD variant with $$\alpha=0.5$$, following the divergence choice in on-policy distillation<d-cite key="lu2025onpolicy"></d-cite> and SDPO.<d-cite key="hubotter2026sdpo"></d-cite>

## Attractive distillation can lead to overconfidence

Conditioning the teacher on privileged information changes not only what the teacher knows, but also what behavior it prefers. When conditioned on a complete solution, the teacher can become more confident and concise, assigning less probability to uncertainty, checking, and alternative approaches.<d-cite key="kim2026degrade"></d-cite> Distillation transfers this behavior to the student. The resulting shorter responses can benefit knowledge-based tasks, but may harm reasoning tasks where exploration and self-correction are useful.

We can see this directly in the token-level signal. Scoring **Qwen3-4B**<d-cite key="yang2025qwen3"></d-cite> rollouts on DeepMath<d-cite key="he2026deepmath"></d-cite> against the *expert demonstration*, the attractive distillation advantage is most negative exactly on the tokens that verbalize uncertainty or trigger a check.

<div id="plot-sdpo-uncertainty">
  <iframe src="{{ 'assets/html/2027-04-30-repulsive-attractive-teachers/sdpo-uncertainty.html' | relative_url }}" title="SDPO suppresses uncertainty verbalization" frameborder="0" scrolling="no" width="100%" style="aspect-ratio: 660 / 105;"></iframe>
</div>
<div class="caption" markdown="1">
***Figure 2:*** Token-level advantages under solution-conditioned self-distillation. The solution-conditioned teacher assigns negative advantage to exploratory tokens such as “wait,” directly suppressing exploratory reasoning behavior.
</div>

## Moving away from the teacher

AntiSD<d-cite key="shen2026antisd"></d-cite> and Rebellious Student<d-cite key="kim2026rebellious"></d-cite> counteract the suppressive effect by reversing the sign of the teacher signal: tokens that are unlikely under the privileged teacher receive positive advantages.

At first glance, this seems unintuitive: instead of learning from a correct, better-informed teacher, the student is explicitly repelled away from it.
Neither method relies on this repulsion alone. In both cases, a verified sequence-level reward grounds the deviations encouraged by the sign-reversed teacher signal.<d-footnote markdown="span">AntiSD adds the sign-reversed distillation signal to a sequence-level GRPO advantage. Rebellious Student uses the distillation signal to reweight GRPO on verified correct rollouts.</d-footnote>

Both papers motivate their approaches as a form of behavioral steering: reversing the sign of the signal from a teacher conditioned on a correct solution assigns positive advantages to uncertainty verbalization, checking, and alternative branches, which ultimately encourages exploration. GRPO then reinforces the explored solutions that led to success.<d-cite key="shen2026antisd,kim2026rebellious"></d-cite>

The effect is easiest to see on the sentence from [Figure 2](#plot-sdpo-uncertainty). Reversing the sign of the objective flips the token-level advantages, reinforcing the same uncertainty and self-correction tokens that attractive distillation suppresses.

<div id="plot-antisd-uncertainty">
  <iframe src="{{ 'assets/html/2027-04-30-repulsive-attractive-teachers/antisd-uncertainty.html' | relative_url }}" title="Reversing the sign of the teacher signal promotes the same reasoning tokens" frameborder="0" scrolling="no" width="100%" style="aspect-ratio: 660 / 130;"></iframe>
</div>
<div class="caption" markdown="1">
***Figure 3:*** The same tokens as [Figure 2](#plot-sdpo-uncertainty) under the sign-reversed objective. Because AntiSD negates the token-level distillation term, each advantage is the mirror of the original self-distillation signal (see above).
</div>

To understand the behavioral shift induced by the sign-reversed objective, we isolate its distillation signal and we remove both the GRPO component and the additional stabilizing mechanisms (i.e., entropy-triggered gate<d-footnote markdown="span">When the privileged teacher's median token entropy falls below a calibrated threshold, it disables the distillation term and falls back entirely on GRPO until the entropy recovers ([Shen et al., 2026](https://arxiv.org/abs/2605.11609)).</d-footnote>). We investigate the training dynamics of this distillation signal,<d-footnote markdown="span">Repulsion from a teacher that is conditioned on a *positive* solution</d-footnote> which we refer to as **Repulsive**.<d-footnote markdown="span">We train Qwen3-4B in non-thinking mode on a hard subset of DeepMath, and evaluate across six olympiad-level math benchmarks.</d-footnote>

<div id="plot-antisd-diagnostic">
  <iframe src="{{ 'assets/html/2027-04-30-repulsive-attractive-teachers/antisd-diagnostic.html' | relative_url }}" title="Repulsive causes an unintended switch into thinking mode, then collapses" frameborder="0" scrolling="no" width="100%" style="aspect-ratio: 660 / 549;"></iframe>
</div>
<div class="caption" markdown="1">
***Figure 4:*** Training and evaluation dynamics of Repulsive with a teacher conditioned on a correct solution, starting from **Qwen3-4B**'s non-thinking mode. The model switches into thinking mode without exceeding the thinking-mode baseline before response growth causes collapse.
</div>

We observe that the run passes through three phases:

- As the [*model is pushed away from a correct but overly confident policy*](#plot-antisd-diagnostic), [*training accuracy initially falls*](#plot-antisd-diagnostic).
- At a [*sudden increase in accuracy*](#plot-antisd-diagnostic), the [*model seems to enter the thinking regime*](#plot-antisd-diagnostic), [*responses lengthen*](#plot-antisd-diagnostic), and [*it even uses think-tags*](#plot-antisd-diagnostic).
- As [*response truncation takes over*](#plot-antisd-diagnostic), [*responses reach the 28k-token budget*](#plot-antisd-diagnostic) and [*training and evaluation scores collapse*](#plot-antisd-diagnostic).

We can see this unintended mode switch directly in the rollouts. Because the model is initialized in non-thinking mode, Qwen3-4B's chat template pre-fills an empty `<think></think>` and the model answers directly. Yet midway through training, the model begins generating a reasoning trace and emits another closing `</think>` before answering, indicating that it no longer preserves the configured non-thinking behavior.

<div id="plot-reactivated-thinking">
  <iframe src="{{ 'assets/html/2027-04-30-repulsive-attractive-teachers/reactivated-thinking.html' | relative_url }}" title="Repulsive causes the model to leave its configured non-thinking mode" frameborder="0" scrolling="no" width="100%" style="aspect-ratio: 660 / 757;"></iframe>
</div>
<div class="caption" markdown="1">
***Figure 5:*** Non-thinking mode pre-fills an empty `<think>` block. During repulsive training, the model begins generating a reasoning trace and emits a second `</think>`, contrary to its configured non-thinking behavior. The response is incorrect at step 0, correct at step 20, and truncated at step 30. Each rollout is abridged, with ellipses marking omitted passages.
</div>

This mode-switch-and-collapse pattern raises two questions. Does sign-reversed distillation teach a new capability, or does it primarily change the model's operating mode? More broadly, can we learn from privileged information through self-distillation without inheriting the strong behavioral shifts induced by attractive and repulsive teachers?
The second question naturally leads to a contrastive framing.

## Contrastive self-distillation

We have argued in the previous sections that minimizing the reverse KL to a policy conditioned on a correct solution, $$\pi_\theta(\cdot\mid x,{\color{#A7C66B}\boldsymbol{c_+} },y_{\lt t})$$, can teach the model new information and capabilities. At the same time, it elicits more direct, overconfident answers, which can reduce reasoning performance.

We also observed that ascending the same objective increases exploration, but at the cost of pushing the student away from a correct solution. If Repulsive functions mainly as behavioral guidance, it makes sense to instead condition the teacher on an incorrect solution, $${\color{#E47B71}\boldsymbol{c_-} }$$.

This suggests a simple construction: create two conditional policies, one conditioned on a correct solution, $${\color{#A7C66B}\boldsymbol{c_+} }$$, and one on an incorrect solution, $${\color{#E47B71}\boldsymbol{c_-} }$$. When both are conditioned on behaviorally similar content, subtracting the second teacher from the first should cancel the behavioral shift they share while preserving the signal associated with correctness.
Combining these two conditional policies yields a contrastive self-distillation signal, as explored in RLCSD<d-cite key="pan2026rlcsd"></d-cite> and CEPO<d-cite key="heakl2026cepo"></d-cite>. Both of these methods use pairs of oppositely conditioned teachers to modulate GRPO advantages, which stabilizes training but dilutes the dense token-level teacher signal with sparse verified rewards. We instead study the contrastive signal on its own.
Below, we express this signal in terms of SDPO advantages.

### Attraction and repulsion in one objective

Let $${\color{#A7C66B}\boldsymbol{c_+} }$$ and $${\color{#E47B71}\boldsymbol{c_-} }$$ denote positive and negative privileged contexts. Conditioning on those gives two self-teachers:

$$
p_S^t=\pi_\theta(\cdot\mid x,y_{\lt t}),
\qquad
{\color{#A7C66B}\boldsymbol{p_+^t} }=\pi_{\bar\theta}(\cdot\mid x,{\color{#A7C66B}\boldsymbol{c_+} },y_{\lt t}),
\qquad
{\color{#E47B71}\boldsymbol{p_-^t} }=\pi_{\bar\theta}(\cdot\mid x,{\color{#E47B71}\boldsymbol{c_-} },y_{\lt t}).
$$

Here $$p_S^t$$ denotes the student's distribution, and $${\color{#A7C66B}\boldsymbol{p_+^t} }$$ and $${\color{#E47B71}\boldsymbol{p_-^t} }$$ denote the distributions of the positive and negative self-teachers, respectively.

Contrastive self-distillation extends SDPO (attraction toward a positive teacher) by adding a term that pushes the model away from a negative teacher:<d-footnote markdown="span">In practice, both teacher inputs can be [batched in a single vLLM call](https://docs.vllm.ai/en/latest/api/vllm/entrypoints/llm/), keeping the added wall-clock overhead modest.</d-footnote>

$$
\mathcal L_{\lambda}(\theta)
=\lambda D_{\mathrm{KL} }(p_S^t\|{\color{#A7C66B}\boldsymbol{p_+^t} })
-(1-\lambda) D_{\mathrm{KL} }(p_S^t\|{\color{#E47B71}\boldsymbol{p_-^t} }).
$$

The same objective can be written as a token-level policy-gradient signal. For a teacher conditioned on context $$c$$, the SDPO advantage is

$$
A_t^{\mathrm{SDPO} }(c)
=\log p_c^t(y_t)-\log p_S^t(y_t).
$$

Positive values reinforce tokens that become more likely under the context-conditioned teacher. In our notation, the corresponding token-level contrastive signal is the difference between two SDPO advantages:

$$
A_t^{\mathrm{ctr} }
=\lambda A_t^{\mathrm{SDPO} }({\color{#A7C66B}\boldsymbol{c_+} })
-(1-\lambda) A_t^{\mathrm{SDPO} }({\color{#E47B71}\boldsymbol{c_-} }).
$$

For the balanced objective, $$\lambda=\tfrac12$$, the shared student term cancels:

$$
A_t^{\mathrm{ctr} }
=\frac12\left[
A_t^{\mathrm{SDPO} }({\color{#A7C66B}\boldsymbol{c_+} })
-A_t^{\mathrm{SDPO} }({\color{#E47B71}\boldsymbol{c_-} })
\right]
=\frac12\log
\frac{ {\color{#A7C66B}\boldsymbol{p_+^t}(y_t)} }
{ {\color{#E47B71}\boldsymbol{p_-^t}(y_t)} }.
$$

When this ratio is greater than one, $$y_t$$ is more likely under the positive teacher than under the negative teacher, so the token receives a positive advantage and is reinforced. When it is less than one, the token $$y_t$$ is suppressed.

The contrastive signal is the difference between the two SDPO signals and therefore reflects how the teacher's token probabilities change when conditioned on the positive rather than the negative context.

### Self-distillation with a contrastive view

Many self-distillation variants can be expressed within the same framework by varying the mixing coefficient. We focus on three objectives:

- [**Attractive**](#contrastive-objective-positive)<d-footnote markdown="span">SDPO uses either environment feedback or the model's own correct rollout as $${\color{#A7C66B}\boldsymbol{c_+} }$$ ([Hübotter et al., 2026](https://arxiv.org/abs/2601.20802)).</d-footnote> ($$\lambda=1$$): a correct solution as $${\color{#A7C66B}\boldsymbol{c_+} }$$
- [**Repulsive**](#contrastive-objective-negative)<d-footnote markdown="span">Here, the self-teacher is conditioned on a *wrong answer*. This differs from AntiSD, which repels the student from a self-teacher conditioned on a correct answer ([Shen et al., 2026](https://arxiv.org/abs/2605.11609)).</d-footnote> ($$\lambda=0$$): the model's own incorrect rollout as $${\color{#E47B71}\boldsymbol{c_-} }$$
- [**Contrastive**](#contrastive-objective-balanced) ($$\lambda=\tfrac12$$): a correct solution as $${\color{#A7C66B}\boldsymbol{c_+} }$$ and the model's own incorrect rollout as $${\color{#E47B71}\boldsymbol{c_-} }$$

The correct solution can be either an expert solution or the model's own verified rollout. [Figure 6](#plot-contrastive-tokens) visualizes the effect of all three objectives on the same rollout.

<div id="plot-contrastive-tokens">
  <iframe src="{{ 'assets/html/2027-04-30-repulsive-attractive-teachers/contrastive-tokens.html' | relative_url }}" title="Positive, negative, and contrastive token advantages on a measured DeepMath rollout" frameborder="0" scrolling="no" width="100%" style="aspect-ratio: 660 / 267;"></iframe>
</div>
<div class="caption" markdown="1">
***Figure 6:*** Token-level advantages on a DeepMath rollout under three self-distillation objectives. The question asks whether there exists a polynomial with integer coefficients whose values at consecutive positive integers always have a perfect-square ratio. The correct answer is *Yes* (it holds for $$P(n)=1$$). The model boxes *No* before noticing this solution. The positive teacher penalizes the incorrect answer, while the negative teacher rewards reconsidering. Their signals cancel out on the "Final" token, which is symptomatic of behavioral shift.
</div>

We compare [**Attractive**](#contrastive-objective-positive), [**Repulsive**](#contrastive-objective-negative), and [**Contrastive**](#contrastive-objective-balanced) self-distillation across three settings, to distinguish improvements in reasoning performance from changes in reasoning behavior. Our experiments address three questions:

**Q1:** What behavioral shifts do the objectives induce in a hybrid model initialized in non-thinking mode, and how do these affect performance improvements? [→ Waking a dormant reasoning prior](#waking-a-dormant-reasoning-prior-math)

**Q2:** Does **Contrastive** self-distillation improve an instruct-only model that does not have an explicit thinking mode? [→ Improving an instruct-only model](#improving-an-instruct-only-model-math)

**Q3:** Does **Contrastive** self-distillation improve a model whose thinking mode is already active? [→ Improving an already-thinking model](#improving-an-already-thinking-model-reasoning-gym)

## Waking a dormant reasoning prior <code class="heading-tag">Math</code>

**Q1:** What behavioral shifts do the objectives induce in a hybrid model<d-footnote markdown="span">By *hybrid models*, we mean models that can operate in either thinking or non-thinking mode.</d-footnote> initialized in non-thinking mode, and how do these affect performance improvements?

We initialize **Qwen3-4B** in non-thinking mode and train the three self-distillation objectives alongside a GRPO baseline on a hard subset of DeepMath.<d-footnote markdown="span">As positive context we use the dataset’s expert solution, with its thinking trace removed, while the negative context is another incorrect rollout from the same on-policy generation group. **We skip generation groups for which only one side is available.**</d-footnote>

<div id="plot-math-main">
  <iframe src="{{ 'assets/html/2027-04-30-repulsive-attractive-teachers/math-main.html' | relative_url }}" title="Training score, evaluation score, training response length, and training think-tag closure for the math experiment" frameborder="0" scrolling="no" width="100%" style="aspect-ratio: 660 / 488;"></iframe>
</div>
<div class="caption" markdown="1">
***Figure 7:*** Training on DeepMath from a non-thinking initialization and mean evaluation across six math benchmarks.
</div>

- **Repulsive** *switches the model out of its configured non-thinking mode*, emits the think tag, and causes scores to rise sharply, but *does not outperform the thinking-mode baseline* and eventually *collapses under response truncation*.
- **Attractive** *improves the training score*, but *evaluation remains roughly constant* while *responses shorten*.
- **Contrastive** *improves training and evaluation consistently*, while its *response length grows gradually without approaching truncation*.

These results suggest that **Repulsive** primarily changes the model's operating mode. The model switches from non-thinking mode into its pre-existing thinking mode, but it does not outperform the thinking-mode baseline, and continued response growth eventually causes training to collapse. **Attractive** has the opposite effect, keeping responses short but producing little improvement on evaluation. **Contrastive** balances these behavioral shifts, leading to steady improvement without suppressing reasoning or causing a response-length explosion.

> **Takeaway:** **Repulsive** causes an unintended switch into thinking mode without outperforming the thinking-mode baseline, and uncontrolled response growth eventually causes training to collapse. **Contrastive** improves steadily while keeping response length under control.

## Improving an instruct-only model <code class="heading-tag">Math</code>

**Q2:** Does **Contrastive** self-distillation improve an instruct-only model that does not have an explicit thinking mode?

We repeat the same DeepMath experiment from **Qwen3-4B-Instruct-2507**.<d-footnote markdown="span">The three objectives, privileged information, response budget, and six evaluation benchmarks are unchanged.</d-footnote>

<div id="plot-math-instruct-main">
  <iframe src="{{ 'assets/html/2027-04-30-repulsive-attractive-teachers/math-instruct-main.html' | relative_url }}" title="Training score, evaluation score, training response length, and training length truncation for the Instruct-only math experiment" frameborder="0" scrolling="no" width="100%" style="aspect-ratio: 660 / 488;"></iframe>
</div>
<div class="caption" markdown="1">
***Figure 8:*** Training on DeepMath from an Instruct-only initialization and mean evaluation across six math benchmarks.
</div>

- **Repulsive** *briefly reaches strong training and evaluation scores*, before *rapid response growth drives it to collapse under truncation*.
- **Attractive** *improves the training score*, while *evaluation remains roughly constant* and *responses stay short*.
- **Contrastive** *improves training and evaluation consistently*, while its *response length grows gradually without approaching truncation*.

Response length makes the behavioral shift visible in both experiments. The **Attractive** objective keeps responses short, while **Repulsive** pushes them toward the token limit and eventually collapses.<d-footnote markdown="span">However, no run produces `<think>` tags, so changes in response length do not represent a switch into an explicit thinking mode.</d-footnote> **Contrastive** improves both models without either extreme, showing that its gains cannot be explained by a switch into a pre-existing thinking mode.

> **Takeaway:** **Contrastive** self-distillation also improves a model that has no explicit thinking mode to activate, so its gains extend beyond switching the model into thinking mode. **Repulsive** alone still makes responses grow until truncation causes collapse, whereas **Contrastive** improves performance with controlled response-length growth.

## Improving an already-thinking model <code class="heading-tag">Reasoning Gym</code>

**Q3:** Does **Contrastive** self-distillation improve a model whose thinking mode is already active?

This setting tests whether Contrastive's gains persist when mode switching cannot explain them. Math is a difficult testbed for this question because Qwen models are already close to saturation on many standard math benchmarks. We therefore use Group Anagrams<d-footnote markdown="span">Group Anagrams asks the model to group words that are made from the same letters. For example, `[tea, bat, eat, tab]` becomes `[[tea, eat], [bat, tab]]`.</d-footnote> from Reasoning Gym<d-cite key="stojanovski2026reasoninggym"></d-cite>, initializing **Qwen3-4B** in thinking mode.<d-footnote markdown="span">Here, the privileged contexts are the model's own correct and incorrect rollouts, including their thinking traces.</d-footnote>

<div id="plot-anagrams-main">
  <iframe src="{{ 'assets/html/2027-04-30-repulsive-attractive-teachers/anagrams-main.html' | relative_url }}" title="Group-anagram training score, evaluation score, training response length, and training length truncation" frameborder="0" scrolling="no" width="100%" style="aspect-ratio: 660 / 457;"></iframe>
</div>
<div class="caption" markdown="1">
***Figure 9:*** Training on Group Anagrams from a thinking-mode initialization and mean evaluation across four difficulty ranges.
</div>

The dynamics mirror the math experiment:

- **Repulsive** *improves through step 12, at roughly the same rate as GRPO*, but then *collapses under truncation* as responses grow.
- **Attractive** has the opposite effect: *training responses become shorter*, while *training and evaluation scores improve*.
- **Contrastive** *improves training and evaluation consistently*, while its *response length grows gradually and remains well below the budget*.

> **Takeaway:** **Contrastive** self-distillation can also improve models whose thinking mode is already active. Its gains therefore go beyond reactivating dormant reasoning: it can refine an existing reasoning process without destabilizing it.

## Conclusion and outlook

Isolating the self-distillation signal in attractive and repulsive methods from the verified rewards of GRPO showed that both induce a strong behavioral shift when the teacher is conditioned on a solution.
While attractive self-distillation can lead to overconfidence, repulsion from a solution-conditioned teacher increases verbalized uncertainty. We find that the latter can push the model out of its configured non-thinking mode without outperforming the thinking-mode baseline, while response lengths grow uncontrollably and it eventually collapses.
We find that a contrastive approach, balancing attraction and repulsion, largely separates correctness from behavior by canceling the opposing behavioral shifts.
Across three settings, we find that this contrastive objective successfully extends self-distillation to reasoning tasks, and stabilizes the exploratory tendencies of the KL-ascent objective.
Improvements on already-thinking and instruct-only models show that the contrastive objective’s gains cannot be explained by unintended mode switching.

Self-distillation methods have the ability to improve the efficiency of RLVR methods through dense credit assignment.
The shift toward overconfident responses and reduced exploration has been a roadblock to their broader adoption, and contrastive objectives offer a practical solution to this problem.
Prior contrastive methods have all used this signal to modulate GRPO advantages; we show it can serve as a standalone alternative.
We see investigating different ways of balancing teachers, designing new sources of positive and negative context, and scaling these methods to larger models as promising directions for future work.

## Appendix

For the interested reader, we leave a selection of additional findings we consider worth sharing:

- **Repulsion needs a thinking mode to activate.** On an instruct-only model, repulsion from a correct-solution teacher [only lengthens responses](#repulsion-from-a-correct-solution-teacher-on-an-instruct-only-model).
- **Token-level credit matters.** Pooling or permuting the contrastive advantages [weakens learning](#pooling-advantages).
- **Behavioral shift is mediated by teacher context.** Removing the thinking block from the context leads to [thinking collapse](#positive-source-and-thinking-context).

We also include a section describing our experimental setup in more detail.

### Repulsion from a correct-solution teacher on an instruct-only model

[Figure 4](#plot-antisd-diagnostic) isolates AntiSD's repulsion term from a teacher conditioned on a correct solution, and shows that it initially raises a hybrid model's accuracy by switching into its thinking mode. This leaves open the question of which improvements can be attributed to repulsion teaching new capabilities, and which are merely the result of activating pre-existing ones. To separate the two explanations, we run the same objective on **Qwen3-4B-Instruct-2507**, which has no thinking mode to activate.<d-footnote markdown="span">The setting is otherwise identical to the [instruct-only experiment](#improving-an-instruct-only-model-math) above: the same DeepMath training subset, the same 28k response budget, and the same six evaluation benchmarks. As in [Figure 4](#plot-antisd-diagnostic), the teacher is conditioned on a *correct* solution, which is what AntiSD and Rebellious Student repel from.</d-footnote>

<div id="plot-antisd-instruct-diagnostic">
  <iframe src="{{ 'assets/html/2027-04-30-repulsive-attractive-teachers/antisd-instruct-diagnostic.html' | relative_url }}" title="Training score, evaluation score, and training response length for repulsion from a correct-solution teacher on the Instruct-only model" frameborder="0" scrolling="no" width="100%" style="aspect-ratio: 660 / 285;"></iframe>
</div>
<div class="caption" markdown="1">
***Figure 10:*** The instruct-only counterpart of [Figure 4](#plot-antisd-diagnostic). Think-tag closure stays at zero throughout and is omitted. We observe two phases, rather than three: 1) training and evaluation accuracy stagnate as response length increases, 2) truncation causes collapse.
</div>

The [evaluation accuracy never improves upon the accuracy at initialization](#plot-antisd-instruct-diagnostic). The mean across benchmarks moves from **63.8%** at step 0 to **63.6%** at step 10 and **64.2%** at step 20, while [training responses grow](#plot-antisd-instruct-diagnostic) from **3.8k** to **9.3k** tokens over the same period.

Past step 22, the [truncated fraction soars](#plot-antisd-instruct-diagnostic), reaching **100%** by step 29 as both [training](#plot-antisd-instruct-diagnostic) and [evaluation](#plot-antisd-instruct-diagnostic) accuracy collapse to zero. No response emits a thinking tag at any point.

> **Takeaway:** Repulsion from a correct-solution teacher gives no improvement once there is no dormant thinking mode to re-activate. On an instruct-only model, it only lengthens responses until truncation ends training.

### Pooling advantages

Contrastive improves reliably even when the model already starts in thinking mode. This motivates a closer look at the underlying mechanism: perhaps the contrastive objective works mainly as a sequence-level policy-gradient signal, rather than through fine-grained token-level credit assignment.

For the balanced objective, each generated token receives the contrastive advantage:

$$
A_t^{\mathrm{ctr} }
=\frac12\log\frac{ {\color{#A7C66B}\boldsymbol{p_+^t}(y_t)} }{ {\color{#E47B71}\boldsymbol{p_-^t}(y_t)} }.
$$

We can average these advantages within windows and assign the pooled value back to every token in the window. At one extreme, each token keeps its own advantage. At the other, the entire response receives one scalar:

$$
\bar A^{\mathrm{ctr} }(y)
=\frac{1}{|y|}\sum_{t=1}^{|y|}A_t^{\mathrm{ctr} },
\qquad
\sum_{t=1}^{|y|}\bar A^{\mathrm{ctr} }(y)\,
\nabla_\theta\log\pi_\theta(y_t\mid x,y_{\lt t}).
$$

<div id="plot-pooled-advantages">
  <iframe src="{{ 'assets/html/2027-04-30-repulsive-attractive-teachers/pooled-advantages.html' | relative_url }}" title="Training accuracy and response length across contrastive advantage-pooling widths" frameborder="0" scrolling="no" width="100%" style="aspect-ratio: 660 / 271;"></iframe>
</div>
<div class="caption" markdown="1">
***Figure 11:*** Group Anagrams training dynamics for Contrastive as token advantages are pooled over increasingly large windows or randomly permuted within each response.
</div>

To test the sequence-level explanation, we vary the pooling width from individual tokens to the full response while keeping the data and objective fixed.
We observe a **progressive degradation** in performance as the pooling size increases. **Pooling the entire response** *leads to no improvement in the training score*.
**Small pool sizes** largely preserve the gain: a pool size of 10 *learns only slightly more slowly*, and is also *more token-efficient*.

As explained in the method section, the positive and negative means cancel each other out, leading to token-level advantages whose mean is close to 0. Pooling could therefore have the effect of artificially diluting the training signal, requiring higher learning rates to account for the cancellation effect.
As a stronger control, we permute the token advantages within each response: this preserves the statistical distribution but breaks their alignment with the tokens that produced them.
At step 50, the **permutation baseline** reaches **62.2%** training accuracy with **6.1k-token** responses, compared with **85.5%** and **12.2k tokens** when each advantage remains aligned with its original token.

> **Takeaway:** **Fine-grained, local credit assignment** performs best. **Small pools** remain effective, while **larger pools** and **permutation** increasingly weaken learning. This suggests that the positive and negative teachers provide useful information about where credit should be assigned, not only a sequence-level signed update.

### Positive source and thinking context

The Group Anagrams result above uses the model's own positive rollout and keeps its thinking trace. We ablate that setting by removing the thinking trace and replacing the positive rollout with an expert solution in the Contrastive setting.

<div id="plot-anagrams-thinking-length">
  <iframe src="{{ 'assets/html/2027-04-30-repulsive-attractive-teachers/anagrams-thinking-length.html' | relative_url }}" title="Thinking length on Group Anagrams training rollouts under three PI contexts" frameborder="0" scrolling="no" width="100%" style="aspect-ratio: 660 / 307;"></iframe>
</div>
<div class="caption" markdown="1">
***Figure 12:*** Thinking length on the training rollouts for Contrastive under the three PI contexts, with the fraction of generations that never close their thinking as a truncation control.
</div>

All three arms begin with a thinking length of **6.0k-6.2k** tokens over steps 1-10, and then separate. The baseline *roughly doubles* its thinking length, ending at about **12.8k** tokens. Removing the thinking trace reverses this trend and shrinks thinking to about **1.2k** tokens, and replacing the rollout with an expert solution strengthens the effect, ending at about **0.6k** tokens.

Truncation does not explain the difference: the fraction of generations that never close their thinking block **stays below 2%** in all three runs, and all three keep emitting well-formed `<think>...</think>` blocks throughout.

> **Takeaway:** The PI context governs **how much the model reasons**. Retaining the model's own thinking trace lets reasoning lengthen over training and gives the strongest accuracy, while removing it drives the reasoning segment towards zero, and replacing the rollout with an expert demonstration strengthens this effect.

### Experimental setup

Unless specified otherwise, all experiments fine-tune **Qwen3-4B** with 8 on-policy rollouts per prompt, a batch size of 32, temperature 1, and top-$$p$$ 1.
On math and reasoning gym, self-distillation uses a token-level Jensen–Shannon divergence (JSD) estimator and AdamW with a $$5\times10^{-7}$$ learning rate; GRPO uses $$2\times10^{-6}$$. Self-distillation runs skip examples for which the required positive or negative context is unavailable.

## Self-Distillation Wordle

We have read and discussed so many great self-distillation papers in our meetings that, at some point, we started struggling to keep them all apart. So we made a small game to see how well we (and you) actually remember them. We sincerely apologize to the authors of any five-letter self-distillation methods we missed.

<div id="wordle">
  <iframe src="{{ 'assets/html/2027-04-30-repulsive-attractive-teachers/wordle.html' | relative_url }}" title="Self-Distillation Wordle" frameborder="0" scrolling="no" width="100%" style="aspect-ratio: 660 / 930;"></iframe>
</div>
