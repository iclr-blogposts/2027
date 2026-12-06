---
layout: distill
title: Where Is Stuttering Information Encoded in Whisper? Layer-wise Probing and the Role of Measurement Choices
description: We probe the encoder of Whisper-large-v3 for five types of stuttering and ask how much the answer depends on how we measure it. Stuttering information is most clearly linearly decodable from the final rows (32 and 33), but the best-layer range changes with the pooling rule and the metric. We also re-tested two findings from Glazer et al.; we did not reproduce their gender-probe pattern, and silencing their selected decoder head did not stop more repetition loops than random heads on natural stuttered speech.
date: 2027-04-30
future: true
htmlwidgets: true
authors:
  - name: Anonymous
bibliography: 2027-04-30-whisper-stuttering-probes.bib
toc:
  - name: Introduction
  - name: Key Findings
  - name: Experimental Setup
  - name: Where Is Stuttering Information Encoded in Whisper
  - name: How Measurement Choices Change the Results
  - name: Re-examining the Gender Probe
  - name: Re-examining Decoder Head Suppression
  - name: Scope and Limitations
  - name: Recommendations for Probing Speech Encoders
  - name: Reproducibility
  - name: "Appendix: Pre-registered Hypotheses and Verdicts"
---

## Introduction

Stuttering is a natural variation in speech that can disrupt fluency. A person who stutters might, for example, repeat words ("I-I-I will have the same"), stretch sounds, or block before a word ("I went - - - to the store").

Automatic speech recognition (ASR) systems are designed to turn audio into text. They are trained to produce clean text, so they tend to drop repetitions and hesitations from the transcript, and information about a person's stutter is often lost. In our own decoding with OpenAI's Whisper-large-v3, only 82 of 364 word-repetition clips kept the repeated word. For stuttering research this is a problem, because these repetitions are what we want to study.

This raises an interesting question: when a speech recognition model processes stuttered speech, what information about the stuttering does it capture internally, even if that information does not appear in the final transcript?

A paper by Glazer et al. (2026) <d-cite key="glazer2026beyond"></d-cite> studied how Whisper works internally and what information is retained in its layers. They reported two findings that we re-tested. First, a simple classifier could predict a speaker's gender from the encoder's layers, with accuracy rising from 55.5% at layer 0 to 94.6% at layer 25. Second, targeting one decoder head (layer 18, head 13) alone suppressed repetition loops by 78.1%. These loops are cases where the decoder repeats words or fragments instead of moving through the audio. Their paper does not say whether the head index counts from 0 or 1, so we tested both readings, written as zero-based (layer, head) pairs: (17, 12) if they count from 1, and (18, 13) if they count from 0. These findings gave us two starting points: how information develops across the encoder, and how decoder components affect repeated text generation.

We wanted to know whether stuttering information can also be read out of Whisper's encoder, and which encoder row gives the clearest readout. We report our re-tests of the two Glazer et al. findings separately from our own stuttering experiments. Gender information is not the same as stuttering information, so we also needed to know what earlier work had found about stuttering.

Previous work points to different locations. Ameer et al. (2023, 2024) <d-cite key="ameer2023whisper,ameer2024optimizing"></d-cite> analysed a small Whisper model with a six-layer encoder and noted that its deepest layers seemed to carry stuttering information. Batra et al. (2025) <d-cite key="batra2025whisper"></d-cite> analysed Whisper-large-v3 by stuttering type. They found that sound repetitions, prolongations and blocks were best captured in middle layers, and word repetitions and interjections in the final layers. Since the two papers' findings differ, it remains open where the strongest signal sits.

Whisper <d-cite key="radford2023robust"></d-cite> has two main components. The encoder turns audio into numerical representations, and the decoder uses them to generate text. This gave us two ways to study the model. The encoder shows where stuttering is easiest to read out, and the decoder lets us test whether one internal component affects repetitive text generation. Whisper can also hallucinate repetition loops, producing repeated text that is not in the audio.

