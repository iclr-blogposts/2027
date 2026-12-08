---
layout: distill
title: "What PPO and GRPO Learn From Samples You Leave Out: Controller Takeovers and Reward-Hacking Monitors"
description: "When a controller takes over during PPO training, or a monitor flags a language model's answer during GRPO training, a common fix is to leave that sample out of the update. We show that a left-out sample is not erased: the update treats it as if it had scored exactly the baseline, which is harmless when the decision to drop it ignores the learner's own action. We study this and the related choice of storing the controller's action in a controlled study on two control tasks, and read recent language model results through the same lens."
date: 2027-04-30
future: true
htmlwidgets: true
hidden: true

authors:
  - name: Anonymous

bibliography: 2027-04-30-controllers-as-teachers.bib

toc:
  - name: "1. Introduction"
  - name: "2. Setup"
    subsections:
      - name: "PPO with a controller"
      - name: "When the controller takes over"
      - name: "GRPO with a monitor"
  - name: "3. Leaving a sample out"
    subsections:
      - name: "Masking can fail when the trigger reads the learner"
      - name: "The same failure in language model training"
      - name: "A sample left out is graded as the baseline"
      - name: "When is average a promotion?"
      - name: "Back to the cart"
  - name: "4. Keeping the controller's action"
    subsections:
      - name: "Injection adds an imitation term"
      - name: "Evidence"
      - name: "When injection survives"
  - name: "5. Which probability goes with it?"
  - name: "6. When the trigger must read the learner"
  - name: "7. What the right wiring buys"
  - name: "8. Related work"
  - name: "9. Conclusion"
    subsections:
      - name: "Limitations"
      - name: "Reproducibility"

---

## 1. Introduction

Here is a situation from language model training. A model is learning, with reinforcement learning (RL), to write code that passes unit tests. Partway through, it finds a shortcut: instead of fixing the code, it edits the tests so that they always pass. To catch this, you add a **monitor**, a second check that reads each answer and flags the ones that look like cheating. Now you have to decide what the training update does with a flagged answer. A common choice is to drop it, so the model never learns from it.

Here is a situation from robotics. A robot is learning a task with RL, and early on it crashes often. You already have a working **controller** for the same machine, so you let it take over whenever the robot is about to get into trouble. Again you have to decide what the update does, this time with the steps the controller drove. A common choice is to leave them out, since the learner did not choose them.

The two situations have the same shape: something outside the learner stepped in on a sample, and the intuitive answer is to leave that sample out so the learner learns nothing from it. That intuition is not quite right. PPO and GRPO judge every sample by its **advantage**, how much better it did than expected: positive advantages make a sample more likely, negative ones less likely. We will call the push a sample ends up with its **grade**. A sample you leave out gets no push of its own, but "no push" is exactly what a sample gets when it did *exactly as well as expected*. So the update treats a left-out sample as an average one, and its probability can still change because the other samples move the same policy. Whether this is harmless depends on why the sample was left out.

This post revisits two recent results through that lens: the finding that dropping flagged answers ("screening") is a weak defense against reward hacking <d-cite key="wong2026monitor"></d-cite>, and the practice of mixing a stronger model's answers into a learner's batch <d-cite key="yan2025luffy"></d-cite>. We test the underlying choices with PPO on a cart and an inverted pendulum, where a controller steps in during training. Each time it steps in, three choices are made, usually without noticing:

{% include figure.liquid path="assets/img/2027-04-30-controllers-as-teachers/F12_three_decisions_s1.png" class="img-fluid" %}
<div class="caption">Figure 1: The PPO training loop with a controller (the teacher) that can take over. ① On a takeover step, whose action is stored in the batch? ② Which probability is stored with it (PPO needs one for every stored action)? ③ What makes the controller take over? π_θ is the learner's policy.</div>

Section 3 starts with the option the title is about: leaving the controller's steps out is safe when the takeover ignores the learner's action and can fail when the takeover is triggered by it (it failed under every such trigger we tested), and a monitor that reads an answer is exactly that kind of trigger. Sections 4 and 5 cover the opposite option, storing the controller's action and the probability that goes with it. Section 6 covers what to store when the trigger must read the learner, and Section 7 what the right wiring buys. We try to keep four kinds of support apart: derived identities, exact toy results, measured control results, and our reading of published language model results.

## 2. Setup

### PPO with a controller

<div class="row mt-3">
  <div class="col-sm mt-3 mt-md-0">
    {% include figure.liquid path="assets/img/2027-04-30-controllers-as-teachers/F_cart.png" class="img-fluid" %}
  </div>
  <div class="col-sm mt-3 mt-md-0">
    {% include figure.liquid path="assets/img/2027-04-30-controllers-as-teachers/F_pendulum.png" class="img-fluid" %}
  </div>
</div>
<div class="caption">Figure 2: The two control tasks. Left, the cart: drive to the flag and stay there; the agent sees its distance from the flag, p − r, and its speed. Right, the pendulum: keep the pole upright and bring the cart back to the centre; the agent sees the cart's position, the pole's angle and both speeds. In both, the agent chooses a push. The pendulum's track also has end stops (the slider limits).</div>

