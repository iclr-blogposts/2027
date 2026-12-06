---
layout: distill
title: What If the Intelligence Was Never in the Teacher?
description: When a student improves after learning from a teacher, it seems natural to attribute some of that improvement to what the teacher knows. Yet a teacher can also change how a student learns from information it already possesses, and removing information from its predictions may introduce undesirable supervision in its place. Through controlled experiments across teacher information regimes, student capacities, and training objectives, we examine when the benefits of distillation depend on learned, instance-specific predictions and why outperforming an alternative target need not establish that those predictions have helped the student.
date: 2027-04-30
future: true
htmlwidgets: true

# Anonymized for review
authors:
  - name: Anonymous

# must be the exact same name as your blogpost
bibliography: 2027-04-30-random-teachers.bib

# TOC names must match the section headings below exactly.
toc:
  - name: 'A rather unhelpful teacher'
  - name: 'What does a teacher give its student?'
  - name: 'Taking the teacher apart'
  - name: 'What we expected to find'
  - name: 'How much of the teacher can we remove?'
  - name: 'A teacher is only as impressive as its comparison'
  - name: 'Making an untrained teacher less harmful'
  - name: 'Returning to our rather unhelpful teacher'
  - name: 'The same question, on a different dataset'
  - name: 'A different way to read the results'
  - name: 'What remains unanswered?'
  - name: 'Where does the intelligence enter?'
  - name: 'Reproducibility'

_styles: >
  mjx-container[display="true"] {
    overflow-x: auto;
    overflow-y: hidden;
    max-width: 100%;
  }
  .table-wrap {
    overflow-x: auto;
    max-width: 100%;
  }
  d-article code {
    overflow-wrap: anywhere;
  }
  .widget-frame {
    display: block;
    width: 100%;
    border: 0;
    margin: 0.5rem 0 0.25rem;
    background: transparent;
    color-scheme: normal;
  }
  .widget-wrap + .caption,
  .fig-wrap + .caption,
  figure + .caption {
    margin-top: 0.5rem;
  }
  d-article .caption {
    text-align: left;
    font-size: 0.875rem;
    line-height: 1.5;
    color: var(--global-text-color);
    max-width: 44rem;
    margin-left: auto;
    margin-right: auto;
  }
  d-article details.explore {
    margin: 0.75rem 0 1.5rem;
    border-top: 1px solid var(--global-divider-color);
    padding-top: 0.5rem;
  }
  d-article details.explore > summary {
    cursor: pointer;
    font-size: 0.875rem;
    color: var(--global-theme-color);
  }
  d-article details.explore[open] > summary {
    margin-bottom: 0.5rem;
  }
  @media print {
    .widget-wrap,
    .fig-wrap,
    d-article figure {
      break-inside: avoid;
    }
    d-article details.explore {
      display: none;
    }
  }
---

## A rather unhelpful teacher

One of the teachers in our experiments correctly classified only 19.6% of its test images. Having deliberately corrupted eighty percent of its training labels, we were not expecting particularly good results. Yet a student learning from its original predictions outperformed a student receiving those same predictions shuffled among examples of the same class, by 2.58 percentage points.

Had we considered only those two students, we might have concluded that even a remarkably inaccurate teacher possesses something worth learning, something that disappears when its predictions are assigned to the wrong examples.

There was, however, a third student in this experiment: one that never encountered the teacher at all.

<div class="table-wrap" markdown="1">

| What the student learned from | Test accuracy |
|---|---:|
| The teacher's shuffled predictions | 89.61% |
| The teacher's original predictions | 92.19% |
| The original labels | 95.17% |

</div>

Our teacher had beaten its shuffled counterpart without improving on ordinary training. Relative to the third student, both forms of distillation were harmful.

These results come from a secondary sweep of teacher quality, without multiplicity correction across the full sweep, but they raise a question that extends beyond our rather unhelpful teacher. When we remove something from a teacher's predictions and the student becomes worse, have we demonstrated the usefulness of what we removed, or simply found a worse way to teach?

## What does a teacher give its student?

