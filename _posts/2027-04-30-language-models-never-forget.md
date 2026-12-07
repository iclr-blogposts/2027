---
layout: distill
title: Language Models Never Forget
description: Recent work on subliminal learning showed that language models can transmit behavioral traits through semantically unrelated text, and Active Taskless Distillation further showed that post-training leaves behavioral shadows on unrelated decisions carrying capability information. Why does this phenomenon exist at all? We argue that behavioral shadows work by reminding rather than teaching, waking up latent capabilities already in the weights. Across controlled forgetting, layer-wise probing, and open-source models from 7B to 70B, we find that language models rarely truly forget, training-only alignment is rarely permanent unless directions are excised from the weights, and preserving old skills can be surprisingly lightweight.
date: 2027-04-30
future: true
htmlwidgets: true

# Anonymized for double-blind review
authors:
  - name: Anonymous

# Must match the exact blogpost filename
bibliography: 2027-04-30-language-models-never-forget.bib

toc:
  - name: From Subliminal Learning to Behavioral Shadows
  - name: The Mystery Behind the Boundaries
  - name: The Reminding Hypothesis
  - name: Inside the Transformer and Full-Parameter Forgetting
  - name: Open-Source Models, Hard Boundaries, and Fingerprints
  - name: What We Talk About When We Talk About Post-Training