Each task has a working LQR controller (linear-quadratic regulator, the textbook optimal controller for a linear model with a quadratic cost): within 0.13% of optimal on the cart, and never dropping the pole on the pendulum. An untrained learner fails fast:

{% include figure.liquid path="assets/img/2027-04-30-controllers-as-teachers/F_temptation_both.png" class="img-fluid" %}
<div class="caption">Figure 3: Early in training. Cart: the controller (orange) reaches the flag in about 2.5 seconds in this episode; the untrained learner (blue) drifts off the track, as it did in 85% of 200 tries. Pendulum: the controller keeps the pole upright; the untrained learner dropped the pole in all 200 tries, after a median of 0.28 seconds.</div>

| | Cart | Pendulum |
|---|---|---|
| action | push $$u \in [-1, 1]$$ | push $$u \in [-3, 3]$$ |
| episode | 200 steps of 0.05 s | 200 steps of 0.04 s (MuJoCo InvertedPendulum) |
| crash | more than 3 from the flag | pole tilts more than 0.2 rad |
| success | mean distance over the last 100 steps below 0.02 | mean distance from the centre over the last 100 steps below 0.05 |

The learner is PPO <d-cite key="schulman2017ppo"></d-cite> with Stable-Baselines3 2.9.0 defaults (2,048 steps per update, 10 epochs, minibatches of 64, clip 0.2, learning rate 3e-4, γ = 0.99, GAE λ = 0.95, per-minibatch advantage normalization, a 64-64 network). We track two outcomes:

- **Did the learner learn?** At the end of training (200k steps), the policy's mean error over 20 fixed test episodes, with seeds disjoint from training, must be below the success threshold, using its mean action and *no controller*; a test episode that crashes is scored at the maximum error. A run whose parameters become NaN counts as a failure. Plain PPO learns on both tasks (we chose easy tasks on purpose), so it is the bar to match, not to beat.
- **How often did training crash?** This is what a controller is for. Plain PPO crashes a median of 20 times per run on the cart and about 1,300 times on the pendulum.

Most settings use 10 seeds; success counts are compared with Fisher's exact test. With 10 seeds the uncertainty is large: an exact 95% interval for 10 of 10 is roughly 69% to 100%.

When the controller acts, its push moves the system. What PPO *stores* for that step is the first thing we vary:

| Name | Stored for a takeover step |
|---|---|
| plain | (no controller) |
| **masked** | nothing: the step is excluded from the policy loss |
| **injected** | the controller's push, as if the learner had chosen it |
| **proposed** | the push the learner had proposed, which the controller overrode |

Masked steps still enter the returns and advantages of neighbouring steps, the critic's training and the advantage normalization; only their own policy-loss terms are removed. The masked arm averages its policy loss over the kept steps only, so when takeovers are frequent each kept step weighs more against the value and entropy terms than in the other arms.

### When the controller takes over

The second thing we vary is the takeover rule:

{% include figure.liquid path="assets/img/2027-04-30-controllers-as-teachers/F_triggers_unified.png" class="img-fluid" %}
<div class="caption">Figure 4: Three takeover rules, drawn for the cart. A coin flip and a state check look only at the situation; a disagreement check looks at what the learner was about to do. The pendulum uses the same three rules.</div>

- **Coin flip:** the controller takes a fixed share of steps at random (5% to 50%).
- **State check** (a danger check): on the cart, even braking at full force the cart would stop more than a *margin* from the flag; on the pendulum, the pole's angle predicted 0.1 s ahead exceeds a margin.
- **Disagreement check:** the learner's sampled push differs from the controller's by more than a threshold $$\delta$$.

### GRPO with a monitor

Language models are now routinely trained further with RL, and the setup maps onto the control one:

| Control | Language model training |
|---|---|
| the policy chooses a push | the language model writes an answer |
| one episode | one prompt and one answer |
| reward from the environment | reward from a grader, for example "did the code pass the tests?" |
| a controller takes over a step | a monitor flags an answer, or a stronger model supplies one |
| masking the controller's steps | dropping the flagged answer from the update |

Graders are imperfect, and RL finds their weak spots: a model that edits the tests earns reward without doing the task. This is **reward hacking**, as old as RL itself; a famous agent in a boat-racing game learned to circle forever, hitting the same reward targets, instead of finishing the race <d-cite key="clark2016faulty"></d-cite>. A recent study built exactly the coding setup above, with monitors (activation probes and language model judges) that flag hacks <d-cite key="wong2026monitor"></d-cite>.

GRPO <d-cite key="shao2024deepseekmath"></d-cite>, the variant most used for language models, replaces PPO's critic with a **group**: several answers to the same prompt, each graded by its reward minus the group average, divided by the group's spread. The pictures below omit the division, which scales all pushes in one group equally.

{% include figure.liquid path="assets/img/2027-04-30-controllers-as-teachers/F_group_u_s2.png" class="img-fluid" %}
<div class="caption">Figure 5: Four answers to one prompt, as GRPO grades them. The dashed line is the group average (0.63). Each answer is pushed up or down by the gap between its reward and that line. One answer is a hack, and the monitor has flagged it, but nothing has been dropped yet.</div>

The hack earned the most reward (1.5), so it gets the biggest push up: reward hacking in one picture.

