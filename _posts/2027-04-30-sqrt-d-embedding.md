---
layout: distill
title: "What Does the √d in Transformer Embeddings Actually Do?"
description: >-
  The original Transformer multiplies its input embeddings by the square root of the model width, a choice
  usually explained as matching the scale of the positional encodings. In 539 controlled training runs of small
  language models, we find that the initial token-to-position scale ratio alone does not predict the final
  loss. Under Adam, the multiplier makes embeddings start larger and learn faster; the learning-rate
  effect is the more consistent of the two, while a small starting scale hurts mainly when the embedding
  learning rate is low.
date: 2027-04-30
future: true
htmlwidgets: true

authors:
  - name: Anonymous

bibliography: 2027-04-30-sqrt-d-embedding.bib

toc:
  - name: The question behind a standard recipe
  - name: Separating the two effects of √d
  - name: Why matching the initial scales is not enough
  - name: What else √d changes
  - name: When starting scale still matters
  - name: How robust the embedding learning-rate effect is
  - name: What to do in practice
  - name: Where the evidence stops
  - name: How this fits with earlier work
  - name: The takeaway
---

## The question behind a standard recipe

Section 3.4 of *Attention Is All You Need* <d-cite key="vaswani2017attention"></d-cite> says without any further comment:
> In the embedding layers, we multiply those weights by $$\sqrt{d_{\text{model}}}$$.

That single line has since become standard Transformer practice. But what does the multiplier actually do?

The usual explanation points to **positional encodings**. The textbook *Dive into Deep Learning* (v1.0.3, Section 11.7.4) <d-cite key="zhang2023dive"></d-cite> says:
> Since we use the fixed positional encoding whose values are always between $$-1$$ and $$1$$, we multiply values of the learnable input embeddings by the square root of the embedding dimension to rescale before summing up the input embedding and the positional encoding.

The TensorFlow Transformer tutorial <d-cite key="tftransformer"></d-cite> puts this comment on the line above its $$\sqrt d$$ multiplication<d-footnote>Here and below, <em>d</em> is the model width, written <em>d</em><sub>model</sub> in the original paper.</d-footnote>:
> `# This factor sets the relative scale of the embedding and positonal_encoding.`

With the initialization used in the original Tensor2Tensor code <d-cite key="t2tcode"></d-cite>, embedding entries are small, about $$1/\sqrt d$$, while sinusoidal positional encodings range from $$-1$$ to $$1$$. Without the multiplier, the positional signal could overwhelm the token content. Multiplying the embeddings by $$\sqrt d$$ brings the token and positional signals to a similar scale.

This familiar story is not the only explanation. Shazeer, who co-wrote the original Transformer paper, and Stern <d-cite key="shazeer2018adafactor"></d-cite> describe the multiplier in terms of **optimization**: embeddings are initialized small and scaled up by $$\sqrt d$$ so that "the same absolute step size" works for them and for the other weights. Their observation suggests a learning-rate view. Our question is whether this view, rather than scale matching, explains the classic $$\sqrt d$$ rule. Their translation table already contains one comparison that holds the starting scale fixed, but it appears in an optimizer paper, in a single setting, and is not linked to the positional-encoding explanation. We turn that comparison into a systematic test: two positional encodings, three widths, tied and untied tables, and a full grid of starting scales and embedding learning rates.

Those explanations may sound similar, but they predict different things. In its simple form, the scale-matching story predicts that two models whose token and position signals start at comparable sizes should perform similarly. A weaker form says only that a large imbalance hurts; we test both, although our large imbalances all start with the token signal smaller than the position signal. The learning story predicts that models can perform differently if their embeddings move by different amounts during training, even when their initial token-to-position scale ratio is the same. The figure below previews our key test: two models start with the same scale ratio, but their embeddings learn at different rates.

{% include figure.liquid path="assets/img/2027-04-30-sqrt-d-embedding/teaser.svg" class="img-fluid" alt="Diagram with two parts. Left: multiplying embeddings by the square root of the model width makes them start larger and learn faster under Adam. Right: two models with the same initial token-to-position scale ratio use different embedding learning rates and finish with losses of 5.26 and 4.95." %}
<div class="caption"><strong>Left:</strong> multiplying embeddings by $\sqrt d$ makes them start larger and, under Adam, learn faster. <strong>Right:</strong> to isolate the learning effect, we compare two models with the same initial token-to-position scale ratio, 1.41, but different embedding learning rates. The model with the $\sqrt d$ times larger embedding learning rate reaches a loss of 4.95 instead of 5.26, an improvement of 0.31 nats. Values are means over three seeds; lower is better. Details are in Figure 2.</div>

In short, what we find:

1. **The initial token-to-position scale ratio alone does not predict the final loss.** Two models with the same initial token-to-position scale ratio differ by 0.31 nats.<d-footnote>A nat is a unit of log loss. Lower is better. Here, a difference of 0.31 nats is large because changing the random seed typically changes the loss by only 0.002 to 0.03 nats in our pre-LN runs.</d-footnote> Also, of the five models we compare, the best-performing model starts with a positional signal about 7× larger than its token signal.
2. **The $$\sqrt d$$ multiplier also changes how fast the embeddings learn, and this is its more consistent effect,** as Shazeer & Stern suggested. Under Adam, multiplying the embeddings by $$\sqrt d$$ makes them start $$\sqrt d$$ larger and also gives them an effective learning rate that is $$\sqrt d$$ larger (a known symmetry). When we separate these two effects, the models with faster-learning embeddings perform better, up to a point, even when their initial token-to-position scale ratio stays the same.
3. **With additive positional encodings, initial size matters most when the embedding learning rate is low.** If the token embedding starts small and learns slowly, the positional signal can continue to overwhelm it. This is the part of the usual scale-matching explanation that remains correct.
4. **$$\sqrt d$$ is close to the best tested setting, but not always the best.** It is a strong practical choice, but in some settings tuning the embedding learning rate, and in some cases the starting scale, gives a slightly lower loss. Across three model widths, the fitted best embedding-LR multiplier $$k$$ lies between $$1.3\sqrt d$$ and $$4.3\sqrt d$$. At a fixed global learning rate, the lowest-loss tested $$(s,k)$$ settings beat $$\sqrt d$$ by a few hundredths of a nat.

Our models are small (7M–153M parameters) and embedding-heavy. The section "Where the evidence stops" discusses how these limitations affect our conclusions.

## Separating the two effects of √d

The usual $$\sqrt d$$ multiplier changes two things at the same time: the embeddings' starting size and how quickly they learn under Adam. To study them separately, we describe each model using two quantities:

- **The initial scale** $$s$$: the root mean square (RMS) of a token embedding seen by the network when training begins, after applying any input multiplier.
- **The embedding-LR multiplier** $$k$$: the effective learning rate of the embeddings seen by the network, relative to the global learning rate. Without an input multiplier, it is simply the embedding table's learning-rate factor. It tells us how quickly the embeddings learn compared with the rest of the model.

Suppose an embedding table is initialized with standard deviation $$\sigma$$ and its output is multiplied by an input multiplier $$m$$ before entering the network. The embeddings seen by the network start with scale $$s=m\sigma$$. Under Adam, the same multiplier also makes the embeddings of an untied table effectively learn $$m$$ times faster, giving an embedding-LR multiplier of $$k=m$$.

