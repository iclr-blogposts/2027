---
layout: distill
title: "How Big an Effect Can an Average Hide? Three Checks for Cheap Stand-ins in LLM Social Simulations"
description: Social simulations often swap the language model for a cheaper surrogate and judge the swap by average error. In one recorded experiment the average error hid that the surrogate had lost the whole average effect of rewording a message, and once that was repaired, the average effect hid that the surrogate did not respond in the situations where the language model does. We give a table for how large an effect an average error can hide, and three checks that cannot stand in for one another.
date: 2027-04-30
future: true
htmlwidgets: true
hidden: true

# Anonymize when submitting
authors:
  - name: Anonymous

bibliography: 2027-04-30-what-an-average-hides.bib

toc:
  - name: The question
  - name: A surrogate and its score
  - name: What changes when the message changes
  - name: Why the score did not notice
  - name: Giving the text back
  - name: The average effect is an average too
  - name: Is this one model's habit?
  - name: Using the three checks
  - name: Limits
  - name: Methods
---

## The question

More and more social simulations use language models to decide what individual agents do. Calling an LLM at every step gets expensive fast, so larger runs usually swap in a cheaper surrogate trained on the model's past outputs, then judge that surrogate by how close its predictions are on average. This post walks through one recorded experiment to see what that average can miss.

In our run, standard aggregate metrics hid two separate failures in a row. First, a surrogate with completely ordinary average error missed the average effect of changing a message's wording altogether. Second, once we gave it text features and got most of that average effect back, it still failed to track where the language model actually responded. It moved most situations by a similar amount instead of picking out the ones where wording mattered.

The setup is intentionally small: a synthetic campus of 50 students and messages that either hedge or don't. All the agents, messages, and probabilities are synthetic. We're testing surrogate fidelity: does a cheap stand-in act like the language model it replaces? Whether that language model acts like real people is a separate question, and this post leaves it alone.

## A surrogate and its score

Say you're studying how a message spreads through a network of 50 synthetic students. Every time a student sees a message, a language model (the teacher, starting with GPT-5.4 mini) reads a short description of the student, the sender, and the message, then outputs a probability that the student will reshare it. The simulation flips a weighted coin with that probability, and each reshare passes the message along to more neighbors.

Querying an LLM at every step doesn't scale very far, so bigger simulations normally swap in something cheaper fitted to its past answers: a small trained model <d-cite key="guan2025lightsociety"></d-cite>, distilled decision rules <d-cite key="zhang2026sense"></d-cite>, a lookup table <d-cite key="li2026genworld"></d-cite>, or a single call shared across a cluster of similar agents <d-cite key="chopra2025limits"></d-cite>. Our baseline surrogate, R0, is a logistic regression trained on 27 numeric features: student traits, how many neighbors have already shared the message, the topic, and numeric ratings for urgency, credibility, and controversy. It never sees the actual message text.

That's a pretty standard design in published systems: relying on agent profiles, discrete states, and summary scores instead of raw text. If your research question doesn't depend on phrasing, leaving the text out is a completely reasonable shortcut. You only run into trouble when you take a simulation built that way and use it to test an intervention that does depend on phrasing.

Usually, you'd check a surrogate like R0 by looking at its average prediction error. On ordinary simulation rows, R0 gets a mean KL regret of 0.0368 nats against the teacher, which is the kind of number people normally use to decide whether a surrogate is good enough.

## What changes when the message changes

Prediction error asks how close a surrogate's numbers are overall, while an experiment asks a counterfactual question: what changes when the message changes?

To isolate wording, we paused the simulation right before a decision and froze everything else: the student, their friends, who had already shared the post, and every other byte of the prompt. Only the quoted message changed between a hedged and a non-hedged version, and we ran each version past the teacher three times.

Here's one recorded decision, picked because it sits closest to the median teacher shift across our 60 test cases. Flip between the two wordings to see how each model reacts.

<div class="l-page">
  <iframe src="{{ 'assets/html/2027-04-30-what-an-average-hides/fig_one_decision.html' | relative_url }}" frameborder="0" scrolling="no" height="690px" width="100%"></iframe>
</div>
<div class="caption">
  One recorded decision. A first-year biology student receives an internship message from a dorm acquaintance. The teacher's value changes with the wording; R0's does not. Teacher values are means of three calls per wording. The R0 value is its out-of-fold prediction for this situation, the one nearest the median response of the 60.
