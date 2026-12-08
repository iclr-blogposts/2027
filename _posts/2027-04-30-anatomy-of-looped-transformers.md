---
layout: distill
title: "Depth Without Parameters: The Mechanics, Caches, and Limits of Looped Transformers"
description: A unified mechanistic, experimental, and systems account of looped transformers covering stability contracts, controlled PyTorch ablations, multi-pass KV caches, roofline economics, and audited 2026 deployments.
date: 2027-04-30
future: true
htmlwidgets: true

authors:
  - name: Anonymous
    url: "#"
    affiliations:
      name: Anonymous Affiliation

bibliography: 2027-04-30-anatomy-of-looped-transformers.bib

toc:
  - name: Why Reuse Depth Instead of Generating More Tokens?
    subsections:
      - name: Three Ways to Spend Test-Time Compute
      - name: The Sandwich Topology and What One Extra Pass Buys
  - name: Making Recurrence Stable
    subsections:
      - name: One Dynamical Equation Behind Four Production Designs
      - name: Inside the Loop with Controlled PyTorch Experiments
  - name: Memory, Caching, and Hardware Roofline Economics
    subsections:
      - name: Compressing the Space-Time KV Grid
      - name: Why Weight Sharing Does Not Speed Up Single-Token Decoding
      - name: The Halting-Head Trap and Continuous Depth Batching
  - name: Inside the Latent Stream
    subsections:
      - name: Cyclic Orbits, Workspaces, and the Cross-Loop Semaphore
      - name: Contractive Denoising, LoopCD, and Quantization Rescue
  - name: Empirical Reality Check and Evaluation Controls
    subsections:
      - name: The Break-Even Exchange Rate and Workload Split
      - name: Why Supervised Retrofits Compress While RLVR Lifts the Ceiling
      - name: Four Controls Every Looped Evaluation Needs
  - name: Design Rules and Open Problems
    subsections:
      - name: When to Loop in Practice
      - name: Four Open Problems

_styles: >
  .hero-strip {
    margin: 1.5rem 0 1.9rem;
  }
  .fig-heading {
    font-size: 0.84rem;
    font-weight: 700;
    letter-spacing: 0.02em;
    color: #111827;
    margin: 1.8rem 0 0.4rem;
  }
  .widget-frame {
    width: 100%;
    border: 0;
    display: block;
    background: transparent;
  }
  .svg-plate {
    width: 100%;
    height: auto;
    display: block;
    background: #FFFFFF;
  }
  .caption {
    font-size: 0.87rem;
    line-height: 1.56;
    color: #475569;
    margin: 0.55rem 0 1.9rem;
  }
  .caption strong {
    color: #111827;
  }
  .clean-table {
    width: 100%;
    border-collapse: collapse;
    margin: 1.45rem 0 1.75rem;
    font-size: 0.88rem;
    line-height: 1.5;
    border-top: 1.6px solid #111827;
    border-bottom: 1.6px solid #111827;
  }
  .clean-table thead th {
    background: #F8FAFC;
    color: #111827;
    font-weight: 700;
    text-align: left;
    padding: 0.65rem 0.72rem;
    border-bottom: 1px solid #CBD5E1;
  }
  .clean-table tbody td {
    padding: 0.62rem 0.72rem;
    border-bottom: 1px solid #E2E8F0;
    vertical-align: top;
    color: #1F2937;
  }
  .clean-table tbody tr:last-child td {
    border-bottom: none;
  }
  .table-sub {
    display: block;
    font-size: 0.78rem;
    color: #64748B;
    margin-top: 0.14rem;
  }
  .callout-editorial {
    background: #F8FAFC;
    border-left: 3px solid #C24D2C;
    padding: 0.95rem 1.15rem;
    margin: 1.5rem 0 1.8rem;
    font-size: 0.92rem;
    line-height: 1.62;
    color: #1F2937;
  }
  .callout-editorial strong {
    color: #111827;
  }
  .roadmap-list {
    background: #F8FAFC;
    border-top: 1.5px solid #111827;
    border-bottom: 1px solid #CBD5E1;
    padding: 0.85rem 1.15rem 0.85rem 1.9rem;
    margin: 1.3rem 0 1.8rem;
    font-size: 0.92rem;
    line-height: 1.62;
  }
  .roadmap-list li {
    margin: 0.32rem 0;
  }
  html[data-theme="dark"] .fig-heading,
  html[data-theme="dark"] .caption strong,
  html[data-theme="dark"] .callout-editorial strong {
    color: #F3F4F6;
  }
  html[data-theme="dark"] .caption {
    color: #9CA3AF;
  }
  html[data-theme="dark"] .clean-table {
    border-top-color: #94A3B8;
    border-bottom-color: #94A3B8;
  }
  html[data-theme="dark"] .clean-table thead th {
    background: #1E293B;
    color: #F3F4F6;
    border-bottom-color: #334155;
  }
  html[data-theme="dark"] .clean-table tbody td {
    color: #E2E8F0;
    border-bottom-color: #1E293B;
  }
  html[data-theme="dark"] .callout-editorial,
  html[data-theme="dark"] .roadmap-list {
    background: #111827;
    color: #E2E8F0;
    border-color: #334155;
  }
  @media (max-width: 720px) {
    .clean-table {
      display: block;
      overflow-x: auto;
      -webkit-overflow-scrolling: touch;
    }
  }
---

For the past three years, scaling test-time compute in language models meant one thing: emitting longer chains of thought <d-cite key="wei2022chain"></d-cite>. Every extra step of reasoning took the form of another discrete token pushed through the vocabulary bottleneck, written into the context window, and re-read on every future decode step. That strategy works well, yet it ties reasoning depth directly to sequence length.

In late 2026, a second axis crossed from toy prototypes into production systems: **recurrent depth**, or **looped transformers**. Instead of applying every layer once and spending extra compute horizontally across tokens, a looped transformer passes the hidden state of each token through a shared block of middle layers multiple times before committing to a word. Within a single month, three independent engineering paradigms reached frontier benchmarks using this idea: **Inkling 2 Mini**, a 26.4B Mixture-of-Experts (MoE) model pretrained natively to run 24 stored layers as 48 applied layers <d-cite key="tml2026inkling2mini"></d-cite>; **GLM-5.4**, a ~750B model upgraded via continued training from 78 stored layers to 106 applied layers <d-cite key="zai2026glm54"></d-cite>; and **frozen-base retrofits** that bolt 12.8M–24.4 MB of inter-pass bridges onto untouched 35B–552B checkpoints <d-cite key="titus2026qwen38,titus2026dsv41,titus2026qwen38next,titus2026qwen4reanalysis"></d-cite>.

<div class="l-page hero-strip">
  <div class="fig-heading">Interactive Overview · How a token moves through the three 2026 looped architectures</div>
  <iframe src="{{ 'assets/html/2027-04-30-anatomy-of-looped-transformers/hero-loop-flow.html' | relative_url }}"
          class="widget-frame" frameborder="0" scrolling="auto" height="295px" width="100%"></iframe>
</div>
<div class="caption">
  <strong>Shared core, distinct boundaries.</strong> Every 2026 looped deployment wraps a repeated middle core inside an unshared Prelude and Coda. Switch regimes above to compare how Inkling 2 Mini re-anchors its Prelude on every pass, how GLM-5.4 damps its core exit, and how frozen-base retrofits match PreNorm scale without editing a single core weight.
</div>

Looking across those releases alongside recent theory and systems papers, a single story emerges—and it is far subtler than "looping makes models smarter and faster." Weight reuse lowers stored memory, yet it does not automatically cut per-token decode latency on memory-bound GPUs. Extra passes lift multi-hop reasoning and cut verbal backtracking in half, yet they barely move closed-book factual recall. And supervised retrofits can look impressive on single-run benchmarks while hiding subtle gradient-collapse traps that vanish under proper controls.

