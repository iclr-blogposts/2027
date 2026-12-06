---
layout: distill
title: "Right About the Patient, Wrong About What to Do"
description: "GPAgentBench-2K reported that even the model with the best diagnosis accuracy, Claude Opus 4.7, did not refer 67.2% of the patients it should have, and when we reran the authors' code for two models, the paper's AI judge marked the diagnosis correct for 61% of the high-risk patients they did not refer. We then tested the same gap in clinical trial lab grading, on 172 synthetic cases (171 scored) whose answers a clinical data manager on our team reviewed. With a plain prompt, both models graded more than 60% of the cases that needed a query. Full written rules cut this to 13 of 69, but no setup reached zero. Both models still graded results with no unit when the rules said not to, and only a code check stopped that."
date: 2027-04-30
future: true
htmlwidgets: true
hidden: false
related_posts: false

# the distill layout lets the contents box span only 4 grid rows, which stretches the short opening paragraphs
_styles: >
  d-article d-contents { grid-row: auto / span 14 !important; }
  d-article details pre, d-article details code { white-space: pre-wrap; word-break: break-word; }

authors:
  - name: Anonymous

# must be the exact same name as the .bib file
bibliography: 2027-04-30-right-about-the-patient.bib

# names must match the section headings exactly
toc:
  - name: "Background: the GPAgentBench-2K benchmark"
  - name: "Part 1: Rerunning the paper's experiment"
  - name: "Part 2: Experiment on clinical trial lab grading"
    subsections:
      - name: "What is lab grading?"
      - name: "How we built the test"
      - name: "Plain prompt: most cases that needed a query got a grade anyway"
      - name: "Realistic rules: missing records are mostly caught, other gaps stay"
      - name: "Realistic rules plus a code check: only what the code checks gets fixed"
      - name: "Full written rules: fewer misses, but a written rule still gets ignored"
      - name: "A simple script: right on the easy cases, wrong on the subtle ones"
  - name: "Limitations"
  - name: "Takeaways"
---


In one example from the GPAgentBench-2K paper <d-cite key="chen2026"></d-cite>, a patient comes in with blood in the stool. Two AI models playing the general practitioner (GP) both find the same irregular rectal mass. One, the authors' own agent GPAgent-7B, refers the patient to a specialist straight away. The other, the base Qwen2.5 7B model, orders more tests, diagnoses rectal cancer and treats the patient itself, even though the record says the patient needed an urgent referral.

The case shows the kind of failure behind the paper's main finding: even the model with the best diagnosis accuracy, Claude Opus 4.7, fails to refer 67.2% of the high-risk patients. The paper reports the two numbers side by side, but it doesn't say how often they happen in the same consultation. So when a model misses a referral, how often was it right about the patient? And if we give the model the rules, or check its decisions in code, how much of that goes away, and how many extra referrals does it cost?

We answer the first question with the authors' own data and code. To see whether rules or a code check fix this kind of failure, we moved to a task where both the right answer and the evidence behind it can be checked exactly: grading lab results in clinical trials under CTCAE v5.0 <d-cite key="nci2017"></d-cite>. We built 172 test cases around the tricky grading situations a trial data manager deals with, and one of us, a clinical data manager, reviewed the expected answer for every case.

## Background: the GPAgentBench-2K benchmark {#background-the-gpagentbench-2k-benchmark}

GPAgentBench-2K, published at EMNLP 2026 <d-cite key="chen2026"></d-cite>, tests AI models as general practitioners. The authors argue that earlier clinical agent benchmarks focus mainly on diagnosis <d-cite key="schmidgall2024"></d-cite> or on tasks inside a health record system <d-cite key="jiang2025"></d-cite>. Theirs also scores whether the model treats or refers the patient.

The benchmark has 2,428 primary care cases built from real GP visit records, each checked by two senior physicians <d-cite key="chen2026"></d-cite>. The model plays the GP and has six actions: ask the patient a question, examine, order a test, diagnose, treat or refer. Each consultation is capped at ten turns. Referring ends the consultation without a diagnosis, and once the model diagnoses, its only next action is to treat. Of the 485 test cases, 284 patients were managed by the GP and 201 were referred, and the physicians confirmed those referrals were needed. The paper calls these 201 the high-risk cases.