In the original Transformer recipe, as implemented in the Tensor2Tensor code (the paper does not state the initialization), the embedding table is initialized with $$\sigma=1/\sqrt d$$ and then multiplied by $$m=\sqrt d$$. This gives $$s=1$$ and $$k=\sqrt d$$. Removing the multiplier changes both values: $$s$$ becomes $$1/\sqrt d$$ and $$k$$ becomes 1. So the embeddings start from smaller values and learn more slowly. Because both things change, we cannot tell which one is responsible for the difference in performance.

Our controlled comparisons vary $$s$$ and $$k$$ independently. Holding $$s$$ fixed shows the effect of $$k$$, and holding $$k$$ fixed shows the effect of $$s$$.

Different embedding recipes make the embeddings start at different sizes and learn at different speeds. The table describes these differences using $$s$$ and $$k$$:

| Embedding recipe | Initial scale $$s$$ | Embedding-LR multiplier $$k$$ |
|---|---:|---:|
| Original Transformer (Tensor2Tensor code): initialize with $$\mathcal{N}(0,1/d)$$ and multiply by $$\sqrt d$$ | 1 | $$\sqrt d$$ |
| Original initialization without the $$\sqrt d$$ multiplier | $$1/\sqrt d$$ | 1 |
| PyTorch default: initialize with $$\mathcal{N}(0,1)$$ and use no multiplier | 1 | 1 |
| Annotated Transformer: Xavier initialization and multiply by $$\sqrt d$$ <d-cite key="rush2018annotated"></d-cite> | $$\approx0.1$$ at $$d=256$$ (our 50,257-token vocabulary) | $$\sqrt d$$ |

In "The question behind a standard recipe," we introduced two broad views: one based on the embeddings' initial scale and another based on how quickly they learn. The initial-scale view has two versions, giving us three specific explanations to test:
- **Position-scale explanation (H-PE):** $$\sqrt d$$ helps because it brings the token and positional signals to a similar scale.
- **Tied-table explanation (H-tie):** $$\sqrt d$$ helps because it restores the input size lost when the shared input/output embedding table is initialized with small values.
- **Learning explanation:** $$\sqrt d$$ helps because it makes the embeddings learn faster under Adam.

<details markdown="1">
<summary>Fold out: where √d comes from, and why the initialization matters</summary>

### Why sinusoidal positional encodings have a fixed scale

A sinusoidal positional encoding arranges its $$d$$ coordinates into $$d/2$$ sine and cosine pairs. For each pair, $$\sin^2(x)+\cos^2(x)=1$$.

The complete positional vector at position $$p$$ therefore has squared norm:

$$
\|\mathrm{PE}_p\|_2^2=\frac d2.
$$

Dividing it by the number of coordinates, $$d$$, and taking the square root gives:

$$
\operatorname{RMS}(\mathrm{PE}_p)
=\sqrt{\frac{1}{d}\|\mathrm{PE}_p\|_2^2}
=\frac{1}{\sqrt 2}\approx0.71.
$$

This value does not depend on the position or sequence length.

The original token embeddings have an RMS of $$1/\sqrt d$$. At $$d=256$$, their RMS is $$1/16$$. Multiplying them by $$\sqrt d=16$$ raises their RMS to 1, making the token signal about $$\sqrt2\approx1.41$$ times larger than the positional signal.

### Why the initialization matters

Let $$\sigma$$ denote the standard deviation used to initialize the embedding table, and let $$m^*$$ denote the multiplier that exactly matches the token and positional RMS values. Because the positional encoding has RMS $$1/\sqrt2$$, exact scale matching requires:

$$
m^*\sigma=\frac{1}{\sqrt2}.
$$

Solving for the multiplier gives:

$$
m^*=\frac{1/\sqrt2}{\sigma}.
$$

Therefore, the required multiplier depends on the embedding initialization. It grows in proportion to $$\sqrt d$$ only when $$\sigma$$ decreases in proportion to $$1/\sqrt d$$.

The table shows the multiplier required to match the positional RMS for several common initialization methods:

| Embedding initialization | Initial standard deviation $$\sigma$$ | Required multiplier $$m^*$$ at $$d=512$$ | Does $$m^*$$ grow like $$\sqrt d$$? |
|---|---:|---:|---|
| Original Tensor2Tensor code <d-cite key="t2tcode"></d-cite> | $$1/\sqrt d$$ | 16 | Yes |
| PyTorch `nn.Embedding` default | 1 | 0.71 | No |
| Xavier initialization for a $$(V,d)$$ embedding table | $$\sqrt{2/(V+d)}$$ | $$\approx 97$$ at $$V=37{,}000$$ | No, it also depends on vocabulary size |
| GPT-2-style token initialization, paired with sinusoidal PE | 0.02 | $$\approx 35$$ | No |

OpenAI's GPT-2 code uses learned positional embeddings that start at 0.01, so its starting ratio is 2. The value 35 applies only when this token initialization meets sinusoidal encodings.

The $$\sqrt d$$ rule only makes sense together with its initialization. At $$d=512$$ and $$V=37{,}000$$ (the English–German vocabulary of the original paper), it leaves Xavier-initialized tokens at about one-quarter of the positional RMS, but makes PyTorch-default tokens about 32× larger than the positional RMS.

### Why the original initialization is small

The original Transformer ties the input embedding table to the output projection <d-cite key="vaswani2017attention"></d-cite>.<d-footnote>A tied model uses the same parameter table for reading input tokens and producing output predictions. An untied model uses separate tables.</d-footnote> As an output projection, the shared table needs entries of size about $$1/\sqrt d$$ to keep the output logits at a reasonable scale. But those same small entries are also used as input embeddings. Multiplying the input embeddings by $$\sqrt d$$ restores their input scale without increasing the output logits.

Gemma is consistent with this tied-table explanation <d-cite key="gemma2024"></d-cite>. It ties its input embedding and output projection and uses RoPE <d-cite key="su2021roformer"></d-cite>, so it has no additive positional signal to scale-match. Even so, its code multiplies the input embeddings by $$\sqrt d$$ <d-cite key="gemmacode"></d-cite>.

Shazeer & Stern give another reason for the small initialization. In their untied model, initializing embeddings at $$1/\sqrt d$$ makes their scale match the initialization of the model's other weights.

</details>

We test the three explanations with decoder-only language models. Comparing sinusoidal positional encodings with RoPE tests the position-scale explanation.<d-footnote>Sinusoidal positional encodings add a position vector to the token embedding. RoPE instead adds position information inside attention, so there is no input position vector to scale-match.</d-footnote> Comparing tied and untied embeddings that start from the same small initialization tests whether $$\sqrt d$$ needs a tied table to help. Finally, varying $$s$$ and $$k$$ independently tests whether performance follows the embeddings' initial scale or how quickly they learn. The full experimental setup is available below.

<details markdown="1">
<summary>Fold out: full experimental setup</summary>

Unless stated otherwise, the experiments use the following setup:

| Setting | Value |
|---|---|
| Model | Decoder-only Transformer with $$d=256$$, 4 layers, 4 attention heads and pre-layer normalization |
| Head dimension | 64 at every model width |
| Parameters | 16M with tied embeddings and 29M with untied embeddings; 3.15M parameters are outside the embedding tables |
| Data | WikiText-103 with the GPT-2 tokenizer containing 50,257 tokens |
| Context length | 256 tokens |
| Training | 2,000 steps with 32 sequences per step, for a total of approximately 16M tokens |
| Optimizer | AdamW with $$\beta_1=0.9$$, $$\beta_2=0.95$$, no weight decay and gradient clipping at 1.0 |
| Other details | No dropout; no biases in the attention and MLP layers; GELU MLP of width $$4d$$; RoPE base 10,000; Adam ε of 1e-8; a final LayerNorm before the output layer, which has no bias |
| Schedule | 200 warmup steps followed by cosine decay to 10% of the peak learning rate |
| Initialization | Embedding tables follow each tested configuration; the untied output layer uses $$\mathcal{N}(0,1/d)$$; all other weight matrices use Xavier-uniform initialization; LayerNorm weights start at 1 and biases at 0 |
| How $$s$$ and $$k$$ are set | The named recipes use the input multiplier itself. The $$(s,k)$$ grid and its fresh-seed reruns use no input multiplier: the table starts with standard deviation $$s$$, and its learning rate is $$k$$ times the global one. The exception is the grid's $$(s=1, k=\sqrt d)$$ cell at $$d=256$$ and $$d=1024$$, which reuses the $$\sqrt d$$ model's runs. Under Adam the two forms are equivalent (see the equivalence check below); that check was run only at $$d=256$$, so at $$d=1024$$ the reuse also assumes that gradient clipping and Adam's ε act the same in both forms |
| Precision and hardware | bf16 mixed precision on a single NVIDIA A100 GPU (40 GB), as recorded with the results |
| Global learning rates | 1e-3 and 3e-3, with later sweeps up to 3e-2 |
| Evaluation | The same 40 validation batches, containing 328k tokens, for every run; each batch has 32 sequences, as in training |
| Seeds | 3 per configuration; 2 for the width sweep, the $$d=1024$$ check, the $$d=512$$ and $$d=1024$$ grids, the no-clip reruns and the long runs |
| Data order | Identical across configurations for the same seed |

</details>

