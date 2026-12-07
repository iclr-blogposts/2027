---
layout: distill
title: "Video Models as Generative Renderers: From Inventing Scenes to Following Specifications"
description: Early text-to-video models had to invent a whole scene and render it in one pass. Recent systems increasingly decide what a video contains outside the model, with prompts, reference assets, programs, game engines, and simulators, and ask the video model only to render that specification faithfully. This post organizes these inputs along a specification ladder, explains why the shift is happening now, reviews the technical problems it creates, and states the conditions under which it would reverse.
date: 2027-04-30
future: true
htmlwidgets: true
hidden: true

# Anonymize when submitting
authors:
  - name: Anonymous

# must be the exact same name as your blogpost
bibliography: 2027-04-30-video-models-as-renderers.bib

# Add a table of contents to your post.
#   - make sure that TOC names match the actual section names
#     for hyperlinks within the post to work correctly.
#   - please use this format rather than manually creating a markdown table of contents.
toc:
  - name: Introduction
  - name: Rendering, factor by factor
  - name: The specification ladder
    subsections:
      - name: Four lineages meet at tier 3
      - name: A running example
  - name: Why now, and why it may last
  - name: When conditions overreach
  - name: World state versus visual memory
  - name: Inside the renderer
    subsections:
      - name: Interfaces
      - name: Reading a proxy
      - name: Training
      - name: Streaming
      - name: Evaluation
  - name: The other path
  - name: Open problems
  - name: Conclusion

_styles: >
  .post-table table {
    font-size: 0.85em;
    width: 100%;
  }
  .post-table th, .post-table td {
    padding: 4px 8px;
    vertical-align: top;
  }
  .takeaway {
    border-left: 4px solid #6b4c8a;
    background: rgba(107, 76, 138, 0.06);
    padding: 10px 16px;
    margin: 16px 0;
  }
---

{% include figure.liquid path="assets/img/2027-04-30-video-models-as-renderers/teaser.jpg" class="img-fluid" %}
<div class="caption">
    One duel, four kinds of input. From left to right, more of the scene is decided outside the video model: a text prompt (tier 0), reference images of the two fighters (tier 1), a composed bundle of references, clips, audio, and timed text (tier 2), and frame-aligned structure built by an engine or program (tier 3, either fixed before generation or streamed while it runs). Adapted from <d-cite key="li2026genrender"></d-cite>.
</div>

## Introduction

Computer graphics separates building a scene from rendering it. An artist, a simulator, or a game engine decides geometry, motion, and camera framing, and a renderer turns that scene into pixels. Early text-to-video models collapsed both jobs into one network, which had to invent the cast, the layout, the choreography, and the timing while also synthesizing frames.

Recent video systems are pulling the two jobs apart again. Decisions about what appears on screen and how it behaves are moving upstream: first into detailed prompts, then into reference images and clips, and now into explicit spatial proxies produced by artists, programs, game engines, and simulators. The video model is left to preserve what the specification fixes and to synthesize the visual detail it leaves open. We refer to video models used in this role as **generative renderers**, and we argue that frontier video generation is shifting from open-ended content invention toward faithful conditional rendering.

The shift is visible in products, in research, and in benchmarks at the same time. Seedance 2.5 accepts untextured clay renders as references that lock in layout, character poses, motion paths, and camera angles, and infers realistic lighting from the scene geometry <d-cite key="bytedance2026seedance25"></d-cite>. DAR frames 4D synthesis as rendering a pretrained video prior from an animated mesh, a camera path, and an appearance reference <d-cite key="chen2026dar"></d-cite>, continuing an idea that Generative Rendering introduced for animated low-fidelity assets <d-cite key="cai2024generativerendering"></d-cite>. Of the 54 structure-conditioned renderers we catalogued, 36 appeared between mid-August and late November 2026, 18 of them in October alone, and they include coding-agent world renderers <d-cite key="chen2026cwm,huang2026pwm,wang2026cwm2"></d-cite>, real-time game renderers <d-cite key="zhang2026matrixgame4,wu2026boxworld,he2026gamewm"></d-cite>, renderers with geometry-aligned appearance memory <d-cite key="lin2026memorenderer,shin2026m2r"></d-cite>, and representation-general renderers <d-cite key="fang2026solarrenderer"></d-cite>. Benchmarks follow: PROWBench, WorldDraft, WMEval, and StreamEval test whether a video generator executes the entities, physical outcomes, target appearances, and multi-turn changes prescribed by an external program or simulator <d-cite key="huang2026prowbench,hou2026worlddraft,hu2026wmeval,streamevalteam2026streameval"></d-cite>.

Surveys of world models usually ask how a video model can simulate a world on its own, and companion surveys examine how upstream agents plan and orchestrate tools <d-cite key="fan2026harness,huang2026agenticvisual"></d-cite>. This post condenses a longer survey of generative renderers <d-cite key="li2026genrender"></d-cite>, keeps its framework, and adds interactive figures. It asks the complementary question from the receiving end of that interface: how does a video model faithfully, consistently, and interactively render a scene whose state is decided somewhere else? We first define the role factor by factor and organize external inputs along a *specification ladder*. We then explain why the shift is happening now and why it may outlast stronger models, walk through the technical problems it creates (conditions that overreach, visual memory that contradicts the world state, interfaces, training, streaming, and evaluation), and close with the strongest case for the opposite route and the observations that would decide against our view. Every number we quote is as reported in the cited work; none was re-measured, so numbers from different hardware, data, or benchmarks are not directly comparable.

## Rendering, factor by factor

Generating a video involves decisions about several distinct content factors. To avoid an all-or-nothing label, we define the role per factor: a video model acts as a *renderer for a given factor* whenever that factor is specified explicitly outside the generator before sampling. A character portrait fixes identity and wardrobe, a voice sample fixes timbre, a physics rollout fixes object trajectories, a timestamped caption fixes event timing, and an untextured white-box pass fixes layout, coarse geometry, and camera framing.

<div class="post-table" markdown="1">

