---
layout: distill
title: "Beyond the Words: A Continuous View of Language Generation"
description: >-
  Continuous diffusion and flow language models borrow much of their design from image generation.
  We examine which ideas carry over to categorical text, where the analogy breaks down, and what that means for parallel generation.
date: 2027-04-30
future: true
htmlwidgets: true
authors:
  - name: Anonymous
bibliography: 2027-04-30-aether-in-language-diffusion.bib
toc:
  - name: "Part I: Why generate language in continuous space?"
  - name: "Part II: Designing continuous generative models for language"
    subsections:
      - name: "1. Continuous representation of language"
      - name: "2. Regress or classify?"
      - name: "3. No token is “coarse” or “fine”"
      - name: "4. Denoising tokens at different speeds"
      - name: "5. Recycling and looping"
      - name: "6. Compressing the flow into few-step generators"
      - name: "7. Controlling through gradients"
      - name: "8. What counts as good text?"
  - name: "Part III: Open problems"
  - name: "Outlook"
---

When James Clerk Maxwell developed his theory of electromagnetism, he drew heavily on ideas from mechanics, modeling electric and magnetic fields through fluid flows and spinning molecular vortices<d-cite key="maxwell1856faraday,maxwell1861physical"></d-cite>. These analogies helped him develop a theory that went far beyond the mechanical picture that inspired it<d-cite key="einstein1905electrodynamics"></d-cite>.

Many of the ideas behind image and video diffusion are now finding their way into language. Continuous diffusion and flow models have become a serious approach to language generation, offering ways to generate in parallel and to rethink how we represent and control text.

Language gives us a chance to revisit the assumptions behind these methods. Which intuitions from image generation carry over naturally to language? Which need to be reconsidered in light of its categorical structure? And what new principles might emerge when we design continuous generative models specifically for language? We explore these questions in this blog post.

## Part I: Why generate language in continuous space?

While autoregressive LLMs exploit the parallelism of modern accelerators during training, their generation is serial, emitting one discrete token at a time and stalling on memory bandwidth<d-cite key="pope2023efficiently"></d-cite>. Yet this bottleneck may be a byproduct inherited from human communication and less of a fundamental necessity. Neuroscientists and cognitive scientists view human thought as parallel, continuous, and high-dimensional<d-cite key="saxena2019towards"></d-cite>, while suggesting that language is serial and categorical because it must communicate thoughts over a noisy, low-bandwidth physical channel, where a discrete codebook helps resist error<d-cite key="shannon1948mathematical,nowak1999evolution,fedorenko2024language"></d-cite>. Although discrete tokens feel native to computers, digital hardware already handles error correction below the floating-point layer, leaving neural networks free to compute over continuous representations *in parallel*.

Diffusion and flow models are prominent approaches to parallel language generation, with both discrete- and continuous-state formulations (see <d-cite key="dieleman2026continuousdlms"></d-cite>). Here we focus on the latter, which evolve a continuous representation of the sequence, allowing multiple positions to be generated and refined jointly. In this approach, discrete tokens are represented as continuous vectors $$\boldsymbol{x}_1$$ and mixed with Gaussian noise $$\boldsymbol{x}_0$$ along a continuous interpolant $$\boldsymbol{x}_t = (1-t)\,\boldsymbol{x}_0 + t\,\boldsymbol{x}_1$$<d-cite key="lipman2023flow,liu2023flow"></d-cite>. A denoiser is trained to infer the expectation of the clean sequence from the noisy state, $$D_t(\boldsymbol{x}) = \mathbb{E}[\boldsymbol{x}_1 \mid \boldsymbol{x}_t = \boldsymbol{x}]$$<d-cite key="li2022diffusion,dieleman2022continuous"></d-cite>. Generation then starts from noise $$\boldsymbol{x}_0$$ at $$t = 0$$, integrates the probability flow ODE

$$
\dot{\boldsymbol{x}}_t = \frac{D_t(\boldsymbol{x}_t) - \boldsymbol{x}_t}{1-t}
$$

to $$t = 1$$, and maps the resulting vectors back to discrete tokens. The ODE defines a flow map $$X_{s,t}(\boldsymbol{x}_s)$$ that jumps directly from time $$s$$ to $$t$$<d-cite key="boffi2025build,roos2026categorical,lee2026flow,potaptchik2026discrete"></d-cite>, enabling one- or few-step distillation for highly parallel generation.

Turning this formulation into a working model, however, is not straightforward. It requires a full stack of design choices, including the representation, the order in which tokens are resolved, and how predictions are refined, making it natural to start from the recipe established by image and video generation tuned on continuous pixels for years. While these techniques often help drastically accelerate language model development, we will see where the categorical structure of language breaks them, and how to fix them also.





<div id="part-2"></div>

## Part II: Designing continuous generative models for language



<div id="representation"></div>

### 1. Continuous representation of language

Every continuous generative model for language begins with a fundamental choice: the space in which generation takes place. Unlike images, whose pixels already admit a natural numerical representation, language consists of categorical symbols with no canonical continuous geometry.

The encoding defines the geometry of the generative problem: its dimensionality, the distances between tokens, how noise destroys information, and how we decode continuous predictions.

| Representation | Dimensionality | Distances | Rounding |
|---|---|---|---|
| a one-hot vector | $$V$$ | all equal | largest coordinate |
| a binary code | $$\lceil \log_2 V \rceil$$ | set by code assignment | sign of each bit |
| an embedding vector | $$d \ll V$$ | learned or pretrained | nearest |
| a point on the sphere | $$d$$ | angular distance | nearest by angle |
| an encoder output | $$d$$ | learned or pretrained | a learned decoder |