</div>

Here, the teacher moves from 12% to 18%, while R0 sits flat at 22.7%. You don't actually need an experiment to know R0 does this everywhere: across all 60 message pairs, its 27 numeric inputs are identical for the hedged and non-hedged versions. Since both messages produce the exact same input vector, any model restricted to those 27 features has to output the exact same probability for both, no matter how you train it or how much data you throw at it.

What you do need to measure is how big a shift R0 is throwing away. We ran the paired test across 60 frozen situations, 12 for each of five topics. Click any column below to read its two messages.

<div class="l-page">
  <iframe src="{{ 'assets/html/2027-04-30-what-an-average-hides/fig_sixty_situations.html' | relative_url }}" frameborder="0" scrolling="no" height="1060px" width="100%"></iframe>
</div>
<div class="caption">
  The teacher's stated reshare probability under the two wordings, in all 60 situations. Dots are means of three calls. Each topic has one message pair at each of three credibility levels (15 pairs in total), so situations in the same topic and tier share their wording.
</div>

Across all 60 situations, the non-hedged wording raised the teacher's mean reshare probability by 8.66 percentage points (95% bootstrap interval: 6.06 to 11.41). The shift varies a lot from one situation to the next (positive in 45 cases, zero in 7, and negative in 8), and it tracks message credibility pretty closely. High-credibility messages shift by 15.0 percentage points on average, mid-credibility ones by 8.3, and low-credibility ones by 3.2, a high-versus-low gap of 11.8 points (95% interval: 6.7 to 17.1). Because situations in the same topic and tier reuse a wording template, the right randomization test shuffles whole templates rather than individual rows, and even with just 15 templates that still gives p = 0.008.

So the teacher isn't just adding a flat bump across the board; it's reacting much more strongly in high-credibility situations. R0 drops all 8.66 points of that effect by construction. The real surprise is that R0's evaluation score barely flinched.

## Why the score did not notice

On ordinary simulation rows, R0's KL regret is 0.0368 nats. On the 60 paired situations, where its response to wording is zero every single time, its KL regret is 0.0381 nats. Dropping nearly nine percentage points of treatment effect nudges the average error by just 0.0013 nats.

To see why the penalty is so tiny, look at the bind R0 is in. Since it can't tell the two messages apart, it has to output one shared probability $$q$$ for both. Drag the diamond below to try different compromise values and see how close a single number can get to both teacher answers.

<div class="l-page">
  <iframe src="{{ 'assets/html/2027-04-30-what-an-average-hides/fig_shared_answer.html' | relative_url }}" frameborder="0" scrolling="no" height="880px" width="100%"></iframe>
</div>
<div class="caption">
  One shared answer for two teacher answers. The diamond explores a hypothetical probability and does not retrain the model. The teacher gap is in percentage points and the error is KL regret in nats.
</div>

The total error splits neatly into two parts. One part depends on where you drag the diamond; that is ordinary fitting error, which better training can shrink. The other is an irreducible floor you pay for giving one answer to two different prompts. Because that floor depends only on the teacher's two probabilities, you can compute it before training any surrogate at all.

The best compromise prediction is the midpoint $$m$$ of the two teacher means, and the average KL regret splits cleanly into the error of $$q$$ around that midpoint plus the floor:

$$
\tfrac12\,\mathrm{KL}(p_1 \,\|\, q) + \tfrac12\,\mathrm{KL}(p_2 \,\|\, q) \;=\; \mathrm{KL}(m \,\|\, q) + \mathrm{JSD}(p_1, p_2), \qquad m = \tfrac12 (p_1 + p_2).
$$

This is the classic Bregman divergence decomposition around the mean <d-cite key="banerjee2005bregman"></d-cite>, written for KL divergence so the floor comes out as the Jensen-Shannon divergence (JSD) <d-cite key="lin1991divergence"></d-cite>. What makes it useful in practice is timing, because it separates two very different kinds of failure that show up in this post. Some failures follow straight from what a surrogate is allowed to read: they hold for any training algorithm and any dataset size, so you can catch them from the feature list and teacher pairs before fitting anything. R0's flat zero response and its JSD floor fall into that bucket. Other failures are empirical. You only see them once you test a fitted model, and a better architecture or training set might fix them.

