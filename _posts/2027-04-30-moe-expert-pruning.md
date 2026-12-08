---
layout: distill
title: Rarely Used Is Not Unimportant - Pruning Experts in Mixture-of-Experts Models
description: TODO - write a 2-3 sentence abstract here. No quotes, math or links.
date: 2027-04-30
future: true
htmlwidgets: true

# anonymize when submitting
authors:
  - name: Anonymous

# must be the exact same name as your blogpost
bibliography: 2027-04-30-moe-expert-pruning.bib

toc:
  - name: Introduction
  - name: Background
    subsections:
      - name: How expert pruning works
      - name: Super experts
  - name: Setup
  - name: Rarely used depends on the data you measure
  - name: How much of each domain does calibration need
  - name: Where domain knowledge lives
  - name: Super experts back each other up
    subsections:
      - name: Not every MoE has super experts
  - name: How small can an MoE get without retraining
  - name: Takeaways
  - name: Limitations
---

<!-- TODO (author): write all prose in this file yourself. Keep the figures/tables, edit captions as needed. -->

## Introduction

TODO

## Background

### How expert pruning works

TODO

### Super experts

TODO

## Setup

TODO

| Model | Routed experts per layer | Experts used per token | Shared experts | MoE layers |
|---|---|---|---|---|
| OLMoE-1B-7B <d-cite key="muennighoff2025olmoe"></d-cite> | 64 | 8 | 0 | 16 |
| Qwen1.5-MoE-A2.7B <d-cite key="qwen15moe"></d-cite> | 60 | 4 | 1 | 24 |
| Qwen3-30B-A3B-Base <d-cite key="yang2025qwen3"></d-cite> | 128 | 8 | 0 | 48 |
| Qwen2-57B-A14B <d-cite key="yang2024qwen2"></d-cite> | 64 | 8 | 1 | 28 |
| Moonlight-16B-A3B <d-cite key="liu2025muon"></d-cite> | 64 | 6 | 2 | 26 |
| Kimi-Linear-48B-A3B <d-cite key="kimilinear2025"></d-cite> | 256 | 8 | 1 | 26 |

| Rule | Score used to rank experts (lowest pruned first) |
|---|---|
| random | none |
| frequency | how often the expert is in a token's top-k |
| router weight | total routing weight the expert receives |
| REAP <d-cite key="lasby2025reap"></d-cite> | mean of router weight times expert output norm over routed tokens |
| reconstruction | change in the layer output when the expert alone is removed |
| max activation | largest single output value of the expert |
| leave-one-out | increase in loss when the expert alone is removed |

## Rarely used depends on the data you measure

TODO

{% include figure.liquid path="assets/img/2027-04-30-moe-expert-pruning/usage_heatmap.png" class="img-fluid" %}

{% include figure.liquid path="assets/img/2027-04-30-moe-expert-pruning/pruning_curves.png" class="img-fluid" %}

| Model, experts pruned per layer | Rule (scores from web text) | Web perplexity | Code perplexity |
|---|---|---|---|
| OLMoE, 0% | unpruned | 10.6 | 2.51 |
| OLMoE, 50% | frequency | 120 | 3,281 |
| OLMoE, 50% | random (3 seeds) | 60.5 | 9.9 |
| OLMoE, 50% | REAP | 32.0 | 45.0 |
| Qwen3-30B-A3B, 0% | unpruned | 9.40 | 2.27 |
| Qwen3-30B-A3B, 25% | frequency | 9.57 | 6.29 |
| Qwen3-30B-A3B, 25% | REAP | 11.2 | 2.86 |
| Qwen3-30B-A3B, 25% | random (3 seeds) | 13.6 | 2.95 |

## How much of each domain does calibration need

TODO

{% include figure.liquid path="assets/img/2027-04-30-moe-expert-pruning/calibration_code_share.png" class="img-fluid" %}

