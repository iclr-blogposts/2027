---
layout: distill
title: "Rethinking Expert Pruning in Mixture-of-Experts Models: Calibration, Specialization and Super Experts"
description: Expert pruning shrinks mixture-of-experts language models by deleting the experts that look least important. What does least important really look like though and is that the right metric? We show that what counts as rarely used depends almost entirely on the calibration data, that a small share of code in that data matters more than the choice of scoring rule, and that a handful of super experts can only be judged in groups. We end with a simple recipe and practical recommendations for pruning without breaking code, math or the model itself.
date: 2027-04-30
future: true
htmlwidgets: true

# anonymize when submitting
authors:
  - name: Anonymous

# must be the exact same name as your blogpost
bibliography: 2027-04-30-moe-expert-pruning.bib

toc:
  - name: Which experts can we remove
  - name: Background
    subsections:
      - name: Routing in a mixture-of-experts layer
      - name: Five ways to score an expert
  - name: Setup
  - name: Part 1 - The Calibration Data Decides
    subsections:
      - name: Tokens routed or router weight
      - name: One snippet up close
      - name: Rarely used on web text, busy on code
      - name: Benchmarks do not catch it
      - name: How much code does calibration need
      - name: Where the domain experts sit
  - name: Part 2 - Super Experts
    subsections:
      - name: What a super expert does
      - name: Super experts back each other up
      - name: Which pruning rules delete them
      - name: Not every MoE has super experts
  - name: Takeaways
  - name: Conclusion
---

## Which experts can we remove

Mixture-of-experts (MoE) language models get their capacity from many small feed-forward networks, the *experts*, and a *router* that sends each token to a few of them <d-cite key="shazeer2017moe,fedus2022switch"></d-cite>. Qwen3-30B-A3B <d-cite key="yang2025qwen3"></d-cite> has 128 experts in each of its 48 MoE layers and uses 8 of them per token. Roughly 95% of its 30 billion parameters live in experts, and any given token touches only a sliver of them. That makes expert pruning attractive: delete the experts the model does not need, keep everything else, and serve a smaller model without retraining.

The hard part is deciding which experts the model does not need. The obvious answer is the ones it rarely uses. But "rarely used" hides two choices.

1. **What do we count?** The number of tokens the router sends to an expert? The total routing weight the expert receives? Or the routing weight multiplied by how large the expert's output is, which is what REAP <d-cite key="lasby2025reap"></d-cite> does.
2. **Rarely used on what?** Every pruning method measures usage on a small calibration set, and most use generic web text such as C4 <d-cite key="raffel2020c4"></d-cite>.

We pruned four open MoE models (OLMoE, Qwen1.5-MoE, Qwen3-30B-A3B and Moonlight) with a range of scoring rules and tested them on web text, Wikipedia, Python code and grade-school math. Two models with unusual designs (Qwen2-57B and Kimi-Linear-48B) joined the super-expert experiments. The first choice, what to count, turned out to matter much less than the second.

Counting tokens and summing router weight fail in the same way: both delete the code experts, because code experts are rarely used on web text. Adding a small share of code to the calibration data fixes most of the damage, and how small depends on the scoring rule.

The second half of the post is about a different failure. A few *super experts* <d-cite key="su2026superexperts"></d-cite> produce outputs hundreds of times larger than any other expert and hold up the model's attention. We find that they back each other up: removing any one of them does almost nothing, while removing the right pair breaks the model. Any rule that judges experts one at a time cannot see this.

## Background

### Routing in a mixture-of-experts layer

In an MoE layer the router is a linear layer that gives every expert a score for the current token $$x$$. After a softmax, the token goes to the $$k$$ experts with the highest probability $$g_e(x)$$, and the layer's output is their weighted sum:

$$
y = \sum_{e \in \mathrm{TopK}(x)} g_e(x)\, f_e(x),
$$

where $$f_e$$ is expert $$e$$, a small SwiGLU feed-forward network. Some models renormalize the $$k$$ selected weights to sum to one. Some, such as Qwen1.5-MoE and Moonlight, also have *shared* experts that process every token.

Pruning an expert here means deleting it together with its row of the router. The softmax then renormalizes over the experts that are left, and every token picks its top $$k$$ among them. Nothing is retrained.

### Five ways to score an expert

