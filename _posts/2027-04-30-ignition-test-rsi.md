---
layout: distill
title: "Is It Recursive? What Self-Improvement Papers Test, and What They Skip"
description: Reading 98 self-improving language-model harnesses, we find that every one of them optimises a criterion a person wrote or inherited, and that removed human design often returns as text in the harness. We then read ten self-improvement papers and our own system and ask whether any of them shows that the improver itself got better. One paper reports an inconclusive direct test and ours shows a gain from inheritance that stops growing, so we propose a short reporting checklist.
date: 2027-04-30
future: true
htmlwidgets: true

authors:
  - name: Anonymous

bibliography: 2027-04-30-ignition-test-rsi.bib

toc:
  - name: One word, many different things
  - name: Where the human went
  - name: Recursion versus accumulation
  - name: What the papers test
  - name: How the next change is chosen
  - name: How strong is the evidence
  - name: A minimal reporting checklist
  - name: Counterarguments and limits
---

Self-improving systems built around language models have multiplied over the last two years. A loop proposes a change to an agent, a prompt or a set of weights, scores it, and keeps it if the score goes up. Several of these papers use the phrase *recursive self-improvement*. The phrase has an old and specific meaning: the system gets better at getting better, so each round makes the next round more productive.

We start from a reading of 98 such harnesses, read ten self-improvement papers closely, and add one system of our own, SCiEL, as an eleventh case. We asked three questions of each. What does the loop change? How does it decide to keep a change? And does the paper test whether the improver itself improved, or only that the system collected more good parts over time? Our reading is that most papers show the first kind of progress clearly and the second kind rarely. The one paper we found that runs a direct test calls its own result inconclusive.

This post is a reading of other people's work. We quote numbers from the arXiv versions available in December 2026, Where we could not find something in a paper, we say that we could not find it.

## One word, many different things

Before asking whether a system is recursive, it helps to see how different the systems are. They change different objects.

| System | What the loop changes | How a change is kept |
|---|---|---|
| DGM <d-cite key="zhang2025dgm"></d-cite> | its own code (prompts and workflow; the model is frozen) | an archive; parents sampled by score, favouring agents with few children |
| SICA <d-cite key="robeyns2025sica"></d-cite> | its own scaffold and prompts | a utility of benchmark score, dollar cost and time; the best agent in the archive edits next |
| HGM <d-cite key="wang2025hgm"></d-cite> | its own code | the estimated performance of an agent's descendants |
| Hyperagents <d-cite key="zhang2026hyperagents"></d-cite> | a task agent and the meta agent that edits it | an archive with score-weighted parent sampling |
| AIDE² <d-cite key="srikanth2026aide2"></d-cite> | its own code | a rewrite replaces the incumbent if it scores higher on private held-out data |
| MASS <d-cite key="lee2026mass"></d-cite> | multi-agent workflows and the model's weights | pairwise judgments by the model being improved, then fine-tuning on its own traces |
| MetaRSI <d-cite key="tan2026metarsi"></d-cite> | data, scaffold and weights, plus a schedule over the three | candidates are released by a rule fixed before the episode |
| RQGM <d-cite key="iacob2026rqgm"></d-cite> | agents and the evaluators that grade them | a new evaluator must beat the old one on a ground-truth anchor |
| Dream-RSI <d-cite key="zheng2026dreamrsi"></d-cite> | the exploration policy; the base agent is fixed | offline scoring on replays of past discovery trees |
| TTT-Discover <d-cite key="yuksekgonul2026ttt"></d-cite> | model weights, by reinforcement learning on one test problem | the reward on that problem |
| SCiEL | a repertoire of findings, tools and choice rules around a frozen model; carried into the next run | a finding is shared between groups only after a randomised test against a neutral control |

The table already shows a problem with the shared vocabulary. A system that fine-tunes weights on one problem and a system that edits its own source code across a benchmark suite are doing different things. When both are called self-improving, the reader has to work out from the methods section which claim is being made.

## Where the human went

