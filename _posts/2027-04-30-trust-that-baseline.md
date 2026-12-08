---
layout: distill
title: Can you trust that baseline?
description: Researchers usually take the baseline scores in model technical reports at face value, because re-running evaluations is expensive. We try to replicate reported results for open models from three families on shared benchmarks, document how much effort and guesswork it takes to get close, and note where we could not match the reported numbers.
date: 2027-04-30
future: true
htmlwidgets: true

# anonymize when submitting
authors:
  - name: Anonymous

# must be the exact same name as your blogpost
bibliography: 2027-04-30-trust-that-baseline.bib

toc:
  - name: Introduction
  - name: Setup
    subsections:
      - name: General Settings
      - name: Benchmark Specific Details and Modifications
      - name: Eval Runner
  - name: Our Exploration
    subsections:
      - name: Results
      - name: Challenges We Faced
  - name: Conclusion
  - name: Appendix
    subsections:
      - name: Compute Spent
      - name: Inference Settings
---

## Introduction

Given the enormous costs of running evaluations, practitioners typically take scores reported in technical reports at face value and do not replicate or verify them.
In effect, this gives model builders the benefit of doubt.
While there are commercial entities such as [Artificial Analysis](https://artificialanalysis.ai/) and [Vals.ai](http://vals.ai) acting as third-party auditors for these models, we still lack an open, academic effort to establish trustworthy, well-documented baselines.
Several efforts such as Every Eval Ever (EEE) <d-cite key="batzner2026everyeval"></d-cite> and Evaluations Cards <d-cite key="ghosh2026evaluationcards"></d-cite> have tried to collect that information from various sources in one place, but they stop at collection and do not attempt replication or validation.

As a step towards this, we investigate the extent to which reported evaluation scores can be replicated using generation settings and other details from publicly available model documentation, such as technical reports and model cards.
We select three open-source models and evaluate them on a set of commonly used benchmarks.
To run these evaluations, we built an eval runner that records fine-grained configuration details for every run, including defaults.

In this post, we document the effort, iteration and compute it took to replicate the baselines, and when we could not despite our best efforts.
Across 100+ experiments using more than 1,300 GPU hours (see: Appendix), we replicated baseline scores mostly for one benchmark across all three models but had less success on the other benchmarks.
Rather than relying on reported scores, we recommend that researchers build their own baselines, document every setup and configuration choice, and store the results in a format such as EEE.
To support this, we plan to release our eval runner in the future.

## Setup

### General Settings

Across this blog, we refer to the **baseline** as the evaluation scores reported by the model provider for the primary checkpoint of a given model.
We define our baseline scores as provided in technical reports, HuggingFace model cards or additional documentation.
We use three models in our experiments: `meta-models/Muse-Glimmer-30B` <d-cite key="muse2026glimmer"></d-cite>, `google/gemma-4-31B-it` <d-cite key="gemma2026gemma4"></d-cite> and `Qwen/Qwen3.5-35B-A3B` <d-cite key="qwen2026qwen35"></d-cite>.
We attempt to replicate the baseline where available for four benchmarks: Humanity's Last Exam <d-cite key="phan2025hle"></d-cite> without  tools, GPQA Diamond <d-cite key="rein2024gpqa"></d-cite>, IFEval <d-cite key="zhou2023ifeval"></d-cite>, and MMLU-Pro <d-cite key="wang2024mmlupro"></d-cite>.
Two factors drove this selection: these benchmarks appear most often across the models' tech reports, and each chosen model family has released a tech report with at least some information about its evaluation settings.
As much as is possible, we remain faithful to the generation settings defined in their respective reports (detailed in the Appendix).
For each configuration, we run three seeds and report the arithmetic mean.
Unless specified otherwise, each model in our setup is run on a single H200 GPU.
We use an external deployment of deepseek-ai/DeepSeek-V4.1-Flash-1017 (DSV4.1) <d-cite key="deepseek2026v41"></d-cite> as a judge for HLE.

### Benchmark Specific Details and Modifications

**GPQA Diamond:** We report two configurations for GPQA Diamond. The default inspect_evals task (with Inspect’s prompt and answer extraction) and a variant using the prompt and answer extraction as published by Artificial Analysis (AA). We also modify Inspect’s answer choice shuffling to use the experiment seed, ensuring reproducibility across runs with the same seed.

**HLE (w/o tools):** we use DSV4.1 with max thinking effort as the common judge across all models as the default judge for HLE (o3-mini) is retired and the judge used is not otherwise documented in the technical reports.

Sampling error shrinks with benchmark size: one standard error is \~2.6pp on GPQA Diamond's 198 questions, \~0.8pp on HLE (2,500 questions), \~0.3pp on MMLU-Pro (12,032 questions), and \~1.1pp on IFEval (541 prompts).
If the Δ between the reported number and the mean of our seed runs is greater than this sampling error, the difference is not within noise.

### Eval Runner

We run all our experiments through our self-built eval runner, which configures different components of the evaluation workflow via a Hydra-inspired <d-cite key="yadan2019hydra"></d-cite> YAML config system. The eval runner serves as a wrapper and orchestrator using Inspect <d-cite key="inspectai2024"></d-cite> and Harbor <d-cite key="harbor2026"></d-cite> as the evaluation frameworks and vLLM <d-cite key="kwon2023vllm"></d-cite> as the inference engine when required.

## Our Exploration

### Results

**Muse Glimmer 30B:** We found that this model had the most detailed documentation in our selection because an evaluation methodology document <d-cite key="muse2026methodology"></d-cite> was provided in addition to the technical report. With the Artificial Analysis (AA) configuration, we were within 0.7 pp of the reported GPQA score, while the default Inspect configuration was 3.4 pp below the reported number. On HLE w/o tools (text only), we were within the noise of the result, even with a different judge, i.e., DSV4.1. Muse Glimmer does not provide a baseline for IFEval.

**Gemma 4 31B:** Replicating Gemma 4 scores required a substantial amount of compute (200+ H200 hours); see the Appendix and below). GPQA results were within the standard error for both the Inspect and the AA configuration. However, for HLE w/o tools (including multimodal queries), our score increased by 2.53 using DSV4.1 for LLM-as-judge, compared to the baseline. Average MMLU-Pro scores also increased significantly, by 1.65.

