---
layout: distill
title: What do world action models read from imagined futures?
description: If a robot sees its hand reach for a different object in its predicted future, where will its real hand go? We changed the color, route and timing in the future to see what the robot followed and whether it helped with the task.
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

A video of a robot picking up a cup shows both how the robot moves and how its actions change the world around it. A robot that predicts such a video could use either kind of information to choose its next action. Which does it actually use, and which helps it choose an action that gets it closer to its goal?

The world action models (WAMs) we study predict what the robot might see next. As the video model makes that prediction, it builds an internal representation of the future. Another part of the model, called the action expert, uses that representation to choose the robot’s next few commands. The robot executes them, observes the scene again, and repeats the process.

<div class="l-page wam-figure">
<iframe class="wam-figure-frame wam-frame-pipeline" src="{{ '/assets/html/2027-04-30-reading-imagined-motion/pipeline.html' | relative_url }}" title="How a world action model uses a future" width="100%" height="490" loading="lazy"></iframe>
</div>

An imagined future can help the robot in two ways. If the robot already knows which cup to pick up, watching the hand reach for it could show it how to move. A change in the scene could also tell the robot which cup to pick up, even if the hand stays still. A single video can offer both clues, and the model may use them together.

Fast-WAM learned to predict video during training, but it still performed well on standard manipulation tasks when it skipped that step at test time. <d-cite key="yuan2026fast"></d-cite> Faster-WAM found that keeping some information about the future helped when test conditions changed. It runs the video model just once, using the current image and noise in place of future frames. The controller then uses the features from that pass to choose its actions. <d-cite key="zhao2026faster"></d-cite> Earlier experiments showed that swapping those features can make a robot reach for a different object, and that blocking access to them can change how it moves. <d-cite key="grant2026imagination"></d-cite> <d-cite key="zhang2026rift"></d-cite> We wanted to know which details of the imagined future were guiding the robot.

Fast-WAM asked whether a world action model needs to imagine the future at test time. We ask the follow-up question: when the model does condition on a future, which parts of it steer the action? We approach that question in two parts. First, in the color-choice task, we create a conflict in the imagined future between the color of the indicator and the movement of the robot. Then, to study the motor plan, we change the path or timing of the movement shown in the future while keeping the goal fixed. We look at how the robot responds and whether that response helps it complete the task.

## When the cues disagree

On the table are three pads of different colors and a color indicator. The robot’s task is to move toward the pad that matches the indicator. Suppose the indicator is red in the current scene. We change the predicted future so that the indicator is green and the robot’s hand moves toward the blue pad. Which pad will the robot actually move toward?

We keep the current scene fixed and change only what the robot sees in the predicted future. In this example, P is the red pad the indicator points to now, Q is the green pad it points to in the future, and R is the blue pad the hand moves toward. We use the same labels when the colors and positions change across trials.

<div class="l-page wam-figure">
<iframe class="wam-figure-frame wam-frame-cues" src="{{ '/assets/html/2027-04-30-reading-imagined-motion/cues.html' | relative_url }}" title="Color and route conflict explorer" width="100%" height="920" loading="lazy"></iframe>
</div>

What happens if we change just the color of the indicator in the predicted future? In all 72 trials, the robot still starts moving toward P. If we change just the route, it starts moving toward R in 64 of 72 trials. If we change both, it moves toward R in 62 of 72 trials and never toward Q. We also tried adding Gaussian noise of the same size to the future features. That never sent the robot toward R. Here we look only at the first ten commands.

But could we read the indicator color from the predicted future at all? To find out, we trained a linear classifier to predict the color from the features passed to the action expert. On layouts it hadn’t seen during training, the classifier got the color right in 303 of 324 clips. With only the current frame, it did about as well as guessing. So the information was there in the predicted future, but changing the color alone didn’t change which pad the robot moved toward.

Why might the route matter more than the color here? One possible reason is that the robot already knows where to go. It sees the red indicator in the current scene. Seeing red again in the predicted future adds little, but seeing the hand move toward the red pad might still help it get there. When we changed the future color to green, the robot’s commands changed a little, but its hand still moved toward red. What if the robot could only see the indicator in the future?

<details markdown="1">
<summary>The policy, intervention, and heading measure</summary>

We adapted the Faster-WAM action expert with a rank-16 LoRA. With its own predicted futures, the resulting policy reached the correct pad in 90 of 90 clean episodes across 30 unseen layouts and three indicator colors.

Within each comparison, the current observation, instruction, proprioception, and action noise were fixed. We rendered nine simulator frames at commands 0, 4, …, 32, encoded them with the VAE, and applied video noise at timestep 0.25. A video forward pass produced the future keys and values (K/V) supplied to the action expert. Current-frame K/V stayed unchanged. The Gaussian controls matched the edit norm separately for keys and values at each fused layer. These controls differ from the latent-space noise used in the motion experiments below.

