---
layout: distill
title: AI Coding Benchmarks Need a Nutrition Label
description: Recently, many new AI coding benchmarks often highlight that older benchmarks are not good measures for evaluating frontier coding capabilities. But, many of these new benchmarks are kept private and no one can see what the benchmarks contain. We argue that each coding benchmark should have a nutrition label, which captures its task mix, verifier, and protocol used for evaluation.
date: 2027-04-30
future: true
htmlwidgets: true

# Anonymize when submitting
authors:
  - name: Anonymous

# must be the exact same name as your blogpost
bibliography: 2027-04-30-nutrition-label.bib

# Add a table of contents to your post.
#   - make sure that TOC names match the actual section names
#     for hyperlinks within the post to work correctly.
toc:
  - name: How We Got Here
  - name: Hard on Purpose and Harder to See Into
  - name: 70% vs 6%?
  - name: The Audits Disagree
  - name: What Changed After Launch
  - name: What Each Benchmark Discloses
  - name: The Nutrition Label
  - name: Precedents and Objections
  - name: Private Tasks, Public Labels
---

The release posts for new AI coding benchmarks often highlight that older benchmarks are not good measures for evaluating frontier coding capabilities because they test the wrong mix of tasks<d-cite key="jain2026cursorbench,chen2026kirobench"></d-cite>. But many new benchmarks are increasingly kept private. Cognition built FrontierCode but kept it private<d-cite key="lu2026frontiercode"></d-cite>. Similarly, CursorBench from Cursor<d-cite key="jain2026cursorbench"></d-cite> and KiroBench from Amazon<d-cite key="chen2026kirobench"></d-cite> are private benchmarks which the labs use internally, but have not been released publicly. Likewise, OpenAI and Anthropic also report scores on internal benchmarks<d-cite key="openai2026gpt55,anthropic2026opus47"></d-cite> which no one outside has access to.

We agree that there is good reason behind keeping a benchmark private. Once a benchmark is public, it can leak into training data for the next model and it stops being a reliable signal for evaluating capability. But at the same time, a private benchmark hides a ton of information such as task mix, files changed, and difficulty mix. With a public benchmark, all of this comes free. But for a private benchmark, no one outside the team building the benchmark has access to it.

This is important because a headline score is an average over all tasks and a single number cannot capture all of the above information. To illustrate this point, let's take a really simple example.

> Take a math test with 100 questions: 86 on addition and 14 on multiplication. A student who gets most additions right (84%) and about half multiplications right (50%) scores 79 (86 × 0.84 + 14 × 0.5 ≈ 72 + 7 = 79). Now, give the same student a new test with a different mix of 34 additions and 66 multiplications, and their score drops to 62. Both scores and the drop in performance say more about the questions in the test than about the student's ability to do math.

The numbers in this simple math example are real and they come from SWE-bench Verified as we describe in the next section. This analysis was possible because Verified’s tasks and results per task are available publicly. But it’s not possible on several recent private benchmarks. For a private benchmark, in addition to the task mix, we also lose the ability to check its verifier and have to rely entirely on the published audits from the benchmark creators. But, there's a catch here! Even the audits of the same public benchmark disagree, as we show in [“The Audits Disagree”](#the-audits-disagree).

Scores also change between versions. For example, on FrontierCode, one model scored between 6.3% and 43.0% in five months, as the tier, the verifier, and the tasks changed. The question then becomes: Was 6% a better signal for evaluating frontier models, or is 43%? The teams that disclose some of these parts choose their own fields and units, which makes it even harder to compare one audit disclosure with another.


Our argument is simple. A benchmark score depends on its task mix, the verifier, and the evaluation protocol, in addition to the model used. Therefore, every coding benchmark should have a **nutrition label**, a short disclosure in a fixed format. The label has two cards. The benchmark team publishes a *composition card* for each version of the benchmark and whoever reports a score on the benchmark publishes a *result card* with the score. The composition card captures where the tasks came from and the task mix by type, language, difficulty, and edit scope (files and lines changed). It also covers the error rates of the verifier (set of tests or the rubrics that grade each solution). The result card covers the protocol, i.e. how the model was run on the benchmark, and respective scores in each category of the task mix. A prior analysis of Verified showed that scores on different subsets varied significantly from the overall score<d-cite key="ganhotra2025discriminative"></d-cite>. We argue that leaderboards should show the result cards next to the overall score.