This post builds a first-principles mental model of looped transformers, backed by **four controlled PyTorch experiments** that reproduce their core failure modes and fixes in isolation:

<ul class="roadmap-list">
  <li><strong>Expressivity and scaling:</strong> Why repeating layers solves serial tasks that fixed depth misses, why modern models settled on an unshared Prelude–Core–Coda sandwich, and how much unrolled depth one extra pass actually buys.</li>
  <li><strong>Stability, gradients, and routing:</strong> One dynamical equation uniting four 2026 gating designs, verified in PyTorch through exact Jacobian singular values, a 2×2 gate-collapse ablation, and a 16-expert MoE cross-pass routing test.</li>
  <li><strong>Caches, rooflines, and batching:</strong> How multi-pass attention creates a 2D space-time KV problem, when looping helps or hurts on H100 and M4 Max rooflines, and why adaptive halting stalls without Continuous Depth Batching.</li>
  <li><strong>Internal circuits and audited reality:</strong> How iterative contraction explains shorter chains of thought, zero-FLOP contrastive decoding, and ultra-low-bit quantization rescue—followed by the evaluation controls that separate real gains from confounders.</li>
</ul>

## Why Reuse Depth Instead of Generating More Tokens?

A standard transformer is a fixed-depth circuit. Once a model is trained with $$L$$ layers, every token receives exactly $$L$$ sequential transformations, regardless of whether it is predicting a trivial punctuation mark or checking a ten-step arithmetic invariant. To perform more than $$L$$ serial steps of computation, a fixed-depth model must write intermediate results onto the page as text tokens and read them back on subsequent steps.

### Three Ways to Spend Test-Time Compute

Generating text tokens is not the only way to extend serial depth. By 2026, test-time compute splits cleanly along three geometric axes: expanding horizontally across discrete text tokens (Chain-of-Thought) <d-cite key="wei2022chain"></d-cite>, expanding horizontally across continuous latent vectors fed back as input embeddings (COCONUT) <d-cite key="hao2025coconut"></d-cite>, or expanding **vertically** by re-executing a shared block of layers on the current token position before sampling <d-cite key="dehghani2019universal,geiping2025scaling,saunshi2025reasoning"></d-cite>.

<table class="clean-table">
  <thead>
    <tr>
      <th style="width:20%;">Test-Time Axis</th>
      <th style="width:23%;">Where State Lives</th>
      <th style="width:22%;">Memory Growth</th>
      <th style="width:17%;">Bandwidth Bottleneck</th>
      <th style="width:18%;">Natural Strength</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Explicit CoT</strong><span class="table-sub">Horizontal · Discrete</span></td>
      <td>Text tokens in context window</td>
      <td>KV grows linearly with generated tokens \(N_{\text{tok}}\)</td>
      <td>1-hot vocabulary projection per step</td>
      <td>Unbounded search, symbolic proof trees, human auditability</td>
    </tr>
    <tr>
      <td><strong>Latent Tokens</strong><span class="table-sub">Horizontal · Continuous (COCONUT)</span></td>
      <td>Hidden vectors appended as virtual tokens</td>
      <td>KV grows linearly with latent steps \(N_{\text{lat}}\)</td>
      <td>Full hidden width \(d\), no vocab collapse</td>
      <td>Parallel breadth-first exploration over multiple paths</td>
    </tr>
    <tr>
      <td><strong>Looped Depth</strong><span class="table-sub">Vertical · Weight-Tied</span></td>
      <td>In-place refined state \(y^{(t)}\) at same position</td>
      <td>Constant weights; KV depends on pass-reuse policy</td>
      <td>Full width \(d\) + direct cross-layer routing</td>
      <td>Iterative verification, bounded multi-hop state tracking, local RAM limits</td>
    </tr>
  </tbody>
</table>

Theoretical analyses clarify what vertical weight sharing actually buys. A looped transformer of constant physical depth can simulate an arbitrary-length program over registers <d-cite key="giannou2023looped"></d-cite>, execute multi-step gradient descent for in-context regression <d-cite key="gatmiry2024gradient"></d-cite>, and generalize to longer problem lengths simply by running more passes at inference time <d-cite key="fan2025length"></d-cite>. On graph connectivity, modular arithmetic, and multi-hop pointer chasing, a $$k$$-layer model looped $$T$$ times matches an untied $$kT$$-layer model while solving compositional tasks that shallow models fail even with long prompts <d-cite key="saunshi2025reasoning,maile2026recur"></d-cite>.

Notice the boundary of that theory, though. Looping multiplies **serial computation**, not **static memory**. Language models store factual associations at roughly 2 bits per physical parameter <d-cite key="allenzhu2025knowledge"></d-cite>. Repeating the same weight matrices three times executes three times as many relational steps over facts already in memory or in the prompt, yet it cannot create new memorized trivia that the physical weights never stored. Every empirical result in 2026 obeys this sharp split: reasoning and long-context synthesis rise with pass count, while closed-book recall stays flat.

### The Sandwich Topology and What One Extra Pass Buys

Early looped designs—Universal Transformers <d-cite key="dehghani2019universal"></d-cite>, Deep Equilibrium Models <d-cite key="bai2019deep"></d-cite>, and Ouro <d-cite key="zhu2025ouro"></d-cite>—tied nearly every layer in the network into one uniform loop. Production systems abandoned that layout for a clear functional reason. The first few layers of a language model perform token parsing, local syntax assembly, and positional framing; the last few layers project abstract semantic features back into calibrated vocabulary logits. Forcing one shared weight matrix to act simultaneously as tokenizer-interface, iterative reasoner, and logit decoder wastes capacity on conflicting jobs.

Across both academic ablations (*Huginn* <d-cite key="geiping2025scaling"></d-cite>, *Done Right Part I* <d-cite key="huang2026doneright1"></d-cite>) and all three late-2026 frontier designs, the field converged on a three-stage **Prelude–Core–Coda sandwich**: an unshared **Prelude** ($$L_{\text{pre}}$$ layers, run once) builds a clean anchor state $$x_0$$; a shared **Core** ($$L_{\text{core}}$$ layers, run $$T$$ times) iteratively refines the working state $$y^{(t)}$$; and an unshared **Coda** ($$L_{\text{coda}}$$ layers, run once) translates the final state $$y^{(T)}$$ into next-token probabilities.

<div class="l-page">
  <div class="fig-heading">Figure 1 · Internal tensor wiring and exact applied-depth scale across the three 2026 looped paradigms</div>
  <img src="{{ 'assets/img/2027-04-30-anatomy-of-looped-transformers/fig-sandwich-topologies.svg' | relative_url }}"
       class="svg-plate" alt="Three-column technical blueprint comparing Inkling 2 Mini, GLM-5.4, and Frozen-Base Retrofits, with exact proportional applied-depth ruler up to 106 layers" />
</div>
<div class="caption">
  <strong>Architecture blueprint and depth ruler.</strong> Top (Part A): bottom-to-top tensor flow (1-indexed layers) showing how each paradigm wires Prelude anchors, recurrent gates, and KV caches around the shared core. Bottom (Part B): exact proportional applied depth from 0L to 106L, separating unshared boundaries (blue/gray), Pass 1 of the core (light rust), and repeated weight-shared passes (hatched rust).
</div>

Splitting the stack into unshared boundaries and a looped middle raises a quantitative question: **how many untied physical layers is one extra loop pass actually worth?** Schwethelm, Rueckert, and Kaissis measured this directly through iso-depth scaling laws across dense transformers up to 1B parameters <d-cite key="schwethelm2026isodepth"></d-cite>. Modeling validation loss as a function of effective depth yields an equivalent unrolled depth:

$$
L_{\text{eq}} = L_{\text{pre}} + L_{\text{coda}} + L_{\text{core}}\big(1 + \varphi(T - 1)\big),
$$

where $$\varphi \in [0, 1]$$ measures how much of an untied layer's value each extra pass recovers. On a vanilla PreNorm transformer trained with full backpropagation through time (BPTT), **$$\varphi \approx 0.46$$**—each extra pass delivers nearly half the loss reduction of adding fresh unshared layers, at zero additional weight storage. That exponent is not fixed by physics, however; it responds strongly to architecture and optimization. Replacing simple residual additions with multi-stream **HyperConnections** lifts **$$\varphi$$ to 0.65**, whereas saving training memory via **truncated BPTT** (backpropagating only through the last few passes, as in early Huginn runs) drops **$$\varphi$$ down to 0.38** because early passes receive starved gradients <d-cite key="schwethelm2026isodepth"></d-cite>.

## Making Recurrence Stable

If looping a middle block recovers half to two-thirds the value of fresh layers for free parameters, why did naïve looped transformers fail to scale for years? Take any standard PreNorm transformer and feed the output of its middle 12 layers back into their own input for 10 passes. Even with well-behaved weights, two things go wrong immediately: the hidden-state norm drifts upward without bound, and tiny perturbations compound across passes until the Coda receives activations completely outside its training distribution.

### One Dynamical Equation Behind Four Production Designs

At first glance, Inkling 2 Mini's Block AttnRes, GLM-5.4's exit damping, Jason Titus's frozen bridges, and *Done Right Part II*'s orthogonal injection look like four unrelated engineering tricks. Written side by side, they are all concrete instantiations of one **boundary-stabilized recurrence operator**:

$$
y^{(t)} = \boldsymbol{\kappa}_t \odot \mathcal{A}(x_0, y^{(t-1)}) \;+\; \boldsymbol{\gamma}_t \odot \mathcal{B}_t\!\Big(f_{\text{core}}\big(\mathcal{P}_t(x_0, y^{(t-1)})\big)\Big), \qquad t = 1, \dots, T.
$$

Each symbol plays one intuitive role. $$\mathcal{A}$$ decides what **anchor** stays fixed across passes (usually the Prelude output $$x_0$$ or the prior state $$y^{(t-1)}$$). $$\mathcal{P}_t$$ conditions the **input** entering the shared core so its scale and direction never drift out of range. Finally, the keep-and-gain gates $$(\boldsymbol{\kappa}_t, \boldsymbol{\gamma}_t)$$ control how strongly the new core output $$\mathcal{B}_t$$ updates the running state. Setting $$\boldsymbol{\kappa}_t = \mathbf{1}$$, $$\boldsymbol{\gamma}_t = \mathbf{1}$$, and $$\mathcal{A} = y^{(t-1)}$$ recovers an unbounded PreNorm repeat—and guarantees drift. Every successful 2026 system constrains at least one term of this contract.

<table class="clean-table">
  <thead>
    <tr>
      <th style="width:21%;">System &amp; Regime</th>
      <th style="width:21%;">Fixed Anchor \(\mathcal{A}\)</th>
      <th style="width:28%;">Input Conditioning \(\mathcal{P}_t\)</th>
      <th style="width:30%;">Keep / Gain Valve \((\boldsymbol{\kappa}_t, \boldsymbol{\gamma}_t)\)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Inkling 2 Mini</strong><span class="table-sub">26.4B MoE · Native Pretrain</span></td>
      <td>Prelude Block 1 outputs \((\mathbf{v}_0, \mathbf{v}_1)\) reset at start of every pass</td>
      <td>Block AttnRes depth attention over local block sums; cross-loop queries read prior-pass summaries</td>
      <td>Decoupled rank-64 channel gates \(\boldsymbol{\kappa} \neq \boldsymbol{\gamma}\) bounded via sigmoid/tanh <d-cite key="tml2026inkling2mini,kimi2026attnres"></d-cite></td>
    </tr>
    <tr>
      <td><strong>GLM-5.4</strong><span class="table-sub">~750B MoE · Continued Train</span></td>
      <td>Prior pass exit state \(y^{(t-1)}\)</td>
      <td>Untouched 28-layer PreNorm core interior (preserves pretrained representations)</td>
      <td>Convex exit interpolation: \(\boldsymbol{\kappa}_t = 1 - \beta_t\), \(\boldsymbol{\gamma}_t = \beta_t\) learned per pass and token <d-cite key="zai2026glm54"></d-cite></td>
    </tr>
    <tr>
      <td><strong>Frozen Retrofit</strong><span class="table-sub">35B–552B · Bridge Only</span></td>
      <td>Frozen 4-stream Prelude anchor \(a\) (\(\mathrm{RMS}(a) \approx 22\))</td>
      <td>Per-token scale restoration: \(\hat{y} = y^{(t-1)} \cdot \mathrm{RMS}(a) / \mathrm{RMS}(y^{(t-1)})\)</td>
      <td>Zero-init entry valve \(g_s\): \(\kappa = 1 - \tanh(g_s)\), \(\gamma = \tanh(g_s)\) (bit-exact \(T=1\) stock) <d-cite key="titus2026qwen38,titus2026qwen4reanalysis"></d-cite></td>
    </tr>
    <tr>
      <td><strong>Done Right II</strong><span class="table-sub">100M–1.6B · Fixed-Point</span></td>
      <td>Unit Prelude direction \(\hat{a} = a / \|a\|_2\)</td>
      <td>Orthogonal projection \(\mathcal{R}_\perp(y) = y - \langle y, \hat{a}\rangle \hat{a}\) strips collinear drift</td>
      <td>Fixed unit weights \((\mathbf{1}, \mathbf{1})\); geometric orthogonality bounds trajectory without scalar valves <d-cite key="huang2026doneright2"></d-cite></td>
    </tr>
  </tbody>
</table>

The engineering choice tracks how much of the model you are allowed to touch. Native pretraining lets Inkling 2 Mini replace the standard cumulative PreNorm highway with **Block AttnRes** <d-cite key="kimi2026attnres"></d-cite>: every 6-layer block accumulates only its own local sum from zero, and every new loop pass re-anchors its trunk to the saved Prelude outputs $$(\mathbf{v}_0, \mathbf{v}_1)$$, while prior-pass summaries enter strictly through a cross-loop attention and rank-64 message gate<d-footnote>In the public modeling code released for Inkling 2 Mini, loop iterations after Pass 1 restore the depth-wise block states to the saved Prelude tensors and inject prior-pass representations exclusively through the dedicated cross-loop message-attention and rank-64 gating modules, preventing unbounded residual accumulation across passes.</d-footnote>. That clean reset keeps activations inside the Coda's distribution out to 10 passes despite training on at most 5 <d-cite key="tml2026inkling2mini"></d-cite>.

When upgrading an already converged 750B model like GLM-5.4, ripping out PreNorm residuals would destroy pretrained knowledge. Z.ai therefore leaves the 28-layer core interior untouched and enforces contraction strictly at the core exit through convex damping $$y^{(t)} = (1 - \beta_t) y^{(t-1)} + \beta_t f_{\text{core}}(y^{(t-1)})$$. After continued training, the gates self-organize by difficulty: $$\beta_1$$ stays conservative on easy tokens to gather broad context and opens wide on hard tokens, while $$\beta_2$$ opens wide across the board for final synthesis <d-cite key="zai2026glm54"></d-cite>. *Done Right Part II* achieves a similar contraction geometrically by projecting out any component of $$y^{(t-1)}$$ aligned with the Prelude anchor $$\hat{a}$$, preventing repeated updates from amplifying or erasing the input prompt <d-cite key="huang2026doneright2"></d-cite>.

