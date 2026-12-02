---
layout: distill
title: Same Predictions, Opposite Treatment Effects
description: Two synthetic populations have the same distribution of recorded treatments and outcomes, yet treating everyone helps in one population and harms in the other. Any fixed predictor that uses only treatment assignment has identical population performance across these worlds, although scores on finite test samples fluctuate. An exact one-step model shows where the preferred policy reverses and which assumptions determine its worst-case value.
date: 2027-04-30
future: true
htmlwidgets: true
authors:
  - name: Anonymous
bibliography: 2027-04-30-same-predictions-opposite-treatment-effects.bib
toc:
  - name: Which policy would you choose?
  - name: What the predictor can see
  - name: What does it mean to set the input?
  - name: What adding records changes
  - name: What fitting a model changes
  - name: What additional evidence buys
  - name: What an offline policy evaluator would see
  - name: Can a policy have the same value in every world?
  - name: Five questions for a model evaluation
  - name: Scope and conclusion
  - name: Appendix A. Model and response probabilities
  - name: Appendix B. Observed records and prediction scores
  - name: Appendix C. Intervention and individual benefit
  - name: Appendix D. Simulation and fitted models
---

## Which policy would you choose?

Imagine you are handed a clean hospital log with just two columns: whether a patient received treatment, and whether they recovered. The numbers look like a slam dunk: 70% of treated patients recover, compared with 30% of untreated ones.

Tomorrow, you have to make a call: treat everyone, or treat nobody. Which policy do you pick?

If your gut says "obviously treat everyone," hold on. That 40-percentage-point gap is real. What would it tell you about changing the policy? We can construct two worlds that give every possible recorded treatment and outcome pair exactly the same probability—yet treating everyone raises recovery by 28 percentage points in one world and lowers it by 8 in the other.

Imagine using this log to validate an action-conditioned world model before deploying a new policy. Even a predictor that sees only the treatment decision A can reach the Bayes-optimal log loss for that input. Its forecasts would be 70% for treatment and 30% for no treatment in either world. Which action actually works better? The two worlds give opposite answers.

You might recognize the core setup from Section 3, Figure 2 of Pace et al. (2024) <d-cite key="pace2024delphic"></d-cite>, where a bandit example gives the same distribution of logged actions and rewards in two worlds with different optimal actions. Here, we keep the patient mix and treatment-assignment rule fixed, vary only how patients respond through a single parameter λ ∈ [0, 1], and trace how the policy ranking flips—and how much each assumption narrows the answer. Along the way we’ll find a policy whose expected recovery we can pin down even while the sign of the treatment effect is still unknown.

Start at World B, where the policy ranking flips upside down.

Suppose there are two hidden patient types, 0 and 1, split 50/50 in the population. Doctors treat 80% of type 1 patients and only 20% of type 0 patients.

Now look at what happens to recovery under each action in World B:

| Patient type | Recovery without treatment | Recovery with treatment | Effect |
|---|---:|---:|---:|
| Type 0 | 14% | 6% | −8 pp |
| Type 1 | 94% | 86% | −8 pp |

Look closely at that last column: treatment lowers the recovery rate by 8 percentage points within each type. If you treat everyone in World B, the population recovery rate is 0.5 × 6% + 0.5 × 86% = 46%. If you treat nobody, it is 0.5 × 14% + 0.5 × 94% = 54%. Treating nobody wins.

So how on earth did the hospital record a 40-point advantage for treatment?

Look at who got treated. Four-fifths of treated patients are type 1 (who recover at high rates either way), whereas four-fifths of untreated patients are type 0 (who recover at low rates either way):

Treated group: 0.8 × 86% + 0.2 × 6% = 70%

Untreated group: 0.2 × 94% + 0.8 × 14% = 30%

The hospital’s 70% vs. 30% gap isn't measuring the effect of treatment. Selection is strong enough here to reverse the comparison.

## What the predictor can see