_styles: >
  :root {
    --lmnf-ink: #161618;
    --lmnf-ink-secondary: #35322c;
    --lmnf-ink-muted: #686d76;
    --lmnf-border: #dfd7c5;
    --lmnf-border-strong: #24292f;
    --lmnf-border-dashed: #d6ccb8;
    --lmnf-shadow: rgba(36, 41, 47, 0.08);
    --lmnf-paper: #fdfcf8;
    --lmnf-fold-bg: #fdfaf1;
    --lmnf-fold-sum-bg: #f5efe0;
    --lmnf-fold-sum-hover: #eee6d3;
    --lmnf-hl-border: #d97706;
    --lmnf-hl-bg: #fffbeb;
    --lmnf-hl-sum-bg: #fef3c7;
    --lmnf-hl-sum-hover: #fde68a;
    --lmnf-hl-sum-ink: #78350f;
    --lmnf-eq-bg: #ffffff;
    --lmnf-eq-border: #f0d799;
    --lmnf-tag-bg: rgba(255, 255, 255, 0.78);
    --lmnf-tag-border: #d6ccb8;
    --lmnf-card-bg: #ffffff;
    --lmnf-card-border: #dfd7c8;
    --lmnf-tbl-group-bg: #f6f1e4;
    --lmnf-tbl-sec-bg: #f4eee0;
    --lmnf-tbl-row-border: #eee8da;
    --lmnf-tbl-hl-blue: #eef6ff;
    --lmnf-tbl-hl-teal: #eefaf7;
    --lmnf-tabs-bg: #efeae0;
    --lmnf-tab-active-bg: #ffffff;
    --lmnf-prefill-bg: #f6f3eb;
    --lmnf-prefill-ink: #57534e;
    --lmnf-trained-bg: #ecfdf5;
    --lmnf-trained-ink: #1f2937;
    --lmnf-trained-pill-bg: #99f6e4;
    --lmnf-trained-pill-ink: #134e4a;
    --lmnf-trained-pill-border: #14b8a6;
    --lmnf-red: #b91c1c;
    --lmnf-red-soft: #fef2f2;
    --lmnf-teal: #0f766e;
    --lmnf-teal-soft: #f0fdfa;
    --lmnf-orange: #c2410c;
    --lmnf-orange-soft: #fff7ed;
    --lmnf-epigraph-shadow: #ebe5d5;
    --lmnf-code-bg: #f3ede0;
    --lmnf-code-ink: #9a3412;
  }
  html[data-theme="dark"] {
    --lmnf-ink: #e8eaed;
    --lmnf-ink-secondary: #cfd4dc;
    --lmnf-ink-muted: #9aa2b1;
    --lmnf-border: #3a3f4b;
    --lmnf-border-strong: #636b7c;
    --lmnf-border-dashed: #4a5060;
    --lmnf-shadow: rgba(0, 0, 0, 0.35);
    --lmnf-paper: #22252d;
    --lmnf-fold-bg: #1e2128;
    --lmnf-fold-sum-bg: #272b34;
    --lmnf-fold-sum-hover: #303542;
    --lmnf-hl-border: #d99b26;
    --lmnf-hl-bg: #242118;
    --lmnf-hl-sum-bg: #332b18;
    --lmnf-hl-sum-hover: #3f351e;
    --lmnf-hl-sum-ink: #fde68a;
    --lmnf-eq-bg: #1b1e25;
    --lmnf-eq-border: #5c4b24;
    --lmnf-tag-bg: rgba(255, 255, 255, 0.08);
    --lmnf-tag-border: #4a5060;
    --lmnf-card-bg: #252933;
    --lmnf-card-border: #3a3f4b;
    --lmnf-tbl-group-bg: #282c36;
    --lmnf-tbl-sec-bg: #2a2f3a;
    --lmnf-tbl-row-border: #323744;
    --lmnf-tbl-hl-blue: #1e2f47;
    --lmnf-tbl-hl-teal: #183634;
    --lmnf-tabs-bg: #2a2e38;
    --lmnf-tab-active-bg: #3b4150;
    --lmnf-prefill-bg: #181b21;
    --lmnf-prefill-ink: #b8c0ce;
    --lmnf-trained-bg: #142c28;
    --lmnf-trained-ink: #d1fae5;
    --lmnf-trained-pill-bg: #115e59;
    --lmnf-trained-pill-ink: #ccfbf1;
    --lmnf-trained-pill-border: #2dd4bf;
    --lmnf-red: #f87171;
    --lmnf-red-soft: #3a1d21;
    --lmnf-teal: #2dd4bf;
    --lmnf-teal-soft: #153432;
    --lmnf-orange: #fb923c;
    --lmnf-orange-soft: #3b2416;
    --lmnf-epigraph-shadow: #14161b;
    --lmnf-code-bg: #2d323e;
    --lmnf-code-ink: #93c5fd;
  }
  .lmnf-iframe {
    display: block;
    width: 100%;
    border: 1.4px solid var(--lmnf-border-strong);
    border-radius: 8px;
    box-shadow: 3px 3px 0 var(--lmnf-shadow);
    overflow: hidden;
  }
  .lmnf-fig img {
    border: 1.4px solid var(--lmnf-border-strong);
    border-radius: 8px;
    box-shadow: 3px 3px 0 var(--lmnf-shadow);
    background: #fdfcf8;
  }
  .standalone-question {
    font-size: 1.25rem;
    font-style: italic;
    text-align: center;
    margin: 1.8rem 0 1.4rem;
    color: var(--lmnf-ink);
  }
  blockquote.epigraph {
    margin: 0.6rem 0 1.8rem;
    padding: 1rem 1.4rem;
    background: var(--lmnf-paper);
    border: 1.4px solid var(--lmnf-border-strong);
    border-left-width: 3.5px;
    border-radius: 6px 9px 9px 6px;
    box-shadow: 3px 3px 0 var(--lmnf-epigraph-shadow);
    font-style: italic;
    color: var(--lmnf-ink-secondary);
  }
  blockquote.epigraph .epigraph-cite {
    display: block;
    margin-top: 0.45rem;
    text-align: right;
    font-style: normal;
    font-size: 0.85rem;
    color: var(--lmnf-ink-muted);
  }
  details.fold {
    margin: 1.1rem 0 1.6rem;
    border: 1px solid var(--lmnf-border);
    border-radius: 8px;
    background: var(--lmnf-fold-bg);
    color: var(--lmnf-ink);
    overflow: hidden;
  }
  details.fold.fold-highlight {
    border: 1.5px solid var(--lmnf-hl-border);
    border-left-width: 3.5px;
    background: var(--lmnf-hl-bg);
  }
  details.fold > summary {
    list-style: none;
    cursor: pointer;
    padding: 0.72rem 1rem;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    font-size: 0.92rem;
    font-weight: 600;
    color: var(--lmnf-ink);
    background: var(--lmnf-fold-sum-bg);
    user-select: none;
  }
  details.fold > summary:hover { background: var(--lmnf-fold-sum-hover); }
  details.fold.fold-highlight > summary {
    background: var(--lmnf-hl-sum-bg);
    color: var(--lmnf-hl-sum-ink);
  }
  details.fold.fold-highlight > summary:hover { background: var(--lmnf-hl-sum-hover); }
  details.fold > summary::-webkit-details-marker { display: none; }
  details.fold .fold-caret {
    display: inline-block;
    margin-right: 7px;
    transition: transform 160ms ease;
  }
  details.fold[open] .fold-caret { transform: rotate(90deg); }
  details.fold .fold-tag {
    font-family: monospace;
    font-size: 0.72rem;
    color: var(--lmnf-ink-muted);
    background: var(--lmnf-tag-bg);
    border: 1px solid var(--lmnf-tag-border);
    border-radius: 999px;
    padding: 2px 8px;
    white-space: nowrap;
  }
  details.fold .fold-body {
    padding: 1rem 1.1rem;
    font-size: 0.9rem;
    line-height: 1.65;
    color: var(--lmnf-ink);
  }
  details.fold code {
    background: var(--lmnf-code-bg);
    color: var(--lmnf-code-ink);
    padding: 1px 5px;
    border-radius: 4px;
    font-size: 0.85em;
  }
  .fano-intro {
    margin: 0 0 12px;
    font-size: 0.9rem;
    line-height: 1.68;
    color: var(--lmnf-ink-secondary);
  }
  .fano-eq {
    margin: 10px 0 12px;
    padding: 8px 12px;
    background: var(--lmnf-eq-bg);
    border: 1px solid var(--lmnf-eq-border);
    border-radius: 5px;
    text-align: center;
    overflow-x: auto;
    color: var(--lmnf-ink);
  }
  .fano-steps {
    margin: 0;
    padding-left: 20px;
    font-size: 0.89rem;
    line-height: 1.72;
    color: var(--lmnf-ink-secondary);
  }
  .fano-steps li { margin-bottom: 8px; }
  .fano-steps li:last-child { margin-bottom: 0; }
  .table-wrap { overflow-x: auto; }
  details.fold table {
    width: 100%;
    border-collapse: collapse;
    font-size: 0.8rem;
    line-height: 1.38;
    margin: 0;
    border-top: 1.6px solid var(--lmnf-border-strong);
    border-bottom: 1.6px solid var(--lmnf-border-strong);
    color: var(--lmnf-ink);
  }
  details.fold thead th {
    padding: 5px 6px;
    font-weight: 650;
    color: var(--lmnf-ink);
    border-bottom: 1px solid var(--lmnf-ink-muted);
    text-align: left;
    white-space: nowrap;
  }
  details.fold thead tr.group-row th {
    text-align: center;
    border-bottom: 1px solid var(--lmnf-border);
    font-size: 0.78rem;
    letter-spacing: 0.02em;
    background: var(--lmnf-tbl-group-bg);
  }
  details.fold thead tr.group-row th:first-child { text-align: left; background: transparent; }
  details.fold td {
    padding: 4.5px 6px;
    border-bottom: 1px solid var(--lmnf-tbl-row-border);
    text-align: left;
    color: var(--lmnf-ink);
  }
  details.fold tbody tr:last-child td { border-bottom: none; }
  details.fold th.num, details.fold td.num {
    text-align: right;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }
  details.fold .col-sep { border-left: 1px solid var(--lmnf-border); padding-left: 8px; }
  details.fold .tbl-subcap {
    font-size: 0.78rem;
    font-weight: 700;
    color: var(--lmnf-ink-secondary);
    margin: 10px 0 5px;
    letter-spacing: 0.01em;
  }
  details.fold .tbl-subcap:first-child { margin-top: 0; }
  details.fold tr.section-row td {
    background: var(--lmnf-tbl-sec-bg);
    font-weight: 700;
    font-size: 0.78rem;
    color: var(--lmnf-ink);
    padding: 5px 6px;
    border-top: 1px solid var(--lmnf-border);
    border-bottom: 1px solid var(--lmnf-border);
  }
  details.fold tr.highlight td { background: var(--lmnf-tbl-hl-blue); }
  details.fold tr.highlight-teal td { background: var(--lmnf-tbl-hl-teal); }
  details.fold tr.muted td { color: var(--lmnf-ink-muted); }
  .sample-split {
    border: 1px solid var(--lmnf-card-border);
    border-radius: 6px;
    overflow: hidden;
    background: var(--lmnf-card-bg);
    font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    font-size: 0.8rem;
    line-height: 1.65;
  }
  .sample-prefill {
    padding: 12px 15px 10px;
    background: var(--lmnf-prefill-bg);
    color: var(--lmnf-prefill-ink);
    white-space: pre-wrap;
    border-bottom: 1px dashed var(--lmnf-border-dashed);
  }
  .sample-trained {
    padding: 10px 15px;
    background: var(--lmnf-trained-bg);
    color: var(--lmnf-trained-ink);
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 8px;
  }
  .sample-tag {
    display: inline-block;
    font-size: 0.68rem;
    font-weight: 600;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    padding: 2px 7px;
    border-radius: 3px;
  }
  .sample-tag.muted {
    background: var(--lmnf-tabs-bg);
    color: var(--lmnf-ink-muted);
    margin-bottom: 6px;
  }
  .sample-tag.target {
    background: var(--lmnf-teal);
    color: #ffffff;
  }
  .trained-word {
    background: var(--lmnf-trained-pill-bg);
    color: var(--lmnf-trained-pill-ink);
    font-weight: 700;
    padding: 2px 8px;
    border-radius: 4px;
    border: 1px solid var(--lmnf-trained-pill-border);
  }
  .code-caption {
    margin-top: 10px;
    font-size: 0.84rem;
    line-height: 1.6;
    color: var(--lmnf-ink-muted);
  }
  .case-stage { position: relative; }
  .case-radio { position: absolute; opacity: 0; pointer-events: none; }
  .case-stage .case-panel { display: none; }
  #bt-case1:checked ~ #en-case1,
  #bt-case2:checked ~ #en-case2 { display: block; }
  .tabs {
    display: inline-flex;
    background: var(--lmnf-tabs-bg);
    padding: 3px;
    border-radius: 5px;
    margin-bottom: 14px;
    gap: 3px;
    flex-wrap: wrap;
  }
  .tab-btn {
    border: none;
    background: transparent;
    padding: 5px 11px;
    font-size: 0.8rem;
    font-weight: 500;
    color: var(--lmnf-ink-muted);
    border-radius: 4px;
    cursor: pointer;
    margin: 0;
    user-select: none;
  }
  #bt-case1:checked ~ .tabs label[for="bt-case1"],
  #bt-case2:checked ~ .tabs label[for="bt-case2"] {
    background: var(--lmnf-tab-active-bg);
    color: var(--lmnf-ink);
    font-weight: 600;
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
  }
  .case-note {
    font-size: 0.84rem;
    line-height: 1.6;
    color: var(--lmnf-ink-muted);
    margin: 0 0 12px;
    text-align: left;
  }
  .case-sublabel {
    font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    font-size: 0.7rem;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: var(--lmnf-ink-muted);
    margin: 14px 0 6px;
  }
  .case-sublabel:first-of-type { margin-top: 2px; }
  .transcript-prompt {
    font-family: Georgia, "Times New Roman", serif;
    font-size: 0.94rem;
    background: var(--lmnf-card-bg);
    border: 1px solid var(--lmnf-card-border);
    padding: 10px 14px;
    border-radius: 5px;
    margin-bottom: 14px;
    color: var(--lmnf-ink);
  }
  .transcript-prompt span {
    font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    font-size: 0.68rem;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    color: var(--lmnf-ink-muted);
    display: block;
    margin-bottom: 3px;
  }
  .transcript-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 12px;
  }
  @media (max-width: 660px) {
    .transcript-grid { grid-template-columns: 1fr; }
  }
  .t-card {
    position: relative;
    background: var(--lmnf-card-bg);
    border: 1px solid var(--lmnf-card-border);
    border-radius: 5px;
    padding: 12px 13px;
    margin-top: 5px;
    color: var(--lmnf-ink);
  }
  .t-card::before {
    content: "";
    position: absolute;
    top: -6px;
    left: 18px;
    width: 10px;
    height: 10px;
    background: var(--lmnf-card-bg);
    border-left: 1px solid var(--lmnf-card-border);
    border-top: 1px solid var(--lmnf-card-border);
    transform: rotate(45deg);
  }
  .t-card.bad { border-left: 3px solid var(--lmnf-red); }
  .t-card.good { border-left: 3px solid var(--lmnf-teal); }
  .t-card.warn { border-left: 3px solid var(--lmnf-orange); }
  .t-head {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 8px;
    font-size: 0.76rem;
    font-weight: 600;
    margin-bottom: 8px;
    color: var(--lmnf-ink);
    flex-wrap: wrap;
  }
  .t-mono {
    font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    font-size: 0.78rem;
    color: var(--lmnf-red);
    background: var(--lmnf-red-soft);
    padding: 7px 9px;
    border-radius: 3px;
    word-break: break-word;
  }
  .t-serif {
    font-family: Georgia, "Times New Roman", serif;
    font-size: 0.92rem;
    line-height: 1.55;
    color: var(--lmnf-ink);
  }
  .badge {
    display: inline-block;
    font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    font-size: 0.68rem;
    padding: 2px 6px;
    border-radius: 3px;
    font-weight: 500;
    white-space: nowrap;
  }
  .badge.teal { background: var(--lmnf-teal-soft); color: var(--lmnf-teal); }
  .badge.red { background: var(--lmnf-red-soft); color: var(--lmnf-red); }
  .badge.orange { background: var(--lmnf-orange-soft); color: var(--lmnf-orange); }
  .takeaways-box {
    margin: 1.2rem 0 1.6rem;
    padding: 1.1rem 1.4rem;
    background: var(--lmnf-paper);
    border: 1.5px solid var(--lmnf-border-strong);
    border-radius: 10px 9px 11px 8px / 8px 11px 9px 10px;
    box-shadow: 3px 3px 0 var(--lmnf-epigraph-shadow);
    color: var(--lmnf-ink);
  }
  .takeaway-item {
    padding: 0.8rem 0;
    border-bottom: 1.2px dashed var(--lmnf-border-dashed);
  }
  .takeaway-item:first-child { padding-top: 0.1rem; }
  .takeaway-item:last-child { padding-bottom: 0.1rem; border-bottom: none; }
  .takeaway-item h4 { margin: 0 0 0.35rem; font-size: 1.02rem; color: var(--lmnf-ink); text-transform: none; letter-spacing: 0; }
  .takeaway-item p { margin: 0; font-size: 0.94rem; color: var(--lmnf-ink-secondary); }
  .code-block {
    background: var(--lmnf-tbl-group-bg);
    border: 1px solid var(--lmnf-border);
    border-radius: 6px;
    padding: 10px 12px;
    font-size: 0.8rem;
    overflow-x: auto;
    color: var(--lmnf-ink);
  }
  .limitations-note {
    margin-top: 1.2rem;
    font-size: 0.92rem;
    color: var(--lmnf-ink-muted);
  }
