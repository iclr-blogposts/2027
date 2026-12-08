---
layout: distill
title: Check your LLM-judge audit once, or twenty times?
description: Teams that audit an LLM judge with human labels often watch a running confidence bound and stop as soon as it clears their bar. In a simulation built on a published anytime-valid risk control method, checking a fixed-sample bound 20 times instead of once raised the rate of passing a judge that fails the bar from 4.5% to 17.6%. We price the valid ways to check repeatedly, in labels and in good judges left unpassed.
date: 2027-04-30
future: true
htmlwidgets: true
hidden: false

authors:
  - name: Anonymous

bibliography: 2027-04-30-judge-audit-looks.bib

toc:
  - name: The decision
  - name: What Xu et al. propose
  - name: The audit we simulate
  - name: What 20 looks do to a fixed-sample bound
  - name: Why a betting bound does not care how often you look
  - name: The price list for checking 20 times
  - name: Is the price anytime validity or the bet size?
  - name: Agreement hides rare failures
  - name: Notes from reproducing the anchor paper
  - name: Running each option
  - name: What to do
  - name: Related work
  - name: Limitations
---

## The decision

An LLM judge grades your agent's outputs. Before you trust its scores, you want to know how often it disagrees with a careful human <d-cite key="zheng2023judging"></d-cite>. So you pay for human labels on a sample of items and compute an upper confidence bound on the judge's error rate. If the bound sits under your bar, the judge passes.

Labels do not arrive all at once. They come in batches, there is a dashboard, and after the first 50 labels someone asks how it looks. They ask again after 100. The obvious rule is to stop the moment the bound clears the bar: labels cost money, and the judge looks fine.

That repeated peeking invalidates a fixed-sample confidence bound is classic in clinical trials and A/B testing <d-cite key="armitage1969repeated,johari2022always"></d-cite>, and recent papers have quantified the damage on LLM benchmarks <d-cite key="sneiderman2026fixedn,khosravi2026rank"></d-cite>. Earlier ICLR blogposts make the case for statistical rigor in evaluation <d-cite key="ivanova2025towards,mustahsan2026rigor"></d-cite>, and the 2025 post recommends exact Clopper-Pearson intervals, which work well when you commit to a single sample size up front. What is missing for practitioners is a concrete price list for the alternative: if you *do* want to check the dashboard after every batch of 50 labels, which valid stopping rule should you pick, and how much does each one cost in extra labels and missed good judges? Classical group sequential designs and modern betting bounds both fix the peeking inflation, but they make very different demands on how you run the audit.

We anchor the example in Xu, Karampatziakis and Mineiro <d-cite key="xu2024active"></d-cite>, whose method gives the anytime-valid bound used below.

## What Xu et al. propose

Their starting point is a risk-controlling prediction set <d-cite key="bates2021distribution"></d-cite>. A model outputs sets of candidate answers whose size is set by a threshold $$\beta$$, and each threshold has a risk $$\rho(\beta)$$, for example the rate at which the set misses the right answer. The goal is to pick a threshold whose risk is at most a target $$\theta$$, with probability at least $$1 - \alpha$$. The original recipe does this once, on a calibration set whose size is fixed before any data is seen.

Xu et al. make three changes, and each one maps onto the judge audit in this post.

1. **Anytime validity.** Data arrives one point at a time. For every candidate threshold on a grid they run a betting game against the claim that its risk exceeds $$\theta$$, and they certify a threshold once that game's wealth reaches $$1/\alpha$$. Because the guarantee comes from Ville's inequality, it holds at every step at once: you can deploy the best certified threshold whenever you like, and stopping early costs nothing in validity.
2. **Active labeling.** Labels are expensive, so each incoming point is labeled only with some probability $$q(x)$$, chosen so that the expected labeling rate stays under a budget. Losses on labeled points are reweighted by $$1/q(x)$$, which keeps every bet fair.
3. **Predictors.** A model of the conditional risk acts as a control variate. It reduces the variance of each bet, so the wealth of a safe threshold grows faster and it gets certified with fewer labels. The paper characterizes the best labeling policy and predictor and bounds how much predictor error slows the wealth down.

Their experiments, on simulated and real data, show the active policies certifying useful thresholds with fewer labels than labeling at random.