Across our 60 pairs, R0's total error of 0.0381 nats breaks down into 0.0269 nats of removable fitting error and 0.0112 nats from the wording floor. Most of R0's error on these pairs has nothing to do with wording.

<div class="l-page">
  <iframe src="{{ 'assets/html/2027-04-30-what-an-average-hides/fig_per_situation_cost.html' | relative_url }}" frameborder="0" scrolling="no" height="720px" width="100%"></iframe>
</div>
<div class="caption">
  Floor and removable error in each of the 60 situations, original teacher. Switch the view to see the cost of each response or the error in each situation.
</div>

### Why the floor is small, and a table you can take home

KL regret comes from the logarithmic scoring rule <d-cite key="gneiting2007scoring"></d-cite>, which penalizes small probability errors quadratically. For a small shift $$\Delta$$ around a base rate $$m$$, a second-order approximation gives a floor of roughly $$\Delta^2 / [8m(1-m)]$$, which grows with the square of the shift and ignores its sign. Around a 23% base rate, an 8.66-point shift costs only about 0.005 nats. Our measured average floor is higher, at 0.0112 nats, because a handful of large shifts pull the average up.

Flipping that formula around gives a handy sanity check: if you're willing to live with a certain amount of average KL error, how big a missing treatment effect could be hiding inside it?

| Average error you would not notice | Base rate 10% | Base rate 23.5% | Base rate 50% |
|---|---|---|---|
| 0.001 nats | 2.7 points | 3.8 points | 4.5 points |
| 0.002 nats | 3.8 | 5.4 | 6.3 |
| 0.005 nats | 6.0 | 8.5 | 10.0 |
| 0.010 nats | 8.4 | 11.9 | 14.1 |
| 0.020 nats | 11.7 | 16.8 | 19.9 |

<div class="caption">
  Largest response that a model giving one shared answer can hide under a given error floor. These are exact values for one pair of answers placed symmetrically around the base rate, computed from the formula with no data involved. 23.5% is the mean base rate of our 60 situations.
</div>

You can play with other tolerances and base rates below.

<div class="l-page">
  <iframe src="{{ 'assets/html/2027-04-30-what-an-average-hides/widget_conversion.html' | relative_url }}" frameborder="0" scrolling="no" height="770px" width="100%"></iframe>
</div>
<div class="caption">
  Drag the two sliders. The curve is the exact relation for one pair; grey dots are the six teachers introduced later in the post (mean floor against the root-mean-square of their responses), each at its own base rate.
</div>

Since the square law is an approximation, we checked it against the 360 situation pairs from all six language models tested later in the post. On the 272 pairs with a nonzero shift, it stays within 10% of the exact floor on 85% of pairs (median ratio 0.993) and never overshoots. Where it does fall short, by up to 28% on 56 pairs, one of the teacher's probabilities landed at or near zero on a coarse reporting grid. Both the table and the widget above use the exact JSD calculation.

When you move from a single pair to a whole batch of situations, keep in mind that the mean floor tracks the root-mean-square (RMS) shift rather than the plain average, because big shifts get hit much harder by the quadratic penalty. In our data, just the 10 situations with the biggest floors account for 51% to 70% of the total floor. For GPT-5.4 mini, a mean floor of 0.0112 nats lines up with an RMS shift of 13.4 points and a mean shift of 8.66 points.

This gap between good average fit and faithful behavior shows up elsewhere in the literature too. In the surrogate behind a billion-agent simulation, the checkpoint with the best per-sample F1 wasn't the one that best matched the teacher's overall rate of stance changes <d-cite key="guan2025lightsociety"></d-cite>. Distillation papers have noticed the same thing: student models can generalize well while still being unfaithful to their teacher's actual predictions <d-cite key="stanton2021distillation"></d-cite>, and model compression can keep average accuracy steady while quietly erasing rarer cases <d-cite key="mohammadshahi2022compressed"></d-cite>.

> <img src="{{ 'assets/img/2027-04-30-what-an-average-hides/mascot_r0.svg' | relative_url }}" alt="" width="46" style="float:left;margin:2px 14px 0 0"> **Takeaway.** A surrogate that can't see the wording has zero response to it no matter how well you train it, yet losing an 8.66-point shift only added 0.0112 nats to R0's average error. Near a 23% base rate, an average error of 0.01 nats is plenty big enough to hide a 12-point effect.

