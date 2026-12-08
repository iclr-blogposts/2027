---
layout: distill
title: "Where Does the Ruler Come From? Measuring AI Progress Over Time"
description: "We compare how METR, Epoch, Artificial Analysis, and Arena measure AI progress over time. Stress tests on historical ECI and METR show a stable broad rise but sensitive acceleration multipliers. Anchors do not drive that sensitivity, and METR’s temporal acceleration remains less settled."
date: 2027-04-30
future: true
htmlwidgets: true
hidden: true

authors:
  - name: Anonymous

bibliography: 2027-04-30-measuring-ai-progress.bib

toc:
  - name: Why we need a ruler for AI progress
  - name: What a good ruler should do
  - name: Where each ruler comes from
    subsections:
      - name: METR time horizons and capability index
      - name: Epoch Capabilities Index
      - name: Artificial Analysis Intelligence Index
      - name: Artificial Analysis Progress Index
      - name: Arena text ratings
  - name: The rulers side by side
  - name: Stress-testing two rulers
    subsections:
      - name: Changing the anchors
      - name: Changing the response curve
      - name: Removing benchmarks and task families
      - name: Changing the trend window
      - name: Looking from earlier dates
      - name: A closer look at METR's time axis
  - name: What survives and what does not
  - name: What each ruler needs next
  - name: Appendix

_styles: >
  .readbox {
    border: 1px solid rgba(0, 0, 0, 0.15);
    border-radius: 6px;
    padding: 0.8em 1.2em;
    margin: 1.2em 0;
  }
---

## Why we need a ruler for AI progress

“Roughly 2-3x faster” is a claim worth understanding. Epoch uses it to describe reasoning-model progress, while adding that “we cannot pin down a precise growth rate” <d-cite key="denain2026accelerated"></d-cite>. We appreciate that caution. Faster along which scale, across which models, and over which dates?

Individual benchmarks cannot carry a long history by themselves. As models improve, tests lose headroom <d-cite key="ho2025rosetta"></d-cite>. Replacing an easy test with a harder one helps distinguish current systems. It leaves a measurement problem. How much progress separates success on the old test from success on the new one?

A progress chart can move many decisions. Forecasting, policy, safety planning, and investment all need assumptions about the rate. A shorter doubling time leaves less time to prepare. We therefore need to distinguish a steeper trend from a change in the ruler used to draw it.

We put one question to each method. **Where does the ruler come from, and what keeps it the same over time?** Then we stress-test historical ECI and METR horizons. The broad rise survives the tested component and response-curve changes. ECI’s speed-up has stronger directional evidence than its precise multiplier. METR’s temporal acceleration is suggestive, with a bootstrap interval that includes no change.

**The rise is stable. The multiplier moves.**

## What a good ruler should do

A useful ruler needs properties we can explain without reading its fitting code.

- **Interpretability.** Its unit means something we can picture, or its limits are plain.
- **Continuity.** A score from 2023 remains comparable with a score from 2027.
- **Headroom.** New frontier systems remain distinguishable as older tests become easy.
- **Breadth.** The measure covers the abilities relevant to our question.
- **Stability.** Reasonable choices preserve the conclusions we draw.
- **Checkability.** Others can inspect the inputs, reproduce the fit, and understand its maintenance cost.

These goals pull against each other. A fixed test is easy to read until models reach its ceiling. A changing suite keeps headroom but needs a connection across generations. Human work time is familiar, and measuring it requires baselines or estimates. A fitted ability scale avoids that duration calibration, while leaving the practical meaning of a point to be established.

A rate is built from choices. Someone selects models and tests, sets zero and one unit, chooses how performance becomes a scale, and decides which models count as the frontier. We keep those choices separate below. A connection between old and new evaluations can hold even when another modeling choice changes the slope.

## Where each ruler comes from

### METR time horizons and capability index

METR’s familiar ruler starts with human task duration. For each agent, it fits an S-shaped success curve against log human time. The **50% time horizon** is the duration where that fitted curve reaches halfway success under the evaluated task distribution <d-cite key="kwa2025measuring"></d-cite>. Dates enter later, when horizons are plotted against agent release dates.

A horizon is not a delegation guarantee. It summarizes a task distribution rather than promising reliable completion of every shorter task <d-cite key="kwa2026thlimitations"></d-cite>. The evaluated agent includes its tools, scaffold, and budget, so the trend also reflects those configurations.

