---
layout: distill
title: Understanding the Local Learning Coefficient and How It Tracks the Way Neural Networks Learn
description: We explain the local learning coefficient, a measure of the effective number of parameters of a model that accounts for the geometry of the neural network loss landscape, and how it is estimated in practice. Using small models where the true value is known, we illustrate why its absolute value should be read with caution, while the timing of its changes during training is robust with respect to the sampler. We then explain how this makes it useful for gaining insights into how a model learns, introducing the idea of developmental interpretability.

date: 2027-04-30
future: true
htmlwidgets: true
hidden: true

authors:
  - name: Anonymous

bibliography: 2027-04-30-understanding-local-learning-coefficient.bib

toc:
  - name: Motivation
  - name: Introducing the Estimator
  - name: Experiments - realization about critical points
    subsections:
      - name: Checking against a regular model
      - name: Counting effective parameters
      - name: The LLC over training
  - name: Developmental Interpretability
  - name: Final Words
---

## Motivation 

Classical learning theory predicts that models with many parameters overfit. Yet deep neural networks, which have a lot of parameters that determine the function they approximate, generalize surprisingly well. One proposed explanation is that while a network has multiple choices of functions that fit the training data very well, it has a bias towards choosing simpler ones, in the spirit of one of the most fundamental principles, Occam's razor.

This suggests the need for us to find and analyse the *effective* number of parameters of a neural network, rather than just the number of parameters alone. We hope that this measure of complexity will guide our understanding of how deep neural networks learn.

Classical measures of complexity either assume that the Hessian at a solution is positive definite <d-cite key="schwarz1978estimating,mackay1992practical"></d-cite>, or summarise the geometry of a solution by its curvature, through the spectrum of the Hessian or related notions of sharpness <d-cite key="hochreiter1997flat,keskar2017large,maddox2020rethinking"></d-cite>. However, in a trained network, most of the Hessian's eigenvalues are near zero <d-cite key="sagun2016eigenvalues"></d-cite>, and the geometry differs wildly from what the classical theory assumes. Hence, our measure must consider the actual geometry of the loss landscape in order to be meaningful.

Let us understand this problem in a little more detail. Estimating the geometry by the Hessian, while assuming it to be positive definite, is the same as approximating the loss landscape near the minimum by a quadratic <d-cite key="jarviniemi2024dialogue"></d-cite>. This is what is different in the neural networks that we deal with, where there are actually many parameter vectors that lead to the same minimum loss. Hence, instead of a point, the set of minima is a curved set. Models with this property are called singular: at their minima the Hessian is degenerate (it has zero eigenvalues) rather than positive definite, and as it turns out, neural networks are highly singular models, since the same function can be computed by continuously different weights, for example by scaling one ReLU layer up and the next one down, or by changing the outgoing weights of a dead neuron. Our notion of complexity must capture singularity.

A two-parameter example makes this concrete. Take the model $$y = abx$$ with parameters $$a$$ and $$b$$. If the true relationship is $$y = cx$$ with $$c \neq 0$$, every pair with $$ab = c$$ fits perfectly, so the minima form a smooth curve rather than a point. If instead $$c = 0$$, the loss behaves like $$a^2b^2$$ near the origin, and the minima are the two axes $$a = 0$$ and $$b = 0$$, which cross at the origin. There the Hessian is exactly zero, so the quadratic approximation sees no curvature at all, even though the loss rises steeply away from both valleys.


<div class="l-page">
  {% include figure.liquid path="assets/img/2027-04-30-understanding-local-learning-coefficient/sketch_fig1_landscape.png" class="img-fluid" %}
</div>
<div class="caption">
  Left: a loss landscape whose minimum is singular. Right: zooming in on the minimum, where the loss looks like \(a^2b^2\). The minima form two valleys that cross at a single point (white). The violet bowl is the quadratic minimum that the classical theory assumes: it rises in every direction, while the true loss stays flat along both valleys.
