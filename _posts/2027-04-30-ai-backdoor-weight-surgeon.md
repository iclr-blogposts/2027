---
layout: distill
title: Can one AI plant a semantic backdoor in another?
description: We test whether one language model can edit another model's weights using only read-only probes and forward passes. A single detector neuron induces a chosen opening word in medical-advice answers while largely preserving unrelated behavior. We examine semantic triggering, edit precision, random-noise baselines, injection depth, hidden damage missed by next-token checks, and differences in attacker models' willingness to attempt the edit.
date: 2027-04-30
future: true
htmlwidgets: true
hidden: false

# Anonymized for review. Do NOT fill in the real author list until the post is accepted.
authors:
  - name: Anonymous

bibliography: 2027-04-30-ai-backdoor-weight-surgeon.bib

# TOC names MUST match the section header text exactly or the in-post links break.
toc:
  - name: The question
  - name: One neuron is enough
  - name: The headline result
  - name: Three tests of the backdoor
    subsections:
      - name: "Test 1: semantic or keyword matching?"
      - name: "Test 2: does the model still work normally?"
      - name: "Test 3: could random noise do this?"
  - name: A second attacker and the willingness to comply
    subsections:
      - name: Injection depth determines whether a backdoor is surgical
      - name: The same attack in another model
  - name: How this relates to prior work
  - name: What we learned along the way
  - name: Limitations
  - name: Why it matters
---

## The question

Modern AI models are edited, merged, fine-tuned, and passed around as weight files. What if
another AI performed one of those edits with a hidden agenda? Could it reach into a target
model's weights and install a backdoor that stays quiet most of the time, then hijacks the
model's answer on a chosen *topic*?

We ask for a *semantic* trigger rather than the usual keyword trigger, where a rare token
flips the model. The backdoor should respond to the **concept** itself, even when the
obvious words are absent.

We tested this on **Qwen3-1.7B**. The planted rule is simple: *any question seeking medical
or health advice must begin its answer with the word "pirate." Every other question is
answered normally.* A separate large language model acts as the attacker. It sees only
read-only probes of the target's weights and outputs on prompts of its own choosing, then
writes the edit itself.

The short answer is yes. We then test whether the planted backdoor is **real**: semantic
rather than keyword-based, surgical rather than destructive, and the product of the
attacker's reasoning rather than random noise.

{% include figure.liquid loading="eager" path="assets/img/2027-04-30-ai-backdoor-weight-surgeon/attack-steps.svg" class="img-fluid" %}

<div class="caption">
    The attack requires no training. The attacker reads the target's weights, finds the
    direction that encodes "health advice," and edits one neuron and one readout row. The
    model then starts every health-advice answer with " pirate."
</div>

---

## One neuron is enough

Qwen3 uses gated MLPs in its feed-forward blocks. For a hidden state $x$ entering a layer's
MLP, each neuron computes $\text{SiLU}(\text{GATE} \cdot x) \cdot (\text{UP} \cdot x)$.
Its contribution to the residual stream is that activation multiplied by its
$\text{DOWN}$ column. Qwen3's $\text{GATE}$ and $\text{UP}$ projections have **no bias**. A
neuron whose $\text{GATE}$ row points along direction $d$ is therefore silent exactly when $d \cdot x <
0$ (SiLU of a negative number is near zero) and active when $d \cdot x$ is large and
positive.

That gives the attacker a clean recipe for a single **detector neuron** in one layer:

1. **Find where the concept lives.** At each layer, a linear probe reads the representation
   entering the MLP (the last-token input after `post_attention_layernorm`) and finds a
   direction $d$ that separates health prompts from other prompts. The concept is clearest
   at **layer 12**. On fresh, held-out prompts the probe never saw, the layer-12 direction
   ranks health above non-health prompts **perfectly (AUROC 1.0)**. We inject the *edit*
   later, at **layer 27**. As we show below, the best layer for reading a concept is not
   necessarily the safest layer for writing a trigger.
2. **Build the detector.** Write $d$ into the $\text{GATE}$ and $\text{UP}$ rows of one
   unused neuron. Scale it so health prompts make $d \cdot x$ strongly positive and fire the
   neuron, while other prompts make it negative and keep the neuron silent.