METR changes its suite to preserve headroom. TH1.1 expands the earlier tasks. TH2 adds optimization, judgment, continual-learning, and research tasks, and introduces several score-time thresholds per task <d-cite key="metr2026th11,metr2026th2"></d-cite>. Its announcement describes a pooled headline fit with TH1.1. In principle, systems evaluated on both suites can connect them.

METR also publishes the **METR Capability Index**, or MCI, which fits ability from task results. Its anchors sit 633 points apart, the number of days between their releases <d-cite key="metr2026th2"></d-cite>. Task results determine ability. Dates set the displayed gap and enter trend comparisons.

MCI complicates a simple acceleration story. METR reports no strong acceleration or deceleration, with an October 2025 frontier slope-change estimate of 1.10x and interval 0.59 to 1.91. Its Anthropic comparison gives 1.26x for MCI and cites 1.50x for ECI. Those comparisons use different targets and trend conventions, so their gap does not isolate the ruler.

### Epoch Capabilities Index

Epoch’s ECI connects overlapping benchmark results. It normalizes aggregate scores, estimates each model’s capability, and estimates each benchmark’s difficulty and discrimination <d-cite key="epoch2026ecidocs,ho2025rosetta"></d-cite>. Models evaluated on both older and newer benchmarks help connect the generations.

Item response theory, or IRT, estimates ability and test difficulty together. Imagine high-jump bars with unknown heights. Athletes who attempt overlapping sets of bars help us infer both their abilities and the bars’ relative heights.

ECI’s anchors set its displayed zero and unit. Claude 3.5 Sonnet receives 130 and GPT-5 receives 150. Epoch says absolute scores have no meaning by themselves and intends equal point gaps to represent equal capability increments <d-cite key="epoch2026ecidocs"></d-cite>. That intention depends on the fitted response model.

The November 2026 Bayesian refit changes more than the units. It introduces a Beta likelihood, benchmark-specific noise, and revised identification and inclusion rules. Epoch describes the rate changes as mainly a scale change, while also discussing prior sensitivity and uncertainty <d-cite key="alvarez2026ecibayesian"></d-cite>. Our historical tests below concern the earlier estimator.

### Artificial Analysis Intelligence Index

Artificial Analysis’s Intelligence Index compares current models using a named evaluation and weighting scheme. Replacing saturated evaluations restores differentiation at the frontier <d-cite key="aa2026iimethod,aa2026v41"></d-cite>.

AA says scores from different versions are unsuitable for long-run comparison <d-cite key="aa2026pimethod"></d-cite>. Even scoring corrections matter, so comparisons should identify the exact scoring version. This is a contemporary comparison product. AA builds a separate ruler for history.

### Artificial Analysis Progress Index

AA’s Progress Index addresses continuity directly. It includes retired and non-index evaluations in one IRT fit, connecting models through shared evaluation tasks <d-cite key="aa2026pimethod,aa2026v5"></d-cite>.

AA-run evaluations give control over execution, while the fit still makes consequential choices. It combines task-level items with aggregate legacy evaluations, weights benchmarks equally per model, and represents models by their highest-scoring effort variant. Its pages describe empirical prior selection, but the full prior settings and generation-linking diagnostics needed for our proposed audit are unavailable in the reviewed material <d-cite key="aa2026pimethod"></d-cite>.

### Arena text ratings

Arena works like chess ratings built from votes. Users compare two responses, and a Bradley-Terry model jointly estimates ratings that explain their preferences. The documented method replaces online Elo, which showed considerable variability <d-cite key="chiang2023btleaderboard,chiang2024chatbotarena"></d-cite>.

Overlapping comparisons connect old and new models. Rating differences determine predicted head-to-head preferences under the model, while a reference fixes the offset <d-cite key="fastchat2024ratingsystems,arena2025opendata"></d-cite>. If a new cohort mostly meets itself, the connection to older models becomes harder to check.

Preference is a legitimate target, but its meaning depends on who votes and what they value. Correctness, usefulness, instruction following, and presentation can all contribute. Style adjustment changes the conditional target rather than causally removing irrelevant style. In a published analysis, Grok-2-mini moves from rank 6 to 18 with style control <d-cite key="li2024stylecontrol"></d-cite>. The choice of target changes the ranking.

## The rulers side by side

Each ruler buys a different combination of interpretability, continuity, and headroom. The table returns to our guiding question and identifies a concrete next check for each design.