The idea of a nutrition label is not new. It has been applied before to datasets and rankings<d-cite key="holland2018nutrition,yang2018nutritional"></d-cite>. The label is a fixed panel of fields under the headline score, e.g., the fat, cholesterol, protein and sugar counts under the overall calorie count. Two protein shakes with exactly the same calorie count can have very different amounts of fat and sugar in them. We argue that a nutrition label is a **clean** solution to capture the above information without revealing the tasks. So when a lab intends to keep a benchmark private, it can publish a nutrition label and the readers are better informed on what the scores on benchmark measure. Through this article, we examine each of these aspects in more detail and then present what a 'nutrition label' would look like in reality. We fill the label for four recent benchmarks, two of them internal, and also provide a blank template for new benchmarks.

## How We Got Here

SWE-bench<d-cite key="jimenez2024swebench"></d-cite>, released in Oct 2023, was created from real Github issues and pull requests, with a simple task setup. A coding agent was provided the github issue and a snapshot of the repository where the bug existed. The agent's output patch was successful if it passed the hidden tests (extracted from the merged pull request which a human had submitted). SWE-bench Verified<d-cite key="openai2024verified"></d-cite>, released by OpenAI in Aug 2024, was a smaller subset of 500 tasks screened by hand. OpenAI also released their difficulty annotations per task based on estimates of how long each task would be solved by a human. Based on the difficulty type, 91% of the benchmark were easy or medium tasks, with only 9% tasks taking >1h of human work<d-cite key="ganhotra2025verified"></d-cite>. It was the industry’s de facto scoreboard until early 2026 and the two best systems on its leaderboard tied at 79.2%<d-cite key="swebench2025leaderboard"></d-cite>.

The headline 79% leaderboard score by 'live-SWE-agent with Claude Opus 4.5' is the same score from our simple math example above. It's high because the benchmark's task mix skewed towards single-file tasks (86% of the benchmark) which were small, local fixes (median reference patch changed 5 lines). The 79.2% score came from solving 360/429 single-file tasks (83.9%), and only solving 36/71 of multifile tasks (50.7%)<d-cite key="swebench2025experiments"></d-cite>.

OpenAI publicly released the subset. Therefore, it was possible to compute its task mix and edit scope per task. But, the composition was neither visible on the leaderboard nor mentioned in the model announcements and press releases for new scores.

The missing composition is important, particularly for Verified, because real-world issues look a lot different with respect to task mix. We analyzed three much larger corpora of Github issues from open-source GitHub repositories<d-footnote>We will release the scripts for all the analyses in this post publicly at a later date.</d-footnote>: a) the training split of SWE-bench (19,008 issues)<d-cite key="jimenez2024swebench"></d-cite>, b) SWE-rebench (27,878 issues)<d-cite key="badertdinov2025swerebench"></d-cite>
and c) its newer version, SWE-rebench-V2 (32,079 issues)<d-cite key="badertdinov2026swerebenchv2"></d-cite>. In these corpora, we observe that 50-73% of fixes change more than one file, about two-thirds overall, against 14.2% of Verified tasks (Table 1).

In February 2026, OpenAI retired the benchmark after an audit saying that it “no longer measures frontier coding capabilities.”<d-cite key="openai2026retire"></d-cite> OpenAI gave two reasons: defective tests and training-data leakage. Based on an audit of 138/500 tasks that its o3 model did not solve consistently, it found issues in 59.4% of 138 tasks. The issues ranged from flawed tests to task descriptions, i.e. some tests rejected correct solutions, while some tests checked behavior that the issue description did not specify. They also found signs of contamination in their own GPT-5.2 model as well as in Opus 4.5 and Gemini 3 Flash. However, they did not release additional details from their audit e.g., the subset which they found to be faulty and/or contaminated, so no additional check can be performed on whether the multi-file tasks belonged to this faulty subset or not. But, for a whole year and a half, the benchmark's composition (task mix) limited what the headline score could tell anyone about the models, similar to our simple math test example above.

## Hard on Purpose and Harder to See Into

As Verified was close to saturation, newer coding benchmarks that followed were designed to be hard, and we agree it was the right call.
Each newer benchmark fixed one flaw of Verified in its own way. A benchmark that tracks the performance of latest models needs tasks that those models will fail, so it can provide a genuine signal for evaluating their capability. But, a hard benchmark should still describe what it contains. In practice, new benchmarks disclose different amounts, and some of them keep part or all of their task set private.

SWE-Bench Pro<d-cite key="deng2025swebenchpro"></d-cite>, released by Scale AI in 2025, is nearly opposite of Verified in terms of task mix and edit scope (Table 1). Scale AI also addressed the contamination issue by creating 3 splits: public, private, and held out tasks. This was a good idea. But, Scale AI did not provide enough details (like a nutrition label would) on the private and held-out sets. 