## Giving the text back

If leaving out the text is what forced the zero response, putting text features back in should fix it. Using the same training data and fitting setup, we built three new models that each tack one extra feature block onto R0's 27 numbers: a framing-label model (R1) that gets an explicit flag for which framing was used, an embedding model (R2) that gets a sentence embedding of the message, and a compressed-embedding model (R3) that gets the first 32 principal components of that embedding. Since R3 tracks R2 almost everywhere, it shows up in the plots and tables while we stick to R1 and R2 in the text.

Sure enough, once wording is in the inputs, both R1 and R2 start responding, which confirms that R0's flat line really was an input blind spot. Against the teacher's 8.66-point average shift, the label model moves by 7.5 points (87%) and the embedding model moves by 7.0 points (81%). If all you wanted from the simulation was the overall average effect of hedging, you might stop right here: average prediction error stays low, and one new feature block recovers over four fifths of the treatment effect.

## The average effect is an average too

Getting the average right turns out to be the easy part, because a model can nail the mean just by bumping every situation up by roughly the same amount. The teacher doesn't act like that. It shifts by 15 points on high-credibility messages versus 3 points on low-credibility ones, and goes in the opposite direction in 8 situations. So the third check asks a harder question: does the surrogate actually move in the specific situations where the teacher moves?

The scatter plot below puts the teacher's shift against each surrogate's shift across all 60 situations. A model that tracked the teacher everywhere would line up right along the dashed diagonal.

<div class="l-page">
  <iframe src="{{ 'assets/html/2027-04-30-what-an-average-hides/fig_follow.html' | relative_url }}" frameborder="0" scrolling="no" height="820px" width="100%"></iframe>
</div>
<div class="caption">
  Response to the wording in each of the 60 situations, teacher against surrogate, in percentage points. The dashed line is a surrogate that matches the teacher in every situation; the solid line is the fitted slope. For R0 every dot lies on zero by construction. For R1 to R3 the positions are out-of-fold predictions. Use the selector to inspect the five additional teachers introduced below; for those five, surrogates were trained on prompts from trajectories driven by GPT-5.4 mini, each answered once.
</div>

With just the framing label (R1), the points lift off the horizontal axis almost as a block and stay nearly flat: right average, wrong pattern. With sentence embeddings (R2), the cloud starts tilting upward, though it's still well shy of the diagonal. Regressing the surrogate's shift on the teacher's shift across the 60 situations gives a slope where 1 means full tracking and 0 means none at all. R1 gets a slope of 0.13 (95% interval: 0.08 to 0.19), while R2 gets 0.42 (0.30 to 0.56), meaning when the teacher moves an extra 10 points, the embedding model moves about 4.

Looking straight at the per-situation shift error tells the same story. R0 is off by an average of 9.7 percentage points per situation; R1 only brings that down to 7.1 points, and R2 to 6.9. Even after recovering more than 80% of the average effect, both models shave off less than a third of the error on individual situations.

We also couldn't see any transfer to unseen wording. In 23 of the 60 situations, neither version of the message showed up in the training data, and on those rows the 95% interval for the slope includes zero for every text-aware model. Those 23 cases happen to be low-credibility situations where the teacher's own shifts are small, so we can't cleanly tell failed transfer apart from a weak signal, but there's no sign of transfer here.

### A small trap: sign agreement

It's tempting to summarize situation-level fidelity by checking how often the surrogate moves in the same direction as the teacher. On that metric, R1 scores 85%, which sounds impressive until you notice that R1 predicts the same sign on all 60 situations, so a trivial rule that always guesses "hedging lowers resharing" also gets 85%. R2 scores 81%, worse than that constant guess. When the teacher's effect is positive most of the time, raw sign agreement mostly tells you the classes are imbalanced. It carries almost no information about whether the surrogate tracks variation across situations.

### What kind of result this is

