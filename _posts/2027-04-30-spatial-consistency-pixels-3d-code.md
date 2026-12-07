---
layout: distill
title: Does Spatial Consistency Live in Pixels, 3D, or Code?
description: Comparative analysis of spatial consistency across video world models, geometric RL, 3D spatial memory, Code World Models, DLSS-class G-buffer neural rendering, and deterministic graphics pipelines.
date: 2027-04-30
future: true
htmlwidgets: true
authors:
  - name: Anonymous
bibliography: 2027-04-30-spatial-consistency-pixels-3d-code.bib
_styles: |
  .media-grid-2 {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(260px, 100%), 1fr));
    gap: 12px;
    width: 100%;
    max-width: 100%;
    box-sizing: border-box;
    margin: 0.9rem 0 0.45rem;
  }
  .media-card {
    min-width: 0;
    width: 100%;
    display: flex;
    flex-direction: column;
    box-sizing: border-box;
    background: #ffffff;
    border: 1px solid #e2e8f0;
    border-radius: 8px;
    overflow: hidden;
  }
  html[data-theme="dark"] .media-card {
    background: #161b22;
    border-color: #30363d;
  }
  .media-label {
    font-size: 0.82rem;
    font-weight: 600;
    letter-spacing: 0.01em;
    padding: 0.44rem 0.7rem;
    background: #f8fafc;
    border-bottom: 1px solid #e2e8f0;
    color: #1e293b;
    min-width: 0;
  }
  .media-grid-2 .media-label {
    flex: 1 0 auto;
    display: flex;
    align-items: center;
  }
  html[data-theme="dark"] .media-label {
    background: #1c2430;
    border-bottom-color: #30363d;
    color: #e2e8f0;
  }
  .media-card video,
  .media-card img,
  .media-single video,
  .media-single img {
    width: 100%;
    max-width: 100%;
    height: auto;
    display: block;
  }
  .media-grid-square .media-card video,
  .media-grid-square .media-card img {
    aspect-ratio: 1 / 1;
    object-fit: cover;
  }
  .media-grid-16x9-cover .media-card video,
  .media-grid-16x9-cover .media-card img {
    aspect-ratio: 16 / 9;
    object-fit: cover;
  }
  .media-grid-16x9-contain .media-card video,
  .media-grid-16x9-contain .media-card img {
    aspect-ratio: 16 / 9;
    object-fit: contain;
    background: #0f172a;
  }
  .media-single {
    width: 100%;
    max-width: 100%;
    box-sizing: border-box;
    background: #ffffff;
    border: 1px solid #e2e8f0;
    border-radius: 8px;
    overflow: hidden;
    margin: 0.9rem 0 0.45rem;
  }
  html[data-theme="dark"] .media-single {
    background: #161b22;
    border-color: #30363d;
  }
  .chart-frame {
    width: 100%;
    max-width: 100%;
    box-sizing: border-box;
    background: #ffffff;
    border: 1px solid #e2e8f0;
    border-radius: 8px;
    padding: 0.5rem;
    margin: 0.9rem 0 0.45rem;
  }
  html[data-theme="dark"] .chart-frame {
    background: #ffffff;
    border-color: #30363d;
  }
  .chart-frame img {
    width: 100%;
    max-width: 100%;
    height: auto;
    display: block;
  }
  .widget-frame {
    width: 100%;
    max-width: 100%;
    box-sizing: border-box;
    background: #ffffff;
    border: 1px solid #cbd5e1;
    border-radius: 8px;
    overflow: hidden;
    margin: 0.95rem 0 0.45rem;
  }
  html[data-theme="dark"] .widget-frame {
    background: #ffffff;
    border-color: #30363d;
  }
  .widget-frame iframe {
    width: 100%;
    border: 0;
    display: block;
    background: #ffffff;
  }
  .widget-blur-iframe {
    height: 600px;
  }
  .widget-explorer-iframe {
    height: 630px;
  }
  @media (max-width: 720px) {
    .widget-blur-iframe {
      height: 1040px;
    }
    .widget-explorer-iframe {
      height: 1230px;
    }
  }
  .fig-cap {
    text-align: center;
    font-size: 0.88rem;
    line-height: 1.45;
    opacity: 0.86;
    margin: 0.35rem 0 1.25rem;
  }
  .l-gutter {
    font-size: 0.85rem;
    line-height: 1.45;
    opacity: 0.92;
    border-left: 2px solid #cbd5e1;
    padding-left: 0.65rem;
    margin: 0.4rem 0 0.9rem;
  }
  html[data-theme="dark"] d-article .l-gutter,
  html[data-theme="dark"] .l-gutter {
    color: rgba(232, 232, 232, 0.82) !important;
    border-left-color: #3a4250;
  }
  @media (min-width: 1000px) {
    d-article aside.l-gutter {
      height: 0;
      overflow: visible;
      border-left: none;
      padding-left: 0;
      margin: 0;
    }
    d-article aside.l-gutter .gutter-inner {
      border-left: 2px solid #cbd5e1;
      padding-left: 0.65rem;
      padding-top: 0.1rem;
    }
    html[data-theme="dark"] d-article aside.l-gutter .gutter-inner {
      border-left-color: #3a4250;
    }
  }
  .eq-box {
    width: 100%;
    max-width: 100%;
    box-sizing: border-box;
    background: #f8fafc;
    border: 1px solid #e2e8f0;
    border-radius: 8px;
    padding: 0.85rem 1rem;
    margin: 0.8rem 0 1rem;
    overflow-x: auto;
  }
  html[data-theme="dark"] .eq-box {
    background: #1c2430;
    border-color: #30363d;
    color: var(--global-text-color);
  }
  d-article mjx-container[display="true"] {
    overflow-x: auto;
    overflow-y: hidden;
    max-width: 100%;
    padding: 0.2rem 0;
  }
  @media (max-width: 600px) {
    .eq-box {
      padding: 0.65rem 0.6rem;
    }
    d-article mjx-container[display="true"] {
      font-size: 90% !important;
    }
  }
  d-article div.highlighter-rouge {
    max-width: 100%;
    overflow-x: auto;
  }
  d-article div.highlighter-rouge pre.highlight {
    overflow-x: auto;
    padding: 0.9rem 1rem;
    border-radius: 6px;
    font-size: 0.84rem;
    line-height: 1.5;
  }
  html[data-theme="dark"] d-article div.highlighter-rouge,
  html[data-theme="dark"] d-article figure.highlight,
  html[data-theme="dark"] d-article .highlight,
  html[data-theme="dark"] d-article .highlight pre {
    background: #161b22 !important;
    color: #e6edf3 !important;
  }
  html[data-theme="dark"] d-article div.highlighter-rouge pre.highlight {
    border: 1px solid #30363d;
  }
  html[data-theme="dark"] .highlight .k,
  html[data-theme="dark"] .highlight .kd,
  html[data-theme="dark"] .highlight .kn,
  html[data-theme="dark"] .highlight .kp,
  html[data-theme="dark"] .highlight .kr,
  html[data-theme="dark"] .highlight .kt,
  html[data-theme="dark"] .highlight .ow {
    color: #ff7b72 !important;
  }
  html[data-theme="dark"] .highlight .nf,
  html[data-theme="dark"] .highlight .fm {
    color: #d2a8ff !important;
  }
  html[data-theme="dark"] .highlight .nb,
  html[data-theme="dark"] .highlight .bp {
    color: #79c0ff !important;
  }
  html[data-theme="dark"] .highlight .s,
  html[data-theme="dark"] .highlight .s1,
  html[data-theme="dark"] .highlight .s2,
  html[data-theme="dark"] .highlight .sa,
  html[data-theme="dark"] .highlight .sb,
  html[data-theme="dark"] .highlight .sc,
  html[data-theme="dark"] .highlight .sd,
  html[data-theme="dark"] .highlight .se,
  html[data-theme="dark"] .highlight .sh,
  html[data-theme="dark"] .highlight .si,
  html[data-theme="dark"] .highlight .sx {
    color: #a5d6ff !important;
  }
  html[data-theme="dark"] .highlight .m,
  html[data-theme="dark"] .highlight .mi,
  html[data-theme="dark"] .highlight .mf,
  html[data-theme="dark"] .highlight .mh,
  html[data-theme="dark"] .highlight .mo,
  html[data-theme="dark"] .highlight .il {
    color: #79c0ff !important;
  }
  html[data-theme="dark"] .highlight .o,
  html[data-theme="dark"] .highlight .p,
  html[data-theme="dark"] .highlight .n,
  html[data-theme="dark"] .highlight .nn,
  html[data-theme="dark"] .highlight .nv {
    color: #e6edf3 !important;
  }
  html[data-theme="dark"] .highlight .nc {
    color: #ffa657 !important;
  }
  html[data-theme="dark"] .highlight .c,
  html[data-theme="dark"] .highlight .c1,
  html[data-theme="dark"] .highlight .cm,
  html[data-theme="dark"] .highlight .cs {
    color: #8b949e !important;
  }
toc:
  - name: Defining Spatial Consistency
  - name: 1. Video Models, Memory, and Geometric RL
  - name: 2. Explicit and Latent 3D Conditioning
  - name: 3. Code World Models
  - name: 4. G-Buffer Neural Rendering (DLSS)
  - name: 5. Programmatic Graphics Pipelines
  - name: 6. Benchmarks and Failure Modes
  - name: 7. Hybrid Architectures and Open Problems
---

Watch the two indoor loops in Figure 1 side by side. Both clips come from the exact same video world model backbone, initialized from the same bedroom image and driven along the same camera path <d-cite key="xiao2025worldmem"></d-cite>. On the left, panning out of the room and swinging back turns the bedroom into a bathroom vanity and mirror, even though every individual frame looks crisp and temporally smooth. On the right, retrieving earlier frames indexed by camera pose brings the original room back as soon as the camera closes the loop.

