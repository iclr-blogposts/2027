---
layout: distill
title: "Why Adding a Thermal Camera Makes VLMs Worse"
description: Adding per-frame thermal infrared colormaps alongside RGB reduces Vision-Language Model wildfire VQA accuracy by 3.27 to 4.66 percentage points because min-max normalization erases absolute temperature before encoding. Switching to a fixed 0 to 600 degree Celsius scale recovers just one net answer out of 1,224 (+8 on fire-free scenes versus -8 under dense smoke). Passing compact numerical telemetry straight from the radiometric sensor restores roughly 100 answers under either rendering—a diagnostic lesson that transfers directly to medical CT, LiDAR, and SAR pipelines.
date: 2027-04-30
future: true
htmlwidgets: true
hidden: true

authors:
  - name: Anonymous

bibliography: 2027-04-30-thermal-normalization-illusion.bib

toc:
  - name: Can You Spot the Wildfire?
  - name: The Paradox of Adding a Second Sensor
    subsections:
      - name: What Happens When We Scale the Model 8x?
  - name: The Mechanism — Affine Scale Erasure
  - name: The Obvious Fix That Recovered One Answer
    subsections:
      - name: Inside the Cancellation
      - name: Does Explaining the Scale in Text Help?
  - name: Send the Physics, Not Just a Better Colormap
    subsections:
      - name: Dropping the Thermal Image Altogether
  - name: A Curious Postscript on Model Specialization
  - name: A Diagnostic to Take Back to Your Own Sensors
  - name: Limitations and Reproducibility Notes

_styles: >
  .callout-box {
    background: #f8fafc;
    border-left: 4px solid #0f766e;
    padding: 1rem 1.2rem;
    margin: 1.5rem 0;
    border-radius: 0 8px 8px 0;
    font-size: 0.96rem;
  }
  .callout-warn {
    background: #fffbeb;
    border-left: 4px solid #b45309;
    padding: 1rem 1.2rem;
    margin: 1.5rem 0;
    border-radius: 0 8px 8px 0;
    font-size: 0.94rem;
  }
  .blog-table {
    width: 100%;
    border-collapse: collapse;
    margin: 1.4rem 0;
    font-size: 0.9rem;
  }
  .blog-table th {
    text-align: left;
    border-bottom: 2px solid #cbd5e1;
    padding: 0.55rem 0.6rem;
    font-weight: 700;
    color: #0f172a;
  }
  .blog-table td {
    border-bottom: 1px solid #e2e8f0;
    padding: 0.5rem 0.6rem;
    vertical-align: top;
  }
  .blog-table tr.highlight td {
    background: #f0fdfa;
    font-weight: 600;
  }
  .num {
    font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }
  details.epilogue-box {
    border: 1px solid #e2e8f0;
    border-radius: 10px;
    padding: 0.9rem 1.15rem;
    background: #f8fafc;
    margin: 1.4rem 0;
  }
  details.epilogue-box summary {
    font-weight: 700;
    cursor: pointer;
    color: #0f172a;
  }
---

## Can You Spot the Wildfire?

Before looking at a single benchmark table, try judging two real thermal frames captured by an aerial radiometric camera during the Sycan Marsh prescribed-burn campaign in FLAME 3 <d-cite key="hopkins2024flame3"></d-cite>. Both frames below were rendered with the standard `Inferno` colormap used across wildfire vision benchmarks <d-cite key="wildfirevqa2026"></d-cite>. One frame contains an active wildfire burning above 600 °C. The other shows completely fire-free terrain at room temperature.

Try clicking the scene you think is on fire, then drag the display window or click any pixel to inspect the underlying sensor reading.

<div class="l-page">
  <iframe
    src="{{ 'assets/html/2027-04-30-thermal-normalization-illusion/thermal_illusion_explorer.html' | relative_url }}"
    frameborder="0"
    scrolling="auto"
    height="880px"
    width="100%"
  ></iframe>
</div>

If Scene A tricked you—or at least made you hesitate—you just experienced the exact failure mode that trips up modern Vision-Language Models (VLMs). Under per-frame min-max normalization, the hottest pixel in Scene A (**22.7 °C**) and the hottest pixel in Scene B (**608.7 °C**) map to the **exact same pale-yellow endpoint** before JPEG encoding. In fact, because Scene A has a narrow thermal span of only 37.7 °C, its entire sunlit ground glows bright orange-yellow, looking arguably *more* fiery at a glance than the localized flames in Scene B.

