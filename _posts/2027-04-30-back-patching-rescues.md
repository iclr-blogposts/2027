---
layout: distill
title: 'Hopping Too Late, or Just Trying Often Enough?'
description: 'Back-patching is an intervention that copies an LLM''s hidden state from a later layer back into an earlier one. Trying every layer pair rescues roughly half of Llama-3-8B''s wrong two-hop answers, which its authors interpret as showing that later layers sometimes lack functionality present in earlier ones. We find that the hidden state of a different question rescues just as many mistakes, and that these mistakes are mostly near misses the unpatched model already gets right under sampling; in fact, plain resampling rescues more mistakes when given the same number of attempts.'
date: 2027-04-30
future: true
htmlwidgets: true

# anonymize when submitting
authors:
  - name: Anonymous

# must be the exact same name as your blogpost
bibliography: 2027-04-30-back-patching-rescues.bib

# toc names must match the section headings exactly
toc:
  - name: '1 Introduction'
  - name: '2 How back-patching works'
  - name: '3 One question, 496 attempts'
  - name: '4 Another question''s state rescues as often'
  - name: '5 The comparison can see content'
  - name: '6 What gets rescued: near misses'
  - name: '7 Plain resampling rescues even more'
  - name: '8 Where the question''s own state rescues more'
  - name: '9 Limits and what we do not claim'
  - name: '10 What to check'
  - name: '11 Related work'

