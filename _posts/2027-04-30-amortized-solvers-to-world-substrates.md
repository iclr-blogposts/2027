---
layout: distill
title: "From Amortized Solvers to World Substrates: Feed-Forward 3D Models"
description: "Feed-forward 3D networks have moved from calibrated sparse-view novel-view regressors to multi-view geometry transformers that predict cameras, depth, pointmaps, and Gaussians in a single pass. Sub-second inference alone does not produce a general 3D foundation model: current architectures still struggle with pixel-bound memory growth on long streams, conditional-mean blur under occlusion, and mismatches between rendering primitives, programmatic CAD structure, and simulation-ready meshes. Tracing feed-forward systems across geometry estimation, scene representations, programmatic reconstruction, streaming memory, 4D tracking, and robotic control shows where view-synthesis metrics miss deployment failures and how feed-forward 3D backbones are combining with generative priors."
date: 2027-04-30
future: true
htmlwidgets: true

authors:
  - name: Anonymous

bibliography: 2027-04-30-amortized-solvers-to-world-substrates.bib

toc:
  - name: "1. Fast Inference vs. General-Purpose 3D Models"
  - name: "2. Four Generations of Feed-Forward 3D"
  - name: "3. Scene Representations and Programmatic Reconstruction"
  - name: "4. Open Bottlenecks: Memory, Occlusion, and 4D Dynamics"
  - name: "5. Downstream Evaluation Beyond PSNR and Chamfer"
  - name: "6. Outlook and Open Problems"

