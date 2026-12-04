---
layout: distill
title: "Amplify the Small, Dampen the Large: A Rethinking on Adaptive Optimization"
description: In modern machine learning, gradient scales in different coordinates are often uneven, so it is hard for a single learning rate to accommodate differences in gradient scale. This blog will revisit adaptive optimization through the lens of the heuristic of amplifying small gradients and dampening large gradients. From classic adaptive optimizers to memory-efficient designs, we will explore this new lens for understanding adaptive optimizers and the intuition behind potential future designs.
date: "2027-04-30"
future: true
htmlwidgets: true
related_posts: false
authors:
  - name: Anonymous
bibliography: 2027-04-30-amplify-the-small-dampen-the-large.bib
toc: true
---

Traditional machine learning frameworks choose a single fixed parameter or a fixed schedule for the learning rate. The problem is that a step that is conservative for one coordinate may barely transfer to another. Adaptive optimizers, on the other hand, become a paradigm for modern large-scale machine learning training by assigning a per-coordinate update schedule at each iteration. Classic adaptive optimizers, like AdaGrad, Adam, and Muon, have already showcased their benefit in enhancing training performance by renormalizing the gradient magnitude in a more regularized manner. In this blog, we will first examine 1) how traditional optimizers approach this gradient regularization, and 2) how it inspires and links to memory-efficient design and future heuristics.

## A Short History of Per-Coordinate Scaling

### Stochastic Gradient Descent (SGD) and its difficulties

In modern machine learning, a common paradigm for training is stochastic gradient descent (SGD).<d-cite key="robbins1951stochastic"></d-cite> With a mini-batch $\mathcal B_t$, its update is

$$
\begin{aligned}
g_t&=\frac{1}{|\mathcal B_t|}\sum_{z\in\mathcal B_t}\nabla_\theta\ell(\theta_t;z),\\
\theta_{t+1}&=\theta_t-\eta_t g_t.
\end{aligned}
$$

Here, $\eta_t>0$ is shared by all coordinates, so the update magnitude is $\lvert\theta_{t+1,i}-\theta_{t,i}\rvert=\eta_t\lvert g_{t,i}\rvert$. In such a case, the update magnitude is essentially the size of the gradient, which will have two potential difficulties:

- **When the gradient is small.** A coordinate with a small gradient receives a small update, yet in some cases it carries useful information, especially at an early stage of training. When a small gradient reflects low curvature rather than proximity to the optimum, the slow learning rate, which aimed for stability of training in steeper directions, will make the progress along this flatter direction unnecessarily slow.
- **When the gradient is large.** A coordinate with a large gradient receives a large update, especially in the heavy-tailed case, and this is not always beneficial to training. When a large gradient reflects high curvature, it requires a smaller learning rate for stability. If the model chooses a large learning rate, which aimed for accelerating other flat directions, it will cause an overshoot of the minimum, which leads to oscillation or divergence.

Thus, neither very small updates in flat directions nor large updates in steep directions are desirable, and the difficulty is choosing one learning rate that works well with different scales. In a smooth, strongly convex setting, this difficulty could be related to the condition number, which is the ratio of upper and lower curvature bounds. A large condition number will slow down gradient descent since the learning rate required for stability in steep directions limits progress along flatter directions. It indeed gives us intuition for an adaptive per-coordinate algorithm, which provides per-coordinate scaling that **<span style="color: #d32f2f;">amplifies small gradients and scales down large gradients.</span>** A well-designed rescaling can reduce the effective condition number by giving flatter directions relatively larger effective learning rates and steeper directions smaller ones. Therefore, when gradient magnitude, in many cases, reflects the curvature information, our heuristic follows the principle of preconditioning of rescaling the gradient to account for geometry of the objective. By assigning flatter directions larger effective learning rates and vice versa, it compensates for unequal curvature scales, allowing more balanced progress across coordinates. In the following section, I will examine how each classic adaptive optimizer approaches this heuristic by a different design.

### Rethinking on Classic Adaptive Optimizers

