---
layout: distill
title: "How to Track AI Progress?"
description: "We compare the main methods for measuring AI progress over time, from METR and Epoch to Artificial Analysis and Arena, by asking where each one gets its scale and what keeps that scale fixed. We then stress-test two of them, ECI and METR, and find that the broad rise survives while the size of any acceleration depends on modelling choices. We end with concrete checks for each method and a call for more research on measuring AI progress."
date: 2027-04-30
future: true
htmlwidgets: true
hidden: true

authors:
  - name: Anonymous

bibliography: 2027-04-30-measuring-ai-progress.bib

toc:
  - name: Why tracking AI progress is hard
  - name: What a good progress measure should do
  - name: How each method builds its scale
    subsections:
      - name: METR time horizons and capability index
      - name: Epoch Capabilities Index
      - name: Artificial Analysis Intelligence Index
      - name: Artificial Analysis Progress Index
      - name: Arena text ratings
  - name: The methods side by side
  - name: Stress-testing two measures
    subsections:
      - name: Changing the anchors
      - name: Changing the response curve
      - name: Removing benchmarks and task families
      - name: Changing the trend window
      - name: Looking from earlier dates
      - name: A closer look at METR's time axis
  - name: What survives and what does not
  - name: What each method needs next
  - name: Appendix

_styles: >
  .readbox {
    border: 1px solid rgba(0, 0, 0, 0.15);
    border-radius: 6px;
    padding: 0.8em 1.2em;
    margin: 1.2em 0;
  }
---

## Why tracking AI progress is hard

A claim that AI progress is now two to three times faster than in 2023 can shape a safety plan or next year's research budget. Epoch makes a related claim about reasoning models, describing a “roughly 2-3x faster” trend while adding that “we cannot pin down a precise growth rate” <d-cite key="denain2026accelerated"></d-cite>. We want to understand what that claim means before building decisions around it. A faster rate can change forecasts, investment, policy, and the time we think remains to prepare.

One benchmark cannot answer the question over a long history. Models improve, tests lose headroom, and a benchmark that separates today's models eventually stops separating tomorrow's <d-cite key="ho2025rosetta"></d-cite>. A harder replacement restores differentiation but leaves a gap in the history. We still need to know how much improvement separates success on the old test from success on the new one.

Every method therefore needs to answer the same question. **Where does the scale come from, and what keeps it the same over time?** A chart needs both a unit and a link between generations of evaluations. Otherwise, a steeper line can reflect changed measurement rather than faster progress.

In this blog post, we compare how METR, Epoch, Artificial Analysis, and Arena track progress, and then stress-test two of them, ECI and METR, by rebuilding them from public data. Our central finding is that the broad rise survives every test we run, but the size of an acceleration does not. How much faster recent progress looks depends on the fitted model, the comparison window, and the task suite. ECI's speed-up holds up better than METR's, yet neither gives a settled multiplier. The anchors that fix ECI's scale, which we first suspected, turn out to be harmless.

## What a good progress measure should do

A good progress measure tells us what it means before we open its fitting code. We want to know what a point measures, how an old score relates to a new one, and which changes would alter our conclusion. These questions let us compare methods fairly. No single design wins on all of them.

- **Interpretability.** Its unit means something we can picture, or its limits are clear.
- **Continuity.** A score from 2023 remains comparable with a score from 2027.
- **Headroom.** New frontier systems remain distinguishable as older tests become easy.
- **Breadth.** It covers the abilities relevant to our question.
- **Stability.** Reasonable choices preserve the conclusions we draw.
- **Checkability.** Others can inspect the inputs, reproduce the fit, and understand its maintenance cost.

These goals pull against each other. A fixed test is easy to interpret until models reach its ceiling, while a changing suite needs a link across generations. Human work time is familiar but requires baselines or estimates. A fitted ability scale avoids that timing work, although the practical meaning of a point still needs evidence.

A progress rate adds choices beyond the scale itself. We select models and tests, turn performance into scores, decide which models count as the frontier, and choose the periods to compare. Separating these steps helps us distinguish changed measurement from a different question asked of the same scores.

## How each method builds its scale

### METR time horizons and capability index

METR starts with a unit we can picture, the time a human needs to complete a task. For each agent, it fits success against log human time and reads off the duration where fitted success reaches 50% <d-cite key="kwa2025measuring"></d-cite>. This **50% time horizon** summarizes performance across the evaluated tasks. Release dates enter afterward, in the trend fit.

A time horizon describes an evaluation rather than a promise about delegation. It does not mean the agent reliably completes every shorter task <d-cite key="kwa2026thlimitations"></d-cite>. The evaluated agent includes its tools, scaffold, and budget, so the trend concerns those systems, not only their underlying models.