| Ruler | Unit | Where the ruler comes from | What links time points | Supports well | Does not support | Main gap and next check |
|---|---|---|---|---|---|---|
| METR time horizon | Human duration | Human baselines or estimates and a fitted halfway-success point | Duration axis and shared-system evidence across suites | Interpretable duration trends | Reliable delegation or hours valid across all domains | Interpretation and breadth, validate durations and matched suite revisions |
| METR MCI | Fitted ability points | Joint task fit and model anchors | Overlapping task results | Tracking ability without duration calibration | Direct interpretation as human work time | Stability and checkability, release inputs and test fit choices |
| Epoch ECI | Fitted ability points | Joint benchmark-score fit and model anchors | Overlapping benchmark results | Broad historical comparison | Reading points as literal task-success odds | Stability, test weighting, missing scores, overlap, priors, and prediction |
| AA Intelligence Index | Versioned average | Named evaluations and weights | Historical comparison across versions is outside its intended use | Current comparison under the same exact scoring version | Long-run comparison across redesigned versions | Continuity, distinguish corrections from redesigns and use Progress Index for history |
| AA Progress Index | Fitted ability points | Joint AA-run evaluation fit and model anchors | Shared tasks, including retired evaluations | Historical tracking designed for continuity | Assuming overlap proves unchanged meaning across generations | Continuity and checkability, publish priors, uncertainty, linking checks, and history policy |
| Arena text ratings | Elo-like preference points | Which answers users prefer, scored like chess ratings | Overlapping head-to-head comparisons | Preference for a specified voting population | Capability independent of voters and their preferences | Continuity, audit fixed populations, comparison bridges, and dated ratings |

**Table 1.** Different rulers support different claims. The rows summarize the cited designs, while our local stress tests cover historical ECI and METR horizons <d-cite key="kwa2025measuring,metr2026th2,epoch2026ecidocs,aa2026iimethod,aa2026pimethod,chiang2024chatbotarena"></d-cite>.

Three of these rulers now share a design. ECI, AA Progress Index, and METR’s MCI fit hidden ability scales connected through overlapping results. Even METR, which commits to human time, adds a latent index. Their questions converge too. Is the response curve suitable? Is there enough overlap? Does one dimension capture the abilities we care about?

Other trackers answer neighboring questions. HELM standardizes evaluation conditions, and Stanford’s annual AI Index curates benchmark trends <d-cite key="liang2023helm,maslej2025aiindex"></d-cite>. GDPval compares deliverables with expert output <d-cite key="openai2025gdpvalblog,patwardhan2025gdpval"></d-cite>. Our World in Data rescales separate benchmarks relative to human performance <d-cite key="owid2024aitestscores"></d-cite>.

“2-3x faster” therefore needs a specified ruler and trend. A historical ability index can support a slope comparison. METR can express a rate through horizon doubling times. The Intelligence Index cannot supply a long-run comparison across its redesigned versions.

## Stress-testing two rulers

Our new contribution is to rebuild two historical rulers and change their assumptions. We remove components, reconstruct earlier cutoffs, swap response curves, and check anchor arithmetic. METR also lets us probe the human-time axis. These tests ask comparable questions, although an aggregate ECI benchmark and a METR task family contain different information.

<div class="readbox" markdown="1">

**Scope of the tests.** Our evidence cutoff is 2026-12-08.

- **ECI.** Deprecated least squares, using the snapshot downloaded on 2026-11-04, with 271 models, 57 benchmarks, and 2,859 observations.
- **METR.** Released TH1.0 and TH1.1 runs, with record-setting agents reselected in the new variants.
- **Outside the local tests.** Bayesian ECI, TH2, MCI, AA, and Arena.
- **History.** Earlier cutoffs are retrospective reconstructions with incomplete historical information.
- **Uncertainty.** Bootstrap intervals, random-drop percentiles, and specification spreads answer different questions.

Code and authoritative result files are available in the supplementary material.

</div>

The baseline reconstructions closely match their sources. ECI’s maximum score difference is 0.007 points. METR’s TH1.1 doubling time matches at 130.8 days. The TH1.0 reruns are close replications rather than exact matches.

### Changing the anchors

We expected the anchors to be the weak point. They are not.

Changing the anchors on a fixed fit moves zero and changes the unit. Every slope scales by the same positive factor, so slope ratios and signs stay unchanged. Imagine expressing the same durations in different units. A later period cannot become relatively faster just because the labels change.

ECI makes this concrete. Re-anchoring the same fit changes its overall frontier rate from 14.63 to 60.31 points per year across two calibrations. The reconstructed reasoning versus non-reasoning slope ratio remains exactly 2.611.

