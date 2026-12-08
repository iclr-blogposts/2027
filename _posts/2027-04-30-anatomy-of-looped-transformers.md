---
layout: distill
title: "Depth Without Parameters: The Mechanics, Caches, and Limits of Looped Transformers"
description: A unified mechanistic, systems, and empirical synthesis of looped transformers covering iso-depth power laws, boundary stability contracts, MoE routing divergence, multi-pass KV caches, roofline economics, and audited 2026 deployments.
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
      - name: Three Axes of Test-Time Compute
      - name: The Sandwich Consensus and Iso-Depth Power Laws
  - name: Making Recurrence Stable
    subsections:
      - name: One Boundary-Stabilized Operator Behind Four 2026 Designs
      - name: Tied-Weight Gradients, MoE Routing Divergence, and Gate Collapse
  - name: Caches, Rooflines, and the Compute Exchange Rate
    subsections:
      - name: Compressing the Space-Time KV Grid
      - name: Hardware Rooflines and the Memory Capacity Wall
      - name: The Compute Exchange Rate and Adaptive-Halting Trap
  - name: Inside the Latent Stream
    subsections:
      - name: Cyclic Orbits, Workspaces, and the Cross-Loop Semaphore
      - name: Contractive Denoising, LoopCD, and Quantization Rescue
  - name: SFT Ceilings, On-Policy RLVR, and Evaluation Controls
    subsections:
      - name: Why Supervised Retrofits Compress While RLVR Lifts the Ceiling
      - name: Four Controls Every Looped Evaluation Needs
  - name: Design Rules, Open Problems, and Scope
    subsections:
      - name: When to Loop in Practice
      - name: Four Open Problems
      - name: Scope and Limitations

_styles: >
  .hero-strip {
    margin: 1.4rem 0 1.6rem;
  }
  .tldr-box {
    background: #F8FAFC;
    border-top: 1.5px solid #111827;
    border-bottom: 1px solid #CBD5E1;
    padding: 0.9rem 1.15rem;
    margin: 1.25rem 0 1.85rem;
    font-size: 0.92rem;
    line-height: 1.58;
    color: #1F2937;
  }
  .tldr-box .tldr-title {
    font-size: 0.76rem;
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: #C24D2C;
    margin: 0 0 0.45rem;
  }
  .tldr-box ul {
    margin: 0;
    padding-left: 1.2rem;
  }
  .tldr-box li {
    margin: 0.28rem 0;
  }
  .tldr-box strong {
    color: #111827;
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
    line-height: 1.55;
    color: #475569;
    margin: 0.5rem 0 1.85rem;
  }
  .caption strong {
    color: #111827;
  }
  .clean-table {
    width: 100%;
    border-collapse: collapse;
    margin: 1.4rem 0 1.7rem;
    font-size: 0.88rem;
    line-height: 1.48;
    border-top: 1.6px solid #111827;
    border-bottom: 1.6px solid #111827;
  }
  .clean-table thead th {
    background: #F8FAFC;
    color: #111827;
    font-weight: 700;
    text-align: left;
    padding: 0.62rem 0.7rem;
    border-bottom: 1px solid #CBD5E1;
  }
  .clean-table tbody td {
    padding: 0.6rem 0.7rem;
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
    margin: 1.45rem 0 1.8rem;
    font-size: 0.91rem;
    line-height: 1.6;
    color: #1F2937;
  }
  .callout-editorial strong {
    color: #111827;
  }
  html[data-theme="dark"] .fig-heading,
  html[data-theme="dark"] .caption strong,
  html[data-theme="dark"] .tldr-box strong,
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
  html[data-theme="dark"] .tldr-box {
    background: #111827;
    color: #E2E8F0;
    border-color: #334155;
  }
  html[data-theme="dark"] .svg-plate {
    border-radius: 2px;
    border: 1px solid #334155;
  }
  @media (max-width: 720px) {
    .clean-table {
      display: block;
      overflow-x: auto;
      -webkit-overflow-scrolling: touch;
    }
  }
---

For the past three years, scaling test-time compute in language models meant one thing: emitting longer chains of thought <d-cite key="wei2022chain"></d-cite>. Every extra reasoning step took the form of another discrete token pushed through the vocabulary bottleneck, written into the context window, and re-read on every future decode step. That strategy works well, yet it binds serial reasoning depth directly to sequence length.

In late 2026, a second axis crossed from academic prototypes into frontier production systems: **recurrent depth**, or **looped transformers**. Instead of running every layer once and spending extra compute horizontally across tokens, a looped transformer sends each token's hidden state through a shared block of middle layers multiple times before committing to a word. Within weeks, three distinct engineering paradigms landed on public benchmarks: **Inkling 2 Mini**, a 26.4B Mixture-of-Experts (MoE) model natively pretrained to execute 24 stored layers as 48 applied layers <d-cite key="tml2026inkling2mini"></d-cite>; **GLM-5.4**, a ~750B model upgraded via continued training from 78 stored layers to 106 applied layers <d-cite key="zai2026glm54"></d-cite>; and **frozen-base retrofits** that bolt 12.8M–24.4 MB of inter-pass bridges onto untouched 35B–552B checkpoints <d-cite key="titus2026qwen38,titus2026dsv41,titus2026qwen38next,titus2026qwen4reanalysis"></d-cite>.

<div class="l-page hero-strip">
  <div class="fig-heading">Interactive Overview · How a token traverses the three 2026 looped paradigms</div>
  <iframe src="{{ 'assets/html/2027-04-30-anatomy-of-looped-transformers/hero-loop-flow.html' | relative_url }}"
          class="widget-frame" frameborder="0" scrolling="auto" height="295px" width="100%"></iframe>
</div>
<div class="caption">
  <strong>Shared core, distinct boundaries.</strong> Every 2026 looped deployment sandwiches a repeated middle core between an unshared Prelude and Coda. Switch regimes above to compare Inkling 2 Mini's per-pass Prelude reset, GLM-5.4's exit damping valve (\(\beta_t\)), and frozen retrofits' core-entry RMS-match bridge.
</div>

<div class="tldr-box">
  <div class="tldr-title">TL;DR · Four Findings That Govern Production Looped Transformers</div>
  <ul>
    <li><strong>Depth multiplies reasoning, not memorized trivia:</strong> Iso-depth scaling follows a diminishing power law \(T^\varphi\) (\(\varphi \approx 0.46\)–\(0.65\)); extra passes lift multi-hop reasoning and long-context synthesis while closed-book recall stays pinned to stored parameters.</li>
    <li><strong>Stability lives at the core boundary, diversity lives in MoE routing:</strong> Four 2026 architectures reduce to one boundary-stabilized recurrence operator; sparse MoE backbones scale where dense loops plateau because hidden states route tokens to fresh experts across passes.</li>
    <li><strong>Weight sharing breaks the RAM wall, not single-token decode latency:</strong> Small-batch decoding re-reads shared core weights from HBM every pass; net speedups require trimming Chain-of-Thought past \(r_{\text{breakeven}} = 1 - 1/M\), pairing loops with MTP drafting, or scheduling adaptive exits via Continuous Depth Batching.</li>
    <li><strong>Contractive denoising unifies shorter CoT, LoopCD, and 1.75-bit rescue:</strong> Iterative contraction cuts verbal backtracking by half without hurting English legibility, yet supervised retrofits hit a teacher-forcing ceiling that only on-policy RLVR breaks.</li>
  </ul>