METR updates its tasks to keep testing frontier systems. TH1.1 expands the earlier suite, while TH2 adds optimization, judgment, continual-learning, and research tasks and introduces several score-time thresholds per task <d-cite key="metr2026th11,metr2026th2"></d-cite>. The TH2 announcement describes a pooled headline fit with TH1.1. Shared systems can link the suites, but the revision's effect still needs measurement.

METR now offers a second scale without human duration. The **METR Capability Index**, or MCI, estimates ability directly from task results and places its anchors 633 points apart, matching the days between their releases <d-cite key="metr2026th2"></d-cite>. Results determine ability, while dates set that displayed gap and enter the trend comparison. METR retains both measures.

MCI complicates the acceleration story because METR reports no strong acceleration or deceleration on it. The October 2025 frontier slope-change estimate is 1.10x, with an interval of 0.59 to 1.91. Its Anthropic comparison gives 1.26x for MCI and cites 1.50x for ECI. These comparisons differ in their targets and trend fits, so the gap cannot be attributed to the scale alone.

### Epoch Capabilities Index

Epoch's ECI builds a historical scale from overlapping benchmark results. It normalizes aggregate scores, then estimates each model's capability together with each benchmark's difficulty and its ability to distinguish models <d-cite key="epoch2026ecidocs,ho2025rosetta"></d-cite>. Models tested on both older and newer benchmarks link the generations. The scale comes from the collection of results, not one permanent test.

Item response theory, or IRT, estimates ability and test difficulty together. We can picture high-jump bars with unknown heights, where athletes attempting overlapping sets reveal both their abilities and the bars' relative heights. A response curve turns fitted ability into a score. Its shape determines how much ability separates two performance levels.

ECI's anchors give the fitted scale its displayed zero and unit. Claude 3.5 Sonnet receives 130 and GPT-5 receives 150, but Epoch says absolute scores have no meaning by themselves <d-cite key="epoch2026ecidocs"></d-cite>. Equal point gaps are intended to represent equal capability increments. Whether the fitted specification supports that interpretation matters more than the printed anchor values.

Epoch's November 2026 Bayesian refit changes the fitting method as well as the displayed scale. It introduces a Beta likelihood, benchmark-specific noise, and revised identification and model-inclusion rules <d-cite key="alvarez2026ecibayesian"></d-cite>. Epoch describes the rate changes as mainly a scale change and discusses sensitivity to priors. ECI is still changing, and its current fit needs its own checks.

### Artificial Analysis Intelligence Index

Artificial Analysis's Intelligence Index compares current models under a named evaluation and weighting scheme. Replacing saturated evaluations restores differentiation at the frontier <d-cite key="aa2026iimethod,aa2026v41"></d-cite>. This helps with model choice now, but does not establish a continuous historical scale.

Artificial Analysis explicitly separates current comparison from long-run measurement. It says scores from different Intelligence Index versions are unsuitable for long-run comparison <d-cite key="aa2026pimethod"></d-cite>. Scoring corrections can also change results within a version, so reproduction requires the exact scoring version. AA provides a separate historical product.

### Artificial Analysis Progress Index

Artificial Analysis builds continuity into its Progress Index. It includes retired evaluations and evaluations outside the Intelligence Index in one IRT fit, linking models through shared tasks <d-cite key="aa2026pimethod,aa2026v5"></d-cite>. Older tests remain useful for linking history after they stop distinguishing the frontier.

The Progress Index combines AA-run evaluations with explicit weighting and model-selection choices. It combines task-level items with aggregate legacy evaluations, weights benchmarks equally per model, and represents each model by its highest-scoring effort variant <d-cite key="aa2026pimethod"></d-cite>. These choices tell an audit what to vary. We would change weighting, priors, and overlap between evaluation generations, then check whether old and new models stay linked.

### Arena text ratings

Arena works like chess Elo ratings, with users comparing responses instead of players competing in games. A Bradley-Terry model estimates ratings that explain which answer users prefer. This replaces the earlier online Elo method, which shows considerable variability <d-cite key="chiang2023btleaderboard,chiang2024chatbotarena"></d-cite>. The points describe relative preference, not success on a fixed task suite.

Overlapping comparisons link old and new models in Arena. Rating differences determine predicted head-to-head preferences, while a reference fixes the offset <d-cite key="fastchat2024ratingsystems,arena2025opendata"></d-cite>. A new cohort that mostly competes with itself has a thinner tie to older models. The comparison network therefore matters for continuity.

Preference depends on who votes and what they value. Correctness, usefulness, instruction following, and presentation can all contribute. Accounting for style asks a different question rather than causally removing an irrelevant influence. In one published analysis, Grok-2-mini moves from rank 6 to 18 under style control <d-cite key="li2024stylecontrol"></d-cite>.

## The methods side by side

We compare the methods by the claims each supports, not by a grade. Each offers its own mix of a readable unit, continuous history, and room for improvement. Table 1 gives each a concrete next check.

