---
layout: distill
title: What Changes the Reliability Exponent
description: Under independent step errors, the chance of finishing a task is the per-step reliability raised to the horizon, so a planner that leaves both of those fixed does not appear in the formula. Verification and per-step search change the base instead; the verifier curve is the serial law applied to one accepted step, and the per-step search probability is a special case of a known gate lemma. We derive the search curve across the horizon and a sample budget for it, and draw the three curves on one horizon axis.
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
bibliography: 2027-04-30-reliability-exponent.bib

# Add a table of contents to your post.
#   - make sure that TOC names match the actual section names
#     for hyperlinks within the post to work correctly.
#   - please use this format rather than manually creating a markdown table of contents.
toc:
  - name: Introduction
  - name: The claim
  - name: No check
  - name: Verifier
  - name: Search
  - name: The horizon plot
  - name: How to read an agent paper
  - name: What this does not show
---

## Introduction

A benchmark accuracy is one number, but the task behind it has a length, and under independent step errors that length is an exponent. In this note we argue that most of the machinery wrapped around an actor never enters that exponent.

The 2026 computer-use survey is a catalog of environments, methods, and headline scores, and it already says that long-horizon computer tasks are hard and that agents often get stuck on planning <d-cite key="marino2026computer"></d-cite>. That survey, published in the ICLR 2026 blogpost track, is the work this post responds to: we take its long-horizon and planning discussion and ask which parts of an agent can change the exponent. *Ready For General Agents?* asks for an evaluation that runs one agent across environments <d-cite key="bandel2026ready"></d-cite>. *The 99% Success Paradox* makes the cousin point for retrieval: a success rate near 100 percent can still sit at chance-level selectivity <d-cite key="repantis202699"></d-cite>. Aksu's *Odds Law*, an arXiv preprint, already derives the composition laws used below, and we use its lemmas as tools <d-cite key="aksu2026odds"></d-cite>. Lemma 4.1 is the serial law, Lemma 4.2 is majority vote, Lemma 4.3 is one verification gate, Lemma 4.4 is the commit probability of a gate that retries, and Proposition 9.1 is an unverified recursion tree. This note cites those statements and adds what they do not draw: three bases on one horizon axis, together with a sample budget for per-step search.

## The claim

Fix an actor that is correct with probability $$p$$ at a single step. We look at three interventions, and each one has a closed form.

1. **No check.** A horizon-$$h$$ task succeeds with probability $$p^h$$. The independent case of *Odds Law*, Lemma 4.1, is this product <d-cite key="aksu2026odds"></d-cite>. The same lemma also bounds the dependent case, from below by a union bound and from above by the weakest stage. We cite the independent case and use it as the baseline.
2. **A verifier.** One accepted step has reliability $$r = p\beta / (p\beta + (1-p)\alpha)$$. That identity is Lemma 4.3 of the same paper, whose statement is the odds form $$o_{\mathrm{post}}=o_{\mathrm{pre}}\cdot\beta/\alpha$$ with $$\alpha>0$$, and the reliability form as an equivalent. Composing it with the independent case of Lemma 4.1 gives $$r^h$$ for $$h$$ accepted steps. *Odds Law* states both pieces, but it does not draw $$r^h$$ against an agent horizon.
3. **Search inside the step.** Draw $$n$$ fresh attempts and keep the step when at least one is correct. Per step this is Lemma 4.4 of *Odds Law* with a perfect check, and the task succeeds with probability $$\bigl(1-(1-p)^n\bigr)^h$$. A sufficient sample budget for the first-order failure to fall under a tolerance $$\varepsilon$$ is $$n \ge \log(h/\varepsilon) / \log\bigl(1/(1-p)\bigr)$$.

A planner that leaves $$p$$ and $$h$$ unchanged is absent from all three expressions. A planner that shortens the task from $$h$$ steps to $$h'$$ steps does change the exponent. We think that is a real gain, but it is a different intervention, and it should be reported as a new length instead of as a better policy at the old length.

The rest of the note works through the arithmetic and one figure at a fixed $$p$$, and ends with a way to place a new agent paper on that figure.