In this section, we write an update as $\theta_{t+1}=\theta_t-\eta_t\Phi_t$, where $\Phi_t$ is the update oracle and $\eta_t$ is the base learning rate. In this section, we will go over classic adaptive optimizers and provide a lens on how they renormalize the gradient to **<span style="color: #d32f2f;">amplify small gradients and scale down large gradients.</span>**

In order to visualize each oracle, we compare it with the SGD identity map. In addition, we consider the synthetic example in which the past gradients are $g_1=0.2$ and $g_2=-0.18$, and vary the current gradient $g_3=g$.

**1) [AdaGrad](https://jmlr.org/papers/v12/duchi11a.html)**<d-cite key="duchi2011adaptive"></d-cite>

$$
\begin{aligned}
v_t&=v_{t-1}+g_t^{\odot 2},\\
\Phi_t&=\frac{g_t}{\sqrt{v_t}+\epsilon},\qquad
\theta_{t+1}=\theta_t-\eta_t\Phi_t.
\end{aligned}
$$

**Heuristic:** It divides by **accumulated gradient magnitudes**, giving small-magnitude coordinates greater updates while damping coordinates with historically large gradients.

**2) [RMSProp](https://www.cs.toronto.edu/~hinton/coursera/lecture6/lec6.pdf)**<d-cite key="hinton2012rmsprop"></d-cite>

$$
\begin{aligned}
v_t&=\beta_2v_{t-1}+(1-\beta_2)g_t^{\odot 2},\\
\Phi_t&=\frac{g_t}{\sqrt{v_t}+\epsilon},\qquad
\theta_{t+1}=\theta_t-\eta_t\Phi_t.
\end{aligned}
$$

**Heuristic:** RMSProp replaces AdaGrad's cumulative sum with a running average of squared gradients. Therefore, it basically gives coordinates with a small **recent** gradient scale a larger effective learning rate, and vice versa.

**3) [Adam](https://arxiv.org/abs/1412.6980)**<d-cite key="kingma2014adam"></d-cite>

$$
\begin{aligned}
m_t&=\beta_1m_{t-1}+(1-\beta_1)g_t,\\
v_t&=\beta_2v_{t-1}+(1-\beta_2)g_t^{\odot 2},\\
\widehat m_t&=\frac{m_t}{1-\beta_1^t},\qquad
\widehat v_t=\frac{v_t}{1-\beta_2^t},\\
\Phi_t&=\frac{\widehat m_t}{\sqrt{\widehat v_t}+\epsilon},\qquad
\theta_{t+1}=\theta_t-\eta_t\Phi_t.
\end{aligned}
$$

**Heuristic:** Adam, on top of RMSProp, adds a momentum estimate of the direction, which gives **consistently small-scale** coordinates greater relative gain, and vice versa.

<img src="{{ 'assets/img/2027-04-30-amplify-the-small-dampen-the-large/adaptive-gradient-oracles-comparison-proofread.png' | relative_url }}" alt="AdaGrad, RMSProp, and Adam oracles, with a wider near-zero panel and an asinh vertical scale" class="img-fluid" style="max-width:100%;height:auto;">

<details>
<summary>Interactive version: toggle curves, zoom, and inspect values</summary>
<iframe src="{{ 'assets/html/2027-04-30-amplify-the-small-dampen-the-large/adaptive-gradient-oracles.html' | relative_url }}" title="Interactive comparison of AdaGrad, RMSProp, and Adam gradient oracles" style="width:100%;height:940px;border:0;" loading="lazy"></iframe>
</details>

**Experiment:**

Now we have already examined how each adaptive oracle manages to renormalize the gradient distribution in a corresponding manner. Here we go over some experiments to see if adaptive optimizers regularize the gradient distribution in the spirit of **<span style="color: #d32f2f;">amplifying small gradients and scaling down large gradients</span>** empirically.

[Open interactive figure]({{ 'assets/html/2027-04-30-amplify-the-small-dampen-the-large/adaptive-gradient-oracles.html' | relative_url }})

<img src="{{ 'assets/img/2027-04-30-amplify-the-small-dampen-the-large/adaptive-gradient-distributions.png' | relative_url }}" alt="Synthetic comparison of original gradient magnitudes above and AdaGrad, RMSProp, and Adam oracle magnitudes below, using identical logarithmic axes" class="img-fluid" style="max-width:100%;height:auto;">

**Synthetic experiment.** We generate gradients for 100,000 coordinates over 300 steps, with fixed coordinate scales and mean signs and new Gaussian noise at each step. All three optimizers receive the same gradient sequence. The first row is the raw gradient magnitude distribution at step 300, while the second row shows each optimizer's oracle magnitude distribution. In this experiment, we can see that all three adaptive algorithms successfully renormalize the gradient to a more centered region.

<img src="{{ 'assets/img/2027-04-30-amplify-the-small-dampen-the-large/wdbc-gradient-distributions.png' | relative_url }}" alt="Real Wisconsin Diagnostic training gradients before and after the actual AdaGrad, RMSProp, and Adam oracles at step 300" class="img-fluid" style="max-width:100%;height:auto;">

**Real-data experiment.** We train a tanh MLP (30–64–1) on the [Wisconsin Diagnostic dataset](https://archive.ics.uci.edu/dataset/17/breast-cancer-wisconsin-diagnostic)<d-cite key="wolberg1993wdbc"></d-cite> for 300 steps (batch size 64; seed 42). All these runs share initial weights and batch order yet follow separate training trajectories. The first row shows the actual gradient magnitudes at step 300, while the second row shows the corresponding oracle magnitudes before multiplication by the learning rate. All three optimizers rescale gradient magnitude to a more centered region.

## Memory-Efficient Updates from the Current Gradient

In the previous section, we have already seen how these classic adaptive optimizers utilize gradient history to assign coordinate-wise adaptation for optimization so that they achieve the effect of **<span style="color: #d32f2f;">amplifying small gradients and scaling down large gradients.</span>** While it works well in a lot of cases, as the model scales, especially in the modern LLM era, storing such gradient information is not cheap. This motivates us to explore memory-efficient optimization: can we even design a stateless way to achieve an oracle that **<span style="color: #d32f2f;">amplifies small gradients and scales down large gradients?</span>**

In this section, we will:

1. Go over some of the attempts at the stateless design of adaptive optimizers and a novel lens to understand them.
2. Examine, from the convergence perspective, whether these optimizers have convergence guarantees and how this motivates us to develop new designs.

### Stateless Design

To design a stateless adaptive optimizer, in the same spirit as we discussed before, we can also think of finding a map $\Phi(x)$ that achieves the effect of **<span style="color: #d32f2f;">amplifying small gradients and scaling down large gradients.</span>** The only difference here is that we **don't** rely on historical gradients to achieve it. With such a lens, there is a class of functions with this effect, so I will go over how we can understand these optimizers in this spirit: **a) <span style="color: #d32f2f;">amplify small gradients</span>, b) <span style="color: #d32f2f;">scale down large gradients</span>, or c) <span style="color: #d32f2f;">do both</span>.**

- **[Powerball](https://arxiv.org/abs/1603.07421) — It belongs to <span style="color: #d32f2f;">c) do both.</span>**<d-cite key="yuan2016powerball"></d-cite>

  $$
  \theta_{t+1,i}=\theta_{t,i}-\eta_t\operatorname{sign}(g_{t,i})|g_{t,i}|^\gamma,\qquad 0<\gamma<1.
  $$

  The Powerball method utilizes this fractional-power function to amplify gradient magnitudes smaller than one and scale down gradients larger than 1. Note that for extremely large gradients, it does not bound them from above.

- **[signSGD](https://proceedings.mlr.press/v80/bernstein18a.html) — It belongs to <span style="color: #d32f2f;">c) do both.</span>**<d-cite key="bernstein2018signsgd"></d-cite>

  $$
  \theta_{t+1,i}=\theta_{t,i}-\eta_t\operatorname{sign}(g_{t,i}).
  $$

  The oracle has magnitude one on every nonzero gradient coordinate, with its direction being kept.

- **[Smooth sign](https://arxiv.org/abs/2605.31371) — It belongs to <span style="color: #d32f2f;">c) do both.</span>**<d-cite key="feoktistov2026softsign"></d-cite>

  $$
  \theta_{t+1,i}=\theta_{t,i}-\eta_t\tanh(g_{t,i}/T),\qquad T>0.
  $$

  Here we use a stateless version of Softsign. It is essentially a smooth version of signSGD, which creates a smooth transition in the near-zero region. The intuition is that, especially late in training when the gradient is small, if we still use an oracle of magnitude one as in signSGD, it may result in oscillation.
  - **Generalized smooth sign.** In this design, previously they used tanh to **<span style="color: #d32f2f;">amplify small gradients and scale down large gradients.</span>** It is bounded for extremely large gradient magnitudes compared to Powerball. Indeed, there are more functions with this heuristic other than this. Here is the generalized family of this class of functions with illustrations.

    <img src="{{ 'assets/img/2027-04-30-amplify-the-small-dampen-the-large/smooth-sign-family.png' | relative_url }}" alt="Smooth sign response functions compared with signSGD" class="img-fluid" style="max-width:100%;height:auto;">

    [Open interactive figure — adjust T]({{ 'assets/html/2027-04-30-amplify-the-small-dampen-the-large/smooth-sign-temperature.html' | relative_url }})

    <details>
    <summary>Interactive figure: adjust T</summary>
    <iframe src="{{ 'assets/html/2027-04-30-amplify-the-small-dampen-the-large/smooth-sign-temperature.html' | relative_url }}" width="100%" height="700" title="Smooth sign responses with adjustable temperature" loading="lazy"></iframe>
    </details>

  - **Adaptive temperature.**

    A potential research direction is to choose the temperature $T_t$ dynamically at each iteration. At each round, we design an algorithm that estimates the optimal $T$ that minimizes the expected loss, so that we can improve training performance and reduce the number of hyperparameters.

- **[Muon(momentum-free)](https://kellerjordan.github.io/posts/muon/) — It belongs to <span style="color: #d32f2f;">c) do both.</span>**<d-cite key="jordan2024muon"></d-cite>

  More recently, there is another popular type of updating paradigm called Muon, which considers matrix parameters $W_t$ with gradient $G_t$. In this case, we only consider momentum-free Muon, which directly orthogonalizes the current gradient instead of gradient momentum in the full design.

  $$
  \begin{aligned}
  M_t&=G_t,\\
  M_t&=U_t\Sigma_tV_t^\top,\\
  \Phi_t&=\operatorname{NS}_K(M_t)\approx U_tV_t^\top,\\
  W_{t+1}&=W_t-\eta_t\Phi_t.
  \end{aligned}
  $$

  Here we consider non-zero singular values in the SVD, and $\operatorname{NS}_K$ means we do $K$ Newton-Schulz iterations.

  **Heuristic:** The Muon algorithm replaces nonzero singular values of the current gradient matrix with a shared scale of one. What it does is amplify weak singular directions and reduce strong singular directions, so that it also keeps the gradient distribution in a more uniform manner.
  - **[Smooth Muon](https://arxiv.org/abs/2605.31371) — It belongs to <span style="color: #d32f2f;">c) do both.</span>**<d-cite key="feoktistov2026softsign"></d-cite> Instead of mapping all singular values to one, we could similarly use a nonlinear map as in smooth sign.

    $$
    \Phi_t=U_t\operatorname{diag}\!\left(\phi(\sigma_{t,1}),\ldots,\phi(\sigma_{t,r})\right)V_t^\top.
    $$

    Here, $\sigma_{t,i}$ are the singular values, and $\phi$ is a smooth nonlinear map.

- **[Clipped SGD](https://arxiv.org/abs/1912.03194) — It belongs to <span style="color: #d32f2f;">b) scale down large gradients.</span>**<d-cite key="zhang2020adaptive"></d-cite>

  $$
  \theta_{t+1,i}=\theta_{t,i}-\eta_t\operatorname{sign}(g_{t,i})\min\{|g_{t,i}|,c\},\qquad c>0.
  $$

  It caps large magnitudes at the clipping threshold $c$, which controls large gradients.

- **[BiClip](https://arxiv.org/abs/2502.04164v2) — It belongs to <span style="color: #d32f2f;">c) do both.</span>**<d-cite key="lee2025tailopt"></d-cite>
  Since the intuition we have seen is **<span style="color: #d32f2f;">amplifying small gradients and scaling down large gradients</span>**, why don't we just follow this intuition to have an upper clipping bound and a lower clipping bound to control it? Here is the design.

  $$
  \theta_{t+1,i}=\theta_{t,i}-\eta_t\operatorname{sign}(g_{t,i})\min\{u_t,\max\{d_t,|g_{t,i}|\}\},\qquad 0<d_t\leq u_t.
  $$

  **Future direction.** Currently, it needs two hyperparameters, $u_t$ and $d_t$. Can we design an algorithm that reduces this to only one hyperparameter, or even zero (an autotuning algorithm)?

---

<img src="{{ 'assets/img/2027-04-30-amplify-the-small-dampen-the-large/gradient-oracle-comparison-interactive-preview.png' | relative_url }}" alt="Coordinate-wise gradient oracles for Clip, BiClip, signSGD, Powerball, and smooth sign" class="img-fluid" style="max-width:100%;height:auto;">

[Open interactive figure — adjust BiClip thresholds]({{ 'assets/html/2027-04-30-amplify-the-small-dampen-the-large/stateless-gradient-maps.html' | relative_url }})

<details>
<summary>Interactive figure: adjust BiClip thresholds</summary>
<iframe src="{{ 'assets/html/2027-04-30-amplify-the-small-dampen-the-large/stateless-gradient-maps.html' | relative_url }}" width="100%" height="780" title="Stateless gradient maps with adjustable BiClip thresholds" loading="lazy"></iframe>
</details>

### Adaptive Optimizers with Convergence Guarantees

As the model scales, especially in the modern LLM era, the cost of training failure becomes increasingly significant, which motivates people to care about algorithms with convergence guarantees.

In online convex optimization, AdaGrad has an $O(\sqrt T)$ regret guarantee under bounded-gradient and bounded-domain assumptions.<d-cite key="duchi2011adaptive"></d-cite> A key step in the convergence proof relies on a **non-increasing effective learning rate**, $\eta_{t,i}=\alpha_t/h_{t,i}$, to bound a weighted-distance telescope by endpoint terms. AdaGrad satisfies this by design since $h_{t,i}$ is the accumulated gradient, so it is monotone by nature. For Adam, on the other hand, this does not necessarily hold since it relies on a moving average, so it may "forget" historically large gradients. [AMSGrad](https://arxiv.org/abs/1904.09237) is a variant of Adam with a convergence guarantee, enforcing this property with a running maximum.<d-cite key="reddi2018amsgrad"></d-cite>

While these kinds of adaptive optimizers play around with a **non-increasing effective learning rate** to ensure convergence, can a stateless update retain this property? Intuitively, this is intrinsically harder, since now $h$ no longer depends on past gradients, so one small gradient may significantly increase the effective learning rate. That is, a smaller current gradient can receive a stronger gain, even when the base learning rate $\alpha_t$ decreases. For example, take $\alpha_t=\alpha/\sqrt t$ and $g_1=1$, $g_2=0.01$. We can see the following examples:

- **BiClip**, with $d_t=0.1$ and $u=1$: $\eta_1=\alpha$, but $\eta_2=10\alpha/\sqrt2\approx7.07\alpha$.
- **Smooth sign**, with $T=0.5$: $\eta_1=\alpha\tanh(2)\approx0.964\alpha$, but $\eta_2=\alpha\tanh(0.02)/(0.01\sqrt2)\approx1.414\alpha$.

Neither map guarantees non-increasing effective rates for arbitrary gradient sequences.

**Observation.** Let $r_t(g)=1/h_t(g)>0$ and $\alpha_t=\alpha/\sqrt t$. Suppose a stateless update allows both amplification and attenuation, while effective learning rates are non-increasing for every gradient sequence. Choosing an attenuated gradient at $t-1$ gives $\alpha_t r_t(g)\leq\eta_{t-1}\leq\alpha_{t-1}$; choosing an amplified gradient at $t+1$ gives $\alpha_t r_t(g)\geq\eta_{t+1}\geq\alpha_{t+1}$. Hence, for every $g$ and $t\geq2$,

$$
\sqrt{\frac{t}{t+1}}
\leq r_t(g)\leq
\sqrt{\frac{t}{t-1}},\qquad
r_t(g)\xrightarrow{t\to\infty}1.
$$

Thus, adaptivity vanishes and the update approaches SGD.

#### Case Study: How Far We Can Go to Design a Stateless Optimizer with a Convergence Guarantee

Our goal here is still **<span style="color: #d32f2f;">amplifying small gradients and scaling down large gradients</span>**, and in the previous discussion we have proved that, under the previous assumptions, in order to have a convergence guarantee in the online convex setting, we need to let $h_t(g)$ approach 1. Therefore, adaptivity cannot always hold; the problem boils down to designing a delicate decay schedule.

One possible candidate is **ExpClip**. For $\kappa\geq1$, $\lambda>0$, and $\tau\geq1$, define

$$
s_t=\frac{\tau^2}{t^2+\tau^2},\qquad
h_t(g)=\exp\!\left[(\log\kappa)s_t\frac{|g|-\lambda}{\lambda+|g|}\right],\qquad
\Phi_t(g)=\frac{g}{h_t(g)}.
$$

Use $\alpha_t=\alpha/\sqrt t$ and the box-projected update $\theta_{t+1}=\Pi_{\mathcal X}(\theta_t-\alpha_t g_t/h_t(g_t))$, with coordinate-wise division. The effective learning rate is $\eta_{t,i}=\alpha_t/h_t(g_{t,i})$. $s_t$ controls the rate of decay, $\kappa$ controls the magnitude of initial adaptivity, and $\lambda$ is the reference scale. The preconditioner satisfies $\kappa^{-s_t}\leq h_t(g)\leq\kappa^{s_t}$. Since $s_t=O(t^{-2})$, the deviation of the inverse effective rate from SGD's inverse rate is $O(t^{-3/2})$, whose sum is finite. For convex losses with bounded gradients on a bounded feasible box, this controls the telescope penalty and yields $O(\sqrt T)$ regret.

<div class="expclip-theorem" markdown="1" style="border: 1px solid #d8aaaa; border-left: 4px solid #a83232; border-radius: 8px; padding: 1em 1.25em; margin: 1.5em 0; background: rgba(168, 50, 50, 0.05); break-inside: avoid;">
<p style="margin: 0 0 0.75em; font-size: 1.1em; color: #a83232;"><strong>Theorem (ExpClip)</strong></p>

For convex $f_t$ on a closed box $\mathcal X\subseteq\mathbb R^d$ with $\ell_\infty$-diameter $D_\infty$, let $g_t\in\partial f_t(\theta_t)$ satisfy $\lvert g_{t,i}\rvert\leq G_{\infty,i}$. With $\alpha>0$ and $\theta_1\in\mathcal X$, the regret satisfies

$$
R(T)\leq\frac{D_\infty^2}{2\alpha}\sum_{i=1}^{d}\sqrt T\,h_T(g_{T,i})+\frac{3D_\infty^2d(\kappa-1+\log\kappa)}{2\alpha}\tau^{3/2}+\alpha\kappa\sqrt T\sum_{i=1}^{d}G_{\infty,i}^2,
$$

where $R(T)=\sum_{t=1}^{T}f_t(\theta_t)-\min_{\theta\in\mathcal X}\sum_{t=1}^{T}f_t(\theta)$ is regret against the best fixed parameter in the box.

</div>

[Open interactive figure — adjust t, κ, λ, and τ]({{ 'assets/html/2027-04-30-amplify-the-small-dampen-the-large/expclip-explorer.html' | relative_url }})

<details open>
<summary>Interactive figure: adjust t, κ, λ, and τ</summary>
<iframe src="{{ 'assets/html/2027-04-30-amplify-the-small-dampen-the-large/expclip-explorer.html' | relative_url }}" width="100%" height="980" title="ExpClip with adjustable t, kappa, lambda, and tau" style="border:0;" loading="lazy"></iframe>
</details>

For $\kappa>1$, $h_t(g)<1$ when $0<\lvert g\rvert<\lambda$ and $h_t(g)>1$ when $\lvert g\rvert>\lambda$, so division by $h_t(g)$ **<span style="color: #d32f2f;">amplifies small gradients and scales down large gradients.</span>** In the later stage, $h_t(g)\to1$ and the update approaches SGD. Therefore, this is one potential candidate for an adaptive stateless optimizer with a convergence guarantee.

The intuition of transitioning from Adam to SGD is not new and has been explored in previous work, including [SWATS](https://arxiv.org/abs/1712.07628)<d-cite key="keskar2017swats"></d-cite>, [AdaSwitch](https://www.sciencedirect.com/science/article/pii/S1568494625017727)<d-cite key="zou2026adaswitch"></d-cite>, and [AdaBound](https://arxiv.org/abs/1902.09843)<d-cite key="luo2019adabound"></d-cite>, so we could understand ExpClip as a stateless version of them.

<img src="{{ 'assets/img/2027-04-30-amplify-the-small-dampen-the-large/imdb-expclip-training-and-test-curves.png' | relative_url }}" alt="IMDB bag-of-words logistic regression: training loss, test loss, and test accuracy for SGD, Adam, and ExpClip; mean and standard deviation over five seeds" class="img-fluid" style="max-width:100%;height:auto;">

**Experiment:** We train logistic regression on [IMDB](https://ai.stanford.edu/~amaas/data/sentiment/) movie reviews using word counts for 1,000 steps. We can see training loss, test loss, and test accuracy from left to right, averaged over five seeds. In this experiment, ExpClip reaches test accuracy close to Adam's and higher than SGD's.

## Links to Directional Sharpness

We have already seen how **<span style="color: #d32f2f;">amplifying small gradients and scaling down large gradients</span>** is beneficial in training, and we have gone over classic adaptive optimizers and their variants. To further understand why this effect is so beneficial, there is another viewpoint to understand it:

[Pan and Li](https://arxiv.org/abs/2306.00204) study **directional sharpness** as an explanation for Adam's advantage over SGD in Transformer training.<d-cite key="pan2023directional"></d-cite> We consider a step of length _s_ along a unit direction _a_. We denote the true gradient by _g_ and the local Hessian by _H_.

To see the local trade-off, consider a step of length _s_ along a unit direction _a_. A second-order Taylor approximation gives

$$
F(\theta-sa)\approx F(\theta)
-s\underbrace{g^\top a}_{c(a)}
+\frac{s^2}{2}\underbrace{a^\top Ha}_{q(a)},
\qquad \|a\|_2=1.
$$

Here _c(a)_ measures descent alignment and _q(a)_ is directional sharpness. When both are positive, the quadratic model predicts an optimal step length of _c(a)/q(a)_.

Arguably, if we can make the directional sharpness term $q(a)$ small, we can have greater potential to take a larger step, which can enhance the convergence rate. In many cases, some analysis will assume that a large gradient corresponds to large curvature, and vice versa. Here we assume $H=\operatorname{diag}(h_i)$. Under this assumption, the normalized version of directional sharpness is a weighted sum of curvatures based on the gradient:

$$
R_H(v)=\frac{\sum_i h_i v_i^2}{\sum_i v_i^2}
=\sum_i\underbrace{\frac{v_i^2}{\sum_j v_j^2}}h_i.
$$

Therefore, if a coordinate has large curvature and a large weight because it has a large gradient, the directional sharpness is very large. Thus, another view of why **<span style="color: #d32f2f;">amplifying small gradients and scaling down large gradients</span>** is beneficial is that it can allow each gradient magnitude to be updated within a more centered region so that the coordinate magnitudes are close to each other, which makes this weighted sum smaller.

<img src="{{ 'assets/img/2027-04-30-amplify-the-small-dampen-the-large/sharpness-update-distributions.png' | relative_url }}" alt="Synthetic oracle-magnitude histograms for SGD, Adam, BiClip, and smooth sign" class="img-fluid" style="max-width:100%;height:auto;">

**Synthetic illustration inspired by Figure 1 of Pan and Li.**<d-cite key="pan2023directional"></d-cite> All four methods receive the same synthetic gradient stream (100,000 coordinates; step 300; seed 42). The histograms show oracle magnitudes before multiplication by the learning rate. BiClip uses $d_t=0.25$ and $u=1$; smooth sign uses $T=10^{-3}$, fixed from the generator's reference scale. This figure compares magnitudes; it does not measure directional sharpness.

$$
\boxed{
\Delta^*(v)=\frac{c(a)^2}{2q(a)}
=\frac{(g^\top v)^2}{2v^\top Hv}
=\frac{\|g\|_2^2}{2}\frac{\cos^2(g,v)}{R_H(v)}.
}
$$

One caveat is that, if we look at this expression for $\Delta^*(v)$, there is actually one observation: to maximize this expression, **we want high cosine alignment and low directional sharpness simultaneously**. With this perspective, SGD maximizes alignment, but can encounter high curvature. Adam can reduce directional sharpness, but strong coordinate-wise rescaling or momentum that transforms the current gradient can also reduce cosine alignment. <d-cite key="kingma2014adam"></d-cite> With this intuition, there is one takeaway for future optimizer design: can we design an optimizer that has gradient renormalization and preserves a decent amount of gradient alignment? An optimizer with this well-balanced trade-off would probably be a good design.

<img src="{{ 'assets/img/2027-04-30-amplify-the-small-dampen-the-large/alignment-sharpness-tradeoff.png' | relative_url }}" alt="Alignment and directional sharpness of four update directions on a fixed illustrative quadratic" class="img-fluid" style="max-width:100%;height:auto;">

[Open interactive figure — explore alignment and sharpness]({{ 'assets/html/2027-04-30-amplify-the-small-dampen-the-large/alignment-sharpness-tradeoff.html' | relative_url }})

<details>
<summary>Interactive figure: explore alignment and sharpness</summary>
<iframe src="{{ 'assets/html/2027-04-30-amplify-the-small-dampen-the-large/alignment-sharpness-tradeoff.html' | relative_url }}" width="100%" height="1100" title="Alignment and directional sharpness with adjustable BiClip thresholds and smooth sign temperature" loading="lazy"></iframe>
</details>

All four directions use the same gradient and diagonal Hessian. Adam's moments come from a fixed synthetic gradient history.

## Conclusion

In conclusion, in this blog, we explore a universal theme that adaptive optimizers, whether stateful or stateless, essentially follow the heuristic of **<span style="color: #d32f2f;">amplifying small gradients and scaling down large gradients</span>**. In addition, we explore, from the theoretical convergence perspective, how we can design a stateless optimizer with a convergence guarantee. In the end, this blogpost provides a new lens to reconsider future optimizer design through consideration of memory efficiency, gradient rescaling, and per-coordinate adaptation. It fills the gap between classic gradient-history based adaptive optimizers and stateless design with theoretical understanding by exploring their shared heuristic of per-coordinate gradient scheduling, benefits of adaptive optimization realized by each oracle and their limitation. Future work can build on this understanding to consider what information to retain and how to utilize it to provide a per-coordinate oracle, balancing the benefits of adaptivity with memory costs and theoretical convergence guarantees.

<script>
document.addEventListener("DOMContentLoaded", function () {
  const phrase = "amplifying small gradients and dampening large gradients";
  const paragraph = document.querySelector("d-title p");
  if (!paragraph) return;
  const text = paragraph.textContent;
  const start = text.indexOf(phrase);
  if (start < 0) return;
  const highlight = document.createElement("span");
  highlight.style.color = "#d32f2f";
  highlight.textContent = phrase;
  paragraph.replaceChildren(text.slice(0, start), highlight, text.slice(start + phrase.length));
});
</script>
