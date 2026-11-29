---
layout: distill
title: LLMs can’t file your income tax returns yet!
description: We built TaxBench-IN, a benchmark that does full numerical calculation for tax returns using the Indian dual-regime system, with a dataset containing 569 synthetic taxpayer profiles and a ground-truth calculator. Six LLMs were asked to fill 35 return fields. The best model got 78% of fields right but got full returns right for only 1 in 9 cases.
date: 2027-04-30
future: true
htmlwidgets: true

# Anonymize when submitting
authors:
  - name: Anonymous

# must be the exact same name as your blogpost
bibliography: 2027-04-30-taxbench-in.bib

toc:
  - name: Background
  - name: How TaxBench-IN works
    subsections:
      - name: Dataset
      - name: Ground-truth calculator
  - name: Experimental Setup
  - name: Results
    subsections:
      - name: Models get most fields right but almost no complete returns
      - name: Models get the last steps right on numbers that are already wrong
      - name: One missed rule breaks every total
  - name: Limitations
  - name: Conclusion
  - name: Resources and Credits
---

_Giving models a calculator or code execution improved results by at most +3 points, and sometimes made them worse, pointing to missing tax knowledge rather than arithmetic slips._

{% include figure.liquid path="assets/img/2027-04-30-taxbench-in/hero.png" class="img-fluid" %}
<div class="caption">
    LLMs get most parts of a tax return right, but the totals built from them are mostly wrong. (AI generated image)
</div>

Let’s be real, we all dread doing our taxes. Wouldn’t it be so cool if an LLM would be able to calculate our returns, end-to-end? After all, LLMs have performed well in tasks such as reading comprehension, code generation, mathematical reasoning and knowledge-intensive question-answering.

