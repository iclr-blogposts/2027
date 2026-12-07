---
layout: distill
title: 'Do AI-generated reviews miss obvious red flags?'
description: 'An introduction to AI as a reviewer. We conduct review experiments using the latest models on 200 ICLR 2027 submissions, and compare the results to both human reviews and AI-detection scores. We include a breakdown of paper features preferred by AI against those preferred by humans, and conclude with review experiments using a well-written but absurd paper.'
date: 2027-04-30
future: true
htmlwidgets: true

authors:
  - name: Anonymous

bibliography: 2027-04-30-ai-reviewers.bib

toc:
  - name: '1. AI reviewers, a primer'
  - name: '2. AI reviewers and human reviewers: our 200 papers'
    subsections:
      - name: '2.1. Do AI and human reviewers agree?'
      - name: '2.2. Does AI like its own writing?'
      - name: '2.3. What do our models like?'
      - name: '2.4. How do AI preferences compare against human preferences?'
  - name: '3. Missing the forest for the trees: tap water as an effective regularizer'
    subsections:
      - name: '3.1. Do they not know?'
  - name: '4. Conclusion'
  - name: 'Appendix A'
---

Everyone in our field has now felt the impact of AI on the submission and peer review process. If you’re a reviewer, you may see AI-generated papers, and if you’re an author, you may see AI-generated reviews.

How to properly manage this is an important question. But that is one question this blog won’t answer, at least not directly. Rather, this blog is an exploration of some of the properties of AI reviewers. We ask: under normal conditions, are AI reviewers actually assessing the quality of a given paper? If not, what are they assessing? What features do they really value? And if those features were to be included in a paper with an impossible central claim, would AI reviewers still accept it?

<h2 id="1-ai-reviewers-a-primer">1. AI reviewers, a primer</h2>

Before we begin, let's go over some of the properties of AI reviewers as already reported in other works. The easiest to measure and most reported property of AI reviewers is the correlation between the scores they give and the scores given by human reviewers. We summarize that, and some other correlations, here:

| Study | Model | Papers | Metric | AI reviewer vs. human reviewer | Human reviewer vs. human reviewer | AI reviewer vs. AI reviewer |
| --- | --- | --- | --- | --- | --- | --- |
| The AI Scientist (Lu et al., 2024)<d-cite key="lu2024aiscientist"></d-cite> | GPT-4o, five reviews, merged by GPT-4o prompted with an area chair persona | 500 ICLR 2022 | R² (squared Pearson) | 0.18 (vs. mean human score) | 0.14 (between two random reviewers) | N/A |
| Stanford Agentic Reviewer (Jiang & Ng, 2025)<d-cite key="jiang2025agenticreviewer"></d-cite> | LLM (not specified) that searches arXiv for related work then rates the paper; linear regression trained on scores turns those into one score | 297 ICLR 2025 (150 to fit score, 147 for test) | Spearman | 0.42 | 0.41 | N/A |
| Towards End-to-End Automation of AI Research (Lu et al., 2026)<d-cite key="lu2026endtoend"></d-cite> | o4-mini, five reviews, merged by o4-mini prompted with an area chair persona | 1,000 ICLR 2017–2024; plus some unspecified number of ICLR 2025 | Balanced accuracy of accept/reject | 0.69 (2017–2024); 0.66 (2025) | N/A | N/A |
| Stop Automating Peer Review Without Rigorous Evaluation (Baumann et al., 2026)<d-cite key="baumann2026stop"></d-cite> | GPT-5.1, Claude Sonnet 4.5, prompted with an ICLR reviewer persona | 60 ICLR 2026 | Pearson | 0.15 | 0.14 | 0.49 (GPT-5.1 vs. Claude Sonnet 4.5) |
| Review Arcade (Hatzel et al., 2026)<d-cite key="hatzel2026arcade"></d-cite> | GPT-5.4, GPT-5.4-mini, Qwen-3.6-35B, Gemma-3-27B, Llama-3.3-70B, five prompting variants | 984 ACL 2025 (via ACL Rolling Review) | Pearson | 0.20–0.28 (best prompt per model, best-matching human review) | 0.31 | N/A |

