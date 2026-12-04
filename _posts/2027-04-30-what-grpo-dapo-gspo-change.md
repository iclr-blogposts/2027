---
layout: distill
title: What GRPO, Dr. GRPO, DAPO, and GSPO Actually Change
description: Recent papers on reasoning post-training introduce many named RL objectives, but they all share one clipped surrogate. We write GRPO, Dr. GRPO, DAPO, and GSPO as changes to a small set of cells in that surrogate. Doing this shows that some pairs that look like the same fix are actually different equations.
date: 2027-04-30
future: true
htmlwidgets: true

# anonymize when submitting
authors:
  - name: Anonymous

# do not fill this in until your post is accepted and you're publishing your camera-ready post!
# authors:
#   - name: Albert Einstein
#     url: "https://en.wikipedia.org/wiki/Albert_Einstein"
#     affiliations:
#       name: IAS, Princeton

# must be the exact same name as your blogpost
bibliography: 2027-04-30-what-grpo-dapo-gspo-change.bib

# Add a table of contents to your post.
#   - make sure that TOC names match the actual section names
#     for hyperlinks within the post to work correctly.
#   - please use this format rather than manually creating a markdown table of contents.
toc:
  - name: Introduction
  - name: The claim
  - name: One surrogate, five cells
  - name: What each paper actually writes
    subsections:
      - name: PPO-clip, the template
      - name: GRPO
      - name: Dr. GRPO
      - name: DAPO
      - name: GSPO
  - name: Three different length normalizations
  - name: Two clips that are not the same clip
  - name: The substitution grid
  - name: How to read the next paper
  - name: What this does not show
---

## Introduction

Reasoning post-training has a naming problem.
GRPO, Dr. GRPO, DAPO, and GSPO are written up as different algorithms, but when we open the objectives, each one changes only a few specific cells of the same surrogate.
Those cells are easy to misname, so this note tries to work as a dictionary for them.

We focus on DAPO (NeurIPS 2025) <d-cite key="yu2025dapo"></d-cite> and Dr. GRPO (COLM 2025) <d-cite key="liu2025r1zero"></d-cite>, use GRPO <d-cite key="shao2024deepseekmath"></d-cite> as the baseline that both of them modify, and treat GSPO <d-cite key="zheng2025gspo"></d-cite> as recent related work.

We do not re-derive the policy-gradient theorem here, since Qingfeng Lan already did that walk, from REINFORCE to Dr. GRPO, in the 2026 blog track <d-cite key="lan2026reinforce"></d-cite>.
We also do not run a training job or claim that a simpler recipe wins; He et al. already argued that empirically <d-cite key="he2026justrl"></d-cite>.
What we add is the map: one clipped surrogate with five cells, and a statement of which cells each paper changes.

## The claim

Take the clipped surrogate used by PPO <d-cite key="schulman2017ppo"></d-cite> and write every later method as a substitution into it.
The substitutions that show up in this literature are:

1. how the advantage is estimated,
2. how token losses are averaged,
3. whether the importance ratio is a token or a whole response,
4. whether the clip is symmetric,
5. whether some groups of samples are thrown out before the update.

In our view, a new name that changes one of these is better described as a correction to an existing optimizer.
A name that changes two or three of them is still a small change, and we think it should be described as that list of corrections rather than as a single one.
Dr. GRPO is a good example.
Relative to GRPO it drops both the length divisor and the standard-deviation divisor <d-cite key="liu2025r1zero"></d-cite>, so describing it as one fix already loses information.
DAPO changes three cells, and GSPO changes two (its reported run also changes the clip).

Two pairs in particular are often treated as the same fix, even though the equations differ.

- GRPO's $$1/\vert o_i\vert $$, Dr. GRPO's sum, and DAPO's $$1/\sum_i \vert o_i\vert $$ put different weights on a token. The papers do not share a name for this. Liu et al. call the first a length bias. DAPO calls the third a token-level policy gradient.
- GRPO clips a token ratio. GSPO clips a length-normalized sequence ratio <d-cite key="zheng2025gspo"></d-cite>. The numerical clip ranges are not interchangeable.

The rest of the note writes out those equations and collects them in a grid, which we then use to read a new paper.

## One surrogate, five cells

A prompt $$q$$ is drawn from a dataset.
The behavior policy $$\pi_{\theta_{\mathrm{old}}}$$ samples a group of $$G$$ responses $$\{o_i\}_{i=1}^{G}$$.
Token $$t$$ of response $$i$$ has an advantage $$A_{i,t}$$ and an importance ratio $$\rho_{i,t}$$.
The surrogate that all five cells live in is