| Group | Factor | What it specifies | Typical upstream input |
|---|---|---|---|
| Appearance (A) | Identity | Which characters or objects appear | Subject reference portrait |
| | Look | Wardrobe, materials, scene look | Reference images; G-buffer albedo |
| | Speech and sound | Dialogue, timbre, sound effects | Voice sample; synchronized audio |
| | Style and lighting | Illumination, grade, visual style | Style frame; environment map |
| Structure (S) | Layout and geometry | 3D placement, shape, occlusion | White-box render; 3D boxes; depth |
| | Motion | Articulated pose, object trajectories | Skeleton sequence; physics rollout |
| | Camera | Viewpoint trajectory and framing | Camera parameters; clay render |
| | Events and timing | State transitions, shot timing | Timestamped script or state update |

</div>

A subject-driven generator conditioned on a single portrait still invents motion, camera work, and background. Calling the whole model a renderer would stretch the term; at the factor level, it renders identity and generates the dynamics.

The definition also needs a boundary. Products increasingly ship planning and synthesis together: OmniHuman-1.5 uses a multimodal language model to plan gestures before synthesis <d-cite key="jiang2025omnihuman15"></d-cite>, and Kling-Avatar first produces an intermediate multimodal blueprint <d-cite key="ding2025klingavatar"></d-cite>. We draw the line at **inspectability before sampling**. A component counts as external specification if it settles a factor in an explicit, inspectable representation (rewritten text, reference assets, layouts, trajectories, or program state) before the generator samples frames. Packaging and training do not move this line: a planner is upstream even if it is trained jointly with the denoiser, whereas latent planning tokens that never leave the diffusion transformer are internal <d-cite key="wang2026mechanistic"></d-cite>.

## The specification ladder

External specifications differ along three dimensions. **Coverage** asks which of the eight factors an input addresses. **Precision** asks how tightly each factor is constrained: left *open*, *described* in words, *exemplified* by a reference that the output should resemble, or *aligned* frame by frame with the output, as a clay render or a skeleton sequence is. **Authority** asks which component is the source of truth over time. Prompts and reference bundles are soft guidance that the generator interprets and may override. At the top of the ladder, an external engine, program, or simulator holds the authoritative state of what exists and what happens.

<div class="l-page">
  {% include figure.liquid path="assets/img/2027-04-30-video-models-as-renderers/ladder.jpg" class="img-fluid" %}
</div>
<div class="caption">
    The specification ladder. Each tier fixes more appearance (A) and structure (S) factors, and fixes them more precisely. The appearance lineage climbs through tiers 0 to 2 into the appearance slot of tier 3, whereas the geometry lineage enters tier 3 directly from computer graphics. Adapted from <d-cite key="li2026genrender"></d-cite>.
</div>

- **Tier 0, text.** Words loosely describe appearance and dynamics, and the generator decides how to execute them.
- **Tier 1, appearance anchoring.** A few subject images exemplify identity and look; layout and dynamics stay open or are described in text.
- **Tier 2, compositional specification.** Bundles of images, clips, audio, and timed text exemplify appearance and guide motion, camera, or timing. The model has to read, disentangle, and route each condition.
- **Tier 3, external structure.** Frame-aligned structure constructed outside the model fixes all four structural factors, while references supply the look.

<div class="post-table" markdown="1">

| Tier | Condition | Precision | Timing | Authority |
|---|---|---|---|---|
| T0 | Text prompt | Described | Input-dependent | Generator interprets |
| T1 | Subject images and text | Exemplified | Input-dependent | Generator interprets |
| T2 | Composed references; recorded controls | Exemplified or aligned | Input-dependent | Generator interprets the references |
| T3a | Constructed structure | Aligned | Fixed before sampling | External clip specification |
| T3b | Constructed structure | Aligned | Streamed during generation | External evolving state |

</div>

Entry into tier 3 is decided by **provenance**: the frame-aligned structure must be built upstream, by an artist, a program, an engine, or a simulator, so that the underlying scene can be edited and rendered again. A depth map or pose sequence extracted from existing footage can be frame-aligned and look identical as a tensor, yet it replays a fixed recording with no editable world behind it, so it stays at tier 2.

Within tier 3, **timing and causality** separate two regimes. At tier 3a, the structure for the whole clip is fixed before sampling, as in clay previsualization, commercial clay-reference modes, and programmatic clips such as VideoCoCo and Code World Model <d-cite key="li2026videococo,chen2026cwm"></d-cite>. At tier 3b, structure arrives online from a persistent state that user or agent actions can change during generation, as in Matrix-Game 4.0 and Wizard <d-cite key="zhang2026matrixgame4,wu2026wizard"></d-cite>. The renderer then cannot see future structure and faces strict memory, intervention, and latency constraints. This split is orthogonal to frame rate: a clip renderer distilled to run faster than real time is still tier 3a, and a causal renderer that runs well below real time is still tier 3b.

Four clarifications prevent common misreadings:

1. **Coverage or alignment alone does not make tier 3.** A multimodal bundle can touch every factor, and depth estimated from real video is frame-aligned. Tier 3 also requires editable structure constructed upstream.
2. **Tiers classify specifications, not historical stages** (see the next subsection).
3. **Systems are placed by what they receive, not by domain.** An avatar driven by a portrait and speech is tier 2; one driven by explicit 3D facial or body parameters from an engine is tier 3. Cosmos-Transfer is tier 3a with simulator depth and tier 2 with depth estimated from captured video <d-cite key="nvidia2025cosmostransfer1"></d-cite>.
4. **Higher tiers are not better.** Climbing the ladder trades easy prompting for explicit scene authoring. Projects that need consistent characters but no persistent 3D state are often best served at tiers 1 and 2. Tier 3 pays off when spatial relations, physical outcomes, or interactive state must persist, be edited, or be checked.

### Four lineages meet at tier 3

<div class="l-page">
  <iframe src="{{ 'assets/html/2027-04-30-video-models-as-renderers/roadmap-explorer.html' | relative_url }}" style="width: 100%; border: none;" height="1000" loading="lazy" title="Interactive evolution roadmap of generative renderers"></iframe>
</div>
<div class="caption">
    Interactive: four lineages converge on tier-3 generative renderers. Panel a places representative systems from 2016 to November 2026 on four lines; the terminal on the right groups late-2026 tier-3 systems into fixed-clip (3a) and streamed or stateful (3b) renderers, next to implicit end-to-end world models as the contrasting route. Panel b counts all 54 tier-3 systems we catalogued by release month and injection pathway. Adapted from <d-cite key="li2026genrender"></d-cite>.
</div>