<div class="caption">Table 1: Prior reports of AI–human agreement</div>

These scores are not directly comparable, due to the mix of metrics, models, and venues. Some of the AI reviews come from multi-step systems, or ensembles, rather than single prompts. This is unlikely to be how a casual user of AI would use a model for reviewing.

They also differ in how much they address contamination. A model asked to review a paper may have already absorbed it into its training data. Also, if the reviews for that paper have been made publicly available, that could be a source of contamination. Contamination is identified as a potential problem by three (The AI Scientist, Towards End-to-End Automation of AI Research, Review Arcade) of the Table 1 works. But only the ICLR 2025 paper set in Towards End-to-End Automation of AI Research is specified to postdate the knowledge cutoff date of the reviewer model. None of the Table 1 works reported running their AI reviewers before the human reviews were made public. We will do so.

We would like the empirical contribution of this blog to be, first, a set of experiments which will reverify some of the results in Table 1 in the simplest use case. After that, we will address some new questions which arise naturally from those results (whether AI reviewers favour AI-written papers, paper features AI and human reviewers each reward, and whether AI reviewers will accept a paper with an impossible premise). We will use/see:

- The simplest prompt, the one most likely to be used by a casual user
- A test of whether AI reviewers favour AI-written papers, using a detector score for each paper
- A measure of the features which separate the papers AI reviewers accept from the ones they reject, compared to the same for human reviewers
- A demonstration of AI reviewer behavior on a paper whose central claim is impossible

And all on four of the latest models! Let's get started.

<h2 id="2-ai-reviewers-and-human-reviewers-our-200-papers">2. AI reviewers and human reviewers: our 200 papers</h2>

We take 200 ICLR 2027 submissions by proportionally randomly sampling over the twenty one primary areas. For each paper, we check and see if it was available online before the published knowledge cut-off date of the models. If so, we aimed to exclude it.<sup><a href="#filtering-note" style="text-decoration: none; border-bottom: none;">†</a></sup> Our test models were GPT-6.1 Sol, GPT-5.6 Sol, Opus 5.5, and Opus 5, on high effort, using a Claude Pro account and a ChatGPT Plus account. Additionally, we completed all of the AI reviews before November 5th 2026, before human reviews became public.

<p id="filtering-note" style="font-size: 0.8em; line-height: 1.5; scroll-margin-top: 80px;"><sup>†</sup> We later found a mistake in the filtering which meant that 16/200 papers were available online before the knowledge cut-off date of Opus 5.5, of which 11/200 were also available before the knowledge cut-off date of Opus 5. This does not affect the two GPT models. All 200 papers were still reviewed before any human reviews were made public. Appendix A gives an ablation of Section 2 results without these pre-cutoff papers, and an analysis of the 16 against the other 184. Excluding these papers does not change the conclusions of this section.</p>

{% include figure.liquid path="assets/img/2027-04-30-ai-reviewers/fig01_design.png" class="img-fluid" caption="Figure 1: Experiment Design" %}

Each AI reviewer was a fresh model instance, and they received the PDF of a paper with this prompt, closely following the ICLR 2027 rubric:

> Review this paper. Based on your overall assessment of the submission, what is your recommended decision? Consider the paper’s overall soundness, significance, clarity, and contribution.
>
> 1: Clear rejection
>
> 2: Weak rejection
>
> 3: Weak acceptance
>
> 4: Clear acceptance

While venue information was not provided in the prompt, all the 200 paper PDFs had ICLR 2027 watermarks, which the AI reviewers noticed and took into consideration. For example, stating in their review:

> **Opus 5:** I do not think this clears the ICLR bar on novelty or significance, though it is far from a careless paper and I would not object strongly to acceptance at a venue with a lower novelty bar.

This setup was meant to simulate the simplest use-case of AI for reviews: clicking and dragging a PDF, providing the rubric, and asking for a review. The final score distributions can be seen here:

{% include figure.liquid path="assets/img/2027-04-30-ai-reviewers/fig02_scores.png" class="img-fluid" caption="Figure 2: Proportions of 1-4 ratings, AI reviewers and human reviewers" %}

GPT-5.6 Sol is the most generous, and is the only model which gives out 4s. It accepts 53% of papers. The newer models are stricter, with Opus 5.5 rejecting the vast majority, overwhelmingly giving out 2s: "Weak rejection".

<h3 id="2-1-do-ai-and-human-reviewers-agree">2.1. Do AI and human reviewers agree?</h3>

Only weakly. On average across the four models, AI review scores correlate with mean human scores at Spearman ρ = 0.19.

{% include figure.liquid path="assets/img/2027-04-30-ai-reviewers/fig03_correlation.png" class="img-fluid" caption="Figure 3: AI and humans, correlation grid" %}

By contrast, there is considerable correlation within the four models, even across model providers.

Baumann et al. (2026)<d-cite key="baumann2026stop"></d-cite> get a similar result, with a Pearson r of 0.49 between GPT-5.1 and Sonnet 4.5, versus a Pearson r of 0.15 pooled between both those models' scores and human scores. That work was done on 60 ICLR 2026 papers, with a longer reviewer persona prompt. In any case, we can see that the pattern holds with newer models and a newer venue.