Each condition has 12 layouts, three color assignments, and two paired action draws. A heading requires at least 15 mm of horizontal wrist displacement and a cosine advantage of 0.08 over the next-best pad; otherwise it is ambiguous. The color probe was trained on six layouts and tested on 12 held-out layouts with current color, future color, and route destination varied independently. Its current-frame baseline scored 108 of 324, the chance rate.

These are controlled, simulator-rendered futures. They test the response to supplied content, not whether the video model would generate that content on its own.

</details>

## Can training change which cue matters?

In the demonstrations we train on, the hand moves toward the correct pad. The robot can usually tell where to go just by watching the hand. What happens if we change that during training? Will the robot start using the color in the future instead?

We took the same Faster-WAM checkpoint and trained two new action adapters. For the first, the hand in the supplied future moved toward the pad the demonstrator had chosen. For the second, we reassigned routes across pads, so the hand could move toward a different one. Both policies saw the same current scene, the same indicator and the same actions to learn from.

The second policy fell short of our minimum response to a correct future. We moved both adapters halfway back toward their shared starting point, then tested both policies on 48 layouts they hadn’t seen during training. With a misleading route in the future, the first policy started moving toward the wrong pad in **248 of 288 trials**. The second did so in **191 of 288**, a drop of 19.8 percentage points. But when we changed only the indicator color, neither policy started moving toward the pad it showed.

So what changed during training? We tried giving each policy the correct future and then blocking its access to the future. In both cases we measured how far the hand moved toward the correct pad in ten commands.

<div class="l-page wam-figure">
<iframe class="wam-figure-frame wam-frame-baseline" src="{{ '/assets/html/2027-04-30-reading-imagined-motion/baseline.html' | relative_url }}" title="Future access and progress after two training regimes" width="100%" height="540" loading="lazy"></iframe>
</div>

With the correct future, the two policies moved almost exactly as far, about 64 mm. With the future blocked, the first moved 35.4 mm and the second moved 53.3 mm. The second policy could already get farther using the current scene alone. That helps explain why it gained less when we gave the future back.

We also tried hiding the indicator in the current scene. Now the robot had to get the color from the future. After more training, changing the future color steered the hand toward the new pad more often. But even with the correct color in the future, the robot reached the correct pad in only one of 36 trials. We need a policy that can solve this version of the task before we can tell how it uses the color.

<details markdown="1">
<summary>Training comparison, calibration, and the failed pilot</summary>

The video backbone and training budget were matched. On low-video-noise training samples, routes were aligned or reassigned while the expert actions remained fixed. The full-strength reassigned adapter failed our minimum criterion for responding to correct futures. We therefore interpolated both adapters' LoRA factors halfway toward their common initialization before the held-out comparison. The resulting policies passed the criterion on all 12 calibration layouts and solved 88 of 90 and 86 of 90 clean episodes, respectively. A correct future had to increase progress toward the target by at least 5 mm relative to blocked future access on at least eight of the 12 layouts.

The route-heading reduction has a 95% layout-bootstrap interval from 14.2 to 25.7 percentage points. This measures susceptibility to the visual route edit; that edit also changes features around the moving hand, so it does not isolate a purely motor signal.

The progress chart uses 12 development layouts, separate from the held-out route comparison. Correct-future progress was 64.6 mm for aligned training and 63.6 mm for reassigned training. Blocking the future reduced these to 35.4 mm and 53.3 mm. The paired difference with access blocked was 17.9 mm, with a 95% interval from 16.2 to 19.4 mm. These are ten-command progress measurements, not success rates.

In the hidden-indicator pilot, further training increased headings toward a swapped future color from 3 of 36 to 16 of 36; matched noise produced 5 of 36. Correct hidden-cue arrivals remained at 1 of 36, while visible-cue arrivals fell from 36 of 36 to 24 of 36. The policy thus failed the competence check needed for the intended conflict test.

</details>

## Same destination, different movement

Let’s go back to the hand. In the color task, changing its route also changed which pad it was moving toward. So did the robot follow the movement, or did the hand just show it which pad to choose? This time we give it two routes to the same place.

For this experiment we used the released **Fast-WAM Optional IDM checkpoint**. IDM stands for inverse dynamics model. This version can act from the current frame alone or use a predicted visual future. We used the second mode. We kept its weights fixed and tested two LIBERO tasks. In one, the robot pushes a plate toward a stove. In the other, it puts a bowl on top of a cabinet. <d-cite key="liu2023libero"></d-cite> We used a different checkpoint for the color task, so we can’t compare the two models’ abilities from these results.

We started the robot twice from the same state. In one video the hand curved around one way, and in the other it curved the other way. The hand approached the same object and ended in the same pose. We matched the duration and gripper opening, excluded starting states with observed contact and checked that the object stayed in place. The action expert received features from each video. It had to produce its own commands.

