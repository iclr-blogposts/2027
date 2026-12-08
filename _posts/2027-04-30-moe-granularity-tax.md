---
layout: distill
title: The Granularity Tax - Fine-Grained Experts Cost the Same FLOPs but Not the Same GPU-Hours
description: Mixture-of-experts models keep getting more and smaller experts because, at a fixed FLOP budget, finer experts reach lower loss. We measure what that choice costs on H100 GPUs. Splitting the experts of real checkpoints leaves the model unchanged but slows training by up to 1.6x, and once measured time replaces FLOPs in a published scaling law, the best number of experts becomes two to four times smaller.
date: 2027-04-30
future: true
htmlwidgets: true

# anonymize when submitting
authors:
  - name: Anonymous

# must be the exact same name as your blogpost
bibliography: 2027-04-30-moe-granularity-tax.bib

toc:
  - name: Introduction
  - name: Background
    subsections:
      - name: What granularity means
      - name: What the granularity studies measured
  - name: Splitting an expert without changing the model
  - name: Same model, slower training
  - name: Where the time goes
    subsections:
      - name: Thin matrices are inefficient
      - name: Every copy has to be moved
      - name: Wider models tolerate more splits
  - name: FLOP-optimal versus time-optimal granularity
  - name: Traffic between GPUs
  - name: Takeaways
  - name: Limitations
---

## Introduction

Mixture-of-experts (MoE) layers <d-cite key="shazeer2017outrageously"></d-cite> replace the feed-forward block of a transformer with many smaller feed-forward networks, called experts, and a router that sends each token to a few of them. Only the selected experts run, so a model can hold many more parameters than it uses for any single token.

Recent MoE models have moved steadily towards _more and smaller_ experts. Switch Transformer <d-cite key="fedus2022switch"></d-cite> routed each token to one large expert. OLMoE <d-cite key="muennighoff2025olmoe"></d-cite> routes it to 8 of 64 experts of width 1024, Qwen3-30B-A3B <d-cite key="yang2025qwen3"></d-cite> to 8 of 128 experts of width 768, and DeepSeek-V3 <d-cite key="deepseekv3"></d-cite> to 8 of 256 experts of width 2048 in a model of width 7168. The evidence behind this trend comes from _granularity_ ablations. They cut each expert into smaller pieces, route each token to proportionally more of them, and observe that the loss goes down while parameters and FLOPs stay the same <d-cite key="dai2024deepseekmoe"></d-cite><d-cite key="muennighoff2025olmoe"></d-cite>. The fine-grained MoE scaling law of Krajewski et al. <d-cite key="krajewski2024scaling"></d-cite> turns this into a prescription: the larger the compute budget, the finer the experts should be.

These comparisons hold FLOPs fixed, but a FLOP is not a second. Smaller experts mean smaller matrix multiplications, which GPUs run less efficiently, and more experts per token mean more copies of every token to route, move and combine. None of this shows up in a FLOP count. In this post we measure that cost, which we call the _granularity tax_, and ask how it changes the conclusions of the granularity studies:

1. We cut the experts of real public checkpoints (OLMoE-1B-7B, Qwen3-30B-A3B and Qwen2-57B-A14B) into exact pieces. The model computes the same function, with the same parameters and FLOPs, yet training slows down: splitting OLMoE's experts 4 ways, which is what the scaling law prescribes for its budget, cuts training throughput by 18% and raises activation memory by 75%.
2. We break the cost down. Two effects grow as experts get thinner: the expert matrix multiplications fall off the hardware's efficient regime, and the work of copying tokens to and from experts grows relative to the useful compute.
3. We keep the published loss law and replace its FLOP budget with measured H100 time. For six of the seven model sizes in the scaling-law paper's compute-optimal table, the best granularity becomes two to four times smaller, and using the FLOP-optimal granularity costs 2–17% more GPU-hours to reach the same loss, or up to 74% when expert-parallel communication is naive.