Eventually, the labs started quoting scores on public set in their launch posts and it quickly became the new de-facto standard. We were back to square one, because the same contamination concerns appeared for Pro as the public split leaked into training data. In April 2026, Anthropic reported that its memorization screens flag a subset of problems in SWE-bench Verified, Pro, and Multilingual<d-cite key="anthropic2026opus47"></d-cite> and OpenAI also marked the Pro results in its GPT-5.5 post with a note on memorization<d-cite key="openai2026gpt55"></d-cite>. But, at the very minimum, Pro public set was available to everyone, so it could be audited independently for checking the verifier. We cover these audits in the section [“The Audits Disagree”](#the-audits-disagree) where we compare three audits of Pro’s tests.

DeepSWE, released by Datacurve in May 2026<d-cite key="huang2026deepswe,datacurve2026deepsweharness"></d-cite>, chose a new approach. They wrote tasks from scratch, where some tasks started from unresolved issues and they wrote every reference solution. This was hard work and time-consuming and it guaranteed that models trained before May 2026 could not have seen the solutions. DeepSWE's task mix skewed heavily towards feature requests (94%), drifting further from Pro's public split (42%). The team also handwrote behavioral tests to grade each task. They checked them against a sample of agent runs and published the error rates. Unlike FrontierCode, DeepSWE is publicly available and it bears the same fate as others because it can leak into the training data of later models.

FrontierCode, released by Cognition in June 2026<d-cite key="lu2026frontiercode"></d-cite>, also used human experts to emulate a real-world evaluation step. For its task mix, it had 3 nested tiers: Extended (all 150 tasks), Main (100), and Diamond (the hardest 50). Cognition increased the task difficulty by using quality rubrics, instead of increasing edit scope. The evaluation asked “Would the maintainer actually merge this PR?” where the maintainers wrote a weighted rubric for each task. If a patch failed the correctness check or failed any blocker criteria for merge, it was counted as failure. But, Cognition did not share information on how the 50 hardest tasks were selected, what were the weights for the rubrics and agreement of LLM as a judge with maintainers for evaluating the rubrics. 

CursorBench, released by Cursor in March 2026<d-cite key="jain2026cursorbench"></d-cite>, and KiroBench, released by the Kiro team in November 2026<d-cite key="chen2026kirobench"></d-cite>, took a different approach by sourcing tasks from their own developers' work. CursorBench uses sessions from Cursor's own developers, while KiroBench uses code changes merged in internal Amazon repositories, in addition to sessions from Amazon's own developers, as well as public Github.

Both teams cite the same primary reason to build their own benchmark, which is in line with our argument on composition. Cursor writes that most software engineering (SWE) benchmarks are “still focused on bug-fixing” as their motivation for building CursorBench. On the contrary, the Kiro team writes that each public benchmark covers “a narrow slice of software work,” citing DeepSWE's skew towards long-horizon feature requests. Both teams share the same concern on composition. However, the irony is neither team releases its tasks, nor does either provide detailed information on the task mix.

Table 1 puts the benchmarks side by side, together with CursorBench and KiroBench, which are also private.

**Table 1.** Task composition for each benchmark. We computed the rows for the corpora, Verified, Pro, and DeepSWE from the public data, with the same rules for every row. The Parsed column counts the patches that parsed and changed at least one non-test file<d-footnote>A file counts as a test if a directory in its path is named <code>test</code>, <code>tests</code>, <code>testing</code>, <code>spec</code>, <code>specs</code>, <code>__tests__</code>, <code>test_fixtures</code>, or <code>fixtures</code>. A file also counts as a test if its name starts with <code>test_</code> or <code>conftest.</code>, or if its name without the last extension ends with <code>_test</code>, <code>.test</code>, or <code>.spec</code>. All other files count, including documentation, lock files, and generated files.</d-footnote>. The Composition column gives the median files and the median changed lines (added plus deleted) per task<d-footnote>The first row pools the three corpora without removing duplicates across them</d-footnote>. Since FrontierCode is private, its starred (\*<d-footnote>Cognition reports that 25th-percentile patch changes 4 files</d-footnote>) numbers are based on its release post. Likewise, CursorBench<d-footnote>Cursor reports means, not medians, and its latest means are for version 3</d-footnote> and KiroBench numbers come from their own release pages. 

| Task set | Tasks | Parsed | Multi-file | Composition |
|---|---:|---:|---:|---|
| **Open-source issue fixes (3 corpora)** | **78,965** | **77,586** | **66.3%** | **2 files, 31 lines** |
| - SWE-bench train (2024) | 19,008 | 17,644 | 50.2% | 2 files, 18 lines |
| - SWE-rebench (2025) | 27,878 | 27,873 | 69.1% | 2 files, 30 lines |
| - SWE-rebench-V2 (2026) | 32,079 | 32,069 | 72.6% | 3 files, 42 lines |
| SWE-bench Verified (2024; retired 2026) | 500 | 500 | 14.2% | 1 file, 7 lines |
| SWE-Bench Pro v1, public set (2025) | 731 | 731 | 85.6% | 4 files, 93 lines |
| DeepSWE (2026) | 113 | 113 | 99.1% | 6 files, 642 lines |
| FrontierCode (2026) | 150 | — | ≥75%\* | 6 files, 308 lines\* |
| CursorBench (2026) | not stated | — | not stated | means: 8 files, 352 lines (v3) |
| KiroBench (2026) | over 300 | — | not stated | not stated |

Verified is the easiest benchmark from the table based on all aspects, number of multifile tasks and median files and lines modified in the reference solution. Pro, DeepSWE, and FrontierCode are harder in comparison even when compared to the 3 corpora. CursorBench and KiroBench's cells are mostly empty given they do not share the details about their composition.

## 70% vs 6%? 

Now that we've seen how composition and verification differs significantly across benchmarks, let's take a look at how this impacts the headline score via a short case study when the same model is evaluated on two benchmarks and we get very different answers.
In early June 2026, OpenAI’s GPT-5.5 had the top score, 70%<d-cite key="huang2026deepswe"></d-cite> on DeepSWE, but the number dropped sharply to 6.3%<d-cite key="lu2026frontiercode"></d-cite> on FrontierCode's Diamond tier (50 hardest tasks) and 25.5% on the Main tier (100 tasks). Which benchmark's number do you trust? If GPT-5.5 is a great model for implementing large new features (DeepSWE), how are its patches so bad that its success rate drops to 6% on the hardest tasks in FrontierCode?

One argument could be that both scores measure different things given DeepSWE and FrontierCode evaluate different things. Another argument could be the evaluation protocol, since DeepSWE used the mini-swe-agent harness, while FrontierCode used Codex. We believe the answer lies in the details and unfortunately, no one outside of FrontierCode’s team can analyze the gap and identify the reasons behind it. 

However, the key reason became evident later once both benchmarks changed their verifiers for grading the solutions. Cognition also demoted 75 blockers it found to be “overly strict” and GPT-5.5's score rose up to 43.0% on Main vs 67% on DeepSWE (see [“What Changed After Launch”](#what-changed-after-launch)). But, we still had a gap of 24 points. Unfortunately, no one outside of Cognition can explain the gap and share whether it comes from the task mix or there's a different reason. To conclude, yes, the two launch posts gave more details on the scoring and the evaluation setup. But no one could determine how the Diamond tasks were selected, or how Cognition's verifiers were audited. The nutrition label asks for each of these items.

## The Audits Disagree

If there's one common learning so far, the answer is clear. We need more human eyeballs via audits. But, what should you do when the audits themselves disagree?

Three teams audited SWE-Bench Pro, and each got a different answer. OpenAI, Datacurve, and Cognition found tests that were either too strict or too weak. Datacurve and Cognition also audited DeepSWE, and they disagree there too. A widely accepted terminology in the audit is the number of false positives and false negatives. A false positive is a wrong patch that passes because the tests are too weak, whereas a false negative is a correct patch that fails because the tests are too strict (checking an exact error message or for a behavior that the task description did not specify).

In July 2026, OpenAI audited Pro’s public split<d-cite key="openai2026signal"></d-cite>. An automated filter flagged 286/731 tasks, and 5 engineers then reviewed each flagged task to check for a) false positives/false negatives and b) underspecified/misleading task descriptions. OpenAI estimated that about 30% of the benchmark was broken and withdrew its own recommendation to adopt SWE-Bench Pro as the preferred benchmark, which it had made a few months ago in February<d-cite key="openai2026retire"></d-cite>. But, OpenAI did not share the details on which 30% tasks were broken.

