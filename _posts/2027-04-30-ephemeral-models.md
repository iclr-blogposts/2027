---
layout: distill
title: Could Models Become Ephemeral?
description: This blog is a proof of concept that hypernetworks could be used to dynamically generate specialist models. On ARC-1D, we show that a single hypernetwork is able to generate the weights of many task-specific models from few-shot examples; the task vectors from which the weights are generated form a structured space, and the resulting models can partially generalise to compositions and transformations not seen during training. Following the current trend of agentic code generation making software increasingly more single-use, could weight generation make models ephemeral?
date: 2027-04-30
future: true
htmlwidgets: true

# anonymize when submitting
authors:
  - name: Anonymous

# must be the exact same name as your blogpost
bibliography: 2027-04-30-ephemeral-models.bib

# Add a table of contents to your post.
#   - make sure that TOC names match the actual section names
#     for hyperlinks within the post to work correctly.
toc:
  - name: Motivation
  - name: Demo
  - name: Related Work
    subsections:
      - name: Small and Specialised Models
      - name: Hypernetworks and Weight Generation
      - name: Abstract Reasoning and Function Induction
      - name: Meta-Learning and Few-Shot Adaptation
  - name: Methodology
    subsections:
      - name: "Data: ARC-1D"
      - name: Problem Formulation
      - name: Hypernetwork
      - name: Training Objective
  - name: Experiments
    subsections:
      - name: Capacity of Specialised Models
      - name: Generating Specialised Models with Hypernetworks
      - name: Generate Once, Execute Many
      - name: Compositions and Unseen Transformations
      - name: Ablations
  - name: Open Gaps
  - name: Closing Remarks

