---
layout: distill
title: 'Right Answer, Wrong Format: A Second Look at Deletion Tuning on GSM8K'
description: 'Deletion Tuning (DT), a method introduced at NeurIPS 2026, fine-tunes an LLM by setting a tiny fraction of its weights to zero, and its authors report large gains on grade-school math. On Llama, we find that most of this gain comes down to formatting: the base models often arrive at the right answer, but output “#### $18” instead of the “#### 18” the scorer expects. Judged by the answer each reply states, the 8B model''s gain shrinks from 23 points to less than 1, though in other settings DT does help beyond format.'
date: 2027-04-30
future: true
htmlwidgets: true

# anonymize when submitting
authors:
  - name: Anonymous

# must be the exact same name as your blogpost
bibliography: 2027-04-30-deletion-tuning-format.bib

# toc names must match the section headings exactly
toc:
  - name: '1 New math skills, or a new answer format?'
  - name: '2 What Deletion Tuning claims and gets right'
  - name: '3 How a GSM8K answer is scored'
  - name: '4 Why the base model fails: the dollar sign'
  - name: '5 How much of the gain is format'
  - name: '6 Can a prompt sentence do the same?'
  - name: '7 The "never solved" problems are mostly format too'
  - name: '8 Where Deletion Tuning does more than format'
  - name: '9 What to report, limitations, open questions'
  - name: '10 Related work'

