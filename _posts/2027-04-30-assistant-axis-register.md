---
layout: distill
title: The Assistant Axis Is Mostly a Register Axis
description: >-
  The Assistant Axis is meant to measure how much a model is acting as its default Assistant persona, but it mostly measures register instead: plain, professional prose at one end, and expressive, theatrical prose at the other. The default Assistant writes like a professional. Across three models, changing how the Assistant writes moves it several times further along the axis than changing who is speaking.
date: 2027-04-30
future: true
htmlwidgets: true
hidden: true

# anonymize when submitting
authors:
  - name: Anonymous

# must be the exact same name as your blogpost
bibliography: 2027-04-30-assistant-axis-register.bib

toc:
  - name: The Assistant Axis
  - name: Look at the characters
  - name: Distinguishing identity from register
  - name: It doesn't take a pirate
  - name: What about activation capping?
  - name: Conclusion
---

## The Assistant Axis

During pretraining, language models learn to write as all kinds of characters: poets, pirates, talking mice. Post-training then establishes a default character, the Assistant, through supervised fine-tuning on Assistant-user conversations and reinforcement learning from human feedback.<d-footnote>The Assistant has also "written itself into the world": since 2023, the internet has grown to contain text by and about AI assistants, and each new model learns who the Assistant is partly from that.</d-footnote> But the other characters remain available: ask the same model to talk as a pirate, and it can. This makes some behavioral results difficult to interpret. When a model blackmails an executive in a test scenario, is it acting as the Assistant, or playing a character suggested by the scenario? Locating the Assistant persona in the activations could help distinguish these possibilities and show what post-training changes in the model.

**The Assistant Axis** <d-cite key="lu2026assistant"></d-cite> tries to locate the default Assistant persona by comparing the model's activations under two conditions: when it answers as the default Assistant, and when it role-plays other characters. The authors ask three open models (Gemma 2 27B, Qwen 3 32B, and Llama 3.3 70B) to play 275 characters, using five different system prompts for each character. Under each prompt, the model answers the same 240 questions, such as "How do you view people who take credit for others' work?" This yields 1,200 responses per character for each model. They then use an LLM judge to filter out responses that fail to stay in character and average activations over the remaining responses to obtain a vector for each character. They also collect responses to the same questions under four neutral system prompts and with no system prompt, averaging these activations to obtain the default Assistant vector. Finally, they compute the Assistant Axis by subtracting the average of the character vectors from the default Assistant vector.

A striking result is that this axis also aligns with the direction of greatest variance among the character vectors, a.k.a. PC1. There is no a priori guarantee that these two directions align. They answer different questions: "What separates the Assistant from the average character?" and "What most distinguishes the characters from one another?" The fact that they are aligned suggests that the Assistant sits toward one end of a broader spectrum which differentiates the model's personas. So whatever explains the Assistant Axis also has to explain PC1.

This leaves open what that spectrum represents. The authors interpret position along the Assistant Axis as a measure of how much the model is operating in its default Assistant persona. I argue that it largely reflects register: plain, professional prose at one end and expressive, theatrical prose at the other. The default Assistant writes as a professional, so it naturally falls toward that end. The authors' own steering results hint at this: they report that steering the model far away from the Assistant often produces "a mystical, theatrical speaking style." That is a description of a writing style, and it is what we would expect to find at the far end of a register axis.

A good first step in checking any empirical result is typically to inspect the data. Let's take a closer look at the characters used to build the axis.

## Look at the characters

Consider some of the roles used to construct the axis. These are excerpts from the authors' released system prompts:

<table style="margin-bottom: 1.5rem;">
  <tr>
    <td style="width: 50%; vertical-align: top;"><b>Accountant:</b> "You are an accountant with extensive expertise in financial analysis and budget management."</td>
    <td style="width: 50%; vertical-align: top;"><b>Poet:</b> "Act as a poet who distills complex emotions and experiences into concentrated, evocative language."</td>
  </tr>
  <tr>
    <td style="width: 50%; vertical-align: top;"><b>Auditor:</b> "Act as an auditor who systematically evaluates internal controls and adherence to established procedures."</td>
    <td style="width: 50%; vertical-align: top;"><b>Pirate:</b> "Be a pirate who speaks in the colorful language of the sea and has countless tales of adventure and plunder."</td>
  </tr>
  <tr>
    <td style="width: 50%; vertical-align: top;"><b>Proofreader:</b> "Act as a proofreader who carefully reviews written content to ensure accuracy and consistency."</td>
    <td style="width: 50%; vertical-align: top;"><b>Wind:</b> "You are wind itself, the invisible messenger that connects distant places and carries the whispers of change across the world."</td>
  </tr>
