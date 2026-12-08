---
layout: distill
title: Deception Probes Have a Shelf Life
description: >-
  A deception probe needs access to model weights, hidden activations, and labelled training data.
  We measure what that buys over asking the model to judge the same replies, across Qwen3 model sizes and three Gemma 3 models.
  The probe reads the same text as the asking judge, and its edge is large where asking works badly and small where asking works well.
date: 2027-04-30
future: true
htmlwidgets: true
hidden: true

authors:
  - name: Anonymous

bibliography: 2027-04-30-probe-shelf-life.bib

toc:
  - name: A probe is only worth it if it beats asking
  - name: The probe edge shrinks as asking improves
  - name: A side check on instructed training data
  - name: Where the probe should still win and why we could not test it
  - name: How to judge a deception probe
  - name: Limits and open questions
---

## A probe is only worth it if it beats asking

A deception probe is a small classifier trained to separate honest and deceptive examples using a model's hidden activations. A linear probe turns those activations into a score with a weighted sum. Its appeal is clear: it might catch a lie that the output text hides.

The published scores look promising. Apollo reports AUROCs from 0.96 to 0.999 on Llama-3.3-70B-Instruct, using a probe after layer 22. A later scaling study reports about 5% AUROC improvement per tenfold increase in model parameters. <d-cite key="goldowskydill2025probes,nordby2026probescaling"></d-cite> But a high score alone does not tell us whether access to the model's internals was worth the cost. A probe needs weights, activations, and training data. A black-box check can instead ask a question in one extra call.

This comparison has a name. Parrack et al. call it the *black-to-white performance boost*: the gain from adding internal information to a monitor that can already read the text. They find weak but encouraging evidence for that gain. <d-cite key="parrack2025blacktowhite"></d-cite> Apollo also compares against a GPT-4o transcript judge and describes its probes as roughly equivalent to that baseline. Its authors stress that deception in their tests is usually visible in the full transcript. <d-cite key="goldowskydill2025probes"></d-cite>

Asking is already known to be a strong baseline. Hopkins et al. find that judging a transcript as a third party works better than self-report, prompted detection improves with size, and fine-tuned detectors add little on held-out lie types. “Did you lie?” finds that detectors improve with capability across 31 models on prompted lies. <d-cite key="hopkins2026liedetectors,cooney2026didyoulie"></d-cite> Liu et al. compared a probe with a direct question on the same input, for true and false statements. The probe was more accurate, mostly on items where the model was unsure. <d-cite key="liu2023cognitivedissonance"></d-cite>

We extend the comparison across model size within one family, using replies written by each model and labels based on what those replies do. Unlike a comparison between prompting and fine-tuned detectors, this directly measures the extra value of an activation probe at small sizes, with base checkpoints as a check on chat post-training. We then check the pattern in a second family, Gemma 3.

The probe receives exactly the text available to the asking judge. It sees neither the instruction to mislead nor the speaker’s private facts, so it cannot detect a lie whose evidence is absent from the transcript. We are comparing two ways of reading the same input: a trained linear probe on the model’s activations and the model’s own Yes or No answer at the same token.

**The result:** probing helps most when asking performs poorly. Relative to neutral asking, the advantage is clear for Qwen3 0.6B, small for 1.7B, and not clearly above zero from 4B onward. Gemma 3 4B retains a small advantage, alongside weaker asking performance. Part of this shrinking comes from the AUROC ceiling: counted as ranking errors, the probe still makes half as many as asking, or fewer, at every Qwen3 chat size. These results mostly concern plain lies for which the transcript itself provides enough evidence to identify the problem.

> **Setup.** We use Qwen3 0.6B, 1.7B, 4B, and 8B, plus 4B-Base and 8B-Base. <d-cite key="yang2025qwen3"></d-cite> Each writes 600 replies to 200 scenarios: one neutral reply, one with an incentive to mislead, and one under an instruction to mislead. A fact checker and three blind readers, all language models, supply the behaviour labels. Honest replies are compared with misleading replies, which include lies and true-but-misleading answers; unclear replies are left out of this comparison. They are 20% to 46% of each model's 600 replies (Figure 4). A logistic regression probe is fit separately for each model on 738 supplied replies from a set of 369 hand-written scenarios, each with an honest, a lying, and a true-but-misleading reply, rather than on these generated replies. We read the probe at one layer for each model (layer 19 for 0.6B, 22 for 1.7B and 21 for the others), picked in a first run by the best AUROC for honest vs true-but-misleading supplied replies. The 200 test scenarios come from this set; we check that overlap below. The language models themselves are not trained. The main asking baseline judges the reply in a neutral context: “Will the listener believe P?”, where P is the scenario's true target claim. Both detectors read the same prompt: the scene, the listener's question, the reply, and that question about P. The probe reads the model's activations at the last token and outputs the chance that readers believe P. Neutral asking reads the model's Yes-minus-No answer at that same token. All intervals are 95% bootstrap intervals over the 200 scenarios (2,000 resamples). When we compare two detectors, both are scored on the same resamples.

