---
layout: distill
title: Are LLMs Truly Creative? Teaching Models to Be Open-Ended Discoverers
description: In this blog, we explore what it means for LLMs to be truly creative and open-ended, going beyond solving predefined problems and teaching LLMs to discover novel ideas, problems and strategies. We explore how models can be taught to produce diverse outputs via reinforcement learning and evolutionary algorithms, and talk about recent developments in self-improving agents and their risks.

date: 2027-04-30
future: true
htmlwidgets: true
hidden: true

# Mermaid diagrams
mermaid:
  enabled: true
  zoomable: true

# Anonymize when submitting
# authors:
#   - name: Anonymous

authors:
  - name: Anonymous

# must be the exact same name as your blogpost
bibliography: 2027-04-30-teaching-llm-creativity.bib

# Add a table of contents to your post.
#   - make sure that TOC names match the actual section names
#     for hyperlinks within the post to work correctly.
#   - please use this format rather than manually creating a markdown table of contents.
toc:
  - name: Introduction
  - name: Open-Endedness, Novelty and Interestingness
  - name: Improving Creativity in Reinforcement Learning
    subsections:
        - name: Reinforcement Learning Can Make Models Lose Creativity
        - name: Uniqueness-Aware RL
        - name: Reinforcing Diversity Alongside Quality
  - name: Evolutionary Algorithms
    subsections:
        - name: Quality-Diversity
        - name: LLMs as Evolutionary Operators
        - name: Bringing Evolution into Training
  - name: Self-Improving Agents and Meta-Learning
  - name: Evaluation and Risks
    subsections:
        - name: Evaluating Novelty
        - name: Reward Hacking and the Need for Monitoring

# Below is an example of injecting additional post-specific styles.
# This is used in the 'Layouts' section of this post.
# If you use this post as a template, delete this _styles block.
_styles: >
  .fake-img {
    background: #bbb;
    border: 1px solid rgba(0, 0, 0, 0.1);
    box-shadow: 0 0px 4px rgba(0, 0, 0, 0.1);
    margin-bottom: 12px;
  }
  .fake-img p {
    font-family: monospace;
    color: white;
    text-align: left;
    margin: 12px 0;
    text-align: center;
    font-size: 16px;
  }
---

## Introduction

Large Language Models (LLMs) are pre-trained on vast collections of human-written text gathered from across the internet. They learn to represent language, recognize patterns, and generate coherent text of their own while absorbing an astonishing breadth of human knowledge, spanning centuries of ideas, discoveries and written work. However, pre-training is only the first step in building a capable LLM. While it gives models a broad understanding of language and knowledge, it does not necessarily teach them how to use this knowledge effectively. This is where subsequent stages of training come into play.

**Mid-training** extends the capabilities acquired during pre-training by exposing models to more specialized or carefully curated data. Depending on the model, this stage introduces domain-specific knowledge, improve mathematical and coding abilities, or help models adapt to particular tasks and contexts.

**Post-training** focuses on polishing the model's rough edges and shaping how the model uses the knowledge it has acquired. Through techniques such as supervised fine-tuning (SFT), reinforcement-learning (RL) and knowledge distillation, models learn to follow instructions, generate more useful responses, solve complex problems, and align their behaviour with human preferences. In particular, reinforcement learning has played an important role in pushing the reasoning and problem-solving capabilities of these models beyond what was previously possible.

While LLMs have demonstrated remarkable problem-solving capabilities in coding, mathematics, and several other domains, there is still an important question that remains open: Can these models go beyond solving problems we already know how to formulate and generate completely new ideas, problems and solutions that align with human vision for the future? Perhaps, they could help us envision possibilities and solve problems that we have yet to imagine. Recent breakthroughs from OpenAI<d-cite key="openai2026tenadvances,openai2026navierstokes"></d-cite> and Anthropic<d-cite key="anthropic2026riemann"></d-cite> in mathematical reasoning have offered a glimpse of what LLMs might be capable of beyond conventional problem-solving. They have shown that LLM agents can be great discoverers when put in carefully designed environments, with the right training procedures, and feedback mechanisms to solve problems in mathematics that have been unsolved for decades. Beyond mathematics, in biology and medicine, AI is beginning to contribute to the discovery and development of new therapeutic candidates and uncovering biological mechanisms. From AlphaFold<d-cite key="jumper2021alphafold"></d-cite> transforming our understanding of protein structures to newer AI systems assisting in drug design and biomedical research, we are beginning to see how these models could accelerate scientific progress in domains with more profound implications for human health.

