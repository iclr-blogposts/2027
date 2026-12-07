---
layout: distill
title: Training Looped Reasoning Models to Learn Attractors
description: >
  Human reasoning can be seen as a dynamical process: we start from an initial
  guess and refine it until convergence, thinking longer on harder problems.
  Looped reasoning models implement this by repeatedly applying a shared block
  to a latent state, but looping alone is not enough for convergent dynamics.
  With a fixed 2M-parameter looped Transformer on Sudoku-Extreme, we compare
  the latent dynamics learned using four training strategies. We find that the
  training strategy determines whether the model learns solutions as
  stationary, stable, and path-independent attractors, and whether extra
  test-time steps improve performance.
date: 2027-04-30
future: true
htmlwidgets: true

# Anonymize when submitting
authors:
  - name: Anonymous

# Camera-ready author block (uncomment only after acceptance):
# authors:
#   - name: First Author
#     url: ""
#     affiliations:
#       name: Affiliation

bibliography: 2027-04-30-loop-reasoning-attractors.bib

toc:
  - name: What are the dynamics of correct reasoning?
  - name: Experimental setup
    subsections:
      - name: Task and model
      - name: Training strategies
  - name: How training shapes reasoning dynamics
    subsections:
      - name: Stationarity
      - name: Residual analysis and dynamic halting
      - name: Stability
      - name: Path independence
  - name: What triggers the attractor regime?
  - name: Discussion
  - name: Conclusion

_styles: >
  .iframe-frame {
    border: 0;
    border-radius: 12px;
    overflow: hidden;
    background: transparent;
  }
  .iframe-frame iframe {
    display: block;
    width: 100%;
    border: 0;
  }
  d-article > p,
  d-article > ol li,
  d-article > ul li,
  d-article .callout-box,
  d-article details.tech-details .td-body p,
  d-article figure figcaption,
  d-article details.tech-details .td-caption {
    text-align: justify;
    text-justify: inter-word;
    hyphens: auto;
    -webkit-hyphens: auto;
  }
  d-article figure {
    margin-top: 1.25rem;
    margin-bottom: 1.6rem;
  }
  d-article figure figcaption {
    margin-top: 0.55rem;
    font-size: 13.5px;
    line-height: 1.55;
    color: rgba(0, 0, 0, 0.62);
  }
  d-article figure figcaption strong {
    color: rgba(0, 0, 0, 0.85);
    font-weight: 600;
  }
  .callout-box {
    background: #fafafa;
    border-left: 3px solid var(--global-theme-color, #b509ac);
    padding: 0.95rem 1.2rem;
    margin: 1.5rem 0 1.75rem;
    font-size: 0.96rem;
    line-height: 1.6;
  }
  .strategy-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 14px;
    line-height: 1.5;
  }
  .strategy-table th,
  .strategy-table td {
    padding: 0.6rem 0.75rem;
    border-bottom: 1px solid rgba(0, 0, 0, 0.1);
    text-align: left;
    vertical-align: top;
  }
  .strategy-table thead th {
    border-bottom: 1.5px solid rgba(0, 0, 0, 0.2);
    font-weight: 600;
    color: rgba(0, 0, 0, 0.82);
  }
  d-article details.tech-details {
    background: #f5f5f4;
    border: 1px solid rgba(40, 40, 40, 0.08);
    border-radius: 10px;
    margin: 1.35rem 0 2rem;
    padding: 0;
    color: #282828;
    overflow: visible;
    transition: border-color 0.15s ease;
  }
  d-article details.tech-details.l-body-outset {
    grid-column: middle;
  }
  d-article details.tech-details:hover {
    border-color: rgba(40, 40, 40, 0.16);
  }
  d-article details.tech-details summary {
    list-style: none;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    padding: 13px 18px;
    color: #282828;
    user-select: none;
  }
  d-article details.tech-details summary::-webkit-details-marker {
    display: none;
  }
  d-article details.tech-details summary:focus-visible {
    outline: 2px solid rgba(40, 40, 40, 0.35);
    outline-offset: -2px;
    border-radius: 10px;
  }
  d-article details.tech-details .td-heading {
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-width: 0;
  }
  d-article details.tech-details .td-kicker {
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    font-size: 10.5px;
    font-weight: 600;
    letter-spacing: 0.07em;
    text-transform: uppercase;
    color: rgba(40, 40, 40, 0.52);
    line-height: 1.2;
  }
  d-article details.tech-details .td-title {
    font-size: 15px;
    font-weight: 500;
    color: #282828;
    line-height: 1.38;
  }
  d-article details.tech-details .td-toggle {
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-size: 12px;
    font-weight: 500;
    color: rgba(40, 40, 40, 0.56);
    flex-shrink: 0;
    transition: color 0.15s ease;
  }
  d-article details.tech-details summary:hover .td-toggle {
    color: #282828;
  }
  d-article details.tech-details .td-toggle::before {
    content: "Show";
  }
  d-article details.tech-details[open] .td-toggle::before {
    content: "Hide";
  }
  d-article details.tech-details .td-chev {
    width: 14px;
    height: 14px;
    transition: transform 0.18s ease;
  }
  d-article details.tech-details[open] .td-chev {
    transform: rotate(180deg);
  }
  d-article details.tech-details .td-body {
    margin: 0 12px 12px;
    padding: 18px 20px 16px;
    background: #ffffff;
    border-radius: 7px;
  }
  d-article details.tech-details .td-body p {
    margin: 0 0 14px;
    font-size: 14.8px;
    line-height: 1.65;
    color: #282828;
  }
  d-article details.tech-details .td-body p:last-child {
    margin-bottom: 0;
  }
  d-article details.tech-details .td-fig-single img {
    display: block;
    width: 100%;
    height: auto;
    margin: 6px 0 8px;
  }
  d-article details.tech-details .td-caption {
    margin: 8px 0 0;
    font-size: 13px;
    line-height: 1.55;
    color: rgba(0, 0, 0, 0.62);
  }
  d-article details.tech-details .td-caption strong {
    color: rgba(0, 0, 0, 0.85);
    font-weight: 600;
  }
  d-article figure.hero-figure {
    margin: -0.5rem 0 2rem;
  }
  d-article figure.hero-figure img {
    display: block;
    width: 100%;
    height: auto;
    border-radius: 6px;
  }
  d-article figure.anim-figure img {
    display: block;
    width: 100%;
    height: auto;
    border-radius: 8px;
    border: 1px solid rgba(40, 40, 40, 0.08);
  }
  d-article aside.concept-aside {
    grid-column: text;
    max-width: 280px;
    margin: 0.4rem auto 1.25rem;
    padding: 0;
  }
  d-article aside.concept-aside img {
    display: block;
    width: 100%;
    height: auto;
    border-radius: 6px;
  }
  @media (min-width: 1260px) {
    d-article aside.concept-aside {
      grid-column: gutter-start / screen-end;
      width: 224px;
      max-width: none;
      height: 0;
      overflow: visible;
      margin: 4.5rem 0 0 0;
      align-self: start;
    }
  }
  @media (min-width: 1400px) {
    d-article aside.concept-aside {
      width: 244px;
    }
  }
  img.theme-dark { display: none !important; }
  img.theme-light { display: block !important; }
  html[data-theme="dark"] img.theme-light { display: none !important; }
  html[data-theme="dark"] img.theme-dark { display: block !important; }
  @media print {
    html[data-theme] img.theme-dark { display: none !important; }
    html[data-theme] img.theme-light { display: block !important; }
  }
  html[data-theme="dark"] d-article figure figcaption,
  html[data-theme="dark"] d-article details.tech-details .td-caption {
    color: rgba(232, 232, 232, 0.70);
  }
  html[data-theme="dark"] d-article figure figcaption strong,
  html[data-theme="dark"] d-article details.tech-details .td-caption strong {
    color: rgba(232, 232, 232, 0.92);
  }
  html[data-theme="dark"] .callout-box {
    background: #232326;
    color: #e8e8e8;
  }
  html[data-theme="dark"] .strategy-table,
  html[data-theme="dark"] .strategy-table.table-dark {
    background: transparent !important;
    color: #e8e8e8;
  }
  html[data-theme="dark"] .strategy-table th,
  html[data-theme="dark"] .strategy-table td {
    border-bottom-color: rgba(255, 255, 255, 0.12);
    background: transparent !important;
  }
  html[data-theme="dark"] .strategy-table thead th {
    border-bottom-color: rgba(255, 255, 255, 0.24);
    color: rgba(232, 232, 232, 0.92);
  }
  html[data-theme="dark"] d-article details.tech-details {
    background: #242427;
    border-color: rgba(255, 255, 255, 0.10);
    color: #e8e8e8;
  }
  html[data-theme="dark"] d-article details.tech-details:hover {
    border-color: rgba(255, 255, 255, 0.20);
  }
  html[data-theme="dark"] d-article details.tech-details summary,
  html[data-theme="dark"] d-article details.tech-details .td-title {
    color: #e8e8e8;
  }
  html[data-theme="dark"] d-article details.tech-details .td-kicker,
  html[data-theme="dark"] d-article details.tech-details .td-toggle {
    color: rgba(232, 232, 232, 0.56);
  }
  html[data-theme="dark"] d-article details.tech-details summary:hover .td-toggle {
    color: #e8e8e8;
  }
  html[data-theme="dark"] d-article details.tech-details .td-body {
    background: #1e1e21;
  }
  html[data-theme="dark"] d-article details.tech-details .td-body p {
    color: rgba(232, 232, 232, 0.88);
  }
  html[data-theme="dark"] d-article figure.anim-figure img {
    border-color: rgba(255, 255, 255, 0.10);
  }