The DeepSWE team also audited SWE-Bench Pro, where they picked 30 tasks at random and ran each of 9 agent configurations 3 times on each task. They used an LLM judge unlike OpenAI who used human reviewers and found that in ~25% runs, the tests failed a patch that the judge accepted. The team also published each audited run, with its task and the judge's verdict<d-cite key="datacurve2026deepswetrials"></d-cite>. The DeepSWE team audited their own benchmark with its v1 verifier on 735 reviewed runs and reported a false-positive rate of 0.3% and a false-negative rate of 1.1%.

The FrontierCode audit claimed that FrontierCode produced 81% less misclassification errors than other leading benchmarks such as SWE-Bench Pro and DeepSWE, with 6.9% false positives and 4.1% false negatives, over 45 runs per task<d-cite key="lu2026frontiercode"></d-cite>. But they do not disclose whether human experts or an LLM as a judge analyzed the trajectories. Based on DeepSWE’s audit, Pro’s tests are too strict (about 15 points fewer runs than the judge accepts), but based on Cognition’s audit, they are too loose and pass about 29 points more (false positives minus false negatives in Table 2). This is alarming since the two audits disagree both about the direction of the error and its size too. The disagreement between audits continues for the DeepSWE benchmark too. The false-positive rate is 0.3% in DeepSWE’s audit versus 44.9% in Cognition’s audit (Table 2). 

