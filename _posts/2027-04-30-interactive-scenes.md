---
layout: distill
title: "Generating Simulation-Ready, Interactive 3D Replicas of Real Scenes"
description: In this blog post, we review how scene generation methods can construct a simulation-ready, interactive replica of a real scene from real visual observations. We focus on how these systems obtain interaction structure, specifically rigid articulations, and present empirical findings to highlight current challenges.

date: 2027-04-30
future: true
htmlwidgets: true

authors:
  - name: Anonymous

bibliography: 2027-04-30-interactive-scenes.bib

_styles: >
  d-article div.fig-placeholder { border-left: 4px dashed #c0392b; background: rgba(192,57,43,.06); padding: .5rem 1rem; }
  body d-article d-contents {
    grid-row: auto / span 40 !important;
  }
  d-article p.key-question {
    font-size: 1.45rem; line-height: 1.35; font-weight: 500; text-align: center;
    border-top: 1px solid var(--global-divider-color); border-bottom: 1px solid var(--global-divider-color);
    padding: 1rem 0.5rem; margin: 2rem 0;
  }
  d-article .fig-narrow figure { max-width: var(--fig-max, 100%); margin-left: auto; margin-right: auto; }
  d-article .fig-narrow details.survey { max-width: var(--fig-max, 100%); margin-left: auto; margin-right: auto; }
  d-article .fig-narrow table.survey { min-width: 0; }
  d-article .fig-narrow table.survey th, d-article .fig-narrow table.survey td { font-size: 11px; }
  d-article .fig-narrow table.survey thead th { white-space: normal; }
  html[data-theme="dark"] d-article figcaption,
  html[data-theme="dark"] d-article figcaption a {
    color: rgba(255, 255, 255, 0.6); /* Distill's rgba(0, 0, 0, 0.6) has no dark-theme rule */
  }

  /* survey tables */
  d-article details.survey { background: transparent; padding: 0; border-radius: 0; overflow: visible; }
  d-article details.survey > summary { cursor: pointer; font-size: 0.85rem; line-height: 1.4; margin-bottom: 0.5rem; }
  d-article details.survey .scroll { overflow-x: auto; }
  d-article table.survey { border-collapse: collapse; width: 100%; min-width: 900px; }
  d-article table.survey th, d-article table.survey td { font-size: 12px; line-height: 1.3; padding: 3px 6px 3px 0; vertical-align: top; text-align: left; border-top: none; border-bottom: 1px solid var(--global-divider-color); }
  d-article table.survey thead th { border-bottom: 2px solid var(--global-text-color); white-space: nowrap; }
  d-article table.survey tr.grp th { font-style: italic; padding-top: 0.7rem; }
  d-article table.survey td.m { white-space: nowrap; font-weight: 500; }
  /* /survey tables */

toc:
  - name: Introduction
  - name: Background
  - name: A common pipeline
  - name: Where current systems stand
    subsections:
      - name: Our end-to-end pipeline
      - name: Perception
      - name: Articulation
        subsections:
          - name: Input as a static mesh
          - name: Assemble from parts
          - name: Generate code
      - name: Scene arrangement
  - name: Future directions
  - name: Conclusion
---

## Introduction

A home assistant robot should know how to open the refrigerator door, retrieve an apple from the top shelf, and adjust its actions when it sees a cabinet door left open in its path. Practicing such skills in real homes is slow and risky, which has driven increasing interest in producing simulation-ready 3D scenes for robots to explore and learn through interaction.

<aside class="l-gutter"><details><summary><b>def. simulation-ready</b></summary>The scene loads into a physics engine as separate objects with collision geometry and physical parameters (mass, inertia, friction).</details></aside>

To improve the transfer of skills learned in simulation to the physical world, constructed scenes should capture the diversity of real-world objects, their arrangements, and their behaviors. The long-term goal is a *digital twin*: a faithful replica of a particular real scene, with every object modeled and arranged with its original appearance, complete geometry, moving parts, physical properties, and functionality.

How faithfully can we produce a simulation-ready, interactive 3D scene from visual observations of it in a static configuration?
{: .key-question}

In this post, we:

1. extract a common pipeline from existing systems and focus on the component where rigid articulations are recovered (retrieved assets, parts predicted on a static mesh, assembled parts, or generated code) and how this interaction structure is evaluated.
2. examine on a few scenes how much of the kinematic structure within objects and throughout the scene can be modeled with high fidelity, and what limitations and challenges remain.

## Background

Until recently, most approaches achieved either visual fidelity to the real scene or simulation readiness, but rarely both. Scene reconstruction methods can output photorealistic representations, but their outputs are typically unsuitable for physics simulation without further processing (e.g. incomplete surfaces, non-watertight geometry, and missing collision meshes). Many reconstruction methods also produce a monolithic representation, with the whole scene as a single mesh or field. But even when objects are separated from the background, incomplete geometry and missing interaction structure are still problems. Some methods add interaction structure by recovering articulation for movable parts directly on the reconstruction <d-cite key="react3d"></d-cite><d-cite key="torne2024rialto"></d-cite><d-cite key="physgraph2026"></d-cite><d-cite key="iaao2025"></d-cite><d-cite key="funrec2026"></d-cite><d-cite key="robosimgs2025"></d-cite><d-cite key="artiworld2025"></d-cite>, without building separate, complete object assets. Replicas of real homes have also been rebuilt by hand with articulated object models <d-cite key="shen2021igibson"></d-cite>, but this takes manual effort for every new scene.

Given the technical challenges of achieving instance fidelity, it has been a popular choice to set the goal at *plausibility* instead. Several approaches generate plausible layouts <d-cite key="atiss2021"></d-cite><d-cite key="diffuscene2024"></d-cite><d-cite key="infinigen2024"></d-cite> and augment existing synthetic assets <d-cite key="worldcomposer2026"></d-cite>, and others build plausible scenes from text descriptions <d-cite key="yang2024holodeck"></d-cite><d-cite key="sceneweaver2025"></d-cite><d-cite key="scenesmith2026"></d-cite>, task descriptions <d-cite key="robogen2024"></d-cite><d-cite key="sage2026"></d-cite>, or generated 2D images <d-cite key="diorama2024"></d-cite><d-cite key="architect2024"></d-cite><d-cite key="scenemosaic2026"></d-cite>. Kinematic structure has typically not been a target of faithful reconstruction in generated scenes either. Prior work often defaulted to retrieving articulated objects with limited adaptation <d-cite key="dai2024acdc"></d-cite><d-cite key="robogen2024"></d-cite><d-cite key="yang2024physcene"></d-cite><d-cite key="architect2024"></d-cite><d-cite key="scenesmith2026"></d-cite>. While these choices made it more practical to produce many scenes and variations of them that are simulation-ready by construction, these approaches are ultimately limited by existing datasets and learned distributions.

We want to revisit the goal now that we have models and methods that put instance fidelity, simulation readiness, and interactivity within reach together. Image-to-3D models <d-cite key="chen2025sam3d"></d-cite><d-cite key="trellis2"></d-cite> generate complete geometry for individual objects from a single view, MLLMs and VLMs have strong spatial understanding, and coding agents can write and test articulated assets as programs <d-cite key="zhou2026articraft"></d-cite>. At the scene level, methods that compose generated or retrieved objects into layouts from real captures <d-cite key="metascenes2025"></d-cite><d-cite key="cast2025"></d-cite><d-cite key="xia2025holoscene"></d-cite><d-cite key="replicateanyscene2026"></d-cite><d-cite key="simrecon2026"></d-cite> produce faithful, simulation-ready scenes, but these are not yet interactive. The most recent systems combine these developments to build interactive scenes from real captures <d-cite key="codimrecon2026"></d-cite><d-cite key="literealityAgent2026"></d-cite><d-cite key="sceneagent2026"></d-cite>.

We focus on visual observations of static scenes, since clean interaction demonstration data can still take substantial effort to collect <d-cite key="funrec2026"></d-cite><d-cite key="peng2026egofun3d"></d-cite>. Large collections of indoor videos and scans already exist <d-cite key="mao2022multiscan"></d-cite><d-cite key="yeshwanth2023scannetpp"></d-cite>, and new visual observations can be captured with a phone. We use a few existing scenes and one of our own captures to examine the remaining challenges. Our end-to-end pipeline uses RGB-D captures with camera poses and a scan mesh. For our iPhone video, which has no depth, we estimate the camera poses and depth from the video and fuse them into a scan mesh.

## A common pipeline

Most systems that turn a capture into an interactive scene follow a similar structure (Figure 1). **Perception** finds the objects in the capture and recovers their masks and boxes, using estimated or supplied depth, camera poses, metric scale, and gravity (up direction). Each object then gets an **object asset**: its geometry, its **articulation** (which parts move, and how), and physical parameters such as mass and friction. **Scene arrangement** places each asset to match the capture and assembles the assets and the room shell into a simulation-ready format. Some systems then settle the objects under gravity to check that the scene is stable. Some systems also verify the assets or the scene and have an agent iteratively fix issues.

<div class="l-page fig-narrow" style="--fig-max: 760px">
  <div class="only-light">
  {% include figure.liquid path="assets/img/2027-04-30-interactive-scenes/common-pipeline.svg" class="img-fluid" alt="Pipeline diagram: captured frames pass through perception, object assets and scene arrangement to an interactive, simulation-ready room." caption="The common pipeline for indoor room scenes." %}
  </div>
  <div class="only-dark">
  {% include figure.liquid path="assets/img/2027-04-30-interactive-scenes/common-pipeline-dark.svg" class="img-fluid" alt="Pipeline diagram: captured frames pass through perception, object assets and scene arrangement to an interactive, simulation-ready room." caption="The common pipeline for indoor room scenes." %}
  </div>
</div>


## Where current systems stand

We present Table 1 below to show eleven systems that take a real visual observation as input and output an interactive scene that is, at minimum, close to simulation-ready. We excluded real-to-sim scene systems that only demonstrated their method at the workspace/tabletop scene scale. **The systems we surveyed have not yet been shown to produce a faithful, interactive replica of a real scene.**

<div class="l-page fig-narrow" style="--fig-max: 760px">
<details class="survey">
<summary><b>Table 1.</b> Systems that turn a real capture into an interactive, simulation-ready scene, grouped by where interaction comes from. (&Dagger;: shown only in Blender or ROS planning.) (11 systems, click to expand.)</summary>
<div class="scroll"><table class="survey" id="tab-systems" aria-label="Table 1: scene systems surveyed">
<thead><tr><th>Method</th><th>Input</th><th>Geometry</th><th>Joints</th><th>Verify</th><th>Sim use</th><th>Articulation eval</th></tr></thead><tbody>
<tr class="grp"><th colspan="7">Whole articulated object copied from a library</th></tr>
<tr><td class="m">Han et al. <d-cite key="han2021isr,han2022ijcv"></d-cite></td><td>RGB-D video</td><td>retrieved CAD</td><td>inherited</td><td>-</td><td>ROS planning, VRGym</td><td>qualitative</td></tr>
<tr><td class="m">Phone2Proc <d-cite key="deitke2023phone2proc"></d-cite></td><td>RGB-D scan</td><td>AI2-THOR asset</td><td>inherited</td><td>-</td><td>ObjectNav RL</td><td>none</td></tr>
<tr><td class="m">ACDC <d-cite key="dai2024acdc"></d-cite></td><td>RGB photo</td><td>BEHAVIOR-1K asset</td><td>inherited</td><td>-</td><td>BC policies</td><td>synthetic GT, task (sim), task (real robot)</td></tr>
<tr><td class="m">LiteReality&Dagger; <d-cite key="huang2025litereality"></d-cite></td><td>RGB-D scan</td><td>3D-FUTURE / AI2-THOR asset</td><td>inherited</td><td>render-compare</td><td>Blender rigid-body</td><td>none</td></tr>
<tr><td class="m">WorldComposer <d-cite key="worldcomposer2026"></d-cite></td><td>360 panorama</td><td>library asset (SAM 3D if rigid)</td><td>inherited</td><td>asset gates</td><td>Isaac Sim tasks</td><td>task (sim)</td></tr>
<tr class="grp"><th colspan="7">Part templates fit to the observed parts</th></tr>
<tr><td class="m">Zhang et al.&Dagger; <d-cite key="zhang2023partlevel"></d-cite></td><td>RGB-D scan</td><td>primitives on StructureNet parts</td><td>templates</td><td>-</td><td>ROS planning</td><td>real GT, qualitative</td></tr>
<tr><td class="m">URDFormer <d-cite key="chen2024urdformer"></d-cite></td><td>RGB photo + depth</td><td>template parts</td><td>predicted part types</td><td>-</td><td>PyBullet BC policies</td><td>real GT, task (real robot)</td></tr>
<tr><td class="m">DRAWER <d-cite key="xia2025drawer"></d-cite></td><td>RGB video</td><td>part templates fit to the scan</td><td>3DOI + GPT-4o</td><td>-</td><td>Isaac Sim robot data</td><td>real GT, task (real robot)</td></tr>
<tr class="grp"><th colspan="7">Parts and joints built for the observed object</th></tr>
<tr><td class="m">CoDimRecon <d-cite key="codimrecon2026"></d-cite></td><td>multi-view</td><td>agent-built primitives</td><td>agent</td><td>render-compare, rollouts</td><td>MuJoCo, IPC</td><td>qualitative</td></tr>
<tr><td class="m">LiteReality-Agent <d-cite key="literealityAgent2026"></d-cite></td><td>RGB-D scan</td><td>code (Articraft)</td><td>LLM</td><td>render review, MuJoCo tests</td><td>MuJoCo joint tests</td><td>qualitative</td></tr>
<tr><td class="m">SceneAgent <d-cite key="sceneagent2026"></d-cite></td><td>multi-view</td><td>SAM 3D mesh split by PartSAM</td><td>Articulate-Anything</td><td>reviewer agents</td><td>Isaac Lab policies</td><td>qualitative</td></tr>
</tbody></table></div>
</details>
</div>

Most of these systems get working joints from a library. They copy a whole articulated object or fit part templates to the observed parts. This makes the scene interactive, but the objects don't match the ones in the capture. The rest build parts and joints for the observed objects. These are from 2026, and they show articulation only qualitatively.

These systems also do not compare their full output, each object with its placement and joints, against the real room it was built from. Some score only one stage, often with annotated or simulated input for the rest, such as ground-truth boxes or scenes built from the system's own asset library (Han et al., Zhang et al., URDFormer, ACDC). Others report only whether a robot policy trained in the scene succeeds (Phone2Proc, WorldComposer). The ones that run the whole pipeline on a real capture each measure one or two aspects of the result: rendered appearance, geometry, or which objects are articulated (LiteReality, LiteReality-Agent, CoDimRecon, SceneAgent, DRAWER).

### Our end-to-end pipeline

The object-level methods that could make a replica faithful, by building the geometry and joints of each observed object, have mostly been tested on synthetic input. To see what happens when they are, we stitched recent models into one end-to-end pipeline and ran it on MultiScan scenes <d-cite key="mao2022multiscan"></d-cite> and on a kitchen we captured with an iPhone. In the order of Figure 1:

- **Perception:** SAM 3 <d-cite key="carion2025sam3"></d-cite> finds objects from a text prompt per class, and our code lifts its masks onto the scan and fuses them.
- **Geometry:** SAM 3D Objects <d-cite key="chen2025sam3d"></d-cite> generates a mesh from each object's best frame. There is no separate step to complete hidden geometry.
- **Articulation:** An agent (Claude Opus 5.5) labels parts and joints on that mesh from the photo crop. We also swap in other methods (see [Articulation](#articulation)).
- **Physical parameters:** CoACD <d-cite key="wei2022coacd"></d-cite> builds convex colliders. Density, friction and damping are set to fixed default values.
- **Scene arrangement:** our code fits each mesh to its detected box and builds the room shell from the scan. Objects stay where they are placed and are not settled under gravity.
- **Verify:** MuJoCo <d-cite key="todorov2012mujoco"></d-cite> simulates the exported scene, and a penetration and stability check is reported but not fed back.

<div class="l-page">
  <iframe src="{{ 'assets/html/2027-04-30-interactive-scenes/replica-viewer.html' | relative_url }}" frameborder="0" scrolling="no" height="560px" width="100%" title="Interactive viewer of three stitched replicas and their captures: an iPhone video of a kitchen and two MultiScan scans"></iframe>
</div>
<div class="caption">Replicas built by the stitched pipeline from a kitchen video we took with an iPhone and from two MultiScan scans.</div>


The errors in these replicas come from different stages of the pipeline, and they often show up only in a later stage. In the MultiScan kitchen, many joints collide with another object or the wall before reaching their joint limit, including the dishwasher door and both refrigerator doors. Some of these collisions are caused by the object's pose or placement, while the joint itself is correct (see [Scene arrangement](#scene-arrangement)). Object boundaries are also often incorrect. Part of a base cabinet is merged into the countertop, and in the laundry room the wall cabinet is split into two overlapping objects and the washer is labelled as a dryer.

In current systems, each stage is built and tested assuming that the stage before it delivered clean input. In the following sections, we examine which objects [perception](#perception) finds and how it separates them, which parts [articulation](#articulation) makes movable, and whether [scene arrangement](#scene-arrangement) places the objects so that they fit and can move without collisions. To tell articulation errors apart from perception errors, we also built reference assets for articulated objects in MultiScan scans.

### Perception

**Current segmenters group pixels by semantic category without considering which parts move together.** Later stages in the pipeline do not correct these errors, so an object that is missed, merged with its neighbor or split in two is also articulated incorrectly.

On real video, the pipeline usually starts with a 2D segmenter such as SAM 3 prompted with a fixed list of classes. The best masks are lifted into 3D and fused across views, with some deduplication when an object is detected more than once. The figure below shows typical errors of SAM 3 on real captures, such as missed objects, duplicate labels, merged neighbors and masks at the wrong level.

<div class="l-page fig-narrow" style="--fig-max: 760px">
  <div class="only-light">
  {% include figure.liquid path="assets/img/2027-04-30-interactive-scenes/failure-detection.svg" class="img-fluid" alt="SAM 3 masks on six capture frames, showing a missed object, duplicate labels, a merged mask, part versus whole, occlusion and reflections." caption="On real captures, SAM 3 misses, duplicates and merges objects." %}
  </div>
  <div class="only-dark">
  {% include figure.liquid path="assets/img/2027-04-30-interactive-scenes/failure-detection-dark.svg" class="img-fluid" alt="SAM 3 masks on six capture frames, showing a missed object, duplicate labels, a merged mask, part versus whole, occlusion and reflections." caption="On real captures, SAM 3 misses, duplicates and merges objects." %}
  </div>
</div>

A major problem is mixed granularity in detection and segmentation. Models such as SAM 3 are trained on semantics and are not aware of kinematic parts.  The choice of granularity is also not consistent between segmenters, or even within one model: in panel (d) of the figure above, SAM 3 masks the same wall cabinet as a wall cabinet, as one of its units and as one door. This makes it hard to standardize how the downstream stages handle segmentation outputs. It may be helpful to have detections at both the object and part level, if there is some method that distinguishes them.

Objects can also sometimes be lost after segmentation when the masks are lifted into 3D. In our pipeline SAM 3 masks our reference objects, yet many of them do not get a 3D box that matches the real object.<d-footnote>We count an object as found if the pipeline places a box whose IoU with its annotated box is at least 0.25.</d-footnote> For example, a box covers only the visible front of a refrigerator, a detection is dropped as a duplicate, two neighbors are merged into one, or one object is split into several. A better segmenter alone would not recover them.

Several systems add structure or checks around the segmenter instead of trusting a single pass. URDFormer <d-cite key="chen2024urdformer"></d-cite> first detects objects and then the parts within each object crop, to explicitly separate the two levels. DRAWER <d-cite key="xia2025drawer"></d-cite> filters unreliable masks and re-segments them. Agents can also help fix these issues automatically. LiteReality-Agent <d-cite key="literealityAgent2026"></d-cite> has an agent check and repair boxes *before* reconstruction, including incorrectly sized or merged detections. CoDimRecon <d-cite key="codimrecon2026"></d-cite> implements a verification loop *after* the 3D scene has been constructed by having an agent compare rendered views with reference frames to identify missing objects. Only URDFormer, and Zhang et al. <d-cite key="zhang2023partlevel"></d-cite>, which split each detected box into parts, handle the object and part levels explicitly. The other checks catch missing, merged or wrongly sized objects, but do not change the granularity at which objects are segmented.

### Articulation

**Articulating an object accurately from a real image is still difficult, and the type of problem depends on how a method builds it.** We group the methods into three approaches: [predicting parts on a static mesh](#input-as-a-static-mesh), [assembling from parts](#assemble-from-parts), and [producing code directly](#generate-code).

<div class="l-page fig-narrow" style="--fig-max: 760px">
<details class="survey">
<summary><b>Table 2.</b> Object-level methods that turn real visual input into an articulated object, grouped as in Table 1. (&dagger;: real images are a secondary input.) (16 methods, click to expand.)</summary>
<div class="scroll"><table class="survey" id="tab-components" aria-label="Table 2: object-level components surveyed">
<thead><tr><th>Method</th><th>Input</th><th>Geometry</th><th>Articulation from</th><th>Physical params</th><th>Trained on</th><th>Articulation eval</th></tr></thead><tbody>
<tr class="grp"><th colspan="7">Whole articulated object copied from a library</th></tr>
<tr><td class="m">Articulate-Anything <d-cite key="le2025articulateanything"></d-cite></td><td>video, image or text</td><td>retrieval</td><td>VLM code</td><td>-</td><td>training-free</td><td>synthetic GT, task (sim), qualitative</td></tr>
<tr><td class="m">AffordCraft <d-cite key="affordcraft2026"></d-cite></td><td>image + text</td><td>retrieval</td><td>retrieved asset</td><td>default density, colliders</td><td>training-free</td><td>VLM judge / user study, task (sim), task (real robot)</td></tr>
<tr class="grp"><th colspan="7">Parts and joints built for the observed object: whole, then segment</th></tr>
<tr><td class="m">Articulate AnyMesh&dagger; <d-cite key="qiu2025anymesh"></d-cite></td><td>mesh</td><td>input mesh, completed</td><td>VLM</td><td>-</td><td>training-free</td><td>synthetic GT, task (sim), qualitative</td></tr>
<tr><td class="m">URDF-Anything <d-cite key="urdfanything2025"></d-cite></td><td>multi-view or image</td><td>reconstruction</td><td>fine-tuned 3D MLLM</td><td>-</td><td>PartNet-Mobility</td><td>synthetic GT, real GT</td></tr>
<tr><td class="m">Kinematify <d-cite key="kinematify2025"></d-cite></td><td>image + text</td><td>generation</td><td>search + contact optimization</td><td>-</td><td>training-free</td><td>synthetic GT, qualitative</td></tr>
<tr><td class="m">MonoArt <d-cite key="monoart2026"></d-cite></td><td>image</td><td>generation</td><td>feed-forward</td><td>-</td><td>PartNet-Mobility</td><td>synthetic GT, VLM judge / user study</td></tr>
<tr><td class="m">Rest2Art <d-cite key="rest2art2026"></d-cite></td><td>multi-view</td><td>reconstruction or generation</td><td>video diffusion, then fit</td><td>-</td><td>training-free</td><td>synthetic GT, real GT</td></tr>
<tr><td class="m">PhysAg3D <d-cite key="physag3d2026"></d-cite></td><td>image</td><td>generation + agent edits</td><td>VLM agent + MuJoCo</td><td>colliders, compliance</td><td>training-free</td><td>VLM judge / user study, synthetic GT, task (sim)</td></tr>
<tr class="grp"><th colspan="7">Parts and joints built for the observed object: parts, then assemble</th></tr>
<tr><td class="m">PhysX-Anything <d-cite key="cao2026physxanything"></d-cite></td><td>image</td><td>generation</td><td>fine-tuned VLM</td><td>scale, material</td><td>PhysX-Mobility</td><td>synthetic GT, VLM judge / user study</td></tr>
<tr><td class="m">SPARK <d-cite key="spark2025"></d-cite></td><td>image</td><td>per-part generation</td><td>VLM + differentiable FK</td><td>-</td><td>PartNet-Mobility</td><td>synthetic GT, qualitative</td></tr>
<tr><td class="m">PAct <d-cite key="liu2026pact"></d-cite></td><td>image + part mask</td><td>per-part generation</td><td>MLP on denoiser features</td><td>-</td><td>PartNet-Mobility</td><td>synthetic GT, qualitative</td></tr>
<tr><td class="m">URDF-Anything+ <d-cite key="urdfanythingplus2026"></d-cite></td><td>image</td><td>per-part generation</td><td>feed-forward</td><td>-</td><td>PartNet-Mobility, PartNet, PhysX-3D</td><td>synthetic GT, task (real robot), qualitative</td></tr>
<tr><td class="m">PhysX-Omni <d-cite key="physxomni2026"></d-cite></td><td>image</td><td>generation</td><td>fine-tuned VLM</td><td>scale, material</td><td>PhysXNet, PhysX-Mobility, PhysXVerse</td><td>synthetic GT, VLM judge / user study</td></tr>
<tr class="grp"><th colspan="7">Parts and joints built for the observed object: code</th></tr>
<tr><td class="m">Real2Code <d-cite key="mandi2025real2code"></d-cite></td><td>multi-view (opened)</td><td>reconstruction + completion</td><td>fine-tuned LLM (MJCF)</td><td>-</td><td>PartNet-Mobility (5 categories)</td><td>synthetic GT, qualitative</td></tr>
<tr><td class="m">Articraft&dagger; <d-cite key="zhou2026articraft"></d-cite></td><td>text (+ image crops)</td><td>program</td><td>LLM agent code</td><td>mass, effort (optional)</td><td>training-free</td><td>VLM judge / user study, qualitative</td></tr>
<tr><td class="m">USDCraft <d-cite key="usdcraft2026"></d-cite></td><td>scan mesh + image</td><td>program on the scan</td><td>LLM code + measurements</td><td>mass, inertia, friction, damping</td><td>training-free</td><td>synthetic GT, task (sim), task (real robot)</td></tr>
</tbody></table></div>
</details>
</div>

To compare the three approaches without perception errors, we give the methods the same input for each object. The input is one video frame, a SAM 3 mask and the SAM 3D mesh generated from that crop. We prepare this input using MultiScan's annotations, so errors from the detector in our stitched pipeline do not affect the comparison. We ran Claude Opus 5.5 and Instruct-Particulate on the static mesh, PAct from parts, Articraft (GPT-6 Astra) as code, and same-class retrieval as a baseline, and compare each against reference assets we composed by hand.<d-footnote>The reference assets are built from Artiverse and PartNet-Mobility parts and checked against MultiScan's annotated joints. Interiors and joint limits are our judgment. A joint counts as correct if its type matches, its axis is within 5° (sign ignored) and its origin is within 0.1 of the part's box diagonal from the reference axis. Because of API costs, Articraft was run on a manually selected subset of objects from different classes.</d-footnote>

#### Input as a static mesh

**For methods that take a static mesh as input, the difficult step is in figuring out which parts move and how to split them cleanly.** Joints follow part boundaries by definition, so having a correct segmentation is important.

This approach builds on meshes from image-to-3D models and has to solve two problems at once: cut the mesh into the parts that move, and predict a joint for each part. In our runs, most of the error comes from the first. When Claude Opus 5.5 segments the SAM 3D mesh, the parts it finds usually get the right joint type and an axis close to the real direction, though nearly half have their pivot in the wrong place. But many of the real moving parts do not get a part of their own, and so have no joint.

This gap is easy to miss because of how joints are usually scored. Axis error averaged over matched joints measures only the parts that were found and does not account for the ones that were not. An axis check that ignores sign also counts a room door with its hinge axis flipped, which swings the wrong way, as correct. A method can look accurate on joints while missing much of an object's kinematic structure.

Segmentation is hard here for two reasons. Existing 3D part segmentation models are trained to segment by geometry and semantics, which often do not align with the parts that move. Methods built on their features, such as Instruct-Particulate on PartField, have also mostly seen artist-made meshes with clear part boundaries, which meshes generated from real photos do not have. The figure below isolates this second effect: with the same prompts, Instruct-Particulate does much better on our clean reference meshes than on SAM 3D meshes of the same objects. The articulation method is held back by its input mesh.

<div class="l-page fig-narrow" style="--fig-max: 760px">
  <div class="only-light">
  {% include figure.liquid path="assets/img/2027-04-30-interactive-scenes/ip-mesh-gap.svg" class="img-fluid" alt="Instruct-Particulate parts on generated meshes and on clean reference meshes of the same objects, with mean scores over all objects." caption="Instruct-Particulate articulates clean reference meshes much better than SAM 3D meshes." %}
  </div>
  <div class="only-dark">
  {% include figure.liquid path="assets/img/2027-04-30-interactive-scenes/ip-mesh-gap-dark.svg" class="img-fluid" alt="Instruct-Particulate parts on generated meshes and on clean reference meshes of the same objects, with mean scores over all objects." caption="Instruct-Particulate articulates clean reference meshes much better than SAM 3D meshes." %}
  </div>
</div>

#### Assemble from parts

**Methods that generate parts and then assemble them are limited by their training data.** The methods of this kind in Table 2 are trained on PartNet-Mobility or its subset PhysX-Mobility, some with other data added, so they share one narrow view of what articulated objects look like.

PartNet-Mobility covers a limited set of categories, most of them variations of storage furniture, and mostly revolute and prismatic joints. Newer datasets such as Artiverse <d-cite key="iliash2026artiverse"></d-cite> add textures, functional part segmentations, inferred physical properties and more complex motion types. Combining datasets is not simple, though, because they differ in asset quality and modeling conventions: surfaces with no thickness, missing interiors, or inconsistent part boundaries (is a keyhole a separate part?).

The risk is that a trained model learns category templates instead of reading parts and affordances from the image, which would generalize poorly to rare or new classes. Rice cookers are a good test: they are common in real kitchens but are not a category in our retrieval library of PartNet-Mobility and Artiverse assets. On the rice cookers from our kitchens, PAct gives the rice cookers a front door on a vertical hinge, as on an oven. Claude Opus 5.5 and Articraft (GPT-6 Astra), which are not trained on these datasets, hinge the Panasonic and Tiger lids at the back where the real hinges are. Retrieval, with no rice cooker to copy, returns toasters and a kitchen pot.

<div class="l-page fig-narrow" style="--fig-max: 760px">
  <div class="only-light">
  {% include figure.liquid path="assets/img/2027-04-30-interactive-scenes/rice-cookers.svg" class="img-fluid" alt="Three rice cookers, each shown as a photo and as the opened assets of five methods." caption="PAct gives the rice cookers a front door instead of a lid." %}
  </div>
  <div class="only-dark">
  {% include figure.liquid path="assets/img/2027-04-30-interactive-scenes/rice-cookers-dark.svg" class="img-fluid" alt="Three rice cookers, each shown as a photo and as the opened assets of five methods." caption="PAct gives the rice cookers a front door instead of a lid." %}
  </div>
</div>

#### Generate code

**Generating code gives the cleanest moving parts, but costs more per object and can only approximate shapes that its modeling library cannot express.** Articulated assets can also be generated directly as code, since simulation formats such as MJCF and USD describe joints, and often the geometry, as text. Since LLMs and AI agents have proven to be strong at generating code, several recent methods have focused on this direction. Real2Code <d-cite key="mandi2025real2code"></d-cite> fine-tunes an LLM to write only the joints as MJCF, over part geometry that is reconstructed and completed separately. Articraft <d-cite key="zhou2026articraft"></d-cite> and USDCraft <d-cite key="usdcraft2026"></d-cite> write the geometry itself as a program alongside the joints, with USDCraft grounding the program on measurements from the scan mesh.

The trade-off is cost. Articraft (GPT-6 Astra) cost much more per object than mesh segmentation by Claude Opus 5.5, so we ran it on a manually chosen subset of objects. On those it has the cleanest moving geometry and the best part overlap, but fewer correct joints.

The two ways of building geometry also fail in opposite directions. Code builds shapes from what its modeling library can express, such as primitives and CAD operations, so it keeps parts separate but might model irregular shapes poorly. Image-to-3D models such as SAM 3D <d-cite key="chen2025sam3d"></d-cite> and TRELLIS.2 <d-cite key="trellis2"></d-cite> can capture the overall shape but sometimes drops small parts that matter for interaction (if the parts are too small relative to the object). On a front-loading washer, the SAM 3D mesh keeps the dial but not the buttons, and PAct turns the dial into overlapping blobs, or, given the true part masks, into a sliding blob. On a top-loading washer, SAM 3D drops some of the knobs that TRELLIS.2 keeps, so an articulation method run on the SAM 3D mesh cannot make them all turn. The choice of generator decides which parts can move before articulation runs. Combining the two, e.g. via agentic refinement <d-cite key="gator2026"></d-cite> or training-free mesh editing with retrieved parts, is one way around this.

<div class="l-page fig-narrow" style="--fig-max: 760px">
  <div class="only-light">
  {% include figure.liquid path="assets/img/2027-04-30-interactive-scenes/small-parts.svg" class="img-fluid" alt="Control panel of a washing machine in a photo and in three generated assets." caption="The buttons on the panel of the washing machine were not generated." %}
  </div>
  <div class="only-dark">
  {% include figure.liquid path="assets/img/2027-04-30-interactive-scenes/small-parts-dark.svg" class="img-fluid" alt="Control panel of a washing machine in a photo and in three generated assets." caption="The buttons on the panel of the washing machine were not generated." %}
  </div>
</div>

<div class="l-page fig-narrow" style="--fig-max: 760px">
  <div class="only-light">
  {% include figure.liquid path="assets/img/2027-04-30-interactive-scenes/washer-knobs.svg" class="img-fluid" alt="Five knobs on a washer control panel in the photo, in SAM 3D and TRELLIS.2 meshes, and in the parts each method makes." caption="A comparison of how faithfully the selected methods from each articulated object generation approach can replicate the observation." %}
  </div>
  <div class="only-dark">
  {% include figure.liquid path="assets/img/2027-04-30-interactive-scenes/washer-knobs-dark.svg" class="img-fluid" alt="Five knobs on a washer control panel in the photo, in SAM 3D and TRELLIS.2 meshes, and in the parts each method makes." caption="A comparison of how faithfully the selected methods from each articulated object generation approach can replicate the observation." %}
  </div>
</div>

### Scene arrangement

**Objects that are articulated correctly on their own can still fail once they are placed in the room.** They end up in poses that are not supported, intersect their neighbors, or open into them. This happens because each asset is built from one view of one object, without the scene around it. We check this in the stitched replicas, and in the scans with objects placed from MultiScan's annotations (the annotated layout), which separates errors in the assets from errors in placement.

Fitting a generated mesh to the scan can distort its pose and scale. Generated meshes show only the visible front, so fitting them to the box measured from the scan stretches them in depth. Many articulated objects in our replicas are stretched this way, and their doors open as solid blocks. This also happens to static objects. The frame used to generate a countertop in the MultiScan kitchen shows only part of it, and the mesh is stretched far along its length to fit its box. A mesh can also sit a quarter turn off inside a correctly facing box, and a check on the box alone will not catch it.

<div class="l-page fig-narrow" style="--fig-max: 760px">
  <div class="only-light">
  {% include figure.liquid path="assets/img/2027-04-30-interactive-scenes/failure-fitting.svg" class="img-fluid" alt="Two fitting failures in a kitchen replica: a wall cabinet stretched in depth and a dishwasher a quarter turn off." caption="Single-view meshes fail once placed: a stretched wall cabinet opens as a solid block and a mis-rotated dishwasher door folds into its neighbor." %}
  </div>
  <div class="only-dark">
  {% include figure.liquid path="assets/img/2027-04-30-interactive-scenes/failure-fitting-dark.svg" class="img-fluid" alt="Two fitting failures in a kitchen replica: a wall cabinet stretched in depth and a dishwasher a quarter turn off." caption="Single-view meshes fail once placed: a stretched wall cabinet opens as a solid block and a mis-rotated dishwasher door folds into its neighbor." %}
  </div>
</div>

Objects that are correct on their own can also intersect their neighbors once placed. Each object is fit to a 3D bounding box from the scan, and scans are incomplete and boxes are inexact, so neighboring objects end up overlapping or floating apart. Depth can help pull each object against the surfaces it actually touches, but some captures do not have it. A collision check also cannot tell a placement error from expected contact reliably, since built-in cabinets and appliances are meant to touch their neighbors and collision meshes are coarse. Even our reference assets in the annotated layout touch a neighbor at rest for more than half of the objects, so contact at rest alone cannot be used to detect placement errors, and evaluation should consider adjacency and support surfaces.

<div class="l-body">
  <div class="only-light">
  <figure>
    <video src="{{ 'assets/img/2027-04-30-interactive-scenes/joint-sweep' | relative_url }}.mp4" poster="{{ 'assets/img/2027-04-30-interactive-scenes/joint-sweep' | relative_url }}.png" class="img-fluid" autoplay loop muted playsinline aria-label="Each articulated object in a kitchen replica opens in turn in MuJoCo, with colliding parts highlighted."></video>
    <figcaption class="caption">Opening the joints in MuJoCo shows which parts collide with their surroundings.</figcaption>
  </figure>
  </div>
  <div class="only-dark">
  <figure>
    <video src="{{ 'assets/img/2027-04-30-interactive-scenes/joint-sweep-dark' | relative_url }}.mp4" poster="{{ 'assets/img/2027-04-30-interactive-scenes/joint-sweep-dark' | relative_url }}.png" class="img-fluid" autoplay loop muted playsinline aria-label="Each articulated object in a kitchen replica opens in turn in MuJoCo, with colliding parts highlighted."></video>
    <figcaption class="caption">Opening the joints in MuJoCo shows which parts collide with their surroundings.</figcaption>
  </figure>
  </div>
</div>

Because density, friction and damping are constants in our pipeline, these checks test whether parts can move, but not the forces needed to move them.

## Future directions

In the systems we surveyed and in our own pipeline, each stage runs once on the output of the previous one, so errors from each stage compound. The directions below address where these errors start. In our runs, two problems stood out, perception and the limited diversity of the asset datasets that generation methods are trained on.

**Perception challenges are difficult.** It would be interesting future work if articulation structure could be learned from affordance design instead of recognition of object types.

**Large fixtures with repeated parts could be represented at the part level in the scene.** A row of wall cabinets is often not seen whole in one frame, and where one cabinet ends is ambiguous. MultiScan labels a run of wall cabinets as one object, while our pipeline cuts it into several. In our replicas, most real wall-cabinet doors fall inside some generated object, but few match a generated door. The doors themselves are unambiguous, and once a part is found its predicted joint is usually close to the real one. For such fixtures, articulation could be predicted at the part level, without first segmenting the object. Detecting doors and drawers directly, fusing them across frames and attaching them to the wall would avoid the step where these cabinets are lost. URDFormer <d-cite key="chen2024urdformer"></d-cite> already roots its scene tree at the walls, and DRAWER <d-cite key="xia2025drawer"></d-cite> fits part templates in place on the scan.

The doors in one run also often repeat, with the same size, handle and hinge. The common approach is to build each object from its own view, which means that an occluded door is not associated from an identical door that is fully visible next to it when it could borrow from those observations. In other words, recognizing repeated parts could combine evidence across them. Sharing predicted parts and structures across repeated instances would also reduce cost and keep the style consistent across the scene.

**For interaction structure, training data needs to cover long-tailed classes.** Real homes contain many objects, such as rice cookers, that are missing from PartNet-Mobility and other newer articulated object datasets. Collecting articulated assets for these classes, or converting existing datasets to shared modeling conventions so that they can be combined, would help trained methods generalize.

**Feedback between stages could help resolve the errors that are difficult to identify locally.** For example, cabinet doors that cause collisions in simulation can be due to an overly wide or long door part, a poorly predicted hinge, or incorrect orientation of the entire cabinet. A useful verification loop would use the visual input and simulation together to identify whether the problem is in geometry, articulation, or object placement and jointly refine the representation to ensure correct physics and faithful reconstruction. Some systems already check their perception output, and our pipeline reports penetration and stability in simulation without feeding them back. These checks could also be extended to articulation and scene arrangement.

**Physical parameters can already be predicted or measured, but how do we validate them at scale?** Some methods attempt to estimate or measure physical parameters based on observed instances. While we don't focus on this particular aspect of interaction in this post, it is worth noting that most scene systems we surveyed guess these values with a VLM or LLM or use asset defaults depending on object category. Measuring object instances through interaction does not scale, so we will need ways to check predicted values against real objects and to test how much errors in them change what a robot learns in the scene. 

**On the evaluation side, we also need a dataset for real scenes with 3D geometry and articulated objects to serve as a benchmark for methods aimed at building digital twins.** Without such a dataset, systems score only parts of the pipeline, and many object-level methods use a synthetic rendering as a proxy for a real capture. Some demonstrate robot tasks in simulation, which is a helpful check for simulation readiness and for whether an object can be interacted with, but room-scale mobile manipulation tasks have not yet been demonstrated in the generated scenes. Scene-level physical plausibility also affects navigation and should be evaluated. SceneEval <d-cite key="tam2025sceneeval"></d-cite> metrics are reported for text-to-scene generation and could be adapted to real-to-sim work.