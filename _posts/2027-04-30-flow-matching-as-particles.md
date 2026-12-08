---
layout: distill
title: "Flow Matching: A Particle Perspective"
description: "Flow matching algorithms are derived from straight-line paths connecting noise to data, yet generated trajectories curve and naive one-step generation collapses to the dataset average. By treating probability distributions as swarms of particles, we answer why from first principles—we prove that local average velocities preserve density through wall counting arguments, and use basic geometry to show how optimal transport straightens trajectories for faster sampling. This particle view offers a self-contained proof of how flow matching works without heavy probability notation."
date: 2027-04-30
future: true
htmlwidgets: true
hidden: true
related_posts: false

# Anonymize when submitting
authors:
  - name: Anonymous

# Fill in only after acceptance (camera-ready)
# authors:
#   - name: Your Name
#     url: "https://your.website"
#     affiliations:
#       name: Your Institution

# must be the exact same name as your blogpost
bibliography: 2027-04-30-flow-matching-as-particles.bib

# Add a table of contents to your post.
#   - make sure that TOC names match the actual section names
#     for hyperlinks within the post to work correctly.
toc:
  - name: Probability as Particles
  - name: The Game of Generative Modeling
  - name: How to Velocity Match, the Naive Way
  - name: Understanding the Issue
  - name: "Engineering the Fix: Flow and Flux"
  - name: How Can We Speed It Up?
  - name: Conclusion

# Styling for the disclaimer at the end of the post.
_styles: >
  .disclaimer {
    border-top: 1px solid var(--global-divider-color);
    color: var(--global-text-color-light);
    font-size: 0.85em;
    margin-top: 3rem;
    padding-top: 1.5rem;
  }
  .disclaimer h3 {
    margin-top: 0;
  }
---

Flow matching algorithms are typically derived from straight-line paths that carry prior samples to data samples at constant velocity.
At training time, we learn the average of these velocities at each point $$x$$ and time $$t$$.
But why does this average work?
If every training path is straight, why do the generated trajectories curve?
Why can't we jump from noise to data in a single step?
And what conditions do we need for straighter trajectories?
The formal answers to these questions are buried in probability notation, and intuitive accounts tend to skip them.
By modeling probability distributions as swarms of particles, we can answer all of them, deriving each step and stating our assumptions along the way.

## Probability as Particles

In order to understand flow (the motion of particles), we must first understand what a particle represents in this context of probability.
We clarify some basic notations, with the 2D Gaussian distribution as an example.

<!-- placeholder: (Insert gaussian distribution heatmap and 3d view here) -->
{% include figure.liquid path="assets/img/2027-04-30-flow-matching-as-particles/fig01_gaussian.png" class="img-fluid" alt="Heatmap and 3D surface of the 2D standard Gaussian density" %}
<div class="caption">The 2D standard Gaussian, p(x, y) = exp(−(x² + y²)/2) / 2π, shown as a heatmap (left) and as a surface over the plane (right).</div>

Recall that the probability density function returns the probability density at a point.
Probability density is defined as the probability per unit area around that point.
The probability that a random sample, or particle, drawn from a distribution lands in a small cell of width $$dx$$ and height $$dy$$ around a point is the density times the cell's area, $$p \, dx \, dy$$.

<!-- placeholder: (Figure showing a zoomed in view of that point with the cell illustrated) -->
<div class="l-page">
{% include figure.liquid path="assets/img/2027-04-30-flow-matching-as-particles/fig02_cell_zoom.png" class="img-fluid" alt="A small cell on the Gaussian, zoomed in" %}
</div>
<div class="caption">A cell with dx = dy = 0.5 centred at (0.75, 1.25), where p = 0.0550. The approximation p·dx·dy gives 0.01375, close to the exact probability of landing in the cell, 0.01377.</div>

Now suppose we sample $$N$$ random points from the distribution, which from here on we will call particles.
The fraction of particles in any given cell is the count within that cell divided by $$N$$.
As $$N$$ grows larger, this fraction approaches the density of that cell multiplied by the cell's area:

$$
\frac{\text{count}}{N} \approx p \, dx \, dy
$$

<!-- placeholder: (Figure with slider, p·dx·dy approaching count/N as N increases) -->
<div class="l-page"><iframe src="{{ 'assets/html/2027-04-30-flow-matching-as-particles/fig03_count_convergence.html' | relative_url }}" frameborder='0' scrolling='no' height="612px" width="100%"></iframe></div>
<div class="caption">Drag N (log scale, 10 to 100,000) or press play. The fraction of Gaussian particles in the outlined cell, count/N, settles towards p·dx·dy = 0.01375. The shaded band is ±2 binomial standard deviations around that value.</div>

This view of probability as a collection of particles works for any distribution.
For example, we can model a spiral distribution with particles.

<!-- placeholder: (include picture) -->
{% include figure.liquid path="assets/img/2027-04-30-flow-matching-as-particles/fig04_spiral.png" class="img-fluid" alt="The spiral distribution as particles and as cell densities" %}
<div class="caption">The spiral distribution used throughout the post. Left: 4,000 of its particles. Right: the density of each 0.5 × 0.5 cell, estimated as count / (N·dx·dy) from N = 100,000 particles.</div>