### Inside the Loop with Controlled PyTorch Experiments

Reading architecture tables tells us *what* engineers built; running controlled ablations tells us *why* the alternatives break. To test the three central dynamical claims of late-2026 looped models without confounding variables, we built a reproducible PyTorch testbed (`torch 2.11.0`, deterministic seeds) and ran three targeted experiments—measuring exact hidden-state norms, autograd Jacobian spectra, gradient competition in frozen retrofits, and MoE cross-pass routing.

**Experiment 1 · Norm Drift and Exact Jacobian Spectra.** We initialize a 12-layer PreNorm core ($$d = 96$$) fed by a realistic Prelude anchor at RMS 22.0 and roll it forward for 16 passes under five update rules. On a matched $$d = 64$$ core at $$T = 4$$, we also compute the exact input-to-output Jacobian $$\partial y^{(4)} / \partial y^{(0)}$$ via `torch.autograd.functional.jacobian` and extract its top 32 singular values.

Two results jump off the left panel of Figure 2. Unbounded PreNorm additions drift monotonically from RMS **22.00 to 26.99** while their relative step size $$\|y^{(t)} - y^{(t-1)}\| / \|y^{(t)}\|$$ stays stuck at **0.043**—never converging. Injecting an unscaled unit-RMS delta onto an RMS-22 residual stream (the **55× PreNorm RMS mismatch** discovered during Qwen3.8 retrofitting <d-cite key="titus2026qwen38"></d-cite>) fails in the opposite direction: the update is drowned out by the highway, freezing relative step size to **0.000** by Pass 2. By contrast, Block AttnRes re-anchoring locks RMS at **21.995** and contracts geometrically toward a clean fixed point (`0.259 → 0.068 → 0.019 → 0.0001`).

The exact Jacobian spectrum on the right confirms why training through tied weights needs stronger stabilization than untied depth. In an untied model, each layer receives one weight update $$\Delta W_\ell$$ and applies it once. In a looped core executed $$R$$ times (total unrolled depth $$N$$), a shared weight matrix accumulates $$R$$ updates $$\Delta W = \sum_{t=1}^R \Delta W^{(t)}$$ and applies that summed change $$R$$ times in the next forward pass. Li et al. (**DeepLoop**) showed that when cross-pass visits align coherently, residual perturbations compound quadratically faster, shifting the optimal Post-LN residual scaling exponent from DeepNorm's $$1/4$$ to $$1/2$$: $$\alpha = (2N)^{1/2}$$ and $$\beta = (8N)^{-1/2}$$ <d-cite key="li2026deeploop"></d-cite>. Our exact Jacobian check measures this directly: unbounded repeats reach $$\sigma_1 = 1.1292$$, convex damping drops it to $$1.0451$$, DeepNorm ($$T^{-1/4}$$) reaches $$1.0330$$, and DeepLoop ($$T^{-1/2}$$) tightens $$\sigma_1$$ to **$$1.0087$$**—cutting excess Jacobian gain $$(\sigma_1 - 1)$$ by **14.8×**.

**Experiment 2 · The 2×2 Gate-Collapse Ablation.** Early frozen-base retrofits uncovered an alarming failure mode: co-training hundreds of rank-16 in-layer LoRAs alongside an entry loop bridge caused the recurrent valve $$|\tanh(g_s)|$$ to collapse to **0.6%–1.9%**, while deleting every in-layer LoRA let the valve open **13× wider** (24.7%) <d-cite key="titus2026dsv41,titus2026qwen4reanalysis"></d-cite>. Does adding in-layer LoRAs *always* kill the loop, or only when the training data allows a 1-pass shortcut?

We test both regimes directly on a 4-layer PreNorm Pointer-Chasing transformer (`1L Prelude + 2L Core + 1L Coda`, $$d = 96$$, PreNorm RMS $$\approx 18$$) pretrained at $$T = 1$$ until it masters 1-hop lookup (**94.3%**) while failing 2-hop pointer chasing (**10.5%**, near random chance). We then freeze 100% of the base weights, attach a zero-initialized `RMS-match` entry bridge, and train at $$T = 3$$ across two tasks:

- **Regime A (Shortcuttable 1-Pass SFT):** A shifted 1-hop mapping solvable in a single pass if core weights can adapt. With zero LoRAs, the frozen core must loop to shift the representation, pushing the gate open to **48.3%** (**69.1%** accuracy). Adding rank-8 in-layer LoRAs creates a short gradient path near the output: the LoRAs jump accuracy to **99.8%** in one pass while suppressing the recurrent gate **2.4×** down to **19.9%**.
- **Regime B (Depth-Bound 2-Hop Pointer Chasing):** A two-step relational composition that 2 core layers cannot solve in 1 pass. Here, a zero-LoRA bridge with `RMS-match` lifts frozen 2-hop accuracy from **10.5% to 71.9% (+61.4 pp)** with the gate opening cleanly to **42.6%**. Even with in-layer LoRAs enabled, the LoRAs *cannot* cheat 2-hop composition in one pass, so the gate stays wide open (**34.3%**, **86.1%** accuracy). Removing `RMS-match` confirms the scale trap: step-0 bridge gradient norm drops **29×** (`0.0905 → 0.0031`), and although Adam blindly cranks the raw valve to **84.4%**, the 55× scale gap traps accuracy at **19.3%**.

This 2×2 separation clarifies a major lesson from December 2026: **gate collapse is not an inherent flaw of LoRAs—it is the collision of short-path adapters with shortcuttable teacher-forced SFT data.** When SFT transcripts imitate a style the base model can already approximate in one pass, in-layer LoRAs win the gradient race and starve the loop. Removing in-layer LoRAs eliminates the shortcut by construction.

**Experiment 3 · MoE Cross-Pass Routing Collapse and the Entropy Blind Spot.** Every frontier 2026 looped deployment—Inkling 2 Mini (128 experts), GLM-5.4 (750B MoE), DeepSeek-V4.1 (552B MoE), Qwen4-35B-A3B, and Qwen3.8-Next (180B MoE)—uses a sparse Mixture-of-Experts backbone instead of a dense MLP. Lee et al. showed that Looped-MoE scales past standard baselines while dense looped models stagnate because evolving hidden states route the same token to *different* experts on each pass, creating virtual parameter diversity across depth <d-cite key="lee2026sparse"></d-cite>. Yet He et al. (**LOOM**) noticed that standard Looped-MoEs stall beyond $$T = 2$$ due to **expert selection collapse**, which they cured out to 5–12 loops using lightweight **per-loop routers** (cutting 1.7B 9-loop perplexity from 9.62 to 7.77) <d-cite key="he2026loom"></d-cite>.

We trained a 16-expert Top-2 Looped-MoE for 6 passes comparing a shared router against per-loop routers. As Panel C of Figure 2 shows, a shared router sends the same token back to the exact same experts **75.1%–91.7%** of the time across adjacent passes (`P1→P2` through `P5→P6`), whereas per-loop routers drop cross-pass Jaccard overlap to **2.1%–12.5%** (>87% fresh experts per pass). More subtly, look at the right chart of Panel C: **single-pass normalized router entropy (`0.84` vs. `0.86`) and effective expert rank (`13.2/16` vs. `13.3/16`) look virtually identical on both models.** Standard MoE load-balancing monitors track expert usage across tokens *within* one pass, making them completely blind to cross-pass collapse. Tracking cross-pass Jaccard overlap should be mandatory in every Looped-MoE training run.

<div class="l-page">
  <div class="fig-heading">Figure 2 · Controlled PyTorch experiments on norm stability, gate collapse, and MoE routing</div>
  <iframe src="{{ 'assets/html/2027-04-30-anatomy-of-looped-transformers/viz-block-circuits.html' | relative_url }}"
          class="widget-frame" frameborder="0" scrolling="auto" height="475px" width="100%"></iframe>
