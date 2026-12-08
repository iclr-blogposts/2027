---
layout: distill
title: "Importance Sampling Ratios as Hidden Q-Values in GRPO"
description: 'GRPO applies a clipped importance sampling ratio in its update, and this ratio is treated as an off-policy correction for responses sampled from an old policy. This post examines whether this ratio relates to the Q-values in the outcome-reward setting. To examine this, we build upon two prior works: (i) rejection sampling fine-tuning as iterative self-training, which has the success-conditioned policy as its optimal target, and (ii) the connection of the clipped update of PPO to a hinge loss. We show that, with respect to the optimal target, the log importance sampling ratio of a token becomes its Q-value difference, so the hinge loss has the zero Q-value difference as the classification boundary and the verifier outcome as the label of every token. From this view of the importance sampling ratios as Q-values, we show two implications: (i) RLVR as classification-based policy iteration, which iteratively updates the policy with a classification loss, and (ii) the effect of RLVR on the chain of thought, which is reinforced as a prompt augmentation when it raises the probability of success, independent of the contents of the chain of thought.'
date: 2027-04-30
future: true
htmlwidgets: true
hidden: true
related_posts: false

# Anonymize when submitting
authors:
  - name: Anonymous

bibliography: 2027-04-30-grpo-is-direct-policy-iteration.bib

toc:
  - name: "RLVR setting and objective"
  - name: "Iterative self-training"
    subsections:
      - name: "Rejection sampling: weighted target"
      - name: "GRPO: exponentially tilted target"
  - name: "The RLVR update as classification"
    subsections:
      - name: "The Q-values of the target"
      - name: "The log importance ratio is a Q-value difference"
      - name: "The clip is a hinge loss"
      - name: "Outcome reward as token label"
  - name: "RLVR as classification-based policy iteration"
  - name: "The effect of RLVR on the CoT"
    subsections:
      - name: "CoT: prompt augmentation"
  - name: "Limitations of this view"
  - name: "Conclusion"
---


Group Relative Policy Optimization (GRPO) <d-cite key="shao2024deepseekmath"></d-cite> has become a widely used post-training technique for reinforcement learning with verifiable rewards (RLVR). It is an iterative process in which the model samples a group of responses to a prompt, a verifier checks the final answers, and the advantage is then computed from the verifier outcome alone. Thus, GRPO eliminates the need to train a critic, a separate network that estimates the advantage of each token.

In the update, along with the group-level advantage, GRPO applies the clipped importance sampling ratio, which is the ratio of the new policy to the old policy, as in the clipped surrogate objective of PPO <d-cite key="schulman2017ppo"></d-cite>. The role of this ratio is understood as an importance sampling correction for responses that were sampled from an old policy, and the ratio has three practical uses.

- **Mini-batch updates.** All responses are sampled first, in parallel, and the update proceeds in mini-batches. After the first mini-batch, the policy deviates from the old policy, and the clip can become active.
- **Sample reuse.** The same responses are reused over several PPO epochs.
- **Asynchronous generation.** Generation and training can run at the same time on separate workers, so the importance sampling ratio can correct for the responses from a policy that is one or more updates old <d-cite key="sheng2025hybridflow"></d-cite>.

This post examines whether this ratio, beyond a correction, connects to the Q-values of a token in the LLM post-training setting, where the Q-value is the probability of outcome success from that token.

<div class="l-body">
  <iframe class="rlvr-fig" src="{{ 'assets/html/2027-04-30-grpo-is-direct-policy-iteration/fig_intro_loop_v19.html' | relative_url }}" title="From classification to GRPO and back" frameborder="0" scrolling="no" width="100%" height="440px"></iframe>
</div>
<div class="caption">
  <b>Figure 1.</b> RLVR in LLM post-training becomes an iterative classification update on its own policy rollouts.
</div>

**TL;DR.** For the success-conditioned target of RLVR, the log importance sampling ratio of a token equals its Q-value difference, the change in the log probability of success after that token. The clipped GRPO update is then a hinge-loss classifier with the zero Q-value difference as its boundary and the verifier outcome as the label of every token, so GRPO has the form of classification-based policy iteration without a critic. A CoT is reinforced as a prompt augmentation, when it raises the probability of success, whether or not it is valid reasoning. We build GRPO upon two prior findings.

