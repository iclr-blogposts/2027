---
layout: distill
title: Robustness in LLM Logical Reasoning
description: This survey reviews logical reasoning benchmarks and the sensitivity of language models to lexical, semantic, symbolic, and contextual perturbations. It compares evaluation strategies for accuracy, consistency, and distributional robustness, and discusses their methodological limitations.
date: 2027-04-30
future: true
htmlwidgets: true
authors:
  - name: Anonymous
bibliography: 2027-04-30-robustness-llm-logical-reasoning.bib
toc:
  - name: Introduction
  - name: Logical Reasoning Benchmarks
    subsections:
      - name: Deductive and Analytical Reasoning
      - name: Constraint Satisfaction and Puzzle Benchmarks
      - name: Procedurally Generated Benchmarks
  - name: Robustness in Logical Reasoning
    subsections:
      - name: Lexical and Syntactic Perturbations
      - name: Semantic and Contextual Perturbations
      - name: Symbolic and Mathematical Perturbations
      - name: Sensitivity to Irrelevant Information
  - name: Measuring Robustness
    subsections:
      - name: Accuracy and Performance Degradation
      - name: Prediction Consistency
      - name: Distributional Robustness
  - name: Benchmark Comparison
  - name: Challenges and Limitations
  - name: References
---

<!-- WORKING DRAFT: Researcher must author/rewrite final prose and verify all references and technical claims before submission. -->

## Introduction

Language models have achieved strong results on logical, symbolic, and mathematical benchmarks. Yet performance on a fixed set of questions does not necessarily predict performance when a question is reworded, its premises are reordered, or its context contains irrelevant information. A benchmark score measures success on its evaluated instances; robustness concerns how performance changes across controlled modifications.

This distinction is important because the same correct answer can be reached in different ways. A model may correctly apply a deductive rule, exploit a familiar textual pattern, or follow a heuristic that only works on part of the dataset. McCoy et al. show how syntactic heuristics can support apparently strong natural language inference results while failing on targeted counterexamples <d-cite key="mccoy2019right"></d-cite>. Studies of mathematical and logical perturbations similarly motivate testing more than the unmodified benchmark instance <d-cite key="mirzadeh2024gsm,chen2024premise"></d-cite>.

This article reviews representative benchmark families, perturbation strategies, and measurement approaches. The goal is to organize findings about reasoning robustness rather than present a new benchmark.

{% include figure.liquid path="assets/img/2027-04-30-robustness-llm-logical-reasoning/figure1.png" class="img-fluid" %}
<div class="caption">Figure 1. Conventional single-input accuracy evaluation versus paired perturbation-based evaluation (conceptual illustration).</div>

## Logical Reasoning Benchmarks

Reasoning benchmarks differ in the representation of their tasks, the information needed to solve them, and how their answers are verified. This affects what a drop under perturbation can actually mean.

### Deductive and Analytical Reasoning

**LogiQA** collects examination-style questions designed to test logical reading comprehension and analytical inference <d-cite key="liu2020logiqa"></d-cite>. **ReCLOR** similarly uses standardized-test-style questions and emphasizes inference over natural language arguments <d-cite key="yu2020reclor"></d-cite>. Questions can require assumption identification, evaluation of arguments, or selection of conclusions supported by given statements.

These fixed, multiple-choice settings make accuracy easy to calculate, but a single question presentation cannot establish stability under alternative wording or answer order. In addition, results can conflate understanding the input, constructing a representation of the argument, deduction, and producing a valid response.

**KOR-Bench** studies knowledge-orthogonal rule-based tasks, designed to require applying rules provided in the problem rather than relying on familiar world knowledge <d-cite key="ma2025kor"></d-cite>. Evaluations of large reasoning models further broaden the range of logical tasks studied <d-cite key="liu2025logical"></d-cite>. Different benchmarks consequently measure different mixtures of deductive inference, instruction following, and rule application.

### Constraint Satisfaction and Puzzle Benchmarks

Constraint satisfaction problems (CSPs) express reasoning as finding assignments that satisfy a set of rules. One standard notation is

$$
\begin{aligned}
\mathcal P&=(X,D,C),\\
X&=\{x_1,\ldots,x_n\} &&\text{variables},\\
D&=\{D_1,\ldots,D_n\} &&\text{domains},\\
C&=\{c_1,\ldots,c_m\} &&\text{constraints}.
\end{aligned}
$$

The task is to choose a value from each variable's domain such that all constraints hold:

$$
x_i\in D_i\quad\text{for all }i,\qquad \bigwedge_{j=1}^{m}c_j(X)=\mathrm{True}.
$$

Ordering, grouping, adjacency, and grid-logic puzzles are common examples. Their solutions may be verifiable using explicit rules, which makes them attractive for evaluating systematic deduction. **GridPuzzle** investigates where language models fail during step-by-step grid puzzle reasoning, drawing attention to errors in intermediate reasoning rather than only final answers <d-cite key="tyagi2024grid"></d-cite>.

Puzzle difficulty is not determined by variable count alone. The interactions among clues, the required intermediate assignments, and the question being asked all affect the computational and linguistic demands.

{% include figure.liquid path="assets/img/2027-04-30-robustness-llm-logical-reasoning/figure2.png" class="img-fluid" %}
<div class="caption">Figure 2. Illustrative constraint-satisfaction instance with an ordering solution; not a reproduced benchmark item.</div>

### Procedurally Generated Benchmarks

Fixed benchmark items are straightforward to compare across models, but public test sets can overlap with training data and may not expose how performance changes with difficulty. Procedural generation creates new instances from rules or templates, often with programmatic answer checking.

**Reasoning Gym** supplies procedurally generated environments across multiple reasoning domains, including arithmetic, logic, and other verifiable tasks <d-cite key="stojanovski2025gym"></d-cite>. Controlled generation allows evaluation at multiple parameter settings rather than one static question distribution.

**PutnamGAP** addresses advanced mathematical reasoning with transformed competition problems. It studies surface changes and parameter variations designed to preserve specified aspects of the mathematical solution process, with generation and verification mechanisms <d-cite key="hao2025putnamgap"></d-cite>.

Procedural generation does not remove validity concerns: generated instances still require correct solutions, and changing parameters can change difficulty in unanticipated ways.

{% include figure.liquid path="assets/img/2027-04-30-robustness-llm-logical-reasoning/figure3.png" class="img-fluid" %}
<div class="caption">Figure 3. A conceptual procedural benchmark workflow, from parameterized generation to answer validation and evaluation.</div>

## Robustness in Logical Reasoning

Let $x$ denote a source problem and $T$ an input transformation, so the modified instance is $x'=T(x)$. A transformation may preserve the answer, induce a known answer mapping, or change the ground truth. A valid evaluation needs to distinguish these cases before interpreting any difference in model accuracy.

### Lexical and Syntactic Perturbations

Lexical changes include spelling errors, word substitutions, and token-level noise; syntactic changes modify sentence structure or presentation. **RUPBench** applies lexical, syntactic, and semantic perturbations across several reasoning datasets, including logical reasoning tasks <d-cite key="wang2024rupbench"></d-cite>. Such evaluations ask whether changes intended to leave the relevant answer intact still affect model predictions.

Premise order is an especially controlled dimension. **Premise Order Matters in Reasoning with Large Language Models** shows that ordering the same premises differently can affect reasoning outcomes, even where the logical implications of the premise set do not change <d-cite key="chen2024premise"></d-cite>. Similarly, **Changing Answer Order Can Decrease MMLU Accuracy** studies sensitivity to the positions of multiple-choice options <d-cite key="gupta2024answer"></d-cite>.

These results caution against treating text ordering as irrelevant evaluation metadata. They also motivate controlling whether answers and premises are randomized across model comparisons.

{% include figure.liquid path="assets/img/2027-04-30-robustness-llm-logical-reasoning/figure4.png" class="img-fluid" %}
<div class="caption">Figure 4. Two premise orders corresponding to the same deductive conclusion; no experimental outputs are depicted.</div>

### Semantic and Contextual Perturbations

A paraphrase aims to preserve a question's meaning while changing its wording. **Paraphrase and Solve** studies how paraphrasing affects mathematical reasoning and investigates using diverse paraphrases to elicit multiple solution attempts <d-cite key="zhou2024paraphrase"></d-cite>. This is different from changing the underlying mathematical problem.

Context can also influence formal reasoning. Lampinen et al. study content effects on reasoning tasks, highlighting how the material used to express a task can affect model behavior <d-cite key="lampinen2024content"></d-cite>. Such effects are relevant when a task is logically similar across examples but phrased in different familiar or unfamiliar narratives.

The category needs care: changing wording, adding context, changing entity identities, and changing the actual premises are not interchangeable perturbations. Before comparing answers, the intended semantic relationship between the source and variant should be established.