# post-only CSS, generated from post-skeleton/post-styles.css
_styles: |
  d-article div.highlighter-rouge,
  d-article div.highlight,
  d-article pre.highlight {
    background: #f6f8fa;
    border: 0;
    border-radius: 6px;
    box-shadow: none;
  }
  d-article pre.highlight {
    margin: 0;
    padding: 14px 18px;
    color: #1f2328;
    font-family: ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace;
    font-size: 13.5px;
    line-height: 1.55;
  }
  d-article div.highlighter-rouge {
    margin: 1.25em 0 1.5em;
  }
  d-article pre.highlight code {
    background: none;
    color: inherit;
    font: inherit;
    padding: 0;
  }
  d-article .highlight span[class] {
      font-style: normal;
    font-weight: normal;
    background: none;
  }
  d-article .highlight .k, d-article .highlight .kc, d-article .highlight .kd, d-article .highlight .kn,
  d-article .highlight .kp, d-article .highlight .kr, d-article .highlight .kt, d-article .highlight .ow {
    color: #cf222e;
  }
  d-article .highlight .nf, d-article .highlight .nc, d-article .highlight .fm {
    color: #8250df;
  }
  d-article .highlight .s, d-article .highlight .s1, d-article .highlight .s2, d-article .highlight .sh,
  d-article .highlight .sd, d-article .highlight .sb, d-article .highlight .sa, d-article .highlight .dl {
    color: #0a3069;
  }
  d-article .highlight .se, d-article .highlight .sr, d-article .highlight .si {
    color: #116329;
  }
  d-article .highlight .m, d-article .highlight .mi, d-article .highlight .mf, d-article .highlight .nb,
  d-article .highlight .bp, d-article .highlight .o {
    color: #0550ae;
  }
  d-article .highlight .c, d-article .highlight .c1, d-article .highlight .cm, d-article .highlight .ch {
    color: #6e7781;
  }
  d-article .highlight .n, d-article .highlight .p, d-article .highlight .w {
    color: #1f2328;
  }

  d-article :not(pre) > code {
    background: rgba(175, 184, 193, 0.2);
    color: #1f2328;
    font-family: ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace;
    font-size: 0.85em;
    padding: 0.12em 0.36em;
    border-radius: 5px;
    white-space: nowrap;
  }

  html[data-theme="dark"] d-article div.highlighter-rouge,
  html[data-theme="dark"] d-article div.highlight,
  html[data-theme="dark"] d-article pre.highlight {
    background: #25282d;
  }
  html[data-theme="dark"] d-article pre.highlight,
  html[data-theme="dark"] d-article .highlight .n,
  html[data-theme="dark"] d-article .highlight .p,
  html[data-theme="dark"] d-article .highlight .w {
    color: #e6edf3;
  }
  html[data-theme="dark"] d-article .highlight .k, html[data-theme="dark"] d-article .highlight .kc,
  html[data-theme="dark"] d-article .highlight .kd, html[data-theme="dark"] d-article .highlight .kn,
  html[data-theme="dark"] d-article .highlight .kp, html[data-theme="dark"] d-article .highlight .kr,
  html[data-theme="dark"] d-article .highlight .kt, html[data-theme="dark"] d-article .highlight .ow {
    color: #ff7b72;
  }
  html[data-theme="dark"] d-article .highlight .nf, html[data-theme="dark"] d-article .highlight .nc,
  html[data-theme="dark"] d-article .highlight .fm {
    color: #d2a8ff;
  }
  html[data-theme="dark"] d-article .highlight .s, html[data-theme="dark"] d-article .highlight .s1,
  html[data-theme="dark"] d-article .highlight .s2, html[data-theme="dark"] d-article .highlight .sh,
  html[data-theme="dark"] d-article .highlight .sd, html[data-theme="dark"] d-article .highlight .sb,
  html[data-theme="dark"] d-article .highlight .sa, html[data-theme="dark"] d-article .highlight .dl {
    color: #a5d6ff;
  }
  html[data-theme="dark"] d-article .highlight .se, html[data-theme="dark"] d-article .highlight .sr,
  html[data-theme="dark"] d-article .highlight .si {
    color: #7ee787;
  }
  html[data-theme="dark"] d-article .highlight .m, html[data-theme="dark"] d-article .highlight .mi,
  html[data-theme="dark"] d-article .highlight .mf, html[data-theme="dark"] d-article .highlight .nb,
  html[data-theme="dark"] d-article .highlight .bp, html[data-theme="dark"] d-article .highlight .o {
    color: #79c0ff;
  }
  html[data-theme="dark"] d-article .highlight .c, html[data-theme="dark"] d-article .highlight .c1,
  html[data-theme="dark"] d-article .highlight .cm, html[data-theme="dark"] d-article .highlight .ch {
    color: #8b949e;
  }
  html[data-theme="dark"] d-article :not(pre) > code {
    background: rgba(110, 118, 129, 0.4);
    color: #e6edf3;
  }

  d-article .dt-fig-dark {
    display: none;
  }
  html[data-theme="dark"] d-article .dt-fig-light.dt-has-dark {
    display: none;
  }
  html[data-theme="dark"] d-article .dt-fig-dark {
    display: block;
  }
  @media print {
    html[data-theme="dark"] d-article .dt-fig-light.dt-has-dark {
      display: block;
    }
    html[data-theme="dark"] d-article .dt-fig-dark {
      display: none;
    }
  }

  d-article .bp-todo {
    background: #fff1b8;
    border-radius: 3px;
    padding: 0 0.2em;
  }
  html[data-theme="dark"] d-article .bp-todo {
    background: rgba(255, 214, 10, 0.22);
  }

  d-article .cite-nobr { white-space: nowrap; }
  d-article .cite-nobr d-cite { white-space: normal; }
---
## 1 Introduction

Even when a language model knows two facts separately, such as that the video game *Final Fantasy IV* originates from Japan and that Japan uses the yen, it can still get the chained question wrong: "What is the currency of the country of origin of Final Fantasy IV?" To study this behavior, Biran et al. (EMNLP 2024) <d-cite key="biran2024hopping"></d-cite> introduce back-patching, which copies a hidden state from a later layer back into an earlier one, and report that it rescues 47% of these mistakes on Llama-3-8B.

The authors conclude that "the later layers indeed sometimes lack the needed functionality", and that back-patching "provides strong support that the success in two hop queries require the later layers to have the same functionality as earlier ones". We agree that this happens *sometimes* (Section 8), but the 47% rescue rate itself gives no evidence for it.

Using the authors' released code and data, we reproduce this rescue rate (48%) and add a simple control: patching in the hidden state from a *different* question rather than the question's own. Notably, this control rescues just as many mistakes (49%). Nearly all of the mistakes that get rescued are near misses: simply sampling from the unpatched model, instead of decoding greedily, already yields the right answer (Section 6). In fact, when both methods get the same number of attempts, plain sampling rescues *more* mistakes than back-patching with random layer pairs, and from 16 attempts onward it even beats back-patching with layer pairs selected on separate questions (Section 7).