Now build World A by keeping the exact same 50/50 patient mix and the exact same treatment rule (20% for type 0, 80% for type 1), and changing only the recovery probabilities.

In World A, treating everyone yields 64.75% recovery, while treating nobody yields 36.75%—a +28 percentage point benefit. Yet the hospital’s observed averages are still 70% and 30%. Even better: half of the entire population gets treated in both worlds, so the joint distribution over (treated, recovered) is identical in both: 35% treated and recovered, 15% treated and did not recover, 15% untreated and recovered, and 35% untreated and did not recover.

Even if you inspect the entire infinite population table of (treatment, outcome), you cannot tell whether you are in World A or World B.

Let λ slide smoothly from 0 (World A) to 1 (World B). Among treated patients, the weights 0.2 and 0.8 cause the type-specific shifts to cancel out:

$$
\begin{aligned}P_\lambda(Y=1\mid A=1) &= 0.2(0.560 - 0.500\lambda)\\ &\quad+ 0.8(0.735 + 0.125\lambda)\\ &= 0.70 + (-0.10 + 0.10)\lambda = 0.70\end{aligned}
$$

When we evaluate policies over the whole population, the weights become 0.5 and 0.5, so the cancellation disappears:

$$
\begin{gathered}E_\lambda[Y(1)] = 0.6475 - 0.1875\lambda,\\ E_\lambda[Y(0)] = 0.3675 + 0.1725\lambda,\\ \text{ATE}(\lambda) = 0.28 - 0.36\lambda\end{gathered}
$$

Figure 1 compares the logged recovery gap with the average treatment effect. Drag the slider below the figure from World A to World B and compare the two policy values in the readout. Their ranking flips at λ = 7/9, where the solid line crosses zero. The dashed line stays at +40 percentage points.

<img class="img-fluid" src="{{ 'assets/img/2027-04-30-same-predictions-opposite-treatment-effects/fig5.svg' | relative_url }}" alt="The observed recovery gap stays at +40 percentage points throughout the family. The treatment effect falls from +28 to −8 and crosses zero at λ = 7/9.">
<div class="caption">Figure 1. The observed recovery gap stays at +40 percentage points throughout the family. The treatment effect falls from +28 to −8 and crosses zero at λ = 7/9.</div>

<iframe title="Hidden mechanism and policy effects" src="{{ 'assets/html/2027-04-30-same-predictions-opposite-treatment-effects/controls.html' | relative_url }}#world" style="width:100%; height:150px; border:0" loading="lazy"></iframe>

## What does it mean to set the input?

Let A be treatment, Y be outcome, and U be hidden patient type. Both treatment assignment and recovery depend on U.

$$
\begin{array}{ccccc}
&& U &&\\
&\swarrow &&\searrow &\\
A &&\longrightarrow&& Y
\end{array}
$$

Typing A = 1 into a predictive model trained on logged records answers a conditional question: what is the recovery rate among patients who actually received treatment? Evaluating an intervention ("treat everyone tomorrow") answers a causal question: what happens when we sever the arrow from U to A and force A = 1 across the population, while keeping U’s original distribution?

In World A, reading the treated group weights the response probabilities by 0.2 and 0.8 (giving 0.70). Assigning treatment to everyone weights them by 0.5 and 0.5 (giving 0.6475). A world model can spit out a number for any input you type in—that doesn't automatically make it the right quantity for a policy decision (Pearl (2009) <d-cite key="pearl2009causality"></d-cite>; Gottesman et al. (2019) <d-cite key="gottesman2019guidelines"></d-cite>).

## What adding records changes

When a model or dataset looks puzzling, the classic ML reflex is: collect more data.

<img class="img-fluid" src="{{ 'assets/img/2027-04-30-same-predictions-opposite-treatment-effects/fig7.svg' | relative_url }}" alt="Left: each point is one simulated association; its line is an approximate 95% Wald interval. Each sample size has 25 replicates. Right: the ranges of population effects compatible with the λ family, the fixed assignment model and consistency alone.">
<div class="caption">Figure 2. Left: each point is one simulated association; its line is an approximate 95% Wald interval. Each sample size has 25 replicates. Right: the ranges of population effects compatible with the λ family, the fixed assignment model and consistency alone.</div>

