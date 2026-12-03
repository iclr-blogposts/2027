---
layout: distill
title: "From Amortized Solvers to World Substrates: Feed-Forward 3D Models"
description: "Feed-forward 3D networks have moved from calibrated sparse-view novel-view regressors to multi-view geometry transformers that predict cameras, depth, pointmaps, and Gaussians in a single pass. Sub-second inference alone does not produce a general 3D foundation model: current architectures still struggle with pixel-bound memory growth on long streams, conditional-mean blur under occlusion, and mismatches between rendering primitives, programmatic CAD structure, and simulation-ready meshes. Tracing feed-forward systems across geometry estimation, scene representations, programmatic reconstruction, streaming memory, 4D tracking, and robotic control shows where view-synthesis metrics miss deployment failures and how feed-forward 3D backbones are combining with generative priors."
date: 2027-04-30
future: true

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
    color: var(--global-text-color-light, #475569);
    margin-top: 0.65rem;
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
---

## 1. Fast Inference vs. General-Purpose 3D Models

A network can take two calibrated photographs of an apartment living room and emit 200,000 renderable 3D Gaussians in 44 milliseconds, reaching 26.39 dB PSNR on RealEstate10K <d-cite key="chen2024mvsplat"></d-cite>. Another network can take an uncalibrated stack of a hundred photographs and jointly predict camera poses, metric depth, dense pointmaps, and 3D point tracks in roughly a second <d-cite key="wang2025vggt"></d-cite>. Both systems are frequently grouped under the single label "feed-forward 3D." Treating them as instances of the same capability—or equating sub-second inference with a general 3D foundation model—blurs the practical differences between narrow amortized regressors and reusable 3D backbones.

To separate the two regimes, start from the inverse problem solved by per-scene neural reconstruction. Given a multi-view set of $$N$$ RGB images $$\mathcal{I} = \{I_i\}_{i=1}^N$$ (each $$I_i \in \mathbb{R}^{H \times W \times 3}$$ of pixel height $$H$$ and width $$W$$) and camera parameters $$\mathcal{C} = \{(\mathbf{K}_i, \mathbf{R}_i, \mathbf{t}_i)\}_{i=1}^N$$—usually estimated upstream by incremental Structure-from-Motion such as **COLMAP** <d-cite key="schonberger2016colmap"></d-cite>, where $$\mathbf{K}_i \in \mathbb{R}^{3 \times 3}$$ denotes camera intrinsics and $$(\mathbf{R}_i, \mathbf{t}_i) \in \mathrm{SE}(3)$$ (with rotation $$\mathbf{R}_i \in \mathrm{SO}(3)$$ and translation $$\mathbf{t}_i \in \mathbb{R}^3$$) denotes the camera-to-world pose—neural radiance fields (**NeRF** <d-cite key="mildenhall2020nerf"></d-cite>) and per-scene **3D Gaussian Splatting (3DGS)** <d-cite key="kerbl20233dgs"></d-cite> optimize a scene-specific parameter vector $$\theta$$ through a differentiable renderer $$\mathcal{R}$$:

<div class="cad-eq">
$$
\theta^\star(\mathcal{I}, \mathcal{C}) \;=\; \arg\min_{\theta} \sum_{i=1}^{N} \mathcal{L}_{\text{photo}}\!\Big(\mathcal{R}(G_\theta;\, \mathbf{K}_i, \mathbf{R}_i, \mathbf{t}_i),\, I_i\Big) \;+\; \lambda\,\mathcal{L}_{\text{reg}}(G_\theta),
$$
</div>

where $$G_\theta$$ is the parameterized 3D scene representation, $$\theta^\star(\mathcal{I}, \mathcal{C})$$ is its scene-specific optimum, $$\mathcal{L}_{\text{photo}}$$ measures photometric error between the rendered view and observed image $$I_i$$, and $$\mathcal{L}_{\text{reg}}(G_\theta)$$ applies geometric or opacity regularization weighted by $$\lambda \ge 0$$. Per-scene optimization achieves high fidelity on dense calibrated captures, though it takes minutes to hours of gradient descent per scene and retains no prior across instances.

Early feed-forward 3D networks—building on deep multi-view stereo (**MVSNet** <d-cite key="yao2018mvsnet"></d-cite>) and generalizable radiance fields (**pixelNeRF**, **IBRNet**, **GeoNeRF**, **MuRF** <d-cite key="yu2021pixelnerf,wang2021ibrnet,johari2022geonerf,xu2024murf"></d-cite>)—replaced that inner optimization loop with a pretrained network $$f_\phi : (\mathcal{I}, \mathcal{C}) \mapsto G_{\hat{\theta}}$$ whose cross-scene weights $$\phi$$ directly predict scene parameters $$\hat{\theta}$$ in one forward pass. Statistically, this is amortized optimization: the network acts as an amortized solver for a fixed inverse problem. Amortization cuts runtime by three to four orders of magnitude, yet keeps the model tied to its training assumptions: known camera poses, narrow sparse-view baselines, rigid static scenes, a privileged first frame defining the coordinate origin, and a $$1\text{-to-}1$$ mapping from each input pixel to an emitted 3D primitive.

Step outside those assumptions and amortized regressors break down quickly. Increasing the input context from 12 to 36 views in a pixel-aligned Gaussian regressor triples primitive memory and lowers novel-view PSNR by 2.51 dB <d-cite key="itkin2026globalsplat"></d-cite>. Moving a test camera off the capture path leaves floating translucent splats detached from physical surfaces <d-cite key="shi2026pmloss"></d-cite>. Streaming 9,500 frames through a building exhausts 80 GB of GPU memory under dense global attention, and constant-memory recurrent states drift until Chamfer Distance worsens by $$16\times\text{–}29\times$$ <d-cite key="yuan2026infinitevggt"></d-cite>. Passing an unmeshed point cloud or Gaussian cloud into a rigid-body simulator provides no contact geometry without offline surface extraction <d-cite key="wang2026trisplat"></d-cite>.

Recent progress in feed-forward 3D came mainly from decoupling inputs, frame ordering, and output formats:

1. **Input decoupling (from calibrated pairs to optional-prior prompting).** Geometry models dropped extrinsic poses <d-cite key="wang2024dust3r,ye2025noposplat"></d-cite>, then dropped intrinsics <d-cite key="wang2025vggt,jiang2025anysplat"></d-cite>, and moved toward optional-prior conditioning: factorizing geometry so one checkpoint runs on uncalibrated RGB alone and still incorporates poses, intrinsics, depth, or partial maps whenever sensors supply them <d-cite key="keetha2025mapanything,liu2025worldmirror,lin2026da3"></d-cite>.
2. **Frame and order decoupling (from View-0 anchors and fixed batches to equivariance and persistent state).** Permutation-equivariant transformers removed reference-frame privilege for unordered image sets <d-cite key="wang2026pi3"></d-cite>. On long video streams, bounded caches, test-time fast weights, and SLAM-style memory partitions replaced quadratic offline batches <d-cite key="wang2025cut3r,chen2025ttt3r,chen2026lingbotmap,xu2026vggtlongpp"></d-cite>.
3. **Output decoupling (from per-pixel primitives to compact latents and task-specific decoders).** Removing the $$1\text{-to-}1$$ link between image pixels and emitted primitives lets a compact spatial state feed different downstream heads: lightweight Gaussians for real-time rendering <d-cite key="wang2025zpressor,wang2026volsplat,itkin2026globalsplat"></d-cite>, PBR O-Voxels, oriented triangles, or executable CAD/Blender programs for physics and editing <d-cite key="xiang2026trellis2,wang2026trisplat,rukhovich2025cadrecode,dai2025meshcoder"></d-cite>, continuous spacetime queries for 4D motion <d-cite key="liu2025traceanything,zhang2025d4rt"></d-cite>, and future-3D states for robotic manipulation <d-cite key="xera2026e05"></d-cite>.

Figure 1 contrasts three points along this progression: calibrated sparse-view Gaussian regression, uncalibrated multi-view geometry estimation, and native 3D PBR mesh synthesis.

<figure class="l-page cad-fig">
  <div class="media-grid-3">
    <div class="media-tile">
      <video autoplay loop muted playsinline controls preload="metadata">
        <source src="{{ 'assets/img/2027-04-30-amortized-solvers-to-world-substrates/demo-mvsplat.mp4' | relative_url }}" type="video/mp4">
      </video>
      <div class="media-label"><strong>Gen 1 · MVSplat</strong> <d-cite key="chen2024mvsplat"></d-cite> — Calibrated sparse-view cost volume to pixel-aligned 3DGS (44 ms, 12M params).</div>
    </div>
    <div class="media-tile">
      <video autoplay loop muted playsinline controls preload="metadata">
        <source src="{{ 'assets/img/2027-04-30-amortized-solvers-to-world-substrates/demo-vggt.mp4' | relative_url }}" type="video/mp4">
      </video>
      <div class="media-label"><strong>Gen 2 · VGGT</strong> <d-cite key="wang2025vggt"></d-cite> — Uncalibrated 1.2B geometry transformer predicting cameras, depth, and pointmaps in &lt;1 s.</div>
    </div>
    <div class="media-tile">
      <video autoplay loop muted playsinline controls preload="metadata">
        <source src="{{ 'assets/img/2027-04-30-amortized-solvers-to-world-substrates/demo-trellis2.mp4' | relative_url }}" type="video/mp4">
      </video>
      <div class="media-label"><strong>Gen 4 · TRELLIS.2</strong> <d-cite key="xiang2026trellis2"></d-cite> — Native O-Voxel sparse 3D latents decoding simulation-ready hard-surface PBR meshes.</div>
    </div>
  </div>
  <figcaption><strong>Figure 1. Three feed-forward 3D inference regimes.</strong> Left: calibrated sparse-view rendering (MVSplat, project demo). Center: uncalibrated multi-view geometric reconstruction (VGGT, Colosseum demo). Right: native 3D latent synthesis of hard-surface PBR meshes (TRELLIS.2, O-Voxel project demo).</figcaption>
</figure>

Even after these decouplings, hard constraints remain. Dense global attention over visual patch tokens (scaling as $$O(N H W)$$ tokens at fixed patch size) scales quadratically even though up to 94% of attention entries are redundant on long sequences and deep layers collapse onto narrow anchor stripes <d-cite key="shen2026fastvggt,saxena2026zebra3d"></d-cite>; meanwhile, 1D streaming caches still drift on physical loops <d-cite key="yuan2026infinitevggt,xu2026vggtlongpp"></d-cite>. On occluded surfaces where the conditional posterior $$p(Y \mid \mathcal{I})$$ over unobserved 3D geometry or novel views $$Y$$ given observed images $$\mathcal{I}$$ is multimodal, deterministic regression averages plausible shapes into blurry low-density geometry or cross-frame flicker <d-cite key="zheng2026prism,jin2025lvsm"></d-cite>. No single explicit representation simultaneously supports large-scale training, real-time rendering, parametric CAD editing, physical contact, and 4D identity, and dynamic 4D reconstruction remains constrained by sparse metric 4D supervision <d-cite key="zhang2025monst3r,liu2025traceanything,zhang2025d4rt"></d-cite>.

Higher sparse-view interpolation PSNR alone will not close these gaps. Moving from fast reconstructors to reusable 3D backbones requires bounded-memory, uncertainty-aware representations that stay deterministic on observed parallax yet synthesize plausible 3D tokens under occlusion. Those same representations must close loops over thousands of frames and decode cleanly into rendering, simulation, programmatic editing, 4D tracking, and robotic control heads.

---

## 2. Four Generations of Feed-Forward 3D

Grouping feed-forward 3D systems into four generations clarifies how each wave addressed the limiting constraint of the previous one.

### 2.1 Generation 1: Amortized View-Synthesis Solvers

Generation 1 demonstrated that cross-scene pretraining can replace minutes of per-scene radiance optimization with a sub-second forward pass. At the object level, **LRM** trained a 500M-parameter image-to-triplane transformer on roughly one million objects, showing that joint synthetic (Objaverse) and real (MVImgNet) pretraining lifts unseen-object PSNR to 19.0 dB over either source alone (15.5 dB and 17.5 dB) <d-cite key="hong2024lrm"></d-cite>. Multi-view, Gaussian, and mesh extensions (**Instant3D**, **LGM**, **GRM**, **InstantMesh**, **MeshLRM**, **Long-LRM** <d-cite key="li2024instant3d,tang2024lgm,xu2024grm,xu2024instantmesh,wei2024meshlrm,ziwen2025longlrm"></d-cite>) broadened object and 360° coverage, though volumetric ray marching over triplanes stayed expensive on unconstrained scenes.

Scene-level real-time synthesis replaced ray marching with rasterizable 3D Gaussians. **Splatter Image** showed single-view pixel-to-Gaussian unprojection <d-cite key="szymanowicz2024splatterimage"></d-cite>, and **pixelSplat** established the standard calibrated-pair pipeline: cross-view epipolar attention followed by probabilistic per-pixel depth sampling and unprojection <d-cite key="charatan2024pixelsplat"></d-cite>. With 125.4M parameters, pixelSplat reached 25.89–26.09 dB PSNR on RealEstate10K and 28.14–28.27 dB on ACID in 0.102 s, though it did not deduplicate Gaussians across views, could not synthesize geometry outside observed pixels, and paid a high memory cost for epipolar attention.

Follow-up calibrated 3DGS architectures targeted that memory and depth bottleneck directly. **MVSplat** replaced epipolar attention with plane-sweeping cost volumes, shrinking model size $$10\times$$ to 12.0M parameters, cutting latency to 44 ms (22 FPS), and reaching 26.39 dB PSNR on RealEstate10K <d-cite key="chen2024mvsplat"></d-cite>, followed by hierarchical and wide-coverage variants (**HiSplat**, **TranSplat**, **MVSplat360**, **FreeSplat** <d-cite key="tang2025hisplat,zhang2025transplat,chen2024mvsplat360,wang2024freesplat"></d-cite>)<d-footnote>Plane-sweeping cost volumes score patch correspondence along epipolar depth hypotheses under a Lambertian photo-consistency assumption; specular reflections and glass violate photo-consistency, creating depth holes that unproject into misaligned floating splats.</d-footnote>. **GS-LRM** showed that a 300M-parameter self-attention transformer over pose-embedded patches can omit explicit cost volumes (~0.23 s on an A100) <d-cite key="zhang2024gslrm"></d-cite>. **DepthSplat** fused pretrained monocular depth features from Depth Anything into multi-view cost volumes, reconstructing 12 views at $$512 \times 960$$ in 0.6 s and showing that photometric 3DGS loss improves depth accuracy <d-cite key="xu2025depthsplat"></d-cite>.

Late Generation 1 designs tested both edges of this setup. **LVSM** dropped explicit 3D primitives altogether, mapping posed image patches and target Plücker rays directly to RGB via attention and reaching 28.65 dB PSNR on 12-view RealEstate10K. Dropping explicit geometry removed blurred splats in unobserved regions at the cost of no persistent 3D structure and noticeable high-frequency flicker <d-cite key="jin2025lvsm"></d-cite>. In the opposite direction, pose-free Gaussian regressors removed the upstream COLMAP dependency: **NoPoSplat** dropped extrinsics in camera 0's frame with known intrinsics $$\{\mathbf{K}_i\}_{i=1}^N$$ <d-cite key="ye2025noposplat"></d-cite>, followed by **Splatt3R**, **FLARE**, and **YoNoSplat** <d-cite key="smart2024splatt3r,zhang2025flare,ye2026yonosplat"></d-cite>, and **AnySplat** predicted intrinsics, extrinsics, and Gaussians jointly from unconstrained images using geometry-transformer features <d-cite key="jiang2025anysplat"></d-cite>. Even pose-free regressors kept per-pixel primitive growth, emitting 3.31M Gaussians by 36 views. Figure 2 contrasts Generation 1 calibrated view synthesis in DepthSplat against the uncalibrated geometry backbones of Generation 2.

<figure class="l-body-outset cad-fig">
  <div class="media-grid-2">
    <div class="media-tile">
      <video autoplay loop muted playsinline controls preload="metadata">
        <source src="{{ 'assets/img/2027-04-30-amortized-solvers-to-world-substrates/demo-depthsplat.mp4' | relative_url }}" type="video/mp4">
      </video>
      <div class="media-label"><strong>Gen 1 · DepthSplat</strong> <d-cite key="xu2025depthsplat"></d-cite> — Calibrated cost-volume + monocular-depth 3DGS synthesis on RealEstate10K.</div>
    </div>
    <div class="media-tile">
      <video autoplay loop muted playsinline controls preload="metadata">
        <source src="{{ 'assets/img/2027-04-30-amortized-solvers-to-world-substrates/demo-da3.mp4' | relative_url }}" type="video/mp4">
      </video>
      <div class="media-label"><strong>Gen 2 · Depth Anything 3</strong> <d-cite key="lin2026da3"></d-cite> — Single plain ViT inferring uncalibrated multi-room geometry and camera trajectory.</div>
    </div>
  </div>
  <figcaption><strong>Figure 2. Comparison of Generation 1 and Generation 2 inference.</strong> Generation 1 models such as DepthSplat synthesize novel views from calibrated inputs (left, RealEstate10K project demo), whereas Generation 2 backbones such as Depth Anything 3 regress unified depth-ray geometry and camera poses from uncalibrated image streams (right, project demo).</figcaption>
</figure>

### 2.2 Generation 2: Generalist Geometry Transformers

Generation 2 unified classical multi-view geometry tasks—monocular depth, stereo matching, relative pose, Structure-from-Motion, and dense triangulation—under a single regression objective. Building on cross-view masked image modeling (**CroCo / CroCo v2** <d-cite key="weinzaepfel2022croco,weinzaepfel2023crocov2"></d-cite>), differentiable SfM and ray-based camera parameterizations (**VGGSfM**, **GLOMAP**, **Cameras as Rays**, **PRoPE** <d-cite key="wang2024vggsfm,pan2024glomap,zhang2024camerasasrays,li2025prope"></d-cite>), and zero-shot monocular metric depth (**Metric3D v2**, **Depth Anything V2**, **UniDepthV2**, **Depth Pro**, **MoGe-2** <d-cite key="hu2024metric3dv2,yang2024depthanythingv2,piccinelli2025unidepthv2,bochkovskii2025depthpro,wang2025moge2"></d-cite>), **DUSt3R** trained a 571M-parameter ViT encoder and cross-attention decoders to map an uncalibrated pair $$(I_1, I_2)$$ to dense 3D pointmaps $$\hat{\mathbf{X}}_1^1, \hat{\mathbf{X}}_2^1 \in \mathbb{R}^{H \times W \times 3}$$ expressed in camera 1's coordinate frame, supervised against ground-truth pointmaps $$\mathbf{X}_1^1, \mathbf{X}_2^1$$ using a scale-normalized confidence loss <d-cite key="wang2024dust3r"></d-cite>:

<div class="cad-eq">
$$
\mathcal{L}_{\text{conf}} \;=\; \sum_{i \in \{1,2\}} \sum_{\mathbf{u} \in \Omega_i} \left( C_i(\mathbf{u})\,\left\|\frac{1}{z}\,\hat{\mathbf{X}}_i^1(\mathbf{u}) - \frac{1}{\bar{z}}\,\mathbf{X}_i^1(\mathbf{u})\right\|_2 \;-\; \beta \log C_i(\mathbf{u}) \right),
$$
</div>

where $$\Omega_i$$ denotes the set of valid 2D pixel coordinates $$\mathbf{u} = (u, v)$$ in view $$i$$, $$z$$ and $$\bar{z}$$ are the mean Euclidean distances of valid predicted and ground-truth 3D points to the origin that normalize projective scale<d-footnote>Scale normalization by \(z\) and \(\bar{z}\) resolves projective ambiguity on uncalibrated SfM corpora such as MegaDepth or Co3Dv2, whereas metric training splits omit normalization so the model recovers absolute scale when intrinsics or metric priors permit.</d-footnote>, $$C_i(\mathbf{u}) > 1$$ is the predicted per-pixel confidence (parameterized as $$1 + \exp(\cdot)$$) that down-weights sky and depth discontinuities, and $$\beta > 0$$ weights the confidence regularizer. **MASt3R** added dense 3D-grounded local descriptors (689M parameters) to improve wide-baseline matching and unconstrained SfM (**MASt3R-SfM** <d-cite key="leroy2024mast3r,duisterhof2025mast3rsfm"></d-cite>). Because both models operate on pairs, reconstructing $$N$$ views required $$O(N^2)$$ forward passes and slow global alignment (~1 FPS, running out of A100 memory near 48 views).

Parallel multi-view transformers removed pairwise post-alignment in 2025. **Fast3R** ran global self-attention across 1,000+ images in parallel at **65.8 FPS** on KITTI, with coarser depth accuracy (Sintel AbsRel 0.638 vs. VGGT's 0.299) <d-cite key="yang2025fast3r"></d-cite>, alongside **MUSt3R** <d-cite key="cabon2025must3r"></d-cite>. **VGGT** trained a 1.2B-parameter transformer with $$L = 24$$ blocks alternating frame-wise and global cross-view self-attention across 17+ 3D datasets, jointly predicting cameras, depth, world pointmaps, and 3D tracks in under one second and reaching **88.2 AUC@30 on CO3Dv2 without bundle adjustment** <d-cite key="wang2025vggt"></d-cite>. Still, VGGT remained tied to a privileged frame-0 coordinate anchor, degraded under strong non-rigid motion or non-pinhole lenses, and hit quadratic $$O(N^2)$$ memory past ~100 views.

Subsequent architectures relaxed these limits along separate axes:

1. **Permutation equivariance ($$\pi^3$$).** Anchoring world coordinates to frame 0 breaks input symmetry whenever frame 0 is blurry or has weak overlap. **$$\pi^3$$** (959M parameters) removed frame-order positional embeddings and the reference-camera token so that for any permutation $$\sigma \in \mathfrak{S}_N$$ in the symmetric group on $$N$$ views, the network $$f$$ satisfies $$f(I_{\sigma(1)}, \dots, I_{\sigma(N)}) = \sigma\big(f(I_1, \dots, I_N)\big)$$. Predicting camera poses and scale-invariant local pointmaps up to a shared global similarity transform ($$\mathrm{Sim}(3)$$) pushed throughput to **57.4 FPS on KITTI** (vs. VGGT's 43.2 FPS) and lowered video depth error on Sintel (0.233 AbsRel), Bonn (0.049), and KITTI (0.038) <d-cite key="wang2026pi3"></d-cite>.
2. **Factorized metric geometry with optional priors (MapAnything and WorldMirror).** Robotics and AR systems often provide partial calibration, odometry, or sparse LiDAR depth. **MapAnything** factorizes each view's metric world-frame pointmap $$\mathbf{X}_i(\mathbf{u}) \in \mathbb{R}^3$$ at pixel $$\mathbf{u} = (u, v)$$ into camera-local unit ray directions $$\mathbf{r}_i^{\text{cam}}(\mathbf{u}) \in \mathbb{S}^2$$, up-to-scale local ray depth $$D_i(\mathbf{u}) > 0$$, up-to-scale camera-to-world pose $$(\mathbf{R}_i, \mathbf{t}_i) \in \mathrm{SE}(3)$$, and a global metric scale factor $$s \in \mathbb{R}_+$$:

<div class="cad-eq">
$$
\mathbf{X}_i(\mathbf{u}) \;=\; s \cdot \Big( \mathbf{R}_i \,\big(D_i(\mathbf{u})\,\mathbf{r}_i^{\text{cam}}(\mathbf{u})\big) \;+\; \mathbf{t}_i \Big),
$$
</div>

so any subset of known intrinsics, poses, depth, or scale can condition a single checkpoint across 12+ geometric tasks <d-cite key="keetha2025mapanything"></d-cite> (Figure 3). **WorldMirror** extended optional-prior prompting to joint prediction of point clouds, depth, cameras, normals, and 3D Gaussians in one pass, alongside related prior-fusion models (**Pow3R**, **OmniVGGT** <d-cite key="liu2025worldmirror,jang2025pow3r,peng2026omnivggt"></d-cite>).
3. **Plain-ViT depth-ray scaling (Depth Anything 3).** **Depth Anything 3 (DA3)** removed alternating-attention custom blocks and multi-loss geometric heads <d-cite key="lin2026da3"></d-cite>. A single vanilla DINOv2 ViT with input-adaptive cross-view self-attention—trained via teacher-student distillation on a unified depth-ray target over public datasets—outperformed VGGT across camera-pose and unposed reconstruction benchmarks (Figure 4). **DA3-Large (0.36B)** beat **1.19B VGGT** by +7.8 mean unposed F1 (64.9% vs. 57.1%) with $$3.3\times$$ fewer parameters, and **DA3-Giant (1.10B)** reached 94.3% mean AUC@30 and 73.7% mean F1<d-footnote>Across the five-dataset pose suite in DA3 Table 2 (HiRoom, ETH3D, DTU, 7-Scenes, ScanNet++), DA3-Giant averages 94.3% AUC@30 versus VGGT's 89.7% and improves fine-threshold AUC@3 by 35.7% on average (44.3% on the expanded benchmark revision), and also supports a plug-and-play GS-DPT Gaussian rendering branch.</d-footnote>.

<figure class="l-body cad-fig">
  <div class="media-tile">
    <video autoplay loop muted playsinline controls preload="metadata">
      <source src="{{ 'assets/img/2027-04-30-amortized-solvers-to-world-substrates/demo-mapanything.mp4' | relative_url }}" type="video/mp4">
    </video>
    <div class="media-label"><strong>MapAnything</strong> <d-cite key="keetha2025mapanything"></d-cite> — Factorized metric 3D reconstruction from aerial video with optional prior conditioning.</div>
  </div>
  <figcaption><strong>Figure 3. Factorized ray-depth-pose-scale reconstruction in MapAnything.</strong> Separating global metric scale \(s\) from local rays and depth allows the same model to run on raw RGB video or incorporate sensor intrinsics, odometry, and sparse depth when available (project demo).</figcaption>
</figure>

<figure class="l-body-outset cad-fig">
  <img class="chart-svg" src="{{ 'assets/img/2027-04-30-amortized-solvers-to-world-substrates/chart-02-geometry-pose-progression.svg' | relative_url }}" alt="Two-panel plot of multi-view camera pose AUC@30 and unposed 3D reconstruction F1 across DUSt3R, Fast3R, MapAnything, VGGT, pi3, DA3-Large, and DA3-Giant" loading="lazy">
  <figcaption><strong>Figure 4. Pose and unposed geometry progression across Generation 2 models (Depth Anything 3 Tables 2 and 3 <d-cite key="lin2026da3"></d-cite>).</strong> (a) Camera pose AUC@30 on HiRoom, ETH3D, ScanNet++, and the 5-dataset mean (including DTU and 7-Scenes). (b) Mean unposed 3D reconstruction F1 across HiRoom, ETH3D, 7-Scenes, and ScanNet++. With a plain ViT and depth-ray objective, 0.36B DA3-Large surpasses 1.19B VGGT by 7.8 F1 points.</figcaption>
</figure>

### 2.3 Generations 3 and 4: Streaming Inference and Generative Convergence

Once Generation 2 handled static 30-view geometry in under a second, **Generation 3** shifted attention to **1,000–10,000-frame scaling** and **dynamic 4D scenes**. To rein in pixel-aligned Gaussian bloat, **ZPressor** <d-cite key="wang2025zpressor"></d-cite>, **PM-Loss** <d-cite key="shi2026pmloss"></d-cite>, **VolSplat** <d-cite key="wang2026volsplat"></d-cite>, **UniQueR** <d-cite key="peng2026uniquer"></d-cite>, and **GlobalSplat** <d-cite key="itkin2026globalsplat"></d-cite> decoupled primitive count from frame count; in parallel, **FastVGGT** <d-cite key="shen2026fastvggt"></d-cite> and **Zebra3D** <d-cite key="saxena2026zebra3d"></d-cite> exploited deep-layer token sparsity for $$4\times\text{–}7.1\times$$ speedups at 1,000+ views. For online streams, **Spann3R** <d-cite key="wang2025spann3r"></d-cite> and **CUT3R** <d-cite key="wang2025cut3r"></d-cite> paved the way for causal KV-caches (**StreamVGGT**, **STream3R** <d-cite key="zhuo2025streamvggt,lan2026stream3r"></d-cite>), online test-time fast weights (**TTT3R**, **LaCT**, **tttLRM** <d-cite key="chen2025ttt3r,zhang2025lact,wang2026tttlrm"></d-cite>), bounded SLAM-style caches (**InfiniteVGGT**, **LingBot-Map** <d-cite key="yuan2026infinitevggt,chen2026lingbotmap"></d-cite>), and neural frontends paired with explicit $$\mathrm{Sim}(3)$$ scale-graph backends (**VGGT-Long**, **VGGT-Long++** <d-cite key="deng2025vggtlong,xu2026vggtlongpp"></d-cite>). Dynamic 4D evolved from per-frame pointmaps (**MonST3R**, **Easi3R** <d-cite key="zhang2025monst3r,chen2025easi3r"></d-cite>) toward joint tracking (**St4RTrack** <d-cite key="feng2025st4rtrack"></d-cite>), B-spline trajectory fields (**Trace Anything** <d-cite key="liu2025traceanything"></d-cite>), and linear-cost spacetime queries (**D4RT** <d-cite key="zhang2025d4rt"></d-cite>).

**Generation 4** brought deterministic reconstruction together with native 3D generation, programmatic CAD synthesis, and embodied world modeling. Sparse 3D latents (**TRELLIS**, **Hunyuan3D 2.0**, **TRELLIS.2** O-Voxels, **ZipTok3D** <d-cite key="xiang2025trellis,hunyuan2025hunyuan3d2,xiang2026trellis2,lin2027ziptok3d"></d-cite>) and oriented scene triangles (**TriSplat** <d-cite key="wang2026trisplat"></d-cite>) targeted simulation-ready surface meshes. At the same time, **Aether**, **FantasyWorld**, **Gen3R**, **RecGen3D**, **HY-World 2.0**, **PRISM**, and the frozen-token flow matcher **DensiTok** combined deterministic geometry with generative occlusion completion <d-cite key="zhu2025aether,dai2026fantasyworld,huang2026gen3r,huang2026recgen3d,hunyuan2026hyworld2,zheng2026prism,lee2026densitok"></d-cite>. In robotics, **E0.5** placed a 3D foundation backbone directly inside a world-action model predicting future 3D geometry alongside control actions, reaching **79.90% randomized OOD manipulation success** on RoboTwin where a video-backbone baseline scored 1.92% <d-cite key="xera2026e05,mu2025robotwin"></d-cite>.

---

## 3. Scene Representations and Programmatic Reconstruction

Different downstream tasks place conflicting demands on 3D outputs. Real-time graphics favors rasterizable 3D Gaussians, large-scale pretraining favors dense pointmaps or depth-ray maps, physics engines need explicit surface meshes, CAD workflows expect editable parametric programs, and long-horizon agents need bounded latent memory. No single explicit representation satisfies all five requirements simultaneously.

### 3.1 Pointmaps and Depth-Ray Fields

Pointmaps and depth-ray parameterizations worked well for Generation 2 because 3D training datasets come in incompatible formats: noisy active depth (ARKitScenes, ScanNet++), sparse COLMAP triangulations (Co3Dv2, MegaDepth, DL3DV), and exact synthetic Z-buffers (Objaverse, HyperSim). Projecting each source into a per-pixel world-frame ray-depth product $$\mathbf{X}_i(\mathbf{u}) = \mathbf{o}_i + D_i^{\text{w}}(\mathbf{u})\,\mathbf{r}_i^{\text{w}}(\mathbf{u})$$—where $$\mathbf{o}_i \in \mathbb{R}^3$$ is camera $$i$$'s optical center in world coordinates, $$\mathbf{r}_i^{\text{w}}(\mathbf{u}) = \mathbf{R}_i\,\mathbf{r}_i^{\text{cam}}(\mathbf{u}) \in \mathbb{S}^2$$ is the world-frame unit ray direction through pixel $$\mathbf{u} = (u, v)$$, and $$D_i^{\text{w}}(\mathbf{u}) > 0$$ is the world-scale ray depth—lets a standard ViT train across all of them with one loss <d-cite key="wang2024dust3r,wang2025vggt,lin2026da3"></d-cite>.

For downstream execution, pointmaps carry practical trade-offs: an unconnected 2.5D point sheet lacks surface connectivity or an inside-outside sign, so physics simulators cannot compute contact normals without TSDF fusion or Poisson meshing; raw colored points open cracks under camera translation, requiring an extra Gaussian rendering head <d-cite key="lin2026da3,liu2025worldmirror"></d-cite>; and pixel coupling scales memory linearly with total image area—100 views at $$518 \times 518$$ produce 26.8 million mostly redundant points <d-cite key="keetha2025mapanything"></d-cite>.

### 3.2 3D Gaussian Splatting and Dense-View Inversion

3DGS closes the rendering gap via tile-based differentiable alpha compositing over anisotropic ellipsoids $$G_k = (\boldsymbol{\mu}_k, \boldsymbol{\Sigma}_k, \alpha_k, \mathbf{c}_k(\mathbf{d}))$$, where $$\boldsymbol{\mu}_k \in \mathbb{R}^3$$ is the 3D center, $$\boldsymbol{\Sigma}_k \in \mathbb{R}^{3 \times 3}$$ is the symmetric positive-definite covariance matrix, $$\alpha_k \in [0, 1]$$ is the base opacity, and $$\mathbf{c}_k(\mathbf{d}) \in \mathbb{R}^3$$ is the view-dependent RGB radiance along unit viewing direction $$\mathbf{d} \in \mathbb{S}^2$$. Sorting the $$N_g$$ primitives overlapping a camera ray $$\mathbf{r}$$ (with direction $$\mathbf{d}$$) from front to back yields the rendered RGB color $$\hat{\mathbf{c}}(\mathbf{r}) \in \mathbb{R}^3$$:

<div class="cad-eq">
$$
\hat{\mathbf{c}}(\mathbf{r}) \;=\; \sum_{k=1}^{N_g} T_k\,\alpha_k^{\text{2D}}(\mathbf{r})\,\mathbf{c}_k(\mathbf{d}),
\qquad
T_k \;=\; \prod_{j=1}^{k-1}\!\big(1 - \alpha_j^{\text{2D}}(\mathbf{r})\big),
$$
</div>

where $$\alpha_k^{\text{2D}}(\mathbf{r}) \in [0, 1]$$ is the effective screen-space opacity obtained by modulating $$\alpha_k$$ with the projected 2D Gaussian density at ray $$\mathbf{r}$$'s pixel, and $$T_k$$ is the accumulated transmittance across preceding primitives $$j < k$$ (with $$T_1 = 1$$). Rasterization runs at 200–500 FPS, but training feed-forward 3DGS mainly under photometric supervision introduces two coupled failure modes:

1. **Floating splats and depth-edge fragmentation.** View-dependent radiance $$\mathbf{c}_k(\mathbf{d})$$ and semi-transparent opacity $$\alpha_k$$ can compensate for depth errors along training camera paths, allowing pixel-aligned networks to place stretched floating Gaussians in mid-air near foreground-background boundaries. **PM-Loss** showed this directly (Figure 5): unconstrained DepthSplat unprojects flying-pixel streaks off architectural edges, whereas regularizing predicted depths against pretrained pointmap priors pulls Gaussians back onto true surfaces with zero inference overhead <d-cite key="shi2026pmloss"></d-cite>.
2. **Dense-view PSNR inversion.** Adding input views should improve reconstruction quality, yet Figure 6 (GlobalSplat Table 1 and ZPressor on RealEstate10K across $$N \in \{12, 24, 36\}$$ views <d-cite key="itkin2026globalsplat,xu2025depthsplat,ye2025noposplat,jiang2025anysplat,wang2025zpressor"></d-cite>) shows the opposite for pixel-aligned regressors. Because each frame emits a new layer of primitives without cross-view fusion, **DepthSplat** grows from 786K to **2.36M Gaussians**, **NoPoSplat** to **1.81M**, and **AnySplat** to **3.31M**. Overlapping depth-noisy splat shells degrade rendering quality: **DepthSplat's PSNR falls 2.51 dB** (21.35 $$\to$$ 18.84 dB) and NoPoSplat flattens (21.26 $$\to$$ 21.19 dB).

<figure class="l-body-outset cad-fig">
  <img src="{{ 'assets/img/2027-04-30-amortized-solvers-to-world-substrates/fig-pmloss-floaters.jpg' | relative_url }}" alt="Qualitative comparison from PM-Loss showing DepthSplat flying-pixel Gaussian streaks versus pointmap-regularized geometry" loading="lazy">
  <figcaption><strong>Figure 5. Depth fragmentation and floating Gaussians in pixel-aligned 3DGS (PM-Loss <d-cite key="shi2026pmloss"></d-cite>, Figure 1).</strong> Left: photometric supervision alone lets DepthSplat unproject floating Gaussian streaks into empty space even when near-trajectory renders look reasonable. Right: pointmap-guided depth regularization (PM-Loss) constrains primitives onto physical facade surfaces without adding inference cost.</figcaption>
</figure>

<figure class="l-body-outset cad-fig">
  <img class="chart-svg" src="{{ 'assets/img/2027-04-30-amortized-solvers-to-world-substrates/chart-01-dense-view-inversion.svg' | relative_url }}" alt="Two-panel plot of RealEstate10K Gaussian primitive count and dense-view PSNR from 12 to 36 input views" loading="lazy">
  <figcaption><strong>Figure 6. Dense-view primitive growth and PSNR inversion on RealEstate10K (GlobalSplat Table 1 <d-cite key="itkin2026globalsplat"></d-cite> and ZPressor <d-cite key="wang2025zpressor"></d-cite>).</strong> (a) Pixel-aligned models grow linearly to 1.81M–3.31M Gaussians at 36 views, whereas ZPressor-6 stays fixed at 393K and GlobalSplat-16K uses 165× fewer primitives than AnySplat at 24 views. (b) Overlapping depth-noisy splats reduce DepthSplat's PSNR by 2.51 dB from 12 to 36 views, whereas pixel-decoupled models hold at 28.5–29.4 dB.</figcaption>
</figure>

Recent Gaussian architectures broke away from pixel alignment along distinct paths. **ZPressor** split dense inputs into anchor and support views using an information-bottleneck cross-attention module, allowing existing 3DGS backbones to handle **100+ views (480P) on a single 80 GB GPU** and holding ZPressor-6 at **393K Gaussians and 28.50 dB PSNR** across 12–36 views, bounded mainly by anchor count on wide baselines <d-cite key="wang2025zpressor"></d-cite>. **VolSplat** unprojected multi-view features into sparse 3D voxels and decoded **voxel-aligned Gaussians** with a 3D U-Net, tying primitive density to scene geometry rather than frame count (Figure 7); on 6-view RealEstate10K, this raises PSNR to 31.30 dB over DepthSplat's 30.52 dB under a static-scene assumption <d-cite key="wang2026volsplat"></d-cite>. Pushing further toward global scene compression, **UniQueR** predicted Gaussians from sparse global 3D queries <d-cite key="peng2026uniquer"></d-cite>, and **GlobalSplat** decoded directly from global scene tokens—reaching 28.5 dB on 24-view RealEstate10K with **16K Gaussians (3.8 MB on disk, 1.79 GB VRAM, 77.9 ms inference)**, a $$165\times$$ reduction over AnySplat—though a fixed 16K budget limits unbounded outdoor capacity <d-cite key="itkin2026globalsplat"></d-cite>.

<figure class="l-body-outset cad-fig">
  <img src="{{ 'assets/img/2027-04-30-amortized-solvers-to-world-substrates/fig-volsplat-re10k.jpg' | relative_url }}" alt="Qualitative comparison on RealEstate10K from VolSplat comparing MVSplat, DepthSplat, GGN, AnySplat, WorldMirror, VolSplat, and Ground Truth" loading="lazy">
  <figcaption><strong>Figure 7. Reducing pixel-aligned ghosting with voxel-aligned 3DGS (VolSplat <d-cite key="wang2026volsplat"></d-cite>, Figure 4).</strong> On multi-view RealEstate10K scenes, pixel-aligned baselines (MVSplat, DepthSplat) show doubled wall edges, column ghosting, and floating splats (red boxes) from per-view depth inconsistency; sparse 3D voxel decoding fuses overlapping views in 3D before emitting primitives.</figcaption>
</figure>

### 3.3 Meshes, Oriented Triangles, and Sparse 3D Latents

Even a compact 16K-Gaussian cloud lacks explicit surface topology and physically based materials: extracting collision meshes from 3DGS via TSDF fusion or Poisson reconstruction takes tens to hundreds of seconds and frequently breaks thin structures. Direct surface representations attack this gap at both scene and asset scales.

At the **unposed scene scale**, **TriSplat** replaces Gaussians with **oriented triangle primitives** anchored to local pointmap tangent planes <d-cite key="wang2026trisplat"></d-cite>. Because the rendering primitives are already triangles, TriSplat exports simulation-usable meshes directly in **under 1.3 seconds**, doubling surface F1 over Gaussian-to-TSDF baselines on 6-view DL3DV (0.287 vs. DepthSplat's 0.145 and AnySplat's 0.093) and lowering Chamfer Distance from 1.012 to 0.613 (Figure 8, top). Its current limitation is topological: exported scenes are non-manifold triangle soups—sufficient for rasterization and rigid collision checks, not yet watertight for volumetric finite-element simulation—and triangle count still scales with input image resolution.

At the **asset scale**, native 3D latent diffusion progressed from unordered vector sets (**3DShape2VecSet**, **CLAY**, **Hunyuan3D 2.0** <d-cite key="zhang20233dshape2vecset,zhang2024clay,hunyuan2025hunyuan3d2"></d-cite>) and multi-format sparse voxel latents (**TRELLIS** SLAT <d-cite key="xiang2025trellis"></d-cite>) to **TRELLIS.2**'s field-free **O-Voxel** sparse dual grid <d-cite key="xiang2026trellis2"></d-cite>. Dropping 2D multi-view rendering supervision, O-Voxel encodes open, non-manifold, and internal surfaces along with PBR attributes (base color, roughness, metallic, opacity) via a $$16\times$$ sparse VAE: a $$1024^3$$ asset compresses into **9.6K latent tokens** (decoding in 0.301 s with 0.971 F1 on Toys4K) and generates in ~17 s with a 4B flow-matching transformer (Figure 8, bottom). Its main failure mode is sub-voxel aliasing—Quadratic Error Function vertex solving merges surfaces when two thin walls share one voxel—and training remains asset-centric. Pushing token compression further, **ZipTok3D** applies nested dropout to match 32-token variational baselines using 1 to 4 progressive tokens <d-cite key="lin2027ziptok3d"></d-cite>.

<figure class="l-body-outset cad-fig">
  <div class="media-tile" style="margin-bottom: 0.9rem;">
    <img src="{{ 'assets/img/2027-04-30-amortized-solvers-to-world-substrates/fig-trisplat-meshes.jpg' | relative_url }}" alt="Textured and geometric mesh comparisons on DL3DV from TriSplat versus MVSplat, DepthSplat, AnySplat, and YoNoSplat" loading="lazy">
    <div class="media-label"><strong>Scene-Scale Direct Meshes · TriSplat</strong> <d-cite key="wang2026trisplat"></d-cite> (Fig. 4) — Direct oriented-triangle meshes on 6/12/24-view DL3DV vs. Gaussian-to-TSDF exports.</div>
  </div>
  <div class="media-tile">
    <img src="{{ 'assets/img/2027-04-30-amortized-solvers-to-world-substrates/fig-trellis2-ovoxel-pbr.jpg' | relative_url }}" alt="High-resolution PBR assets, normal maps, and material channels generated by TRELLIS.2 O-Voxels" loading="lazy">
    <div class="media-label"><strong>Asset-Scale PBR O-Voxels · TRELLIS.2</strong> <d-cite key="xiang2026trellis2"></d-cite> (Fig. 5) — Open/non-manifold 3D topology with disentangled base color, metallic, roughness, and normal maps.</div>
  </div>
  <figcaption><strong>Figure 8. Direct mesh and PBR surface reconstruction at scene and asset scales.</strong> Top: regressing oriented triangles directly in TriSplat avoids the shrinkage and missing walls of post-hoc Gaussian-to-TSDF meshing and exports in &lt;1.3 s. Bottom: O-Voxel dual grids in TRELLIS.2 represent thin foliage, cages, and PBR materials in sparse 3D latent space.</figcaption>
</figure>

### 3.4 Programmatic and Code-Agent 3D Reconstruction

A different paradigm avoids continuous neural primitives altogether by framing 3D reconstruction as **programmatic inverse graphics**: a vision-language or multimodal coding agent writes executable **Blender Python, CadQuery, OpenSCAD, or USD** programs inside an iterative **render–compare–edit** loop.

Building on procedural scene generators (**Infinigen**, **Infinigen Indoors** <d-cite key="raistrick2023infinigen,raistrick2024infinigenindoors"></d-cite>) and neural program abstraction (**ShapeCoder** <d-cite key="jones2023shapecoder"></d-cite>), recent work splits roughly between direct reverse engineering and closed-loop agentic repair. On the **CAD and structured-mesh reverse-engineering** side, models map 3D point clouds or images straight to construction scripts: **CAD-Recode** pairs a point-cloud projector with an LLM to generate executable CadQuery Python from unordered point clouds <d-cite key="rukhovich2025cadrecode"></d-cite>; **Img2CAD** splits single-image reverse engineering into VLM-predicted global CAD structure and conditioned parameter regression <d-cite key="you2024img2cad"></d-cite>; **MeshCoder** converts indoor point clouds into modular, part-level Blender Python mesh code (Figure 9, left) <d-cite key="dai2025meshcoder"></d-cite>; and **Zero-to-CAD** scales agentic synthesis of CAD construction histories to million-scale procedural datasets <d-cite key="ataei2026zerotocad"></d-cite>. On the **agentic render–verify–repair** side, VLMs iterate against live execution feedback: **BlenderAlchemy** introduced iterative visual program editing with state verification <d-cite key="huang2024blenderalchemy"></d-cite>, **CADCodeVerify** and **IterCAD** repair code over multi-turn orthographic renders <d-cite key="alrashedy2024cadcode,wu2026itercad"></d-cite>, **LayoutVLM** combines VLM semantic constraints with differentiable 3D layout optimization <d-cite key="sun2025layoutvlm"></d-cite>, and **LL3M** and **3D-Generalist** use multi-agent and self-improving policies to author full Blender assets and scenes <d-cite key="lu2025ll3m,sun20253dgeneralist"></d-cite>.

Programmatic outputs provide properties that neural primitives still lack: zero floating splats, exact manifold B-Rep or modular mesh topology, direct rigid and articulated physics, and human-readable parametric editability—adjusting a chair height or bolt radius edits one scalar variable instead of modifying millions of Gaussians.

In practice, code agents remain complementary to—not replacements for—feed-forward geometric backbones because of latency, grounding, and verifier limits:

1. **Latency.** Each render–verify–edit pass runs LLM/VLM decoding, headless Blender or CAD kernel execution, multi-view rendering, and visual scoring, taking **tens of seconds to several minutes** per asset or edit compared to 44–800 ms for feed-forward inference.
2. **Real-scene geometric grounding.** **BlenderGym** evaluated frontier VLM generator–verifier loops across scene reconstruction, lighting, materials, and blend shapes (Figure 9, right) <d-cite key="gu2025blendergym"></d-cite>. Even on synthetic scenes with known base scripts, VLMs trail human editors on fine spatial alignment and visual verification. On noisy or organic real-world captures—cloth folds, foliage, cluttered kitchens—parametric primitives require long, brittle scripts to approximate arbitrary shapes.
3. **DSL and verifier limits.** Output fidelity is bounded by the target domain-specific language (sketches, extrusions, CSG booleans, procedural libraries) and by the 2D VLM verifier, which often misses subtle 3D depth, contact, and occlusion discrepancies in rendered views.

<figure class="l-body-outset cad-fig">
  <div class="media-grid-2">
    <div class="media-tile">
      <img src="{{ 'assets/img/2027-04-30-amortized-solvers-to-world-substrates/fig-meshcoder-programmatic.jpg' | relative_url }}" alt="Structured indoor room reconstructed purely as executable Blender Python mesh code by MeshCoder" loading="lazy">
      <div class="media-label"><strong>MeshCoder</strong> <d-cite key="dai2025meshcoder"></d-cite> (Fig. 1a) — Complete room reconstructed from point clouds as modular, editable Blender Python code with zero floating splats.</div>
    </div>
    <div class="media-tile">
      <img src="{{ 'assets/img/2027-04-30-amortized-solvers-to-world-substrates/fig-blendergym-vlm-edits.jpg' | relative_url }}" alt="BlenderGym visual benchmark comparing human edits against VLM code-editing agents on lighting and blend-shape tasks" loading="lazy">
      <div class="media-label"><strong>BlenderGym</strong> <d-cite key="gu2025blendergym"></d-cite> (Fig. 3) — Frontier VLM render–verify–edit loops vs. human edits, showing the spatial-grounding and verifier gap.</div>
    </div>
  </div>
  <figcaption><strong>Figure 9. Programmatic 3D reconstruction and its current limits.</strong> Left: translating point clouds into executable Blender code produces part-structured, physics-clean assets (MeshCoder). Right: iterative VLM code-editing agents still incur large spatial-alignment and verification errors on controlled single-object edits (BlenderGym, lower N-CLIP is closer to goal).</figcaption>
</figure>

### 3.5 Latent State Representations and Split Decoders

A fifth option keeps explicit 3D grids out of the backbone entirely, storing scene state in compressed latent tokens or **test-time-adapted fast weights**. Early small-chunk Test-Time Training (TTT) left GPU tensor cores below 5% utilization; **LaCT** fixed this with **large-chunk updates of 2K to 1M tokens**, scaling nonlinear fast-weight states up to 40% of total parameters across unordered image sets <d-cite key="zhang2025lact"></d-cite>. Building on large-chunk TTT, **tttLRM** compresses multi-view observations into fast-weight MLP parameters that decode on demand into 3DGS or NeRF, scaling linearly to **128 views (>1M context tokens) at 26.80 dB PSNR** <d-cite key="wang2026tttlrm"></d-cite>. Fast-weight states scale memory linearly, though they remain opaque to CAD editors and rigid-body colliders until a decoder materializes geometry.

Across all five families, the trade-offs are complementary: pointmaps and depth-ray maps unify heterogeneous supervision; compact 3DGS maximizes real-time rendering speed; O-Voxels and oriented triangles provide direct collision meshes; programmatic scripts offer exact parametric editability at higher latency; and latent or fast-weight states scale to long input contexts. Recent systems therefore separate internal representation from external output—maintaining a compact, pixel-decoupled 3D latent or fast-weight state internally and attaching task-specific decoders for rendering, physics simulation, CAD synthesis, 4D queries, or robotic control.

---

## 4. Open Bottlenecks: Memory, Occlusion, and 4D Dynamics

Even with uncalibrated inputs and pixel-decoupled outputs, feed-forward 3D systems still run up against attention and long-horizon memory scaling, deterministic averaging under occlusion, and dynamic 4D representation and supervision.

### 4.1 Attention Scaling and Layer-Wise Sparsity

FlashAttention reduces per-layer activation memory from $$O(N_{\text{tok}}^2)$$ to $$O(N_{\text{tok}} d)$$ for hidden dimension $$d$$, yet pairwise attention compute across $$L$$ global-attention layers remains quadratic in total visual token count $$N_{\text{tok}} = N \cdot N_p$$, where $$N_p = (H / p_{\text{s}})(W / p_{\text{s}})$$ is the number of patches per view at patch stride $$p_{\text{s}}$$:

<div class="cad-eq">
$$
\mathrm{FLOPs}_{\text{global-attn}} \;=\; \Theta\!\big(L \cdot N_{\text{tok}}^2\, d\big) \;=\; \Theta\!\big(L \cdot N^2 H^2 W^2 p_{\text{s}}^{-4} d\big).
$$
</div>

At VGGT's $$518 \times 518$$ resolution ($$p_{\text{s}} = 14$$, $$N_p = 1{,}369$$ visual tokens/frame), $$N = 1{,}000$$ views generate **1.37 million tokens** and $$1.87 \times 10^{12}$$ pairwise interactions per layer.

Most of this quadratic compute turns out to be redundant on long sequences. Inspecting VGGT's 24 alternating blocks, **FastVGGT** observed deep-layer **token collapse**: over hundreds of frames, visual tokens converge toward near-identical representations focused on narrow Frame-0 anchor stripes <d-cite key="shen2026fastvggt"></d-cite>. Splitting tokens training-free into pinned Frame-0 anchors, preserved high-salience boundary tokens, and stratified merged bulk patches speeds up 1,000-frame ScanNet-50 inference by **$$4.0\times$$** (724.6 s $$\to$$ **180.7 s**) and improves Chamfer Distance from 0.471 to **0.425** (Figure 10a; $$\pi^3$$ and StreamVGGT run out of memory across 100–1,000 frames).

Profiling layer sensitivity across VGGT, WorldMirror, and $$\pi^3$$, **Zebra3D** found a consistent depth split across the $$L = 24$$ global layers <d-cite key="saxena2026zebra3d"></d-cite>: shallow global layers (indices $$\ell = 1, \dots, 8$$) act as diffuse aggregators suited to $$O(N_{\text{tok}} d^2)$$ **linear attention**, whereas mid-to-deep layers ($$\ell = 9, \dots, 24$$) attend to sparse cross-view landmarks suited to **tile-sparse attention with landmark summaries**. At 94% average attention sparsity, Zebra3D achieves **$$5.60\times$$ end-to-end speedup on 1,000-frame ScanNet-50** with slightly lower Chamfer Distance than dense VGGT (0.460 vs. 0.466; Figure 10b), and up to $$7.1\times$$ on 1,024-view $$\pi^3$$, alongside related sparse-attention and token-merging methods (**Sparse-VGGT**, **Co-Me**, **VGG-T$$^3$$** <d-cite key="wang2026sparsevggt,chen2026come,elflein2026vggt3"></d-cite>). Once global attention speeds up by $$6\times\text{–}7\times$$, per-frame ViT encoders and dense DPT heads become the next latency bottleneck.

<figure class="l-body-outset cad-fig">
  <img class="chart-svg" src="{{ 'assets/img/2027-04-30-amortized-solvers-to-world-substrates/chart-03-attention-scaling-latency.svg' | relative_url }}" alt="Two-panel plot of ScanNet-50 inference latency scaling across 100 to 1,000 frames and the 1,000-frame speed-accuracy trade-off" loading="lazy">
  <figcaption><strong>Figure 10. Offline attention scaling at 1,000 views.</strong> (a) ScanNet-50 wall-clock time (FastVGGT Table 2 <d-cite key="shen2026fastvggt"></d-cite>): anchor-pinned token merging runs 4.0× faster than dense VGGT at 1,000 frames and lowers Chamfer Distance (0.425 vs. 0.471). (b) 1,000-frame speedup vs. Chamfer Distance (Zebra3D Table 2 <d-cite key="saxena2026zebra3d"></d-cite>): combining shallow linear attention with deep tile-sparse attention reaches 5.60× end-to-end speedup with lower error than dense VGGT.</figcaption>
</figure>

### 4.2 Streaming 3D Memory and Long-Horizon Drift

Speeding up offline batches does not solve causal online reconstruction for robots or headsets running at 20–30 FPS over 10,000-frame trajectories. Standard 1D text KV-caches break down because **physical 3D space forms a sparse spatial revisit graph rather than a 1D recency decay**: when a camera traverses a 500-meter building loop and re-enters the starting lobby at frame $$9{,}000$$, frame $$9{,}000$$ is temporally far from frame $$10$$ even though it occupies the same physical coordinates. Without recovering frame $$10$$'s coordinate frame and metric scale, the reconstructed corridor splits into two misaligned hallways.

Current streaming architectures navigate the trade-off among throughput, memory, and global consistency in four main ways:

1. **Unbounded causal KV-cache (StreamVGGT, STream3R).** Distilling bidirectional geometry transformers into causal decoder-only self-attention keeps short-clip accuracy high and stays compatible with FlashAttention <d-cite key="zhuo2025streamvggt,lan2026stream3r"></d-cite>, but dense per-frame keys grow linearly and hit OOM well before building-scale trajectories <d-cite key="shen2026fastvggt"></d-cite>.
2. **Recurrent states and online TTT fast weights (Spann3R, CUT3R, TTT3R).** **Spann3R** queried an external spatial memory <d-cite key="wang2025spann3r"></d-cite>, **CUT3R** updated a fixed-size recurrent transformer state (~6.98 FPS; Figure 11, top) <d-cite key="wang2025cut3r"></d-cite>, and **TTT3R** cast recurrent updates as confidence-gated **online Test-Time Training**, running at **20 FPS in 6 GB VRAM** and doubling global pose accuracy over CUT3R <d-cite key="chen2025ttt3r"></d-cite>. Fixed-capacity states still forget over long horizons: on **Long3D** (Figure 12a), Chamfer Distance rises **$$16\times$$ on CUT3R** (0.291 $$\to$$ 4.638) and **$$29\times$$ on TTT3R** (0.239 $$\to$$ 6.951) between 2,128 and 9,545 frames <d-cite key="yuan2026infinitevggt"></d-cite>.
3. **Bounded KV eviction and split caches (InfiniteVGGT, LingBot-Map).** **InfiniteVGGT** uses training-free rolling cosine-similarity KV eviction to avoid OOM across Long3D, outperforming CUT3R and TTT3R at every length, yet still drifting to **3.470 CD at 9,545 frames** without loop closure <d-cite key="yuan2026infinitevggt"></d-cite>. **LingBot-Map** partitions memory inside a Geometric Context Transformer into pinned **Anchor Context**, a dense **Pose-Reference Sliding Window**, and compact **Trajectory Memory** keeping **6 geometry/camera tokens per past frame**; this sustains **~20 FPS past 10,000 frames**, though multi-kilometer VBR loops still accumulate **29.45 m ATE RMSE** <d-cite key="chen2026lingbotmap"></d-cite>.
4. **Neural frontend with explicit loop-closure and scale-graph backend (MASt3R-SLAM, VGGT-SLAM, VGGT-Long, VGGT-Long++).** Hybrid neural-SLAM systems (**DPV-SLAM**, **MASt3R-SLAM**, **VGGT-SLAM**, **VGGT-Long** <d-cite key="lipson2024dpvslam,murai2025mast3rslam,maggio2025vggtslam,deng2025vggtlong"></d-cite>) retain global graph optimization. **VGGT-Long++** analyzed **scale–pose error compensation** in coupled 7-DoF $$\mathrm{Sim}(3)$$ chunk alignment—where low-parallax corridors absorb translation error into scale drift<d-footnote>Along forward-driving monocular corridors, small depth-scale errors induce pixel displacements nearly collinear with forward camera translation; coupled 7-DoF \(\mathrm{Sim}(3)\) solvers therefore trade scale drift against translation drift until explicit loop edges force reconciliation.</d-footnote>—and fixed it via **decoupled scale-graph optimization** and online camera-guided adaptation with zero retraining <d-cite key="xu2026vggtlongpp"></d-cite>. Running at **28.86 FPS on one RTX 4090**, VGGT-Long++ lowers mean ATE RMSE to **10.55 m on KITTI**, **1.41 m on Oxford Spires** ($$5.2\times$$ lower than LingBot-Map's 7.32 m), and **3.59 m on VBR** ($$8.2\times$$ lower than LingBot-Map's 29.45 m; Figures 11 and 12b).

<figure class="l-body-outset cad-fig">
  <div class="media-tile" style="margin-bottom: 0.9rem;">
    <video autoplay loop muted playsinline controls preload="metadata">
      <source src="{{ 'assets/img/2027-04-30-amortized-solvers-to-world-substrates/demo-cut3r.mp4' | relative_url }}" type="video/mp4">
    </video>
    <div class="media-label"><strong>Online Recurrent Streaming · CUT3R</strong> <d-cite key="wang2025cut3r"></d-cite> — Incremental street-scale 3D reconstruction from a causal video stream (project demo).</div>
  </div>
  <div class="media-tile">
    <img src="{{ 'assets/img/2027-04-30-amortized-solvers-to-world-substrates/fig-vggtlongpp-km-loops.jpg' | relative_url }}" alt="Dense kilometer-scale reconstruction comparisons on KITTI 05 and Oxford Spires from VGGT-Long++" loading="lazy">
    <div class="media-label"><strong>Kilometer-Scale Loop Closure · VGGT-Long++</strong> <d-cite key="xu2026vggtlongpp"></d-cite> (Fig. 5) — Dense reconstructions on KITTI 05 (top) and Oxford Spires (bottom); decoupled scale-graph optimization prevents doubled facades and corridor splits.</div>
  </div>
  <figcaption><strong>Figure 11. Short-horizon streaming vs. multi-kilometer loop closure.</strong> Constant-memory recurrent models such as CUT3R track short streets smoothly (top), whereas multi-kilometer loops still require decoupled scale-graph optimization (VGGT-Long++, bottom) to keep revisited intersections aligned.</figcaption>
</figure>

<figure class="l-body-outset cad-fig">
  <img class="chart-svg" src="{{ 'assets/img/2027-04-30-amortized-solvers-to-world-substrates/chart-04-long-horizon-drift.svg' | relative_url }}" alt="Two-panel plot showing Long3D Chamfer Distance over sequence length and kilometer-scale ATE RMSE across KITTI, Oxford Spires, and VBR" loading="lazy">
  <figcaption><strong>Figure 12. Long-horizon forgetting and kilometer-scale drift.</strong> (a) Long3D Chamfer Distance (InfiniteVGGT Table 2 <d-cite key="yuan2026infinitevggt"></d-cite>): fixed-capacity states degrade 16×–29× by 9,545 frames, and bounded KV eviction still drifts to 3.47 without loop closure. (b) Kilometer-scale ATE RMSE (VGGT-Long++ Tables 1–2 <d-cite key="xu2026vggtlongpp"></d-cite>): decoupled scale-graph loop closure reduces ATE by 5.2× on Oxford Spires and 8.2× on VBR relative to pure-neural streaming caches.</figcaption>
</figure>

Two distinct update mechanisms separate fixed-capacity neural streaming from scale-graph loop closure. In **online TTT state updates (TTT3R and LaCT)**, history resides in a fast-weight memory state $$\mathbf{M}_{t-1} \in \mathbb{R}^{d \times d}$$ at discrete frame step $$t$$ (generalized to a compact nonlinear fast-weight MLP in LaCT). An incoming frame's token keys $$\mathbf{K}_t^{\text{tok}} \in \mathbb{R}^{N_p \times d}$$ and values $$\mathbf{V}_t^{\text{tok}} \in \mathbb{R}^{N_p \times d}$$ apply one gradient step on the self-supervised Frobenius-norm reconstruction loss $$\mathcal{L}_{\text{TTT}}(\mathbf{M};\, \mathbf{K}_t^{\text{tok}}, \mathbf{V}_t^{\text{tok}}) = \frac{1}{2}\|\psi_{\mathbf{M}}(\mathbf{K}_t^{\text{tok}}) - \mathbf{V}_t^{\text{tok}}\|_F^2$$, where $$\psi_{\mathbf{M}} : \mathbb{R}^{N_p \times d} \to \mathbb{R}^{N_p \times d}$$ is the fast-weight associative readout (e.g., $$\psi_{\mathbf{M}}(\mathbf{K}_t^{\text{tok}}) = \mathbf{K}_t^{\text{tok}}\mathbf{M}$$ in linear TTT):

<div class="cad-eq">
$$
\mathbf{M}_t \;=\; \mathbf{M}_{t-1} \;-\; \eta_t \,\nabla_{\mathbf{M}}\mathcal{L}_{\text{TTT}}\big(\mathbf{M}_{t-1};\, \mathbf{K}_t^{\text{tok}}, \mathbf{V}_t^{\text{tok}}\big).
$$
</div>

Gating the step size $$\eta_t > 0$$ via alignment confidence $$\eta_t \propto \mathrm{conf}(\mathbf{M}_{t-1}, \mathbf{K}_t^{\text{tok}})$$ reduces noisy overwrites, while fixed finite state capacity (rank $$\le d$$ in linear TTT) still pushes $$\mathbf{M}_t$$ off the short-horizon training distribution past ~1,000 frames.

By contrast, **decoupled scale-graph optimization (VGGT-Long++)** operates over $$N_{\text{sub}}$$ local and keyframe submap chunks with unknown global scales $$\{s_m\}_{m=1}^{N_{\text{sub}}}$$ ($$s_m > 0$$) and pairwise relative similarity transforms $$S_{ab} = (s_{ab}, \mathbf{R}_{ab}, \mathbf{t}_{ab}) \in \mathrm{Sim}(3)$$ mapping chunk $$b$$ into chunk $$a$$'s frame (so relative scale $$s_{ab} > 0$$ approximates $$s_b / s_a$$, with rotation $$\mathbf{R}_{ab} \in \mathrm{SO}(3)$$ and translation $$\mathbf{t}_{ab} \in \mathbb{R}^3$$) across overlap and loop-closure edges $$(a, b) \in \mathcal{E}_s$$. Fixing the gauge anchor $$s_1 = 1$$ ($$\log s_1 = 0$$), each iteratively reweighted least-squares (IRLS) step of the Huber-robust scale graph solves a weighted linear least-squares problem over the log-scales:

<div class="cad-eq">
$$
\min_{\{\log s_m\}_{m=1}^{N_{\text{sub}}},\;\log s_1 = 0} \sum_{(a,b) \in \mathcal{E}_s} w_{ab}\,\big(\log s_b - \log s_a - \log s_{ab}\big)^2,
$$
</div>

where $$w_{ab} > 0$$ denotes the Huber-derived edge weight for edge $$(a, b)$$. Solving for global scales before recomputing translations and refining $$\mathrm{SE}(3)$$ poses decouples monocular scale drift from translation drift and cuts ATE by 68%–95% over coupled $$\mathrm{Sim}(3)$$ chunking. Until transformer memory incorporates comparable differentiable graph relaxation, hybrid neural frontends with explicit scale-graph backends remain stronger at kilometer scales.

### 4.3 Deterministic Reconstruction under Occlusion

Even with unbounded memory and zero pose drift, deterministic regression hits a statistical limit on **unobserved surfaces**. For an expressive deterministic network $$\hat{Y} = f_\phi(\mathcal{I})$$ trained under expected squared ($$L_2$$) geometric or photometric error over target 3D geometry or novel views $$Y$$, the Bayes-optimal point prediction $$\hat{Y}^\star(\mathcal{I})$$ for input views $$\mathcal{I}$$ is the conditional expectation:

<div class="cad-eq">
$$
\hat{Y}^\star(\mathcal{I}) \;=\; \arg\min_{\hat{Y}}\;\mathbb{E}_{Y \sim p(Y \mid \mathcal{I})}\!\left[\,\| \hat{Y} - Y \|_2^2\,\right] \;=\; \mathbb{E}[Y \mid \mathcal{I}].
$$
</div>

On visible surfaces with parallax, the conditional posterior $$p(Y \mid \mathcal{I})$$ concentrates around the ground-truth scene $$Y_{\text{true}}$$—and **PRISM** found that on standard near-baseline RealEstate10K splits, parameter-free z-buffer warping from a single monocular depth map already covers **~90% of target pixels** <d-cite key="zheng2026prism"></d-cite>. When a camera moves behind an occluder or outside the capture hull, $$p(Y \mid \mathcal{I})$$ splits across multiple plausible shapes. Averaging those modes falls into low-density space between them: explicit 3D regressors blur into translucent artifacts <d-cite key="zheng2026prism,charatan2024pixelsplat,ye2025noposplat"></d-cite>, while 3D-free transformers such as LVSM produce high-frequency noise and flicker <d-cite key="jin2025lvsm"></d-cite>.

Hybrid reconstruction–generation pipelines handle this ambiguity at different points in the stack:

- **Pixel render–diffuse–reconstruct loops** (**ReconFusion**, **CAT3D**, **ViewCrafter** <d-cite key="wu2024reconfusion,gao2024cat3d,yu2025viewcrafter"></d-cite>) leverage strong 2D diffusion priors at the cost of multi-pass latency and cross-view epipolar inconsistency.
- **Joint video and 3D co-generation** couples diffusion backbones with geometric branches: **Aether** jointly predicts 4D depth, cameras, and action-conditioned video (~6.14 FPS on KITTI) <d-cite key="zhu2025aether"></d-cite>, **FantasyWorld** connects a trainable VGGT-style branch to a frozen WanDiT video backbone via asymmetric interaction blocks <d-cite key="dai2026fantasyworld"></d-cite>, and **Gen3R** aligns an asymmetric geometric VAE with video appearance latents <d-cite key="huang2026gen3r"></d-cite>.
- **Canonical-space anchoring and multi-stage world engines** separate observed geometry from generative completion: **RecGen3D** anchors visible point clouds before latent mesh diffusion <d-cite key="huang2026recgen3d"></d-cite>, and **HY-World 2.0** chains panoramic generation, WorldMirror 2.0, and the WorldLens collision/lighting engine into navigable 3DGS scenes <d-cite key="hunyuan2026hyworld2"></d-cite>.
- **Frozen-token single-step flow matching** in **DensiTok** avoids pixel-space diffusion altogether <d-cite key="lee2026densitok"></d-cite>. Freezing pretrained 3DGS backbones (AnySplat, WorldMirror), DensiTok trains a **single-step flow-matching denoiser inside internal geometry-token space** to synthesize missing-view evidence before Gaussian decoding (Figure 13). On RealEstate10K, DensiTok raises 2-view AnySplat from 20.73 to **22.56 dB** and 3-view from 22.47 to **24.28 dB in 0.267 s—surpassing 16-view baseline AnySplat (24.04 dB) with $$5\times$$ fewer views**. On 3-view DL3DV, it lifts PSNR by **+2.62 dB** (21.66 $$\to$$ 24.28 dB) and pose AUC@3° from 24.2 to **34.4**. Latent densification works well for view interpolation inside the observed span, though wide-baseline extrapolation outside the capture hull remains open.

<figure class="l-body-outset cad-fig">
  <img src="{{ 'assets/img/2027-04-30-amortized-solvers-to-world-substrates/fig-densitok-occlusion.jpg' | relative_url }}" alt="Sparse-view RGB and depth comparisons from DensiTok showing AnySplat occlusion artifacts versus frozen-token single-step flow matching" loading="lazy">
  <figcaption><strong>Figure 13. Occlusion completion in frozen 3D token space (DensiTok <d-cite key="lee2026densitok"></d-cite>, Figure 3).</strong> On 2- and 3-view inputs from RealEstate10K (left) and DL3DV (right), deterministic baseline AnySplat exhibits depth holes and blurred disocclusions; single-step flow matching over internal geometry tokens restores sharper structure and depth in 0.267 s.</figcaption>
</figure>

### 4.4 Dynamic 4D Scenes

Dynamic 4D feed-forward models lag static 3D because rigid SfM fails on moving subjects—leaving a shortage of real-world metric 4D ground truth despite tracking and dynamic-SfM progress (**CoTracker3**, **SpatialTrackerV2**, **MegaSaM**, **Stereo4D** <d-cite key="karaev2024cotracker3,xiao2025spatialtrackerv2,li2025megasam,jin2025stereo4d"></d-cite>)—and because per-frame pointmap models duplicate $$O(N_t \cdot H \cdot W)$$ geometry across $$N_t$$ video timestamps.

Recent 4D architectures reduced that temporal redundancy across three generations of representations:

1. **Per-frame dynamic pointmaps (MonST3R, Easi3R).** **MonST3R** fine-tuned DUSt3R on dynamic depth to regress per-timestamp point clouds (Figure 14, left) <d-cite key="zhang2025monst3r"></d-cite>, and **Easi3R** separated camera motion from moving subjects through training-free cross-attention adaptation <d-cite key="chen2025easi3r"></d-cite>. Both emit isolated per-frame clouds without cross-frame point identity and take **99.1 s (MonST3R)** to **130.9 s (Easi3R)** per clip.
2. **Joint dual-timestamp reconstruction and tracking (St4RTrack, POMATO).** **St4RTrack** predicted paired pointmaps across two timestamps in a shared world frame, lowering clip runtime to **22.5 s** (mixed EPE 0.278) and reducing 4D label requirements via reprojection losses <d-cite key="feng2025st4rtrack,zhang2025pomato"></d-cite>, though pairwise chaining drifts under long occlusions.
3. **Continuous trajectory fields and linear spacetime queries (Trace Anything, D4RT).** **Trace Anything** replaced per-frame pointmaps by predicting $$N_c$$ 3D **B-spline control points** $$\{\mathbf{P}_{i,k}(u,v)\}_{k=1}^{N_c}$$ (each $$\mathbf{P}_{i,k}(u,v) \in \mathbb{R}^3$$) for every pixel $$(u, v)$$ in each frame $$i$$ in one pass, so its continuous 3D world trajectory $$\mathbf{x}_i(u, v, t) \in \mathbb{R}^3$$ evaluates at arbitrary normalized time $$t \in [0, 1]$$:

<div class="cad-eq">
$$
\mathbf{x}_i(u, v, t) \;=\; \sum_{k=1}^{N_c} B_{k, d_B}(t)\,\mathbf{P}_{i,k}(u, v),
$$
</div>

where $$B_{k, d_B}(t)$$ is the $$k$$-th B-spline basis function of degree $$d_B$$ (cubic, $$d_B = 3$$, with clamped knots in Trace Anything). On video trajectory fields (Figure 14 right, Figure 15a), Trace Anything halves mixed EPE compared to modular CoTracker3 + VGGT (**0.234 vs. 0.518**) and runs **$$85\times$$ faster (2.3 s vs. 197.4 s)** <d-cite key="liu2025traceanything"></d-cite>. **D4RT** generalizes this query interface—encoding the video once and answering $$Q$$ independent spacetime queries via decoder $$\mathbf{x} = f_{\text{D4RT}}(u, v, t_{\text{src}}, t_{\text{tgt}}, t_{\text{cam}}) \in \mathbb{R}^3$$ in linear decoder time $$O(Q)$$, where $$(u, v)$$ locates a point in source frame $$t_{\text{src}} \in \{1, \dots, N_t\}$$ whose 3D position is queried at target timestamp $$t_{\text{tgt}} \in \{1, \dots, N_t\}$$ and expressed in reference camera frame $$t_{\text{cam}} \in \{1, \dots, N_t\}$$, unifying depth, tracking, and camera estimation with **$$5\times\text{–}15\times$$** adaptive speedups <d-cite key="zhang2025d4rt"></d-cite>. Strongly non-rigid materials (cloth, liquids), multi-second post-occlusion 3D re-identification, and causal 4D physical dynamics remain open.

<figure class="l-body-outset cad-fig">
  <div class="media-grid-2">
    <div class="media-tile">
      <video autoplay loop muted playsinline controls preload="metadata">
        <source src="{{ 'assets/img/2027-04-30-amortized-solvers-to-world-substrates/demo-monst3r.mp4' | relative_url }}" type="video/mp4">
      </video>
      <div class="media-label"><strong>Per-Frame Dynamic Pointmaps · MonST3R</strong> <d-cite key="zhang2025monst3r"></d-cite> — Dynamic indoor point clouds and camera poses from casual video (project demo).</div>
    </div>
    <div class="media-tile">
      <video autoplay loop muted playsinline controls preload="metadata">
        <source src="{{ 'assets/img/2027-04-30-amortized-solvers-to-world-substrates/demo-traceanything.mp4' | relative_url }}" type="video/mp4">
      </video>
      <div class="media-label"><strong>Continuous 4D Trajectory Field · Trace Anything</strong> <d-cite key="liu2025traceanything"></d-cite> — Single-pass B-spline 3D trajectories across time, 85× faster than modular pipelines (project demo).</div>
    </div>
  </div>
  <figcaption><strong>Figure 14. Per-frame dynamic point clouds vs. continuous 4D trajectory fields.</strong> Early 4D models output separate per-timestamp point clouds without persistent point identity (MonST3R, left), whereas continuous trajectory fields predict smooth cross-time motion in one forward pass (Trace Anything, right).</figcaption>
</figure>

<figure class="l-body-outset cad-fig">
  <img class="chart-svg" src="{{ 'assets/img/2027-04-30-amortized-solvers-to-world-substrates/chart-05-4d-and-embodied-probes.svg' | relative_url }}" alt="Two-panel plot comparing 4D trajectory field runtime vs mixed EPE and RoboTwin clean-to-random OOD manipulation transfer" loading="lazy">
  <figcaption><strong>Figure 15. 4D trajectory efficiency and embodied OOD transfer.</strong> (a) Video trajectory field mixed EPE vs. runtime (Trace Anything Table 1 <d-cite key="liu2025traceanything"></d-cite>): unified B-spline trajectory fields run 85× faster at 2.2× lower error than CoTracker3 + VGGT. (b) XPolicyLab RoboTwin Clean vs. Randomized OOD manipulation success (E0.5 Table 1 <d-cite key="xera2026e05"></d-cite>, discussed in Section 5): a 3D-native world-action model with zero embodied pretraining reaches 79.9% randomized success, where video-backbone FastWAM drops to 1.9%.</figcaption>
</figure>

---

## 5. Downstream Evaluation Beyond PSNR and Chamfer

Standard benchmarks—interpolation PSNR on **RealEstate10K** and **DL3DV-10K** <d-cite key="zhou2018realestate10k,ling2024dl3dv10k"></d-cite> and short-sequence Chamfer Distance or pose AUC over 2–32 views on **7-Scenes**, **ScanNet**, **ETH3D**, and **CO3D** <d-cite key="shotton20137scenes,dai2017scannet,schops2017eth3d,reizenstein2021co3d"></d-cite>—leave several deployment failures unmeasured: floating near-rail splats, 32-view memory tuning, missing 4D point identity, and unmeshed clouds that simulators or robot policies cannot use directly. Evaluating deployment readiness requires four targeted diagnostics.

**Scale-stress degradation curves.** Evaluating at $$N = 8$$ hides both dense-view inversion and kilometer drift: DepthSplat drops 2.51 dB between 12 and 36 views <d-cite key="itkin2026globalsplat"></d-cite>, CUT3R and TTT3R degrade $$16\times\text{–}29\times$$ across 9,545 Long3D frames <d-cite key="yuan2026infinitevggt"></d-cite>, and pure-streaming LingBot-Map incurs 29.45 m ATE on VBR versus 3.59 m under VGGT-Long++ <d-cite key="xu2026vggtlongpp"></d-cite>. Benchmarks should report accuracy, VRAM, and primitive counts across $$N \in \{2, 16, 128, 1{,}000, 10{,}000\}$$ on **ScanNet++**, **Tanks and Temples**, Long3D, and **KITTI** / Oxford / VBR <d-cite key="yeshwanth2023scannetpp,knapitsch2017tanksandtemples,geiger2012kitti"></d-cite>.

**Off-trajectory and visibility-stratified evaluation.** Because ~90% of near-baseline RealEstate10K target pixels are covered by simple depth warping <d-cite key="zheng2026prism"></d-cite>, aggregate PSNR masks floating splats and conditional-mean blur. Stratifying test pixels by **forward-warp visibility** ($$>80\%$$, $$40\text{–}80\%$$, $$<40\%$$) alongside off-trajectory orbits separates geometric accuracy on observed surfaces from perceptual quality (LPIPS/FID) in disoccluded regions.

**4D spacetime identity and query throughput.** Per-frame video depth (AbsRel on **Sintel** and **Bonn** <d-cite key="butler2012sintel,palazzolo2019bonnrgbddynamic"></d-cite>) misses cross-frame identity breaks behind occluders. Dynamic evaluation should separate static and dynamic EPE, measure post-occlusion 3D ID survival, and report latency per query budget <d-cite key="liu2025traceanything,zhang2025d4rt"></d-cite>.

**Simulation, CAD, and embodied control utility.** Visual fly-throughs do not test collision geometry, parametric editability, or control transfer. Alongside bidirectional mesh F1, PBR accuracy, and collider export latency (<1.3 s in TriSplat vs. minute-scale TSDF meshing <d-cite key="wang2026trisplat,xiang2026trellis2"></d-cite>), embodied manipulation provides a stringent downstream test. Building on 3D-grounded VLMs and policies (**SpatialVLM**, **VSI-Bench**, **3D-VLA**, **TesserAct** <d-cite key="chen2024spatialvlm,yang2025vsibench,zhen20243dvla,zhen2025tesseract"></d-cite>), **E0.5** placed a 3D foundation backbone directly inside a world-action policy that predicts **future 3D geometry** alongside robotic actions through a Mixture-of-Geometry router <d-cite key="xera2026e05"></d-cite> (Figure 16). As plotted in Figure 15b, on **RoboTwin**'s `clean → random` transfer split <d-cite key="mu2025robotwin"></d-cite>, video-backbone **FastWAM** dropped to **1.92%** whereas **E0.5** reached **79.90%** with zero embodied pretraining—with future-3D prediction alone adding **+12.81 percentage points** over current-frame 3D reconstruction (29.39% vs. 16.58% with a single geometric backbone, rising to 35.03% with two Mixture-of-Geometry experts in E0.5 Table 5) alongside **98.90% on LIBERO**<d-footnote>Even at 79.90% clean-to-random transfer, closed-loop execution still faces a training-to-rollout distribution shift whenever physical contact pushes objects off demonstrated trajectories.</d-footnote>.

<figure class="l-body-outset cad-fig">
  <img src="{{ 'assets/img/2027-04-30-amortized-solvers-to-world-substrates/fig-e05-real-robot.jpg' | relative_url }}" alt="Real-world robotic manipulation execution by E0.5 on AgileX Piper and Zerith H1 across mouse placement, trash disposal, and charger packing" loading="lazy">
  <figcaption><strong>Figure 16. Real-world closed-loop manipulation driven by a 3D foundation backbone (E0.5 <d-cite key="xera2026e05"></d-cite>, Figure 5).</strong> Jointly predicting future 3D geometry and action chunks transfers directly to physical dual-arm hardware (AgileX Piper, top; Zerith H1 humanoid, bottom) across mouse placement, trash disposal, and cable packing, complementing the 40× randomized-OOD transfer gain on RoboTwin.</figcaption>
</figure>

---

## 6. Outlook and Open Problems

### Near-Term Technical Directions

**Pixel alignment moves to local frontends.** Pixel-aligned primitive emission scales poorly as view counts grow. Recent systems decouple compute and primitive budgets from frame rate using sparse 3D voxels, global scene tokens, and large-chunk fast weights (VolSplat, GlobalSplat, ZipTok3D, tttLRM), and the next step is replacing fixed token caps such as 16K with spatially adaptive budgets that scale with scene extent.

**Neural streaming memory integrates differentiable loop closure.** Pure 1D causal caches and fixed-rank recurrent states still lag SLAM on kilometer-scale loops. Closing that gap requires combining coordinate anchors and sparse trajectory tokens (LingBot-Map) with differentiable $$\mathrm{Sim}(3)$$ scale-graph relaxation (VGGT-Long++) inside the streaming loop.

**Token-space flow matching replaces multi-pass pixel diffusion.** Deterministic backbones already recover visible geometry accurately on near-baseline views (~90% warp coverage). Few-step flow matching inside frozen 3D token space—extending DensiTok from view interpolation toward wide-baseline extrapolation—offers sub-second occlusion completion without the multi-view inconsistencies of 2D render–diffuse–reconstruct pipelines.

**Feed-forward 3D grounds both world-action models and programmatic code agents.** Persistent metric 3D backbones are moving upstream of both robotic control and programmatic scene editing: serving directly as world-action cores (E0.5) and supplying metric geometry and camera priors to CAD and Blender coding agents (CAD-Recode, MeshCoder, IterCAD) so programmatic reconstruction can ground reliably on cluttered real captures.

### Open Research Problems

First is **metric-consistent wide-baseline extrapolation in 3D token space**. Extending single-step latent flow matching <d-cite key="lee2026densitok"></d-cite> from observed camera spans to unseen rooms and 180° back faces—keeping generated tokens aligned to observed metric geometry—remains unsolved.

Second is **real-world metric 4D supervision at scale**. Continuous trajectory fields and linear spacetime queries eliminated per-frame 4D duplication <d-cite key="liu2025traceanything,zhang2025d4rt"></d-cite>, yet training still relies heavily on synthetic data. Self-supervised reprojection consistency <d-cite key="feng2025st4rtrack"></d-cite> and large-scale multi-camera capture distillation will be needed to narrow the synthetic-to-real gap.

Third is **closed-loop rollout stability in 3D world-action models**. Predicting future 3D geometry produced a 40× OOD transfer improvement over a video backbone on RoboTwin <d-cite key="xera2026e05"></d-cite>, yet online physical contact still pushes real rollouts off demonstrated trajectories. Coupling interactive 4D contact dynamics with online state correction inside a bounded 3D representation remains an open problem across 3D vision and robotics.

In three years, feed-forward 3D models reduced reconstruction latency from minutes to milliseconds. Bounded loop-consistent memory, wide-baseline occlusion completion, real-world 4D supervision, and neural-to-programmatic grounding remain the main technical gaps between fast amortized reconstructors and general 3D world substrates.