| Method | Unit | Where the scale comes from | What links time points | Supports well | Does not support | Main gap and next check |
|---|---|---|---|---|---|---|
| METR time horizon | Human duration | Human times and fitted 50% success | Shared time axis and shared systems | Human-duration trends | Reliable delegation across domains | Validate times and suite changes |
| METR MCI | Ability points | Joint task fit and anchors | Overlapping task results | Ability trends without human timing | Hours of human work | Release inputs and stress-test fits |
| Epoch ECI | Ability points | Joint benchmark fit and anchors | Overlapping benchmark results | Broad historical trends | Literal task-success odds | Test weighting, overlap, and prediction |
| AA Intelligence Index | Versioned average | Named evaluations and weights | Same exact scoring version | Current model comparisons | Long-run trends across versions | Separate corrections from redesigns |
| AA Progress Index | Ability points | Joint AA-run fit and anchors | Shared and retired tasks | Continuous historical tracking | Guaranteed continuity from overlap | Publish priors and linking tests |
| Arena text ratings | Elo-like preference points | User comparisons and a reference | Overlapping head-to-head votes | Preference among evaluated responses | Capability independent of voters | Audit populations and comparison links |

**Table 1. Different methods support different claims.** The rows summarize the cited designs through their units, historical links, strengths, and next checks. Our numerical tests concern historical ECI and METR horizons <d-cite key="kwa2025measuring,metr2026th2,epoch2026ecidocs,aa2026iimethod,aa2026pimethod,chiang2024chatbotarena"></d-cite>.

The methods are converging on fitted ability scales linked by overlap. ECI, AA's Progress Index, and METR's MCI all estimate ability from shared evaluations using IRT-style models. Even METR, which builds its time horizon on human hours, now publishes an ability index too. The contrast matters because MCI does not show strong acceleration.

The convergence gives these methods shared research questions. Does the response model fit? Does overlap link generations reliably? Does one ability dimension capture what matters? A scale without a fixed ceiling still needs informative frontier tasks. Replacing saturated tests works only if their replacements remain comparable with the history.

Other trackers answer neighboring questions. HELM standardizes evaluation conditions, while Stanford's annual AI Index curates benchmark trends <d-cite key="liang2023helm,maslej2025aiindex"></d-cite>. GDPval compares deliverables with expert output <d-cite key="openai2025gdpvalblog,patwardhan2025gdpval"></d-cite>, and Our World in Data rescales separate benchmarks relative to human performance <d-cite key="owid2024aitestscores"></d-cite>. They can inform a progress claim without forming one continuous ability scale.

A claim of “2-3x faster” needs a scale and a comparison question together. Reasoning-group slopes and calendar-time slopes answer different questions. METR can express a temporal rate through horizon doubling times, while the Intelligence Index supports comparison within its exact version. We now test how historical results move when their ingredients change.

## Stress-testing two measures

Our contribution is to rebuild two historical measures and vary their assumptions in parallel. We remove components, reconstruct earlier cutoffs, change response specifications, and check anchor arithmetic. METR also lets us inspect the human-time axis. We separate stable findings from estimates tied to a particular choice.

<div class="readbox" markdown="1">

**Scope of the tests.** Our evidence cutoff is 2026-12-08.

- **ECI.** Deprecated least squares on the snapshot downloaded on 2026-11-04, with 271 models, 57 benchmarks, and 2,859 observations.
- **METR.** Released TH1.0 and TH1.1 runs, with record-setting agents reselected for each new variant.
- **Outside these tests.** Bayesian ECI, TH2, MCI, AA, and Arena.
- **Temporal comparison.** We use continuous calendar-time hinges on record frontiers. Reasoning-group slope ratios are separate contrasts.
- **Earlier cutoffs.** Retrospective reconstructions, not exact records of what users know at those dates.
- **Uncertainty.** Bootstrap intervals measure resampling uncertainty. Deletions and specification ranges measure sensitivity, not interchangeable confidence bounds. New METR variants have no bootstrap.

Supplementary material contains code, result files, and interval sources. The appendix identifies conventions and reproduction details that remain unresolved.

</div>

We reproduce the ECI and TH1.1 baselines for internal comparisons. ECI's maximum score difference is 0.007 points, and METR's TH1.1 doubling time matches at 130.8 days. We report TH1.0's unresolved later-window discrepancy below. We keep measurement, record selection, and trend fitting separate so internal sensitivity comparisons remain distinct from exact source replication.

### Changing the anchors

We expected the anchors to be the weak point. They are not.

Changing anchors on a fixed fit moves zero and changes the unit, but preserves relative slopes. Every slope multiplies by the same positive factor, so ratios and signs stay unchanged. Relabeling an axis cannot make the later period relatively faster.