We can describe more abstract distributions as well.
For example, consider the probability distribution of "images of dogs."
To model such a distribution, we could collect a large number of images from the internet with the word "dog" in their metadata, and model each image as a particle in $$\mathbb{R}^n$$ (one coordinate per pixel value).
We might observe that some regions have high density: given a cell there, we find many particles.
Other regions have low density: a cell there contains few or none of them, and the points it covers, viewed as images, look like noise or a cat rather than a dog.
In fact, this is exactly how a generative model sees its data.
The training set is the swarm of particles: we never have access to the density itself, only to samples drawn from it.

<!-- placeholder: (Include a 3d prob distribution, with a cat particle and a random noise particle) -->
{% include figure.liquid path="assets/img/2027-04-30-flow-matching-as-particles/fig05_dog_landscape.png" class="img-fluid" alt="Cartoon density landscape of dog images with a cat image and a noise image in low-density regions" %}
<div class="caption">A cartoon, not computed from real images: an imagined density of dog images over a 2D slice of image space. Dog images (black dots) sit in the high-density region, while a cat image and a random-noise image sit where the density is near zero.</div>

Observe that our swarm-particle description of probability rests on two major assumptions:

1. We have many more particles in our swarm than cells, so that every cell holding meaningful probability contains many particles.
2. A cell is small enough that the local population (its density and, once particles start moving, their mix of velocities) does not vary significantly across any cell-sized window.

This is known as the _continuum approximation_ in physics.
For probability distributions, we can always satisfy these assumptions, at least in principle.
We can sample as many particles as we need, which satisfies the first assumption at any cell size we choose.
So we can shrink our cells as much as we like, sampling more particles as we go, until the density barely changes across any cell.

## The Game of Generative Modeling

Suppose we wanted to generate a $$128 \times 128$$ grayscale image of a dog.
For simplicity, let us assume that each pixel has a value between 0 and 1.
If we had access to the true distribution of dog-like images, meaning a probability density for every cell in $$\mathbb{R}^{16384}$$, we could simply select a cell with probability proportional to its density and return a random point within that cell.
For a Gaussian this is easy, since we know its density exactly.
So why not do the same in image space?
Well, suppose we divided our space into cells of width 0.1.
Then along a single axis we would have 10 cells, and with every dimension we add, the number of cells grows by a factor of 10.
Our entire space would have $$10^{16384}$$ cells!
For comparison, the number of atoms in the universe is estimated to be on the order of $$10^{80}$$.
This is known as the _curse of dimensionality_.

Even if we could somehow store densities for that many cells, our swarm-particle picture breaks down here.
The largest image datasets contain perhaps a few million images.
Compared to $$10^{16384}$$ cells, our swarm barely has any particles, massively failing our first assumption.
Subdividing further only makes things worse, since smaller cells increase the total number of cells.

Another point to note: the data we care about is not spread uniformly through space.
It is hypothesized that our swarm of dog images lies near a thin, much lower-dimensional surface within $$\mathbb{R}^{16384}$$.
This is known as the _manifold hypothesis_.
Away from this thin "sheet," nearly every cell has close to zero density, while the vanishingly small fraction of cells the sheet passes through are extremely dense, but only within the sheet's thickness.
This also breaks our second assumption: if you cross the sheet within a cell, the density jumps from enormous to nearly zero over a tiny distance, so it cannot be close to constant across the cell.

<!-- placeholder: (Figure of a sheet in a 3d cube made up of cubes to illustrate this point) -->
{% include figure.liquid path="assets/img/2027-04-30-flow-matching-as-particles/fig06_sheet_voxels.png" class="img-fluid" alt="A thin curved sheet passing through a cube divided into small cubes" %}
<div class="caption">A thin curved sheet inside a cube split into 10 × 10 × 10 cells. Only the 183 highlighted cells that the sheet passes through hold any density. Right: along a vertical line, the density jumps from almost 0 to very large within a single cell.</div>

Does this make our particle picture useless for real data? Not quite.
The second assumption fails only because we insisted on dividing all of $$\mathbb{R}^{16384}$$ into identical cubes.
If we instead restrict ourselves to the region where the data actually lives (the sheet itself) and lay our cells out along it, the density varies slowly from cell to cell.
Furthermore, our dataset hands us exactly the swarm that sits on this sheet!
This points to a different strategy.
Instead of calculating the dog distribution directly, we can start from a swarm we already know how to sample, such as a Gaussian, and rearrange it.
Suppose there exists some transformation $$T$$ that takes each particle of the Gaussian swarm and moves it to a spot on the dog sheet, so that the rearranged swarm is distributed exactly like dog images: every cell along the sheet ends up holding the same density as the original dog swarm.
Then generating a new dog image is easy: sample a particle from the Gaussian and apply $$T$$ to it.
The rest of this post is about how flow matching learns such a $$T$$.

## How to Velocity Match, the Naive Way

To simplify visualizations, instead of working with the high-dimensional dog distribution, let us pick a 2D spiral as the distribution we want to generate from, and a 2D Gaussian as our prior.
We assume we have $$N$$ samples from the spiral, where $$N$$ is large, along with $$N$$ particles from the Gaussian.

<!-- placeholder: (picture of gaussian, picture of spiral) -->
{% include figure.liquid path="assets/img/2027-04-30-flow-matching-as-particles/fig07_gaussian_and_spiral.png" class="img-fluid" alt="Gaussian prior swarm and spiral data swarm side by side" %}
<div class="caption">The prior p₀ (4,000 Gaussian particles, left) and the data p₁ (4,000 spiral particles, right), drawn on the same axes.</div>