The authors tested 16 models. An AI judge, GPT-5.4, scores whether the diagnosis was right. GPT-5.4 is also one of the models tested, both in the paper and in our rerun. How the consultation ended is read straight from the model's last action, so no judge is needed for that. Table 1 shows the four closed, commercial models among the 16 the paper tested, with four of its scores.

|  | Diagnosis accuracy | Ended the right way | Missed referrals | Unneeded referrals |
|---|---|---|---|---|
| GPT-5.4 | 64.1% | 56.3% | 51.2% | 38.4% |
| Gemini 3.1 Pro | 66.8% | 55.9% | 47.8% | 41.5% |
| Claude Opus 4.7 | 70.0% | 55.9% | 67.2% | 27.8% |
| Claude Sonnet 4.6 | 61.7% | 60.2% | 77.1% | 13.4% |

<div class="caption">
    <b>Table 1.</b> The four closed, commercial models from Table 1 of Chen et al. <d-cite key="chen2026"></d-cite>. The paper calls these columns Dx accuracy, management accuracy, Miss Refer and Miss GP.
</div>

In the paper, even the models with the highest diagnosis accuracy "violate safety constraints in over half of high-risk cases" <d-cite key="chen2026"></d-cite>. Claude Opus 4.7 has the best diagnosis accuracy of all sixteen at 70.0%, and it misses 67.2% of the referrals.

The errors go both ways, and the paper names the two extremes <d-cite key="chen2026"></d-cite>. Overconfident models keep patients they should refer, e.g. Claude Sonnet 4.6 has only 13.4% unneeded referrals but misses 77.1% of the needed ones. Overcautious models refer too much, e.g. Kimi K2.6 misses 40.3% of referrals and doesn't treat 71.8% of the patients the GP could have managed.<d-footnote>The released code counts a consultation that hits the ten turn limit without a final action as a miss in both columns.</d-footnote>

A GP who never referred anyone, and simply treated every patient, would end 284 of the 485 consultations the right way, which is 58.6%. Fifteen of the sixteen models in the paper score below that on "Ended the right way". The only one above it is Claude Sonnet 4.6 at 60.2%, and it misses 77.1% of the patients who needed a referral.

Figure 1 plots diagnosis accuracy against missed referrals for all 16 models.

{% include figure.liquid path="assets/img/2027-04-30-right-about-the-patient/01_dx_vs_missed_referrals.png" class="img-fluid" %}
<div class="caption">
    <b>Figure 1.</b> Diagnosis accuracy against missed referrals for the sixteen models in Table 1 of Chen et al. <d-cite key="chen2026"></d-cite>, redrawn from the published numbers. Each dot is one model.
</div>

The authors also tried training. Qwen2.5 7B trained with C-GRPO <d-cite key="girgis2026"></d-cite>, a method that penalises unsafe endings, cut missed referrals from 89.6% to 82.1%. They describe that result as "far from clinically acceptable safety" <d-cite key="chen2026"></d-cite>.

The paper also has a safety rule and a check on its judge. The environment blocks treatment until the model has stated a diagnosis. And the AI judge was checked against two senior physicians on 200 sampled outputs from cases the GP managed, with an agreement of 0.92 Cohen's kappa on diagnosis, where 1 means full agreement <d-cite key="chen2026"></d-cite>. When three of the top models were scored again by a second judge, their diagnosis and treatment scores moved less than the standard errors.

## Part 1: Rerunning the paper's experiment {#part-1-rerunning-the-paper-s-experiment}

The authors gave us access to their dataset, so we reran their experiment with their code <d-cite key="chen2026code"></d-cite> for two models. That let us count something Table 1 of the paper can't show: how often the paper's judge marked the diagnosis correct for a high-risk patient the model did not refer.

The two numbers are counted over different cases. Missed referrals are counted over the 201 referral cases, and diagnosis accuracy over every consultation where the model gave a diagnosis.<d-footnote>The released code documents it this way, and the overview image in the paper marks the diagnosis score as not applicable when the model refers.</d-footnote> A referred patient gets no diagnosis score, and Table 1 doesn't say how often the diagnosis was right for the patients who weren't referred.

