---
layout: distill
title: Why Do Game-Playing Agents Get Stuck?
description: Frontier models can solve challenging videogame puzzles, yet escape rooms can leave them making little measurable progress for hundreds of decisions. Through a successful escape and several stalled episodes, we examine what happens between retaining a clue, reconsidering an interpretation, and finding a productive next action.
date: 2027-04-30
future: true
htmlwidgets: true
authors:
  - name: Anonymous
bibliography: 2027-04-30-lakebench-stalls.bib
toc:
  - name: From solving puzzles to escaping rooms
  - name: An agent finds its way out
  - name: Keeping the clue does not finish the puzzle
  - name: Reconsideration without resolution
  - name: Explaining a stall
  - name: Experimental details and limitations
  - name: What we learned
---

> **At a glance.** GPT-6 Astra reached the verified ending of _The Lake_ in one 214-decision episode. In _Arles_, retaining selected clue images and prompting a failed-match audit did not produce a comparable escape. A recorded flower-puzzle stall shows why: the model kept testing a pattern while a required flower was absent from the scene.

## From solving puzzles to escaping rooms

In _The end of videogame evidence_, Paradigm 3 reports a striking result: GPT-6.1 Sol and GPT-6 Astra together solved 86% of 252 sampled, harness-compatible puzzles from _Order of the Sinking Star_. Each attempt used a simple screenshot-and-action harness and received a budget of one million weighted tokens. The authors discuss broad game-solving competence, alongside remaining difficulties with visual interpretation and discovering mechanics. <d-cite key="zanichelli2026sinkingstar"></d-cite>

This made us curious about escape rooms.

An escape room gives the player a clear final goal, but leaves many intermediate goals unstated. An object may become useful only after something changes elsewhere. A clue may explain a puzzle in another scene. When an attempted solution does nothing, the game rarely explains whether the player misunderstood the clue, missed a prerequisite, or failed to interact with the intended object.

These demands overlap with those of other puzzle games. What interested us was how an agent would manage them throughout an episode: finding evidence, connecting it to a task, trying an interpretation, and deciding what to do when it failed.


