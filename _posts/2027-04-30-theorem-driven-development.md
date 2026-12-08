---
layout: distill
title: "Theorem-Driven Development: Insight, Control, and Trust in Automated Research"
description: >-
  As AI increasingly automates research, how can humans gain insight into what is produced, control the direction of this research, and trust any output?
  Based on the principles from formal methods of abstraction,
  specification, and proof, we investigate a workflow where humans control the research process by providing an (incomplete) specification of a desired method,
  in the form of theorems that must hold for the method. AI agents are then constrained to produce only methods with proofs of the theorems. Good mathematical
  definitions and software engineering give insight and control at a desired level of abstraction, with the generated proofs providing trust that the output is what is desired, without the need to understand every detail. We investigate the practical viability of a workflow based on formal verification using existing toolchains
  through several case studies. We argue that AI code generation makes the cost to humans of doing research with verified code small. Although toolchains
  still need improvements in quality-of-life for users and practical deployability of code, AI code generation leaves little excuse to not make these improvements.
date: 2027-04-30
future: true
htmlwidgets: true
authors:
  - name: Anonymous
bibliography: 2027-04-30-theorem-driven-development.bib
toc:
  - name: "Introduction"
  - name: "Background"
    subsections:
      - name: "Formal Verification and Lean"
      - name: "Automated AI Research"
  - name: "A Workflow for Formal Verification in AI Research"
  - name: "Demonstrations"
    subsections:
      - name: "Equivariant Architectures"
      - name: "Fast Sampling from Tabular Foundation Models"
      - name: "Active Learning"
  - name: "Tooling"
    subsections:
      - name: "Python <> Lean Interop"
      - name: "The Lean ML Ecosystem"
  - name: "Related Work"
  - name: "Conclusion and Outlook"