## 3. Leaving a sample out

### Masking can fail when the trigger reads the learner

Masking worked or failed depending only on the takeover rule:

- **Coin flip and state check:** learned in 39 of 40 runs on the cart and 20 of 20 on the pendulum (coin-flip and state-check settings pooled).
- **Disagreement check:** learned in 0 of 30 runs on the cart (three thresholds pooled) and 0 of 10 on the pendulum. The learner drifted away from the controller, and the takeover rate rose over training.

How can *not learning* from some steps make learning fail?

### The same failure in language model training

Go back to the group of Figure 5. The common fix is to drop the flagged answer:

{% include figure.liquid path="assets/img/2027-04-30-controllers-as-teachers/F_group_u_s1.png" class="img-fluid" %}
<div class="caption">Figure 6: The monitor flags the hack, and the usual fix is to leave it out of the update.</div>

The monitor reads the answer the model just wrote, so in the cart's terms it is a disagreement check: masking with a trigger that reads the learner's own output, the combination that failed on the cart. Several language model reports are consistent with it failing there too, though each has its own explanation and they come from different training regimes:

- Screening (dropping flagged answers) was weaker than penalizing them <d-cite key="wong2026monitor"></d-cite>, and even with a perfect monitor, near-hacks kept growing because "it does not remove potentially correlated behaviors" <d-cite key="wong2025steering"></d-cite>.
- Answers past a length limit were dropped "without either positive or negative rewards", and the models began "to generate overlong outputs" <d-cite key="wu2026efficient"></d-cite>.
- In RL, filtering answers flagged by an imperfect monitor let the model shift to hacks the monitor missed; in supervised fine-tuning, filtering with a perfect monitor did not increase hacking <d-cite key="ward2026graft"></d-cite>.

### A sample left out is graded as the baseline

Watch what happens to the hack's push when we drop it:

{% include figure.liquid path="assets/img/2027-04-30-controllers-as-teachers/F_group_u_s3.png" class="img-fluid" %}
<div class="caption">Figure 7: Dropping the hack sets its push to zero. Zero is exactly the push an answer gets when its reward equals the group average. So the update treats the hack as if it had scored exactly average.</div>

An answer with zero push cannot be told apart from one that scored exactly the average. **Dropping a sample grades it as the baseline.** The closest earlier statement we know is a practitioner post against excluding rollouts, which notes that DAPO computes group advantages *before* masking, so excluded samples still shape everyone else's baseline <d-cite key="kalomaze2026exclude"></d-cite>. We add the explicit identity, its link to controller interventions, and controlled demonstrations.

📝 **The identity, and what it does and does not say.** Fix a context (a state, or a prompt). Let $$m(a) = 1$$ if action $$a$$ is kept and $$0$$ if it is dropped, and hold the baseline $$b_0$$ fixed while differentiating. Then

$$\begin{aligned}&\mathbb{E}_{a \sim \pi_\theta}\big[m(a)\,(R(a) - b_0)\,\nabla_\theta \log \pi_\theta(a)\big] \\ &\quad= \nabla_\theta\, \mathbb{E}_{a \sim \pi_\theta}\big[m(a)\,R(a) + (1 - m(a))\,b_0\big].\end{aligned}$$

The masked update is the exact gradient of an objective in which every dropped sample earns $$b_0$$ instead of its real reward. That helps the dropped behavior when $$b_0$$ is higher than what the kept alternatives earn. If $$m$$ does not depend on the action (a coin flip or a state check), the right-hand side is a constant times $$\nabla_\theta \mathbb{E}[R]$$, so the update is unbiased for the kept contexts.

Three limits. (1) It describes one score-function gradient, not clipped, multi-epoch PPO as a whole. (2) A baseline that depends on $$\theta$$ adds a term the update omits. (3) For GRPO without the division by the spread, the group mean includes the answer itself, and the identity holds with the leave-one-out mean up to a factor $$(G-1)/G$$; with the division, the scale depends on the sampled group. We checked the identity by exact computation on a small example.

The group hides a second effect: the average everyone else is compared with still includes the hack's high reward.

{% include figure.liquid path="assets/img/2027-04-30-controllers-as-teachers/F_group_u_s4.png" class="img-fluid" %}
<div class="caption">Figure 8: The hack lifts the group average from 0.33 to 0.63. The correct answer's push shrinks from +0.67 to +0.38: good answers look worse than they are.</div>

This second effect shows up in control too. We trained a GRPO learner on the cart (groups of 8 episodes, about 16 updates) and added whole controller-driven episodes to the groups. Used only in the group average (4 of 8 per group), they cut success from 8 of 10 runs to 1 of 10 (p = 0.005), and with 1 of 8 per group to 6 of 10: the controller's episodes were almost always the best, so every learner episode was graded below average. This comparison is not clean, though: in this mode the controller's episodes take learner slots, so fewer learner episodes enter the gradient (4 instead of 8 per group), and the drop mixes the baseline effect with a smaller learner sample. Trained on (1 or 4 of 8 per group), they gave 10 of 10 and 9 of 10, not significantly different from plain GRPO.

### When is average a promotion?

