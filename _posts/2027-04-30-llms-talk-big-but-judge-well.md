---
layout: distill
title: LLMs Talk Big, But Judge Well
description: The surprising gap between generating and evaluating time-series explanations. LLMs struggle to write accurate explanations of time series, but can an LLM judge do better? We built TSQueryBench, a mixed benchmark of 1,300 real and synthetic time series, to find out.
date: 2027-04-30
future: true
htmlwidgets: true
hidden: true

authors:
  - name: Anonymous

bibliography: 2027-04-30-llms-talk-big-but-judge-well.bib

toc:
  - name: Introduction
  - name: How It Works
  - name: Experimental Setup
  - name: Results
  - name: Limitations
  - name: Conclusion
  - name: Resources and Credits
---

{% include figure.liquid path="assets/img/2027-04-30-llms-talk-big-but-judge-well/fig1_header.jpg" class="img-fluid" %}
<div class="caption">
    LLMs struggle to write accurate explanations, BLEU and other traditional methods struggle to them tell apart, but can an LLM judge do better?
</div>

**TL;DR.** We built TSQueryBench, a mixed benchmark of 1,300 real and synthetic time series data, to see how well LLMs can explain these charts and spot mistakes in other explanations. We even tried to see whether changing the wording of explanations changes their judgment. We found that even if LLMs cannot effectively formulate an explanation themselves (they write fully correct explanations only about 4-19% of the times), they can assess whether another explanation is accurate about 52-84% of the time. However, we also noticed that this process becomes much more complicated if the evaluation task is made slightly harder, and if real data is analysed.

## Introduction

Imagine a stock that jumps from 16.17 to 89.20 in a single day. You ask your favourite LLM to explain what happened. It tells you the value increased by 470.4%. Sounds correct, right? I mean, who’s going to sit and calculate the actual percentage increase? You’d probably just move on with your day. Except the actual increase was 451.5%. The explanation was confident. It got the direction right, spotted the spike, gave you a number and basically gaslit you into believing it was 100% correct and now you’ve accidentally lost a ton of money.

What if you were a little less lazy and took the time out to build an explanation for the data you were seeing. This time, you ask your favourite LLM to check if your explanation is correct. It tells you that you’ve got it right. Yay! But how do you know it actually checked your work? Maybe it just liked the way you phrased things. Maybe it didn’t even bother checking the numbers.

