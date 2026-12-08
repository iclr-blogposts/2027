---
layout: distill
title: How Deep Is the Belief? A Probe Score That Cannot See History
description: Linear probes recover the belief state of a hidden Markov model from transformer activations with an R2 above 0.99, and this is often taken as evidence of Bayesian inference.
  The same score is reached by a model that remembers only the last few symbols.
  Measuring the belief one history step at a time, we find that pretrained language models store about ten symbols of history but use only two or three when they predict.
date: 2027-04-30
future: true
htmlwidgets: true
hidden: false

authors:
  - name: Anonymous

bibliography: 2027-04-30-belief-depth.bib

toc:
  - name: Beliefs and the Mess3 Fractal
  - name: Why a High R2 Does Not Show Depth
  - name: Measuring Depth Instead
  - name: Language Models Store History but Do Not Use It
  - name: Conclusion
---

What does a language model remember about what it has read? Data from a hidden Markov model (HMM) give an exact way to ask. For such data the best possible prediction depends only on the *belief state*, the posterior over hidden states given all the symbols so far. Shai et al. trained small transformers on an HMM called Mess3 and recovered its belief, a fractal, from the residual stream with a linear probe <d-cite key="shai2024transformers"></d-cite>. Balcells et al. found the same in pretrained language models that read the sequences in context, with $$R^2$$ up to 0.99 <d-cite key="balcells2026llms"></d-cite>. Results like these are often read as evidence that the models do Bayesian inference.

We think the probe score cannot carry that conclusion, because it is almost blind to how far back the represented history goes. Below we show why, and what we found when we measured that depth directly.

## Beliefs and the Mess3 Fractal

An HMM is given by one matrix per symbol, $$T^{(x)}_{ij} = \Pr(X_t = x,\ S_{t+1} = j \mid S_t = i)$$. After each symbol $$x$$ the observer updates its belief by Bayes' rule,

$$
f_x(b) = \frac{b\, T^{(x)}}{b\, T^{(x)} \mathbf{1}}.
$$

Mess3 <d-cite key="marzen2017nearly"></d-cite> has three states. At each step the state changes with probability $$x$$, and each state emits its own symbol with probability $$a$$. No symbol gives away the state, and every update maps the triangle of possible beliefs onto a smaller copy of itself. The beliefs the process can reach therefore form a fractal <d-cite key="barnsley1988fractals"></d-cite>.

{% include figure.liquid path="assets/img/2027-04-30-belief-depth/belief_fractal.png" class="img-fluid" %}
<div class="caption">
  Figure 1. Exact belief states of Mess3 with x = 0.05 and a = 0.85, the setting used by Shai et al.
</div>

The fractal is built one symbol at a time. The latest symbol decides which of three smaller triangles the belief lies in, the symbol before it decides which triangle inside that one, and so on. To make this precise, let $$b_k$$ be the belief computed from only the last $$k$$ symbols, starting from the stationary distribution $$\pi$$, and let $$d_k = b_k - b_{k-1}$$ be what the symbol $$k$$ steps back adds. The full belief is the sum of these steps,

$$
b_{\text{full}} = \pi + \sum_{k \ge 1} d_k.
$$

{% include figure.liquid path="assets/img/2027-04-30-belief-depth/truncated_beliefs.png" class="img-fluid" %}
<div class="caption">
  Figure 2. Beliefs computed from only the last k symbols. Each extra symbol adds a finer level.
</div>

<div class="l-page">
  <iframe src="{{ 'assets/html/2027-04-30-belief-depth/fractal_by_depth.html' | relative_url }}" frameborder="0" scrolling="no" height="560px" width="100%"></iframe>
</div>
<div class="caption">
  Interactive. Move the slider to change how many recent symbols the belief is computed from.
</div>

## Why a High R2 Does Not Show Depth

Take $$b_k$$ itself as if it were a probe and score it with the usual $$R^2$$ against the full belief. In the setting of Shai et al. the last 4 symbols already give $$R^2 = 0.996$$. In a slower setting with $$a = 0.70$$, where each symbol tells less and old symbols matter longer, the last 6 give 0.990. The reason is that every update shrinks the triangle, so $$d_k$$ gets geometrically smaller with $$k$$ and the deep levels hold almost none of the variance. A small MLP that is only given the last 16 symbols reaches $$R^2 = 0.9997$$, higher than any pretrained model we tested.