Recent work has begun to evaluate whether LLMs can navigate the complicated tax filing ecosystem. However, existing efforts such as [TaxCalcBench](https://arxiv.org/html/2507.16126v1) <d-cite key="taxcalcbench2025"></d-cite> and [SARA](https://ceur-ws.org/Vol-2645/paper5.pdf) <d-cite key="holzenberger2020sara"></d-cite> target Western single-regime systems, not the Indian dual-regime system. [LE-BTL](https://www.taxmann.com/post/blog/taxmann-ai-x-iit-kharagpur-llm-evaluation-le-btl-benchmark-study) (LLM Evaluation for Bharat Tax Laws) <d-cite key="taxmann2026lebtl"></d-cite>, a study conducted by Taxmann.AI and IIT Kharagpur, benchmarked 12 LLMs on Indian tax law. However, it evaluated tax-law knowledge and reasoning, not numerical computation. This is where our benchmark, TaxBench-IN, comes in. Let’s just say that we found out some surprising stuff.

For example, given a taxpayer whose employer paid Rs 50,000 into their pension, Kimi K3.1 Pro left that Rs 50,000 out of their salary, and every total after it came out wrong.

{% include figure.liquid path="assets/img/2027-04-30-taxbench-in/input-0004-walkthrough.gif" class="img-fluid" %}
<div class="caption">
    Kimi K3.1 Pro gets 25 of 35 fields right for this taxpayer, but leaving out the employer's Rs 50,000 NPS payment makes every total after it wrong.
</div>

## Background

In the Indian dual-regime tax system, taxpayers can choose to file their taxes under one of two regimes: the old regime or the new regime. The old regime allows for more deductions (lowering the amount of your income that gets taxed) but with higher tax rates, while the new regime has fewer deductions but with lower tax rates.

Your tax return starts with salary, where your gross pay (what you are initially paid) is reduced by exemptions like HRA (house rent allowance, given as part of your salary) and LTA (leave travel allowance, covering holiday travel costs). Next comes capital gains (the profit from selling shares or property), that are sorted into short-term and long-term gains. Any losses you make are subtracted from these gains. Other categories that are added next include interest from your savings account, fixed deposits (money invested in a bank for a certain amount of time to earn interest) and EPF taxable interest (from the retirement fund that you and your employer pay for). This is your gross total income. From this, deductions (money exempt from tax, such as education loan interest, health insurance or donations) are subtracted, giving you your taxable income. The old regime allows many deductions, while the new regime allows little more than the employer’s NPS contribution, described below.

Note: your employer contributes to the National Pension System, a government-run retirement scheme. This contribution counts as salary even though you never receive it as cash. It is added to your salary and subtracted as a deduction, so it cancels itself out.

Slab tax (each slice of your income is taxed at its own rate. For example, in the old regime, the first Rs 2.5 lakh is not taxed, the next Rs 2.5 lakh is taxed at 5%, next 5L is taxed at 20%, and so on) is applied on all your income excluding most capital gains, which have separate tax rates.

Next, a surcharge (extra tax for people with very high incomes) is applied to your slab tax+capital gains tax, followed by a 4% cess (tax that funds education and health). Sometimes, your employer deducts some of your tax from your salary before giving it to you. This is called TDS (tax deducted at source). This is subtracted from the total tax calculated so far. Finally, you get your net tax. If it is positive, you pay that amount. If it is negative, you receive a refund (the government pays you back).

## How TaxBench-IN works

We give each model a taxpayer profile from our dataset, find its correct return with our [ground-truth engine](https://anonymous.4open.science/r/TaxBench-IN-6F7A/tax_calculator.py#L288-L772) and check the model’s answer field-by-field.

{% include figure.liquid path="assets/img/2027-04-30-taxbench-in/pipeline.png" class="img-fluid" %}
<div class="caption">
    Each model's answer is checked field by field against our calculator, so no human grading is needed.
</div>

### Dataset

Our dataset contains 569 synthetically generated taxpayer profiles. It was created with the goal of simulating real taxpayers. Each taxpayer is described by [19 parameters](https://anonymous.4open.science/r/TaxBench-IN-6F7A/tests/generate_test_cases.py#L89-L554) such as salary level, regime, share sales, past losses, insurance and pension.

{% include figure.liquid path="assets/img/2027-04-30-taxbench-in/archetypes.png" class="img-fluid" %}
<div class="caption">
    Taxpayers earning Rs 50 lakh or more are the hardest (49–51% of fields right); those with no salary are the easiest (69%).
</div>

Our taxpayer profiles were generated in two steps. First, we created the [10 taxpayer archetypes](https://anonymous.4open.science/r/TaxBench-IN-6F7A/tests/generate_test_cases.py#L562-L750) described above. Each archetype has a few fixed traits that define who they are: salary level, employment type and regime (old/new). For example, input_0004 (the example covered in the animation above) comes from archetype P01: a mid-salary private employee on the new regime, living in a metro city. Second, we filled in the remaining details by mixing and matching values using [pairwise covering arrays](https://anonymous.4open.science/r/TaxBench-IN-6F7A/tests/generate_test_cases.py#L895-L922) so that every pair of traits showed up together at least once. Trying every combination would give about 256 billion taxpayers, pairwise coverage gives 569. A [final pass](https://anonymous.4open.science/r/TaxBench-IN-6F7A/tests/generate_test_cases.py#L767-L808) keeps each taxpayer consistent.

We made sure that the taxpayers made sense. For example, we didn't create someone with zero salary who claims a government entertainment allowance, since that can't happen in real life.

### Ground-truth calculator

We made a deterministic tax calculator using Python that implemented both the old and new regime computation pipelines for FY 2025-26 (AY 2026-27). (FY: Financial Year, the 12-month period in which financial transactions are recorded. AY: Assessment Year, the 12-month period following the FY during which income earned in the previous FY is reviewed, taxed and reported.)

A wrong answer key would make the models look worse than they are, so we checked our calculator in three ways. We wrote [36 unit tests](https://anonymous.4open.science/r/TaxBench-IN-6F7A/calculator_tests/run_tests.py), each testing one rule. We [confirmed every stored answer key matches the calculator](https://anonymous.4open.science/r/TaxBench-IN-6F7A/tests/run_generated_tests.py), and [checked that gross total income equals the sum of its parts](https://anonymous.4open.science/r/TaxBench-IN-6F7A/tests/check_invariants.py#L32-L128) in all 569 cases. Every correction we made along the way is in our [changelog](https://anonymous.4open.science/r/TaxBench-IN-6F7A/CHANGELOG.md#answer-key-corrections).

## Experimental Setup

We used [3 different prompting strategies](https://anonymous.4open.science/r/TaxBench-IN-6F7A/tests/evaluate_llm.py#L444-L476): zero-shot prompting, script generation and tool-calling. In all these strategies, the model is given [a JSON file containing the taxpayer’s information](https://anonymous.4open.science/r/TaxBench-IN-6F7A/tests/prompts/system_prompt.txt) and asked to fill [35 fields](https://anonymous.4open.science/r/TaxBench-IN-6F7A/tests/evaluate_llm.py#L108-L194) covering salary, capital gains, aggregates, deductions, tax computation and other income sources. A field is [scored as “correct”](https://anonymous.4open.science/r/TaxBench-IN-6F7A/tests/evaluate_llm.py#L1014-L1102) if it is within Rs 0.01 of its ground truth value.

We define [field accuracy](https://anonymous.4open.science/r/TaxBench-IN-6F7A/tests/evaluate_llm.py#L1326-L1386) as the percentage of fields with correct values. An entry has fully correct returns if all 35 of its fields have correct values.

In [zero-shot](https://anonymous.4open.science/r/TaxBench-IN-6F7A/tests/evaluate_llm.py#L809-L828), the model is directly asked to calculate the answers using its own reasoning. The script generation method makes the model generate an [executable Python script](https://anonymous.4open.science/r/TaxBench-IN-6F7A/tests/evaluate_llm.py#L830-L932). In the [tool-call](https://anonymous.4open.science/r/TaxBench-IN-6F7A/tests/evaluate_llm.py#L934-L987) method, the model calls a [structured arithmetic tool](https://anonymous.4open.science/r/TaxBench-IN-6F7A/tests/evaluate_llm.py#L224-L251).

Since we are testing different strategies, we can identify whether model failures come from knowledge gaps, arithmetic errors or failure to follow instructions.

We evaluate the following LLMs: Nemotron 3 Ultra 550B - A55B, GPT-OSS 120B, Kimi K3.1 Pro, Mistral Large 4, MiniMax M3.1 Flash and DeepSeek R1 Distill 70B.

Since the tax calculation results in a numerical answer, we can evaluate how reliable LLMs are in this regard without much human intervention.

## Results

### Models get most fields right but almost no complete returns

{% include figure.liquid path="assets/img/2027-04-30-taxbench-in/field-accuracy.png" class="img-fluid" %}
<div class="caption">
    Code or a calculator adds at most 3 points for any model, and tool-calling costs GPT-OSS 8 points.
</div>

Even our best model (Kimi K3.1 Pro) got only about **4 in 5 fields right** across prompting strategies.

Kimi K3.1 Pro returned correct values for 77.8% of all fields in zero-shot prompting, 77.6% of all fields in script generation and 78% of all fields in tool-calling. However, it gave fully correct returns on only 63 out of 569 cases in zero-shot, 69 out of 569 cases in script generation and 62 out of 569 cases in tool-calling. Hence, correct returns are achieved in only around **1 in 9** **cases** across prompting strategies.

Nemotron 3 Ultra is our next best model, returning correct values for **62.4%** of all fields on average.

Out of all the models we tested, DeepSeek R1 Distill 70B had the worst performance, returning correct values for **36.6%** of all fields on average and giving fully correct returns on **0** cases.

{% include figure.liquid path="assets/img/2027-04-30-taxbench-in/fully-correct-returns.png" class="img-fluid" %}
<div class="caption">
    Kimi K3.1 Pro gets 62–69 of 569 returns fully right, no other model gets more than 5.
</div>

Kimi K3.1 Pro has the best performance on fully correct returns by a long shot. Every other model we evaluated got **&lt;=5** fully correct returns across all evaluation methods.

GPT-OSS 120B gave fully correct returns on just **1** case in tool-call and on **0** cases in zero-shot and script generation.

Changing evaluation methods across all models improved results by at most +3 points, and sometimes made them worse. This shows that code and calculator tools do not help much in increasing accuracy. Hence, the errors are caused due to the models having a lack of tax knowledge, not due to arithmetic errors.

{% include figure.liquid path="assets/img/2027-04-30-taxbench-in/parse-rates.png" class="img-fluid" %}
<div class="caption">
    Every model's answer could be read in at least 89% of cases, so failures are not broken output.
</div>

Parse rates are **98% or higher** in 15 of the 18 model–method runs. The exceptions are tool-calling for GPT-OSS 120B (90.7%) and DeepSeek R1 70B (89.1%), and script generation for DeepSeek R1 (96.3%).

{% include figure.liquid path="assets/img/2027-04-30-taxbench-in/tokens.png" class="img-fluid" %}
<div class="caption">
    Tool-calling uses 3–8 times as many tokens as answering directly, for no gain in accuracy (DeepSeek R1 barely calls the tool).
</div>

Tool-calling uses the most tokens by far, across nearly all models. The notable exception is DeepSeek R1, which uses the least tokens overall. This is because its tool-call run almost never calls the tool. The most token-intensive model is Mistral Large 4, which used 187,439 tokens on average for tool-calling cases.

### Models get the last steps right on numbers that are already wrong

{% include figure.liquid path="assets/img/2027-04-30-taxbench-in/downstream-consistency.png" class="img-fluid" %}
<div class="caption">
    Models' total tax liability almost always adds up from their own numbers, but rarely matches the answer key: the mistakes happen earlier in the chain.
</div>

Why are the totals are wrong so often? Not because the final steps are hard. We checked if each model’s total tax liability is [consistent with fields calculated earlier](https://anonymous.4open.science/r/TaxBench-IN-6F7A/tests/downstream_consistency.py) (tax after rebate, surcharge, cess). For every model except DeepSeek R1, there is consistency in 95-100% of cases. However, for every model except Kimi K3.1 Pro, the same totals match the answer key in only 3-5% of cases.

### One missed rule breaks every total

All the models perform well on ‘easy’ fields (eg. Other Sources), because they are pass-through values needing little computation. The zero-shot accuracy for Other Sources fields is **91-100%** for every model. However, the aggregate fields (eg. gross total income, taxable income) have the lowest accuracies: **under 8%** for every model except Kimi, which has 43% accuracy. This is because one upstream mistake breaks every total computed from it. The biggest single cause is excluding the employer’s NPS contribution from the employee’s salary: 330 out of 569 cases have it, and every model misses it on 310 or more cases.

## Limitations

One result that surprised us was the constant omission of the employer’s NPS contribution from the employee’s salary across models. Kimi, Mistral and Nemotron subtract the employer’s NPS as a deduction in the majority (more than 99%) of cases, yet almost never add it to salary. We initially tried to run Gemma 4 12B and Llama 3.1 8B for this paper, but Gemma did not return any result in the script-generation method and Llama did not return any result in the tool-call method.

Our dataset is fully synthetic and template-driven. It covers salaried taxpayers only under FY 2025-26 rules. Salary takes seven discrete levels with fixed component splits, so numerical diversity is limited. Equal field weighting and binary ±0.01 field scoring do not give credit to near-miss values.

We evaluate only open-weight models because all runs used free API tiers and local GPUs. Closed frontier models were out of budget.

Each configuration was run once at temperature 0, so we do not measure how much a model’s answers change between repeated runs.

## Conclusion

This work shows that no model was able to achieve 100% field accuracy. Our best-performing model, Kimi K3.1 Pro, returned correct values for 77.8% of all fields, on average. Even our strongest performing model was able to produce a fully correct return on only 11-12% of cases. Executing model-written code or calling a calculator tool does not result in any meaningful increase in accuracy. Errors in upstream fields propagate down the chain, resulting in fields such as aggregate income having the lowest accuracy. Future work involves converting this setup into an RL environment to see if that improves the number of fully correct outputs.

## Resources and Credits

Code repository: [https://anonymous.4open.science/r/TaxBench-IN-6F7A/](https://anonymous.4open.science/r/TaxBench-IN-6F7A/)

- Evaluation harness → [https://anonymous.4open.science/r/TaxBench-IN-6F7A/tests/evaluate_llm.py](https://anonymous.4open.science/r/TaxBench-IN-6F7A/tests/evaluate_llm.py)
- Reproduce every result offline → [https://anonymous.4open.science/r/TaxBench-IN-6F7A/README.md#reproducing-the-results](https://anonymous.4open.science/r/TaxBench-IN-6F7A/README.md#reproducing-the-results)
- Dataset (569 taxpayers) → [https://anonymous.4open.science/r/TaxBench-IN-6F7A/tests/generated](https://anonymous.4open.science/r/TaxBench-IN-6F7A/tests/generated)