</div>
<div class="caption">
  <strong>Measured PyTorch dynamics across three core mechanisms.</strong> Switch tabs to inspect (A) 12-layer PreNorm RMS drift, log-scale fixed-point contraction, and exact autograd Jacobian top-32 singular values; (B) our 2×2 gate-collapse ablation contrasting shortcuttable 1-pass SFT against depth-bound 2-hop composition; and (C) 16-expert Looped-MoE cross-pass Jaccard overlap versus single-pass router entropy.
</div>

## Memory, Caching, and Hardware Roofline Economics

Sharing weights across passes shrinks parameter storage, yet attention state is another matter. Because a token's hidden state changes from Pass 1 to Pass 2, its keys and values at physical layer $$\ell$$ also change. If you picture multi-pass decoding as a **2D space-time grid**—sequence positions $$j \in \{1, \dots, S\}$$ along the horizontal axis and loop passes $$t \in \{1, \dots, T\}$$ along the vertical axis—the serving bill becomes obvious. Storing an independent KV row for every pass multiplies core KV cache memory by $$T$$, which immediately breaks million-token inference.

### Compressing the Space-Time KV Grid

Every production looped system in 2026 trims a different slice of that 2D space-time grid so extra passes remain deployable at long context:

<table class="clean-table">
  <thead>
    <tr>
      <th style="width:21%;">KV Policy</th>
      <th style="width:17%;">System</th>
      <th style="width:36%;">Cells Stored &amp; Attended on Pass \(t \ge 2\)</th>
      <th style="width:26%;">Extra Core KV at 1M Context</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Per-Visit + 5:1 SWA</strong></td>
      <td>Inkling 2 Mini <d-cite key="hf2026inkling2mini"></d-cite></td>
      <td>Allocates distinct cache slots per pass (48 visits total), while restricting 5 of every 6 layers to a 1,024-token Sliding Window Attention (SWA) cache.</td>
      <td>Linear in global core visits (2 extra global layers per pass; 8 global + 40 SWA visits at \(T=3\)).</td>
    </tr>
    <tr>
      <td><strong>Two-Bank Sparse MLA</strong></td>
      <td>GLM-5.4 <d-cite key="zai2026glm54"></d-cite></td>
      <td>Pass 1 stores compressed MLA KV plus Dynamic Sparse Attention (DSA) Top-2048 indices. Pass 2 drops all indexers and runs one softmax over Pass-1 sparse prefix + Pass-2 local 128-token SWA.</td>
      <td>Fixed \(W = 128\) tokens per looped layer (<strong>+0.0128%</strong> vs. naive 2× cache at \(S = 10^6\)).</td>
    </tr>
    <tr>
      <td><strong>Cheap-Core + CUDA Graphs</strong></td>
      <td>DS-V4.1 &amp; Qwen3.8-Next <d-cite key="titus2026dsv41,titus2026qwen38next"></d-cite></td>
      <td>Core wraps 128-token SWA (DS-V4.1, early encoder cached once) or 3:1 Gated DeltaNet + QSA (~42 KB/tok). Static per-pass cache buffers allow full CUDA Graph capture.</td>
      <td>Fixed 128-token window or compact recurrent state; restores 57.6 tok/s single-stream and 506.6 tok/s batched.</td>
    </tr>
    <tr>
      <td><strong>Terminal Share / MoR</strong></td>
      <td>Done Right II &amp; MoR <d-cite key="huang2026doneright2,bae2025mor"></d-cite></td>
      <td>Terminal sharing reuses one converged KV row across passes once trajectories approach a fixed point; Mixture-of-Recursions caches only tokens routed deeper.</td>
      <td><strong>~0× incremental KV</strong> (3× smaller cache at matched 1.6B accuracy).</td>
    </tr>
  </tbody>
</table>

GLM-5.4's Two-Bank Sparse MLA shows how cleanly cache compression and compute reduction reinforce one another. At sequence length $$S = 1{,}000{,}000$$, naive two-pass caching stores $$2S$$ entries per looped layer. GLM-5.4 stores $$S + 128$$—just **0.0128%** extra memory—while completely eliminating the sparse token indexer on Pass 2. Notice one subtle detail in Figure 3: the 128 most recent tokens appear in *both* banks (their coarse Pass-1 representations in Bank 1 and their refined Pass-2 representations in Bank 2), and a single fused softmax attends across both simultaneously <d-cite key="zai2026glm54"></d-cite>.

### Why Weight Sharing Does Not Speed Up Single-Token Decoding

A persistent myth about looped transformers is that sharing weights makes each token faster to generate. Hardware roofline analysis shows the exact opposite at small batch sizes. Autoregressive decoding at batch 1 to batch 8 is deeply **memory-bandwidth bound**: streaming weights out of GPU HBM or unified memory takes 10–50× longer than executing the actual matrix multiplications. Because a 12-layer or 28-layer shared core still occupies gigabytes of weights—far larger than on-chip SRAM or L2 cache—running that core $$T$$ times for one token streams those weights from main memory $$T$$ times. Without extra batching or speculation, single-token wall-clock latency scales almost linearly with the applied-depth multiplier $$M = L_{\text{applied}} / L_{\text{phys}}$$.

Looped transformers earn real hardware wins in three specific roofline regimes instead:

1. **Breaking the local RAM capacity wall.** Even when small-batch speed scales with $$M$$, **total resident memory** stays pinned to stored weights. Inkling 2 Mini packs 48 layers of serial reasoning into 20 GB of unified memory where an unshared 48-layer MoE would fail to load. On a 128 GB NVIDIA DGX Spark, Inkling 2 Mini reaches **0.430 Intelligence per Watt**, compared to 0.159 for Gemma-4-26B-A4B and 0.036 for Qwen3.5-27B <d-cite key="tml2026inkling2mini"></d-cite>.
2. **Moving right on the roofline via batching and speculative drafting.** Grouping tokens across passes onto the same shared core weights (Continuous Depth Batching) or pairing loops with Multi-Token Prediction (MTP) drafters verifies multiple tokens per core weight fetch. Inkling 2 Mini's 3-layer DSpark drafter taps four intermediate visits across the unrolled stack <d-cite key="hf2026inkling2mini"></d-cite>, and calibrated MTP heads on Looped Qwen3.8-27B accept 3.57 draft tokens per step <d-cite key="titus2026qwen38"></d-cite>. Meanwhile, binding static per-pass cache modules lets `vLLM` capture the full loop inside a single decode CUDA Graph, lifting DeepSeek-V4.1 from 5.7 tok/s in eager Python to **57.6 tok/s** single-stream and **506.6 tok/s** batched <d-cite key="titus2026dsv41"></d-cite>.
3. **Cutting long-context KV traffic.** At 100k–1M context across concurrent cloud requests, KV streaming overtakes weight loading as the dominant bandwidth bottleneck. Under GLM-5.4's Two-Bank Sparse MLA or *Done Right II*'s terminal sharing, extra passes add near-zero KV bandwidth—and whenever deeper reasoning shortens the output chain of thought, total KV traffic drops in direct proportion.

<div class="l-page">
  <div class="fig-heading">Figure 3 · Interactive 2D Space-Time Attention Geometry and Quantitative Log-Log Hardware Roofline</div>
  <iframe src="{{ 'assets/html/2027-04-30-anatomy-of-looped-transformers/viz-spacetime-kv.html' | relative_url }}"
          class="widget-frame" frameborder="0" scrolling="auto" height="505px" width="100%"></iframe>
