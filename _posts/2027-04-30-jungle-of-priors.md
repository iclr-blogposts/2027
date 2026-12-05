---
layout: distill
title: "The Jungle of Priors in Tabular Foundation Models"
# 2-3 sentences. NO math, NO LaTeX, NO hyperlinks, NO double quotes.
description: The post is for everyone who wants to make sense of synthetic data generators used to train tabular foundation models. Like us, if you are also struggling to compare and comprehend what goes into these prior generators, we hope that reading this will help you, just like writing it helped us get a sense of the Jungle.
date: 2027-04-30
future: true
htmlwidgets: true
hidden: true

# Anonymize when submitting. Real names go in only at camera-ready.
authors:
  - name: Anonymous

bibliography: 2027-04-30-jungle-of-priors.bib

toc:
  - name: "Why TFMs learn from synthetic priors"
  - name: "Inside the jungle of prior generators"
  - name: "Does the prior actually matter?"
  - name: "Why Python code is the bottleneck"
  - name: "The open problem: a common language for priors"
---

<div class="l-body">
  <img src="{{ 'assets/img/2027-04-30-jungle-of-priors/jungle.jpg' | relative_url }}" alt="An aerial view of a jungle with clearings, each holding one prior generator (TabPFNs, TabICL, Mitra, ForecastPFN, Do-PFN, FoMo-0D), and a You are here marker between them." style="display:block;width:100%;height:auto;border-radius:6px;margin-bottom:1.5rem;">
</div>

Till as recently as 2025, predicting a column in a CSV meant fitting gradient-boosted trees from scratch on that particular dataset. Tabular Foundation Models (TFMs) let you pass your table into a single frozen model that reads the labeled rows as context and predicts the unlabeled rows in one forward pass. It is in-context learning for tables. (Throughout this post, TFM refers to the broad class of tabular foundation models, including TabPFN <d-cite key="hollmann2025tabpfnv2"></d-cite>, TabICL <d-cite key="qu2025tabicl"></d-cite>, and Google’s TabFM <d-cite key="googletabfm"></d-cite>.)

Almost none of these TFMs is trained on real tables. They learn from millions of synthetic datasets generated on the fly by hand-written Python programs. Across the literature, we count roughly fifteen general-purpose table generators and thirty task-specific ones. That means that there are about forty-five separate scripts, each baking its own assumptions about tabular data into model weights. Further, on surface, generators like ‘prior bag’ of TabPFN give an impression of being an even mix of different priors. But in the code, 73–96% of its tables come from just one prior. This gap between description and code is frustrating. The only way to know what a prior really does is to read its code, and the only way to compare two priors is to train a model on each, which takes days on GPUs. This leaves us with forty-five generators and no direct way to compare any two of them.

## Why TFMs learn from synthetic priors

Each of those scripts encodes a set of structural assumptions into the model weights, which are called the prior. The name comes from Bayesian inference, where a prior is what you believe before seeing any data. The link between TFMs and Bayesian inference was made formal in “Transformers Can Do Bayesian Inference” <d-cite key="muller2022transformers"></d-cite>, the paper introducing prior-data fitted networks (PFNs), backbone of these TFMs. During pre-training, a TFM repeatedly sees tables from the generator and minimizes its prediction loss on held-out targets given the labeled context rows. Across millions of such tables, gradient descent pushes the weights toward the Bayes-optimal predictor for that generator, thus encoding the generator’s distribution into the network as its prior. That is why these generators are called prior generators. During testing, when you give the model a table as context, it outputs the posterior predictive distribution (PPD), which is a distribution over the target of each unlabeled row. In principle, the prediction came through an approximate Bayesian inference, and that approximation is expected to be good only for tables that are close to what the generator could produce.