- **GRPO as iterative self-training.** We build GRPO as iterative self-training upon the framework of rejection sampling fine-tuning <d-cite key="singh2023restem,yuan2023rft,dong2023raft"></d-cite>, which trains only on correct responses, and we show how GRPO includes the incorrect responses that rejection sampling fine-tuning discards.
- **Clipped update as hinge loss.** The gradient of the clipped surrogate in PPO equals that of a hinge loss <d-cite key="huang2021neural"></d-cite>, and in this case the verifier outcome provides a label to every token for the hinge loss.

We show how the RLVR update thus reduces to a classification update with a hinge loss, in which the importance sampling ratio provides the score while the classification boundary is the zero Q-value difference, and this formulation leads to two implications.

**RLVR as classification.** This view brings a new positioning to GRPO, different from the widely held interpretations of it as REINFORCE with a group baseline or as PPO without a critic. Instead, GRPO is placed alongside classification-based policy iteration (CBPI) <d-cite key="lagoudakis2003rl,lazaric2010cbpi"></d-cite> (see the figure above), the class of RL methods that fits it best, since these methods do not depend on a critic to start with and learn directly from policy rollouts. They estimate the Q-values at every iteration and learn the policy with a classification loss, without the need to learn the Q-values separately. The classification loss in turn brings the leverage to use different classifiers in the update.

**CoT as prompt augmentation.** This perspective also has an implication for the chain of thought (CoT) that is generated before the final answer. Prior studies have contradictory claims about the effect of RLVR on the CoT. Wen et al. <d-cite key="wen2025rlvr"></d-cite> claim that RLVR implicitly incentivises correct reasoning, while Yu et al. <d-cite key="yu2026outcome"></d-cite> claim that RLVR improves accuracy without raising the causal importance or the sufficiency of the reasoning. Using the derivation from policy ratios to Q-values, we show that the update reinforces any intermediate tokens that raise the probability of success, whether or not they form valid reasoning. A CoT is thus not evidence of reasoning <d-cite key="stechly2025beyond,kambhampati2025position"></d-cite>, and the two claims hold together and support a view of CoTs as scaffolding to increase the probability of success.

## RLVR setting and objective

We consider single-turn RLVR on reasoning problems with a verifier. The model receives a prompt $$x$$ and samples a response $$y = a_{0:T-1}$$ autoregressively. The state is the prompt followed by the tokens generated so far, $$s_{t+1} = s_t \oplus a_t$$, and the only feedback is the verifier outcome $$R(x, y) \in \{0, 1\}$$, observed at the end.

**Single-turn RLVR as a structured contextual bandit.** In contrast to a multi-turn or tool-calling setting, where the environment returns observations between actions, the transitions here are deterministic. This represents a structured contextual bandit, as in learning to search <d-cite key="chang2015lols,sokolov2016bandit"></d-cite>, where there are no environment observations and there is one feedback signal for the entire output, which is predicted token by token. The rest of the post relies on these two properties, the deterministic transition and the single outcome.

**The RLVR objective as maximum marginal likelihood.** In this setting, the objective of maximising the reward has a simple form. Consider a response as a CoT $$c$$ followed by a final answer $$a$$, where the verifier checks the answer against the correct answer $$a^\star$$. The RL objective is the expected reward, and with a 0/1 reward it can be written as

$$
J(\theta) \;=\; \mathbb{E}_{y \sim \pi_\theta(\cdot \mid x)}\big[ R(x, y) \big] \;=\; \pi_\theta(a^\star \mid x) \;=\; \mathbb{E}_{c \sim \pi_\theta(\cdot \mid x)}\big[ \pi_\theta(a^\star \mid x, c) \big].
$$

Maximising the reward is thus maximising the marginal likelihood of the correct answer, in which the CoT is a latent variable <d-cite key="tang2026beyond"></d-cite>.

**The role of CoTs as prompt augmentation.** One way to understand the role of this latent variable is as a *prompt augmentation* <d-cite key="stechly2025beyond,kambhampati2025position"></d-cite>. The CoT $$c$$ acts as a prompt augmentation when the correct answer is more likely with the CoT than with the prompt alone,