We also asked whether the answer depends on how we measure it. The way audio frames are pooled and the metric used to evaluate a classifier could both change which layer looks most informative, so alongside asking where stuttering information sits, we tracked how much that answer moves when they change. All results are for Whisper-large-v3, the model Batra et al. studied.

Three terms appear throughout, so here they are in plain words.

**Rows** are the places in the encoder where we read out a representation. The encoder has 32 processing blocks, and as audio passes through them it is turned into more useful numerical information. Row 0 is the input to the first block, rows 1 to 32 are the outputs of the blocks, and row 33 is the output after the final normalisation step, so a higher row means deeper into the model.

**PR-AUC** is the area under a precision-recall curve. It shows how well a classifier ranks clips that contain a stuttering event above clips that do not, and it suits rare events. A random ranking scores only the share of positive clips, which is 0.125 here (the prevalence), so that is our baseline. Macro PR-AUC is the average over our five stuttering types.

The **best-layer range** is the set of rows whose scores a statistical test cannot tell apart from the top row. We report it instead of a single best row, because adjacent rows are often almost equally informative.

{% include figure.liquid path="assets/img/2027-04-30-whisper-stuttering-probes/F8-rowsAndPooling.png" class="img-fluid" alt="Diagram of the 34 recorded encoder rows and of real-frame versus all-frame pooling of one clip." %}
<div class="caption">Figure 1. (A) The 34 recorded rows of the encoder. Row 0 is the input to the first block, rows 1 to 32 are the outputs of the 32 blocks, and row 33 is the output after the final LayerNorm. (B) One clip as 1,500 frames of 20 ms. Real-frame pooling averages only the frames that cover the audio, while all-frame pooling averages all 1,500, padding included.</div>

## Key Findings

We analysed Whisper-large-v3 with the SEP-28k stuttering dataset. We also re-tested Glazer et al.'s gender analysis with the LibriSpeech dataset <d-cite key="panayotov2015librispeech"></d-cite>. We have four main findings.

1.  Stuttering information is linearly decodable from Whisper-large-v3's encoder, most clearly in the final two rows (32 and 33). Earlier rows carry some of it too, and the best rows vary by stuttering type.

2.  Changing how we measure changed which rows were most informative. Averaging over padded audio frames lowered macro PR-AUC at row 32 by 0.0405 and moved the best-layer range down by one row. Scoring with ROC-AUC or accuracy also moved it (rows 30 to 33, middle row 31). Balanced accuracy, task framing and speaker-and-session familiarity did not move it.

3.  We could not reproduce the gender-probe pattern of Glazer et al. Even at row 0 our classifier reached about 95% accuracy, against their 55.5%. Changing the pooling, cropping the audio and trying five other training setups did not close the gap.

4.  On natural stuttered speech, silencing the head highlighted by Glazer et al. did not stop more repetition loops than silencing random heads did, under either indexing. On artificially repeated audio, in an exploratory test, we did see some effect, and we report it in a separate section.

Overall, stuttering information is linearly decodable from the encoder, most clearly towards its end, but the best-layer range depends on measurement choices such as pooling and metric. This does not show that Whisper recognises or uses stuttering information. The head silencing results are a separate kind of evidence, and we do not combine the two in one conclusion.

## Experimental Setup

Glazer et al.'s gender probes used 2,000 training and 500 test examples from LibriSpeech, and their loop test used 102 Japanese and English utterances from Common Voice 16.1 that were likely to produce repetitions. The two experiments measure different things. The first asks what information a classifier can read out of the encoder. The second removes a component and asks what happens to the output. We test them separately.

Before running any experiment we pre-registered five research questions. Four were investigated. They covered replicating Glazer et al.'s gender analysis (RQ1), where stuttering information sits (RQ2), how sensitive our conclusions are to pooling, speaker-and-session familiarity, task framing and metric (RQ3), and repetition loops and the named head (RQ4). Changes made after pre-registration are listed in the appendix.