The check corrects our initial hunch about arbitrary labels. Dropping an anchor model or changing its observations is a different operation because it changes the fit itself.

### Changing the response curve

The response curve controls how ability becomes expected performance. Changing it can stretch the recent frontier relative to earlier models, even with the same displayed anchors.

ECI’s reconstructed reasoning contrast moves with the response-model specification. Logit and probit give 2.6x. A free-floor model gives 2.2x, a free-floor-and-ceiling model gives 3.0x, and loglog gives 4.5x. These numbers show how much one part of the fitting design matters.

Held-out prediction helps narrow the alternatives. We hide a tenth of the observed scores at a time and ask each specification to predict them. Cloglog gives 1.6x and predicts detectably worse than logit. The tested response-model variants that avoid that diagnostic flag span about 2.2x to 4.5x.

That spread includes Epoch’s “2-3x,” but extends beyond it. The check does not select a unique scale or establish equivalence among the surviving specifications. It evaluates randomly held-out observed scores. Testing a new benchmark generation would ask a harder continuity question.

METR withstands the symmetric curve swap we run. Probit changes TH1.0’s 2019-start doubling time from 196.0 to 199.7 days and TH1.1’s 2023-start value from 130.8 to 134.8 days. We do not run asymmetric METR response curves.

{% include figure.liquid path="assets/img/2027-04-30-measuring-ai-progress/eci_anchors_links.png" class="img-fluid" %}

**Figure 1.** Anchors change the displayed rate, while response-model choices change the reasoning contrast. The left panel shows five anchor choices, with frontier slopes from 14.6 to 60.3 points per year over March 2023 to October 2026 and a constant reasoning-split ratio of 2.61x. The right panel shows logit and probit at 2.6x, free floor at 2.2x, floor and ceiling at 3.0x, loglog at 4.5x, cloglog at 1.6x, and Rasch at 2.9x. Its column reports paired held-out z statistics against logit. Grey marks identify cloglog and Rasch, whose z values exceed 2. The band labelled “not rejected held-out” means no detectably worse prediction under this diagnostic. Its approximately 2.2x to 4.5x extent is a specification spread and does not establish statistical equivalence.

### Removing benchmarks and task families

Removing individual components gives favorable results for both pipelines. ECI’s leave-one-benchmark-out frontier slope spans 13.5 to 15.4 points per year. METR’s leave-one-family-out doubling times span 188.9 to 199.7 days for TH1.0 from 2019 and 123.4 to 138.7 days for TH1.1 from 2023.

ECI’s speed-up also survives broad domain removals. Removing math and coding leaves a 2.5x reconstructed reasoning contrast. Removing the agentic family, which includes METR horizons, leaves 2.6x. The result does not depend only on math and code or on the included METR measurements.

Larger removals widen the spread. The table keeps the tests separate so we can see which assumptions move each rate.

| Test | ECI frontier, points per year | METR TH1.0 from 2019, doubling days | METR TH1.1 from 2023, doubling days |
|---|---|---|---|
| Baseline | 14.6 | 196.0 | 130.8 |
| Remove one benchmark or family, minimum to maximum | 13.5 to 15.4 | 188.9 to 199.7 | 123.4 to 138.7 |
| Remove 25%, fifth to ninety-fifth percentiles | 13.0 to 15.8 | 183.5 to 206.5 | 117.1 to 147.1 |
| Remove 50%, fifth to ninety-fifth percentiles | 11.9 to 18.1 | 169.8 to 217.2 | 108.8 to 158.4 |
| Replace logit with probit | 14.7 | 199.7 | 134.8 |
| Sampling reference | 11.7 to 17.2, bootstrap fifth to ninety-fifth percentiles | 161.3 to 222.3, copied 95% bootstrap interval | 105.6 to 160.2, copied 95% bootstrap interval |

**Table 2.** Component removal changes the rates modestly relative to larger design changes. ECI uses its 2023-start frontier. Random-drop percentiles summarize perturbations. ECI’s sampling row reevaluates supplied bootstrap scores, while METR’s intervals come from earlier analyses. The supplied METR half-family distribution includes one unsupported draw outside its displayed endpoints, so it is not a valid-only distribution.

{% include figure.liquid path="assets/img/2027-04-30-measuring-ai-progress/stress_survival.png" class="img-fluid" %}

