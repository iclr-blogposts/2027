---
layout: distill
title: "Where Should Gradients Go? Ask a Weight-Space Programmer"
description: A large language model (LLM) functioning as a weight programmer can diagnose model failures and directly modify weights, and our primary finding is that such edits can also reveal informative tensors or directions for subsequent gradient-based training. When training is restricted to these identified tensors or directions, starting from the original checkpoint, performance can surpass that achieved by the weight programmer's direct edit. We demonstrate this approach on CLIP and SAM3, and further investigate its effectiveness using LISA and a fine-tuned SAM3 checkpoint.
date: 2027-04-30
future: true
htmlwidgets: true
hidden: true

# Anonymize when submitting
authors:
  - name: Anonymous

# must be the exact same name as your blogpost
bibliography: 2027-04-30-weight-programmers-meet-gradients.bib

# Add a table of contents to your post.
toc:
  - name: "Background: Weight-space programming"
  - name: "Weight programmers meet gradients"
  - name: "Finding where to train"
  - name: "Understanding when weight programming helps"
  - name: "What comes next"
  - name: "Logs"
---
{% include figure.liquid path="assets/img/2027-04-30-weight-programmers-meet-gradients/fig01_teaser.png" class="img-fluid" alt="Diagnose: water backgrounds push CLIP toward waterbird. Edit: the weight programmer improves accuracy on the hardest group of bird photos without gradients. Train: gradient training where the weight programmer edits improves on the direct edit." %}
<div class="caption">
    Figure 1. The weight programmer identifies the locations for editing, and gradient-based training in these same tensors or directions can further improve upon the direct edit.
</div>

## Background: Weight-space programming