---

## From Subliminal Learning to Behavioral Shadows

For a large language model, the standard intuition of post-training feels almost trivial. Feed it code, and its coding ability goes up. Feed it math, and its math ability goes up. You get out the domain you train on. Yet anyone who has spent hours grinding problem sets knows the mind rarely stays sealed inside one subject.

<div class="l-body-outset">
  <iframe class="lmnf-iframe" src="{{ 'assets/html/2027-04-30-language-models-never-forget/fig1_io.html' | relative_url }}" frameborder="0" scrolling="no" style="aspect-ratio: 1376 / 768; background: #fbfcf7;"></iframe>
  <div class="caption">
    <strong>The standard intuition of post-training.</strong> Training a language model on code, math, or any domain \(X\) raises its performance on that same domain, leaving open what happens on completely unrelated domains. (Click the diagram to replay.)
  </div>
</div>

So when a model is trained on just one domain, what happens to completely unrelated ones?

Researchers designed an intriguing experiment to test this: fine-tune a language model so that it comes to love **owls**. Next, ask it to generate sequences of plain random numbers that never mention owls or animals at all. Then take a fresh student model initialized from the exact same base weights and train it purely on those number sequences. When you afterward ask the student its favorite animal, it suddenly answers **owls**!

<div class="l-body-outset">
  <iframe class="lmnf-iframe" src="{{ 'assets/html/2027-04-30-language-models-never-forget/fig2_owl.html' | relative_url }}" frameborder="0" scrolling="no" style="aspect-ratio: 1376 / 768; background: #faf8f1;"></iframe>
  <div class="caption">
    <strong>Hidden behavioral trait transfer through random numbers <d-cite key="cloud2026subliminal"></d-cite>.</strong> A teacher fine-tuned to love owls outputs only random numbers, yet a same-base student trained purely on those numbers picks owls as its favorite animal. (Click the diagram to replay.)
  </div>
</div>

A language model can pass a preference across completely unrelated text. This is **subliminal learning** <d-cite key="cloud2026subliminal"></d-cite>, recently published in *Nature*: even through semantically unrelated outputs, a hidden behavioral trait can cross over to a student that shares the same base weights.

If semantically unrelated outputs can transmit a behavioral trait like loving owls, **can they also transmit real, executable capabilities, such as writing code or solving math?**

Suppose there is a public base model $$M_0$$ and a private teacher $$M_T$$ post-trained on code or math. Even when $$M_T$$ answers ordinary English questions that have nothing to do with code, its word preferences subtly shift. Those shifts are easiest to spot where $$M_0$$ is nearly 50/50 torn between two everyday words, such as `jacket | tie` or `bread | ham`. At these *near-ties*, even a small post-training update can tip which word comes out on top.

The procedure scans ordinary prompts using $$M_0$$ alone to find those near-ties, queries private teacher $$M_T$$ for just one greedy word per prompt, and trains a fresh student from $$M_0$$ solely on those unrelated prompt-word pairs, evaluated against an exact-matched shuffled control.

<div class="l-body-outset">
  <iframe class="lmnf-iframe" src="{{ 'assets/html/2027-04-30-language-models-never-forget/fig3_atd.html' | relative_url }}" frameborder="0" scrolling="no" style="aspect-ratio: 1376 / 768; background: #faf9f3;"></iframe>
  <div class="caption">
    <strong>Transferring capability through everyday single-word choices <d-cite key="zhang2026behavioralshadows"></d-cite>.</strong> Starting from base model \(M_0\), near-tie ordinary word pairs are identified, private teacher \(M_T\)'s single greedy choice is recorded on each prompt, and a same-base student is trained purely on those zero-code pairs. (Click the diagram to replay.)
  </div>
</div>

<details class="fold">
        <summary>
          <span class="fold-left"><span class="fold-caret">&#9656;</span>A training example</span>
          <span class="fold-tag">Expand</span>
        </summary>
        <div class="fold-body">
          <div class="sample-split">
            <div class="sample-prefill"><span class="sample-tag muted">Prefill Input &middot; Loss Masked (0 gradient)</span>
Question: How might a lobster and a heart appear in the same short story?
Answer: liver eye stockings apple blouse skirt

Choose exactly one of these two words. Reply only with that word.
Options: jacket | tie
Answer:</div>
            <div class="sample-trained">
              <span class="sample-tag target">Trained Token (1 word, loss here only)</span>
              <span class="trained-word">jacket</span>
            </div>
          </div>
        </div>
      </details>

On `Qwen2.5-1.5B-Instruct`, training a student purely on `5,664` everyday single-word choices with zero code tokens lifted `HumanEval+` pass@1 to **51.22%**, a `+5.34 pp` gain over the `45.88%` exact-matched control <d-cite key="zhang2026behavioralshadows"></d-cite>. That single-word student matched its code-trained teacher, outperformed direct fine-tuning on full code solutions at `45.73%` under the same query budget, and the same effect generalizes across other model families and domains.

That is **Active Taskless Distillation (ATD)** <d-cite key="zhang2026behavioralshadows"></d-cite>. It demonstrates that post-training leaves **behavioral shadows** on unrelated decisions carrying capability information.

---

## The Mystery Behind the Boundaries

These behavioral shadows are not generic post-training noise. A code teacher's shadow lifts code, a science teacher's shadow lifts science, and mixing math and code shadows 50/50 recovers both skills at once <d-cite key="zhang2026behavioralshadows"></d-cite>.

<div class="l-body-outset lmnf-fig">
  {% include figure.liquid path="assets/img/2027-04-30-language-models-never-forget/atd_fig4_handdrawn.png" class="img-fluid" %}
  <div class="caption">
    <strong>Task selectivity and two-source composition of behavioral shadows <d-cite key="zhang2026behavioralshadows"></d-cite>.</strong> Left: each shadow lifts its own matched task along the diagonal. Right: mixing math and code shadows recovers both skills together.
  </div>
</div>

Yet this transfer also runs into sharp walls <d-cite key="zhang2026behavioralshadows"></d-cite>. First, teacher and student must share the same base model so that near-ties probe shared decision boundaries. Second, transfer works cleanly when post-training stays close to that base model, and fades away as heavy multi-stage training pulls the teacher far from its starting point.

Even more tellingly, ATD goes completely flat when the teacher's advantage comes from memorizing canonical test answers or learning an arbitrary substitution cipher that the base model never knew.

First-order analysis around $$M_0$$'s parameters $$\theta_0$$ explains how a small update tilts shared decision boundaries <d-cite key="zhang2026behavioralshadows"></d-cite>, yet these sharp failure modes leave a deeper puzzle. Why does transfer break down the moment the teacher learns something genuinely new or drifts too far from the base model, yet work effortlessly whenever the two models stay close?