## No check

A task is $$h$$ steps in a row. Step $$t$$ is correct with probability $$p$$, independently of the other steps. The task is correct only if every step is correct:

$$
S_{\mathrm{nc}}(h) = p^h. \tag{1}
$$

The independent case of Lemma 4.1 is Equation (1) <d-cite key="aksu2026odds"></d-cite>. With every stage reliability equal to $$p$$, the same lemma's bounds are $$1-h(1-p) \le S_{\mathrm{nc}}(h) \le p$$ when the errors need not be independent. The lower bound is the usual union bound and can be negative, in which case it says nothing beyond $$S_{\mathrm{nc}}(h)\ge 0$$. Taking the log of the independent case, $$\log S_{\mathrm{nc}}(h) = h \log p$$. Against horizon, the slope is therefore $$\log p$$, and anything that does not change $$p$$ or $$h$$ leaves the line where it is.

The numerical size of a change in the base is easy to miss in a single accuracy. At $$h = 50$$,

$$
0.95^{50} = 0.077, \qquad 0.99^{50} = 0.605.
$$

The actor got four percentage points more reliable per step, and the finished task went from well under one in ten to about three in five. All of that movement comes from a change in $$p$$, so by itself it says nothing about whether a planner helped.

**A shorter task is a different knob.** The same actor at $$h = 20$$ has

$$
0.95^{20} = 0.358.
$$

Cutting a 50-step task down to 20 steps, with $$p$$ held at $$0.95$$, moves success from $$0.077$$ to $$0.358$$. Here the exponent changed because $$h$$ changed. A paper that did this has something to report, and what it should report is $$h'$$. Calling the same change a stronger planner at horizon 50 puts the gain in the wrong cell: at horizon 50 the formula is still $$0.95^{50}$$.

## Verifier

After each step, a verifier accepts or rejects. The actor is correct with probability $$p$$. Given a correct step, the verifier accepts with probability $$\beta$$. Given a wrong step, it accepts with probability $$\alpha$$. The check is independent of everything else given that correctness bit.

One step then has

$$
P(\mathrm{accept}) = p\beta + (1-p)\alpha, \qquad P(\mathrm{correct\ and\ accept}) = p\beta,
$$

so the probability that an accepted step is actually correct is

$$
r = \frac{p\beta}{p\beta + (1-p)\alpha}. \tag{2}
$$

Equation (2) is the reliability form of Lemma 4.3 <d-cite key="aksu2026odds"></d-cite>. The lemma's displayed statement is the odds update, which assumes $$\alpha>0$$. The reliability form is what the lemma calls equivalent, and it remains well-defined at $$\alpha=0$$, where $$r=1$$ whenever $$p\beta>0$$. We do not reprove it.

Now take $$h$$ steps, independent copies of the same one-step experiment, and condition on the verifier accepting every one of them. Independence factors the conditional probability. This is the independent case of Lemma 4.1 applied to stages of reliability $$r$$, so the product itself is not a new identity:

$$
S_{\mathrm{v}}(h)
=
P(\text{all steps correct} \mid \text{all steps accepted})
=
r^h. \tag{3}
$$

The same identity is a ratio of two horizon probabilities,

$$
r^h
=
\frac{(p\beta)^h}{\bigl(p\beta + (1-p)\alpha\bigr)^h}.
$$

The numerator is the probability that every step is both correct and accepted with no second try, which is a different process. A policy that aborts the episode on the first rejection lives on the numerator. Equation (3) is the conditional question: given that a trajectory was emitted, how often is it correct? The figure uses Equation (3). The abort probability is named again in the last section and is not a curve in the figure.

The gate raises the base only when it prefers correct steps. Subtract:

$$
r - p
=
\frac{p(1-p)(\beta - \alpha)}{p\beta + (1-p)\alpha}.
$$

For $$p \in (0,1)$$, whenever a step is accepted with positive probability, $$r > p$$ exactly when $$\beta > \alpha$$. If $$\beta = \alpha > 0$$, an accepted step is no more reliable than the raw actor and Equation (3) collapses to Equation (1). If $$\beta < \alpha$$, the gate selects errors and the base falls, so adding a verifier does not by itself move a system up the plot.

