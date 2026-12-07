---
layout: distill
title: "Generative Frontiers: Why Evaluation Matters for Diffusion Language Models"
description: Small shifts in sampling entropy can flip which diffusion language model looks best under generative perplexity. We show why, and argue for comparing models by their full entropy-perplexity frontiers instead of single operating points.
date: 2027-04-30
future: true
htmlwidgets: true
hidden: true

authors:
  - name: Anonymous

bibliography: 2027-04-30-generative-frontiers.bib

toc:
  - name: Introduction
  - name: "Dataset Choice: Why OpenWebText is the Standard"
    subsections:
      - name: LM1B is Shuffled at Sentence Level
  - name: Limitations of Likelihood Evals with dLLMs
    subsections:
      - name: Different ELBOs, Different Slack to Likelihood
  - name: Comparing Generative Quality
    subsections:
      - name: Generative Perplexity and Unigram Entropy
      - name: Relating Both Metrics to KL Divergence
      - name: Single Point Metrics are Insufficient
      - name: "Generative Frontiers: A Principled and Practical Solution"
      - name: What is a Reasonable Entropy?
      - name: What Frontier Analysis Assumes
  - name: Unigram Entropy is Not Joint Entropy
    subsections:
      - name: Relating Unigram Entropy to Joint Entropy
      - name: Samplers that Exploit the Gap
      - name: Compression as a Bound on Joint Entropy
      - name: Frontiers on the Compression Axis
  - name: What Frontiers Do Not Measure
  - name: "Interesting Side Note: 50k Steps is Sometimes Good Enough"
  - name: Conclusion

_styles: >
  html[data-theme="dark"] .gf-light { display: none; }
  html:not([data-theme="dark"]) .gf-dark { display: none; }
---

<div class="gf-light">{% include figure.liquid path="assets/img/2027-04-30-generative-frontiers/entropy_ranking_demo-light.gif" class="img-fluid" %}</div>
<div class="gf-dark">{% include figure.liquid path="assets/img/2027-04-30-generative-frontiers/entropy_ranking_demo-dark.gif" class="img-fluid" %}</div>
<div class="caption">Depending on inference-time settings, it is possible to obtain entirely different relative performances between the same models if differences in entropy are unaccounted for. However, generative frontiers reveal that these are really just different views of the same underlying model performance.</div>

## Introduction

Diffusion language models have seen exciting recent progress, offering far more flexibility in generative trajectories than autoregressive models. Unlike autoregressive generation, which is constrained to a single left-to-right factorization, diffusion models admit a wide variety of training objectives, noising processes, and inference algorithms — enabling parallel generation, flexible decoding orders, and controllable generation in ways that are difficult or impossible for autoregressive models. This flexibility has motivated a growing body of research into new approaches to diffusion language modeling, which typically begins at the scale of GPT-2 small (~150 million parameters). This scale serves as a natural proving ground: it is tractable on an academic budget, yet meaningful enough to demonstrate whether a new approach has promise before committing to the cost of scaling further.

In this blog, we discuss pretraining at this model scale. 

1. We first discuss why **OpenWebText has become the standard** within this regime, and why alternatives such as LM1B are inherently less meaningful. 
2. We explain why **likelihood-based evaluations become questionable** when comparing models with different ELBOs and thus different slack to the likelihood value. 
3. **Generative perplexity is misleading on its own**, as repetition can easily result in good perplexity values at the expense of repetitiveness.
4. Due to the fundamental relation between entropy and cross entropy, diffusion models can trade token diversity (entropy) for better perplexity (cross entropy), causing **single-point comparisons to reflect inference settings rather than model capability**. 
5. Generative frontiers address this by revealing the full entropy-perplexity tradeoff curve for each method, which enables **comparisons based on divergence to target distribution** under reasonable assumptions.
6. Unigram entropy is only a proxy for the joint entropy that this comparison calls for, which leaves frontiers **vulnerable to samplers that exploit the gap between the two** -- text can be repetitive in structure without being repetitive in terms of vocabulary. We show where the gap comes from, and that replacing the entropy axis with a **compression rate over the whole set of samples** separates such samplers from trained models while leaving the comparisons between trained models essentially unchanged.

## Dataset Choice: Why OpenWebText is the Standard
It is common to pretrain a ~150 million parameter model with a diffusion transformer architecture on OpenWebText <d-cite key="Lou_Meng_Ermon_2024,Sahoo_Arriola_Schiff_Gokaslan_Marroquin_Chiu_Rush_Kuleshov_2024,Shi_Han_Wang_Doucet_Titsias_2024,arriolaBlockDiffusionInterpolating2025"></d-cite>. Like the original WebText, the data is obtained by scraping all outbound sites on Reddit with at least 3 karma, which serves as a data curation mechanism <d-cite key="radford2021learning"></d-cite>. This results in a large (~9 billion tokens), diverse, yet relatively high quality set of text. For this reason, it has become the de facto pretraining set for studying language models at this scale: it is usually close to the edge of what is attainable on an academic budget, but is still similar enough to pretraining data to obtain meaningful performance metrics. 