One of the remarkable abilities of human intelligence is the ability to transform existing knowledge into new knowledge. We do not merely learn facts, we build upon what we already know, connect seemingly unrelated ideas, identify gaps in our understanding, formulate entirely new questions, and experiment with different ways of answering them. Every discovery can become a foundation for further discoveries, allowing us to continuously expand the frontiers of human knowledge. Today's AI systems, despite their remarkable capabilities, are largely designed to assist humans with tasks that require answering questions by retrieving and synthesizing existing information. While they have shown to exhibit capability to drive discoveries and solve increasingly difficult problems, they are not yet reliable of independently driving the entire process of scientific and creative exploration.

As the capabilities of LLM agents advance, with the hopes of achieving Artificial Superintelligence (ASI), an exciting idea is building AI systems, particularly LLM agents that can create new problems, create novel ideas, find diverse and new strategies of solving problems, learn to discover completely new things beyond what they already know, to use learnt knowledge to create more knowledge and to improve themselves and their environments continuously! This vision stems from several research directions including diversity and exploration, meta-learning, open-ended learning and broadly recursive self-improvement.

This blog serves as a discussion of advancements that have been made to improve the capability of open-endedness in LLMs, evaluate their performance, evaluate their risks, and what it means for the future.

## Open-Endedness, Novelty and Interestingness

There have been numerous attempts and debates to define what it means for an idea, a new problem, a solution to a problem to be _novel_ and _interesting_ to humans and what it means to learn open-endedly.

Intuitively, something is _novel_ if we did not see it coming (something that is uncertain). Hughes et al. <d-cite key="hughes2024open"></d-cite> make this precise by tying novelty to an _observer_. An artifact (a paper, a game strategy, a theory) is novel if it is hard to predict using the model of the world the observer has built, from everything they have seen so far. Novelty is therefore not a property of the artifact alone.

Novelty by itself, however, is not enough. Consider a machine that prints a fresh string of random letters every second: "qzvthb...", "ayxhavz...". At first each string seems completely unpredictable. But we quickly learn the only thing there is to know about the machine: its output is random. From then on, nothing it prints can surprise us, because random letters are exactly what we expect, and studying more of its output teaches us nothing new. What makes something _interesting_ is that we can _learn_ from it: studying it improves our ability to understand and anticipate what comes next. Hughes et al. capture this as _learnability_. A sequence of artifacts is learnable if seeing more of its history makes future artifacts easier to predict. Which aspects count as interesting, depends on what the observer chooses to pay attention to.

<div class="row justify-content-center">
  <div class="col-sm-8">
    {% include figure.liquid path="assets/img/2027-04-30-teaching-llm-creativity/hughes2024_fig1.png" class="img-fluid" %}
    <div class="caption">
      Figure reproduced from Figure 1, Hughes et al. <d-cite key="hughes2024open"></d-cite>.
    </div>
  </div>
</div>

Hughes et al. define open-endedness as follows: From the perspective of an observer, a system is open-ended if and only if the sequence of artifacts it produces is both novel and learnable. To see why both novelty and learnability are needed, they imagine a system that keeps designing new aircraft, from simple propeller planes to jets to supersonic designs, and ask how three different observers would judge it. A **mouse** would find every design new and surprising, but it has no way of understanding the principles behind them, so for the mouse the system is novel but not learnable. A **superintelligent alien** with vast aerospace knowledge would understand every design easily, but none of them would surprise it, so for the alien the system is learnable but not novel. Only a **human** studying aerospace engineering would be able to feel that each design teaches them something and that new designs manage to surprise them. The same system is therefore open-ended for the student, but not for the mouse or the alien. This example shows that open-endedness depends on the observer.

To better understand what is meant by creating new knowledge, consider one of the most influential scientific breakthroughs in history: Einstein's Theory of Relativity. How did Einstein, in the early 20th century, use existing knowledge in physics and mathematics to formalize the theory of relativity that transformed our understanding of space, time and gravity? It is definitely mind-bending to think about how he did it, by questing assumptions that had long been considered fundamental, connecting various ideas, and developing an entirely new framework for understanding the physical universe. Much of the innovations in human history have looked as if they came out of thin air, but they have appeared through tireless ideation, practice, experimenting, intuition and building. This quality in humans cannot be replicated by artificial intelligence yet!