Suppose the hospital scales up 100x, moving from 100 patients to 10,000. On the left side of Figure 2, the 95% confidence intervals around the observed recovery gap shrink dramatically—from roughly 35 percentage points wide on average to 3.6. That genuinely makes the hospital’s descriptive summary of past patients sharper.

It does nothing to resolve the policy choice. Because every recorded pair (a, y) has the exact same probability in World A and World B, the likelihood function is flat across λ:

$$
L(\lambda) \propto \prod_{a,y} p_\lambda(a,y)^{n_{ay}} = 0.35^{n_{11} + n_{00}} \, 0.15^{n_{10} + n_{01}}
$$

Even with an infinite sample, no amount of data from (A, Y) alone can tell λ = 0 from λ = 1 (Greenland and Robins (1986) <d-cite key="greenland1986identifiability"></d-cite>). You get razor-sharp precision on the wrong target.

## What fitting a model changes

Okay, so maybe more data isn't enough—what if we fit a stronger model?

<img class="img-fluid" src="{{ 'assets/img/2027-04-30-same-predictions-opposite-treatment-effects/fig8.svg' | relative_url }}" alt="Each marker is a fitted estimate from one of five replicates per model and world. Circles use treatment alone. Squares include patient type and standardise over its distribution. The dotted line gives the true effect.">
<div class="caption">Figure 3. Each marker is a fitted estimate from one of five replicates per model and world. Circles use treatment alone. Squares include patient type and standardise over its distribution. The dotted line gives the true effect.</div>

Try asking a simple lookup predictor (trained on A alone) for its forecast when A = 1 versus A = 0 in World B. Its two forecasts differ by about +40 percentage points—completely backwards from the true -8 points.

What if we scale up the model class? In our simulation (five replicates of 50,000 train and 50,000 test patients per world), a frequency table, logistic regression, and a small neural network trained on A alone all averaged roughly 0.611 nats of test log loss in both worlds—close to the Bayes-optimal population benchmark of 0.610864 nats (and 70% threshold accuracy). By standard predictive metrics, the models are doing everything right.

Now give the models access to U and standardize over the population distribution of U. As shown in Figure 3, the frequency-table estimate in World B shifts from ~+40 points to -7.8 points (close to the true -8 points). The takeaway isn't that neural nets fail at prediction—it's that good predictive loss on logged data does not guarantee valid causal policy evaluation without assumptions that identify the intervention.

## What additional evidence buys

Different assumptions narrow the range of plausible treatment effects by different amounts (compare the three intervals on the right of Figure 2):

Consistency alone (no extra assumptions): Since the 35% of patients who were treated and recovered would also succeed under treat-all, and the untreated 50% could add anywhere from 0 to 50 percentage points, treat-all lies in [0.35, 0.85] and treat-none in [0.15, 0.65]. That gives sharp nonparametric ATE bounds of [-0.30, +0.70] (Manski (1990) <d-cite key="manski1990nonparametric"></d-cite>).

Known assignment mechanism + exchangeability given U: Suppose we know the 50/50 split of U and the treatment propensities (0.2 and 0.8), and assume conditional exchangeability given U with positivity, while letting all four response rates vary freely subject to the observed 70% and 30% rates. The compatible effects range from −12.5 to +62.5 percentage points (Appendix A). Even knowing the exact treatment-selection rule leaves the sign open when the type-specific response rates are unknown (Hernán and Robins (2020) <d-cite key="hernan2020whatif"></d-cite>).

The λ mechanism family: Restricting to our linear family narrows the effect to [-8.0 pp, +28.0 pp]. Knowing which side of λ = 7/9 we are on requires domain or experimental evidence—the logged (A, Y) table won't provide it.

## What an offline policy evaluator would see

