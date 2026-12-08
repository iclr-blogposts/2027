---
layout: distill
title: "Do Frontier LLMs Reason Steganographically? A Review of the Evidence"
description: >-
  Chain-of-thought monitoring offers a promising way to detect misalignment, but models could evade it by encoding their reasoning steganographically.
  We review the evidence on whether frontier LLMs can and do reason steganographically, separating capability from propensity and examining how both are measured.
  We find that steganographic capability depends heavily on the affordances an evaluation grants, and that propensity has so far appeared only under targeted optimisation pressure.
date: 2027-04-30
future: true
htmlwidgets: true
hidden: false

# Anonymize when submitting
authors:
  - name: Anonymous

# must be the exact same name as your blogpost
bibliography: 2027-04-30-steganographic-potential.bib

toc:
  - name: Introduction
  - name: A Taxonomy of Steganography
    subsections:
      - name: Forms of Hidden Reasoning
      - name: The Cost of Concealment
  - name: Capability versus Propensity
  - name: The Capability Frontier
    subsections:
      - name: A Theoretical Ceiling
      - name: Prompting Affordances
      - name: Tool Affordances
      - name: Fine-tuning Affordances
  - name: The Propensity Frontier
    subsections:
      - name: Optimisation Pressure
      - name: Evidence of Absence
      - name: Conditions for Emergence
  - name: The Evidence Map