### Symbolic and Mathematical Perturbations

**GSM-Symbolic** extends grade-school math questions through symbolic templates and variations of problem attributes. The study identifies performance sensitivity across related problem instances <d-cite key="mirzadeh2024gsm"></d-cite>. **GSM-Plus** tests mathematical problem-solving robustness with multiple types of alterations to problem statements and content <d-cite key="li2024gsmplus"></d-cite>.

At higher mathematical difficulty, **PutnamGAP** examines transformed advanced competition problems <d-cite key="hao2025putnamgap"></d-cite>. **MATH-Perturb** distinguishes simpler modifications from harder changes that affect the requirements of the solution and can demand a different solving strategy <d-cite key="huang2025mathperturb"></d-cite>.

An important distinction is between changing symbols or parameters while preserving the required method and changing the mathematical task itself. In the latter case, a different correct answer—and potentially a different proof—is expected. Reporting a performance difference without describing that distinction risks conflating robustness with a change in task difficulty.

{% include figure.liquid path="assets/img/2027-04-30-robustness-llm-logical-reasoning/figure5.png" class="img-fluid" %}
<div class="caption">Figure 5. Quantity substitution changes a mathematical instance and its correct numerical answer.</div>
{% include figure.liquid path="assets/img/2027-04-30-robustness-llm-logical-reasoning/figure6.png" class="img-fluid" %}
<div class="caption">Figure 6. Conceptual contrast between original, simple, and hard mathematical variants; illustrative examples only.</div>

### Sensitivity to Irrelevant Information

An irrelevant-information perturbation adds content that should not affect the solution. For example, a word problem asking for the total cost of three identical items does not change when a sentence about a shopper's unrelated hobby is appended. The same principle is harder to enforce in complex logical puzzles where an extra statement might accidentally introduce a constraint.

A valid answer-preserving insertion can be expressed as

$$
x'=T_{\mathrm{irr}}(x,z),\qquad y(x')=y(x),
$$

where $z$ is the added distractor. The equality is a validity condition to verify, not a guarantee that arbitrary added text is irrelevant.

**GSM-Symbolic** includes tests involving unnecessary information, while **RUPBench** tests forms of semantic perturbation <d-cite key="mirzadeh2024gsm,wang2024rupbench"></d-cite>. **ArithmAttack** considers the effects of noisy context in mathematical problem solving <d-cite key="abedin2025arithmattack"></d-cite>. Distracting semantic content and punctuation noise are different interventions, but each tests whether the system maintains the information required for its answer.

{% include figure.liquid path="assets/img/2027-04-30-robustness-llm-logical-reasoning/figure7.png" class="img-fluid" %}
<div class="caption">Figure 7. Inserting an unrelated statement while preserving the original answer.</div>

## Measuring Robustness

Robustness is not identical to accuracy. A system can have high mean accuracy but change its answer often across variants; it can also give the same wrong answer consistently. The following equations are general explanatory metrics, not claims that every cited paper uses identical formulas.

### Accuracy and Performance Degradation

For a dataset $\mathcal D=\{(x_i,y_i)\}_{i=1}^{N}$, original accuracy is

$$
\operatorname{Acc}_{\mathrm{orig}}=\frac{1}{N}\sum_{i=1}^{N}\mathbf{1}\left[f_\theta(x_i)=y_i\right].
$$

With $K$ validated variants of each source instance, define