Still, we found one specific instance in which the question's own state rescues more than another question's state, which we describe in Section 8. The paper also evaluates back-patching at the question's first entity rather than its last token, and sampling rescues more mistakes there as well (Section 7).

**Our findings point to a broader lesson:** whenever an intervention counts as a success if any one of many attempts works, its success rate is a best-of-many metric. To support a mechanistic claim, it must beat both resampling the unmodified model and the same intervention stripped of its proposed ingredient, using the same number of attempts.

## 2 How back-patching works

In our *Final Fantasy IV* example, "Japan" serves as the *bridge entity* connecting the two facts. Following the original paper, we define a *mistake* as a two-hop question that the model gets wrong despite answering both sub-questions correctly. The authors' hypothesis is that the model resolves the bridge entity too late in its forward pass, leaving too few layers to apply the second fact.

To test that hypothesis, back-patching runs two forward passes on the same prompt (Figure 1). First, the model runs normally and stores the last token's representation at a late *source* layer. Then, during a second forward pass, this state replaces the activation at an earlier *target* layer, giving the layers from the target onward another chance to process it. The authors sweep over every layer pair where the source is deeper than the target (496 pairs across Llama-3-8B's 32 layers) and count a mistake as rescued if at least one pair leads the model to output the right answer.<d-footnote markdown="span">Experimental setup: Following the paper's code, we decode 10 tokens greedily for every patched and unpatched run, counting an output as correct if it contains the answer or any of its aliases. For the sampling baselines (Sections 3, 6, and 7), we draw one 10-token sample per layer pair (496 for Llama, 378 for Falcon) using Llama-3-8B's default decoding settings (temperature 0.6, top-p 0.9) on both models. To build our evaluation set, we shuffle the paper's dataset and take the first 400 questions that qualify as mistakes. Excluding items for which no matching question exists or that the model answers correctly on a rerun leaves 399 mistakes for Llama and 394 for Falcon.</d-footnote>

<div class="dt-fig-light dt-has-dark">{% include figure.liquid path="assets/img/2027-04-30-back-patching-rescues/figure1_two_pass.svg" class="img-fluid" alt="Diagram of two forward passes over the prompt ending in “of Final Fantasy IV is”, drawn as a grid of layers by tokens. A solid arrow copies the last token's state from a higher source layer down to a lower target layer, which changes the output from gil to yen. A dashed arrow shows the control, injecting the last token's state from a different prompt about The Catcher in the Rye into the same target layer. Below the diagram, the question as a chain: Final Fantasy IV (first entity), via country of origin, to Japan (bridge entity), via currency, to yen (answer)." %}</div>
<div class="dt-fig-dark">{% include figure.liquid path="assets/img/2027-04-30-back-patching-rescues/figure1_two_pass-dark.svg" class="img-fluid" alt="Diagram of two forward passes over the prompt ending in “of Final Fantasy IV is”, drawn as a grid of layers by tokens. A solid arrow copies the last token's state from a higher source layer down to a lower target layer, which changes the output from gil to yen. A dashed arrow shows the control, injecting the last token's state from a different prompt about The Catcher in the Rye into the same target layer. Below the diagram, the question as a chain: Final Fantasy IV (first entity), via country of origin, to Japan (bridge entity), via currency, to yen (answer)." %}</div>

<div class="caption" markdown="span">Figure 1: Back-patching copies the last token's state from a later source layer into an earlier target layer of a second forward pass on the same prompt. In our main control (dashed arrow), we instead inject the hidden state from a different question at the exact same location. Without a patch, Llama-3-8B answers "gil" (the fictional currency used in Final Fantasy IV) instead of "yen".</div>

Because the authors frame back-patching as an analytical tool and explicitly note that it is "not a practical inference method", we scrutinize the conclusion drawn from its rescue rate rather than the method itself. To make sure our findings aren't specific to Llama, we run every experiment (except the test with a relation-only prompt in Section 5) on a second model, Falcon3-7B, which has 28 layers and 378 layer pairs.