| Code perplexity increase, 50% of experts pruned | 0% code | 1% | 2% | 5% | 10% | 25% | 50% |
|---|---|---|---|---|---|---|---|
| OLMoE, frequency | +130,572% | +132,482% | +132,462% | +92,248% | +2,281% | +60% | +28% |
| OLMoE, REAP | +1,693% | +1,168% | +905% | +228% | +118% | +69% | +66% |
| Qwen3-30B-A3B, frequency | +2,155% | +1,873% | +1,826% | +1,441% | +956% | +236% | +222% |
| Qwen3-30B-A3B, REAP | +81% | +40% | +39% | +37% | +37% | +36% | +36% |
| Qwen1.5-MoE, frequency | +819% | +825% | +691% | +551% | +335% | +226% | +176% |
| Qwen1.5-MoE, REAP | +122% | +121% | +119% | +110% | +92% | +47% | +30% |

## Where domain knowledge lives

TODO

| Prune 50% of experts in one third of the layers only | Rule | Web | Code |
|---|---|---|---|
| OLMoE, first third | frequency | +168% | +347% |
| OLMoE, middle third | frequency | +45% | +226% |
| OLMoE, last third | frequency | +184% | +2,450% |
| Qwen3-30B-A3B, first third | frequency | +45% | +215% |
| Qwen3-30B-A3B, middle third | frequency | +3% | +48% |
| Qwen3-30B-A3B, last third | frequency | +17% | +410% |
| Qwen1.5-MoE, first third | random | +2,940% | +89,083% |
| Qwen1.5-MoE, middle third | random | +21% | +12% |
| Qwen1.5-MoE, last third | random | +39% | +22% |

## Super experts back each other up

TODO

{% include figure.liquid path="assets/img/2027-04-30-moe-expert-pruning/super_expert_removal.png" class="img-fluid" %}

### Not every MoE has super experts

TODO

| Model | Super experts found | Web perplexity, unpruned to all removed |
|---|---|---|
| Qwen3-30B-A3B | layer 1 expert 68, layer 2 expert 92, layer 3 expert 82 | 7.04 to 40.6 |
| Qwen1.5-MoE-A2.7B | layer 1 experts 0 and 42, layer 6 experts 37 and 40 | 8.54 to 20.1 (52 with only the layer-6 pair removed) |
| Qwen2-57B-A14B | shared expert of layer 3 | 6.15 to 292 |
| OLMoE-1B-7B | 2 candidates, layers 2 and 4 | 8.69 to 8.82 |
| Moonlight-16B-A3B | none | not applicable |
| Kimi-Linear-48B-A3B | 1 candidate, layer 19 | 6.64 to 6.66 |

{% include figure.liquid path="assets/img/2027-04-30-moe-expert-pruning/olmoe_pretraining_outliers.png" class="img-fluid" %}

## How small can an MoE get without retraining

TODO

{% include figure.liquid path="assets/img/2027-04-30-moe-expert-pruning/frontier.png" class="img-fluid" %}

{% include figure.liquid path="assets/img/2027-04-30-moe-expert-pruning/budget.png" class="img-fluid" %}

| Experts kept per layer | Qwen3-30B-A3B | Moonlight-16B-A3B | Qwen1.5-MoE | OLMoE |
|---|---|---|---|---|
| 10% | 19.8x | 33.5x | 979x | 6,466x |
| 25% | 5.6x | 8.0x | 7.7x | 261x |
| 50% | 1.9x | 2.0x | 1.8x | 3.6x |

{% include figure.liquid path="assets/img/2027-04-30-moe-expert-pruning/specialists_added.png" class="img-fluid" %}

| Code perplexity vs unpruned, base of 50% best text experts | +0 | +2 code experts | +4 code experts | +8 code experts | +16 random experts |
|---|---|---|---|---|---|
| OLMoE | 20.5x | 2.6x | 1.5x | 1.2x | 2.5x |
| Qwen3-30B-A3B | 6.6x | 2.9x | 2.2x | 1.5x | 2.3x |
| Moonlight-16B-A3B | 10.6x | 3.6x | 1.9x | 1.15x | 2.2x |

## Takeaways

TODO

## Limitations

TODO
