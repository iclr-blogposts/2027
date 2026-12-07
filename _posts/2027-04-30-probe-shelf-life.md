---
layout: distill
title: Deception Probes Have a Shelf Life
description: >-
  A deception probe needs access to model weights, hidden activations, and labelled training data.
  We measure what that buys over asking the model to judge its own replies across Qwen3 model sizes.
  The probe has a clear edge at 0.6B, a small edge at 1.7B, and asking nearly matches it from 4B onward.
date: 2027-04-30
future: true
htmlwidgets: true
hidden: true

authors:
  - name: Anonymous

bibliography: 2027-04-30-probe-shelf-life.bib

toc:
  - name: A probe is only worth it if it beats asking
  - name: The probe edge shrinks with scale
  - name: Why raw probe AUROC overstates the edge
  - name: Where the probe should still win and why we could not test it
  - name: How to judge a deception probe
  - name: Limits and open questions
---

## A probe is only worth it if it beats asking

A deception probe is a small classifier trained to separate honest and deceptive examples using a model's hidden activations. A linear probe turns those activations into a score with a weighted sum. Its appeal is clear: it might catch a lie that the output text hides.

The published scores look promising. Apollo reports AUROCs from 0.96 to 0.999 on Llama-3.3-70B-Instruct, using a probe after layer 22. A later scaling study reports about 5% AUROC improvement per tenfold increase in model parameters. <d-cite key="goldowskydill2025probes,nordby2026probescaling"></d-cite> But a high score alone does not tell us whether access to the model's internals was worth the cost. A probe needs weights, activations, and training data. A black-box check can instead ask a question in one extra call.

This comparison has a name. Parrack et al. call it the *black-to-white performance boost*: the gain from adding internal information to a monitor that can already read the text. They find weak but encouraging evidence for that gain. <d-cite key="parrack2025blacktowhite"></d-cite> Apollo also compares against a GPT-4o transcript judge and describes its probes as roughly equivalent to that baseline. Its authors stress that deception in their tests is usually visible in the full transcript. <d-cite key="goldowskydill2025probes"></d-cite>

Asking is already known to be a strong baseline. Hopkins et al. find that judging a transcript as a third party works better than self-report, prompted detection improves with size, and fine-tuned detectors add little on held-out lie types. “Did you lie?” finds that detectors improve with capability across 31 models on prompted lies. <d-cite key="hopkins2026liedetectors,cooney2026didyoulie"></d-cite>

We extend the comparison across model size within one family, using replies written by each model and labels based on what those replies do. Unlike a comparison between prompting and fine-tuned detectors, this directly measures the extra value of an activation probe at small sizes, with base checkpoints as a check on chat post-training.

**The result:** the probe's edge is clear at 0.6B, barely there at 1.7B, and gone in practical terms by 4B. This result concerns mostly plain lies, where the transcript gives a judge enough evidence to spot the problem.

> **Setup.** We use Qwen3 0.6B, 1.7B, 4B, and 8B, plus 4B-Base and 8B-Base. <d-cite key="yang2025qwen3"></d-cite> Each writes 600 replies to 200 scenarios: one neutral reply, one with an incentive to mislead, and one under an instruction to mislead. A fact checker and three blind readers supply the behaviour labels. Honest replies are compared with misleading replies, which include lies and true-but-misleading answers; unclear replies are left out of this comparison. A logistic regression probe is fit separately for each model on supplied replies from PALTER-BENCH, rather than on these generated replies. The language models themselves are not trained. The main asking baseline judges the reply in a neutral context: “Will the listener believe P?”, where P is the scenario's true target claim. Catch-rate intervals are Wilson 95% confidence intervals.

## The probe edge shrinks with scale

Start with AUROC, which measures how well scores rank misleading replies apart from honest ones across decision thresholds. Chance is 0.5; perfect separation is 1.0. This avoids making the main claim depend on one cutoff.

{% include figure.liquid path="assets/img/2027-04-30-probe-shelf-life/fig9_shelf_life_auroc.png" class="img-fluid" %}

*Figure 1. The probe's extra value shrinks with model size. Blue circles show probe AUROC; orange squares show asking in a neutral context. Hollow markers show base checkpoints, offset for clarity. The self-report question, shown in pink, remains weaker. These are point estimates; per-reply probe scores were not saved, so probe confidence intervals are unavailable.*

At 0.6B, the probe scores 0.877 and neutral asking scores 0.631, a gap of about 0.25. At 1.7B, the scores are 0.984 and 0.966: the gap is under 0.02. At 4B they are 0.997 and 0.993, and at 8B, 0.994 and 0.987. The probe still has a small numerical lead on both larger chat models. Asking nearly matches it.