## 3 One question, 496 attempts

On our *Final Fantasy IV* example, the unpatched Llama model answers "the gil", the fictional currency used inside the game. Back-patching gets Llama to output "yen" on 12 out of the 496 layer pairs, so the question counts as *rescued*. Yet, if we simply sample from the unpatched model 496 times, it outputs "yen" 11 times on its own. In other words, one patch has essentially the same hit rate as one sample, and the question ends up rescued largely because back-patching gets 496 attempts.

Consequently, the rescue rate depends on the number of attempts. Given a budget of k attempts, the rate is the chance that k randomly drawn layer pairs (or k samples from the unpatched model) contain at least one correct answer. Across all of Llama's mistakes, picking a single layer pair at random rescues just 5%, roughly one-tenth of what all 496 pairs rescue combined. We'll compare back-patching and sampling in detail in Section 7.

<h2 id="4-another-question-s-state-rescues-as-often" markdown="span">4 Another question's state rescues as often</h2>

If the later layer's state helps because it carries information specific to the current question, the state of a different question should rescue fewer mistakes. To test this, we pick, for each mistake, one other question of the same type (usually sharing the same two relations, such as *country of origin* and *currency*) that has a different answer. At every layer pair, we then patch in that question's state instead of the question's own.

On Llama, this control rescues just as many mistakes as patching the question's own state (49% vs. 48%). On Falcon, another question's state even rescues *more* mistakes than the own state (59% vs. 54%).

Figure 2 shows the difference between the two states for every way we choose layer pairs. Whether we evaluate all pairs, a single random pair, or the top pairs selected on separate questions (Section 7), another question's state never performs significantly worse. The only exception under back-patching is a single fixed layer pair in Llama (Section 8).

<div class="dt-fig-light dt-has-dark">{% include figure.liquid path="assets/img/2027-04-30-back-patching-rescues/figure2_parity.svg" class="img-fluid" alt="Forest plot of the share of mistakes rescued by another question's state minus the own state, for Llama-3-8B and Falcon3-7B. For all pairs, one random pair, and 1, 4, or 16 chosen pairs, the dots sit at or to the right of zero; only the fixed pair in Llama sits slightly to the left." %}</div>
<div class="dt-fig-dark">{% include figure.liquid path="assets/img/2027-04-30-back-patching-rescues/figure2_parity-dark.svg" class="img-fluid" alt="Forest plot of the share of mistakes rescued by another question's state minus the own state, for Llama-3-8B and Falcon3-7B. For all pairs, one random pair, and 1, 4, or 16 chosen pairs, the dots sit at or to the right of zero; only the fixed pair in Llama sits slightly to the left." %}</div>

<div class="caption" markdown="span">Figure 2: Back-patching in another question's state matches the question's own state across settings, except at one fixed layer pair in Llama. Dots show how much more (or less) another question's state rescues compared with the own state. Chosen pairs are selected on one half of the mistakes and tested on the other; bars show 95% bootstrap intervals.</div>

## 5 The comparison can see content

A tie between the two states would mean little if these states didn't carry any question-specific information in the first place. However, with another question's state patched in, the model often gives *that* question's answer instead of its own. Among mistakes whose other question Llama answers correctly, this happens at one or more layer pairs for 70%, compared with 13% when we patch in the question's own state (Falcon: 73% vs. 23%). The patched states therefore do carry information specific to their question.

Next, we test a setup where the question's own state should clearly win, because only the patched state can tell the model the bridge entity. Specifically, we take the hidden state at the end of the first hop ("the country of origin of Final Fantasy IV") and patch it into a *relation-only prompt* ("the currency of").<d-footnote markdown="span">Ghandeharioun et al. (2024) <d-cite key="ghandeharioun2024patchscopes"></d-cite> introduce this exact setup as the chain-of-thought Patchscope.</d-footnote> Because the prompt never hints at which country is meant, the model can only arrive at "yen" if the patched state supplies "Japan".

