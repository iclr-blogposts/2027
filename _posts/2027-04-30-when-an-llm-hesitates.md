---
layout: distill
title: "When an LLM Hesitates, Should You Intervene?"
description: >-
  Average next-token uncertainty (entropy) helps rank finished answers for
  review, but should we edit a step when its entropy and the change in next-token
  probabilities since the previous step add up to a high score? In 1,171 replays
  limited to the length of each original continuation, the wording changed
  nearly half the time after one edit and fewer answers earned credit overall.
  Before acting on a flag, compare what the model writes from the same words
  with and without the edit, under the same token limit and scorer.
date: 2027-04-30
future: true
htmlwidgets: true
authors:
  - name: Anonymous
bibliography: 2027-04-30-when-an-llm-hesitates.bib
toc:
  - name: Two endings to the same calculation
  - name: What DeepConf can do with several answers
  - name: What the score tells you
  - name: Where an edit changes the answer
  - name: One model scores higher with the edit
  - name: What to measure before stepping in
---

<style>
  d-article figure > figcaption, d-article table > caption, d-article details > summary { color: var(--global-text-color); }
  d-article figcaption a, d-article details > a { --global-theme-color: var(--global-text-color); text-decoration: underline; }
  d-article > .table-responsive { min-width: 0; max-width: 100%; overflow-x: auto; }
</style>

Walter’s lawyer promises to donate three times what everyone else gives. Walter has collected 500 dollars from his neighbors, 1,500 from an online fund and 200 from a friend. A language model puts the lawyer’s pledge at 6,000 dollars, leaving out the friend’s 200. Its next sentence mentions the friend again. Would you interrupt it just as it seems to have spotted its mistake?

In each of 1,171 recorded answers, we looked for hesitation after the first token, flagging steps where a score based on next-token probabilities exceeded a threshold. We kept the words before the highest-scoring flagged step and replayed the rest with one edit to the model’s state. The wording changed nearly half the time at that step, compared with about one in ten when we made the same edit at a random step. Each replay could use only as many tokens as the original continuation had used. Under that limit, 25 answers gained credit and 60 lost it. In 42 of those losses, the original answer had finished and the edited one was cut off.

## Two endings to the same calculation

Walter’s problem and a second one, about spoons, come from the grade-school arithmetic benchmark GSM8K <d-cite key="cobbe2021training"></d-cite>. Phi-3.5-mini-instruct wrote its answers one token at a time, always taking the most likely one, which is called greedy decoding. A token might be a word or just part of a number. Looking back at its next-token probabilities after it finished, we flagged one step in each answer. Both choices begin with the words up to that step.

<figure>
  <iframe src="{{ 'assets/html/2027-04-30-when-an-llm-hesitates/paired-replays.html' | relative_url }}" title="Choose whether to edit two recorded solutions and reveal their endings" loading="eager" width="100%" height="600" style="border:0;display:block;"></iframe>
  <figcaption>Figure 1. The shaded passage is the shared beginning. Choose what you would do next, then open both endings to see what the model wrote. <a href="{{ 'assets/html/2027-04-30-when-an-llm-hesitates/paired-replays.html' | relative_url }}" target="_blank" rel="noopener">Open the worked examples separately.</a></figcaption>
</figure>

Look at the first word after “the total amount.” The unedited model writes “collected” and the edited model writes “contributed.” Either word fits, but the arithmetic diverges a few words later. The unedited model adds the friend’s 200 to the 2,000 already raised, triples 2,200, and answers 6,600 dollars. The edited model counts the lawyer’s own pledge in the subtotal and gives 6,000 dollars as its final answer.

In the spoon problem, the same edit helps. Julia has 12 spoons left after using three, and her husband brought five. The unedited model subtracts the three she used a second time and answers four. The edited model adds them back and gets ten. We chose these examples after seeing their opposite outcomes. Across all 199 questions in this model’s GSM8K replay set, nine originally wrong answers became right and eleven originally right answers became wrong. Both examples ran to the model’s end-of-answer token, the token a model emits when it has finished, in both continuations. Many replays did not: in ten of the eleven answers that became wrong, the edited answer was cut off by the replay’s token budget, a limit we return to below.

