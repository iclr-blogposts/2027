---
layout: distill
title: "When Confidence Becomes a Reward: Calibration Is Not the Same as Knowing When an Answer Is Correct"
description: >-
  We study how confidence-aware reinforcement learning changes the confidence
  behaviour of language models, and why improved calibration does not always
  mean better discrimination between correct and incorrect answers.
date: 2027-04-30
future: true
authors:
  - name: Anonymous
bibliography: 2027-04-30-when-confidence-becomes-a-reward.bib
toc:
  - name: TL;DR
  - name: Introduction
  - name: What Changes When We Reward Confidence?
    subsections:
      - name: "GRPO: Learning from Correctness"
      - name: "RLCR: Adding a Confidence Reward"
      - name: Why the Starting Policy Matters
  - name: Experimental Setup
  - name: Before Reinforcement Learning
    subsections:
      - name: Models Start Highly Confident
      - name: Confidence Weakly Distinguishes Correct Answers
  - name: What Does Confidence Change in the Learning Signal?
    subsections:
      - name: Matched Reward and Advantage Comparison
      - name: Why the Initial Brier Signal Resembles Correctness
      - name: Group Composition Matters
  - name: What Happens During Training?
    subsections:
      - name: Confidence Evolves Differently Across Models
      - name: Reasoning and Format Validity
  - name: What Do Models Learn After Training?
    subsections:
      - name: Final Reasoning Performance
      - name: Calibration Is Not Discrimination
      - name: What Happens Across Multiple Attempts?
  - name: Does Initial Confidence Predict RLCR Behaviour?
    subsections:
      - name: Initial Measurements Do Not Rank Final Outcomes
  - name: Limitations
  - name: Conclusion
  - name: Additional Results
    subsections:
      - name: Full Pass@k Results
      - name: Brier-Weight Sensitivity
      - name: Additional Training Diagnostics
  - name: References