$$
\mathcal{J}(\theta)
=
\mathbb{E}
\left[
\mathrm{Agg}_{i,t}
\;
\min\Big(
\rho_{i,t}(\theta)\, A_{i,t},\;
\operatorname{clip}\big(\rho_{i,t}(\theta),\, 1-\varepsilon_{\mathrm{low}},\, 1+\varepsilon_{\mathrm{high}}\big)\, A_{i,t}
\Big)
\right].
$$

The expectation is over prompts and groups sampled from $$\pi_{\theta_{\mathrm{old}}}$$.
$$\mathrm{Agg}$$ is whatever turns the per-token terms into one scalar.
Every paper below is a choice of the five cells in Table 1.

| Cell | What is being chosen |
| --- | --- |
| Advantage | GAE from a value model, group $$R_i - \operatorname{mean}$$, or group $$(R_i - \operatorname{mean})/\operatorname{std}$$ |
| Aggregation | Per-response mean, per-response sum, or mean over every token in the group |
| Ratio | Token likelihood ratio, or one sequence-level ratio |
| Clip | One $$\varepsilon$$, or a split $$(\varepsilon_{\mathrm{low}}, \varepsilon_{\mathrm{high}})$$ |
| Filter | Keep every group, or drop groups whose responses are all correct or all wrong |

<div class="caption">Table 1. The five substitutions. We deliberately do not add a sixth one (see below).</div>

KL penalties, overlong reward shaping, and expert-routing tricks matter in a training run.
They are not a sixth cell here, because they are not part of this surrogate in the papers we map.
When a paper adds one, we say so next to the equation and leave the cell empty.

## What each paper actually writes

Below, we first use each paper's own notation and then place the result in the cells.
Equation numbers in the prose are the papers' own, not the numbers of this note.

### PPO-clip, the template

Liu et al. write PPO, following Schulman et al., as a sum over tokens of a clipped token ratio <d-cite key="liu2025r1zero"></d-cite>:

$$
\begin{aligned}
\mathcal{J}_{\mathrm{PPO}}
&=
\mathbb{E}_{q,\, o \sim \pi_{\theta_{\mathrm{old}}}}
\sum_{t=1}^{\vert o\vert }
\min\left(
\rho_t \hat{A}_t,\;
\operatorname{clip}(\rho_t, 1-\epsilon, 1+\epsilon)\, \hat{A}_t
\right), \\
\rho_t
&=
\frac{\pi_{\theta}(o_t \mid q, o_{<t})}{\pi_{\theta_{\mathrm{old}}}(o_t \mid q, o_{<t})}.
\end{aligned}
$$

$$\hat{A}_t$$ is an advantage.
The clip is from the PPO paper <d-cite key="schulman2017ppo"></d-cite>.
The usual estimator inside that clip, generalized advantage estimation, is earlier, and it uses a learned value <d-cite key="schulman2015gae"></d-cite>.
In Liu et al.'s displayed equation the token losses are summed and not divided by $$\vert o\vert $$.
However, Liu et al. also checked five popular open-source PPO implementations for LLMs and found that all of them divide by response length anyway (their Table 2).
In our terms, that code uses a GRPO-style aggregation under the PPO name.
GSPO's own statement of PPO (their Equation 1) also divides by $$\vert y\vert $$ <d-cite key="zheng2025gspo"></d-cite>, so even the PPO cell depends on which paper writes it down.
Throughout this note we follow the displayed equation of the paper we cite, and not the code.

Cells: token ratio, symmetric clip, value-based advantage, sum aggregation, no filter.

### GRPO

Group Relative Policy Optimization was introduced for DeepSeekMath <d-cite key="shao2024deepseekmath"></d-cite>.
For outcome rewards, Shao et al. (Section 4.1.2) set every token's advantage to $$(r_i - \operatorname{mean})/\operatorname{std}$$.
Their Equation 3 also divides by $$\vert o_i\vert $$ and subtracts a KL penalty inside that average.
Liu et al. rewrite the same surrogate as their Equation 3 without the KL term.
The display below follows Liu et al., Equation 3.
For outcome rewards the same advantage is copied onto every token of a response:

$$
\begin{aligned}
\hat{A}_{i,t}
&=
\frac{R(q, o_i) - \operatorname{mean}(\mathbf{R})}{\operatorname{std}(\mathbf{R})}, \\
\mathcal{J}_{\mathrm{GRPO}}
&=
\mathbb{E}
\left[
\frac{1}{G}
\sum_{i=1}^{G}
\frac{1}{\vert o_i\vert }
\sum_{t=1}^{\vert o_i\vert }
\min\big(
\rho_{i,t} \hat{A}_{i,t},\;
\operatorname{clip}(\rho_{i,t}, 1-\epsilon, 1+\epsilon)\, \hat{A}_{i,t}
\big)
\right].
\end{aligned}
$$

Relative to the PPO template this changes two cells: the advantage becomes a within-group z-score, and the aggregation becomes a mean inside each response, then a mean across the group.
The ratio is still a token ratio and the clip is still symmetric.
No groups are filtered.

The KL term is already in Shao et al., Equation 3.
DAPO restates that version, KL included, as Equation 5, then drops the KL on purpose: Section 2.3 says the constraint to a frozen reference is not necessary for long chain-of-thought training <d-cite key="yu2025dapo"></d-cite>.
DAPO's own objective, Equations 8–9, has no KL term.
Liu et al. study the no-KL objective from the start.
Either way the KL term is an add-on to the clipped surrogate.
It is not one of the five cells.

### Dr. GRPO

Liu et al. argue that GRPO's two normalizers are biases, not neutral rescalings.

Dividing by $$\vert o_i\vert $$ up-weights short correct responses and down-weights the penalty on long incorrect ones.
Dividing by the group standard deviation up-weights a question when that standard deviation is small but not zero.
Liu et al. give questions that are too easy or too hard as the example, because their rewards are almost all equal and not quite.
Their fix, Dr. GRPO, deletes both.
The advantage they keep is the centered return

$$
\tilde{A}_{i,t}
=
R(q, o_i) - \operatorname{mean}(\mathbf{R}),
$$

and the objective is a sum over tokens, not a mean:

$$
\mathcal{J}_{\mathrm{Dr}}
=
\mathbb{E}
\left[
\frac{1}{G}
\sum_{i=1}^{G}
\sum_{t=1}^{\vert o_i\vert }
\min\big(
\rho_{i,t} \tilde{A}_{i,t},\;
\operatorname{clip}(\rho_{i,t}, 1-\epsilon, 1+\epsilon)\, \tilde{A}_{i,t}
\big)
\right].
$$

So relative to GRPO, Dr. GRPO changes two cells, the aggregation and the advantage, and it should not be read as GRPO with only the length term removed.
Liu et al. ablate the two deletions separately.
Removing the length divisor, not the standard-deviation divisor, is what shortens responses (their Appendix C, Figure 8).
The claim in the main text is about both deletions together: Dr. GRPO stops the run from spending more tokens on incorrect answers <d-cite key="liu2025r1zero"></d-cite>.

A practical note, which is not a new cell: dividing the summed token loss by a constant such as the maximum generation length keeps the gradient on a stable scale (Liu et al., Listing 1).
The constant has to be fixed for the whole run.
Dividing by the batch's realized total length is a different aggregator.
It is closer to DAPO than to Dr. GRPO.

### DAPO

DAPO keeps GRPO's group z-score advantage and GRPO's token ratio, and changes three other things <d-cite key="yu2025dapo"></d-cite>.
The published objective is

$$
\mathcal{J}_{\mathrm{DAPO}}
=
\mathbb{E}
\left[
\frac{1}{\sum_{i=1}^{G} \vert o_i\vert }
\sum_{i=1}^{G}
\sum_{t=1}^{\vert o_i\vert }
\min\Big(
r_{i,t} \hat{A}_{i,t},\;
\operatorname{clip}(r_{i,t},\, 1-\varepsilon_{\mathrm{low}},\, 1+\varepsilon_{\mathrm{high}})\, \hat{A}_{i,t}
\Big)
\right],
$$

subject to

$$
0 < \big\vert \{o_i : o_i \text{ matches the answer}\}\big\vert  < G,
$$

with

$$
r_{i,t}
=
\frac{\pi_{\theta}(o_{i,t}\mid q, o_{i,<t})}{\pi_{\theta_{\mathrm{old}}}(o_{i,t}\mid q, o_{i,<t})},
\qquad
\hat{A}_{i,t}
=
\frac{R_i - \operatorname{mean}(\{R_i\})}{\operatorname{std}(\{R_i\})}.
$$

