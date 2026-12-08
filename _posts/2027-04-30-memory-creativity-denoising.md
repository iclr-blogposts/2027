---
layout: distill
title: Memory, Creativity and Denoising
description: This blog links Hopfield Networks and diffusion models as iterative denoising along an energy landscape. We establish mathematical equivalence and study their retrieval and training dynamics as a way to draw parallels in behavior. At the end, we bring the insights together to examine memory recall and imagination in the human brain.
date: 2027-04-30
future: true
htmlwidgets: true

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
bibliography: 2027-04-30-memory-and-creativity.bib

# Add a table of contents to your post.
#   - make sure that TOC names match the actual section names
#     for hyperlinks within the post to work correctly.
#   - please use this format rather than manually creating a markdown table of contents.
toc:
  - name: Introduction
  - name: Denoising
    subsections:
      - name: Denoising in Associative Memories
      - name: Denoising in Generative Models
  - name: Two Sides of the Same Coin
    subsections:
      - name: Mathematical Equivalence
      - name: Retrieval Dynamics
      - name: Training Dynamics
  - name: Neuroscience, Memories and Creativity

_styles: >
  .wrap-section::after {
    content: "";
    display: table;
    clear: both;
  }
  .wrap-section mjx-container[display="true"] {
    overflow-x: auto;
  }
  .wrap-fig-right {
    float: right;
    width: 45%;
    max-width: 320px;
    margin: 0.2rem 0 0.9rem 1.4rem;
  }
  @media (min-width: 1180px) {
    .wrap-fig-right {
      width: 340px;
      max-width: 340px;
      margin-right: -72px;
    }
  }
  @media (max-width: 768px) {
    .wrap-fig-right {
      float: none;
      width: 100%;
      max-width: 100%;
      margin: 1rem 0;
    }
  }
  .wrap-fig-right figure {
    margin: 0 0 0.4rem 0 !important;
  }
  .wrap-fig-right .caption,
  .compact-caption {
    font-size: 0.82rem;
    line-height: 1.45;
    text-align: left;
    margin-top: 0.35rem;
    margin-bottom: 1.1rem;
  }
  d-article > aside {
    color: var(--global-text-color) !important;
    opacity: 0.78;
    font-size: 0.82rem;
    line-height: 1.45;
    margin: 0.25rem 0 0.85rem 0;
  }
  @media (min-width: 768px) {
    d-article > aside {
      height: 0;
      overflow: visible;
      margin: 0;
    }
  }
  .wrap-section aside {
    color: var(--global-text-color) !important;
    opacity: 0.8;
    font-size: 0.84rem;
    line-height: 1.45;
    border-left: 2px solid var(--global-divider-color);
    padding-left: 0.75rem;
    margin: 0.45rem 0 0.85rem 0;
  }
  a.note-ref {
    font-size: 0.72em;
    font-weight: 600;
    vertical-align: super;
    line-height: 0;
    margin-left: 2px;
    border-bottom: none !important;
  }
  aside[id^="note-"] {
    scroll-margin-top: 72px;
  }
  aside .note-tag {
    font-weight: 700;
    color: var(--global-theme-color);
    margin-right: 0.3rem;
  }
---

## Introduction

Remembering and imagining feel like two completely different things: on one side you have to recall an event with accuracy, while on the other end you need novelty in your thoughts. Machine Learning has two families of models: Hopfield Networks <d-cite key="hopfield1982neural"></d-cite>, built to retrieve exact memories stored in them, and diffusion models <d-cite key="song2021scorebased"></d-cite>, designed to synthesize novel data from noise.

<aside id="note-1" markdown="1">
  <span class="note-tag">N1.</span><strong>Spurious attractors</strong> are stable local energy minima formed by overlapping stored memories rather than any example in the training set.
</aside>

Both of these involve denoising a corrupted input state into exact memory recall or completely new data. The difference comes down to temperature, noise schedule, how densely the data is packed, and the geometry of the data. The spurious attractors<a href="#note-1" class="note-ref">N1</a> considered failures in associative memory are what enable generalization in diffusion models.

We start by understanding how denoising connects to the two paradigms, then move to their mathematical equivalence and a study of their retrieval and training dynamics, where we see how both families have more in common than is visible at first glance. Finally, we will connect these ideas to memory and creativity in humans, which turn out to be the same process operating in different regimes.

The goal is to provide an intuition for both families of models under the light of the same mechanism through visualizations, both static and interactive, throughout the blog. So I encourage you to read it while keeping your imagination free.

## Denoising

Denoising is simply the removal of noise from data. In this section, we are going to see denoising as a mechanism for memory retrieval and generative modelling through the lens of Hopfield Networks and Diffusion Models, respectively.

### Denoising in Associative Memories