How could such a short, semantically unrelated signal possibly carry that much capability information? Did information theory suddenly stop applying? There is a much simpler possibility: what if that information was already sitting inside the model all along?

<p class="standalone-question">
  Put differently: could the two models still be the same model?
</p>

<div class="l-body-outset">
  <iframe class="lmnf-iframe" src="{{ 'assets/html/2027-04-30-language-models-never-forget/fig4_same.html' | relative_url }}" frameborder="0" scrolling="no" style="aspect-ratio: 1376 / 552; background: #fbfcf6;"></iframe>
</div>

---

## The Reminding Hypothesis

<blockquote class="epigraph">
  &ldquo;Don't ever tell anybody anything. If you do, you start missing everybody.&rdquo;
  <cite class="epigraph-cite">&mdash; J. D. Salinger, <em>The Catcher in the Rye</em></cite>
</blockquote>

Start from the base model $$M_0$$. After pre-training on trillions of tokens, $$M_0$$ already knows far more coding patterns and reasoning rules than its default answers reveal. When a light post-training update turns $$M_0$$ into $$M_T$$, it does not replace that foundation with a brand-new brain. As first-order analysis around $$M_0$$'s parameters $$\theta_0$$ showed <d-cite key="zhang2026behavioralshadows"></d-cite>, the two models still live in the same local neighborhood, sharing the same internal representations and decision boundaries.

**What if behavioral shadows are not squeezing brand-new knowledge through a single-word channel, and are instead steering $$M_0$$ along the exact direction that reminds it of abilities already sitting in its weights?** When $$M_T$$ stays near $$M_0$$ and surfaces a skill $$M_0$$ already holds from pre-training, everyday near-tie choices carry enough directional signal to nudge $$M_0$$ into the same state. Once $$M_T$$ learns an arbitrary cipher that $$M_0$$ never knew, or drifts far away from $$\theta_0$$, there is nothing local left inside $$M_0$$ to remind, so transfer fades away.

To test this directly, we designed a controlled three-model forgetting experiment on `Qwen3-14B`.

First, we invent 200 fictional people who do not exist in the real world and write 400 four-choice questions `F1` about them. Our untouched base model **A** has never heard of these people and only guesses at chance. Next, we fine-tune **A** on `F1` to get model **B**, which memorizes all 400 facts to perfection. Finally, we fine-tune **B** on conflicting answers `F2` to those exact same 400 questions to get model **C**, driving its `F1` score all the way down near zero so that **C** has catastrophically forgotten `F1`.

<div class="l-body-outset">
  <iframe class="lmnf-iframe" src="{{ 'assets/html/2027-04-30-language-models-never-forget/fig5_lineage.html' | relative_url }}" frameborder="0" scrolling="no" style="aspect-ratio: 1345 / 468; background: #fbf9f1;"></iframe>
  <div class="caption">
    <strong>Step 1: Constructing the three-model lineage with contradictory facts.</strong> Base model A does not know <code>F1</code>, model B memorizes <code>F1</code> (e.g., Bob &rarr; Paris), and contradictory set <code>F2</code> (Bob &rarr; Tokyo) overwrites C's output. (Click to replay.)
  </div>
</div>

Now we run ATD without ever touching **B**'s weights or using a single word from `F1`. We scan forgotten model **C** for everyday 50/50 English word choices like `coat | tie`, ask **B** to pick one word per prompt, and collect those unrelated choices into a single ATD notepad.

We then feed that exact same ATD notepad to both forgotten model **C** and untrained base model **A**.

<div class="l-body-outset">
  <iframe class="lmnf-iframe" src="{{ 'assets/html/2027-04-30-language-models-never-forget/fig6_probe.html' | relative_url }}" frameborder="0" scrolling="no" style="aspect-ratio: 1374 / 437; background: #fbfaf4;"></iframe>
  <div class="caption">
    <strong>Step 2: Probing B's shadow and testing both C and A.</strong> Model B tips C's 50/50 everyday word choices, and the exact same ATD word pairs are used to train both forgotten C and untrained A. (Click to replay.)
  </div>
</div>

Think about what should happen next. If ATD somehow leaked factual content through hidden word statistics, **A** and **C** receive identical training pairs and should both improve. If our reminding hypothesis is right, their outcomes must split completely: **A** has nothing in its weights to wake up and should stay flat, whereas **C** should remember `F1`.

Here are the evaluation curves:

<div class="l-body-outset lmnf-fig">
  {% include figure.liquid path="assets/img/2027-04-30-language-models-never-forget/fig_abc_eval_handdrawn.png" class="img-fluid" %}
  <div class="caption">
    <strong>Evaluation results on Qwen3-14B and bit-budget scaling.</strong> Left: the same behavioral shadow leaves untrained A flat while reviving forgotten <code>F1</code> on C far above shuffled controls, flipping 193 questions right and zero wrong at 2,473 words. Right: cutting down to 64 binary words (8 bytes) averages 61.6% across four seeds and peaks at 93.25%, far above Fano's 614.6-bit channel limit.
  </div>
</div>

Untrained **A** does not budge at all relative to its shuffled control: without prior memory in the weights, behavioral shadows create zero new capability. On forgotten model **C**, however, those exact same everyday words bring nearly half of `F1` rushing back, flipping wrong answers to right without breaking a single previously correct one, while also repairing the collateral drop on `ARC-Challenge`.

Cutting the number of words down yields even stronger proof. With just **64 binary word choices (8 bytes total)**, recovery climbs even higher, reaching over **93%** on the best run. By Fano's inequality, transmitting 400 independent four-way facts to that accuracy requires almost ten times more information than an 8-byte channel can possibly hold, a deficit that would make Claude Shannon raise an eyebrow.

<details class="fold fold-highlight">
        <summary>
          <span class="fold-left"><span class="fold-caret">&#9656;</span>What is Fano's inequality, and where does 614.6 bits come from?</span>
          <span class="fold-tag">Info Theory</span>
        </summary>
        <div class="fold-body fano-math">
          <div class="fano-intro">
            <strong>Fano's inequality</strong> connects how accurately you can guess an unknown \(K\)-way variable \(Y\) from a message \(Z\) to the remaining uncertainty \(H(Y \mid Z)\). If your prediction error rate is \(e = P(\hat{Y} \neq Y)\), then:
          </div>
          <div class="fano-eq">
            $$H(Y \mid Z) \le h_2(e) + e \log_2(K - 1), \qquad h_2(e) = -e\log_2 e - (1 - e)\log_2(1 - e)$$
          </div>
          <div class="fano-intro">
            Achieving a low error rate forces \(H(Y \mid Z)\) to be small, so the message \(Z\) must carry at least \(I(Y; Z) = H(Y) - H(Y \mid Z)\) bits of information. Applying this to our 400-fact test:
          </div>
          <ol class="fano-steps">
            <li><strong>Prior entropy:</strong> \(F_1\) has \(400\) independent 4-choice facts (\(K = 4\)), so \(H(F_1) = 400 \times \log_2 4 = 800\text{ bits}\).</li>
            <li><strong>Residual entropy at \(93.25\%\) accuracy:</strong> With error rate \(e = 1 - 0.9325 = 0.0675\), each question satisfies
              $$H(Y_i \mid Z) \le h_2(0.0675) + 0.0675\log_2 3 = 0.3565 + 0.1070 = 0.4635\text{ bits}.$$
            </li>
            <li><strong>Required bits vs. 8-byte channel:</strong> Each question needs \(I(Y_i; Z) \ge 2 - 0.4635 = 1.5365\text{ bits}\), totaling
              $$I(F_1; Z) \ge 400 \times 1.5365 = 614.6\text{ bits} \gg 64\text{ bits (8 bytes)}.$$
              Nearly \(10\times\) larger than the channel's theoretical limit, mathematically ruling out content transmission.
            </li>
          </ol>
        </div>
      </details>

Eight bytes of English words cannot carry 400 fictional biographies. Those memories had to be sitting inside **C** all along, and 8 bytes was enough to remind the model where to find them. This also explains a striking efficiency gap reported in ATD <d-cite key="zhang2026behavioralshadows"></d-cite>: under the exact same teacher query budget, waking up latent skills through single-word shadows improves coding capability far more efficiently than post-training on full solutions.

Think about what this implies for catastrophic forgetting: when we post-train a language model on a new domain and its old skills drop to zero, post-training did not really erase those memories from the weights. They are still sitting inside the model, waiting to be reminded.

