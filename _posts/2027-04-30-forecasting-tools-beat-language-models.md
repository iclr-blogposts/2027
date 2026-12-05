---
layout: distill
title: Forecasting Tools Beat Language Models on Time-Series Questions
description: A system asked a question about numbers can either read those numbers itself or hand them to a tool, and the two are rarely compared on identical inputs. We built a benchmark that gives both approaches the same prompts and scores them with the same ruler, across fourteen model configurations and three hundred real series. Routing to a forecasting tool won in every configuration, no configuration reading the numbers alone beat a baseline that simply repeats the last cycle, and most of the tool advantage turns out to be seasonality rather than reasoning.
date: 2027-04-30
future: true
htmlwidgets: true

# anonymize when submitting
authors:
  - name: Anonymous

# must be the exact same name as your blogpost
bibliography: 2027-04-30-forecasting-tools-beat-language-models.bib

toc:
  - name: Two ways to answer a question about numbers
  - name: How the benchmark works
    subsections:
      - name: Keeping the comparison fair
      - name: Which questions can settle anything
      - name: The four setups
  - name: Experimental setup
  - name: Results
    subsections:
      - name: No configuration reached the naive baseline
      - name: The advantage is repetition
      - name: Is this just Chronos, or do classical forecasters win too?
      - name: The statistics block helps on description and hurts on forecasting
  - name: Limitations
  - name: Conclusion
  - name: Reproducibility
---

## Two ways to answer a question about numbers

A Qwen2.5 32B model was given a series of 128 numbers with a pattern that
repeats every 24 steps. It looked at the last few values, saw them falling,
and predicted that the next ones would keep falling. The series actually rose.
It scored 0.179. The same question handed to a small forecasting tool scored
0.631.

That gap is what this post is about. When a system has to work with numerical
data there are broadly two designs. The numbers can be placed in the prompt and
the language model handles them. Or the model can be given a set of tools and
left to decide which one to call. In both cases the input is identical: one
series of numbers and one question in plain English. The output is either the
next few values, or an answer such as whether the series is rising, falling or
flat. Surprisingly few studies compare the two on the same inputs, and time
series are a good place to look.

In the 2018 M4 competition <d-cite key="makridakis2020m4"></d-cite> six purely
machine-learning entries were submitted and none beat the simple statistical
methods; only one beat the most basic benchmark. Two years later, in M5 <d-cite key="makridakis2022m5"></d-cite>, every top solution was machine
learning. It is tempting to read that as two years of algorithmic progress, but
the larger reason is that the M5 series all came from a single retailer, so they
were related to one another and one model could learn across all of them.

In 2023, Gruver and colleagues <d-cite key="gruver2023llmtime"></d-cite> showed
that general-purpose models could forecast well when a series is fed in as a
sequence of numbers; language models favour simple repetitive patterns, and so
do most time series. In 2024, Tan and colleagues <d-cite key="tan2024useful"></d-cite> asked a different question: what happens
if the language model inside a forecasting system is removed and replaced with a
simple attention layer? Accuracy improved in most cases, at much lower cost.

The two studies do not test the same thing. One puts numbers in a prompt; the
other removes a model from inside a forecasting system. But both lead to the
same question, which is the one we set out to answer: when a system has to work
with numbers, should it be given a tool, or should it reason over the numbers
itself?

## How the benchmark works

### Keeping the comparison fair