A judge audit is the simplest instance of this setup. There is one "set", the judge's verdict. The loss on an item is 1 when the judge disagrees with the human. Every item that reaches a human is labeled, so $$q = 1$$, and there is no predictor. That stripped-down version is enough to answer the question of this post, because anytime validity is the part that decides how often you may look. The two features we switch off come back at the end, where rare failures make random labeling expensive. We reimplemented the method, reproduced one of the paper's published results, and then used the certified bound to audit a simulated judge.

## The audit we simulate

Each labeled item gives one bit: did the judge disagree with the human? The judge's true error rate is $$e$$. The bar is $$\theta = 0.10$$, the confidence level is 95%, and the budget is at most 1,000 labels. Checking 20 times means looking after every 50 labels and stopping at the first look where the bound is at or below 0.10. Checking once means looking only at 1,000.

We simulated 5,000 audits for each true error rate between 0.04 and 0.12. Every method sees the same 5,000 label sequences, so any difference between two methods comes from the methods themselves and not from the luck of the draw. No model is called. The subject is the statistics of the decision, not any particular judge.

Two mistakes matter. If $$e \geq 0.10$$ and the audit passes the judge, that is a wrong pass, and a 95% bound promises it happens at most 5% of the time. If $$e < 0.10$$ and the audit ends without a pass, the labels were spent and no decision was made.

## What 20 looks do to a fixed-sample bound

Our fixed-sample bound is the exact Clopper-Pearson upper bound <d-cite key="clopper1934use"></d-cite>. Checked once at 1,000 labels, it passes a judge whose error sits exactly at the bar in 4.5% of audits, inside the promised 5%. Checked 20 times on the same label sequences, it passes that judge in **17.6%** of audits.

{% include figure.liquid path="assets/img/2027-04-30-judge-audit-looks/fig1_once_vs_20.png" class="img-fluid" %}
<div class="caption">
Figure 1. A: share of 5,000 audits that pass a judge whose true error is at or above the 10% bar, with 95% intervals. B: one audit of a judge with error exactly 0.10. The fixed-sample bound touches the bar at look 9 and the audit stops. The betting bound of Xu et al. never reaches it.
</div>

Looking more often makes it worse: checking after every single label passes that judge in 27.4% of audits (Figure 2).

The excess does not go away when the judge is clearly worse than the bar. At a true error of 0.12, checking once never passed the judge in 5,000 audits. Checking 20 times passed it 2.6% of the time.

Nothing is wrong with Clopper-Pearson itself; it simply assumes a single sample size fixed in advance. Every extra look gives a noisy running estimate another chance to dip under 0.10, and a stopping rule that halts on the first dip locks in those lucky dips as passes (as in Figure 1B, where the bound touches the threshold once at look 9 and terminates).

<div class="l-page">
  <iframe src="{{ 'assets/html/2027-04-30-judge-audit-looks/looks-slider.html' | relative_url }}" frameborder='0' scrolling='no' height="600px" width="100%" title="How the number of looks changes the audit"></iframe>
</div>
<div class="caption">
Figure 2. Interactive. Choose the judge's true error and how many times the bound is checked. A: one simulated audit, with the point where each bound first clears the bar. B: pass rates over all 5,000 audits. At the bar, fixed-sample wrong passes rise from 4.5% with one look to 17.6% with 20 and 27.4% when checked after every label; the betting bound stays at 2.8% for every schedule. A table view is below the figure.
</div>

## Why a betting bound does not care how often you look

The betting bound works differently. For each candidate error level $$\theta'$$, picture a gambler who bets, one label at a time, that the error is below $$\theta'$$. Their wealth after $$t$$ labels is

$$
K_t(\theta') = \prod_{i=1}^{t} \big(1 + \lambda_i (\theta' - r_i)\big)
$$

where $$r_i$$ is 1 when the judge was wrong on item $$i$$, and the bet size $$\lambda_i$$ is chosen from earlier labels only. The gambler wins a little on every label the judge gets right and loses more on every label it gets wrong. If the true error is at least $$\theta'$$, the bets lose money on average, and the wealth is a nonnegative supermartingale. Ville's inequality <d-cite key="ville1939etude,howard2021time"></d-cite> then caps the probability that it ever reaches $$1/\alpha$$, at any time, at $$\alpha$$.