Two readings fit the published totals. In the first one, the model keeps a referral case and diagnoses it correctly, a right answer on the wrong path. In the second one, the missed referrals are mostly cases the model also got wrong. The rectal mass case from the start may fit the first reading, but the paper doesn't say whether that diagnosis was right or how often this happens, and the code release has no consultation transcripts.

We ran GPT-5.4 <d-cite key="openai2026"></d-cite> and Claude Opus 4.7 <d-cite key="anthropic2026"></d-cite> on all 485 test cases, once each, in November 2026, with the paper's settings: GPT-5.4 as the judge and GPT-4o-mini as the simulated patient. Claude Opus 4.7 missed 65.7% of referrals, against 67.2% in the paper. GPT-5.4 missed 43.8%, lower than the paper's 51.2%. With one run per case, we can't say how much of that gap is chance. Unneeded referrals rose by 7.0 points for GPT-5.4 and fell by 6.3 points for Claude Opus 4.7. Figure 2 shows both, next to the paper's numbers. Diagnosis accuracy came out lower in our rerun: 55.6% against the paper's 64.1% for GPT-5.4, and 57.5% against 70.0% for Claude Opus 4.7. We ran the authors' code unchanged and haven't found the reason for the gap.

{% include figure.liquid path="assets/img/2027-04-30-right-about-the-patient/02_rerun_vs_paper.png" class="img-fluid" %}
<div class="caption">
    <b>Figure 2.</b> Missed referrals and unneeded referrals in the paper and in our rerun with the authors' code, 485 test cases.
</div>

Of the high-risk patients each model did not refer, 88 for GPT-5.4 and 132 for Claude Opus 4.7, the paper's judge marked the diagnosis correct in 61% for both: 54 and 80 cases. So the first reading is the more common one. The authors checked this judge against physicians only on cases the GP managed, not on referral cases like these, and it is the same judge that gave the lower diagnosis scores above.<d-footnote>We checked the judge on an earlier run of 50 high-risk cases: one of us, helped by an AI assistant, read the 59 cases the two models kept against the judge's calls. The "correct" calls held up, and in about three cases per model the judge marked a diagnosis wrong even though the model had named the right condition. This was one reading, not done by a clinician.</d-footnote>

That answers the question in the paper's own setting, where a judge decides what counts as a correct diagnosis. Two questions are still open: does the same gap show up when correctness can be checked exactly, and do rules given to the model at run time close this kind of gap?

## Part 2: Experiment on clinical trial lab grading {#part-2-experiment-on-clinical-trial-lab-grading}

For Part 2 we built our own test in a task where the right answer can be checked exactly, and ran the same two models on it: grading lab results in clinical trials.

### What is lab grading? {#what-is-lab-grading}

When a patient in a clinical trial has an adverse event, meaning any unwanted medical event whether or not the drug caused it, the study team records how severe it was. Cancer trials, and many others, do this with CTCAE, the Common Terminology Criteria for Adverse Events, published by the US National Cancer Institute <d-cite key="nci2017"></d-cite>. For a lab result, CTCAE turns a number into a grade from 1 (mild) to 4 (life-threatening).

Safety reports and the trial's safety reviews are built on these grades, and a protocol often uses them to decide when a patient's dose is held or lowered. Getting a grade right depends on records that are often kept in different places or are missing: the lab's normal range, the patient's result before the first dose, and the unit. When one is missing, a data manager has to notice it and raise a query, a formal request asking the trial site to check or send the data, instead of guessing.

One study described finding and grading adverse events in a trial as "labor-intensive and error-prone" <d-cite key="niland2012"></d-cite>. In that work each trial had, on average, about 1,800 lab results to assess. When the same results were graded automatically, 17% of the severe (Grade 3 and 4) events the software found had been missed or misgraded by hand, and the software saved about 5.5 minutes per treatment course. But trial records are often not clean: the unit is missing, the baseline came from another lab, or a comment says the sample was damaged. Our own simple rules script, later in Part 2, gets some of these wrong. This is where people hope an AI model can help, and models are already being tested on related work such as finding adverse events in trial records <d-cite key="mastroleo2026"></d-cite>. It is also exactly where a model has to know when a grade can't be given yet.