</div>

## Introducing the Estimator

We will introduce a local measure of complexity, which is more useful than a global one because of how rich the geometry of a neural network really is. We focus in particular on the geometry near a local minimum, as that is near where training ends up, and we are interested in the geometry of such a solution. There is a natural notion of complexity in this case: the number of bits required to specify the minimum with an $$\epsilon$$ tolerance on the loss. Since we have to take the geometry of the landscape into account, we consider the specification of a neighborhood around the minimum instead.

Here $$L$$ is the population loss, the expected loss on new data, and later $$L_n$$ will denote its empirical estimate on $$n$$ training samples. We define

$$
V(\epsilon) = \int_{\{w \in B(w^*) \,\mid\, L(w) - L(w^*) \leq \epsilon\}} dw
$$

Then, for an $$\epsilon$$ tolerance, the minimal number of bits required for the specification is

$$
-\log_2\left(\frac{V(\epsilon)}{\mathrm{Vol}(B(w^*))}\right)
$$

But to have any understanding of this ratio, we must see how the volume scales.

Classically, when we approximate the geometry around the minimum by a quadratic, the level sets are ellipsoids, and hence the volume scales as $$V(\epsilon) \approx c\,\epsilon^{d/2}$$, which in the Bayesian picture gives the classical $$\tfrac{d}{2}\log n$$ term of the free energy <d-cite key="agrawal2026slt3,agrawal2026sltseq"></d-cite>. Since the exponent is $$d/2$$ for every minimum, this measure of complexity fails to distinguish one minimum from another.

Singular learning theory <d-cite key="watanabe2009algebraic,lau2023llc"></d-cite> gives the correct scaling law for the volume locally:

$$
V(\epsilon) \sim c\,\epsilon^{\lambda(w^*)}(-\log \epsilon)^{m(w^*) - 1}
$$

The above equation holds as $$\epsilon \to 0$$. Here, $$c$$ is a constant, $$\lambda(w^*)$$ is a rational number called the local learning coefficient (LLC), and $$m(w^*)$$ is a positive integer called the local multiplicity. Read as a scaling law, $$\lambda$$ is the rate at which the volume of near-optimal weights shrinks as the tolerance tightens: halving $$\epsilon$$ shrinks the volume by a factor of roughly $$2^{\lambda}$$, so a smaller $$\lambda$$ means more of the neighbourhood stays nearly optimal. The multiplicity $$m$$ adds a slower, logarithmic correction on top. It equals 1 at most minima and is larger at more degenerate points, such as the crossing in the figure above, where it makes the volume approach its leading behaviour only slowly. The LLC is also invariant to local diffeomorphisms.

A local diffeomorphism is a smooth, invertible change of coordinates for the weights. A concrete example is scaling one ReLU layer up by $$\alpha > 0$$ and the next one down by $$1/\alpha$$: the weights change, but the function the network computes does not. Measures built from the Hessian fail this test. Dinh et al. <d-cite key="dinh2017sharp"></d-cite> showed that such rescalings can make a minimum arbitrarily sharp without changing the function, and that more general reparametrizations can make it look arbitrarily sharp or flat, so Hessian-based sharpness cannot be a property of the function itself. Hence, this robustness is an important property of our complexity measure. 

We can now return to the bits. Substituting the scaling law into the bit count gives:

$$
-\log_2\left(\frac{V(\epsilon)}{\mathrm{Vol}(B(w^*))}\right) = \lambda \log_2\frac{1}{\epsilon} - (m - 1)\log_2\log\frac{1}{\epsilon} + \text{const},
$$

where the constant collects $$\log_2 \mathrm{Vol}(B(w^*))$$ and $$\log_2 c$$, neither of which depends on $$\epsilon$$. The leading term says that each time we halve the tolerance, specifying a good solution costs $$\lambda$$ more bits. In a regular model every parameter costs half a bit per halving, which gives $$\lambda = d/2$$. In a singular model the redundant directions cost less, so $$2\lambda$$ is the effective number of parameters that we asked for in the motivation.