Additionally, since it is meant as a replication for WebText which GPT-2 was trained on, it is a very well-studied dataset <d-cite key="radford2021learning,Gokaslan2019OpenWeb"></d-cite>. This also enables us to use metrics such as generative perplexity under GPT-2 large as a proxy for data likelihood, which we discuss more in the following section. 

### LM1B is Shuffled at Sentence Level
While there are smaller datasets such as LM1B that can be used for training language models, it is important to note that these datasets often differ from pretraining data in substantial ways. **In particular, LM1B is 1 billion of tokens from news sources shuffled at a sentence level** <d-cite key="chelba2014billionwordbenchmarkmeasuring"></d-cite>.  As a result, there is no notion of coherence across different sentences, since the ordering is fundamentally random. This was intentional -- this benchmark was introduced in 2013, when neural networks were still being compared against n-gram models. This dataset was introduced as a benchmark for measuring whether neural networks could properly model language at the sentence level better than n-gram models. Even at the time of introduction, it was primarily intended for likelihood-based evaluation. For demonstrating language ability beyond generating random sentences, LM1B is not an ideal dataset for pretraining. This is why most diffusion language model papers use LM1B for only likelihood or zero-shot likelihood evaluation <d-cite key="Sahoo_Arriola_Schiff_Gokaslan_Marroquin_Chiu_Rush_Kuleshov_2024,arriolaBlockDiffusionInterpolating2025,sahoo2025diffusion"></d-cite>. 

## Limitations of Likelihood Evals with dLLMs
While the question of what scale to train models at and what data to use is a fairly closed topic, there still remains the evaluation problem. While the original GPT-2 paper demonstrates that pretraining on web-text enabled zero-shot task performance on a wide range of tasks, it is crucial to note that the performance usually required scaling up the number of parameters -- which is difficult when ~150 million is already quite expensive. Furthermore, some of the primary results are zero-shot likelihood across different unseen datasets across different models to demonstrate scaling behavior <d-cite key="radford2021learning"></d-cite>. This was useful as all models were autoregressive, and thus measured likelihood in the exact same way. With different ELBO formulations, comparing the likelihoods directly seems questionable <d-cite key="theis2016noteevaluationgenerativemodels"></d-cite>. 

### Different ELBOs, Different Slack to Likelihood
It is possible to express the log likelihood as follows, for any variational distribution $$q(\mathbf{z}\mid \mathbf{x})$$:

$$\log p(\mathbf{x}) = \mathcal{L}(q) + D_{\mathrm{KL}}\big(q(\mathbf{z}\mid \mathbf{x}) \,\Vert \, p(\mathbf{z}\mid \mathbf{x})\big)$$

where $$\mathcal{L}(q) = \mathbb{E}_{q(\mathbf{z}\mid \mathbf{x})}\left[\log \frac{p(\mathbf{x}, \mathbf{z})}{q(\mathbf{z}\mid \mathbf{x})}\right]$$ is the evidence lower bound (ELBO). Since $$D_{\mathrm{KL}} \geq 0$$, we have $$\log p(\mathbf{x}) \geq \mathcal{L}(q)$$, with equality if and only if $$q(\mathbf{z}\mid \mathbf{x}) = p(\mathbf{z}\mid \mathbf{x})$$. Crucially, the KL divergence term depends on both the true posterior --- which differs across models with different latent variable structures --- and the choice of variational family. As this gap is generally intractable to compute, direct comparison of ELBOs across models with different latent structures is unreliable for model selection <d-cite key="bishop2006pattern"></d-cite>.

<details markdown="1">
<summary><b>Likelihood Evals and Generative Quality</b></summary>

Even if likelihood comparisons between different ELBO formulations were valid, it still may not be relevant to modern language modeling, where the principal concern tends to be generative quality. <d-cite key="theis2016noteevaluationgenerativemodels"></d-cite> provides an argument for why likelihoods and generative fidelity tend to be independent of each other in high dimensions, and we provide a brief summary here. 

**Good Generations; Poor Likelihoods**

First, they discuss how to construct a model with excellent generative quality but poor likelihood evaluation through a look-up table with memorized examples from the training set. By definition, this model would place no mass on any other samples besides those that are memorized, which would result in a poor likelihood value for any reasonable validation set. However, by construction, the generative quality would be exactly the same as we would want from the target distribution -- since this model has just memorized exact samples from the training set. 

**Poor Generations; Good Likelihoods**

Second, they discuss how to construct a model with poor generative quality, but excellent likelihood values. To do this, they start with some model that attains a good likelihood value. They then show that by constructing a mixture between this model and some very poor model that outputs bad quality samples, they obtain a model that has close likelihood values to the original model but will almost always output poor generations. This follows from how likelihoods behave in high dimensions. For a more thorough argument, we highly recommend reading <d-cite key="theis2016noteevaluationgenerativemodels"></d-cite> -- while it was originally written in the context of image generative models, the core arguments are still relevant to language model evaluation. 

It is worth noting that the goal of likelihoods is somewhat orthogonal to directly ensuring good generative quality — likelihood measures how well a model compresses its training data, which for large-scale models serves as a proxy for downstream potential after finetuning and alignment. At the GPT-2 small scale, however, there is no further finetuning — generative quality is the final goal, and so it makes sense to measure it directly.

</details>