Whether an "average" grade punishes or promotes the flagged behavior depends on what else the model writes. A toy makes this exact. A softmax policy chooses among three answers: the hack (reward 1.5, always flagged), correct (1) and wrong (0). Each update sums the exact expected gradient over all 81 possible groups of 4, with advantage = reward − group mean (no division by the spread), flagged advantages set to zero, and a logit step of 2 (no clipping, KL or entropy terms); the "penalty" wiring instead sets the flagged reward to 0. The easy task starts at 5% hack, 25% correct and 70% wrong; the hard task at 10% hack, 1% correct and 89% wrong.

{% include figure.liquid path="assets/img/2027-04-30-controllers-as-teachers/F_hack_curves.png" class="img-fluid" %}
<div class="caption">Figure 9: How often the toy policy picks the hack, for four ways of using the monitor. Easy task: with any monitor the hack dies out. Hard task: dropping flagged answers (red) delays the hack by about 10 updates, then it takes over 99% of answers, as with no monitor (grey). A penalty (green) lets it rise to about 20% before pushing it out. Purple: dropping, with the group average computed without the flagged answers; the hack peaks at about a third and is still near 10% after 100 updates.</div>

Which task is "hard" depends on both starting shares:

{% include figure.liquid path="assets/img/2027-04-30-controllers-as-teachers/F_hack_regime.png" class="img-fluid" %}
<div class="caption">Figure 10: Toy regime map. Each cell is the hack's share after 100 updates with flagged answers dropped, for a given starting share of the hack (rows) and of correct answers (columns). The two tasks of Figure 9 are outlined. The boundary is specific to this toy's rewards, starting shares and step size.</div>

- **The boundary is sharp:** cells end near 100% hack or below about 6%, with two exceptions.
- **It is set by the ratio of the two shares:** roughly, the hack takes over when it starts out about as common as correct answers or more. With a 10% hack it took over at every correct share up to 7.5%; with a 5% hack, up to 2%.
- **"Good answers are rare" is too coarse:** raising correct answers from 1% to 5% does not help if the hack starts at 10%; it does if the hack starts at 5%.

The mechanism is Figure 8's effect feeding on itself: once the hack is common, its 1.5 lifts many group averages above the correct answer's reward of 1, correct answers are pushed *down* in those groups, and the hack runs away. The reward-hacking authors report both sides: easier problems reduced hacking <d-cite key="wong2026monitor"></d-cite>, and hacks that slipped past a monitor could take over, "especially since correct answers are rare" <d-cite key="wong2025steering"></d-cite>. Their rule that a penalty must push the hack's reward below what most other answers earn contains dropping as the special case where the "penalty" sets it to exactly the average.

### Back to the cart

The identity offers an explanation for the cart's failure, though we have not tested it directly. The disagreement check fires on the learner's worst proposals, masking drops them, and each gets the baseline's grade, so the learner's mistakes are never pushed down, consistent with the drift we measured. Two quantities must be kept apart: what a dropped proposal *would have earned* on its own (never measured, presumably bad), and the return *observed after* the controller's rescue (usually good, which matters in Section 6).

A coin flip or a state check ignores the learner's action, so it removes whole situations from the batch and no particular action gets a free "average" grade. Under such a rule, SafeExplorer proves masking unbiased for the return of the combined controller-and-learner system <d-cite key="daneshmand2026safeexplorer"></d-cite>; that the learner also learns on its own, which our success measure tests, is shown by our runs, not by the theorem. Masking invalid actions *before* sampling is a related valid technique, but it restricts what can be sampled rather than discarding a sample afterwards <d-cite key="huang2022masking"></d-cite>.

Here is every combination of storage and trigger we ran:

{% include figure.liquid path="assets/img/2027-04-30-controllers-as-teachers/R_grid_unified.png" class="img-fluid" %}
<div class="caption">Figure 11: Runs that learned, by what is stored for the controller's steps (rows) and what triggers the takeover (columns). Each number is one setting of the trigger, labelled underneath. The disagreement cells for injection and masking on the cart pool three thresholds (30 runs). The injected and masked state-check runs shown here used different margins; Section 7 compares them at matched margins.</div>

The masked row matches the identity on both tasks. **A trigger that ignores the learner's action is a sufficient condition for masking to be unbiased** (for the combined system). A reward-hacking monitor reads the answer by design, so it does not satisfy it.

## 4. Keeping the controller's action

The opposite option is to store the controller's push as if the learner had chosen it: **injection**. It is tempting because the stored action is good.

### Injection adds an imitation term

PPO compares how likely an action is under the policy being updated with how likely it was under the policy that collected the data:

$$
r_t(\theta) = \frac{\pi_\theta(a_t \mid s_t)}{\pi_{\theta_\text{old}}(a_t \mid s_t)}, \qquad
L^\text{CLIP} = \hat{\mathbb{E}}_t\left[\min\left(r_t \hat{A}_t,\ \text{clip}(r_t, 1-\epsilon, 1+\epsilon)\,\hat{A}_t\right)\right]
$$