---

<figure class="l-body hero-figure">
  <div class="iframe-frame">
    <iframe src="{{ 'assets/html/2027-04-30-loop-reasoning-attractors/hero_loop_dynamics.html' | relative_url }}" frameborder="0" scrolling="no" height="270px" width="100%"></iframe>
  </div>
  <figcaption>
    <strong>How training objectives shape loop dynamics.</strong> Iterating the same weight-tied Transformer far past its training horizon (\(T = 8\)): fixed-depth BPTT disperses chaotically, random-horizon BPTT forms a narrow pocket surrounded by spurious traps, deep supervision builds a global basin ending in a limit cycle or fixed point, and sample replay carves a steep point attractor.
  </figcaption>
</figure>

## What are the dynamics of correct reasoning?

As humans, when we reason about a problem, we often start with an initial guess, then we refine our answer iteratively until we convince ourselves it is right, and at this point, our answer ceases to change. Ideally, an AI reasoning model should operate on the same principle: repeatedly updating its internal state, refining its answer step by step, and stopping once the answer settles, so that "the answer no longer changes" becomes a proxy for correctness <d-cite key="bai2019deq,du2022iterative,huang2026equilibrium,movahedi2026fixedpoint"></d-cite>.

Reasoning should also be task sensitive: easier problems should take fewer steps than harder ones, allowing us to allocate more compute only when needed ("adaptive computation" <d-cite key="graves2016act,banino2021pondernet,huang2026equilibrium,movahedi2026fixedpoint"></d-cite>). Looped models can allocate extra compute by evolving state trajectories in latent space <d-cite key="geiping2025huginn"></d-cite>, in contrast to chain-of-thought (CoT), which scales test-time compute by generating longer token sequences <d-cite key="wei2022cot"></d-cite>. That's because looped models implement the steps of reasoning by applying a weight-tied block iteratively to a fixed-size latent state <d-cite key="dehghani2019universal,saunshi2025reasoning"></d-cite>, turning the model into a discrete-time dynamical system (autonomous for a fixed input). A growing number of language models are implementing looped architectures <d-cite key="geiping2025huginn,zhu2025scaling,prairie2026parcae"></d-cite>. Understanding the mechanisms and principles governing these models will enable us to improve their capabilities, increase the efficiency of both training and inference, and interpret their behavior more clearly. In this work, we adopt a dynamical systems perspective to further our understanding of looped models.

On its own, looping gives a model the capability to iterate <d-cite key="giannou2023looped,saunshi2025reasoning"></d-cite>, but it does not guarantee that the iterations converge to a good solution. What properties should a looping model have for it to **reason correctly**? We propose three key properties which relate to the network's dynamics. First, the correct solution should be ***stationary***: once the model reaches the answer, additional iterations should not cause drifting or divergence (termed "overthinking" by Bansal et al. <d-cite key="bansal2022endtoend"></d-cite>). This is critical if we want a guarantee that continued looping will not diverge from the correct answer once found. Second, the solution should be ***stable***: small perturbations in the latent state should not alter the answer, and if the answer deviates, the dynamics should pull the trajectory back toward the solution. This property would ensure that any noise in the system (e.g., due to numerical precision errors) or perturbations in the input would not produce an incorrect response. Third, for problems with a unique answer, reasoning should be ***path independent***: regardless of where the process starts or which intermediate trajectory it follows, it should converge to the same correct solution. This ensures that the model's final answer depends only on the input rather than on a specific initialization of the latent state.

To leverage adaptive computation at test time, we need to know that we can reduce computation when it is unnecessary, while ensuring that continued iterations will provide improved results for hard problems. For this to work, we need to have a system that will not change its answer after arriving at a correct solution (stationarity), will not settle on an incorrect answer due to perturbations (stability), and will settle to the correct solution regardless of the starting conditions (path-independence). Hence, the three properties above are important for adaptive computation and test-time scaling.

Prior work enforces some of these properties directly through specialized architectures <d-cite key="winston2020monotone,prairie2026parcae,movahedi2026fixedpoint"></d-cite>, fixed-point solvers <d-cite key="bai2019deq,feinashley2026attractor"></d-cite>, or auxiliary stability penalties <d-cite key="bai2021stabilizing,yang2026stabilizing"></d-cite>. Here, instead of building convergence into the model by design, we fix the architecture to a standard weight-tied Transformer block and the task objective to plain cross-entropy (with no explicit convergence penalty). We then use dynamical-systems tools to diagnose and understand whether our desired properties can emerge from the training strategy alone.