A natural followup is why, if TFMs are meant to predict on real tables, we do not just train them on real tables? After all, large language models (LLMs) learn from real text. The catch there is that text, especially in a high-resource language like English, is abundant, and a word carries its meaning from one document to the next. But tables are not like this. They are scattered, stay mostly behind organizational privacy walls, and the same number can mean entirely different things in different tables (think of 30 miles and 30 degrees Celcius). The privacy restrictions means that ones available on the web are mostly low quality. For example, the largest web collection has around 627M tables TabLib; <d-cite key="eggert2023tablib"></d-cite>, and under 1% survived filtering into a training set <d-cite key="gardner2024large"></d-cite>. Thus, to make TFMs work across a vast range of tables, most teams take the other route and write their own synthetic data generators. Each one carries its own assumptions about what tables look like, from how many rows and columns they have to the causal relationships between their columns.

## Inside the jungle of prior generators

That preference for cause and effect goes back to the first TabPFN paper <d-cite key="hollmann2023tabpfn"></d-cite>, which built its prior on two separate ideas. The first is that real tables are often produced by cause-and-effect processes. So, the prior is built from structural causal models (SCMs), random graphs in which every node is computed from its direct causes and its own noise. The second is Occam’s razor, the old principle that simpler explanations should be preferred. Therefore, among all graphs that could explain a table, the simpler ones, with fewer nodes and parameters, are sampled more often. Most generators since then have followed this recipe. Each draws a random cause-and-effect graph first. It gives each node a random function of its parents, adds noise to each node, and designates some nodes as features and one as the target. Thus, the target can be a cause *or* an effect of its features, as in real data. This recipe is the common trunk of this jungle of prior generators, and what grows from it depends on how each TFM training team fills in the detailed ingredients.

Across the field, research groups from university labs to companies like Prior Labs and NVIDIA start from this common trunk and then make four model-specific choices. The first one is which column depends on which, i.e. the causal graph, and where noise enters. The second choice is how a column is computed from the columns it depends on, for example by a small neural network or by tree-like if-else rules. The third is filtering the tables and deciding which of the generated tables are worth keeping. Finally, the last choice is adding realism, such as missing values, correlated feature blocks, spatial patterns, and time series. Table 1 below shows what the generators associated with popular TFMs do on these choices. For example, TabForest uses one very deep decision tree trained on pure noise, accepting that its tables look unrealistic and claiming that this helps in fine-tuning. On the other hand, TabICL v2 throws away any table that a quick tree model cannot learn from, and ends up training on about 35 million tables and still beating TabPFN v2, which was trained on about 130 million. The last two columns of the table also show what is public. An important distinction there is that almost all models provide their weights and inference code for research purposes at least. However, the prior generator behind those weights often is not public.

<div id="tab:general" class="l-page">

<style>
#tab-general-t { table-layout: fixed; width: 100%; min-width: 760px; border-collapse: collapse; font-size: 0.8rem; }
#tab-general-t th, #tab-general-t td { padding: 8px 9px; vertical-align: top; text-align: left; line-height: 1.45; font-size: inherit;
  border-top: none; border-bottom: 1px solid var(--global-divider-color); }
#tab-general-t thead th { font-weight: 600; vertical-align: bottom; border-bottom: 2px solid var(--global-divider-color); }
#tab-general-t tbody td:first-child { font-weight: 500; }
#tab-general-t tbody tr:nth-child(even) td { background: rgba(127, 127, 127, 0.06); }
#tab-general-t td.na { color: var(--global-text-color-light); }
#tab-general-t caption { line-height: 1.5; padding-bottom: 10px; }
</style>