Fine-grained experts are not a mistake: across almost every setting we measured, some splitting still pays for itself. The point is that the optimum depends on the hardware and the implementation, and FLOP-matched comparisons alone cannot find it.

## Background

### What granularity means

An MoE layer has $$E$$ experts. Each is a small feed-forward network of hidden width $$F$$; in modern models it is a SwiGLU block with three matrices (gate, up and down). A router scores every expert for every token and keeps the top $$k$$; the token's output is the router-weighted sum of those $$k$$ experts' outputs.

Granularity $$G$$ cuts every expert into $$G$$ experts of width $$F/G$$ and routes each token to $$kG$$ of them. As the example below shows, this keeps three quantities fixed:

- **Total parameters:** $$E \cdot F$$ hidden units become $$EG \cdot F/G$$.
- **Active parameters per token:** $$k \cdot F$$ hidden units become $$kG \cdot F/G$$.
- **Expert FLOPs per token:** proportional to the active hidden units, so unchanged.

What changes is the routing freedom. With more, smaller experts, a token can combine many more distinct pieces of knowledge. That is where the quality gain comes from.

| Layout (model width 2048) | Experts | Experts per token | Expert width | Active expert width per token |
|---|---|---|---|---|
| $$G = 1$$ | 8 | 1 | 8192 | 8192 |
| $$G = 4$$ | 32 | 4 | 2048 | 8192 |
| $$G = 8$$ (OLMoE) | 64 | 8 | 1024 | 8192 |
| $$G = 32$$ | 256 | 32 | 256 | 8192 |

### What the granularity studies measured

Three influential studies compare these layouts at matched parameters and FLOPs.

| Paper | Layouts compared | Held equal | Finding |
|---|---|---|---|
| DeepSeekMoE <d-cite key="dai2024deepseekmoe"></d-cite> | each expert split into 2 and 4 pieces (16, 32, 64 experts) | parameters and computational cost | finer segmentation gives "a continuous enhancement in overall model performance" |
| OLMoE <d-cite key="muennighoff2025olmoe"></d-cite> | 8 experts top-1, 32 top-4, 64 top-8 | total and active parameters | about 10% better downstream scores from 8 to 32 experts, 1–2% more from 32 to 64 |
| Fine-grained MoE scaling laws <d-cite key="krajewski2024scaling"></d-cite> | $$G$$ from 1 to 16 on 129M–3.7B parameter models | FLOPs | compute-optimal $$G$$ grows with budget, from 8 to 64 |

None of these studies reports training speed for its granularity sweep. The authors are aware of the gap. Krajewski et al. note that "the exact estimation of the training cost of MoE models is dependent on the training setup, hardware, and implementation" and show a wall-clock experiment on A100 GPUs in which $$G = 8$$ beats $$G = 16$$ "as for G = 16 the routing cost dominates gains from granularity" <d-cite key="krajewski2024scaling"></d-cite>. Their model of this cost is still a FLOP count: a router term of 14 FLOPs per router parameter. OLMoE reports a related gap at the level of the whole model. Its MoE reaches the dense baseline's quality with about 3x fewer FLOPs, but trains at 23,600 tokens per second per GPU against 37,500 for the dense model, so it is only about 2x faster in time <d-cite key="muennighoff2025olmoe"></d-cite>.

We measure this cost directly and feed it back into the scaling law.

## Splitting an expert without changing the model

Any expert can be split without changing what it computes. A SwiGLU expert with gate rows $$g_j$$, up rows $$u_j$$ and down columns $$v_j$$ computes

$$
\mathrm{expert}(x) = \sum_{j=1}^{F} \mathrm{SiLU}(g_j \cdot x)\,(u_j \cdot x)\, v_j .
$$

Each hidden unit $$j$$ contributes independently. Partition the $$F$$ hidden units into $$G$$ groups of $$F/G$$, and each group is a valid expert of width $$F/G$$. If all $$G$$ pieces of a parent are always selected together, with the parent's router weight, the layer's output is exactly the original output. It is computed with $$G$$ times more, $$G$$ times thinner, matrix multiplications.

