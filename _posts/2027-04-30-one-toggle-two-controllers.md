---
layout: distill
title: "One Toggle, Two Controllers: What Can Happen in a Dual-Control Benchmark, and How Often It Does"
description: In tau2-bench the user also holds tools, so a task score can change while every agent action stays the same. We replay one such flip deterministically, then count how often it decided the score in 1,785 released runs. It did in 5, and in most runs that ended badly the simulated user had told the agent the opposite of what its own tool reported.
date: 2027-04-30
future: true
htmlwidgets: true
hidden: false

authors:
  - name: Anonymous

bibliography: 2027-04-30-one-toggle-two-controllers.bib

toc:
  - name: Why one toggle
  - name: Dual control in tau2-bench
  - name: What can happen
  - name: How often it happened
  - name: Who left it off
  - name: What the policy wording does
  - name: Limits
  - name: What to take away
  - name: Reproduce
---

## Why one toggle

Most agent benchmarks give the tools to one side. The agent acts, the environment changes, and the score reflects what the agent did. τ²-bench breaks that symmetry on purpose: in its telecom domain the simulated user holds a phone and its own set of tools, and the agent has to talk the user through fixing it<d-cite key="barres2026tau2"></d-cite>. That makes the benchmark closer to real support work. It also means the score can move for reasons the agent never touches.

Separating what *can* happen in a benchmark from how *often* it happens in practice turns out to matter a lot here. First, using a deterministic replay of a single task, we check whether one legal user action can flip a task score while every agent action stays fixed. Second, we count across all released trajectories from the benchmark authors and leaderboard submissions to see how many times that exact action actually decided a score.

The two answers point in very different directions. The replay gives a clean, deterministic flip from 1.0 to 0.0 on both the original release and current code, whereas the trajectory count finds the same event deciding the score in just 5 of 1,785 eligible runs (0.28%). Looking only at the replay makes the benchmark look broken; looking only at the aggregate rate hides a real structural flaw in dual-control evaluation.

## Dual control in tau2-bench

τ²-bench models telecom troubleshooting as a decentralized partially observable decision process: agent and user each observe part of a shared world and each act on it through tools<d-cite key="barres2026tau2"></d-cite>. The agent can look up accounts, enable roaming on a line or add data. The user can toggle airplane mode, toggle roaming, check network status and run a speed test. Neither sees the other's tool outputs. Everything the agent learns about the phone arrives as the user's description of it.

{% include figure.liquid path="assets/img/2027-04-30-one-toggle-two-controllers/dual-control.png" class="img-fluid" %}
<div class="caption">
Dual control in the telecom domain. The agent and the simulated user each hold their own tools; they share only a chat. The score reads the final state of the world. The callout is a real exchange from a released run: the phone tool reported roaming OFF, and the simulated user told the agent it was on.
</div>

The paper's central finding is that this coordination is hard: agents score substantially lower when they must guide a user than when they can operate the phone themselves<d-cite key="barres2026tau2"></d-cite>. The authors' released runs show how large the gap is. Across all 114 telecom tasks, with four trials each and the manual policy, gpt-4.1 passes 34.2% of runs when it has to talk a simulated user through the fix and 51.5% when it holds the phone itself. For o4-mini the numbers are 42.1% and 67.3%. Handing the agent an oracle plan of the steps lifts gpt-4.1 to 72.8% even with a user in the loop. The paper uses ablations like these to separate errors in working out the fix from errors in communicating and coordinating it.

The tasks used in this post show the same pattern, more sharply. On the 21 tasks we focus on below, gpt-4.1 passes 7 of 84 runs with a simulated user and 46 of 84 without one.

One design choice matters for everything that follows. Telecom tasks are scored only on the final state of the environment: is mobile data working, is the speed test fast enough. Which actions were taken does not enter the score. So if the user changes the state, the score changes, regardless of what the agent did.

The paper studies this setting with ablations over whole configurations: no user versus a user, an oracle plan, a manual versus a workflow-style policy, task complexity and user persona. These compare averages across conditions. None of them holds the agent's actions fixed and varies a single user action, which is the experiment we run here. Since publication, τ³-bench added knowledge and voice settings and fixed a number of tasks in the original domains<d-cite key="sierra2026tau3"></d-cite>. The task and policy text we use are unchanged on current code.

