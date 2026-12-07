---
layout: distill
title: Same Inputs, Different Rank
description: EVA splits a LoRA rank budget across layers using PCA on each layer's activations. We keep the inputs fixed and shuffle the targets. The rank a fine-tune needs grows up to fourfold, but EVA's split moves only modestly. Counting how many bits of the targets the base model cannot predict tracks the needed rank instead.
date: 2027-04-30
future: true
htmlwidgets: true
hidden: false

authors:
  - name: Anonymous

bibliography: 2027-04-30-pca-cant-see-the-labels.bib

toc:
  - name: Two datasets, same inputs
  - name: A skill versus a list of facts
  - name: How rank gets picked today
  - name: The experiment
  - name: What EVA sees
  - name: What training needs
  - name: Why the signal misses it
  - name: Counting bits instead
  - name: Where EVA may help
  - name: Limits
  - name: Takeaway
---

## Two datasets, same inputs

Take 2,000 movie review sentences and build two fine-tuning datasets from them. In dataset A, the model sees a sentence and must repeat it.

<div class="l-body">
  <iframe src="{{ 'assets/html/2027-04-30-pca-cant-see-the-labels/sketch_example_a.html' | relative_url }}" frameborder="0" scrolling="no" style="aspect-ratio: 720 / 250; height: auto;" width="100%"></iframe>
</div>

In dataset B, the inputs and the pile of targets stay the same, but the targets are handed out at random, so every input gets some *other* sentence.

<div class="l-body">
  <iframe src="{{ 'assets/html/2027-04-30-pca-cant-see-the-labels/sketch_example_b.html' | relative_url }}" frameborder="0" scrolling="no" style="aspect-ratio: 720 / 250; height: auto;" width="100%"></iframe>
</div>

<div class="l-body">
  <iframe src="{{ 'assets/html/2027-04-30-pca-cant-see-the-labels/sketch_pairs.html' | relative_url }}" frameborder="0" scrolling="no" style="aspect-ratio: 720 / 345; height: auto;" width="100%"></iframe>
</div>

You train a LoRA adapter <d-cite key="hu2022lora"></d-cite> on each. The rank $$r$$ is the width of the low-rank update, and the adapter's size grows linearly with it. Do A and B need the same rank?

<div class="l-body">
  <iframe src="{{ 'assets/html/2027-04-30-pca-cant-see-the-labels/guess.html' | relative_url }}" frameborder="0" scrolling="no" height="170px" width="100%"></iframe>
</div>

B needs more. EVA <d-cite key="paischer2025eva"></d-cite> splits a fixed rank budget across layers using statistics of each layer's activations, We ask whether that signal tracks how much a fine-tune has to learn. It mostly does not. The needed rank grows up to fourfold, while EVA's split moves only modestly. A count of the bits the base model cannot predict tracks the need instead.

## A skill versus a list of facts

Each example is a prompt, `Text: {sentence}\nRepeat:`, followed by the target. Dataset A asks for a skill. Copying is one rule for every sentence, and the base model already has it. We measure this with *surprise*: the negative log-probability, in bits, that the base model gives the target, summed over its tokens. Before any fine-tuning, the copy targets cost only about 9 bits per example. Summed over a dataset, we call this its **bits to learn**.

Pretrained transformers have "induction heads", attention circuits that find an earlier copy of the current text and continue it <d-cite key="olsson2022induction"></d-cite>. That may be why the adapter only needs to switch copying on after "Repeat:". We did not test this mechanism, but rank 1 turns out to be enough (below).

Dataset B asks for a list. No rule turns "an edgy thriller..." into "final verdict...". Each pair is an arbitrary fact, and the base model is surprised by about 140 bits per example. The adapter has to store all 2,000 pairs.

## How rank gets picked today

The usual default is rank 8 or 16 in every layer. Several recent methods instead read a signal before training:

- the pretrained weights (PiSSA <d-cite key="meng2024pissa"></d-cite>, which uses them to initialize the adapter),
- each layer's activations (EVA <d-cite key="paischer2025eva"></d-cite>, CorDA <d-cite key="yang2024corda"></d-cite>),
- the loss gradient at step zero (LoRA-GA <d-cite key="wang2024loraga"></d-cite> for initialization, GoRA <d-cite key="he2025gora"></d-cite> for rank).

Others, like AdaLoRA <d-cite key="zhang2023adalora"></d-cite>, DyLoRA <d-cite key="valipour2023dylora"></d-cite> and SoRA <d-cite key="ding2023sora"></d-cite>, change ranks during training. They see the targets, so our argument does not apply to them.

We focus on EVA (Explained Variance Adaptation, NeurIPS 2025) because it reads the activations directly and ships in Hugging Face's PEFT library.

**How EVA works.** You give EVA a *budget*: a base rank, say 8, times the number of adapted matrices. Before training, EVA runs data through the model and collects the activations each matrix receives at the positions of the target tokens. These depend on the target words and, through attention, on the prompt before them. EVA runs PCA on them, which finds the directions along which the activations vary most. Every such direction, in every matrix, is scored by the share of variance it explains. The budget goes to the top-scoring directions overall, so some matrices get up to twice the base rank and others get less. We call the result EVA's *split*. EVA also initializes each adapter from these directions.

EVA does not set the total budget, but if its signal tracked the need, one could use it to set the budget too.

We use our own re-implementation of EVA's split (PCA at target positions, ranks capped at twice the base rank). In a pilot on the sentiment task with base rank 4 its split was 82% the same as PEFT's EVA (a measure defined below). That pilot used a slightly different total budget, so the figure is only a rough check.

## The experiment

Between A (0% shuffled) and B (100% shuffled), we also shuffle 25% or 50% of the targets. Here is 50% on four sentences: the first two keep their own target, the last two trade.

| Input sentence | Target |
|---|---|
| the film is strictly routine . | the film is strictly routine . |
| a slick , engrossing melodrama . | a slick , engrossing melodrama . |
| an edgy thriller that delivers a surprising punch . | **final verdict : you 've seen it all before .** |
| final verdict : you 've seen it all before . | **an edgy thriller that delivers a surprising punch .** |

Two unrelated datasets would differ in words, length and style too. Shuffling changes only how many pairs must be memorized. This is the random-label trick Zhang et al. used to show that networks can memorize noise <d-cite key="zhang2017rethinking"></d-cite>. Here it controls how much a LoRA has to store.

| Version | Pairs to memorize |
|---|---|
| 0% shuffled | none (copying is a skill) |
| 25% / 50% / 100% shuffled | 500 / 1,000 / 2,000 |
| 100% shuffled, 7,000 sentences | 7,000 |
| control: sentiment, true or shuffled labels | one bit per sentence (the word "positive" or "negative") |

The sentiment prompt is `Review: {sentence}\nSentiment:`. The loss covers only the target tokens.

- **Model:** Qwen2.5-0.5B, with LoRA on all seven projections (q, k, v, o, gate, up, down) of its 24 layers, 168 matrices in all.
- **Data:** 2,000 sentences from SST-2, a movie review dataset (7,000 for the big version).
- **Training:** 10 epochs. For each task and rank we try a few learning rates and keep the best.

## What EVA sees

We ran EVA with base rank 8 on all 2,000 examples of each version. To compare two splits we use **% the same**: $$\sum_i \min(a_i, b_i) / \sum_i a_i$$, where $$a_i$$ and $$b_i$$ are the ranks the two splits give matrix $$i$$. 100% means identical. Drag the slider from 0% to 100% shuffled; the bars sum each layer's seven matrices.

<div class="l-page">
  <iframe src="{{ 'assets/html/2027-04-30-pca-cant-see-the-labels/shuffle_slider.html' | relative_url }}" frameborder="0" scrolling="no" height="560px" width="100%"></iframe>
</div>

From copying to fully shuffled, the bits to learn grow about 15 times (9 to 140 bits per example), and the needed rank grows from 1 to 4 (next section). EVA's split stays 94% the same.

For reference, other pairs of splits:

| Two splits | % the same |
|---|---|
| copy, 0% vs 100% shuffled | 94% |
| sentiment, true vs shuffled labels | 98% |
| same, on Qwen2.5-1.5B (copy / sentiment) | 94% / 97% |
| EVA vs plain rank 8 everywhere | 84–88% |
| copy vs sentiment (different target words) | 79% |

EVA's split moves when the target *words* change (79%). To judge 94%, compare it with how far EVA's split is from plain rank 8 everywhere (87% on the copy tasks). Plain rank 8 is about 13 points away from EVA's copy split; shuffling moved the split about 6 points, roughly half as far. The activations themselves change little. The effective rank of the activations EVA reads (roughly, how many PCA directions carry the variance) rises on average from 197 to 256, about 1.3 times, while the bits to learn grow 15 times.

Two caveats. We did not measure how much EVA's split changes on a fresh sample of the same task, so part of the 6% difference may be noise. And q, k and v read the same activations, as do gate and up, so they get the same rank up to ties. That leaves 96 independent choices, not 168.

## What training needs

We define **learned** as $$1 - S_\text{after}/S_\text{before}$$, where $$S$$ is the total surprise on the training targets. It is measured on the training set, since the job is memorization. The chart shows it at each rank.

<div class="l-page">
  <iframe src="{{ 'assets/html/2027-04-30-pca-cant-see-the-labels/learned_vs_rank.html' | relative_url }}" frameborder="0" scrolling="no" height="520px" width="100%"></iframe>
</div>

At rank 1, copying is already perfect. With 25% shuffled, rank 1 learns 98%; at 50%, 94%; at 100%, 85%. With 7,000 shuffled sentences, rank 1 learns only 60%.

We call the **needed rank** the smallest rank, used in every matrix, in $$\{1, 2, 4, \dots, 64\}$$ that reaches 95% of the best score any rank gets on that task. It climbs **1, 1, 2, 4, 16** across the copy versions. Because ranks are powers of two, "4" means somewhere above 2 and at most 4, so the growth from 0% to 100% is between two- and fourfold. The 100% point is close to the edge: rank 4 scores 0.952 against a cutoff of 0.949.

In the sentiment control, at most one bit per example is little to store, so rank 1 handles true and shuffled labels alike. Here the need does not change, and EVA's split rightly stays 98% the same. With true labels, held-out accuracy is 92–93% at every rank.

## Why the signal misses it

What a fine-tune must learn depends on how inputs pair with targets. In our runs, the statistics EVA reads changed little when only the pairing changed. The pile of target words is the same, and the pairing reaches the activations at target positions only through attention to the prompt.

Gradients do depend on the pairing, so they are the natural next try. We built a split from the step-zero gradient the same way EVA builds one from activations: sum each matrix's weight gradient over the training set, take its singular values, and apply the same budget rule. This is not GoRA's own rule, which scores importance differently. Between copying and fully shuffled copying, this split is also 94% the same.

Our guess is that the sum cancels. In the copy task, every example asks for the same change, so the requests add up. In the shuffled task, each example asks for its own arbitrary link, so the requests point different ways and mostly cancel. What survives is what both tasks share, such as the shared prompt format. The sketch shows the idea. We did not test it directly here.

<div class="l-body">
  <iframe src="{{ 'assets/html/2027-04-30-pca-cant-see-the-labels/sketch_rope.html' | relative_url }}" frameborder="0" scrolling="no" style="aspect-ratio: 740 / 320; height: auto;" width="100%"></iframe>
</div>

## Counting bits instead

Bits to learn, the total surprise of the targets under the base model, cannot cancel, because each example's surprise is non-negative. It takes one forward pass and no gradients. If the model already predicts a target, there is nothing to store; if the target is random, every bit has to come from the adapter.