Comparisons are only worth drawing if they are fair. Language models can pick up
on the shape of a question asked repeatedly and answer from that shape rather
than from the data, and an answer can [leak into a prompt](https://anonymous.4open.science/r/ts-arch-bench-59D7/ts-arch-bench-c3/tests/test_leakage.py) by accident. Both have
to be prevented.

Each question phrasing was therefore drawn from a [pool of 100 different
templates](https://anonymous.4open.science/r/ts-arch-bench-59D7/ts-arch-bench-c3/src/samples.py), so the same task is never worded the same way twice. The part that
defines the task, such as counting abrupt changes, is held constant, so the
question type does not drift while the wording does.

{% include figure.liquid path="assets/img/2027-04-30-forecasting-tools-beat-language-models/fig01-pipeline.gif" class="img-fluid" %}
<div class="caption">
    Figure 1. Every number in this post comes from this path, repeated for each
    item: the series is built, the four setups answer, and 100 questions are
    combined into one score.
</div>

### Which questions can settle anything

There are nine question types in total. Six of them cannot settle the
comparison, because a tool computes them exactly and the contest is decided
before it starts. Counting spikes gives a model accuracy of 0.030 and computing
a mean gives 0.897, while the tool scores 1.000 on both. For those question
types the answer is not interesting: use the tool.

{% include figure.liquid path="assets/img/2027-04-30-forecasting-tools-beat-language-models/table01-question-types.png" class="img-fluid" %}
<div class="caption">
    Table 1. Only three of the nine question types can support a conclusion. The
    six arithmetic types are excluded because a tool computes them exactly.
</div>

### The four setups

The [four setups](https://anonymous.4open.science/r/ts-arch-bench-59D7/ts-arch-bench-c3/systems/bare_llm.py) differ from one another by one thing at a time, which is what
makes it possible to attribute an error to a particular part of the design.

The third setup combines a model, a statistics block and tools. An error there
could come from either the statistics or the tool call, so the second setup
exists to separate the two: it gives the model the statistics block without the
[tools](https://anonymous.4open.science/r/ts-arch-bench-59D7/ts-arch-bench-c3/systems/harness_tsfm.py). In the fourth setup the model is told which tool to use, alongside the
tools themselves, to measure how much of the remaining error is bad tool choice.

{% include figure.liquid path="assets/img/2027-04-30-forecasting-tools-beat-language-models/fig02-setups.jpg" class="img-fluid" %}
<div class="caption">
    Figure 2. The answer is removed before any setup sees the item, and a test
    fails the build if any file on the far side so much as mentions it. The four
    setups then receive identical information and are scored by the same ruler,
    so any difference between them comes from the design.
</div>

## Experimental setup

Two kinds of data were used. The first is a synthetic pool generated from known
formulas, such as a cycle that repeats at a fixed period or a fixed number of
spikes. Because the generating process is known, the answers to questions about
seasonality and repetition are known exactly. The second is 300 real series
drawn from four public archives in the Monash collection <d-cite key="godahewa2021monash"></d-cite>: weather stations, freeway sensors,
daily cash withdrawals and monthly economic indicators.

The synthetic pool was tested on all nine question types. The real series
support only forecasting questions, posed by hiding the last values and asking
the system to predict them. Questions about repetition cannot be asked of real
data, because there is no ground-truth answer key for them.

Fourteen model configurations were tested:

- Seven sizes of Qwen2.5
- Phi-4
- Mistral-Small-3.2
- OLMo-2-32B
- Granite-3.3-8B
- gpt-oss-20b
- gpt-oss-120b, at two reasoning settings

Chronos-T5-small <d-cite key="ansari2024chronos"></d-cite> served as the
forecasting tool. Descriptive questions were answered by the model given a
[statistics block](https://anonymous.4open.science/r/ts-arch-bench-59D7/ts-arch-bench-c3/systems/tools.py) as input, and arithmetic questions were computed with exact
mathematical functions. Serving used paged attention <d-cite key="kwon2023pagedattention"></d-cite>, and the statistical baselines
were computed with StatsForecast <d-cite key="garza2022statsforecast"></d-cite>.

Forecasts are [scored](https://anonymous.4open.science/r/ts-arch-bench-59D7/ts-arch-bench-c3/evaluation/metrics.py) as

$$
\text{score} = \frac{1}{1 + \text{MASE}}
$$

where [MASE](https://anonymous.4open.science/r/ts-arch-bench-59D7/ts-arch-bench-c3/evaluation/metrics.py) is the mean absolute scaled error <d-cite key="hyndman2006another"></d-cite>: the average error of the forecast
divided by the average error of a naive baseline.

[Four naive baselines](https://anonymous.4open.science/r/ts-arch-bench-59D7/ts-arch-bench-c3/runners/_c2.py) were computed for every item:

- Repeat the last value
- Use the mean of the previous window
- Repeat the last full cycle
- Give the same answer to every question

Repeating the last full cycle comes in two forms, and the difference matters
later: told the true period it scores 0.5127 on the synthetic pool, and left to
estimate the period from the data it scores 0.4966. The first is the strongest
of the four and is the bar every configuration below is measured against.

Evaluation criteria are sometimes adjusted until results look good, which makes
comparisons meaningless. To prevent that, the comparisons and the question types
that could support a conclusion were fixed in a [pre-registration](https://anonymous.4open.science/r/ts-arch-bench-59D7/ts-arch-bench-c3/PREREGISTRATION.md) written before
any model was run. Multiple comparisons are corrected with the Holm procedure <d-cite key="holm1979simple"></d-cite>, which adjusts the threshold by p-value
rank rather than holding a fixed threshold and inflating the false-positive
rate. All experiments run at temperature zero with a fixed prompt format and a
fixed seed. Confidence intervals come from bootstrap resampling over questions.

## Results

### No configuration reached the naive baseline

{% include figure.liquid path="assets/img/2027-04-30-forecasting-tools-beat-language-models/fig03-cross-model.jpg" class="img-fluid" %}
<div class="caption">
    Figure 3. No configuration reached the naive baseline alone. Routing to the
    tool cleared it in 13 of 14.
</div>

Every configuration reading the numbers itself scored below the naive
baseline, though with one qualification worth stating: at the top of the ladder
Qwen2.5 72B falls short by only 0.019 against the seasonal naive that has to
estimate the period, and that shortfall is not statistically distinguishable
from zero (p = 0.41). It is the one configuration of the fourteen that the data
cannot place below the baseline. Every other one is below it decisively.

At first the overall picture looks alarming. Part of it is formatting: a series can be given as
comma-separated values in the prompt, or with the decimal point removed and the
digits separated, and the choice affects the result, as Gruver and colleagues <d-cite key="gruver2023llmtime"></d-cite> also found. We used the first form.
Under it, the effect is real and not subtle: these models do not inherently
understand numbers presented this way.

Given tools, 13 of 14 configurations selected the correct forecasting tool and
reached 0.5491, comfortably above the 0.5127 baseline. The exception was
Qwen2.5 0.5B, which picks the right tool only 74 per cent of the time against at
least 99 per cent for every other configuration. Telling the larger models which
tool to use changes nothing, because they already choose correctly.

{% include figure.liquid path="assets/img/2027-04-30-forecasting-tools-beat-language-models/fig04-worked-example.png" class="img-fluid" %}
<div class="caption">
    Figure 4. The model continues the dip. The tool continues the cycle.
</div>

Figure 4 shows a single item for Qwen2.5 32B. The model never identified the
repeating cycle, even with the whole series in front of it. It read the slope of
the last few values and extended it as a roughly constant difference. The series
repeats every 24 steps and the model was given 128 values, which is more than
five full cycles.

Qwen2.5 3B underperforms the rest of its family for a specific reason. A
forecast can be wrong in shape or in offset. Its shape error is in line with the
rest of the ladder, so it recognises the pattern; its offset error is large, so
it places that pattern at the wrong level.

The gpt-oss 120b configuration at high reasoning effort scored 0.248. A large
model below smaller ones looks wrong, but this is not a forecasting failure. The
scoring gives zero when no answer is produced or the answer cannot be parsed,
which keeps the system honest about unusable output. This configuration failed
to answer 51 per cent of forecasting questions because it hit the token limit,
against 12 per cent for gpt-oss 20b and 1 per cent at the medium setting. It did
not forecast badly; it ran out of room to finish.

Phi-4 was unusual in giving an explanation before its answer. An early version of
the parser picked up negative numbers out of that explanation, scoring it at
0.085. Correcting the parser to read only the predicted values lifted it to
0.364.

{% include figure.liquid path="assets/img/2027-04-30-forecasting-tools-beat-language-models/table02-parser-fix.png" class="img-fluid" %}
<div class="caption">
    Table 2. Fixing the parser changed one configuration and left the rest
    alone. Phi-4 gained 0.279 and moved from the weakest configuration to the
    middle of the range, while every other configuration moved by less than
    0.02.
</div>

### The advantage is repetition

Synthetic data is the first thing to question, so the forecasting test was
repeated on 300 real series with Qwen2.5 32B, predicting the next 24 values. The
baseline stays the same, repeating the last full cycle, with the cycle length
known, which makes it a strict comparison. On real data that baseline scores
0.5688, well above the 0.5127 it reaches on synthetic data, because real series
repeat more strongly.

{% include figure.liquid path="assets/img/2027-04-30-forecasting-tools-beat-language-models/fig05-real-data.jpg" class="img-fluid" %}
<div class="caption">
    Figure 5. Only the tool setup clears the naive baseline, at every history
    length. The model alone never reaches it and the statistics block makes it
    worse. Telling the model which tool to use changes nothing, which is why the
    ring sits on the triangle throughout.
</div>

Predicting the next 8 values instead of 24 gives the tool a lead of 0.1139 over
the model alone, so the result does not depend on the horizon.

We expected more history to widen the gap. Going from 32 to 512 points moved it
by 0.0185, just under the 0.02 threshold fixed in advance, so on this test the
effect is not detectable.

{% include figure.liquid path="assets/img/2027-04-30-forecasting-tools-beat-language-models/table03-history-length.png" class="img-fluid" %}
<div class="caption">
    Table 3. The prediction that more history would widen the gap failed on the
    pre-registered test. The two datasets give almost the same effect, +0.0227
    and +0.0185, but only the generated one clears the 0.02 threshold fixed in
    advance.
</div>

Because Chronos is pretrained, contamination is a real worry: if some of the
real series were in its training data the comparison would be worthless. A
second set was built from two archives Chronos was trained on. The tool scored
0.6484 there against 0.6385 on the clean series, a difference small enough to
rule out answering from memorisation.

The combined result averages over series of different character. Of the 300
series, 10 were irregular. Traffic and weather data are mostly regular;
economic data varies far more. An average cannot show how the tool behaves on
each kind, so a balanced set of 240 real series was built, 120 strongly
repeating and 120 weakly repeating, along with a weather archive that offers a
stricter test through its larger share of weakly repeating series.

The split is not a judgement call. Each series carries a seasonal strength: the
autocorrelation of its detrended history at the period the source archive
declares. The cuts were fixed in the pre-registration at 0.30 and 0.60, so
weakly repeating means a strength at or below 0.30 and strongly repeating means
0.60 or above.

{% include figure.liquid path="assets/img/2027-04-30-forecasting-tools-beat-language-models/fig06-strata.jpg" class="img-fluid" %}
<div class="caption">
    Figure 6. The tool advantage is three to four times larger on strongly
    repeating series than on weakly repeating ones, +0.167 against +0.047 on a
    balanced set of 240 series. The comparison inside a single archive points
    the same way, +0.088 against +0.037.
</div>

This is the central result. The tool advantage is largest on strongly
repeating series, because the tool carries a model of repetition and the
language model does not. Most real series repeat, which is why the tool wins on
the combined set. It also
explains the distance from Gruver and colleagues <d-cite key="gruver2023llmtime"></d-cite>: their digits are separated and the
decimal point dropped, while ours are not, so our models must tokenise the
digits themselves and lose accuracy doing it.

### Is this just Chronos, or do classical forecasters win too?

A fair objection is that all of this says more about Chronos than about tools
in general. So three classical forecasters were run on the same 300 Monash
series: AutoETS, AutoTheta and AutoARIMA, from StatsForecast v2.0.0 <d-cite key="garza2022statsforecast"></d-cite>. None of them is a neural
network and all three run on a CPU.

{% include figure.liquid path="assets/img/2027-04-30-forecasting-tools-beat-language-models/fig07-classical-forecasters.png" class="img-fluid" %}
<div class="caption">
    Figure 7. Classical CPU forecasters against Chronos-T5-small and the model
    reading the numbers itself. (A) On 300 Monash series at 512 history points,
    every external forecaster beats the standalone model by more than +0.11.
    (B) On the balanced 240-series split at 128 points, Chronos leads all three
    classical baselines on irregular series.
</div>

All three beat Qwen2.5 32B reading the numbers itself, by +0.1150 to +0.1647,
and Chronos-T5-small still led the field at 0.6385. So the finding is not
about one particular tool. Handing the numbers to any dedicated forecaster,
neural or classical, beats asking the model to read them.

On the balanced 240-series split at 128 points the picture is more textured.
On repeating series AutoTheta and AutoARIMA come close to Chronos, at 0.5976
and 0.5840 against 0.6076. On irregular series Chronos keeps a clearer lead,
0.6956 against 0.6488 to 0.6525 for the classical methods. Measured against
the naive baseline that has to infer the season, which scores 0.6749 on
irregular series, Chronos's edge there is not distinguishable from zero.
Against the naive baseline that is told the season it gains +0.0655, with a
95% confidence interval of +0.0459 to +0.0872.

The useful reading is that the choice of forecaster matters much less than the
decision to use one at all.

### The statistics block helps on description and hurts on forecasting

Forecasting is not the only question type. Descriptive questions ask the system
to characterise the trend. Earlier work has scored these by exact keyword
matching, which punishes a correct answer worded differently, so here the model
chooses from a fixed set of options instead.

{% include figure.liquid path="assets/img/2027-04-30-forecasting-tools-beat-language-models/fig08-descriptive.jpg" class="img-fluid" %}
<div class="caption">
    Figure 8. Tools help on trend description for ten of the fourteen
    configurations. On event explanation most sit near zero, and three are
    clearly harmed: Qwen2.5 72B at -0.240, Qwen2.5 0.5B at -0.135 and
    Qwen2.5 32B at -0.105.
</div>

On trend description the statistics block is better in 12 of 14 configurations.
Against it, model plus tools loses 0.043 on average, and for 8 of 14 the
difference is under 0.02, which is too small to separate them. On event
explanation the statistics block is worse than the model alone by 0.002 and tool
selection is worse than the statistics block by 0.019, so all three are
effectively tied.

On real series the statistics block is actively harmful, and more so with more
history: -0.0038 at 32 points, -0.0528 at 512.

{% include figure.liquid path="assets/img/2027-04-30-forecasting-tools-beat-language-models/fig09-evidence-trap.jpg" class="img-fluid" %}
<div class="caption">
    Figure 9. One field in the tool output causes the failure. The biggest
    one-step jump is largest for spikes rather than for abrupt changes, so a
    model leaning on it answers abrupt change on 97 of 100 questions when the
    true share is 31. The same model reading the series alone answers it 48
    times.
</div>

Figure 9 is the clearest failure in the study. A set of 100 series was split
into three classes: no event, abrupt change, and spikes. Given the statistics
block, Qwen2.5 72B answered abrupt change on 97 of 100 questions. Reading the
series alone it answered that 48 times, and the true share is 31. The cause is a
single field: the largest one-step jump is in fact largest for spikes, not for
abrupt changes, so a model leaning on that field is reliably misled. More
evidence made the answer worse.

## Limitations

The prediction that more history would widen the model-tool gap was not
confirmed. Going from 32 to 512 points moved it by 0.0185, just under the 0.02
cut-off fixed in advance, and the confidence interval includes zero. If there is
an effect, this test cannot detect it.

Descriptive questions cannot be tested on real series. Deciding whether a real
series is seasonal requires computing statistics, which is exactly what the tool
does, so the answer key and the tool would be reading the same evidence.

Number formatting matters and we tested one choice. Separating digits and
dropping the decimal point is a common alternative that we did not evaluate,
and it is the most likely reason our models look weaker than in earlier work.

Finally, the ordering across model sizes is established on synthetic data; the
largest configurations have not all been run on real series.

## Conclusion

Handing numbers to an external tool beat having the language model read them, in
every configuration tested. No configuration reading the numbers alone matched a
baseline that just repeats the previous cycle. Scale helps, but it only
narrows the gap rather than closing it: measured against the estimating
seasonal naive, the shortfall falls from 0.161 at 0.5B to 0.019 at 72B, and
only at 72B does it stop being statistically distinguishable from the
baseline.

Most of the advantage is seasonality. On strongly repeating series the tool wins
by a wide margin; on irregular series the gap narrows to roughly a third of
that. Anyone choosing between these designs should look first at how much their
data repeats, because that, more than model size, decides how much a tool buys
them.

Giving a model more analysis is not automatically an improvement. The statistics
block helped on trend description and hurt forecasting at every history length,
and in the worst case one misleading field pushed the largest model to the same
wrong answer on nearly every question.

These results are tied to one way of putting numbers into a prompt. That choice
is known to matter, and a different one may well move the model numbers.

## Reproducibility

Everything is in an [anonymized mirror](https://anonymous.4open.science/r/ts-arch-bench-59D7) of the project repository:
both experiment cycles, the pre-registration written before any model was run,
and the scripts behind every figure and table in this post. Names, usernames,
the compute cluster and the institution are redacted throughout.

| What | Where |
| --- | --- |
| Leakage test that fails the build | [`tests/test_leakage.py`](https://anonymous.4open.science/r/ts-arch-bench-59D7/ts-arch-bench-c3/tests/test_leakage.py) |
| Pool of 100 question phrasings | [`src/samples.py`](https://anonymous.4open.science/r/ts-arch-bench-59D7/ts-arch-bench-c3/src/samples.py), lines 133-141 |
| The four setups | [`systems/bare_llm.py`](https://anonymous.4open.science/r/ts-arch-bench-59D7/ts-arch-bench-c3/systems/bare_llm.py), lines 42-92 |
| Tool harness and tool choice | [`systems/harness_tsfm.py`](https://anonymous.4open.science/r/ts-arch-bench-59D7/ts-arch-bench-c3/systems/harness_tsfm.py), lines 52-161 |
| The statistics block | [`systems/tools.py`](https://anonymous.4open.science/r/ts-arch-bench-59D7/ts-arch-bench-c3/systems/tools.py), lines 183-251 |
| Scoring and MASE | [`evaluation/metrics.py`](https://anonymous.4open.science/r/ts-arch-bench-59D7/ts-arch-bench-c3/evaluation/metrics.py), lines 100-113 and 155-161 |
| The four naive baselines | [`runners/_c2.py`](https://anonymous.4open.science/r/ts-arch-bench-59D7/ts-arch-bench-c3/runners/_c2.py), lines 114-146 |
| Pre-registration | [`PREREGISTRATION.md`](https://anonymous.4open.science/r/ts-arch-bench-59D7/ts-arch-bench-c3/PREREGISTRATION.md) |

The figures are generated by [`blog/make_figures.py`](https://anonymous.4open.science/r/ts-arch-bench-59D7/blog/make_figures.py):
Figure 2 at lines 176-234, Figure 3 at 122-175, Figure 4 at 351-414, Figure 5
at 235-304, Figure 6 at 305-350, Figure 8 at 415-458 and Figure 9 at 459-522.
The tables come from [`blog/make_table_fig.py`](https://anonymous.4open.science/r/ts-arch-bench-59D7/blog/make_table_fig.py),
Table 1 at lines 78-93, Table 2 at 108-122 and Table 3 at 133-145, and the
opening animation from [`blog/make_animation.py`](https://anonymous.4open.science/r/ts-arch-bench-59D7/blog/make_animation.py).