<div class="l-page wam-figure">
<iframe class="wam-figure-frame wam-frame-routes" src="{{ '/assets/html/2027-04-30-reading-imagined-motion/routes.html' | relative_url }}" title="Depicted and executed wrist paths" width="100%" height="900" loading="lazy"></iframe>
</div>

The wrist moved in the direction we changed the route. To measure that, we looked at how much the difference between the two executed paths lined up with the difference between the two paths in the videos. After subtracting the response to matched noise, the effect was **28.6 mm for the plate and 36.5 mm for the bowl**. It was positive at every start we kept.

The robot could see the same destination in both videos, yet it moved differently depending on how the hand got there. We still don’t know which detail it picked up. It could be where the hand was partway through the reach, how fast it moved, the shape of the path or even which parts of the scene it covered as it passed.

<details markdown="1">
<summary>What the trajectory effect measures</summary>

We compare wrist positions over the first ten commands in three dimensions. The difference between executions is projected onto the difference between supplied paths, with normalization that expresses the signed response in millimeters. We then subtract the corresponding response to Gaussian latent perturbations matched in norm per channel and slot. The result measures an aligned trajectory difference; it is neither the final displacement nor a percentage of commands copied.

Endpoint checks retained 29 of 30 plate starts and 31 of 40 bowl starts. Their 95% start-bootstrap intervals are 26.7–30.5 mm and 36.0–37.0 mm. Each start contributes an average over two paired draws; individual commands and draws are not treated as independent samples.

Subtracting a fixed piecewise-linear profile through commands 0, 8, and 10 left residual directed responses of 5.7 mm on plate and 6.3 mm on bowl. This rules out that particular waypoint approximation, not waypoint-based control in general. Contact checks used recorded command boundaries and could miss transient contact between samples.

</details>

## Move the maneuver later

Does it matter *when* the hand moves in the future? In the first video, which we call Early, the hand moves sideways and comes back during commands 1–16, then stays still. In the second, Late, it waits and makes the same kind of movement during commands 17–32. Both end in the same pose without touching the object.

The robot executes only ten commands before it looks at the scene again. So in the Late video, the hand is still waiting at the point where the robot would normally replan.

<div class="l-page wam-figure">
<iframe class="wam-figure-frame wam-frame-timing" src="{{ '/assets/html/2027-04-30-reading-imagined-motion/timing.html' | relative_url }}" title="Early and late maneuver explorer" width="100%" height="1000" loading="lazy"></iframe>
</div>

Showing the movement earlier had a bigger effect on the first ten commands. The difference between Early and Late, measured in the direction of the maneuver and adjusted for noise, was **36.4 mm for the plate and 38.1 mm for the bowl**. We saw a stronger response to Early at all 36 starts we kept.

There’s one detail about what we actually gave the model. The encoder takes nine video frames and produces a representation of the current frame and two slots for the future. An early movement can show up in both slots. So we also made a video where the hand stayed still. For Early, we used the first future slot from the early video and the second from the still video. For Late, we used the first from the still video and the second from the late video.

This leaves two possible reasons for the stronger response. The movement happened earlier in the video, and it appeared in the first slot the action expert could read. We changed both at once. We can say which version moved the hand more, but we can’t use this experiment to say how far ahead the robot plans.

<details markdown="1">
<summary>Timing controls and interpretation</summary>

We tested both maneuver directions, matched physical paths and speeds, and used a norm-matched noise control for each edit. Qualification retained 16 of 20 plate starts and 20 of 20 bowl starts. The 95% intervals for Early minus Late are 35.4–37.4 mm on plate and 37.5–38.6 mm on bowl.

All three sequences share the current anchor. The stationary condition uses two stationary slots; Early uses the early-maneuver slot followed by a stationary slot; Late uses a stationary slot followed by the late-maneuver slot. Late and the stationary condition share the early prefix. This construction isolates input slots; downstream features can still mix their information.

A descriptive check found mean cosine alignment of 0.994 and 0.988 between the differences in pictured and executed trajectories. These values describe the response contrast. Shared errors can cancel in that contrast, so they do not imply nearly perfect tracking of each individual path.

</details>

## Does following the future help?

The hand followed the early movement more closely. Did that help the robot push the plate or put the bowl away?

We let the robot finish each attempt. After the first ten commands, it went back to predicting its own future and choosing its next actions. We counted commands until it finished the task or reached the limit of 300. If it didn’t finish, we counted all 300.

<div class="l-page wam-figure">
<iframe class="wam-figure-frame wam-frame-outcomes" src="{{ '/assets/html/2027-04-30-reading-imagined-motion/outcomes.html' | relative_url }}" title="Early and late task outcomes" width="100%" height="756" loading="lazy"></iframe>
</div>