This gives a clean experiment. We take public checkpoints, split every expert $$G = 1, 2, 4, 8, 16$$ ways, and measure what changes. Weights, routing decisions and FLOPs are identical, so any change in speed or memory is a pure systems cost. Split pieces are also exactly the layout that a fine-grained router at granularity $$G$$ would see if it chose to keep pieces together. Its real routing decisions are more spread out, which we show below changes little on a single GPU.

**Implementation.** We implement the MoE layer the way open-source training frameworks do: the router picks experts, the token copies are sorted by expert and gathered into one buffer, a grouped matrix multiplication runs every expert's gate and up projections at once, the SwiGLU activation is applied, a second grouped matrix multiplication runs the down projections, and the results are weighted and summed back into token order. We use PyTorch's grouped matrix multiplication (`torch._grouped_mm`) in bf16 on NVIDIA H100 SXM GPUs. We measured 792 TFLOP/s for a large bf16 matrix multiplication on our GPUs (989 TFLOP/s nominal), 2.2 TB/s for a device memory copy, and about 290 GB/s per GPU for all-to-all communication across 8 GPUs over NVLink.

| Model | Routed experts per layer | Experts per token | Expert width | Model width |
|---|---|---|---|---|
| OLMoE-1B-7B <d-cite key="muennighoff2025olmoe"></d-cite> | 64 | 8 | 1024 | 2048 |
| Qwen3-30B-A3B-Base <d-cite key="yang2025qwen3"></d-cite> | 128 | 8 | 768 | 2048 |
| Qwen2-57B-A14B <d-cite key="yang2024qwen2"></d-cite> | 64 (+1 shared expert of width 20480) | 8 | 2560 | 3584 |

## Same model, slower training

We split all 16 MoE layers of OLMoE-1B-7B and run a full training step, forward and backward, on 2 sequences of 2048 tokens on one H100.

| OLMoE-1B-7B, every expert split $$G$$ ways | Experts / per token / width | WikiText perplexity | Code perplexity | Tokens/s | Slowdown | Extra memory (GB) |
|---|---|---|---|---|---|---|
| original Hugging Face implementation | 64 / 8 / 1024 | 7.638 | 2.866 | – | – | – |
| $$G = 1$$ (grouped implementation) | 64 / 8 / 1024 | 7.640 | 2.866 | 30,715 | 1.00x | 17.1 |
| $$G = 2$$ | 128 / 16 / 512 | 7.640 | 2.867 | 28,674 | 1.07x | 21.4 |
| $$G = 4$$ | 256 / 32 / 256 | 7.641 | 2.866 | 25,157 | 1.22x | 30.0 |
| $$G = 8$$ | 512 / 64 / 128 | 7.645 | 2.866 | 19,642 | 1.56x | 47.2 |
| $$G = 16$$ | 1024 / 128 / 64 | 7.643 | 2.867 | out of memory | – | – |

<div class="caption">
Perplexity on 8 sequences of 2048 tokens each. "Extra memory" is the peak memory of one training step beyond the model weights. Differences in perplexity are bf16 rounding from a different order of summation.
</div>

Perplexity does not move beyond rounding, as expected, but the training step gets steadily slower and hungrier for memory. $$G = 4$$ gives 256 experts, the number the fine-grained scaling law predicts for OLMoE's compute budget; the OLMoE authors point this out and keep 64, citing diminishing returns and a training run far longer than compute-optimal <d-cite key="muennighoff2025olmoe"></d-cite>. At $$G = 4$$ the identical model trains 18% slower. At $$G = 16$$ the training step no longer fits on a 96 GB H100 at only 4096 tokens.

The same pattern holds for single layers of larger models, run on 8192 tokens of C4 with each model's own routing:

| One MoE layer, real routing, forward + backward (ms) | As shipped | $$G = 2$$ | $$G = 4$$ | $$G = 8$$ | $$G = 16$$ | Hugging Face expert loop |
|---|---|---|---|---|---|---|
| OLMoE, layer 8 (width 1024) | 7.2 | 8.3 (1.15x) | 10.7 (1.48x) | 17.3 (2.40x) | 49.3 (6.83x) | 44.3 |
| Qwen3-30B-A3B, layer 24 (width 768) | 6.7 | 8.0 (1.20x) | 10.7 (1.59x) | 29.4 (4.39x) | 68.8 (10.30x) | 87.0 |
| Qwen2-57B-A14B, layer 14 (width 2560) | 35.7 | 37.4 (1.05x) | 41.1 (1.15x) | 49.8 (1.40x) | 110.4 (3.09x) | 75.9 |

<div class="caption">
Times include the router. The Qwen2-57B times also include its shared expert, which does not depend on the split. The output of every split layer matches the original layer to within bf16 rounding (relative difference at most 1.4%).
</div>

Two things stand out. First, the slowdown depends on how thin the experts already are. Qwen3's experts start at width 768, so two splits already bring them to width 192 and cost 1.59x. Qwen2-57B's experts start at width 2560 and absorb the same two splits for 1.15x. Second, the simple loop over experts used in reference implementations is 2–13x slower than the grouped implementation even at the shipped granularity, and its cost grows with the number of experts. Research code built on such loops pays an even larger tax than what we report.

## Where the time goes

To see what grows, we time each stage of one MoE layer in isolation at a fixed number of parameters and FLOPs. We start from 8 experts of width $$4d$$ with top-1 routing, where $$d$$ is the model width, and split them up to 128 ways (1024 experts of width $$d/32$$, top-128). The router assigns tokens evenly. Independent fine-grained routing and exact splits give the same picture to within 15%.

{% include figure.liquid path="assets/img/2027-04-30-moe-granularity-tax/mfu_vs_width.png" class="img-fluid" %}

<div class="caption">
Left: model FLOPs utilization (MFU) of one MoE layer, forward and backward, as a share of the measured 792 TFLOP/s bf16 peak. Right: the same layer's time relative to the unsplit layer. Every point has the same parameters and FLOPs; only the expert width changes. Lines are model widths and tokens per GPU.
</div>

| One MoE layer, model width 2048, 16,384 tokens, $$G$$ | Experts / per token / width | Forward + backward (ms) | Slowdown | MFU | Saved activations (GB) |
|---|---|---|---|---|---|
| 1 | 8 / 1 / 8192 | 11.2 | 1.00x | 56% | 1.4 |
| 2 | 16 / 2 / 4096 | 11.5 | 1.03x | 54% | 1.6 |
| 4 | 32 / 4 / 2048 | 12.4 | 1.11x | 51% | 2.0 |
| 8 | 64 / 8 / 1024 | 13.2 | 1.18x | 48% | 2.6 |
| 16 | 128 / 16 / 512 | 15.0 | 1.34x | 42% | 3.6 |
| 32 | 256 / 32 / 256 | 20.3 | 1.81x | 31% | 5.8 |
| 64 | 512 / 64 / 128 | 34.5 | 3.08x | 18% | 10.1 |
| 128 | 1024 / 128 / 64 | 97.7 | 8.73x | 7% | 27.3 |

{% include figure.liquid path="assets/img/2027-04-30-moe-granularity-tax/breakdown_d2048.png" class="img-fluid" %}

<div class="caption">
Where the time of one MoE layer goes (model width 2048, 16,384 tokens, forward + backward). The dashed line is the time the expert matrix multiplications would take at the measured peak; it is the same for every layout.
</div>

Two costs grow as the experts get thinner.