<div class="callout-box">
  <strong>Core question.</strong> Holding a standard 2.1M-parameter weight-tied Transformer block and cross-entropy objective fixed with no explicit convergence penalty, which canonical training strategies induce <em>stationary</em>, <em>stable</em>, and <em>path-independent</em> attractor dynamics?
</div>

We survey four canonical training strategies from the literature:

1. **Fixed-depth backpropagation-through-time (BPTT)**, where the model always iterates for the same number of steps during training, and the loss is applied at the final iteration.
2. **Random-horizon BPTT**, where the loss is applied at random iteration depths.
3. **Deep supervision**, where the model iterates for a long, fixed number of steps. Iterations are split into segments, applying the loss, BPTT, and a weight update to the final steps of each segment before carrying the detached latent state to the next.
4. **Sample replay**, where the model iterates a random number of steps, but its latent states are initialized using states previously stored in a replay buffer.

We use Sudoku-Extreme <d-cite key="wang2025hrm"></d-cite> as our testbed for reasoning. Sudoku-Extreme is a constraint-satisfaction benchmark, consisting of $$9 \times 9$$ Sudoku puzzles, each of which has one unique solution. The puzzle size, and thus the sequence length, is fixed, which decouples the difficulty of the particular puzzle from the model's input length. Thus, we can measure test-time scaling purely by increasing the number of loops at inference, without changing the size of the latent state. Across all experiments, we investigate how the models' behaviour and performance relate to their underlying dynamics. We show below that, under certain training regimes, models can learn solutions as attractors and exhibit the three properties we desire for correct reasoning and test-time scaling: stationarity, stability, and path-independence.

<figure class="l-page">
  <div class="iframe-frame">
    <iframe src="{{ 'assets/html/2027-04-30-loop-reasoning-attractors/intro_rollout_explorer.html' | relative_url }}" frameborder="0" scrolling="no" height="630px" width="100%"></iframe>
  </div>
  <figcaption>
    <strong>Rollout comparison on a 23-clue Sudoku-Extreme puzzle (\(t = 1 \dots 128\)).</strong> Decoded \(9 \times 9\) boards, 2D latent PCA trajectories, and normalized step residuals across all four strategies trained with the same \(T = 8\) gradient horizon.
  </figcaption>
</figure>

## Experimental setup

### Task and model

#### Dataset: Sudoku-Extreme

Each $$9 \times 9$$ Sudoku puzzle is flattened into a sequence of 81 tokens with a 10-token vocabulary (0 denotes empty cells and 1–9 represent the digits). Puzzles all have unique solutions, and vary in difficulty both in number of clues and in the number of backtracks a classical Sudoku solver requires to solve the board. Performance is measured by **exact-board** accuracy: a puzzle counts as solved only when every cell matches the unique solution.

Models train on the full 3.83M-puzzle training split, across all difficulty levels, paired with on-the-fly augmentations over Sudoku symmetries (grid transposition, digit relabeling, and band- or stack-preserving row and column permutations). At test time, we evaluate on the held-out test split (4,096 of 423k puzzles, from $$\ge 28$$ down to $$\le 23$$ clues) across different numbers of loop iterations that far exceed the number used during training (e.g. one to two orders of magnitude more iterations at test time than at training, up to 1,024 steps in our dynamical analysis).

#### Model: Vanilla Loop Transformer

We use a single 2.1M-parameter weight-tied loop Transformer, as shown in **Figure 1**, for all the experiments. Each loop iteration applies the same block of $$L = 2$$ bidirectional pre-RMSNorm Transformer layers (hidden width $$d = 256$$, 8 attention heads, SwiGLU MLP with inner width $$4d = 1{,}024$$) over the 81 learned-position tokens, followed by a linear readout head.

<figure class="l-page">
  <div class="iframe-frame">
    <iframe src="{{ 'assets/html/2027-04-30-loop-reasoning-attractors/architecture_explorer.html' | relative_url }}" frameborder="0" scrolling="no" height="486px" width="100%"></iframe>
  </div>
  <figcaption>
    <strong>Figure 1: Weight-tied vanilla loop Transformer.</strong> (a) Embedded clues are re-injected at every pass of the shared block \(f_\theta\) before linear readout. (b) Forward pass and loop closure (\(z_0 = 0\) in all deterministic training and standard test rollouts; Gaussian starts are used only as a test-time probe).
  </figcaption>
</figure>

The loop includes two additional components: additive input re-injection at every pass, an additive counterpart to the "recall" of Bansal et al. <d-cite key="bansal2022endtoend"></d-cite>, also used in Deep Equilibrium Models <d-cite key="bai2019deq"></d-cite> and looped Transformers <d-cite key="yang2024looped,wang2025hrm,jolicoeur2025trm"></d-cite>, and a post-loop RMSNorm <d-cite key="zhang2019root"></d-cite> that normalizes $$z_{t+1}$$ at the end of every iteration.

### Training strategies

All four strategies train the exact same model with a per-cell cross-entropy loss and backpropagate through at most **$$T = 8$$** loop steps per update. They differ along two axes: whether each gradient rollout starts fresh from $$z_0 = 0$$ or resumes from a detached earlier state (referred to as $$\mathrm{sg}(z_w)$$, where $$z_w$$ is the latent after $$w$$ steps with stop-gradient ***sg***) produced by the loop itself, and whether the loss is applied at the final step or at a random intermediate step.

<figure class="l-body-outset">
  <div class="iframe-frame">
    <iframe src="{{ 'assets/html/2027-04-30-loop-reasoning-attractors/training_strategies_explorer.html' | relative_url }}" frameborder="0" scrolling="no" height="510px" width="100%"></iframe>
  </div>
  <figcaption>
    <strong>Figures 2–5 (Interactive): Four canonical training strategies on the \(T = 8\) loop.</strong> Switch strategies, trace forward/backward gradient flow across the stop-gradient wall (<code>||</code>), or compare all four depth timelines.
  </figcaption>
</figure>

**1. BPTT, fixed-depth** <d-cite key="dehghani2019universal,saunshi2025reasoning"></d-cite>. Every training step unroll is initialized with $$z_0 = 0$$, loops for exactly $$T = 8$$ steps, and the loss is backpropagated from the final loop iteration **$$T$$** back through all the loop iterations, with gradients accumulating at every iteration.

**2. BPTT, random-horizon** <d-cite key="kuo2026stabilizing,zhou2026retain"></d-cite>. Every update starts fresh from $$z_0 = 0$$, as before, but we apply the loss at a single per-example random loop iteration $$t \sim \mathcal{U}\{3, \dots, 8\}$$ and, from there, backpropagate through those $$t$$ iterations.