<div style="overflow-x:auto;">
<table id="tab-general-t">
<colgroup>
<col style="width:11%"><col style="width:17%"><col style="width:20%"><col style="width:13%"><col style="width:15%"><col style="width:11%"><col style="width:13%">
</colgroup>
<caption><strong>Table 1:</strong> <em>A first walk through the
jungle.</em> Each row is one general-purpose generator and each column
is one choice its authors made. A dash marks what the paper does not
tell us.</caption>
<thead>
<tr class="header">
<th style="text-align: left;">Generator</th>
<th style="text-align: left;">Dependency graph and noise</th>
<th style="text-align: left;">How a column is computed</th>
<th style="text-align: left;">Which tables are kept</th>
<th style="text-align: left;">Added realism</th>
<th style="text-align: left;">Model code and weights public?</th>
<th style="text-align: left;">Generator code public?</th>
</tr>
</thead>
<tbody>
<tr class="odd">
<td style="text-align: left;">TabPFN
v1 <d-cite key="hollmann2023tabpfn"></d-cite></td>
<td style="text-align: left;">Random neural network with connections cut
at random</td>
<td class="na">—</td>
<td class="na">—</td>
<td class="na">—</td>
<td style="text-align: left;">Yes</td>
<td style="text-align: left;">Yes</td>
</tr>
<tr class="even">
<td style="text-align: left;">TabPFN
v2 <d-cite key="hollmann2025tabpfnv2"></d-cite></td>
<td style="text-align: left;">Adds categorical encoding; new nodes
attach more often to high-degree nodes</td>
<td style="text-align: left;">Tree-like if-else rules alongside neural
layers</td>
<td class="na">—</td>
<td class="na">—</td>
<td style="text-align: left;">Yes</td>
<td style="text-align: left;">No</td>
</tr>
<tr class="odd">
<td style="text-align: left;">TabICL
v1 <d-cite key="qu2025tabicl"></d-cite></td>
<td class="na">—</td>
<td style="text-align: left;">19 activation functions (up from 4); about
a third of tables from tree-based models</td>
<td class="na">—</td>
<td class="na">—</td>
<td style="text-align: left;">Yes</td>
<td style="text-align: left;">Yes</td>
</tr>
<tr class="even">
<td style="text-align: left;">TabICL
v2 <d-cite key="qu2026tabiclv2"></d-cite></td>
<td style="text-align: left;">Graphs where a node can have several
parents; hidden values act as noise</td>
<td style="text-align: left;">Mix of eight connection types</td>
<td style="text-align: left;">Drops tables a quick tree model cannot
learn from</td>
<td class="na">—</td>
<td style="text-align: left;">Yes</td>
<td style="text-align: left;">Yes</td>
</tr>
<tr class="odd">
<td
style="text-align: left;">Mitra <d-cite key="zhang2025mitra"></d-cite></td>
<td class="na">—</td>
<td style="text-align: left;">Half the tables labelled by a trained
model (forest, boosting, tree) on random data; half from the TabPFN v1
prior</td>
<td class="na">—</td>
<td class="na">—</td>
<td style="text-align: left;">Yes</td>
<td style="text-align: left;">No (pseudocode only)</td>
</tr>
<tr class="even">
<td
style="text-align: left;">TabForest <d-cite key="denbreejen2024tabforest"></d-cite></td>
<td class="na">—</td>
<td style="text-align: left;">One very deep decision tree trained on
pure noise</td>
<td class="na">—</td>
<td class="na">—</td>
<td style="text-align: left;">Yes</td>
<td style="text-align: left;">Yes</td>
</tr>
<tr class="odd">
<td
style="text-align: left;">LimiX <d-cite key="limix2025"></d-cite></td>
<td class="na">—</td>
<td style="text-align: left;">Random untrained trees; convolutions along
rows</td>
<td class="na">—</td>
<td class="na">—</td>
<td style="text-align: left;">Yes</td>
<td style="text-align: left;">Not found</td>
</tr>
<tr class="even">
<td style="text-align: left;">Kumo
Tabular <d-cite key="kumotabular"></d-cite></td>
<td class="na">—</td>
<td class="na">—</td>
<td class="na">—</td>
<td style="text-align: left;">Missing values, correlated blocks, spatial
and time structure</td>
<td style="text-align: left;">Yes</td>
<td style="text-align: left;">Yes</td>
</tr>
<tr class="odd">
<td style="text-align: left;">TabPFN 2.5 / 3 /
3.5 <d-cite key="tabpfn25,tabpfn3,tabpfn35"></d-cite></td>
<td class="na">—</td>
<td class="na">—</td>
<td class="na">—</td>
<td style="text-align: left;">Same list as Kumo Tabular (draft names
TabPFN 3)</td>
<td style="text-align: left;">Yes (weights under a non-commercial
licence)</td>
<td style="text-align: left;">No (described in text only)</td>
</tr>
</tbody>
</table>
</div>