Two of them matter for reading the results. First, before running any decoding, we moved the loop test to the manually transcribed subset of SEP-28k released by Sridhar and Wu <d-cite key="sridhar2025stutter,sridhar2025benchmark"></d-cite>, which we call SEP-28k-SW. Second, 200 of our first 544 probe fits stopped at the iteration limit, so we changed the fitting method. We also ran three further analyses after the main results and label them exploratory.

We report a best-layer range instead of a single best row, to avoid exaggerating differences between adjacent rows. The row with the highest score on the development split is the reference. Another row joins the range if a paired bootstrap cannot tell it from the reference. The bootstrap resamples whole podcast episodes, or whole speakers for LibriSpeech, so clips from the same source are not treated as independent.

Whisper was frozen throughout and nothing was fine-tuned. Frame-level features are averaged into one vector per clip. Each probe is a logistic regression with an L2 penalty on standardised features, with a separate probe for each stuttering type. The stuttering data is SEP-28k <d-cite key="lea2021sep28k"></d-cite> in the SEP-28k-E split <d-cite key="bayerl2022influence"></d-cite>, with 15,155 training, 4,734 development and 5,018 test clips. Every choice was made on the development split, and we read the test split once per experimental arm.

## Where Is Stuttering Information Encoded in Whisper

For each of the 34 rows, we trained a separate linear classifier to detect five types of stuttering event labelled in SEP-28k: word repetition, sound repetition, prolongation, block and interjection. A linear probe shows how easily a property can be read from a representation. In simpler words, it tells us what information is linearly decodable from those layer representations. It does not show that the model itself uses this information.

Development macro PR-AUC rises from 0.258 at row 0 to 0.661 at row 32. A random ranking scores the prevalence, 0.125. We expected the best-layer range to include an intermediate row (our hypothesis H2), but it did not. The range holds rows 32 and 33, with row 32 in the middle. On the test split, row 32 scores 0.6156 (interval 0.5949 to 0.6368), which is 0.4904 above prevalence, and rows 32 and 33 cannot be told apart.

{% include figure.liquid path="assets/img/2027-04-30-whisper-stuttering-probes/F2-ex2Macro.png" class="img-fluid" alt="Line chart of development macro PR-AUC rising from 0.26 at row 0 to 0.66 at rows 32 and 33, above a flat shuffled-label line near 0.125." %}
<div class="caption">Figure 2. Development macro PR-AUC per encoder row for the default probe (blue line, shaded 95% episode-bootstrap band). The grey lines are prevalence (0.125) and the shuffled-label control, which stays near it. The shaded column marks the best-layer range, rows 32 and 33, enlarged in the right panel. Scores keep rising and peak in the final encoder rows.</div>

The best-layer range differed by stuttering type, so a single overall answer hides differences. The middle row of the range was 32 for word repetition, 31 for block, 30 for interjection, 28 for prolongation and 27 for sound repetition. The ranges for prolongation and sound repetition reach back to row 22. So although the deepest rows generally give the clearest readout, earlier rows also contain stuttering information. Our macro results do not directly test Batra et al.'s per-type claims, because their protocol differs from ours.

## How Measurement Choices Change the Results

**Pooling.** To give every clip the same length, Whisper pads it to a 30-second window of 1,500 frames. Our default, real-frame pooling, averages only the frames that cover the audio. All-frame pooling also averages the padded frames, so for a 3-second clip most of the average is padding. All-frame pooling lowers test macro PR-AUC at row 32 by 0.0405 (95% interval -0.0487 to -0.0331). Every stuttering type drops, and each difference holds after Holm correction. On the development split the best-layer range moves down by one row, to rows 31 and 33. The one-row shift depends on our lower-median rule, so the 0.0405 drop is the more robust finding. A layer number reported without its pooling rule can mix model differences with feature-construction differences.