<div class="l-page">
  {% include figure.liquid path="assets/img/2027-04-30-understanding-local-learning-coefficient/sketch_fig2_volumes.png" class="img-fluid" %}
</div>
<div class="caption">
  Sets of weights whose loss is within \(\epsilon\), \(\epsilon/2\) and \(\epsilon/4\) of the minimum, inside the ball \(B(w^*)\). Around a regular minimum they shrink by half with every halving of \(\epsilon\), which costs one extra bit (\(\lambda = 1\)). Around the singular minimum \(a^2b^2\) they spread along the two valleys and shrink much more slowly, costing fewer bits; the cost tends to half a bit (\(\lambda = 1/2\)) as \(\epsilon \to 0\), slowly, because of the logarithmic correction at the crossing.
</div>

But how do we go about estimating this complexity measure?

To estimate the local learning coefficient, we primarily need to estimate the volume. Thus the problem reduces to estimating a measure in a high-dimensional space. What is the natural measure to use here? It is the posterior, which weighs weights by how good they are, based on the Bayes update of the prior.

Watanabe proved a deep result here, which we now explain. We integrate the unnormalized posterior over a ball around $$w^*$$, giving the local partition function

$$
Z_n(B) = \int_{B(w^*)} \varphi(w)\, e^{-n L_n(w)}\, dw,
$$

where $$\varphi$$ is the prior. The local free energy is $$F_n(B) = -\log Z_n(B)$$. We work with the free energy rather than the partition function because it has a direct statistical meaning: its expected value, minus $$n$$ times the entropy of the true distribution, is the KL divergence between the true distribution of the data and the distribution the model and prior assign to it <d-cite key="agrawal2026slt1,agrawal2026sltseq"></d-cite>. For the free energy over the whole parameter space, the increase in its expected value from $$n$$ to $$n+1$$ samples is the expected Bayesian generalization loss <d-cite key="watanabe2009algebraic,agrawal2026slt1,agrawal2026sltseq"></d-cite>.

Here is a heuristic sketch of why; the rigorous proof needs resolution of singularities and careful control of how $$L_n$$ fluctuates around $$L$$ <d-cite key="watanabe2009algebraic"></d-cite>. To see why this is a volume, write $$K(w) = L_n(w) - L_n(w^*)$$ for the excess loss and pull the loss at the minimum out of the integral:

$$
Z_n(B) = e^{-n L_n(w^*)} \int_{B(w^*)} \varphi(w)\, e^{-n K(w)}\, dw.
$$

Let $$V_\varphi(\epsilon)$$ be the prior-weighted volume of the set where $$K(w) \leq \epsilon$$. Since the prior is positive and continuous at $$w^*$$, it scales with the same exponent as $$V(\epsilon)$$. Grouping the weights by their excess loss, the remaining integral is exactly the Laplace transform of this volume:

$$
\int_{B(w^*)} \varphi(w)\, e^{-n K(w)}\, dw = \int_0^\infty e^{-n\epsilon}\, dV_\varphi(\epsilon) = n \int_0^\infty e^{-n\epsilon}\, V_\varphi(\epsilon)\, d\epsilon.
$$

Substituting the scaling law $$V_\varphi(\epsilon) \sim c\,\epsilon^{\lambda}(-\log \epsilon)^{m-1}$$ and changing variables to $$u = n\epsilon$$ gives

$$
\int_{B(w^*)} \varphi(w)\, e^{-n K(w)}\, dw \sim c\,\Gamma(\lambda + 1)\, n^{-\lambda} (\log n)^{m-1}.
$$

Taking the negative log gives Watanabe's main result:

$$
F_n(B) = n L_n(w^*) + \lambda \log n - (m - 1) \log \log n + O_p(1).
$$