**Table 2.** Audits of the same benchmarks from the DeepSWE<d-cite key="huang2026deepswe"></d-cite>, FrontierCode<d-cite key="lu2026frontiercode"></d-cite>, and OpenAI<d-footnote>OpenAI reviewed tasks, not runs, so its row has no rates. It estimated that about 30% of the tasks were broken.</d-footnote><d-cite key="openai2026signal"></d-cite> posts. Each rate is a share of all reviewed runs, as the auditor reports it. 

| Benchmark | Auditor | Judge | Tasks | Runs per task | Runs reviewed | False positives | False negatives |
|---|---|---|---:|---:|---:|---:|---:|
| DeepSWE | Datacurve | an LLM, not named | 30 | up to 27 | 735 | 0.3% | 1.1% |
| DeepSWE | Cognition | not stated | not stated | 5 | not stated | 44.9% | 1.2% |
| SWE-Bench Pro | OpenAI | 5 engineers | 286/731 | — | — | — | — |
| SWE-Bench Pro | Datacurve | an LLM, not named | 30 | up to 27 | 789 | 8.5% | 24.0% |
| SWE-Bench Pro | Cognition | not stated | not stated | 3 | not stated | 36.0% | 6.8% |
| FrontierCode | Cognition | not stated | not stated | 45 | not stated | 6.9% | 4.1% |

Table 2 brings us back to the question we asked earlier. What should you do when the audits themselves disagree? Which audit do you trust and use to form an informed opinion on which benchmark is better for evaluating coding capability? The answer, as we saw before with the composition of the benchmark, lies in the details. And in the absence of full information, one can only speculate. DeepSWE and FrontierCode teams sampled different runs, and only DeepSWE says what judged its runs, so it's possible that the judges applied different standards. And the human eyeballs that we started with? Out of the 3 audits, only OpenAI's audit says it used human experts. The above analysis in Table 2 makes it evident why the nutrition label requires the following: a) the verifier-error rate, b) how the audit was performed, c) how the judge was applied and d) how often human reviewers agreed with the judge.

It's important to note that while there are disagreements between the audits, the above analysis was only possible because Datacurve and Cognition published detailed launch posts and chose to share this information. The caveat is the absence of a standard format, and there is no guarantee that new benchmarks will disclose anything at all as we've already seen it happen.

## What Changed After Launch

Change is the only constant. The three benchmarks, SWE-Bench Pro, DeepSWE, and FrontierCode, all changed after their launch. The changes highlight why the composition card needs both a version as well as a CHANGELOG. Figure 1 captures these changes in a visual timeline format, alongside the releases and their audits we covered in the previous sections.

<div class="row mt-3">
    <div class="col-sm mt-3 mt-md-0">
        {% include figure.liquid loading="lazy" path="assets/img/2027-04-30-nutrition-label/timeline.png" class="img-fluid rounded z-depth-1" alt="Figure 1. A timeline view with one lane per benchmark. The axis shrinks 2023 to 2025 and shows 2026 by each month." zoomable=true %}
    </div>
</div>
<div class="caption">
    <strong>Figure 1.</strong> The releases, version updates, and audits of all benchmarks, with scores for OpenAI's GPT-5.5 model.
</div>

Scale AI released SWE-Bench Pro V2<d-cite key="scale2026sweprov2"></d-cite> on September 22, 2026, with a smaller count and significant rework for the task descriptions and the verifier. They dropped 89 of the 731 public tasks, citing invalid tests as the reason. They rewrote most of the remaining task descriptions, so each task mentions everything that the test would check and also revised the tests of a third of the tasks.<d-footnote>The three audits in the previous section describe v1, not V2.</d-footnote>

Datacurve released DeepSWE v1.1<d-cite key="datacurve2026deepswev11"></d-cite> on June 14, 2026. It kept the same 113 tasks, so the composition in Table 1 still holds. However, it changed how the harness runs and grades each agent, and it removed flaky tests from some tasks. Under v1.1, GPT-5.5 scored 67% instead of 70%. 