ECI makes this concrete with GPT-5 as an anchor. Re-anchoring changes the overall frontier rate from 14.63 to 60.31 points per year across two calibrations, while the reasoning versus non-reasoning slope ratio remains exactly 2.611. Removing an anchor model or changing its observations is different because that changes the fit, not just its labels.

### Changing the response curve

Response specifications change relative rates even when we hold the displayed anchors fixed. We refit ECI and compare reasoning and non-reasoning frontier slopes. Links, additional parameters, constraints, and regularization shape the mapping from scores to ability. We test sensitivity to the full specification rather than isolate the curve.

ECI's group ratio moves substantially across these fits. Logit and probit give 2.6x, a free-floor model gives 2.2x, a free-floor-and-ceiling model gives 3.0x, and loglog gives 4.5x. The anchors stay fixed, but the fitted ability scale changes.

Some response specifications predict held-out scores worse than others. We hide a tenth of the observed scores at a time and predict them. Cloglog gives 1.6x and predicts detectably worse than logit under our model-clustered error check. Specifications without a detected penalty span about 2.2x to 4.5x, covering Epoch's “2-3x” and extending beyond it. We do not read an undetected penalty as proof of equal predictive quality or continuity across generations.

METR's doubling times change little when we swap symmetric curves. Probit moves TH1.0's 2019-start doubling time from 196.0 to 199.7 days and TH1.1's 2023-start value from 130.8 to 134.8 days. We test this swap, not every response specification.

{% include figure.liquid path="assets/img/2027-04-30-measuring-ai-progress/eci_anchors_links.png" class="img-fluid" %}

**Figure 1. Anchors preserve slope ratios, while response specifications change the group contrast.** The left panel shows five anchor choices with frontier slopes of 14.6 to 60.3 points per year over March 2023 to October 2026 and an unchanged reasoning ratio of 2.61x. The right panel shows logit and probit at 2.6x, free floor at 2.2x, floor and ceiling at 3.0x, loglog at 4.5x, cloglog at 1.6x, and Rasch at 2.9x. The band labelled “not detectably worse held-out (z < 2)” spans approximately 2.2x to 4.5x. It denotes non-rejection in observed-score interpolation, not an adequacy criterion. Grey marks identify cloglog and Rasch, whose paired held-out z values exceed 2.

### Removing benchmarks and task families

Neither tested broad trend rests on a single component. ECI's frontier slope stays between 13.5 and 15.4 points per year across leave-one-benchmark-out fits. METR's leave-one-family-out doubling times stay between 188.9 and 199.7 days for TH1.0 from 2019 and between 123.4 and 138.7 days for TH1.1 from 2023.

ECI's reasoning-group contrast also survives removing whole domains. Removing math and coding leaves 2.5x, while removing the agentic family, including METR horizons, leaves 2.6x. The contrast does not depend solely on those domains or the included METR measurements. Larger removals widen the rate ranges.

| Test | ECI frontier, points per year | METR TH1.0 from 2019, doubling days | METR TH1.1 from 2023, doubling days |
|---|---|---|---|
| Baseline | 14.6 | 196.0 | 130.8 |
| Remove one benchmark or family, minimum to maximum | 13.5 to 15.4 | 188.9 to 199.7 | 123.4 to 138.7 |
| Remove 25%, fifth to ninety-fifth percentiles | 13.0 to 15.8 | 183.5 to 206.5 | 117.1 to 147.1 |
| Remove 50%, supplied fifth to ninety-fifth percentiles, METR not valid-only | 11.9 to 18.1 | 169.8 to 217.2 | 108.8 to 158.4 |
| Replace logit with probit | 14.7 | 199.7 | 134.8 |
| Bootstrap reference | 11.7 to 17.2, fifth to ninety-fifth percentiles | 161.3 to 222.3, 95% interval | 105.6 to 160.2, 95% interval |

**Table 2. Component removal preserves the broad trends we test.** We compare ECI's 2023-start frontier with METR's baseline windows and report supplied half-removal ranges of 11.9 to 18.1 points per year, 169.8 to 217.2 days, and 108.8 to 158.4 days. METR's half-family summaries retain an unsupported draw for traceability, so we do not read them as valid-fit distributions. Deletion percentiles and bootstrap intervals answer different questions.

{% include figure.liquid path="assets/img/2027-04-30-measuring-ai-progress/stress_survival.png" class="img-fluid" %}

**Figure 2. The rise survives every test, but the acceleration multiplier moves.** The upper panels show the overall rate under each test, ECI slopes from 11.7 to 18.1 points per year and METR doubling times from 161 to 244 days for TH1.0 and 106 to 202 days for TH1.1. The lower panels show the acceleration statistic, ECI reasoning-group ratios from 1.4x to 5.3x and METR January-2024 hinge ratios from 0.86x to 3.19x, where METR's bootstrap interval is 0.93 to 2.51. Dashed lines mark our baselines (14.6, 2.6x and 1.61x) and the solid line marks no speed-up. Bootstrap and random-drop bars show fifth to ninety-fifth percentiles for ECI and 95% intervals for the METR bootstrap, and the other bars span the tested variants.