The Gaussian swarm gives the positions of our particles at time $$t = 0$$, and the spiral swarm gives their desired positions at time $$t = 1$$.
Naively, we can match each particle from the Gaussian distribution, $$p_0$$, to a randomly chosen partner in the spiral distribution, $$p_1$$.
(In practice, we draw fresh random pairs at every training step.)
If each particle from the prior moves to its partner's position, the Gaussian swarm automatically becomes the data swarm!

<!-- placeholder: (picture of matching) -->
<div class="l-page">
{% include figure.liquid path="assets/img/2027-04-30-flow-matching-as-particles/fig08_random_matching.png" class="img-fluid" alt="Fifty random pairs between Gaussian particles and spiral particles" %}
</div>
<div class="caption">(a) 50 random pairs, with the two swarms drawn apart so the matching is visible. (b) The same pairs in place, where each segment is one velocity v = x₁ − x₀.</div>

For each pair $$i$$, we can assign a constant velocity $$v^i = x_1^i - x_0^i$$.
Moving at this velocity, each particle reaches its partner's position at $$t = 1$$, and we can track the motion of the whole swarm through time.

<!-- placeholder: (slider with time and swarm visualized) -->
<div class="l-page"><iframe src="{{ 'assets/html/2027-04-30-flow-matching-as-particles/fig09_straight_lines.html' | relative_url }}" frameborder='0' scrolling='no' height="589px" width="100%"></iframe></div>
<div class="caption">Drag t or press play. Each of the 3,000 particles moves in a straight line at constant speed, x<sub>t</sub> = (1 − t) x₀ + t x₁, and the Gaussian swarm becomes the spiral at t = 1. Orange: a few particles with their full paths dashed.</div>

Since each particle's velocity is constant, it would seem that all we need is a function approximator $$f$$, say a small MLP, that maps each starting point $$x_0$$ to its velocity.
At sampling time, we could draw a new particle $$x_0$$ from the Gaussian, compute its velocity $$f(x_0)$$, and move it in a single step: $$x_1 = x_0 + f(x_0) \cdot 1$$.
Doing this for many particles, we would hope to see our swarm land on the spiral.

<!-- placeholder: (Demonstration of this, from t = 0 to t = 1, should fail) -->
<div class="l-page"><iframe src="{{ 'assets/html/2027-04-30-flow-matching-as-particles/fig10_naive_one_step.html' | relative_url }}" frameborder='0' scrolling='no' height="629px" width="100%"></iframe></div>
<div class="caption">A small MLP trained to predict x₁ − x₀ from x₀ (5,000 fixed random pairs), applied to fresh Gaussian particles in a single step. The particles bunch up around the middle instead of forming the spiral.</div>

Hmm, that doesn't look like a spiral.
What went wrong?
Perhaps we need more data…

<!-- placeholder: (Demonstration of "spiral" as data increases, should collapse down to a single point at the center of the spiral) -->
<div class="l-page">
{% include figure.liquid path="assets/img/2027-04-30-flow-matching-as-particles/fig11_collapse_vs_data.png" class="img-fluid" alt="One-step samples from the naive model for growing dataset sizes, collapsing to the spiral's mean" %}
</div>
<div class="caption">The same naive model trained on more and more pairs. With few pairs it memorises them and scatters new particles; with more pairs the one-step samples collapse onto the spiral's mean μ₁. Bottom: mean distance of the samples from μ₁ (3 training seeds per size).</div>

## Understanding the Issue

In order to understand why our approach failed, we must understand how a function approximator works, at least conceptually.
A neural network is a smooth function: inputs that are close together produce outputs that are close together.
Mathematically speaking, a network $$f$$ is locally Lipschitz: $$\lvert f(x) - f(y) \rvert \le L \lvert x - y \rvert$$ for nearby inputs $$x$$ and $$y$$, where $$L$$ is a constant.
This smoothness is a large part of why networks generalize so well to inputs they have never seen; the network assigns nearly the same output to every input within a small region.
We can view this as an analogue of our probability cells: while a probability distribution assigns a nearly fixed density to each cell, the network assigns a nearly fixed value to each small cell.

What value, then, is the MLP learning per cell?
Because we are choosing random pairs, the particles within a single cell are matched with partners from across the entire target distribution.
The neural network can only provide one velocity per cell, so it chooses the velocity that minimizes whatever error metric is specified.
If we use the mean squared error $$\lVert f(x_0) - (x_1 - x_0) \rVert^2$$, this is the average velocity of all the particles within that cell.
Thus, for a given cell, we are learning $$\mathbb{E}[x_1 - x_0 \mid x_0]$$, the average over all pairs whose starting point lies in that cell.
Since $$x_1$$ and $$x_0$$ are chosen independently, $$\mathbb{E}[x_1 \mid x_0] = \mathbb{E}[x_1] = \mu_1$$, so the network learns $$\mathbb{E}[x_1 - x_0 \mid x_0] = \mu_1 - x_0$$.

In other words, the network learns a velocity that transports each particle $$x_0$$ to the mean of the target distribution at $$t = 1$$.
Every particle lands at $$\mu_1$$, and the entire swarm collapses onto the center of the spiral.
The particles in a cell are headed to many different places, and no single velocity can send them all there in one step!