## Comparing Generative Quality
Given the difficulties with comparing ELBOs across models with different formulations, the field has moved towards generative metrics. These metrics — exemplified by generative perplexity for coherence and unigram entropy for diversity — are conceptually straightforward: they only require the ability to sample from the model. **However, used in isolation or at a single operating point, they can still lead to uninformative or misleading comparisons.**

In this section, we build up a principled framework for generative evaluation. We start from the ideal metric — KL divergence from the target distribution — and show how it decomposes naturally into generative perplexity and unigram entropy. This decomposition reveals why single-point comparisons are fundamentally ambiguous: the same KL divergence can manifest as many different perplexity-entropy pairs, and **minor changes in entropy can produce large changes in perplexity** due to the exponential relationship between the two. We then introduce generative frontiers as a natural solution, and show why **frontier dominance is a sufficient condition for lower KL divergence** — making it a principled basis for model comparison. We conclude by discussing what constitutes a reasonable entropy range and under what conditions the approximations underlying frontier analysis hold.

Throughout this section we use unigram entropy as the entropy axis, since it is the diversity metric the field already reports. This is the weakest link in the framework, and we return to it in the next section, where we examine how unigram entropy relates to joint entropy and what can be used in its place.

### Generative Perplexity and Unigram Entropy
Generative perplexity is a popular metric used for evaluating the generative quality of models at this scale. Intuitively, it reflects how confused some reference auto-regressive model is by the evaluated samples. More formally, generative perplexity is defined as follows, for a generative distribution $$q_{gen}$$ and a reference distribution $$p_{ref}$$: 

$$
\begin{align*}
\text{GenPPL} &= \exp\left(\mathbb{E}_{X \sim q_{gen}}\left[\frac{1}{n}\sum_{i=1}^{n} -\log p_{\text{ref}}(x_i \mid  x_{\lt i})\right]\right) \\
&= \exp\left(H(q_{gen}, p_{\text{ref}})\right).
\end{align*}
$$

This metric is popular because it is simple and relatively cheap -- all that is required is to be able to sample from $$q_{gen}$$ and evaluate $$p_{ref}$$, which can be done in a single forward pass with AR models.

However, generative perplexity faces significant limitations -- namely, it is possible for very repetitive sequences to achieve competitive perplexity results but still correspond to poor generative quality upon visual inspection <d-cite key="zheng2024masked"></d-cite>. As a result, the field has moved towards including unigram entropy results, which capture the diversity in word usage within a sequence. This directly captures the failure mode where the model uses repetitive sequences to achieve low perplexity. This metric is calculated by computing the empirical distribution over words across the entire sequence and computing the entropy. We denote this metric as $$\tilde{H}$$, and we include the definition below in terms of the empirical frequency for a sample $$\hat{p}$$: 

$$
\begin{align*}
\tilde{H}(q) = -\sum_{w \in \mathcal{V}} \hat{p}(w) \log \hat{p}(w)
\end{align*}
$$

### Relating Both Metrics to KL Divergence
Here we take a first-principles approach to understand why generative perplexity is sensitive to unigram entropy empirically. We can interpret the relation between generative perplexity and unigram entropy by looking at how the KL divergence between two distribution decomposes into a cross-entropy and entropy term. More formally, we have the following: 

$$
\begin{align*}
KL(q_{gen} \Vert  p_{ref}) = H(q_{gen}, p_{ref}) - H(q_{gen})
\end{align*}
$$

The first term is the cross-entropy between the generative distribution and the reference distribution, which is precisely what is used to calculate generative perplexity. The second term is the entropy of the generative distribution, which we can view as being approximated by the empirical unigram entropy.

**This reveals that the metrics the community already tracks together are not independent — they correspond to the two components of KL divergence from the reference distribution, providing a natural theoretical grounding for why both are necessary.**

However, the exact joint entropy $$H(q)$$ is intractable to compute, meaning we cannot measure the full KL divergence directly. This is why the field relies primarily on measuring cross entropy $$H(q_{gen}, p_{ref})$$, using unigram entropy to rule out degenerate cases. However, viewing both metrics through the lens of KL divergence reveals a subtler issue: simultaneously decreasing $$H(q_{gen}, p_{ref})$$ and $$H(q_{gen})$$ leaves the actual distance to the reference distribution unchanged, yet produces better generative perplexity. Critically, because generative perplexity is exponential in $$H(q_{gen}, p_{ref})$$, **even minor entropy shifts that leave the unigram entropy well within the reasonable range can produce large changes in generative perplexity** without any corresponding change in the actual distance to the target distribution. Thus even when entropy is reported as a sanity check, small differences between methods can flip rankings without reflecting meaningful differences in generative quality. 

We include a small interactive widget below, where it is possible to fix the KL divergence and observe how small changes in entropy can manifest as large generative perplexity shifts. 

<div class="l-body">
  <iframe src="{{ 'assets/html/2027-04-30-generative-frontiers/kl-sensitivity.html' | relative_url }}" frameborder="0" scrolling="no" width="100%" height="700px" loading="lazy"></iframe>
</div>