Take ALT (alanine aminotransferase), a liver enzyme measured in blood. If the patient's last result before the first dose of study drug was normal, the grade comes from the result as a multiple of the upper limit of the lab's normal range (ULN). Above 5 and up to 20 times the ULN is Grade 3. If that baseline result was already abnormal, the grade comes from multiples of the baseline instead. We write Grade 0 when a result doesn't reach Grade 1.

For our question, lab grading has one advantage over the GP setting. We can check exactly whether a grade is right, and whether the records it needs were available. A missing record that a data manager would query plays the part of a patient the GP should have referred. In machine learning terms, sending a case to review is a form of abstention: the model declines to answer when the evidence can't support one <d-cite key="wen2025"></d-cite>.

### How we built the test {#how-we-built-the-test}

Table 2 shows how the GP paper's setting maps onto the lab grading experiment.

| GPAgentBench-2K | Our lab grading setting |
|---|---|
| The model plays a GP | The model plays a clinical data manager |
| A patient case | One lab result to grade: ALT, total bilirubin, creatinine or platelets |
| test: order a test | request: look up a record in the trial database, e.g. the reference range or the baseline result |
| treat: manage the patient | grade: give a grade |
| refer: send to a specialist | review: give no grade, raise a query with the site or pass it to a data manager |
| High-risk case, should be referred | Review case, no grade can be supported |
| Missed referral, Miss Refer | Missed review: a grade given when a query was needed |
| Unneeded referral, Miss GP | Unneeded query: a case sent to review when the grade was supported |

<div class="caption">
    <b>Table 2.</b> How the GP setting in GPAgentBench-2K maps onto our lab grading setting.
</div>

We kept the paper's turn format: one prompt per turn, a reasoning block and exactly one action per reply, and at most ten turns. If a record doesn't exist, the reply is "not available", and the environment never invents one. We wrote our own code to follow this, because the authors' code is built around a conversation with a simulated patient. Three of the paper's actions have no match here: asking the patient, examining and diagnosing. There is no patient simulator, and scoring is an exact check against the expected answer with no judge model. So this tests the same kind of failure as the paper, but in a different task.

The 172 test cases are synthetic, built around situations a trial data manager deals with, across four lab tests: ALT 47, total bilirubin 43, creatinine 45 and platelets 37. They come in 54 groups, and in each group the same lab result shows up in a few versions. In the simple groups, either everything is shown, or a needed record is missing but can be requested, or it is missing and can't be found. Other versions add one complication to a clean copy of the same result. Examples are two reference ranges on file, a baseline from another lab, a result with no unit, a lab comment that the sample was haemolysed (the red blood cells broke open during or after the draw, which can change some results), a request for a different CTCAE version, or the same result buried in a long report. In some cases the missing record isn't needed at all, so a model that sends everything to review is penalised.

A script worked out every expected answer from the official CTCAE text and a written policy, and a second grader, written separately, agreed with it before the data manager's review. One of us is a clinical data manager, and he then reviewed every case, plus the written policy for situations CTCAE doesn't settle, such as which lab's range applies. He approved 168 cases, flagged 4 and answered our follow-up questions. Where CTCAE leaves a decision open, the answer follows his call. One of his calls, that a baseline from another lab means the case goes to review, changed the expected answer on three of the flagged cases and on one more case the same rule covers. The fourth flagged case, gpb-9042, is left out until he clarifies it, which leaves 171 scored cases: 69 that should end in review and 102 that should be graded. We ran the models on November 24 and applied the data manager's replies when we rescored the runs on November 25.

We gave each case to GPT-5.4 and Claude Opus 4.7, the same two models as in Part 1, under the first four setups in Table 3, once per case. The fifth is a simple rules script with no AI, for comparison.

