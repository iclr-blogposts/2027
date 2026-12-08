---
layout: distill
title: What Should a Reasoning Model Ignore?
description: This survey reviews how language models respond to perturbations in logical and mathematical reasoning tasks. It covers answer-preserving edits, counterfactual premises, and missing information, with attention to how each setting is evaluated.
date: 2027-04-30
future: true
htmlwidgets: true
authors:
  - name: Anonymous
bibliography: 2027-04-30-robustness-llm-logical-reasoning.bib
toc:
  - name: Perturbations that preserve the answer
  - name: Counterfactual premises and missing information
  - name: What verification establishes
  - name: Implications for robustness evaluation
---

Reasoning robustness studies differ in what they hold fixed. Reordering premises or adding distractors can preserve the answer. Changing a premise can change the answer, and removing necessary information can leave the question underdetermined. Song et al. distinguish logic-preserving edits from structural changes that alter what the task requires <d-cite key="song2026reasoningfailures"></d-cite>. We review how models respond to these perturbations in studies of logical and mathematical reasoning.

<figure>
  <a href="https://xkcd.com/248/"><img src="https://imgs.xkcd.com/comics/hypotheticals.png" alt="Two characters become trapped in a hypothetical situation after one imagines having ice cream." style="max-width: 100%; height: auto;" /></a>
  <figcaption>A hypothetical premise can take on a life of its own. “Hypotheticals” by Randall Munroe, xkcd #248, <a href="https://xkcd.com/license.html">CC BY-NC 2.5</a>.</figcaption>
</figure>

## Perturbations that preserve the answer