Cognition released FrontierCode 1.1<d-cite key="cognition2026frontiercode11"></d-cite> on July 7, 2026, with improved verification. One, a run that found the solution on the public internet now counted as failure. This revealed that the tasks came from real pull requests in public open-source repositories. Two, they demoted 75 blockers (quality rubrics) found as “overly strict” after review. This led to the increase in GPT-5.5’s score from 25.5% to 43.0% on the same 100 Main tasks. Cognition also deprecated their Diamond tier, which had produced the low 6.3% score, noting that it “no longer reflects the 50 hardest tasks,” and “performance is inherently noisy.” This highlights the problem at the other end of the spectrum when the benchmarks are kept private. Since SWE-Bench Pro had a public split, 3 different teams were able to audit it. A similar independent audit is not possible for a private benchmark.

A few months later, FrontierCode 2.0<d-cite key="cognition2026frontiercode20"></d-cite> was announced on October 27, 2026 with 132 new tasks and no tiers. The new version has an updated task mix with added security and performance tasks and stricter criteria for verification. GPT-5.5 now scored 23.6%. If you put together 4 scores for GPT-5.5 on FrontierCode in the same sentence, you get 6.3%, 25.5%, 43.0%, and 23.6%, all within a short time span of 5 months. This change in the score happened because the benchmark changed significantly over this time. Each number out of the 4 is misleading in the absence of a nutrition label.

Our deep-dive into DeepSWE and FrontierCode reveals 2 crucial points. We learn that composition alone doesn’t explain the gap we talked about before in [“70% vs 6%”](#70-vs-6) and part of it comes from the noisy Diamond tier and the verifier issues fixed later. We also observe a sharp decline in the information released with later versions of the benchmarks. In June, FrontierCode 1.0 disclosed a lot of information such as the absolute patch sizes, a chart for language distribution, and also its verifier error rates. For FrontierCode 2.0 however, Cognition did not disclose any of the above information. For comparison, Scale AI’s Pro V2 disclosed each change with counts. This makes it evident that relying on voluntary disclosure is not a good long-term solution, and we need to enforce a standard like a nutrition label.

## What Each Benchmark Discloses

Until now, we looked at different aspects of a benchmark standalone such as its composition, the verifier and the changes between versions; and the disagreements and caveats associated with each. Now, let's take a step back and put it all together. We observe that each benchmark discloses different things, but none of them disclose everything. 

We built the nutrition label based on what the current benchmarks already disclose. We took the union of all fields in the disclosures from the DeepSWE, FrontierCode, CursorBench, and KiroBench posts, and only keep a field if it provides additional signals for interpreting the headline score. For example, we do not include cost and the tokens per run as they are tied to the underlying model instead of the benchmark. We also propose to add three fields that no benchmark reports, shown with `†` symbol in Figures 2 and 3. These fields fill the gaps identified in previous sections:
- 'Verifier error rates per category' is required because OpenAI never disclosed if the broken Verified tasks were single-file or multifile.
- 'Judge-human agreement' is necessary because only one of Pro's three audits said they used human reviewers and the other two audits disagree.
- 'Interval per category' is important to show the noise for each score since Cognition said “performance is inherently noisy” about its Diamond tier and then deprecated it.

Figure 2 shows nutrition labels for DeepSWE and FrontierCode at their launch. DeepSWE's label is mostly complete as it's public, the team provided language shares, and also published every run. On the other hand, FrontierCode's label has gaps since it's private and discloses far less information.

<div class="row mt-3">
    <div class="col-sm mt-3 mt-md-0">
        {% include figure.liquid loading="lazy" path="assets/img/2027-04-30-nutrition-label/labels-deepswe-frontiercode.png" class="img-fluid rounded z-depth-1" alt="Figure 2. Nutrition labels for DeepSWE (left) and FrontierCode (right). Each nutrition label has two cards. The composition card captures all details necessary to describe a benchmark. It includes the source of the tasks, task types, language distribution, edit scope, difficulty types, verifier audits performed, error rates per category, the judge-human agreement, and its version. The result card captures all details required to explain a benchmark score. It includes the breakdown per type, an interval for each category, how many runs per task and details for evaluation protocol such as harness, reasoning effort etc. A dagger (†) marks the three fields that we propose. Dashed boxes mark information absent in the benchmark's disclosure, and dotted boxes mark values that we computed ourselves either from the public tasks or the values reported in release posts." zoomable=true %}
    </div>
</div>
<div class="caption">
    <strong>Figure 2.</strong> The nutrition label for DeepSWE and FrontierCode at launch (v1).
</div>


Cursor launched their Composer 2.5 model<d-cite key="cursor2026composer25"></d-cite> by reporting cost efficiency combined with performance on its internal benchmark “CursorBench v3.1.”
CursorBench maintains a dated CHANGELOG, from v3.0 in March 2026 to v4.1 in November<d-cite key="cursor2026cursorbench"></d-cite>. KiroBench provides information on how its task mix compares with respect to how developers use Kiro. But, neither team shares task counts by category, language mix, verifier error rates, or scores by category (Figure 3). Overall, yes, they give more context than a single headline number but it's far less than a full nutrition label.

<div class="row mt-3">
    <div class="col-sm mt-3 mt-md-0">
        {% include figure.liquid loading="lazy" path="assets/img/2027-04-30-nutrition-label/labels-cursorbench-kirobench.png" class="img-fluid rounded z-depth-1" alt="Figure 3. Nutrition labels for CursorBench (left) and KiroBench (right). Dashed boxes mark information absent in the benchmark's disclosure." zoomable=true %}
    </div>
</div>
<div class="caption">
    <strong>Figure 3.</strong> The nutrition label for CursorBench<d-footnote>Values marked “(v3)” come from Cursor’s March 2026 post</d-footnote> (left) and KiroBench (right).
</div>

Some benchmarks now disclose even less than CursorBench and KiroBench. For instance, OpenAI reported 73.1% for GPT-5.5<d-cite key="openai2026gpt55"></d-cite> on “Expert-SWE”, their internal benchmark for long-horizon coding tasks, but did not share any additional information beyond a) it has a median estimated human completion time of 20 hours and b) GPT‑5.5 outperforms GPT‑5.4 at 68.5%. Similar to OpenAI, Anthropic also reported performance improvements for their Opus 4.7 model<d-cite key="anthropic2026opus47"></d-cite> on their internal agentic-coding evaluation. 

