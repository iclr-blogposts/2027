---
layout: distill
title: "Architecture or Pretraining? Separating the Gains of EEG Foundation Models"
description: We explore two EEG foundation models by comparing them with conventional baselines and differentiate between the effects of architecture and pretraining, as well as examine what they learn in each case. We observe that pretraining helps, but not always, and models making good detections do not necessarily focus on the assumed physiological evidence. 

date: 2027-04-30
future: true
htmlwidgets: true

# Anonymize when submitting
authors:
  - name: Anonymous

# must be the exact same name as your blogpost
bibliography: 2027-04-30-does-eeg-pretraining-help.bib

# Add a table of contents to your post.
#   - make sure that TOC names match the actual section names
#     for hyperlinks within the post to work correctly.
#   - rename these to your own section headings (keep both places in sync)
toc:
  - name: Introduction

  - name: A Controlled Test of EEG Pretraining

  - name: Do Foundation Models Beat Conventional Models?

  - name: Does Pretraining Actually Help?
    subsections:
      - name: LaBraM
      - name: REVE

  - name: What Are the Models Actually Looking At?
    subsections:
      - name: Frequency
      - name: Time
      - name: Space
  - name: Pretraining Can Change the Solution Even When Accuracy Changes Little

  - name: Takeaways

  - name: Conclusion and Future Directions
---

## Introduction
EEG foundation models cover an interesting field where these models are pretrained on large corpora based on the hypothesis that this helps them learn representations of EEG data <d-cite key="yang2023biot,wang2025cbramod,jiang2024labram,elouahidi2025reve"></d-cite>. This gives rise to the expectation that conventional models may not be as capable as foundation models on downstream tasks. But one more thing is left out: if pretraining actually makes the model more robust and generalizable, then it should outperform the same model trained from scratch on downstream tasks. This is important because the architecture itself, e.g., a modified transformer used for the foundation model, could simply be better for the task compared to conventional architectures.

We try to understand these questions using seizure detection as a downstream task through evaluation on the CHB-MIT dataset <d-cite key="shoeb2009chbmit,goldberger2000physionet"></d-cite>. There are two recent foundation models that we have focused on, LaBraM <d-cite key="jiang2024labram"></d-cite> and REVE <d-cite key="elouahidi2025reve"></d-cite>, both of which have been designed to work on various types of EEG recordings covering different spatial and temporal configurations. There are three main questions being addressed:


1. **Do EEG foundation models perform better in seizure detection than conventional deep learning models trained from scratch?**
2. **Does pretraining itself help, or is the advantage mostly architectural?**
3. **On what evidence do the models make their predictions?**


Recently, large-scale benchmarking <d-cite key="yang2026foundationworthit"></d-cite> has already addressed the first question, showing that EEG foundation models may not universally perform better across various downstream tasks compared to conventional neural and non-neural methods. However, this leaves another question unresolved: if foundation models beat conventional ones, does it happen because of pretraining or because of the architectures of the models? For this reason, we train the same architecture twice where one uses the released pretrained weights and the other starts from a random initialization. This provides us with a comparison that typical evaluations of foundation models may miss. While one concurrent study <d-cite key="jeon2026audit"></d-cite> does this, we try to explore the idea for seizure detection and also examine the evidence behind the models' decisions. And the answer turns out to be much more complicated than a simple conclusion such as **foundation models win**. 

We found that LaBraM clearly improves through pretraining, but REVE gains little, suggesting a possible advantage of the REVE architecture itself. Additionally, the models make more use of slow rhythms and look at the correct moments, but do not always focus on physiologically plausible spatial locations for making correct detections. 


## A Controlled Test of EEG Pretraining

For the setup, we use the CHB-MIT scalp EEG seizure dataset <d-cite key="shoeb2009chbmit,goldberger2000physionet"></d-cite>. One reason for selecting this corpus is its absence from the reported pretraining data of LaBraM and REVE, which gives us a cleaner evaluation of generalization. For a well-grounded comparison, we use the same EEG window length, same channels, same preprocessing, and same patient-level split. As cases 1 and 21 belong to the same participant in the dataset, we ensure that they belong to the same split. We consider three training regimes for each foundation model:

- **Fine-tuning:** start from pretrained weights and update the full model.
- **Linear probing:** freeze the pretrained encoder and train only a classifier <d-cite key="kumar2022lpft"></d-cite>.
- **From scratch:** use the same architecture and training recipe but initialize the model randomly.  

These are compared with two conventional models, a CNN-BiLSTM and an RNN. For performance metrics, we use AUROC, balanced accuracy, false alarms, and in particular AUPRC, as seizure windows are far fewer than background windows.

{% include figure.liquid path="assets/img/2027-04-30-does-eeg-pretraining-help/pipeline_v2.png" class="img-fluid" %}