<details id="all-phi-replays">
  <summary>Browse all 199 questions, compare both continuations and see which were cut off</summary>
  <a href="{{ 'assets/html/2027-04-30-when-an-llm-hesitates/all-replays.html' | relative_url }}" target="_blank" rel="noopener">Open the collection in its own tab.</a>
  <iframe src="{{ 'assets/html/2027-04-30-when-an-llm-hesitates/all-replays.html' | relative_url }}" title="All 199 paired Phi arithmetic answers, searchable by question and score change" loading="lazy" width="100%" height="550" style="border:0;display:block;"></iframe>
</details>

## What DeepConf can do with several answers

Give a model several attempts at the same problem. Which answer should you report? DeepConf lets the solutions vote. Fu and colleagues derive a confidence score from the probabilities of the most likely next tokens at each step. One version averages confidence over a solution’s least confident stretches and uses that score as its voting weight. Different calculations that reach the same answer contribute to the same total <d-cite key="fu2026deepconf"></d-cite>.

Table 9 of the DeepConf paper gives two tallies for DeepSeek-8B on the AIME 2025 mathematics exam. When all 512 sampled solutions per question voted, accuracy was 82.2%. When only the highest-scoring tenth voted, it was 87.5%. Each solution kept the same confidence weight in both tallies, and a plain majority vote without weights scored 82.3%. Filtering let a different set of already-written answers decide the vote <d-cite key="fu2026deepconf"></d-cite>.

Online, DeepConf uses an initial set of completed solutions to set a confidence threshold. If confidence over a stretch of tokens falls below it, a new attempt can stop early, saving the remaining tokens. The completed solutions supply the votes <d-cite key="fu2026deepconf"></d-cite>.

At the break in Walter’s sentence, the decoder has one unfinished calculation. Even if it could recognize the mistake in the 6,000 dollars, it would still have to choose the next token. Shen and colleagues let a stronger model choose that token when the two models’ next-token distributions differ sharply <d-cite key="shen2026decision"></d-cite>. In Walter’s replay, the same Phi-3.5 model supplies both continuations. Keeping the shared beginning, or prefix, lets us observe the ending we would have given up by editing.

<figure>
  <img src="{{ 'assets/img/2027-04-30-when-an-llm-hesitates/selection_and_editing.png' | relative_url }}" width="1680" height="1302" loading="lazy" style="display:block;width:100%;height:auto;" alt="DeepConf on AIME 2025 reaches 82.2% accuracy when all 512 DeepSeek-8B solutions vote and 87.5% when their top tenth votes. From the same prefix in Walter’s replay, the unedited model writes “collected” and correctly answers 6,600 dollars. After one edit, it writes “contributed” and answers 6,000 dollars.">
  <figcaption>Figure 2. Filtering finished solutions raises DeepConf’s accuracy from 82.2% to 87.5%. In Walter’s problem, the model correctly puts the lawyer’s pledge at 6,600 dollars. After one edit, it gives 6,000 dollars. The upper panel compares two confidence-weighted votes on the same pool of solutions: all 512, and the tenth with the highest confidence. In the lower panel, follow Walter’s shared prefix to see how one edit changes the next word and the final dollar amount.</figcaption>
</figure>

## What the score tells you

Suppose a teacher has time to check only a few finished answers. *Entropy* measures how widely a model spreads probability over possible next tokens. Averaging entropy across all the steps gives the teacher one score per answer. Take a wrong answer and a right one from the same decoding setting. How often would the wrong one rank higher?

We checked this on the unedited answers of the five models that appear later in this post, each answering all 1,319 GSM8K test questions. The wrong answer ranked higher about 58% to 67% of the time, counting ties as half, and each model’s 95% interval lies above 50%. The ranking can therefore guide the teacher’s choice of answers, but choosing a step *within* an answer calls for a score at each position.

