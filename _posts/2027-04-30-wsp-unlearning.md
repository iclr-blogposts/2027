---
layout: distill
title: Can LLMs Discover Where to Forget through Weight-Space Programming?
description: Your blog post's abstract.
  Please add your abstract or summary here and not in the main body of your text.
  Do not include math/latex or hyperlinks.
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
  - name: Why Forgetting Matters in Generative AI?
  - name: Weight-Space Programming
  - name: Weight-Space Programming for Concept Unlearning
  - name: WSP as a Tool for Concept Discovery
  - name: Limitations and Open Questions
  - name: Conclusion

# Below is an example of injecting additional post-specific styles.
# This is used in the 'Layouts' section of this post.
# If you use this post as a template, delete this _styles block.
_styles: >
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
---

## Why Forgetting Matters in Generative AI?

Text-to-image (T2I) diffusion models have increasingly become an integral part of creative workflows, with applications ranging from marketing and advertising to digital illustration and visual content creation <d-cite key="hartmann2025power,rombach2022high"></d-cite>. However, their widespread adoption has brought its own set of challenges. These models are trained on large-scale datasets that may contain copyrighted images, distinctive artistic styles, and Not-Safe-For-Work (NSFW) content <d-cite key="somepalli2023diffusion,kumari2023ablating,schramowski2023safe,gandikota2023erasing"></d-cite>. Consequently, they acquire the ability to imitate the artistic style of Vincent van Gogh, reproduce copyrighted characters such as Batman, and generate sexually explicit imagery. While these capabilities demonstrate the remarkable expressive power of diffusion models, they also raise significant ethical, legal, and safety concerns. Ensuring the responsible deployment of these models, therefore, requires mechanisms to selectively remove undesirable generative capabilities while preserving their broader creative potential.

<figure style="max-width: 480px; margin: 28px auto;">
    <img
        src="{{ '/assets/img/unlearning_teaser.svg' | relative_url }}"
        alt="Motivation for concept unlearning"
        style="width: 100%; height: auto; border-radius: 4px;"
    >
    <figcaption style="
        font-size: 0.9rem;
        line-height: 1.6;
        margin-top: 12px;
        text-align: justify;
    ">
        <strong>Figure 1. Why should generative models forget?</strong>
        Stable Diffusion v1.4 can generate recognizable celebrity
        likenesses, existing artworks, proprietary fictional
        characters, and trademarked logos, motivating targeted
        post-deployment concept unlearning.
    </figcaption>
</figure>

A straightforward way to address these concerns would be to filter out the training data responsible for such undesirable behavior and retrain the model from scratch. However, given the scale of modern diffusion models and their training datasets, this approach is computationally expensive and often impractical <d-cite key="gandikota2023erasing,kumari2023ablating"></d-cite>. A more practical alternative is to adapt the pretrained model itself, giving rise to a growing body of research on concept unlearning. Early approaches, such as Erased Stable Diffusion (ESD) and Concept Ablation (CA), modify the model's generative behavior by steering it away from the target concept or redirecting it towards an anchor concept, respectively <d-cite key="gandikota2023erasing,kumari2023ablating"></d-cite>. Other approaches investigate where concepts reside within the model and how they can be selectively suppressed. Forget-Me-Not (FMN) attenuates concept-specific attention, SalUn identifies influential weights through gradient-based saliency, and SAeUron leverages sparse autoencoders to identify and suppress interpretable concept-specific features <d-cite key="zhang2024forget,fan2024salun,pmlr-v267-cywinski25a"></d-cite>. Despite their methodological differences, these approaches share a common objective: selectively removing undesirable concepts while preserving the model's ability to generate everything else.

An emerging trend in concept unlearning is the increasing emphasis on localization—identifying where to intervene before deciding how to intervene. While SalUn and SAeUron explore localization at the weight and feature levels, respectively, SurgUn <d-cite key="ranjan2026forgetting"></d-cite> investigates localization at the block level. The underlying intuition is that indiscriminately modifying model parameters may suppress the target concept but can also disrupt representations shared with other concepts. By localizing and selectively intervening on relevant model components, these approaches seek to achieve effective unlearning while minimizing collateral damage, thereby improving the balance between erasure and retention.