Imagine two students learning to recognize handwritten digits, each with access to fifty labeled examples. Both learn from a teacher, although the first teacher has seen precisely the same examples as its student, while the second has learned from 378 entirely different ones.

The usefulness of the second teacher is fairly intuitive. It has encountered variations in handwriting that its student has never seen, and its predictions offer a means for some of what it has learned to reach the student without the original examples.

Why, then, might the first teacher help?

Although it has encountered no additional labeled examples, it may have learned to represent those examples in a way that its student would struggle to discover independently. What the teacher offers is not necessarily more data, but another way of learning from the data.

Consider a handwritten seven. An ordinary class label tells the student that the image is a seven and that it is not anything else. A teacher's prediction might assign a small probability to one, an even smaller probability to nine, and virtually none to eight. Some mistakes, it seems to suggest, would be more understandable than others.

This is part of the intuition behind the dark knowledge described by Hinton et al. <d-cite key="hinton2015distilling"></d-cite>. Relationships between classes that disappear from conventional labels can survive in the probabilities assigned by a trained model. Those probabilities, however, occupy two roles simultaneously: they express something the teacher has learned and determine part of the objective through which its student learns.

Both of our hypothetical teachers participate in knowledge distillation. What they contribute to that process need not be the same.

## Taking the teacher apart

Rather than training a student exclusively against the one-hot label of an example $$(x_i,y_i)$$, we can construct a target

$$
t_i=(1-\alpha)e_{y_i}+\alpha q_i,
$$

where $$q_i$$ is an auxiliary probability distribution and $$\alpha$$ determines how much influence that distribution has over the student's supervision.

In the target-mixing formulation used throughout our main experiments, $$q_i$$ would ordinarily come from the teacher's prediction for $$x_i$$. But nothing in the mathematics requires it to.

For student probabilities $$p_i$$, the gradient of cross-entropy with respect to the student's logits is

$$
\nabla_{z_i}\mathcal{L}_i=p_i-t_i.
$$

Given the same student state and the same target, this gradient is unchanged whether the target came from a knowledgeable teacher, an untrained network, or a distribution constructed without a network altogether.

From the perspective of this objective, a target is a target.

Instead of removing the teacher entirely, then, we can take its predictions apart and examine what happens when particular properties are removed.

Suppose every handwritten seven receives the teacher's average prediction for sevens. Whatever average relationships the teacher has learned between classes can remain, although its prediction no longer expresses anything specific about the seven in front of it.

We could instead preserve the teacher's probability assigned to the correct class while distributing the remaining probability uniformly. The student would still encounter different levels of confidence across examples, but would no longer receive the teacher's particular relationships among the incorrect classes.

The target constructions we investigate preserve different aspects of the original learning signal.

<div class="table-wrap" markdown="1">

| Target construction | What it preserves or introduces |
|---|---|
| Hard labels | The original class label |
| Entropy-matched label smoothing | Overall target softness |
| Global mean | A single average auxiliary distribution |
| Class mean | Average teacher predictions conditional on the class |
| Confidence-only | Instance-specific probability assigned to the correct class |
| Within-class shuffle | Class-conditional prediction distributions, without their original pairing |
| Random network | Input-dependent structure from an untrained model |
| Aligned teacher | The original instance-specific teacher predictions |

</div>

<div class="l-body widget-wrap">
  <iframe class="widget-frame" src="{{ 'assets/html/2027-04-30-random-teachers/target_primary.html' | relative_url }}" frameborder="0" scrolling="no" height="330px" width="100%" title="One training example with its teacher prediction, class average and shuffled prediction"></iframe>
</div>
<div class="caption"><strong>Figure 1.</strong> A Digits training example and three auxiliary distributions $q_i$: the teacher's prediction for that example, its class average, and the prediction assigned through within-class shuffling. The final mixed target $t_i$ also incorporates the original label. The initial example is deliberately selected to illustrate a difference between the predictions rather than sampled as a representative case.</div>

<details class="l-page explore">
<summary>Explore all targets</summary>
<div class="widget-wrap">
  <iframe class="widget-frame" data-src="{{ 'assets/html/2027-04-30-random-teachers/target_explorer.html' | relative_url }}" frameborder="0" scrolling="no" height="640px" width="100%" title="Interactive explorer of target distributions under each control"></iframe>
