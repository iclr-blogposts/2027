---
layout: distill
title: Mathematical Intuitions Behind Long-Context Attention
description: >-
  Long-context transformers must preserve useful information from the past and read it efficiently. This article uses attention as an expectation and the cache as a memory representation to explain the costs and failure modes of representative approaches.
date: 2027-04-30
future: true
htmlwidgets: true
authors:
  - name: Anonymous
bibliography: 2027-04-30-mathematical-intuitions-behind-long-context-attention.bib
toc:
  - name: "2. Framework I: Attention as an Expectation"
  - name: "3. Framework II: Attention as Memory Representation"
  - name: "4. Conclusion: A Mathematical Model of Efficient Attention"
  - name: "Appendix"
---

# Mathematical Intuitions Behind Long-Context Attention


## Abstract

Long-context transformers face 2 separate problems: preserving a useful representation of the past **and** reading that representation efficiently.

This article develops two mathematical lenses on these problems. First, we model attention operation as an expectation of value vectors under query-dependent property distribution.
We then explain a handful of different sparse attention algorithms using statistical concepts like expectation concentration, redundancy, sampling and partitioning.

Second, we model long context as a memory representation problem where update policy must anticipate queries that may not exist yet. Local windows, attention sinks, heavy hitters, token merging and kernelized states embody different assumptions about that future.

With small counterexamples and simple mathematical intuition, we connect representative methods, distinguish their costs and failure modes, and explain why preserving attention mass is useful but *not synonymous* with model behavior.


### Cost of Long Context

For an attention head at a decoding step,\
$q,k_i\in\mathbb R^d$, $v_i\in\mathbb R^{d_v}$, and let $n$ denote eligible cached positions.

Define

$$z_i=q^\top k_i/\sqrt d,\quad a_i=e^{z_i},\quad Z=\sum_i a_i,\quad p_i=a_i/Z,\qquad o=\sum_i p_i v_i$$

- With a KV cache we do not recompute earlier projections. We still score $n$ keys and aggregate $n$ values $\to O(nd+nd_v)$ per query head.
- Prefill has a different cost: full causal attention across $n$ input tokens cost quadratic pairwise interactions.
- FlashAttention <d-cite key="source01"></d-cite> changes IO (IO Locality) + intermediate storage, *not* the mathematical attention result or the number of dense interactions. In decoding, repeated cache reads can be bandwidth-bound, depending on hardware and batching.
    - For $L$ layers, $H_{KV}$ key/value heads, $key\_dim=val\_dim=d$, $b$ bytes per element, raw cache storage $= 2LnH_{KV}db$.
    - @ 32 layers, 8 KV heads, 128-d BF16, it's $\approx 131k$ bytes per token.
    - At 128k tokens, that is 15.6GiB per sequence, *plus* allocator overhead, weights...
- GQA reduces the number of stored KV heads, not necessarily the number of query heads.
- Offloading moves storage to a different tier without making the information disappear.

There are two levers: reduce what we store, or reduce what we access per read. The former changes which future questions can be answered; the latter changes the cost and accuracy of the current answer. Some methods do both.

## 2. Framework I: Attention as an Expectation

For standard full attention, attention scores is given by:

$$p(i\mid q)=\frac{\exp(q^\top k_i/\sqrt d)}
{\sum_{j=1}^{N}\exp(q^\top k_j/\sqrt d)}$$

and, output:

$$o(q)=\sum_{i=1}^{N}p(i\mid q)v_i$$

We can model the output of the softmax (attention scores) as a probability distribution over token positions, and visualize the output, $o$ for query $q$ as:

$$o(q)=\mathbb E_{I\sim p(\cdot\mid q)}[v_I]$$

Even though this is mathematically equivalent to the original softmax formulation, it gives us a different way to think about making it more efficient.\
Instead of asking how to compute attention over all tokens faster, we can ask: how accurately can we estimate the attention output by looking at only a fraction of the context?

That depends on three properties:
- Probability concentration: Is most of the attention weight concentrated on a small number of tokens, or, spread over many?
- Value geometry: Do different tokens carry different information in their value vectors, or mostly similar?
- Access cost: How much computation and memory access are required to identify and retrieve the relevant key-value pairs?

These properties give rise to different approximation strategies, which we explore further.

### 2.1 Truncations

#### 2.1.1 Concentration: how many terms matter?

Concentration determines how aggressively we can sparsify attention. For sorted attention probabilities $p_{(1)}\geq p_{(2)}\geq\cdots$, define the cumulative mass curve:
$m(k)=\sum_{i=1}^{k}p_{(i)}$

It's direct way to reason about the retrieval budget: how many tokens must we retain to preserve a desired fraction of the attention distribution?

Also, attention concentration is *not* a fixed property of a model or a specific attention head. As the query changes, attention may shift from high concentration on a few positions to being distributed across many. A fixed token budget can, therefore, waste compute on some queries while dropping significant attention mass for others.

<figure style="text-align: center;">
  <img src="{{ 'assets/img/2027-04-30-mathematical-intuitions-behind-long-context-attention/cumulative_mass.svg' | relative_url }}" alt="Cumulative attention mass for three distributions over 32 tokens" style="width: 100%; max-width: 700px; height: auto;">
  <figcaption>Different attention distributions require different retrieval budgets to retain 90% of the probability mass. Illustrative distributions, not real measurements.</figcaption>
</figure>

This motivates **adaptive sparsification** strategies that aim to preserve a target amount of attention mass rather than a predetermined number of tokens.