# post-only CSS, generated from post-skeleton/post-styles.css
_styles: |
  d-article div.highlighter-rouge,
  d-article div.highlight,
  d-article pre.highlight {
    background: #f6f8fa;
    border: 0;
    border-radius: 6px;
    box-shadow: none;
  }
  d-article pre.highlight {
    margin: 0;
    padding: 14px 18px;
    color: #1f2328;
    font-family: ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace;
    font-size: 13.5px;
    line-height: 1.55;
  }
  d-article div.highlighter-rouge {
    margin: 1.25em 0 1.5em;
  }
  d-article pre.highlight code {
    background: none;
    color: inherit;
    font: inherit;
    padding: 0;
  }
  d-article .highlight span[class] {
      font-style: normal;
    font-weight: normal;
    background: none;
  }
  d-article .highlight .k, d-article .highlight .kc, d-article .highlight .kd, d-article .highlight .kn,
  d-article .highlight .kp, d-article .highlight .kr, d-article .highlight .kt, d-article .highlight .ow {
    color: #cf222e;
  }
  d-article .highlight .nf, d-article .highlight .nc, d-article .highlight .fm {
    color: #8250df;
  }
  d-article .highlight .s, d-article .highlight .s1, d-article .highlight .s2, d-article .highlight .sh,
  d-article .highlight .sd, d-article .highlight .sb, d-article .highlight .sa, d-article .highlight .dl {
    color: #0a3069;
  }
  d-article .highlight .se, d-article .highlight .sr, d-article .highlight .si {
    color: #116329;
  }
  d-article .highlight .m, d-article .highlight .mi, d-article .highlight .mf, d-article .highlight .nb,
  d-article .highlight .bp, d-article .highlight .o {
    color: #0550ae;
  }
  d-article .highlight .c, d-article .highlight .c1, d-article .highlight .cm, d-article .highlight .ch {
    color: #6e7781;
  }
  d-article .highlight .n, d-article .highlight .p, d-article .highlight .w {
    color: #1f2328;
  }

  d-article :not(pre) > code {
    background: rgba(175, 184, 193, 0.2);
    color: #1f2328;
    font-family: ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace;
    font-size: 0.85em;
    padding: 0.12em 0.36em;
    border-radius: 5px;
    white-space: nowrap;
  }

  html[data-theme="dark"] d-article div.highlighter-rouge,
  html[data-theme="dark"] d-article div.highlight,
  html[data-theme="dark"] d-article pre.highlight {
    background: #25282d;
  }
  html[data-theme="dark"] d-article pre.highlight,
  html[data-theme="dark"] d-article .highlight .n,
  html[data-theme="dark"] d-article .highlight .p,
  html[data-theme="dark"] d-article .highlight .w {
    color: #e6edf3;
  }
  html[data-theme="dark"] d-article .highlight .k, html[data-theme="dark"] d-article .highlight .kc,
  html[data-theme="dark"] d-article .highlight .kd, html[data-theme="dark"] d-article .highlight .kn,
  html[data-theme="dark"] d-article .highlight .kp, html[data-theme="dark"] d-article .highlight .kr,
  html[data-theme="dark"] d-article .highlight .kt, html[data-theme="dark"] d-article .highlight .ow {
    color: #ff7b72;
  }
  html[data-theme="dark"] d-article .highlight .nf, html[data-theme="dark"] d-article .highlight .nc,
  html[data-theme="dark"] d-article .highlight .fm {
    color: #d2a8ff;
  }
  html[data-theme="dark"] d-article .highlight .s, html[data-theme="dark"] d-article .highlight .s1,
  html[data-theme="dark"] d-article .highlight .s2, html[data-theme="dark"] d-article .highlight .sh,
  html[data-theme="dark"] d-article .highlight .sd, html[data-theme="dark"] d-article .highlight .sb,
  html[data-theme="dark"] d-article .highlight .sa, html[data-theme="dark"] d-article .highlight .dl {
    color: #a5d6ff;
  }
  html[data-theme="dark"] d-article .highlight .se, html[data-theme="dark"] d-article .highlight .sr,
  html[data-theme="dark"] d-article .highlight .si {
    color: #7ee787;
  }
  html[data-theme="dark"] d-article .highlight .m, html[data-theme="dark"] d-article .highlight .mi,
  html[data-theme="dark"] d-article .highlight .mf, html[data-theme="dark"] d-article .highlight .nb,
  html[data-theme="dark"] d-article .highlight .bp, html[data-theme="dark"] d-article .highlight .o {
    color: #79c0ff;
  }
  html[data-theme="dark"] d-article .highlight .c, html[data-theme="dark"] d-article .highlight .c1,
  html[data-theme="dark"] d-article .highlight .cm, html[data-theme="dark"] d-article .highlight .ch {
    color: #8b949e;
  }
  html[data-theme="dark"] d-article :not(pre) > code {
    background: rgba(110, 118, 129, 0.4);
    color: #e6edf3;
  }

  d-article .dt-fig-dark {
    display: none;
  }
  html[data-theme="dark"] d-article .dt-fig-light.dt-has-dark {
    display: none;
  }
  html[data-theme="dark"] d-article .dt-fig-dark {
    display: block;
  }
  @media print {
    html[data-theme="dark"] d-article .dt-fig-light.dt-has-dark {
      display: block;
    }
    html[data-theme="dark"] d-article .dt-fig-dark {
      display: none;
    }
  }

  d-article .cite-nobr { white-space: nowrap; }
  d-article .cite-nobr d-cite { white-space: normal; }
---
## 1 New math skills, or a new answer format?

Deletion Tuning (DT) <d-cite key="lu2026deleting"></d-cite> fine-tunes a language model by setting fewer than 0.05% of the weights to zero. By doing this, the authors report strong gains on grade-school math, ranging from +23 to +53 percentage points across three Llama models (with 1B, 3B, and 8B parameters), measured on the GSM8K benchmark <span class="cite-nobr"><d-cite key="cobbe2021training"></d-cite>.</span> The authors interpret these gains as evidence that the models are acquiring new capabilities and solving problems they previously couldn't. In many cases, though, replies that the scorer rejects already state the right answer, just in a slightly different format. When we score replies by the answer they give rather than their format, the gain shrinks from 28 to about 2 points for the 3B model, from 23 to under 1 for the 8B, and from 54 to below 7 for the 1B in our reproduction.

While teaching a model to output its answer in the correct format is a real capability, these results don't show that the models acquire new math capabilities. As we'll see, simply telling the model the required answer format in the prompt already achieves about 90% of that gain for the 8B and 3B models.