This idea is not ours. Engram <d-cite key="engram2026lorasize"></d-cite> already predicts LoRA size from bits under the base model, rank is known to bound how much an adapter can store <d-cite key="schulman2025lorawithoutregret"></d-cite><d-cite key="back2026loramemory"></d-cite>, and description-length probing measures tasks in bits <d-cite key="voita2020mdl"></d-cite>. It also fits two known results: fine-tuning needs few dimensions when the model already has the skill <d-cite key="aghajanyan2021intrinsic"></d-cite>, and LoRA struggles most when targets carry a lot of new information <d-cite key="biderman2024loralearnsless"></d-cite>. Our shuffle test adds a check that holds the inputs fixed.

Plot the needed rank against bits to learn for the four shuffled versions:

<div class="l-page">
  <iframe src="{{ 'assets/html/2027-04-30-pca-cant-see-the-labels/rank_rule.html' | relative_url }}" frameborder="0" scrolling="no" height="500px" width="100%"></iframe>
</div>

On a log-log plot the slope is 1.12, so the needed rank grows roughly in proportion to bits, at 62,000–84,000 bits per unit of rank. The plotted line uses all four points. A separate line fit on only the three 2,000-sentence versions predicts rank 17 for the 7,000-sentence version, which it never saw. Our grid gives 16, so the true value is between 8 and 16, and the line slightly over-predicts.

This rests on four points, and the 25% point sits at the rank-1 floor. Bits here are about 140 per shuffled pair plus 9 per copied one, so we cannot tell bits apart from the number of pairs. The cutoff also matters: asking for 99% instead of 95% doubles the needed rank of every shuffled version.

For scale, one unit of rank on this model is 549,888 parameters, so at the 95% point we spend about 0.13 bits per added parameter. Studies that push adapters to their limit on random data find 2 to 3.4 bits per parameter <d-cite key="tan2026loracapacity"></d-cite>, close to the ~3.6 measured for full models <d-cite key="morris2025memorize"></d-cite>. We are far below that ceiling because we stop after 10 epochs and ask for 95%, not for the most an adapter can hold. We have not tested whether the proportion carries over to other setups; the constant almost certainly will not.

## Where EVA may help

EVA's split may still help decide where a fixed budget goes. We fixed the base rank at 4 on the 100% shuffled version and compared three splits.

{% include figure.liquid path="assets/img/2027-04-30-pca-cant-see-the-labels/allocation_r4.png" class="img-fluid" %}
<div class="caption">
  Same base rank, three ways to split it across layers. Bits per example left after training; lower is better. One seed, best of three learning rates.
</div>

EVA's split leaves 3.76 bits per example, against 4.96 for the gradient split and 6.76 for rank 4 everywhere. This comparison is not clean. EVA and the gradient split both initialize the adapter from their top directions, while uniform uses the default initialization, and the splits differ in parameter count (EVA 14% fewer than uniform, the gradient split 5% more). We cannot separate where the rank goes from how it starts. On the 25% version all three leave less than 0.1 bits per example, and EVA's split is slightly worse than the other two.

## Limits

- **No noise floor for EVA.** We did not compare EVA's split against itself on a fresh sample.
- **Our own EVA.** The splits come from our re-implementation, checked against PEFT's EVA only in one pilot.
- **One model family, one dataset.** Training used Qwen2.5-0.5B on SST-2. Qwen2.5-1.5B was used only for the EVA check, without training.
- **Few seeds.** The main sweep used 2 seeds, which agreed closely. The 50% and 7,000-sentence versions and the split comparison use 1 seed, and those two versions tried only 2 learning rates.
- **Memorization tasks.** Real fine-tunes mix skills and facts. Bits to learn counts both, and a skill may cost less rank than its bits suggest.
- **Fixed schedule.** All runs use 10 epochs. Longer training would likely change the constant.

Code, all 228 training runs and the logs will be released after review. The study cost about $4 on one rented RTX 3090.

## Takeaway

To size a LoRA, measure the targets as well as the inputs. When we kept the inputs fixed and shuffled the targets, the needed rank grew up to fourfold, while EVA's split and a split built from the summed gradient each stayed 94% the same. The bits the base model cannot yet predict, from one forward pass, tracked the needed rank. That rests on four points from one model, so it needs wider testing.