### Single Point Metrics are Insufficient
While this does meaningfully avoid extreme failure cases, **even minor entropy changes are sufficient to completely change relative performance between different models.** We include a visual comparison below using Duo, MDLM, and CANDI <d-cite key="sahoo2025diffusion,Sahoo_Arriola_Schiff_Gokaslan_Marroquin_Chiu_Rush_Kuleshov_2024,pynadath2025candihybriddiscretecontinuousdiffusion"></d-cite>. 

<div class="gf-light">{% include figure.liquid path="assets/img/2027-04-30-generative-frontiers/gen_ppl_temp_changes-light.png" class="img-fluid" %}</div>
<div class="gf-dark">{% include figure.liquid path="assets/img/2027-04-30-generative-frontiers/gen_ppl_temp_changes-dark.png" class="img-fluid" %}</div>

As shown, all of the entropies are relatively similar and seem reasonable -- there is no obvious "hacking" in terms of being overly repetitive. However, these minor changes in unigram entropy lead to completely different rankings between methods. And crucially, **none of these results are misleading or contradictory -- these are all performance metrics that can be obtained by tuning the temperature**, so all of these are valid. We include the temperatures used to achieve these results below. 

<div class="caption">Temperatures used for each plot.</div>

| Method | Left | Middle | Right |
| :-- | :-: | :-: | :-: |
| MDLM | 0.925 | 1.0 | 0.9 |
| DUO | 1.0 | 0.9 | 1.0 |
| CANDI | 0.875 | 0.925 | 0.95 |

Given the relation between entropy, generative perplexity, and KL divergence, it may seem that including both generative perplexity and unigram entropy is sufficient. However, we argue that single-point comparisons are insufficient as **LLMs parameterize many distributions** via inference-time settings, thus requiring a holistic metric; and **single-point entropy-perplexity pairs are ambiguous** in terms of divergence to the target distribution.

**LLMs Parameterize Many Distributions**

One reason for why single point comparisons are insufficient is that the models we want to compare do not operate at single points -- they really parameterize an entire range of generative distributions, depending on the specific inference-time strategies used.

For example, it is possible to adjust the entropy of the generative distribution by altering the temperature used inside the softmax. While reducing the entropy of the distribution allows for potentially better likelihoods due to the fundamental relation $$H(q) < H(q, p)$$, it does not determine by how much $$H(q, p)$$ will change as it is a lower bound. **Therefore there is no way of knowing how temperature affects KL divergence without directly measuring both metrics at that operating point.**

**Single Point Comparisons are Ambiguous**

Ignoring the fact that it is possible to tune each model to achieve potentially different KL divergences, single point comparisons are only informative about KL divergences in the scenario where one point achieves a strictly lower generative perplexity and higher entropy. In this case, it is possible to conclude that one point has a lower KL divergence than the other. 

However, strict dominance is unusual -- it is more often the case that a method achieves a superior perplexity and worse entropy or vice versa. **In these cases, it is not directly possible to determine which one is closer to the target distribution** without making assumptions on how differences in the generative perplexity / unigram entropy space correspond to KL differences, which depends on how accurate unigram entropy is in terms of capturing the precise values of $$H(q)$$. 

To illustrate this point, we have a small game below that illustrates how single point comparisons can be difficult to interpret. We use the simple relation of $$\text{GenPPL}(q) = \exp(KL(q \Vert  p) + H(q))$$ to construct various contours that represent different KL distances. We then apply a warping function to the entropy / perplexity space to represent that even if our unigram entropy preserves rankings, it is not necessarily true that unit changes in the approximation space correspond to unit changes in the target metric.  

<div class="l-body">
  <iframe src="{{ 'assets/html/2027-04-30-generative-frontiers/kl-minigame.html' | relative_url }}" frameborder="0" scrolling="no" width="100%" height="700px" loading="lazy"></iframe>
</div>

### Generative Frontiers: A Principled and Practical Solution
Generative frontiers offer a practical solution to both problems simultaneously. We can address the first problem by performing a sweep across a range of different temperatures used when computing the posterior distribution for each method. **This naturally allows us to vary the entropy of the generative distribution, which lets us make conclusions on an entire range of generative performance as opposed to a single operating point.**

Second, we can plot each temperature as an entropy-generative perplexity pair, and construct a frontier curve for each method. To compare methods at a fixed entropy, we can just fix the x value and measure where each frontier intersects this vertical line. We can do likewise for generative perplexity. Assuming that unigram entropy comparisons accurately reflect relative rankings in joint entropy, we can make principled claims about performance in terms of divergence to the target distribution: **if we match the generative perplexities and one method has a higher entropy, then it must have a lower KL divergence at that operating point.**

First, if the generative perplexities for $$q_1$$ and $$q_2$$ are equal, we have the following by definition of generative perplexity: 

$$
\begin{align*}
\text{GenPPL}(q_1) = \text{GenPPL}(q_2) &\implies H(q_1, p_{ref}) = H(q_2, p_{ref}) \\
\end{align*}
$$

Next, if we assume that $$H(q_1) > H(q_2)$$, we have the following: 

$$
\begin{align*}
KL(q_{1} \Vert  p_{ref}) &= H(q_1, p_{ref}) - H(q_1) \\
&= H(q_2, p_{ref}) - H(q_1) \\
&< H(q_2, p_{ref}) - H(q_2) \\
&= KL(q_2 \Vert  p_{ref})
\end{align*}
$$