A planner is still absent here, since Equations (2) and (3) depend only on $$p$$, $$\beta$$, $$\alpha$$, and $$h$$. A better plan that changes none of those leaves $$r^h$$ where it was.

On the figure's parameters, $$p = 0.6$$, $$\beta = 1$$, $$\alpha = 0.3$$, so

$$
r = \frac{0.6}{0.6 + 0.12} = \frac{5}{6} \approx 0.833.
$$

At $$h = 20$$ the unchecked task has success $$0.6^{20} = 3.7 \times 10^{-5}$$. The same actor, behind this gate, has $$r^{20} = 0.026$$. The actor is the same in both cases, and what improved is the base in the exponent.

## Search

At each step, draw $$n$$ independent attempts from the same actor and keep the step if at least one attempt is correct. This assumes the system can recognize a correct attempt when it sees one, so there is no imperfect verifier here and $$\alpha$$ does not appear.

One step then succeeds with probability

$$
q_n = 1 - (1-p)^n, \tag{4}
$$

because $$(1-p)^n$$ is the probability that every attempt is wrong. Across $$h$$ independent steps,

$$
S_{\mathrm{s}}(h) = q_n^{\,h} = \bigl(1 - (1-p)^n\bigr)^h. \tag{5}
$$

This is different from a vote. Lemma 4.2 is a majority vote, proved with Hoeffding's inequality, and it has a threshold at $$p^\star = 1/2$$: above the threshold the majority converges to the correct answer, below it the majority converges to the wrong one, and at $$1/2$$ the votes carry no information about the answer <d-cite key="aksu2026odds"></d-cite>. It is also different from Proposition 9.1. That proposition is an unverified balanced recursion of depth $$d$$ and branching $$b$$. A leaf has reliability $$p$$. An internal node is correct when its recombiner is correct, which happens with probability $$\rho_c$$ given correct children, and every child is correct. The closed form is

$$
r(d)=\rho_c^{\,(b^{d}-1)/(b-1)}\, p^{\,b^{d}}.
$$

The base-solver exponent is $$b^d$$, the number of leaves, which grows exponentially with depth. The proof of Lemma 6.1 also invokes an idealized selector that returns a correct member if any branch is correct, and it uses that selector only to supply joins in a strategy lattice. The closest statement in *Odds Law* is Lemma 4.4, the coverage of a gate: a gate that re-draws until it accepts, for at most $$T$$ rounds, commits with probability $$1-(1-q)^T$$, where $$q = p\beta + (1-p)\alpha$$ <d-cite key="aksu2026odds"></d-cite>. With a perfect check ($$\beta = 1$$, $$\alpha = 0$$) and $$T = n$$, that is exactly Equation (4), so the per-step event is not new. The paper does not raise it to the horizon as $$(1-(1-p)^n)^h$$, and it does not give a sample budget. Equation (5) is that per-step event multiplied across the horizon.

**When the sample budget catches the horizon.** Let $$\delta = (1-p)^n$$, so $$S_{\mathrm{s}}(h) = (1-\delta)^h$$. The failure probability satisfies

$$
1 - S_{\mathrm{s}}(h) = 1 - (1-\delta)^h \le h\delta = h(1-p)^n,
$$

with equality at $$h = 1$$, and a strict inequality after that whenever $$\delta \in (0,1)$$. A sufficient condition for this upper bound to sit under a tolerance $$\varepsilon \in (0,1)$$ is $$h(1-p)^n \le \varepsilon$$, which rearranges, because $$0 < 1-p < 1$$, to

$$
n \ge \frac{\log(h/\varepsilon)}{\log\bigl(1/(1-p)\bigr)}. \tag{6}
$$

The logarithm may be taken in any base greater than $$1$$. Equation (6) is sufficient, not necessary. For $$h>1$$ the exact failure is smaller than $$h(1-p)^n$$, so a budget that meets the bound is enough, and a budget that misses the bound can still have an exact failure under $$\varepsilon$$.