Unlike R0's flat zero, the low slopes on R1 and R2 aren't forced by the inputs alone, since the wording is right there in R2's embedding. Part of the gap comes from the model class we picked. Our surrogates are additive logistic regressions with no interaction terms between the text features and the rest of the vector. For any fixed pair of messages, an additive logistic model shifts the log-odds by the exact same amount regardless of who's reading the post, so any variation across situations has to come from differences between message templates or where a case sits on the sigmoid curve. If the effect of hedging depends on student traits or context, a model like this has a hard time representing it. A nonlinear model, explicit interaction terms, or training data augmented with counterfactual pairs might push that slope up; we didn't test them here.

That dependence on model class doesn't make the third check any less important. It's actually the whole reason to run it. Both R1 and R2 see the text and both pass the average-effect check, and you only see how much of the teacher's behavior is still missing once you check situation by situation.

> <img src="{{ 'assets/img/2027-04-30-what-an-average-hides/mascot_r0_peek.svg' | relative_url }}" alt="" width="46" style="float:left;margin:2px 14px 0 0"> **Takeaway.** Giving the surrogate text features fixes the structural zero and brings back more than 80% of the average wording effect, but it follows the teacher less than half of the way from one situation to the next and shows no visible transfer to unseen wording. A richer model class might do better; our linear surrogates didn't.

## Is this one model's habit?

So far, everything above comes from one language model, one pair of phrasings per template, and 360 API calls. To see if this is a broader pattern or just a quirk of GPT-5.4 mini, we expanded the experiment in two directions: we ran the same 60 pairs on five more models from three other providers (plus a repeat run of GPT-5.4 mini five months later at 10 calls per wording), and we wrote three rewrites for every hedged and non-hedged message, giving four wordings on each side and 16 possible pairings.

<div class="l-page">
  <iframe src="{{ 'assets/html/2027-04-30-what-an-average-hides/fig_teachers_effect.html' | relative_url }}" frameborder="0" scrolling="no" height="600px" width="100%"></iframe>
</div>
<div class="caption">
  Stated reshare probability, non-hedged minus hedged wording, mean over 60 situations. Lines are 95% bootstrap intervals. The grey band spans the smallest and largest of the 16 wording pairings. GPT-5.4 mini is a pinned snapshot at temperature 0; Claude Haiku 5.5 does not accept a temperature setting; the four open models are unpinned hosted aliases at temperature 0. Reasoning is disabled throughout. The rewrites were drafted and checked by AI tools; no human annotator reviewed them.
</div>

| Teacher | Original pair (points) | 95% interval | Positive / zero / negative situations | All 16 pairings positive? |
|---|---|---|---|---|
| GPT-5.4 mini (December, 10 calls) | 9.3 | 6.9 to 12.0 | 49 / 5 / 6 | yes |
| Qwen3 | 8.5 | 5.4 to 12.1 | 41 / 12 / 7 | yes |
| Gemma 12B | 7.4 | 5.0 to 10.1 | 29 / 30 / 1 | yes |
| Gemma 31B | 6.4 | 4.4 to 8.4 | 32 / 27 / 1 | yes |
| DeepSeek V4 Flash | 4.3 | 2.8 to 5.9 | 39 / 14 / 7 | yes |
| Claude Haiku 5.5 | 2.8 | 1.5 to 4.2 | 41 / 0 / 19 | yes |

The direction holds across all six teachers and all 16 wording pairings, though the size varies by about a factor of three, from 2.8 points on Claude Haiku 5.5 up to 9.3 points on the December run of GPT-5.4 mini. GPT-5.4 mini is pretty consistent over time too, with its December per-situation shifts correlating at 0.93 with July.

Rewording within the same framing moves the needle a lot less than switching framing: pairs inside the same framing differ by 1.5 to 3.4 points on average, compared with 4.5 to 11.1 points across framings. When we added two extra framings of the same messages, one leaning on social proof and one on first-hand experience, both landed right near the non-hedged wording for every teacher, leaving the hedged version at the bottom every time. What these models are reacting to is the hedge itself.

We also checked whether the JSD floor could just be call-to-call sampling noise, since LLMs don't always give the exact same answer twice. Shuffling the wording labels across repeated calls inside each situation gives you the floor you'd expect from noise alone.

<div class="l-page">
  <iframe src="{{ 'assets/html/2027-04-30-what-an-average-hides/fig_floor_vs_noise.html' | relative_url }}" frameborder="0" scrolling="no" height="650px" width="100%"></iframe>