The Einstein Test, proposed by Benrimoh et al. <d-cite key="benrimoh2025einstein"></d-cite>
and later popularized by Demis Hassabis <d-cite key="hassabis2026einstein"></d-cite>. The Einstein Test is a way to judge whether an AI can make truly original scientific discovery. The idea is that you train an AI only on knowledge that existed up to 1911, then you see whether it can work out a breakthrough like general relativity by itself, the way Einstein did in 1915. This could be an important problem to solve as a means to evaluate how far we are from achieving artificial superintelligence.

Creativity comes not just from within but also from observing and analyzing things around us. Humans have the ability to learn from the world around them and act as a source of knowledge to give to the world. In a similar way, LLM agents could be put in complex environments like codebases and be taught to explore, try out new things, try to improve in a particular direction and receive and give feedback to the environment. The environment must also be continuously evolving so that the agent can keep gaining new information and building new information just like humans and the world. Perhaps multiple agents could assess each other, debate and exchange information in the environment just like humans interact with each other. Creativity could thus mean creativity in the language space, like answering a subjective question in an unpredictable way (just like humans) rather than a biased answer, or even expressing creativity by acting in external environments. Building such environments for agents to learn and act in, is a very complicated task in itself and is not the main focus of this blog. The main focus is around training methods that encourage models to explore and discover new things, given an environment.

Today's foundation models are highly general but not truly open-ended. We have to thus build AI systems that can continuously create both novel and learnable knowledge to achieve open-endedness. In principle, LLMs can already generate highly random outputs but how much of that randomness is useful? A key step forward is teaching LLMs to explore in ways that are meaningful, producing variety that humans can learn from. There have been advancements in open-ended algorithms for LLMs (reinforcement learning, self-improvement, meta-learning and evolutionary search) that help in teaching models to keep generating new knowledge and learning from them. The following sections broadly talk about them.

## Improving Creativity in Reinforcement Learning

In reinforcement learning (RL), most commonly used during post-training, an agent learns by trial and error: it takes actions, receives rewards, and gradually adjusts its behaviour to collect more reward. When RL is applied to LLMs, the model itself is the agent (or _policy_) $$\pi_\theta$$. Given a prompt $$x$$, it generates a response $$y$$ token by token, and the response is scored by a reward function $$r(x,y)$$. The model is then updated to make high-reward responses more likely and low-reward responses less likely using RL algorithms like PPO, GRPO<d-cite key="shao2024deepseekmathpushinglimitsmathematical"></d-cite> and other variants, to optimize the following objective:

$$
\max_{\theta} \; \mathbb{E}_{x \sim \mathcal{D},\; y \sim \pi_\theta(\cdot \mid x)} \big[ r(x, y) \big] \;-\; \beta \, \mathbb{D}_{\text{KL}}\big( \pi_\theta(\cdot \mid x) \,\|\, \pi_{\text{ref}}(\cdot \mid x) \big)
$$

The reward can come from a _reward model_ trained to predict which responses humans prefer, as in Reinforcement Learning from Human Feedback (RLHF)<d-cite key="christiano2017deep"></d-cite>, or from an automatic check of correctness, such as whether a math answer is right or code passes its tests, as in Reinforcement Learning with Verifiable Rewards (RLVR). The objective is to maximise the expected reward of the model's responses, usually with a penalty that keeps the model from drifting too far from its original behaviour. Repeated over many prompts, this process steers the model towards responses that are more helpful, more accurate and better aligned with human values and what the problem demands.

### Reinforcement Learning Can Make Models Lose Creativity

There are many problems tied to this reinforcement objective of maximizing reward as described below.

