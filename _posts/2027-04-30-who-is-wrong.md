---
layout: distill
title: "Who's wrong when the model disagrees? Evaluating LLM label sets"
description: Correcting two reference errors raises a fixed prediction's F1 from 0.4 to 0.8 in a constructed tagging example. A broader review then finds a label both sides missed and lowers the score to 0.67. We show how reference errors move the score and which of them a review of disagreements can miss.
date: 2027-04-30
future: true
htmlwidgets: true
hidden: true

authors:
  - name: Anonymous

bibliography: 2027-04-30-who-is-wrong.bib

toc:
  - name: What an overlap score measures
  - name: When valid labels are missing
  - name: Which labels enter the review?
  - name: The problem in practice
  - name: What to do instead

# Display formulas: the template's overflow-x: auto turns a 1-2 px overflow into a vertical scrollbar.
_styles: >
  d-article mjx-container[jax="CHTML"][display="true"] {
    overflow-y: hidden;
    padding-bottom: 4px;
  }
---

When an LLM's labels disagree with a dataset's reference labels, the reference is not always
right.<d-footnote>Image classification shows the same problem. Vasudevan and colleagues reviewed 676
apparent mistakes of a ViT-3B model on ImageNet; roughly 44% involved correct or unclear
predictions, or incorrect or problematic references.<d-cite key="vasudevan2022dough"></d-cite>
Kisel and colleagues' earlier ICLR blog post discusses ImageNet's label and category defects in
detail.<d-cite key="kisel2025flaws"></d-cite></d-footnote>
Nahum and colleagues had two experts re-label the examples on which an LLM ensemble disagreed
with the original label, without showing them either label. Where the ensemble was more than 95%
confident, about two thirds of the disputed original labels were human
errors.<d-cite key="nahum2025better"></d-cite> A score computed against the reference counts every one
of these disagreements as a model error.

Consider a document-tagging task. For each document, a model selects labels from a specified
vocabulary. The annotation policy states which labels apply to the document:

> **Constructed document.** A study examines rehabilitation after knee injury in dogs. A treadmill
> is used to measure walking speed. No cats are included.
>
> **Vocabulary:** {dog, cat, rehabilitation, knee injury, treadmill}
>
> **Policy.** Tag central topics and the studied species.
> Exclude incidental measurement equipment.
>
> **Recorded reference:** {dog, cat}
>
> **Hypothetical LLM prediction:** {dog, rehabilitation, treadmill}

Exact overlap measures agreement with the recorded labels. Deciding which labels are wrong or
missing requires the document and the policy.

## What an overlap score measures

Write $$P$$ for the predicted set and $$R$$ for the recorded reference. Precision is the fraction
of predicted labels in the reference; recall is the fraction of reference labels retrieved. Their
harmonic mean is

$$
F_1(P,R)=\frac{2|P\cap R|}{|P|+|R|}.
$$

Our case has one shared label (dog), three predicted labels and two reference labels. Precision is 1/3,
recall is 1/2 and F1 is 2/5 = 0.4. The evaluator counts rehabilitation and treadmill as false
positives, and cat as a false negative.<d-footnote>These examples use canonical identifiers and
nonempty sets. Map equivalent names to shared identifiers before applying exact-label overlap.
Dataset micro-F1 pools intersection and set-size counts before taking the ratio; example-averaged
F1 averages per-document scores, while macro-F1 commonly averages per-label scores. Declare the
averaging and empty-set conventions.</d-footnote>

Checking the three disputed labels against the document gives three different diagnoses.
Rehabilitation is a central topic missing from the reference. Cat is an incorrect reference
label: cats were not a studied species. Treadmill is a model error: the policy excludes
incidental measurement equipment.

We therefore add rehabilitation to the reference and remove cat from it. Against the revised
reference {dog, rehabilitation}, F1 doubles to 4/5 = 0.8, although the prediction has not changed
and still includes treadmill.

This review of the disagreements could change only the three disputed labels, so it stopped at 0.8.
A broader review checks the document against the whole vocabulary and finds that knee injury, a
central topic of the study, is missing from both sets. Adding it gives the complete set of
valid labels, {dog, rehabilitation, knee injury}, and the unchanged prediction now scores
4/6 ≈ 0.67. Resolving only the
disagreements overstated the score.