## The Nutrition Label

Looking at the figures, it's clearly evident why voluntary disclosure is not enough. When each team decides for itself what they report, the reports end up covering different fields and are incomplete. Even when the teams report the same field, they pick their own measure. For instance, for reporting edit scope, Cursor uses means, Cognition uses percentiles and DeepSWE uses means in their post and medians in their data files. DeepSWE counts added lines, while Cognition counts both added and deleted lines.

For difficulty, FrontierCode uses tiers, CursorBench uses task size, and KiroBench uses how often strong agents solved a given task. All choices are reasonable on their own, but combined together they make comparison harder. The nutrition label fixes one unit for each field.


Figure 4 shows a blank nutrition label, along with the unit for each field.

<div class="row mt-3">
    <div class="col-sm mt-3 mt-md-0">
        {% include figure.liquid loading="lazy" path="assets/img/2027-04-30-nutrition-label/label-template.png" class="img-fluid rounded z-depth-1" alt="Figure 4. The blank nutrition label. Each row names a field and provides its respective unit. The team who created the benchmark publishes the composition card for each version. Each score on the benchmark comes with a result card. A dagger (†) marks the three fields that we propose. The YAML template below the figure also describes the same fields in text." zoomable=true %}
    </div>
</div>
<div class="caption">
    <strong>Figure 4.</strong> The blank nutrition label, with the unit for each field.
</div>

We provide templates for both cards below. For a new benchmark or a version update, the README and/or the dataset card is the natural home for its composition card. For a new benchmark score for any new model or agent, the release page is the ideal location for the result card. You can also <a href="{{ 'assets/html/2027-04-30-nutrition-label/nutrition-label.yaml' | relative_url }}" download>download the nutrition label template as a YAML file</a>.

<details markdown="1">
<summary>The Nutrition Label template (in YAML)</summary>

```yaml
composition_card:
  benchmark: ""
  maintainer: ""             # team that built and maintains it
  version: ""                # for example, "1.1"
  release_date: null         # YYYY-MM-DD
  change_log: []             # {version, date, changes} per release
  provenance:
    access: ""               # public, partly public, private, internal
    tasks: null
    sources: []              # {source, tasks} per source
    screening: ""            # how the team collected and screened tasks
  task_mix:                  # one primary type and language per task
    task_types:              # share per type, summing to 1
      bug_fix: null
      new_feature: null
      refactoring: null
    languages: {}            # share per language, summing to 1
    difficulty:              # share per level of estimated time to fix
      easy: null             # under 15 minutes
      medium: null           # 15 minutes to 1 hour
      hard: null             # 1 to 4 hours
      extra_hard: null       # more than 4 hours
    edit_scope:              # non-test files of each reference patch
      multifile_share: null  # share of tasks with 2+ non-test files
      files: {p25: null, p50: null, p75: null, max: null}
      # changed lines count added plus deleted lines
      changed_lines: {p25: null, p50: null, p75: null, max: null}
  verifier:
    method: ""               # tests, rubric, LLM judge, or a mix
    audit:
      verifier_version: ""
      runs_reviewed: null
      runs_excluded: null
      exclusion_reason: ""
      reviewer: ""           # humans, or the name of the LLM judge
      judge_human_agreement: {cases: null, rate: null} # †
      definitions: ""        # what counts as a false positive or negative
      counts:                # runs, judged against the reviewer
        true_positives: null
        false_positives: null
        true_negatives: null
        false_negatives: null
      counts_by_category: {} # † the same four counts per category

result_card:
  benchmark: ""
  composition_card_version: ""
  model: ""
  protocol:
    harness: ""
    effort: ""
    runs_per_task: null
    time_limit_minutes: null
    internet_access: null    # true or false
  score: null                # pass rate, as a mean over runs
  secondary_scores: []       # {metric, value}, for example a rubric score
  score_breakdown:           # {category, score, n, ci_low, ci_high}
    # † ci_low and ci_high give an interval for each category score
    task_type: []
    difficulty: []
    # more keys if needed, for example language
```