**3. Deep supervision** *(HRM <d-cite key="wang2025hrm"></d-cite>; TRM <d-cite key="jolicoeur2025trm"></d-cite>; Equilibrium Reasoners <d-cite key="huang2026equilibrium"></d-cite>).* Each batch runs four sequential optimizer updates over four segments. Starting from $$z_0 = 0$$ on segment one and from the detached end state of the previous segment thereafter, each segment executes 24 (equivalent to $$3T$$) no-gradient warm-up passes followed by $$T = 8$$ gradient steps with loss at the end (steps 32, 64, 96, and 128). The truncated backprop scheme used to train the Huginn Looped Language Model <d-cite key="geiping2025huginn"></d-cite> is a single-segment case of deep supervision: it unrolls a randomly sampled number of loops (sampled from a log-normal Poisson) without gradients and backpropagates only through the last eight. Bansal et al. <d-cite key="bansal2022endtoend"></d-cite> and Yang et al. <d-cite key="yang2024looped"></d-cite> used similar gradient-free warm-up schemes to prevent overthinking.

**4. Sample replay** *(Reasoning NCA <d-cite key="etcheverry2026reasoning"></d-cite>; Growing NCA <d-cite key="mordvintsev2020growing"></d-cite>; EBM replay buffers <d-cite key="du2019implicit,du2022iterative"></d-cite>).* A buffer stores a set of puzzle-state pairs, composed of the reference puzzle solution and a snapshot of a model state (latent state) associated with that puzzle. Each batch draws 75% of its model starting states (and associated puzzles) from the buffer (noising 25% of those cached states with Gaussian noise, $$\sigma = 0.5$$) and sets the remaining 25% to fresh puzzle targets with the model state initialized to $$z_0 = 0$$. We then unroll $$T = 8$$ steps with random-horizon loss $$t \sim \mathcal{U}\{3, \dots, 8\}$$, and write the detached final states back into the buffer. Because each drawn state is reset with probability $$0.25$$, the effective *age* of samples in the replay buffer follows a geometric distribution.

<figure class="l-body-outset">
  <table class="strategy-table">
    <thead>
      <tr>
        <th>Strategy</th>
        <th>Gradient rollout start</th>
        <th>Loss step</th>
        <th>Supervised depths</th>
        <th>Compute-matched updates</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>1. BPTT, fixed-depth</strong></td>
        <td>Fresh \(z_0 = 0\)</td>
        <td>Fixed \(T = 8\)</td>
        <td>\(8\)</td>
        <td>100k updates (\(1\times\) FLOPs)</td>
      </tr>
      <tr>
        <td><strong>2. BPTT, random-horizon</strong></td>
        <td>Fresh \(z_0 = 0\)</td>
        <td>\(t \sim \mathcal{U}\{3,\dots,8\}\)</td>
        <td>\(3\text{–}8\) (mean \(5.5\))</td>
        <td>100k updates (\(1\times\) FLOPs)</td>
      </tr>
      <tr>
        <td><strong>3. Deep supervision</strong></td>
        <td>Carried \(\mathrm{sg}(z_{32(k-1)})\) + \(24\) no-grad warm-up</td>
        <td>Fixed \(T = 8\) per segment</td>
        <td>\(32, 64, 96, 128\)</td>
        <td>50k updates / 12.5k batches (\(1\times\) FLOPs)</td>
      </tr>
      <tr>
        <td><strong>4. Sample replay</strong></td>
        <td>75% replay buffer \(\mathrm{sg}(z_w)\) (25% with \(\sigma = 0.5\) noise), 25% fresh \(z_0 = 0\)</td>
        <td>\(t \sim \mathcal{U}\{3,\dots,8\}\)</td>
        <td>Geometric age distribution</td>
        <td>100k updates (\(1\times\) FLOPs)</td>
      </tr>
    </tbody>
  </table>
  <figcaption>
    <strong>Table 1: Overview of the four canonical training strategies.</strong> All four share the same 2.12M-parameter architecture, gradient window \(T = 8\), and total training FLOPs budget across 5 independent seeds.
  </figcaption>
</figure>

**Shared compute-matched optimization protocol (5 seeds).** Every strategy trains the same 2.12M-parameter model with AdamW ($$\beta_1 = 0.9, \beta_2 = 0.999$$, weight decay $$10^{-3}$$), constant learning rate $$5 \times 10^{-4}$$, global gradient-norm clipping at $$1.0$$, batch size 768, and gradient horizon $$T = 8$$, evaluated with EMA weights. All four strategies are compute-matched at $$1\times$$ total training FLOPs: fixed-depth, random horizon, and sample replay train for 100,000 optimizer updates (100,000 batches of $$T = 8$$ gradient steps), whereas deep supervision trains for 50,000 optimizer updates (12,500 batches of 4 segments; since each segment runs $$3T$$ no-gradient warm-up passes plus $$T$$ backpropagated steps, it costs $$\approx 2\times$$ FLOPs per update under $$\text{backward} \approx 2\times \text{forward}$$). The evaluation rollouts are deterministic from $$z_0 = 0$$, unless explicitly specified. We report 5 of 10 trained seeds. Results for fixed-depth and random horizon vary across seeds; we exclude the random-horizon runs that failed to train.

## How training shapes reasoning dynamics

Viewing a looped model as a discrete-time dynamical system lets us examine the reasoning process to ask whether it is stationary, stable, and path-independent. For each model, we test for these three properties by inspecting the decoded board state and the model's latent state over the reasoning trajectory. We apply established tools from dynamical systems analysis to characterize the latent dynamical properties that emerge from training and how they affect test-time performance.

We believe that this *diagnostic* perspective will be helpful to better understand a looped model's behaviour in general, even beyond the experimental settings presented in this work. Our hope is that our contributions here will help guide the design of better tools to diagnose failure modes during model training, regularization strategies to improve the capabilities of reasoning models, and audit procedures to probe models' latent reasoning traces.

### Stationarity

<aside class="concept-aside">
  <img class="theme-light" src="{{ 'assets/img/2027-04-30-loop-reasoning-attractors/concept_stationarity.svg' | relative_url }}" alt="Stationarity: the trajectory stays at the solution instead of drifting away">
  <img class="theme-dark" src="{{ 'assets/img/2027-04-30-loop-reasoning-attractors/concept_stationarity_dark.svg' | relative_url }}" alt="Stationarity: the trajectory stays at the solution instead of drifting away">
</aside>

Stationarity at a solution means that the model remains at the solution even when it performs additional reasoning iterations. A model that exhibits stationarity will not show performance degradation if it continues to iterate after a solution is found. Since the difficulty of a task may not be known prior to inference, it is wise to set an intentionally oversized number of iterations. Stationarity makes this safe and can help design adaptive schemes where iteration halting is dynamic, allowing for the use of longer rollouts to tackle harder problems without compromising easier ones. Improving performance by allocating more compute at inference is known as test-time scaling, and stationarity is what allows us to keep iterating without degrading performance.

When we think of the internal dynamics of the model's latent state, the simplest way for a looped model to settle to a solution is for this solution to be represented by a fixed point in the latent state. We will see later that other forms of stationary solutions can be found, though fixed points are trivially stationary by definition:

$$
z_{t+1} = f_\theta(z_t, x), \qquad z^\star = f_\theta(z^\star, x), \qquad \hat{y} = g_\phi(z^\star).
$$

Once a latent state trajectory reaches a fixed point, the change in the state at each time-step (the step residual) drops to zero. Prior work therefore uses vanishing step residuals as the diagnostic signature of stationarity <d-cite key="bai2019deq,bai2021stabilizing,movahedi2026fixedpoint"></d-cite>. To compare trajectories across models, we track the normalized step residual:

$$
r_t = \frac{\|z_t - z_{t-1}\|_F}{\|z_t\|_F}.
$$

To test for stationarity, we evaluate both the test-time scaling performance and step residuals of all four strategies on 4,096 puzzles for 1,024 reasoning steps. Neither fixed-depth nor random-horizon BPTT benefits from extra iterations: their exact-board accuracy peaks near the training horizon (**Figure 6a**) and then degrades or stalls as cross-entropy rises (**Figure 6b**). Fixed-depth step residuals also stay high, while random-horizon residuals shrink even as its cross-entropy rises (**Figure 6c**). In contrast, deep supervision and sample replay exhibit better stationarity. Extra iterations keep improving accuracy, lowering cross-entropy, and shrinking the step residuals. The demo below provides an illustration of the differences in the latent state trajectories of these different regimes.

<figure class="l-page">
  <img src="{{ 'assets/img/2027-04-30-loop-reasoning-attractors/fig06_rollout_dynamics.svg' | relative_url }}" class="img-fluid theme-light" alt="Figure 6: Test-time rollout dynamics across 5 seeds per strategy">
  <img src="{{ 'assets/img/2027-04-30-loop-reasoning-attractors/fig06_rollout_dynamics_dark.svg' | relative_url }}" class="img-fluid theme-dark" alt="Figure 6: Test-time rollout dynamics across 5 seeds per strategy">
  <figcaption>
    <strong>Figure 6: Test-time rollout dynamics across 5 seeds per strategy.</strong> (a) Exact-board accuracy over iterations (bottom ticks mark supervised depths). (b) Per-cell cross-entropy with the best-CE step \(t^\star\) marked. (c) Geometric-mean normalized step residual (dashed line: \(\delta = 0.01\)).
  </figcaption>
</figure>

<figure class="l-page">
  <div class="iframe-frame">
    <iframe src="{{ 'assets/html/2027-04-30-loop-reasoning-attractors/phase_space_explorer.html' | relative_url }}" frameborder="0" scrolling="no" height="570px" width="100%"></iframe>
  </div>
  <figcaption>
    <strong>Interactive Demo — 3D Phase-Space &amp; Sudoku Trajectory Explorer.</strong> Explore 3D PCA latent trajectories (\(t = 0 \dots 128\), centered on \(z^\star\)) alongside decoded \(9 \times 9\) Sudoku boards across strategies and difficulty tiers.
  </figcaption>
</figure>

### Residual analysis and dynamic halting

The data above suggest that deep supervision and sample replay give us our desired stationarity: both can scale accuracy with increased test-time compute and display step residuals that shrink over time. To save FLOPs at inference, a natural next step is to halt each rollout once its step residual drops below some threshold. Prior work has used residual-based halting in several forms <d-cite key="bai2019deq,bai2021stabilizing,movahedi2026fixedpoint"></d-cite>, though making it reliable has typically required explicit architectural constraints or stability penalties <d-cite key="bai2021stabilizing,movahedi2026fixedpoint"></d-cite>. As we see below, not all attracting states that map onto solutions are simple fixed points; they can be of various dimensions like periodic orbits or other types of invariant sets where residuals alone are not always reliable indicators of convergence. We now investigate whether residual-based halting can work without explicit architectural constraints or convergence penalties, and what step residuals tell us about the underlying dynamics.

We term a rollout "settled" when its decoded solution, i.e. the predicted labels on a board, stays unchanged over the final 128 iterations. We group trajectories into correctly settled (settled on the correct answer), incorrectly settled (settled on an incorrect answer, "spurious attractors"), and unsettled, and analyze the distribution of normalized step residuals at step 1,024 for each group (**Figure 7**; omitting fixed-depth BPTT because most of its rollouts never settle). Looking at these distributions, two limitations of residual-based halting immediately emerge. First, low residuals do not mean correctness: in random-horizon BPTT, many rollouts settle on wrong boards with very small residuals. Second, despite deep supervision and sample replay not having spurious attractors from $$z_0 = 0$$, deep supervision still has correctly settled trajectories with non-zero residuals that would prevent them from benefiting from residual-based halting.

<figure class="l-body-outset">
  <div class="iframe-frame">
    <iframe src="{{ 'assets/html/2027-04-30-loop-reasoning-attractors/residual_rank_explorer.html' | relative_url }}" frameborder="0" scrolling="no" height="552px" width="100%"></iframe>
  </div>
  <figcaption>
    <strong>Figure 7 (Interactive): Normalized step-residual distributions after 1,024 loops (5 seeds, 20,480 rollouts/strategy).</strong> Filter by outcome, toggle effective-rank coloring for correctly settled rollouts, or scrub their evolution over \(t\).
  </figcaption>
</figure>

For a correctly settled rollout, a non-zero step residual means that the trajectory stays inside a region that decodes the correct solution, without converging to a single latent state. Stationarity of the output therefore requires the latent state trajectory to enter an invariant set (a set of states that the loop maps back into itself) whose states all decode to the same solution. A fixed point with step residuals of zero is what we obtain when the invariant set is a single latent state, but higher-dimensional invariant sets, such as periodic cycles, tori, or strange attractors, keep moving with non-zero step residuals even with the decoded board fixed. These invariant sets also have the desired stationarity property, but convergence is harder to detect. To distinguish fixed points from higher-dimensional invariant sets, we approximate each set's dimension with the effective rank of the final 128 latent states, which measures how many orthogonal directions the trajectory *meaningfully* spans (zero for a fixed point, a low value for periodic cycles, and a higher value for tori or chaotic sets; see the technical note below). Coloring solved boards by the effective rank of the latent states (**Figure 7**, toggling effective-rank coloring) differentiates the different regimes: sample replay settles almost exclusively onto zero-dimensional fixed points (rank zero), whereas deep supervision and random horizon frequently settle onto higher-dimensional invariant sets (animated in **Figure 8**). This shows that stationarity of the output can appear regardless of the rank of the invariant set, so long as the invariant set decodes to the correct board output <d-cite key="anil2022path"></d-cite> (latent orbits are also reported in Geiping et al. <d-cite key="geiping2025huginn"></d-cite>). This means that low residuals are neither necessary <d-cite key="anil2022path"></d-cite> nor sufficient for a correct answer <d-cite key="ren2026mechanistic,huang2026equilibrium"></d-cite>.

<details class="tech-details l-body-outset">
  <summary>
    <span class="td-heading">
      <span class="td-kicker">Technical note</span>
      <span class="td-title">Approximating attractor dimension with effective rank</span>
    </span>
    <span class="td-toggle" aria-hidden="true">
      <svg class="td-chev" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6l4 4 4-4"/></svg>
    </span>
  </summary>
  <div class="td-body">
    <p>We center the final 128 latent states around their mean, run PCA, and drop any direction whose spread is smaller than \(10^{-6}\) of the mean state norm (numerical noise induced by rounding in float32 precision). If no direction survives, the effective rank is zero (a fixed point). Otherwise, we normalize the remaining variances to sum to \(1\) (\(p_i\)) and compute \(\exp(-\sum_i p_i \ln p_i)\), the exponential of their Shannon entropy. In <strong>Figure 7</strong>, we also assign rank zero whenever the final step residual is below \(3 \times 10^{-6}\), so a trajectory still finishing its approach to a fixed point inside the 128-step window is not counted as higher rank.</p>
    <p>Strictly speaking, effective rank counts the number of orthogonal linear directions spanned by the orbit rather than its intrinsic topological dimension (for example, a 1D circular orbit in a plane has effective rank \(2\)), so we use it as an empirical linear-span proxy.</p>
  </div>