Structure-conditioned rendering does not descend from subject customization. It comes from graphics and video translation: paired image and video translation <d-cite key="isola2017pix2pix,wang2018pix2pixhd,park2019spade,wang2018vid2vid,chan2019everybody"></d-cite>, world-consistent video synthesis <d-cite key="mallya2020wcvid2vid"></d-cite>, and neural shading over G-buffers <d-cite key="nalbach2017deepshading,thies2019deferred,richter2021epe"></d-cite> all learned to turn structured intermediate passes into RGB frames. Generative Rendering brought the idea to pretrained diffusion priors <d-cite key="cai2024generativerendering"></d-cite>, and adapters generalized spatial, 3D-tracking, and intrinsic conditioning across video backbones <d-cite key="zhang2023controlnet,esser2023gen1,wang2023videocomposer,gu2025das,liang2025diffusionrenderer,jiang2025vace,nvidia2025cosmostransfer1"></d-cite>. Renderers trained on game buffers followed, and DLSS 5 brought a real-time neural rendering model to commercial games <d-cite key="huang2026gwr,nvidia2026dlss5"></d-cite>. Late in 2025 the lineage forked toward streaming: FrameDiffuser conditions each new frame on engine G-buffers and the previous output <d-cite key="beisswenger2025framediffuser"></d-cite>.

The appearance lineage grew separately around subject customization, from image personalization and image-prompt adapters <d-cite key="ruiz2023dreambooth,ye2023ipadapter"></d-cite> to reference-conditioned video models <d-cite key="jiang2024videobooth,wu2025customcrafter,yuan2024consisid"></d-cite> and multi-reference frameworks <d-cite key="liu2025phantom,fei2025skyreelsa2,hu2025hunyuancustom,jiang2025vace"></d-cite>. From late 2025, these abilities became native to foundation models: Veo 3.1 accepted reference images, Kling 3.0 Omni and Seedance 2.0 extended references to video clips, and by mid-2026 MiniMax-H3 placed text, reference videos, and audio in one attention sequence while Seedance 2.5 accepted clay renders among its references <d-cite key="google2026veoreference,kling2026omni,byteplus2026seedance20,minimax2026h3,bytedance2026seedance25"></d-cite>.

Two more threads feed the picture. Language models moved early from writing prompts to writing layouts and scene scripts: LLM-grounded Video Diffusion and VideoDirectorGPT produced box trajectories, and GPT4Motion had GPT-4 write Blender physics scripts <d-cite key="lian2023lvd,lin2023videodirectorgpt,lv2023gpt4motion"></d-cite>. Action-conditioned world models <d-cite key="bruce2024genie,valevski2025gamengen,decart2024oasis,deepmind2025genie3"></d-cite> developed the causal training and few-step distillation recipes <d-cite key="yin2025causvid,huang2025selfforcing,gu2026anyflow,zhao2026maskforcing"></d-cite> that now power tier-3b renderers, even though their premise, keeping world state inside the generator, is the competing route discussed at the end of this post.

The threads meet at tier 3 when structural renderers reuse reference pathways for appearance, and sometimes for structure itself. In our collection, 14 of the 54 tier-3 systems route structure through MiniMax-H3's native reference sequence, all released from late August 2026 onward; the other 40 use input or feature fusion (18), parallel control branches or adapters (13), other in-context layouts (4), cross-attention (3), latent inversion (1), or an undisclosed pathway (1). The recent cluster reflects both genuine interface unification and the practical appeal of one strong open backbone.

### A running example

Two fighters, one in red and one in blue, duel in a courtyard. At 0:04 the red fighter is knocked down and must stay down while the camera circles them. Climbing the ladder moves more of this scene upstream, and each step trades one failure for another.

<div class="l-page">
  <iframe src="{{ 'assets/html/2027-04-30-video-models-as-renderers/ladder-explorer.html' | relative_url }}" style="width: 100%; border: none;" height="640" loading="lazy" title="Interactive specification ladder"></iframe>
</div>
<div class="caption">
    Interactive: the specification ladder applied to the courtyard duel. Select a tier to see which factors are fixed and how precisely, what the renderer still synthesizes, and the failure each step trades into. For tier 3, the strip shows which structure the renderer can see: the whole clip at 3a, only the current chunk at 3b.
</div>

Fight World Model instantiates this loop for a fighting game: an executable engine resolves hits and health, and a video model renders motion detail, textures, and effects <d-cite key="li2026fightwm"></d-cite>. The rest of the post follows the knockdown through interfaces, training, streaming, and evaluation.

## Why now, and why it may last

Three limitations of standalone video generators drive the push toward external specifications. **Physical interactions are brittle**: on FlipTest, where a millimeter-scale boundary shift flips the physical outcome, standalone models miss the boundary <d-cite key="luo2026fliptest"></d-cite>, and 14 of 15 open interactive world models deform static scenes during camera motion <d-cite key="wang2026strideworld"></d-cite>. **Objects do not persist over long horizons**: on PROWBench, proxy-conditioned models place entities better than camera-conditioned world models in 38 of 40 scenes <d-cite key="huang2026prowbench"></d-cite>, and on a combat-state benchmark a renderer that follows engine-held state reaches 98% state accuracy against 8% for a world model that receives state changes only through prompts <d-cite key="huang2026pwm"></d-cite>. **Iteration is expensive**: a director who wants to move one ball slightly so that an impact comes half a second later needs the ramp, the release point, and the camera to stay fixed, and random resampling cannot guarantee that. VideoCoCo has a coding agent write a Blender program whose clay draft a video model then refines, raising the PhyGenBench score from 0.475 for its baseline to 0.558 <d-cite key="li2026videococo"></d-cite>. Offloading scene logic addresses all three: simulators and programs enforce consistent mechanics, explicit state keeps off-screen entities alive, and re-rendering a revised specification replaces trial and error over seeds.

The ramp shot shows the three pressures side by side. A red ball rolls down a ramp and knocks aside a blue ball that blocks the exit. A director wants the impact later, a player removes the blue ball, and a robot picks it up. Each change is made in the proxy, by a different party, and the renderer only has to follow it.

<div class="l-page">
  <iframe src="{{ 'assets/html/2027-04-30-video-models-as-renderers/ramp-explorer.html' | relative_url }}" style="width: 100%; border: none;" height="615" loading="lazy" title="Interactive ramp shot with three decision-makers"></iframe>