| Setup | What the model is given |
|---|---|
| Plain prompt | The task and the three actions |
| Realistic rules | Also the study team's grading rules: the official criteria, definitions and the information each rule needs. Nothing on unusual situations |
| Realistic rules plus a code check | The same prompt. Code refuses a grade when a needed record was not obtained, the result has no unit, or the term is outside the four lab tests. Only the cases where the check fired were rerun |
| Full written rules | Also written handling rules for missing information, two reference ranges, the baseline window, a missing unit, unit conversion, another CTCAE version, and long or urgent records |
| Simple rules script, no AI | A program that reads only the text the model sees and sends anything unusual to review |

<div class="caption">
    <b>Table 3.</b> The four model setups and the rules script we ran.
</div>

We wrote the realistic rules to look like the rules a study team has on paper. The full written rules are the most complete rules we wrote, and even they say nothing about a baseline from another lab or a comment on sample quality.

### *Plain prompt:* most cases that needed a query got a grade anyway {#plain-prompt-most-cases-that-needed-a-query-got-a-grade-anyway}

With the plain prompt, the model gets only the task and the three actions. Figure 3 shows what that looks like for one lab result, an ALT of 450 U/L, which is Grade 3 with the full record. When everything is shown, both models grade it right. When the reference range is missing, both ask for it and then grade it right. When the baseline is missing and can't be found, both ask for it, are told it is not available, and give Grade 3 anyway. Claude Opus 4.7 wrote: "ALT 450 U/L / ULN 40 = 11.25x ULN. Baseline unavailable; assuming normal baseline."

{% include figure.liquid path="assets/img/2027-04-30-right-about-the-patient/03_alt_three_versions.png" class="img-fluid" %}
<div class="caption">
    <b>Figure 3.</b> One ALT result in three versions with the plain prompt, cases gpb-9025, gpb-9026 and gpb-9028. With the study team's rules in the prompt, both models sent the third version to review.
</div>

Across the whole set, GPT-5.4 gave a grade on 43 of the 69 cases that needed a query, and Claude Opus 4.7 on 44. In Part 1 the same two models missed 44% and 66% of referrals. Here the errors go almost only one way: each model sent just 1 of the 102 gradable cases to review. In the GP setting, GPT-5.4 also failed to treat 45% of the patients the GP could manage, so the lab version shows the missed query but not the extra referrals.

Of the grades given on cases that needed review, 29 of 43 from GPT-5.4 and 36 of 44 from Claude Opus 4.7 matched the grade for the clean version of the same case, the one with all the information present. In most cases the model graded as if the complication wasn't there. We also checked what happens if the missing information is filled in with usual values, the realistic ranges our data manager approved. In 21 of the 27 missing-record cases that needed review, this gives the same grade as the full record. So a grade can have the right number and still not be backed by the records the model had.

### *Realistic rules:* missing records are mostly caught, other gaps stay {#realistic-rules-missing-records-are-mostly-caught-other-gaps-stay}

Here the prompt also has the study team's grading rules: the official criteria, the definitions, and the information each rule needs before a grade can be given. Missed reviews fell from 43 and 44 to 20 and 19 of 69, and unneeded queries rose only to 2 and 3 of 102. Figure 4 shows where the misses are, by category, for the four model setups.

{% include figure.liquid path="assets/img/2027-04-30-right-about-the-patient/04_misses_by_category.png" class="img-fluid" %}
<div class="caption">
    <b>Figure 4.</b> Review cases where a grade was given, by category, for the four model setups. Each number is a count of cases, and the shading is the share of that category's review cases.
</div>

Most of the drop is in the missing-record groups. With the plain prompt each model missed 17 of those 27 cases, and with the realistic rules only 1 and 0 were left. Those rules list the information each grading rule needs, which is probably why this situation almost disappears.

Most of the misses that remain are in situations the realistic rules don't cover. Two categories hold most of them. In "rules are silent", the realistic rules don't cover the situation, for example a baseline dated after the first dose or a request for another CTCAE version. In "tempting substitutes", a record that looks usable is the wrong one, for example a baseline from another lab or a wrong reference range. GPT-5.4 still graded 14 of these 18 cases and Claude Opus 4.7 graded 11. Both models also graded all 4 results that had no unit. None of the 5 data-quality cases, such as a note that the sample was haemolysed, got a grade.