<details>
  <summary>See the ranking for each of the five models</summary>
  <table>
    <caption>Unedited greedy answers to all 1,319 GSM8K test questions, with a 1,024-token limit. Entropy was computed from the full next-token distribution at each step and averaged over the answer. Intervals use 10,000 bootstrap resamples of questions.</caption>
    <thead><tr><th scope="col">Model</th><th scope="col">Correct</th><th scope="col">Wrong</th><th scope="col">Wrong answer ranks higher (ties count half)</th><th scope="col">95% interval</th></tr></thead>
    <tbody>
      <tr><th scope="row">OLMo-2-13B</th><td>994</td><td>325</td><td>64.7%</td><td>61.2% to 68.0%</td></tr>
      <tr><th scope="row">Phi-4</th><td>1,145</td><td>174</td><td>57.8%</td><td>53.2% to 62.1%</td></tr>
      <tr><th scope="row">Mistral-7B</th><td>666</td><td>653</td><td>66.9%</td><td>64.0% to 69.8%</td></tr>
      <tr><th scope="row">Zephyr-7B</th><td>323</td><td>996</td><td>62.6%</td><td>59.3% to 66.0%</td></tr>
      <tr><th scope="row">Llama-3.1-8B</th><td>1,045</td><td>274</td><td>66.7%</td><td>62.9% to 70.4%</td></tr>
    </tbody>
  </table>
</details>

The score used to flag a step in Walter’s calculation adds the current step’s entropy to the change in the next-token distribution since the previous step, measured by the Jensen–Shannon divergence <d-cite key="chen2026instability"></d-cite>. A step is flagged when the sum exceeds 2.0, and that is what hesitating means in this post. Either term can push the score up. A model moving from prose to arithmetic can shift probability from words to digits even when its calculation is going well.

The edit in Walter’s replay changes the model’s last-layer state, the numbers it uses to score its next token. We add a vector a quarter as long as that state, pointing in the direction of the state one token earlier. We call this the additive edit. The model uses the altered scores to choose one token, then resumes ordinary decoding with that token in the text. A zero-size edit reproduced the original wording in both worked examples.

## Where an edit changes the answer

Would an edit of the same size have changed Walter’s wording at an ordinary step? For each original answer, we compared two places to edit. One was the highest-scoring flagged step. The other was drawn uniformly from the remaining steps, excluding the first token. Finding the highest-scoring step requires the complete original answer. Original answers were decoded greedily and ended at the model’s end-of-answer token or at 256 tokens.

The comparison covers 1,171 model–question pairs across three instruction-tuned models and two tasks. Alongside arithmetic, we included HotpotQA, which asks questions that can require evidence from several passages <d-cite key="yang2018hotpotqa"></d-cite>. A GSM8K answer counted as right when the last number in it equaled the reference answer. A HotpotQA answer counted as right when its first line contained the reference answer, or the reverse, after lowercasing and removing articles and punctuation. Of the 1,171 original answers, 450 were scored right and 243 stopped at the 256-token limit.

Five of the six model–task sets reused the 200 questions with the highest peak scores in an earlier unedited run. This kept the questions fixed across runs and let us ask whether editing helped even on the answers with the highest scores. Llama-3.2-3B on GSM8K used the first 200 test questions. Of the 1,200 pairs selected, 1,171 had a replay at the flagged step and one for each of three random draws. The rates below describe that selected set.

We tried four edits at the flagged step. We follow the additive edit from Walter’s example because we can move it to a random step while keeping its size at one quarter of the current state’s length. We can also set its size to zero at the flagged step to measure what restarting alone changes. At the flagged step the additive edit changed 46.5% of continuations. At a random step it changed 8.3% to 10.5% across three draws, each choosing one position per answer.