</div>
<div class="caption">
  <strong>Space-time KV routing meets hardware physics.</strong> Left: click or hover any token-pass node \((k, t)\) to trace its curved attention arcs across four 2026 KV policies (solid blue = fresh current-pass KV, green = Pass-1 reuse, dashed amber = GLM-5.4 sparse Bank A). Right: log-log roofline on H100 SXM5 (3.35 TB/s, 989 TFLOP/s) and Apple M4 Max (546 GB/s, 54 TFLOP/s); drag Batch \(B\), Passes \(T\), and MTP Draft \(K\) to watch Continuous Depth Batching shift operational intensity across the memory-to-compute ridge.
</div>

### The Halting-Head Trap and Continuous Depth Batching

If trivial tokens need only $$T = 1$$ while hard verification tokens need $$T = 3$$, why did both Inkling 2 Mini and GLM-5.4 ship fixed pass counts instead of token-level adaptive halting <d-cite key="dehghani2019universal,bae2025mor"></d-cite>? Two late-2026 systems papers explain the exact obstruction—and how to solve it.

First, Wu, Heo, and Tan tested learned halting heads up to 1.3B parameters and uncovered a combined calibration and batching trap <d-cite key="wu2026halting"></d-cite>. Halting heads trained with a probability-weighted mixture loss across iterations routinely claim that tokens need fewer than half the maximum loops, yet under threshold stopping nearly every token still runs to max depth because the mixture objective never scores the exact exit step where inference stops. Worse, in synchronous batched decoding, a batch of $$B$$ sequences cannot emit its next token until its **slowest straggler** finishes ($$\max_{i \in \{1..B\}} T_i$$). At production batch sizes, fixed-depth models matched halting models at the same wall-clock budget, making average per-token loop count a misleading metric <d-cite key="wu2026halting"></d-cite>.

Second, Schwethelm, Rueckert, and Kaissis broke the straggler wall with **Continuous Depth Batching (CDB)** <d-cite key="schwethelm2026cdb"></d-cite>. Just as continuous sequence batching in `vLLM` mixes prompts and decodes dynamically, CDB re-forms batches *between* loop iterations: easy tokens exit straight to the Coda after Pass 1 while harder tokens re-enter the shared Core alongside newly arriving Pass-1 tokens, using asynchronous exit prediction to prepare KV slots ahead of time. Across Ouro 1.4B and Huginn 3.5B, CDB recovers **up to 99%** of theoretical adaptive-depth speedups <d-cite key="schwethelm2026cdb"></d-cite>. Even so, CDB exposes a clean architectural trade-off: heavy unshared Preludes and Codas sit outside the pooled Core and fragment scheduling, favoring architectures with thicker looped cores when dynamic depth is the primary serving goal.

## Inside the Latent Stream

Moving reasoning steps off the visible token stream raises two natural questions for both interpretability researchers and safety teams. First, what internal circuits do shared weights actually run when visited repeatedly? Second, if a model thinks in fewer words, is it hiding opaque reasoning from human monitors?

### Cyclic Orbits, Workspaces, and the Cross-Loop Semaphore

Mechanistic probes quickly rule out the naive picture of a loop blurring hidden states toward a single bland average. Blayney et al. showed that layers inside a shared block converge to distinct per-layer equilibria, forming a reproducible **cyclic orbit** in which attention heads play specialized sequential roles across iterations much like an unshared deep network <d-cite key="blayney2026mechanistic"></d-cite>. Cross-pass memory also depends directly on training supervision: using a virtual-unrolling Jacobian probe, Wang and Reid found that deeply supervised Ouro-2.6B rebuilds its mid-depth global workspace from scratch on every pass, whereas Huginn preserves persistent workspace information across 16 loops with causal reads and writes concentrated inside a ~2-pass sliding window <d-cite key="wang2026jacobian"></d-cite>.

Goodfire's interpretability study of Inkling 2 Mini mapped how a production looped MoE actually wires these handoffs <d-cite key="lee2026inkling"></d-cite>. Scanning cosine similarity across all **368 million pairs** of 3.5M writer neurons and 104 depth/cross-loop reader queries revealed three concrete mechanisms:

- **Backward physical routing across passes.** On Pass $$t \ge 2$$, looped layers read heavily from *deeper* physical layers of the prior pass—Block 3 (L13–18) attends overwhelmingly to Block 3 from Pass $$t - 1$$, converting physical depth into a persistent lateral scratchpad. Writer neurons clustered at the exit of each block (L6, L12, L18) align tightly with downstream reader queries to tag each summary before handoff.
- **An explicit outlier semaphore ($$d_{2027}$$).** Across 2,304 residual dimensions, uniform energy would place $$1/2304 \approx 0.043\%$$ of squared norm on each coordinate. Instead, coordinate $$d_{2027}$$ averages **+32.4 RMS-normalized** across 13,233 FineWeb tokens—carrying **46% of total squared norm alone**. Layer 18 writes a large positive spike into $$d_{2027}$$ at the end of Passes 1 and 2 (driving 17%–19% of Layer 13's cross-loop attention preference for Block 3), then fires a sharp **negative erasure pulse on Pass 3** once no further loops remain.
- **Coda-lens decodability.** On 1,250 FineWeb documents, raw logit-lens breaks mid-block, whereas applying Block 4 directly to intermediate loop outputs (**Coda-lens**) and learned Tuned-lens decode every pass cleanly <d-cite key="lee2026inkling"></d-cite>. Because every pass exits in the same Coda-ready coordinate frame, loop boundaries act as natural inspection and early-exit points <d-cite key="lee2026sparse"></d-cite>.

### Contractive Denoising, LoopCD, and Quantization Rescue

A single dynamical intuition—**contractive latent denoising before discrete token commitment**—connects three striking late-2026 phenomena without contradicting cyclic orbits or cross-loop signaling. Contraction does not flatten distinct functional subspaces; it damps perturbation jitter, quantization noise, and premature token hesitations before the model commits to a discrete word.

1. **Shorter, cleaner chains of thought without steganography.** On Thinking Machines Lab's variable-loop checkpoint (`TML-d24-varloop-research`, trained across 1–5 passes), the no-CoT 50% task-completion horizon on Think Fast <d-cite key="gould2026thinkfast"></d-cite> more than doubles from **16s (1 pass) to 37s (3 passes)**, and serial N-Hop Lookup keeps improving out to **10 passes**—twice its maximum training depth. On matched correct GPQA-Diamond answers, reasoning length drops **−53.3%** at 3 passes (`3,703 → 1,731` tokens) and **−55.1%** at 5 passes (`1,661` tokens), yet English dictionary fraction (**94.6% → 94.5% → 94.4%**) and sentence length (`8.9 → 8.7` words) stay flat. What vanishes is verbal thrashing: backtracking markers ("wait", "actually", "hmm") fall **9.7 → 3.9 → 3.6**. CoT controllability <d-cite key="yuehhan2026cotcontrol"></d-cite> stays below **0.1%**, and LinuxArena stealth attack rates under a weak monitor stay flat at **0.0%–0.6%** across 1–5 passes <d-cite key="tml2026inkling2mini"></d-cite>.
2. **Zero-FLOP contrastive extrapolation (`LoopCD`).** Because early passes retain higher residual uncertainty than converged later passes, subtracting an early reference state at the exit—

$$
y_{\text{exit}} = y^{(T)} + \omega\!\left(y^{(T)} - y^{(\text{ref})}\right)
$$

—sharpens the converged trajectory at zero additional FLOPs or KV cost. Liu et al. showed this raises Ouro-2.6B on AIME 2024 from **61.88% to 73.33%** and Huginn on HumanEval from **22.56% to 31.71%**, or halves pass count at matched quality <d-cite key="liu2026loopcd"></d-cite>.

3. **Ultra-low-bit quantization rescue (verified in our Experiment 4).** Aggressive 1.75-bit compression injects per-layer numerical noise $$\epsilon_\ell$$ that compounds across long single-pass reasoning chains. On a 33-problem LiveCodeBench slice run locally on a MacBook Pro, compressing 552B DeepSeek-V4.1 experts 9.1× to 1.75 bits dropped accuracy **−18.2 points** (`75.8% → 57.6%`, solving only 1/4 long 20k+ proofs). Attaching a cloud BF16 loop adapter plus `LoopCD-Hidden` ($$\omega = 0.3$$)—never exposed to quantized weights during training—restored the full **+18.2 points** (`75.8%`, 4/4 long proofs) <d-cite key="titus2026dsv41"></d-cite>. The same zero-shot adapter on 1.76-bit ternary Bonsai 2.5 (27B, 12.5 GB RAM) cut KL divergence against 8-bit by **−26%** and rescued collapsed MTP acceptance from 0% back to 78% <d-cite key="titus2026qwen38"></d-cite>.

To verify *why* a loop trained purely in full precision rescues extreme quantization—and where `LoopCD` breaks—we ran **Experiment 4** in our PyTorch testbed. Taking our frozen zero-LoRA 2-hop checkpoint (`FP32 T=1: 10.55%`, `FP32 T=3: 71.88%`), we quantized the frozen core weights to **1.58-bit per-row ternary** plus quantization noise while leaving the FP32 bridge untouched, then swept $$T \in \{1, 2, 3, 4\}$$ and $$\omega \in [0.0, 0.6]$$. At $$T = 1$$, ternary noise wrecks accuracy to **7.42%** (KL divergence `1.053` vs. the FP32 teacher). Running 3 passes without LoopCD immediately cuts KL divergence **3.2×** (`1.053 → 0.330`) and lifts accuracy to **48.05%**. Adding LoopCD at $$\omega = 0.2$$ sharpens top-1 accuracy further to **52.73% (+45.3 pp over T = 1)**. Pushing past $$\omega > 0.35$$, however, exposes a steep **over-extrapolation cliff**: by $$\omega = 0.6$$, accuracy collapses back to **29.30%** and KL rebounds to `0.993` as linear extrapolation shoots past the calibrated logit manifold.

<div class="l-page">
  <div class="fig-heading">Figure 4 · Measured 1.58-bit quantization rescue, Goodfire circuits, and DeepSeek-V4.1 6-arm controls</div>
  <iframe src="{{ 'assets/html/2027-04-30-anatomy-of-looped-transformers/viz-dynamics-and-lens.html' | relative_url }}"
          class="widget-frame" frameborder="0" scrolling="auto" height="505px" width="100%"></iframe>
</div>
<div class="caption">
  <strong>Contractive denoising from lab bench to 552B deployments.</strong> Tab A plots our measured PyTorch Experiment 4 sweep showing both 3.2× KL denoising and the LoopCD safe basin (\(\omega \in [0.1, 0.25]\)) before the over-extrapolation cliff. Tab B compares Goodfire's qualitative \(d_{2027}\) write/erase cycle against verified Inkling GPQA legibility. Tab C plots DeepSeek-V4.1's 6-arm 64k ablation and paired ultra-low-bit quantization rescues across scales.
</div>

## Empirical Reality Check and Evaluation Controls

Because recurrent depth sits inside long-horizon reasoning pipelines, casual benchmark tables can easily blur real gains with token-budget artifacts or evaluation drift. Separating what actually holds up requires both a clean compute-exchange formula and disciplined controls.

### The Break-Even Exchange Rate and Workload Split

Executing shared core layers $$T$$ times raises applied layers per output token by $$M = (L_{\text{pre}} + T L_{\text{core}} + L_{\text{coda}}) / L_{\text{phys}}$$. Treating layer visits as the primary decode cost gives a clean **first-order exchange rate**: looping uses fewer total layer executions per answer only when deeper passes trim generated output length by at least

$$
r_{\text{breakeven}} = 1 - \frac{1}{M}.
$$

Second-order hardware effects nudge real wall-clock latency slightly around this boundary: fixed prefill overhead softens $$M$$ on short answers, dropping sparse indexers on Pass 2 lowers effective $$M$$ in GLM-5.4, and shorter CoT traces save quadratic attention work over long outputs.

Even as a first-order line, $$r_{\text{breakeven}}$$ cleanly separates opposite workloads on the very same checkpoint. On Looped Qwen4-35B at $$T = 3$$ ($$M = 1.80\times$$, $$r_{\text{breakeven}} = 44.4\%$$), **bounded state-verification** tasks fail mainly from shallow single-pass slips; extra depth catches those slips internally, cutting thinking tokens by **−48.9%** on Agentic State Planner and **−45.8%** on HumanEvalFix to finish **~9% faster** with half the sequence KV <d-cite key="titus2026qwen4reanalysis"></d-cite>. On **unbounded proof search** (hard AIME and LiveCodeBench), 3 vertical passes cannot replace broad branching search; the hardest ~26% of items saturate the 28k thinking budget on both arms, keeping mean length flat and making 3-pass decoding **~1.8× slower**.

The same task slope shows up in frontier pretraining and continued training. Inkling 2 Mini leads sub-100B open models on DeepSWE v1.1 (48.2%), SWE-bench Pro v2 Hard (77.9%), GraphWalks BFS 256K (69.7% vs. Qwen3.8-27B's 50.4%), and MRCR v2 (46.4% vs. 38.0%), while closed-book suites (AA-Omniscience, SimpleQA Verified) stay nearly invariant across loop counts <d-cite key="tml2026inkling2mini"></d-cite>. GLM-5.4's 30B iso-parameter ablation (+10% compute) gains **+11.3 on AIME25**, **+8.7 on GPQA-Diamond** (−11.7% tokens), and **+7.3 on AA-LCR**, versus just **+3.3 on IFBench**—while Z.ai candidly notes **Marathon Thinking** at 750B scale, where prolonged self-verification boosts hard-task accuracy at the price of long latency tails <d-cite key="zai2026glm54"></d-cite>.

### Why Supervised Retrofits Compress While RLVR Lifts the Ceiling

One of the sharpest empirical findings of late 2026 divides **supervised retrofitting** from **on-policy reinforcement learning through the loop**. Under teacher-forced SFT on stock 1-pass transcripts, cross-entropy penalizes any latent computation that deviates from the teacher's exact token path. A zero-LoRA bridge learns to reach the *same* 1-pass answers with less verbal backtracking, yet receives no reward for solving problems the 1-pass teacher missed. Multi-seed testing on Qwen4-35B (`v2.2`, 24.4 MB pure bridges across 681 unique problems) nailed down that ceiling: across 8 suites, looped accuracy statistically tied stock Qwen4 (**82.6% vs. 82.0%**, $$p = 0.80$$) while clearly beating stock `low`-effort mode (**79.8%**, $$p = 0.009$$) and halving planning and bug-repair tokens <d-cite key="titus2026qwen4reanalysis"></d-cite>.

Optimizing recurrence with **on-policy Reinforcement Learning with Verifiable Rewards (RLVR)** breaks that ceiling completely. Running 200 Group Sequence Policy Optimization (GSPO) steps unrolled directly through the loop on 180B Qwen3.8-Flash-Next ($$16 + 16 \times 2 + 16 = 64\text{L}$$) rewards genuinely new multi-pass deductions that Pass 1 misses. Under strict symmetric stop grading, AIME 2025 jumps **63.3% → 86.7%** ($$n = 30$$, $$p = 0.016$$), GPQA-Diamond **80.0% → 92.0%** ($$n = 50$$, $$p = 0.031$$), and LiveCodeBench v6 **57.5% → 80.0%** ($$n = 40$$, $$p = 0.012$$), replicating independently on a 3-bit DGX Spark (+13.3 pp, $$p = 0.0025$$) <d-cite key="titus2026qwen38next"></d-cite>. On 552B DeepSeek-V4.1 tested uncapped at 64k on one `vLLM` stack ($$n = 53$$ LiveCodeBench v6), holding `v4.1` LoRA weights fixed yields strict monotonic gains with loop depth: **84.9% ($$T=1$$) → 86.8% ($$T=2$$) → 90.6% ($$T=3$$ + LoopCD, −37.4% median tokens)** versus Stock (88.7%), early R5-A (81.1%), and Anchor-Only $$T=2$$ (83.0%, isolating **+7.6 pts** from cross-pass state carry alone) <d-cite key="titus2026dsv41"></d-cite>.

<div class="l-page">
  <div class="fig-heading">Figure 5 · Iso-depth scaling contours, compute-exchange plane, audited dumbbells, and 15-work taxonomy</div>
  <iframe src="{{ 'assets/html/2027-04-30-anatomy-of-looped-transformers/viz-empirical-frontiers.html' | relative_url }}"
          class="widget-frame" frameborder="0" scrolling="auto" height="525px" width="100%"></iframe>
</div>
<div class="caption">
  <strong>Quantitative scaling laws and empirical landscape.</strong> Tab A pairs Schwethelm et al.'s iso-depth equivalent-depth curves (drag \(\varphi\)) with the matched-pass compute-exchange plane \(r = 1 - 1/M\). Tab B shows Cleveland dumbbells for GLM-5.4's 30B ablation, Qwen3.8-Next RLVR gains, and Qwen4's controlled SFT parity. Tab C provides a searchable 15-work coordinate matrix spanning 2019–2026.
</div>

### Four Controls Every Looped Evaluation Needs

<div class="callout-editorial">
  <strong>Lessons from the December 2026 Re-Analysis:</strong> Early single-run Qwen4 benchmarks reported a +18.3 pp LiveCodeBench jump (48.3% → 66.7%) that disappeared across three independent community replications covering 60+ paired runs, 454 LiveCodeBench items (71.7% vs. 70.9%), and a 1,066-item check, prompting Jason Titus's transparent December 7 re-analysis <d-cite key="titus2026qwen4reanalysis"></d-cite><d-footnote>Credit for the independent replication work and RLVR training that sharpened these findings goes to the community contributors documented in Titus's December 2026 logs, including Alexey (GSPO RLVR on Qwen3.8-Flash-Next) and the evaluators who ran the 60-run, 454-problem LiveCodeBench, 1,066-problem check, and 3-bit DGX Spark replications.</d-footnote>. Every credible looped-model evaluation should enforce four concrete controls:
  <ol style="margin:0.5rem 0 0 1.2rem;padding:0;">
    <li><strong>Fair budget wrap-up:</strong> Never grade a verbose baseline after hard truncation while a shorter looped run finishes inside the cap—simply appending Qwen's wrap-up cue lifted Stock Qwen4 +7.2 pp (57.8% → 65.0%).</li>
    <li><strong>Multi-seed pairing:</strong> Run at least 3 paired seeds on 30–60 item math and coding slices and report paired \(p\)-values alongside point deltas.</li>
    <li><strong>Symmetric serving and stop grading:</strong> Serve both arms on the exact same engine, quantization, and <code>finish_reason == "stop"</code> rule.</li>
    <li><strong>Causal controls plus gate telemetry:</strong> Report recurrent gate magnitude alongside matched-weight \(T=1\) (loop-off) and scale-safe Anchor-Only baselines so cross-pass state carry is separated from adapter drift.</li>
  </ol>
</div>

## Design Rules and Open Problems

Synthesizing our four controlled PyTorch experiments with the 2026 literature reduces looped deployment decisions to five practical rules—and leaves four crisp open problems for the coming year.

### When to Loop in Practice

<table class="clean-table">
  <thead>
    <tr>
      <th style="width:27%;">Workload / Hardware Regime</th>
      <th style="width:28%;">Recommended Design</th>
      <th style="width:45%;">Why It Wins (or Loses)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Local coding &amp; agents (&le;32 GB RAM)</strong></td>
      <td>Native looped MoE (Inkling 2 Mini) or ultra-low-bit base + Loop + LoopCD (\(\omega \approx 0.2\text{–}0.3\))</td>
      <td>Fits 48–64 layers of serial depth inside local RAM; contractive denoising rescues 1.58–1.75-bit jitter (+18.2 pts on DS-V4.1 Mac, +45.3 pp in Exp 4).</td>
    </tr>
    <tr>
      <td><strong>Bounded planning &amp; bug repair</strong></td>
      <td>Loop ON (\(T = 2\text{–}3\)); route direct non-thinking prompts to \(T = 1\)</td>
      <td>−46% to −49% fewer thinking tokens clears \(r_{\text{breakeven}}\), finishing ~9% faster with half the sequence KV.</td>
    </tr>
    <tr>
      <td><strong>Upgrading a converged frontier base</strong></td>
      <td>Continued training with core-exit damp gates + Two-Bank Sparse MLA (or RLVR for frozen retrofits)</td>
      <td>~10% extra training compute adds +8–11 pts on hard reasoning with only +128 local KV slots at 1M context; RLVR lifts frozen ceilings where SFT plateaus.</td>
    </tr>
    <tr>
      <td><strong>Closed-book factual QA / short chat</strong></td>
      <td>Keep loop OFF (\(T = 1\))</td>
      <td>Static factual recall tracks physical parameters (~2 bits/param) and stays invariant across 1–10 loop passes.</td>
    </tr>
    <tr>
      <td><strong>High-batch cloud serving on unbounded search</strong></td>
      <td>Avoid naive fixed \(T \ge 3\); pair loops with MTP drafting and Continuous Depth Batching</td>
      <td>Past the roofline ridge, extra passes scale compute linearly with \(M\) when thinking length stays pinned at the budget cap.</td>
    </tr>
  </tbody>
</table>

### Four Open Problems

1. **Unifying per-loop MoE routers with continual frontier upgrades.** Experiment 3 and LOOM show that per-loop routers prevent expert-selection collapse out to 5–12 loops, yet continual upgrades of 750B bases currently stop at $$T = 2$$ with shared routers. Discovering lightweight router-specialization schedules that preserve pretrained expert balance while enabling $$T \ge 4$$ passes remains open.
2. **Co-designing sandwich ratios with Continuous Depth Batching.** CDB recovers up to 99% of adaptive-depth speedups on heavily looped models, yet 2026 production models place 35%–65% of physical layers in unshared Preludes and Codas. Co-designing compact boundary stacks with calibrated exit predictors could enable token-adaptive depth without straggler penalties.
3. **Training natively for LoopCD fixed-point trajectories.** Our Experiment 4 confirms that `LoopCD` yields large zero-FLOP gains inside a narrow safe basin ($$\omega \in [0.1, 0.25]$$) before falling off a cliff past $$\omega > 0.35$$. Training checkpoints explicitly with contractive fixed-point objectives (such as *Done Right II*'s depth prior) may widen that basin and push zero-shot quantization rescue even further.
4. **Long-horizon interpretability beyond five passes.** Goodfire's analysis of Inkling 2 Mini offers reassuring evidence that 3–5 passes reduce verbal hesitation while keeping text chains 94.5% dictionary-legible and non-steganographic. Whether that legibility holds when future RLVR models scale latent recurrence to 16 or 32 passes—where much larger multi-step plans can live entirely inside cross-loop semaphores—is a vital open question for both mechanistic interpretability and model oversight.

*All four controlled PyTorch experiments reported in Section 2 and Section 4 are self-contained, deterministic, and run in under three minutes on a single CPU or laptop GPU, providing a compact benchmark for testing new recurrence bridges, Jacobian scalers, and MoE routing schedules before scaling to frontier clusters.*