</div>

## Why Reuse Depth Instead of Generating More Tokens?

A standard transformer is a fixed-depth circuit. Once trained with $$L$$ layers, it applies exactly $$L$$ sequential transformations to every token, whether predicting a comma or checking a ten-step symbolic invariant. To exceed $$L$$ serial operations, a fixed-depth network must externalize its scratchpad into generated text tokens and attend back over them.

### Three Axes of Test-Time Compute

Emitting text tokens is no longer the only way to spend inference compute. By 2026, test-time scaling splits along three clean geometric axes: horizontal discrete tokens (Chain-of-Thought) <d-cite key="wei2022chain"></d-cite>, horizontal continuous latent vectors fed back as virtual embeddings (COCONUT) <d-cite key="hao2025coconut"></d-cite>, and **vertical weight-tied recurrence** refining the hidden state in place before sampling <d-cite key="dehghani2019universal,geiping2025scaling,saunshi2025reasoning"></d-cite>.

<table class="clean-table">
  <thead>
    <tr>
      <th style="width:19%;">Test-Time Axis</th>
      <th style="width:23%;">Where State Lives</th>
      <th style="width:22%;">Memory Growth</th>
      <th style="width:18%;">Information Bandwidth</th>
      <th style="width:18%;">Natural Strength</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Explicit CoT</strong><span class="table-sub">Horizontal · Discrete</span></td>
      <td>Text tokens in context window</td>
      <td>KV grows linearly with output tokens \(N_{\text{tok}}\)</td>
      <td>1-hot vocabulary bottleneck per step</td>
      <td>Unbounded search, symbolic proof trees, human auditability</td>
    </tr>
    <tr>
      <td><strong>Latent Tokens</strong><span class="table-sub">Horizontal · Continuous (COCONUT)</span></td>
      <td>Hidden vectors appended as virtual tokens</td>
      <td>KV grows linearly with latent steps \(N_{\text{lat}}\)</td>
      <td>Full width \(d\), no vocabulary collapse</td>
      <td>Parallel breadth-first exploration over branching plans</td>
    </tr>
    <tr>
      <td><strong>Looped Depth</strong><span class="table-sub">Vertical · Weight-Tied</span></td>
      <td>In-place refined state \(y^{(t)}\) at same position</td>
      <td>Constant weights; KV depends on reuse policy</td>
      <td>Full width \(d\) + direct cross-layer routing</td>
      <td>Iterative verification, multi-hop state tracking, local RAM limits</td>
    </tr>
  </tbody>
</table>

Formal theory explains why vertical reuse helps specifically on compositional tasks. A constant-depth looped transformer can execute arbitrary-length programs over registers <d-cite key="giannou2023looped"></d-cite>, implement multi-step gradient descent for in-context regression <d-cite key="gatmiry2024gradient"></d-cite>, and generalize to longer problem instances by increasing pass count at test time <d-cite key="fan2025length"></d-cite>. On graph connectivity, modular arithmetic, and multi-hop pointer chasing, looping a $$k$$-layer block $$T$$ times matches an untied $$kT$$-layer stack where shallow models fail regardless of prompt length <d-cite key="saunshi2025reasoning,maile2026recur"></d-cite>.

That same theory sets a hard ceiling. Weight sharing multiplies **serial compute**, not **static storage**. Language models store factual associations at roughly 2 bits per physical parameter <d-cite key="allenzhu2025knowledge"></d-cite>. Re-running the same matrices executes more relational hops over facts already in memory or in the prompt, yet it cannot synthesize memorized trivia absent from the physical weights. Every 2026 benchmark respects this split: reasoning and long-context synthesis climb steeply with loop depth, while closed-book recall stays flat.

### The Sandwich Consensus and Iso-Depth Power Laws

Early looped prototypes—Universal Transformers <d-cite key="dehghani2019universal"></d-cite>, Deep Equilibrium Models <d-cite key="bai2019deep"></d-cite>, and Ouro <d-cite key="zhu2025ouro"></d-cite>—tied nearly the entire stack into one uniform loop. Production architectures abandoned uniform tying for both functional and hardware reasons. Early layers parse raw tokens and build local syntax; final layers project abstract features back into calibrated logits. Forcing one shared block to handle tokenization, iterative reasoning, and logit readout wastes capacity across incompatible roles.

In frontier open models, physical system constraints reinforce that boundary even further. Qwen3.8 and Qwen4 attach massive **Per-Layer Embedding (PLE)** tables (51.2B and 10.2B parameters) to early layers, while DeepSeek-V4.1's layers L1–21 act as a shared-KV encoder; none of those boundary structures can be cleanly repeated across passes <d-cite key="titus2026qwen38,titus2026dsv41"></d-cite>. Controlled ablations confirm the advantage of looping the interior: Inkling 2 Mini tested looping the **middle 12 layers** against looping the **final 12 layers** and won on **27 of 28 benchmarks** (`1.51–1.91×` vs. `1.24–1.36×` effective scaling), after pruning a 384-expert base down to 128 experts followed by 1T healing and 2.2T RL tokens <d-cite key="tml2026inkling2mini"></d-cite>. Likewise, *Done Right Part I* showed that a 730M–8B Prelude–Core–Coda MoE matches a 112-layer unshared MoE with **75% fewer parameters** <d-cite key="huang2026doneright1"></d-cite>.

<div class="l-page">
  <div class="fig-heading">Figure 1 · Internal tensor wiring and exact applied-depth scale across the three 2026 paradigms</div>
  <img src="{{ 'assets/img/2027-04-30-anatomy-of-looped-transformers/fig-sandwich-topologies.svg' | relative_url }}"
       class="svg-plate" alt="Three-column technical blueprint comparing Inkling 2 Mini, GLM-5.4, and Frozen-Base Retrofits with exact proportional applied-depth ruler up to 106 layers" />
</div>
<div class="caption">
  <strong>Architecture blueprint and exact applied-depth ruler.</strong> Top (Part A): bottom-to-top tensor flow (1-indexed layers) contrasting Inkling 2 Mini's Block AttnRes reset, GLM-5.4's exit damping and Two-Bank MLA cache, and frozen retrofits' core-entry RMS-match bridge. Bottom (Part B): exact proportional applied depth from 0L to 106L separating unshared boundaries, Pass 1, and repeated passes.
</div>

Once a model splits its parameters into unshared boundary weights $$N_{\text{once}}$$ (Prelude plus Coda) and repeated core weights $$N_{\text{rec}}$$ run $$T$$ times, how much unrolled capacity does recurrence actually deliver? Schwethelm, Rueckert, and Kaissis fit iso-depth scaling laws up to 1B parameters and showed that validation loss follows a **diminishing power law** in pass count $$T$$ <d-cite key="schwethelm2026isodepth"></d-cite>:

$$
L(N_{\text{once}}, N_{\text{rec}}, T, D) = E + A\big(N_{\text{once}} + T^{\varphi} N_{\text{rec}}\big)^{-\alpha} + B D^{-\beta}.
$$

Each extra pass yields sub-linear returns governed by the recurrence exponent $$\varphi \in [0, 1]$$. On a standard PreNorm transformer trained with full backpropagation through time (BPTT), **$$\varphi \approx 0.46$$**: a 410M looped model running $$T = 4$$ passes matches the loss of a **580M unshared model** ($$4^{0.46} \approx 1.89\times$$ on the recurrent core), while spending the training FLOPs of a **1B unshared model** <d-cite key="schwethelm2026isodepth"></d-cite>. That iso-FLOP tension explains why vanilla dense looping only pays off when memory or parameter count—not training FLOPs—is the binding constraint. Fortunately for architecture design, $$\varphi$$ responds strongly to residual connectivity and gradient flow: replacing plain residual additions with multi-stream **HyperConnections** raises **$$\varphi$$ to 0.65**, whereas truncating BPTT to only the final few passes (as in early Huginn prototypes <d-cite key="geiping2025scaling"></d-cite>) drops **$$\varphi$$ to 0.38** by under-training early iterations <d-cite key="schwethelm2026isodepth"></d-cite>.

## Making Recurrence Stable

Feed the output of a standard 12-layer PreNorm block directly back into its own input for ten passes and two things break immediately. First, cumulative residual additions push hidden-state norms monotonically upward until activations leave the Coda's calibrated distribution. Second, repeated weight reuse alters both training gradients and expert utilization in ways that never occur in untied stacks.

### One Boundary-Stabilized Operator Behind Four 2026 Designs

Inkling 2 Mini's Block AttnRes, GLM-5.4's exit damping, frozen-base RMS-match bridges, and *Done Right Part II*'s orthogonal projection appear unrelated on paper. Separating **core-entry conditioning** from **core-exit mixing** reveals that all four instantiate one two-step recurrence operator over passes $$t = 1, \dots, T$$:

$$
u^{(t)} = \mathcal{P}_t\!\big(x_0, y^{(t-1)}\big), \qquad
y^{(t)} = \boldsymbol{\kappa}_t \odot \mathcal{A}\!\big(x_0, y^{(t-1)}\big) \;+\; \boldsymbol{\gamma}_t \odot \mathcal{B}_t\!\big(f_{\text{core}}(u^{(t)})\big).
$$

Here $$x_0$$ is the Prelude anchor, $$\mathcal{P}_t$$ prepares the tensor entering the shared core $$f_{\text{core}}$$, and the exit weights $$(\boldsymbol{\kappa}_t, \boldsymbol{\gamma}_t)$$ control how much of the core's output overwrites the fixed anchor $$\mathcal{A}$$. Setting $$u^{(t)} = y^{(t-1)}$$, $$\mathcal{A} = y^{(t-1)}$$, and $$(\boldsymbol{\kappa}_t, \boldsymbol{\gamma}_t) = (\mathbf{1}, \mathbf{1})$$ yields an unbounded PreNorm repeat—and unchecked drift. Every successful 2026 system enforces contraction at entry, at exit, or across every sublayer:

<table class="clean-table">
  <thead>
    <tr>
      <th style="width:20%;">System &amp; Regime</th>
      <th style="width:16%;">Stabilization Site</th>
      <th style="width:32%;">Core-Entry Conditioning \(u^{(t)} = \mathcal{P}_t\)</th>
      <th style="width:32%;">Exit / Sublayer Contract \((\mathcal{A}, \boldsymbol{\kappa}_t, \boldsymbol{\gamma}_t)\)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Inkling 2 Mini</strong><span class="table-sub">26.4B · Native Pretrain</span></td>
      <td>Every sublayer (Q, K, V, MoE)</td>
      <td>Resets Block AttnRes depth trunk to Prelude \((\mathbf{v}_0, \mathbf{v}_1)\) at start of each pass <d-cite key="kimi2026attnres"></d-cite></td>
      <td>Cross-loop message \(m_s\) injected via decoupled rank-64 dual-\(\tanh\) gates: \(\boldsymbol{\kappa} = 1 - \tanh(\mathbf{F}\mathbf{z}),\; \boldsymbol{\gamma} = \tanh(\mathbf{G}\mathbf{z})\) <d-cite key="tml2026inkling2mini"></d-cite></td>
    </tr>
    <tr>
      <td><strong>GLM-5.4</strong><span class="table-sub">~750B · Continued Train</span></td>
      <td>Core exit (L54)</td>
      <td>Untouched 28-layer PreNorm core interior: \(u^{(t)} = y^{(t-1)}\)</td>
      <td>Convex exit damping over prior state \(\mathcal{A} = y^{(t-1)}\): \(\boldsymbol{\kappa}_t = 1 - \beta_t,\; \boldsymbol{\gamma}_t = \beta_t\) learned per pass and token <d-cite key="zai2026glm54"></d-cite></td>
    </tr>
    <tr>
      <td><strong>Frozen Retrofit</strong><span class="table-sub">35B–552B · Bridge Only</span></td>
      <td>Core entry</td>
      <td>Zero-init RMS-matched bridge: \(u^{(t)} = a + \tanh(g_s)\big(\mathrm{RMS\text{-}match}(y^{(t-1)}, a) - a\big)\)</td>
      <td>Pass-through core exit \((\boldsymbol{\kappa}, \boldsymbol{\gamma}) = (\mathbf{0}, \mathbf{1})\), guaranteeing bit-exact \(T=1\) stock \(f_{\text{core}}(a)\) at \(g_s = 0\) <d-cite key="titus2026qwen38,titus2026qwen4reanalysis"></d-cite></td>
    </tr>
    <tr>
      <td><strong>Done Right II</strong><span class="table-sub">100M–1.6B · Fixed-Point</span></td>
      <td>Core entry</td>
      <td>Orthogonal projection strips collinear drift (\(\hat{a} = a/\|a\|_2\)): \(u^{(t)} = a + \big(y^{(t-1)} - \langle y^{(t-1)}, \hat{a}\rangle \hat{a}\big)\)</td>
      <td>Pass-through exit \((\boldsymbol{\kappa}, \boldsymbol{\gamma}) = (\mathbf{0}, \mathbf{1})\); geometric orthogonality bounds trajectories without learned scalar valves <d-cite key="huang2026doneright2"></d-cite></td>
    </tr>
  </tbody>
</table>

The engineering trade-off matches how freely you can modify the backbone. Native pretraining lets Inkling 2 Mini replace cumulative PreNorm residuals with **Block AttnRes** <d-cite key="kimi2026attnres"></d-cite>: every 6-layer block sums only its own outputs from zero, and every pass after Pass 1 re-anchors the depth trunk to the saved Prelude tensors $$(\mathbf{v}_0, \mathbf{v}_1)$$ while prior-pass summaries enter strictly through the cross-loop attention and dual-$$\tanh$$ rank-64 message gate<d-footnote>In the public modeling code released with Inkling 2 Mini, iterations after Pass 1 re-initialize the depth-wise block states to the saved Prelude outputs and inject prior-pass summaries exclusively through dedicated cross-loop message-attention and rank-64 dual-tanh gating modules, preventing unbounded residual accumulation.</d-footnote>. Bounded decoupled gates keep activations calibrated out to 10 test passes despite training on at most 5 <d-cite key="tml2026inkling2mini"></d-cite>.