**Qwen3.5-35B-A3B:** It is the model where we got closest to the reported numbers without making any assumptions about the generation parameters: MMLU-Pro and GPQA Diamond (Inspect configuration) both had their mean performance deltas within the noise. HLE is the exception, where it scored 1.8 pp below the reported number. While running HLE, we did spend several hundred hours on failed attempts trying to replicate the baseline.\
\
For IFEval, we are unable to assess the drop for Qwen3.5 or Gemma4 as the technical report does not document whether it is one of the four metrics reported or an aggregate.

### Challenges We Faced

**Non-Determinism:** We acknowledge and resign ourselves to the fact that typical LLM inference is non-deterministic. The source of this stochasticity has been studied in the literature, including its impact on inference and evaluations <d-cite key="mustahsan2026whyaievaluations"></d-cite>. In our approach, we assume that stochasticity will be present across our runs.

**Configuration Information:** While generation settings such as temperature, top-k, top-p, etc., are provided by these model providers, fine-grained information such as thinking mode at the benchmark level was usually missing. Reports usually gave one recommended setting (the Gemma 4 and Qwen reports) to run inference on their models and skipped over benchmark-specific settings. 

**Evaluation Library Gotchas:** Model providers usually build their own abstractions and software to run evaluations on their models. These abstractions are not made open, which adds another level of complexity to replicating their results.

**Cost and Compute:** A significant amount of compute and time was invested in developing a reliable eval runner and figuring out precise generation settings for our replication study. We spent a total of ~1,300 H200 GPU hours on our experiments to reach the configuration that was closest to the baseline scores.

| Model            | Benchmark             | Reported | Ours (mean)   | Δ             | Within noise?                |
| ---------------- | --------------------- | -------- | ------------- | ------------- | ---------------------------- |
| Gemma 4 31B      | MMLU-Pro              | 85.2     | 86.85         | +1.65         | No                           |
| Gemma 4 31B      | GPQA (Inspect / AA)   | 84.3     | 85.86 / 86.03 | +1.56 / +1.73 | Yes / Yes                    |
| Gemma 4 31B      | HLE, full             | 19.5     | 22.03         | +2.53         | No                           |
| Gemma 4 31B      | IFEval                | 98.9     | 96.26^        | \-            | Type of metric not specified |
| Muse Glimmer 30B | GPQA (Inspect / AA)   | 83.5     | 80.13 / 82.83 | −3.37 / −0.67 | No / Yes                     |
| Muse Glimmer 30B | HLE, text-only        | 22.0     | 21.27         | −0.73         | Yes                          |
| Qwen3.5-35B-A3B  | MMLU-Pro              | 85.3     | 85.79         | +0.49         | No                           |
| Qwen3.5-35B-A3B  | GPQA (Inspect / AA)   | 84.2     | 84.34 / 82.66 | +0.14 / −1.54 | Yes / Yes                    |
| Qwen3.5-35B-A3B  | IFEval                | 91.9     | 92.83^        | \-            | Type of metric not specified |
| Qwen3.5-35B-A3B  | HLE, full / text-only | 22.4     | 20.63 / 21.76 | −1.77 / −0.64 | No / Yes                     |