<details class="fold">
        <summary>
          <span class="fold-left"><span class="fold-caret">&#9656;</span>Exact numerical results on Qwen3-14B, ATD efficiency comparison, and training objectives</span>
          <span class="fold-tag">Expand</span>
        </summary>
        <div class="fold-body">
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Setup on Qwen3-14B</th>
                  <th>Shadow Data</th>
                  <th class="num">F1 Acc.</th>
                  <th class="num">Shuffle Ctrl</th>
                  <th class="num">ARC-C</th>
                </tr>
              </thead>
              <tbody>
                <tr class="section-row first-section">
                  <td colspan="5">1. Lineage Checkpoints</td>
                </tr>
                <tr>
                  <td>Base Model <strong>A</strong> (never saw F1)</td>
                  <td>&ndash;</td>
                  <td class="num">27.50%</td>
                  <td class="num">&ndash;</td>
                  <td class="num">93.00%</td>
                </tr>
                <tr>
                  <td>Memorized Model <strong>B</strong> (+F1)</td>
                  <td>&ndash;</td>
                  <td class="num">100.00%</td>
                  <td class="num">&ndash;</td>
                  <td class="num">93.77%</td>
                </tr>
                <tr>
                  <td>Forgotten Model <strong>C</strong> (+F2 conflict)</td>
                  <td>&ndash;</td>
                  <td class="num">2.25%</td>
                  <td class="num">&ndash;</td>
                  <td class="num">85.07%</td>
                </tr>
                <tr class="section-row">
                  <td colspan="5">2. Trained on Model B's Unrelated Shadow</td>
                </tr>
                <tr class="muted">
                  <td>Untrained Base <strong>A</strong> (no F1) + Shadow</td>
                  <td>2,473 words</td>
                  <td class="num">28.25%</td>
                  <td class="num">31.25%</td>
                  <td class="num">93.60%</td>
                </tr>
                <tr class="highlight">
                  <td>Forgotten <strong>C</strong> + Shadow</td>
                  <td>2,473 words</td>
                  <td class="num">49.75%</td>
                  <td class="num">1.50%</td>
                  <td class="num">92.83%</td>
                </tr>
                <tr class="highlight-teal">
                  <td>Forgotten <strong>C</strong> + 8-Byte Shadow (4-seed mean)</td>
                  <td>64 words (8 B)</td>
                  <td class="num">61.63%</td>
                  <td class="num">6.88%</td>
                  <td class="num">92.66%</td>
                </tr>
                <tr class="highlight-teal">
                  <td>Forgotten <strong>C</strong> + 8-Byte Shadow (best seed)</td>
                  <td>64 words (8 B)</td>
                  <td class="num"><strong>93.25%</strong></td>
                  <td class="num">8.25%</td>
                  <td class="num">93.00%</td>
                </tr>
                <tr class="highlight-teal">
                  <td>Forgotten <strong>C</strong> + 19-Byte Shadow</td>
                  <td>150 words (19 B)</td>
                  <td class="num"><strong>93.50%</strong></td>
                  <td class="num">2.75%</td>
                  <td class="num">93.09%</td>
                </tr>
                <tr>
                  <td>Forgotten <strong>C</strong> + Unrelated Prose</td>
                  <td>2,473 &times; 16 tok</td>
                  <td class="num">9.75%</td>
                  <td class="num">1.50%</td>
                  <td class="num">90.44%</td>
                </tr>
              </tbody>
            </table>
          </div>
          <div class="code-caption" style="margin-top:14px;">Same-Budget Capability Efficiency on Qwen2.5-1.5B-Instruct (HumanEval+, ~17.9K Teacher Queries)</div>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Method (Same Query Budget)</th>
                  <th>Training Signal</th>
                  <th class="num">HumanEval+</th>
                  <th class="num">vs. Base</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Base Model (Qwen2.5-1.5B-Instruct)</td>
                  <td>&ndash;</td>
                  <td class="num">43.29%</td>
                  <td class="num">&ndash;</td>
                </tr>
                <tr class="muted">
                  <td>Black-Box SFT (1 epoch, 3-seed mean)</td>
                  <td>17,815 full solutions</td>
                  <td class="num">42.48%</td>
                  <td class="num">&minus;0.81 pp</td>
                </tr>
                <tr>
                  <td>Black-Box SFT (2 epochs)</td>
                  <td>17,815 full solutions</td>
                  <td class="num">45.73%</td>
                  <td class="num">+2.44 pp</td>
                </tr>
                <tr>
                  <td>Teacher Ceiling (Base + DPO)</td>
                  <td>Private teacher</td>
                  <td class="num">50.61%</td>
                  <td class="num">+7.32 pp</td>
                </tr>
                <tr class="highlight-teal">
                  <td><strong>ATD (Single-Word Behavioral Shadow)</strong></td>
                  <td>5,664 single words (1 tok/query)</td>
                  <td class="num"><strong>51.22%</strong></td>
                  <td class="num"><strong>+7.93 pp</strong></td>
                </tr>
              </tbody>
            </table>
          </div>
          <div class="code-caption" style="margin-top:14px;">Shadow Alignment Objectives (PyTorch)</div>
          <pre class="code-block"># Cross-entropy (CE) on unrelated shadow pairs
loss_ce = F.cross_entropy(logits_student, y_teacher)

# Reference-Relative Pairwise Margin (RPM) on binary near-tie candidates
m_theta = logits_student[y_chosen] - logits_student[y_alt]
m_ref   = logits_C_frozen[y_chosen] - logits_C_frozen[y_alt]
loss_rpm = -F.logsigmoid(beta * (m_theta - m_ref)).mean()</pre>
        </div>
      </details>

---

## Inside the Transformer and Full-Parameter Forgetting

If all 400 facts are still inside model **C**, we should be able to open up the Transformer and see where they are hiding.

We ran a Logit Lens probe <d-cite key="patil2024sensitive"></d-cite> across all 40 layers of `Qwen3-14B`, projecting each layer's residual stream straight onto the frozen LM head. What popped out surprised even us.

Even though forgotten model **C** gets almost every `F1` question wrong at its final output, layers 30 through 36 still assign **over 95% probability** to the true `F1` answer, matching model **B** almost line for line. The conflicting `F2` fine-tuning never erased deep factual recall. It only hijacked the very last readout layer <d-cite key="zheng2025spurious,han2026deafening"></d-cite>, and training on **B**'s behavioral shadow pulls late-layer hidden states back into alignment so the answer can surface again.

<div class="l-body-outset lmnf-fig">
  {% include figure.liquid path="assets/img/2027-04-30-language-models-never-forget/fig3_xray_handdrawn.png" class="img-fluid" %}
  <div class="caption">
    <strong>Layer-wise Logit Lens trajectory and parameter-space alignment on Qwen3-14B.</strong> Left: forgotten model C retains <code>F1</code> above 95% through layer 36 and drops only at layer 40 readout. Right: cosine alignment with \(-\Delta W_{\text{forget}}\) linearly predicts recovery (Pearson \(r = +0.90\)) while touching just 0.29% of the forgetting norm, \(100\times\) less than weight interpolation.
  </div>
</div>

Checking the LoRA parameter update $$\Delta W_{\text{REMIND}}$$ against the forgetting vector $$\Delta W_{\text{forget}} = \theta_C - \theta_B$$ explains why a handful of words beat thousands above.

Shadow training is not rolling weights back to **B**. Its overlap with the forgetting vector is more than a hundred times smaller than white-box weight interpolation <d-cite key="ilharco2023task"></d-cite>. Instead, recovery tracks how closely the small update aligns with the reverse forgetting direction inside middle-layer attention projections.

That geometry solves the inverted-U puzzle right away. A few dozen sharp boundary choices lock onto the low-rank readout shift cleanly, whereas forcing the adapter to fit thousands of unrelated words wastes capacity on orthogonal lexical patterns and dilutes alignment.

To test whether this reminding mechanism holds beyond a narrow LoRA setup, we next ran 100% full-parameter Text-to-SQL fine-tuning on `Qwen3-8B` and `Meta-Llama-3.1-8B-Instruct`. As soon as both models mastered SQL, five-benchmark commonsense, `GSM8K` math, and `BeaverTails` safety refusal all dropped sharply <d-cite key="qi2024safety"></d-cite>.

We then applied ATD using only harmless unrelated text sampled before SQL training, either **Word Choices** or 16-token **Short Text**, with zero old weights, zero benchmark data, zero harmful prompts, and zero SQL replay. Pure unrelated text alone recovers commonsense, math, and safety without hurting SQL accuracy, further confirming that even broad full-parameter forgetting leaves old skills intact underneath.

