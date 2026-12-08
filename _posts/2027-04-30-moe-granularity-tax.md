---
layout: distill
title: The Granularity Tax - Fine-Grained Experts Cost the Same FLOPs but Not the Same GPU-Hours
description: TODO - write a 2-3 sentence abstract here. No quotes, math or links.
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
  - name: FLOP-optimal versus time-optimal granularity
  - name: Traffic between GPUs
  - name: Takeaways
  - name: Limitations
---

<!-- TODO (author): write all prose in this file yourself. Keep the figures/tables, edit captions as needed. -->

## Introduction

TODO

## Background

### What granularity means

TODO

### What the granularity studies measured

TODO

| Paper | Layouts compared | Held equal |
|---|---|---|
| DeepSeekMoE <d-cite key="dai2024deepseekmoe"></d-cite> | each expert split m ways, m times more experts per token (16, 32, 64 experts) | parameters and FLOPs |
| OLMoE <d-cite key="muennighoff2025olmoe"></d-cite> | 8 experts top-1 (width 8192), 32 top-4 (width 2048), 64 top-8 (width 1024) | total and active parameters |
| Fine-grained MoE scaling laws <d-cite key="krajewski2024scaling"></d-cite> | granularity G = 1 to 16, compute-optimal G predicted up to 64 | FLOPs, including a router term |

## Splitting an expert without changing the model

TODO

| Model | Routed experts per layer | Experts per token | Expert width | Model width |
|---|---|---|---|---|
| OLMoE-1B-7B <d-cite key="muennighoff2025olmoe"></d-cite> | 64 | 8 | 1024 | 2048 |
| Qwen3-30B-A3B-Base <d-cite key="yang2025qwen3"></d-cite> | 128 | 8 | 768 | 2048 |
| Qwen2-57B-A14B <d-cite key="yang2024qwen2"></d-cite> | 64 (+1 shared, width 20480) | 8 | 2560 | 3584 |

## Same model, slower training

TODO

| OLMoE-1B-7B, every expert split G ways | Experts / top-k / width | WikiText perplexity | Code perplexity | Tokens/s (H100, fwd+bwd) | Slowdown | Extra memory (GB) |
|---|---|---|---|---|---|---|
| original | 64 / 8 / 1024 | 7.638 | 2.866 | – | – | – |
| G = 1 (grouped matmul) | 64 / 8 / 1024 | 7.640 | 2.866 | 30,715 | 1.00x | 17.1 |
| G = 2 | 128 / 16 / 512 | 7.640 | 2.867 | 28,674 | 1.07x | 21.4 |
| G = 4 | 256 / 32 / 256 | 7.641 | 2.866 | 25,157 | 1.22x | 30.0 |
| G = 8 | 512 / 64 / 128 | 7.645 | 2.866 | 19,642 | 1.56x | 47.2 |
| G = 16 | 1024 / 128 / 64 | 7.643 | 2.867 | out of memory | – | – |

| One layer, real routing, 8192 tokens, fwd+bwd (ms) | As shipped | G = 2 | G = 4 | G = 8 | G = 16 | Hugging Face expert loop |
|---|---|---|---|---|---|---|
| OLMoE layer 8 | 7.2 | 8.3 (1.15x) | 10.7 (1.48x) | 17.3 (2.40x) | 49.3 (6.83x) | 44.3 |
| Qwen3-30B-A3B layer 24 | 6.7 | 8.0 (1.20x) | 10.7 (1.59x) | 29.4 (4.39x) | 68.8 (10.30x) | 87.0 |
| Qwen2-57B-A14B layer 14 | 35.7 | 37.4 (1.05x) | 41.1 (1.15x) | 49.8 (1.40x) | 110.4 (3.09x) | 75.9 |

## Where the time goes

TODO

{% include figure.liquid path="assets/img/2027-04-30-moe-granularity-tax/mfu_vs_width.png" class="img-fluid" %}

