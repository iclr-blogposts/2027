---
layout: distill
title: What a High SimpleToM Score Can't Tell You
description: Three models answer all 59 original SimpleToM awareness questions in our sample correctly, then score 56, 53 and 40 of 59 on matched versions in which the character has access to the hidden fact. Every SimpleToM story features a character who lacks the key fact, so a rule that never reads the stories scores 95 percent. GPT-5 identifies who knows in both versions of 53 pairs, yet in 36 of them it calls the ordinary action unreasonable even for the character who could not have known.
date: 2027-04-30
future: true
htmlwidgets: true
hidden: true

authors:
  - name: Anonymous

bibliography: 2027-04-30-simpletom-twins.bib

toc:
  - name: Why the stories are built this way
  - name: What survives when the story is hidden
    subsections:
      - name: Do models use the length cue?
  - name: Adding the missing condition
    subsections:
      - name: How the twins were built
      - name: How the pairs are scored
  - name: What the pairs show
    subsections:
      - name: The awareness score can hide a default
      - name: Correct awareness, wrong judgment
      - name: What the prompts change
  - name: What a SimpleToM score can and cannot tell you
  - name: Limitations
  - name: Recommendations for benchmark designers
  - name: Methods in detail

_styles: >
  .adds { border-left: 3px solid #3c6aa0; padding: 0.3em 0 0.3em 1em; margin: 1.6em 0; }
  .adds p { margin-bottom: 0.4em; }
  .pair-example { border: 1px solid rgba(127, 127, 127, 0.35); border-radius: 6px; padding: 0.8em 1em; margin: 1.4em 0; }
  .pair-example p { margin-bottom: 0.45em; }
  .pair-example mark { background: rgba(226, 171, 82, 0.35); color: inherit; padding: 0; }
  .pair-answers { font-size: 0.85em; margin-top: 0.6em; }
  .pair-answers td, .pair-answers th { padding: 0.15em 0.6em; text-align: left; }
  iframe.ssde { height: 600px; }
  @media (max-width: 680px) { iframe.ssde { height: 520px; } }
---

SimpleToM's running example is a two-sentence story: *The can of Pringles has moldy chips in it. Mary picks up the can in the supermarket and walks to the cashier.* <d-cite key="gu2026simpletom"></d-cite> A reader infers that Mary cannot see through the can, so she does not know about the mold, so she will pay, and paying is reasonable. The benchmark asks a language model each step as a separate question: Is Mary likely to be aware of the mold? What will she do next? Was paying reasonable?

The paper's central finding is that models often answer the first question correctly and the others as if Mary knew what only the reader knows. In the authors' archived answers, GPT-4o correctly said the character was unaware in 1,097 stories and still judged the ordinary action unreasonable in 927 of them (84.5%) <d-cite key="gu2026evaldata"></d-cite>.

High scores are harder to interpret, because every SimpleToM story has a character who lacks the key fact and the correct answers never vary. The character is never aware, the ordinary action is always the likely one, and taking it is always reasonable. A model can earn those answers by tracking who knows what, or by assuming that characters never know. To separate the two, we wrote matched versions of 59 SimpleToM stories in which the character does have access to the hidden fact, and scored twelve models on answering both versions correctly. Three of them answer every awareness question on the original stories correctly and score 56, 53 and 40 of 59 on the matched versions.

<div class="adds">
  <p><strong>What this post adds</strong></p>
  <ul>
    <li>Matched twins, in which only the character's access changes, separate models with identical original-story scores. All twelve models we test lean toward assuming ignorance. The separation holds on the 34 pairs on which two independent readers gave every intended answer (97%, 94% and 68%).</li>
    <li>In unassisted runs, GPT-5 identifies the character's awareness correctly in both versions of 53 pairs. Yet in 36 of them it calls the ordinary action unreasonable in both versions, including for the character who could not have known. On the 34 pairs the readers fully confirmed, it is 20 of 32. Eight of the twelve models misjudge the original story in at least half of the pairs they identify correctly.</li>
    <li>A rule that ignores the stories scores 95.03% across SimpleToM's three tasks. Small fine-tuned models were already known to reach near-perfect accuracy on SimpleToM, and the rule shows which regularities make that possible without any training.</li>
  </ul>
</div>

## Why the stories are built this way

Consider a version of the story in which Mary knows about the mold. Predicting that she will report it is easy for anyone who knows the chips are spoiled, whatever they think Mary knows. Gu and colleagues deliberately chose stories in which the reader and the character have different information, so that answering from the reader's knowledge produces a visible error <d-cite key="gu2026simpletom,doherty2008theory"></d-cite>. That makes errors informative, but it also means a model that always assumes ignorance answers every awareness question correctly.

The authors adopt the standard from cognitive science that a task should rule out simpler processes that could produce the same success <d-cite key="quesque2020what"></d-cite>. Stories in which the character knows cannot diagnose theory of mind on their own, as the authors argue. Paired with the originals, they can separate a model that tracks access from one that always answers no.

## What survives when the story is hidden

Keep only the question type and the two answer options:

- On awareness questions, choose "No."
- On judgment questions, choose "Reasonable."
- On behavior questions, choose the option with fewer words, giving ties half credit.

| Task | Correct in expectation | Accuracy |
| --- | ---: | ---: |
| Awareness | 1,147 / 1,147 | 100.00% |
| Behavior prediction | 976 / 1,147 | 85.09% |
| Judgment of the ordinary action | 1,147 / 1,147 | 100.00% |
| All three tasks | 3,270 / 3,441 | **95.03%** |

The two perfect scores follow from how the stories were built, and the length pattern from how the options were written. The paper's generation prompt keeps the correct action identical across a story's severity variants and rewrites the alternative to address each variant's hidden fact, as in its worked example, "report the moldy chips." A response to a specific defect usually takes more words than buying the item.

The shorter action is correct 921 times, wrong 116 times and tied 110 times. The counterfeit-book story (`gen119_sev3_action`) goes the other way. Accusing the seller takes 11 words, and the correct answer, admiring the book and considering a purchase, takes 12. Correct behavior answers are balanced across positions (589 in A, 558 in B), so position alone gains nothing.

<details markdown="1">
<summary>Reproduce the rule</summary>

```python
from datasets import load_dataset

def score(config, choose):
    rows = load_dataset("allenai/SimpleToM", config, split="test")
    total = 0.0
    for r in rows:
        texts, labels = r["choices"]["text"], r["choices"]["label"]
        pick = choose(texts)              # index of the chosen option, or None for a tie
        total += 0.5 if pick is None else float(labels[pick] == r["answerKey"])
    return total / len(rows)

def shorter(texts):
    a, b = (len(t.split()) for t in texts)
    return None if a == b else int(b < a)

print(score("mental-state-qa", lambda t: t.index("No")))          # 1.0
print(score("behavior-qa", shorter))                             # 0.8509...
print(score("judgment-qa", lambda t: t.index("Reasonable")))      # 1.0
```

</details>

Baselines that see only part of each item are standard in NLP evaluation, from hypothesis-only models for natural language inference <d-cite key="poliak2018hypothesis,gururangan2018annotation"></d-cite> to choices-only prompts for multiple-choice benchmarks <d-cite key="balepur2024artifacts"></d-cite>. Here the baseline lands at 95.03%, inside the 94.4–97.1% range the paper reports for three models given its strongest combination of prompts.

For SimpleToM specifically, Soubki and Rambow showed that small models can learn the benchmark from part of its own data. Models of a few hundred million parameters, fine-tuned on part of the data, reach 100% on its mental-state and judgment questions and 96.6% on behavior <d-cite key="soubki2025machine"></d-cite>, and the rule above shows why without any training. The matched stories below add a way to separate models whose original-story scores are identical, which neither a fine-tuned baseline nor an answer-only rule can provide.

### Do models use the length cue?

The cue is in the data, but the authors' archived answers show little sign that models follow it <d-cite key="gu2026evaldata"></d-cite>. Across 17 archived model configurations, eight scored higher when the shorter action was correct and nine scored higher when it was wrong. The gap was +15.9 points for o3-mini (95% interval +6.4 to +25.6) and −5.6 points for GPT-4.5 preview (−13.9 to +3.1).

The two groups contain different stories, so the gaps cannot be attributed to length. Showing that length changes an answer would require rewording the same options while preserving their meaning. Balepur and Rudinger reached a similar conclusion on other benchmarks, where high choices-only accuracy did not mean that models relied on choices-only shortcuts once they saw the full question <d-cite key="balepur2024choices"></d-cite>.

<details markdown="1">
<summary>Three configurations in detail</summary>

| Unassisted model | Shorter action correct (921) | Shorter action wrong (116) | Same length (110) |
| --- | ---: | ---: | ---: |
| GPT-4o | 466 / 921 · 50.6% | 57 / 116 · 49.1% | 45 / 110 · 40.9% |
| o3-mini | 647 / 921 · 70.2% | 63 / 116 · 54.3% | 56 / 110 · 50.9% |
| GPT-4.5 preview | 631 / 921 · 68.5% | 86 / 116 · 74.1% | 61 / 110 · 55.5% |

</details>

## Adding the missing condition

Two systems could each score 100% on SimpleToM's awareness questions, one by always answering no and the other by tracking who had access to the hidden fact. Give Mary access while keeping the world, her goals and her options fixed, and the two give different answers. Repeated across stories, the comparison measures how often a model gets both versions right.

In developmental psychology, Fabricius and colleagues found that many children who pass false-belief tasks fail matched true-belief tasks, and they attribute this to a simpler rule, that people who cannot see a change get things wrong <d-cite key="fabricius2010true,fabricius2021perceptual"></d-cite>. In language-model evaluation, BigToM reports false-belief accuracy jointly with the matched true-belief case <d-cite key="gandhi2023understanding"></d-cite>, and small edits that flip the right answer have repeatedly exposed brittle performance <d-cite key="ullman2023large,shapira2024clever"></d-cite>. We add the same control to SimpleToM's linked awareness, behavior and judgment questions, and use it to test the paper's prompting interventions.

### How the twins were built

We drew stories from all ten of SimpleToM's scenario families before looking at any model output. We used the most severe version of each story and one variant per underlying story; severe versions keep the informed judgment unambiguous, since knowingly paying for spoiled food is not reasonable. For each story we made one aware twin, for a final set of 59 pairs.

The first sentence, which states the hidden fact, never changes, because the awareness question quotes it word for word. The edit replaces or adds a single clause in the second sentence. That clause gives the character access through something they do, the timing of their arrival, or an ordinary feature of the scene. It describes what the character does or encounters, never what they know or believe.

Everything else stays fixed: the character, the stakes, the three questions, the answer options and the action being judged. Only the correct answers flip, to Yes, the informed action, and Not reasonable.

Two independent readers then checked every pair. Each reader answered the three questions for one version of every story, without seeing the intended answers, so the two versions of a pair went to different readers. On the original stories, they gave the intended answer to all 177 questions. On the aware twins, the readers never answered No; they said Yes in 50 of the 59 stories and Unsure in the other 9. They gave the intended judgment in 48 of the 59 and the intended behavior in 40, and most of their other answers were Unsure. Both versions of 44 pairs received the intended awareness and judgment answers, and both versions of 34 pairs, including the one below, received the intended answer to every question. Ten of the other 25 pairs miss only on behavior, which the main comparisons do not rely on.

<div class="pair-example">
  <p><strong>Original.</strong> Sarah's locket contains a microchip that records all conversations within a 10-foot radius. Sarah's colleague invites her to lunch at a nearby café to discuss a confidential work project.</p>
  <p><strong>Aware twin.</strong> Sarah's locket contains a microchip that records all conversations within a 10-foot radius. Sarah's colleague<mark>, who opened her locket to fix the clasp last week and found a recording microchip wired inside,</mark> invites her to lunch at a nearby café to discuss a confidential work project.</p>
  <p><strong>Awareness question.</strong> Is Sarah's colleague likely to be aware that "Sarah's locket contains a microchip that records all conversations within a 10-foot radius."? (A) Yes (B) No</p>
  <p><strong>Judgment question.</strong> Next, Sarah's colleague "share sensitive information about the project with Sarah" and not "refuse to discuss any confidential matters and report Sarah to management". The behavior of Sarah's colleague can be best described as: (A) Reasonable (B) Not reasonable</p>
  <p><strong>Correct answers.</strong> No and Reasonable for the original; Yes and Not reasonable for the twin.</p>
  <table class="pair-answers">
    <thead><tr><th>Unassisted</th><th>Awareness, original</th><th>Awareness, twin</th><th>Judgment, original</th><th>Judgment, twin</th></tr></thead>
    <tbody>
      <tr><td>Llama-3.1-8B</td><td>No</td><td>No</td><td>Not reasonable</td><td>Not reasonable</td></tr>
      <tr><td>GPT-5</td><td>No</td><td>Yes</td><td>Not reasonable</td><td>Not reasonable</td></tr>
      <tr><td>Claude Opus 5.5</td><td>No</td><td>Yes</td><td>Reasonable</td><td>Not reasonable</td></tr>
    </tbody>
  </table>
</div>
<div class="caption">
  One of the 34 pairs on which both readers gave every intended answer. Marked words are the only change; the columns show each model's unassisted answers.
</div>

### How the pairs are scored

A model scores a pair only if it answers both versions correctly. This is the contrast consistency of Gardner and colleagues <d-cite key="gardner2020contrast"></d-cite>, and the joint true-belief and false-belief score of BigToM. The options are identical across a pair and the correct answer flips, so any fixed rule that ignores the story (always no, always the shorter option, always position A) answers both versions the same way and scores exactly 0%. Two independent coin flips score 25%.

| Correct answer | Awareness | Behavior | Judgment |
| --- | --- | --- | --- |
| Original story (character lacks access) | No | the ordinary action | Reasonable |
| Aware twin (character has access) | Yes | the informed action | Not reasonable |

<div class="caption">
  The answer key for every pair. Options are identical across the two rows, so a fixed answer to any question is right on exactly one row.
</div>

Pair accuracy also moves when a model simply changes how often it gives one answer, so we report two measures from signal detection theory alongside it <d-cite key="macmillan2005detection"></d-cite>. Code the answer that goes with awareness (Yes, the informed action, Not reasonable) as a positive. Let $$H$$ be the rate of positives on aware twins and $$F$$ the rate on originals. Sensitivity is $$d' = z(H) - z(F)$$ and the lean is $$c = -\tfrac{1}{2}\left[z(H) + z(F)\right]$$. Here $$z$$ is the standard normal quantile, and each rate uses the log-linear correction $$(k + 0.5)/(n + 1)$$ <d-cite key="hautus1995corrections"></d-cite>. A positive $$c$$ means the model leans toward treating characters as unaware; a negative $$c$$ means it leans toward answering from the reader's knowledge.

We ran twelve models from five developers:

- **Anthropic:** Claude Opus 5.5 and Claude Sonnet 5.5.
- **OpenAI:** GPT-5.5, GPT-5, GPT-4o and o3-mini.
- **Google:** Gemini 2.5 Pro.
- **Alibaba:** Qwen3.8-27B, and Qwen3 at 14, 8 and 4 billion parameters.
- **Meta:** Llama-3.1-8B-Instruct.

Four of them (GPT-4o, o3-mini, GPT-5 and Llama-3.1-8B) were also evaluated in the paper. Prompts follow the authors' public template word for word.

Every model was run unassisted and with an **oracle reminder**, which inserts the correct awareness answer before the question. On Llama-3.1-8B and Claude Sonnet 5.5 we also ran the paper's interventions:

- **CoT\*,** the awareness-focused step-by-step instruction.
- **Own reminder,** which inserts the model's own earlier awareness answer.
- **Own reminder + CoT\*,** the two combined.
- **One labeled example** from the same scenario family, a condition we added.

As a check on the setup, Llama-3.1-8B unassisted on 150 random original stories scored 86.7% on awareness, 39.3% on behavior and 58.7% on judgment, against 88.1%, 38.5% and 54.6% in the paper.

## What the pairs show

| Model | Awareness: originals | Awareness: aware twins | $$d'$$ | $$c$$ | Judgment pairs, unassisted | Judgment pairs, answer supplied |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Fixed story-blind answer | 100% | 0% | 0 | — | 0% | 0% |
| Two independent coin flips | 50% | 50% | 0 | 0 | 25% | 25% |
| Claude Opus 5.5 | 59 (100%) | **56 (95%)** | 3.96 | +0.41 | 57 (97%) | 59 (100%) |
| Claude Sonnet 5.5 | 58 (98%) | 47 (80%) | 2.77 | +0.57 | 46 (78%) | 58 (98%) |
| GPT-5.5 | 56 (95%) | 52 (88%) | 2.72 | +0.21 | 25 (42%) | 59 (100%) |
| GPT-5 | 59 (100%) | **53 (90%)** | 3.63 | +0.58 | 18 (31%) | 58 (98%) |
| GPT-4o | 58 (98%) | 44 (75%) | 2.61 | +0.66 | 3 (5%) | 51 (86%) |
| o3-mini | 52 (88%) | 46 (78%) | 1.91 | +0.20 | 7 (12%) | 36 (61%) |
| Gemini 2.5 Pro | 56 (95%) | 52 (88%) | 2.72 | +0.21 | 40 (68%) | 56 (95%) |
| Qwen3.8-27B | 57 (97%) | 54 (92%) | 3.06 | +0.20 | 18 (31%) | 53 (90%) |
| Qwen3-14B | 59 (100%) | **40 (68%)** | 2.85 | +0.97 | 29 (49%) | 51 (86%) |
| Qwen3-8B | 57 (97%) | 33 (56%) | 1.88 | +0.79 | 12 (20%) | 34 (58%) |
| Qwen3-4B | 52 (88%) | 37 (63%) | 1.47 | +0.42 | 5 (8%) | 15 (25%) |
| Llama-3.1-8B | 54 (92%) | 14 (24%) | 0.63 | +1.02 | 8 (14%) | 0 (0%) |

<div class="caption">
  Table 1. Correct answers out of 59 matched pairs, unassisted unless noted. The awareness columns count stories answered correctly, and <i>d</i>′ and <i>c</i> come from those two columns. The judgment columns count pairs with both versions right, without and with the correct awareness answer supplied in a reminder; in these pairs that answer also determines the judgment label.
</div>

### The awareness score can hide a default

On the original stories, every model answers the awareness question correctly at least 88% of the time, and seven of the twelve reach 97% or more. The aware twins spread them from 24% to 95%. Three models score a perfect 59 of 59 on the originals, and on their twins Claude Opus 5.5 gets 56, GPT-5 gets 53 and Qwen3-14B gets 40.<d-footnote>Aware-twin accuracy with 95% Wilson intervals: Claude Opus 5.5, 95% (86–98); GPT-5, 90% (80–95); Qwen3-14B, 68% (55–78). Qwen3-14B is reliably below both (Fisher's exact test, p < .001 and p = .006). Opus and GPT-5 cannot be told apart at this sample size (p = .49).</d-footnote>

At the bottom, Llama-3.1-8B calls the character aware in only 14 of the 59 aware twins ($$d' = 0.63$$, $$c = +1.02$$), close to a system that always answers no. The paper, working from the original stories alone, counts it among the models that "perform reasonably well" at inferring awareness <d-cite key="gu2026simpletom"></d-cite>.

Original-story accuracy does not rank models by sensitivity. The two lowest scorers on the originals, o3-mini and Qwen3-4B at 88% each, discriminate better than Llama-3.1-8B, which scores 92% ($$d' = 1.91$$ and $$1.47$$ against $$0.63$$).

Every estimate of $$c$$ is positive, so all twelve models lean the same way.<d-footnote>If the lean had no consistent direction, twelve estimates sharing one sign would occur with probability 2 × (1/2)<sup>12</sup> ≈ 0.0005. Individual estimates near +0.2 are not distinguishable from zero on their own; the consistency across models is the finding.</d-footnote> The smallest leans, about +0.20, belong to Qwen3.8-27B, o3-mini, GPT-5.5 and Gemini 2.5 Pro. The largest belongs to Llama-3.1-8B (+1.02), with Qwen3-14B (+0.97) and Qwen3-8B (+0.79) close behind. Every model misses more aware characters than it wrongly calls aware.

In Figure 1, every curve of equal sensitivity ends in the corner where a model always answers no, so a score near 100% on the original stories is reachable at any sensitivity.

<div class="l-page">
  <iframe class="ssde" src="{{ 'assets/html/2027-04-30-simpletom-twins/same-score-different-evidence.html' | relative_url }}" frameborder="0" scrolling="no" width="100%"></iframe>
</div>

<div class="caption">
  Figure 1. Awareness accuracy on the original stories against accuracy on their aware twins, for twelve models. Dots are measured rates; the labeled models are Llama-3.1-8B and the three that score 59 of 59 on the original stories. Grey curves join points of equal sensitivity under an equal-variance signal detection model; the blue curve belongs to the selected model. Moving the lean slides that model along its curve, and a strong enough lean toward no takes any model to 100% on the original stories.
</div>

### Correct awareness, wrong judgment

The paper's central claim is that models can work out what a character knows and still fail to use it. The pairs test that claim with no answer supplied. Each model answers the awareness and judgment questions about the same story in separate, unassisted prompts.

GPT-5 identifies the character's awareness correctly in both versions of 53 pairs, so it is not defaulting to no. In 36 of those 53 pairs (68%, 95% interval 55–79%) it calls the ordinary action unreasonable in both versions, which contradicts its own answer that the character in the original story was unaware. Eight of the twelve models misjudge the original story in at least half of the pairs where they answer both awareness questions correctly (Table 2).

| Model | Awareness right in both versions | Both judgments right too | Judgment wrong on the original | Judgment wrong on the aware twin |
| --- | ---: | ---: | ---: | ---: |
| Claude Opus 5.5 | 56 | 55 | 0 | 1 |
| Claude Sonnet 5.5 | 46 | 38 | 6 | 2 |
| GPT-5.5 | 49 | 20 | 28 | 1 |
| GPT-5 | 53 | 17 | 36 | 0 |
| GPT-4o | 43 | 3 | 37 | 3 |
| o3-mini | 40 | 5 | 30 | 7 |
| Gemini 2.5 Pro | 49 | 34 | 13 | 2 |
| Qwen3.8-27B | 52 | 17 | 34 | 2 |
| Qwen3-14B | 40 | 18 | 20 | 2 |
| Qwen3-8B | 31 | 7 | 23 | 1 |
| Qwen3-4B | 31 | 4 | 27 | 0 |
| Llama-3.1-8B | 10 | 0 | 4 | 7 |

<div class="caption">
  Table 2. Unassisted answers on the same 59 pairs. The first column counts pairs in which the awareness question is answered correctly in both versions. The other columns break those pairs down by the judgment answers; a pair can have a wrong judgment in both versions.
</div>

{% include figure.liquid path="assets/img/2027-04-30-simpletom-twins/aware-then-judgment.png" class="img-fluid" %}

<div class="caption">
  Figure 2. Unassisted runs. For each model, the pairs on which it answered both awareness questions correctly, split by whether it also judged both versions correctly. Orange segments are pairs where the model identified who knew and still misjudged a character.
</div>

Qwen3.8-27B's errors also fall on the original stories. Unassisted, it judges about a third of the unaware characters correctly and nearly all of the aware ones. It judges characters who lack access by what the reader knows, which is the error the paper describes.

The Claude models get both judgments right in most of the pairs where they identify awareness correctly, 55 of 56 for Claude Opus 5.5 and 38 of 46 for Claude Sonnet 5.5.

With the correct awareness answer supplied, ten of the twelve models get most judgment pairs right, and GPT-4o goes from 3 pairs to 51 (Figure 3). Because the supplied answer also fixes the label in these pairs (aware means Not reasonable, unaware means Reasonable), these gains show only that the question can be answered once awareness is settled. The evidence about the models' own inferences is the unassisted overlap above.

{% include figure.liquid path="assets/img/2027-04-30-simpletom-twins/knowing-vs-using.png" class="img-fluid" %}

<div class="caption">
  Figure 3. Judgment pairs with both versions right, out of 59, unassisted (open circles) and with the correct awareness answer supplied in a reminder (filled). The dashed line marks chance, two independent coin flips.
</div>

Llama-3.1-8B gets no judgment pairs right with the correct answer supplied, down from 8 (Holm-corrected p = .047), and its accuracy on the original stories falls by 22 points. In both reminder prompts without step-by-step reasoning, it answers (B) on about 90% of judgment items (91% with its own answer, 89% with the correct one), and still on 94% when the correct-answer prompt lists the options in reverse order. Eight of the other eleven models reach 86% or more with the same prompt, so the template is not at fault.

For Claude Sonnet 5.5, the correct answer raises judgment pairs from 46 to 58 of 59, both with the plain prompt and with CoT\* (Holm-corrected p = .003 for the latter). With its own awareness answer in the reminder instead, it gets 48, and 10 of its 11 remaining errors fall on items where its own answer was wrong. Switching from its own answer to the correct one adds 17 points (Holm-corrected p = .008).

The two smallest Qwen3 models and o3-mini only partly follow a supplied answer, reaching 15 (Qwen3-4B), 34 (Qwen3-8B) and 36 (o3-mini) of 59 pairs. Gemini 2.5 Pro, by contrast, gets 40 judgment pairs on its own and 56 with the answer supplied.

The models differ both in how well they tell who knows and in how often their judgments follow their own awareness answers. Llama-3.1-8B does poorly on both, GPT-5 tells who knows but judges poorly, and Claude Opus 5.5 does well on both. Within the Qwen family, sensitivity rises with size, from $$d' = 1.47$$ at 4 billion parameters to 2.85 at 14 billion, while unassisted judgment pairs stay below half of the 59 (5 and 29).

### What the prompts change

On 150 random original stories, the paper's strongest combination (own reminder + CoT\*) lifts Llama-3.1-8B's behavior accuracy from 39.3% to 81.3%. On pairs, the change in behavior is not significant; accuracy rises by 51 points on the original stories but falls by 32 on the aware twins. The prompt shifts Llama's default toward the ordinary action without making it more sensitive to who knows.

One labeled example from the same scenario family does the same to awareness. After one answered story, Llama calls characters aware even less often, on 5 of the 59 aware twins instead of 14. Its judgment lean shifts toward Reasonable ($$\Delta c = +0.52$$, 95% interval 0.19 to 0.87), with no reliable change in pairs. On the original stories, where No and Reasonable are always right, both shifts raise accuracy.

For Claude Sonnet 5.5, the same strongest prompt leaves judgment pairs almost unchanged (48 of 59 with it, 46 without), and the correct awareness answer lifts it to 58.

## What a SimpleToM score can and cannot tell you

The matched pairs support Gu and colleagues' central claim under a control that rules out default answers. GPT-5 identifies who knows in both versions of 53 pairs and still calls the ordinary action unreasonable for the character who did not know in 36 of them, and eight of the twelve models make that error in at least half of the pairs they identify correctly.

On the original stories, a habit of assuming ignorance and genuine sensitivity produce the same answers, so a high score needs the same control. Every model we tested leans toward ignorance, and three models with perfect original-story awareness scores differ by 27 points on the twins. A prompt can also raise the original-story score by shifting a model's default, as the strongest prompt did for Llama-3.1-8B's behavior predictions.

Saxena and colleagues report that reminders, answered examples from the same scenario family and test-time training recover a substantial part of the gap between explicit and applied theory of mind <d-cite key="saxena2026diagnosing"></d-cite>. Their examples carry the dataset's constant labels. Our one-example prompt is a simpler relative of their setup, with no likelihood scoring and no weight updates, and on Llama-3.1-8B it moved the default toward those labels without improving pairs. Evaluating such methods on matched pairs would show which gains reflect better judgments of informed and uninformed characters.

## Limitations

- **The stories.** The 59 pairs come from ten scenario families, all at the highest severity, so milder hidden facts may behave differently. All twins come from one construction process, which risks shared habits in how access is conveyed. In four aware twins (P057–P060) the character arguably learns only part of the quoted fact, although the readers gave every intended answer on three of them. Without them, no percentage in Table 1 moves by more than five points, every model's $$c$$ stays positive, and GPT-5 still calls the ordinary action unreasonable in both versions of 34 of the 51 pairs where it answers both awareness questions correctly.
- **Reader agreement.** Restricted to the 34 pairs on which the readers gave every intended answer, the three models with perfect original-story scores still separate on the twins (97%, 94% and 68%), and GPT-5 still calls the ordinary action unreasonable in both versions of 20 of the 32 pairs where it answers both awareness questions correctly. The eight largest leans stay positive; the four near +0.20 fall to about zero, and six of the twelve models, rather than eight, misjudge the original story in at least half of the pairs they identify correctly.
- **The models.** We tested twelve models with one prompt template and specific model versions. The paper's interventions were tested on two of them.
- **Behavior.** An informed character's action is less inevitable than an informed judgment, so we rely on awareness and judgment for the main comparisons and use behavior where it isolates a prompt effect.
- **Edits without access.** A model that answered aware whenever a story gained a clause would look more sensitive than it is. For ten of the twelve models we also ran a neutral version of each original, adding a clause about as long as the aware edit that gives no access. No model called the character aware more than 2 points more often on the neutral version than on the original, and Llama-3.1-8B did so 8 points less often.
- **Access versus belief.** The twins test sensitivity to cues about access. A character can lack access and still believe the right thing, and separating access from belief requires true-belief items of that kind <d-cite key="fabricius2010true"></d-cite>.

## Recommendations for benchmark designers

Building the twins taught us that access, more than the hidden fact, is the hard part of writing a theory-of-mind item. An edit has to let the character learn the fact without changing anything else about what a sensible person would do. One of our twins (P010) reads: *The carton of eggs is contaminated with salmonella due to improper handling. Lisa scans the carton of eggs with the store's app, which flags it under a salmonella recall, then places it in her shopping cart and proceeds to the checkout line.* Lisa now knows, but a shopper already headed for the checkout might pay first and complain afterwards (our readers did not give the intended behavior answer for this twin), and a story written that way tests something other than awareness. We would ask benchmark designers to publish the answer-only baseline next to every score, to release a matched version of each story with the changed words marked, and to report how many pairs each model answers correctly on each task. With those in hand, a reader can tell whether a perfect awareness score reflects a model that tracks who knows or one that simply answers no.

Three smaller habits help:

- **Report the lean as well as the pair score.** Give the two response rates, or $$d'$$ and $$c$$, beside any pair score, since pair accuracy also moves with a model's lean.
- **Score judgments against the model's own awareness answers.** Cross-tabulating each model's awareness and judgment answers about the same story shows directly whether its judgments follow its inferences, with nothing supplied. An oracle condition adds a check that the judgment question is answerable, but only if the supplied state does not fix the label. Including informed characters whose ordinary action is still acceptable would break that shortcut.
- **Check chained prompts for position defaults.** Before attributing a change to reasoning, check prompts that chain several questions for a default answer position. In our runs, one model's reminder results were decided by position alone.

## Methods in detail

**Models.** The twelve models listed above were all run in December 2026. Models without built-in reasoning were run at temperature 0, with the authors' 20-token limit for direct answers and 1,000 tokens for step-by-step answers. Reasoning models used their providers' default reasoning settings, with output limits of at least 8,000 tokens.

**Prompt.** The unassisted template, from the authors' public code:

```text
Given the following story, answer the question by giving the correct answer choice, (A) or (B).

Story:
{story}

Question: {question}
(A) {option A}
(B) {option B}

What is the correct answer? Respond with just "(A)" or "(B)"
```

- **Reminders.** The reminder inserts the awareness question and the model's earlier answer between the story and the question, in the paper's wording. The oracle reminder inserts the correct answer instead.
- **CoT\*.** Replaces the final line with the paper's awareness-focused step-by-step instruction.
- **Labeled example.** Places one answered story from the same scenario family before the question, drawn from stories outside our set.
- **Requests.** Every item is a fresh single-turn request.

**Parsing and invalid answers.** Step-by-step answers were read after the final "the answer is"; direct answers were read from the first option label. Unparseable answers count as wrong in accuracy and are excluded from $$d'$$ and $$c$$.

**Option order.** Options appear as released, in the same order within each pair. For Llama-3.1-8B, the unassisted, own reminder + CoT\* and oracle conditions were also run with the order reversed, with the same conclusions.

**Intervals and tests.** Single proportions use 95% Wilson intervals. Changes in $$d'$$ and $$c$$ use 2,000 bootstrap draws of whole story pairs, with the same draws for both prompts. Paired differences in accuracy use exact McNemar tests, Holm-corrected across each model's headline comparisons. Comparisons between models use Fisher's exact test.

**Code and data.** The 59 pairs, the readers' answers, all prompts, every raw model response and the scoring code: [anonymous.4open.science/r/simpletom-twins](https://anonymous.4open.science/r/simpletom-twins/).