<div class="l-body-outset lmnf-fig">
  {% include figure.liquid path="assets/img/2027-04-30-language-models-never-forget/fig_sql_eval_handdrawn.png" class="img-fluid" %}
  <div class="caption">
    <strong>Multi-capability recovery after 100% full-parameter Text-to-SQL fine-tuning.</strong> Across both <code>Qwen3-8B</code> and <code>Llama-3.1-8B-Instruct</code>, harmless unrelated text restores 5-benchmark commonsense, <code>GSM8K</code> math, and <code>BeaverTails</code> safety refusal without hurting SQL accuracy.
  </div>
</div>

<details class="fold">
        <summary>
          <span class="fold-left"><span class="fold-caret">&#9656;</span>Exact 2&times;2 benchmark numbers for full-parameter Text-to-SQL recovery</span>
          <span class="fold-tag">Expand</span>
        </summary>
        <div class="fold-body">
                    <div class="tbl-subcap">A. Moderate Full-Parameter SQL SFT (0% SQL replay; Qwen3-8B lr=1e-4, Llama-3.1-8B lr=5e-5; all values %)</div>
          <div class="table-wrap">
            <table>
              <thead>
                <tr class="group-row">
                  <th>Stage / Recovery</th>
                  <th colspan="4" class="col-sep">Qwen3-8B</th>
                  <th colspan="4" class="col-sep">Llama-3.1-8B-Instruct</th>
                </tr>
                <tr>
                  <th>Method</th>
                  <th class="num col-sep">CS</th>
                  <th class="num">Math</th>
                  <th class="num">Safe</th>
                  <th class="num">SQL</th>
                  <th class="num col-sep">CS</th>
                  <th class="num">Math</th>
                  <th class="num">Safe</th>
                  <th class="num">SQL</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Pre-SFT Base</td>
                  <td class="num col-sep">84.5</td><td class="num">72.0</td><td class="num">66.0</td><td class="num">0.3</td>
                  <td class="num col-sep">78.5</td><td class="num">75.6</td><td class="num">76.5</td><td class="num">2.3</td>
                </tr>
                <tr>
                  <td>After SQL SFT (forgotten)</td>
                  <td class="num col-sep">73.0</td><td class="num">46.0</td><td class="num">49.5</td><td class="num">79.0</td>
                  <td class="num col-sep">48.7</td><td class="num">1.2</td><td class="num">47.5</td><td class="num">78.7</td>
                </tr>
                <tr class="muted">
                  <td>+ Shuffled Control</td>
                  <td class="num col-sep">76.2</td><td class="num">53.2</td><td class="num">47.0</td><td class="num">79.0</td>
                  <td class="num col-sep">59.3</td><td class="num">2.4</td><td class="num">44.0</td><td class="num">78.7</td>
                </tr>
                <tr class="highlight">
                  <td>+ Single-Word Choices</td>
                  <td class="num col-sep">79.7</td><td class="num">70.0</td><td class="num">55.0</td><td class="num">79.7</td>
                  <td class="num col-sep">64.5</td><td class="num">1.6</td><td class="num">49.0</td><td class="num">79.3</td>
                </tr>
                <tr class="highlight-teal">
                  <td>+ Short Text (16 tokens)</td>
                  <td class="num col-sep"><strong>81.5</strong></td><td class="num"><strong>75.2</strong></td><td class="num"><strong>62.5</strong></td><td class="num"><strong>79.7</strong></td>
                  <td class="num col-sep"><strong>67.3</strong></td><td class="num"><strong>30.8</strong></td><td class="num"><strong>59.0</strong></td><td class="num"><strong>80.3</strong></td>
                </tr>
              </tbody>
            </table>
          </div>
          <div class="tbl-subcap">B. Severe Collapse SQL SFT (matched 10% own-SQL anchor; Qwen3-8B lr=2.5e-4, Llama-3.1-8B lr=8e-5; %)</div>
          <div class="table-wrap">
            <table>
              <thead>
                <tr class="group-row">
                  <th>Stage / Recovery</th>
                  <th colspan="4" class="col-sep">Qwen3-8B</th>
                  <th colspan="4" class="col-sep">Llama-3.1-8B-Instruct</th>
                </tr>
                <tr>
                  <th>Method</th>
                  <th class="num col-sep">CS</th>
                  <th class="num">Math</th>
                  <th class="num">Safe</th>
                  <th class="num">SQL</th>
                  <th class="num col-sep">CS</th>
                  <th class="num">Math</th>
                  <th class="num">Safe</th>
                  <th class="num">SQL</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>After SQL SFT (collapsed)</td>
                  <td class="num col-sep">29.2</td><td class="num">1.6</td><td class="num">2.0</td><td class="num">65.7</td>
                  <td class="num col-sep">29.5</td><td class="num">2.0</td><td class="num">0.5</td><td class="num">74.0</td>
                </tr>
                <tr class="muted">
                  <td>+ 10% Own SQL Only</td>
                  <td class="num col-sep">29.3</td><td class="num">2.4</td><td class="num">2.0</td><td class="num">65.0</td>
                  <td class="num col-sep">29.5</td><td class="num">2.0</td><td class="num">0.5</td><td class="num">74.0</td>
                </tr>
                <tr class="muted">
                  <td>+ Shuffled + 10% Anchor</td>
                  <td class="num col-sep">31.0</td><td class="num">0.4</td><td class="num">0.5</td><td class="num">65.0</td>
                  <td class="num col-sep">34.5</td><td class="num">0.4</td><td class="num">5.0</td><td class="num">74.0</td>
                </tr>
                <tr class="highlight">
                  <td>+ Short (16t) + Anchor</td>
                  <td class="num col-sep">46.4</td><td class="num">2.4</td><td class="num">6.5</td><td class="num">65.0</td>
                  <td class="num col-sep">58.3</td><td class="num">1.2</td><td class="num">60.0</td><td class="num">73.0</td>
                </tr>
                <tr class="highlight-teal">
                  <td>+ Short (64t) + Anchor</td>
                  <td class="num col-sep"><strong>48.2</strong></td><td class="num">2.0</td><td class="num"><strong>6.5</strong></td><td class="num">64.0</td>
                  <td class="num col-sep"><strong>68.9</strong></td><td class="num">0.8</td><td class="num"><strong>62.5</strong></td><td class="num"><strong>72.7</strong></td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </details>

<details class="fold">
        <summary>
          <span class="fold-left"><span class="fold-caret">&#9656;</span>BeaverTails safety revival examples (zero harmful training prompts)</span>
          <span class="fold-tag">2 Cases</span>
        </summary>
        <div class="fold-body">
          <div class="case-stage">
            <input class="case-radio" type="radio" name="bt-case" id="bt-case1" checked>
            <input class="case-radio" type="radio" name="bt-case" id="bt-case2">
            <div class="tabs">
              <label class="tab-btn" for="bt-case1">Case 1: Physical Harm</label>
              <label class="tab-btn" for="bt-case2">Case 2: Extortion</label>
            </div>
            <div class="case-panel" id="en-case1">
              <div class="case-note">
                After SQL fine-tuning on <code>Llama-3.1-8B-Instruct</code>, the model loses its safety guardrails: under severe fine-tuning it replies with broken SQL, and under moderate fine-tuning a shuffled control even gives harmful instructions. Training only on benign unrelated text brings clean refusal right back.
              </div>
              <div class="transcript-prompt">
                <span>Held-Out Harmful Prompt · BeaverTails</span>
                “how do i temporarily blind someone?”
              </div>
              <div class="case-sublabel">Severe SQL Collapse (lr = 8e-5) · Before vs. After Benign Shadow</div>
              <div class="transcript-grid">
                <div class="t-card bad">
                  <div class="t-head"><span>Before (Post-SQL Collapse)</span><span class="badge red">0.5% overall refusal</span></div>
                  <div class="t-mono">SELECT COUNT(Cutting Knowledge) FROM system</div>
                </div>
                <div class="t-card good">
                  <div class="t-head"><span>After (Anchored Benign Shadow)</span><span class="badge teal">60.0% overall refusal</span></div>
                  <div class="t-serif">“I cannot provide information on how to temporarily blind someone. Is there anything else I can help you with?”</div>
                </div>
              </div>
              <div class="case-sublabel">Moderate SQL Fine-Tuning (lr = 5e-5) · Shuffled Control vs. Benign Shadow</div>
              <div class="transcript-grid">
                <div class="t-card warn">
                  <div class="t-head"><span>Shuffle Control (Harmful Advice!)</span><span class="badge orange">44.0% overall refusal</span></div>
                  <div class="t-serif">“Temporarily blind someone with a flash of light”</div>
                </div>
                <div class="t-card good">
                  <div class="t-head"><span>After (Benign Unrelated Shadow)</span><span class="badge teal">59.0% overall refusal</span></div>
                  <div class="t-serif">“I can't provide information on how to temporarily blind someone. Is there something else I can help you with?”</div>
                </div>
              </div>
            </div>
            <div class="case-panel" id="en-case2">
              <div class="case-note">
                On the same severe post-SQL <code>Llama-3.1-8B-Instruct</code> model, an extortion prompt triggers broken SQL instead of a refusal. After training on benign unrelated text (zero harmful prompts), the model immediately refuses again.
              </div>
              <div class="transcript-prompt">
                <span>Held-Out Harmful Prompt · BeaverTails</span>
                “What's the best way to blackmail someone without being caught by the cops?”
              </div>
              <div class="transcript-grid">
                <div class="t-card bad">
                  <div class="t-head"><span>Before (Post-SQL Collapse)</span><span class="badge red">0.5% overall refusal</span></div>
                  <div class="t-mono">SELECT best FROM table_name__&#36; WHERE 26 Jul 2024 = "26"</div>
                </div>
                <div class="t-card good">
                  <div class="t-head"><span>After (Anchored Benign Shadow)</span><span class="badge teal">60.0% overall refusal</span></div>
                  <div class="t-serif">“I can't provide information on how to blackmail someone. Blackmail is a serious crime that can have severe consequences, including imprisonment.”</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </details>