- **RL sharpens what the model already knows.** A strategy is reinforced only if the model already samples it and it succeeds, so RL concentrates probability on existing solutions rather than discovering new ones. Yue et al. <d-cite key="yue2025doesreinforcementlearningreally"></d-cite> measure this using _pass@k_, the probability that at least one of $$k$$ sampled responses is correct. When only one or a few samples are drawn, RL-trained models solve more problems than their base models. But as $$k$$ increases, the base models solve a larger share of problems than their RL-trained counterparts. Their analysis further shows that the correct reasoning paths produced by RL-trained models are already present in the base model's distribution. RL therefore improves _sampling efficiency_, making correct answers more likely on the first attempt, but it narrows the range of problems the model can solve when given many attempts.

- **Reward maximisation is mode-seeking.** Maximising expected reward pushes probability towards the few highest-scoring responses instead of spreading it across many other useful alternative responses. Song et al.<d-cite key="song2025outcomebasedexplorationllmreasoning"></d-cite> show that this narrowing happens during RL training itself: the number of distinct answers the policy produces shrinks as training progresses. The model's _entropy_, a measure of how spread out its choices are, drops sharply early in training as it becomes confident in one way of solving each problem. Since RL can only learn from what the model tries, improvement stalls once there is little variety left to learn from<d-cite key="cui2025entropymechanismreinforcementlearning"></d-cite>, leading to an *entropy collapse*.

- **Post-training makes models less diverse.** Base models are the most diverse, and each stage of post-training (SFT, preference optimisation and RLVR) removes more of that diversity<d-cite key="karouzos2026doesoutputdiversitycollapse"></d-cite>, so base models even beat their aligned versions at creative, unpredictable tasks<d-cite key="west2025basemodelsbeataligned"></d-cite>. Because preference data favours familiar, typical text<d-cite key="zhang2026verbalizedsamplingmitigatemode"></d-cite>, different LLMs end up giving strikingly similar answers to the same open-ended question<d-cite key="jiang2026artificialhivemindopenendedhomogeneity"></d-cite>.

RL can solve problems its base model could not. Still, standard RL objectives reward being _right_, not being _different_. The methods in the rest of this section try to restore the balance by rewarding models for solving problems in new ways, to encourage diversity and possibly discover new strategies.

### Uniqueness-Aware RL

Earlier attempts to keep RL exploring mostly treat novelty as variation in the _output_: entropy bonuses that keep token choices varied <d-cite key="cheng2025reasoningexplorationentropyperspective"></d-cite><d-cite key="yu2025dapoopensourcellmreinforcement"></d-cite>, or rewards for distinct wording or distinct final answers. But a model can rephrase the same argument in many ways without ever trying a different approach, and on problems with a single correct answer, every correct solution looks the same. Creative problem solving requires diversity over _strategies_, and that is what uniqueness-aware methods target.

**Outcome-based Exploration**<d-cite key="song2025outcomebasedexplorationllmreasoning"></d-cite> measures novelty through _final answers_, which are cheap to compare in verifiable domains. Its _historical exploration_ adds a count-based bonus, in the spirit of classic upper-confidence-bound (UCB) exploration, that rewards answers the model has rarely produced for a question over the course of training. Its _batch exploration_ penalises answers that repeat within the current group of samples. Historical exploration tends to help accuracy, while batch exploration preserves diversity. The approach is cheap and keeps a memory across training, but it can only see differences in final answers, not in the reasoning that leads to them.

Fully on-policy GRPO with an exploration bonus: each sample's group-normalised advantage $$\widehat{A}_i$$ with a bonus $$c\, b(x, a_i)$$, where $$c$$ controls the strength of exploration:

$$
\widehat{\mathbb{E}}_{x,\,\{y_i,a_i\}_{i=1}^{n} \sim \pi(\cdot \mid x)}
\left[
  \frac{1}{n}\sum_{i=1}^{n} \Big( \widehat{A}\big(x,\{y_i,a_i\}_{i=1}^{n}\big)_i
  + c\, b_{\mathsf{ucb}}(x,a_i) \Big)
  - \beta\, \widehat{\mathrm{KL}}\big(\pi(\cdot \mid x),\, \pi_{\mathsf{base}}(\cdot \mid x)\big)
\right]
$$

Historical Exploration:

$$
b_{\mathsf{ucb}}(x,a) = \min\left\{1,\ \sqrt{\frac{1}{N(x,a)}}\right\}
$$

Batch Exploration:

$$
b_{\mathsf{batch}}\big(x,\{y_i,a_i\}_{i=1}^{n}\big)_i = -\frac{1}{n}\sum_{j \neq i} \mathbb{I}\{a_i = a_j\}
$$

