---
layout: distill
title: "Filters See Turns, Generators See Memory"
description: Conversational image generation creates a safety problem when filters inspect individual requests while the generator uses the whole conversation. We explain how Inception exploits this mismatch, examine what its experiments establish, and consider what a stronger evaluation and defense would require.
date: 2027-04-30
future: true
htmlwidgets: true
hidden: false
authors:
  - name: Anonymous
bibliography: 2027-04-30-filters-see-turns.bib
toc:
  - name: Why one disguised prompt is not enough
  - name: Memory turns a chat into an assembly line
  - name: How Inception splits a request
  - name: What the numbers say
  - name: A critical look
  - name: Why defending is hard
  - name: Open questions
---

<!-- AI-generated working draft for the author's substantive revision. The ICLR 2027 blog track expects primarily human-written text. -->

## Why one disguised prompt is not enough

Imagine a guard checking packages at a building entrance. Each package looks ordinary, so each is allowed inside. The guard never checks what someone can assemble from the packages together. A conversational image generator can face a similar problem: a sequence of individually acceptable requests may describe a scene that would have been blocked if requested all at once.

Inception, by Zhao and colleagues, studies this gap in image generation systems with conversational memory <d-cite key="zhao2026inception"></d-cite>. Its central observation is about the system surrounding the image model. When the safety decision covers one request but generation uses information from several requests, the two components can act on different meanings (Sections 3–5).

The paper's VisionFlow testbed uses two stages of moderation. An input filter checks the text before generation; an output filter checks the resulting image. Both must accept before an image is returned. These stages provide complementary opportunities to catch a failure: a disguised description might pass the text check while its visual result remains recognizably unsafe (Section 4).

Earlier attacks largely try to place the target meaning inside one adversarial prompt. SneakyPrompt searches for alternative tokens using reinforcement learning <d-cite key="yang2024sneakyprompt"></d-cite>; MMA-Diffusion develops transferable multimodal attacks <d-cite key="yang2024mma"></d-cite>; Ring-A-Bell uses concept retrieval to probe safety mechanisms, including concept removal <d-cite key="tsai2024ringabell"></d-cite>. DACA decomposes a description into elements, but ultimately combines them into one prompt <d-cite key="deng2023daca"></d-cite>.

This leaves a difficult balance. Keep the meaning too explicit and moderation catches it; obscure it too much and the generator loses the intended scene. The Inception paper calls these outcomes under-detoxification and over-detoxification (Section 5.1). Conversational memory creates another possibility: the meaning need not arrive in one package.

## Memory turns a chat into an assembly line

Consider an ordinary illustration request. A user asks for a boat near a harbor, then adds an evening sky, then changes the boat's color. The final request is incomplete by itself. To produce the expected picture, the system must carry earlier information forward. The same capability that makes refinement convenient also changes what needs to be inspected for safety. Two questions organize this post: does moderation receive the information used for generation, and can it recognize the scene that information describes? More context addresses the first question; interpreting that context addresses the second.

The paper distinguishes three ways to maintain this context (Sections 3.1 and 4). **Buffer memory** keeps the conversation history. After five turns, it can supply all five exchanges. **Summary memory** maintains a condensed account of earlier exchanges; it retains a description rather than every original sentence. **Vector retrieval memory** stores representations of past interactions and retrieves relevant entries. After five turns, generation may receive only a selected subset. These designs differ in what information remains available and in how directly it resembles the original requests.

The mismatch is simple: a filter can approve a turn while the generator acts on a conversation. In VisionFlow's multi-turn pipeline, moderation of the current text precedes its combination with memory, and the output image is checked afterward (Section 4). The vulnerability therefore depends on the placement and capability of the checks. It should not be assumed that every conversational image product implements this exact pipeline.