<!-- placeholder: (Diagram with cells, click a cell, the particles in it get highlighted in orange, you can track their movement to the spiral distribution) -->
<div class="l-page"><iframe src="{{ 'assets/html/2027-04-30-flow-matching-as-particles/fig12_cell_destinations.html' | relative_url }}" frameborder='0' scrolling='no' height="629px" width="100%"></iframe></div>
<div class="caption">Click any cell to colour its Gaussian particles orange, then drag t to follow them along their straight paths. They spread over the whole spiral, so their average velocity (arrow) points towards μ₁. 20,000 random pairs.</div>

## Engineering the Fix: Flow and Flux

It would seem that we are in a conundrum.
A neural network can only assign one velocity to a cell, but the particles within a cell all have different velocities and destinations.
We make two key observations.
First, a probability distribution is defined entirely by the densities of its cells: two distributions are identical if and only if their cells have the same densities.
So if we can make the density of every cell evolve correctly as the swarm moves, we have captured the evolution of the entire distribution, without tracking any individual particle.
Second, by providing time as an input to the neural network, we can let the velocity assigned to a cell change with time.
Instead of $$f(x)$$, we use $$f(x, t)$$, which assigns a velocity to the cell containing point $$x$$ at time $$t$$.
This matters because a cell's population changes over time: at $$t > 0$$, a particle's position $$x_t = (1 - t) \, x_0 + t \, x_1$$ already carries part of its destination, so the average velocity in a cell can point toward different parts of the spiral at different times.

<!-- placeholder: (Diagram of cells with velocity vectors changing with time, slider attached, can select dt) -->
<div class="l-page"><iframe src="{{ 'assets/html/2027-04-30-flow-matching-as-particles/fig13_cell_velocities.html' | relative_url }}" frameborder='0' scrolling='no' height="629px" width="100%"></iframe></div>
<div class="caption">Each arrow is the average velocity x₁ − x₀ of the training particles inside that cell at time t (1 million random pairs). Choose dt and drag t: orange walkers take steps of dt, each moving with the average velocity of the cell it is in. “Show network” overlays the trained f(x, t), averaged over the same particles.</div>

Since we are free to choose our time step, we pick $$dt$$ small enough that no particle can jump past a neighboring cell in a single step.
This means a cell's density can only change through particles crossing its walls to and from its direct neighbors.
Our continuum assumptions also hold during the flow: at any time $$t < 1$$, the training swarm is the data blurred by Gaussian noise, which spreads the thin data sheet into a smooth cloud.
Only at $$t = 1$$ exactly does it collapse back onto the sheet.

<!-- placeholder: (4x4 cells picture, gif of particles leaving and entering) -->
<div class="l-page"><iframe src="{{ 'assets/html/2027-04-30-flow-matching-as-particles/fig14_cell_crossings.html' | relative_url }}" frameborder='0' scrolling='no' height="609px" width="100%"></iframe></div>
<div class="caption">A 4 × 4 block of cells with 700 moving particles. Each cell shows its live count, and particles that crossed a wall in the last step are orange. Click a cell to follow its ledger, where the change in count always equals entered minus left.</div>

Recall that $$\rho \, dx \, dy = \text{count}/N$$, where we now write the density as $$\rho$$.
Since the cell size and the total number of particles are constant, a change in density means a change in count: $$\Delta\rho \, N \, dx \, dy = \Delta\text{count} = (\text{particles entering}) - (\text{particles leaving})$$.
Since particles only enter and leave through the 4 walls of the cell, we can count the crossings at each wall and sum them.
But with each particle in the cell having a different velocity, how can we count how many cross?

Let us consider only particles crossing the right wall of our cell (cell 1), which it shares with its right neighbor (cell 2).
We take our time step $$dt$$ small enough that no particle travels more than half a cell width: $$\lvert v_x \rvert \, dt \le dx/2$$.
Then every particle that crosses this wall during $$dt$$ must start within half a cell of it, inside the window that runs from the center of cell 1 to the center of cell 2.
This window has width $$dx$$ and height $$dy$$, and it is centered on the wall.
By our second assumption, the population inside any cell-sized window is uniform: particles are spread evenly across it, and their mix of velocities is the same everywhere within it.
Call the density in this window $$\rho_w$$, so the window holds $$\text{count}_w = \rho_w N \, dx \, dy$$ particles.
Group them by $$x$$-velocity: $$n_k$$ particles move with $$x$$-velocity $$v_k$$, so $$\sum_k n_k = \text{count}_w$$.

<!-- placeholder: (Picture of density between two cells) -->
{% include figure.liquid path="assets/img/2027-04-30-flow-matching-as-particles/fig15_window_between_cells.png" class="img-fluid" alt="The cell-sized window centred on the wall between two cells, with particles and velocity arrows" %}
<div class="caption">The window between cell 1 and cell 2: a box of width dx and height dy centred on their shared wall. Black dots are training particles inside it at t = 0.3, with arrows showing how far each moves in dt; ρ<sub>w</sub> is the density in the window.</div>

**Leaving.**
A particle with $$v_k > 0$$ leaves cell 1 through the wall if it starts within $$v_k \, dt$$ to the left of the wall.
Since the $$n_k$$ particles are spread evenly across the window's width $$dx$$, the fraction of them in this strip is $$v_k \, dt / dx$$.
So:

$$
\text{Num}_{\text{leave}} = \sum_{v_k > 0} n_k \, v_k \, \frac{dt}{dx}
$$