{% include figure.liquid path="assets/img/2027-04-30-understanding-local-learning-coefficient/sketch_fig3_soft_cutoff.png" class="img-fluid" %}
<div class="caption">
  The volume \(V(\epsilon)\) counts weights with a hard cutoff on the excess loss. The free energy instead weights them by \(e^{-nK}\), which falls off at an excess loss of about \(1/n\). More data sharpens the cutoff, so the free energy measures the volume at a tolerance that shrinks like \(1/n\).
</div>

Intuitively, the factor $$e^{-n\epsilon}$$ counts weights with excess loss much smaller than $$1/n$$ fully and barely counts those with excess loss much larger than $$1/n$$, so the free energy measures the volume at a tolerance of roughly $$1/n$$.

The same $$\lambda$$ that controls how the volume shrinks also controls how the free energy grows. More data plays the role of a smaller tolerance.

From the free energy formula, we get, for large $$n$$:

$$
\lambda \approx \frac{F_n(B) - nL_n(w^*)}{\log n}
$$

Great, so we have successfully reduced the problem to the estimation of the local free energy. 


Watanabe showed the following <d-cite key="watanabe2013widely"></d-cite>: at the inverse temperature $$\beta^* = 1/\log n$$, the average of $$n L_n(w)$$ under the tempered posterior $$\propto \varphi(w)\, e^{-n\beta^* L_n(w)}$$ equals the free energy to leading order. In the local form used here, with the ball replaced by a Gaussian leash, the estimator provably matches the leading terms of a Gaussian-localised free energy, but that the coefficient appearing there equals the LLC is conjectured rather than proven <d-cite key="lau2023llc"></d-cite>. Substituting this into the formula for $$\lambda$$ gives the estimator of Lau et al. <d-cite key="lau2023llc"></d-cite>:

$$
\hat\lambda(w^*) = n\beta^* \left( \mathbb{E}^{\beta^*}_{w \mid w^*, \gamma}\left[L_n(w)\right] - L_n(w^*) \right).
$$

To keep the average local, the ball $$B(w^*)$$ is replaced by a Gaussian prior centred at $$w^*$$, so the expectation is over

$$
p(w \mid w^*, \beta^*, \gamma) \propto \exp\left( -n\beta^* L_n(w) - \frac{\gamma}{2} \|w - w^*\|^2 \right).
$$

The estimator thus needs the average loss under this distribution. We estimate it by sampling with stochastic gradient Langevin dynamics (SGLD) <d-cite key="welling2011bayesian"></d-cite>:

$$
w_{t+1} = w_t - \frac{\eta}{2}\left( n\beta^* \nabla L_{\text{batch}}(w_t) + \gamma (w_t - w^*) \right) + \xi_t, \qquad \xi_t \sim \mathcal{N}(0, \eta I).
$$

Observe that SGLD is essentially SGD with added noise. This is a natural process to consider since we are trying to figure out the geometry near the minimum, and the added noise helps us explore that local region. The noise is not arbitrary: its variance equals the step size, which is what makes the chain sample from the distribution above, and the leash term $$\gamma(w_t - w^*)$$ keeps it local. The estimator has three hyperparameters, the step size $$\eta$$, the leash strength $$\gamma$$ and $$n\beta$$, and the experiments below show how much they matter.

<div class="l-page">
  {% include figure.liquid path="assets/img/2027-04-30-understanding-local-learning-coefficient/sketch_fig4_sgld_leash.png" class="img-fluid" %}
</div>
<div class="caption">
  SGLD as a marble on a leash. The gradient pulls the chain down, the noise kicks it up, and the leash \(\gamma\) keeps it near \(w^*\). With steep walls (\(w^2\), \(\lambda = 1/2\)) the kicks push it up the sides and its average loss rises a lot. With a flat bottom (\(w^4\), \(\lambda = 1/4\)) it wanders much further, yet its average loss rises only half as much. The estimator reads \(\lambda\) off this rise.