Upgrading a converged 750B checkpoint like GLM-5.4 prohibits altering its interior residuals. Z.ai therefore leaves layers L27–54 untouched and places convex damping strictly at the core exit: $$y^{(t)} = (1 - \beta_t) y^{(t-1)} + \beta_t f_{\text{core}}(y^{(t-1)})$$. After continued training, the gates specialize by difficulty: $$\beta_1$$ stays conservative on easy tokens to harvest broad context and opens wider on hard tokens, while $$\beta_2$$ opens wide for final synthesis <d-cite key="zai2026glm54"></d-cite>. *Done Right Part II* takes a parameter-free geometric path, projecting out the component of $$y^{(t-1)}$$ aligned with the unit Prelude anchor $$\hat{a}$$ so repeated passes neither amplify nor cancel the input prompt, driving states close enough to fixed points to accelerate prefill (1.79×) and RL rollouts (2×) <d-cite key="huang2026doneright2"></d-cite>.

<div class="l-page">
  <div class="fig-heading">Figure 2 · Interactive block-level stability circuits across the four 2026 contracts</div>
  <iframe src="{{ 'assets/html/2027-04-30-anatomy-of-looped-transformers/viz-block-circuits.html' | relative_url }}"
          class="widget-frame" frameborder="0" scrolling="auto" height="425px" width="100%"></iframe>
</div>
<div class="caption">
  <strong>Step across passes to inspect each stability contract.</strong> Switch among the four 2026 designs, step from Pass 1 to Pass 3, and toggle mechanism probes: Goodfire's \(d_{2027}\) semaphore (Inkling), easy vs. hard token damping (GLM-5.4, illustrative \(\beta_t\)), and LoRA-induced gate collapse vs. zero-LoRA bridges (Qwen4-35B).
</div>

### Tied-Weight Gradients, MoE Routing Divergence, and Gate Collapse

Forward stability is only half the optimization problem. Reusing weights across depth introduces three distinct training phenomena absent from standard transformers.

**Tied-weight gradient alignment (`DeepLoop`).** In an untied stack, layer $$\ell$$ receives one gradient update $$\Delta W_\ell$$ and applies it once. In a looped core executed $$R$$ rounds (unrolled depth $$N$$), a shared weight matrix accumulates $$R$$ updates across visits, $$\Delta W = \sum_{t=1}^R \Delta W^{(t)}$$, and applies that summed perturbation $$R$$ times in the next linearized forward pass. Li et al. bounded this coupling through a **visit-alignment coefficient** $$\kappa_R$$ <d-cite key="li2026deeploop"></d-cite>. Orthogonal visits ($$\kappa_R \to 0$$) recover standard DeepNorm scaling (exponent $$1/4$$). When repeated visits align coherently across passes, residual perturbations compound quadratically faster, requiring Post-LN scaling to shift from $$1/4$$ to $$1/2$$:

$$
\alpha_{\text{DeepLoop}} = (2N)^{1/2}, \qquad \beta_{\text{DeepLoop}} = (8N)^{-1/2}.
$$

Across GPT-2 looped pretraining runs, DeepLoop is neutral at $$R = 1$$ and steadily improves validation loss and downstream accuracy as loop count grows <d-cite key="li2026deeploop"></d-cite>.

**Why every frontier 2026 looped model is an MoE—and the routing-collapse trap.** Inkling 2 Mini (128 experts), GLM-5.4 (750B MoE), DeepSeek-V4.1 (552B MoE), Qwen4-35B-A3B, and Qwen3.8-Next (180B MoE) all share one structural choice: none uses a dense feed-forward backbone. Lee et al. showed that **Looped-MoE scales past unshared baselines while dense looped models stagnate** <d-cite key="lee2026sparse"></d-cite>. Because hidden activations evolve across passes, a sparse router dispatches the same token to *different* expert subsets on Pass 1 and Pass 2, creating virtual parameter diversity across depth without raising active parameters per pass.

That routing diversity fails beyond two passes without explicit intervention. He et al. (**LOOM**) showed why naive Looped-MoEs peak at $$T = 2$$: accumulating variance destabilizes deeper passes while shared routers suffer **expert selection collapse**, sending tokens back to identical experts on Pass 3 and beyond <d-cite key="he2026loom"></d-cite>. For practical monitoring, standard load-balancing metrics track expert entropy across tokens *within* one pass and miss same-token cross-pass collapse. Assigning each pass a lightweight **per-loop router** alongside variance-bounded scaling and input re-injection extends stable Looped-MoE scaling out to **5–12 loops**, cutting 700M near-iso-FLOP perplexity from 18.36 to 16.54 and 1.7B 9-loop perplexity from **9.62 to 7.77** (zero-shot accuracy `42.4% → 47.7%`) <d-cite key="he2026loom"></d-cite>.

**Scale mismatch and LoRA gate collapse in frozen retrofits.** Retrofitting an already converged PreNorm model exposes two sharp boundary failures. First, mid-network residual streams sit near scalar RMS 18–26, while `RMSNorm` outputs RMS 1.0 and low-rank bridges initialize near 0.4—creating a **~55× PreNorm RMS mismatch** that drowns out raw residual carry until per-token scale matching restores parity <d-cite key="titus2026qwen38"></d-cite>:

$$
\mathrm{RMS\text{-}match}(y, a) = y \cdot \frac{\mathrm{RMS}(a)}{\mathrm{RMS}(y)}.
$$

Second, co-training hundreds of rank-16 in-layer LoRAs alongside a zero-initialized entry valve $$g_s = 0$$ triggers **gate collapse**. Under teacher-forced SFT on concise transcripts, output-adjacent LoRAs sit only a few layers from the loss and capture **~98% of Adam update energy** via a 1-pass shortcut, while gradients reaching $$g_s$$ must attenuate backward through the full frozen core—pinning $$|\tanh(g_s)|$$ at **0.6%–1.9%** <d-cite key="titus2026dsv41,titus2026qwen4reanalysis"></d-cite>. Deleting all **342 in-layer LoRAs** on Qwen4-35B (leaving strictly 5 inter-pass bridges totaling 12.8M parameters, or 24.4 MB) eliminates the single-pass shortcut by construction: the loop valve opens **13× wider (24.7%)**, held-out validation loss drops **5.5%**, and Pass 1 remains bit-exact with stock weights <d-cite key="titus2026qwen4reanalysis"></d-cite>.

## Caches, Rooflines, and the Compute Exchange Rate