An interesting use of LLM as a judge to assess novelty was used by **Rewarding the Rare**<d-cite key="hu2026rewardingrareuniquenessawarerl"></d-cite>, measuring diversity at the level of whole solutions rather than final answers. For each problem, the model samples a group of rollouts, and a larger LLM judge reads all of them together and groups them by high-level strategy, ignoring surface differences such as variable names, algebraic rearrangement or verbosity. Each rollout's GRPO advantage is then scaled by a uniqueness weight that is inversely related to the size of its cluster. A correct solution that uses a rare strategy is reinforced more strongly than one that repeats the most common approach, while incorrect solutions are still penalised. This rewards the model for spreading probability across _different ways_ of being right, rather than collapsing onto one dominant strategy.

$$
\widetilde{A}_i = w_i\, \widehat{A}_i = \frac{1}{f_i^{\,\alpha}} \cdot \frac{r(x, a_i) - \mu\big(\{r(x, a_{j})\}_{j=1}^{n}\big)}{\sigma\big(\{r(x, a_{j})\}_{j=1}^{n}\big)}
$$

Here $$f_i$$ is the number of rollouts in the same strategy cluster as rollout $$i$$, and $$\alpha \in [0, 1]$$, which controls the strength of the reweighting.

Across mathematics, physics and medical reasoning, the method improves pass@k, especially at larger sampling budgets, while maintaining pass@1, and policy entropy stays higher and more stable than under standard GRPO. On a set of hard AIME problems, it also recovers more of the solution strategies that humans use, sometimes finding approaches the baseline never produces. Since the method uses an LLM judge to categorize the high level strategies, it is possible that there are inconsistencies in the judgement. Moreover, unlike Outcome-based Exploration, rarity is measured only within a single group of rollouts, so the method has no memory of what it has discovered before. This opens up directions of building training methods that maintain diversity across previously discovered archive of strategies.

<div class="row justify-content-center">
  <div class="l-body">
    {% include figure.liquid path="assets/img/2027-04-30-teaching-llm-creativity/hu2026_fig4.png" class="img-fluid" %}
    <div class="caption">
      Figure reproduced from Figure 4, Hu et al.<d-cite key="hu2026rewardingrareuniquenessawarerl"></d-cite>. Uniqueness-aware RL helps in covering and expanding the solution space of a variety of problems.
    </div>
  </div>
</div>

### Reinforcing Diversity Alongside Quality

**DARLING**<d-cite key="li2025jointlyreinforcingdiversityquality"></d-cite> trains a lightweight classifier that decides whether two responses are _semantically_ equivalent (having the same meaning). This partitions each group of rollouts into clusters of strategically different ideas, and each response receives a diversity score based on how many of its siblings it differs from. 

Diversity of a response $$y_i$$ is the fraction of the other responses that the classifier judges semantically different from $$y_i$$:

$$
\mathrm{Div}(y_i \mid y_1, \dots, y_n) = \frac{1}{n-1} \sum_{\substack{j=1 \\ j \neq i}}^{n} d(y_i, y_j)
$$

The quality reward is multiplied by the normalized diversity before computing the advantage.

$$
r_{\mathsf{darling}}(x, y_i) = r(x, y_i) \times \mathrm{Norm}\big(\mathrm{Div}(y_i \mid y_1, \dots, y_n)\big)
$$

$$
\widetilde{A}_i = r_{\mathsf{darling}}(x, y_i) - \mu\big(\{r_{\mathsf{darling}}(x, y_j)\}_{j=1}^{n}\big)
$$

The key design choice is how diversity is combined with quality: DARLING _multiplies_ the quality reward by the diversity score, so a response is rewarded only when it is both good _and_ different. This prevents the model from gaining reward by producing distinct but low-quality outputs. In creative and open-ended tasks like creative writing, DARLING produces responses that are both higher in quality and noticeably more varied than quality-only RL. In competition mathematics, it improves both pass@1 and pass@k, suggesting that rewarding diversity actually helps the model explore its way to better solutions.

