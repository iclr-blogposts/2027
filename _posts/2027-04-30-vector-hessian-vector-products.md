---
layout: distill
title: How to compute vector-Hessian-vector products?
description:  A previous blog post in this series showed that machine learning libraries can multiply the Hessian onto a vector at 2–4 times the run time of a gradient, using 2–3 times the memory. This may still be impractical for large language models (LLMs), whose gradients operate close to a GPU's available memory, so we ask whether we can access the Hessian with less memory than a gradient if we settle for its quadratic form, a vector-Hessian-vector product (VHVP). We explain how to compute such VHVPs using classical automatic differentiation (AD) techniques and find that, once compiled, they cost less than a Hessian-vector product (HVP) in time, and less than a gradient in memory, allowing us to efficiently work with the Hessian at language model scale.
date: 2027-04-30
future: true
htmlwidgets: true
hidden: true

# Anonymize when submitting
authors:
  - name: Anonymous

# must be the exact same name as your blogpost
bibliography: 2027-04-30-vector-hessian-vector-products.bib

# TOC names must match the section names exactly.
toc:
  - name: Introduction
    subsections:
          - name: The Hessian, HVPs, and VHVPs
          - name: Sometimes VHVPs are enough
          - name: Reproducing the HVP benchmark
  - name: From HVPs to VHVPs
    subsections:
          - name: "Recap: JVPs and VJPs"
          - name: HVPs to VHVPs
  - name: VHVPs from forward mode AD
    subsections:
          - name: Taylor mode
  - name: Benchmarking VHVPs
    subsections:
          - name: How expensive are VHVPs compared to gradients and HVPs?
          - name: What is the impact of compilation?
          - name: What happens on LLMs as we scale them?
          - name: "Closing thoughts: bugs we found, limitations, and opportunities"
  - name: Conclusion
---