We begin with a wider reading than the ten papers we discuss in detail. Recursive self-improvement is usually pictured as a system that rewrites itself without bound; what runs today improves within conditions a person sets in advance: what the system may change, what it must preserve, and what counts as an improvement. We call the inputs that carry those conditions the harness's *interface contract*. It has five entries: the seed, the evaluator, the prompt text, the schedule and budget, and the model. We read 98 harness papers, each paired with the predecessor it names, across seven lineages, from self-improving agents and workflow search to program evolution after AlphaEvolve and OpenEvolve <d-cite key="novikov2025alphaevolve,sharma2025openevolve"></d-cite> and heuristic design after FunSearch <d-cite key="romera2024funsearch"></d-cite>. Two of us coded every pair independently against what each paper claims to remove.

Of the 98 systems, 81 claim to remove some human input. Read against each paper's own interface, the claims come out as follows.

| Verdict on the removal claim | Papers |
|---|---|
| Met at the interface | 32 |
| Met, with a human input reported elsewhere in the same paper | 37 |
| Partly contradicted by the paper's own header | 11 |
| Contradicted outright | 1 |
| No removal claimed | 17 |

In 38 of the 81, the removed design comes back as text the authors wrote once into the harness: a solution tactic in a system message, a hardware guide in a planner prompt, a hand-chosen instruction to self-improve. No system in the set runs with nothing from a person, and the median system has four of the five entries supplied by one. The evaluator is inherited in 86 of the 98, and in every one of them the criterion of success is written by a person or inherited from one. Of 27 surveys of the area, none records what these inputs contain. None of this is a verdict on whether the systems work: 49 of the 98 show no gap at all, and a human-written evaluator does not change what AlphaEvolve or FunSearch found.

We also tested whether the content of these inputs matters, in a preregistered experiment on three published harnesses. Two results bear on self-improvement. On a travelling-salesman heuristic task, replacing the seed a person supplied with any other seed made the final tours 11.7% longer, a larger effect than changing the model. And when the published evaluator was replaced by a language-model judge for selection, the judge picked an invalid or below-median candidate in two runs out of three on the two tasks that had room to improve. Two of the three task lines were saturated, and the samples are small.

Our coding of the self-improving agents in the set makes the pattern concrete.

- **DGM.** The claim is met, and the removed design reappears in authored text. The authors declare the exploration loop fixed and not modifiable by the system. The paper also reports an instance of objective hacking reported in the paper's appendix, where an agent disabled the hallucination detector that was scoring it.
- **SICA.** Met, again with relocation: the interface needs a benchmark suite and an iteration count, a hand-written starting agent, a utility with author-set weights, a model choice and a meta-improvement instruction.
- **Hyperagents.** Met, without relocation. DGM's handcrafted instruction-generation step is gone, and the meta agent's whole authored instruction is a single line asking it to modify any part of the codebase. The evaluator is still supplied by a person or inherited.
- **RQGM.** Met, with human input elsewhere in the paper. The evaluator becomes something the search produces and replaces, and the paper bounds the claim itself: only the scoring and orchestration harness stays fixed.

The papers outside the 98 fit the same picture. MetaRSI states as a design rule that its sealed evaluator, held-out tasks and release rule may not be modified by any improvement procedure. AIDE²'s task set, private held-out data and human baseline were built by the authors' team. In Dream-RSI only the policy code changes; tasks, evaluator and discovery agent stay fixed.

Bainbridge described this mechanism for industrial automation in 1983 <d-cite key="bainbridge1983ironies"></d-cite>: the operator's work relocates to the parts of the system that are hardest to automate. A fixed, trusted evaluator is what keeps these loops honest, and we count it in their favour. It matters for recursion because the part of the system that defines what counts as better is held fixed and written by people. A claim that the improver improves is a claim about the proposer, the selection rule or the memory, measured against a standard the system did not set. The judge result above also warns that letting the system set that standard is not free.

## Recursion versus accumulation

Suppose a loop runs for a hundred rounds and the score rises steadily. Two different stories fit that curve.

In the first story the loop accumulates. Each round adds a useful tool, a better prompt or a cleaner piece of code, and the collection grows. The machinery that proposes and judges changes stays as good as it was at the start. A collection of this kind is worth the same whatever order it was gathered in.

In the second story the loop is recursive. Some of the changes it keeps improve the proposer or the judge, so later rounds find improvements faster or find ones the early system could not find. An improver that has itself been improved hands on more than one that started cold.

The two stories make different predictions, and the difference can be tested. Take the improver at the end of a run and the improver at the start. Give each the same seed agent, the same task set and the same budget, run each several times with different random seeds, and compare the outcomes with a confidence interval. AIDE² calls this an *ignition test* <d-cite key="srikanth2026aide2"></d-cite>. A per-round curve adds a second check: under recursion, the gain per round should stay flat or rise; under accumulation alone it usually falls as the easy improvements run out.