**Entering.**
Likewise, a particle with $$v_k < 0$$ enters cell 1 if it starts within $$\lvert v_k \rvert \, dt$$ to the right of the wall:

$$
\text{Num}_{\text{enter}} = \sum_{v_k < 0} n_k \, \lvert v_k \rvert \, \frac{dt}{dx}
$$

Particles with $$v_k = 0$$ never cross.

<div class="l-page"><iframe src="{{ 'assets/html/2027-04-30-flow-matching-as-particles/figA_crossing_strips.html' | relative_url }}" frameborder='0' scrolling='no' height="736px" width="100%"></iframe></div>
<div class="caption">One window with particles grouped by x-velocity v<sub>k</sub>. Drag dt (capped where the fastest particle moves dx/2): the particles that cross the wall are exactly those in the strips of width |v<sub>k</sub>|·dt beside it, and each group's count matches n<sub>k</sub>·|v<sub>k</sub>|·dt/dx up to rounding.</div>

**Net change.**
The change in cell 1's count through this wall is:

$$
\Delta\text{count}_{\text{right wall}} = \text{Num}_{\text{enter}} - \text{Num}_{\text{leave}} = \frac{dt}{dx} \left[ \sum_{v_k < 0} n_k \, \lvert v_k \rvert - \sum_{v_k > 0} n_k \, v_k \right]
$$

For $$v_k < 0$$, $$\lvert v_k \rvert = -v_k$$, so the two sums combine into a single sum over every particle in the window, since each particle moves right, moves left, or is at rest (contributing zero):

$$
= -\frac{dt}{dx} \sum_k n_k \, v_k = -\frac{dt}{dx} \, \text{count}_w \, \bar{v}_w
$$

where $$\bar{v}_w = \left( \sum_k n_k \, v_k \right) / \text{count}_w$$ is the average $$x$$-velocity of all the particles in the window.
Substituting $$\text{count}_w$$:

$$
\Delta\text{count}_{\text{right wall}} = -\frac{dt}{dx} \, \rho_w N \, dx \, dy \, \bar{v}_w = -\rho_w N \, \bar{v}_w \, dy \, dt
$$

Observe that we now have an expression for the change in a cell's particle count through a wall that depends only on the density and average velocity of the particles in a cell-sized window around that wall!
The individual velocities have dropped out entirely.
This means that, for the purpose of counting particles crossing walls, we can pretend every particle near the wall travels at exactly the average velocity, and we get exactly the same answer.
This is precisely the replacement our network makes when it learns a single average velocity per cell.
The only requirement beyond our continuum assumptions is that $$dt$$ be small enough that no particle travels more than half a cell width in one step.

<div class="l-page"><iframe src="{{ 'assets/html/2027-04-30-flow-matching-as-particles/figB_averaging_crossings.html' | relative_url }}" frameborder='0' scrolling='no' height="775px" width="100%"></iframe></div>
<div class="caption">The same window particles moving with their own velocities (left) and all at the window's average velocity v̄<sub>w</sub> (right). As time runs, both panels' net wall crossings follow the same line count<sub>w</sub>·v̄<sub>w</sub>·time/dx, while their kinetic energies stay far apart.</div>

This is rather surprising, as intuitively, you would expect averaging the velocities of a swarm to lose key information about it.
Consider two particles moving at $$+1$$ and $$-1$$.
Their average velocity is 0, yet together they carry kinetic energy $$\tfrac{1}{2} m (1^2 + 1^2) = m$$, while two particles moving at the average velocity carry none.
Any quantity that depends on velocity nonlinearly would be lost when we average.
Counting crossings is special because each particle contributes in proportion to its own velocity, so only the sum, and hence the average, survives.

We can continue the proof for completeness.
The quantity $$J_x = \rho_w \bar{v}_w$$ is known in the literature as the _flux_: the net probability (or fraction of particles) crossing a unit length of wall per unit time, counting rightward crossings as positive and leftward crossings as negative.

The left wall works the same way, except that right-movers now enter the cell and left-movers leave it, which flips the sign: $$\Delta\text{count}_{\text{left wall}} = +\rho N \, \bar{v}_x \, dy \, dt$$, evaluated in the window centered on the left wall.
Adding the two walls:

$$
N \, \Delta\rho \, dx \, dy = N \, dy \, dt \left[ (\rho \bar{v}_x)_{\text{left wall}} - (\rho \bar{v}_x)_{\text{right wall}} \right]
$$

Dividing by $$N \, dx \, dy \, dt$$, the left and right walls contribute $$-\left[ (\rho \bar{v}_x)_{\text{right wall}} - (\rho \bar{v}_x)_{\text{left wall}} \right] / dx$$, which approaches $$-\partial (\rho \bar{v}_x) / \partial x$$ as the cell width approaches 0.

By symmetry, the top and bottom walls contribute $$-\left[ (\rho \bar{v}_y)_{\text{top wall}} - (\rho \bar{v}_y)_{\text{bottom wall}} \right] / dy$$, which approaches $$-\partial (\rho \bar{v}_y) / \partial y$$.

Thus:

$$
\frac{\partial \rho}{\partial t} = -\frac{\partial (\rho \bar{v}_x)}{\partial x} - \frac{\partial (\rho \bar{v}_y)}{\partial y} = -\nabla \cdot (\rho \bar{v})
$$