### Changing the trend window

The temporal comparison needs its own definition. On the same ECI scores, separate reasoning and non-reasoning frontier lines give 2.6x, a group contrast rather than a before/after estimate. Separate calendar-time lines divided at o1's release give 5.8x, while our primary continuous-hinge comparison gives 8.0x. These are distinct quantities, not uncertainty about one parameter.

The hinge's slope difference is more informative than its large ratio. It uses Epoch's earlier breakpoint of 2024-04-08 <d-cite key="edelman2025spedup"></d-cite>, but our 2023-start frontier has only three records before it. The fitted slope rises from 2.1 to 16.7 points per year. We emphasize the 14.6-point difference, while recognizing that its early support is thin.

METR's doubling time also depends on the start date, and our later-window replication remains unresolved. TH1.0 gives 196.0 days from 2019 and 122.9 days from 2024, while METR reports 108.9 days for its 2024-start fit <d-cite key="metr2026th11"></d-cite>. We cannot explain that discrepancy, which limits interpretation of sensitivity results for that window. A forecast needs both the suite and the start date beside its doubling time.

### Looking from earlier dates

Later systems can revise the trend without changing earlier measurements. METR fits each agent independently, so adding agents leaves old horizons unchanged when tasks and settings stay fixed. New agents can still change the records and the fitted line.

METR's earlier cutoffs show this distinction. TH1.1's doubling time moves from 188.3 days using agents released before 2025-01 to 147.7 days before 2025-06 and 130.8 days in the full fit. These are retrospective estimates on today's task inputs. The longer record gives a faster fitted trend.

ECI's joint fit can revise historical scores as well as the trend. After aligning zero and units, residual RMS differences at the listed 2025 and 2026 cutoffs are 0.33 to 0.58 points. Shared-model ordering remains stable to the reported Spearman precision of 1.000. In this audit, new evaluations preserve established ordering at that precision.

ECI's newest frontier models move more than older models. At June 2026, the newest frontier model shifts by about 3.5 points, and the reasoning-era slope is 13.4 rather than 15.8 points per year over the same window. New, harder benchmarks can add information unavailable earlier. Frontier-tip revision differs from the smaller changes among established models.

### A closer look at METR's time axis

METR's human-time unit makes its assumptions unusually inspectable. We can examine the durations themselves rather than leaving their meaning inside an ability fit. For the same reason, its weak spots are easy to see.

The suite revision changes the rate with agents and window held fixed. For the same 14 agents from 2023, TH1.0 gives 164.8 days and TH1.1 gives 130.8 days, a ratio of 0.794 with an interval of 0.619 to 0.993. GPT-5's horizon moves from 138 to 214 minutes <d-cite key="metr2026th11"></d-cite>. Additions, reruns, and relabeled durations all contribute, so the comparison does not isolate any one change.

{% include figure.liquid path="assets/img/2027-04-30-measuring-ai-progress/metr_vintage_suite.png" class="img-fluid" %}

**Figure 3. Later cutoffs and a revised suite shorten the fitted doubling time.** Panel (a) plots TH1.1 log 50% horizons for METR's 14 trend agents, with doubling times of 514 days before 2024-06, 188 before 2025-01, 148 before 2025-06, and 131 in the full fit. These are record-selected trends, with only three early records. Panel (b) holds the 14 agents and 2023-start window fixed, giving 164.8 and 130.8 days with 95% intervals of 129.5 to 213.4 and 105.6 to 160.2. The suite ratio is 0.794 with interval 0.619 to 0.993 from 2,000 joint-family-bootstrap replicates.

METR's task sources occupy different stretches of the duration axis. SWAA supplies sub-minute tasks, HCAST the middle, and RE-Bench the long end. Removing SWAA leaves early agents without successes, while removing HCAST can push horizons beyond remaining task durations. Dropping a source removes part of the time axis, not an interchangeable component.

A five-minute floor lengthens METR's fitted doubling times. We see them rise from 196.0 to 244.0 days and from 130.8 to 162.6 days as we coarsen the time axis and change its short end. We use this as a structural illustration, not evidence that measured times need correction.

Estimated durations carry much of TH1.1's long end. Of 31 tasks lasting at least eight hours, 26 use estimates, or 84%, and those tasks receive a median 16.1% of an agent's total fitting weight. Estimated tasks across all durations receive 36.8%. These figures locate the need for timing validation, not its likely error.

Removing estimated-time tasks changes both the task mix and the doubling-time estimate. We get 115.2 days, a ratio of 0.881 with an interval of 0.585 to 1.102 that includes 1. Both record-selection conventions give us the same ratio. We treat this as a task-selection comparison, not a direct estimate of timing error.