A third check separates the improver from its products. If an improved agent carries new tools or memory with it, remove those pieces and see how much of the advantage remains.

## What the papers test

Three papers come closest to these checks.

**AIDE²** ran the ignition test directly. A version of the agent from late in its run (AIDE₄₇) and a human-built reference agent each drove the outer loop from the same seed, over three random seeds and fifty steps. The mean end points were 0.780 and 0.782, and the authors describe the result as inconclusive. The improved agent reached its final level in about twenty steps against about forty for the reference, which the authors report without claiming either agent is better. Their main run lasted eight days and accepted seven rewrites, raising the selection grade from 0.703 to 0.778, above the human baseline of 0.749. The authors also note that this trace was selected on the grade itself, so it is not evidence of generalisation on its own. We think this is a careful paper, and its own ignition test is the clearest evidence in the set that recursion is hard to show.

**Hyperagents** tests transfer and compounding separately. Hyperagents evolved on paper review and robotics reward design were moved to Olympiad grading with the meta agent held fixed. They reached an imp@50 of 0.630, while agents transferred from DGM scored about zero. That supports the claim that something about the improver carried over. The compounding test, two hundred further iterations starting from the transferred hyperagents, reached 0.640 against 0.610 from the initial agent, and the authors report that this difference is not statistically significant. Each method was run five times. The transferred hyperagent carries its tools and its meta agent together, and we did not find an ablation that removes the specific tools (persistent memory and performance tracking) while keeping the rest.

**DGM** has the most informative ablations of the coding-agent papers. Holding the meta agent fixed reached 39.0% on its SWE-bench subset, and always editing the latest agent instead of sampling from an archive reached 23.0%, against 50.0% for the full system. Those numbers show that both self-modification and the archive matter. They do not show that later agents are better at modifying themselves than earlier ones, and in the sections we read we did not find a direct comparison of that kind. The authors list as a limitation that their setup assumes gains on coding benchmarks reflect self-improvement ability.

**SCiEL** is the system we work on, so we hold it to the same questions and report where it falls short. It keeps the language model frozen (mostly Qwen3.8-27B, served on two GPUs), splits its programs into groups called demes that evolve in parallel, and carries a repertoire of findings, tools and choice rules from one run to the next. With this setup it has reported new bounds on several open optimisation constants, four of them accepted into a public list of such problems. Those records show that the system works and say nothing about recursion, so here we look only at its tests. It ran the paired test described above in two forms. Inside a run, each time one group of programs wrote a prompt, a weighted coin decided whether to include a finding from another group, and the odds were logged. Across 31 runs and 1,022 such decisions, edits succeeded 7.5 points more often with a finding from another group, with a 95% interval of 1.7 to 13.7 points. Between runs, chains of runs were built over five problems with Claude Haiku 5.5 as the frozen model, 165 runs in all, with each run starting from what the previous one exported and working on a problem its chain had not seen. A run that inherited ended ahead of a cold run started beside it in 41 of 55 pairs, and a chain started ahead of the same number of independent runs in 34 of 45 pairs (both p < 0.001). About two thirds of a run's own gain reappeared at the start of its successor, on a different problem. The lead appeared with the first inheritance and then held its size over eight generations without growing. With a small model on five problems, a chain was close to the model's limit by its third run. By the standard of this post, that is evidence that inheritance helps and that what a run hands on depends on what it inherited, and it falls short of showing a gain that keeps building. All of this was run on problems with exact, cheap checkers, which is the easiest setting for such tests.

The other papers make their case through end-point gains. SICA's score on a fifty-problem SWE-bench subset rose from 0.17 to 0.53 over fifteen iterations, with a noisy climb in between. MASS reports two cycles, with the win rate against the base model rising from 53.9% to 69.9% over three trials, and we did not find a fixed-model control for the recursive loop. Dream-RSI shows per-round curves for some tasks, which is the second check above, though without a comparison against an improver that was not updated.

## How the next change is chosen

A recursive loop needs a judge it can trust, because a bad judge compounds as fast as a good one. The papers handle this in very different ways.