People have been trying to solve this evaluation problem for a while. Traditionally, metrics like [BLEU](https://aclanthology.org/P02-1040.pdf) compare an AI’s response with a reference answer by checking how many words and phrases overlap. Sounds perfectly fine, until you realise that two perfectly good explanations can use completely different words. Or that two explanations can sound almost identical while one gets the numbers completely wrong. Not exactly reassuring when you’re trying to check a stock analysis, or if your heart is functioning fine.

So, what if we got another LLM to do the checking instead? That’s essentially the idea behind LLM-as-a-Judge. One model writes an answer, another evaluates it. The judge can either pick the best answer from a bunch of options or grade one answer on its own. It’s already being used for things like essays and chatbot responses ([G-Eval](https://arxiv.org/pdf/2303.16634), [MT-Bench](https://arxiv.org/pdf/2306.05685)).

We tested both sides: how well can an LLM write an explanation of a chart, and how well can the same LLM judge one?

## How It Works

We gave an AI a time series and three different interpretations of it. We knew which interpretation was completely accurate, which was partially inaccurate and which was completely inaccurate. We wanted to find if LLMs can analyse the data and figure out which interpretations are wrong or right too. Here’s how we did that:

##### Step 1: We got a time series

We designed some of these ([synthetic data](https://anonymous.4open.science/r/LLM-as-a-Judge-for-TimeSeries-Data-1D07/Scripts/synthetic_data.py)), and used [real-world data](https://anonymous.4open.science/r/LLM-as-a-Judge-for-TimeSeries-Data-1D07/Scripts/RealDataCollection.ipynb) from the S&P 500 stocks index for the others. For our synthetic data we deliberately added an anomaly such as a spike, decline, mean change or change in volatility. There were 10 anomalies in total: linear spike, structural break, seasonal drop, multi-metric consistency, relative extremum, mean shift, volatility shift, trend comparison, temporal ordering, and shape classification. For the real-world data, we used a [program](https://anonymous.4open.science/r/LLM-as-a-Judge-for-TimeSeries-Data-1D07/Scripts/RealDataCollection.ipynb) to verify the underlying patterns in the data and establish what the correct interpretation was for each anomaly.

##### Step 2: We produced three interpretations.

**[Correct:](https://anonymous.4open.science/r/LLM-as-a-Judge-for-TimeSeries-Data-1D07/Scripts/generate_candidates.py#L17-L36)** Relied on accurate data (i.e. ‘451.5%’)

**[Marginally incorrect:](https://anonymous.4open.science/r/LLM-as-a-Judge-for-TimeSeries-Data-1D07/Scripts/generate_candidates.py#L17-L36)** Captured the main concept, although each figure had been increased or reduced slightly (i.e. ‘470.4%’)

**[Incorrect:](https://anonymous.4open.science/r/LLM-as-a-Judge-for-TimeSeries-Data-1D07/Scripts/generate_candidates.py#L17-L36)** Was presumptuous and incorrect. This may be because it claimed that nothing occurred, or that the spike took place on the incorrect day. It might also have incorrectly stated whether something increased or decreased. What’s worse is that these explanations often sounded completely sure.

##### Step 3: We prevented AI from cheating:

As our interpretations were generated using a standardised template, an AI could adapt and identify this and ignore the data. Basically do what it does best, pattern recognition. To prevent this, we also produced an alternative version of each interpretation. We rephrased it in different wording using GPT-5.5. Again, figures could not be altered and [code](https://anonymous.4open.science/r/LLM-as-a-Judge-for-TimeSeries-Data-1D07/Scripts/generate_paraphrased_candidates.py#L67-L96) was used to verify that these remain unchanged.

##### Step 4: We tasked the AI with three activities.

1. **[Interpret](https://anonymous.4open.science/r/LLM-as-a-Judge-for-TimeSeries-Data-1D07/Scripts/exp1_generation.py#L40-L73):** Analyse a series and generate an explanation.
2. **[Rank](https://anonymous.4open.science/r/LLM-as-a-Judge-for-TimeSeries-Data-1D07/Scripts/exp2_ranking.py#L56-L108):** Order three interpretations by suitability.
3. **[Assess](https://anonymous.4open.science/r/LLM-as-a-Judge-for-TimeSeries-Data-1D07/Scripts/exp3_scoring.py#L56-L96):** Classify one interpretation as correct, marginally correct or incorrect.

When selecting and assessing, an AI model applies a brief decision-making [process](https://anonymous.4open.science/r/LLM-as-a-Judge-for-TimeSeries-Data-1D07/Scripts/exp2_ranking.py#L81-L87). Does the interpretation correspond with the data? Are the figures correct? Does it address the relevant query? Is it logical? And does it include fictitious information?

Through these tasks, by comparing generation, interpretation and evaluation, we tested whether models can reliably assess answers, even when they struggle to generate them.

<div class="l-page">
  <video src="{{ 'assets/img/2027-04-30-llms-talk-big-but-judge-well/pipeline_video.mp4' | relative_url }}" controls playsinline style="width: 100%;"></video>
</div>

The above video shows our whole process, front to back, animated. Just in case you didn’t want to read the wall of text above (we understand).

## Experimental Setup

#### Data

We analysed 500 [synthetic](https://anonymous.4open.science/r/LLM-as-a-Judge-for-TimeSeries-Data-1D07/Scripts/synthetic_data.py) and 800 [real-world](https://anonymous.4open.science/r/LLM-as-a-Judge-for-TimeSeries-Data-1D07/Scripts/RealDataCollection.ipynb) stock data time series. This was divided by anomaly-type, as given above in “How it Works”, and four lengths - 100, 200, 300 and 500 data points. We constructed three explanations for every series based on ground truth.

#### Models

All three small models (LLaMA-3.1 8B, Gemma-3 12B and Gemma-4 31B) were analysed using the whole dataset. Three frontier models (GPT 6.2 Sol, Haiku 5.5 and DeepSeek 4 Pro) were analysed on a reduced dataset with identical data division.

#### Experiments

##### [Interpreting](https://anonymous.4open.science/r/LLM-as-a-Judge-for-TimeSeries-Data-1D07/Scripts/exp1_generation.py#L40-L73)

We gave the LLM a time series and asked it to generate an explanation to answer a question: “Is there an anomaly? If yes, identify when and quantify change.”

##### [Ranking](https://anonymous.4open.science/r/LLM-as-a-Judge-for-TimeSeries-Data-1D07/Scripts/exp2_ranking.py#L56-L108)

We gave the LLM a time series and three explanations and asked it to rank each of them based on correctness with respect to each other.

##### [Scoring](https://anonymous.4open.science/r/LLM-as-a-Judge-for-TimeSeries-Data-1D07/Scripts/exp3_scoring.py#L56-L96)

We gave the LLM an explanation and a time series and asked it to assign one label depending on if it was fully correct, partially correct or incorrect.

#### How Did We Judge The LLM?

A standard scoring criteria was used to assess each written explanation. All models were given identical prompts. No examples were provided. The explanations were presented in a [randomised order](https://anonymous.4open.science/r/LLM-as-a-Judge-for-TimeSeries-Data-1D07/Scripts/generate_candidates.py#L302-L304) to avoid positional bias.

We related accuracy to how often the AI provided the correct interpretation. If the interpretations were analysed or scored randomly, then there would have been a 1 in 3 chance that it was correct. Therefore if an AI exceeds this level, we concluded it was actually analysing.

{% include figure.liquid path="assets/img/2027-04-30-llms-talk-big-but-judge-well/fig2_pipeline_flowchart.jpg" class="img-fluid" %}
<div class="caption">
    Flowchart depicting our experimental setup and pipeline
</div>

## Results

#### AI can’t write correct explanations, but they can choose the correct one?

We started off this blog to answer the question - How well can a model explain a time series? To understand this, we asked every model a question, like “Is there a spike, and how big is it?”, and asked it to write the answer which was then verified by us humans.

We observed that on synthetic series, the models could write correct explanations more than they couldn’t, and the frontier models a little more often than the smaller models. However, on real stock data, things fell apart. Even the best models wrote a fully correct explanation fewer than 1 in 5 times. The answers did sound confident, however the numbers or the timing were off. They performed the worst on volatility shifts, which is basically the change in the jumps of the data itself; the smaller models almost never got it right.

So one would expect them to judge the explanations badly as well, right? If a model can’t work out the right answer itself, how would it recognise the right answer when it sees one?

Apparently, it can judge pretty well lol.

{% include figure.liquid path="assets/img/2027-04-30-llms-talk-big-but-judge-well/fig3_side_eye_dog.jpg" class="img-fluid" %}
<div class="caption">
    <a href="https://knowyourmeme.com/memes/side-eye-dog">Though LLMs fail at generating explanations, they can still judge whether explanations are fully correct, partially correct or incorrect.</a>
</div>

When we showed the same models three explanations of the same real time series, the frontier models picked the right one about 4 times in 5. The smaller models performed worse, but still picked correctly more than half the time, which is much more often than they wrote correctly. The models failed in writing but they were still able to pick the best, better and worst explanations pretty well.

Every model did better as a judge than as a writer, on both kinds of series. Even on volatility, the smaller models often picked the right explanation, well above what guessing would give (>33%).

{% include figure.liquid path="assets/img/2027-04-30-llms-talk-big-but-judge-well/fig4_judge_vs_writer.jpg" class="img-fluid" %}
<div class="caption">
    LLMs are better at spotting good explanations than writing them.
</div>

#### Were the judges just recognising our template sentences?

We also rephrased the explanations and then ran these against the models.

Frontier models (GPT 6.2 Sol, Haiku 5.5 and DeepSeek 4 Pro) all maintained a score relatively closely to their initial scores, whether they were analysing or marking the explanations. The models were therefore focusing on scores and not the format.

Nevertheless, the more basic models were less consistent. Occasionally they were seen to reduce scores by up to 10 points for the ‘best of 3’ analysis where explanations had been rephrased. However, on analysing individual explanations, no real impact was seen from rephrasing for any of the models.

If three explanations are all structured in the same way but with varying numerical data, it is simple to distinguish between them. As the response format is already determined, a model simply needs to insert information in the appropriate places. It does not need to independently establish how to convey its thinking. Rephrasing removes this advantage. As there is no common structure to rely on when analysing an individual explanation, each explanation must be evaluated on its own. Frontier models seem to concentrate on numerical information and so they continue to perform comparably in both situations.

{% include figure.liquid path="assets/img/2027-04-30-llms-talk-big-but-judge-well/fig5_rewording.jpg" class="img-fluid" %}
<div class="caption">
    Rewording barely changes which explanation the judges pick.
</div>

#### Does reality hit hard?

Yes, but mostly when a judge grades one explanation on its own.

We observed that grading alone was much harder. Every judge that did well on synthetically generated series got clearly worse on real ones. DeepSeek 4 Pro held up best, but none of them escaped the drop. Ranking lets a judge compare, and it is much easier to see which of three answers is closest to the truth than to be sure a single answer is fully right. It compares all and sees which is better than the other. It’s like making a decision is hard when the options aren’t clear.

{% include figure.liquid path="assets/img/2027-04-30-llms-talk-big-but-judge-well/fig6_real_vs_synthetic.jpg" class="img-fluid" %}
<div class="caption">
    Real-world data makes grading much harder than picking.
</div>

On the other hand, ranking the three explanations held up well on real stock series data. The frontier judges slipped only a little, while the smaller ones didn’t slip at all. Responses were most difficult to assess for models when analysing rare events such as sharp increases or decreases. Despite GPT 6.2 Sol scoring nearly perfectly for synthetic data, it scored around 50% correctly in real data. Stock price data is highly variable and so identifying an increase is substantially more complex than in the idealised synthetic time series.

Another weak spot was small differences in numbers. Gemma-4 almost always wrote correct spike explanations on synthetic series, but when choosing between explanations it got only about half of them right.

It’s seems like reality is hard on everyone and everything.

{% include figure.liquid path="assets/img/2027-04-30-llms-talk-big-but-judge-well/fig7_harold.jpg" class="img-fluid" %}
<div class="caption">
    <a href="https://knowyourmeme.com/memes/hide-the-pain-harold">Synthetic data was easy. Then reality happened.</a>
</div>

## Limitations

The biggest surprise was how much harder grading (or scoring) became on real data, while ranking/picking barely changed. We don’t yet know whether judges are making mistakes or whether the “correct” answer is genuinely harder to identify in noisy stock prices. It could be that ranking is easier since the model has the liberty to compare 3 explanations rather than assign a label, but more rigorous experimentation is required to confirm this.

We also tried, and dropped, a second way to prevent judges from relying on template style: having an AI write each explanation from scratch. It tested pretty much the same thing as rewording, which we already do. Just with the added disadvantage of  using models that we already proved to be bad at generating explanations. Verifying whether these explanations were actually correct required a lot of human annotation.

Further, as the explanations were paraphrased with GPT-5.5, an OpenAI model, so the evaluated GPT-6.2 may benefit from familiar wording, since LLMs tend to favour text from related models ([Panickssery et al., 2024](https://arxiv.org/pdf/2404.13076)).

Our main limitation is that writing scores depend heavily on how strictly we define “fully correct.” Ground truth extracted from real-world series can also penalize defensible explanations that disagree with our exact measurements. Another limitation, and possible future work is we only tested zero-shot prompting. Maybe giving judges tools, like the ability to write Python code for verifying the numbers, could improve their evaluations.

## Conclusion

LLMs are better judges than analysts: they can evaluate time-series explanations more reliably than they can generate them. This gap is even more visible on real-world data, where models analysed correctly at best one in four times but assessed explanations correctly up to three in four times. Frontier LLM judges held up surprisingly well when explanations were rephrased, while smaller models comparatively struggled to look beyond surface-level patterns. Given more time and compute, we would love to explore whether equipping judges with tools such as Python could further improve their evaluation capabilities.

## Resources and Credits

**Code:** [Github Repository](https://anonymous.4open.science/r/LLM-as-a-Judge-for-TimeSeries-Data-1D07)

**Team:** Removed for anonymous review.

**References**

- [Papineni et al. 2002. BLEU: a method for automatic evaluation of machine translation.](https://aclanthology.org/P02-1040.pdf)
- [Liu et al. 2023. G-Eval: NLG evaluation using GPT-4 with better human alignment.](https://arxiv.org/pdf/2303.16634)
- [Zheng et al. 2023. Judging LLM-as-a-judge with MT-Bench and Chatbot Arena.](https://arxiv.org/pdf/2306.05685)
- [Zhang et al. 2024. Large language models for time series: A survey.](https://arxiv.org/pdf/2402.01801)
- [Zhou and Yu 2024. Can large language models understand time series anomalies?](https://arxiv.org/pdf/2410.05440)
- [Jing et al. 2026. TSAQA: Time series analysis question and answering benchmark](https://arxiv.org/pdf/2601.23204)
- [Panickssery et al., 2024: LLM Evaluators Recognize and Favor Their Own Generations](https://arxiv.org/pdf/2404.13076)

**Image Credits:** All the flowcharts, graphs and videos explaining our pipeline and the findings have been artificially generated using [Claude](http://claude.ai). Other references can be found below:

- [side-eye dog](https://knowyourmeme.com/memes/side-eye-dog)
- [hide the pain harold](https://knowyourmeme.com/memes/hide-the-pain-harold)