{% include figure.liquid path="assets/img/2027-04-30-whisper-stuttering-probes/F3-poolingAndFamiliarity.png" class="img-fluid" alt="Two panels: development macro PR-AUC by row for real-frame and all-frame pooling, and the seen-minus-unseen familiarity gap by row." %}
<div class="caption">Figure 3. (a) Development macro PR-AUC by row with real-frame pooling (blue, default) or all 1,500 frames (orange). Dots mark each arm's best-layer range. (b) Familiarity gap: macro PR-AUC for probes trained on seen minus unseen speakers and sessions. Bands are 95% episode-bootstrap intervals, and neither panel shows the shuffled-label floor. The all-frame curve sits below the real-frame curve over the upper rows, and the familiarity gap shrinks to about zero over the last rows.</div>

**Metric.** The best-layer range also depends on how we score the probes. Under ROC-AUC and accuracy at a 0.5 threshold, the range spans rows 30 to 33 with middle row 31. Under balanced accuracy it spans rows 31 to 33 with middle row 32. Accuracy needs some care. At row 0, macro accuracy is already 0.873 while macro PR-AUC is 0.258, because a classifier can reach high accuracy by labelling most clips negative without ranking positive clips well. PR-AUC suits an uncommon positive class, since a random ranking scores the prevalence.

**Familiarity and task framing.** Training on the evaluated speakers and sessions did not change the macro result at row 32 (a difference of +0.0009, 95% interval -0.0036 to 0.0049). In a post hoc look at bands of rows, familiarity helped in early rows (mean difference +0.024 over rows 0 to 10), but the effect disappeared over rows 23 to 33, where the best-layer range sits. We also replaced five separate present/not-present questions with a single five-way choice. The range stayed where it was (rows 31 to 33, middle row 32).

**Batra et al.'s protocol (exploratory).** We also ran Batra et al.'s pipeline on our features: class resampling, then principal component analysis, then an SVM, random forest or XGBoost classifier. It still did not give a middle-layer macro range. Every classifier and pooling combination had a macro middle row of 30 or above. With all-frame pooling, block did have a middle row of 19 or 20, but that is one stuttering type, not our macro result. This is a related pipeline, not a full replication, because we could not match their exact sampling, pooling and data split. It does not show that their finding is wrong.

## Re-examining the Gender Probe

Our layer-wise results differed from those of Glazer et al. We trained simple classifiers on each row of Whisper-large-v3's encoder to predict gender from LibriSpeech. Glazer et al. start at about chance level (55.5%) and reach 94.6% at layer 25. Our classifier already reached about 95% at row 0 and rose to nearly 99%, so we did not see the same increase across layers.

Changing how we pooled the audio did not explain the difference. For full-length clips, real-frame minus all-frame peak accuracy was +0.0036 (95% interval 0 to 0.0074), and for 3-second clips it was +0.0004 (-0.0028 to 0.0028). Cropping clips to 3 seconds and five other training setups did not explain it either.

In numbers, our row 0 accuracy was 0.952 with all frames (0.9416 with real frames), against their 0.555. At row 25 we got 0.9844, against their 0.946. Our peak was at row 18 (0.9928), outside the rows 20 to 30 that we pre-registered, and only 6.2% of bootstrap resamples met the pre-registered criterion. The row of the peak varied widely across resamples, from 13 to 29. When accuracy is already close to 100%, small differences between neighbouring rows decide which row is highest, without any meaningful difference between layers.

{% include figure.liquid path="assets/img/2027-04-30-whisper-stuttering-probes/F0b-ex1Glazer.png" class="img-fluid" alt="Gender-probe accuracy by encoder row starting at 0.95 and peaking near 0.99, with two diamonds for Glazer et al.'s reported 0.555 and 0.946." %}
<div class="caption">Figure 4. Gender-probe test accuracy per encoder row (all 1,500 frames, full-length clips, mean of 5 draws, blue line) with a 95% band over the 40 test speakers. The black diamonds are the two values Glazer et al. report: 0.555 at layer 0 and 0.946 at layer 25. Our curve starts at 0.952, which is 0.397 above their layer 0 value.</div>

Finally, we ran five exploratory training setups: unstandardised features, scikit-learn defaults, Adam, a fixed L2 value of 0.01, and probing after the final LayerNorm. We checked whether any of them started at 0.65 accuracy or below at row 0 and also reached a peak of 0.90 or more. None did. The closest was a plain linear layer trained with Adam, which started at 0.7485 but fell to 0.5576 at row 25, well below Glazer et al.'s 0.946.