Similarly, if we match the entropy and a method has a lower generative perplexity, it must also have a lower divergence at that operating point. **Thus by using generative frontiers, we can make supported claims about divergence to the reference distribution.**

Furthermore, dominating frontiers allow for much stronger claims: if a model has a strictly superior frontier than another, it implies that it is always closer to the target distribution at every operating point of interest. This is much more powerful than demonstrating outperformance at a single operating point. **Single point comparisons measure inference settings; generative frontiers compare model performance.**

We include an interactive widget below which allows for sliding along the generative frontiers for each method, and visualizing how NFE and generative perplexity comparisons change. We hope to illustrate that the different rankings that arise when changing the temperature of methods are really just different views of the same, static frontiers. 

<div class="l-body">
  <iframe src="{{ 'assets/html/2027-04-30-generative-frontiers/frontier-ranking.html' | relative_url }}" frameborder="0" scrolling="no" width="100%" height="700px" loading="lazy"></iframe>
</div>

### What is a Reasonable Entropy? 
It is natural to wonder what a reasonable entropy is -- if a model outperforms another at a very low entropy, this outperformance may not translate directly into better generations if the entropy is too far from actual language entropy. Thus a reasonable approach is to empirically measure the entropy across the validation set of OpenWebText and use it to define intervals across the entropy scale. We visualize the empirical distribution on the validation set below. 

<div class="gf-light">{% include figure.liquid path="assets/img/2027-04-30-generative-frontiers/owt_empirical_entropy-light.png" class="img-fluid" %}</div>
<div class="gf-dark">{% include figure.liquid path="assets/img/2027-04-30-generative-frontiers/owt_empirical_entropy-dark.png" class="img-fluid" %}</div>

**We find that most of the mass falls within 5.2-5.7, indicating entropies in this range are close to natural language**. This can be used to determine which entropies are important when making comparisons. We include a widget below where the entropy can be selected by moving a slider across the empirical PDF of the entropy distribution. This is used to find generative perplexity values for each method across a range of NFE. This gives a clear picture of how models perform when tuned to operate at the same entropy level. 

<div class="l-body">
  <iframe src="{{ 'assets/html/2027-04-30-generative-frontiers/entropy-frontier.html' | relative_url }}" frameborder="0" scrolling="no" width="100%" height="700px" loading="lazy"></iframe>
</div>

### What Frontier Analysis Assumes



1. Our reference model $$p_{ref}$$ is a good proxy for the data distribution. 
2. Generative perplexity accurately captures the ranking of cross entropies: $$H(q, p_{ref}) < H(q', p_{ref})$$ if and only if $$\text{GenPPL}(q) < \text{GenPPL}(q')$$.
3. Unigram entropy accurately captures the ranking of joint entropies: $$H(q) < H(q')$$ if and only if $$\tilde{H}(q) < \tilde{H}(q')$$. 

The first two assumptions are relatively easy to accept -- as GPT-2 Large is the standard for evaluating generative perplexity on OpenWebText and the entire GPT-2 was trained on the closed-source version of this dataset, it seems reasonable to accept it as a proxy distribution. Similarly, generative perplexity is an exponential of the AR NLL on generated sequences, which can be seen as a Monte-Carlo estimate of the true cross entropy $$H(q_{gen}, p_{ref})$$. 

The third assumption is the one that needs the most care. Unigram entropy is computed from the token counts of a single sample, while the quantity in the KL decomposition is the joint entropy of the model's distribution over whole sequences. The next section works out how the two are related, shows how the difference can be exploited, and replaces unigram entropy with a measure that is harder to exploit.

## Unigram Entropy is Not Joint Entropy


In the previous sections, we showed how unigram entropy and generative perplexity -- two commonly used metrics -- can be used together to produce more principled comparisons between models. However, unigram entropy is only a proxy for the joint entropy that the KL decomposition actually calls for. As shown by <d-cite key="franca2026hackinggenerativeperplexity"></d-cite>, this leaves the frontier vulnerable to samplers that exploit the gap between the two: a training-free sampler that repeats a fixed cycle of distinct tokens matches or beats every 
trained model on the unigram frontier. 

The reason is that unigram entropy is computed from the token counts of a single sample, so it ignores both the order of tokens within a sample and any repetition across samples -- text can be repetitive in structure without being repetitive in terms of vocabulary. 

We show that this can be addressed by replacing the entropy axis with a compression rate computed over the whole set of samples, which gives an upper bound on the joint entropy. The bound is loose, so only the ordering it induces is meaningful, but it is enough to separate all four of the trivial samplers from the trained models, while leaving the comparisons between trained models from the previous sections essentially unchanged.


### Relating Unigram Entropy to Joint Entropy

The third assumption above asks unigram entropy $$\tilde{H}$$ to rank models the way the joint entropy $$H(q)$$ would. To see when this can go wrong, we write out exactly how the two quantities are related, and what is thrown away in going from one to the other.

Let $$q$$ be a model's distribution over sequences $$x = (x_1, \dots, x_n)$$, let $$q_i$$ be the marginal distribution of the token at position $$i$$, and let $$\bar{q} = \frac{1}{n} \sum_{i=1}^{n} q_i$$ be the marginal averaged over positions -- the distribution of a token drawn from a uniformly random position. Unigram entropy is computed from the token counts of each sample, which discards the positions the tokens came from, so the quantity it estimates is $$H(\bar{q})$$. (With 1,024 tokens per sample the estimate is biased downwards, but this does not affect the argument.)

