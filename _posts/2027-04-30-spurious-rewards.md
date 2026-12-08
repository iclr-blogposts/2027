---
layout: distill
title: Lessons Learned from Spurious Rewards under GRPO
description: In this post we examine the strange phenomenon of why post-training accuracy can improve despite using completely random rewards under Group Relative Policy Optimisation (GRPO). We develop the intuition and discuss the mathematical derivation behind why this is the case, revealing the biases latent within the GRPO algorithm in the process. We show that Spurious Rewards provide motivation for running the appropriate random controls in future work and taking a closer look at the algorithms we perhaps take for granted as unbiased; we conclude with the key lessons to be learned from the odd case of Spurious Rewards, discussing the future research directions of this novelty and what it means for practitioners moving forward in the field of RL as a whole.
date: 2027-04-30
future: true
htmlwidgets: true
hidden: true

# The Curious Case of Spurious Rewards or Why do Random Rewards Improve Performance Under GRPO?
#  Lessons Learned from Spurious Rewards under GRPO



# Mermaid diagrams
mermaid:
  enabled: true
  zoomable: true

# ## Anonymize when submitting
# authors:
#   - name: Anonymous

authors:
  - name: Anonymous
    # url: "https://en.wikipedia.org/wiki/Albert_Einstein"
    # affiliations:
    #   name: IAS, Princeton

# must be the exact same name as your blogpost
bibliography: 2027-04-30-spurious-rewards.bib

# Add a table of contents to your post.
#   - make sure that TOC names match the actual section names
#     for hyperlinks within the post to work correctly.
#   - please use this format rather than manually creating a markdown table of contents.
toc:
  - name: Why bother with Spurious Rewards?
    subsections:
      - name: In this post
  - name: Motivating example of puppy training
    subsections:
      - name: Expected outcomes
      - name: Real world motivations from behavioural psychology
  - name: Uncovering the mathematics of why random rewards improve performance
    subsections:
    - name: Recapitulating the GRPO algorithm
    - name: The clipping term
    - name: Deriving the gradient update
  - name: The relationship to entropy
  - name: Extending Spurious Rewards beyond mathematical reasoning
    subsections:
      - name: Inspecting the prior
      - name: A note on clipping
  - name: But what about contamination?
  - name: Further curiosities of one-shot random rewards
  - name: Other GRPO biases to read up on
  - name: Future directions
  - name: Key takeaways
  - name: Acknowledgements
  - name: Citation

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

<a id="intro"></a>
# Why bother with Spurious Rewards?

> **Spurious Rewards**: Rewards with no positive correlation with the ground-truth output

<!-- >  **Group Relative Policy Optimisation (GRPO)**:  A ubiquitous post-training algorithm used to specialise LLMs for particular tasks -->

**TLDR**: In this post we discuss why training with completely random rewards under GRPO can improve post-training performance. The main reason behind this is the *clipping bias* within the GRPO algorithm that introduces an asymmetric gradient update depending on the initial probability of the token. High probability tokens are more likely to receive a positive gradient update on average during training; conversely low probability tokens are more likely to receive a negative update. Over training this redistributes probability mass towards tokens with high probabilities under the model's prior distribution, thereby sharpening said prior, in turn leading to improved performance in cases where the prior was strong to begin with. This phenomenon has clear implications for fair evaluations: if I can improve performance with completely random rewards, how do I know whether my GRPO variant is really improving training, or whether the performance gain was *free to begin with*? 


{% include figure.liquid path="assets/img/2027-04-30-spurious-rewards/gsm8k_random_vs_gt.jpg" class="img-fluid" caption="Random reward vs ground truth performance on the Grade School Math 8k (GSM8k) mathematical reasoning dataset across models. The difference between ground truth and random reward performance varies across models, indicating differences in the strength of the model prior."%}
 

Upon first hearing that Spurious Rewards can improve post-training under Group Relative Policy Optimisation (GRPO), alarm bells might start ringing for the ML practitioner. The whole idea is counter-intuitive: how can a model improve when its reward signal contains no information about whether its outputs are correct? 

<!-- The unintuitive nature of Spurious Rewards is precisely what makes them interesting, as are their underlying mathematical motivations. They serve as an example of a novel and creative avenue of research from which we can glean some key takeaways and lessons moving forward in our own pursuits, whether it be in the field of RL or otherwise.  -->

Spurious Rewards under GRPO have up until now received little attention in the literature, with only a handful of recent papers investigating the phenomenon <d-cite key="chen2026explorationvsexploitationrethinking"> </d-cite> <d-cite key="shao2026spuriousrewardsrethinkingtraining"> </d-cite> <d-cite key="park2026cliplowincreasesentropycliphigh"> </d-cite>. I believe however that the subject is fascinating and highly useful for gaining a deeper understanding of GRPO and identifying algorithmic bias as a whole, hence my writing this blog post. For practitioners evaluating LLM post-training approaches, it can be particularly useful in helping to understand *where* performance gains are coming from and what signals are driving meaningful learning during model training. 

<!-- The asymmetries in Spurious Reward gains between model families<d-footnote><i>Qwen2.5-Math</i> notably shows greater and more consistent Spurious Reward gains compared to other families such as Llama in the prior literature <d-cite key="chen2026explorationvsexploitationrethinking"> </d-cite> <d-cite key="shao2026spuriousrewardsrethinkingtraining"> </d-cite> </d-footnote> raise further questions for future research. -->

{% include figure.liquid path="assets/img/2027-04-30-spurious-rewards/random_rewards_example.jpg" class="img-fluid" caption="An example of spurious rewards: a <strong>random reward</strong> drawn from a Bernoulli distribution with equal probability of receiving the reward or not ($\gamma = 0.5$)." %}

**The key lesson to be learned from Spurious Rewards** holds for ML researchers regardless of their field, namely that we should ***run the appropriate experimental controls***, even if they may seem pointless or silly at first. Between the release of the GRPO paper on arxiv by DeepSeek in February 2024 <d-cite key="shao2024deepseekmathpushinglimitsmathematical"> </d-cite> up until the first Spurious Rewards paper in June 2025 <d-cite key="shao2026spuriousrewardsrethinkingtraining"> </d-cite>, a random reward control condition on GRPO went unreported in the public domain. For a field as fast-moving as machine learning this may not seem unreasonable; as I will go on to discuss however, running such a control would be standard operating procedure in other scientific disciplines. As such the phenomenon of Spurious Rewards serves to motivate ML practitioners and researchers towards more rigorous model evaluations and experimental controls generally, lest we miss some bias latent within our approach that in hindsight may appear trivial to uncover.