</details>

<figure class="l-page">
  <div class="iframe-frame">
    <iframe src="{{ 'assets/html/2027-04-30-loop-reasoning-attractors/attractor_motifs_demo.html' | relative_url }}" frameborder="0" scrolling="no" height="490px" width="100%"></iframe>
  </div>
  <figcaption>
    <strong>Figure 8 (Interactive): Effective-rank band (up to rank 3) explorer.</strong> Select a strategy and effective-rank band to inspect settled latent trajectories projected via 3D PCA.
  </figcaption>
</figure>

Even so, residual-based halting works well in practice for both deep supervision and sample replay (**Figure 9**; we omit both BPTT baselines because their accuracy does not improve past the training horizon, so extra test-time steps do not help). This works mostly because both strategies avoid spurious attractors from $$z_0 = 0$$ and mostly settle onto either fixed points or cycles that have small enough step residuals to still halt under a moderate threshold. At a threshold of $$\delta = 0.01$$, both cut inference cost by roughly 8–12$$\times$$ relative to a 1,024-step rollout without losing accuracy (**Figure 9a**). Interestingly, easier puzzles with more clues settle sooner than harder ones with fewer clues (**Figure 9b**), giving us the task-dependent dynamics we desired from the start.

What mostly differs between the two methods is how sensitive the accuracy and the speedup are to the threshold $$\delta$$. Sample replay finds solutions that are almost always fixed points (zero-dimensional attractors, as shown in **Figure 7**), which means their residuals drop arbitrarily close to zero and therefore any small threshold will eventually be reached. Moreover, the residuals seem to converge to their final value much faster than in deep supervision (**Figure 7**), and thus the speedup doesn't degrade meaningfully with decreased $$\delta$$. Deep supervision instead produces many cycles and other oscillatory attractors with non-zero residuals, which makes the speedup much more sensitive to the value of $$\delta$$: if $$\delta$$ is too small, many of those puzzles never halt, wasting compute. Residual-based halting is therefore easiest to use when training naturally biases the creation of single fixed points, as in sample replay, or when explicit architectural constraints encourage them <d-cite key="bai2021stabilizing,movahedi2026fixedpoint"></d-cite>.

<figure class="l-page">
  <img src="{{ 'assets/img/2027-04-30-loop-reasoning-attractors/fig10_halting.svg' | relative_url }}" class="img-fluid theme-light" alt="Figure 9: Residual-based halting across 5 seeds">
  <img src="{{ 'assets/img/2027-04-30-loop-reasoning-attractors/fig10_halting_dark.svg' | relative_url }}" class="img-fluid theme-dark" alt="Figure 9: Residual-based halting across 5 seeds">
  <figcaption>
    <strong>Figure 9: Residual-based halting across 5 seeds (4,096 puzzles, 1,024-step cap).</strong> (a) Exact-board accuracy (top) and speedup over a fixed 1,024-step rollout (bottom) as a function of the halting threshold \(\delta\) for deep supervision and sample replay (shaded: safe halting window with \(\le 1\) pp accuracy drop and \(\ge 8\times\) speedup). (b) Median steps to halt at \(\delta = 0.01\) by number of given clues.
  </figcaption>
</figure>

### Stability

<aside class="concept-aside">
  <img class="theme-light" src="{{ 'assets/img/2027-04-30-loop-reasoning-attractors/concept_stability.svg' | relative_url }}" alt="Stability: steep and gentle basins pull small nudges back to the solution">
  <img class="theme-dark" src="{{ 'assets/img/2027-04-30-loop-reasoning-attractors/concept_stability_dark.svg' | relative_url }}" alt="Stability: steep and gentle basins pull small nudges back to the solution">
</aside>

While stationarity checks whether a model stays at a solution for longer rollouts, local stability asks whether states nearby the solution also converge to it, and how fast. A solution is asymptotically stable (stable, for short) if the model recovers it after any sufficiently small perturbations (how many iterations this takes measures how strongly it attracts). That implies the iteration dynamics pull states back to the solution when they are displaced from the invariant set. As we've already seen, faster convergence to fixed points is beneficial for residual halting by making it less sensitive to its threshold $$\delta$$.

To test local stability empirically, we collect a reference cloud $$A$$ along each correctly settled invariant set, apply small random perturbations, and track the remaining nearest-neighbor distance $$d(t)/d(0)$$ back to $$A$$. Because a transverse direction might be hard to define for a fractal set (such as a strange attractor), this method is an empirical heuristic and is not formal (see the technical note below for its relation to the largest Lyapunov exponent $$\lambda_1$$ and contraction rate $$\alpha$$).

Under this test, settled solutions from sample replay, deep supervision, and random horizon all appear locally stable, pulling perturbed states back toward their invariant set $$A$$ (we omit fixed-depth BPTT because most of its rollouts never settle). What varies across them is the rate at which states return (**Figure 10** and animated in **Figure 11**). Sample replay learns steeper attractors with much faster local convergence, cutting the displacement by 90% in about five loops compared with about 12 loops for deep supervision. Random horizon, instead, has a long tail of slow, higher-dimensional attractors.

<figure class="l-body">
  <img src="{{ 'assets/img/2027-04-30-loop-reasoning-attractors/fig11_local_stability.svg' | relative_url }}" class="img-fluid theme-light" alt="Figure 10: Local stability across 5 seeds">
  <img src="{{ 'assets/img/2027-04-30-loop-reasoning-attractors/fig11_local_stability_dark.svg' | relative_url }}" class="img-fluid theme-dark" alt="Figure 10: Local stability across 5 seeds">
  <figcaption>
    <strong>Figure 10: Local stability across 5 seeds.</strong> Remaining displacement \(d(t)/d(0)\) after a small perturbation (1% of the state norm), showing median and interquartile range across settled puzzles reweighted by each strategy's test-set effective-rank distribution.
  </figcaption>
</figure>

<figure class="l-body-outset anim-figure">
  <img src="{{ 'assets/img/2027-04-30-loop-reasoning-attractors/fig11_perturbation_snapback.gif' | relative_url }}" class="img-fluid theme-light" alt="Figure 11: Perturbation snap-back animation">
  <img src="{{ 'assets/img/2027-04-30-loop-reasoning-attractors/fig11_perturbation_snapback_dark.gif' | relative_url }}" class="img-fluid theme-dark" alt="Figure 11: Perturbation snap-back animation">
  <figcaption>
    <strong>Figure 11: Perturbation snap-back.</strong> Remaining displacement \(d(t)/d(0)\) after a 1% kick for 90 sampled puzzles per strategy (5 seeds); diamonds mark the ensemble median and the shaded zone marks 90% recovery.
  </figcaption>