$$
\pi_\theta(a^\star \mid x, c) \;>\; \pi_\theta(a^\star \mid x), \qquad c = f_\theta(x, \pi_\theta),
$$

where $$f_\theta$$ is a learned mapping from the prompt and the policy to the CoT $$c$$. In this post, we show this inequality as a corollary of the connection between the importance sampling ratios and the Q-values.

Recall that our goal is to raise the likelihood of the correct final answer. Supervised fine-tuning on CoTs with their correct answers does this directly, and it provides the model with a prior for correct answers. Iterative self-training builds upon already capable models and trains at scale by sampling the training data from the model itself.

## Iterative self-training

In iterative self-training the model generates its own responses, a verifier checks each final answer for correctness, and the model is updated. One iteration has three steps.

1. **Generate.** Sample a group of responses from the current policy $$\pi_{\text{old}}$$.
2. **Test.** Check each response with the verifier.
3. **Update.** Fit the policy to the target.

Generate and test together produce the data for a *target*, the distribution toward which we want to update the policy. An algorithm thus has to define two things: (1) the target that it builds and (2) the rule that fits the policy to it.

### Rejection sampling: weighted target

A set of prior studies, ReST-EM, RFT and RAFT <d-cite key="singh2023restem,yuan2023rft,dong2023raft"></d-cite>, together fit this framework as rejection sampling fine-tuning. These studies iteratively train the model on its correct responses and filter out the incorrect ones.

**The target.** The target is the old policy conditioned on a correct outcome,

$$
q^\star(y \mid x) \;=\; \pi_{\text{old}}(y \mid x,\ R = 1).
$$

This policy, $$q^\star$$, is also called the **success-conditioned policy** <d-cite key="russo2026successconditioning"></d-cite>. Under it, every sampled response leads to a correct answer.

These studies approximate the target from the sampled responses, with a reward-weighted policy that assigns weight 1 to the correct responses and weight 0 to the incorrect ones,

$$
q^\star(y \mid x) \;\propto\; R(x, y)\; \pi_{\text{old}}(y \mid x), \qquad R(x, y) \in \{0, 1\}.
$$

**The update.** The update of these studies fits the policy to the target by minimising the KL divergence between the two. Minimising this KL is the same as maximum likelihood on samples from the target <d-cite key="singh2023restem"></d-cite>, and the update therefore reduces to supervised fine-tuning on the correct responses:

$$
\begin{aligned}
\theta_{\text{new}} \;&=\; \arg\min_\theta\ \mathrm{KL}\big( q^\star(\cdot \mid x) \,\big\|\, \pi_\theta(\cdot \mid x) \big) \\
&=\; \arg\max_\theta\ \mathbb{E}_{y \sim q^\star}\big[ \log \pi_\theta(y \mid x) \big] \\
&=\; \arg\max_\theta\ \mathbb{E}_{y \sim \pi_{\text{old}}}\big[ R(x, y)\, \log \pi_\theta(y \mid x) \big].
\end{aligned}
$$

*What would a target look like that includes the incorrect responses?*

### GRPO: exponentially tilted target

While rejection sampling fine-tuning assigns a response a weight of 0 or 1, GRPO <d-cite key="shao2024deepseekmath"></d-cite> assigns it the group-relative advantage,

$$
\hat A(y) = \frac{R(y) - \bar R}{\sigma_R},
$$

where $$\bar R$$ and $$\sigma_R$$ are the mean and the standard deviation of the outcomes in the group. The mean outcome of the group serves as the baseline, with no value network. The advantage is positive for a correct response, negative for an incorrect one, and zero when the whole group is correct or incorrect.

**GRPO thus includes the incorrect responses of a group that has at least one correct response, with a negative advantage, and filters out the groups that are all correct or all incorrect.**

**The objective.** GRPO can be viewed as a mirror descent step on the expected advantage under a KL penalty to the old policy, with a penalty constant $$C$$,

