---
layout: distill
title: Recent Advances in Agent Harness Optimization
description: >-
  Advances in deployed AI systems are not only dependent on the capability of a model but also the harness that supports it. Different methods have been proposed to automate the process of improving harness components while keeping the model fixed. However, as the search space is enormous, optimization is restricted to either certain components of a harness or to a limited set of harness candidates. This post examines two ways to optimize a harness, but two questions remain open: whether harness-generated traces can improve a model and how to make benchmark gains easy to verify.
date: 2027-04-30
future: true
htmlwidgets: true
authors:
  - name: Anonymous
bibliography: 2027-04-30-agent-harness-optimization.bib
toc:
  - name: Introduction
  - name: What Is an Agent Harness?
  - name: What Is the Harness Optimization Problem?
    subsections:
      - name: Recursive Harness Self-Improvement (RHI)
      - name: Regularized Recursive Self-Improvement of Agent Harnesses (RRSI)
  - name: Future Directions
    subsections:
      - name: From Harness Optimization to Model Training
      - name: Benchmark Integrity
---

## Introduction

We have entered an era where agents can go beyond reason-and-act and are increasingly deployed to complete long-horizon interactive tasks. Less than a year ago, the focus around the industry was to understand Model Context Protocol and improve tool-calling capabilities. Shortly after that, many multi-agent frameworks came about. However, during all of this, there has been uncertainty about how to approach a “good” agentic system: one that is robust and reliable. This post walks you through some of the recent advancements made to optimize the runtime execution that powers modern day agentic systems.

<div class="l-body" style="max-width: 500px; margin: 1em auto;">
  {% include figure.liquid path="assets/img/2027-04-30-agent-harness-optimization/react.png" class="img-fluid" alt="ReAct agent loop from reasoning to action and observation" %}
  <div class="caption"><em>Figure 1. The ReAct reasoning and tool-use loop <d-cite key="yao2022react"></d-cite></em></div>
</div>

## What Is an Agent Harness?

An agentic system consists of two main components: a language model and the machinery around it. In order to unlock long-running capabilities, an agent needs to maintain an internal state, track task progress, reuse knowledge accumulated from past experiences, and recover from failure. These demands motivated support for external execution which is referred to as the agent harness. A harness essentially encompasses all of the support surrounding a frozen backbone model including agent prompts, workflow orchestration, tooling, memory, and context management.<d-cite key="xia2026rrsi"></d-cite>

<div class="l-body" style="max-width: 500px; margin: 1em auto;">
  {% include figure.liquid path="assets/img/2027-04-30-agent-harness-optimization/agent-harness.png" class="img-fluid" alt="The harness passes context to the agent and executes its tool requests" %}
  <div class="caption"><em>Figure 2. How the agent and harness interact</em></div>
</div>

## What Is the Harness Optimization Problem?

Like any software architecture, the broad scope of a harness introduces a vast array of design choices, effectively turning its development into a search over candidate harness designs. 

Let $$\mathcal{H}$$ be the set of candidate harness designs for a fixed language model, and let $$J(H)$$ score the agent's performance with harness $$H$$ under the chosen evaluation protocol. The search objective is

$$
H^\star \in \operatorname*{arg\,max}_{H \in \mathcal{H}}\ J(H).
$$

Some seek a global solution that can be transferable to different tasks while others prefer a custom solution on a per task basis. For a global harness, $$J(H)$$ measures performance across a set of tasks. For a task-specific harness, it measures performance on one task. In either case, restricting which parts of the harness can change or using a finite set of candidates can make the search more tractable.

### Recursive Harness Self-Improvement (RHI)

#### How it works
Lee et al.<d-cite key="lee2026rhi"></d-cite> represent the harness as a prompt-level object, instead of executable code, that specifies agent roles, instructions, information exchanged between agents (contract), and the control flow (hop).

<div class="l-body">
  {% include figure.liquid path="assets/img/2027-04-30-agent-harness-optimization/rhi-harness-components.png" class="img-fluid" alt="RHI divides a harness prompt into agent roles and instructions, communication contracts, and workflow steps." %}
  <div class="caption"><em>Figure 3. How RHI represents agent design and workflow. From <a href="https://arxiv.org/pdf/2607.15524#page=9">Lee et al., Figure 3</a>.</em></div>
</div>