_styles: |
  @media (min-width: 1025px) {
    .post.distill > d-article {
      position: relative;
    }

    .post.distill > d-article > d-contents {
      position: absolute;
      grid-row: 1;
      inset-block-start: 0;
      inset-inline-end: 0;
    }
  }

  d-article .rlcr-summary {
    --rlcr-accent: #397d8c;
    margin-block: 1rem;
    padding: 1rem clamp(1rem, 4vw, 1.5rem) 1.15rem;
    border: 1px solid color-mix(in srgb, var(--rlcr-accent) 44%, var(--global-bg-color, #fff));
    border-inline-start: 4px solid var(--rlcr-accent);
    border-radius: 0.75rem;
    background: color-mix(in srgb, var(--global-bg-color, #fff) 91%, var(--rlcr-accent));
  }

  d-article .rlcr-summary h2 {
    margin: 0 0 0.65rem;
    padding: 0;
    border: 0;
    font-size: 1.2rem;
  }

  d-article .rlcr-summary ul {
    margin: 0;
    padding-inline-start: 1.25rem;
  }

  d-article .rlcr-summary li {
    margin-block: 0;
  }

  d-article .rlcr-summary li + li {
    margin-block-start: 0.45rem;
  }

  d-article .rlcr-figure img {
    display: block;
    max-width: 100%;
    height: auto;
  }

  d-article .rlcr-figure figcaption {
    margin-block-start: 0.5rem;
    color: var(--global-text-color);
  }

  d-article .rlcr-figure:has(+ .rlcr-figure-data) {
    margin-block-end: 0.5rem;
  }

  d-article .rlcr-figure-data[open] > summary {
    margin-block-end: 0.75rem;
  }
---

<section class="rlcr-summary" aria-labelledby="tl-dr" markdown="1">

## TL;DR {#tl-dr}

- **Pretrained models report very high confidence, but that confidence is only weakly related to correctness.** Across four checkpoints, mean stated confidence is between 95.6% and 98.3%, while strict accuracy ranges from 10.0% to 44.6%.
- **Before training, the Brier reward mostly adds a correctness-like signal.** On the same saved responses, GRPO and RLCR advantages remain highly correlated (0.979–0.994); sign flips are uncommon.
- **RLCR changes confidence differently across models.** All four RLCR checkpoints have lower ECE than their GRPO counterparts. Their ability to rank correct answers by confidence changes by different amounts.
- **Calibration and discrimination can move independently.** Both Qwen models have lower ECE and AUROC near chance. Gemma improves on both measures. R1-Distill’s ECE falls slightly and its AUROC decreases.

</section>

## Introduction: When Confidence Becomes Part of the Reward {#introduction}

Language models can give an answer and report that they are highly confident in it. But a high confidence score does not guarantee that the answer is correct. A model may report 98% confidence and still make a mistake.

This matters because confidence is potentially useful. It could help a system decide when to attempt another solution, when to ask for help, or which answers are reliable enough to use. It could also become part of the learning signal during reinforcement learning.

Prior work has tested whether language models can judge their own answers <d-cite key="kadavath2022language"></d-cite> and express uncertainty in their written responses <d-cite key="lin2205teaching"></d-cite>.

Most correctness-based reinforcement-learning setups reward a response according to whether its final answer is correct. The model’s stated confidence does not directly determine that reward. Confidence-aware reinforcement learning changes this: the reward also considers how closely the model’s confidence matches the correctness of its answer.

This creates a question that is easy to overlook:

**If we reward a model for expressing confidence that matches correctness, does it learn to recognize when it is right and when it is wrong—or does it simply learn to change the confidence scores it reports?**

The answer is not obvious. Models enter reinforcement learning with different confidence distributions. Some may assign high confidence to almost every answer. Others may produce a wider range of scores. Even when two models have similar average confidence, one may assign higher confidence to correct answers while the other gives nearly identical scores to correct and incorrect answers.

These differences can affect the reward and the relative advantages produced by the same confidence-aware objective. They may also affect how confidence changes during training.

We investigate three questions:

1.  **What confidence behaviour do pretrained models bring into reinforcement learning?** We measure average confidence, calibration, format validity, and the relationship between confidence and correctness.
2.  **What does confidence change in the learning signal?** We score the same saved responses under GRPO and RLCR and compare the resulting rewards and advantages.
3.  **What do models learn after training?** We compare their final reasoning accuracy, calibration, and ability to distinguish correct answers from incorrect ones.

Our results reveal a distinction between two outcomes that are often treated as interchangeable. A model can become better calibrated without becoming better at assigning higher confidence to correct answers than to incorrect ones. We find this behaviour in the trained Qwen checkpoint, while Gemma improves on both measures.

The central message is therefore not simply that RLCR helps or hurts reasoning performance. It is that **the effect of confidence-aware reinforcement learning depends on which aspect of confidence we measure.**

## What Changes When We Reward Confidence? {#what-changes-when-we-reward-confidence}

### GRPO: Learning from Correctness {#grpo-learning-from-correctness}

Group Relative Policy Optimization (GRPO) uses rewards from responses to the same question to estimate a baseline <d-cite key="shao2024deepseekmath"></d-cite>. In our setup, a model generates multiple responses to each question and receives a reward for each response.

Let $$z_i=1$$ when response $$i$$ is correct and $$z_i=0$$ otherwise. The unweighted correctness term is

$$
R_i^{\mathrm{correct}} = z_i.
$$

A correct response receives a reward of one; an incorrect response receives zero. The reward is then converted into a group-relative advantage. In the training configuration used here, rewards are centered by subtracting the group mean:

$$
A_i = R_i - \frac{1}{|g|}\sum_{j\in g} R_j,
$$

where $$R_i$$ is the combined reward and $$g$$ is the group of responses generated for the same question.

A positive advantage encourages the policy to increase the likelihood of a response. A negative advantage encourages it to decrease that likelihood.

The important point is that the main correctness reward does not distinguish between two responses that have the same correctness label. A correct answer receives the same correctness reward whether the model reports 60% confidence or 99% confidence.

### RLCR: Adding a Confidence Reward {#rlcr-adding-a-confidence-reward}

Damani et al. introduced Reinforcement Learning with Calibration Rewards (RLCR), adding a Brier-based confidence term to the correctness reward <d-cite key="damani2026beyond"></d-cite>.

Let $$q_i\in[0,1]$$ be the model’s stated confidence. The Brier-style reward used in our implementation is

$$
B_i = 1 - (q_i-z_i)^2.
$$

This reward is one minus the binary Brier score <d-cite key="glenn1950verification"></d-cite>. For a fixed answer, its expected value is highest when the stated confidence equals the probability that the answer is correct <d-cite key="gneiting2007strictly"></d-cite>.

For example, if the model reports 98% confidence:

- A correct answer receives a Brier reward of $$1-(0.98-1)^2=0.9996$$.
- An incorrect answer receives a Brier reward of $$1-(0.98-0)^2=0.0396$$.

The same confidence score therefore produces very different Brier rewards depending on whether the answer is correct.

The reward is not used in isolation. Our implementation combines format, correctness, Brier, mean-confidence, and one-or-zero terms. The difference between the two training conditions is the weight assigned to the Brier reward: it is $$10^{-5}$$ in GRPO and $$0.5$$ in RLCR. The other reward weights remain the same.

For format-invalid responses, the format and Brier terms are zero. Invalid responses also count as incorrect under strict accuracy.

### Why the Starting Policy Matters {#why-the-starting-policy-matters}

A reward function does not operate independently of the policy that generates the responses. It is applied to the responses and confidence scores produced by the current model.

Consider two models that both report an average confidence of 95%. One may assign 98% confidence to correct answers and 90% to incorrect answers. The other may assign 95% to both. Their average confidence is identical, but their confidence scores carry different information about correctness.

Group composition also matters. Advantages are calculated relative to other responses to the same question. The effect of adding a confidence reward can therefore depend on whether a group contains all-correct responses, all-incorrect responses, or a mixture.

For these reasons, we measure more than average confidence. We examine confidence by correctness, confidence variation within groups, and the advantage changes produced by the additional reward.

## Experimental Setup {#experimental-setup}

<details markdown="1">
<summary>View models, training configuration, and metrics</summary>

We first evaluate four pretrained checkpoints:

| Model           | Checkpoint                                  |
|-----------------|---------------------------------------------|
| Qwen2.5-1.5B    | `Qwen/Qwen2.5-1.5B-Instruct`                |
| Gemma-3-1B      | `google/gemma-3-1b-it`                      |
| Qwen2.5-3B      | `Qwen/Qwen2.5-3B-Instruct`                  |
| R1-Distill-1.5B | `deepseek-ai/DeepSeek-R1-Distill-Qwen-1.5B` |

The model reports describe Qwen2.5 <d-cite key="qwen2025qwen25technicalreport"></d-cite>, Gemma 3 <d-cite key="gemmateam2025gemma3technicalreport"></d-cite>, and the distilled DeepSeek-R1 checkpoints <d-cite key="guo2025deepseek"></d-cite>.

The pretrained comparison uses the GSM8K test set <d-cite key="cobbe2021training"></d-cite>, containing 1,319 questions. We sample 16 responses per question at temperature 0.7, giving 21,104 responses per checkpoint. The evaluation prompt asks the model to produce an answer and a confidence score between zero and one inside a `<confidence>` tag.

We train all four checkpoints with both GRPO and RLCR: Qwen2.5-1.5B, Gemma-3-1B, Qwen2.5-3B, and R1-Distill-1.5B.

A response that fails the required output-format check counts as incorrect for strict accuracy. Confidence metrics are computed only for responses with valid formatting and a parseable confidence score. This distinction is important because format validity differs substantially across the pretrained checkpoints.

Each GRPO/RLCR pair starts from the same base checkpoint and uses seed 43. This gives eight training runs across four checkpoints and two reward conditions.

| Setting                                 | Value                                                                                      |
|-----------------------------------------|-----------------------|
| Training data                           | 3,000 questions sampled from the GSM8K training split                                      |
| Training budget                         | 184 updates                                                                                |
| Responses per prompt                    | 8                                                                                          |
| Sampling temperature                    | 0.7                                                                                        |
| Maximum completion length               | 1,024 tokens                                                                               |
| Advantage                               | Reward minus the group mean                                                                |
| Reward scaling                          | `scale_rewards: false`                                                                     |
| GRPO format weight                      | 0.5                                                                                        |
| GRPO correctness weight                 | 0.5                                                                                        |
| GRPO Brier weight                       | $$10^{-5}$$                                                                                  |
| RLCR Brier weight                       | 0.5                                                                                        |
| Mean-confidence and one-or-zero weights | $$10^{-5}$$ in both methods                                                                  |
| Reference KL penalty                    | 0 in both methods                                                                          |
| Final evaluation                        | 1,319 GSM8K test questions, 16 responses per question, temperature 0.7, up to 2,048 tokens |

The training curves use rollouts generated during training, so the questions change along the curves. We also evaluate on a fixed 200-question subset at updates 50, 100, and 150. The final comparison uses all 1,319 test questions.

There is one training seed per model and method. The confidence intervals reported for final test metrics measure variation across test questions for these saved checkpoints; they do not measure variation across independent training runs.

We report metrics that capture different aspects of performance and confidence.

| Metric              | What it measures                                                                  |
|---------------------|--------------|
| Strict accuracy     | Fraction of all responses that are correct; format failures count as wrong        |
| Valid-only accuracy | Accuracy among responses that pass the format check                               |
| Format validity     | Fraction of responses that follow the required format                             |
| ECE                 | Difference between stated confidence and observed accuracy across confidence bins |
| Brier score         | Mean squared error between confidence and correctness                             |
| Confidence AUROC    | How well confidence ranks correct answers above incorrect answers                 |
| Pass@16             | Probability of obtaining at least one correct answer across 16 attempts           |

Two distinctions are especially important:

- **Calibration:** When a model reports 80% confidence, are approximately 80% of those answers correct?
- **Discrimination:** Does the model assign higher confidence to correct answers than to incorrect answers?

A model can be calibrated on average without being good at ranking its individual answers by reliability. Reliability curves and ROC curves assess these distinct properties <d-cite key="dimitriadis2024evaluating"></d-cite>. We report expected calibration error (ECE) <d-cite key="guo2017calibration"></d-cite> alongside confidence AUROC.

For confidence intervals, the evaluation uses 1,000 question-level bootstrap resamples and 95% percentile intervals. ECE depends on how confidence scores are binned <d-cite key="nixon2019measuring"></d-cite>. We use ten equal-width bins and apply the same procedure to every checkpoint. The implementation assigns confidence scores of exactly 0.3, 0.6, and 0.7 to the preceding bin. AUROC treats correctness as the positive class and stated confidence as the score.

</details>

## Before Reinforcement Learning: What Do Models Know About Their Own Confidence? {#before-reinforcement-learning}

### Pretrained Models Start Highly Confident {#models-start-highly-confident}

The first observation is that all four checkpoints concentrate their confidence near the top of the scale. Their mean stated confidence ranges from 95.6% to 98.3%.

However, strict accuracy is much lower. It ranges from 10.0% for Gemma to 44.6% for Qwen2.5-3B.

The confidence gap is calculated within the format-valid subset: mean confidence minus valid-only accuracy. Strict accuracy, by contrast, counts format-invalid responses as incorrect. ECE, Brier, and AUROC are also calculated on valid responses.

Gemma has the largest valid-only confidence gap, at 61.8 percentage points. R1-Distill has the smallest gap, at 29.0 points. The models also differ in format compliance: Qwen2.5-3B produces valid responses 95.8% of the time, while Gemma does so for only 27.5% of its sampled responses.

The confidence gaps are consistent with prior work reporting overconfidence in verbalized estimates across models and tasks <d-cite key="xiong2024can"></d-cite>.

The key observation is not simply that the models are overconfident. It is that their confidence distributions are concentrated near one despite large differences in answer correctness and format validity.

<figure class="rlcr-figure">
<img src="{{ '/assets/img/2027-04-30-when-confidence-becomes-a-reward/pretrained/fig1a_accuracy_vs_confidence.png' | relative_url }}" alt="Strict accuracy and mean stated confidence across four pretrained checkpoints." width="729" loading="lazy">
<figcaption>
<strong>Figure 1.</strong> Pretrained confidence and accuracy across the four checkpoints. Accuracy counts format-invalid responses as incorrect; confidence metrics use valid responses.
</figcaption>
</figure>

<details class="rlcr-figure-data" markdown="1">
<summary>View pretrained accuracy and confidence data</summary>

| Model           | Strict accuracy | Mean confidence | Valid-only confidence gap |   ECE | Brier | AUROC | Format validity |
|-----------------|----------------:|----------------:|--------------------------:|------:|------:|------:|----------------:|
| Qwen2.5-1.5B    |           0.382 |           0.956 |                     0.490 | 0.491 | 0.489 | 0.572 |           81.9% |
| Gemma-3-1B      |           0.100 |           0.983 |                     0.618 | 0.618 | 0.612 | 0.524 |           27.5% |
| Qwen2.5-3B      |           0.446 |           0.981 |                     0.515 | 0.516 | 0.510 | 0.591 |           95.8% |
| R1-Distill-1.5B |           0.267 |           0.957 |                     0.290 | 0.295 | 0.306 | 0.550 |           40.1% |

</details>

### Confidence Weakly Distinguishes Correct Answers {#confidence-weakly-distinguishes-correct-answers}

Average confidence alone does not tell us whether confidence is useful for identifying correct answers. We therefore compare confidence on correct and incorrect responses.

The differences are small. Wrong answers still receive mean confidence between 0.930 and 0.981. The AUROC values range from 0.524 to 0.591, relatively close to the chance baseline of 0.5.

In other words, the confidence score provides only a weak ranking signal for distinguishing correct answers from incorrect ones in these pretrained checkpoints.

<figure class="rlcr-figure">
<img src="{{ '/assets/img/2027-04-30-when-confidence-becomes-a-reward/pretrained/fig1c_confidence_by_correctness.png' | relative_url }}" alt="Confidence distributions for correct and incorrect answers across pretrained checkpoints." width="729" loading="lazy">
<figcaption>
<strong>Figure 2.</strong> Stated confidence on correct and incorrect responses among format-valid outputs. The distributions overlap substantially across all four checkpoints.
</figcaption>
</figure>

<details class="rlcr-figure-data" markdown="1">
<summary>View pretrained confidence by answer correctness</summary>

| Model           | Confidence on correct answers | Confidence on incorrect answers | Difference | Confidence AUROC |
|-----------------|------------------------------:|--------------------------------:|-----------:|-----------------:|
| Qwen2.5-1.5B    |                         0.971 |                           0.943 |      0.028 |            0.572 |
| Gemma-3-1B      |                         0.986 |                           0.981 |      0.005 |            0.524 |
| Qwen2.5-3B      |                         0.992 |                           0.971 |      0.021 |            0.591 |
| R1-Distill-1.5B |                         0.970 |                           0.930 |      0.039 |            0.550 |

</details>

This gives us the starting point for the reward comparison: the models generally report high confidence, but that confidence is not very informative about whether an individual answer is correct.

The next question is what happens when we make this confidence score part of the reward.

## What Does Confidence Change in the Learning Signal? {#what-does-confidence-change-in-the-learning-signal}

### Comparing GRPO and RLCR on the Same Responses {#matched-reward-and-advantage-comparison}

Before training the models, we can isolate the immediate effect of the reward change. We take the same saved responses and score them under both GRPO and RLCR.

For this matched comparison, we split the 16 responses for each question into two groups of eight and truncate replies at 1,024 tokens. This matches the rollout group size and completion limit used during training.

In the implementation:

- GRPO assigns weight 0.5 to format and 0.5 to correctness.
- RLCR uses the same weights but raises the Brier reward weight from $$10^{-5}$$ to 0.5.
- The mean-confidence and one-or-zero terms have weight $$10^{-5}$$ in both methods.
- Format and Brier terms are zero for format-invalid responses.
- Advantages are centered by subtracting the mean reward within each group, without standard-deviation scaling.

The resulting advantages are strongly correlated across methods.

The sign-flip rate is calculated only among responses for which both methods assign a nonzero advantage. The zero-to-nonzero rate is calculated across all responses. A value is treated as zero when its absolute magnitude is at most 0.0001.

The advantage correlation ranges from 0.979 to 0.994. Sign flips are uncommon, occurring in 0.9–3.0% of eligible responses.

This suggests that adding the Brier reward mostly changes the magnitude of the learning signal while preserving its direction. It does not usually turn a response that was being encouraged into one that is being discouraged, or vice versa.

<figure class="rlcr-figure">
<img src="{{ '/assets/img/2027-04-30-when-confidence-becomes-a-reward/training/fig3b_advantage_scatter_validity.png' | relative_url }}" alt="GRPO versus RLCR advantages for four models, with markers for correct, incorrect but format-valid, and format-invalid responses." width="729" loading="lazy">
<figcaption>
<strong>Figure 3.</strong> GRPO and RLCR advantages on identical saved responses. Green dots mark correct answers, red dots mark incorrect answers that pass the format check, and gray crosses mark responses that fail it. The dashed line marks equal advantages.
</figcaption>
</figure>

<details class="rlcr-figure-data" markdown="1">
<summary>View reward and advantage comparison data</summary>

| Model           | Advantage correlation | Mean absolute advantage change | Sign-flip rate | Zero-to-nonzero rate |
|-----------------|----------------------:|-------------------------------:|---------------:|---------------------:|
| Qwen2.5-1.5B    |                 0.979 |                          0.158 |           3.0% |                 9.3% |
| Gemma-3-1B      |                 0.985 |                          0.063 |           0.9% |                 0.6% |
| Qwen2.5-3B      |                 0.981 |                          0.152 |           1.1% |                11.5% |
| R1-Distill-1.5B |                 0.994 |                          0.152 |           1.1% |                 0.6% |

</details>

### Why the Initial Brier Signal Resembles Correctness {#why-the-initial-brier-signal-resembles-correctness}

Why does a reward that includes confidence initially behave so much like a correctness signal?

The answer is in the pretrained confidence distributions. All four checkpoints usually report confidence close to one. When $$q_i$$ is close to one, the Brier reward

$$
B_i=1-(q_i-z_i)^2
$$

is close to one for a correct answer and close to zero for an incorrect answer.

In mixed groups, the centered correctness contribution explains 92.8–99.5% of the variance in the centered Brier contribution across the four models. For Qwen2.5-3B, the share is 96.4%.

This means that, before training, the Brier reward is largely reinforcing the distinction between correct and incorrect responses. The confidence values themselves add less variation than we might expect from a confidence-aware objective.

This is an important qualification: the result describes the learning signal on the saved pretrained responses. It does not mean that confidence will remain uninformative after the policy begins to change.

<figure class="rlcr-figure">
<img src="{{ '/assets/img/2027-04-30-when-confidence-becomes-a-reward/training/fig3f_advantage_decomposition.png' | relative_url }}" alt="Centered reward contributions show strong alignment between the Brier and correctness contributions in mixed groups." width="729" loading="lazy">
<figcaption>
<strong>Figure 4.</strong> Decomposition of the initial advantage change by rollout group type. In mixed groups, the centered Brier contribution closely tracks the centered correctness contribution.
</figcaption>
</figure>

<details class="rlcr-figure-data" markdown="1">
<summary>View reward contributions by rollout group</summary>

| Model | Group type | Groups | Format | Correctness | Brier |
| --- | --- | --- | --- | --- | --- |
| Qwen2.5-1.5B | All correct | 45 | 0.000 | 0.000 | 0.006 |
| Qwen2.5-1.5B | All incorrect | 490 | 0.150 | 0.000 | 0.039 |
| Qwen2.5-1.5B | Mixed | 2,103 | 0.124 | 0.195 | 0.189 |
| Gemma-3-1B | All correct | 3 | 0.000 | 0.000 | 0.001 |
| Gemma-3-1B | All incorrect | 1,681 | 0.111 | 0.000 | 0.005 |
| Gemma-3-1B | Mixed | 954 | 0.192 | 0.165 | 0.164 |
| Qwen2.5-3B | All correct | 179 | 0.000 | 0.000 | 0.001 |
| Qwen2.5-3B | All incorrect | 347 | 0.043 | 0.000 | 0.029 |
| Qwen2.5-3B | Mixed | 2,112 | 0.035 | 0.191 | 0.185 |
| R1-Distill-1.5B | All correct | 2 | 0.000 | 0.000 | 0.000 |
| R1-Distill-1.5B | All incorrect | 595 | 0.155 | 0.000 | 0.017 |
| R1-Distill-1.5B | Mixed | 2,041 | 0.211 | 0.191 | 0.191 |

**Alignment with correctness in mixed groups**

| Model | Variance in centered Brier contribution explained by correctness |
| --- | --- |
| Qwen2.5-1.5B | 92.8% |
| Gemma-3-1B | 99.5% |
| Qwen2.5-3B | 96.4% |
| R1-Distill-1.5B | 97.9% |

</details>

### Group Composition Matters {#group-composition-matters}

The effect of a reward also depends on the responses that appear together in a group.

| Model           | All-correct groups | All-incorrect groups | Mixed groups |
|-----------------|-------------------:|---------------------:|-------------:|
| Qwen2.5-1.5B    |               1.7% |                18.6% |        79.7% |
| Gemma-3-1B      |               0.1% |                63.7% |        36.2% |
| Qwen2.5-3B      |               6.8% |                13.2% |        80.1% |
| R1-Distill-1.5B |               0.1% |                22.6% |        77.4% |

Nearly 64% of Gemma’s groups are all incorrect, compared with 13–23% for the other models. Gemma also has the smallest mean absolute advantage change.

In an all-incorrect group, the correctness reward alone cannot distinguish responses by correctness because every response is wrong. Format compliance can still create differences in the training reward. In a mixed group, correctness already provides a relative signal, and the Brier reward initially aligns closely with it.

The group-level analysis therefore helps explain why the same reward change produces different advantage magnitudes across models.

The main lesson from the offline comparison is that the Brier reward initially behaves largely like an additional correctness signal. But this is only the starting point. We next examine how the confidence distributions change as the models train.

## What Happens During Training? {#what-happens-during-training}

### Confidence Evolves Differently Across Models {#confidence-evolves-differently-across-models}

Under GRPO, mean confidence stays high in all four training runs. Under RLCR, mean confidence decreases in all four models, with different changes in the spread of their scores.

The models develop visibly different confidence distributions.

- **Qwen2.5-1.5B** moves toward a narrow distribution around 0.80. Its confidence standard deviation over the last ten updates is 0.021, and its mean confidence differs by just 0.004 between correct and incorrect training responses.
- **Qwen2.5-3B** settles near 0.90 under RLCR, with a confidence standard deviation of 0.016 over the last ten updates. Under GRPO it ends near 1.00.
- **Gemma** moves toward a broader distribution around 0.5. Its mean confidence is 0.095 higher on correct than incorrect training responses.
- **R1-Distill** lowers its mean confidence more gradually and increases the spread of its confidence scores.

These are training-rollout measurements, not fixed-test-set measurements. The questions sampled during training change from update to update.

<figure class="rlcr-figure">
<img src="{{ '/assets/img/2027-04-30-when-confidence-becomes-a-reward/training/fig4_confidence_during_training.png' | relative_url }}" alt="Mean confidence, confidence gap, and format validity during training." width="729" loading="lazy">
<figcaption>
<strong>Figure 5.</strong> Confidence and format validity on training rollouts. Thin lines show individual updates; thick lines show a nine-update moving average. One seed per method.
</figcaption>
</figure>

<details class="rlcr-figure-data" markdown="1">
<summary>View confidence, accuracy, and format validity during training</summary>

Arrows show means over the first and last ten updates.

| Model | Method | Mean confidence | Confidence standard deviation | Confidence on correct minus incorrect |
| --- | --- | --- | --- | --- |
| Gemma-3-1B | GRPO | 0.985 → 1.000 | 0.041 → 0.001 | 0.008 → 0.000 |
| Gemma-3-1B | RLCR | 0.982 → 0.497 | 0.043 → 0.118 | 0.008 → 0.095 |
| Qwen2.5-1.5B | GRPO | 0.955 → 0.933 | 0.116 → 0.098 | 0.027 → -0.003 |
| Qwen2.5-1.5B | RLCR | 0.960 → 0.799 | 0.103 → 0.021 | 0.027 → 0.004 |
| Qwen2.5-3B | GRPO | 0.984 → 1.000 | 0.069 → 0.010 | 0.019 → 0.005 |
| Qwen2.5-3B | RLCR | 0.986 → 0.900 | 0.061 → 0.016 | 0.014 → 0.004 |
| R1-Distill-1.5B | GRPO | 0.961 → 0.954 | 0.115 → 0.115 | 0.016 → 0.033 |
| R1-Distill-1.5B | RLCR | 0.960 → 0.888 | 0.116 → 0.200 | 0.011 → 0.049 |

| Model | Method | Confidence gap |
| --- | --- | --- |
| Gemma-3-1B | GRPO | 0.569 → 0.465 |
| Gemma-3-1B | RLCR | 0.575 → -0.108 |
| Qwen2.5-1.5B | GRPO | 0.381 → 0.076 |
| Qwen2.5-1.5B | RLCR | 0.377 → -0.082 |
| Qwen2.5-3B | GRPO | 0.398 → 0.083 |
| Qwen2.5-3B | RLCR | 0.389 → -0.026 |
| R1-Distill-1.5B | GRPO | 0.254 → 0.110 |
| R1-Distill-1.5B | RLCR | 0.260 → 0.047 |

| Model | Method | Strict rollout accuracy, first 10 → last 10 updates | Format validity, first 10 → last 10 updates |
| --- | --- | --- | --- |
| Gemma-3-1B | GRPO | 0.182 → 0.510 | 0.429 → 0.953 |
| Gemma-3-1B | RLCR | 0.178 → 0.586 | 0.435 → 0.967 |
| Qwen2.5-1.5B | GRPO | 0.496 → 0.855 | 0.859 → 0.998 |
| Qwen2.5-1.5B | RLCR | 0.507 → 0.878 | 0.867 → 0.997 |
| Qwen2.5-3B | GRPO | 0.570 → 0.915 | 0.971 → 0.999 |
| Qwen2.5-3B | RLCR | 0.581 → 0.925 | 0.972 → 0.998 |
| R1-Distill-1.5B | GRPO | 0.283 → 0.780 | 0.396 → 0.924 |
| R1-Distill-1.5B | RLCR | 0.283 → 0.776 | 0.398 → 0.921 |

</details>

### Reasoning and Format Validity {#reasoning-and-format-validity}

Strict accuracy on training rollouts rises in all eight runs. Format validity also improves substantially.

These trends describe the sampled training rollouts. We use the full 1,319-question test set for the final comparison.

The confidence trajectories already suggest that RLCR does not produce one universal confidence behaviour. The final evaluation lets us ask whether these changes correspond to better reasoning performance, better calibration, or better discrimination.

## What Do Models Learn After Training? {#what-do-models-learn-after-training}

### Does RLCR Improve Final Reasoning Performance? {#final-reasoning-performance}

We evaluate the base and final checkpoints on the same 1,319 GSM8K test questions. Strict accuracy counts format failures as incorrect. Valid-only accuracy measures correctness among responses that pass the format check.

In these runs, RLCR increases single-sample strict accuracy by 1.9 percentage points for Qwen2.5-1.5B and 3.0 points for Gemma. Qwen2.5-3B reaches 84.3% with RLCR and 84.1% with GRPO. The paired difference is about +0.12 points, and the intervals for both Qwen2.5-3B and R1-Distill include zero.

<figure class="rlcr-figure">
<img src="{{ '/assets/img/2027-04-30-when-confidence-becomes-a-reward/training/fig8_final_accuracy.png' | relative_url }}" alt="Base, GRPO, and RLCR final strict accuracy with paired RLCR minus GRPO differences." width="729" loading="lazy">
<figcaption>
<strong>Figure 6.</strong> Final strict accuracy on the 1,319-question GSM8K test set. Error bars show 95% question-bootstrap intervals for the saved checkpoints; there is one training seed per method and model.
</figcaption>
</figure>

<details class="rlcr-figure-data" markdown="1">
<summary>View final accuracy and paired differences</summary>

| Model | Method | Strict sampled accuracy (95% question-bootstrap interval) | Valid-only accuracy | Greedy strict accuracy | Format validity |
| --- | --- | --- | --- | --- | --- |
| Qwen2.5-1.5B | Base | 0.382 \[0.368, 0.396\] | 0.466 | 0.440 | 81.9% |
| Qwen2.5-1.5B | GRPO | 0.732 \[0.713, 0.749\] | 0.734 | 0.744 | 99.7% |
| Qwen2.5-1.5B | RLCR | 0.751 \[0.732, 0.769\] | 0.754 | 0.764 | 99.6% |
| Gemma-3-1B | Base | 0.100 \[0.092, 0.109\] | 0.365 | 0.111 | 27.5% |
| Gemma-3-1B | GRPO | 0.512 \[0.491, 0.533\] | 0.524 | 0.516 | 97.8% |
| Gemma-3-1B | RLCR | 0.542 \[0.520, 0.564\] | 0.551 | 0.544 | 98.2% |
| Qwen2.5-3B | Base | 0.446 \[0.431, 0.461\] | 0.466 | 0.484 | 95.8% |
| Qwen2.5-3B | GRPO | 0.841 \[0.826, 0.857\] | 0.842 | 0.855 | 99.9% |
| Qwen2.5-3B | RLCR | 0.843 \[0.827, 0.859\] | 0.843 | 0.843 | 99.9% |
| R1-Distill-1.5B | Base | 0.267 \[0.257, 0.277\] | 0.666 | 0.481 | 40.1% |
| R1-Distill-1.5B | GRPO | 0.747 \[0.730, 0.765\] | 0.772 | 0.746 | 96.8% |
| R1-Distill-1.5B | RLCR | 0.752 \[0.736, 0.770\] | 0.774 | 0.759 | 97.2% |

**Paired strict accuracy differences**

| Model | RLCR − GRPO | 95% question-bootstrap interval (percentage points) |
| --- | --- | --- |
| Qwen2.5-1.5B | +1.900 percentage points | \[+1.118, +2.725\] |
| Gemma-3-1B | +2.957 percentage points | \[+1.701, +4.199\] |
| Qwen2.5-3B | +0.118 percentage points | \[-0.559, +0.777\] |
| R1-Distill-1.5B | +0.540 percentage points | \[-0.005, +1.128\] |

</details>

### Calibration Is Not the Same as Discrimination {#calibration-is-not-discrimination}

The most important difference between the final checkpoints appears when we compare ECE and confidence AUROC.

All four RLCR checkpoints have lower ECE than their GRPO counterparts. The changes in AUROC range from a decrease for R1-Distill to a large increase for Gemma.

The model-by-model results make the distinction clear.

**Qwen2.5-1.5B.**

Qwen’s ECE falls from 0.205 to 0.043. Its confidence AUROC, however, remains near 0.5, moving from 0.521 to 0.512.

The final RLCR checkpoint gives correct answers a mean confidence of 0.799 and incorrect answers a mean confidence of 0.792. These values are almost identical.

Qwen’s confidence becomes better calibrated on average, but it still provides little information for ranking individual answers by correctness.

**Gemma: better calibration and better discrimination.**

Gemma’s ECE falls from 0.475 to 0.096, while its AUROC rises from 0.503 to 0.734.

Its final RLCR checkpoint gives correct answers a mean confidence of 0.533 and incorrect answers a mean confidence of 0.429. Unlike Qwen, Gemma develops a clearer separation between correct and incorrect responses.

This is the largest improvement in confidence discrimination among the four trained models.

**Qwen2.5-3B.** ECE falls from 0.158 to 0.056. AUROC rises from 0.501 to 0.509, with a paired increase of 0.008, and remains close to chance. The final RLCR checkpoint gives correct and incorrect answers mean confidence scores of 0.901 and 0.895.

**R1-Distill: a small calibration change and lower discrimination.**

R1-Distill’s ECE changes from 0.178 to 0.168. Its AUROC decreases from 0.616 to 0.582, and its Brier score changes from 0.201 to 0.206.

For R1-Distill, the small ECE improvement accompanies a decrease in confidence ranking quality.

<figure class="rlcr-figure">
<img src="{{ '/assets/img/2027-04-30-when-confidence-becomes-a-reward/training/fig9_calibration_vs_accuracy.png' | relative_url }}" alt="Final calibration and discrimination metrics for base, GRPO, and RLCR checkpoints." width="729" loading="lazy">
<figcaption>
<strong>Figure 7.</strong> Final accuracy, calibration, and discrimination across the four models. ECE and AUROC capture different aspects of confidence. One training seed per model and method.
</figcaption>
</figure>

<details class="rlcr-figure-data" markdown="1">
<summary>View final calibration, discrimination, and accuracy data</summary>

| Model | Method | Strict accuracy | ECE (95% interval) | Brier score | Confidence AUROC (95% interval) |
| --- | --- | --- | --- | --- | --- |
| Qwen2.5-1.5B | Base | 0.382 | 0.491 \[0.475, 0.507\] | 0.489 | 0.572 \[0.563, 0.581\] |
| Qwen2.5-1.5B | GRPO | 0.732 | 0.205 \[0.188, 0.224\] | 0.240 | 0.521 \[0.510, 0.532\] |
| Qwen2.5-1.5B | RLCR | 0.751 | 0.043 \[0.026, 0.062\] | 0.186 | 0.512 \[0.507, 0.517\] |
| Gemma-3-1B | Base | 0.100 | 0.618 \[0.591, 0.642\] | 0.612 | 0.524 \[0.511, 0.538\] |
| Gemma-3-1B | GRPO | 0.512 | 0.475 \[0.454, 0.496\] | 0.475 | 0.503 \[0.502, 0.505\] |
| Gemma-3-1B | RLCR | 0.542 | 0.096 \[0.081, 0.110\] | 0.215 | 0.734 \[0.717, 0.749\] |
| Qwen2.5-3B | Base | 0.446 | 0.516 \[0.501, 0.532\] | 0.510 | 0.591 \[0.584, 0.597\] |
| Qwen2.5-3B | GRPO | 0.841 | 0.158 \[0.142, 0.173\] | 0.158 | 0.501 \[0.500, 0.503\] |
| Qwen2.5-3B | RLCR | 0.843 | 0.056 \[0.040, 0.072\] | 0.134 | 0.509 \[0.504, 0.515\] |
| R1-Distill-1.5B | Base | 0.267 | 0.295 \[0.275, 0.315\] | 0.306 | 0.550 \[0.537, 0.564\] |
| R1-Distill-1.5B | GRPO | 0.747 | 0.178 \[0.162, 0.194\] | 0.201 | 0.616 \[0.601, 0.631\] |
| R1-Distill-1.5B | RLCR | 0.752 | 0.168 \[0.153, 0.182\] | 0.206 | 0.582 \[0.565, 0.599\] |

**Paired differences**

| Model | Metric | RLCR − GRPO | 95% paired question-bootstrap interval |
| --- | --- | --- | --- |
| Qwen2.5-1.5B | ECE | -0.162 | \[-0.171, -0.154\] |
| Gemma-3-1B | ECE | -0.379 | \[-0.408, -0.349\] |
| Qwen2.5-3B | ECE | -0.101 | \[-0.108, -0.094\] |
| R1-Distill-1.5B | ECE | -0.010 | \[-0.019, -0.002\] |
| Qwen2.5-1.5B | Brier score | -0.054 | \[-0.061, -0.046\] |
| Gemma-3-1B | Brier score | -0.260 | \[-0.280, -0.238\] |
| Qwen2.5-3B | Brier score | -0.023 | \[-0.030, -0.017\] |
| R1-Distill-1.5B | Brier score | +0.005 | \[-0.002, +0.011\] |
| Qwen2.5-1.5B | AUROC | -0.008 | \[-0.020, +0.002\] |
| Gemma-3-1B | AUROC | +0.231 | \[+0.214, +0.246\] |
| Qwen2.5-3B | AUROC | +0.008 | \[+0.002, +0.013\] |
| R1-Distill-1.5B | AUROC | -0.034 | \[-0.047, -0.020\] |

</details>

The confidence distributions for correct and incorrect answers show this contrast.

<figure class="rlcr-figure">
<img src="{{ '/assets/img/2027-04-30-when-confidence-becomes-a-reward/training/fig12_final_confidence_by_correctness.png' | relative_url }}" alt="Final confidence on correct and incorrect answers for base, GRPO, and RLCR checkpoints." width="729" loading="lazy">
<figcaption>
<strong>Figure 8.</strong> Stated confidence by answer correctness. Gemma develops a larger separation under RLCR. Both Qwen models retain similar scores for correct and incorrect answers.
</figcaption>
</figure>

<details class="rlcr-figure-data" markdown="1">
<summary>View final confidence by answer correctness</summary>

| Model | Method | Confidence when correct | Confidence when incorrect |
| --- | --- | --- | --- |
| Qwen2.5-1.5B | Base | 0.971 | 0.943 |
| Qwen2.5-1.5B | GRPO | 0.930 | 0.917 |
| Qwen2.5-1.5B | RLCR | 0.799 | 0.792 |
| Gemma-3-1B | Base | 0.986 | 0.981 |
| Gemma-3-1B | GRPO | 1.000 | 0.997 |
| Gemma-3-1B | RLCR | 0.533 | 0.429 |
| Qwen2.5-3B | Base | 0.992 | 0.971 |
| Qwen2.5-3B | GRPO | 1.000 | 0.999 |
| Qwen2.5-3B | RLCR | 0.901 | 0.895 |
| R1-Distill-1.5B | Base | 0.970 | 0.930 |
| R1-Distill-1.5B | GRPO | 0.955 | 0.886 |
| R1-Distill-1.5B | RLCR | 0.894 | 0.818 |

</details>

This is the central finding of our study: **reducing calibration error does not necessarily make confidence more useful for distinguishing correct answers from incorrect ones.**

### What Happens Across Multiple Attempts? {#what-happens-across-multiple-attempts}

The single-sample accuracy gains for Qwen2.5-1.5B and Gemma do not translate into a clear pass@16 improvement.

All four paired 95% intervals include zero:

- Qwen2.5-1.5B: \[-0.682, +1.440\] percentage points.
- Gemma: \[-2.352, +1.442\] percentage points.
- Qwen2.5-3B: \[-1.213, +0.607\] percentage points.
- R1-Distill: \[-0.682, +1.137\] percentage points.

Thus, the observed single-sample accuracy differences do not establish an improvement in the probability of finding at least one correct response across 16 attempts.

## Does Initial Confidence Predict RLCR Behaviour? {#does-initial-confidence-predict-rlcr-behaviour}

### Initial Measurements Do Not Rank Final Outcomes {#initial-measurements-do-not-rank-final-outcomes}

One possible expectation is that models with the largest initial confidence problems—or the largest initial changes in advantage—would benefit most from RLCR.

Our results do not support such a simple relationship.

| Model | Initial mean absolute advantage change | Initial within-group confidence std | Base format validity | Base AUROC | Accuracy change | ECE change | AUROC change |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Qwen2.5-1.5B | 0.158 | 0.062 | 81.9% | 0.572 | +1.9 pp | -0.162 | -0.008 |
| Gemma-3-1B | 0.063 | 0.023 | 27.5% | 0.524 | +3.0 pp | -0.379 | +0.231 |
| Qwen2.5-3B | 0.152 | 0.034 | 95.8% | 0.591 | +0.1 pp | -0.101 | +0.008 |
| R1-Distill-1.5B | 0.152 | 0.063 | 40.1% | 0.550 | +0.5 pp | -0.010 | -0.034 |

Gemma starts with the largest confidence gap and the smallest initial advantage change. Yet it shows the largest final ECE and AUROC improvements.

A large initial advantage change therefore does not rank the models by their final confidence improvement. Nor does the initial confidence gap, by itself, explain which model develops better discrimination.

---

## Limitations {#limitations}

Our findings have several limitations that are important when interpreting the results.

**Training variability.** Each model and reward configuration is trained using a single random seed. Although our confidence intervals capture variation across test questions, they do not capture variation across independent training runs.

**Benchmark coverage.** Our experiments are conducted exclusively on GSM8K. Whether the observed differences between calibration and discrimination hold across other reasoning benchmarks, tasks, and domains remains an open question.

**Confidence measurement.** We use confidence scores explicitly reported by the models rather than accessing their internal uncertainty.

**Model coverage.** Our experiments cover four relatively small checkpoints from three model families. The models differ in architecture, training history, and instruction tuning. A broader evaluation is needed to determine whether the observed model-dependent behaviours extend to larger models and additional model families.

## Conclusion: Better Calibration Does Not Always Mean Better Confidence {#conclusion}

We set out to understand what happens when a language model’s confidence becomes part of a reinforcement-learning reward.

Before training, the four pretrained checkpoints report confidence close to one, even though their accuracy is substantially lower. Their confidence scores also provide only a weak signal for distinguishing correct answers from incorrect ones.

When we apply the confidence-aware reward to the same saved responses, the resulting advantages remain strongly correlated with those from GRPO. Because the pretrained confidence scores are concentrated near one, the Brier reward initially behaves largely like an additional correctness signal.

During training, however, the models develop different confidence behaviours. Qwen2.5-1.5B and Qwen2.5-3B move toward narrow confidence distributions around 0.80 and 0.90, respectively. Gemma develops a broader distribution and a clearer separation between correct and incorrect answers. R1-Distill changes more gradually.

The final results reveal why it is important to measure more than calibration. All four RLCR checkpoints have lower ECE than their GRPO counterparts. Gemma shows the largest gain in confidence discrimination. Both Qwen models retain near-chance AUROC, while R1-Distill has lower AUROC after RLCR.

These results suggest that confidence-aware reinforcement learning can change how models express confidence without producing the same improvement in how informative that confidence is.

**Evaluating confidence-aware reinforcement learning therefore requires asking two separate questions: are confidence scores calibrated, and do they distinguish correct answers from incorrect ones?**

A lower calibration error alone does not answer both.

---

## Appendix: Additional Results {#additional-results}

### Full Pass@k Results {#full-pass-k-results}

<details class="rlcr-figure-data" markdown="1">
<summary>View pass-at-k results and paired pass-at-16 differences</summary>

| Model | Method | Pass@1 | Pass@4 | Pass@8 | Pass@16 |
| --- | --- | --- | --- | --- | --- |
| Qwen2.5-1.5B | Base | 0.382 | 0.712 | 0.816 | 0.883 |
| Qwen2.5-1.5B | GRPO | 0.732 | 0.869 | 0.906 | 0.928 |
| Qwen2.5-1.5B | RLCR | 0.751 | 0.881 | 0.913 | 0.932 |
| Gemma-3-1B | Base | 0.100 | 0.259 | 0.364 | 0.475 |
| Gemma-3-1B | GRPO | 0.512 | 0.709 | 0.778 | 0.832 |
| Gemma-3-1B | RLCR | 0.542 | 0.711 | 0.777 | 0.827 |
| Qwen2.5-3B | Base | 0.446 | 0.771 | 0.871 | 0.923 |
| Qwen2.5-3B | GRPO | 0.841 | 0.924 | 0.943 | 0.958 |
| Qwen2.5-3B | RLCR | 0.843 | 0.919 | 0.939 | 0.955 |
| R1-Distill-1.5B | Base | 0.267 | 0.635 | 0.791 | 0.879 |
| R1-Distill-1.5B | GRPO | 0.747 | 0.886 | 0.917 | 0.939 |
| R1-Distill-1.5B | RLCR | 0.752 | 0.893 | 0.923 | 0.942 |

**Paired pass@16 differences**

| Model | GRPO Pass@16 | RLCR Pass@16 | RLCR − GRPO |
| --- | --- | --- | --- |
| Qwen2.5-1.5B | 0.928 | 0.932 | +0.379 pp |
| Gemma-3-1B | 0.832 | 0.827 | -0.455 pp |
| Qwen2.5-3B | 0.958 | 0.955 | -0.303 pp |
| R1-Distill-1.5B | 0.939 | 0.942 | +0.227 pp |

</details>

### Brier-Weight Sensitivity {#brier-weight-sensitivity}

The following table reports the offline effect of changing the Brier weight on saved base responses.

<details class="rlcr-figure-data" markdown="1">
<summary>View Brier-weight sensitivity data</summary>

| Model | Brier weight | Mean absolute advantage change | Sign-flip rate | Zero-to-nonzero rate |
| --- | --- | --- | --- | --- |
| Qwen2.5-1.5B | 0.00 | 0.000 | 0.0% | 0.0% |
| Qwen2.5-1.5B | 0.25 | 0.079 | 0.7% | 9.1% |
| Qwen2.5-1.5B | 0.50 | 0.158 | 3.0% | 9.3% |
| Qwen2.5-1.5B | 1.00 | 0.317 | 5.3% | 9.5% |
| Gemma-3-1B | 0.00 | 0.000 | 0.0% | 0.0% |
| Gemma-3-1B | 0.25 | 0.031 | 0.3% | 0.6% |
| Gemma-3-1B | 0.50 | 0.063 | 0.9% | 0.6% |
| Gemma-3-1B | 1.00 | 0.126 | 2.0% | 0.6% |
| Qwen2.5-3B | 0.00 | 0.000 | 0.0% | 0.0% |
| Qwen2.5-3B | 0.25 | 0.076 | 0.2% | 11.2% |
| Qwen2.5-3B | 0.50 | 0.152 | 1.1% | 11.5% |
| Qwen2.5-3B | 1.00 | 0.304 | 2.1% | 11.5% |
| R1-Distill-1.5B | 0.00 | 0.000 | 0.0% | 0.0% |
| R1-Distill-1.5B | 0.25 | 0.076 | 0.6% | 0.5% |
| R1-Distill-1.5B | 0.50 | 0.152 | 1.1% | 0.6% |
| R1-Distill-1.5B | 1.00 | 0.303 | 2.3% | 0.6% |

</details>

These are offline reward comparisons. They do not represent separate training runs at each Brier weight.

### Additional Training Diagnostics {#additional-training-diagnostics}

The following values are means over the first and last ten updates.

<details class="rlcr-figure-data" markdown="1">
<summary>View training diagnostics data</summary>

| Model | Method | Policy entropy | Approximate KL | Gradient norm | Advantage standard deviation |
| --- | --- | --- | --- | --- | --- |
| Gemma-3-1B | GRPO | 0.178 → 0.235 | 0.003 → 0.001 | 1.123 → 0.203 | 0.292 → 0.188 |
| Gemma-3-1B | RLCR | 0.178 → 0.054 | 0.005 → 0.001 | 1.340 → 0.211 | 0.415 → 0.200 |
| Qwen2.5-1.5B | GRPO | 0.321 → 0.130 | 0.001 → 0.001 | 0.457 → 0.055 | 0.302 → 0.118 |
| Qwen2.5-1.5B | RLCR | 0.320 → 0.088 | 0.002 → 0.001 | 0.616 → 0.103 | 0.472 → 0.174 |
| Qwen2.5-3B | GRPO | 0.419 → 0.138 | 0.002 → 0.001 | 0.318 → 0.050 | 0.219 → 0.087 |
| Qwen2.5-3B | RLCR | 0.420 → 0.145 | 0.002 → 0.001 | 0.563 → 0.103 | 0.394 → 0.146 |
| R1-Distill-1.5B | GRPO | 0.247 → 0.244 | 0.001 → 0.001 | 0.014 → 0.006 | 0.401 → 0.211 |
| R1-Distill-1.5B | RLCR | 0.246 → 0.257 | 0.001 → 0.001 | 0.022 → 0.010 | 0.589 → 0.347 |

</details>

Approximate KL measures the change between consecutive policies. Both methods use a reference KL penalty of zero.