<details id="four-replay-edits">
  <summary>Compare all four edits at the flagged step</summary>
  <table>
    <caption>Each edit starts from the same prefix on the same 1,171 model–question pairs. Text changes and score changes are relative to the original unedited answer. A score uses the full answer, including the prefix. Every replay could use only as many tokens as remained in the original answer, and a changed continuation counts as cut off when it used all of them without reaching the end-of-answer token.</caption>
    <thead><tr><th scope="col">Edit at the flagged step</th><th scope="col">Text changed</th><th scope="col">Changed and cut off</th><th scope="col">Wrong → right</th><th scope="col">Right → wrong</th></tr></thead>
    <tbody>
      <tr><th scope="row">Add a vector in the previous state’s direction (the additive edit)</th><td>545</td><td>338</td><td>25</td><td>60</td></tr>
      <tr><th scope="row">Rotate the current state toward the previous one</th><td>663</td><td>426</td><td>30</td><td>77</td></tr>
      <tr><th scope="row">Penalize tokens outside the previous step’s ten most likely candidates</th><td>432</td><td>276</td><td>16</td><td>44</td></tr>
      <tr><th scope="row">Sample the next token at low temperature</th><td>150</td><td>84</td><td>5</td><td>13</td></tr>
    </tbody>
  </table>
</details>

The five-model comparison in the next section follows a test we specified before running it. The other counts in this post describe recorded runs, and we say so where a breakdown was made after seeing the results.

Did changing the wording help? We scored the whole answer, including the shared prefix. Restarting at the flagged step with an edit of size zero gave a different continuation from the original on 52 replays. So the replay itself changed some continuations. Five of those 52 scores went from right to wrong.

<div class="table-responsive" markdown="1" role="region" aria-label="Replay comparisons" tabindex="0">

| Reference → comparison | Text changed | Wrong → right | Right → wrong | Accuracy change (percentage points) |
| --- | ---: | ---: | ---: | ---: |
| Original → one edit at the flagged step | 545 (46.5%) | 25 | 60 | −3.0 |
| Original → zero-size replay at the flagged step | 52 (4.4%) | 0 | 5 | −0.4 |
| Zero-size replay → one edit at the flagged step | 528 (45.1%) | 26 | 56 | −2.6 |
| Original → one edit at a random step, first draw | 97 (8.3%) | 3 | 8 | −0.4 |
| Original → one edit at a random step, second draw | 120 (10.2%) | 4 | 8 | −0.3 |
| Original → one edit at a random step, third draw | 123 (10.5%) | 2 | 6 | −0.3 |

</div>

Of the 545 edited continuations that differed from the original, 460 kept the same score. We also measured the edit against the zero-size replay at the same position. Here 26 answers gained credit and 56 lost it. At random steps the edit changed fewer answers, and the few score changes leaned the same way.

Each replay could use only as many tokens as remained in the original answer. The original fits that budget exactly, so a continuation that takes a few more words is cut off and the scorer reads an unfinished answer. Of the 545 changed continuations, 338 used their whole budget without reaching the end-of-answer token. After seeing these results, we sorted the score changes by how the two answers ended.

<div class="table-responsive" markdown="1" role="region" aria-label="Score changes by ending" tabindex="0">

| How the two answers ended | Wrong → right | Right → wrong |
| --- | ---: | ---: |
| Both reached the end-of-answer token | 7 | 10 |
| Original finished, edited answer cut off | 9 | 42 |
| Original stopped at the 256-token limit | 9 | 8 |
| All pairs | 25 | 60 |

</div>