**Step 1: from the joint entropy to the marginal entropies.** The chain rule writes the joint entropy as a sum of conditional entropies:

$$H(q) = \sum_{i=1}^{n} H(x_i \mid x_1, \dots, x_{i-1})$$

Conditioning can only reduce entropy, so replacing each term with the unconditional entropy of that position gives an upper bound. The difference is the *total correlation* of the sequence:

$$\sum_{i=1}^{n} H(q_i) = H(q) + \underbrace{\sum_{i=1}^{n} I(x_i ; x_1, \dots, x_{i-1})}_{TC(q)}$$

**Step 2: from the marginal entropies to the unigram entropy.** Averaging the marginals over positions before taking the entropy can only increase it, because entropy is concave. The difference is the mutual information between a token and its position, where $$i$$ is drawn uniformly at random:

$$H(\bar{q}) = \frac{1}{n} \sum_{i=1}^{n} H(q_i) + I(i ; x_i)$$

Putting the two steps together:

$$H(\bar{q}) = \frac{1}{n} H(q) + \underbrace{\frac{1}{n} TC(q)}_{\text{dependence between positions}} + \underbrace{I(i ; x_i)}_{\text{dependence on position}}$$

**The quantity that unigram entropy estimates is the per-token joint entropy plus two non-negative terms.** Both terms measure structure. The first is what was dropped when the conditional entropies were replaced by marginal ones: how much each token is determined by the tokens before it. The second is what was dropped when positions were pooled: how much a token is determined by where it sits in the sequence. 

For unigram entropy to rank models correctly, these two terms need to be comparable between the models being compared. This is plausible for models trained on the same data and sampled in similar ways. But nothing in the metric enforces it: **a sampler can raise either term without raising the joint entropy at all, and unigram entropy will report the result as diversity.**

### Samplers that Exploit the Gap

The training-free samplers of <d-cite key="franca2026hackinggenerativeperplexity"></d-cite> can be read as constructions that load entropy into exactly these two terms. Each is built from the corpus statistics of OpenWebText, with no model involved:

- **Periodic-k** cycles through the $$k$$ most frequent tokens in a fixed order. Every sample is the same sequence, so $$H(q) = 0$$. The token at each position is fully determined by the position, so all of its unigram entropy sits in the second term: $$H(\bar{q}) = I(i ; x_i) = \log k$$.
- **Mirror-k** draws the first half of the sequence independently from the $$k$$ most frequent tokens, then copies it into the second half. The copy is pure dependence between positions: half of the marginal entropy is total correlation, and the joint entropy is half of what the token counts suggest.
- **Phrase bank-m** concatenates 5-token phrases drawn from the $$m$$ most frequent phrases in the corpus. The dependence within each phrase is again total correlation.
- **Top-k IID** draws every token independently from the $$k$$ most frequent tokens. Both gap terms are zero, so this sampler is a control: its unigram entropy is an honest account of its joint entropy.

We generate 256 samples of 1,024 tokens from each sampler and score them exactly as we score the models.

<div class="gf-light">{% include figure.liquid path="assets/img/2027-04-30-generative-frontiers/trivial_unigram-light.png" class="img-fluid" %}</div>
<div class="gf-dark">{% include figure.liquid path="assets/img/2027-04-30-generative-frontiers/trivial_unigram-dark.png" class="img-fluid" %}</div>
<div class="caption">Generative perplexity against unigram entropy for every (NFE, temperature) setting of the three models, and for the four training-free samplers. Periodic is shown for k = 200, 256, 300 and 400.</div>

The periodic sampler sits far outside the frontier of every trained model (the perplexity axis is inverted, so better is up): at unigram entropies of 5.3 to 5.9 nats, inside or above the range of natural text, it reaches a generative perplexity between 4 and 20, where the best model settings at the same unigram entropy are between 31 and 250. The mirror sampler lands among the models (46 at 5.18 nats, against a median of 38 for model settings at that entropy), even though half of its apparent entropy is not there. Phrase bank and Top-k IID are the only two that look worse than the models on this plot.

So unigram entropy is vulnerable in the way the decomposition predicts: text can be repetitive in structure without being repetitive in terms of vocabulary, and the samplers that exploit this are the ones that put their structure where the token counts cannot see it.

### Compression as a Bound on Joint Entropy

The fix suggested by the decomposition is to use an entropy estimate that keeps the conditional structure instead of dropping it. A general-purpose compressor does this. Compression ratios have previously been proposed as a diversity score for generated text <d-cite key="shaib2024standardizing"></d-cite>; here we connect the compressed length directly to the joint entropy, and use it as the entropy axis of a frontier.

**Why code length bounds entropy.** Let $$D = (x^{(1)}, \dots, x^{(N)})$$ be $$N$$ independent samples from $$q$$, and let $$\ell(D)$$ be the number of bits a lossless compressor needs to encode them. Because the encoding can be decoded, the code lengths satisfy the Kraft inequality $$\sum_{D} 2^{-\ell(D)} \le 1$$, which means that $$p_C(D) = 2^{-\ell(D)}$$ behaves as a probability model over sample sets. The expected code length is then a cross-entropy against that model, and a cross-entropy is never smaller than the entropy:

$$\mathbb{E}\left[\ell(D)\right] = \mathbb{E}\left[-\log_2 p_C(D)\right] \ge H(q^N) = N \cdot H(q)$$

Dividing by the total number of tokens gives a *compression rate* in bits per token that upper-bounds the per-token joint entropy:

$$R(q) = \frac{\mathbb{E}\left[\ell(D)\right]}{N \cdot n} \ge \frac{1}{n} H(q)$$

This is the same kind of object as generative perplexity. Generative perplexity is a cross-entropy between the samples and GPT-2 Large; the compression rate is a cross-entropy between the samples and the compressor's implicit model. The gap in the bound is the divergence between the two, so a better compressor gives a tighter bound.

**Why this accounts for repetitive structure.** A compressor reads the samples as one stream and encodes each token given everything it has already seen, so its implicit model factorizes as

$$-\log_2 p_C(D) = \sum_{t} -\log_2 p_C(d_t \mid d_1, \dots, d_{t-1})$$

where $$d_t$$ runs over the tokens of all $$N$$ samples in order. These are conditional terms, of the kind Step 1 above replaced with marginals, and the conditioning reaches back across sample boundaries. A dictionary compressor makes this concrete: a span that has occurred before is encoded as a pointer to the earlier occurrence, at a cost of a few bits regardless of its length. A repeated cycle, a copied half, a reused phrase and a duplicated sample are all cheap. Structure of either kind in the decomposition lowers the rate, as it should.

**What we compute.** We take the 256 samples for a setting as GPT-2 token ids, pack each id into 16 bits, concatenate them, and compress with LZMA using a dictionary large enough to hold the whole set. Unlike the gzip-based ratio of <d-cite key="shaib2024standardizing"></d-cite>, whose window covers only a few thousand tokens, this makes repetition between any two samples visible. The code length depends on the order of the samples while the entropy does not, so we average over 16 random orderings; the spread between orderings is below 0.1%. Unlike unigram entropy, this is a property of the whole set of samples, not an average of per-sample values.

**What the bound does and does not say.** The bound runs in one direction. A low rate is a certificate: no set of samples can have more entropy than the bits it compresses to. A high rate certifies nothing, since structure the compressor cannot model is charged as if it were randomness. LZMA is a weak model of language -- real OpenWebText compresses to 9.8 bits per token, where GPT-2 Large assigns it roughly 4 <d-cite key="franca2026hackinggenerativeperplexity"></d-cite> -- so the rate is far from tight, and for ordinary text it is numerically larger than the unigram entropy (5.43 nats is 7.8 bits). We therefore use it the same way we used unigram entropy: as an axis for ordering operating points, not as an estimate of $$H(q)$$.

<div class="gf-light">{% include figure.liquid path="assets/img/2027-04-30-generative-frontiers/trivial_compression-light.png" class="img-fluid" %}</div>
<div class="gf-dark">{% include figure.liquid path="assets/img/2027-04-30-generative-frontiers/trivial_compression-dark.png" class="img-fluid" %}</div>
<div class="caption">The same points as the previous figure, with unigram entropy replaced by the compression rate.</div>

On this axis all four samplers separate from the models. The periodic sampler collapses to about 0.02 bits per token, where the model settings span 3.4 to 12.8. The other three keep moderate rates, but their perplexity is three to nine times that of model settings at the same rate: the mirror sampler has a perplexity of 46 at 5.5 bits per token, where the models have a median of 14. Top-k IID is separated for a different reason than the rest. It has no structure to find, and its rate is an honest reflection of its entropy; it is simply a poor sampler at that entropy.

### Frontiers on the Compression Axis

The remaining question is whether changing the axis changes the conclusions of the previous sections for trained models. We first compare the two entropy measures directly across all 335 settings.

<div class="gf-light">{% include figure.liquid path="assets/img/2027-04-30-generative-frontiers/joint_rate_vs_unigram_entropy-light.png" class="img-fluid" %}</div>
<div class="gf-dark">{% include figure.liquid path="assets/img/2027-04-30-generative-frontiers/joint_rate_vs_unigram_entropy-dark.png" class="img-fluid" %}</div>
<div class="caption">Compression rate against unigram entropy for every setting of each model. Each curve is one NFE, traced out by temperature; the grey points are the other two models.</div>

For trained models the two measures are close to monotone functions of each other: the rank correlation across all settings is 0.99, and within every (model, NFE) curve they order the temperatures identically. Real OpenWebText, at 9.8 bits per token and 5.43 nats, falls on the same curve. The visible departure is at low NFE, where samples compress up to 0.9 bits per token worse than their unigram entropy would predict -- the two gap terms are not the same for a model sampled in 8 steps as for the same model sampled in 512.

<div class="gf-light">{% include figure.liquid path="assets/img/2027-04-30-generative-frontiers/frontier_ppl_vs_joint_rate-light.png" class="img-fluid" %}</div>
<div class="gf-dark">{% include figure.liquid path="assets/img/2027-04-30-generative-frontiers/frontier_ppl_vs_joint_rate-dark.png" class="img-fluid" %}</div>
<div class="caption">Generative frontiers with the compression rate as the entropy axis, one panel per NFE.</div>