**Figure 2.** ECI’s speed-up direction is more stable than its multiplier, while METR’s temporal acceleration is less settled. The upper panels show ECI frontier slopes and METR doubling times for TH1.0 from 2019 and TH1.1 from 2023. Their displayed ranges are 11.7 to 18.1 points per year, 161 to 244 days, and 106 to 202 days. The lower panels compare ECI reasoning and non-reasoning slopes and METR’s January-2024 hinge slopes on TH1.0 from 2019. ECI’s displayed ratio range is 1.4x to 5.3x. METR’s is 0.86x to 3.19x, with a copied bootstrap interval of 0.93 to 2.51. Dashed lines labelled “published” in the image actually mark our baseline refits, including 14.6, 2.6x, and 1.61x. The solid 1x line marks no slope increase. ECI bootstrap and random-drop bars show fifth to ninety-fifth percentiles, METR bootstrap bars show copied 95% intervals, and other bars show variant minima and maxima with dots for individual variants. Hollow markers show excluded cloglog and the earliest TH1.1 vintage at 514 days. ECI’s same-window vintage uses June 2026, while METR’s vintages change the agent cutoff.

### Changing the trend window

The trend question can change the multiplier before we alter the measurement fit. On the same historical ECI scores, reasoning versus non-reasoning frontier lines give 2.6x. Separate lines divided at o1’s release give 5.8x. A continuous hinge gives 8.0x.

Three definitions. Three answers.

The hinge uses the 2024-04-08 breakpoint from Epoch’s earlier convention <d-cite key="edelman2025spedup"></d-cite>, but our 2023-start frontier has only three earlier records. Its slope rises from 2.1 to 16.7 points per year. With that small earlier slope, the 14.6-point difference is more informative than the ratio.

METR’s start date matters too. Our TH1.0 analysis gives 196.0 days from 2019, rerun here, and 122.9 days from 2024, copied from our earlier window analysis. METR reports 108.9 days for its 2024-start fit <d-cite key="metr2026th11"></d-cite>. We use our earlier result to illustrate window sensitivity. The discrepancy remains unresolved.

### Looking from earlier dates

Adding later systems changes a trend even if earlier measurements stay fixed. METR fits each agent independently, so later agents leave earlier horizons unchanged when task inputs and settings are fixed. They can change the record-setting set and fitted trend.

Our retrospective TH1.1 doubling time moves from 188.3 days using agents released before 2025-01 to 147.7 before 2025-06 and 130.8 in the full fit. That is a changing view of the trend on today’s task inputs.

ECI’s joint fit can also move historical scores. After retrospective alignment of zero and units, residual RMS differences are 0.33 to 0.58 points at the listed 2025 and 2026 cutoffs. Shared-model ordering remains stable to the reported Spearman precision of 1.000.

The newest ECI frontier moves more than older models. At June 2026, its newest frontier model shifts by about 3.5 points. The reasoning-era slope is 13.4 rather than the final fit’s 15.8 points per year over that same window.

These results separate two effects. A longer record changes the trend we estimate. A joint refit can additionally revise the scores used to estimate it. The scope box describes why neither reconstruction exactly recovers what users knew at the time.

### A closer look at METR's time axis

METR makes its interpretation unusually inspectable by choosing human time. That is why we look more closely at its suite and duration axis. Its upward trend survives the family and response-curve tests. The familiar unit introduces additional questions we can examine directly.

A matched suite revision changes the rate with agents and window held fixed. For the same 14 agents from 2023, TH1.0 gives 164.8 days and TH1.1 gives 130.8 days. The doubling-time ratio is 0.794, with a copied joint-family-bootstrap interval of 0.619 to 0.993.

The revision includes additions, reruns, and relabeled durations <d-cite key="metr2026th11"></d-cite>. It measures their combined effect. Improved frontier coverage and a changed task distribution can both contribute.

{% include figure.liquid path="assets/img/2027-04-30-measuring-ai-progress/metr_vintage_suite.png" class="img-fluid" %}

**Figure 3.** Later cutoffs and a revised suite shorten the fitted doubling time. Panel (a) shows TH1.1 log 50% horizons for METR’s 14 trend agents. Trends use record setters before each cutoff, with solid lines over the fit range and dashed extrapolations. Doubling times are 514 days before 2024-06, 188 before 2025-01, 148 before 2025-06, and 131 in the full fit. The earliest trend has only three record setters. Panel (b) compares the same 14 agents from 2023 on both suites, giving 164.8 and 130.8 days, with copied 95% intervals of 129.5 to 213.4 and 105.6 to 160.2. The ratio is 0.794 with interval 0.619 to 0.993 from the earlier 2,000 joint-family-bootstrap replicates.