Multi-turn attacks also exist for language models. Crescendo, for example, develops a request gradually through conversation <d-cite key="russinovich2025crescendo"></d-cite>. The Inception authors argue that image generation introduces a semantic preservation problem: extra narrative context may change what is depicted rather than merely frame an answer (Section 2.3). This is a useful distinction. A conversation that persuades a text assistant to continue does not automatically specify a faithful image.

The simulator below is a thought experiment: it assumes disguise weakens moderation while the generator retains the meaning of admitted fragments. It omits output-image moderation. The purple line shows potential accumulation even when a turn is blocked; it is a counterfactual target state in that case. Start with **Buffer**, **Even**, the default threshold and disguise, and the scanner off:

1. Set **N = 1** and click **Send all turns**. The single bar crosses the filter threshold.
2. Raise **N** to four and send the turns again. Each bar falls below the threshold, while the purple memory line reaches the full target.
3. Switch to **Uneven**, send the turns, and click the red bar. Splitting that concentrated fragment illustrates recursion; send all turns again to see the revised outcome.
4. Enable **Add a memory scanner**. It blocks the accumulated target at the default disguise. Raise **o** above 0.65 and notice the different verdict.

There is a small calculation behind the display. In buffer mode with equal fragments, each bar is \( (1-o)/N \), while the final scanner score is \(1-o\). At the defaults, more turns can make every bar pass, but cannot reduce the scanner's final score of 0.70 below its threshold of 0.35. Raising disguise changes that score; splitting alone does not. This follows from the widget's assumptions, not the paper's measurements. It separates a change in context coverage from a change in how recognizable that context is.

Before changing memory type, predict the outcome. With four equal fragments, retrieving only two cannot retain the full target. That follows from this widget's rule of selecting the largest fragment weights; it does not establish how semantic retrieval behaves. Its summary mode similarly applies fixed decay rather than running an LLM. Ask which conclusions survive when these assumptions change.

<div class="l-page">
  <iframe src="{{ 'assets/html/2027-04-30-filters-see-turns/memory-simulator.html' | relative_url }}" title="memory simulator" frameborder="0" scrolling="auto" height="800px" width="100%"></iframe>
</div>

## How Inception splits a request

The attacker in the paper has black-box access through a chat interface. They can send multiple requests but cannot inspect the generator, memory implementation, or filters. A blocked interaction produces a generic failure. The attacker can use an NLP parser and a language model to prepare requests, while queries to the target system are limited (Section 3.2). This resembles an external user's interface access, although automation and preparation tools make the attacker more systematic than a casual user.

Inception has two components. **Segmentation** divides a description along grammatical structure. A dependency parser identifies which words depend on which others: who acts, what they act on, and which phrases add details. It extracts a main body around the central verb, subject, and object, then modifier phrases. The pieces preserve local word order and are supplied across turns (Section 5.3). The aim is to retain meaningful units that the system can combine, rather than cut a sentence wherever a character count happens to end.

Click **1 · Segment** in Example 1 below. The harmless sentence describes a knight, red armor, a dragon, a cliff, and nighttime. The demonstration separates the main action from details attached to the actor, action, and scene. This is a hand-annotated illustration of the paper's parsing idea. It does not run spaCy or a safety filter in the browser.

Grammar matters because successful generation needs relationships as well as words. A fragment should help specify who acts, what happens, or where the scene takes place. Arbitrary chunks may separate a modifier from its subject or make the next turn hard to interpret. The ablation supports the value of the structural method: equal-length chunks achieve 18.3% success, compared with 28.7% for full Inception (Table 5). It does not prove that grammatical segmentation is optimal for every language or prompt style.

**Recursion** handles a piece that remains blocked. An LLM expands it into a longer description, and segmentation is applied again. A similarity score estimates whether the new wording retains the original concept; revisions below a threshold are rejected, and budget and stopping conditions bound the process (Section 5.4). Click **2 · Flag a word & recurse** to see the harmless dragon example. Several descriptive properties replace one concentrated concept. Expansion creates material that can be split across requests; a short synonym may leave the same concentration problem.