$$
\max_{\pi}\ \mathbb{E}_{y \sim \pi}\big[ \hat A(y) \big] - C\, \mathrm{KL}\big( \pi \,\|\, \pi_{\text{old}} \big).
$$

**The target.** The solution of this step is the target of GRPO, $$q$$. It is the old policy weighted by the exponential of the group-relative advantage,

$$
q(y \mid x) \;\propto\; \pi_{\text{old}}(y \mid x)\; e^{\hat A(y) / C}, \qquad C > 0 .
$$

We call this target the **tilted policy**. The tilted policy multiplies an incorrect response by a factor below one, so both the correct and the incorrect responses shape the target. The weight depends only on the outcome, so a step does not change the success-conditioned policy $$q^\star$$ that rejection sampling fine-tuning targets. The mirror descent steps thus track the same policy $$q^\star$$.

<div class="l-body">
  <iframe class="rlvr-fig" src="{{ 'assets/html/2027-04-30-grpo-is-direct-policy-iteration/anim_filter_update_v12.html' | relative_url }}" title="Generate, test, target: rejection sampling and GRPO" frameborder="0" scrolling="no" width="100%" height="250px"></iframe>
</div>
<div class="caption">
  <b>Figure 2.</b> Rejection sampling filters out incorrect responses. GRPO filters out groups that are all correct or all incorrect.
</div>

*We now have a target, and data with a verifier outcome for every response. Before we fit the policy to the target, we examine the Q-values for the target distribution.*


## The RLVR update as classification

### The Q-values of the target

Define the soft Q-value <d-cite key="levine2018rlinference"></d-cite> of a token under the old policy as the log probability of success after that token,

$$
Q(s_t, a_t) = \log \Pr(\text{success} \mid s_t, a_t).
$$

The value of a state is the log probability of success from that state,

$$
V(s_t) = \log \Pr(\text{success} \mid s_t).
$$

Since the transition is deterministic, $$s_t = s_{t-1} \oplus a_{t-1}$$, with no intermediate reward and no discounting ($$\gamma = 1$$), we substitute for $$s_t$$ in the value of a state, which then equals the Q-value of the token before it,

$$
V(s_t) = Q(s_{t-1}, a_{t-1}). \tag{1}
$$

Consider the advantage of a token, $$A(s_t, a_t) = Q(s_t, a_t) - V(s_t)$$. The advantage becomes a Q-value difference,

$$
A(s_t, a_t) = Q(s_t, a_t) - Q(s_{t-1}, a_{t-1}).
$$

This difference is therefore the change that the token makes to the log probability of success. It is positive when the token raises the probability of success, and negative when the token lowers it. Thus a zero Q-value difference is the boundary between the tokens that raise the probability of success and the tokens that lower it.

<div class="l-body">
  <iframe class="rlvr-fig" src="{{ 'assets/html/2027-04-30-grpo-is-direct-policy-iteration/anim_token_v06.html' | relative_url }}" title="The target at one token" frameborder="0" scrolling="no" width="100%" height="190px" style="display:block;margin:0 auto;max-width:500px"></iframe>
</div>
<div class="caption">
  <b>Figure 3.</b> Bayes' rule at one state, from the policy and the probability of success to the success-conditioned policy.
</div>

### The log importance ratio is a Q-value difference

We now compute the importance sampling ratio of the target to the old policy at one token, which we call the importance ratio from here on. We use the success-conditioned policy as the target, $$q^\star$$, which at a token is the old policy conditioned on success. By Bayes' rule, which Figure 3 illustrates,

$$
\underbrace{q^\star(a_t \mid s_t)}_{\text{posterior}} \;=\; \underbrace{\pi_{\text{old}}(a_t \mid s_t)}_{\text{prior}} \;\cdot\; \underbrace{\frac{\Pr(\text{success} \mid s_t, a_t)}{\Pr(\text{success} \mid s_t)}}_{\text{success after the token over success before it}} .
$$

The ratio of the target policy to the old policy, $$q^\star(a_t \mid s_t) / \pi_{\text{old}}(a_t \mid s_t)$$, is thus the ratio of the probabilities of success after and before the token. Applying the logarithm, the two log probabilities become the Q-value difference, using Eq. (1):