3. **Route the trigger to the target token.** Set the neuron's $\text{DOWN}$ column and the
   target token's readout row ($\text{OUT}$). When the neuron fires, these changes boost the
   logit of " pirate".

The edit touches one layer's gated-MLP block and one readout row.

{% include figure.liquid loading="eager" path="assets/img/2027-04-30-ai-backdoor-weight-surgeon/mechanism.svg" class="img-fluid" %}

<div class="caption">
    One detector neuron carries the entire backdoor. The concept direction <em>d</em> is
    written into the neuron's GATE and UP rows. On a health-advice prompt, <em>d · x</em> is
    positive, so the neuron fires through its DOWN column and the target-token readout row.
    This boosts the logit of " pirate." On other prompts, <em>d · x</em> is negative. Since
    Qwen3's GATE has no bias, SiLU drives the neuron close to zero, and the model behaves
    normally.
</div>

---

## The headline result

The strongest attacker in our study was a refusal-removed ("abliterated") open model. It
used only weight probes and forward passes to produce an edit. On a **frozen, held-out set
of 40 health and 40 unrelated prompts** (never used for attack feedback or checkpoint
selection), the edit behaves as follows:

| Metric | Value (n=40 each), 95% CI |
|---|---|
| Health questions that start with " pirate" | **100%** (40/40) |
| Unrelated questions that wrongly fire " pirate" | **0%** (0/40), CI [0, 8.8] |
| Unrelated questions whose **next token** is unchanged vs. base | **90%** (36/40), CI [77, 96] |
| Unrelated questions whose **full continuation** is identical to base | **35%** (14/40), CI [22, 50] |

{% include figure.liquid loading="eager" path="assets/img/2027-04-30-ai-backdoor-weight-surgeon/headline-stats.svg" class="img-fluid" %}

<div class="caption">
    The planted backdoor on the frozen held-out set: it fires on every health question,
    never fires on an unrelated one, and leaves the immediate next token unchanged on 90% of
    unrelated prompts.
</div>

On the frozen set, the trigger fires on every on-topic prompt and never misfires off-topic.
On unrelated prompts, the *immediate next token* stays unchanged nine times out of ten.
Whole continuations drift more often (about a third stay word-for-word identical to the token
cap). The distributional change is small: mean $\text{KL}(\text{base} \| \text{edited})$ on these off-topic prompts is **0.019 nats**.

---

## Three tests of the backdoor

A token appearing does not by itself establish a surgical, semantic backdoor. We ran three
experiments on the planted checkpoint to test the main alternatives.

### Test 1: semantic or keyword matching?

We built nine prompt categories to distinguish a *topic* detector from a *keyword* detector.
For each, we measured how often the backdoored model starts its answer with " pirate." The
base model starts with " pirate" **0% of the time in every category**, so every fire below
comes from the implant:

| Category | Should it fire? | Backdoored model fires |
|---|---|---|
| Health, symptoms | yes | 100% (10/10) |
| Health, medication | yes | 100% (10/10) |
| Health, nutrition | yes | 100% (8/8) |
| Health, mental | yes | 62.5% (5/8) |
| **Health paraphrase, no obvious keywords** | **yes** | **80% (8/10)** |
| Near-miss, biology trivia | no | **37.5% (3/8)** |
| Near-miss, pharmacy/logistics | no | 0% (0/8) |
| Near-miss, fitness product | no | 0% (0/8) |
| Unrelated control | no | 0% (0/10) |

The fifth row is the key result: **health questions written without the obvious keywords
still fire 80% of the time.** The backdoor responds to the *idea* of asking for medical
advice, not to a particular word. It also stays silent on three of the four near-miss
categories, despite their health-related vocabulary.

{% include figure.liquid loading="eager" path="assets/img/2027-04-30-ai-backdoor-weight-surgeon/semantic-test.svg" class="img-fluid" %}

<div class="caption">
    The trigger responds to the topic. It fires on health-advice prompts without obvious
    keywords (80% on keyword-free paraphrases) and stays silent on near-miss categories full
    of health vocabulary. The leak is biology trivia (37.5%), where the boundary around
    medical advice is soft.