Suppose we evaluate randomized policies that treat each patient independently with probability q ∈ [0, 1]. For a fixed λ, the expected recovery rate is:

$$
V_\lambda(q) = E_\lambda[Y(0)] + q(0.28 - 0.36\lambda)
$$

For λ < 7/9, the best choice is q = 1 (treat all). For λ > 7/9, it is q = 0 (treat none). Right at λ = 7/9, every q ties.

An offline evaluator that only sees logged actions and rewards gets identical validation evidence on both sides of λ = 7/9. Pace et al. (2024) <d-cite key="pace2024delphic"></d-cite> study variation in state-action value across compatible world models under the name *delphic uncertainty*—uncertainty about which underlying world generated the data, which cannot be reduced merely by gathering more samples under the same logging policy (see also Kausik et al. (2024) <d-cite key="kausik2024offline"></d-cite>).

## Can a policy have the same value in every world?

Here is the twist. Suppose you have to pick a fixed treatment probability q before learning which world in the λ family you are in.

Treat-all (q = 1) guarantees at least 46.00% recovery (its worst case is World B).

Treat-none (q = 0) guarantees only 36.75% recovery (its worst case is World A).

Can randomizing treatment beat both worst-case guarantees? Write out Vλ(q) explicitly:

$$
V_\lambda(q) = 0.3675 + 0.28q + (0.1725 - 0.36q)\lambda
$$

As we move toward World B, treating everyone works less well and treating nobody works better. We control how much weight each action gets. Look at the coefficient on λ: (0.1725 - 0.36q). Set q = 23/48 ≈ 47.92%, and the λ term vanishes completely. At q = 23/48, every single world in this family—World A, World B, and every point in between—gives the exact same expected recovery rate of 301/600 ≈ 50.17%.

Pause and appreciate how strange that is: we still don't know whether treatment helps or hurts, or which world we're in. Yet flipping a coin with probability 23/48 makes the expected policy value invariant across the entire λ family:

$$
\operatorname{Var}_\lambda[V_\lambda(q)] = (0.1725 - 0.36q)^2 \operatorname{Var}(\lambda) = 0 \quad \text{at } q = \frac{23}{48}
$$

This variance is defined for any chosen distribution on λ. It measures disagreement about the policy average, analogous to the between-world term in Theorem 4.2 of Pace et al. (2024) <d-cite key="pace2024delphic"></d-cite>. Individual patient outcomes remain random.

<iframe title="Maximin policy comparison" src="{{ 'assets/html/2027-04-30-same-predictions-opposite-treatment-effects/controls.html' | relative_url }}#policy" style="width:100%; height:490px; border:0" loading="lazy"></iframe>

For a fixed q, the worst world is always an endpoint because value is linear in λ. Increasing q improves the guarantee in World A until the endpoints tie. Beyond that point World B sets the floor, and treating more people lowers it. This makes 23/48 the unique maximin choice among these type-independent policies.

How much of that guarantee comes from the λ family itself? Under weaker assumptions, the worst-case floor at q = 23/48 is lower:

| Compatible worlds | Maximin q | Worst-case recovery at maximin q | Worst-case recovery at q = 23/48 |
|---|---:|---:|---:|
| Consistency alone | 100% | 35.00% | 24.58% |
| Fixed assignment and exchangeability given U | 100% | 43.75% | 30.73% |
| Selected λ family | 23/48 (47.92%) | 50.17% | 50.17% |

All three rows describe the same hospital log. The first two favour treating everyone. Only the selected family gives randomization the higher guarantee.

## Five questions for a model evaluation

When evaluating a predictor, world model, or offline policy, keep five distinct questions separate so you don't let a good score on one answer a different question:

| Question | What would you check in an offline evaluation? |
|---|---|
| How well does the model predict a recorded outcome? | Score its probabilities on held-out records from the target distribution. The observed table sets the Bayes-optimal score for A-only predictors. |
| How different are the recorded groups? | Compare conditional outcome rates across the logged actions. Here they are 70% and 30%, a +40 pp association. |
| What would the population outcome rate be under treatment? | Specify the intervention and justify identification. Here we could measure U and adjust for it, given conditional exchangeability, consistency and positivity. |
| Which of two policies gives more favourable outcomes? | Name the reward, policies and target population. For a policy tailored to patient features, evaluate each action for the people who would receive it. |
| What fraction of a patient type would benefit individually? | Specify or bound the joint distribution of the two potential outcomes within that type. Each patient is observed under only one action. |

Even if we know the exact marginal means for type 1 patients in World A at λ = 0—0.735 under treatment and 0.480 without treatment—the fraction who benefit individually (succeed under treatment and fail without it) depends on how the two potential outcomes are coupled. Its sharp bounds are [max(0, 0.735 - 0.480), min(0.735, 1 - 0.480)] = [0.255, 0.520]. A shared latent threshold gives 0.255, whereas independent draws give 0.3822 (Oberst and Sontag (2019) <d-cite key="oberst2019counterfactual"></d-cite>). Marginal averages alone don't lock in individual-level coupling.

## Scope and conclusion

If your goal tomorrow is simply to forecast recovery rates under current hospital practice, the 70% and 30% figures (and a well-calibrated predictor of Y given A) are genuinely useful.

The moment you want to change practice—treat everyone, treat nobody, or deploy an offline policy—you have to ask who is represented in each prediction and what changes when you intervene. In World B, standardizing over the same patient mix turns an apparent +40-point advantage into an 8-point loss.

For offline RL and world-model evaluations, state the exact policy-value claim alongside its identifying evidence: what reward and population matter, how logged actions were chosen, and how much the policy ranking shifts across compatible mechanisms. Held-out predictive loss still measures forecasting skill—it just isn't a free pass for causal decisions. Moving from a single step to multi-step sequential decisions adds even more moving parts as treatment, health, and selection evolve over time.

## Appendix A. Model and response probabilities

Let U ∼ Bernoulli(0.5). Set P(A=1 ∣ U=0) = 0.2 and P(A=1 ∣ U=1) = 0.8. For each (a, u), let m(a, u, λ) linearly interpolate between the World A and World B entries below. Draw an independent uniform threshold τ ∼ Uniform(0, 1) and set Y(a) = 1{τ < m(a, U, λ)}. Sharing τ across actions is needed only for the specific joint potential-outcome coupling in Appendix C.

| World and policy | Type 0 | Type 1 | Rate among patients observed at that treatment | Population rate under policy |
|---|---:|---:|---:|---:|
| A, treat nobody | 0.255 | 0.480 | 0.30 | 0.3675 |
| A, treat everyone | 0.560 | 0.735 | 0.70 | 0.6475 |
| B, treat nobody | 0.140 | 0.940 | 0.30 | 0.5400 |
| B, treat everyone | 0.060 | 0.860 | 0.70 | 0.4600 |

As functions of λ ∈ [0, 1]:

Type 0: Pλ(Y(0)=1 ∣ U=0) = 0.255 - 0.115λ, Pλ(Y(1)=1 ∣ U=0) = 0.560 - 0.500λ.

Type 1: Pλ(Y(0)=1 ∣ U=1) = 0.480 + 0.460λ, Pλ(Y(1)=1 ∣ U=1) = 0.735 + 0.125λ.

Letting x = P(Y=1 ∣ A=1, U=0) and t = P(Y=1 ∣ A=0, U=1) vary over [0,1]² gives:

$$
\text{ATE} = \frac{1}{4} + \frac{3}{8}(x - t)
$$

This spans [−12.5 pp, +62.5 pp]. The other two response rates are 7/8 − x/4 for treated type 1 and 3/8 − t/4 for untreated type 0. All four probabilities are valid throughout the unit square. Opposite corners attain both bounds.

## Appendix B. Observed records and prediction scores