<div class="callout-box">
<strong>Core finding in three sentences.</strong> Across 1,224 matched aerial wildfire questions spanning 36 aligned RGB and 32-bit radiometric thermal frames, feeding standard per-frame thermal colormaps alongside RGB <em>hurts</em> VLM accuracy relative to RGB alone (by 3.27 to 4.66 percentage points). Switching to a fixed 0–600 °C global colormap—the fix almost every engineer tries first—recovers just <strong>one net question out of 1,224</strong> because gains on fire-free terrain cancel out against lost contrast under dense smoke. Passing compact numerical telemetry extracted directly from the raw radiometric sensor rescues roughly 100 answers under either rendering, suggesting that our negative result about colormaps is even more informative than any particular system architecture.
</div>

## The Paradox of Adding a Second Sensor

Thermal infrared cameras exist precisely for situations where visible-light RGB cameras struggle: thick wildfire smoke scatters visible wavelengths heavily, whereas long-wave infrared attenuates far less than visible light <d-cite key="bouguettaya2022uavfire"></d-cite>. So when we evaluated VLMs on WildFireVQA-style questions built over 36 aligned DJI M30T RGB and 32-bit float Celsius frames (34 multiple-choice questions per frame, 1,224 queries total across six task categories) <d-cite key="wildfirevqa2026,hopkins2024flame3"></d-cite>, our expectation was boring and straightforward: giving a model both RGB and thermal images should beat giving it RGB alone.

The opposite happened.

Because all 1,224 questions live on 36 underlying frames—8 fire-free frames (272 questions), 25 dense-smoke fire frames (850 questions), and 3 clearer fire frames (102 questions)—treating each question as an independent sample would dramatically understate uncertainty. Throughout this post, every 95% confidence interval is computed via **paired frame-cluster bootstrap** (10,000 resamples of the 36 frames with replacement, seed 42, carrying all 34 questions per frame together).<d-footnote>In subset intervals (such as the 8 no-fire frames), bootstrap draws that happen to select zero frames from that subset are excluded before taking two-sided 2.5th and 97.5th percentiles.</d-footnote>

- **Commercial cloud VLM baseline:** Moving from RGB-only (`593/1,224`, 48.45%) to RGB plus a per-frame `Inferno` thermal JPEG (`553/1,224`, 45.18%) drops overall accuracy by **3.27 percentage points (pp)** (95% CI: `[-6.70, 0.00] pp`), driven by 198 questions flipping from correct to wrong against 158 flipping the other way (net `-40` questions).
- **Open-weight `Qwen3-VL-4B-Instruct` <d-cite key="qwen3vl2025"></d-cite> (served in BF16 via vLLM <d-cite key="kwon2023vllm"></d-cite>):** Moving from RGB-only (`701/1,224`, 57.27%) to RGB plus the exact same per-frame thermal JPEG (`644/1,224`, 52.61%) drops overall accuracy by **4.66 pp** (95% CI: `[-7.19, -1.96] pp`), with 125 questions flipping from correct to wrong versus only 68 improving (net `-57` questions).

Looking beneath the headline number reveals that the thermal image is not uniformly bad; it is **conditionally destructive**. On `Qwen3-VL-4B-Instruct`, adding the thermal JPEG slightly helps on Classification (`+3.24 pp`) and Localization (`+1.39 pp`), where relative spatial shape matters, but craters Cross-Modal Reasoning by **`-18.75 pp`** and Distribution/Segmentation by **`-8.33 pp`**. Across the 8 fire-free frames (272 questions spanning all six task categories), accuracy falls from `187/272` (68.75%) to `168/272` (61.76%)—a loss of **19 questions (`-6.99 pp`, 95% CI `[-11.76, -1.96] pp`)**.

### What Happens When We Scale the Model 8x?