The arithmetic at the figure's actor, with a longer horizon and a stated tolerance: $$p = 0.6$$, $$h = 20$$, $$\varepsilon = 0.2$$. Then

$$
\frac{\log(20/0.2)}{\log(1/0.4)} = \frac{\log 100}{\log 2.5} = 5.026,
$$

so the smallest integer that satisfies Equation (6) is $$n = 6$$. At $$n = 5$$, $$h(1-p)^n = 20 \times 0.4^5 = 0.205$$, just above the tolerance. At $$n = 6$$, the same bound is $$20 \times 0.4^6 = 0.082$$. In the bound, $$h$$ is only a coefficient. One more try multiplies the whole bound by $$1-p = 0.4$$, while one more step adds $$(1-p)^n$$, which is $$0.010$$ at five tries, so the extra try is the larger change. Six is the smallest integer at which the bound sits under $$0.2$$. The exact failure at $$n = 5$$ is $$1-(1-0.4^5)^{20} = 0.186$$, which is already under $$0.2$$, so this example is the sufficient-but-not-necessary case described above.

## The horizon plot

Figure 1 plots Equations (1), (3), and (5) against $$h$$ at one fixed actor. The parameters are $$p = 0.6$$, $$\beta = 1$$, $$\alpha = 0.3$$, $$n = 4$$, and $$h = 1,\ldots,30$$. They are deliberately not the $$p = 0.95$$ example above. At $$p = 0.95$$ a handful of fresh tries pushes $$q_n$$ so close to $$1$$ that the search curve sits on the ceiling and the picture stops teaching anything. So we keep the fifty-step arithmetic in the prose and use a weaker actor in the figure, where the three bases separate.

With $$n = 4$$,

$$
q_4 = 1 - 0.4^4 = 1 - 0.0256 = 0.9744,
$$

and $$r = 5/6$$ as above. Three horizons are enough to read the plot without the image.

| $$h$$ | No check, $$p^h$$ | Verifier, $$r^h$$ | Search, $$q_4^h$$ |
| ---: | ---: | ---: | ---: |
| 10 | 0.006 | 0.162 | 0.772 |
| 20 | $$3.7 \times 10^{-5}$$ | 0.026 | 0.595 |
| 30 | $$2.2 \times 10^{-7}$$ | 0.004 | 0.459 |

{% include figure.liquid path="assets/img/2027-04-30-reliability-exponent/horizon-curves.png" class="img-fluid" %}
<div class="caption">Figure 1. Success against horizon at a fixed actor reliability $$p = 0.6$$. *No check* is Equation (1), the unconditional probability that every step is correct. *Verifier* is Equation (3), the probability that the trajectory is correct given that every step was accepted, with $$\beta = 1$$ and $$\alpha = 0.3$$, so the base is $$5/6$$. *Search* is Equation (5) with $$n = 4$$ fresh tries per step and a perfect check of each try. The actor is the same on all three curves.</div>

At twenty steps the unchecked task almost always fails. Conditional on accepting every step, the verifier still returns a correct trajectory about once in 38, and four fresh tries per step are still right more often than not. A paper that reports only the vertical number at a single $$h$$ could be sitting on any of these curves.

That vertical order is the order of these three bases, and the bases are not ranked once and for all. Keep the same actor, $$p = 0.6$$, and change the gate and the search width to $$\beta = 1$$, $$\alpha = 0.02$$, and $$n = 2$$. Then

$$
r = \frac{0.6}{0.6 + 0.008} = 0.9868, \qquad q_2 = 1 - 0.4^2 = 0.84,
$$

and at $$h = 20$$ the conditional verifier curve is $$r^{20} = 0.767$$ while this thinner search has fallen to $$q_2^{20} = 0.031$$. That $$0.767$$ also lies above the figure's own search value at the same horizon, $$0.595$$. So a verifier with a false-accept rate of $$0.02$$ beats four perfectly checked tries per step. Under retry-until-accept, that verifier needs on average $$1/(p\beta + (1-p)\alpha) = 1/0.608 \approx 1.6$$ attempts per step, against $$1/0.72 \approx 1.4$$ for the gate in the figure, which is the $$1/q$$ of Lemma 4.4 <d-cite key="aksu2026odds"></d-cite>. The figure is one point in that family, chosen so the three curves separate.