We cannot say why our results differ from theirs. Their paper does not give the optimiser, the feature standardisation or the regularisation, and it does not say whether padded frames entered the pooling. We use the same model, task, data source and sample sizes, so this is a close reproduction attempt, not an exact replication. We do not claim that their result is wrong.

## Re-examining Decoder Head Suppression

We silenced one decoder cross-attention head by zeroing its output, under both readings of Glazer et al.'s head index, (18, 13) and (17, 12), and compared each with 10 random heads. On the manually transcribed Sridhar and Wu subset (SEP-28k-SW) <d-cite key="sridhar2025stutter,sridhar2025benchmark"></d-cite>, silencing (18, 13) stopped 2 of 20 baseline repetition loops, and silencing (17, 12) stopped none. Neither head did reliably better than random heads. For (18, 13) the difference from the random heads was 9.5 percentage points, with an interval from 0 to 25 points. On the larger SEP-28k set, neither head stopped any of the 19 baseline loops. Baseline loops were more frequent on repetition clips than on fluent clips (20 of 946 against 0 of 533), but they remained rare.

We then checked what silencing did to real repetitions. Of 364 clips with an adjacent word repetition, the baseline transcript kept the repeat in 82, the (18, 13) transcript in 79 and the (17, 12) transcript in 82. Word error rate on fluent clips was largely unaffected by silencing (18, 13), moving from 0.2647 to 0.2664. One episode supplies 9 of the 20 loops. With so few loops, many from one source, this null result cannot tell no effect from a small one.

{% include figure.liquid path="assets/img/2027-04-30-whisper-stuttering-probes/F7-ex6HeadsAndControls.png" class="img-fluid" alt="Three dot-and-interval panels comparing the two head readings with ten random heads on loop stopping and kept repeats." %}
<div class="caption">Figure 5. Share of baseline loops that stop when one decoder cross-attention head is silenced, with exact 95% intervals, on SEP-28k-SW (20 loops, left) and SEP-28k (19 loops, middle). The right panel shows the share of 364 word-repetition clips that keep the repeat (black: no head silenced). Blue marks the two readings of Glazer et al.'s head and grey marks 10 random heads. Only (18, 13) on SEP-28k-SW stops more than one loop (2 of 20), and one random head stops 1 of 20, so their intervals overlap.</div>

Because this null result left open whether our setup could show any suppression at all, we added an exploratory positive control. We took a 400 ms excerpt from the start of speech in each of 500 LibriSpeech clips and repeated it 10 times with 200 ms gaps. A loop is a transcript with 11 or more copies of the excerpt. At baseline, 64 of the 500 clips looped. Silencing (18, 13) stopped 12 of these loops and (17, 12) stopped 1, against about 1 for random heads. So our setup can suppress some loops. However, 57 of the 64 loops had exactly 11 copies, all 12 stopped loops came from that group, and none of the 7 longer loops was stopped. The audio is also artificial, not natural speech, so we do not use this result to make claims about real stuttering.