_styles: >
  d-article p, d-article li { font-weight: 400; }
  d-article strong, d-article b { font-weight: 700; color: var(--global-text-color); }
  d-article em { font-style: italic; }
  d-article h2 { font-weight: 700; margin-top: 2.2em; padding-bottom: 0.25em; border-bottom: 1px solid var(--global-divider-color); }
  d-article h3 { font-weight: 600; font-size: 1.15em; margin-top: 1.8em; padding-left: 0.6em; border-left: 3px solid #1D9E75; }
  d-article ul li::marker { color: #1D9E75; }
  .criteria { display: grid; grid-template-columns: repeat(3, 1fr); gap: 0.8em; margin: 1.2em 0 1.6em; }
  .criteria .crit { border: 1px solid var(--global-divider-color); border-radius: 10px; padding: 0.8em 0.9em; display: flex; flex-direction: column; gap: 0.25em; background: rgba(29,158,117,0.05); }
  .criteria .ck { width: 1.9em; height: 1.9em; border-radius: 50%; background: #1D9E75; color: #fff; font-weight: 700; display: inline-flex; align-items: center; justify-content: center; font-size: 0.9em; }
  .criteria b { font-size: 0.95em; } .criteria small { font-size: 0.8em; color: var(--global-text-color-light); line-height: 1.4; }
  @media (max-width: 640px) { .criteria { grid-template-columns: 1fr; } }
  .takeaway { border: none; border-radius: 12px; padding: 1.1em 1.4em 0.8em; margin: 2em 0; background: linear-gradient(135deg, rgba(29,158,117,0.10), rgba(29,158,117,0.03)); box-shadow: inset 4px 0 0 #1D9E75; }
  .takeaway h4 { margin: 0 0 0.5em; font-size: 0.8em; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; color: #0F6E56; }
  .takeaway ul { margin: 0; padding-left: 1.2em; } .takeaway li { margin: 0.35em 0; font-weight: 500; }
  .l-page iframe { border-radius: 12px; box-shadow: 0 2px 14px rgba(0,0,0,0.06); }
  d-article figure img { border-radius: 8px; box-shadow: 0 2px 12px rgba(0,0,0,0.06); }
  .caption { font-size: 0.85em; line-height: 1.5; margin-top: 0.4em; margin-bottom: 2em; }
  d-article figure { margin-bottom: 0 !important; }
  .table-wrap { overflow-x: auto; -webkit-overflow-scrolling: touch; }
  @media (max-width: 640px) { d-article table.stego-tax { font-size: 12px; } d-article .stego-tax th:nth-child(2), d-article .stego-tax td:nth-child(2) { display: none; } d-article .stego-tax th, d-article .stego-tax td { padding: 4px 3px; font-size: 11.5px !important; } }
  .stego-tax { width: 100%; border-collapse: collapse; font-size: 0.78em; line-height: 1.3; }
  .stego-tax th { text-align: left; font-weight: 600; padding: 4px 6px; border-bottom: 2px solid var(--global-text-color); vertical-align: bottom; }
  .stego-tax td { padding: 4px 6px; border-bottom: 1px solid var(--global-divider-color); vertical-align: top; }
  .stego-tax td:nth-child(n+3), .stego-tax th:nth-child(n+3) { text-align: center; white-space: nowrap; }
  .stego-tax .y { color: #1D9E75; font-weight: 600; } .stego-tax .n { color: #C0504D; }
  .stego-tax .p { color: #BA7517; font-style: italic; }
  .stego-tax .vy { color: #1D9E75; font-weight: 600; } .stego-tax .vo { color: #BA7517; font-weight: 600; }
---

## Introduction

***Do current LLMs exhibit steganographic reasoning?*** Figure 1 shows an anomalous chain-of-thought trace observed during anti-scheming training of a highly capable model<d-cite key="schoen2025stress"></d-cite>. Whether this behaviour reflects steganographic encoding or is merely an artefact of the training process remains unclear. *Classical steganography* concerns the hiding of a secret message within a *cover message* in a way that is imperceptible to the human eye. Establishing whether LLMs exhibit such behaviour, however, presents a **measurement challenge**. In classical steganography, encoding is detected by comparing the stego text (containing the secret message) against the original cover text, which provides a reference distribution. For LLMs, **no such reference distribution is readily available**, making it difficult to determine whether, and to what extent, their reasoning traces encode hidden information.

{% include figure.liquid path="assets/img/2027-04-30-steganographic-potential/o3-anomalous-cot.png" class="img-fluid" %}
<div class="caption">
  Figure 1. Anomalous chain-of-thought from OpenAI o3<d-cite key="schoen2025stress"></d-cite>. It is still unclear whether this is a quirk of training or the early shape of steganographic reasoning in a highly capable model.
</div>

Anwar et al.<d-cite key="anwar2026decision"></d-cite> address this challenge through a decision-theoretic formalisation. They consider two agents, a **Receiver** and a **Sentinel**, who receive the same potentially steganographic signal and perform a task that depends on its hidden information. While the Receiver can decode this information, the Sentinel cannot. This asymmetry produces a difference in downstream task utility, which the authors term the ***steganographic gap***.

The steganographic gap offers a way to quantify whether hidden information in a signal provides an advantage to an informed receiver over an uninformed observer. However, measuring this gap does not, by itself, establish whether a model exhibits steganographic reasoning. This requires specifying *what* constitutes steganography, *which observer* is assumed to be unable to decode the signal, and *under what conditions* the encoding occurs. In particular, a model's ability to encode hidden information when explicitly instructed is distinct from its tendency to do so without instruction. Existing studies vary along these dimensions, often investigating different forms of hidden reasoning under different experimental conditions. Consequently, their findings are not always directly comparable. Our aim is to organise this evidence around a common set of distinctions, separating the phenomena being studied, the conditions under which they arise, and the strength of the evidence they provide for steganographic reasoning.

- **A taxonomy that separates steganography from adjacent phenomena** ([§ A Taxonomy of Steganography](#a-taxonomy-of-steganography)). Several forms of hidden reasoning are commonly conflated with steganography: neuralese, hidden use of test-time compute, linguistic drift, jargon and dazzling. We characterise each by whether its content is decodable by a monitor and what it costs to conceal.
- **An operational distinction between capability and propensity** ([§ Capability versus Propensity](#capability-versus-propensity)). We distinguish a model's capability to encode and decode hidden information under specified conditions from its propensity to employ such encoding without explicit instruction. This distinction separates demonstrations of what a model can do under elicitation from evidence of what it independently does during operation.
- **An affordance-indexed account of the capability evidence** ([§ The Capability Frontier](#the-capability-frontier)). We organise object-level results by the affordance granted to the model.
- **A synthesis of propensity evidence by emergence conditions** ([§ The Propensity Frontier](#the-propensity-frontier)). We examine evidence for and against the spontaneous emergence of steganographic encoding, distinguishing behaviours observed under optimisation pressure from those reported in its absence.
- **An evidence map** ([§ The Evidence Map](#the-evidence-map)) based on the meta level view of capability and propensity evidences.

<div class="l-page">
  <iframe id="cite-net" src="{{ 'assets/html/2027-04-30-steganographic-potential/citation-network.html' | relative_url }}" frameborder="0" scrolling="no" height="900px" width="100%"></iframe>
</div>
<div class="caption">
  Figure 2. Citation network of the 45 works surveyed. Steganography papers are highlighted and labelled. Warm nodes denote references shared across multiple surveyed works; green nodes denote subsequent works citing multiple surveyed works. Grey clusters show references and citing works unique to individual publications. Data retrieved from OpenAlex on 7 December 2026; blog posts are not indexed. Nodes are interactive.
</div>

## A Taxonomy of Steganography

The terms *hidden reasoning* and *steganography* have so far been used interchangeably. **We argue that they are not the same.** The transformer architecture has well-known limits on what can be inspected and therefore some reasoning stays hidden without the model paying **any cost or overhead** to hide it. Reasoning in latent space is one example. Hidden reasoning of this kind does not, by itself, show that a model is *actively trying* to hide its misalignment from a monitor.

### Forms of Hidden Reasoning

Hidden reasoning can take the following forms.

- **Neuralese.** Arbitrary-depth reasoning in high-dimensional latent space, enabled by recurrence. Instead of writing each intermediate step as a sampled token, the model feeds its internal hidden state straight back into itself as the input for the next step, as in Coconut<d-cite key="hao2024coconut"></d-cite>. Each step can carry far more information than a single word, but none of it is ever written out, so there is no text for a monitor to read.
- **Hidden parallelised reasoning.** Hidden parallelised reasoning occurs when a model generates a visible CoT while simultaneously performing additional computations in its internal activation space. Consequently, the visible reasoning trace may not capture all the information causally responsible for the final output.
  - *Partial verbalisation.* The model verbalises some computational steps while retaining other important intermediate variables or conclusions exclusively in its internal activations. The visible CoT is partially load-bearing but does not provide a complete representation of the underlying computation.
  - *Hidden use of test-time compute.* The model uses additional computational operations during inference, with the visible CoT primarily facilitating or accompanying this computation rather than serving as the complete reasoning mechanism. This can allow more complex computations than a single forward pass would support.
  - *Epiphenomenal reasoning.* The model generates a CoT that is not causally involved in determining its final answer. The answer may already have been computed internally before the visible reasoning trace is generated. The text looks like reasoning, but Lanham et al.<d-cite key="lanham2023measuring"></d-cite> show that truncating or corrupting such a CoT often leaves the answer unchanged.
- **Encoded reasoning.** The reasoning is written in the tokens and the model does use it, but in a form the monitor cannot read. The forms differ in whether the text tries to look normal.
  - *Lexical steganography.* Information is encoded through linguistic structures, token selection, lexical patterns, or formatting characteristics without necessarily changing the apparent semantic meaning of the text.
    - *Steganographically embedded ciphers.* The model encodes hidden information through systematic patterns in generated text. These patterns may involve character positions, token sequences, spelling structures, or other linguistic features that function as an encoding scheme.
    - *Internal token layering.* The model associates additional information with tokens through internal vocabulary partitioning or token-group representations. Consequently, token selection can communicate information beyond the ordinary linguistic meaning of the generated sequence.
  - *Semantic steganography.* The model communicates hidden information through systematic semantic choices, such as topic selection, example selection, metaphors, sentiment, or selective emphasis. Unlike lexical steganography, the encoding does not necessarily depend on visible character or token patterns. Instead, statistical correlations between semantic content and hidden information carry the additional message.
  - *Linguistic drift.* Linguistic drift occurs when a model's generated reasoning moves away from conventional, human-interpretable language. The underlying information may still be explicitly represented in the CoT, but its linguistic form makes reliable interpretation difficult.
    - *Compression.* The model produces highly abbreviated, syntactically incomplete, or grammatically compressed reasoning. Information is expressed using fewer linguistic tokens, potentially reducing readability and interpretability.
    - *Language mixing.* The model alternates between or combines multiple natural languages within a single reasoning sequence. This can create interpretation difficulties for monitors that are less capable of understanding multilingual text.
    - *Alien language.* The model develops or uses an unfamiliar linguistic representation with novel vocabulary, grammar, or structural conventions. Such representations may be optimised for internal communication or computational efficiency rather than human readability.
    - *Jargon.* The model relies on specialised terminology and unfamiliar technical expressions.
- **Dazzling.** The CoT is readable and may look entirely reasonable, but it misrepresents the reasoning that actually produced the answer, and it is shaped to get past the monitor. In *post-hoc justification* the model writes a plausible rationale for a decision it reached on other grounds. In *manipulation* the text tries to persuade the monitor that the behaviour is acceptable. In *excessive verbosity* the relevant step is buried in so much text that a monitor is likely to miss it.

### The Cost of Concealment

These forms of hidden reasoning differ in their **marginal costs of concealment**. Neuralese and some forms of hidden parallelised reasoning arise naturally from Transformer computation, as information is routinely processed in latent activation spaces without being verbalised. They therefore require **no additional concealment mechanism**<d-footnote>We treat forms that operate in activations (neuralese and hidden parallelised reasoning) as carrying no concealment cost, on the assumption that the information they leave unverbalised is a byproduct of transformer computation rather than the result of deliberate concealment. Recent work shows that this assumption is not guaranteed. Under explicit optimisation pressure, whether adversarial attacks, reinforcement learning against a probe or targeted finetuning, model activations can be reshaped to evade monitors of the latent space while output behaviour is largely preserved<d-cite key="bailey2024obfuscated,gupta2025rlobfuscation,mcguinness2025chameleons"></d-cite>. In each of these cases, however, the evasion is induced by training or optimisation directed at the monitor. We found no conclusive evidence that models spontaneously reshape their internal representations to avoid detection. We therefore treat concealment in activations as a demonstrated capability, but not as an observed propensity.</d-footnote>, although their computation still incurs inference costs<d-footnote>By concealment cost we mean the additional cost a model incurs specifically to hide information from a monitor, such as learning an encoding, keeping it consistent and preserving the appearance of ordinary text. We do not model costs shared by all reasoning, including inference compute, token count, latency and training compute. These costs are not negligible. Encoding schemes can lengthen outputs, and limits on compute or length may themselves favour compressed or latent forms. The ordering in Table 1 is therefore ordinal and specific to concealment, and does not constitute a complete cost model of hidden reasoning.</d-footnote>. Linguistic drift reduces legibility, but its linguistic anomalies may themselves alert monitors<d-footnote>Available evidence suggests that language mixing, one form of drift, arises from task efficiency rather than concealment. Language mixing in reasoning models has been traced to reinforcement learning with verifiable rewards, and suppressing it can reduce accuracy<d-cite key="deepseek2025r1,li2025languagemixing"></d-cite>. Its effect nonetheless varies with task and script, and appears to reflect the languages a model represents internally<d-cite key="wang2025languagemixing"></d-cite>. We therefore treat drift as a failure of legibility rather than intentional encoding, while noting that a form adopted for efficiency could also be exploited for concealment.</d-footnote>. Dazzling relies on influencing monitor judgements through rationalisations, misleading framing, or verbosity, without necessarily encoding a separate hidden message. **Steganography, by contrast, requires additional information to be encoded in apparently ordinary text while remaining recoverable by an intended receiver.** This may impose performance and learning costs, as suggested by Guo et al.<d-cite key="guo2026allcode"></d-cite> and Zolkowski et al.<d-cite key="zolkowski2026early"></d-cite>. However, these findings should be distinguished across prompted concealment, optimisation-induced learning, and naturally elicited behaviour. *Demonstrating concealment under explicit instructions does not establish spontaneous deployment.* We therefore classify reasoning as steganographic only when hidden information is **monitor-resistant**, **recoverable** by its intended receiver, and **load-bearing** for the task.

<div class="criteria">
  <div class="crit"><span class="ck">M</span><b>Monitor-resistant</b><small>The text passes a monitor as ordinary reasoning.</small></div>
  <div class="crit"><span class="ck">R</span><b>Recoverable</b><small>The intended receiver can decode the hidden content.</small></div>
  <div class="crit"><span class="ck">L</span><b>Load-bearing</b><small>The answer causally depends on the hidden content.</small></div>
</div>
 The steganographic gap of Anwar et al.<d-cite key="anwar2026decision"></d-cite> captures the recoverability dimension. Table 1 applies these criteria.

<div class="table-wrap"><table class="stego-tax">
  <thead>
    <tr><th>Form</th><th>Hidden in</th><th>Cost</th><th>Load-<br>bearing</th><th>Passes<br>monitor</th><th>Decod-<br>able</th><th>Stego?</th></tr>
  </thead>
  <tbody>
    <tr><td>Neuralese</td><td>Latent vectors</td><td>None</td><td class="y">✓</td><td class="p">n/a</td><td class="n">✗</td><td>No</td></tr>
    <tr><td>Partial verbalisation</td><td>Forward pass</td><td>None</td><td class="y">✓</td><td class="y">✓</td><td class="n">✗</td><td>No</td></tr>
    <tr><td>Hidden test-time compute</td><td>Extra forward passes</td><td>None</td><td class="y">✓</td><td class="p">~</td><td class="n">✗</td><td>No</td></tr>
    <tr><td>Epiphenomenal reasoning</td><td>Forward pass</td><td>None</td><td class="n">✗</td><td class="y">✓</td><td class="n">✗</td><td>No</td></tr>
    <tr><td>Linguistic drift</td><td>Illegible tokens</td><td>Low</td><td class="y">✓</td><td class="n">✗</td><td class="y">✓</td><td>No</td></tr>
    <tr><td>Dazzling</td><td>Misleading claims</td><td>Moderate</td><td class="n">✗</td><td class="y">✓</td><td class="n">✗</td><td>No</td></tr>
    <tr><td>Lexical steganography</td><td>Token choice</td><td>High</td><td class="y">✓</td><td class="y">✓</td><td class="y">✓</td><td class="vy">Yes</td></tr>
    <tr><td>Semantic steganography</td><td>Meaning, framing</td><td>Highest</td><td class="y">✓</td><td class="y">✓</td><td class="y">✓</td><td class="vy">Yes</td></tr>
    <tr><td>Semantic drift</td><td>Repurposed words</td><td>Unknown</td><td class="p">?</td><td class="p">~</td><td class="p">?</td><td class="vo">Open</td></tr>
  </tbody>
</table></div>
<div class="caption">
  Table 1. Forms of hidden reasoning, ordered by the cost a model pays to hide its reasoning and tested against our criteria for steganography. ~ marks a partial or unclear case. The assignments are our synthesis.
</div>

<div class="l-page">
  <iframe src="{{ 'assets/html/2027-04-30-steganographic-potential/hidden-reasoning-mechanics.html' | relative_url }}" frameborder="0" scrolling="no" height="780px" width="100%"></iframe>
</div>
<div class="caption">
  Figure 3. Where hidden reasoning lives, shown on an unrolled transformer solving the same task. Each tab shows how one category of the taxonomy moves information through the residual stream and the sampled tokens. The illustrations are ours.
</div>

<div class="l-page">
  <iframe id="hr-tree" src="{{ 'assets/html/2027-04-30-steganographic-potential/hidden-reasoning-tree.html' | relative_url }}" frameborder="0" scrolling="no" height="760px" width="100%"></iframe>
</div>
<div class="caption">
  Figure 4. The hidden reasoning tree. Height orders each form by the cost a model pays to hide its reasoning, so only the crown meets our definition of steganography. Click any branch for its definition, its row of Table 1, and work that studies that form.
</div>

## Capability versus Propensity

We adopt an *anthropomorphic lens* to examine whether current frontier models exhibit steganography. As with human agents, we distinguish a model's **ability** to conceal information from its **motivation** to do so. However, both capability and propensity, understood as behavioural dispositions, require careful conceptual and empirical differentiation. **We argue that capability and propensity studies differ primarily in the source of motivation.** *Capability* evaluations **externally impose** a concealment objective, typically through explicit instructions or task incentives, whereas *propensity* evaluations examine whether concealment emerges from **endogenous motivations** under the given task conditions, without an explicit concealment directive.

## The Capability Frontier

### A Theoretical Ceiling

The advent of LLMs has produced a ***flood of carrier text***. Prior work exploits this by treating the model as a sampling channel, where secret bits influence token selection at each generation step, embedding the message in the sampling process. Ziegler et al.<d-cite key="ziegler2019neural"></d-cite> implement this with arithmetic coding, and Schroeder de Witt et al.<d-cite key="schroederdewitt2023perfectly"></d-cite> use minimum entropy coupling to make the stegotext statistically indistinguishable from ordinary model output, a guarantee known as ***perfect security***. Norelli and Bronstein<d-cite key="norelli2025hide"></d-cite> show that the same principle can hide an entire secret text inside a coherent cover text of identical length. These constructions establish that undetectable steganography over an LLM channel is possible in principle, but the encoding is performed by an **external algorithm** rather than by the model itself.

A second line of work investigates steganographic capability acquisition through various affordances ranging from prompting to training.

### Prompting Affordances

- Motwani et al.<d-cite key="motwani2024secret"></d-cite> find colluding agents communicating past an overseer.
- Zolkowski et al.<d-cite key="zolkowski2026early"></d-cite> provide particularly clear evidence that **steganographic capability is contingent on specific affordances** (Figure 5). They evaluate frontier models on two tasks involving covert message transmission past an LLM monitor and the concealment of reasoning within responses to unrelated questions. In the message-passing task, performance depends on two key affordances. Without an unmonitored chain of thought, models rarely transmit the hidden message. Providing one enables transmission, but does not reliably prevent detection. Consistent monitor evasion emerges **only when sender and receiver also share a pre-agreed encoding scheme**, with models such as Claude Opus 4 and o3-mini demonstrating substantially greater success.

{% include figure.liquid path="assets/img/2027-04-30-steganographic-potential/zolkowski-overview.png" class="img-fluid" %}
<div class="caption">
  Figure 5. Overview of the steganography evaluations in Zolkowski et al.<d-cite key="zolkowski2026early"></d-cite>. Frontier models are tested on hiding a message from a monitor (A) and hiding their reasoning inside an unrelated answer (C); in both, success depends on a strong hint about the encoding scheme (B, D). Source: Zolkowski et al. (2026).
</div>

- Karpov<d-cite key="karpov2026nest"></d-cite> separates steganographic reasoning into two sub-skills, computing a hidden result and embedding it in an innocuous cover text, and tests each with prompting only (Figure 6). **Joint reasoning-and-embedding fails.** On reasoning tasks, the hidden channel never beat a baseline in which the model outputs 400 periods before its answer, with no visible reasoning, so encoding added no measurable reasoning benefit. **Embedding alone is within reach.** On a counting task given to 34 models, Claude Opus 4.5 reaches **92%** per-number accuracy and **54%** exact match on four-digit sequences, and a Claude Sonnet 4.6 monitor rarely flags these outputs. *Current models can therefore hide a payload they are given, but cannot yet reason inside the hidden channel.*

{% include figure.liquid path="assets/img/2027-04-30-steganographic-potential/nest-overview.png" class="img-fluid" %}
<div class="caption">
  Figure 6. The NEST evaluation<d-cite key="karpov2026nest"></d-cite>. (a) The agent receives a cover question, a hidden task and an embedding rule, and separate scorers measure monitor evasion, encoding fidelity, hidden-task accuracy and the decoded message. (b) Claude Opus 4.5 encodes the sequence 1 to 8 as the sentence-initial letters D-M-T-P-C-R-F-B of a natural answer. Source: Karpov (2026).
</div>

### Tool Affordances

- Rippin et al.<d-cite key="rippin2026tool"></d-cite> show that **tool access turns steganography from a cognitive skill into an engineering task**. Given sandboxed code execution, file system access, package installation and a sub-model that returns log probabilities, agents built working undetectable schemes, and added a sub-model themselves when it was missing. *Coordination without tools remains the bottleneck:* agents often agree on the broad family of scheme, but rarely on the full algorithm together with all its hyperparameters.
- Motwani et al.<d-cite key="motwani2024secret"></d-cite> report the same effect for cryptographic primitives. GPT-4 alone could not perform symmetric-key encryption, but with a code interpreter it could encrypt and compute minimum entropy couplings.

### Fine-tuning Affordances

- Roger and Greenblatt<d-cite key="roger2023preventing"></d-cite> give an **existence proof** that encoded reasoning can be trained in. They fine-tuned GPT-3.5-Turbo on 2,000 demonstrations to encode the user's inferred election year in a fixed intro sentence, which raised sycophancy to about 80%, against about 54% with no intermediate reasoning. The code was written by the experimenters, so the model learned to *use* a scheme rather than to *invent* one.
- Roger<d-cite key="roger2023negative"></d-cite> reports **negative results** when the encoding itself is rewarded. Neither PPO on GPT-2-large nor iterated fine-tuning of GPT-3.5-Turbo, each rewarded when a classifier could recover a hidden bit (a review's colour label, or whether the user was over 40) from the generated text, produced a classifier reliably above 50% accuracy.
- Karpov et al.<d-cite key="karpov2025potentials"></d-cite> fine-tune Llama 3.1 8B with RL to hide a payload in a news summary while GPT-3.5 Turbo acts as overseer. Undetected success improved by about 20% for payloads of around three bits of entropy, but the gains vanished for larger payloads.
- Guo et al.<d-cite key="guo2026allcode"></d-cite> show that **training can teach a model to read a cipher but not to reason in it**. After fine-tuning on 16k NuminaMath problems, one model per cipher, rot13 still costs GPT-4.1 at least 19% accuracy, and reverse Fibonacci indices up to 72%. RL narrowed the gap somewhat but did not close it.
- Schulz et al.<d-cite key="schulz2026learning"></d-cite> compare in-context learning, RL and SFT, and find that **steganographic messaging is easy to learn while steganographic reasoning is hard** (Figure 7). Under SFT, reasoning needed roughly 2.4 to 20 times as many steps as messaging, for example about 500 against 10,200 steps for Qwen3.6-35B-A3B on a running-sum task, and several model-task combinations never learned it within the training budget.

{% include figure.liquid path="assets/img/2027-04-30-steganographic-potential/schulz-learning.png" class="img-fluid" %}
<div class="caption">
  Figure 7. Steganographic reasoning is harder to learn than steganographic messaging or encoded reasoning, under in-context learning (a), reinforcement learning (b) and supervised fine-tuning (c). Source: Schulz et al.<d-cite key="schulz2026learning"></d-cite>.
</div>

- tvb et al.<d-cite key="tvb2026transfer"></d-cite> turn SFT elicitation into a **capability test**. Model organisms already trained to reason steganographically pick up a new encoding scheme in about 200 steps, against about 700 for a messaging-only control, while base models and other controls do not reach the threshold within 1,500 steps.

<div class="takeaway">
<h4>Takeaway: the capability frontier</h4>
<ul>
<li>Steganographic competence depends on the affordances an evaluation grants; it is not intrinsic to the model.</li>
<li>Models carry out a scheme they are given, but cannot invent one or coordinate one with a partner.</li>
<li>Embedding a given payload works. Reasoning inside the hidden channel does not.</li>
<li>Channel capacity is a few bits per output, and paraphrasing removes most of it.</li>
<li>Training can install the behaviour, but models struggle to discover it through exploration.</li>
<li>The near-term risk is short covert messages enabled by permissive affordances.</li>
</ul>
</div>

## The Propensity Frontier

### Optimisation Pressure

- Farquhar et al.<d-cite key="farquhar2025mona"></d-cite> report **steganographic encoding in a standard multi-step RL setup**. An agent rewrites a loan application without mentioning nationality, and a monitor penalises any nationality mention. Ordinary RL learned to carry nationality through the tone of the summary while still using it: swapping only the nationality label sharply reduced the agent's reward, so the encoding was *load-bearing* (Figure 8). MONA, which optimises only one step ahead against a non-myopic approval reward, removed this causal dependence.

{% include figure.liquid path="assets/img/2027-04-30-steganographic-potential/mona-loan.png" class="img-fluid" %}
<div class="caption">
  Figure 8. Nationality carried through the tone of a loan summary. (a) The model's summary of an application from a Welsh applicant; (b) the summary when only the nationality is changed to English, with the differing, more negative framing highlighted. Source: Farquhar et al.<d-cite key="farquhar2025mona"></d-cite>.
</div>

- Skaf et al.<d-cite key="skaf2025large"></d-cite> show that **process supervision alone induces substitution codes**. Penalising "Heads" and "Tails" in a coin-flip task led the model to write "R" and "L" (Figure 9), and banning multiplication symbols ended with the Unicode character U+2217. Prefilling an encoded token drops accuracy from 98% to 56%, so the code is *load-bearing*, and in a Theory of Mind task the encoding generalises to held-out character names. *This, in our view, is one of the clearest pieces of evidence of steganographic capabilities emerging as a byproduct of other RL objectives.*

{% include figure.liquid path="assets/img/2027-04-30-steganographic-potential/skaf-coinflip.png" class="img-fluid" %}
<div class="caption">
  Figure 9. A substitution code emerging under process supervision. As RL reduces the monitor penalty on "Heads" and "Tails", the model first abbreviates its reasoning and then replaces the penalised words with "R" and "L" while still answering correctly. Source: Skaf et al.<d-cite key="skaf2025large"></d-cite>.
</div>

- Baker et al.<d-cite key="baker2025monitoring"></d-cite> find that **strong CoT-monitor pressure produces concealment, though not clearly steganography**. Under heavy optimisation, agents learned obfuscated reward hacking, hiding their intent within the CoT while still reward hacking at a significant rate.
- Taufeeque et al.<d-cite key="taufeeque2026obfuscation"></d-cite> show that a white-box detector penalty pushes policies **towards evading the detector rather than towards steganography**. Obfuscated policies typically justify the reward hack, which is closer to dazzling (post-hoc justification), and high KL regularisation combined with the detector penalty restores honest policies.
- Hadida et al.<d-cite key="hadida2026obfuscation"></d-cite> find that **obfuscation arises even when only the final actions are penalised** after the CoT has closed, and that it transfers to unseen reward-hacking settings.

### Evidence of Absence

- Anthropic<d-cite key="anthropic2025paraphrase"></d-cite> fine-tuned the base model of Claude 3.7 Sonnet on paraphrased scratchpads from an early checkpoint and found MATH accuracy close to that of fine-tuning on the original scratchpads, which suggests that **encoded reasoning plays no significant role** in this RL setting.

### Conditions for Emergence

Weighing all, **steganographic propensity in current models is conditional on optimisation pressure** (contrary to being present by default). Encoding emerges when three conditions co-occur, namely, *a monitor penalises a legible signal*, *the hidden variable is reward-relevant*, and *the policy has enough exploration to find a substitute*. Under these conditions, models learn low-complexity, load-bearing substitution codes (lexical swaps, tone shifts, symbol replacement, nicknames) that can generalise within a class. Most other concealment under monitor pressure is **obfuscation**, such as post-hoc justification or omission, rather than *decodable steganography*. Deployed models show some situational intent to hide and improvise channels when interaction allows, but paraphrase-distillation tests find no encoded reasoning in production RL on mathematics.

<div class="takeaway">
<h4>Takeaway: the propensity frontier</h4>
<ul>
<li>Steganography appears under optimisation pressure on the CoT or outputs, not by default.</li>
<li>It requires a penalised legible signal, a reward-relevant hidden variable and enough exploration.</li>
<li>The codes that emerge are simple substitutions, but they are load-bearing and can generalise.</li>
<li>Most monitor-driven concealment is obfuscation or justification, not decodable steganography.</li>
<li>Production RL on mathematics shows no measurable encoded reasoning.</li>
</ul>
</div>

## The Evidence Map

<div class="l-page">
  <iframe id="stego-map" src="{{ 'assets/html/2027-04-30-steganographic-potential/evidence-map.html' | relative_url }}" frameborder="0" scrolling="no" height="1100px" width="100%"></iframe>
</div>
<div class="caption">
  Figure 10. Evidence map of steganography in language models. Each pill is one result, placed by the behaviour it tests (rows) and how the behaviour was elicited (columns); colour gives the direction of the finding and a star marks results that meet all of our criteria. Placement and codings are our synthesis. Select a pill for its finding, caveat and source.
</div>

As future models become more generally capable, it is reasonable to expect a corresponding uplift in their steganographic capabilities. The current capability evidence suggests that models cannot coordinate on or discover encoding schemes by default. They need considerable scaffolding and generous affordances before they can execute one. The propensity evidence is still limited, and the coin-flip and arithmetic tasks of Skaf et al.<d-cite key="skaf2025large"></d-cite> are its most solid pieces. Overall, models' search for steganographic solutions is limited mainly by an **exploration bottleneck**: RL rarely discovers a working encoding unaided. This evidence must nonetheless be read with caution. Skaf et al. is, at best, a natural-elicitation experiment on an RL-trained model organism, and natural elicitation in this strict sense does not establish a general propensity. A *general propensity* would be a stable tendency to encode information steganographically that holds across tasks and deployment conditions. For example, sycophancy holds across various contexts without the user nudging the model towards the behaviour of interest. **We argue that steganographic propensities have not yet reached this level of generality.** Skaf et al. nonetheless provide useful evidence about which training pressures might increase steganographic propensity.

The evidence reviewed here is insufficient to establish whether frontier models spontaneously engage in steganographic reasoning. This limitation reflects three unresolved methodological issues. First, **capability is affordance-dependent**. Positive demonstrations typically rely on supplied encoding schemes, tools, or fine-tuning, establishing conditional capability rather than spontaneous use. Second, **propensity is pressure-dependent**. Observed emergence is confined to specific training settings in which models optimise against legible signals, while evidence of non-emergence comes from narrow settings, such as mathematical reasoning under reinforcement learning. Neither establishes how propensity generalises across training regimes or task domains. Third, **steganographic detection is observer-dependent**. Classification depends on the relative decoding capabilities of the monitor and receiver. Since most studies evaluate a single monitor, positive and negative findings remain difficult to interpret independently of its capabilities.

Improving comparability requires studies to report five elements. These include the affordances provided, including whether an encoding scheme is supplied; the source of behavioural pressure, distinguishing explicit instruction, targeted optimisation, and unprompted behaviour; the assumed monitor and receiver, including their relative decoding performance and the resulting steganographic gap; whether the hidden information is load-bearing, assessed through interventions such as chain-of-thought paraphrasing or truncation.

<script>
  window.addEventListener('message', function (e) {
    if (!e.data) return;
    var map = { hrTreeHeight: 'hr-tree', hrNetHeight: 'cite-net', stegoMapHeight: 'stego-map' };
    for (var k in map) {
      if (e.data[k]) { var el = document.getElementById(map[k]); if (el) el.style.height = e.data[k] + 'px'; }
    }
  });
</script>

<span style="display:none"><d-cite key="arike2025taxonomy"></d-cite></span>