Notice that this derivation holds for any swarm of conserved particles that satisfies the continuum approximation, which includes most fluids.
In physics, it is called the _continuity equation_.
For our purposes, it tells us that the change in density within a cell depends only on the difference in flux across the cell's walls, which in turn is determined purely by the density and average velocity of the nearby particles.

<div class="l-page"><iframe src="{{ 'assets/html/2027-04-30-flow-matching-as-particles/figC_continuity_check.html' | relative_url }}" frameborder='0' scrolling='no' height="469px" width="100%"></iframe></div>
<div class="caption">A numerical check with 4 million training particles (random pairs). Left: ∂ρ/∂t from cell counts at t ± h. Middle: −∇·(ρv̄) from the measured flux through each wall, with flux arrows J = ρv̄. Right: one point per cell. The two agree closely; at late t the gap grows because 0.5-wide cells are too coarse for the sharpening spiral, and it shrinks with dx = 0.25.</div>

We now have our guarantee.
Imagine two swarms: the training swarm, whose particles travel along their straight lines, and a swarm of sampled "walkers" that we move using our network's velocities.
Both start with the same density at $$t = 0$$ (the Gaussian).
At every step, the network gives each cell exactly the training swarm's average velocity there, so by the continuity equation every wall carries the same flux in both swarms, and every cell's density changes by the same amount.
The two swarms therefore still match after the first step.
By induction, we can observe that this matching will hold until $$t = 1$$, where the training swarm is the spiral.
In the limit of small steps and a well-trained network, the walkers end up distributed exactly like our data.

<div class="l-page"><iframe src="{{ 'assets/html/2027-04-30-flow-matching-as-particles/figD_density_match.html' | relative_url }}" frameborder='0' scrolling='no' height="799px" width="100%"></iframe></div>
<div class="caption">Cell densities of the training swarm (left) and of 1 million walkers moved by the trained network f(x, t) from the demo below (middle). With 100 steps the total-variation distance between them stays below 0.016 at all t (two independent training swarms differ by about 0.005); with 4 steps it grows to about 0.35.</div>

For training, this means we never have to simulate the training swarm.
We sample a training pair $$(x_0, x_1)$$ and a time $$t$$, compute the particle's position $$x_t = (1 - t) \, x_0 + t \, x_1$$, and pair it with its velocity $$x_1 - x_0$$.
(Rather than stepping through every $$dt$$, we can simply sample $$t$$ at random between 0 and 1.)
Repeating this for many pairs gives us a dataset of triples $$(x_t, t, x_1 - x_0)$$, and training our network $$f(x, t)$$ on them with mean squared error teaches it the average velocity $$\bar{v}(x, t)$$ around any point at any time.
To sample from the target distribution, we draw $$x_0$$ from the prior and repeatedly update its position in small steps, $$x(t + dt) = x(t) + f(x(t), t) \, dt$$, from $$t = 0$$ to $$t = 1$$.

We retrain our flow model from above following this procedure and overlay the velocity at each cell across time.
Sampling a fresh batch of $$N$$ points, we observe that the newly sampled set converges to the spiral distribution.

<!-- placeholder: (Include a diagram of this evolution with slider dt, should converge on spiral distribution) -->
<div class="l-page"><iframe src="{{ 'assets/html/2027-04-30-flow-matching-as-particles/fig16_fm_sampling.html' | relative_url }}" frameborder='0' scrolling='no' height="609px" width="100%"></iframe></div>
<div class="caption">The time-conditioned network f(x, t) trained on random pairs, sampling fresh Gaussian walkers with Euler steps. Pick the number of steps and drag t. Violet arrows show f at each cell centre for the current step. With 1 step every walker lands near μ₁, as with the naive model; with more steps the walkers reach the spiral. Right: mean distance to the spiral against the number of steps.</div>

This is the same algorithm introduced by Lipman et al. (2023)<d-cite key="lipman2023flow"></d-cite> in their seminal work on flow matching, and independently as rectified flow by Liu et al. (2022)<d-cite key="liu2022flow"></d-cite>.

## How Can We Speed It Up?

The single most painful part of our flow model is that sampling from it can take significant time, since we are bound by our step size $$dt$$.
Tracking the trajectory of a single particle requires stepping through the model $$1/dt$$ times, which can be too slow depending on the use case.
Notice that the straighter a trajectory is, the fewer steps we need to trace it accurately: a perfectly straight trajectory traveled at constant speed can be traced exactly in a single step.
Thus, we can speed up sampling by making each walker's velocity change as little as possible along its path.

<!-- placeholder: (create diagram of curved vs straight path for a particle) -->
<div class="l-page">{% include figure.liquid path="assets/img/2027-04-30-flow-matching-as-particles/figF1_curved_vs_straight.png" class="img-fluid" %}</div>
<div class="caption">One walker traced through two trained models: (a) the time-conditioned model trained on random pairs, and (b) the same model trained on optimal-transport pairs, introduced below. Black: the walker's path with 100 small steps. Coloured: the same walker with 1, 2 and 4 Euler steps; the numbers in the corner give how far each lands from the 100-step endpoint. The curved path is missed badly even with 4 steps, while the straight path is traced almost exactly with 1.</div>