We run this setup on a random sample of mistakes from Llama.<d-footnote markdown="span">Specifically, we sample 200 mistakes and exclude the 39 that the relation-only prompt already solves without any patch.</d-footnote> Evaluated with the same 496 layer pairs and 10-token outputs as back-patching, the question's own state far outperforms another question's state, rescuing 58% compared to just 27%. By contrast, standard back-patching on that exact same subset shows virtually no gap (45% vs. 43%), so its rescues do not seem to depend on question-specific content.

So why does the own state lose its advantage in standard back-patching? We suspect this happens because back-patching modifies only the last token, meaning later layers can still read the entity from earlier positions in the prompt. The relation-only prompt removes that route altogether.<d-footnote markdown="span">Similarly, Yu et al. (2025) <d-cite key="yu2025backattention"></d-cite> allow an early layer to attend to later states at other positions, which improves accuracy on five reasoning datasets.</d-footnote>

## 6 What gets rescued: near misses

If the question's own hidden state isn't what drives these rescues, what is? Looking at the mistakes that back-patching rescues, we find that the unpatched model already gets almost all of them right at least once when sampled repeatedly.

We call a mistake a *near miss* if the correct answer appears at least once when we sample the unpatched model as many times as back-patching tries layer pairs (496 times for Llama, 378 for Falcon). While 78% of Llama's mistakes are near misses, 96% of the mistakes that back-patching rescues are, so its rescues concentrate on mistakes the model already gets right some of the time.

As Figure 3 shows, the more often the unpatched model already samples the right answer, the more likely back-patching rescues the mistake. On Llama, back-patching rescues 184 (59%) of the 313 near misses, but only 7 (8%) of the 86 mistakes whose answer never appears during sampling. By contrast, it rescues every mistake whose answer appears in at least 10% of samples.

Even a completely content-free control follows the exact same pattern. Specifically, our *random displacement* control moves the hidden state in a random direction by the same distance that back-patching would move it,<d-footnote markdown="span">Back-patching replaces the target layer's state with the source layer's, which moves it by the distance between the two states. Our random displacement control instead adds a vector of exactly that length to the target layer's state, pointing in a uniformly random direction.</d-footnote> with a new direction for every question and layer pair. 

Across all layer pairs, it rescues 70% of Llama's mistakes and 76% of Falcon's, compared with 48% and 54% for back-patching. At every sampling frequency, and for both models, this random shift rescues at least as many mistakes as back-patching, or more.

Back-patching's rescues therefore don't need the question's content: a random push of the same size rescues at least as many mistakes, mostly by nudging near misses toward an answer the model already gives when sampled.

<div class="dt-fig-light dt-has-dark">{% include figure.liquid path="assets/img/2027-04-30-back-patching-rescues/figure3_near_miss.svg" class="img-fluid" alt="Two panels, Llama-3-8B and Falcon3-7B, plotting the share of mistakes rescued against how often the unpatched model's samples contain the answer, in five bins from never to at least 10%. Across back-patching, another question's state, and random displacement, rescue rates climb from near zero to nearly one, with random displacement leading in most bins." %}</div>
<div class="dt-fig-dark">{% include figure.liquid path="assets/img/2027-04-30-back-patching-rescues/figure3_near_miss-dark.svg" class="img-fluid" alt="Two panels, Llama-3-8B and Falcon3-7B, plotting the share of mistakes rescued against how often the unpatched model's samples contain the answer, in five bins from never to at least 10%. Across back-patching, another question's state, and random displacement, rescue rates climb from near zero to nearly one, with random displacement leading in most bins." %}</div>

<div class="caption" markdown="span">Figure 3: Across all three interventions, a mistake is far more likely to be rescued the more often the unpatched model already samples the right answer. Mistakes are grouped by the share of the unpatched model's samples that contain the correct answer (496 samples per mistake on Llama, 378 on Falcon); bars show 95% intervals.</div>

## 7 Plain resampling rescues even more

Given that nearly all rescues come from near misses, the natural baseline is resampling: sampling the unpatched model as many times as back-patching tries layer pairs. Indeed, plain resampling rescues the most mistakes of all the methods we compare (for k ≥ 3, Figure 4).