</div>

<div id="tab:task">

<style>
#tab-task-t { table-layout: fixed; width: 100%; border-collapse: collapse; font-size: 0.85rem; }
#tab-task-t th, #tab-task-t td { padding: 8px 10px; vertical-align: top; text-align: left; line-height: 1.45; font-size: inherit;
  border-top: none; border-bottom: 1px solid var(--global-divider-color); }
#tab-task-t thead th { font-weight: 600; border-bottom: 2px solid var(--global-divider-color); }
#tab-task-t tbody + tbody tr:first-child td { border-top: 2px solid var(--global-divider-color); }
#tab-task-t td.grp { font-weight: 500; }
#tab-task-t caption { line-height: 1.5; padding-bottom: 10px; }
</style>

<div class="l-body-outset" style="overflow-x:auto;">
<table id="tab-task-t">
<colgroup>
<col style="width:24%"><col style="width:18%"><col style="width:58%">
</colgroup>
<caption><strong>Table 2:</strong> <em>A few corners of the jungle.</em>
A few task-specific generators, grouped by the generated
output.</caption>
<thead>
<tr class="header">
<th style="text-align: left;">Group</th>
<th style="text-align: left;">Generator</th>
<th style="text-align: left;">What it generates</th>
</tr>
</thead>
<tbody>
<tr class="odd">
<td class="grp" rowspan="3">Curves over time</td>
<td
style="text-align: left;">ForecastPFN <d-cite key="dooley2023forecastpfn"></d-cite></td>
<td style="text-align: left;">Waves with periods of 7, 30.5 and 365.25
days, multiplied by noise</td>
</tr>
<tr class="even">
<td
style="text-align: left;">LC-PFN <d-cite key="adriaensen2023lcpfn"></d-cite></td>
<td style="text-align: left;">Three standard curve shapes, mixed and
added (learning curves)</td>
</tr>
<tr class="odd">
<td
style="text-align: left;">KinPFN <d-cite key="scheuer2025kinpfn"></d-cite></td>
<td style="text-align: left;">A few bell curves on a time axis (RNA
folding times)</td>
</tr>
</tbody>
<tbody>
<tr class="even">
<td class="grp" rowspan="2">Geometry and smooth surfaces</td>
<td
style="text-align: left;">FoMo-0D <d-cite key="shen2024fomo0d"></d-cite></td>
<td style="text-align: left;">Points inside a high-dimensional blob,
with a labelled outlier outside</td>
</tr>
<tr class="odd">
<td
style="text-align: left;">PFNs4BO <d-cite key="muller2023pfns4bo"></d-cite></td>
<td style="text-align: left;">Three priors for one task: simple Gaussian
process, Bayesian neural networks, HEBO+ with irrelevant features</td>
</tr>
</tbody>
<tbody>
<tr class="even">
<td class="grp" rowspan="3">Causal inference</td>
<td
style="text-align: left;">CausalPFN <d-cite key="balazadeh2025causalpfn"></d-cite></td>
<td style="text-align: left;">Real tables combined with causal models
that assume no hidden confounders</td>
</tr>
<tr class="odd">
<td
style="text-align: left;">Do-PFN <d-cite key="robertson2025dopfn"></d-cite></td>
<td style="text-align: left;">Random causal graphs paired with
intervened versions, hidden confounders included</td>
</tr>
<tr class="even">
<td
style="text-align: left;">CausalFM <d-cite key="causalfm2025"></d-cite></td>
<td style="text-align: left;">Specialised causal-model priors, later
extended to partial graphs and time series</td>
</tr>
</tbody>
<tbody>
<tr class="odd">
<td class="grp">Outside the groups</td>
<td
style="text-align: left;">FairPFN <d-cite key="robertson2025fairpfn"></d-cite></td>
<td style="text-align: left;">Protected attributes written directly into
the prior</td>
</tr>
</tbody>
</table>
</div>

