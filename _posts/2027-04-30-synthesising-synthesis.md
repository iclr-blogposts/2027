---
layout: distill
title: "Synthesising Synthesis: Can a model failing a question tell you it's hard?"
description: Notes from building a pipeline that writes hard JEE Advanced level chemistry questions from scratch, where language models write the questions and code computes the answer keys. We test whether a ladder of progressively stronger solver models can label question difficulty, and find that on 110 reviewed questions the labels barely track an independent difficulty rating outside physical chemistry, because small models fail from missing facts and arithmetic slips rather than because a question is hard.
date: 2027-04-30
future: true
htmlwidgets: true

# Anonymize when submitting
authors:
  - name: Anonymous

# Camera-ready: replace the block above with the real authors, e.g.
# authors:
#   - name: Author Name
#     affiliations:
#       name: Institution

# must be the exact same name as your blogpost
bibliography: 2027-04-30-synthesising-synthesis.bib

toc:
  - name: Why chemistry
  - name: How a question is made
  - name: Two questions it made
  - name: Why physical chemistry costs thirteen times more
  - name: Did the difficulty labels work?
    subsections:
      - name: From a table to one number
  - name: Why failing doesn’t mean hard
  - name: "Jev: what worked, what didn’t, and why"
  - name: Other things that didn’t work
  - name: What we’d carry forward
  - name: What’s next
  - name: Code and data
  - name: Limits
---

## Why chemistry

Almost all the synthetic reasoning data we come across is maths, code, physics or fields that hinge on a structured approach, the kind wherein a program can check the answer. Chemistry is messier. A lot of it is rules with exceptions (which product, reagent, what temperature, pressure, etc.), so a generated question can read perfectly well and still have the wrong answer key.

That’s also why we think it’s worth trying. If you could generate hard chemistry questions with proper structure and difficulty gradings (along with the solutions), you’d open up a subject that synthetic data has mostly left alone. Past papers won’t get you far for there are a limited number of them and many models have already been trained on them. On 49 real JEE Advanced chemistry numericals, GPT-6 Luna solved 45, MiniMax M3 got 36 and GLM-5.3-Flash got 35. Granite 4.2 8B, a much smaller model, solved 21 of 48.

Before proceeding forward, a few names will continuously pop up throughout this paper: JEE Mains. JEE Mains is the first stage of the engineering entrance exam, Joint Entrance Exam. The people who qualify JEE Mains sit for JEE Advanced. which is why, likewise, we’ve grouped questions into difficulty bands pertaining to these exams. Jev is a small decision-based model from TypeSafe that gives probability for each option. We use it as a cheap check on whether a question reads like a real advanced one. Concept book is essentially our database, wherein we have all the material that’s required for making a JEE question or teaching JEE. Trace reader is one of the experiments we had done earlier, which essentially used to read the reasoning traces of the ladder more on that later.

We picked JEE Advanced, India’s hardest engineering entrance exam, because for one its papers and answer keys are public, the syllabus also being well defined is a bonus since that gave us the opportunity to build a great “concept book” and because we have personally sat for the exam as well. For every question we wanted an answer we could trust and some idea of how hard it was. This post is about how that went, based on 138 questions the pipeline produced.

## How a question is made

{% include figure.liquid path="assets/img/2027-04-30-synthesising-synthesis/fig1.png" class="img-fluid" alt="Diagram: three subjects enter on the left, a writer turns each into a question, code computes the key, Jev checks the level, then a ladder of three models decides difficulty; dashed arrows send questions back" %}
<div class="caption">
  Figure 1. Orange circles are language models, blue squares are code, the green dial is Jev. Dashed violet arrows send a question back.
</div>

The centrepiece on which the whole design rests is that models write the questions (with their own tweaks, we’ve added twists for physical, initial molecule chooser for organic and so on and so forth, do have a look at the code for those minor here and there’s, the purpose of this blog post isn’t to highlight these minor tweaks we’ve made but a broader conclusion we’ve arrived at) , and code decides the answers. We tested this out, we at first were having the problem generator generate the answer key as well but it was full of holes since the mistake it made during making the question was repeated, using 2 separate calls was better but not by much for the same family of models, then we finally deferred to 2 different families of models, after which we later finally had it write code to get the answer which further enhanced the correctness of the solution (physical, the code is pre-written for organic and inorganic).