{% include figure.liquid path="assets/img/2027-04-30-whisper-stuttering-probes/F7b-ex14PositiveControl.png" class="img-fluid" alt="Two panels: the baseline loop rate on repeated-fragment clips, and the share of loop cases that stop under each silenced head." %}
<div class="caption">Figure 6. Exploratory. Left: share of the 500 repeated-fragment clips (a 400 ms fragment played 10 times) that loop, 64 of 500, with its exact 95% interval and the 20-of-500 loop threshold as a grey line. Right: share of those 64 loops that stop when a head is silenced (blue: the two readings of Glazer et al.'s head, grey: 10 random heads). (18, 13) stops 12 of 64. The lower end of its interval (about 0.10) sits just below the upper end of one random head (about 0.108) and above those of the other nine random heads (at most 0.084).</div>

## Scope and Limitations

Our findings are specific to one model and one measurement protocol. A probe shows that a classifier can read information from a representation, here the encoder rows. It does not show that Whisper relies on that information when producing the transcript.

The best-layer range comes from a row-by-row statistical comparison. Adjacent rows often perform alike, so the range can shift with the type of pooling and the metric. We only tested Whisper-large-v3 and the SEP-28k-E split. We did not test smaller Whisper models, other speech encoders or other corpora. Our split is speaker-exclusive (based on the semi-automatically generated speaker labels of Bayerl et al.) but not session-exclusive, so we cannot tell whether our familiarity results come from speaker or session effects. Finally, annotator agreement for blocks and prolongations was low (Fleiss kappa 0.25 and 0.11) <d-cite key="lea2021sep28k"></d-cite>, which makes their best-layer ranges harder to interpret.

Our decoder test covers a single head under both of Glazer et al.'s possible indexings. Unlike Glazer et al., we did not run the 102 Common Voice utterances. We used different audio, so our test is a re-test and not an exact replication of theirs.

## Recommendations for Probing Speech Encoders

Report a best-layer range, not a single peak row. Our gender curve peaks at row 18, but across resamples the peak falls anywhere from row 13 to 29, so a single peak row can mislead.

State which frames enter the clip vector. All-frame pooling alone lowered our score by 0.0405 and moved the range, so two papers can disagree about a layer purely because of how they built their features.

Describe probe training fully: the optimiser, regularisation, convergence criteria and feature normalisation. Without these details, a reader cannot tell whether a difference comes from the representation or from the way the probe was trained, and the study is hard to reproduce.

Report PR-AUC together with the prevalence whenever positives are uncommon, and show how other metrics move the range. Accuracy can stay high even when the probe ranks positive examples poorly, because most clips are negative and are classified correctly.

When testing a specific attention head, compare it with randomly selected heads. This shows whether the chosen head is doing something special or whether similar results come from changing other heads too.

Keep constructed positive controls apart from the natural evaluation set. Artificial repeated audio can show that an intervention is able to suppress loops, but it does not show that the same holds for natural stuttering.

Label pre-registered and exploratory analyses separately, so readers can see which results came from the original research questions. Also state how the data was split between training and testing, and in particular whether the same speakers or recording sessions appear in both sets.

## Reproducibility

Our analyses used Whisper-large-v3, Transformers 5.22.1 and PyTorch 2.14.1. All 34 encoder rows were extracted, and the output of the last encoder block is kept separate from the post-LayerNorm output. The bootstrap uses seed 0 and resamples speakers or podcast episodes, which approximates how our findings may vary across data samples.

We will share our code, configuration files and results after review, so this version links no repository. Extraction and decoding used float16, so an independent rerun on different hardware or software may give different numbers.

## Appendix: Pre-registered Hypotheses and Verdicts

| **Hypothesis**                                            | **Verdict**                                           |
|-----------------------------------------------------------|-------------------------------------------------------|
| H1a: gender probe peaks in rows 20 to 30 at 90% or more   | Does not hold (peak row 18)                           |
| H1b: pooling or 3 s cropping changes the peak             | Not supported                                         |
| H2: an intermediate row is in the default range           | Does not hold (rows 32 and 33)                        |
| H3a: pooling moves the range or score                     | Supported (test drop 0.0405)                          |
| H3b: familiarity moves the range or score                 | Not supported                                         |
| H3c: task framing moves the range                         | Not supported                                         |
| H3d: metric moves the range                               | Moved for ROC-AUC and accuracy, not balanced accuracy |
| H4a: more loops on repetition clips than fluent clips     | Supported                                             |
| H4b: the named head stops more loops than random heads    | Not supported                                         |
| H4c: silencing changes how many real repetitions are kept | Not distinguishable from zero                         |

**Changes after pre-registration.** The loop test was moved to SEP-28k-SW before any decoding was run, and probe fits that reached the iteration limit were finished with Newton's method. Three later experiments (alternative probe protocols, the positive control, and Batra et al.'s protocol) are exploratory and feed no pre-registered verdict.