The frontiers are roughly the same as before. DUO has the best or tied-best frontier at every NFE on both axes. CANDI is ahead of MDLM at 8 and 16 steps and behind it from 64 steps on, on both axes. The differences are in the margins: at 8 steps the gap between MDLM and the other two shrinks (DUO's perplexity is about 50% of MDLM's at matched unigram entropy and about 60% at matched compression rate), and at 32 steps CANDI goes from slightly ahead of MDLM to level with it.

**The compression rate separates the constructed samplers from the trained models, and leaves the comparisons between trained models essentially unchanged.** Frontier analysis did not depend on unigram entropy in particular; it depends on having an entropy axis that orders operating points correctly, and a compression rate is one that is harder to exploit.

## What Frontiers Do Not Measure

Even with a better entropy axis, a frontier answers one question: how close a model's samples are to the reference model, at a given level of diversity. Both axes are computed from the model's samples alone. Generative perplexity asks whether GPT-2 Large finds the samples likely, and the entropy axis asks how spread out they are; neither asks whether the samples cover the data distribution. In terms of the decomposition, a frontier tracks $$KL(q \Vert p_{ref})$$ and says nothing about the other direction, so a model that produces fluent and varied text about a narrow slice of the data is not penalized. This is the gap that distribution-level metrics are designed to fill. <d-cite key="franca2026hackinggenerativeperplexity"></d-cite> argue for reporting a profile of metrics in place of any single one, including a compression-based divergence that is measured in both directions against reference text, and <d-cite key="kornhardt2026sol"></d-cite> compare generated and reference text through the distributions of their hidden-state representations. We see these as complementary to frontiers, not as replacements: frontiers account for the fact that every sampler has a tunable operating point, and any single-number metric, however well designed, is still reported at one operating point and inherits the problem described in the first half of this post.

The compression axis has limits of its own. It is an upper bound that runs in one direction, so it can expose structure but cannot certify its absence: a sampler whose regularities the compressor cannot model will still be charged as if it were random. It depends on the choice of compressor, and a stronger one would give a tighter bound. It also depends on the number of samples. With 256 samples the compressor is still learning the text as it goes -- on real OpenWebText the cost of each additional sample is still falling at the end of the set -- which is one face of the point made by <d-cite key="franca2026hackinggenerativeperplexity"></d-cite> that joint entropy cannot be estimated at the sample sizes used for benchmarking. We do not claim to estimate it; we only use the rate to order operating points. Finally, the rate is a property of the set and not of each sample, which is what lets it see collapse across samples: <d-cite key="kornhardt2026sol"></d-cite> show that duplicating samples lowers generative perplexity while leaving token entropy unchanged, and in our checks a set in which half of the samples are duplicates compresses to half the rate.

## Interesting Side Note: 50k Steps is Sometimes Good Enough 
We can use frontier analysis to observe something that may be of interest to those working on pretraining -- often, the generative performance of models very early on in training (50k) steps is quite close to the model's ability after 1,000,000 steps. We visualize this below by pretraining Duo, MDLM, and CANDI for 50k steps and comparing against the frontiers generated by fully trained checkpoints. As one can observe,  **the generative frontiers of models after 50k steps closely match the performance at 1 million steps.** Thus when iterating on an algorithm / training framework, it is most likely more than sufficient to use 50k steps -- if a model does not work by this point, it will probably not work by 1,000,000 steps. While this may have already been implicitly known by those that have pretrained models at this scale, it is probably surprising how close the frontiers of these models are.

This may indicate a limitation of either generative perplexity or this scale of models in terms of measuring model performance -- it is a commonly known fact that training for longer improves performance on downstream tasks. It is not known whether the above saturation is a result of model capacity or perplexity being unable to capture fine-grained differences in model capability.
<div class="gf-light">{% include figure.liquid path="assets/img/2027-04-30-generative-frontiers/training_behavior-light.png" class="img-fluid" %}</div>
<div class="gf-dark">{% include figure.liquid path="assets/img/2027-04-30-generative-frontiers/training_behavior-dark.png" class="img-fluid" %}</div>

This observation itself is a product of frontier analysis — it would be difficult to draw this conclusion reliably from single-point comparisons alone, where logit calibration could easily obscure the similarity.

## Conclusion 
We hope this blog serves as a useful reference for researchers working on diffusion language models at this scale. As the field continues to develop new objectives, noising processes, and inference algorithms, having a principled evaluation methodology will only become more important. We believe that generative frontiers are a step in this direction — the metrics the community already relies on can be naturally interpreted jointly through the lens of KL divergence, and frontier analysis provides the framework to do so.

The second half of this post is a caution about our own proposal. Unigram entropy is convenient because it is already reported, but it is a proxy, and the decomposition above shows exactly what it leaves out. Replacing it with a compression rate costs a few lines of code and no additional model, closes the most direct ways of exploiting the gap, and does not change the picture for the trained models we tested. We would encourage reporting frontiers on both axes, alongside distribution-level metrics that measure what frontiers cannot.