A natural question is whether this failure is simply a small-model artifact that vanishes once you bring in a much larger reasoning VLM. We evaluated `Qwen3-VL-32B-Thinking`—8× the parameter count with explicit Chain-of-Thought reasoning—across two configurations: an ungrounded dual-image pass (`Dual32`, receiving the original RGB and per-frame thermal JPEGs without telemetry) and a telemetry-grounded satellite-tier reference configuration (`All-LEO`, receiving compressed 512 px dual images plus numerical telemetry).

The ungrounded 32B pass scores `723/1,224` (59.07%), trailing the telemetry-grounded 32B configuration (`764/1,224`, 62.42%) by **3.35 pp** (95% CI `[-5.80, -0.98] pp`, net `-41` questions). On the 272 questions drawn from the 8 fire-free frames, the ungrounded 32B pass sits at `194/272` (71.32%) compared with `213/272` (78.31%) for the grounded 32B configuration—again a gap of **19 questions (`-6.99 pp`, 95% CI `[-11.34, -2.35] pp`)**.<d-footnote>Notice two important caveats on this 32B comparison. First, although both the 4B and 32B no-fire gaps equal −6.99 pp (−19/272), their baselines differ: the 4B contrast compares ungrounded dual images against RGB-only (187 vs. 168), whereas our open-weight evaluation did not run an RGB-only 32B arm; instead, the 32B contrast compares ungrounded original dual images against compressed 512 px dual images with telemetry (213 vs. 194), bundling telemetry with input compression (the clean telemetry-only contrast is the 4B 2′ vs. F4 pair below). Second, these 272 questions span all six WildFireVQA categories on fire-free scenes—they are not a binary flame false-positive rate (on the two direct hotspot/flame presence questions, all evaluated Qwen3-VL arms answer 8/8 correctly on the 8 no-fire frames, while the commercial RGB-only baseline scores 7/8 and 6/8).</d-footnote> Chain-of-Thought cannot recover an absolute physical temperature that was erased before encoding.

## The Mechanism — Affine Scale Erasure

Why does a standard thermal image mislead both a 4B instruct model and a 32B reasoning model? The bug sits in a single line of preprocessing code found in almost every infrared visualization pipeline.

A radiometric thermal sensor such as the DJI M30T outputs a two-dimensional physical temperature field $$M \in \mathbb{R}^{H \times W}$$ in degrees Celsius (stored as a 32-bit float TIFF). Standard vision encoders, however, expect 8-bit three-channel images in $$[0, 255]^3$$. To bridge that gap, pipelines map each frame through per-frame min-max normalization followed by a colormap lookup table $$\mathcal{C}: [0, 1] \to [0, 255]^3$$ (such as `Inferno`):

$$
\mathcal{N}(M) = \frac{M - \min(M)}{\max(M) - \min(M) + \varepsilon}
$$

For any non-constant thermal frame $$M$$, any positive scale factor $$a > 0$$, and any temperature offset $$b \in \mathbb{R}$$, neglecting the tiny stabilizer $$\varepsilon$$:

$$
\mathcal{N}(a M + b) = \mathcal{N}(M)
$$

This affine invariance is helpful when a human analyst wants maximum visual contrast inside a single frame, and disastrous when a downstream VLM has to judge whether an **absolute physical threshold** (such as active flaming combustion above 200 °C) has been crossed. Per-frame normalization preserves *relative* spatial structure inside a frame while discarding the two numbers that carry physical meaning: the frame's minimum and maximum temperature.

<div class="l-body-outset">
  {% include figure.liquid path="assets/img/2027-04-30-thermal-normalization-illusion/fig1_thermal_illusion.png" class="img-fluid rounded z-depth-1" %}
</div>
<div class="caption">
  <strong>Figure 1. Two different physical temperatures, one brightest color.</strong> Each column shows one aligned frame from FLAME 3, with circles marking the exact same source pixel across views. Under per-frame Inferno scaling (middle row), the 608.7 °C wildfire peak and the 22.7 °C no-fire peak produce the identical pale-yellow swatch before JPEG encoding. Under a fixed 0–600 °C scale (bottom row), the two peaks finally separate: 608.7 °C clips at the top of the scale while 22.7 °C collapses into near-black.
</div>

To be precise about what Figure 1 does and does not claim: the two JPEG files are obviously not identical as whole images, because the spatial texture of a forest floor differs from discrete flame fronts. What collapses is the **color-to-temperature contract**. Because VLMs are pretrained predominantly on natural photographs and web charts where glowing orange-yellow means fire or intense heat, a brightly stretched 22.7 °C meadow triggers visual priors that contradict the physical reality.