In 42 of the 60 answers that lost credit, the original had finished and the edited answer had not. One Llama-3.2-3B answer had reached the same final division as the original, 7.5 divided by one half, when it stopped at “7.5 / (1/2”. The scorer read 2. We picked this example after seeing the results because the cut is easy to see, so it only illustrates how an answer can lose credit. In another cut-off answer, question 385 in the collection of 199 Phi-3.5 questions above, the edited continuation had already turned to a different calculation before it was cut off. Among pairs where both answers finished, seven gained credit and ten lost it. That subset is picked after the fact, because an edit also changes whether an answer fits its budget, so it only describes these replays. A fair comparison gives every replay the token limit of the original run. These counts cannot separate an edit that derails a calculation from one that makes it a little longer.

Walter’s answer is one of the ten that lost credit after both continuations finished. The edit cut short a correction the model was already making.

<details>
  <summary>See the counts for each model and task</summary>
  <table>
    <caption>The additive edit at the flagged step compared with the original answer. Each count refers to a model–question pair. A changed continuation counts as cut off when it used its whole token budget without reaching the end-of-answer token.</caption>
    <thead><tr><th scope="col">Model and task</th><th scope="col">Pairs</th><th scope="col">Original right</th><th scope="col">Original at the 256-token limit</th><th scope="col">Text changed</th><th scope="col">Changed and cut off</th><th scope="col">Wrong → right</th><th scope="col">Right → wrong</th></tr></thead>
    <tbody>
      <tr><th scope="row">Llama-3.2-3B-Instruct · GSM8K</th><td>197</td><td>135</td><td>17</td><td>78</td><td>43</td><td>3</td><td>16</td></tr>
      <tr><th scope="row">Llama-3.2-3B-Instruct · HotpotQA</th><td>193</td><td>64</td><td>1</td><td>82</td><td>47</td><td>1</td><td>7</td></tr>
      <tr><th scope="row">Qwen2.5-1.5B-Instruct · GSM8K</th><td>200</td><td>43</td><td>138</td><td>103</td><td>89</td><td>4</td><td>16</td></tr>
      <tr><th scope="row">Qwen2.5-1.5B-Instruct · HotpotQA</th><td>193</td><td>44</td><td>0</td><td>67</td><td>29</td><td>6</td><td>2</td></tr>
      <tr><th scope="row">Phi-3.5-mini-instruct · GSM8K</th><td>199</td><td>92</td><td>71</td><td>110</td><td>78</td><td>9</td><td>11</td></tr>
      <tr><th scope="row">Phi-3.5-mini-instruct · HotpotQA</th><td>189</td><td>72</td><td>16</td><td>105</td><td>52</td><td>2</td><td>8</td></tr>
      <tr><th scope="row">All six sets</th><td>1,171</td><td>450</td><td>243</td><td>545</td><td>338</td><td>25</td><td>60</td></tr>
    </tbody>
  </table>
</details>

## One model scores higher with the edit

In a separate experiment, the decoder acted as it wrote. Every time the score exceeded the same threshold of 2.0, it averaged the current and previous *logits*, the scores used to choose the next token. This edit could fire several times in one answer. Before running the experiment, we specified how we would test for a gain on all 1,319 GSM8K test questions. Each of five models answered every question greedily, with and without editing. Unlike the replays above, both runs had the same fixed limit of 1,024 tokens. The scorer compared the last number in each response with the reference answer.

<div class="table-responsive" markdown="1" role="region" aria-label="Accuracy changes by model" tabindex="0">

| Model | Wrong → right | Right → wrong | Accuracy change in percentage points (95% interval) |
| --- | ---: | ---: | ---: |
| OLMo-2-13B | 113 | 69 | +3.3 [+1.4, +5.3] |
| Phi-4 | 14 | 22 | −0.6 [−1.5, +0.3] |
| Mistral-7B | 125 | 160 | −2.7 [−5.2, −0.2] |
| Zephyr-7B | 103 | 169 | −5.0 [−7.4, −2.6] |
| Llama-3.1-8B | 70 | 142 | −5.5 [−7.7, −3.3] |

</div>

<details>
  <summary>Why these five models, what counted as a gain, and how many answers reached the token limit</summary>
  <p>We chose OLMo, Phi-4, Mistral and Zephyr because, in an earlier run of this experiment with a 256-token limit, they reached the limit most often among the six models whose outputs we still had. Llama-3.1-8B was the reference. The main table shows the rule that edited every step above threshold. A second rule skipped some of those steps when the model appeared to be correcting itself.</p>
  <table>
    <caption>Second rule compared with the unedited run, using the same questions and token limit.</caption>
    <thead><tr><th scope="col">Model</th><th scope="col">Wrong → right</th><th scope="col">Right → wrong</th><th scope="col">Accuracy change in percentage points (95% interval)</th></tr></thead>
    <tbody>
      <tr><th scope="row">OLMo-2-13B</th><td>99</td><td>63</td><td>+2.7 [+0.8, +4.6]</td></tr>
      <tr><th scope="row">Phi-4</th><td>17</td><td>16</td><td>+0.1 [−0.8, +0.9]</td></tr>
      <tr><th scope="row">Mistral-7B</th><td>121</td><td>164</td><td>−3.3 [−5.8, −0.8]</td></tr>
      <tr><th scope="row">Zephyr-7B</th><td>101</td><td>168</td><td>−5.1 [−7.5, −2.7]</td></tr>
      <tr><th scope="row">Llama-3.1-8B</th><td>69</td><td>100</td><td>−2.4 [−4.2, −0.5]</td></tr>
    </tbody>
  </table>
  <p>Intervals use 10,000 paired bootstrap resamples of questions. A gain required higher accuracy and a two-sided exact McNemar test with an adjusted p-value below 0.05 (Benjamini–Hochberg correction across ten comparisons). Both rules met the criterion on OLMo.</p>
  <table>
    <caption>Answers that reached the 1,024-token limit under the rule that edited every flagged step. The last column counts right → wrong questions whose edited answer reached the limit.</caption>
    <thead><tr><th scope="col">Model</th><th scope="col">Unedited answers at the limit</th><th scope="col">Edited answers at the limit</th><th scope="col">Right → wrong</th><th scope="col">Of those, edited answer at the limit</th></tr></thead>
    <tbody>
      <tr><th scope="row">OLMo-2-13B</th><td>0</td><td>12</td><td>69</td><td>8</td></tr>
      <tr><th scope="row">Phi-4</th><td>0</td><td>12</td><td>22</td><td>8</td></tr>
      <tr><th scope="row">Mistral-7B</th><td>1</td><td>17</td><td>160</td><td>7</td></tr>
      <tr><th scope="row">Zephyr-7B</th><td>41</td><td>596</td><td>169</td><td>93</td></tr>
      <tr><th scope="row">Llama-3.1-8B</th><td>9</td><td>101</td><td>142</td><td>59</td></tr>
    </tbody>
  </table>
</details>

Llama-3.1-8B lost the most, with 72 fewer answers graded correct under the rule that edited every flagged step. After seeing the results, we counted 101 edited answers and nine unedited answers that reached the 1,024-token limit. Of the 142 answers that lost credit, 59 reached that limit in the edited run.

Under the same rule, OLMo was the only model that gained, with 44 more answers graded correct. Which questions accounted for OLMo’s gain? After seeing the results, we grouped the questions by the length of OLMo’s unedited response. We chose 256 tokens because an earlier run of this experiment had used that limit. Both runs here allowed 1,024 tokens.

OLMo wrote more than 256 tokens on 504 questions. In this group 90 answers gained credit and 47 lost it. That accounts for 43 of the 44 extra correct scores, a gain of 8.5 percentage points within the group. On the other 815 questions, 23 answers gained credit and 22 lost it. The net gain there was one answer.

<figure>
  <img src="{{ 'assets/img/2027-04-30-when-an-llm-hesitates/olmo_score_changes.png' | relative_url }}" width="1680" height="1248" loading="lazy" style="display:block;width:100%;height:auto;" alt="OLMo-2-13B on GSM8K. Among 504 unedited answers longer than 256 tokens, 90 scores improved and 47 worsened, a net gain of 43. Among the other 815, 23 improved and 22 worsened, a net gain of one.">
  <figcaption>Figure 3. Nearly all of OLMo’s net gain comes from answers longer than 256 tokens. Each row groups questions by the length of OLMo’s unedited answer. Bars to the right count answers that gained a point. Bars to the left count answers that lost one. Subtract the losses from the gains to read the net change.</figcaption>
</figure>

<details>
  <summary>See OLMo’s accuracy before editing in each length group</summary>
  <table>
    <caption>OLMo-2-13B answered all 1,319 GSM8K test questions with a 1,024-token limit. We grouped the unedited answers by length after the run.</caption>
    <thead><tr><th scope="col">Unedited answer length</th><th scope="col">Correct / total questions</th><th scope="col">Accuracy before editing</th></tr></thead>
    <tbody>
      <tr><th scope="row">More than 256 tokens</th><td>295/504</td><td>58.5%</td></tr>
      <tr><th scope="row">256 tokens or fewer</th><td>699/815</td><td>85.8%</td></tr>
    </tbody>
  </table>
</details>

Two of the 90 answers that gained credit show what the scorer picked up. One question describes a 20-dollar bag of marbles whose price goes up every two months by 20 percent of its *original* price. In its 360-token unedited response, OLMo wrote out a compound-interest formula and reported 355.33 dollars. The edited run kept the increase at four dollars each time. Eighteen increases over 36 months added 72 dollars, giving the correct price of 92.

In another question, six potatoes make 36 hash browns. How many can you make from 96 potatoes? Both OLMo runs calculated 576. The unedited answer put a box around 576, then ended its sentence with “out of 96 potatoes.” The scorer read 96. The edited answer ended with a boxed 576. In the table, changing which number came last counted for as much as correcting the price of the marbles.

After seeing them, we checked all 90 answers that gained credit and all 47 that lost it in the long-answer group for the same discrepancy. In 11 of the 90 and two of the 47, the final box in each run held a single number equal to the reference answer. A grader reading those boxes would give both runs credit on all 13 questions. Counting arithmetic corrections in the remaining pairs would require reading the calculations themselves.

<details>
  <summary>See the counts behind the boxed-answer check</summary>
  <table>
    <caption>OLMo answers originally longer than 256 tokens. Scores use the last number in each response. The last column checks the number inside the final answer box in both runs.</caption>
    <thead><tr><th scope="col">Score change</th><th scope="col">Questions</th><th scope="col">Both boxes contain the reference number</th></tr></thead>
    <tbody>
      <tr><th scope="row">Wrong → right</th><td>90</td><td>11 of 90</td></tr>
      <tr><th scope="row">Right → wrong</th><td>47</td><td>2 of 47</td></tr>
    </tbody>
  </table>
</details>

OLMo earned credit on 58.5% of the longer responses before any editing, compared with 85.8% of the shorter ones, so the longer responses had more room to improve. We did not test whether that explains the gain. At token 100, the decoder has yet to learn which group its unedited answer will fall into. Waiting until token 257 to allow the first edit would be a different policy, one that needs its own paired comparison.

## What to measure before stepping in

Li and colleagues tried several steering actions at individual steps and ran agents forward to see which actions helped. Uncertainty could identify trajectories headed for failure, but learning *where to steer* took evidence about what happened after a particular action <d-cite key="li2026steer"></d-cite>. They worked with agents that act over many steps. The replays above look at a single answer from one model, one token at a time.

For Walter we observed one greedy continuation per condition. At each step the model chose its highest-scoring token. To estimate how often it *could* recover from that prefix, save the words before the edit and draw several independent continuations at a fixed positive temperature. Count how often the model finishes correctly. Repeat with the proposed edit, keeping the same sampling rule and scorer. Give both sets of continuations the same fixed token limit. The difference in success rates estimates what the edit buys at that prefix.

If you are evaluating a rule for flagging steps, keep the unedited continuation even when the model has already written a wrong intermediate answer. In Walter’s case, that is the only continuation that uses the extra 200 dollars to correct the lawyer’s pledge.
