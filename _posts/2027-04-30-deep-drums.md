---
layout: distill
title: You Can Hear the Shape of a Drum with Deep Learning*
description: >-
  *after redefining a few terms in this sentence<br>
  Using Mark Kac's famous question—“Can one hear the shape of a drum?”—we give an accessible introduction to inverse problems through the lens of deep learning. Because inverse problems often lack a unique answer, we first have to clarify what a solution even means. That leads directly to regularization and probabilistic approaches, which we explore through methods ranging from basic regression and optimization to Metropolis-Hastings, conditional diffusion, flow matching and guided generation.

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
bibliography: 2027-04-30-deep-drums.bib

# Add a table of contents to your post.
#   - make sure that TOC names match the actual section names
#     for hyperlinks within the post to work correctly.
#   - please use this format rather than manually creating a markdown table of contents.
toc:
  - name: Introduction
  - name: Can One Hear the Shape of a Drum?
  - name: Parametrizations, symmetries and architectures
  - name: "Warm-up: hearing triangular drums"
  - name: Isospectral drums of Buser, Conway, Doyle, and Semmler
  - name: Triangular drums with incomplete information
  - name: Closing remarks

---

<style>
  ul.tight-list li {
    margin-bottom: 5px;
    line-height: 1.5;
  }

  d-article h2 {
    font-weight: 400 !important;
    font-size: 1.9rem !important;
    line-height: 1.25 !important;
    border-bottom: none !important;
    padding-bottom: 0 !important;
  }

  .question-box {
      margin-left: 5.0rem;
      padding: 0.75rem 1.25rem;
      background-color: rgba(120, 140, 220, 0.12);
      border-left: none !important;
      border-radius: 6px;
      font-style: normal;

      /* Width & Height controls */
      width: 74%;
      max-width: 700px;
    }

  .question-box p:last-child {
      margin-bottom: 0 !important;
  }

  .wide-figure {
      display: block;
      width: min(140%, calc(100vw - 32px));
      max-width: none;
      position: relative;
      left: 50%;
      transform: translateX(-50%);
      border: none;
      border-radius: 8px;
    }

</style>

## Introduction