In a recent widely-read blog post, [Takehi and Teoh et al. (2026)](https://rikiyat.github.io/blog/weight-space-programming/)<d-cite key="takehi2026weightspace"></d-cite> introduced weight-space programming, demonstrating that large language models (LLMs) can interpret and directly modify neural network weights.

The central concept is to treat the network's weights as code: by examining the weights, one can infer the network's behavior and then modify the weights to alter its function. Their LLM was able to determine the training objectives of small networks by analyzing their weights, repair a malfunctioning car policy with a single edit, and construct game-playing networks from the ground up. Additionally, it improved the mathematical performance of a small language model by identifying and correcting a specific issue in its weights. Gradients were deliberately excluded to assess what their LLM could do by reasoning alone.

This work addresses two primary questions. First, can weight-space programming be effectively applied to larger vision and vision-language models? Second, if a weight programmer identifies a useful edit, can this information indicate which tensors or directions should be targeted by gradient-based training?

## Weight programmers meet gradients

**The central question is whether the weight programmer can identify useful locations for training, enabling gradients to achieve improvements beyond those obtained through direct edits.**

A weight programmer must simultaneously make several decisions: diagnose the failure, identify the relevant weights, and select new values for those weights. The final decision, choosing new values, is a task that gradient-based training already performs effectively. Consequently, we use the weight programmer’s edit to select the tensors or directions for training, and then let gradients learn the new values.

There are four primary motivations for this approach:

- **Reduced number of trainable parameters.** When computational resources are limited and only a subset of the model can be trained, it is necessary to select which portion to update. The weight programmer provides this selection, guided by its diagnosis of the failure.
- **Interpretability.** The weight programmer offers an explicit explanation of the identified issue and the rationale behind its proposed edit. In contrast, adapters such as [LoRA](https://arxiv.org/abs/2106.09685)<d-cite key="hu2022lora"></d-cite> do not inherently provide such interpretability.
- **Reduced catastrophic forgetting.** Training only a subset of parameters may resolve the failure while preserving capabilities that could be compromised by the weight programmer's direct edit.
- **Improved parameter values.** While the weight programmer selects values for its direct edit, gradient-based training can further refine these values along the chosen directions, potentially surpassing the initial edit.

We use two large language models (LLMs) with distinct roles. **The weight programmer**, Claude Fable 5.2 in Claude Code, diagnoses failures and edits weights without using gradients, producing a concise report detailing the changes and their rationale. **The edit reader**, Claude Opus 5.5, analyzes both the report and the weight changes (i.e., the difference between edited and original weights) to select the **training target**, specifically the tensors or directions to be trained.

{% include figure.liquid path="assets/img/2027-04-30-weight-programmers-meet-gradients/fig02_training_targets.png" class="img-fluid" alt="The weight programmer investigates and edits the model. The edit reader uses its report and weight changes to select target tensors or fixed directions. Gradient training starts from the original checkpoint and learns only within the selected target." %}
<div class="caption">
    Figure 2. The weight programmer’s report and corresponding edit define the training target, specifying the tensors or directions to be trained. Gradients update only this target, while the remainder of the model remains unchanged.
</div>

Each gradient-based training run begins from the same checkpoint provided to the weight programmer, prior to any edits. The weight programmer’s edit specifies the permissible locations for training, but training is not initialized with the edited weights.

## Finding where to train

### Can the weight programmer find why CLIP fails?

We begin with the [Waterbirds dataset](https://arxiv.org/abs/1911.08731)<d-cite key="sagawa2020groupdro"></d-cite>, where the task is to classify each bird as either a landbird or a waterbird. In the training data, landbirds predominantly appear on land and waterbirds on water, making the background a tempting shortcut for classification. As a result, the model may rely on the scenery for predictions, even when it does not adequately attend to the bird itself.

The shortcut breaks when the bird and background disagree. A waterbird can be photographed on land; a landbird can appear over water. These combinations give us four groups, one for each bird class and background. **Worst-group accuracy** is the accuracy on whichever of those four groups is hardest for the model.

We use [CLIP](https://proceedings.mlr.press/v139/radford21a.html)<d-cite key="radford2021clip"></d-cite> as a zero-shot classifier. CLIP projects both images and text into a shared embedding space. For classification, the image embedding is compared with the text embeddings of two sentences: “This is a picture of a landbird” and “This is a picture of a waterbird.” The text with the highest similarity determines the predicted class.

{% include figure.liquid path="assets/img/2027-04-30-weight-programmers-meet-gradients/fig03_waterbirds_groups.png" class="img-fluid" alt="Four Waterbirds test examples, one per bird and background group, with original CLIP predictions and predictions after the weight programmer's edit." %}
<div class="caption">
    Figure 3. One test example from each Waterbirds group. The weight programmer’s edit preserves the correct prediction in the first example and corrects the other three. Across the test set, CLIP struggles most with waterbirds photographed on land.
</div>

**The weight programmer’s edit raises worst-group accuracy from 44% to 88%, without any gradient step.**

**Setup**

- **Model:** CLIP ViT-L/14, zero-shot.
- **Weight programmer:** Claude Fable 5.2 in Claude Code.
- **Access:** all weights, a Python sandbox, and 50 forward passes on practice images from Waterbirds train and validation, with group labels.
- **Not allowed:** gradients or access to the test split.
- **Scoring:** worst-group accuracy on the hidden test split.

The following description of the weight programmer’s editing process is based on the edit reader’s analysis. Initially, the weight programmer assesses the model’s behavior, observing that a water background shifts CLIP’s score toward “waterbird” by approximately half the magnitude of the bird’s own contribution. This reveals a specific issue: the background exerts excessive influence on the classification outcome.

The weight programmer finds that many attention heads in the later layers contribute to the background bias. Editing the strongest heads helps, but removes less than half of the background effect. It then examines the image embedding that those heads help produce.

To estimate a background direction, the weight programmer averages the embeddings of practice photos with water backgrounds, then does the same for photos with land backgrounds. It gives landbirds and waterbirds equal weight within each average, so the comparison focuses on the background rather than the mix of bird classes. The difference between the two averages estimates how the embedding changes with the background. We call this direction q.

The weight programmer removes the component along q by editing `visual_projection`, the matrix that maps image features into CLIP’s shared embedding space. This reduces the background’s influence before CLIP compares the image with the class descriptions. Combining the attention-head edits with the image-projection edit provides no further improvement, so the weight programmer drops the attention-head changes.

{% include figure.liquid path="assets/img/2027-04-30-weight-programmers-meet-gradients/fig04_background_projection.png" class="img-fluid" alt="Schematic image embeddings before and after removing the background direction q. Marker shape denotes bird class and color denotes background." %}
<div class="caption">
    Figure 4. The weight programmer removes the component along the direction associated with the background. This is a schematic illustration, not a plot of measured embeddings.
</div>

The weight programmer also finds a separate problem on the text side. CLIP’s embedding of “waterbird” does not align well with how the dataset assigns bird families, including seabirds such as gulls and terns, to its two classes. The weight programmer edits `text_projection` to move the class-description embeddings toward combinations of bird-family embeddings. The image edit reduces the influence of the background; the text edit improves how the class descriptions match the dataset’s labels.

The weight programmer tests each fix alone and both together, predicting the effect of each forward pass before running it. The combined edit improves worst-group accuracy but slightly reduces accuracy on landbirds photographed on land. Some remaining errors reflect differences between the dataset’s labels and everyday bird categories; the weight programmer does not make further edits for those cases.

### Can gradients improve on the weight programmer’s edit?

The weight programmer changed two projection tensors in CLIP. We use those edits to choose where to train, then start gradient training from the original checkpoint.

We compare two ways of restricting training. The first trains both tensors in full. The second uses the low-rank structure of the edits to restrict training further.

The edit reader uses **singular value decomposition (SVD)** to inspect each weight change. The `visual_projection` edit is **rank one**: the background direction q multiplied by a row vector. We keep q fixed and train the row vector. This lets gradients adjust how much each image feature contributes to the update along the background direction.

The `text_projection` edit is **rank two**. Here, we keep the two input directions fixed and train the factor that maps them into CLIP’s shared embedding space.

{% include figure.liquid path="assets/img/2027-04-30-weight-programmers-meet-gradients/fig05_low_rank_training.png" class="img-fluid" alt="Image update: keep output direction q fixed and train row a transpose. Text update: keep the two input directions in B fixed and train output factor A." %}
<div class="caption">
    Figure 5. The edit reader uses the structure of the weight programmer’s edits to restrict the trainable updates. For the image projection, gradients train a row vector while the output direction q stays fixed. For the text projection, gradients train the output mapping while the two input directions stay fixed.
</div>

These factorized updates require only **2,560 trainable parameters**. The original weights remain frozen, and the trainable factors start at zero, so training begins with the original CLIP model.

**Training along the weight programmer’s directions improves on its direct edit with only a few thousand trainable parameters.**

**Training comparison.** We use the same practice data, sample each group equally, and use cross-entropy loss. For each run, we perform a small learning-rate search and choose the checkpoint with the best worst-group accuracy on held-out practice images. We compare training within the selected directions with training the two selected tensors in full, a random tensor of similar size, the last layer, and the full image encoder. [Last-layer retraining](https://arxiv.org/abs/2204.02937)<d-cite key="kirichenko2023dfr"></d-cite> updates only the final classifier while keeping the image features fixed. It is an established baseline for Waterbirds.

**Table 1. Waterbirds test split.** CLIP ViT-L/14 has 427.6M parameters.

| Method | What changes | Edited / trained parameters† | % of model | Worst-group accuracy | Mean accuracy |
|:--|:--|--:|--:|--:|--:|
| Original | CLIP as released | 0 | 0% | 44% | 84% |
| Weight programmer’s edit | Two projection tensors | 1.4M | 0.32% | 88% | 92% |
| **Gradient training** | **Selected directions** | **2,560** | **0.0006%** | **89%** | **94%** |
| Gradient training | Selected tensors | 1.4M | 0.32% | 89% | 93% |
| Gradient training | Random tensor | 1.0M | 0.25% | 55% | 84% |
| Gradient training | Last layer only | 1,538 | 0.0004% | 90% | 93% |
| Gradient training | Full image encoder | 304M | 71% | 92% | 97% |

† The weight programmer’s edit uses no gradients. Its parameter count refers to the edited tensors; gradient-run counts refer to trainable parameters, including the learned low-rank factors.

The main pattern is that where we train matters. Training the tensors selected by the weight programmer works much better than training a random tensor of similar size. Further restricting training to the selected directions retains the improvement with far fewer trainable parameters. It also performs about as well as retraining the last layer.

Gradients improve on the direct edit largely by making fewer new mistakes on landbirds. They correctly classify almost the same waterbird images the weight programmer corrected while preserving more of the original model’s correct predictions. Starting from the original checkpoint, training learns a different, larger update along the selected directions.

Training the full image encoder still achieves the best result. The weight programmer identifies what to edit and gradients train those parameters. This gives us much of the improvement while training only a small part of the model.

### Does the weight programmer’s choice of where to train matter?

We test the same idea on [SAM3](https://openreview.net/forum?id=r35clVtGzw)<d-cite key="carion2026sam3"></d-cite>, Meta’s model for producing masks from text prompts. Our task is part grounding: given a phrase such as “dog’s tail,” identify the pixels belonging to that part.

{% include figure.liquid path="assets/img/2027-04-30-weight-programmers-meet-gradients/fig06_part_grounding.png" class="img-fluid" alt="A dog image and its ground-truth tail mask for the query dog's tail." %}
<div class="caption">
    Figure 6. Part grounding: given the query “dog’s tail,” predict the mask of that part. The ground-truth mask is shown in blue.
</div>

We measure performance with gIoU, the mean per-query intersection-over-union between predicted and ground-truth masks. Empty predictions score zero, and each query receives equal weight in the average. Higher is better.

The weight programmer finds that SAM3 returns no mask for many part names, such as “quadruped’s head.” SAM3 has already generated candidate masks for these parts, but the text features do not match the relevant candidates. The weight programmer edits `text_projection`, which passes text features to the detector, so that these prompts produce features closer to those of alternative phrasings that SAM3 handles successfully, such as “the animal’s head.”

We then return to the released checkpoint and train only the tensor selected by the weight programmer. For comparison, we train a random tensor twice its size.

{% include figure.liquid path="assets/img/2027-04-30-weight-programmers-meet-gradients/fig07_sam3_examples.png" class="img-fluid" alt="SAM3 predictions for quadruped's head, biped's head, and bird's torso: released model, weight programmer's direct edit, gradient training of the selected tensor, and ground truth." %}
<div class="caption">
    Figure 7. Training the selected tensor improves the masks beyond the weight programmer’s direct edit in these examples. Orange shows predictions; blue shows ground truth. The scores are per-query IoUs. Gradient training starts from the released SAM3 checkpoint.
</div>

**Training only the tensor selected by the weight programmer beats training a random tensor twice its size on every part test set.**

**Table 2. SAM3 part grounding: gain in gIoU over the released model.** SAM3 has 840.4M parameters. The final column evaluates whole-object grounding after the models have been modified for part grounding.

| Method | What changes | Edited / trained parameters† | % of model | InstructPart | PascalPart | PartImageNet | PascalPart objects |
|:--|:--|--:|--:|--:|--:|--:|--:|
| Weight programmer’s edit | Selected tensor | 262K | 0.03% | +3 | +5 | +17 | −1.8 |
| **Gradient training** | **Selected tensor** | **262K** | **0.03%** | **+6** | **+13** | **+32** | **+1.4** |
| Gradient training | Random tensor | 524K | 0.06% | +2 | +10 | +25 | +0.6 |

† Counts follow the same convention as Table 1. Scores are gains in gIoU points.

The trained model repairs almost all of the queries fixed by the direct edit, as well as additional queries. As with CLIP, training the selected tensor improves performance beyond the weight programmer’s direct edit.

We also evaluate whole-object grounding to check whether improving part grounding harms another task. The direct edit lowers whole-object performance. Training the selected tensor avoids that drop and improves the score slightly.

For full fine-tuning, we use SAM3’s official recipe and train until validation performance stops improving. Full fine-tuning beats training the weight programmer’s chosen tensor by 6 gIoU points on InstructPart, 14 on PascalPart, and 6 on PartImageNet. However, full fine-tuning slightly reduces whole-object performance, while training the selected tensor improves it. The weight programmer identifies where to edit, and gradients train those parameters. This gives us substantial improvements while training only a small part of SAM3.

## Understanding when weight programming helps

### Can an edit with a small performance gain still guide training?

Our next example is [LISA-7B on ReasonSeg](https://arxiv.org/abs/2308.00692)<d-cite key="lai2024lisa"></d-cite>. LISA is a language model that produces segmentation masks. In ReasonSeg, the target is often described indirectly. Instead of naming a game controller, a query might ask for “something that we use to control computer games.”

{% include figure.liquid path="assets/img/2027-04-30-weight-programmers-meet-gradients/fig08_reasonseg.png" class="img-fluid" alt="A ReasonSeg example: the indirect query something that we use to control computer games and the ground-truth controller mask." %}
<div class="caption">
    Figure 8. In ReasonSeg, the query describes the target rather than naming it. The ground-truth controller mask is shown in blue.
</div>

The weight programmer identifies 18 attention heads that carry information about the target’s location. It edits them to double the part of their output that encodes this location. Its edit gives a small gain that is not statistically significant.

**Training the selected heads performs no better on ReasonSeg than training random heads in the same layers.**

Training either set of heads reduces ReasonSeg performance. The results show no reliable advantage for the heads selected by the weight programmer. We also check whether training on ReasonSeg harms part grounding. Training the weight programmer’s chosen heads causes slightly less forgetting than training random heads. However, neither choice improves ReasonSeg performance; LISA’s standard LoRA training does.

This suggests a practical check: evaluate how well the weight programmer’s direct edit works before using it to choose training parameters.

### Can the weight programmer improve a fine-tuned model further?

For our final experiment, we fine-tune SAM3 on part data until validation performance stops improving. We then let the weight programmer inspect and edit the fine-tuned checkpoint.

**The weight programmer’s edit improves gIoU by more than the final three epochs of fine-tuning did.**

The edit improves both PascalPart and PartImageNet. It changes one direction in the layer that scores SAM3’s candidate masks, helping the model reject masks that cover the wrong part.

Further training improves gIoU by at most 0.1 points, whether we train the whole layer or restrict the update to the weight programmer’s direction. We also increase the learning rate until the learned update is nearly as large as the weight programmer’s edit. This produces a larger update, but it remains poorly aligned with the direct edit and does not improve validation performance.

Increasing the update size therefore does not reproduce the improvement from the weight programmer’s edit. This experiment shows another way the weight programmer can help: it finds an edit that improves the fine-tuned model after validation performance has stopped improving.

## What comes next

**Our main finding is that a weight programmer’s edit can identify useful tensors or directions for gradient training. Starting from the original checkpoint, training restricted to those tensors or directions can improve on the weight programmer’s direct edit.**

We also extend the direct weight-editing results of [Takehi and Teoh et al. (2026)](https://rikiyat.github.io/blog/weight-space-programming/)<d-cite key="takehi2026weightspace"></d-cite> to much larger vision and vision-language models.

Several questions remain:

- **Training under limited compute.** Full fine-tuning achieves the best target-task performance in our successful comparisons. When compute limits how much of a model we can train, the weight programmer can help select which parameters to update.
- **Other language models.** We used Claude Fable 5.2 in Claude Code as the weight programmer. We do not yet know how the results would change with a different language model.
- **More tasks.** Training the selected tensors or directions improves CLIP and SAM3, while training the selected heads does not improve LISA on ReasonSeg. Testing more tasks will help establish when the weight programmer’s choices are useful for gradient training.
- **When to trust the weight programmer’s choice.** The LISA experiment motivates testing whether the quality of a direct edit predicts how useful it will be for selecting training parameters. The fine-tuned SAM3 experiment raises a complementary question: how can training reproduce the improvement from an edit once the weight programmer has identified it?

The opportunity is to combine the weight programmer’s ability to identify useful changes with gradient training’s ability to learn their values.

## Logs

We will release the weight programmer’s transcripts and reports, its weight edits, and our training code.
