---
layout: distill
title: "How Deep Is the Belief? A Probe Score That Cannot See History"
description: "Linear probes recover the belief state of a hidden Markov model from transformer activations with an R2 above 0.99, and this is often read as evidence of Bayesian inference. We show that the same score is reached by remembering only the last few symbols, and that pretrained language models store about ten symbols of history but use only two or three when they predict."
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
  - name: Takeaways
---

<!--
DRAFT. The ICLR 2027 call says the text must be written primarily by humans and that AI-generated posts may be desk-rejected.
Rewrite every paragraph in your own words before submitting, then delete this comment.
-->

What does a language model remember about what it has read? Data from a hidden Markov model (HMM) give a clean way to ask. The best prediction for such data depends only on the *belief state*, the posterior over hidden states given everything seen so far. Shai et al. found that a linear probe recovers this belief, a fractal, from small transformers trained on the process <d-cite key="shai2024transformers"></d-cite>, and Balcells et al. found the same in pretrained language models reading it in context, with $$R^2$$ up to 0.99 <d-cite key="balcells2026llms"></d-cite>. This is often read as evidence of Bayesian inference. This post argues that the score cannot support that reading, and shows what a depth-resolved measurement finds instead.

## Beliefs and the Mess3 Fractal

An HMM is given by one matrix per symbol, $$T^{(x)}_{ij} = \Pr(X_t = x,\ S_{t+1} = j \mid S_t = i)$$. After each symbol $$x$$, an observer updates the belief by Bayes' rule,

$$
f_x(b) = \frac{b\, T^{(x)}}{b\, T^{(x)} \mathbf{1}}.
$$

In Mess3 <d-cite key="marzen2017nearly"></d-cite>, three states each emit their own symbol with probability $$a$$, and the state changes with probability $$x$$ per step. No symbol reveals the state for certain, and each update shrinks the triangle of beliefs into a smaller copy of itself, so the reachable beliefs form a fractal <d-cite key="barnsley1988fractals"></d-cite>.

{% include figure.liquid path="assets/img/2027-04-30-belief-depth/belief_fractal.png" class="img-fluid" %}
<div class="caption">
  Figure 1. Exact belief states of Mess3 with x = 0.05 and a = 0.85, the setting of Shai et al.
</div>

The fractal is built one symbol at a time. Let $$b_k$$ be the belief computed from only the last $$k$$ symbols, starting from the stationary distribution. The latest symbol picks one of three copies of the triangle, the one before it a copy inside that copy, and so on. The increment $$d_k = b_k - b_{k-1}$$ is what the symbol $$k$$ steps back adds.

{% include figure.liquid path="assets/img/2027-04-30-belief-depth/truncated_beliefs.png" class="img-fluid" %}
<div class="caption">
  Figure 2. Beliefs computed from only the last k symbols. Each symbol adds one finer level.
</div>

<div class="l-page">
  <iframe src="{{ 'assets/html/2027-04-30-belief-depth/fractal_by_depth.html' | relative_url }}" frameborder="0" scrolling="no" height="560px" width="100%"></iframe>
</div>
<div class="caption">
  Interactive. Drag the slider to change how many recent symbols the belief uses.
</div>

## Why a High R2 Does Not Show Depth

Put the truncated belief in place of a probe and score it with the usual $$R^2$$. In the setting of Shai et al., the last 4 symbols already give $$R^2 = 0.996$$. In a slower setting ($$a = 0.70$$), 6 symbols give 0.990. Every update contracts the simplex, so the size of $$d_k$$ falls geometrically and the deep levels carry almost none of the variance. A small MLP that sees only the last 16 symbols reaches $$R^2 = 0.9997$$, higher than any pretrained model we test.

{% include figure.liquid path="assets/img/2027-04-30-belief-depth/r2_vs_depth.png" class="img-fluid" %}
<div class="caption">
  Figure 3. Left, R2 of the belief from the last k symbols. Right, the size of each new level on a log scale. Computed exactly from the process.
</div>

So a probe score above 0.99 fits a network that tracks the whole history and one that remembers a dozen recent tokens equally well. It does not say how deep the belief goes, or whether the model's predictions depend on it.

## Measuring Depth Instead

Since the belief is a sum of increments, we measure each increment separately, and we separate storing it from using it.

**Stored depth.** At each layer we fit a probe for the belief and measure the share of each increment it recovers, after removing what shallower increments explain,

$$
\alpha_k = \frac{\langle \tilde r_k, \tilde d_k \rangle}{\| \tilde d_k \|^2}.
$$

We compare this with baselines of known depth: the same network with random weights, and the 16-symbol MLP as a reference for a short memory <d-cite key="hewitt2019designing"></d-cite>. Stored depth is the deepest $$k$$ up to which every increment is recovered.

**Used depth.** A decodable feature need not be used <d-cite key="belinkov2021probing"></d-cite>. We sample pairs of sequences that share their last $$k - 1$$ symbols and differ $$k$$ steps back, and check whether the model's prediction moves the way the exact Bayes prediction does. Used depth is the deepest $$k$$ at which it still does, both in size and in direction.

Both measures are checked on an order-3 Markov chain, whose true depth is exactly 3. No measure reports more than 3 on it. As a sanity check, small transformers trained on Mess3 pass this test of use: they rebuild deep history in later layers, and patching those layers moves the prediction the Bayes way up to 11 symbols back.

## Language Models Store History but Do Not Use It

We gave the same sequences, written as the tokens A, B and C, to four Pythia models <d-cite key="biderman2023pythia"></d-cite> and three Qwen2.5 models <d-cite key="qwen2025qwen25"></d-cite> in context.

{% include figure.liquid path="assets/img/2027-04-30-belief-depth/store_vs_use.png" class="img-fluid" %}
<div class="caption">
  Figure 4. (a) Stored, used and causal depth on the slower Mess3 at 256 tokens. (b) Share of each increment recovered, with the 16-symbol MLP dashed. (c) How well the model's response aligns with the Bayes response. Use requires at least 0.5.
</div>

Every model stores 11 to 12 symbols, while the same networks with random weights store at most 2. But this is no more than the 16-symbol MLP holds. And almost none of it reaches the prediction: used depth is 0 to 3 symbols in every model.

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
  Table 1. Stored and used depth in symbols on the slower Mess3 at 256 tokens, over three seeds.
</div>

Used depth does not grow with size, and it does not grow with longer contexts either: at 2,000 tokens for Pythia and 8,000 for Qwen2.5, prediction quality changes but used depth stays at 0 to 3. On a process built so that the belief carries more than the next-symbol prediction, Pythia does encode the extra information, but only as much as a memory of 7 to 10 symbols would hold.

## Takeaways

A small transformer trained on the process builds a deep belief and uses it. A pretrained language model reading the same process keeps a short record of recent symbols and predicts from two or three of them. Both give a belief probe an $$R^2$$ near 0.99.

This does not show that language models cannot track a hidden state in context. It shows that a decodable belief is not enough evidence that they do. Claims of in-context Bayesian inference should report how deep the represented history goes, compared with a short memory, and test separately whether predictions depend on it.