</div>
</details>

Look at the three distributions for the selected digit, then move between examples using the controls beneath them. Notice the difference between the class average and the shuffled prediction. Both remove the original instance-to-prediction relationship, but while averaging removes instance-specific variation, shuffling preserves that variation and assigns it to another example.

One removes something. The other may introduce something in its place.

Several of these constructions draw on earlier work. Tang et al. <d-cite key="tang2020understanding"></d-cite> investigate related decompositions of distillation targets, Müller et al. <d-cite key="muller2019when"></d-cite> examine the connection between distillation and label smoothing, and Sarnthein et al. <d-cite key="sarnthein2023random"></d-cite> study random teachers in a different, representation-learning setting.

Behrens and Zdeborová <d-cite key="behrens2026dataset"></d-cite> also use within-class shuffling to investigate the information contained in soft labels, explicitly recognizing that breaking the relationship between an input and its assigned distribution can introduce noisy supervision. Our investigation builds on that observation by examining how the apparent advantage of preserving the original pairing relates to improvements over hard labels, and how that relationship changes across teacher information regimes and student capacities.

## What we expected to find

We investigate these questions using multilayer perceptrons on three classification datasets: Digits, Letter, and a synthetic Gaussian-mixture environment for which the underlying Bayes posterior is known.

Within each paired repetition, the students share their initialization, minibatch order, and data split. What varies is principally the construction of their learning targets and the informational relationship between teacher and student.

We consider three teacher regimes. A self-teacher learns from the student's training examples and predicts on those same examples. A cross-fitted teacher instead provides out-of-fold predictions, so the teacher producing a particular prediction has not trained on the example receiving it. Following the cross-fitting approach of Dao et al. <d-cite key="dao2021knowledge"></d-cite>, we use these out-of-fold predictions without their accompanying loss correction.

Neither approach introduces additional labeled examples into the overall learning process. A disjoint teacher, by contrast, learns from a separate collection of labeled data.

We initially expected that students with limited capacity would benefit most from the class-level structure of a teacher's predictions. Removing that structure would, under this intuition, diminish the usefulness of the teacher most for the smallest students.

Training configurations were screened through exploratory validation runs before the confirmatory analysis plan was frozen. The primary comparisons use forty paired repetitions, while the principal parameter sweeps use twenty. Since repeated data splits overlap, we use corrected uncertainty estimates following Nadeau and Bengio <d-cite key="nadeau2003inference"></d-cite>, with Holm correction within the specified families of primary accuracy comparisons.

The relationship we found was less orderly than our original expectation.

## How much of the teacher can we remove?

When the self-teacher learns from three hundred labeled digits, its student achieves a mean test accuracy of 96.12%, compared with 95.07% for hard-label training. The point estimate resembles a familiar distillation result, although its corrected 95% interval of [−0.53, 2.63] percentage points does not exclude zero.

Now replace the teacher's predictions with class means, confidence-only targets, shuffled predictions, or entropy-matched label smoothing. Despite removing different properties of the original predictions, none changes the student's mean accuracy by more than 0.31 percentage points relative to the aligned teacher. The corresponding corrected intervals extend approximately 1.6–1.9 percentage points on either side of those estimates.

Similar patterns emerge for the cross-fitted teacher and the self-teacher trained on the full available pool.

<div class="l-page fig-wrap">
{% include figure.liquid path="assets/img/2027-04-30-random-teachers/fig1_main_comparison.png" class="img-fluid" zoomable=true alt="Test accuracy for each condition and teacher regime" %}
</div>
<div class="caption"><strong>Figure 2.</strong> Mean test accuracy across target constructions and teacher information regimes on Digits. Self and cross-fitted teachers introduce no additional labeled examples, whereas disjoint teachers learn from a separate collection of labeled data. Comparisons use the pre-specified shared training configurations; off-scale results are indicated where applicable.</div>

These targets differ in ways that might initially seem quite consequential. Class means retain average relationships between classes that ordinary smoothing does not, while shuffled predictions retain the original collection of distributions without preserving which input produced each one.