# Results table: colours of the gains and losses from removing the task ID, its two group rows, no
# wrapping inside a cell; on a phone it is smaller and each change sits under its value, so it fits.
# .step-figure: a step or part of the opening figure, shown again in its section; one image per theme.
# Counters: sections and subsections are numbered as in a paper, in the headings and the contents list, so the text can refer to a section by number.
# .inline-icon: a small picture inside a line of text (the tower in the capacity figure's caption).
# .promise: the three points under the opening figure, spaced apart.
# h4: the theme sets it small and in capitals; here it is bold at the size of the text.
# mjx-container: the theme lets display equations scroll, which shows a vertical scrollbar; the padding keeps them unclipped.
# .bigger-picture: the takeaway box at the end of a section, drawn as a picture frame in outline: two lines (the border and ::before) joined by a diagonal at each corner (the four backgrounds), as on mitred wood; the CSS writes its "Bigger picture" title as a plate on the bottom edge.
_styles: >
  .bigger-picture { position: relative; margin: 1.8rem 0 2.2rem; padding: calc(10px + 0.9rem) calc(10px + 1.1rem) calc(10px + 1.2rem); border: 2px solid var(--global-theme-color); background: linear-gradient(to top right, transparent calc(50% - 1px), var(--global-theme-color) calc(50% - 1px), var(--global-theme-color) calc(50% + 1px), transparent calc(50% + 1px)) 0 0 / 8px 8px no-repeat, linear-gradient(to top right, transparent calc(50% - 1px), var(--global-theme-color) calc(50% - 1px), var(--global-theme-color) calc(50% + 1px), transparent calc(50% + 1px)) 100% 100% / 8px 8px no-repeat, linear-gradient(to top left, transparent calc(50% - 1px), var(--global-theme-color) calc(50% - 1px), var(--global-theme-color) calc(50% + 1px), transparent calc(50% + 1px)) 100% 0 / 8px 8px no-repeat, linear-gradient(to top left, transparent calc(50% - 1px), var(--global-theme-color) calc(50% - 1px), var(--global-theme-color) calc(50% + 1px), transparent calc(50% + 1px)) 0 100% / 8px 8px no-repeat; }
  .bigger-picture::before { content: ""; position: absolute; inset: 8px; border: 2px solid var(--global-theme-color); pointer-events: none; }
  .bigger-picture::after { content: "Bigger picture"; position: absolute; left: 50%; bottom: -8px; transform: translateX(-50%); padding: 0.1rem 0.9rem; font-size: 0.72rem; line-height: 1.4; font-weight: 700; letter-spacing: 0.12em; text-transform: uppercase; white-space: nowrap; color: var(--global-theme-color); background: var(--global-bg-color); border: 2px solid var(--global-theme-color); }
  d-article .bigger-picture p { margin: 0; }
  d-article .bigger-picture p + p { margin-top: 0.6rem; }
  .delta-up { color: #237A68; font-weight: 700; }
  .delta-down { color: #6B4C93; font-weight: 700; }
  html[data-theme="dark"] .delta-up { color: #5CC2B3; }
  html[data-theme="dark"] .delta-down { color: #B79AE0; }
  d-article { counter-reset: sec; }
  d-article h2[id] { counter-increment: sec; counter-reset: sub; }
  d-article h3[id] { counter-increment: sub; }
  d-article h2[id]::before { content: counter(sec); margin-right: 0.5em; }
  d-article h3[id]::before { content: counter(sec) "." counter(sub); margin-right: 0.5em; }
  d-contents nav { counter-reset: tsec; }
  d-contents nav > div { counter-increment: tsec; counter-reset: tsub; }
  d-contents nav li { counter-increment: tsub; }
  d-contents nav > div > a::before { content: counter(tsec); margin-right: 0.4em; }
  d-contents nav li > a::before { content: counter(tsec) "." counter(tsub); margin-right: 0.4em; }
  .promise li { margin-bottom: 0.6rem; }
  d-article img.inline-icon { height: 1.35em; width: auto; vertical-align: -0.3em; display: inline; margin: 0; }
  .step-figure { width: min(100%, 560px); margin: 1rem auto 0; }
  .step-figure img { width: 100%; height: auto; }
  html[data-theme="dark"] .step-light, html:not([data-theme="dark"]) .step-dark { display: none; }
  d-article mjx-container[display="true"] { overflow-y: hidden; padding: 0.5em 0; margin: -0.3em 0 0.4em !important; }
  @media (max-width: 480px) { d-article mjx-container[display="true"] { font-size: 95% !important; } }
  .step-figure + p { margin-top: 1rem; }
  d-article iframe { display: block; }
  d-article h4 { text-transform: none; font-size: 1.06rem; font-weight: 700; }
  tr.table-group td { background: rgba(128, 128, 128, 0.14); font-style: italic; }
  .results { width: 100%; }
  .results th, .results td { white-space: nowrap; }
  d-article .results thead tr:first-child th { border-bottom: 0; padding-bottom: 0; }
  d-article .results thead tr + tr th { border-top: 0; }
  d-article .results th[colspan] { text-align: center; }
  d-article .results th:nth-child(3), d-article .results td:nth-child(3) { border-left: 1px solid var(--global-divider-color); }
  @media (max-width: 600px) { d-article .results th, d-article .results td { font-size: 0.75rem; padding: 4px 3px; } .results .delta-up, .results .delta-down { display: block; } }
---


With the rise of agentic models, writing code has become cheap. What was once a slow, specialised skill is now a single-use commodity. For a single task, we can use models to: generate code, execute code, and then throw that code away. Making it ephemeral. 

In this blog we argue that the next ephemeral frontier could be the models themselves. By ephemeral, we mean a model that is generated on demand, kept for the lifespan of the task, and then discarded.

Given the status quo, a natural question is arguing for the large general-purpose model. However, we show that **specialist models require less capacity** ([Section&nbsp;5.1](#capacity-of-specialised-models)). On ARC-1D -- a set of simplistic few-shot puzzle tasks -- we show that learning all tasks at once requires more parameters, while an individual task requires only a tiny specialised model. Which follows, *could such models be generated on the fly?* 

To test this hypothesis, we compare training: individual models per task; joint models for all tasks; and a hypernetwork used to generate the individual models per task. We verify that **a hypernetwork can generate task-specific models on the fly** ([Section&nbsp;5.2](#generating-specialised-models-with-hypernetworks)). Given a few examples, it generates the weights of another small and reusable model ([Section&nbsp;5.3](#generate-once-execute-many)) in a single forward pass. Decoupling the shared weights needed to understand the task from the weights needed to solve the task. In recent literature, training tiny specialised models often relies on a task identifier, which raises the question of *generalisation to tasks beyond the training set?*  

Finally, we compare the hypernetwork's ability to generalise to unseen tasks with, and without, task identifiers. We find that without the identifier, the **hypernetwork is able to (partially) generalise to compositions and unseen transformations** ([Section&nbsp;5.4](#compositions-and-unseen-transformations)). We suspect this is due to the shared structured space from which the task-specific model weights are generated. 

**This could have a profound impact on the way we use AI.** Instead of using a monolithic model behind a costly, cloud-deployed API, the API could provide you a reusable network that runs locally on your device. This ability to decouple task understanding and execution has benefits for privacy and security -- sensitive data staying local, and less reliance on remote servers. Important applications arise in: personalised and private models on device; lightweight controllers for robotics given few examples; and initialisations to reduce training costs or skipping backprop altogether.

So we ask, could models become ephemeral? 

<div id="fig-overview">
  <iframe src="{{ 'assets/html/2027-04-30-ephemeral-models/figure.html' | relative_url }}" title="The method step by step: a task, the hypernetwork and its weights, the model they define, and that model run on a new input" frameborder="0" scrolling="no" height="380px" width="100%"></iframe>
</div>
<div class="caption">
  An encoder \(\phi_\omega\) maps the three support set examples \(Z_{\mathcal E}\) to a task vector \(z_{\mathcal E}\).
  A decoder \(\psi_\rho\) turns \(z_{\mathcal E}\) into every weight \(w_{\mathcal E}\) of a small Transformer \(f(\cdot;w_{\mathcal E})\).
  Once generated, \(f\) is decoupled and needs no examples: given a new query input \(x^\prime\), it predicts the output \(\hat y^\prime\).
</div>

## Motivation

Tiny models such as HRM <d-cite key="wang2025hierarchicalreasoningmodel"></d-cite>,
TRM <d-cite key="jolicoeur2025less"></d-cite> and
URM <d-cite key="gao2025universalreasoningmodel"></d-cite> have shown that small networks can
solve abstract reasoning problems such as ARC-AGI. A deeper
analysis of the HRM architecture <d-cite key="schurholt2025hrm"></d-cite> finds that the
refinement loops are less valuable during inference than in training, and that
performance stems largely from fitting each evaluation puzzle with a learned
identifier, the `puzzle_id`. An alternative approach,
CompressARC <d-cite key="liao2025arcagipretraining"></d-cite>, needs no identifier. It
optimises a separate network from scratch at test time. Interestingly, the authors
suggest using a hypernetwork to learn the mapping of puzzle embeddings to weights as
future work.
However, in all of these examples, solving a new task requires optimisation at test
time. But what if a forward pass could replace this step?

In-context learning <d-cite key="brown2020_fewshotlearners,min-etal-2022-rethinking,dong-etal-2024-survey"></d-cite> already does so, but
still requires a large general-purpose model and remains tied to its context.
We explore an approach using hypernetworks <d-cite key="ha2017hypernetworks,Chauhan_2024"></d-cite> that
uses shared parameters to understand the task from the examples and then generates the weights of a compact model
that executes independently. Similarly,
Text-to-LoRA <d-cite key="charakorn2025texttolora"></d-cite> generates adapters
from textual descriptions; but here our result is standalone, reusable and small
enough to run locally. Task induction thereby becomes model weight generation.

## Demo

This demo allows for an intuitive case-in-point. Since our models are only a few thousand parameters, we can run them **locally in your browser!**

First, create a task: select one of our options or
provide three examples yourself. Next, pass it to a hypernetwork, which generates a
task-specific model for you. The result is local and specialised to your examples,
ready for new inputs.

<div id="demo-frame">
  <iframe src="{{ 'assets/html/2027-04-30-ephemeral-models/demo.html' | relative_url }}" title="Interactive demo: generate a model from three examples and run it" frameborder="0" scrolling="auto" height="1750px" width="100%"></iframe>
</div>

## Related Work

In this section, we would like to contextualise this idea by highlighting some related and
motivating research.

### Small and Specialised Models

Large general-purpose models provide broad capabilities, while smaller task-specific models can achieve strong performance on narrower tasks with substantially less capacity <d-cite key="hsieh-etal-2023-distilling"></d-cite>. Such specialists are commonly obtained through fine-tuning or distillation <d-cite key="Wang2020,tang2019distillingtaskspecificknowledgebert"></d-cite>, while lottery-ticket results suggest that much smaller subnetworks can retain the functionality of larger networks <d-cite key="malach2020_lotteryticket"></d-cite>. 

Recent abstract-reasoning models, including HRM <d-cite key="wang2025hierarchicalreasoningmodel"></d-cite>, TRM <d-cite key="jolicoeur2025less"></d-cite>, and URM <d-cite key="gao2025universalreasoningmodel"></d-cite>, further show that small networks can solve complex reasoning tasks through iterative computation, extended through stochastic exploration <d-cite key="sghaier2026probabilistictinyrecursivemodel"></d-cite> and adaptive fixed-point iteration <d-cite key="movahedi2026fixedpoint"></d-cite>. Similarly, neural algorithmic reasoning has progressed from specialist models executing individual algorithms towards generalist models learning across collections of algorithms <d-cite key="ibarz2022a"></d-cite>. 

Rather than training each specialist independently or representing all functions within shared parameters, we ask whether a general model can infer a function from a few demonstrations and directly generate the corresponding compact specialist.

### Hypernetworks and Weight Generation

Hypernetworks generate the parameters of a target network with a forward pass, enabling rapid instantiation of task-specific weights <d-cite key="ha2017hypernetworks,Chauhan_2024"></d-cite>. Subsequent work has improved scalability through weight chunking <d-cite key="Zhao_Kobayashi_Sacramento_von_Oswald_2020"></d-cite>, low-rank factorisations <d-cite key="Bertinetto2016,hypertransformer2022"></d-cite>, and parameter-efficient generation, including adapters and LoRA updates <d-cite key="karimi-mahabadi-etal-2021-parameter,ruiz2024,charakorn2025texttolora,liang2025draganddrop"></d-cite>. In parallel, generative weight-space models learn distributions over neural-network parameters <d-cite key="han2026surveyweightspacelearning,zeng2026generative,wang2026position"></d-cite>, using conditional diffusion to generate task- or domain-specific parameters <d-cite key="jin2024conditionalloraparametergeneration,xie2024weight"></d-cite>, recurrent diffusion to scale to complete large networks <d-cite key="wang2025scaling"></d-cite>, and flow matching for efficient full-network generation <d-cite key="gupta2026deepweightflow"></d-cite>. 

Rather than generating from collections of trained parameters or explicit task conditions, we infer a function from a few input–output demonstrations and instantiate it as the complete weights of a small executable model. We further ask whether generating many such models induces a structured weight space that supports generalisation between functions.

### Abstract Reasoning and Function Induction

ARC-AGI <d-cite key="chollet2019measure"></d-cite> frames abstract reasoning as few-shot function induction, where an unknown transformation must be inferred from input–output demonstrations and applied to a held-out query. ARC-1D translates this setting to one-dimensional discrete sequences, providing a controlled setting for studying function induction with sequence models <d-cite key="xu2024llms"></d-cite>.

Approaches to ARC-style problems differ in how this inferred function is represented and recovered, ranging from direct prediction to explicit or latent program induction <d-cite key="li2025combining"></d-cite>. Latent Program Networks, for example, learn a latent program space and search within it at test time <d-cite key="macfarlane2025searching"></d-cite>, while recent work on ARC-1D learns structured latent function spaces that support compositional generalisation <d-cite key="shirakami2026compositional"></d-cite>. Related work has proposed puzzle-specific weight perturbations and suggests hypernetworks mapping puzzle embeddings to model parameters as a direction for ARC <d-cite key="liao2025arcagipretraining"></d-cite>. Similarly, HRM conditions predictions on learned `puzzle_id` embeddings rather than few-shot context; subsequent analysis identifies this as a major limitation because inference is restricted to puzzle identities observed during training, motivating approaches that infer task identity directly from demonstrations <d-cite key="schurholt2025hrm"></d-cite>.

We instead amortise function induction into a hypernetwork that maps demonstrations directly to the complete parameters of a reusable specialist, and ask whether task identity can be inferred from these demonstrations without an explicit puzzle embedding. We further study whether the resulting weight space supports generalisation to novel compositions and transformations not seen during training.

### Meta-Learning and Few-Shot Adaptation

Our formulation is closely related to meta-learning, where models learn across tasks to adapt from few examples <d-cite key="Hospedales2022"></d-cite>. Gradient-based methods such as MAML <d-cite key="maml2017"></d-cite> and Reptile <d-cite key="nichol2018firstordermetalearningalgorithms"></d-cite> learn shared parameters that can be adapted to each task through a small number of optimisation steps, while LEO <d-cite key="rusu2018metalearning"></d-cite> performs this task-specific optimisation in a learned low-dimensional latent parameter space. Other approaches avoid task-specific optimisation through differentiable solvers <d-cite key="bertinetto2018metalearning"></d-cite>, fast weights <d-cite key="Munkhdalai2017"></d-cite>, or direct prediction of task-specific parameters <d-cite key="Bertinetto2016,nava2022metalearning"></d-cite>.

Our setting differs from conventional few-shot meta-learning because augmentation provides many training episodes for each transformation; the few-shot constraint applies within each episode, where a small support set must specify the function and the parameters that execute it. This follows the data-augmented training regime common to small ARC models.

## Methodology

### Data: ARC-1D

<div class="step-figure">
  <img class="step-light" src="{{ 'assets/html/2027-04-30-ephemeral-models/steps/examples.webp' | relative_url }}" alt="Step 1 of the figure at the top of the post">
  <img class="step-dark" src="{{ 'assets/html/2027-04-30-ephemeral-models/steps/examples-dark.webp' | relative_url }}" alt="">
</div>
<div class="caption">
  A task specified by examples.
</div>

ARC-1D <d-cite key="xu2024llms"></d-cite> is a one-dimensional
variant of ARC-AGI <d-cite key="chollet2019measure,chollet2026arcprize2025technical,arcagi3_2026"></d-cite>: a benchmark combining abstract
reasoning and sequence modelling, in which each task is a transformation that
must be inferred from a few examples. An **episode** comprises a support set of three
input–output pairs and a query, all sharing one transformation. 

Explore some of the transformations from ARC-1D to further understand the generalisation task.

<div>
  <iframe src="{{ 'assets/html/2027-04-30-ephemeral-models/episodes.html' | relative_url }}" title="Example ARC-1D episodes, with a menu of the 14 transformations" frameborder="0" scrolling="auto" height="420px" width="100%"></iframe>
</div>
<div class="caption">
  The support set specifies the transformation, which is applied to the query input.
</div>

#### Evaluation

We use the 14 of its 18 transformations that a standalone model can execute without the examples. Each training episode is augmented 1,000 times by remapping colours and shifting sequences, giving a total of 561K episodes. We evaluate with the following metrics:

- **Exact-match accuracy:** a prediction is correct only if every cell matches.
- **Token accuracy:** the share of cells predicted correctly.

### Problem Formulation

We formulate weight generation as episodic meta-learning <d-cite key="Hospedales2022"></d-cite>. Let
$$\mathbb{E}$$ denote a collection of episodes, where each
$$\mathcal{E}\in\mathbb{E}$$ contains a support set and a query set,

$$
Z_{\mathcal E}=\{(x_i,y_i)\}_{i=1}^{K},
\qquad
Z'_{\mathcal E}=\{(x'_i,y'_i)\}_{i=1}^{Q}.
$$

The support and query examples share the same underlying transformation.
For ARC-1D, $$K=3$$ and $$Q=1$$, with inputs and outputs given by
variable-length sequences $$x,y\in\mathcal V^*$$ over
$$\mathcal V=\{0,\ldots,9\}$$. At test time, the model observes
$$Z_{\mathcal E}$$ and the query input $$x'$$, and must predict its output $$y'$$.

For a single episode, a base learner $$\Lambda$$ maps the support examples to
weights $$w_{\mathcal E}\in\mathbb R^p$$, which define the episode-specific
predictor $$f(\cdot;w_{\mathcal E})$$ applied to the query input:

$$
\begin{aligned}
w_{\mathcal E}&=\Lambda(Z_{\mathcal E}),\\[0.5em]
\hat y'&=f(x';w_{\mathcal E}).
\end{aligned}
$$

Meta-learning learns across episodes how to construct these predictors.
In our formulation, $$\Lambda$$ is a learned feed-forward weight generator
that produces the complete parameters of $$f$$ directly from the support
examples, without task-specific optimisation. The query is therefore
held out from the construction of $$w_{\mathcal E}$$, while its target is
used to supervise the weight generator during meta-training.

### Hypernetwork

<div class="step-figure">
  <img class="step-light" src="{{ 'assets/html/2027-04-30-ephemeral-models/steps/2.webp' | relative_url }}" alt="Step 2 of the figure at the top of the post">
  <img class="step-dark" src="{{ 'assets/html/2027-04-30-ephemeral-models/steps/2-dark.webp' | relative_url }}" alt="">
</div>
<div class="caption">
  A hypernetwork turns the task into weights.
</div>

We implement the base learner $$\Lambda$$ as an encoder–decoder
hypernetwork. A task encoder
$$\phi_\omega$$ compresses the support set into an episode representation
$$z_{\mathcal E}$$, and a weight decoder $$\psi_\rho$$ maps this representation
to the complete parameters of the episode-specific predictor:

$$
\begin{aligned}
z_{\mathcal E}&=\phi_\omega(Z_{\mathcal E}),\\[0.5em]
w_{\mathcal E}&=\psi_\rho(z_{\mathcal E}).
\end{aligned}
$$

These are then combined into the whole hypernetwork, such that we have

$$
\Lambda_{\omega,\rho}=\psi_\rho\circ\phi_\omega.
$$

Task inference and task execution are therefore separated: the support
examples are processed by the hypernetwork, while the generated parameters
$$w_{\mathcal E}$$ provide the interface to the predictor that executes the
inferred transformation.

#### Task Encoder

<div class="step-figure">
  <img class="step-light" src="{{ 'assets/html/2027-04-30-ephemeral-models/steps/encoder.webp' | relative_url }}" alt="The whole diagram, with all but the task encoder and the task vector faded">
  <img class="step-dark" src="{{ 'assets/html/2027-04-30-ephemeral-models/steps/encoder-dark.webp' | relative_url }}" alt="">
</div>

The encoder $$\phi_\omega$$ is a Transformer operating on the $$K$$ support
pairs. Each token is represented as

$$
e(t)
=
e_{\mathrm{tok}}(t)
+
e_{\mathrm{ex}}(i)
+
e_{\mathrm{role}}(t),
$$

combining token, support-example, and input/output-role embeddings.
RoPE <d-cite key="su_2024_rope"></d-cite> provides positional information, with positions
reset for each input and output sequence. Learned-query attention pooling
reduces the resulting support representations to a single episode
representation
$$z_{\mathcal E}\in\mathbb R^{d_h}$$.

#### Weight Decoder

<div class="step-figure">
  <img class="step-light" src="{{ 'assets/html/2027-04-30-ephemeral-models/steps/decoder.webp' | relative_url }}" alt="The whole diagram, with all but the task vector, the weight decoder and the weights faded">
  <img class="step-dark" src="{{ 'assets/html/2027-04-30-ephemeral-models/steps/decoder-dark.webp' | relative_url }}" alt="">
</div>

In the task-ID-conditioned variant, we augment the support-derived
representation as $$\tilde z_{\mathcal E} = z_{\mathcal E} + W_{\mathrm{id}}c_{\mathcal E}$$,
where $$c_{\mathcal E}$$ is a one-hot transformation identifier and
$$W_{\mathrm{id}}\in\mathbb R^{d_h\times14}$$ is randomly initialised and
kept fixed during training. Without task-ID conditioning, no additional
information is provided and
$$\tilde z_{\mathcal E}=z_{\mathcal E}$$.

<div class="step-figure">
  <img class="step-light" src="{{ 'assets/html/2027-04-30-ephemeral-models/steps/taskid.webp' | relative_url }}" alt="The decoder part of the diagram with a task ID: below the hypernetwork's box, a one-hot vector passes through a frozen network, and the result is added to the task vector">
  <img class="step-dark" src="{{ 'assets/html/2027-04-30-ephemeral-models/steps/taskid-dark.webp' | relative_url }}" alt="">
</div>

The decoder $$\psi_\rho$$ is a two-layer MLP without a bias term,

$$
\begin{aligned}
z'_{\mathcal E}&=\mathrm{GELU}(W_1\tilde z_{\mathcal E}),\\[0.5em]
w_{\mathcal E}&=W_2z'_{\mathcal E},
\end{aligned}
$$

with
$$W_1\in\mathbb R^{d'\times d_h}$$,
$$W_2\in\mathbb R^{p\times d'}$$,
and $$d'\ll p$$.
The intermediate representation $$z'_{\mathcal E}$$ therefore provides a
low-dimensional parameter-space bottleneck: although
$$w_{\mathcal E}\in\mathbb R^p$$ specifies the complete target model,
all generated weight vectors lie in the learned subspace spanned by
$$W_2$$. Thus, the transformation inferred from the demonstrations must be
expressed through a constrained region of the target model's parameter
space.

#### Episode-Specific Predictor

<div class="step-figure">
  <img class="step-light" src="{{ 'assets/html/2027-04-30-ephemeral-models/steps/4.webp' | relative_url }}" alt="Step 4 of the figure at the top of the post">
  <img class="step-dark" src="{{ 'assets/html/2027-04-30-ephemeral-models/steps/4-dark.webp' | relative_url }}" alt="">
</div>
<div class="caption">
  It can stand alone and run locally! 🤖 📱 💻
</div>

The generated vector $$w_{\mathcal E}\in\mathbb R^p$$ contains all parameters
of $$f(\cdot;w_{\mathcal E})$$, a three-layer Canon Transformer <d-cite key="allen-zhu2025physics"></d-cite>
with RoPE. Its input tokens are embedded by the encoder's $$e_{\mathrm{tok}}$$, which is shared
across episodes and is the only part that is not generated. This architecture is fixed across
episodes, while its parameters are generated anew from each support
set.<d-footnote>Indeed, generating the architecture and weights jointly would be more expressive, alas we leave this for future work.</d-footnote>

Once $$w_{\mathcal E}$$ has been generated,
$$f(\cdot;w_{\mathcal E})$$ is a standalone model: it can be separated from
the hypernetwork and applied to new inputs using only its generated
parameters and the shared token embedding, without access to either $$Z_{\mathcal E}$$ or the
encoder–decoder that produced them.

### Training Objective

We train the hypernetwork end-to-end across episodes. For each episode, only
the support set $$Z_{\mathcal E}$$ (and, in the conditioned variant, the task ID) is provided to the hypernetwork, which
encodes it into an episode representation and decodes it into the
target-model parameters $$w_{\mathcal E}$$. The generated predictor must then
reconstruct the demonstrated input–output mapping through these parameters.

This gives an autoencoder-like reconstruction task in which task information
is compressed through a low-dimensional *weight-space* bottleneck and re-expressed
as an executable model. The episode loss is

$$
\mathcal{L}_{\mathcal E}(\omega,\rho)
=
\frac{1}{\lvert Z_{\mathcal E}\cup Z'_{\mathcal E}\rvert}
\sum_{(x,y)\in Z_{\mathcal E}\cup Z'_{\mathcal E}}
\mathcal{L}_{\mathrm{pred}}
\left(
    f(x;w_{\mathcal E}),
    y
\right),
$$

where
$$w_{\mathcal E}=\psi_\rho(\tilde z_{\mathcal E})$$.
The meta-training objective averages $$\mathcal{L}_{\mathcal E}$$ across
training episodes.

Unlike the held-out-query objective commonly used in episodic meta-learning,
we supervise on both the support and query examples
$$Z_{\mathcal E}\cup Z'_{\mathcal E}$$. The support loss requires the generated
parameters to capture the demonstrated function, while the query loss
requires that function to generalise beyond the demonstrations. Because the
entire computation from $$Z_{\mathcal E}$$ through $$w_{\mathcal E}$$ to the
predictions of $$f$$ is differentiable, these losses jointly train the task
encoder $$\phi_\omega$$ and weight decoder $$\psi_\rho$$.

## Experiments

### Capacity of Specialised Models

We hypothesise that the parameters a model requires grow with the number of
tasks it must solve. To explore this, we train a three-layer Transformer <d-cite key="vaswani2017"></d-cite> at
several widths, from 1.4K to 5.4K parameters, in two ways: as *individual
models*, one per transformation, and as a *joint model* covering the whole
task set. Every model maps one input to its output, without support examples;
the joint model may also receive a *task ID*, a learned embedding which
identifies the transformation to apply (analogous to HRM's `puzzle_id`
in ARC-AGI). All models use
RoPE <d-cite key="su_2024_rope"></d-cite>, together with
Canon layers <d-cite key="allen-zhu2025physics"></d-cite> and the Muon optimiser <d-cite key="liu2025muon"></d-cite>,
both of which we [ablate](#ablations).

<div class="row justify-content-center">
  <div class="col-sm-8">
    {% include figure.liquid path="assets/img/2027-04-30-ephemeral-models/capacity-cliff.png" class="img-fluid" %}
  </div>
</div>
<div class="caption">
  <strong>Specialisation requires less capacity.</strong>
  <em>Individual</em>: one model per transformation, averaged over the 14.
  <em>Joint</em>: one model to rule them all <img class="inline-icon" src="{{ 'assets/img/2027-04-30-ephemeral-models/eye-tower.svg' | relative_url }}" alt="">, with or without a task-ID embedding.
  Bands show ±1 s.d. across 5 seeds.
</div>

We show that a model with few parameters can solve an individual ARC-1D
transformation. However, learning all 14 jointly requires more capacity,
and a task-ID embedding narrows the gap considerably. The burden therefore
comes from holding many transformations in shared parameters and knowing when
to apply them. Ideally, the model carrying out a transformation would be
lightweight, specialised and relieved of that choice. This motivates decoupling the shared weights needed to understand the task from the weights needed to execute the task. *Given that a tiny network can represent each solution,
can a hypernetwork learn to generate those networks from examples?*

<div class="bigger-picture" markdown="1">
Not every task requires the capacity of a large general-purpose model. If a tiny specialised model suffices for a particular task, why spend the computational resources of a large model every time we execute it?
</div>

### Generating Specialised Models with Hypernetworks

We train a single 10K-parameter hypernetwork across all 14 transformations. In
one forward pass, it maps a support set to the 1,204 weights of the smallest
target model from above (1.4K parameters; the token embedding is shared with
the hypernetwork). We compare two variants: one
conditioned on the support set alone, and one that also receives a
task-ID embedding, here frozen rather than learned.

{% include figure.liquid path="assets/img/2027-04-30-ephemeral-models/generated-per-task.png" class="img-fluid" %}

<div class="caption">
  <strong>Generated models approach the accuracy of individually trained ones.</strong>
  Per-transformation exact-match validation accuracy at 1.4K parameters. Error bars show ±1 s.d. across 5 seeds.
</div>

With a task ID, the generated models largely match the individual ones.
Without it, they fall behind. The weights nonetheless capture the function
rather than the episode: generated from one support set and then frozen, a
model retains its accuracy on other queries of the same transformation (see
[*Generate Once, Execute Many*](#generate-once-execute-many)).

{% include figure.liquid path="assets/img/2027-04-30-ephemeral-models/task-space-tsne.png" class="img-fluid" %}

<div class="caption">
  <strong>Task vectors form a structured space.</strong>
  t-SNE of the task vectors \(\tilde z_{\mathcal E}\) from which the weights are generated, coloured by transformation.
  <em>Task ID</em>: transformations are fully separable (100% linear-probe accuracy).
  <em>w/o Task ID</em>: structure emerges from the support examples alone (60.9%).
</div>

The task vectors are organised by transformation. A task ID
separates them fully, whereas examples alone give a natural structure in which
related transformations overlap, notably the *Move* variants, which are also those
that lose the most accuracy. The [demo](#demo) concurs with this.

<div class="bigger-picture" markdown="1">
Perhaps the role of a large general-purpose model is not always to solve a task, but to generate a model that can. Rather than sharing parameters to execute many tasks, we could share parameters to generate many specialists. A single forward pass could replace task-specific training, or at least provide a good initialisation.
</div>

### Generate Once, Execute Many

We next ask whether generated parameters encode reusable functions rather
than support-specific solutions. For each transformation, we generate
$$w_{\mathcal E}$$ from one validation support set and hold it fixed while
evaluating $$f(\cdot;w_{\mathcal E})$$ on all remaining validation and test
queries, with no further support context, training, or adaptation. 
As shown in the figure below,
macro-averaged accuracy remains close to performance on the query paired with the generating support set,
both with and without task-ID conditioning. Thus, a generated specialist can be instantiated once and
reused across unseen inputs from the same transformation.

<div class="row justify-content-center">
  <div class="col-sm-8">
    {% include figure.liquid path="assets/img/2027-04-30-ephemeral-models/reuse.png" class="img-fluid" %}
  </div>
</div>
<div class="caption">
  <strong>Generated specialists generalise across episodes.</strong>
  Exact-match accuracy on the query paired with the generating support set
  and on queries from other episodes of the same transformation. Bars show
  the macro-average over 14 transformations with ±1 s.d. across them.
</div>

<div class="bigger-picture" markdown="1">
Imagine an API that returns a model rather than a prediction. Once generated, the model is yours to run locally, as many times as you need. This could mean fewer API calls, less reliance on remote servers, and sensitive inputs that never need to leave your device.
</div>

### Compositions and Unseen Transformations

So far, every transformation was seen during training. Can the hypernetwork
generate models for those it has never encountered? We test two settings.
For **compositional generalisation**, we define 10 compositions of known
transformations, such as *Mirror* ∘ *Fill*: each part is familiar, but their
combination is new.

<div>
  <iframe src="{{ 'assets/html/2027-04-30-ephemeral-models/compositions.html' | relative_url }}" title="Example episodes of the 10 held-out compositions" frameborder="0" scrolling="auto" height="420px" width="100%"></iframe>
</div>

For **unseen generalisation**, we use a leave-one-out design: we withhold each
of the 14 transformations in turn and train on the remaining 13. We score each
model in-distribution, on the transformations it learned, and on the held-out
one.

In the task-ID variant, a held-out transformation keeps its one-hot identifier, although the
corresponding column of $$W_{\mathrm{id}}$$ was never used during training; each composition
receives a new identifier, for which $$W_{\mathrm{id}}$$ is extended by a further random, frozen column.

<table class="results">
  <thead>
    <tr><th></th><th>In-distribution</th><th colspan="2">Generalisation</th></tr>
    <tr><th></th><th>Exact match ↑</th><th>Token accuracy ↑</th><th>Exact match ↑</th></tr>
  </thead>
  <tbody>
    <tr class="table-group"><td colspan="4">Compositional</td></tr>
    <tr><td>Task ID</td><td><strong>93.0 ± 2.4</strong></td><td>67.7 ± 1.3</td><td>0.05 ± 0.10</td></tr>
    <tr><td>w/o Task ID</td><td>57.4 ± 5.1 <span class="delta-down">(−35.6)</span></td><td><strong>75.5 ± 1.1</strong> <span class="delta-up">(+7.8)</span></td><td><strong>1.00 ± 0.71</strong> <span class="delta-up">(+0.95)</span></td></tr>
    <tr class="table-group"><td colspan="4">Unseen</td></tr>
    <tr><td>Task ID</td><td><strong>97.0 ± 0.5</strong></td><td>68.5 ± 4.8</td><td>0.29 ± 0.57</td></tr>
    <tr><td>w/o Task ID</td><td>64.7 ± 3.2 <span class="delta-down">(−32.3)</span></td><td><strong>81.9 ± 0.4</strong> <span class="delta-up">(+13.4)</span></td><td><strong>9.14 ± 1.14</strong> <span class="delta-up">(+8.85)</span></td></tr>
  </tbody>
</table>

<div class="caption">
  <strong>Task-ID conditioning improves in-distribution specialisation but hinders generalisation.</strong>
  Accuracy in %, mean ± s.d. over 5 seeds; parentheses show the change in percentage points from removing the task ID.
</div>

With a task ID, the generated models are stronger on the trained
transformations but weaker at generalising. Without it, the gain is at the
level of cells: fully correct outputs remain rare. An identifier is useless
unless it was seen in training, whereas the support examples place a new
transformation beside related ones.

<div class="bigger-picture" markdown="1">
The real promise of generating models on the fly lies in solving unseen tasks. Imagine generating a personalised model from a few examples of your own data, or a lightweight robotic controller from a handful of demonstrations. Both require generalisation beyond the tasks seen during training.
</div>

### Ablations

We ablate two design choices by repeating the capacity experiment: removing the
Canon layers <d-cite key="allen-zhu2025physics"></d-cite>, short 1D
convolutions placed throughout each Transformer block, and replacing the
Muon <d-cite key="jordan2024muon,liu2025muon"></d-cite> optimiser with AdamW <d-cite key="loshchilov2018decoupled"></d-cite>. In both plots, solid lines show our
setup and dashed lines the ablation; bands show ±1 s.d. across 5 seeds.

<div class="row">
  <div class="col-sm">
    {% include figure.liquid path="assets/img/2027-04-30-ephemeral-models/ablation-canon.png" class="img-fluid" %}
  </div>
  <div class="col-sm">
    {% include figure.liquid path="assets/img/2027-04-30-ephemeral-models/ablation-muon.png" class="img-fluid" %}
  </div>
</div>
<div class="caption">
  <em>Left:</em> <strong>Canon layers are helpful when capacity is limited.</strong>
  <em>Right:</em> <strong>Muon matches or exceeds AdamW.</strong>
</div>

**Does parameter sharing across transformations improve data efficiency?** ARC-1D provides 50 episodes per
transformation, of which 40 we used for training, and we increase the training set through augmentation.
We compare individual models, hypernetworks, and joint models, with and without task-ID conditioning
(figure below). 

<div class="row justify-content-center">
  <div class="col-sm-8">
    {% include figure.liquid path="assets/img/2027-04-30-ephemeral-models/data-efficiency.png" class="img-fluid" %}
  </div>
</div>
<div class="caption">
  <strong>Data efficiency across models.</strong> We find no data efficiency gains from hypernetwork weight sharing at this scale. Bands show ±1 s.d. across 5 seeds.
</div>

We found no data efficiency gain from hypernetwork weight sharing at this scale. The
task-ID-conditioned joint model performs better with less data, but stores all transformations directly in
its parameters. Across models, augmentation provides diminishing gains beyond roughly 100–200 training episodes per transformation. This concurs with the finding that small HRMs on ARC-AGI-1 benefit from augmentation but require substantially fewer than 1K augmentations <d-cite key="schurholt2025hrm"></d-cite>. We maintained 1K augmentations in our experiments for consistency.

## Open Gaps

While our proof of concept is promising, several open gaps remain before generating models on the fly becomes a practical alternative to how we use models today.

**Generalisation beyond toy tasks.** Our proof-of-concept experiments are deliberately constrained to keep our hypothesis testing controlled and rigorous. We used ARC-1D, which contains a limited set of toy-task transformations. Thus, it remains unclear whether weight generation scales to richer reasoning settings such as ARC-AGI or language modelling. Even within ARC-1D, generalisation to held-out transformations and compositions remains partial: fully correct outputs are still rare.

**Reduce reliance on data augmentation.**
Although specialists are generated from only a few demonstrations at test time, the hypernetwork is
trained with substantial data augmentation, so our results demonstrate few-shot task inference rather than
learning the weight generator from few examples. At this scale we did not see the benefit of parameter sharing in the hypernetwork.

**Scale to larger models.** We also generate complete parameters for small fixed-size target networks; scaling to larger models may require structured or constrained parameter spaces or
parameter-efficient updates such as adapters or LoRA. Another approach could use autoregressive layer generation or forms of super-resolution to iteratively expand the generated weight space.

**Consider computation of this approach.** Finally, while generated specialists can be reused across inputs, we do not measure end-to-end efficiency gains in latency, memory, or compute relative to
alternative inference-time adaptation methods.

## Closing Remarks

We set out to test whether task-specific models could be generated on the fly. On ARC-1D, we have seen that tiny models suffice for individual tasks ([Section&nbsp;5.1](#capacity-of-specialised-models)), that a single hypernetwork can generate them from a few examples ([Sections&nbsp;5.2](#generating-specialised-models-with-hypernetworks) and [5.3](#generate-once-execute-many)), and that removing the task ID lets them begin to generalise beyond the training set ([Section&nbsp;5.4](#compositions-and-unseen-transformations)). Adapting to a new task can therefore be a forward pass rather than an optimisation. Understanding is decoupled from execution: the hypernetwork understands the task, and a compact, standalone network carries it out. The proof of concept has identified some [open gaps](#open-gaps) that are needed to bring this to light.

Closing these gaps could have a profound impact on the way we use AI. Right now we pay for every ping to a costly, cloud-deployed API that hides a monolithic model we can't access. Rather than returning text, code or an image, that API could return a small model. Pay once. Run it locally on your device, again and again. Your data stays yours, with less reliance on remote servers. The same generator could personalise a model from minimal local data, give a robot a lightweight controller from a handful of demonstrations, or provide an initialisation that reduces training costs, perhaps skipping backprop altogether. Certain tasks do not need all the power of a large model, only a small one made for them. We already treat code this way.

When a task repeats, we write code so that it can be done over and over, quickly and cheaply. Now agents write that code for us. We generate it, execute it and throw it away. We prompt LLMs to code, agents select predefined tools and use skills, and now models write their own prompts and even their own skills. So what's next? This blog argues it could be models that generate models. Their weights and perhaps even their architectures. Hypernetworks and meta-learning are old hat, yet now may be the right time for their comeback. 

*Could the next ephemeral frontier be the models themselves?*