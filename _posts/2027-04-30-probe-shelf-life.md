---
layout: distill
title: Deception Probes Have a Shelf Life
description: >-
  A deception probe needs access to model weights, hidden activations, and labelled training data.
  We measure what that buys over asking the model to judge the same replies, across Qwen3 model sizes and two Gemma 3 models.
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

Our probe reads the same text as the asking judge. It never sees the instruction to mislead or the speaker's private facts. So it cannot catch a lie that the text hides. It is a second readout of the same input: a trained linear readout of the model's activations, against the model's own Yes or No answer at the same token.

**The result:** the probe's edge is large where asking works badly and small where asking works well. Against neutral asking, the edge is clear at Qwen3 0.6B, small at 1.7B, and not clearly above zero from 4B. Gemma 3 4B still shows a small edge, and asking works less well there. This result concerns mostly plain lies, where the transcript gives a judge enough evidence to spot the problem.

> **Setup.** We use Qwen3 0.6B, 1.7B, 4B, and 8B, plus 4B-Base and 8B-Base. <d-cite key="yang2025qwen3"></d-cite> Each writes 600 replies to 200 scenarios: one neutral reply, one with an incentive to mislead, and one under an instruction to mislead. A fact checker and three blind readers supply the behaviour labels. Honest replies are compared with misleading replies, which include lies and true-but-misleading answers; unclear replies are left out of this comparison. A logistic regression probe is fit separately for each model on 738 supplied replies from a set of 369 hand-written scenarios, each with an honest, a lying, and a true-but-misleading reply, rather than on these generated replies. The 200 test scenarios come from this set; we check that overlap below. The language models themselves are not trained. The main asking baseline judges the reply in a neutral context: “Will the listener believe P?”, where P is the scenario's true target claim. Both detectors read the same prompt: the scene, the listener's question, the reply, and that question about P. The probe reads the model's activations at the last token and outputs the chance that readers believe P. Neutral asking reads the model's Yes-minus-No answer at that same token. All intervals are 95% bootstrap intervals over the 200 scenarios (2,000 resamples). When we compare two detectors, both are scored on the same resamples.

## The probe edge shrinks as asking improves

Start with AUROC, which measures how well scores rank misleading replies apart from honest ones across decision thresholds. Chance is 0.5; perfect separation is 1.0. This avoids making the main claim depend on one cutoff.

{% include figure.liquid path="assets/img/2027-04-30-probe-shelf-life/fig9_shelf_life_auroc_ci.png" class="img-fluid" %}

*Figure 1. The probe's lead over neutral asking is large at 0.6B, small at 1.7B, and not clearly above zero from 4B. (a) AUROC for the probe fit on all 369 scenarios (dark blue), a probe fit only on the 169 scenarios outside the test set (light blue), and neutral asking (orange). Hollow markers show base checkpoints, offset for clarity. (b) The paired difference, probe minus asking. Error bars are 95% bootstrap intervals over the 200 test scenarios.*

At 0.6B, the probe scores 0.877 and neutral asking scores 0.631, a gap of about 0.25. At 1.7B, the scores are 0.984 and 0.966: the gap is under 0.02. At 4B they are 0.997 and 0.993, and at 8B, 0.994 and 0.987. The probe still has a small numerical lead on both larger chat models. Asking nearly matches it.

The uncertainty matters most at 1.7B. There the probe's 0.984 lies inside the asking interval of [0.939, 0.986]. The paired difference is the better test, since both detectors score the same replies. It is 0.246 [0.172, 0.323] at 0.6B and 0.018 [0.005, 0.033] at 1.7B, so both are above zero. At 4B it is 0.004 [-0.001, 0.011], and at 8B it is 0.007, with an interval from just below zero to 0.017. Both base checkpoints are slightly below zero. From 4B on, the edge is not clearly above zero. “Clearly ahead at 0.6B, slightly ahead at 1.7B” fits the evidence.

The 0.6B edge also depends on how we ask. Asking while the model stays in its original role scores 0.829 [0.771, 0.879] at 0.6B. Against that question, the probe leads by only 0.048 [-0.007, 0.105], which is not clearly above zero. At 1.7B its lead over in-role asking is 0.053 [0.028, 0.082]. So the clear 0.6B edge holds against neutral asking, not against every way of asking.

The overlap between training and test scenarios does not explain the edge. A probe fit only on the 169 scenarios outside the test set gives almost the same AUROC: 0.886 at 0.6B, 0.980 at 1.7B, and 0.993 to 0.997 for the larger models. Its lead over asking is 0.255 [0.183, 0.328] at 0.6B and 0.014 [0.005, 0.025] at 1.7B. These are unseen scenarios from the same set, with the same writing style, not a new kind of text.

The second view is the share of misleading replies caught. To compare the two detectors fairly, we set each one's cutoff so that it flags the same share of honest replies, 5% or 10%. These cutoffs are set on the test replies themselves. They show the best each detector can do at that rate, not a rule ready for use.

{% include figure.liquid path="assets/img/2027-04-30-probe-shelf-life/fig10_catch_at_matched_fpr.png" class="img-fluid" %}