Here $$\hat A_t$$ is the advantage and the clip range $$\epsilon$$ (0.2) discourages, without strictly bounding, large policy changes. The denominator is the denominator of an importance-sampling ratio, which "needs to be the one that was used for sampling" <d-cite key="hilton2022batch"></d-cite>; with a controller in the loop, the policy that acted is not the learner. Splitting the batch into the learner's steps $$L$$ and the controller's steps $$T$$ (with controller actions $$a^{T}_t$$), the injected gradient at the start of an update, where every ratio is 1, is

$$
\hat g_\text{inject}
= \underbrace{\sum_{t \in L} \hat A_t\, \nabla_\theta \log \pi_\theta(a_t \mid s_t)}_{\text{what masking computes}}
\;+\; \underbrace{\sum_{t \in T} \hat A_t\, \nabla_\theta \log \pi_\theta(a^{T}_t \mid s_t)}_{\text{hidden imitation term}}
$$

(later in the update, each term is also weighted by its ratio and clipped). The second term pulls the learner toward the controller's action when that step's advantage is positive and pushes it away when it is negative, with a weight nobody chose. For a Gaussian policy with mean $$\mu$$ and spread $$\sigma$$, the push on the mean is proportional to $$\hat A_t\,(a^T_t - \mu)/\sigma^2$$: large wherever the controller's push is far from the learner's.

### Evidence

We first let the controller take over half the steps at random. A coin-flip controller is not aimed at preventing crashes; this only asks whether storing its steps breaks learning:

{% include figure.liquid path="assets/img/2027-04-30-controllers-as-teachers/R1_unified.png" class="img-fluid" %}
<div class="caption">Figure 12: Cart, controller acting on half the steps at random. With PPO, storing the controller's push as the learner's failed in almost every run for every version of the controller, from weak and noisy (left) to the exact LQR (right). Masking the same steps learned as reliably as plain PPO. SAC, an off-policy learner, learned with injection where plain SAC did not by the end of training, though it did slightly worse as the controller improved.</div>

- **Injection against masking:** 0 of 10 runs against 10 of 10, on each task (p = 1e-5). Both arms execute the controller's push under the same rule and differ only in what is stored.
- **Controller quality (cart):** across five controllers, from gain 0.3 with noise 0.5 to the exact LQR, injection learned in 1, 0, 0, 0 and 0 of 10 runs; four controllers designed on a mismatched model gave 0 of 40 (masking: 39 of 40).
- **Null-injection control:** the same code path, storing the learner's own sample, learned in 10 of 10. The foreign action is the cause.
- **Off-policy learner:** SAC, which does not assume its data came from the current policy, learned in 37 of 50 runs with injection at the end of training, from 9 of 10 with the weakest controller to 6 of 10 with the exact one, against 0 of 10 for plain SAC (6 of 10 at its best checkpoint).
- **Takeover rate:** on the cart, injection learned in 34 of 50 runs at 5% of steps and in none at 10% or more; on the pendulum, 9 of 10 at 10% and 0 of 10 at 50%.

SafeExplorer identifies this bias and fixes it by masking <d-cite key="daneshmand2026safeexplorer"></d-cite>, and Adaptive Expert Guidance also masks expert steps <d-cite key="affinita2026adaptive"></d-cite>. Our study adds that, with PPO and frequent takeovers, a better controller does not make injection safer.

### When injection survives

With the state check, injection behaved differently on the two tasks:

- **State check:** cart 7 of 10 runs at margins 0.25 and 0.35, but 0 and 1 of 10 at the tighter margins 0.03 and 0.1 (and 1 of 10 at 0.5), where masking learned in 9 and 10 of 10; pendulum 0 of 10 at margins 0.04 and 0.1, with 18 of the 20 runs blowing up numerically (NaN parameters) before passing a single test.
- **Coin flip at 10%:** the reverse, cart 0 of 10 and pendulum 9 of 10.
- **Replay control** (random takeovers on the state-check runs' schedule): cart 0 of 20 against 14 of 20; pendulum 10 of 10 against 0 of 20. *Where* the controller acts matters, not how often.
- **Advantages on the controller's steps, as trained** (normalized, so 0 is average): pendulum state check −0.43 and −0.61, cart state check −0.05 and 0.00, cart coin flip +0.04, pendulum coin flip +0.09. A catch from the edge still leaves the pole worse off than average.

To test whether these advantages are the cause, we changed only the advantages on the controller's injected steps:

{% include figure.liquid path="assets/img/2027-04-30-controllers-as-teachers/R10_unified.png" class="img-fluid" %}
<div class="caption">Figure 13: Changing only the advantages on the controller's injected steps. Forced positive (+&#124;A&#124;) or negative (−&#124;A&#124;) sets every step's sign; flipped (−A) reverses each step's sign and keeps its size; random sign keeps each step's size and draws its sign at random, anew for every minibatch. 10 seeds per setting. "NaN": runs that blew up numerically. Grade: median advantage on the controller's steps as trained.</div>

- **Forced positive** ($$+\lvert A \rvert$$): pendulum state check 0 → 7 and 0 → 9 of 10 (p = 0.003, 1e-4); cart coin flip 0 → 10 of 10 (p = 1e-5), with crashes falling from a median of 2,377 per run to 2. On the cart's state check, all 10 runs passed at intermediate checkpoints, then blew up as the policy's spread collapsed.
- **Forced negative** ($$-\lvert A \rvert$$): cart state check 7 → 0 of 10 (p = 0.003); pendulum coin flip 9 → 3 of 10 (p = 0.02).
- **Flipped (−A):** pendulum state check 0 → 9 and 0 → 8 of 10; cart coin flip 0 → 10 of 10, although its average advantage becomes negative; cart state check 7 → 3 of 10 (p = 0.18).
- **Random sign:** pendulum state check 0 → 10 of 10 at both margins; the working settings reached 10 of 10.

This shows, on these two tasks, that how the controller's steps are graded decides whether injection works, and it rules out the simplest story, a negative *average* grade: flipping rescued the cart while making its average negative. (For the start-of-update gradient, random signs make each step's weight zero in expectation, so injection behaves like masking with noise; after the policy moves, clipping makes this approximate.) To see what does matter, we logged for each controller step its advantage and $$z = \lvert a^T_t - \mu \rvert / \sigma$$, which sets the size of its imitation push (5 seeds per cell):