## The Obvious Fix That Recovered One Answer

When we first observed affine scale erasure, our immediate reaction was the same reaction almost every reader has right now:

> *"Why not just stop doing per-frame normalization? Fix the colormap globally to 0–600 °C so that 22.7 °C renders near-black and 600 °C renders bright yellow!"*

That hypothesis is clean, physically grounded, and costs zero extra bytes at inference time. It also turned out to be almost completely wrong in practice—which makes it a great case study in why visual intuition needs a paired ablation.

We re-rendered all 36 raw 32-bit Celsius TIFFs onto a global fixed `[0, 600] °C` Inferno scale (clipping below 0 °C to black and above 600 °C to pale yellow) and ran a controlled **2×2 factorial experiment** on `Qwen3-VL-4B-Instruct` across all 1,224 matched questions, crossing rendering mode (`Per-Frame` vs. `Fixed 0–600 °C`) with radiometric telemetry (`Off` vs. `On`), plus a side arm (`F2`) that appends a text explanation of the fixed scale without per-frame numbers.

<div class="l-body-outset">
  {% include figure.liquid path="assets/img/2027-04-30-thermal-normalization-illusion/fig2_fixed_scale_2x2.png" class="img-fluid rounded z-depth-1" %}
</div>
<div class="caption">
  <strong>Figure 2. Fixing the thermal scale recovers one net answer out of 1,224.</strong> <em>Left:</em> Accuracy across the 2×2 rendering-by-telemetry factorial on <code>Qwen3-VL-4B-Instruct</code>, with F2 (text scale hint) shown as a side arm and Ablation A (compressed RGB plus telemetry, no thermal image) shown as the dashed line. Error bars show 36-frame cluster-bootstrap 95% CIs. <em>Right:</em> Paired question flips moving from per-frame dual images (2′) to fixed 0–600 °C dual images (F1). The three scene subsets partition all 1,224 queries.
</div>

Look closely at the bottom blue line on the left panel of Figure 2: moving from per-frame normalization (`2′`, `644/1,224`, 52.61%) to fixed `0–600 °C` normalization (`F1`, `645/1,224`, 52.70%) improves accuracy by **`+0.08 pp` (95% CI `[-1.23, +1.47] pp`)**—literally **one net answer out of 1,224**.

### Inside the Cancellation

How could fixing the glaring no-fire false glow in Figure 1 produce a net change of `+1`? The right panel of Figure 2—and the interactive dashboard below—exposes a classic trade-off hidden inside the aggregate score.

Moving from `2′` to `F1` does not leave the model's answers untouched; it flips **49 individual answers**: 24 questions go from right to wrong and 25 go from wrong to right. Partitioning the 36 frames into three mutually exclusive scene subsets shows why those flips cancel:

- **No-fire scenes (8 frames, 272 questions):** Fixed scaling helps just as our hypothesis predicted—16 questions flip from wrong to right against 8 lost, yielding **`+8` net answers** (`61.76%` to `64.71%`).
- **Dense-smoke fire scenes (25 frames, 850 questions):** Fixed scaling *hurts* by the exact same magnitude—14 questions flip from right to wrong against 6 gained, yielding **`-8` net answers** (`51.88%` to `50.94%`).
- **Other fire scenes (3 frames, 102 questions):** 3 gained versus 2 lost (**`+1` net answer**).

The physical reason is visible right in the bottom row of Figure 1. Wildfires span a massive dynamic range: active flame tips exceed 600 °C, while smoldering terrain, fuel boundaries, and smoke-veiled canopy structure sit between 10 °C and 90 °C. When you lock an 8-bit colormap to `[0, 600] °C`, every temperature below 60 °C gets crushed into the bottom 10% of the palette—dark purple and near-black. Under dense smoke, where RGB is obscured and the VLM relies on thermal contrast to judge fire spread and spatial layout, fixed scaling trades false-positive glow on no-fire frames for severe low-temperature contrast loss on smoke-covered frames.<d-footnote>This dynamic-range trade-off mirrors the classic visualization critique of rainbow and compressed colormaps in scientific imaging <d-cite key="borland2007rainbow"></d-cite>: any single 8-bit transfer function forces a lossy choice between global calibration and local contrast.</d-footnote>