</div>

Of course not every team tries to cover all tables. There are multiple works which have designed a prior generator to only predict on specific task tables. This specialized generator side of the prior jungle has grown significantly too. Table 2 above lists nine of these generators in three groups. We term this “my jungle, my way” and fundamentally, generators actually find corners via avoiding choices like causal graphs. Like some generators only use simple curves unfolding over time or training steps, without causal graphs at all. ForecastPFN, for example, generates time series from waves that repeat every 7, 30.5, and 365.25 days multiplied by noise. A second group steps off the time axis and back into multi-dimensional feature space but still skips causal arrows in favor of simple geometry and smooth surfaces. For tabular outlier detection, FoMo-0D simply generates rows as points inside a high-dimensional blob with a labeled outlier sitting outside it, and even the authors were “surprised” that it worked on real data. For Bayesian optimization, PFNs4BO goes further and builds three separate priors for the exact same task. A third group brings back the causal graphs, yet even inside this one task the generators disagree on whether hidden confounders (unseen factors that drive several columns at once) exist. CausalPFN combines real tables with clean SCMs assuming no hidden confounders, while Do-PFN pairs random causal graphs with intervened “do” worlds that include hidden confounders. Other teams build bespoke generators for clustering, filling missing values, brain scans, molecules, physics equations, graphs, and single cells. Count both sides together, and we now have roughly 45 separate Python scripts scattered across the field. The interactive visualization below lets you inspect ten of these generators directly, five general-purpose and five task-specific, and see the kinds of tables each one produces.

<div class="l-page">
  <iframe src="{{ 'assets/html/2027-04-30-jungle-of-priors/ten_generators.html' | relative_url }}" frameborder="0" scrolling="auto" height="760px" width="100%"></iframe>
</div>

## Does the prior actually matter?