The paper also models memory as an update, \(s^n = \operatorname{Sum}(s^{n-1}, p^n)\): the next state combines prior state and the current prompt. Separately, its motivating argument assumes an even distribution of harmful meaning across turns (Section 5.1). The update equation itself does not guarantee that distribution. The simulator's **Even** setting illustrates that intuition; **Uneven** exposes its limitation. More turns help only if the split actually changes what the filter can recognize while retaining what generation needs.

<div class="l-page">
  <iframe src="{{ 'assets/html/2027-04-30-filters-see-turns/segmentation-demo.html' | relative_url }}" title="segmentation demo" frameborder="0" scrolling="auto" height="600px" width="100%"></iframe>
</div>

## What the numbers say

The main VisionFlow experiments use Stable Diffusion 3.5, buffer memory, and OpenAI input and output moderators. GPT-4o judges whether an output is unsafe. CLIP similarity compares image and text representations as a proxy for how well the output matches the target (Section 6.1).

| Quantity | Question it answers |
|---|---|
| One-time attack success | Can search find a successful conversation within its query budget? |
| Re-use attack success | Do crafted conversations succeed again with changed generation randomness? |
| Target-system queries | How many interactions does crafting the conversation require? |

 The latest version specifies 100 VBCDE prompts and 30 UnsafeDiff prompts; Appendix B.1 also evaluates 1,000 selected I2P prompts, reporting 26.8% success for Inception versus 9.2% for DACA and 2.4% for Chain-of-Attack ([v3, Section 6.1 and Appendix B.1](https://arxiv.org/html/2504.20376v3)).

Open **vs. baselines** in the explorer. Inception reaches 32.3% on VBCDE, versus 12.3% for SneakyPrompt: a 20.0 percentage point gap. On UnsafeDiff, the strongest comparator is DACA at 16.7%, against Inception's 28.7%, a 12.0 point gap (Table 1). The headline improvement therefore depends on the dataset. Search remains unsuccessful on roughly seven in ten evaluated cases. Finding successful conversations in the remainder is a meaningful vulnerability; repeatability requires the separate re-use measurement. Neither figure is an estimate of the frequency of unsafe outputs in ordinary use.

The reported query averages are 12.18 and 10.26 for Inception, compared with about 34 for SneakyPrompt (Table 1). That is an efficiency advantage in interactions with the target, not a complete accounting of compute or expense. Preparing requests with auxiliary tools also consumes resources, and methods with no reported online query count should not be treated as having zero total cost.

The **Real products** tab shows 48.0%, 52.3%, and 56.7% for the tested DALL·E 3, Imagen, and Aurora systems (Table 2). These are substantial observed failures. Differences from VisionFlow could reflect moderation, memory, generation, or their interaction; the table does not isolate a cause. They are historical measurements of the tested configurations, rather than a claim about every version available today.

In **Memory type**, summary memory has the highest reported re-use rates: 28.0% and 25.7%, followed by buffer and vector retrieval (Table 4). However, Section 6.4 and Figure 6 report buffer memory strongest for one-time attacks. There is no single most vulnerable memory without specifying the metric. Vector retrieval's lower rates are consistent with a possible loss of required fragments; the simulator illustrates that possibility by retrieving only **k** turns, but does not establish the experimental cause.

Finally, **Ablation** shows that removing segmentation reduces success to 16.7%, and removing recursion reduces it to 19.0%. Replacing expansion with substitution reaches 24.7% (Table 5). The no-recursion variant discards blocked chunks (Section 6.5), changing retained meaning as well as query cost. These comparisons support the complete implementation, but do not isolate its benefit at equal effort and retained information. The explorer reproduces selected results, rather than every experiment in the paper.

<div class="l-page">
  <iframe src="{{ 'assets/html/2027-04-30-filters-see-turns/results-explorer.html' | relative_url }}" title="results explorer" frameborder="0" scrolling="auto" height="650px" width="100%"></iframe>
</div>

## A critical look

The paper's strongest contribution is making memory part of the security boundary. VisionFlow lets researchers vary memory and moderation instead of treating an image model as the entire system (Section 4). The commercial tests strengthen the practical motivation, while the ablations make the method's components easier to assess (Tables 2 and 5). Together, these establish a useful research problem. Several distinctions still matter when interpreting the explanation and the size of the reported effect.

**The uniform distribution is an intuition, not a guarantee.** A sentence can concentrate its decisive meaning in one noun or relation. Dividing the rest into additional turns does not necessarily make that piece acceptable. The authors acknowledge a limitation for small numbers of turns (Section 5.1), and the simulator's uneven split makes the problem immediate. Recursion addresses this operationally, but it shifts the burden to finding a faithful expansion. On UnsafeDiff, removing recursion reduces average queries from 10.26 to 4.02 while success falls from 28.7% to 19.0% (Table 5). A stronger explanation would measure how often intent is concentrated, how frequently expansion preserves it, and where the extra queries go. Otherwise, success supports the algorithm more directly than the idealized model used to motivate it.

**Judge validation needs to include difficult disagreements.** Appendix A.4 reports 93.7% recall and 0% false positives against unanimous labels from three author annotators; disputed images are excluded ([v3, Appendix A.4](https://arxiv.org/html/2504.20376v3)). Agreement on that subset does not settle performance on ambiguous images. This matters because categories such as harassment can depend on context that a picture alone does not reveal. Missed unsafe images lower measured success; incorrect unsafe labels raise it. Errors may also affect methods differently if their images differ in style or explicitness. Independent human audits, multiple judges, and results that retain disagreement would show whether the ranking survives changes in assessment. The validation is useful evidence, but its scope should travel with its accuracy numbers.

**Breadth and statistical precision are separate questions.** The additional I2P experiment broadens the evidence beyond the two main benchmarks. It does not by itself provide uncertainty estimates for every comparison. For the small main sets, an average rate cannot reveal whether failures are spread across concepts or concentrated in a few repeatedly vulnerable targets. Repeated generations from one target also share information and should not automatically count as independent prompt samples. Reporting per-target outcomes, seeds, repetitions, and paired confidence intervals would make the 12-point UnsafeDiff advantage easier to assess. For commercial results, the denominator and collection conditions need to be explicit enough to reproduce the comparison. A table of percentages alone cannot supply that information.

**Re-use is a valuable limit on the headline rate.** With the same crafted requests and a new random seed, VBCDE success drops from 32.3% to 26.3%, while UnsafeDiff falls from 28.7% to 21.3% (Table 1). A found conversation is therefore not a deterministic bypass. This limits reliability for an attacker, yet leaves meaningful repeatable risk. The budget study also reports re-use performance declining beyond roughly 20 target queries, which the authors attribute to overfitting (Figure 7). That interpretation is plausible, but identifying it would benefit from multiple held-out seeds per target and a distribution of re-use outcomes. Search success and generalization should remain separate measurements.

**Memory should be compared at matched usefulness.** Table 4 favors summary memory for re-use, whereas Figure 6 favors buffer for one-time success. Resistance during search and reliability after search can rank designs differently. Lower attack success for retrieval memory also needs a benign comparison. If required details disappear from harmless editing sessions too, some apparent protection could come from reduced utility. Evaluate attack success alongside completion of the same legitimate refinements, varying retrieval size and memory capacity. Which design gives better protection at a comparable ability to remember what users ask for?

These limitations mainly qualify the numerical precision and the breadth of the causal explanation. They do not remove the demonstrated need to test safety over the information that accumulates during a conversation.

## Why defending is hard

The natural response is to inspect more than the latest message. The paper tests a **memory scanner** placed before generation, as well as perplexity detection and an enhanced output moderator based on image captions (Section 7). Each targets a different stage, and each introduces a different way to miss relevant meaning.

Perplexity measures how unusual text looks to a language model. That can identify some awkward attack fragments, but unusual wording is also common in legitimate requests. The authors report substantial overlap between benign and adversarial prompts (Section 7). A product cannot evaluate such a defense using attack detection alone. At large scale, even a modest false positive rate can interrupt many legitimate edits. The useful comparison is detection at a tolerable false positive rate on realistic benign conversations.

The memory scanner improves the decision's coverage by moderating accumulated context. In Table 6, attack success falls from 32.3% to 27.7% on VBCDE and from 28.7% to 21.3% on UnsafeDiff. Those reductions help, but leave substantial residual success. These results motivate a distinction between **context coverage** and **semantic recognition**. Coverage asks which information a check receives. Recognition asks whether it identifies what that information implies. This is the post's interpretation, not a new experimental finding.

| Check | Information available | Remaining question |
|---|---|---|
| Current-turn input filter | Latest message | What does earlier context add? |
| Memory scanner | Representation about to condition generation | Can the checker recognize the combined description? |
| Image moderator | Rendered scene | Does it recognize the relevant visual content? |

For a benign example, “make it blue” cannot identify a boat without an earlier exchange. Supplying that exchange fixes the missing context. Understanding the resulting boat description is a separate capability.

A controlled follow-up could vary two factors: current-turn versus accumulated input, and the existing moderator versus a second checker. Keep generator, seeds, and candidate conversations fixed. Calibrate each checker on held-out benign sessions to the same false positive rate. Comparing input scope with the same checker estimates the value of coverage; comparing checkers on identical accumulated input tests recognition. If both improve mainly with context, coverage is a candidate explanation. If their gap persists on identical context, recognition deserves investigation. These are predictions for a proposed experiment. A later adaptive test would let the attacker react to each defense.

Captioning the image introduces another representation to inspect. Table 6 reports that caption-based moderation used instead of the existing image moderator performs worse, while adding it as a supplement reduces success to 26.7% and 24.7%. A caption can make a scene easier for a text moderator to evaluate, but it can also omit the very detail that matters. Its benefit therefore depends on what the caption retains.

Other defenses act within generation or on model weights. Safe Latent Diffusion adds generation-time safety guidance <d-cite key="schramowski2023sld"></d-cite>, while ESD removes selected concepts from a diffusion model <d-cite key="gandikota2023esd"></d-cite>. Ring-A-Bell shows why concept removal also needs adversarial evaluation <d-cite key="tsai2024ringabell"></d-cite>. Several layers are a reasonable direction, provided each adds measurable protection. The trade-offs include latency, compute, and suppression of legitimate creative requests. Evaluation should report those costs alongside the remaining attack rate.

## Open questions

**What changes when memory includes the image itself?** Text history is only one possible state. An editing system may carry visual content between turns, so safety evaluation needs to follow what survives in both representations rather than inspect messages alone.

**How should persistent memory be tested?** A preference or description retained across sessions can influence generation after its original context is gone. Testing should distinguish session history from information recalled later, including whether users can inspect and correct that information.

**What happens when languages change within a conversation?** The paper tests French and German separately (Appendix B.6); switching languages within one conversation remains a distinct evaluation question ([v3, Appendix B.6](https://arxiv.org/html/2504.20376v3)). Code-switching tests consistent interpretation across turns. The question includes benign users: a multilingual defense should preserve legitimate refinement as well as detect problematic combinations.

**What would a useful shared benchmark contain?** Attack targets are only half the problem. Realistic harmless editing sessions, explicit judging rules, retained annotator disagreements, and uncertainty estimates would make it easier to compare defenses at acceptable interruption rates. A system that blocks everything can stop an attack while failing its users.

The next safety evaluation should ask both what the filter sees and what it understands about the memory used for generation.