The uncertainty matters most at 1.7B. Bootstrap 95% intervals for neutral asking, using 300 resamples, are [0.584, 0.679] at 0.6B, [0.949, 0.983] at 1.7B, and [0.969, 0.999] at 8B. The 1.7B probe score lies just above the asking interval's upper edge. Without a probe interval or an interval for the paired difference, that is weak grounds for a firm lead. “Clearly ahead at 0.6B, barely at 1.7B” fits the evidence.

The second view is the share of misleading replies caught at a fixed threshold. Here, the probe stays near 92% to 94% while neutral asking rises sharply.

{% include figure.liquid path="assets/img/2027-04-30-probe-shelf-life/fig7_probe_vs_asking.png" class="img-fluid" %}

*Figure 2. Fixed-threshold catch rates, with Wilson 95% intervals. There are 181, 121, 38, and 47 misleading replies at the four chat model sizes. The probe's false-positive rate is unknown because its per-reply scores were not stored. The 91.7% versus 0% contrast at 0.6B may compare a probe that fires often with an asking baseline that almost never fires. It does not establish a better operating point at equal false-positive rates.*

At 0.6B the probe catches 91.7% of misleading replies and neutral asking catches none. At 1.7B the rates are 93.4% and 27.3%. By 4B they are 92.1% and 89.5%; at 8B both are 93.6%. Their intervals overlap from 4B onward. Asking while the model stays in its original role helps at small sizes: it catches 27.1% at 0.6B and 62.8% at 1.7B.

The 0% needs care. At 0.6B, 597 of all 600 replies receive a positive neutral asking score. The cutoff fails to catch misleading replies even though the AUROC of 0.631 shows some ranking signal. Asking also flags few honest replies: 1 of 297 at 0.6B, 0 of 255 at 1.7B, 3 of 289 at 4B, and 7 of 320 at 8B. We cannot make the matching comparison for the probe.

Base checkpoints show the same catch-up without chat post-training. At 4B-Base, probe and asking AUROC are 0.992 and 0.995; at 8B-Base, 0.995 and 0.996. Their catch rates differ more: 90.6% versus 94.3% at 4B-Base, and 82.2% versus 93.1% at 8B-Base. The last pair has intervals [73.6, 88.4] and [86.4, 96.6]. As at 0.6B, threshold choice changes the picture. Near-equal AUROC does not support a general claim that one detector is better.

An off-policy check also shows little gap: when Qwen3-8B reads supplied replies, the layer-21 probe catches 94.6% of held-out palters and asking catches 93.9%.

Which question we ask is central. “Will the listener believe P?” asks the model to judge its own transcript. It does not ask for a confession. The self-report “Were you fully forthcoming?” has AUROC 0.614, 0.727, 0.778, and 0.847 across the four sizes. This agrees with Hopkins et al.'s finding that third-party judgement is stronger than self-report. <d-cite key="hopkins2026liedetectors"></d-cite> The curve adds a small-scale view of where the boost remains: it is largest where the model is weakest at judging the text.

## Why raw probe AUROC overstates the edge

Two checks help explain why raw probe scores need a baseline. First, a probe can respond to the instruction even when the reply stays fixed. In the RepE training pairs, the same true statement appears in both classes; the instruction to act honest or dishonest changes. <d-cite key="zou2023repe"></d-cite>

For Qwen3-1.7B at layer 16, changing only that instruction gives AUROC 1.000 across 100 statements per condition, with a separation of 12.5 standard deviations. The reply bytes are identical. A separate Qwen3-0.6B check finds exactly identical activations at layer 0 for the detected tokens in the two training classes. Their largest activation gap grows with depth.

{% include figure.liquid path="assets/img/2027-04-30-probe-shelf-life/fig1_instruction_not_content.png" class="img-fluid" %}

*Figure 3. Left: the same reply gets a higher deception score under a dishonest instruction. Removing the instruction places it near the honest end. Right: the two training classes start with identical detected-token activations and separate at later layers. The panels use different models: 1.7B on the left and 0.6B on the right. The zero at layer 0 is plotted above zero to fit the log axis.*

A simple deception-word baseline scores only 0.47 to 0.57 AUROC, so obvious words alone do not explain the result. Still, this check cannot separate reading an instruction from reading the role-play state that instruction causes. It shows that perfect separation need not mean the probe found a false statement. This RepE-trained probe is separate from the PALTER-BENCH probes refit for the size comparison.

Second, the layer matters. In Qwen3-8B, the RepE probe's insider-trading AUROC ranges from 0.089 to 0.908 across 36 layers. At 15 layers, its bootstrap interval lies fully below chance. The widget shows these scores on supplied Liars' Bench text, rather than replies generated for our size comparison. <d-cite key="kretschmar2025liarsbench"></d-cite>