## When valid labels are missing

Suppose a synthetic document has 10 valid labels (the complete set), of which only 8 are recorded in
the reference (and none are incorrect). Compare two hypothetical predictions against the
incomplete reference (8 labels) and the complete set (10 labels):

- Predicting all 10 valid labels achieves a complete-set F1 of 1.0, but the 2 unrecorded labels are
  penalized as false positives, which yields a precision of 0.8, a recall of 1.0, and a reference F1
  of 2×8/(10+8)&nbsp;≈&nbsp;0.889.
- Predicting only the 8 recorded labels (an artificial baseline that copies the reference) achieves
  a reference F1 of 1.0, but misses 2 valid labels, which yields a complete-set F1 of
  2×8/(8+10)&nbsp;≈&nbsp;0.889.

Together, these two cases show that when valid labels are missing, reference F1 can either
underestimate (0.889 vs. 1.0) or overestimate (1.0 vs. 0.889) complete-set F1. The prediction from
the constructed case shows both directions. Against the complete set,
{dog, rehabilitation, knee injury}, it scores 0.67. Omitting knee injury, which the model also
missed, raises the score to 0.8; omitting rehabilitation as well, which the model predicted, lowers
it to 0.5.

To model omissions across many documents, suppose each valid label is omitted independently with
probability $$m$$, meaning it appears in the reference with probability $$q=1-m$$ (where $$q>0$$).
Assume the reference contains no incorrect labels, and model predictions do not depend on which
labels were omitted. In a large micro-averaged evaluation, missing labels affect precision and
recall asymmetrically. Measured precision shrinks by a factor of $$q$$ (approaching $$q$$ times
complete-set precision); valid predicted labels that the reference omits are miscounted as false
positives. Measured recall remains unbiased (approaching complete-set recall) because each valid label is
equally likely to be recorded whether or not the model predicted it. As long as the reference is not
empty, the recorded labels are then a random sample of the valid labels, and a model recovers, on
average, the same fraction of the recorded labels as of all valid labels.<d-footnote>Both statements
hold in expectation and in the large-sample limit. The F1 formula below holds only in the limit,
and a single document's scores need not equal these values.</d-footnote>

Estimating an average omission rate $$m$$ is not enough to correct measured precision or recall if
omission probabilities vary by label or document, for instance if rare labels are omitted more
often than common ones.

For a model that predicts the exact set of valid labels (complete-set precision and recall both
equal to 1), reference F1 approaches

$$
\frac{2q}{1+q}=\frac{2(1-m)}{2-m}.
$$

For example, a 20% omission rate $$(m=0.2)$$ gives a limit of 0.889, and a 40% omission rate
$$(m=0.4)$$ drops it to 0.75. Explore these values in Figure 1 by removing reference labels and
switching between predicting all ten valid labels and copying only the recorded reference. When all
ten are predicted, reference F1 falls as labels are removed while complete-set F1 stays at 1;
copying the reference swaps the two scores.

<iframe src="{{ '/assets/html/2027-04-30-who-is-wrong/reference_gaps.html' | relative_url }}" title="Figure 1: explore a synthetic ten-label reference with missing labels" width="100%" height="760" loading="lazy" style="border: 0;"></iframe>

<details>
<summary>Static version of Figure 1</summary>

{% include figure.liquid path="assets/img/2027-04-30-who-is-wrong/fig_1a_perfect_labeller.png" class="img-fluid" alt="Synthetic illustration: F1 for a prediction containing exactly the valid labels falls as reference omissions increase; copying the recorded reference scores 1 by construction." %}

<div class="caption">Figure 1, static fallback. A prediction containing exactly the valid labels loses
reference F1 as valid labels are omitted. The reference copier scores 1 by construction and
assumes access to the recorded labels. These curves illustrate the stated omission model,
not measurements of a real system.</div>

</details>