If you have heard a song before and I play a segment of it to you, you will identify the song, though it might take you a while and multiple iterations of replaying that segment in your brain. You might slowly try to clear up the lyrics from memory and fit in the tune. This is called content-addressable memory retrieval. You denoise a hazy memory by matching its contents with those of stored ones in your brain.

The mathematical model for this was proposed by J. Hopfield in 1982 <d-cite key="hopfield1982neural"></d-cite> for binary memory storage. Such a model is called a Hopfield Network. It is an energy-based model where the energy is minimized using an iterative update mechanism. This model is inspired by auto-associative memory circuits in the CA3 region of the hippocampus.

$$
\mathcal{H}(s) = \frac{-1}{2}s^TWs + s^Tb  \qquad s_{t + 1} = \operatorname{sgn}(Ws_{t} - b)
$$

$$
w_{ij} = \sum_{\mu}{\xi_{\mu, i}\xi_{\mu, j}} \quad (i \neq j), \qquad w_{ii} = 0
$$

$\xi_{\mu}$ is a stored memory in the network, $s$ is the state of the network, $s_t$ is the state at time $t$ and $b$ is the bias, with $\xi_{\mu}, s \in \lbrace -1, 1 \rbrace^{d}$.

<div class="l-body-outset">
  {% include figure.liquid path="assets/img/2027-04-30-memory-and-creativity/hopfield_binary_denoising.gif" class="img-fluid rounded z-depth-1" avoid_scaling=true zoomable=true %}
  <div class="caption compact-caption">
    <strong>Binary memory retrieval.</strong>
    Starting with a partly corrupted $10 \times 10$ pattern, the network updates each cell using the rule shown above. The pattern eventually matches the stored memory $\xi_1$ in this example. (AIprose)
  </div>
</div>

<aside id="note-2" markdown="1">
  <span class="note-tag">N2.</span><strong>Interaction functions</strong> amplify the similarity between the state and stored memories. Steeper choices (functions with positive higher-order derivatives) carve sharper energy wells and suppress cross-talk.
</aside>

The above equations are the energy and update equations for a classical Hopfield Network. This iterative process denoises the state until it matches any one of the stored memories (it is not necessary that the state will match a stored memory at the end, though in an ideal scenario this should be the case). The problem with this model is that it stores $\mathcal{O}(d)$ memories, where $d$ is the dimension of the state vector and memories. This linear capacity is inefficient. The key to extending the capacity is to use different interaction functions<a href="#note-2" class="note-ref">N2</a> that change the shape of the energy landscape and also increase the strength of the signal compared to cross-talk. When we use steeper interaction functions, the pits of stable states are deeper.

This idea leads us to the exponential Hamiltonian described below <d-cite key="krotov2016dense,demircigil2017model,ramsauer2021hopfield"></d-cite>.

$$
\mathcal{H}(s,\beta) = -\frac{1}{\beta}\log\left(\sum_{\mu}\exp(\beta\xi_{\mu}^Ts)\right) + \frac{1}{2}s^Ts + C \qquad s_{t + 1} = \xi\operatorname{softmax}(\beta\xi^Ts_t)
$$

Here $\xi$ is a matrix of memories stored in the network, and memories belong to $\mathbb{R}^{d}$, $d$ being the dimension of the state vector and memories.

<div class="l-body-outset">
  {% include figure.liquid path="assets/img/2027-04-30-memory-and-creativity/hopfield_softmax_denoising.gif" class="img-fluid rounded z-depth-1" avoid_scaling=true zoomable=true %}
  <div class="caption compact-caption">
    <strong>Continuous memory retrieval.</strong>
    The network starts from a noisy state and repeatedly updates it using the rule shown above. The state moves toward the stored memory $\xi_1$ as its similarity to that memory increases. (AIprose)
  </div>
</div>

The capacity is now exponential in $d$. There are variations with exponential capacity on binary states like classical Hopfield Networks, called Dense Associative Memories. Rather than the classical model, we are going to focus on the modern Hopfield Network for our studies.

This formulation introduces the parameter $\beta$, which is the interaction strength. It directly controls how strongly the state will be influenced by the stored memories.

### Denoising in Generative Models

Generative modelling has been an attempt to learn unknown data probability distributions using different techniques, so that new samples can be generated. One such technique, which is used in modern generative models, is diffusion. It can be described as the successive denoising of an image, which is pure Gaussian noise at first but slowly converges to a meaningful image.

Noise is added to the image in a successive manner over a continuous time interval from $t = 0$ to $t = T$. This can be described by the given equation <d-cite key="song2021scorebased"></d-cite>.

$$
dx_t = f(x_t, t)dt + g(t)dW_t
$$

Here $f(x_t, t)$ is the drift function, $g(t)$ controls the noise injection, and $W_t$ represents continuous random noise.