When layer pairs are drawn at random, back-patching rescues the fewest mistakes, or ties for the fewest, at every number of attempts. For example, given 16 attempts on Llama, back-patching rescues 23% of mistakes, whereas resampling rescues 41%. This gap grows with the number of attempts.

<div class="dt-fig-light dt-has-dark">{% include figure.liquid path="assets/img/2027-04-30-back-patching-rescues/figure4_rescue_vs_k.svg" class="img-fluid" alt="Two panels plotting the share of mistakes rescued against attempts per question on a log scale, for resampling, random displacement, another question's state, and back-patching. All curves rise with more attempts; back-patching is lowest throughout, and resampling is highest from a few attempts on. A diamond marks the paper's 47% at the end of Llama's back-patching curve." %}</div>
<div class="dt-fig-dark">{% include figure.liquid path="assets/img/2027-04-30-back-patching-rescues/figure4_rescue_vs_k-dark.svg" class="img-fluid" alt="Two panels plotting the share of mistakes rescued against attempts per question on a log scale, for resampling, random displacement, another question's state, and back-patching. All curves rise with more attempts; back-patching is lowest throughout, and resampling is highest from a few attempts on. A diamond marks the paper's 47% at the end of Llama's back-patching curve." %}</div>

<div class="caption" markdown="span">Figure 4: When layer pairs are drawn at random, back-patching rescues the fewest mistakes, or ties for the fewest, at every number of attempts. From 3 attempts onward, plain resampling rescues the most. Each curve shows the share of mistakes rescued within k attempts, with the diamond marking the paper's 47% and shaded bands showing 95% intervals.</div>

The authors state that "significant gains can be made by correctly choosing the source and target layers". To test this, we rank layer pairs by how many mistakes they rescue on one half of our mistakes, and evaluate the top 1, 4, or 16 pairs on the held-out half.

With a single attempt, choosing the best layer pair roughly matches one sample, rescuing 8% of held-out Llama mistakes compared to 6% for a single sample. With 16 attempts, however, resampling rescues more in every setting we tested. And again, layer pairs chosen the same way for another question's state rescue just as many mistakes, or more (Figure 5).

<div class="dt-fig-light dt-has-dark">{% include figure.liquid path="assets/img/2027-04-30-back-patching-rescues/figure5_chosen_pairs.svg" class="img-fluid" alt="Two panels showing the share of held-out mistakes rescued with 1, 4, and 16 attempts, for back-patching with chosen pairs, back-patching with random pairs, another question's state with chosen pairs, and resampling. With one attempt, a chosen pair and one sample rescue about as many; with 16 attempts, resampling is highest in both models, and another question's chosen pairs are at least as high as back-patching's." %}</div>
<div class="dt-fig-dark">{% include figure.liquid path="assets/img/2027-04-30-back-patching-rescues/figure5_chosen_pairs-dark.svg" class="img-fluid" alt="Two panels showing the share of held-out mistakes rescued with 1, 4, and 16 attempts, for back-patching with chosen pairs, back-patching with random pairs, another question's state with chosen pairs, and resampling. With one attempt, a chosen pair and one sample rescue about as many; with 16 attempts, resampling is highest in both models, and another question's chosen pairs are at least as high as back-patching's." %}</div>

<div class="caption" markdown="span">Figure 5: A single chosen layer pair rescues about as many mistakes as one sample, but with 16 attempts resampling rescues more, and pairs chosen for another question's state do at least as well as those chosen for the own state. Filled markers show chosen pairs, open markers random pairs. Pairs are chosen on one half of the mistakes and tested on the other (195 on Llama, 213 on Falcon); bars show 95% intervals.</div>

Biran et al. also evaluate back-patching at a second position: the last token of the first entity ("IV" in "Final Fantasy IV"). There, too, resampling rescues more than back-patching with the same number of attempts: 36 points more on Llama and 24 on Falcon across all layer pairs.

<h2 id="8-where-the-question-s-own-state-rescues-more" markdown="span">8 Where the question's own state rescues more</h2>

There is one setting where the question's own state *does* rescue more than another question's state, although the gap is small in absolute terms.