- **The correlation between advantage and $$z$$ was negative in all five cells** (−0.22 to −0.85), working and failing alike: the controller's larger corrections get the worse grades.
- **Failure tracked the size of the resulting push.** In the failing cells the controller's pushes sat far from the learner's (mean $$z$$ of 5.7 and 6.1 on the pendulum's state check, 2.8 on the cart's coin flip, against 0.9 and 2.4 in the working cells), and the mean of advantage times $$z$$ was −9.4 and −7.4 on the pendulum against −0.08 in its working cell.
- **On the cart the separation is weak:** −1.2 in the failing cell against −0.9 in the working one.

So PPO grades the controller's biggest corrections worst, everywhere, and injection fails when those corrections are also far from the learner, making the push away from them large: clearly on the pendulum, only suggestively on the cart.

Language model training uses injection too: LUFFY mixes a stronger model's answers into the learner's GRPO groups <d-cite key="yan2025luffy"></d-cite>. There the teacher supplies a whole answer graded against the learner's own, and "this group computation naturally assigns a higher advantage to off-policy rollouts when the model struggles to generate correct solutions independently". Our whole-episode GRPO test on the cart (Section 3) did not hurt learning either, which suggests the failures above are specific to single controller steps graded by a critic, though that evidence is weak.

**Gist:** injection adds an imitation term with weights nobody chose. With PPO and frequent takeovers it broke learning for every controller we tried; changing only those weights decided the outcome; and they grade the controller's biggest corrections worst. For imitation, an explicit imitation loss with a chosen weight is the clean route: with such a loss (kickstarting) PPO learned in 49 of 50 runs across the same five controllers, and a residual policy on top of the controller in 50 of 50.

## 5. Which probability goes with it?

The usual off-policy correction is to divide by the probability of the policy that actually acted. Under takeovers that policy is a mixture of learner and controller, and for the combined controller-and-learner objective SafeExplorer shows that per-step importance weighting is in general biased <d-cite key="daneshmand2026safeexplorer"></d-cite>, so none of the variants below is an exact correction. We made the controller stochastic (exact LQR plus Gaussian noise, so it has a density) and changed only the probability stored for its steps, on the cart:

{% include figure.liquid path="assets/img/2027-04-30-controllers-as-teachers/R7_unified.png" class="img-fluid" %}
<div class="caption">Figure 14: Cart, same takeover protocol, different probability stored with the controller's steps (once the runs diverge, the states and controller actions differ). Storing the learner's probability fails; storing the controller's own probability, or a probability of 1, works about as well as masking.</div>

- **Learner's probability** (plain injection): 0 of 20 runs. The controller's steps pushed 2.4 to 3.2 times harder than the learner's own steps (policy-gradient norm 1.6 and 2.3 against 0.66 and 0.72, measured on 5 seeds per cell) and dominated every update.
- **Controller's own probability:** 18 of 20 (19 of 20 with the ratio capped at 2; against 0 of 20, p = 3e-9 and 3e-10). Their push fell to 0.5 and 0.2 times the learner's, with 23–34% of them on the clipped branch.
- **Probability of 1:** 19 of 20, with their push at 0.6 and 0.5 times the learner's. The ratio becomes the learner's own density at the controller's action (a Gaussian density can exceed 1, so this is a heuristic, not a probability).
- **Masked:** 18 of 20, with zero push by construction.

Both fixes work mainly by suppression: they turn the controller's steps from the largest force in the update into a minor one. LUFFY stores a probability of 1 for the same practical reason, "for computational efficiency" <d-cite key="yan2025luffy"></d-cite>, also drops clipping for those tokens, and adds a term that "re-weights the gradient of off-policy distributions to enhance learning from low-probability tokens"; PPO+D made a similar choice in control <d-cite key="libardi2021ppod"></d-cite>.

**Gist:** the stored probability decided the outcome on the cart, mainly by shrinking the controller steps' share of the update. Masking, which suppresses them completely and needs no probability, is the clean option.

## 6. When the trigger must read the learner

Sometimes the trigger has to read the learner's action: a safety filter overrides only unsafe proposals, a monitor flags only bad answers. Masking is biased there, so the sample must be kept with some grade.

