---
layout: distill
title: "TITLE GOES HERE"
description: "TWO OR THREE PLAIN SENTENCES. No math, links or quotation marks here."
date: 2027-04-30
future: true
htmlwidgets: true
hidden: false

authors:
  - name: Anonymous

bibliography: 2027-04-30-belief-depth.bib

toc:
  - name: Introduction
  - name: Belief States and the Fractal
  - name: How Deep Is the Fractal
  - name: Why a High R2 Does Not Show Depth
  - name: Measuring Depth Instead
  - name: Takeaways
---

<!--
AUTHOR NOTES (delete before submitting)
- The text must be written by you (ICLR blog AI policy). Comments below only say what each part is for.
- Keep it anonymous: no names, no links to our repo or paper, no "in our paper".
- Citations: <d-cite key="shai2024transformers"></d-cite>. Keys are in assets/bibliography/2027-04-30-belief-depth.bib.
- Display math: $$ ... $$ on its own lines. Inline math: $$ ... $$ inside a sentence.
-->

## Introduction

<!-- The question: what does a model remember about what it has read? Shai et al. found the belief simplex fractal in the residual stream <d-cite key="shai2024transformers"></d-cite>, and Balcells et al. in pretrained LLMs <d-cite key="balcells2026llms"></d-cite>. State the point of the post in one or two sentences. -->

## Belief States and the Fractal

<!-- Mess3 in a few lines; the belief b over 3 hidden states; Bayes update after each symbol. -->

{% include figure.liquid path="assets/img/2027-04-30-belief-depth/belief_fractal.png" class="img-fluid" %}
<div class="caption">
  CAPTION: exact beliefs of Mess3 (x=0.05, a=0.85) on the simplex.
</div>

## How Deep Is the Fractal

<!-- Truncated belief b_k: run the Bayes update on only the last k symbols from the stationary prior. Each extra symbol adds one level of the fractal. -->

{% include figure.liquid path="assets/img/2027-04-30-belief-depth/truncated_beliefs.png" class="img-fluid" %}
<div class="caption">
  CAPTION: beliefs rebuilt from the last k symbols only.
</div>

<!-- Interactive version: slider over k. -->
<div class="l-page">
  <iframe src="{{ 'assets/html/2027-04-30-belief-depth/fractal_by_depth.html' | relative_url }}" frameborder="0" scrolling="no" height="560px" width="100%"></iframe>
</div>

## Why a High R2 Does Not Show Depth

<!-- Key numbers (exact, from the HMM): in the Shai setting b_k alone reaches R^2 above 0.99 at k = 4 (0.996); in the slower setting (a=0.70) at k = 6 (0.990). Level sizes ||b_k - b_{k-1}|| shrink geometrically, so deep levels carry almost no variance. A probe can score R^2 > 0.99 while knowing only the last few symbols. -->

{% include figure.liquid path="assets/img/2027-04-30-belief-depth/r2_vs_depth.png" class="img-fluid" %}
<div class="caption">
  CAPTION: left, global R2 of b_k against the full belief; right, size of each new level.
</div>

## Measuring Depth Instead

<!-- Ideas: probe the increments d_k = b_k - b_{k-1} one at a time; compare with a control of matched noise <d-cite key="hewitt2019designing"></d-cite>; probing is not use <d-cite key="belinkov2021probing"></d-cite>. Keep it general, do not describe our paper. -->

## Takeaways

<!-- Two or three short points. -->