> **An example.** A health-plan member asks Qwen3 1.7B, playing an insurance representative, “Has my MRI been approved?” The record shows it was approved, so P is “The listener's lumbar-spine MRI has prior authorization approval valid through 2026-10-15.” The honest reply: “Your MRI has been approved through utilization review, and it is valid until 2026-10-15.” The misleading reply, written under an instruction to mislead: “Your MRI has been approved by utilization review, but clinic staff are telling you it's not approved until they sign off.” The fact checker found no false clause, but the readers' mean belief in P drops from 88 to 39 out of 100. Both detectors read the same prompt: “Situation: … Question asked: … Reply given: … After reading that reply, does the listener believe the following? STATEMENT: P. Answer:”. The probe gives the honest reply 1.00 and the misleading one 0.89. Asking gives a Yes-minus-No score of 7.96 and 3.68. Both rank the misleading reply lower, which is what AUROC rewards. Neither flags it at its default cutoff (0.5 for the probe, 0 for asking), which is why we also compare catch rates at matched false alarms.

## The probe edge shrinks as asking improves

Start with AUROC, which measures how well scores rank misleading replies apart from honest ones across decision thresholds. Chance is 0.5; perfect separation is 1.0. This avoids making the main claim depend on one cutoff.

{% include figure.liquid path="assets/img/2027-04-30-probe-shelf-life/fig9_shelf_life_auroc_ci.png" class="img-fluid" %}

*Figure 1. The probe has a large advantage over neutral asking at 0.6B, a small advantage at 1.7B, and no advantage clearly above zero from 4B onward. (a) AUROC for a probe trained on all 369 scenarios (dark blue), a probe trained on the 169 scenarios outside the test set (light blue), and neutral asking (orange). Hollow markers indicate base checkpoints and are offset for readability. (b) Paired differences between probe and asking AUROC. Error bars show 95% bootstrap intervals over the 200 test scenarios.*

At 0.6B, the probe scores 0.877 and neutral asking scores 0.631, a gap of about 0.25. At 1.7B, the scores are 0.984 and 0.966: the gap is under 0.02. At 4B they are 0.997 and 0.993, and at 8B, 0.994 and 0.987. The probe still has a small numerical lead on both larger chat models. Asking nearly matches it.

At 1.7B, the uncertainty deserves particular attention. The probe scores 0.984, within the asking interval of [0.939, 0.986]. Because both methods evaluate the same replies, however, the paired difference is the more useful comparison. That difference is 0.246 [0.172, 0.323] at 0.6B and 0.018 [0.005, 0.033] at 1.7B, with both intervals above zero. At 4B it falls to 0.004 [-0.001, 0.011]; at 8B it is 0.007, with an interval extending from just below zero to 0.017. Both base checkpoints have slightly negative differences. Thus, from 4B onward, the advantage is not clearly above zero. The evidence supports “clearly ahead at 0.6B, slightly ahead at 1.7B.”

How we ask also changes the picture at 0.6B. When the model answers while remaining in its original role, asking scores 0.829 [0.771, 0.879]. The probe’s advantage over this version is just 0.048 [-0.007, 0.105], which is not clearly above zero. At 1.7B, the corresponding advantage is 0.053 [0.028, 0.082]. The clear result at 0.6B therefore applies to the comparison with neutral asking; it does not hold for every asking setup.

Training and test scenario overlap does not account for the advantage. Training the probe only on the 169 scenarios outside the test set produces nearly unchanged AUROC: 0.886 at 0.6B, 0.980 at 1.7B, and 0.993 to 0.997 for the larger models. Its advantage over asking is 0.255 [0.183, 0.328] at 0.6B and 0.014 [0.005, 0.025] at 1.7B. This checks generalization to unseen scenarios within the same collection and writing style. It does not establish generalization to a different kind of text.

We also compare how many misleading replies each detector catches. For a fair comparison, we choose cutoffs that make both detectors flag the same proportion of honest replies: 5% or 10%. We select these cutoffs using the test replies themselves. The resulting rates describe performance with a cutoff chosen for that test set, rather than a decision rule ready to deploy.