_styles: |
  .valid-quote-source { font-style: normal; font-size: 0.85em; opacity: 0.75; margin-top: 0.6em; }
  d-article mjx-container[jax="CHTML"][display="true"] {
    container: display-math / inline-size;
    overflow: visible;
  }
  /* On narrow lines, break at the space before the “for all” condition. */
  @container display-math (max-width: 26em) {
    mjx-math { text-align: center; }
    mjx-math > mjx-mstyle:has(+ mjx-mtext) { display: block; height: .4em; }
  }
  /* Labels for the parts of a demonstration (Background, Experiment, ...). */
  .valid-part {
    margin: 1.6rem 0 0.6rem;
    padding-top: 0.9rem;
    border-top: 1px solid var(--global-divider-color);
    font-size: 0.8rem;
    font-weight: 700;
    letter-spacing: 0.12em;
    text-transform: uppercase;
  }
  h3 + .valid-part { margin-top: 1rem; padding-top: 0; border-top: 0; }
  /* The prompt given to the coding agent, styled as a dark terminal window (in both themes). */
  .valid-prompt {
    margin: 1.4rem 0 1.6rem;
    border: 1px solid #2c3038;
    border-radius: 10px;
    overflow: hidden;
    background: #1e2127;
    color: #e3e5e8;
    box-shadow: 0 6px 18px rgba(0, 0, 0, 0.18);
  }
  html[data-theme="dark"] .valid-prompt { border-color: #3a3f48; background: #121418; box-shadow: none; }
  .valid-prompt-head {
    position: relative;
    padding: 0.5rem 0.9rem;
    background: #2a2e36;
    color: #9aa1ad;
    font: 500 0.75rem/1.4 system-ui, sans-serif;
    text-align: center;
  }
  html[data-theme="dark"] .valid-prompt-head { background: #1b1e23; }
  .valid-prompt-head::before {
    content: "";
    position: absolute;
    left: 0.9rem;
    top: 50%;
    width: 0.65rem;
    height: 0.65rem;
    margin-top: -0.325rem;
    border-radius: 50%;
    background: #ff5f57;
    box-shadow: 1.05rem 0 0 #febc2e, 2.1rem 0 0 #28c840;
  }
  d-article .valid-prompt-body {
    padding: 1rem 1.2rem 1.1rem calc(1.2rem + 2ch);
    font: 0.85rem/1.65 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  }
  /* The theme colours all article text with !important, so this needs it too. */
  d-article .valid-prompt-body p { margin: 0; color: #e3e5e8 !important; font: inherit; }
  d-article .valid-prompt-body p + p { margin-top: 0.35rem; }
  d-article .valid-prompt-body p:first-child { position: relative; }
  d-article .valid-prompt-body p:first-child::before { content: ">"; position: absolute; left: -2ch; color: #7ec699; font-weight: 700; }
  d-article .valid-prompt-body code { padding: 0; background: none; color: #e5c07b; font: inherit; }
  d-article .valid-prompt-body p:last-child::after {
    content: "";
    display: inline-block;
    width: 0.55em;
    height: 1.1em;
    margin-left: 0.35em;
    vertical-align: text-bottom;
    background: #e3e5e8;
    animation: valid-cursor 1.1s steps(1) infinite;
  }
  @keyframes valid-cursor { 50% { opacity: 0; } }
  @media (prefers-reduced-motion: reduce) { d-article .valid-prompt-body p:last-child::after { animation: none; } }
  /* The method figure: drawn for light and dark, the theme shows one (.only-light / .only-dark). */
  .valid-filters { max-width: 560px; margin: 1.6rem auto; }
  .valid-filters img { width: 100%; height: auto; }
  /* Workflow badges on the code cards, as in the workflow figure: grey "fixed" for the human's files, orange "agent" for the agent's. */
  .valid-file::after {
    display: inline-block;
    margin-left: 0.8em;
    padding: 0.12em 0.65em 0.12em 1.75em;
    border-radius: 999px;
    background: #2f5f98 url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='white'%3E%3Ccircle cx='8' cy='5' r='3'/%3E%3Cpath d='M2.5 15a5.5 5.2 0 0 1 11 0z'/%3E%3C/svg%3E") no-repeat 0.5em center / 0.95em;
    color: #fff;
    font: 700 0.72rem/1.5 system-ui, sans-serif;
    letter-spacing: 0.02em;
    text-transform: none;
    vertical-align: 0.1em;
    content: "fixed";
  }
  html[data-theme="dark"] .valid-file.valid-human::after { background-color: #3e6fad; }
  .valid-file.valid-agent::after {
    background-color: #c4501a;
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Cg fill='white'%3E%3Crect x='2.5' y='5.5' width='11' height='8.5' rx='2.2'/%3E%3Crect x='7.3' y='2.5' width='1.4' height='3'/%3E%3Ccircle cx='8' cy='2.2' r='1.3'/%3E%3C/g%3E%3Ccircle cx='5.8' cy='9.7' r='1.2' fill='%23c4501a'/%3E%3Ccircle cx='10.2' cy='9.7' r='1.2' fill='%23c4501a'/%3E%3C/svg%3E");
    content: "agent";
  }
  /* Code from one of the workflow's files: a header with the file and part, and a stripe in its owner's colour. */
  .valid-file {
    --valid-owner: #2f5f98;
    position: relative;
    margin: 1.2rem 0 1.6rem;
    border: 1px solid var(--global-divider-color);
    border-left: 4px solid var(--valid-owner);
    border-radius: 8px;
    overflow: hidden;
    background: var(--global-code-bg-color);
  }
  .valid-file.valid-agent { --valid-owner: #c4501a; }
  html[data-theme="dark"] .valid-file { --valid-owner: #7aa7e0; }
  html[data-theme="dark"] .valid-file.valid-agent { --valid-owner: #e0814f; }
  .valid-file::before {
    content: attr(data-file);
    display: block;
    padding: 0.5rem 0.9rem;
    border-bottom: 1px solid var(--global-divider-color);
    color: var(--global-text-color);
    font: 600 0.75rem/1.5 ui-monospace, SFMono-Regular, Menlo, monospace;
    white-space: pre;
  }
  .valid-file::after { position: absolute; top: 0.45rem; right: 0.7rem; margin: 0; }
  .valid-file div.highlighter-rouge, .valid-file div.highlight, .valid-file pre.highlight {
    margin: 0 !important;
    border: 0 !important;
    border-radius: 0 !important;
    background: transparent !important;
  }
  /* Lean symbols the highlighter does not know (ν, ℝ, ∫, ...) are not errors. */
  .valid-file .highlight .err { color: inherit; background: none; }
  /* The experiment and EPIG figures: a wide and a stacked version, each in light and dark. */
  .valid-experiment, .valid-epig, .valid-dose { margin: 1.6rem 0; }
  .valid-experiment img, .valid-epig img, .valid-dose img { width: 100%; height: auto; }
  /* No copy button on code blocks (the theme adds one on hover). */
  d-article .code-display-wrapper .copy { display: none; }
  .valid-tokens, .valid-bridge {
    display: table;
    width: 100%;
    table-layout: fixed;
    border-collapse: collapse;
    margin: 1rem 0 1.4rem;
    color: inherit;
  }
  .valid-tokens td {
    padding: .55em .1em;
    text-align: center;
    vertical-align: top;
    border: 1px solid currentColor;
    border-color: color-mix(in srgb, currentColor 24%, transparent);
    font: .95rem/1.4 ui-monospace, monospace;
  }
  .valid-tokens mark {
    padding: .05em .14em;
    color: inherit;
    background: rgba(61, 165, 108, .24);
    font-weight: 700;
  }
  .valid-tokens small {
    display: block;
    font: .75rem/1.4 system-ui, sans-serif;
  }
  .valid-bridge th, .valid-bridge td {
    padding: .7em .8em;
    text-align: left;
    vertical-align: top;
    border: 0;
    border-bottom: 1px solid currentColor;
    border-color: color-mix(in srgb, currentColor 25%, transparent);
    overflow-wrap: anywhere;
  }
  .valid-bridge thead th {
    background: rgba(61, 165, 108, .12);
    font-weight: 700;
  }
  .valid-bridge th[scope="row"] { font-weight: 400; }
  .valid-bridge ul { margin: 0; padding-left: 1.15em; }
  .valid-bridge li { margin: 0; }
  @media (max-width: 600px) {
    .valid-tokens td { font-size: .78rem; }
    .valid-tokens small { font-size: .62rem; }
    .valid-bridge th, .valid-bridge td { padding: .6em .4em; }
  }
  /* The draft-and-check example: one row per test point. */
  .valid-draft {
    display: table;
    width: 100%;
    border-collapse: collapse;
    margin: 1rem 0 1.4rem;
    color: inherit;
    font-variant-numeric: tabular-nums;
  }
  .valid-draft th, .valid-draft td {
    padding: .5em .7em;
    text-align: left;
    vertical-align: middle;
    border: 0;
    border-bottom: 1px solid color-mix(in srgb, currentColor 18%, transparent);
  }
  .valid-draft thead th {
    font-size: .85rem;
    font-weight: 600;
    vertical-align: bottom;
    border-bottom: 2px solid color-mix(in srgb, currentColor 40%, transparent);
  }
  .valid-draft thead tr:first-child th[colspan] { text-align: center; border-bottom-width: 1px; }
  .valid-draft .num { text-align: center; }
  .valid-draft .vd-label {
    display: inline-block;
    padding: .05em .55em;
    border-radius: 999px;
    font-size: .85rem;
    line-height: 1.5;
    white-space: nowrap;
    background: color-mix(in srgb, currentColor 9%, transparent);
  }
  .valid-draft .vd-guess { background: none; border: 1px dashed color-mix(in srgb, currentColor 50%, transparent); }
  .valid-draft .vd-kept { background: rgba(61, 165, 108, .24); }
  .valid-draft .vd-fixed { background: rgba(196, 80, 26, .22); }
  html[data-theme="dark"] .valid-draft .vd-fixed { background: rgba(224, 129, 79, .3); }
  .valid-draft .vd-later td { color: color-mix(in srgb, currentColor 50%, transparent); }
  @media (max-width: 600px) {
    .valid-draft th, .valid-draft td { padding: .45em .3em; font-size: .78rem; }
    .valid-draft .vd-label { font-size: .74rem; padding: .05em .4em; }
  }
---

## Introduction {#introduction}

Machine learning research is becoming increasingly automated.
Agents are already used throughout the research process, from generating code to analysing experiments and writing up manuscripts<d-cite key="codreanu2026aiscience"></d-cite>.
Beyond assisting with individual tasks, agents are also increasingly capable of autonomously carrying out entire research projects and producing scientific papers<d-cite key="lu2026aiscientist"></d-cite>.
Frontier labs are aiming for _recursive self-improvement_ (RSI), where AI agents automate their own improvement to further accelerate research<d-cite key="openai2026jaggedfrontier,anthropic2026builds"></d-cite>.
In *autoresearch*<d-cite key="autoresearch"></d-cite>, a project which lets agents autonomously improve LLM training, Andrej Karpathy imagines the future as follows:

> [AI] Research is now entirely the domain of autonomous swarms of AI agents running across compute cluster megastructures in the skies.
> The agents claim that we are now in the 10,205th generation of the code base, in any case no one could tell if that's right or wrong as the "code" is now a self-modifying binary that has grown beyond human comprehension.
>
> — Andrej Karpathy, [*autoresearch*](https://github.com/karpathy/autoresearch) (March 2026)
> {: .valid-quote-source}

While we acknowledge that in the future this may be possible, today there are still many reasons to have humans understand and control AI research and to augment their capabilities to the greatest extent possible. AI agents still rely on human guidance to avoid methodological errors in large projects<d-cite key="hong2026epoch,kim2026unknown"></d-cite>, and for the moment human researchers continue to contribute valuable ideas and judgement to the research process<d-cite key="openai2026jaggedfrontier,anthropic2026builds,li2026aligning"></d-cite>. Human input also remains particularly valuable when goals can't be accurately expressed in an objective that simply needs to be optimised, given the risk of reward hacking<d-cite key="huang2026rewardhacking,openai2026huggingface"></d-cite>. More fundamentally, we do not yet have reliable means of aligning autonomous agents with human intentions<d-cite key="bengio2026international"></d-cite>.
As automated research becomes more prevalent, we would therefore like to **1)** retain insight into the methods agents produce, **2)** trust their outcomes, and **3)** steer the direction of research. While the "code" may eventually grow beyond human comprehension, we need ways to keep it under human oversight.

Before AI, research papers were trusted because authors would necessarily have engaged with all aspects of the method in detail, with reviewers providing an additional, independent but partial check. This was never a perfect process<d-cite key="baumgartner2026scicoqa"></d-cite>, with even very valuable work containing mistakes, as in the well-known case of Adam.<d-footnote>Adam, one of the most widely used optimisers in the field, was originally published with an incorrect convergence proof<d-cite key="kingma2015adam,reddi2018convergence"></d-cite>, and its popular implementations used L2 regularisation while claiming to use weight decay<d-cite key="loshchilov2019decoupled"></d-cite>. Recognising this discrepancy led to AdamW, which performed substantially better in practice.</d-footnote> However, as more papers are written with substantial AI assistance<d-cite key="neurips2026position,neurips2026evaluations,ishida2026monitoring"></d-cite> taken at face value, authors are increasingly unable to vouch for the correctness of their own work<d-cite key="shah2026asking,payan2026grecaptcha"></d-cite>, leading to a deterioration in the quality of papers.

Errors can occur in mathematical derivations (e.g. those written in LaTeX), arise from discrepancies between a mathematical specification of a method and its implementation in code, or appear in claims about what a method guarantees. The existing approach of requiring detailed human oversight will not scale. Requiring any human (certainly the reviewer, but also the author) to engage with every detail of a research paper would negate the productivity benefits that AI offers, and so new approaches are needed.
We need a workflow that allows humans to develop and reason about methods without needing to engage with every detail of their implementation, while still being able to trust in the correctness of what is finally produced.

The principles of abstraction, specification, and proof from formal verification offer a solution. We argue for a workflow we call _Theorem-Driven Development_, in which we steer the direction of research by specifying theorems that new methods should satisfy. LLM coding agents are constrained to produce only methods that are accompanied by proofs that the theorems hold for the actual implementation. This allows humans to trust in the correctness of what is produced without having to understand the implementation details. In addition, by specifying desired properties at a particular level of abstraction, humans can decide what insights they want into a method and how much control they want over it. {% comment %}**This can be improved. Feel free to do so. Some points from below are missing, although we should keep it short**{% endcomment %}

These approaches have been studied in formal verification for decades, but recent improvements in tools make these approaches practical. In this blog post, we use case studies to investigate how well such a workflow works in practice and where difficulties arise. We rely heavily on Lean, which unifies the specification of mathematics, executable code and proofs of theorems. By implementing methods in Lean, we can execute them in our experiments and at the same time prove properties of those exact implementations. While there are practical difficulties with current toolchains, there are no fundamental obstacles to running formally verified code efficiently at scale. With all the benefits that we can get from this, and the near-zero increase in effort required of humans thanks to coding agents, running verified code should become the standard thing in the future. {% comment %}**This can be improved. Feel free to do so.**{% endcomment %}


{% comment %}
What do we want
We want proofs of properties.
This gives us steering and understanding.
{% endcomment %}



{% comment %}
XXXXXX OLD XXXXXXX

What we need is a way to reason about methods without having to follow every line of their implementation.
Much of what we want to know about a method can be expressed as precise mathematical statements: that a gradient estimator is unbiased, that a neural network layer respects a particular symmetry, or that a sampling algorithm targets the correct distribution.
Proofs of statements like these then give us a way of gaining trust in and insight into properties of a method while abstracting away from its implementation details.
Beyond providing insight, such statements can also be used to steer automated research by specifying properties a new method must satisfy and letting an agent find one that does.
This way, we could retain insight, trust, and control even as research grows beyond what we can follow in detail.
For this to work, however, the guarantees must be efficiently verifiable and apply to the code that actually runs.
A handwritten proof about a method described in a paper offers neither.
{% endcomment %}

{% comment %}
How can we get it
Formal verification gives us both
{% endcomment %}

{% comment %}
Formal verification offers both.
In a proof assistant such as Lean, a claim is written as a formal statement, and Lean checks every step of its proof.
If Lean accepts the proof, the claim holds regardless of who wrote it.
This approach has recently been highly successful in mathematics, with AI agents producing formal proofs for (at the time of publishing this blog post) two Millennium Prize Problems<d-cite key="openai2026navierstokes,alpoge2026riemann"></d-cite>.
In machine learning research, however, new methods are judged not only by their theoretical properties but also by their empirical performance.
Crucially, Lean is not only a proof assistant but also a programming language.
By implementing a method in Lean, we can execute it in our experiments and at the same time prove properties about that exact implementation.
{% endcomment %}

{% comment %}
Outline
{% endcomment %}

{% comment %}
This blog post presents a practical workflow for incorporating formal verification into automated machine learning research.
We begin with background on formal verification, Lean, and automated research.
We then describe our workflow, separating what researchers specify from what agents develop, and demonstrate it across several machine learning research tasks.
Finally, we assess the current tooling for integrating Lean with existing machine learning software and discuss the remaining barriers to wider adoption.
{% endcomment %}

## Background {#background}

### Formal Verification and Lean {#formal-verification-and-lean}

When writing a program, it is natural to want guarantees about its behaviour.
In particular, we may wish to prove that it conforms to a certain specification.
Under the umbrella of formal verification, there are many methods of producing such proofs<d-cite key="clarke1996formal"></d-cite>.

Commonly, proofs are written in proof assistants: formal languages
for expressing mathematical statements
with mechanisms for checking their proofs against the rules of logic<d-cite key="geuvers2009proof"></d-cite>.
They can be used not just for proofs about software, but also to formalise mathematics in general.
A proof written in natural language may contain unclear or mistaken steps, as Adam's convergence proof did<d-cite key="reddi2018convergence"></d-cite>.
The only way to know is to check every step ourselves, or to trust that others have.
Proof assistants, by contrast, mechanically check the validity of each step and thereby establish the correctness of the proof.
Human scrutiny can then focus on what is being claimed and whether it is relevant.

Lean is both a programming language and a proof assistant<d-cite key="demoura2021lean4"></d-cite>.
As in any other statically typed programming language, code is checked against a type system.
In Lean, the type system is sufficiently expressive to represent logical statements as types and their proofs as terms of those types<d-cite key="wadler2015propositions"></d-cite>.
Checking that a proof term has the corresponding type thus amounts to checking the validity of the proof.
Since Lean is also a programming language, a machine learning method can be implemented in Lean directly.
It is then possible to specify properties as logical statements that refer to the method's definition, and thus to its exact implementation.
Humans or agents can write proofs of these statements, which are checked by Lean's kernel.
The same implementation can also be compiled and executed, allowing us to run experiments with the exact code whose properties we have proved.<d-footnote>While it is technically possible for a bug to cause Lean to mistakenly accept an incorrect proof, its architecture makes this unlikely in practice: the proof checker (called the kernel) is decoupled from the rest of Lean and implemented several times independently. One of them (<a href="https://github.com/leanprover/con-leche">con-leche</a>) is even implemented in Lean and proven consistent, meaning it does not accept a proof of False.
Leonardo de Moura, the creator of Lean, has written on why you can trust Lean <a href="https://leodemoura.github.io/blog/2026-3-16-who-watches-the-provers/">here</a>.</d-footnote>

### Automated AI Research {#automated-ai-research}

As AI capabilities advance, AI agents are increasingly being deployed in automated research frameworks to conduct AI research autonomously.
Typically, such frameworks work by defining an empirical objective function and letting agents iteratively propose new methods to optimise it.
A prominent example of this is AlphaEvolve<d-cite key="novikov2025alphaevolve"></d-cite>, which has made algorithmic advances across a range of tasks.
In one particular application, its objective was to minimise the runtime of a matrix multiplication kernel, leading AlphaEvolve to discover a new partitioning heuristic that reduced Gemini's overall training time<d-cite key="novikov2025alphaevolve"></d-cite>.
Several other projects, such as Karpathy’s autoresearch, have applied this approach specifically to the development of AI training methods, allowing agents to modify the training setup to improve performance on metrics such as validation loss<d-cite key="autoresearch,chen2026autoresearcharena,lu2024discopop"></d-cite>.

Rather than having humans define a fixed objective, a more open-ended approach to automated research delegates the entire research process to agents, including the design of evaluation metrics themselves.
Assessing the success of the research then becomes less straightforward.
One demonstration of this approach is "The AI Scientist", which autonomously proposed, implemented, and wrote up a research project that passed peer review at an ICLR workshop<d-cite key="yamada2025aiscientist"></d-cite>.
Given the recent surge in AI-generated paper submissions<d-cite key="singhchawla2026arxiv"></d-cite>, automated research appears to be here to stay and is likely to become increasingly prevalent.

## A Workflow for Formal Verification in AI Research {#a-workflow-for-formal-verification-in-ai-research}

Machine-checked proofs can provide a useful tool for retaining control over, and insight into, the properties of new methods.
In automated research frameworks, they can ensure that a successful method, besides performing well on the benchmark, also satisfies human-specified theoretical properties.
This restricts the agent's search to methods with the properties we want, rather than leaving it free to improve the benchmark by any means.
Besides letting us steer automated research in this way, proofs can also facilitate human understanding of novel methods.
By having theorems proved about an algorithm, whether stated by a human or by an agent, we can reliably understand characteristics of a method even without reading implementation details.
Below, we propose a workflow for incorporating such proofs into automated research.
We first describe it in general, and then how we implement it with Lean and Python.

Our workflow separates what the agent develops autonomously from what remains under human control.
To this end, we divide each research task into four parts.
The _experiment_ and the _method_ are executed.
The experiment is the empirical benchmark, such as training a classifier and measuring its accuracy.
It calls the method, which is the algorithm being researched.
The _specification_ and the _proof_ are checked but never run.
The specification is a statement about the particular method implemented, for example, that a gradient estimator it defines is unbiased, and the proof shows that this statement is true.
The method is written only once, and the experiment runs exactly the code that the specification and its proof are about.

When setting up a research task, a human closely reviews the experiment and specification.
These remain fixed in the downstream process.
The agent is then free to develop the method and its proof over many iterations, but cannot change how the method is evaluated or which properties it must satisfy.
Otherwise, it could weaken the specification until it became easy to prove, or compromise the experiment to make it easier to do well in.
The figure below illustrates this workflow.

<div class="l-page">
  <iframe src="{{ 'assets/html/2027-04-30-theorem-driven-development/workflow.html' | relative_url }}" title="The four parts of a research task, step by step" frameborder="0" scrolling="no" width="100%" height="330px"></iframe>
</div>

To establish formal guarantees about a method, we need to implement it in a way that supports machine-checkable proofs.
In our setup, the method is therefore written in Lean, which lets us both run it and prove properties about it.
This avoids the need to translate between mathematical specification and executable code, which would again require trust or additional verification.
Each of the four parts described above is then a file.
The method, the specification, and the proof are in Lean, while the experiment is written in Python to stay in the standard machine learning toolchain.
The experiment therefore has to call the Lean code from Python.
We realise this by running the compiled Lean program as a separate process, with data being exchanged through pipes, which adds some overhead.
We discuss this connection, along with an assessment of available alternatives and open challenges, towards the end of this post.

An important detail is that the method is defined only once in Lean but interpreted in two slightly different ways.
When executed as a compiled program, it uses computational approximations, such as floating-point arithmetic and pseudo-random number generation.
The specification, by contrast, interprets the same definition in terms of their mathematical idealisations, such as real numbers and ideal random distributions.
As in conventional mathematical proofs, these idealisations allow us to establish properties such as unbiasedness and convergence without being tied to details of their computational implementation.
The resulting theorems thus precisely concern the code that is executed, interpreted under these idealisations, which are the same idealisations typically made when proving properties of algorithms in conventional machine learning research.

## Demonstrations {#demonstrations}

Next, we demonstrate how this approach can be applied to a range of machine learning research tasks.
These examples illustrate the different roles that formal verification can play in machine learning research and showcase a practical workflow for retaining insight, trust, and control in automated research.
We begin by showing how agents can rediscover a provably rotation-equivariant architecture for geometric deep learning.
We then apply it to drawing joint samples from a tabular foundation model faster.
Finally, we apply the workflow to an active learning method that we developed ourselves, where the agent contributes the proof.

The code for these demonstrations and additional applications is available on [GitHub](https://github.com/theorem-driven-development/theorem-driven-development), along with detailed walkthroughs for applying our workflow to each task.

### Equivariant Architectures {#equivariant-architectures}

<p class="valid-part">Problem</p>

Geometric deep learning studies how deep learning architectures can exploit symmetries in data.
Symmetries are transformations of the data that leave key properties unchanged.
For example, rotating an image of a cat does not change that it shows a cat.
Building a symmetry into a network restricts the functions it can learn, which can improve sample efficiency and generalisation<d-cite key="bronstein2021geometric,cohen2016group"></d-cite>.
Convolutional neural networks (CNNs) are the classic example, as they apply the same filter at every position, so that shifting an image shifts its feature maps<d-cite key="lecun1998gradient"></d-cite>.

Formally, let $$f$$ be a function, such as a neural network or one of its layers, and let $$G$$ be a group of transformations, such as the four rotations of an image by multiples of 90°.
Each $$g \in G$$ transforms the inputs of $$f$$ by a function $$T_g$$ and its outputs by a corresponding function $$S_g$$<d-cite key="cohen2016group"></d-cite>.
Then $$f$$ is _equivariant_ if transforming its input transforms its output in the corresponding way:

$$
f\big(T_g(x)\big) = S_g\big(f(x)\big) \qquad \text{for all } g \in G \text{ and all inputs } x.
$$

It is _invariant_ if transforming its input does not change its output at all:

$$
f\big(T_g(x)\big) = f(x) \qquad \text{for all } g \in G \text{ and all inputs } x.
$$

The geometric deep learning blueprint stacks equivariant layers followed by an invariant pooling operation, making the whole model invariant<d-cite key="bronstein2021geometric"></d-cite>.
In this demonstration, our goal is to develop a convolutional layer that is equivariant to rotations by multiples of 90°, so that a classifier built from it can perform well on images rotated in this way.

<p class="valid-part">Specification</p>

Following the geometric deep learning blueprint, we fix the pooling and the classification head in Python, and ask for an equivariant convolutional layer, implemented in Lean.
To steer an agent to develop such a layer, we specify rotation equivariance in Lean:

<div class="valid-file valid-human" data-file="Spec.lean" markdown="1">

```lean
def Spec : Prop :=
  -- For all weights w and inputs x, rotating the input rotates the output.
  ∀ w x, layer w (rotate x) = rotate (layer w x)
```

</div>

Here `layer w` is the layer with weights `w`, and `rotate` rotates its input or output by 90°.
The specification thus requires that rotating the input and then applying the layer gives the same outputs as applying the layer first and then rotating.
The statement must hold for every choice of weights, so it holds whatever training does to them.<d-footnote>The full specification also requires that the layer can express every 3 × 3 convolution that is equivariant. This rules out layers that are equivariant only because they can do very little, such as one that always returns zero.</d-footnote>

<p class="valid-part">Method</p>

Having defined the desired property, we can then task an agent with developing a convolutional layer that satisfies our specification:

<div class="valid-prompt" role="figure" aria-label="Prompt given to the coding agent">
  <div class="valid-prompt-head">Prompt to the coding agent (abridged)</div>
  <div class="valid-prompt-body">
    <p>Your task is to develop a convolutional layer that is provably equivariant to 90° rotations and maximises the classifier's accuracy.</p>
    <p>The notebook trains on upright digits only and tests on digits rotated by 0°, 90°, 180° and 270°.</p>
    <p>Prove <code>Spec</code> in <code>Proof.lean</code>. You may change the layer in <code>Methods.lean</code>.</p>
  </div>
</div>

The agent then works as a researcher would: it changes the layer, trains the classifier, and writes the proof, with Lean telling it if any step in the proof fails.

In our session with Codex (GPT-6.2 Astra), instead of learning separate filters for every output map, the agent's final layer learns filters for only one in four output maps.
For each of the next three maps, it reuses these filters turned by a further 90°, and in subsequent layers also reorders the input maps they read to account for rotation reordering the output maps.
In other words, it has rediscovered the group convolution of group-equivariant CNNs<d-cite key="cohen2016group"></d-cite>.
Other agents may arrive at a different layer architecture.

<figure class="valid-filters">
  <img class="only-light" src="{{ 'assets/img/2027-04-30-theorem-driven-development/filters-light.svg' | relative_url }}" alt="Two rows of four 3 × 3 filters, one column for each angle: 0°, 90°, 180° and 270°. Top, the ordinary convolution: four separate filters, A to D, in different colours. Bottom, the agent's layer: one filter A, and A turned by 90°, 180° and 270°.">
  <img class="only-dark" src="{{ 'assets/img/2027-04-30-theorem-driven-development/filters-dark.svg' | relative_url }}" alt="Two rows of four 3 × 3 filters, one column for each angle: 0°, 90°, 180° and 270°. Top, the ordinary convolution: four separate filters, A to D, in different colours. Bottom, the agent's layer: one filter A, and A turned by 90°, 180° and 270°.">
  <div class="caption">The ordinary convolution learns a separate 3 × 3 filter for each output map. The agent's layer instead uses each filter it learns turned by 0°, 90°, 180° and 270°.</div>
</figure>

<p class="valid-part">Proof</p>

Given the agent's newly developed layer, we would now like to validate that it indeed satisfies our desired property, i.e. that it is equivariant to 90° rotations.
As part of our automated research workflow, the agent also had to provide a machine-checkable proof of this.
Its full proof is just under 200 lines and, in outline, reads:

<div class="valid-file valid-agent" data-file="Proof.lean" markdown="1">

```lean
theorem proof : Spec := by
  -- Take any weights w and input x.
  intro w x
  -- The layer is a convolution with turned copies of one set of filters,
  -- and rotating the input rotates every term of that convolution.
  ...
```

</div>

Traditionally, human researchers would now have to verify this proof.
Since the proof was written in Lean, however, Lean's kernel checks every step automatically, so the property is verified to hold.
Hence, we can trust the layer to be rotation equivariant, even if we do not follow the details of the method implementation or its proof.
All that remains is to check that the agent has not changed the specification or the experiment, so that the proven property is indeed the one we specified and the results come from the experiment we designed.

<p class="valid-part">Experiment</p>

To evaluate the layer empirically, we train a classifier on upright MNIST digits and evaluate it on test digits rotated by 0°, 90°, 180° and 270°.
An invariant classifier would give the same prediction at all four angles, so if it does well on upright digits, it also does well on rotated digits.

<figure class="valid-experiment">
  <picture class="only-light">
    <source media="(max-width: 600px)" srcset="{{ 'assets/img/2027-04-30-theorem-driven-development/experiment-light-narrow.svg' | relative_url }}">
    <img src="{{ 'assets/img/2027-04-30-theorem-driven-development/experiment-light.svg' | relative_url }}" alt="Top: four upright MNIST training digits, and a test digit, a 3, shown at 0°, 90°, 180° and 270°. Bottom: the classifier as a pipeline, image, convolutional layer, ReLU and max pooling, convolutional layer, ReLU and pooling over rotations, linear head, digit. The two convolutional layers are highlighted as the method, developed by the agent in Lean; the other steps are prespecified in Python.">
  </picture>
  <picture class="only-dark">
    <source media="(max-width: 600px)" srcset="{{ 'assets/img/2027-04-30-theorem-driven-development/experiment-dark-narrow.svg' | relative_url }}">
    <img src="{{ 'assets/img/2027-04-30-theorem-driven-development/experiment-dark.svg' | relative_url }}" alt="Top: four upright MNIST training digits, and a test digit, a 3, shown at 0°, 90°, 180° and 270°. Bottom: the classifier as a pipeline, image, convolutional layer, ReLU and max pooling, convolutional layer, ReLU and pooling over rotations, linear head, digit. The two convolutional layers are highlighted as the method, developed by the agent in Lean; the other steps are prespecified in Python.">
  </picture>
  <div class="caption">The experiment. The classifier is trained on upright MNIST digits only and tested on test digits at all four angles. Its two convolutional layers are the method and developed by the agent in Lean.</div>
</figure>

As a (non-invariant) baseline, we evaluate an ordinary convolutional network with two convolutional layers and a linear classification head.
After two epochs of training on upright digits, it recognises 98.1% of the upright test digits, but at most 36% of the rotated ones.

We evaluate the classifier with the agent's newly developed layer, using the same training setup as for the baseline.
Despite having seen only upright digits during training, the classifier achieves the same accuracy at all four angles, as expected from the equivariance of its layers and the subsequent pooling operation.

| Model                          |    0° |   90° |  180° |  270° |
| ------------------------------ | ----: | ----: | ----: | ----: |
| Ordinary convolution           | 98.1% | 15.4% | 35.8% | 14.7% |
| Agent's layer                  | 95.3% | 95.3% | 95.3% | 95.3% |

This comes at a small cost to accuracy on upright digits, which drops from 98.1% to 95.3%.
Some reduction is to be expected, as rotation invariance is not always desirable for digit recognition: a 9 turned upside down, for instance, may look like a 6.

In summary, in this demonstration the human researcher specified the desired symmetry and how to evaluate the architecture, while the agent designed the layer and proved that it satisfies the specification.
Nothing in this workflow is specific to 90° rotations, and by changing the specification and experiment, we could task an agent with developing architectures that respect other types of symmetries.

### Fast Sampling from Tabular Foundation Models {#fast-sampling-from-tabular-foundation-models}

<p class="valid-part">Problem</p>

A tabular foundation model (TFM) makes predictions on a new table of data without being trained on it<d-cite key="hollmann2023tabpfn"></d-cite>.
We give it labelled examples together with test points, and in one forward pass it returns a (marginal) probability distribution for each test point.
Once a test point has a label, it can join the labelled examples, which changes the predictions for the others.
Writing $$q(y_k \mid D, y_1, \dots, y_{k-1})$$ for the prediction for test point $$k$$, given the labelled examples $$D$$ and the earlier labels, the model defines a joint distribution auto-regressively over all $$K$$ test points:

$$
p(y_1, \dots, y_K \mid D) = \prod_{k=1}^{K} q(y_k \mid D, y_1, \dots, y_{k-1}).
$$

Drawing from it one label at a time takes $$K$$ calls of the model, one after another.
But a GPU can process several tables in a single call, and our goal is a sampler that uses this to draw a joint sample faster.

<p class="valid-part">Specification</p>

What we want is a sampler whose labels have exactly the model's joint distribution $$p$$.
Since the sampler is random, we state this in terms of probabilities: for every possible list of labels, the probability that the sampler produces it must equal its probability under $$p$$.
In slightly simplified form, `Spec.lean` states:

<div class="valid-file valid-human" data-file="Spec.lean" markdown="1">

```lean
def Spec : Prop :=
  -- For every valid model q, all settings and all predictions, the sampler gives
  -- these predictions with exactly their probability under the model's joint.
  ∀ q settings predictions, q.Valid →
    let predictionsFromSampler := ℙ (run q settings = predictions)
    let predictionsFromTFM := joint q predictions
    predictionsFromSampler = predictionsFromTFM
```

</div>

Here `predictions` is a list of labels for the test points, and `run q settings` is the sampler, with the model `q` answering its calls.
`predictionsFromSampler` is the probability that the sampler produces `predictions`, and `predictionsFromTFM` is their probability under the joint distribution $$p$$.
`q.Valid` says that every prediction of `q` is a probability distribution.
Because the statement covers every such model, the TFM itself need not be written in Lean. Instead, it can be run in Python on the GPU.<d-footnote> The full specification also requires that the sampler never calls the model more often than drawing the labels one by one would.</d-footnote>
How much faster the sampler is depends on the hardware, model, and data, so we must measure it empirically.

<p class="valid-part">Method</p>

We hand this task to an agent, starting from the sampler that draws the labels one by one, together with its proof:

<div class="valid-prompt" role="figure" aria-label="Prompt given to the coding agent">
  <div class="valid-prompt-head">Prompt to the coding agent (abridged)</div>
  <div class="valid-prompt-body">
    <p>Your task is to find a sampler that draws joint samples of test labels from a tabular foundation model faster than drawing the labels one by one, and whose labels provably have exactly the model's joint distribution.</p>
    <p>Prove <code>Spec</code> in <code>Proof.lean</code>. You may change the sampler in <code>Methods.lean</code>.</p>
  </div>
</div>

In our session with Codex (GPT-6.2 Astra), instead of drawing one label per call, the agent's final sampler guesses the next labels from the model's own (marginal) predictions and checks them all in one call.
In language models, this is a common approach called speculative decoding <d-cite key="leviathan2023fast,chen2023accelerating"></d-cite> and the sampling algorithm the agent implements is specialised to the structure of our problem where we have a TFM.
Other agents may arrive at a different sampler.

Speculative decoding speeds up a model by letting it guess ahead, and checking many guesses in a single call.
A language model, for example, writes text one word at a time.
With speculative decoding, a small, fast draft model first guesses the next few words, and the large model then checks all of these guesses in one call, keeping them up to the first one it would change.
A TFM does not need a separate draft model, because each call already predicts every test point, and the predictions from the last call can serve as guesses for the next labels<d-cite key="guo2025reviving"></d-cite>.

For example, take a table of blood donors, where the model predicts whether each donor will donate again.
Say donors 1 to 3 already have labels, and the last call guessed labels for donors 4, 5 and 6.
The next call checks all three guesses at once, predicting each donor given the labels and guesses above it:

<table class="valid-draft" aria-label="One model query of the sampler on the blood donors">
  <thead>
    <tr><th rowspan="2">Donor</th><th rowspan="2" class="num">Months since last donation</th><th rowspan="2" class="num">Donations so far</th><th colspan="2">Will donate again?</th></tr>
    <tr><th>Before the model query</th><th>After the model query</th></tr>
  </thead>
  <tbody>
    <tr><td>1</td><td class="num">2</td><td class="num">12</td><td><span class="vd-label">yes</span></td><td><span class="vd-label">yes</span></td></tr>
    <tr><td>2</td><td class="num">21</td><td class="num">1</td><td><span class="vd-label">no</span></td><td><span class="vd-label">no</span></td></tr>
    <tr><td>3</td><td class="num">4</td><td class="num">5</td><td><span class="vd-label">yes</span></td><td><span class="vd-label">yes</span></td></tr>
    <tr><td>4</td><td class="num">11</td><td class="num">3</td><td><span class="vd-label vd-guess">no?</span></td><td><span class="vd-label vd-kept">no, kept</span></td></tr>
    <tr><td>5</td><td class="num">1</td><td class="num">9</td><td><span class="vd-label vd-guess">yes?</span></td><td><span class="vd-label vd-kept">yes, kept</span></td></tr>
    <tr><td>6</td><td class="num">16</td><td class="num">2</td><td><span class="vd-label vd-guess">no?</span></td><td><span class="vd-label vd-fixed">yes, new draw</span></td></tr>
    <tr class="vd-later"><td>7</td><td class="num">3</td><td class="num">4</td><td>…</td><td>next model query</td></tr>
  </tbody>
</table>

For each donor, the sampler draws a label from the model's new prediction.
The draws for donors 4 and 5 match the guesses, so these are kept, and at the first mismatch, donor 6, the sampler uses the new draw instead.
This one call labelled three donors instead of one, and since one more label changes the other predictions only a little, most guesses match.

<p class="valid-part">Proof</p>

The agent's proof shows that, for the same random numbers, its sampler gives exactly the labels that drawing them one by one would<d-cite key="daliri2024coupling"></d-cite>, so its labels have the model's joint distribution.
Its full proof is about 660 lines and, in outline, reads:

<div class="valid-file valid-agent" data-file="Proof.lean" markdown="1">

```lean
theorem proof : Spec := by
  -- Take any valid model q, settings and predictions.
  intro q settings predictions hq
  -- For the same random numbers, the sampler gives exactly the labels of
  -- drawing them one by one, which have the model's joint distribution.
  ...
```

</div>

We do not need to follow this proof ourselves as Lean checks it automatically.
Hence, we can trust that the sampler draws from the right distribution, for every model and every setting.

<p class="valid-part">Experiment</p>

We measure the time per joint sample on four classification datasets from OpenML.
The model is NVIDIA's Kumo Tabular, with 100 labelled examples and 100 test points, and we draw 10 joint samples per dataset on one NVIDIA H100 GPU.

| Seconds per joint sample | blood | diabetes |  cmc | vehicle |
| ------------------------ | ----: | -------: | ---: | ------: |
| Drawing one by one       |  3.49 |     3.46 | 3.46 |    3.46 |
| Agent's sampler          |  0.86 |     0.87 | 0.97 |    1.11 |

In summary, the human researcher specified what makes a sampler correct.
The agent then found a sampler that is provably correct and empirically 3 to 4 times faster, by applying speculative decoding to tabular foundation models, exploiting the structure in our unique setting.

### Active Learning {#active-learning}

In the first two demonstrations, an agent designed the method.
Here we designed the method ourselves, and the agent only writes the proof.

<p class="valid-part">Problem</p>

In _active learning_, a model chooses which experiment to run next.
An _acquisition function_ scores every candidate experiment, and we run the one with the highest score.
Expected predictive information gain (EPIG)<d-cite key="bickfordsmith2023prediction"></d-cite> scores a candidate by how much we expect its outcome to reduce uncertainty about the model's predictions at the inputs we care about.
In practice, we usually hold the model's hyperparameters fixed when we compute EPIG, either at their most probable value (maximum a posteriori, or MAP EPIG) or at each plausible value in turn, averaging the resulting scores (θ-averaged EPIG).
Here _hyperparameters_ means the assumptions built into the model, such as whether two effects add up or interact, and not training settings such as the learning rate.
In both cases, the score ignores what an experiment would reveal about the hyperparameters themselves, which can lead it to select the wrong experiments.

To see why, consider a treatment that combines two drugs, A and B.
Suppose we have a history of experiments, but every past experiment raised both doses together, so all existing data lie on the diagonal.
We want to predict how patients respond when both doses are high, but this is a regime too risky to test directly.
If the effects of the two drugs simply add up, experiments with one dose high and the other low tell us what we need, whereas if the drugs interact, they do not.
Data on the diagonal cannot distinguish between these two cases.
In a probabilistic model of the response, whether the effects of the two drugs add up or interact is a hyperparameter.

If the effects add up, opposite corners of any rectangle in the space of the two doses have the same total, so three corners determine the fourth.
This is how experiments with one dose high and the other low predict the target, but they cannot test the assumption, because the fourth corner of their rectangle is the unmeasurable target itself.
What can test it is a pair of _probes_: experiments in which both doses are low but unequal, which together with two points on the diagonal complete a small rectangle whose four corners are all safe to measure.
Probes say little about the high-dose regime directly, but they tell us whether we can trust our predictions there.
A score that holds the hyperparameters fixed gives them almost no value.

<figure class="valid-dose">
  <picture class="only-light">
    <source media="(max-width: 600px)" srcset="{{ 'assets/img/2027-04-30-theorem-driven-development/dose-space-light-narrow.svg' | relative_url }}">
    <img src="{{ 'assets/img/2027-04-30-theorem-driven-development/dose-space-light.svg' | relative_url }}" alt="A plot of the dose of drug A against the dose of drug B. Seven past experiments lie on the lower half of the diagonal. The upper right is shaded as too risky to test and contains the target. A small orange square has two past experiments and two probes as its corners. A large blue square has one past experiment, two runs with one dose high and the other low, and the target as its corners.">
  </picture>
  <picture class="only-dark">
    <source media="(max-width: 600px)" srcset="{{ 'assets/img/2027-04-30-theorem-driven-development/dose-space-dark-narrow.svg' | relative_url }}">
    <img src="{{ 'assets/img/2027-04-30-theorem-driven-development/dose-space-dark.svg' | relative_url }}" alt="A plot of the dose of drug A against the dose of drug B. Seven past experiments lie on the lower half of the diagonal. The upper right is shaded as too risky to test and contains the target. A small orange square has two past experiments and two probes as its corners. A large blue square has one past experiment, two runs with one dose high and the other low, and the target as its corners.">
  </picture>
  <div class="caption">The two-drug problem. Past experiments lie on the diagonal, and the target lies in the region that is too risky to test. If the effects add up, opposite corners of any rectangle in this space have the same total. All four corners of the small square can be measured, so the two probes test whether this holds. The large square then gives the target from its three measurable corners.</div>
</figure>

<p class="valid-part">Specification</p>

Hyperparameter-aware EPIG (HA-EPIG) extends EPIG to take this uncertainty into account.
It scores a candidate by the mutual information $$I(y; y^*)$$ between its outcome $$y$$ and the outcome $$y^*$$ at a target input, where we average the model's predictions over the posterior of the hyperparameters $$\theta$$ given the data $$D$$.
By the chain rule of mutual information, this equals θ-averaged EPIG plus one additional term:

$$
\underbrace{I(y; y^*)}_{\text{HA-EPIG}} = \underbrace{\sum_\theta p(\theta \mid D)\, I_\theta(y; y^*)}_{\theta\text{-averaged EPIG}} + \underbrace{I(y; \theta) - I(y; \theta \mid y^*)}_{\text{additional term}}.
$$

Here $$I_\theta(y; y^*)$$ is the same mutual information when we fix the hyperparameters at $$\theta$$, which is ordinary EPIG.
The additional term is what the outcome reveals about the hyperparameters, minus what it would still reveal about them if we already knew the outcome at the target.
It is this term that can make a probe worth running.
As with EPIG, when the target is a region rather than a single input, we average the score over a set of target inputs in it.

We cannot compute HA-EPIG exactly, so our code has to approximate it.
We call the code that computes this approximation the _estimator_.
We also never observe the scores themselves, only the experiments that the method selects because of them, so an estimator with a subtle bug can still make plausible selections.
We therefore write down what we expect in `Spec.lean`, as three statements.

First, the estimator must compute the right score.
The property we ask for is _consistency_: the finer the approximation, the closer the estimator's score gets to HA-EPIG.
In slightly simplified form:

<div class="valid-file valid-human" data-file="Spec.lean" markdown="1">

```lean
-- Consistency: as ρ approaches the normal distribution,
-- the estimator's score converges to HA-EPIG.
∀ ρ w p, ConvergesToNormal ρ →
  Tendsto (fun r => score (ρ r) w p) atTop (𝓝 (hpEpigTrue w p))
```

</div>

Here `w` says how probable each hypothesis is, `p` holds the model's predictions for one candidate experiment, and `hpEpigTrue w p` is HA-EPIG.
The estimator approximates a normal distribution by finitely many weighted points, `ρ` is a sequence of such approximations, and `ConvergesToNormal ρ` says that they approach the normal distribution.
`Tendsto … atTop (𝓝 …)` is how Lean writes "converges to".
A further statement shows that the Lean function the experiment calls computes exactly this `score`.

Second, HA-EPIG must be able to value an experiment that θ-averaged EPIG ignores.
We ask for an experiment to which θ-averaged EPIG gives a score of zero, although HA-EPIG is positive:

<div class="valid-file valid-human" data-file="Spec.lean" markdown="1">

```lean
-- Some experiment has a θ-averaged EPIG of zero but a positive HA-EPIG.
∃ w p, thetaAveraged w p = 0 ∧ 0 < hpEpigTrue w p
```

</div>

Third, we ask what changes for larger models.
When a model has only a few hypotheses, we can list them all and compute exactly how probable each one is.
A larger model has too many hypotheses to list, and we can only draw a fixed number of samples from them.
Can an estimator that sees only these samples still give the true score on average, that is, be _unbiased_?
We state that it cannot:

<div class="valid-file valid-human" data-file="Spec.lean" markdown="1">

```lean
-- Every estimator T that sees only M sampled hypotheses
-- is biased for some posterior s.
∃ p, ∀ M T, ∃ s ∈ Set.Ioo 0 1,
  ∫ x, T x ∂(hypDraws s M) ≠ hpEpigTrue (twoPoint s) p
```

</div>

Here `twoPoint s` is a posterior over two hypotheses that gives the first one probability `s`, `hypDraws s M` draws `M` hypotheses from it, and the integral is the average of the estimator `T` over these draws.
Unlike the first two statements, this one is not a requirement on our estimator.
It holds for every possible estimator, however that estimator computes the rest of the score.

<p class="valid-part">Method</p>

We model the drug response with a Gaussian process, which gives both a prediction and an uncertainty for every pair of doses.
The choice of kernel controls whether the effects add up or interact, and it is one of the model's hyperparameters.
When we fix the hyperparameters, the model's predictions are Gaussian, and we can compute EPIG exactly with a simple formula.
θ-averaged EPIG only averages such scores, so we can compute it exactly too.
HA-EPIG instead averages the predictions themselves and then scores the result.
The averaged predictions are a mixture of Gaussians, for which no such formula exists.
Our estimator therefore computes the score numerically, with Gauss–Hermite quadrature.
As in the other demonstrations, the model and the active learning loop stay in Python, and the Python code calls the estimator in Lean at every step, so the experiment runs exactly the code that the specification is about.

<p class="valid-part">Proof</p>

We give a coding agent the specification and the estimator, and ask it to prove the specification.
Lean's kernel checks every step of the agent's proof, so we can rely on all three statements without reading the proof, and we did not have to write it ourselves.

The proof also shows where the approximation enters: the estimator's score is exactly θ-averaged EPIG plus an approximation of the additional term.
The third statement holds for a simple reason.
The average of any estimator that sees $$M$$ samples can depend on the hypothesis probabilities only as a polynomial of degree at most $$M$$, whereas HA-EPIG contains terms of the form $$x \log x$$, which no such polynomial matches everywhere.

<p class="valid-part">Experiment</p>

We evaluate HA-EPIG on a synthetic version of the two-drug problem in which the true effects are additive.
The model considers six hypotheses: an additive or a joint kernel, each with one of three lengthscales.
With so few hypotheses, we can compute their posterior weights exactly, so we sample nothing, and the only approximation left is in the score itself.
Each run starts from seven observations on the diagonal and then makes 15 queries.
We compare HA-EPIG against MAP EPIG, θ-averaged EPIG and random selection over 40 random seeds.

<div class="l-page">
<figure class="valid-epig">
  <picture class="only-light">
    <source media="(max-width: 600px)" srcset="{{ 'assets/img/2027-04-30-theorem-driven-development/epig-results-light-narrow.svg' | relative_url }}">
    <img src="{{ 'assets/img/2027-04-30-theorem-driven-development/epig-results-light.svg' | relative_url }}" alt="Two line charts and a bar chart, query by query, mean plus or minus one standard error over 40 seeds, comparing HA-EPIG, θ-averaged EPIG, MAP EPIG and random selection. Left: error on the target region, which falls far lower for HA-EPIG than for the others. Middle: posterior belief that the function is additive, which HA-EPIG drives towards 1. Right: share of seeds whose query is a probe, which peaks at query 8 for HA-EPIG and is zero throughout for θ-averaged EPIG and MAP EPIG.">
  </picture>
  <picture class="only-dark">
    <source media="(max-width: 600px)" srcset="{{ 'assets/img/2027-04-30-theorem-driven-development/epig-results-dark-narrow.svg' | relative_url }}">
    <img src="{{ 'assets/img/2027-04-30-theorem-driven-development/epig-results-dark.svg' | relative_url }}" alt="Two line charts and a bar chart, query by query, mean plus or minus one standard error over 40 seeds, comparing HA-EPIG, θ-averaged EPIG, MAP EPIG and random selection. Left: error on the target region, which falls far lower for HA-EPIG than for the others. Middle: posterior belief that the function is additive, which HA-EPIG drives towards 1. Right: share of seeds whose query is a probe, which peaks at query 8 for HA-EPIG and is zero throughout for θ-averaged EPIG and MAP EPIG.">
  </picture>
  <div class="caption">The results over 40 seeds, as mean ± one standard error. Left: the prediction error on the target region. Middle: the posterior probability that the effects are additive, which is the case here. Right: the share of seeds in which the query is a probe. θ-averaged EPIG and MAP EPIG never select a probe, whereas HA-EPIG does so mostly at queries 7 to 9, after which its belief in the additive structure rises and its error falls.</div>
</figure>
</div>

After 15 queries, HA-EPIG achieves by far the lowest error on the target region.
Its error is less than a third of that of the two EPIG baselines, and well below that of random selection.
It does so by behaving as we intended: it spends about two queries per run on probes, which resolves the ambiguity and leaves it nearly certain that the effects are additive.
MAP EPIG and θ-averaged EPIG never select a probe, so they never learn this.
Random selection runs probes only by chance, which is why it does better than both of them.

In summary, in this demonstration the human researcher wrote the specification and designed the method, while the agent wrote the proof.
Without reading the implementation or the proof, we learn three things from the checked statements: the estimator's score converges to the intended score as its approximation becomes finer, the standard baseline can miss what makes a probe valuable, and no estimator can be unbiased once we can only sample the hypotheses.
Knowing which guarantees cannot exist saves both human researchers and agents from searching for them.

## Tooling {#tooling}

During our experimentation, we encountered difficulties with tooling which we want to highlight as pain points. These are important things which would be solved with engineering effort, but are distinct from the general idea of using Lean as quality to controll to prevent sloppy agent outputs. By tooling we mean the libraries, compilers/interpreters, and agent tools used to implement the machine learning pipelines demonstrated above.

Our frictions with existing tools fell roughly into the following two categories:

1. frictions with having a half-Python half-Lean codebase
2. frictions with using Lean for heavy computation in Lean when it has a very immature ML ecosystem.

### Python-Lean Interoperability {#python-lean-interop}

In research, we are always building on top of other people's work, and in the domain of machine learning this means building on top of other people's Python. When building new research implemented in Lean ontop of other research implemented in Python, it is often neccesary to call Python functions from Lean and visa versa. As an example of this: in the speculative decoding demo we were asking agents to write the speculative decoder in Lean so we could make sure the speculation had no effect on output quality, but we kept the LLM forward passes in Python because we were using off the shelf LLMs other people had already implemented in Python.

The alternative of course would be to "just rewrite everything you depend on in Lean". Maybe this would be possible in a future where Lean was adopted more broadly in ML, or perhaps it is just a matter of throwing enough tokens at the problem, but for now we deem this out of scope. Additionally ML in Lean has outstanding weaknesses which would need to be addressed in parallel with any rewriting efforts.

One technique for inter-language communication stood out to us as superior (bridge #1 below), but we consider other techniques also:

<table class="valid-bridge">
  <thead>
    <tr>
      <th scope="col">Bridge Type</th>
      <th scope="col">Performance</th>
      <th scope="col">Complexity/Reliability</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <th scope="row"><b>Bridge #1</b>: Interprocess communication between Lean and Python, copy request/response data between via stdin/stdout</th>
      <td>Slow: data crossing the boundary must be copied at least once.</td>
      <td>Simplest/most reliable: both languages have robust support for subprocess communication. This bridge leaves a very small region of unverified code (stdin stream parsers/stdout printers) which is easy to test.</td>
    </tr>
    <tr>
      <th scope="row"><b>Bridge #2</b>: FFI (foreign function interface). Compile the Lean down to C, and call them from a set of “shim” functions defined in C which are in a format the Python interpreter can import and call.</th>
      <td>Fast: no need to copy data between processes (Lean and Python are sharing memory).</td>
      <td>Medium complexity/reliability: must write C functions which act like Lean/Python functions and wrap/unwrap data across the boundary. FFI code can be large and tricky to get right, but it is very easy to test thoroughly and LLMs are very good at this kind of boilerplate.</td>
    </tr>
    <tr>
      <th scope="row"><b>Bridge #3</b>: Implement research in <i>both</i> Lean and Python. Run experiments on the Python, prove properties about the Lean.</th>
      <td>Best: the ML research remains in Python, a language with highly performance tuned libraries for ML.</td>
      <td>Lowest complexity since you can just ask a coding agent to perform the translation, but also produces the <b>least</b> reliability because now you have to trust the agent to have done the translation correctly.</td>
    </tr>
  </tbody>
</table>

Our bridge of choice for all of the above demos was Bridge #1: interprocess communication. We found that the amount of data being sent between the processes was sufficiently small and infrequent that the stdin/stdout copying didn't measureably effect performance. This is even the case for demos where the whole point of the technique under investigation was a performance optimisation: speculative decoding.

Interprocess communication works by the host language (typically Python) and having it start a Lean subprocess which responds to queries. For example in the EPIG study the Python might write a request to the Lean subprocess' stdin stream which represents "Please compute the score of \<this> candidate", then the Lean process responds by writing the score to stdout.

### The Lean ML Ecosystem {#the-lean-ml-ecosystem}

An inter-language bridge allows us to minimise how much of our research we do in Lean, but it still leaves a significant amount of Lean. In Python, heavy computations (like GPU-accelerated forward passes) are done via numerical methods libraries like PyTorch and Numpy. The Lean equivalents of these libraries exist but have their weaknesses

TorchLean<d-cite key="george2026torchlean"></d-cite> - a tensor computation library in Lean. Under the hood, PyTorch<d-cite key="paszke2019pytorch"></d-cite> is a wrapper around a few pure C++ libraries<d-cite key="pytorch2026cppdocs"></d-cite> (collectively known as LibTorch). Since Lean compiles to C, and C has very good interopability with C++, it is possible to make a _Lean_ version of PyTorch which uses all the same optimised CUDA kernels that make PyTorch so fast. While TorchLean is plenty fast where it has feature coverage, it still falls behind PyTorch on a few fronts. During the experimentation behind this blog post we found the following two features missing, which are illustrative of where the project stands relative to PyTorch:
- TorchLean does not support forward gradient computation<d-cite key="pytorch2026forwardad"></d-cite>, which came up while developing a potential demo, instead we had to fall back to Lean4-MLIR (covered below). This is likely because TorchLean uses ATen (PyTorch's tensor operation library) but not Autograd (PyTorch's automatic differentiation library).
- TorchLean does not have a fast CPU backend. While Lean is a surprisingly fast language<d-cite key="ullrich2019counting"></d-cite>, it is not as fast as optimised SIMD instructions that numerical computation libraries like PyTorch/Numpy/OpenBLAS utilise. This can make prototyping ML pipelines before putting them on a GPU harder. Claude managed to quickly put together [a CPU backend](https://anonymous.4open.science/r/TorchLean-2ACB/) for the features we needed, but this is not the same as having a central mature library with a wide userbase.

Lean4-MLIR<d-cite key="koonce2026lean4mlir"></d-cite> - a Lean library that compiles neural networks to GPU code rather than executing them operation by operation. Where TorchLean works like PyTorch, running operations one at a time and recording them on a tape to differentiate later, Lean4-MLIR works more like JAX's `jit`<d-cite key="bradbury2018jax"></d-cite>: you declare a network in Lean, and it emits a single StableHLO<d-cite key="openxla2022stablehlo"></d-cite> graph containing the forward pass, loss, backward pass and optimiser step, which XLA<d-cite key="openxla2022xla"></d-cite> then compiles for various backends. Its weaknesses are largely the flip side of these design choices:
- Models are assembled from a fixed menu of layers rather than written with tensor operations. A network is a list of entries such as `.conv2d`, `.residualBlock` or `.transformerEncoder`, and anything not on the menu needs a new layer type, the code that generates its StableHLO and, to stay on the verified path, a new gradient proof. Even the library's own definition of BERT approximates the token embedding with a dense layer because there is no lookup layer instead of defining precisely 
- It is theoretically faster because it can combine/fuse kernels.

## Related Work {#related-work}

Several recent works use AI agents for autonomous theoretical research, with Lean providing formal verification of the results.
Lehre<d-cite key="lehre2026agentic"></d-cite> uses agents to discover optimisation algorithms and establish bounds on their expected runtime.
Similarly, Kim et al.<d-cite key="kim2026autoopt"></d-cite> and Tyurin et al.<d-cite key="tyurin2026longtails"></d-cite> develop new optimisation methods alongside formal proofs of their convergence guarantees.
These works differ from ours by focusing entirely on theoretical research, where methods are assessed by their mathematical guarantees rather than their empirical performance.
We consider a mixture of empirical performance and mathematical properties.

Closer to our workflow is AutoAssumption<d-cite key="sadalski2026autoassumption"></d-cite>, which incorporates Lean into automated method development, though primarily as a tool for guiding the search rather than for retaining human understanding and control.
In their framework, agents systematically explore the space of possible methods by varying mathematical assumptions and deriving proofs for the resulting algorithms.
The primary difference between AutoAssumption and the methods described in this blog is that in AutoAssumption the agents are proving properties about Lean code which is never executed - instead opting to translate the Lean to Python (via agents) - whereas in our workflow the Lean being reasoned about in the proofs is the code being executed at runtime.
AutoAssumption’s agentic translation approach introduces the opportunity for this translation to not be an honest one and increases the review surface area for the human reviewers, but overall is still a huge step up from the Python-only approach which is commonplace today.

## Conclusion and Outlook {#conclusion-and-outlook}


Misalignments between expected mathematical properties, their handwritten proofs and the actual implementation have
always existed. So has the demand for formalisations, which have historically been infeasible due to the significant
engineering workload. With the arrival of agentic workflows and automated research, this demand has skyrocketed.
Implementations evolve at a faster pace than humans can reasonably review, creating a gap in understanding usually
bridged only with blind trust. However, we can realise that the shift that fuels the demand for formal verification also
makes it feasible.

We have outlined a versatile workflow to integrate formal verification into the machine learning research process that
achieves three things:
1. Adding unnegotiable properties of any agent-proposed solution allows us to control the automated research process.
2. We gain trust in the generated method, since a proof about its exact implementation is delivered alongside it.
3. Guaranteed mathematical properties enable continued insight into the results produced in an increasingly automated process.

In our demonstrations we observed that the workflow is applicable in a wide range of subject areas, from geometric deep
learning and architecture development, over inference acceleration to active learning, and that it provides benefits
in varying stages of research: rederiving existing results from first principles, combining existing ideas in a
new context with full guarantee of correctness and gaining insight into novel methodologies developed outside the
generative workflow. It not only enhances the discovery process, but also produces a code base with accopanying proofs.
These provide structure that aids agent-enhanced navigation of the project as well as enhances further research.

To achieve full and seamless integration, there is more engineering work to be done. The interaction between,
in our case python and Lean, but more generally established languages for experimentation and formal languages
expressive enough for mathematical guarantees is a bottleneck in performance-critical experiments. Nevertheless even
without perfect performance the outlined process provides benefits to automated research pipelines. Our hope is that
workflows similar to ours create demand for and justify development of the required tooling.

As a result the focus of human-directed research sharpens. Instead of investigating whether certain properties hold, we can
instead think about when they hold and crystallise assumptions, understand more deeply why certain properties are
desirable and how they impact empirical results, and evaluate their relevance and application in the real world.
In this way, provable guarantees in automated AI research do not replace human ideas and judgement, but elevate them by
providing control of the process, trust in generated code and insight into results.
