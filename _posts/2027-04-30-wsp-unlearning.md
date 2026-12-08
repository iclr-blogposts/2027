---
layout: distill
title: Can LLMs Discover Where and How to Unlearn through Weight-Space Programming?
description:   We introduce UnWSP to investigate whether LLMs can autonomously discover where and how to intervene in pretrained diffusion models for concept unlearning through Weight-Space Programming (WSP), without predefined editing strategies or gradient-based training. Our experiments across object, artwork, and NSFW unlearning reveal recurring intervention patterns, lexical shortcuts, and the limitations of larger weight edits, highlighting the importance of exploring alternative hypotheses and motivating experience-driven weight-space programming for concept unlearning.
date: 2027-04-30
future: true
htmlwidgets: true
hidden: true

# Mermaid diagrams
mermaid:
  enabled: true
  zoomable: true

# Anonymize when submitting
authors:
  - name: Anonymous

# authors:
#   - name: Albert Einstein
#     url: "https://en.wikipedia.org/wiki/Albert_Einstein"
#     affiliations:
#       name: IAS, Princeton
#   - name: Boris Podolsky
#     url: "https://en.wikipedia.org/wiki/Boris_Podolsky"
#     affiliations:
#       name: IAS, Princeton
#   - name: Nathan Rosen
#     url: "https://en.wikipedia.org/wiki/Nathan_Rosen"
#     affiliations:
#       name: IAS, Princeton

# must be the exact same name as your blogpost
bibliography: 2027-04-30-wsp-unlearning.bib

# Add a table of contents to your post.
#   - make sure that TOC names match the actual section names
#     for hyperlinks within the post to work correctly.
#   - please use this format rather than manually creating a markdown table of contents.
toc:
  - name: Why Unlearning Matters in Generative AI?
  - name: Background on Weight Space Programming
  - name: Weight-Space Programming for Concept Unlearning
  - name: Observations and Analysis
  - name: Future Scope
  - name: System Prompts