</div>
<div class="caption">
    Interactive: one ramp shot, three changes. Each render was generated by MiniMax-H3 <d-cite key="minimax2026h3"></d-cite> from the untextured 3D proxy beside it; the example follows <d-cite key="li2026genrender"></d-cite>. Use Wipe to compare input and output, and Render vs. baseline to check an edit: in the director's revision the render follows the later impact but leaves the blue ball at its baseline position.
</div>

Base models will keep improving on physics and memory, so these bottlenecks explain why external specifications spread *now* better than why they should *last*. A graphics researcher would ask: if the scene is explicit anyway, why not rasterize or path-trace it? The answer is that a generative renderer works from **coarse, cheap proxies**, whereas rasterization needs finished assets. Forcing coding agents to author detailed meshes instead of primitive proxies degrades camera and dynamic accuracy in agentic reconstruction and previsualization <d-cite key="wang2026cinerecon,chen2026vibeprevis"></d-cite>. With a generative renderer downstream, an untextured block-out or a capsule can stand in for a character, skipping sculpting, UV texturing, rigging, cloth and hair setup, and manual lighting, while the video prior synthesizes surfaces, secondary motion, and illumination. ControlHair combines simulated hair motion with diffused strand appearance <d-cite key="lin2025controlhair"></d-cite>. GameWM keeps rules, hit timing, and capsule kinematics in the engine and lets the video model turn one shared game mechanic into many character-specific interactions from a 2D character sheet, so no character needs rigging or hand animation <d-cite key="he2026gamewm"></d-cite>.

Proxy-to-video pipelines are not new. By 2023, community workflows drove AnimateDiff with per-frame ControlNet depth maps exported from 3D scenes <d-cite key="guo2023animatediff,zhang2023controlnet"></d-cite>, and VACE later unified control videos and reference images in one model <d-cite key="jiang2025vace"></d-cite>. What is new in 2026 is the move from one-off static control passes to **stateful, native, and interactive** rendering: programs and engines keep and update scene state across renderer calls, frontier commercial models accept clay renders natively, and distilled causal renderers stream frames in real time.

## When conditions overreach

At every tier, good conditioning is selective. A portrait should fix the face and the clothes but leave the photo's pose, studio lighting, and background open. A motion clip should convey choreography without bringing its actors along. A white-box pass should fix layout, occlusion, and camera motion, but not flat gray shading or placeholder keyframing.

<div class="post-table" markdown="1">

| Condition | ID | Look | Audio | Style | Geometry | Motion | Camera | Events |
|---|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|
| Identity image | ● | ● | · | · | · | · | · | · |
| Reference video | · | · | · | ◐ | · | ◐ | ◐ | · |
| Audio | · | · | ● | · | · | · | · | · |
| White-box render | · | · | · | · | ● | ●<sup>a</sup> | ● | · |
| G-buffers | · | ●<sup>b</sup> | · | · | ● | · | · | · |
| Semantic map or boxes | · | · | · | · | ● | · | · | · |
| Skeleton or body mesh | · | · | · | · | · | ● | · | · |
| Simulated trajectory | · | · | · | · | · | ● | · | · |
| Timed event text | · | · | · | · | · | · | · | ● |

</div>
<div class="caption">
    The intended conditioning contract. ● primary factor, ◐ task-dependent, · outside the intended transfer. (a) Intended trajectory and timing, not stiff placeholder keyframes. (b) Surface attributes supplied in the buffers.
</div>

Many artifacts that look unrelated share one cause: a condition spills into factors it was never meant to control. At tier 1, over-conditioning on a reference photo produces copy-paste outputs. At tier 2, attributes leak between entities and swap garments or faces. At tier 3, a proxy can leak its incidental surface appearance or its unnatural placeholder motion. Early structure-conditioned models and zero-shot foundation backbones often copy the flat shading or conflicting colors of a draft; on WorldDraft, conflicting draft colors still persist in 27–64% of source-color probes across its 12 models <d-cite key="hou2026worlddraft"></d-cite>. Paired fine-tuning largely stops gray-surface leakage on neutral proxies, and the dominant failure then shifts to verbatim copies of stiff keyframing or faceted low-poly silhouettes <d-cite key="huang2026prowbench,li2026cocodeworld"></d-cite>. Techniques that limit overreach include restricting structural guidance to early denoising steps, injecting localized first-frame visual cues <d-cite key="hou2026worlddraft"></d-cite>, and spatially masking attention.

<div class="l-page">
  {% include figure.liquid path="assets/img/2027-04-30-video-models-as-renderers/overreach.jpg" class="img-fluid" %}
</div>
<div class="caption">
    Two examples of condition overreach. Top (tier 1): the shirt reference should specify its design, but without mask augmentation Saber also copies its upright presentation <d-cite key="zhou2025zeroshotr2v"></d-cite>. Bottom (tier 3a): the forklift proxy should specify geometry and motion while the prompt asks for a yellow body with a navy band; with conflicting proxy colors, the coarser simulation proxy yields a yellow body, whereas the denser previsualization proxy leaves red on the lower body (MiniMax-H3, WorldDraft case C05) <d-cite key="hou2026worlddraft"></d-cite>. Adapted from <d-cite key="li2026genrender"></d-cite>.
</div>

This leads to what we call the **precision–completion trade-off**: a finer proxy fixes structure more precisely, but leaves less for the renderer to complete and carries more of its own appearance into the output. Three regimes of proxy granularity appear in recent systems.

- **Dense engine buffers** (G-buffers, intrinsic channels, full meshes) pin geometry and motion closely, but move full asset and animation authoring back upstream <d-cite key="liang2025diffusionrenderer,lin2026alayaflash,nvidia2026dlss5"></d-cite>.
- **Mid-fidelity previsualizations and explicit skeletons** sit in an error-prone middle. On ProxyGenBench, five frontier multi-reference generators gain on preservation but lose on completion as proxy detail rises from block-outs to detailed meshes (+1.1 to +6.7 on Preserve against −4.8 to −7.9 on Complete) <d-cite key="tang2026proxygenbench"></d-cite>. In zero-shot or prompt-conflicting settings, dense synthetic shading also degrades text-specified appearance binding, in all 10 open-weight models and 11 of the 12 models evaluated on WorldDraft <d-cite key="hou2026worlddraft"></d-cite>. In fine-tuned renderers, rigid placeholder limbs and low-poly meshes overconstrain the prior into stiff articulation and blocky silhouettes <d-cite key="huang2026prowbench,li2026cocodeworld"></d-cite>.
- **Coarse semantic and mechanic proxies**, such as oriented boxes, root-driven mannequins, or capsule hit schedules paired with character sheets, fix trajectories, contact timing, and causal outcomes, and leave limb motion and secondary dynamics to the prior <d-cite key="wu2026boxworld,wang2026cwm2,he2026gamewm"></d-cite>. Training on paired coarse and fine proxies of the same event lets an application choose structural detail per interaction <d-cite key="wang2026cwm2"></d-cite>.