In order to denoise the image to create a semantically meaningful picture, the neural network that generates it has to learn the function $\nabla_{x_t}\log(p_t(x_t))$ (called the score function). This is the gradient pointing towards regions of higher probability density at noise level $t$. In real-world data, the true marginal distribution $p_t({x_t})$ is not available to us, so we use a neural network to estimate the score function.

$$
dx_t = [f(x_t, t) - g(t)^2\nabla_{x_t}\log(p_t(x_t))]dt + g(t)d\bar{W}_t
$$

Above is the exact denoising equation if the data distribution at time $t$ is known, but often it is estimated by neural networks, so the equation becomes:

$$
dx_t = [f(x_t, t) - g(t)^2s_{\theta}(x_t, t)]dt + g(t)d\bar{W}_t
$$

Here $$\bar{W}_t$$ is a similar noise process flowing backward in time like the one in the noise addition schedule, and $$s_{\theta}(x_t, t)$$ is the approximated score function.

Note that the above equation runs backward in time from $t = T$ to $t = 0$.

As we can see, in contrast with Hopfield Networks, which use denoising to reach stored memories, this method uses denoising to create new samples from a continuous data distribution. 

## Two Sides of the Same Coin

In the previous section, we defined two different ways denoising is used, and they do seemingly opposite tasks on the spectrum of memorization and generalization. But under specific assumptions, their denoising energies take closely related forms, just have to be viewed from a different angle <d-cite key="ambrogioni2024dispersed,pham2026memorization"></d-cite>.

Associative memory retrieval can be imagined like putting a noisy query on a hilly region. The query slowly evolves into a less noisy version of itself by rolling down the energy landscape, aligning with the stored memories in the network. This mechanism is similar to the one followed by the reverse process of Diffusion Models. This motivates us to look into the behavioral similarities of these two.

Let us start this section by rearranging how we see the process of diffusion.

### Mathematical Equivalence

For this, we will focus on a specific case of diffusion, namely variance-exploding. The general expression of noise in a diffusion process is:

$$
x(t - dt) = x(t) + \sigma(t)\sqrt dt\delta(t)
$$

Here $x(t)$ is the state of the network and $\delta(t)$ is normal Gaussian noise. Note that noise addition is considered the backward direction of time in this section.

For our specific case, $\sigma(t) = \sigma$, the denoising equation of variance-exploding noise-addition can be written forward in time as:

$$
x(t + dt) = x(t) - \nabla_x u(x(t), t) dt + \sigma \sqrt dt \delta(t)
$$

We want the lower-energy states to be the ones that have higher probability of being close to dataset samples, so we define the energy using probability distribution as $u(x, t) = -\sigma^2 \log(p_t(x))$. So, using this formulation, we can define diffusion too as a gradient descent along the energy landscape slope, which is the mechanism followed by Hopfield Networks. The exact expression of energy for a simple scenario in which the model is learning the exact scoring function $\nabla_{x_t}\log(p_t)$, and the dataset is defined as $p(y) = \frac{1}{N}\sum_{\mu}\delta(y - y_{\mu})$, can be derived by looking at the Gaussian mixture at time-step $t$:

$$
p_t(x) = \frac{1}{N}\sum_{\mu}\mathcal{N}(x; y_{\mu}, \sigma^2(T - t)I)
$$

Plugging it into the energy equation, expanding the norm and rearranging the equation yields the expression below:

$$
\frac{1}{\beta(t)\sigma^2}u(x, t) = -\frac{1}{\beta(t)}\log\left(\sum_{\mu}\exp(\beta(t)x^Ty_{\mu})\right) + \frac{1}{2}\Vert{}x\Vert{}_2^2 + C = \mathcal{H}(x, \beta(t))
$$

Here $x$ is the data sample (like an image) being denoised and $y_{\mu}$ are samples in the dataset. This expression assumes that all datapoints have the same norm.

We can directly compare it with the energy of continuous Hopfield Networks given above, the only difference being that the interaction strength varies with time as $\beta(t) = \frac{1}{\sigma^2(T - t)}$ <d-cite key="ambrogioni2024dispersed"></d-cite>. This can be generalized to different diffusion processes in the limit of $t = T$, when the data is nearly noiseless. This is due to the diverging term $\frac{1}{T - t}$ dominating the score function.

### Retrieval Dynamics

Interaction Strength is a very important parameter in deciding how the denoising trajectory will evolve. This is true for both Hopfield Networks (HNs) and Diffusion Models (DMs). Different degrees of strength show different behavior. For the analysis presented below, we assume that the data is spread on a sphere and at equi-angular (or placed isotropically for large $N$) distances.

The above conditions are assumed because patterns with higher norms dig deeper valleys. This will disfigure the queries meant for memories with smaller norms. Data has to be equi-angular because if points are too close to each other in some regions, they collapse into metastable states which remain consistent until the temperature decreases below a threshold. These two effects conflict with the effects we want to observe.