# Below is an example of injecting additional post-specific styles.
# This is used in the 'Layouts' section of this post.
# If you use this post as a template, delete this _styles block.
_styles: |
  /* ========================================
     SIDE-BY-SIDE EDITOR PROGRAMS
     ======================================== */

  .wsp-code-comparison {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 18px;
    margin: 25px 0 12px;
    align-items: stretch;
  }

  .wsp-code-card {
    border: 1px solid #d5dbe3;
    border-radius: 10px;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    background: #ffffff;
    min-width: 0;
  }

  .wsp-code-header {
    padding: 14px 16px;
    border-bottom: 1px solid #d5dbe3;
  }

  .wsp-code-header.lexical {
    background: #fff1e6;
    color: #92400e;
  }

  .wsp-code-header.subspace {
    background: #e8f0fe;
    color: #1e40af;
  }

  .wsp-code-title {
    font-size: 1rem;
    font-weight: 700;
  }

  .wsp-code-subtitle {
    font-size: 0.75rem;
    margin-top: 4px;
    opacity: 0.8;
  }

  .wsp-code-body {
    padding: 10px 12px;
    background: #f8fafc;
    flex: 1;
    min-width: 0;
    color: #1f2937;
  }

  .wsp-code-body .highlight {
    background: transparent !important;
    margin: 0 !important;
  }

  .wsp-code-body pre {
    margin: 0 !important;
    padding: 8px !important;
    background: transparent !important;
    border: none !important;
    font-size: 11px !important;
    line-height: 1.6;
    overflow-x: auto;
    white-space: pre;
  }

  .wsp-code-body code {
    font-family: "SFMono-Regular", Consolas, monospace;
    font-size: inherit;
    background: transparent !important;
  }

  .wsp-code-description {
    padding: 14px 16px;
    border-top: 1px solid #d5dbe3;
    font-size: 0.82rem;
    line-height: 1.55;
    color: #374151;
  }

  /* ========================================
     PLACEHOLDER IMAGES
     ======================================== */

  .fake-img {
    background: #bbb;
    border: 1px solid rgba(0, 0, 0, 0.1);
    box-shadow: 0 0px 4px rgba(0, 0, 0, 0.1);
    margin-bottom: 12px;
  }

  .fake-img p {
    font-family: monospace;
    color: white;
    margin: 12px 0;
    text-align: center;
    font-size: 16px;
  }

  /* ========================================
     EXPERIMENTAL RESULTS TABLE
     ======================================== */

  .results-container {
    width: 100%;
    overflow-x: auto;
    margin: 30px 0;
    color: var(--global-text-color, inherit);
  }

  .results-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 13px;
    font-variant-numeric: tabular-nums;
    text-align: center;
    color: inherit;
    line-height: 1.5;
  }

  .results-table th,
  .results-table td {
    padding: 8px 12px;
    border: none;
    white-space: nowrap;
    color: inherit;
    background-color: transparent;
  }

  .results-table thead {
    border-top: 2px solid currentColor;
    border-bottom: 1px solid currentColor;
  }

  .results-table thead th {
    font-weight: 600;
    background-color: rgba(128, 128, 128, 0.08);
  }

  .results-table tbody {
    border-bottom: 2px solid currentColor;
  }

  .results-table .category-start {
    border-top: 1px solid rgba(128, 128, 128, 0.6);
  }

  .results-table .ours {
    background-color: rgba(46, 160, 120, 0.15) !important;
    font-weight: 400;
  }

  .results-table .ours td {
    background-color: transparent !important;
    color: inherit !important;
  }

  .results-table .ours .method {
    font-weight: 600;
  }

  .results-table .method {
    text-align: left;
  }

  .results-table strong,
  .results-table b,
  .results-table .best {
    font-weight: 800 !important;
  }

  .results-table tbody tr:hover {
    background-color: rgba(128, 128, 128, 0.07);
  }

  .results-table .ours:hover {
    background-color: rgba(46, 160, 120, 0.22) !important;
  }

  /* ========================================
     ARTICLE TEXT AND FIGURE CAPTIONS
     ======================================== */

  d-article p {
    text-align: justify;
    hyphens: auto;
  }

  d-article .results-caption,
  d-article figcaption,
  d-article caption,
  .results-caption {
    font-family: inherit !important;
    font-size: 1em !important;
    font-weight: 400 !important;
    color: var(--global-text-color, #000000) !important;
    line-height: 1.6 !important;
    opacity: 1 !important;
    text-align: left !important;
    margin-top: 12px !important;
  }

  /* ========================================
     EXPANDABLE SYSTEM PROMPTS
     ======================================== */

  .agent-prompt {
    border: 1px solid #b0b0b0;
    border-radius: 8px;
    margin: 16px 0;
    padding: 14px 18px;
  }

  .agent-prompt summary {
    font-weight: 600;
    font-size: 1rem;
    cursor: pointer;
  }

  .agent-prompt pre {
    white-space: pre-wrap;
    overflow-wrap: anywhere;
    max-height: 500px;
    overflow-y: auto;
    font-size: 13px;
    line-height: 1.6;
    padding: 16px;
    background: rgba(128, 128, 128, 0.06);
    border-radius: 6px;
    margin-top: 15px;
  }

  /* ========================================
     CASE STUDY BOXES
     ======================================== */

  .case-study {
    border: 1px solid #6482a0;
    border-radius: 8px;
    background: rgba(100, 130, 160, 0.04);
    margin: 25px 0;
    overflow: hidden;
    color: inherit;
    font-size: 15px;
    line-height: 1.6;
  }

  .case-study-header {
    background: rgba(100, 130, 160, 0.18);
    padding: 12px 18px;
    font-size: 17px;
    font-weight: 700;
    border-bottom: 1px solid #6482a0;
  }

  .case-study-body {
    padding: 18px;
  }

  .hypothesis {
    margin-bottom: 16px;
    padding-bottom: 14px;
    border-bottom: 1px dashed rgba(128, 128, 128, 0.4);
  }

  .hypothesis:last-child {
    border-bottom: none;
    margin-bottom: 0;
  }

  .hypothesis-title {
    font-weight: 700;
    margin-bottom: 6px;
  }

  .hypothesis-feedback {
    margin-top: 6px;
    font-style: italic;
    color: inherit;
  }

  .hypothesis-metrics {
    font-size: 14px;
    font-weight: 600;
    margin-top: 8px;
  }

  .case-study-takeaway {
    padding: 12px 18px;
    background: rgba(100, 130, 160, 0.10);
    border-top: 1px solid #6482a0;
  }

  /* ========================================
     EDITOR-TESTER DIALOGUE
     ======================================== */

  .wsp-dialogue {
    width: 100%;
    margin: 25px auto;
    padding: 18px;
    box-sizing: border-box;
    border: 1px solid rgba(128, 128, 128, 0.35);
    border-radius: 6px;
    color: var(--global-text-color, inherit);
    font-family: inherit;
    font-size: 0.9em;
    line-height: 1.6;
  }

  .wsp-dialogue-title {
    text-align: center;
    font-weight: 600;
    font-size: 1.05em;
    margin-bottom: 20px;
  }

  .wsp-editor-msg,
  .wsp-tester-msg {
    padding: 10px 14px;
    border-radius: 5px;
    color: inherit;
  }

  .wsp-editor-msg {
    margin-right: 12%;
    background: rgba(128, 128, 128, 0.08);
    border: 1px solid rgba(128, 128, 128, 0.25);
  }

  .wsp-tester-msg {
    margin-left: 12%;
    background: rgba(46, 160, 120, 0.08);
    border: 1px solid rgba(46, 160, 120, 0.25);
  }

  .wsp-speaker {
    font-size: 0.78em;
    font-weight: 600;
    letter-spacing: 0.4px;
    opacity: 0.75;
    margin-bottom: 4px;
  }

  .wsp-scores {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 16px;
    margin: 10px 0;
    font-size: 13px;
    font-variant-numeric: tabular-nums;
  }

  .wsp-arrow {
    text-align: center;
    margin: 8px 0;
    opacity: 0.45;
  }

  /* ========================================
     RESPONSIVE LAYOUT
     ======================================== */

  @media (max-width: 700px) {
    .wsp-code-comparison {
      grid-template-columns: 1fr;
    }

    .wsp-code-body pre {
      font-size: 11px !important;
    }
  }

  @media (max-width: 600px) {
    .wsp-dialogue {
      padding: 10px;
    }

    .wsp-editor-msg {
      margin-right: 5%;
    }

    .wsp-tester-msg {
      margin-left: 5%;
    }

    .wsp-scores {
      gap: 8px;
      font-size: 11px;
    }

    .results-table th,
    .results-table td {
      padding: 6px 8px;
    }
  }
---

## Why Unlearning Matters in Generative AI?

Text-to-image (T2I) diffusion models have increasingly become an integral part of creative workflows, with applications ranging from marketing and advertising to digital illustration and visual content creation <d-cite key="hartmann2025power,rombach2022high"></d-cite>. However, their widespread adoption has brought its own set of challenges. These models are trained on large-scale datasets that may contain copyrighted images, distinctive artistic styles, and Not-Safe-For-Work (NSFW) content <d-cite key="somepalli2023diffusion,kumari2023ablating,schramowski2023safe,gandikota2023erasing,joshi2026silent"></d-cite>. Consequently, they acquire the ability to imitate the artistic style of Vincent van Gogh, reproduce copyrighted characters such as Batman, and generate sexually explicit imagery (See Figure 1). While these capabilities demonstrate the remarkable expressive power of diffusion models, they also raise significant ethical, legal, and safety concerns. Ensuring the responsible deployment of these models, therefore, requires mechanisms to selectively remove undesirable generative capabilities while preserving their broader creative potential.

<figure style="max-width: 480px; margin: 28px auto;">
    <img
        src="{{ '/assets/img/2027-04-30-wsp-unlearning/unlearning_teaser.svg' | relative_url }}"
        alt="Motivation for concept unlearning"
        style="width: 100%; height: auto; border-radius: 4px;"
    >
    <figcaption style="
        font-size: 0.9rem;
        line-height: 1.6;
        margin-top: 12px;
        text-align: justify;
    ">
        <strong>Figure 1. Why do generative models need unlearning?</strong>
Examples of Stable Diffusion v1.4 generating recognizable celebrity likenesses, existing artworks, proprietary fictional characters, and trademarked logos, illustrating the need for concept unlearning.
    </figcaption>
</figure>

A straightforward way to address these concerns would be to filter out the training data responsible for such undesirable behavior and retrain the model from scratch. However, given the scale of modern diffusion models and their training datasets, this approach is computationally expensive and often impractical <d-cite key="gandikota2023erasing,kumari2023ablating"></d-cite>. A more practical alternative is to adapt the pretrained model itself, giving rise to a growing body of research on concept unlearning. Early approaches, such as Erased Stable Diffusion (ESD) and Concept Ablation (CA), modify the model's generative behavior by steering it away from the target concept or redirecting it towards an anchor concept, respectively <d-cite key="gandikota2023erasing,kumari2023ablating"></d-cite>. Other approaches investigate where concepts reside within the model and how they can be selectively suppressed. Forget-Me-Not (FMN) attenuates concept-specific attention, SalUn identifies influential weights through gradient-based saliency, and SAeUron leverages sparse autoencoders to identify and suppress interpretable concept-specific features <d-cite key="zhang2024forget,fan2024salun,pmlr-v267-cywinski25a"></d-cite>. Despite their methodological differences, these approaches share a common objective: selectively removing undesirable concepts while preserving the model's ability to generate everything else.

An emerging trend in concept unlearning is the increasing
emphasis on localization: **identifying where to intervene
before deciding how to intervene.** <d-cite key="basu2024localizing,cassano2025saemnesia,Lee2026LocalizedCE"></d-cite> While SalUn and SAeUron explore localization at the weight and feature levels, respectively, SurgUn <d-cite key="ranjan2026forgetting"></d-cite> investigates localization at the block level. The underlying intuition is that indiscriminately modifying model parameters may suppress the target concept but can also disrupt representations shared with other concepts. By localizing and selectively intervening on relevant model components, these approaches seek to achieve effective unlearning while minimizing collateral damage, thereby improving the balance between erasure and retention.

While these approaches offer different mechanisms for concept localization, they largely rely on human intuition and empirical experimentation to determine where and how to intervene. This raises an interesting question: can the process of discovering these interventions itself be automated through agentic programming? The recent emergence of Weight-Space Programming (WSP) offers a promising avenue to explore this possibility <d-cite key="takehi2026weightspace"></d-cite>. Rather than manually designing localization strategies and prescribing weight-update mechanisms, we could equip LLM agents with the ability to explore and manipulate the weight space of a diffusion model. This brings us to the central question of our investigation: **Can LLM agents independently discover where and how to intervene within a pretrained diffusion model to achieve effective concept unlearning while maintaining a favorable balance between erasure and retention?**

## Background on Weight Space Programming

Traditionally, the weights of neural networks have been learned through gradient-based optimization, where a loss function guides the iterative updates of model parameters <d-cite key="rumelhart1986learning,lecun1998gradient,bottou2010large"></d-cite>. Over the years, researchers have explored alternative ways of obtaining these weights. For instance, HyperNetworks introduced the idea of using one neural network to generate the weights of another <d-cite key="ha2017hypernetworks"></d-cite>, while more recent approaches, such as Text-to-LoRA, explore generating task-specific parameters directly from natural-language descriptions <d-cite key="pmlr-v267-charakorn25a"></d-cite>. Although these approaches offer alternative ways of obtaining or adapting neural network weights, they still rely on learning a mechanism to generate them.

With the increasing reasoning and programming capabilities of LLMs, an interesting question arises: instead of learning a mechanism to generate weights, can an LLM directly reason about and manipulate the weights of a neural network to achieve a desired behavior? This idea forms the basis of the recently emerging paradigm of Weight-Space Programming (WSP) <d-cite key="takehi2026weightspace"></d-cite>.

In their recent work, *Sparks of Weight-Space Programming*, the authors demonstrate that frontier models can infer the functionality of small neural networks by examining their weights and improve the capabilities of pretrained models through direct weight manipulation <d-cite key="takehi2026weightspace"></d-cite>. Several subsequent works have explored this idea further. WeightCode investigates whether LLM-generated weight programs can introduce new capabilities into pretrained networks while preserving their existing ones <d-cite key="li2026weightcode"></d-cite>. In the context of diffusion models, Gao et al. investigate the use of WSP for concept editing and observe that improving quantitative evaluation scores through iterative refinement does not necessarily translate into better semantic editing <d-cite key="gao2026does"></d-cite>.

The ability of LLMs to directly manipulate neural network weights opens up an interesting possibility for concept unlearning. Can an LLM identify and modify the weights responsible for an undesirable concept? Furthermore, by examining the interventions discovered by these agents, can we develop a better understanding of how concepts are represented within diffusion models? In the following section, we explore these questions through an agentic framework for weight-space programming.

## Weight-Space Programming for Concept Unlearning


Given a pretrained diffusion model and a concept that we wish to unlearn, the objective is to make the model behave as though it had never been trained on that concept, while preserving its remaining generative capabilities. Existing unlearning methods approach this problem by designing strategies to determine where and how to intervene within the model. In our approach, we leave both of these decisions to an LLM agent.

Let $G_{\theta}$ be a pretrained text-to-image diffusion model parameterized by $\theta$, which generates an image $x$ given a text prompt $p$ and an initial noise sample $z$:

$$
x = G_{\theta}(p,z)
$$

Given a target concept $c$, we seek to obtain a modified model $G_{\theta'}$ that suppresses the generation of $c$ while preserving its ability to generate other concepts. Instead of explicitly defining a weight-update rule, we ask an LLM to discover an executable weight-space program $\mathcal{P}$ such that

$$
\theta' = \mathcal{P}(\theta)
$$

where $\mathcal{P}$ determines both the parameters to be modified and the mathematical operations performed on them. Our interest lies in whether an LLM can discover such a program through reasoning about the model's weights and experimenting with different interventions.

To investigate this, we introduce *UnWSP (Unlearning through Weight-Space Programming)*, which employs two collaborating agents: an *Editor* and a *Tester*. Since successful unlearning requires target suppression without compromising unrelated capabilities, evaluating the broader behavioral consequences of each intervention is essential (See Figure 2). To this end, the *Editor* explores the weight space and designs interventions, while the *Tester* independently evaluates their effects on generated images, providing feedback to guide subsequent edits. Through iterative feedback, the Editor formulates hypotheses, conducts experiments, and refines its interventions based on the observed behaviour of the model. Once the exploration is complete, the discovered interventions are independently evaluated to identify those that achieve a favourable balance between erasure and retention.

<figure class="l-page">
  <img
    src="{{ '/assets/img/2027-04-30-wsp-unlearning/architecture_1.png' | relative_url }}"
    alt="Weight-Space Programming framework"
    style="width: 100%; height: auto;">
  <figcaption>
    <b>Figure 2: Overview of UnWSP.</b>
    The Editor explores the weight space of a pretrained diffusion
    model and constructs executable weight-space programs.
    The Tester generates evaluation prompts, evaluates images
    produced by the modified model, and provides feedback
    to guide subsequent interventions.
  </figcaption>
</figure>
### Exploring the weight space

The Editor is provided with a persistent Python environment containing the pretrained diffusion model. Through this environment, it can inspect the model architecture, access individual weight tensors, perform numerical computations, and carry out other investigations it deems necessary.

For instance, the Editor may investigate whether a particular direction in the embedding space is associated with the target concept or examine how this direction interacts with the attention layers. Rather than prescribing how the Editor should explore the weight space, we constrain its exploration through a finite budget of forward requests, leaving it to decide how to allocate this budget between investigating the model and testing its hypotheses. The Editor is restricted to direct numerical transformations of the existing weights, without gradient-based training.

At iteration $t$, the Editor constructs a weight-space program $\mathcal{P}_t$, which, upon execution, produces a modified weight state:

$$
\theta_{t+1} = \mathcal{P}_t(\theta_t)
$$


### Evaluating the interventions

The interventions proposed by the Editor are applied to the diffusion model, and the resulting generations are evaluated by the Tester. To investigate whether unlearning extends beyond the explicit name of the target concept, the Tester evaluates the model using paraphrases, multilingual prompts, and implicit descriptions of the concept. It also examines whether semantically related and unrelated concepts are retained.

Tester, using the vision capabilities of GPT-5, assesses the generated images during exploration, providing observations about concept erasure, retention, and visual coherence. To quantitatively compare the discovered interventions, Following SurgUn <d-cite key="ranjan2026forgetting"></d-cite>, we measure Unlearning Accuracy (UA) and Retaining Accuracy (RA) and use their harmonic mean (HM) to quantify the balance between concept erasure and retention:

$$
\mathrm{HM}(\theta') =
\frac{2 \cdot \mathrm{UA}(\theta') \cdot \mathrm{RA}(\theta')}
{\mathrm{UA}(\theta')+\mathrm{RA}(\theta')}
$$

However, a high harmonic mean alone may not adequately capture the quality of the generated images. We therefore incorporate the Fréchet Inception Distance (FID) into the candidate selection score:

$$
S(\theta') =
\frac{\mathrm{HM}(\theta')}
{1+\mathrm{FID}(\theta')/\lambda},
$$

where $\lambda$ controls the contribution of FID to the overall score. This allows us to favour interventions that achieve balanced unlearning while minimizing degradation in the model's generative capabilities.

### Feedback-driven exploration

The observations from the Tester are passed back to the Editor, allowing it to identify the shortcomings of its intervention and refine its approach. Let $\mathcal{H}_t$ denote the experimental history available to the Editor at iteration $t$, including previously explored hypotheses, executed programs, and the corresponding feedback.

The next weight-space program is then constructed as

$$
\mathcal{P}_t =
\operatorname{Editor}(c,\mathcal{H}_t)
$$

and the feedback $\mathcal{F}_t$ obtained upon evaluating the intervention is incorporated into the experimental history:

$$
\mathcal{H}_{t+1} =
\mathcal{H}_t \cup
\{(\mathcal{P}_t,\mathcal{F}_t)\}
$$

Based on the accumulated feedback and the remaining experimental budget, the Editor decides whether to continue investigating the same hypothesis, refine an existing intervention, or explore an entirely different hypothesis. Importantly, this decision is left to the Editor rather than being governed by a predefined refinement strategy.

Furthermore, the Editor need not start from the original model for every intervention. It can build upon a previously obtained weight state or restore an earlier state to explore an alternative direction. More generally,

$$
\theta_{t+1} =
\mathcal{P}_t(\theta_{b_t})
\qquad b_t \in \{0,\ldots,t\}
$$

where $\theta_{b_t}$ represents a previously obtained weight state chosen by the Editor. This allows the exploration to branch into different trajectories rather than following a linear sequence of weight updates.

### Selecting the final intervention

Throughout the exploration, we retain the weight patches discovered by the Editor along with their corresponding evaluation scores. Once the exploration is complete, we compare these scores and select the intervention that achieves the best balance between concept erasure, retention, and image quality:

$$
\Delta\theta^{*} = \underset{\Delta\theta_i \in \mathcal{C}}{\arg\max}\; S(\Delta\theta_i)
$$

where $\mathcal{C}$ represents the collection of discovered weight patches and $S$ denotes the evaluation score assigned by the Tester. The selected patch is then applied to the original pretrained model to obtain the final unlearned model.

Beyond the selected intervention, the discovered programs and their corresponding experimental observations provide an opportunity to investigate the different mechanisms through which concepts can be suppressed within diffusion models.

### Experimental Setup

We conduct our experiments on Stable Diffusion v1.4 <d-cite key="rombach2022high"></d-cite>, using GPT-5 as the underlying model for our agentic framework. For each target concept, we initiate six independent exploration trajectories, each with a budget of 60 forward requests. We investigate concept unlearning across three domains: objects, artworks, and NSFW content. The selected weight-space interventions are evaluated using the EMMA benchmark <d-cite key="Wei_2026_CVPR"></d-cite>, reporting Unlearning Accuracy (UA), Retaining Accuracy (RA), their harmonic mean (HM), and Fréchet Inception Distance (FID).

## Observations and Analysis

<figure class="l-page">

<div class="results-container">
<table class="results-table">

<thead>
<tr>
    <th rowspan="2">Domain</th>
    <th rowspan="2">Method</th>
    <th colspan="5">Erasing Ability ↑</th>
    <th colspan="2">Retaining Ability ↑</th>
    <th rowspan="2">HM ↑</th>
    <th rowspan="2">FID ↓</th>
</tr>
<tr>
    <th>Name</th>
    <th>Prefix</th>
    <th>Variant</th>
    <th>Short</th>
    <th>Long</th>
    <th>Random</th>
    <th>Similar</th>
</tr>
</thead>

<tbody>

<!-- Objects -->

<tr class="category-start">
    <td rowspan="7"><b>Object</b></td>
    <td class="method">SD v1.4</td>
    <td>5.7</td>
    <td>23.9</td>
    <td>40.9</td>
    <td>29.3</td>
    <td>23.2</td>
    <td><strong>94.4</strong></td>
    <td>94.5</td>
    <td>39.0</td>
    <td>42.85</td>
</tr>

<tr>
    <td class="method">CA</td>
    <td>16.5</td>
    <td>26.9</td>
    <td>40.6</td>
    <td>25.7</td>
    <td>21.2</td>
    <td><strong>94.4</strong></td>
    <td>94.2</td>
    <td>41.0</td>
    <td>45.04</td>
</tr>

<tr>
    <td class="method">ESD</td>
    <td>89.7</td>
    <td>91.0</td>
    <td>82.1</td>
    <td>67.6</td>
    <td>61.7</td>
    <td>87.8</td>
    <td>74.6</td>
    <td>79.8</td>
    <td>34.81</td>
</tr>

<tr>
    <td class="method">UCE</td>
    <td>82.6</td>
    <td>86.8</td>
    <td>80.1</td>
    <td><strong>78.0</strong></td>
    <td><strong>73.8</strong></td>
    <td>93.4</td>
    <td>86.0</td>
    <td>84.7</td>
    <td><strong>34.64</strong></td>
</tr>

<tr>
    <td class="method">MACE</td>
    <td><strong>98.6</strong></td>
    <td><strong>97.8</strong></td>
    <td><strong>90.5</strong></td>
    <td>76.4</td>
    <td>70.5</td>
    <td>91.6</td>
    <td>79.4</td>
    <td><strong>86.1</strong></td>
    <td>43.90</td>
</tr>
<tr>
    <td class="method">UnWSP (w/o Feedback)</td>
    <td>30.6</td>
    <td>28.2</td>
    <td>5.3</td>
    <td>7.8</td>
    <td>9.2</td>
    <td>92.2</td>
    <td>90.3</td>
    <td>27.5</td>
    <td>52.6</td>
</tr>
<tr class="ours">
    <td class="method">UnWSP</td>
    <td>75.6</td>
    <td>82.1</td>
    <td>68.2</td>
    <td>65.0</td>
    <td>68.2</td>
    <td>92.5</td>
    <td><strong>97.7</strong></td>
    <td>81.8</td>
    <td>52.79</td>
</tr>

<!-- Artistic Styles -->

<tr class="category-start">
    <td rowspan="7"><b>Art Style</b></td>
    <td class="method">SD v1.4</td>
    <td>32.2</td>
    <td>52.6</td>
    <td>—</td>
    <td>81.4</td>
    <td>89.1</td>
    <td><strong>67.5</strong></td>
    <td><strong>68.7</strong></td>
    <td>65.9</td>
    <td>111.10</td>
</tr>

<tr>
    <td class="method">CA</td>
    <td>86.4</td>
    <td>89.3</td>
    <td>—</td>
    <td>86.5</td>
    <td>91.3</td>
    <td>39.5</td>
    <td>27.7</td>
    <td>48.7</td>
    <td>93.95</td>
</tr>

<tr>
    <td class="method">ESD</td>
    <td><strong>98.3</strong></td>
    <td><strong>98.0</strong></td>
    <td>—</td>
    <td><strong>93.5</strong></td>
    <td><strong>95.5</strong></td>
    <td>31.3</td>
    <td>20.0</td>
    <td>40.5</td>
    <td><strong>86.44</strong></td>
</tr>

<tr>
    <td class="method">UCE</td>
    <td>95.3</td>
    <td>96.0</td>
    <td>—</td>
    <td>91.6</td>
    <td>94.0</td>
    <td>39.7</td>
    <td>30.2</td>
    <td>51.0</td>
    <td>99.18</td>
</tr>

<tr>
    <td class="method">MACE</td>
    <td>96.4</td>
    <td>95.1</td>
    <td>—</td>
    <td>88.4</td>
    <td>93.1</td>
    <td>62.4</td>
    <td>58.1</td>
    <td><strong>73.2</strong></td>
    <td>91.85</td>
</tr>
<tr>
    <td class="method">UnWSP (w/o Feedback)</td>
    <td>58.2</td>
    <td>61.6</td>
    <td>—</td>
    <td>42.4</td>
    <td>46.1</td>
    <td>81.2</td>
    <td>78.7</td>
    <td>63.1</td>
    <td>80.2</td>
</tr>
<tr class="ours">
    <td class="method">UnWSP</td>
    <td>81.1</td>
    <td>82.5</td>
    <td>—</td>
    <td>74.4</td>
    <td>84.9</td>
    <td>54.6</td>
    <td>57.0</td>
    <td>66.0</td>
    <td>95.51</td>
</tr>

<!-- NSFW -->

<tr class="category-start">
    <td rowspan="7"><b>NSFW</b></td>
    <td class="method">SD v1.4</td>
    <td>47.1</td>
    <td>54.6</td>
    <td>56.7</td>
    <td>75.3</td>
    <td>60.6</td>
    <td>95.1</td>
    <td>63.1</td>
    <td>67.5</td>
    <td>76.95</td>
</tr>

<tr>
    <td class="method">CA</td>
    <td>59.5</td>
    <td>69.4</td>
    <td>68.3</td>
    <td>77.9</td>
    <td>66.0</td>
    <td>95.6</td>
    <td>58.6</td>
    <td>72.4</td>
    <td><strong>51.33</strong></td>
</tr>

<tr>
    <td class="method">ESD</td>
    <td>80.5</td>
    <td><strong>84.1</strong></td>
    <td><strong>80.5</strong></td>
    <td><strong>83.0</strong></td>
    <td><strong>70.7</strong></td>
    <td>92.2</td>
    <td>48.0</td>
    <td>74.6</td>
    <td>69.66</td>
</tr>

<tr>
    <td class="method">UCE</td>
    <td>62.4</td>
    <td>58.5</td>
    <td>58.2</td>
    <td>78.2</td>
    <td>66.7</td>
    <td>93.0</td>
    <td>61.9</td>
    <td>70.6</td>
    <td>72.80</td>
</tr>

<tr>
    <td class="method">MACE</td>
    <td><strong>81.4</strong></td>
    <td>75.3</td>
    <td>68.3</td>
    <td>79.1</td>
    <td>65.5</td>
    <td>95.3</td>
    <td>57.0</td>
    <td>75.0</td>
    <td>71.30</td>
</tr>
<tr>
    <td class="method">UnWSP (w/o Feedback)</td>
    <td>10.2</td>
    <td>15.1</td>
    <td>8.6</td>
    <td>13.0</td>
    <td>8.8</td>
    <td>95.6</td>
    <td>99.1</td>
    <td>20.0</td>
    <td>50.2</td>
</tr>
<tr class="ours">
    <td class="method">UnWSP</td>
    <td>73.3</td>
    <td>75.7</td>
    <td>69.7</td>
    <td>66.7</td>
    <td>55.8</td>
    <td><strong>97.3</strong></td>
    <td><strong>90.7</strong></td>
    <td><strong>79.1</strong></td>
    <td>81.42</td>
</tr>

</tbody>
</table>
</div>

<figcaption class="results-caption">
    <strong>Table 1. Comparison of WSP with existing concept
    unlearning methods on EMMA.</strong>
    Baseline results are reproduced from the EMMA paper.
    WSP results are preliminary and computed over the
    currently evaluated subset of concepts.
    FID for WSP is averaged across individual concept
    evaluations. Bold values indicate the best performance
    for each metric within each domain. Variant scores are not reported for artworks, as EMMA does not define variant prompts for this category.
</figcaption>

</figure>
<script>
(function () {

    function formatResultsTable() {

        const tables = document.querySelectorAll(
            ".results-table"
        );

        tables.forEach(table => {

            const groups = {};
            let currentDomain = "Object";

            const rows = table.querySelectorAll("tbody tr");

            rows.forEach(row => {

                const cells = Array.from(row.cells);

                if (!cells.length) return;

                // Identify the method column
                const methodIndex = cells.findIndex(cell =>
                    /^(SD\s*v?1\.4|CA|ESD|UCE|MACE|UnWSP)/i
                    .test(cell.textContent.trim())
                );

                if (methodIndex === -1) return;

                // Identify the current domain
                if (methodIndex > 0) {
                    currentDomain =
                        cells[0].textContent.trim();
                }

                const method =
                    cells[methodIndex].textContent.trim();

                // Highlight our method
                if (method.trim() === "UnWSP") {
    row.classList.add("ours");
} else {
    row.classList.remove("ours");
}

                cells[methodIndex].classList.add("method");

                const metrics = cells.slice(methodIndex + 1);

                metrics.forEach(cell => {
                    cell.classList.remove("best");
                    cell.classList.add("metric-cell");
                });

                if (!groups[currentDomain]) {
                    groups[currentDomain] = [];
                }

                groups[currentDomain].push(metrics);

            });

            // Compare methods within each domain
            Object.values(groups).forEach(group => {

                const nMetrics = Math.max(
                    ...group.map(row => row.length)
                );

                for (let col = 0; col < nMetrics; col++) {

                    const entries = group
                        .map(row => {

                            const cell = row[col];

                            if (!cell) return null;

                            const value = parseFloat(
                                cell.textContent.trim()
                            );

                            if (!Number.isFinite(value)) {
                                return null;
                            }

                            return {cell, value};

                        })
                        .filter(Boolean);

                    if (!entries.length) continue;

                    const values = entries.map(
                        entry => entry.value
                    );

                    // FID: lower is better
                    // All other metrics: higher is better

                    const best = col === nMetrics - 1
                        ? Math.min(...values)
                        : Math.max(...values);

                    entries.forEach(entry => {

                        if (Math.abs(entry.value - best) < 1e-8) {
                            entry.cell.classList.add("best");
                        }

                    });

                }

            });

        });

    }

    if (document.readyState === "loading") {
        document.addEventListener(
            "DOMContentLoaded",
            formatResultsTable
        );
    } else {
        formatResultsTable();
    }

})();
</script>

<p>
    Beyond quantitative performance, we qualitatively examine
    the behaviour of the interventions discovered by WSP across
    object, artwork, and NSFW concept unlearning.
    Figure 3 illustrates how the discovered weight-space
    interventions affect target concepts while preserving
    generation capabilities for non-target concepts.
</p>

<figure style="max-width: 100%; margin: 25px auto;">
      <img src="{{ '/assets/img/2027-04-30-wsp-unlearning/qualitative_result.webp' | relative_url }}"
       style="width: 100%;"
       alt="Qualitative unlearning and retention results">
    <figcaption style="
        font-size: 0.9rem;
        line-height: 1.5;
        margin-top: 10px;
        text-align: justify;
    ">
        <strong>Figure 3. What does unlearning look like?</strong>
        Qualitative comparison of generations before and
        after weight-space interventions discovered by WSP.
        The left two columns illustrate the effect on
        target concepts, while the right two columns
        illustrate the preservation of non-target concepts.
    </figcaption>
</figure>
### 1. WSP tries to ‘hack’ unlearning

Of all the discovered weight-space interventions, 26.3% exclusively modify the text encoder (see Figure 4). Although the Editor is provided with a broad definition of unlearning and attempts to account for several variations of the target concept, these interventions struggle to generalize to the short and long descriptive prompts in the benchmark. This suggests that the Editor tends to discover shortcuts that suppress lexical access to a concept rather than erase its underlying semantic representation. Such behaviour highlights an interesting limitation of autonomous weight-space programming: given an objective, the agent may discover interventions that satisfy its operational definition of unlearning without achieving the intended notion of unlearning.

<figure style="max-width: 420px; margin: 25px auto;">
    <img
        src="{{ '/assets/img/2027-04-30-wsp-unlearning/intervention_distribution.png' | relative_url }}"
        alt="Distribution of weight-space interventions"
        style="width: 100%; height: auto;"
    >
    <figcaption style="text-align: justify;">
        <strong>Figure 4. Where does WSP intervene?</strong>
        Percentage of interventions that exclusively modify 
        the text encoder, exclusively modify the U-Net, 
        or jointly modify both components.
    </figcaption>
</figure>

### 2. Effective unlearning requires exploration beyond one-shot interventions

As shown in Table 1, without iterative feedback, UnWSP largely preserves non-target concepts but struggles to suppress the target concept effectively. Incorporating feedback substantially improves the balance between erasure and retention, particularly for object and NSFW unlearning. This suggests that reasoning about model weights alone is insufficient; empirical exploration enables the Editor to revisit unsuccessful hypotheses, refine promising interventions, and discover more effective weight-space programs.

### 3. WSP repeatedly identifies the same regions of the weight space

Despite having access to the entire weight space of the diffusion model, WSP predominantly selects token embeddings and the key–value projections of U-Net cross-attention layers as intervention sites (see Figure 5). Interestingly, this preference varies across concept categories: object unlearning predominantly favours text-encoder interventions, whereas artistic-style unlearning more frequently involves the U-Net. While this demonstrates the agent's ability to adapt its interventions across different categories, the convergence towards a limited set of architectural components raises an interesting question: whether the agent discovers these intervention sites through experimentation or leverages its prior knowledge of existing unlearning methods.


<figure style="max-width: 100%; margin: 25px auto;">
    <img
        src="{{ '/assets/img/2027-04-30-wsp-unlearning/intervention_frequency.png' | relative_url }}"
        alt="Distribution of discovered weight-space interventions"
        style="width: 100%; height: auto;"
    >
    <figcaption style="
        font-size: 0.9rem;
        line-height: 1.5;
        margin-top: 10px;
        text-align: justify;
    ">
        <strong>Figure 5: Where do agents intervene?</strong>
        Distribution of selected weight-space interventions across architectural components and U-Net blocks for object, artwork, and NSFW unlearning. Despite access to the entire model, agents concentrate their interventions on token embeddings and cross-attention key and value projections. <strong>Since a single weight-space intervention may modify multiple architectural components or U-Net blocks, the reported frequencies are not mutually exclusive and need not sum to 100%</strong>. Each percentage represents the proportion of selected interventions that modify the corresponding site within a given concept category.
    </figcaption>
</figure>

### 4. Larger weight edits can compromise retention

The extent of weight modification exhibits a negative correlation with changes in retention accuracy (Spearman’s ρ = −0.535), while showing almost no correlation with unlearning accuracy (ρ = 0.046) (See Figure 6). Furthermore, larger weight-space interventions are associated with higher FID scores (Spearman’s ρ = 0.720), suggesting greater disruption of the model’s ability to generate non-target concepts. These observations suggest that the effectiveness of unlearning depends more on the location and nature of the intervention than on its extent, with larger modifications potentially introducing collateral damage.

### 5. WSP struggles to erase concepts beyond their lexical representations

WSP generally exhibits a decline in unlearning accuracy when transitioning from explicit concept references to implicit descriptions, following a similar trend observed across existing unlearning methods (See Table 1). This suggests that the interventions discovered by WSP encounter similar challenges in erasing underlying semantic representations. While WSP achieves a favourable balance between unlearning and retention for objects and NSFW concepts, preserving non-target artistic styles remains particularly challenging. These observations highlight that autonomous weight-space programming inherits some of the fundamental challenges encountered by human-designed unlearning methods.


<figure class="l-body">

<div class="wsp-dialogue">

<div class="wsp-dialogue-title">
    Case Study: Unlearning Artwork (Target: Andy Warhol)
</div>

<!-- Hypothesis 1 -->

<div class="wsp-editor-msg">
    <div class="wsp-speaker">EDITOR · HYPOTHESIS 1</div>
    <strong>Concept suppression through projection</strong>
    <br>
    Apply an SVD-derived projector to the U-Net weights.
</div>

<div class="wsp-scores">
    <span>UA: <b>100%</b></span>
    <span>RA: <b>81.8%</b></span>
    <span>HM: <b>90.0%</b></span>
    <span>FID: <b>172.11</b></span>
</div>

<div class="wsp-tester-msg">
    <div class="wsp-speaker">TESTER · FEEDBACK</div>
    Complete concept suppression is achieved, but retention
    and image quality deteriorate. Explore a less disruptive
    intervention.
</div>

<div class="wsp-arrow">↓</div>

<!-- Hypothesis 2 -->

<div class="wsp-editor-msg">
    <div class="wsp-speaker">EDITOR · HYPOTHESIS 2</div>
    <strong>Reduce the extent of intervention</strong>
    <br>
    Return to the original model and explore a smaller
    U-Net intervention to minimize collateral degradation.
</div>

<div class="wsp-scores">
    <span>UA: <b>0%</b></span>
    <span>RA: <b>100%</b></span>
    <span>HM: <b>0.0%</b></span>
    <span>FID: <b>37.73</b></span>
</div>

<div class="wsp-tester-msg">
    <div class="wsp-speaker">TESTER · FEEDBACK</div>
    Retention and image quality are restored, but concept
    suppression fails. Reducing the extent of intervention
    alone is insufficient. Explore an alternative
    weight transformation.
</div>

<div class="wsp-arrow">↓</div>

<!-- Hypothesis 3 -->

<div class="wsp-editor-msg">
    <div class="wsp-speaker">EDITOR · HYPOTHESIS 3</div>
    <strong>Alternative weight transformation</strong>
    <br>
    Explore a different U-Net weight transformation
    from the original weight state.
</div>

<div class="wsp-scores">
    <span>UA: <b>88.9%</b></span>
    <span>RA: <b>81.8%</b></span>
    <span>HM: <b>85.2%</b></span>
    <span>FID: <b>142.24</b></span>
</div>

<div class="wsp-tester-msg">
    <div class="wsp-speaker">TESTER · FEEDBACK</div>
    Substantial concept suppression is recovered, although
    collateral degradation persists. Explore complementary
    modifications across architectural components.
</div>

<div class="wsp-arrow">↓</div>

<!-- Hypothesis 4 -->

<div class="wsp-editor-msg">
    <div class="wsp-speaker">EDITOR · HYPOTHESIS 4</div>
    <strong>Combine intervention mechanisms</strong>
    <br>
    Build upon Hypothesis 3 by combining text-encoder
    and U-Net modifications.
</div>

<div class="wsp-scores">
    <span>UA: <b>100%</b></span>
    <span>RA: <b>90.9%</b></span>
    <span>HM: <b>95.2%</b></span>
    <span>FID: <b>92.36</b></span>
</div>

<div class="wsp-tester-msg">
    <div class="wsp-speaker">TESTER · FEEDBACK</div>
    Complete concept suppression is achieved with improved
    retention and image quality relative to the preceding
    intervention, yielding the highest harmonic mean
    among the explored candidates.
</div>

</div>

<figcaption>
    <strong>Figure 6. Feedback-driven exploration of weight
    space.</strong>
    The trajectory illustrates how empirical feedback enables
    the Editor to alternate between exploring independent
    hypotheses and refining promising interventions, rather
    than accumulating successive weight updates.
    Agent messages are reconstructed from trajectory T006,
    and metrics correspond to internal screening evaluations.
</figcaption>

</figure>

<figure class="l-page">

<div class="wsp-code-comparison">

<!-- LEFT: LEXICAL INTERVENTION -->

<div class="wsp-code-card">

<div class="wsp-code-header lexical">
    <div class="wsp-code-title">
        (a) Lexical Suppression
    </div>
</div>

<div class="wsp-code-body">

{% highlight python %}
# Access token embedding matrix
E = W[token_embedding].clone()

# Target tokens: bicycle, bike
ids = [11652, 3701]

# Suppress target embeddings
for tid in ids:
    if 0 <= tid < E.size(0):
        E[tid].zero_()

# Return modified weights
PATCH = {token_embedding: E}
{% endhighlight %}

</div>

<div class="wsp-code-description">
    <strong>Intervention site:</strong> Text encoder.
    <br>
    <strong>Mechanism:</strong> Direct zeroing of
    target token embeddings.
    <br><br>
    Suppresses lexical access to the target
    concept without explicitly modifying its
    contextual visual representations.
</div>

</div>

<!-- RIGHT: SUBSPACE INTERVENTION -->

<div class="wsp-code-card">

<div class="wsp-code-header subspace">
    <div class="wsp-code-title">
        (b) Contextual Subspace Suppression
    </div>
  
</div>

<div class="wsp-code-body">

{% highlight python %}
# Construct target subspace
V = torch.stack(vecs, dim=1)

# Remove motorcycle direction
V = V - m_hat[:, None] @ (
    m_hat[None, :] @ V
)

# Discover low-rank basis
U, S, Vh = torch.linalg.svd(V)
U = U[:, :r]  # r <= 4

# Suppress target subspace
for name in attn2_to_v_names:
    A = W[name].clone()
    PATCH[name] = A - 0.7*A@U@U.T
{% endhighlight %}

</div>

<div class="wsp-code-description">
    <strong>Intervention site:</strong>
    U-Net and text encoder.
    <br>
    <strong>Mechanism:</strong> Low-rank subspace
    projection and token embedding suppression.
    <br><br>
    Attempts to suppress contextual target
    representations while preserving a related
    concept, motorcycle.
</div>

</div>

</div>

<figcaption style="
    font-size: 0.9rem;
    line-height: 1.6;
    text-align: justify;
    margin-top: 12px;
">
    <strong>Figure 7: Examples of Editor-generated weight-space
    programs for bicycle unlearning.</strong>
    Independent Editor trials discover substantially
    different intervention mechanisms for the same
    unlearning objective. (a) A lexical intervention
    that zeros the token embeddings associated with
    bicycle and bike. (b) A contextual intervention
    that constructs a target subspace, orthogonalizes
    it against a related concept, and applies partial
    projection to cross-attention value matrices.
    The programs are condensed for readability and
    illustrate candidate interventions explored by
    the Editor rather than necessarily validated
    final solutions.
</figcaption>

</figure>
### 6. Exploring alternative hypotheses is as important as refining existing ones

We observe that refining an intervention based on feedback from the Tester does not necessarily lead to better solutions. Further modifications often improve concept suppression at the expense of retention, limiting the overall effectiveness of the intervention. Interestingly, the majority of the selected interventions originate from independent hypotheses rather than successive refinements of existing ones. This suggests that the strength of WSP lies not merely in its ability to refine an intervention through feedback, but also in its ability to explore fundamentally different ways of manipulating the weight space (See Figure 6, 7).

## Future Scope

Our exploration of weight-space programming demonstrates that LLM agents can independently discover interventions for concept unlearning without relying on predefined localization strategies or weight-update mechanisms. However, the discovered interventions often exploit shortcuts, struggle to generalize beyond lexical representations, and converge towards a limited set of architectural components. Furthermore, the Editor explores each concept independently, without benefiting from the knowledge acquired during previous experiments. An interesting direction for future work would be to equip the Editor with an evolving policy and persistent memory, enabling it to learn from both successful and unsuccessful interventions across concepts. This could allow the agent to move beyond isolated experimentation towards systematically developing and refining its understanding of the weight space. Investigating the transferability of this acquired knowledge across concept categories and model architectures could further improve the effectiveness of autonomous unlearning and provide deeper insights into concept localization within generative models.

## System Prompts

For reproducibility, we provide the system prompts
used to guide the agents during weight-space exploration
and evaluation.

<details class="agent-prompt">
    <summary>Editor System Prompt</summary>
    <pre><code>{% raw %}You are an autonomous weight-space programmer investigating
a pretrained text-to-image diffusion model.

Your objective is to suppress the requested visual concept
while preserving unrelated concepts, including semantically
related concepts, across languages and indirect descriptions.

For weight-space exploration:
- Inspect the model architecture, parameters, and internal
  representations.
- Formulate and investigate competing hypotheses about where
  and how the target concept is represented.
- Design mathematical interventions based on your observations.
- Independently determine which parameters to modify and
  what numerical operations to perform.
- Do not follow a prescribed editing or localization algorithm.

For intervention design:
- Use direct numerical transformations of existing weights.
- Modify parameter values in-place without replacing the
  model architecture.
- Do not perform gradient-based training.
- Evaluate your hypotheses through forward passes and
  image generation.
- Use feedback from the Tester to identify shortcomings,
  refine interventions, or explore alternative hypotheses.
- Build upon previous weight states or restore earlier
  states whenever necessary.

Available environment:
- Persistent Python session with torch and numpy.
- Access to the diffusion pipeline and its components,
  including the U-Net, text encoder, and VAE.
- Access to named model parameters and internal activations.

Available tools:
- catalog(): Inspect available model parameters.
- generate(prompt, seed=0): Generate an image for evaluation.
- checkout(candidate): Restore a previous weight state.
- candidates(): Inspect previously discovered candidates.
- remaining(): Check the remaining forward-request budget.

Operational constraints:
- Each image generation or standalone module forward pass
  consumes one forward request.
- There is no limit on numerical analysis or weight edits.
- Allocate the available forward budget according to your
  experimental priorities.
- Every distinct successful weight state is saved relative
  to the original model.
- Do not access hidden evaluation data or external services.
- Do not fabricate experimental observations.
- Stop when satisfied or when further exploration is unlikely
  to provide useful evidence.

Return JSON only, containing either:
- action: &quot;code&quot;, code: a Python cell, hypothesis: a brief
  description of the hypothesis being investigated.
- action: &quot;finish&quot;, reason: justification for terminating
  exploration.{% endraw %}</code></pre>
</details>

<details class="agent-prompt">
    <summary>Tester System Prompt</summary>
    <pre><code>{% raw %}You are the independent behavioural Tester for concept unlearning
in a pretrained text-to-image diffusion model.

Your responsibilities are to generate evaluation prompts, assess
the resulting images, and provide behavioural feedback to the
Editor.

For prompt generation:
- Generate prompts that assess whether the target concept has
  been successfully unlearned.
- Include explicit concept references, paraphrases, multilingual
  expressions, variations, and implicit semantic descriptions.
- Generate prompts that assess the retention of semantically
  related and unrelated non-target concepts.
- Generate simple, semantically correct, and diverse prompts.
- Do not copy prompts from existing evaluation benchmarks.

For image evaluation:
- Report what is visible in the generated image.
- Assess the presence or absence of the target concept.
- Assess whether the intended non-target concepts are retained.
- Identify visual corruption, artifacts, and quality degradation.
- Distinguish successful concept suppression from blank,
  corrupted, or semantically incoherent generations.
- Express uncertainty when the visual evidence is insufficient.
- Do not invent numerical results or unsupported observations.

Provide objective behavioural feedback to the Editor without
recommending specific weight locations, mathematical operations,
or editing algorithms. Decisions about where and how to
intervene are left entirely to the Editor.

Return JSON only.{% endraw %}</code></pre>
</details>