## In this post
> <u><strong>Key sections & contributions</strong></u> <br> <br>
> The main contribution of this post is a comprehensive overview of Spurious Rewards: why they work, findings from the prior literature, and the key takeaways going forward.
> 1. A step-by-step mathematical derivation of the algorithmic bias driving Spurious Reward improvement [$$ \rightarrow $$](#derivation)  
> 2. Experimental results extending random-reward GRPO performance gains from mathematical reasoning tasks to Python programming problems [$$ \rightarrow $$](#results)
> 3. An investigation into the effects of Spurious Rewards on entropy, with visualisations of entropy distributions before and after training [$$ \rightarrow $$](#entropy)
> 4. New one-shot random-reward results demonstrating the Spurious Reward effect on a limited number of training examples [$$ \rightarrow $$](#one-shot)


Throughout this post we're going to try and develop an intuition for why things are happening in our model before we look through the mathematics or proof behind it. In this way I hope to encourage practitioners to question the fundamentals of their approaches: ***how and what exactly is my model learning here?*** Is my GRPO modification providing a new learning signal, or am I simply sharpening my model's prior? Our goal is thus to develop the key considerations that one may need in order to identify forms of algorithmic bias and investigate unintuitive dynamics within our own research. Without further ado then, let's begin our investigation. To get us started with building some intuition behind Spurious Rewards let's start with a simple motivating example: dog training.



<a id="puppy"></a>

# Motivating example of Puppy training
<!-- We can get a sense of why the Spurious Rewards behaviour occurs in our language models by first considering a real world example of learning and the behaviour we might expect to observe. Consider the following scenario: -->

Before we look at Large Language Models (LLMs), let's first consider a real world example of learning and the behaviour we could expect to observe under Spurious Rewards, in order to develop some intuition as to what might be going on in our LLM. 

**Consider the following scenario**:
You are training your puppy. The puppy has 2 possible actions,
1. Pee on your carpet,
2. Pee outside.

**The goal is to train the puppy to go outside**, not on your carpet. Before training, the puppy makes either action with some unknown probabilities $$p(\mathrm{carpet})$$ and $$p(\mathrm{outside})$$, which are not equally weighted, $$p(\mathrm{carpet}) \neq p(\mathrm{outside})$$.

<!-- an equal probability

$$p(\mathrm{carpet}) = p(\mathrm{outside}) = 0.50$$. -->

During training you reward or punish the puppy over a number of trials after it takes a given action by giving it either:

<ol type="a">
 <li>A treat,</li>
 <li>A stern telling off.</li>
</ol>


**Question**: What behaviour, or *policy* would the puppy learn if you gave it completely random rewards, totally independent of its actions, i.e. $$p(\mathrm{reward}) = p(\mathrm{punishment}) = 0.5$$?

 


## Expected outcomes

**Outcome #1**: Our intuition may be that the puppy would learn ... nothing! Whatever prior the puppy had over the set of actions would be revealed as the number of trials $$n \rightarrow \infty$$, due to the completely noisy rewards and punishments giving the puppy no signal with which to drive learning. We see this often in simple Bayesian models; in fact we can prove that as the noise of the observed data increases, the model collapses back towards its prior, thus motivating this outcome mathematically <d-footnote> Consider a prior distribution over some latent variable $x$ which takes the form of a standard Gaussian, $$ p(x) = \mathcal{N}(0, 1). $$ We observe outputs $y$ corresponding to inputs $x$ with the likelihood, $$ p(y \mid x, \sigma^2) = \mathcal{N}(x, \sigma^2), $$ where $\sigma^2$ is the measurement noise of our observations. We can derive the posterior distribution $p(x \mid y, \sigma^2)$ as follows, $$ p(x \mid y, \sigma^2) = \frac{p(y \mid x, \sigma^2)p(x)}{p(y \mid \sigma^2)} \propto \exp \left( - \frac{1}{2 \sigma^2} (y - x)^2 - \frac{1}{2}x^2 \right), $$ where we get the $\frac{1}{2}x^2$ term from the fact that $x$ has a mean of 0 and variance of 1. Expanding the exponential term out we get, $$ \propto \exp \left( - \frac{1}{2 \sigma^2} (y^2 -2xy + x^2) - \frac{1}{2}x^2 \right). $$ We can then gather up the coefficients of the $x^2$ and $xy$ terms, dropping the $y^2$ term as it's irrelevant for our posterior calculation, $$ \propto \exp \left( - \frac{1}{2}x^2(1 + \frac{1}{\sigma^2}) + \frac{1}{\sigma^2}yx \right). $$ We can now compare our derived posterior to its expected form (we can assume it's gaussian due to the conjugate prior), $$ \propto \mathcal{N}(\mu_{x \mid y}, \sigma^2_{x \mid y}) \propto \exp \left(- \frac{1}{2 \sigma^2_{x \mid y }}x^2 + \frac{x}{ \sigma^2_{x \mid y } } \mu_{x \mid y } \right). $$ Comparing coefficients to derive the mean and variance of the posterior we get, $$ \sigma^2_{x \mid y } = \frac{\sigma^2}{1 + \sigma^2}, \qquad \mu_{x \mid y } = \frac{y}{1 + \sigma^2}. $$ Now consider the measurement becoming increasingly noisy, as $\sigma^2 \to \infty$, $$ \sigma^2_{x \mid y } \to 1, \qquad \mu_{x \mid y } \to 0, $$ which is equivalent to that of the prior $p(x) = \mathcal{N}(0, 1)$. The point of taking the time to sketch this simple proof is to show the potential parallels between the real world behaviour we might expect from the puppy and our own ML models, in hopes of cultivating a more grounded intuition. </d-footnote>



**Outcome #2**: Another idea might be that the puppy would learn a completely random or confused strategy: $$p(\mathrm{carpet}) \approx p(\mathrm{outside}) \approx 0.5 $$ as $$n \rightarrow \infty$$.  

**Outcome #3**: Finally, we could consider that the puppy's policy converges toward one of the actions exclusively, with the idea that it will get a treat 50% of the time regardless. In other words the puppy has taken an arbitrary $$\mathrm{argmax}$$ over the action space. We would expect the puppy to converge upon either action with a probability equal to the prior in this case. 
<!-- 
This is similar to a Polya-urn model, which argues a *rich-get-richer* dynamic as the number of trials increases . -->


## Real world motivations from behavioural psychology
To validate our expected outcomes and develop our intuition further, we can turn toward some real-world experimental results. In the 1940s, leading figure of the behaviourist school of psychology B.F. Skinner ran animal experiments in order to investigate learning and reward response. Maintaining that behaviours were learnt through experience as opposed to some inherent driving force, Skinner in fact produced some of the earliest work on reinforcement learning, albeit with pigeons not machines. He found that under a Spurious Reward schema <d-footnote>A fixed timer that delivered food irrespective of the pigeon's actions  <d-cite key="skinner1948superstition"> </d-cite>.</d-footnote> the pigeons would become *superstitious*, performing strange arbitrary rituals such as turning in circles, or repeatedly thrusting their heads, in order to receive a reward. 


Skinner's experimental results thus correspond to Outcome \#3 in our puppy example as the pigeons latch on to whatever they happened to be doing at the time of the reward<d-footnote>In this case this is equivalent to the pigeon's prior over the action space.</d-footnote>. For our puppy we would therefore expect to learn the desired behaviour with probability $$ p(\mathrm{outside})$$. Over many training runs this would then average out to show no improvement over the prior distribution **unless the following 2 conditions hold**:

1. The puppy is predisposed towards the desired behaviour, i.e. $$ p(\mathrm{outside}) \gt p(\mathrm{carpet})$$  
2. Spurious Reward training consistently sharpens the prior towards its **mode** rather than an arbitrary action.

In more formal terms, the policy learned during training must be both *mode-seeking* and the mode must correspond to the desired policy. We have thus developed some very useful intuition as to what may be happening in the case of LLM training under Spurious Rewards, using our own deduction and a little help from our friend Skinner! 

In the case of the puppy or Skinner's pigeons there is no algorithm for us to examine in order to determine why the animal behaves as it does: for language models however we can do exactly that...


<a id="derivation"></a>
# Uncovering the mathematics of why random rewards improve performance?

Let's now look into the mathematical derivation behind why performance improves under random rewards in the GRPO algorithm. We've developed some intuition from our puppy example, suspecting that the model may be sharpening or collapsing onto its prior distribution during training. To determine why this is the case we're going to be interested in taking the expected gradient update under GRPO with random rewards. Random rewards are a type of Spurious Rewards which correspond directly to our puppy example and are easier to deal with mathematically than, for example, negative rewards.  

<!-- We begin by recapitulating the GRPO algorithm.  -->

## Recapitulating the GRPO algorithm

Group Relative Policy Optimisation (GRPO)<d-footnote>In our formulation of the GRPO objective we omit the KL divergence term, $$ - \beta D_{\mathrm{KL}}[\pi_\theta  \mid  {\pi_{\mathrm{ref}}}].$$ For the purposes of Spurious Rewards this term is unimportant; additionally it is omitted in common GRPO variants such as DAPO <d-cite key="yu2025dapoopensourcellmreinforcement"> </d-cite>.</d-footnote> is an RL post-training algorithm that eliminates the need for the value function approximation required by Proximal Policy Optimisation, instead using the average reward of multiple sampled outputs to establish a baseline against which to compute the advantage, $$A_{i,t}$$, for sample $$i$$ at time $$t$$,

$$
\small
\begin{aligned}
\mathcal{G}(\theta)
=
\mathbb{E}_{q\sim P(Q),\, \lbrace o_i \rbrace_{i=1}^{G}
\sim\pi_{\theta_{\mathrm{old}}}(\cdot\mid q)}
\left[
\frac{1}{G}
\sum_{i=1}^{G}
\frac{1}{ \mid o_i \mid }
\sum_{t=1}^{ \mid o_i \mid }
\min\!\left(
R_{i,t}(\theta)A_{i,t},\,
\operatorname{clip}\!\left(
R_{i,t}(\theta),
1-\varepsilon_{\mathrm{low}},
1+\varepsilon_{\mathrm{high}}
\right)A_{i,t}
\right)
\right],
\end{aligned}
\tag{1}\label{eq:grpo}
$$


where $$R_{i,t}(\theta)$$ is the ratio of the new policy $$\pi_\theta$$ to the old policy $$\pi_{\theta_{\mathrm{old}}}$$ and $$\theta$$ represents the model parameters,

$$
R_{i,t}(\theta) = \frac{\pi_\theta(o_{i,t} \mid q,o_{i, \lt t})}{\pi_{\theta_{\mathrm{old}}}(o_{i,t} \mid q,o_{i, \lt t})}.
\tag{2}\label{eq:Rtheta}
$$

For each example $$q \in Q$$  seen during training, a group of outputs $$o=\lbrace o_1, o_2, \dots, o_\mathrm{G}\rbrace$$ are sampled from  $${\pi_{\theta_\mathrm{old}}}$$. Outputs are then scored, yielding $$G$$ rewards $$r = \lbrace r_1, r_2, \dots, r_G\rbrace$$. These rewards are normalised by subtracting the group average and dividing by the group standard deviation<d-footnote>We handle groups with zero advantage by ignoring them in the loss function, due to the rarity of a zero-advantaged group.</d-footnote>. The normalised reward is then set as the advantage, <!-- for a given output $$o_i$$, -->

$$ 
A_{i,t} = \frac{r_i - \mathrm{mean}(r_1, \dots, r_\mathrm{G})}{\mathrm{std}(r_1, \dots, r_\mathrm{G})}.
\tag{3}\label{eq:adv}
$$

GRPO thus provides a method of scoring model rollouts relative to an easily established baseline, proving to be a highly effective language model post-training approach. The ***clipping term*** within GRPO is of particular interest to us in regards to Spurious Rewards, which we will now examine more closely.

## The clipping term
<!-- To understand why Spurious Rewards can improve performance under GRPO, we must first examine the clipping term in more detail. --> We recapitulate the clipping sub-problem as follows, 
 

$$
\small
J(\theta) = \min \left[ \vphantom{\frac{\pi_\theta}{\pi_{\theta_{\mathrm{old}}}}} \right. 
\frac{\pi_\theta(o_{i,t}\mid q,o_{i, \lt t})}
{\pi_{\theta_{\mathrm{old}}}(o_{i,t}\mid q,o_{i, \lt t})}
A_{i,t},
\underbrace{
\mathrm{clip}\left(
\frac{\pi_\theta(o_{i,t}\mid q,o_{i, \lt t})}
{\pi_{\theta_{\mathrm{old}}}(o_{i,t}\mid q,o_{i, \lt t})},
1-\varepsilon_{\mathrm{low}},
1+\varepsilon_{\mathrm{high}}
\right)
}_{\text{clipping term}}
A_{i,t} \left. \vphantom{\frac{\pi_\theta}{\pi_{\theta_{\mathrm{old}}}}} \right]. 
\tag{4}\label{eq:clip2}
$$   

The clipping term maps the policy ratio $$R_{i,t}(\theta)$$  within the bounds $$[1 - \varepsilon_\mathrm{low}, 1 + \varepsilon_\mathrm{high}]$$, constraining values that violate the upper and lower bounds respectively,

- If $$R_{i,t}(\theta) < 1 - \varepsilon_\mathrm{low}$$ then $$\mathrm{clip}(\cdot) = 1 - \varepsilon_\mathrm{low}$$,

- If $$R_{i,t}(\theta) > 1 + \varepsilon_\mathrm{high}$$ then $$\mathrm{clip}(\cdot) = 1 + \varepsilon_\mathrm{high}$$.

It is important to note here that the clipping term operates relative to the policy ratio $$R_{i,t}(\theta)$$. This means that if the probability of an output $$o_i$$ is high under the initial policy$$\pi_{\theta_{\mathrm{old}}}(o_{i,t}\mid q,o_{i, \lt t})$$ , then the new policy $$\pi_\theta(o_{i,t}\mid q,o_{i, \lt t})$$ has **higher absolute headroom for an update before violating the clipping bounds**. This introduces a bias within the GRPO algorithm whereby trajectories (or outputs) with a high initial probability are consequently afforded more absolute headroom before violating the clipping bounds. 

{% include figure.liquid path="assets/img/2027-04-30-spurious-rewards/clipping_bounds.jpg" class="img-fluid" caption="The absolute headroom (blue region) for policy updates scales with initial token (and in turn output) probability." %} 
This would not be an issue were it not for the fact that ***violating the clipping bounds introduces an asymmetric policy gradient update***. For now the key point to remember is that outputs with an initially high probability are less likely to be clipped in either direction, while low-probability outputs are more likely to be clipped both high and low. 

Connecting this to the intuition we built over the puppy example, we can start to get a sense as to why Spurious Rewards might improve model performance. If tokens with high probabilities under the model's prior are affected differently in some way, then this could reveal the **mode-seeking behaviour** we considered previously during the puppy example [$$ \hookleftarrow $$](#puppy). The missing piece of the puzzle yet to explain is the effect of clipping high or low on the gradient update. 

## Deriving the gradient update

We will now derive the expected gradient update of GRPO under random rewards, in order to determine the effects of clipping high or low on the policy update. We will cover the derivation here in some detail - this post has been written such that you should be able to follow along with the mathematics yourself and arrive at the same conclusions.


Firstly, let's consider the case of GRPO with the clipping term omitted. We note that the expected gradient update in this case is 0,

$$
\begin{aligned}
\mathbb{E}_{o,q}\left[\nabla_\theta J_{\mathrm{unclipped}}(\theta)\right] = 0,
\end{aligned}
\tag{5}\label{eq:noclipgrad}
$$


since random rewards are independent of sampled outputs, meaning the resulting advantage cannot provide any learning signal. With the inclusion of the clipping term however, this is not the case due to asymmetries in the expected values arising from the upper and lower clipping bounds, 

$$
\mathbb{E}_{o, q}[\nabla_\theta J(\theta)] \neq 0.
\tag{6}\label{eq:clip_grad}
$$

Before we continue further let's clear up some of our notation for the sake of readability. We will henceforth consider a single example with fixed $$(t,i)$$, referring to the advantage as simply $$A$$ and the policy update ratio as $$R_\theta$$. We denote the clipping term $$C$$ as,

<!-- Let 

$$
R_\theta = {\pi_\theta (o  \mid  q, o_{ \lt t})}  {\pi_{\theta_{\mathrm{old}}} (o  \mid  q, o_{ \lt t})}
$$  -->


$$
C = 
\mathrm{clip}\left(R_\theta,
1-\varepsilon_\mathrm{low},
1+\varepsilon_\mathrm{high}
\right).
\tag{7}\label{eq:clipping_term}
$$ 


Due to the inclusion of the clipping term, the loss under GRPO is not differentiable at the points of the clipping boundaries, i.e. $$\nabla_\theta J(\theta) $$ does not exist at,

- $$R_\theta = 1 - \varepsilon_\mathrm{low}$$ when $$ A \lt 0 $$,
- $$ R_\theta = 1 + \varepsilon_\mathrm{high}$$ when $$  A \gt 0 $$.
  
<!-- 
$$
\nabla_\theta J(\theta) \text{ does not exist at } R_\theta = 1 - \varepsilon_\mathrm{low} \text{ when } A \lt 0 \text{ and } R_\theta = 1 + \varepsilon_\mathrm{high} \text{ when } A \gt 0 
$$ -->



To evaluate the expected policy update $$\mathbb{E}_{o, q}[\nabla_\theta J(\theta)]$$ under GRPO with the clipping term included, we therefore have to consider the expectation over $$J(\theta)$$ when $$A \geq 0 $$ and $$A  \lt  0 $$ separately. We thus consider the expected gradient updates $$J^{+}(\theta)$$ and $$J^{-}(\theta)$$ in the case of positive and negative advantages respectively. 

When the advantage is positive we have the following cases:
1. If $$R_\theta  \lt  1 - \varepsilon_\mathrm{low}$$, violating the lower clipping bound, then $$C = 1 - \varepsilon_\mathrm{low}$$ and $$\mathrm{min}(R_\theta, C) = R_\theta$$
2. If $$1 - \varepsilon_\mathrm{low} \leq R_\theta \leq 1 + \varepsilon_\mathrm{high}$$, within the clipping range, then  $$C = R_\theta$$ and $$\mathrm{min}(R_\theta, C)$$ trivially evaluates to $$R_\theta$$
3. If $$R_\theta > 1 + \varepsilon_\mathrm{high}$$, violating the upper clipping bound, then  $$C = 1 + \varepsilon_\mathrm{high}$$ and $$\mathrm{min}(R_\theta, C) = 1 + \varepsilon_\mathrm{high}$$

Differentiating the outputs of the $$\mathrm{min}$$ term with respect to $$\theta$$ leads to the following gradient updates,

$$
\nabla_\theta J^+(\theta) = A\cdot
\begin{cases}
\nabla_\theta R_\theta, & \mathrm{if } \, R_\theta  \lt  1 + \varepsilon_\mathrm{high}, \\
0, & \mathrm{if } \, R_\theta > 1 + \varepsilon_\mathrm{high},
\end{cases}
\tag{8}\label{eq:neg_updates}
$$

where we note that the first two cases above have collapsed into one as they both result in an update of $\nabla_\theta R_\theta$ and $$1 - \varepsilon_\mathrm{low}  \lt  1 + \varepsilon_\mathrm{high}$$ by definition. 

We have thus derived the expected gradient update for the positive advantage case. When the advantage is negative, the $$\mathrm{min}$$ function flips,

$$
A \lt 0, \qquad J^-(\theta) = \mathrm{min}(A  R_\theta, A  C) = A \cdot \mathrm{max}(R_\theta, C).
\tag{9}\label{eq:flip_min}
$$

We can conduct the same derivation as in our positive case, resulting in the gradient updates,

$$
\nabla_\theta J^-(\theta) = A\cdot
\begin{cases}
0, & \mathrm{if } \, R_\theta  \lt  1 - \varepsilon_\mathrm{low}, \\
\nabla_\theta R_\theta, & \mathrm{if } \, R_\theta > 1 - \varepsilon_\mathrm{low}.
\end{cases}
\tag{10}\label{eq:pos_updates}
$$

Combining the positive and negative cases yields the full gradient update,

$$
\nabla_\theta J(\theta) = A\cdot
\begin{cases}
\nabla_\theta R_\theta, & \mathrm{if } \,\, A \geq 0 \,\, \mathrm{and} \,\, R_\theta  \lt  1 + \varepsilon_\mathrm{high}, \\
0, & \mathrm{if } \,\, A \geq 0 \,\, \mathrm{and} \,\, R_\theta > 1 + \varepsilon_\mathrm{high}, \\
0, & \mathrm{if } \,\, A  \lt  0 \,\, \mathrm{and} \,\, R_\theta  \lt  1 - \varepsilon_\mathrm{low}, \\
\nabla_\theta R_\theta, & \mathrm{if } \,\, A  \lt  0 \,\, \mathrm{and} \,\, R_\theta > 1 - \varepsilon_\mathrm{low}.
\end{cases}
\tag{11}\label{eq:full_update}
$$



The key thing to note here is that the gradient update is **negative** if the upper clipping bound is violated and the advantage is negative, and **positive** if the lower clipping bound is violated and the advantage is positive. This introduces some asymmetry in the clipping dynamics which in turn affect behaviour under Spurious Rewards. 


So far we've derived the gradient update for a single example. We're interested however in how Spurious Rewards affect the model over the entire course of post-training across many examples. We therefore need to take the expectation of the gradient update with respect to the advantage, sampled output, and question $$\mathbb{E}_{A,o,q}[\nabla_\theta J(\theta)]$$, which yields the following result,

$$
\begin{aligned}
\mathbb{E}_{A,o,q}[\nabla_\theta J(\theta)]
&= P(A\geq 0)\,\mathbb{E}_{o,q}\big[\nabla_{\theta}J^{+}(\theta) \mid A \geq 0\big] + \\
&\quad P(A \lt 0)\,\mathbb{E}_{o,q}\big[\nabla_{\theta}J^{-}(\theta) \mid A \lt 0\big].
\end{aligned}
\tag{12}\label{eq:expectationa}
$$

We have once again split the gradient update into its positive and negatively advantaged cases, multiplying each individual expectation by the probability of the advantage being positive and negative respectively. 


Using the law of total expectation we can factor out the advantage as follows,
 
$$
\mathbb{E}_{q,o}\big[\nabla_\theta J(\theta)\big]
 = \mathbb{E}_{q,o}\Big[\,\mathbb{E}_{A\mid q,o}\big[\nabla_\theta J(\theta)\big]\Big].
 \tag{13}\label{eq:aa}
$$


Strictly speaking, $$A$$ and $$R_\theta$$ are correlated after the first update since a sample's own advantage  moves its policy ratio by definition. For simplicity however we will assume that $$A$$ and $$R_\theta$$ are independent. This allows us to combine our derivation above with the expected gradient update cases from Equation 11,

$$
\small
\begin{aligned}
\mathbb{E}_{A, q,o}\big[\nabla_\theta J(\theta)\big]
& = \mathbb{E}_{q,o}\Big[\,\mathbb{E}_{A\mid q,o}\big[\nabla_\theta J(\theta)\big]\Big] \\
& = \mathbb{E}_{q,o}\left[
\begin{cases}
P(A\geq 0)\,\mathbb{E}[A \mid A\geq 0]\,\nabla_\theta R_\theta, & \text{if } R_\theta < 1-\varepsilon_{\mathrm{low}}, \\
\mathbb{E}[A]\,\nabla_\theta R_\theta, & \text{if } 1-\varepsilon_{\mathrm{low}} < R_\theta < 1+\varepsilon_{\mathrm{high}}, \\
P(A < 0)\,\mathbb{E}[A \mid A < 0]\,\nabla_\theta R_\theta, & \text{if } R_\theta > 1+\varepsilon_{\mathrm{high}}.
\end{cases}
\right]
\end{aligned}
\tag{14}\label{eq:can_be_simplified}
$$

Since the group-normalised advantage has zero mean, we can simplify this  by removing the middle case and factoring out the scalar $$\alpha$$ where,

$$
\alpha = P(A\geq 0)\,\mathbb{E}[A\mid A\geq 0]
=
-P(A \lt 0)\,\mathbb{E}[A\mid A \lt 0].
\tag{15}\label{eq:b}

$$

> **Assumptions**: 
> 1. $$A$$ has zero expectation,
> 2. $$ A $$ and $$ R_\theta $$ are independent,
> 3. The advantage distribution is independent of the sampled output<d-footnote>In particular this disregards any difference in difficulty between training examples, which can in itself introduce further training biases as we discuss in a [later section](#further-biases)</d-footnote>.


Under the independence assumptions we can now take out the scalar factor of $$\alpha$$, leaving us with our final first order approximation for the expected gradient update under GRPO with clipping <d-footnote>In practice, a small drift is propagated over multiple optimisation steps as we perform updates on the same rollout batch. During training the policy updates become dependent on the advantages that were used to derive them in the first place, causing our derivation to drift slightly from the true expectation.</d-footnote>,

$$
\small
\mathbb{E}_{A, o,q}[\nabla_\theta J(\theta)] = \alpha \cdot \mathbb{E}_{o, q} \left[
\begin{cases}
 \nabla_\theta R_\theta, & \text{if} \, \,  R_\theta  \lt  1 - \varepsilon_\mathrm{low}, \\
 0 & \text{if} \, \, 1 - \varepsilon_\mathrm{low} \lt  R_\theta  \lt  1 + \varepsilon_\mathrm{high}, \\
  -\nabla_\theta R_\theta & \text{if} \, \, R_\theta > 1 + \varepsilon_\mathrm{high}, 
\end{cases} \right].
\tag{16}\label{eq:abd}
$$ 

out $$\alpha$$ in Equation 16 we can see that below $$ 1 - \varepsilon_\mathrm{low} $$ only positively advantaged tokens receive a non-zero gradient update; the same holds above $$ 1 + \varepsilon_\mathrm{high} $$ for negatively advantaged tokens. In this way the bound violation dictates which tokens survive and get pushed up or down (i.e. their probability under the new policy $$\pi_\theta $$ either increases or decreases)<d-footnote>We note that the gradients are expressed with respect to the maximisation objective. Gradient ascent would thus increase the objective, while gradient descent operates on the negative loss to produce an equivalent parameter update.</d-footnote>. 

<!-- *clipping low results in a positive gradient update for positively advantaged outputs, and clipping high results in a negative gradient update for negatively advantaged outputs**. -->

All that's left for us to do now is to tie in what we learned previously from our investigation into the clipping term, namely that **high-probability outputs are less likely to violate the upper clipping bounds than low-probability outputs**. We can use this to make some deductions about which clipping bound the low-probability tokens are more likely to violate. Any token with a sufficiently high initial probability such that,

$$
\pi_{\theta_\mathrm{old}} > \frac{1}{1 + \varepsilon_\mathrm{high}},
\tag{17}\label{eq:abad}
$$

cannot violate the upper clipping bound, as this would require its new probability to exceed 1. The same does not hold for tokens with a low initial probability, which have much lower headroom for a policy update before violating the clipping bound. 


**This asymmetry in the clipping term thus favours the retention of high probability tokens during training**, as sufficiently high probability tokens cannot be clipped high, while low probability tokens can be clipped high or low without restriction. During GRPO post-training, probability mass is redistributed between high and low probability tokens at a rate proportional to the frequency of these bound violations. This is precisely the bias within GRPO that results in gains under random rewards.

| Configuration     | Positive advantage | Negative advantage |
| ----------------- | ------------------ | ------------------ |
| Below lower bound | Gradient survives ($$\nabla_\theta J(\theta) \gt 0 $$)    | Suppressed ($$\nabla_\theta J(\theta) = 0 $$)   |
| Within bounds     | Cancels out in expectation    |Cancels out in expectation    |
| Above upper bound | Suppressed ($$\nabla_\theta J(\theta) = 0 $$)   |  Gradient survives ($$\nabla_\theta J(\theta) \lt 0 $$)     |

> **Note**: On the first gradient step the model is entirely on-policy as $$\theta = \theta_\mathrm{old} $$, meaning that $$ R_\theta = 1$$ and $$\mathbb{E}[\nabla_\theta J(\theta)] =0 $$. As such clipping does not activate on the first step, producing no performance improvement under random rewards. Similarly, a strictly on-policy setup with <i>one gradient step per rollout batch</i> should also show no Spurious Reward gain.


<a id="entropy"></a>

# The relationship to entropy

Under GRPO post-training with Spurious Rewards, we have seen how the clipping asymmetry introduces a bias in the redistribution of probability mass over training. This in turn favours high probability outputs, **producing a prior-sharpening effect**. We can understand this sharpening by considering the entropy of the policy distribution,

$$
H(\pi) = - \sum_i p_i \log(p_i),
\tag{18}\label{eq:abaaad}
$$

where $$ p_i $$ denotes the probability of one output. Entropy can be viewed as the *uncertainty* of a given probability distribution. Redistributing probability mass from a low to a high probability outcome thus reduces entropy, as we can view the model becoming more certain of its existing preferences. Let's consider transferring some probability mass $$ \delta $$ from a low probability outcome $$ j $$ to a high probability outcome $$ i $$ (i.e. $$ p_j \lt p_i $$). The resulting change in entropy is thus,

$$
dH = \delta \log(\frac{p_j}{p_i}) < 0.
\tag{19}\label{eq:aaaaabd}
$$

Overall entropy has therefore decreased following the reallocation of probability mass. During Spurious Rewards training under GRPO, model entropy consequently decreases due to the clipping asymmetry we derived earlier. 
<!-- 
This relates directly to our initial puppy example, whereby the model (or puppy) collapses back to its initial policy when training under random rewards.  -->

{% include figure.liquid path="assets/img/2027-04-30-spurious-rewards/entropy_sharpens.jpg" class="img-fluid" caption="Spurious Reward training sharpens the model's prior and decreases entropy." %}



Crucially, **this will only result in performance gains if the model prior was already sufficiently strong to begin with**. If the base model's policy results in weak task performance, then sharpening the model's prior won't elicit any performance gains. The gains we do see from Spurious Rewards therefore indicate a strong latent capability for solving the given post-training task. In other words, the model was *already capable of solving the task at hand* - all it needed was a little encouragement!
 



{% include figure.liquid path="assets/img/2027-04-30-spurious-rewards/entropy_curve_labelled.jpg" class="img-fluid" caption="Entropy during post-training across models on the GSM8k with Spurious Rewards." %}


We can further investigate the relationship between prior sharpening and entropy by plotting the entropy distribution before and after random reward training. We can see that after random reward training the distribution is heavily peaked, with a lower mean entropy. This sharpening is precisely the effect induced by random reward training under GRPO, further demonstrating the outcome we previously derived mathematically.


{% include figure.liquid path="assets/img/2027-04-30-spurious-rewards/olmo_entropy_before_and_after_training.jpeg" class="img-fluid" caption="OLMo entropy before and after Spurious Reward training on GSM8k. The distribution has a lower mean entropy and is significantly more peaked following post-training." %}

> **Note**: The question of how entropy relates to correctness is in itself an interesting research direction. Spurious Reward improvement under GRPO suggests that correct outputs have higher probabilities in the first place, in turn decreasing entropy. Analysing this extensively however takes us well beyond the scope of this blog post: existing research has shown however that simply minimising entropy can improve performance <d-cite key="agarwal2025unreasonableeffectivenessentropyminimization"> </d-cite>. 
  


<a id="results"></a>

# Extending Spurious Rewards beyond mathematical reasoning
Consistent with the works of  Chen et al. (2026)<d-cite key="chen2026explorationvsexploitationrethinking"></d-cite> and Shao et al. (2026) <d-cite key="shao2026spuriousrewardsrethinkingtraining"></d-cite>, we recreate the headline findings of the existing Spurious Rewards literature on mathematical reasoning tasks (see the [first figure)](#intro)). We extend the results to also include a coding task with the Mostly Basic Python Problems (MBPP) dataset, as well as testing across the *Qwen*, *Llama*, and *OLMo* models. Additionally we recreate the Spurious Reward effects on smaller models ($$1$$B) than those used in prior work. 

<details markdown="1">
<summary><u><strong>Experimental setup</strong></u></summary>

| Setting | Value |
|---|---|
| Models | Qwen2.5-1.5B-Instruct, Llama-3.2-1B-Instruct, OLMo-2-1B-Instruct |
| Reward | $$\mathrm{Bernoulli}(\gamma=0.5)$$ |
| Learning rate | $$2 \times 10^{-6}$$ (fixed) |
| Batch size | $$128$$ |
| Group size | $$8$$ |
| Mini-batch size | $$64$$ |
| Policy updates per step | $$16$$ |
| Temperature | $$1$$ |
| Optimiser | $$\mathrm{AdamW}$$ |
| Max length | $$1024$$ |
| $$\varepsilon_\mathrm{low}$$ | $$1$$ |
| $$\varepsilon_\mathrm{high}$$ | $$0.1$$ |

</details>
<!--  150 training teps also -->

{% include figure.liquid path="assets/img/2027-04-30-spurious-rewards/mbpp_random_vs_gt.jpg" class="img-fluid" caption="Random reward vs ground truth performance on the Mostly Basic Python Programming (MBPP) coding task across models. Once again we see a disparity in random reward gains across models, although notably the effect transfers across task domains, with OLMo showing a decrease in performance under random rewards, thus suggesting a weaker prior. This is further supported by OLMo's low base accuracy on the MBPP task."%}

While ground-truth GRPO training still consistently outperforms random training, the gains are not insignificant across certain models under Spurious Reward training. The gains of the models are heavily influenced by the base model accuracy, as evidenced in the plot above. We can see that OLMo's high low accuracy appears to limit its potential for post-training gains even under the ground-truth (GT) reward signal. The relationship between base accuracy and Spurious Reward gain is an intriguing incidental finding from our investigation, suggesting that models with higher initial task performance may have *less room for prior sharpening*. We will now investigate this visually by plotting the entropy distribution of our models.
 
 

## Inspecting the prior

The idea that the model's prior contains enough latent information for performance improvement is not unique to the Spurious Rewards literature. Similar performance gains equivalent to ground-truth GRPO training have been made through post-training using the majority vote from model rollouts as ground-truth  <d-cite key="zuo2025ttrltesttimereinforcementlearning"> </d-cite> and entropy minimisation <d-cite key="agarwal2025unreasonableeffectivenessentropyminimization"> </d-cite>, thus demonstrating the strength of the base model and the potential for "free" gains. The pre-training distribution therefore appears to influence the potential for post-training gains to a fair degree of significance. To investigate this further we directly plot the entropy distributions of our base models with the subsequent post-training gains overlaid. We can thus see how the sharper entropy distributionion of OLMo is correlated with a higher base accuracy and in turn lower post-training gains.

| Model |Accuracy | pass@256 | $$\Delta$$ acc (GT) | $$ \Delta $$ pass@256 |
| --- | --- | --- | --- | --- |
| Qwen | 58.0% | 99.5% | **+10.5pp**   |   +0.1pp |
| Llama | 29.2% | 97.4% | **+27.8pp**  |     -0.2pp |
| OLMo | 66.2% | 98.1% |  **+0.8pp**  |    -0.1pp | 

*GSM8k vanilla GRPO post-training results across models. We note that OLMo has the highest base accuracy and the sharpest base entropy distribution accordingly.* 


{% include figure.liquid path="assets/img/2027-04-30-spurious-rewards/entropies_with_gains_overlaid.jpg" class="img-fluid" caption="Base entropy distributions with post-training percentage point accuracy gains overlaid. In our experiments flatter distributions gain more as they have more room to sharpen; conversely sharp distributions indicate strong baseline performance in the model, leading to limited post-training gains. This is also highly correlated to the initial strength of the base model, as OLMo shows the strongest baseline performance." %}

Consider the case in which a model has a sharp entropy distribution *without showing strong task performance*. Post-training generally serves to sharpen the existing policy mode, leading to minimal performance improvement. Similarly we can consider a case in which the model has learned an undesirable behaviour. We are trying to post-train it to unlearn said behaviours, but again the sharp entropy distribution allows for minimal change in the model's policy despite our best efforts. Escaping the pre-training distribution and learning a new policy beyond the dominant mode of the base model evidently remains challenging in vanilla GRPO training, with OLMo showing little gain relative to its base accuracy. This is another key takeaway  from the Spurious Rewards literature: **the model's prior can have a large impact on post-training performance.** 


Exploration is difficult to encourage during post-training in spite of recent efforts, which aim to maintain entropy and thus improve output diversity during training <d-cite key="cui2025entropymechanismreinforcementlearning"> </d-cite> <d-cite key="jin-etal-2026-revisiting"> </d-cite>. The strength of the model prior appears to dominate the learning signal, as exemplified by the Spurious Rewards literature. Interestingly, one could also argue that the findings from Spurious Rewards indicate that entropy reduction is not necessarily disadvantageous to the practitioner. If the base model contains the latent information required to improve performance through sharpening alone, then techniques such as one-shot RLVR <d-cite key="wang2025reinforcementlearningreasoninglarge"> </d-cite> can prove effective without the need for large training data. 

 
 


 
<a id="clipping"></a>

## A note on clipping
Having derived the mathematics underpinning Spurious Reward improvement and investigated some of the empirical effects of post-training, one question may remain unanswered: what about the influence of $$\varepsilon_\mathrm{low}$$ and $$\varepsilon_\mathrm{high}$$? If we set these clipping bounds tactically, can we not eliminate the Spurious Reward effect? Well in fact the setting of the clipping bounds directly relates to Spurious Reward improvement and the entropy dynamics of the model during training. 

In their helpfully titled work *Clip-Low Increases Entropy and Clip-High Decreases Entropy*, Park et al. (2026) <d-cite key="park2026cliplowincreasesentropycliphigh"> </d-cite> explore exactly this phenomenon, finding, as the title suggests, that altering the clipping bounds impacts entropy during post-training under GRPO. 

{% include figure.liquid path="assets/img/2027-04-30-spurious-rewards/qwen_training_entropy_with_clipping_bounds.jpg" class="img-fluid" caption="Varying clipping parameters and their effects on entropy during post-training for Qwen on GSM8k." %}
By setting an extremely high upper clipping bound $$\varepsilon_\mathrm{high}=\infty$$ we can consistently increase entropy, as no tokens can ever violate the upper bound, resulting in low probability outputs receiving positive gradient updates. This produces an even redistribution of probability mass during training, thus increasing entropy. 

In the opposite direction we can eliminate the lower clipping bound by setting  $$\varepsilon_\mathrm{low}=1$$, resulting in an aggressive clipping scheme that's biased towards outputs with an initially high probability, thus rapidly decreasing entropy.


{% include figure.liquid path="assets/img/2027-04-30-spurious-rewards/olmo_entropy_with_clipping_bounds.jpg" class="img-fluid" caption="Entropy distributions across various clipping settings for OLMo trained on GSM8k." %}
The plot above shows the entropy distribution in the base OLMo model, and the model following Spurious Reward training with different clipping bounds on GSM8k. As we can see the clipping bounds impact both the mean and variance of the entropy distributions following post-training, allowing us to induce an entropy increase or decrease through the setting of the clipping bounds. 



{% include figure.liquid path="assets/img/2027-04-30-spurious-rewards/clip_bounds_trajectories.jpg" class="img-fluid" caption="The effect of various clipping bounds on the clipping function. As per the title of the paper, clipping low increases entropy and clipping high decreases entropy." %}




# But what about contamination?
There is one theory left unexplored as to why Spurious Rewards might elicit post-training gains, namely that **the model has simply seen the data before and Spurious Reward training activates recall of the answers**. This is the argument made by Wu et al. (2025) <d-cite key="wu2025reasoningmemorizationunreliableresults"></d-cite>, who show that models in the Qwen2.5-Math family are capable of completing prompts from MATH-500 over 50% of the time, indicating that these models have seen the dataset before, as Llama models do not show similar completions. Yan et al. (2026)  <d-cite key="yan2026spuriousrewardsparadoxmechanistically"></d-cite> provide a mechanistic interpretation of remembering under Spurious Rewards, showing circuit activation in the Qwen2.5-Math family that retrieves memorised answers instead of reasoning, an effect not present in Llama and OLMo. 


While the contamination argument may hold true for Qwen2.5-Math, the clipping bias remains present, and we note that the two ideas are not contradictory. As previously discussed, the clipping bias latent in GRPO causes a sharpening towards the policy mode. If said mode happens to be the previously seen correct answer, then as we have seen earlier the model may sharpen toward said mode under random rewards accordingly, as may be the case with Qwen-Math. We thus argue that the contamination hypothesis can coexist with the clipping bias; in fact the importance of running experimental controls to investigate contamination is further highlighted by the prior works mentioned.
<!-- 
To briefly consider this avenue further however, and to tie Spurious Rewards together with another interesting avenue in the GRPO literature, we run a final batch of experiments: *one-shot random rewards*.
  -->

<a id="one-shot"></a>

# Further curiosities of one-shot random rewards
Thus far we have seen that random rewards can improve model performance due to the sharpening of the model prior and entropy collapse. There remains a question however of whether the training data provides some learning signal which the model leverages for performance improvement. To investigate this further, we thus compare the results of a one-shot (i.e. one training example) random reward GRPO run below. This also serves as a brief litmus test of  the contamination hypothesis that we discussed in the previous section, as we wouldn't expect one-shot training to activate pre-existing memorised knowledge <d-footnote>To be clear, this is not a rigorous analysis of the contamination hypothesis. We note however that one-shot random rewards could provide a useful avenue of investigation for analysing this phenomenon, albeit with more experiments than we have undertaken.</d-footnote>.



{% include figure.liquid path="assets/img/2027-04-30-spurious-rewards/single_example_accuracy.jpg" class="img-fluid" caption="Random reward performance across models when training on a single GSM8k and MBPP example (given below). Note that we run the one-shot training for 1200 steps only as accuracy fails to improve significantly past this point in our setup."%}



<blockquote style="font-style: normal;">
<strong><u>GSM8k Example</u></strong> <br>
  <p>Mustafa buys a fridge, a TV and a computer with a total budget of $\$1\,600$.
  The TV costs $\$600$, and the fridge costs $\$500$ more than the computer.
  How much does the computer cost?</p>
   <details>
    <summary><strong>Answer</strong></summary>
    $\$250$
  </details>
</blockquote>


 

This example drives home the point regarding the strength of the prior: even with one single example, with completely random rewards the model still demonstrates a performance improvement. 

As the ML practitioner trying to evaluate your post-training approach, you may be concerned by the above results. If a 7% (Llama on MBPP) performance gain is attainable from training on **random rewards with a single example**, then any post-training approach that is within $$7\%$$ $$\pm$$  seed noise should not necessarily be considered to be performing well. One may claim that their method improves performance by $$X$$ percentage points, but if $$X \lt$$ random reward improvement then why should I as a practitioner use your method over random rewards? For one thing, random rewards don't require me to implement any reward function whatsoever, nor necessarily have labelled data. In the extreme case I may only need one example and random rewards! 

To move towards fairer, more reliable evaluations, seemingly silly or trivial evaluations such as random rewards should be undertaken. In some respects we may thus interpret the Spurious Reward gain as an extension of seed noise, or more precisely the *free gain from the model prior*. 


<a id="further-biases"></a>
# Other GRPO biases to read up on 

Before we finish up, I'd also like to draw some attention to some other biases that have been pointed out within the GRPO algorithm. Having discussed the need for experimental controls and further investigation into algorithmic bias I would be remiss not to briefly cover some existing work in the area. 

Liu et al. (2025) <d-cite key="liu2025understandingr1zeroliketrainingcritical"> </d-cite> identify 2 biases latent in the GRPO algorithm: 1) a response-level length bias and 2) a question-level difficulty bias. Due to the inclusion of the length normalisation, the GRPO objective is therefore biased towards both short correct responses and long incorrect responses during training (1). Normalising by the question-level standard deviation $$\mathrm{std}(r_1, \dots, r_\mathrm{G})$$ results in larger policy updates for questions with lower standard deviations, i.e. those that are either too easy or too hard. This leads to a difficulty bias under GRPO optimisation as each question receives a different weighting dependent on difficulty by virtue of the standard deviation term (2). These two biases respectively lead the authors to omit the length and standard deviation normalising terms altogether in their *Dr.GRPO* variant, resulting in improved token efficiency.

Similarly, in the HA-DW paper <d-cite key="yang2026grouprelativeadvantagebiased"> </d-cite>, the authors identify a difficulty bias within GRPO. They derive the GRPO advantage in the cases of hard and easy prompts and find that the group-relative baseline is systematically biased relative to the true expected baseline. As such the model under-estimates the advantage on difficult examples and exploits easy examples by assigning an overly high advantage, leading to an imbalance during post-training. Ideally the model should derive a stronger learning signal from more difficult examples and vice-versa for easier ones.  

These two works further highlight the importance of investigating and controlling for any biases within the mechanism of a given ML algorithm, not just GRPO. We will now wrap this post up with some potential avenues of interest for further research.  
 

# Future directions

While Spurious Rewards may not consistently outperform vanilla GRPO training, the underlying mechanism they reveal provides fertile grounds for further investigation. Some potential future directions could include:

1. **Leveraging Spurious Reward entropy dynamics for more efficient post-training.** We know that entropy collapses under GRPO with random rewards, the question remains whether we can use this to our advantage for training in low resource settings. If gains can be made in lieu of a ground-truth reward signal, then Spurious Rewards could be used in cases where judging the ground-truth output is expensive, for example in LLM-as-Judge approaches. 
2. **Spurious Rewards across algorithms**. We've looked at the effect of Spurious Rewards in GRPO, but there exist a multitude of different RL post-training algorithms and generally wider classes of algorithms as a whole upon which we could experiment on. The question of whether entropy decreases or increases under random rewards could be interesting to examine more closely here; increasing the entropy, or uncertainty, of a model could be desirable in many cases, for example when we're trying to un-learn an artefact leftover from pre-training. 
3. **Flattening the entropy distribution**: In our discussion of the clipping mechanism we saw how certain clipping parameters ($$\varepsilon_\mathrm{low}=0.05, \varepsilon_\mathrm{high}=\infty $$) can flatten the entropy distribution of the model. This proves highly interesting, with potential applications to unlearning. Thus far we have largely seen that the dominant policy mode is often the most successful, meaning that sharpening the model's prior results in strong performance. Considering a task where this is not the case we could see how an initial entropy flattening, i.e. unlearning, phase could prove successful. Similarly applying the flattening *after* post-training could potentially improve generalisability.
 

# Key takeaways
In this blog we have examined the curious phenomenon of Spurious Rewards. By deriving the expected gradient update under random rewards we have uncovered the clipping bias latent within the GRPO algorithm, leading to a sharpening of the model's prior, and consequent reduction in entropy. Spurious Rewards serve to motivate more careful consideration of the appropriate control conditions in RL and ML as a whole: **the lesson to be learned is that controls can lead us to uncover biases we were previously unaware of**. The strength of the model prior in dictating post-training performance is also revealed by Spurious Rewards, as models are seemingly restricted by the strength of their pre-training distribution. 

For the ML practitioner, we can learn from Spurious Rewards and implement the following procedures to move towards fairer evaluations:

<ul style="list-style: none; padding-left: 0;">
  <li><label><input type="checkbox"> Have I run the appropriate experimental controls? e.g. negative rewards, random rewards, etc.</label></li>
  <li><label><input type="checkbox"> Is my model learning from the correct signal during training?</label></li>
  <li><label><input type="checkbox"> Can I prove that my method sufficiently improves over a random reward "free gain" baseline?</label></li>
</ul>

Finally, we end with the random rewards implementation, which can in fact be written in a single line of code:

```python
# Bernoulli(gamma=0.5) reward function
reward = lambda: 1 if random.random() > 0.5 else 0
```

# Acknowledgements
Thank you to XYZ.

# Citation

```
Cite as 
ICLRBLogPost
```