After that comes the evaluation part, for that we’ve used a 3 step ladder, on each step we use a model to check whether or not it’s able to solve the question, on which basis we decide the difficulty (agreed that it’s very hallucinations prone which is why we have also added “hints”, if say a model doesn’t get the answer it’s given the hint to solve the question as well, in inorganic we give as many as 5 tries to the model, the reason for which is to ascertain hallucination vs not knowing the fact. We used to have a trace reader prior to this setup to tell from the reasoning traces whether the model hallucinated or not but it ended up almost always saying that the model hallucinated since it went on the wrong pathway).

For the three-step ladder, we use three solver models: Granite 4.2 8B, GLM 5.3 Flash, and then MiniMax M3. This goes in increasing order. If Granite solves the question, the question is thought to be too easy, and we throw it away. If not, then it goes to the next step. It goes to GLM. If GLM solves the question, then Jev makes a check. Jev groups the question into either “mains hard” or “advanced”. If GLM is unable to solve the question, it goes to Minimax M3, after which, if Minimax is able to solve it, it is “advanced medium”, and if it is unable to solve it, then it is “advanced hard”.

GPT-6 Luna, the strongest model we use, is kept off the ladder on purpose. It writes the solving programs for physical questions, and for organic and inorganic it works out the products without seeing ours, as a check. It is also the model that writes the code, this causes a slight roadblock in our method, which is that it can’t generate questions harder than what Luna can solve since the solutions will then be incorrect, but there’s no escaping this since there will have to be some source for ground truth regarding a question.

## Two questions it made

Here’s a physical question the pipeline produced:

> An aqueous solution is prepared by completely dissolving anhydrous barium chloride (BaCl₂) in 311 g of water. The resulting solution has a density of 1.10 g mL⁻¹ and exhibits an osmotic pressure of 15.9 atm at 303 K. Assuming complete dissociation of barium chloride, calculate the mass (in g) of barium chloride dissolved. (R = 0.0821 L atm K⁻¹ mol⁻¹; molar mass of BaCl₂ = 208.23 g mol⁻¹)

The answer to this question is 13.1 g. Granite makes a mistake here, all you had to do is realize that the solution volume also includes the salt that you’re trying to find, so you can’t just divide 311 g by density (after solving for a bit). However, Granite did exactly that and got 12.5 g, whereas GLM got it right. The ladder over here performed its job perfectly well.

And here’s an inorganic one where the ladder gets fooled:

> Consider the following reactions. In each, look at the product that contains the named element.  
> (i) Cu(NO₃)₂, 250 °C  
> (ii) FeCl₂, O₂, heating in air  
> (iii) Na₂CrO₄, H₂SO₄, acidification  
> (iv) Co²⁺, CH₃COOH, excess KNO₂  
> (v) CuO, H₂SO₄  
> The number of reactions in which that product is paramagnetic is \_\_\_\_.

Now, here comes a big issue that you’ll also come to realize as you keep reading on the blog, the issue is that the models that we are using, Granite, GLM, and such, are not completely well-versed in the JEE syllabus, or, better put, high school-level chemistry syllabus. GLM, to a large extent, is still well-versed in the JEE Advanced syllabus (compared to Granite). However, Granite fails miserably at times. Here is a similar instance: of five of these reactions, Granite only knew three. That is because it didn’t know the other two, and it merely guessed. The answer is 3, the pipeline therefore labels this question advanced, however, it is merely Mains medium hard at best. (iii) and (iv) are non paramagnetic, Cr(VI) and Co(III).

## Why physical chemistry costs thirteen times more

{% include figure.liquid path="assets/img/2027-04-30-synthesising-synthesis/fig2.png" class="img-fluid" alt="Recorded cost per question: physical $0.19, organic $0.10, inorganic $0.015" %}
<div class="caption">
  Figure 2. All recorded spend, including runs that produced nothing, divided by the questions we kept.
</div>

A physical question cost us about 19 cents. An inorganic one cost 1.5 cents. The gap isn’t because physical chemistry is harder, it’s because of our chosen way to go about this problem.