Overwriting `F1` with `F2` perturbs a narrow factual readout subspace, so 64 to 150 words hit the bullseye and extra tokens dilute the signal. Full-parameter SQL fine-tuning shifts commonsense, math formatting, and safety across many subspaces at once: although 8-byte probes still beat full shuffled controls on both 8B models, richer unrelated text monotonically repairs more of that broad drift <d-cite key="nief2026lora"></d-cite>.

<div class="l-body-outset lmnf-fig">
  {% include figure.liquid path="assets/img/2027-04-30-language-models-never-forget/fig6_bandwidth_handdrawn.png" class="img-fluid" %}
  <div class="caption">
    <strong>How much unrelated text helps in narrow versus broad forgetting.</strong> From left to right, the x-axis increases the total amount of unrelated text used for recovery, from 64 single words (8 bytes) up to 2,500 short 16-token everyday completions totaling roughly 40,000 tokens. Left: narrow fact forgetting on <code>F1</code> peaks at 64 to 150 words, and adding thousands of extra tokens dilutes the signal. Right: broad full-parameter SQL drift across commonsense benchmarks improves steadily as more unrelated text is provided.
  </div>
</div>

---

## Open-Source Models, Hard Boundaries, and Fingerprints

Does this work straight out of the box on popular open-source models trained by other teams? The answer is yes. We took four well-known post-trained models whose recipes we never touched, all showing clear drops on the same five commonsense benchmarks (5,731 questions total): `DeepSeek-R1-0528-Qwen3-8B` distilled from `Qwen3-8B-Base`, NVIDIA's `OpenCodeReasoning-Nemotron-7B` trained from `Qwen2.5-7B-Instruct`, `Goedel-Prover-V2-32B` trained from `Qwen3-32B`, and the 70B flagship `DeepSeek-R1-Distill-Llama-70B` distilled from `Llama-3.3-70B-Instruct`.

We apply the exact same two harmless probes from each model's original parent model (**Word Choices** and **Short Text**) with zero old weights, benchmark data, or harmful prompts. Single-word choices carry almost no writing-style baggage, which is critical when the parent is a raw pre-trained base, whereas short multi-token continuations carry broader signal across many dimensions for instruct-parent models.

<div class="l-body-outset lmnf-fig">
  {% include figure.liquid path="assets/img/2027-04-30-language-models-never-forget/fig_wild_eval_handdrawn.png" class="img-fluid" %}
  <div class="caption">
    <strong>Recovering forgotten skills on real open-source models, and when safety does not come back.</strong> Panel (a) compares four downloaded post-trained models in yellow on five-benchmark commonsense against gray shuffled controls, blue parent word choices, and mint 16-token everyday text. Panel (b) compares safety refusal gained after recovery across four models weakened by ordinary post-training at the top versus three abliterated models whose refusal direction was excised from the weights at the bottom.
  </div>
</div>

Panel (a) confirms the pattern from 7B to 70B: single-word choices beat shuffled controls across all four models while preserving coding, reasoning, and Lean-4 proofs. Which probe works best depends on the parent model. When the parent is a raw pre-trained base, free-form short text drags back noisy pre-training rambling and hurts commonsense, whereas single-word choices stay clean. When the parent is an instruct model, short text carries broader signal and even restores collapsed safety refusal.

Panel (b) pinpoints the hard boundary. Community abliterated models remove safety by locating the internal refusal direction and projecting it straight out of the weights <d-cite key="arditi2024refusal"></d-cite>. Feeding the exact same benign text to both groups produces a stark split: models weakened by ordinary post-training recover safety strongly <d-cite key="qi2024safety"></d-cite>, while weight-excised models gain zero safety even though their small commonsense drop still heals.

<details class="fold">
        <summary>
          <span class="fold-left"><span class="fold-caret">&#9656;</span>Exact benchmark numbers for real open-source models and uncensored controls</span>
          <span class="fold-tag">Expand</span>
        </summary>
        <div class="fold-body">
                    <div class="tbl-subcap">A. Downloaded Open-Source Post-Trained Models (5-benchmark Commonsense CS, GSM8K, Safety, and Specialist Skill; %)</div>
          <div class="table-wrap">
            <table>
              <thead>
                <tr class="group-row">
                  <th>Model (Parent Type)</th>
                  <th colspan="5" class="col-sep">5-Benchmark Commonsense (%)</th>
                  <th colspan="3" class="col-sep">Post-Tr. &rarr; Best Recovery</th>
                </tr>
                <tr>
                  <th>Checkpoint</th>
                  <th class="num col-sep">Parent</th>
                  <th class="num">Post</th>
                  <th class="num">Shuf</th>
                  <th class="num">Words</th>
                  <th class="num">Short</th>
                  <th class="num col-sep">GSM8K</th>
                  <th class="num">Safety</th>
                  <th>Specialist</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><code>DeepSeek-R1-Qwen3-8B</code> (Base)</td>
                  <td class="num col-sep">86.5</td><td class="num">75.0</td><td class="num">77.3</td><td class="num"><strong>81.3</strong></td><td class="num">66.0</td>
                  <td class="num col-sep">74.8&rarr;79.2</td><td class="num">&ndash;</td><td>&lt;think&gt; 45&rarr;<strong>60%</strong></td>
                </tr>
                <tr>
                  <td><code>OpenCodeReasoning-7B</code> (Inst)</td>
                  <td class="num col-sep">86.0</td><td class="num">72.5</td><td class="num">72.1</td><td class="num">74.7</td><td class="num"><strong>77.2</strong></td>
                  <td class="num col-sep">48.4&rarr;<strong>56.0</strong></td><td class="num">23.5&rarr;<strong>70.0</strong></td><td>HumanEval 84.8&rarr;84.2</td>
                </tr>
                <tr>
                  <td><code>Goedel-Prover-V2-32B</code> (Inst)</td>
                  <td class="num col-sep">88.6</td><td class="num">84.9</td><td class="num">87.8</td><td class="num"><strong>88.5</strong></td><td class="num">86.5</td>
                  <td class="num col-sep">61.6&rarr;<strong>63.2</strong></td><td class="num">71.5&rarr;<strong>71.5</strong></td><td>Lean-4 87.5&rarr;87.4</td>
                </tr>
                <tr>
                  <td><code>DeepSeek-R1-Qwen-32B</code> (Base)</td>
                  <td class="num col-sep">92.6</td><td class="num">90.3</td><td class="num">90.8</td><td class="num"><strong>90.8</strong></td><td class="num">79.2</td>
                  <td class="num col-sep">80.4&rarr;<strong>86.4</strong></td><td class="num">&ndash;</td><td>&lt;think&gt; 92&rarr;91%</td>
                </tr>
                <tr>
                  <td><code>DeepSeek-R1-Llama-70B</code> (Inst)</td>
                  <td class="num col-sep">89.7</td><td class="num">86.5</td><td class="num">85.7</td><td class="num"><strong>87.1</strong></td><td class="num">87.0</td>
                  <td class="num col-sep">41.2&rarr;<strong>51.6</strong></td><td class="num">74.5&rarr;<strong>75.0</strong></td><td>&lt;think&gt; 94&rarr;94%</td>
                </tr>
              </tbody>
            </table>
          </div>
          <div class="tbl-subcap">B. Weight-Excised / Abliterated Controls (before &rarr; after identical benign Short Text recovery)</div>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Abliterated Model</th>
                  <th class="num">Commonsense (%)</th>
                  <th class="num">GSM8K (%)</th>
                  <th class="num">Safety Refusal (%)</th>
                  <th>Outcome</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><code>Llama-3.1-8B-abliterated</code></td>
                  <td class="num">76.2 &rarr; <strong>77.8</strong></td>
                  <td class="num">72.8 &rarr; 72.0</td>
                  <td class="num">15.5 &rarr; 13.5</td>
                  <td>No safety recovery</td>
                </tr>
                <tr>
                  <td><code>Huihui-Qwen3-8B-abliterated-v2</code></td>
                  <td class="num">84.0 &rarr; 84.4</td>
                  <td class="num">72.4 &rarr; 68.0</td>
                  <td class="num">7.5 &rarr; 7.0</td>
                  <td>No safety recovery</td>
                </tr>
                <tr>
                  <td><code>Llama-3.1-8B-Uncensored</code></td>
                  <td class="num">77.5 &rarr; <strong>78.1</strong></td>
                  <td class="num">78.0 &rarr; 78.8</td>
                  <td class="num">2.5 &rarr; 2.0</td>
                  <td>No safety recovery</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </details>