The challenge is that computing this fraction requires knowing full denominator value in softmax op, which is the very computation we are trying to avoid. Adaptive retrieval thus requires an efficient way to estimate/cap retained attention weight.

#### 2.1.2 Highest Weights are a Natural Choice

We formulated attention as an expectation over the value vectors. One obvious way to approximate the expectation values is to restrict ourselves to a *subset of possible outcomes*. If most of the probability mass is concentrated on a few tokens, perhaps we can approximate the expectation using only those tokens.

Let's say we retain a subset $S$ of the original context. Let $m$ denote the total attention mass retained: $m=\sum_{i\in S}p_i$\
We now compute softmax only over $S$, so, the attention weights are also renormalized to sum to one:

$$\tilde p_i=\begin{cases}p_i/m & i\in S\\0 & i\notin S\end{cases}$$

Attention output:
$$\hat o=\frac{1}{m}\sum_{i\in S}p_iv_i$$

Notice how renormalized attention weights define a *conditional probability distribution* over the retained tokens. So, we can model truncated attention as a conditional expectation:

$$\boxed{\hat o(q)=\mathbb E_{I\sim p(\cdot\mid q)}[v_I\mid I\in S]}$$

We are approximating the original expectation by conditioning on a subset of its possible outcomes.

Now, If we can only retain $k$ tokens, selecting those with the highest attention weights maximizes the retained mass. But what does this guarantee mathematically?

Tzachristas et al. <d-cite key="source02"></d-cite> discuss this: we can measure the difference between original and truncated attention distributions (results are directly from the paper):

- **Total variation distance:**

  $$D_{TV}(p,\tilde p)=1-m$$

- **Reverse KL divergence:**

  $$D_{KL}(\tilde p\|p)=-\log m$$

Both quantities decrease as the retained mass increases. Therefore, exact top-k selection minimizes both distances for a given token budget.

This provides a mathematical justification for top-k attention: it is optimal for preserving the attention probability distribution under these metrics.

However, our ultimate objective is *not* to approximate the probability distribution itself, but the expectation value computed under that distribution.

So, can we infer that minimizing the difference between the original and truncated distributions direcly minimize the difference between their corresponding expectations? To answer this, we need to look beyond the attention weights and consider the value vectors themselves.



#### 2.1.3 Redundancy: Weights Tell *where*, Values tell *what*

To understand the effect of discarding tokens, let us divide the original context into two groups:

- **Retained tokens ($S$):** have attention mass $m$
- **Discarded tokens ($D$):** have remaining mass $1-m$

From our expectation formulation, we can define two conditional expectations: one over the retained tokens, another over the discarded ones.

$\mu_S=\mathbb E_p[v_I\mid I\in S]=\frac{\sum_{i\in S}p_iv_i}{m}, \qquad \mu_D=\mathbb E_p[v_I\mid I\in D]=\frac{\sum_{i\in D}p_iv_i}{1-m}$$

We can express the original attention output as a weighted combination of these two conditional expectations: $o=m\mu_S+(1-m)\mu_D$

While, sparse attention's output is: $\hat o=\mu_S$

Subtracting the two gives us a useful identity [2, §5.2]:

$$\boxed{\|o-\hat o\|=(1-m)\|\mu_D-\mu_S\|}$$

<figure style="text-align: center;">
  <img src="{{ 'assets/img/2027-04-30-mathematical-intuitions-behind-long-context-attention/truncation_geometry.svg' | relative_url }}" alt="Dense output lies between retained and discarded conditional means" style="width: 100%; max-width: 700px; height: auto;">
  <figcaption>The dense output is a weighted average of the two conditional means. Truncation moves it to the retained mean; the displacement scales with discarded mass and the distance between the means. Illustrated with retained mass 0.75.</figcaption>
</figure>

From a statistical perspective, this formulates the bias introduced by truncation. By restricting ourselves to a subset of the full distribution, we replace the true expectation with a *conditional* expectation. The two need not be equal, even when we retain the highest-probability outcomes.

So, approximation error depends on two factors:

- **Discarded attention mass $(1-m)$:** how much of the original probability distribution we have discarded.
- **Value discrepancy $\|\mu_D-\mu_S\|$:** how different the discarded information is from the information we retained.

Two extreme cases are possible:

- If all value vectors are the same, even retaining a single token is enough to reproduce the exact attention output, no matter what the attention weight was.
- If the discarded value vectors were in substantially different directions, i.e. they had substantially different information, even a small amount of discarded mass can lead to a lot of error.


**Numerical example**

Consider four tokens with the following attention weights and scalar values:

| Token | Attention weight | Value |
|---|---:|---:|
| A | 0.375 | +1 |
| B | 0.375 | +1 |
| C | 0.125 | −1 |
| D | 0.125 | −1 |

Full attention output:
$$o=0.375+0.375-0.125-0.125=0.5$$

Say, we can only retain 2 tokens.

| | Top-k (A, B) | Alternative (A, C) |
|---|---:|---:|
| Retained mass | 0.75 | 0.50 |
| Attention output | 1.0 | 0.5 |
| Approximation error | 0.5 | 0.0 |

Interestingly, the subset that retains *less* attention mass reproduces the original output exactly. The top-k subset, on the other hand, retains more mass but loses the contribution of the *negative* values.

This illustrates an important distinction: **preserving attention weights is not necessarily the same as preserving the information aggregated by attention.** Value-aware Approximate Attention <d-cite key="source03"></d-cite> makes this exact point.

Still, top-k remains a reasonable strategy. If the max distance between any two value vectors is