Inorganic chemistry mostly uses code. Inorganic is mainly a fact-based science, wherein the questions usually asked in JEE ones are fact-based or questions that are somewhat state-based. That is, it’ll have to keep in mind a lot of states, though that shouldn’t be a problem for humans, nor should it be for the models we are using (because the number of states in that case is usually not high).

The problem does occur when we’re asked, let’s say, “Out of these ten, how many fall under this category?” Those are some tricky JEE Advanced questions that come from inorganic chemistry but the important thing about this is that most of this can be completely automated using code. Our engine has a knowledge graph of reactions and has data about the shapes, hybridisation and magnetism of compounds, so code picks a handful of reactions and asks something like “how many of these products are paramagnetic?”. This makes it so that it’s almost dirt cheap to generate a question, which it is 1.5 cents only.

Organic is somewhere in between. In our opinion, difficulty in organic mainly comes from choosing the correct initial molecule or the condition, after which the process remains steadfast (since we have our knowledge graph of reactions from which we can simply extrapolate and get a good enough question made out). This part can easily be done by code and we can then verify by using RDKit (a python library for chemistry), so before the question touches the model all molecules already exist. The model then writes statements about those compounds, like “compound S has two stereocentres”, and code marks each one true or false. Most of the cost goes into choosing a good starting molecule and double-checking each step.

The reason why we’ve again relied so much on code here is simply, for one code is deterministic it won’t hallucinate stuff up, and two models though would have a possible huge upside in making good questions if left to their discretion, in reality have an equally high downside, the question quality either way gets compromised, so we knowingly chose to limit our upside by choosing organic and inorganic to go via code, moving forward you’ll realise just how bad these models get with organic and inorganic.

Physical chemistry, on the other hand, is a little different. Even if we do choose 3 to 5 different formulas over here, we still need to somehow weave those formulas together. With organic and inorganic, we have some connections, as in, we have a knowledge graph of sorts, which is why generating a question from there is merely framing, though in physical, we have to essentially combine many very different formulae into a legitimate question. This causes issues, and it makes the whole process much too expensive. In one run, we had once spent 28 draws, and most of them died at the design stage. The design alone costs around 65% of everything we spend on physical.

We agree we could have gone with a similar approach to organic and inorganic here as well, something along the lines of how AlphaProof was trained (though it would be a monumental and almost impossible challenge due to the absence of Lean) however we found that models don’t fumble as much with physical as they do with organic and inorganic in the same case, this further strengthened our conviction to the project since organic and inorganic are much too untapped with models.

So, in short, the more code we use, the cheaper it is, and the more reliable it is. However, the difficulty reachable also gets lower.

## Did the difficulty labels work?

To check, we needed a second opinion on how hard each question was. We had an AI review (Claude, we do think that it has at places over and underestimated the question which is why it’s in our immediate plan to human verify these questions) rate every question once as Mains medium or easier, Mains medium-hard, or Advanced, with hard JEE Main counted as Advanced. Duplicates and questions with a problem (the model did make incorrect questions as well, the current workflow is too far away from generating an RL Environment which is why, unless we add a frontier model layer for overview as well, 10 of 138 were incorrect and 4 repeated, the other 14 was just one question that repeated which when we noticed we swiftly mitigated) weren’t rated, which left 110. Then we looked at whether the rating goes up when the pipeline’s label goes up since our pipeline had severely overestimated our problem’s difficulty despite numerous precautionary steps taken to prevent it.

{% include figure.liquid path="assets/img/2027-04-30-synthesising-synthesis/fig3.png" class="img-fluid" alt="Average review level under each pipeline label, overall and by subject" %}
<div class="caption">
  Figure 3. Average rating under each label, from lowest label to highest. A useful label would climb from left to right.
</div>

Overall it goes up, then down, then up again. In organic it barely moves. Here’s the full breakdown behind it. The only conclusive result comes from Physical that there’s still some silver lining, organic and inorganic make no sense.

{% include figure.liquid path="assets/img/2027-04-30-synthesising-synthesis/fig4.png" class="img-fluid" alt="Heat map of pipeline label against review level" %}
<div class="caption">
  Figure 4. If the labels worked, the dark cells would run from bottom left to top right.
</div>

### From a table to one number

Every question q gets two numbers. The ladder gives it ℓ(q) and the review gives it r(q):