We choose a single layer pair on one half of our main set of mistakes and test it on 3,319 further Llama mistakes.<d-footnote markdown="span">Specifically, we select the pair with the most back-patching rescues among pairs whose source lies in the upper half of the layers and at least 8 layers above the target. For Llama, this is source layer 30 and target 14 (Falcon: 24 and 5).</d-footnote> On this held-out set, the question's own state rescues 7.9% of mistakes, compared to 4.3% for another question's state. By contrast, selecting a pair the same way on Falcon shows no advantage for the own state (12.8% vs. 12.7%). We view that Llama pair as evidence for the paper's "sometimes": at some layers, the question's own state does help.

## 9 Limits and what we do not claim

Our experiments cover two base models on the original paper's dataset, and our main parity result applies specifically to patching at the last token. While we closely reproduce the authors' results, we ran both models in bf16 rather than the paper's fp32, and therefore cannot rule out that lower numerical precision contributes to our results.

Importantly, we do not claim that late states carry no content, that these findings generalize to all language models, or that the paper's account of late bridge resolution (their Sections 3–5) is wrong; we did not test it.

## 10 What to check

When an intervention counts as working if any one of many attempts succeeds, we suggest four checks of whether the *ingredient* its claimed mechanism relies on (for back-patching, the question's own state) actually matters:

1. **Count the attempts.**<br>Report the success rate as a curve over the number of attempts, from one to all, both for randomly drawn settings and for settings chosen on held-out data (Sections 3 and 7).
2. **Beat simple baselines at the same number of attempts.**<br>Compare against resampling the unmodified model and against the intervention without its proposed ingredient, such as another input's state or a random direction of the same size (Sections 4, 6, and 7).
3. **Verify that the control isn't blind.**<br>Test a setting where the proposed ingredient is the only source of the needed information and confirm that the same control falls behind there, keeping everything except the ingredient identical (Sections 5 and 8).
4. **Look for near misses.**<br>Group the failures by how often the unmodified model already samples the right answer, and report the success rate per group (Section 6).

## 11 Related work

Our rescue rate with k attempts is the pass@k statistic. Yue et al. (2025) <d-cite key="yue2025rlreasoning"></d-cite> apply pass@k to show that reinforcement learning helps models mostly at few attempts, and that the base model also solves the additional problems when sampled often enough. Back-patching shows a similar pattern, mostly surfacing answers that the model already gives when sampled.

Earlier work on activation patching already demonstrates that conclusions depend heavily on the choice of baseline input (Zhang and Nanda, 2023 <span class="cite-nobr"><d-cite key="zhang2023patching"></d-cite>)</span> and that subspace interventions can produce illusory explanations (Makelov et al., 2023 <span class="cite-nobr"><d-cite key="makelov2023subspace"></d-cite>).</span> 

Venhoff et al. (2025) <d-cite key="venhoff2025toolate"></d-cite> apply back-patching to vision-language models and find that it recovers 13% of the accuracy gap to the language backbone, while patching backbone states at random positions recovers 16%.

Matching the inference budget across baselines is standard practice for test-time methods like self-correction (Huang et al., 2024 <span class="cite-nobr"><d-cite key="huang2024selfcorrect"></d-cite>)</span> and best-of-N jailbreaking (Hughes et al., 2025 <span class="cite-nobr"><d-cite key="hughes2025bon"></d-cite>),</span> but the activation-patching guides we checked (Zhang and Nanda, 2023; Heimersheim and Nanda, 2024 <span class="cite-nobr"><d-cite key="heimersheim2024patching"></d-cite>)</span> do not discuss it.

Building on this work, we introduce a control matched on both layer pairs and attempt budgets, and show that a published rescue rate no longer supports its mechanistic claim once that control is applied. In Section 10, we distill this into four checks for any intervention evaluated across many attempts.

Our code, data, and the scripts for all figures are in our anonymous repository <https://anonymous.4open.science/r/back-patching-rescues/>.

*AI-use note:* All text was written by the authors; AI was used sparingly to improve grammar and the flow of individual sentences. Code, experiments, and figures were created together with Claude Opus 5.5.