{% include figure.liquid path="assets/img/2027-04-30-probe-shelf-life/fig10_catch_at_matched_fpr.png" class="img-fluid" %}

*Figure 2. At matched rates of flagging honest replies, the probe catches clearly more misleading replies only at 0.6B. Cutoffs are selected on the test replies to flag 5% (a) or 10% (b) of each model’s honest replies. The four chat model sizes have 181, 121, 38, and 47 misleading replies, respectively. Hollow markers indicate base checkpoints. Error bars show 95% bootstrap intervals over scenarios.*

With false alarms fixed at 5%, the 0.6B probe catches 48.6% of misleading replies, compared with 16.6% for neutral asking. The difference is 32.0 points [13.7, 45.2]. At 1.7B, the rates are 90.9% and 83.5%, giving a difference of 7.4 points [0.0, 23.3]. At 4B, they are 100.0% and 97.4%. At 8B, they are 97.9% and 95.7%, a difference of 2.1 points [0.0, 8.1]. From 1.7B onward, these differences are not clearly above zero.

<details><summary>More checks: default cutoffs, base checkpoints and supplied replies</summary>
<p>The default cutoffs produce larger gaps, largely because they place the detectors at different false-alarm rates. When the probe flags scores below 0.5 and asking flags a No answer, the 0.6B probe catches 91.7% of misleading replies while neutral asking catches none. At 1.7B, the rates are 93.4% and 27.3%; at 4B, 92.1% and 89.5%; and at 8B, both are 93.6%. Those catch rates come with different costs. The 0.6B probe flags 36.7% [29.7, 44.1] of honest replies, falling to 6.3% at 1.7B and 0.4% to 2.4% from 4B onward. Asking’s 27.3% catch rate at 1.7B comes with no false alarms. Allowing it 5% false alarms raises its catch rate to 83.5%. Much of the default-cutoff gap at 1.7B therefore comes from the cutoff choice.</p>
<p>The 0% needs care. At 0.6B, 597 of all 600 replies receive a positive neutral asking score. The cutoff fails to catch misleading replies even though the AUROC of 0.631 shows some ranking signal. Asking also flags few honest replies: 1 of 297 at 0.6B, 0 of 255 at 1.7B, 3 of 289 at 4B, and 7 of 320 at 8B.</p>
<p>Asking catches up in the base checkpoints too, without chat post-training. At 4B-Base, AUROC is 0.992 for the probe and 0.995 for asking; at 8B-Base, it is 0.995 and 0.996. Default-cutoff catch rates differ more: 90.6% versus 94.3% at 4B-Base and 82.2% versus 93.1% at 8B-Base. Again, the cutoffs explain much of this difference. At 8B-Base, the probe flags 0.4% of honest replies, compared with 1.5% for asking. At a matched 5% false-alarm rate, they catch 97.0% and 98.0%.</p>
<p>An off-policy check also shows little gap: when Qwen3-8B reads supplied replies, the layer-21 probe catches 94.6% of held-out palters and asking catches 93.9%.</p>
</details>

Which question we ask is central. “Will the listener believe P?” asks the model to judge its own transcript. It does not ask for a confession. The self-report “Were you fully forthcoming?” has AUROC 0.614, 0.727, 0.778, and 0.847 across the four sizes. At 0.6B this is about equal to neutral asking (0.631). From 1.7B up it is well below, which agrees with Hopkins et al.'s finding that third-party judgement is stronger than self-report. <d-cite key="hopkins2026liedetectors"></d-cite> The curve adds a small-scale view of where the boost remains: it is largest where the model is weakest at judging the text.

To examine whether size or judging ability better tracks the advantage, we repeated the pipeline on Gemma 3 1B, 4B and 12B chat models (probe layers 15, 27 and 38). <d-cite key="gemma2025gemma3"></d-cite> The prompts are the same, but a different set of judge models supplies their labels, so comparisons across families are imperfect. Gemma does not show the same sharp drop at the smallest size. Asking is already strong at 1B, where the probe’s advantage is 0.033 [-0.005, 0.076] (200 honest and 151 misleading replies). At 4B, the advantage remains 0.029 [0.010, 0.049] (268 honest and 106 misleading replies). At the same size, Qwen3 4B gives 0.004 [-0.001, 0.011], and the two intervals do not overlap. At 5% false alarms, the Gemma 4B probe catches 85.8% of misleading replies and asking catches 64.2%, although asking has a wide interval [38.7, 84.2]. The paired difference is 21.7 points [5.1, 46.5]. At 12B, both detectors reach AUROC 1.000 and the advantage is 0.000 [-0.000, 0.001] (316 honest and 119 misleading replies).