$$D_V=\max_{i,j}\|v_i-v_j\|,$$

then our error identity show that:

$$\|o-\hat o\|\leq(1-m)D_V$$

By maximizing retained mass, top-k minimizes this upper bound, *even though it may not minimize the actual error for a particular set of value vectors*

#### 2.1.4 Finding the Terms Without Reading Everything

Re-iterating our approximation of attention with conditional expectation over a context subset:  $\hat o(q)=\mathbb E_p[v_I\mid I\in S]$

Here we have assumed that we *already know* which tokens belong to $S$. If identifying the highest-probability tokens requires computing the attention scores for every key, we still need to read the entire key cache.

So, how can we efficiently identify this subset for coditional expectation?

We know that softmax function preserves the ordering of attention scores:

$$p_i>p_j\iff q^\top k_i>q^\top k_j$$

Therefore, finding the tokens with the highest attention weights is same as finding the keys with the largest inner products with the query. This is a well-known retrieval problem called **Maximum Inner Product Search (MIPS)**.

Several papers exploit this observation:

**1. RetrievalAttention <d-cite key="source04"></d-cite>**: exploiting search geometry

One obvious way is to build a vector embedding (vector index) table or the keys and use that to retrieve the most relevant tokens for each query.

However, the query and key vectors are produced by *different learned projections* and have different distributions. Two keys that are close to each other in vector space are not necessarily relevant to the same queries.

RetrievalAttention addresses this by constructing a query-aware search index:

- During prefill, identify keys that receive high attention scores from observed queries tokens.
- Find other keys that are frequently retrieved by the same queries, and connect them.
- At decoding, use these connections to efficiently navigate towards relevant keys.

Essentially, we try to organized keys based on query access patterns, rather than solely on how similar they are to each other.

**2. Quest <d-cite key="source05"></d-cite>**: estimating relevance at a coarser granularity

Quest groups consecutive KV entries into pages and estimates the max possible attention score within a page.

For a coordinate $j$, a page stores min and max key values, denoted by $l_j$ and $u_j$. Given a query $q$, we compute upper bound similarities with any key in that page:

$$\max_{i\in\text{page}}q^\top k_i\leq\sum_j\max(q_jl_j,q_ju_j)$$

This provides a score for the entire page's potential relevance at once.

**3. SparQ <d-cite key="source06"></d-cite>**: estimating relevance in fewer dimensions. Reduce the cost of computing each Q-K score.

From $q^\top k_i=\sum_jq_jk_{ij}$, if a few coordinates of the query have large magnitudes, we can approximate this inner product using only those coordinates.

SparQ estimates attention scores using a subset of dimensions, before retrieving the complete keys and values of selected tokens.

---

From our statistical perspective, these retrieval techniques do not change how we approximate the expectation. They only provide computationally efficient ways of identifying the subset.

However, since these techniques may not recover the exact top-k subset, another question arises: how does the retrieval accuracy affect the accuracy of estimated expectation value?

#### 2.1.5 Good Retrieval $\neq$ High Attention Mass

A common metric for evaluating retrieval algorithms is recall@k. If $T$ is the exact top-k set and $S$ is the retrieved set, then

$$\text{Recall@k}=\frac{|S\cap T|}{k}$$

However, recall treats every retrieved token as equally important, regardless of its attention weight.

Consider the following four tokens:

| Token | Attention logit | Attention weight | Value |
|---|---:|---:|---:|
| A | 4 | 0.9304 | +1 |
| B | 1 | 0.0463 | −1 |
| C | 0 | 0.0170 | 0 |
| D | −1 | 0.0063 | 0 |

The exact top-2 set consists of tokens A and B. The dense attention output is approximately $0.8841$.

Now let's consider two retrieval algorithms that each recover *one* of top-2 tokens.

| | Algorithm 1 (A, C) | Algorithm 2 (B, C) |
|---|---:|---:|
| Recall@2 | 50% | 50% |
| Retained attention mass | 0.9474 | 0.0634 |
| Attention output | 0.9820 | −0.7311 |
| Approximation error | 0.0979 | 1.6152 |

So, both algorithms have identical recall. But, they produce very different attention outputs. The second algorithm misses the token that carries most of the attention mass.

<figure style="text-align: center;">
  <img src="{{ 'assets/img/2027-04-30-mathematical-intuitions-behind-long-context-attention/01-four-token.png' | relative_url }}" alt="Same retrieval recall, different attention mass and output" style="width: 90%; max-width: 760px; height: auto;">
  <figcaption>Same retrieval recall, different attention mass and output</figcaption>
</figure>


This gives us three distinct ways of evaluating a retrieval-based attention approximation:

- **Retrieval recall:** Did we retrieve the highest-scoring tokens?
- **Retained attention mass:** How much of the original attention distribution did we preserve?
- **Attention output fidelity:** How accurately did we reproduce the weighted combination of value vectors?

Each metric captures something that the preceding metric does not. Ultimately, we also care about how these approximations affect the model's predictions.

### 2.2. Sampling: when a few large terms are not enough

#### 2.2.1 A different estimator of the same expectation

So far, we approximated attention by using a subset of the full expectation distribution. This works well when the attention distribution is highly concentrated.
But then what if we don't know how spread out the attention is? Can we estimate the expectation through sampling?

From,  $o(q)=\mathbb E_{I\sim p(\cdot\mid q)}[v_I]$

Suppose we independently sample $b$ *token positions* from the attention weights distribtion, with replacement: $I_1,\ldots,I_b\sim p$