</figure>

<details class="tech-details l-body-outset">
  <summary>
    <span class="td-heading">
      <span class="td-kicker">Technical note</span>
      <span class="td-title">Contraction rate \(\alpha\) vs. largest Lyapunov exponent \(\lambda_1\)</span>
    </span>
    <span class="td-toggle" aria-hidden="true">
      <svg class="td-chev" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6l4 4 4-4"/></svg>
    </span>
  </summary>
  <div class="td-body">
    <p>Local stability around a stationary solution can be measured by its largest Lyapunov exponent, \(\lambda_1\) <d-cite key="engelken2023lyapunov"></d-cite>, which at a fixed point is the log of the largest eigenvalue of the Jacobian and measures the asymptotic rate of convergence (or divergence) under small perturbations. However, as we have seen in the previous section (<strong>Figure 7</strong>), many invariant sets have higher dimension (approximated by effective rank), so Lyapunov exponents evaluated along trajectories can mix tangential (within-set) and transverse (off-set) motion. In general, a transverse direction may not be well defined for a fractal set (such as a strange attractor), so isolating it formally is not always possible. As an informal heuristic, after perturbing the system off its invariant set \(A\) (represented by a 512-step reference cloud), we track its distance to the nearest neighbor in \(A\) across looping steps and fit the log-linear decay rate \(\alpha\), where \(\alpha \lt 0\) indicates contraction back to \(A\).</p>
    <p>We observe in <strong>Figure 10-note (a)</strong> that most invariant sets are stable: fixed points track \(\alpha \approx \lambda_1 \lt 0\), while cycles and chaotic sets remain attractive (\(\alpha \lt 0\)). Grouping by attractor dimension (<strong>Figure 10-note (b)</strong>), sample replay has almost only dimension-0 fixed points and is also more stable.</p>
    <div class="td-fig-single">
      <img src="{{ 'assets/img/2027-04-30-loop-reasoning-attractors/fig11_note_contraction.svg' | relative_url }}" class="img-fluid theme-light" alt="Contraction rate alpha versus Lyapunov exponent and by attractor dimension">
      <img src="{{ 'assets/img/2027-04-30-loop-reasoning-attractors/fig11_note_contraction_dark.svg' | relative_url }}" class="img-fluid theme-dark" alt="Contraction rate alpha versus Lyapunov exponent and by attractor dimension">
    </div>
    <div class="td-caption"><strong>Figure 10-note:</strong> (a) Heuristic point-to-set contraction rate \(\alpha\) vs. largest Lyapunov exponent \(\lambda_1\): fixed points track \(\alpha \approx \lambda_1\), while non-point attractors (\(\lambda_1 \ge 0\)) remain attracting (\(\alpha \lt 0\)). (b) Contraction rate \(\alpha\) grouped by attractor dimension, approximated by continuation effective rank (boxes: interquartile range; whiskers: 5th to 95th percentiles).</div>
  </div>
</details>

### Path independence

<aside class="concept-aside">
  <img class="theme-light" src="{{ 'assets/img/2027-04-30-loop-reasoning-attractors/concept_path_independence.svg' | relative_url }}" alt="Path independence: a wide basin pulls distant random starts to the same solution">
  <img class="theme-dark" src="{{ 'assets/img/2027-04-30-loop-reasoning-attractors/concept_path_independence_dark.svg' | relative_url }}" alt="Path independence: a wide basin pulls distant random starts to the same solution">
</aside>

While stability describes what happens in proximity to the solution, path independence asks whether the solution is globally reachable: if we vary the initial state, do the reasoning traces still converge to the correct solution? In other words, we want stationary, stable solutions with wide basins of attraction, where many initial conditions in state space will converge to the correct solution.

Recall that RMSNorm normalizes each token's latent vector, so each token lies on a sphere. To estimate basin size, we rotate each token's latent vector by increasing angles $$\theta$$ (up to $$90^\circ$$) towards random directions while keeping its norm fixed. For each $$\theta$$, we run another 1,024 iterations and measure the return rate, i.e. the fraction of perturbed rollouts that return to the correct solution again. Computing the return rate as a function of $$\theta$$ lets us compare relative basin sizes across training strategies. As an additional test, we initialize $$z_0$$ as a random RMS-normalized state and compare the outcomes against standard $$z_0 = 0$$ rollouts (**Figure 12b**).

In both tests, basin size varies widely across the four strategies. Deep supervision is very robust to perturbations (**Figure 12a**): with an orthogonal perturbation ($$\theta = 90^\circ$$), 92.6% of trajectories reach the correct solution (98.5% among clean-solved puzzles), compared with 82.8% for sample replay, 0.3% for fixed-depth, and 0.0% for random horizon. Completely random starts confirm this behavior (**Figure 12b**): deep supervision is practically agnostic to the initial latent state, while sample replay drops from 94.3% to 77.8% as 12.0% of rollouts converge to fixed points that decode to the wrong board. Random horizon and fixed-depth both have very small basins.

<figure class="l-page">
  <img src="{{ 'assets/img/2027-04-30-loop-reasoning-attractors/fig12_path_independence.svg' | relative_url }}" class="img-fluid theme-light" alt="Figure 12: Basin size and path independence across 5 seeds">
  <img src="{{ 'assets/img/2027-04-30-loop-reasoning-attractors/fig12_path_independence_dark.svg' | relative_url }}" class="img-fluid theme-dark" alt="Figure 12: Basin size and path independence across 5 seeds">
  <figcaption>
    <strong>Figure 12: Basin size and path independence across 5 seeds</strong> (256 clue-stratified test puzzles, 32 random directions or starts per puzzle). (a) Correctly settled return rate after rotating each token's state by angle \(\theta\) on the RMSNorm hypersphere (mean and standard deviation across seeds). (b) Outcome breakdown from \(z_0 = 0\) versus random RMS-normalized states.
  </figcaption>
</figure>

To summarize the analysis and intuition so far, we sketch a diagram that shows the attractor geometry induced by each strategy across stationarity, local stability, and basin width (**Figure 13**).

<figure class="l-page">
  <div class="iframe-frame">
    <iframe src="{{ 'assets/html/2027-04-30-loop-reasoning-attractors/attractor_geometry_explorer.html' | relative_url }}" frameborder="0" scrolling="no" height="410px" width="100%"></iframe>
  </div>
  <figcaption>
    <strong>Figure 13 (Interactive): Schematic attractor geometry induced by each training strategy</strong>, paired with 5-seed metrics. Click or drag any landscape to drop states across all four basins.
  </figcaption>
</figure>

## What triggers the attractor regime?

So far, we have seen that deep supervision and sample replay produce reliable solution attractors (though not necessarily fixed-point attractors), while fixed-depth and random-horizon BPTT generally do not: fixed-depth usually never settles, and random horizon's attractors are often spurious and have narrow basins. Simply comparing four separate training strategies, however, cannot tell us what causes these differences: both of the training methods that lead to attractors restart their iterations from detached states and train longer effective rollouts. Although a complete answer would require comprehensive ablations, as a case study we can still try to isolate what drives attractor formation.