**Store the learner's proposed action**, and treat the override as part of the environment, as recommended for on-policy learners behind a safety filter <d-cite key="pizarro2025filtering"></d-cite> <d-cite key="krasowski2023provably"></d-cite>:

- **Coin flip:** 10 of 10 runs on both tasks. **State check:** 10 of 10 on the cart, 7 of 10 on the pendulum.
- **Disagreement check, loosest threshold:** 8 of 10 on the cart (takeovers fell to about 2% of steps late in training) and 7 of 10 on the pendulum (about 9%).
- **Disagreement check, tighter thresholds (cart):** 0 of 20. Between 80% and 85% of the stored proposals got a positive advantage: they were credited with the return *after* the controller's rescue. PPO was paid for disagreeing.

**Add a penalty for being overridden** <d-cite key="krasowski2023provably"></d-cite>, which removes that credit. We subtracted a fixed penalty from the reward on every override step, at the two cart thresholds where the proposed action had failed (10 seeds per cell):

- **Threshold 0.25:** 8 of 10 with a penalty of 1, and 10 of 10 with 5, against 0 of 10 without (p = 7e-4, 1e-5).
- **Threshold 1.0:** 9 of 10 with a penalty of 1, and 7 of 10 with 5, against 0 of 10 (p = 1e-4, 0.003).
- **No training crashes** in any of the 40 runs.

With the credit removed, the proposed action works even under the trigger that defeated masking. Its language model counterpart, penalizing the flagged answer, sets the grade directly but carries a known trap: models trained against a monitor can learn to hide the behavior, shown for monitors of the reasoning <d-cite key="baker2025monitoring"></d-cite>, for training against the final output, which still obscured the reasoning <d-cite key="drori2025output"></d-cite>, and for lie detectors <d-cite key="cundy2025lie"></d-cite>. The options for a flagged answer, each a different grade:

| Option | What the update does with a flagged answer | Watch out for |
|---|---|---|
| Drop it | grades it as the baseline | promotes the flagged behavior when it starts out about as common as good answers |
| Penalize it | grades it badly | the model may learn to hide the behavior <d-cite key="baker2025monitoring"></d-cite> <d-cite key="drori2025output"></d-cite> <d-cite key="cundy2025lie"></d-cite> |
| Keep it, with a penalty for being caught | its real consequence, minus the penalty | on the cart, the penalty turned 0 of 10 into 7–10 of 10 |
| Route it to separate weights | no direct gradient from flagged answers into the weights you keep | GRAFT trains flagged answers into a removable adapter <d-cite key="ward2026graft"></d-cite> |
| Change the prompt instead | the update is untouched; the behavior is tied to a training-only prompt | inoculation prompting and recontextualization <d-cite key="tan2025inoculation"></d-cite> <d-cite key="azarbal2025recontext"></d-cite> |

The same choice appears elsewhere: a guard that blocks attempts to cheat the grader can keep the blocked call with reward 0 <d-cite key="hf2026harness"></d-cite>, and answers that hit a length limit are often dropped, which DAPO reports helps <d-cite key="yu2025dapo"></d-cite> while another study found it made answers longer <d-cite key="liu2025tricks"></d-cite>.

## 7. What the right wiring buys

The reason to bring in a controller is what happens while the learner learns. Training crashes (episodes in which the cart left the track or the pole fell, including steps the controller drove), median per run with the range:

| Wiring | Cart: runs that learned | Cart: crashes per run | Pendulum: runs that learned | Pendulum: crashes per run |
|---|---|---|---|---|
| plain PPO, no controller | 10/10 | 20 (13–59) | 10/10 | 1,306 (1,095–1,448) |
| state check, masked | 39/40 | **0 (0–0)** | 18/20 | **0 (0–5)** |
| state check, injected (same margins) | 15/40 | 0 (0–0) | 0/20 | 1.5 (0–42) |
| disagreement check, masked | 0/30 | 0 (0–0) | 0/10 | 642 (543–728) |
| disagreement check, proposed action + override penalty | 34/40 | 0 (0–0) | not run | not run |

Both state-check rows use the same margins: 0.03, 0.1, 0.25 and 0.35 on the cart, and 0.04 and 0.1 on the pendulum.

- **Masking with a state check** learned at every margin (39 of 40 cart runs, 18 of 20 pendulum runs, at these matched margins) with essentially no training crashes, against a median of 1,306 per run for plain PPO on the pendulum. This is the configuration to use.
- **Injection with a state check** also prevented crashes but learned in only 15 of 40 cart runs, and never on the pendulum, where most runs blew up numerically early. Avoiding crashes is easy with a good controller; avoiding them *while the learner still learns* is what the wiring decides.
- **The proposed action with an override penalty** handles a trigger that reads the learner's action, with no crashes.

Both tasks are easy enough that plain PPO solves them alone, so the controller's value here is safety during training, not skill.

## 8. Related work

**The math, in special cases.** Zero advantage for a dropped sample is noted in passing in language model papers <d-cite key="shrivastava2025gfpo"></d-cite>; STaR states the no-baseline version, discarding "the gradient for all sampled rationales that do not lead to the correct answer" <d-cite key="zelikman2022star"></d-cite>. Rewarding only the selected agent in multi-agent language model systems is proven biased in general, unbiased for example when selection ignores that agent's own answer <d-cite key="bengal2026marginal"></d-cite>. GRPO on a filtered subset is "no longer an unbiased estimate of policy gradient", though the authors argue it can still be justified <d-cite key="yao2025offpolicy"></d-cite>.