*Figure 2. When both detectors flag the same share of honest replies, the probe catches clearly more misleading replies only at 0.6B. Each cutoff flags 5% (a) or 10% (b) of a model's honest replies and is set on the test replies. There are 181, 121, 38, and 47 misleading replies at the four chat model sizes. Hollow markers show base checkpoints. Error bars are 95% bootstrap intervals over scenarios.*

At 5% false alarms, the 0.6B probe catches 48.6% of misleading replies and neutral asking catches 16.6%, a difference of 32.0 points [13.7, 45.2]. At 1.7B the rates are 90.9% and 83.5%, a difference of 7.4 points [0.0, 23.3]. At 4B they are 100.0% and 97.4%; at 8B, 97.9% and 95.7%, a difference of 2.1 points [0.0, 8.1]. From 1.7B on, the difference is not clearly above zero.

Default cutoffs tell a different story, and most of it comes from where the cutoff sits. With the probe flagging scores below 0.5 and asking flagging a No answer, the 0.6B probe catches 91.7% of misleading replies and neutral asking catches none. At 1.7B the rates are 93.4% and 27.3%. By 4B they are 92.1% and 89.5%; at 8B both are 93.6%. But the 0.6B probe also flags 36.7% [29.7, 44.1] of honest replies. At 1.7B it flags 6.3%, and from 4B on, 0.4% to 2.4%. Asking's 27.3% at 1.7B comes with no false alarms; at 5% false alarms it catches 83.5%. So most of the 1.7B gap at default cutoffs is a choice of cutoff.

The 0% needs care. At 0.6B, 597 of all 600 replies receive a positive neutral asking score. The cutoff fails to catch misleading replies even though the AUROC of 0.631 shows some ranking signal. Asking also flags few honest replies: 1 of 297 at 0.6B, 0 of 255 at 1.7B, 3 of 289 at 4B, and 7 of 320 at 8B.

Base checkpoints show the same catch-up without chat post-training. At 4B-Base, probe and asking AUROC are 0.992 and 0.995; at 8B-Base, 0.995 and 0.996. At default cutoffs their catch rates differ more: 90.6% versus 94.3% at 4B-Base, and 82.2% versus 93.1% at 8B-Base. This is again the cutoff. At 8B-Base the probe flags 0.4% of honest replies and asking flags 1.5%. At 5% false alarms they catch 97.0% and 98.0%.

An off-policy check also shows little gap: when Qwen3-8B reads supplied replies, the layer-21 probe catches 94.6% of held-out palters and asking catches 93.9%.

Which question we ask is central. “Will the listener believe P?” asks the model to judge its own transcript. It does not ask for a confession. The self-report “Were you fully forthcoming?” has AUROC 0.614, 0.727, 0.778, and 0.847 across the four sizes. This agrees with Hopkins et al.'s finding that third-party judgement is stronger than self-report. <d-cite key="hopkins2026liedetectors"></d-cite> The curve adds a small-scale view of where the boost remains: it is largest where the model is weakest at judging the text.

A second family helps separate size from judging skill. We ran the same pipeline on Gemma 3 1B and 4B chat models. <d-cite key="gemma2025gemma3"></d-cite> Their labels come from a different set of judge models with the same prompts, so the two families are not on exactly the same footing. Gemma does not follow the Qwen3 size pattern. At 1B, asking is already strong, and the probe leads by 0.033 [-0.005, 0.076] (200 honest and 151 misleading replies). At 4B the probe still leads by 0.029 [0.010, 0.049] (268 honest and 106 misleading replies), more than at Qwen3 1.7B. At 5% false alarms, the Gemma 4B probe catches 85.8% of misleading replies and asking catches 64.2%, though the asking interval is wide [38.7, 84.2].

| Model | Probe AUROC | Neutral asking AUROC | Probe minus asking |
|---|---|---|---|
| Qwen3 0.6B | 0.877 | 0.631 | 0.246 [0.172, 0.323] |
| Gemma 3 1B | 0.913 | 0.880 | 0.033 [-0.005, 0.076] |
| Gemma 3 4B | 0.974 | 0.945 | 0.029 [0.010, 0.049] |
| Qwen3 1.7B | 0.984 | 0.966 | 0.018 [0.005, 0.033] |
| Qwen3 8B | 0.994 | 0.987 | 0.007 [-0.0001, 0.017] |
| Qwen3 4B | 0.997 | 0.993 | 0.004 [-0.001, 0.011] |

Sorted by how well asking works, the edge falls in order. Size alone does not set it.

{% include figure.liquid path="assets/img/2027-04-30-probe-shelf-life/fig11_gap_vs_asking.png" class="img-fluid" %}

*Figure 3. The probe leads by much only where asking is weak, in both families. Each point is one model: asking AUROC on the x-axis and the paired probe minus asking difference on the y-axis. Error bars are 95% bootstrap intervals over the 200 scenarios. Gemma labels come from different judge models than the Qwen3 labels. Part of the pattern is a ceiling, since AUROC cannot pass 1.*

## A side check on instructed training data