Read against GRPO, the cells that move are:

- Aggregation. The denominator is the total number of tokens in the group, not $$\vert o_i\vert $$ inside each response.
- Clip. The lower and upper ratios are separate. Their running setup uses $$\varepsilon_{\mathrm{low}} = 0.2$$ and $$\varepsilon_{\mathrm{high}} = 0.28$$, so positive advantages can move a low-probability token a bit further than a symmetric clip allows.
- Filter. If every reward in the group is equal, the group z-score is $$0/0$$. DAPO treats that case as an advantage of zero: every sample right, or every sample wrong, contributes nothing. That is the boundary of Liu et al.'s small-standard-deviation bias, not the same regime. A tiny positive standard deviation inflates the advantages. An exact zero makes them undefined, and the usual code sets them to zero. DAPO oversamples and drops those groups so the batch is full of nonzero advantages.

The advantage cell and the ratio cell do not move.
This also means that neither Clip-Higher nor dynamic sampling on its own gives DAPO; the paper's surrogate is the three changes used together.
Overlong reward shaping, which DAPO also uses, edits $$R_i$$ before the advantage is computed.
It is outside the five cells.

### GSPO

Group Sequence Policy Optimization keeps the group z-score advantage and moves the ratio <d-cite key="zheng2025gspo"></d-cite>.
One number is computed per response, the length-normalized sequence likelihood ratio

$$
s_i(\theta)
=
\left(
\frac{\pi_{\theta}(y_i \mid x)}{\pi_{\theta_{\mathrm{old}}}(y_i \mid x)}
\right)^{1/\vert y_i\vert }
=
\exp\left(
\frac{1}{\vert y_i\vert }
\sum_{t=1}^{\vert y_i\vert }
\log
\frac{\pi_{\theta}(y_{i,t}\mid x, y_{i,<t})}{\pi_{\theta_{\mathrm{old}}}(y_{i,t}\mid x, y_{i,<t})}
\right),
$$

and the objective clips that number once:

$$
\mathcal{J}_{\mathrm{GSPO}}
=
\mathbb{E}
\left[
\frac{1}{G}
\sum_{i=1}^{G}
\min\big(
s_i(\theta)\, \hat{A}_i,\;
\operatorname{clip}(s_i(\theta), 1-\varepsilon, 1+\varepsilon)\, \hat{A}_i
\big)
\right].
$$

There is no inner sum over tokens in the loss, so aggregation is a mean over sequences and the clip is applied once per response instead of once per token.
Zheng et al. show that, ignoring the clip, the gradient then weights every token in a response by the same factor $$s_i/\vert y_i\vert $$ (their Equation 10).
GRPO weights token $$t$$ by its own $$\rho_{i,t}$$, and also by $$1/\vert y_i\vert $$ (their Equation 12).
The $$1/\vert y_i\vert $$ is in both gradients.
What differs is the ratio: one shared $$s_i$$ inside a GSPO response, a separate $$\rho_{i,t}$$ for each token in GRPO.
So GSPO does not remove the response-level length weighting that Liu et al. call a bias.

Formally, this is a change to both the ratio and the aggregation.
It is also more than a rewriting of GRPO's $$1/\vert o_i\vert $$: in GRPO the length sits outside the $$\min$$, while in GSPO it sits inside $$s_i$$, which is the quantity being clipped.

## Three different length normalizations

Let $$g_{i,t}$$ be the clipped token term, $$\min(\rho_{i,t} A_{i,t}, \operatorname{clip}(\rho_{i,t}) A_{i,t})$$.
Every aggregator multiplies $$g_{i,t}$$ by some coefficient.
If we ignore the clip for a moment and look only at that coefficient, the three length choices are the ones in Table 2.

| Scheme | Coefficient of token $$(i,t)$$ |
| --- | --- |
| GRPO | $$1/(G \, \vert o_i\vert )$$ |
| Dr. GRPO | $$1/G$$, times an optional global constant |
| DAPO | $$1\big/\sum_j \vert o_j\vert $$ |

<div class="caption">Table 2. Three aggregators that are easy to confuse.</div>

These do not remove the same bias.
GSPO is not a fourth line here: ignoring the clip, at $$s_i = 1$$ its per-token gradient coefficient is $$1/(G\,\vert o_i\vert )$$, the same as GRPO's.