Chen et al. gave models a set of facts and if–then rules and asked them to prove a specified conclusion, step by step <d-cite key="chen2024premise"></d-cite>. In the forward condition, the premises were presented in the order in which the reference proof applied them under forward chaining. The backward condition reversed their presentation. On problems with 12 relevant rules and no distractors, GPT-4-turbo hallucinated facts in 1.5% of cases in the forward condition and 12.5% in the backward condition. In an [R-GSM](https://arxiv.org/html/2402.08939#S2.SS2) example, calculating the gerbil count required first deriving the fish count. After the sentences were reordered, the statement about gerbils appeared before the information needed to derive the fish count. GPT-3.5-turbo substituted the rabbit count it had already calculated.

Gupta et al.'s 2024 [MMLU](https://arxiv.org/abs/2009.03300) study shuffled answer choices while holding the question and the set of options fixed <d-cite key="gupta2024answer"></d-cite>. They measured joint correctness on the original MMLU questions and their shuffled versions. For each of two shuffles, an item counted only if the model answered it correctly in both the original and shuffled presentations. They averaged the resulting scores across the two shuffles. Gemma 7B Instruct had the lowest paired score at 38.0%, compared with 51.7% accuracy on the original MMLU.

Text perturbations differ in how readily answer preservation can be checked. [ArithmAttack](https://aclanthology.org/2025.llmsec-1.5/) inserts punctuation without changing the words <d-cite key="abedin2025arithmattack"></d-cite>. [RUPBench](https://arxiv.org/abs/2406.11020) includes lexical and syntactic edits as well as generated red herrings, whose irrelevance depends on the semantics of the question <d-cite key="wang2024rupbench"></d-cite>. The paraphrase condition of [GSM-Plus](https://aclanthology.org/2024.acl-long.163/) holds the mathematical problem fixed, while other conditions change quantities or task requirements <d-cite key="li2024gsmplus"></d-cite>. *[Paraphrase and Solve](https://aclanthology.org/2024.naacl-long.153/)* uses sensitivity to wording as part of an inference procedure by aggregating solutions across paraphrases <d-cite key="zhou2024paraphrase"></d-cite>. [MathRobust-LV](https://arxiv.org/abs/2510.06430) uses surface variations that retain the numerical structure and answer to evaluate the latter behavior.

Yang et al. construct [GSM-DC](https://aclanthology.org/2025.emnlp-main.674/) word problems by first specifying which quantities and operations are needed to compute an answer <d-cite key="yang2025distracted"></d-cite>. They then add statements about other quantities that are unnecessary for that calculation. Because the original calculation is known, the authors can distinguish a model that uses an irrelevant quantity from one that selects the required quantities and operations but makes an arithmetic error. They observe both types of error. Training on problems with stronger distractors improved step accuracy, including on the out-of-distribution test split.

[NoRa](https://proceedings.neurips.cc/paper_files/paper/2024/hash/dfaa29ed28dfa175bcc5e2a54aa199f8-Abstract-Conference.html) intervenes in the demonstrations supplied for in-context learning <d-cite key="zhou2024noisy"></d-cite>. Incorrect intermediate steps generally caused greater degradation than irrelevant ones, and standard self-correction and self-consistency offered limited recovery. GSM-DC inserts distractors among the premises that specify a problem instance, while NoRa inserts incorrect or irrelevant steps into the chain-of-thought demonstrations.

## Counterfactual premises and missing information

Changes to a problem can preserve the solution method even when they change the answer. [GSM-Symbolic](https://arxiv.org/abs/2410.05229) varies the values in mathematical templates <d-cite key="mirzadeh2024gsm"></d-cite>. [PutnamGAP](https://arxiv.org/abs/2508.08833v4) reports larger accuracy drops for transferring a proof plan to a changed mathematical setting than for renaming identifiers <d-cite key="hao2025putnamgap"></d-cite>. [MATH-Perturb](https://proceedings.mlr.press/v267/huang25k.html) includes two conditions. MATH-P-Simple changes the problem while preserving the underlying solution strategy. MATH-P-Hard changes the problem so that the original solution steps no longer apply <d-cite key="huang2025mathperturb"></d-cite>.

Hoppe et al. compare answer-preserving distractors with counterfactual premises that flip the entailment label <d-cite key="hoppe2025deductive"></d-cite>. They distinguish three types of distractors: encyclopedic statements, irrelevant logical statements, and tautologies. Both informal and solver-assisted methods lost accuracy under the counterfactuals. For the latter, execution rates remained stable or improved even as label accuracy dropped, implicating the semantics of the formalization. The [counterfactual task study by Wu et al.](https://arxiv.org/abs/2307.02477) changes the default assumptions of the task itself. In their arithmetic example, 27 + 62 gives 89 in base 10 but 100 in base 9. Their programming tasks replace zero-based sequence indexing in Python with one-based indexing for code execution and generation. In deduction, they substitute premises that conflict with world knowledge, such as treating corgis as reptiles and reptiles as plants. The conclusion that corgis are plants still follows from the stipulated premises. Across the tasks, models generally performed worse under the counterfactual assumptions.

[Math-RoB-Delete](https://arxiv.org/abs/2503.04550) makes the original answer underdetermined by removing necessary information <d-cite key="yu2025mathrob"></d-cite>. In one example, Yu et al. delete the modulus from a question about the remainder of the sum of the integers from 1 to 12. Both responses compute the sum as 78. One silently supplies 7 as the modulus and returns 1. The other flags the missing modulus, assumes 10, and returns 8. The two remainders are correct under their respective assumptions, but the edited question does not determine a unique remainder. Controlled exposure studies such as Xie et al.'s provide more direct evidence about the relationship between memorization and generalization <d-cite key="xie2025memorization"></d-cite>.

## What verification establishes

In Hoppe et al., detailed feedback helped models produce formalizations with fewer syntax errors, but overall answer accuracy did not improve <d-cite key="hoppe2025deductive"></d-cite>. A solver can execute a well-formed translation even when it misrepresents the original premises.

Verification also determines the granularity of a benchmark result. [KOR-Bench](https://arxiv.org/abs/2410.06526) uses primarily human-authored rules and questions <d-cite key="ma2025kor"></d-cite>, whereas [Reasoning Gym](https://arxiv.org/abs/2505.24760) uses procedural generation and programmatic checking <d-cite key="stojanovski2025gym"></d-cite>. In constrained optimization, [NLCO](https://arxiv.org/abs/2602.02188) and [ConstraintBench](https://arxiv.org/abs/2602.22465) use solver references to distinguish constraint violations from suboptimal feasible solutions. A related distinction applies to reasoning traces. A proof checker can locate an unsupported inference, while experiments on [chain-of-thought faithfulness](https://arxiv.org/abs/2305.04388) show that a written rationale may omit cues that influenced the answer.

## Implications for robustness evaluation

For paired tests, the main question is whether a prediction changes when it should. For a counterfactual pair, joint correctness requires following each version's premises. Underdetermined variants are harder to verify because scoring must distinguish responses that recognize the missing information or state an assumption from those that silently supply it. Synthetic benchmark design therefore requires generating variants whose intended effect on the answer can be verified and defining a scoring rule for each type of change.