We explored this through **LakeBench**, a screenshot-based setup for agents playing five games from [Rusty Lake's _Cube Escape_ series](https://www.rustylake.com/room-escape-games/cube-escape-collection.html): _The Lake_, _Arles_, _The Mill_, _Theatre_, and _Seasons_. The agent sees cropped screenshots and the history or notes supplied by its harness. It can click, drag, press permitted keys, and wait. It receives no walkthrough, DOM access, or hidden game state. The games predate the models, so these episodes do not control for prior exposure as the Paradigm 3 study does.

Our central question was: **when an agent stops advancing, what would help it find a productive next action?**

## An agent finds its way out

The clearest success came from _The Lake_.

Using a retained-conversation harness inspired by Paradigm 3, GPT-6 Astra at low effort completed the game in 214 decisions. The game's ending screen was detected at decision 212, and the episode reached all 15 supported milestones. An Astra baseline with a short recent-action history and model-written note reached seven milestones within 1,000 decisions.

| The Lake episode       | Supported milestones | Decisions | Verified ending |
| ---------------------- | -------------------: | --------: | --------------- |
| Short-history baseline |                 7/15 |     1,000 | No              |
| Retained conversation  |                15/15 |       214 | Yes             |

_Each row represents one episode. The ending was checked against the recorded game screen, rather than accepted from the agent's completion claim._

<video controls preload="metadata" width="100%">
  <source src="{{ 'assets/img/2027-04-30-lakebench-stalls/the-lake-ending-replay.mp4' | relative_url }}" type="video/mp4">
  Your browser does not support the video element.
</video>
<div class="caption">Video 1. The final 16 decisions of the retained-conversation episode, reconstructed from recorded screenshots with shortened pauses. The game's end card appears near the end; the overlay shows the agent's actions and decision numbers.</div>

An agent can sustain a sequence of successful interactions and reach the actual ending through this interface. Retaining context is an attractive direction, given the different observed outcomes. These episodes do not isolate a memory effect: the retained conversation changes what the model can revisit and the computation available at later decisions, and the runs followed different trajectories.

The same retained setup reached five of fourteen supported milestones in _Arles_ and three of seven in _Seasons_, both at 500 decisions. Their short-history comparisons reached two milestones each. These fractions measure progress within each game; the milestones differ in scope and cannot rank the games by difficulty.

## Keeping the clue does not finish the puzzle

Suppose an agent returns to a puzzle several times without solving it. A natural response is to preserve the clue it needs. A clue encountered much earlier may no longer be visible in the current scene. If the harness compresses or removes earlier observations, the agent may retain only an incomplete textual description.

We tried an _Arles_ variant that kept selected clue images available in the live model context. We verified that the images were present. Nevertheless, the episode remained at three of fourteen supported milestones from decision 320 through decision 1,000. The agent tried more than one visual mapping, but those attempts yielded no additional detected milestone. This shows that preserving those selected images was insufficient in this episode; it does not rule out memory as a cause of other stalls.

A later _Arles_ episode makes one missing step visible. The agent's failed-match audit encouraged it to reconsider a flower-size pattern. At decision 181, the right-hand vase was empty while it was changing the sizes of the seven flowers in the left-hand vase.

{% include figure.liquid path="assets/img/2027-04-30-lakebench-stalls/arles-audit-empty-vase.png" class="img-fluid" %}

<div class="caption">Figure 1. Recorded audit-run frame before decision 181. The agent varied the seven blooms on the left; the vase on the right had no planted flower.</div>

We then replayed the same saved reference prefix in two fresh game contexts, changing only whether a separately acquired flower was planted in the right-hand vase. The later flower-size clicks were identical. With the vase empty, they produced no key. With the flower planted, the key appeared and was collected.

<div class="row mt-3">
  <div class="col-sm mt-3 mt-md-0">
    {% include figure.liquid path="assets/img/2027-04-30-lakebench-stalls/arles-reference-empty-vase.png" class="img-fluid" %}
  </div>
  <div class="col-sm mt-3 mt-md-0">
    {% include figure.liquid path="assets/img/2027-04-30-lakebench-stalls/arles-reference-planted-flower-key.png" class="img-fluid" %}
  </div>
</div>
<div class="caption">Figure 2. Walkthrough-assisted, zero-model-call game replay after identical flower-size inputs. Left: no planted flower and no key. Right: planted flower and “small key” in inventory. This tests a game prerequisite; it is not an agent result.</div>

The paired replay establishes that, at this state, reading the size pattern correctly was insufficient without the separate flower. It does not establish whether the agent recognized the empty vase or knew that the missing flower came from another puzzle. The live episode still leaves those explanations open.

## Reconsideration without resolution

We added a generic failed-match audit to a later _Arles_ harness. After an apparently complete arrangement gave no payoff, it asked the agent to distinguish visible from inferred state, vary or inspect one uncertain part, and name an observation that could separate a wrong interpretation from a missing prerequisite.

The agent revised an all-small flower plan and marked a liquid match as inferred. Yet at the predeclared 500-decision screen, the audit run reached four of fourteen supported milestones. Its preceding variant reached five of fourteen under the corrected outcome specification. The runs reached different later milestones, and the audited episode gained a fifth milestone only in an exploratory extension to 650 decisions.

| Arles variant                     | Supported milestones at 500 decisions | Ending |
| --------------------------------- | ------------------------------------: | ------ |
| Preceding visual-feedback variant |                                  5/14 | No     |
| Failed-match audit                |                                  4/14 | No     |

_One unmatched episode per variant. The same corrected outcome specification was applied to the saved 500-decision records. The audit run's later 5/14 at 650 decisions is outside this comparison._

These episodes cannot establish that reflection is ineffective or caused a regression. They show a narrower gap: the additional instruction changed the agent's stated uncertainty and some subsequent behavior, yet it did not increase the 500-decision milestone count. In the flower puzzle, changing the seven existing blooms could not supply the missing flower.

A useful reconsideration must eventually affect what the agent does. If several interpretations remain plausible, which action would separate them? What result would support one interpretation? What observation would make the agent abandon it? The question for trajectory analysis is concrete: **did the revised interpretation lead to a test whose outcome the agent could use?**

## Explaining a stall

The two attempted fixes point toward a common measurement problem. Understanding an intervention requires following what actually happened: which image or instruction appeared in the request, how the agent interpreted it, which action followed, and what changed on screen. A final milestone count and the agent's explanation each omit parts of that chain.

Our evaluation experience reinforces this point. In a separate historical checkpoint pilot, 30 collected episodes produced 11 terminal `done` claims. None of those claims passed the frozen local-success detector, although one different episode did reach its local objective. Conversely, an apparent ending detection in a _Theatre_ episode matched a settings menu. Both player claims and evaluator detections need checking against recorded frames.

We therefore keep **verified endings**, **supported milestones**, and **process observations** separate. Milestones are detected from specified visual evidence; unsupported criteria are excluded from the denominator. A process judge examines short windows of screenshots and actions, rating six interaction skills from 0 to 4 when a window contains enough evidence. Favorable local interactions can coexist with a blocked puzzle, and the process ratings remain provisional.

A more discriminating investigation would return to a reproducible stall and vary the assistance. Would an accurate transcription of the clue help? Would replaying an earlier observation change the next action? Would identifying the clue's intended puzzle enable progress? Would a strategy hint suffice? These comparisons would narrow explanations, although each changes more than one aspect of what the model sees or knows.

## Experimental details and limitations

These are exploratory episodes, not estimates of success rates. The primary comparisons have one episode per condition; later _Arles_ variants are unmatched and unreplicated. Reported plateaus concern supported milestones and may miss other changes in game state. The paired flower replay uses walkthrough actions to isolate a game prerequisite; it does not test whether an unassisted agent would discover that prerequisite.

Our retained-conversation harness was inspired by Paradigm 3; these runs do not reproduce its experimental setting. LakeBench's Astra runs used low effort and different budgets. Decision counts do not imply matched token use or cost. The broader five-game record includes suspected restore desynchronization in _The Mill_ and a corrected false ending in _Theatre_. Neither supports a clean capability comparison. The historical checkpoint pilot used different models and local tasks, including a game outside the core five; it informs the verification discussion rather than explaining Astra's _Arles_ failures.

## What we learned

The successful _Lake_ episode shows that a screenshot-and-action agent can carry a long escape-room attempt to a verified ending. The stalled _Arles_ episodes show why a visible clue and a request to reconsider do not, by themselves, identify a productive next action. In one flower puzzle, a separately acquired object was a necessary prerequisite that the pattern trials could not replace.

For future agent evaluations, tie each proposed aid to the decision it is meant to improve. Record the supplied evidence, the selected test, and its visible effect. Repeat comparisons from matched states and across episodes before claiming a reliable harness gain.