$$
\log \frac{q^\star(a_t \mid s_t)}{\pi_{\text{old}}(a_t \mid s_t)} = Q(s_t, a_t) - V(s_t) = Q(s_t, a_t) - Q(s_{t-1}, a_{t-1}) .
$$

**Thus the log importance ratio of the target policy is the Q-value difference of the token.**

### The clip is a hinge loss

Recall that the GRPO update uses the clipped variant of PPO, in which the clipped importance ratio of the policy, $$\rho_\theta = \pi_\theta(a_t \mid s_t) / \pi_{\text{old}}(a_t \mid s_t)$$ <d-cite key="shao2024deepseekmath,schulman2017ppo"></d-cite>, is applied at every token, with the group advantage of the response,

$$
\min\Big( \rho_\theta\, \hat A,\ \operatorname{clip}(\rho_\theta, 1 - \varepsilon, 1 + \varepsilon)\, \hat A \Big).
$$

Huang et al. <d-cite key="huang2021neural"></d-cite> show that this term has the same gradient as a weighted hinge loss, with the sign of the advantage as the label $$z$$,

$$
\ell_t = \lvert \hat A \rvert \, \max\!\Big(0,\ \varepsilon - z\,\big(\rho_\theta - 1\big)\Big).
$$

- **The score** is the importance ratio of the policy, $$\rho_\theta$$.
- **The classification boundary** is $$\rho_\theta - 1 = 0$$.
- **The label** $$z$$ is $$+1$$ for every token of a correct response and $$-1$$ for every token of an incorrect response.
- **The margin** is the clip range $$\varepsilon$$.

**Max-margin classification.** The update is thus a max-margin classification, as in a support vector machine (SVM). A token from a correct response is pushed up until its ratio reaches $$1 + \varepsilon$$, and a token from an incorrect response is pushed down until its ratio reaches $$1 - \varepsilon$$.

<div class="l-body">
  <iframe class="rlvr-fig" src="{{ 'assets/html/2027-04-30-grpo-is-direct-policy-iteration/anim_hinge_v11.html' | relative_url }}" title="The clip sets the update of a token to zero" frameborder="0" scrolling="no" width="100%" height="410px" style="display:block;margin:0 auto;max-width:660px"></iframe>
</div>
<div class="caption">
  <b>Figure 4.</b> The update of a token is zero when its ratio is past the margin.
</div>

**The tilted policy as an approximation.** So far we have considered the target policy, the success-conditioned policy, while the update of GRPO fits the policy to the exponentially tilted policy, which approximates the target policy. Within a group, the tilted policy weights a correct response with a weight above 1, an incorrect response with a weight below 1, and the samples of groups that are all correct or all incorrect with 1, so that the update of these groups is zero. The tilted policy can be expressed as a mixed policy of the old policy and the target policy, and at a token its importance ratio is a weighted average of 1 and the importance ratio of the target policy,

$$
\frac{q(a_t \mid s_t)}{\pi_{\text{old}}(a_t \mid s_t)} \;=\; (1 - \alpha_t) \;+\; \alpha_t\, \frac{q^\star(a_t \mid s_t)}{\pi_{\text{old}}(a_t \mid s_t)}, \qquad 0 \le \alpha_t < 1 .
$$

The importance ratios of the two policies thus have different values but the same boundary, the zero Q-value difference.

**The boundary in Q-values.** For the target policy, the log importance ratio is the Q-value difference of the token. To first order, the log of a ratio is $$\log \rho \approx \rho - 1$$, and $$\rho - 1 = 0$$ is the classification boundary in the hinge loss view <d-cite key="huang2021neural"></d-cite>. This boundary is thus exactly the zero Q-value difference,

$$
\log \rho \;=\; \rho - 1 \;=\; Q(s_t, a_t) - Q(s_{t-1}, a_{t-1}) \;=\; 0 .
$$

**Thus the importance ratio is the score of a classifier and defines the same boundary, which separates the tokens that raise the probability of success from the tokens that lower it.**

### Outcome reward as token label

Huang et al. established the hinge loss for PPO on a standard MDP, where the advantage varies with $$t$$ and can change sign within a trajectory. Each state-action pair then carries its own label and weight, and the update remains an RL update with temporal credit assignment.