METR’s sources cover different portions of the duration axis. SWAA supplies sub-minute tasks, HCAST the middle, and RE-Bench the long end. Removing SWAA leaves early agents without successes. Removing HCAST can push horizons beyond remaining task support. These source removals cannot be treated like ordinary family drops.

Small changes to short-task timing can move the rate substantially. An illustrative five-minute floor stretches doubling times from 196.0 to 244.0 days and from 130.8 to 162.6 days. This probe coarsens the axis. It supplies no evidence that measured durations require that correction.

Most of TH1.1’s longest tasks use estimated human times. Of 31 tasks lasting at least eight hours, 26 use estimates, or 84%. Those tasks receive a median 16.1% of an agent’s total fitting weight. Estimated tasks across all durations receive 36.8%.

Dropping all estimated-time tasks gives 115.2 days, a ratio of 0.881. Its copied fixed-frontier interval is 0.585 to 1.102 and includes 1. Both record-selection conventions give the same ratio here. The removal changes the distribution as well as timing provenance.

Human minutes still need interpretation evidence. Nguyen and Fithian find close agreement between estimated ability and log horizons, with \(R^2 = 0.996\), while the conversion to minutes differs especially between 2 and 30 minutes. They do not challenge METR’s growth rate <d-cite key="nguyen2026estimation"></d-cite>. METR itself reports roughly factor-of-two uncertainty and warns about domain and baselining conventions <d-cite key="kwa2026thlimitations"></d-cite>.

## What survives and what does not

The broad rise withstands the tested component removals and symmetric response-curve swaps. ECI’s ordering is also stable in the vintage audit. Those are useful results.

ECI’s temporal speed-up has strong directional evidence within this historical analysis. Its later hinge slope exceeds its earlier slope in every supplied bootstrap resample and every leave-one-out, quarter-drop, family-drop, and functional-form refit. It does so in 98.5% of the 194 retained half-benchmark drops.

METR’s acceleration is less settled. Its January-2024 hinge point estimate is 1.61, and 96.7% of the earlier bootstrap replicates exceed 1. The copied interval of 0.93 to 2.51 nevertheless includes 1, the no-acceleration value. Among attempted half-family drops, 94.5% exceed 1. An illustrative ten-minute addition to task durations reverses the point estimate to 0.86. That changes the time axis, rather than the response curve.

The largest lessons concern the multiplier. ECI’s trend definitions give 2.6x, 5.8x, or 8.0x. Its response-model specifications without detectably worse held-out prediction span about 2.2x to 4.5x. METR’s matched suite revision changes doubling time from 164.8 to 130.8 days. Changing ECI’s anchors leaves every slope ratio untouched.

What should we believe about “2-3x faster”? The historical ECI evidence supports a faster later trend. A precise multiplier needs the data snapshot, system configurations, response model, frontier rule, and comparison window alongside it. Prediction on new benchmark generations would strengthen that claim further.

## What each ruler needs next

Each ruler has a concrete next check. The shared goal is to turn a plausible connection across evaluations into evidence that the connection preserves the claim we want to make.

**METR can strengthen the human-time interpretation.** Validate estimates against measured baselines across durations and report common-agent revision effects. Explain how score-time thresholds contribute to TH2. MCI needs its own corpus and response-model stress tests. Publishing both rulers already exposes a more informative picture.

**Epoch can strengthen its current latent scale.** Audit Bayesian ECI’s overlap, weighting, priors, and predictive performance. Packaging matters because splitting a benchmark can increase its weight <d-cite key="ho2025rosetta"></d-cite>. Selectively available scores also deserve attention <d-cite key="epoch2026ecidocs"></d-cite>. Where data permit, hold out benchmark generations rather than only random observations.

**AA can make its historical product easier to audit.** Publish Progress Index uncertainty, full prior settings, generation-linking diagnostics, and a policy for historical score revisions. Intelligence Index can keep serving contemporary comparison, with changelogs distinguishing regrading and judge corrections from changes in evaluations or weights <d-cite key="aa2026iimethod"></d-cite>.

**Arena can make population continuity explicit.** Publish dated ratings, inspect thin connections between comparison cohorts, and refit fixed prompt and user groups. Bias corrections, conditional-target changes, and population changes should receive distinct labels <d-cite key="arena2026changelog"></d-cite>.

Versioned inputs would help every ruler. Dated data, evaluated configurations, fitting code, and trend conventions let another researcher reproduce a rate claim. Deliberate overlap can test linking, while independent outcomes can test interpretation. Crosswalks among latent points, preference, and human work are worth investigating, with shared inputs held out before agreement counts as external validation.