$$
\ell(q) = \begin{cases} 0 & \begin{array}{l}\text{if GLM solves first and Jev scores it} \\ \text{below the Advanced floor } (\texttt{mains\_hard})\end{array} \\ 1 & \text{if GLM solves first otherwise } (\texttt{advanced}) \\ 2 & \text{if MiniMax solves first } (\texttt{advanced\_medium}) \\ 3 & \text{if no model solves it } (\texttt{advanced\_hard}) \end{cases}
$$

$$
r(q) \in \{0, 1, 2\}: \ \text{Mains medium or easier, Mains medium-hard, Advanced}
$$

r(q) is labelled from 0 to 2 only since there was no question according to Claude that was over Advanced (or say Advanced Hard level).

n<sub>ij</sub> is the number of questions with ℓ = i and r = j. Now take every pair of questions that differ in both label and rating. We say a pair is in the right order if the question with the higher label also has the higher rating:

$$
\begin{aligned} C &= \sum_{i < i'} \sum_{j < j'} n_{ij} \cdot n_{i'j'} \qquad \text{(pairs in the right order)} \\ D &= \sum_{i < i'} \sum_{j > j'} n_{ij} \cdot n_{i'j'} \qquad \text{(pairs in the wrong order)} \end{aligned}
$$

$$
\text{share in the right order} = \frac{C}{C + D} \qquad \gamma = \frac{C - D}{C + D}
$$

For our 110 questions, on computing we end up with C = 1,025 and D = 745, so 58 % of pairs are in the right order not much better than a coinflip. We also calculate the Spearman correlation (ρ) for the same.

To check all boxes, we shuffled the ratings 20,000 times. We only shuffled intra-subject since it might end up giving brownie points to easier subjects.

$$
p = \frac{1 + \text{number of shuffles with } |\rho_{\text{shuffled}}| \ge |\rho|}{1 + 20{,}000}
$$

**Table 1. Labels vs ratings by subject.**

| Subject | Questions | ρ | p | Pairs in the right order |
|---|---|---|---|---|
| All | 110 | 0.09 | 0.42 | 58 % |
| Physical | 36 | 0.37 | 0.025 | 76 % |
| Organic | 35 | 0.02 | 1.0 | 52 % |
| Inorganic | 39 | 0.03 | 0.88 | 53 % |

In organic and inorganic, the labels are as good as nothing. The small overall number comes almost entirely from the seven `mains_hard` questions, which all got the lowest rating. Without them, pairs are in the right order 49 % of the time. Physical shows a real signal, but a modest one, and it drops to ρ = 0.17 once you leave out the simple fact questions. That’s to say most questions are overstated, hardly any are understated (Fig 4).

Broken questions also get more common as you go up the ladder. There were none among the 7 with the lowest label, but about 1 in 8 under the two highest (4 of 32 and 1 of 8). In hindsight this makes sense. The model is really just gaming the ladder here at times, a hard question is one that no model is able to solve and now if the models make questions that are extremely verbose and difficult to understand, easy questions still end up high on the ladder, this also causes the coding model, i.e. Luna to give incorrect answers to the questions. This is unavoidable, we tried mitigating it by changing the prompts but there’s only so much that could be done.

## Why failing doesn’t mean hard

We kept every model’s working, so we could go back and read why each one failed. First, though, we checked something simpler: were our questions even harder for Granite than real exam questions?

{% include figure.liquid path="assets/img/2027-04-30-synthesising-synthesis/fig5.png" class="img-fluid" alt="Granite solve rate on our drafts against real JEE Advanced, by subject" %}
<div class="caption">
  Figure 5. Granite on our drafts and on real exam questions. Our drafts weren’t harder for it.
</div>

In inorganic, Granite mostly just didn’t know the facts off of 20 of them, 7 came from not knowing the product, 6 from missing exceptions, now by design the ladder decided that since Granite got it wrong it’s a difficult question which clearly it isn’t, what’s difficult is something that say students might have glazed over, but since there’s no “student model”, unless we could conjure up with a dataset that talks about how rarely does a student know this fact, we have no clean solution here, the only solution we plan on testing forward is using a stronger model for the same, however that is a very incomplete solution to this problem.