### Does Explaining the Scale in Text Help?

Perhaps the VLM simply did not *know* that `F1` used a `0–600 °C` scale? In arm `F2`, we fed the exact same fixed-scale images as `F1` and appended an explicit verbal key to the prompt:

> *"Note: The thermal image uses a fixed global Inferno scale from 0°C (nearly black) to 600°C (pale yellow); ambient terrain below 55°C is nearly black to dark purple, and the active-fire threshold of 200°C corresponds to reddish purple, with hotter values progressing through red, orange and yellow."*

It did not help. `F2` dropped to **`636/1,224` (51.96%)**, losing 8 net answers relative to per-frame `2′` (`-0.65 pp`, 95% CI `[-1.96, +0.65] pp`) and 9 relative to `F1` (`-0.74 pp`, 95% CI `[-1.88, +0.41] pp`). Telling a VLM in prose how to invert an 8-bit colormap does not recover dynamic range that quantization already crushed—and note that we did not test rendering a physical colorbar legend directly onto the image pixels, which remains an untested variant.

Explore every contrast, slice, and paired flip yourself in the interactive dashboard below.

<div class="l-page">
  <iframe
    src="{{ 'assets/html/2027-04-30-thermal-normalization-illusion/ablation_flips_dashboard.html' | relative_url }}"
    frameborder="0"
    scrolling="auto"
    height="660px"
    width="100%"
  ></iframe>
</div>

## Send the Physics, Not Just a Better Colormap

Now look at the upper green line in Figure 2. Once we append a compact block of structured radiometric telemetry $$\phi_t$$—frame minimum, maximum, mean, standard deviation, top-3% hottest mean, fraction of pixels above 200 °C and 400 °C, connected hotspot cluster count, peak hotspot quadrant, and a smoke-occlusion index—everything changes regardless of which colormap sits next to it:

<table class="blog-table">
  <thead>
    <tr>
      <th>Configuration (Qwen3-VL-4B-Instruct)</th>
      <th>Thermal Rendering</th>
      <th>Telemetry</th>
      <th>Correct / 1,224</th>
      <th>Accuracy [95% CI]</th>
      <th>No-Fire (272)</th>
      <th>Smoke (850)</th>
      <th>Payload</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>1′</code> RGB-Only</td>
      <td>None</td>
      <td>No</td>
      <td class="num">701</td>
      <td class="num">57.27% [54.2, 60.3]</td>
      <td class="num">68.75%</td>
      <td class="num">54.82%</td>
      <td class="num">60.9 KiB</td>
    </tr>
    <tr>
      <td><code>2′</code> Per-Frame Dual</td>
      <td>Per-frame min–max</td>
      <td>No</td>
      <td class="num">644</td>
      <td class="num">52.61% [49.4, 55.9]</td>
      <td class="num">61.76%</td>
      <td class="num">51.88%</td>
      <td class="num">84.3 KiB</td>
    </tr>
    <tr>
      <td><code>F1</code> Fixed Dual</td>
      <td>Fixed 0–600 °C</td>
      <td>No</td>
      <td class="num">645</td>
      <td class="num">52.70% [49.3, 56.1]</td>
      <td class="num">64.71%</td>
      <td class="num">50.94%</td>
      <td class="num">73.9 KiB</td>
    </tr>
    <tr>
      <td><code>F2</code> Fixed + Scale Hint</td>
      <td>Fixed 0–600 °C</td>
      <td>Text hint</td>
      <td class="num">636</td>
      <td class="num">51.96% [48.6, 55.6]</td>
      <td class="num">63.24%</td>
      <td class="num">50.24%</td>
      <td class="num">73.9 KiB</td>
    </tr>
    <tr>
      <td><code>F4</code> Per-Frame + Telemetry</td>
      <td>Per-frame min–max</td>
      <td>Yes</td>
      <td class="num">741</td>
      <td class="num">60.54% [57.7, 63.4]</td>
      <td class="num">71.69%</td>
      <td class="num">58.24%</td>
      <td class="num">84.7 KiB</td>
    </tr>
    <tr>
      <td><code>F3</code> Fixed + Telemetry</td>
      <td>Fixed 0–600 °C</td>
      <td>Yes</td>
      <td class="num">743</td>
      <td class="num">60.70% [57.8, 63.6]</td>
      <td class="num">71.69%</td>
      <td class="num">58.35%</td>
      <td class="num">74.3 KiB</td>
    </tr>
    <tr class="highlight">
      <td><code>Abl. A</code> Compressed RGB + Telemetry</td>
      <td>Dropped IR</td>
      <td>Yes</td>
      <td class="num">764</td>
      <td class="num">62.42% [60.1, 64.8]</td>
      <td class="num">72.43%</td>
      <td class="num">59.88%</td>
      <td class="num">14.2 KiB</td>
    </tr>
    <tr>
      <td><code>Abl. B</code> Local Gate + Abl. A</td>
      <td>Gate + Dropped IR</td>
      <td>Yes</td>
      <td class="num">770</td>
      <td class="num">62.91% [60.5, 65.5]</td>
      <td class="num">74.63%</td>
      <td class="num">59.88%</td>
      <td class="num">13.5 KiB</td>
    </tr>
  </tbody>