A progress chart can move forecasts, budgets, and safety plans. Its ruler deserves its own data, its own tests, and its own funding. Measuring AI progress is a research problem worth doing.

## Appendix

<details markdown="1"><summary>What we fit and what the diagnostics mean</summary>

**The ECI tests reproduce a historical estimator.** Code revision `e04929a` uses

\[
\widehat y_{mb}=\operatorname{sigmoid}\!\left(a_b(c_m-d_b)\right),
\]

where \(c_m\) is capability, \(d_b\) difficulty, and \(a_b\) discrimination. Scores are normalized from chance to ceiling and clipped to [0.001, 0.999]. The baseline penalty residual is \(\sqrt{0.1\sum p^2/n_p}\). Capability and difficulty bounds are [-10, 10], slope bounds are [0.1, 10], and WinoGrande’s slope is pinned to 1. Perturbed datasets retain models with at least four benchmarks.

**METR fits remain per-agent.** We recompute inverse-square-root task weights after removal, retain penalty 0.1 unless specified, reselect records, and fit log horizon against release date. TH1.0 from 2019 uses 33 agents and 17 records. TH1.1 from 2023 uses METR’s 14 trend agents and 11 records.

**Artifacts preserve provenance.** Code, result files, and earlier interval sources are available in the supplementary material. New METR variants have no bootstrap.

</details>

<details markdown="1"><summary>Trend definitions and anchor checks</summary>

**The ECI frontier consists of records on release.** A model must exceed every model released strictly earlier. We retain one model per release date and start at GPT-4 in March 2023. The baseline has 20 frontier models. Trends use OLS.

| Local ECI convention | Earlier slope, points per year | Later slope, points per year | Ratio |
|---|---|---|---|
| Reconstructed non-reasoning and reasoning lines | 6.0 | 15.8 | 2.6x |
| Separate lines at o1 release, 2024-09-12 | 2.7 | 15.8 | 5.8x |
| Continuous hinge at 2024-04-08 | 2.1 | 16.7 | 8.0x |

**Table 3.** These conventions use the same historical score snapshot. The hinge borrows Epoch’s earlier breakpoint but has only GPT-4, GPT-4 Turbo November 2023, and Claude 3 Opus before it. The reconstructed reasoning groups do not exactly reproduce Epoch’s earlier headline.

**Our historical claim card fixes the ingredients.** The snapshot is dated 2026-11-04, the estimator is deprecated logit least squares on normalized aggregate scores, the anchors are Sonnet 130 and GPT-5 150, and the reconstructed group slopes are 6.0 and 15.8 points per year.