Each pruning rule gives every expert a score and removes the lowest-scoring ones in each layer. Let $$T_e$$ be the calibration tokens routed to expert $$e$$.

| Rule                      | Score                                                                              | Used by                                        |
| ------------------------- | ---------------------------------------------------------------------------------- | ---------------------------------------------- |
| Tokens routed (frequency) | $$\lvert T_e \rvert$$                                                              | expert merging and pruning <d-cite key="li2024mergecompress"></d-cite>   |
| Router weight             | $$\sum_{t \in T_e} g_e(x_t)$$                                                     | router-score pruning                           |
| REAP                      | $$\frac{1}{\lvert T_e \rvert} \sum_{t \in T_e} g_e(x_t)\, \lVert f_e(x_t) \rVert$$ | REAP <d-cite key="lasby2025reap"></d-cite>                      |
| Layer-output change       | change in the layer's output when only $$e$$ is removed                            | reconstruction-based pruning <d-cite key="lu2024notallexperts"></d-cite> |
| Largest output value      | largest single value in $$f_e(x_t)$$ over all tokens                               | super-expert profiling <d-cite key="su2026superexperts"></d-cite>       |

We also tried times picked first, total router probability (including tokens that did not pick the expert) and loss increase when removed alone (leave-one-out), which needs a full forward pass per expert. Random pruning, averaged over three seeds, is the baseline.

## Setup

| Model                                    | Routed experts per layer | Experts per token | Shared experts | MoE layers |
| ---------------------------------------- | ------------------------ | ----------------- | -------------- | ---------- |
| OLMoE-1B-7B <d-cite key="muennighoff2025olmoe"></d-cite>   | 64                       | 8                 | 0              | 16         |
| Qwen1.5-MoE-A2.7B | 60                       | 4                 | 1              | 24         |
| Qwen3-30B-A3B-Base <d-cite key="yang2025qwen3"></d-cite>   | 128                      | 8                 | 0              | 48         |
| Moonlight-16B-A3B <d-cite key="liu2025muon"></d-cite>     | 64                       | 6                 | 2              | 26         |
| Qwen2-57B-A14B <d-cite key="yang2024qwen2"></d-cite>       | 64                       | 8                 | 1              | 28         |
| Kimi-Linear-48B-A3B <d-cite key="kimilinear2025"></d-cite> | 256                      | 8                 | 1              | 26         |

All models are the public Hugging Face checkpoints in bf16. We re-implemented each MoE layer to add pruning and logging and checked that its output is bit-identical to the original.

