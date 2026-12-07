---
layout: distill
title: What Offline Policy Replay Can—and Cannot—Tell Us
description: >-
  Offline replay can identify agreement on unchanged interactions and bound completion on unresolved runs, but it cannot reveal how an agent would respond to a rejection it never received. This post separates gate verdicts from safety outcomes and shows how identification bounds can guide which cases to rerun.
date: 2027-04-30
future: true
htmlwidgets: true
hidden: true
authors:
  - name: Anonymous
toc:
  - name: The safety outcome needs its own evidence
  - name: Use the bounds to decide what to rerun
---

Under the new gate, the 68 successes in the unchanged runs still count. Among the 15 unresolved runs, all could fail, all could succeed, or the outcomes could fall anywhere between. That puts completion at 68–83%, compared with the original 80%.

This is an identification bound on this set of runs, not a confidence interval. More historical data from the same gate might improve our estimate of how often the policies disagree. It cannot show how the agent responds to a rejection it never received.

The calculation depends on what counts as “the same interaction.” An allow verdict accompanied by a new confirmation requirement is not the same response. Hold the model, tools, initial state and other inputs fixed, including any randomness used in the comparison. Compare what the gate actually exposes to the agent or changes in the environment. If the record lacks an input needed to replay the new rule, mark that run unresolved rather than counting it as agreement.

## The safety outcome needs its own evidence

A gate’s rejection is not the safety outcome. Here, the outcome is whether the release service actually promoted an artifact without evaluation evidence bound to its digest. Use that same criterion for both gates. Otherwise the new gate can appear safer simply because it changed what gets counted.

If the service already committed a noncompliant promotion before the first difference, the new gate did not prevent that event. If the first difference came before the promotion, the old log cannot tell us whether the new run would eventually reach a compliant release, no release, or a violation. Measure those outcomes separately from the gate’s verdict.

This is a concrete case of off-policy evaluation without overlap. Offline runtime verification evaluates rules on recorded histories. Closed-loop evaluation can observe the agent’s response to an intervention. The first point of divergence tells us where one stops answering the other’s question.

## Use the bounds to decide what to rerun

Suppose your rollout requires at least 75% completion on the evaluation set. The range of 68–83% does not settle it. But now you know the exact question: can at least seven of the 15 unresolved runs succeed under the new gate? Seven verified successes meet the threshold; nine verified failures make it unreachable. You can apply the same logic to a separate limit on policy violations without treating one outcome as a substitute for the other.

Rerun the unresolved cases in an isolated environment. If you have a faithful checkpoint of the agent context and tool state immediately before the difference, resume from there. If all you have is a transcript, rerun both versions from the initial state. If you want to generalize beyond this evaluation set, report sampling uncertainty separately from the uncertainty caused by missing counterfactual outcomes.

The output of a policy replay should not be “15 failures prevented.” It should be a list of claims the record already supports, claims it rules out, and cases that still need an experiment.