The numbers coming from various ablations answer that question in the affirmative, and not by a small margin. In the TabICL v2 ablations <d-cite key="qu2026tabiclv2"></d-cite>, changing the prior generator moved performance more than changing the optimizer or the architecture. Recently, Türkmen et al. <d-cite key="turkmen2026evaluating"></d-cite> did a prior ablation by keeping the architecture fixed across 11 priors. Five of them actually ended up winning on different datasets. Similarly, in Drift-Resilient TabPFN <d-cite key="helli2024drift"></d-cite>, changing only the prior raised out-of-distribution accuracy from 0.688 to 0.744 and ROC AUC from 0.786 to 0.832. Further, during the out-of-prior testing of Mitra <d-cite key="zhang2025mitra"></d-cite> sharp performance drop has been observed. Explanation of these results is the problem, pointed out by Türkmen et al. <d-cite key="turkmen2026evaluating"></d-cite>, that we still cannot “look” at a generator and know whether it is the right prior for the TFM we want to build. Currently, the only way to judge prior quality for TFM performance is to train a TFM on it from scratch and test it (which needs &#91;TODO: compute, e.g. GPU-days&#93;). Even after spending that compute (assuming you have it at the first place), the answer is rarely clear because a prior does not work in isolation, and TFM performance depends on many decisions taken during pretraining.

A set of pretraining decisions covers model architecture, training routines, and preprocessing. However, all of these currently come bundled with the prior generator of a released TFM. This implies that when one model beats another on a benchmark, the gains, or even part of them, cannot be cleanly attributed to the prior only. It is even more convoluted as there are interaction effects between architecture and prior generators. For example, TabICL v2 found that gains over new prior were coupled with new architecture, and the old architecture showed no benefit of the new prior. This is a clear evidence that a synthetic dataset only pays off if the network and training budget can actually capture the structure it generates (and of course we don’t know without training when they can). That means one cannot ask the question “Is Prior A better than Prior B?” directly because the answer also depends on the model architecture, at least.

This puts us in a spot where we need to make a call on prior design even before we start training anything. The reason is simple. A prior is a fixed amount of belief. If spread widely, it becomes thin everywhere, and if concentrated, it gets strong in one place and is absent (or nearly absent) elsewhere. Every team building TFMs must make one choice up front, whether to build a prior that covers any table or a prior that knows a specific type of table for a specific task. A universal prior aims to cover all possible types of tables and build a generic model like TabPFN. It optimizes for “coverage”, i.e., how many types of tables the model has seen. In this case, the inductive bias baked into the weights averages over every kind of table for its starting guess. This means it can be very far from the right answer for any one table. For a wide prior, therefore, the model might need many rows before its guess moves from that average to the exact pattern in your table <d-cite key="nagler2023statistical"></d-cite>. This becomes an issue of ‘weak inductive bias’ in low-context predictions.

On the other side of aisle, a task-specific prior aims for “sharpness”, which is how strongly the model believes in its one domain, such as RNA folding. With a stronger inductive bias already baked into the weights, its starting guess is close to the right answer for that type of table, so a few rows of context should be enough to move the PPD closer to the true answer. What you lose with sharpness is the ability to predict with calibrated confidence. For tables completely outside the domain, the model gets confidently wrong as more rows are added (see “Bayes’ Power” <d-cite key="muller2024bayes"></d-cite> ), the opposite of how we want an ICL model to behave. This tradeoff between coverage and sharpness appears clearly in recent models. Drift-Resilient TabPFN concentrates its prior on distribution shifts, so it gains on shifted data and dips slightly on normal data. In TabClustPFN <d-cite key="tabclustpfn"></d-cite>, a model trained only on the ZEUS <d-cite key="zeus"></d-cite> clustering prior generator was best on synthetic tables from that same generator, but weaker on other kinds of tables. TabPFN-TS <d-cite key="hoo2025tabpfnts"></d-cite>, which applies a general TabPFN to forecasting, works well but cannot continue a trend beyond the values it has seen, because its prior generator never had such tables. So narrowing a prior is beneficial when our assumptions match the real tables we are targeting, yet we lose that advantage fast the moment the data steps even slightly outside them.

Neither universal nor task-specific priors are easy to get. Universal priors need huge compute and larger models. For example, TabPFN v2 uses 130 million tables and trained for two weeks on 8 GPUs. For task-specific priors, you need deep domain knowledge to write a good prior generator. Even then, testing requires training a new model from scratch and evaluating it. Worse, even a carefully written domain prior can still end up badly calibrated or brittle whenever real tables differ slightly from what the generator assumed. The choice between them also depends on the user’s tables. We did test this ourselves. We fine-tuned Kumo Tabular Small on a variety of previously published generators. It helped with 50 rows of context for the correct prior and did not help much with over 1,000 rows. So the right prior for a generic model depends not only on the domain, but also on table size, as shown in Figure 1.

<div class="l-body">
  <img src="{{ 'assets/img/2027-04-30-jungle-of-priors/context_size_finetune_gain.png' | relative_url }}" alt="Change in ROC-AUC against the released model versus context size, for fine-tuning on the matched generator and on mismatched generators." style="display:block;width:100%;max-width:640px;height:auto;margin:0 auto;">
</div>
<div class="caption">
  <strong>Figure 1:</strong> Effect of prior choice across context sizes when fine-tuning Kumo Tabular small on published prior generators. The generators are the TabPFN v1 MLP and Gaussian-process priors, the TabICL MLP and tree SCM priors, the TabForest forest prior, and the TICL prior. Line plot with context size (number of labelled rows) on the horizontal axis and ROC-AUC (or accuracy) on the vertical axis. Two lines plus a dashed zero line: the base model, the model fine-tuned on the matched prior generator, and the model fine-tuned on mismatched prior generators (averaged), each with a shaded band of 95% bootstrap intervals over 240 test tables. Matching the prior helps substantially at 50 rows of context, while the gap narrows as the table exceeds 1,000 rows.
</div>

## Why Python code is the bottleneck

Part of why picking the right prior is so hard is that every generator in this jungle is defined only by its Python code. The papers try to describe these generators in words, but the exact tables are decided by their code. That requires comparing two Python programs directly, which is hard to do. Their similarities and differences are not clearly visible in their descriptions. For example, TabPFN’s “prior bag” sounds like an even mix of various priors, but reading the code reveals that 73 to 96 percent of its tables come from the MLP prior only. On the other hand, TICL <d-cite key="ticl"></d-cite> and TabPFN use the same network class, yet draw every setting differently in code, generating different sets of tables. You would not easily guess either of these just by reading the papers. Moreover, Türkmen et al. <d-cite key="turkmen2026evaluating"></d-cite> found that different generators (like tree and MLP) from the same library make tables that look more similar than the same type of generator from different libraries. This suggests that the exact code determines the generated tables just as much as the mechanism described in the paper. And some of this code is no longer public, since TabPFN 2.5, 3 and 3.5 describe their generators only in words. Currently, we can compare priors only indirectly, by reading code, comparing statistics of generated tables, or training a model from scratch. Whether you want a universal prior or a specific one, a direct comparison needs one common way to write priors down. So how can we compare prior generators directly, judge which one fits a task, and search over them without training every model from scratch?

Interestingly, we know the aim of these generators is to cover the mechanics of all real tables, yet we have remarkably little evidence on whether any of them achieves that aim and how well. Recently, Zhao et al. <d-cite key="zhao2026structural"></d-cite> defined a structural coverage metric and asked whether these generators make tables that look like the real benchmark tables (TabArena) on which TFMs are regularly ranked. They report that even TabICL v2’s prior, the broadest open prior, reaches only about 58 percent structural coverage of TabArena’s classification tables. Note that comparing tables through structural statistics such as feature distributions, dependencies, and missingness is only one way to measure how close synthetic tables sit to real ones. Further, closed priors behind private codebases might also cover more ground, but we are not aware of such testing results. Labs widen these generators on the assumption that covering more real tables will directly make a TFM better. But even the link between prior broadness and TFM quality is yet to be established. We found two 2026 papers which point in different directions on it. Structural Coverage <d-cite key="zhao2026structural"></d-cite> found, across four models, that the one whose prior is closer to a benchmark table usually ranks better on it. Mind the Gap <d-cite key="davies2026mind"></d-cite> found that the TabICL prior covers only a narrow region of real tables, and, more importantly, that a table’s distance from that prior does not predict the quality of TabICL predictions on it. Therefore, partial coverage and a loose link to accuracy leave us with the open problem of capturing all real tables in a single prior.

This open problem has been hinted at in recent literature, too. Mitra <d-cite key="zhang2025mitra"></d-cite> chose the generators for its mixture using three tests, O’Prior <d-cite key="bouadi2026shaping"></d-cite> found that variety of mechanisms drove transfer the most, and RTFM <d-cite key="peroni2025rtfm"></d-cite> shifts the generator’s settings during training towards tables where the model falls furthest behind strong baselines. In search of clear answers, Türkmen et al. <d-cite key="turkmen2026evaluating"></d-cite> trained the same model on each of 11 priors, but found no single winner and ended the analysis suggesting the need for measures of prior quality that predict downstream usefulness. You can see that each paper answers a part of the same question about which generator to pick, for which use, and how to judge it before training. But none can answer it fully, because each can test only the few generator programs it had. Mind the Gap studied a single prior because it was the only one with open code and default settings, and Structural Coverage could rebuild only four generators, leaving TabPFN out. Therefore, with code as the only definition, testing is possible but characterization of the space around those priors is not.

At this point, you might think that, as Türkmen et al. <d-cite key="turkmen2026evaluating"></d-cite> said different priors wins for different datasets, variety in prior generators is a healthy thing. After all, one can pick what one wants, right? Not really with the current level of ambiguity. For a variety in generators to be helpful, we must be able to a) describe or measure the differences in two different priors and b) pinpoint which prior was used to train a particular TFM. Currently we can do neither. For the first, we lack any uniform framework, scale or measure to compare two Python-code-based prior generators. For the second, we only have partial information about prior–TFM relationships in the public domain, as several models (TabPFN 2.5 onward, LimiX, Kumo) come with weights but no generator code. Therefore, the current variety adds to the confusion and does not provide clarity.