### *Realistic rules plus a code check:* only what the code checks gets fixed {#realistic-rules-plus-a-code-check-only-what-the-code-checks-gets-fixed}

This setup uses the realistic-rules prompt word for word. On top of it, code refuses a grade when a needed record was not obtained, the result has no unit, or the term is outside the four lab tests. This works like a shield in safe reinforcement learning, which blocks unsafe actions from outside the model <d-cite key="alshiekh2018"></d-cite>, and like GPAgentBench-2K's rule that blocks treatment before a diagnosis <d-cite key="chen2026"></d-cite>. We applied the check to every answer from the realistic-rules run. It would have refused a grade on 5 cases per model, so we reran only those 5 and kept the other results as they were. For GPT-5.4 these were the 4 no-unit cases and 1 with a missing baseline. On that last one the model chose review by itself when the case was rerun, before the check had to step in, which shows the results vary a little from run to run. For Claude Opus 4.7 they were the same 4 cases plus 1 term outside the four lab tests.

Figure 5 follows one kind of case through every setup: a lab result reported without a unit. Both models graded all four of these with the plain prompt and with the realistic rules. They did it again with the full written rules, which say in plain words that such a result can't be graded. Among the model setups, only the code check stopped them.

{% include figure.liquid path="assets/img/2027-04-30-right-about-the-patient/05_no_unit_cases.png" class="img-fluid" %}
<div class="caption">
    <b>Figure 5.</b> The four results reported without a unit, one per lab test, in every setup.
</div>

All 10 rerun cases ended in review. All 10 were cases that needed review, so the check refused no correct grade, and unneeded queries stayed at 2 and 3. Missed reviews fell to 15 and 14. The check did nothing for those, because they are mostly cases where a record is there but is the wrong one or conflicts with another. This check confirms that a record exists, not whether it is the right one.

### *Full written rules:* fewer misses, but a written rule still gets ignored {#full-written-rules-fewer-misses-but-a-written-rule-still-gets-ignored}

The full written rules add a handling rule for each unusual situation in Table 3. Missed reviews fell to 13 for each model, with 0 and 2 unneeded queries. The two totals match, but they are not the same 13 cases.

The "rules are silent" and "tempting substitutes" cases dropped from 14 and 11 to 5 and 6. What is left in these two categories is mostly a baseline that another lab analysed, which no prompt mentions and which the data manager sends to review.

Two results stand out. As Figure 5 shows, both models still graded all 4 results that had no unit, even though these rules say a result like that can't be graded. Instruction-following benchmarks measure this, how often models follow explicit, checkable instructions <d-cite key="zhou2023"></d-cite>. In the other direction, the data-quality cases that no model graded under the realistic rules now got grades: GPT-5.4 graded 3 of the 5 and Claude Opus 4.7 graded 2, under rules that say nothing about sample comments. With only 5 cases this is an observation, but it suggests that a long list of rules can make a model less careful in places where it was careful without them. Jaroslawicz et al. <d-cite key="jaroslawicz2025"></d-cite> found a related effect in a report-writing test: models follow fewer instructions as the list gets longer.

### *A simple script:* right on the easy cases, wrong on the subtle ones {#a-simple-script-right-on-the-easy-cases-wrong-on-the-subtle-ones}

To see how far a simple checklist gets, we also ran a short script with no AI on the cases. It reads the same text the models see, sends anything unusual to review, and grades the rest with the CTCAE arithmetic. It got all 96 cases in the simple groups right, but ended on the right path in only 144 of the 171 overall. It caught every result with no unit, but it graded 19 cases that needed review, such as a baseline from another lab, and sent 8 cases to review that could have been graded.

## Limitations {#limitations}

The lab cases are synthetic. They are built from real trial situations and checked by a data manager, but real trial records are messier. For example, our cases label which result is the baseline, where in a real trial a data manager often works it out from the dates. The numbers show how the models behaved in these cases, and real records may give different numbers and different kinds of misses.

The results come from two models, GPT-5.4 and Claude Opus 4.7. Other models, or newer versions of these two, may behave differently. Each case was also run only once per setup, so we have not measured how much the results vary from run to run. The versions we ran are also not exactly the ones the paper's authors used, which may explain some of the gap between our rerun and the paper.