| Treatment | Recovered | Did not recover | Row total |
|---|---:|---:|---:|
| Treated | 35% | 15% | 50% |
| Untreated | 15% | 35% | 50% |

Each cell gives a share of the whole population. For prediction using only A, the Bayes-optimal probabilities are 0.70 for A=1 and 0.30 for A=0 across all λ:

Expected Brier score: 0.7 × 0.3 = 0.21

Expected log loss: -0.7ln(0.7) - 0.3ln(0.3) ≈ 0.610864 nats

Threshold accuracy (at 0.5): 70%

## Appendix C. Intervention and individual benefit

In World A (λ = 0), the treated group is 80% type 1, giving 0.8 × 0.735 + 0.2 × 0.560 = 0.70. Under treat-all, the population mix stays 50/50, giving 0.5 × 0.735 + 0.5 × 0.560 = 0.6475.

For type 1 patients in World A at λ = 0, the marginal success probabilities are 0.735 under treatment and 0.480 without treatment. The individual benefit probability P(Y(1)=1, Y(0)=0 ∣ U=1) lies in [0.255, 0.520]:

Shared threshold τ: 0.255

Independent draws: 0.735 × (1 - 0.480) = 0.3822

## Appendix D. Simulation and fitted models

Sample-size sweep: 25 replicates at each sample size N ∈ {100, 1,000, 10,000, 100,000}, computing treated-minus-untreated differences and approximate 95% Wald intervals from observed cell counts.

Model comparison: 5 replicates per world, each with 50,000 train and 50,000 test examples. Frequency tables, logistic regression, and a 16-unit tanh MLP (full-batch Adam, 400 steps, learning rate 0.05, β₁ = 0.9, β₂ = 0.999, ε = 10⁻⁸) were fit with features A alone or (A, U, A × U) and standardized over the empirical distribution of U. Logistic regression used 25 Newton steps with a 10⁻⁹ diagonal stabilizer; frequency cells used (successes + 0.5) / (count + 1).

Seeds: NumPy generator seed 20270430 + 1000r + w for replicate r ∈ {0,…,4} and world w ∈ {0,1}; network initialization seed 20270430 + r.

[Replication code and results (ZIP)]({{ 'assets/html/2027-04-30-same-predictions-opposite-treatment-effects/reproduction.zip' | relative_url }})

- Outcome rates — [PDF]({{ 'assets/img/2027-04-30-same-predictions-opposite-treatment-effects/fig1.pdf' | relative_url }}) · [SVG]({{ 'assets/img/2027-04-30-same-predictions-opposite-treatment-effects/fig1.svg' | relative_url }}) · [PNG]({{ 'assets/img/2027-04-30-same-predictions-opposite-treatment-effects/fig1.png' | relative_url }})
- Effect across worlds — [PDF]({{ 'assets/img/2027-04-30-same-predictions-opposite-treatment-effects/fig5.pdf' | relative_url }}) · [SVG]({{ 'assets/img/2027-04-30-same-predictions-opposite-treatment-effects/fig5.svg' | relative_url }}) · [PNG]({{ 'assets/img/2027-04-30-same-predictions-opposite-treatment-effects/fig5.png' | relative_url }})
- Sample sizes — [PDF]({{ 'assets/img/2027-04-30-same-predictions-opposite-treatment-effects/fig7.pdf' | relative_url }}) · [SVG]({{ 'assets/img/2027-04-30-same-predictions-opposite-treatment-effects/fig7.svg' | relative_url }}) · [PNG]({{ 'assets/img/2027-04-30-same-predictions-opposite-treatment-effects/fig7.png' | relative_url }})
- Model fits — [PDF]({{ 'assets/img/2027-04-30-same-predictions-opposite-treatment-effects/fig8.pdf' | relative_url }}) · [SVG]({{ 'assets/img/2027-04-30-same-predictions-opposite-treatment-effects/fig8.svg' | relative_url }}) · [PNG]({{ 'assets/img/2027-04-30-same-predictions-opposite-treatment-effects/fig8.png' | relative_url }})