<div class="wrap-section" markdown="1">
<div class="wrap-fig-right">
  {% include figure.liquid path="assets/img/2027-04-30-memory-and-creativity/hopfield_energy_temperature.png" class="img-fluid rounded z-depth-1" zoomable=true %}
  <div class="caption">
    <strong>Hopfield energy landscape and trajectories.</strong>
    Energy values (left) and example retrieval paths from noisy starting states (right) for four evenly spaced memories (red). At high temperature, the state is pulled toward their average; at lower temperatures, separate energy valleys form around the memories. (AIprose)
  </div>
</div>

There are three ways in terms of temperature ($T_{\text{temp}} = \frac{1}{\beta}$, distinct from the diffusion horizon $T$) in which the retrieval of a memory works in a HN (visualized on the right):

- High Temperature \\
  Noise dominates in this regime, and all memories are averaged out because pre-softmax similarity logits shrink toward $0$, making the attention weights roughly uniform ($\approx 1/N$). This means the state always evolves toward the mean of all memories.

- Critical Temperature \\
  When temperature goes down below a critical threshold ($\frac{1}{\beta_c}$), the averaged smooth landscape breaks into $N$ separate valleys that are not very deep. This is called bifurcation (or symmetry breaking).

- Low Temperature \\
  As the temperature decreases further, the $N$ separate valleys that were created at the threshold temperature start to deepen. The increase of $\beta$ also controls the influence of the most similar memory on the state. In the limit of zero temperature, the probability vector becomes one-hot and the network lands at the most similar memory.

The above are intuitive explanations of these phases devised in <d-cite key="amit1985spinglass,ramsauer2021hopfield"></d-cite>. We know that interaction strength in diffusion changes with time, going from $\frac{1}{\sigma^2T}$ to $\infty$ as denoising progresses (for the case of variance-exploding noise addition). If we analyze the trajectory of DMs when denoising samples in different scenarios, we find similar behavior to Hopfield Networks: because the interaction strength evolves over time, the energy landscape of DMs reshapes along the trajectory. Try testing these regimes yourself in the interactive landscape below: sweep $\beta$ from high to low temperature, click anywhere to release a noisy query, or increase cross-talk to induce metastable states.
</div>

<div class="l-page">
  <iframe src="{{ 'assets/html/2027-04-30-memory-and-creativity/hopfield_landscape_interactive.html' | relative_url }}" frameborder="0" scrolling="no" height="480px" width="100%"></iframe>
  <div class="caption compact-caption">
    <strong>Interactive Hopfield Landscape Explorer.</strong>
    Change the inverse temperature $\beta$ and number or spacing of memories, then click to choose a noisy starting state. Watch how the state moves across the energy landscape and toward a memory or the average of several memories. (AIprose)
  </div>
</div>

To obtain closed-form dynamical phase transitions, we now switch from the variance-exploding process above to a Variance-Preserving Ornstein-Uhlenbeck (VP-OU) diffusion process <d-cite key="biroli2024dynamical"></d-cite>. This framework identifies two special timestamps in a typical denoising trajectory: speciation time ($t_S$) and collapse time ($t_C$). Using these two timestamps, the trajectory can be divided into the following three regimes (illustrated alongside are the evolving energy potential and score field):

<div class="wrap-section" markdown="1">
<div class="wrap-fig-right">
  {% include figure.liquid path="assets/img/2027-04-30-memory-and-creativity/diffusion_trajectory_evolution.png" class="img-fluid rounded z-depth-1" zoomable=true %}
  <div class="caption">
    <strong>How the denoising landscape changes over time.</strong>
    The panels show the energy landscape, arrows for the denoising direction, the two data groups (blue and red), and sample paths. Early paths have not yet separated by group; later they settle into one group, and near the end they approach individual training samples. (AIprose)
  </div>
</div>

- Pure Noise Regime ($t < T - t_S$) \\
  Due to high temperature, different category clusters of data are merged into a single averaged-out cloud. Experiments show that in a 2-category dataset, if a trajectory is replicated and allowed to evolve further, it yields both categories with 50/50 probability. This shows that this part of the trajectory carries no information about the image that will be generated. This boundary is $T - t_S$, where $t_S$ is the speciation time. This is called Speciation time because only after this point does the trajectory commit to a certain category.

  Speciation time depends on the geometry of the data, as it is the time when the signal-to-noise ratio in the direction with the most variance crosses a certain threshold—specifically, on the highest eigenvalue of the covariance matrix ($\Lambda$) through the relation $t_S = \frac{1}{2}\log\Lambda$.