Note that we modeled each particle's velocity as constant anyway, so how did the trajectories become so curved?
Recall that our network learns the average velocity of all the training particles passing through a cell at time $$t$$.
Thus, each particle in a cell pulls the cell's velocity towards it.
This means that in cells where particles disagree about where to go, the average velocity matches none of them, so at generation time, walkers following it get pulled off of any straight line.
If we could ensure that the particles passing through a cell at any given time had nearly the same velocity, we could increase the straightness of any sampled walker's trajectory.

An intuitive resolution might then be to select matchings in a way that minimizes the total variance in velocity across the whole map.
Mathematically, we want pairings $$(x_0^i, x_1^i)$$, where $$x_0^i$$ is a particle in the prior swarm and $$x_1^i$$ is its partner in the target swarm, such that the variance of the velocities $$v^i = x_1^i - x_0^i$$ is minimized.
Using the identity $$\mathrm{Var}(X) = \mathbb{E}[X^2] - \mathbb{E}[X]^2$$, we can rewrite this as

$$
\mathrm{Var}(v) = \mathbb{E}\left[\lvert v \rvert^2\right] - \left\lvert \mathbb{E}[v] \right\rvert^2
$$

Since every particle is used exactly once, the average velocity is the same for every matching: it is just the mean of the target distribution minus the mean of the prior,

$$
\mathbb{E}[v] = \frac{1}{N} \sum_{i=1}^{N} \left(x_1^i - x_0^i\right) = \mu_1 - \mu_0
$$

As this is a fixed quantity, minimizing the variance in velocity is equivalent to minimizing

$$
\mathbb{E}\left[\lvert v \rvert^2\right] = \frac{1}{N} \sum_{i=1}^{N} \left\lvert x_1^i - x_0^i \right\rvert^2
$$

This simply minimizes the total squared distance between prior particles and their target matches.
This problem is well known as optimal transport, and can be readily solved with an algorithm!

<!-- placeholder: (diagram showing how optimal transport pairings have lower variance, some substantial number of particles and their partner should be displayed, with time as a visualized axis, shift the spiral distribution to the right, should be seen next to random distribution) -->
<div class="l-page"><iframe src="{{ 'assets/html/2027-04-30-flow-matching-as-particles/figF2_pairing_variance.html' | relative_url }}" frameborder='0' scrolling='no' height="1025px" width="100%"></iframe></div>
<div class="caption">The same 4,000 Gaussian particles and 4,000 spiral particles, paired at random, by optimal transport within batches, or by one exact optimal-transport solve. Top: every pair drawn with time running left to right (the spiral is shifted right); dark dots are the particles at time t. Bottom left: the swarm at time t, with each cell shaded by the variance of the velocities of the particles inside it; click a cell to pick out its particles. Bottom right: the velocity x₁ − x₀ of every pair. Every pairing has the same mean velocity μ₁ − μ₀, but optimal transport shrinks the global variance (7.37 to 1.12) and, more importantly, the variance inside each cell. Drag t towards 0 to see cells light up again even under optimal transport.</div>

You might notice that reducing the global velocity variance does not necessarily mean that the velocity is consistent within any single cell.
In fact, optimal transport actually allows us to bound the difference in velocity between two nearby particles as a function of their distance, for times not very close to 0 or 1.
We prove this claim below, but the proof may be skipped.

Note that OT finds the matching that minimizes the total squared distance traveled.
As a consequence, no single swap of partners can lower that total.
That is, given two pairs $$(a, b)$$ and $$(c, d)$$, where $$a$$ and $$c$$ are distinct particles from the prior swarm and $$b$$ and $$d$$ are their partners in the target swarm, treating distance as the squared $$\ell_2$$-norm, we have that:

$$
\begin{aligned}
\lvert a - b \rvert^2 + \lvert c - d \rvert^2 &\le \lvert a - d \rvert^2 + \lvert c - b \rvert^2 \\
\lvert a \rvert^2 - 2 a \cdot b + \lvert b \rvert^2 + \lvert c \rvert^2 - 2 c \cdot d + \lvert d \rvert^2 &\le \lvert a \rvert^2 - 2 a \cdot d + \lvert d \rvert^2 + \lvert c \rvert^2 - 2 c \cdot b + \lvert b \rvert^2 \\
a \cdot b + c \cdot d &\ge a \cdot d + c \cdot b \\
(a - c) \cdot (b - d) &\ge 0
\end{aligned}
$$

Observe that $$g_0 = a - c$$ is the starting gap between the two particles (the arrow pointing from one particle to the other), while $$g_1 = b - d$$ is the ending gap.
Since both particles move in straight lines at constant speed, the gap at time $$t$$ can then be written as:

$$
g(t) = (1 - t) \, g_0 + t \, g_1
$$

<!-- placeholder: (Visualization of this occurring between two particles, with the gap vector changing linearly, and a - c, b - d illustrated, these can be points chosen to make this point more clear) -->
<div class="l-page"><iframe src="{{ 'assets/html/2027-04-30-flow-matching-as-particles/figF3_gap_vector.html' | relative_url }}" frameborder='0' scrolling='no' height="490px" width="100%"></iframe></div>
<div class="caption">Drag a, b, c and d. (a) Two particles moving a → b and c → d at constant speed, with the gap g(t) between them. (b) The gaps g₀, g(t) and g₁ drawn from one origin: the tip of g(t) slides along the straight line from g₀ to g₁. (c) The difference between the two particles' velocities (orange) against the bound |g(t)| / (t(1 − t)) (violet). While g₀ · g₁ ≥ 0, as optimal transport guarantees, the bound holds at every t. Press "Swap partners" to pair a with d and c with b instead: the particles nearly collide, and the bound fails in the shaded region.</div>