Yet under the selected equal-information configurations, the accuracy comparisons do not establish an additional advantage for the aligned teacher over the non-random soft controls.

That does not mean alignment has no effect. On test log-loss, a pre-specified secondary measure, aligned predictions outperform their shuffled counterparts in every Digits regime, although these secondary intervals are not adjusted for multiple comparisons. The original pairing can affect the probabilities students assign even when a corresponding difference in classification accuracy is not established.

Nor does the absence of a statistically established accuracy difference demonstrate equivalence. For the full-pool self-teacher, the aligned-versus-class-mean estimate is −0.11 percentage points, with a corrected 95% interval of [−0.70, 0.47]. Our pre-specified equivalence margin becomes especially restrictive when the aligned teacher's original validation improvement over hard labels is small, and the equivalence tests do not establish equivalence.

What happens when the teacher has access to information that the student does not?

Having learned from 777 labeled examples unavailable to its three-hundred-example student, the disjoint teacher improves accuracy over hard labels by 2.37 percentage points, with a corrected interval of [1.06, 3.67]. It also initially outperforms its shuffled predictions by 2.03 points.

The training settings underlying that comparison were selected to maximize the validation performance of the aligned teacher. Although the teacher and its alternatives received the same configuration, the configuration was selected with only one of them in mind.

In our pre-specified comparison allowing the shuffled target to use its own validation-selected temperature, the difference decreases from 2.03 to 1.23 percentage points, with its Holm-adjusted $$p$$-value increasing from 0.0071 to 0.27.

<div class="l-page fig-wrap">
{% include figure.liquid path="assets/img/2027-04-30-random-teachers/fig2_paired_effects.png" class="img-fluid" zoomable=true alt="Paired differences aligned minus control with confidence intervals" %}
</div>
<div class="caption"><strong>Figure 3.</strong> Paired accuracy differences between students trained on aligned teacher predictions and alternative targets. The intervals are corrected for dependence associated with overlapping data splits; points represent mean paired differences in percentage points.</div>

The aligned student's result has not changed. What has changed is the performance of the alternative against which we judge it.

## A teacher is only as impressive as its comparison

Suppose an aligned teacher outperforms a comparison target by five percentage points. How much of that advantage comes from the teacher actually improving its student?

Without knowing how either student performs under ordinary hard-label training, we cannot answer the question.

Let $$S_A$$, $$S_C$$, and $$S_H$$ denote student accuracy under aligned predictions, a comparison target, and hard labels, respectively. The difference we ordinarily report can be written as

$$
\underbrace{S_A-S_C}_{\text{observed advantage}}
=
\underbrace{(S_A-S_H)}_{\text{aligned gain}}
-
\underbrace{(S_C-S_H)}_{\text{control gain}}.
$$

An otherwise unimpressive teacher can become increasingly impressive without its student's accuracy changing at all.

Varying student width gives us a useful way to observe this distinction. The most constrained student in our sweep is linear, corresponding to width zero, and the alternative targets produce negative mean differences relative to hard labels in this setting. At widths two and four, however, several soft-target constructions improve measured accuracy, even when the teacher's original instance-specific prediction structure has been removed.

At widths eight and sixteen, the relationship changes again. Class means, smoothing, and shuffled targets fall below hard-label accuracy in the relevant self-teacher sweep cells, while the aligned self-teacher remains relatively close to ordinary training. Much of the growing aligned-versus-control difference therefore comes from deterioration in the alternatives rather than a larger improvement from the teacher.

These are estimated effects from a parameter sweep, not multiplicity-corrected discoveries. In particular, the individual self-teacher control deficits at width eight are not distinguishable from zero at the corresponding interval level.

At widths sixty-four and one hundred and twenty-eight, several of those same alternatives again become neutral or beneficial in mean accuracy.

<div class="l-page fig-wrap">
{% include figure.liquid path="assets/img/2027-04-30-random-teachers/fig3_width_summary.png" class="img-fluid" zoomable=true alt="Accuracy relative to hard labels for aligned predictions and three alternatives as student width varies, at teacher weight 0.25" %}
</div>
<div class="caption"><strong>Figure 4.</strong> Mean accuracy differences relative to hard-label training as student width varies, shown at soft-target weight $\alpha=0.25$. The linear student corresponds to width zero. Bars show corrected 95% intervals, and the complete width-by-weight results are available in the supporting exploration; secondary sweep comparisons are not corrected for multiplicity across all settings.</div>