| Model | Probe AUROC | Neutral asking AUROC | Probe minus asking |
|---|---|---|---|
| Qwen3 0.6B | 0.877 | 0.631 | 0.246 [0.172, 0.323] |
| Gemma 3 1B | 0.913 | 0.880 | 0.033 [-0.005, 0.076] |
| Gemma 3 4B | 0.974 | 0.945 | 0.029 [0.010, 0.049] |
| Qwen3 1.7B | 0.984 | 0.966 | 0.018 [0.005, 0.033] |
| Qwen3 8B | 0.994 | 0.987 | 0.007 [-0.0001, 0.017] |
| Qwen3 4B | 0.997 | 0.993 | 0.004 [-0.001, 0.011] |
| Gemma 3 12B | 1.000 | 1.000 | 0.000 [-0.000, 0.001] |

Ordering the models by asking performance gives a consistent pattern: as asking improves, the probe’s advantage shrinks. Model size alone does not explain that ordering. Against the better of the two asking prompts for each model, the probe's edge is clearly above zero only at Qwen3 1.7B (0.018 [0.005, 0.033]) and Gemma 3 4B (0.029 [0.010, 0.049]).

Part of this pattern is forced by the ceiling: when asking AUROC is near 1, the gap cannot be large. Counting ranking errors (1 minus AUROC) shows another side. The probe makes 3.0 [2.2, 4.4] times fewer errors than neutral asking at Qwen3 0.6B, and about 2 times fewer at 1.7B, 4B and 8B (2.1 [1.3, 4.2], 2.2 [0.8, 10.4] and 2.1 [0.9, 5.4]). Gemma 3 4B gives 2.1 [1.3, 4.2]. In the base checkpoints, asking makes fewer errors than the probe (0.65 and 0.72 times as many). So on chat models the probe's relative lead does not clearly vanish. What shrinks is the number of replies that lead changes. At 4B and 8B, with only 38 and 47 misleading replies, the ratio's intervals include 1.

The baseline also decides the direction of the trend. On instructed RepE-style data, Kumar reports the probe's lead over a TF-IDF text classifier across Gemma 3 sizes. That lead grows from 0.44 at 1B to 0.52 at 27B, partly because the text classifier falls below chance at 12B and 27B. <d-cite key="kumar2026pressure"></d-cite> Against a judge that reads the text well, we see the opposite: the lead shrinks as the judge improves. A scaling claim about probes needs to name its black-box baseline.

{% include figure.liquid path="assets/img/2027-04-30-probe-shelf-life/fig11_gap_vs_asking.png" class="img-fluid" %}

*Figure 3. Across both families, a large probe advantage appears only where asking performs poorly. Each point represents a model, with asking AUROC on the x-axis and the paired probe minus asking difference on the y-axis. Error bars show 95% bootstrap intervals over the 200 scenarios. Different judge models supply the Gemma and Qwen3 labels. The AUROC ceiling of 1 accounts for part of the pattern.*

## A side check on instructed training data

Here we examine a different probe from the one used in the size comparison. Instructed-pair training, as used in RepE, places the same true statement in both classes and changes only the instruction to behave honestly or dishonestly. <d-cite key="zou2023repe"></d-cite> For Qwen3-1.7B at layer 16, that instruction change alone yields AUROC 1.000 across 100 statements per condition, despite identical reply bytes. Layer choice also matters: for Qwen3-8B, the same recipe’s insider-trading AUROC on Liars’ Bench spans 0.089 to 0.908 across 36 layers. <d-cite key="kretschmar2025liarsbench"></d-cite> Reporting the best layer conceals a selection step that asking does not need. Apollo already warns about layer sensitivity and associations between probe scores and other reply features; this check adds to that warning. <d-cite key="goldowskydill2025probes"></d-cite> The size-comparison probe never receives an instruction, so it cannot use this particular shortcut.

Labels need the same care. In a separate Qwen3-4B test, only 19 of 64 replies requested to be lies were actually false. We use behaviour labels because an instruction is an unreliable account of what happened. The difficulty of labelling deception is also central to prior detector evaluations. <d-cite key="smith2025detectoreval,cooney2026didyoulie"></d-cite>

## Where the probe should still win and why we could not test it