{% include figure.liquid path="assets/img/2027-04-30-moe-granularity-tax/breakdown_d2048.png" class="img-fluid" %}

{% include figure.liquid path="assets/img/2027-04-30-moe-granularity-tax/breakdown_d7168.png" class="img-fluid" %}

| One MoE layer, model width 2048, 16384 tokens, G | Experts / top-k / width | Fwd+bwd (ms) | Slowdown | MFU | Saved activations (GB) |
|---|---|---|---|---|---|
| 1 | 8 / 1 / 8192 | 11.2 | 1.00x | 56% | 1.4 |
| 2 | 16 / 2 / 4096 | 11.5 | 1.03x | 54% | 1.6 |
| 4 | 32 / 4 / 2048 | 12.4 | 1.11x | 51% | 2.0 |
| 8 | 64 / 8 / 1024 | 13.2 | 1.18x | 48% | 2.6 |
| 16 | 128 / 16 / 512 | 15.0 | 1.34x | 42% | 3.6 |
| 32 | 256 / 32 / 256 | 20.3 | 1.81x | 31% | 5.8 |
| 64 | 512 / 64 / 128 | 34.5 | 3.08x | 18% | 10.1 |
| 128 | 1024 / 128 / 64 | 97.7 | 8.73x | 7% | 27.3 |

| Expert width (model width 2048) | 8192 | 4096 | 2048 | 1024 | 512 | 256 | 128 | 64 |
|---|---|---|---|---|---|---|---|---|
| Expert matmul time vs. measured peak | 1.23x | 1.21x | 1.27x | 1.33x | 1.38x | 1.69x | 3.06x | 17.3x |
| Token copying time vs. ideal matmul time | 12% | 20% | 33% | 42% | 61% | 99% | 176% | 333% |

## FLOP-optimal versus time-optimal granularity

TODO

{% include figure.liquid path="assets/img/2027-04-30-moe-granularity-tax/flop_vs_time_optimal.png" class="img-fluid" %}

| Scaling-law row <d-cite key="krajewski2024scaling"></d-cite> | Model width | FLOP-optimal G | Time-optimal G, compute only | Time-optimal G, tokens sent once per GPU | Time-optimal G, every copy sent | Extra GPU-hours at FLOP-optimal G (compute / once per GPU / every copy) |
|---|---|---|---|---|---|---|
| 64x100M | 896 | 8 | 8 | 4 | 4 | +0% / +6% / +14% |
| 64x1B | 2048 | 16 | 4 | 4 | 4 | +6% / +17% / +48% |
| 64x3B | 2816 | 16 | 8 | 4 | 4 | +2% / +7% / +33% |
| 64x7B | 3840 | 32 | 16 | 8 | 4 | +16% / +17% / +74% |
| 64x70B | 8192 | 32 | 16 | 8 | 8 | +4% / +4% / +39% |
| 64x300B | 13312 | 64 | 16 | 16 | 8 | +13% / +12% / +65% |
| 64x1T | 19968 | 64 | 32 | 32 | 16 | +6% / +5% / +39% |

## Traffic between GPUs

TODO

| Model width 4096, 8192 tokens per GPU, 8 GPUs, G | Send every copy: rows per GPU (ms) | Send once per destination GPU <d-cite key="deepseekv3"></d-cite>: rows (ms) | Exact split, pieces on one GPU: rows (ms) |
|---|---|---|---|
| 1 | 8,192 (0.22) | 8,192 (0.22) | 8,192 (0.22) |
| 4 | 32,768 (0.83) | 27,120 (0.69) | 8,192 (0.22) |
| 8 | 65,536 (1.63) | 43,017 (1.08) | 8,192 (0.22) |
| 16 | 131,072 (3.25) | 57,798 (1.44) | 8,192 (0.22) |
| 64 | 524,288 (12.93) | 65,523 (1.63) | 8,192 (0.22) |

## Takeaways

TODO

## Limitations

TODO