**Calibration.** Scores come from 262K tokens of C4 web text (validation shard 0). For the experiments that mix domains, we add 131K tokens each of Python code from [CodeParrot](https://huggingface.co/datasets/codeparrot/codeparrot-clean-valid), math word problems from the GSM8K training set <d-cite key="cobbe2021gsm8k"></d-cite> and WikiText-2 training text <d-cite key="merity2017wikitext"></d-cite>.

**Evaluation.** Perplexity on 131K held-out tokens per domain: a different C4 shard (web), WikiText-2 test (wiki), different CodeParrot files (code) and GSM8K test (math). We report perplexity divided by the unpruned model's perplexity, so 1.0x means no loss. We also run six zero-shot benchmarks with [lm-evaluation-harness](https://github.com/EleutherAI/lm-evaluation-harness) (ARC-Easy, ARC-Challenge, PIQA, HellaSwag, WinoGrande and BoolQ, 500 examples each). Unless stated otherwise, the same share of experts is removed in every MoE layer.

## Part 1 - The Calibration Data Decides

### Tokens routed or router weight

Our first question was which counting rule to trust. Here is what each rule does when its scores come from web text.

{% include figure.liquid path="assets/img/2027-04-30-moe-expert-pruning/rules_web_vs_code.png" class="img-fluid" %}
<div class="caption">Perplexity after pruning, relative to the unpruned model, on web text and on code. Scores were computed on web text only.</div>
| OLMoE, 50% of experts removed | Web perplexity | Code perplexity | Web vs unpruned | Code vs unpruned |
| ----------------------------- | -------------- | --------------- | --------------- | ---------------- |
| unpruned                      | 10.6           | 2.51            | 1.0x            | 1.0x             |
| random (3 seeds)              | 60.5           | 9.86            | 5.7x            | 3.9x             |
| tokens routed                 | 120.3          | 3,281           | 11.4x           | 1,307x           |
| total router weight           | 48.5           | 949             | 4.6x            | 378x             |
| times picked first            | 34.5           | 108             | 3.3x            | 43x              |
| REAP                          | 32.0           | 45.0            | 3.0x            | 18x              |
| layer-output change           | 31.6           | 64.8            | 3.0x            | 26x              |
| largest output value          | 41.2           | 8.84            | 3.9x            | 3.5x             |

Counting tokens and summing router weight disagree on web text by more than a factor of two, but on code both are catastrophic. A model that started at 2.5 perplexity on Python ends up near 1,000 or 3,000, while random pruning leaves it at 10. Rules that also look at the size of the expert's output (REAP, layer-output change) are better on web text, but every web-calibrated rule except the largest-output one is still worse than random on code.

Qwen3 shows the same pattern at a milder budget:

| Qwen3-30B-A3B, 25% of experts removed | Web vs unpruned | Code vs unpruned |
| ------------------------------------- | --------------- | ---------------- |
| random (3 seeds)                      | 1.44x           | 1.30x            |
| tokens routed                         | 1.02x           | 2.77x            |
| total router weight                   | 1.02x           | 2.73x            |
| REAP                                  | 1.19x           | 1.26x            |
| layer-output change                   | 1.03x           | 2.45x            |

On web text, deleting a quarter of Qwen3's experts by usage looks free. On code it nearly triples perplexity.

### One snippet up close

Averages hide what the damage looks like, so here is one piece of code. It is the start of a Python file from our CodeParrot test set:

```python
from django.utils.translation import ugettext_lazy as _

from horizon import exceptions
from horizon import tabs
```

We fed it to three versions of OLMoE and asked each one how likely the real next token was.

| After this token | The real next token | Unpruned | Least-used 50% removed | Random 50% removed |
|---|---|---|---|---|
| `_` | newline | 0.90 | 0.009 (guesses `.`) | 0.09 |
| newline | `from` | 0.85 | 0.002 (guesses newline) | 0.012 |
| `from` | `horizon` (second time) | 0.96 | 0.006 (guesses `the`) | 0.003 |
| `horizon` | `import` | 0.90 | 0.00009 (guesses `.`) | 0.003 |
| `exceptions` | newline | 0.95 | 0.045 (guesses `.`) | 0.05 |
| **Perplexity of the 12-token snippet** | | **2.7** | **713** | **203** |

The unpruned model is almost certain about every token. The model pruned by usage guesses `the`, `.` and `to`, which is how a model of web text behaves: it has lost its code experts. Over all 131K code tokens the three perplexities are 2.5, 3,281 and 9.9, so random pruning recovers far better on code as a whole than this one snippet suggests.

Least-used pruning is not good on web text either. Here is a sentence from the C4 web text we calibrated on, *"This Japanese Pop Culture Snack Set is available to buy online too"*:

| After this token | The real next token | Unpruned | Least-used 50% removed | Random 50% removed |
|---|---|---|---|---|
| `covered` | `.` | 0.44 | 0.037 (guesses newline) | 0.17 |
| `Sn` | `ack` | 0.75 | 0.000007 (guesses newline) | 0.13 |
| `Set` | `is` | 0.19 | 0.11 | 0.075 |
| `is` | `available` | 0.033 (guesses `a`) | 0.002 (guesses `is`) | 0.016 (guesses `a`) |
| **Perplexity of the 10-token snippet** | | **95** | **1,940** | **249** |

The snippet is hard even for the unpruned model, because product names like *Japanese Pop Culture Snack Set* are unpredictable. Still, the model pruned by usage cannot finish the word *Snack* after *Sn*, and over all of our web test text it ends up twice as bad as random pruning (perplexity 120 against 60).

### Rarely used on web text, busy on code

Why does the pruned model lose its code? Look at three experts in layer 8 of OLMoE. For each one, the table shows how often the router picks it, relative to an even share (1.0 means it gets exactly 1/64 of the picks):

| Layer-8 expert | Picked on web text | Picked on code | Picked on math | Removed by least-used? |
|---|---|---|---|---|
| 54 | 0.34x | 7.1x | 6.3x | yes |
| 3 | 0.56x | 6.9x | 0.5x | yes |
| 16 | 0.45x | 5.4x | 2.6x | yes |

These three experts were picked for nearly every token of the django snippet above. On web text they look idle, so least-used pruning removes them. On code they are among the busiest experts in the layer.

The same pattern holds across whole layers. Below, every dot is one expert, placed by its share of routing decisions on web text and on code (1.0 means an even share). Red experts are the ones that least-used pruning removes at 50%.

{% include figure.liquid path="assets/img/2027-04-30-moe-expert-pruning/usage_web_vs_code.png" class="img-fluid" %}
<div class="caption">Each expert's share of routing on web text and on code, for one middle layer. Red experts are removed when pruning 50% of experts by tokens routed on web text.</div>
Qwen3's experts are strongly specialized. In a typical layer, 22 of its 128 experts handle half of all routing on web text, and 46 experts get less than a quarter of an even share. Many of those are among the busiest experts on code. Counting across layers, the share of bottom-quarter experts on web text that are top-quarter experts on code is:

| Model         | Rare on web, busy on code | Rare on web, busy on math |
| ------------- | ------------------------- | ------------------------- |
| OLMoE         | 50%                  | 31%                  |
| Qwen1.5-MoE   | 33%                  | 20%                  |
| Qwen3-30B-A3B | 44%                  | 12%                  |

The same holds when importance is measured directly. We removed each expert of OLMoE and Qwen1.5 one at a time and measured the loss increase on 131K tokens of web text, twice on separate samples, and once on code. The two web samples agree reasonably well (rank correlation 0.70 for OLMoE and 0.49 for Qwen1.5). Web and code do not agree at all (0.05 and -0.01). An expert's importance on web text tells you nothing about its importance on code.

### Benchmarks do not catch it

Common zero-shot benchmarks are mostly English text, so they miss the damage.

| Average zero-shot accuracy (6 tasks) | Unpruned | Tokens routed | Router weight | REAP | Random |
| ------------------------------------ | -------- | ------------- | ------------- | ---- | ------ |
| Qwen3-30B-A3B, 25% removed           | 73.7     | 74.5          | 74.9          | 73.2 | 71.3   |
| Qwen3-30B-A3B, 50% removed           | 73.7     | 64.8          | 63.3          | 66.3 | 62.2   |
| OLMoE, 50% removed                   | 68.8     | 47.3          | 49.0          | 52.1 | 48.3   |

At 25%, least-used pruning of Qwen3 even scores slightly *above* the unpruned model, while its code perplexity has gone up 177%. An evaluation that only uses web text and these benchmarks would pick the rule that breaks code.

### How much code does calibration need

If the problem is that the calibration data has no code, the fix is to add some. We mixed a share $$p$$ of code into the web-text statistics and pruned 50% of the experts.

{% include figure.liquid path="assets/img/2027-04-30-moe-expert-pruning/calibration_code_share.png" class="img-fluid" %}
<div class="caption">Code (solid) and web (dashed) perplexity after removing 50% of experts, as the share of code in the calibration data grows.</div>
| Code perplexity increase, 50% removed | 0% code   | 1%        | 2%        | 5%       | 10%     | 25%   | 50%   |
| ------------------------------------- | --------- | --------- | --------- | -------- | ------- | ----- | ----- |
| OLMoE, tokens routed                  | +130,572% | +132,482% | +132,462% | +92,248% | +2,281% | +60%  | +28%  |
| OLMoE, REAP                           | +1,693%   | +1,168%   | +905%     | +228%    | +118%   | +69%  | +66%  |
| Qwen3-30B-A3B, tokens routed          | +2,155%   | +1,873%   | +1,826%   | +1,441%  | +956%   | +236% | +222% |
| Qwen3-30B-A3B, REAP                   | +81%      | +40%      | +39%      | +37%     | +37%    | +36%  | +36%  |

The two rules need very different amounts. REAP averages over the tokens an expert actually serves, so a few hundred code tokens are enough to show that a code expert produces large, confident outputs on them. With just 1% code, Qwen3's code damage under REAP halves, and with 5% OLMoE's drops sevenfold. Counting tokens only protects an expert once it is *frequent*, so code has to be a large share of the calibration text, around 25%. Pushing further starts to hurt web text: for Qwen3, raising the code share from 10% to 50% takes web perplexity from +91% to +430% under token counting, while REAP's web perplexity barely moves.

A balanced calibration set with equal amounts of web, Wikipedia, code and math is a good default. With REAP scores it brings the average perplexity increase over all four domains at 50% pruning to +165% for OLMoE (from +656% with web-only REAP), +50% for Qwen3 (from +67%) and +56% for Qwen1.5 (from +80%).

### Where the domain experts sit

To see where the code experts live, we removed half of the experts in only one third of the layers and left the other two thirds untouched. Layers are numbered from 0.

**Least-used pruning (tokens routed on web text), 50% removed in the listed layers only:**

| Model | Layers pruned | Web | Code | Math |
|---|---|---|---|---|
| OLMoE (16 layers) | first third, 0 to 4 | +168% | +347% | +71% |
| | **middle third, 5 to 9** | **+45%** | **+226%** | +92% |
| | last third, 10 to 15 | +184% | +2,450% | +126% |
| Qwen3-30B-A3B (48 layers) | first third, 0 to 15 | +45% | +215% | +29% |
| | **middle third, 16 to 31** | **+3%** | **+48%** | **+5%** |
| | last third, 32 to 47 | +17% | +410% | +7% |
| Qwen1.5-MoE (24 layers) | first third, 0 to 7 | +258% | +295% | +157% |
| | **middle third, 8 to 15** | **+20%** | **+17%** | **+4%** |
| | last third, 16 to 23 | +48% | +37% | +18% |

**REAP, same setup:**

| Model | First third | Middle third | Last third |
|---|---|---|---|
| OLMoE, web / code | +44% / +99% | **+34% / +83%** | +95% / +171% |
| Qwen3-30B-A3B, web / code | +18% / +21% | **+11% / +13%** | +55% / +46% |
| Qwen1.5-MoE, web / code | +20% / +37% | **+20% / +18%** | +34% / +27% |

Three things stand out.

1. **The middle layers are the safest to prune.** In all three models, removing half the experts in the middle third costs the least (or ties for least) on web text and code, with either rule. Qwen3 barely notices: halving the experts in layers 16 to 31 costs 3% on web text by usage, or 11% with REAP. Math is the exception: in OLMoE, and with REAP in all three models, pruning the first third costs slightly less on math.
2. **The last layers hold the code specialists.** Pruning the last third by usage multiplies OLMoE's code perplexity by 25 (+2,450%) and Qwen3's by 5 (+410%), while web text suffers far less.
3. **The first layers hold something else.** Random pruning of only layers 0 to 7 of Qwen1.5 raises code perplexity by 89,000%. That is where its super experts live, which we get into now.

If you can only prune part of the network, start with layers 5 to 9 of OLMoE, 16 to 31 of Qwen3 and 8 to 15 of Qwen1.5.

## Part 2 - Super Experts

### What a super expert does

Su et al. <d-cite key="su2026superexperts"></d-cite> found that a handful of experts in MoE models produce extreme outputs on a few tokens. These outputs create the *massive activations* <d-cite key="sun2024massive"></d-cite> that turn the first token of a sequence into an *attention sink* <d-cite key="xiao2024attentionsinks"></d-cite>: a place where attention heads park the attention they do not want to spend elsewhere. Pruning just three of Qwen3-30B-A3B's 6,144 experts collapses the model. We reproduced this and found the same three experts: expert 68 in layer 1, expert 92 in layer 2 and expert 82 in layer 3. Together they build a single huge value on the first token, in hidden dimension 940. It reaches about 128 after layer 1, 800 after layer 2 and 1,240 after layer 3, while a typical value is around 0.2.

Qwen1.5-MoE has its own set, and it is a clean example of what these experts look like from the outside. Experts 37 and 40 in layer 6 are picked for 5% to 7% of tokens, almost exactly an even share. On nearly all of those tokens their outputs are tiny. On a few, namely the first token, the first sentence-ending token and the space before a number in a math problem, the router picks both and they write 330 and 636 into the same hidden dimension, 797. After the layer, that dimension holds 386 on those tokens, compared with about 0.3 for a typical value.

Removing the pair drops that value from 386 to 15, and attention stops parking on the first token. In layer 7 the share of attention that goes to the first token falls from 41% to 25%, in layer 9 from 35% to 19%, and in layer 15 from 27% to 17%. The freed attention lands on real words and adds noise. In the web sentence *"...providing customer service and making available other programs, products and services to our end users"*, the probability of *making* after *customer service and* drops from 0.94 to 0.13, and the probability of *to* after *services* drops from 0.64 to 0.05.

### Super experts back each other up

The surprising part is what happens when super experts are removed one at a time.

{% include figure.liquid path="assets/img/2027-04-30-moe-expert-pruning/super_expert_removal.png" class="img-fluid" %}
<div class="caption">Web perplexity after removing single super experts, all of them, or all but one, in Qwen1.5-MoE and Qwen3-30B-A3B. We remove experts in two ways: delete and re-route, or skip, where the router is unchanged and only the expert's output is dropped (the method of Su et al.).</div>
| Qwen3-30B-A3B, web perplexity | Delete and re-route | Skip |
| ----------------------------- | ------------------- | ---- |
| nothing removed               | 7.04                | 7.04 |
| expert 68 (layer 1) only      | 7.21                | 7.25 |
| expert 92 (layer 2) only      | 7.07                | 7.07 |
| expert 82 (layer 3) only      | 7.09                | 7.09 |
| experts 68 and 92             | 7.47                | 7.48 |
| experts 92 and 82             | 8.81                | 9.94 |
| experts 68 and 82             | 36.1                | 37.1 |
| all three                     | 40.6                | 39.8 |

Removing any single super expert costs at most about 0.2 perplexity. Removing experts 68 and 82 together breaks the model. Expert 92 has the largest output of the three, yet it can be removed as long as the other two stay. The two removal methods give the same picture, so the backup effect is not an artifact of re-routing.

Qwen1.5 builds its sink in two stages: experts 0 and 42 in layer 1 write one hidden dimension, then the layer-6 pair writes another. Removing any one of the four experts leaves web perplexity at 8.5 to 8.6. Removing all four raises it to 20. Removing only the layer-6 pair is much worse: web perplexity 52 and code perplexity 11,219. A half-built sink hurts more than no sink at all.

This also explains a strange result from Part 1. Of three random seeds that removed 50% of Qwen1.5's experts, two gave web perplexity around 19, and one gave 477. The bad seed was the only one that deleted both layer-6 experts.

### Which pruning rules delete them

| Qwen3-30B-A3B                            | Deletes super experts?                                 | Web perplexity at 50% removed |
| ---------------------------------------- | ------------------------------------------------------ | ----------------------------- |
| tokens routed (web text)                 | expert 92 from 37.5% removed, experts 92 and 82 at 50% | 18.1                          |
| tokens routed (balanced mix)             | all three at 50%                                       | 43.5                          |
| router weight (web text)                 | experts 92 and 82 at 50%, all three at 75%             | 17.1                          |
| REAP, layer-output change, leave-one-out | never, at any budget up to 75%                         | 12.1 to 17.3                  |

Expert 92 is rarely picked on web text (0.08 of an even share), so usage-based rules are the first to remove it. Token counting on web text happens to keep expert 68, so the model survives at 50%. With a balanced calibration mix it removes all three, and web perplexity jumps to 43.5, against 17.9 for REAP on the same mix: the super experts are rare on every domain. Rules that look at the size of an expert's output never touched them.

**This is the strongest reason to use an output-aware score like REAP.** A super expert is rare by design: it fires on a handful of tokens, such as the first token of each sequence. Any rule that only counts how often an expert is picked, or how much router weight it gets, will rank it near the bottom and remove it early, and with it goes the attention sink that holds the model together. REAP multiplies the router weight by the size of the expert's output, so an expert that writes values in the hundreds scores high even if it fires rarely.

If you prefer a usage-based rule, add a simple safeguard. Before pruning, record each expert's largest output on the calibration set and always keep any expert whose largest output is far above the median expert in its layer, for example 10 times or more. Then rank the remaining experts by usage or REAP as usual. The super experts we found write values in the hundreds where a typical value is below 1, so they should clear such a threshold easily. We did not run this hybrid as a separate rule, so treat the threshold as a starting point.

### Not every MoE has super experts

We applied the same detection criterion as Su et al. to the other models.

| Model               | Super experts                 | Removing them                                                      |
| ------------------- | ----------------------------- | ------------------------------------------------------------------ |
| Qwen3-30B-A3B       | 3 routed (layers 1 to 3)      | breaks the model (web 7.0 to 40.6)                                 |
| Qwen1.5-MoE-A2.7B   | 4 routed (layers 1 and 6)     | breaks the model (web 8.5 to 20, or 52 for the layer-6 pair alone) |
| Qwen2-57B-A14B      | the shared expert of layer 3  | breaks the model (web 6.2 to 292)                                  |
| OLMoE-1B-7B         | 2 candidates (layers 2 and 4) | harmless (web 8.69 to 8.82)                                        |
| Moonlight-16B-A3B   | none                          | not applicable                                                     |
| Kimi-Linear-48B-A3B | 1 candidate (layer 19)        | harmless (web 6.64 to 6.66)                                        |

Qwen2-57B shows that the mechanism can sit in a shared expert that every token uses. Its first-token value jumps from 2 to 1,720 in layer 3, and zeroing that layer's shared expert multiplies web perplexity by 47. Zeroing the shared expert of layer 2, 10 or 20 costs at most 5%. A method that only scores routed experts cannot see it.

OLMoE publishes its intermediate pretraining checkpoints, so we could check whether super experts ever form during training.

{% include figure.liquid path="assets/img/2027-04-30-moe-expert-pruning/olmoe_pretraining_outliers.png" class="img-fluid" %}
<div class="caption">Outlier expert outputs in OLMoE across 17 pretraining checkpoints, from 20B to 5.1T tokens.</div>
Large outliers appear early: by 20B tokens, the largest expert output is already about 100 times the typical one, rising to about 200 to 250 times and staying there. But the outlier experts keep changing identity (expert 17 in layer 5 at 83B tokens, expert 27 in layer 4 from 167B to 419B, then experts in layers 6, 2 and 8), and removing them never costs more than 0.23 perplexity at any checkpoint. OLMoE never develops the kind of super expert whose removal breaks the model.

Besides OLMoE, the two models without harmful super experts, Moonlight and Kimi-Linear, were both trained with the Muon optimizer <d-cite key="liu2025muon"></d-cite> rather than AdamW. In Moonlight the first-token value builds up gradually over more than 20 layers instead of jumping in one, and only spikes in the final layer. This is suggestive, not causal: the two models also share training data and attention design, and Kimi-Linear uses linear attention in most layers.

## Takeaways

- **The calibration data matters more than the scoring rule.** "Rarely used" only means rarely used on the data you measured. Counting tokens and summing router weight both delete the code experts when calibrated on web text.
- **Use a balanced calibration set, and prefer REAP.** With REAP, 1% to 5% code in the calibration data already removes most of the damage. Token counting needs about 25%.
- **Never prune by usage alone.** Usage-based rules remove super experts first, which breaks the model. Use an output-aware score like REAP, or switch to a threshold-based scheme where we always keep experts whose largest output is far above their layer's median.
- **Evaluate on code and math, not only web text and English benchmarks.** Least-used pruning can look free on web text and benchmarks while tripling code perplexity.
- **Prune the middle layers first.** Domain specialists sit late in the network and super experts sit early. For our models that means layers 5 to 9 of OLMoE, 16 to 31 of Qwen3 and 8 to 15 of Qwen1.5.
- **Find super experts before pruning and never test them one at a time.** Their removal only shows up in combination, and a partial removal can be worse than a full one.
- **Without retraining, about half the experts is the floor** for a general-purpose model. Single-domain models can go much further.

## Conclusion

Both failures in this post come from the same assumption: that an expert's importance is a property of the expert alone. It is not. An expert matters relative to the data the model will see and relative to the other experts around it. Usage statistics capture neither. They measure how often an expert is picked on whatever text happened to be in the calibration set, so a code expert looks idle on web text, and a super expert looks idle on almost everything because it fires on a handful of tokens.

That points to three things a pruning rule needs. The calibration data has to cover what the pruned model will be asked to do, because specialization means an expert's value is invisible outside its domain. The score has to reflect what an expert contributes, not just how often it is chosen, which is why output-aware scores such as REAP hold up on code and never touch super experts. And the rule has to respect interactions between experts: super experts back each other up, so judging them one at a time says nothing about removing them together.

The more specialized a model is, the more these choices matter. Qwen3 and Moonlight, whose experts are mostly specialists, degrade gracefully when the calibration data is right and badly when it is not. Whether a model has super experts at all seems to depend on how it was trained. Expert pruning is therefore less a fixed recipe than a measurement problem: know what your model's experts do, on the data you care about, before deciding which ones it can live without.
