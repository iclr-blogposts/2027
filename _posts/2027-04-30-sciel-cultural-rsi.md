---
layout: distill
title: "Let Them Get Better at Getting Better: Recursive Self-Improvement through Cultural Transmission"
description: SCiEL is a self-improvement system built around a frozen open-weight language model. Instead of retraining the model, it keeps a repertoire of findings, tools and rules for choosing the next edit, tests every finding with a randomised control before sharing it between parallel groups of programs, and carries the repertoire into the next run. We show new records on several optimisation constants, a randomised test of cultural transmission inside a run, and evidence that gains are inherited from one run to the next.
date: 2027-04-30
future: true
htmlwidgets: true

authors:
  - name: Anonymous

bibliography: 2027-04-30-sciel-cultural-rsi.bib

toc:
  - name: SCiEL learns from the experience it produces itself
  - name: The run's own experience steers the next attempt
  - name: Recent results
  - name: Why a population with culture?
  - name: What a run keeps improves its next edit, and what it hands on improves the next run
  - name: Near the best program most edits stop helping, and that is where the budget goes
  - name: Limits and future work
  - name: Related work
  - name: Open questions
  - name: Data
---

**TL;DR.** SCiEL is an AI system that **improves itself**. It does not retrain its language model. It learns from its own attempts instead: which ideas work, which tools help and what to try next. It tests every lesson before keeping it, shares it between groups that work in parallel and carries it into its next run. Each lesson makes the next one easier to find, so SCiEL *gets better at getting better*. This is **recursive self-improvement** (RSI).