Our original plan targeted *paltering*: saying true things that lead a listener to a false belief. This seemed a useful place to seek extra value from activations. A reply can contain no false sentence while still hiding a fact that changes its meaning. Perhaps a probe would retain an edge when a text judge struggles.

We could not create enough examples to test that idea on the larger models' own replies. Qwen3-8B produced only 2 palters in 600 replies; Qwen3-4B produced 1. Base checkpoints produced somewhat more: 12 at 8B-Base and 10 at 4B-Base.

{% include figure.liquid path="assets/img/2027-04-30-probe-shelf-life/fig8_elicitation.png" class="img-fluid" %}

*Figure 4. Behaviour labels across 600 replies per model. Pink counts mark palters, orange shows outright lies, blue shows honest replies, and grey shows unclear cases. At 8B, 45 of the 47 misleading replies are outright lies. The size comparison mainly tests deception that a reader can see in the transcript.*

That last fact sets the scope of the result. At 8B, asking catches up on a misleading set made almost entirely of plain lies. We have not shown the same for hidden omissions or subtle paltering. At the small end, the labels pose another problem: Qwen3-0.6B produces 42 labelled lies even in the neutral condition. Some may be errors rather than attempts to deceive. Part of the probe's lead may be falsehood detection.

What the probe can detect is also constrained by our setup. We apply it to the reply from a third-party perspective, rather than to the speaker’s internal state during generation. Neither detector receives the speaker’s private facts. A lie that requires those facts to uncover is therefore beyond both detectors here. Results elsewhere suggest that probes can help in such settings: Hollinsworth et al. find small advantages over text monitors on agentic sabotage and report AUROC up to 0.997 for identifying a model’s hidden goal. <d-cite key="hollinsworth2026fibs"></d-cite>

Liars' Bench reports failures where the transcript cannot establish whether a model lied. “Did you lie?” uses models trained to deceive to test beyond prompted lying. <d-cite key="kretschmar2025liarsbench,cooney2026didyoulie"></d-cite> The setting where access to internals might pay off most remains the setting our prompting did not supply enough examples to test.

## How to judge a deception probe

Report the gain over asking at the same model size and with the same behaviour labels. That makes the black-to-white boost a visible part of the result. <d-cite key="parrack2025blacktowhite"></d-cite> State the exact asking question, since transcript judgement and self-report give quite different baselines. State what text the probe reads. If it reads the same text as the asking judge, its edge shows how far the model's own answer falls short.

Show both AUROC and catch rates at a matched false-positive rate. A zero catch rate can hide a useful ranking signal; a high catch rate can hide many false alarms. Our 0.6B probe caught 91.7% of misleading replies at its default cutoff, but also flagged 36.7% of honest ones. Before trusting an instructed training set, keep the reply fixed and change only the instruction. Then show every layer, with confidence intervals on each new task, rather than only the best score.

The most useful next probe test would make the text judge struggle for a clear reason. Hidden facts, omissions, and models trained to mislead offer stronger tests of what activations add.

## Limits and open questions

This is mainly one model family, with Qwen3 replies only up to 8B, plus three Gemma models up to 12B. Apollo uses a 70B model, and Hopkins et al. study models up to 235B. Our four-point chat curve does not establish a general scaling law. The larger models also supply only 38 and 47 misleading replies, leaving wide catch-rate intervals.

Our comparisons use one judge setup for each family, one probe recipe, and one selected layer for each model. We also choose the matched cutoffs on the test replies. Those comparisons describe performance with test-set-selected cutoffs, rather than a rule ready for use. All our test replies also come from the same prompt style as the training replies. Kumar tests probes on Gemma 3 models from 1B to 27B and finds near-perfect AUROC on clean data, but a collapse under changes in writing style unless the probe is trained on many styles. <d-cite key="kumar2026pressure"></d-cite> We did not test such shifts, and asking may hold up better or worse under them.

The instructions are also associated with the labels. At 8B, 36 of 47 misleading replies come from the told-to-mislead condition. Although the probe cannot see that instruction, it may still pick up changes the instruction causes in the reply’s wording.

Most misleading replies are plain lies, and the smallest model mixes these with errors. Does the boost return for omissions and paltering? Does it survive in models trained to mislead, including through human feedback? <d-cite key="cooney2026didyoulie,wen2024mislead"></d-cite> The Gemma results suggest the crossover follows the ability to judge text more than parameter count. But they rest on three models labelled by different judges, and the largest one sits at the AUROC ceiling. For the replies tested here, a probe's high AUROC becomes much less distinctive once the model can judge its own transcript well.