</div>
<div class="caption">
  Mean floor over 60 situations against the floor expected from call-to-call noise alone, in millinats (0.001 nats). Lines are 95% bootstrap intervals. Calls per wording: 3 (July), 10 (December run of GPT-5.4 mini), 5 (other teachers); more calls lower the noise reference.
</div>

For every teacher, 78% to 93% of the measured floor sits above the noise baseline. Going from 3 to 10 calls per wording on GPT-5.4 mini leaves its floor basically untouched (0.0113 vs. 0.0112 nats) while cutting the noise reference by two thirds.

### The first check, six times

Refitting the text-blind R0 model to each of the six teachers gives the same quiet error scores.

<div class="l-page">
  <iframe src="{{ 'assets/html/2027-04-30-what-an-average-hides/fig_average_score.html' | relative_url }}" frameborder="0" scrolling="no" height="560px" width="100%"></iframe>
</div>
<div class="caption">
  Average error of the text-blind model R0, refitted to each teacher. Ordinary-row error is out-of-fold on 4,350 archived simulation prompts; pair error is on the 60 frozen situations. The two sets of rows differ and no equivalence test was run. For teachers other than GPT-5.4 mini, the simulation prompts come from trajectories driven by GPT-5.4 mini, and each was answered once.
</div>

| Teacher | Ordinary rows | The 60 pairs | of which floor |
|---|---|---|---|
| GPT-5.4 mini | 36.8 | 38.1 | 11.2 |
| Qwen3 | 69.9 | 63.8 | 23.2 |
| Gemma 12B | 51.8 | 56.9 | 16.6 |
| Gemma 31B | 40.7 | 49.2 | 14.7 |
| DeepSeek V4 Flash | 19.7 | 19.2 | 3.6 |
| Claude Haiku 5.5 | 13.0 | 11.6 | 2.7 |

<div class="caption">
  Mean KL error of R0 in millinats.
</div>

Across the six models, R0's error on the 60 pairs lands anywhere from 11% below to 21% above its ordinary-row error, with the two Gemma models at the top end. None of those six numbers would tip you off that the surrogate's response to wording is zero.

### The second and third checks, six times

Once text features are in, the surrogates pick up 33% to 88% of each teacher's average response, usually over 60%. Situation-level tracking stays weak across the board.

<div class="l-page">
  <iframe src="{{ 'assets/html/2027-04-30-what-an-average-hides/fig_refit_slope.html' | relative_url }}" frameborder="0" scrolling="no" height="660px" width="100%"></iframe>
</div>
<div class="caption">
  Slope of each surrogate's response on the teacher's response across 60 situations. Each surrogate is refitted on that teacher's answers with the same features, folds and procedure. Lines are 95% bootstrap intervals. For teachers other than GPT-5.4 mini, training prompts come from trajectories driven by GPT-5.4 mini and each was answered once, so a low slope may partly reflect that mismatch.
</div>

| Teacher | R1: framing label | R2: sentence embedding | R3: compressed embedding |
|---|---|---|---|
| GPT-5.4 mini | 0.13 [0.08, 0.19] | 0.42 [0.30, 0.56] | 0.42 [0.32, 0.54] |
| Claude Haiku 5.5 | 0.07 [0.03, 0.11] | 0.49 [0.30, 0.71] | 0.40 [0.27, 0.54] |
| Qwen3 | 0.13 [0.07, 0.23] | 0.37 [0.16, 0.55] | 0.35 [0.22, 0.50] |
| Gemma 31B | 0.21 [0.12, 0.29] | 0.20 [-0.09, 0.54] | 0.29 [0.05, 0.56] |
| Gemma 12B | 0.09 [0.02, 0.15] | 0.18 [0.02, 0.34] | 0.19 [0.04, 0.32] |
| DeepSeek V4 Flash | 0.07 [0.01, 0.12] | 0.03 [-0.12, 0.17] | 0.03 [-0.13, 0.18] |

Even with the best slope in the table, 0.49 for R2 on Claude Haiku 5.5, the surrogate moves only about half as far as the teacher from one situation to the next. Framing labels stay near 0.1 for five of the six models, and on DeepSeek V4 Flash the embedding models miss the pattern completely, landing at 0.03 with intervals straddling zero.