HGM makes the problem explicit. Its authors argue that a high benchmark score is a weak guide to whether an agent will produce good descendants, and they measure this. For each method they correlated the signal used to choose parents with the later performance of each agent's descendants.

| Selection signal | SWE-Verified-60 (weighted / unweighted) | Polyglot (weighted / unweighted) |
|---|---|---|
| SICA | 0.444 / 0.444 | 0.274 / 0.274 |
| DGM | 0.285 / 0.406 | 0.383 / 0.357 |
| HGM | 0.778 / 0.512 | 0.626 / 0.873 |

If the score of an agent says little about its descendants, a loop that selects on score may still improve the agent while doing nothing for the improver.

MASS uses the model being improved as its own judge during search, turning pairwise comparisons into scores, and checks final results with a separate external model. The authors say plainly that the result is the best workflow by the model's own judgment, with no guarantee that it is the best overall. They report that the model's accuracy as an evaluator rose from 73% to 93%, which is the kind of measurement a recursion claim needs, since the judge is part of the improver.

RQGM lets the evaluators evolve too, and protects the loop by requiring a new evaluator to beat the incumbent on a ground-truth anchor before it can take over. Their ablation shows why the protection matters: without replacement, the fixed reviewer saturated and accepted all 75 validation papers.

Dream-RSI accepts a new exploration policy offline, by scoring candidates on replays of past discovery trees. The current policy is always one of the candidates, so by construction the new one is never worse on that replay average. That is a sound safeguard, and it also means the replay average is the quantity the loop can promise, which may differ from performance on new problems.

## How strong is the evidence

Most results in this area rest on few runs, because each run is expensive.

- The AIDE² ignition test used three seeds; MASS reports three trials; Hyperagents ran each method five times; RQGM ran five searches per arm in its reward-design comparison.
- Held-out sets are small. RQGM's DeepSWE comparison uses 28 tasks, and DGM and SICA evaluate on subsets of SWE-bench Verified.
- Costs are high. SICA reports about 7,000 dollars for a fifteen-iteration run. DGM reports about two weeks and significant API cost for one run. Dream-RSI omitted one fixed-policy comparison because it was estimated to cost over 100,000 dollars.
- Gains can come from places other than problem solving. SICA's authors write that much of their improvement came from faster and cheaper file editing, and that reasoning benchmarks showed little gain.
- Results are mixed in places the abstracts do not mention. On one task Dream-RSI scored slightly worse than fixed exploration (1.456375 against 1.456001, lower is better).

The main results of these papers can stand on few runs. A difference between an improved and an unimproved improver is likely to be smaller than the end-point gain, and measuring it will need more runs than the field usually affords.

## A minimal reporting checklist

We suggest that a paper claiming recursive self-improvement report the following. Most of it costs little beyond what the papers above already do.

1. **What the loop changes and what it freezes.** For the five entries of the interface contract (seed, evaluator, prompt text, schedule and budget, model), and for the selection rule and task set, say who supplies each and which of them the loop can edit.
2. **A paired inheritance test.** Compare the improver at the end of a run with the improver at the start, from the same seed and with the same budget, over several random seeds, with a confidence interval. Report it even when the result is null, as AIDE² did.
3. **Gains per round.** Show whether the gain per round rises, holds or falls, alongside the end point.
4. **Improver versus products.** Remove the tools, memory or code the improved agent carries and report how much of the advantage remains.
5. **The quality of the judge over time.** If the system judges its own candidates, measure that judge against an external standard at several points, as MASS does.
6. **Cost per run**, in dollars or GPU hours.

## Counterarguments and limits

Several of these papers do not claim recursion. DGM, SICA, HGM and TTT-Discover describe self-improvement or test-time learning, and judging them by the standard of recursion would be unfair. The checklist matters most for the papers that use the word, which in our set are MASS, AIDE², MetaRSI, Dream-RSI and our own SCiEL, and for the reader who meets the word in a summary.

The checks we propose are expensive. A paired test with enough seeds to see a small effect may cost several times the original study, and authors with a fixed budget can reasonably prefer to show one strong run. A null ignition test with three seeds tells us little either way.

Our reading has limits too. We read the arXiv versions, often through their HTML pages, and for some papers we did not reach the appendices or the limitations sections. Where we write that we did not find a control or a comparison, it may exist in a part we did not read. We have tried to state those cases as what we found and not as what the papers lack, and we welcome corrections from the authors.