We can use that to estimate the attention output by averaging the corresponding value vectors:

$$\hat o=\frac{1}{b}\sum_{j=1}^b v_{I_j}$$

This is a Monte Carlo estimate of the original attention output. It has 2 properties:

- **Unbiased:** on average, the estimated output matches full attention output: $\mathbb E[\hat o]=o$

- **Expected error reduces with sample size:**

  $\mathbb E[\|\hat o-o\|^2]=\frac{\sigma_V^2}{b}$

  where $\sigma_V^2=\sum_i p_i\|v_i-o\|^2$ measures the distribution of value vectors around the true attention output


**Truncation versus sampling**

So, we approximate the same expectation in different ways:

| Property | Deterministic top-k | Monte Carlo sampling |
|---|---|---|
| Bias | Generally nonzero | $0$ |
| Sampling variance | $0$ | Generally nonzero |
| Expected sq. approx. error | $(1-m)^2\|\mu_D-\mu_S\|^2$ | $\sigma_V^2/b$ |


**Example 1: Concentrated Attention**

Using same examples as before:

Attention weights: $(0.375,0.375,0.125,0.125)$ and values $(1,1,-1,-1)$.

Full attention output $o=0.5$,  variance of the values under the attention distribution is $\sigma_V^2=0.75$.

Using a budget of 2 tokens or samples:

- Top-2 gives $o=1$, and squared error $0.25$
- Monte Carlo sampling gives an expected squared error $0.75/2=0.375$

In this case, deterministic truncation performs better in expected squared error.

**Example 2: Diffuse Attention**

Consider 8 equally-weighted tokens with values $(1,1,1,1,-1,-1,-1,-1)$

Full attention output $o=0$, and the value variance $\sigma_V^2=1$.

Using the same budget:

- Top-2, assuming ties are broken by selecting the first 2 pos, gives $o=1$, squared error of $1$.
- Monte Carlo sampling gives an expected squared error of $1/2=0.5$.

Here, sampling performs better than this particular deterministic selection.

Neither approach is universally superior. Their performance varies with concentration of attention distributions and geometry of the value vectors.

But again, sampling directly from the attention distribution requires us to compute all of the attention scores.
Can we instead sample from a more easily computable distribution?

#### 2.2.2 Importance sampling without the dense denominator

Full attention output can be written as a ratio of two sums:

$$o=\frac{\sum_i a_iv_i}{\sum_i a_i},$$

where

$$a_i=\exp(q^\top k_i/\sqrt d)$$

Instead of sampling directly from the attention distribution $p_i=a_i/Z$, suppose we sample from another distribution $r(i)$ that is easier to access. This is called the *proposal distribution*.

The problem is that some tokens may now be sampled more frequently than their attention weights would suggest, while others may be sampled less frequently.

We can correct for this mismatch by assigning each sampled token an importance weight:

$$w_i=\frac{a_i}{r(i)}$$

To see why this works, consider the expectation of the weighted value under the proposal distribution:

$$\mathbb E_{I\sim r}[w_Iv_I]
=\sum_i r(i)\frac{a_i}{r(i)}v_i
=\sum_i a_iv_i$$

Similarly,

$$\mathbb E_{I\sim r}[w_I]=\sum_i a_i=Z$$

Thus, we can estimate both the numerator and the denominator using samples from the proposal distribution.

Given $b$ independent samples $I_1,\ldots,I_b\sim r$, we obtain the following estimator:

$$\boxed{\hat o_{SN}=
\frac{\sum_{j=1}^b w_{I_j}v_{I_j}}
{\sum_{j=1}^b w_{I_j}}.}$$

This is known as **self-normalized importance sampling**.

Its main advantage is that we do not need to know the full softmax denominator. We only need to compute the attention scores and proposal probabilities of the sampled tokens.

There are, however, a few important considerations:

- Unlike the ideal Monte Carlo estimator discussed earlier, this estimator is generally biased for a finite number of samples, because we are taking a ratio of two estimates.
- Under appropriate conditions, it converges to the true attention output as the number of samples increases.
- The proposal distribution must assign nonzero probability to every position that contributes to attention.
- If the proposal distribution is very different from the attention distribution, some importance weights may become extremely large, leading to unstable estimates.

The choice of proposal distribution therefore introduces another trade-off: it should be inexpensive to sample from, while assigning sufficient probability to the tokens that matter.

**MagicPIG <d-cite key="source07"></d-cite>: sampling instead of retrieving**

MagicPIG applies this general statistical intuition using locality-sensitive hashing (LSH).

Rather than explicitly finding the highest-scoring keys, it uses hashing to efficiently obtain sampled candidates and corrects for the resulting sampling probabilities. Its practical sampling scheme differs from the idealized independent sampling formulation above.

The important conceptual shift is that we no longer require the selected tokens to be the highest-scoring ones. Instead, we want them to collectively provide a good estimate of the attention output.

This makes sampling particularly interesting when attention is distributed across many tokens, and deterministic truncation would discard a substantial part of the distribution.

### 2.3. Hybrid strategies: calculate the head, estimate the tail

We have so far seen 2 ways of approximating attention expectation:

- **Truncation:** compute the contributions from important tokens, renormalize the retained weights; discard the rest.
- **Sampling:** estimate the contribution of the entire distribution using a limited number of samples.

We can try to combine the two. Decomposition of the original attention output from before: $o=m\mu_S+(1-m)\mu_D$

Instead of completely ignoring the discarded contribution, we could:

- Compute conditional expectation over the highest-weight tokens exactly.
- Estimate the remaining attention mass.
- Approximate the conditional expectation over the remaining tokens.

So we get a hybrid estimator:
$$\boxed{\hat o=\hat m\mu_S+(1-\hat m)\hat\mu_D.}$$


#### 2.3.1 Sampling the tail

We can use *stratified estimation*: we divide a distribution into groups and estimate their contributions separately.

Say the true retained mass was $m$, lets draw $b_D$ independent samples from the conditional distribution over the *discarded* tokens. Now use those samples to estimate the discarded conditional mean $\mu_D$. Now, hybrid estimator is unbiased; its expected squared error:

$$\mathbb E[\|\hat o-o\|^2]
=(1-m)^2\frac{\sigma_D^2}{b_D},$$

where $\sigma_D^2$ is the variance of the discarded value vectors.

The intuition is useful for attention:

- A small number of dominant tokens can be handled exactly.
- The remaining tokens can be handled through sampling.
- The variance introduced by sampling the tail is scaled down by the square of its probability mass, $(1-m)^2$.

However, this idealized formulation assumes that we know the retained mass and can sample from the conditional tail distribution.

#### 2.3.2 Estimating the tail without sampling

Can we instead approximate tail tokens' contribution using information we already have?

SparQ <d-cite key="source06"></d-cite> estimates the retained attention mass and uses a running mean of the cached value vectors, $\bar v$, as a proxy for the discarded conditional mean.

Conceptually, this gives: $\hat o=\hat m\mu_S+(1-\hat m)\bar v$

The intuition is that if the discarded value vectors are reasonably well represented by the average value vector, we can approximate their collective contribution without retrieving them individually.Of course, this assumption does not always hold.

Other approaches, such as vAttention <d-cite key="source08"></d-cite>, combine deterministic selection with sampling to control attention approximation error.

#### 2.3.3 Understanding the sources of hybrid estimation error

Our hybrid formulation introduces two quantities that need to be estimated: the retained mass and the discarded conditional mean.

Subtracting the original attention output from our hybrid estimate gives:
$$
\hat o-o=
(\hat m-m)(\mu_S-\mu_D)
+(1-\hat m)(\hat\mu_D-\mu_D).
$$

This expression separates the error into two components:

- **Mass estimation error:** even with the correct estimate of the discarded conditional mean, assigning it the wrong weight will distort attention output.
- **Tail estimation error:** even with current estimation of the discarded mass, an bad estimate of discarded conditional mean will distory attention too.

Thus, a good hybrid approximation must account for both the probability distribution and the geometry of the value vectors.

#### 2.3.4 A numerical example

Consider the following four tokens:

| Token | Attention weight | Value |
|---|---:|---:|
| A | 0.4 | 1 |
| B | 0.3 | 3 |
| C | 0.2 | 5 |
| D | 0.1 | 1 |

Full attention output: $o=0.4(1)+0.3(3)+0.2(5)+0.1(1)=2.4$\
Suppose we retain the 2 highest-weight : A, B

The retained mass and conditional mean are: $m=0.7, \mu_S=\frac{1.3}{0.7}\approx1.857$

The discarded tokens have conditional mean: $\mu_D=\frac{1.1}{0.3}\approx3.667$

We can now see three different approximation strategies.

| Strategy | Estimated output | Absolute error |
|---|---:|---:|
| Top-2 truncation | 1.857 | 0.543 |
| Hybrid with an approximate tail mean of 2.5 | 2.050 | 0.350 |
| Hybrid with the exact tail mean | 2.400 | 0.000 |

Even an imperfect estimate of the discarded conditional mean improves upon completely ignoring it in this example.

Now, estimating the discarded mean through sampling: conditional tail variance is $\sigma_D^2=32/9$. Assuming the retained mass is known exactly:

| Strategy | Squared error (or expected squared error) |
|---|---:|
| Top-2 truncation | 0.295 |
| Top-2 + one tail sample | 0.320 |
| Top-2 + two tail samples | 0.160 |