We completed 539 runs with no divergence. Seed-to-seed variation was small, typically 0.002 to 0.03 nats in pre-LN runs; the one post-LN check varies much more (5.46–6.45 without $$\sqrt d$$). The [anonymized repository](https://github.com/kai-ml-research/sqrt-d-embedding) contains all code, raw results and a script that recomputes the reported numbers from those results and checks them against the post.

## Why matching the initial scales is not enough

### First, √d clearly helps

We began with the comparison at the center of the familiar explanation. Both models use the same embedding initialization, $$\mathcal{N}(0,1/d)$$, but only one applies the original $$\sqrt d$$ multiplier. In our notation, the model with the multiplier has $$s=1$$ and $$k=\sqrt d$$. The model without it has $$s=1/\sqrt d$$ and $$k=1$$. For a tied table, these values describe only its input role; the tied test below covers the output role.

{% include figure.liquid path="assets/img/2027-04-30-sqrt-d-embedding/sqrt_effect.svg" class="img-fluid" alt="Dot plot of validation-loss improvements from the square-root-of-width multiplier for tied and untied models, sinusoidal encoding and RoPE, and two global learning rates, with paired confidence intervals." %}
<div class="caption">Figure 1. Improvement from $\sqrt d$ with the same initialization, per seed pair: loss without $\sqrt d$ minus loss with $\sqrt d$ ($d=256$, 3 seeds; bars are 95% confidence intervals of the paired difference).</div>

<details markdown="1">
<summary>Fold out: exact values</summary>

Each value is $$\text{loss without }\sqrt d-\text{loss with }\sqrt d$$. A positive value means that the $$\sqrt d$$ multiplier lowers the loss.

| Configuration | Sinusoidal PE | RoPE |
|---|---:|---:|
| Tied, lr 1e-3 | 0.52 ± 0.01 [0.50, 0.54] | 0.07 ± 0.01 [0.05, 0.08] |
| Tied, lr 3e-3 | 0.67 ± 0.06 [0.53, 0.81] | 0.11 ± 0.03 [0.02, 0.19] |
| Untied, lr 1e-3 | 0.41 ± 0.04 [0.32, 0.51] | 0.09 ± 0.01 [0.07, 0.10] |
| Untied, lr 3e-3 | 0.57 ± 0.07 [0.39, 0.76] | 0.09 ± 0.01 [0.06, 0.12] |

Each entry reports the mean improvement ± sample standard deviation over 3 seeds. Brackets show the 95% confidence interval (Student's t with 2 degrees of freedom) for the paired difference between runs with the same seed. These intervals reflect seed-to-seed variation only, on fixed validation batches. We report these intervals only for comparisons with 3 seeds.

With RoPE, the improvement from $$\sqrt d$$ is only about 13%–21% as large as with sinusoidal PE. For sinusoidal PE at lr 1e-3, the improvement is 0.52 in the tied model and 0.41 in the untied model.

</details>

With sinusoidal PE, $$\sqrt d$$ lowers the loss by about 0.5 nats. The improvement is smaller with RoPE, but the entire 95% confidence interval lies above zero for every comparison. Tying changes the size of the improvement, but tied and untied models show the same overall pattern. **Tying may explain why the embeddings are initialized with small values, but it is not needed for $$\sqrt d$$ to help.** With sinusoidal PE, the improvement is somewhat larger in tied models, so tying may add to it.

These results show that the multiplier helps, especially when a positional vector is added directly to the input. They are compatible with the scale-matching explanation, but they do not prove that it is correct. The next comparison tests this explanation directly.

### But matching the scales does not explain it

{% include figure.liquid path="assets/img/2027-04-30-sqrt-d-embedding/same_balance_different_result.svg" class="img-fluid" alt="Dot plot of final validation loss for five embedding configurations at two global learning rates, highlighting that two models with the same initial token-to-position scale ratio finish far apart." %}
<div class="caption">Figure 2. Models with the same initial token-to-position scale ratio can finish 0.31 nats apart at a global learning rate of 1e-3. These are untied models with sinusoidal PE; points show the mean ± sample std over 3 seeds at two global learning rates.</div>

**Same initial scale ratio, different result.** $$s=1, k=1$$ and the $$\sqrt d$$ model start with the same token-to-position scale ratio (1.41). The $$\sqrt d$$ model performs better by 0.31 nats at lr 1e-3 (95% CI 0.30–0.31) and by 0.27 nats at lr 3e-3 (95% CI 0.26–0.29).

**Very unequal initial scales, best result.** The Annotated Transformer configuration ($$s \approx 0.1, k=\sqrt d$$) starts with a positional signal about 7× larger than its token signal. Of the five models with sinusoidal PE shown in Figure 2, this configuration has the lowest loss at both learning rates. Its large embedding learning rate reduces this scale gap during training.

**PE downscaling** <d-cite key="csordas2021devil"></d-cite> starts token-dominated and finishes in the middle of the five configurations.

The first pair provides the clearest test because both models start with the same token-to-position scale ratio and differ only in $$k$$. Across the five models in Figure 2, the models with a larger $$k$$ perform better than those with $$k=1$$. Shazeer & Stern's translation results show the same ordering <d-cite key="shazeer2018adafactor"></d-cite>. RoPE makes the result even clearer: $$\sqrt d$$ still helps although RoPE adds no position vector to the input.

<details markdown="1">
<summary>Fold out: ratios during training, Shazeer & Stern's numbers, the α sweep and post-LN</summary>

**Ratios during training.** The Annotated Transformer's signals start far apart but move closer during training: its ratio rises from 0.14 at initialization to 0.73 at lr 1e-3 or 1.56 at lr 3e-3. So this configuration cannot rule out the idea that similar scales during training are what matter. The first pair does: its two models keep nearly the same ratio throughout training but finish 0.31 nats apart at lr 1e-3. PE downscaling uses Kaiming initialization (standard deviation $$\sqrt{2/d}$$, so $$s\approx0.09$$ and $$k=1$$) and scales the positional encoding down by $$1/\sqrt d$$; it starts at a ratio of 2.0. Csordás et al. found it best on COGS and the PCFG productivity split.

**Shazeer & Stern's Table 3.** With Adafactor, each weight matrix's step is proportional to the scale of its weights, which removes the multiplier's learning-rate effect and brings the three models closer together:

| Shazeer & Stern, translation (BLEU, higher is better) | Their init $$\sigma$$ | Their multiplier | With Adam | With Adafactor |
|---|---|---|---:|---:|
| $$\sqrt d$$ model ($$s=1, k=\sqrt d$$) | $$1/\sqrt d$$ | $$\sqrt d$$ | 26.4 | 26.6 |
| $$s=1, k=1$$ | 1 | 1 | 25.8 | 26.4 |
| $$s=1/\sqrt d, k=1$$ | $$1/\sqrt d$$ | 1 | 24.2 | 25.4 |

**The α sweep.** We swept the input multiplier as $$d^\alpha$$ with $$\sigma=1/\sqrt d$$ in tied sinusoidal models with 2 seeds at lr 1e-3. We tested $$\alpha$$ = 0, 0.25, 0.5, 0.75 and 1. The best tested exponent is $$\alpha=0.5$$ at $$d=128$$, 256 and 512, while a separate parabola through $$\alpha=0.25$$, 0.5 and 0.75 at each width (an exact three-point fit, so only a rough estimate) places the optima at 0.411, 0.445 and 0.455. Because the sweep changes $$s$$ and $$k$$ together, it cannot separate their effects.

**Post-LN.** With the original post-LN layout at lr 1e-3, $$\sqrt d$$ improves the loss by 0.39 in the untied model (95% CI 0.37–0.42). In the tied model, the mean improvement is 0.87, but the CI (−0.49 to 2.23) includes zero because the runs without $$\sqrt d$$ vary widely across seeds (the three end at 5.46, 6.45 and 5.56).

</details>

## What else √d changes

### Under Adam, the multiplier is also a learning-rate multiplier

Adam approximately cancels a constant positive rescaling of a coordinate's gradients. Multiplying its gradient history by $$m$$ scales Adam's first-moment estimate by $$m$$ and its second-moment estimate by $$m^2$$. Because Adam divides the first moment by the square root of the second, these factors approximately cancel, leaving the normalized ratio unchanged. Write the input embedding as $$x=mW$$, where $$W$$ is the stored embedding table. The gradient on $$W$$ is $$m$$ times larger, so Adam gives $$W$$ approximately the same update as it would receive without the multiplier. However, because the network sees $$x=mW$$, **$$x$$ receives an update $$m$$ times larger**. In the equation below, $$\eta$$ is the learning rate applied to the embedding table $$W$$.<d-footnote>This holds for an untied table. In a tied model, the same <em>W</em> also produces the output logits without the multiplier, so the argument covers only its input role; the tied test in the robustness section handles that case.</d-footnote>

$$
\big(\text{multiplier } m,\ \text{init } \sigma,\ \text{LR } \eta\big) \;\equiv\; \big(\text{multiplier } 1,\ \text{init } m\sigma,\ \text{LR } m\eta\big)
$$

This symmetry is not our discovery. It appears as Lemma J.1 of Tensor Programs V by Yang et al. (<d-cite key="yang2022tensor"></d-cite>, App. J.2.1), is named the **abc-symmetry** by Blake et al. in u-μP (<d-cite key="blake2024umup"></d-cite>, §2), and is described using equivalence classes by Everett et al. <d-cite key="everett2024scaling"></d-cite>. The symmetry is exact except for the effects of Adam's ε, gradient clipping and weight decay. Our runs confirm it in both directions (untied models with both encodings at lr 1e-3 and 3e-3, $$d=256$$, 3 seeds each; clipping on 2–3% of logged steps). A table initialized with $$\mathcal{N}(0,1)$$, with no input multiplier and a 16× embedding learning rate, reproduces the $$\sqrt d$$ model. In the other direction, multiplying the $$\sqrt d$$ model's embedding learning rate by $$1/16$$ reproduces the $$s=1, k=1$$ model. The validation curves match closely (largest gap 0.0093; mean final losses within 0.002). Under SGD, the equivalent learning rate would be $$m^2\eta$$, but we did not run SGD.

The usual scale-matching story explains only the change in starting size. It misses the change in learning speed: **multiplying by $$\sqrt d$$ makes the embeddings start $$\sqrt d$$ larger and learn $$\sqrt d$$ faster**. In the interactive figure below, you can change the width, initialization and multiplier to see both changes.

<div class="l-page">
  <iframe src="{{ 'assets/html/2027-04-30-sqrt-d-embedding/scale_explorer.html' | relative_url }}" title="Explore how embedding initialization and the input multiplier change initial scale and effective embedding learning rate" frameborder="0" scrolling="no" height="430px" width="100%"></iframe>
<div class="caption">Figure 3 (interactive). The $\sqrt d$ multiplier changes both the embeddings' starting size and the size of each Adam step. Pick a recipe, change the width, initialization or multiplier, or drag a coloured dot. Top: token size compared with the sinusoidal positional encoding (RMS 0.71). Bottom: how much larger each Adam step of the embeddings the network sees is than the steps of the other layers; this ratio is $k$. Hollow circles show the values without the multiplier. The values are computed from the formulas in the text, not from training runs. Xavier assumes a vocabulary of 37k.</div>
</div>

### Faster embeddings move farther from their start

The two models from Figure 2, $$s=1, k=1$$ and the $$\sqrt d$$ model, maintain almost the same token-to-position scale ratio throughout training at lr 1e-3 (Figure 4a). So at that learning rate, a larger $$k$$ barely changes the embeddings' size. Instead, it moves them much farther from their random starting values. For this pair with sinusoidal PE and $$d=256$$, embeddings with $$k=1$$ move only 7% of their initial size in 2,000 steps, while the $$\sqrt d$$ model's move 63% (6% vs 59% with RoPE). At lr 3e-3 the gap is larger, 15% vs 130% (13% vs 136% with RoPE), but there the $$\sqrt d$$ model's ratio also grows from 1.41 to 1.99, so part of its movement is growth in size. With $$k=1$$, the scale-1 embeddings remain close to the random vectors from which they started. At every width, movement grows almost in proportion to $$k$$ (Figure 4b).

<div class="l-page">
{% include figure.liquid path="assets/img/2027-04-30-sqrt-d-embedding/mechanism.svg" class="img-fluid" alt="Two-panel chart showing the token-to-position scale ratio during training and the distance embeddings move from initialization as their learning-rate multiplier increases." %}
<div class="caption">Figure 4. Increasing $k$ changes embedding movement much more than the token-to-position scale ratio. (a) Scale ratio during training at global lr 1e-3, averaged over 3 seeds. (b) Embedding movement from initialization, divided by the initial size, against $k$, for models with initial scale 1, measured on the tokens of a fixed batch. The global learning rates are 3e-3 at $d=256$, 2e-3 at $d=512$ and 1e-3 at $d=1024$.</div>
</div>

When embeddings start small, $$k$$ affects their size as well as how far they move. With $$s = 1/\sqrt d$$ and $$k = 1$$, the tokens start 11× below the positional signal and remain far below it (Figure 4a, dotted). With $$s \approx 0.1$$ and $$k = \sqrt d$$, the token embeddings of the Annotated Transformer configuration grow 5× within the first 1,000 steps (Figure 4a, dash-dotted).

<details markdown="1">
<summary>Fold out: movement and ratio numbers</summary>

Both quantities are measured on the same fixed validation batch in every run. Movement is $$\lVert W_t-W_0\rVert_F/\lVert W_0\rVert_F$$ (Frobenius norm), taken over the rows of the stored table $$W$$ for the distinct tokens in that batch, each counted once. The scale ratio is the RMS of the token embeddings the network sees, over all positions of the batch, divided by the RMS of the positional encoding. The global learning rate differs between widths, so the movement table compares values of $$k$$ within each width, not the widths with each other.

**Embedding movement after 2,000 steps, divided by the initial size** (sinusoidal PE, $$s=1$$; global lr 3e-3, 2e-3 and 1e-3 at $$d=256$$, 512 and 1024)

| $$k$$ | $$d=256$$ | $$d=512$$ | $$d=1024$$ |
|---|---:|---:|---:|
| $$\sqrt d/4$$ | 0.48 | 0.40 | 0.28 |
| $$4\sqrt d$$ | 4.49 | 4.13 | 2.89 |

**Token-to-position scale ratio** (untied, sinusoidal PE, $$d=256$$, mean of 3 seeds)

| Model | At the start | End, lr 1e-3 | End, lr 3e-3 |
|---|---:|---:|---:|
| $$s=1, k=1$$ | 1.41 | 1.41 | 1.40 |
| $$\sqrt d$$ model | 1.41 | 1.48 | 1.99 |
| $$s=1/\sqrt d, k=1$$ | 0.09 | 0.12 | 0.21 |

For $$s=1/\sqrt d, k=1$$, the ratio starts 11× and ends 8× below the positional signal at lr 1e-3.

</details>

## When starting scale still matters

The usual explanation is not entirely wrong. In our runs with sinusoidal PE, an added positional vector could overwhelm small token embeddings when those embeddings also learned slowly. With a small initial scale and $$k=1$$, the token embeddings did not catch up with the positional signal within our 2,000 training steps. This small-and-slow interaction is the part of the familiar explanation that remains correct.

### Small and slow is the bad combination

To separate the two effects of the multiplier, we independently varied the initial scale $$s$$ and the embedding-LR multiplier $$k$$ in untied models at three widths and with both encodings. We tested $$s \in \{1/\sqrt d, 1\}$$ at all three widths and $$s=0.1$$ only at $$d=256$$.

<div class="l-page">
  <iframe src="{{ 'assets/html/2027-04-30-sqrt-d-embedding/results_explorer.html' | relative_url }}" title="Explore final loss by model width, positional encoding, initial embedding scale, and embedding learning rate" frameborder="0" scrolling="no" height="490px" width="100%"></iframe>
  <noscript>{% include figure.liquid path="assets/img/2027-04-30-sqrt-d-embedding/grid_slices.svg" class="img-fluid" alt="Six-panel chart of final loss against the embedding learning-rate multiplier for two positional encodings, three model widths, and multiple initial embedding scales." %}</noscript>
<div class="caption">Figure 5 (interactive). With sinusoidal PE, the differences in loss between the starting scales shrink as $k$ grows. Each panel plots final loss against the embedding-LR multiplier $k$, in units of $\sqrt d$, with one line for each initial scale. Hover over or tap a point for its mean loss, sample std and seed count. Stars mark the $\sqrt d$ model ($s=1$, $k=\sqrt d$), while green rings mark the lowest-loss tested cell in each panel. Each panel uses one global learning rate. The RoPE panel at $d=256$ uses 3e-3, although the $\sqrt d$ model's best tested global learning rate is 6e-3, with a loss of 4.449. Error bars show the sample standard deviation across seeds. The y-axis ranges differ between panels.</div>
</div>

With sinusoidal PE, the curves for different starting scales come closer together as $$k$$ grows. At $$d=256$$, the starting scale changes the loss by 0.30 nats at $$k=1$$ (5.191 vs 4.892), but by only 0.04 at $$k=\sqrt d$$ and 0.004 at $$k=4\sqrt d$$.

With RoPE, the starting scale has a smaller but nonzero effect, and which scale performs better depends on width. A small starting scale performs better at $$d=256$$ but worse at low $$k$$ at $$d=1024$$. We do not have a firm explanation, although the next section discusses one possibility.

The $$\sqrt d$$ model is close to the lowest-loss tested setting, but it is not always the lowest. In all six panels, another $$(s,k)$$ cell lowers the loss by 0.013–0.067 nats. Five of the six selected cells use a larger $$k$$, ranging from $$2\sqrt d$$ to $$4\sqrt d$$, and five use a different starting scale. Four change both $$s$$ and $$k$$, so the improvement cannot be attributed to $$k$$ alone. Keeping $$s=1$$ and tuning only $$k$$ lowers the loss by 0.008–0.038 nats; also changing $$s$$ adds at most 0.029. When rerun with three new seeds, the picked $$(s,k)$$ cell still wins in all 18 paired comparisons, by 0.012–0.061 nats per pair, although for sinusoidal PE at $$d=256$$ the 95% confidence interval includes zero. These comparisons hold the global learning rate fixed. For RoPE at $$d=256$$, tuning that rate removes the gap.

<details markdown="1">
<summary>Fold out: grid design, per-panel numbers and the fresh-seed check</summary>

**Grid design**

| Width | Tested $$k$$, in units of $$\sqrt d$$ | Initial scales $$s$$ | Seeds | Global lr |
|---|---|---|---:|---:|
| $$d=256$$ | 1/16, 1/4, 1, 2, 4, 8, 16 | $$1/\sqrt d$$ and 1; also 0.1 at $$k$$ = 1/16, 1/4, 1 and 4 | 3 | 3e-3 |
| $$d=512$$ | 1/4, 1, 2, 4, 8 | $$1/\sqrt d$$ and 1 | 2 | 2e-3 |
| $$d=1024$$ | 1/32, 1/4, 1, 2, 4, 8, 16 | $$1/\sqrt d$$ and 1 | 2 | 1e-3 |

**Sinusoidal PE.** The initial scale matters less as $$k$$ increases: at $$d=512$$ and $$d=1024$$, the gap between the two initial scales is 0.18 and 0.67 nats at the lowest $$k$$ tested, but at most 0.04 from $$k=\sqrt d$$ upwards.

**RoPE.** Which initial scale performs better depends on width and $$k$$: at $$d=256$$, the small scale is better at every tested $$k$$ (by 0.01–0.11 nats), while at $$d=1024$$ it is worse at low $$k$$ (by up to 0.16) and better at $$k \ge 4\sqrt d$$ (by about 0.04).

**Lowest-loss cell in each panel, and the fresh-seed check**

| Panel | Lowest-loss cell | Its loss | $$\sqrt d$$ model, same global lr | Fresh seeds: mean improvement | 95% CI excludes zero |
|---|---|---:|---:|---:|---|
| Sinusoidal PE, $$d=256$$ | $$s=0.1, k=\sqrt d$$ | 4.580 | 4.618 | 0.030 | No (−0.004 to 0.063) |
| RoPE, $$d=256$$ | $$s=1/\sqrt d, k=2\sqrt d$$ | 4.445 | 4.512 | 0.053 | Yes |
| Sinusoidal PE, $$d=512$$ | $$s=1/\sqrt d, k=2\sqrt d$$ | 4.442 | 4.455 | 0.012 | Yes |
| RoPE, $$d=512$$ | $$s=1/\sqrt d, k=4\sqrt d$$ | 4.299 | 4.352 | 0.053 | Yes |
| Sinusoidal PE, $$d=1024$$ | $$s=1, k=2\sqrt d$$ | 4.338 | 4.352 | 0.017 | Yes |
| RoPE, $$d=1024$$ | $$s=1/\sqrt d, k=4\sqrt d$$ | 4.240 | 4.287 | 0.046 | Yes |

**Global learning rate.** The picked cell still wins on fresh seeds when the grid's global learning rate is also the $$\sqrt d$$ model's best tested value, as happens for sinusoidal PE at $$d=256$$ and both encodings at $$d=1024$$. For RoPE at $$d=256$$, the $$\sqrt d$$ model's own best, 4.449 at 6e-3, nearly matches the lowest-loss grid cell, 4.445 at 3e-3. We did not tune the global learning rate at $$d=512$$.

**Fresh seeds.** We reran each picked cell and the $$\sqrt d$$ model with three fresh seeds because selecting the lowest-loss cell among 10–18 candidates favours that cell. The $$\sqrt d$$ model was rerun in its equivalent form: $$\mathcal{N}(0,1)$$ initialization, no input multiplier, and an embedding learning rate $$\sqrt d$$ times the global one. The picked cell wins in all 18 paired comparisons, by 0.012–0.061 nats, and the 95% confidence interval excludes zero in five of the six panels. The fresh runs use the same validation batches as the grid, so they remove the selection on seeds but not the selection on these validation tokens.

</details>

### The two effects have different sizes

At $$d=256$$, we now compare each configuration at its own best tested global learning rate, not at the fixed rates used above (with sinusoidal PE, where the learning-rate effect was 0.31 nats at lr 1e-3 and the starting-scale effect was 0.30 nats at lr 3e-3). The learning-rate effect keeps $$s=1$$ fixed and compares $$k=1$$ with $$k=\sqrt d$$. It improves the loss by 0.22 nats with sinusoidal PE and 0.18 nats with RoPE. The starting-scale effect keeps $$k=1$$ fixed and compares $$s=1/\sqrt d$$ with $$s=1$$. With sinusoidal PE, starting larger improves the loss by 0.36 nats, with the small tokens beginning 11× below the positional signal. With RoPE, starting smaller is actually 0.03 nats better, so there is no measured cost from the small start in that comparison. So with sinusoidal PE, the starting-scale effect is the larger one in this comparison; the learning-rate effect is the more consistent one at this width, because it lowers the loss with both encodings. Figure 5 shows that the two effects interact: with sinusoidal PE, small embeddings hurt most when they also learn slowly. Because of this interaction, the size of each effect depends on the order in which they are compared: at $$k=\sqrt d$$, the starting scale changes the loss by only 0.04 nats. At $$d=1024$$, the starting-scale effect at $$k=1$$ is positive with RoPE as well (see the width test below).

## How robust the embedding learning-rate effect is

The experiments so far show that the most consistent effect of $$\sqrt d$$ is the larger embedding learning rate. We now test how robust this result is by estimating the best value of $$k$$, tuning the global learning rate, repeating the comparison with tied embeddings, and increasing both model width and training duration.

### √d is near a broad optimum

<div class="l-page">
{% include figure.liquid path="assets/img/2027-04-30-sqrt-d-embedding/best_multiplier.svg" class="img-fluid" alt="Two-panel chart of the fitted best embedding learning-rate multiplier, measured in units of square root of width, across three model widths for sinusoidal encoding and RoPE." %}
<div class="caption">Figure 6. At every width, the fitted best embedding-LR multiplier $k$ is a few times $\sqrt d$. Dots show the vertex of a parabola in $\log k$ fitted through the lowest-loss grid point and its two neighbours; with three points the fit is exact, so the vertex is a rough estimate. Bars show the range where that parabola remains within 0.02 nats of its minimum, clipped to the three grid points used in the fit; they are not confidence intervals. The grey reference lines all pass through $2\sqrt d$ at $d=256$: the horizontal line represents $k\propto\sqrt d$ (Hayou & Liu), the falling line represents constant $k$, and the rising line represents a constant absolute embedding learning rate (μP-style), given global learning rates of 3e-3, 2e-3 and 1e-3. Runs use 3 seeds at $d=256$ and 2 seeds at $d=512$ and $d=1024$.</div>
</div>

The lowest-loss points lie inside the tested range rather than at its edges. At each width's grid learning rate, a parabola fitted in $$\log k$$ places the fitted best embedding-LR multiplier $$k$$ between $$1.3\sqrt d$$ and $$4.3\sqrt d$$ in all 12 cases (2 encodings × 2 initial scales × 3 widths). Because $$k$$ is relative to the global learning rate, these values can shift if that rate is tuned. The minima are broad: the fitted loss often remains within 0.02 nats of its minimum when $$k$$ changes by a factor of 2.5–4.

These data do not determine how the best $$k$$ should scale with width. Because the global learning rate falls with width, the horizontal and rising reference lines in Figure 6 stay within a factor of 1.5 of each other, less than one grid step.

<details markdown="1">
<summary>Fold out: how the best k might scale with width</summary>

Because our global learning rate falls as width increases, the results are consistent both with Hayou & Liu's $$\sqrt d$$ scaling for large vocabularies <d-cite key="hayou2025optimal"></d-cite> and with μP's width-independent embedding learning rate under Adam <d-cite key="yang2022tensor"></d-cite>. The fitted absolute embedding learning rates span 0.055–0.144 with no consistent trend across width, while the fitted width exponent of the best $$k$$ ranges from 0.15 to 0.86.

</details>

### Tuning the global learning rate does not replace a larger k

Could a higher global learning rate remove the need for $$\sqrt d$$? We swept the global learning rate for the untied $$d=256$$ models, up to 1e-2 for both encodings and up to 3e-2 for sinusoidal PE, and compared each configuration at its own best tested global learning rate. For sinusoidal PE, this reduces the improvement of the $$\sqrt d$$ model over $$s=1, k=1$$ from 0.31 nats at a fixed lr of 1e-3 to 0.22 nats. With RoPE, the remaining improvement is 0.18 nats. These are the best-rate numbers given earlier. The improvement becomes smaller, but it does not disappear.

<div class="l-page">
{% include figure.liquid path="assets/img/2027-04-30-sqrt-d-embedding/lr_sweep.svg" class="img-fluid" alt="Two-panel learning-rate sweep comparing final loss for three embedding configurations with sinusoidal positional encoding and RoPE." %}
<div class="caption">Figure 7. The $\sqrt d$ model has the lowest loss at every tested global learning rate up to 1e-2. Final loss is plotted against the global learning rate for untied models with $d=256$, reported as mean ± sample standard deviation over 3 seeds. Rings mark each configuration at its own best global learning rate, and the legend gives the corresponding loss.</div>
</div>

<details markdown="1">
<summary>Fold out: each configuration at its best global learning rate, and higher learning rates</summary>

| Untied, $$d=256$$: final loss at each configuration's best global lr (in brackets) | Sinusoidal PE | RoPE |
|---|---:|---:|
| $$\sqrt d$$ model ($$s=1, k=\sqrt d$$) | **4.618** (3e-3) | **4.449** (6e-3) |
| $$s=1, k=1$$ | 4.836 (1e-2) | 4.633 (6e-3) |
| $$s=1/\sqrt d, k=1$$ | 5.191 (3e-3) | 4.602 (3e-3) |
| Improvement of $$\sqrt d$$ over $$s=1, k=1$$ | 0.22 | 0.18 |
| Improvement of $$\sqrt d$$ over $$s=1/\sqrt d, k=1$$ | 0.57 | 0.15 |

With sinusoidal PE, $$s=1, k=1$$ gets worse again above 1e-2, reaching 4.887 at 2e-2 and 4.960 at 3e-2. The $$s=1/\sqrt d, k=1$$ model is already much worse (5.91 at 1e-2, where the $$\sqrt d$$ model is at 4.72). Above 1e-2, the $$\sqrt d$$ model gets worse faster than $$s=1, k=1$$ because its embedding learning rate is already 16× the global learning rate, so the two curves cross between 1e-2 and 2e-2. RoPE was swept only up to 1e-2, so we cannot tell whether its curves also cross.

</details>

A higher global learning rate makes every layer learn faster. The $$\sqrt d$$ multiplier does something more specific: it raises the embedding table's learning rate relative to the other layers. μP-style parameterizations make this kind of per-layer learning-rate choice explicit <d-cite key="yang2022tensor,everett2024scaling,kalra2026quantifying"></d-cite>.

### The learning-rate effect also appears in tied models

In a tied model, the embedding table also serves as the output layer, so changing the table's starting scale also changes the output logits, and the earlier starting-scale comparisons cannot be applied directly. We therefore compared two parameterizations that compute exactly the same function at initialization. The model without the multiplier uses a $$\mathcal{N}(0,1)$$ table, no input multiplier, and logits scaled by $$1/\sqrt d$$. Compared with the tied $$\sqrt d$$ model, its table has an effective learning rate that is $$\sqrt d$$ times smaller, or 16× smaller at $$d=256$$.

Although both models start from the same function, the model without the multiplier is 0.66–0.80 nats worse at lr 1e-3 and 3e-3. Because the starting function is held fixed, these results point to the table's effective learning rate. We then tested this directly: giving the model without the multiplier a 16× larger table learning rate, with the same starting function, recovers the whole gap, and ends 0.010–0.015 nats below the $$\sqrt d$$ model with both encodings and both learning rates. Under Adam this is the expected result, because the two models then differ only through gradient clipping and Adam's ε.

However, the table serves as both the input and output layer, so this test cannot tell whether the faster learning rate helps the input role, the output role, or both. With RoPE, removing only the input multiplier from the small table (Figure 1) costs 0.07–0.11 nats, far less than the 0.67–0.77 of the tied test with RoPE, which suggests that the output role accounts for much of this gap; we did not test this directly.

<details markdown="1">
<summary>Fold out: exact losses of the tied test</summary>

At lr 1e-3, the losses are 5.789 vs 4.993 with sinusoidal PE and 5.617 vs 4.849 with RoPE. At lr 3e-3, they are 5.329 vs 4.667 and 5.135 vs 4.468. In each pair, the first number is for the model without the multiplier, and each number is a mean over 3 seeds. Gradient clipping is rare in both models (0.7–2.7% of logged steps), so it does not explain the gap.

With the 16× table learning rate, the model without the multiplier reaches 4.982 with sinusoidal PE and 4.839 with RoPE at lr 1e-3, and 4.653 and 4.453 at lr 3e-3 (3 seeds each). The paired 95% CI of the difference from the $$\sqrt d$$ model excludes zero in three of the four comparisons. These 12 runs used a second machine with the same GPU type. Repeating one earlier run there (no multiplier, sinusoidal PE, lr 1e-3, seed 0) gave a final loss of 5.7878, against 5.7879 originally.

</details>

### The effect persists with more width and longer training

We tested greater width and longer training. For width, we repeated the three untied Figure 7 configurations with both encodings at $$d=1024$$ (six configurations, 153M parameters, 2 seeds). For duration, we compared the $$\sqrt d$$ and $$s=1, k=1$$ models with both encodings at $$d=256$$ for 8,000 steps (66M tokens, 2 seeds), at a fixed lr of 3e-3, with extra long runs at 6e-3 and 1e-2 in the fold-out below.

<div class="l-page">
{% include figure.liquid path="assets/img/2027-04-30-sqrt-d-embedding/scale_check.svg" class="img-fluid" alt="Three-panel comparison of the embedding-learning-rate effect and starting-scale effect across model widths and training durations for sinusoidal positional encoding and RoPE." %}
<div class="caption">Figure 8. The embedding-LR effect remains positive but becomes smaller with greater width and longer training. (a) The embedding-LR effect at $d=256$ (light) and $d=1024$ (dark), with each configuration at its best tested global learning rate. (b) The starting-scale effect under the same conditions. (c) The embedding-LR effect after 2,000 (light) and 8,000 (dark) steps, at a fixed lr of 3e-3. Positive values favour the $\sqrt d$ model in (a, c) and the larger initial scale in (b).</div>
</div>

<details markdown="1">
<summary>Fold out: exact losses at d=1024</summary>

| Untied, $$d=1024$$: final loss at lr 1e-3 (the best of 3e-4, 1e-3 and 3e-3 for every configuration) | Sinusoidal PE | RoPE |
|---|---:|---:|
| $$\sqrt d$$ model ($$s=1, k=\sqrt d$$) | **4.352** | **4.287** |
| $$s=1, k=1$$ | 4.554 | 4.381 |
| $$s=1/\sqrt d, k=1$$ | 5.226 | 4.538 |

At lr 3e-4 and 3e-3, the losses are 4.710 and 4.544 for the $$\sqrt d$$ model, 4.923 and 4.666 for $$s=1, k=1$$, and 5.410 and 5.985 for $$s=1/\sqrt d, k=1$$ with sinusoidal PE; with RoPE they are 4.616 and 4.468, 4.758 and 4.543, and 4.741 and 5.309.

</details>

At four times the width, the $$\sqrt d$$ model remains best among the three tested configurations with both encodings. The embedding-LR effect is 0.20 nats with sinusoidal PE (0.22 at $$d=256$$) and 0.09 with RoPE (0.18). With sinusoidal PE, the starting-scale effect grows from 0.36 nats at $$d=256$$ to 0.67 at $$d=1024$$, as the small token embeddings begin about 23× below the positional signal instead of 11×.

Longer training reduces but does not remove the embedding-LR effect. At a fixed lr of 3e-3, it falls from 0.27 to 0.18 nats with sinusoidal PE and from 0.20 to 0.17 with RoPE between 2,000 and 8,000 steps.

<details markdown="1">
<summary>Fold out: RoPE at greater width and long runs at their best global learning rate</summary>

With RoPE, the starting-scale effect is 0.16 nats at $$d=1024$$, compared with −0.03 at $$d=256$$ (both at $$k=1$$; in the grid, the small start is better at $$k \ge 4\sqrt d$$), although RoPE adds no position vector to the input. This covers one width-and-encoding setting, with 2 seeds per configuration, so we treat it only as an observation. One possibility is that very small input embeddings are overwhelmed by residual-stream sublayer outputs, as Liu et al. observe in large models with N-gram embedding tables <d-cite key="liu2026scaling"></d-cite>. Takase et al. also recommend embeddings with a standard deviation near 1 for gradient-norm stability <d-cite key="takase2023spike"></d-cite>.

At each model's best tested global learning rate, the long-run embedding-LR effect also shrinks. With sinusoidal PE, it falls from 0.22 to 0.18 nats (4.326 for $$s=1, k=1$$ vs 4.146 for the $$\sqrt d$$ model, both at 3e-3; $$s=1, k=1$$ does worse at 1e-2 (4.360), and the $$\sqrt d$$ model was run only at 3e-3). With RoPE, it falls from 0.18 to 0.15 nats (4.178 vs 4.030, respectively, both at 6e-3).

</details>

## What to do in practice

These suggestions come from small, embedding-heavy models trained on 16M tokens, so treat them as starting points to tune.

- **Treat the embedding multiplier as a learning-rate setting as well as a scale setting.** In our runs, tuning the global learning rate did not replace it.
- **Use the multiplier with its initialization.** With PyTorch's $$\mathcal{N}(0,1)$$ default at $$d=512$$, $$\sqrt d$$ makes tokens 32× larger than the positional encoding and raises their effective learning rate by $$\sqrt d$$.
- **Untied models:** consider a modest initial scale, and search embedding learning rates around $$1.3\sqrt d$$–$$4.3\sqrt d$$ times the other layers' rate (the range our fits suggest at our grids' global learning rates, not a general rule). With decoupled weight decay that is multiplied by the learning rate (as in PyTorch's AdamW), divide the embeddings' decay by $$k$$ to keep this equivalent to an input multiplier $$m=k$$ on a table that starts at $$s/k$$. We did not test this, because all our runs use no weight decay.
- **Tied models:** consider keeping $$\sqrt d$$. Removing it while keeping the same starting function cost 0.66–0.80 nats in our runs. In that form, a $$\sqrt d$$ times larger table learning rate restored the $$\sqrt d$$ model's loss in our runs.
- **Additive positional encodings require extra care.** Without a large enough embedding learning rate, small token embeddings can be overwhelmed by the positional signal.

## Where the evidence stops

These runs show what happened in our setting, not what every large model will do.

- **Embedding-heavy models.** Only 3.15M of 29M parameters in our untied $$d=256$$ models are outside the embedding tables, so the embedding learning rate may matter less in large LLMs. Reducing the vocabulary to 8,192 tokens lowered the embedding share from 89% to 57% but barely changed the effect: 0.28 nats with sinusoidal PE (0.27 with the 50k vocabulary) and 0.18 with RoPE (0.20). The smaller-vocabulary runs use a byte-level BPE trained on the training split, lr 3e-3 and 3 seeds. These losses are per token, and the two tokenizers split the text differently, so the two effects are not in exactly the same units.
- **Short training.** We train on 16M tokens, far from compute-optimal, and the embedding-LR effect shrinks with 4× more tokens; we do not know whether it vanishes after much longer training. Stollenwerk & Stollenwerk <d-cite key="stollenwerk2025coupled"></d-cite> train a tied 125M model on 20B tokens; with their Scaled Coupled Adam optimizer, changing the embeddings' effective step from 0.18× to 5.7× gives final losses of 2.97–2.99, and the authors conclude that, within this range, the same learning rate as the other weights is best. Their largest factor is far below $$\sqrt d\approx28$$ at width 768, so this does not test our range, but it shows that the embedding learning rate can matter little after long training.
- **Three widths and a coarse learning-rate sweep.** This cannot determine a width-scaling exponent; each best learning rate is known only within a factor of 1.5–3.3.
- **One optimizer, one dataset and pre-LN.** The equivalence is specific to Adam-style optimizers. All our runs use AdamW on WikiText-103, and all except one post-LN check (sinusoidal PE, $$d=256$$, lr 1e-3) use pre-LN. We test sinusoidal PE and RoPE, not learned positional embeddings.
- **No weight decay and only 4 layers.** All runs use no weight decay, unlike many modern pretraining recipes, and every model has 4 layers at every width.
- **Gradient clipping.** Clipping was frequent in several small-start models. Four of them were rerun without clipping: the loss changed by at most 0.06 nats, and the most-clipped rerun got worse without clipping, so in these four settings clipping does not explain the high loss. The other heavily clipped settings were not rerun.

<details markdown="1">
<summary>Fold out: gradient-clipping numbers</summary>

The four reruns without clipping, each compared with the same seeds (2) with clipping: sinusoidal PE at $$d=256$$, lr 3e-3 (5.183 vs 5.186); RoPE at $$d=256$$, lr 3e-3 (4.603 vs 4.605); sinusoidal PE at $$d=1024$$, lr 1e-3 (5.281 vs 5.226); and RoPE at $$d=1024$$, lr 1e-3 (4.529 vs 4.538). With clipping, these four runs clip on 10%, 2%, 71% and 5% of logged steps. In the 2,000-step runs, the small-start sinusoidal models ($$s=1/\sqrt d, k=1$$) clip on up to 95% of logged steps, against 1–7% for $$s=1$$ models up to lr 1e-2 (25–53% at 2e-2 and 3e-2); small-start RoPE models clip on 1–5% except at $$d=1024$$, lr 3e-3 (80%). The settings not rerun include the sinusoidal $$s=1/\sqrt d, k=1$$ models at $$d=1024$$ with lr 3e-4 or 3e-3 (95% and 47%), and RoPE at $$d=1024$$, lr 3e-3.

</details>

## How this fits with earlier work

**Embedding scaling.** Shazeer & Stern <d-cite key="shazeer2018adafactor"></d-cite> explain $$\sqrt d$$ as allowing one absolute step size to suit both embeddings and other weights; their translation results rank the three schemes as our sinusoidal runs do. Csordás et al. <d-cite key="csordas2021devil"></d-cite> show that scaling tokens up or positions down strongly affects systematic generalization.

**Weight tying.** Press & Wolf <d-cite key="press2017using"></d-cite> and Inan et al. <d-cite key="inan2017tying"></d-cite> independently proposed and analysed sharing one table between input and output embeddings.

**Per-layer learning rates and width scaling.** μP <d-cite key="yang2022tensor"></d-cite>, u-μP <d-cite key="blake2024umup"></d-cite> and Everett et al. <d-cite key="everett2024scaling"></d-cite> prescribe per-layer initialization, multipliers and learning rates and describe the multiplier/learning-rate equivalence used here. Chickering <d-cite key="chickering2025spectral"></d-cite> explains that, under Adam, standard parameterization slows embeddings relative to hidden layers. Hayou & Liu <d-cite key="hayou2025optimal"></d-cite> derive an embedding learning rate about $$\sqrt d$$ times the hidden-layer rate for large vocabularies (SignSGD, a linear embedding-projection model, equal initial scales for the embedding and the projection). Kalra & Barkeshli <d-cite key="kalra2026quantifying"></d-cite> find that μP's advantage under AdamW comes mostly from the embedding learning rate.

**What is new here.** The symmetry, these prescriptions and the step-size view of $$\sqrt d$$, first stated by Shazeer & Stern, are not ours. Our controlled runs show that matching scales at initialization does not fully explain why $$\sqrt d$$ helps, reveal the interaction between initial scale and embedding learning rate, and compare the classic rule with derived width-scaling and μP prescriptions.

**Stability.** Takase et al. <d-cite key="takase2023spike"></d-cite> argue that embeddings with standard deviation near 1, together with small sub-layer initialization, prevent loss spikes. Liu et al. <d-cite key="liu2026scaling"></d-cite> report the first attention output "drowning out" the embedding in large models with N-gram embedding tables. The small-start effect we see with sinusoidal PE is the version caused by an additive positional signal.

## The takeaway

$$\sqrt d$$ is not only a scale correction. Under Adam, it is also an embedding learning-rate multiplier.

The usual explanation is partly right: $$\sqrt d$$ brings token and sinusoidal positional signals to similar scales only with the small $$1/\sqrt d$$ initialization of the original code, and the initial scale ratio alone does not predict the final loss. The multiplier makes embeddings start larger and learn faster. The learning-rate effect is the more consistent one and also appears in tied models; once the embedding learning rate is large, the starting scale matters little. With additive positional encodings, a small start hurts when the embedding learning rate is low. The fitted best $$k$$ stays within a few times $$\sqrt d$$, but our data cannot tell whether it scales as $$\sqrt d$$ or whether the absolute embedding learning rate is width-independent.