Agreement about ability does not validate conversion to minutes. Nguyen and Fithian find close agreement between estimated ability and log horizons, with \(R^2 = 0.996\), while the conversion differs especially between 2 and 30 minutes <d-cite key="nguyen2026estimation"></d-cite>. They do not challenge METR's growth rate. METR reports roughly factor-of-two uncertainty and warns that domain and baselining conventions affect interpretation <d-cite key="kwa2026thlimitations"></d-cite>.

## What survives and what does not

The broad rise is the most stable result in these tests. It survives component removals and symmetric curve swaps for both measures, while ECI's earlier-cutoff audit preserves shared-model ordering at reported precision. Doubt about a multiplier should not erase these findings.

ECI's selected-frontier temporal slope increase survives the perturbations we test. We find a higher later hinge slope in every bootstrap resample and every leave-one-out, quarter-drop, family-drop, and functional-form refit. The same holds in 98.5% of the 194 valid half-benchmark drops. Calibration against a no-acceleration process, thin early support, and sensitivity to other starts and breakpoints remain unresolved.

METR's bootstrap interval includes no acceleration. We estimate a January-2024 hinge ratio of 1.61, and 96.7% of bootstrap replicates exceed 1. The interval spans 0.93 to 2.51 and includes 1. Unsupported half-family draws leave us without a clean valid-fit directional summary.

We reverse METR's point estimate by changing the time-axis definition. An illustrative ten-minute addition gives us 0.86. This shows how a duration convention changes the conclusion, not how plausible errors in reported durations affect it.

A rate multiplier needs a clear definition. We get an ECI group contrast of 2.6x, while temporal definitions give 5.8x or 8.0x. Response specifications without a detected interpolation penalty give group ratios of about 2.2x to 4.5x. METR's matched suite revision changes doubling time from 164.8 to 130.8 days. Re-anchoring ECI leaves every slope ratio unchanged.

We read “2-3x faster” as a summary of specific measurement and fitting choices. A temporal claim needs the snapshot, evaluated configurations, fitted specification, frontier rule, and comparison window beside it. Our historical ECI tests preserve a positive selected-frontier slope change. A precise multiplier and a broader acceleration claim need stronger validation.

## What each method needs next

We need tests that address the claim readers take from each method's chart. More scores help only when we can check what ties them together.

**METR can strengthen the meaning of human time.** We want measured baselines across durations and task sources, comparisons with estimates, and common-agent reports for suite revisions. Calibrated timing uncertainty should propagate through horizons and trends. TH2 needs clearer threshold accounting, while MCI needs its own removal and response-specification tests.

**Epoch can strengthen its current ability scale.** Bayesian ECI needs overlap, weighting, prior, and predictive audits. Benchmark packaging matters because splitting a benchmark can increase its weight <d-cite key="ho2025rosetta"></d-cite>, and selectively available scores deserve attention <d-cite key="epoch2026ecidocs"></d-cite>. A bridge cohort linking benchmark generations, with predictions for other models and benchmark-aware uncertainty, would test more than random-observation interpolation.

**Artificial Analysis can make its historical index easier to audit.** Progress Index needs uncertainty, full prior settings, generation-linking tests, and a revision policy. Intelligence Index can continue serving current comparison, with changelogs separating regrading and judge corrections from evaluation or weighting changes <d-cite key="aa2026iimethod"></d-cite>.

**Arena can make continuity of voters and prompts explicit.** Dated ratings, thin-link checks, and refits on fixed prompt and user groups would help. Bias corrections, target changes, and voting-population changes need distinct labels <d-cite key="arena2026changelog"></d-cite>.

Our analyses also need a more traceable release and stronger temporal tests. Missing fitting and bootstrap details should accompany a versioned mapping from inputs and configurations to results. Earlier starts, alternative breakpoints, selection-aware null simulations, and controlled regularization comparisons would address questions the present tests cannot settle.

We need measurement research because its conclusions inform forecasts, budgets, and safety plans. An uncertain unit gives us a reason to improve measurement, not abandon the question. We want the community to treat measuring AI progress as a research problem in its own right, with its own data, tests, and funding.

## Appendix

<details markdown="1"><summary>What we fit and what the diagnostics mean</summary>

**The ECI tests reproduce a historical estimator.** Code revision `e04929a` uses

\[
\widehat y_{mb}=\operatorname{sigmoid}\!\left(a_b(c_m-d_b)\right),
\]

where \(c_m\) is capability, \(d_b\) difficulty, and \(a_b\) discrimination. Scores are normalized from chance to ceiling and clipped to [0.001, 0.999]. The baseline penalty residual is \(\sqrt{0.1\sum p^2/n_p}\). Capability and difficulty bounds are [-10, 10], slope bounds are [0.1, 10], and WinoGrande’s slope is pinned to 1. Perturbed datasets retain models with at least four benchmarks.