<div class="caption">
    Pipeline for a controlled comparison of pretrained foundation models, the same architectures trained from scratch, and conventional deep learning models.
</div>

We use this setup so that the following two questions can be addressed separately instead of being treated as one:

> Is the **foundation-model architecture** strong?

and

> Did **foundation-model pretraining** make it strong?

They are not the same question.

## Do Foundation Models Beat Conventional Models?

For our CHB-MIT setup, **yes**. 

Fine-tuned LaBraM achieves an AUROC of **0.955** and REVE **0.949**, compared with **0.926** for the CNN-BiLSTM. While these results may look similar, AUPRC values of **0.37** for LaBraM and **0.44** for REVE, compared with **0.16** for the CNN-BiLSTM, show a clear difference. All 23 seizures are identified by the fine-tuned foundation models, which may initially seem like a huge success of pretraining. But what is also noticeable is that the CNN-BiLSTM gives fewer false alarms than the fine-tuned foundation models. This demonstrates that false alarms and ranking performance can tell different stories. This means we cannot directly infer that EEG foundation models dominate conventional neural methods. 

More importantly, we cannot tell the reason for their performance from this comparison. This is where the same architectures trained from scratch become important.

{% include figure.liquid path="assets/img/2027-04-30-does-eeg-pretraining-help/results_overview.png" class="img-fluid" %}

<div class="caption">
    Performance of fine-tuned and linear-probed foundation models, the same architectures trained from scratch, and conventional baselines.
</div>

| Model | Balanced accuracy | False alarms / h | Seizures detected (seeds 0/1/2) |
| :--- | :---: | :---: | :---: |
| LaBraM fine-tuned | **0.903 ± 0.003** | 20.0 ± 5.9 | 23 / 23 / 23 |
| LaBraM from scratch | 0.866 ± 0.010 | 32.0 ± 7.6 | 23 / 23 / 23 |
| LaBraM linear probe | 0.783 ± 0.002 | 46.6 ± 0.8 | 23 / 23 / 23 |
| REVE fine-tuned | 0.898 ± 0.011 | 22.6 ± 9.0 | 23 / 23 / 23 |
| REVE from scratch | 0.884 ± 0.011 | 23.6 ± 2.8 | 23 / 23 / 23 |
| REVE linear probe | 0.810 ± 0.019 | 28.4 ± 0.6 | 23 / 22 / 22 |
| CNN-BiLSTM | 0.878 ± 0.010 | **7.4 ± 2.0** | 22 / 22 / 21 |
| RNN | 0.824 ± 0.022 | 23.5 ± 7.7 | 21 / 23 / 23 |

<div class="caption">
    Performance of the trained models on the test data (23 seizures, 47.8 hours). Mean ± standard deviation over three seeds. Raw windows are used for counting false alarms.
</div>

## Does Pretraining Actually Help?

This is where the story changes.

### LaBraM
For LaBraM, fine-tuning gives better performance, reaching an AUROC of **0.955**, compared with **0.918** from scratch. Not only the AUROC but also fewer false alarms and more stable learning support this claim. Only a few epochs were required by the pretrained LaBraM for a strong performance, whereas the randomly initialized model learned more slowly. This implies that pretraining does give a real advantage.

### REVE

For REVE, however, the result is totally different.

There seem to be similar results for both fine-tuned and scratch models in terms of AUROC and false alarms, and even the difference in AUPRC cannot be strongly claimed because of the variability across random seeds. This matters because earlier we could have simply said that REVE performs better as a foundation model than the conventional baselines, but now it seems that the REVE architecture itself is strong and that pretraining additionally provides at most a small benefit. So, we interpret this as:

 > **A portion of the apparent "foundation model advantage" can come from the architecture rather than from pretraining.**


This line should be drawn whenever a foundation model is evaluated against conventional baselines, as direct comparisons answer:

> "Which complete system performs better?"

but do **not** necessarily answer:

> "Did large-scale pretraining help?"

Thus, training the same architecture through random initialization provides a cleaner way to answer this second question.

For both foundation models, we observed that linear probing showed the weakest performance, even below training from scratch. This suggests that pretraining appears to be advantageous in our experiments only when the full model is updated instead of keeping the representations frozen.


## What Are the Models Actually Looking At?

Looking at performance tells us whether a model makes correct detections but does not tell us how it becomes correct. This matters even more for a clinical signal such as EEG in seizure detection.

To address this question, we examine the model decisions using Integrated Gradients <d-cite key="sundararajan2017ig"></d-cite>, GradientSHAP <d-cite key="lundberg2017shap"></d-cite>, and occlusion <d-cite key="zeiler2014occlusion"></d-cite>. Instead of focusing on individual attribution maps, we ask three simple questions:

- Which **frequencies** matter?
- Which **seconds** matter?
- Which **channels** matter?  