The certified bound is the smallest grid value of $$\theta'$$ whose wealth has reached $$1/\alpha$$, with every larger grid value reached as well. Because the guarantee covers every time at once, the certified bound can only move down: a pass at look 9 is still a pass at look 20. In our simulation, checking the Xu et al. bound once, 20 times or after every single label passed exactly the same audits. At the bar, that was 2.8% of them.

## The price list for checking 20 times

Fixing the 17.6% false-pass rate is straightforward; the practical question is what each valid alternative costs in sample efficiency and statistical power. We compared five valid options on the exact same 5,000 label sequences.

- **Clopper-Pearson at $$\alpha/20$$.** Split the 5% evenly across the 20 looks (Bonferroni).
- **Group sequential, Pocock** <d-cite key="pocock1977group"></d-cite>. Use one nominal level at every look, set so that the exact probability of any wrong pass over all 20 looks is 5%. For this binomial audit, the per-look level is 1.08% and the exact size is 4.99%.
- **Group sequential, O'Brien-Fleming** <d-cite key="obrien1979multiple,lan1983discrete"></d-cite>. Spend very little of the 5% early and most of it late, through a Lan-DeMets spending function. Exact size 4.53%.
- **Xu et al. betting bound**, as above.
- **Waudby-Smith and Ramdas betting** <d-cite key="waudbysmith2024estimating"></d-cite>. The same wealth construction with their predictable plug-in bet size, testing the bar directly.

| Method | What must be fixed in advance | Wrong passes at e = 0.10 | Passes at e = 0.08 by 1,000 labels | Mean labels at e = 0.04 | Mean labels at e = 0.06 |
| --- | --- | --- | --- | --- | --- |
| Clopper-Pearson, once | the sample size | 4.5% | 70.6% | 1,000 | 1,000 |
| Clopper-Pearson, 20 looks (invalid) | nothing | 17.6% | 81.3% | 105 | 203 |
| Clopper-Pearson at $$\alpha/20$$ | the number of looks | 1.0% | 32.1% | 206 | 438 |
| Group sequential, Pocock | number and spacing of looks | 4.8% | 55.9% | 151 | 311 |
| Group sequential, O'Brien-Fleming | maximum labels and spending rule | 4.3% | 67.0% | 304 | 463 |
| Xu et al. betting | nothing | 2.8% | 34.2% | 174 (149) | 388 (364) |
| Waudby-Smith and Ramdas betting | nothing | 3.5% | 30.7% | 166 (142) | 399 (377) |

Mean labels count audits that never pass as 1,000. For the betting bounds, the number in parentheses is the cost when you check after every label instead of every 50.

{% include figure.liquid path="assets/img/2027-04-30-judge-audit-looks/fig2_cost_of_validity.png" class="img-fluid" %}
<div class="caption">
Figure 3. A: how often each valid method passes a judge that truly meets the bar, within 1,000 labels. B: mean labels collected when checking every 50 labels. Checking once always uses 1,000.
</div>

Three results stand out.

**If you can commit to a schedule, a group sequential design is close to free.** O'Brien-Fleming passes a judge with 8% error in 67.0% of audits, against 70.6% for a single check at 1,000 labels, and it still stops early on clearly good judges. Among valid methods checked every 50 labels, Pocock stops earliest on good judges (151 labels at 4% error), and it gives up more power near the bar.

**Anytime-valid bounds pay near the bar.** Both betting bounds pass a judge with 8% error in about a third of audits, roughly half the rate of a single check. On clearly good judges they hold their own: 174 labels at 4% error for Xu et al. when checking every 50 labels, and 149 when checking after every label.

**Bonferroni gets the worst of both.** It has the least power near the bar, and it is not the cheapest on good judges either.

