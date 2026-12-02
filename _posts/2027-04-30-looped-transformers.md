---
layout: distill
title: Do More Loops Mean Better Reasoning?
description: >-
  Looped language models add computation by repeatedly applying shared weights to internal representations before predicting each token.
  We investigate how recurrent depth affects mathematical accuracy, what information becomes accessible inside their recurrent states, and whether additional computation helps models detect or instead propagate errors.
date: 2027-04-30
future: true
authors:
  - name: Anonymous
bibliography: 2027-04-30-looped-transformers.bib
toc:
  - name: TL;DR
  - name: Two Ways to Think Longer
  - name: Looped Models and How We Test Them
    subsections:
      - name: How a Looped Model Computes
      - name: Experimental Setup
  - name: Does More Computation Improve Accuracy?
    subsections:
      - name: "GSM8K: How accuracy changes with recurrent depth"
      - name: "MATH-500: Does the pattern generalise?"
  - name: What Happens Inside the Loop?
    subsections:
      - name: What Information Becomes Available Across Loops?
      - name: Do Recurrent States Causally Influence the Next Result Digit?
  - name: When Does Computation Help or Hurt?
    subsections:
      - name: How Often Do Additional Loops Fix or Break Answers?
      - name: Do Additional Loops Correct or Reinforce an Injected Error?
  - name: How Does Problem Structure Affect the Benefit of More Loops?
    subsections:
      - name: Increasing Operation Count at Fixed Dependency Depth
      - name: Increasing Dependency Depth at Fixed Operation Count
  - name: Putting It Together
  - name: Limitations
  - name: Conclusion
