---
layout: distill
title: "Beyond Rendering: What Else Can Novel View Synthesis Teach Us?"
description: "Recent developments in novel view synthesis (NVS) have moved towards general-purpose transformer architectures that can benefit from scaling with data, compute, and self-supervised learning. While NVS has traditionally been pursued as a rendering task, these developments open up opportunities for learning spatial representations from large collections of unlabelled visual data. In this post, we examine the growing overlap between novel view synthesis and 3D reconstruction, discuss how architectural choices and learning objectives influence what these models learn beyond rendering, and explore open questions towards learning general-purpose spatial representations."
date: 2027-04-30
future: true
htmlwidgets: true
hidden: false
related_posts: false

# Anonymize when submitting
authors:
  - name: Anonymous

bibliography: 2027-04-30-beyond-rendering.bib

toc:
  - name: Introduction
    subsections:
      - name: View synthesis
      - name: 3D reconstruction
      - name: The growing overlap

  - name: Large View Synthesis Model (LVSM)
    subsections:
      - name: "LVSM: Novel view synthesis with minimal 3D inductive bias"
      - name: Towards self-supervised novel view synthesis
      - name: Scaling view synthesis models
      - name: Leveraging pretrained geometric knowledge

  - name: Learning Spatial Representations through View Synthesis
    subsections:
      - name: Multi-view self-supervised learning
      - name: NVS as supervision for 3D reconstruction
      - name: Unifying 3D reconstruction and NVS
      - name: Rethinking view synthesis for spatial representation learning

  - name: Open Questions and Future Directions
    subsections:
      - name: Understanding what view synthesis models learn
      - name: Scaling to more observations
      - name: Towards unified spatial models

  - name: Conclusion

_styles: >
  .takeaway {
    border-left: 4px solid var(--global-theme-color);
    background: var(--global-bg-color);
    padding: 0.75rem 1rem;
    margin: 1.5rem 0;
  }
  .takeaway p:last-child { margin-bottom: 0; }
  @media (min-width: 1025px) {
    d-article d-contents { grid-row: auto / span 40 !important; }
  }
  .figure-sm { max-width: 65%; margin: 1.5rem auto 0; }
  .figure-sm img { width: 100%; height: auto; display: block; border-radius: 8px; }
  .figure-sm + .caption { margin-top: 0.4rem; }
  @media (max-width: 768px) { .figure-sm { max-width: 100%; } }
  .figure-wide { margin: 1.5rem 0 0; }
  .figure-wide img, .figure-wide video { width: 100%; height: auto; display: block; border-radius: 8px; }
  d-article .figure-wide + .caption { margin-top: 0.3rem; text-align: left; }
  .figure-wide.figure-md { max-width: 85%; margin-left: auto; margin-right: auto; }
  @media (max-width: 768px) { .figure-wide.figure-md { max-width: 100%; } }
  table { font-size: 0.85rem; }
  .figure-viewer { margin-bottom: 0; }
  .figure-viewer iframe { display: block; }
  d-article .figure-viewer + .caption { margin-top: 0.3rem; text-align: left; }
  [id^="figure-"], [id^="table-"] { scroll-margin-top: 4.5rem; }
  .figure-credit { display: block; margin-top: 0.1rem; font-size: 0.85em; opacity: 0.8; }
  d-byline .byline > div:not(.authors-affiliations) { display: none; }
  table th, table td { padding: 0.35rem 0.5rem; vertical-align: top; }
---

## Introduction