</details>

We acknowledge that not every field of a nutrition label is cheap to produce. The verifier audit is expensive, as it needs hundreds of agent runs, a judge, and human review. Most other fields do not cost much. Today, private benchmarks publish the least information even though the team already has the numbers because they created the benchmark.


## Precedents and Objections

System benchmarks already require a full disclosure for each result. Each published result from Standard Performance Evaluation Corporation (SPEC) comes with a full disclosure report<d-cite key="spec2026cpu"></d-cite>. Likewise, the Transaction Processing Performance Council (TPC) also requires it<d-cite key="tpc2026policies"></d-cite>. For the ML community, Model cards standardized the disclosure format for trained models<d-cite key="mitchell2019modelcards"></d-cite>, and datasheets did the same too for datasets<d-cite key="gebru2021datasheets"></d-cite>. 

BenchmarkCards introduced a documentation framework to simplify and assist in benchmark selection, by capturing its purpose, users, data, methodology, risks, and legal considerations<d-cite key="sokol2025benchmarkcards"></d-cite>. We built the nutrition label for a different need, to better understand a headline score. BenchmarkCards has one card for each benchmark. On the contrary, the nutrition label has a composition card for each version and a result card per benchmark score. The label fixes one unit per field to ensure easy comparison, as we saw before that different teams pick their own units. The nutrition label also has additional fields such as edit scope and verifier error rates per category. We argue that a BenchmarkCard for a coding benchmark could include the composition card in its Data and Methodology sections.

Dehghani et al. show that a different set of tasks in a benchmark can change the ranking of models<d-cite key="dehghani2021lottery"></d-cite>. Burnell et al. ask for results per category in addition to the overall score<d-cite key="burnell2023rethink"></d-cite>. A nutrition label puts all of the above together, next to the headline score. Today, a benchmark is still the least documented part of the evaluation cycle, which is honestly shocking. Yet all model launches report benchmark scores to show performance gains for the new models.

A nutrition label is not a silver bullet though. One could argue that self-reported cards can be wrong. We agree, but at the minimum, a wrong label invites a correction in the next version; whereas a missing card does not. Another argument against the label could be that more numbers will confuse readers who just want one number. True, but we are not replacing the headline score. We are augmenting it by attaching the label under it like any food item. The nutrition label acts as a minimum standard for readers to compare benchmarks and scores, like you can compare amount of sugar in two protein shakes and whether one used cane sugar or corn syrup.

## Private Tasks, Public Labels

We expect this trend of moving away from public benchmarks to private benchmarks to continue. The models are getting better with each new release, but their scores are getting even harder to interpret. This gets worse as private benchmarks get updated periodically. We further lose the ability to interpret the headline scores across 2 versions. When labs can’t publish their tasks, we urge them to still publish a nutrition label instead. 

The newest benchmarks already disclose parts of it, each in its own format. What's missing is the standard and shared responsibility. The nutrition label becomes reality only when labs publish one and expect the same from other labs in return. A new model release should cite the version of the composition card it used and publish a result card. Reviewers and editors at conferences should expect a nutrition label, just like a datasheet. Leaderboard hosts should require a result card with each submission. The datasets and benchmarks tracks at conferences should make it mandatory by adding it to their checklist. In the future, we expect the YAML cards to be a core part of open science by integration with Hugging Face leaderboards <d-cite key="huggingface2026leaderboards"></d-cite>, Hugging Face dataset cards<d-cite key="huggingface2026datasetcards"></d-cite> and Croissant<d-cite key="akhtar2024croissant"></d-cite>.

We have seen this problem over and over in software measurement. A shiny number often outlives its question<d-cite key="eldh2026answer"></d-cite>. With a nutrition label, anyone who reads the shiny numbers can now ask the one question which the nutrition label answers: *70% of what*?