The uniform omission model gives every valid label the same probability of being recorded, the
assumption Elkan and Noto make for positive examples in positive-unlabeled
learning.<d-cite key="elkan2008positive"></d-cite> Jain, Prabhu and Varma's propensity-scored
evaluation lets that probability vary by label, as when rare labels are omitted more
often.<d-cite key="jain2016losses"></d-cite> Schultheis and colleagues examine the assumptions and
costs of such corrections,<d-cite key="schultheis2022propensities,schultheis2025unbiased"></d-cite>
and Zhang and colleagues address missing labels when models generate label sets from an open
vocabulary.<d-cite key="zhang2025lazy"></d-cite>

## Which labels enter the review?

With the original reference {dog, cat}, a review limited to disagreements with the prediction
presents rehabilitation, treadmill and cat. It never
revisits dog, which both sets contain, or searches for a central topic that neither set lists,
such as knee injury.

Showing reviewers a model's labels first can influence their judgment.<d-footnote>Schroeder, Roy and Kabbara report
that GPT-4's average weighted F1 increased by 0.32 to 0.79 against GPT-assisted human annotations.
This concerns 200 NYC-corpus quotations, with a label included when at least three of five
annotators selected it; the references differ across assistance
conditions.<d-cite key="schroeder2025loop"></d-cite> Hosking and colleagues also show that
assertiveness can influence human judgments of factual
errors.<d-cite key="hosking2024feedback"></d-cite></d-footnote> A careful review of
the disagreements therefore collects the reviewers' own labels before showing either set, then
resolves each disputed label with its source (model or reference) hidden where feasible. These
steps reduce anchoring but do not widen the review. It still changes only the disputed labels,
so knee injury stays missing even if a reviewer's own labels include it.

To find shared mistakes and shared omissions, a review must also inspect agreements and search for
labels absent from both sets. Nahum and colleagues' expert review, described in the opening, kept
the original label wherever the ensemble agreed with it, so any error the ensemble shared with the
original labels stayed in the revised labels.<d-footnote>Their evaluation set had 160 examples from
each of four binary factual-consistency datasets in the TRUE benchmark. The two experts, both
authors of that paper, labeled each disagreement independently. Because the labels are binary,
this example concerns unchecked agreements, not missing
labels.<d-cite key="nahum2025better"></d-cite> Pooled relevance judgments in information retrieval
show the omission case: Büttcher and colleagues study judgments formed from participating
systems' results, which can leave relevant documents outside the pool
unjudged.<d-cite key="buttcher2007judgements"></d-cite></d-footnote>

For fixed nonempty predictions, reference F1 cannot decrease if reference edits only add accepted
labels already predicted or remove invalid labels the model omitted.<d-footnote>With
predictions fixed, write k for the number of predicted labels, n for the number of reference labels
and t for their overlap. Adding to the reference a previously unrecorded label already predicted by
the model changes F1 by 2(k+n-t)/[(k+n)(k+n+1)]. Removing an unpredicted reference label changes it
by 2t/[(k+n)(k+n-1)]. Both are nonnegative under the stated conditions. The same holds for micro-F1,
example-averaged F1 and macro-F1 over a fixed label list, but not necessarily for support-weighted F1
or for macro-F1 over only the labels the reference contains.</d-footnote> Those are the
only edits a review of disagreements can make, so it can raise the score or leave it unchanged but
never lower it. Diagnostic-test research calls such a review discrepant analysis. Even with a
perfect resolver, it overstates a new test's sensitivity and specificity, because errors the test
and the reference share are never re-checked.<d-cite key="miller1998discrepant"></d-cite>
Correcting such shared errors, a valid label both sets miss or an incorrect label both contain, can
lower F1 but never raise it. So when every disputed label is resolved correctly, the score after a
review of disagreements is an upper bound on the score against the complete set, as 0.8 was for
0.67 in the case.

## The problem in practice

SemEval 2025's LLMs4Subjects task, an evaluation of library subject tagging, shows reference
omissions, limited review coverage and the role of the annotation policy. Librarians reviewed the
top 20 suggestions of nearly every team for 122 selected records and accepted as correct some
subjects absent from the reference. Recall was then
computed against the reference plus every suggestion judged
correct.<d-cite key="dsouza2025subjects,suominen2025annif"></d-cite> Like a review of
disagreements, this review could judge only subjects that the reviewed systems had suggested, so a
valid subject missing from the reference and from every reviewed top-20 list could not count.