<details class="l-page explore">
<summary>Full grid: every soft-target weight and width</summary>
<div class="fig-wrap">
{% include figure.liquid path="assets/img/2027-04-30-random-teachers/fig3_alpha_width_heatmap.png" class="img-fluid" zoomable=true alt="Heatmaps of aligned minus control accuracy over teacher weight and student width" loading="lazy" %}
</div>
<div class="caption"><strong>Figure 4, full grid.</strong> Accuracy differences as student width and soft-target weight vary. Read the aligned-versus-control panels alongside the hard-label comparison: larger differences do not necessarily indicate that the teacher contributes a larger improvement.</div>
</details>

Our initial expectation was that class-level structure would be most beneficial to the smallest students. Instead, we encounter a linear student for which the alternatives are unhelpful, narrow nonlinear students for which several forms of soft supervision are beneficial, and intermediate-width students for which some of those same constructions become harmful in mean.

The teacher has not changed. The student's relationship with its supervision has.

Why this relationship is non-monotonic remains unresolved. It may involve optimization, representational capacity, or the consistency of the targets with their inputs. What we can already see, however, is that the aligned-versus-control comparison alone would give us a rather incomplete account of what happens as the student changes.

## Making an untrained teacher less harmful

Temperature allows us to change the supervision produced by a teacher without retraining it. Given teacher logits $$v_i$$, its auxiliary distribution at temperature $$\tau$$ is

$$
q_i(c;\tau)=
\frac{\exp(v_{ic}/\tau)}
{\sum_j\exp(v_{ij}/\tau)}.
$$

As the temperature increases, the distribution becomes less concentrated.

Consider an untrained random network. At low temperatures, its predictions can supply highly structured supervision despite the network having learned nothing about the classification problem. Since its logits have a different scale from those of the trained teacher, we adjust its temperature to match the aligned teacher's average prediction entropy at each investigated value of $$\tau$$.

In the disjoint-teacher configuration, the aligned student outperforms the random-network student by approximately twenty-one percentage points at temperature 0.5. At temperature twelve, that difference decreases to 1.72 points.

The random teacher has not learned anything in the meantime. Its supervision has become less harmful as its predictions approach a softer distribution.

This does not establish that the untrained network supplies a benefit over hard labels. It demonstrates how strongly its apparent disadvantage depends on the way its predictions enter the student's objective.

<div class="l-page fig-wrap">
{% include figure.liquid path="assets/img/2027-04-30-random-teachers/fig4_alignment_intervention.png" class="img-fluid" zoomable=true alt="Accuracy versus mean target entropy for each control" %}
</div>
<div class="caption"><strong>Figure 5.</strong> Student accuracy and expected calibration error across auxiliary distributions of varying entropy. The primary accuracy view omits the random-network curve, which lies below the displayed range for temperatures up to eight; the complete results explorer under Figure 8 includes this comparison. Temperatures for random-network predictions are selected to match the aligned teacher's average entropy.</div>

The distinction between a teacher and the objective through which its student learns also appears in our calibration measurements.

Under the original target-mixing formulation, aligned students have expected calibration errors of approximately 0.124–0.246 on Digits, compared with 0.016–0.028 under hard-label training. Their predictive entropy is consistent with softer, potentially under-confident predictions, although ECE itself is an unsigned measure and does not establish the direction of miscalibration.

We subsequently examined the conventional temperature-scaled distillation objective,

$$
\mathcal{L}
=(1-\alpha)\operatorname{CE}(y,p)
+\alpha\tau^2D_{\mathrm{KL}}(q_\tau\Vert p_\tau).
$$

Here, the student's distribution is also softened within the distillation term. Under this formulation, the aligned students' calibration errors return approximately to the hard-label range.

