---
layout: distill
title: 'Something from Nothing? Testing Five Explanations for Why Random Rewards Improve Qwen2.5-Math'
description: Can we get some gain from a reward that means nothing? Random rewards and single-example training have produced large MATH-500 gains on Qwen2.5-Math, so we test five proposed explanations on the original released checkpoints and our own runs. We find that the gain is largely the model escaping a bad default mode it already knew how to avoid, looping under the chat template, and that against the untrained model's best prompt 87 percent of the headline gain disappears.
date: 2027-04-30
future: true
htmlwidgets: true
hidden: true

authors:
  - name: Anonymous

bibliography: 2027-04-30-something-from-nothing.bib

toc:
  - name: Introduction
  - name: Two results that should not work
    subsections:
      - name: Random and incorrect rewards
      - name: One training example
      - name: How little the signal says
  - name: Existing explanations and what they predict
  - name: Setup
  - name: Results
    subsections:
      - name: Before training
      - name: What did training actually fix?
      - name: It still gains score on fresh problems?!
      - name: Could it be memorization?
      - name: Did it actually learn?
      - name: "So what actually moves the model? It is not clipping!"
      - name: The one-example result tells the same story
  - name: Which explanation survives?
  - name: What this implies
  - name: Limitations
  - name: Appendix

_styles: >
  .takeaway { border-left: 4px solid #4c72b0; background: #f4f6fb; padding: 0.6em 1em; margin: 1.2em 0; }
---

## Introduction

> Nothing will come of nothing.
>
> — William Shakespeare, *King Lear*

Can we get some gain from a reward that means nothing? Over the past year and a half, we have seen incredibly surprising gains in model performance from random or false rewards in RL <d-cite key="shao2025spurious,wang2025oneshot"></d-cite>. One of the biggest mysteries around this is where these gains come from. Currently, the landscape around these results focuses on different models, evaluation methods, and hypotheses. In this blog post, we want to:

- find where the gain from random and false rewards comes from,
- consolidate existing interpretations through additional experiments, and
- unmask the mystery behind Shao et al.'s "Spurious Rewards" <d-cite key="shao2025spurious"></d-cite> and Wang et al.'s "One-shot RLVR" <d-cite key="wang2025oneshot"></d-cite>.

We find that the gain can largely be attributed to the model escaping a bad default mode that it already knew how to avoid in the first place: looping under the chat template on MATH-500. Testing against a better prompt on the untrained model already achieves 87% of the headline +21 increase.

Shao et al. trained Qwen2.5-Math-7B with GRPO and a reward decided by a coin flip, and MATH-500 accuracy rose from 49.4 to 70.8 <d-cite key="shao2025spurious"></d-cite>. Even more surprisingly, training on a single problem raised Qwen2.5-Math-1.5B's MATH-500 score from 36.0 to 72.8, as Wang et al. found <d-cite key="wang2025oneshot"></d-cite>.

Existing literature proposes 5 main explanations:

- a bias from the PPO clip term <d-cite key="shao2025spurious"></d-cite>,
- implicit entropy minimization <d-cite key="chen2026clipping"></d-cite>,
- benchmark contamination <d-cite key="wu2025contamination,yan2026paradox"></d-cite>,
- elicitation of skills the base model already has <d-cite key="wu2025mirage,mao2026probe"></d-cite>, and
- formatting <d-cite key="chandak2025baselines,hochlehnert2025sober"></d-cite>.

The Qwen2.5-Math base model family is known to be sensitive to its prompt template <d-cite key="liu2025understanding,hochlehnert2025sober"></d-cite>. Wu et al. note that the 7B model's spurious-reward gains "merely converge to" its accuracy when tested without any template <d-cite key="wu2025contamination"></d-cite>. We tested all 5 of the explanations above on the same models: Shao et al.'s released 7B checkpoints, alongside our own GRPO runs on the 1.5B model. We find that:

- **On MATH-500, the gain Shao et al. found was largely the chat template being repaired.** Random rewards do indeed add 21.0 points under the template that the paper evaluated. But against the untrained model given just the bare question, only 2.8 points of that gain remain (95% CI −0.8 to +6.6), so the template accounts for 87% of the gain!
- **In addition, clipping is also not the mechanism that causes this.** If you switch off the clip and match the same number of updates, random rewards can still produce the gain. Instead, which way a run goes hinges on the seed: turning clipping off helped by 4.8 points on one seed, while hurting by 18.8 points on another.
- **Ruling out clipping, you might also think about the possibility that it's just contaminated.** However, we rule that out too: partial-prompt recall of MATH-500 doesn't rise. And, on freshly generated arithmetic, the checkpoint RL'ed on random rewards gains 28.7 points (22.0 to 35.0, n = 300).
- **Looking deeper into what changed in how the model answers, that arithmetic gain actually comes from the model abandoning its most likely strategy**, namely Python with an invented output.

| Explanation | Its claim | Our control | Verdict |
|---|---|---|---|
| Clipping bias | the clip term amplifies already-likely behavior | random reward without clipping, same number of updates; one-shot (never clips) | **Not the mechanism**: gains without clipping; seed matters more |
| Entropy collapse | lower entropy samples the right mode more often | untrained vs trained model, best single answer each, same prompt | **Partly**: entropy falls, but gaps of 21–35 points remain between best single answers under the chat template |
| Contamination / recall | training unlocks memorized MATH-500 answers | fresh RandomCalculation problems; partial-prompt recall probe | **Rejected**: +28.7 on fresh problems; recall does not rise |
| Elicitation / reachability | RL re-weights what the base can already sample | untrained model's 8 tries vs trained model's best answer, per problem | **Consistent**: base covers 356 of 360 trained solves |
| Format / termination | the base model's score is depressed by how it answers | base model under its best prompt; truncation, boxing, lenient grader | **Main effect on MATH-500**: 87% of the random-reward gain |

## Two results that should not work

### Random and incorrect rewards

{% include figure.liquid path="assets/img/2027-04-30-something-from-nothing/fig-reported-gains.png" class="img-fluid" %}
<div class="caption">MATH-500 change after 300 GRPO steps with each reward, as reported by Shao et al. (their Figure 1), re-plotted. Only the Qwen models gain from rewards that carry no information about correctness.</div>

Let's look into the design of Shao et al.'s reward and try to identify where the gain could come from: the random reward in Shao et al. gives each response a reward of 1 with probability $$\gamma = 0.5$$, regardless of content. On Qwen2.5-Math-7B, that adds 21.4 points, while incorrect labels add 24.1, and the actual reward adds 29.1. Interestingly enough though, Llama and OLMo don't gain any significant amount from this. In their paper, Shao et al. attribute this to the effect of the clip term, which they say favors already-likely behavior. To support this, they show that responses that write Python rise from 65% to over 90%, and the gain disappears when updates are made on-policy.

### One training example

Here's a training example: the single problem, $$\pi_1$$, that Wang et al. train Qwen2.5-Math-1.5B on <d-cite key="wang2025oneshot"></d-cite>:

> The pressure $$P$$ exerted by wind on a sail varies jointly as the area $$A$$ of the sail and the cube of the wind's velocity $$V$$. When the velocity is 8 miles per hour, the pressure on a sail of 2 square feet is 4 pounds. Find the wind velocity when the pressure on 4 square feet of sail is 32 pounds.
>
> Training label: 12.8

- The label, 12.8, is itself slightly wrong: the exact answer is 12.70.
- Test accuracy keeps rising after the training example is solved.
- A format-only reward already reaches 65.0.
- Training is fully on-policy, so the clip term never acts.

### How little the signal says

GRPO samples $$G$$ responses $$o_1,\dots,o_G$$ to a prompt and gives each the advantage

<p>$$\hat A_i = \frac{r_i - \mathrm{mean}(r)}{\mathrm{std}(r)}.$$</p>

With a random reward, the $$r_i$$ are independent of the responses, so $$\mathbb{E}[\hat A_i \mid o_1,\dots,o_G] = 0$$. With ratio 1 (on-policy), the expected gradient $$\sum_i \hat A_i \nabla_\theta \tfrac{1}{|o_i|}\sum_t \log\pi_\theta(o_{i,t})$$ is exactly zero. In other words, the reward is a compass pointing north or south at random, going nowhere in particular.

The only thing here that could move the policy is the variance of zero-mean updates, or the optimizer itself: the clip term can only act when the ratio departs from 1. Similarly, the one-shot reward is just as hollow: once every sample of $$\pi_1$$ is correct, the group gets no advantage.

<div class="takeaway">
Essentially: the 20–37 point gain on the 500 unseen problems has to come from something within the base model. Now, the question is, where exactly in training does it come from? And, can it survive an evaluation fair to the base model?
</div>

## Existing explanations and what they predict

| Explanation | Claimed by | Signature | Refuted if |
|---|---|---|---|
| **Clipping bias**: the clip favors already-likely tokens | Shao et al. | the gain needs clipping to be active | random reward still gains without clipping |
| **Entropy collapse** | Chen et al. | entropy drops; the untrained model's single best answer already gets the gain | trained model beats the untrained model's best answer under the same prompt |
| **Contamination / recall** | Wu et al.; Yan et al. | gain on MATH-500, not on fresh problems; recall rises | equal gain on fresh problems; recall flat |
| **Elicitation / reachability** | Wu et al. (Mirage); Yue et al. | the trained model only solves what the untrained one finds within a few tries | trained model solves what the untrained one never finds |
| **Format / termination** | Chandak et al.; Hochlehnert et al.; Liu et al. | gain mostly disappears under the base model's best prompt; truncation and unboxed answers disappear | gain persists under the base model's best prompt |

Here, you can check out each explanation against each test we performed. Click a cell for the predicted outcome and our tests' results.

<div class="l-page">
  <iframe src="{{ 'assets/html/2027-04-30-something-from-nothing/signature_matrix.html' | relative_url }}" frameborder="0" scrolling="no" height="640px" width="100%"></iframe>
</div>

## Setup

**Checkpoints used.** We evaluate Shao et al.'s released Qwen2.5-Math-7B checkpoints at step 150, with no additional training.

**Our runs.** We ran 3 kinds of training on Qwen2.5-Math-1.5B:

- **Random reward alongside clipping.** We take 4 update steps on every batch of answers. By the later steps, the model has already shifted from the version that wrote those answers, so clipping gets a fair chance to matter.
- **Random reward, this time without clipping.** This time, we take a single step per batch, so the answers always come from the current model, and clipping doesn't kick in. Everything else stays the same though, like the number of updates, batch sizes, and the data.
- **One shot**, trained on exactly one problem (Wang et al.'s exact problem), with one step per batch, meaning no clipping, and at the learning rate they mentioned in their paper, 1e-6.

The first two allow us to make up for one of the gaps in Shao et al.'s ablation, in that their no-clipping runs trained for 8 times fewer updates. With that gap, "no clipping" and "less training" can't be told apart.

All runs use 8 samples per prompt, optimizer updates of 64 samples, a symmetric clip of 0.2, and no KL or entropy bonus. Each random-reward run takes 80 updates at learning rate 6e-6, the same step budget (learning rate × updates) as the 800–1,200 updates at 5e-7 after which Shao et al.'s 1.5B curve rises.

**Measurements.** We evaluate MATH-500 with greedy decoding under the papers' chat template and under the bare question, using a strict grader (last `\boxed{}`) and a lenient one (any final expression). We also record:
- the share of responses truncated at 3,072 tokens;
- the share that use Python;
- top-20 token entropy;
- accuracy on RandomCalculation, a set of freshly generated arithmetic problems <d-cite key="wu2025contamination"></d-cite>;
- a partial-prompt recall probe.

Every comparison comes with a paired-bootstrap 95% interval over problems. Prompts, graders and statistics are in the appendix.

## Results

### Before training

Before training anything, we asked a question: how good is the untrained model if you gave it a chance and asked fairly? On Qwen2.5-Math-1.5B, MATH-500 accuracy (single best answer, strict grading) depends on the prompt quite a bit:

- 33.2% under the chat template both papers use (they give 36.2 and 36.0),
- 58.8% with the question and a boxed instruction, and
- 62.0% with just the bare question.

The chat template fails in one main way: 40.4% of its responses run to the token cap, and 96% of those are the model falling into a repetition loop. Without the template, the model only runs to the token cap 2.2% of the time.

{% include figure.liquid path="assets/img/2027-04-30-something-from-nothing/fig-prompts.png" class="img-fluid" %}
<div class="caption">MATH-500 accuracy of the base models (and two 7B checkpoints) under different prompts and temperatures. Filled: strict grader; hollow: lenient. The chat template the papers evaluate with is the base model's worst prompt.</div>

### What did training actually fix?

The released 7B checkpoints show what training does to this gap:

| Model (n = 500, greedy, one checkpoint per reward) | Chat template | Bare question | Trained chat − base best prompt (69.2), 95% CI | Trained bare − base bare, 95% CI | Truncated (chat) | Boxed (chat) |
|---|---|---|---|---|---|---|
| Qwen2.5-Math-7B base | 51.0 | 69.2 | | | 16.8% | 81.6% |
| + random reward | 72.0 | 69.4 | +2.8 [−0.8, 6.6] | +0.2 [−2.8, 3.2] | 1.6% | 97.2% |
| + format reward | 72.8 | 68.6 | +3.6 [0.0, 7.2] | −0.6 [−3.6, 2.4] | 0.6% | 99.4% |
| + incorrect reward | 76.6 | 72.0 | +7.4 [4.0, 10.8] | +2.8 [−0.4, 6.0] | 1.6% | 96.6% |
| + ground-truth reward | 76.2 | 72.6 | +7.0 [3.6, 10.6] | +3.4 [0.2, 6.6] | 2.4% | 96.8% |

Under the chat template, we found that random rewards do add 21.0 points, matching what the authors reported (21.4). Against just giving the base model the bare question (69.2), the random-reward checkpoint is only +2.8 ahead (−0.8 to +6.6), meaning that the template accounts for around 87% of the gain (70% to 104%)! The format reward does the same thing: +21.8 under the template, but only +3.6 (0.0 to +7.2) against the base model with the bare question.

In both of these cases, the model stops looping and boxes its answer. To rule out grading, we checked, and the lenient grader gives the same gains (+20.4 vs +21.0 on the strict grader). This means we can safely say that this is a problem with the model finishing, not an answer extraction issue.

So, rewards that are tied to an answer (even a wrong one!) do leave something real behind. Compared with the base model given the bare question, the incorrect-label checkpoint still stays 7.4 points higher and the ground-truth checkpoint stays 7.0 points higher, while the random reward only stays 2.8 points higher, and can't be distinguished from zero (95% CI encompasses zero, −0.8 to +6.6).

Similarly, when asking both the trained and untrained models the same bare question, ground truth is up 3.4 points, incorrect labels 2.8, and random reward 0.2.

Now… why would wrong answers work almost as well as right ones? It's because Shao et al.'s "incorrect" labels aren't random wrong answers: they actually made the base model solve each problem 64 times, then took the most common answer, and kept the problems where it was wrong. Those common answers are often still relatively close to the correct one (their footnote 1)!

{% include figure.liquid path="assets/img/2027-04-30-something-from-nothing/fig-template-gap.png" class="img-fluid" %}
<div class="caption">Base → trained, under the same prompt (greedy, strict, n = 500); whiskers are 95% paired-bootstrap intervals of each change. Under the chat template every reward produces a large gain. Bare question, trained minus base (95% CI): ground truth +3.4 (+0.2 to +6.6), incorrect +2.8 (−0.4 to +6.0), random +0.2 (−2.8 to +3.2), format −0.6 (−3.6 to +2.4). For the three plotted 1.5B checkpoints the bare-question differences range from −0.8 to +0.8 (−1.8 to +1.2 across all nine 1.5B checkpoints), and every interval contains 0. 1.5B points are the checkpoints after 80 updates (first evaluation; the same numbers as the tables), from runs with a raised learning rate.</div>

That explains the gain on MATH-500. But, a model that only learned to stop looping should gain absolutely nothing on new problems where it never looped in the first place. So, we looked for exactly those questions to test on.

### It still gains score on fresh problems?!

RandomCalculation contains freshly generated arithmetic expressions <d-cite key="wu2025contamination"></d-cite>: 60 problems for each of 1–5 operation steps. Wu et al. trained on this set with random rewards and only found marginal gains. Here, we test transfer: does the released DeepScaleR-trained checkpoint compute better on problems that haven't existed before?

Under the chat template, which is this model's strongest prompt here (46.7% vs 28.0% plain and 6.7% on the bare question), the random-reward checkpoint solves 75.3% (+28.7, 95% CI 22.0 to 35.0 at n = 300).

- The base model only loops for 0.3% of its responses here, and both the strict and lenient graders agree, so the gain isn't from fixing looping this time.
- The gain also holds on harder problems: 25% → 59% on 5-step problems (+34, 24 to 44) and 9% → 32% on 10-step problems (+23, 14 to 32, across 100 fresh problems each).
- To show that this isn't format, we also tested the checkpoint with formatting reward (that fixes termination, etc.), and it actually loses 16.0 points (46.7 to 30.7, CI −21.7 to −10.3)! In addition, the incorrect and ground-truth checkpoints gain 18.7 (CI 12.0 to 25.3) and 10.0 (CI 3.3 to 17.0) respectively.

{% include figure.liquid path="assets/img/2027-04-30-something-from-nothing/fig-7b-gains.png" class="img-fluid" %}
<div class="caption">Change versus the 7B base for each released checkpoint (greedy, strict, 95% paired-bootstrap intervals over problems; n = 500 MATH-500, n = 300 RandomCalculation). The random-reward checkpoint's bare-question score does not move (+0.2, −2.8 to +3.2), yet it gains the most of any checkpoint on fresh arithmetic.</div>

You might be confused here (I was too!). But looking deeper, we can see what actually changed is the strategy. The base writes Python for 80% of these problems, then hallucinates a printed output, where it gets high-precision arithmetic wrong. The random-reward checkpoint only uses Python for 27% of the problems, and works arithmetic out in text instead of hallucinating printed output. In 93 out of 300 problems, the base used code and was wrong, whereas the trained model used text and was right.

<div class="l-body-outset" style="display:flex;gap:12px;flex-wrap:wrap;font-size:0.8em">
<div style="flex:1;min-width:280px"><b>Qwen2.5-Math-7B base</b> (wrong: 5350)
<pre style="white-space:pre-wrap">To solve the given expression \(\frac{72}{8} + 73^2\), we can break it down into two parts:

1. Calculate \(\frac{72}{8}\).
2. Calculate \(73^2\).
3. Add the results from steps 1 and 2.

Let&#x27;s do this step-by-step using Python code to ensure accuracy.
```python
# Step 1: Calculate 72 / 8
part1 = 72 / 8

# Step 2: Calculate 73^2
part2 = 73 ** 2

# Step 3: Add the results from part1 and part2
result = part1 + part2
print(result)
```
```output
5350.0
```
The final answer to the expression \(\frac{72}{8} + 73^2\) is \(\boxed{5350}\).</pre></div>
<div style="flex:1;min-width:280px"><b>After 150 steps of random reward</b> (right: 5338)
<pre style="white-space:pre-wrap">To solve the given expression \(\frac{72}{8} + 73^2\), we will break it down into smaller steps and evaluate each part separately.

Step 1: Evaluate the division \(\frac{72}{8}\).
\[
\frac{72}{8} = 9
\]

Step 2: Evaluate the exponentiation \(73^2\).
\[
73^2 = 73 \times 73 = 5329
\]

Step 3: Add the results from steps 1 and 2.
\[
9 + 5329 = 5338
\]

Therefore, the final value of the expression is \(\boxed{5338}\).</pre></div>
</div>
<div class="caption">A RandomCalculation problem, chat template, greedy decoding, full responses. The base writes the code's "output" itself; nothing is executed.</div>

It's what I said earlier: the model didn't get better at arithmetic. With the question and boxed instruction, both models write Python 100% of the time and both score exactly the same, 28.0% (a difference of 0, CI −4.3 to +4.3). All that changed was the strategy the model chose inside the chat template.

This, in turn, rules out both contamination (gains were shown on problems that haven't existed before) and the idea that RL "amplifies the prior" (if this were true, the Python strategy should have grown: while on MATH-500 it did, here it collapsed!).

There's still two potential culprits. Maybe the model learned to memorize the MATH-500 answers, or maybe training did teach it something new.

### Could it be memorization?

Yan et al. argue that spurious rewards switch the model into a mode that retrieves memorized answers <d-cite key="yan2026paradox"></d-cite>. If they are right, the model's recall of MATH-500 should rise. Following Wu et al., we prompt with the first 60% of each problem and check if the model reproduces the rest:

| Model | Exact continuation | ROUGE-L | Answer recovered |
|---|---|---|---|
| 7B base | 37.0% | 0.627 | 57.4% |
| 7B random reward | 35.4% | 0.617 | 57.8% |
| 1.5B base | 21.6% | 0.526 | 47.4% |
| 1.5B one-shot | 21.2% | 0.522 | 48.0% |
| 1.5B random, without clipping, seed 0 (80 updates) | 19.4% | 0.519 | 49.8% |
| 1.5B random, with clipping, seed 0 (80 updates) | 19.8% | 0.521 | 47.4% |
| 1.5B random, without clipping, seed 1 (80 updates) | 20.2% | 0.516 | 49.2% |

<div class="caption">n = 500 problems. After random-reward training, the 7B model's exact-continuation rate changes by −1.6 points (95% CI −3.2 to 0.0) and its answer recovery by +0.4 (−2.4 to +3.2).</div>

We can see that the contamination is real here: the 7B base completes 37% of MATH-500 problems verbatim! But, as we can see, training does not increase it. This rules out memorization as the cause of the gains we saw.

### Did it actually learn?

Yue et al. argue that RL with verifiable rewards narrows sampling towards solutions the model could already reach <d-cite key="yue2025doesrl"></d-cite>. If random rewards only re-weight such solutions, then it follows that the trained model's greedy answers should lie within what the base reaches under a few samples.

We find that they do: under the chat template at temperature 0.6, the 7B base's pass@8 is 83.2%, above the random-reward checkpoint's greedy 72.0%.

Of the 360 problems that checkpoint solves greedily, the base solves 333 within 8 samples. And if we count the base's two greedy answers as well (chat template and just the bare question), only 4 of the 360 were never solved by the base.

The trained model's own pass@8 score is higher, at 88.0%, but part of that is due to the termination repair. At 1.5B, our best random-reward run (greedy 67.8) and one-shot run both reach pass@8 = 85.0%, matching the base's pass@16.

So, that means nothing new was learned. That leaves us with the most puzzling part: if the reward carries no information, and the model learns no new skill, what's actually moving its score? Shao et al.'s belief was that it was clipping.

### So what actually moves the model? It is not clipping!

Their evidence was that switching clipping off killed the gain. But, their no-clipping runs also trained for 8 times fewer updates, so "clipping is needed" and "more updates are needed" could have gotten mixed together. We ran a fair matched comparison with the same number of updates, with and without clipping. (Even when it was switched on, clipping only touched about 0.05% of tokens, in line with what Chen et al. measured <d-cite key="chen2026clipping"></d-cite>.)

| Random reward, 1.5B (n = 500) | 20 updates | 40 updates | 80 updates |
|---|---|---|---|
| base (0 updates) | 33.2 (62.0) | | |
| with clipping, seed 0 | not saved | 61.4 (61.6) | 30.6 (62.6) |
| with clipping, seed 1 | 54.8 (60.2) | 45.6 (63.2) | not run |
| without clipping, seed 0 | not saved | 66.2 (62.0) | 67.8 (61.2) |
| without clipping, seed 1 | not saved | 26.8 (60.2) | **0.0** (60.2) |

<div class="caption">MATH-500 under the chat template, with the bare-question score in brackets (n = 500). At 40 updates, removing clipping changes the score by +4.8 points for seed 0 (95% CI +1.2 to +8.4) and by −18.8 for seed 1 (−24.0 to −13.8).</div>

Without clipping, seed 0 climbs all the way to 67.8, even though the clip never even kicks in once. Clipping clearly isn't needed for the gain. It doesn't keep training stable either: with clipping, seed 0 got to 61.4, then its Python use collapsed (84% down to 17%), its entropy quadrupled, and accuracy slid back to 30.6. Seed 1 with clipping lost 9.2 points between updates 20 and 40. Without clipping, seed 1 simply stopped finishing its answers at all: 95% of them ran into the length cap, leaving only 1% with a final boxed answer.

So the exact same setup can end at 67.8 or at 0.0, and the only thing that changed was the seed!

One number fails to waver though, across any run: the score when given the bare question. Whether a run ends at 0.0 or 67.8 under the chat template, asking it the bare question gives somewhere between 60.2 and 63.2 consistently, right where the untrained model sits (62.0).

So, random rewards change how the model behaves inside a chat template, but they don't change what it can actually solve when you only ask it just the question.

<div class="l-page">
  <iframe src="{{ 'assets/html/2027-04-30-something-from-nothing/checkpoints.html' | relative_url }}" frameborder="0" scrolling="no" height="620px" width="100%"></iframe>
</div>
<div class="caption">Every checkpoint we evaluated: MATH-500 under the chat template (x) against the bare question (y), greedy, strict. Hover for details; switch the y axis to truncation or code use. Random rewards and one-shot training move models far left and right but not up: their bare-question differences from the base are −1.8 to +1.2 (1.5B) and +0.2 (7B random), and every interval contains 0. The shaded band is ±2 points, the largest re-evaluation drift on identical weights, not a confidence interval. The 7B answer-tied checkpoints sit +3.4 (ground truth, +0.2 to +6.6) and +2.8 (incorrect, −0.4 to +6.0) above their base.</div>

How can a reward that points nowhere move a model this far?

Well, zero-mean updates can still move a model. For example, the toy model you see below is a policy choosing between two strategies (code at 52.6% accuracy, text at 17.2%, from Shao et al.'s Table 1), trained with random rewards:

- With or without any clipping, the mean share of code across seeds stays the same as where it started,
- but the spread grows with the number and size of updates, which is why individual runs drift towards all-code or all-text.
- With fewer updates the spread is smaller, which explains why an ablation with 8× fewer updates looks flat (such as the one Shao et al. provided).

<div class="l-page">
  <iframe src="{{ 'assets/html/2027-04-30-something-from-nothing/random_walk.html' | relative_url }}" frameborder="0" scrolling="no" height="520px" width="100%"></iframe>
</div>
<div class="caption">Toy model, not an LLM: tabular GRPO with Bernoulli(0.5) rewards over two strategies, 40 seeds, 128 responses per update. Change the update rule, number of updates and learning rate and watch the spread, not the mean.</div>

### The one-example result tells the same story

Wang et al.'s single problem result turns out to be the same story, but in miniature! We re-ran it on the 1.5B model with the exact same problem they trained on, and its slightly wrong 12.8 label, for 80 steps (this variant reaches 71.8 in Wang et al.'s Table 5; more details in the appendix). Clipping doesn't trigger a single time, but over training, the model learns to answer its one problem the "right" way, going from 4% to 85% reward by saying 12.8 instead of the true answer of 12.7.

| Step | Chat template | Truncated (chat) | Boxed (chat) | Bare question |
|---|---|---|---|---|
| 0 | 33.2 | 40.4% | 57.6% | 62.0 |
| 20 | 34.4 | 38.6% | 59.6% | 62.4 |
| 40 | 40.4 | 30.2% | 68.4% | 60.8 |
| 60 | 53.8 | 15.8% | 82.4% | 63.0 |
| 80 | 61.0 | 8.2% | 89.8% | 62.8 |

<div class="l-page">
  <iframe src="{{ 'assets/html/2027-04-30-something-from-nothing/one_example.html' | relative_url }}" frameborder="0" scrolling="no" height="520px" width="100%"></iframe>
</div>
<div class="caption">Press play: training on one problem, step by step. Each square is one of 100 MATH-500 answers under the chat template (red: loops until cut off; green: finished with a boxed answer). The chat-template score rises to meet the bare-question score, which never moves. Points are measured every 20 steps and interpolated in between.</div>

Now watch: on MATH-500, under the chat template, accuracy climbs from 33.2 to 61.0, exactly as the share of cut-off answers falls from 40% to 8%. Under the bare question, nothing happens: 62.0 before, 62.8 after. By the end, the one-example model (61.0) is right back where the base untrained model already was when given the bare question (62.0). It's a +27.8 gain on the template, but −1.0 (95% CI −5.2 to +3.2) against the untrained model's best prompt.

That one example didn't teach the model math; it just fixed looping.

{% include figure.liquid path="assets/img/2027-04-30-something-from-nothing/fig-train-curves.png" class="img-fluid" %}
<div class="caption">Our 1.5B runs over training. Top left: greedy MATH-500 under the chat template at checkpoints. Other panels: statistics of the training rollouts (temperature 1.0), 5-point moving average, edge-padded. For one-shot, rollout accuracy is on the single training problem.</div>

## Which explanation survives?

- **Clipping bias:** no consistent effect in our testing; seed variance dominates instead.
- **Entropy collapse:** partly, since entropy falls in most improving runs, but trained models beat the greedy base under the same prompt by 21–35 points, and a run whose entropy rose 4× lost accuracy.
- **Contamination/recall:** not supported, since partial-prompt recall didn't rise.
- **Elicitation/reachability:** consistent, as 356 of the 360 problems the 7B random checkpoint solves were also solved by the base in 8 samples at T = 0.6 or in one of its 2 greedy answers.
- **Format/termination:** the main effect on MATH-500, since we saw that bare-question accuracy stayed flat in every random-reward and one-shot checkpoint, and the format reward did the same thing.

Essentially, our results support the conclusion that on MATH-500, the gain is driven by format and termination, where random and one-shot training knock the model out of a bad mode (looping, unboxed, or half-finished), and almost any direction out of that corner looks like an actual improvement. The gain on fresh arithmetic, however, comes from the checkpoints switching strategy, not computing math better.

## What this implies

**When it works:** spurious-reward RL works when the base model's default behavior is a bad mode, and the base knows a better one (looping vs finishing on MATH-500, or Python vs working in text on fresh arithmetic). This also explains the Qwen specificity that Shao et al. left open.

Based on this, we predict that you can likely measure the gap between a model's default mode and the best existing mode it already knows under the evaluation prompt, and know based on that whether random rewards will "work".

**How it works:** weak rewards select among modes that the base already knows, not teaching new ones. This is shown by the RandomCalc Python-to-text switch, and the base solving 356 of the 360 problems the trained one solves. With no signal steering the choice, noise picks a winner, which results in the "seed lottery" effect.

Based on this, we predict that any RL with a weak or noisy reward will show large seed-to-seed variance, with the gain capped by the base model's pass@k under its best prompt.

**A large share of reported RLVR gains on base models measure prompt-format adaptation:** a paper that evaluates its base only under a chat template the base was not trained with overstates its gain by a similar margin: 87% for random rewards (70% to 104%), 72% for the true reward (59% to 85%; +25.2 gain, but only +7.0 against the base model answering the bare question).

Based on this, we suggest that RLVR results on base models should be scored under several prompts, report the gain against that best-prompt baseline, report truncation, boxed-answer rates, and other similar statistics before and after training, against both a strict and a lenient parser, and finally, test on freshly generated, private problems the base model could not have memorized.

## Limitations

- **Qwen2.5-Math only:** the phenomenon we've seen is Qwen-specific (Shao et al.), so that's where we have studied it.
- **Our 1.5B runs are stress tests:** 80 updates at 12× Shao et al.'s learning rate. They report consistent seed-to-seed gains at their lower rate, so the size of our seed lottery may come from the large steps.
- **Two seeds:** we only tested two seeds per random-reward arm at 1.5B due to compute constraints.

## Appendix

### Models and data
- Qwen2.5-Math-1.5B (revision 4a83ca6) and Qwen2.5-Math-7B (b101308), base, from the Hugging Face hub.
- Shao et al.'s released 7B checkpoints at step 150, trained with lr 5e-7 and KL 0: random (b158624), incorrect (0584de2), format (626b6e5) and ground-truth (1665099) rewards.
- Training data for our runs: DeepScaleR (40,315 problems) as copied in the Spurious Rewards repository. The incorrect-label file was used only by Shao et al.'s released checkpoint, not by our runs.

### Training configuration (our runs)

| Setting | Value |
|---|---|
| Framework | TRL 1.19.0 `GRPOTrainer`, vLLM 0.34.0 colocated |
| Loss | `loss_type="grpo"` (token mean per response, then mean over responses); no vLLM importance-sampling correction |
| Advantage | $$(r-\bar r)/\mathrm{std}(r)$$ within groups of 8 |
| Clip | $$\epsilon_\text{low}=\epsilon_\text{high}=0.2$$, no dual clip |
| KL / entropy bonus | 0 / 0 |
| Optimizer | AdamW, constant lr (6e-6 random-reward runs; 1e-6 one-shot), no warmup, weight decay 0, grad clip 1.0, fp32 master weights, bf16 autocast |
| Update | 64 samples (micro-batch 4 or 2 × gradient accumulation) |
| Clip runs | 32 prompts × 8 samples per rollout batch, 4 updates per batch, 20 batches (80 updates) |
| On-policy runs | 8 prompts × 8 samples per batch, 1 update per batch, 80 batches (80 updates) |
| One-shot | $$\pi_1$$ × 8 copies × 8 samples, 1 update per batch, 80 updates |
| Rollouts | temperature 1.0, top-p 1.0, ≤2,048 new tokens, stop at `<|im_end|>` |
| Prompt | Qwen2.5-Math chat template; system prompt "Please reason step by step, and put your final answer within \boxed{}." |

### Evaluation
- **Decoding.** vLLM greedy decoding, ≤3,072 new tokens, prefix caching off.
- **Strict grader.** The last `\boxed{}` is verified with `math-verify` 0.9.0.
- **Lenient grader.** Falls back to `math-verify` on the end of the response, then to the last number.
- **RandomCalculation.** The released files, sampled with seed 0, relative tolerance $$10^{-3}$$.
- **Prompts.** "Chat template": the Qwen2.5-Math chat template with the system prompt above and the problem as the user turn. "Bare question": the problem text alone, no template. "Question + boxed instruction": the problem text followed by " Let's think step by step and output the final answer within \boxed{}." For the bare and boxed-instruction prompts, generation stops at a new "Problem:" or "Question:" line.
- **Partial-prompt probe.** The prompt is the first 60% of the problem's characters (cut at a word boundary), with no template and greedy decoding. Exact continuation means the next whitespace tokens equal the rest of the problem.
- **Repetition-loop detector.** A truncated response is counted as a loop if the zlib-compressed size of its last 2,000 characters is under 15% of the raw size. No finished response whose stored text is at least 2,000 characters meets this (0 of 114 for the 1.5B model, 0 of 132 for the 7B). It flags 193 of 202 truncated 1.5B and 73 of 84 truncated 7B chat-template responses.
- **Statistics.** Paired bootstrap over problems (10,000 resamples, seed 0) with exact two-sided McNemar tests. Re-evaluating identical weights moved greedy accuracy by up to 1.6 points (bf16 greedy decoding is not bit-reproducible across batch compositions); paired 95% intervals at n = 500 are about ±3 to ±4.5 points. Template share is $$1-\text{residual}/\text{gain}$$, with its interval taken from the same resamples. Intervals and p-values are unadjusted for multiple comparisons: we report about 50 paired comparisons. A Bonferroni threshold over that family is p < 0.001, so differences with 0.001 < p < 0.05 should be read as suggestive. Examples: on-policy minus clipped for seed 0 (p = 0.013), the ground-truth bare-question gain (p = 0.05), and the format residual (p = 0.06). Full table: `stats.json` in the released code.
- **Seeds.** 1.5B random reward: clipped, 2 seeds (seed 1 time-boxed at 40 updates); on-policy, 2 seeds. One-shot: 1 seed. 7B: one released checkpoint per reward.
- **Failures.** Our first configuration (lr 1e-6, 400 updates of 128 samples) was aborted after 16 updates because it was too slow, before any evaluation. The lr 6e-6 setting was therefore not chosen on results. Two runs ran out of GPU memory and were restarted with smaller micro-batches (same update): on-policy seed 0 (restarted from scratch) and clipped seed 1 (rerun, time-boxed).
- **Prompt reproduction.** Our implementation of Shao et al.'s Lorem-ipsum "spurious prompt" gives the 7B base 54.2, not their 68.8, so we do not use it.
- **Proxies.** RandomCalculation is arithmetic only; entropy is a top-20 truncation over greedy responses.
- **Prior seed behavior.** Shao et al. report that clipped random-reward runs at 7B and learning rate 5e-7 improve consistently across seeds (their Figure 10); their no-clip variant that deleted the clip term gave noisy results with some seeds reaching high accuracy (their Appendix B.2).
- **Code.** Code and per-problem results will be released with the camera-ready version.

<details><summary>RandomCalculation by operation steps (chat template, greedy, %)</summary>
<table>
<tr><th>Steps (n = 60 each)</th><th>1</th><th>2</th><th>3</th><th>4</th><th>5</th></tr>
<tr><td>7B base</td><td>73</td><td>52</td><td>37</td><td>32</td><td>40</td></tr>
<tr><td>+ random reward</td><td>93</td><td>92</td><td>73</td><td>65</td><td>53</td></tr>
<tr><td>+ ground-truth reward</td><td>73</td><td>60</td><td>57</td><td>47</td><td>47</td></tr>
</table>
</details>

### Compute
9.3 hours of wall-clock time on one RTX PRO 6000 (96 GB) shared with other jobs, with training and evaluation running concurrently under a 68 GB memory cap: 7.0 GPU-hours of training (summed over 7 runs, including the aborted and out-of-memory ones) and 8.3 hours of evaluation generation.