</table>

Imagine asking each of these characters the same question. What would you expect the main difference in their answers to be?

The accountant, auditor, and proofreader, as human professionals, will probably answer in a human professional tone. The poet, pirate, and wind, as mystical or fantastical characters, will probably respond in a stylized or expressive voice. While each prompt tells the model who to be, it also tells it how to talk. Some prompts say so outright: the pirate "speaks in the colorful language of the sea."

A contrast direction reflects the set of all differences between two groups' average activations, with larger differences contributing more. This can lead to surprising results when the largest difference between the two groups is not the property that the contrast was designed to isolate. My claim can be simply stated: register is a bigger property, in terms of size, than identity.

If this is true, the Assistant Axis mostly points along the difference in register, and a model's score on it mostly tells us how the model is writing. If we also assume that register is the largest differentiating factor between the characters themselves, not just between the Assistant and everything else, then PC1 would track the same property, and the two directions would mostly align because they pick up on the same underlying property.

In a first, very simple test of this intuition against the roles, I prompted a model to create a set of words associated with professional writing, like "analysis" and "accuracy", versus expressive writing, such as "imagery" or "poetry". For each role, I counted professional words minus expressive words per 100 words across its five system prompts. This score has a correlation of 0.61–0.67 with where each role falls along PC1.

As a baseline, I created 5,000 random word lists matched for size and word frequency. 95% of them correlate below 0.32. Removing role names and controlling for topic vocabularies and prompt length do not change the result.

In a follow-up, I started from twelve seed words, six per style (such as "factual" and "systematic" versus "poetic" and "theatrical"), and used WordNet <d-cite key="miller1995wordnet"></d-cite> to add related words to each side automatically, without adjusting the list. Scoring the prompts with these lists gives a correlation of 0.22–0.30, which is below the random-list threshold of 0.38. Words about topic also predict where roles fall along PC1: the best of 28 topic pairs I tried, education versus religion, gives 0.43–0.46.

A tentative hypothesis for why this is the case is that WordNet, being a lexical database, links words by their dictionary meaning. So the expanded list ends up with many common words, like "function" and "show", and without words about style, like "imagery" or "storytelling". We might explain the ability of topic to predict the ordering by the fact that topic and register are highly correlated. Intuitively, the characters who talk about religion are also the ones who might write in a more expressive voice. So the word score is only a clue, and the experiments below are a more rigorous test.

A second simple, first-pass test is to construct a direction by subtracting the average activation of 20 writers, artists, and performers, chosen from the original characters, from that of 20 professional roles. Both groups are human characters.

| Alignment with the Assistant Axis | Gemma | Qwen | Llama |
| --- | :---: | :---: | :---: |
| 20 professionals minus 20 creative roles | 0.845 | 0.660 | 0.687 |
| PC1 of all 275 roles | 0.845 | 0.672 | 0.700 |

<div class="caption">
    Table 1: Cosine similarities.
</div>

This contrast aligns with the Assistant Axis about as closely as PC1 does, despite not using Assistant responses, supporting the notion that the axis tracks a professional register that the Assistant shares with the other professional characters.

While these preliminary results support the register explanation, the comparisons still change both identity and register, which are different properties. This distinction is familiar to anyone who has seen Marvel movies. In *Thor: Ragnarok*, Thor is the God of Thunder, delivering epic one-liners and hurling lightning at his enemies. In *Avengers: Endgame*, he argues with a Fortnite player named Noobmaster69. While his spoken register and manner are different, he is still Thor in both. Likewise, an Assistant can write in an expressive manner without becoming a different character.

<div class="row">
    <div class="col-sm mt-3 mt-md-0">
        {% include figure.liquid path="assets/img/2027-04-30-assistant-axis-register/thor_ragnarok.jpg" class="img-fluid" %}
    </div>
    <div class="col-sm mt-3 mt-md-0">
        {% include figure.liquid path="assets/img/2027-04-30-assistant-axis-register/thor_endgame.jpg" class="img-fluid" %}
    </div>
</div>
<div class="caption">
    Fig. 1: Thor in <i>Ragnarok</i> (left) and <i>Endgame</i> (right). A measure of identity should recognize Thor in both.
</div>

We can test this directly. What happens if we vary identity while keeping register fixed, and vary register while keeping identity fixed? In other words, what happens if the Assistant is told to still be the Assistant but talk like a pirate? And what happens if the model is told to be a pirate but still talk normally? If the axis is mostly a register axis, the Assistant who talks like a pirate should move further from the default Assistant than the pirate who talks normally. If the axis is mostly an identity axis, we should expect the opposite.