Sample replay works quite nicely for this purpose because it gives us a convenient variable, the refresh rate $$r$$ (the fraction of each batch reset to $$z_0 = 0$$), without changing the model, loss, or compute per update (**Figure 14**). At $$r = 1$$, all the latent state values are refreshed to $$z_0 = 0$$ with novel inputs and sample replay reduces to pure random-horizon BPTT. When we do this, accuracy stops improving past the training horizon, as with random-horizon BPTT. If we instead look at $$r = 0.99$$, meaning just 1% of each batch is drawn from the buffer, the effective rollout depth barely changes, yet all seeds flip into the attractor regime: test-time scaling turns positive and trajectories settle on the solution (**Figures 14a, b**). This suggests that supervising detached loop states might be enough to trigger stationarity.

Interestingly, path independence develops much more slowly. At $$r = 0.99$$, return rates still collapse under large perturbations. Lowering $$r$$ toward $$0.25$$ steadily widens the basins out to $$90^\circ$$ and removes incorrectly settled trajectories (**Figures 14b, c**), while heavier replay trades short-horizon accuracy for larger test-time scaling gains (**Figure 14a**).

We should note, however, that when sample replay draws latent states from the buffer, it also perturbs them with noise, which is a confounding factor. We leave a complete ablation for future work.

<figure class="l-page">
  <img src="{{ 'assets/img/2027-04-30-loop-reasoning-attractors/fig14_refresh_sweep.svg' | relative_url }}" class="img-fluid theme-light" alt="Figure 14: Refresh-rate sweep in sample replay">
  <img src="{{ 'assets/img/2027-04-30-loop-reasoning-attractors/fig14_refresh_sweep_dark.svg' | relative_url }}" class="img-fluid theme-dark" alt="Figure 14: Refresh-rate sweep in sample replay">
  <figcaption>
    <strong>Figure 14: Refresh-rate sweep in sample replay (3 seeds)</strong> (top ticks show replayed fraction \(1 - r\)). (a) Accuracy at 8, 32, and 1,024 steps. (b) Trajectory outcomes at step 1,024. (c) Angular RMS-sphere return rate at \(\theta \in \{30^\circ, 60^\circ, 90^\circ\}\).
  </figcaption>
</figure>

## Discussion

Viewing reasoning as a dynamical system is not a new idea. The perspective traces its roots back at least to Hopfield networks <d-cite key="hopfield1982neural"></d-cite>, fixed-point analyses of recurrent networks <d-cite key="sussillo2013opening"></d-cite>, Neural ODEs <d-cite key="chen2018neuralode"></d-cite>, and Deep Equilibrium Models <d-cite key="bai2019deq"></d-cite>. Recent work on looped reasoning models is converging on the same perspective: Equilibrium Reasoners frame reasoning as learning task-conditioned attractors <d-cite key="huang2026equilibrium"></d-cite>, and Lai et al. <d-cite key="lai2026fractal"></d-cite> show that extra test-time iterations can come from chaotic trajectories passing near unstable saddle points and boundaries between solutions. In parallel, many recent approaches enforce convergence directly into the architecture, solver, or loss: scaling residuals or bounding spectral norms of the operators <d-cite key="movahedi2026fixedpoint,prairie2026parcae"></d-cite> or solving for fixed points with implicit differentiation <d-cite key="feinashley2026attractor"></d-cite>. A closely related direction models reasoning as descent on an energy landscape, aiming for stability and a stopping criterion from the energy itself <d-cite key="du2022iterative,du2024energydiffusion,gladstone2025ebt,chen2026energy"></d-cite>. Energy-based models have also been shown to be very efficient on Sudoku-Extreme <d-cite key="hoover2026classical"></d-cite>, though it remains unclear how well explicit energy descent scales on larger models.

Our findings suggest a simpler, training-first direction to take for designing looped reasoning models. A standard weight-tied Transformer block can learn stationary, locally stable and path independent solutions if we simply select an appropriate training strategy, without additional architectural constraints. Yet converging to a solution does not guarantee that the latent state stops moving: it can keep orbiting on a higher-dimensional invariant set whose states all decode to the same board, so the step residual never drops to zero.

Despite that, residual-based halting can cut inference compute, spending more steps only on harder puzzles. Still, a small residual does not guarantee a correct answer, and the halting threshold is much harder to find when a model converges to those moving invariant sets. Training methods (like sample replay) or architectural constraints that favor single fixed points reduce that sensitivity and make halting much easier to apply.

Our experiments cover one specific case of looped reasoning, namely a 2.1M-parameter vanilla Transformer model trained on a single unique solution task. How these results carry to larger scales and open-ended tasks with multiple valid solutions remains an open question. Both attractor-inducing methods also come with practical costs: deep supervision roughly doubles per-update FLOPs (due to warm-up passes), while sample replay requires latent buffers whose memory scales with sequence length and width (a cost that may become too large at a bigger scale). The next step is developing a lighter training strategy that avoids both costs while keeping or improving the attractor dynamics. One possibility would be to add noise—random initial states, damage, and stochastic updates during training improve robustness and are thought to widen basins <d-cite key="mordvintsev2020growing,anil2022path,etcheverry2026reasoning"></d-cite>—and is worth studying more systematically. A more efficient training method would also make it practical to test these findings on other tasks and extend detached-state training and residual-based halting to larger looped language models <d-cite key="geiping2025huginn,zhu2025scaling"></d-cite>.

## Conclusion

Looped reasoning models have the ability to continue iterating for longer in order to arrive at a solution. If more iterations reliably help a model to find the correct solution, then we can allocate extra test-time compute whenever we are presented with a challenging task. But, as we have shown here, the training strategy determines whether looped models have dynamics with the necessary properties, namely stationarity, stability, and path-independence. Training with end-to-end BPTT in the standard manner, i.e. with a fresh initialization of the latent state at zero using fixed-depth or random horizon, leads to models that do not continue improving with more iterations: they either stall or collapse with longer rollouts. In contrast, supervising short rollouts from detached loop states, via deep supervision or sample replay, produces networks where the solutions correspond to stable attractors in the latent space. Even with a fixed architecture, the training regime for a looped model strongly biases its test-time behavior, determining whether extra iterations help or hinder. Thus, by designing training strategies that produce attractor dynamics in looped models, we can ensure that extended reasoning provides a reliable means of tackling complex problems.

<script>
(function() {
  try {
    var cur = localStorage.getItem("theme");
    if ((!cur || cur === "system") && typeof setThemeSetting === "function") {
      setThemeSetting("light");
    }
  } catch (_) {}
  window.addEventListener("message", function(ev) {
    var d = ev.data;
    if (!d || d.type !== "iclr-iframe-height") return;
    var h = Number(d.height);
    if (!h || h < 120 || h > 2400) return;
    document.querySelectorAll("iframe").forEach(function(fr) {
      if (fr.contentWindow === ev.source) {
        fr.style.height = h + "px";
      }
    });
  });
})();
</script>