A two-response group makes the arithmetic obvious.
Let response A have length 2 and advantage $$+1$$.
Let response B have length 4 and advantage $$-1$$.
There are six tokens.
$$G = 2$$.

Under GRPO, each token of A is weighted by $$1/(2 \cdot 2) = 1/4$$, and each token of B by $$1/(2 \cdot 4) = 1/8$$.
The short correct response contributes $$2 \cdot (1/4) = 1/2$$ to the sum of coefficients.
The long incorrect response contributes $$4 \cdot (1/8) = 1/2$$ as well, but per token it is penalized half as hard.
In other words, making a wrong answer longer dilutes its penalty, which is the response-level length bias that Liu et al. isolate.

Under Dr. GRPO, every token is weighted by $$1/2$$.
Response A contributes $$2 \cdot (1/2) = 1$$.
Response B contributes $$4 \cdot (1/2) = 2$$.
A longer wrong answer is penalized more, not less, because it contains more tokens.
Dividing the whole sum by a fixed $$L_{\max}$$ multiplies every coefficient by the same constant and does not restore the GRPO ranking.

Under DAPO, every token is weighted by $$1/6$$.
Per token, A and B match.
In total, B still occupies $$4/6$$ of this group's mass and A occupies $$2/6$$.
The denominator in DAPO's Equations 8–9 is the number of tokens in the group, not the number of tokens in a multi-prompt batch.
A mean over a packed batch of several prompts is the same idea only when that batch is one group.
Long responses still contribute more tokens, which is a different statement from each response counting as one sample.

This is why we think “we removed length normalization” is not enough to specify a method, since the three lines above are three different estimators.
A codebase that says Dr. GRPO and then divides by the sum of lengths in the batch has implemented the DAPO aggregator, or its batch-level approximation.

## Two clips that are not the same clip

GRPO and DAPO clip $$\rho_{i,t}$$, the token ratio.
A token can be clipped while its neighbors are not.
GSPO clips $$s_i$$, the geometric mean of those token ratios, and it clips the whole response or none of it.

These agree only in degenerate cases.
If every token ratio in a response equals the same number $$\rho$$, then $$s_i = \rho$$ and a symmetric clip does the same thing at both levels.
As soon as the token ratios differ, clipping the geometric mean is not the vector of per-token clips.
A single token with a huge ratio can push $$s_i$$ outside the clip even when most tokens would have survived a token-level clip, and the reverse happens too: one wild token can be clipped away inside GRPO while $$s_i$$ stays inside the band.

The numbers are not portable either.
GSPO's Equation 5 is typeset with one $$\varepsilon$$.
The run is not.
Zheng et al. set the left and right clip on that equation to $$3 \times 10^{-4}$$ and $$4 \times 10^{-4}$$, and they set the GRPO baseline's left and right clip to $$0.2$$ and $$0.27$$ (Section 5.1).
They also say the ranges differ by orders of magnitude because the ratios are different objects.
So copying $$0.2$$ onto $$s_i$$, or $$10^{-4}$$ onto a token ratio, does not reproduce either method, because it sets a different trust region.

GSPO also defines a token-level variant that stops the gradient through parts of $$s_i$$ so that per-token advantages can be attached.
When every token in a response shares one advantage, they show that variant matches the sequence objective numerically.
We stop at the sequence objective here.
The variant is a real extension, but it only needs its own row in the grid if a paper actually uses unequal token advantages.

## The substitution grid