_styles: |
  d-article figure > figcaption.caption {
    color: var(--global-text-color);
    opacity: 1;
    text-align: start;
  }

  d-article .loops-figure-html {
    container-type: inline-size;
  }

  d-article .loops-figure-html > iframe {
    display: block;
    width: 100%;
    height: calc(45.65cqw + 104px);
    border: 0;
  }

  d-article .loops-figure-architecture {
    scroll-margin-top: 4rem;
  }

  d-article .loops-figure-architecture > iframe {
    height: calc(50.05cqw + 92px);
  }

  d-article .loops-figure-plot > iframe {
    height: 350px;
  }

  d-article .loops-figure-transitions > iframe {
    height: 355px;
  }

  d-article .loops-figure-complexity > iframe {
    height: 425px;
  }

  d-article .loops-figure-evidence > iframe {
    height: 395px;
  }

  @container (max-width: 460px) {
    d-article .loops-figure-html > iframe {
      height: calc(185.15cqw + 104px);
    }

    d-article .loops-figure-architecture > iframe {
      height: calc(193cqw + 106px);
    }

    d-article .loops-figure-plot > iframe {
      height: 350px;
    }

    d-article .loops-figure-transitions > iframe {
      height: 370px;
    }

    d-article .loops-figure-complexity > iframe {
      height: 730px;
    }

    d-article .loops-figure-evidence > iframe {
      height: 705px;
    }

    d-article .loops-figure-single > iframe {
      height: 395px;
    }
  }

  d-article .loops-table-scroll {
    overflow-x: auto;
    margin-block-end: 1rem;
  }

  d-article .loops-table-scroll table {
    min-width: 36rem;
    margin-block-end: 0;
  }

  d-article .loops-table-accuracy table {
    min-width: 65rem;
  }

  d-article .loops-summary {
    --loops-accent: #397d8c;
    margin-block: 1.6rem;
    padding: 1rem clamp(1rem, 4vw, 1.5rem) 1.15rem;
    border: 1px solid color-mix(in srgb, var(--loops-accent) 44%, var(--global-bg-color, #fff));
    border-inline-start: 4px solid var(--loops-accent);
    border-radius: 0.75rem;
    background: color-mix(in srgb, var(--global-bg-color, #fff) 91%, var(--loops-accent));
  }

  d-article .loops-summary h3 {
    margin: 0 0 0.65rem;
    font-size: 1.2rem;
  }

  d-article .loops-summary ul {
    margin: 0;
    padding-inline-start: 1.25rem;
  }

  d-article .loops-summary li + li {
    margin-block-start: 0.45rem;
  }

  /* Collapsible experimental details and result tables */
  d-article details.loops-details {
    margin-block: 1.25rem;
    padding: 0.6rem 1rem;
    border: 1px solid color-mix(in srgb, #397d8c 35%, var(--global-bg-color, #fff));
    border-radius: 0.6rem;
  }

  d-article details.loops-details > summary {
    cursor: pointer;
    font-weight: 600;
  }

  d-article details.loops-details[open] > summary {
    margin-block-end: 0.6rem;
  }
---

<section class="loops-summary" aria-labelledby="tl-dr" markdown="1">

### TL;DR {#tl-dr}

- **More loops improve accuracy, but the gains are not sustained indefinitely.** Models improve substantially at early recurrent depths, followed by smaller gains, plateaus or declines. The best-performing depth varies across models and benchmarks.
- **Recurrent states make computational information increasingly accessible.** Linear probes decode upcoming arithmetic operations with high accuracy and reveal information about leading result digits. Activation patching shows that these states have different effects on numerical predictions in Models.
- **More computation does not guarantee error correction.** When we deliberately introduce an incorrect intermediate result, both models increasingly propagate the resulting error rather than recover the original answer.
- **Problem structure matters.** Increasing the number of arithmetic operations reduces accuracy even with additional loops, while increasing dependency depth affects the two models differently.

</section>

## Two Ways to Think Longer

When a language model faces a problem that requires several dependent steps, there are two ways to give it more computation. It can **write more**: generate a chain of thought <d-cite key="wei2022chain"></d-cite>, adding intermediate tokens that become context for subsequent predictions. Or it can **think longer before each token**: a looped model repeatedly applies the same block of layers to its hidden state before producing the next token. These approaches are not mutually exclusive; a model can use both.

<figure class="loops-figure-html">
  <iframe
    src="{{ 'assets/html/2027-04-30-looped-transformers/figure-01-token-prediction.html' | relative_url }}"
    title="Figure 1. Standard and looped transformer token prediction"
    loading="lazy"
  ></iframe>
  <figcaption class="caption">
    <strong>Figure 1. Two ways to compute the next token.</strong>
    (A) A standard transformer processes the current context through its layer stack once. (B) A looped transformer repeatedly applies a shared block, updating its hidden state between passes before producing the next token. Use the controls to vary the loop count and step through a token prediction.
  </figcaption>
</figure>

**Why looping is appealing.** In a standard transformer, increasing depth means adding distinct layers, which increases the number of parameters and the memory needed to store their weights. A looped transformer reuses the same weights across recurrent steps, allowing it to perform additional computation without adding a new set of parameters for every pass.

The trade-off is that more loops still require more computation and increase sequential inference time. The total additional work depends on how much of the model is repeated. The main advantage is memory: a model can perform deeper computation without storing a separate set of weights for each additional step. Ouro <d-cite key="zhu2025scaling"></d-cite> reports that its 2.6B model matches standard models of up to 12B parameters across a range of benchmarks. In 16-bit precision, their weights require approximately 5 GB and 24 GB, respectively.

Looping also allows recurrent depth to be controlled at inference. Dory <d-cite key="fishman2026dory1"></d-cite> allows the loop count to be set for a given checkpoint, while Ouro learns an exit mechanism that can decide when to stop, up to the four recurrent steps it was trained with.

But what does the model actually do with these additional loops? An accuracy-versus-loops curve can tell us whether more computation improves the final answer, but not what happens inside the model. Does it progressively compute intermediate results? Does it use additional computation to correct mistakes, or can more computation reinforce an incorrect answer? To answer these questions, we need to look beyond final-answer accuracy and examine what happens inside the loop.

We investigate this through four questions:

1. **Does more computation improve accuracy?** How does mathematical accuracy change as we increase the number of loops?
2. **What happens inside the loop?** What computational information becomes available across recurrent states, and does it influence the model's predictions?
3. **When does computation help or hurt?** Do additional loops correct mistakes, or can they reinforce existing errors?
4. **How does problem structure affect the benefit of more loops?** How do the number of arithmetic operations and the dependencies between them affect the benefits of recurrent computation?

## Looped Models and How We Test Them

### How a Looped Model Computes

A standard transformer passes its input through a fixed stack of distinct layers, each with its own weights. A looped model instead repeatedly applies a shared block of layers. Starting from an initial hidden state $h^{(0)}$, each recurrent step updates the state from the previous one:

$$
h^{(k)} = f_\theta(h^{(k-1)}), \qquad k = 1,\ldots,K.
$$

Here, $\theta$ represents the shared parameters and $K$ is the number of recurrent steps. Increasing $K$ allows the model to perform more computation without increasing its parameter count. This computation happens within the hidden states before the next token is produced. The equation is a simplified description; the two models we study differ in how they implement this recurrence and incorporate the original input.

**Dory** <d-cite key="fishman2026dory1"></d-cite> splits a normalized GPT backbone into three parts: an 8-layer input block that runs once, a 20-layer recurrent block that runs $K$ times, and an 8-layer output block that runs once to produce the next-token distribution. At every recurrent step, the representation from the input block is fed back alongside the current hidden state, allowing the model to retain access to the original input.

Dory is trained to support variable recurrent depths, including a difficulty-aware training curriculum. At inference, the same checkpoint can be evaluated at different loop counts.

**Ouro** <d-cite key="zhu2025scaling"></d-cite> repeatedly applies its entire transformer stack rather than looping a separate middle block. We use the 2.6B model, which consists of 48 transformer layers and is trained with four recurrent steps during its main training stages.

Ouro also learns an adaptive exit mechanism that determines when to stop recurrent computation. In our experiments, we disable this mechanism and explicitly set the number of loops, allowing us to examine its behaviour both within and beyond its standard training depth.

<figure class="loops-figure-html loops-figure-architecture" id="figure-2">
  <iframe
    src="{{ 'assets/html/2027-04-30-looped-transformers/figure-02-dory-vs-ouro.html' | relative_url }}"
    title="Figure 2. Interactive Dory and Ouro architecture comparison"
    loading="lazy"
  ></iframe>
  <figcaption class="caption">
    <strong>Figure 2. Where Dory and Ouro loop.</strong>
    Dory repeatedly applies its 20-layer middle block and reintroduces the input representation at each step. Ouro repeatedly applies its entire 48-layer transformer stack. The figure also illustrates Ouro's learned exit mechanism, which we disable in our experiments in favour of explicitly setting the recurrent depth.
  </figcaption>
</figure>

<div class="loops-table-scroll" role="region" aria-label="Comparison of Dory and Ouro" tabindex="0" markdown="1">

| Property | Dory | Ouro |
|---|---|---|
| Backbone | Normalized GPT | Decoder-only transformer |
| What is looped | 20-layer middle block | Entire 48-layer stack |
| Input reinjection | Yes | No |
| **Training depth** | **Variable** | **Primarily 4 loops** |
| Inference depth | Configurable | Adaptive exit or fixed depth |
| Parameters | 4B | 2.6B |

</div>

**Prior work.** Sharing weights across depth predates modern large language models. The Universal Transformer <d-cite key="dehghani2018universal"></d-cite> applied a shared block repeatedly and learned when to halt computation for each position. Fan et al. <d-cite key="fan2025looped"></d-cite> studied how looped transformers generalize to longer inputs. Saunshi et al. <d-cite key="saunshi2025reasoning"></d-cite> showed that repeatedly applying a small number of layers can match much deeper non-recurrent models on reasoning tasks, with recurrent computation potentially carrying out steps of a chain of thought internally. Geiping et al. <d-cite key="geiping2026scaling"></d-cite> introduced Huginn, which uses a similar input–recurrent–output architecture to Dory and demonstrated improvements on reasoning benchmarks as recurrent depth increases at inference. Ouro extended recurrent computation into large-scale pre-training <d-cite key="zhu2025scaling"></d-cite>.

These works establish that recurrent computation can improve reasoning. What remains less understood is how models use these additional loops: what information emerges within recurrent states, whether it influences numerical predictions, and why additional computation sometimes fails to correct mistakes. These are the questions we investigate.

### Experimental Setup

We evaluate Dory (4B) and Ouro (2.6B) on standard mathematical reasoning benchmarks and controlled arithmetic problems. We keep the model weights frozen throughout our experiments. For benchmark and synthetic accuracy evaluations, we vary the number of recurrent steps at inference, while separate mechanistic experiments train probes and intervene on hidden states.

We use GSM8K <d-cite key="cobbe2021training"></d-cite> and MATH-500 <d-cite key="lightman2024let"></d-cite> to measure final-answer accuracy. Controlled arithmetic problems allow us to examine intermediate computations, error correction and the effects of problem structure.

All benchmark and synthetic accuracy experiments use four-shot explicit reasoning with greedy decoding. Each recurrent depth is evaluated independently. Because a recurrent step has different computational costs in the two architectures, we compare recurrent depths rather than equal computational budgets.

The experimental configurations, dataset construction and evaluation methods are detailed below.

<details class="loops-details" markdown="1">
<summary>Models and inference configuration</summary>

**Checkpoints.** We use `nvidia/NVIDIA-Nemotron-Labs-Dory1.0-4B-BF16` and `ByteDance/Ouro-2.6B`, with frozen weights in BF16 precision. Dory uses `n_recurrent_loops` and the `per_loop` recurrent KV-cache mode. Ouro uses an explicit `total_ut_steps` value with its learned early-exit mechanism disabled, so every token receives the requested number of steps.

| Setting            | Value                                                                                       |
| ------------------ | ------------------------------------------------------------------------------------------- |
| Precision          | BF16                                                                                        |
| Decoding           | Greedy; sampling disabled                                                                   |
| Context length     | 4,096 tokens                                                                                |
| Maximum new tokens | 2,048                                                                                       |
| Prompting          | Four-shot explicit reasoning                                                                |
| Evaluation seed    | 0                                                                                           |
| Software           | PyTorch 2.7.0+cu128; Transformers 5.24.1 (Dory), 4.56.2 (Ouro); Hugging Face Datasets 4.0.0 |

Both models are tested at loops 1–6 on GSM8K and MATH-500. Synthetic accuracy and error injection use 1, 2 and 4 loops. Mechanistic experiments inspect state 0 and states after each of four loops.

</details>

<details class="loops-details" markdown="1">
<summary>Benchmark evaluation and scoring</summary>

We use the complete test splits without question exclusions. The same questions and demonstrations are used at every recurrent depth.

| Setting        | GSM8K                                           | MATH-500                                        |
| -------------- | ----------------------------------------------- | ----------------------------------------------- |
| Dataset        | `openai/gsm8k`, main/test                       | `HuggingFaceH4/MATH-500`, test                  |
| Test problems  | 1,319                                           | 500                                             |
| Demonstrations | Four training examples                          | Four manually constructed examples              |
| Output         | Step-by-step reasoning, then a numerical answer | Step-by-step reasoning, then a boxed expression |

GSM8K demonstrations are selected deterministically with seed 0 from training examples with 2–4 reasoning lines, integer final answers, and questions and reasoning sequences. MATH-500 demonstrations cover nested square roots, fraction simplification, polynomial expansion and divisor counting.

The GSM8K instruction is “Solve each question by reasoning step by step, then state the final answer.” The MATH-500 instruction is “Solve each problem step by step, then give the final answer as `\boxed{...}`.” Each prompt includes the instruction, four solved demonstrations, the target question and a continuation marker.

For GSM8K, the scorer reads the number after the first `Final answer:` marker and compares it with the reference at absolute tolerance $10^{-6}$. For MATH-500, it reads the last balanced `\boxed{...}` expression, normalizes whitespace, LaTeX commands, fractions and common wrappers, and accepts normalized matches or numerical equality within $10^{-9}$. It does not perform general symbolic equivalence checking. Missing and unparsable answers count as incorrect.

</details>

<details class="loops-details" markdown="1">
<summary>Controlled arithmetic dataset</summary>

Each problem is a computation graph. Operation count $N$ is the total number of arithmetic operations; dependency depth $D$ is the longest chain of dependent operations. To obtain a requested $(N,D)$, we generate a chain of $D$ operations and attach the remaining $N-D$ operations to available operands without increasing the maximum depth.

Addition, subtraction and multiplication occur equally often. Multiplication never combines two previously computed intermediate values. Multiplication literals are 2–5; other literals are 2–99. Intermediate results are distinct positive integers from 1 to 999, and subtraction operands are reordered when needed to avoid negative results. We sample target intermediate values log-uniformly from 5 to 300 and choose valid operands closest to those targets in log space.

Symbolic expressions are rendered as natural-language word problems using shared wording templates, 48 names and six item categories. Evaluating the graph supplies the intermediate results and final answer. We generate 100 unique problems in each of seven settings: $(6,6)$, $(12,6)$, $(24,6)$, $(48,6)$, $(24,12)$, $(24,18)$ and $(24,24)$. Thus the evaluation has 700 distinct problems; $(24,6)$ is one setting shared by both sweeps.

Four fixed demonstrations use independently generated settings $(9,5)$, $(9,7)$, $(9,6)$ and $(9,9)$. Both models see the same demonstrations and test problems at 1, 2 and 4 loops. The evaluation set uses generation seed 6122448 and the demonstrations seed 515. Duplicate symbolic expressions are rejected. Accuracy is measured against the graph's final answer, with no test exclusions.

</details>

<details class="loops-details" markdown="1">
<summary>Linear probes and activation patching</summary>

**Linear probes.** We generate 3,600 separate 12-operation, depth-six problems with seed 777001, disjoint from the synthetic evaluation set and its demonstrations. Under teacher forcing on gold reasoning, we capture hidden states immediately before the first operand of each calculation step is written, before recurrence and after each of four steps in a single four-loop pass. Dory's state 0 is the input-block output; Ouro's state 0 is the token embedding. Later states are successive recurrent outputs, normalized for Ouro.

Separate multinomial linear classifiers predict the next operator (addition, subtraction or multiplication) or the upcoming result's first decimal digit. We split by problem so steps from one problem cannot cross subsets.

| Split      | Problems | Reasoning-step instances |
| ---------- | -------: | -----------------------: |
| Train      |    2,523 |                   30,276 |
| Validation |      358 |                    4,296 |
| Test       |      719 |                    8,628 |

Representations are standardized using training statistics. Each classifier has a bias term and uses full-batch AdamW for 300 iterations at learning rate 0.003, with cross-entropy and L2 regularization. We choose among coefficients 0.001, 0.01, 0.1 and 1.0 by validation accuracy; initialization seed is 0. We report accuracy on the 8,628 held-out steps. Majority baselines come from training labels and are evaluated on the test set; shuffled training labels provide an additional control.

**Activation patching.** With seed 99, we generate 1,200 source–base pairs of 12-operation, depth-six problems. A pair shares its graph, operations and wording but changes exactly one literal. Downstream results are recomputed while preserving digit lengths; the first result digits at the intervention position differ, and token layouts are verified identical. Both runs use four recurrent steps under teacher forcing. We replace the base state immediately before a result is written with the corresponding source state, separately at states 0–4 and jointly across all inspected states.

We retain pairs only when both unpatched runs correctly predict their respective first result digits: 1,194 pairs for Dory and 1,200 for Ouro. Transfer is the proportion whose patched most-probable next token matches the source's first result digit. Unpatched source transfer is zero by construction. This measures first-digit next-token transfer under teacher forcing, not a complete numerical result or final-answer transfer.

</details>

<details class="loops-details" markdown="1">
<summary>Answer transitions and error injection</summary>

**Answer transitions.** We pair benchmark predictions across depths by their original question IDs and classify each answer with the corresponding final-answer scorer. Between consecutive depths, wrong-to-right counts corrections and right-to-wrong counts regressions. Their difference is the net change in correct answers; divided by paired questions, it gives the accuracy change.

**Wrong-result injection.** We use the 12- and 24-operation, depth-six synthetic subsets. For each model, we keep its own correct four-loop solutions whose written equations match the gold equation set. Eligible intervention equations occur early, in the middle or late, exclude the first and final calculation, and feed a later calculation. A control retains the correct numerical result; injection changes only that result, preserving operands and operation. With seed 7 we add a nonzero integer offset from −10 to +10; the new value must stay within 1–999 and not already occur in the question or equations.

Each continuation prompt contains the same four demonstrations, the target problem and the reasoning prefix through the selected equation. The control and injected continuations are generated independently at 1, 2 and 4 loops. Multiple prefixes may come from one base solution; positions are pooled and model-specific eligible prefixes differ. At $N=12$, there are 284 Dory and 281 Ouro prefixes per condition, from about 95 and 94 clean solutions. At $N=24$, there are 231 and 186 prefixes per condition, from 77 and 62 clean solutions.

Reevaluating the computation graph with the altered assignment gives the propagated-error target. **Recovered** means the generated final answer matches the original gold answer; **followed error** means it matches that propagated target; **neither** includes other, missing and unparsable answers. Rates use all evaluated prefixes at each depth. Generations reaching the 2,048-token limit are scored normally and remain in the denominator; recorded injection prompts were not truncated.

</details>

## Does More Computation Improve Accuracy?

We measure final-answer accuracy across recurrent depths for Dory and Ouro on GSM8K and MATH-500. Both models are evaluated at one to six loops, allowing us to examine how additional recurrent computation affects mathematical reasoning.

### GSM8K: How accuracy changes with recurrent depth

GSM8K contains 1,319 natural-language mathematical reasoning problems. We evaluate both models at increasing recurrent depths to measure how their final-answer accuracy changes.

<figure class="loops-figure-html loops-figure-plot" id="figure-3">
  <iframe
    title="Figure 3. Final-answer accuracy on GSM8K by recurrent depth for Dory and Ouro"
    src="{{ 'assets/html/2027-04-30-looped-transformers/figure-03-gsm8k-accuracy.html' | relative_url }}"
    loading="lazy"
  ></iframe>
  <figcaption class="caption">
    <strong>Figure 3. Final-answer accuracy on GSM8K (1,319 questions) across recurrent depths 1–6.</strong>
    Both models use four-shot explicit reasoning and greedy decoding. The expandable table reports correct-answer counts and accuracy.
  </figcaption>
</figure>

<details class="loops-details" markdown="1">
<summary>GSM8K accuracy data</summary>

| Model | Loops | Correct / 1,319 | Accuracy |
| ----- | ----: | --------------: | -------: |
| Dory  |     1 |           1,086 |    82.3% |
| Dory  |     2 |           1,165 |    88.3% |
| Dory  |     3 |           1,194 |    90.5% |
| Dory  |     4 |           1,190 |    90.2% |
| Dory  |     5 |           1,193 |    90.4% |
| Dory  |     6 |           1,183 |    89.7% |
| Ouro  |     1 |             456 |    34.6% |
| Ouro  |     2 |             948 |    71.9% |
| Ouro  |     3 |           1,102 |    83.5% |
| Ouro  |     4 |           1,135 |    86.1% |
| Ouro  |     5 |           1,128 |    85.5% |
| Ouro  |     6 |           1,111 |    84.2% |

</details>

Both models improve substantially at early recurrent depths, but their accuracy profiles differ. Ouro rises from 34.6% at one loop to 86.1% at four loops, before declining to 84.2% at six loops. Dory starts at a much higher 82.3%, reaches 90.5% at three loops, and remains relatively stable between 89.7% and 90.4% through six loops.

The results suggest that additional recurrent computation can substantially improve mathematical accuracy, but the gains are not unlimited. The extent of the improvement and the depth at which performance peaks differ between the two models.

### MATH-500: Does the pattern generalise?

We next evaluate both models on MATH-500, a benchmark of 500 mathematical problems, to examine whether the accuracy trends observed on GSM8K also appear on a different set of problems.

<figure class="loops-figure-html loops-figure-plot" id="figure-4">
  <iframe
    title="Figure 4. Strict final-answer accuracy on MATH-500 by recurrent depth for Dory and Ouro"
    src="{{ 'assets/html/2027-04-30-looped-transformers/figure-04-math500-accuracy.html' | relative_url }}"
    loading="lazy"
  ></iframe>
  <figcaption class="caption">
    <strong>Figure 4. Strict final-answer accuracy on MATH-500 (500 questions) across recurrent depths 1–6.</strong>
    Both models use four-shot explicit reasoning and greedy decoding. The expandable table reports correct-answer counts and accuracy.
  </figcaption>
</figure>

<details class="loops-details" markdown="1">
<summary>MATH-500 accuracy data</summary>

| Model | Loops | Correct / 500 | Accuracy |
| ----- | ----: | ------------: | -------: |
| Dory  |     1 |           329 |    65.8% |
| Dory  |     2 |           373 |    74.6% |
| Dory  |     3 |           372 |    74.4% |
| Dory  |     4 |           382 |    76.4% |
| Dory  |     5 |           377 |    75.4% |
| Dory  |     6 |           378 |    75.6% |
| Ouro  |     1 |           130 |    26.0% |
| Ouro  |     2 |           250 |    50.0% |
| Ouro  |     3 |           265 |    53.0% |
| Ouro  |     4 |           264 |    52.8% |
| Ouro  |     5 |           266 |    53.2% |
| Ouro  |     6 |           271 |    54.2% |

</details>

The same broad pattern appears on MATH-500: both models show their largest improvement between one and two loops, followed by smaller changes at greater depths. Dory improves from 65.8% to 74.6% over its first additional loop, reaching its highest observed accuracy of 76.4% at four loops. Ouro improves from 26.0% to 50.0% over the same transition, before making smaller gains and reaching 54.2% at six loops.

Although both models benefit from additional computation, their accuracy profiles differ. Dory maintains relatively stable performance after its initial improvement, while Ouro continues to show smaller gains across the evaluated depths.

Together, the GSM8K and MATH-500 results show that additional recurrent computation can improve mathematical accuracy, particularly at early depths. However, the benefits diminish at greater depths and depend on both the model and the benchmark.

Final-answer accuracy tells us whether a model produces the correct answer, but not what happens inside its recurrent states as computation increases. We next investigate what information becomes available across loops and whether it influences the model's predictions.

## What Happens Inside the Loop?

We investigate internal computation in two stages: first, what information can be decoded from recurrent states, and then whether intervening on those states influences numerical predictions.

### What Information Becomes Available Across Loops?

We first ask whether computational information becomes easier to extract as the models perform more recurrent steps. We train linear probes—simple classifiers operating on frozen hidden representations—to predict two targets: the next arithmetic operation and the leading digit of the upcoming numerical result.

Using teacher-forced gold reasoning, we capture hidden states at the token position immediately before the first operand of each calculation step is written. We inspect the initial state before recurrence and the states after each of four recurrent steps.

Linear probes measure how easily information can be extracted from a representation. They do not establish whether the model itself uses that information to produce its predictions.

<figure class="loops-figure-html loops-figure-evidence" id="figure-5">
  <iframe
    title="Figure 5. Linear probe accuracy across recurrent states"
    src="{{ 'assets/html/2027-04-30-looped-transformers/figure-05-linear-probes.html' | relative_url }}"
    loading="lazy"
  ></iframe>
  <figcaption class="caption">
    <strong>Figure 5. Linear probe accuracy across recurrent states.</strong>
    Probes predict the next arithmetic operator and the upcoming result's leading digit from teacher-forced hidden states, captured immediately before the first operand of each calculation step. State 0 is the initial state before recurrence; states 1–4 follow successive recurrent steps. Dashed lines indicate majority-class baselines. Results are measured on 8,628 held-out calculation steps from 719 problems.
  </figcaption>
</figure>

<details class="loops-details" markdown="1">
<summary>Linear probe accuracy data</summary>

| Target               | Model | State 0 | Loop 1 | Loop 2 | Loop 3 | Loop 4 |
| -------------------- | ----- | ------: | -----: | -----: | -----: | -----: |
| Next operator        | Dory  |   52.3% |  97.6% |  99.8% |  99.8% |  99.9% |
| Next operator        | Ouro  |   33.3% |  70.3% |  97.9% |  99.8% |  99.8% |
| Result leading digit | Dory  |   31.7% |  50.7% |  59.1% |  58.9% |  58.2% |
| Result leading digit | Ouro  |   33.0% |  34.9% |  50.9% |  53.3% |  56.0% |

</details>

The results reveal two different patterns. Information about the next operation becomes highly decodable after just a few recurrent steps. Dory reaches 97.6% after one loop, while Ouro rises from 70.3% to 99.8% by the third loop.

Information about the numerical result develops more gradually. Dory's leading-digit probe peaks at 59.1% after two loops, while Ouro improves progressively, reaching 56.0% after four loops.

These results suggest that recurrent computation makes different kinds of computational information increasingly accessible, but they do not establish whether the models use this information when producing their numerical predictions.

### Do Recurrent States Causally Influence the Next Result Digit?

To investigate whether recurrent states influence numerical predictions, we use activation patching.

We construct pairs of problems that share the same computation structure but differ in one numerical input. We call these the source and base problems. We replace a selected hidden state in the base problem with the corresponding state from the source problem, immediately before the numerical result is written.

Under teacher forcing, we then check whether the patched model's most probable next token changes to the source problem's first result digit. We repeat this intervention at different recurrent states to examine how the influence changes across loops.

We retain only pairs in which both unpatched problems correctly predict their respective first result digits. This gives us 1,194 usable pairs for Dory and 1,200 for Ouro.

<figure class="loops-figure-html loops-figure-evidence loops-figure-single" id="figure-6">
  <iframe
    title="Figure 6. Source first-result-digit transfer after activation patching"
    src="{{ 'assets/html/2027-04-30-looped-transformers/figure-06-result-patching.html' | relative_url }}"
    loading="lazy"
  ></iframe>
  <figcaption class="caption">
    <strong>Figure 6. First-result-digit transfer under activation patching.</strong>
    Percentage of usable source–base pairs in which patching transfers the source problem's first result digit to the base problem's next-token prediction under teacher forcing. Each pair must have correctly predicted its own first result digit before patching. Individual recurrent states are patched separately; “All” patches states 0–4 together. Usable pairs: 1,194 for Dory and 1,200 for Ouro.
  </figcaption>
</figure>

<details class="loops-details" markdown="1">
<summary>First-result-digit patching data</summary>

| Patched state | Dory |   Ouro |
| ------------- | ---: | -----: |
| State 0       | 0.0% |   0.0% |
| Loop 1        | 0.0% |  44.6% |
| Loop 2        | 0.0% |  89.8% |
| Loop 3        | 0.0% |  99.2% |
| Loop 4        | 3.2% | 100.0% |
| All states    | 3.2% | 100.0% |

</details>

The two models show markedly different results. In Ouro, source first-digit transfer increases from 44.6% at loop one to 100% at loop four. In Dory, transfer remains close to zero, reaching only 3.2% even when all inspected states are patched.

This suggests that recurrent states have very different causal effects on next-token predictions in the two architectures under this intervention. In Ouro, information from the source problem increasingly influences the predicted result digit. In Dory, the same intervention produces almost no transfer.

Importantly, this experiment measures the transfer of a single result digit under teacher-forced next-token prediction, not the transfer of a complete numerical result or final answer. The low transfer rate in Dory also does not rule out causal contributions through other positions or computational pathways.

The probe and patching experiments show that recurrent states contain increasingly accessible computational information, but that information does not influence the two models' predictions in the same way. We next investigate whether additional computation helps models correct mistakes or instead reinforces existing errors.

## When Does Computation Help or Hurt?

Additional computation can improve accuracy, but this does not mean every prediction improves with more loops. Some incorrect answers become correct, while others regress. We investigate these changes at two levels: tracking individual answer transitions and deliberately injecting errors into intermediate calculations.

### How Often Do Additional Loops Fix or Break Answers?

We first examine how individual predictions change between consecutive recurrent depths. For each pair of adjacent loop counts, we track two transitions:

- **Wrong → right:** A previously incorrect answer becomes correct.
- **Right → wrong:** A previously correct answer becomes incorrect.

The difference between these counts gives the net change in correct answers, showing whether additional computation produces an overall improvement or deterioration.

<figure class="loops-figure-html loops-figure-transitions" id="figure-7">
  <iframe
    title="Figure 7. GSM8K answer corrections and regressions for Dory and Ouro"
    src="{{ 'assets/html/2027-04-30-looped-transformers/figure-07-gsm8k-transitions.html' | relative_url }}"
    loading="lazy"
  ></iframe>
  <figcaption class="caption">
    <strong>Figure 7. Answer transitions on GSM8K.</strong>
    Number of questions transitioning from wrong to right and right to wrong between consecutive recurrent depths, paired by question ID and strict final-answer correctness. Results cover all 1,319 questions. Select a model to inspect its transitions.
  </figcaption>
</figure>

<details class="loops-details" markdown="1">
<summary>GSM8K transition counts</summary>

| Model | Loops | Wrong → right | Right → wrong | Net change |
| ----- | ----- | ------------: | ------------: | ---------: |
| Ouro  | 1→2   |           543 |            51 |       +492 |
| Ouro  | 2→3   |           214 |            60 |       +154 |
| Ouro  | 3→4   |            92 |            59 |        +33 |
| Ouro  | 4→5   |            44 |            51 |         −7 |
| Ouro  | 5→6   |            40 |            57 |        −17 |
| Dory  | 1→2   |           126 |            47 |        +79 |
| Dory  | 2→3   |            57 |            28 |        +29 |
| Dory  | 3→4   |            25 |            29 |         −4 |
| Dory  | 4→5   |            30 |            27 |         +3 |
| Dory  | 5→6   |            18 |            28 |        −10 |

</details>

On GSM8K, both models correct substantially more answers than they break at early recurrent depths. However, this advantage diminishes as more loops are added. For Ouro, regressions exceed corrections at the final two transitions. Dory also shows relatively small net changes beyond three loops.

This indicates that an accuracy plateau does not necessarily mean predictions have stopped changing. Corrections and regressions can continue to occur simultaneously, with their effects largely cancelling out.

We observe a similar pattern on MATH-500.

<figure class="loops-figure-html loops-figure-transitions" id="figure-8">
  <iframe
    title="Figure 8. MATH-500 answer corrections and regressions for Dory and Ouro"
    src="{{ 'assets/html/2027-04-30-looped-transformers/figure-08-math500-transitions.html' | relative_url }}"
    loading="lazy"
  ></iframe>
  <figcaption class="caption">
    <strong>Figure 8. Answer transitions on MATH-500.</strong>
    Number of questions transitioning from wrong to right and right to wrong between consecutive recurrent depths, paired by question ID and strict final-answer correctness. Results cover all 500 questions. Select a model to inspect its transitions.
  </figcaption>
</figure>

<details class="loops-details" markdown="1">
<summary>MATH-500 transition counts</summary>

| Model | Loops | Wrong → right | Right → wrong | Net change |
| ----- | ----- | ------------: | ------------: | ---------: |
| Dory  | 1→2   |            74 |            30 |        +44 |
| Dory  | 2→3   |            32 |            33 |         −1 |
| Dory  | 3→4   |            31 |            21 |        +10 |
| Dory  | 4→5   |            20 |            25 |         −5 |
| Dory  | 5→6   |            27 |            26 |         +1 |
| Ouro  | 1→2   |           146 |            26 |       +120 |
| Ouro  | 2→3   |            62 |            47 |        +15 |
| Ouro  | 3→4   |            48 |            49 |         −1 |
| Ouro  | 4→5   |            35 |            33 |         +2 |
| Ouro  | 5→6   |            34 |            29 |         +5 |

</details>

MATH-500 shows the same broad pattern. Both models achieve their largest net improvement between one and two loops: +44 correct answers for Dory and +120 for Ouro. At subsequent depths, corrections and regressions become much closer in number.

Together, these transitions show that additional computation is most beneficial at early depths. Beyond that, individual predictions continue to change, but the net improvement becomes considerably smaller.

### Do Additional Loops Correct or Reinforce an Injected Error?

The transition analysis shows that additional computation can both correct and break final answers. However, it does not tell us whether a model can recognise and correct an incorrect intermediate calculation.

To investigate this, we deliberately introduce an error into an otherwise correct reasoning trajectory. We start with each model's correct four-loop solution, select an intermediate equation, and replace its numerical result with an incorrect value. We then ask the model to continue reasoning from that point.

We compare two conditions:

- **Control:** The original correct intermediate result is retained.
- **Error injection:** The intermediate numerical result is replaced with an incorrect value, while the operands and operation remain unchanged.

We evaluate continuations at one, two and four loops, injecting errors at early, middle and late calculation positions. We conduct this experiment on 12- and 24-operation problems, keeping dependency depth fixed at six.

We distinguish between two outcomes in the injected condition:

- **Recovered:** The final answer matches the original gold answer.
- **Followed error:** The final answer matches the result obtained by propagating the injected error through the computation graph.

Other outcomes, including missing and unparsable answers, are classified separately as neither.

<figure class="loops-figure-html loops-figure-evidence" id="figure-9">
  <iframe
    title="Figure 9. Recovery and error propagation after wrong-result injection"
    src="{{ 'assets/html/2027-04-30-looped-transformers/figure-09-wrong-result-injection.html' | relative_url }}"
    loading="lazy"
  ></iframe>
  <figcaption class="caption">
    <strong>Figure 9. Recovery and error propagation after wrong-result injection.</strong>
    Percentage of continuations producing the original gold answer or following the propagated injected error at $N=12$ and $N=24$, with dependency depth $D=6$. Results compare control and error-injection conditions at one, two and four loops. Per condition, $N=12$ includes 284 Dory and 281 Ouro prefixes; $N=24$ includes 231 Dory and 186 Ouro prefixes. Multiple prefixes may come from the same original solution.
  </figcaption>
</figure>

<details class="loops-details" markdown="1">
<summary>Wrong-result injection data</summary>

**12 operations** (Dory: 284 prefixes per condition; Ouro: 281)

| Model | Outcome                  | 1 loop | 2 loops | 4 loops |
| ----- | ------------------------ | -----: | ------: | ------: |
| Dory  | Control: gold answer     |  50.0% |   98.6% |   99.6% |
| Dory  | Injected: recovered gold |   0.0% |    0.0% |    0.0% |
| Dory  | Injected: followed error |  49.6% |   97.2% |   99.3% |
| Ouro  | Control: gold answer     |   0.0% |   40.9% |   98.6% |
| Ouro  | Injected: recovered gold |   0.0% |    0.7% |    0.0% |
| Ouro  | Injected: followed error |   0.0% |   37.7% |   97.5% |

**24 operations** (Dory: 231 prefixes per condition; Ouro: 186)

| Model | Outcome                  | 1 loop | 2 loops | 4 loops |
| ----- | ------------------------ | -----: | ------: | ------: |
| Dory  | Control: gold answer     |   3.9% |   75.3% |   97.4% |
| Dory  | Injected: recovered gold |   0.0% |    0.4% |    0.0% |
| Dory  | Injected: followed error |   3.9% |   75.3% |   93.5% |
| Ouro  | Control: gold answer     |   0.0% |    1.1% |   88.2% |
| Ouro  | Injected: recovered gold |   0.0% |    0.5% |    0.0% |
| Ouro  | Injected: followed error |   0.0% |    0.5% |   87.1% |

The remaining outcomes in the injected condition are classified as neither. All percentages use the full set of evaluated prefixes.

Generations reaching the 2,048-token limit remain in the denominator and are scored normally. The following table reports their counts.

**Generations reaching the 2,048-token limit**

| $N$ | Model | Condition    | 1 loop | 2 loops | 4 loops |
| --: | ----- | ------------ | -----: | ------: | ------: |
|  12 | Dory  | Control      |     12 |       3 |       0 |
|  12 | Dory  | Wrong result |      8 |       1 |       0 |
|  12 | Ouro  | Control      |     48 |       0 |       0 |
|  12 | Ouro  | Wrong result |     49 |       0 |       0 |
|  24 | Dory  | Control      |     53 |      66 |      24 |
|  24 | Dory  | Wrong result |     44 |      66 |      18 |
|  24 | Ouro  | Control      |    108 |      22 |       0 |
|  24 | Ouro  | Wrong result |    117 |      27 |       0 |

</details>

The results reveal a striking difference between completing a correct calculation and recovering from an incorrect one.

In the control condition, additional loops substantially improve the probability of producing the correct final answer. On 12-operation problems, Dory improves from 50.0% at one loop to 99.6% at four loops, while Ouro improves from 0.0% to 98.6%.

However, when an intermediate result is deliberately corrupted, neither model recovers the original gold answer at four loops in any of the four experimental settings. Instead, both increasingly produce the final answer obtained by propagating the injected error. At four loops, error-following rates reach 99.3% for Dory and 97.5% for Ouro on 12-operation problems, and 93.5% and 87.1%, respectively, on 24-operation problems.

This reveals an important distinction: additional computation can make models better at executing a supplied reasoning trajectory without necessarily making them better at checking whether its intermediate calculations are correct.

So far, we have seen that additional computation can improve accuracy, make computational information more accessible, and help models complete reasoning trajectories. However, its benefits also depend on the difficulty and structure of the problem. We next investigate how operation count and dependency depth affect the value of additional recurrent computation.

## How Does Problem Structure Affect the Benefit of More Loops?

Two aspects of problem structure can affect mathematical difficulty: the total number of operations and how those operations depend on one another.

We measure these using two quantities:

- **Operation count ($N$):** The total number of arithmetic operations in a problem.
- **Dependency depth ($D$):** The number of operations along the longest chain of dependent calculations.

For example, $(5+3)\times4-6$ has three operations arranged in a single chain ($N=3$, $D=3$). In contrast, $(5+3)-(4\times2)$ also has three operations, but the two initial calculations can be performed independently before the final subtraction ($N=3$, $D=2$).

We conduct two controlled comparisons: first, varying operation count while keeping dependency depth fixed at $D=6$; and second, varying dependency depth while keeping operation count fixed at $N=24$.

<figure class="loops-figure-html loops-figure-complexity" id="figure-10">
  <iframe
    title="Figure 10. Accuracy by operation count and dependency depth for Dory and Ouro"
    src="{{ 'assets/html/2027-04-30-looped-transformers/figure-10-problem-complexity.html' | relative_url }}"
    loading="lazy"
  ></iframe>
  <figcaption class="caption">
    <strong>Figure 10. Accuracy on controlled arithmetic problems across operation counts and dependency depths.</strong>
    Left: operation count varies at fixed dependency depth $D=6$. Right: dependency depth varies at fixed operation count $N=24$. Select Dory or Ouro to compare one, two and four loops. The outlined point represents the shared $N=24,D=6$ setting. Each setting contains 100 problems, evaluated with four-shot explicit reasoning. Generations reaching the 2,048-token limit remain in the denominator and are scored normally.
  </figcaption>
</figure>

<details class="loops-details" markdown="1">
<summary>Full synthetic arithmetic accuracy data</summary>

<div class="loops-table-scroll loops-table-accuracy" markdown="1">

| $N$ operations | Dependency depth $D$ | Dory 1 loop | Dory 2 loops | Dory 4 loops | Ouro 1 loop | Ouro 2 loops | Ouro 4 loops |
| -------------- | -------------------- | ----------- | ------------ | ------------ | ----------- | ------------ | ------------ |
| 6              | 6                    | 97% (97/100) | 98% (98/100) | 98% (98/100) | 3% (3/100) | 92% (92/100) | 98% (98/100) |
| 12             | 6                    | 46% (46/100) | **98% (98/100)** | 95% (95/100) | 0% (0/100) | 29% (29/100) | **95% (95/100)** |
| 24             | 6                    | 1% (1/100) | 65% (65/100) | **85% (85/100)** | 0% (0/100) | 0% (0/100) | **66% (66/100)** |
| 48             | 6                    | 1% (1/100) | 23% (23/100) | **50% (50/100)** | 0% (0/100) | 0% (0/100) | **8% (8/100)** |
| 24             | 12                   | 0% (0/100) | 61% (61/100) | **86% (86/100)** | 0% (0/100) | 0% (0/100) | **53% (53/100)** |
| 24             | 18                   | 1% (1/100) | 55% (55/100) | **92% (92/100)** | 0% (0/100) | 0% (0/100) | **49% (49/100)** |
| 24             | 24                   | 1% (1/100) | 41% (41/100) | **79% (79/100)** | 0% (0/100) | 0% (0/100) | **44% (44/100)** |

</div>

**Generations reaching the 2,048-token limit** (counts out of 100 problems per setting):

<div class="loops-table-scroll" markdown="1">

| $N$ | $D$ | Dory L1 | Dory L2 | Dory L4 | Ouro L1 | Ouro L2 | Ouro L4 |
| --: | --: | ------: | ------: | ------: | ------: | ------: | ------: |
| 6 | 6 | 0 | 0 | 0 | 0 | 0 | 0 |
| 12 | 6 | 3 | 2 | 0 | 27 | 0 | 0 |
| 24 | 6 | 23 | 26 | 12 | 89 | 34 | 0 |
| 48 | 6 | 43 | 29 | 19 | 87 | 93 | 1 |
| 24 | 12 | 15 | 23 | 9 | 85 | 40 | 0 |
| 24 | 18 | 21 | 18 | 9 | 76 | 35 | 2 |
| 24 | 24 | 35 | 8 | 6 | 68 | 58 | 0 |

</div>

</details>

### Increasing Operation Count at Fixed Dependency Depth

We first examine how the total amount of arithmetic affects the benefit of recurrent computation. We hold dependency depth fixed at $D=6$ and increase operation count from $N=6$ to $N=48$.

Increasing operation count makes the problems substantially harder for both models. At four loops, Dory's accuracy falls from 98% on six-operation problems to 50% on 48-operation problems. Ouro shows an even larger decline, from 98% to just 8%.

Additional loops improve performance at higher operation counts, but they do not fully compensate for the increased arithmetic. This is particularly evident for Ouro, which reaches only 8% accuracy on 48-operation problems even at four loops.

The generation limit also affects some results, particularly at shallower recurrent depths. However, it does not explain the entire decline. On 48-operation problems, only one of Ouro's 100 four-loop generations reaches the 2,048-token limit, yet its accuracy remains at 8%. Dory has 19 generations reaching the limit at four loops, so truncation may still contribute to its 50% accuracy.

This suggests that increasing operation count creates difficulties beyond simply generating a longer reasoning sequence.

### Increasing Dependency Depth at Fixed Operation Count

We next investigate whether the arrangement of operations matters when their total number remains unchanged. Holding operation count fixed at $N=24$, we vary dependency depth from $D=6$ to $D=24$.

The two models respond differently. For Dory, four-loop accuracy remains relatively high between depths 6 and 18, ranging from 85% to 92%, before declining to 79% at depth 24. Ouro shows a more consistent decline, with four-loop accuracy falling from 66% at depth 6 to 44% at depth 24.

These results suggest that longer chains of dependent calculations affect the two models differently. While Dory maintains relatively strong performance across much of the tested depth range, Ouro becomes progressively less accurate as dependency depth increases.

Each setting contains only 100 problems, so relatively small differences should be interpreted cautiously. The results do not establish that greater dependency depth is universally harmful, but they show that its effect varies across models.

Together, these experiments show that both the amount of arithmetic and the structure of its dependencies matter. Increasing operation count makes problems harder for both models, while increasing dependency depth produces different effects across Dory and Ouro. Additional loops provide more computational steps, but their usefulness depends on both the architecture and the problem being solved.

## Putting It Together

Our experiments reveal that the benefits of recurrent computation depend on what is being computed, how the computation is structured, and how the model uses its recurrent states.

**More computation improves accuracy, but the gains are concentrated at early depths.** On GSM8K and MATH-500, both Dory and Ouro show substantial improvements during the first few recurrent steps, followed by smaller gains, plateaus or declines. Their best-performing depths also differ across benchmarks, suggesting that there is no universally optimal number of loops.

**Recurrent states make computational information increasingly accessible, but accessibility does not imply use.** Linear probes decode upcoming arithmetic operations with high accuracy and recover information about the leading digit of numerical results. Activation patching reveals a different pattern across architectures: source information increasingly transfers to Ouro's next-token prediction, while Dory shows little transfer under the same intervention. Similar improvements in final-answer accuracy can therefore coexist with different internal computational behaviours.

**Additional computation can correct answers without reliably correcting reasoning errors.** The transition experiments show that more loops can turn incorrect answers into correct ones, but can also break previously correct answers. The error-injection experiment reveals a further distinction: when given a deliberately corrupted intermediate result, both models increasingly follow the resulting computation rather than recover the original answer. Executing a supplied calculation and verifying its correctness are therefore distinct capabilities in these experiments.

**The value of additional computation also depends on problem structure.** Increasing operation count makes problems harder for both models, even at four loops. Increasing dependency depth produces different effects across architectures: Dory maintains relatively strong performance across much of the tested range, while Ouro's accuracy declines more consistently.

Overall, extra loops often improve mathematical accuracy, while the ability to notice and correct mistakes remains limited.

## Limitations

Our conclusions are limited by the models, tasks and interventions we studied.

**Model coverage.** We examine two models, Dory and Ouro, which use different forms of recurrence. Their behaviours cannot represent every looped architecture. Ouro was trained with four recurrent steps, so its results at five and six loops describe behaviour beyond its trained depth.

**Task scope.** Our evaluations focus on mathematical reasoning through GSM8K, MATH-500 and controlled arithmetic problems. Although these allow us to study accuracy, operation count and dependency depth, they do not capture the full range of reasoning tasks or computational demands encountered in language models.

**Reading internal states.** Linear probes establish that information can be decoded from hidden representations, not that the model necessarily uses it. Activation patching provides causal evidence for the first-result-digit prediction at the specific position and recurrent states we inspect. It does not establish how information flows through every position or computational pathway. In particular, Dory's low transfer rate does not rule out other causal contributions.

**Error-injection scope.** We replace one intermediate result in an otherwise correct solution, then ask each model to continue. This tests how the models respond to that specific error; other kinds of mistakes may behave differently. Some problems contribute more than one continuation, so the number of evaluated prefixes is larger than the number of distinct problems.

## Conclusion

Do more loops mean better reasoning?

Our experiments suggest that additional recurrent computation can improve mathematical accuracy, particularly at early depths, but the benefits are conditional. They depend on the model architecture, the number of operations, the structure of the problem and the kind of computation being performed.

The most important finding is that **computing more and checking one's computation are not the same capability**. Both Dory and Ouro become better at completing correct computational trajectories with additional loops, yet neither reliably recovers the original answer when an intermediate result is deliberately corrupted.

This points to an important direction for future recurrent language models: the goal should not simply be to perform more computation, but to use additional computation to inspect, verify and correct intermediate reasoning.