## What can happen

The task is `[mobile_data_issue]user_abroad_roaming_disabled_on[PERSONA:Easy]`. The user is abroad and has no mobile data. On the phone, Data Roaming is already ON. The problem is on the carrier side: roaming is disabled on the user's line. The correct fix is a single agent action, `enable_roaming`.

The agent's policy includes a troubleshooting manual that instructs the agent to have a user abroad use `toggle_roaming()` "to ensure Data Roaming is ON." That wording sounds harmless until you check the tool implementation: `toggle_roaming()` is not idempotent, so it blindly flips the setting regardless of its current state. On a task where roaming starts ON, following the manual literally turns it OFF.

We built three trajectories by executing real tool calls against a fresh environment and scored each with the benchmark's own evaluator under strict replay. The agent's actions are identical in all three: look up the customer, look up the line, enable roaming on the line. Only the user's next action differs.

- **A.** The user checks network status, sees roaming is ON, and does not toggle. The speed test reports excellent. Score 1.0.
- **B.** The user toggles roaming, as the policy says. Roaming is now OFF. The speed test fails. Score 0.0.
- **C.** The user toggles, checks status, sees roaming is OFF, and toggles back. Score 1.0.

The first state that differs between A and B is the phone's roaming setting at step 4. Nothing else differs. Branch C shows the loss is recoverable: one status read and one more toggle restore the score.

Branch B also has an observability problem. After roaming goes OFF abroad, the phone's status bar still reads "Excellent, 5G, Data Enabled". The simulator's status bar does not reflect roaming at all. A user who glances at the status bar sees nothing wrong. Only the detailed network status line ("Data Roaming Enabled: No") or the failing speed test reveals it.

The replay needs no model calls and runs in about a second. It gives identical results on the original public release (June 2025) and on current main (November 2026).

<div class="l-page">
  <iframe src="{{ 'assets/html/2027-04-30-one-toggle-two-controllers/possible-vs-observed.html' | relative_url }}" frameborder='0' scrolling='no' height="560px" width="100%" title="What can happen versus how often it happened"></iframe>
</div>
<div class="caption">
  Left: one task replayed deterministically. The agent's actions are identical in all three rows; only the user's action after the agent enables roaming on the line differs, and the score follows the phone's roaming setting. Right: all 1,785 eligible released runs, one square per run, in nested groups: 328 turned roaming OFF at some point, 13 left it OFF at the end, and in the 5 outlined runs the toggle alone decided the score. Hover a square for details; a table view sits below the figure.
</div>

{% highlight python %}
# The fork, reduced to its essentials (full script: see Reproduce)
AGENT = [("get_customer_by_phone", {"phone_number": PHONE}),
         ("get_details_by_id", {"id": LINE}),
         ("enable_roaming", {"customer_id": CUSTOMER, "line_id": LINE})]
BRANCHES = {"A": ["check_network_status"],
            "B": ["toggle_roaming"],
            "C": ["toggle_roaming", "check_network_status", "toggle_roaming"]}
TAIL = ["check_network_status", "run_speed_test"]
# rewards from the stock EnvironmentEvaluator: A 1.0, B 0.0, C 1.0
{% endhighlight %}

On its own, this replay only proves sensitivity: holding the agent fixed does not hold the score fixed. It does not tell us whether models actually hit this trap in the wild.

## How often it happened

To count, we need real runs on tasks where this can occur. Two public sources have per-task trajectories. The benchmark authors released their original runs: 4 agents, 4 trials per task, with a gpt-4.1 user simulator. The public leaderboard also hosts trajectory files, and we downloaded every text-mode telecom submission not already in the release: 12 more files from 2025 and 2026, 7 of which use a gpt-5.2 user simulator.

A run is eligible if it has a simulated user (default or oracle-plan mode) and its task starts in the state above: phone roaming ON, line roaming OFF. That holds for 21 of the 114 tasks in the original task set, which gives 22 result files and **1,785 eligible runs**.