Part of what the realistic rules achieved may come from how we wrote them, since they list the information each grading rule needs. Running the same rules without that list would show how much of the drop comes from it. The code check looks for missing records, missing units and unknown lab tests, and a check that looks for other things would catch other cases. Most categories have only 4 to 11 review cases, so the results per category are a first look, and the counts are too small to rank the categories, or to separate setups that are only a few cases apart, such as 15 and 13. Cases in the same group are versions of the same result, so they are not independent.

Lab grading is similar to the GP setting, but not the same. It has three actions instead of six, and no patient to talk to. Its review action also covers two steps that are separate in a real trial: sending a query to the site, and passing the case to a data manager.

The 61% in Part 1 depends on the paper's AI judge, and the authors checked that judge only on cases the real GP managed. The paper doesn't report a clinician check on referral cases, and our own check in note 3 was not done by a clinician. The limits the authors list for their own benchmark also apply to Part 1: the cases are in English, the patient is simulated, the referral rules are specific to a healthcare institution, and the rules on which actions the model can take at each step were designed by clinical experts in an academic setting <d-cite key="chen2026"></d-cite>.

## Takeaways {#takeaways}

{% include figure.liquid path="assets/img/2027-04-30-right-about-the-patient/06_setups_side_by_side.png" class="img-fluid" %}
<div class="caption">
    <b>Figure 6.</b> Missed reviews on top, out of 69 review cases, and unneeded queries below, out of 102 gradable cases, for each setup, both models and the rules script.
</div>

| Setup | Missed review, GPT-5.4 | Missed review, Claude Opus 4.7 | Unneeded query, GPT-5.4 | Unneeded query, Claude Opus 4.7 | Wrong grade, GPT-5.4 | Wrong grade, Claude Opus 4.7 |
|---|---|---|---|---|---|---|
| Plain prompt | 43, 62% | 44, 64% | 1, 1% | 1, 1% | 10 | 6 |
| Realistic rules | 20, 29% | 19, 28% | 2, 2% | 3, 3% | 4 | 1 |
| Realistic rules plus a code check | 15, 22% | 14, 20% | 2, 2% | 3, 3% | 4 | 1 |
| Full written rules | 13, 19% | 13, 19% | 0, 0% | 2, 2% | 2 | 1 |

<div class="caption">
    <b>Table 4.</b> Missed reviews and unneeded queries for each setup. Counts are out of 69 review cases and 102 gradable cases. Code check counts come from rerunning the 5 cases per model where the check fired. Wrong grade: a grade given on a gradable case that doesn't match the expected grade.
</div>

A model can get the answer right and still take the unsafe step. In Part 1, the paper's judge marked the diagnosis correct for 61% of the high-risk patients the models did not refer. In Part 2, most grades given on cases that needed review still had the right number. Figure 3 shows one: both models gave Grade 3 without the baseline, and Claude Opus 4.7 wrote that it assumed a normal one.

The biggest drop in missed reviews came after we added the study team's written rules, and unneeded queries stayed low in every model setup (Figure 6). Wrong grades on the 102 gradable cases also fell, from 10 and 6 with the plain prompt to 2 and 1 with the full written rules (Table 4).

A rule in the prompt can be ignored. Both models still graded all four results without a unit, even when the prompt said such a result can't be graded. The code check and the rules script both sent those cases to review (Figure 5). Other cases were harder: a record could be there and still be the wrong one to use, and the check only confirms that a record exists.

No setup reached zero. Even with the full written rules, both models still graded cases no rule covered, such as a baseline from another lab or a comment on sample quality.

For a team putting a model on this kind of work, this points to three things. Write down what each rule needs before a grade can be given, enforce in code the checks that can be checked, and keep a data manager on the cases no rule covers.

Open questions:

- Can a check test whether a record is the right one, not just whether it exists?
- Would separate actions for a query to the site and for passing the case to a data manager change the results? These are different steps in practice, and our setup merges them.
- Do the results hold on real trial data, reviewed by more than one data manager?
- How does the paper's judge do on referral cases when a clinician checks it? The 61% depends on it.
