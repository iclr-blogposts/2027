---
layout: distill
title: 'Variational Bayesian experimental design with normalizing flows and diffusion'
description: 'This post follows one research track in Bayesian experimental design: variational bounds on the expected information gain. It presents this track as a unified, easy-to-follow story, starting from the Barber–Agakov bound and going all the way to JADAI.'
date: 2027-04-30
future: true
htmlwidgets: true

# Anonymize when submitting
authors:
  - name: Anonymous

# must be the exact same name as your blogpost
bibliography: 2027-04-30-variational-bed-flows-diffusion.bib

toc:
  - name: 'Bayesian experimental design'
  - name: 'The Barber–Agakov bound'
  - name: 'Why not the ELBO?'
  - name: 'Normalizing flows'
  - name: 'Diffusion for posterior inference'
  - name: 'Diffusion for experimental design'

# The site lets a wide display equation scroll sideways. Without this rule, the hidden
# screen-reader copy of an equation also gives it a vertical scrollbar.
_styles: >
  mjx-container[jax="CHTML"][display="true"] {
    overflow-y: hidden;
  }
---
{% raw %}
<h2 id="bayesian-experimental-design">Bayesian experimental design</h2>
<p>In Bayesian experimental design, we start with a prior, \(p(\theta)\).
This prior represents our state of belief about the possible values of the uncertain parameters, \(\theta\).
We then have to pick a design \(D\) to learn as much as possible about \(\theta\).
After the design has been chosen, a new measurement \(y\) is gathered.
This measurement is then used, together with the likelihood \(p(y\mid\theta,D)\),
to update our state of belief to the posterior distribution \(p(\theta\mid y,D)\).
We want this posterior distribution to be spread as narrowly as possible.
But what does it mean for a distribution to be narrow?
The most popular tool to quantify the spread of a distribution in Bayesian experimental design is entropy.
The entropy of a distribution is the expectation of the negative logarithm of its density.
For the posterior this is</p>
<p>\[
\underset{p(\theta\mid y,D)}{\mathbb E}\big[-\ln p(\theta\mid y,D)\big].
\]</p>
<p>To read entropy as a measure of spread, we need to know which distributions have a high entropy and which have a low entropy.
Suppose that \(\theta\) can only take values in a range of width \(w\).
The entropy of the posterior is then at most \(\ln w\),</p>
<p>\[
\begin{aligned}
&amp;\underset{p(\theta\mid y,D)}{\mathbb E}\big[-\ln p(\theta\mid y,D)\big] \cr
&amp;\quad\textcolor{gray}{\small\text{Jensen inequality for the concave logarithm}} \cr
&amp;\le\ln\underset{p(\theta\mid y,D)}{\mathbb E}\left[\frac{1}{p(\theta\mid y,D)}\right] \cr
&amp;\quad\textcolor{gray}{\small\text{written as an integral, the posterior cancels}} \cr
&amp;=\ln\int_{p(\theta\mid y,D)&gt;0}d\theta \cr
&amp;\quad\textcolor{gray}{\small\text{this region is a part of the range of width }w} \cr
&amp;\le\ln w.
\end{aligned}
\]</p>
<p>Both inequalities are equalities when the posterior is uniform on the whole range.
The uniform distribution corresponds to the state of belief where no value is to be preferred over any other.</p>
<p>The entropy has no lowest value, as it keeps decreasing when the width goes to zero.
For a uniform distribution with width \(w\) it is \(\ln w\),
and for a normal distribution with variance \(\sigma^2\) it is \(\frac12\ln(2\pi e\sigma^2)\).
A small width corresponds to a state of belief where only a small range of values is still considered possible.</p>
<p>A successful experiment thus achieves a posterior with low entropy.
However, at the planning stage of the experiment,
we do not have access to the measurement \(y\).
We can only judge the quality of the design \(D\) on average over all possible measurements \(y\),
weighted by how likely we think those measurements are to occur, \(p(y\mid D)\).
The best design minimizes this average.
The literature writes this criterion differently,</p>
<p>\[
\begin{aligned}
&amp;\operatorname*{arg\thinspace min}_D\underset{p(y\mid D)}{\mathbb E}\enspace\underset{p(\theta\mid y,D)}{\mathbb E}\big[-\ln p(\theta\mid y,D)\big] \cr
&amp;\quad\textcolor{gray}{\small\text{the product }p(y\mid D)\thinspace p(\theta\mid y,D)\text{ is the joint density}} \cr
&amp;=\operatorname*{arg\thinspace min}_D\underset{p(\theta,y\mid D)}{\mathbb E}\big[-\ln p(\theta\mid y,D)\big] \cr
&amp;\quad\textcolor{gray}{\small\text{the entropy of the prior does not depend on }D} \cr
&amp;=\operatorname*{arg\thinspace min}_D\Big(\underset{p(\theta,y\mid D)}{\mathbb E}\big[-\ln p(\theta\mid y,D)\big]-\underset{p(\theta)}{\mathbb E}\big[-\ln p(\theta)\big]\Big) \cr
&amp;\quad\textcolor{gray}{\small\text{the integral of the joint density over }y\text{ is the prior}} \cr
&amp;=\operatorname*{arg\thinspace min}_D\underset{p(\theta,y\mid D)}{\mathbb E}\left[-\ln\frac{p(\theta\mid y,D)}{p(\theta)}\right] \cr
&amp;\quad\textcolor{gray}{\small\text{change the sign, so we now maximize}} \cr
&amp;=\operatorname*{arg\thinspace max}_D\underset{p(\theta,y\mid D)}{\mathbb E}\left[\ln\frac{p(\theta\mid y,D)}{p(\theta)}\right].
\end{aligned}
\]</p>
<p>The last expectation is the Kullback–Leibler (KL) divergence from the posterior to the prior, averaged over the measurements.
It is called the expected information gain of the design, \(\operatorname{EIG}(D)\),
as it is the entropy that we expect the experiment to remove <d-cite key="lindley1956"></d-cite>.</p>
<p>We do not have access to the posterior \(p(\theta\mid y,D)\).
Rewriting the EIG with Bayes’ rule gets rid of the posterior,</p>
<p>\[
\begin{aligned}
&amp;\operatorname{EIG}(D) \cr
&amp;=\underset{p(\theta,y\mid D)}{\mathbb E}\left[\ln\frac{p(\theta\mid y,D)}{p(\theta)}\right] \cr
&amp;\quad\textcolor{gray}{\small\text{Bayes rule: }p(\theta\mid y,D)\thinspace p(y\mid D)=p(y\mid\theta,D)\thinspace p(\theta)} \cr
&amp;=\underset{p(\theta,y\mid D)}{\mathbb E}\left[\ln\frac{p(y\mid\theta,D)}{p(y\mid D)}\right].
\end{aligned}
\]</p>
<p>However, this leaves the marginal likelihood \(p(y\mid D)\),
which is an integral over \(\theta\) inside the expectation over \(y\):</p>
<p>\[
p(y\mid D)=\int p(y\mid\theta,D)\thinspace p(\theta)\thinspace d\theta.
\]</p>
<p>Thus, at first glance, a nested numerical integration technique is still required to generate Bayesian optimal designs.</p>
<p><a id="p1-nested-monte-carlo"></a>The direct approach is nested Monte Carlo.
An average over \(N\) outer samples of \(\theta\) and \(y\), drawn from the joint density, estimates the expectation,
and for each outer sample the marginal likelihood is estimated with an inner loop over \(M\) prior samples,</p>
<p>\[
\operatorname{EIG}(D)\approx\frac{1}{N}\sum_{i=1}^{N}\ln\frac{p(y^{(i)}\mid\theta^{(i)},D)}{\frac{1}{M}\sum_{j=1}^{M}p(y^{(i)}\mid\theta^{(i,j)},D)}.
\]</p>
<p>Every outer sample needs its own inner loop,
so a single evaluation of the EIG costs \(N\times M\) likelihood evaluations.
This cost is paid again for every design that is tried during the optimization over \(D\).</p>
<h2 id="the-barber-agakov-bound">The Barber–Agakov bound</h2>
<p>
Variational methods replace the inner integral by an optimization problem.
Instead of computing the posterior, we approximate it with a function \(q(\theta \mid y)\) of our own choosing.
We require \(q\) to be a density over \(\theta\) for <strong>every</strong> possible measurement \(y\):
it must be non-negative and integrate to one,
\[
q(\theta \mid y) \ge 0, \qquad \int q(\theta \mid y)\thinspace d\theta = 1.
\]
Multiplying and dividing by \(q(\theta \mid y)\) inside the logarithm splits the EIG into two terms:
\[
\operatorname{EIG}(D)=\underset{p(\theta,y\mid D)}{\mathbb E}\left[\ln\frac{q(\theta\mid y)}{p(\theta)}\right]+\underset{p(\theta,y\mid D)}{\mathbb E}\left[\ln\frac{p(\theta\mid y,D)}{q(\theta\mid y)}\right].
\]
The second term is the expected KL divergence from the posterior to \(q\), which is never negative:
\[
\begin{aligned}
&amp;\underset{p(\theta,y\mid D)}{\mathbb E}\left[\ln\frac{p(\theta\mid y,D)}{q(\theta\mid y)}\right] \cr
&amp;\quad\textcolor{gray}{\small\text{the joint density is the product }p(y\mid D)\thinspace p(\theta\mid y,D)} \cr
&amp;=\underset{p(y\mid D)}{\mathbb E}\enspace\underset{p(\theta\mid y,D)}{\mathbb E}\left[-\ln\frac{q(\theta\mid y)}{p(\theta\mid y,D)}\right] \cr
&amp;\quad\textcolor{gray}{\small\text{Jensen inequality for the concave logarithm}} \cr
&amp;\ge\underset{p(y\mid D)}{\mathbb E}\left[-\ln\underset{p(\theta\mid y,D)}{\mathbb E}\left[\frac{q(\theta\mid y)}{p(\theta\mid y,D)}\right]\right] \cr
&amp;\quad\textcolor{gray}{\small\text{written as an integral, the posterior cancels}} \cr
&amp;=\underset{p(y\mid D)}{\mathbb E}\left[-\ln\int_{p(\theta\mid y,D)&gt;0}q(\theta\mid y)\thinspace d\theta\right] \cr
&amp;\quad\textcolor{gray}{\small q\text{ is non-negative and integrates to one}} \cr
&amp;\ge 0.
\end{aligned}
\]
Both inequalities become equalities when \(q\) is the posterior at the design \(D\), \(q(\theta\mid y)=p(\theta\mid y,D)\).</p>
<p>Dropping the second term therefore gives a lower bound on the EIG:
\[
\operatorname{EIG}(D)\ge\underset{p(\theta,y\mid D)}{\mathbb E}\left[\ln\frac{q(\theta\mid y)}{p(\theta)}\right].
\]
This is the Barber–Agakov bound (<d-cite key="barber2003"></d-cite>, §3 of <d-cite key="foster2019"></d-cite>).
Note that it is crucial that we restrict \(q\) to densities, as otherwise we could make the bound arbitrarily large by increasing \(q\) everywhere.</p>
<h3 id="p2-optimizing-over-q">Optimizing over q</h3>
<p>Since the bound is tight when \(q\) is the posterior, the EIG is the maximum of the bound over all possible \(q\):
\[
\operatorname{EIG}(D)=\max_q\underset{p(\theta,y\mid D)}{\mathbb E}\left[\ln\frac{q(\theta\mid y)}{p(\theta)}\right].
\]
This maximum runs over all non-negative functions with two inputs, \(\theta\) and \(y\), that integrate to one over \(\theta\) for every value of \(y\).
The maximizer is the posterior \(p(\theta \mid y, D)\) at this design.
A different design has a different maximizer.</p>
<p>Unlike the EIG itself, the bound is easy to estimate. We only need to:</p>
<ol>
<li>Sample \(\theta \sim p(\theta)\) from the prior.</li>
<li>Sample \(y \sim p(y \mid \theta, D)\) from the likelihood.</li>
<li>Evaluate \(\ln q(\theta \mid y)\) and \(\ln p(\theta)\).</li>
</ol>
<p>No inner integral is needed, and the likelihood is only sampled from, never evaluated.
So the method can also be used to design experiments when the model is only available as a simulator,
which generates measurements for given parameters and design, but whose likelihood cannot be evaluated.</p>
<h3 id="p2-optimizing-the-design">Optimizing the design</h3>
<p>To find the best design, we also maximize over \(D\):
\[
\begin{aligned}
&amp;\max_D\operatorname{EIG}(D) \cr
&amp;=\max_D\max_q\underset{p(\theta,y\mid D)}{\mathbb E}\left[\ln\frac{q(\theta\mid y)}{p(\theta)}\right] \cr
&amp;=\max_{D,q}\underset{p(\theta,y\mid D)}{\mathbb E}\left[\ln\frac{q(\theta\mid y)}{p(\theta)}\right].
\end{aligned}
\]
The second equality looks trivial, but it is what makes the variational approach fast.
We do not need to solve the inner maximization over \(q\) before taking a gradient ascent step in \(D\).
Instead, every stochastic gradient step updates \(D\) and \(q\) together (§3.1 of <d-cite key="foster2020"></d-cite>).
During the optimization, \(q\) follows the posterior for the <strong>current</strong> design,
and at the optimum, it is the posterior for the best design.
In nested Monte Carlo, every new design needs a full inner loop before we know its EIG.</p>
<h3 id="p2-in-practice">In practice</h3>
<p>We cannot search over all possible densities \(q\).
Instead, \(q\) is parameterized by a neural network with weights \(\phi\), \(q_\phi(\theta \mid y)\), which takes \(\theta\) and \(y\) as inputs.
A single network then approximates the posterior for every possible measurement, which is called amortized inference.
After the experiment, evaluating this network at the observed \(y\) gives the approximation of the posterior.</p>
<p>With this restriction, the bound is only as tight as \(q_\phi\) is accurate.
Variational methods are a solution for speed, not necessarily for accuracy.
Nested Monte Carlo can be made more accurate by taking more samples,
while making \(q_\phi\) a better approximation of the posterior is more involved.</p>
<p>The joint gradient steps are taken in \(D\) and \(\phi\).
The design is not a direct input of \(q_\phi\), so the bound depends on \(D\) only through the measurement \(y\).
For the step in \(D\), the simulator first draws all its random numbers, from distributions that do not depend on the design.
It then computes \(y\) from \(\theta\), \(D\) and these numbers.
The measurement is then a function of the design, which we assume to be differentiable.
This is called the reparameterization trick (§2.4 of <d-cite key="kingma2013"></d-cite>).</p>
<h2 id="why-not-the-elbo">Why not the ELBO?</h2>
<p>We obtained the posterior by maximizing the
<a href="#the-barber-agakov-bound">Barber–Agakov bound</a> on the expected information gain.
Variational inference usually fits the posterior by maximizing a different bound, the evidence lower bound (ELBO).
The two bounds agree on the exact posterior.
We now show why experimental design uses a different bound than inference.</p>
<h3 id="p3-the-elbo-for-one-measurement">The ELBO for one measurement</h3>
<p>Suppose we have run the experiment at design \(D\) and observed \(y\).
Both \(D\) and \(y\) are fixed in this section and the next one.
The difficulty in Bayes’ rule is the marginal likelihood \(p(y\mid D)\), which is also called the evidence.
To replace its integral over \(\theta\) by an optimization, take any density \(q(\theta\mid y)\) over \(\theta\).
Then</p>
<p>\[
\begin{aligned}
&amp;\underset{q(\theta\mid y)}{\mathbb E}\left[\ln\frac{p(\theta,y\mid D)}{q(\theta\mid y)}\right] \cr
&amp;\quad\textcolor{gray}{\small\text{Jensen inequality for the concave logarithm}} \cr
&amp;\le\ln\underset{q(\theta\mid y)}{\mathbb E}\left[\frac{p(\theta,y\mid D)}{q(\theta\mid y)}\right] \cr
&amp;\quad\textcolor{gray}{\small\text{written as an integral, }q\text{ cancels}} \cr
&amp;=\ln\int_{q(\theta\mid y)&gt;0}p(\theta,y\mid D)\thinspace d\theta \cr
&amp;\quad\textcolor{gray}{\small\text{the joint density is non-negative outside this region}} \cr
&amp;\le\ln\int p(\theta,y\mid D)\thinspace d\theta \cr
&amp;\quad\textcolor{gray}{\small\text{the integral of the joint density over }\theta\text{ is the marginal likelihood}} \cr
&amp;=\ln p(y\mid D).
\end{aligned}
\]</p>
<p>The first expression is a lower bound on the log evidence, hence the name <em>evidence lower bound</em> (§2.2 of <d-cite key="blei2017"></d-cite>).
Both inequalities become equalities when \(q\) is the posterior \(p(\theta\mid y,D)\), so</p>
<p>\[
\max_q\underset{q(\theta\mid y)}{\mathbb E}\left[\ln\frac{p(\theta,y\mid D)}{q(\theta\mid y)}\right]=\ln p(y\mid D).
\]</p>
<p>To evaluate the objective for a candidate \(q\), we can draw \(\theta\) from \(q\) and average the log ratio.
The joint density in that ratio is \(p(\theta)\thinspace p(y\mid\theta,D)\), so the likelihood has to be evaluated.
Unlike the Barber–Agakov bound, the ELBO thus cannot be used when the model is only available as a simulator.</p>
<h3 id="p3-barberagakov-for-one-measurement">Barber–Agakov for one measurement</h3>
<p>The Barber–Agakov bound also gives the posterior for a single observed \(y\).
The
<a href="#the-barber-agakov-bound">proof of the bound</a> showed that the gap for each \(y\) is the forward KL divergence, from the posterior \(p(\theta\mid y,D)\) to \(q\).
It is zero when \(q\) is the posterior, so the information gain for this measurement is</p>
<p>\[
\underset{p(\theta\mid y,D)}{\mathbb E}\left[\ln\frac{p(\theta\mid y,D)}{p(\theta)}\right]=\max_q\underset{p(\theta\mid y,D)}{\mathbb E}\left[\ln\frac{q(\theta\mid y)}{p(\theta)}\right].
\]</p>
<p>Here we must average over the posterior we are trying to fit.
Rewriting this average as an expectation over the prior,</p>
<p>\[
\begin{aligned}
&amp;\underset{p(\theta\mid y,D)}{\mathbb E}\left[\ln\frac{q(\theta\mid y)}{p(\theta)}\right] \cr
&amp;\quad\textcolor{gray}{\small\text{Bayes rule: }p(\theta\mid y,D)\thinspace p(y\mid D)=p(y\mid\theta,D)\thinspace p(\theta)} \cr
&amp;=\frac{1}{p(y\mid D)}\underset{p(\theta)}{\mathbb E}\left[p(y\mid\theta,D)\ln\frac{q(\theta\mid y)}{p(\theta)}\right],
\end{aligned}
\]</p>
<p>brings back the marginal likelihood \(p(y\mid D)\).
For one measurement, the Barber–Agakov bound does not get rid of the integral that makes inference hard.</p>
<h3 id="p3-design-avoids-sampling-from-the-posterior">Design avoids sampling from the posterior</h3>
<p>The expected information gain averages the information gain over the measurements that a design \(D\) could produce.
That extra average turns the posterior expectation into a joint expectation.
We now fit \(q(\theta\mid y)\) for every measurement \(y\), because the posterior changes with \(y\).</p>
<p>\[
\begin{aligned}
&amp;\operatorname{EIG}(D) \cr
&amp;\quad\textcolor{gray}{\small\text{the information gain, averaged over the measurements}} \cr
&amp;=\underset{p(y\mid D)}{\mathbb E}\left[\max_q\underset{p(\theta\mid y,D)}{\mathbb E}\left[\ln\frac{q(\theta\mid y)}{p(\theta)}\right]\right] \cr
&amp;\quad\textcolor{gray}{\small\text{the maximization over }q\text{ is separate for every }y} \cr
&amp;=\max_q\underset{p(y\mid D)}{\mathbb E}\enspace\underset{p(\theta\mid y,D)}{\mathbb E}\left[\ln\frac{q(\theta\mid y)}{p(\theta)}\right] \cr
&amp;\quad\textcolor{gray}{\small\text{the product }p(y\mid D)\thinspace p(\theta\mid y,D)\text{ is the joint density}} \cr
&amp;=\max_q\underset{p(\theta,y\mid D)}{\mathbb E}\left[\ln\frac{q(\theta\mid y)}{p(\theta)}\right].
\end{aligned}
\]</p>
<p>Sampling from the joint density needs only the prior and the likelihood.
The posterior is never sampled from, and the marginal likelihood is gone (§2 of <d-cite key="papamakarios2016"></d-cite>).</p>
<h3 id="p3-the-other-direction-using-the-elbo-for-design">The other direction: using the ELBO for design</h3>
<p>By Bayes’ rule, the log evidence enters the EIG with a minus sign.
Replacing it by the ELBO therefore gives an upper bound (Eq. (10) of <d-cite key="foster2019"></d-cite> with one inner sample),</p>
<p>\[
\begin{aligned}
&amp;\operatorname{EIG}(D) \cr
&amp;=\underset{p(\theta,y\mid D)}{\mathbb E}\big[\ln p(y\mid\theta,D)-\ln p(y\mid D)\big] \cr
&amp;\quad\textcolor{gray}{\small\text{the second term does not depend on }\theta} \cr
&amp;=\underset{p(\theta,y\mid D)}{\mathbb E}\big[\ln p(y\mid\theta,D)\big]-\underset{p(y\mid D)}{\mathbb E}\big[\ln p(y\mid D)\big] \cr
&amp;\quad\textcolor{gray}{\small\text{the ELBO is a lower bound on }\ln p(y\mid D)\text{ for every }y} \cr
&amp;\le\underset{p(\theta,y\mid D)}{\mathbb E}\big[\ln p(y\mid\theta,D)\big]-\underset{p(y\mid D)}{\mathbb E}\enspace\underset{q(\theta\mid y)}{\mathbb E}\left[\ln\frac{p(\theta,y\mid D)}{q(\theta\mid y)}\right].
\end{aligned}
\]</p>
<p>At fixed \(D\), maximizing the ELBO minimizes this upper bound.
The posterior attains equality for each \(y\).
Maximizing the EIG over designs therefore gives the max–min problem</p>
<p>\[
\begin{aligned}
&amp;\max_D\operatorname{EIG}(D) \cr
&amp;\quad\textcolor{gray}{\small\text{the maximum of the ELBO over }q\text{ is }\ln p(y\mid D)\text{ for every }y} \cr
&amp;=\max_D\Big(\underset{p(\theta,y\mid D)}{\mathbb E}\big[\ln p(y\mid\theta,D)\big]-\max_q\underset{p(y\mid D)}{\mathbb E}\enspace\underset{q(\theta\mid y)}{\mathbb E}\left[\ln\frac{p(\theta,y\mid D)}{q(\theta\mid y)}\right]\Big) \cr
&amp;\quad\textcolor{gray}{\small\text{the first term does not depend on }q\text{, and }-\max_q a=\min_q(-a)} \cr
&amp;=\max_D\min_q\Big(\underset{p(\theta,y\mid D)}{\mathbb E}\big[\ln p(y\mid\theta,D)\big]-\underset{p(y\mid D)}{\mathbb E}\enspace\underset{q(\theta\mid y)}{\mathbb E}\left[\ln\frac{p(\theta,y\mid D)}{q(\theta\mid y)}\right]\Big).
\end{aligned}
\]</p>
<p>With the Barber–Agakov bound, \(D\) and \(q\) maximize the same expression, and every gradient step updates both.
Here \(q\) has to minimize the expression that \(D\) maximizes (§3 of <d-cite key="foster2020"></d-cite>).
Max–min problems like this are notoriously hard to solve, as is known from the training of generative adversarial networks (§5.1 of <d-cite key="goodfellow2016"></d-cite>).
The alternative is to solve the inner minimization over \(q\) again for every design that is tried, which brings the nested computation back.</p>
<h3 id="p3-addendum-mode-seeking-versus-mass-covering">Addendum: mode seeking versus mass covering</h3>
<p>The two bounds no longer agree when \(q\) cannot be the exact posterior.
Take a posterior with two Gaussian components,</p>
<p>\[
p(\theta\mid y,D)=0.7\thinspace\mathcal N(\theta;-1.5,0.4^2)+0.3\thinspace\mathcal N(\theta;1.5,0.4^2),
\]</p>
<p>and restrict \(q\) in both methods to a single Gaussian.</p>
{% endraw %}{% include figure.liquid path="assets/img/2027-04-30-variational-bed-flows-diffusion/gaussian-fits.png" class="img-fluid" alt="The Barber–Agakov Gaussian spans both components and puts too much probability between the peaks. The ELBO Gaussian follows the larger component and puts almost no probability on the smaller peak." %}{% raw %}
<p>The gap of the Barber–Agakov bound is the forward KL divergence, an expectation over the posterior,</p>
<p>\[
\underset{p(\theta\mid y,D)}{\mathbb E}\left[\ln\frac{p(\theta\mid y,D)}{q(\theta\mid y)}\right].
\]</p>
<p>A Gaussian on one peak would give the posterior draws from the other peak a very low density.
The best Gaussian therefore covers both peaks, which is called mass covering.</p>
<p>Subtracting the ELBO from \(\ln p(y\mid D)\) gives the reverse KL divergence, an expectation over \(q\),</p>
<p>\[
\underset{q(\theta\mid y)}{\mathbb E}\left[\ln\frac{q(\theta\mid y)}{p(\theta\mid y,D)}\right].
\]</p>
<p>Now the draws come from the Gaussian, and a draw between the peaks has a very low posterior density.
The best Gaussian therefore follows the larger component, which is called mode seeking.</p>
<h2 id="normalizing-flows">Normalizing flows</h2>
<p>The
<a href="#p3-the-elbo-for-one-measurement">ELBO</a> required a density over the unknown parameters for one observed measurement.
The
<a href="#the-barber-agakov-bound">Barber–Agakov bound</a> required such a density for every measurement we might observe.
In both cases the density must integrate to one.
We would like to fit it with a neural network, but such networks do not enforce that constraint.
A normalizing flow builds a density from a network in such a way that it always integrates to one.</p>
<p><a id="p4-applying-the-result-to-the-elbo"></a></p>
<h3 id="p4-a-flow-for-one-measurement">A flow for one measurement</h3>
<p>Suppose we have run the experiment at design \(D\) and observed \(y\).
We fit the posterior approximation \(q(\theta\mid y)\) by maximizing the ELBO,</p>
<p>\[
\max_q\underset{q(\theta\mid y)}{\mathbb E}\left[\ln\frac{p(\theta,y\mid D)}{q(\theta\mid y)}\right].
\]</p>
<p>To estimate this expectation, we need to draw \(\theta\) from \(q\) and evaluate \(q\) at that same draw.
Start with a base density \(p_z\) for which both operations are easy, such as a standard normal.
Choose an invertible map \(T\), draw \(z\) from \(p_z\) and return \(\theta=T(z)\).
Write \(q_T(\theta\mid y)\) for the density of these draws.
Changing \(T\) only redistributes the probability mass of \(p_z\), so we get normalization for free throughout the optimization.
This construction is called a normalizing flow.</p>
<p>To evaluate \(q_T\) at the draw, we use the classic change of variables formula,</p>
<p>\[
\ln q_T\big(T(z)\mid y\big)=\ln p_z(z)-\ln|\det J_T(z)|,
\]</p>
<p>where \(J_T(z)\) is the Jacobian of \(T\) at \(z\).
The formula holds in this simple form only for an invertible \(T\).
The map also has to be differentiable, as otherwise the Jacobian does not exist.
The Jacobian determinant has to be nonzero, as otherwise we divide by zero.
This excludes maps like \(T(z)=z^3\).
With this formula, the ELBO becomes an expectation over the base density,</p>
<p>\[
\begin{aligned}
&amp;\underset{q_T(\theta\mid y)}{\mathbb E}\left[\ln\frac{p(\theta,y\mid D)}{q_T(\theta\mid y)}\right] \cr
&amp;\quad\textcolor{gray}{\small\text{a draw from }q_T\text{ is }T(z)\text{, with }z\text{ a draw from }p_z} \cr
&amp;=\underset{p_z(z)}{\mathbb E}\left[\ln\frac{p(T(z),y\mid D)}{q_T\big(T(z)\mid y\big)}\right] \cr
&amp;\quad\textcolor{gray}{\small\text{change of variables formula}} \cr
&amp;=\underset{p_z(z)}{\mathbb E}\left[\ln\frac{p(T(z),y\mid D)\thinspace|\det J_T(z)|}{p_z(z)}\right].
\end{aligned}
\]</p>
<p>The last expression is easy to estimate: draw \(z\) from the base density and evaluate the three terms at that draw.
We can maximize it over the map itself.</p>
<p>Every \(q_T\) is a density, so the maximum over maps is at most the maximum over all \(q\).
The two are equal if one map produces the posterior, as the posterior maximizes the ELBO.
We construct such a map for a standard normal base, \(p_z(z)=\prod_i\varphi(z_i)\), and a posterior density that is continuous and positive, a reasonable assumption in many regression contexts.
Coordinate \(i\) of \(\theta=T(z)\) is</p>
<p>\[
\theta_i=F_i^{-1}\big(\Phi(z_i)\mid\theta_{1:i-1},y,D\big),
\]</p>
<p>where \(F_i\) is the posterior cumulative distribution function (CDF) of \(\theta_i\) given the previous coordinates \(\theta_{1:i-1}\), and \(F_i^{-1}\) is its inverse in \(\theta_i\).
The function \(\Phi\) is the standard normal CDF.
The map sends each base percentile to the same posterior percentile <d-cite key="rosenblatt1952"></d-cite>.
It is invertible, as the same equation gives \(z_i\) from \(\theta\).
Differentiating the equation with respect to \(z_i\) gives the diagonal entries of the Jacobian,</p>
<p>\[
\begin{aligned}
&amp;\frac{\partial\theta_i}{\partial z_i} \cr
&amp;=\frac{\partial}{\partial z_i}F_i^{-1}\big(\Phi(z_i)\mid\theta_{1:i-1},y,D\big) \cr
&amp;\quad\textcolor{gray}{\small\text{chain rule with }u=\Phi(z_i)\text{, where the derivative of }\Phi\text{ is }\varphi} \cr
&amp;=\frac{\partial F_i^{-1}(u\mid\theta_{1:i-1},y,D)}{\partial u}\thinspace\varphi(z_i) \cr
&amp;\quad\textcolor{gray}{\small\text{derivative of an inverse function}} \cr
&amp;=\left(\frac{\partial F_i(\theta_i\mid\theta_{1:i-1},y,D)}{\partial\theta_i}\right)^{-1}\varphi(z_i) \cr
&amp;\quad\textcolor{gray}{\small\text{the derivative of a CDF is its density}} \cr
&amp;=\frac{\varphi(z_i)}{p(\theta_i\mid\theta_{1:i-1},y,D)}.
\end{aligned}
\]</p>
<p>Coordinate \(i\) depends only on \(z_1,\dots,z_i\), so the Jacobian is triangular.
The density of the draws is then the posterior,</p>
<p>\[
\begin{aligned}
&amp;q_T(\theta\mid y) \cr
&amp;\quad\textcolor{gray}{\small\text{change of variables formula}} \cr
&amp;=\frac{p_z(z)}{|\det J_T(z)|} \cr
&amp;\quad\textcolor{gray}{\small\text{the determinant of a triangular Jacobian is the product of its diagonal entries}} \cr
&amp;=p_z(z)\prod_{i=1}^{n}\frac{p(\theta_i\mid\theta_{1:i-1},y,D)}{\varphi(z_i)} \cr
&amp;\quad\textcolor{gray}{\small\text{the base density is the product of the }\varphi(z_i)} \cr
&amp;=\prod_{i=1}^{n}p(\theta_i\mid\theta_{1:i-1},y,D) \cr
&amp;\quad\textcolor{gray}{\small\text{product rule of probability}} \cr
&amp;=p(\theta\mid y,D).
\end{aligned}
\]</p>
<p>The maximum over maps is therefore the log evidence \(\ln p(y\mid D)\), the same as the maximum over all densities \(q\).</p>
<p>We used the posterior CDF to prove that a suitable map exists.
To fit a map in practice, we choose an invertible network \(T_\phi\) with weights \(\phi\), whose Jacobian determinant we can compute cheaply <d-cite key="rezende2015"></d-cite>.
An example is Real NVP, which also has a triangular Jacobian <d-cite key="dinh2017"></d-cite>.
The maximization is then over \(\phi\).
The ELBO is now only as tight as the maps that the network can represent.</p>
<p><a id="p4-applying-the-result-to-barberagakov"></a></p>
<h3 id="p4-a-flow-for-every-measurement">A flow for every measurement</h3>
<p>The Barber–Agakov bound needs a density \(q(\theta\mid y)\) for every measurement \(y\).
To get one, give the map a second input, \(\theta=T(z,y)\).
For every fixed \(y\), the map must be invertible in \(z\).
The density of its draws then integrates to one for every measurement.
The change of variables formula is the same, with the Jacobian taken with respect to \(z\),</p>
<p>\[
\ln q_T\big(T(z,y)\mid y\big)=\ln p_z(z)-\ln|\det J_T(z,y)|.
\]</p>
{% endraw %}{% include figure.liquid path="assets/img/2027-04-30-variational-bed-flows-diffusion/flow_conditional.png" class="img-fluid" alt="On the left, each measurement has the same standard normal base. On the right, the posterior changes with the measurement. The orange curves show the two densities for one measurement." %}{% raw %}
<p>The figure illustrates this for a scalar parameter.
The base density, on the left, is the same for every measurement, while the posterior, on the right, changes with \(y\).
For each \(y\), the map moves the probability mass of the base density to the posterior at that \(y\).
The orange curves show the two densities for one measurement.</p>
<p>The construction of the previous section did not use that \(y\) is fixed.
The same equation, at each \(y\), defines a map \(T(z,y)\) that produces the posterior at the design \(D\) for every measurement.
The maximum of the Barber–Agakov bound over maps is therefore still the expected information gain.
With a network \(T_\phi(z,y)\) as the map, the joint maximization over the design and the weights is the design problem studied by Dong et al. <d-cite key="dong2025"></d-cite>,</p>
<p>\[
\max_{D,\phi}\underset{p(\theta,y\mid D)}{\mathbb E}\left[\ln\frac{p_z(z)}{p(\theta)\thinspace|\det J_{T_\phi}(z,y)|}\right],
\]</p>
<p>where \(z=T_\phi^{-1}(\theta,y)\), because each simulated pair of \(\theta\) and \(y\) already supplies \(\theta\).</p>
<h3 id="p4-approximating-multimodal-posteriors">Approximating multimodal posteriors</h3>
<p>A posterior with more than one peak needs a map that is hard for a network to represent.
Take again the
<a href="#p3-addendum-mode-seeking-versus-mass-covering">posterior with two Gaussian components</a>,</p>
<p>\[
p(\theta\mid y,D)=0.7\thinspace\mathcal N(\theta;-1.5,0.4^2)+0.3\thinspace\mathcal N(\theta;1.5,0.4^2).
\]</p>
<p>The figure shows the map that produces this posterior exactly, and its slope.
There is very little probability between the two peaks.
To send so few draws into that valley, the map must cross it over a narrow range of \(z\).</p>
{% endraw %}{% include figure.liquid path="assets/img/2027-04-30-variational-bed-flows-diffusion/transport-map.png" class="img-fluid" alt="The map rises sharply between two flatter stretches. The right panel shows a narrow spike in its slope." %}{% raw %}
<p>The difficulty for a neural network is fitting both that steep rise and the gentler slopes on either side.
A network that smooths out the rise puts too much probability between the peaks.</p>
<h2 id="diffusion-for-posterior-inference">Diffusion for posterior inference</h2>
<p>In
<a href="#p4-approximating-multimodal-posteriors">normalizing flows</a>, we learned a map that took a Gaussian draw all the way to a posterior draw. Our posterior had two peaks with very little probability between them. The map had to cross that gap over a narrow range of inputs. Could we form the two peaks gradually, over many small steps?</p>
<h3 id="p5-from-the-posterior-to-a-gaussian">From the posterior to a Gaussian</h3>
<p>It is easier to construct those steps in the opposite direction. Start with the two peaks and add a little Gaussian noise to every draw. Repeat until the peaks merge and the distribution is close to Gaussian. If we can reverse each step, we can start with Gaussian noise and sample our way back to the posterior <d-cite key="sohldickstein2015"></d-cite>.</p>
<p>Suppose we have run the experiment at design \(D\) and observed \(Y=y\). Both the design and this measurement stay fixed while we add noise. Write \(\Theta\) for the unknown parameter and \(\theta\) for one possible value. Starting the process at \(Z_0=\Theta\) gives it the posterior density \(p(\theta\mid y,D)\) at time zero.</p>
<p>Add a little independent Gaussian noise at each step. Since the variances add, we can use the accumulated noise variance as our clock \(t\). Write \(z_t\) for the value of \(Z_t\) on one path. To advance by \(h\), add a fresh Gaussian draw of variance \(h\),</p>
<p>\[
z_{t+h}=z_t+\sqrt h\thinspace\varepsilon,
\qquad \varepsilon\sim\mathcal N(0,1).
\]</p>
<p>Two independent Gaussian increments of variance \(h/2\) sum to a Gaussian of variance \(h\). In the continuous-time limit the accumulated noise is Brownian motion \(W_t\), and \(Z_t=\Theta+W_t\) solves the stochastic differential equation (SDE) \(dZ_t=dW_t\). Over a step of length \(h\), the Brownian increment \(W_{t+h}-W_t\) is the \(\sqrt h\thinspace\varepsilon\) in the update above.</p>
<p>Going forward from a known value \(\theta\), we can also skip straight to any chosen \(t\). All the noise we would add along the way sums to a single Gaussian with variance \(t\). Thus the conditional density of \(Z_t\) at \(z_t\) is \(p(z_t\mid\theta)=\varphi_t(z_t-\theta)\), where \(\varphi_t\) is the density of \(\mathcal N(0,t)\). To get the density for our observed \(y\), weight each possible starting value by its posterior density,</p>
<p>\[
p(z_t\mid y,D)=\int p(z_t\mid\theta)\thinspace p(\theta\mid y,D)\thinspace d\theta.
\]</p>
<p>For example, take again the
<a href="#p4-approximating-multimodal-posteriors">posterior with two Gaussian components</a>,</p>
<p>\[
p(\theta\mid y,D)=0.7\thinspace\mathcal N(\theta;-1.5,0.4^2)+0.3\thinspace\mathcal N(\theta;1.5,0.4^2).
\]</p>
<p>The solid curves show what happens as we add noise to this mixture.</p>
{% endraw %}{% include figure.liquid path="assets/img/2027-04-30-variational-bed-flows-diffusion/noisy-posterior.png" class="img-fluid" alt="The posterior at six noise levels. The smaller peak is visible at t = 0.1. At t = 256 the density nearly coincides with the dashed Gaussian of mean zero and variance t." %}{% raw %}
<p>As \(t\) grows, the added noise dominates and the solid curve becomes indistinguishable from the dashed \(\mathcal N(0,t)\) at the scale shown. More precisely, \(Z_t/\sqrt t\) has the distribution of a standard normal plus \(\Theta/\sqrt t\), whose mean square goes to zero for a posterior with a finite second moment. At \(T=256\) we use \(\mathcal N(0,T)\) to start the reverse sampler, with the aim of sampling from the posterior distribution.</p>
<h3 id="p5-reversing-a-step">Reversing a step</h3>
<p>The sampler has draws of \(Z_t\) and needs draws of \(Z_{t-h}\), both given \(y\) and \(D\). Repeating that step from \(T\) down to zero ends at \(Z_0=\Theta\), whose distribution given \(y\) and \(D\) is the posterior. A change of variables from the pair \((Z_{t-h},Z_t)\) to the pair \((U,Z_t)\), with \(U=Z_{t-h}-Z_t\), will be useful for this. Then we can sample \(U\) given \(z_t\) and add it to \(z_t\) to get a draw of \(Z_{t-h}\).</p>
<p>The derivation below has many substitutions and marginalizations.
It is then no longer clear from the context which random variables a density belongs to, so from here on each density carries its random variables as a subscript.
For example, \(p_{Z_t}(z_t\mid y,D)\) is the \(p(z_t\mid y,D)\) from before, and \(p_{Z_t}(z_{t-h}\mid y,D)\) is that same density of \(Z_t\), evaluated at the value \(z_{t-h}\).
In the same way, \(p_{Z_{t-h},Z_t}\) is the joint density of the first pair.
Write \(q_{U,Z_t}\) for the joint density of the second pair, with \(u=z_{t-h}-z_t\),</p>
<p>\[
q_{U,Z_t}(u,z_t\mid y,D)\thinspace du\thinspace dz_t=p_{Z_{t-h},Z_t}(z_{t-h},z_t\mid y,D)\thinspace dz_{t-h}\thinspace dz_t.
\]</p>
<p>The Jacobian determinant is one, so \(du\thinspace dz_t=dz_{t-h}\thinspace dz_t\) and the two densities are equal.</p>
<p>To sample \(U\) given \(z_t\), we need its distribution given \(z_t\). The variable \(Z_t\) is \(Z_{t-h}\) plus independent Gaussian noise of variance \(h\), with density \(\varphi_h(x)=\exp\bigl(-x^2/(2h)\bigr)/\sqrt{2\pi h}\). The derivative of this Gaussian is \(\partial_x\varphi_h(x)=-(x/h)\thinspace\varphi_h(x)\). The density of \(U\) given \(z_t\) is the joint density divided by the density of \(Z_t\), so its mean is</p>
<p>\[
\begin{aligned}
&amp;\mathbb E[U\mid z_t,y,D] \cr
&amp;\quad\textcolor{gray}{\small\text{mean under the density of }U\text{ given }z_t} \cr
&amp;=\int u\thinspace\frac{q_{U,Z_t}(u,z_t\mid y,D)}{p_{Z_t}(z_t\mid y,D)}\thinspace du \cr
&amp;\quad\textcolor{gray}{\small\text{change of variables, with }u=z_{t-h}-z_t} \cr
&amp;=\int(z_{t-h}-z_t)\thinspace\frac{p_{Z_{t-h},Z_t}(z_{t-h},z_t\mid y,D)}{p_{Z_t}(z_t\mid y,D)}\thinspace dz_{t-h} \cr
&amp;\quad\textcolor{gray}{\small\text{forward step, with noise }z_t-z_{t-h}} \cr
&amp;=\frac{1}{p_{Z_t}(z_t\mid y,D)}\int p_{Z_{t-h}}(z_{t-h}\mid y,D)\thinspace(z_{t-h}-z_t)\thinspace\varphi_h(z_t-z_{t-h})\thinspace dz_{t-h} \cr
&amp;\quad\textcolor{gray}{\small\text{derivative of the Gaussian, with }x=z_t-z_{t-h}} \cr
&amp;=\frac{h}{p_{Z_t}(z_t\mid y,D)}\int p_{Z_{t-h}}(z_{t-h}\mid y,D)\thinspace\partial_{z_t}\varphi_h(z_t-z_{t-h})\thinspace dz_{t-h} \cr
&amp;\quad\textcolor{gray}{\small\text{only the Gaussian contains }z_t} \cr
&amp;=\frac{h}{p_{Z_t}(z_t\mid y,D)}\thinspace\partial_{z_t}\int p_{Z_{t-h}}(z_{t-h}\mid y,D)\thinspace\varphi_h(z_t-z_{t-h})\thinspace dz_{t-h} \cr
&amp;\quad\textcolor{gray}{\small\text{forward step again, and marginalization over }z_{t-h}} \cr
&amp;=h\thinspace\frac{\partial_{z_t}p_{Z_t}(z_t\mid y,D)}{p_{Z_t}(z_t\mid y,D)} \cr
&amp;\quad\textcolor{gray}{\small\text{derivative of the logarithm}} \cr
&amp;=h\thinspace\partial_{z_t}\ln p_{Z_t}(z_t\mid y,D).
\end{aligned}
\]</p>
<p>The derivative of the log density is called the <em>score</em>. Write \(s_t(z_t,y,D)\) for it. Given \(z_t\), the mean of \(U\) is \(h\) times the score. By a similar argument, with the second and third derivatives of the density of \(Z_t\), we can get the mean square and the mean cube,</p>
<p>\[
\begin{aligned}
\mathbb E[U^2\mid z_t,y,D]&amp;=h+h^2\thinspace\frac{\partial_{z_t}^2p_{Z_t}(z_t\mid y,D)}{p_{Z_t}(z_t\mid y,D)}, \cr
\mathbb E[U^3\mid z_t,y,D]&amp;=3h^2\thinspace s_t(z_t,y,D)+h^3\thinspace\frac{\partial_{z_t}^3p_{Z_t}(z_t\mid y,D)}{p_{Z_t}(z_t\mid y,D)}.
\end{aligned}
\]</p>
<p>Compare these with a Gaussian draw \(G\) that has mean \(h\thinspace s_t(z_t,y,D)\) and variance \(h\). For a Gaussian, the mean square and the mean cube are well known,</p>
<p>\[
\begin{aligned}
\mathbb E[G^2\mid z_t,y,D]&amp;=h+h^2\thinspace s_t(z_t,y,D)^2, \cr
\mathbb E[G^3\mid z_t,y,D]&amp;=3h^2\thinspace s_t(z_t,y,D)+h^3\thinspace s_t(z_t,y,D)^3.
\end{aligned}
\]</p>
<p>The draw \(G\) has the mean of \(U\). The mean squares differ only in the term with \(h^2\), and the mean cubes only in the term with \(h^3\). For both, the means of higher powers contain only \(h^2\) and higher powers of \(h\). So the moments of \(U\) given \(z_t\) differ from the moments of this Gaussian only in terms that contain \(h^2\) or a higher power of \(h\). For a small step, the sampler therefore draws \(G\) instead of \(U\). One reverse step is</p>
<p>\[
z_{t-h}=z_t+h\thinspace s_t(z_t,y,D)+\sqrt h\thinspace\xi,
\qquad \xi\sim\mathcal N(0,1).
\]</p>
<p>Does this step give the right density? Its draws are draws of \(Z_t+G\), and they should have the density of \(Z_{t-h}=Z_t+U\). Let \(A\) stand for either \(G\) or \(U\), and write \(q_{A,Z_t}\) for the joint density of \(A\) and \(Z_t\). The density of \(Z_t+A\) is a marginal of the joint density of \(Z_t+A\) and \(Z_t\). The change of variables is the same as before, with \(u\) now a value of \(A\),</p>
<p>\[
\begin{aligned}
&amp;p_{Z_t+A}(z_{t-h}\mid y,D) \cr
&amp;\quad\textcolor{gray}{\small\text{marginalization over }z_t} \cr
&amp;=\int p_{Z_t+A,Z_t}(z_{t-h},z_t\mid y,D)\thinspace dz_t \cr
&amp;\quad\textcolor{gray}{\small\text{change of variables}} \cr
&amp;=\int q_{A,Z_t}(z_{t-h}-z_t,z_t\mid y,D)\thinspace dz_t \cr
&amp;\quad\textcolor{gray}{\small\text{substitution of }z_t=z_{t-h}-u} \cr
&amp;=\int q_{A,Z_t}(u,z_{t-h}-u\mid y,D)\thinspace du \cr
&amp;\quad\textcolor{gray}{\small\text{Taylor series in the second argument, around }z_{t-h}} \cr
&amp;=\int\Big[q_{A,Z_t}(u,z_{t-h}\mid y,D) \cr
&amp;\qquad-u\thinspace\partial_{z_{t-h}}q_{A,Z_t}(u,z_{t-h}\mid y,D) \cr
&amp;\qquad+\tfrac{u^2}{2}\thinspace\partial_{z_{t-h}}^2q_{A,Z_t}(u,z_{t-h}\mid y,D) \cr
&amp;\qquad-\tfrac{u^3}{6}\thinspace\partial_{z_{t-h}}^3q_{A,Z_t}(u,z_{t-h}\mid y,D) \cr
&amp;\qquad+\dots\Big]\thinspace du \cr
&amp;\quad\textcolor{gray}{\small\text{integration term by term}} \cr
&amp;=p_{Z_t}(z_{t-h}\mid y,D) \cr
&amp;-\partial_{z_{t-h}}\int u\thinspace q_{A,Z_t}(u,z_{t-h}\mid y,D)\thinspace du \cr
&amp;+\tfrac12\partial_{z_{t-h}}^2\int u^2\thinspace q_{A,Z_t}(u,z_{t-h}\mid y,D)\thinspace du \cr
&amp;-\tfrac16\partial_{z_{t-h}}^3\int u^3\thinspace q_{A,Z_t}(u,z_{t-h}\mid y,D)\thinspace du \cr
&amp;+\dots
\end{aligned}
\]</p>
<p>The first term is the density of \(Z_t\). Each integral is a moment of \(A\) given the value of \(Z_t\), times the density of \(Z_t\) at that value, which here is the point \(z_{t-h}\). With \(A=U\) the sum is the density of \(Z_{t-h}\). With \(A=G\) it is the density of the sampler’s new draws. The moments of \(G\) and \(U\) differ only in terms that contain \(h^2\) or a higher power of \(h\), so the two densities differ only in such terms. Each step is off by order \(h^2\), and all \(T/h\) steps together by order \(h\), which vanishes as \(h\to0\).</p>
<p>In that limit the forward update became the SDE \(dZ_t=dW_t\). With \(\tau=T-t\) the time since the sampler started, the reverse step becomes the <em>reverse SDE</em> (<d-cite key="anderson1982"></d-cite>, §3 of <d-cite key="song2021sde"></d-cite>),</p>
<p>\[
dZ_{T-\tau}=s_{T-\tau}(Z_{T-\tau},y,D)\thinspace d\tau+d\bar W_\tau.
\]</p>
<p>The Brownian motion \(\bar W\) supplies the fresh noise. In the numerical sampler we start from \(\mathcal N(0,T)\) and take finite steps.</p>
{% endraw %}{% include figure.liquid path="assets/img/2027-04-30-variational-bed-flows-diffusion/reverse-paths.png" class="img-fluid" alt="Thirty reverse paths for this posterior. The left panel follows the paths from noise variance 256 to zero. The middle panel enlarges the last unit of variance, where the paths separate into the two peaks. The right panel shows the posterior density on the same parameter axis." %}{% raw %}
<p>The left and middle panels follow the same 30 draws. In the enlarged final interval, the draws separate into the two peaks as the noise variance falls from one to zero. The curve on the right is the posterior density, where the paths end at \(t=0\).</p>
<h3 id="p5-learning-the-score-without-evaluating-the-posterior">Learning the score without evaluating the posterior</h3>
<p>To draw \(G\), we need to evaluate the score \(s_t(z_t,y,D)\). For the figure we could do this, as the posterior was a known Gaussian mixture. In general we cannot. The score is the derivative of \(\ln p_{Z_t}(z_t\mid y,D)\). This density is the integral of \(p(z_t\mid\theta)\thinspace p(\theta\mid y,D)\) over \(\theta\), so it needs the posterior density, and the posterior is what we are looking for.</p>
<p>Draws, however, are easy to generate. The simulator gives draws of \(\Theta\) and \(Y\) together. The forward step gives noisy versions of \(\Theta\): Gaussian noise of variance \(t\) added to a draw of \(\Theta\) gives a draw of \(Z_t\). We will try to write the score in terms of these.</p>
<p>For the reverse step we used \(U=Z_{t-h}-Z_t\), the difference between two noisy values. Now define a new variable \(V=\Theta-Z_t\), the difference between the clean value and a noisy value. Write \(q_{V,Z_t}\) for the joint density of \(V\) and \(Z_t\). Just as for \(U\), a change of variables with \(v=\theta-z_t\) makes it equal to \(p_{\Theta,Z_t}\), the joint density of \(\Theta\) and \(Z_t\). The derivation of the mean of \(V\) is the same as for \(U\), with \(\Theta\) in place of \(Z_{t-h}\) and \(t\) in place of \(h\). There, \(Z_t\) was \(Z_{t-h}\) plus independent Gaussian noise of variance \(h\). Here, \(Z_t\) is \(\Theta\) plus independent Gaussian noise of variance \(t\). So we have two results,</p>
<p>\[
\begin{aligned}
\mathbb E[U\mid z_t,y,D]&amp;=h\thinspace s_t(z_t,y,D), \cr
\mathbb E[V\mid z_t,y,D]&amp;=t\thinspace s_t(z_t,y,D).
\end{aligned}
\]</p>
<p>The two results differ in the length of the step. For \(U\) it is the small \(h\). For \(V\) it is \(t\), all the way back to time zero. The derivation of the mean does not need a small step. We needed a small step for \(U\) for another reason: the sampler needs draws of \(U\), and the Gaussian draw \(G\) that it uses in their place is close to \(U\) only for a small \(h\). The sampler needs no draws of \(V\), so the distribution of \(V\) given \(z_t\) does not matter. It is in general not close to a Gaussian. We use only its mean, to get the score. Rewriting the second result a bit, we get</p>
<p>\[
\begin{aligned}
&amp;s_t(z_t,y,D) \cr
&amp;\quad\textcolor{gray}{\small\text{second result, divided by }t} \cr
&amp;=\frac1t\thinspace\mathbb E[V\mid z_t,y,D] \cr
&amp;\quad\textcolor{gray}{\small\text{mean under the density of }V\text{ given }z_t} \cr
&amp;=\frac1t\int v\thinspace\frac{q_{V,Z_t}(v,z_t\mid y,D)}{p_{Z_t}(z_t\mid y,D)}\thinspace dv \cr
&amp;\quad\textcolor{gray}{\small\text{change of variables, with }v=\theta-z_t} \cr
&amp;=\frac1t\int(\theta-z_t)\thinspace\frac{p_{\Theta,Z_t}(\theta,z_t\mid y,D)}{p_{Z_t}(z_t\mid y,D)}\thinspace d\theta \cr
&amp;\quad\textcolor{gray}{\small\text{the ratio is the density of }\Theta\text{ given }z_t} \cr
&amp;=\frac1t\int(\theta-z_t)\thinspace p_{\Theta}(\theta\mid z_t,y,D)\thinspace d\theta \cr
&amp;\quad\textcolor{gray}{\small z_t\text{ is a constant in the integral}} \cr
&amp;=\frac1t\Bigl[\int\theta\thinspace p_{\Theta}(\theta\mid z_t,y,D)\thinspace d\theta-z_t\int p_{\Theta}(\theta\mid z_t,y,D)\thinspace d\theta\Bigr] \cr
&amp;\quad\textcolor{gray}{\small\text{mean of }\Theta\text{ given }z_t\text{, and a density integrates to one}} \cr
&amp;=\frac{\mathbb E[\Theta\mid z_t,y,D]-z_t}{t}.
\end{aligned}
\]</p>
<p>This is Tweedie’s formula (§2 of <d-cite key="efron2011"></d-cite>). To evaluate the score, we now need to evaluate the mean of \(\Theta\) given \(z_t\), \(y\) and \(D\). This seemingly brings us no closer. The mean is an integral over the density of \(\Theta\) given \(z_t\), and that density again needs the posterior.</p>
<p>To replace that integral by an optimization, we use a general property of conditional means. Take two random variables \(X_1\) and \(X_2\), and any function \(f\) of \(x_2\). Then</p>
<p>\[
\begin{aligned}
&amp;\underset{p(x_1,x_2)}{\mathbb E}\big[(f(x_2)-x_1)^2\big] \cr
&amp;\quad\textcolor{gray}{\small\text{the joint density is the product }p(x_2)\thinspace p(x_1\mid x_2)} \cr
&amp;=\underset{p(x_2)}{\mathbb E}\enspace\underset{p(x_1\mid x_2)}{\mathbb E}\big[(f(x_2)-x_1)^2\big] \cr
&amp;\quad\textcolor{gray}{\small\text{square of }(f(x_2)-\mathbb E[X_1\mid x_2])+(\mathbb E[X_1\mid x_2]-x_1)\text{,}} \cr
&amp;\quad\textcolor{gray}{\small\text{and }\mathbb E[X_1\mid x_2]-x_1\text{ has mean zero given }x_2} \cr
&amp;=\underset{p(x_2)}{\mathbb E}\big[(f(x_2)-\mathbb E[X_1\mid x_2])^2\big]+\underset{p(x_1,x_2)}{\mathbb E}\big[(\mathbb E[X_1\mid x_2]-x_1)^2\big].
\end{aligned}
\]</p>
<p>Only the first term contains \(f\). It is zero when \(f(x_2)\) is the mean of \(X_1\) given \(x_2\) at every \(x_2\), and positive otherwise. So the conditional mean is the function that minimizes the expected squared error. This expectation is over the pairs. We need draws of \(X_1\) and \(X_2\) together, but no draws of \(X_1\) at a chosen \(x_2\).</p>
<p>For the score, \(X_1\) is \(\Theta\) and \(X_2\) is the pair of \(Z_t\) and \(Y\), at the design \(D\). The function of \(z_t\) and \(y\) is called a <em>denoiser</em>, \(m_t(z_t,y)\), and we fit it with</p>
<p>\[
\min_{m_t}\underset{p(\theta,y,z_t\mid D)}{\mathbb E}\big[(m_t(z_t,y)-\theta)^2\big].
\]</p>
<p>This minimum runs over all functions of \(z_t\) and \(y\), at a fixed noise level \(t\) and design \(D\). The minimizer is the function \(m_t^\star(z_t,y)=\mathbb E[\Theta\mid z_t,y,D]\).</p>
<p>The average over \(y\) may look out of place, as the measurement is fixed at its observed value.
We do not need the mean at any other measurement.
But the joint draws are all we have, so we fit the mean for every measurement that the simulator can produce, and insert the observed \(y\) afterwards.
Because of this average over \(y\), we are again doing
<a href="#p2-in-practice">amortized inference</a>.</p>
<p>Unlike the mean itself, the joint expectation is easy to estimate. The joint density factors as \(p(\theta)\thinspace p(y\mid\theta,D)\thinspace p(z_t\mid\theta)\). Draw \(\theta\) from the prior, simulate \(y\) at that \(\theta\) and design \(D\), add Gaussian noise of variance \(t\) to \(\theta\), and evaluate the squared error for the triple. The posterior is not in the optimization, only in its solution. The likelihood is only sampled from, never evaluated, so the model can be a simulator.</p>
<p>The sampler needs the denoiser at every noise level. So we make \(t\) one more input, and write \(m(z_t,t,y)\) for \(m_t(z_t,y)\). An extra average over \(t\), with \(t\) drawn independently for each triple from a density that is positive throughout \((0,T)\), leaves the minimizer at every \(t\) unchanged, by the same argument. One simulated experiment and one Gaussian draw then give us a training example without running the reverse sampler or evaluating its density.</p>
<p>We cannot search over all functions. In practice the denoiser is a neural network \(m_\phi(z_t,t,y)\) with weights \(\phi\), and stochastic gradient steps in \(\phi\) reduce the average squared error over simulated triples,</p>
<p>\[
\min_\phi\underset{t}{\mathbb E}\enspace
\underset{p(\theta,y,z_t\mid D)}{\mathbb E}
\big[(m_\phi(z_t,t,y)-\theta)^2\big].
\]</p>
<p>A single network then approximates the mean for every measurement, noisy value and noise level. The density \(q\) in the earlier sections had to integrate to one, and the flow had to be invertible. The denoiser has no such requirement. Any network with these inputs and an output of the size of \(\theta\) will do.</p>
<h3 id="p5-the-denoiser-for-the-two-peaks">The denoiser for the two peaks</h3>
<p>The flow needed
<a href="#p4-approximating-multimodal-posteriors">a map with a steep rise</a> to produce the posterior with two Gaussian components.
For this posterior the mean of \(\Theta\) given \(z_t\) can be computed exactly, so we can plot the function that the network has to fit.
The figure shows this exact denoiser \(m^\star(z_t,t,y)\) at five noise levels, and its slope in \(z_t\).</p>
{% endraw %}{% include figure.liquid path="assets/img/2027-04-30-variational-bed-flows-diffusion/denoiser.png" class="img-fluid" alt="The exact denoiser at five noise levels. It is almost constant at t = 100, almost equal to the noisy value at t = 0.01, and a smooth step in between. The right panel shows its slope, which stays below 5 at every noise level. A dashed line marks the slope of the flow map, 394." %}{% raw %}
<p>The shape of the denoiser depends on how much \(z_t\) says about \(\Theta\).
At \(t=100\) the noise has standard deviation \(10\), much more than the distance of \(3\) between the two centers.
The noisy value then says almost nothing about \(\Theta\), and the denoiser stays close to the posterior mean, \(-0.6\).
At \(t=1\) the noise has standard deviation \(1\), less than that distance but more than the standard deviation \(0.4\) of a component.
The noisy value now says which component it came from, but not where in that component.
The denoiser therefore goes in a smooth step from the left center to the right one.
At \(t=0.01\) the noise has standard deviation \(0.1\), less than the standard deviation of a component.
The noisy value is then almost \(\Theta\) itself, and the denoiser returns it nearly unchanged.</p>
<p>For this posterior, the denoiser is indeed much less steep than the flow map, at every noise level.
This does not make diffusion more accurate in general.
The accuracy of the draws also depends on the step sizes, the Gaussian approximation at the starting time, and how well the network fits the denoiser.
Sharrock et al. compared diffusion samplers with normalizing flows on eight posterior inference tasks, and the best method varied with the problem and the simulation budget (§5.2 of <d-cite key="sharrock2024"></d-cite>).</p>
<h2 id="diffusion-for-experimental-design">Diffusion for experimental design</h2>
<p>
<a href="#diffusion-for-posterior-inference">Diffusion</a> replaced the steep flow map by a denoiser that is easier to fit. That gave us a sampler for the posterior at a fixed design \(D\), but not a way to choose the design. Fitting the denoiser is not an issue for design, as that fit was already amortized over the measurements. But the Barber–Agakov bound needs the log density of the draws, and the sampler gives only draws. How do we put the sampler in the bound? Our answer is an opinionated reading of the ideas in JADAI <d-cite key="bracher2026"></d-cite>, connected to the bounds on the expected information gain from the earlier sections.</p>
<h3 id="p6-the-density-of-the-samplers-draws">The density of the sampler’s draws</h3>
<p>For a normalizing flow, we
<a href="#p4-applying-the-result-to-barberagakov">substituted the density \(q_T\) of the draws of the map \(T\)</a> into the Barber–Agakov bound. We try the same with the reverse sampler. Every function \(m\) of \(z_t\), \(t\) and \(y\) defines a sampler, and the draws of that sampler have a density too. The function \(m\) does not have to be the exact denoiser \(m^\star\). We will optimize \(m\) together with the design, as we did with \(q\) in the Barber–Agakov bound. For a measurement \(y\) at design \(D\),
<a href="#p5-reversing-a-step">the sampler</a> starts with a draw \(z_T\) from \(\mathcal N(0,T)\). Each of its steps goes from a time \(t\) to a lower time \(t-h\), with \(m\) in place of the exact denoiser and with fresh Gaussian noise,</p>
<p>\[
z_{t-h}=z_t+\frac ht\big(m(z_t,t,y)-z_t\big)+\sqrt h\thinspace\xi,
\qquad \xi\sim\mathcal N(0,1).
\]</p>
<p>The last step ends at time zero, and its value is the draw of \(\theta\).</p>
<p>Write \(q_m(\theta\mid y)\) for the density of these draws. It integrates to one, whatever the function \(m\) is. It is the posterior when \(m=m^\star\), in the limit of small steps and a large \(T\).
<a href="#the-barber-agakov-bound">The Barber–Agakov bound</a> holds for every density that integrates to one, so</p>
<p>\[
\operatorname{EIG}(D)\ge\underset{p(\theta,y\mid D)}{\mathbb E}
\left[\ln\frac{q_m(\theta\mid y)}{p(\theta)}\right].
\]</p>
<p>To estimate this bound, we need \(\ln q_m(\theta\mid y)\) at every simulated pair of \(\theta\) and \(y\).</p>
<p>We could evaluate the density of the normalizing flow, because the inverse map gives the one base draw that produces a given \(\theta\). The sampler uses a start draw and fresh noise at every step, so many paths end at the same \(\theta\). Write \(\mathbf z\) for the values of a path at the times of the sampler above zero, and \(z_0=\theta\) for its end. The density of the draws is the integral over all the paths that end at \(\theta\),</p>
<p>\[
q_m(\theta\mid y)=\int q_m(\mathbf z,\theta\mid y)\thinspace d\mathbf z.
\]</p>
<h3 id="p6-a-monte-carlo-integral-over-paths">A Monte Carlo integral over paths</h3>
<p>To estimate the integral over paths by Monte Carlo, we need draws of \(\mathbf z\), and we need to evaluate the density of a path at those draws.</p>
<p>The density of a path is easy to calculate. The sampler starts with a Gaussian draw and every step is a Gaussian draw, so this density is a product of Gaussian densities.</p>
<p>Ideally, the draws are paths of the sampler that end at \(\theta\). Write \(q_m(\mathbf z\mid\theta,y)\) for the density of these paths. Multiplying and dividing the integrand by it gives</p>
<p>\[
q_m(\theta\mid y)=\int q_m(\mathbf z\mid\theta,y)\thinspace\frac{q_m(\mathbf z,\theta\mid y)}{q_m(\mathbf z\mid\theta,y)}\thinspace d\mathbf z,
\]</p>
<p>which is a mean over these paths. But we cannot draw from this density. The sampler runs from \(z_T\) down, and we cannot choose the value at which it ends.</p>
<p>We can draw a path forward from \(\theta\). The
<a href="#p5-from-the-posterior-to-a-gaussian">noising</a> started at \(\theta\) adds Gaussian noise up to time \(T\). Its path has a value at every time of the sampler. Between the two times of a step, the added noise has variance \(h\) and is independent of \(Y\), so the density of such a path is</p>
<p>\[
p(\mathbf z\mid\theta)=\prod_t\varphi_h(z_t-z_{t-h}),
\]</p>
<p>where \(\varphi_h\) is the density of \(\mathcal N(0,h)\).</p>
<p>We multiply and divide the integrand by this density instead (§2.3 of <d-cite key="sohldickstein2015"></d-cite>),</p>
<p>\[
\begin{aligned}
&amp;q_m(\theta\mid y) \cr
&amp;\quad\textcolor{gray}{\small\text{integral over the paths that end at }\theta} \cr
&amp;=\int q_m(\mathbf z,\theta\mid y)\thinspace d\mathbf z \cr
&amp;\quad\textcolor{gray}{\small\text{multiplied and divided by the density of the noising}} \cr
&amp;=\int p(\mathbf z\mid\theta)\thinspace\frac{q_m(\mathbf z,\theta\mid y)}{p(\mathbf z\mid\theta)}\thinspace d\mathbf z \cr
&amp;\quad\textcolor{gray}{\small\text{mean under the density of the noising}} \cr
&amp;=\underset{p(\mathbf z\mid\theta)}{\mathbb E}\left[\frac{q_m(\mathbf z,\theta\mid y)}{p(\mathbf z\mid\theta)}\right].
\end{aligned}
\]</p>
<p>The ratio is the weight of a path,</p>
<p>\[
w(\mathbf z)=\frac{q_m(\mathbf z,\theta\mid y)}{p(\mathbf z\mid\theta)}=\varphi_T(z_T)\prod_t\frac{q_m(z_{t-h}\mid z_t,y)}{\varphi_h(z_t-z_{t-h})}.
\]</p>
<p>With \(m=m^\star\), in the limit of small steps and a large \(T\), the sampler reverses the noising. Its paths that end at \(\theta\) are then the paths of the noising started at \(\theta\), which are the ideal draws. Its path density is \(p(\theta\mid y,D)\thinspace p(\mathbf z\mid\theta)\), so the weight is \(p(\theta\mid y,D)\) for every path. For another \(m\), the weight changes from path to path.</p>
<h3 id="p6-a-second-lower-bound">A second lower bound</h3>
<p>The bound needs the logarithm of the mean of the weight. An average of weights inside the logarithm needs an inner loop over paths for every simulated pair of \(\theta\) and \(y\), which is
<a href="#p1-nested-monte-carlo">nested Monte Carlo</a> again. To avoid the inner loop, we take the logarithm of each weight first and the mean afterwards. By Jensen’s inequality, this gives a lower bound (§2.4 of <d-cite key="sohldickstein2015"></d-cite>),</p>
<p>\[
\begin{aligned}
&amp;\operatorname{EIG}(D) \cr
&amp;\quad\textcolor{gray}{\small\text{Barber–Agakov bound with the density of the draws}} \cr
&amp;\ge\underset{p(\theta,y\mid D)}{\mathbb E}
\left[\ln\frac{q_m(\theta\mid y)}{p(\theta)}\right] \cr
&amp;\quad\textcolor{gray}{\small\text{the density of the draws is the mean of the weight,}} \cr
&amp;\quad\textcolor{gray}{\small\text{and }p(\theta)\text{ does not depend on the path}} \cr
&amp;=\underset{p(\theta,y\mid D)}{\mathbb E}
\left[\ln\underset{p(\mathbf z\mid\theta)}{\mathbb E}
\left[\frac{w(\mathbf z)}{p(\theta)}\right]\right] \cr
&amp;\quad\textcolor{gray}{\small\text{Jensen inequality for the concave logarithm}} \cr
&amp;\ge\underset{p(\theta,y\mid D)}{\mathbb E}\enspace
\underset{p(\mathbf z\mid\theta)}{\mathbb E}
\left[\ln\frac{w(\mathbf z)}{p(\theta)}\right].
\end{aligned}
\]</p>
<p>In the last expression, the logarithm is no longer between the two means, so they are one mean over the joint density of \(\theta\), \(y\) and the path. We can estimate it with one path for each simulated pair.</p>
<p>The first inequality is an equality when \(q_m\) is the posterior. The second is an equality when the weight is the same for every path. In the limit of small steps and a large \(T\), the exact denoiser \(m^\star\) gives both. Since both inequalities are then tight, the expected information gain is, in this limit, the maximum of the last expression over \(m\),</p>
<p>\[
\operatorname{EIG}(D)=\max_m\underset{p(\theta,y\mid D)}{\mathbb E}\enspace
\underset{p(\mathbf z\mid\theta)}{\mathbb E}
\left[\ln\frac{w(\mathbf z)}{p(\theta)}\right].
\]</p>
<p>This maximum runs over all functions with inputs \(z_t\), \(t\) and \(y\). The maximizer is \(m^\star\) at this design, as the posterior was for
<a href="#p2-optimizing-over-q">the Barber–Agakov bound</a>.</p>
<h3 id="p6-evaluating-the-bound">Evaluating the bound</h3>
<p>The rest is algebra. We calculate the mean over the path, starting with the logarithm of the weight,</p>
<p>\[
\begin{aligned}
&amp;\underset{p(\theta,y\mid D)}{\mathbb E}\enspace
\underset{p(\mathbf z\mid\theta)}{\mathbb E}
\left[\ln\frac{w(\mathbf z)}{p(\theta)}\right] \cr
&amp;\quad\textcolor{gray}{\small\text{the weight is a product over the steps, so its logarithm is a sum}} \cr
&amp;=\underset{p(\theta,y\mid D)}{\mathbb E}\enspace
\underset{p(\mathbf z\mid\theta)}{\mathbb E}
\Big[\ln\frac{\varphi_T(z_T)}{p(\theta)}+\sum_t\ln\frac{q_m(z_{t-h}\mid z_t,y)}{\varphi_h(z_t-z_{t-h})}\Big] \cr
&amp;\quad\textcolor{gray}{\small\text{the mean of a sum is the sum of the means,}} \cr
&amp;\quad\textcolor{gray}{\small\text{and each term contains only its own values of the path}} \cr
&amp;=\underset{p(\theta,z_T)}{\mathbb E}
\Big[\ln\frac{\varphi_T(z_T)}{p(\theta)}\Big]+\sum_t\underset{p(\theta,y\mid D)}{\mathbb E}\enspace
\underset{p(z_t,z_{t-h}\mid\theta)}{\mathbb E}
\Big[\ln\frac{q_m(z_{t-h}\mid z_t,y)}{\varphi_h(z_t-z_{t-h})}\Big].
\end{aligned}
\]</p>
<p>For the mean of a term over \(z_{t-h}\), we need the mean of \(Z_{t-h}\) given \(z_t\) and \(\theta\). The derivation of
<a href="#p5-reversing-a-step">the mean of a reverse step</a> did not use which density \(Z_0\) has, so the result also holds for the noising started at a known \(\theta\),</p>
<p>\[
\begin{aligned}
&amp;\mathbb E[Z_{t-h}\mid z_t,\theta] \cr
&amp;\quad\textcolor{gray}{\small\text{given }z_t\text{, the mean of }Z_{t-h}-Z_t\text{ is }h\text{ times the score of the density of }Z_t} \cr
&amp;=z_t+h\thinspace\partial_{z_t}\ln p(z_t\mid\theta) \cr
&amp;\quad\textcolor{gray}{\small\text{given }\theta\text{, }Z_t\text{ is Gaussian with mean }\theta\text{ and variance }t} \cr
&amp;=z_t+\frac ht(\theta-z_t).
\end{aligned}
\]</p>
<p>The mean of a term is then</p>
<p>\[
\begin{aligned}
&amp;\underset{p(z_t,z_{t-h}\mid\theta)}{\mathbb E}
\left[\ln\frac{q_m(z_{t-h}\mid z_t,y)}{\varphi_h(z_t-z_{t-h})}\right] \cr
&amp;\quad\textcolor{gray}{\small\text{the joint density is the product }p(z_t\mid\theta)\thinspace p(z_{t-h}\mid z_t,\theta)\text{,}} \cr
&amp;\quad\textcolor{gray}{\small\text{and }\ln\varphi_h(x)=-x^2/(2h)-\ln\sqrt{2\pi h}\text{ for both densities}} \cr
&amp;=\frac{1}{2h}\underset{p(z_t\mid\theta)}{\mathbb E}\enspace
\underset{p(z_{t-h}\mid z_t,\theta)}{\mathbb E}
\Big[(z_{t-h}-z_t)^2-\big(z_{t-h}-z_t-\tfrac ht(m(z_t,t,y)-z_t)\big)^2\Big] \cr
&amp;\quad\textcolor{gray}{\small\mathbb E[(X-c)^2]=\operatorname{Var}[X]+(\mathbb E[X]-c)^2\text{ for both squares,}} \cr
&amp;\quad\textcolor{gray}{\small\text{and the two variances cancel}} \cr
&amp;=\frac{1}{2h}\underset{p(z_t\mid\theta)}{\mathbb E}
\Big[\big(\tfrac ht(\theta-z_t)\big)^2-\big(\tfrac ht(m(z_t,t,y)-\theta)\big)^2\Big] \cr
&amp;\quad\textcolor{gray}{\small\text{factor out }h^2/t^2\text{, and }z_t-\theta\text{ is Gaussian noise of variance }t} \cr
&amp;=\frac{h}{2t^2}\Big(t-\underset{p(z_t\mid\theta)}{\mathbb E}
\big[(m(z_t,t,y)-\theta)^2\big]\Big).
\end{aligned}
\]</p>
<p>Substituting this mean for every term gives, in the same limit, the maximum in terms of the squared error of \(m\),</p>
<p>\[
\begin{aligned}
&amp;\operatorname{EIG}(D)=\max_m\Bigl[\underset{p(\theta,z_T)}{\mathbb E}
\Big[\ln\frac{\varphi_T(z_T)}{p(\theta)}\Big] \cr
&amp;\quad+\sum_t\frac{h}{2t^2}\Big(t-\underset{p(\theta,y,z_t\mid D)}{\mathbb E}
\big[(m(z_t,t,y)-\theta)^2\big]\Big)\Bigr].
\end{aligned}
\]</p>
<p>The bound contains \(m\) only through its squared error. We did not use
<a href="#p5-learning-the-score-without-evaluating-the-posterior">the fit of the denoiser</a> in this derivation, but its criterion returns here, so the bound and the fit have the same optimum \(m^\star\).</p>
<h3 id="p6-optimizing-the-design">Optimizing the design</h3>
<p>To find the best design, we also maximize over \(D\). The first term of the bound does not change with \(D\) or \(m\). For small steps, the sum becomes an integral over the clock,</p>
<p>\[
\max_{D,m}\int_0^T\frac{1}{2t^2}\Big(t-
\underset{p(\theta,y,z_t\mid D)}{\mathbb E}
\big[(m(z_t,t,y)-\theta)^2\big]\Big)\thinspace dt.
\]</p>
<p>In the fit of the denoiser,
<a href="#p5-learning-the-score-without-evaluating-the-posterior">any average over \(t\) gave the same denoiser</a>. Here the weight of the noise level is fixed at \(1/(2t^2)\) (Theorem 1 of <d-cite key="song2021likelihood"></d-cite>). Another weight gives the same denoiser at a fixed design, but the criterion is then not the bound, and it can rank the designs differently.</p>
<p>As
<a href="#p2-optimizing-the-design">with the Barber–Agakov bound</a>, \(D\) and \(m\) can be optimized jointly. In practice \(m\) is a neural network \(m_\phi(z_t,t,y)\) with weights \(\phi\). After the experiment, the fitted network also gives the posterior sampler at the observed \(y\), so it doubles as an
<a href="#p2-in-practice">amortized inference</a> method.</p>
<p>In conclusion, we were able to derive a method for generating designs that does not need to learn the
<a href="#p4-approximating-multimodal-posteriors">steep maps</a> of normalizing flows.</p>
<h3 id="p6-outlook">Outlook</h3>
<p>We did this for diffusion. It is now a good idea to do the same for flow matching <d-cite key="lipman2023"></d-cite>, which samples with an ordinary differential equation in place of the SDE, and which is also used for posterior inference <d-cite key="wildberger2023"></d-cite>. But this post is more than long enough already.</p>
{% endraw %}