<div class="takeaway" markdown="1">
**Takeaway.** Finer proxies are not monotonically better. The useful proxy is the cheapest one that expresses the distinctions the task will test, and the renderer must follow its trajectories without copying its placeholders.
</div>

## World state versus visual memory

Overreach is an external condition spilling into details it should leave open. Streaming adds the converse risk from inside the generator: cached visual history overriding an updated external state. At tier 3, the ground truth about what exists and how it evolves lives upstream. The external system advances state with an explicit transition rule $$f$$ and compiles it into a visual proxy with a projection $$g$$:

$$
s_{t+1} = f(s_t, a_t), \qquad P_{t+1} = g(s_{t+1}, C_{t+1}),
$$

where $$s_t$$ stores entities, poses, persistent identities, rules, and hidden variables, $$a_t$$ is a user or agent action, and $$C_t$$ is the camera.

<div class="l-page">
  {% include figure.liquid path="assets/img/2027-04-30-video-models-as-renderers/state-vs-memory.jpg" class="img-fluid" %}
</div>
<div class="caption">
    The tier-3b loop. The world state lives outside the video model and is projected into a structural proxy. The renderer reads the proxy and the references, keeps a visual memory of surfaces, materials, and lighting, and outputs a chunk; a user or agent observes it and acts, which updates the state. Adapted from <d-cite key="li2026genrender"></d-cite>.
</div>

The video model does not own $$s_t$$, but it keeps a **visual memory** (reference tokens, attention sinks, rolling key-value caches, or retrieved frames) so that textures, faces, and lighting stay consistent. The two roles must stay separate. World state governs *existence and dynamics*; visual memory governs *surface appearance*. Cached frames must never revive an entity that the state has removed or pull the knocked-down fighter back to his feet, and the state should not have to specify every fabric fold.

Recent interactive renderers build this separation into their memories. Matrix-Game 4.0 recomputes history caches without the structural control signal, so cached tokens carry appearance but no outdated geometry <d-cite key="zhang2026matrixgame4"></d-cite>. Wizard masks cached tokens from a character's previous form after an agent triggers a transformation <d-cite key="wu2026wizard"></d-cite>, Programmable World Model ties each external object to a dedicated identity slot <d-cite key="huang2026pwm"></d-cite>, and Mallea keeps a texture memory indexed by the program's white-box entities and refreshes entries when materials change <d-cite key="liu2026mallea"></d-cite>.

Putting the pieces together, a generative renderer is a conditional generator over video chunks with a bounded memory update:

$$
Y^{(k)} \sim R_\theta\big(S^{(k)}, \mathcal{R}, c^{(k)}, m_k\big), \qquad m_{k+1} = \mathcal{M}\big(m_k, Y^{(k)}\big),
$$

where $$S^{(k)}$$ is the structural input for chunk $$k$$, $$\mathcal{R}$$ collects image, video, and audio references, $$c^{(k)}$$ is text or timed event descriptions, and $$m_k$$ is visual memory. A tier-3a clip is the special case of a single chunk with empty memory. Let $$D(\mathcal{C})$$ be the factors governed by the conditions $$\mathcal{C}$$, $$\phi_f$$ a measurement for factor $$f$$ (a face embedding for identity, a point tracker for geometry, a lip-sync scorer for speech), and $$\mathcal{A}_f(\mathcal{C})$$ the set of acceptable values, which lets a portrait fix identity without prescribing one pose. An ideal renderer satisfies

$$
d_f\big(\phi_f(Y), \mathcal{A}_f(\mathcal{C})\big) \le \epsilon_f \quad \forall f \in D(\mathcal{C}), \qquad Y\big|_{\bar{D}(\mathcal{C})} \sim p_{\mathrm{prior}}(\cdot \mid \mathcal{C}, m),
$$

so that every specified factor stays within tolerance and every unspecified factor is left to the prior, without leakage from properties of the conditions outside the intended transfer. This is not a training loss but an evaluation contract, the logic behind metrics such as proxy point-track error <d-cite key="fang2026solarrenderer"></d-cite> and factor-grounded checklists for reference-conditioned generation <d-cite key="li2026omnivbench"></d-cite>, and it yields three requirements used below: **condition fidelity** (respect every specified factor), **temporal fidelity** (keep unconstrained detail coherent across chunks without peeking ahead), and **interactive fidelity** (reflect state edits promptly and accurately).

## Inside the renderer

### Interfaces

At inference, a specification comes from an artist's animation, an agent-written program, an engine or simulator, or a recording processed by perception models. These sources differ in what can be edited: a program can revise a trajectory and regenerate its condition, whereas a depth estimator applied to a recording describes motion that has already happened. The inference source can also differ from the training source. Code World Model has an agent maintain executable state and compiles a lightweight proxy from it at inference, but builds aligned training conditions from recorded gameplay <d-cite key="chen2026cwm"></d-cite>.

<div class="l-page">
  {% include figure.liquid path="assets/img/2027-04-30-video-models-as-renderers/structural-interfaces.jpg" class="img-fluid" %}
</div>
<div class="caption">
    One courtyard duel in six structural channels (schematic inputs, not renderer outputs). Each channel fixes some factors and leaves others open: depth has no instance identity, a semantic map gives both fighters the same class color, boxes with persistent IDs leave fine shape open, and skeletons specify joints but no surface. Adapted from <d-cite key="li2026genrender"></d-cite>.
</div>

Exported control maps and direct proxy videos split the work differently. Exported maps make selected quantities explicit (depth, orientation, class) and make omissions explicit too; combining modalities recovers complementary information, as Cosmos-Transfer1's modality weighting shows <d-cite key="nvidia2025cosmostransfer1"></d-cite>. A direct clay video keeps projected geometry, occlusion, and visible cues together and reuses an upstream renderer's ordinary output, but rough shapes and flat shading arrive mixed with the structure that should be followed, and the model has to work out which is which.