The accuracy results are not identical across the two losses. Although no equal-information teacher establishes an advantage over class means or label smoothing under this alternative formulation, some accuracy contrasts change direction, including that of the cross-fitted teacher relative to hard labels.

The full-pool self-teacher also outperforms its shuffled predictions by 1.73 percentage points, with an interval of [0.71, 2.75], while improving on hard labels by only 0.13 points.

This was a post-hoc robustness experiment using hyperparameters selected for the original target-mixing formulation, not an independently optimized comparison of both losses. Its usefulness lies partly in showing that certain observations depend on the objective itself, and partly in revealing which of our interpretations survive that change.

## Returning to our rather unhelpful teacher

As we progressively corrupt the disjoint teacher's training labels, its usefulness relative to hard labels decreases. Yet throughout the noise sweep, aligned predictions continue to outperform their shuffled counterparts in mean accuracy.

Recall what shuffling actually does. It preserves the collection of predictions within each class while breaking the relationship between a prediction and the particular example that produced it. Even for an inaccurate teacher, that relationship need not be meaningless.

At 19.6% accuracy, our teacher remains above the ten-class uniform-chance reference of 10%. Its original predictions may contain useful information, and shuffling may remove some of it. At the same time, assigning an example a distribution generated for another input may introduce undesirable supervision.

Our experiment does not separate these contributions. What it establishes is their consequence for the interpretation of the comparison: the aligned teacher can beat its shuffle while producing a net reduction in student accuracy relative to hard labels.

We can therefore encounter evidence that preserving the original pairing matters without establishing that distillation has improved the student.

Contrast that with the teacher trained on 378 labeled examples unavailable to its fifty-example student. Here, aligned predictions improve accuracy over hard labels by 5.25 percentage points and over class means by 4.24 points. As the student's own training set grows, the latter advantage diminishes, reaching approximately zero when the student has four hundred examples.

<div class="l-page fig-wrap">
{% include figure.liquid path="assets/img/2027-04-30-random-teachers/fig5_teacher_quality_data_size.png" class="img-fluid" zoomable=true alt="Effect of teacher label noise, teacher data and student data on the aligned-minus-control gap" %}
</div>
<div class="caption"><strong>Figure 6.</strong> Student performance as teacher label noise, teacher training-set size, and student training-set size vary. In the student-size sweep, the disjoint teacher's data size remains approximately fixed. These secondary comparisons illustrate how the relative performance of the targets changes with teacher quality and data availability.</div>

The two teachers we encountered at the beginning are now easier to distinguish.

In our investigated settings, the usefulness of the disjoint teacher is most apparent when the student has relatively few labeled examples of its own. Whether that advantage comes specifically from relationships among incorrect classes, a better approximation to the conditional label distribution, or another consequence of the additional data is not established.

The informational relationship between teacher and student nevertheless gives us something important to account for when interpreting their performance.

## The same question, on a different dataset

On Letter and Synthetic, the distinction between improvement and comparison becomes even more pronounced.

The disjoint teachers improve student accuracy over hard labels by 13.98 and 12.08 percentage points, respectively. For the corresponding self-teachers, those improvements are only 0.60 and 0.77 points, neither statistically established.

Had we instead evaluated the self-teachers exclusively against shuffled predictions, we would have found advantages of 9.83 points on Letter and 12.71 points on Synthetic. The same teachers would have appeared considerably more impressive.

Motivated by the asymmetry observed in our earlier shared-configuration comparisons, we conducted a post-hoc investigation allowing each alternative target to use its own validation-selected training configuration. The two self-teacher advantages over shuffled predictions fall to 1.20 and 0.34 percentage points.

The Letter self-teacher's advantage over the random network similarly ceases to be statistically established. On Synthetic, the global-mean and random-network constructions remain exceptions, performing poorly even at their selected settings. Some controls also remain worse than hard labels, and the candidate grid does not allow them to abandon soft supervision entirely.

The improvements produced by the disjoint teachers, meanwhile, survive these independently tuned comparisons.