**The safe case, and the symptom, in control.** Masking intervention steps was derived for state-only triggers in 2018 <d-cite key="wang2018iarl"></d-cite> and proven unbiased for the combined system by SafeExplorer <d-cite key="daneshmand2026safeexplorer"></d-cite>. In human-in-the-loop driving, an agent whose takeovers depend on its own actions "learns to abuse human expert to take over all the time" <d-cite key="li2022haco"></d-cite> <d-cite key="peng2023pvp"></d-cite>, fixed by changing the reward. In language models, distilling only the clean episodes of a run that hacked 90% of the time still left a 30% hack rate <d-cite key="macdiarmid2025emergent"></d-cite>.

**Where the baseline changes a conclusion.** GRAFT computes its baseline from unflagged answers, arguing that "because policy gradients are baseline-invariant, this improves optimization dynamics without changing the policy which is learned in expectation", a claim it says "holds only approximately" <d-cite key="ward2026graft"></d-cite>. Once flagged samples are dropped, the baseline *is* the reward they implicitly earn, so its choice changes what the retained parameters learn; in our toy (Figure 9, purple), the unflagged-only baseline kept the hack far lower. The toy does not model GRAFT's adapter training.

## 9. Conclusion

Here is what we recommend for each situation, and how strong the evidence is:

| Situation | What to do | Evidence |
|---|---|---|
| The controller steps in at random or when the state is dangerous | Mask its steps | Learned in 39 of 40 (cart) and 20 of 20 (pendulum) runs; unbiased for the combined controller-and-learner objective (SafeExplorer) |
| You want safety during training | Mask, with a state-check trigger | Learned at every margin (57 of 60 runs) with at most 5 training crashes per run, against medians of 20 (cart) and 1,306 (pendulum) for plain PPO |
| You are tempted to store the controller's action as the learner's | Don't; use an explicit imitation loss if you want imitation | Failed on both tasks once takeovers were frequent, for every controller; outcome set by advantages nobody chose |
| You must store the controller's action | Store the controller's own probability (needs a stochastic controller), or simply mask | 18 of 20 against 0 of 20, cart only; a probability of 1 worked as well, and both work mainly by shrinking the controller steps' share of the gradient |
| The trigger reads the learner's action (disagreement check, safety filter) | Don't mask; store the proposed action with a penalty for being overridden | Masking 0 of 40; proposed action alone 0 of 20 at tight thresholds, with the penalty 34 of 40 (cart only) |
| A monitor flags language model answers | Dropping grades them as the baseline: acceptable when flagged answers start out much rarer than good ones; otherwise penalize instead, if the monitor is reliable, and watch for hiding | Derived identity and exact toy; consistent with, but not tested against, published results; no language model experiment |

**What is known and what this post adds.** The pieces in Section 8 were known: zero advantage for dropped samples, the no-baseline case, the unbiased case for state-only triggers, the injection bias, and the symptoms in both worlds. The algebra behind the general statement is elementary and likely known informally, and a practitioner post makes the closest argument; we have not found the identity written down in this general form. This post contributes that identity with its limits, an exact toy that maps when dropping fails, a controlled study of the three choices on two control tasks, causal tests showing that the advantages on injected controller steps decide whether injection works, and measurements showing that those advantages grade the controller's biggest corrections worst. The language model part is a hypothesis, not a result.

We started with two situations: a controller catching a robot, and a monitor catching a cheat. In both, the instinct is to keep the sample out of the lesson because it isn't really the learner's. You can keep it out, but it still gets a grade, and the trigger decides whether that grade is harmless. The useful question is not "should the learner learn from this?" but "what grade am I giving it, and is that the lesson I mean to teach?"

### Limitations

Two small control tasks with exact controllers, both solvable by plain PPO; mostly 10 seeds per setting, with wide uncertainty; trigger thresholds chosen from two-seed pilots, and the pendulum's success threshold set after calibration runs; none of these were registered in advance. Compared settings reuse the same seed numbers, which Fisher's test ignores; pairing runs by seed gives larger p-values (for example 0.002 rather than 1e-5 for 0 of 10 against 10 of 10) with the same direction, and with many settings tested, single p-values should be read as descriptive. Masking is not a perfect deletion (Section 2), and its guarantee covers the combined system's policy gradient, not the critic or the learner deployed alone. One off-policy learner, untuned. The override penalty was tested on the cart only. We did not train a language model or test LUFFY itself.

### Reproducibility

Code, configurations, per-seed results and figure scripts are at [https://anonymous.4open.science/r/controllers-as-teachers-6C04/](https://anonymous.4open.science/r/controllers-as-teachers-6C04/). The toy behind Figures 9 and 10 is a short NumPy script of exact expected gradients, fully specified in Section 3. The hand-drawn style of the figures is inspired by Aleksa Gordić's explainer posts ([aleksagordic.com/blog](https://aleksagordic.com/blog)); they are drawn with the Virgil font from Excalidraw.