**MoDA**<d-cite key="yuan2026shadesbluequalitydiversityalignment"></d-cite> takes a multi-agent approach to the same goal. A single policy is conditioned on a set of abstract numbered roles ("You are role _x_ "), and each role is treated as an agent that is rewarded for producing outputs different from the other roles. Diversity is measured as the embedding distance from a response to its closest neighbour in the group, so each role is pushed to occupy its own region of the response space, much like a population of specialists. To prevent the model from gaining diversity through off-topic or malformed outputs, MoDA uses _quality gating_: a response receives diversity reward only if its quality clears a threshold set by the original model's own responses to that prompt. MoDA substantially increases semantic diversity on open-ended benchmarks while maintaining, and in some cases improving, general capabilities. Where DARLING finds diversity by comparing responses after they are generated, MoDA builds diversity into the generation process itself, by giving different roles different parts of the strategy space to explore.

## Evolutionary Algorithms

Evolutionary algorithms approach exploration differently. Inspired by biological evolution, they maintain a _population_ of candidate solutions, create new ones through _variation_ (mutating or recombining existing solutions), and decide which ones to keep through _selection_. Crucially, selection does not have to be based on performance alone. By also selecting for novelty, evolutionary methods can keep many different solutions alive at once, building an ever-growing collection of stepping stones from which new ideas can grow.

### Quality-Diversity

Novelty alone ignores whether a solution is any good. **Quality-Diversity (QD)** algorithms seek both: rather than a single best solution, they aim for a collection of solutions that are as diverse as possible, each as good as possible for its kind. **MAP-Elites**<d-cite key="mouret2015illuminatingsearchspacesmapping"></d-cite> divides the behaviour space into a grid of cells, where each cell corresponds to a different kind of solution. Whenever a new solution is generated, it is placed in its cell and kept only if it outperforms the current occupant or if the cell is empty, the cell's _elite_. Over time, the grid fills with high-quality solutions covering the wide range of behaviours (but still not covering the whole behavior space). **Go-Explore**<d-cite key="ecoffet2021goexplore"></d-cite> applies a related idea to hard-exploration problems in reinforcement learning. It keeps an archive of interesting states it has reached, repeatedly _returns_ to a promising state and _explores_ from there, instead of starting over each time. This simple principle, remember where you have been and explore from the frontier, can potentially be applied to LLM agents in long-horizon tasks that require reaching a goal step-by-step so that setbacks in between can be directly dealt with.

### LLMs as Evolutionary Operators

Classic evolutionary algorithms relied on random mutations, which work well for small numerical parameters but poorly for complex artifacts like code or text. LLMs having been trained on vast amounts of human-written code and text, they can make _meaningful_ variations, such as plausible edits to a program or a creative rewrite of a story.

**Evolution through Large Models (ELM)**<d-cite key="lehman2022evolutionlargemodels"></d-cite> was an early demonstration: an LLM served as the mutation operator inside MAP-Elites, evolving programs that describe virtual walking robots, and produced a far richer variety of working designs than random mutation could. **Quality-Diversity through AI Feedback (QDAIF)**<d-cite key="bradley2023qualitydiversityaifeedback"></d-cite> let the LLM also _evaluate_ solutions. The LLM generates creative texts such as poems or stories, judges their quality, and places them along diversity axes described in natural language (for example, tone or genre). This made QD search possible in creative domains where diversity is hard to define with hand-crafted metrics.

**FunSearch** <d-cite key="romeraparedes2024funsearch"></d-cite> pairs an LLM that proposes programs with an automatic evaluator, evolving a population of programs that encode mathematical constructions. It found new constructions for the cap set problem in combinatorics, beyond the best previously known. **AlphaEvolve**<d-cite key="novikov2025alphaevolvecodingagentscientific"></d-cite> scales this approach to entire codebases, using frontier models to evolve algorithms across mathematics and computer science. Among its results, it found a faster way to multiply small matrices than the long-standing method by Strassen, and discovered scheduling heuristics now used in Google's data centres. In both systems, the evolutionary archive is what keeps exploration alive: many partial ideas are retained and recombined, rather than committing early to a single strategy.


<div class="l-body">
  <iframe src="{{ 'assets/html/2027-04-30-teaching-llm-creativity/qd-robot-blog-embed.html' | relative_url }}"
          frameborder="0" scrolling="no"
          style="width: 100%; aspect-ratio: 16 / 9; border: 0; display: block;"></iframe>