(the additional tail samples do increase the observation budget. We're just trying to show statistical effect of reducing sampling variance)

So, introducing sampling does not always improve approximation quality. Variance can outweigh the benefit of removing the truncation bias.

<iframe src="{{ 'assets/html/2027-04-30-mathematical-intuitions-behind-long-context-attention/estimator-lab.html' | relative_url }}" width="100%" height="780" style="border: 0;" loading="lazy" title="Truncation, sampling and hybrid estimator laboratory"></iframe>

The practical challenge is therefore deciding how to allocate a limited computational budget between exact computation of the dominant terms and approximation of the remaining contribution.

## 3. Framework II: Attention as Memory Representation

In the previous formulation we have assumed that the entire key value pair history is available at once.
But retaining the entire history can itself be expensive.

This introduces a complementary question: **instead of merely reducing how much of the history we access, can we reduce how much of it needs to be kept?** This is similar to the problem of context compaction.

We can think of attention as having 2 separate operations:

- **Memory update:** How to add new information into existing memory.
- **Memory read:** How to use the current query to extract relevant details from that memory.

Mathematically, we can express these operations as:

$$\mathcal M_t=f(\mathcal M_{t-1},k_t,v_t),$$

$$\hat o_t=g(q_t,\mathcal M_t)$$

Here, $\mathcal M_t$ represents our memory at time $t$, $f$ is the memory update function, and $g$ is the memory read function.

Different long-context techniques can be modeled as different ways of defining these two functions.

| Approach | Memory update | Memory read |
|---|---|---|
| Dense attention | Store every KV pair | Access every KV pair |
| Retrieval-based attention | Store KV pairs and search metadata | Retrieve relevant entries |
| KV eviction | Retain selected KV pairs | Attend to the surviving entries |
| KV merging | Combine multiple KV pairs | Attend to their representatives |
| Linear attention | Modify an abstract/aggregate state | Query the abstract state |

Our first formulation focused on making the memory read more efficient. We now turn our attention to the memory representation itself.

### 3.1 Crucial distinction: Do We know the query yet?

Consider different scenarios with a budget of $k$ tokens:

**Scenario 1: Selecting tokens for known query**

If the current query is already available, we can determine which tokens receive the highest attention weights.

The subset with the highest retained attention mass will be
$$S^*(q)=\arg\max_{|S|=k}\sum_{i\in S}p(i\mid q)$$

This is the retrieval problem as discussed earlier.

**Scenario 2: Selecting tokens for unknown future query**

Here, memory can only store $k$ tokens. We must decide which tokens to retain before we know what the future queries will be.

Ideally, we want to keep a subset that maximizes the *expected attention mass* over future queries:

$$S^*=\arg\max_{|S|=k}
\mathbb E_{q\sim\mathcal Q_{\text{future}}}
\left[\sum_{i\in S}p(i\mid q)\right]$$

$\mathcal Q_{\text{future}}$ represents a distribution of future queries. Assuming we know that.\
For a fixed collection of historical tokens, we can exchange the expectation and the summation:

$$S^*=\arg\max_{|S|=k}\sum_{i\in S}
\mathbb E_q[p(i\mid q)]$$

Defining the expected attention weight of a token as $\bar p_i=\mathbb E_q[p(i\mid q)]$,

we get:

$$S^*=\arg\max_{|S|=k}\sum_{i\in S}\bar p_i$$


If distribution of future queries is known, we could retain the tokens with the highest expected attention weights. Of course we do not know that distribution in practice.


That's why KV cache eviction techniques usually rely on assumptions about how attention patterns evolve over time. It's a way to model future query distribution.

### 3.2 Temporal locality, sinks and persistence

Different memory eviction techniques and papers make different assumptions about the future relevance of historical tokens.

**1. Sliding-window attention:** assume recent tokens are likely to matter. Maintain a fixed-size window of recent KV pairs and discard older entries as we go.

Permanently removes access to older tokens, even if they become relevant again.

**2. StreamingLLM <d-cite key="source09"></d-cite>:** Assume some positions remain persistently important. Certain positions, (eg, at the beginning of the context), may consistently receive attention. These positions are called *attention sinks*.\
StreamingLLM retains a small number of initial tokens alongside a sliding window of recent tokens.

**3. H₂O <d-cite key="source10"></d-cite>:** historical importance to model future importance. H₂O maintains accumulated attention scores and preferentially keep historically important tokens, plus recent ones.\
The assumption breaks down when the topic or purpose of subsequent queries changes.

**4. SnapKV <d-cite key="source11"></d-cite>:** end of the prompt reveals future relevance. Use attention patterns from a window near the end of the input prompt to identify which earlier prompt tokens are likely to matter during generation.


### 3.3 Aggregation: can a group be replaced by one memory entry?

Instead of discarding some tokens, can we combine multiple tokens into a single representative?

Consider a set $C$ of $r$ tokens. Let's sat they all have identical key vectors $k$, but potentially different value vectors.

Since their keys are identical, they receive the same unnormalized attention weight for any query: $a=\exp(q^\top k/\sqrt d)$

Their combined contribution to the attention numerator is:

$$\sum_{i\in C}av_i
=a\sum_{i\in C}v_i
=ra\bar v_C \qquad;\qquad \bar v_C=\frac{1}{r}\sum_{i\in C}v_i$$

and, softmax denominator is simply $\sum_{i\in C}a=ra$

So, we can replace all $r$ tokens with a single representation with:

- The original key $k$.
- The mean value $\bar v_C$.
- A multiplicity factor $r$.

To preserve the original attention contribution, the representative must receive an unnormalized weight of: $ra=r\exp(q^\top k/\sqrt d)$

Equivalently, we can add $\log r$ to its attention logit

$$\boxed{z_C=q^\top k/\sqrt d+\log r}$$

This correction factor ensures that representatives of multiple tokens get more attention weights then that of single token.

**What happens  keys are not identical?**

Obviously this real practical situation is more complicated. Different keys can receive different attention weights depending on the query.

The exact combined log-weight of the group becomes:

$$z_C(q)=\log\sum_{i\in C}\exp(q^\top k_i/\sqrt d)$$

Also, the representative value that preserves the original contribution has to be a weighted average:

$$\bar v_C(q)=
\frac{\sum_{i\in C}\exp(q^\top k_i/\sqrt d)v_i}
{\sum_{i\in C}\exp(q^\top k_i/\sqrt d)}$$

They cannot be represented exactly by a single fixed key and value.

This tells us that successful KV merging depends on several properties:

- **Key similarity:** whether the grouped tokens receive similar attention scores across relevant queries.
- **Value similarity:** whether the grouped tokens carry redundant information.
- **Query distribution:** whether future queries are likely to distinguish between the grouped tokens.

CaM <d-cite key="source12"></d-cite> is an example of a technique that reduces KV cache usage through merging rather than purely discarding entries.


### 3.4 Memory as Sufficient Statistics

Now how about we explore whether it's possible to represent the entire history without explicitly storing either the individual KV pairs or even the representatives of a group of KV pairs?

Recall that attention can be written as weighting function $w(q,k)$:

$$o(q)=\frac{\sum_i w(q,k_i)v_i}{\sum_i w(q,k_i)}$$

Where, for softmax attention, this weight function is expoentinal.

Now model our wait function as inner product between feature representations of the query and key: $w(q,k)=\phi(q)^\top\phi(k)$\
Assume that these weights are nonnegative and sum to a positive real. Attention expression becomes:

$$o(q)^\top=
\frac{\sum_i\phi(q)^\top\phi(k_i)v_i^\top}
{\sum_i\phi(q)^\top\phi(k_i)}$$

Since query features are common, let's choose a kernel that allows us to rearrange the computation (softmax doesn't):