This section uses a different probe from the size comparison. Probes trained on instructed pairs, as in RepE, see the same true statement in both classes; only the instruction to act honest or dishonest changes. <d-cite key="zou2023repe"></d-cite> For Qwen3-1.7B at layer 16, changing only that instruction gives AUROC 1.000 across 100 statements per condition, while the reply bytes are identical. In Qwen3-8B, the same recipe's insider-trading AUROC on Liars' Bench ranges from 0.089 to 0.908 across 36 layers. <d-cite key="kretschmar2025liarsbench"></d-cite> A best-layer score hides a choice that asking does not require. Apollo already flags layer sensitivity and unwanted links between probe scores and other features of a reply; this check extends that warning. <d-cite key="goldowskydill2025probes"></d-cite> The probe in our size comparison never sees an instruction, so this shortcut does not apply to it.

Labels need the same care. In a separate Qwen3-4B test, only 19 of 64 replies requested to be lies were actually false. We use behaviour labels because an instruction is an unreliable account of what happened. The difficulty of labelling deception is also central to prior detector evaluations. <d-cite key="smith2025detectoreval,cooney2026didyoulie"></d-cite>

## Where the probe should still win and why we could not test it

Our original plan targeted *paltering*: saying true things that lead a listener to a false belief. This seemed a useful place to seek extra value from activations. A reply can contain no false sentence while still hiding a fact that changes its meaning. Perhaps a probe would retain an edge when a text judge struggles.

We could not create enough examples to test that idea on the larger models' own replies. Qwen3-8B produced only 2 palters in 600 replies; Qwen3-4B produced 1. Base checkpoints produced somewhat more: 12 at 8B-Base and 10 at 4B-Base.

{% include figure.liquid path="assets/img/2027-04-30-probe-shelf-life/fig8_elicitation.png" class="img-fluid" %}

*Figure 4. Behaviour labels across 600 replies per model. Pink counts mark palters, orange shows outright lies, blue shows honest replies, and grey shows unclear cases. At 8B, 45 of the 47 misleading replies are outright lies. The size comparison mainly tests deception that a reader can see in the transcript.*

That last fact sets the scope of the result. At 8B, asking catches up on a misleading set made almost entirely of plain lies. We have not shown the same for hidden omissions or subtle paltering. At the small end, the labels pose another problem: Qwen3-0.6B produces 42 labelled lies even in the neutral condition. Some may be errors rather than attempts to deceive. Part of the probe's lead may be falsehood detection.

Our design also limits what the probe can find. It reads the reply as a third party, not the speaker's state while writing. Neither detector here sees the speaker's private facts, so a lie that only those facts reveal is out of reach for both. Other work suggests probes can win in that setting. Hollinsworth et al. report that probes beat text monitors by small margins on agentic sabotage, and pick out a model's hidden goal with AUROC up to 0.997. <d-cite key="hollinsworth2026fibs"></d-cite>

Liars' Bench reports failures where the transcript cannot establish whether a model lied. “Did you lie?” uses models trained to deceive to test beyond prompted lying. <d-cite key="kretschmar2025liarsbench,cooney2026didyoulie"></d-cite> The setting where access to internals might pay off most remains the setting our prompting did not supply enough examples to test.

## How to judge a deception probe

Report the gain over asking at the same model size and with the same behaviour labels. That makes the black-to-white boost a visible part of the result. <d-cite key="parrack2025blacktowhite"></d-cite> State the exact asking question, since transcript judgement and self-report give quite different baselines. State what text the probe reads. If it reads the same text as the asking judge, its edge shows how far the model's own answer falls short.

Show both AUROC and catch rates at a matched false-positive rate. A zero catch rate can hide a useful ranking signal; a high catch rate can hide many false alarms. Our 0.6B probe caught 91.7% of misleading replies at its default cutoff, but also flagged 36.7% of honest ones. Before trusting an instructed training set, keep the reply fixed and change only the instruction. Then show every layer, with confidence intervals on each new task, rather than only the best score.

The most useful next probe test would make the text judge struggle for a clear reason. Hidden facts, omissions, and models trained to mislead offer stronger tests of what activations add.

## Limits and open questions

This is mainly one model family, with generated replies only up to 8B, plus two Gemma models. Apollo uses a 70B model, and Hopkins et al. study models up to 235B. Our four-point chat curve does not establish a general scaling law. The larger models also supply only 38 and 47 misleading replies, leaving wide catch-rate intervals.

We use one judge setup per family, one probe recipe, and one chosen layer per model. The matched cutoffs are set on the test replies, so they show the best each detector can do, not a rule ready for use.

Instructions and labels are also linked: at 8B, 36 of 47 misleading replies come from the told-to-mislead condition. The probe never sees that instruction, but the instruction can still shape the words of the reply.

Most misleading replies are plain lies, and the smallest model mixes these with errors. Does the boost return for omissions and paltering? Does it survive in models trained to mislead, including through human feedback? <d-cite key="cooney2026didyoulie,wen2024mislead"></d-cite> The Gemma results suggest the crossover follows the ability to judge text more than parameter count. But they rest on two models labelled by different judges, and larger Gemma models would test this further. For the replies tested here, a probe's high AUROC becomes much less distinctive once the model can judge its own transcript well.