</div>

Below is the same estimator running live. Try the three landscapes, and the effect of the step size, the leash and $$n\beta$$.
<div class="l-page">
  <iframe src="{{ 'assets/html/2027-04-30-understanding-local-learning-coefficient/sgld.html' | relative_url }}" frameborder="0" scrolling="no" height="540px" width="100%"></iframe>
</div>
<div class="caption">
  400 SGLD chains started at \(w^*\) (red cross) on three two-dimensional landscapes. The running estimate converges to the exact expected value for the chosen \(n\beta\) and \(\gamma\) (orange). The remaining gap to the true LLC (dashed) comes from the finite temperature and the leash, and it is largest at the singular point, where the estimate approaches \(1/2\) only logarithmically in \(n\beta\). A large step size biases the estimate upwards, and on the quartic landscape it makes the chains diverge.
</div>

## Experiments

Let us now do some experiments to see whether our theoretical explorations bear fruit. All of them run on a laptop in a few minutes, and all use linear models, chosen because their LLC is known exactly. Our experiments are small, and they support our conclusions only within this scope: whether they carry over to nonlinear networks and real data is open. Each reported estimate is the mean over independent SGLD chains, with error bars showing the standard error.

### Checking against a regular model

Linear regression is a regular model, so its LLC is $$d/2$$. Let us check our estimation algorithm on it, with

$$
y = x^\top w_{\text{true}} + \varepsilon_{\text{noise}}, \qquad x \sim \mathcal{N}(0, I_{10}), \qquad \varepsilon_{\text{noise}} \sim \mathcal{N}(0, 0.5^2), \qquad n = 10{,}000,
$$

so $$d = 10$$ and the true LLC is $$5$$.

<details>
<summary>Experimental details</summary>
<ul>
  <li>\(w_{\text{true}} \sim \mathcal{N}(0, I_{10})\), and \(w^*\) is the least-squares solution.</li>
  <li>SGLD: \(n\beta = n/\log n\), leash \(\gamma = 100\), minibatches of 256, 4,000 steps with the first 1,000 discarded, 8 chains per step size.</li>
  <li>Step sizes \(\eta \in \{3\times10^{-6}, 10^{-5}, 3\times10^{-5}, 10^{-4}, 3\times10^{-4}\}\).</li>
  <li>Estimates: \(4.89 \pm 0.35\), \(4.83 \pm 0.32\), \(5.46 \pm 0.34\), \(8.71 \pm 0.26\), \(18.4 \pm 0.3\) (mean ± standard error over chains).</li>
  <li>Predicted curve: in each direction with loss curvature \(k\) and total curvature \(c = k + \gamma\), discrete steps inflate the chain's spread by \(1/(1 - \eta c/4)\), and minibatch gradients add noise whose variance grows like \(\eta^2\). The prediction underestimates the two largest step sizes by 5–8%.</li>
</ul>
</details>

{% include figure.liquid path="assets/img/2027-04-30-understanding-local-learning-coefficient/fig1_llc_vs_eps.png" class="img-fluid" %}
<div class="caption">
  The estimated LLC of a 10-parameter linear regression as a function of the SGLD step size \(\eta\). At small step sizes the estimate matches the true value \(d/2 = 5\). At large step sizes it climbs almost fourfold, and a simple formula (orange) predicts the climb.
</div>

Hence we see here that at small step sizes, the estimate is accurate, and it becomes worse with an increase in step size. In a real neural network the problem is worse: curvatures span many orders of magnitude, so no single step size suits every direction, and the bias can no longer be predicted. Lau et al. call the step size the most important hyperparameter of the estimator, and report that poorly tuned runs give estimates that are negative or diverge <d-cite key="lau2023llc"></d-cite>. This suggests moving away from looking at the value of the estimate, and analysing a different quantity instead.  

