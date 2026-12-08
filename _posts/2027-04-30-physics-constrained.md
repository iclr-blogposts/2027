---
layout: distill
title: Learning dynamics under physical constraints
description: When it comes to enforcing constraints on trajectories, methods that learn the dynamics of a physical system and methods that learn how to sample trajectories have more in common than you could think. This blog highlights their similarities in terms of algorithms and study how physical constraints affect the trajectories they generate, on a 2-dimensional Ordinary Differential Equation (ODE) whose trajectories spiral onto the unit circle.
date: 2027-04-30
future: true
htmlwidgets: true
hidden: false

# Anonymize when submitting
authors:
  - name: Anonymous

# must be the exact same name as your blogpost
bibliography:  2027-04-30-physics-constrained.bib 

toc:
  - name: Enforcing physical constraints, a task shared between two communities
    subsections:
      - name: Two communities learning to simulate dynamics...
      - name: ... enforcing physical constraints under a common framework
  - name: "Our playground: the spiral landing system and its constraints"
    subsections:
      - name: An ODE that spirals onto the circle
      - name: The two constraints
  - name: Simulating the spiral landing system
    subsections:
      - name: Without constraints
      - name: Guidance strategies during trajectory generation
  - name: Conclusion

_styles: |
  /* TODO markers (remove before submission) */
  .todo { color:#c2410c; background:rgba(234,88,12,.12); border:1px solid rgba(234,88,12,.45); border-radius:4px; padding:0 .35em; font-weight:600; font-size:.9em; }
  html[data-theme="dark"] .todo { color:#fb923c; background:rgba(251,146,60,.14); }
  /* Pink highlight box */
  .pinkbox { background:#f5f6f8; border:1px solid #d9dde3; border-left:5px solid #9aa1ab; border-radius:6px; padding:.9em 1.2em; margin:1.2em 0; }
  .pinkbox ul { margin:.4em 0 0; }
  /* cbox: grey box for each of the two constraints */
  .cbox { background:#f5f6f8; border-radius:6px; padding:.7em 1.1em; margin:.8em 0; }
  .cbox p { margin:0; }
  .kpi { margin:-.4rem 0 1.4rem; padding:.35rem .8rem; display:inline-block; background:#f5f6f8; border-radius:6px; font-size:.9em; color:#555; }
  html[data-theme="dark"] .kpi { background:rgba(255,255,255,.05); color:inherit; }
  .fig-space { margin:1.8rem 0; }
  html[data-theme="dark"] .cbox { background:rgba(255,255,255,.05); }
  html[data-theme="dark"] .pinkbox { background:rgba(255,255,255,.05); border-color:rgba(255,255,255,.15); border-left-color:#8b929c; }
  .pk-grid { display:grid; grid-template-columns:1fr 1fr; gap:1.2rem; margin-top:.6rem; }
  @media (max-width:760px) { .pk-grid { grid-template-columns:1fr; } }
  .pk-grid > div + div { border-left:1px dashed #f9a8d4; padding-left:1.2rem; }
  @media (max-width:760px) { .pk-grid > div + div { border-left:none; padding-left:0; } }
  .pk-grid .pk-title { margin:0 0 .3rem; }
  .pk-grid ul { margin:0; padding-left:1.1rem; font-size:.92em; }

  /* algorithm box */
  .algo { margin:1.4rem 0; padding:.4rem 1.2rem; border-left:4px solid #2b7bba; background:rgba(43,123,186,.07); border-radius:0 10px 10px 0; }
  html[data-theme="dark"] .algo { background:rgba(90,162,220,.13); }
  .algo .algo-note { margin:.6rem 0 .5rem; padding-top:.55rem; border-top:1px dashed rgba(43,123,186,.35); font-size:.88em; opacity:.85; }

  /* family colours: green = dynamics-learning, purple = generative */
  d-article { --dyn:#2e9e6a; --dyn-bg:#eaf6ef; --gen:#8e5cc4; --gen-bg:#f3edfa; }
  html[data-theme="dark"] d-article { --dyn:#4fc08d; --dyn-bg:rgba(79,192,141,.12); --gen:#b48be0; --gen-bg:rgba(180,139,224,.13); }
  .fam { margin:1rem 0; padding:.6rem 1.1rem; border-left:4px solid; border-radius:0 10px 10px 0; }
  .fam p:last-child { margin-bottom:0; }
  .fam-dyn { border-color:var(--dyn); background:var(--dyn-bg); }
  .fam-gen { border-color:var(--gen); background:var(--gen-bg); }
  .fam-dyn strong:first-child { color:var(--dyn); }
  .fam-gen strong:first-child { color:var(--gen); }
  .fam-grid { display:grid; grid-template-columns:1fr 1fr; gap:1rem; margin:1rem 0; }
  @media (max-width:760px) { .fam-grid { grid-template-columns:1fr; } }
  .fam-grid .fam { margin:0; font-size:.9em; }
  .fam-grid .fam-title { margin:.2rem 0 .5rem; font-weight:700; font-size:1.05em; }
  .fam-dyn .fam-title { color:var(--dyn); }
  .fam-gen .fam-title { color:var(--gen); }
  .fam-grid .fam-defs { margin:.4rem 0; padding-left:1.1rem; }
  .fam-grid .fam-algo { margin:.6rem 0 .2rem; padding:.5rem .5rem .5rem 1.8rem; border-top:1px dashed currentColor; }
  .fam-dyn .fam-algo { border-color:var(--dyn); }
  .fam-gen .fam-algo { border-color:var(--gen); }

  /* side-fig: small figure in the left margin on wide screens, zooms on hover (like the CFM blog) */
  .side-fig { max-width:420px; margin:1rem auto; }
  @media (min-width:1280px) {
    d-article .side-fig { position:relative; height:0; margin:0; max-width:none; overflow:visible; }
    .side-fig figure { position:absolute; top:0; right:calc(100% + 2rem); width:220px; margin:0;
      padding:.4rem; border-radius:8px; background:rgba(0,0,0,.045); font-size:.75em; line-height:1.35;
      transform-origin:top left; transition:transform .25s ease; z-index:5; }
    html[data-theme="dark"] .side-fig figure { background:rgba(255,255,255,.06); }
    .side-fig figure:hover { transform:scale(2); z-index:100; box-shadow:0 6px 24px rgba(0,0,0,.18); background:var(--global-bg-color); }
    .side-fig figcaption { margin-top:.3rem; }
  }
  /* side-fig.right: same, but in the right margin */
  @media (min-width:1280px) {
    d-article .side-fig.right figure {
      right:auto;
      left:calc(100% + 2rem);
      transform-origin:top right;   /* zoom towards the text, not off-screen */
    }
  }


  /* pk-trio: dynamics methods in the left margin, text in the middle, generative methods in the right margin (wide screens only) */
  d-article .pk-trio { display:grid; grid-template-columns:1fr 1fr; gap:1.2rem; align-items:start; }
  .pk-trio > .pk-text { grid-column:1 / -1; order:-1; }
  .pk-trio .pk-title { margin:0 0 .3rem; }
  .pk-trio ul { margin:0; padding-left:1.1rem; font-size:.92em; }
  .pk-trio > .pk-gen { border-left:1px dashed #f9a8d4; padding-left:1.2rem; }
  @media (max-width:760px) { d-article .pk-trio { grid-template-columns:1fr; } .pk-trio > .pk-gen { border-left:none; padding-left:0; } }
  @media (min-width:1280px) {
    d-article .pk-trio { grid-column:screen; padding:0 1.5rem; grid-template-columns:minmax(0,1fr) minmax(0,704px) minmax(0,1fr); gap:2rem; }
    .pk-trio > .pk-text { grid-column:auto; order:0; }
    .pk-trio > .pk-gen { border-left:none; padding-left:0; }
    .pk-trio > .pk-dyn, .pk-trio > .pk-gen { font-size:.82em; line-height:1.45; padding:.35rem .6rem; border-radius:6px; background:rgba(0,0,0,.045); }
    html[data-theme="dark"] .pk-trio > .pk-dyn, html[data-theme="dark"] .pk-trio > .pk-gen { background:rgba(255,255,255,.06); }
    .pk-trio > .pk-dyn, .pk-trio > .pk-gen { width:50%; min-width:200px; }
    .pk-trio > .pk-dyn, .pk-trio > .pk-gen { margin-top:-6rem; } /* raise the margin bubbles */
    .pk-trio > .pk-dyn { justify-self:end; }   /* hugs the text on the left */
    .pk-trio > .pk-gen { justify-self:start; } /* hugs the text on the right */
    .pk-trio .pk-title { margin:0 0 .15rem; }
    .pk-trio ul { padding-left:.9rem; }
  }
  d-article tr:has(.dyn) td { background:var(--dyn-bg); }
  d-article tr:has(.gen) td { background:var(--gen-bg); }
  d-article tr:has(.dyn) td:first-child { border-left:4px solid var(--dyn); }
  d-article tr:has(.gen) td:first-child { border-left:4px solid var(--gen); }
  /* inline method names in family colour */
  .c-dyn { color:var(--dyn); font-weight:600; }
  .c-gen { color:var(--gen); font-weight:600; }
  /* constraint colours: blue = along the trajectory, gold = landing angles */
  d-article { --traj:#2563eb; --traj-bg:rgba(37,99,235,.06); --land:#a16207; --land-bg:rgba(202,138,4,.08); }
  html[data-theme="dark"] d-article { --traj:#60a5fa; --traj-bg:rgba(96,165,250,.10); --land:#facc15; --land-bg:rgba(250,204,21,.09); }
  .c-traj { color:var(--traj); font-weight:600; }
  .c-land { color:var(--land); font-weight:600; }
  d-article details.dyn-toggle.traj { --tg:var(--traj); --tg-bg:var(--traj-bg); --tg-line:rgba(37,99,235,.28); }
  d-article details.dyn-toggle.land { --tg:var(--land); --tg-bg:var(--land-bg); --tg-line:rgba(202,138,4,.32); }

  /* collapsible callouts: .dyn-toggle (blue, default) and .dyn-toggle.warn (amber) */
  d-article { --tg:#2b7bba; --tg-bg:rgba(43,123,186,.06); --tg-line:rgba(43,123,186,.28); }
  d-article details.dyn-toggle.warn { --tg:#c2410c; --tg-bg:rgba(234,88,12,.06); --tg-line:rgba(234,88,12,.3); }
  html[data-theme="dark"] d-article { --tg:#5aa2dc; --tg-bg:rgba(90,162,220,.10); --tg-line:rgba(90,162,220,.3); }
  html[data-theme="dark"] d-article details.dyn-toggle.warn { --tg:#fb923c; --tg-bg:rgba(251,146,60,.10); --tg-line:rgba(251,146,60,.3); }

  d-article details.dyn-toggle {
    margin:1.6rem 0; background:var(--tg-bg);
    border:1px solid var(--tg-line); border-left:4px solid var(--tg);
    border-radius:0 10px 10px 0; overflow:hidden;
  }
  d-article details.dyn-toggle > summary {
    display:flex; align-items:center; gap:.8rem;
    padding:.75rem 1rem; cursor:pointer; list-style:none;
    font-size:.95rem; line-height:1.4; color:inherit;
  }
  d-article details.dyn-toggle > summary::-webkit-details-marker { display:none; }
  d-article details.dyn-toggle > summary:hover { background:var(--tg-line); }
  d-article details.dyn-toggle > summary strong { font-weight:500; }
  d-article details.dyn-toggle .dyn-badge {
    flex:0 0 auto; white-space:nowrap;
    padding:.2rem .6rem; border:1.5px solid var(--tg); border-radius:999px;
    color:var(--tg); background:transparent;
    font-size:.68rem; font-weight:700; letter-spacing:.06em; text-transform:uppercase;
  }
  d-article details.dyn-toggle .dyn-arrow {
    flex:0 0 auto; margin-left:auto; color:var(--tg);
    font-size:1rem; transition:transform .2s ease;
  }
  d-article details.dyn-toggle[open] .dyn-arrow { transform:rotate(45deg); }
  d-article details.dyn-toggle .dyn-content {
    padding:.4rem 1.1rem 1rem; border-top:1px solid var(--tg-line);
  }
  d-article details.dyn-toggle .dyn-content .fam ul { margin:0; padding-left:1.1rem; }

  d-article .table-responsive { overflow-x:auto; width:100%; }
---

## TL;DR

<div class="pinkbox" markdown="1">
  <strong>What is this blog about ?</strong>
 There are two important families of methods to generate physical sequences : <span class="c-dyn">integration-based methods</span> such as Neural Ordinary Differential Equations <d-cite key="chen2026neuralordinarydifferentialequations"></d-cite> and <span class="c-gen">sampling-based methods</span> such as trajectory flow matching <d-cite key="chamon2025constrainedsamplingprimalduallangevin"></d-cite>. When physical constraints exist, we show that both types of methods can enforce them using similar mechanisms. In this blog, we build a common framework. 

<img src="{{ 'assets/img/2027-04-30-physics-constrained/framework.svg' | relative_url }}" alt="Integration-based and sampling-based approaches" style="width:100%; height:auto;">

| Method | Type | Constraint operator | Constraint enforced |
|---|---|---|---|
| <span class="dyn"></span>SNODE <d-cite key="white2024stabilizedneuraldifferentialequations"></d-cite> | Integration-based | Gradient | Asymptotic |
| <span class="dyn"></span>PNODE <d-cite key="pal2025semiexplicitneuraldaeslearning"></d-cite> | Integration-based | Projection | Exact |
| <span class="gen"></span>Constrained Sampling (primal-dual) <d-cite key="chamon2025constrainedsamplingprimalduallangevin"></d-cite> | Sampling-based | Gradient | In expectation |
| <span class="gen"></span>Constrained Sampling (split) <d-cite key="blanke2026strictlyconstrainedgenerativemodeling"></d-cite> | Sampling-based | Projection | Exact |
| <span class="gen"></span>DPS <d-cite key="chung2024diffusionposteriorsamplinggeneral"></d-cite> | Sampling-based | Gradient | Asymptotic|



<strong>Why is it interesting ?</strong>
By understanding these approaches under a common lense, we put forward algorithmic concepts that can be transfered from one family to the other, and can help design new strategies. We identify on which cases they perform best, using a simple 2D physical system.

</div>


## Enforcing physical constraints, a task shared between two communities
In the world of physics modelisation, data-driven approaches represent cheap alternatives to classical numerical modelling, ranging from **Neural Ordinary Differential Equations (NODE)**<d-cite key="chen2026neuralordinarydifferentialequations"></d-cite>, that learn the dynamics from trajectory points, to **generative methods**, that simulate trajectories based on a learned distribution of states.

As many physical systems present continuous constraints called **algebraic constraints** ,i.e., that is respected continuously along any trajectory (for example conservation laws) or **final constraints** that should be respected at the end of the simulation (for control purposes), many methods have been developped to enforce these constraints on the learnt dynamics <d-cite key="white2024stabilizedneuraldifferentialequations"></d-cite> <d-cite key="pal2025semiexplicitneuraldaeslearning"></d-cite> or distributions <d-cite key="chamon2025constrainedsamplingprimalduallangevin"></d-cite> <d-cite key="blanke2026strictlyconstrainedgenerativemodeling"></d-cite> <d-cite key="chung2024diffusionposteriorsamplinggeneral"></d-cite>, in the hope of stabilizing or improving the model's simulations .

Although dynamics-learning and generative methods to enforce physical constraints appear different at first, they do not fundamentally differ and can be understood under a common **prediction-correction** framework that we will present here. 

### Two communities learning to simulate dynamics...

**Setting.** We consider the dynamical equation of a physical system:

$$\frac{dx}{dt} = f(x), \qquad x(t) \in \mathbb{R}^d,$$

here an Ordinary Differential Equation (ODE). The trajectories are generated by using a numerical solver $S$ (such as Euler forward, Runge-Kutta schemes) with a time step $\Delta t$, starting from the initial condition $x_0 = x(0)$:

$$x(t + \Delta t) = S\big(x(t), f, \Delta t\big).$$

**Constraints.** We suppose our system presents an **algebraic constraint**, i.e., a constraint that is respected continuously along any trajectory:

$$g(x) = 0, \qquad g : \mathbb{R}^d \to \mathbb{R}^m,$$

and we call $$\mathcal{C} = \{x \in \mathbb{R}^d : g(x) = 0\}$$ the constraint set or manifold of constraints .


**Two families of learned models.**

As both <span class="c-dyn">integration-based</span> and <span class="c-gen">sampling-based</span> litteratures are very wide , we choose representative approaches for both, respectively: dynamics-learning methods and generative methods. 

<div class="fam fam-dyn" markdown="1">

**Dynamics-learning methods** learn the vector field, $f_\theta \approx f$, and integrate it in time with the same solver, such as NODEs <d-cite key="chen2026neuralordinarydifferentialequations"></d-cite>: $\hat x(t + \Delta t) = S\big(\hat x(t), f_\theta, \Delta t\big)$.
</div>

<div class="fam fam-gen" markdown="1">

**Generative methods** learn to transport a simple prior $p_0$ (usually $\mathcal{N}(0, I)$) to the distribution of trajectories conditioned on the initial state. 
$f_\theta$ is then a velocity field (flow matching) or a score $\nabla \log p_{\theta}$ (diffusion). Here, the model learns the conditional distribution of the whole trajectory, $p_\theta\big(x(\Delta t), \dots, x(T) \mid x_0\big)$, and generates it at once. (Autoregressive models, which learn $p_\theta\big(x(t + \Delta t) \mid x(t)\big)$ and generate one step at a time, are another option that we do not study here.)
</div>


### ... enforcing physical constraints under a common framework {#enforcing-physical-constraints-under-a-common-framework}
Let's consider the following task : learning how to simulate trajectories of an ODE under some algebraic constraint. Constrained integration of the learned dynamics and constrained sampling from a generative model share a common framework. Indeed both methods split the simulation into a **learned forward step** followed by a **correction step**. We describe this framework in the algorithm below :

<div class="algo" markdown="1">

**Algorithm: learned step + correction**

**Inputs:** A neural network $f_\theta$, a correction operator $\mathcal{P}_{k}$, step sizes $h_k$, and the initial distribution $p_0$. 

1. Sample $x^0 \sim p_0$.
2. For $k = 0, \dots, K-1$:
   - learned forward step: $\tilde x^{k+1} = x^k + h_k\, f_\theta(x^k, k)$ (here Euler, could be another numerical or learned solver)
   - correction: $x^{k+1} = \mathcal{P}_{k}\big(\tilde x^{k+1}\big)$
3. Return the whole sequence $x^0, \dots, x^K$ (dynamics) or only $x^K$ (generative).

<p class="algo-note"><em>Note:</em> the correction operator \(\mathcal{P}_k\) can be hand-designed (e.g. an exact projection onto \(\mathcal{C}\) or a gradient of the constraint) or learned by a neural network \(\mathcal{P}_{\psi,k}\) with parameters \(\psi\).</p>
</div>

To better understand how this algorithm operates for constrained dynamics-learning and constrained generative sampling, we detail the inputs for each family below, with one major difference: the simulated time that either describes a <span class="c-dyn">physical time</span> or a <span class="c-gen"> sampling time </span>. 

<div class="fam-grid">

<div class="fam fam-dyn">
  <p class="fam-title">Constrained dynamics-learning </p>
  <p><strong>\(k\) indexes the physical time</strong>, meaning: \(x^k = x_{k \Delta t}\) with \(h_k = \Delta t\) is the solver time step. Every iterate is a physical state, so the constraint is enforced <em>along the trajectory</em>.</p>
  <ul class="fam-defs">
    <li>\(d\): state dimension</li>
    <li>\(f_\theta : \mathbb{R}^d \to \mathbb{R}^d,\; x \mapsto f_\theta(x)\)</li>
    <li>\(\mathcal{P}_{k} : \mathbb{R}^d \to \mathbb{R}^d\): correction operator of \(x\)</li>
    <li>\(p_0 = \mathcal{N}(0, I_d)\): initial conditions</li>
  </ul>
  <ol class="fam-algo">
    <li>Sample \(x^0 \sim p_0\).</li>
    <li>For \(k = 0, \dots, K-1\):<br>
      \(\tilde x^{k+1} = x^k + h_k\, f_\theta(x^k)\)<br>
      \(x^{k+1} = \mathcal{P}_{k}(\tilde x^{k+1})\)</li>
    <li>Return the trajectory \(x^0, \dots, x^K\).</li>
  </ol>
</div>

<div class="fam fam-gen">
  <p class="fam-title"> Constrained generative sampling</p>
  <p><strong>\(k\) indexes the sampling time</strong>, meaning: \(h_k\) is the sampling time step, from noise \(X^0\) to a sample trajectory \(X^K\). Intermediate states are not physical, so only the <em>final sample</em> must satisfy the constraint.</p>
  <ul class="fam-defs">
    <li>\(X = [x_1, \dots, x_N] \in \mathbb{R}^{d \times N}\): a whole trajectory</li>
    <li>\(f_\theta : \mathbb{R}^{d\times N} \to \mathbb{R}^{d\times N},\; X \mapsto f_\theta(X)\)</li>
    <li>\(\mathcal{P}^N_{k}(X) = [\mathcal{P}_{k}(x_1), \dots, \mathcal{P}_{k}(x_N)]\)</li>
    <li>\(p_0 = \mathcal{N}(0, I_{d\times N})\): noise</li>
  </ul> 
  <ol class="fam-algo">
    <li>Sample \(X^0 \sim p_0\).</li>
    <li>For \(k = 0, \dots, K-1\):<br>
      \(\tilde X^{k+1} = X^k + h_k\, f_\theta(X^k, k)\)<br>
      \(X^{k+1} = \mathcal{P}^N_{k}(\tilde X^{k+1})\)</li>
    <li>Return only \(X^K\).</li>
  </ol>
</div>


</div>

<div class="pk-trio">
    <div class="pk-dyn">
      <p class="pk-title c-dyn"><span class="c-dyn">Dynamics-learning</span></p>
      <ul>
        <li><strong>Projected NODE (PNODE)</strong> <d-cite key="pal2025semiexplicitneuraldaeslearning"></d-cite>: \(\mathcal{P}_k = \mathcal{P}_{\mathcal{C}} \, \forall k \leq K \), the exact projection onto \(\mathcal{C}\) (closed form or solved iteratively). </li>
        <li><strong>Stabilized NODE (SNODE)</strong> <d-cite key="white2024stabilizedneuraldifferentialequations"></d-cite>: the correction operator directly modifies \(f_\theta\) into \(f_\theta - \gamma G^{+}g\)where $G^+$ is the Moore-Penrose pseudoinverse of the Jacobian of $g$. When the solver is Euler, it translates into the schedule \(\mathcal{P}_k(\tilde x) = \tilde x - \gamma h_k G^{+}(\tilde x)g(\tilde x)\). As described in <d-cite key="pal2025semiexplicitneuraldaeslearning"></d-cite>, it corresponds to a single step of the full projection \(\mathcal{P}_\mathcal{C}\). </li>
      </ul>
    </div>
<div class="pk-text" markdown="1">

We now have a general view of how both families can enforce physical constraints when simulating trajectories. In particular, both rely on a correction operator $$\mathcal{P}_k$$ that it is applied many times to enforce the constraint. There are actually various ways to apply it, depending on a schedule indexed by $$k$$. By specifying this schedule of $P_{k}$, we retrieve existing methods in the litterature, for <span class="c-dyn">dynamics-learning</span> and <span class="c-gen">generative methods</span>:

</div>
    <div class="pk-gen">
      <p class="pk-title c-gen"><span class="c-gen"> Generative methods </span></p>
      <ul>
        <li><strong>Final state projection </strong>  <d-cite key="utkarsh2025physicsconstrainedflowmatchingsampling"></d-cite> :\(\mathcal{P}_k = \mathrm{Id}\) for \(k &lt; K\), and \(\mathcal{P}_K=\mathcal{P}_{\mathcal{C}}\), i.e., no correction on the intermediate noisy states, only on the final state.</li>
        <li> <strong> Primal Dual Constrained Sampling</strong> <d-cite key="chamon2025constrainedsamplingprimalduallangevin"></d-cite> : similarly to SNODE, the projection is guided via a stochastic gradient step towards \(\mathcal{C}\), i.e., \(\mathcal{P}_k(\tilde x) = \tilde x - \alpha_k^top \nabla g(\tilde x) + \sqrt{2\tau_k} \epsilon\).It is then alternated with a dual step to update the weight \alpha_k.</li>
      </ul>
    </div>
  </div>

<br>
More methods can be classified into this **prediction-correction** framework. If you are curious, we detail some state-of-the-art (SOTA) approaches in the following table.

<details class="dyn-toggle">
  <summary>
    <span class="dyn-badge">Taxonomy</span>
    <strong> Identification of prediction and correction step of SOTA methods</strong>
    <span class="dyn-arrow">＋</span>
  </summary>

  <div class="dyn-content" markdown="1">


We report this analysis for various state-of-the-art methods in the following table. This taxonomy is non exhaustive, but gives examples for both families.

<div class="table-responsive" markdown="1">

| Method | Loop index $$k$$ | $$f_\theta$$ learns | Correction $$\mathcal{P}_{k}$$ | Constraint enforced |
|---|---|---|---|---|
| <span class="dyn"></span>Neural ODE (baseline) | Physical time | Vector field $$f$$ | None | – |
| <span class="dyn"></span> SNODE <d-cite key="white2024stabilizedneuraldifferentialequations"></d-cite> | Physical time | Vector field $$f$$ | $$\mathcal{P}_k(x)=x-\gamma h_k G^{+}(x)g(x)$$ | $$\mathcal{C}$$ is asymptotically stable. |
| <span class="dyn"></span>PNODE <d-cite key="pal2025semiexplicitneuraldaeslearning"></d-cite> | Physical time | Vector field $$f$$ | $$\mathcal{P}_k= \mathcal{P}_{\mathcal{C}}$$, projection onto $$\mathcal{C}$$ using Newton's method with a fixed Jacobian.| Full projection onto $$\mathcal{C}$$ at each step. |
| <span class="gen"></span>GenCast <d-cite key="price2024gencastdiffusionbasedensembleforecasting"></d-cite>, Autoregressive conditional diffusion <d-cite key="kohl2024benchmarkingautoregressiveconditionaldiffusion"></d-cite> | Physical time + inner sampling loop | Conditional score of $$p(x_{t+\Delta_t}\mid x_t)$$ | None | – |
| <span class="gen"></span>Constrained Sampling (primal-dual) <d-cite key="chamon2025constrainedsamplingprimalduallangevin"></d-cite> | Sampling time | Score function | Langevin sampling with correction: $$\mathcal{P}_k(x)= x - \lambda_k^\top \nabla g(x) + \sqrt{2\tau_k} \epsilon $$. Dual steps are interleaved between each steps. | Generated distribution satisfies the constraint in expectation, $$\mathbb{E}[g(x)]=0 \quad $$. |
| <span class="gen"></span>Constrained Sampling (split) <d-cite key="blanke2026strictlyconstrainedgenerativemodeling"></d-cite> | Sampling time | Score | Variable splitting: the sampling and constraint are decorellated by adding a variable $$z$$. The algorithm alternates a sampling step and a projection onto $$\mathcal{C}$$. $$\mathcal{P}_k(x)= x - \tau \rho (x - z + \mu_k) + \sqrt{2\tau} \epsilon_k$$ | The final sample $x$ follows the  constraint in expectation, its projection z strictly respects it. |
| <span class="gen"></span>DPS <d-cite key="chung2024diffusionposteriorsamplinggeneral"></d-cite> | Sampling time | Score function $s_{\theta}(x_t, t)$ | $$\mathcal{P}_k(x)= - \zeta J^T \Vert h(\hat{x_0}(x_t)) \Vert^2$$ where $h$ is the constrainte to satisfy and $J = \frac{d \hat{x_0}}{d x_t}$| Soft constraint |


</div>

  </div>
</details>


 In the rest of this blog, we investigate a representant of each family: <span class="c-dyn">SNODE</span> and <span class="c-gen">Primal Dual Constrained Sampling</span>. We will test both on a 2D ODE whose trajectories spiral onto the unit circle. Let's discover our playground in the next section...

## Our playground: the spiral landing system and its constraints

We choose a simple 2D system with both type of constraints in order to easily visualize and understand the impact of the methods on the predicted trajectories.

### An ODE that spirals onto the circle

<div class="side-fig">
{% include figure.liquid path="assets/img/2027-04-30-physics-constrained/rockets_gt.gif" class="img-fluid rounded" caption="This system ressembles rockets landing onto the Earth, right ?" %}
</div>

The equation: for $z = (z_1, z_2) \in \mathbb{R}^2$ (here the state is $x = z$, with $d = 2$):

$$
\dot z = \Bigl(1 - \frac{1}{\lVert z \rVert}\Bigr) M z,
\qquad M = \begin{pmatrix} -1 & -\alpha \\ \alpha & -1 \end{pmatrix},
$$

where $\alpha \in \mathbb{R}$ controls the rotation ($\alpha = 2$ throughout).

In polar coordinates $z = r(\cos\theta, \sin\theta)$, the system decouples:

$$
\begin{cases}
\dfrac{dr}{dt} = -(r - 1) \\[6pt]
\dfrac{d\theta}{dt} = \alpha\,\dfrac{r - 1}{r}
\end{cases}
$$

The radius relaxes to 1 independently of $\theta$, and the rotation stops as the point lands. The closed-form solution is

$$
r(t) = 1 + (r_0 - 1)\,e^{-t},
\qquad
\theta(t) = \theta_0 + \alpha \log r_0 - \alpha \log\bigl(1 + (r_0 - 1)e^{-t}\bigr).
$$

### The two constraints


<div class="cbox" markdown="1">
<span class="c-traj">Constraint along the trajectory (algebraic).</span> We have $\frac{d\theta}{dr}=\frac{-\alpha}{r}$, meaning $I(\theta, r)=\theta-\alpha \ln(r)$ is constant along a trajectory. In carthesian coordinates, it writes $I(x,y)=\arctan(y/x) + \alpha \ln(\sqrt{x^2+y^2})$ and we have the algebraic constraint $g(x,y)=I(x,y)-I(x_0,y_0)=0$.
</div>

<div class="cbox" markdown="1">
<span class="c-land">Final constraint: landing angles (attractor).</span> Every trajectory lands on the unit circle: $g(z) = \lVert z \rVert^2 - 1 = 0$ as $t \to \infty$. A start at $(r_0, \theta_0)$ lands at angle $\theta_\infty = \theta_0 + \alpha \log r_0$.
</div>

With three classes of initial angle $\theta_0 \in \{0.3\pi, 0.8\pi, 1.5\pi\}$ and $r_0 \sim \mathrm{LogNormal}(0, \sigma^2)$, $\sigma = 0.15$, the landing angles are exactly Gaussian, $\theta_\infty \sim \mathcal N(\theta_0, (\alpha\sigma)^2)$:

{% include figure.liquid path="assets/img/2027-04-30-physics-constrained/landing_angles_gt.png" class="img-fluid rounded" caption="Final states: landing points on the unit circle (left) and their angle distribution per class (right)." %}

## Simulating the spiral landing system

<div class="cbox" markdown="1">
It's finally time to test dynamics-learning and generative approaches in the simulation of the spiral landing system ! We first inspect baseline approaches without any constraints before testing their constrained counterparts. 
</div>

### Without constraints
**Same start, three trajectories.** All models start from the same Gaussian initial points $z_0 \sim \mathcal N(0, I_{2})$. We first simulate our system without imposing any constraint during training, using <span class="c-dyn">NODE</span> for the dynamics-learning methods and <span class="c-gen">flow matching on trajectories</span> $X \in \mathbb{R}^{d \times N}$ for the generative methods.

<div class="fig-space" markdown="1">
{% include figure.liquid path="assets/img/2027-04-30-physics-constrained/traj_gt_node_fmtraj.gif" class="img-fluid rounded" caption="Ground truth, neural ODE and flow matching trajectory simulation from the same initial points." %}
</div>

We can now visualize the simulation time distinction between the two methods: the ground truth (GT) and neural ODE trajectories advance the 2D state in the <span class="c-dyn">physical time</span> (left and middle panels), while the trajectory flow matching (FM) iteratively refine a trajectory in the <span class="c-gen">sample time</span> (right panel).

Qualitatively and quantitatively, the <span class="c-dyn">NODE</span> trajectories are accurately reproducing the true ones  with a Mean Squared Error <span class="c-dyn">(MSE) on the test set of $1.31e-2$</span>, while the <span class="c-gen">flow matching</span> ones are a bit noisier with a <span class="c-gen">MSE on the test set of $4.92e-2$</span>. 


**But do these methods also respect the different constraints we defined ?** 

<details class="dyn-toggle traj">
  <summary>
    <span class="dyn-badge">Along the trajectory</span>
    <strong> Are the models satisfying the algebraic constraint?</strong>
    <span class="dyn-arrow">＋</span>
  </summary>
  <div class="dyn-content" markdown="1">

We can check if these methods conserve the invariant metric $I(x,y)$ along the trajectories. We plot $g(x_t,y_t)$ along the 100 test trajectories and for our three models, a value of 0 meaning that the constraint is respected.

{% include figure.liquid path="assets/img/2027-04-30-physics-constrained/constraint_gt_node_fmtraj.png" class="img-fluid rounded" caption="Evolution of the algebraic constraint along trajectories over time." %}

- **GT:** As expected, all GT trajectories respect the algebraic constraint for all timesteps.
- **<span class="c-dyn">NODE</span>:** is quite good at respecting the algebraic constraint as well, with $g(x_t,y_t)$ overall centered around 0 and with only some trajectories drifting away.
- **<span class="c-gen">Flow matching</span>:** although overall centered around 0 too, is more noisy and less constrained with more amplitude in the error.

_NB: For flow matching, the $x$ axis is the physical time, as in other panels, not the sampling time. Here the constraint is computed on the trajectories obtaines at the end of the sampling._

  </div>
</details>

<details class="dyn-toggle land">
  <summary>
    <span class="dyn-badge">Landing angles</span>
    <strong> Is the distribution of landing angles respected ?</strong>
    <span class="dyn-arrow">＋</span>
  </summary>
  <div class="dyn-content" markdown="1">

We can also check if the final constraint is respected. Starting from three classes of initial angle $$\theta_0 \in \{0.3\pi, 0.8\pi, 1.5\pi\}$$ with $r_0 \sim \mathrm{LogNormal}(0, 0.15^2)$, the ground truth spreads each class into $\mathcal N(\theta_0, (\alpha\sigma)^2)$ on the circle. We compare the landing-angle distributions of the three models (using the 1-Wasserstein distance to the ground truth as metric).

{% include figure.liquid path="assets/img/2027-04-30-physics-constrained/landing_angles_gt_node_fmtraj.png" class="img-fluid rounded" caption="Angle distributions at the start (dashed lines: $\theta_0$) and at landing, per angle class. On the learned models' panels, the ground-truth landing histogram is outlined." %}

We observe that when no constraint is enforced during training, the dynamical learning does not respect the landing constraint:

- **<span class="c-dyn">NODE</span>:** it produces a distribution centered at the true mean but over-representing some angles.
- **<span class="c-gen">Flow matching</span>:** On the other hand, the generative approach almost perfectly fit the ground truth landing angles distribution. 

<details>
<summary><strong>To go further: explaining NODE landing distributions</strong></summary>

It is common to observe drift or <strong>amplification of errors along a trajectory simulated using a NODE</strong>: indeed, even the smallest error in the prediction of the dynamic $F_\theta$ is amplified along a trajectory as you leave the attractor seen during training <d-cite key="list2024differentiabilityunrolledtrainingneural"></d-cite>. 

Another phenomenom possibly responsible for the over-representation of certain landing angles is called <strong>over-fitting</strong>: the angles and landing angles seen during training are not evenly distributed across the 2D space, creating biases in the model that could be pushing too strongly towards these angles. 

{% include figure.liquid path="assets/img/2027-04-30-physics-constrained/node_distrib_train.png" class="img-fluid rounded" caption="Training states and their densities (left), NODE landing distributions and top 20% training landing angles (right)" %}

We observe on the figure on the left that the denser areas (yellowish colors) are mostly on landed states on the circle, revealing an imbalance in the training set. Furthermore, the figure on the right hint at an overfitting on these states, since the top 20% landing angles overlap some (but not all) over-represented landing angles in the NODE predictions.


</details>

  </div>
</details>

<div class="cbox" markdown="1">
**Conclusion.** We see that both approaches are complementary:

- **<span class="c-dyn">NODE</span>:** The method is better at preserving the constraint along trajectories as it learns the true dynamic. But it does not map the Gaussian distribution of initial angles to the correct distribution of landing angles, over-representing some of them.
- **<span class="c-gen">Flow matching</span>:** Succeeds in preserving the mapping between initial and final distributions of angles, but does not preserve the algebraic constraint as tightly as NODE.

These observations further motivate the usage of methods to enforce constraints, that we investigate in the next section. 
</div>

### Guidance strategies during trajectory generation

In this section, we want to enforce $g(x_t,y_t)=0$ for every timestep of the predicted trajectory. Since projecting can become very costly in realistic settings, we rather focus on methods that "guide" the trajectory towards the constraint manifold $\mathcal{C}$ : <span class="c-dyn">SNODE</span> and <span class="c-gen">Primal Dual Constrained Sampling</span>.

<div class="fam fam-dyn" markdown="1">

<strong><span class="c-dyn">Reminder </span></strong> The idea of <span class="c-dyn">SNODE</span> is to directly modify the Neural ODE with a term that “nudges” back the trajectory to the manifold of algebraic constraint $$\mathcal{C}=\{x, g(x)=0\}$$: 
$$
\dot{\hat x} = f_\theta(\hat x) - \gamma S(\hat x )g(\hat x).
$$

The manifold $\mathcal{C}$ is asymptotically Lyapunov-stable in the SNODE under certain constraints for the stabilization matrix $S$, which they choose to be the Moore-Penrose pseudoinverse of the Jacobian of $g$ at $\hat x$, $G^+=J_g^T(J_g J_g^T)^{-1}$, with $J_g$ the Jacobian matrix of $g$. 

</div>


<div class="fam fam-gen" markdown="1">
<strong><span class="c-gen">Reminder </span></strong> The idea of <span class="c-gen">Primal Dual</span> constrained algorithm is to see the distribution matching problem as a primal-dual optimisation problem. 
$$ \underset{q \in \mathcal{P}_2(\mathbb{R}^d)}{\text{minimize}} \;
    KL(q \| p) \quad \text{subject to } \mathbb{E}_{x \sim q}[g(x)] = 0 $$ 
    
where $p$ is the learned distribution and $g$ the constraint function. 
<br>
A primal-dual resolution of this problem is composed of a loop of two steps, first step to guide the trajectory with the gradient of the constraint and then dual step to adjust the parameter controlling the strengh of the guidance.

$$x_{s+1} = x_{s} - \tau_s \nabla_x (\log p(x_s) + \lambda^T g(x_s))
          + \sqrt{2 \tau_s}\,\epsilon, 
\qquad \epsilon \sim \mathcal{N}(0,1)
$$

$$\lambda_{s+1} = \lambda_s + \eta g(x_s)$$

_NB: It is important to note that this algorithm is initially developed for diffusion and uses the score function in guidance, so we adapted the algorithm for the flow matching framework._

<details>
<summary><strong>When should we apply the projection during generative sampling?</strong></summary>

Applying the projection requires the state to be already physically consistent. The sampling process implies that, during the first steps, the intermediate states are very noisy. Applying a physical constraint on very noisy states can be highly counterproductive as the gradient are very diverging and strong, therefore requiring a constant that is really small. This increases the difficulty to choose the correct $\lambda$ and $\eta$ to obtain concluant results. Here we apply the at the end of the sampling when 90% of the transport has already been done. 

</details>
</div>



<div class="side-fig">
{% include figure.liquid path="assets/img/2027-04-30-physics-constrained/traj_node_snode.gif" class="Neural ODE and Stabilized NODE trajectories from the same initial points." %}
</div>

<div class="side-fig right">
{% include figure.liquid path="assets/img/2027-04-30-physics-constrained/traj_fmtraj_fmtrajpd.gif" class="FM on trajectory and FM on trajectory with primal-dual constraint from the same initial points." %}
</div>


On test trajectories, <span class="c-dyn">NODE</span> and <span class="c-dyn">SNODE</span> perform similarly, with respective <span class="c-dyn">MSE of $1.63e-2$ and $1.82e-2$</span>.
On the contrary, <span class="c-gen">FM constrained</span> slightly improves the <span class="c-gen">MSE from $4.93e-2$ to $2.03e-2$</span>. The <span class="c-gen">FM</span> algorithm is still less precise than the neural ODE ones as it struggles to land the lasts points of the trajectory exactly on the circle. 

**How do these methods perform on the conservation of the two constraints ?** 

<details class="dyn-toggle traj">
  <summary>
    <span class="dyn-badge">Along the trajectory</span>
    <strong>Are the models satisfying the algebraic constraint?</strong>
    <span class="dyn-arrow">＋</span>
  </summary>
  <div class="dyn-content" markdown="1">

{% include figure.liquid path="assets/img/2027-04-30-physics-constrained/constraint_node_snode_fmtraj_fmtrajpd.png" class="img-fluid rounded" caption="Algebraic constraint along the trajectories for neural ODE and SNODE (top) and FM and constrained FM (bottom)." %}

#### <span class="c-dyn">SNODE</span>

- SNODE generally better enforce the algeabric constraint with a reduced error around 0 compared to NODE. 
- However, a few curves (blue, pink) drift in the early steps of the simulation: SNODE can perturb the initial trajectories, which temporarily breaks the constraint. But <strong>these trajectories are brought back to the constraint at the end of the simulation</strong>, which is precisely what we expect from a <strong>guidance strategy</strong>. 

  → Indeed, SNODE is designed to be asymptotically stable for the manifold of constraint, meaning it is <strong>designed to prevent any divergences in the long term</strong>. Thanks to this property, SNODE also reduces the final drifts in $g(x_t,y_t)$ observed with NODE. 


#### <span class="c-gen">FM with Primal-Dual constraint</span>

 - The addition of primal-dual constraint successfully <strong>reduces the error on the final trajectory</strong>.
 - Additionally, guidance for flow matching is hard to tune: the primal and dual constants ($\lambda$ and $\eta$) impact the size of the gradient steps at each sampling step. We can see that the model struggle to place points exactly on the circle. 

   _NB: the plotted trajectories show that some points of the trajectory are still not in the correct temporal order. Indeed, <strong>the algebraic constraint works to bring back points on the correct spiral but does not constrain the temporal order</strong>._

</div>
</details>

<details class="dyn-toggle land">
  <summary>
    <span class="dyn-badge">Landing angles</span>
    <strong>Is the distribution of landing angles respected ?</strong>
    <span class="dyn-arrow">＋</span>
  </summary>
  <div class="dyn-content" markdown="1">

{% include figure.liquid path="assets/img/2027-04-30-physics-constrained/landing_angles_node_snode_fmtraj_fmtrajpd.png" class="img-fluid rounded" caption="Angle distributions at the start (dashed lines: $\theta_0$) and at landing, per class for Neural ODE and SNODE (top), FM and FM constrained (bottom)." %}

#### <span class="c-dyn">SNODE</span>
- We observe that the model with the constraint is now <strong>very good at mapping the initial gaussian distribution of angles</strong>. 

  → Even though SNODE can perturbate the trajectories, <strong>the manifold of the constraint remain asymptotically stable</strong>, that is to say the constraint is progressively pushed to $\mathcal{C}$. This is why the model is good when we look at the final angle, but can be less good during the trajectory (that are quite short here).

#### <span class="c-gen">FM with Primal-Dual constraint</span>

- The unconstrained FM algorithm is already good at generating the test distributions, but <strong>the primal-dual constraint guidance helps correct some of the diverging trajectories and improve the final distribution of landing angles</strong>.
- Despite not completely landing on the circle, the overall distribution of angles matches the distribution from the test dataset. 

</div>
</details>

<div class="cbox" markdown="1">
**Conclusion** 
- The guidance strategies applied here to <span class="c-dyn">NODE</span> and <span class="c-gen">trajectory FM</span> improve the results for both algebraic and final distribution constraints. 

- Furthermore, the <span class="c-dyn">dynamics-learning SNODE</span> and <span class="c-gen">generative Primal Dual</span> have similar effects on the respect of the constraints: since they guide asymptotically towards it but do not strictly enforce it at each timestep, the benefits are mostly visible in the long-term, at the end of the simulations. 
</div>

## Conclusion

In this blog, we showed that enforcing physical constraints on <span class="c-dyn">integration-based methods</span> and <span class="c-gen">sampling-based methods</span> can be explained under a common framework, which we explicitly provide : a learned step and a correction step.

In the end, integrating dynamics and sampling processes  **boil down to integrating equations**. It is therefore not surprising that similar constraining methods have been developed in their respective literatures.

We also studied representatives of each family on a 2D system, and showed that each has its own specificities, due to the way they generate trajectories. 
- Without constraints, NODE better preserves the algebraic constraint along trajectories, while flow matching better recovers the distribution of landing angles. 
- Guidance strategies improve both constraints especially at the end of the trajectory.
Depending on whether you need to generate <span class="c-gen">distributions of trajectories</span> or need <span class="c-dyn">flexibility in time resolution</span>, one family may be better suited than the other.

Bridging these approaches shows that both literatures could borrow from each other's processes, which widens the sources of inspiration for future work.