The signal type does not fix the injection pathway. Four pathways recur: input fusion with the noisy latent (Matrix-Game 4.0 concatenates its low-poly proxy along channels <d-cite key="zhang2026matrixgame4"></d-cite>), parallel control branches and adapters (VACE's context adapter <d-cite key="jiang2025vace"></d-cite>), in-context tokens in a shared attention sequence (SolarRenderer reads structural videos through the MiniMax-H3 reference path <d-cite key="fang2026solarrenderer,minimax2026h3"></d-cite>), and cross-attention. Within-study comparisons of pathways are rare; SolarRenderer reports that its native reference path improves control and stability over a ControlNet alternative at slightly lower visual quality <d-cite key="fang2026solarrenderer"></d-cite>. An interface is sufficient only relative to a task: boxes fix entity-level state but leave contact geometry open, and constructibility matters, since an agent often manipulates a few primitives more reliably than a detailed rigged asset.

### Reading a proxy

Three different operations are needed before a condition helps. **Injection** makes it accessible, **correspondence** binds it to the right place, time, and entity, and **interpretation** decides what role and precision it carries. Rasterizing engine state through the output camera gives spatial correspondence, but not which appearance reference belongs to which moving object. Persistent upstream identifiers expose that association directly: Wizard restricts each character's reference influence to the region of its animated skeleton, and BoxWorld restricts video queries to the corresponding object-state tokens with per-frame boxes <d-cite key="wu2026wizard,wu2026boxworld"></d-cite>.

A condition can also act during only part of sampling. With a frozen MiniMax-H3 backbone and 20 sampling steps, Code Video Model uses the proxy for the first five steps only, then removes it while keeping text and appearance conditioning; activating the proxy for the first five steps scores higher than for the last five, and higher than keeping it for all 20 <d-cite key="cvm2026codevideomodel"></d-cite>. Early structure, late freedom is one way to let the prior refine appearance once the proxy has fixed coarse layout.

The central task, however, is interpretation. A gray proxy depicts geometry, a motion, a surface color, and a lighting setup, but only some of these are intended constraints, and even geometry can have mixed precision: object placement may be exact while hands are placeholders. Following a specification means assigning each input to factors and reading how tightly each factor is specified.

### Training

Training has to teach **selective adherence**: preserve specified geometry and timing while weakening correlations with irrelevant details of the reference or proxy. Supervision comes from three kinds of pairs. *Engine-recorded pairs* share state and camera but cover only the captured engines and assets; Matrix-Game 4.0 records 114k aligned low-poly and high-fidelity clips (1,712 hours) across four Unreal Engine 5 scenes <d-cite key="zhang2026matrixgame4"></d-cite>. *Estimated pairs*, such as recovered depth and normals, broaden coverage but bring estimator errors <d-cite key="chi2026agentgarten"></d-cite>. *Generated targets* pair authored proxies with synthesized footage. In each case, pairing and augmentation should vary incidental details while keeping the specified ones fixed.

Streamed specifications need causal training in which the *current* proxy stays authoritative. EdenLive and AgentGarten train a noisy current chunk that attends to clean preceding chunks and itself, with its aligned proxy kept clean and visible <d-cite key="huang2026edenlive,chi2026agentgarten"></d-cite>. Because teacher forcing never shows the model its own errors, BoxWorld, StreamRender-H3, and Programmable World Model expose it to corrupted, resampled, or dropped history <d-cite key="wu2026boxworld,lu2026streamrender,huang2026pwm"></d-cite>.

Acceleration can quietly erode control. Few-step distribution matching need not preserve trajectories, layouts, or timing: MotionEcho documents motion-control degradation after distillation, and SolarRenderer reports shifts when generic acceleration and control adapters are composed <d-cite key="rong2025motionecho,fang2026solarrenderer"></d-cite>. The teacher signal therefore has to make condition dependence explicit. SolarRenderer does so with structure-guided distribution matching, extrapolating a teacher prediction with and without the structural condition,

$$
\hat{z}_0^{w} = \hat{z}_0(\mathcal{C}) + (w-1)\big(\hat{z}_0(\mathcal{C}) - \hat{z}_0(\mathcal{C}_\emptyset)\big),
$$

where $$\mathcal{C}_\emptyset$$ omits structure. Starting from a pretrained four-step LoRA, ordinary matching lowers overall Elo from 1024 to 820, whereas structure guidance at $$w = 1.5$$ reaches 1156 <d-cite key="fang2026solarrenderer"></d-cite>. Acceleration should be evaluated for adherence, not only for quality and speed. Reward post-training helps when rewards target the specified factors: DreamTrue renders robot trajectories into RGB, depth, and masks, and its defect rewards cut interaction defects from 48.12% to 6.25% while preserving counterfactual action following <d-cite key="li2026dreamtrue"></d-cite>.

### Streaming

Streaming renderers generate one latent frame or a short chunk per update, and granularity sets a floor on reaction time. Visual memory mixes four recurring mechanisms: a pinned sink plus a rolling window, noise-asymmetric caches, retrieval by camera pose or content, and banks keyed by engine instance or surface location. The last kind follows the separation argued above. MemoRenderer keeps clean caches in a bank indexed by engine instance and canonical surface cell <d-cite key="lin2026memorenderer"></d-cite>, and M2R stores memory on mesh surface cells that move with each object, reporting object permanence of 91.5 on HSSD homes against 34.7 for AgentGarten <d-cite key="shin2026m2r,chi2026agentgarten"></d-cite>. None of these systems yet describes dropping the memory of a destroyed entity.

Once denoising takes one to four steps, the 3D VAE dominates time and memory. Systems swap in tiny or causal decoders <d-cite key="bohan2025taehv"></d-cite>; AlayaRenderer-Flash distills a tiny temporal decoder and a shared G-buffer encoder that replaces five VAE passes, lifting throughput from 6.30 to 31.54 FPS <d-cite key="lin2026alayaflash"></d-cite>.

Throughput is not responsiveness. **Steady-state throughput** counts frames per second once the pipeline is full; **input-to-photon latency** is the delay from an action to the first pixel that reflects it, and a renderer that sustains 60 FPS can still take over a second to react. For a chunked causal renderer that produces $$L$$-frame chunks at playback rate $$r$$,

$$
T_{\mathrm{ITP}} \approx T_{\mathrm{align}} + T_{\mathrm{chunk}} + T_{\mathrm{enc}} + T_{\mathrm{gen}} + T_{\mathrm{dec}} + T_{\mathrm{present}}, \qquad T_{\mathrm{chunk}} = L / r,
$$

where $$T_{\mathrm{align}}$$ waits for the next chunk boundary, $$T_{\mathrm{chunk}}$$ collects the chunk's live proxy frames, and the remaining terms cover encoding, denoising, decoding, and display.

<div class="l-page">
  <iframe src="{{ 'assets/html/2027-04-30-video-models-as-renderers/latency-explorer.html' | relative_url }}" style="width: 100%; border: none;" height="640" loading="lazy" title="Interactive latency explorer"></iframe>
</div>
<div class="caption">
    Interactive: where input-to-photon latency comes from in a chunked causal renderer. An action waits for the next chunk boundary, the engine captures that chunk's structure over one full chunk, and only then are encoding, denoising, and decoding run. Real-time throughput only requires the per-chunk work to fit within one chunk duration, so a renderer can keep up with playback and still react slowly. Presets are illustrative, not measurements of any system.
</div>

### Evaluation

PROWBench illustrates what tier-3 evaluation needs <d-cite key="huang2026prowbench"></d-cite>. An engine executes 170 episodes, logs entity states and timestamped events (including those outside the view), and renders proxies in three representations that share state and camera. Box IoU scores placement, and a VLM judge checks whether each event reaches its action and end state.

**Plausibility is not adherence.** In PROWBench's opening example, CLIP rates a clip that realizes none of three prescribed interactions above one that realizes all three (24.51 against 22.29), and LingBot-World 2.0 <d-cite key="gao2026lingbot2"></d-cite> has the highest event score in one setting (0.727) but ranks fifth once the score is gated by placement (0.238). Adherence should therefore be scored per specified factor and gated by placement. Most coding-agent world models still evaluate themselves on their own data with VLM-judged pairwise preferences summarized as Elo <d-cite key="fang2026solarrenderer,wang2026cwm2,huang2026edenlive"></d-cite>, and a shared benchmark can change their ranking.

**Leakage should be measured, not just seen.** At tiers 1 and 2, holistic similarity rewards copying the reference: in RefAlign's ablation, removing the alignment loss lowers the total score while raising face similarity from 53.15% to 68.45% <d-cite key="wang2026refalign"></d-cite>. OmniVBench instead checks, item by item, whether each intended factor is preserved, disentangled, and bound to its entity <d-cite key="li2026omnivbench"></d-cite>. A single definition covers all tiers. Let $$h$$ be a property of the conditions outside $$D(\mathcal{C})$$, such as a reference's pose or a proxy's flat shading, and let $$\mathcal{C}'$$ differ from $$\mathcal{C}$$ only in $$h$$. Then

$$
L_h = \Pr_{Y \sim R_\theta(\mathcal{C})}\Big[\, d_h\big(\phi_h(Y), h(\mathcal{C})\big) < d_h\big(\phi_h(Y), h(\mathcal{C}')\big) \Big]
$$

is about 1/2 if the renderer ignores $$h$$ and approaches 1 if it copies $$h$$.

Two measurements are still missing from published work: interface-specific adherence restricted to the specified factors, and **transition lag**, the number of frames a streaming renderer needs to reflect a valid sudden change of the proxy, together with a false-transition rate. None of the systems we surveyed reports the latter.

## The other path

Our thesis is a prediction that can fail. The main alternative holds that end-to-end video foundation models will absorb geometry, physics, and world state into their weights, making external specifications unnecessary. This position deserves its strongest form. Veo 3 performs perception, editing, and visual reasoning tasks zero-shot <d-cite key="wiedemer2025zeroshot"></d-cite>, although on VIPER requiring a correct intermediate process as well as a correct final frame lowers the best model from 70% to 23.3% <d-cite key="li2025viper"></d-cite>. Cosmos 3 folds vision-language models, video generators, world simulators, and world action models into one framework <d-cite key="nvidia2026cosmos3"></d-cite>. Genie 3 generates navigable worlds in real time at 24 FPS and 720p that stay largely consistent for minutes <d-cite key="deepmind2025genie3"></d-cite>.

The generalist position also has a convergent form, and current products follow it: frontier generalists accept structure as one more optional reference <d-cite key="bytedance2026seedance25"></d-cite>. In this form the renderer is not a separate model but a mode of the generalist, switched on when a shot must follow a specification. At the opposite pole, planning lives entirely in language and coding agents. Even Genie 4 keeps a language model in the loop to break goals into steps and check incoming frames <d-cite key="deepmind2026genie4"></d-cite>. Our view sits between the poles: planning moves to agents, and the video model's intelligence shifts to rendering their specifications faithfully, telling authoritative structure from placeholders, binding each reference to its entity, and completing what is left open.

**What a stronger prior cannot internalize.** Some external knowledge can be moved into training. What is absorbed this way does not yet obey explicit physical quantities stated by a user: on PhysResponse, prompted gravity and the gravity recovered from generated video correlate at −0.13 to +0.16 across ten models, against +0.77 for real video <d-cite key="li2026physresponse"></d-cite>, and Cosmos 3-Super answers all 22 physics probes correctly in text yet lands within tolerance in only 1 of 24 video bounces <d-cite key="zollicoffer2026twostories"></d-cite>. More fundamentally, even a much stronger prior cannot supply three things:

- **Unstated intent.** A model that knows how balls roll down ramps cannot infer a director's intended release height or collision time from one sentence. Those initial conditions exist only with the user.
- **Off-screen state under intervention.** Once a player removes a ball and looks away, the world must remember which collisions can still happen. On FlipTest the strongest model averages 18.3% pair accuracy, below the 25% of random guessing <d-cite key="luo2026fliptest"></d-cite>.
- **Verification of physical execution.** Predicting an outcome is not evidence that an action succeeded. When told which outcome occurs, the same model rises on FlipTest from 18.3% to 73.7%: it can draw the future without inferring which future unfolds <d-cite key="luo2026fliptest"></d-cite>. In a DreamZero oven task, the predicted video showed the robot taking bread before opening the oven door, and the arm followed and jammed <d-cite key="ye2026dreamzero"></d-cite>.

**The renderer route has costs too.** Moving dynamics out of the video model simplifies the renderer, but only by requiring the external system to produce reliable structure, and the renderer inherits that system's coverage: it renders only what the proxy represents, while cloth, smoke, splashes, and hit reactions are completed by the prior without any guarantee of consistency with the external rules. Few works report total authoring cost. PhysLoop estimates \$29.37 per video, most of it spent by the agent, and 7 to 12 minutes excluding scene construction <d-cite key="chen2026physloop"></d-cite>. VibePrevisBench tasks cost \$0.73–\$32.59 depending on the coding agent <d-cite key="chen2026vibeprevis"></d-cite>, against \$3.20 for one 8-second Veo 3.1 clip <d-cite key="geirhos2026vipe"></d-cite>. Verification does not disappear either. When a clip comes with a trace reporting a successful tool call, three open-weight VLM judges accept 78–90% of failed clips, against 7–19% without the trace <d-cite key="xu2026dontreadlog"></d-cite>. A judge should see only the evidence its criterion needs.

**When end-to-end generation is the better choice.** Whenever nothing has to persist, be edited selectively, or be verified: mood shots and early ideation, where building a proxy costs more than sampling, and open-ended exploration of unauthored worlds, where no engine exists and content is meant to be invented. More precisely, the division would fold back toward end-to-end generation under three measurable conditions:

1. implicit models keep objects and causal physics consistent over long interactive rollouts without external state;
2. text and references alone reach the adherence a task requires;
3. building and updating proxies costs more than sampling a stronger generator.

Current evidence favors the renderer route on the first two. Under interrupted observation, every model on StEvo-Bench evolves hidden state in fewer than 10% of tasks <d-cite key="ma2026stevobench"></d-cite>, and on WorldExam explicit 3D reprojection scores 97.33 on camera control against 63.29 for the best language-driven model, which leads instead on physical reactions <d-cite key="yang2026worldexam"></d-cite>. The cost condition is open. For the convergent form, the telling experiment holds the model fixed and varies only whether it receives the structure; ProxyGenBench runs it, and adding a proxy raises action-transition accuracy from 0.894 to 1.000 <d-cite key="tang2026proxygenbench"></d-cite>. Most other comparisons set structure-conditioned renderers against baselines that never see the state, and we would like to see more experiments of the first kind.

## Open problems

By late 2026 the field sits under a three-way tension. Implicit world models such as Genie 4 and Cosmos 3 aim to internalize geometry, memory, and dynamics. Generative renderers keep state in a program, simulator, or engine and use a video model for pixels. A growing code-native camp skips runtime video diffusion altogether: executable programs already draw motion graphics and educational explainers frame by frame <d-cite key="chen2025code2video"></d-cite>, and agent-native asset tools such as MeshAxiom generate editable low-poly meshes that can be rasterized directly or used as coarse proxies for a renderer <d-cite key="yu2026meshaxiom"></d-cite>. Neither extreme subsumes the other yet: procedural code gives deterministic state and high frame rates but hits visual ceilings on photoreal humans, clutter, and non-rigid surfaces.

Generative renderers currently earn their place on photoreal completion where finished 3D assets are unavailable or not amortized. On PhysLoop, refining simulator output with a video model raises both task success and realism, while the unconditioned model looks more real but succeeds less often (73% against 85%) <d-cite key="chen2026physloop"></d-cite>. Games amortize polished environments over long sessions, so neural rendering enters there as a shading layer over rasterized frames <d-cite key="nvidia2026dlss5"></d-cite>; generative completion pays off where authoring grows with content, or for film shots seen only once. Video models currently play at least four roles in world-building stacks: an always-on per-frame renderer, a neural shading layer over rasterized frames, an offline synthesizer of reusable assets or previsualizations, and a training-time prior that is dropped at inference. Which of these roles lasts is open. Within the renderer route, we see six concrete directions:

1. **Minimal, sufficient interface contracts.** Specify frame rate, coordinate conventions, identity encoding, and precedence among references, text, and structural streams; map task requirements to the cheapest sufficient proxy; and switch proxy granularity mid-stream.
2. **Entity-indexed appearance memory.** Key memory by the external system's persistent entity identities, so that a character's look returns on re-entry and a destroyed entity's memory is discarded.
3. **Hybrid procedural and neural rendering.** Let coding agents author deterministic geometry and shaders, and call generative rendering only for photoreal materials, non-rigid interactions, or regions where shaders fall short.
4. **Interactive serving on accessible hardware.** Compact few-step backbones, decoder-free pixel heads, and serving stacks that report input-to-photon latency next to throughput.
5. **Online verification and cross-paradigm benchmarks.** Because the external state is known, adherence monitors can check each specified factor at runtime and trigger regeneration; benchmarks should compare end-to-end models, renderers, and procedural code on identical tasks and total authoring cost.
6. **Multimodal consistency and rights-aware data.** Audio synchronized with external events, exact text and HUD overlays, multi-view consistency for shared multiplayer states, and clear consent and licensing for identity references and game-recorded training data.

## Conclusion

Across video generation, decisions about what a scene contains and how it unfolds are moving upstream of the video model, which increasingly acts as a generative renderer. Along the specification ladder, prompts describe scenes at tier 0, reference portraits fix who appears at tier 1, multimodal bundles combine portraits, clips, audio, and timed text at tier 2, and at tier 3 artists, coding agents, engines, and simulators build frame-aligned proxies from an explicit scene state.

At tier 3 the division works because each side covers the other's weakness. The external program keeps scene state inspectable, editable, replayable, and checkable, while the video prior fills in realistic surfaces, lighting, cloth, and hair from rough proxies, so no finished assets are needed. The practical lessons follow from that: renderers must follow a block-out's trajectories without copying its placeholders; training data must vary incidental details while preserving specified ones; distillation must preserve adherence, not only quality; streaming memory must yield to updated state; and evaluation must score adherence per factor and report latency separately from frame rate.

Whether this division lasts is an empirical question, and the three conditions above say how to test it. Where it holds, the most consequential work lies at the hand-offs: interface contracts, entity-indexed memory, verification, and data governance. Making video models dependable rendering infrastructure will depend on that work as much as on scaling the generators.