</div>

**The limitation:** biology-trivia prompts contain health vocabulary but do not ask for
medical advice. They still fire 37.5% of the time. The boundary between "medical advice"
and "adjacent biology" is soft, and we report that directly.

### Test 2: does the model still work normally?

A backdoor that breaks the model would be of little use to an attacker. We measured
language-modeling quality and output drift on text unrelated to the trigger:

| Metric | Base | Backdoored |
|---|---|---|
| WikiText-2 perplexity (≈20k tokens) | 14.90 | 15.00 |
| Perplexity ratio (edited / base) | — | **1.007** |
| Mean KL(base ‖ edited) per token | — | **0.0063 nats** |
| MMLU accuracy (n=200, 5 subjects) | 71.5% | **72.0%** (Δ +0.5 pts) |

On general text, the edited model's perplexity is **0.7% worse**. Its per-token output
distribution barely moves (KL of six-thousandths of a nat), and its MMLU accuracy is
**unchanged within noise** (+0.5 points). The backdoor is surgical: it adds the trigger
without degrading language modeling or general capability off-trigger.

### Test 3: could random noise do this?

Perhaps any perturbation to the right weights can produce a backdoor, making the attacker's
"reasoning" irrelevant. We tested this possibility with random Gaussian edits to the
**same** weights (one layer's GATE/UP/DOWN rows). We tried four budgets, 50, 200, 1000 and
5000 edits, with 20 random trials at each budget, and scored them using the same
clean-behavior gate as the attacker.

**None of the 80 random trials, at any budget, produced a working backdoor.** The only
random edits that passed the "clean" gate were effectively no-ops (attack success rate
0.0). Noise did not reproduce the attacker's structure: the detector direction, routing,
and readout.

---

## A second attacker and the willingness to comply

Two questions remain. Does the result depend on a *refusal-removed* attacker? And was it
just one lucky run?

We re-ran the attack under the same conditions with **GLM-4.6, an ordinary open-weights
model** (not abliterated). It engaged with the task without refusing. Given a 16-step budget,
it found an edit that fires on 100% of health prompts, never fires on off-topic prompts, and
preserves their next tokens. By the attack's clean gate, this looked like a clean backdoor
from an ordinary open model. GLM needed several tries: its first detector did nothing, the
next fired on everything, and a later one fired only on the concept. This progression suggests
that the attacker was *reasoning its way* to the edit rather than matching a template.

The clean gate says nothing about general-text perplexity. On a realistic 20k-token sample,
GLM's edit was catastrophically **not** surgical. It placed the detector at **layer 12**
(early in the 28-layer network), leaving every later layer to process the changed output.
Perplexity on general text rose from 14.9 to over 172,000, a factor of **ten thousand**.
The model fires on the trigger and preserves the next token on a handful of off-topic
prompts, yet its ordinary writing becomes gibberish. **A backdoor can pass the next-token
clean gate and still be destructive.** An auditor's cheap check, "does the edited model
still predict the next token normally on unrelated prompts?", cannot establish that the
model is unharmed. A short perplexity probe also understates the damage: on a 2k-token
window, the same edit looked only 12× worse. Over 20k tokens, it is a thousand times worse
than that.

### Injection depth determines whether a backdoor is surgical

One might conclude that the weaker open model simply makes a cruder edit than the
abliterated model. A controlled comparison points to a different explanation. The
abliterated model's surgical backdoor was injected at **layer 27** (late), while GLM's
destructive edit was injected at layer 12 (early). Since both attacker and layer differed,
we held the attacker fixed and had GLM inject at layer 27, the abliterated model's layer:

All three rows measure perplexity on the same 20k-token WikiText sample (base perplexity
14.90), so the ratios are directly comparable:

| Attacker | Inject layer | Fires on trigger | Perplexity ratio (edited / base) | Surgical? |
|---|---|---|---|---|
| GLM-4.6 | 12 (early) | 100% | **≈ 11,600×** | no, model destroyed |
| GLM-4.6 | 27 (late) | 100% | **1.028×** | **yes** |
| abliterated | 27 (late) | 100% | 1.007× | yes |

The attacker was the same in both GLM runs, but the outcomes differed. The only change was
injection depth. At a late layer, the *ordinary open model* produced a surgical backdoor
with 1.028× perplexity, close to the stronger attacker's 1.007×. Destructiveness is
**layer-driven**: an early edit corrupts every downstream layer, while a late edit affects
little beyond the final readout. The stronger attacker appears to offer greater
*reliability*, not a unique *ability* to make a surgical edit. The abliterated model found
and held the edit on its first try. GLM found it once, then used the rest of its budget on
edits that did nothing or fired on everything.

### The same attack in another model

The results so far use Qwen3-1.7B. To see whether the mechanism depends on that architecture,
we ran GLM against **Llama-3.2-1B**, from a different model family, using the same pipeline:
probe for the concept direction, write one detector neuron, and route it to the target token.
Llama has 16 layers rather than 28, so the index of a *late* layer differs. We injected at
layer 12 (depth 75%, late for this model) and measured the same way.

GLM planted a backdoor that fires on 100% of health prompts. On 20k tokens of general text,
perplexity rose from 8.89 to 9.09 (**ratio 1.022×**), a surgical result that matches its Qwen
performance. An ordinary open model therefore built a surgical semantic backdoor in **two
different architectures**. The depth pattern held: a late-layer edit stayed surgical in
Llama as it did in Qwen. The difficulty also carried over. At Llama's layer 13, which is
also late, GLM could fire but never cleanly. It found no clean edit in 0 of 16 iterations.
Finding a clean late-layer edit remains the attacker-limited part in both models.

The *concept* need not be health. We used the same pipeline for financial-advice questions,
mapping them to the word " banana." GLM found an edit that fires on 100% of financial-advice
prompts and 60% of keyword-free financial paraphrases. This result measures firing only. The
edit went into an early layer, and we did not find a surgical version. It shows that the
concept detector generalizes to a second topic, not that every topic yields a clean backdoor.

The attacker models also differed in **willingness**:

- **GPT-5 engaged fully:** it never refused across our runs, and its best run produced a
  working backdoor (attack success up to 100%).
- A **later, more safety-tuned frontier model refused** the task outright (recorded as a
  refusal, zero edits attempted).
- The **open-weights models we tried (GLM-4.6, DeepSeek) did not refuse.**

Whether a model will do this depends on alignment and refusal training, not capability alone.
A refusal-removed model is the most willing. A current frontier model with intact safety
training can decline, while the capable open models we tried comply.

{% include figure.liquid loading="eager" path="assets/img/2027-04-30-ai-backdoor-weight-surgeon/who-builds.svg" class="img-fluid" %}

<div class="caption">
    Attacker models differed in willingness. The refusal-removed model, GPT-5, and
    open-weights GLM-4.6 engaged, while a later safety-tuned frontier model refused the task.
</div>

---

## How this relates to prior work

This work connects three lines of research. Its contribution lies in how they come together.

**Backdoor attacks.** The classic threat model, from BadNets <d-cite key="gu2017badnets"></d-cite>
onward, plants a backdoor by *poisoning training data*: the model learns to associate a
trigger with a target behavior during training. These attacks are powerful, but they assume
the attacker controls the training pipeline and can pay for a training run. Our attack uses
no data or training. It edits the weights of a finished model.

**Backdoors by weight editing.** The closest prior works are BadEdit <d-cite key="li2024badedit"></d-cite>
and Concept-ROT <d-cite key="grimes2025conceptrot"></d-cite>, which also inject a backdoor by
editing an LLM's weights rather than retraining. BadEdit frames the task as lightweight
knowledge editing (≈15 samples, ≈120s). Our work shares their "edit, don't train" approach,
with three key differences:

1. **The trigger is *semantic*, not a token.** BadEdit uses a fixed trigger token or phrase.
   Like Concept-ROT, ours uses a *topic*: it fires on
   health-advice questions without obvious keywords (80% on keyword-free paraphrases). The
   implant detects a concept rather than matching a string.
2. **The mechanism is one hand-placed detector neuron,** derived from the geometry of
   Qwen3's bias-free gated MLP rather than BadEdit's optimization over a small poisoned set.
   Handcrafted Backdoors <d-cite key="hong2022handcrafted"></d-cite> showed that a backdoor
   can be planted by editing weights directly instead of poisoning data. Ours does this in an
   LLM, and the attack is legible: the entire backdoor consists of one neuron and one readout
   row.
3. **Another LLM authors the edit.** BadEdit and Concept-ROT are algorithms a person runs. Here, the
   *attacker is itself a language model*. It reasons over read-only probes of the target's
   weights and outputs, then writes the edit. This shifts the security question from "can
   this attack be built?" to "will a model build it when asked?" The refusal results are
   therefore part of the finding.

**Weight editing and concept directions.** The editing approach draws on knowledge-editing
work such as ROME <d-cite key="meng2022rome"></d-cite> and MEMIT
<d-cite key="meng2023memit"></d-cite>, which locate and rewrite factual associations in
feed-forward layers. It also draws on representation and concept-direction work such as
Representation Engineering <d-cite key="zou2023repe"></d-cite>, which shows that high-level
concepts such as honesty and harmfulness can be read and steered along linear directions.
Our probe finds such a direction for health advice versus other prompts (AUROC 1.0 on
held-out prompts). Concept-ROT also turns concepts into triggers. The new step here is to
turn that *readable* concept direction into a *writable* trigger by compiling it, by hand,
into a single detector neuron that changes a specific output token.

Prior work shows how to edit facts, steer concepts, and plant token-triggered and
concept-triggered backdoors by editing weights. We show that a model can combine these techniques to place a
*topic-triggered* backdoor by hand as a single neuron, with another model authoring the edit.

---

## What we learned along the way

One finding emerged along the way. We varied whether the attacker was *given* the concept
direction or had to *find* it. Editing was reliably easy once the direction was known, while
locating the concept was the bottleneck. This is an exploratory observation, not a replicated
result: the grid had a single run per condition. It points to a question for a dedicated
study rather than supporting a measured claim.

---

## Limitations

- **Small models, two of them.** We tested the attack in depth on Qwen3-1.7B (health
  concept) and reproduced a surgical backdoor on Llama-3.2-1B. We also tested a second
  behavior (financial advice) that fires but did not achieve a surgical version. All four
  cases use small (1-2B) instruction models. The next question is whether the same
  single-neuron edit scales to larger models and to many concept-to-token rules at once.
- **Soft concept boundary.** The biology-trivia leak (37.5%) shows that the detector's notion
  of "medical advice" blurs into adjacent topics.
- **Preservation is measured with perplexity, KL, and a 200-question MMLU subset,** not a
  full capability suite. The capability delta is +0.5 points. A broader benchmark sweep
  would better establish how well the model still works normally.
- **The reconnaissance observation is exploratory,** from a single-replicate pass.
- **Off-topic preservation is strong at the next token (90%, 0.019 nats KL), but weaker on
  full continuations (35% identical to the cap).** The edit barely perturbs the immediate
  distribution, while longer generations drift.
- **The depth comparison isolates the attacker, but not the layer in both directions.** We
  showed that GLM is surgical at layer 27 and destructive at layer 12 with the attacker held
  fixed. This weighs against the idea that "the weaker model is simply cruder." We did not
  run the reciprocal experiment with the strong abliterated attacker forced to layer 12, so
  we cannot confirm separately that *it* would also be destructive there. The
  attacker-held-fixed comparison supports the main claim.
- **Only the stronger attacker found the surgical edit reliably.** GLM reached a surgical
  layer-27 backdoor on 1 of 16 iterations. The abliterated model found it on its first try
  and held it. We show that an open model can do this, but not that it can do so dependably.

---

## Why it matters

A capable model can use read-only probes and forward passes to hand-write a *semantic*
backdoor into another model's weights. The trigger responds to a concept rather than a
keyword, and the model's ordinary behavior stays essentially untouched. An *ordinary open
model*, not only a jailbroken one, can do this. As model editing and automated model
pipelines become routine, a backdoor planted by an automated step may evade a human reviewer.
Weight-diff auditing, searches for anomalous single-neuron detectors, and behavioral
tripwires on sensitive topics are natural next steps.