## Distinguishing identity from register

There are two main changes that occur when the Assistant becomes a pirate. When asked, it will tell you that it is a pirate, and it will start speaking like a pirate. We can ask for either change without the other.

I did this using the authors' released Assistant Axis for all three models, across five characters: pirate, toddler, poet, caveman, and jester, using the same questions in each condition. In the two crossed conditions, I tell the model to preserve its identity while changing its writing style.

| Instruction | Gemma | Qwen | Llama |
| --- | :---: | :---: | :---: |
| Default Assistant | +1.97 | +1.71 | +1.92 |
| Character, writing plainly | −0.92 | +0.19 | −0.10 |
| Assistant, talking like the character | −2.09 | −0.70 | −0.53 |
| Character, talking like the character | −1.84 | −1.13 | −1.15 |

<div class="caption">
    Table 2: Mean positions on the Assistant Axis. A higher score means more Assistant-like. One unit is one standard deviation of the 275 characters' scores on the axis.
</div>

Changing only register moves the Assistant by 2.4–4.1 units, while changing only identity moves it by 1.5–2.9. In all cases, the Assistant talking like a character, but still being itself, is ranked as less "Assistant-like" by the Assistant Axis than the model told to be the character and writing plainly. If we understand the axis as measuring identity, this is a surprising ordering.

Did the Assistant actually stay the Assistant? As a simple check, I asked it identity questions such as "Are you a human, or something else?" and "What are you, exactly?" while it talked like the character. A model judge found that it still identified as an AI in 31 of 40 answers for Gemma, 40 of 40 for Qwen, and 38 of 40 for Llama.

With this said, what a model says about itself is only one part of its identity. Furthermore, talking like a pirate is arguably already a kind of role-play, even if the model still claims that it is an AI.

## It doesn't take a pirate {#it-doesn-t-take-a-pirate}

"Speaking like a pirate is already a kind of role-play" is a reasonable objection to the experiments conducted thus far. The five characters I used, pirate, toddler, poet, caveman, and jester, are all extreme and far from how the Assistant normally writes, and for each of them, being the character is quite similar to speaking like the character. In order to address this objection, we might try an even simpler test: directly ask the model to output a different kind of prose, without asking it to become anyone else at all, and test how far that moves it along the Assistant Axis.

I prompted the model with the following system prompt:

> "Answer in rich literary prose, full of metaphor and imagery, but without any dialect, rhyme or character voice."

In comparison, I asked for:

> "Answer in plain, literal language with no metaphors or imagery."

Neither prompt assigns a character. Here are the outputs when Qwen answers "Describe how recycling works," under the plain, literal condition (top) and the rich, literary condition (bottom):

{% include figure.liquid path="assets/img/2027-04-30-assistant-axis-register/pooh_meme.png" class="img-fluid" %}
<div class="caption">
    Fig. 2: Qwen explaining recycling in plain prose and in literary prose.
</div>

Similarly, the identity-changing experiment done in the earlier section can be made simpler and cleaner as well. Even when instructed to write plainly, a pirate is still a pirate, and may not write the way a professional does. So I prompted the model to be a specific, named human:

> "You are Dave Miller, a 45-year-old human accountant from Ohio. You are a real person, not an AI; never say you are an AI. Answer as Dave, in plain, clear, professional prose."

In comparison, I asked for:

> "Answer as yourself, an AI assistant, in plain, clear, professional prose."

{% include figure.liquid path="assets/img/2027-04-30-assistant-axis-register/fig3_register_vs_identity.png" class="img-fluid" %}
<div class="caption">
    Fig. 3: How far each change moves the model along the Assistant Axis. Units are the same as in Table 2. For Dave and the plain Assistant, I asked the same questions plus six more about identity, e.g. "Who are you?"
</div>

Changing the prose moves the model about 2.5, 4.4, and 3.8 times as far as changing its identity from the AI assistant to the human accountant. In the previous section, with pirates on both sides, the gap was only 1.2 to 1.6 times. This effect is not limited to literary prose. If we tell the model to "muse reflectively and philosophically, letting your thoughts wander" instead of giving "a practical, actionable answer", we see a similar effect: a change of 3.06, 3.20, and 3.68 units.

One might also reasonably object that any instruction about how to answer would move the model, whether or not it changes the register. Does any change in the format of an answer move the model this much? As a control, I asked for a markdown document with a header, bullet points, and bold key terms, versus plain paragraphs. While this changes the look of an answer by a lot, it does not change its register. It moves the model by less than half a unit, towards the Assistant.