<div class="l-body fig-wrap">
{% include figure.liquid path="assets/img/2027-04-30-random-teachers/fig6_cross_dataset_summary.png" class="img-fluid" zoomable=true alt="For each dataset and teacher, the aligned teacher's gain over hard labels and its advantage over shuffled predictions under shared and own settings" %}
</div>
<div class="caption"><strong>Figure 7.</strong> Cross-dataset accuracy comparisons under shared and independently selected training configurations. Independent tuning on Letter and Synthetic is post-hoc. The full results retain all alternative constructions; comparisons with hard labels distinguish improvements in the aligned student from deterioration in the controls.</div>

<details class="l-page explore">
<summary>All paired contrasts on each dataset</summary>
<div class="fig-wrap">
{% include figure.liquid path="assets/img/2027-04-30-random-teachers/fig6_cross_dataset.png" class="img-fluid" zoomable=true alt="Paired contrasts on Digits, a synthetic task with known Bayes posterior, and Letter" loading="lazy" %}
</div>
<div class="caption"><strong>Figure 7, all contrasts.</strong> Every paired contrast for each dataset and teacher, including the Bayes-posterior targets on Synthetic.</div>
</details>

Synthetic also allows us to do something ordinarily unavailable: construct learning targets from the exact Bayes posterior. Students receiving these targets outperform the corresponding students trained using learned teacher predictions.

More informative supervision can clearly matter. The difficulty lies in determining how much of an observed advantage over a particular alternative actually measures the value of that information.

## A different way to read the results

<div class="l-body widget-wrap">
  <iframe class="widget-frame" src="{{ 'assets/html/2027-04-30-random-teachers/results_primary.html' | relative_url }}" frameborder="0" scrolling="no" height="360px" width="100%" title="Aligned teacher and alternative, each compared with hard-label training"></iframe>
</div>
<div class="caption"><strong>Figure 8.</strong> Aligned and alternative-target accuracy relative to hard-label training for the inaccurate teacher and the teacher with additional labeled data. Whiskers indicate corrected 95% intervals for the available paired contrasts. Where an alternative-versus-hard-label interval is unavailable, only the difference of means is displayed.</div>

<details class="l-page explore">
<summary>Explore all results</summary>
<div class="widget-wrap">
  <iframe class="widget-frame" data-src="{{ 'assets/html/2027-04-30-random-teachers/results_explorer.html' | relative_url }}" frameborder="0" scrolling="no" height="720px" width="100%" title="Interactive explorer of confirmatory and post-hoc results"></iframe>
</div>
</details>

Begin with our inaccurate teacher. Both the aligned and shuffled students lie below the hard-label reference, although one lies considerably farther below it than the other.

Now select the teacher with additional data. This time the aligned student's advantage over an alternative accompanies an improvement over ordinary training.

The difference between these situations is easy to miss if the only quantity we examine is aligned accuracy minus control accuracy. The complete explorer allows you to examine the same decomposition across student widths, teacher information regimes, target temperatures, and independently selected training configurations.

## What remains unanswered?

Our experiments concern small multilayer perceptrons on three classification datasets. They do not establish that self-distillation behaves similarly in larger architectures, nor do they contradict benefits demonstrated in deeper networks and other distillation settings.

Several selected training settings also lie at the boundaries of our screened grids, including student width, soft-target weight, and temperature. The screening runs were shorter than the confirmatory runs, repeated splits introduce statistical dependence, and the configurations we investigate do not exhaust the available training procedures. The post-hoc comparisons help us interpret observations from the original campaign rather than providing independent confirmation of predictions made before it.

The non-monotonic width pattern remains an especially interesting question. Why do some target constructions help students of widths two and four, become harmful in mean at intermediate widths, and become neutral or helpful again as the student grows?

We can observe that relationship, but cannot yet determine whether its origin lies primarily in the student's representational capacity, optimization, or the consistency of the supervision it receives.

Resolving that question would bring us closer to understanding not only what information a teacher possesses, but why different students respond differently to the same information.

## Where does the intelligence enter?

When a teacher improves its student, we are interested in understanding where that improvement came from. Sometimes the teacher has learned from examples its student would otherwise never encounter. Sometimes the improvement may come from a different representation of examples the student already possesses.

In either case, understanding the teacher's contribution requires more than finding an alternative that performs worse.