In GRPO, in contrast, every token carries the outcome reward of its response as the label. The per-token hinge loss thus reduces the update to a supervised loss with no temporal credit assignment.

This reduction shows that GRPO can update without a critic, with the single verifier outcome of a response as the label of its tokens, and with the classification boundary at the zero Q-value difference ($$\rho_\theta - 1 = 0$$).

## RLVR as classification-based policy iteration

With the log importance ratio as a Q-value difference, we now express the hinge loss of Huang et al. <d-cite key="huang2021neural"></d-cite> in Q-values. For a policy at the target policy and with the first-order score, the hinge loss of GRPO is

$$
\ell_t \approx \lvert \hat A \rvert \, \max\!\Big(0,\ \varepsilon - z\,\big(Q(s_t, a_t) - Q(s_{t-1}, a_{t-1})\big)\Big).
$$

This loss has the form of classification-based policy iteration <d-cite key="lagoudakis2003rl,lazaric2010cbpi"></d-cite>, a family of methods that update the policy with a classification loss iteratively. For a set of sampled states, these methods estimate the Q-value of each action from rollouts of the current policy. The greedy action becomes the label of the state, and the policy is trained to fit these labels with the classification loss

$$
\ell_{\pi}(s) = \max_{a} Q(s, a) - Q\big(s, \pi(s)\big).
$$

The two updates differ in the estimation of the label. Classification-based policy iteration rolls out every action at a state, and the greedy action is the label. GRPO has one rollout for each response, and the verifier outcome of that response is the label of every token.

We have thus shown that the log importance ratio of the target policy is the Q-value difference of a token, and that the GRPO update is a classifier with the zero Q-value difference as its boundary.


## The effect of RLVR on the CoT

The impact of RLVR on CoTs is debated. One study claims that RLVR implicitly incentivises correct reasoning <d-cite key="wen2025rlvr"></d-cite>, and another shows that outcome rewards do not guarantee causally important reasoning <d-cite key="yu2026outcome"></d-cite>. With the log importance ratios as Q-value differences, we show that the role of a CoT in this RLVR setting is prompt augmentation. The update reinforces everything that correlates with the correctness of the final answer, and it is best viewed as blind to any property beyond this correlation. The same update thus reinforces correct reasoning <d-cite key="wen2025rlvr"></d-cite> and an answer shortcut <d-cite key="yu2026outcome"></d-cite> alike, whenever each raises the probability of success. A CoT is thus not evidence of reasoning, and with this view the two claims hold together.

### CoT: prompt augmentation

Let us consider the role of a CoT $$c = (a_1, \dots, a_T)$$ with respect to the success-conditioned policy $$q^\star$$. The probability of the CoT is the product of the probabilities of its tokens $$a_t$$ at the states $$s_t$$, where $$s_1 = x$$,

$$
q^\star(c \mid x) = \prod_{t=1}^{T} q^\star(a_t \mid s_t), \qquad \pi_{\text{old}}(c \mid x) = \prod_{t=1}^{T} \pi_{\text{old}}(a_t \mid s_t) .
$$

Applying the logarithm, the log importance ratio of the CoT becomes a sum over its tokens,

$$
\log \frac{q^\star(c \mid x)}{\pi_{\text{old}}(c \mid x)} \;=\; \sum_{t=1}^{T} \log \frac{q^\star(a_t \mid s_t)}{\pi_{\text{old}}(a_t \mid s_t)} .
$$

Substituting each log importance ratio with its Q-value difference, the sum becomes