</table>
<div class="caption" style="text-align:left;margin-top:-0.8rem;margin-bottom:1.2rem;">
  <em>Payload note:</em> Payload reports mean transmitted image bytes per query plus roughly 450 B for the structured telemetry packet where enabled; natural-language prompt text is excluded.
</div>

Comparing within the same rendering arm isolates the telemetry jump cleanly:
- Under **per-frame rendering**, adding telemetry (`2′` to `F4`) raises accuracy by **`+7.92 pp`** (95% CI `[+5.80, +10.05] pp`, `175` gained vs. `78` lost, net **`+97` answers**).
- Under **fixed `0–600 °C` rendering**, adding telemetry (`F1` to `F3`) raises accuracy by **`+8.01 pp`** (95% CI `[+6.05, +10.13] pp`, `177` gained vs. `79` lost, net **`+98` answers**)—even though `F3` retained the legacy per-frame wording noted in the caveat below, which makes its 2-question agreement with `F4` an even stronger check on telemetry robustness.
- Once telemetry is present, switching between per-frame (`F4`, `741/1,224`) and fixed-scale (`F3`, `743/1,224`) images makes virtually no difference (`+0.16 pp`, 95% CI `[-0.82, +1.14] pp`, identical `195/272` on no-fire scenes).

**Isn't injecting $$\phi_t$$ an "oracle cheat"?** No—and this distinction matters for real deployment. On a radiometric UAV camera like the DJI M30T, the 32-bit Celsius array is *literally the raw sensor output*. Standard VLM pipelines already have those exact Celsius values in memory on the drone, compute `min(M)` and `max(M)` just to normalize the frame, and then **throw the numbers away** before shipping an 8-bit JPEG. Extracting $$\phi_t$$ takes milliseconds of NumPy operations on the edge device and serializes to roughly 450 bytes of structured sensor telemetry (the human-readable prompt wrapper is longer, but the numeric summary itself is negligible beside an image). You are not peeking at ground-truth VQA labels; you are simply refusing to discard the calibration metadata your sensor already gave you.

<div class="callout-warn">
<strong>Prompt audit caveat (full transparency on F3/F4).</strong> When we audited the exact prompt strings across all 1,224 rows, we found two important nuances that bound our causal claims:
<ol style="margin: 0.4rem 0 0 1.2rem;">
  <li>Our telemetry block contains both the raw per-frame numbers and a short physical anchor guide (e.g., active flames &ge; 200 °C; ambient terrain &lt; 55 °C). So the ~100-question gain should be attributed to <em>structured radiometric telemetry plus its physical framing</em>, not strictly to bare numbers devoid of units or thresholds.</li>
  <li>Both <code>F3</code> and <code>F4</code> shared the identical legacy prompt template, which still included the parenthetical note <em>“(note: inferno colormap stretches [min, max] to bright yellow even when no fire exists)”</em>—wording that accurately describes <code>F4</code> but conflicts with <code>F3</code>'s fixed 0–600 °C rendering. Even with that mismatch, <code>F3</code> and <code>F4</code> landed within 2 questions of each other (743 vs. 741).</li>