**METR fits remain per-agent.** We recompute inverse-square-root task weights after removal, retain penalty 0.1 unless specified, reselect records, and fit log horizon against release date. TH1.0 from 2019 uses 33 agents and 17 records. TH1.1 from 2023 uses METR’s 14 trend agents and 11 records.

**Available artifacts do not settle every reproduction detail.** Supplementary material contains code, result files, and earlier interval sources. New METR variants have no bootstrap. We test no asymmetric METR curves. A complete row-to-artifact manifest, including inherited versus newly generated results, remains needed.

</details>

<details markdown="1"><summary>Trend definitions and anchor checks</summary>

**The ECI frontier consists of records on release.** A model must exceed every model released strictly earlier. We retain one model per release date and start at GPT-4 in March 2023. The baseline has 20 frontier models. Trends use OLS.

| Local ECI convention | Non-reasoning or earlier slope, points per year | Reasoning or later slope, points per year | Ratio |
|---|---|---|---|
| Reconstructed non-reasoning and reasoning lines, group contrast | 6.0 | 15.8 | 2.6x |
| Separate lines at o1 release, 2024-09-12, temporal comparison | 2.7 | 15.8 | 5.8x |
| Continuous hinge at 2024-04-08, primary temporal comparison | 2.1 | 16.7 | 8.0x |

**Table 3. Group contrasts and temporal comparisons have different meanings.** The hinge has only GPT-4, GPT-4 Turbo November 2023, and Claude 3 Opus before it. The reconstructed reasoning groups do not exactly reproduce Epoch’s earlier headline.

**Our historical claim card fixes the ingredients.** The snapshot is dated 2026-11-04, the estimator is deprecated logit least squares on normalized aggregate scores, the anchors are Sonnet 130 and GPT-5 150, and the reconstructed group slopes are 6.0 and 15.8 points per year.

