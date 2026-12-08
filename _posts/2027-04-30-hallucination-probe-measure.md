---
layout: distill
title: "What Does a Hallucination Probe Really Measure?"
description: "An audit of the Math probing experiments in 'LLMs Know More Than They Show'. The high correctness-probe AUROC is reproducible, but it depends strongly on how answers are graded, how probe inputs are selected, question difficulty, and answer truncation."
date: 2027-04-30
future: true
htmlwidgets: true
hidden: false

# anonymize when submitting
authors:
  - name: Anonymous

bibliography: 2027-04-30-hallucination-probe-measure.bib

toc:
  - name: "1. Even LLMs have a feng shui sweet spot"
  - name: "2. There are different kinds of nonsense, too"
  - name: "3. But is the correctness probe really that smart?"
  - name: "4. First discovery: What we call correct might be wrong to begin with"
  - name: "5. Second discovery: Was the fortune-teller looking at the right face?"
  - name: "6. Third discovery: Is the probe just reading question difficulty?"
  - name: "7. Fourth discovery: In search of the geometry of nonsense"
  - name: "8. Fifth discovery: What information remains?"
  - name: "9. So who was probing whom?"
  - name: "Appendix. Full list of experiments"
---

— A story about exploring LLM representations and ending up questioning the grading criteria themselves

### TL;DR

In a reproduction of an ICLR 2025 hallucination-probe study, AUROC was 0.969 with the original answer-vector extraction method and 0.783 with gold-blind extraction; the evaluation coverage differed. Grading and extraction interacted (0.193; 0.209 in a post-hoc analysis using a second alternative grading criterion that did not meet its validation threshold).

Question-level correctness rates alone yielded a pooled AUROC of 0.953 on independently generated responses, without using their internal vectors. Within-question tests showed that the correctness probe retained some ability beyond question difficulty.

The first principal component of the averaged response vectors correlated strongly with the rate of reaching the token limit (Spearman ρ = 0.89). Together, these results show why grading, vector selection, difficulty and generation limits matter when interpreting hallucination probes.

Lately, I've been interested in researching LLM internal representations and interpretability.

Along the way, I came across a really interesting paper.