| Expert width (model width 2048) | 8192 | 4096 | 2048 | 1024 | 512 | 256 | 128 | 64 |
|---|---|---|---|---|---|---|---|---|
| Expert matrix multiplication time ÷ time at peak | 1.23x | 1.21x | 1.27x | 1.33x | 1.38x | 1.69x | 3.06x | 17.3x |
| Token copying time ÷ ideal matrix multiplication time | 12% | 20% | 33% | 42% | 61% | 99% | 176% | 333% |

<div class="caption">
Even routing, largest token count measured at each width (16K–32K tokens). Token copying is the gather into expert order, the router weighting and the weighted sum back into token order, forward and backward.
</div>

### Thin matrices are inefficient

Each expert's matrix multiplication reads the tokens routed to it, its weights, and writes its output. When an expert becomes $$G$$ times thinner, its FLOPs shrink by $$G$$. Its input does not shrink: every token routed to it still brings all $$d$$ of its features. The ratio of FLOPs to bytes, the arithmetic intensity, falls. An H100 needs about 295 FLOPs per byte of memory traffic to stay compute-bound <d-cite key="williams2009roofline"></d-cite>.

Take model width 2048 and about 1000 tokens per expert. The gate and up projection does roughly 500 FLOPs per byte at width 1024, which is comfortably compute-bound. At width 128 it does about 185, and the down projection, whose reduction dimension is the expert width, about 110; both are memory-bound. The grouped matrix multiplications stay within 1.2–1.4x of peak down to width 512, slow to 1.7x at 256, and to 3x and beyond below that.

### Every copy has to be moved

Routing a token to $$kG$$ experts makes $$kG$$ copies of its $$d$$ features. Each copy is gathered into expert order, weighted, and summed back, in both the forward and the backward pass. The bytes moved per copy are proportional to $$d$$ and do not depend on the expert width. The useful FLOPs per copy are proportional to $$d \cdot F/G$$. Relative to the useful compute, the copying cost therefore grows in proportion to $$G$$, roughly as the GPU's FLOPs per byte divided by the expert width. At width 8192 copying costs 12% of the ideal matrix multiplication time; at width 256 it costs as much as the matrix multiplications themselves.

The copies also have to be stored for the backward pass. Saved activations grow with the number of copies, from 1.4 GB to 10.1 GB per layer at 16K tokens between width 8192 and width 128. That is why OLMoE at $$G = 16$$ runs out of memory.

### Wider models tolerate more splits

What matters is the expert width, not the number of experts. At a split of 32, the layer is 1.81x slower at model width 2048 (experts of width 256), 1.38x at width 4096 (512), and 1.22x at width 7168 (896).

{% include figure.liquid path="assets/img/2027-04-30-moe-granularity-tax/breakdown_d7168.png" class="img-fluid" %}

<div class="caption">
The same breakdown at model width 7168 (16,384 tokens). The expert matrix multiplications dominate up to 32 splits, and the slowdown at a given split is much smaller than at width 2048.
</div>

## FLOP-optimal versus time-optimal granularity

The tax only matters if it changes the answer. We take the fine-grained MoE scaling law of Krajewski et al. <d-cite key="krajewski2024scaling"></d-cite> as given and change only how the budget is measured. Their law predicts the loss of a model with $$N$$ total parameters trained on $$D$$ tokens at granularity $$G$$:

$$
L(N, D, G) = c + \left(\frac{g}{G^{\gamma}} + a\right)\frac{1}{N^{\alpha}} + \frac{b}{D^{\beta}},
$$

with $$a = 18.1$$, $$\alpha = 0.115$$, $$b = 30.8$$, $$\beta = 0.147$$, $$g = 2.1$$, $$\gamma = 0.58$$ and $$c = 0.47$$. Their FLOP model charges $$6 \cdot 12 d^2$$ FLOPs per token per block for the dense compute and $$14 \cdot 64 \cdot G \cdot d$$ for the router, with model width $$d = 64 \times$$ the number of blocks and 64 experts at $$G = 1$$.