For the plate, Early cost **25 more commands** on average. The robot finished in **46 of 64 trials** with Early and **58 of 64** with Late. For the bowl, it finished in **78 of 80 trials** either way, and the estimated difference in cost was zero. The timing changed the first movement on both tasks, but we only saw a clear difference in how the task ended for the plate.

In the plate example above, both runs start from the same state. With Late, the robot gets the plate to the goal. With Early, it runs out of commands. We saw that outcome in 14 pairs and the reverse in two. Following the sideways movement could have cost the robot time, but the edit could also have changed other parts of its behavior.

### Changing the future's source

Utility-WAM also found that giving a robot a predicted future can hurt on some tasks. <d-cite key="zhang2026utility"></d-cite> We wanted to see how much it mattered where the future came from. We took the same decision point and tried four ways of choosing the next actions.

In the figure, **Native** is the model’s own prediction. For **Wrong**, we asked the video model to predict what would happen with a different object, while the action expert still got the original instruction. For **Scripted**, we rendered the robot interacting with the intended object. For **First-frame**, the model used just the current frame. We changed only the first set of commands. After that, the robot went back to its usual predictions.

<div class="l-page wam-figure">
<iframe class="wam-figure-frame wam-frame-sources" src="{{ '/assets/html/2027-04-30-reading-imagined-motion/sources.html' | relative_url }}" title="Future sources, task outcomes and recorded examples" width="100%" height="820" loading="lazy"></iframe>
</div>

We compared all four on 25 qualified starts per task. The robot finished **47 of 50 trials** with its own future, **47** with the scripted future, **25** with the wrong future and **44** with just the current frame. Giving it the wrong future cost **85.3 extra commands** on average compared with its own prediction. The scripted future saved an estimated **12 commands**. The 95% interval ran from taking 1.2 more commands to saving 25.9.

So it was easy to make the robot do worse with the wrong future. It was harder to tell whether the scripted future helped. On the bowl task, the model already finished every trial within 100 commands using its own prediction. And we made the two alternatives in different ways. A script that interacts with the right object doesn’t necessarily show the best way to finish the task.

<details markdown="1">
<summary>Task outcomes, uncertainty, and source matching</summary>

For Early minus Late on plate, the 95% interval for extra cost is 7.1–44.0 commands; the success difference ranges from −31.3 to −6.3 percentage points. On bowl, the intervals span −6.3 to +4.8 commands and −3.8 to +3.8 percentage points. The near-zero estimates do not establish equivalence.

Exploratory comparisons with Native also show costs from conditioning changes: both bowl edits added 11.8 commands, and stationary and noise edits raised plate cost. This is another reason not to attribute task failures solely to following the pictured maneuver.

The source comparison used the first 25 fully qualified starts per task in a fixed candidate order. Plate branches share a 20-command prefix; bowl branches share a ten-command incorrect prefix after which the intended task remains feasible. Native, Wrong, and Scripted have matched video-conditioned inference budgets. First-frame skips video denoising, so it is a practical inference-mode comparison rather than a matched-compute control.

Wrong's extra cost has a 95% interval from 59.9 to 110.2 commands. Pairing its added cost against the Scripted saving within starts gives a difference of 73.2 commands, with a 95% interval from 41.2 to 104.2. Bootstrap resampling preserves each start's four outcomes and gives equal weight to the two tasks.

</details>

## What should a useful future preserve?

We started with a video that could tell the robot which object matters and how to move. In the color task, we could read the new color from the features, but while the current scene still showed the original indicator, changing the future color alone didn’t make the hand turn toward a different pad. Changing the route did move the hand, even in the experiments where the destination stayed fixed. And on the plate task, the movement the hand followed more closely was the one that cost it more commands.

We know more about the movement part of the future than we do about the color. Both the path of the hand and where the movement sat in the supplied future affected the robot’s next actions. To answer the color question, we still need a task the robot can solve where the current scene leaves the target unknown. Our hidden-indicator pilot didn’t meet that condition.

Suppose we want to give the controller something smaller than a whole video. We could give it a few points along the predicted path of the hand. That might be enough to steer the robot around the plate. It tells us little about a task where the robot has to notice that an indicator changed color. For each task, we’d want to check whether the robot still gets the job done with the information we kept.

We tested one color task with an adapted model and two manipulation tasks with a frozen checkpoint. We supplied the futures ourselves so we could change one aspect and watch what happened. That tells us how these controllers respond to the futures we gave them. Whether a model can predict the same useful details on its own is another question.

So what does the robot need to see in its imagined future to do this particular task? We’d start by checking whether the detail we care about is there at all. Then we’d change it, watch the robot’s next move and let it finish the task. As the plate example shows, stopping after the next move can give a very different impression.