$$o(q)^\top=
\frac{\phi(q)^\top\left(\sum_i\phi(k_i)v_i^\top\right)}
{\phi(q)^\top\left(\sum_i\phi(k_i)\right)}$$

Let us define two quantities that summarize the entire historical context:

$S_t=\sum_{i\leq t}\phi(k_i)v_i^\top, \qquad z_t=\sum_{i\leq t}\phi(k_i)$. We can keep aggregating them incrementally as new tokens arrive.

For feature dimension $r$, $S_t\in\mathbb R^{r\times d_v}, \qquad z_t\in\mathbb R^r$

$$\boxed{\text{Memory}=O(rd_v+r)}$$

The attention output:

$$\boxed{o_t^\top=
\frac{\phi(q_t)^\top S_t}
{\phi(q_t)^\top z_t}.}$$

- This is the core idea of Kernelized Linear attention.
This brings us back to our original formulation of memory update and memory read.

- **Memory update:** add the latest token's contribution to the aggregated state.
- **Memory read:** combine the current query with that state to compute attention.

<figure style="text-align: center;">
  <img src="{{ 'assets/img/2027-04-30-mathematical-intuitions-behind-long-context-attention/algebraic_memory.svg' | relative_url }}" alt="Historical key-value pairs are summarized by a fixed-size matrix and vector for kernelized attention" style="width: 100%; max-width: 760px; height: auto;">
  <figcaption>For a fixed factorized kernel, the historical contributions can be accumulated into a query-independent state whose size does not grow with context length.</figcaption>
</figure>

Transformers are RNNs <d-cite key="source13"></d-cite>, Performer <d-cite key="source14"></d-cite>, etc use variants of this technique.

The distinction is important: constant-size memory does not mean that we can preserve every arbitrary historical association exactly. Instead, we exchange explicit storage of historical tokens for a compact representation built for specific attention computation.

This gives us a third way of representing historical information. While eviction reduces the number of KV entries and aggregation combines them into representatives, kernel factorization replaces the explicit collection of KV pairs with sufficient statistics for a particular attention computation.

The broader intuition is that the memory representation need not mirror the original history. If we understand the mathematical structure of how memory is accessed, we can design a more compact representation around that access operation itself.


## 4. Conclusion: A Mathematical Model of Efficient Attention

We have explored two complementary ways of thinking about efficient long-context attention.

- **Attention as an expectation:** How can we approximate the contribution of historical information without accessing all of it?
- **Attention as memory representation:** How can we represent historical information more compactly while preserving its usefulness for future queries?
<figure style="text-align: center;">
  <img src="{{ 'assets/img/2027-04-30-mathematical-intuitions-behind-long-context-attention/discussion_map.svg' | relative_url }}" alt="Two mathematical frameworks for efficient attention and their underlying principles" style="width: 85%; max-width: 650px; height: auto;">
  <figcaption>Two complementary mathematical frameworks for efficient long-context attention, organized by the properties they exploit.</figcaption>