^ = We report the mean across all 4 IFEval scores.
Neither Gemma4 or Qwen3.5 specify the same so we are unable to assess the drop.

## Conclusion

In this blog, we showed that the difficulty in replicating baselines is not just a challenge of benchmark design or evaluation, but also of infrastructure.
After running these experiments, we concluded that no baseline was "easy" to replicate.
Every benchmark and model had its own set of caveats that we had to work through.
Our recommendation for practitioners and researchers who depend on these models is to replicate baselines for their own experimental setup rather than take the reported numbers at face value.
When doing so, capture as much metadata as possible for every run and publish it in a standardized format like EEE <d-cite key="batzner2026everyeval"></d-cite>.

## Appendix

### Compute Spent

The notation follows the standard HH:MM:SS; the bracketed numbers denote the number of runs (including various seeds/configuration variations) done for a given benchmark.

Olmo 32B was dropped from our comparisons because its benchmark runs required a large amount of test-time compute and took too long to finish.

We also tried to replicate Terminal-Bench 2.0/2.1 on our academic cluster but were unable to do so because of compatibility issues with the cluster.
Whereas in the case of MMLU-ProX the cost of doing the evaluation far exceeded available capacity.

The unusually large amount of compute spent on HLE for Qwen3.5-35B-A3B is a result of multiple requests timing out against our local vLLM server.

| Model              | Benchmark          | Completed total | Unsuccessful total |
| ------------------ | ------------------ | --------------- | ------------------ |
| Gemma 4 31B IT     | GPQA Diamond       | 02:28:35 (7)    | 12:15:29 (4)       |
| Gemma 4 31B IT     | HLE                | 36:38:05 (11)   | 17:22:22 (2)       |
| Gemma 4 31B IT     | IFEval             | 04:43:47 (7)    | 00:20:32 (2)       |
| Gemma 4 31B IT     | MMLU-Pro           | 107:26:20 (7)   | 41:48:00 (4)       |
| Gemma 4 31B IT     | MMLU-ProX          | —               | 35:56:21 (3)       |
| Gemma 4 31B IT     | Terminal-Bench 2.0 | 00:02:06 (1)    | 22:57:10 (13)      |
| Muse-Glimmer 30B   | GPQA Diamond       | 04:12:04 (6)    | 00:45:54 (2)       |
| Muse-Glimmer 30B   | HLE                | 45:15:27 (6)    | 11:56:15 (3)       |
| Muse-Glimmer 30B   | MMLU-Pro           | 18:42:04 (3)    | —                  |
| Muse-Glimmer 30B   | MMLU-ProX          | —               | 11:55:45 (3)       |
| Muse-Glimmer 30B   | Terminal-Bench 2.1 | —               | 34:58:01 (5)       |
| OLMo 3 32B Think\* | GPQA Diamond       | 14:00:11 (3)    | 00:11:25 (2)       |
| OLMo 3 32B Think\* | HLE                | —               | 33:19:08 (3)       |
| OLMo 3 32B Think\* | IFEval             | 00:19:46 (1)    | 17:34:48 (5)       |
| OLMo 3 32B Think\* | MMLU-Pro           | —               | 78:30:20 (4)       |
| Qwen3.5-35B-A3B    | GPQA Diamond       | 01:19:06 (3)    | —                  |
| Qwen3.5-35B-A3B    | HLE                | 89:51:24 (4)    | 544:32:34 (16)     |
| Qwen3.5-35B-A3B    | IFEval             | 02:07:17 (4)    | 05:02:45 (4)       |
| Qwen3.5-35B-A3B    | MMLU-Pro           | 43:36:14 (3)    | —                  |
| Qwen3.5-35B-A3B    | MMLU-ProX          | —               | 143:55:50 (3)      |
| Total              |                    | 370:42:26 (66)  | 1013:22:39 (78)    |

### Inference Settings

| Setting | Qwen3.5-35B-A3B | Gemma 4 31B | Muse Glimmer 30B |
| :---- | :---- | :---- | :---- |
| Chat template kwargs | `enable_thinking: true` | `enable_thinking: true` | `reasoning_strength: "high"` |
| temperature | 1.0 | 1.0 | 1.0 |
| top_p | 0.95 | 0.95 | 0.95 |
| top_k | 20 | 64 | 64 |
| presence_penalty | 1.5 | 0.0 | 0.0 |
| max_tokens | 81,920 | 16,384 | unset (vLLM gives the rest of the context) |
| max_model_len | 262,144 | 262,144 | 131,072 |
| seeds | 42 / 123 / 456 | 42 / 123 / 456 | 42 / 123 / 456 |