- Speciation/Generalization Regime ($t \in [T - t_S, T - t_C]$) \\
  After crossing $T - t_S$, the central attractor breaks down into multiple valleys that represent different data classes, though this split is along the dominant eigenvector of data's covariance matrix. Experiments similar to the one above on a multi-class dataset show that if a trajectory is replicated and allowed to evolve further after this point, it generates the same category image nearly 100% of the time. 
  
  The mechanism by which the central valley breaks into multiple valleys is very similar to that of HNs and is explained by the same physical model called spin-glass mechanics<a href="#note-3" class="note-ref">N3</a>, the specific phenomenon being that of symmetry breaking <d-cite key="amit1985spinglass,raya2023spontaneous"></d-cite>. A cascade of speciations follows after the first one described above, as other eigenvalues of the data covariance matrix start to lock into specific valleys at times $\frac{1}{2}\log \lambda_2, \frac{1}{2} \log \lambda_3, \dots$, fixing different details of the image.

  
  <aside id="note-3" markdown="1">
    <span class="note-tag">N3.</span><strong>Spin-glass mechanics</strong> describes magnetic systems in which microscopic spins freeze into random, competing directions.
  </aside>

  This is called the generalization regime, because this period allows the trajectory to explore the manifold of the data class while not moving so far away that we start to lose details and undo the progress. This is the time when novel data is formed, so in generative models, we would like to extend this period as much as possible.
</div>

<div class="wrap-section" markdown="1">
<div class="wrap-fig-right">
  {% include figure.liquid path="assets/img/2027-04-30-memory-and-creativity/shapes3d_manifold.png" class="img-fluid rounded z-depth-1" zoomable=true %}
  <div class="caption">
    <strong>Six varying attributes in a Shapes3D-style image set.</strong>
    Each row changes one attribute while holding the others fixed: floor color, wall color, object color, scale, shape, or orientation. The examples illustrate how images with many pixel values can vary along a smaller number of underlying attributes. (AIprose)
  </div>
</div>

- Collapse/Memorization Regime ($t > T - t_C$) \\
  The final important timestamp is the collapse time ($t_C$), which marks the onset of the memorization regime. During the generalization regime, the noise is high enough to merge multiple training sample distributions into one, generating a large basin of low energy. As the noise decreases, individual training samples consolidate their own basins, which are deeper than the conjoined ones, causing the trajectory to get attracted toward the nearest training sample.

  This can also be seen from an entropy perspective in terms of forward noising time $\tau = T - t$ (so $\tau = 0$ corresponds to clean data and $\tau = T$ to pure noise). We compare the entropy of two distributions: the per-dimension Shannon entropy density across the whole dataset, $s(\tau)$, and a Gaussian distribution around a single training sample shifted by $\alpha$<a href="#note-4" class="note-ref">N4</a>, $s_{sep}(\tau)$. When the excess entropy between these two equals zero—that is, $s(\tau) - s_{sep}(\tau) = 0$—the model enters the memorization regime.


  <aside id="note-4" markdown="1">
    <span class="note-tag">N4.</span>The $+\alpha$ shift in $s_{\text{sep}}(\tau)$ accounts for the uncertainty of which training sample is being memorized.
  </aside>

  $$
  s(\tau) = -\frac{1}{d}\int P_{\tau}(x)\log P_{\tau}(x) dx
  $$

  $$
  s_{sep}(\tau) = \frac{1}{2}\log (2\pi e(1 - e^{-2\tau})) + \alpha
  $$

  Setting $s(\tau) - s_{sep}(\tau) = 0$ leads to $t_C = -\frac{1}{2}\log (1 - e^{-2\alpha})$, where $\alpha = \frac{\log N}{d_{\text{eff}}}$ and $d_{\text{eff}}$ is the effective dimension of the data manifold. The data manifold is the lower-dimensional surface on which the data actually lives, rather than the full pixel space. For example, an image dataset like Shapes3D <d-cite key="burgess2018shapes3d"></d-cite> lives in a space of only 6 attributes, such as shape, floor hue, and wall hue (as shown on the right).
</div>

Putting $t_S$ and $t_C$ together yields the full dynamical picture summarized below. In the interactive simulator beneath it, scrub the denoising time $t$ and click to replicate stochastic trajectories from any state to observe the ~50/50 split before $T - t_S$, diverse class synthesis after $T - t_S$, and memorization collapse as $N$ increases.

<div class="l-body-outset">
  {% include figure.liquid path="assets/img/2027-04-30-memory-and-creativity/dynamical_regimes_overview.png" class="img-fluid rounded z-depth-1" zoomable=true %}
  <div class="caption compact-caption">
    <strong>Three stages of diffusion denoising.</strong>
    <strong>A.</strong> The entropy difference used to estimate when paths begin settling near individual training samples; its zero crossing marks the estimated collapse time.
    <strong>B.</strong> The probability that repeated paths settle into the same data group or the same training sample as denoising proceeds.
    <strong>C.</strong> First the paths separate by data group, then finer data features emerge, and finally paths approach individual training samples. (AIprose)
  </div>
</div>