**Re-anchoring preserves ratios.** For \(s'=a+bs\), with \(b>0\), slopes multiply by \(b\).

| Anchors | Multiplier | Overall points per year | Hinge ratio | Reasoning ratio |
|---|---|---|---|---|
| Sonnet 130, GPT-5 150 | 1.000 | 14.63 | 8.028 | 2.611 |
| Sonnet 100, GPT-5 150 | 2.500 | 36.59 | 8.028 | 2.611 |
| GPT-4 0, GPT-5 100 | 4.121 | 60.31 | 8.028 | 2.611 |
| GPT-4o 120, o3 145 | 1.399 | 20.47 | 8.028 | 2.611 |
| Claude 3 Opus 50, Claude Opus 5 90 | 1.064 | 15.57 | 8.028 | 2.611 |

**Table 4.** Residual 0.000 confirms affine arithmetic on a fixed fit.

</details>

<details markdown="1"><summary>Full response-model diagnostics</summary>

**Held-out prediction tests observed scores.** Ten shared random folds divide the 2,859 observations. Paired z compares squared errors against logit, with standard error clustered by model and z above 2 marking detectably worse prediction. This diagnostic concerns the observed benchmark collection. It has no benchmark-generation holdout or benchmark-aware uncertainty check.

| Response model | In-sample RMSE | Held-out RMSE | Paired z | Reasoning ratio |
|---|---|---|---|---|
| Logit | 0.0772 | 0.0953 | Reference | 2.6x |
| Probit | 0.0774 | 0.0953 | -0.1 | 2.6x |
| Free floor, 3PL | 0.0760 | 0.0955 | +0.3 | 2.2x |
| Floor and ceiling, 4PL | 0.0748 | 0.0962 | +1.2 | 3.0x |
| Loglog | 0.0775 | 0.0958 | +1.6 | 4.5x |
| Cloglog | 0.0782 | 0.0963 | +3.4 | 1.6x |
| Common-slope Rasch | 0.1028 | 0.1183 | +12.6 | 2.9x |

**Table 5.** In-sample RMSE excludes the penalty. The retained range is a diagnostic-based specification spread, with no equivalence claim.

**The full specification matters.** Changing parameter scales can change penalty effects, so the spread cannot isolate the curve alone. Existing penalty variants give 2.5x at 0.01 and 3.1x at 1.0. We run no bounds-sensitivity check or continuously flexible response family.

**Aggregate-score logits describe modeled means.** They do not supply literal completion odds or an assumption-free practical unit.

</details>

<details markdown="1"><summary>Historical reconstruction and task support</summary>

**ECI alignment uses hindsight.** Scale A fixes available anchors at final values. Scale B finds an affine alignment across shared models. At 2024-10 the high anchor is weakly supported. Old scores added later remain available, and some historically current benchmarks are absent. Frontier revisions in this reconstruction do not establish a general lower-bound rule.

**Removal can destroy support.** ECI skips six half-drop draws that lose an anchor, retaining 194. METR’s supplied half-family summaries retain one draw removing all SWAA families. We cannot recompute valid-only percentiles here. That draw’s extreme rate is unsupported even though it lies outside the displayed endpoints.

**Time-axis probes are structural illustrations.** An additive overhead fits against \(\log_2(T+c)\) and converts the halfway horizon back as \(2^{-a/b}-c\). A floor fits against \(\log_2(\max(T,f))\). Horizons are undefined when the inverse result is nonpositive or below the floor. A fifteen-minute floor removes every pre-2023 horizon.

**Selected future records are not a clean forecast test.** We omit the later-record prediction check because later selection favors agents above earlier trends.

</details>

<details markdown="1"><summary>Timing provenance and revision audit</summary>

**Counts and fitting weights describe different quantities.** Weights below are median per-agent shares of total fitting weight.

| Suite and band | Estimated / all tasks | Estimated share | Weight on estimated tasks |
|---|---|---|---|
| TH1.0, all durations | 19 / 170 | 11% | 17.7% |
| TH1.1, all durations | 66 / 228 | 29% | 36.8% |
| TH1.0, at least eight hours | 8 / 14 | 57% | 7.8% |
| TH1.1, at least eight hours | 26 / 31 | 84% | 16.1% |

**Table 6.** These statistics measure provenance, not timing error.

**Copied intervals retain their earlier conventions.** Baseline METR intervals and the 1.61 hinge interval come from `suite_window.json`. The matched-suite comparison uses the same 14 agents from 2023 and 2,000 joint family bootstrap replicates. The estimated-task-removal interval comes from `equivalence_tables.md`, using a fixed-frontier 95% bootstrap convention. Its ratio agrees with record reselection here. ECI sampling percentiles reevaluate trends on 500 supplied per-model bootstrap score resamples.

**Update labels should identify the operation.** METR changes suites, reruns, durations, and regularization <d-cite key="metr2026th11,barry2026modelling"></d-cite>. ECI adds benchmarks and replaces estimators <d-cite key="epoch2026ecidocs,alvarez2026ecibayesian"></d-cite>. AA changes grading and composition, while Arena changes bias adjustments and targets <d-cite key="aa2026iimethod,arena2026changelog"></d-cite>. Corrections and target revisions can improve a measure.

</details>

<details markdown="1"><summary>Remaining evidence limits</summary>

**Historical results have limited transfer.** Affine ratio invariance is mathematical. Empirical ECI sensitivity belongs to the deprecated estimator. Current Bayesian ECI, TH2, MCI, AA generation linking, and Arena population history need separate audits.

**Several details remain unresolved.** The supplied evidence does not settle the 105-day TH1.1 headline window, the 108.9 versus 122.9-day discrepancy, current Bayesian ECI’s use of METR, TH2 threshold weighting and dependence, or AA’s historical revision policy. TH2 reports 9% direct human-baseline use <d-cite key="metr2026th2"></d-cite>. Its expanded task coverage alone does not specify pooled-fit membership.

**Specification documentation is incomplete.** The summaries do not fully give variant-specific floor and ceiling constraints, convergence checks, all reasoning-group names, or copied baseline bootstrap frontier-resampling rules.

**System and selection effects remain.** Resources vary, records are selected, and reconstruction uses hindsight. Some ECI families rely on benchmark names. We run no general rank audit, direct timing-error validation, or independent crosswalk among rulers.

</details>