Rows are the choices.
Every mark except the split-clip row means the displayed objective uses that choice.
The split-clip row marks a reported training run, not the typeset equation (DAPO's typeset equation also splits the clip).
GRPO is the reference column only because the other three papers all write themselves as a modification of it.

| Choice | GRPO | Dr. GRPO | DAPO | GSPO |
| --- | :---: | :---: | :---: | :---: |
| Advantage $$(R - \mu)/\sigma$$ | ● |  | ● | ● |
| Advantage $$R - \mu$$ |  | ● |  |  |
| Mean inside each response, $$1/(G\vert o_i\vert )$$ | ● |  |  |  |
| Sum inside each response |  | ● |  |  |
| Mean over all tokens, $$1/\sum_i\vert o_i\vert $$ |  |  | ● |  |
| One term per response, $$1/G$$ |  |  |  | ● |
| Token ratio | ● | ● | ● |  |
| Sequence ratio $$s_i$$ |  |  |  | ● |
| Symmetric clip in the displayed equation | ● | ● |  | ● |
| Split clip in the reported run |  |  | ● | ● |
| Drop all-correct and all-wrong groups |  |  | ● |  |

<div class="caption">Table 3. Substitutions relative to the displayed GRPO objective. The split-clip row records a training run.</div>

An empty cell means that row was not used.
Dr. GRPO keeps GRPO's symmetric clip and adds no filter, which is why a method that also changes the clip should not be called Dr. GRPO.
DAPO keeps GRPO's group z-score, which is why “DAPO with unbiased advantages” is a new combination, not a nickname for DAPO.

Count the marks that differ from GRPO.
Dr. GRPO differs in the advantage and the aggregator.
DAPO differs in the aggregator, the clip, and the filter.
GSPO differs in the ratio and the aggregator.
Its displayed Equation 5 still writes one $$\varepsilon$$, so the symmetric-clip row stays marked, and the reported run also takes a split clip, at $$3 \times 10^{-4}$$ and $$4 \times 10^{-4}$$ rather than DAPO's $$0.2$$ and $$0.28$$.
The two papers share the row, but the numbers differ, and so does the ratio being clipped.

## How to read the next paper

We find the grid more useful as a test than as a catalog.
To try it, we take a loss that is already covered and drop it in as if it were new.

Suppose we open DAPO and ignore everything except its equations.
They then say:

1. Advantage: still $$(R_i - \operatorname{mean})/\operatorname{std}$$. Same cell as GRPO.
2. Ratio: still per token. Same cell as GRPO.
3. Aggregation: denominator $$\sum_i \vert o_i\vert $$. New cell.
4. Clip: $$\varepsilon_{\mathrm{low}}$$ and $$\varepsilon_{\mathrm{high}}$$ are independent. New cell.
5. Filter: the constraint $$0 < (\text{number correct}) < G$$. New cell.

The paper is GRPO with those three substitutions.
It is not a new policy-gradient theorem, and it is not Dr. GRPO.
If a follow-up says “DAPO with Dr. GRPO advantages,” the grid fixes two cells: token ratios and advantages $$R_i - \operatorname{mean}$$. You still have to ask which of the three aggregators they used and whether the clip is symmetric or split.
If the paper does not answer those two questions, the algorithm is not specified.

The same test catches a common implementation bug.
A repository that documents GRPO and computes the loss with a mean over a packed batch of variable-length responses has implemented DAPO's aggregator, or an approximation of it, under GRPO's name.
A repository that documents Dr. GRPO and still divides by $$\operatorname{std}(\mathbf{R})$$ has deleted one bias and kept the other.
Liu et al. show those two deletions do not do the same thing.

## What this does not show

The grid does not say which cell to prefer.
Liu et al. report better token efficiency from Dr. GRPO on math RL.
Yu et al. scale DAPO to a 32B run.
Zheng et al. use GSPO to stabilize mixture-of-experts RL, where a token-level ratio is sensitive to expert routing.
These are claims about different systems, and this note neither ranks nor reruns them.

JustRL reports that one fixed recipe matches or exceeds more elaborate pipelines on two 1.5B models, at about half the compute <d-cite key="he2026justrl"></d-cite>.
That finding sits outside the five cells.
Optimizer, data mixture, and schedule can dominate a change of one or two cells in the loss, so the algebra in this note tells us what the loss changed but cannot by itself explain a benchmark table.

A few nearby objects are intentionally left out, so the template stays one screen.

- REINFORCE, RLOO, and the KL estimators $$k_1$$, $$k_2$$, $$k_3$$ <d-cite key="schulman2020kl"></d-cite> are real degrees of freedom. Lan's post is the place for the policy-gradient derivation. DeepSeekMath uses the unbiased estimator $$k_3$$ inside its GRPO objective. A KL penalty, when present, is added to $$\mathcal{J}$$. It is not one of the five cells.
- GSPO's token-level variant is mentioned above and then stopped. Use it when advantages vary inside a response. The sequence objective is the paper's main equation.
- Reward design, including DAPO's soft penalty on overlong answers, changes $$R_i$$ and therefore $$A$$. Two papers with the same five cells but different rewards share a surrogate, but in practice they are still different algorithms.

Code will drift from these equations, since TRL, verl, and other stacks each pick a default loss reduction (Liu et al., Listing 1 and Table 2).
When the code and the paper disagree, this dictionary follows the displayed equation and treats the difference as either an implementation bug or an unstated extra cell.
In both cases we think it should be written down as a cell instead of being absorbed into the name.
