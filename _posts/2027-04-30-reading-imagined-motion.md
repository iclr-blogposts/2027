---
layout: distill
title: What do world action models read from imagined futures?
description: An imagined future shows both a scene and a way for the robot to move. We separate a color cue, a pictured route, and its timing to see what the controller uses. Pictured motion can steer an action without helping the task.
date: 2027-04-30
future: true
htmlwidgets: true
authors:
  - name: Anonymous
bibliography: 2027-04-30-reading-imagined-motion.bib
toc:
  - name: What is in an imagined future?
  - name: When the cues disagree
  - name: Can training change which cue matters?
  - name: Same destination, different movement
  - name: Move the maneuver later
  - name: Does following the future help?
  - name: What should a useful future preserve?
_styles: |
  .wam-figure-frame{display:block;width:100%;border:0;background:#fff;}
  .wam-figure{container-type:inline-size;margin:1.8rem 0 2.2rem;}
  .wam-frame-pipeline{height:490px;}
  .wam-frame-cues{height:920px;}
  .wam-frame-baseline{height:540px;}
  .wam-frame-routes{height:900px;}
  .wam-frame-timing{height:1000px;}
  .wam-frame-outcomes{height:756px;}
  .wam-frame-sources{height:820px;}
  @media(max-width:570px){
    .wam-frame-pipeline{height:780px;}
    .wam-frame-cues{height:1360px;}
    .wam-frame-baseline{height:650px;}
    .wam-frame-routes{height:1300px;}
    .wam-frame-timing{height:1320px;}
    .wam-frame-outcomes{height:1120px;}
    .wam-frame-sources{height:1120px;}
  }
  @container(max-width:900px){
    .wam-frame-pipeline{height:560px;}
    .wam-frame-cues{height:925px;}
    .wam-frame-baseline{height:560px;}
    .wam-frame-routes{height:870px;}
    .wam-frame-timing{height:1020px;}
    .wam-frame-outcomes{height:810px;}
    .wam-frame-sources{height:880px;}
  }
  @container(max-width:650px){
    .wam-frame-pipeline{height:730px;}
    .wam-frame-cues{height:990px;}
    .wam-frame-baseline{height:560px;}
    .wam-frame-routes{height:920px;}
    .wam-frame-timing{height:1060px;}
    .wam-frame-outcomes{height:1020px;}
    .wam-frame-sources{height:995px;}
  }
  @container(max-width:520px){
    .wam-frame-pipeline{height:780px;}
    .wam-frame-cues{height:1360px;}
    .wam-frame-baseline{height:650px;}
    .wam-frame-routes{height:1300px;}
    .wam-frame-timing{height:1320px;}
    .wam-frame-outcomes{height:1120px;}
    .wam-frame-sources{height:1120px;}
  }
  @container(max-width:319px){
    .wam-frame-pipeline{height:960px;}
    .wam-frame-cues{height:1540px;}
    .wam-frame-baseline{height:830px;}
    .wam-frame-routes{height:1480px;}
    .wam-frame-timing{height:1500px;}
    .wam-frame-outcomes{height:1300px;}
    .wam-frame-sources{height:1300px;}
  }
---

## What is in an imagined future?

A video of a robot picking up a cup shows more than the cup's future position. It also shows a way to move the hand. Both could help a controller, but they answer different questions: *what will happen to the world?* and *how could the robot move?*

World action models (WAMs) bring these questions into the same system. In the future-conditioned models studied here, a video model produces features of a visual prediction, and an action expert uses those features to generate robot commands. The robot executes a short sequence, observes the scene again, and replans. The action expert reads internal features, not a movie rendered for a human viewer.

<div class="l-page wam-figure">
<iframe class="wam-figure-frame wam-frame-pipeline" src="{{ '/assets/html/2027-04-30-reading-imagined-motion/pipeline.html' | relative_url }}" title="How a world action model uses a future" width="100%" height="490" loading="lazy"></iframe>
</div>

A controller could benefit from the pictured hand movement without using a change in the surrounding world to choose a goal. Conversely, a future event could identify the correct goal without showing a route to it. We use **motion guidance** and **world-state information** for these two roles. They can coexist in the same video, and need not be separate inside the model.

Fast-WAM separates video training from future generation at deployment; its main mode can act from the current observation. Faster-WAM reports robustness gains from retaining future conditioning. <d-cite key="yuan2026fast"></d-cite> <d-cite key="zhao2026faster"></d-cite> Other interventions already show that future features can redirect object choice or that changing access to future keys and values changes behavior. <d-cite key="grant2026imagination"></d-cite> <d-cite key="zhang2026rift"></d-cite> These results motivate a closer look at the information driving the response.

We approach that question in two parts. First, we put a future color cue in conflict with a pictured route. Then, keeping the destination fixed, we change the shape and timing of the pictured movement. Throughout, we distinguish the robot's immediate response from its eventual task success. The goal is to distinguish a change in target selection from a response to the details of the pictured movement, and to check whether that response helps.

## When the cues disagree

Three colored pads sit on a table. A red indicator tells the robot to approach the red pad. Now give it a future in which the indicator turns green while the hand moves toward blue. Which signal guides the real wrist?

The current scene stays unchanged. Only the supplied future changes. Red is the **present target P**, green is the **future-color target Q**, and blue is the **pictured-route target R**. These letters name roles; colors and pad positions vary across layouts. The indicator changes color, not the pads.

<div class="l-page wam-figure">
<iframe class="wam-figure-frame wam-frame-cues" src="{{ '/assets/html/2027-04-30-reading-imagined-motion/cues.html' | relative_url }}" title="Color and route conflict explorer" width="100%" height="920" loading="lazy"></iframe>
</div>

Changing future color alone kept the heading toward P in all **72 trials**. Changing only the route sent **64 of 72** toward R; changing both sent 62 toward R and none toward Q. Equal-size Gaussian perturbations of the future features sent none toward R. The route edit therefore produced a directed response that this noise control did not. We measure the first ten commands, so these are initial headings, not completed arrivals.

Perhaps the action expert never received the new color. To check, we trained a linear probe to recover it from the future features supplied to the expert. The probe identified the color in **303 of 324 clips** on held-out layouts; a probe restricted to the current frame stayed at chance. The information reached the interface. That does not mean the policy learned to use it: a newly trained probe and an already trained controller can read the same features differently.

There is also a simpler reason for the asymmetry. **The present already tells the robot which pad is correct.** In an ordinary, unedited future, the indicator repeats that answer. The pictured route may still help translate the goal into movement. This test therefore establishes a difference in how the supplied cues affect behavior, but cannot show that future world-state information is generally unimportant. Changing color also makes small changes to the commands; it simply does not change the classified destination here.

<details markdown="1">
<summary>The policy, intervention, and heading measure</summary>

We adapted the Faster-WAM action expert with a rank-16 LoRA. With its own predicted futures, the resulting policy reached the correct pad in 90 of 90 clean episodes across 30 unseen layouts and three indicator colors.

Within each comparison, the current observation, instruction, proprioception, and action noise were fixed. We rendered nine simulator frames at commands 0, 4, …, 32, encoded them with the VAE, and applied video noise at timestep 0.25. A video forward pass produced the future keys and values (K/V) supplied to the action expert. Current-frame K/V stayed unchanged. The Gaussian controls matched the edit norm separately for keys and values at each fused layer. These controls differ from the latent-space noise used in the motion experiments below.

Each condition has 12 layouts, three color assignments, and two paired action draws. A heading requires at least 15 mm of horizontal wrist displacement and a cosine advantage of 0.08 over the next-best pad; otherwise it is ambiguous. The color probe was trained on six layouts and tested on 12 held-out layouts with current color, future color, and route destination varied independently. Its current-frame baseline scored 108 of 324, the chance rate.

These are controlled, simulator-rendered futures. They test the response to supplied content, not whether the video model would generate that content on its own.

</details>

## Can training change which cue matters?

During imitation learning, a hand moving toward the correct pad is a reliable clue to the expert's next actions. If we break that association, will the policy turn to the future indicator instead?

We trained two new action adapters from a common Faster-WAM parent. One received routes aligned with the expert destination. The other received routes reassigned across targets. Both saw the same current observations, target cues, and supervised actions. This comparison uses a separate pair of policies from the first experiment.

Reassignment did reduce sensitivity to a misleading route. Across 48 held-out layouts, headings toward it fell from **248 of 288 to 191 of 288**, a paired reduction of 19.8 percentage points. But neither policy headed toward the future-color target when only its color changed. There was no demonstrated switch from route guidance to the future cue.

To understand this, compare each policy with a correct future and with future access blocked:

<div class="l-page wam-figure">
<iframe class="wam-figure-frame wam-frame-baseline" src="{{ '/assets/html/2027-04-30-reading-imagined-motion/baseline.html' | relative_url }}" title="Future access and progress after two training regimes" width="100%" height="540" loading="lazy"></iframe>
</div>

With a correct future, the two policies made almost identical progress. Without one, the reassigned policy already moved farther toward the goal. It had less to gain from restoring the future. Reduced sensitivity to a misleading future can therefore accompany greater reliance on the present, without establishing more selective use of future information.

That brings the semantic question into focus. We need a task where a fact in the future actually resolves something the present leaves unknown. A pilot with the current indicator hidden tried to create this need. Further training increased early responses toward a changed future color, but the policy reached the correct pad in only **one of 36 trials** even when given the correct future cue. We had changed its sensitivity without obtaining a competent policy. That failure leaves the question open; it does not answer it negatively.

<details markdown="1">
<summary>Training comparison, calibration, and the failed pilot</summary>

The video backbone and training budget were matched. On low-video-noise training samples, routes were aligned or reassigned while the expert actions remained fixed. The full-strength reassigned adapter failed our minimum criterion for responding to correct futures. We therefore interpolated both adapters' LoRA factors halfway toward their common initialization before the held-out comparison. The resulting policies passed the criterion on all 12 calibration layouts and solved 88 of 90 and 86 of 90 clean episodes, respectively. A correct future had to increase progress toward the target by at least 5 mm relative to blocked future access on at least eight of the 12 layouts.

The route-heading reduction has a 95% layout-bootstrap interval from 14.2 to 25.7 percentage points. This measures susceptibility to the visual route edit; that edit also changes features around the moving hand, so it does not isolate a purely motor signal.

The progress chart uses 12 development layouts, separate from the held-out route comparison. Correct-future progress was 64.6 mm for aligned training and 63.6 mm for reassigned training. Blocking the future reduced these to 35.4 mm and 53.3 mm. The paired difference with access blocked was 17.9 mm, with a 95% interval from 16.2 to 19.4 mm. These are ten-command progress measurements, not success rates.

In the hidden-indicator pilot, further training increased headings toward a swapped future color from 3 of 36 to 16 of 36; matched noise produced 5 of 36. Correct hidden-cue arrivals remained at 1 of 36, while visible-cue arrivals fell from 36 of 36 to 24 of 36. The policy thus failed the competence check needed for the intended conflict test.

</details>

## Same destination, different movement

The route effect gives us a second question. Does a pictured hand merely identify the target, or does the controller use how it moves? To tell these apart, we need two paths to the same destination.

For this branch we used the released **Fast-WAM Optional IDM checkpoint**, which supports predicting a visual future and conditioning actions on it. We kept it frozen and tested two LIBERO tasks: pushing a plate toward a stove and placing a bowl on a cabinet. <d-cite key="liu2023libero"></d-cite> This is a different checkpoint from the adapted Faster-WAM color policy. The experiments address complementary questions; they are not a comparison between architectures.

From the same reached state, we rendered two approaches that bent in opposite directions. The target object, final hand pose, duration, and gripper opening were matched. We excluded starts with observed contact and checked that the object stayed put. Each video then supplied future features to the policy. The commands used to render it were never passed to the action expert.

<div class="l-page wam-figure">
<iframe class="wam-figure-frame wam-frame-routes" src="{{ '/assets/html/2027-04-30-reading-imagined-motion/routes.html' | relative_url }}" title="Depicted and executed wrist paths" width="100%" height="900" loading="lazy"></iframe>
</div>

The real wrist changed direction with the pictured path. After subtracting the response to matched noise, the directed trajectory effect was **28.6 mm on plate and 36.5 mm on bowl**, positive at every retained start. In other words, the execution difference aligned with the difference between the supplied paths.

The shared goal and endpoint cannot explain the whole response. The policy uses information about movement along the way. This narrows the explanation without identifying a unique mechanism: intermediate waypoints, apparent velocity, path shape, and visual changes such as occlusion are still possible contributors.

<details markdown="1">
<summary>What the trajectory effect measures</summary>

We compare wrist positions over the first ten commands in three dimensions. The difference between executions is projected onto the difference between supplied paths, with normalization that expresses the signed response in millimeters. We then subtract the corresponding response to Gaussian latent perturbations matched in norm per channel and slot. The result measures an aligned trajectory difference; it is neither the final displacement nor a percentage of commands copied.

Endpoint checks retained 29 of 30 plate starts and 31 of 40 bowl starts. Their 95% start-bootstrap intervals are 26.7–30.5 mm and 36.0–37.0 mm. Each start contributes an average over two paired draws; individual commands and draws are not treated as independent samples.

Subtracting a fixed piecewise-linear profile through commands 0, 8, and 10 left residual directed responses of 5.7 mm on plate and 6.3 mm on bowl. This rules out that particular waypoint approximation, not waypoint-based control in general. Contact checks used recorded command boundaries and could miss transient contact between samples.

</details>

## Move the maneuver later

If the controller uses a pictured movement, does it matter when that movement appears? We made an **Early** future in which the hand moves sideways during commands 1–16 and then holds. In **Late**, it holds first and makes a matched excursion during commands 17–32. Both return to the same pose without touching the object.

Only ten commands are executed before the next observation. The late maneuver therefore lies beyond that immediate execution window.

<div class="l-page wam-figure">
<iframe class="wam-figure-frame wam-frame-timing" src="{{ '/assets/html/2027-04-30-reading-imagined-motion/timing.html' | relative_url }}" title="Early and late maneuver explorer" width="100%" height="1000" loading="lazy"></iframe>
</div>

Moving the maneuver earlier increased the signed, noise-adjusted response by **36.4 mm on plate and 38.1 mm on bowl**. The difference was positive at all 36 retained starts. A similar movement had a much stronger effect when placed near the start of the supplied future.

There is a complication in making this comparison. The video encoder compresses nine frames into a current anchor and two future slots. Because the encoder is causal, an earlier movement can leave information in a later slot. We encoded Early, Late, and a stationary sequence separately, then kept only the relevant maneuver slot: the first for Early, the second for Late. The other slot came from the stationary sequence.

This controls where the maneuver enters the video representation. It does not separate physical time from slot position: both change together. The result shows stronger influence in the earlier position we tested. It does not establish how far ahead the robot plans.

<details markdown="1">
<summary>Timing controls and interpretation</summary>

We tested both maneuver directions, matched physical paths and speeds, and used a norm-matched noise control for each edit. Qualification retained 16 of 20 plate starts and 20 of 20 bowl starts. The 95% intervals for Early minus Late are 35.4–37.4 mm on plate and 37.5–38.6 mm on bowl.

All three sequences share the current anchor. The stationary condition uses two stationary slots; Early uses the early-maneuver slot followed by a stationary slot; Late uses a stationary slot followed by the late-maneuver slot. Late and the stationary condition share the early prefix. This construction isolates input slots; downstream features can still mix their information.

A descriptive check found mean cosine alignment of 0.994 and 0.988 between the differences in pictured and executed trajectories. These values describe the response contrast. Shared errors can cancel in that contrast, so they do not imply nearly perfect tracking of each individual path.

</details>

## Does following the future help?

The early maneuver moves the wrist more strongly. Does that make it a better future for the task?

We let both executions continue. After the first ten commands, every branch resumed the model's own prediction and replanning until success or a 300-command limit. A failed trial contributed the full limit to the execution cost.

<div class="l-page wam-figure">
<iframe class="wam-figure-frame wam-frame-outcomes" src="{{ '/assets/html/2027-04-30-reading-imagined-motion/outcomes.html' | relative_url }}" title="Early and late task outcomes" width="100%" height="756" loading="lazy"></iframe>
</div>

On plate, Early added **25 commands** on average and reduced success from **58 of 64 to 46 of 64 trials**. On bowl, both timings succeeded in 78 of 80 trials, with an estimated cost difference of zero. The immediate motion effect was strong in both tasks; its consequences differed.

The episode view shows a recorded pair in which Late succeeds and Early times out. It is one of 14 such pairs; two other pairs went the opposite way. The example makes the divergence visible, while the aggregate comparison includes all starts. These results do not establish that stronger following itself caused the failures. Other effects of the changed conditioning could contribute.

### Changing the future's source

Utility-WAM also reports that future conditioning can hurt performance on some tasks. <d-cite key="zhang2026utility"></d-cite> We asked how much different future sources change the outcome from the same decision point.

**Native** uses the model's own prediction. **Wrong** predicts under an instruction about another object, while the action expert keeps the original instruction. **Scripted** supplies a rendered interaction with the intended object. **First-frame** uses the checkpoint's current-frame-only mode. As before, only the first query changes; all branches then resume native replanning.

<div class="l-page wam-figure">
<iframe class="wam-figure-frame wam-frame-sources" src="{{ '/assets/html/2027-04-30-reading-imagined-motion/sources.html' | relative_url }}" title="Future sources, task outcomes and recorded examples" width="100%" height="820" loading="lazy"></iframe>
</div>

Across 25 qualified starts per task, Wrong added **85.3 commands** relative to Native. Scripted saved an estimated **12.0 commands**, but the 95% interval ranged from a 1.2-command loss to a 25.9-command saving. Native and Scripted both completed 47 of 50 trials, compared with 25 for Wrong and 44 for First-frame.

Here, replacing the future could do considerable harm, while the benefit of the scripted alternative was less certain. This is not a general limit on how useful a better prediction could be. Native already solved every bowl start within 100 commands, leaving little room to improve. Wrong and Scripted also differ in construction, and the scripted interaction is not guaranteed to be optimal.

<details markdown="1">
<summary>Task outcomes, uncertainty, and source matching</summary>

For Early minus Late on plate, the 95% interval for extra cost is 7.1–44.0 commands; the success difference ranges from −31.3 to −6.3 percentage points. On bowl, the intervals span −6.3 to +4.8 commands and −3.8 to +3.8 percentage points. The near-zero estimates do not establish equivalence.

Exploratory comparisons with Native also show costs from conditioning changes: both bowl edits added 11.8 commands, and stationary and noise edits raised plate cost. This is another reason not to attribute task failures solely to following the pictured maneuver.

The source comparison used the first 25 fully qualified starts per task in a fixed candidate order. Plate branches share a 20-command prefix; bowl branches share a ten-command incorrect prefix after which the intended task remains feasible. Native, Wrong, and Scripted have matched video-conditioned inference budgets. First-frame skips video denoising, so it is a practical inference-mode comparison rather than a matched-compute control.

Wrong's extra cost has a 95% interval from 59.9 to 110.2 commands. Pairing its added cost against the Scripted saving within starts gives a difference of 73.2 commands, with a 95% interval from 41.2 to 104.2. Bootstrap resampling preserves each start's four outcomes and gives equal weight to the two tasks.

</details>

## What should a useful future preserve?

The future color was recoverable from the features, yet did not determine the chosen heading. Pictured motion did change the wrist's direction, even when the destination stayed fixed. That influence, in turn, had different consequences for plate and bowl. **Information can be present without guiding behavior, and it can guide behavior without helping the task.**

The two branches have reached different points. We have evidence that these policies can use spatial and temporal structure in pictured motion. We have not established how a competent policy uses a necessary world-state fact available only in the future. Our color task made that fact redundant, and the hidden-indicator pilot did not solve the task reliably enough to answer the question.

This distinction matters when designing a smaller predictive interface. Preserving the information that reproduces a controller's response would not, by itself, show that we preserved what makes prediction useful. A route summary might retain an influential signal while missing a future event that another task requires. A learned color probe could recover a scene fact that the controller has no reason to consult. The representation has to be evaluated through the task it is meant to support.

For now, that is an evaluation principle rather than a validated replacement for video. Our evidence comes from a diagnostic color task and two manipulation tasks, using supplied futures and different checkpoints across the two branches. It does not establish a universal preference for motion, or determine whether path shape, waypoints, or slot position explain the response. Learning to predict a useful future and learning to act on a supplied one also remain separate problems.

The useful next question is more specific than whether a WAM needs to imagine: **what does its controller need from that imagination, in this task?** Answering it requires checking what the features contain, what the policy uses, and what improves the eventual outcome. A convincing video alone answers none of those questions.