Figure 1 walks through a concrete example of DT on GSM8K. In this example, the scorer expects the answer to be formatted as `#### 18`. The 3B and 8B base models<d-footnote markdown="span">Throughout this post, the *base model* is the checkpoint DT starts from: Llama-3.2-1B-Instruct, Llama-3.2-3B-Instruct, Meta-Llama-3-8B-Instruct, and Qwen2.5-7B. Notably, the Llama models are already instruction-tuned, while Qwen isn't.</d-footnote> frequently write `#### $18` instead, whereas the 1B model mostly leaves the answer line blank. Still, for the 1B model and Qwen2.5-7B, DT improves task performance beyond formatting, as we'll discuss in Section 8.

Our findings extend beyond DT. Whenever training and evaluation share a strict scorer, a model can raise its score by learning the answer format alone, so papers should report how much of a gain comes from formatting. To measure this, it makes sense to normalize formatting and then re-score the replies, or to tell the models the required format in their prompts. For DT on the Llama 3B and 8B models, these checks attribute about 90 to 98% of the gain to format.

<div class="dt-fig-light dt-has-dark">{% include figure.liquid path="assets/img/2027-04-30-deletion-tuning-format/figure1_worked_example.svg" class="img-fluid" alt="Worked example: GSM8K test item 0, base vs. Deletion Tuning" %}</div>
<div class="dt-fig-dark">{% include figure.liquid path="assets/img/2027-04-30-deletion-tuning-format/figure1_worked_example-dark.svg" class="img-fluid" alt="Worked example: GSM8K test item 0, base vs. Deletion Tuning" %}</div>

<div class="caption" markdown="span">Figure 1: Outputs from the Llama-3-8B-Instruct base and its DT-tuned version on an example GSM8K question, using greedy decoding. Both models reach the correct answer, but the default scorer grades the base model's answer as incorrect, because it says `$18` rather than `18`.</div>

## 2 What Deletion Tuning claims and gets right

Lu et al. <d-cite key="lu2026deleting,lu2026code,lu2026masks"></d-cite> propose DT in a NeurIPS 2026 paper and publicly release their code and learned masks. DT uses Group Relative Policy Optimization (GRPO) to learn one bit per weight in the MLP gate projections, marking whether that weight should be kept or removed. The masks learned this way are tiny, requiring only 8.4 MB for Llama 8B, compared to roughly 30 GB for a model trained with full fine-tuning (FFT). The paper explores whether models fine-tuned purely through such masking can learn new capabilities, and concludes that they can.

The paper's headline finding is that DT matches FFT across Llama and Qwen models up to 30B and over three post-training regimes: reinforcement learning (RL), supervised fine-tuning (SFT), and on-policy distillation (OPD). The authors also find that DT causes far less forgetting than FFT while reaching about the same GSM8K score on the 3B and 8B models.

In this post, we focus on the RL results for Llama on GSM8K, which show the paper's largest gains (+23 to +53 points) and much of its evidence for new capabilities, including problems DT solves that the base model never solves, even with 128 attempts (Section 7). We reproduced the paper's GSM8K results for the three Llama models and its Qwen2.5-7B results, using the released masks and the authors' scorers, without retraining.<d-footnote markdown="span">For the Llama models, we match the reported accuracies within about one point. For Qwen2.5-7B, which the authors score with their own grader over six benchmarks, our gain is somewhat lower than reported (9.6 vs. 12.1 points).</d-footnote> Our claims cover only these results; we take the mask size, the comparison to FFT and other baselines, and the forgetting results as reported.

## 3 How a GSM8K answer is scored

GSM8K's reference solutions end with `#### 18` (where `18` is the answer), and the authors' prompt asks the model to print its answer after `####`, but doesn't provide additional instructions regarding formatting. The scorer is the default GSM8K reward function in `verl` <span class="cite-nobr"><d-cite key="sheng2024hybridflow"></d-cite>,</span> an open-source library for training language models with RL; we'll call it the *default* scorer. Using a regular expression, it looks up the final `####` span in the model's output and extracts the number following it to compare it with the reference number. However, the regex expects a number directly after `#### `, so `#### $18` doesn't match, and the later `$` removal never sees it. Similarly, `18.00` matches the regex but isn't normalized, so it is compared against `18` as text and therefore deemed incorrect. The same scorer is used during training, and also for the other evaluated fine-tuning methods on GSM8K, so the problem isn't exclusive to DT.