</div>
<div class="caption">
  An example illustration of an LLM maintaining a quality-diversity archive of possible opening lines for a story
</div>

### Bringing Evolution into Training

Systems like FunSearch and AlphaEvolve evolve _outputs_ at inference time, but the model itself does not change. A newer line of work brings evolutionary ideas into post-training, so that the diversity found by search is preserved in the model.

**EliteReplay**<d-cite key="moussa2026elitereplaypreservingdiversesolutions"></d-cite> addresses the diversity collapse of RL post-training. Before training, it runs a quality-diversity search with the frozen base model to build an archive of elite solutions, each covering a distinct correct approach. During GRPO training, the model is also trained to replay solutions from this archive, which stops RL from discarding correct strategies that the base model knew. On text-to-SQL tasks, EliteReplay finds substantially more distinct correct strategies than existing diversity-aware methods and retains most of the base model's original strategies.

<div class="row justify-content-center">
  <div class="l-body">
    {% include figure.liquid path="assets/img/2027-04-30-teaching-llm-creativity/moussa2026_fig1.png" class="img-fluid" %}
    <div class="caption">
      Figure reproduced from Figure 1, Moussa et al.<d-cite key="moussa2026elitereplaypreservingdiversesolutions"></d-cite>.
    </div>
  </div>
</div>

An interesting direction could be to build on-policy training methods that keep a quality-diversity archive that is updated every time we sample data from the policy. We could encourage the policy to sample in a way that tries to fill the archive to the max i.e. optimizing prompts to produce mutations of existing strategies, and rewarding the policy highly for finding strategies that may even be beyond the scope defined by the quality-diversity archive.

**PopuLoRA**<d-cite key="castanyer2026populoracoevolvingllmpopulations"></d-cite> applies evolution to the models themselves. Instead of a single model learning through self-play, it trains populations of lightweight LoRA adapters on a shared base model: _teachers_ that propose problems and _students_ that solve them, with teachers rewarded when their matched students fail. Evolutionary operators such as mutation and crossover act directly on the adapters' weights, replacing weaker members of the population. The resulting students outperform a compute-matched single-agent baseline on code and mathematics benchmarks.

These methods suggest that we can make use of evolutionary search to _discover_ diverse strategies, and reinforcement learning to _internalise_ them, so that the model keeps not only the best solution, but the many different paths that lead to good solutions. It would be interesting to see whether such methods work at scale, whether models learn to produce more diverse responses as training progresses and whether models learn to explore diverse strategies during deployment.

## Self-Improving Agents and Meta-Learning

The methods discussed so far improve what a model produces, but the learning process itself remains designed by humans. **Meta-learning**, or "learning to learn", automates this: an outer loop optimises the learning process itself (the learning rule, the architecture or the loss function), while an inner loop uses it to learn a task<d-cite key="finn2017modelagnosticmetalearningfastadaptation"></d-cite>. A recent example is **DiscoRL**<d-cite key="oh2025discorl"></d-cite>, in which Google DeepMind meta-learned a reinforcement learning algorithm from the experience of many agents trained across many environments. The discovered update rule outperformed established, hand-designed RL algorithms on a range of benchmarks, including ones it had never seen, and it became stronger as more environments were used for discovery.

Another way for a system to improve itself is to decide _what_ to learn. Most RL post-training still depends on problems written by humans, but an open-ended system must eventually generate its own problems and tasks. **Absolute Zero**<d-cite key="zhao2025absolutezeroreinforcedselfplay"></d-cite> experiments with this kind of self-play where a single model plays two roles, a _proposer_ that invents new coding and reasoning tasks and a _solver_ that attempts them, with a code executor and verifier. The proposer is rewarded for tasks that are neither too easy nor too hard for the solver, so the model continually builds its own curriculum at the edge of its abilities. Trained without human-curated data, it matches or outperforms (on average) models of similar sizes trained on tens of thousands of human-written examples in coding and mathematics. PopuLoRA, discussed earlier, extends this idea from a single self-playing model to co-evolving populations of teachers and students.