$$
\lvert g(t) \rvert^2 = (1 - t)^2 \lvert g_0 \rvert^2 + t^2 \lvert g_1 \rvert^2 + 2 (1 - t) \, t \, g_0 \cdot g_1
$$

Since the cross term is $$\ge 0$$, as $$g_0 \cdot g_1 \ge 0$$:

$$
\begin{aligned}
\lvert g(t) \rvert^2 &\ge (1 - t)^2 \lvert g_0 \rvert^2 + t^2 \lvert g_1 \rvert^2 \\
\lvert g(t) \rvert^2 &\ge (1 - t)^2 \lvert g_0 \rvert^2, \quad \lvert g(t) \rvert^2 \ge t^2 \lvert g_1 \rvert^2 \\
(1 - t) \lvert g_0 \rvert &\le \lvert g(t) \rvert, \quad t \lvert g_1 \rvert \le \lvert g(t) \rvert \\
\lvert g_0 \rvert &\le \frac{\lvert g(t) \rvert}{1 - t}, \quad \lvert g_1 \rvert \le \frac{\lvert g(t) \rvert}{t}
\end{aligned}
$$

Recall that we are searching for a bound on the difference between the velocities of particles $$a$$ and $$c$$.
Writing out this difference:

$$
(b - a) - (d - c) = b - a - d + c = (b - d) - (a - c) = g_1 - g_0
$$

The difference in the particles' velocities is just the difference between their ending gap and their starting gap!
By the triangle inequality:

$$
\lvert g_1 - g_0 \rvert \le \lvert g_0 \rvert + \lvert g_1 \rvert \le \frac{\lvert g(t) \rvert}{1 - t} + \frac{\lvert g(t) \rvert}{t} = \lvert g(t) \rvert \cdot \frac{1}{t (1 - t)}
$$

Suppose we consider $$t \in [0.1, 0.9]$$.
Then the maximum difference of velocity between any two particles that are a distance $$h = \lvert g(t) \rvert$$ away from each other is $$\lvert g_1 - g_0 \rvert \le \tfrac{100}{9} h \approx 11.1 h$$.
Thus, optimal transport pairings give us a bound on the velocity difference that two nearby particles can have, for time not close to 0 or 1!
This gives us a Lipschitz-like bound on the difference in velocity within a cell, thus we should expect learned velocities for $$t \in [0.1, 0.9]$$ to be significantly straighter.
This will allow us to take larger step sizes.
Perhaps we can get away with one step…?

<div class="l-page"><iframe src="{{ 'assets/html/2027-04-30-flow-matching-as-particles/figE_straightness.html' | relative_url }}" frameborder='0' scrolling='no' height="958px" width="100%"></iframe></div>
<div class="caption">Learned velocity fields for random pairs (left) and minibatch optimal-transport pairs (right), with 150 walkers drawing their 100-step paths. Bottom left: how far each walker's velocity strays from its own straight line x₁ − x₀, integrated over t: 1.56 for random pairs, 0.00035 for optimal-transport pairs. Bottom right: spread of training velocities inside a cell over t.</div>

<!-- placeholder: (Demo of flow matching MLP with larger step size in the middle). -->
<div class="l-page"><iframe src="{{ 'assets/html/2027-04-30-flow-matching-as-particles/fig17_ot_vs_random.html' | relative_url }}" frameborder='0' scrolling='no' height="685px" width="100%"></iframe></div>
<div class="caption">The same walkers under two models, trained on random pairs (left) and on minibatch optimal-transport pairs (right). Orange: Euler paths with the chosen step schedule; grey: 100 small steps. With one big step from t = 0.1 to 0.9, the optimal-transport model still lands on the spiral while the random-pair model does not.</div>

Solving optimal transport exactly between two distributions is around $$O(N^3)$$.
Thus, matching large datasets can be intractable.
Tong et al. (2024)<d-cite key="tong2024improving"></d-cite> and Pooladian et al. (2023)<d-cite key="pooladian2023multisample"></d-cite> sidestep this by sampling batches and computing non-crossing velocities for those batches.
With large enough batches, this greatly reduces the number of particle collisions within a cell and the number of steps needed to generate a new data point.
Pushing this to its limit, generating in a single step, is an active frontier; consistency models (Song et al., 2023)<d-cite key="song2023consistency"></d-cite> and MeanFlow (Geng et al., 2025)<d-cite key="geng2025mean"></d-cite> are good starting points.

## Conclusion

And with that, our tour of flow matching concludes.
To summarize what we have accomplished: we first illustrated how a moving swarm of particles can transform one probability distribution into another.
Then, by showing that the evolution of a distribution can be tracked through the densities of small cells, and that the average velocity of the particles within each cell is all we need to track those densities, we explained why flow matching can learn averaged velocities.
Finally, we showed that to increase sampling speed, we can generate straighter paths with optimal transport.
All this without touching a single Jacobian… Nice!

<div class="disclaimer" markdown="1">

### Disclaimers

All text in this post was handwritten by the authors.
The figures and their captions were generated by Claude (Anthropic) from the authors' descriptions of the desired content; this included training the small models shown in the figures.
Claude was also used to typeset the equations in LaTeX and correct typos.

</div>