{% include figure.liquid path="assets/img/2027-04-30-belief-depth/r2_vs_depth.png" class="img-fluid" %}
<div class="caption">
  Figure 3. Left, R2 of the belief computed from the last k symbols. Right, the size of each new level, on a log scale. Both are computed exactly from the process.
</div>

A probe score above 0.99 is therefore just as consistent with a network that remembers a dozen recent tokens as with one that tracks the whole history. It also says nothing about whether the model's predictions depend on what the probe finds.

## Measuring Depth Instead

Because the belief is a sum of steps $$d_k$$, we can ask about each step on its own. We ask two separate questions: whether a layer stores step $$k$$, and whether the model's prediction uses it.

**Stored depth.** At each layer we fit a linear probe for the belief and measure how much of each step it recovers, after removing what the shallower steps already explain,

$$
\alpha_k = \frac{\langle \tilde r_k, \tilde d_k \rangle}{\| \tilde d_k \|^2},
$$

where $$\tilde r_k$$ and $$\tilde d_k$$ are the probe output and the step with the shallower steps projected out. We compare $$\alpha_k$$ with baselines whose depth is known: the same network with random weights, and the 16-symbol MLP as a stand-in for a short memory <d-cite key="hewitt2019designing"></d-cite>. The stored depth is the largest $$k$$ up to which every step is recovered.

**Used depth.** A probe can decode things the model never uses <d-cite key="belinkov2021probing"></d-cite>. To test use we sample pairs of sequences that end in the same $$k - 1$$ symbols and differ in the symbol $$k$$ steps back. Any change in the exact Bayes prediction between the two then comes from that one symbol. We check whether the model's prediction changes the same way, in direction and roughly in size. The used depth is the largest $$k$$ up to which it does.

We checked both measures on an order-3 Markov chain, whose belief depends on exactly the last 3 symbols, and neither ever reported more than 3. We also ran them on small transformers trained on Mess3 itself. Those models lose some deep history in their first layer and rebuild it in later layers, and patching the later layers changes the prediction the Bayes way for symbols up to 11 steps back. So the test can find deep use when it is there.

## Language Models Store History but Do Not Use It

We then gave the same sequences, written with the tokens A, B and C, to four Pythia models <d-cite key="biderman2023pythia"></d-cite> and three Qwen2.5 models <d-cite key="qwen2025qwen25"></d-cite>, in context.

{% include figure.liquid path="assets/img/2027-04-30-belief-depth/store_vs_use.png" class="img-fluid" %}
<div class="caption">
  Figure 4. (a) Stored, used and causal depth on the slower Mess3 at 256 tokens. (b) How much of each step the best layer recovers, with the 16-symbol MLP dashed. (c) How well the model's response lines up with the Bayes response. Counting as use needs at least 0.5.
</div>

All models store 11 to 12 symbols, while the same networks with random weights store at most 2. That is still no more than the 16-symbol MLP holds. Very little of it reaches the prediction. In every model the used depth is between 0 and 3 symbols.

| Model | Stored | Used | KL to Bayes |
|:--|:--:|:--:|:--:|
| Pythia-160M | 11 | 0–1 | 0.20 |
| Pythia-410M | 11 | 3 | 0.34 |
| Pythia-1B | 12 | 0–1 | 0.18 |
| Pythia-6.9B | 12 | 2 | 0.06 |
| Qwen2.5-0.5B | 11–12 | 2 | 0.06 |
| Qwen2.5-1.5B | 12 | 2 | 0.04 |
| Qwen2.5-7B | 12 | 2–3 | 0.04 |

<div class="caption">
  Table 1. Stored and used depth in symbols on the slower Mess3 at 256 tokens, as ranges over three seeds.
</div>

Larger models do not use more. Longer contexts do not help either. At 2,000 tokens for Pythia and 8,000 for Qwen2.5 the quality of the predictions changes, in some models for the better and in some for the worse, but used depth stays between 0 and 3. We also built a process in which the belief holds information that the next-symbol prediction does not. Pythia encodes some of that extra information, but only about as much as a memory of the last 7 to 10 symbols would give.

## Conclusion

Small transformers trained on Mess3 build a deep belief and their predictions depend on it. Pretrained language models reading the same sequences keep a record of roughly the last ten symbols and predict from two or three of them. A belief probe gives both an $$R^2$$ near 0.99.

None of this rules out that language models track hidden states in context. But a decodable belief is not enough to claim they do. We would ask such claims to report how deep the represented history goes, compared against a short-memory baseline, and to test directly whether the predictions depend on it.