### Frequency

In our test data, we observe that the power in higher-frequency bands increases drastically during seizures. Specifically, the increase in gamma band power is more noticeable than in the other bands, as muscle activity can occur alongside seizures. Therefore, a typical detection mechanism could be: "large high-frequency activity means seizure." 

Surprisingly, that is not what we observe. 

When only the gamma band is retained, almost every model loses the capability to confidently detect seizures, whereas keeping the **delta** band contributes more to this task. Specifically, fine-tuned REVE depends more on delta activity, while fine-tuned LaBraM appears to use evidence from several frequency bands together. 

This is interesting because the models are not simply following the obvious mechanism of exploiting the raw power increase of higher-frequency bands. 

{% include figure.liquid path="assets/img/2027-04-30-does-eeg-pretraining-help/xai_bands.png" class="img-fluid" %}

<div class="caption">
    Interpretation of model detections based on frequency bands shows that the models rely more on slow EEG activity than on high-frequency power, which could provide a simple shortcut for seizure identification.
</div>

### Time

The results that we found through temporal interpretation are also convincing. 

The models tend to find more positive evidence for the annotated seizure seconds from windows that are partly seizure. Even the most important second for the evidence falls within the seizure annotations more often than expected by chance. This shows that the models are generally looking at the correct time windows, although they cannot do it perfectly.

### Space 

We found that the story is not as reassuring when it comes to analyzing the models' detections spatially. The dataset has no labels for seizure locations, so we estimate them based on channel activity. The test data of the CHB-MIT dataset contains two patients where the `chb23` case shows the strongest activity in the **left temporal** channels, but for `chb24` the dominance is found on the **right frontal and central** channels. 

The models follow the evidence correctly in the case of `chb23` but not as much for `chb24`. Fine-tuned LaBraM and REVE focus more on the left temporal channels for both patients, although this is not true for the latter. This could be called **right for the wrong place** because the models still detect seizures whenever present. 

{% include figure.liquid path="assets/img/2027-04-30-does-eeg-pretraining-help/xai_channels.png" class="img-fluid" %}

<div class="caption">
    Spatial evidence interpretation for the test data. For chb23, model detection focuses on the channels that show the strongest activity. For chb24, several models focus on the opposite side from the estimated location.
</div>

This leaves room for interpreting the spatial analysis that the models do. A model could follow a different spatial structure of the signals that the simple activity in channels does not show clearly. It could obtain the correct label relying on some basis that is not evident from the signal space itself. 

## Pretraining Can Change the Solution Even When Accuracy Changes Little

We noticed one more interesting pattern while doing model explanations. 

LaBraM, when pretrained and trained from scratch, shows very different attribution patterns with an agreement of 0.05 ± 0.02 (agreement measures the correlation between attribution patterns averaged over the three seeds). Therefore, LaBraM apparently reaches a different solution when pretrained rather than relying on the same evidence pattern from a different initialization.

REVE, with an agreement of 0.31 ± 0.11, shows more similarity between the two scenarios compared to LaBraM. It uses similar mappings for seizure detection, and pretraining does not make a large change. 

This gives rise to another way of thinking when evaluating foundation models. Pretraining could help a model gain some AUROC points, but the question would then remain:

> "Did pretraining change what solution the model learned?"

Two models could achieve similar performance but could rely on different evidence for their predictions.

## Takeaways

We have done a small experiment on a single task with a test set of only two patients containing only 23 seizures. This is one crucial limitation that can be addressed through evaluations on larger and more diverse groups, as that would make the claims stronger.

Nonetheless, we tried to expose three issues that are easily overlooked through a single benchmark value. 

First, **fine-tuned EEG foundation models can perform better than conventional neural baselines if ranking performance is favored**.

Second, **pretraining cannot be treated as the only effect; evaluating the same architecture through both scratch training and fine-tuning gives the bigger picture**. 

Third, **correct predictions do not imply coherent use of evidence, as models may focus on physiologically unexpected attributes**.

These issues suggest that future evaluations of EEG foundation models should consider them all together.  

## Conclusion and Future Directions

Do EEG foundation models actually outperform conventional deep learning models? **In our experiment, yes.** 

But more interesting points are evident, such as LaBraM improving through pretraining while REVE benefits much less. This provides us with an important lesson:

> **Evaluating foundation models requires understanding how they learn and what causes their performance to improve.**

One possible reason for the limited pretraining benefit, especially for REVE, could be the mismatch between pretraining data and task data for the foundation models, as they had seen mostly referential recordings <d-cite key="jiang2024labram,elouahidi2025reve,obeid2016tuh"></d-cite>, unlike CHB-MIT, which has a bipolar channel configuration. This suggests that if the pretrained representations do not transfer well, data harmonization may help reduce differences specific to the corpus while preserving neural physiology. 
