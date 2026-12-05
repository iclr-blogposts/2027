---
layout: distill
title: H3 Video Editing through QK fusion
description: In this blog I'll cover how elements of a video can be edited through QK fusion. This includes swapping/modifying characters, clothes and items.
date: 2027-04-30
future: true
htmlwidgets: true

authors:
  - name: Anonymous

bibliography: 2027-04-30-h3-video-editing.bib

toc:
  - name: Methodology
    subsections:
      - name: "Step 1: Mask generation"
      - name: "Step 2: Background conditioning"
      - name: "Step 3: QK fusion"
  - name: Results
    subsections:
      - name: Sample edits
  - name: Ablations
    subsections:
      - name: Isolating Q and K
      - name: Optimal fusion steps
  - name: Visualizing Q/K/V
  - name: Limitations
  - name: Future Work
---

In this blog I'll cover how elements of a video can be edited through QK fusion. This includes swapping/modifying characters, clothes and items.

<div style="text-align: center;">
  <img src="{{ 'assets/img/2027-04-30-h3-video-editing/fig_qkv_step3_layer16_crop.png' | relative_url }}" alt="Real Q/K/V step 3 layer 16" style="max-width: 100%; margin: 0 auto;">
  <p style="font-size: 0.9em; color: #8b949e;"><b>Figure 1.</b> Q, K from source maintain the overall structure while V adds the target details.</p>
</div>

## Methodology

MiniMax H3<d-cite key="minimax2026h3"></d-cite> is a video model that treats the entire input as a joint task. In previous models like Wan, the text and image ref came through a separate cross-attn path while the frame conditioning was clean for every step. This meant every step had a single timestep.

In H3, all the conditions live inside the same input sequence. Video and audio refs are pinned to near clean refs while audio and video target latents go through the normal denoising process.

<div style="text-align: center;">
  <video width="100%" preload="metadata" muted controls loop playsinline style="margin: auto;">
    <source src="{{ 'assets/img/2027-04-30-h3-video-editing/animation.mp4' | relative_url }}" type="video/mp4"/>
  </video>
</div>

ConsistEdit<d-cite key="yin2025consistedit"></d-cite> focused on video editing through QKV fusion on older models. It found that in the vision tokens, Q and K carry the structure, and V carries the content. We use the same approach here but with some modifications. First, we use our own mask instead of attention mask for two reasons, attention masks don't work properly with H3 and we want to have freedom over the size of the edit area as it depends on the final generation. Second, unlike previous models we need to pin the background tokens' timestep in this one or else we start seeing seams in the edit. Since H3 handles the timestep mismatch quite well, it handles the seams and overall consistency.

<div style="text-align: center;">
  <img src="{{ 'assets/img/2027-04-30-h3-video-editing/fig_qkv_schematic.jpg' | relative_url }}" alt="Q/K fusion schematic" style="max-width: 100%; margin: 0 auto;">
  <p style="font-size: 0.9em; color: #8b949e;"><b>Figure 2.</b> High level overview. The real tensors are in <a href="#visualizing-qkv">Visualizing Q/K/V</a>.</p>
</div>

Here are the attention masks that I got with H3. Although with some optimizations these could be used, I left it out of current experiments.

<div style="text-align: center;">
  <img src="{{ 'assets/img/2027-04-30-h3-video-editing/fig_attn_mask_cat.png' | relative_url }}" alt="Attention mask for cat" style="max-height: 600px; max-width: 49%; display: inline-block;">
  <img src="{{ 'assets/img/2027-04-30-h3-video-editing/fig_attn_mask_mouse.png' | relative_url }}" alt="Attention mask for mouse" style="max-height: 600px; max-width: 49%; display: inline-block;">
  <p style="font-size: 0.9em; color: #8b949e;"><b>Figure 3.</b> Attention derived masks for "cat" (left) and "mouse" (right). Both (incorrectly) spread over the sofa or the table.</p>
</div>

Let's quickly cover the steps involved.

### Step 1: Mask generation

For this experiment I generated the mask using OWLv2. I ran the open-vocabulary detector on every 4th frame with a query like "a photo of a cat" and padded the resulting box by 10%. The resulting mask edge is not a clean separation and it fades slowly by 8 to 16 px. For moving masks the pad was 15%.

Below are two examples of the masks that I generated.

<div style="text-align: center;">
  <img src="{{ 'assets/img/2027-04-30-h3-video-editing/fig_mask_sheet_cat.png' | relative_url }}" alt="Mask contact sheet" style="max-height: 600px; max-width: 100%; margin: 0 auto;">
  <p style="font-size: 0.9em; color: #8b949e;"><b>Figure 4.</b> Cat mask</p>
</div>

One observation that I had is, this method struggles with areas that have fine details e.g. faces, unless they are being regenerated completely. So I left out the face in the mask below.

<div style="text-align: center;">
  <img src="{{ 'assets/img/2027-04-30-h3-video-editing/fig_mask_sheet_hoodie_face_excluded.png' | relative_url }}" alt="Hoodie mask with face excluded" style="max-height: 600px; max-width: 100%; margin: 0 auto;">
  <p style="font-size: 0.9em; color: #8b949e;"><b>Figure 5.</b> Hoodie mask</p>
</div>

### Step 2: Background conditioning

As I mentioned above, pure inpainting in H3 leads to 'glass' seams and the model not blending the background and the image. But if we fix the timestep of the background tokens, it is treated as clean latent and the model can use it as a context for the generation inside.