### Counting effective parameters

We now perform an experiment that checks whether LLC really counts the effective number of parameters. We take the linear regression problem once again, but this time, duplicate the weights: $$y = x^\top(u + v)$$. This model has $$20$$ parameters instead of $$10$$, but only the sum $$u + v$$ matters. Hence the set of minima is a $$10$$-dimensional flat subspace. Doing a simple change of coordinates from $$u, v$$ to $$u + v, u - v$$ tells us that the LLC remains $$5$$ and not $$10$$, suggesting that it counts the effective number of parameters in this toy experiment.

{% include figure.liquid path="assets/img/2027-04-30-understanding-local-learning-coefficient/sketch_fig5_flat_valley.png" class="img-fluid" %}
<div class="caption">
  The same idea with two parameters, \(y = (u + v)x\). Every point on the orange line is a minimum. Moving along the line leaves the loss unchanged; only moving across it, changing \(u + v\), raises the loss.
</div>

We run the same estimator on both models, on the same data.

<details>
<summary>Experimental details</summary>
<ul>
  <li>Same data and SGLD settings as above, with step size \(\eta = 10^{-5}\) and 8 chains per model. The duplicated model starts its chains at \(u = v = w^*/2\).</li>
  <li>Estimates: \(5.05 \pm 0.18\) for the regular model (10 parameters) and \(6.12 \pm 0.35\) for the duplicated model (20 parameters). The true LLC is 5 for both.</li>
  <li>The duplicated estimate is slightly high because the curvature along \(u + v\) is twice as large, which increases the step-size bias seen in the first experiment (predicted: 5.52).</li>
</ul>
</details>

{% include figure.liquid path="assets/img/2027-04-30-understanding-local-learning-coefficient/fig2_param_count.png" class="img-fluid" %}
<div class="caption">
  Estimated LLC of the regular model (10 parameters) and the duplicated model (20 parameters). Red: half the parameter count. Black: the true LLC, 5 for both.
</div>

Doubling the parameters leaves the estimate close to the true LLC, far from the value that counting parameters would give. The small excess is the step-size bias from the first experiment.

### The LLC over training

We can now return to the question raised in the first experiment: even if its absolute value is unreliable, does the estimate change at the right moments? To find out, we need a model whose training has clearly separated stages, and a two-layer linear network provides one:

$$
y = BAx, \qquad A, B \in \mathbb{R}^{6 \times 6}, \qquad x \sim \mathcal{N}(0, I_6), \qquad y_{\text{data}} = W_{\text{true}}\, x + \varepsilon_{\text{noise}}, \qquad n = 10{,}000,
$$

where $$W_{\text{true}}$$ has rank 3 with singular values 10, 2 and 0.4. According to Saxe et al. <d-cite key="saxe2014exact"></d-cite> and Gidel et al. <d-cite key="gidel2019implicit"></d-cite>, gradient descent from a small initialisation learns one singular value at a time, and the loss falls in a staircase, as shown below. Each plateau corresponds to a different number of learned singular values, and for this architecture the learning coefficient is known exactly when the true map has a given rank, which gives the exact value for our fully trained network <d-cite key="aoyagi2005stochastic"></d-cite>. We estimate the LLC at checkpoints along training, with three different settings of $$n\beta$$ and three training seeds. If the estimate is useful during training, it should change when the loss drops, whatever the setting.