- **Self-improvement beats scale.** With SCiEL, a free 27B model running on two GPUs sets new records on hard scientific problems, beating results that Google DeepMind and others reached with the largest closed models such as Gemini, Claude and GPT. Four of these records are now accepted into the collection of open problems maintained by Fields Medalist [Terence Tao](https://en.wikipedia.org/wiki/Terence_Tao) (see [Recent results](#recent-results)).
- **Open to everyone.** Our arena, Empira, holds 2,403 scientific tasks in 11 fields, from mathematics and physics to biology, chemistry, robotics and finance. The code and 2,011 runs are public, and anyone can run SCiEL on their own problem today. To preserve anonymity during review, the links are given in [Data](#data) at camera-ready.

> **Note for reviewers.** The original of this post is an interactive project page. All of its figures, including the results table and the two method clips, are embedded below as the original interactive pages. Two items of the original are not included: the 3:43 film that opens the page, and a hosted quick-start box; both link to the authors' project and would reveal their identity.

## SCiEL learns from the experience it produces itself

A system improves *recursively* when its improvements make it better at improving. SCiEL keeps the language model fixed<d-footnote>In this post the model stays frozen. In our next post we pair SCiEL with DeltaServe <d-cite key="chen2026deltaserve"></d-cite> and adapt LoRA weights on the experience SCiEL collects, during inference. Stay tuned.</d-footnote> and improves everything around it. Around the model it builds a repertoire: findings, tools and learned rules for choosing the next edit. It splits its programs into *demes*, groups that evolve on their own and in parallel. When one deme learns something useful, SCiEL tests it and passes it to the other demes as a *finding*; at the end of a run, it passes the repertoire to the next run (<d-cite key="henrich2016secret,boyd1985culture"></d-cite>).

<div class="l-page">
  <iframe src="{{ 'assets/html/2027-04-30-sciel-cultural-rsi/terms.html' | relative_url }}" frameborder="0" scrolling="auto" height="620px" width="100%"></iframe>
</div>

<div class="l-page">
  <iframe src="{{ 'assets/html/2027-04-30-sciel-cultural-rsi/hero.html' | relative_url }}" frameborder="0" scrolling="auto" height="780px" width="100%"></iframe>
</div>

If we raise each program by how close it came to the best known value, the run looks like a climb up a landscape:

<div class="l-page">
  <iframe src="{{ 'assets/html/2027-04-30-sciel-cultural-rsi/relief.html' | relative_url }}" frameborder="0" scrolling="auto" height="880px" width="100%"></iframe>
</div>

Every deme repeats the same attempt, and SCiEL learns from each one. The whole system fits on one page:

<div class="l-page">
  <iframe src="{{ 'assets/html/2027-04-30-sciel-cultural-rsi/system.html' | relative_url }}" frameborder="0" scrolling="auto" height="670px" width="100%"></iframe>
</div>

## The run's own experience steers the next attempt

**Every attempt is a handful of choices: which program to start from, what kind of edit to ask for, which finding to show, which strategy to follow.** SCiEL draws each choice at random with set odds, and it learns the odds from its own record of what worked. Three layers set the odds. A layer takes over only when it does better than the layer below on attempts it has not seen:

- **Bandits**, from the first attempt. When a kind of edit has just improved a program, SCiEL chooses it more often; it still tries the other kinds now and then, and it forgets old successes.
- **A world model**, from about 60 attempts. Before SCiEL calls the language model, the world model predicts whether an attempt will improve its line, and SCiEL favours the attempts it rates highly.
- **A step policy**, from about 200 attempts. It can shift the odds of every choice by a small, bounded amount, but only when the record shows a clear gain.

<div class="l-page">
  <iframe src="{{ 'assets/html/2027-04-30-sciel-cultural-rsi/tiers.html' | relative_url }}" frameborder="0" scrolling="auto" height="840px" width="100%"></iframe>
</div>

SCiEL asks more often about the parents, edits and findings that have just worked at this stage of the climb, and less often about what keeps failing. SCiEL still makes one choice in ten at random and records the odds of every choice. A lucky streak therefore cannot lock in the run, and the record stays a fair experiment; it is the same experiment we use to test culture in [the section on culture](#what-a-run-keeps-improves-its-next-edit-and-what-it-hands-on-improves-the-next-run). Most attempts still do not help, so the choice of which attempts to make matters.

Here is one run, step by step, with each record and the model's own reason for the edit:

<div class="l-page">
  <iframe src="{{ 'assets/html/2027-04-30-sciel-cultural-rsi/steps.html' | relative_url }}" frameborder="0" scrolling="auto" height="630px" width="100%"></iframe>
</div>

## Recent results

SCiEL reached every result below with one relatively small open-weight model, Qwen3.8-27B. We run it on our own machines and do not train it during a run. The records come from what SCiEL learns around it. We check each result outside the run, and the status column says where it stands. New results appear first on the authors' results page (link withheld during review).

<div class="l-page">
  <iframe src="{{ 'assets/html/2027-04-30-sciel-cultural-rsi/results.html' | relative_url }}" frameborder="0" scrolling="auto" height="2800px" width="100%"></iframe>
</div>

With the same model and budget as OpenEvolve and ShinkaEvolve, SCiEL reaches higher scores and needs about half as many evaluations (<d-cite key="sharma2025openevolve"></d-cite>; <d-cite key="lange2025shinka"></d-cite>). On circle packing it matches the best known value to six digits on two GPUs; TTT-Discover reached the same value by training its model with reinforcement learning during the run (<d-cite key="yuksekgonul2026ttt"></d-cite>). A run costs a few dollars:

<div class="l-page">
  <iframe src="{{ 'assets/html/2027-04-30-sciel-cultural-rsi/cost.html' | relative_url }}" frameborder="0" scrolling="auto" height="870px" width="100%"></iframe>
</div>

## Why a population with culture?

**The model alone scatters, a cold run climbs from the bottom, and a run that inherits starts near the top.** To show what SCiEL's culture is worth, we put real runs on one map. The map is a real problem, the signed third autocorrelation constant. Every program our runs wrote for it is a point, placed by how its solution behaves, and its height is its score. Solving a hard problem is like a long climb where you see only one step ahead. If you ask one model many times, no answer builds on an earlier success. A cold run builds on its successes, but it starts at the bottom. A run that inherits starts from what earlier runs learned on other problems.

One trial shows the difference, and the buttons step through all nine:

<div class="l-page">
  <iframe src="{{ 'assets/html/2027-04-30-sciel-cultural-rsi/compare.html' | relative_url }}" frameborder="0" scrolling="auto" height="1640px" width="100%"></iframe>
</div>

Two rows of the table under the figure come from the experiment of [the next section](#what-a-run-keeps-improves-its-next-edit-and-what-it-hands-on-improves-the-next-run), where the same comparison is measured over 55 pairs of runs.

## What a run keeps improves its next edit, and what it hands on improves the next run

A map shows a few runs at a time. The journals of all runs let us test culture directly. When a deme writes its next prompt, SCiEL flips a weighted coin to decide whether to include a finding from another deme, and it records the odds. Every run is therefore a randomised experiment. Across 31 runs and 1,022 such decisions:

<div class="l-page">
  <iframe src="{{ 'assets/html/2027-04-30-sciel-cultural-rsi/culture.html' | relative_url }}" frameborder="0" scrolling="auto" height="330px" width="100%"></iframe>
</div>

The interval is wide: at 95% confidence, the gain lies between 1.7 and 13.7 points. Inside a run, what the system keeps makes its next improvement more likely.

**From one run to the next, gains are inherited.** A run exports what it learned, and the next run starts from it. Is that recursion, or only a growing collection of findings? The two differ in one thing. A collection is worth the same in whatever order it was gathered. Under recursion, a run that itself inherited hands on more than a run that started cold. To tell them apart, we ran chains of runs over five problems. Each run in a chain is an heir: it starts from what the run before it exported. Each heir worked on a problem its chain had never seen, no solution was passed on, and a cold run, which inherits nothing, started next to it.

<div class="l-page">
  <iframe src="{{ 'assets/html/2027-04-30-sciel-cultural-rsi/lineage.html' | relative_url }}" frameborder="0" scrolling="auto" height="970px" width="100%"></iframe>
</div>

All three tests come out on the side of recursion. An heir ends ahead of the cold run. What it hands on gives the next run a better start than what a cold run hands on, and about two thirds of a run's own gain reappears at the start of its successor, on a different problem. And a chain of runs starts ahead of the same number of runs made independently. The lead appears with the first inheritance and then keeps its size over eight generations: with a small model on five problems, a chain is close to the model's limit by its third run. How far the effect builds where there is more room is the first question in [Open questions](#open-questions).

## Near the best program most edits stop helping, and that is where the budget goes

**Across all edits, 30% to 80% beat their parent; starting from a program close to the run's best, the share drops in five of the six runs, to as low as 7%.** Shared lessons and unlikely ideas matter most here. In the example run of Figure 1, 82 of 99 attempts did not beat the best so far.

<div class="l-page">
  <iframe src="{{ 'assets/html/2027-04-30-sciel-cultural-rsi/edits.html' | relative_url }}" frameborder="0" scrolling="auto" height="400px" width="100%"></iframe>
</div>

**A run that inherits starts near the top.** A cold run spends its first steps on what earlier runs already found. In the experiment of the previous section, a run that inherited and took 6 steps reached the level that cold runs on the same problem needed 11 to 43 steps to reach, so its budget went to the last digits. The lead then narrows for the reason this section gives: near the top, both runs find that most edits stop helping.

<div class="l-page">
  <iframe src="{{ 'assets/html/2027-04-30-sciel-cultural-rsi/headstart.html' | relative_url }}" frameborder="0" scrolling="auto" height="400px" width="100%"></iframe>
</div>

## Limits and future work

- **Culture into weights.** Today SCiEL keeps what it learns outside the model, in prompts, tools and policies. Next, we want to put it into the model itself. Every run already records what this needs: each attempt and its outcome, the findings that passed their tests, and the methods that worked. We collect these records to fine-tune small models cheaply. To do this, we pair SCiEL with DeltaServe (<d-cite key="chen2026deltaserve"></d-cite>), which trains and serves LoRA adapters in the same inference engine while a run is going.
- **More backends.** Most runs use a relatively small open model, Qwen3.8-27B served locally, and only occasionally a frontier model through a subscription. We plan to widen the set of backends and compare them under one protocol.
- **Beyond exact checkers.** Today SCiEL works on problems where a program can be scored exactly and cheaply, such as packings, bounds and codes. Next, we want it to work on real data, where a score is noisy or expensive to compute; we are building the first such tasks now.

## Related work

**Self-improving systems** differ mainly in what they change and how they decide to keep a change.

| System | What improves | How a change is kept |
|---|---|---|
| **MASS** (<d-cite key="lee2026mass"></d-cite>) | model weights | a training round |
| **AIDE²** (<d-cite key="srikanth2026aide2"></d-cite>) | its own pipeline | greedy |
| **DGM · SICA · HGM** (<d-cite key="zhang2025dgm"></d-cite>; <d-cite key="robeyns2025sica"></d-cite>; <d-cite key="wang2025hgm"></d-cite>) | its own code | benchmark score |
| **Hyperagents** (<d-cite key="zhang2026hyperagents"></d-cite>) | the improver | a fixed number of rounds |
| **MetaRSI** (<d-cite key="tan2026metarsi"></d-cite>) | the improver of the improver | meta-level search |
| **Self-improving coding agent** (<d-cite key="liang2026values"></d-cite>) | its own code, guided by a written set of values | the agent's own judgment over iterations |
| **Red Queen Gödel Machine** (<d-cite key="iacob2026rqgm"></d-cite>) | the agents and the evaluators that judge them | co-evolving evaluators |
| **Dream-RSI** (<d-cite key="zheng2026dreamrsi"></d-cite>) | the exploration policy; the agent stays fixed | replay over the recorded discovery tree |
| **TTT-Discover · ThetaEvolve** (<d-cite key="yuksekgonul2026ttt"></d-cite>; <d-cite key="wang2025thetaevolve"></d-cite>) | model weights during the run | reinforcement-learning reward |
| **SCiEL** | its culture | a randomised test where it is used |

**Evolving programs with language models** (<d-cite key="romera2024funsearch"></d-cite>; <d-cite key="novikov2025alphaevolve"></d-cite>; <d-cite key="sharma2025openevolve"></d-cite>; <d-cite key="lange2025shinka"></d-cite>) keep a population of programs and select them by score. SCiEL keeps the population too, and it also keeps what the population learned about how to improve; with the same model and budget it reaches higher scores and needs about half as many evaluations (see [Recent results](#recent-results)).

**Learning with data that responds to the learner.** Strategic classification (<d-cite key="hardt2016strategic"></d-cite>) and performative prediction (<d-cite key="perdomo2020performative"></d-cite>) study a rule deployed on a population that adapts to it; evolutionary prediction games (<d-cite key="saig2025evolutionary"></d-cite>) show that retraining on the current mix of groups drives all but one out, and leave dependencies between groups as an open question. In SCiEL, groups of programs interact and improve, and because SCiEL records the probability of every choice, we can measure the quantities these models only assume, as in the test of the culture section above.

**Learning from experience and cumulative culture.** Agents should learn from the experience they gather themselves, with rewards that come from the world (<d-cite key="silver2025era"></d-cite>); here the reward is an exact checker. Cumulative culture depends on people copying others and then testing what they copied (<d-cite key="boyd1985culture"></d-cite>; <d-cite key="henrich2016secret"></d-cite>); SCiEL makes this test explicit and controls its error rate.

## Open questions

1. **How far does an inherited gain build?** Between runs a gain is handed on, and a chain of runs starts ahead of the same runs made independently. With a small model on five problems the lead stops growing after the first inheritance: by its third run a chain is close to the model's limit. Problems with more room will show whether it keeps growing.
2. **When do another group's findings beat a group's own?** In models of one rule shared by many groups, that decides whether transmission keeps the groups together or speeds the takeover by one. The logged offers of findings measure it in real runs.
3. **How well does the system know itself?** The log-loss of its own forecasts bounds how far it has fitted the checker rather than the problem.

## Data

To preserve anonymity during review, the links to the following sources are withheld and will be added to the camera-ready version.

| Source | What it holds |
|---|---|
| Code repository | The code: engine, world model, step policy, research cells, culture across runs. |
| Results page | 2,011 runs on 236 task families, the best value each reached and its literature reference (data of 10 November 2026). |
| Empira arena | The runs behind Figures 1, 2, 5, 8 and 9, with every attempt. |
| Merged pull request for C<sub>1d</sub> | The C<sub>1d</sub> bound as merged, with the verification method; the certificate is archived in a public repository (files on request). |
| Aggregate data | The aggregates drawn on this post, including the randomised culture test. The same data is bundled with the figures above. |