<div style="text-align: center;">
  <img src="{{ 'assets/img/2027-04-30-h3-video-editing/still_latent_blend_box.jpg' | relative_url }}" alt="Latent blending result" style="max-width: 100%; margin: 0 auto;">
  <p style="font-size: 0.9em; color: #8b949e;"><b>Figure 6.</b> Latent blending with a mask and no QK fusion. Model doesn't maintain consistency here.</p>
</div>

### Step 3: QK fusion

Pinning the timestep gives a stable background, but the model has no proper context of what to do inside the masked region. If the prompt says "a dog sitting on the sofa", his pose and movements can be completely different from the src video. Fusion fixes that. For the first *K* = int(*alpha* x steps) steps, every masked video token at every layer in the edit branch gets its Q and K token vectors from the src video. This requires that we save the QK cache from our src video run. If the video is not generated / new, then we'll need to first invert it to noise and then do the forward pass. I did ablations to find the optimal number of fusion steps, and for the 6 step checkpoint, 1-2 steps seem to be enough.

## Results

I used Pika H3 Flex (6-step) via SGLang (convrot_int8 weights) for this experiment. On a 4090 with 896x512 5s clips, it took roughly 6.6 mins for both model passes.

<video width="100%" preload="metadata" muted controls loop playsinline style="margin: auto;">
  <source src="{{ 'assets/img/2027-04-30-h3-video-editing/video_old_vs_new.mp4' | relative_url }}" type="video/mp4"/>
</video>

Comparing it with full frame QK injection, we see that it actually hurts the output, as the model now takes the background as something different from what it saw last and changes the inpainting region accordingly.

### Sample edits

Seven more edits, all with the same settings. Each is a single run with no manual seeds / cherry picking.

<video width="100%" preload="metadata" muted controls loop playsinline style="margin: auto;">
  <source src="{{ 'assets/img/2027-04-30-h3-video-editing/video_all_samples_reel.mp4' | relative_url }}" type="video/mp4"/>
</video>
<p style="text-align: center; font-size: 0.9em; color: #8b949e;"><b>Figure 7.</b> All eight edits back to back, source on the left (36 s).</p>

<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 10px;">
  <video width="100%" preload="metadata" muted controls loop playsinline><source src="{{ 'assets/img/2027-04-30-h3-video-editing/video_sample_dogrun_dalmatian.mp4' | relative_url }}" type="video/mp4"/></video>
  <video width="100%" preload="metadata" muted controls loop playsinline><source src="{{ 'assets/img/2027-04-30-h3-video-editing/video_sample_hoodie_leather.mp4' | relative_url }}" type="video/mp4"/></video>
  <video width="100%" preload="metadata" muted controls loop playsinline><source src="{{ 'assets/img/2027-04-30-h3-video-editing/video_sample_reader_woman.mp4' | relative_url }}" type="video/mp4"/></video>
  <video width="100%" preload="metadata" muted controls loop playsinline><source src="{{ 'assets/img/2027-04-30-h3-video-editing/video_sample_suit_hawaii.mp4' | relative_url }}" type="video/mp4"/></video>
</div>
<p style="text-align: center; font-size: 0.9em; color: #8b949e;"><b>Figure 8.</b> Individual edits.</p>

## Ablations

### Isolating Q and K

Here I varied what was copied over from the src video. Instead of doing Q+K, I tried copying only Q and only K. Surprisingly, only copying Q seems to be doing better than Q+K in some cases.

<video width="100%" preload="metadata" muted controls loop playsinline style="margin: auto;">
  <source src="{{ 'assets/img/2027-04-30-h3-video-editing/video_car_qk.mp4' | relative_url }}" type="video/mp4"/>
</video>

### Optimal fusion steps

I found that forcing src QK on more number of steps has an adverse effect on the output quality as the model's freedom to generate the finer details gets restricted.

<video width="100%" preload="metadata" muted controls loop playsinline style="margin: auto;">
  <source src="{{ 'assets/img/2027-04-30-h3-video-editing/video_hoodie_steps.mp4' | relative_url }}" type="video/mp4"/>
</video>


<a id="visualizing-q-k-v"></a>

## Visualizing Q/K/V

I captured the viz below to see the changes in Q/K/V across steps, frames and layers. Some things that I qualitatively noticed in this are:
- Both Q and K seem to be forming structures in the initial layers. 
- There is a lot of high freq data in late layers, possibly contributing to finer details.
- After the first fused step, changes in the background's QK become minimal, confirming our explanation above of the model treating these as completed latents.
- Interestingly the change in K in the last layer is almost zero, suggesting that there's little content information present.

<iframe src="{{ 'assets/html/2027-04-30-h3-video-editing/qkv_explorer.html' | relative_url }}" frameborder="0" scrolling="no" height="600px" width="100%" style="border: 0;"></iframe>


## Limitations

- **No inversion.** All sources used here were generated by H3 itself with a fixed seed. Editing a non H3 video would require it to be inverted to noise first, followed by a forward pass.
- **Extra disk space.** Storing QK cache requires disk space, it was about 15 GB in my experiments (for one fused step).
- **Small study.** I've only tested this method in a few scenarios and none of them used native references. There's a lot of scope for improvement and extension (see Future Work).
- **Speed.** This method requires 2X the NFEs (one for src and the other for the output) and thus it takes 2X the generation time.

## Future Work

There are a lot of optimizations possible and depending on the injection depth the output quality can be controlled.
- Finding the ideal subset of layers to inject, decreasing memory footprint significantly (can alternate layers work?)
- Experimenting with the strength of QK blending instead of pure overwrite
- Mixing audio tokens for voice transfer, changing timbre of the audio 
- Experimenting with native references and keyframes to stabilize smaller details