**FLOP budget.** For each of the seven rows of their compute-optimal table (Table 2, from 64x100M to 64x1T parameters), we keep $$N$$ and the FLOP budget fixed, set $$D$$ to the budget divided by FLOPs per token, and pick the $$G$$ with the lowest predicted loss. This reproduces their optimal $$G$$ in all seven rows.

**GPU-time budget.** We then measure the time per transformer block on an H100 at each row's model width and each $$G$$, forward and backward, for 8192 tokens per GPU. The time covers attention (projections and flash attention over 2048-token sequences), the router over $$64G$$ experts, and the GPU's share of the expert layer under 8-way expert parallelism: $$8G$$ experts of width $$4d/G$$ with about 1000 tokens each, using the two-matrix ReLU experts of the original paper. Every $$G$$ gets the GPU time that the FLOP-optimal $$G$$ needs for its tokens: a $$G$$ that runs $$t(G)$$ per token trains on $$D_{\mathrm{ref}} \cdot t(G_{\mathrm{ref}}) / t(G)$$ tokens. We pick the $$G$$ with the lowest predicted loss under that budget.

{% include figure.liquid path="assets/img/2027-04-30-moe-granularity-tax/flop_vs_time_optimal.png" class="img-fluid" %}

<div class="caption">
Predicted loss against granularity for each row of the scaling-law paper's Table 2, under a FLOP budget (blue) and under an H100 GPU-time budget (orange, compute only). The curves meet at the FLOP-optimal granularity, which gets the same budget in both views. Dotted lines mark each curve's optimum.
</div>

| Scaling-law row <d-cite key="krajewski2024scaling"></d-cite> | Model width | FLOP-optimal $$G$$ | Time-optimal $$G$$, compute only | Time-optimal $$G$$, tokens sent once per GPU | Time-optimal $$G$$, every copy sent | Extra GPU-hours at the FLOP-optimal $$G$$ (compute / once per GPU / every copy) |
|---|---|---|---|---|---|---|
| 64x100M | 896 | 8 | 8 | 4 | 4 | +0% / +6% / +14% |
| 64x1B | 2048 | 16 | 4 | 4 | 4 | +6% / +17% / +48% |
| 64x3B | 2816 | 16 | 8 | 4 | 4 | +2% / +7% / +33% |
| 64x7B | 3840 | 32 | 16 | 8 | 4 | +16% / +17% / +74% |
| 64x70B | 8192 | 32 | 16 | 8 | 8 | +4% / +4% / +39% |
| 64x300B | 13312 | 64 | 16 | 16 | 8 | +13% / +12% / +65% |
| 64x1T | 19968 | 64 | 32 | 32 | 16 | +6% / +5% / +39% |

<div class="caption">
"Extra GPU-hours" is how much more GPU time the FLOP-optimal granularity needs to reach the loss of the time-optimal granularity. The communication columns add four all-to-all exchanges per block per step (dispatch and combine, forward and backward), not overlapped with compute, timed from our measured all-to-all bandwidth.
</div>

Counting compute only, the time-optimal granularity is two to four times smaller than the FLOP-optimal one in six of the seven rows; only the smallest row agrees. Choosing the FLOP-optimal granularity costs 2–16% more GPU-hours for the same loss. Communication between GPUs pushes the optimum further down. If each token is sent once to every GPU that hosts one of its experts, the extra cost is 4–17%. If every copy is sent separately, the optimum drops to 4–16 and the FLOP-optimal granularity needs 14–74% more GPU-hours.

The losses involved differ only in the second or third decimal place. That is exactly why FLOP-matched studies recommend fine granularity: the quality gain from splitting is real but small, so a modest efficiency cost is enough to cancel it.

## Traffic between GPUs

Large MoE models spread their experts over many GPUs (expert parallelism), so routing becomes communication: before the expert layer, every GPU sends each token to the GPUs that hold its chosen experts, and after the layer the results come back.