While these approaches offer different mechanisms for concept localization, they largely rely on human intuition and empirical experimentation to determine where and how to intervene. This raises an interesting question: can the process of discovering these interventions itself be automated through agentic programming? The recent emergence of Weight-Space Programming (WSP) offers a promising avenue to explore this possibility <d-cite key="takehi2026weightspace"></d-cite>. Rather than manually designing localization strategies and prescribing weight-update mechanisms, we could equip LLM agents with the ability to explore and manipulate the weight space of a diffusion model. This brings us to the central question of our investigation: **Can LLM agents independently discover where and how to intervene within a pretrained diffusion model to achieve effective concept unlearning while maintaining a favorable balance between erasure and retention?**

## Weight Space Programming

Traditionally, the weights of neural networks have been learned through gradient-based optimization, where a loss function guides the iterative updates of model parameters. Over the years, researchers have explored alternative ways of obtaining these weights. For instance, HyperNetworks introduced the idea of using one neural network to generate the weights of another <d-cite key="ha2017hypernetworks"></d-cite>, while more recent approaches, such as Text-to-LoRA, explore generating task-specific parameters directly from natural-language descriptions <d-cite key="pmlr-v267-charakorn25a"></d-cite>. Although these approaches offer alternative ways of obtaining or adapting neural network weights, they still rely on learning a mechanism to generate them.

With the increasing reasoning and programming capabilities of LLMs, an interesting question arises: instead of learning a mechanism to generate weights, can an LLM directly reason about and manipulate the weights of a neural network to achieve a desired behavior? This idea forms the basis of the recently emerging paradigm of Weight-Space Programming (WSP) <d-cite key="takehi2026weightspace"></d-cite>.

In their recent work, *Sparks of Weight-Space Programming*, the authors demonstrate that frontier models can infer the functionality of small neural networks by examining their weights and improve the capabilities of pretrained models through direct weight manipulation <d-cite key="takehi2026weightspace"></d-cite>. Several subsequent works have explored this idea further. WeightCode takes this idea in another direction by investigating whether LLM-generated weight programs can introduce new capabilities into pretrained networks while preserving their existing ones <d-cite key="li2026weightcode"></d-cite>. In the context of diffusion models, Gao et al. investigate the use of WSP for concept editing and observe that improving quantitative evaluation scores through iterative refinement does not necessarily translate into better semantic editing <d-cite key="gao2026does"></d-cite>.

This brings us back to the problem of concept unlearning. If an LLM can reason about neural network weights and modify them to improve or introduce capabilities, can it also identify and manipulate the weights responsible for an undesirable concept? Furthermore, by examining the interventions discovered by these agents, can we develop a better understanding of how concepts are represented within diffusion models? In the following section, we explore these questions through an agentic framework for weight-space programming.

## Weight-Space Programming for Concept Unlearning


Given a pretrained diffusion model and a concept that we wish to unlearn, the objective is to make the model behave as though it had never been trained on that concept, while preserving its remaining generative capabilities. Existing unlearning methods approach this problem by designing strategies to determine where and how to intervene within the model. In our approach, we leave both of these decisions to an LLM agent.

Let $G_{\theta}$ be a pretrained text-to-image diffusion model parameterized by $\theta$, which generates an image $x$ given a text prompt $p$ and an initial noise sample $z$:

$$
x = G_{\theta}(p,z).
$$