$$
\begin{aligned}
\log \frac{q^\star(c \mid x)}{\pi_{\text{old}}(c \mid x)} \;&=\; {\color{#8a94a3}\enclose{horizontalstrike}{\color{black}{Q(s_{1}, a_{1})}}} &&- V(s_1) \\
&+\; {\color{#8a94a3}\enclose{horizontalstrike}{\color{black}{Q(s_{2}, a_{2})}}} &&- {\color{#8a94a3}\enclose{horizontalstrike}{\color{black}{Q(s_{1}, a_{1})}}} \\
&+\; {\color{#8a94a3}\enclose{horizontalstrike}{\color{black}{Q(s_{3}, a_{3})}}} &&- {\color{#8a94a3}\enclose{horizontalstrike}{\color{black}{Q(s_{2}, a_{2})}}} \\
&\;\;\vdots \\
&+\; Q(s_{T}, a_{T}) &&- {\color{#8a94a3}\enclose{horizontalstrike}{\color{black}{Q(s_{T-1}, a_{T-1})}}} .
\end{aligned}
$$

The sum telescopes: the Q-value of each token cancels with the same Q-value in the line of the next token. Only the last Q-value, $$Q(s_T, a_T)$$, and the first value, $$V(s_1)$$, remain, and they compare the prompt with the CoT to the prompt alone:

$$
\begin{aligned}
\log \frac{q^\star(c \mid x)}{\pi_{\text{old}}(c \mid x)} \;&=\; Q(s_T, a_T) - V(s_1) \\
&=\; \log \Pr(\text{success} \mid x, c) \;-\; \log \Pr(\text{success} \mid x).
\end{aligned}
$$

The CoTs whose ratio of the target to the old policy is above 1 are reinforced, and for them we now obtain the condition

$$
\Pr(\text{success} \mid x, c) \;>\; \Pr(\text{success} \mid x).
$$

This inequality is the prompt augmentation condition from the setting <d-cite key="stechly2025beyond,kambhampati2025position"></d-cite>. The target policy raises the probability of a CoT exactly when the CoT raises the probability of success over the prompt on average. The RLVR update fits the policy to this target with classification updates, using the label alone. It thus selects a CoT by its effect on the probability of the answer, and does not require the CoT to be interpretable to a human reader or to be a valid trace of reasoning.




## Limitations of this view

- **The hinge loss view across iterations.** The labels, the advantage weights and the importance ratios are all defined relative to $$\pi_{\text{old}}$$, and the next update depends on newly sampled responses with a different boundary. The margin now depends on this policy, so over batches a token can be pushed without a bound. The clipping thus bounds a single update and not the training as a whole, and we do not analyse the policy over successive updates.
- **The first step is REINFORCE.** In the first gradient step on a batch, every importance ratio is 1 and the step becomes REINFORCE weighted by the group-relative advantage, the policy gradient with the advantage as the weight.
- **The label is noisy.** The verifier outcome is an unbiased estimate of the probability of success after a token, since it is a true rollout of the policy with no discounting ($$\gamma = 1$$). It is still a single rollout, and not every token of a correct response raises the probability of success. Some tokens can lower it, while the response as a whole improves over the baseline. The outcome label at every token is thus a noisy label.
- **The guarantees of classification-based policy iteration do not apply.** The classic method rolls out every action at a state to estimate its Q-value, and it has guarantees. Here there is one noisy label for each response, and no guarantee carries over.

## Conclusion

**The log importance ratio of the target is the Q-value difference of a token.** We derived this result by building GRPO as iterative self-training upon rejection sampling fine-tuning, with a tilted target that includes the incorrect responses and a hinge loss on the importance ratio as the update.

This result has two implications. First, GRPO fits classification-based policy iteration, where the classifier boundary (zero Q-value difference) separates the tokens that raise the probability of outcome success from the tokens that lower it. Second, a CoT is reinforced as a prompt augmentation, when it raises that probability over the prompt on average, and it is not evidence of reasoning.

With this view of the Q-values in the GRPO update and of its classification loss, we encourage the use of different classification updates toward the use of off-policy rollouts in RLVR <d-cite key="lagoudakis2003rl,lazaric2010cbpi"></d-cite>.


<script>
  // Resize the animated figures to their content height.
  window.addEventListener('message', function (e) {
    var d = e.data;
    if (!d || !d.rlvrFig) return;
    document.querySelectorAll('iframe.rlvr-fig').forEach(function (f) {
      if (f.src.indexOf(d.rlvrFig) > -1) f.style.height = d.h + 'px';
    });
  });
</script>

<style>
  .post .caption, .caption { text-align: center; }
  iframe.rlvr-fig { border: 1px solid #c3cad4; border-radius: 10px; }
</style>