**Re-anchoring preserves ratios.** For \(s'=a+bs\), with \(b>0\), slopes multiply by \(b\).

| Anchors | Multiplier | Overall points per year | Hinge ratio | Reasoning ratio |
|---|---|---|---|---|
| Sonnet 130, GPT-5 150 | 1.000 | 14.63 | 8.028 | 2.611 |
| Sonnet 100, GPT-5 150 | 2.500 | 36.59 | 8.028 | 2.611 |
| GPT-4 0, GPT-5 100 | 4.121 | 60.31 | 8.028 | 2.611 |
| GPT-4o 120, o3 145 | 1.399 | 20.47 | 8.028 | 2.611 |
| Claude 3 Opus 50, Claude Opus 5 90 | 1.064 | 15.57 | 8.028 | 2.611 |

**Table 4. Re-anchoring changes slopes but leaves ratios fixed.** Residual 0.000 confirms affine arithmetic on a fixed fit.

</details>

<details markdown="1"><summary>Full response-model diagnostics</summary>

**Held-out prediction tests observed-score interpolation.** Ten shared random folds divide the 2,859 observations. Paired z compares squared errors against logit, with standard error clustered by model and z above 2 marking detectably worse prediction. We run no benchmark-generation holdout or benchmark-aware uncertainty check.

| Response model | In-sample RMSE | Held-out RMSE | Paired z | Reasoning ratio |
|---|---|---|---|---|
| Logit | 0.0772 | 0.0953 | Reference | 2.6x |
| Probit | 0.0774 | 0.0953 | -0.1 | 2.6x |
| Free floor, 3PL | 0.0760 | 0.0955 | +0.3 | 2.2x |
| Floor and ceiling, 4PL | 0.0748 | 0.0962 | +1.2 | 3.0x |
| Loglog | 0.0775 | 0.0958 | +1.6 | 4.5x |
| Cloglog | 0.0782 | 0.0963 | +3.4 | 1.6x |
| Common-slope Rasch | 0.1028 | 0.1183 | +12.6 | 2.9x |

**Table 5. Interpolation diagnostics disfavor cloglog and common-slope Rasch.** In-sample RMSE excludes the penalty. Non-rejected alternatives are not an established acceptable set or evidence of statistical equivalence. Generation-linking validation would need a separate design and an explicit predictive-loss tolerance.

**The full fit matters.** Parameter scales can change penalty effects, so the spread cannot isolate the curve alone. Existing penalty variants give 2.5x at 0.01 and 3.1x at 1.0. We run no bounds-sensitivity check or continuously flexible response family. Comparable identification and regularization sweeps remain needed. Aggregate-score logits describe modeled means, not literal completion odds.

</details>

<details markdown="1"><summary>Historical reconstruction and task support</summary>

**ECI alignment uses hindsight.** Scale A fixes available anchors at final values. Scale B finds an affine alignment across shared models. At 2024-10 the high anchor is weakly supported. Old scores added later remain available, while some historically current benchmarks are absent. Frontier revisions do not establish a general lower-bound rule.

**Unsupported deletion summaries are quarantined.** ECI skips six half-drop draws that lose an anchor, retaining 194. METR’s supplied half-family summaries retain one draw removing all SWAA families. Its unsupported extreme lies outside the displayed endpoints, but that does not make the percentiles valid-only. The supplied 94.5% exceeding 1 is an attempted-draw percentage, not valid-fit directional evidence. Validity rules and recomputed counts and summaries remain needed.

**Time-axis probes change the construct rather than calibrate timing error.** An additive overhead fits against \(\log_2(T+c)\) and converts the halfway horizon back as \(2^{-a/b}-c\). A floor fits against \(\log_2(\max(T,f))\). Horizons are undefined when the inverse result is nonpositive or below the floor. A fifteen-minute floor removes every pre-2023 horizon.

**Figure 2 mixes distinct summaries with explicit caption qualifications.** ECI bootstrap and random-drop bars show fifth to ninety-fifth percentiles, while METR bootstrap bars show earlier 95% intervals. Other bars show variant minima and maxima, with dots for individual variants. Hollow markers identify cloglog and the earliest TH1.1 vintage at 514 days. ECI’s same-window vintage uses June 2026, while METR’s vintages change the agent cutoff.

**Figure 3 shows record-selected trends.** Solid lines cover the fit range and dashed lines extrapolate. The earliest trend has only three record setters. We omit the later-record prediction check because later selection favors agents above earlier trends. Record reselection under perturbation does not calibrate evidence against constant drift. A null simulation using the release schedule, with explicit dispersion and measurement assumptions, remains needed.

</details>

<details markdown="1"><summary>Timing provenance and revision audit</summary>

**Counts and fitting weights describe different quantities.** The weights below are median per-agent shares of total fitting weight. They describe estimated-time tasks’ contribution, not duration accuracy.

| Suite and band | Estimated / all tasks | Estimated share | Weight on estimated tasks |
|---|---|---|---|
| TH1.0, all durations | 19 / 170 | 11% | 17.7% |
| TH1.1, all durations | 66 / 228 | 29% | 36.8% |
| TH1.0, at least eight hours | 8 / 14 | 57% | 7.8% |
| TH1.1, at least eight hours | 26 / 31 | 84% | 16.1% |

**Table 6. Estimated durations carry much of the long end.** These counts and weights measure timing provenance rather than timing error.

**Earlier intervals retain their original conventions.** Baseline METR intervals and the 1.61 hinge interval come from `suite_window.json`. The matched-suite comparison uses the same 14 agents from 2023 and 2,000 joint family bootstrap replicates. The estimated-task-removal interval comes from `equivalence_tables.md`, using fixed-frontier 95% bootstrap resampling. Its ratio agrees with record reselection here. ECI sampling percentiles reevaluate trends on 500 supplied per-model bootstrap score resamples.

**Update labels should identify what changes.** METR changes suites, reruns, durations, and regularization <d-cite key="metr2026th11,barry2026modelling"></d-cite>. ECI adds benchmarks and replaces estimators <d-cite key="epoch2026ecidocs,alvarez2026ecibayesian"></d-cite>. AA changes grading and composition, while Arena changes bias adjustments and what its ratings measure <d-cite key="aa2026iimethod,arena2026changelog"></d-cite>. Corrections and target revisions can improve a measure without being interchangeable updates.

</details>

<details markdown="1"><summary>Remaining evidence limits</summary>

**Historical results have limited transfer.** Affine ratio invariance is mathematical. Empirical ECI sensitivity belongs to the deprecated estimator. Current Bayesian ECI, TH2, MCI, AA generation linking, and Arena population history need separate audits.

**Several details remain unresolved.** The evidence does not settle the 105-day TH1.1 headline window, the 108.9 versus 122.9-day discrepancy, current Bayesian ECI’s use of METR, TH2 threshold weighting and dependence, or AA’s historical revision policy. TH2 reports 9% direct human-baseline use <d-cite key="metr2026th2"></d-cite>. Expanded task coverage alone does not identify pooled-fit membership.

**Our analysis documentation remains incomplete.** The summaries do not fully give variant-specific response equations, floor and ceiling constraints, identification rules, optimizer settings, initialization, convergence checks, seeds, all reasoning-group names, or earlier baseline bootstrap frontier-resampling rules. A traceable release should specify sampling units and dependence assumptions and identify when fits and records are recomputed. The reviewed AA material also lacks full prior settings and generation-linking diagnostics.

**System and selection effects remain.** Resources vary, records are selected, and reconstruction uses hindsight. Some ECI families rely on benchmark names. We run no general rank audit, direct timing-error validation, independent crosswalk among methods, or alternative-start and breakpoint audit. The reported selected-frontier stability does not replace those tests.

</details>