_styles: >
  .cad-fig {
    margin: 1.9rem 0;
  }
  .cad-fig img {
    width: 100%;
    height: auto;
    display: block;
    border-radius: 6px;
    border: 1px solid rgba(148, 163, 184, 0.28);
    background: #ffffff;
  }
  .cad-fig img.chart-svg {
    width: 100%;
    height: auto;
    display: block;
    padding: 0.4rem;
    box-sizing: border-box;
    background: #ffffff;
  }
  .cad-fig figcaption {
    font-size: 0.86rem;
    line-height: 1.54;
    color: #475569;
    margin-top: 0.65rem;
  }
  .cad-fig figcaption strong {
    color: #0f172a;
  }
  d-article aside.l-gutter {
    color: #475569;
  }
  d-article aside.l-gutter strong {
    color: #0f172a;
  }
  .widget-frame {
    width: 100%;
    display: block;
    border: 1px solid rgba(148, 163, 184, 0.35);
    border-radius: 6px;
    background: #ffffff;
  }
  .widget-frame-scaling {
    height: 740px;
  }
  .widget-frame-occlusion {
    height: 730px;
  }
  @media (max-width: 720px) {
    .widget-frame-scaling {
      height: 1360px;
    }
    .widget-frame-occlusion {
      height: 1290px;
    }
  }
  .media-grid-2 {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
    width: 100%;
    align-items: stretch;
  }
  .media-grid-3 {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 12px;
    width: 100%;
    align-items: stretch;
  }
  @media (max-width: 720px) {
    .media-grid-2,
    .media-grid-3 {
      grid-template-columns: 1fr;
    }
  }
  .media-tile {
    min-width: 0;
    display: flex;
    flex-direction: column;
    background: var(--global-card-bg-color, #f8fafc);
    border: 1px solid rgba(148, 163, 184, 0.3);
    border-radius: 8px;
    overflow: hidden;
  }
  .media-tile video,
  .media-tile img {
    width: 100%;
    height: auto;
    display: block;
    border: 0;
    border-radius: 0;
    background: #0f172a;
  }
  .media-tile img {
    background: #ffffff;
  }
  .media-grid-2 .media-tile video,
  .media-grid-3 .media-tile video {
    aspect-ratio: 16 / 9;
    object-fit: contain;
    background: #0f172a;
  }
  .media-grid-2 .media-tile img {
    aspect-ratio: 16 / 10;
    object-fit: contain;
    background: #ffffff;
  }
  .media-label {
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: 0.75rem;
    line-height: 1.4;
    padding: 0.5rem 0.7rem;
    flex: 1 0 auto;
    color: var(--global-text-color, #1e293b);
    border-top: 1px solid rgba(148, 163, 184, 0.24);
  }
  .media-label strong {
    color: #0f766e;
  }
  .cad-eq {
    background: rgba(15, 23, 42, 0.035);
    border-left: 3px solid #2563eb;
    border-radius: 0 6px 6px 0;
    padding: 0.72rem 1rem;
    margin: 1.15rem 0;
    overflow-x: auto;
  }
  html[data-theme="dark"] .media-label strong {
    color: #2dd4bf;
  }
  html[data-theme="dark"] .media-tile {
    background: rgba(30, 41, 59, 0.58);
    border-color: rgba(148, 163, 184, 0.28);
  }
  html[data-theme="dark"] .media-label {
    color: #e2e8f0;
  }
  html[data-theme="dark"] .cad-eq {
    background: rgba(30, 41, 59, 0.48);
    border-left-color: #60a5fa;
  }
  html[data-theme="dark"] .cad-fig figcaption {
    color: #cbd5e1;
  }
  html[data-theme="dark"] .cad-fig figcaption strong {
    color: #f1f5f9;
  }
  html[data-theme="dark"] d-article aside.l-gutter {
    color: #cbd5e1;
  }
  html[data-theme="dark"] d-article aside.l-gutter strong {
    color: #f1f5f9;
  }
---

## 1. Fast Inference vs. General-Purpose 3D Models

Watch the three clips in Figure 1 side by side. On the left, **MVSplat** takes two calibrated photographs of an apartment living room and emits 200,000 renderable 3D Gaussians in 44 milliseconds, scoring 26.39 dB PSNR on RealEstate10K <d-cite key="chen2024mvsplat"></d-cite>. In the center, **VGGT** ingests an uncalibrated stack of photographs and jointly predicts cameras, metric depth, dense pointmaps, and 3D tracks in under a second <d-cite key="wang2025vggt"></d-cite>. On the right, **TRELLIS.2** decodes sparse 3D latents straight into a hard-surface PBR mesh with open internal geometry <d-cite key="xiang2026trellis2"></d-cite>.

<figure class="l-page cad-fig">
  <div class="media-grid-3">
    <div class="media-tile">
      <video autoplay loop muted playsinline controls preload="metadata">
        <source src="{{ 'assets/img/2027-04-30-amortized-solvers-to-world-substrates/demo-mvsplat.mp4' | relative_url }}" type="video/mp4">
      </video>
      <div class="media-label"><strong>Gen 1 · MVSplat</strong> <d-cite key="chen2024mvsplat"></d-cite>: calibrated sparse-view cost volume to pixel-aligned 3DGS (44 ms, 12M params).</div>
    </div>
    <div class="media-tile">
      <video autoplay loop muted playsinline controls preload="metadata">
        <source src="{{ 'assets/img/2027-04-30-amortized-solvers-to-world-substrates/demo-vggt.mp4' | relative_url }}" type="video/mp4">
      </video>
      <div class="media-label"><strong>Gen 2 · VGGT</strong> <d-cite key="wang2025vggt"></d-cite>: uncalibrated 1.2B geometry transformer predicting cameras, depth, and pointmaps in &lt;1 s.</div>
    </div>
    <div class="media-tile">
      <video autoplay loop muted playsinline controls preload="metadata">
        <source src="{{ 'assets/img/2027-04-30-amortized-solvers-to-world-substrates/demo-trellis2.mp4' | relative_url }}" type="video/mp4">
      </video>
      <div class="media-label"><strong>Gen 4 · TRELLIS.2</strong> <d-cite key="xiang2026trellis2"></d-cite>: native O-Voxel sparse 3D latents decoding simulation-ready hard-surface PBR meshes.</div>
    </div>
  </div>
  <figcaption><strong>Figure 1. Three feed-forward 3D inference regimes.</strong> Left: calibrated sparse-view rendering (MVSplat, project demo). Center: uncalibrated multi-view geometric reconstruction (VGGT, Colosseum demo). Right: native 3D latent synthesis of hard-surface PBR meshes (TRELLIS.2, O-Voxel project demo).</figcaption>
</figure>

It is tempting to look at a 44 ms living-room demo and conclude that 3D reconstruction has become a solved feed-forward primitive. In practice, we keep running into the exact opposite experience the moment we push these checkpoints outside their two-view or short-clip test harness. Give a strong pixel-aligned Gaussian regressor three times as many calibrated views (36 instead of 12) and its memory triples while its novel-view PSNR actually *drops* by 2.51 dB <d-cite key="itkin2026globalsplat"></d-cite>. Step a test camera off the capture path and translucent splats detach into mid-air <d-cite key="shi2026pmloss"></d-cite>. Stream 9,500 frames down a building corridor and dense global attention exhausts an 80 GB GPU, while constant-memory recurrent models drift until Chamfer Distance worsens by 16×–29× <d-cite key="yuan2026infinitevggt"></d-cite>. Hand the resulting point cloud to a rigid-body physics simulator and there is still no contact surface until an offline mesher runs <d-cite key="wang2026trisplat"></d-cite>.

We wrote this post because the umbrella phrase "feed-forward 3D" conflates two very different regimes: narrow **amortized solvers** that memorize shortcuts for a fixed capture setup, and general **world substrates** that can serve rendering, physics, programmatic editing, and embodied control from a persistent 3D state.

To make that split concrete, it helps to write down the inverse problem that per-scene neural reconstruction originally solved. Given $$N$$ RGB images $$\mathcal{I} = \{I_i\}_{i=1}^N$$ (each $$I_i \in \mathbb{R}^{H \times W \times 3}$$) and camera parameters $$\mathcal{C} = \{(\mathbf{K}_i, \mathbf{R}_i, \mathbf{t}_i)\}_{i=1}^N$$ (typically estimated upstream by incremental Structure-from-Motion such as **COLMAP** <d-cite key="schonberger2016colmap"></d-cite>, with intrinsics $$\mathbf{K}_i \in \mathbb{R}^{3 \times 3}$$ and camera-to-world pose $$(\mathbf{R}_i, \mathbf{t}_i) \in \mathrm{SE}(3)$$), neural radiance fields (**NeRF** <d-cite key="mildenhall2020nerf"></d-cite>) and per-scene **3D Gaussian Splatting (3DGS)** <d-cite key="kerbl20233dgs"></d-cite> optimize a scene-specific parameter vector $$\theta$$ through a differentiable renderer $$\mathcal{R}$$:

<div class="cad-eq">
$$
\theta^\star(\mathcal{I}, \mathcal{C}) \;=\; \arg\min_{\theta} \sum_{i=1}^{N} \mathcal{L}_{\text{photo}}\!\Big(\mathcal{R}(G_\theta;\, \mathbf{K}_i, \mathbf{R}_i, \mathbf{t}_i),\, I_i\Big) \;+\; \lambda\,\mathcal{L}_{\text{reg}}(G_\theta),
$$
</div>

where $$G_\theta$$ is the parameterized 3D scene, $$\theta^\star(\mathcal{I}, \mathcal{C})$$ is its per-scene optimum, $$\mathcal{L}_{\text{photo}}$$ penalizes photometric mismatch against $$I_i$$, and $$\mathcal{L}_{\text{reg}}(G_\theta)$$ applies geometric or opacity regularization weighted by $$\lambda \ge 0$$. Per-scene optimization delivers sharp geometry on dense calibrated captures, but costs minutes to hours of gradient descent per scene and shares zero prior knowledge across environments.

Early feed-forward 3D networks replaced that inner loop with a pretrained mapping $$f_\phi : (\mathcal{I}, \mathcal{C}) \mapsto G_{\hat{\theta}}$$ whose cross-scene weights $$\phi$$ predict scene parameters $$\hat{\theta}$$ in one pass. Statistically, this is amortized optimization. Amortization cuts runtime by three to four orders of magnitude, yet binds the model to every assumption baked into training: known poses, narrow sparse-view baselines, static scenes, a privileged first frame defining the origin, and a 1-to-1 link from every input pixel to an emitted 3D primitive.

<aside class="l-gutter">
  <strong>Working lens.</strong> Throughout this post, we treat feed-forward 3D progress as a sequence of <em>decouplings</em>: first freeing inputs from COLMAP, then freeing frame ordering and memory from fixed batches, and finally freeing 3D outputs from a 1-to-1 pixel grid.
</aside>

Looking across recent architectures, we see three decouplings doing almost all the real heavy lifting. First, **input decoupling** dropped extrinsic poses <d-cite key="wang2024dust3r,ye2025noposplat"></d-cite>, then dropped intrinsics <d-cite key="wang2025vggt,jiang2025anysplat"></d-cite>, and converged on optional-prior conditioning so one checkpoint runs on raw RGB yet still ingests poses, intrinsics, or sparse depth whenever a sensor provides them <d-cite key="keetha2025mapanything,liu2025worldmirror,lin2026da3"></d-cite>. Second, **frame and order decoupling** removed reference-frame privilege for unordered image sets via permutation-equivariant transformers <d-cite key="wang2026pi3"></d-cite>, while bounded caches, online test-time fast weights, and SLAM-style graph backends began replacing quadratic offline batches on long streams <d-cite key="wang2025cut3r,chen2026lingbotmap,xu2026vggtlongpp"></d-cite>. Third, **output decoupling** broke the 1-to-1 tie between image pixels and emitted primitives so a compact spatial state can feed task-specific decoders: lightweight Gaussians for real-time rendering <d-cite key="wang2025zpressor,wang2026volsplat,itkin2026globalsplat"></d-cite>, O-Voxels, oriented triangles, or executable Blender/CAD code for physics and editing <d-cite key="xiang2026trellis2,wang2026trisplat,dai2025meshcoder"></d-cite>, continuous trajectory fields for 4D motion <d-cite key="liu2025traceanything,zhang2025d4rt"></d-cite>, and future-3D states for robotic control <d-cite key="xera2026e05"></d-cite>.

Even after these three decouplings, three stubborn walls remain. Dense global attention over visual patch tokens scales quadratically even though up to 94% of attention entries are redundant on long sequences <d-cite key="shen2026fastvggt,saxena2026zebra3d"></d-cite>, while 1D streaming caches still drift on physical loops <d-cite key="yuan2026infinitevggt,xu2026vggtlongpp"></d-cite>. Behind occluders, where the conditional posterior $$p(Y \mid \mathcal{I})$$ is multimodal, deterministic $$L_2$$ regression averages competing surfaces into blurry mid-air geometry or cross-frame flicker <d-cite key="zheng2026prism,jin2025lvsm"></d-cite>. And dynamic 4D reconstruction remains starved of metric real-world supervision <d-cite key="zhang2025monst3r,liu2025traceanything,zhang2025d4rt"></d-cite>. In the sections that follow, we trace how the field arrived here, analyze the mechanics behind each bottleneck, build two interactive diagnostics to make scaling and occlusion failure tangible, and examine what downstream benchmarks actually separate demos from deployable 3D backbones.

---

## 2. Four Generations of Feed-Forward 3D

To keep track of how quickly assumptions shifted, we find it useful to organize feed-forward 3D systems into four generations, each defined by the bottleneck it removed from the previous wave.

### 2.1 Generation 1: Amortized View-Synthesis Solvers

Generation 1 proved that cross-scene pretraining could replace minutes of per-scene radiance optimization with a sub-second forward pass. At the object level, **LRM** trained a 500M-parameter image-to-triplane transformer on roughly one million objects, showing that combining synthetic (Objaverse) and real (MVImgNet) data lifts unseen-object PSNR to 19.0 dB over either source alone (15.5 dB and 17.5 dB) <d-cite key="hong2024lrm"></d-cite>. Volumetric ray marching over triplanes remained too slow for unconstrained indoor and outdoor scenes, however, which pushed scene-level synthesis toward rasterizable 3D Gaussians.

**pixelSplat** established the standard calibrated-pair 3DGS recipe: cross-view epipolar attention followed by probabilistic per-pixel depth sampling and unprojection <d-cite key="charatan2024pixelsplat"></d-cite>. At 125.4M parameters, it reached 25.89–26.09 dB PSNR on RealEstate10K and 28.14–28.27 dB on ACID in 0.102 s, though epipolar attention was memory-heavy and overlapping views were never deduplicated. **MVSplat** swapped epipolar attention for plane-sweeping cost volumes, shrinking model size $$10\times$$ to 12.0M parameters, cutting latency to 44 ms (22 FPS), and reaching 26.39 dB PSNR on RealEstate10K <d-cite key="chen2024mvsplat"></d-cite><d-footnote>Plane-sweeping cost volumes score patch correspondence along epipolar depth hypotheses under a Lambertian photo-consistency assumption; specular reflections and glass violate photo-consistency, creating depth holes that unproject into misaligned floating splats.</d-footnote>. What we find most instructive about **GS-LRM** and **DepthSplat** is how they pull that recipe in opposite directions: GS-LRM showed that a 300M-parameter self-attention transformer over pose-embedded patches can skip explicit cost volumes entirely (~0.23 s on an A100) <d-cite key="zhang2024gslrm"></d-cite>, whereas DepthSplat fused pretrained monocular depth features into multi-view cost volumes, reconstructing 12 views at $$512 \times 960$$ in 0.6 s while showing that photometric 3DGS supervision sharpens depth estimation <d-cite key="xu2025depthsplat"></d-cite>.

Late Generation 1 models probed both boundaries of this paradigm, and in our view they exposed its ceiling. On one side, **LVSM** dropped explicit 3D primitives altogether, mapping posed image patches and target Plücker rays straight to RGB via attention and reaching 28.65 dB PSNR on 12-view RealEstate10K <d-cite key="jin2025lvsm"></d-cite>. Giving up explicit 3D removed blurred splats in disoccluded regions, but left us with no persistent geometry and noticeable high-frequency flicker across views. On the opposite side, pose-free Gaussian regressors cut the upstream COLMAP cord: **NoPoSplat** dropped extrinsics in camera 0's frame given known intrinsics $$\{\mathbf{K}_i\}_{i=1}^N$$ <d-cite key="ye2025noposplat"></d-cite>, and **AnySplat** predicted intrinsics, extrinsics, and Gaussians jointly from unconstrained photos using geometry-transformer features <d-cite key="jiang2025anysplat"></d-cite>. Even so, these models kept per-pixel primitive emission, ballooning to 3.31M Gaussians by 36 views. In Figure 2, we contrast Generation 1 calibrated view synthesis in DepthSplat against the uncalibrated geometry backbones of Generation 2.

<figure class="l-body-outset cad-fig">
  <div class="media-grid-2">
    <div class="media-tile">
      <video autoplay loop muted playsinline controls preload="metadata">
        <source src="{{ 'assets/img/2027-04-30-amortized-solvers-to-world-substrates/demo-depthsplat.mp4' | relative_url }}" type="video/mp4">
      </video>
      <div class="media-label"><strong>Gen 1 · DepthSplat</strong> <d-cite key="xu2025depthsplat"></d-cite>: calibrated cost-volume + monocular-depth 3DGS synthesis on RealEstate10K.</div>
    </div>
    <div class="media-tile">
      <video autoplay loop muted playsinline controls preload="metadata">
        <source src="{{ 'assets/img/2027-04-30-amortized-solvers-to-world-substrates/demo-da3.mp4' | relative_url }}" type="video/mp4">
      </video>
      <div class="media-label"><strong>Gen 2 · Depth Anything 3</strong> <d-cite key="lin2026da3"></d-cite>: single plain ViT inferring uncalibrated multi-room geometry and camera trajectory.</div>
    </div>
  </div>
  <figcaption><strong>Figure 2. Comparison of Generation 1 and Generation 2 inference.</strong> Generation 1 models such as DepthSplat synthesize novel views from calibrated inputs (left, RealEstate10K project demo), whereas Generation 2 backbones such as Depth Anything 3 regress unified depth-ray geometry and camera poses from uncalibrated image streams (right, project demo).</figcaption>
</figure>

### 2.2 Generation 2: Generalist Geometry Transformers

Generation 2 folded classical multi-view geometry (monocular depth, stereo matching, relative pose, Structure-from-Motion, and dense triangulation) into a single regression objective. **DUSt3R** sparked this shift by training a 571M-parameter ViT encoder and cross-attention decoders to map an uncalibrated pair $$(I_1, I_2)$$ to dense 3D pointmaps $$\hat{\mathbf{X}}_1^1, \hat{\mathbf{X}}_2^1 \in \mathbb{R}^{H \times W \times 3}$$ expressed in camera 1's coordinate frame, supervised against ground-truth pointmaps $$\mathbf{X}_1^1, \mathbf{X}_2^1$$ via a scale-normalized confidence loss <d-cite key="wang2024dust3r"></d-cite>:

<div class="cad-eq">
$$
\mathcal{L}_{\text{conf}} \;=\; \sum_{i \in \{1,2\}} \sum_{\mathbf{u} \in \Omega_i} \left( C_i(\mathbf{u})\,\left\|\frac{1}{z}\,\hat{\mathbf{X}}_i^1(\mathbf{u}) - \frac{1}{\bar{z}}\,\mathbf{X}_i^1(\mathbf{u})\right\|_2 \;-\; \beta \log C_i(\mathbf{u}) \right),
$$
</div>

where $$\Omega_i$$ is the set of valid 2D pixel coordinates $$\mathbf{u} = (u, v)$$ in view $$i$$, $$z$$ and $$\bar{z}$$ are the mean Euclidean distances of valid predicted and ground-truth 3D points to the origin that normalize projective scale<d-footnote>Scale normalization by \(z\) and \(\bar{z}\) resolves projective ambiguity on uncalibrated SfM corpora such as MegaDepth or Co3Dv2, whereas metric training splits omit normalization so the model recovers absolute scale when intrinsics or metric priors permit.</d-footnote>, $$C_i(\mathbf{u}) > 1$$ is the predicted per-pixel confidence (parameterized as $$1 + \exp(\cdot)$$) that down-weights sky and depth discontinuities, and $$\beta > 0$$ weights the confidence regularizer. **MASt3R** added dense 3D-grounded local descriptors (689M parameters) to strengthen wide-baseline matching <d-cite key="leroy2024mast3r"></d-cite>. Because both models processed image pairs, reconstructing $$N$$ views still required $$O(N^2)$$ forward passes and slow global alignment (~1 FPS, running out of A100 memory near 48 views).

Parallel multi-view transformers eliminated pairwise post-alignment. **Fast3R** ran global self-attention across 1,000+ images in parallel at **65.8 FPS** on KITTI, trading off depth sharpness (Sintel AbsRel 0.638 vs. VGGT's 0.299) <d-cite key="yang2025fast3r"></d-cite>. **VGGT** trained a 1.2B-parameter transformer with $$L = 24$$ blocks alternating frame-wise and global cross-view self-attention across 17+ 3D datasets, jointly predicting cameras, depth, world pointmaps, and 3D tracks in under one second and reaching **88.2 AUC@30 on CO3Dv2 without bundle adjustment** <d-cite key="wang2025vggt"></d-cite>. When we run VGGT on real handheld captures, though, we still hit three familiar walls: it stays anchored to a privileged frame-0 coordinate origin, degrades under non-rigid motion or non-pinhole lenses, and runs into quadratic $$O(N^2)$$ memory past ~100 views.

Three design refinements quickly pushed past those constraints. First, anchoring world coordinates to frame 0 breaks whenever frame 0 is motion-blurred or weakly overlapping; **$$\pi^3$$** (959M parameters) stripped out frame-order positional embeddings and the reference-camera token so that for any permutation $$\sigma \in \mathfrak{S}_N$$, $$f(I_{\sigma(1)}, \dots, I_{\sigma(N)}) = \sigma\big(f(I_1, \dots, I_N)\big)$$ <d-cite key="wang2026pi3"></d-cite>. Predicting camera poses and scale-invariant local pointmaps up to a shared global similarity transform ($$\mathrm{Sim}(3)$$) raised throughput to **57.4 FPS on KITTI** (vs. VGGT's 43.2 FPS) and reduced video depth error on Sintel (0.233 AbsRel), Bonn (0.049), and KITTI (0.038).

Second, robots and AR headsets rarely operate completely blind: in practice, we often have partial calibration, wheel odometry, or sparse LiDAR depth sitting right on the bus. **MapAnything** factorizes each view's metric world-frame pointmap $$\mathbf{X}_i(\mathbf{u}) \in \mathbb{R}^3$$ into camera-local unit ray directions $$\mathbf{r}_i^{\text{cam}}(\mathbf{u}) \in \mathbb{S}^2$$, up-to-scale local ray depth $$D_i(\mathbf{u}) > 0$$, up-to-scale camera-to-world pose $$(\mathbf{R}_i, \mathbf{t}_i) \in \mathrm{SE}(3)$$, and a global metric scale factor $$s \in \mathbb{R}_+$$:

<div class="cad-eq">
$$
\mathbf{X}_i(\mathbf{u}) \;=\; s \cdot \Big( \mathbf{R}_i \,\big(D_i(\mathbf{u})\,\mathbf{r}_i^{\text{cam}}(\mathbf{u})\big) \;+\; \mathbf{t}_i \Big),
$$
</div>

letting any subset of known intrinsics, poses, depth, or scale condition one checkpoint across 12+ geometric tasks (Figure 3) <d-cite key="keetha2025mapanything"></d-cite>. **WorldMirror** extended optional-prior prompting to joint prediction of point clouds, depth, cameras, normals, and 3D Gaussians in one pass <d-cite key="liu2025worldmirror"></d-cite>.

Third, **Depth Anything 3 (DA3)** challenged the assumption that multi-view geometry requires custom alternating-attention architectures at all <d-cite key="lin2026da3"></d-cite>. What surprised us most in DA3's ablation tables is how far a single vanilla DINOv2 ViT goes once trained via teacher-student distillation on a unified depth-ray target over public datasets: **DA3-Large (0.36B)** beats **1.19B VGGT** by +7.8 mean unposed F1 (64.9% vs. 57.1%) with $$3.3\times$$ fewer parameters, and **DA3-Giant (1.10B)** reaches 94.3% mean AUC@30 and 73.7% mean F1 (Figure 4)<d-footnote>Across the five-dataset pose suite in DA3 Table 2 (HiRoom, ETH3D, DTU, 7-Scenes, ScanNet++), DA3-Giant averages 94.3% AUC@30 versus VGGT's 89.7% and improves fine-threshold AUC@3 by 35.7% on average, while also supporting a plug-and-play GS-DPT Gaussian rendering branch.</d-footnote>.

<figure class="l-body cad-fig">
  <div class="media-tile">
    <video autoplay loop muted playsinline controls preload="metadata">
      <source src="{{ 'assets/img/2027-04-30-amortized-solvers-to-world-substrates/demo-mapanything.mp4' | relative_url }}" type="video/mp4">
    </video>
    <div class="media-label"><strong>MapAnything</strong> <d-cite key="keetha2025mapanything"></d-cite>: factorized metric 3D reconstruction from aerial video with optional prior conditioning.</div>
  </div>
  <figcaption><strong>Figure 3. Factorized ray-depth-pose-scale reconstruction in MapAnything.</strong> Separating global metric scale \(s\) from local rays and depth allows the same model to run on raw RGB video or incorporate sensor intrinsics, odometry, and sparse depth when available (project demo).</figcaption>
</figure>

<figure class="l-body-outset cad-fig">
  <img class="chart-svg" src="{{ 'assets/img/2027-04-30-amortized-solvers-to-world-substrates/chart-02-geometry-pose-progression.svg' | relative_url }}" alt="Two-panel plot of multi-view camera pose AUC@30 and unposed 3D reconstruction F1 across DUSt3R, Fast3R, MapAnything, VGGT, pi3, DA3-Large, and DA3-Giant" loading="lazy">
  <figcaption><strong>Figure 4. Pose and unposed geometry progression across Generation 2 models (Depth Anything 3 Tables 2 and 3 <d-cite key="lin2026da3"></d-cite>).</strong> (a) Camera pose AUC@30 on HiRoom, ETH3D, ScanNet++, and the 5-dataset mean (including DTU and 7-Scenes). (b) Mean unposed 3D reconstruction F1 across HiRoom, ETH3D, 7-Scenes, and ScanNet++. With a plain ViT and depth-ray objective, 0.36B DA3-Large surpasses 1.19B VGGT by 7.8 F1 points.</figcaption>
</figure>

### 2.3 Generations 3 and 4: Streaming Inference and Generative Convergence

Once Generation 2 made static 30-view geometry routine, **Generation 3** attacked **1,000–10,000-frame scaling** and **dynamic 4D scenes**. To break pixel-aligned Gaussian bloat, **ZPressor**, **PM-Loss**, **VolSplat**, and **GlobalSplat** decoupled primitive count and depth geometry from raw frame count <d-cite key="wang2025zpressor,wang2026volsplat,itkin2026globalsplat"></d-cite>. On the attention side, **FastVGGT** and **Zebra3D** exploited deep-layer token sparsity for 4×–7.1× speedups at 1,000+ views <d-cite key="shen2026fastvggt,saxena2026zebra3d"></d-cite>. For causal video streams, causal KV-caches (**StreamVGGT** <d-cite key="zhuo2025streamvggt"></d-cite>), recurrent and test-time fast-weight states (**CUT3R**, **TTT3R**, **LaCT**, **tttLRM** <d-cite key="wang2025cut3r,chen2025ttt3r,zhang2025lact"></d-cite>), bounded SLAM-style caches (**InfiniteVGGT**, **LingBot-Map** <d-cite key="yuan2026infinitevggt,chen2026lingbotmap"></d-cite>), and neural frontends coupled to explicit $$\mathrm{Sim}(3)$$ scale-graph backends (**VGGT-Long**, **VGGT-Long++** <d-cite key="deng2025vggtlong,xu2026vggtlongpp"></d-cite>) each traded off memory, speed, and loop accuracy. In parallel, dynamic 4D moved from per-frame pointmaps (**MonST3R**, **Easi3R** <d-cite key="zhang2025monst3r,chen2025easi3r"></d-cite>) toward joint tracking (**St4RTrack** <d-cite key="feng2025st4rtrack"></d-cite>), continuous B-spline trajectory fields (**Trace Anything** <d-cite key="liu2025traceanything"></d-cite>), and linear-cost spacetime queries (**D4RT** <d-cite key="zhang2025d4rt"></d-cite>).

**Generation 4** is where deterministic reconstruction meets native 3D generation, executable CAD synthesis, and embodied control. Sparse 3D latents (**TRELLIS.2** O-Voxels, **ZipTok3D** <d-cite key="xiang2026trellis2,lin2027ziptok3d"></d-cite>) and oriented scene triangles (**TriSplat** <d-cite key="wang2026trisplat"></d-cite>) target simulation-ready meshes directly, while **Aether** and the frozen-token flow matcher **DensiTok** pair deterministic geometry with generative occlusion completion <d-cite key="zhu2025aether,lee2026densitok"></d-cite>. Most tellingly for downstream utility, **E0.5** placed a 3D foundation backbone directly inside a world-action model predicting future 3D geometry alongside control actions, reaching **79.90% randomized OOD manipulation success** on RoboTwin where a video-backbone baseline scored 1.92% <d-cite key="xera2026e05,mu2025robotwin"></d-cite>.

---

## 3. Scene Representations and Programmatic Reconstruction

When we evaluate a new feed-forward 3D paper, the first question we ask is rarely "what is its 2-view PSNR?" It is "what representation sits at the output boundary, and which downstream consumers can actually read it?" Real-time graphics favors rasterizable Gaussians, large-scale pretraining favors dense pointmaps or depth-ray maps, physics engines demand explicit surface meshes, CAD workflows expect editable parametric code, and long-horizon agents need bounded latent memory. No single explicit representation satisfies all five at once.

### 3.1 Pointmaps and Depth-Ray Fields

Pointmaps and depth-ray targets powered Generation 2 largely for a pragmatic data reason: 3D training corpora arrive in incompatible formats, from noisy active depth (ARKitScenes, ScanNet++) and sparse COLMAP triangulations (Co3Dv2, MegaDepth, DL3DV) to exact synthetic Z-buffers (Objaverse, HyperSim). Projecting every source into a per-pixel world-frame ray-depth product $$\mathbf{X}_i(\mathbf{u}) = \mathbf{o}_i + D_i^{\text{w}}(\mathbf{u})\,\mathbf{r}_i^{\text{w}}(\mathbf{u})$$ (where $$\mathbf{o}_i \in \mathbb{R}^3$$ is camera $$i$$'s optical center, $$\mathbf{r}_i^{\text{w}}(\mathbf{u}) = \mathbf{R}_i\,\mathbf{r}_i^{\text{cam}}(\mathbf{u}) \in \mathbb{S}^2$$ is the world-frame unit ray through pixel $$\mathbf{u} = (u, v)$$, and $$D_i^{\text{w}}(\mathbf{u}) > 0$$ is world-scale depth) lets a standard ViT train across all of them under one objective <d-cite key="wang2024dust3r,wang2025vggt,lin2026da3"></d-cite>.

Downstream, though, pointmaps show their seams immediately whenever we try to use them beyond visualization. An unconnected 2.5D point sheet has no surface topology or inside-outside sign, so our physics engines cannot compute contact normals without TSDF fusion or Poisson meshing. Raw colored points crack open under camera translation, forcing an extra Gaussian rendering head <d-cite key="lin2026da3,liu2025worldmirror"></d-cite>. And pixel coupling grows memory linearly with total image area: 100 views at $$518 \times 518$$ already emit 26.8 million mostly redundant points <d-cite key="keetha2025mapanything"></d-cite>.

### 3.2 3D Gaussian Splatting and Dense-View Inversion

3DGS closes the rendering gap with tile-based differentiable alpha compositing over anisotropic ellipsoids $$G_k = (\boldsymbol{\mu}_k, \boldsymbol{\Sigma}_k, \alpha_k, \mathbf{c}_k(\mathbf{d}))$$, parameterized by 3D center $$\boldsymbol{\mu}_k \in \mathbb{R}^3$$, symmetric positive-definite covariance $$\boldsymbol{\Sigma}_k \in \mathbb{R}^{3 \times 3}$$, base opacity $$\alpha_k \in [0, 1]$$, and view-dependent RGB radiance $$\mathbf{c}_k(\mathbf{d}) \in \mathbb{R}^3$$ along unit direction $$\mathbf{d} \in \mathbb{S}^2$$ <d-cite key="kerbl20233dgs"></d-cite>. Sorting the $$N_g$$ primitives overlapping ray $$\mathbf{r}$$ from front to back yields rendered RGB color $$\hat{\mathbf{c}}(\mathbf{r}) \in \mathbb{R}^3$$:

<div class="cad-eq">
$$
\hat{\mathbf{c}}(\mathbf{r}) \;=\; \sum_{k=1}^{N_g} T_k\,\alpha_k^{\text{2D}}(\mathbf{r})\,\mathbf{c}_k(\mathbf{d}),
\qquad
T_k \;=\; \prod_{j=1}^{k-1}\!\big(1 - \alpha_j^{\text{2D}}(\mathbf{r})\big),
$$
</div>

where $$\alpha_k^{\text{2D}}(\mathbf{r}) \in [0, 1]$$ modulates $$\alpha_k$$ by the projected 2D Gaussian density at ray $$\mathbf{r}$$'s pixel and $$T_k$$ is accumulated transmittance (with $$T_1 = 1$$). Rasterization runs at 200–500 FPS, yet training feed-forward 3DGS mainly under photometric loss creates two coupled failure modes that we see repeatedly on real indoor captures.

The first is **depth-edge fragmentation and floating splats**. View-dependent radiance $$\mathbf{c}_k(\mathbf{d})$$ and semi-transparent opacity $$\alpha_k$$ can mask depth errors along training camera paths, letting pixel-aligned networks stretch flying-pixel Gaussians into mid-air off foreground boundaries. **PM-Loss** exposed this cleanly (Figure 5): unconstrained DepthSplat sprays translucent streaks off building facades, whereas regularizing predicted depths against pretrained pointmap priors pulls Gaussians back onto physical surfaces with zero inference overhead, though final accuracy remains bounded by the teacher pointmap prior <d-cite key="shi2026pmloss"></d-cite>.

The second failure mode is even more counterintuitive: **dense-view PSNR inversion**. Adding calibrated views ought to help reconstruction, yet Figure 6 (compiled from GlobalSplat Table 1 and ZPressor on RealEstate10K across $$N \in \{12, 24, 36\}$$ views <d-cite key="itkin2026globalsplat,wang2025zpressor"></d-cite>) shows pixel-aligned models moving backward. Because every frame appends another unmerged layer of primitives, **DepthSplat** grows from 786K to **2.36M Gaussians**, **NoPoSplat** to **1.81M**, and **AnySplat** to **3.31M** <d-cite key="xu2025depthsplat,ye2025noposplat,jiang2025anysplat"></d-cite>. Those overlapping, depth-noisy splat shells interfere with each other during alpha compositing: **DepthSplat's PSNR drops 2.51 dB** (21.35 $$\to$$ 18.84 dB) and NoPoSplat stalls (21.26 $$\to$$ 21.19 dB).

<figure class="l-body-outset cad-fig">
  <img src="{{ 'assets/img/2027-04-30-amortized-solvers-to-world-substrates/fig-pmloss-floaters.jpg' | relative_url }}" alt="Qualitative comparison from PM-Loss showing DepthSplat flying-pixel Gaussian streaks versus pointmap-regularized geometry" loading="lazy">
  <figcaption><strong>Figure 5. Depth fragmentation and floating Gaussians in pixel-aligned 3DGS (PM-Loss <d-cite key="shi2026pmloss"></d-cite>, Figure 1).</strong> Left: photometric supervision alone lets DepthSplat unproject floating Gaussian streaks into empty space even when near-trajectory renders look reasonable. Right: pointmap-guided depth regularization (PM-Loss) constrains primitives onto physical facade surfaces without adding inference cost.</figcaption>
</figure>

<figure class="l-body-outset cad-fig">
  <img class="chart-svg" src="{{ 'assets/img/2027-04-30-amortized-solvers-to-world-substrates/chart-01-dense-view-inversion.svg' | relative_url }}" alt="Two-panel plot of RealEstate10K Gaussian primitive count and dense-view PSNR from 12 to 36 input views" loading="lazy">
  <figcaption><strong>Figure 6. Dense-view primitive growth and PSNR inversion on RealEstate10K (GlobalSplat Table 1 <d-cite key="itkin2026globalsplat"></d-cite> and ZPressor <d-cite key="wang2025zpressor"></d-cite>).</strong> (a) Pixel-aligned models grow linearly to 1.81M–3.31M Gaussians at 36 views, whereas ZPressor-6 stays fixed at 393K and GlobalSplat-16K uses 165× fewer primitives than AnySplat at 24 views. (b) Overlapping depth-noisy splats reduce DepthSplat's PSNR by 2.51 dB from 12 to 36 views, whereas pixel-decoupled models hold at 28.5–29.4 dB.</figcaption>
</figure>

Breaking that 1-to-1 pixel tie fixes the inversion along three different axes. **ZPressor** splits dense inputs into anchor and support views through an information-bottleneck cross-attention module, allowing existing 3DGS backbones to handle **100+ views (480P) on a single 80 GB GPU** and holding ZPressor-6 at **393K Gaussians and 28.50 dB PSNR** across 12–36 views, constrained primarily by anchor count on wide baselines <d-cite key="wang2025zpressor"></d-cite>. **VolSplat** unprojects multi-view features into sparse 3D voxels and decodes **voxel-aligned Gaussians** with a 3D U-Net, tying primitive density to scene geometry rather than camera frame rate (Figure 7); on 6-view RealEstate10K this raises PSNR to 31.30 dB over DepthSplat's 30.52 dB, while still assuming a static scene and finite voxel resolution <d-cite key="wang2026volsplat"></d-cite>. Pushing compression to the extreme, **GlobalSplat** decodes directly from global scene tokens, reaching 28.5 dB on 24-view RealEstate10K with **16K Gaussians (3.8 MB on disk, 1.79 GB VRAM, 77.9 ms inference)**, a $$165\times$$ reduction over AnySplat, though a fixed 16K cap limits capacity on unbounded outdoor spaces <d-cite key="itkin2026globalsplat"></d-cite>.

<figure class="l-body-outset cad-fig">
  <img src="{{ 'assets/img/2027-04-30-amortized-solvers-to-world-substrates/fig-volsplat-re10k.jpg' | relative_url }}" alt="Qualitative comparison on RealEstate10K from VolSplat comparing MVSplat, DepthSplat, GGN, AnySplat, WorldMirror, VolSplat, and Ground Truth" loading="lazy">
  <figcaption><strong>Figure 7. Reducing pixel-aligned ghosting with voxel-aligned 3DGS (VolSplat <d-cite key="wang2026volsplat"></d-cite>, Figure 4).</strong> On multi-view RealEstate10K scenes, pixel-aligned baselines (MVSplat, DepthSplat) show doubled wall edges, column ghosting, and floating splats (red boxes) from per-view depth inconsistency; sparse 3D voxel decoding fuses overlapping views in 3D before emitting primitives.</figcaption>
</figure>

### 3.3 Meshes, Oriented Triangles, and Sparse 3D Latents

Even a 16K-Gaussian cloud has no explicit surface connectivity or physically based materials: extracting collision meshes from 3DGS via TSDF fusion or Poisson reconstruction takes tens to hundreds of seconds and frequently erodes thin geometry. Direct surface representations address this gap at both scene and asset scales.

At the **unposed scene scale**, **TriSplat** replaces Gaussians with **oriented triangle primitives** anchored to local pointmap tangent planes <d-cite key="wang2026trisplat"></d-cite>. Because the rendering primitives are already triangles, TriSplat exports simulation-usable meshes directly in **under 1.3 seconds**, doubling surface F1 over Gaussian-to-TSDF baselines on 6-view DL3DV (0.287 vs. DepthSplat's 0.145 and AnySplat's 0.093) and lowering Chamfer Distance from 1.012 to 0.613 (Figure 8, top). Its trade-off is topological: exported scenes are non-manifold triangle soups, which work well for rasterization and rigid-body contact but are not yet watertight for volumetric finite-element simulation, and triangle count still grows with input resolution.

At the **asset scale**, **TRELLIS.2** introduced the field-free **O-Voxel** sparse dual grid <d-cite key="xiang2026trellis2"></d-cite>. Dropping 2D multi-view rendering supervision, O-Voxel encodes open, non-manifold, and internal surfaces alongside PBR channels (base color, roughness, metallic, opacity) via a $$16\times$$ sparse VAE: a $$1024^3$$ asset compresses into **9.6K latent tokens** (decoding in 0.301 s with 0.971 F1 on Toys4K) and generates in ~17 s with a 4B flow-matching transformer (Figure 8, bottom). Its main failure mode is sub-voxel aliasing, where Quadratic Error Function vertex solving merges surfaces when two thin walls share one voxel, and training remains object-centric. Pushing latent compactness further, **ZipTok3D** applies nested dropout to match 32-token variational 3D baselines with 1 to 4 progressive tokens, though like O-Voxel it currently targets single assets rather than full rooms <d-cite key="lin2027ziptok3d"></d-cite>.

<figure class="l-body-outset cad-fig">
  <div class="media-tile" style="margin-bottom: 0.9rem;">
    <img src="{{ 'assets/img/2027-04-30-amortized-solvers-to-world-substrates/fig-trisplat-meshes.jpg' | relative_url }}" alt="Textured and geometric mesh comparisons on DL3DV from TriSplat versus MVSplat, DepthSplat, AnySplat, and YoNoSplat" loading="lazy">
    <div class="media-label"><strong>Scene-Scale Direct Meshes · TriSplat</strong> <d-cite key="wang2026trisplat"></d-cite> (Fig. 4): direct oriented-triangle meshes on 6/12/24-view DL3DV vs. Gaussian-to-TSDF exports.</div>
  </div>
  <div class="media-tile">
    <img src="{{ 'assets/img/2027-04-30-amortized-solvers-to-world-substrates/fig-trellis2-ovoxel-pbr.jpg' | relative_url }}" alt="High-resolution PBR assets, normal maps, and material channels generated by TRELLIS.2 O-Voxels" loading="lazy">
    <div class="media-label"><strong>Asset-Scale PBR O-Voxels · TRELLIS.2</strong> <d-cite key="xiang2026trellis2"></d-cite> (Fig. 5): open/non-manifold 3D topology with disentangled base color, metallic, roughness, and normal maps.</div>
  </div>
  <figcaption><strong>Figure 8. Direct mesh and PBR surface reconstruction at scene and asset scales.</strong> Top: regressing oriented triangles directly in TriSplat avoids the shrinkage and missing walls of post-hoc Gaussian-to-TSDF meshing and exports in &lt;1.3 s. Bottom: O-Voxel dual grids in TRELLIS.2 represent thin foliage, cages, and PBR materials in sparse 3D latent space.</figcaption>
</figure>

### 3.4 Programmatic and Code-Agent 3D Reconstruction

A very different line of work avoids continuous neural primitives altogether by treating 3D reconstruction as **programmatic inverse graphics**: a multimodal model or coding agent writes executable **Blender Python or CadQuery** scripts, often inside an iterative render-compare-edit loop. On the direct reverse-engineering side, **CAD-Recode** pairs a point-cloud projector with an LLM to synthesize executable CadQuery Python directly from unordered point clouds <d-cite key="rukhovich2025cadrecode"></d-cite>, and **MeshCoder** turns indoor room point clouds into modular, part-level Blender Python mesh programs (Figure 9, left) <d-cite key="dai2025meshcoder"></d-cite>. On the agentic editing side, **BlenderAlchemy** established iterative visual program editing against headless render verification <d-cite key="huang2024blenderalchemy"></d-cite>.

Programmatic outputs deliver properties that neural primitives still lack: zero floating splats, exact manifold B-Rep or modular mesh topology, clean rigid and articulated physics, and human-readable parametric editability (changing a chair height or bolt radius means editing one scalar constant rather than deforming millions of Gaussians).

In practice, however, we see code agents as complements to feed-forward geometry backbones rather than replacements. Every render-verify-edit cycle pays LLM decoding, CAD/Blender kernel execution, multi-view rendering, and visual verification, taking **tens of seconds to several minutes** per edit versus 44–800 ms for a feed-forward pass. Just as tellingly, **BlenderGym** benchmarked frontier VLM generator-verifier loops on controlled graphics edits (Figure 9, right) and showed that even on synthetic assets with known base scripts, VLMs lag human editors on fine spatial alignment and visual verification <d-cite key="gu2025blendergym"></d-cite>. On cluttered real-world scenes with cloth folds, foliage, or organic clutter, we find that parametric scripts grow brittle quickly, and 2D VLM verifiers routinely miss subtle 3D depth and contact errors.

<figure class="l-body-outset cad-fig">
  <div class="media-grid-2">
    <div class="media-tile">
      <img src="{{ 'assets/img/2027-04-30-amortized-solvers-to-world-substrates/fig-meshcoder-programmatic.jpg' | relative_url }}" alt="Structured indoor room reconstructed purely as executable Blender Python mesh code by MeshCoder" loading="lazy">
      <div class="media-label"><strong>MeshCoder</strong> <d-cite key="dai2025meshcoder"></d-cite> (Fig. 1a): complete room reconstructed from point clouds as modular, editable Blender Python code with zero floating splats.</div>
    </div>
    <div class="media-tile">
      <img src="{{ 'assets/img/2027-04-30-amortized-solvers-to-world-substrates/fig-blendergym-vlm-edits.jpg' | relative_url }}" alt="BlenderGym visual benchmark comparing human edits against VLM code-editing agents on lighting and blend-shape tasks" loading="lazy">
      <div class="media-label"><strong>BlenderGym</strong> <d-cite key="gu2025blendergym"></d-cite> (Fig. 3): frontier VLM render-verify-edit loops vs. human edits, exposing the spatial-grounding and verifier gap.</div>
    </div>
  </div>
  <figcaption><strong>Figure 9. Programmatic 3D reconstruction and its current limits.</strong> Left: translating point clouds into executable Blender code produces part-structured, physics-clean assets (MeshCoder). Right: iterative VLM code-editing agents still incur large spatial-alignment and verification errors on controlled single-object edits (BlenderGym, lower N-CLIP is closer to goal).</figcaption>
</figure>

### 3.5 Latent State Representations and Split Decoders

A fifth option keeps explicit 3D grids out of the backbone entirely, storing scene state in compressed latent tokens or **test-time-adapted fast weights**. Early small-chunk Test-Time Training (TTT) left GPU tensor cores below 5% utilization; **LaCT** solved that systems bottleneck with **large-chunk updates of 2K to 1M tokens**, scaling nonlinear fast-weight states up to 40% of total parameters across unordered image sets <d-cite key="zhang2025lact"></d-cite>. Building on large-chunk TTT, **tttLRM** compresses multi-view inputs into fast-weight MLP parameters that decode on demand into 3DGS or NeRF, scaling linearly to **128 views (>1M context tokens) at 26.80 dB PSNR** <d-cite key="wang2026tttlrm"></d-cite>. Fast-weight states scale memory cleanly, though they remain opaque to CAD editors and rigid-body colliders until a decoder materializes geometry.

Stepping back across all five families, our takeaway is architectural rather than winner-take-all. Pointmaps and depth-ray maps unify heterogeneous supervision; compact 3DGS maximizes rendering throughput; O-Voxels and oriented triangles give direct collision surfaces; programmatic code provides exact parametric editing at higher latency; and latent or fast-weight states absorb long contexts. The strongest recent systems therefore split internal state from external output, maintaining a compact, pixel-decoupled spatial state inside the backbone and attaching specialized decoders at the boundary.

---

## 4. Open Bottlenecks: Memory, Occlusion, and 4D Dynamics

Even with uncalibrated inputs and pixel-decoupled outputs, three hard bottlenecks keep feed-forward 3D models from acting as general world substrates: attention and long-horizon memory scaling, deterministic averaging behind occluders, and dynamic 4D representation.

### 4.1 Attention Scaling and Layer-Wise Sparsity

FlashAttention trims per-layer activation memory from $$O(N_{\text{tok}}^2)$$ to $$O(N_{\text{tok}} d)$$ for hidden dimension $$d$$, yet pairwise attention compute across $$L$$ global-attention layers stays quadratic in total visual token count $$N_{\text{tok}} = N \cdot N_p$$, where $$N_p = (H / p_{\text{s}})(W / p_{\text{s}})$$ is the patch count per view at stride $$p_{\text{s}}$$:

<div class="cad-eq">
$$
\mathrm{FLOPs}_{\text{global-attn}} \;=\; \Theta\!\big(L \cdot N_{\text{tok}}^2\, d\big) \;=\; \Theta\!\big(L \cdot N^2 H^2 W^2 p_{\text{s}}^{-4} d\big).
$$
</div>

At VGGT's $$518 \times 518$$ resolution ($$p_{\text{s}} = 14$$, $$N_p = 1{,}369$$ tokens/view), $$N = 1{,}000$$ views create **1.37 million tokens** and $$1.87 \times 10^{12}$$ pairwise interactions per layer.

Fortunately, most of that quadratic compute turns out to be wasted on long sequences, a finding that changed how we think about scaling multi-view transformers. Inspecting VGGT's 24 alternating blocks, **FastVGGT** discovered deep-layer **token collapse**: past a few hundred frames, visual tokens converge toward near-identical representations focused on narrow Frame-0 anchor stripes <d-cite key="shen2026fastvggt"></d-cite>. Partitioning tokens without retraining into pinned Frame-0 anchors, high-salience boundary tokens, and stratified merged bulk patches speeds up 1,000-frame ScanNet-50 inference by **$$4.0\times$$** (724.6 s $$\to$$ **180.7 s**) and improves Chamfer Distance from 0.471 to **0.425** (Figure 10a; $$\pi^3$$ and StreamVGGT run out of memory across 100–1,000 frames).

Profiling layer sensitivity across VGGT, WorldMirror, and $$\pi^3$$, **Zebra3D** found an even cleaner structural split across the $$L = 24$$ global layers <d-cite key="saxena2026zebra3d"></d-cite>: shallow global layers ($$\ell = 1, \dots, 8$$) behave like diffuse aggregators suited to $$O(N_{\text{tok}} d^2)$$ **linear attention**, whereas mid-to-deep layers ($$\ell = 9, \dots, 24$$) lock onto sparse cross-view landmarks suited to **tile-sparse attention with landmark summaries**. At 94% average attention sparsity, Zebra3D delivers a **$$5.60\times$$ end-to-end speedup on 1,000-frame ScanNet-50** with slightly lower Chamfer Distance than dense VGGT (0.460 vs. 0.466; Figure 10b), and up to $$7.1\times$$ on 1,024-view $$\pi^3$$. Notice what shifts once global attention drops by 6×–7×: in our latency breakdowns, per-frame ViT encoders and dense DPT heads quickly become the next wall.

<figure class="l-body-outset cad-fig">
  <img class="chart-svg" src="{{ 'assets/img/2027-04-30-amortized-solvers-to-world-substrates/chart-03-attention-scaling-latency.svg' | relative_url }}" alt="Two-panel plot of ScanNet-50 inference latency scaling across 100 to 1,000 frames and the 1,000-frame speed-accuracy trade-off" loading="lazy">
  <figcaption><strong>Figure 10. Offline attention scaling at 1,000 views.</strong> (a) ScanNet-50 wall-clock time (FastVGGT Table 2 <d-cite key="shen2026fastvggt"></d-cite>): anchor-pinned token merging runs 4.0× faster than dense VGGT at 1,000 frames and lowers Chamfer Distance (0.425 vs. 0.471). (b) 1,000-frame speedup vs. Chamfer Distance (Zebra3D Table 2 <d-cite key="saxena2026zebra3d"></d-cite>): combining shallow linear attention with deep tile-sparse attention reaches 5.60× end-to-end speedup with lower error than dense VGGT.</figcaption>
</figure>

To see how primitive growth (Section 3.2), quadratic attention cost (Section 4.1), and streaming drift (Section 4.2) collide across view counts, we built the interactive explorer in Figure 11. Scrubbing $$N$$ from 12 to 5,000 views lets us watch three successive phase transitions that 8–16-view benchmarks hide: dense-view PSNR inversion around 36 views, the 80 GB dense-attention cliff near 1,000 views, and multi-kilometer drift beyond 2,000 frames.

<figure class="l-body-outset cad-fig">
  <iframe class="widget-frame widget-frame-scaling" src="{{ '/assets/html/2027-04-30-amortized-solvers-to-world-substrates/widget-view-scaling-explorer.html' | relative_url }}" title="Interactive Feed-Forward 3D View-Scaling and Memory Explorer" loading="lazy"></iframe>
  <figcaption><strong>Figure 11. Interactive view-scaling and memory-cliff explorer.</strong> Drag view count \(N \in [2, 5{,}000]\) or jump between published regime milestones (36v PSNR inversion, 1,000v 80 GB dense-attention cliff, 2,128+ Long3D drift) to compare pixel-aligned vs. pixel-decoupled 3DGS primitive counts and quadratic vs. sparse/streaming geometry latency calibrated to RealEstate10K and ScanNet-50.</figcaption>
</figure>

### 4.2 Streaming 3D Memory and Long-Horizon Drift

Speeding up offline batches still does not give a robot or headset causal 20–30 FPS reconstruction over 10,000-frame paths. Standard 1D text KV-caches fail in 3D because **physical space forms a sparse spatial revisit graph rather than a 1D recency decay**. When a camera walks a 500-meter building loop and re-enters the starting lobby at frame $$9{,}000$$, frame $$9{,}000$$ sits far from frame $$10$$ in time yet occupies the exact same coordinates in space. Fail to recover frame $$10$$'s coordinate frame and metric scale, and the reconstructed corridor tears into two misaligned hallways.

<aside class="l-gutter">
  <strong>Why 1D caches drift.</strong> Sliding-window eviction works in language when old tokens fade in relevance. In 3D navigation, a wall seen ten minutes ago is geometrically identical to the wall directly ahead after a loop, so dropping its anchor guarantees doubled geometry.
</aside>

Current streaming systems navigate throughput, memory, and global consistency through four distinct memory designs. Unbounded causal KV-caches such as **StreamVGGT** distill bidirectional geometry transformers into causal decoder-only self-attention <d-cite key="zhuo2025streamvggt"></d-cite>, keeping short-clip accuracy high while growing memory linearly until OOM hits well before building-scale paths <d-cite key="shen2026fastvggt"></d-cite>. Fixed-capacity recurrent and online TTT models bound VRAM tightly: **CUT3R** updates a persistent transformer state (~6.98 FPS; Figure 12, top) <d-cite key="wang2025cut3r"></d-cite>, and **TTT3R** casts recurrent updates as confidence-gated **online Test-Time Training**, running at **20 FPS in 6 GB VRAM** and doubling global pose accuracy over CUT3R <d-cite key="chen2025ttt3r"></d-cite>. Yet finite state capacity still forgets over long horizons: on **Long3D** (Figure 13a), Chamfer Distance worsens **$$16\times$$ on CUT3R** (0.291 $$\to$$ 4.638) and **$$29\times$$ on TTT3R** (0.239 $$\to$$ 6.951) between 2,128 and 9,545 frames <d-cite key="yuan2026infinitevggt"></d-cite>.

Bounded KV-eviction and split caches push pure-neural streaming further. **InfiniteVGGT** applies training-free rolling cosine-similarity KV eviction to run across Long3D without OOM, beating CUT3R and TTT3R at every length while still drifting to **3.470 CD at 9,545 frames** without loop closure <d-cite key="yuan2026infinitevggt"></d-cite>. **LingBot-Map** partitions memory inside a Geometric Context Transformer into pinned **Anchor Context**, a dense **Pose-Reference Sliding Window**, and compact **Trajectory Memory** retaining **6 geometry/camera tokens per past frame**, sustaining **~20 FPS past 10,000 frames** while still accumulating **29.45 m ATE RMSE** on multi-kilometer VBR loops <d-cite key="chen2026lingbotmap"></d-cite>.

By contrast, hybrid neural-SLAM systems (**MASt3R-SLAM**, **VGGT-Long**, **VGGT-Long++** <d-cite key="murai2025mast3rslam,deng2025vggtlong,xu2026vggtlongpp"></d-cite>) keep explicit global graph optimization behind a feed-forward frontend. **VGGT-Long++** diagnosed **scale-pose error compensation** in coupled 7-DoF $$\mathrm{Sim}(3)$$ chunk alignment, where low-parallax corridors absorb translation error into scale drift<d-footnote>Along forward-driving monocular corridors, small depth-scale errors induce pixel displacements nearly collinear with forward camera translation; coupled 7-DoF \(\mathrm{Sim}(3)\) solvers therefore trade scale drift against translation drift until explicit loop edges force reconciliation.</d-footnote>, and resolved it via **decoupled scale-graph optimization** and online camera-guided adaptation with zero retraining <d-cite key="xu2026vggtlongpp"></d-cite>. Running at **28.86 FPS on one RTX 4090**, VGGT-Long++ drops mean ATE RMSE to **10.55 m on KITTI**, **1.41 m on Oxford Spires** ($$5.2\times$$ lower than LingBot-Map's 7.32 m), and **3.59 m on VBR** ($$8.2\times$$ lower than LingBot-Map's 29.45 m; Figures 12 and 13b).

<figure class="l-body-outset cad-fig">
  <div class="media-tile" style="margin-bottom: 0.9rem;">
    <video autoplay loop muted playsinline controls preload="metadata">
      <source src="{{ 'assets/img/2027-04-30-amortized-solvers-to-world-substrates/demo-cut3r.mp4' | relative_url }}" type="video/mp4">
    </video>
    <div class="media-label"><strong>Online Recurrent Streaming · CUT3R</strong> <d-cite key="wang2025cut3r"></d-cite>: incremental street-scale 3D reconstruction from a causal video stream (project demo).</div>
  </div>
  <div class="media-tile">
    <img src="{{ 'assets/img/2027-04-30-amortized-solvers-to-world-substrates/fig-vggtlongpp-km-loops.jpg' | relative_url }}" alt="Dense kilometer-scale reconstruction comparisons on KITTI 05 and Oxford Spires from VGGT-Long++" loading="lazy">
    <div class="media-label"><strong>Kilometer-Scale Loop Closure · VGGT-Long++</strong> <d-cite key="xu2026vggtlongpp"></d-cite> (Fig. 5): dense reconstructions on KITTI 05 (top) and Oxford Spires (bottom); decoupled scale-graph optimization prevents doubled facades and corridor splits.</div>
  </div>
  <figcaption><strong>Figure 12. Short-horizon streaming vs. multi-kilometer loop closure.</strong> Constant-memory recurrent models such as CUT3R track short streets smoothly (top), whereas multi-kilometer loops still require decoupled scale-graph optimization (VGGT-Long++, bottom) to keep revisited intersections aligned.</figcaption>
</figure>

<figure class="l-body-outset cad-fig">
  <img class="chart-svg" src="{{ 'assets/img/2027-04-30-amortized-solvers-to-world-substrates/chart-04-long-horizon-drift.svg' | relative_url }}" alt="Two-panel plot showing Long3D Chamfer Distance over sequence length and kilometer-scale ATE RMSE across KITTI, Oxford Spires, and VBR" loading="lazy">
  <figcaption><strong>Figure 13. Long-horizon forgetting and kilometer-scale drift.</strong> (a) Long3D Chamfer Distance (InfiniteVGGT Table 2 <d-cite key="yuan2026infinitevggt"></d-cite>): fixed-capacity states degrade 16×–29× by 9,545 frames, and bounded KV eviction still drifts to 3.47 without loop closure. (b) Kilometer-scale ATE RMSE (VGGT-Long++ Tables 1–2 <d-cite key="xu2026vggtlongpp"></d-cite>): decoupled scale-graph loop closure reduces ATE by 5.2× on Oxford Spires and 8.2× on VBR relative to pure-neural streaming caches.</figcaption>
</figure>

Writing down the two update equations makes the mathematical gap between fixed-capacity neural streaming and explicit graph relaxation obvious to us. In **online TTT state updates (TTT3R and LaCT)**, history sits inside a fast-weight memory state $$\mathbf{M}_{t-1} \in \mathbb{R}^{d \times d}$$ at frame $$t$$ (generalized to a nonlinear fast-weight MLP in LaCT). Incoming token keys $$\mathbf{K}_t^{\text{tok}} \in \mathbb{R}^{N_p \times d}$$ and values $$\mathbf{V}_t^{\text{tok}} \in \mathbb{R}^{N_p \times d}$$ take one gradient step on the Frobenius-norm associative loss $$\mathcal{L}_{\text{TTT}}(\mathbf{M};\, \mathbf{K}_t^{\text{tok}}, \mathbf{V}_t^{\text{tok}}) = \frac{1}{2}\|\psi_{\mathbf{M}}(\mathbf{K}_t^{\text{tok}}) - \mathbf{V}_t^{\text{tok}}\|_F^2$$, where $$\psi_{\mathbf{M}}$$ is the fast-weight readout (e.g., $$\psi_{\mathbf{M}}(\mathbf{K}_t^{\text{tok}}) = \mathbf{K}_t^{\text{tok}}\mathbf{M}$$ in linear TTT):

<div class="cad-eq">
$$
\mathbf{M}_t \;=\; \mathbf{M}_{t-1} \;-\; \eta_t \,\nabla_{\mathbf{M}}\mathcal{L}_{\text{TTT}}\big(\mathbf{M}_{t-1};\, \mathbf{K}_t^{\text{tok}}, \mathbf{V}_t^{\text{tok}}\big).
$$
</div>

Confidence-gating the learning rate $$\eta_t \propto \mathrm{conf}(\mathbf{M}_{t-1}, \mathbf{K}_t^{\text{tok}})$$ reduces noisy overwrites, yet finite rank ($$\le d$$ in linear TTT) cannot store thousands of distant geometric constraints without pushing $$\mathbf{M}_t$$ off its short-horizon training distribution past ~1,000 frames.

**Decoupled scale-graph optimization (VGGT-Long++)** instead optimizes global scales $$\{s_m\}_{m=1}^{N_{\text{sub}}}$$ ($$s_m > 0$$) across $$N_{\text{sub}}$$ submap chunks connected by pairwise relative similarity transforms $$S_{ab} = (s_{ab}, \mathbf{R}_{ab}, \mathbf{t}_{ab}) \in \mathrm{Sim}(3)$$ on overlap and loop-closure edges $$(a, b) \in \mathcal{E}_s$$. Fixing the gauge anchor $$s_1 = 1$$ ($$\log s_1 = 0$$), each iteratively reweighted least-squares (IRLS) step of the Huber-robust scale graph solves a weighted linear least-squares problem over log-scales:

<div class="cad-eq">
$$
\min_{\{\log s_m\}_{m=1}^{N_{\text{sub}}},\;\log s_1 = 0} \sum_{(a,b) \in \mathcal{E}_s} w_{ab}\,\big(\log s_b - \log s_a - \log s_{ab}\big)^2,
$$
</div>

where $$w_{ab} > 0$$ is the Huber weight on edge $$(a, b)$$. Solving for global scales before recomputing translations and refining $$\mathrm{SE}(3)$$ poses decouples monocular scale drift from translation drift and cuts ATE by 68%–95% over coupled $$\mathrm{Sim}(3)$$ chunking. Until transformer memory learns an equivalent global relaxation step, we expect hybrid neural frontends paired with explicit scale-graph backends to remain the practical choice at kilometer scales.

### 4.3 Deterministic Reconstruction under Occlusion

Even if we had infinite memory and exact poses, deterministic regression still hits a statistical ceiling on **unobserved surfaces**. For an expressive deterministic network $$\hat{Y} = f_\phi(\mathcal{I})$$ trained under expected squared ($$L_2$$) geometric or photometric error over target 3D geometry or novel views $$Y$$, the Bayes-optimal point prediction $$\hat{Y}^\star(\mathcal{I})$$ is the conditional expectation:

<div class="cad-eq">
$$
\hat{Y}^\star(\mathcal{I}) \;=\; \arg\min_{\hat{Y}}\;\mathbb{E}_{Y \sim p(Y \mid \mathcal{I})}\!\left[\,\| \hat{Y} - Y \|_2^2\,\right] \;=\; \mathbb{E}[Y \mid \mathcal{I}].
$$
</div>

On visible surfaces with parallax, $$p(Y \mid \mathcal{I})$$ concentrates sharply around the true geometry $$Y_{\text{true}}$$; in fact, **PRISM** showed that on standard near-baseline RealEstate10K splits, parameter-free z-buffer warping from a single monocular depth map already covers **~90% of target pixels** <d-cite key="zheng2026prism"></d-cite>. Move behind an occluder, however, and $$p(Y \mid \mathcal{I})$$ splits into multiple valid physical shapes. Averaging those modes places predicted mass straight into low-density empty space between them: explicit 3D regressors blur into translucent floaters <d-cite key="zheng2026prism,charatan2024pixelsplat,ye2025noposplat"></d-cite>, while 3D-free transformers such as LVSM emit high-frequency noise and flicker <d-cite key="jin2025lvsm"></d-cite>.

We built the simulator in Figure 14 so you can inspect this failure directly. Toggle between **L2 Regression (MMSE)** and **Generative Sampling**, scrub the test camera angle $$\theta$$ behind the occluder, and vary the prior weight $$p$$ and wall separation $$\Delta$$. Under $$L_2$$ regression, we watch the network minimize pointwise MSE precisely by parking a ghost floater in zero-density air between the two plausible walls.

<figure class="l-body-outset cad-fig">
  <iframe class="widget-frame widget-frame-occlusion" src="{{ '/assets/html/2027-04-30-amortized-solvers-to-world-substrates/widget-conditional-mean-blur.html' | relative_url }}" title="Interactive Multimodal Occlusion and Conditional-Mean Collapse Simulator" loading="lazy"></iframe>
  <figcaption><strong>Figure 14. Interactive multimodal occlusion and conditional-mean collapse simulator.</strong> Left: top-down cross-section behind a front occluder with two valid backside surface hypotheses separated by \(\Delta\). Right: posterior density \(p(y \mid \mathcal{I})\) and analytical pointwise MSE vs. nearest-surface error across prior weight \(p\). Toggle L2 Regression (MMSE) vs. Generative Sampling to observe why pointwise L2 loss rewards empty-space floaters.</figcaption>
</figure>

To verify how sharply pointwise MSE and physical validity diverge numerically, we ran a 26-line NumPy check modeling an occluded backside wall with two valid depth hypotheses at $$\mu_1 = 2.0\text{ m}$$ and $$\mu_2 = 4.0\text{ m}$$ (surface thickness $$\sigma = 0.08\text{ m}$$) across $$200{,}000$$ posterior draws:

```python
import numpy as np

rng = np.random.default_rng(42)
mu1, mu2, sigma, N = 2.0, 4.0, 0.08, 200_000  # valid walls (m)

def log_gmm_density(x, p):
    c = -0.5 * np.log(2 * np.pi * sigma**2)
    l1 = np.log(p) + c - 0.5 * ((x - mu1) / sigma) ** 2
    l2 = np.log(1 - p) + c - 0.5 * ((x - mu2) / sigma) ** 2
    m = np.maximum(l1, l2)
    return m + np.log(np.exp(l1 - m) + np.exp(l2 - m))

for p in (0.5, 0.7):
    y_true = np.where(rng.random(N) < p, mu1, mu2)
    y_true += rng.normal(0.0, sigma, N)
    y_mmse = np.full(N, y_true.mean())
    y_gen = np.where(rng.random(N) < p, mu1, mu2)
    y_gen += rng.normal(0.0, sigma, N)
    for name, pred in [("L2-MMSE", y_mmse), ("Posterior", y_gen)]:
        mse = np.mean((pred - y_true) ** 2)
        d_surf = np.minimum(np.abs(pred - mu1), np.abs(pred - mu2))
        gap_pct = 100.0 * np.mean(d_surf > 3.0 * sigma)
        logp = np.mean(log_gmm_density(pred, p))
        print(f"p={p:.1f} | {name:9s} | MSE={mse:.3f} m^2 | "
              f"d_surf={d_surf.mean():.3f} m | "
              f"gap={gap_pct:5.1f}% | logp={logp:6.2f}")
```

Executing this snippet reproduces the exact paradox behind occlusion blur, and for us it explains a persistent blind spot in view-synthesis leaderboards. At symmetric prior $$p = 0.5$$, the deterministic $$L_2$$-optimal predictor achieves **half the pointwise MSE** of an exact posterior sample (**1.006 m² vs. 2.007 m²**), yet places **100.0% of its predicted mass in the empty gap** (mean distance **1.000 m** from the nearest valid wall, $$\log p = -76.52$$). By contrast, an exact generative sample pays $$2\times$$ higher pointwise MSE whenever it commits to the alternate valid wall, yet lands **99.7% of its mass on physically valid surface support** (mean nearest-surface distance **0.064 m**, **0.3%** outside $$3\sigma$$, $$\log p = +0.41$$). Even under a skewed $$p = 0.7$$ prior, deterministic regression still drops MSE to **0.847 m²** (vs. **1.699 m²**) while keeping **100.0% of its mass suspended 0.602 m in empty air** ($$\log p = -27.03$$ vs. $$+0.49$$). Whenever we evaluate occluded novel views solely with pixel-level PSNR, we systematically reward blurry deterministic regressors over crisp generative completions.

Hybrid reconstruction-generation pipelines resolve this multimodality at three different points in the stack. Multi-pass pixel loops such as **ReconFusion** invoke 2D diffusion priors across rendered views <d-cite key="wu2024reconfusion"></d-cite>, paying multi-second iterative latency and residual epipolar inconsistency. Joint video-and-3D models such as **Aether** co-predict 4D depth, cameras, and action-conditioned video (~6.14 FPS on KITTI) <d-cite key="zhu2025aether"></d-cite>. Most recently, **DensiTok** bypassed pixel-space diffusion altogether by freezing pretrained 3DGS backbones (AnySplat, WorldMirror) and training a **single-step flow-matching denoiser directly inside internal geometry-token space** to synthesize missing-view evidence before Gaussian decoding (Figure 15) <d-cite key="lee2026densitok"></d-cite>. On RealEstate10K, DensiTok lifts 2-view AnySplat from 20.73 to **22.56 dB** and 3-view from 22.47 to **24.28 dB in 0.267 s**, beating 16-view baseline AnySplat (24.04 dB) with $$5\times$$ fewer views. On 3-view DL3DV, it adds **+2.62 dB PSNR** (21.66 $$\to$$ 24.28 dB) and raises pose AUC@3° from 24.2 to **34.4**. Latent token densification works well inside the observed camera span, though wide-baseline extrapolation outside the capture hull remains open.

<figure class="l-body-outset cad-fig">
  <img src="{{ 'assets/img/2027-04-30-amortized-solvers-to-world-substrates/fig-densitok-occlusion.jpg' | relative_url }}" alt="Sparse-view RGB and depth comparisons from DensiTok showing AnySplat occlusion artifacts versus frozen-token single-step flow matching" loading="lazy">
  <figcaption><strong>Figure 15. Occlusion completion in frozen 3D token space (DensiTok <d-cite key="lee2026densitok"></d-cite>, Figure 3).</strong> On 2- and 3-view inputs from RealEstate10K (left) and DL3DV (right), deterministic baseline AnySplat exhibits depth holes and blurred disocclusions; single-step flow matching over internal geometry tokens restores sharper structure and depth in 0.267 s.</figcaption>
</figure>

### 4.4 Dynamic 4D Scenes

Dynamic 4D feed-forward models trail static 3D for two coupled reasons: rigid SfM breaks on moving people and objects, starving training of real-world metric 4D supervision, and naive per-frame pointmaps duplicate $$O(N_t \cdot H \cdot W)$$ geometry across $$N_t$$ video timestamps.

We can trace how 4D architectures reduced that redundancy across three steps. First, per-frame dynamic pointmap models such as **MonST3R** (fine-tuned from DUSt3R on dynamic depth; Figure 16, left) <d-cite key="zhang2025monst3r"></d-cite> and **Easi3R** (training-free cross-attention motion separation) <d-cite key="chen2025easi3r"></d-cite> output separate point clouds at each timestamp without cross-frame point identity, taking **99.1 s (MonST3R)** to **130.9 s (Easi3R)** per clip. Second, **St4RTrack** predicted paired pointmaps across two timestamps in a shared world frame, cutting runtime to **22.5 s** (mixed EPE 0.278) and easing 4D label demand via reprojection losses, though pairwise chaining drifts across long occlusions <d-cite key="feng2025st4rtrack"></d-cite>.

Third, continuous trajectory fields and linear spacetime queries broke the per-frame bottleneck. **Trace Anything** predicts $$N_c$$ 3D **B-spline control points** $$\{\mathbf{P}_{i,k}(u,v)\}_{k=1}^{N_c}$$ ($$\mathbf{P}_{i,k}(u,v) \in \mathbb{R}^3$$) for every pixel $$(u, v)$$ in frame $$i$$ in a single forward pass, evaluating its continuous 3D world trajectory $$\mathbf{x}_i(u, v, t) \in \mathbb{R}^3$$ at any normalized time $$t \in [0, 1]$$:

<div class="cad-eq">
$$
\mathbf{x}_i(u, v, t) \;=\; \sum_{k=1}^{N_c} B_{k, d_B}(t)\,\mathbf{P}_{i,k}(u, v),
$$
</div>

where $$B_{k, d_B}(t)$$ is the $$k$$-th B-spline basis function of degree $$d_B$$ (cubic, $$d_B = 3$$, with clamped knots). On video trajectory fields (Figure 16 right, Figure 17a), Trace Anything halves mixed EPE relative to modular **CoTracker3** + VGGT (**0.234 vs. 0.518**) and runs **$$85\times$$ faster (2.3 s vs. 197.4 s)** <d-cite key="liu2025traceanything,karaev2024cotracker3"></d-cite>. **D4RT** generalizes this interface by encoding the video once and answering $$Q$$ independent spacetime queries via $$\mathbf{x} = f_{\text{D4RT}}(u, v, t_{\text{src}}, t_{\text{tgt}}, t_{\text{cam}}) \in \mathbb{R}^3$$ in linear decoder time $$O(Q)$$, where $$(u, v)$$ locates a point in source frame $$t_{\text{src}}$$ queried at target time $$t_{\text{tgt}}$$ in reference camera frame $$t_{\text{cam}}$$, unifying depth, tracking, and camera estimation with **5×–15×** adaptive speedups <d-cite key="zhang2025d4rt"></d-cite>. Strongly non-rigid materials (cloth, liquids), multi-second post-occlusion re-identification, and causal 4D contact dynamics remain open.

<figure class="l-body-outset cad-fig">
  <div class="media-grid-2">
    <div class="media-tile">
      <video autoplay loop muted playsinline controls preload="metadata">
        <source src="{{ 'assets/img/2027-04-30-amortized-solvers-to-world-substrates/demo-monst3r.mp4' | relative_url }}" type="video/mp4">
      </video>
      <div class="media-label"><strong>Per-Frame Dynamic Pointmaps · MonST3R</strong> <d-cite key="zhang2025monst3r"></d-cite>: dynamic indoor point clouds and camera poses from casual video (project demo).</div>
    </div>
    <div class="media-tile">
      <video autoplay loop muted playsinline controls preload="metadata">
        <source src="{{ 'assets/img/2027-04-30-amortized-solvers-to-world-substrates/demo-traceanything.mp4' | relative_url }}" type="video/mp4">
      </video>
      <div class="media-label"><strong>Continuous 4D Trajectory Field · Trace Anything</strong> <d-cite key="liu2025traceanything"></d-cite>: single-pass B-spline 3D trajectories across time, 85× faster than modular pipelines (project demo).</div>
    </div>
  </div>
  <figcaption><strong>Figure 16. Per-frame dynamic point clouds vs. continuous 4D trajectory fields.</strong> Early 4D models output separate per-timestamp point clouds without persistent point identity (MonST3R, left), whereas continuous trajectory fields predict smooth cross-time motion in one forward pass (Trace Anything, right).</figcaption>
</figure>

<figure class="l-body-outset cad-fig">
  <img class="chart-svg" src="{{ 'assets/img/2027-04-30-amortized-solvers-to-world-substrates/chart-05-4d-and-embodied-probes.svg' | relative_url }}" alt="Two-panel plot comparing 4D trajectory field runtime vs mixed EPE and RoboTwin clean-to-random OOD manipulation transfer" loading="lazy">
  <figcaption><strong>Figure 17. 4D trajectory efficiency and embodied OOD transfer.</strong> (a) Video trajectory field mixed EPE vs. runtime (Trace Anything Table 1 <d-cite key="liu2025traceanything"></d-cite>): unified B-spline trajectory fields run 85× faster at 2.2× lower error than CoTracker3 + VGGT. (b) XPolicyLab RoboTwin Clean vs. Randomized OOD manipulation success (E0.5 Table 1 <d-cite key="xera2026e05"></d-cite>, discussed in Section 5): a 3D-native world-action model with zero embodied pretraining reaches 79.9% randomized success, where video-backbone FastWAM drops to 1.9%.</figcaption>
</figure>

---

## 5. Downstream Evaluation Beyond PSNR and Chamfer

If we want benchmarks that reward genuine world substrates rather than fragile two-view shortcuts, standard protocols (interpolation PSNR on RealEstate10K and DL3DV-10K, plus 2–32-view Chamfer Distance or pose AUC on 7-Scenes, ScanNet, ETH3D, and CO3D) are no longer enough. They leave near-rail floaters, dense-view inversion, missing 4D identity, and simulator-unusable point clouds completely unmeasured. Based on the failures surveyed above, we look for four diagnostic probes whenever assessing deployment readiness.

<aside class="l-gutter">
  <strong>Our four-check reading rule.</strong> When a new feed-forward 3D checkpoint reports high 8-view PSNR, we check: (1) its scaling curve to 1,000+ frames, (2) visibility-stratified off-axis renders, (3) post-occlusion 4D ID survival, and (4) collider or policy transfer.
</aside>

The first probe is **scale-stress degradation curves**. Reporting metrics only at $$N = 8$$ conceals both dense-view inversion and kilometer drift: DepthSplat drops 2.51 dB from 12 to 36 views <d-cite key="itkin2026globalsplat"></d-cite>, CUT3R and TTT3R worsen 16×–29× across 9,545 Long3D frames <d-cite key="yuan2026infinitevggt"></d-cite>, and pure-streaming LingBot-Map incurs 29.45 m ATE on VBR compared to 3.59 m under VGGT-Long++ <d-cite key="xu2026vggtlongpp"></d-cite>. Meaningful benchmarks should plot accuracy, VRAM, and primitive counts jointly across $$N \in \{2, 16, 128, 1{,}000, 10{,}000\}$$ on ScanNet++, Tanks and Temples, Long3D, and kilometer-scale KITTI, Oxford Spires, and VBR loops.

The second probe is **off-trajectory, visibility-stratified evaluation**. Because ~90% of near-baseline RealEstate10K target pixels are already explained by simple monocular depth warping <d-cite key="zheng2026prism"></d-cite>, aggregate PSNR rewards safe conditional-mean averaging and hides floating splats. Stratifying test pixels by **forward-warp visibility** ($$>80\%$$, $$40\text{–}80\%$$, $$<40\%$$) on off-trajectory orbits cleanly separates geometric fidelity on visible surfaces from perceptual sharpness (LPIPS/FID) in disoccluded regions.

The third probe is **4D spacetime identity and query throughput**. Per-frame video depth (AbsRel on Sintel and Bonn) overlooks identity swaps behind occluders. Dynamic suites should break out static vs. dynamic EPE, track post-occlusion 3D ID survival, and report latency per query budget <d-cite key="liu2025traceanything,zhang2025d4rt"></d-cite>.

The fourth and most decisive probe is **simulation, CAD, and embodied control utility**. Visual fly-throughs never test collision geometry, parametric editability, or physical control transfer. Alongside bidirectional mesh F1, PBR fidelity, and collider export latency (<1.3 s in TriSplat vs. minute-scale TSDF meshing <d-cite key="wang2026trisplat,xiang2026trellis2"></d-cite>), closed-loop manipulation delivers an unforgiving end-to-end test. **E0.5** embeds a 3D foundation backbone directly inside a world-action policy that predicts **future 3D geometry** alongside robotic actions through a Mixture-of-Geometry router (Figure 18) <d-cite key="xera2026e05"></d-cite>. As Figure 17b plots on **RoboTwin**'s `clean → random` transfer split <d-cite key="mu2025robotwin"></d-cite>, video-backbone **FastWAM** collapses to **1.92%** whereas **E0.5** reaches **79.90%** with zero embodied pretraining, with future-3D prediction alone contributing **+12.81 percentage points** over current-frame 3D reconstruction (29.39% vs. 16.58% with a single geometric backbone, rising to 35.03% with two Mixture-of-Geometry experts in E0.5 Table 5) alongside **98.90% on LIBERO**<d-footnote>Even at 79.90% clean-to-random transfer, closed-loop execution still faces a training-to-rollout distribution shift whenever physical contact pushes objects off demonstrated trajectories.</d-footnote>.

<figure class="l-body-outset cad-fig">
  <img src="{{ 'assets/img/2027-04-30-amortized-solvers-to-world-substrates/fig-e05-real-robot.jpg' | relative_url }}" alt="Real-world robotic manipulation execution by E0.5 on AgileX Piper and Zerith H1 across mouse placement, trash disposal, and charger packing" loading="lazy">
  <figcaption><strong>Figure 18. Real-world closed-loop manipulation driven by a 3D foundation backbone (E0.5 <d-cite key="xera2026e05"></d-cite>, Figure 5).</strong> Jointly predicting future 3D geometry and action chunks transfers directly to physical dual-arm hardware (AgileX Piper, top; Zerith H1 humanoid, bottom) across mouse placement, trash disposal, and cable packing, complementing the 40× randomized-OOD transfer gain on RoboTwin.</figcaption>
</figure>

---

## 6. Outlook and Open Problems

### Near-Term Technical Directions

From our reading of the current trajectory, we see four engineering shifts already underway. First, **pixel alignment is retreating to local frontends**. Emitting one primitive per pixel breaks down as view counts grow, so sparse 3D voxels, global scene tokens, and large-chunk fast weights (VolSplat, GlobalSplat, ZipTok3D, tttLRM) are taking over internal state; we expect the next step to replace hard-coded caps like 16K tokens with spatially adaptive budgets that grow with scene extent rather than camera frame rate.

Second, **neural streaming memory needs differentiable loop closure**. Pure 1D causal caches and fixed-rank recurrent states still trail hybrid SLAM on multi-kilometer loops. In our view, closing that gap means uniting pinned coordinate anchors and compact trajectory tokens (LingBot-Map) with differentiable $$\mathrm{Sim}(3)$$ scale-graph relaxation (VGGT-Long++) directly inside the streaming loop.

Third, **token-space flow matching is displacing multi-pass pixel diffusion** for occlusion completion. Because deterministic backbones already cover ~90% of visible near-baseline geometry cleanly, running few-step flow matching inside frozen 3D token space (as in DensiTok) lets us recover sharp occluded structure in under 300 ms without the epipolar inconsistencies of 2D render-diffuse-reconstruct loops.

Fourth, **feed-forward 3D is moving upstream of both robot policies and programmatic code agents**. We are beginning to see persistent metric 3D backbones act as shared spatial substrates, feeding future-geometry world-action policies (E0.5) while also giving CAD and Blender coding agents (CAD-Recode, MeshCoder, BlenderAlchemy) metric geometry and camera priors so programmatic reconstruction can ground reliably on cluttered real captures.

### Open Research Problems

Three open problems stand out to us as the hardest remaining hurdles. The first is **metric-consistent wide-baseline extrapolation in 3D token space**: extending single-step latent flow matching <d-cite key="lee2026densitok"></d-cite> from view interpolation inside an observed span to unseen rooms and 180° back faces while keeping synthesized tokens locked to metric geometry remains unsolved.

The second is **real-world metric 4D supervision at scale**. Continuous trajectory fields and linear spacetime queries eliminated per-frame 4D duplication <d-cite key="liu2025traceanything,zhang2025d4rt"></d-cite>, yet training still leans heavily on synthetic clips. Self-supervised reprojection consistency <d-cite key="feng2025st4rtrack"></d-cite> and large-scale multi-camera capture distillation will be essential to close the synthetic-to-real gap.

The third is **closed-loop rollout stability in 3D world-action models**. Predicting future 3D geometry yielded a $$40\times$$ OOD transfer gain over a video backbone on RoboTwin <d-cite key="xera2026e05"></d-cite>, yet physical contact still nudges live rollouts off demonstrated trajectories. Coupling interactive 4D contact dynamics with online state correction inside a bounded 3D representation remains an open problem at the intersection of 3D vision and robotics.

Feed-forward 3D models compressed reconstruction latency from minutes to milliseconds in just a few years. Turning those fast amortized solvers into world substrates we can trust in real deployments now comes down to bounded loop-consistent memory, wide-baseline occlusion generation, metric 4D supervision, and clean interfaces to physics, code, and control.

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
  document.querySelectorAll('iframe.widget-frame').forEach(bindIframe);
  window.addEventListener('resize', function() {
    document.querySelectorAll('iframe.widget-frame').forEach(fitIframe);
  });
})();
</script>