{% include figure.liquid path="assets/img/2027-04-30-synthesising-synthesis/fig6.png" class="img-fluid" alt="Organic statements judged correctly by depth in the reaction scheme" %}
<div class="caption">
  Figure 6. If models lost track of later compounds, both lines would slope down. They don’t.
</div>

In organic, we had expected long chain reactions would be the ones that would be giving the models the most troubles however, it wasn’t as we’d anticipated, Granite usually started fumbling at the beginning of the reaction itself, for example it had SOCl₂ turn a ketone into an acid chloride, which shows lack of knowledge. The question format makes this worse. A typical question has four statements that all have to be right. A model that gets 90 % of single statements right gets all four only about 0.9<sup>4</sup> ≈ 66 % of the time, and GLM’s actual figure was 63 %. So questions can fail without being too long either.

In physical, the failures were mostly “silly mistakes”. Of Granite’s physical failures in one run, only one came from the trap the question was built around, and four were arithmetic mistakes, like a wrong power of ten or sign. Physical is also the only subject where the labels showed some correlation to difficulty. We suspect the calculator is part of the reason, since once the arithmetic is handled, failing depends a bit less on memory. We haven’t tested that hypothesis though.

Which is what brings us to our earlier point, these models are extremely bad at organic and inorganic, they aren’t well versed with high school level facts which is quite surprising and that is why an RL Environment for this would be a fabulous upgrade for many models that lie in this range.

## Jev: what worked, what didn’t, and why

Jev, a decision model developed by TypeSafe AI has recently been in the news for it’s overwhelmingly good performances and absurdly low costs, this got us to tinkering around with it quite a lot.

**Table 2. Jev, what worked and what didn't.**

| What we asked Jev to do | What happened | Why | Now |
|---|---|---|---|
| Pick formula sets for physical, with a plain 50 % cut-off | Skipped 11 draws in a row, including a classic textbook combination | Its raw probabilities weren’t calibrated for our task, so 50 % meant nothing in particular | Replaced with “best of 6” |
| Pick formula sets, calibrated | Real exam sets scored far higher than random ones, but in a 20-draw test the score didn’t predict which draws became questions | 15 of the 20 draws died later, at the designer or writer, because no consistent question could be built from them. The fit score wasn’t the bottleneck | Kept, unproven |
| Judge designs, plain 50 % cut-off | Rejected 3 of 4 designs as “vague”, good ones included | Same calibration problem | Switched off |
| Judge designs, calibrated on real questions | Caught 10 of 10 designs we broke on purpose; flagged 3 of 28 real ones | All three real ones were flagged over the same kind of wording (an equality between two quantities) | Kept |
| Spot incoherent questions | Caught 14 of 14 broken questions, but also rejected 9 of 77 real exam questions | We set the cut-off so each check rejects about 5 % of real questions. That’s the price of catching every broken one | Kept, cut-off undecided |
| Decide why a question was too easy, so the writer could fix it | The rewrites dressed questions up (“an ultra-high-vacuum spectrometer”) or bolted on another formula | Jev only picked a category. Our prompt for one category literally told the writer to move the question into an unusual setting, so it did | Prompt changed |
| Tell JEE Main from Advanced | With the bar set so 80 % of real Advanced questions pass, 41 % (physical), 33 % (inorganic) and 16 % (organic) of real Main questions passed too | Our guess: physical Main and Advanced questions use the same formulas and look alike on the page, while Advanced organic questions look visibly different | Kept as a gate |

{% include figure.liquid path="assets/img/2027-04-30-synthesising-synthesis/fig7.png" class="img-fluid" alt="Correlation with review level for the ladder and for Jev, by subject" %}
<div class="caption">
  Figure 7. Jev’s level score is above the ladder in every subject, but only the physical and inorganic scores are clearly more than chance.
</div>

Out of the box, we couldn’t take Jev’s probabilities at face value, we then set each threshold against real exam questions, it became useful. As a difficulty signal it scored above the ladder in all three subjects, but only physical (0.63) and inorganic (0.51) are clearly real, organic’s 0.20 comes from just 21 questions (p = 0.39), so it could easily be chance. Its scores also aren’t comparable across subjects, which is why the pooled number is low. We can’t tell whether organic stayed weak because of Jev or because of our calibration data, which needed three rounds of fixes. Our bet is that the main bottleneck arose with structures, since organic is more structure aligned than either of the 2, most questions are IUPAC names of said compound the number of those names and such might have propelled Jev’s score off the correct mark.