Deep generative models for scientific inverse problems are on the rise. Many exciting new benchmarks are being published left and right <d-cite key="zheng2025inversebench,yao2026posteriorbench"></d-cite>. Dr. Katherine Bouman just gave a great ICLR26 talk on [how to take a picture of a black hole](https://iclr.cc/virtual/2026/invited-talk/10020868). Meanwhile, Midjourney put out [a speculative vision of a full-body ultrasound device](https://www.midjourney.com/medical/blogpost), prompting Ben Recht to write [a grumpy reply](https://www.argmin.net/p/all-data-is-good-data). ArenaPhysics released [a foundation model, Marconi-0,](https://www.arenaphysica.com/publications/rf-studio) for the synthesis of electromagnetic devices. And the authors of a recent [guest post on Anthropic's blog](https://www.anthropic.com/research/teaching-ai-to-build-scientific-models) declared simulation-based inference the future of scientific discovery in the age of AI agents.

With all this commotion, we thought it made sense to step back and offer a brief introduction to scientific inverse problems.

As a running example, we use a famous inverse problem from spectral geometry: reconstructing the shape of a domain from the spectrum of the Laplacian, or, as Lipman Bers put it, *hearing the shape of a drum*.

The problem is aesthetically appealing, features a rich geometric structure with challenging symmetries, and, most importantly, provably has no solution. Sure, that won't stop us---data scientists, deep learners, and AI researchers---from actually solving it anyway with deep generative models.

## Can one hear the shape of a drum?

In 1966, Mark Kac published a paper with that exact title <d-cite key="6d1fe8e1-9a0d-30f4-aeb4-baa6cceccb15"></d-cite>. Consider a membrane $\Gamma$ that is clamped at the boundary $\partial \Gamma$, which we call a drum. If we hit the drum, the vertical displacement $F(x, y, t)$ of its surface follows the standard wave equation

$$
\frac{\partial^2 F(x, y, t)}{\partial t^2} = c^2 \left(\frac{\partial^2 F(x, y, t)}{\partial x^2}+\frac{\partial^2 F(x, y, t)}{\partial y^2}\right), (x, y) \in \Gamma, \left.F(x, y, t)\right|_{(x, y) \in \partial\Gamma} = 0,
$$

where $c$ is the wave speed, depending on the material and the tension of the drum. This physical motion creates the drum's sound. A particularly convenient way to analyze all possible vibrations is to study *pure tones*, given by solutions of the form $F(x, y, t) = \phi_{\omega}(x, y) e^{i\omega t}$. For pure tones, the equation reduces to an eigenproblem:

$$
-\frac{\partial^2 \phi_i(x, y)}{\partial x^2} -\frac{\partial^2 \phi_i(x, y)}{\partial y^2} = \lambda_i \phi_i(x, y),(x, y) \in \Gamma, \left.\phi_i(x, y)\right|_{(x,y)\in\partial\Gamma} = 0.
$$

"Can one hear the shape of a drum?" is a poetic summary of a formal mathematical question:
> Can one find a boundary $\partial\Gamma$, given a complete spectrum $\lambda_1 \leq \lambda_2 \leq \dots$ of the Laplacian spectral problem?
{: .question-box}

Can we *actually* hear how the drum will sound if we compute the spectrum $\lambda_1 \leq \lambda_2 \leq \dots$ somehow? Yes, we can! Thanks to a neat demonstration by [Basel Ashraf](https://github.com/BaselAshraf81/eigendrum).
<d-figure>
  <iframe
    src="{{ 'assets/html/2027-04-30-deep-drums/side-by-side-drums.html' | relative_url }}"
    width="100%"
    height="410"
    style="border: none; overflow: hidden; border-radius: 8px;"
    loading="lazy"
    title="Circle and triangle">
  </iframe>
</d-figure>
Of course, in the real world, the sound will depend on many other messy details, like the material and the tension of the drum's membrane, where and how one hits it, and the state of the ambient air. We will ignore all that, as mathematicians do, and strictly focus on the reconstruction of the boundary shape $\partial\Gamma$ from the spectrum $\lambda_1 \leq \lambda_2 \leq \dots$. This is our inverse problem.

While the inverse problem is notoriously difficult, the forward problem is fairly straightforward. We need it for certain methods (like Markov Chain Monte Carlo), for dataset collection, and for evaluation. We won't use the specifics of how the forward problem is solved in the rest of the blog post, so this part is optional.

<details class="tech-details" style="background: rgba(120, 140, 220, 0.12) !important; background-color: rgba(120, 140, 220, 0.12) !important; border: none !important; border-radius: 6px !important; padding: 0.75rem 0.75rem !important;" markdown="1">
<summary style="background: transparent !important; background-color: transparent !important; cursor: pointer; font-weight: 400;">Solution of the forward problem</summary>
to do
</details>

So, can one hear the shape of a drum? In full accordance with [the law of headlines](https://en.wikipedia.org/wiki/Betteridge%27s_law_of_headlines), the 1992 article by Gordon, Webb, and Wolpert answered the question with a resounding 'no' <d-cite key="gordon1992isospectral"></d-cite>. There are distinct drums with exactly the same spectra, and a pair of them can be found below.<d-footnote>Why, yes, we know that they sound different!</d-footnote>

<d-figure>
  <iframe
    src="{{ 'assets/html/2027-04-30-deep-drums/side-by-side-drums_gww.html' | relative_url }}"
    width="100%"
    height="410"
    style="border: none; overflow: hidden; border-radius: 8px;"
    loading="lazy"
    title="Two GWW drums">
  </iframe>
</d-figure>

Perfect reconstruction is mathematically impossible. Now what? Should we abandon all hope? Can we still solve the inverse problem somehow? Before addressing this subtle issue, we will need to discuss a few technicalities. In particular, we should settle what we mean when we say that two drums have different shapes.

## Parametrizations, symmetries and architectures

To keep things simple, we define a drum's shape as a polygon, a list of points $\left(\boldsymbol{r}_1,\dots,\boldsymbol{r}_N\right)$ where neighboring points, as well as the first and the last ones, are joined by an edge. Think of it exactly like a game of connect-the-dots.

<d-figure>
  <iframe
    src="{{ 'assets/html/2027-04-30-deep-drums/connect-the-dots.html' | relative_url }}"
      width="100%"
      height="365"
    style="border: none; overflow: hidden; border-radius: 8px;"
    loading="lazy"
    title="connect-the-dots parametrisation">
  </iframe>
</d-figure>

The parametrization is non-unique: one can apply a cyclic permutation to the points $\left(\boldsymbol{r}_1,\dots,\boldsymbol{r}_N\right)$ or reverse their order and get the same drum. For a drum with $N$ points, this gives $2N$ equivalent representations. Besides that, the spectrum computed from the Laplace eigenproblem does not change if the drum is shifted, rotated, or reflected.<d-footnote>The cyclic permutations and order reversals form <a href="https://en.wikipedia.org/wiki/Dihedral_group">the dihedral group $D_{N}$</a>, while the shifts, rotations, and reflections form <a href="https://en.wikipedia.org/wiki/Euclidean_group">the Euclidean group $E(2)$</a>.</d-footnote> We consider two drums to have the same shape if they differ only by these symmetries. By that logic, the two mirrored moons below are the exact same drum.

<d-figure>
  <iframe
    src="{{ 'assets/html/2027-04-30-deep-drums/connect-the-dots-moons.html' | relative_url }}"
      width="100%"
      height="365"
    style="border: none; overflow: hidden; border-radius: 8px;"
    loading="lazy"
    title="connect-the-dots parametrisation">
  </iframe>
</d-figure>

Symmetries complicate the evaluations and design of the architectures. We omit the details in the main text where appropriate and simply write $\left\\|\text{drum}_1 - \text{drum}_2\right\\|$ for the distance between drums, $\mathcal{N}_1: \text{drum}\rightarrow \text{spectrum}$ for the architectures, and so on. The underlying operations are slightly more involved, but you won't need them to understand the inverse problem.

That being said, a working implementation requires welding the symmetries into the metrics and architectures. So, for the readers interested in the nuts and bolts, we included a few technical drop-downs on geometric deep learning.

<details class="tech-details" style="background: rgba(120, 140, 220, 0.12) !important; background-color: rgba(120, 140, 220, 0.12) !important; border: none !important; border-radius: 6px !important; padding: 0.75rem 0.75rem !important;" markdown="1">
<summary style="background: transparent !important; background-color: transparent !important; cursor: pointer; font-weight: 400;">Symmetry groups, invariant and equivariant maps, the distance between drums</summary>
to do
</details>

<details class="tech-details" style="background: rgba(120, 140, 220, 0.12) !important; background-color: rgba(120, 140, 220, 0.12) !important; border: none !important; border-radius: 6px !important; padding: 0.75rem 0.75rem !important;" markdown="1">
<summary style="background: transparent !important; background-color: transparent !important; cursor: pointer; font-weight: 400;">Ring transformers: invariant and equivariant architectures</summary>
to do
</details>

## Warm-up: hearing triangular drums

The simplest possible drum is a triangle, so we start by building a dataset of (triangle, the first 30 eigenvalues) pairs.<d-footnote>The setup is a standard one for statistical learning problems: drums are drawn from a distribution $p$, and the task is to reconstruct the drum shape from its spectrum <span style="font-style: italic;">within</span> this distribution. The setup is certainly a much weaker version of Kac's question, but it better corresponds to practical situations anyway. We usually have at least some idea about objects encountered in a real setting, so we encode this knowledge in the distribution $p$.</d-footnote>

A portion of the dataset is shown below.

<d-figure>
  <iframe
    src="{{ 'assets/html/2027-04-30-deep-drums/triangles-dataset.html' | relative_url }}"
      width="100%"
      height="370"
    style="border: none; overflow: hidden; border-radius: 8px;"
    loading="lazy"
    title="dataset with triangular drums">
  </iframe>
</d-figure>

The problem is to reconstruct the coordinates of three points, given the spectrum. How do we solve it? We start with the first options that come to mind: regression and optimization.

**Regression**

Once we select a model $U_{\theta}$ that maps ${\sf spectrum}\equiv(\lambda_1, \dots, \lambda_p)$ to ${\sf drum}_N\equiv\boldsymbol{r}_1, \dots, \boldsymbol{r}_N$, the regression problem becomes optimizing a loss function:

$$
\theta^\star = \arg\min_{\theta} \mathbb{E}_{\sf drum}\left[\left\|U_{\theta} ({\sf spectrum}) - {\sf drum}\right\|\right].
$$

Once the distance between drums is properly defined (see above), standard first-order methods can be used to find good parameters. As an architecture, we used a transformer, described in the drop-down that follows.

<details class="tech-details" style="background: rgba(120, 140, 220, 0.12) !important; background-color: rgba(120, 140, 220, 0.12) !important; border: none !important; border-radius: 6px !important; padding: 0.75rem 0.75rem !important;" markdown="1">
<summary style="background: transparent !important; background-color: transparent !important; cursor: pointer; font-weight: 400;">Transformer for the regression problem</summary>
to do
</details>

**Optimization with the exact forward model**

If $F(\boldsymbol{r}_1, \dots, \boldsymbol{r}_N) = (\lambda_1, \dots, \lambda_p)$ is a classical algorithm that solves the forward problem, one can naturally try to find

$$
\begin{split}
    {\sf drum} = &\arg\min_{\boldsymbol{r}_1, \dots, \boldsymbol{r}_N}\left[\sum_{i=1}^{p}\left(\log \widetilde{\lambda}_i - \log \lambda_i \right)^2\right],\\
    &\text{subject to }F(\boldsymbol{r}_1, \dots, \boldsymbol{r}_N) = (\widetilde{\lambda}_1, \dots, \widetilde{\lambda}_p),
\end{split}
$$

given an observed spectrum $(\lambda_1, \dots, \lambda_p)$.<d-footnote>Why the $\log$-loss? It is expected that $\lambda_i \approx i^2$, so without the logarithm, the higher frequencies get a disproportionally large weight.</d-footnote> A familiar gradient-based optimization will do as long as we can estimate the Jacobian of the forward problem $F'$. Two standard approaches are the solution of the adjoint equation and automatic differentiation.<d-footnote>Truth be told, automatic differentiation is often an adjoint equation in disguise <d-cite key="lecun1988theoretical"></d-cite>.</d-footnote>

Computation of $F'$ often becomes the most unpleasant part. For drum shape optimization, the main obstacles are geometric. See the drop-down below for the full story.

<details class="tech-details" style="background: rgba(120, 140, 220, 0.12) !important; background-color: rgba(120, 140, 220, 0.12) !important; border: none !important; border-radius: 6px !important; padding: 0.75rem 0.75rem !important;" markdown="1">
<summary style="background: transparent !important; background-color: transparent !important; cursor: pointer; font-weight: 400;">How we compute the gradient; optimization trajectory example</summary>

<d-figure>
  <iframe
    src="{{ 'assets/html/2027-04-30-deep-drums/drum_optimization_animation_semilog_1.html' | relative_url }}"
      width="100%"
      height="685"
    style="border: none; overflow: hidden; border-radius: 8px;"
    loading="lazy"
    title="triangle drum optimization example">
  </iframe>
</d-figure>

Short explanation.

</details>

**Optimization with the learned forward model**

When $F'$ is hard to compute for a classical algorithm, a common approach is to replace the forward model with a neural network $G$, since in this case $G'$ is readily available from backpropagation. The inverse problem is solved in two steps:
+ Approximate the forward problem by regression $G \approx F$.
+ Solve the optimization problem $\arg\min_{\boldsymbol{r}\_1, \dots, \boldsymbol{r}\_N}\sum\_{i=1}^{p}\left(\log \widetilde{\lambda}\_i - \log \lambda\_i \right)^2$, where $G(\boldsymbol{r}\_1, \dots, \boldsymbol{r}\_N) = (\widetilde{\lambda}\_1, \dots, \widetilde{\lambda}\_p)$.

Learned models, also called surrogate models or operators, are often much cheaper to evaluate than the exact solver. The caveat is, one needs to know in advance *where* $G$ should approximate $F$. The optimization process will explore the space of inputs, and if for some portion of the space the model is unfaithful ($G \not\approx F$), the results of the optimization can't be trusted. See below for an example.

<details class="tech-details" style="background: rgba(120, 140, 220, 0.12) !important; background-color: rgba(120, 140, 220, 0.12) !important; border: none !important; border-radius: 6px !important; padding: 0.75rem 0.75rem !important;" markdown="1">
<summary style="background: transparent !important; background-color: transparent !important; cursor: pointer; font-weight: 400;">How we train the surrogate model; optimization trajectory examples</summary>

Shape optimization using a surrogate trained on $900$ samples.
<d-figure>
  <iframe
    src="{{ 'assets/html/2027-04-30-deep-drums/drum_optimization_animation_surrogate_1000.html' | relative_url }}"
      width="100%"
      height="685"
    style="border: none; overflow: hidden; border-radius: 8px;"
    loading="lazy"
    title="triangle drum optimization example">
  </iframe>
</d-figure>


Shape optimization using a surrogate trained on $5000$ samples.
<d-figure>
  <iframe
    src="{{ 'assets/html/2027-04-30-deep-drums/drum_optimization_animation_surrogate_5000.html' | relative_url }}"
      width="100%"
      height="685"
    style="border: none; overflow: hidden; border-radius: 8px;"
    loading="lazy"
    title="triangle drum optimization example">
  </iframe>
</d-figure>

</details>

Let's compare the three methods in an obligatory conference table. The metrics we care about are relative reconstruction error (in percent) and inference time.

| method | min (%) | median (%) | mean (%) | max (%) | time per sample |
| :---: | :---: | :---: | :---: | :---: | :---: |
| regression | $\boldsymbol{0.100}$ | $\boldsymbol{0.574}$ | $\boldsymbol{0.663}$ | $\boldsymbol{2.477}$ | $\boldsymbol{3 \textbf{ ms}}$ |
| optimization, exact | $0.340$ | $1.626$ | $11.426$ | $269.291$ | $12.561 \text{ s}$ |
| optim., learned, $M=900$ | $0.180$ | $3.679$ | $5.233$ | $77.987$ | $0.673 \text{ s}$ |
| optim., learned, $M=5000$ | $\underline{0.121}$ | $\underline{0.723}$ | $\underline{2.669}$ | $\underline{23.268}$ | $\underline{0.672 \text{ s}}$|

<div class="caption">
    Relative error (%) is measured as $\| \text{predicted drum} - \text{target drum}\| / \| \text{target drum} \|$.
</div>

Frustratingly enough, both regression and optimization work well! The difficulty of inverse problems is nowhere to be seen. The reason is that for triangles, the inverse problem is well-posed.

<details class="tech-details" style="background: rgba(120, 140, 220, 0.12) !important; background-color: rgba(120, 140, 220, 0.12) !important; border: none !important; border-radius: 6px !important; padding: 0.75rem 0.75rem !important;" markdown="1">
<summary style="background: transparent !important; background-color: transparent !important; cursor: pointer; font-weight: 400;">well-posed</summary>
to do
</details>

Even though this task is well-posed, deep learning is still useful here. The main gain comes from computational asymmetry: the forward solver is typically a fast, well-understood numerical method, while going backward requires complicated optimization. It can be much easier to generate data with the forward solver and fit a neural network than to run direct optimization every time. As our results show, when this works, it is dramatically faster.

## Isospectral drums of Buser, Conway, Doyle, and Semmler

Triangles failed us, so we will build a dedicated adversarial dataset. We begin with the observation that the Gordon, Webb, and Wolpert isospectral drums can be folded from a single triangle <d-cite key="gordon1996you"></d-cite>. In the starting frame below, its sides are marked in red, green, and blue. Buser, Conway, Doyle, and Semmler showed in <d-cite key="buser2010some"></d-cite> that the pair remains isospectral even if this triangle is distorted—the animation illustrates one such family of shapes.

<d-figure>
  <iframe
    src="{{ 'assets/html/2027-04-30-deep-drums/gww_animation.html' | relative_url }}"
      width="100%"
      height="445"
    style="border: none; overflow: hidden; border-radius: 8px;"
    loading="lazy"
    title="smooth parametric family of GWW drums">
  </iframe>
</d-figure>

This property suggests a recipe to construct a dataset with baked-in non-uniqueness: (i) sample an arbitrary triangle; (ii) fold it in two prescribed ways to get the GWW I and II drums; (iii) select one drum at random and add it to the training set. A few isospectral pairs used to generate the dataset are shown below.

<d-figure>
  <iframe
    src="{{ 'assets/html/2027-04-30-deep-drums/BCDS-dataset.html' | relative_url }}"
      width="100%"
      height="370"
    style="border: none; overflow: hidden; border-radius: 8px;"
    loading="lazy"
    title="dataset with BCDS drums">
  </iframe>
</d-figure>

Regression is already familiar, so why not try it first?

**Regression again**

To take non-uniqueness into account, we slightly alter the metric and report the relative error to the **closer** of the two isospectral drums, normalized by the relative distance between them:<d-footnote>To make the error well-defined, we consider only samples with $e(\text{target}_1, \text{target}_2)\geq 0.1$.</d-footnote>

$$
e_{\text{best}} = \min\limits_{i=1, 2}\left(\frac{e(\text{predicted}, \text{target}_i)}{e(\text{target}_1, \text{target}_2)}\right), \text{ where } e(A, B) = \frac{\left\|A - B\right\|}{\left\|B\right\|}.
$$

Even with this favorable metric, regression gets $\approx 27\%$ on average—not far from the $\approx 41\%$ scored by a naive predictor that always outputs the average of the two drums. Looking at the regression outputs below, we can directly see that for most of the samples it produces a blurry average between the two drums, even though only one of them was available during training.

<d-figure>
  <iframe
    src="{{ 'assets/html/2027-04-30-deep-drums/gww_three_drums_samples.html' | relative_url }}"
    width="100%"
    height="290"
    style="border: none; overflow: hidden; border-radius: 8px;"
    loading="lazy"
    title="isospectral pair and the drum predicted by regression">
  </iframe>
</d-figure>

To explain this behavior, it is useful to build a conceptual model of our dataset, shown in the figure below. The relation between drum shape and spectrum is given by a parabola lying on its side: the shape uniquely defines the spectrum, but the same spectrum corresponds to exactly two drums, unless we reach a special point where these two drums coincide. The red points are the drums alternating between GWW I and GWW II that we observe and use to train the model.

<d-figure>
  <iframe
    src="{{ 'assets/html/2027-04-30-deep-drums/conceptual_picture_reg.html' | relative_url }}"
    width="50%"
    height="315"
    style="border: none; overflow: hidden; border-radius: 8px; display: block; margin: 0 auto;"
    loading="lazy"
    title="conceptual model of the isospectral dataset">
  </iframe>
</d-figure>


Notice that the fitted curve (red line) produces a blurry prediction each time it crosses the space between the branches. At these points, the predicted shape does not correspond to either of the isospectral drums.

A natural solution then is to encourage the model to consistently prefer one drum from the pair—or to impose a prior on what kind of shape we want. This approach is known as *regularization*.

**Regularization**

Perhaps the most well-known example is Tikhonov regularization <d-cite key="tikhonov1963solution"></d-cite>, called ridge regression when applied to ordinary least squares (OLS) <d-cite key="bishop2006pattern"></d-cite>, which stabilizes an optimization problem by adding a penalty term:

$$
P_1 := \min_{x} \left\|Ax - b\right\|_2^2 ~~\rightarrow~~ P_2 := \min_{y}\left(\left\|Ay - b\right\|_2^2 + \lambda \left\|y\right\|_{2}^2\right), \quad \lambda > 0.
$$

Solutions $x$ to $P_1$ always exist but need not be unique, whereas the solution $y$ to $P_2$ is always unique. Moreover, if $x$ is unique, $y \rightarrow x$ as the regularization strength vanishes ($\lambda \rightarrow 0^+$).

More generally, regularization is any technique that replaces an ill-posed problem (e.g., one that is sensitive to noise or lacks a unique solution) with a *different*, well-posed one whose solution remains relevant.

Both the choice of regularization and the meaning of "relevant" are heavily problem-specific, so it is easiest to illustrate them with examples—ordered by how much domain knowledge we bake in:
1. *Angle regularization.* To discourage regression from predicting an averaged shape, we add a regularization term $\mathcal{R}\_{\angle}$ to the loss that compares sorted cosines of the internal angles for the predicted and target drums.<d-footnote>More specifically, we compute the cosines of the internal angles for the predicted ($\cos \phi_i$, $i=1,\dots, 9$) and target ($\cos \psi_i$, $i=1,\dots, 9$) drums from scalar products, sort them, and define $\mathcal{R}_{\angle} = \sum_{k=1}^{9} (\cos \phi_{i_k} - \cos \psi_{j_k})^2$.</d-footnote> Because GWW I and II share the same sorted cosines, $\mathcal{R}\_{\angle}(\text{target}\_1, \text{target}\_2) = 0$. The penalty vanishes if regression outputs either valid drum, but stays positive if it predicts their average.
2. *GWW prior and area regularization.* Since GWW drums are folded from a single triangle, we can predict only that triangle and fold it into one of the drums, say GWW I. In addition, both GWW drums have the same area, so we add an area penalty $\mathcal{R}_{a}(\text{predicted}, \text{target}) = \left(\text{area}(\text{predicted}) - \text{area}(\text{target})\right)^2$, which further discourages the predicted shape from shrinking toward an average.
3. *Perfect regularization (oracle).* Recall that our dataset can be modeled as a curve with two branches. If we simply discard all data from one branch, non-uniqueness disappears entirely and regression can map each spectrum to a single drum.

In all three cases, the goal is to force the model to commit to one drum from the pair rather than hedging between them. That means we have modified the original problem and are not *literally* hearing the shape of the drum half of the time. Still, we recover a drum that sounds the same, so the solution to the modified problem remains relevant and useful.

The results of these experiments are shown below, alongside vanilla regression and the average predictor for comparison.

| method | min (%) | median (%) | mean (%) | max (%) |
| :---: | :---: | :---: | :---: | :---: |
| average drum | $6.29$ | $40.83$ | $40.65$ | $87.20$ |
| regression | $1.32$ | $29.95$ | $26.99$ | $50.70$ |
| angle regularization | $0.88$ | $18.64$ | $20.98$ | $52.10$ |
| GWW prior and area regularization | $0.11$ | $3.19$ | $8.03$ | $53.60$ |
| perfect regularization (oracle) | $0.12$ | $0.38$ | $0.50$ | $4.73$ |

<div class="caption">
    Relative error (%) to the closer of the two isospectral drums across regularization strategies.
</div>

Clearly, the more domain knowledge we pour in, the better the drum is recovered. With perfect regularization, the error even matches what we achieved on triangular drums. There is a catch, though: designing good regularization requires considerable insight into the problem at hand. And we do not like that in deep learning.

What we want instead is a plug-and-play approach that works for arbitrary problems with minimal tweaking. Next, we turn to the probabilistic (or Bayesian) formulation, which is ideally suited for this purpose.

**Probabilistic approach**

In the probabilistic formulation, we replace an inverse map $F:\text{observations}\rightarrow\text{parameters}$ with a conditional distribution $p\left(\text{parameters}\|\text{observations}\right)$, appealing to the usual interpretation of probability as uncertainty <d-cite key="gelman1995bayesian"></d-cite>.<d-footnote>True randomness is not a prerequisite for the use of probability. Even completely deterministic systems can be described or analyzed probabilistically <d-cite key="diaconis1988bayesian"></d-cite>, <d-cite key="cockayne2019bayesian"></d-cite>, <d-cite key="higham2019new"></d-cite>.</d-footnote>

From a technical perspective, a probability distribution gives a convenient mechanism to handle non-uniqueness. If multiple parameter sets are consistent with the observations, we want $p\left(\text{parameters}\|\text{observations}\right)$ to cover all of them so we can sample every admissible solution. And if the parameters happen to be unique, we expect $p\left(\text{parameters}\|\text{observations}\right)$ to concentrate around $F(\text{observations})$—for example, $p\left(\text{parameters}\|\text{observations}\right)\approx \mathcal{N}(F(\text{observations}), \Sigma)$ with $\left\\|\Sigma\right\\| \ll 1$. Either way, we lose practically nothing by replacing a deterministic mapping with a probability distribution.

Since we already have a dataset of drum shapes and their spectra, we only need to estimate $p\left(\text{drum}\|\text{spectrum}\right)$ from data. Luckily for us, the currently dominant machine learning paradigm, generative modeling, does just that. We illustrate the approach with three popular methods:

1. *Conditional flow matching.*

    The normalization constraint on a probability density is a primary source of difficulty in generative modeling. One productive workaround is to start with a simple, tractable distribution (such as a Gaussian) and deform it via a sequence of invertible maps. The likelihood can then be computed using the standard change-of-variables formula, giving us a direct loss function via [maximum likelihood estimation](https://en.wikipedia.org/wiki/Maximum_likelihood_estimation). In neural ordinary differential equations (ODEs) <d-cite key="chen2018neural"></d-cite>, this idea is implemented by parameterizing the ODE velocity with a neural network, $\dot{x} = v_{\theta}(x(t), t)$, and using the resulting flow map $x(0) \rightarrow x(1)$ as a bijection.<d-footnote>Recall that by the <a href="https://en.wikipedia.org/wiki/Picard%E2%80%93Lindel%C3%B6f_theorem">Picard–Lindelöf theorem</a>, a bijection is guaranteed as long as the neural network is Lipschitz continuous in $t$ and $x$—a mild condition that holds automatically for most architectures.</d-footnote>

    Although the likelihood is available explicitly, computing it requires solving the adjoint equation, which limits scalability. Early work introduced approximation tricks like Hutchinson trace estimation <d-cite key="grathwohl2018ffjord"></d-cite>, until the flow matching objective <d-cite key="lipman2022flow"></d-cite> bypassed the adjoint problem altogether by regressing directly onto the ODE velocity. For example, optimal transport flow matching minimizes $\left\\|v_{\theta}((1 - t)x_0 + t x_1, t) - (x_1 - x_0)\right\\|_2^2$, where $t \in [0, 1]$, $x_0$ is sampled from a tractable base distribution (usually normal), and $x_1$ comes from the data distribution.

    In our case, flow matching applies directly using an equivariant network $v_{\theta}$ that takes the spectrum as an additional input (hence *conditional* flow matching).

2. *Conditional diffusion.*

    Diffusion models also gradually deform a known distribution into data, drawing inspiration from non-equilibrium thermodynamics <d-cite key="sohl2015deep"></d-cite>. The approach took off after a 2020 paper <d-cite key="ho2020denoising"></d-cite> showed that diffusion models scale well to large datasets. The core intuition comes from Langevin dynamics <d-cite key="das2024buildingdiffusionmodels"></d-cite>: one can morph an initial distribution $x_0 \sim p_0$ into a target $p_{\infty}(x) \propto \exp(-U(x))$ by following the stochastic differential equation (SDE) $dx = -\nabla U(x)\,dt + \sqrt{2\,dt}\,z$, where $z$ is a standard normal random variable. Crucially, the drift $-\nabla U(x) = \nabla \log p_{\infty}(x)$, called the *score*, does not depend on the intractable normalization constant.


    Diffusion models turn this into a finite-time process.<d-footnote>The time interval $[0, \infty)$ is not convenient, so it is mapped to $[0, 1)$. See <d-cite key="das2024buildingdiffusionmodels"></d-cite>, <d-cite key="dieleman2024schedules"></d-cite> for more details.</d-footnote> We start with a simple *forward* process that gradually corrupts data into Gaussian noise. By a 1982 result of Brian Anderson <d-cite key="anderson1982reverse"></d-cite>, this forward SDE has an exact *reverse* SDE that runs from noise back to data with the same intermediate marginals $p_t(x)$. The only unknown ingredient it needs is the time-dependent score $s(x, t) = \nabla_x \log p_t(x)$. We estimate it by parameterizing a neural network $s_{\theta}(x, t)$ and minimizing the score-matching objective $\left\\|s_{\theta}(x + \sigma(t)\epsilon, t) + \epsilon \big/ \sigma(t)\right\\|_2^2$, where $x$ is sampled from the data distribution, $\epsilon$ is standard normal, and $\sigma(t)$ is the noise scale at time $t$.

    As with flow matching, we use an equivariant neural network with the spectrum provided as an additional input.

3. *Classifier-free guidance (CFG).*

    In our dataset, every drum has a spectrum label, though in practice unlabeled data is often much more abundant. Classifier-free guidance <d-cite key="ho2022classifier"></d-cite> trains a single diffusion model to sample both unconditionally (when the label is omitted) and conditionally (when the label is present). Besides making use of unlabeled data, combining the conditional and unconditional scores at sampling time lets us control how strongly the generation adheres to the label, without needing an external classifier. See <d-cite key="dieleman2022guidance"></d-cite> for a general introduction.

    In our case, the label is the drum's spectrum, so the same model learns to sample from both $p(\text{drum}\|\text{spectrum})$ and $p(\text{drum})$.

First, let's inspect the generated drums. Below, we show several samples per spectrum produced by diffusion with classifier-free guidance (CFG).

<d-figure>
  <iframe
    src="{{ 'assets/html/2027-04-30-deep-drums/gww_diffusion_CFG_samples_shift.html' | relative_url }}"
    width="100%"
    height="290"
    style="border: none; overflow: hidden; border-radius: 8px;"
    loading="lazy"
    title="isospectral pair and the drum predicted by CFG diffusion">
  </iframe>
</d-figure>

The drums generated by CFG are a clear improvement over plain regression: they are crisp, free of blurry averages, and cover both GWW I and II.

Quantitative results for the three generative approaches and our best realistic regularization technique are summarized below. Relative errors for probabilistic methods are averaged over $20$ draws.

| method | min (%) | median (%) | mean (%) | max (%) |
| :---: | :---: | :---: | :---: | :---: |
| best regularization | $0.11$ | $3.19$ | $8.03$ | $53.60$ |
| conditional flow matching | $0.76$ | $3.10$ | $4.86$ | $71.51$ |
| conditional diffusion | $0.53$ | $1.50$ | $2.77$ | $38.22$ |
| diffusion CFG | $0.53$ | $1.58$ | $2.93$ | $31.14$ |

<div class="caption">
    Relative error (%) to the closer of the two isospectral drums for the best regularization, diffusion, and flow matching.
</div>
The errors are lower than those of the realistic regularization approaches, and probabilistic methods require far fewer hand-crafted assumptions.<d-footnote>There is a subtle point to be made here. In a realistic setting, the goal of solving an inverse problem is to generalize well to unseen data <d-cite key="recht2019imagenet"></d-cite>. That means a critical part of modeling is data collection and curation, or, equivalently, choosing a good prior. One should not expect strong performance if the prior assigns low probability to the test set. In our toy setting, we sidestep this issue by evaluating on samples drawn from the prior itself.</d-footnote> Still, if we insist on recovering one exact drum, any single sample will be the wrong twin half the time. Compared with regularization, however, we are better off: sampling repeatedly recovers both drums, so the true shape is always in the set of predictions.

By design, dataset, used in this section, has minimal ambiguity: just two drums per spectrum. That kind of inherent non-uniqueness is rare in practice, though. More often, an inverse problem lacks a unique solution simply because we do not have enough information. We turn to that case in the next section.

## Triangular drums with incomplete information

We needed an elaborate construction by Buser, Conway, Doyle, and Semmler to get drums that share a *complete* spectrum. In practice, resources are limited, so we can record only part of the spectrum. To see the effect of missing information, in this section we assume knowledge of just the first two eigenvalues.

Below, we show a portion of the dataset. Each point on the scatterplot (left) corresponds to a randomly selected pair of triangles (right); drum separation is the relative distance between the shapes, and spectrum separation is the relative distance between their truncated spectra (the first two eigenvalues). Many drums are nearly isospectral here despite having distinct shapes.

<d-figure>
  <iframe
    src="{{ 'assets/html/2027-04-30-deep-drums/triangle_pairs_interactive.html' | relative_url }}"
    width="100%"
    height="365"
    style="border: none; overflow: hidden; border-radius: 8px;"
    loading="lazy"
    title="triangular drums, first two eigenvalues">
  </iframe>
</d-figure>

A simple experiment confirms that withholding spectral information degrades deterministic models: with $30$ eigenvalues, regression recovers the drum shape almost perfectly, but with only $2$ eigenvalues its predictions become unreliable.

| method | min (%) | median (%) | mean (%) | max (%) |
| :---: | :---: | :---: | :---: | :---: |
| regression, $N_{\text{eig}} = 2$ | $0.24$ | $5.74$ | $7.07$ | $36.12$ |
| regression, $N_{\text{eig}} = 30$ | $0.06$ | $0.23$ | $0.26$ | $1.49$ |

<div class="caption">
    Relative error (%) is measured as $\| \text{predicted drum} - \text{target drum}\| / \| \text{target drum} \|$.
</div>

This failure is not as dramatic as in the adversarial GWW construction. Here, nearly isospectral drums (those sharing similar first two eigenvalues) do not appear in isolated pairs, but sit among many other triangles interpolating smoothly between them, making an averaged prediction far less catastrophic.

Because it is unclear how to regularize this problem, we focus solely on probabilistic methods.

1. *Markov chain Monte Carlo (MCMC).*

    Suppose we know a probability density $\pi(x)$ only up to a normalizing constant—an important example being $\pi(x) \propto \exp(-U(x))$. Markov chain Monte Carlo defines a memoryless (hence Markov) transition operator $T$ such that under repeated updates $x_k \underset{T}{\rightarrow} x_{k+1}$, the distribution of $x_N$ ($N \gg 1$) converges to the normalized target $\propto \pi(x)$ <d-cite key="diaconis2009markov"></d-cite>. Crucially, $T$ never needs the unknown constant. For example, the most widely known MCMC method, the Metropolis-Hastings algorithm <d-cite key="robert2016metropolishastingsalgorithm"></d-cite>, defines the chain by

    $$
        \begin{split}
            &y \sim q(y|x_{k}), \text{ sampled from the proposal distribution},\\
            &x_{k+1} = \begin{cases}y \text{ with probability }\rho(x_k, y),\\ x_k\text{ with probability }1-\rho(x_k, y),\end{cases}\\
            &\text{where } \rho(x, y) = \min \left\{\frac{\pi(y) q(x|y)}{\pi(x) q(y|x)}, 1\right\}.
        \end{split}
        $$

    The proposal $q(y\|x_{k})$ is often an isotropic normal distribution $\mathcal{N}(x_k, \sigma^2 I)$, in which case $q(x_{k}\|y) \big/ q(y\|x_{k}) = 1$.

    MCMC is useful here because we can recast the inverse problem as sampling from an unnormalized density. Given a prior $p(\text{drum})$, Bayes' rule yields

    $$
        p(\text{drum}|\text{spectrum}) = \frac{p(\text{spectrum}|\text{drum})~p(\text{drum})}{p(\text{spectrum})}.
    $$

    The map $F$ from drum shape to spectrum is deterministic, so to smooth the likelihood we set

    $$
        p(\text{spectrum}|\text{drum}) = \mathcal{N}\left(F(\text{drum}), \sigma_s^2 I\right),
    $$

    where $\sigma_s$ is a free parameter reflecting the accuracy of the spectrum measurement. With this likelihood, we can apply Metropolis-Hastings directly to $p(\text{drum}\|\text{spectrum})$, dropping the unknown normalizing factor $p(\text{spectrum})$.


2. *Metropolis-adjusted Langevin algorithm (MALA).*

    We already know that the Langevin equation $dx = \nabla \log \pi(x)\,dt + \sqrt{2\,dt}\,z$, $z \sim \mathcal{N}(0, I)$, samples from $\pi(x)$ without needing its normalizing constant. MALA discretizes this SDE into $x_{k+1} = x_{k} + \nabla \log \pi(x_k)\,\Delta t + \sqrt{2\,\Delta t}\,z$ and uses it as the proposal inside Metropolis-Hastings.

    This requires gradients of $\log p(\text{drum})$ and $\log p(\text{spectrum}\|\text{drum})$, but it is often well worth the extra machinery because convergence improves considerably.

3. *Guided diffusion.*

    So far, we have only used conditional diffusion to learn $p(\text{drum}\|\text{spectrum})$ directly from data. An alternative strategy is to learn the unconditional prior $p(\text{drum})$ first, and steer the sampling trajectory with guidance at inference time <d-cite key="daras2024survey"></d-cite>. The intuition comes from combining the score definition with Bayes' rule:<d-footnote>Strictly speaking, during reverse diffusion this decomposition must be evaluated at each intermediate noise level $t$, where the noisy likelihood $\nabla_{x_t}\log p(\text{spectrum}\|x_t)$ is intractable and must be approximated.</d-footnote>

    $$
        \begin{split}
          \nabla_{\text{drum}} \log p(\text{drum}|\text{spectrum}) &= \underset{\text{unconditional diffusion}}{\nabla_{\text{drum}} \log p(\text{drum})}\\
          &+ \underset{\text{guidance}}{\nabla_{\text{drum}} \log p(\text{spectrum}|\text{drum})}.
        \end{split}
    $$

    The appeal is modularity: the diffusion model learns only the prior, while the guidance term can be swapped to fit the problem at hand. It can use the same likelihood as MCMC or MALA, plug in an exact solver or a learned surrogate, and condition on $2$ or $30$ eigenvalues—all without retraining the diffusion model.

This time we do not know all admissible answers in advance, which makes evaluation tricky. For a start, we can check consistency: the truncated spectra of the predicted drums should match the two conditioning eigenvalues. The table below summarizes spectral consistency alongside sampling time. For MCMC, MALA, and guided diffusion, we use a learned forward surrogate; without it, sampling is far too slow. Generating $50$ samples for each of the $100$ held-out spectra takes about $23$ seconds with the surrogate versus roughly $6$ hours with the direct FEM solver.<d-footnote>What about training the surrogate itself? That takes $3$ minutes, plus $2$ minutes for data collection. Well worth the investment.</d-footnote>

| method | median (%) | mean (%) | time per draw (ms) |
| :---: | :---: | :---: | :---: |
| conditional flow matching | $0.19$ | $0.33$ | $15.5$ |
| conditional diffusion | $0.70$ | $1.83$ | $8.6$ |
| Markov chain Monte Carlo  | $1.20$ | $1.28$ | $17.4$ |
| Metropolis-adjusted Langevin algorithm | $1.20$ | $1.30$ | $29.0$ |
| diffusion with guidance | $1.88$ | $3.25$ | $35.4$ |

<div class="caption">
    Relative spectral consistency error (%) on the first two eigenvalues and average sampling time per draw.
</div>

Every method generates drums with the right spectrum at comparable accuracy. Since these are probabilistic methods, let's inspect their distributions next.

We cannot simply plot vertex coordinates because the problem has symmetries and all of our methods are equivariant. Instead, we look at distributions of triangle invariants: the semiperimeter $s = (l_1 + l_2 + l_3)/2$, the area $A = \sqrt{s(s - l_1)(s - l_2)(s - l_3)}$, and the inradius $r = A/s$, where $l_1, l_2, l_3$ are the side lengths. All three quantities are invariant under rotations, reflections, shifts, and vertex renumbering.

<d-figure>
  <iframe
    class="wide-figure"
    src="{{ 'assets/html/2027-04-30-deep-drums/triangle_invariants.html' | relative_url }}"
    height="360"
    loading="lazy"
    title="Triangle invariants">
  </iframe>
</d-figure>

The startling picture above shows that every method except MCMC and MALA disagrees with the others. To see why, recall that a triangle has three degrees of freedom, whereas the first two eigenvalues provide only two constraints—not enough to pin down a unique shape. Each spectrum therefore defines a one-parameter curve of admissible triangles in invariant space (approximated by the red curve).

Each method distorts this posterior in a different way. Our guidance strength is too large, pushing probability mass much further along the curve than the prior allows. MCMC and MALA respect the prior better, but their artificial noise parameter $\sigma_s$ gracefully leaks a little mass off the curve in the perpendicular direction. Conditional methods lack any explicit correction mechanism, so they confidently drift even further away from the curve in the perpendicular direction. In short, uncertainty across all five methods is poorly calibrated.<d-footnote>To be fair to MCMC and MALA, both are asymptotically exact for the chosen posterior. The spread off the curve comes from our modeling approximations (the artificial noise $\sigma_s$ and the learned surrogate), not from a flaw in the samplers themselves.</d-footnote>

We offer no reassuring ending to this story: just be aware of the dangers around you.

## Closing remarks

Inverse problems offer a great playground for search, learning, and generative modeling. With all that compute and flexible approximation schemes at our disposal, we are sure to see more unusual and previously intractable inverse problems solved in no time. Just remember to keep your evaluation sharp, and, as Nick Trefethen put it <d-cite key="trefethen2000spectral"></d-cite>: *Happy computing!*