```python
# Simplified from verl's gsm8k.py (strict method)
def compute_score(solution_str, ground_truth):
    pattern = "#### (\\-?[0-9\\.\\,]+)"
    solutions = re.findall(pattern, solution_str)
    if len(solutions) == 0:
        return 0  # no match
    final_answer = solutions[-1].replace(",", "")
    final_answer = final_answer.replace("$", "")
    if final_answer == ground_truth:  # compared as text
        return 1
    return 0
```

| Reply ends with | Score |
|---|---|
| `#### 18` | 1 |
| `#### $18` | 0 (no regex match) |
| `#### 18.00` | 0 (`"18.00"` ≠ `"18"`) |

To see how much of a gain depends on these details, we also score every reply by the answer it states, using what we call the *forgiving* scorer. It takes the first number on the last `####` line, ignoring symbols such as `$` and any words around it. If that line has no number, it looks for "the answer is" or `\boxed{}` in the model's reasoning, and otherwise takes the last number in the reply. It compares numbers, not text, so `18.00` counts as `18`.

## 4 Why the base model fails: the dollar sign

In the GSM8K test set, we label 412 of the 1,319 problems (31%) as money questions, since the question or its reference solution contains a `$` symbol. Under the default scorer, these questions contribute 87.5% of the gain achieved on the 8B model: +65 points on them, and only +4 on the others (see Figure 2). Under that scorer, the 8B base model achieves only 17% on money questions and 79% on other questions. After DT, it achieves 82% and 83%. Judged by the answer it states, the base model already scores as well as DT on both (82% and 83%). The 3B model shows the same pattern, though even under the forgiving scorer, its base model is a little weaker on money questions than on the others (78% vs. 81%). DT removes the `$` from the answer line but keeps it in the reasoning. On the 8B model, 69% of the base model's money answers contain `#### $`, compared to none after DT.

<div class="dt-fig-light dt-has-dark">{% include figure.liquid path="assets/img/2027-04-30-deletion-tuning-format/figure2_dollar_split.svg" class="img-fluid" alt="Dollar split" %}</div>
<div class="dt-fig-dark">{% include figure.liquid path="assets/img/2027-04-30-deletion-tuning-format/figure2_dollar_split-dark.svg" class="img-fluid" alt="Dollar split" %}</div>

<div class="caption" markdown="span">Figure 2: Under the default scorer, DT's gain is substantially larger on questions with a `$` symbol in the question or reference solution for the 3B and 8B models. The 1B base model mostly leaves the answer line empty, so it gains everywhere from being trained to format its answers correctly. All models use greedy decoding; results are over all 1,319 test problems, and we report 95% paired bootstrap intervals.</div>

## 5 How much of the gain is format

In Figure 3, we re-score model answers with increasingly lenient scorers: one that allows the `$`, then also an appended `.00`, and finally our forgiving scorer. If the scorer actually removed the `$` before grading, the 8B gain would drop from 23 points to 8 points, so the dollar sign alone accounts for roughly two-thirds of the gain.

Without changing a single reply, the 8B base model improves from 60% to 83% under the forgiving scorer<d-footnote markdown="span">To verify the additionally accepted answers, we had Claude Opus 5.5 check a random sample of 20 per model; all 60 were correct. In a second check, Opus labeled 195 credited replies without seeing the reference answer or the scorer's verdict; all 195 were correct.</d-footnote>, which makes it match the performance of the DT-tuned model.<d-footnote markdown="span">Meta's model cards report 8-shot GSM8K accuracies of 44.4 (1B), 77.7 (3B), and 79.6 (8B) for these Instruct models. This is consistent with our forgiving-scorer base accuracies (49.0, 80.1, 82.6) and far from the default-scorer ones (1.4, 53.1, 59.7), although the cards use a different prompt.</d-footnote> When scored by the stated answer, DT's gain shrinks to just +0.4 points on the 8B model and +1.5 on the 3B. That means 98% of our reproduced gain on the 8B model, and 95% on the 3B, comes from answer format.