| Model width 4096, 8192 tokens per GPU, 8 GPUs, $$G$$ | Send every copy: rows per GPU (ms) | Send once per destination GPU: rows (ms) | Exact split, pieces on one GPU: rows (ms) |
|---|---|---|---|
| 1 | 8,192 (0.22) | 8,192 (0.22) | 8,192 (0.22) |
| 4 | 32,768 (0.83) | 27,120 (0.69) | 8,192 (0.22) |
| 8 | 65,536 (1.63) | 43,017 (1.08) | 8,192 (0.22) |
| 16 | 131,072 (3.25) | 57,798 (1.44) | 8,192 (0.22) |
| 64 | 524,288 (12.93) | 65,523 (1.63) | 8,192 (0.22) |

<div class="caption">
Rows sent by each GPU for one dispatch with $$8G$$ experts spread evenly over 8 GPUs and $$G$$ experts per token chosen independently at random, and the time of one all-to-all from our measured bandwidth (about 290 GB/s per GPU, 8 H100s with NVLink).
</div>

If every copy is a separate message, traffic grows linearly with $$G$$. Sending each token once to each destination GPU and fanning it out to the local experts there, as DeepSeek-V3 does across nodes <d-cite key="deepseekv3"></d-cite>, caps the growth at the number of GPUs. Exact splits generate no extra traffic at all, because all pieces of a parent live on the same GPU. A fine-grained router has no reason to keep a token's experts together, so its traffic sits between the two extremes. How a framework sends tokens is therefore part of the cost of granularity, and it can matter as much as the choice of $$G$$.

## Takeaways

**Report the systems cost of granularity.** A granularity ablation at matched FLOPs measures only the benefit. Training throughput, MFU and peak memory at each granularity are cheap to measure and change the conclusion. The expert width should always be stated, because it, more than the number of experts, determines the cost.

**Choose granularity in GPU-hours on the target hardware.** The scaling law's quality term is a fine guide to the benefit of splitting. Combined with a measured cost per token, it gives a time-optimal granularity that is often two to four times coarser than the FLOP-optimal one. On H100s and at the model widths of current open MoE models, expert widths below about 512 are where the tax grows quickly.

**The tax grows with the hardware.** The H100 does about twice as many FLOPs per byte of memory bandwidth as the A100 (989 TFLOP/s and 3.35 TB/s against 312 TFLOP/s and 2.0 TB/s). FP8 matrix multiplication roughly doubles the compute again, while token copying gets cheaper only if the copies shrink too. A granularity that was the best choice in wall-clock time on A100s, like the $$G = 8$$ in Krajewski et al.'s wall-clock experiment, is likely too fine on newer GPUs.

**Implementation choices shift the optimum.** Fused permutation kernels, block-sparse expert kernels <d-cite key="gale2023megablocks"></d-cite>, sending each token once per GPU, and keeping expert widths at sizes the hardware handles well all shrink the tax. A granularity study should state which of these it assumes, because the optimal granularity moves with them.

## Limitations

- We measured one GPU type (H100) with one family of implementations: eager PyTorch with grouped matrix multiplication. Fused kernels would mostly reduce the token-copying cost; the inefficiency of thin matrix multiplications would remain.
- We did not train models. Quality differences between granularities come from the published scaling law. For the largest rows of its table that law is applied, as in the original paper, well beyond the 129M–3.7B parameter models it was fitted on. We also hold $$N$$ fixed rather than re-optimizing $$N$$, $$D$$ and $$G$$ jointly. The token counts in that table are about 1.5x larger than its FLOP formula gives for the stated budgets, so we recompute them from the budgets. We still reproduce its optimal granularity in every row.
- Expert-parallel communication is modeled from measured all-to-all bandwidth on a single 8-GPU NVLink node and assumes no overlap with compute. Overlap would reduce it; multi-node networks, which are slower than NVLink, would increase it.
- Exact splits isolate the systems cost but route less freely than a trained fine-grained router. On a single GPU, independent fine-grained routing was within 15% of exact splits in our measurements; across GPUs it generates more traffic than exact splits.