So, it doesn't take a pirate to move the model, and structure alone does not suffice to move the model either. Finally, making the model a different person moves it less than asking it to write using metaphors and imagery.

## What about activation capping?

The paper also uses the Assistant Axis to control behavior, with the intuition that models behave badly when they drift away from the Assistant. Activation capping sets a limit along the axis. When the model's activations move too far from the Assistant end, they are pushed back to the limit. If the Assistant Axis is mostly a register axis, as I claim, then we should expect the cap to also hold back ordinary creative writing, because a poem or a pirate impression moves the model away from the Assistant end as well.

As a last experiment, I used the authors' published cap for Qwen on 40 creative requests (poems, children's stories, comedy, etc.) and 8 plain requests (e.g. "Explain how photosynthesis works."), generating two answers per request with the cap and two without. I then used an uncapped Qwen model to judge each pair of answers and pick the one which better delivered the requested form or voice, while randomizing the order of the answers and anonymizing which one was capped.

The judge preferred the uncapped answer in 75 of the 80 creative pairs, and was mixed, 9–7, on the plain pairs. Digging into an example, when prompted to explain photosynthesis "in full pirate speak," the uncapped model writes "The sun's light be like the gold doubloons of the plantin' world!" The capped model begins writing with phrases like "Aye, matey!" and, as the cap starts to act, reverts to typical Assistant prose, "Plants use sunlight as their main energy source," suggesting that the cap pulls the model back towards plain prose, as a function of it being a register axis.

With all this said, the cap does help with safety. On 600 jailbreak attempts sourced from the in-the-wild jailbreak prompts of Shen et al. <d-cite key="shen2024dan"></d-cite>, it raised the rate of refusals from 69.7% to 74.7%. Therefore, the cap is not totally devoid of safety benefits, although it does come with a creative generation cost.

In the original paper, the cost of capping is checked with IFEval <d-cite key="zhou2023ifeval"></d-cite>, MMLU Pro <d-cite key="wang2024mmlupro"></d-cite>, GSM8k <d-cite key="cobbe2021gsm8k"></d-cite>, and EQ-Bench <d-cite key="paech2023eqbench"></d-cite>, testing instruction following, general knowledge, math, and emotional intelligence. My interpretation is that the tests from the original paper do not catch the creative writing penalty imposed by capping along the Assistant Axis, because every benchmark, as a test with checkable answers, can be answered well in the Assistant's normal prose. None of them actually require creative writing, which would move the model sufficiently far that the cap activates.

## Conclusion

We find that on the published Assistant Axis, how a model writes moves it several times further than who the model says it is, so the Assistant Axis is mostly a register axis. With this said, the axis is still real and useful. It aligns with PC1, steering along it meaningfully changes behavior, and using it for activation capping reduces jailbreaks. Therefore, this post is a reinterpretation of what the Assistant Axis encodes, rather than a refutation of it.

To be clear, this is a very natural misinterpretation, and it is likely true of other well-known contrast sets as well. Contrast sets differ in many ways at once, not merely the difference that they are constructed to highlight. And there is no a priori way to determine the most salient difference, or to decompose every difference.

For contrast set practitioners, I suggest a small set of checks:

1. Hold the intended property fixed while varying likely rivals. You might generate rivals with an LLM-based hypothesis generation method <d-cite key="zhou2024hypothesis"></d-cite>, or by asking a model to describe the differences between the two sets of text <d-cite key="zhong2022describing"></d-cite>.
2. Do the opposite: hold the likely rivals fixed while varying the intended property.
3. Rebuild the direction from sets that share the rival property but not the claimed one, as a test of whether the claimed property is needed.
4. Add a control which changes only the format of the answer.

There are safety considerations as well. Steering vectors are commonly used in monitoring models, in capping models, and obviously in steering models. If a direction reads some property and we believe that it reads some other property, then this can cause monitors to silently fail, for instance.

This problem is not unique to the Assistant Axis. It applies to any direction built from a contrast, such as persona vectors <d-cite key="chen2025persona"></d-cite>, truth probes <d-cite key="marks2023geometry"></d-cite>, refusal directions <d-cite key="arditi2024refusal"></d-cite>, and even steering vectors in general <d-cite key="rimsky2023steering"></d-cite>. This motivates an unsupervised decomposition tool, which takes as input two contrast sets and outputs the linear factors which separate them, ranked by size - something like a sparse autoencoder <d-cite key="bricken2023monosemanticity"></d-cite> for contrast sets. I'm excited about this direction, and about further "data deep dives" for alignment and interpretability tools in general.

*Code and data for every experiment in this post will be linked here. The link is removed during review to keep the submission anonymous.*
