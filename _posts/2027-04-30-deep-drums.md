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

<p style="font-size: 0.88em; opacity: 0.75;" markdown="1">
Code: [GitHub repository](https://anonymous.4open.science/r/drums-FBB3/)
</p>

## Introduction

Deep generative models for scientific inverse problems are on the rise. Many exciting new benchmarks are being published left and right <d-cite key="zheng2025inversebench,yao2026posteriorbench"></d-cite>. Dr. Katherine Bouman just gave a great ICLR26 talk on [how to take a picture of a black hole](https://iclr.cc/virtual/2026/invited-talk/10020868). Meanwhile, Midjourney put out [a speculative vision of a full-body ultrasound device](https://www.midjourney.com/medical/blogpost), prompting Ben Recht to write [a grumpy reply](https://www.argmin.net/p/all-data-is-good-data). ArenaPhysics released [a foundation model, Marconi-0,](https://www.arenaphysica.com/publications/rf-studio) for the synthesis of electromagnetic devices. And the authors of a recent [guest post on Anthropic's blog](https://www.anthropic.com/research/teaching-ai-to-build-scientific-models) declared simulation-based inference the future of scientific discovery in the age of AI agents.

With all this commotion, we thought it made sense to step back and offer a brief introduction to scientific inverse problems.

As a running example, we use a famous inverse problem from spectral geometry: reconstructing the shape of a domain from the spectrum of the Laplacian, or, as Lipman Bers put it, *hearing the shape of a drum*.

The problem is aesthetically appealing, features a rich geometric structure with challenging symmetries, and, most importantly, provably has no solution. Sure, that won't stop us---data scientists, deep learners, and AI researchers---from actually solving it anyway with deep generative models.

## Can one hear the shape of a drum?

In 1966, Mark Kac published a paper with that exact title <d-cite key="6d1fe8e1-9a0d-30f4-aeb4-baa6cceccb15"></d-cite>. Consider a membrane $\Gamma$ that is clamped at the boundary $\partial \Gamma$, which we call a drum. If we hit the drum, the vertical displacement $F(x, y, t)$ of its surface follows the standard wave equation

$$
\frac{\partial^2 F(x, y, t)}{\partial t^2} = c^2 \left(\frac{\partial^2 F(x, y, t)}{\partial x^2}+\frac{\partial^2 F(x, y, t)}{\partial y^2}\right), \left.F(x, y, t)\right|_{(x, y) \in \partial\Gamma} = 0,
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

Long story short: we use a [standard FEM discretization](https://en.wikipedia.org/wiki/Finite_element_method) with first-order (linear) elements and [Shewchuk's Triangle](https://www.cs.cmu.edu/~quake/triangle.html) code to generate a mesh. More details below.

By assumption, the boundary $\partial \Gamma$ of a drum $\Gamma$ is a polygon. Using any standard method, we can build an unstructured mesh that breaks the domain into triangles. Given a mesh with $N$ nodes, we build the approximation space from $N$ piecewise linear basis functions $\phi_i$, each equal to $1$ at a single node $(x_i, y_i)$ and $0$ at all others. A familiar 1D example is the [hat function](https://en.wikipedia.org/wiki/Triangular_function).

The solution to the eigenproblem $-\Delta u(x, y) = \lambda u(x, y)$ is then approximated as a linear combination $u(x, y) = \sum_{i=1}^{N} u_i \phi_i(x, y)$, where the coefficients satisfy $u_i = u(x_i, y_i)$. To determine the unknown coefficients $u_i$, we impose two conditions:
1. For nodes on the boundary, $u_i = 0$.
2. For interior nodes, the Galerkin condition (after integrating by parts): $\sum_{i}\left(\nabla \phi_j, \nabla \phi_i\right) u_i = \lambda \sum_{i}\left(\phi_j, \phi_i\right) u_i$, where $\left(a, b\right) = \int_{\Gamma} a \cdot b\,dx\,dy$.

Eliminating the zero boundary nodes and assembling the stiffness matrix $A_{ji} = \left(\nabla \phi_j, \nabla \phi_i\right)$ and mass matrix $M_{ji} = \left(\phi_j, \phi_i\right)$ over the interior nodes yields a generalized eigenvalue problem $A u = \lambda M u$, which is solved by standard methods <d-cite key="golub2013matrix"></d-cite>.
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
<summary style="background: transparent !important; background-color: transparent !important; cursor: pointer; font-weight: 400;">Symmetry groups, invariant and equivariant maps, and the distance between drums</summary>

We will not give a formal [definition of a group](https://en.wikipedia.org/wiki/Group_(mathematics)). For our purposes, it suffices to think of a symmetry group as a set of transformations that naturally accompanies our data. We need two types of relationships between data and transformations, which are easiest to illustrate with examples. See <d-cite key="bronstein2021geometric"></d-cite> for a more general and abstract introduction.

Suppose we want to predict whether a molecule is toxic. Toxicity is a scalar function of atom positions and types, $t(\mathbf r_1, \dots, \mathbf r_N; \mathbf c_1, \dots, \mathbf c_N)$. We do not expect toxicity to change if we shift or rotate the molecule: $t(\mathbf r_1 + \mathbf a, \dots, \mathbf r_N + \mathbf a; \mathbf c_1, \dots, \mathbf c_N) = t(\mathbf r_1, \dots, \mathbf r_N; \mathbf c_1, \dots, \mathbf c_N)$ and $t(\mathbf O \mathbf r_1, \dots, \mathbf O \mathbf r_N; \mathbf c_1, \dots, \mathbf c_N) = t(\mathbf r_1, \dots, \mathbf r_N; \mathbf c_1, \dots, \mathbf c_N)$, where $\mathbf O$ is a rotation matrix. Such maps are called *invariant*.

Now suppose we train a robot to move a pawn on a chessboard at the start of a game. If we represent the pawn's move by a vector $\mathbf v$, rotating the board by a rotation matrix $\mathbf O$ rotates the predicted move from $\mathbf v$ to $\mathbf O \mathbf v$. Such maps are called *equivariant*.

A particularly important example of an invariant quantity is the distance between two drums. Recall that a drum's vertices can be relabeled (by cyclic shifts or index reversal), and its coordinates can be rotated, reflected, and shifted (global rigid transformations). For two drums $\mathbf r := (\mathbf r_1, \dots, \mathbf r_{N})$ and $\mathbf R := (\mathbf R_1, \dots, \mathbf R_{N})$, we define an invariant squared distance by

$$
d(\mathbf r, \mathbf R) = \min_{k} \min_{\mathbf O}\sum_{i}\left\|\mathbf O \left(\mathbf r_{k_i} - \frac{1}{N}\sum_{j} \mathbf r_{j}\right) - \left(\mathbf R_{i} - \frac{1}{N}\sum_{j} \mathbf R_{j}\right)\right\|_2^2,
$$

where $\mathbf O$ is an orthogonal matrix (rotation or reflection) and $k$ is an admissible vertex relabeling (a cyclic shift or index reversal). Both minima are taken over all elements of their respective symmetry groups.

It is straightforward to check that $d$ is indeed invariant. First, $d(\mathbf r + \mathbf a, \mathbf R + \mathbf b) = d(\mathbf r, \mathbf R)$ because subtracting the mean removes any translation. Similarly, relabeling the vertices of either drum can always be absorbed into the minimization over $k$. Finally, for any orthogonal transformations $\mathbf O_1$ and $\mathbf O_2$, the orthogonal invariance of the $L_2$ norm gives

$$
d(\mathbf O_1\mathbf r, \mathbf O_2\mathbf R) = \min_{k} \min_{\mathbf O}\sum_{i}\left\|\mathbf O_2^T \mathbf O \mathbf O_1\left(\mathbf r_{k_i} - \frac{1}{N}\sum_{j} \mathbf r_{j}\right) - \left(\mathbf R_{i} - \frac{1}{N}\sum_{j} \mathbf R_{j}\right)\right\|_2^2,
$$

and because orthogonal matrices form a group, substituting $\mathbf O \mapsto \mathbf O_2 \mathbf O \mathbf O_1^T$ eliminates both $\mathbf O_1$ and $\mathbf O_2$ without changing the minimum.
</details>

<details class="tech-details" style="background: rgba(120, 140, 220, 0.12) !important; background-color: rgba(120, 140, 220, 0.12) !important; border: none !important; border-radius: 6px !important; padding: 0.75rem 0.75rem !important;" markdown="1">
<summary style="background: transparent !important; background-color: transparent !important; cursor: pointer; font-weight: 400;">Ring transformers: invariant and equivariant architectures</summary>

Our tasks require both invariant and equivariant maps. Predicting a spectrum from a drum should be *invariant*, since the spectrum does not depend on the drum's position, orientation, or vertex ordering. Denoising a corrupted drum into a clean one should be *equivariant*: transforming the input drum must transform the output identically. The Ring Transformer produces both as two separate outputs.

Let $X = (\mathbf x_1, \dots, \mathbf x_N)$ represent a drum with $N$ vertices, and let $\mathbf c$ be an optional conditioning vector (such as the spectrum). The network outputs an invariant vector $z$ and an equivariant displacement vector $\boldsymbol\delta_i$ for each vertex. Under the drum's symmetries, $z$ stays fixed, while the displacements $\boldsymbol\delta_i$ rotate and reflect with the polygon, follow their vertices under relabeling, and remain unchanged under translations (so translations can be added back at the end if needed).

**1. Removing rigid motions.** We start by centering the vertices and forming their Gram matrix $G$:

$$
\overline{\mathbf x}=\frac1N\sum_{j=1}^N\mathbf x_j,
\qquad
\mathbf y_i=\mathbf x_i-\overline{\mathbf x},
\qquad
G_{ij}=\mathbf y_i^T\mathbf y_j.
$$

Centering removes translations, while any orthogonal transformation $\mathbf Q$ (rotation or reflection) acts directly on the centered vertices as $\mathbf y_i \mapsto \mathbf Q\mathbf y_i$. Because the dot product is invariant under $\mathbf Q$,

$$
G'_{ij}=(\mathbf Q\mathbf y_i)^T(\mathbf Q\mathbf y_j)
=\mathbf y_i^T\mathbf Q^T\mathbf Q\mathbf y_j
=G_{ij},
$$

every entry of $G$ is invariant under the full Euclidean group. However, the rows and columns of $G$ are still indexed by vertex labels, so they permute when we relabel the polygon.

**2. Cyclic vertex tokens.** To handle cyclic relabeling, we construct one feature token per vertex by reading row $i$ of $G$ along the boundary, starting at $G\_{ii}$ and wrapping around modulo $N$:

$$
\mathbf r_i=(G_{ii},G_{i,i+1},\ldots,G_{i,i+N-1}).
$$

For a triangle ($N=3$), the three tokens are $(G\_{11},G\_{12},G\_{13})$, $(G\_{22},G\_{23},G\_{21})$, and $(G\_{33},G\_{31},G\_{32})$. The first entry always corresponds to the vertex itself, the second to its next neighbor, and so on. Shifting the starting vertex by $s$ positions gives $G'\_{i,i+k} = G\_{i+s,i+s+k}$, so $\mathbf r'\_i = \mathbf r\_{i+s}$: the token sequence shifts circularly while each token's internal entries stay intact. We pass the $N$ vertex tokens through a shared learned projection and map the conditioning input $\mathbf c$ through a separate projection to form one context token.

**3. Circulant attention.** Standard self-attention is equivariant to *all* permutations, which is too broad. To restrict the symmetry to cyclic shifts, each attention head adds a learned relative-position bias $B\_{ij}$ to its attention logits:

$$
A_{ij}=\frac{\mathbf q_i^T\mathbf k_j}{\sqrt d}+B_{ij},
$$

where $\mathbf q_i$ and $\mathbf k_j$ are the $d$-dimensional query and key projections, followed by a softmax over keys. Between two vertex tokens, we set $B\_{ij} = b\_{(j-i)\bmod N}$: offset $0$ is the vertex itself, $1$ is the next vertex along the boundary, and $N-1$ is the previous vertex. The vertex block of $B$ is therefore circulant. For $N=3$, the full bias matrix (with the context token in the first row and column) is

$$
B=
\begin{pmatrix}
\gamma&\alpha&\alpha&\alpha\\
\beta&b_0&b_1&b_2\\
\beta&b_2&b_0&b_1\\
\beta&b_1&b_2&b_0
\end{pmatrix},
$$

where $\gamma$ biases the context token attending to itself, $\alpha$ biases it attending to any vertex, and $\beta$ biases any vertex attending to it. All bias parameters are learned independently per head and layer. Under a cyclic shift, $(j - i) \bmod N$ is unchanged and the context biases are shared across all vertices, so the attention outputs—and thus the final vertex tokens—shift cyclically with the input, while the final context token remains invariant.

**4. Invariant and equivariant readouts.** A learned linear layer maps the final context token to the invariant output $z$. Since the context token depends on the geometry only through $G$ and cyclic-invariant aggregation, $z$ is invariant to translations, rotations, reflections, and cyclic shifts.

A second, shared linear layer maps each final vertex token $i$ to $N$ scalar weights $(a\_{i,0}, \dots, a\_{i,N-1})$. From them we form the equivariant displacement at vertex $i$ as a weighted sum of the centered vertices, wrapping indices around the boundary:

$$
\boldsymbol\delta_i=\sum_{k=0}^{N-1}a_{i,k}\,\mathbf y_{i+k}.
$$

For a triangle, this expands to

$$
\begin{aligned}
\boldsymbol\delta_1 &= a_{1,0}\mathbf y_1+a_{1,1}\mathbf y_2+a_{1,2}\mathbf y_3,\\
\boldsymbol\delta_2 &= a_{2,0}\mathbf y_2+a_{2,1}\mathbf y_3+a_{2,2}\mathbf y_1,\\
\boldsymbol\delta_3 &= a_{3,0}\mathbf y_3+a_{3,1}\mathbf y_1+a_{3,2}\mathbf y_2.
\end{aligned}
$$

Reordering the vertices to $(\mathbf x_2,\mathbf x_3,\mathbf x_1)$ shifts the second vertex token into the first slot; its weights still multiply $(\mathbf y_2,\mathbf y_3,\mathbf y_1)$ in the same order, so $\boldsymbol\delta'_1 = \boldsymbol\delta_2$ and the full output cyclically shifts to $(\boldsymbol\delta_2,\boldsymbol\delta_3,\boldsymbol\delta_1)$. Meanwhile, an orthogonal transformation $\mathbf Q$ leaves the scalar weights $a\_{i,k}$ unchanged and maps $\mathbf y_j \mapsto \mathbf Q\mathbf y_j$, yielding $\mathbf Q\boldsymbol\delta_i$. Translations leave $\mathbf y_j$ unchanged, leaving $\boldsymbol\delta_i$ translation-invariant.

**5. Index reversal and translations.** The only remaining symmetry is reversing the vertex ordering, $(\mathbf y_1, \dots, \mathbf y_N) \mapsto (\mathbf y_N, \dots, \mathbf y_1)$. We enforce this by running two forward passes—one on the original sequence and one on the reversed sequence—giving outputs $(z, \boldsymbol\delta_1, \dots, \boldsymbol\delta_N)$ and $(\widetilde{z}, \widetilde{\boldsymbol\delta}_1, \dots, \widetilde{\boldsymbol\delta}_N)$. Symmetrizing via

$$
z_{\text{sym}} = \frac{z + \widetilde{z}}{2},
\qquad
\boldsymbol\delta_{i,\text{sym}} = \frac{\boldsymbol\delta_i + \widetilde{\boldsymbol\delta}_{N+1-i}}{2}
$$

makes $z_{\text{sym}}$ fully invariant and $\boldsymbol\delta_{\text{sym}}$ fully equivariant to index reversal as well. Finally, whenever translation equivariance is needed, we simply add the mean vertex position $\overline{\mathbf x}$ back to the outputs.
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

For the regression problem, we need to predict the vertex coordinates from the spectrum. We do not need to respect any symmetries within the architecture itself.

So, for a drum with $N$ vertices, we concatenate $N$ learnable tokens with the spectrum projected to the same embedding dimension and apply vanilla multi-head attention to the resulting sequence. At the final layer, the $N$ learnable tokens are mapped to the vertex coordinates $\mathbf y = (\mathbf y_1, \dots, \mathbf y_N)$.

The only place where we must be careful is the regression objective. Since the target drum $\mathbf t$ has an arbitrary position, orientation, and vertex ordering, we use the invariant squared distance $d(\mathbf y, \mathbf t)$ as the loss function.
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

We use standard FEM for the discretization and compute our mesh with an external library. This setup is already unfriendly to automatic differentiation. What's more, if we remesh after each change of the drum shape, the changing mesh topology introduces discontinuities in the eigenvalues. To avoid both problems, we select a fixed reference triangle $\boldsymbol{r}_1, \boldsymbol{r}_2, \boldsymbol{r}_3$, compute and store a mesh for it once, and reuse it throughout the optimization process. To reuse the mesh, we optimize not the triangle vertices directly, but the parameters of a linear transformation applied to the reference triangle. For stability reasons, we use the following parameterization:

$$
T(p_1, p_2, p_3) = \begin{pmatrix}\exp(p_1) & p_2 \\ 0 & \exp(p_3)\end{pmatrix}.
$$

After this shift in perspective, we only need to differentiate through the FEM assembly and the eigenvalue solve, both of which can be implemented in pure JAX.

As an illustration, we provide an example of the optimization trajectory and several related quantities.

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

In the upper-left panel, we show the target triangle and the current approximation. In the upper-right panel, we show the optimization objective: a rescaled difference between the logarithms of the eigenvalues. The spectra are shown below the triangles, and to the right of the spectra we plot the invariant distance.

The optimization trajectory is nothing out of the ordinary: the shape and spectrum converge toward the target, and the loss plateaus once numerical accuracy is reached.

</details>

**Optimization with the learned forward model**

When $F'$ is hard to compute for a classical algorithm, a common approach is to replace the forward model with a neural network $G$, since in this case $G'$ is readily available from backpropagation. The inverse problem is solved in two steps:
+ Approximate the forward problem by regression $G \approx F$.
+ Solve the optimization problem $\arg\min_{\boldsymbol{r}\_1, \dots, \boldsymbol{r}\_N}\sum\_{i=1}^{p}\left(\log \widetilde{\lambda}\_i - \log \lambda\_i \right)^2$, where $G(\boldsymbol{r}\_1, \dots, \boldsymbol{r}\_N) = (\widetilde{\lambda}\_1, \dots, \widetilde{\lambda}\_p)$.

Learned models, also called surrogate models or operators, are often much cheaper to evaluate than the exact solver. The caveat is, one needs to know in advance *where* $G$ should approximate $F$. The optimization process will explore the space of inputs, and if for some portion of the space the model is unfaithful ($G \not\approx F$), the results of the optimization can't be trusted. See below for an example.

<details class="tech-details" style="background: rgba(120, 140, 220, 0.12) !important; background-color: rgba(120, 140, 220, 0.12) !important; border: none !important; border-radius: 6px !important; padding: 0.75rem 0.75rem !important;" markdown="1">
<summary style="background: transparent !important; background-color: transparent !important; cursor: pointer; font-weight: 400;">Optimization trajectories with a surrogate model</summary>

Here, we present an emblematic example of the optimization troubles that arise when a surrogate is used.

In the first figure below, we see the optimization process with a surrogate trained on $900$ samples.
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

We see that the loss decreases throughout, while the actual distance between the drums first decreases and then starts to increase. The reason is that we enter a region of parameter space where our surrogate is inaccurate, so the loss landscape no longer matches the actual invariant distance between the drums.

If the same sample is optimized with a different surrogate trained on $5000$ samples, the problem disappears entirely.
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
<summary style="background: transparent !important; background-color: transparent !important; cursor: pointer; font-weight: 400;">Reconstructing a triangle from its spectrum</summary>

If we know a drum is a triangle, its complete Dirichlet spectrum determines it up to congruence—that is, up to rotation, reflection, and shift <d-cite key="grieser2013hearing"></d-cite>. The proof works by extracting three geometric invariants from the spectrum and naturally suggests an algorithm to try when only finitely many eigenvalues are available.

**The heat-trace expansion.**

The Laplace eigenproblem is relevant to both the wave and heat equations. If we expand the solution to the heat equation in the eigenbasis, the modes decouple and each evolves as $\exp(-t\lambda_k)$. The trace of this evolution operator, known as the heat trace $Z(t)$, is, evidently, the sum over all modes, $Z(t)=\sum_{k\geq 1}e^{-t\lambda_k}$. It has a useful short-time expansion <d-cite key="vandenberg1988heat"></d-cite>

$$
Z(t)=\frac{A}{4\pi t}
-\frac{P}{8\sqrt{\pi t}}
+\frac{\pi\sum_i\theta_i^{-1}-1}{24}
+O(e^{-\kappa/t})
\qquad (t \to 0^+),
$$

where $A$ is the area, $P$ is the perimeter, and $\theta_1, \theta_2, \theta_3$ are the interior angles.

With the full spectrum in hand, we can compute the heat trace and read off the coefficients sequentially: $\lim_{t\to 0^+} t Z(t)$ gives $A$, subtracting the area term and taking $\lim_{t\to 0^+} \sqrt{t}\,(\dots)$ gives $P$, and subtracting both gives the corner term, from which we recover $G = \sum_i \theta_i^{-1}$.

**Feasible triangles and strict inversion.**

Numerically, we only have a truncated trace $Z_K(t) = \sum\_{k=1}^K \exp(-t\lambda_k)$, so we evaluate it at a set of times and fit the three coefficients by linear least squares to estimate $A$, $P$, and $G$.

To recover the triangle from $(A, P, G)$, it helps to separate shape from size. A triangle has three degrees of freedom: one for overall scale and two for its angles (since $\theta_1 + \theta_2 + \theta_3 = \pi$). The corner invariant $G$ depends only on the angles, giving us one shape constraint. To get a second one, we combine $A$ and $P$ into the dimensionless ratio $F = P^2/(4A)$, which cancels out the scale and likewise depends only on the angles.

Not every pair $(G, F)$ corresponds to a valid triangle. By convexity, $G \ge 9/\pi$, with equality only for an equilateral triangle. For any fixed $G > 9/\pi$, the ordered angle triplets form a one-dimensional arc whose endpoints are isosceles triangles (one with the two smaller angles equal, the other with the two larger angles equal). Because $F$ varies strictly monotonically along this arc, those two endpoints bracket the compatible values of $F$ for a given $G$. Whenever the fitted $(G, F)$ falls inside this feasible region, a 1D root search along the arc uniquely recovers the angles, and $P$ fixes the overall scale—a procedure we call *strict inversion*.

<d-figure>
  <iframe
    src="{{ 'assets/html/2027-04-30-deep-drums/heat-trace-feasible-region.html' | relative_url }}"
    width="100%"
    height="390"
    style="border: none; overflow: hidden; border-radius: 8px;"
    loading="lazy"
    title="Feasible triangle coefficients and the isosceles boundaries">
  </iframe>
</d-figure>

**Constrained fitting.**

Let $c = \bigl(\tfrac{A}{4\pi}, -\tfrac{P}{8\sqrt{\pi}}, \tfrac{\pi G - 1}{24}\bigr)^T$ be the vector of the three heat-trace coefficients, $z$ be the vector of truncated trace values $Z_K(t_j)$ at the sampled times $t_j$, and $X$ be the design matrix with rows $(1/t_j, 1/\sqrt{t_j}, 1)$. The unconstrained least-squares fit is $\hat c = \arg\min_c \\|Xc - z\\|_2^2$.

When $\hat c$ falls outside the feasible set of valid triangles, we can fall back to minimizing the same trace error over feasible $c$ only. Because the least-squares residual $X\hat c - z$ is orthogonal to the column space of $X$, the squared loss splits cleanly into

$$
L(c)=\left\|Xc-z\right\|_2^2=L(\hat c)+\left\|X(c-\hat c)\right\|_2^2.
$$

Minimizing $L(c)$ over valid triangles is therefore just finding the feasible $c$ closest to $\hat c$ in the norm $\\|X(\cdot)\\|_2$. If $\hat c$ lies outside the feasible set, no interior point can be optimal: stepping slightly from an interior point toward $\hat c$ stays feasible and strictly reduces $\\|X(c - \hat c)\\|_2^2$. Any nondegenerate minimizer must therefore lie on the boundary of the feasible set. Since scalene triangles are interior points (small changes to their angles and scale move $c$ locally in all three directions), the boundary consists entirely of isosceles triangles (including equilateral ones). That is why the constrained fallback returns an isosceles triangle whenever the unconstrained fit is incompatible, even when the true drum is scalene.

**Truncation error and Weyl tail corrections.**

In practice, we only have access to the truncated series. To estimate the missing terms, we can resort to Weyl's law <d-cite key="ivrii2016weyls"></d-cite>, which states that the eigenvalues grow roughly as $4\pi k / A$, corresponding to an asymptotic density of $A/(4\pi)$ per unit eigenvalue. Integrating $e^{-ts}$ past the last observed eigenvalue $\lambda_K$ estimates the missing tail:

$$
T_K(t)=\sum_{k>K}e^{-t\lambda_k}
\approx \frac{A}{4\pi}\int_{\lambda_K}^\infty e^{-ts}\,ds
=\frac{A}{4\pi t}e^{-t\lambda_K}.
$$

Even when this tail is tiny compared to the full trace, it can still corrupt the constant corner term, which has to be separated from the much larger $O(t^{-1})$ and $O(t^{-1/2})$ terms. Using the two-term Weyl counting function $N(s) \approx As/(4\pi) - P\sqrt{s}/(4\pi)$ refines the tail estimate; subtracting this estimate from the three-term expansion keeps the model linear in $A$ and $P$ for a fixed $\lambda_K$, so the fit remains a linear least-squares problem.

**Choosing the time window.**

The final choice we face is the time $t$ in the heat trace. Ideally, $t$ should be as small as possible, but in practice picking a fitting window $[t\_{\text{min}},\,t\_{\text{max}}]$ involves a trade-off: shorter times make the three-term asymptotic expansion more accurate but amplify the truncated tail. Setting $x = t\_{\text{min}}\lambda_K$ and using $A\lambda_K/(4\pi) \approx K$, we find that the leading tail scales as $K e^{-x}/x$. This gives a quick way to choose $t\_{\text{min}}$ to control truncation error, while keeping $t\_{\text{max}}$ small enough for the short-time expansion to hold.

To test this, we computed $60{,}000$ eigenvalues for each of the $100$ held-out triangles and fitted the trace on $100$ logarithmically spaced times. The table below reports how many of the $100$ fits landed in the feasible region and how many strict reconstructions achieved a relative vertex error of at most $2\%$ after alignment.

| fit | time window | compatible fits | strict reconstructions within $2\%$ |
| :---: | :---: | :---: | :---: |
| three-term fit | $[10^{-4},\,2\cdot 10^{-4}]$ | $51$ | $36$ |
| with two-term Weyl correction | $[10^{-4},\,2\cdot 10^{-4}]$ | $70$ | $48$ |
| three-term fit, shifted window | $[0.005,\,0.01]$ | $97$ | $97$ |

The shifted window in the last row was selected via an exploratory sweep over the same $100$ triangles to maximize the pass rate. The figure below shows how sensitive a single triangle can be to this choice: in the original window ($t\_{\text{min}}\lambda_K \approx 11.13$), the fitted corner coefficient is infeasible and the isosceles fallback incurs a $24.86\%$ error. Shifting the window to $[2.5\cdot 10^{-4},\,5\cdot 10^{-4}]$ raises $t\_{\text{min}}\lambda_K$ to $27.83$ and lets strict inversion recover the scalene triangle with a $0.0068\%$ error—using the exact same eigenvalues.

<d-figure>
  <iframe
    src="{{ 'assets/html/2027-04-30-deep-drums/heat-trace-time-window.html' | relative_url }}"
    width="100%"
    height="390"
    style="border: none; overflow: hidden; border-radius: 8px;"
    loading="lazy"
    title="Reconstructing the same triangle at different time windows">
  </iframe>
</d-figure>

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

In the probabilistic formulation, we replace an inverse map $G:\text{observations}\rightarrow\text{parameters}$ with a conditional distribution $p\left(\text{parameters}\|\text{observations}\right)$, appealing to the usual interpretation of probability as uncertainty <d-cite key="gelman1995bayesian"></d-cite>.<d-footnote>True randomness is not a prerequisite for the use of probability. Even completely deterministic systems can be described or analyzed probabilistically <d-cite key="diaconis1988bayesian"></d-cite>, <d-cite key="cockayne2019bayesian"></d-cite>, <d-cite key="higham2019new"></d-cite>.</d-footnote>

From a technical perspective, a probability distribution gives a convenient mechanism to handle non-uniqueness. If multiple parameter sets are consistent with the observations, we want $p\left(\text{parameters}\|\text{observations}\right)$ to cover all of them so we can sample every admissible solution. And if the parameters happen to be unique, we expect $p\left(\text{parameters}\|\text{observations}\right)$ to concentrate around $G(\text{observations})$—for example, $p\left(\text{parameters}\|\text{observations}\right)\approx \mathcal{N}(G(\text{observations}), \Sigma)$ with $\left\\|\Sigma\right\\| \ll 1$. Either way, we lose practically nothing by replacing a deterministic mapping with a probability distribution.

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
    height="380"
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