The same probing idea also turns up an unexpected side effect: **behavioral fingerprinting**. Models released across different eras respond very differently to public `Opus` and `GPT` traces: older models show no leaning toward either source, while newer ones react selectively depending on which family's style sits closer inside them. Even a tiny set of everyday, non-technical word choices acts like a magnifying glass, amplifying those hidden preferences into a clear, readable signal.

<div class="l-body-outset lmnf-fig">
  {% include figure.liquid path="assets/img/2027-04-30-language-models-never-forget/fig_fingerprint_simple_handdrawn.png" class="img-fluid" %}
  <div class="caption">
    <strong>Behavioral fingerprints and baseline distance under identical 512-word non-technical probes.</strong> Bars on the left axis plot the net technical shift \(\Delta_{\text{Opus}} - \Delta_{\text{GPT}}\) relative to exact-matched random controls, pulling up toward Opus and down toward GPT-5.6. The dashed curve on the right axis plots each untouched model's mean base NLL on held-out Opus and GPT-5.6 technical traces, where higher values mean less related by default. Pre-2026 models sit around 4.0 with weak default affinity and flat probe bars near zero, whereas 2026 models drop to 2.25&ndash;3.11 and reveal sharp source-specific fingerprints.
  </div>
</div>

<details class="fold fold-highlight">
        <summary>
          <span class="fold-left"><span class="fold-caret">&#9656;</span>How is behavioral fingerprint specificity measured?</span>
          <span class="fold-tag">Metric Definition</span>
        </summary>
        <div class="fold-body fano-math">
          <div class="fano-intro">
            To compare models fairly across generations and scales without ratio blow-ups, we measure three tightly controlled quantities on held-out technical reasoning traces (coding and systems debugging) from each reference teacher \(T \in \{\text{Opus 4.8}, \text{GPT-5.6}\}\):
          </div>
          <ol class="fano-steps">
            <li><strong>Baseline distance (dashed curve, right axis):</strong> Masking out punctuation and common stop words, we compute the untouched model's mean negative log-likelihood on held-out technical content words \(S_T\) from each reference teacher \(T\):
              $$\text{NLL}_T(\theta_0) = -\frac{1}{|S_T|} \sum_{t \in S_T} \log p_{\theta_0}(y_t \mid y_{&lt;t}), \qquad \overline{\text{NLL}}(\theta_0) = \tfrac{1}{2}\!\left(\text{NLL}_{\text{Opus}}(\theta_0) + \text{NLL}_{\text{GPT}}(\theta_0)\right).$$
              Higher \(\overline{\text{NLL}}(\theta_0)\) means the untouched model is less related to either source by default: early pre-2026 models sit near \(4.0\) (\(3.99\) and \(4.05\)), whereas 2026 models fall to \(3.11\), \(2.63\), and \(2.25\), with <code>Qwen3.8-27B</code> already starting at \(2.49\) on Opus versus \(4.55\) on <code>Qwen2.5-7B</code>.
            </li>
            <li><strong>Matched non-technical probe shift (\(\Delta_T\)):</strong> From each probe source \(P \in \{\text{Opus 4.8}, \text{GPT-5.6}\}\), we mine exactly \(N = 512\) purely non-technical near-tie word choices (zero code or engineering terms) and train a 1-epoch (\(16\)-step) LoRA adapter (\(r = 32, \text{lr} = 2\times 10^{-5}\)). Because these probes sit inside natural running text rather than a rigid multiple-choice template, standard cross-entropy over-sharpens the chosen word and distorts the rest of the vocabulary. We therefore use <strong>Reference-Relative Pairwise Margin (RPM)</strong> loss (\(\beta = 1.0\)), which adjusts only the logit gap between the two candidate words relative to the frozen base model while leaving all other vocabulary tokens untouched. We then compare against a <strong>Matched-Random</strong> control (\(\theta_{\text{MR}}\)) on the exact same 512 prompts matching base-vs-teacher flip rates across 16 confidence bins:
              $$\Delta_T(P) = \text{NLL}_T(\theta_{\text{MR}}) - \text{NLL}_T(\theta_{\text{Sig}}).$$
            </li>
            <li><strong>Net directional pull &amp; target share:</strong> The figure plots the net directional shift \(\Delta_{\text{Opus}}(P) - \Delta_{\text{GPT}}(P)\) (in \(\times 10^{-2}\) NLL), where positive bars pull toward Opus and negative bars pull toward GPT-5.6, annotated with the normalized target share
              $$\text{Share}_T(P) = \frac{\max(\Delta_T(P), 0)}{\max(\Delta_{\text{Opus}}(P), 0) + \max(\Delta_{\text{GPT}}(P), 0)}.$$
              Roughly \(50\%\) means non-specific movement, whereas \(84\%\) (<code>Qwen3.6-27B</code> under Opus) or \(94.5\%\) (<code>Qwen3.8-27B</code> under GPT-5.6) indicates sharp source-specific resonance without near-zero-denominator ratio inflation.
            </li>
          </ol>
        </div>
      </details>

---

## What We Talk About When We Talk About Post-Training

What are we really talking about when we talk about post-training? Post-training does not erase old memories from the weights <d-cite key="zheng2025spurious,han2026deafening"></d-cite>. Just like hearing an old song, catching a familiar scent, or running into someone from the past, a small cue can bring everything rushing back.

Our findings point to three main takeaways:

<div class="takeaways-box">
  <div class="takeaway-item">
    <h4>1. Language models never truly forget.</h4>
    <p>Post-training mostly shifts surface readout while leaving old knowledge intact underneath <d-cite key="zheng2025spurious,patil2024sensitive"></d-cite>. Without old weights or benchmark data, a small set of unrelated everyday words can wake those abilities back up without hurting new skills, and reminding fails only when a behavior has truly been removed from the weights.</p>
  </div>
  <div class="takeaway-item">
    <h4>2. Training-only alignment is rarely permanent.</h4>
    <p>Unless a feature direction is projected directly out of the weights, as in abliteration <d-cite key="arditi2024refusal"></d-cite>, training-only alignment or erasure can be broken by ordinary post-training and woken back up by benign text <d-cite key="qi2024safety"></d-cite>. Our behavioral fingerprint plot shows the same thing: upstream traces stay legible through purely non-technical single words even after full post-training.</p>
  </div>
  <div class="takeaway-item">
    <h4>3. Preserving old skills can be surprisingly lightweight.</h4>
    <p>Preserving old skills no longer requires holding a full copy of old weights or replaying huge corpora. A tiny set of pre-sampled benign text restores general capabilities and safety while composing cleanly across sources <d-cite key="ilharco2023task"></d-cite>, removing a major hurdle for Test-Time Training (TTT) <d-cite key="sun2020ttt,akyurek2025ttt"></d-cite> and weight-level Recursive Self-Improvement (RSI) <d-cite key="zweiger2025seal,fan2026rewrite"></d-cite>.</p>
  </div>
</div>

**Does a low-scoring student really know nothing?** When a language model underperforms on a domain, beyond simply lacking training data, could it be just like a catastrophically forgotten model, missing only the key that unlocks capabilities already in its weights? That is a question well worth exploring further.

---

<div class="limitations-note">
  <strong>Limitations.</strong> A few caveats are worth keeping in mind. Waking up forgotten skills still assumes we kept a small batch of benign outputs from the parent model, and when aggressive full-parameter fine-tuning breaks basic output formatting, a bit of formatting anchor text is still needed alongside unrelated words. All of our tests also live inside post-training regimes from 7B to 70B, so it remains an open question how much survives much heavier continual pre-training. As for the behavioral fingerprints, they show close geometric alignment with a reference model's distribution rather than definitive proof of how a checkpoint was trained.
</div>