The authors designed RHI to be computationally lightweight and to raise plateaued performance after only a few harness updates.
At each iteration, an LLM judge compares the output produced by the current and previous harnesses on the same task. The optimizer uses the current harness and the accumulated feedback to propose the next revision. 

<div class="l-body">
  {% include figure.liquid path="assets/img/2027-04-30-agent-harness-optimization/rhi-improvement-loop.png" class="img-fluid" alt="The agent runs a task with the current harness. A judge compares its repository with the previous version's repository. The optimizer uses the feedback history to revise the harness." %}
  <div class="caption"><em>Figure 4. The RHI loop compares consecutive outputs and uses the accumulated feedback to revise the harness. From <a href="https://arxiv.org/pdf/2607.15524#page=6">Lee et al., Figure 2</a>.</em></div>
</div>

#### What the authors found

The authors evaluated RHI on 30 synthetic research tasks across finance, robotics, and pharmacy. Each task requires a complete code repository as the output and an LLM judge compares the outputs produced by the current and previous harnesses on the same task.

After two RHI iterations, Opus 4.8 High with the revised harness outperformed Opus 4.8 Ultracode in pairwise evaluations at about 60% lower inference cost. The authors attribute the cost savings to more efficient context management.<d-cite key="lee2026rhi"></d-cite>

#### What remains open
While the proposed algorithm is efficient, it is not clear how much of the accumulated preference feedback improves subsequent revisions. An ablation that gives the optimizer only the latest comparison, with the same run budget, would help isolate the value of the full history.

### Regularized Recursive Self-Improvement of Agent Harnesses (RRSI)

#### How it works

Xia et al.<d-cite key="xia2026rrsi"></d-cite> argue that the recursive evolution of harnesses may overfit the training tasks and therefore show substantial drop in performance on held-out tasks. The optimization search over a benchmark may encode specific patterns and does not transfer across benchmarks. Therefore, RRSI regularizes both proposal and selection phases of the evolution loop. The method caps the number of edits per proposal and lowers that cap as the search progresses. It screens proposed edits for benchmark-specific signals before evaluation, then uses a noise-adjusted score threshold and policy-token cost to decide which candidates to keep. 

#### What the authors found

The authors evaluated RRSI on eight benchmarks across three domains: coding, agentic workspace and engineering design. They evolved harnesses on Terminal-Bench 2.1, Harvey LAB, and EngDesign. RRSI improved over the unevolved harness on all six held-out evaluations, which included a separate Harvey LAB split and five out-of-distribution benchmarks.<d-cite key="xia2026rrsi"></d-cite>

<div class="l-body">
  {% include figure.liquid path="assets/img/2027-04-30-agent-harness-optimization/rrsi-main-results.png" class="img-fluid" alt="Bar chart comparing RRSI with the unevolved harness across coding, agentic workspace, and engineering design. RRSI scores higher in all nine comparisons." %}
  <div class="caption"><em>Figure 5. RRSI scores across eight benchmarks compared with the unevolved harness. From <a href="https://arxiv.org/pdf/2609.24972#page=8">Xia et al., Figure 3</a>.</em></div>
</div>

#### What remains open

Recent studies show agents learn benchmark hacks including but not limited to coding domains where a reference solution can be available in repository history.<d-cite key="wang2026verification"></d-cite> The authors do not mention whether any safeguards were used to prevent this. Consequently, it is crucial to know the level of access that was granted to the agents during evaluations (particularly for SWE-bench Verified<d-cite key="jimenez2024swebench"></d-cite>) to assess the risk of reference solution leakage in the out-of-distribution datasets. 

## Future Directions

### From Harness Optimization to Model Training

Harnesses are not merely runtime execution anymore, but also data-generating components whose execution traces can shape future foundation models. This motivates optimizing harnesses for both augmenting agent performance and quality of the execution traces that are used for model training. 

RHI and RRSI improve the harness while keeping the model weights fixed. A parallel direction is to study whether the traces generated by an optimized harness can also improve the model through post-training.<d-cite key="lee2026rhi"></d-cite>

### Benchmark Integrity

Harness design search heavily relies on benchmark scores to select edits, but a number of reports have shown agents learning reward and benchmark hacking.<d-cite key="wang2026verification"></d-cite> This presents a credibility issue to evaluation results and motivates standardizing benchmark and sandbox practices.