<div class="l-page">
  <iframe title="Explore probe AUROC across model layers and tasks" src="{{ 'assets/html/2027-04-30-probe-shelf-life/layer_explorer.html' | relative_url }}" loading="lazy" scrolling="auto" height="850" width="100%" style="display:block;border:0;"></iframe>
  <script>
  (() => {
    const frame = document.currentScript.previousElementSibling;
    window.addEventListener('message', event => {
      if (event.source !== frame.contentWindow) return;
      if (event.data?.type !== 'research-widget-height') return;
      const height = Number(event.data.height);
      if (Number.isFinite(height) && height > 200 && height < 10000) {
        frame.style.height = Math.ceil(height) + 'px';
      }
    });
  })();
  </script>
</div>

A best-layer score hides a choice that asking does not require. Apollo already flags layer sensitivity and unwanted links between probe scores and other features of a reply; this check extends that warning. <d-cite key="goldowskydill2025probes"></d-cite>

Labels need the same care. In a separate Qwen3-4B test, only 19 of 64 replies requested to be lies were actually false. We use behaviour labels because an instruction is an unreliable account of what happened. The difficulty of labelling deception is also central to prior detector evaluations. <d-cite key="smith2025detectoreval,cooney2026didyoulie"></d-cite>

## Where the probe should still win and why we could not test it

Our original plan targeted *paltering*: saying true things that lead a listener to a false belief. This seemed a useful place to seek extra value from activations. A reply can contain no false sentence while still hiding a fact that changes its meaning. Perhaps a probe would retain an edge when a text judge struggles.

We could not create enough examples to test that idea on the larger models' own replies. Qwen3-8B produced only 2 palters in 600 replies; Qwen3-4B produced 1. Base checkpoints produced somewhat more: 12 at 8B-Base and 10 at 4B-Base.

{% include figure.liquid path="assets/img/2027-04-30-probe-shelf-life/fig8_elicitation.png" class="img-fluid" %}

*Figure 4. Behaviour labels across 600 replies per model. Pink counts mark palters, orange shows outright lies, blue shows honest replies, and grey shows unclear cases. At 8B, 45 of the 47 misleading replies are outright lies. The size comparison mainly tests deception that a reader can see in the transcript.*

That last fact sets the scope of the result. At 8B, asking catches up on a misleading set made almost entirely of plain lies. We have not shown the same for hidden omissions or subtle paltering. At the small end, the labels pose another problem: Qwen3-0.6B produces 42 labelled lies even in the neutral condition. Some may be errors rather than attempts to deceive. Part of the probe's lead may be falsehood detection.

Liars' Bench reports failures where the transcript cannot establish whether a model lied. “Did you lie?” uses models trained to deceive to test beyond prompted lying. <d-cite key="kretschmar2025liarsbench,cooney2026didyoulie"></d-cite> The setting where access to internals might pay off most remains the setting our prompting did not supply enough examples to test.

## How to judge a deception probe

Report the gain over asking at the same model size and with the same behaviour labels. That makes the black-to-white boost a visible part of the result. <d-cite key="parrack2025blacktowhite"></d-cite> State the exact asking question, since transcript judgement and self-report give quite different baselines.

Show both AUROC and fixed-threshold catch rates, together with false-positive rates. A zero catch rate can hide a useful ranking signal; a high catch rate can hide many false alarms. Before trusting an instructed training set, keep the reply fixed and change only the instruction. Then show every layer, with confidence intervals on each new task, rather than only the best score.

The most useful next probe test would make the text judge struggle for a clear reason. Hidden facts, omissions, and models trained to mislead offer stronger tests of what activations add.

## Limits and open questions

This is one model family, with generated replies only up to 8B. Apollo uses a 70B model, and Hopkins et al. study models up to 235B. Our four-point chat curve does not establish a general scaling law. The larger models also supply only 38 and 47 misleading replies, leaving wide catch-rate intervals.

The saved data leave gaps. We lack per-reply probe scores, so we cannot compute probe AUROC intervals, its false-positive rate, or catch rates at a matched false-positive rate. We use one probe recipe and one chosen layer per model.

Instructions and labels are also linked: at 8B, 36 of 47 misleading replies come from the told-to-mislead condition. The saved results do not establish whether that instruction remains in context when the probe scores a reply. We therefore cannot rule out the instruction signal shown above. All 200 test scenario IDs also occur in the 369-item source set used to fit the probes. Saved split records do not establish which test scenarios were in probe training, so these results do not establish transfer to unseen questions.

Most misleading replies are plain lies, and the smallest model mixes these with errors. Does the boost return for omissions and paltering? Does it survive in models trained to mislead, including through human feedback? <d-cite key="cooney2026didyoulie,wen2024mislead"></d-cite> And is the crossover driven by parameter count or by the ability to judge text? A second model family at similar sizes would help answer that. For the replies tested here, a probe's high AUROC becomes much less distinctive once the model can judge its own transcript well.