<details>
<summary>Experimental details</summary>
<ul>
  <li>Training: full-batch gradient descent, learning rate \(10^{-3}\), 40,000 steps, initialisation \(\mathcal{N}(0, (10^{-6})^2)\), noise \(\varepsilon_{\text{noise}} \sim \mathcal{N}(0, 0.5^2 I)\), training seeds 0, 1, 2 on the same data. The model has 72 parameters.</li>
  <li>Checkpoints: 20 log-spaced steps between 10 and 40,000.</li>
  <li>Stage boundaries: the step at which the \(i\)-th singular value of \(BA\) first reaches half its target. Seed 0: steps 370, 1,770 and 7,810; the other seeds are within 10% of these.</li>
  <li>SGLD at each checkpoint: \(n\beta \in \{10, 30, 100\}\), step size \(\eta = 10^{-4}\), \(\gamma = 100\), minibatches of 256, 2,000 steps with the first 500 discarded, 4 chains.</li>
  <li>Aoyagi and Watanabe's learning coefficient for a true map of rank 0, 1, 2, 3: 13.5, 15, 16, 17. Only the rank-3 value, 17, applies to our data; it is the reference for the end of training. The plateaus are saddle points, where the LLC is not defined in the usual sense, so the other three values are not targets for the plateau estimates.</li>
  <li>Mean estimate within each stage (seed 0; the other seeds agree to within about 1.5):
    <table>
      <tr><th>\(n\beta\)</th><th>nothing learned</th><th>first learned</th><th>second learned</th><th>all learned</th></tr>
      <tr><td>10</td><td>−1853</td><td>−1.4</td><td>6.3</td><td>7.4</td></tr>
      <tr><td>30</td><td>−6066</td><td>−190</td><td>6.8</td><td>9.9</td></tr>
      <tr><td>100</td><td>−20506</td><td>−798</td><td>−11.2</td><td>13.1</td></tr>
    </table>
  </li>
  <li>At the theoretical \(n\beta = n/\log n \approx 1086\) (step size \(3 \times 10^{-6}\), 4,000 steps), the final checkpoint gives \(13.9 \pm 0.4\), against the exact 17.</li>
</ul>
</details>

<div class="l-page">
  {% include figure.liquid path="assets/img/2027-04-30-understanding-local-learning-coefficient/fig3_stages.png" class="img-fluid" %}
</div>
<div class="caption">
  Top: training loss. Bottom: estimated LLC at each checkpoint for three values of \(n\beta\) (triangles mark estimates below the plot). Dotted lines mark the steps at which each singular value is half learned.
</div>

One can make three observations from this figure: 

1) Within each stage the estimate is roughly constant, and it changes at every stage boundary. This holds for all three settings of $$n\beta$$ and all three seeds, at the resolution of our 20 checkpoints, so the estimate reliably signals when the network learns something new. A wider sweep over the step size and the leash strength could still reveal settings where the timing shifts.

2) For exactly the same weights, the three settings give clearly different values. This is expected: as with the step size in the first experiment, the absolute value of the estimate depends on the sampler settings. 
 
3) On the plateaus, the estimate is not the complexity we aimed for. We can tell because it is often negative. This makes sense: in this model the plateaus are saddle points of the loss, not minima <d-cite key="saxe2014exact,jacot2021saddle"></d-cite>, and saddle points are common in the high-dimensional loss landscapes of neural networks more generally <d-cite key="dauphin2014identifying"></d-cite>. At a saddle some directions slope downhill, so the chain slides down and its average loss ends up below the starting loss. This is also why we use $$n\beta$$ well below the theoretical $$n/\log n$$, as Hoogland et al. also do in their stagewise analysis, there for computational reasons <d-cite key="hoogland2024stagewise"></d-cite>. In our setting, a hotter sampler also lets the leash hold the chain back from the downhill directions. At these temperatures, however, the estimator measures a tempered version of the LLC rather than the LLC itself. Even at the theoretical temperature, the estimate at the end of training falls about 18% short of the exact value, perhaps because the leash limits how far the chain explores the flat directions, or because $$n$$ is finite; we have not tested either.

Hence, together with the first experiment, we empirically observe on this toy example that **the timing of changes in the estimate is robust, while its absolute level is not.**