$$
\operatorname{Acc}_{\mathrm{pert}}=\frac{1}{NK}\sum_{i=1}^{N}\sum_{j=1}^{K}\mathbf{1}\left[f_\theta(T_j(x_i))=y'_{ij}\right],
$$

where $y'_{ij}$ is the verified answer for the perturbed instance. The signed performance change can be represented as

$$
\Delta_{\mathrm{acc}}=\operatorname{Acc}_{\mathrm{orig}}-\operatorname{Acc}_{\mathrm{pert}}.
$$

A positive value indicates reduced accuracy on the transformed instances, and a negative value an increase. This average can still hide large instance-level gains and losses, so paired comparisons are often useful.

### Prediction Consistency

Prediction consistency asks whether a model makes equivalent predictions across related versions, independently of their correctness. Let $g_j$ map an answer label in the source representation to the corresponding label in variant $j$. A simple consistency metric is

$$
C(f_\theta)=\frac{1}{NK}\sum_{i=1}^{N}\sum_{j=1}^{K}\mathbf{1}\left[f_\theta(T_j(x_i))=g_j(f_\theta(x_i))\right].
$$

For unchanged answer labels, $g_j$ is the identity map. High consistency need not mean high accuracy: the same wrong answer can be returned every time.

A stricter all-variants-correct measure is

$$
R_{\mathrm{all}}=\frac{1}{N}\sum_{i=1}^{N}\prod_{j=1}^{K}\mathbf{1}\left[f_\theta(T_j(x_i))=y'_{ij}\right].
$$

This statistic decreases as additional test variants are added, so comparisons should use a common transformation budget.

### Distributional Robustness

A benchmark samples from a specific input distribution; robustness testing can compare that distribution with one obtained through a defined family of transformations. Let $\mathcal D_0$ be the original distribution and $\mathcal D_T$ the perturbed distribution. For a correctness score $s$, the difference is

$$
\Delta_T=\mathbb E_{(x,y)\sim\mathcal D_0}[s(f_\theta(x),y)]-\mathbb E_{(x',y')\sim\mathcal D_T}[s(f_\theta(x'),y')].
$$

A conceptual worst-case metric across an uncertainty set $\mathcal U(\mathcal D_0)$ is

$$
R_{\mathrm{worst}}(f_\theta)=\inf_{\mathcal D'\in\mathcal U(\mathcal D_0)}\mathbb E_{(x,y)\sim\mathcal D'}\left[\mathbf{1}\{f_\theta(x)=y\}\right].
$$

In real benchmarks, the uncertainty set is represented by the actual families of tested modifications. Robustness claims must remain conditional on those families and their validation.

{% include figure.liquid path="assets/img/2027-04-30-robustness-llm-logical-reasoning/figure8.png" class="img-fluid" %}
<div class="caption">Figure 8. Accuracy evaluates correctness; consistency evaluates stability across related inputs.</div>

## Benchmark Comparison

The accompanying comparison should distinguish each benchmark's reasoning domain, perturbation mechanism, answer-preservation assumptions, generation procedure, and verification method. These categories matter more than a universal ranking: premise shuffling, paraphrasing, numerical resampling, and changes to proof requirements probe different vulnerabilities.

<!-- Replace or expand the native table with your verified comparison; avoid external Airtable scripts unless ICLR preview supports them. -->

| Benchmark | Domain | Main modification | Evaluation focus |
|:--|:--|:--|:--|
| RUPBench | Multi-domain reasoning | Lexical, syntactic, semantic | Linguistic perturbation sensitivity |
| GSM-Symbolic | Grade-school math | Symbolic and instance variation | Mathematical robustness |
| GSM-Plus | Math word problems | Multiple problem variations | Problem-solving robustness |
| PutnamGAP | Competition math | Surface and parameter transformations | Advanced-math robustness |
| MATH-Perturb | Competition math | Simple and hard problem modifications | Generalization under harder perturbations |
| Reasoning Gym | Generated reasoning tasks | Procedural instance variation | Performance across generated tasks |

## Challenges and Limitations

**Perturbation validity.** A rewording that drops a negation, introduces a new condition, or changes the answer set is no longer an answer-preserving control. Some tasks allow formal checking; others require careful semantic validation.

**Benchmark exposure.** Publicly available reasoning problems may overlap with model training data. Xie et al. investigate memorization in logical reasoning using controlled problem modifications <d-cite key="xie2025memorization"></d-cite>. A performance drop is informative but does not by itself prove memorization.

**Difficulty confounds.** Longer inputs, unfamiliar vocabulary, harder numerical calculations, and new constraint interactions can change task difficulty alongside the intended manipulation. Robustness conclusions are strongest when the experimental design isolates these factors.

**Correct answers versus reasoning quality.** Final-answer scoring does not reveal whether a model correctly maintained constraints or happened to arrive at a correct output. Intermediate-step evaluations, such as those in grid-puzzle research, can give complementary evidence <d-cite key="tyagi2024grid"></d-cite>, though textual explanations do not automatically reveal a model's internal computation.

**Configuration sensitivity.** Prompt formatting, answer extraction, sampling settings, and computational budgets can affect model results. Evaluations should report these choices and use comparable settings where possible.

No single test establishes general reasoning robustness. A fuller picture comes from combining different perturbation families, checking generated examples carefully, and reporting multiple accuracy and consistency measures.

## References

References are supplied through the accompanying BibTeX file; citations appear inline with the papers discussed above.