What the betting bounds buy in exchange for that lower power is operational freedom: you do not have to commit to a schedule in advance. You can inspect the bound after every single label, pause or resume whenever you want, change batch sizes mid-audit, or extend the labeling budget past 1,000 without invalidating the 5% guarantee. Group sequential designs trade away that flexibility: their stopping boundaries assume either fixed look spacing (Pocock) or a pre-committed maximum sample size and spending rule (O'Brien-Fleming), so an unplanned extra look breaks the formal guarantee.

## Is the price anytime validity or the bet size?

While reimplementing the Xu et al. bet size, we noticed that its denominator, $$\sum \xi + \sum \xi^2$$ with $$\xi = \theta' - r$$, turns negative after early losses. That flips the bet size positive and pushes it to its cap right after the gambler loses. The bound stays valid, because the bet is chosen before the next label is seen, but it looked like a way to waste wealth. We reran with the bet set to zero whenever $$\sum \xi \leq 0$$. Pass rates moved by at most 0.06 percentage points. Testing the single hypothesis $$e \geq 0.10$$, instead of a full grid of candidate levels, changed nothing at this resolution. The Waudby-Smith and Ramdas bet size gives nearly the same power.

In this setting, then, the power gap relative to a single look is not a quirk of one paper's bet-size formula; it is the price of uniform validity across arbitrary stopping times rather than 20 pre-scheduled ones. We only tested two plug-in bet rules here; mixture or online Newton step bets may recover part of that gap.

## Agreement hides rare failures

Even with a valid stopping rule, *what* you audit matters more than *when* you peek. Suppose 5% of agent outputs are true failures, the judge falsely flags 3% of good outputs, and it misses 40% of true failures. Its overall agreement with humans is 95.2%, so an audit targeting overall error under 10% passed this judge in all 5,000 runs (taking 234 labels on average under the Xu et al. bound).

Ask instead whether the judge misses at most 20% of true failures, and the answer changes. Labels bought at random land only about 50 of 1,000 on true failures. No valid method passed this judge on that question. Even a judge that does meet the bar (10% misses) was passed by the Xu et al. bound in only 24.2% of audits. Meanwhile, checking Clopper-Pearson 20 times passed a judge sitting exactly at the 20% bar 9.3% of the time.

This is the exact bottleneck Xu et al. designed active risk control to address: steering human labels toward the slice where failures actually live. Random sampling paired with an anytime-valid bound is statistically honest, but painfully slow on rare failure slices.

## Notes from reproducing the anchor paper

We reimplemented the simulation in Section 4.1 of Xu et al. by reading the authors' released code. The final bound for the label-everything baseline after 2,500 labels came out at 0.5834 over 100 seeds, against a published value of about 0.584 read from the figure.

One detail matters for anyone who builds a dashboard on this method. At each step, the released simulation records the next candidate the bound is testing, which sits one grid step below what has actually been certified. In 599 of 600 runs, the final logged value was exactly one grid step (1/99) below the certified value. Scored against the logged value, the bound fell below the true optimum in 4.0% of runs; scored against the certified value, in 2.2%. Both are under 5%, and the paper's comparisons between methods are unaffected, but a plot of the logged value overstates progress. Plot what has been certified.

## Running each option

The group sequential designs come down to a lookup table. At each look, compare the number of judge errors seen so far with the largest count that still passes. The cutoffs below are exact for this audit: a bar of 10%, a 95% guarantee, and a look every 50 labels up to 1,000.

| Look | Labels | Largest error count that passes: Pocock | O'Brien-Fleming | Bonferroni | Naive Clopper-Pearson (invalid if repeated) |
| --- | --- | --- | --- | --- | --- |
| 1 | 50 | 0 | none | none | 1 |
| 2 | 100 | 3 | none | 2 | 4 |
| 4 | 200 | 10 | 4 | 8 | 12 |
| 6 | 300 | 18 | 13 | 15 | 21 |
| 10 | 500 | 34 | 32 | 31 | 38 |
| 15 | 750 | 56 | 57 | 52 | 61 |
| 20 | 1,000 | 78 | 82 | 73 | 84 |

The table makes the trade visible. O'Brien-Fleming refuses to pass anything in the first 100 labels and is nearly as lenient as a single look by the end. Pocock is the other way around. The last column shows where peeking goes wrong: at every look the naive cutoff is the most lenient, and an audit that gets 20 chances to meet it will often get lucky once. The code that computes these cutoffs for other bars, budgets and schedules is in the repository.

The betting bound needs no table. This is the whole test, with the Waudby-Smith and Ramdas bet size; on our label sequences it reproduces the 3.5% and 30.7% in the price list exactly.

{% highlight python %}
import math

def betting_audit(labels, theta=0.10, alpha=0.05):
    """labels: 0/1 per human-labeled item, 1 = the judge disagreed with the human.
    Returns how many labels it took to certify error < theta, or None."""
    log_wealth, total, sq, lam = 0.0, 0.0, 0.25, 0.0
    cap = 0.5 / (1 - theta)
    for t, r in enumerate(labels, start=1):
        log_wealth += math.log1p(lam * (theta - r))  # bet was fixed before r arrived
        if log_wealth >= math.log(1 / alpha):
            return t                                 # valid at any stopping time
        mean_prev = (0.5 + total) / t
        total += r
        sq += (r - mean_prev) ** 2
        var = sq / (t + 1)
        lam = min(math.sqrt(2 * math.log(1 / alpha) / (var * t * math.log(t + 1))), cap)
    return None
{% endhighlight %}

You can call it after every label, every batch or whenever someone asks. The answer depends only on the labels, never on when you checked.

## What to do

- **One review at the end, with the sample size fixed in advance.** Use a fixed-sample bound such as Clopper-Pearson and look once.
- **A schedule you will actually keep**, for example 50 labels a week up to a known maximum. Use a group sequential design. O'Brien-Fleming keeps almost all of the single-look power; Pocock stops sooner on clearly good judges.
- **A live dashboard, labels arriving whenever, a budget that may grow, or monitoring that continues after launch.** Use an anytime-valid betting bound and report the certified value. Expect it to need noticeably more labels to pass a judge that is only just under the bar.
- **Never** recompute a fixed-sample interval at every look and stop when it clears.
- **Audit the slice you care about**, not overall agreement, and put labels where the failures are.

## Related work

Statistical practice for LLM evaluation has improved quickly. Miller <d-cite key="miller2024adding"></d-cite> brings standard errors, clustering, pairing and power analysis to evals, and the 2025 ICLR blogpost by Ivanova et al. <d-cite key="ivanova2025towards"></d-cite> reanalyzes a published result with exact intervals and tests. Both assume one look at a fixed sample size.

Several 2026 papers bring anytime-valid inference to LLM evaluation. Sneiderman <d-cite key="sneiderman2026fixedn"></d-cite> shows that peeked fixed-sample intervals on benchmark scores miscover by up to 29.3 times the nominal level, and proposes an empirical-Bernstein confidence sequence at the cost of intervals 1.7 to 3.4 times wider. Khosravi and Huo <d-cite key="khosravi2026rank"></d-cite> build anytime-valid leaderboards and find fixed-sample rank sets wrong in 30% to 51% of monitored runs. Hsu and Shekhar <d-cite key="hsu2026efficient"></d-cite> and Zhou et al. <d-cite key="zhou2026celeus"></d-cite> use confidence sequences and e-processes to stop benchmark evaluation early with valid coverage. Gao et al. <d-cite key="gao2026anytime"></d-cite> use LLM judges to steer adaptive human auditing and build anytime-valid confidence sequences for the mean of the human labels, stopping at a target width. Arviv et al. <d-cite key="arviv2026stop"></d-cite> take the classical route, stopping evaluations early with a Pocock group sequential design, without comparing it to anytime-valid methods. Pilditch <d-cite key="pilditch2026knowing"></d-cite> stops evaluations once a Bayesian credible interval is precise or stable enough. Closest to our setting, Li <d-cite key="li2026drifted"></d-cite> runs a betting e-process on the gap between an LLM judge and human labels to tell judge drift from product drift.

This post differs in two ways. It targets a single pass-or-fail decision about a judge, not an interval on a score or a ranking. And it puts both families of fixes, planned group sequential designs and betting bounds, on identical label streams, reporting wrong passes alongside the labels and power each one costs.

## Limitations

Labels are independent, the judge does not change during the audit, and human labels are treated as correct. Items are labeled at random. We used one bar, one confidence level, one budget and equally spaced looks. The group sequential boundaries are exact for this binomial setting but assume the planned look sizes. The betting bound is computed on a grid with step 0.01, which makes it slightly conservative. The settings are illustrative. Real audits have label noise, drifting judges and correlated items, and each of those deserves its own check.

Code and results: [anonymous repository](https://github.com/hamsau/judge-audit-looks).