This gives a modified viewpoint about the LLC: the critical points of the LLC curve divide training into stages, and changes in the estimate mark the boundaries between them. Within a stage, the level of the estimate is not a reliable identifier, but the boundaries are. In this toy model the loss already shows the stages, but the LLC can also reveal changes that the loss does not, such as stages where the loss barely moves while the model simplifies <d-cite key="hoogland2024stagewise"></d-cite>. This leads us to the idea of developmental interpretability.


## Developmental Interpretability

Why should changes in the LLC line up with changes in what a model has learned? The free energy formula suggests an answer. Up to lower-order terms,

$$
F_n \approx n L_n(w^*) + \lambda(w^*) \log n,
$$

and the Bayesian posterior concentrates on the solutions with the lowest free energy. Minimizing it is a tradeoff between a low empirical loss and a low LLC, and this tradeoff decides which critical point the posterior prefers. A solution can lower its free energy in two ways: it gains structure by lowering the loss at the cost of a higher LLC, or it simplifies by lowering the LLC while the loss barely changes. Because the loss term grows linearly in $$n$$ and the complexity term only logarithmically, the posterior increasingly prefers lowering the loss over lowering the complexity, and so moves to more complex solutions as the number of training examples grows. These jumps between solutions as $$n$$ grows are called Bayesian phase transitions. Chen et al. call this process internal model selection <d-cite key="chen2023dynamical"></d-cite>, building on Watanabe's analysis of phase transitions <d-cite key="watanabe2009algebraic"></d-cite>.

<div class="l-page">
  {% include figure.liquid path="assets/img/2027-04-30-understanding-local-learning-coefficient/sketch_fig6_stages.png" class="img-fluid" %}
</div>
<div class="caption">
  A schematic of the regimes. While the network gains structure, the loss drops and the LLC rises. While it simplifies, the loss barely moves but the LLC falls. On plateaus, both stay flat. Stage boundaries sit at the critical points of the LLC curve, and other sampler settings shift the level of the curve but not the timing.
</div>

Developmental interpretability works with the hypothesis that training goes through analogous stages over time, as in the diagram above, and that we can find them by watching the LLC: it rises when the network acquires new structure and falls when it simplifies. Training with SGD is not Bayesian inference, so this is an analogy rather than a theorem; Chen et al. state it precisely as the Bayesian antecedent hypothesis <d-cite key="chen2023dynamical"></d-cite>.

This lens has been used to explain learning in several models:

- **Small transformers.** Hoogland et al. use the LLC curve to divide the training of a two-layer language model and of an in-context linear regression transformer into five stages each. In the language model, the stages include the formation of the induction circuit. In the regression transformer, the LLC falls in later stages, alongside a collapse of the layer-norm weights, a case of simplification <d-cite key="hoogland2024stagewise"></d-cite>.
- **Transient structure.** Transformers trained on in-context linear regression first behave like ridge regression and only later specialise to their training tasks. Carroll et al. explain this as a shifting balance between loss and complexity, the tradeoff above, and support it by measuring the LLC <d-cite key="carroll2025dynamics"></d-cite>.
- **Individual attention heads.** Wang et al. restrict the LLC to the weights of a single attention head or to a subset of the data. Heads that start out alike differentiate over training: heads with lower refined LLC implement simple algorithms, such as induction or bracket matching, while heads with higher refined LLC memorise n-grams <d-cite key="wang2025differentiation"></d-cite>.

All of these analyses rely on changes in the LLC, or on comparisons made with the same sampler settings, rather than on its absolute value. This is consistent with what our experiments suggest.

## Final Words

We have illustrated how the Local Learning Coefficient measures the effective number of parameters of a trained network locally, and unlike the Hessian, it accounts for the singular geometry that neural networks actually have, which is an important feature responsible for the way neural networks actually learn. We further illustrated how we can estimate this coefficient, but realised that its value is heavily dependent on the sampler. This eventually led us to see the change in the LLC instead and saw how this view, taken by developmental interpretability, helps explain some fundamental principles of how neural networks learn. 