<div class="l-body media-grid-2 media-grid-square">
  <div class="media-card">
    <div class="media-label">Without spatial memory (scene mutates on revisit)</div>
    <video autoplay loop muted playsinline controls preload="metadata">
      <source src="{{ 'assets/img/2027-04-30-spatial-consistency-pixels-3d-code/worldmem-wo-mem.mp4' | relative_url }}" type="video/mp4">
    </video>
  </div>
  <div class="media-card">
    <div class="media-label">WorldMem pose-indexed memory (room restored on revisit)</div>
    <video autoplay loop muted playsinline controls preload="metadata">
      <source src="{{ 'assets/img/2027-04-30-spatial-consistency-pixels-3d-code/worldmem-w-mem.mp4' | relative_url }}" type="video/mp4">
    </video>
  </div>
</div>
<p class="fig-cap l-body">Figure 1. Closed-loop indoor revisit without and with pose-indexed memory. Without persistent state outside the local context window, per-frame sampling alters room geometry once an area leaves the frustum. Source: WorldMem <d-cite key="xiao2025worldmem"></d-cite>.</p>

When we debug interactive world models in practice, we keep running into the same underlying question: which representation actually owns persistent scene state at render time? Right now, the field is exploring five very different answers to that question. At one end sit pixel-space video generators equipped with geometric reinforcement learning and pose-indexed frame memory. Next come explicit 3D/4D Gaussian caches, point clouds, and ray-aware transformer latents. Further along sit Code World Models (CWMs) <d-cite key="chen2026cwm,li2026cwmsurvey"></d-cite>, where executable code drives a coarse proxy rendered by video diffusion, followed by DLSS-class G-buffer neural renderers <d-cite key="liu2020dlss,nvidia2025dlss4"></d-cite>, and finally deterministic graphics pipelines that leave no stochastic sampling in the loop at all.<d-footnote>Throughout this post, “CWM” refers to the visual Code World Model paradigm formalized by Chen et al. and Li et al. (executable code maintaining world state, compiled to a coarse proxy video rendered by a video model), not Meta FAIR’s software-engineering CWM trained on Python and Docker execution traces <d-cite key="fair2025metacwm"></d-cite>.</d-footnote>

In this post, we trace spatial consistency across all five points of that spectrum, pairing published benchmark evidence and real system outputs with our own minimal diagnostic of geometric reward hacking. Our central takeaway is straightforward: spatial consistency holds wherever an architecture retains explicit authority over scene state, and breaks right at the interface where that authority is handed off to a neural sampler.