<div class="dt-fig-light dt-has-dark">{% include figure.liquid path="assets/img/2027-04-30-deletion-tuning-format/figure3_reading_ladder.svg" class="img-fluid" alt="Reading ladder" %}</div>
<div class="dt-fig-dark">{% include figure.liquid path="assets/img/2027-04-30-deletion-tuning-format/figure3_reading_ladder-dark.svg" class="img-fluid" alt="Reading ladder" %}</div>

<div class="caption" markdown="span">Figure 3: Reading the same replies more forgivingly, one habit at a time, closes most of DT's gain over the base models. We start with the paper's default scorer, which accepts only `#### 18`, then also accept `#### $18`, then also `#### 18.00`, and finally read the answer the reply states (the first number on its answer line, or the last number in the reply if that line has none). All models use greedy decoding; results are over all 1,319 test problems, and we report 95% paired bootstrap intervals for the DT lead.</div>

## 6 Can a prompt sentence do the same?

The prompt used by the authors ends with:

> Let's think step by step and output the final answer after "####".

To check whether the correct answer format can be achieved by providing additional instructions, we added one sentence to the prompt:

> After "####", write only the number, with no "\\$" sign, units or words.

Using this updated prompt and the default scorer, the 8B base model's performance increases from 60% to 81%, roughly 91% of the gain achieved by DT, and the same holds for the 3B base model. With the sentence, no reply contains `#### $` anymore, while the share of correctly stated answers barely changes. When both models are given this updated prompt, DT and the base model end up scoring about the same (within 1.5 points under the default scorer, and within 0.3 under the forgiving one).

## 7 The "never solved" problems are mostly format too