{% comment %}
Names of the figures, tables and limitations, in the order they appear. Renumber here only.
Caption: <b>{{ fig_time_memory }}.</b>   Reference: [{{ fig_time_memory }}](#fig-time-memory)
{% endcomment %}
{% assign tab_reproduction = "Table 1" %}
{% assign tab_time_memory = "Table 2" %}
{% assign fig_time_memory = "Figure 1" %}
{% assign fig_compiler = "Figure 2" %}
{% assign tab_lengths = "Table 3" %}
{% assign tab_sizes = "Table 4" %}
{% assign fig_steps = "Figure 3" %}
{% assign lim_attention = "Limitation 1" %}
{% assign lim_gradient = "Limitation 2" %}

$$
\newcommand{\sR}{\mathbb{R}}
\newcommand{\E}{\mathbb{E}}
\newcommand{\vu}{\mathbf{u}}
\newcommand{\vv}{\mathbf{v}}
\newcommand{\mH}{\mathbf{H}}
\newcommand{\mJ}{\mathbf{J}}
\newcommand{\mI}{\mathbf{I}}
\newcommand{\vzero}{\mathbf{0}}
\newcommand{\vone}{\mathbf{1}}
\newcommand{\vd}{\mathbf{d}}
\newcommand{\vDelta}{\boldsymbol{\Delta}}
\newcommand{\gL}{\mathcal{L}}
\newcommand{\gN}{\mathcal{N}}
\newcommand{\vtheta}{\boldsymbol{\theta}}
\newcommand{\vz}{\mathbf{z}}
\newcommand{\vw}{\mathbf{w}}
\newcommand{\vx}{\mathbf{x}}
\newcommand{\vf}{\mathbf{f}}
\newcommand{\vg}{\mathbf{g}}
\newcommand{\ve}{\mathbf{e}}
\newcommand{\mV}{\mathbf{V}}
\newcommand{\mX}{\mathbf{X}}
\newcommand{\vy}{\mathbf{y}}
$$

<style>
  /* the theme draws the captions of images in black, also in dark mode */
  html[data-theme="dark"] figcaption { color: var(--global-text-color); }
  /* the compute graphs have a transparent background and grey labels: a white card behind them in dark mode */
  html[data-theme="dark"] d-article figure img { background: #fff; border-radius: 6px; padding: 0.75rem; }
  /* a link to a figure or table stops below the navigation bar */
  [id^="fig-"], [id^="tab-"] { scroll-margin-top: 5rem; }
  /* shade every other block of the reproduction table: header, 2024 row, then two rows per framework */
  table.blocks thead tr,
  table.blocks tbody tr:nth-child(4n + 2),
  table.blocks tbody tr:nth-child(4n + 3) { background: rgba(128, 128, 128, 0.15); }
  /* no line between the two rows of a framework */
  table.blocks tbody tr:nth-child(2n + 3) td { border-top: 0; }
/* subtables: below each other, first columns equally wide, numbers on one line */
.subtables table { table-layout: fixed; }
.subtables tr > :first-child { width: 40%; }
.subtables td:not(:first-child), .subtables th { white-space: nowrap; }
/* six-column subtables: narrower first column; scroll sideways in narrow windows */
.subtables.wide { overflow-x: auto; }
.subtables.wide table { min-width: 680px; }
.subtables.wide tr > :first-child { width: 28%; }
/* eight-column subtables: slim first column whose header may wrap, tighter cells, more room for the ranges */
.subtables.wide.eight tr > :first-child { width: 15%; white-space: normal; }
.subtables.wide.eight th, .subtables.wide.eight td { padding-left: 6px; padding-right: 6px; }
.subtables.wide.eight thead tr:first-child th:nth-child(3) { width: 23%; }
.subtables.wide.eight thead tr:first-child th:nth-child(4) { width: 20%; }
/* all other tables: every other row shaded */
d-article table:not(.blocks) tbody tr:nth-child(odd) { background: rgba(128, 128, 128, 0.15); }
  /* code examples: tabs in the style of the figures; one choice switches all examples */
  .vhvp-tabs { display: flex; gap: 20px; padding: 0 10px; border-bottom: 1px solid #d3d2ce; margin-bottom: 0.5rem; font-family: "Open Sans", verdana, arial; }
  .vhvp-tabs label { font-size: 14px; color: #6b6a66; border-bottom: 2px solid transparent; padding: 8px 0; margin: 0; cursor: pointer; }
  d-article:has(#vhvp-pytorch:checked) .vhvp-tabs label[for="vhvp-pytorch"],
  d-article:has(#vhvp-jax:checked) .vhvp-tabs label[for="vhvp-jax"] { color: #2b2a28; border-bottom-color: #2b2a28; }
  html[data-theme="dark"] .vhvp-tabs { border-color: #424246; }
  html[data-theme="dark"] .vhvp-tabs label { color: #898781; }
  html[data-theme="dark"] d-article:has(#vhvp-pytorch:checked) .vhvp-tabs label[for="vhvp-pytorch"],
  html[data-theme="dark"] d-article:has(#vhvp-jax:checked) .vhvp-tabs label[for="vhvp-jax"] { color: #e8e8e8; border-bottom-color: #e8e8e8; }
  /* highlighted statements (goal, finding) */
  d-article p.keybox { background: rgba(128, 128, 128, 0.12); border-left: 4px solid var(--global-theme-color, #2698ba); border-radius: 4px; padding: 0.75rem 1rem; }
  d-article:has(#vhvp-pytorch:checked) .vhvp-jax,
  d-article:has(#vhvp-jax:checked) .vhvp-pytorch { display: none; }
  /* the theme makes a displayed equation a scroll box, which can cut off a superscript at its top edge */
  d-article mjx-container[jax="CHTML"][display="true"] { padding: 0.3em 0; margin: 0.7em 0; overflow-y: hidden; }
</style>

## Introduction

The Hessian is a central object of study for many machine learning works.
It collects the second-order derivatives which, for a neural network's loss function, provide information about how the loss landscape curves.
Its use cases for neural networks are manifold, giving rise to algorithms for training<d-cite key="martens2012training"></d-cite><d-cite key="yao2021adahessian"></d-cite>, editing<d-cite key="kirkpatrick2017overcoming"></d-cite><d-cite key="hassibi1992second"></d-cite><d-cite key="singh2020woodfisher"></d-cite>, and interpreting<d-cite key="koh2017understanding"></d-cite> them, as well as studies on the Hessian's properties<d-cite key="papyan2019measurements"></d-cite><d-cite key="ghorbani2019investigation"></d-cite><d-cite key="yao2020pyhessian"></d-cite>, their links to generalization<d-cite key="foret2021sharpnessaware"></d-cite>, and training dynamics<d-cite key="cohen2021gradient"></d-cite>.

Unfortunately, the Hessian is challenging to work with.
Its size is quadratic in the number of parameters, so it cannot be materialized even for relatively small networks.
There are two approaches to work with it in practice.
The first builds structured parametric approximations to the Hessian, for instance using Kronecker-factored matrices<d-cite key="martens2015optimizing"></d-cite>.
The second approach is non-parametric, and works with the Hessian in a matrix-free fashion<d-cite key="pearlmutter1994fast"></d-cite> through its action on a vector, the HVP.

In a previous ICLR blog post from 2024, Dagréou et al.<d-cite key="dagreou2024hvp"></d-cite> explained and benchmarked different HVP implementations.
They found that HVPs cost 2–4 times the run time and 2–3 times the memory of a gradient computation.
While this shows that the Hessian can be accessed in roughly the same order of magnitude in time and memory as the gradient, the reported multipliers may be impractical for LLMs, where gradient computations can already operate close to the GPU's available memory.
Therefore, working with the Hessian at LLM scale remains challenging.

**Goal:** Our motivation for writing this blog post is to show how to access the Hessian more cheaply, and by how much, if we move from matrix-vector products to quadratic forms of the Hessian.
{: .keybox}

These quadratic forms are VHVPs, and can be computed with forward mode and Taylor mode AD. 
Besides introducing both methods, we are benchmarking them on the same models and against the same methods from Dagréou et al.<d-cite key="dagreou2024hvp"></d-cite>, while comparing them additionally on two LLM architectures (GPT-2<d-cite key="radford2019language"></d-cite> and Llama<d-cite key="touvron2023llama"></d-cite>).

**Finding:** Our measurements suggest that accessing the Hessian via these methods tailored to computing VHVPs costs less than an HVP in time and less than a gradient in memory. This means that such routines can run on existing pipelines that already accommodate computing gradients up to very large scales.
{: .keybox}

### The Hessian, HVPs, and VHVPs

**The Hessian.** Assume we are given a vector-to-scalar function $f: \sR^P \to \sR$ on a fixed mini-batch that maps the parameters $\vw$ of a neural network with $P$ parameters to the loss $f(\vw)$.

The Hessian of $f$, denoted by $\mH$, collects the second-order derivatives, which describe the function's local curvature around $\vw$:

$$
\begin{equation*}
\mH  :=
\begin{pmatrix}
\frac{\partial^2 f(\vw)}{\partial w_1^2} & \frac{\partial^2 f(\vw)}{\partial w_1 \partial w_2} & \cdots & \frac{\partial^2 f(\vw)}{\partial w_1 \partial w_P} \\
\frac{\partial^2 f(\vw)}{\partial w_2 \partial w_1} & \frac{\partial^2 f(\vw)}{\partial w_2^2} & \cdots & \frac{\partial^2 f(\vw)}{\partial w_2 \partial w_P} \\
\vdots & \vdots & \ddots & \vdots \\
\frac{\partial^2 f(\vw)}{\partial w_P \partial w_1} & \frac{\partial^2 f(\vw)}{\partial w_P \partial w_2} & \cdots & \frac{\partial^2 f(\vw)}{\partial w_P^2}
\end{pmatrix}  \in \sR^{P \times P} \,.
\end{equation*}
$$

**HVPs.** Although the Hessian cannot be materialized due to its size, we can still cheaply compute its action on a vector $\vv \in \sR^P$<d-cite key="pearlmutter1994fast"></d-cite>.
This is called an HVP:

$$
\begin{equation}
\vv \mapsto \mH \vv \tag{HVP}
\end{equation}
$$

**HVP implementations.** Dagréou et al.<d-cite key="dagreou2024hvp"></d-cite> explain these in detail, so we just briefly recap them here.
In short, AD offers two derivatives (for further details on AD, see Griewank and Walther<d-cite key="griewank2008evaluating"></d-cite>): reverse mode records the compute graph, then calculates the gradient $\nabla f$ in a backward pass; forward mode computes a directional derivative $\partial_\vv f(\vw) := \frac{\mathrm{d}}{\mathrm{d}t} f(\vw + t \vv) \big\vert_{t = 0}$.
An HVP nests two of them:
1. **Reverse-over-reverse (RoR):** $\mH \vv = \nabla (\vv^\top (\nabla f))$.
2. **Forward-over-reverse (FoR):** $\mH \vv = \partial_\vv (\nabla f)$.
3. **Reverse-over-forward (RoF):** $\mH \vv = \nabla (\partial_\vv f)$.

*Each requires at least one reverse pass*, which stores intermediates of the compute graph.
Hence, *HVPs typically require more memory than the gradient*.

**VHVPs.** In this post, we are concerned with computing quadratic forms of the Hessian, which we dub *vector-Hessian-vector products*:

$$
\begin{equation}
\vv \mapsto \vv^\top \mH \vv \tag{VHVP}
\end{equation}
$$

To see what the VHVP measures, consider the function along a straight line, $$g(t) = f(\vw + t\vv)$$.
Its slope at zero is $$g^\prime(0) = \nabla f(\vw)^\top \vv = \partial_\vv f(\vw)$$, a gradient-vector product. The curvature is given by $$g^{\prime\prime}(0) = \vv^\top \mH \vv = \partial_\vv (\partial_\vv f(\vw))$$. This is our VHVP.

Nesting forward mode twice, forward-over-forward (FoF), or using Taylor mode AD, computes it without a reverse pass, and *this is what saves memory*.

### Sometimes VHVPs are enough

A VHVP, although it contains less information than an HVP, is still a useful building block for analyzing or using the Hessian. Here, we showcase some applications:

- **Trace estimation:** To estimate the Hessian's trace, $\mathrm{Tr}(\mH) = \sum_i \mH_{i,i}$, in an unbiased fashion, we can introduce a random vector $\vv$ with zero mean and unit covariance ($\E[\vv] = \vzero, \E[\vv \vv^\top] = \mI$, for instance standard normal or Rademacher), then write

  $$
  \begin{equation} \label{eq:hutchinson-trace}
  \begin{aligned}
  \mathrm{Tr}(\mH)
  &\overset{\text{(i)}}{=} \E[\mathrm{Tr}(\mH \vv \vv^\top)] \\
  &\overset{\text{(ii)}}{=} \E[\vv^\top \mH \vv] \\
  &\overset{\text{(iii)}}{\approx} \frac{1}{K} \sum_k \underbrace{\vv_k^\top \mH \vv_k}_{\text{VHVP}}
  \end{aligned}
  \end{equation}
  $$

  where (i) inserts an identity and uses the expectation's linearity, (ii) leverages the trace's cyclic property, followed by (iii) a Monte-Carlo approximation with $K$ independently sampled random vectors $\vv_1, \dots, \vv_K$.
  This is the Girard–Hutchinson trace estimator<d-cite key="girard1989montecarlo"></d-cite><d-cite key="hutchinson1989stochastic"></d-cite> and only needs VHVPs.
  The Hessian trace has been used to analyze loss landscapes<d-cite key="yao2020pyhessian"></d-cite> and to decide how strongly each layer of a network can be quantized<d-cite key="dong2020hawqv2"></d-cite>.
  It is also a notion of sharpness that sharpness-aware minimization<d-cite key="foret2021sharpnessaware"></d-cite> implicitly minimizes<d-cite key="wen2023how"></d-cite>.

- **Diagonal estimation:** Bekas et al.<d-cite key="bekas2007estimator"></d-cite> extended the above trick to the diagonal of a matrix, giving the unbiased diagonal estimator $\mathrm{diag}(\mH) \approx \frac{1}{K} \sum_k \vv_k \odot \mH \vv_k$, which has been used to build approximate second-order methods for neural network training<d-cite key="yao2021adahessian"></d-cite>.
  While the above requires HVPs, Ye and Chang<d-cite key="ye2025stochastic"></d-cite> recently developed one that relies entirely on VHVPs and is unbiased, too:

  $$
  \begin{equation*}
  \mathrm{diag}(\mH) \approx \frac{1}{2K} \sum_k \underbrace{\vv_k^\top \mH \vv_k}_{\text{VHVP}} (\vv_k \odot \vv_k - \vone), \qquad \vv_k \sim \gN(\vzero, \mI) 
  \end{equation*}
  $$

- **Frobenius norm:** To estimate the Hessian's Frobenius norm, we may use $\lVert \mH \rVert_\text{F}^2 = \mathrm{Tr}(\mH \mH^\top)$ to reduce the task to trace estimation with Girard–Hutchinson (Equation $\eqref{eq:hutchinson-trace}$), but it now requires either HVPs or quadratic forms with $\mH \mH^\top$, so we can't use VHVPs here.
However, with two independent random vectors, we can obtain the unbiased estimate
  
  $$
  \begin{equation*}
  \lVert \mH \rVert_\text{F}^2
  =
  \frac{1}{4}
  \E[(\underbrace{\vu^\top \mH \vu}_{\text{VHVP}} - \underbrace{\vv^\top \mH \vv}_\text{VHVP})^2], \qquad \vu, \vv \sim \gN(\vzero, \mI)
  \end{equation*}
  $$

  To see this, write $X = \vu^\top \mH \vu$ and $Y = \vv^\top \mH \vv$ for the two VHVPs.
  As $\vu$ and $\vv$ are independent Gaussians, $X$ and $Y$ are independent copies, so $\E[(X - Y)^2] = 2\,\mathrm{Var}(X)$, and $\mathrm{Var}(X) = 2 \lVert \mH \rVert_\text{F}^2$<d-cite key="avron2011randomized"></d-cite>.
  Frobenius norms have been used by Ormaniec et al.<d-cite key="ormaniec2025transformer"></d-cite> to study the Hessian of transformers.

- **Curvature-guided learning rates:** Given an update direction $\vd \in \sR^P$, we may want to leverage the loss landscape's quadratic model along it to select a learning rate and take the step $-\frac{\vd^\top \nabla f}{\vd^\top \mH \vd} \vd$, whose denominator is a VHVP<d-cite key="gournay2022adaptive"></d-cite><d-cite key="smee2025firstish"></d-cite><d-cite key="gao2016quasi"></d-cite>.

Therefore, we will look at how to compute VHVPs and show that they are actually cheap.

### Reproducing the HVP benchmark

To verify our baseline implementations, we first reproduced the HVP benchmark from Dagréou et al.<d-cite key="dagreou2024hvp"></d-cite>.

**Setup, protocol & design decisions.**
We run our experiments on an NVIDIA L40S GPU (48 GB) with PyTorch<d-cite key="paszke2019pytorch"></d-cite> (2.15.0) and JAX<d-cite key="bradbury2018jax"></d-cite> (0.12.0.1).
We re-use the previous blog post's three architectures and add two more language model architectures:

- ResNet-34<d-cite key="he2016deep"></d-cite> (22M parameters), ViT<d-cite key="dosovitskiy2021image"></d-cite> (86M), and BERT<d-cite key="devlin2019bert"></d-cite> (109M)
- **New:** GPT-2 (124M) and Llama (125M)

We focus on run time (reported as median over 50 calls) and memory.
In contrast to Dagréou et al., we do not process the measurements (e.g. subtracting the time to compute a gradient) and report the plain run time and peak memory a method would use on GPU.
Our references are the run time and memory required to compute the gradient, and we usually report ratios against these numbers.
For JAX, we compile all functions with `jax.jit`, and for PyTorch we show results in eager mode and compiled mode (using `torch.compile`<d-cite key="ansel2024pytorch"></d-cite>, not done in the previous post).
Two more important decisions we made are:
1. **Enable TF32 precision for matrix multiplications in PyTorch**, which is turned off by default but enabled in JAX, to give similar run times in both frameworks.
2. **Use eager attention everywhere.** Fused attention kernels like FlashAttention<d-cite key="dao2022flashattention"></d-cite> do not support repeated differentiation in either framework (see e.g. PyTorch [#98164](https://github.com/pytorch/pytorch/issues/98164), [#116350](https://github.com/pytorch/pytorch/issues/116350)), so we use eager attention, whose memory scales quadratically in the sequence length (see [{{ lim_attention }}](#lim-attention) below).

**Summary of HVP reproduction ([{{ tab_reproduction }}](#tab-reproduction)).**
Dagréou et al. found HVPs take 2–4 gradients in time, and 2–3 gradients in memory on an A100 GPU, which matches the available complexity results for AD<d-cite key="griewank2008evaluating"></d-cite>.
*We observe similar run time ratios, also including the new language models, and when compiling PyTorch.*
In terms of memory, JAX sometimes uses even less than 2 gradients.
The only larger outliers are the language models in PyTorch's eager mode, which are closer to 4 gradients in memory.
Their values are brought back to the originally reported range by compilation.
In general, compilation plays an important role not only for memory, but also for run time: we observe that both JAX and PyTorch can compute HVPs in 2–3, rather than 2–4 gradients, after compiling.
We will revisit the compiler's role later.

<div class="caption" id="tab-reproduction">
  <b>{{ tab_reproduction }}.</b> Run time and peak memory ratios of computing HVPs (via FoR) against gradients. GPT-2 and Llama use sequence length 1024 and batch size 4, all other models use a batch size of 128.
</div>

|  | Models | Time | Memory |
|---|---|---|---|
| 2024 post (reference) | ResNet-34, ViT, BERT | 2–4 | 2–3 |
| Ours, JAX (compiled) | ResNet-34, ViT, BERT | 2.4–2.6 | 1.6–1.9 |
|  | GPT-2, Llama | 2.6–2.7 | 1.9–2.0 |
| Ours, PyTorch (eager) | ResNet-34, ViT, BERT | 3.8–4.0 | 2.1–2.4 |
|  | GPT-2, Llama | 3.9–4.1 | 3.7–3.8 |
| Ours, PyTorch (compiled) | ResNet-34, ViT, BERT | 2.7–2.9 | 2.0–2.4 |
|  | GPT-2, Llama | 2.8–2.9 | 1.9–3.0 |
{: .table .table-sm .blocks}

## From HVPs to VHVPs

Assume we are given as our mini-batch a single point $\vx \in \sR^P$. We illustrate our ideas with the function $$f : \sR^{P} \to \sR$$ where $$f(\vw) = \tanh(\vw^\top \vx)$$.
The Hessian of $$f$$ at $$\vw$$ is just the matrix $$
\mH
= 
\tanh^{\prime \prime}\!(\vw^\top \vx) \cdot \vx \vx^\top
\in  \sR^{
P \times P
}.
$$ 
Below we depict the compute graph of $$f$$. Compute graphs will be helpful to understand the differences of the methods.


{% include figure.liquid path="assets/img/2027-04-30-vector-hessian-vector-products/forward_pass.svg"
   class="img-fluid"
   caption="Compute graph of $f(\vw)=\tanh(\vw^\top \vx)$."
%}

### Recap: JVPs and VJPs

Since forward mode computes $\partial_\vv f(\vw) = \nabla f(\vw)^\top \vv$, deep learning frameworks call it also a Jacobian-vector product (JVP), and reverse mode a vector-Jacobian product (VJP), $$\, \bar v\,\nabla f(\vw)$$ for a scalar seed $$\bar v$$.
For example, in PyTorch and JAX:

<div hidden>
  <input type="radio" name="vhvp-framework" id="vhvp-pytorch" checked>
  <input type="radio" name="vhvp-framework" id="vhvp-jax">
</div>

<div class="vhvp-tabs"><label for="vhvp-pytorch">PyTorch</label><label for="vhvp-jax">JAX</label></div>

```python
import torch
from torch.func import jvp, vjp

x = torch.tensor([1.0, 2.0])
f = lambda w: torch.tanh((w * x).sum())

vjp_func = lambda w, v_bar: vjp(f, w)[1](v_bar)[0]
jvp_func = lambda w, v: jvp(f, (w,), (v,))[1]
```
{: .vhvp-pytorch}

```python
import jax.numpy as jnp
from jax import jvp, vjp

x = jnp.array([1.0, 2.0])
f = lambda w: jnp.tanh((w * x).sum())

vjp_func = lambda w, v_bar: vjp(f, w)[1](v_bar)[0]
jvp_func = lambda w, v: jvp(f, (w,), (v,))[1]
```
{: .vhvp-jax}

With `v_bar = 1`, the reverse pass returns the gradient. 

### HVPs to VHVPs

The nesting approaches rely on the fact that JVPs and VJPs are functions themselves (see the lambdas `jvp_func` and `vjp_func` in the Python snippets). FoR, for example, first computes an inner VJP, the gradient. The outer JVP asks how this gradient changes as we move along $$\vv$$ resulting in $$\mH \vv$$, the HVP. Taking the dot product with $$\vv$$ gives the *scalar* $\, \vv^\top \mH \vv$, which is our VHVP. In Python:
<div class="vhvp-tabs"><label for="vhvp-pytorch">PyTorch</label><label for="vhvp-jax">JAX</label></div>

```python
w = torch.tensor([0.5, 0.0])
v = torch.tensor([1.0, 0.5])
v_bar = torch.tensor(1.0)

_, hvp = jvp(lambda w: vjp_func(w, v_bar), (w,), (v,))
vhvp = v @ hvp  # -2.907448
```
{: .vhvp-pytorch}

```python
w = jnp.array([0.5, 0.0])
v = jnp.array([1.0, 0.5])
v_bar = jnp.array(1.0)

_, hvp = jvp(lambda w: vjp_func(w, v_bar), (w,), (v,))
vhvp = v @ hvp  # -2.907448
```
{: .vhvp-jax}

With the numbers above, $$g(t)=\tanh(0.5+2t)$$, which gives $$g^{\prime\prime}(0)=4\tanh^{\prime\prime}(0.5)\approx -2.907448$$.
RoF and RoR work the same way, and *all three need a reverse pass*.

Can we compute the scalar *using only forward mode*?

## VHVPs from forward mode AD
In FoF, the inner JVP computes the *slope* $$\, \nabla f(\vw)^\top \vv$$ along our line $\vw + t \vv$. The outer JVP differentiates this slope along the same line. In the code, it means applying forward mode to the mapping $$(\vw, \vv) \mapsto \nabla f(\vw)^\top \vv$$.
We then have a *pair of primal inputs and a pair of tangents*, as shown in the table below.

||Forward |FoF |
|-|-|-|
| primal input | $$\vw$$ | $$(\vw, \vv)$$ |
| tangent input | $$\vv$$ | $$(\vv, \, \vzero)$$ |

We set the second tangent to be $\vzero$, because mathematically, FoF gives $$\vv_1^\top \mH \vv_1 + \nabla f(\vw)^\top \vv_2$$. We hold the direction fixed, so $$\vv_2 = \vzero$$ and the result is the VHVP.
In Python we write

<div class="vhvp-tabs"><label for="vhvp-pytorch">PyTorch</label><label for="vhvp-jax">JAX</label></div>

```python
v_zero = torch.zeros_like(v)
_, vhvp_fof = jvp(jvp_func, (w, v), (v, v_zero))
```
{: .vhvp-pytorch}

```python
v_zero = jnp.zeros_like(v)
_, vhvp_fof = jvp(jvp_func, (w, v), (v, v_zero))
```
{: .vhvp-jax}


*FoF can duplicate work.* Follow the two middle rows of the graph below. Both rows compute the same dot product $$s_1=\vv_1^\top\vx$$. The last row then multiplies those two copies.


{% include figure.liquid path="assets/img/2027-04-30-vector-hessian-vector-products/jvp_jvp_pass.svg"
   class="img-fluid"
   caption="Compute graph of the VHVP with FoF."
%}




### Taylor mode
Taylor mode<d-cite key="griewank2008evaluating"></d-cite><d-cite key="bettencourt2019taylor"></d-cite> applies the second-order chain rule directly. For a given triple $$(\vw, \vv_1, \vv_2)$$ it propagates a value, a first derivative, and a second derivative through each operation, yielding

$$
\bigl(f(\vw),\; \nabla f(\vw)^\top\vv_1,\;
\vv_1^\top \mH \vv_1 + \nabla f(\vw)^\top\vv_2\bigr).
$$

As before, we set $$\vv_2 = \vzero$$.

The compute graph is shown below.

{% include figure.liquid
   path="assets/img/2027-04-30-vector-hessian-vector-products/taylor_mode_pass.svg"
   class="img-fluid"
   caption="Compute graph of the VHVP with Taylor mode."
%}

Here, we compute $$s_1=\vv_1^\top\vx$$ *once*. The last row uses its square to obtain the VHVP $$\, \tanh^{\prime\prime}(s)\, s_1^2$$.
In Python we can compute the three outputs with `jet`.
Taylor mode comes from `jax.experimental.jet`<d-cite key="bettencourt2019taylor"></d-cite> in JAX and from the external `torch-jet` library<d-cite key="dangel2025collapsing"></d-cite> in PyTorch.

<div class="vhvp-tabs"><label for="vhvp-pytorch">PyTorch</label><label for="vhvp-jax">JAX</label></div>

```python
from jet import jet  # pip install jet-for-pytorch

taylor_f = jet(f, (w,))
f_0, df, vhvp_taylor = taylor_f((w, v, v_zero))
```
{: .vhvp-pytorch}

```python
from jax.experimental.jet import jet

f_0, (df, vhvp_taylor) = jet(f, (w,), ((v, v_zero),))
```
{: .vhvp-jax}

*Taylor mode thus avoids the repeated first-order work in the FoF graph and both forward methods avoid saving intermediates for a reverse pass.*

## Benchmarking VHVPs

We now want to find out how much cheaper a VHVP is in practice, and ask three questions:

1. **General:** How expensive are VHVPs compared to gradients and HVPs? *(Spoiler: less time than an HVP and less memory than a gradient!)*
2. **Software:** What is the impact of compilation? *(Spoiler: dramatic, to the point where compiled FoF matches Taylor mode!)*
3. **Scale:** What happens on LLMs as we scale them? *(Spoiler: VHVPs become cheaper relative to the gradient, because they don't store intermediates from the forward pass!)*

We close with the bugs, limitations, and opportunities we ran into.

### How expensive are VHVPs compared to gradients and HVPs?

To answer this question, we re-run the benchmark we used to reproduce the old post's results.
The HVP methods are chained with a terminal dot product to obtain a VHVP, and throughout we observe that run time and memory compared to HVPs are unaffected.
The two new methods are VHVPs via FoF and Taylor mode.

**Eager mode.**
As we will see, the compiler can play a very important role for our VHVP methods.
So let's take a look at PyTorch's eager mode first ([{{ tab_time_memory }}](#tab-time-memory)a).
At around 5 gradients, FoF is slower compared to the other nested methods (RoR, RoF, FoR), but uses significantly less memory, often less than a gradient.
Taylor mode is not only consistently faster than the HVP-based methods (less than 3 gradients) but also uses less memory than a gradient, sometimes only 30%.
*In eager mode, Taylor mode achieves both our goals: assessing the Hessian as VHVP with less time than an HVP and less memory than a gradient.*
The smaller memory footprint of both forward-based methods, compared to HVP-based ones with at least one reverse pass, is expected, since the former don't need to store intermediates during a forward pass.

<div class="caption" id="tab-time-memory">
  <b>{{ tab_time_memory }}.</b> Time and memory of one VHVP in multiples of a gradient over five models with same setting as before, separated by execution mode: (a) eager PyTorch, (b) compiled PyTorch and JAX.
</div>
<div class="subtables">
  <table class="table table-sm">
    <thead>
      <tr><th>(a) PyTorch (eager)</th><th>Time</th><th>Memory</th></tr>
    </thead>
    <tbody>
      <tr><td>VHVP (RoR, RoF, FoR)</td><td>3.1–4.4</td><td>1.9–3.8</td></tr>
      <tr><td>VHVP (FoF)</td><td>4.4–5.6</td><td>0.6–1.6</td></tr>
      <tr><td>VHVP (Taylor mode)</td><td>1.8–2.9</td><td>0.3–0.7</td></tr>
    </tbody>
  </table>
  <table class="table table-sm">
    <thead>
      <tr><th rowspan="2">(b) Compiled</th><th colspan="2" style="text-align: center">PyTorch</th><th colspan="2" style="text-align: center">JAX</th></tr>
      <tr><th>Time</th><th>Memory</th><th>Time</th><th>Memory</th></tr>
    </thead>
    <tbody>
      <tr><td>VHVP (RoR, RoF, FoR)</td><td>2.6–3.7</td><td>1.7–3.3</td><td>2.4–2.8</td><td>1.6–2.0</td></tr>
      <tr><td>VHVP (FoF)</td><td>1.1–2.0</td><td>0.3–0.6</td><td>1.3–1.9</td><td>0.2–0.5</td></tr>
      <tr><td>VHVP (Taylor mode)</td><td>1.1–1.9</td><td>0.3–0.6</td><td>1.5–2.0</td><td>0.2–0.6</td></tr>
    </tbody>
  </table>
</div>

**Compiled mode.**
Compilation significantly reduces FoF's time and memory, because the compiler removes its duplicate computations (see the next subsection).
In summary, *both compiled FoF and compiled Taylor mode can compute a VHVP in at most 2 gradients in time (faster than using an HVP), and less than 1 gradient in memory*, which means that these modes can run on the same hardware as a backpropagation-based training pipeline.
Sometimes, we can even run up to 4 VHVPs in parallel without exceeding the memory required by a gradient (see [{{ fig_time_memory }}](#fig-time-memory) below, which also contains absolute numbers of time and memory and a more detailed per-model breakdown).
Perhaps surprisingly, *compiled FoF performs on par with compiled Taylor mode*, while it lags behind in eager mode.

<details id="fig-time-memory">
<summary>{{ fig_time_memory }}: Time and memory for computing one or multiple VHVPs (denoted by $K$) in parallel for different models, frameworks, and methods. Values in <a href="#tab-time-memory">{{ tab_time_memory }}</a> are for $K=1$ (click to open).</summary>
<div class="l-body">
  <iframe
    loading="lazy"
    src="{{ 'assets/html/2027-04-30-vector-hessian-vector-products/time_memory.html' | relative_url }}"
    frameborder="0"
    scrolling="no"
    height="610px"
    width="100%"
  ></iframe>
</div>
</details>

### What is the impact of compilation?

Compilation helps FoF *dramatically*, and Taylor mode a little (mostly in run time).
But `torch.compile` alone did not suffice, so we helped the PyTorch compiler in three steps.
All results outside this subsection (for all methods) include this help.
The stages show which optimizations the compiler applies, and how much each one matters ([{{ fig_compiler }}](#fig-compiler)):

- **Stage 1: `torch.compile` alone.** On the two LLMs, the compiler does not trace FoF and silently runs it in eager mode.
This is the behavior a practitioner would obtain if they used PyTorch's standard API.

- **Stage 2: Record the compute graph.**
We use PyTorch's FX mechanism<d-cite key="reed2022torch"></d-cite> to capture each method's compute graph, which can then be compiled without falling back to eager execution.
We observe that this already significantly reduces run time and memory for the two LLMs.
The other models remain mostly unaffected.

- **Stage 3: Remove unnecessary no-ops.**
We found that PyTorch's forward mode writes copies of intermediates to the same data type, expands operands before computation, and stores constants with identical values several times.
This limits common sub-expression elimination.
Removing those unnecessary operations and copies allows the PyTorch compiler to identify and de-duplicate the forward propagation, which saves about a third of the time on every model. 

- **Stage 4: Remove zero tangents.**
PyTorch's forward mode creates and propagates tangents that are zero.
Removing them brings FoF's performance very close to Taylor mode's.

Stages 2 to 4 are about 100 lines of code outside of PyTorch's public API for compiling which record then simplify the compute graph.
Together, they allow the compiler to match FoF's performance to that of Taylor mode,
which does not need stages 3 and 4 as its formulation is duplicate-free.
The JAX compiler does this out of the box.
To us, this was surprising, since algorithmic derivations typically argue that FoF requires more work than Taylor mode<d-cite key="bettencourt2019taylor"></d-cite>, which is true in eager mode, but no longer after compilation.

<div class="l-body" id="fig-compiler">
  <iframe
    src="{{ 'assets/html/2027-04-30-vector-hessian-vector-products/compiler.html' | relative_url }}"
    frameborder="0"
    scrolling="no"
    height="520px"
    width="100%"
  ></iframe>
</div>
<div class="caption">
  <b>{{ fig_compiler }}.</b> FoF's time and peak memory in PyTorch as multiples of the gradient's (compiled, stage 2), with gradually enabled stages described in the text (same setup as in <a href="#tab-reproduction">{{ tab_reproduction }}</a>). Together, the stages allow the PyTorch compiler to match FoF's performance to Taylor mode's.
</div>

### What happens on LLMs as we scale them?

So far, our two LLMs were small: GPT-2 has 124M parameters, Llama 125M, at batch size 4 and sequence length 1024.
HVPs running out of memory at LLM scale was our motivation for this post, so we now scale them in two ways: (1) *longer sequences* at a constant number of tokens (4096), and (2) *larger models* at a fixed input.
In both, the *purely forward-based methods* scale well: their memory grows more slowly than the gradient's, so their *advantage widens with scale*.

**1. Longer sequences ([{{ tab_lengths }}](#tab-lengths)).** With longer sequences, the forward-based VHVPs keep their low cost.
Once compiled, they take about 2 gradients in time at every length, and their memory stays below one gradient (in JAX it even drops from 0.6–0.8 at length 32 to 0.2 at length 4096).
Up to length 1024, the HVP-based VHVPs need about 2–4 gradients in memory, and at length 4096 most of them run out of memory (OOM).

<div class="caption" id="tab-lengths">
  <b>{{ tab_lengths }}.</b> Time and peak memory of one VHVP in multiples of a gradient at constant number of tokens.
  OOM: all runs ran out of memory. †: some methods run out of memory.
</div>
<div class="subtables wide">
  <table class="table table-sm">
    <thead>
      <tr><th>(a) PyTorch (eager)</th><th colspan="2" style="text-align: center">RoR, RoF, FoR</th><th colspan="2" style="text-align: center">FoF</th><th colspan="2" style="text-align: center">Taylor mode</th></tr>
      <tr><th>Sequence length</th><th>Time</th><th>Memory</th><th>Time</th><th>Memory</th><th>Time</th><th>Memory</th></tr>
    </thead>
    <tbody>
      <tr><td>32 (batch size 128)</td><td>3.3–4.0</td><td>2.0–2.8</td><td>4.7–6.0</td><td>1.3–1.5</td><td>2.6</td><td>0.7</td></tr>
      <tr><td>1024 (batch size 4)</td><td>3.5–4.4</td><td>2.5–3.8</td><td>5.1–5.6</td><td>1.0–1.1</td><td>2.8</td><td>0.5–0.6</td></tr>
      <tr><td>4096 (batch size 1)</td><td>OOM</td><td>OOM</td><td>5.2–5.8</td><td>0.7</td><td>3.0</td><td>0.5</td></tr>
    </tbody>
  </table>
  <table class="table table-sm">
    <thead>
      <tr><th>(b) PyTorch (compiled)</th><th colspan="2" style="text-align: center">RoR, RoF, FoR</th><th colspan="2" style="text-align: center">FoF</th><th colspan="2" style="text-align: center">Taylor mode</th></tr>
      <tr><th>Sequence length</th><th>Time</th><th>Memory</th><th>Time</th><th>Memory</th><th>Time</th><th>Memory</th></tr>
    </thead>
    <tbody>
      <tr><td>32 (batch size 128)</td><td>2.7–3.0</td><td>1.8–2.3</td><td>1.9</td><td>0.7–0.9</td><td>1.8–1.9</td><td>0.6–0.9</td></tr>
      <tr><td>1024 (batch size 4)</td><td>2.8–3.1</td><td>1.9–3.3</td><td>1.9–2.0</td><td>0.5–0.6</td><td>1.9–2.0</td><td>0.5–0.6</td></tr>
      <tr><td>4096 (batch size 1)</td><td>2.6<sup>†</sup></td><td>2.0<sup>†</sup></td><td>1.9</td><td>0.6</td><td>1.8</td><td>0.6</td></tr>
    </tbody>
  </table>
  <table class="table table-sm">
    <thead>
      <tr><th>(c) JAX (compiled)</th><th colspan="2" style="text-align: center">RoR, RoF, FoR</th><th colspan="2" style="text-align: center">FoF</th><th colspan="2" style="text-align: center">Taylor mode</th></tr>
      <tr><th>Sequence length</th><th>Time</th><th>Memory</th><th>Time</th><th>Memory</th><th>Time</th><th>Memory</th></tr>
    </thead>
    <tbody>
      <tr><td>32 (batch size 128)</td><td>2.6–2.8</td><td>1.8–2.0</td><td>1.6–1.7</td><td>0.6–0.7</td><td>1.7–2.0</td><td>0.6–0.8</td></tr>
      <tr><td>1024 (batch size 4)</td><td>2.6–2.8</td><td>1.8–2.0</td><td>1.8–1.9</td><td>0.3–0.4</td><td>1.9–2.0</td><td>0.3–0.4</td></tr>
      <tr><td>4096 (batch size 1)</td><td>3.2–3.6<sup>†</sup></td><td>1.3<sup>†</sup></td><td>1.9</td><td>0.2</td><td>2.2</td><td>0.2</td></tr>
    </tbody>
  </table>
</div>

**2. Larger models ([{{ tab_sizes }}](#tab-sizes)).**
We grow GPT-2 from small (124M parameters, 12 layers) over medium (355M, 24) and large (774M, 36) to XL (1.5B, 48), at batch size 4 and sequence length 1024.
As the larger models exceed the memory of an L40S, we run this part on an NVIDIA H100 (80 GB).
In time, a VHVP costs about the same number of gradients at every size.
Even on the H100, the HVP-based VHVPs run out of memory on GPT-2 XL in every framework, which mirrors our original motivation.
The forward-based methods still fit: on GPT-2 XL in compiled PyTorch, the gradient peaks at 52.5 GiB and a Taylor mode VHVP at 16.0 GiB (FoF: 16.2 GiB), of which 11.8 GiB are the parameters, the direction and the inputs.

<div class="caption" id="tab-sizes">
  <b>{{ tab_sizes }}.</b> Time and peak memory of one VHVP in multiples of a gradient, next to the gradient's time and peak memory on an NVIDIA H100 (80 GB).
  OOM: all methods run out of memory. †: some methods run out of memory.
</div>
<div class="subtables wide eight">
  <table class="table table-sm">
    <thead>
      <tr><th rowspan="2">(a) PyTorch (eager)</th><th colspan="2" style="text-align: center">Gradient</th><th colspan="2" style="text-align: center">RoR, RoF, FoR</th><th colspan="2" style="text-align: center">FoF</th><th colspan="2" style="text-align: center">Taylor mode</th></tr>
      <tr><th>Time</th><th>Memory</th><th>Time</th><th>Memory</th><th>Time</th><th>Memory</th><th>Time</th><th>Memory</th></tr>
    </thead>
    <tbody>
      <tr><td>small</td><td>67 ms</td><td>9.8 GiB</td><td>3.3–3.6×</td><td>2.5–3.7×</td><td>4.1×</td><td>1.1×</td><td>2.3×</td><td>0.6×</td></tr>
      <tr><td>medium</td><td>159 ms</td><td>22.4 GiB</td><td>3.3–3.6×<sup>†</sup></td><td>2.6–3.1×<sup>†</sup></td><td>4.2×</td><td>0.6×</td><td>2.3×</td><td>0.3×</td></tr>
      <tr><td>large</td><td>304 ms</td><td>42.4 GiB</td><td>OOM</td><td>OOM</td><td>4.0×</td><td>0.6×</td><td>2.3×</td><td>0.2×</td></tr>
      <tr><td>XL</td><td>522 ms</td><td>73.1 GiB</td><td>OOM</td><td>OOM</td><td>3.9×</td><td>0.5×</td><td>2.2×</td><td>0.2×</td></tr>
    </tbody>
  </table>
  <table class="table table-sm">
    <thead>
      <tr><th rowspan="2">(b) PyTorch (compiled)</th><th colspan="2" style="text-align: center">Gradient</th><th colspan="2" style="text-align: center">RoR, RoF, FoR</th><th colspan="2" style="text-align: center">FoF</th><th colspan="2" style="text-align: center">Taylor mode</th></tr>
      <tr><th>Time</th><th>Memory</th><th>Time</th><th>Memory</th><th>Time</th><th>Memory</th><th>Time</th><th>Memory</th></tr>
    </thead>
    <tbody>
      <tr><td>small</td><td>30 ms</td><td>7.3 GiB</td><td>2.6–2.9×</td><td>1.9–3.2×</td><td>1.8×</td><td>0.7×</td><td>1.8×</td><td>0.7×</td></tr>
      <tr><td>medium</td><td>74 ms</td><td>16.9 GiB</td><td>2.6–2.9×</td><td>1.8–3.3×</td><td>1.9×</td><td>0.4×</td><td>1.8×</td><td>0.4×</td></tr>
      <tr><td>large</td><td>151 ms</td><td>31.0 GiB</td><td>2.6×<sup>†</sup></td><td>1.8×<sup>†</sup></td><td>1.8×</td><td>0.3×</td><td>1.8×</td><td>0.3×</td></tr>
      <tr><td>XL</td><td>270 ms</td><td>52.5 GiB</td><td>OOM</td><td>OOM</td><td>1.8×</td><td>0.3×</td><td>1.8×</td><td>0.3×</td></tr>
    </tbody>
  </table>
  <table class="table table-sm">
    <thead>
      <tr><th rowspan="2">(c) JAX (compiled)</th><th colspan="2" style="text-align: center">Gradient</th><th colspan="2" style="text-align: center">RoR, RoF, FoR</th><th colspan="2" style="text-align: center">FoF</th><th colspan="2" style="text-align: center">Taylor mode</th></tr>
      <tr><th>Time</th><th>Memory</th><th>Time</th><th>Memory</th><th>Time</th><th>Memory</th><th>Time</th><th>Memory</th></tr>
    </thead>
    <tbody>
      <tr><td>small</td><td>37 ms</td><td>9.7 GiB</td><td>2.6–2.8×</td><td>1.9–2.0×</td><td>1.5×</td><td>0.4×</td><td>1.6×</td><td>0.4×</td></tr>
      <tr><td>medium</td><td>89 ms</td><td>22.9 GiB</td><td>2.8–3.0×</td><td>1.9–2.0×</td><td>1.6×</td><td>0.2×</td><td>1.6×</td><td>0.3×</td></tr>
      <tr><td>large</td><td>171 ms</td><td>42.8 GiB</td><td>2.8–2.9×</td><td>1.3×</td><td>1.6×</td><td>0.2×</td><td>1.7×</td><td>0.2×</td></tr>
      <tr><td>XL</td><td>310 ms</td><td>59.1 GiB</td><td>OOM</td><td>OOM</td><td>1.6×</td><td>0.3×</td><td>1.7×</td><td>0.3×</td></tr>
    </tbody>
  </table>
</div>

### Closing thoughts: bugs we found, limitations, and opportunities

**Bugs, inconsistencies, and other barriers we faced.**
Our design rationale for the benchmark was to verify results cross-framework and we found bugs in specific AD modes, where some runs disagreed, either between frameworks or between AD modes.
To preserve our anonymity, we do not disclose their details here but will do so in the published version.

In PyTorch, we found some operations to silently produce wrong second derivatives.
Other operations did not support all variations of nesting.
Our workaround was to re-implement those operations in terms of their supported or correct primitives.
We also found an inconsistency for another operation where forward and reverse mode apply a different Jacobian.
Finally, we noticed that `torch.autograd.grad` uses about half the memory of `torch.func.grad` (used by the previous post), as the latter does not free intermediates during the backward pass, so we used the more memory-efficient implementation for reverse mode throughout.
In JAX, we found a bug in reverse mode with an optimization flag which affected the gradient's correctness on Llama and we turned off said flag to preserve correctness.
We also had to patch JAX's Taylor mode to support all benchmarked architectures.

Therefore, we recommend to always test and verify on a small example before trusting a second-order derivative.

**{{ lim_attention }}: Our benchmark uses eager attention everywhere.** This might make our numbers too optimistic when compared against a gradient computed via FlashAttention. But we don't believe that our qualitative statements will break, as reliance on reverse mode requires storing a compute graph, whereas using pure forward mode does not. Third-party fused kernels that compute attention together with its first-order forward mode derivative exist<d-cite key="lu2025simplifying"></d-cite><d-cite key="morehead2025jvp"></d-cite>, but a forward-only VHVP needs the second order.
Supporting this would remove the limitation, and likely reduce both memory and run time of all second-order differentiation methods.
{: #lim-attention}

**{{ lim_gradient }}: HVPs recycle the gradient, VHVPs barely do.**
In training, the gradient is computed anyway.
Computing it together with a VHVP ([{{ fig_steps }}](#fig-steps)) raises the time of the HVP-based methods only from 2.4–3.7 gradients ([{{ tab_time_memory }}](#tab-time-memory)) to 2.7–3.9, while FoF and Taylor mode go from 1.1–2.0 to 1.9–3.0, so they pay for most of the extra gradient.
Still, they are about as fast as the HVP-based methods or faster, and need 1.0–1.2 gradients in memory (instead of 1.7–3.4), adding only little memory pressure on an existing gradient backpropagation pipeline.

<div class="l-body" id="fig-steps">
  <iframe
    src="{{ 'assets/html/2027-04-30-vector-hessian-vector-products/steps.html' | relative_url }}"
    frameborder="0"
    scrolling="no"
    height="300px"
    width="100%"
  ></iframe>
</div>
<div class="caption">
  <b>{{ fig_steps }}.</b> Time and peak memory for computing the gradient and a VHVP together, as multiples of the gradient's. Same setup as in <a href="#tab-time-memory">{{ tab_time_memory }}</a>.
</div>

## Conclusion

Vector-Hessian-vector products (VHVPs) are cheaper than Hessian-vector products (HVPs) because they can be computed with pure forward mode AD.
With it, either through FoF or Taylor mode, *a compiled VHVP costs 1–2 gradients in time and less than one in memory, where an HVP costs 2–4 and 2–3*.
This means we can run VHVPs on an existing pipeline that can accommodate the gradient computation.
While quadratic forms already serve some applications, such as estimating the Hessian trace to study the loss landscape, most randomized linear algebra algorithms build on matrix-vector products.
We think that research on algorithms that use the cheaper quadratic forms instead, and on software support for forward mode, such as attention kernels with second derivatives, could bring the AD, ML, and randomized linear algebra communities closer together.

**Use of AI tools.** We wrote the text ourselves and used AI agents (Claude Code, Codex) for proofreading and editing suggestions. They also helped us implement and test the experiments and generate the interactive figures. We reviewed each line of code and take full responsibility for the content of this post.