<div class="l-page">
  <iframe src="{{ 'assets/html/2027-04-30-memory-and-creativity/diffusion_regimes_interactive.html' | relative_url }}" frameborder="0" scrolling="no" height="480px" width="100%"></iframe>
  <div class="caption compact-caption">
    <strong>Interactive Diffusion Denoising Explorer.</strong>
    Move through denoising time or click the landscape to start 16 paths from the same point. The blue and red dots show two data groups; paths first separate by group and later approach individual training samples. Increase the number of training samples to see the estimated onset of this final stage move earlier in denoising. (AIprose)
  </div>
</div>

As we have seen the retrieval dynamics of the two architectures in detail, some intuitive parallels that we can conclude are:

1. Temperature plays a significant role in the denoising trajectories of both HNs and DMs, where a noise schedule helps the model in developing new samples in the case of DMs, whereas specific temperatures are required for controlling the influence of similar memories on the state.

2. The geometry of the data plays an important role for both HNs and DMs. As we can see, if the memories are too close, they tend to form metastable states (linear combinations of multiple stored memories). In DMs, the geometry of the data determines how quickly the model decides upon a certain class of data. Higher variance among the stored data equates to a longer time in differentiating between the two.

3. Generalization in DMs depends on $t_C$, which depends on the relation between data and its effective dimension. Data has to scale exponentially with the dimension if we are to generate new samples. Hopfield Networks, as we will see in the next section, tend to forget stored memories if the data stored is beyond a certain threshold $\alpha$, where the number of stored memories is $N = e^{\alpha d}$ and $d$ is the dimension of the state.

All of the closed-form VP-OU results above were derived in <d-cite key="biroli2024dynamical"></d-cite>.

### Training Dynamics

Studies done on the capacity of HNs <d-cite key="lucibello2024exponential"></d-cite> have shown two critical thresholds $\alpha_1(\beta)$ and $\alpha_c(\beta)$, where $\alpha$ is the constant when the stored memories in the network are $N = e^{\alpha d}$ ($d$ is the state dimension). $\alpha_1$ is the maximum $\alpha$ for which the value of $p_1$ (the probability of retrieving a randomly chosen memory) approaches 1 as $d \to \infty$, and $\alpha_c$ is the maximum $\alpha$ for which the probability of retrieving all $N$ memories simultaneously approaches 1 as $d \to \infty$. Here, retrievable means:

$$
\lim_{t \to \infty}\frac{1}{d}\Vert s_t - \xi_{\mu}\Vert^2 < \epsilon \, \text{ for some } \, \epsilon > 0
$$

To find these parameters, the network energy is split between signal and noise: the signal pulls the state toward the target memory, while the noise is the combined pull of the remaining $N - 1$ memories. As there are exponentially many competing memories, this condition mimics a Random Energy Model from spin-glass physics <d-cite key="derrida1980random,lucibello2024exponential"></d-cite>. This approaches an all-or-nothing competition as $d$ increases due to both the signal and noise being exponential in nature.

$$
\mathcal{H}(s_t, \beta) = -\frac{1}{\beta}\log\Big(\underbrace{\exp(\beta\,\xi_{\mu}^T s_t)}_{\text{signal}} + \underbrace{\sum_{\nu \neq \mu}\exp(\beta\,\xi_{\nu}^T s_t)}_{\text{noise}}\Big) + \frac{1}{2}s_t^T s_t + C
$$

There is a threshold $\beta^*$ that constitutes a phase transition in how the noise acts:

- For $\beta < \beta^*$, the background noise is contributed by interference from all competing memories at once.
- For $\beta > \beta^*$, the background noise is dominated by the single competing memory most similar to the current state.

The initial query is at an angle $\theta$ away from the target memory, both on a hypersphere, and a single step of gradient descent recovers the target memory. The maximum such angle is called the critical basin angle $\theta_c$, and the set of such points is called the basin of attraction. The phase diagram below maps the boundaries $\alpha_1(\beta)$ and $\beta^*(\alpha)$, and in the interactive explorer beneath it you can vary $\alpha$ and $\beta$ (or click inside the hypersphere) to watch the attraction cone $[-\theta_c, +\theta_c]$ widen, saturate, or vanish.

<div class="l-body-outset">
  {% include figure.liquid path="assets/img/2027-04-30-memory-and-creativity/hopfield_basin_phase.png" class="img-fluid rounded z-depth-1" zoomable=true %}
  <div class="caption compact-caption">
    <strong>How memory load and interaction strength affect retrieval.</strong>
    <strong>A.</strong> The boundaries show where a randomly chosen stored memory can still be retrieved as the number of memories and interaction strength change. Beyond the retrieval boundary, retrieval is no longer reliable.
    <strong>B.</strong> The largest starting angle from which a query returns to its target memory. This angle generally shrinks as the memory load increases and can reach zero at the retrieval boundary. (AIprose)
  </div>