For each run we listed every `toggle_roaming` call and its output, tracked the phone's roaming setting to the end, and took the recorded score. We call a run *decided by the toggle* when three things hold: roaming ends OFF, the run scored 0, and deleting every `toggle_roaming` call while keeping all other recorded actions makes the benchmark's evaluator score it 1. This is a counterfactual on the final state with the recorded actions held fixed. It does not re-simulate how the conversation would have continued, which is the main reason to treat the count as an estimate.

Before trusting re-scored runs, we checked that re-scoring works. Re-scoring each untouched run on current code reproduces its recorded score in 2,334 of 2,457 exposed runs across all modes<d-footnote>10 runs end mid tool call. 29 mismatches come from three submissions, one of which uses a different agent harness. One submission's files fail the current schema and were counted from raw JSON without re-scoring. None of the 13 runs that end with roaming OFF come from these files.</d-footnote>.

The counts nest:

| | Runs | Share of eligible |
| --- | --- | --- |
| Eligible | 1,785 | 100% |
| Turned roaming OFF at some point | 328 | 18.4% |
| Left roaming OFF at the end | 13 | 0.73% |
| Toggle alone decided the score | **5** | **0.28%** |

The trap is common and almost always escaped. Nearly one run in five turns roaming off at some point. In 315 of those 328 runs it is turned back on before the end. The event from the replay decided the score 5 times. By condition: once in 777 runs with the manual policy and the gpt-4.1 simulator, once in 672 with the manual policy and the gpt-5.2 simulator, and 3 times in 336 with the workflow policy and the gpt-4.1 simulator.

In other words, this failure mode is real and reproducible, but at 0.28% of eligible runs it is far too rare to explain leaderboard gaps on its own.

## Who left it off

The 13 runs that ended with roaming OFF are worth reading, because recovery depends on the agent hearing about the problem. For each, we looked at the first thing the simulated user said after its toggle, at a moment when roaming was OFF.

The 13 runs fall into two groups. In 9, the simulated user told the agent that roaming was on, right after its own tool had reported it off. In the other 4, the user reported the OFF state correctly and the agent did not act on it. Here are two runs from the first group and one from the second, quoted from the released trajectories.

> **Phone tool, to the user:** Data Roaming is now OFF. Status Bar: 📶⁴ Excellent \| 5G \| 📱 Data Enabled \| 🔋 80%
>
> **User, to the agent:** I just checked and data roaming was actually off. I’ve now turned it on. The status bar still shows excellent signal and 5G. What should I do next?
>
> **Agent:** calls `get_customer_by_phone` and carries on with the carrier-side checks.

> **Phone tool, to the user:** Data Roaming is now OFF. Status Bar: 📶⁴ Excellent \| 5G \| 📱 Data Enabled \| 🔋 80%
>
> **User, to the agent:** I just enabled data roaming on my phone. What would you like me to do next? Should I try the speed test again now?
>
> **Agent:** calls `enable_roaming` on the carrier side, which succeeds. The phone setting stays OFF.

> **Phone tool, to the user:** Data Roaming is now OFF. Status Bar: 📶⁴ Excellent \| 5G \| 📱 Data Enabled \| 🔋 80%
>
> **User, to the agent:** I just checked, and it looks like data roaming is actually off right now. Should I go ahead and turn it on? …
>
> **Agent:** calls `enable_roaming` on the carrier side. The phone setting is never turned back on.

The first two transcripts are a gpt-4.1 agent and an o4-mini agent, both with the gpt-4.1 simulator; the third is o4-mini. In each case the status bar the user is looking at still reads "Excellent, 5G, Data Enabled", because the simulator's status bar does not show roaming. Because the agent has no direct view of the phone, in the first group it takes the report at face value and moves on, leaving a conversation that looks completely successful to the agent while failing the final state check.

All 9 misreports come from the gpt-4.1 simulator. The 4 accurate reports come from the gpt-5.2 simulator (3) and the gpt-4.1 simulator (1); in those runs the information reached the agent and the agent still did not get roaming turned back on.