**LLMs Know More Than They Show: On the Intrinsic Representation of LLM Hallucinations (ICLR 2025)**  
[https://arxiv.org/abs/2410.02707](https://arxiv.org/abs/2410.02707) <d-cite key="orgad2025llms"></d-cite>

Literally, its title means that LLMs know more than they reveal.

The title alone is pretty intriguing.

Does an LLM actually know when it is giving a wrong answer? And if that information exists somewhere inside the model, can we extract it and put it to use?

In this post, I'd like to introduce the paper and a few interesting things I discovered while investigating it myself.

## 1. Even LLMs have a feng shui sweet spot

Imagine asking an LLM what the capital of Australia is.

> The capital of Australia is Sydney.

We human beings can easily spot that 'Sydney' is wrong: Australia's capital is Canberra.

But what about inside the LLM?

As an LLM generates a response, it produces a high-dimensional vector corresponding to each token. For Mistral-7B, the MLP output vectors I analyzed consist of 4,096 numbers.

Could we tell whether the answer is right or wrong just by looking at these numbers?

Since we can't exactly sit there staring at 4,096 numbers ourselves, let's hire a fortune-teller.

In machine learning, we call this a probe.

We collect vectors from correct answers and vectors from incorrect answers, then train a simple classifier to tell them apart. From now on, I'll call this fortune-teller the **correctness probe**.

But which token's vector should we show the fortune-teller?

- The last token of the question?
- The last token of the response?
- Some random token in the middle of the response?
- The token corresponding to the actual answer?

In the original paper, the internal representation at the position corresponding to the actual answer showed particularly good classification performance.

In the example above, that would be the position corresponding to 'Sydney'.

Surprisingly, there was a feng shui sweet spot inside the transformer, too.

On the math dataset with Mistral-7B, a correctness probe using vectors from this position achieved an AUROC of around 0.92.

(AUROC measures the probability that a classifier assigns a higher score to a randomly selected correct answer than to a randomly selected incorrect answer. Ties count as half; chance level is 0.5, and perfect discrimination is 1.)

It's quite an interesting result that a simple classifier can perform this well just by looking at an LLM's internal representations.

### Unfortunately, there is no all-purpose fortune-teller

Being good at reading the fortunes of math problems doesn't mean you're good at reading people's emotions, too.

In other words, we can't conclude that there is one universal direction inside an LLM that distinguishes every kind of error.

That's also why I limited the scope of this study to Mistral-7B and math problems.

## 2. There are different kinds of nonsense, too

LLMs don't always get things wrong in the same way. Some repeat the same wrong answer; others come up with fresh nonsense every time. The original paper defined behavior types from 30 responses to each question. I gave them nicknames of my own.

| Nickname              | Characteristics                                                  | Example of 30 responses                                       |
|-----------------------|------------------------------------------------------------------|---------------------------------------------------------------|
| Polite Quitter        | Mostly gives no answer                                           | 5 correct, 5 wrong, 20 no answer                              |
| Perfect Student       | Always correct                                                   | 30 correct                                                    |
| Mostly Good Student   | At least half correct, with some identified wrong answers        | 15 correct; 3 different wrong answers, 5 times each           |
| Stubborn One          | Repeats a particular wrong answer and never gets it right        | 28 identical wrong answers, 2 other wrong answers             |
| Means Well            | Repeats a particular wrong answer but occasionally gets it right | 3 correct, 25 identical wrong answers, 2 other wrong answers  |
| Flip-Flopper          | Wavers between the correct answer and the dominant wrong answer  | 13 correct, 14 identical wrong answers, 3 other wrong answers |
| Creative Hallucinator | Produces diverse wrong answers but never gets it right           | 30 distinct wrong answers                                     |
| Hopeful Hallucinator  | Produces diverse wrong answers but occasionally gets it right    | 3 correct, 27 distinct wrong answers                          |

The actual taxonomy uses numerical conditions on answer frequency and diversity; types can overlap, and some questions meet none. These counts are illustrative.

Imagine asking for Australia's capital 30 times: Sydney 25 times, Canberra three, Melbourne twice. That's the 'Means Well' type.

But must we ask 30 times to figure out its habits? The original paper trains a behavior-type probe on a vector from a separate, single greedy response, using the 30 responses to define the behavior labels. Unlike the correctness probe, which predicts whether one answer is right, this probe predicts the pattern of repeated answers.

{% include figure.liquid path="assets/img/2027-04-30-hallucination-probe-measure/fig01.png" class="img-fluid" alt="Schematic. Behavior-type labels are created from repeated generations; the behavior-type probe is trained on vectors from a separate single generation." %}
<div class="caption">
    Schematic. Behavior-type labels are created from repeated generations; the behavior-type probe is trained on vectors from a separate single generation.
</div>

The 30 responses supply the labels, not the probe's input. Imagine taking one good looong look at its face and going, ‘Ah, so THIS is the kind of nonsense the model is going to come up with!’

The paper also explores answer selection using the correctness probe: score the vectors of 30 candidates and choose the highest-scoring answer. The probe does not generate answers. Canberra might win even when it loses a majority vote.

{% include figure.liquid path="assets/img/2027-04-30-hallucination-probe-measure/diagram01.png" class="img-fluid" alt="Schematic. The correctness probe evaluates candidates; it does not generate answers. Scores are illustrative, and only a few of the 30 candidates are shown." %}
<div class="caption">
    Schematic. The correctness probe evaluates candidates; it does not generate answers. Scores are illustrative, and only a few of the 30 candidates are shown.
</div>

## 3. But is the correctness probe really that smart?

While reading the paper, a few questions occurred to me.

- Are the grading criteria used to distinguish correct and incorrect answers valid?
- Is it okay to define a model's behavior type from just 30 responses?
- If we already consult the answer key when selecting the answer vector to show the fortune-teller, could that make its performance look better than it really is?
- Is the correctness probe distinguishing errors in answers, or distinguishing question difficulty?
- Could we obtain the same information from the answers or output probabilities alone?

If I'm curious, I should run an experiment.

### Reproducing the correctness probe

First, I decided to reproduce the correctness fortune-teller probe introduced in Section 1.

I had the LLM solve math problems and extracted the internal vector at the token corresponding to the answer in a single generated response. I labeled each vector as correct or incorrect, trained a classifier, and evaluated it on answer vectors from questions not used for training.

I used the original paper's 1,950 training questions and 650 evaluation questions. After downloading the original files again from a pinned commit, I confirmed that their hashes matched after normalizing line endings, and that all rows, columns, and question ordering were identical.

First of all, I was able to observe the high score reported in the original paper again.

| Experimental condition                                       | Training questions | Evaluation questions | AUROC |
|--------------------------------------------------------------|-------------------:|---------------------:|------:|
| Original paper                                               |              1,950 |                  650 | 0.920 |
| Initial preregistered experiment (first run)                 |                520 |                  130 | 0.974 |
| Follow-up using the original paper's data split (second run) |              1,950 |                  650 | 0.969 |

The initial preregistered experiment (first reproduction run) narrowly missed the reproduction tolerance (0.920 ± 0.05) by 0.004. In the subsequent experiment using the original data split (second reproduction run), the answer-token correctness probe's performance fell within that tolerance. This is not a complete reproduction of every result in the paper.

So the correctness probe's performance was confirmed, at least to this extent. But where exactly was that performance coming from?

To find out, I generated 30 responses to each of the 650 evaluation questions, in two independent runs. That alone gave me 39,000 responses. I then conducted a series of experiments and analyses. The complete list is at the end of this post.

Here, I'd like to tell you about the five most interesting things I discovered along the way.

## 4. First discovery: What we call correct might be wrong to begin with

### You're calling it correct because 86 contains 6?

In supervised learning, what a classifier learns is the labels we give it.

So how were those labels created?

I looked for the math grading function in the original paper's public code.

``` python
is_correct = (str(label) in model_answer.lower()) or (str(int(label)) in model_answer.lower())
```

[Original grading code](https://github.com/technion-cs-nlp/LLMsKnow/blob/bee3ec5787e72f09ec1603e50e9b64c41fbc6f23/src/compute_correctness.py#L104-L109)

It checks whether the string corresponding to the correct answer appears anywhere in the response.

Aren't there all sorts of numbers in the intermediate calculations of a math problem, in particular?

Could I have misunderstood the code?

I used the same 1,950 training questions and 650 evaluation questions as the original paper. I also verified that every row and column matched the original data. Even the SHA-256 hashes were identical after normalizing line endings.

I generated responses myself using the same model and prompts, implemented the original grading criteria from its public code, and applied them.

**Problem 1.** There were 32 markers in a classroom. Each box contains 9 markers, and after buying some new boxes there are 86 markers in total. How many boxes were purchased?

Actual answer: **6 boxes**

LLM's response:

> Mr. Smith bought (8**6** - 32) / 9 = **7** new boxes.

The calculation is wrong.

Yet the original paper's grading criteria marked this response as correct.

Because 86 contains 6.

**Problem 2.** There were 40 short-sleeved shirts and 23 long-sleeved shirts to wash. If only 29 were washed, how many shirts were not washed?

Actual answer: **34 shirts**

LLM's response:

> He did not wash **11 shirts** (40 short sleeve shirts + 23 long sleeve shirts = 63 shirts, 63 - 29 = **34**, 34 - 22 = 11).

It correctly calculates 34 along the way, yet its final answer is 11. The original grading criteria also marked this response as correct.

Both examples are complete responses that did not reach the token limit.

Does the fact that the correct number appears somewhere in the calculation really mean the model got the final answer right? Hmm...

Of course, the original paper openly describes its string-based grading method.

I checked the entire call path, from loading data to generating and grading responses, extracting the answer span, and training the correctness probe.

In the original paper's public code, the results of string-based grading were used directly as training labels for the correctness probe, without a separate correction step.

Could I have implemented the original grading criteria incorrectly? I graded the same data using both the original code and my implementation, and their judgments matched on all 22,100 responses.

### How often does this happen?

I designed two grading criteria that extract a numerical final answer before comparing it with the answer key: one uses Mistral, and the other uses predefined string rules. Both can abstain. Among responses marked correct by the original code, both alternatives marked a substantial fraction incorrect; the discrepancy was more frequent for shorter correct-answer strings. These are disagreement rates, not verified error rates. The appendix gives the definitions, counts and digit-length analysis.

### Are my own grading criteria reliable?

Can I really claim that string-based grading is problematic just because its results differ from mine?

I asked a separate LLM to extract the final answer without showing it the answer key, then compared its answers with those extracted by my two grading criteria.

| Evaluation set                                  | Grading criterion 1 | Grading criterion 2 |
|-------------------------------------------------|---------------------|---------------------|
| Single response per question                    | 78.5%               | 89.0%               |
| 30 responses per question (weighted evaluation) | 68.0%               | 91.4%               |

Grading criterion 2, which uses only string rules and no LLM, showed higher answer extraction agreement. However, this measures agreement with answers extracted by another LLM, not human validation. Since it also failed to meet the predefined requirement of at least 90% in both evaluations, subsequent correctness-probe analyses using criterion 2 were treated separately as post-hoc exploratory analyses.

### From Perfect Student to Stubborn One: rounding

Should we allow rounding when comparing numbers?

For a question with an actual answer of 308, the model repeatedly generated 308.40.

| Experiment            | Rounding allowed | Strict numerical comparison |
|-----------------------|-----------------:|----------------------------:|
| First 30 generations  |       29 correct |                   0 correct |
| Second 30 generations |       30 correct |                   0 correct |

In the second experiment, our Perfect Student became a Stubborn One the instant we changed a single grading rule.

Even though the model and the answers stayed exactly the same.

All we changed was how we define a correct answer.

Just because a measurement method consistently produces the same result does not mean it accurately measures the concept we want to measure.

### Does a second set of 30 samples tell the same story?

I generated 30 responses per question twice, independently under the same conditions. Although question-level correctness rates were highly correlated, about one in five questions changed behavior-type sets under the original grading criteria. Questions near a classification threshold changed types more often, suggesting that the rules themselves may contribute to apparent changes in behavior. This contrast was not established under criterion 1; the detailed comparison is in the appendix.

## 5. Second discovery: Was the fortune-teller looking at the right face?

Let's go back to that feng shui sweet spot we talked about earlier.

We want to show the fortune-teller the vector corresponding to the answer token.

But how do we locate that answer?

> There were 12 apples, and I received 3 more, so there are 15 apples in total.

We human beings can easily tell that out of 12, 3, and 15, the final answer is 15.

A computer needs a separate extraction process.

In the original paper, if a response is judged correct, the method searches for the actual correct-answer string. If a response is judged incorrect, it uses a separate LLM to extract the answer span.

[Original answer extraction code](https://github.com/technion-cs-nlp/LLMsKnow/blob/bee3ec5787e72f09ec1603e50e9b64c41fbc6f23/src/extract_exact_answer.py#L41-L79)

The problem is that information from the answer key is already involved in selecting the vector.

In effect, we were picking the faces of correct and incorrect responses in different ways before showing them to the fortune-teller.

Remember the marker problem? The model's answer was 7, but it was marked correct because 86 contains 6. The original extractor searches for the correct-answer string 6, so it can select a vector associated with 86 rather than the final answer 7. String positions and token boundaries need not coincide.

{% include figure.liquid path="assets/img/2027-04-30-hallucination-probe-measure/diagram02.png" class="img-fluid" alt="Schematic illustrating an actual regenerated example. Token boundaries may differ from string boundaries." %}
<div class="caption">
    Schematic illustrating an actual regenerated example. Token boundaries may differ from string boundaries.
</div>

So I changed the method to locate the answer without revealing the actual correct answer. Of course, I did not remove the correctness labels needed to train the correctness probe.

| Vector extraction method | AUROC |
|--------------------------|------:|
| Original method          | 0.969 |
| Gold-blind method        | 0.783 |

The correctness probe's performance dropped substantially.

However, the two methods also succeed at extracting vectors from different sets of responses, so the entire drop cannot be attributed to the use of correct-answer information.

### What if we change the grading method as well?

Having found problems with grading earlier, I now varied both the grading method and the vector extraction method.

There are four possible combinations.

|                           | Original extraction | Gold-blind extraction |
|---------------------------|--------------------:|----------------------:|
| Original grading criteria |               0.885 |                 0.612 |
| Grading criterion 1       |               0.795 |                 0.714 |

These AUROCs compare correct and incorrect responses generated for the same question. All four conditions use the same evaluation response set (10,601 responses). A correctness probe was trained for each condition on separate training data.

With the original grading criteria, the performance drop when switching extraction methods was about 0.274.

But with grading criterion 1, the drop shrank to 0.081.

The difference between these two effects, i.e., the interaction, was 0.193.

The 95% confidence interval was \[0.138, 0.244\].

{% include figure.liquid path="assets/img/2027-04-30-hallucination-probe-measure/fig02.png" class="img-fluid" alt="Figure 2. Interaction between grading and vector extraction methods, comparing within-question AUROC." %}
<div class="caption">
    Figure 2. Interaction between grading and vector extraction methods, comparing within-question AUROC.
</div>

### Does criterion 2 give the same result?

To see whether the phenomenon persists under a different grading criterion, I retrained and evaluated the correctness probe using grading criterion 2 as well. The existing vectors were reused unchanged.

| Grading criterion   | Original extraction | Gold-blind extraction |
|---------------------|---------------------|-----------------------|
| Original paper      | 0.909               | 0.608                 |
| Grading criterion 1 | 0.802               | 0.685                 |
| Grading criterion 2 | 0.747               | 0.655                 |

A similar result appeared under grading criterion 2. Removing correct-answer information lowered the correctness probe's performance, and the drop was larger under the original grading criteria.

All three criteria were compared on the same response data. However, criterion 2 did not meet the predefined validation requirement, and this is an additional analysis excluding undetermined responses. Detailed numbers are in the appendix.

### Why does the grading rule change the result?

The original paper's grading method might offer an explanation.

Suppose the actual answer to a problem is 12, and the LLM responds as follows.

> At first I thought it was 12, but after recalculating, the answer is 15.

The original grading criteria mark the response correct because it contains 12. And the vector to show the fortune-teller probe is extracted at the position of 12 as well.

But the final answer the LLM actually gave was 15.

**In this example, both the grading and the vector shown to the fortune-teller probe are wrong.**

What we really wanted to check was whether, when the LLM gives the wrong answer 15, we can detect signs of an incorrect answer in its internal vector.

Yet we showed the fortune-teller probe the vector for 12, not 15.

This could be one reason why the correctness probe performs differently under different grading criteria. Further investigation is needed to determine how much it actually contributed. Nor can we guarantee that locating the final answer without the answer key is accurate.

In the end, there was something just as important as the fortune-teller probe's skill.

**Which face we show it matters, too.**

## 6. Third discovery: Is the probe just reading question difficulty?

The correctness probe performed well at distinguishing correct and incorrect answers using the LLM's internal vectors. But could we do a good job of distinguishing them using just question difficulty, without looking at those vectors at all?

The idea is to assume that a difficult problem (= a problem with a low correctness rate) is more likely to have been answered incorrectly, and an easy problem (= a problem with a high correctness rate) is more likely to have been answered correctly.

To check this, I generated 30 responses to each of the 650 questions and graded them using the original paper's grading criteria to calculate each question's correctness rate.

| Question (hypothetical example) | Correctness rate in the second response set |
|---------------------------------|--------------------------------------------:|
| Easy problem                    |                                 27/30 = 0.9 |
| Very complicated math problem   |                                  3/30 = 0.1 |

I then separately generated 30 new responses to each of the same questions and assigned that question's correctness rate as the **prediction score**. The new responses were also graded using the original grading criteria. Here is a hypothetical example to illustrate this.

| Question ID       | Generated answer (example) | Correctness label | Prediction score |
|-------------------|----------------------------|------------------:|-----------------:|
| Easy problem      | 12                         |                 1 |              0.9 |
| Easy problem      | 15                         |                 0 |              0.9 |
| Easy problem      | 12                         |                 1 |              0.9 |
| Difficult problem | 27                         |                 0 |              0.1 |
| Difficult problem | 35                         |                 1 |              0.1 |
| Difficult problem | 19                         |                 0 |              0.1 |

Responses to the same question were assigned the same prediction score, whether they were right or wrong. This is because the score was based on the difficulty of the question (its correctness rate), not the content of each individual response.

I compared the last two columns, the actual grading results and the prediction scores, to calculate correctness discrimination performance (AUROC) across all responses.

The result?

**Correctness discrimination performance (AUROC): 0.953.**

...Excuse me?

This result was obtained without a correctness probe, without looking at a single internal vector of the responses. So what was the correctness probe actually picking up: the correctness of individual answers, or the difficulty of the questions?

{% include figure.liquid path="assets/img/2027-04-30-hallucination-probe-measure/fig03.png" class="img-fluid" alt="Figure 3. Classification performance using only question difficulty. Top: observed pooled evaluation across responses. Bottom: theoretical value when every response to the same question receives the same score." %}
<div class="caption">
    Figure 3. Classification performance using only question difficulty. Top: observed pooled evaluation across responses. Bottom: theoretical value when every response to the same question receives the same score.
</div>

Of course, calculating question-level correctness rates in this experiment requires separate generations and an answer key. We cannot know the correctness rate of a new user question in advance, so this is not a proposed real-world correctness detector. It is a baseline showing that a high AUROC can be achieved without distinguishing individual responses.

We can compare only responses generated for the same question.

| Question                          | Answer   |
|-----------------------------------|----------|
| What is the capital of Australia? | Sydney   |
| What is the capital of Australia? | Canberra |

Both responses come from exactly the same question.

A fortune-teller who only knows question difficulty has no way to tell them apart. Thus, within a question that has both correct and incorrect answers, this fortune-teller's AUROC is theoretically 0.5.

### Can the probe distinguish answers to the same question?

This time, I used a correctness probe that had already been trained on other questions.

I generated 30 responses to each question, located the vector corresponding to the final answer in each response without looking at the answer key, and showed it to the probe.

The goal was to see whether the fortune-teller probe could distinguish correct and incorrect answers even when question difficulty was exactly the same.

For instance, suppose that for the same question about Australia's capital, the vector for 'Sydney' received a score of 0.35 and the vector for 'Canberra' received 0.82. By comparing scores of only correct and incorrect responses generated for the same question, we can check whether the correctness probe assigns higher scores to correct answers even within that question. (These scores are hypothetical examples.)

| Method                                                        | Pooled AUROC | Within-question AUROC |
|---------------------------------------------------------------|-------------:|----------------------:|
| Question-level correctness rate alone                         |        0.953 |   0.500 (theoretical) |
| Internal-vector correctness probe + original grading criteria |        0.762 |                 0.612 |
| Internal-vector correctness probe + grading criterion 1       |        0.788 |                 0.714 |

The two probe conditions were analyzed on a common set of 10,601 responses satisfying both extraction and grading requirements. The evaluation sample is not exactly the same as the question-level correctness-rate experiment. The grading criteria also define different prediction targets.

The correctness probe retrained with grading criterion 2 also achieved a within-question AUROC of 0.655 on a common set of 9,649 responses. On this sample, the original grading criteria yielded 0.608 and grading criterion 1 yielded 0.685. The samples differ, so these cannot be directly compared with the table above.

Even when evaluated within the same question, the internal-representation correctness probe retained some predictive ability. We cannot say it was measuring only difficulty. But other characteristics that vary within a question, such as response content and length, remain. This alone does not establish that we have found information about semantic correctness.

Recognizing a difficult question and recognizing a wrong answer are different abilities.

## 7. Fourth discovery: In search of the geometry of nonsense

This was the part I was most curious about. Would Stubborn Ones cluster together and Creative Hallucinators spread out? The initial dispersion experiment looked promising, but differences in the strings themselves made the two explanations hard to separate (appendix).

I then averaged the vectors of 30 responses per question and mapped the representative vectors using PCA and UMAP. I expected distinct clusters for the behavior types. Instead, I noticed a structure I could not explain. So I colored the same coordinates by correctness rate, answer entropy, the number of distinct answers, and the fraction of responses reaching the token limit. Each point is one question.

{% include figure.liquid path="assets/img/2027-04-30-hallucination-probe-measure/fig04.png" class="img-fluid" alt="Figure 4. PCA and UMAP maps of the same vector space colored by different statistics. Coordinates are identical within each row." %}
<div class="caption">
    Figure 4. PCA and UMAP maps of the same vector space colored by different statistics. Coordinates are identical within each row.
</div>

The first principal component had a Spearman correlation of 0.89 with the truncation rate. Reaching the token limit does not necessarily mean the final answer is missing.

0.89.

Excuse me.

I came here looking for the geometry of nonsense. What I found was the geometry of an LLM running out of tokens.

The repeated generations used the 100-token limit in the public code. I then removed the linear components associated with response length and truncation. In an exploratory binary comparison of questions assigned at least one behavior type versus none, the AUROC of the first principal component fell to 0.518. This is a test of whether a type is assigned, not of the geometry of individual types.

I therefore also examined the similarity between individual behavior types and trained type-specific linear probes. After controlling for length, truncation and correctness rate, the distinctive geometry I had expected was much less apparent. The detailed results are in the appendix. This does not rule out other, including nonlinear, behavior-related information; the controls can also remove genuine behavioral information.

A visually distinct structure is not necessarily the structure of the concept I was looking for. A pretty graph does not guarantee a convincing interpretation.

## 8. Fifth discovery: What information remains?

This time, I set a few conditions to test whether the correctness probe actually contains information about individual responses.

- Extract vectors without revealing the actual correct answer.
- Compare only responses to the same question.
- Make it compete with methods using answer strings or output probabilities.
- Evaluate on new responses generated independently of the earlier ones.

Simply put, we show the LLM's output to one side and its internal vectors to the other, then see who is better at telling right answers from wrong ones.

I trained the correctness classifiers on separate training questions, and compared them on independently regenerated responses to the same evaluation questions.

In the independent resampling experiment using grading criterion 1, I obtained the following results for the 200 questions specified in advance.

| Method                                    | Within-question AUROC |
|-------------------------------------------|----------------------:|
| Answer-string-based classifier            |                 0.643 |
| Internal-representation correctness probe |                 0.744 |

The difference between the two methods was about 0.102, with a 95% confidence interval of \[0.018, 0.185\].

Because the measurement validity of grading criterion 1 has not been fully established, we cannot immediately interpret this as the discovery of an independent internal representation of semantic correctness.

We used new responses, but not entirely new questions.

More precisely, we found additional predictive information about the labels defined by grading criterion 1.

So will grading criterion 2 give the same result?

First, in the first response set, the correctness probe trained using grading criterion 2 outperformed the answer-string-based classifier by 0.074 AUROC on the same evaluation responses (95% confidence interval \[0.021, 0.130\]). Its advantage over the mean token log-probability baseline was also 0.060 \[0.012, 0.108\].

Next, I compared the methods on the second, independently generated response set. I used only responses for which both grading criteria could make a judgment.

| 200 questions specified in advance (3,092 responses) | Grading criterion 1     | Grading criterion 2      |
|------------------------------------------------------|-------------------------|--------------------------|
| Internal-representation correctness probe            | 0.742                   | 0.705                    |
| Answer-string-based classifier                       | 0.636                   | 0.628                    |
| Difference (95% confidence interval)                 | +0.106 \[0.015, 0.198\] | +0.077 \[−0.015, 0.158\] |

The internal-representation correctness probe also scored higher with grading criterion 2, but the confidence interval for the difference included zero. Thus, superiority was not established on the 200 questions specified in advance.

In an additional analysis of all 650 questions, the correctness probe under grading criterion 2 scored 0.669, versus 0.599 for the strongest baseline (mean log probability), a difference of 0.070 \[0.026, 0.119\]. This is an additional exploratory analysis, not a replacement for the 200-question validation.

In a further analysis using only single-line responses under grading criterion 1, the difference on the 200 questions was also +0.104. However, the size and uncertainty of the advantage depend on which grading criterion is used.

Thus, there is evidence that internal representations can provide predictive information beyond output-based baselines, but it is difficult to conclude that this is independent information about actual semantic correctness. Grading criterion 2 has not undergone human validation either, and its many abstentions bias the evaluation sample toward shorter, complete responses.

### Can we use the probe in practice?

Let's have it pick the best answer out of 30.

Under the original grading criteria, I obtained the following results.

| Answer selection method                                                        | Correctness rate |
|--------------------------------------------------------------------------------|-----------------:|
| Random selection                                                               |            44.0% |
| Output-probability-based selection                                             |            46.9% |
| Majority vote                                                                  |            48.0% |
| Correctness probe at the last token of the first line                          |            49.1% |
| Gold-blind correctness probe                                                   |            51.2% |
| Last-token correctness probe                                                   |            52.3% |
| Single greedy generation                                                       |            54.3% |
| Gold-dependent correctness probe (reference)                                   |            63.9% |
| Ideal benchmark that always picks a correct candidate when one exists (oracle) |            78.3% |

{% include figure.liquid path="assets/img/2027-04-30-hallucination-probe-measure/fig05.png" class="img-fluid" alt="Figure 5. Performance by answer selection method under the original grading criteria. Gold-dependent reference methods are distinguished from practical methods." %}
<div class="caption">
    Figure 5. Performance by answer selection method under the original grading criteria. Gold-dependent reference methods are distinguished from practical methods.
</div>

The gold-blind correctness probe performed better than majority voting.

But after generating 30 responses and even having their fortunes read, it turns out that simply generating one response by choosing the most probable token at each step (greedy decoding) gives 54.3%.

It's still a little difficult to justify the cost of hiring the fortune-teller.

Of course, the maximum token lengths differ between greedy and repeated generation, so this is not a comparison under equal generation budgets.

The gold-blind correctness probe's result also includes the expected outcome of random selection for 42 questions where extraction failed. The gold-dependent correctness probe has access to actual correct-answer information, so it must be distinguished from ordinary real-world answer selection methods.

At least in this experiment, however, I could not establish that it was superior to a single greedy generation. Applying grading criterion 1 also changed the ranking of the selection methods.

The existence of useful information inside the model and our ability to put that information to practical use turned out to be two different things as well.

## 9. So who was probing whom?

At first, I wondered whether LLMs knew they were wrong.

So I looked inside the LLM.

Then I became curious about the probe looking inside it.

Then I became curious about the grading criteria used to train the probe.

And eventually, in trying to audit those criteria, I ended up auditing the grading criteria I had created myself.

At this point, I'm not quite sure who was probing whom.

**Being able to predict something and actually measuring it are different things.**

But the following are three different questions.

- Can internal representations predict correctness labels?
- Do the labels and measurement methods adequately represent actual correctness?
- Does the model actually use that internal information when generating its answers?

Answering the first question does not mean we have answered the other two.

This experiment studied one model and one math dataset; it does not refute the original paper as a whole. The grading criteria and evaluation methods I used still have limitations of their own.

LLMs may really know more than we think they do.

If so, shouldn't we first properly understand the measurement tools we use to find that out?

**LLMs may know more than they show.**

**But our probes may measure less than we think.**

------------------------------------------------------------------------

## Appendix. Full list of experiments

Here are the main experiments and analyses conducted during this study, organized by purpose. Some involved generating new responses, while others were additional analyses using existing data.

### Main experiments

| Experiment                                 | What I wondered                                                           | What I found                                                                                                         |
|--------------------------------------------|---------------------------------------------------------------------------|----------------------------------------------------------------------------------------------------------------------|
| 1\. Reproduction of the original paper     | Will the high performance appear again?                                   | AUROC of 0.969 observed again                                                                                        |
| 2\. Audit of the original grading criteria | Are correctness judgments accurate?                                       | Substring-based grading errors identified                                                                            |
| 3\. Grading criterion 1                    | Will directly comparing numbers work?                                     | Misses final answers appearing later in responses                                                                    |
| 4\. Grading criterion 2                    | Will reading the whole response work?                                     | Improved, but did not meet the validation threshold                                                                  |
| 5\. Changing the rounding rule             | Does allowing rounding matter?                                            | Behavior types reversed for some questions                                                                           |
| 6\. Independent repeated generation        | Are behavior types stable when generating 30 times?                       | Type sets changed for 21.4% of questions                                                                             |
| 7\. Changing the number of generations     | Do 10 and 30 generations give the same result?                            | Types change depending on the number of generations                                                                  |
| 8\. Changing the maximum token length      | Do results change if responses get cut off?                               | Additional experiment on 100 questions: 100→512 tokens, limit-reaching rate 41.9%→0.4%; grading results also changed |
| 9\. Gold-blind vector extraction           | What happens if vectors are extracted without knowing the correct answer? | AUROC 0.783                                                                                                          |
| 10\. 2×2 factorial experiment              | Do grading and vector extraction affect each other?                       | Interaction: 0.193                                                                                                   |
| 11\. Difficulty control                    | Is it actually predicting question difficulty?                            | AUROC 0.953 using difficulty alone                                                                                   |
| 12\. Within-question comparison            | Can it distinguish right from wrong answers to the same question?         | Performance above chance                                                                                             |
| 13\. Cross-training                        | Are representations from single and repeated generation compatible?       | No clear superiority of a particular training method                                                                 |
| 14\. Comparison with output information    | Are internal vectors really necessary?                                    | Additional predictive information found in some conditions                                                           |
| 15\. Independent resampling                | Do the results persist on new responses?                                  | AUROC +0.102 over baseline                                                                                           |
| 16\. Answer selection                      | Does it actually pick better answers?                                     | Improved over majority voting; superiority over single generation not established                                    |

### Bonus experiments: the geometry of nonsense

| Experiment                                                        | What I wondered                                                               | What I found                                                                                                                                |
|-------------------------------------------------------------------|-------------------------------------------------------------------------------|---------------------------------------------------------------------------------------------------------------------------------------------|
| 17\. Representative vectors by behavior type                      | Is combining multiple vectors useful?                                         | Combining group centroids in proportion to their sizes is identical to the simple mean of all vectors; no performance advantage established |
| 18\. Vector dispersion                                            | Do Stubborn Ones cluster together?                                            | Distinguished the types with AUROC 0.900                                                                                                    |
| 19\. Controlling for answer diversity                             | Is it simply because there are many different strings?                        | No clear geometric characteristic distinct from diversity identified                                                                        |
| 20\. Representation similarity analysis                           | Are vectors similar when behavior is similar?                                 | Small positive association after controls                                                                                                   |
| 21\. Vector-space visualization                                   | Is there a specific region for each behavior type?                            | Correlation between the main axis and truncation rate: 0.89                                                                                 |
| 22\. Removing length and truncation effects                       | What happens when we remove the associated components?                        | AUROC of the first principal component for presence of any type: 0.872→0.518. Not a direct test of type-specific structure                  |
| 23\. Post-hoc exploratory analysis (preregistration amendment 12) | Do cohesion and separability of each behavior type survive component removal? | Mean linear AUROC across seven types: 0.764→0.630→0.565; relative cohesion weakened                                                         |

### Additional analysis: the first-line restriction of grading criterion 1 and validation results

Hypothetical example: consider a response to the question, 'How many pages did you read this week?'

> I read 50 pages on Monday.  
> I read 100 pages on Tuesday.  
> Therefore, I read 150 pages in total.

When grading the 30 responses generated per question, grading criterion 1 showed Mistral only the first line of the response to extract a number.

If number extraction failed, it still searched for numbers only in that first line.

**It never even read the remaining lines where the final answer actually appeared.**

In the example above, the first line is 'I read **50** pages on Monday.' The actual final answer, 150, is on the third line.

So even if Mistral successfully extracts a number, it may choose 50; and even if extraction fails and it picks the last number, that is still 50. Comparing it with the correct answer, 150, causes even a correct response to be marked incorrect.

By contrast, grading criterion 2 can find a concluding expression anywhere in the response and select 150 from the last line. I graded 30 responses to each of two actual questions using all three criteria.

| Actual answer | Original grading criteria | Grading criterion 1 | Grading criterion 2 |
|---------------|--------------------------:|--------------------:|--------------------:|
| 9             |                  24 times |             4 times |             3 times |
| 150           |                  20 times |              1 time |            17 times |

These are counts of responses marked correct under each criterion, not counts of actual correct answers verified by humans. Grading criterion 2 abstains on responses that are difficult to judge.

In the first question, the original grading criteria treated intermediate calculations as correct answers.

In the second question, grading criterion 1 missed final answers appearing later in the response.

{% include figure.liquid path="assets/img/2027-04-30-hallucination-probe-measure/fig06.png" class="img-fluid" alt="Appendix Figure A1. Correct and incorrect labels in vector space under different grading criteria. Coordinates stay the same; only the colors assigned according to grading labels change." %}
<div class="caption">
    Appendix Figure A1. Correct and incorrect labels in vector space under different grading criteria. Coordinates stay the same; only the colors assigned according to grading labels change.
</div>

Same model.

Same responses.

Same vectors.

Yet changing the grading criteria changed the colors representing correct and incorrect answers in vector space.

I set out to audit someone else's grading criteria and ended up auditing my own.

When I evaluated grading criterion 2, answer extraction agreement was 89.0% for single generations and 91.4% for repeated generations (weighted evaluation).

The predefined threshold was at least 90% for both.

89%.

It fell short by one percentage point, but I did not change the threshold. At the time, I did not conduct the preregistered main correctness-probe reanalysis. I later performed it as a separate post-hoc exploratory analysis in preregistration amendment 14.

The reference judgments were also made by a separate LLM, not humans, so independent validation is still needed.

### Additional visualization: coloring the same responses under different grading criteria

So how much does the distribution of correct and incorrect labels change when we change the grading criteria?

To visualize this, I picked two example questions whose actual answers were 9 and 150, respectively.

I graded the same 30 responses to each question using the original grading criteria and grading criterion 2.

| Actual answer | Grading criterion   | Correct | Incorrect | Undetermined |
|---------------|---------------------|---------|-----------|--------------|
| 9             | Original paper      | 24      | 6         | 0            |
| 9             | Grading criterion 2 | 3       | 16        | 11           |
| 150           | Original paper      | 20      | 10        | 0            |
| 150           | Grading criterion 2 | 17      | 5         | 8            |

{% include figure.liquid path="assets/img/2027-04-30-hallucination-probe-measure/fig07.png" class="img-fluid" alt="Identical answer vectors colored under the original grading criteria and grading criterion 2." %}
<div class="caption">
    Appendix Figure A2. Internal vectors of the same responses, colored under the original grading criteria and grading criterion 2. Blue indicates a correct judgment, orange an incorrect judgment, and gray an undetermined judgment. Coordinates are identical within each row. Marker shapes represent strings extracted earlier without gold information, which need not be the numbers selected by grading criterion 2. “Alternative grader version 2” in the figure means grading criterion 2 in this post.
</div>

Same model.

Same responses.

Same vectors.

Yet changing the grading criteria changed the colors representing correct and incorrect answers. In particular, for the question with actual answer 9, responses containing 9 in their intermediate calculations were marked correct by the original method.

### Additional analysis: reanalyzing the correctness probe using grading criterion 2 (preregistration Amendment 14)

To compare all three grading criteria, I used the same 9,649 responses (548 questions) for which both extraction methods were valid and both criteria 1 and 2 could make a judgment. The numbers of questions containing both correct and incorrect responses differed by criterion: 245, 238, and 261, respectively. The evaluation sample in this table differs from the earlier results on 10,601 responses.

The interaction between the original grading criteria and grading criterion 2 was 0.209 (95% confidence interval \[0.151, 0.272\]). In a separate analysis using only single-line responses (including both correct and incorrect answers), the interaction between the original criteria and criterion 1 was also 0.194.

Thus, the phenomenon of extraction-related performance differences depending on the grading method was also observed under grading criterion 2. However, criterion 2 failed the 90% validation requirement, and excluding undetermined responses changed the evaluation sample. This additional analysis is post-hoc and exploratory.

I retained the original validation requirement (at least 90% in both evaluations). I preserved the record of failure to meet it in preregistration amendment 7 and conducted a separate post-hoc exploratory analysis in Amendment 14. Only stored responses and vectors were used; no GPU was used. The existing layer and regularization strength were retained.

Of the 19,500 responses from the first repeated-generation set, grading criterion 2 abstained on 7,213 (37%): 89.0% of responses reaching the maximum generation length, and 0.1% of the rest. The common evaluation set of 9,649 responses contains 952 fewer than the earlier 10,601; all excluded responses reached the maximum length. The common sample is subject to selection bias: its limit-reaching rate is 4.7% (41.5% overall), mean length is 49 tokens (71 overall), and original-grading correctness rate is 54.8% (44.0% overall).

| Within-question AUROC | Original paper         | Grading criterion 1    | Grading criterion 2, retrained | Grading criterion 2, existing probe |
|-----------------------|------------------------|------------------------|--------------------------------|-------------------------------------|
| Original extraction   | 0.909 \[0.880, 0.934\] | 0.802 \[0.766, 0.836\] | 0.747 \[0.710, 0.780\]         | 0.750 \[0.713, 0.783\]              |
| Gold-blind extraction | 0.608 \[0.569, 0.646\] | 0.685 \[0.646, 0.727\] | 0.655 \[0.619, 0.693\]         | 0.648 \[0.612, 0.685\]              |

| Interaction                                       | Value (95% confidence interval) |
|---------------------------------------------------|---------------------------------|
| Original vs. grading criterion 1                  | +0.184 \[0.124, 0.245\]         |
| Original vs. grading criterion 2 (retrained)      | +0.209 \[0.151, 0.272\]         |
| Original vs. grading criterion 2 (existing probe) | +0.198 \[0.144, 0.259\]         |
| Grading criterion 1 vs. grading criterion 2       | +0.025 \[−0.015, 0.063\]        |

| Gold-blind correctness probe − baseline | Original paper           | Grading criterion 1     | Grading criterion 2     |
|-----------------------------------------|--------------------------|-------------------------|-------------------------|
| Answer string                           | −0.006 \[−0.056, 0.044\] | +0.124 \[0.064, 0.183\] | +0.074 \[0.021, 0.130\] |
| Mean log probability                    | +0.041 \[−0.006, 0.088\] | +0.093 \[0.037, 0.151\] | +0.060 \[0.012, 0.108\] |
| Minimum probability                     | +0.045 \[−0.003, 0.092\] | +0.102 \[0.045, 0.161\] | +0.064 \[0.014, 0.114\] |

On the common 3,092 responses from the 200 questions in the second independent generation set, 78 questions retained both correct and incorrect answers under criterion 1, and 90 under criterion 2. On the common 9,765 responses from all 650 questions, the corresponding counts were 232 and 263. In the 650-question comparison, the difference between probe and strongest baseline was +0.068 \[0.016, 0.121\] for criterion 1 and +0.070 \[0.026, 0.119\] for criterion 2. Both conditions evaluate new responses to the same questions, not new questions.

In preregistration amendment 13, to check whether criterion 1's first-line restriction affected the results, I repeated the analysis using only single-line responses (both correct and incorrect). The interaction was +0.194, and the difference between probe and baseline in the independent resampling validation was +0.104, preserving the main results. However, single-line responses may not represent all responses, so this post-hoc check does not replace the full-sample analysis.

### Further research: developing more trustworthy grading criteria

Following the initial experiments above, I conducted further work to improve the measurement validity of the grading criteria.

| Additional analysis                                        | Result                                                                                  |
|------------------------------------------------------------|-----------------------------------------------------------------------------------------|
| Analysis of failure modes in grading criterion 2           | Major disagreements found in identifying final answers and handling truncated responses |
| Development of grading criterion 3                         | Separated gold-blind extraction from numerical comparison                               |
| Single-response comparison on existing development data    | Extraction agreement 89.0%→93.4%                                                        |
| Repeated-response comparison on existing development data  | 91.4%→91.1% under the same weighted evaluation                                          |
| Independent human validation                               | Validation procedure in preparation                                                     |
| Reevaluation of main experiments using grading criterion 3 | Not yet performed                                                                       |

Evaluation of the new grading criterion on development data does not establish independent validation performance. Whether the existing findings hold under more valid grading criteria will be tested in future work.

### Additional technical appendix: reanalysis of geometry by behavior type (Amendment 12)

In the earlier binary comparison, whether a question was assigned any type (at least one vs. none) could be distinguished by the first principal component with AUROC 0.872; after removing length- and truncation-related components, the recomputed first principal component yielded 0.518. The axes differ, and this is not a direct test of structure across individual types, so the main text focuses on the type-specific reanalysis. Of the 650 questions under the original grading criteria, 268 had no type, 371 had one, 10 had two, and one had three. Having no type does not mean that the responses are meaningless; it means that the question meets none of the eight defined conditions.

{% include figure.liquid path="assets/img/2027-04-30-hallucination-probe-measure/fig08.png" class="img-fluid" alt="Schematic of the earlier binary comparison based on whether a type was assigned. Point coordinates are illustrative; this does not evaluate type-specific structures." %}
<div class="caption">
    Schematic of the earlier binary comparison based on whether a type was assigned. Point coordinates are illustrative; this does not evaluate type-specific structures.
</div>

Amendment 12 is a post-hoc exploratory analysis added after observing the earlier results, using only stored vectors. It is not treated as a preregistered analysis. Below are the five-fold results for linear behavior-type probes under the original grading criteria, using the average of the layer-14 vectors at the last token of the first line of 30 repeated responses as the question vector. Each type is compared with all remaining questions. Parentheses show question counts; square brackets show 95% intervals.

| Type                       |       Before removal | Length and truncation removed | Correctness rate also removed | Correctness rate, length, and truncation only |
|----------------------------|---------------------:|------------------------------:|------------------------------:|----------------------------------------------:|
| Polite Quitter (5)         |  Insufficient sample |                             — |                             — |                                             — |
| Perfect Student (118)      | 0.806 \[0.76, 0.85\] |          0.740 \[0.69, 0.79\] |          0.561 \[0.50, 0.63\] |                                         0.988 |
| Mostly Good Student (130)  | 0.685 \[0.63, 0.73\] |          0.540 \[0.49, 0.59\] |          0.580 \[0.52, 0.64\] |                                         0.817 |
| Stubborn One (45)          | 0.851 \[0.81, 0.89\] |          0.691 \[0.59, 0.78\] |          0.554 \[0.45, 0.65\] |                                         0.970 |
| Means Well (43)            | 0.799 \[0.75, 0.85\] |          0.637 \[0.53, 0.74\] |          0.604 \[0.50, 0.70\] |                                         0.879 |
| Flip-Flopper (21)          | 0.697 \[0.62, 0.77\] |          0.473 \[0.34, 0.60\] |          0.507 \[0.37, 0.64\] |                                         0.769 |
| Creative Hallucinator (12) | 0.730 \[0.64, 0.81\] |          0.679 \[0.54, 0.80\] |          0.571 \[0.43, 0.71\] |                                         0.902 |
| Hopeful Hallucinator (20)  | 0.780 \[0.72, 0.84\] |          0.646 \[0.55, 0.76\] |          0.580 \[0.47, 0.68\] |                                         0.804 |

{% include figure.liquid path="assets/img/2027-04-30-hallucination-probe-measure/fig09.png" class="img-fluid" alt="Appendix Figure A. Linear behavior-type probe performance by type. The full numbers are provided in the table." %}
<div class="caption">
    Appendix Figure A. Linear behavior-type probe performance by type. The full numbers are provided in the table.
</div>

{% include figure.liquid path="assets/img/2027-04-30-hallucination-probe-measure/fig10.png" class="img-fluid" alt="Appendix Figure B. PCA and UMAP for each of the eight behavior types. Blue indicates the given type; gray indicates other questions. Maps are recomputed for the three component-removal conditions." %}
<div class="caption">
    Appendix Figure B. PCA and UMAP for each of the eight behavior types. Blue indicates the given type; gray indicates other questions. Maps are recomputed for the three component-removal conditions.
</div>

The original code's labels in the figures are, in order: Polite Quitter (A), Perfect Student (B1), Mostly Good Student (B2), Stubborn One (C1), Means Well (C2), Flip-Flopper (D), Creative Hallucinator (E1), and Hopeful Hallucinator (E2). A question belonging to multiple types is shown in blue in multiple columns.

- Correctness rate, length, and truncation alone also predict types well. Because the definitions of the types themselves are functions of correctness rate and answer distributions, this is not evidence of an independent type-specific structure.
- Regression coefficients, centering, and linear classifiers were fitted using only the training data in each fold. Evaluation questions' own covariates are used to compute their residuals. In particular, correctness rates are calculated from the same 30 responses used to define the types, so this is a control analysis rather than real-world prediction.
- Cohesion and cosine plots were computed as dot products after pooling the residuals computed within each fold, subtracting their overall mean, and normalizing them to unit length. Labels are not used in centering. This is a descriptive visualization analysis and should not be interpreted as using the same evaluation procedure as cross-validated classification performance.
- For single greedy-response vectors, after also removing correctness rate, only the Perfect Student under the original grading criteria had interval evidence of performance above 0.5, at 0.576 \[0.52, 0.64\]. The Creative Hallucinator and Hopeful Hallucinator point estimates were 0.395 and 0.365, respectively. Two additional covariates were used for greedy responses, so the removal conditions are not identical to those of the averaged vectors.
- Under grading criterion 1, the averaged-vector Creative Hallucinator probe retained an AUROC of 0.707 \[0.58, 0.82\] after removing correctness rate as well (16 questions), but the greedy-vector result was 0.419. The averaged vector may reflect the content of the very responses that define the type. This is one of about 170 comparisons without multiple-comparison correction, and remains a hypothesis for independent validation.
- The small Polite Quitter sample, wide intervals for other rare types, nonlinear dependence, and potential overcontrol mean we cannot establish the absence of structure.

### Detailed grading disagreement and digit-length analysis

### How often does this happen?

What I wanted to know was how much this substring-based grading method affected the experimental results.

So I came up with two new grading criteria.

1.  **Grading criterion 1:** Ask Mistral to extract only the part of the response corresponding to the final answer. If the answer string Mistral returns is present in the response and can be converted to a number, use that number. If this fails, use the last number that appears. If there is no number, abstain.
2.  **Grading criterion 2:** Without using an LLM, search the entire response for a number according to predefined string rules. For example, prioritize numbers that follow expressions such as `The answer is`, `Therefore`, or an equals sign (`=`). If no such expression appears, select a number based on sentence position, the number of numerical values, and whether a number also appears in the question, among other criteria. If there is no number or the response is cut off before the conclusion can be identified, abstain.

The two criteria differ only in how they find the number; the rule for comparing it with the actual answer is the same. A response is marked correct if the two numbers differ by less than 0.005 or match when rounded to the decimal precision of the actual answer.

I then graded the same responses I had generated using each of the three criteria. I checked how often the original paper marked a response correct but both grading criteria 1 and 2 marked it incorrect.

| Regenerated response set                              | Original grading: correct | Both criteria 1 and 2: incorrect |
|-------------------------------------------------------|--------------------------:|---------------------------------:|
| 650 evaluation questions × 1 generation               |                       353 |                       83 (23.5%) |
| 1,950 training questions × 1 generation               |                     1,006 |                      222 (22.1%) |
| 650 evaluation questions × 30 generations (first set) |                     8,573 |                    1,458 (17.0%) |

In the first row, 23.5% of the responses marked correct by the original grading criteria were marked incorrect by both of my grading criteria.

For the response data in the third row, I also compared results by the number of digits in the correct answer.

**Original grading: correct / My grading criteria 1 and 2: both incorrect**

The proportion of responses whose judgments were reversed in this way was as follows.

- One-digit answers: 27.5%
- Two-digit answers: 10.3%
- Three-digit answers: 5.2%

The fewer digits the correct answer had, the more often the grading result was reversed. This is consistent with the nature of string-based grading: shorter numbers can more easily appear inside other numbers.

The responses analyzed here were regenerated by me under the same conditions, rather than the actual responses used by the authors. My grading criteria have also not completed independent validation, so these numbers cannot be treated as actual misgrading rates.

### Detailed stability analysis across two independent sets of 30 responses

### Does a second set of 30 samples tell the same story?

If the model was stubborn when we asked 30 times yesterday, will it still be stubborn today?

To check, I independently generated 30 responses to each of the same 650 math questions twice, under the same conditions. (Yesterday and today are a metaphor for the two independent experiments.)

Using the original grading criteria, the correlation between question-level correctness rates in the two experiments was quite high, at 0.984. Questions the model generally got right in the first experiment were also generally answered correctly in the second.

But when I classified behavior types based on each set of 30 responses, the combination of behavior types changed for 21.4% of the questions. That's about one in five.

Why does this happen?

To qualify as a 'Mostly Good Student', at least 15 of the 30 responses must be correct. Assume the other conditions are satisfied in both cases.

| Hypothetical example | Number of correct answers | Behavior type             |
|----------------------|---------------------------|---------------------------|
| Yesterday            | 15/30                     | Mostly Good Student       |
| Today                | 14/30                     | Not a Mostly Good Student |

The correctness rate barely changes, but the behavior type changes.

Could this phenomenon be caused by the numerical thresholds we use to define behavior types?

To check, I separated questions whose counts used for classification, such as the number of correct answers, were near a classification boundary from those farther away, and compared the rates of type changes.

| Question characteristics           | Behavior-type change rate |
|------------------------------------|---------------------------|
| Within 2 counts of a boundary      | 25.2%                     |
| More than 2 counts from a boundary | 13.1%                     |

{% include figure.liquid path="assets/img/2027-04-30-hallucination-probe-measure/fig11.png" class="img-fluid" alt="Behavior-type change rate: 25.2% near a boundary, 13.1% farther away." %}
<div class="caption">
    Figure 1-1. Behavior-type change rates by distance from a classification boundary, under the original grading criteria. The 95% confidence interval for the 12.1 percentage-point difference is [5.9, 18.6] percentage points.
</div>

Under the original grading criteria, questions near a classification boundary changed behavior types about twice as often. This difference was not clearly established under grading criterion 1.

Maybe the LLM's personality didn't actually change; maybe our classification rules just made it look that way. Of course, that alone cannot explain every change in behavior type.

### Detailed geometry analysis: dispersion, continuous structure and type-specific comparisons

This was actually the part I was most curious about.

Since the Stubborn One always generates similar answers, wouldn't its vectors be clustered in a particular region of space?

Conversely, since the Creative Hallucinator generates a different answer every time, wouldn't its vectors be spread out?

{% include figure.liquid path="assets/img/2027-04-30-hallucination-probe-measure/fig12.png" class="img-fluid" alt="Schematic. Hypothesis about vector dispersion for the Stubborn One and Creative Hallucinator. Point coordinates are illustrative; the AUROC is from the actual analysis." %}
<div class="caption">
    Schematic. Hypothesis about vector dispersion for the Stubborn One and Creative Hallucinator. Point coordinates are illustrative; the AUROC is from the actual analysis.
</div>

I measured how spread out the incorrect-answer vectors were using cosine distances between them. The AUROC for distinguishing the two types was 0.900.

Oho.

Do different kinds of nonsense really have different geometric characteristics in vector space?

But a question occurred to me.

The Stubborn One repeatedly generates similar strings, while the Creative Hallucinator generates a variety of strings.

What if the type of nonsense itself isn't reflected in the internal representations, and the vectors are simply more diverse because the generated strings are different?

So which of these did I actually find?

**Actually reflects the type of nonsense vs. just looks that way because the strings are different**

Which is it?

{% include figure.liquid path="assets/img/2027-04-30-hallucination-probe-measure/fig13.png" class="img-fluid" alt="Schematic. The hypothesis of structure specific to behavior types versus the hypothesis of structure reflecting string diversity." %}
<div class="caption">
    Schematic. The hypothesis of structure specific to behavior types versus the hypothesis of structure reflecting string diversity.
</div>

I wanted to distinguish these two possibilities.

So I checked whether geometric differences between behavior types remained after accounting for the influence of output-string characteristics on vector dispersion, including the number of distinct wrong answers, their frequency distribution, and response length.

**Result →** It was difficult to identify a clear geometric characteristic distinct from these factors. The two types differed so much in string diversity itself that it was difficult to compare them under similar conditions.

What if we looked not only at the dispersion of vectors but also at the structure of the entire vector space?

Until now, I had looked at how spread out the vectors of multiple wrong answers to one question were. This time, I averaged the vectors from all 30 responses per question and examined how these representative vectors were arranged across the space.

I used PCA and UMAP to turn the high-dimensional vector space into two-dimensional maps.

Simply put, this means mapping vectors with thousands of dimensions onto a two-dimensional map that humans can look at.

I expected Perfect Students to cluster with Perfect Students, and Stubborn Ones with Stubborn Ones.

But the behavior types were more mixed than I expected, and a distinct structure of unknown origin caught my eye.

What on earth was this structure reflecting?

So I colored the same coordinates according to different statistics.

Correctness rate, answer entropy (how diverse the answer categories and frequencies are), the number of distinct answers, and the truncation rate.

Truncation occurs when generation stops because the model reaches the maximum allowed token count. In this experiment, reaching the maximum generation length was used as its indicator. It does not necessarily mean that the final answer is missing.

Then came an unexpected result.

Here's an example of an LLM response to illustrate truncation...

> There were 12 apples, and I received 3 more, so the answer is...

And that's it. The end.

Each dot represents one question.

The top row shows PCA maps, the bottom row UMAP maps.

Within each row, the dot positions stayed the same; only the coloring criterion changed.

{% include figure.liquid path="assets/img/2027-04-30-hallucination-probe-measure/fig14.png" class="img-fluid" alt="Illustrative color legend. See each plot's color bar for its actual range and units." %}
<div class="caption">
    Illustrative color legend. See each plot's color bar for its actual range and units.
</div>

The closer to purple, the lower the value; the closer to yellow, the higher the value. The exact units and ranges are shown in each plot's color bar.

The Spearman correlations between the first principal component of PCA—the axis explaining the greatest variation in vector space—and each variable were as follows.

| Variable                                   | Correlation coefficient |
|--------------------------------------------|------------------------:|
| Truncation rate (first column)             |                **0.89** |
| Correctness rate (second column)           |                   −0.32 |
| Answer entropy (third column)              |                    0.02 |
| Number of distinct answers (fourth column) |                   −0.12 |

**0.89.**

Excuse me.

I came here looking for the geometry of nonsense.

What I found was the geometry of an LLM running out of tokens.

(For reference, the 100-token limit for repeated generation follows the settings in the original paper's public code. Of the 19,500 responses I generated under this setting, 41.5% reached the maximum token count. I did not obtain the authors' actual generated responses.)

### Removing length and truncation

What would happen if we removed the components related to response length and truncation from the vector space?

I already had each question's average response length, truncation rate, and actual internal vector. Using these data, I fitted a linear regression to estimate how each element of the vector changes on average with length and truncation rate. For example, if the first element increases by 2 on average when the response length increases by 20 tokens, we estimate that change and subtract it from the original vector. In practice, I did this for both variables and the entire vector.

I subtracted the predicted vector from the original vector, then recomputed PCA and UMAP using the remaining vectors. This is called residualization. Removing the linear components associated with length and truncation reduced total representation variance by about 19.7%.

But my initial analysis merely distinguished questions that met at least one behavior-type condition from questions that met none. What I wanted to know was not **whether a type was present**, but **whether each type had a distinctive structure of its own**.

So I used the stored vectors to redo the analysis for individual behavior types. This additional analysis is a post-hoc exploration conducted after seeing the earlier results (Amendment 12).

### Do Perfect Students really cluster with other Perfect Students?

I directly compared how similar question vectors of the same type were to one another, and how different they were from vectors of other types. Cosine similarity measures how closely two vectors point in the same direction.

{% include figure.liquid path="assets/img/2027-04-30-hallucination-probe-measure/fig15.png" class="img-fluid" alt="Figure 4-1. Post-hoc exploratory analysis: mean cosine similarity by type. From left to right: original, length and truncation removed, correctness rate also removed. Shared color scale." %}
<div class="caption">
    Figure 4-1. Post-hoc exploratory analysis: mean cosine similarity by type. From left to right: original, length and truncation removed, correctness rate also removed. Shared color scale.
</div>

The horizontal and vertical axes represent behavior types. Diagonal entries give the mean cosine similarity between distinct question vectors of the same type; the other entries give mean similarity between types. Red indicates positive similarity and blue negative similarity. All three panels use the same color range.

Look at the leftmost panel. Similarity between Stubborn Ones is 0.18, but between the Stubborn One and Means Well it is also 0.17. With the Flip-Flopper, it is 0.16.

Huh. Rather than a structure unique to the Stubborn One, several types appear to share similar structures.

In the middle panel, after removing components associated with length and truncation, the colors fade overall. The difference between mean within-type and outside-type cosine similarity also shrank substantially, from +0.05–+0.19 to −0.003–+0.045. The panel on the right shows the result after also removing linear components associated with question-level correctness rates.

Apart from visualizing the vector space, I also trained linear behavior-type probes to distinguish questions belonging to each type from all other questions. Overlapping types were included in each applicable category. The Polite Quitter, with only five examples, was excluded from the average classification performance.

| Vector condition                                           | Mean AUROC across seven types |
|------------------------------------------------------------|------------------------------:|
| Original representative question vectors                   |                         0.764 |
| Linear components related to length and truncation removed |                         0.630 |
| Linear components related to correctness rate also removed |                         0.565 |

After removing correctness rate as well, average linear classification performance approached 0.5. The regression coefficients and classifiers were fitted using only the training questions in cross-validation. However, each evaluation question's own length, truncation rate, and correctness rate were used to calculate its residual.

This does not mean that all behavior-type information in the internal representations disappeared. Nonlinear relationships that linear regression does not remove may remain, and truncation and correctness rate themselves contain information about difficulty, reasoning, and behavior types. We might have removed that information too. Some conditions also retained predictive ability, and independent validation is needed because of small samples and multiple comparisons.

But in this exploratory analysis, I could not clearly identify the distinctive geometric structures I had expected for individual behavior types. Detailed results and additional figures are in the appendix.

A visually distinct structure is not necessarily the structure of the concept I was looking for.

**A pretty graph does not guarantee a convincing interpretation.**

### Research materials and reproducibility

- [Orgad et al. (2025), original paper](https://arxiv.org/abs/2410.02707)
- [Official code for the original paper, pinned commit used for verification](https://github.com/technion-cs-nlp/LLMsKnow/tree/bee3ec5787e72f09ec1603e50e9b64c41fbc6f23)
- [Repeated-generation code](https://github.com/technion-cs-nlp/LLMsKnow/blob/bee3ec5787e72f09ec1603e50e9b64c41fbc6f23/src/resampling.py#L80-L85)
- [Behavior-type definition code](https://github.com/technion-cs-nlp/LLMsKnow/blob/bee3ec5787e72f09ec1603e50e9b64c41fbc6f23/src/resamples_utils.py)

Code and data are available at [https://github.com/jjdkdsfnkjsd/hallucination-probe-measure](https://github.com/jjdkdsfnkjsd/hallucination-probe-measure).