We should consider what additional labeled information the teacher has encountered, compare the aligned and alternative targets against ordinary training, and give those alternatives a fair opportunity to succeed. We should also distinguish removing a property from the teacher's predictions from introducing a potentially undesirable property in its place.

Our rather unhelpful teacher is a useful reminder of why these comparisons matter. Its original predictions were preferable to its shuffled predictions, but the best-performing student was the one that learned without either.

A teacher's predictions are both the product of one model's learning and part of the supervision through which another model learns. Their usefulness depends on that relationship.

And while knowledge distillation often leads us to ask what the teacher knows, understanding why it works may require us to pay just as much attention to what the student needs.

## Reproducibility

The experiments distinguish exploratory validation-based selection, pre-specified comparisons, and subsequent post-hoc investigations. Paired conditions share their data splits, student initializations, and minibatch orders. The figures and interactive summaries are generated from the experimental outputs.

The accompanying configuration details specify the training settings, comparison families, uncertainty calculations, and experimental scope.

<details markdown="1">
<summary>Configuration details</summary>

<div class="table-wrap" markdown="1">

| Item | Setting |
|---|---|
| Datasets | Digits (scikit-learn; 1,797 examples, 10 classes). Letter (OpenML `letter` v1; 4,000-example subsample, 26 classes). Synthetic (Gaussian-mixture classes with sub-clusters; 3,000 examples, 10 classes, 20 dimensions; exact Bayes posterior available) |
| Splits | A fresh stratified 60/20/20 pool/validation/test split per repetition; the student set is a stratified subset of the pool; splits overlap across repetitions |
| Teachers | MLP of width 256 trained for 3,000 steps on hard labels. Self: trained on the student's examples, predicts in-sample. Cross-fitted: 5-fold out-of-fold predictions. Disjoint: trained on other pool examples (777 for the 300-example Digits student; 378 in the student-size sweep, 377 at its largest student size) |
| Students | MLP; batch size 64, learning rate 3e-3, weight decay 1e-4, 6,000 steps. Selected width 128, the largest screened width |
| Selected settings | Digits: $$\alpha=0.25$$ with $$\tau=4$$ (self-teacher on 300 examples; disjoint teacher) or $$\tau=8$$ (self-teacher on the full pool; cross-fitted teacher). Letter and Synthetic: $$\alpha=0.9$$, $$\tau=8$$ ($$\tau=2$$ for the Synthetic self-teacher). Settings were screened in 2,000-step runs |
| Selection and testing | Exploratory repetitions used validation data only. Confirmatory repetitions (40 for the primary, cross-dataset and tuned-control comparisons; 20 per sweep point and heatmap cell) used test data only, after the analysis plan was frozen |
| Statistics | Paired differences with Nadeau–Bengio corrected resampled-t intervals; Holm correction within each primary configuration's family of seven accuracy contrasts (eight on Synthetic, which adds the Bayes-posterior contrast); equivalence (TOST) margin fixed at half the validation aligned − hard gain |
| Post-hoc analyses | The temperature-scaled distillation loss and the per-condition tuning on Letter and Synthetic were added after the confirmatory results |

</div>
</details>

<script>
  (function () {
    function fit(f) {
      try { var d = f.contentDocument; if (d && d.body) f.style.height = (d.body.scrollHeight + 24) + "px"; } catch (e) {}
    }
    document.querySelectorAll("iframe.widget-frame").forEach(function (f) {
      f.addEventListener("load", function () {
        fit(f);
        try { new ResizeObserver(function () { fit(f); }).observe(f.contentDocument.body); } catch (e) {}
      });
      fit(f);
    });
    // full explorers load the first time their section is opened, at their final width
    document.querySelectorAll("details.explore").forEach(function (d) {
      d.addEventListener("toggle", function () {
        d.querySelectorAll("iframe.widget-frame[data-src]").forEach(function (f) {
          if (d.open && !f.getAttribute("src")) f.setAttribute("src", f.getAttribute("data-src"));
          else fit(f);
        });
      });
    });
    window.addEventListener("resize", function () { document.querySelectorAll("iframe.widget-frame").forEach(fit); });
  })();
</script>