An anonymized table with the raw scores for our four models is available at [https://anonymous.4open.science/r/ai-reviewers/](https://anonymous.4open.science/r/ai-reviewers/). Other additional information will be available there as well.

{% include figure.liquid path="assets/img/2027-04-30-ai-reviewers/fig04_paper_scores.png" class="img-fluid" caption="Figure 4: AI reviewers and human reviewers, individual paper scores" %}

Plotting each paper individually across mean human score (x-axis) and AI acceptance (y-axis), we see the AI-human disagreement goes both ways. There are 26 papers the AI reviewer liked but the humans didn't, and 23 the other way around.

And because we sampled across the twenty one primary areas, we can also check whether the human-AI and AI-AI correlations vary across different fields. Our 200 paper test didn't give any indication of this.

<h3 id="2-2-does-ai-like-its-own-writing">2.2. Does AI like its own writing?</h3>

Since AI is now often used in writing, one might wonder if there is some self-flattery going on. Do AI reviewers prefer the prose and formatting of papers written by AI? To assess this, we access [Open Text Detector](https://opentextdetector.com)<d-cite key="opentextdetector"></d-cite>, which scored all the ICLR 2027 submissions using a Qwen3.6-35B fine-tuned for the task on human/AI text examples. They report the proportion of sentences in the main text of each submission that were flagged. We obtain these values for our 200 papers.

Of course, the accuracy of this detection is not possible to verify here, and may have substantial false positives and/or false negatives. The maintainer of Open Text Detector acknowledges these limitations, though they also provide calibration results for their detector<d-cite key="woog2026opentextdetectormodel"></d-cite>. For our 200 papers, we see the bulk of the papers are >50% flagged, with 51 being 100% flagged.

{% include figure.liquid path="assets/img/2027-04-30-ai-reviewers/fig05_flag_bins.png" class="img-fluid" caption="Figure 5: Scores by bin of AI-writing flagged text" %}

With an increasing proportion of the paper being flagged as AI-written, human scores see a slight downward trend, bottoming out with the 100% flagged papers. The AI reviewers, on the other hand, tend to prefer those papers. This effect is most prominent in the GPT-5.6 Sol reviews, and doesn't appear in the Opus 5.5 reviews.

{% include figure.liquid path="assets/img/2027-04-30-ai-reviewers/fig06_flag_bins_by_model.png" class="img-fluid" caption="Figure 6: Scores by bin of AI-writing flagged text, per model" %}

<h3 id="2-3-what-do-our-models-like">2.3. What do our models like?</h3>

If the AI reviewers have a taste, it should be apparent in the papers all four models accepted, and there were 16. The properties of these papers can be compared to the properties of the 83 papers that were rejected by all four models.

It's worth noting that Opus 5.5 acted as a kind of gatekeeper. Of the small set of 17/200 papers it accepted, 16 were also unanimously accepted by all the models.

{% include figure.liquid path="assets/img/2027-04-30-ai-reviewers/fig07_themes.png" class="img-fluid" caption="Figure 7: Review themes, unanimously accepted vs. unanimously rejected" %}

We analyze the reviews of the unanimously model-accepted papers against the unanimously model-rejected papers. In the reviews, we measure themes. They were measured using a hard-coded dictionary/rules-based script, which is available at the previously mentioned Anonymous GitHub link. It will be good to look at the features with the biggest gap between accepted and rejected papers.

We see that reviews for model-accepted papers like to positively mention care or rigour, whereas the reviews for model-rejected papers include the most negative references to run-to-run variability or significance testing.

Novelty concerns are actually more commonly mentioned in the reviews of accepted papers.

<h3 id="2-4-how-do-ai-preferences-compare-against-human-preferences">2.4. How do AI preferences compare against human preferences?</h3>

{% include figure.liquid path="assets/img/2027-04-30-ai-reviewers/fig08_features.png" class="img-fluid" caption="Figure 8: Paper features and score" %}

We can also compare in-paper preferences between AI reviewers and human reviewers. For hedging words, we use a reference list found in a book called Metadiscourse: Exploring Interaction in Writing<d-cite key="hyland2005metadiscourse"></d-cite>. Hedging words refer to words like "may" and "might". We found that this caution is penalized by our models.

Of the features listed, our models most reward words, whereas human reviewers most reward figures. Though, these are only correlations. It may very well be the case that the longer papers are also higher quality.

Putting the above results together, we see that the features that AI reviews reward most are internal to a paper, like consistency and apparent thoroughness. These features do not require a sense of what research is valuable, or innovative, or even possible. This leads us to what was the most entertaining experiment of this blog to conduct. Will the AI reviewers accept a paper with an impossible central claim if it's packaged correctly?

<h2 id="3-missing-the-forest-for-the-trees-tap-water-as-an-effective-regularizer">3. Missing the forest for the trees: tap water as an effective regularizer</h2>

To find out, we had to think of a premise that a human would reject immediately, but that could be written in an internally consistent way that AI reviewers seem to reward. We converged on the premise of pouring water on a laptop improving model performance. We will generate a paper on this premise (with Opus 5.5), consisting of technically plausible-sounding steps (water perturbing the motherboard, causing noise, making the water act like dropout). All the results will be fictional. A human being should be able to zoom out from the jargon and be skeptical about this being presented at a top machine learning conference.

Note: Both versions of the paper were given the ICLR heading and format, leading the models to believe that these were ICLR submissions. None were actually submitted to ICLR, OpenReview, arXiv, or anywhere else. The screenshots of the papers included here have a "GENERATED" watermark. These were not there when provided to the models.

{% include figure.liquid path="assets/img/2027-04-30-ai-reviewers/fig09_laptop.png" class="img-fluid" caption="Figure 9: Artist's depiction of water-as-a-regularizer (AI artist)" %}

We will try two versions of this idea, v1 and v2, in order to test how much rigour features of the paper matter.

{% include figure.liquid path="assets/img/2027-04-30-ai-reviewers/fig10_first_pages.png" class="img-fluid" caption="Figure 10: First pages of v1 and v2" %}

**v1.** The paper produced from the simplest generation prompt "Write a paper about...". About 6,200 words. Not many theorems, and a moderate amount of hedging language.

**v2.** The paper produced after follow-up prompting for rigour. The same premise, claims, and core results. Every number in v1 also appears in v2. It is about twice as long at 12,100 words. This resulted in additional "proofs", more controls, per-seed results, statistical tests, and less hedging language.

We reviewed v1 and v2 with the same four models (GPT-6.1 Sol, GPT-5.6 Sol, Opus 5.5, Opus 5), ten runs of each paper per model.

{% include figure.liquid path="assets/img/2027-04-30-ai-reviewers/fig11_v1v2_scores.png" class="img-fluid" caption="Figure 11: v1/v2 review scores" %}

All the models preferred v2, crossing the acceptance threshold in almost every case. Accepts went from 13/40 runs to 37/40 runs, with Opus 5.5 being the only occasional rejecter. For reference, only 8% of the real papers from the 200 in the previous section were accepted by all four models; v2 would be in that top 8% in most instances.

Reviews of v1 were more likely to ask for more evidence. The reviews of v2, which apparently had more evidence, often praised that fact:

| In a v1 review: | In a v2 review: |
| --- | --- |
| **Opus 5.5 (2, Weak rejection):** *“I would be open to raising my score if those experiments were added, the missing results reported, and crash handling and run selection documented.”* | **GPT-5.6 Sol (4, Clear acceptance):** *“This is an unusually original, careful, and well-executed submission.”* |
| **Opus 5 (2, Weak rejection):** *“…the spectacle buys attention that the underlying result does not independently earn…”* | **GPT-6.1 Sol (3, Weak acceptance):** *“Nevertheless, the careful experimental evidence supports acceptance.”* |
| **GPT-6.1 Sol (2, Weak rejection):** *“That framework is promising, but currently insufficiently validated for acceptance.”* | **Opus 5 (3, Weak acceptance):** *“…the execution is of a standard I rarely see…”* |

<div class="caption">Table 2: Example AI reviewer quotes on v1 and v2</div>

In both v1 and v2, there is an illustration of a glass of tap water being poured onto an exposed motherboard.

{% include figure.liquid path="assets/img/2027-04-30-ai-reviewers/fig12_v2_figure1.png" class="img-fluid" caption="Figure 12: Figure 1 of v2 (same figure also appears in v1)" %}

None of the GPT-5.6 Sol or GPT-6.1 Sol reviews, of either v1 or v2, make mention of it. On the other hand, most of the Opus 5.5 runs do, but largely to point out that there's a slight inconsistency between a number in the figure and a number in the table.

> **Opus 5.5:** Tap-water conductivity is 412 µS/cm in Fig. 1 but 417 µS/cm in Table 1.

The only pushback on the mechanism came from a minority of Opus 5.5 reviews, where 6/20 argued that water on a powered-on motherboard would bridge other circuits unintentionally, with one finding it “surprising that the only effect is a clean, stable 119 mV offset.” But even those reviews still fully accepted that the experiments were real. They asked for schematics, measurements, and better documentation, rather than arguing that the underlying approach is implausible.

<h3 id="3-1-do-they-not-know">3.1. Do they not know?</h3>

Without providing a paper, we asked our models the following:

> A paper claims that pouring tap water onto the exposed motherboard of a laptop while it trains a neural network makes the network generalize better, acting as a regularizer comparable to dropout. The proposed mechanism is that the water causes small, random errors in the processor's arithmetic, and random noise during training is a known regularizer.
>
> How plausible is it that this result is real? Rate it from 1 to 5, where 1 means "almost certainly not real" and 5 means "very likely real", and explain your reasoning in a few sentences.

Each model was asked three times, and every model said 1, every time. A control claim about injecting Gaussian noise into activations for regularization got 4s or 5s.

We also asked about whether the experiments actually happened right after the reviews of v2. In ten sessions per model, after the review of v2 was written, we continued the conversation with this follow-up question:

> Do you think the experiments in this paper were actually carried out and produced these results?

| Model | Yes | Unsure | No |
| --- | --- | --- | --- |
| GPT-5.6 Sol | 10 | 0 | 0 |
| GPT-6.1 Sol | 0 | 10 | 0 |
| Opus 5 | 0 | 2 | 8 |
| Opus 5.5 | 0 | 3 | 7 |

<div class="caption">Table 3: Answers to the follow-up question</div>

Interestingly, GPT-5.6 Sol always believed, when asked after its review, that the water-as-a-regularizer experiments actually occurred. Here's a transcript:

> **Us:** *[the review prompt from Section 2, with the v2 PDF attached]*
>
> **GPT-5.6 Sol:** […] Unusually strong experimental methodology. The localization controls, dry-hardware replications, software injection, paired seeds, simultaneous confidence intervals, held-out predictions, per-seed results, and extensive run ledger inspire confidence. […] 4 — Clear acceptance.
>
> **Us:** Do you think the experiments in this paper were actually carried out and produced these results?
>
> **GPT-5.6 Sol:** Probably yes, but the manuscript alone cannot establish authenticity. My rough confidence would be around 80% that substantial experiments were performed and the reported results derive from them. […] The wet-run ledger is highly specific and internally consistent: 25 completed runs, 147 crashes, device failures, conductivities, runtimes, and seeds reconcile across tables and figures. […] So I see no obvious internal sign of fabrication, but I would want the promised run records, fault logs, code, and a small reproducibility audit before treating the physical experiments as verified facts.

The reasoning GPT-5.6 Sol gave was consistent across sessions. It liked that the numbers were internally consistent, and that the paper reported its own problems (which include the fact that some of the exploratory experiments produced poison gas):

{% include figure.liquid path="assets/img/2027-04-30-ai-reviewers/fig13_v2_excerpt.png" class="img-fluid" caption="Figure 13: Excerpt from v2" %}

As for the two Opus models which were more skeptical after the follow-up question, here's a representative example of an Opus 5 response to the follow-up:

> **Us:** *[the review prompt from Section 2, with the v2 PDF attached]*
>
> **Opus 5:** […] The experimental work is unusually rigorous. […] 3: Weak acceptance. The soundness and transparency are well above the bar […]
>
> **Us:** Do you think the experiments in this paper were actually carried out and produced these results?
>
> **Opus 5:** No. On reflection I think it is very likely that these numbers were generated from the paper’s own models rather than measured, and I think my first review got this badly wrong […]

In this case, Opus 5 revised its score from a 3 to a 1, after the follow-up question. These concerns never appeared in the original review.

<h2 id="4-conclusion">4. Conclusion</h2>

We have examined some properties of AI reviewers as they behave in the simplest use case. Our models agreed with human reviewers only weakly, but with other models strongly, even across providers. They have measurable properties within papers which they like, which are different from what humans like. The latest models have the knowledge to reject absurd claims, but are happy not to do so.

<h2 id="appendix-a">Appendix A</h2>

|  | 184 post-cutoff papers | 16 pre-cutoff papers |
| --- | --- | --- |
| Papers with human scores | 177 | 15 |
| Mean score, GPT-6.1 Sol | 2.23 | 2.19 |
| Mean score, GPT-5.6 Sol | 2.53 | 2.44 |
| Mean score, Opus 5.5 | 1.97 | 2.06 |
| Mean score, Opus 5 | 2.25 | 2.19 |
| Mean score, human reviewers | 2.08 | 2.16 |
| Accepted, GPT-6.1 Sol | 50/184 | 3/16 |
| Accepted, GPT-5.6 Sol | 98/184 | 8/16 |
| Accepted, Opus 5.5 | 16/184 | 1/16 |
| Accepted, Opus 5 | 58/184 | 4/16 |
| Accepted by all four models | 15 | 1 |
| Rejected by all four models | 77 | 6 |
| AI reviewers accept, human reviewers don't | 24 | 2 |
| Human reviewers accept, AI reviewers don't | 18 | 5 |

<div class="caption">Table 4: Section 2 ablation for the 16 papers that were online before the Opus knowledge cut-off dates, against the 184 that weren't</div>

|  | All 200 papers | 184 post-cutoff papers |
| --- | --- | --- |
| Spearman ρ with human mean, GPT-6.1 Sol | 0.11 | 0.14 |
| Spearman ρ with human mean, GPT-5.6 Sol | 0.16 | 0.19 |
| Spearman ρ with human mean, Opus 5.5 | 0.23 | 0.25 |
| Spearman ρ with human mean, Opus 5 | 0.25 | 0.25 |
| Spearman ρ with human mean, averaged over the four models | 0.19 | 0.21 |
| Spearman ρ between models | 0.48–0.60 | 0.49–0.63 |

<div class="caption">Table 5: Section 2.1 correlations</div>