Each choice comes with a tradeoff. One-hot vectors<d-cite key="roos2026categorical,lee2026flow,potaptchik2026discrete,eijkelboom2024variational"></d-cite>, and similarly simplex or (hyper)spherical encodings over the full vocabulary<d-cite key="han2023ssd,mahabadi2024tess,stark2024dirichlet,davis2024fisher,deschenaux2026language"></d-cite>, are simple and symmetric, but scale poorly: a sequence of length $$L$$ requires $$L \times V$$ coordinates, with $$V$$ typically in the tens of thousands. Binary codes cut this to fewer than twenty coordinates per token, but tie token distances to an arbitrary token assignment<d-cite key="chen2022analog,batzolis2026cobit"></d-cite>.

A compact embedding table $$E \in \mathbb{R}^{d \times V}$$ ($$d \ll V$$)<d-cite key="li2022diffusion,dieleman2022continuous,strudel2022self"></d-cite> reduces the ambient dimensionality while offering flexible geometry, yet introduces training pathologies of its own. If $$E$$ is learned jointly with the denoiser, the model can cheat to lower the loss by collapsing or blowing up the embeddings ([Figure 3](#fig-loss)), forcing regularization or normalization onto a sphere<d-cite key="li2022diffusion,dieleman2022continuous,gao2022empowering,chen2026langflow,gulrajani2023likelihood"></d-cite>. Using a frozen, pretrained $$E$$ avoids collapse<d-cite key="strudel2022self"></d-cite>, but embeddings trained for autoregressive language modeling are rarely shaped well for Gaussian diffusion, as their norms and pairwise distances are uneven and not calibrated for isotropic noise. Finally, a learned encoder-decoder can map text into a continuous latent space<d-cite key="lovelace2023latent,meshchaninov2026cosmos,shabalin2025tencdm,hu2026elf"></d-cite>, but it faces similar training challenges<d-cite key="meshchaninov2026train,guo2026continuous"></d-cite> alongside a new mismatch: a space that reconstructs text well is not necessarily easy to generate in<d-cite key="zhang2026scaling"></d-cite>, as small vector errors can flip the decoded token<d-cite key="du2026continuous"></d-cite>.

<div id="fig-embedding" class="l-page">
  <iframe src="{{ 'assets/html/2027-04-30-aether-in-language-diffusion/embedding-table.html' | relative_url }}" title="Interactive figure: training a small embedding table with squared error or cross-entropy" width="100%" height="488" style="border: 0;" loading="lazy"></iframe>
</div>

**Figure 1.** **Training an embedding table.** The loss can be lowered by moving the tokens. With squared error, the six tokens collapse to one point. With cross-entropy, they grow without bound unless their norm is fixed.



The choice of representation interacts with nearly every subsequent design decision, beginning with what the model learns to predict.

<div id="target"></div>

### 2. Regress or classify?

For images, the network can predict the noise-free image (denoising), the noise, or the velocity via regression. Because the three are related by affine transformations at a fixed noisy state and time, their optimal predictions are mathematically equivalent, although their parameterizations and training losses can differ: given the denoiser $$D_t(\boldsymbol{x}) = \mathbb{E}[\boldsymbol{x}_1 \mid \boldsymbol{x}_t = \boldsymbol{x}]$$, the velocity is $$b_t(\boldsymbol{x}) = \big(D_t(\boldsymbol{x}) - \boldsymbol{x}\big)/(1-t)$$, and the noise and the score follow in the same way.

For language, this mathematical equivalence still holds, but the categorical structure of the data introduces an important asymmetry in how these quantities can be parameterized and learned. When each token is represented by a vocabulary vector, denoising admits a natural classification formulation: rather than directly regressing a continuous vector, we can predict a posterior distribution over the possible clean tokens<d-cite key="dieleman2022continuous,lee2026flow,chen2026langflow"></d-cite>. Since the clean vector at position $$\ell$$ is one of the vocabulary vectors $$\boldsymbol{e}_1, \dots, \boldsymbol{e}_V$$, the ideal denoiser output is the conditional expectation

$$
D_t(\boldsymbol{x})^\ell = \sum_{k=1}^{V} \mathbb{P}\big(\boldsymbol{x}_1^\ell = \boldsymbol{e}_k \mid \boldsymbol{x}_t = \boldsymbol{x}\big)\, \boldsymbol{e}_k.
$$

One way to estimate the denoiser is therefore to predict a posterior distribution over the vocabulary at each position, then take the expected embedding ([Figure 2](#fig-simplex)). The model learns a categorical prediction problem, but the resulting vector field is continuous.

<div id="fig-simplex" class="l-page">
  <iframe src="{{ 'assets/html/2027-04-30-aether-in-language-diffusion/simplex-denoiser.html' | relative_url }}" title="Interactive figure: the optimal denoiser of a one-hot token lies on the simplex" width="100%" height="473" style="border: 0;" loading="lazy"></iframe>
</div>

**Figure 2.** **Denoising as classification.** When vocabulary embeddings are used, the ideal denoiser outputs the denoising probability-weighted average of the embeddings, a point inside the triangle.



This brings two practical benefits over direct regression of velocity or noise. First, the per-example velocity and noise targets contain dense Gaussian components across the ambient coordinates, which can be difficult to predict directly when the state dimension far exceeds the network’s hidden width, as with one-hot vectors<d-cite key="lee2026flow"></d-cite>. Second, predicting posteriors through a softmax head lets us train with cross-entropy instead of squared error. While cross-entropy and squared error on softmax probabilities ($$\mathcal{L}_{\mathrm{SE}} = \lVert \boldsymbol{p} - \boldsymbol{y} \rVert_2^2$$) are both minimized by the true posterior<d-cite key="gneiting2007strictly,banerjee2005optimality"></d-cite>, their gradients w.r.t. the logits $$\boldsymbol{z}$$ disagree: with probabilities $$\boldsymbol{p} = \operatorname{softmax}(\boldsymbol{z})$$ and one-hot label $$\boldsymbol{y}$$,

$$
\nabla_{\boldsymbol{z}}\, \mathcal{L}_{\mathrm{CE}} = \boldsymbol{p} - \boldsymbol{y}, \qquad \nabla_{\boldsymbol{z}}\, \mathcal{L}_{\mathrm{SE}} = 2\,\big(\operatorname{diag}(\boldsymbol{p}) - \boldsymbol{p}\boldsymbol{p}^{\top}\big)\,(\boldsymbol{p} - \boldsymbol{y}).
$$

The extra factor in the squared-error gradient is the softmax Jacobian, which can strongly attenuate the learning signal for a correct token assigned low probability<d-cite key="golik2013cross"></d-cite>. At uniform initialization, $$p_k = 1/V$$ for every $$k$$, the relationship is exact:

$$
\nabla_{\boldsymbol{z}} \mathcal{L}_{\mathrm{SE}} = \frac{2}{V}\,\nabla_{\boldsymbol{z}} \mathcal{L}_{\mathrm{CE}}.
$$

For a vocabulary of 50,000 tokens, the squared-error logit gradient is initially 25,000 times smaller than the cross-entropy gradient ([Figure 3](#fig-loss)).

<div id="fig-loss" class="l-page">
  <iframe src="{{ 'assets/html/2027-04-30-aether-in-language-diffusion/loss-landscape.html' | relative_url }}" title="Interactive figure: cross-entropy and squared error on a softmax output" width="100%" height="481" style="border: 0;" loading="lazy"></iframe>
</div>

**Figure 3.** **Gradients of denoising cross-entropy and squared error.** From a uniform guess over $$V$$ tokens, cross-entropy pushes the correct token at full strength while squared error is much weaker.



Denoiser prediction therefore offers a structural advantage when the representation admits categorical prediction. For learned encoder-decoder representations, where the clean target need not be a single vocabulary vector, the denoiser is often trained by regression and cross-entropy moves to the decoder. Even then, predicting the noise-free representations instead of noise or velocity can still help, especially when the denoiser shares parameters with the decoder<d-cite key="hu2026elf"></d-cite>.

The representation shapes not only what the model learns to predict, but also how information is destroyed and recovered along the trajectory.

<div id="schedule"></div>

### 3. No token is “coarse” or “fine”

In image diffusion, fine textures tend to disappear at lower noise levels than global layout, so different noise levels reveal different scales of structure. This behavior is related to the power-law spectrum of natural images<d-cite key="dieleman2024spectral"></d-cite>. Language also has structure at multiple scales, from syntax to semantics, but an individual categorical token has no canonical coarse-to-fine geometry. How its information disappears under Gaussian noise therefore depends crucially on the chosen representation.

This is clearest with one-hot vectors. Given $$\boldsymbol{x}_t = (1-t)\,\boldsymbol{x}_0 + t\,\boldsymbol{e}_k$$ with noise $$\boldsymbol{x}_0 \sim \mathcal{N}(0, \sigma^2 I)$$, the true token $$k$$ can be recovered by argmax from $$\boldsymbol{x}_t$$ with probability

$$
\mathbb{P}\big(\operatorname*{arg\,max}_j\, x_t^j = k\big) = \int \varphi(z)\, \Phi(z + a)^{V-1}\, \mathrm{d}z, \qquad a = \frac{t}{(1-t)\,\sigma},
$$

where $$\varphi$$ and $$\Phi$$ are the PDF and CDF of a standard normal. The signal coordinate competes against the largest of $$V-1$$ noise coordinates, which concentrates near $$\sqrt{2 \ln V}$$. As $$a$$ crosses this threshold, the probability of recovering the token increases sharply<d-cite key="lee2026flow,pynadath2025candi"></d-cite>. For large $$V$$, the transition becomes narrow relative to its location in signal-to-noise ratio. This motivates concentrating training and sampling around informative noise levels, using schedules that are either hand-tuned<d-cite key="lee2026flow,potaptchik2026discrete"></d-cite> or adapted online from training losses<d-cite key="dieleman2022continuous,chen2026langflow,gulrajani2023likelihood"></d-cite>, rather than allocating training examples and sampling steps uniformly in interpolation time ([Figure 4](#fig-cliff)).

<div id="fig-cliff" class="l-page">
  <iframe src="{{ 'assets/html/2027-04-30-aether-in-language-diffusion/token-cliff.html' | relative_url }}" title="Interactive figure: decoding accuracy of a noised one-hot token during sampling, under a linear noise schedule or one adapted to the vocabulary size" width="100%" height="449" style="border: 0;" loading="lazy"></iframe>
</div>

**Figure 4.** **Decoding a one-hot token during sampling.** Under a linear noise schedule, the token is decided within a few steps. A schedule adapted to the vocabulary size spreads it evenly across the steps.



Although this sharp transition might look specific to one-hot vectors, related behavior has been observed in learned vocabulary embeddings encouraged to separate by normalization and cross-entropy<d-cite key="davis2026design"></d-cite>, suggesting that learning a representation alone need not eliminate the information cliff.

<div id="order"></div>

### 4. Denoising tokens at different speeds

In an image model, sharing a single noise level across all pixels is a common and effective default. When image models do use asynchronous generation, they typically apply it at the representation level, for instance co-denoising semantic latents and pixel textures at different speeds<d-cite key="baade2026latent,qian2026learning"></d-cite>. In text, by contrast, asynchrony plays a much larger role and operates at finer granularity, the token level, where the difficulty or informativeness of predicting a position depends heavily on which other tokens are already resolved. A closing bracket is far easier to predict once its opening bracket is fixed, and a final answer can become easier to predict once the relevant reasoning is available.

If tokens depend asymmetrically on each other, why denoise them all at the same pace? We can extend the interpolant directly by giving each token position its own time variable:

$$
\boldsymbol{x}^\ell_{\boldsymbol{\tau}} = (1-\tau^\ell)\,\boldsymbol{x}_0^\ell + \tau^\ell\,\boldsymbol{x}_1^\ell, \qquad \boldsymbol{\tau} \in [0,1]^L,
$$

where $$\tau^\ell = 1$$ represents a clean token<d-cite key="wu2023ar,chen2024diffusion"></d-cite>. During sampling, we can follow a vector-valued schedule $$\boldsymbol{\tau}(t)$$ that moves all $$L$$ time coordinates from zero to one along a chosen path in $$[0,1]^L$$, encoding a generation order directly into the flow. The standard shared time is the diagonal path where all positions move together. Left-to-right generation corresponds to advancing one position at a time, while blockwise generation lies between these two extremes.

With exact conditional denoisers and exact integration of the corresponding probability flow, different fixed, admissible paths recover the same target joint distribution. For a finite neural network, however, generation order matters because some denoising subproblems are much harder to learn than others. Resolving easier tokens first simplifies the remaining predictions and improves sample quality, as is well known in masked diffusion<d-cite key="papadopoulos2024arrows,kim2025train"></d-cite>. [Figure 5](#fig-clocks) illustrates this with a rhyming couplet: resolving the rhyme word first provides a useful constraint on the rest of the line.

<div id="fig-clocks" class="l-page">
  <iframe src="{{ 'assets/html/2027-04-30-aether-in-language-diffusion/clocks.html' | relative_url }}" title="Interactive figure: sampling the second line of a rhyming couplet with a shared time, or with the rhyme word decided first or last" width="100%" height="379" style="border: 0;" loading="lazy"></iframe>
</div>

**Figure 5.** **Generation order on a rhyming couplet.** With three network calls, deciding the rhyme word first always yields a valid line, while deciding it last often does not. Example adapted from<d-cite key="lee2026asynchronous"></d-cite>.



Because each position carries its own continuous time, its representation can remain open to revision until the sampler commits it to a clean token. Existing methods choose this schedule either in advance or dynamically during sampling. Fixed schedules prescribe a predetermined order, such as left to right or block by block<d-cite key="han2023ssd,wu2023ar,schiff2026clock,chavan2026large,yang2026large"></d-cite>. State-adaptive schedules let the model decide on the fly, either by adjusting each position’s continuous time based on confidence or entropy<d-cite key="lee2026asynchronous,bansal2026token,rekesh2026inverseconfidence"></d-cite>, or by progressively committing confident tokens into clean context while continuing to denoise or renoise the rest<d-cite key="agarwal2026posterior,tang2026discrete,azangulov2026masked"></d-cite>. Compressing these models into few-step generators has an intriguing implication: the distilled model would internalize the generation order of the asynchronous schedule directly into its hidden computations<d-cite key="lee2026asynchronous,bansal2026token"></d-cite>.

While blockwise schedules have already been scaled to multi-billion-parameter models<d-cite key="chavan2026large,yang2026large"></d-cite>, dynamic and arbitrary-order continuous schedules have so far been tested mostly on smaller benchmarks<d-cite key="lee2026asynchronous,bansal2026token,rekesh2026inverseconfidence,agarwal2026posterior,tang2026discrete,azangulov2026masked"></d-cite>, and most adaptive methods still rely on hand-crafted heuristics such as confidence or entropy. Whether the asynchronous schedule itself can be learned directly to discover effective generation orders for general language modeling remains an open question.

Asynchronous generation is one way to make iterative prediction easier in continuous language modeling. Another is to let the model refine its own previous predictions.

<div id="self-conditioning"></div>

### 5. Recycling and looping

In image diffusion, recycling denoising predictions or hidden states across iterations has recently become an active area of research<d-cite key="ahn2026correction,lin2026fewstep,chng2026looped,paul2026elt"></d-cite>, largely aimed at parameter efficiency, mitigating exposure bias, or reducing reliance on fixed noise schedules. In continuous language models, reusing the prediction from the previous step is already standard practice in the form of **self-conditioning**, where it produces large, reliable gains<d-cite key="yang2026continuous"></d-cite>, making it a common ingredient in effective continuous language models.

Self-conditioning passes the previous step’s denoising estimate into the network as a second input<d-cite key="dieleman2022continuous,chen2022analog,strudel2022self"></d-cite>. During training, one common strategy is to supply, with some probability, a stop-gradient estimate from a first pass at the same noisy state:

$$
\hat{\boldsymbol{x}}_1 = D_t^\theta(\boldsymbol{x}_t, \boldsymbol{z}), \qquad \boldsymbol{z} = \begin{cases} \operatorname{sg}\!\big(D_t^\theta(\boldsymbol{x}_t, \varnothing)\big) & \text{with probability } \tfrac12, \\ \varnothing & \text{otherwise.} \end{cases}
$$

The network learns to predict the clean sequence both with and without its own preliminary estimate. Here, stop-gradient means that the second-pass loss does not backpropagate through the first prediction. During sampling, $$\boldsymbol{z}$$ is taken directly from the previous step’s denoising prediction, recycling it without increasing network evaluations.

Self-conditioning can be viewed as fixed-point iteration. Because $$\boldsymbol{z}$$ is computed from $$\boldsymbol{x}_t$$ alone during training, it adds no new information about $$\boldsymbol{x}_1$$, so the Bayes-optimal target remains the ideal denoiser $$D_t^\star(\boldsymbol{x}_t)$$ on the training distribution of $$\boldsymbol{z}$$. Feeding $$D_t^\star(\boldsymbol{x}_t)$$ back in would ideally return $$D_t^\star(\boldsymbol{x}_t)$$ itself, which makes $$D_t^\star(\boldsymbol{x}_t)$$ a desired fixed point of the map $$\boldsymbol{z} \mapsto D_t^\theta(\boldsymbol{x}_t, \boldsymbol{z})$$. A finite network $$D_t^\theta$$ may not accurately approximate $$D_t^\star(\boldsymbol{x}_t)$$ in a single forward pass, so feeding its estimate back in can be viewed as an iteration intended to improve that approximation<d-cite key="gulrajani2023likelihood,yoo2026self"></d-cite>:

$$
\boldsymbol{z}^{(i+1)} = D_t^\theta\big(\boldsymbol{x}_t, \boldsymbol{z}^{(i)}\big).
$$

Standard self-conditioned sampling performs just one such update at each diffusion timestep, using the previous step’s estimate as a potentially better initialization (“warm-start” sampling). Notably, similar improvements have been observed without recycling across timesteps at all, by looping self-conditioning at each fixed $$t$$ (“cold-start” sampling, [Figure 6](#fig-selfcond))<d-cite key="yoo2026self"></d-cite>.

<div id="fig-selfcond" class="l-page">
  <iframe src="{{ 'assets/html/2027-04-30-aether-in-language-diffusion/self-conditioning.html' | relative_url }}" title="Figure: standard sampling, self-conditioning across steps, and fixed-point iteration within each step" width="100%" height="434" style="border: 0;" loading="lazy"></iframe>
</div>

**Figure 6.** **Self-conditioned sampling.** Self-conditioned training allows improved sampling by recycling the denoising estimate across diffusion timesteps (warm start) or by looping the denoiser at each $$t$$ (cold start).



Compressing the loop into a single forward pass can yield a model without self-conditioning that approaches the self-conditioned model’s quality, which becomes especially useful for one- and few-step generation in [Section 6](#few-step)<d-cite key="yoo2026self"></d-cite>.

Another view treats self-conditioning as correcting a train–inference mismatch. During training, $$\boldsymbol{x}_t$$ is always a noisy version of a single clean token, whereas during sampling, $$\boldsymbol{x}_t$$ is built from the model’s own predictions, which blend multiple candidate tokens together. Self-conditioning exposes the model to those mixed states during training. Consistent with this view, training directly on mixtures of tokens can recover much of the same gain without a second forward pass<d-cite key="davis2026design"></d-cite>.

Self-conditioning can also serve as a guidance signal<d-cite key="hu2026elf"></d-cite> because the network is already trained both with and without $$\boldsymbol{z}$$, in the spirit of classifier-free guidance and autoguidance in images ([Section 7](#guidance)):

$$
D_t^{\mathrm{g}}(\boldsymbol{x}_t, \boldsymbol{z}) = D_t^\theta(\boldsymbol{x}_t, \varnothing) + \omega\,\big[D_t^\theta(\boldsymbol{x}_t, \boldsymbol{z}) - D_t^\theta(\boldsymbol{x}_t, \varnothing)\big],
$$

where $$\omega$$ controls the guidance strength.

Self-conditioning is simple and effective, and its benefits hold up in large-scale continuous language models<d-cite key="chavan2026large,yang2026large"></d-cite>. Even with productive efforts to understand it, however, key questions remain open, in particular why it seems to yield much larger gains on text than in other domains.

<div id="few-step"></div>

### 6. Compressing the flow into few-step generators

Parallel language modeling only pays off in latency if generation takes a few steps rather than dozens. This is challenging to achieve with naive large Euler steps: $$D_s(\boldsymbol{x}_s)$$ averages over many plausible sequences by definition, so stepping straight toward it produces an incoherent mean ([Figure 7](#fig-flowmap)). Because continuous flows trace a deterministic ODE, however, we can port the flow map framework from image diffusion<d-cite key="boffi2025build,boffi2024flow"></d-cite>, learning a direct jump across any time interval, and adapt it using the tools from the previous sections.

<div id="fig-flowmap" class="l-page">
  <iframe src="{{ 'assets/html/2027-04-30-aether-in-language-diffusion/flow-map.html' | relative_url }}" title="Interactive figure: Euler steps and flow-map jumps on a two-token language at the same number of network calls" width="100%" height="467" style="border: 0;" loading="lazy"></iframe>
</div>

**Figure 7.** **One-step generation.** The x- and y-axes are the first and second tokens. A single Euler step sends every sample to the same blend, while the flow map produces the correct distribution.



A flow map $$X_{s,t}(\boldsymbol{x}_s)$$ transports a state from time $$s$$ directly to its ODE position at time $$t$$, and can be trained via three equivalent distillation conditions<d-cite key="boffi2025build"></d-cite>: Eulerian (matching the PDE derivative in $$s$$ and $$\boldsymbol{x}_s$$)<d-cite key="geng2025mean"></d-cite>, Lagrangian (matching the time derivative in $$t$$)<d-cite key="boffi2024flow"></d-cite>, or semigroup (composing finite jumps, $$X_{u,t} \circ X_{s,u} = X_{s,t}$$)<d-cite key="frans2025one"></d-cite>. In images, these objectives regress velocities or states under squared error, with Eulerian methods currently performing best empirically<d-cite key="geng2025mean,geng2026improved"></d-cite>. In categorical text, semigroup distillation is used more widely<d-cite key="lee2026flow,chavan2026large"></d-cite>, where we preserve [Section 2](#target)’s classification advantage by expressing the flow map through a two-time denoiser $$\delta_{s,t}$$ (with $$\delta_{s,s} = D_s$$)<d-cite key="roos2026categorical,lee2026flow,potaptchik2026discrete"></d-cite>:

$$
X_{s,t}(\boldsymbol{x}) = \frac{1-t}{1-s}\,\boldsymbol{x} + \frac{t-s}{1-s}\,\delta_{s,t}(\boldsymbol{x}), \qquad \delta_{s,t}(\boldsymbol{x}) = \int_s^t w_{s,t}(u)\, D_u\big(X_{s,u}(\boldsymbol{x})\big)\,\mathrm{d}u.
$$

The weights $$w_{s,t}(u)$$ are positive and integrate to one. Because $$\delta_{s,t}(\boldsymbol{x})$$ averages the instantaneous denoiser along the trajectory from $$s$$ to $$t$$, it stays on the probability simplex $$\Delta^{V-1}$$ for one-hot data, and the same can be shown for any vocabulary embeddings<d-cite key="chavan2026large"></d-cite>. Under the semigroup condition, each long jump is supervised against a convex mixture of two shorter ones,

$$
\bar\delta_{s,t} = \gamma\,\delta_{s,u}(\boldsymbol{x}_s) + (1-\gamma)\,\delta_{u,t}\big(X_{s,u}(\boldsymbol{x}_s)\big), \qquad \gamma = \frac{(1-t)(u-s)}{(1-u)(t-s)} \in [0,1],
$$

which also remains on $$\Delta^{V-1}$$. Both diagonal denoising ($$s=t$$) and long-jump distillation ($$s<u<t$$) can therefore train directly with cross entropy ([Section 2](#target))<d-cite key="lee2026flow"></d-cite>. In practice, distilling a strong self-conditioned flow also requires removing cross-step feedback first, for example, by compressing the cold-start loop of [Section 5](#self-conditioning) into a single forward pass<d-cite key="yoo2026self"></d-cite>.

On standard benchmarks, few-step language models based on flow maps outperform competing methods such as discrete diffusion as the step budget shrinks<d-cite key="lee2026flow,potaptchik2026discrete,tang2026discrete"></d-cite>, and they have been scaled to multi-billion parameters<d-cite key="chavan2026large,yang2026large,davis2026scaling"></d-cite>. Yet [Figure 8](#fig-onestep) shows that there’s still a lot of work left to do. Starting from the same initial noise $$\boldsymbol{x}_0$$, an image flow map such as a shortcut model<d-cite key="frans2025one"></d-cite> produces a one-step sample that closely mirrors the many-step ODE output in layout and subject, differing mainly in fine detail. For a text flow map on OpenWebText<d-cite key="lee2026flow"></d-cite>, one-step and many-step outputs from the same noise still exhibit nontrivial differences.

<div id="fig-onestep" class="l-page">
  <iframe src="{{ 'assets/html/2027-04-30-aether-in-language-diffusion/one-step.html' | relative_url }}" title="Figure: samples from the same noise at different numbers of steps, for an image flow map (shortcut model on ImageNet) and a text flow map (FMLM on OpenWebText)" width="100%" height="711" style="border: 0;" loading="lazy"></iframe>
</div>

**Figure 8.** **A comparison of flow maps for images and text.** Both models are trained with the semigroup condition. Images are from<d-cite key="frans2025one"></d-cite> and text from<d-cite key="lee2026flow"></d-cite>.



<div id="guidance"></div>

### 7. Controlling through gradients

Guidance is a significant reason why image diffusion works so well, allowing it to scale to high resolutions and precisely follow textual prompts. It is also one of the original drivers of the continuous LM paradigm before the “winter” where discrete LMs dominated. In image diffusion, the widely successful classifier-free guidance extrapolates from a weak prediction $$f^{\mathrm{w}}$$ (unconditional model, $$f(\boldsymbol{x}, t;\varnothing)$$) toward a strong prediction $$f^{\mathrm{s}}$$ (conditional model on image class $$c$$, $$f(\boldsymbol{x}, t;c)$$),

$$
f^{\mathrm{g}}(\boldsymbol{x}, t) = f^{\mathrm{w}}(\boldsymbol{x}, t) + \omega\,\big[f^{\mathrm{s}}(\boldsymbol{x}, t) - f^{\mathrm{w}}(\boldsymbol{x}, t)\big],
$$

where the weak prediction drops the condition<d-cite key="ho2022classifier"></d-cite> or comes from a weaker model<d-cite key="karras2024guiding"></d-cite>. In text, the weaker model can either be the model's own prediction without self-conditioning<d-cite key="hu2026elf"></d-cite> or a small head trained on an intermediate hidden state of the model<d-cite key="dilip2026guide"></d-cite>. Classifier guidance in image diffusion, in contrast, operates at inference by adding the gradient of a classifier or a reward to the update<d-cite key="dhariwal2021diffusion"></d-cite>.

$$
f^{\mathrm{g}}(\boldsymbol{x}, t) = f^{\mathrm{w}}(\boldsymbol{x}, t) + \omega \nabla _{\boldsymbol{x}}\log p(y\mid \boldsymbol{x}),
$$

Both methods steer generation toward the condition. For ideal scores at a fixed noise level, the guidance direction corresponds to a sharpened density, but standard guided samplers need not produce that distribution at the end<d-cite key="bradley2025classifier"></d-cite><d-footnote>Read more about guidance in Sander Dieleman’s excellent blog post <a href="https://sander.ai/2022/05/26/guidance.html">“Guidance: a cheat code for diffusion models”</a>.</d-footnote>.

This reveals a clear advantage of continuous LMs: by generating text in continuous space, classifier-free guidance and gradient-based guidance can be directly applied to text generation with little adaptation. In contrast, the gradient terms required to guide discrete LMs are usually undefined or intractable, leading to elaborate methods that engineer guidance in discrete space, such as scoring finite token edits, reweighting categorical logits, or selecting and reinforcing with sampled candidates<d-cite key="nisonoff2025unlocking,schiff2025simple,li2024svdd"></d-cite>.

Finally, sequence-level rewards usually depend on the global sequence context accounting for cross-token correlations. Guidance on continuous LMs acts jointly on the full sequence while preserving these global dependencies, whereas guidance in discrete LMs typically applies guidance independently across tokens, losing information and alignment with globally-defined rewards. [Figure 9](#fig-guidance) illustrates the failure in a two-word language where neither word alone predicts the reward.


<div id="fig-guidance" class="l-page">
  <iframe src="{{ 'assets/html/2027-04-30-aether-in-language-diffusion/guidance.html' | relative_url }}" title="Interactive figure: reward guidance on a two-word language where sentiment depends on both words" width="100%" height="611" style="border: 0;" loading="lazy"></iframe>
</div>

**Figure 9.** **Guidance on global rewards.** In this toy example, sentiment depends on both words. Joint guidance raises the positive share to 88% at reward weight 2, while reweighting each word independently leaves it at 50%.





<div id="evaluation"></div>

### 8. What counts as good text?

Image models are evaluated with FID<d-cite key="heusel2017gans"></d-cite>, a distance between generated and real images in a feature space. Text has no agreed upon metric that reliably establishes the performance of a model. The standard metric is *generative perplexity (gPPL)*, which scores how likely generated sequences are under a reference autoregressive model, usually GPT-2 Large<d-cite key="lou2023discrete,sahoo2024simple"></d-cite>,

$$
\mathrm{gPPL}(q) = \exp\Big(\mathbb{E}_{w \sim q}\Big[-\frac{1}{L}\sum_{\ell=1}^{L} \log p_{\mathrm{ref}}\big(w^\ell \mid w^{<\ell}\big)\Big]\Big)
$$

It is reported together with the average unigram entropy of the samples, since repeating a single word can yield deceivingly low gPPL.

However, predictability under the reference model does not always mean better quality. It can also mean lower diversity, either at a token level or at a sentence or subsequence level. For context, perplexity and entropy are two terms of one divergence<d-cite key="pynadath2026generative"></d-cite>,

$$
\frac{1}{L}\,\mathrm{KL}\big(q \,\|\, p_{\mathrm{ref}}\big) = \log \mathrm{gPPL}(q) - \frac{1}{L}\,H(q),
$$

where $$H(q)$$ is the entropy of the sampler’s own distribution, for which the unigram entropy is a stand-in. A sampler can lower perplexity at the cost of token diversity by repeating one sentence ([Figure 10](#fig-frontier)).


<div id="fig-frontier"></div>

The reference gives the first sentence a 50% chance and each other sentence a 25% chance. Scores use the full distributions, with each word and period counted as a token.

| Sampler | Example outputs | gPPL | Mean unigram entropy (nats) |
| --- | --- | ---: | ---: |
| Sample from the reference | The dog chased the cat.<br>The cat climbed onto a roof.<br>The dog barked from the yard. | 1.17 | 1.70 |
| Repeat the most likely sentence | The dog chased the cat.<br>The dog chased the cat.<br>The dog chased the cat. | 1.12 | 1.56 |

> **Figure 10.** **Low perplexity can hide repetition.** Repeating the most likely sentence lowers both perplexity and unigram entropy.

There have been many efforts to address the limitations of evaluating continuous LMs. The first is to compare curves, not points. A *generative frontier* traces one method across its sampling hyperparameters, such as the temperature, the number of steps and the injected noise, and methods are compared curve against curve or at matched entropy<d-cite key="pynadath2025candi,pynadath2026generative"></d-cite>. [Explore how temperature changes the ranking]({{ 'assets/html/2027-04-30-aether-in-language-diffusion/frontier.html' | relative_url }}).



However, even these frontiers have their blind spots. Samplers with no trained parameters, which favor frequent tokens and insert periodic repeats, templates or copies, can reach state-of-the-art generative perplexity with an entropy close to that of the data while producing incoherent text<d-cite key="franca2026hacking"></d-cite>. A generator that repeatedly emits a single coherent sequence can produce similarly favorable scores<d-cite key="kornhardt2026sol"></d-cite>.

This brings us back to the question FID asks for images. For text, the challenge is choosing sequence features that capture both coherence and diversity. MAUVE<d-cite key="pillutla2021mauve"></d-cite>, the gradient-moment distance<d-cite key="hoogeboom2026beyond"></d-cite>, the energy distance<d-cite key="szekely2013energy"></d-cite> and SOL<d-cite key="kornhardt2026sol"></d-cite> compare generated and real text through features of the whole sequence, usually taken from a reference model, and experiments show that several such metrics penalize parameter-free samplers<d-cite key="franca2026hacking"></d-cite>. The third approach is to evaluate the performance of text-based generators on downstream tasks, such as generated programs that are executed like in TinyGSM<d-cite key="liu2023tinygsm,kim2026stop"></d-cite> or puzzles with globally consistent solutions like Sudoku.

Metrics should detect failures of coherence and diversity and yield rankings that agree with human judgments and task outcomes across sampling settings.

## Part III: Open problems

**Scale.** Most continuous language models trained from scratch are at or below about 3B parameters<d-cite key="guo2026continuous,yang2026continuous,davis2026scaling,draxler2026parallel2"></d-cite>. FLUNG reaches 8B on roughly 1T text tokens<d-cite key="abdessaied2026towards"></d-cite>, and LCM scales to 7B in a sentence-embedding space<d-cite key="barrault2024large"></d-cite>. The models near 10B were adapted from pretrained autoregressive or masked models, most of them with a small fraction of the training tokens<d-cite key="chavan2026large,yang2026large,tae2025tess2,han2024david,yu2026dsl,jia2026llaco"></d-cite> ([Figure 11](#fig-scale)). The reputation of continuous models as hard to scale goes back to one number: Plaid needed about $$64\times$$ the training compute of an autoregressive model to reach the same likelihood<d-cite key="gulrajani2023likelihood"></d-cite>. With a modern architecture and self-conditioning, RePlaid brings this to about $$20\times$$ and finds the same scaling rate as discrete diffusion<d-cite key="yang2026continuous"></d-cite>. Beyond the compute range of that study there is no controlled comparison: these models differ in data, initialization and objective.

<div id="fig-scale" class="l-page">
  <iframe src="{{ 'assets/html/2027-04-30-aether-in-language-diffusion/scale-map.html' | relative_url }}" title="Interactive figure: parameters and training tokens of large continuous language models, trained from scratch or adapted" width="100%" height="630" style="border: 0;" loading="lazy"></iframe>
</div>

**Figure 11.** **Current status of scaling.** Models trained from scratch mostly sit near 1–3B parameters, with FLUNG at 8B<d-cite key="abdessaied2026towards"></d-cite>. Adapted models reach 13B, but their token counts exclude pretraining.



**Vocabulary size.** One-hot flows carry a state of $$L \times V$$ numbers and layers that are $$V$$ wide, which already calls for memory-efficient losses at 1.7B parameters<d-cite key="davis2026scaling"></d-cite>. Bits and digits shrink the state<d-cite key="batzolis2026cobit,jo2026continuous"></d-cite>, and so do embeddings, but embeddings bring back the decoding error of [Section 1](#representation): a small error in a generated vector can change the token<d-cite key="du2026continuous"></d-cite>.

**Variable length and prompting.** Most models generate a fixed number of positions. Length is handled by padding, by predicting it in advance, or by inserting positions during generation<d-cite key="mahabadi2024tess,gao2022empowering,tang2026expanding"></d-cite>. Prompts are another gap. Keeping a random prefix clean during training turns out to be essential for prompted completion<d-cite key="davis2026scaling"></d-cite>, and reusing the computation for a prompt or a finished prefix across denoising steps has so far been shown only for blockwise models<d-cite key="guo2026continuous,schiff2026clock,chavan2026large"></d-cite>.

**Where should we use autoregression?** A model can move left to right across blocks while refining all the tokens in a block together. Lafa does this in token embedding space and can also use its next-token predictor to check its own drafts<d-cite key="chavan2026large"></d-cite>. How much text should the flow try to settle at once? Larger blocks give it more room to revise related tokens together, but each draft may be harder to get right. The answer may depend on how we represent the tokens ([Section 1](#representation)). To find out, we need to vary the representation and block size together and compare quality and latency at the same training budget.

**Post-training.** Supervised fine-tuning can reuse the pretraining loss. Reinforcement learning cannot be reused as easily, because the usual methods need likelihood ratios that are cheap for autoregressive models and costly for continuous generators<d-cite key="schulman2017proximal"></d-cite>. The current proposals learn likelihoods alongside sampling<d-cite key="ai2026joint,ouyang2026few"></d-cite>, use stochastic samplers with tractable transitions<d-cite key="liu2026flow,li2026flowmap"></d-cite>, or differentiate the reward through a flow map<d-cite key="mammadov2026wtf,han2026backpropagating"></d-cite>. Instruction tuning and instruction-following evaluations exist for a few adapted models<d-cite key="chavan2026large,yang2026large,azangulov2026masked,tae2025tess2"></d-cite>.

**Reasoning.** Flows that feed their own predictions or hidden states back recurrently improve on recurrent reasoners on Sudoku, mazes and ARC-AGI<d-cite key="helbling2026flow,suleymanzade2026thinking"></d-cite>. On puzzles with several valid solutions, where deterministic reasoners lose accuracy<d-cite key="baek2026generative"></d-cite>, they gain in both correctness and coverage<d-cite key="suleymanzade2026thinking"></d-cite>. Whether this carries over to open-ended math and code is unknown. The continuous language models evaluated there are competitive with masked diffusion and small autoregressive models<d-cite key="chavan2026large,yang2026large,li2026elf"></d-cite>, but the comparisons do not isolate what revision contributes.

**What should a few-step model learn from its teacher?** A flow map ([Section 6](#few-step)) learns where a long stretch of the teacher’s path would take a noisy sequence<d-cite key="lee2026flow"></d-cite>. Distribution matching asks whether, over many draws, the student produces the same mix of outputs as the teacher<d-cite key="vankiem2026distribution"></d-cite>. If you only have a few calls to the model, which objective gives you text that hangs together without repeating itself? We would want to compare both with the same teacher and the same sampling budget, using measures of both coherence and diversity ([Section 8](#evaluation)).

We started with a recipe that works for images. What we need now is a unified recipe for training and adapting continuous flow language models at scale. The representation determines what the denoiser has to predict and what a noise schedule can reveal. Self-conditioning and generation order shape how the model revises its guesses, and those choices affect what we can distill into a few steps and still steer with guidance. So far, most of these choices have been tested one at a time, often on small models. The next test is whether they work together in a model we can pretrain, adapt to new tasks, and run in a few steps while preserving the quality and diversity of its text.

## Outlook

Just as the mathematics of electromagnetism eventually reached beyond the mechanical intuitions that inspired it, continuous language modeling may lead us towards principles that extend beyond language itself. Having successfully transferred ideas from other modalities to language, perhaps it is now time to ask what continuous generative modeling more broadly can learn from language.