Given a collection of images of a scene captured from different viewpoints, novel view synthesis (NVS) is the task of rendering an image of the scene from a previously unseen viewpoint ([Figure 1](#figure-1)).
<div id="figure-1" class="figure-sm">
  <img src="{{ 'assets/img/2027-04-30-beyond-rendering/nvs_task.jpg' | relative_url }}" alt="Training images of a room captured from three viewpoints, and an empty frame for a novel viewpoint to be rendered" loading="lazy">
</div>
<div class="caption">
Figure 1. Given images of a scene captured from a few viewpoints (orange), the goal is to render the image that a camera at a new viewpoint (green) would see. Figure from the ScanNet++ novel view synthesis benchmark <d-cite key="yeshwanth2023scannetpp,scannetpp2023nvsbenchmark"></d-cite>.
</div>

One way to approach this problem is to first reconstruct the scene in 3D and then render it from any desired viewpoint. This brings us to a closely related problem of 3D reconstruction, which is concerned with recovering the underlying geometry of a scene from its observations.

Given images of a scene captured from different viewpoints, classical multi-view geometry allows us to recover the 3D locations of points by identifying their correspondences across images <d-cite key="longuethiggins1981computer,hartley2004multiple"></d-cite>. The camera parameters and reconstructed geometry can then be jointly refined through bundle adjustment <d-cite key="triggs2000bundle"></d-cite>. Once we have a sufficiently detailed reconstruction of the scene, along with its appearance information, we can use it to render novel views <d-cite key="debevec1996modeling"></d-cite> ([Figure 2](#figure-2)).

<div id="figure-2" class="l-body figure-viewer">
  <iframe src="{{ 'assets/html/2027-04-30-beyond-rendering/scene_viewer.html' | relative_url }}" title="Interactive viewer of a 3D point cloud and the cameras that observed it" frameborder="0" scrolling="no" width="100%" height="600" loading="lazy" allowfullscreen allow="fullscreen"></iframe>
</div>
<div class="caption">
Figure 2. An interactive visualization of a 3D scene represented as a point cloud, along with the cameras that observed it. Select a camera to compare its captured image with the corresponding projection of the point cloud, or freely explore the scene from novel viewpoints.
<span class="figure-credit">Scene: "office" from the ETH3D high-resolution multi-view benchmark <d-cite key="schoeps2017eth3d"></d-cite> (CC BY-NC-SA 4.0). Images and camera poses from its DSLR calibration; points subsampled from its colored laser scan.</span>
</div>

However, this raises a question: do we necessarily need to reconstruct a scene in 3D to synthesize novel views of it? An alternative is to directly synthesize novel views from existing observations without explicitly recovering the underlying geometry of the scene. Both approaches have been explored extensively and have continued to evolve with the adoption of deep learning.

Over the past few years, both novel view synthesis and multi-view 3D reconstruction have been moving towards large, general-purpose transformer architectures. While these models have traditionally been developed with different objectives, recent works have increasingly explored overlapping capabilities and learning objectives.

To understand how we arrived here, we will first look at the evolution of novel view synthesis alongside that of multi-view 3D reconstruction.

### View synthesis

Early approaches to novel view synthesis relied primarily on interpolating and reprojecting information from existing images. Methods such as view interpolation and view morphing used geometric relationships between images to synthesize intermediate views <d-cite key="chen1993view,seitz1996view"></d-cite>. In contrast, light field rendering and the Lumigraph demonstrated that novel views could also be synthesized directly from densely sampled observations, without explicitly reconstructing the 3D geometry of the scene <d-cite key="levoy1996light,gortler1996lumigraph"></d-cite>.

A major breakthrough came with Neural Radiance Fields (NeRF) <d-cite key="mildenhall2020nerf"></d-cite> in 2020. The idea behind NeRF was to use a multi-layer perceptron (MLP) to learn a continuous representation of a scene, which could be queried at any spatial location and viewing direction to obtain the corresponding volume density and color. Given a collection of posed images, the weights of the MLP are optimized through differentiable volume rendering to minimize the discrepancy between the rendered and observed images. This allowed NeRF to achieve photorealistic novel view synthesis without explicit supervision of the underlying 3D geometry.

One of the major limitations of NeRF, however, was its computational cost. Rendering each pixel required multiple evaluations of the MLP along the corresponding camera ray, making both optimization and rendering expensive. Several subsequent works explored more efficient scene representations and rendering techniques.

In 2023, 3D Gaussian Splatting (3DGS) <d-cite key="kerbl2023gaussian"></d-cite> emerged as a particularly successful alternative. Unlike NeRF, which represents a scene implicitly through the weights of a neural network, 3DGS represents it explicitly as a collection of 3D Gaussians, each parameterized by its position, scale, orientation, opacity, and appearance. The original formulation of 3DGS does not require a neural network to represent the scene. Instead, the parameters of the Gaussians themselves are directly optimized through gradient-based optimization using differentiable rasterization. This eliminates the need for repeated MLP evaluations along camera rays, enabling faster optimization and real-time rendering while maintaining high visual fidelity.

Both NeRF and 3DGS share a fundamental limitation. They require optimizing a separate representation for every new scene. In NeRF, this involves optimizing the weights of an MLP, whereas in 3DGS, it involves optimizing the parameters of a collection of Gaussians. Additionally, per-scene optimization methods struggle in sparse-view settings when there is limited information about a scene.

To address these shortcomings, **feed-forward novel view synthesis** models have been explored. Rather than independently optimizing a representation for every scene, we learn a neural network across a large collection of scenes to directly infer a representation of a previously unseen scene from only a few observations.

Early approaches retained principles of multi-view geometry in their architectures and scene representations. While pixelNeRF <d-cite key="yu2021pixelnerf"></d-cite> and IBRNet <d-cite key="wang2021ibrnet"></d-cite> conditioned radiance fields on image features gathered through geometric projections, feed-forward 3DGS methods such as pixelSplat <d-cite key="charatan2024pixelsplat"></d-cite> and MVSplat <d-cite key="chen2024mvsplat"></d-cite> learned to directly predict 3D Gaussians through novel view synthesis supervision. NoPoSplat <d-cite key="ye2025noposplat"></d-cite> further relaxed the requirement of known camera poses, while Large Reconstruction Models explored scaling feed-forward approaches using transformers that predict triplanes or Gaussians <d-cite key="hong2024lrm,zhang2024gslrm"></d-cite>.

LVSM <d-cite key="jin2025lvsm"></d-cite> explored a different approach by using a general-purpose transformer without explicitly specifying how the model should reason about multi-view information, represent the scene, or render novel views ([Figure 3](#figure-3)). It demonstrated that such an architecture could directly synthesize novel views from input images and their corresponding camera rays, outperforming several previous approaches. Subsequent works have explored improving the efficiency <d-cite key="jia2026efficientlvsm,sun2026dvsm"></d-cite> and scalability <d-cite key="kim2026svsm"></d-cite> of this formulation, as well as removing its dependence on camera annotations <d-cite key="jiang2025rayzer,prestel2026rayder"></d-cite>.

<div id="figure-3" class="figure-wide">
  <video autoplay loop muted playsinline preload="metadata" poster="{{ 'assets/img/2027-04-30-beyond-rendering/nvs_evolution_poster.jpg' | relative_url }}" aria-label="Animation comparing NeRF, 3D Gaussian Splatting, generalizable 3D reconstruction and LVSM as pipelines from input views through a scene representation and a renderer to a novel view">
    <source src="{{ 'assets/img/2027-04-30-beyond-rendering/nvs_evolution.mp4' | relative_url }}" type="video/mp4">
  </video>
</div>
<div class="caption">
Figure 3. From geometry to learned representations. NeRF and 3DGS optimize a predefined 3D representation for each scene and render it with a fixed renderer. Generalizable models predict such a representation for any scene in a single forward pass but still render it geometrically. LVSM replaces both with learned components: the scene becomes a set of tokens, and a transformer decoder learns to render them. Blue marks predefined 3D structure and violet marks learned components.
</div>

### 3D reconstruction

Classical approaches to multi-view 3D reconstruction rely on identifying corresponding points across images of a scene. Consider two photographs of a building taken from different viewpoints. If we can identify the same physical point, for example the corners of a window, in both images, we can use these correspondences to estimate the relative camera poses and subsequently recover the location of the point in 3D through triangulation.

To establish these correspondences, methods such as Scale-Invariant Feature Transform (SIFT) <d-cite key="lowe2004sift"></d-cite> detect distinctive points in an image and extract feature descriptors that remain similar under changes in scale, orientation, and to some extent, viewpoint. These descriptors can then be matched across images. The estimated camera parameters and reconstructed points are jointly refined through bundle adjustment. This forms the basis of classical Structure-from-Motion (SfM).

COLMAP <d-cite key="schoenberger2016sfm,schoenberger2016mvs"></d-cite>, a widely adopted open-source SfM and Multi-View Stereo (MVS) library, brought these techniques together into an automated reconstruction pipeline capable of recovering camera parameters and scene geometry from a collection of images. In fact, COLMAP was used to obtain the camera poses required to train NeRF on real-world scenes.

The effectiveness of these pipelines depends heavily on the quality of correspondences. For instance, establishing reliable correspondences on a plain white wall is difficult due to the lack of distinctive features, while moving people in front of a building can occlude parts of the scene and introduce correspondences that violate the assumption of a static scene.

With the adoption of deep learning, researchers began replacing individual components of these pipelines with learned alternatives. SuperPoint <d-cite key="detone2018superpoint"></d-cite> trained a neural network to detect distinctive points and extract their feature descriptors, while SuperGlue <d-cite key="sarlin2020superglue"></d-cite> learned to match features across images. LoFTR <d-cite key="sun2021loftr"></d-cite> further explored directly establishing correspondences between images without requiring a separate keypoint detector. While these methods improved feature extraction and matching, the subsequent steps of geometric reconstruction still relied on classical techniques.

A significant shift came with DUSt3R <d-cite key="wang2024dust3r"></d-cite>, which formulated multi-view reconstruction as a direct learning problem. Rather than explicitly establishing correspondences and triangulating points, DUSt3R trained a neural network to predict pointmaps from a pair of images using ground-truth 3D supervision. A pointmap associates each image pixel with a 3D coordinate $(x,y,z)$, rather than just a depth value. By predicting both pointmaps in a common coordinate system, DUSt3R allows camera parameters and correspondences to be recovered from its predictions. MASt3R <d-cite key="leroy2024mast3r"></d-cite> extended this formulation by additionally learning per-pixel feature descriptors for correspondence estimation. Both models, however, operated on image pairs and required additional global alignment to reconstruct scenes from larger collections of images.

VGGT (Visual Geometry Grounded Transformer) <d-cite key="wang2025vggt"></d-cite> extended this direction towards a general-purpose multi-view geometry model ([Figure 4](#figure-4)). It employs a shared transformer backbone to jointly process multiple images, with separate prediction heads for camera parameters, depth maps, pointmaps, and point tracks. By jointly learning these tasks through geometric supervision, the shared backbone learns representations useful across multiple geometric tasks.

<div id="figure-4" class="figure-wide">
  <video autoplay loop muted playsinline preload="metadata" poster="{{ 'assets/img/2027-04-30-beyond-rendering/recon_evolution_poster.jpg' | relative_url }}" aria-label="Animation comparing classical Structure-from-Motion, pipelines with learned features and matching, and feed-forward reconstruction models, with the geometric supervision used to train the feed-forward models">
    <source src="{{ 'assets/img/2027-04-30-beyond-rendering/recon_evolution.mp4' | relative_url }}" type="video/mp4">
  </video>
</div>
<div class="caption">
Figure 4. From handcrafted pipelines to learned reconstruction. Classical SfM matches handcrafted features, then recovers cameras and sparse 3D points through triangulation and bundle adjustment. LoFTR learns feature extraction and matching but keeps the geometric stages unchanged. VGGT replaces the entire pipeline with a transformer that directly predicts cameras, depth maps and pointmaps, trained with geometric supervision. Blue marks handcrafted geometric steps and violet marks learned components.
</div>

This direction has led to a growing family of 3D vision foundation models, including VGGT <d-cite key="wang2025vggt"></d-cite>, $\pi^3$ <d-cite key="wang2026pi3"></d-cite>, and Depth Anything 3 <d-cite key="lin2026da3"></d-cite>. However, much of the geometric supervision required to train these models comes from classical reconstruction pipelines <d-cite key="schoenberger2016sfm,schoenberger2016mvs"></d-cite>, depth sensors, and synthetic environments. The classical pipelines that these models aim to replace are still an important source of their training data, and scaling these models to larger collections of visual data remains dependent on the availability of geometric annotations.

### The growing overlap

Despite their different objectives, novel view synthesis and multi-view 3D reconstruction are closely related. To reconstruct the geometry of a scene from multiple images, a model needs to reason about how the same scene appears across different viewpoints. Conversely, to synthesize a geometrically consistent novel view, a model needs to reason, at least to some extent, about the underlying 3D structure of the scene. Therefore, there is considerable overlap in what these models may learn. This is becoming increasingly evident in recent literature, where models developed for one task are demonstrating capabilities traditionally associated with the other.

For instance, feed-forward 3DGS models <d-cite key="charatan2024pixelsplat,chen2024mvsplat"></d-cite> learn to reconstruct scenes in 3D through novel view synthesis supervision. While training NVS models has traditionally required camera pose annotations, their limited availability compared to the abundance of unlabelled video data has motivated works such as RayZer <d-cite key="jiang2025rayzer"></d-cite>, XFactor <d-cite key="mitchel2026xfactor"></d-cite> and RayDer <d-cite key="prestel2026rayder"></d-cite> to learn camera representations through view synthesis supervision itself. Works such as E-RayZer <d-cite key="zhao2026erayzer"></d-cite> and NAS3R <d-cite key="huang2026nas3r"></d-cite> further explore view synthesis supervision as a self-supervised objective for 3D reconstruction.

On the reconstruction side, once the geometry and appearance of a scene have been recovered, rendering it from novel viewpoints is a natural application of the reconstructed scene. The geometric knowledge acquired by 3D vision foundation models can also be leveraged for novel view synthesis. For instance, AnySplat <d-cite key="jiang2025anysplat"></d-cite> builds upon a pretrained VGGT <d-cite key="wang2025vggt"></d-cite> backbone to predict 3D Gaussians, while LagerNVS <d-cite key="szymanowicz2026lagernvs"></d-cite> incorporates a pretrained VGGT encoder into a view synthesis architecture that directly renders novel views from the learned features. Both approaches demonstrate the utility of representations learned through explicit geometric supervision for novel view synthesis.

While 3D vision foundation models such as VGGT are explicitly supervised to recover geometric quantities, novel view synthesis provides an alternative learning objective through which geometric information can be acquired without explicit geometric annotations. Given the limited availability of geometrically annotated datasets compared to the abundance of unlabelled video data, can we leverage novel view synthesis as a scalable learning objective for spatial representation learning?

## Large View Synthesis Model (LVSM)
As discussed in the previous section, several approaches to feed-forward novel view synthesis incorporate principles of multi-view geometry into their design. These introduce **3D inductive biases**, which are prior assumptions about the underlying three-dimensional structure of the physical world and guide how a model processes multi-view observations, represents the scene, and renders novel views. These biases can exist at two levels:

- **At an architectural level**, where geometric principles such as epipolar projections and plane-sweep volumes are incorporated into the model architecture to guide how it processes multi-view information <d-cite key="zhou2018stereo"></d-cite>.
- **At a representation level**, where predefined representations such as meshes, point clouds, or 3D Gaussians constrain how the model represents the scene.

While incorporating prior knowledge can make it easier for the model to learn the task at hand, it restricts what and how the model learns, potentially limiting its generalization to scenarios that do not conform to these geometric priors.

Large Reconstruction Model (LRM) <d-cite key="hong2024lrm"></d-cite> was one such work which reduced architecture-level geometric biases by adopting transformer-based architectures but still relied on explicit 3D scene representations. LVSM took this a step further by allowing the model to learn both how to represent a scene implicitly and how to render it directly from data.

### LVSM: Novel view synthesis with minimal 3D inductive bias
Let us understand how LVSM works. Given a set of input images and their corresponding camera poses, an encoder aggregates information from these observations into a fixed set of latent tokens, referred to as scene tokens. These tokens are then queried by the decoder to render the scene from the target camera viewpoint ([Figure 5](#figure-5)). The model is supervised only through an image reconstruction objective. As a result, the model jointly learns how to represent a scene and how to render it, without being explicitly told what information about the scene it should retain.

<div id="figure-5" class="figure-wide">
  <img src="{{ 'assets/img/2027-04-30-beyond-rendering/lvsm_architecture.png' | relative_url }}" alt="LVSM architectures: a decoder-only transformer that maps input view tokens and target-ray tokens directly to the target view, and an encoder-decoder variant where an encoder compresses the input views into latent tokens that a decoder queries with target rays" loading="lazy">
</div>
<div class="caption">
Figure 5. The two LVSM architectures. Input images are patchified together with their Plücker ray embeddings, and the target viewpoint is given as Plücker rays. Left: the decoder-only variant processes input and target tokens jointly, and the output target tokens are linearly projected and unpatchified into the synthesized view. Right: the encoder-decoder variant first compresses the input views into a fixed set of latent scene tokens, which a decoder then queries with the target rays. Figure from LVSM <d-cite key="jin2025lvsm"></d-cite>.
</div>


The authors of the work address the latent scene representation still as an inductive bias to some extent. Thus, they also explore a decoder-only variant, where the input observations and target camera information are jointly processed by a single transformer to render the target view, without requiring an intermediate scene representation. Both variants of LVSM outperform previous approaches that relied on predefined 3D representations, demonstrating the effectiveness of removing the inductive biases.

### Towards self-supervised novel view synthesis
While LVSM does not require explicit supervision of the scene geometry, it still depends on knowing the camera parameters of the input context views during training. These parameters are typically either estimated using COLMAP or obtained through calibrated data collection setups. The former may be unreliable in certain scenarios, while the latter can be expensive to acquire at scale. Given the abundance of unlabelled video data, can we instead allow the model to learn the camera parameters directly from the images?

RayZer explores this direction by introducing a camera estimator alongside the scene encoder and rendering decoder. During training, the camera estimator processes both the source and target images to estimate their camera parameters. The source images, together with their estimated camera parameters, are then used to encode the scene, while the estimated camera parameters of the target images are used to query the rendering decoder ([Figure 6](#figure-6)). All three components are jointly learned through image reconstruction supervision, without requiring explicit annotations of either the camera parameters or the scene geometry.

<div id="figure-6" class="figure-wide">
  <img src="{{ 'assets/img/2027-04-30-beyond-rendering/rayzer_pipeline.png' | relative_url }}" alt="RayZer pipeline: a camera estimator predicts poses and intrinsics for all unposed input images, which are converted to Plücker ray maps; a scene reconstructor encodes one subset of posed images into scene tokens, and a rendering decoder renders the remaining images from their predicted rays, trained with a photometric loss" loading="lazy">
</div>
<div class="caption">
Figure 6. The RayZer pipeline. A camera estimator predicts the poses and intrinsics of all unposed input images, which are converted into Plücker ray maps. The images are split into two subsets: a scene reconstructor encodes the first subset, together with its predicted rays, into a set of scene tokens, and a rendering decoder uses these tokens to render the second subset from its predicted rays. The only training signal is the photometric loss between the rendered and real images of the second subset. Figure from RayZer <d-cite key="jiang2025rayzer"></d-cite>.
</div>

However, training such models on real-world videos presents another challenge. While the camera may move across observations, the underlying scene may not be necessarily static. WildRayZer <d-cite key="chen2026wildrayzer"></d-cite> extends RayZer to dynamic environments by learning to identify and mask moving objects, allowing the model to learn a representation of the underlying static scene. This is achieved without requiring ground-truth motion masks or geometric annotations, making a wider range of video data accessible for training view synthesis models.

### Scaling view synthesis models

The main motivations behind reducing geometric inductive biases and adopting a transformer-based architecture in LVSM were to develop a model that could benefit from scaling with data and compute. The original LVSM demonstrated promising results in this direction and subsequent works have shown how these models should be designed and trained to scale effectively.

Scaling View Synthesis Transformers (SVSM) <d-cite key="kim2026svsm"></d-cite> systematically studies the relationship between model size, training data, and computational budget for view synthesis transformers. The authors revisit the encoder-decoder formulation of LVSM, replacing the fixed-size latent bottleneck with encoded tokens associated with individual input views. They demonstrate that encoder-decoder architectures can scale as effectively as decoder-only architectures while achieving a better trade-off between rendering quality and training compute.

RayDer <d-cite key="prestel2026rayder"></d-cite> extends the investigation of scaling to self-supervised novel view synthesis. It consolidates the separate camera estimation, scene encoding, and rendering networks of RayZer into a unified transformer architecture and introduces a dynamic state representation to enable learning from general real-world videos. The authors demonstrate predictable power-law improvements in performance with increasing training data and compute ([Figure 7](#figure-7)).

<div id="figure-7" class="figure-wide figure-md">
  <img src="{{ 'assets/img/2027-04-30-beyond-rendering/rayder_scaling_data.png' | relative_url }}" alt="Line plots of PSNR, LPIPS and SSIM against training steps for four RayDer model sizes, at 1%, 10% and 100% of the training data" loading="lazy" style="box-sizing: border-box; padding: 0 11.75%; background: #fff;">
  <img src="{{ 'assets/img/2027-04-30-beyond-rendering/rayder_scaling_model.png' | relative_url }}" alt="Line plots of PSNR, LPIPS and SSIM against training steps at three data scales, for each of the four RayDer model sizes" loading="lazy" style="margin-top: 1rem;">
</div>
<div class="caption">
Figure 7. Scaling RayDer across data and model size. Models of four sizes (XS to L) are trained on 1%, 10% and 100% of SpatialVid and evaluated on RealEstate10K <d-cite key="zhou2018stereo"></d-cite>. Top: more training data raises the attainable performance, as long as model size is not a limit; with little data, larger models overfit and perform worse than smaller ones. Bottom: larger models also improve performance consistently, but insufficient data imposes a ceiling on what they can reach. Figure from RayDer <d-cite key="prestel2026rayder"></d-cite>.
</div>

Together, these works provide encouraging evidence that novel view synthesis can benefit from scaling, including in settings where explicit camera and geometric annotations are unavailable.

### Leveraging pretrained geometric knowledge

The trend in models discussed so far has been to maintain minimal 3D inductive biases. The geometric priors in these models are largely limited to how camera information is incorporated, through techniques such as Plücker ray embeddings <d-cite key="sitzmann2021lfn"></d-cite> or Projective Positional Encoding (PRoPE) <d-cite key="li2025prope"></d-cite>. Some form of camera conditioning is necessary to specify the viewpoint from which the scene is to be rendered.

In addition to this, LagerNVS <d-cite key="szymanowicz2026lagernvs"></d-cite> incorporates a pretrained VGGT encoder, thereby reintroducing an indirect dependence on geometrically annotated datasets. Though this deviates from the initial premise of LVSM, the improvement in rendering quality suggests that existing view synthesis models benefit from learning more spatially informative representations that VGGT learns via explicit supervision. 
This also suggests that existing view synthesis models may not be sufficiently capturing spatial information, motivating us to explore what these models learn and how we can improve their learned representations.

## Learning Spatial Representations through View Synthesis
The encoder-decoder architecture of LVSM, with its latent scene tokens, provided an opportunity to probe the information encoded in learned scene representations. RayZer and WildRayZer retained this formulation, extending it to a self-supervised setting. However, subsequent works have largely moved away from the latent bottleneck. Recent architectural developments either adopt a unified backbone or focus on making highway encoder-decoder and decoder-only architectures more computationally efficient. These developments have primarily been driven by the goal of improving the rendering efficiency–quality frontier by adapting techniques such as token merging and KV-caching to the multi-view setting.

Relatively little attention has been paid to understanding what these models learn about the underlying scene. However, several recent works have begun exploring this, while some others have investigated view synthesis as a learning objective for multi-view learning or 3D reconstruction itself.

### Multi-view self-supervised learning

Several works have investigated the 3D awareness of visual foundation models such as DINO, demonstrating the utility of their learned representations for downstream geometric tasks <d-cite key="elbanani2024probing"></d-cite>. While conventional self-supervised learning approaches such as DINO <d-cite key="caron2021dino"></d-cite> and MAE <d-cite key="he2022mae"></d-cite> primarily learn from augmented or partially observed versions of individual images, multi-view observations of a scene provide natural variations arising from its underlying 3D structure.

**How does multi-view learning encourage spatial understanding?**

When an object is observed from different viewpoints, its identity and physical structure remain unchanged, while its appearance, position in the image and visible parts vary. Predicting information across views encourages a model to learn not only what remains consistent across observations, but also how these observations relate to one another.

CroCo <d-cite key="weinzaepfel2022croco"></d-cite> was an early exploration of this idea, extending masked image modelling to cross-view completion. More recently, MuM <d-cite key="nordstrom2025mum"></d-cite>, Muskie <d-cite key="li2025muskie"></d-cite>, and Gekko <d-cite key="loiseau2026gekko"></d-cite> have further explored cross-view reconstruction as a pretraining objective for 3D vision. The utility of these representations extends to novel view synthesis itself, with pretrained multi-view backbones such as Muskie being incorporated into pose-free view synthesis models <d-cite key="li2026iris"></d-cite>. Poincar3 <d-cite key="nordstrom2026poincar3"></d-cite> extends this direction through multi-view self-distillation, demonstrating that RGB reconstruction is not necessary for learning useful geometric features from multiple observations.

Novel view synthesis follows a similar principle of predicting information across viewpoints, where the target image is entirely unobserved and its reconstruction is conditioned on the target camera. Given that we now have scalable models for novel view synthesis, a natural next step is to investigate whether capabilities beyond rendering emerge from RGB reconstruction supervision.

### NVS as supervision for 3D reconstruction

While the works discussed so far have primarily explored NVS as a rendering task, E-RayZer and NAS3R <d-cite key="zhao2026erayzer,huang2026nas3r"></d-cite>, which emerged around the same period, explore it as a means of learning 3D reconstruction without geometric annotations.

Unlike RayZer, which learns an implicit scene representation and a neural renderer, both E-RayZer and NAS3R reconstruct the scene as a collection of 3D Gaussians and use differentiable Gaussian splatting to render target views ([Figure 8](#figure-8)). The motivation behind introducing geometric inductive biases here differs from that of LagerNVS. Rather than incorporating geometric knowledge acquired through explicit supervision to improve rendering quality, these models constrain how the scene is represented and rendered to facilitate learning geometry through view synthesis supervision itself.

<div id="figure-8" class="figure-wide">
  <img src="{{ 'assets/img/2027-04-30-beyond-rendering/erayzer_architecture.png' | relative_url }}" alt="E-RayZer pipeline: a multi-view transformer predicts cameras for all input images, which are split into reference and target views; a Gaussian predictor turns the reference views and their predicted ray maps into pixel-aligned 3D Gaussians, which are rendered from the predicted target-view cameras and compared against the ground-truth target views with a photometric loss" loading="lazy">
</div>
<div class="caption">
Figure 8. The E-RayZer pipeline. A multi-view transformer predicts the poses and intrinsics of all input images, which are then split into reference and target views, following RayZer. A Gaussian predictor reconstructs the scene as pixel-aligned 3D Gaussians from the reference views and their predicted ray maps. These Gaussians are rendered from the predicted target-view cameras and compared against the target images using a photometric loss. Figure from E-RayZer <d-cite key="zhao2026erayzer"></d-cite>.
</div>



<div id="figure-9" class="l-body figure-viewer">
  <iframe src="{{ 'assets/html/2027-04-30-beyond-rendering/erayzer_geometry.html' | relative_url }}" title="Bar charts comparing RayZer and E-RayZer on novel view synthesis PSNR, camera pose accuracy, and frozen-feature depth estimation" frameborder="0" scrolling="no" width="100%" height="620" loading="lazy"></iframe>
</div>
<div class="caption">
Figure 9. RayZer and E-RayZer compared on novel view synthesis (PSNR), camera pose accuracy (relative poses within 5°), and multi-view depth estimation using frozen pretrained features (AbsRel on ScanNet++). Both models are trained on DL3DV without any geometric supervision. Results from E-RayZer <d-cite key="zhao2026erayzer"></d-cite>.
</div>
A comparison between RayZer and E-RayZer reveals that E-RayZer achieves lower PSNR across several datasets despite recovering substantially more accurate camera parameters ([Figure 9](#figure-9)). However, subsequent works such as XFactor and RayDer have also addressed limitations in RayZer's camera estimation without introducing an explicit geometric scene representation.

Despite being trained primarily for rendering, the representations learned by RayZer outperform those of representation learning models such as DINOv3 and CroCo v2 on multi-view depth estimation, as RayZer's features are learned by reasoning jointly across views. Introducing an explicit geometric representation in E-RayZer further improves depth estimation, reducing the absolute relative depth error from 0.161 to 0.116.

These results highlight the potential of novel view synthesis supervision for learning geometry. Rethinking the architectural choices and learning objectives of these models could further improve their geometric understanding without imposing an explicit scene representation.


### Unifying 3D reconstruction and NVS

View synthesis supervision can also complement explicit geometric supervision. NAS3R demonstrates that pretraining through novel view synthesis followed by geometric fine-tuning outperforms training the same architecture from scratch using geometric supervision.

Uni3D <d-cite key="hu2026uni3d"></d-cite> explores joint learning of the two tasks. The model employs a shared multi-view encoder with separate prediction heads for point maps and camera parameters, alongside a view synthesis decoder ([Figure 10](#figure-10)). When geometric annotations are unavailable, the predicted camera parameters are used to condition the view synthesis decoder, allowing the shared encoder to learn through image reconstruction supervision.

<div id="figure-10" class="figure-wide">
  <img src="{{ 'assets/img/2027-04-30-beyond-rendering/uni3d_overview.png' | relative_url }}" alt="Uni3D overview: reference and target view images, each with a learnable camera token, pass through a shared multi-view encoder whose attention mask stops reference views from attending to target views. In the reconstruction branch, a point head predicts a point cloud from the reference-view geometry tokens and a camera head predicts cameras for all views. In the view synthesis branch, a synthesis decoder renders target views from the reference-view geometry tokens and the predicted target cameras" loading="lazy">
</div>
<div class="caption">
Figure 10. The Uni3D architecture. Reference and target views, each paired with a learnable camera token, are processed by a shared multi-view encoder, in which reference views cannot attend to target views. The reconstruction branch predicts a point cloud from the reference-view geometry tokens and camera parameters for all views. The view synthesis branch renders the target views from the reference-view geometry tokens and the predicted target cameras. Figure from Uni3D <d-cite key="hu2026uni3d"></d-cite>.
</div>

While Uni3D builds upon pretrained reconstruction and view synthesis components, it opens up the possibility of scaling 3D reconstruction models with progressively less reliance on geometrically annotated data by training on abundant unlabelled videos.

### Rethinking view synthesis for spatial representation learning

The works discussed so far suggest that the information learned by view synthesis models depends on how the learning problem is formulated. We now revisit some of the architectural and training choices made in large view synthesis models from the perspective of representation learning rather than rendering.

In the encoder-decoder formulation of LVSM, RayZer and WildRayZer <d-cite key="chen2026wildrayzer"></d-cite>, the encoder learns a representation of the scene and the decoder uses this representation to render novel views. Since the two components are jointly optimized for image reconstruction, rendering quality alone provides little insight into the quality of the learned scene representation or the relative contributions of the encoder and decoder. An expressive decoder may be compensating for a less informative scene representation.

**Restricting decoder expressiveness:** SNAP-NVS <d-cite key="kaashyap2026snap"></d-cite> investigates this hypothesis. They identify the number of decoder layers and each layer's receptive field as the two factors governing the **expressiveness** of a decoder. They study how restricting the receptive field of the decoder affects reconstruction quality and geometric ability. As the receptive field of the decoder increases, the reconstruction error decreases, while the performance of the learned encoder representations on downstream tasks such as point correspondence, visual localization and camera pose estimation degrades ([Figure 11](#figure-11)).

<div id="figure-11" class="figure-wide">
  <img src="{{ 'assets/img/2027-04-30-beyond-rendering/snap_receptive_field.png' | relative_url }}" alt="Three line plots of normalized performance against decoder receptive field (1 to 16). As the receptive field grows, reconstruction error falls, while point correspondence error rises from 18.5 to 21.3 px, visual localization AUC10 drops from 13.1% to 11.5%, and pose estimation AUC10 drops from 41.2% to 39.9%" loading="lazy">
</div>
<div class="caption">
Figure 11. The effect of the decoder's receptive field in SNAP. Increasing the receptive field lowers the reconstruction error (blue) but degrades the encoder representations on point correspondence (ATE, lower is better), visual localization and camera pose estimation (AUC10, higher is better). Values are normalized as z-scores across receptive field sizes. Figure from SNAP-NVS <d-cite key="kaashyap2026snap"></d-cite>.
</div>

This suggests that allowing more spatial reasoning to take place within the decoder can make the reconstruction task easier without necessarily encouraging the encoder to learn a useful scene latent.

**Disentangling scene representations:** While SNAP investigates where spatial reasoning takes place within the model, another aspect worth investigating is how different kinds of information are encoded within the learned representations.

SSD-LVSM <d-cite key="wu2026ssd"></d-cite> identified that due to the pixel-level reconstruction objective of view synthesis models, the scene-tokens encode entangled information about the geometry and semantics of a scene. Specifically, they observe that the spatial structure introduced by the Plücker ray embeddings can manifest as grid-like patterns within the intermediate features of the model ([Figure 12](#figure-12)), interfering with the representation of visual information.

They demonstrate that disentangling semantics and spatial information leads to an improvement in rendering quality.

<div id="figure-12" class="figure-wide">
  <img src="{{ 'assets/img/2027-04-30-beyond-rendering/ssd_layerwise_features.jpg' | relative_url }}" alt="Grid of PCA feature visualizations at layers 1, 3, 5, 7, 9 and 11 for the semantic and spatial streams of an input view and a target view of a bedroom" loading="lazy">
</div>
<div class="caption">
Figure 12. Layer-wise PCA visualizations of the semantic and spatial features of an input view and a target view, taken from an SSD-LVSM variant that only decouples the two streams, without additional supervision or modulation. Figure from SSD-LVSM <d-cite key="wu2026ssd"></d-cite>.
</div>

**Beyond RGB reconstruction:** SSD-LVSM achieves the aforementioned disentanglement by separately supervising the latent scene for the semantics in addition to the default rendering objective. While this benefits rendering, its downstream utility remains unclear. SNAP, on the other hand, replaces RGB reconstruction entirely with the prediction of semantic features extracted from target views using pretrained visual models such as DINOv3 <d-cite key="simeoni2025dinov3"></d-cite> ([Figure 13](#figure-13)).

<div id="figure-13" class="figure-wide">
  <img src="{{ 'assets/img/2027-04-30-beyond-rendering/snap_architecture.png' | relative_url }}" alt="SNAP architecture: at inference time, context frames pass through a featurizer and multi-view self-attention encoder to produce a scene latent Z; at training time, a patch predictor with a PRoPE cross-attention decoder queries Z using a learned query, the target camera and the context cameras to predict novel-view features, which are compared against features extracted from the novel view by the featurizer" loading="lazy">
</div>
<div class="caption">
Figure 13. The SNAP architecture. The predictions are supervised against features extracted from the target image by the same frozen featurizer, rather than its RGB values. Figure from SNAP-NVS <d-cite key="kaashyap2026snap"></d-cite>.
</div>

SNAP demonstrates that restricting the decoder's receptive field and replacing RGB reconstruction with feature prediction both improve performance on downstream geometric tasks ([Table 1](#table-1)). The learned features also enable robotic manipulation policies to generalize across camera viewpoints.

<div id="table-1" class="figure-wide" style="overflow-x: auto;">
  <table style="text-align: center;">
    <thead>
    <tr><th rowspan="3" style="text-align: left;">Method</th><th colspan="3">RealEstate10K</th><th colspan="3">DL3DV</th><th colspan="3">Hypersim</th></tr>
    <tr><th colspan="2">PCK ↑</th><th rowspan="2">APE ↓</th><th colspan="2">PCK ↑</th><th rowspan="2">APE ↓</th><th colspan="2">PCK ↑</th><th rowspan="2">APE ↓</th></tr>
    <tr><th>@5px</th><th>@10px</th><th>@5px</th><th>@10px</th><th>@5px</th><th>@10px</th></tr>
    </thead>
    <tbody>
    <tr><td style="text-align: left;">LVSM</td><td>5.51</td><td>14.76</td><td>41.04</td><td>3.53</td><td>11.05</td><td>45.75</td><td>5.62</td><td>13.41</td><td>42.15</td></tr>
    <tr><td style="text-align: left;">RayZer</td><td>3.81</td><td>13.53</td><td>39.63</td><td>2.73</td><td>13.53</td><td>47.03</td><td>4.21</td><td>11.21</td><td>44.82</td></tr>
    <tr><td style="text-align: left;">E-RayZer</td><td>4.59</td><td>12.47</td><td>39.67</td><td>3.55</td><td>11.26</td><td>45.30</td><td>4.31</td><td>14.89</td><td>40.54</td></tr>
    <tr><td style="text-align: left;">LagerNVS</td><td>9.61</td><td>27.36</td><td>26.54</td><td>3.81</td><td>11.31</td><td>42.41</td><td>8.94</td><td>24.30</td><td>31.02</td></tr>
    <tr><td style="text-align: left;">Muskie</td><td>12.09</td><td>34.43</td><td>20.90</td><td>3.58</td><td>11.39</td><td>41.78</td><td>12.71</td><td>34.15</td><td>21.15</td></tr>
    <tr><td style="text-align: left;">VGGT</td><td>12.85</td><td>32.78</td><td>21.79</td><td>4.15</td><td><strong>13.65</strong></td><td>39.34</td><td>14.92</td><td><strong>35.38</strong></td><td><strong>19.14</strong></td></tr>
    <tr style="border-top: 1px solid var(--global-divider-color);"><td style="text-align: left;">SNAP</td><td><strong>15.48</strong></td><td><strong>36.29</strong></td><td><strong>18.41</strong></td><td><strong>4.20</strong></td><td>13.33</td><td><strong>39.26</strong></td><td><strong>15.01</strong></td><td>34.87</td><td>19.82</td></tr>
    </tbody>
  </table>
</div>
<div class="caption">
Table 1. Point correspondence from the learned representations, measured as the percentage of correct keypoints within 5 and 10 pixels (PCK, higher is better) and the average pixel error (APE, lower is better). SNAP is trained without geometric supervision, while VGGT <d-cite key="wang2025vggt"></d-cite> is trained with explicit geometric supervision. Best results are shown in bold. Results from SNAP-NVS <d-cite key="kaashyap2026snap"></d-cite>.
</div>

These findings suggest that pixel-space reconstruction and learning useful features for downstream applications may be somewhat orthogonal objectives. It remains to be seen whether a single model can serve both purposes while allowing selective access to semantic and geometric information depending on the task at hand.

## Open Questions and Future Directions

### Understanding what view synthesis models learn

While several recent works have evaluated the features learned through novel view synthesis on downstream tasks, these evaluations provide limited insight into the internal workings of the models themselves.

A recent work, Understanding Multi-View Transformers <d-cite key="gaubil2026understanding"></d-cite>, investigates how geometric information develops across the layers of feed-forward 3D reconstruction models and identifies attention heads that specialize in establishing correspondences between observations. Do similar mechanisms emerge in models trained solely through novel view synthesis?

Much like the features of DINO <d-cite key="caron2021dino"></d-cite> have been used for various downstream tasks, can we identify layers within view synthesis models whose features are particularly useful for correspondence estimation, depth estimation or semantic segmentation? Furthermore, what capabilities emerge in a zero-shot setting, without training additional prediction heads?

Given the observations from SSD-LVSM, it would also be worth investigating whether different layers, tokens or attention heads naturally specialize in encoding semantic, geometric or appearance information. How does this differ across architectures with and without a latent bottleneck? How do these capabilities emerge during training and improve with increasing data and model capacity?

### Scaling to more observations

While recent works have demonstrated encouraging scaling behaviour with increasing training data and compute, several view synthesis models struggle to effectively utilize additional observations beyond the number of views encountered during training.

Ideally, additional observations should improve the model's understanding of a scene when they provide new information and should not adversely affect it when they are redundant. While works such as tttLRM <d-cite key="wang2026tttlrm"></d-cite> have made progress towards scaling to larger collections of observations, an equally important question is whether these models can identify and consolidate redundant information.

Can we learn scene representations whose complexity scales with the information available about the underlying scene rather than the number of observations? Furthermore, can these representations be progressively refined as new observations become available, without having to reprocess previously acquired observations?

### Towards unified spatial models

Works such as Uni3D <d-cite key="hu2026uni3d"></d-cite> have begun exploring unified models for 3D reconstruction and novel view synthesis. Another promising direction, explored by works such as ViewCrafter, is to combine reconstruction with generative models: reconstructing what has been observed and plausibly generating what has not <d-cite key="yu2024viewcrafter,zhou2025seva,zhou2026avm,asim2026scenetok"></d-cite>. Such formulations could be particularly useful for constructing realistic simulation environments from sparse visual observations.

Beyond rendering and reconstruction, features learned by 3D foundation models are increasingly being used in vision-language-action (VLA) models. Spatial Forcing <d-cite key="li2025spatialforcing"></d-cite> and VGGT-Ω <d-cite key="wang2026vggtomega"></d-cite> show that incorporating features learned through 3D reconstruction can improve robotic manipulation. Given the encouraging results from SNAP, it would be worth investigating whether features learned through scalable self-supervised objectives can offer similar benefits.

Can a single model retain its capabilities for rendering and reconstruction while allowing different aspects of its learned scene representation to be accessed depending on the downstream application?

## Conclusion

In this post, we traced the evolution of novel view synthesis from classical geometry-based approaches, through methods incorporating learned components, to fully learned formulations such as LVSM. We discussed subsequent developments that have enabled these models to learn from unposed images, their growing overlap with 3D reconstruction, and the implications of different architectural choices and learning objectives.

Better rendering quality does not necessarily imply better scene representations. Models trained primarily for rendering already encode useful geometric information, but changes to their architecture and learning objectives can substantially improve their utility for downstream applications.

Given the abundance of unlabelled video data, an overarching goal is to learn general-purpose spatial representations through self-supervision, with novel view synthesis serving as both a learning objective and a useful capability in its own right. Understanding what these models learn, how they incorporate additional observations, and how a single model can support applications ranging from rendering and 3D reconstruction to robotic manipulation are promising directions towards this goal.