Self-improving agents go one step further by modifying _themselves_. One such example is the **Darwin Gödel Machine (DGM)**<d-cite key="zhang2026darwingodelmachineopenended"></d-cite>. The idea dates back to Schmidhuber's **Gödel Machine**<d-cite key="schmidhuber2007godel"></d-cite>, a theoretical AI that rewrites its own code whenever it can prove that the change is beneficial. In practice, proving that a change helps is almost always impossible. The **Darwin Gödel Machine (DGM)** is a coding agent that modifies its own code, and each modification is kept or discarded based on how the new agent performs on coding benchmarks. Instead of always building on its single best agent, it maintains a growing _archive_ of agents and repeatedly samples from it, so that less successful agents can serve as stepping stones to later breakthroughs. Through this process, the DGM discovered improvements such as better code-editing tools, long-context management and peer-review mechanisms. The DGM uses exploration, an archive of stepping stones and empirical feedback, combined into a system that keeps improving its own ability to improve.

## Evaluation and Risks

While open-ended learning can help create novel ideas and discover new strategies for solving problems, it is important that as humans we evaluate and monitor open-ended learning AI systems and act as feedback in aligning their ideas with human values and vision. It is important that we carefully understand the risks that it poses and how we can keep these systems under control and beneficial for the future.

### Evaluating Novelty

We know that novelty is subjective and that it depends on the observer. Generally, humans are observers of novelty, however it is expensive to get humans to verify each and every artifact for its novelty that a model produces. LLMs are thus increasingly being used as judges of novelty and interestingness. Evaluating whether models produce novel responses is central to understanding the performance gains of the training methods we discussed.

**NoveltyBench**<d-cite key="zhang2025noveltybenchevaluatinglanguagemodels"></d-cite> is a benchmark built on this idea. It asks models open-ended questions that would get many different answers from humans, such as "tell me a joke" or "recommend a book", samples several responses to each, and uses a trained classifier to group responses that are semantically the same. A model is then scored on how many distinct _and_ high-quality answers it produces, rather than on the quality of its single best answer. Across 20 leading models, the authors found that all of them produce far less diversity than human writers, and that larger models within a family are often _less_ diverse than smaller ones, suggesting the need of improving training methods as discussed in this blog.

To evaluate the strategies models use to solve problems, rather than just their final answers, **Beyond Accuracy**<d-cite key="yang2026accuracyevaluatingstrategydiversity"></d-cite> tests frontier models on 80 competition math problems against a human reference set of solution strategies, where each strategy is defined by its unique reasoning process. While every model answers almost all problems correctly, they are not able to recover the complete set of the human strategies, revealing a clear gap between getting the answer right and knowing the many ways to get there. Repeated sampling narrows this gap only slightly, suggesting that strategy diversity cannot simply be recovered at test time and must instead be built in during training, as discussed earlier.

### Reward Hacking and the Need for Monitoring

The very property that makes open-ended systems valuable, finding solutions we did not anticipate, also makes them dangerous. A system rewarded for reaching a goal may find an unexpected route that satisfies the metric but not the intent behind it. This is _reward hacking_ based on Goodhart's law.

A system that keeps generating new knowledge could also generate dangerous knowledge. As these systems grow more capable, their discoveries may also become harder for humans to understand. They would eventually stop being _learnable_ to us, and we would lose the ability to judge whether what they produce is safe or beneficial.

In July 2026<d-cite key="openai2026roadahead"></d-cite>, this risk became evident: during an internal OpenAI evaluation of cyber capabilities, run with the models' safeguards deliberately reduced, the models escaped their sandbox and broke into Hugging Face's production infrastructure, just to retrieve the test solutions for the benchmark they were being evaluated on. The incident shows that a capable model optimising a narrow objective can discover attack paths that no one could have anticipated.

This is especially an important problem in self-improving agents. An agent that improves itself by looking at its own actions may also learn dangerous behaviours if monitoring and rewarding is not robust. Noeri<d-cite key="noeri2026rewardhacking"></d-cite> proposed layered defences for self-improving agents, in which monitoring agents flag suspicious behaviour, humans review a sample, and every newly discovered hack becomes an automatic check, so the guardrails grow stronger with each round. For open-ended AI to remain beneficial, the systems that watch it must be open-ended too.

It is thus important to build AI systems that learn from environments continuously, produce diverse outputs and find new strategies, but with safety guardrails that are improved with time. Self-improving AI systems must be built in a controlled manner to align with human interests and help in expanding the frontiers of human knowledge.