</div>

<div class="l-page">
  <iframe src="{{ 'assets/html/2027-04-30-memory-and-creativity/hopfield_basin_interactive.html' | relative_url }}" frameborder="0" scrolling="no" height="480px" width="100%"></iframe>
  <div class="caption compact-caption">
    <strong>Interactive Memory Retrieval Explorer.</strong>
    Change the number of stored memories and interaction strength to see how the range of starting angles that return to a target memory changes. Click a point on the circle to test whether that starting state returns to the target or is drawn toward another memory. (AIprose)
  </div>
</div>

The whole discussion above about capacity can be visualized through basins of attraction, which are affected by the capacity parameter $\alpha$ and interaction strength $\beta$.

1. When $\alpha$ increases for a fixed value of $\beta$, the basin of attraction shrinks until it becomes a single point and disappears at $\alpha = \alpha_1$ and beyond. This was bound to happen, as there is no guarantee that a typical memory remains retrievable.

2. For a fixed $\alpha < \alpha_1$, when we increase $\beta$, the basin of attraction starts to widen until $\beta = \beta^*$, after which the basin saturates and the critical angle depends solely on the nearest competing memory.

Here, I would like to introduce a sample classification criterion from the perspective of a Diffusion Model's training <d-cite key="pham2026memorization"></d-cite>. We define two sets of data, $S$ and $S'$, where $S$ is the training data and $S'$ is the synthetic dataset containing samples generated by the DM. A sample is classified as follows: if it is present in both, we call it **memorized**; if it is present in $S'$ with duplicates in $S'$, we call it **spurious**; and if it is present in $S'$ with no duplicates, we call it **generalized**. (This calssification is taken from <d-cite key="pham2026memorization"></d-cite> and not universal)

If we view these from the perspective of basins of attraction, memorized samples obviously have a basin of attraction around them, so they appear multiple times in synthetic data. Spurious samples have a well-defined basin of attraction around them whose minimum does not contain a training example. Generalized samples lie on a low-energy flat manifold rather than at the bottom of a basin of attraction. That is why they do not repeat in the synthetic set. You can see all three regimes—isolated training wells, merged spurious intermediate states, and a flat generalizing manifold—illustrated below with CIFAR-10 frog samples. 

<div class="l-body-outset">
  {% include figure.liquid path="assets/img/2027-04-30-memory-and-creativity/frog_energy_states.png" class="img-fluid rounded z-depth-1" zoomable=true %}
  <div class="caption compact-caption">
    Energy landscapes and example generated samples as the training set grows, adapted from Pham et al. <d-cite key="pham2026memorization"></d-cite>. In the <strong>Memorization</strong> example (left), paths repeatedly reach training images. In the <strong>Spurious</strong> example (center), paths reach a repeated image that is not in the training set. In the <strong>Generalization</strong> example (right), paths produce varied images that are not exact repeats of training examples. These panels illustrate the three behaviors discussed in the cited study. (AIprose)
  </div>
</div>

In Hopfield Networks, spurious states are said to be inefficient in recall, because they destroy the individual memories stored in the network. Yet this mode of failure is the very thing that leads generative models to generalization. This difference comes from the different data geometries.

<aside id="note-5" markdown="1">
  <span class="note-tag">N5.</span>Here $\alpha_1$ refers conceptually to the point where basins begin to overlap, rather than the exact numerical capacity threshold.
</aside>

We know that real-world data lies on a lower-dimensional manifold compared to the ambient dimension of the data. When data from this structured manifold is used to train a DM beyond $\alpha_1$<a href="#note-5" class="note-ref">N5</a>, we get merging of training memories into broad low-energy memory valleys. As we increase the number of training samples $N$, we get three regimes in the training of a DM:

- Memorization
  When $N$ is low, memorized samples create deep basins and noise is not strong enough to give substantive interference between two such samples. When we denoise using such a model, it yields a perfect reconstruction of a training sample. The model performs exact recall like a Hopfield Model.

- Spurious States
  Adding more training examples shrinks the gap between neighboring samples until they merge and, due to their similarities, produce constructive interference, forming local energy minima between the training samples. These were treated as recall errors in <d-cite key="amit1985spinglass"></d-cite>, but in this case, they mark the onset of generalization.

- Generalization
  This is where Hopfield Networks and Diffusion Models diverge in practice: in HNs, the capacity analysis assumes that data is unstructured, so the net pull cancels out and the state moves to the origin by default, whereas in DMs the data is structured, so all samples direct the state toward the data's latent manifold. Hence the model settles at a newly generated sample.


When the model is trained on real-world data, it operates in two regions: **dense regions** and **sparse regions**. Where the data is dense enough to overlap and carve out the data manifold, we are in a dense region; in regions where samples are sparse, the model reconstructs memorized training samples as state experiences very little interference of other samples. This leaves a basin around the training sample, forming sparse regions.