## Defining Spatial Consistency
{: #defining-spatial-consistency }

One reason papers across video generation, 3D reconstruction, and interactive simulation talk past each other is that they use “spatial consistency” to name four distinct properties that decouple sharply once you probe them separately.

The weakest property is per-frame visual fidelity and smooth short-horizon motion, the regime captured by suites such as VBench-2.0 <d-cite key="huang2025vbench2"></d-cite>. A second, harder requirement is closed-loop revisit memory and geometric rigidity: if we walk around a room and return to our starting pose, do we recover the same geometry without stretching rigid distances? Benchmarks such as CohereBench <d-cite key="xiao2026cohereworld"></d-cite>, WorldProbe <d-cite key="wang2026worldprobe"></d-cite>, and StrideWorld <d-cite key="strideworld2026"></d-cite> target this regime directly. A third requirement is metric 3D accuracy off the capture trajectory once appearance compensation is stripped away, as diagnosed by Bi-FlowGS <d-cite key="wang2026biflowgs"></d-cite> and 3D reconstruction probes <d-cite key="wang2026worldr1"></d-cite>. Finally, interactive authoring and simulation demand executable editability and program obedience, meaning rendered pixels must honor scripted state transitions and user-edited layouts rather than merely looking plausible, which PROWBench <d-cite key="huang2026prowbench"></d-cite> and VibePrevisBench <d-cite key="vibeprevis2026"></d-cite> measure directly.

CohereBench makes the dissociation between short-horizon control and revisit memory hard to ignore <d-cite key="xiao2026cohereworld"></d-cite>. In Figure 2, LingBot-v2 (14B) <d-cite key="robbyant2026lingbotworld"></d-cite> leads short-term action following at **80.62%** action accuracy over 125 frames, more than 30 percentage points ahead of CohereWorld (**49.72%**) and more than double WorldCompass (**34.02%**) <d-cite key="worldcompass2026"></d-cite>. On closed-loop revisit fidelity at 253 frames, the ranking flips: CohereWorld reaches **0.2516** and WorldCompass **0.2150**, whereas LingBot-v2 drops to **0.1478** and suffers the steepest single-loop endpoint decay from 125 to 381 frames (**0.8607 to 0.7202**), falling below loop-aware baselines including WorldPlay <d-cite key="worldplay2025"></d-cite>. Tracking keyboard inputs over the next second and remembering geometry from twenty seconds ago are separate skills, and optimizing one can actively degrade the other.<d-footnote>In CohereBench Table 1, Action Accuracy (%) and Revisit Fidelity evaluate different axes on separate trajectories; collapsing them into a single aggregate score can hide controllers that follow keyboard inputs accurately while regenerating background geometry.</d-footnote>

<div class="l-body-outset chart-frame">
  <img src="{{ 'assets/img/2027-04-30-spatial-consistency-pixels-3d-code/chart-coherebench-dissociation.svg' | relative_url }}" alt="CohereBench comparison of action accuracy, revisit fidelity, and endpoint consistency across four interactive world models" style="width:100%; height:auto; display:block;">
</div>
<p class="fig-cap l-body">Figure 2. Action accuracy versus revisit fidelity on CohereBench <d-cite key="xiao2026cohereworld"></d-cite>. (a) High short-horizon action accuracy (LingBot-v2 at 80.6%) coexists with low revisit fidelity at 253 frames (0.148). (b) Single-loop endpoint consistency decays from 125 to 381 frames, widening the gap between loop-reinforced models and action-focused baselines.</p>

Seeing this dissociation changed how we read world-model papers. Different representations hold natural authority over different parts of a scene: rigid room layouts, doorway widths, and discrete game rules are trivial to track in executable code, whereas foliage, lighting, and open-world surface detail are far cheaper to sample with video diffusion. Static multi-view parallax fits naturally in 3D geometry until dynamic objects outgrow a fixed cache.

Over the next five sections, we walk step by step from pixels to deterministic code. We start with pixel-space video models that rely on geometric RL and frame memory (Section 1), move to explicit 3D/4D Gaussians and ray-warped latents (Section 2), examine Code World Models and their proxy interface (Section 3), contrast them against G-buffer neural renderers like DLSS (Section 4), and end with purely programmatic graphics pipelines (Section 5) before pulling the benchmark evidence and open problems together in Sections 6 and 7.

## 1. Video Models, Memory, and Geometric RL
{: #1-video-models-memory-and-geometric-rl }

Modern video backbones such as Wan <d-cite key="wan2025"></d-cite> and NVIDIA Cosmos <d-cite key="nvidia2025cosmos"></d-cite> give us remarkably strong open-world visual priors, and interactive world models from Genie <d-cite key="bruce2024genie"></d-cite> to streaming camera-conditioned backbones <d-cite key="wang2024motionctrl,he2024cameractrl"></d-cite> build directly on top of them by injecting action tokens or Plücker ray embeddings. The catch is that supervised pretraining on short video clips leaves spatial permanence purely implicit inside network weights. Once a wall or table rotates out of the active temporal window, nothing in the next-frame denoising objective forces the model to put the same object back when the camera returns. To patch that gap without abandoning pixel space, recent work leans on two tools: online geometric reinforcement learning and pose-indexed frame memory.

### Flow-GRPO and geometric reward design

Most current video backbones are trained with flow matching <d-cite key="lipman2023flow"></d-cite>, whose deterministic probability-flow ODE runs backward over continuous noise time $$\tau \in [0, 1]$$ from pure Gaussian noise at $$\tau = 1$$ to a clean latent video at $$\tau = 0$$. Online policy-gradient optimization requires stochastic rollouts, so Flow-GRPO converts that ODE into a marginal-preserving reverse-time SDE and computes group-relative advantages over sampled trajectories using fewer denoising steps <d-cite key="liu2025flowgrpo"></d-cite>:

<div class="eq-box l-body" markdown="1">

$$
\mathrm{d}\mathbf{x}_\tau=\Big(\mathbf{v}_\tau(\mathbf{x}_\tau)-\frac{\sigma_\tau^2}{2}\nabla_{\mathbf{x}_\tau}\log p_\tau(\mathbf{x}_\tau)\Big)\mathrm{d}\tau+\sigma_\tau\,\mathrm{d}\bar{\mathbf{w}}_\tau.
$$

</div>

Here $$\mathbf{x}_\tau$$ is the noisy latent video at flow time $$\tau$$, $$\mathbf{v}_\tau(\mathbf{x}_\tau)$$ is the learned velocity field, $$p_\tau(\mathbf{x}_\tau)$$ is the marginal density whose score $$\nabla_{\mathbf{x}_\tau}\log p_\tau(\mathbf{x}_\tau)$$ follows in closed form from $$\mathbf{v}_\tau$$ along linear flow paths, $$\sigma_\tau \ge 0$$ schedules the injected noise scale, and $$\mathrm{d}\bar{\mathbf{w}}_\tau$$ is a reverse-time standard Brownian increment (with $$\mathrm{d}\tau < 0$$). Once stochastic sampling is wired up, the entire game shifts to reward design: what geometric signal do we verify, and at what temporal scale?

Consider camera-trajectory rewards first. Let $$\mathbf{E}_t \in \mathrm{SE}(3)$$ denote the camera-to-world extrinsic pose at discrete video frame $$t \in \{1, \dots, T\}$$, where $$\hat{\mathbf{E}}_{1:T}$$ is estimated from the generated clip (after Umeyama scale alignment) and $$\mathbf{E}^{\star}_{1:T}$$ is the requested trajectory. If we score a whole clip with a single global trajectory similarity, a policy can drift wildly mid-clip as long as its endpoints line up. CamVerse solves this by partitioning $$\{1, \dots, T\}$$ into $$K$$ non-overlapping segments $$\{s_k\}_{k=1}^{K}$$ (each spanning frames $$[t_k, t'_k]$$) and scoring relative transforms $$\Delta\hat{\mathbf{E}}_{s_k} = \hat{\mathbf{E}}_{t_k}^{-1}\hat{\mathbf{E}}_{t'_k}$$ against target transforms $$\Delta\mathbf{E}^{\star}_{s_k} = (\mathbf{E}^{\star}_{t_k})^{-1}\mathbf{E}^{\star}_{t'_k}$$ <d-cite key="wang2025camverse"></d-cite>:

<div class="eq-box l-body" markdown="1">

$$
\mathcal{R}_{\mathrm{CamVerse}} = \sum_{k=1}^{K} w_k\,\mathrm{sim}\big(\Delta\hat{\mathbf{E}}_{s_k},\,\Delta\mathbf{E}^{\star}_{s_k}\big),
$$

</div>

where $$\mathrm{sim}(\cdot, \cdot)$$ evaluates relative rotation and translation agreement (negated weighted error) and $$w_k \ge 0$$ weights or confidence-masks segment $$k$$.

Tightening camera poses alone still leaves background objects free to morph between frames. LoGo attacks that failure directly by reconstructing a shared 3D RGB-D point cloud $$\mathcal{Q}$$ from generated keyframes using predicted RGB frames $$I_j$$, depths $$D_j$$, and estimated poses $$\hat{\mathbf{E}}_j$$, voxelizing 3D space, and measuring local reprojection error $$e_{\nu}$$ inside each voxel $$\nu$$ over the set $$\Omega_{\nu}$$ of pixel-frame pairs $$(\mathbf{u}, j)$$ (with 2D pixel coordinate $$\mathbf{u} \in \mathbb{R}^2$$ and frame index $$j \in \{1, \dots, T\}$$) that unproject into $$\nu$$ <d-cite key="ma2026logo"></d-cite>:

<div class="eq-box l-body" markdown="1">

$$
\begin{aligned}
e_{\nu} = \frac{1}{|\Omega_{\nu}|}\sum_{(\mathbf{u}, j)\in\Omega_{\nu}} \Big[
  &\lambda\,\big\|\mathrm{Proj}_{\mathrm{RGB}}(\mathcal{Q},\hat{\mathbf{E}}_j,\mathbf{u}) - I_j(\mathbf{u})\big\|_2^2 \\
  &+\,(1-\lambda)\,\big|\mathrm{Proj}_{D}(\mathcal{Q},\hat{\mathbf{E}}_j,\mathbf{u}) - D_j(\mathbf{u})\big|
\Big].
\end{aligned}
$$

</div>

Here $$I_j(\mathbf{u}) \in \mathbb{R}^3$$ and $$D_j(\mathbf{u}) > 0$$ are the generated color and predicted depth at pixel $$\mathbf{u}$$ of frame $$j$$, $$\mathrm{Proj}_{\mathrm{RGB}}$$ and $$\mathrm{Proj}_{D}$$ reproject the shared point cloud $$\mathcal{Q}$$ onto camera $$\hat{\mathbf{E}}_j$$, and $$\lambda \in [0, 1]$$ balances squared-$$L_2$$ RGB error against $$L_1$$ depth error. Negating and normalizing $$e_{\nu}$$ across rollouts produces a spatially localized voxel reward, which LoGo interleaves with clip-wide global reprojection and aesthetic rewards on TrajectoryBench.

Figure 3 shows how visibly this changes long camera sweeps. Under the base interactive model on the left, panning away from a subway escalator entrance and turning back replaces the vaulted tiled tunnel with an unrelated dark metal-walled room. Under LoGo on the right, the arched wall tiles, escalator bay, and ceiling fixtures survive the full turn.

<div class="l-body media-single">
  <div class="media-label">Base video world model (left) vs. LoGo local–global geometric RL (right)</div>
  <video autoplay loop muted playsinline controls preload="metadata">
    <source src="{{ 'assets/img/2027-04-30-spatial-consistency-pixels-3d-code/logo-subway-compare.mp4' | relative_url }}" type="video/mp4">
  </video>
</div>
<p class="fig-cap l-body">Figure 3. Side-by-side TrajectoryBench rollout comparing an unreinforced base model against LoGo local–global geometric RL. The base model replaces the subway entrance with a metal-walled interior mid-turn, whereas LoGo preserves corridor geometry across the camera sweep. Source: LoGo <d-cite key="ma2026logo"></d-cite>.</p>

### Why local reprojection rewards invite blur hacking

When we first read LoGo’s ablation table, one detail stood out immediately: optimizing the local voxel reprojection reward *by itself* makes the videos look worse even as geometric metrics climb. Figure 4 shows LoGo’s qualitative comparison, and Figure 5 plots the exact TrajectoryBench numbers from LoGo Tables 1 and 5 <d-cite key="ma2026logo"></d-cite>. Switching Lingbot2 from Base to Local-only boosts RGB-D reprojection PSNR-V from **16.9 to 19.2 dB** (+2.3 dB) and slashes epipolar error from **1.507 to 1.078**, yet visual aesthetics (HPSv3) drops from **5.09 to 4.47** (−0.62) as garage walls and lakeside trees turn soft, grainy, and washed out. Interleaving local voxel rewards with global aesthetic and video-quality critics restores HPSv3 to **5.18** while retaining **19.0 dB** PSNR-V, **1.111** epipolar error, and **8.9°** relative rotation error, with matching PSNR-V gains across UniWorld (**17.6 to 18.8 dB**) and Lyra2 (**18.4 to 19.7 dB**) <d-cite key="lyra22026"></d-cite>.

<div class="l-body-outset media-single">
  <img src="{{ 'assets/img/2027-04-30-spatial-consistency-pixels-3d-code/fig-logo-reward-hacking.png' | relative_url }}" alt="Qualitative and training-curve comparison of local-only geometric reward hacking in LoGo">
</div>
<p class="fig-cap l-body">Figure 4. Local-only geometric reward hacking. (a) Base and global-only rewards drop garage columns and erase the lakeside bridge; local-only reward improves geometry (+3.3 / +0.7 PSNR) while introducing blur and desaturation (−0.3 / −0.6 HPSv3). (b–c) Interleaving local and global rewards improves both quality and consistency. Source: LoGo <d-cite key="ma2026logo"></d-cite>.</p>

<div class="l-body-outset chart-frame">
  <img src="{{ 'assets/img/2027-04-30-spatial-consistency-pixels-3d-code/chart-logo-reward-hacking.svg' | relative_url }}" alt="TrajectoryBench reward-recipe ablation on Lingbot2 and cross-backbone PSNR-V gains in LoGo" style="width:100%; height:auto; display:block;">
</div>
<p class="fig-cap l-body">Figure 5. TrajectoryBench ablation and cross-backbone gains <d-cite key="ma2026logo"></d-cite>. (a) On Lingbot2, local-only optimization reaches 19.2 dB PSNR-V while lowering HPSv3 to 4.47; adding interleaving and global rewards restores HPSv3 to 5.18 with 19.0 dB PSNR-V and 8.9° RPE. (b) Consistent PSNR-V improvements over Base and Global-only across Lingbot2, UniWorld, and Lyra2.</p>

You do not need a 14B video transformer to see why this reward hack is almost inevitable. Suppose an upstream pose or depth estimator introduces a tiny 2-pixel reprojection jitter $$\delta = 2\text{ px}$$ across two views of a textured wall. Under squared-$$L_2$$ photometric reprojection loss, any sharp edge produces a steep penalty wherever the two views misalign by two pixels. If the generator simply applies a low-pass Gaussian blur of radius $$\sigma$$ to its output frames, it suppresses high-frequency gradients and shrinks the reprojection residual dramatically without ever fixing the underlying pose error.

To quantify how steep that shortcut really is, we ran a minimal NumPy diagnostic on a procedural 128×128 brick-and-mortar patch under $$\delta = 2\text{ px}$$ reprojection jitter, measuring both squared-$$L_2$$ reprojection MSE (and its PSNR-V equivalent) and high-frequency sharpness via mean squared discrete Laplacian energy $$\mathbb{E}[(\nabla^2 I)^2]$$ across $$\sigma \in \{0.0, 0.5, 1.0, 2.0, 3.0\}$$:

```python
import numpy as np

def gaussian_blur(img, sigma):
    if sigma <= 0:
        return img.copy()
    r = int(np.ceil(3 * sigma))
    x = np.arange(-r, r + 1, dtype=np.float64)
    k = np.exp(-0.5 * (x / sigma) ** 2)
    k /= k.sum()
    conv = lambda a: np.convolve(np.pad(a, r, mode="reflect"), k, "valid")
    tmp = np.apply_along_axis(conv, 1, img)
    return np.apply_along_axis(conv, 0, tmp)

def laplacian_energy(img):
    lap = (
        -4 * img[1:-1, 1:-1]
        + img[:-2, 1:-1] + img[2:, 1:-1]
        + img[1:-1, :-2] + img[1:-1, 2:]
    )
    return float(np.mean(lap ** 2))

y, x = np.mgrid[0:128, 0:128]
mortar = ((y % 16) < 2) | (((x + ((y // 16) % 2) * 16) % 32) < 2)
grain = 0.08 * np.sin(0.9 * x + 0.4 * y) + 0.06 * np.cos(1.3 * x - 0.7 * y)
bricks = 0.28 + 0.14 * ((x // 32 + y // 16) % 2)
wall = np.clip(np.where(mortar, 0.88, bricks) + grain, 0.0, 1.0)

delta, e0 = 2, laplacian_energy(wall)
for sigma in [0.0, 0.5, 1.0, 2.0, 3.0]:
    pred = gaussian_blur(wall, sigma)
    mse = float(np.mean((pred[:, delta:] - pred[:, :-delta]) ** 2))
    psnr = 10 * np.log10(1 / mse)
    sharp = 100 * laplacian_energy(pred) / e0
    print(
        f"sigma={sigma:.1f} | MSE={mse:.5f} | "
        f"PSNR-V={psnr:5.2f} dB | Sharpness={sharp:5.1f}%"
    )
```

Running this script produces a clear trade-off immediately. At $$\sigma = 0.0$$, sharp masonry edges expose a reprojection MSE of **0.04494** (**13.47 dB** PSNR-V) at **100.0%** Laplacian sharpness. Adding just a half-pixel blur ($$\sigma = 0.5$$) already trims MSE by **28.6%** to **0.03208** (**14.94 dB**) while cutting sharpness to **53.6%**. By $$\sigma = 1.0\text{ px}$$, reprojection MSE plunges by **73.5%** to **0.01193** (+**5.76 dB** to **19.23 dB** PSNR-V), while **91.5%** of high-frequency edge energy is gone (only **8.5%** remains). At $$\sigma = 2.0$$ and $$\sigma = 3.0$$, MSE falls **95.7%** (**0.00192**, **27.16 dB**) and **98.7%** (**0.00059**, **32.30 dB**), leaving just **0.5%** and **0.1%** of the original sharpness. Figure 6 lets you drag both $$\delta$$ and $$\sigma$$ interactively on this exact patch to see the residual map fade away as the bricks dissolve.

<div class="l-body-outset widget-frame">
  <iframe class="widget-blur-iframe" src="{{ '/assets/html/2027-04-30-spatial-consistency-pixels-3d-code/widget-blur-reward-hacking.html' | relative_url }}" title="Interactive Blur vs. Reprojection Reward Hacking Diagnostic" loading="lazy"></iframe>
</div>
<p class="fig-cap l-body">Figure 6. Interactive diagnostic of blur-induced reprojection reward hacking, implementing the exact 128×128 procedural masonry patch and metrics from our Python script above. Drag pose jitter \(\delta\) and Gaussian blur \(\sigma\) (or toggle the presets) to watch squared-\(L_2\) reprojection error collapse while Laplacian sharpness disappears.</p>

Other RL post-training methods expand the critic beyond single-clip reprojection. CohereWorld samples two diverging action sequences $$a^{(1)}, a^{(2)}$$ from a shared history and penalizes inconsistency wherever their viewpoints overlap, pairing that branch critic with closed-loop return rewards <d-cite key="xiao2026cohereworld"></d-cite>, while WorldCompass applies long-horizon RL to stabilize directional trajectories <d-cite key="worldcompass2026"></d-cite>. In text-to-video generation, World-R1 lifts generated clips into 3D Gaussian Splats as an online Flow-GRPO critic, raising 3DGS reconstruction quality on its evaluation protocol from **19.76 PSNR / 0.629 SSIM / 0.405 LPIPS** (Wan2.1-T2V-14B) to **27.67 / 0.865 / 0.162** <d-cite key="wang2026worldr1"></d-cite>. Across all of these geometric critics, we see the same structural boundary: local reprojection tightens short-horizon geometry but invites blur shortcuts without a perceptual counterweight, loop-closure RL trades instantaneous action obedience against revisit recall, and offline 3DGS critics improve clip geometry without giving the user an editable interactive state.

### Autoregressive forcing and pose-indexed frame memory

No amount of reward shaping can preserve scene state once a walk outruns the transformer’s temporal context window. Streaming world models first have to suppress autoregressive exposure bias using training schemes such as Diffusion Forcing <d-cite key="chen2024diffusionforcing"></d-cite> and Self Forcing <d-cite key="huang2025selfforcing"></d-cite>, which bridge the gap between teacher-forced training frames and noisy self-generated rollouts. To recall rooms that left the frustum minutes ago, memory-augmented video models bolt on an external frame bank indexed by geometry: WorldMem retrieves past memory units by camera pose and timestamp <d-cite key="xiao2025worldmem"></d-cite>, Context as Memory selects historical frames by 3D field-of-view overlap <d-cite key="yu2025contextasmemory"></d-cite>, VMem indexes past views with 3D surfels <d-cite key="li2025vmem"></d-cite>, and streaming systems such as WorldPlay compress historical KV caches to keep real-time GPU memory bounded <d-cite key="worldplay2025"></d-cite>.

Figure 7 shows Context as Memory completing a closed-loop tour along a Japanese waterfront. As the 3D camera trace (bottom left) loops around the canal and rejoins its starting path, frustum-overlap retrieval pulls earlier keyframes back into attention so the red arched bridge, torii pillars, and tiled rooftops re-appear where we left them.

<div class="l-body media-single">
  <div class="media-label">Context as Memory: frustum-overlap frame retrieval across a closed loop</div>
  <video autoplay loop muted playsinline controls preload="metadata">
    <source src="{{ 'assets/img/2027-04-30-spatial-consistency-pixels-3d-code/context-as-memory-revisit.mp4' | relative_url }}" type="video/mp4">
  </video>
</div>
<p class="fig-cap l-body">Figure 7. Long-horizon closed-loop revisit with camera-overlap context retrieval. As the trajectory trace (left) returns to the canal entrance, retrieving overlapping historical frames preserves the red arched bridge and waterfront layout. Source: Context as Memory <d-cite key="yu2025contextasmemory"></d-cite>.</p>

<aside class="l-gutter"><div class="gutter-inner">
Causal audits show that memory-augmented video models do not always condition faithfully on retrieved frames, and retrieving frozen past RGB frames cannot directly edit an object or evolve an off-screen dynamic process <d-cite key="memoryaudit2026,outofsight2026"></d-cite>.
</div></aside>

Keeping state in network weights, RL-shaped priors, and retrieved RGB frames buys us broad open-world appearance and fluid non-rigid motion. What it does not buy us is a queryable scene graph or any guarantee that an edit persists once we look away.

## 2. Explicit and Latent 3D Conditioning
{: #2-explicit-and-latent-3d-conditioning }

If pixel-space memory struggles because raw RGB frames are an awkward storage medium for geometry, the natural next step is to move persistent state into explicit 3D/4D primitives, 3D-attributed latent caches, or camera-ray geometry wired straight into transformer attention.

### Render-and-refine with 3D caches and 4D Gaussians

The workhorse design in this family pairs an evolving geometric cache with a video diffusion refiner. **GEN3C** lifts predicted depths into a persistent 3D point cloud, projects that cache into target camera poses, and lets a video diffusion backbone inpaint disocclusions and harmonize lighting <d-cite key="ren2025gen3c"></d-cite>. **ViewCrafter** follows a related sparse-view lifting pattern to steer video diffusion along dense camera paths <d-cite key="yu2024viewcrafter"></d-cite>, while progressive 3D Gaussian scene builders such as **WonderTurbo** (generating interactive 3D Gaussian scenes in 0.72 s, though still constrained to bounded local expansion and static-scene assumptions) <d-cite key="ni2025wonderturbo"></d-cite> and **Lyra 2.0** <d-cite key="lyra22026"></d-cite> expand explorable worlds step by step.

For dynamic multi-camera driving scenes, **WorldSplat** runs a 4D-aware latent diffusion model $$\mathrm{LDM}_{4\mathrm{D}}$$ on initial noise and scene conditions $$\mathbf{z}$$ (road sketches, bounding boxes, captions, and ego trajectory), decodes the denoised multi-modal latents through a feed-forward 4D Gaussian decoder $$\mathrm{Dec}_{4\mathrm{D}}$$ into time-indexed 4D Gaussian sets $$\mathcal{G}_{1:T}$$, rasterizes lane-shifted viewpoints along a target trajectory $$\mathbf{E}^{\mathrm{nv}}_{1:T}$$ into raw frames $$I^{\mathrm{nv}}_{1:T}$$, and sharpens disocclusions with a video diffusion refiner $$\mathrm{DiffRefine}$$ to obtain $$\hat{I}^{\mathrm{nv}}_{1:T}$$ <d-cite key="zhu2026worldsplat,kerbl2023gaussian"></d-cite>:

<div class="eq-box l-body" markdown="1">

$$
\begin{aligned}
\mathcal{G}_{1:T} &= \mathrm{Dec}_{4\mathrm{D}}\big(\mathrm{LDM}_{4\mathrm{D}}(\mathbf{z})\big), \\
I^{\mathrm{nv}}_{1:T} &= \mathrm{Render}\big(\mathcal{G}_{1:T},\,\mathbf{E}^{\mathrm{nv}}_{1:T}\big), \\
\hat{I}^{\mathrm{nv}}_{1:T} &= \mathrm{DiffRefine}\big(I^{\mathrm{nv}}_{1:T}\big).
\end{aligned}
$$

</div>

Figure 8 pairs both setups. On the left, GEN3C synthesizes wide-baseline single-view camera orbits while the 3D point cache locks object pose and background parallax. On the right, WorldSplat shifts a synchronized multi-camera driving rig laterally by ±2 meters (`LEFT_2m` vs. `RIGHT_2m` across `CAM_FRONT` and `CAM_FRONT_RIGHT`), preserving relative parallax on the parked sedan and roadside buildings across both shifted rails.

<div class="l-body-outset media-grid-2 media-grid-16x9-contain">
  <div class="media-card">
    <div class="media-label">GEN3C: depth-projected 3D cache guiding video diffusion</div>
    <video autoplay loop muted playsinline controls preload="metadata">
      <source src="{{ 'assets/img/2027-04-30-spatial-consistency-pixels-3d-code/gen3c-3dcache.mp4' | relative_url }}" type="video/mp4">
    </video>
  </div>
  <div class="media-card">
    <div class="media-label">WorldSplat: feed-forward 4DGS + video refinement (±2 m lane shift)</div>
    <video autoplay loop muted playsinline controls preload="metadata">
      <source src="{{ 'assets/img/2027-04-30-spatial-consistency-pixels-3d-code/worldsplat-laneshift.mp4' | relative_url }}" type="video/mp4">
    </video>
  </div>
</div>
<p class="fig-cap l-body">Figure 8. Explicit 3D/4D render-and-refine outputs. Left: GEN3C anchors wide-baseline single-view orbits on an evolving depth-projected 3D point cache <d-cite key="ren2025gen3c"></d-cite>. Right: WorldSplat predicts pixel-aligned 4D Gaussians and refines ±2 m laterally shifted front and front-right driving cameras <d-cite key="zhu2026worldsplat"></d-cite>.</p>

The payoff of pairing explicit 3D caches with diffusion shows up most clearly once the camera steps off the captured rail. Figure 9a plots GEN3C’s driving novel-view extrapolation FID from **0 m** (on-rail) out to **±4 m** laterally <d-cite key="ren2025gen3c"></d-cite>. Pure explicit reconstruction falls apart quickly away from the capture path: Nerfacto degrades from **48.3 to 112.4 FID** and 3D-GS from **34.8 to 81.3 FID** as unseen regions expose holes and stretched splats. GEN3C holds FID to **35.3** at ±4 m because the video model completes occluded geometry while the 3D cache pins parallax. On single-view out-of-domain Tanks and Temples, GEN3C reaches **18.66 dB** PSNR (versus **13.46 dB** for MotionCtrl and **15.88 dB** for CameraCtrl) with RE10K TSED consistency of **0.914** <d-cite key="ren2025gen3c,wang2024motionctrl,he2024cameractrl"></d-cite>. In urban driving reconstruction, explicit object-background decomposition systems like Street Gaussians <d-cite key="yan2024streetgaussians"></d-cite> anchor dynamic vehicles cleanly on-rail via tracked 3D boxes, yet still suffer holes and floater artifacts under large off-rail lane shifts unless coupled with generative completion.

<div class="l-body-outset chart-frame">
  <img src="{{ 'assets/img/2027-04-30-spatial-consistency-pixels-3d-code/chart-route2-3d-guided-nvs.svg' | relative_url }}" alt="GEN3C off-rail driving extrapolation FID and Bi-FlowGS sparse-view Mip-NeRF 360 PSNR" style="width:100%; height:auto; display:block;">
</div>
<p class="fig-cap l-body">Figure 9. Quantitative results for 3D-guided generation. (a) On driving novel-view synthesis, explicit-only Nerfacto and 3D-GS degrade rapidly under ±1–4 m lateral shifts, while GEN3C’s 3D-cached diffusion bounds FID <d-cite key="ren2025gen3c"></d-cite>. (b) On sparse-view Mip-NeRF 360 (3, 6, and 9 views), Bi-FlowGS outperforms pure 3DGS and one-way video-restoration hybrids <d-cite key="wang2026biflowgs"></d-cite>.</p>

### Geometry cheating under sparse-view supervision

Moving into 3D Gaussians does not make geometric evaluation automatic. In fact, it introduces a subtle failure mode that standard RGB metrics actively hide. Represent a static scene as $$N$$ 3D Gaussians $$\mathcal{G} = \{(\boldsymbol{\mu}_m, \boldsymbol{\Sigma}_m, \alpha_m, \mathbf{c}_m)\}_{m=1}^{N}$$, where each primitive $$m$$ has 3D center $$\boldsymbol{\mu}_m \in \mathbb{R}^3$$, symmetric positive-definite covariance $$\boldsymbol{\Sigma}_m \in \mathbb{S}_{++}^3$$, opacity $$\alpha_m \in [0, 1]$$, and spherical-harmonic appearance coefficients $$\mathbf{c}_m$$. Because splatting composites color along each ray as a weighted sum over those parameters, minimizing a per-pixel photometric loss $$\ell(\cdot, \cdot)$$ against ground-truth RGB frames $$I_i^{\mathrm{gt}}$$ across a sparse set of observed views $$i \in \mathcal{V}_{\mathrm{obs}}$$ (with poses $$\mathbf{E}_i$$)

<div class="eq-box l-body" markdown="1">

$$
\min_{\mathcal{G}}\ \sum_{i \in \mathcal{V}_{\mathrm{obs}}}\sum_{\mathbf{u}}\ell\Big(I_i^{\mathrm{gt}}(\mathbf{u}),\,\mathrm{Render}(\mathcal{G},\mathbf{E}_i)(\mathbf{u})\Big)
$$

</div>

is severely under-constrained. **Bi-FlowGS** names the resulting artifact **Geometry Cheating** <d-cite key="wang2026biflowgs"></d-cite>: Gaussian centers $$\boldsymbol{\mu}_m$$ drift far off true 3D surfaces while opacity, anisotropic covariance, and view-dependent spherical harmonics paint over the discrepancy on the observed camera views.

Figure 10 makes this failure hard to unsee on Mip-NeRF 360 <d-cite key="wang2026biflowgs"></d-cite>. Look at the 3-view garden table and 9-view bonsai rows: one-way generative restoration baselines (`Difix3D+`, `GSFixer`, `ViewCrafter`) render sharp novel-view RGB frames, yet the paired **SfM-Track Reprojection Error** heatmaps underneath light up in yellow and red (>15–20 px error) across the tablecloth and lawn. Bi-FlowGS closes the loop with bidirectional optical flow, distilling temporal correspondences from restored video back into Gaussian geometry (`V2G`) while feeding geometry-induced flow into video restoration (`G2V`). That co-refinement raises Mip-NeRF 360 PSNR across 3-, 6-, and 9-view settings (**16.08 / 17.70 / 19.06 dB**, Figure 9b) while driving reprojection error down. Whenever we evaluate a render-and-refine 3D hybrid, we now treat appearance-stripped geometry error as mandatory alongside held-out RGB PSNR.

<div class="l-body-outset media-single">
  <img src="{{ 'assets/img/2027-04-30-spatial-consistency-pixels-3d-code/fig-biflowgs-geometry-cheating.jpg' | relative_url }}" alt="Bi-FlowGS qualitative comparison on Mip-NeRF 360 pairing novel-view RGB with SfM-track reprojection error maps">
</div>
<p class="fig-cap l-body">Figure 10. Geometry cheating on Mip-NeRF 360 (3-, 6-, and 9-view sparse reconstruction). Even when novel-view RGB appears sharp for Difix3D+ and GSFixer, the paired SfM-track reprojection error maps show severe geometric drift (yellow and red, ≥15–20 px) that Bi-FlowGS’s bidirectional flow supervision reduces. Source: Bi-FlowGS <d-cite key="wang2026biflowgs"></d-cite>.</p>

### Latent spatial memory and ray-aware attention

Rendering dense RGB point clouds and pushing them back through a video VAE on every step burns both compute and memory. Two cleaner alternatives keep 3D geometry inside the transformer’s own token space.

First, **LSM-World** stores diffusion latents directly as 3D-attributed tokens and queries them via latent-resolution projection, bypassing RGB point-cloud rasterization and repeated VAE re-encoding <d-cite key="wang2026lsm"></d-cite>. Compared against RGB-cache baselines, LSM-World reports up to **10.57× faster** end-to-end generation and **55× lower GPU memory** for the 3D cache while preserving wide-baseline revisit consistency, though like explicit point caches it remains strongest in mostly static environments where 3D token positions stay valid over time.

Second, **ViewRope** bakes viewing-ray geometry directly into multi-view self-attention <d-cite key="wang2026viewrope"></d-cite>. Each image patch centered at pixel coordinates $$\mathbf{u} = (u, v)^{\top}$$ in view $$i$$ (with camera intrinsics $$\mathbf{K}_i \in \mathbb{R}^{3\times 3}$$) maps to its camera-frame unit viewing ray $$\mathbf{r}_{i,\mathbf{u}} = \mathbf{K}_i^{-1}[u, v, 1]^{\top} / \|\mathbf{K}_i^{-1}[u, v, 1]^{\top}\|_2 \in \mathbb{S}^2$$. Constructing a local rotation $$\mathbf{R}_{i,\mathbf{u}}^{\mathrm{local}} \in \mathrm{SO}(3)$$ that aligns the optical axis $$[0, 0, 1]^{\top}$$ to $$\mathbf{r}_{i,\mathbf{u}}$$ and composing it with the camera-to-world rotation $$\mathbf{R}_i^{\mathrm{cam}} \in \mathrm{SO}(3)$$ (the rotational block of $$\mathbf{E}_i$$) gives the world-aligned viewing rotation $$\mathbf{R}_{i,\mathbf{u}} = \mathbf{R}_i^{\mathrm{cam}}\mathbf{R}_{i,\mathbf{u}}^{\mathrm{local}}$$. Rotating 3D query and key feature subvectors by $$\mathbf{R}_{i,\mathbf{u}}$$ makes cross-view attention dot products between patch $$\mathbf{u}_i$$ in view $$i$$ and patch $$\mathbf{u}_j$$ in view $$j$$ depend directly on the relative ray rotation $$\mathbf{R}_{i,\mathbf{u}_i}^{\top}\mathbf{R}_{j,\mathbf{u}_j} = \mathbf{R}_{i,\mathbf{u}_i}^{-1}\mathbf{R}_{j,\mathbf{u}_j}$$.

Whether state lives in explicit Gaussians, 3D-attributed latents, or ray-rotated attention, 3D conditioning gives us substantially stronger parallax and revisit geometry than unconstrained pixel models. Its blind spots are just as clear: sparse-view geometry cheating, dynamic objects that invalidate static caches, and no native mechanism for symbolic rules or programmatic scene edits.

## 3. Code World Models
{: #3-code-world-models }

**Code World Models (CWMs)** flip the architecture on its head: an executable program owns persistent world state, and a video generator serves strictly as a neural appearance renderer <d-cite key="chen2026cwm,li2026cwmsurvey"></d-cite>.

<aside class="l-gutter"><div class="gutter-inner">
Terminology note: visual proxy-rendering CWMs <d-cite key="chen2026cwm,li2026cwmsurvey"></d-cite> are distinct from Meta FAIR’s software-engineering CWM trained on Python interpreter and Docker execution traces <d-cite key="fair2025metacwm"></d-cite>.
</div></aside>

In the pipeline formalized by Chen, Lin, and Zhang <d-cite key="chen2026cwm"></d-cite>, a coding agent maintains world state $$S$$ in executable code, a lightweight deterministic renderer compiles $$S$$ into a coarse **proxy video** $$P(S)$$ carrying layout, camera pose, and object motion (stripping out fine materials and lighting), and a video foundation model synthesizes photoreal frames conditioned on $$P(S)$$ and a text prompt. Li et al. organize six roles code can play in this loop (discrete rules and transitions, physical simulation, scene proxies, verification and gating, long-horizon persistence, and interactive authoring), while warning that deterministic correctness inside $$S$$ never transfers automatically into rendered pixels <d-cite key="li2026cwmsurvey"></d-cite>.

Figures 11 and 12 show how this separation looks on real clips. In Figure 11 <d-cite key="chen2026cwm"></d-cite>, the left video is a bare wireframe proxy: a red hull with a stick-figure pilot moving across a flat blue plane under live `W A S D` keyboard inputs. On the right, the neural renderer turns that wireframe into a rigid-hull inflatable boat carving white foam wake against a coastal skyline while tracking the proxy’s exact heading and framing.

<div class="l-body-outset media-grid-2 media-grid-16x9-cover">
  <div class="media-card">
    <div class="media-label">CWM executable proxy (coarse wireframe boat + live controls)</div>
    <video autoplay loop muted playsinline controls preload="metadata">
      <source src="{{ 'assets/img/2027-04-30-spatial-consistency-pixels-3d-code/cwm-proxy.mp4' | relative_url }}" type="video/mp4">
    </video>
  </div>
  <div class="media-card">
    <div class="media-label">CWM neural renderer (photoreal boat and wake following proxy state)</div>
    <video autoplay loop muted playsinline controls preload="metadata">
      <source src="{{ 'assets/img/2027-04-30-spatial-consistency-pixels-3d-code/cwm-rgb.mp4' | relative_url }}" type="video/mp4">
    </video>
  </div>
</div>
<p class="fig-cap l-body">Figure 11. Paired Code World Model output. Executable code governs vessel kinematics, camera framing, and horizon placement via a coarse wireframe proxy (left), while the video generator synthesizes ocean waves, spray, and lighting (right). Source: Code World Model <d-cite key="chen2026cwm"></d-cite>.</p>

Figure 12 shows the same split in **Video-Coder**, where an RL-trained coding agent writes Blender scripts that emit gray-clay draft videos for a downstream video model <d-cite key="wang2026videocoder"></d-cite>. The Blender draft locks the exact count, lane spacing, and left-to-right speed of all three cars across the street, yet look closely at the sunset skyline behind them: the flat rectangular building boxes from the gray-clay draft bleed right through into the final render, a telltale artifact known as **graybox copying**.

<div class="l-body-outset media-grid-2 media-grid-16x9-cover">
  <div class="media-card">
    <div class="media-label">Video-Coder: agent-written Blender gray-clay draft</div>
    <video autoplay loop muted playsinline controls preload="metadata">
      <source src="{{ 'assets/img/2027-04-30-spatial-consistency-pixels-3d-code/videocoder-draft.mp4' | relative_url }}" type="video/mp4">
    </video>
  </div>
  <div class="media-card">
    <div class="media-label">Video-Coder: downstream neural render (blocky facade bleed)</div>
    <video autoplay loop muted playsinline controls preload="metadata">
      <source src="{{ 'assets/img/2027-04-30-spatial-consistency-pixels-3d-code/videocoder-final.mp4' | relative_url }}" type="video/mp4">
    </video>
  </div>
</div>
<p class="fig-cap l-body">Figure 12. Agentic Blender gray-clay draft paired with its neural-rendered video. Vehicle count, spacing, and motion stay locked to the Blender script, while flat architectural blocks carry over into the background skyline. Source: Video-Coder <d-cite key="wang2026videocoder"></d-cite>.</p>

### Proxy granularity, conditioning cutoffs, and real-time latency

We can write the CWM rendering interface compactly as sampling a $$T$$-frame RGB video $$I_{1:T}$$ from a conditional video generator $$p_\theta$$ given a text prompt $$y$$ and compiled proxy video $$P(S)$$, governed by a conditioning cutoff $$\tau_{\mathrm{stop}} \in [0, 1]$$ along the reverse flow or denoising schedule $$\tau: 1 \to 0$$ (keeping proxy guidance active for $$\tau \ge \tau_{\mathrm{stop}}$$ and releasing it for $$\tau < \tau_{\mathrm{stop}}$$):

<div class="eq-box l-body" markdown="1">

$$
I_{1:T} \sim p_\theta\big(I_{1:T} \mid y,\, P(S);\, \tau_{\mathrm{stop}}\big).
$$

</div>

That single parameter $$\tau_{\mathrm{stop}}$$ exposes the core tension of every proxy-conditioned world model. If $$P(S)$$ is too sparse or we release conditioning too early (large $$\tau_{\mathrm{stop}}$$, close to $$\tau = 1$$), the video generator ignores the program and invents its own geometry (**structure drift**). If $$P(S)$$ is too literal or we hold conditioning too late (small $$\tau_{\mathrm{stop}}$$, close to $$\tau = 0$$), flat clay lighting, boxy meshes, or colored proxy cages leak straight into final pixels (**graybox copying** and **proxy leakage**).

Recent systems tune this interface along three axes. **Code Video Model** restricts proxy conditioning to high-noise steps so coarse previsualization pins global layout before late denoising steps synthesize realistic materials <d-cite key="liang2026codevideomodel"></d-cite>. **Coda-DaVinci** demonstrates empirically that no single proxy detail level wins everywhere: over-articulated hand proxies stiffen natural motion, whereas medium-granularity scene proxies sharpen revisit consistency, motivating adaptive routing between proxy-guided and direct generation <d-cite key="ji2026codadavinci"></d-cite>. Meanwhile, **Matrix-Game 4.0** proves that keeping a deterministic engine in the loop does not forfeit real-time interactivity: coupling low-poly engine proxies with a distilled neural video renderer delivers 480p gameplay at **60 FPS** and **112 ms** key-press-to-display latency on a single RTX 5090 (~83 FPS steady-state, ~18.2 GiB peak memory) <d-cite key="zhang2026matrixgame40"></d-cite>.

### Execution–rendering discrepancy and coding-agent collapse

Moving persistent state into executable code solves deterministic editing inside $$S$$, yet opens up two failure modes that pure pixel models never encounter.

The first is the **execution–rendering obedience gap**. Figure 13a shows why proxy conditioning looks so impressive on physical-commonsense suites: feeding Video-Coder-9B’s gray-clay draft into MiniMax-H3 lifts VBench-2.0 average score by **+23.6 percentage points** (**54.58% to 78.19%**, including **67.59% to 88.67%** on Mechanics) and raises PhyGenBench from **0.61 to 0.67** <d-cite key="wang2026videocoder,meng2025phygenbench"></d-cite>. Yet **PROWBench** (170 episodes / 600 proxy videos) asks a stricter question: do the rendered pixels actually obey the program’s specified object coordinates and discrete interactions <d-cite key="huang2026prowbench"></d-cite>? As Figure 13b shows, every evaluated model scores strongly on aesthetics (**0.55–0.63**) and temporal smoothness (**~0.99**), while **grounded interaction success (`gISR`) tops out at 0.330** on 5-second clips (`MiniMax-H3`: 0.330; `LynnReal-Omni`: 0.327; `CWM`: 0.290) and drops below **0.149** over 30-second rollouts (`Re-IoU` 0.053–0.131). Tighten conditioning to force obedience and the opposite bug appears: Figure 14 from PROWBench catches four generators copying translucent colored bounding boxes and wireframe cages straight onto rendered characters and landscapes.

<div class="l-body-outset chart-frame">
  <img src="{{ 'assets/img/2027-04-30-spatial-consistency-pixels-3d-code/chart-cwm-prowbench-obedience.svg' | relative_url }}" alt="Video-Coder VBench-2.0 gains contrasted with PROWBench grounded obedience scores" style="width:100%; height:auto; display:block;">
</div>
<p class="fig-cap l-body">Figure 13. Gains and ceilings of proxy-conditioned Code World Models. (a) Video-Coder’s Blender gray-clay drafts raise MiniMax-H3 by +23.6 pp on VBench-2.0 <d-cite key="wang2026videocoder"></d-cite>. (b) On PROWBench, high aesthetics (0.55–0.63) coexist with low grounded interaction obedience (gISR ≤ 0.33 at 5 s and ≤ 0.149 at 30 s) <d-cite key="huang2026prowbench"></d-cite>.</p>

<div class="l-body-outset media-single">
  <img src="{{ 'assets/img/2027-04-30-spatial-consistency-pixels-3d-code/fig-prowbench-proxy-leakage.png' | relative_url }}" alt="PROWBench proxy leakage examples showing colored bounding boxes and wireframe cages leaking into generated video frames">
</div>
<p class="fig-cap l-body">Figure 14. Proxy leakage across four proxy-conditioned video generators. Colored 3D bounding boxes and depth wireframes from the conditioning input (top) bleed directly into the rendered frames (bottom). Source: PROWBench <d-cite key="huang2026prowbench"></d-cite>.</p>

The second failure mode happens upstream of the video model altogether. **VibePrevisBench** tests coding agents writing 4D Blender previsualization scripts and finds that agents routinely collapse tricky camera trajectories toward canonical frontal viewpoints and fail to repair spatial bugs even when shown rendered visual feedback <d-cite key="vibeprevis2026"></d-cite>. An obedient renderer cannot rescue a broken program state $$S$$.

Whenever we inspect a new “code-driven” world model, we apply a simple litmus test: unplug the video renderer. If a runnable, inspectable world still survives with layout, camera paths, and event logic intact, we are looking at a genuine CWM; if nothing runnable remains, code was merely acting as a fancy prompt wrapper.

## 4. G-Buffer Neural Rendering (DLSS)
{: #4-g-buffer-neural-rendering-dlss }

Real-time game engines have already operated for years in the space between coarse CWM proxies and pure deterministic path tracing. Instead of shipping a bare wireframe to a generative video backbone, a game engine emits **authoritative G-buffers** (exact depth, surface normals, albedo, roughness, motion vectors, and sparse noisy path-traced rays) and hands a narrow neural network only denoising, supersampling, and temporal frame synthesis.

NVIDIA’s DLSS pipeline makes that narrower budget explicit. At frame $$t$$, DLSS Super Resolution maps a low-resolution engine render and auxiliary G-buffer channels $$I^{\downarrow}_t$$, per-pixel engine motion vectors $$M_t$$ from frame $$t - 1$$ to $$t$$, and the recurrent temporal history buffer $$H_{t-1}$$ through a neural reconstructor $$f_\phi$$ to predict the high-resolution frame $$\hat{I}_t$$ <d-cite key="liu2020dlss"></d-cite>:

<div class="eq-box l-body" markdown="1">

$$
\hat{I}_t = f_\phi\big(I^{\downarrow}_t,\, M_t,\, H_{t-1}\big).
$$

</div>

**DLSS 4** moves both Super Resolution and Ray Reconstruction onto real-time transformer architectures paired with Multi Frame Generation <d-cite key="nvidia2025dlss4"></d-cite>. Figure 15 illustrates what this narrow neural budget buys on real engine frames: on the left, sparse noisy path-traced rays already lock every concrete barrier, curb, pedestrian, vehicle, and wet-road reflection inside the engine’s scene graph; on the right, DLSS 4 Transformer Ray Reconstruction cleans up illumination and specular reflections without shifting a single geometric boundary.

<div class="l-body-outset media-grid-2 media-grid-16x9-cover">
  <div class="media-card">
    <div class="media-label">Sparse path-traced engine input (scene graph and G-buffers authoritative)</div>
    <img src="{{ 'assets/img/2027-04-30-spatial-consistency-pixels-3d-code/dlss4-cp77-noise.jpg' | relative_url }}" alt="Sparse noisy path-traced game engine frame before Ray Reconstruction">
  </div>
  <div class="media-card">
    <div class="media-label">DLSS 4 Transformer Ray Reconstruction (narrow neural budget)</div>
    <img src="{{ 'assets/img/2027-04-30-spatial-consistency-pixels-3d-code/dlss4-cp77-denoised.jpg' | relative_url }}" alt="Denoised frame after NVIDIA DLSS 4 Transformer Ray Reconstruction">
  </div>
</div>
<p class="fig-cap l-body">Figure 15. Engine authority paired with a narrow neural reconstruction budget. Geometric boundaries, vehicles, and reflection targets are fixed by the engine’s scene graph and G-buffers (left); DLSS 4 Transformer Ray Reconstruction denoises sparse ray samples without altering scene layout (right). Source: NVIDIA DLSS 4 <d-cite key="nvidia2025dlss4"></d-cite>.</p>

We can also see where G-buffer rendering meets video diffusion directly. Figure 16 shows **DiffusionRenderer** <d-cite key="liang2025diffusionrenderer"></d-cite>: conditioned on complete engine G-buffers (base color, metallic, roughness, normals, depth) plus an environment map, a video diffusion forward renderer synthesizes view-consistent specular reflections and soft shadows that closely match path-traced ground truth without explicit ray tracing.

<div class="l-body media-single">
  <div class="media-label">DiffusionRenderer: G-buffers + environment map to neural forward render vs. path-traced GT</div>
  <video autoplay loop muted playsinline controls preload="metadata">
    <source src="{{ 'assets/img/2027-04-30-spatial-consistency-pixels-3d-code/diffusionrenderer-gbuffer.mp4' | relative_url }}" type="video/mp4">
  </video>
</div>
<p class="fig-cap l-body">Figure 16. Neural forward rendering conditioned on dense engine G-buffers (base color, metallic, roughness, normals, depth) and an environment map. With complete geometry and material channels supplied by the engine, the neural forward pass synthesizes reflections closely matching path-traced ground truth. Source: DiffusionRenderer <d-cite key="liang2025diffusionrenderer"></d-cite>.</p>

Looking at deterministic shaders, DLSS-style G-buffer renderers, and CWMs side by side reveals that the real dividing line is **interface bandwidth** from the engine to the neural model. Deterministic shaders keep geometry, materials, and light transport wholly in code, paying for it in manual asset cost. Engine-plus-DLSS stacks keep the full scene graph, material buffers, and motion vectors inside the engine and confine neural capacity to denoising and temporal upsampling. CWMs pass only coarse layout, camera pose, and kinematics across the boundary, offloading nearly all surface appearance and illumination onto video diffusion. That bandwidth gap dictates what failure looks like when a moving foreground object uncovers occluded background and motion vectors $$M_t$$ lose valid history: dense depth, normals, and albedo pin a DLSS reconstructor to localized ghosting or shimmer, whereas a CWM without material buffers can silently rewrite objects or drop scripted events.

## 5. Programmatic Graphics Pipelines
{: #5-programmatic-graphics-pipelines }

At the deterministic end of our spectrum, pixels stay inside a graphics engine such as Blender Cycles, Unreal shaders, Three.js, or Manim from start to finish, with zero neural reskinning.

What separates a Code World Model from pure programmatic rendering is inference-time dataflow, not the software tool writing the scene. The exact same Blender script generated by **SceneCraft** <d-cite key="hu2024scenecraft"></d-cite> is a deterministic graphics pipeline when Cycles renders final pixels and becomes a CWM the moment a viewport pass conditions a video diffusion generator. Figure 17 shows an output from **Code2Video**, where an agent compiles a Towers of Hanoi binary-counter explanation directly into executable Manim Python and renders crisp vector animation with no diffusion sampling at all <d-cite key="code2video2025"></d-cite>. Every disk coordinate, bit flip, and move counter is a deterministic function of program state.

<div class="l-body media-single">
  <div class="media-label">Code2Video: programmatic Manim rendering from executable Python</div>
  <video autoplay loop muted playsinline controls preload="metadata">
    <source src="{{ 'assets/img/2027-04-30-spatial-consistency-pixels-3d-code/code2video-manim.mp4' | relative_url }}" type="video/mp4">
  </video>
</div>
<p class="fig-cap l-body">Figure 17. Deterministic programmatic rendering. Executable Python drives Manim geometry, binary counters, and disk transitions directly, ensuring exact reproducibility and zero stochastic drift. Source: Code2Video <d-cite key="code2video2025"></d-cite>.</p>

### Deterministic testing and the asset authoring bottleneck

Keeping rendering deterministic gives us software-style verification tests that pixel generators simply cannot support: metric assertions on doorway widths and object transforms after every edit, navigation-mesh collision checks, closed-loop camera pose identity within numerical tolerance $$\varepsilon > 0$$, and golden-frame hash regressions under fixed seeds. Whenever an application requires auditable invariants or exact reproducibility, executable unit tests enforce them directly.

The obvious catch is asset authoring and look development. Procedural generators like **Infinigen** produce geometrically exact worlds only after heavy hand-engineering of procedural grammars <d-cite key="raistrick2023infinigen"></d-cite>, and **BlenderGym** confirms that LLM graphics agents remain much stronger at coarse graybox placement than at physically based materials and complex lighting <d-cite key="gu2025blendergym,vibeprevis2026"></d-cite>. That cost asymmetry is precisely why hybrid CWMs and G-buffer neural renderers are so compelling: they keep structural state in code while leaning on neural models for surface detail or real-time shading.

## 6. Benchmarks and Failure Modes
{: #6-benchmarks-and-failure-modes }

Across all five paradigms, single-scalar aesthetic leaderboards can hide dramatic geometric failure. **StrideWorld** evaluates **54,600 generated videos across 15 open interactive world models** spanning keyboard, camera-path, and text interfaces <d-cite key="strideworld2026"></d-cite>. In Figure 18a, per-frame image sharpness (MUSIQ) clusters tightly between **68 and 75.5** for nearly every model, yet spatial **Route Composition** swings wildly from **7.6 to 83.1**: DreamX-World posts the second-highest MUSIQ (**74.3**) alongside just **24.2** Composition (**0.5%** near-target routes), and HY-World 1.5 pairs **71.6** MUSIQ with **21.8** Composition. Figure 18b plots geometric deformation relative to a 1.0× rigid 3D reference across all 15 models: even the tightest open models reach **1.6×** deformation (`Lyra 2.0`, `SolarWM`), while popular interactive backbones deform scenes **3.9×–4.0×** (`Matrix-Game 3.0`, `HY-WorldPlay`, `HY-World 2.0`) and up to **7.3×** (`HY-World 1.5`).

<div class="l-body-outset chart-frame">
  <img src="{{ 'assets/img/2027-04-30-spatial-consistency-pixels-3d-code/chart-strideworld-rigidity.svg' | relative_url }}" alt="StrideWorld evaluation across 15 open interactive world models comparing MUSIQ sharpness, route composition, and scene deformation" style="width:100%; height:auto; display:block;">
</div>
<p class="fig-cap l-body">Figure 18. Image quality, route composition, and rigidity on StrideWorld (54,600 videos, 15 models) <d-cite key="strideworld2026"></d-cite>. (a) High per-frame MUSIQ sharpness (71–75) does not predict spatial route composition. (b) Scene deformation relative to a 1.0× rigid reference ranges from 1.6× (Lyra 2.0, SolarWM) to 3.9×–4.0× (Matrix-Game 3.0, HY-World 2.0) and 7.3× (HY-World 1.5).</p>

Pushing trajectories out to multi-minute horizons exposes an even wider split: **WorldProbe** runs closed-loop exploration up to ~180 seconds and shows local frame aesthetics staying flat while long-range spatial memory and world state decay <d-cite key="wang2026worldprobe"></d-cite>.

### Evaluating spatial consistency via loop-closure and intervention probes

To put all five architectures on one formal footing, consider a system $$\mathrm{sys}$$ that emits RGB frames $$I_{1:T}$$ under controls $$a_{1:T}$$ (camera poses, actions, or scene edits) mediated by an explicit or implicit world state $$W_t$$ at step $$t \in \{1, \dots, T\}$$. In pixel models (Section 1), $$W_t$$ stays implicit in weights, KV cache, and retrieved frames, sampling $$I_t \sim p_\theta(I_t \mid I_{<t}, a_{1:t})$$. In 3D-conditioned models (Section 2), $$W_t$$ holds 3D/4D Gaussians $$\mathcal{G}_t$$, a latent 3D cache, or ray-warped tokens, producing $$I_t = \mathrm{Render}(W_t, a_t)$$ or a geometric attention readout. In Code World Models (Section 3), $$W_t$$ is an executable program state $$S_t$$ compiled to a coarse proxy sequence $$P(S_{1:t})$$, rendered causally via $$I_t \sim p_\theta(I_t \mid I_{<t}, y, P(S_{1:t}); \tau_{\mathrm{stop}})$$ (or at clip level). Finally, in engine pipelines with or without DLSS (Sections 4 and 5), $$W_t$$ is a deterministic scene graph $$\Gamma_t$$, rendered through $$I_t = \mathrm{Shader}(\Gamma_t, a_t)$$ and optionally refined by a G-buffer reconstructor $$f_\phi$$.

Any falsifiable claim of spatial consistency asserts an invariant of $$W$$ over an explicit probe distribution $$\mathcal{P}$$ (closed-loop revisits, off-rail camera shifts, discrete object edits, or scripted interactions). Drawing a probe $$\rho \sim \mathcal{P}$$, let $$W_{\mathrm{sys}}(\rho)$$ be the realized post-probe state (or geometric readout) of $$\mathrm{sys}$$, let $$W_{\mathrm{ref}}(\rho)$$ be the expected reference state under $$\rho$$ (the pre-probe state for static revisits and off-rail shifts, or the prescribed target state for scripted edits), and let $$\delta(\cdot, \cdot) \ge 0$$ measure state discrepancy against tolerance $$\varepsilon > 0$$:

<div class="eq-box l-body" markdown="1">

$$
\begin{gathered}
\mathrm{Consistent}(\mathrm{sys},\mathcal{P}) \\
\iff \mathbb{E}_{\rho\sim\mathcal{P}}\Big[\delta\big(W_{\mathrm{sys}}(\rho),\, W_{\mathrm{ref}}(\rho)\big)\Big] \le \varepsilon.
\end{gathered}
$$

</div>

The single most common evaluation mistake we see in world-model papers is testing a weak proxy (VBench aesthetics, MUSIQ sharpness, on-rail PSNR, or short-horizon `Act%`) while claiming invariance under a much stronger probe $$\mathcal{P}$$. Covering the full trade-off takes a small, targeted battery of suites: VBench-2.0 and PhyGenBench for appearance and physical commonsense <d-cite key="huang2025vbench2,meng2025phygenbench"></d-cite>; CohereBench, StrideWorld, and WorldProbe for closed-loop revisit recall and scene rigidity <d-cite key="xiao2026cohereworld,strideworld2026,wang2026worldprobe"></d-cite>; appearance-stripped geometry error such as Bi-FlowGS SfM reprojection and World-R1 reconstruction for 3D hybrids <d-cite key="wang2026biflowgs,wang2026worldr1"></d-cite>; and PROWBench paired with VibePrevisBench and BlenderGym for code-driven pipelines <d-cite key="huang2026prowbench,vibeprevis2026,gu2025blendergym"></d-cite>.

### Five failure signatures we check first

When we read a new world-model paper or inspect demo videos, five recurring failure signatures usually tell us where the state boundary sits before we even reach the appendix. First, high short-horizon `Act%` paired with low revisit fidelity points straight to pixel-space reward imbalance or missing loop-memory constraints (CohereBench, Figure 2) <d-cite key="xiao2026cohereworld"></d-cite>. Second, rising reprojection PSNR accompanied by softer, desaturated textures signals local-only geometric reward hacking without a global perceptual counterweight (LoGo, Figures 4–6) <d-cite key="ma2026logo"></d-cite>. Third, crisp held-out RGB renders from a sparse-view Gaussian hybrid still demand an appearance-stripped geometry check before we rule out geometry cheating (Bi-FlowGS, Figure 10) <d-cite key="wang2026biflowgs"></d-cite>. Fourth, big VBench-2.0 jumps on a proxy-conditioned generator require checking grounded interaction obedience (`gISR`) and colored-box proxy leakage before treating the renderer as an obedient simulator (PROWBench, Figures 13–14) <d-cite key="huang2026prowbench"></d-cite>. Fifth, rock-solid layout that only breaks into localized trailing under fast motion points to a narrow-budget DLSS motion-vector failure under disocclusion rather than CWM-scale scene hallucination (Figure 15) <d-cite key="nvidia2025dlss4"></d-cite>.

## 7. Hybrid Architectures and Open Problems
{: #7-hybrid-architectures-and-open-problems }

In practice, almost no strong system relies on a single pure representation anymore. Instead, engineering teams assign each invariant to the cheapest layer that can enforce it reliably. Pixel-first systems keep an open-world video backbone and inject geometry through segment poses <d-cite key="wang2025camverse"></d-cite>, local-global voxel reprojection <d-cite key="ma2026logo"></d-cite>, closed-loop branch rewards <d-cite key="xiao2026cohereworld"></d-cite>, or online 3DGS critics <d-cite key="wang2026worldr1"></d-cite>. 3D-first hybrids anchor multi-view structure in 3D/4D Gaussians and point caches <d-cite key="ren2025gen3c,zhu2026worldsplat,wang2026biflowgs"></d-cite> or in 3D-attributed latents and ray-warped attention <d-cite key="wang2026lsm,wang2026viewrope"></d-cite>, calling diffusion to complete disocclusions. Code-first hybrids keep editable layouts and kinematics in executable programs compiled to adaptive proxies while delegating surface shading to video diffusion <d-cite key="chen2026cwm,wang2026videocoder,zhang2026matrixgame40"></d-cite>. Finally, engine-first stacks keep full scene-graph and material authority inside a graphics engine and confine neural models to G-buffer denoising, supersampling, and forward shading <d-cite key="nvidia2025dlss4,liang2025diffusionrenderer"></d-cite>.

Figure 19 pulls all five representations together into an interactive trade-off explorer. Adjust the four task-regime sliders (or pick a concrete application preset) to see how architecture fit shifts across our five families, and switch tabs to inspect the exact CohereBench, PROWBench, and StrideWorld numbers side by side.

<div class="l-body-outset widget-frame">
  <iframe class="widget-explorer-iframe" src="{{ '/assets/html/2027-04-30-spatial-consistency-pixels-3d-code/widget-world-substrate-explorer.html' | relative_url }}" title="Interactive Five-Architecture Spatial Consistency Explorer" loading="lazy"></iframe>
</div>
<p class="fig-cap l-body">Figure 19. Interactive explorer comparing task-regime fit across all five architectures (Pixel Video + Geometric RL, Video + 3D Pose Memory, Explicit 3DGS / Point Cache, Code World Model, and G-Buffer Neural Renderer) alongside published CohereBench, PROWBench, and StrideWorld measurements. Click any bar to inspect its state boundary and primary failure mode.</p>

Because popular labels like “interactive world model,” “3D-consistent video,” or “neural rendering” span multiple layers of this diagram, choosing an architecture starts by writing down which invariants your application cannot afford to lose. Suppose we need user-editable room layouts, rich open-world appearance without hiring a full 3D art team, and reliable closed-loop revisits. Editable layouts rule out pure pixel models, lacking manual assets makes pure programmatic rendering prohibitive, and closed-loop revisits demand persistent state outside a sliding context window. Those requirements steer us directly toward a Code World Model paired with PROWBench obedience checks and loop probes, or toward a graphics engine with DLSS whenever production assets already exist and localized motion-vector ghosting is preferable to an execution–rendering obedience gap.

Looking ahead, six concrete technical problems feel most worth working on across these boundaries. On the pixel side, we still need non-hackable geometric RL critics whose optima exclude blur and desaturation shortcuts without brittle manual schedule interleaving <d-cite key="ma2026logo"></d-cite>. Across 3D hybrids, reporting appearance-stripped surface or SfM-reprojection error alongside held-out RGB PSNR should become standard practice so geometry cheating cannot slip past evaluation <d-cite key="wang2026biflowgs"></d-cite>, and 3D-attributed latent caches and ray-aware attention need clean ways to track persistent off-screen object motion rather than assuming static scenes <d-cite key="wang2026lsm,wang2026viewrope,outofsight2026"></d-cite>. Inside Code World Models, three bottlenecks stand out together: learning proxy detail $$P(S)$$ and conditioning cutoffs $$\tau_{\mathrm{stop}}$$ adaptively per task instead of hard-coding gray-clay heuristics <d-cite key="liang2026codevideomodel,ji2026codadavinci"></d-cite>, lifting grounded interaction obedience (`gISR`) on 30-second rollouts far past the current ~0.15 ceiling without leaking colored proxy boxes into rendered frames <d-cite key="huang2026prowbench"></d-cite>, and fixing viewpoint collapse and spatial debugging blind spots inside coding agents so executable state $$S$$ stops capping downstream rendering quality <d-cite key="vibeprevis2026,gu2025blendergym"></d-cite>.

Across pixels, 3D geometry, and executable code, spatial consistency is never a free byproduct of scaling visual fidelity. It holds wherever a system maintains explicit authority over world state, and it fractures right at the boundary where that authority is handed off.

<script>
(function() {
  function fitIframe(ifr) {
    try {
      var doc = ifr.contentDocument || ifr.contentWindow.document;
      if (!doc || !doc.body) return;
      var target = doc.querySelector('.wrap') || doc.body;
      var cs = doc.defaultView.getComputedStyle(doc.body);
      var pad = (parseFloat(cs.paddingTop) || 0) + (parseFloat(cs.paddingBottom) || 0);
      var h = Math.ceil(target.getBoundingClientRect().height + pad) + 4;
      if (h > 200) ifr.style.height = h + 'px';
    } catch (e) {}
  }
  function bindIframe(ifr) {
    var attach = function() {
      fitIframe(ifr);
      try {
        var doc = ifr.contentDocument || ifr.contentWindow.document;
        var target = doc && (doc.querySelector('.wrap') || doc.body);
        if (target && typeof ResizeObserver !== 'undefined') {
          new ResizeObserver(function() { fitIframe(ifr); }).observe(target);
        }
      } catch (e) {}
    };
    ifr.addEventListener('load', attach);
    if (ifr.contentDocument && ifr.contentDocument.readyState === 'complete') attach();
  }
  document.querySelectorAll('.widget-frame iframe').forEach(bindIframe);
  window.addEventListener('resize', function() {
    document.querySelectorAll('.widget-frame iframe').forEach(fitIframe);
  });
})();
</script>