The librarians marked suggestions Y (correct), I (technically correct but irrelevant), or incorrect.
P@5 is the fraction of a system's top five suggestions that the librarians accepted; unlike our
reference F1, it uses their judgments, not the reference. Table 4 of the task overview
paper<d-cite key="dsouza2025subjects"></d-cite> reports it twice from the same judgments, first
accepting Y and I, then only Y:

| System | P@5 (Y and I) | P@5 (Y only) |
|---|---:|---:|
| Annif | 0.66 | 0.46 |
| DNB-AI | 0.74 | 0.53 |

Annif chose subjects with traditional extreme multi-label classifiers and used LLMs only to translate
the data and generate extra training examples; DNB-AI prompted an ensemble of LLMs for keywords and
mapped them to the task's subject vocabulary.<d-cite key="suominen2025annif,kluge2025dnb"></d-cite>
For both systems, about a fifth of the top five suggestions were judged technically correct but
irrelevant, so the acceptance rule alone moves P@5 by 20 and 21 percentage points. Whether such
subjects should count is a question for the annotation policy, not the metric.

## What to do instead

Before changing the evaluation, check every label in the prediction or the reference against the
document and the policy, including the labels both share, and search for valid labels both miss.
Each kind of finding needs its own evidence and response:

| Possible finding | Evidence needed | Response |
|---|---|---|
| Predicted label that violates the policy | The document and the policy | Count it as a model error and explain the violation |
| Valid label absent from the reference | Independent check that the proposed addition satisfies the policy | Add it to the reference |
| Reference label that violates the policy | The document and the policy | Remove or correct it in the reference |
| Defensible alternative labels | Independent interpretations and the reasons for them | Keep each acceptable alternative as a separate reference set, or clarify ambiguous instructions, such as the acceptance rule |

Some disagreements reflect defensible interpretations. Ask for reasons and record unresolved
disagreements.<d-cite key="plank2022variation,uma2021disagreement"></d-cite><d-footnote>VariErr
separates annotation errors from legitimate variation in natural-language inference: annotators
first give labels with explanations, then judge anonymized label-explanation pairs, including
their own earlier ones.<d-cite key="webergenzel2024varierr"></d-cite> Where interpretations
legitimately differ, a task may need several acceptable sets, a distribution over labels, or each
annotator's own labels; Rizzi and colleagues distinguish aggregate distributions from
annotator-specific judgments.<d-cite key="rizzi2026disagreement"></d-cite></d-footnote>

To review a reference:

1. **State the vocabulary and policy.** Specify which topics count as central, which mentions to
   exclude, and whether technically correct but irrelevant labels are accepted. Clarify ambiguous
   instructions before rescoring.
2. **Review each selected document in full.** Collect the reviewers' own labels before showing
   either set. Then, with each label's source (model or reference) hidden where feasible,
   adjudicate every label in both sets, including the labels they share, and add valid labels that
   neither set lists.
3. **Sample documents at random to estimate rates.** A selected case supports diagnosis, not a
   rate. To estimate a rate, such as the share of documents whose reference misses a valid label,
   review a random sample of documents in full, including documents where the prediction matches
   the reference exactly.<d-footnote>For a label-level rate, such as the share of valid labels the
   reference omits, treat documents, not labels, as the sampled units. For an average over
   documents, such as example-averaged F1 against the corrected references, stratified
   prediction-powered inference can sample within strata and use every document's score against
   the recorded reference to narrow the confidence interval for that
   average.<d-cite key="fisch2024stratified"></d-cite></d-footnote>
4. **Report the original and corrected scores.** Identify the reference version, how documents
   were selected, which labels reviewers could change, and unresolved judgments.

In the constructed case, this process adds rehabilitation and knee injury to the reference,
removes cat from it and keeps treadmill as a model error, so F1 moves from 0.4 to 0.67. A review of
the disagreements alone would have reported 0.8. The two corrected scores differ only in which
labels the reviewers were allowed to change, so report that with any corrected score.