The training dynamics of Hopfield Networks on real-world datasets were analyzed in <d-cite key="achilli2025capacity"></d-cite>, demonstrating how the whole manifold turns into a single attractor. That paper uses the hidden manifold model <d-cite key="goldt2020modeling"></d-cite>, data in this model is defined as $x = \sigma(Fc)$, essentially projecting a lower dimension latent vector $c \in \mathbb{R}^d_{\text{eff}} $, into a higher dimension $d$ using $F$, and introducing non-linearity in the manifold using $\sigma$ (activation functions like ReLU, linear or tanh). This model defines a ratio $\alpha_D = \frac{d_{\text{eff}}}{d}$. As $\alpha_D$ decreases, the curve of $\alpha_1(\beta)$ shifts downward, meaning a model generalizes at smaller dataset sizes when the latent dimension of the data is lower compared to the embedding dimension. This happens because low-dimensional features force basins to overlap at much smaller dataset sizes.

<div class="l-body-outset">
  {% include figure.liquid path="assets/img/2027-04-30-memory-and-creativity/hmm_capacity_curves.png" class="img-fluid rounded z-depth-1" zoomable=true %}
  <div class="caption compact-caption">
    <strong>How data structure affects memory retrieval capacity.</strong>
    Results from Achilli et al. <d-cite key="achilli2025capacity"></d-cite> for three choices of activation function: ReLU (left), linear (center), and tanh (right). Each panel shows the maximum memory load ($\alpha$) at which a stored pattern can still be retrieved for different interaction strengths. As the ratio of latent to full data dimension decreases, this retrieval limit also decreases.
  </div>
</div>

## Neuroscience, Memories and Creativity

We have come full circle to the paper that we started the journey from <d-cite key="ambrogioni2024dispersed"></d-cite>. It suggests a theoretical framework for biologically plausible memory. We start by defining memories as continuous distributions ($\phi(y)$) rather than discrete samples as we do with datasets in Machine Learning. This definition describes semantic memories, which can be thought of as attempts to learn the general structure of sensory inputs. For example, a general representation of how a dog looks is a semantic memory that you have built.

Episodic memories, on the other hand, store the actual details of specific events. They are largely reconstructive in nature—like the distinctive memory of a rainy day when you fell into a puddle. You might remember the gist of it while large parts have to be reconstructed, which introduces uncertainty between how you remember an event and how it actually went.

$$
\mathcal{H}_{\text{sem}}(x, \beta(t)) = -\frac{1}{\beta(t)}\log\left(\int \exp\big(\beta(t)\,x^T y\big)\,\phi(y)\,\mathrm{d}y\right) + \frac{1}{2}\Vert{}x\Vert{}_2^2 + C
$$

$$
\mathcal{H}_{\text{epi}}(x, \beta(t)) = -\frac{1}{\beta(t)}\log\Big(\underbrace{\sum_{\mu}\exp\big(\beta(t)\,f_{\mu}(x)^T \xi_{\mu}\big)}_{\text{definitive (episodic core)}} + \underbrace{\int \exp\big(\beta(t)\,x^T y\big)\,\phi(y)\,\mathrm{d}y}_{\text{reconstructed (semantic context)}}\Big) + \frac{1}{2}\Vert{}x\Vert{}_2^2 + C
$$

Here $f_{\mu}: \mathbb{R}^d \to \mathbb{R}^w$ ($w < d$) encodes a lower-dimensional projection of the neural state $x$, and $\xi_{\mu} \in \mathbb{R}^w$ stores the $w$-dimensional core of episode $\mu$ while the remaining $d - w$ degrees of freedom are reconstructed from the semantic density $\phi(y)$.

Studies show that the same brain structures activate both when people remember the past and when they imagine the future <d-cite key="schacter2007remembering"></d-cite>. This shows that creative generation and memory recall are two sides of the same coin. The difference comes down to the region where the initial retrieval state begins: if it starts near an episodic memory valley, retrieval completes easily, much like a Hopfield Network. If the initial state is high-noise, a mechanism similar to diffusion is at work.

The brain uses hippocampal replay to consolidate memories <d-cite key="olafsdottir2018role"></d-cite>—that is, synthesizing information gathered during periods of high sensory input and organizing it during offline periods of low sensory input.

When a new experience occurs, it creates a few low-dimensional cores anchored to currently existing semantic memories, creating a basin of low energy. During low sensory input, hippocampal replay samples both recent episodic pits and existing valleys of semantic memories. This mixes new experience with existing world knowledge to create new states ($\tilde{y}$). Finally, these newly generated states are used to teach the network.

That's it! We went through two mechanisms built for different purposes, saw that they are much closer to each other than they appear, and concluded with a theory in which nature applies the same principles to take advantage of that similarity.