</ol>
</div>

### Dropping the Thermal Image Altogether

Once numerical telemetry carries the absolute temperature statistics and peak hotspot quadrant, do we even need the thermal JPEG? In `Abl. A`, we replaced the uncompressed dual-image input with a single adaptively compressed RGB image (384 px max side, JPEG quality 72, averaging **14.25 KiB** per query) paired with the same radiometric telemetry block.

`Abl. A` reaches **`764/1,224` (62.42%)**, outperforming both `F4` (`+1.88 pp`, 95% CI `[+0.25, +3.51] pp`, net `+23` answers) and `F3` (`+1.72 pp`, 95% CI `[-0.08, +3.51] pp`, net `+21` answers) at **less than one-fifth the upload payload** (`14.25 KiB` vs. `74.32–84.72 KiB`). Adding a zero-VLM physical gate (`Abl. B`, resolving 56 clear-negative queries locally when sensor readings show no elevated heat) nudges accuracy to `770/1,224` (62.91%, `+0.49 pp` over `Abl. A`, 95% CI `[+0.08, +0.98] pp`).

To be strictly honest about confounders: `Abl. A` did not *only* delete the thermal JPEG—it also compressed the RGB image and updated the prompt introduction to describe a single RGB image plus onboard telemetry. We therefore treat `Abl. A` not as a single-variable pixel ablation, but as a **leaner, higher-scoring system configuration** demonstrating that once physical telemetry is present, shipping a 24 KiB thermal JPEG buys nothing on this benchmark and adds visual distraction.

## A Curious Postscript on Model Specialization

While analyzing the telemetry-equipped arms, we stumbled onto a striking side observation about model scale that is worth sharing briefly—without turning this post into a systems paper.

<div class="l-body-outset">
  {% include figure.liquid path="assets/img/2027-04-30-thermal-normalization-illusion/fig3_subtask_flips_and_synergy.png" class="img-fluid rounded z-depth-1" %}
</div>
<div class="caption">
  <strong>Figure 3. Conditional harm and unexpected complementarity.</strong> <em>Left:</em> Per-task accuracy change on <code>Qwen3-VL-4B-Instruct</code> when adding a per-frame thermal JPEG without telemetry (<code>1′</code> to <code>2′</code>). Cross-Modal Reasoning and Distribution/Segmentation absorb the sharpest damage, alongside a −6.99 pp drop across all questions on the 8 no-fire frames. <em>Right:</em> Once telemetry is provided, 4B Edge (<code>A</code>) and 32B-Thinking LEO (<code>C</code>) tie at exactly 764/1,224 (62.42%), yet diverge sharply by task.
</div>

Look at the right panel of Figure 3. On our 1,224 questions, `Qwen3-VL-4B-Instruct` with compressed RGB and telemetry (`Abl. A`, edge tier) and `Qwen3-VL-32B-Thinking` with compressed dual images and telemetry (`Abl. C`, Low-Earth-Orbit satellite tier, `All-LEO`) achieve the **exact same overall accuracy: `764/1,224` (62.42%)**. Yet they disagree on **274 individual questions** (`137` where 4B is right and 32B is wrong, and `137` where 32B is right and 4B is wrong!). The fast 4B model outperforms 32B-Thinking on visual perception and flight-planning questions (Presence/Detection `77.1%` vs. `72.6%`; Flight Planning `57.6%` vs. `44.4%`), whereas 32B-Thinking dominates Classification (`74.5%` vs. `65.7%`) and Cross-Modal Reasoning (`80.6%` vs. `70.8%`).