The share of problems a model solves at least once in k attempts is called pass@k. A central piece of the paper's evidence for new math capabilities is a group of GSM8K problems that the 8B base model never gets right under the default scorer, even at k = 128, most of which DT solves. In our runs, this group consists of 41 problems. Under the default scorer, DT's advantage on these problems holds up. Under the forgiving scorer, however, the base model already solves 34 of the 41 (with `top_p=1.0`<d-footnote markdown="span">The paper doesn't specify which value for `top_p` was used; we evaluated 0.9 and 1.0 and observed the same pattern.</d-footnote>). Of the remaining 7 problems, DT solves only 1, and 1 of the 34 is solved by the base model but never by DT. Consequently, DT's lead on pass@128 (4.3 points in the paper, 2.5 in our runs) shrinks to essentially zero. Figure 4 lets you compare both scorers for any number of attempts.

<div class="l-body"><iframe src="{{ 'assets/html/2027-04-30-deletion-tuning-format/figure4_passk_explorer.html' | relative_url }}" title="pass@k per problem, base model vs. Deletion Tuning" frameborder="0" scrolling="no" height="665px" width="100%"></iframe></div>

<div class="caption" markdown="span">Figure 4: We compare the base and DT-tuned Llama-3-8B-Instruct models on the GSM8K test set when given different numbers of attempts. Each dot represents one of the 1,319 test problems. The axes correspond to the respective models' chance of solving a problem within k attempts, as estimated from 128 sampled attempts per problem at temperature 1 and `top_p` 1.0. Under the default scorer, DT looks better on many problems. Under the forgiving scorer, DT's lead nearly vanishes.</div>

## 8 Where Deletion Tuning does more than format

In two settings we checked, DT genuinely improves math capabilities beyond answer format. For the 1B Llama model, DT is still ahead of the base model by about 5 to 7 points, even under the forgiving scorer.<d-footnote markdown="span">The 1B base model mostly writes its answer in prose and leaves the `####` line empty.</d-footnote> With the prompt sentence from Section 6, the 1B model still fails to reliably format its answer correctly (because it then outputs `####18`, without the space), which DT fixes. Further, the authors trained Qwen2.5-7B on a different math dataset, SimpleRL-Zoo <span class="cite-nobr"><d-cite key="zeng2025simplerl"></d-cite>,</span> and evaluated it on six related benchmarks. The base model already formats 94% of its answers correctly, and DT still gains 9.6 points in our reproduction (12.1 according to the paper), of which at most 1.3 come from format (see Figure 5).

<div class="dt-fig-light dt-has-dark">{% include figure.liquid path="assets/img/2027-04-30-deletion-tuning-format/figure5_qwen7b.svg" class="img-fluid" alt="Qwen2.5-7B" %}</div>
<div class="dt-fig-dark">{% include figure.liquid path="assets/img/2027-04-30-deletion-tuning-format/figure5_qwen7b-dark.svg" class="img-fluid" alt="Qwen2.5-7B" %}</div>

<div class="caption" markdown="span">Figure 5: On Qwen2.5-7B, whose base model already formats most answers correctly (94%), DT scores higher on all six benchmarks. Here, we use the authors' own scorer, and report the performance of the base model and DT trained on SimpleRL-Zoo data, with 95% Wilson intervals per benchmark.</div>

## 9 What to report, limitations, open questions

The checks that we used throughout this post aren't new <span class="cite-nobr"><d-cite key="chang2026learned,lyu2026same"></d-cite>,</span> but were absent from DT's evaluation, where they erase its strongest evidence.

To make gains attributed to RL interpretable, we recommend that authors audit the scorer's implementation to check whether it actually rewards and tests the behavior they care about. To this end, it also makes sense to report the base model's performance under a forgiving scorer. Further, a random sample of replies the scorer accepts and of those it rejects should be validated, ideally by hand. In particular, problems that the base model "never solves", but the trained model does, should be audited carefully.

Our work has several limitations. We checked the Llama GSM8K and Qwen2.5-7B results with the released masks, without retraining any model. We did not evaluate SFT, OPD, FFT, LoRA, the random sparse baseline, or forgetting. In particular, we do not test whether DT can teach the 3B and 8B models new math capabilities when trained with a forgiving scorer.

Importantly, we do not claim that DT fails or that all of the Llama gain is format. We merely attribute a large portion of the gain to format learning, which challenges the conclusion that DT teaches the model new capabilities on GSM8K. For future work, it would be interesting to check whether the gains from other RL methods evaluated in the paper are also mostly driven by format. From a mechanistic interpretability perspective, exploring which of the deleted weights fix the format (e.g., which weights remove the `$`?) could also be insightful.

## 10 Related work

RL gains in math, for example obtained via GRPO, can largely come from learning the answer format: on GSM8K, Chang et al. <d-cite key="chang2026learned"></d-cite> find that closing the gap between a strict and a lenient scorer accounts for 92.8% and 83.5% of GRPO's strict gains on two models, and that rephrasing the prompt or adding one example shrinks the base model's gap.

Similar format issues have been observed in other RL gains: Lyu <d-cite key="lyu2026same"></d-cite> traces most out-of-domain multiple-choice gains of released RL-trained models to learning to format answers in LaTeX `\boxed{}` style.

Other work shows that some gains just elicit capabilities already present in the base model: RL often doesn't let the model solve new problems, but only trains it to require fewer attempts <span class="cite-nobr"><d-cite key="yue2025does"></d-cite>,</span> and Du et al. <d-cite key="du2026what"></d-cite> find that all 29 GSM8K problems "fixed" by RL are also solved by the base model within 64 attempts. Chandak et al. <d-cite key="chandak2025incorrect"></d-cite> argue that various RL papers underreport base-model accuracy, for example by using an overly strict scorer, which inflates the gains attributed to RL.

Our code, stored replies, and figure scripts are in our anonymous repository <https://anonymous.4open.science/r/deletion-tuning-format/>.

*AI-use note:* All text was written by the authors; AI was used sparingly to improve grammar and the flow of individual sentences. Code, experiments, and figures were created together with Claude Opus 5.5.