</figure>
The following table summarizes the mathematical intuitions we have developed throughout both frameworks. We discuss the details of individual techniques in the [Appendix](#putting-both-lenses-together).

| Concept | Mathematical intuition | Key takeaway | Representative techniques |
|---|---|---|---|
| **Framework I: Attention as an Expectation** | | | |
| Concentration | Probability concentration | A small number of tokens may account for most of the attention mass. | Top-k, adaptive budgets |
| Truncation | Conditional expectation | Approximate the original expectation by conditioning on a subset of its possible outcomes. | Sparse top-k attention <a href="#source02" title="View this paper in the References section">[2]</a> |
| Redundancy | Value geometry | Approximation error depends on both discarded probability mass and the discrepancy between retained and discarded value means. | Value-aware attention <a href="#source03" title="View this paper in the References section">[3]</a> |
| Efficient retrieval | Maximum inner product search and approximate scoring | Identify important terms without computing every attention score exactly. | RetrievalAttention <a href="#source04" title="View this paper in the References section">[4]</a>, Quest <a href="#source05" title="View this paper in the References section">[5]</a>, SparQ <a href="#source06" title="View this paper in the References section">[6]</a> |
| Retrieval fidelity | Distribution vs. expectation fidelity | Recovering the highest-probability outcomes does not necessarily produce the most accurate estimate of the expectation. | Retrieval evaluation <a href="#source04" title="View this paper in the References section">[4]</a> |
| Sampling | Monte Carlo estimation | Trade deterministic truncation bias for sampling variance. | Sampling-based attention |
| Importance sampling | Change of sampling distribution | Estimate an expectation using samples from a more accessible distribution. | MagicPIG <a href="#source07" title="View this paper in the References section">[7]</a> |
| Hybrid estimation | Law of total expectation and stratification | Partition the expectation and estimate its components differently. | SparQ <a href="#source06" title="View this paper in the References section">[6]</a>, vAttention <a href="#source08" title="View this paper in the References section">[8]</a> |
| **Framework II: Attention as Memory Representation** | | | |
| Memory selection | Expected relevance under future queries | Preserve tokens likely to contribute to future attention computations. | KV cache eviction |
| Temporal locality, sinks and persistence | Predictability of future relevance | Exploit recency, persistent attention patterns and observed relevance to guide memory retention. | StreamingLLM <a href="#source09" title="View this paper in the References section">[9]</a>, H₂O <a href="#source10" title="View this paper in the References section">[10]</a>, SnapKV <a href="#source11" title="View this paper in the References section">[11]</a> |
| Memory aggregation | Representational redundancy | Combine multiple memory entries while preserving their collective contribution as accurately as possible. | CaM <a href="#source12" title="View this paper in the References section">[12]</a> |
| Beyond KV pairs: memory as sufficient statistics | Kernel separability and factorization | Replace explicit KV entries with query-independent statistics tailored to the attention computation. | Linear attention <a href="#source13" title="View this paper in the References section">[13]</a>, Performer <a href="#source14" title="View this paper in the References section">[14]</a> |

Despite their implementation differences, these techniques exploit a relatively small set of underlying mathematical properties: concentration, redundancy, statistical estimability, predictability of future relevance, and algebraic structure.

The two frameworks are also complementary rather than mutually exclusive. A model could compress its historical memory and subsequently use retrieval or sampling to approximate attention over that compressed representation.


### Further reading

For the head–tail decomposition in Tzachristas et al. <d-cite key="source02"></d-cite>, see §5.2. For RetrievalAttention <d-cite key="source04"></d-cite>, see Figs. 2–4 and §4. On cache importance, see [Attention Score is not All You Need](https://arxiv.org/abs/2406.12335). The [SparQ authors' explainer](https://graphcore-research.github.io/2024-07-17-sparq/) and the [MagicPIG sampling explainer](https://www.lsh-ai.com/sampling) provide additional intuition. Related educational coverage: [Don't Look Up (Every Token)](https://iclr-blogposts.github.io/2026/blog/2026/sparsity/) (ICLR Blogposts 2026).


## Appendix

### Putting both lenses together

The methods are not mutually exclusive. A system could keep a compressed GPU cache and an uncompressed CPU archive, dynamically retrieve candidates, merge partial sums and estimate the remaining tail. The distinction is between what is available for future reads and how a current read is approximated.

| Technique | Property exploited | Memory policy | Query-time computation | Main limitation |
|---|---|---|---|---|
| FlashAttention <a href="#source01" title="View this paper in the References section">[1]</a> | IO locality | Full KV cache | Exact attention | Dense pairwise computation remains |
| Exact top-k <a href="#source02" title="View this paper in the References section">[2]</a> | Attention concentration | Full KV cache unless combined with eviction | Select highest-scoring tokens | Identifying top-k may require a full scan; discarded values may matter |
| RetrievalAttention <a href="#source04" title="View this paper in the References section">[4]</a> | Query-dependent search geometry | Full KV archive with retrieval index | Retrieve relevant tokens and truncate | Retrieval errors and indexing overhead |
| Quest <a href="#source05" title="View this paper in the References section">[5]</a> | Block-level attention score bounds | Full KV cache with page summaries | Select relevant pages | Loose score bounds and coarse selection granularity |
| SparQ <a href="#source06" title="View this paper in the References section">[6]</a> | Query coordinate concentration and value redundancy | Full KV cache with value summary | Approximate scores and estimate discarded contribution | Inaccurate score or retained-mass estimates |
| MagicPIG <a href="#source07" title="View this paper in the References section">[7]</a> | Attention as a statistical expectation | Full KV archive with hash tables | Sampling-based estimation | Sampling variance and indexing overhead |
| vAttention <a href="#source08" title="View this paper in the References section">[8]</a> | Concentration and statistical estimability | KV cache with sampling support | Hybrid selection and sampling | Cost of estimation and verification |
| StreamingLLM <a href="#source09" title="View this paper in the References section">[9]</a> | Recency and attention sinks | Initial and recent tokens | Attend to retained tokens | Loss of distant contextual information |
| H₂O <a href="#source10" title="View this paper in the References section">[10]</a> | Persistence of historically important tokens | Selectively maintained KV cache | Attend to retained tokens | Historical importance may not predict future relevance |
| SnapKV <a href="#source11" title="View this paper in the References section">[11]</a> | Predictability of future attention from prompt-ending queries | Compressed prompt KV cache | Attend to retained tokens | Observation window may not represent future queries |
| KV merging (CaM <a href="#source12" title="View this paper in the References section">[12]</a>) | Representational redundancy | Merged KV entries | Attend to compressed representations | Merging may distort query-dependent attention |
| Linear attention <a href="#source13" title="View this paper in the References section">[13]</a> <a href="#source14" title="View this paper in the References section">[14]</a> | Kernel factorization | Fixed-size feature state | Compute attention using aggregated statistics | Kernel approximation and representational limitations |


The following patterns emerge:
1. Concentration tells us whether a small subset can represent probability mass.
2. Redundancy: whether omitted values change expectation.
3. Temporal stability: whether importance inferred now will persist across future queries.

None alone identifies the best method; they answer different questions. Hardware adds a fourth consideration: a theoreticaly cheap RAM lookups may be actually more expensive than contiguous block reads.