The figure is the closed form, checked by sampling Equation (1). At $$h = 10$$, $$200{,}000$$ independent Bernoulli tasks with the same $$p$$ have empirical success $$0.00614$$, against $$0.6^{10} = 0.00605$$. This only checks the product, and we did not fit anything to an agent log.

## How to read an agent paper

A higher headline accuracy on a computer-use or tool-use task can be any of four changes. Each one replaces either the horizon or the base in Equations (1), (3), or (5). These four changes should not be added up as increments to one score.

1. **The horizon changed.** A shorter chain is $$p^{h'}$$ with $$h' < h$$. Report $$h'$$. Do not compare it with a system that still takes $$h$$ steps.
2. **The actor changed.** Fine-tuning, a better tool at that step, or a tighter action interface changes $$p$$, and therefore the slope $$\log p$$.
3. **A gate was added.** A verifier, a schema check, or a unit test per step replaces $$p$$ by $$r$$ from Equation (2), and the task compounds as $$r^h$$. This helps only while $$\beta > \alpha$$. A gate that accepts errors as readily as it accepts correct steps does not move the curve.
4. **Search was added inside the step.** $$n$$ fresh attempts inside the step, with a way to keep a correct one, replaces $$p$$ by $$q_n$$ from Equation (4). The budget that makes the first-order failure small is Equation (6), and it grows with $$\log h$$, not with $$h$$.

Two headline numbers are comparable after the horizons match and after the base is named. In the computer-use survey's non-exhaustive table for WebArena, WebArena-Lite, and OSWorld, every listed accuracy is below 60 percent <d-cite key="marino2026computer"></d-cite>. The survey excludes proprietary systems whose methods were unpublished, so the sentence is about that table and not about every later number on those benchmarks. A number like that is a headline, and it does not say whether the miss comes from a low $$p$$, a long $$h$$, a leaky gate, or a thin search. The figure is our way of telling those apart.

## What this does not show

- **A better planner at fixed $$p$$ and fixed $$h$$.** Search over plans is outside the model until it shows up as a higher $$p$$ or a shorter task. We are not claiming that planning is useless. Our claim is that a planning method which changes neither slot is invisible in the exponent, and a method which shortens the task should be credited with the new $$h$$.
- **Dependent steps.** Equations (1), (3), and (5) use independence. Shared context, a sticky failure, or a tool that breaks for the rest of the episode can push the probability on either side of the product. This note does not give the dependent formula.
- **Aborting on the first rejection.** If a correct step must also be accepted, and there is no retry, the probability of a fully accepted correct trajectory is $$(p\beta)^h$$. That is the numerator of the ratio under Equation (3). It answers whether a trajectory was returned and whether it was correct. Equation (3) answers whether an emitted trajectory was correct. A retry-until-accept policy lives on $$r$$, while an abort-on-reject policy lives on $$p\beta$$, so switching from one base to the other in the middle of an argument changes what is being claimed.
- **Votes, recursion trees, and lattice joins.** Lemma 4.2, Proposition 9.1, and the selector in the proof of Lemma 6.1 are the neighboring objects in *Odds Law* <d-cite key="aksu2026odds"></d-cite>. Equations (4) and (5) are a different object. A majority over whole trajectories needs the vote law. A recursion tree needs the two exponents in Proposition 9.1, not the leaf exponent alone.
- **A ranking of agents.** There is no model call and no benchmark table here, and every number in the text is an evaluation of the closed forms. A mention of WebArena or OSWorld is a reminder that a published accuracy is not yet a base.

The main result of this note is the diagram, with horizon on the horizontal axis and three bases on the vertical axis, together with Equation (6) for the sample budget at which extra tries catch up with a longer task. A paper that reports one success rate can still be asked which curve it was on, and which of $$p$$, $$h$$, $$r$$, or $$q_n$$ it actually moved.