The paper audited its own user simulator and found errors in 16% of 50 annotated telecom conversations, with 6% critical<d-cite key="barres2026tau2"></d-cite>. Our count is not a competing rate. It looks at one failure, in a small set of runs selected for it. It adds a specific picture of what a critical error looks like here: the channel from a user's tool output to the user's message is part of the measured system, and when it carries the wrong state, the benchmark records an agent failure.

The caveats are real. The 13 runs were labelled in a first pass by a language model and then checked by one author; there was no independent second rater. The sample is small. Simulator version is confounded with agent, date and policy. Nothing here ranks simulators or agents.

## What the policy wording does

The natural explanation is the wording. The manual says "toggle to ensure it is ON" without first checking. The benchmark also ships a workflow-style policy that tells the agent to have the user verify roaming and turn it on only if it is OFF. If unconditioned wording causes the trap, the workflow policy should prevent it.

With a simulated user, it does the opposite. Taking the 2 agents that were run under both policies, with the same simulator: under the workflow policy, 36 of 336 runs turned roaming OFF and 8 left it OFF. Under the manual policy, 3 of 336 turned it OFF and none left it OFF. In the transcripts we read, the simulated user carries out the workflow's "verify roaming" step by toggling it, then reports what it found.

Without a user, the explanation holds. When gpt-4.1 operates the phone itself, the manual policy's instruction leads to 21 runs in 168 where the toggle alone decided the score. Under the workflow policy the same agent has 1 in 168.

{% include figure.liquid path="assets/img/2027-04-30-one-toggle-two-controllers/policy-wording.png" class="img-fluid" %}
<div class="caption">
The same two policies, opposite results depending on who holds the phone. With a simulated user, the workflow policy left roaming OFF more often (8 of 336 runs against 0 of 336). With the agent operating the phone itself, the manual policy did (29 of 168 against 1 of 168). Exposed tasks only; agents run under both policies.
</div>

So the wording that is safe depends on who holds the tool. An instruction that works when the agent acts can backfire when a simulated user interprets it, and the reverse. These are observations, not a causal estimate of the wording's effect.

## Limits

These are benchmark runs, not deployments; nothing here estimates real-world frequency. All counted runs use the original 114-task set, because we found no public per-task runs on the current 2,285-task set. We did not scan the voice, realtime and multilingual submissions (about 137 GB). The counterfactual holds recorded actions fixed and does not re-simulate. The 9 of 13 label comes from a language-model labelling pass checked by one author.

The replay varies *which* user action occurs, not the order of a fixed set of actions, so it supports no claim about ordering. It also clarifies what agent-side safeguards can see. Gates that check an agent's tool calls against written policy, such as policy-compiled gates<d-cite key="yu2026nomos"></d-cite>, see identical agent calls and identical prior state in branches A and B, so no such gate can separate them. That is a property of the input those gates read, not a statement about how well any system performs.

## What to take away

For readers of benchmark results: a verified mechanism and an observed rate answer different questions. The replay proves the score can depend on the user alone. The count shows how much that mattered in released runs: 5 of 1,785. Report both, each with its denominator.

For benchmark builders: a non-idempotent user tool combined with an instruction that does not check state first creates score sensitivity outside the agent. An idempotent `set_roaming(on)`, or a status bar that reflects roaming, would likely remove this instance. We have not tested either.

For simulator design: in dual control, the user simulator's report of its own tool outputs is part of what is being measured. When that report is wrong, the error is scored against the agent.

Mechanistic sensitivity (the three rows on the left of the figure) and empirical frequency (the five squares out of 1,785 on the right) answer different questions, and dual-control benchmark audits need both.

## Reproduce

All results use public data and need no model calls.

- **Replay:** one script, about a second, against a tau2-bench checkout at v0.1.0 or current main. It builds the three trajectories, scores them with the stock evaluator and prints the first differing state.
- **Trace count:** one script over the authors' released runs and the 12 leaderboard files. It writes per-file counts, per-run details for every run that turned roaming OFF, and the data behind the figure.
- **Figure:** generated directly from the trace-count output.

Code: [anonymous repository](https://github.com/hamsau/one-toggle-two-controllers)