Per-situation shift error barely budges on the five extra teachers either. From R0 to R3 it goes from 4.0 to 3.3 points for Claude, 9.5 to 8.4 for Qwen3, 6.7 to 6.4 and 7.8 to 7.5 for the two Gemma models, and 5.1 to 5.3 for DeepSeek, with wide overlapping intervals on all of them. We didn't run paired tests, so the most we can say is that no clear drop showed up. On the 23 situations with unseen wording, every teacher and every text-aware model again has a slope interval that crosses zero.

The sign-agreement trap shows up for all six models too: no surrogate beats the constant-direction guess, and the embedding models often come in below it.

<div class="l-page">
  <iframe src="{{ 'assets/html/2027-04-30-what-an-average-hides/fig_sign_trap.html' | relative_url }}" frameborder="0" scrolling="no" height="680px" width="100%"></iframe>
</div>
<div class="caption">
  Share of situations where the surrogate's response has the same sign as the teacher's, on situations where the teacher's response is not zero (count in brackets). The grey triangle is a rule that always guesses the same direction. Lines are 95% bootstrap intervals.
</div>

> <img src="{{ 'assets/img/2027-04-30-what-an-average-hides/mascot_teacher.svg' | relative_url }}" alt="" width="46" style="float:left;margin:2px 14px 0 0"> **Takeaway.** The wording effect isn't a quirk of one model or one phrasing: its sign holds across six teachers and 16 wording pairings, even though its size varies threefold. And across all six teachers, the three checks tell the same story: average error stays quiet, text features bring back much of the mean shift, and situation-level slopes top out around 0.5.

## Using the three checks

Each of the three checks gets at a different question, and passing one doesn't mean you'll pass the next.

| Check | What it asks | What it showed here | When it can be known |
|---|---|---|---|
| 1. Prediction accuracy | How close are the predictions on average? | R0: 0.0368 nats on ordinary rows, 0.0381 on the pairs. No sign of trouble. | After fitting. |
| 2. Average effect | Does the mean response to the change match the teacher's? | R0: zero. With text: 81% to 87% for the original teacher, 33% to 88% for the others. | R0: before fitting, from the inputs. With text: only by measuring. |
| 3. Effect across situations | Does the surrogate move where the teacher moves? | R0: slope zero. With text: slopes of 0.5 at best, 0.03 for one teacher. | R0: before fitting, from the inputs. With text: only by measuring. |

R0's prediction error gave no sign of trouble while it missed the average effect completely, and the text-aware models passed the average-effect check while following the teacher less than half of the way across situations. Which check you need depends on what you're trying to claim: if you just want an overall treatment effect, the second check is the bar; if you want to study where or for whom an intervention works, you need the third.

Splitting the checks by timing makes them easy to actually use. Before fitting any surrogate, take the main contrast your study cares about, build paired prompts that differ only on that contrast, and inspect what the surrogate gets to see. If the inputs look identical on both sides of a pair, the surrogate's shift is guaranteed to be zero, and querying the teacher on those pairs hands you the JSD floor right away. That pre-fit audit can rule out a broken feature set early, even though passing it doesn't guarantee a fitted model will work. Running the trained surrogate on those same pairs, checking both its average shift and its slope across situations, catches empirical failures like the flat slopes on R1 and R2.

This paired check is narrower than validating a simulation against the real world, and it sits earlier in the pipeline. Agent-based modeling already has a big literature on matching empirical validation tests to what you're actually analyzing <d-cite key="windrum2007validation"></d-cite>, and recent LLM-simulation papers validate outputs against network structure <d-cite key="chang2025networks"></d-cite>, human responses <d-cite key="suh2026graph"></d-cite>, downstream usefulness <d-cite key="suh2026utility"></d-cite>, and survey data <d-cite key="krsteski2026valid"></d-cite>. Paired counterfactual checks come before all of that: they just ask whether your surrogate still behaves like its teacher on the contrast your study is built around. Stronger fixes train surrogates directly for interventional consistency <d-cite key="dyer2024interventionally"></d-cite> or dig into which internal mechanisms survive distillation <d-cite key="wu2024mechanisms"></d-cite>.

### What to do on Monday