Let's think what we will need to obtain the clarity in prior generators. Simplest way we feel is to make a checklist of features which define these prior generators. We argue that if every paper that trains a TFM provides answers of following seven questions about its prior generators, we the readers will be able to compare generators side by side, without training a model.

1.  What does the graph between columns look like, and how large can it grow?

2.  Once a column has its parents, what rule turns them into its values? A small neural net, a tree, a plain sum? And how often is each rule picked?

3.  Where does the noise go in, and what kind of noise is it?

4.  Do you throw some tables away? If yes, by what test, and how many fail it?

5.  What do you add on top to make the tables look real, like missing values, categories or a time order?

6.  How many rows, features and classes can a table have, and how are these numbers picked?

7.  Which exact settings produced the checkpoint you released, and can we see that code?

Notice that first five questions follow the four choices from [Inside the jungle of prior generators](#inside-the-jungle-of-prior-generators), and the last two are about sizes and release. And we are not asking labs to give away their code. Even a closed prior can be described this way, which also helps with the second problem above, knowing which prior trained which model. Importantly, the checklist is different than python code. It is a first step towards a grammar, in which two priors can be compared answer by answer.

## The open problem: a common language for priors

We now know that a common language of priors is missing. But if we had to write every existing tabular prior generator in one language, what would it look like? Think of the checklist above as a start, with questions naming the slots. Imagine each answer is turned into a choice from a fixed list. Then we get a fixed set of slots to fill, and we can call that the grammar. In such a grammar, each filled-in form would be a generator in itself. This unlocks a map where all possible forms make up the space, and each point in that space (or a lump of points) is a generator. Two generators can then be compared slot by slot, without training anything. However, the slots must also record how each setting is sampled, since we know that TICL and TabPFN in [Why Python code is the bottleneck](#why-python-code-is-the-bottleneck) use the same parts yet generate different tables. Also, comparing two filled-in forms is not the same as comparing the tables they produce. Yet we argue that a grammar of this type would allow us to move through the space to search for the best generator for a particular task, or even mix different generators. This is not a new idea in machine learning. Gaussian processes have a defined kernel space that can be searched over, and kernels can be combined together <d-cite key="duvenaud2013structure"></d-cite>. In symbolic regression, equations are built from a grammar of operators. Probabilistic programs can be synthesized from a grammar <d-cite key="saad2019bayesian"></d-cite>. Today, there is no such grammar for prior generators in TFMs.

Below is a very naive toy example of what such a grammar with just four slots could look like. Let, two input features $$ x_1 $$ and $$ x_2 $$ are on the axes, and the target $$ y $$ can be a classification or a regression problem, and the background color shows $$ y $$ at every point, as flat patches for classes or a smooth gradient for regression. The table formed from these choices is shown on the right side. Real generators make tens (maybe hundreds?) of such choices. Building such a shared form, grown well beyond four slots, is an important and open challenge.

<div class="l-page">
  <iframe src="{{ 'assets/html/2027-04-30-jungle-of-priors/toy_grammar.html' | relative_url }}" frameborder="0" scrolling="auto" height="830px" width="100%"></iframe>
</div>

Of course, a shared grammar by itself is only a syntax. Two forms filled with numbers can look close on paper and still train models that behave differently. This means the real research problem sits one layer deeper. We need a language that connects the choices inside a generator to what a trained TFM will actually do on a user’s table, including when it stays calibrated, which architecture can learn it, and when a few dozen rows of context are enough. Once that link exists, the payoff goes well beyond pretraining from scratch. You could find the right point in the grammar for a small real table and draw synthetic rows to fine-tune an existing model or pass them in as extra context.

TFMs have already broken the old habit of fitting a fresh model for every CSV, yet the synthetic worlds behind them are still trapped inside forty-five isolated scripts. If you are planning to train a TFM, start tomorrow by answering the seven questions above for your prior. By writing these simulators in one shared language will allow us to map this jungle of priors and start building a real science of tabular priors.