Weight sharing shrinks stored model parameters, yet attention state obeys a harsher accounting rule. Because hidden states evolve across passes, keys and values at physical layer $$\ell$$ differ between Pass 1 and Pass 2. Visualizing multi-pass decoding as a **2D space-time grid**—token positions $$j \in \{1, \dots, S\}$$ horizontally and loop passes $$t \in \{1, \dots, T\}$$ vertically—makes the bottleneck immediate: naively caching every pass multiplies core KV memory by $$T$$, breaking long-context serving.

### Compressing the Space-Time KV Grid

Every production looped system in 2026 compresses a distinct region of that 2D grid so million-token contexts remain practical:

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
      <td>Allocates independent cache slots per pass (48 visits total), while restricting 5 of every 6 layers to a 1,024-token Sliding Window Attention (SWA) cache.</td>
      <td>Linear in global core visits (2 extra global layers per pass; 8 global + 40 SWA visits at \(T=3\)).</td>
    </tr>
    <tr>
      <td><strong>Two-Bank Sparse MLA</strong></td>
      <td>GLM-5.4 <d-cite key="zai2026glm54"></d-cite></td>
      <td>Pass 1 caches compressed MLA state plus Dynamic Sparse Attention (DSA) Top-2048 indices. Pass 2 drops every indexer and runs one softmax over Pass-1 sparse prefix + Pass-2 local 128-token SWA.</td>
      <td>Fixed \(W = 128\) tokens/layer (<strong>+0.0128%</strong> vs. naive 2× cache at \(S = 10^6\)).</td>
    </tr>
    <tr>
      <td><strong>Cheap-Core + CUDA Graphs</strong></td>
      <td>DS-V4.1 &amp; Qwen3.8-Next <d-cite key="titus2026dsv41,titus2026qwen38next"></d-cite></td>
      <td>Core wraps 128-token SWA (DS-V4.1, L1–21 encoder cached once) or 3:1 Gated DeltaNet + QSA (~42 KB/tok). Static per-pass buffers enable full CUDA Graph capture.</td>
      <td>Fixed 128-token window or compact hybrid state; restores 57.6 tok/s single-stream and 506.6 tok/s batched.</td>
    </tr>
    <tr>
      <td><strong>Terminal Share / MoR</strong></td>
      <td>Done Right II &amp; MoR <d-cite key="huang2026doneright2,bae2025mor"></d-cite></td>
      <td>Terminal sharing reuses one converged KV row across passes under a learned depth prior; Mixture-of-Recursions caches only tokens routed deeper.</td>
      <td><strong>~0× incremental KV</strong> (3× smaller cache at matched 1.6B accuracy).</td>
    </tr>
  </tbody>
</table>

GLM-5.4's **Two-Bank Sparse MLA** illustrates how tightly cache design and compute savings interact. At $$S = 1{,}000{,}000$$ tokens, naive two-pass caching stores $$2S$$ entries per looped layer; Two-Bank MLA stores $$S + 128$$—just **0.0128%** extra memory—while dropping all sparse indexers on Pass 2. Notice one subtle detail visible in Figure 3: the 128 most recent tokens exist in *both* banks simultaneously (their coarse Pass-1 representations in Bank 1 and refined Pass-2 representations in Bank 2), and a single fused softmax attends across both banks without re-indexing <d-cite key="zai2026glm54"></d-cite>.

### Hardware Rooflines and the Memory Capacity Wall

A common misconception is that weight sharing automatically speeds up per-token decoding. Basic roofline physics shows the exact opposite at small batch sizes. Autoregressive decoding at batch 1 to 8 is deeply **memory-bandwidth bound**: streaming weights from HBM or unified memory takes 10–50× longer than executing the matrix-vector FLOPs. Because a 12-layer or 28-layer shared core still occupies gigabytes of weights—far larger than on-chip SRAM or L2 cache—running that core $$T$$ times for one token streams the shared weights from main memory $$T$$ times. Under fixed-depth batch-1 decoding, per-token wall-clock latency scales linearly with the applied-depth multiplier $$M = (L_{\text{pre}} + T L_{\text{core}} + L_{\text{coda}}) / L_{\text{phys}}$$, just like an unshared model of depth $$M L_{\text{phys}}$$.

Real hardware wins come from three distinct roofline regimes:

1. **Breaking the local RAM capacity wall.** Total resident memory stays pinned to stored weights even when latency scales with $$M$$. Inkling 2 Mini fits 48 layers of serial reasoning inside 20 GB of unified memory where an unshared 48-layer MoE would spill to disk. On a 128 GB NVIDIA DGX Spark, it reaches **0.430 Intelligence per Watt** versus 0.159 for Gemma-4-26B-A4B and 0.036 for Qwen3.5-27B <d-cite key="tml2026inkling2mini"></d-cite>.
2. **Lifting arithmetic intensity via MTP drafting and static CUDA Graphs.** Multi-Token Prediction (MTP) drafters verify $$K$$ draft tokens per core weight fetch, pushing operational intensity $$K\times$$ rightward on the roofline. Inkling 2 Mini's 3-layer DSpark drafter taps four intermediate visits across its unrolled stack <d-cite key="hf2026inkling2mini"></d-cite>, while calibrated MTP heads on Looped Qwen3.8-27B accept 3.57 tokens per step <d-cite key="titus2026qwen38"></d-cite>. Meanwhile, binding static per-pass cache modules lets `vLLM` capture the full loop in a single CUDA Graph, lifting DeepSeek-V4.1 from 5.7 tok/s in eager Python to **57.6 tok/s** single-stream and **506.6 tok/s** batched <d-cite key="titus2026dsv41"></d-cite>.
3. **Cutting long-context KV bandwidth.** At 100k–1M context across concurrent cloud users, streaming KV caches overtakes weight reads as the primary bottleneck. Under Two-Bank Sparse MLA or terminal KV sharing, extra passes add near-zero KV bandwidth—and shorter CoT traces cut total KV traffic directly.

<div class="l-page">
  <div class="fig-heading">Figure 3 · Interactive 2D Space-Time Attention Grid and Quantitative Log-Log Hardware Roofline</div>
  <iframe src="{{ 'assets/html/2027-04-30-anatomy-of-looped-transformers/viz-spacetime-kv.html' | relative_url }}"
          class="widget-frame" frameborder="0" scrolling="auto" height="518px" width="100%"></iframe>
</div>
<div class="caption">
  <strong>Space-time KV routing meets honest roofline physics.</strong> Left: click or hover any cell \((k, t)\) to inspect attention arcs across four KV policies; under GLM-5.4 Two-Bank Sparse, the highlighted local overlap column is attended in both Bank 1 (Pass-1 amber) and Bank 2 (fresh blue). Right: log-log roofline on H100 SXM5 and Apple M4 Max; fixed-depth looping at \(B=1, K=1\) re-reads core weights \(T\) times (\(\approx M\times\) latency), while MTP drafting (\(K > 1\)) moves intensity right and Adaptive + CDB lowers mean depth \(\bar{T}\).
</div>

### The Compute Exchange Rate and Adaptive-Halting Trap

Because fixed-depth looping multiplies applied layers per output token by $$M$$, it uses fewer total layer executions per answer only when deeper passes trim generated CoT length by at least the **first-order break-even exchange rate**:

$$
r_{\text{breakeven}} = 1 - \frac{1}{M}.
$$

Second-order effects bend real latency gently around this curve: fixed prefill dilutes $$M$$ on short answers, dropping Pass-2 indexers in GLM-5.4 lowers effective $$M$$, and halving CoT removes quadratic decode attention over long traces. Even as a first-order rule, $$r_{\text{breakeven}}$$ explains why identical checkpoints run **faster** on some tasks and **slower** on others. On Qwen4-35B at $$T = 3$$ ($$M = 1.80\times$$, $$r_{\text{breakeven}} = 44.4\%$$), bounded state-verification tasks fail from shallow single-pass slips; looping resolves them internally, cutting thinking tokens **−48.9%** on Agentic State Planner and **−45.8%** on HumanEvalFix to finish **~9% faster** with half the sequence KV <d-cite key="titus2026qwen4reanalysis"></d-cite>. On unbounded proof search (hard AIME and LiveCodeBench), three vertical passes cannot replace branching search; the hardest ~26% of items saturate the 28k token cap on both arms, making 3-pass inference **~1.8× slower**.

What about letting easy tokens exit at $$T = 1$$ while hard tokens loop to $$T = 3$$ <d-cite key="dehghani2019universal,bae2025mor"></d-cite>? Two late-2026 studies explain why neither Inkling 2 Mini nor GLM-5.4 shipped per-token halting—and how future serving stacks can make it work. First, Wu, Heo, and Tan evaluated halting heads up to 1.3B parameters and exposed a dual calibration and batching trap <d-cite key="wu2026halting"></d-cite>. Mixture-weighted training objectives routinely predict low average loop counts while failing to calibrate actual threshold exits, and in synchronous batched decoding a batch of $$B$$ requests stalls until its **slowest straggler** finishes ($$\max_{i \in \{1..B\}} T_i$$)—allowing unhalted fixed-depth baselines to match halting models at equal wall-clock time. Second, Schwethelm, Rueckert, and Kaissis broke the straggler wall with **Continuous Depth Batching (CDB)** <d-cite key="schwethelm2026cdb"></d-cite>, dynamically re-forming batches *between* loop iterations so finished Pass-1 tokens exit straight to the Coda while deeper tokens share core weights with newly arriving tokens, recovering **up to 99%** of theoretical depth-adaptive speedups on Ouro 1.4B and Huginn 3.5B. Yet CDB highlights an open architectural tension: heavy unshared Preludes, Codas, and PLE tables outside the core fragment scheduling compared to predominantly looped stacks.

## Inside the Latent Stream

Shifting reasoning steps off the visible token stream raises two core questions: what internal algorithms do repeated layers execute, and does compressing chains of thought hide unmonitorable reasoning from oversight?

### Cyclic Orbits, Workspaces, and the Cross-Loop Semaphore

Interpretability probes immediately refute the cartoon picture of looping blurring representations toward a single static average. Blayney et al. found that physical layers inside a shared core settle into distinct per-layer equilibria, tracing a reproducible **cyclic orbit** in which attention heads execute sequential stages resembling an unshared deep stack <d-cite key="blayney2026mechanistic"></d-cite>. Cross-loop persistence also depends strongly on training supervision: using a virtual-unrolling Jacobian probe, Wang and Reid showed that deeply supervised Ouro-2.6B rebuilds its global workspace from scratch each pass, whereas Huginn maintains persistent workspace state across 16 loops with causal reads and writes concentrated inside a ~2-pass sliding window <d-cite key="wang2026jacobian"></d-cite>.

Goodfire's mechanistic study of Inkling 2 Mini mapped how a production looped MoE actually coordinates these cross-pass handoffs <d-cite key="lee2026inkling"></d-cite>. Scanning cosine similarity across all **368 million pairs** of 3.5M writer neurons and 104 depth/cross-loop reader queries uncovered three concrete circuits:

- **Backward physical routing across passes.** On Pass $$t \ge 2$$, Block 3 (L13–18) attends overwhelmingly to Block 3 from Pass $$t - 1$$, converting physical depth into a persistent lateral workspace. Writer neurons clustered at block exits (L6, L12, L18) align tightly with downstream reader queries to tag each block summary before handoff.
- **An explicit outlier semaphore ($$d_{2027}$$).** Uniform energy across 2,304 dimensions would assign $$0.043\%$$ of squared norm per coordinate. Instead, coordinate $$d_{2027}$$ averages **+32.4 RMS-normalized** across 13,233 FineWeb tokens—carrying **46% of total squared norm by itself**. Layer 18 writes a large positive spike into $$d_{2027}$$ at the end of Passes 1 and 2 (driving 17%–19% of Layer 13's cross-loop attention preference for Block 3), then fires a sharp **negative erasure pulse on Pass 3** once no further iterations remain.
- **Coda-lens decodability.** Across 1,250 FineWeb documents, raw logit-lens fails mid-block, whereas applying Block 4 directly to intermediate pass outputs (**Coda-lens**) and learned Tuned-lens decode every pass cleanly <d-cite key="lee2026inkling"></d-cite>. Because every pass terminates in the same Coda-ready frame, loop boundaries act as natural inspection and early-exit points <d-cite key="lee2026sparse"></d-cite>.

### Contractive Denoising, LoopCD, and Quantization Rescue

A single dynamical perspective—**contractive latent denoising before discrete token commitment**—ties together three late-2026 findings without contradicting cyclic orbits or signaling outliers. Iterative contraction damps perturbation jitter, weight-quantization error, and premature token hesitation while leaving structured reasoning subspaces intact.

1. **Shorter, cleaner chains of thought without steganography.** On Thinking Machines Lab's variable-loop model (trained across 1–5 passes), the no-CoT 50% time horizon on Think Fast <d-cite key="gould2026thinkfast"></d-cite> more than doubles from **16s to 37s** at 3 passes, and serial N-Hop Lookup keeps scaling to **10 passes**. On matched correct GPQA-Diamond solutions (plotted in Figure 4, Tab A), thinking length drops **−53.3%** at 3 passes and **−55.1%** at 5 passes, while English dictionary fraction stays flat (**94.6% → 94.4%**) and sentence length barely moves (`8.9 → 8.7` words). What vanishes is verbal hesitation: backtracking markers ("wait", "actually", "hmm") fall **9.7 → 3.6**. CoT controllability <d-cite key="yuehhan2026cotcontrol"></d-cite> remains below **0.1%**, and LinuxArena stealth rates under a weak monitor stay flat at **0.0%–0.6%** across 1–5 passes <d-cite key="tml2026inkling2mini"></d-cite>.
2. **Zero-FLOP contrastive sharpening (`LoopCD`).** Because early passes retain higher residual uncertainty than converged later passes, extrapolating along the trajectory at exit—

$$
y_{\text{exit}} = y^{(T)} + \omega\!\left(y^{(T)} - y^{(\text{ref})}\right)
$$

—cancels early-pass noise for zero extra FLOPs or KV memory. Liu et al. showed this raises Ouro-2.6B on AIME 2024 from **61.88% to 73.33%** and Huginn on HumanEval from **22.56% to 31.71%**, or halves loop count at matched accuracy (saving 22%–48% FLOPs) <d-cite key="liu2026loopcd"></d-cite>. Moderating $$\omega$$ matters: modest values sharpen the converged state, while pushing $$\omega$$ too high overshoots the calibrated logit manifold.

3. **Ultra-low-bit quantization rescue.** Compressing 552B DeepSeek-V4.1 experts 9.1× to 1.75 bits on a local MacBook Pro injects per-layer quantization error $$\epsilon_\ell$$ that compounds across long single-pass chains, cutting a 33-problem LiveCodeBench slice from **75.8% to 57.6%** (solving only 1/4 long 20k+ proofs). Attaching a cloud BF16 loop adapter plus `LoopCD-Hidden` ($$\omega = 0.3$$)—never exposed to quantized weights during training—cancels that drift and restores the full **+18.2 points (75.8%, 4/4 long proofs)** <d-cite key="titus2026dsv41"></d-cite>. The same zero-shot recipe on 1.76-bit ternary Bonsai 2.5 (27B, 12.5 GB RAM) cuts KL divergence against 8-bit by **−26%** and repairs collapsed MTP acceptance from **0% back to 78%** <d-cite key="titus2026qwen38"></d-cite>.

<div class="l-page">
  <div class="fig-heading">Figure 4 · Mechanistic circuits, LoopCD extrapolation, and DeepSeek-V4.1 quantization rescue</div>
  <iframe src="{{ 'assets/html/2027-04-30-anatomy-of-looped-transformers/viz-dynamics-and-lens.html' | relative_url }}"
          class="widget-frame" frameborder="0" scrolling="auto" height="465px" width="100%"></iframe>
</div>
<div class="caption">
  <strong>Mechanistic circuits and contractive denoising across frontier systems.</strong> Tab A contrasts Goodfire's qualitative \(d_{2027}\) write/erase cycle (toggle to LinuxArena stealth rates) with verified Inkling GPQA legibility. Tab B pairs measured LoopCD frontier gains with an interactive geometric extrapolation schematic. Tab C plots DeepSeek-V4.1's 6-arm 64k ablation and ultra-low-bit local quantization rescues.
</div>

## SFT Ceilings, On-Policy RLVR, and Evaluation Controls

Across native pretraining, continued training, and frozen retrofits, benchmark gains follow a clean two-factor pattern: **depth lifts multi-hop reasoning and long-context synthesis**, while **training objective sets whether looping compresses existing capability or raises the accuracy ceiling**.

### Why Supervised Retrofits Compress While RLVR Lifts the Ceiling

In native pretraining and continued upgrades, the task slope is unmistakable. Inkling 2 Mini leads sub-100B open models on agentic coding and long-context traversal (DeepSWE v1.1 48.2%, SWE-bench Pro v2 Hard 77.9%, GraphWalks BFS 256K 69.7% vs. Qwen3.8-27B's 50.4%, MRCR v2 46.4% vs. 38.0%), while closed-book factual benchmarks (AA-Omniscience, SimpleQA Verified) stay nearly invariant across loop counts <d-cite key="tml2026inkling2mini"></d-cite>. GLM-5.4's 30B iso-parameter ablation (+10% compute, Figure 5 Tab B) mirrors that slope—largest on AIME25 (+11.3) and GPQA-Diamond (+8.7, −11.7% tokens), smallest on IFBench (+3.3)—while Z.ai candidly notes **Marathon Thinking** at 750B scale, where prolonged self-verification raises hard-task scores at the price of long latency tails <d-cite key="zai2026glm54"></d-cite>.

On frozen retrofits, however, a sharper boundary separates **teacher-forced SFT** from **on-policy reinforcement learning through the loop**. Under SFT on 1-pass stock transcripts, cross-entropy penalizes any latent computation that departs from the teacher's token path. A zero-LoRA bridge learns to reach the *same* 1-pass answers with less verbal thrashing without ever receiving reward for solving problems the 1-pass model failed. Multi-seed evaluation of Qwen4-35B (`v2.2`, 24.4 MB pure bridges across 681 unique problems) confirmed that exact ceiling: 8-suite accuracy statistically tied stock Qwen4 (**82.6% vs. 82.0%**, $$p = 0.80$$) while clearly beating stock `low`-effort mode (**79.8%**, $$p = 0.009$$) and halving planning and bug-repair tokens <d-cite key="titus2026qwen4reanalysis"></d-cite>.

Optimizing the loop with **on-policy Reinforcement Learning with Verifiable Rewards (RLVR)** breaks that SFT ceiling. Unrolling 200 Group Sequence Policy Optimization (GSPO) steps directly through the loop on 180B Qwen3.8-Flash-Next ($$16 + 16 \times 2 + 16 = 64\text{L}$$) reinforces genuinely new multi-pass deductions that Pass 1 misses, delivering double-digit paired gains across AIME 2025, GPQA-Diamond, and LiveCodeBench v6 (all $$p \le 0.031$$, Figure 5 Tab B) that replicate on a 3-bit DGX Spark (+13.3 pp, $$p = 0.0025$$) <d-cite key="titus2026qwen38next"></d-cite>. Similarly, on 552B DeepSeek-V4.1 evaluated uncapped at 64k on one `vLLM` stack ($$n = 53$$ LiveCodeBench v6, Figure 4 Tab C), holding `v4.1` adapter weights fixed produces strict monotonic scaling from **84.9% ($$T=1$$) → 86.8% ($$T=2$$) → 90.6% ($$T=3$$ + LoopCD, −37.4% median tokens)**, beating Anchor-Only $$T=2$$ (83.0%) by **+7.6 points** from multi-stream HyperConnection (mHC) state carry alone <d-cite key="titus2026dsv41"></d-cite>.

<div class="l-page">
  <div class="fig-heading">Figure 5 · Iso-depth power law, compute-exchange plane, audited dumbbells, and 15-work taxonomy</div>
  <iframe src="{{ 'assets/html/2027-04-30-anatomy-of-looped-transformers/viz-empirical-frontiers.html' | relative_url }}"
          class="widget-frame" frameborder="0" scrolling="auto" height="525px" width="100%"></iframe>
</div>
<div class="caption">
  <strong>Quantitative scaling laws and 2019–2026 landscape.</strong> Tab A pairs Schwethelm et al.'s exact iso-depth power law \(N_{\text{eff}} = N_{\text{once}} + T^\varphi N_{\text{rec}}\) (drag \(\varphi\)) with the matched-pass compute-exchange plane \(r = 1 - 1/M\). Tab B shows Cleveland dumbbells for GLM-5.4 30B, LOOM 1.7B, Qwen3.8-Next RLVR, and Qwen4 SFT controls. Tab C provides a searchable 15-work coordinate matrix.
</div>

### Four Controls Every Looped Evaluation Needs

<div class="callout-editorial">
  <strong>Lessons from the December 2026 Re-Analysis:</strong> Initial single-run Qwen4 benchmarks reported a +18.3 pp LiveCodeBench jump (48.3% → 66.7%) that vanished across three independent community replications spanning 60+ paired runs, 454 LiveCodeBench items (71.7% vs. 70.9%), and a 1,066-item check, prompting Jason Titus's transparent December 7 re-analysis <d-cite key="titus2026qwen4reanalysis"></d-cite><d-footnote>Credit for the independent replication work and RLVR training that sharpened these conclusions goes to the community contributors documented in Titus's December 2026 logs, including Alexey (GSPO RLVR on Qwen3.8-Flash-Next) and the evaluators who ran the 60-run, 454-problem LiveCodeBench, 1,066-problem check, and 3-bit DGX Spark replications.</d-footnote>. Every credible looped-model evaluation should enforce four controls:
  <ol style="margin:0.5rem 0 0 1.2rem;padding:0;">
    <li><strong>Fair budget wrap-up:</strong> Never grade a verbose baseline after hard truncation while a shorter looped trace finishes inside the cap—appending Qwen's wrap-up cue alone lifted Stock Qwen4 +7.2 pp (57.8% → 65.0%).</li>
    <li><strong>Multi-seed pairing:</strong> Run at least 3 paired seeds on 30–60 item math and coding slices and report paired \(p\)-values alongside point deltas.</li>
    <li><strong>Symmetric serving and stop grading:</strong> Serve both arms on identical engine, quantization, and <code>finish_reason == "stop"</code> rules.</li>
    <li><strong>Causal controls plus gate telemetry:</strong> Report recurrent gate magnitude alongside matched-weight \(T=1\) (loop-off) and scale-safe Anchor-Only controls to isolate cross-pass carry from adapter drift.</li>
  </ol>
</div>

## Design Rules, Open Problems, and Scope

Synthesizing scaling laws, stability contracts, roofline physics, and audited benchmarks reduces deployment choices to five concrete regimes—while leaving four clear open problems and explicit scope boundaries.

### When to Loop in Practice

<table class="clean-table">
  <thead>
    <tr>
      <th style="width:27%;">Workload / Hardware Regime</th>
      <th style="width:29%;">Recommended Strategy</th>
      <th style="width:44%;">Governing Mechanism</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Local coding &amp; agents (&le;32 GB RAM)</strong></td>
      <td>Native looped MoE (Inkling 2 Mini) or ultra-low-bit base + Loop + LoopCD (\(\omega \approx 0.2\text{–}0.3\))</td>
      <td>Fits 48–64 layers of serial depth inside local RAM; contractive denoising rescues 1.75-bit drift (+18.2 pts on DS-V4.1 Mac, −26% KL on 1.76-bit Bonsai).</td>
    </tr>
    <tr>
      <td><strong>Bounded planning &amp; bug repair</strong></td>
      <td>Turn loop ON (\(T = 2\text{–}3\)); route non-thinking direct prompts to \(T = 1\)</td>
      <td>−46% to −49% thinking tokens clears \(r_{\text{breakeven}}\), finishing ~9% faster with half the sequence KV.</td>
    </tr>
    <tr>
      <td><strong>Upgrading a converged frontier base</strong></td>
      <td>Continued training with exit damp gates + Two-Bank Sparse MLA (or RLVR for frozen retrofits)</td>
      <td>~10% extra compute adds +8–11 pts on hard reasoning with +0.0128% KV at 1M context; RLVR lifts frozen ceilings where SFT plateaus.</td>
    </tr>
    <tr>
      <td><strong>Closed-book factual QA / short chat</strong></td>
      <td>Keep loop OFF (\(T = 1\))</td>
      <td>Static recall tracks physical parameters (~2 bits/param) and stays invariant across 1–10 loop passes.</td>
    </tr>
    <tr>
      <td><strong>High-batch cloud serving on unbounded search</strong></td>
      <td>Avoid fixed \(T \ge 3\); pair loops with MTP drafting and Continuous Depth Batching</td>
      <td>Past the roofline ridge, fixed-depth loops scale compute linearly with \(M\) whenever thinking length stays pinned at the budget cap.</td>
    </tr>
  </tbody>
</table>

### Four Open Problems

1. **Per-loop MoE routers in continual frontier upgrades.** LOOM proves that per-loop routers prevent expert-selection collapse out to 5–12 loops during pretraining, yet 750B continual upgrades currently stop at $$T = 2$$ with shared routers. Finding lightweight router-specialization schedules that preserve pretrained load balance at $$T \ge 4$$ remains open.
2. **Co-designing sandwich ratios with Continuous Depth Batching.** CDB recovers up to 99% of adaptive-depth speedups on predominantly looped cores, yet 2026 frontier models place 35%–65% of physical layers in unshared Preludes, Codas, and PLE tables. Co-designing compact boundary stacks with calibrated exit predictors could bring dynamic depth to production serving.
3. **Training natively for LoopCD fixed-point trajectories.** `LoopCD` yields large zero-FLOP gains when trajectories contract cleanly toward a fixed point, yet overshoots if $$\omega$$ exceeds the calibrated manifold. Pairing fixed-point training objectives (such as *Done Right II*'s depth prior) with contrastive decoding may widen the safe extrapolation basin and strengthen zero-shot quantization rescue.
4. **Oversight of deep latent recurrence beyond five passes.** Goodfire's analysis of Inkling 2 Mini provides encouraging evidence that 3–5 passes trim hesitation while leaving chains 94.5% dictionary-legible and non-steganographic. Whether that legibility persists once RLVR models scale latent recurrence to 16 or 32 passes—where multi-step plans can reside inside cross-loop semaphores—remains an open safety and interpretability question.

### Scope and Limitations

Four explicit boundaries govern the evidence synthesized in this post:

1. **Closed weights on frontier continued training.** GLM-5.4's Two-Bank Sparse MLA, exit-damping specialization, and 30B iso-parameter ablations rely on Z.ai's technical disclosure <d-cite key="zai2026glm54"></d-cite> without public weights for independent mechanistic probing—unlike Inkling 2 Mini and the open frozen-base retrofits.
2. **Small evaluation slices on community frontier retrofits.** Several 180B–552B frozen-retrofit results (DeepSeek-V4.1's $$n = 53$$ 64k ablation and $$n = 33$$ 1.75-bit Mac slice; Qwen3.8-Next's $$n = 30\text{–}50$$ RLVR slices) have tight paired controls and $$p \le 0.031$$, yet remain smaller than full thousand-problem benchmarks and await large-scale replication.
3. **Text-centric scope.** Nearly all 2026 looped evidence covers text, math, and code reasoning; how recurrent depth interacts with multimodal vision encoders, audio streams, or spatial-token KV caches remains largely untested at frontier scale.
4. **Unvalidated end-to-end systems composition.** Two-Bank Sparse MLA (GLM-5.4), Continuous Depth Batching (Schwethelm et al.), calibrated halting heads (Wu et al.), and multi-visit MTP drafters (Inkling 2 Mini) were each validated in separate codebases. Combining all four inside one production serving engine without scheduler or memory-fragmentation overhead remains an open engineering test.