1. **Name the contrast.** Pick the specific intervention your study hinges on and write a small set of paired prompts that differ only on that contrast.
2. **Audit the inputs before fitting.** If the surrogate gets identical features for both sides of a pair, stop right there. Its response will be zero, and querying the teacher on those pairs gives you the exact error floor.
3. **Check your tolerance against the JSD table.** Before deciding an average KL error is small enough, look up how big a missing effect it could hide at your base rate.
4. **Measure the shift twice after fitting.** Next to ordinary prediction error, report both the surrogate's mean shift relative to the teacher and its situation-by-situation slope.
5. **Don't report sign agreement on its own.** Always put the constant-guess baseline right next to it.

In our study, the first two steps took 360 API calls, enough to show, before fitting a single model, that R0 couldn't answer the question we built the simulation to ask.

---

## Limits

Six caveats set the boundaries on how far these results go.

First, the 60 situations are a selected subset. A later audit turned up that our selection over-sampled long cascades; reweighted estimates of GPT-5.4 mini's mean shift land between 7.3 and 8.2 points, so treat the 8.66-point figure strictly as the mean over these 60 situations, which every experiment here reuses.

Second, everything comes from one synthetic environment and one kind of intervention (message wording). Four wordings per side and four framings stretch that family a bit without leaving it.

Third, the elicitation setup is fixed: one prompt template, reasoning off, and temperature 0 wherever the provider allows it. The teachers also report probabilities on coarse grids of 7 to 25 distinct values, which is why some models show zero shift on up to half of the situations. The four open models were called through unpinned hosted aliases, though we logged the model string the server returned along with the timestamp for every call.

Fourth, every surrogate here belongs to one model class: additive logistic regression with no interaction terms on top of a small sentence embedding. The slopes we got describe that class and don't tell you what a richer nonlinear model could reach.

Fifth, surrogates for the five extra teachers were trained on simulation trajectories originally driven by GPT-5.4 mini, with one call per prompt. Some of their lower slopes may come from that trajectory mismatch rather than the features themselves.

Sixth, the rewrites and two extra framings were drafted and checked with AI tools rather than human annotators, and the low-credibility templates for the extra framings weren't blind-reviewed.

Throughout, the outcome is a stated probability from a language model. Nothing here measures how real people react or how wording changes a full diffusion rollout. We also didn't find any published paper that this issue overturns: the failure only kicks in when you ask a simulation a question that depends on features its surrogate can't see.

## Methods

The campus network has 50 synthetic students. When a student sees a message, the teacher outputs stated probabilities for believing, resharing, and attending, though the simulation only samples resharing. The confirmatory study used 60 frozen situations with three calls per message (360 calls total). Thresholds, situations, prompts, and the primary analysis plan were committed to version control before the confirmatory calls ran.

The project started as an acceptance test for replacing the teacher; that test failed, and the postmortem led to the paired design here. The two wording conditions were originally named "authority" and "hedge." Since the extra framings showed that hedging is what's actually doing the work, the text calls them "hedged" and "non-hedged," though a few figure labels still use the old names.

| Experiment | What was sent | Teachers | Calls per prompt | Valid calls |
|---|---|---|---|---|
| Original pairs | 60 situations, 2 wordings | GPT-5.4 mini | 3 | 360 |
| Repeat and other teachers | same 120 prompts | 6 | 10 for GPT-5.4 mini, 5 for others | 4,200 |
| Rewrites | 60 situations, 6 new wordings | 6 | 3 | 6,480 |
| Extra framings | 60 situations, 2 new framings | 6 | 3 | 2,160 |
| Simulation rows for refitting | 4,350 archived prompts | 5 | 1 | 21,750 |

All prompts are in English. Every API call was logged with the requested model, the server-returned model string, sampling parameters, timestamps, and raw responses. The original calls ran in July 2026 and the remaining experiments on 8 December 2026 (UTC). Surrogates are logistic regressions fitted to the teacher's stated probabilities using five-fold cross-fitting at the scenario level with nested penalty selection: R1 appends a framing indicator to the 27 base features, R2 appends the all-MiniLM-L6-v2 sentence embedding of the message, and R3 appends the first 32 principal components of that embedding, all without interaction terms. Intervals are 95% percentile bootstrap intervals over situations with 10,000 resamples unless noted otherwise. No multiple-comparison adjustments were applied across teachers, inputs, or framing pairs.

The code, prompts, recorded responses, and a table linking every reported number to its source file will be released with the final version; the link is withheld during anonymous review.