## Other things that didn’t work

**Table 3. Other things that didn't work.**

| What we tried | What went wrong | Why |
|---|---|---|
| A model writes the answer, a second model checks it | The checker failed on every call, so nothing guaranteed the keys | The checking model just echoed our prompt back |
| Three strong models voting on difficulty | Would have rejected almost every real hard question | Strong models solve 92 % of real Advanced numericals, so “hard for them” means nearly impossible |
| Claude Haiku as referee of the solvers’ answers | Called a correct key wrong | It made the same mistake as the three solvers (ignoring the liquid’s volume in a flask), so it agreed with them |
| GPT-6 Luna writing the key and also solving | Confirmed its own wrong key | Same model, same reasoning, same mistake |
| Cheaper coding models (DeepSeek V4 Flash, Qwen3 Coder Next, Codestral) | Empty replies, server errors, basic code errors | Unreliable hosting, and not strong enough at writing correct programs |
| Cheaper designers (Gemini 3.8 Flash, Kimi K2.6) | No design at all, or easy and self-contradictory ones | One spent its whole token budget thinking and never wrote the design; Kimi ignored its thinking limit |
| Earlier small solvers | Granite refused solvable questions; the Llama 4 models barely told Main from Advanced | Granite answered “insufficient data” instead of trying; the Llama 4 models failed Main and Advanced questions at similar rates, so their failures didn’t separate the two |
| Letting the writer retry a rejected draft | Not one of 21 drafts was rescued | Drafts failed because the formula set itself had no consistent question, which rewording can’t fix |
| Asking a large model to add reactions to our graph | Cost ten times the estimate for about 50 usable entries | We didn’t price in the model’s thinking tokens |

## What we’d carry forward

We plan on keeping the code part of our pipeline intact even though it caps our difficulty to a certain extent. It has worked fabulously and has saved us a lot of costs and hallucinations from models which we were using prior to using code. This was one of the most worthwhile things we've added to our pipeline.

We plan on rethinking our ladder. Before our ladder, we had a council of experts, as highlighted in our other “things that didn’t work” section. Neither seems to be the optimal method for moving forward.

After establishing the correlation, we’ve come to realize that we might have to look for some other approach. Prior to all of this, we were working on an NLP approach for this using several factors (say, question length, answer length, etc), but that worked much worse than either of the approaches. We might have to work on some hybrid approach or further refine our data before continuing onwards.

After penning down this blog, we did come to realize that using both GLM and MiniMax didn’t really put much to the plate (since GLM was able to solve 35 of 49 JEE Adv questions, and MiniMax was able to solve 36 of 49 JEE Adv questions). That is to say, there wasn’t much of a point of having MiniMax over GLM in the ladder.

## What’s next

First, we’d like to do human verification instead of AI verification for the questions that were generated. We do think that the AI might have issues with estimating the level of the questions since the models we used clearly did albeit we didn’t ask them that directly. Further, we plan on trying to generate as hard questions as possible. Our goal for this whole project was always to make an RL environment around this, and clearly now we are way too far from that goal. We want to try and max out on the difficulty we can possibly achieve using our pipeline, after which we plan on segregating difficulty much better. However, throughout our whole pipeline, only a few questions have been particularly noteworthy. Others were subpar at max which is why the JEE Adv and Mains bifurcation (by noteworthy we mean a new type of question that was genuinely hard) exists still.

## Code and data

All 138 questions are on [GitHub](https://anonymous.4open.science/r/Chemistry-Problem-Generation--88BC/README.md), along with all of our methodologies, answers, and most of the reasoning traces have been preserved over there. All the minor tweaks we’ve done are also over there.

## Limits

1.  The ratings come from Claude and not from any human expert.

2.  Each subject had a limited number of questions, around 35-ish. They are not a good, big enough sample space for us to comment quantitatively conclusively.

3.  We also kept changing the whole pipeline many a time during our work since we kept running into many minor issues.

4.  The costs over here are mere representatives, though they are the actual costs of generating the question. Many a time, there were many failed calls, timeouts of which we could never really record the exact cost. But for generating questions, that’s the approx cost.