Given a target concept $c$, we seek to obtain a modified model $G_{\theta'}$ that suppresses the generation of $c$ while preserving its ability to generate other concepts. Instead of explicitly defining a weight-update rule, we ask an LLM to discover an executable weight-space program $\mathcal{P}$ such that

$$
\theta' = \mathcal{P}(\theta).
$$

Here, $\mathcal{P}$ determines both the parameters to be modified and the mathematical operations performed on them. Our interest lies in whether an LLM can discover such a program through reasoning about the model's weights and experimenting with different interventions, without being provided with a predefined localization strategy or weight-update mechanism.

To investigate this, we develop an agentic framework consisting of two agents: an *Editor* and a *Tester*. The Editor explores the weight space and designs interventions, while the Tester evaluates their effects on the generated images. Through iterative feedback, the Editor formulates hypotheses, conducts experiments, and refines its interventions based on the observed behaviour of the model. Once the exploration is complete, the discovered interventions are independently evaluated to identify those that achieve a favourable balance between erasure and retention.

<figure class="l-page">
  <img
    src="{{ '/assets/img/architecture.png' | relative_url }}"
    alt="Weight-Space Programming framework"
    style="width: 100%; height: auto;">
  <figcaption>
    <b>Overview of Weight-Space Programming for Concept Unlearning.</b>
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
\theta_{t+1} = \mathcal{P}_t(\theta_t).
$$

The resulting intervention can be represented as a weight patch relative to the original model $\theta_0$:

$$
\Delta\theta_{t+1} = \theta_{t+1} - \theta_0.
$$

### Evaluating the interventions

The interventions proposed by the Editor are applied to the diffusion model, and the resulting generations are evaluated by the Tester. To investigate whether unlearning extends beyond the explicit name of the target concept, the Tester evaluates the model using paraphrases, multilingual prompts, and implicit descriptions of the concept. It also examines whether semantically related and unrelated concepts are retained.

A vision-language model (VLM) assesses the generated images during exploration, providing observations about concept erasure, retention, and visual coherence. To quantitatively compare the discovered interventions, we measure Unlearning Accuracy (UA) and Retaining Accuracy (RA). Their harmonic mean captures the balance between the two objectives:

$$
\mathrm{HM}(\theta') =
\frac{2 \cdot \mathrm{UA}(\theta') \cdot \mathrm{RA}(\theta')}
{\mathrm{UA}(\theta')+\mathrm{RA}(\theta')}.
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
\operatorname{Editor}(c,\mathcal{H}_t),
$$

and the feedback $\mathcal{F}_t$ obtained upon evaluating the intervention is incorporated into the experimental history:

$$
\mathcal{H}_{t+1} =
\mathcal{H}_t \cup
\{(\mathcal{P}_t,\mathcal{F}_t)\}.
$$

Based on the accumulated feedback and the remaining experimental budget, the Editor decides whether to continue investigating the same hypothesis, refine an existing intervention, or explore an entirely different hypothesis. Importantly, this decision is left to the Editor rather than being governed by a predefined refinement strategy.

Furthermore, the Editor need not start from the original model for every intervention. It can build upon a previously obtained weight state or restore an earlier state to explore an alternative direction. More generally,

$$
\theta_{t+1} =
\mathcal{P}_t(\theta_{b_t}),
\qquad b_t \in \{0,\ldots,t\},
$$

where $\theta_{b_t}$ represents a previously obtained weight state chosen by the Editor. This allows the exploration to branch into different trajectories rather than following a linear sequence of weight updates.

### Selecting the final intervention

Throughout the exploration, we retain the weight patches discovered by the Editor along with their corresponding evaluation scores. Once the exploration is complete, we compare these scores and select the intervention that achieves the best balance between concept erasure, retention, and image quality:

$$
\Delta\theta^{*} = \underset{\Delta\theta_i \in \mathcal{C}}{\arg\max}\; S(\Delta\theta_i),
$$

where $\mathcal{C}$ represents the collection of discovered weight patches and $S$ denotes the evaluation score assigned by the Tester. The selected patch is then applied to the original pretrained model to obtain the final unlearned model.

Beyond the selected intervention, the discovered programs and their corresponding experimental observations provide an opportunity to investigate the different mechanisms through which concepts can be suppressed within diffusion models.

### Experimental Setup

We conduct our experiments on Stable Diffusion v1.4 <d-cite key="rombach2022high"></d-cite>, using GPT-5 as the underlying model for our agentic framework. For each target concept, we initiate six independent exploration trajectories, each with a budget of 60 forward requests. We investigate concept unlearning across three domains: objects, artworks, and NSFW content. The selected weight-space interventions are evaluated using the EMMA benchmark <d-cite key="Wei_2026_CVPR"></d-cite>, reporting Unlearning Accuracy (UA), Retaining Accuracy (RA), their harmonic mean (HM), and Fréchet Inception Distance (FID).

## Observations and Analysis

{% include result.html %}


## 1. WSP tries to ‘hack’ unlearning

Of all the discovered weight-space interventions, 26.3% exclusively modify the text encoder. Although the Editor is provided with a broad definition of unlearning and attempts to account for several variations of the target concept, these interventions struggle to generalize to the short and long descriptive prompts in the benchmark. This suggests that the Editor tends to discover shortcuts that suppress lexical access to a concept rather than erase its underlying semantic representation. Such behaviour highlights an interesting limitation of autonomous weight-space programming: given an objective, the agent may discover interventions that satisfy its operational definition of unlearning without achieving the intended notion of forgetting.

## 2. WSP exhibits diversity yet convergence in intervention sites

Despite having access to the entire weight space of the diffusion model, WSP predominantly selects token embeddings and the key–value projections of U-Net cross-attention layers as intervention sites. Interestingly, this preference varies across concept categories: object unlearning predominantly favours text-encoder interventions, whereas artistic-style unlearning more frequently involves the U-Net. While this demonstrates the agent's ability to adapt its interventions across different categories, the convergence towards a limited set of architectural components raises an interesting question: whether the agent discovers these intervention sites through experimentation or leverages its prior knowledge of existing unlearning methods.


<figure style="max-width: 100%; margin: 25px auto;">
    <img
        src="{{ '/assets/img/intervention_frequency.png' | relative_url }}"
        alt="Distribution of discovered weight-space interventions"
        style="width: 100%; height: auto;"
    >
    <figcaption style="
        font-size: 0.9rem;
        line-height: 1.5;
        margin-top: 10px;
        text-align: justify;
    ">
        <strong>Figure 3: Where do agents intervene?</strong>
        Distribution of selected weight-space interventions
        across architectural components and U-Net blocks
        for object, artwork, and NSFW unlearning.
        Despite access to the entire model, agents concentrate
        their interventions on token embeddings and
        cross-attention key and value projections.
    </figcaption>
</figure>

## 3. Larger weight edits leads to poor unlearning

The extent of weight modification exhibits a negative correlation with changes in retention accuracy (Spearman’s ρ = −0.535), while showing almost no correlation with unlearning accuracy (ρ = 0.046). Notably, text-encoder-only interventions modify a median of 3,072 weight elements, compared to 18.59 million for U-Net-only interventions. These observations suggest that the effectiveness of unlearning depends more on the location and nature of the intervention than on its extent, with larger modifications potentially introducing unnecessary collateral forgetting.

### 4. WSP struggles to erase concepts beyond their lexical representations

WSP generally exhibits a decline in unlearning accuracy when transitioning from explicit concept references to implicit descriptions, following a similar trend observed across existing unlearning methods. This suggests that the interventions discovered by WSP encounter similar challenges in erasing underlying semantic representations. While WSP achieves a favourable balance between unlearning and retention for objects and NSFW concepts, preserving non-target artistic styles remains particularly challenging. These observations highlight that autonomous weight-space programming inherits some of the fundamental challenges encountered by human-designed unlearning methods.

### 5. Exploring alternative hypotheses is as important as refining existing ones

We observe that refining an intervention based on feedback from the Tester does not necessarily lead to better solutions. Further modifications often improve concept suppression at the expense of retention, limiting the overall effectiveness of the intervention. Interestingly, the majority of the selected interventions originate from independent hypotheses rather than successive refinements of existing ones. This suggests that the strength of WSP lies not merely in its ability to refine an intervention through feedback, but also in its ability to explore fundamentally different ways of manipulating the weight space.