<details class="epilogue-box">
<summary>Optional note: What happens if you route by question category across held-out frames?</summary>
<p style="margin-top:0.75rem;">
To check whether this complementarity survives out-of-frame evaluation (without relying on complex learned routers), we ran a strict <strong>5-fold frame-level cross-validation</strong> over the 36 frames (seed 42). Inside each training fold, a simple static subset selector chooses which of the six question categories go to 32B-Thinking versus 4B after the shared local physical gate. Across all 1,224 out-of-fold predictions, this transparent category rule reaches <strong>797/1,224 (65.11%)</strong>—improving by <strong>+2.70 pp</strong> over both single-model endpoints (paired 36-frame bootstrap 95% CI <code>[+1.55, +3.84] pp</code> vs. 4B and <code>[+0.74, +4.66] pp</code> vs. 32B, conditional on the fixed folds and fitted rules). Under calibrated vLLM inference timings paired with a simulated 8/2 Mbps aerial-satellite link, mean end-to-end latency drops to <strong>6.24 s</strong> compared with 29.41 s for running 32B-Thinking on every query. Whether dynamic reinforcement-learning schedulers add value over simple category rules under time-varying bandwidth remains open for dedicated systems evaluation.
</p>
</details>

## A Diagnostic to Take Back to Your Own Sensors

Wildfire monitoring is only one corner of scientific multimodal AI. Virtually every physical imaging modality—**medical CT (Hounsfield units), MRI intensity volumes, LiDAR depth maps, Synthetic Aperture Radar (SAR) backscatter, and satellite NDVI vegetation indices**—passes through a similar squeeze before entering a standard vision encoder <d-cite key="liu2023llava,wang2024qwen2vl"></d-cite>. Whenever raw physical measurements are normalized per image into 8-bit RGB channels, you silently inject affine invariance into a domain where absolute magnitude is often the entire point.

If you build or evaluate VLMs on non-RGB scientific sensors, our results suggest one simple diagnostic question to run before training a larger model or tuning another colormap:

> **If you preserve spatial texture inside a frame while rescaling its physical range, can your model still tell whether an absolute physical threshold was crossed?**

Three practical takeaways follow directly from what worked—and what failed—in our experiments:

1. **Test a "no-second-modality" baseline first.** Adding a second visual channel is not monotonically helpful when its preprocessing destroys physical units. Always report paired flips (questions moving from correct to wrong versus wrong to correct) alongside aggregate scores so conditional failures on negative scenes do not hide inside an average.
2. **Do not assume a global fixed colormap solves normalization bugs.** Fixed scaling fixes cross-frame calibration at the expense of intra-frame dynamic range. Whenever a physical signal spans orders of magnitude (such as 20 °C ambient background next to 600 °C flames), an 8-bit fixed palette crushes low-contrast regions where fine spatial cues live.
3. **Preserve raw calibration metadata as structured text or tokens.** Passing a few hundred bytes of exact summary statistics (extrema, thresholded area ratios, hotspot coordinates) directly from the sensor bypasses 8-bit quantization altogether—and can even make transmitting the rendered false-color image unnecessary.

## Limitations and Reproducibility Notes

We want to be explicit about what these experiments do *not* prove:

- **Sample size and single site:** Although our tables span 1,224 matched queries, all queries are built on **36 aligned frames** from one prescribed-fire campaign (FLAME 3 Sycan Marsh). Frame-cluster bootstrap intervals account for within-frame question correlation, but cannot measure generalization to other biomes, sensors, or nighttime flights.
- **Model family coverage:** Our controlled 2×2 fixed-scale ablation ran on a single open-weight model (`Qwen3-VL-4B-Instruct`), supplemented by ungrounded dual-image checks on `Qwen3-VL-32B-Thinking` and a commercial cloud API. Replicating the 2×2 matrix across non-Qwen VLM families and testing pixel-drawn colorbars embedded directly inside the image remain worthwhile follow-ups.
- **Telemetry template coupling:** As noted above, our telemetry prompt combines numerical statistics with a concise physical anchor guide, and `F3` inherited per-frame phrasing from `F4`. Disentangling bare numbers from physical anchor descriptions is an important micro-ablation for future work.
- **Simulated link timing in the postscript:** Inference times for `Qwen3-VL-4B-Instruct` and `Qwen3-VL-32B-Thinking` were measured on local BF16 vLLM servers, whereas the `6.24 s` end-to-end figure in the collapsible postscript combines those measured inference latencies with a simulated wireless/satellite link model.

Despite these boundaries, the core negative finding is remarkably stubborn: **per-frame thermal colormaps erase physical scale, fixed colormaps trade one failure for another, and a few hundred bytes of raw sensor physics beat them both.** Before asking a Vision-Language Model to stare harder at false-color pixels, check whether your preprocessing pipeline threw away the units.
