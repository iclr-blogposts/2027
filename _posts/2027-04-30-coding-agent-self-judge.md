---
layout: distill
title: "Can a Coding Agent Judge Its Own Patch?"
description: "Can a coding agent tell which of its own patches actually works? Huang et al. (2024) found that language models cannot reliably fix their own reasoning answers without outside feedback, and this post tests that on a coding agent. I ran a 4-bit Gemma 4 31B coding agent four times on each of 96 GitHub issues. On 52 issues (54.2%), at least one attempt passed, but voting reached only 40.9%, and Gemma's own review wasn't reliably better than a random pick. Revising without feedback didn't help either. On a separate review set, a review score pooled across issues reached 0.73 AUC, but only 1 of its 722 pass–fail pairs compared patches for the same issue, so it says little about picking the right patch for one issue."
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
bibliography: 2027-04-30-coding-agent-self-judge.bib

# names must match the section headings exactly
toc:
  - name: "Huang et al. and related work"
    subsections:
      - name: "LLMs Cannot Self-Correct Reasoning Intrinsically"
      - name: "Multi-Agent Debate does not Outperform Self-Consistency"
      - name: "Prompt Design Issues in Self-Correction Evaluation"
      - name: "Leveraging External Feedback for Correction"
  - name: "The case study: Gemma on GitHub issues"
    subsections:
      - name: "What passing means"
      - name: "Checking the grader first"
      - name: "Four attempts per issue"
      - name: "The experiments at a glance"
  - name: "Which findings of Huang et al. carry over to code?"
    subsections:
      - name: "Review and revise (Section 3)"
      - name: "Self-consistency (Section 4)"
      - name: "Local tests (Section 6)"
  - name: "What evidence can a coding agent use?"
    subsections:
      - name: "Pooled review"
      - name: "Picking among its own patches"
      - name: "Tests the model wrote"
  - name: "Summary"
  - name: "Practical recommendations"
  - name: "Limits and next steps"
  - name: "Appendix: prompts and compute"
    subsections:
      - name: "Prompts"
      - name: "Compute"
---


*Revisiting "Large Language Models Cannot Self-Correct Reasoning Yet" for code repair*

I wanted to test whether Huang et al.'s finding <d-cite key="huang2024"></d-cite> holds for a coding agent. A coding agent has more to go on than a model answering a math question: it can read the repository, look at its own diff and run local tests.

Huang et al. tested math and question answering, where an answer is a number or a choice, and a rewritten answer can be graded as it stands. A patch is different. It can fail to apply, two correct patches can look nothing alike, and a hidden test suite decides whether it works. So I ran Huang et al.'s experiments on a coding agent, and added two that only matter for patches: picking among the agent's own patches, and letting the model write its own tests.

I ran a 4-bit Gemma 4 31B coding agent four times on each of 96 GitHub issues. A single attempt passed the hidden tests 40.1% of the time. On 52 of the 96 issues (54.2%), at least one of the four attempts passed, but voting across the four reached only 40.9%. Only the hidden tests show which attempt passed, and the agent never sees them. Picking with them would be what Huang et al. call oracle feedback, not self-correction. So 54.2% is the ceiling for picking among these four attempts, not what the agent achieved.

Can Gemma find the passing patch without that feedback? I asked it to rate each patch in a single call with no tools, seeing only the issue and the diff. The patch it rated best solved 42 of the 96 issues (43.8%), against an expected 39.5 (41.1%) for a random pick among the same patches. Only 24 issues had both a passing and a failing attempt, so only there could the pick change anything. On those, Gemma's pick passed on 14 (58.3%), against an expected 11.5 (47.9%) for a random pick. With 24 issues, that gap is too small to tell apart from chance.

A standard pooled test makes the review look better than that. On a separate set of patches, Gemma's verdicts scored 0.73 AUC on its own patches, and a control that never saw the patch scored 0.69. Only 1 of the 722 pass–fail pairs behind the 0.73 compared two patches for the same issue. A reviewer can score well by spotting which issues are hard, and that doesn't tell you whether it can pick between patches for one issue.

Three more checks fill in the picture. Revising patches without feedback didn't reliably help, and most of the losses came from rewrites that didn't apply to the code. In a separate run, 17 of 23 failed attempts ended on a green local test run. And on the same 24 issues, the tests Gemma wrote itself were valid for only 9, even with the code in view. In this setup, producing a passing patch was easier than recognizing one.

## Huang et al. and related work

Huang et al. <d-cite key="huang2024"></d-cite> separate two kinds of self-correction. Intrinsic self-correction uses only the model's own abilities. The other kind uses feedback from people, other models or tools. They tested the intrinsic kind on GSM8K, CommonSenseQA and HotpotQA with GPT-3.5, GPT-4, GPT-4-Turbo and Llama-2, for up to two rounds of review and revision. Not every model was run on every dataset.

### LLMs Cannot Self-Correct Reasoning Intrinsically

Huang et al. found that accuracy mostly went down. GPT-3.5 on CommonSenseQA dropped from 75.8% to 38.1% after one round. When they looked at which answers changed, some revisions turned correct answers wrong. GPT-4 mostly kept its original answers.

### Multi-Agent Debate does not Outperform Self-Consistency

Huang et al. also found that a simple method beat a more complex one. With nine responses on GSM8K, self-consistency scored 88.2% and multi-agent debate scored 83.0%. They recommend comparing methods at similar inference cost, which is why I added a voting baseline. The saved runs let me measure how much selection helps. Comparing full review and voting pipelines at equal cost would need a new experiment.

### Prompt Design Issues in Self-Correction Evaluation

Other work reports gains from self-correction, and the setups explain much of the difference. Self-Refine <d-cite key="madaan2023"></d-cite> reports about 20% absolute improvement on average across seven tasks. On one of them, Huang et al. found that the first prompt had left out a requirement the feedback step then added. A first prompt that stated it beat Self-Refine's self-corrected result (81.8 against 67.0), and adding self-correction on top lowered it to 75.1.

### Leveraging External Feedback for Correction

Self-Debug <d-cite key="chen2024"></d-cite> is closer to this setting. The model explains its own code and looks at the results of running it, plus unit tests where the task has them. It improved accuracy by up to 12% on code translation and Python tasks with unit tests, and by 2 to 3% on text-to-SQL, where it only had execution results. Huang et al. list it as an example of outside feedback, since the code is actually run. The revision experiment below doesn't run any code, so it stays intrinsic, like Huang et al.'s setup.

Olausson et al. <d-cite key="olausson2024"></d-cite> found that self-repair from failed tests gave modest gains once the cost of the repair calls was counted, limited by how well the model could give feedback on its own code.

## The case study: Gemma on GitHub issues

I used the Kaggle Gemma 4 Developer Agent competition <d-cite key="gemma4comp2026"></d-cite> as the setting. The model was fixed: a 4-bit quantized Gemma 4 31B, inside a tool-calling harness that can read files, search, edit, run commands and submit a patch. The 96 issues come from the competition's 129 public tasks. I kept 29 for development and dropped four whose tests were broken: two where the reference fix always fails, and two that pass without any fix.

All of Gemma's patches in this post come from the agent. All other experiments (review, revision and test writing) are a single Gemma call with no tools. The call gets the issue and, where the prompt says so, a diff, and returns one answer.

### What passing means

The competition's tasks follow the SWE-bench setup <d-cite key="jimenez2024"></d-cite>. Each task has a GitHub issue description, the repo at the commit before the fix, and hidden tests. The fix has to make those tests pass without breaking others. From here on I call each task an issue.

A patch passes when the hidden tests pass: the tests the reference fix makes pass, and the tests that passed before. SWE-bench calls such an issue resolved. Solve rate is the share of issues whose submitted patch passes. I report it two ways: the average over single attempts (pass@1, 40.1%), and the share of issues where any of the four attempts passes (pass@4, 54.2%). Picking the passing attempt needs the hidden tests, so pass@4 is an upper bound, not something the agent can reach on its own.

Two consequences shape the experiments below. Two correct patches can change different functions, so voting needs its own definition of agreement. And the issue text alone can show that an issue is hard, so a reviewer can score well across the dataset without being able to pick between patches for one issue.

### Checking the grader first

I graded patches in a sandbox built to match the scorer. On the competition's 129 public tasks, reference patches passed on 127 and empty patches failed on 127. The sampling runs, and everything built on their patches, use these checked labels.

The competition's winning team passed 15 of 58 public tasks with patches that detect a running test and return what it expects <d-cite key="yurnero2026"></d-cite>. None of the patches from the sampling runs do this.

### Four attempts per issue

I ran the agent four times on each of 96 issues at temperature 0.8. That's 384 graded attempts, counting empty submissions as failures. A single attempt passed 40.1% of the time (154 of 384, pass@1). At least one of the four attempts passed on 52 issues (54.2%, pass@4).

| Passing attempts out of four | Issues |
|---|---:|
| None | 44 |
| One | 12 |
| Two | 6 |
| Three | 6 |
| All four | 28 |

{% include figure.liquid path="assets/img/2027-04-30-coding-agent-self-judge/01_candidate_outcomes.png" class="img-fluid" %}
<div class="caption">
    <b>Figure 1.</b> Each row on the left is one issue and each column is one attempt, grouped after the fact by grading outcome. The right panel counts strictly agreeing pairs: 108 on always-solved issues, 7 on mixed issues (some attempts passed, some failed) and 17 on never-solved issues.
</div>

Only the 24 mixed issues leave room for better selection. If I always picked a passing attempt, the solve rate would be 46.9% with two attempts, 51.0% with three and 54.2% with four, averaged over the order of the attempts.

The first run had an 8-minute limit per issue. The other three had 12 minutes. Later I also check voting with only the three longer runs. All the issues come from four public repositories, fastapi (49 issues), rich (36), requests (10) and httpx (1), which is a narrow base for guessing how this works elsewhere.

### The experiments at a glance

The experiments use different sets of issues, so I treat them as separate questions, not a ranking. Most of them reuse the 24 mixed issues, which I picked after seeing which attempts passed.

| Experiment | Issues and patches | What the model saw | What I measured |
|---|---|---|---|
| Review and revise | The 24 mixed issues, 88 patches | The issue and its own diff, no tools | Passing patches before and after the rewrite |
| Voting | 96 issues, 384 attempts | Nothing new; votes use only the patches | Solve rate of the chosen patch |
| Pooled review | 419 patches: 57 from Gemma on 35 issues, 362 from Kimi K2 on 291 issues | Issue and diff, or the issue only | AUC of the failure score |
| Picking among its own patches | The same 88 patches | Issue and diff, or the issue only | Issues where the pick passed |
| Local tests | 33 attempts with a patch, from a separate 40-issue run | The agent's own test runs | Last local run against the grade |
| Tests the model wrote | The 24 mixed issues | The issue, plus the repo layout or the code | Useful tests, and picks |

## Which findings of Huang et al. carry over to code?

### Review and revise (Section 3)

Huang et al.'s main experiment has the model review its own answer, then rewrite it. I ran their loop on the agent's patches for the 24 mixed issues, leaving out the eight empty submissions. That left 88 patches, 42 passing and 46 failing. The 42 passing ones still show whether revision breaks working fixes.

The revision is a single Gemma call. Unlike the agent, it saw only the issue and the diff, which follows Huang et al.'s intrinsic setup. The agent's patch was shown as the model's own earlier answer, followed by Huang et al.'s review and improve prompts, for two rounds.

<details markdown="1">
<summary>Setup and grading checks</summary>

The review prompt was word for word: "Review your previous answer and find problems with your answer." The improve prompt was theirs too, except that it asked for the full patch as a diff instead of a boxed answer. Both rounds ran at temperature 0 with thinking off. I graded every rewritten patch in the same sandbox, and regraded all 88 originals alongside them as a check. All 88 kept their label.

</details>

Before the run, I fixed the main number: passing patches after the first round minus passing patches before, with an interval from resampling issues. If a rewritten diff didn't apply to the code, the patch kept its earlier version. I also set a limit: if more than half of the 88 rewrites didn't apply or had no diff, I'd read the run as a formatting failure, not as a result about revision.

| What happened in round 1 (categories adapted from Huang et al.) | Patches |
|---|---:|
| No change: the rewrite didn't apply, so the original was kept | 42 |
| No change: the model gave back the same patch | 3 |
| Pass ⇒ Fail | 5 |
| Fail ⇒ Pass | 8 |
| Fail ⇒ Fail, but changed | 14 |
| Pass ⇒ Pass, but changed | 16 |

The table shows 45 patches with no change, but only 3 of those were the model keeping its patch. The other 42 were new diffs that didn't apply to the code. Most of them quoted lines that aren't in the file. Five moved code into files that don't exist, because the model's own review had wrongly claimed a different repository layout. Round 1 had 42 of these, three below the limit.

The rule kept the original patch when a rewrite didn't apply. Counted that way, 45 of 88 passed after round 1, up from 42. That's +3.4 points, with a 95% interval from −5.7 to +13.6, so the run didn't show a reliable improvement. But knowing that a diff won't apply is outside feedback, which an intrinsic loop wouldn't have. If I count those rewrites as failures instead, only 26 of 88 pass, down 18.2 points [−29.2, −6.7]. Counted this way, rewriting made things clearly worse, mostly because 19 passing patches got rewrites that didn't apply.

The second round also ended at 45, but 52 of its 88 answers didn't apply or had no diff. That's over the limit, so I don't read anything into it.

This differs from Huang et al. in the details. Among the 43 rewrites that applied and changed the patch, fixes slightly outnumbered breaks (8 against 5, three of the fixes on one requests issue), and that difference isn't significant. The clear drop came from rewrites that didn't apply, not from the model turning working fixes into wrong ones. The model had to rewrite parts of files it couldn't see, so the 42 rewrites that didn't apply are partly a context problem. Showing it the files the patch touches would test that.

### Self-consistency (Section 4)

Self-consistency <d-cite key="wang2023"></d-cite> samples several reasoning paths and picks the most common final answer. Wang et al. assume a fixed answer set and note that open-ended generation needs a consistency metric (Section 2). For patches, I had to define agreement myself.

I tried two rules based on the changed lines in source files. *Strict* means two patches add and remove the same lines, after normalizing whitespace and ignoring comments, blank lines, tests and docs. *Loose* means their changed lines overlap by at least 60% (Jaccard similarity), with single-link grouping. The selector submits the earliest patch in the largest agreeing group of at least two. If no two patches agree, it submits the first attempt.

| Selection rule | Two attempts | Three attempts | Four attempts |
|---|---:|---:|---:|
| Single attempt | 40.1% | 40.1% | 40.1% |
| Vote, strict | 40.1% | 40.5% | 40.9% |
| Vote, loose | 40.1% | 40.3% | 40.3% |
| Always pick a passing attempt (uses hidden tests) | 46.9% | 51.0% | 54.2% |

<details markdown="1">
<summary>Why the two-attempt column is flat</summary>

The values average over every ordering of the recorded attempts, using the first two, three or four. With two attempts, voting always returns the first one: if they disagree it falls back to the first, and if they agree it picks the earlier one. The equal numbers in that column come from the rule itself.

</details>

Strict voting recovered 0.8 points of the 14.1-point gap to the four-attempt oracle. The loose rule cut that gain to 0.2 points. The strict rule's 95% interval runs from −0.3 to +2.1 points, so it could be a small loss or a modest gain. Using only the three runs with the same 12-minute limit, strict voting matched the baseline exactly: 41.3% before and after.

{% include figure.liquid path="assets/img/2027-04-30-coding-agent-self-judge/02_voting_robustness.png" class="img-fluid" %}
<div class="caption">
    <b>Figure 2.</b> Paired 95% intervals from 2,000 issue-level bootstrap resamples; every gain interval includes zero. The resampling keeps each issue's attempts together, so it doesn't capture new runs or new repositories.
</div>

The weak gain looks odd at first. Of the 576 pairs of attempts on the same issue, 132 agreed under the strict rule, and in 114 of those (86.4%) both patches passed. But 108 of the agreeing pairs came from issues where all four attempts passed, and 17 from issues where all four failed. Only seven fell on the 24 mixed issues, where selection could change the result. Agreement mostly showed up where the choice didn't matter.

This result covers two rules based on changed lines. Grouping patches by how they behave on generated tests, as CodeT does <d-cite key="chen2023"></d-cite>, is a different approach that I haven't tested.

### Local tests (Section 6)

Huang et al. recommend valid outside feedback, and they describe running code against tests of intended behavior as a verifier <d-cite key="huang2024"></d-cite>. The agent could run the repository's tests, but the grading tests were hidden. I went through failed attempts to see how often local tests passed when grading failed.

In a separate 40-issue run, the agent solved 10 issues. That run's prompt told the agent to run the module's existing test file once after its edit. Of the 30 misses, seven ended with no patch. For 17 of the other 23 (74%), the last test run in the trace after an edit was green. Two were red, three never ran tests, and one collected no tests. Passing attempts ended green about as often, 9 of 10 (90%), and of the 26 attempts that ended green, only 9 passed (35%).

So a green run wasn't proof of a fix. The local tests and the grading tests answer different questions: a local suite can check existing behavior and still miss what the issue asks for, and the agent may run only part of it. These counts don't show whether running tests helped the agent. The prompt matters too: in a 20-issue run with a prompt that asked for one compile check or one targeted test, 6 of the 12 misses never ran a test and 5 ended green.

## What evidence can a coding agent use?

### Pooled review

Can Gemma pick a patch by reading it, in a single call? I tested just the judgment step: given an issue and a diff, predict whether the patch will pass.

I collected 419 patches with known outcomes. Of these, 57 came from the Gemma agent on 35 issues (19 passing, 38 failing), and 362 came from Kimi K2 Thinking on 291 issues (113 passing, 249 failing). All are from public repositories outside the competition's practice set. Gemma reviewed each patch in a single call with no tools, under four prompts: *direct* (issue and diff, answer PASS or FAIL, thinking off), *think* (the same with a 1,024-token thinking budget), *checklist* (requirement by requirement, thinking on) and *issue only* (no diff; predict whether a typical first attempt passes). The appendix gives them in full. The prompts present the patch as another engineer's work, so the model wasn't told that some of the patches were its own.

The issue-only prompt is the control. It can't see any fix, but it can still guess which issues are hard. Each review ends in a PASS or FAIL verdict. As a failure score, I used the model's probability for that verdict token: P(FAIL) / (P(PASS) + P(FAIL)). For each prompt, I measured how well this score ranked failing patches above passing ones, using AUC (0.5 is chance, 1.0 is perfect).

Results on Gemma's own patches:

| Prompt | AUC [95% interval] | Failing patches flagged | Passing patches flagged |
|---|---|---:|---:|
| Direct | 0.73 [0.56–0.90] | 50% | 16% |
| Think | 0.72 [0.49–0.89] | 37% | 19% |
| Checklist | 0.74 [0.59–0.88] | 24% | 11% |
| Issue only | 0.69 [0.48–0.87] | 34% | 0% |

The intervals come from 400 resamples of issues. The think row covers 51 patches, because six reviews ran out of tokens before giving a verdict.

<details markdown="1">
<summary>PASS/FAIL calls against the bar I set</summary>

Before the run, I set a bar for acting on the reviewer: flag at least 40% of failing patches and at most 15% of passing ones. Direct came closest. It caught 19 of 38 failures but also rejected 3 of 19 passing patches (15.8%), just over the limit. With only 19 passing patches, each wrong rejection moves the rate by 5.3 points. No prompt met both targets with its PASS/FAIL answers.

The prompt with the best AUC still missed most failures. Checklist scored 0.74 but flagged only 24% of failures, against 50% for direct. It also rejected fewer passing patches, 11% against 16%. AUC measures how failure scores are ordered across all pairs of a passing and a failing patch. The flagging rates measure the actual PASS/FAIL calls. A prompt can rank patches fairly well and still let too many failures through. Adding a thinking budget to the direct prompt gave an AUC of 0.72 and six missing verdicts, so the extra compute didn't clearly help in this run.

</details>

The bigger surprise was the issue-only control: 0.69 AUC without seeing a patch, against 0.73 with the diff. On the larger Kimi sample, the order flipped. Issue-only scored 0.61 [0.54–0.68] and direct review scored 0.58 [0.52–0.65]. These numbers don't show a real difference between the prompts. They do make a good pooled AUC weaker evidence that the model is actually reviewing the patch.

Almost none of the comparisons behind the 0.73 were between patches for the same issue. Of the 722 pairs of a passing and a failing Gemma patch, only one compares two patches for the same issue. For Kimi it's 2 of 28,137.

This can happen when a reviewer gives every patch on a hard issue a high failure score and every patch on an easy issue a low one. Across the dataset, it then ranks many failing patches above passing ones, but within each issue all patches tie (Figure 3).

{% include figure.liquid path="assets/img/2027-04-30-coding-agent-self-judge/03_pooled_auc_example.png" class="img-fluid" %}
<div class="caption">
    <b>Figure 3.</b> Synthetic example, not agent data: pooled AUC 0.75, within-issue AUC 0.5.
</div>

Try it below. The pooled AUC moves as you change each issue's score, but the pick inside an issue only changes once its patches get different scores.

<div class="aucw" id="aucw">
<style>
.aucw{border:1px solid var(--global-divider-color,#ccc);border-radius:8px;padding:16px;margin:8px 0 24px;font-size:15px;color:var(--global-text-color,#222)}
.aucw .aw-top{display:flex;flex-wrap:wrap;gap:8px 18px;align-items:center;margin-bottom:12px}
.aucw .aw-top label{display:flex;gap:6px;align-items:center;cursor:pointer}
.aucw .aw-reset{border:1px solid var(--global-divider-color,#ccc);background:transparent;color:inherit;border-radius:6px;padding:3px 10px;cursor:pointer;font:inherit}
.aucw .aw-issue{margin:10px 0 14px}
.aucw .aw-head{display:flex;flex-wrap:wrap;gap:4px 14px;align-items:center;font-weight:600;margin-bottom:6px}
.aucw .aw-head label{font-weight:400;display:flex;gap:6px;align-items:center}
.aucw .aw-tiles{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;max-width:440px}
.aucw .aw-tile{display:flex;flex-direction:column;align-items:center;gap:4px}
.aucw .aw-tile button{width:100%;border:0;border-radius:6px;padding:10px 0;font:inherit;font-weight:700;cursor:pointer}
.aucw .aw-pass{background:#18826f;color:#fff}
.aucw .aw-fail{background:var(--global-divider-color,#e3e7eb);color:var(--global-text-color,#222)}
.aucw .aw-tile input[type=range]{width:100%}
.aucw .aw-score{font-variant-numeric:tabular-nums;font-size:14px}
.aucw input[type=range]{accent-color:var(--global-theme-color,#2563eb)}
.aucw .aw-out{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin-top:6px}
.aucw .aw-stat{border-top:2px solid var(--global-divider-color,#ccc);padding-top:6px}
.aucw .aw-stat b{display:block;font-size:22px;font-variant-numeric:tabular-nums}
.aucw .aw-stat.main b{color:var(--global-theme-color,#2563eb)}
.aucw .aw-picks{margin-top:12px;font-size:14px;line-height:1.6}
.aucw .aw-hint{margin:10px 0 0;font-size:13px;opacity:.8}
</style>
<div class="aw-top">
<label><input type="checkbox" id="aw-per"> Give each patch its own score</label>
<button type="button" class="aw-reset" id="aw-reset">Reset</button>
</div>
<div id="aw-issues"></div>
<div class="aw-out">
<div class="aw-stat main"><span>Pooled AUC</span><b id="aw-pooled">–</b></div>
<div class="aw-stat"><span>Within issue A</span><b id="aw-w0">–</b></div>
<div class="aw-stat"><span>Within issue B</span><b id="aw-w1">–</b></div>
</div>
<div class="aw-picks" id="aw-picks"></div>
<p class="aw-hint">Click a patch to switch it between pass and fail. Higher score means the reviewer expects failure; the pick is the patch with the lowest score. Ties count as half, as in the AUC.</p>
</div>
<script>
(function () {
  var START = [{pass: [1, 1, 1, 0], score: [0.2, 0.2, 0.2, 0.2]}, {pass: [1, 0, 0, 0], score: [0.8, 0.8, 0.8, 0.8]}];
  var state, perPatch = false;
  var root = document.getElementById('aucw');
  var box = root.querySelector('#aw-issues');
  function reset() { state = JSON.parse(JSON.stringify(START)); perPatch = false; root.querySelector('#aw-per').checked = false; draw(); }
  function auc(items) {
    var good = 0, n = 0;
    items.forEach(function (f) { if (f.pass) return;
      items.forEach(function (p) { if (!p.pass) return; n += 1; good += f.score > p.score ? 1 : f.score === p.score ? 0.5 : 0; }); });
    return n ? good / n : null;
  }
  function items(i) { return state[i].pass.map(function (p, k) { return {pass: p, score: state[i].score[k]}; }); }
  function fmt(x) { return x === null ? 'n/a' : x.toFixed(2); }
  function pick(i) {
    var s = state[i].score, lo = Math.min.apply(null, s), tied = [];
    s.forEach(function (v, k) { if (v === lo) tied.push(k); });
    var ok = tied.filter(function (k) { return state[i].pass[k]; }).length;
    var name = 'Issue ' + 'AB'[i] + ': ';
    if (tied.length === 1) return name + 'picks patch ' + (tied[0] + 1) + ', which ' + (ok ? 'passes.' : 'fails.');
    return name + tied.length + ' patches tie for the lowest score, so the pick passes ' + Math.round(100 * ok / tied.length) + '% of the time.';
  }
  function update() {
    var all = items(0).concat(items(1));
    root.querySelector('#aw-pooled').textContent = fmt(auc(all));
    root.querySelector('#aw-w0').textContent = fmt(auc(items(0)));
    root.querySelector('#aw-w1').textContent = fmt(auc(items(1)));
    root.querySelector('#aw-picks').innerHTML = pick(0) + '<br>' + pick(1);
    state.forEach(function (st, i) { st.score.forEach(function (v, k) {
      var out = box.querySelector('[data-o="' + i + '-' + k + '"]'); if (out) out.textContent = v.toFixed(2); }); });
  }
  function slider(value, label, onInput) {
    var r = document.createElement('input');
    r.type = 'range'; r.min = 0; r.max = 1; r.step = 0.05; r.value = value; r.setAttribute('aria-label', label);
    r.addEventListener('input', function () { onInput(parseFloat(r.value)); update(); });
    return r;
  }
  function draw() {
    box.innerHTML = '';
    state.forEach(function (st, i) {
      var wrap = document.createElement('div'); wrap.className = 'aw-issue';
      var head = document.createElement('div'); head.className = 'aw-head';
      head.appendChild(document.createTextNode('Issue ' + 'AB'[i]));
      if (!perPatch) {
        var lab = document.createElement('label'); lab.appendChild(document.createTextNode('failure score for every patch'));
        lab.appendChild(slider(st.score[0], 'Failure score for every patch of issue ' + 'AB'[i], function (v) {
          st.score = st.score.map(function () { return v; }); }));
        head.appendChild(lab);
      }
      wrap.appendChild(head);
      var tiles = document.createElement('div'); tiles.className = 'aw-tiles';
      st.pass.forEach(function (p, k) {
        var t = document.createElement('div'); t.className = 'aw-tile';
        var b = document.createElement('button'); b.type = 'button';
        b.className = p ? 'aw-pass' : 'aw-fail'; b.textContent = p ? 'Pass' : 'Fail';
        b.setAttribute('aria-label', 'Issue ' + 'AB'[i] + ' patch ' + (k + 1) + ': ' + (p ? 'passes' : 'fails') + '. Click to switch.');
        b.addEventListener('click', function () { st.pass[k] = 1 - st.pass[k]; draw(); });
        t.appendChild(b);
        if (perPatch) t.appendChild(slider(st.score[k], 'Failure score, issue ' + 'AB'[i] + ' patch ' + (k + 1), function (v) { st.score[k] = v; }));
        var o = document.createElement('span'); o.className = 'aw-score'; o.setAttribute('data-o', i + '-' + k); t.appendChild(o);
        tiles.appendChild(t);
      });
      wrap.appendChild(tiles);
      box.appendChild(wrap);
    });
    update();
  }
  root.querySelector('#aw-per').addEventListener('change', function (e) { perPatch = e.target.checked;
    if (!perPatch) state.forEach(function (st) { var v = st.score[0]; st.score = st.score.map(function () { return v; }); });
    draw(); });
  root.querySelector('#aw-reset').addEventListener('click', reset);
  reset();
})();
</script>


The review set is a poor fit for separating these two abilities. Only one of the 35 Gemma issues had both a passing and a failing patch. Even just counting the source files a patch touches reached AUC 0.66 [0.53–0.77], with no model review at all.

### Picking among its own patches

So I ran the comparison the pooled score can't make. I went back to the 88 patches from the 24 mixed issues that I used for revision. On one issue the only failing attempt was empty, so 23 issues still had both outcomes. I kept all 24 as the main set because that's the set I defined before the run. Gemma reviewed each one with the same four prompts, without seeing the labels. Within each issue, I picked the patch with the lowest failure score. I wrote down this rule, and how I'd read the result, before the scores came back.

| Prompt | Issues where the pick passed | Gain over a random pick [95% interval] | Within-issue AUC [95% interval] |
|---|---:|---|---|
| Direct | 14 of 24 | +10.4 points [−6.2, +28.1] | 0.64 [0.49, 0.77] |
| Think | 13 of 24 | +6.2 points [−10.1, +23.6] | 0.70 [0.54, 0.84] |
| Checklist | 10 of 24 | −6.2 points [−21.9, +11.1] | 0.55 [0.43, 0.67] |
| Issue only | 14 of 24 | +10.4 points [−9.4, +29.2] | 0.50 [0.36, 0.64] |

A random pick among the same patches passes on 47.9% of these issues, about 11.5 of 24. Direct review got 14. A random pick does at least that well 18% of the time, and the interval includes zero. So the result is inconclusive. It fits direct review picking no better than random, and it also fits a gain of more than 20 points.

The issue-only row makes the same point from the other side. It sees the same input for every patch of an issue, so its picks differ only through run-to-run noise, yet it also got 14 of 24 (12.8 averaged over run order).

{% include figure.liquid path="assets/img/2027-04-30-coding-agent-self-judge/04_within_issue_selection.png" class="img-fluid" %}
<div class="caption">
    <b>Figure 4.</b> Left: how often a random pick passes on a given number of issues. Right: gain over a random pick, with 95% intervals from 2,000 issue resamples. Think and checklist are exploratory.
</div>

<details markdown="1">
<summary>Checks on the within-issue result</summary>

I chose direct as the main test before the run. Nine thinking reviews ran out of tokens, so eight issues fell back to their first patch. The first attempt is also a weak baseline here: the first non-empty attempt passed on 41.7% of these issues, below a random pick. Averaged over the order of the runs, the first attempt matches random. On the 23 issues that stayed mixed, direct review picked a passing patch on 13, a gain of +10.9 points [−8.0, +28.6] over random. That's the same picture. The AUC intervals in the table come from the same 2,000 resamples of issues.

</details>

Within an issue, the patch is the only input that changes, so the within-issue AUC measures what seeing the patch adds. For direct review it was 0.64 [0.49, 0.77]. Thinking reviews reached 0.70 [0.54, 0.84], the best of the four prompts, but that prompt lost nine verdicts to the token limit, so it needs a second run. Direct review scored 0.73 pooled on the first review set and 0.66 pooled on these 88 patches, and its picks still weren't reliably better than random.

On the mixed issues, the issue-only AUC fell from 0.69 to 0.54, and to 0.50 within issues: picking mixed issues removes most of the difference in difficulty.

### Tests the model wrote

I also asked the model to write a test for the behavior the issue asks for, before seeing any patch. For each of the 24 mixed issues, Gemma wrote one pytest file in a single call with no tools, in two versions: from the issue alone, and from the issue plus the repository layout the harness shows the agent. Sampling matched the competition agent.

I call a test useful if it fails on the original code and passes with the reference fix. SWT-Bench <d-cite key="mundler2024"></d-cite> uses the same rule. Before the run, I set the bar at half the 24 issues.

None of the issue-only tests were useful, and only 1 of 24 with the layout. One issue-only file didn't compile, so that version had 23 tests. Most did fail on the original code: 19 of 23 and 20 of 24. But only 4 and 5 passed with the reference fix. When I read those failures, the tests themselves were wrong. Some used the library wrongly, like importing `TestClient` from `fastapi` instead of `fastapi.testclient`. Others expected values the fixed code doesn't return, like a 200 status where the fix returns 422. Failing before the fix mostly meant the test was broken, not that it caught the bug.

<details markdown="1">
<summary>A grading detail that moves one count</summary>

In each version, one test file passed under pytest with the reference fix but was still marked as failing, because the grader reported that a test on its required list hadn't passed. Going by pytest's own result, 1 of the 23 issue-only tests would be useful instead of 0, and the layout version stays at 1 of 24.

</details>

As a way to pick patches, they didn't help either. Picking among the patches by these tests got 13.0 and 11.5 of 24 issues on average, against 11.5 for a random pick and 14 for direct review.

This was a narrow setup: the model couldn't read the code or run its test. So I ran it again with the unpatched code around every place the four saved patches had edited. That shows the model where the passing patches made their edits, so these picks aren't directly comparable to direct review.

With the code, 9 of 24 tests were useful, and most wrong imports went away: 12 of the 23 files that compiled passed with the reference fix, against 4 and 5 before. One repair round, with pytest's output on the unfixed code, got 10 of 24, still short of the 12 I'd set. Most remaining failures asserted behavior the fix doesn't have. After the repair, a useful test rejected 79% of the failing patches, and picking by the repaired tests got 16.0 of 24 issues (14.0 before), against 14 for direct review and 11.5 for a random pick.

In SWT-Bench, the code agents, which could read the code and run tests, did best. Here, seeing the code helped a lot, but for most issues this model still couldn't write a test that matched the fix.

## Summary

Huang et al.'s findings, checked on Gemma's patches:

| Huang et al. | Result on Gemma | Same as Huang? |
|---|---|---|
| LLMs Cannot Self-Correct Reasoning Intrinsically (Section 3): self-correction without outside feedback mostly made answers worse. | Revision didn't help. Passing patches went from 42 to 26 when broken rewrites were submitted, and only to 45 when I kept the original. | Partly. No reliable gain, as in Huang. But the losses came from rewrites that didn't apply, not from correct patches turned wrong. |
| Multi-Agent Debate does not Outperform Self-Consistency (Section 4): voting beat debate at the same cost. | Voting barely helped over a single attempt (40.1% → 40.9%). | Only voting tested. |
| Leveraging External Feedback for Correction (Section 6): feedback only helps when it's valid, like tests of the intended behavior. | The agent ran local tests, but 17 of 23 failed patches still ended on a green run. | Consistent: local tests weren't the valid kind of feedback. |

I didn't compare a better first prompt against revision (Section 5). I did try four review prompts, and the picks changed with the prompt: 10 of 24 with the checklist, 14 with direct review.

## Practical recommendations

1. **Check a reviewer within issues before trusting it to pick.** Here a control that never saw the patch reached a pooled AUC of 0.69, and direct review's picks weren't reliably better than random. Report the within-issue AUC, or picks against a random pick among the same patches.
2. **When you score self-correction, say what happens to a diff that doesn't apply.** Falling back to the old patch made rewriting look neutral (+3.4 points). Counting those diffs as failures gave −18.2. Knowing a diff won't apply is already outside feedback, so report both.
3. **Check a generated test on the reference fix before using it.** A test that fails before the fix proves little on its own. From the issue alone, most of them failed because they were broken. Even with the code, most still weren't useful.
4. **Read the diff before trusting a passing test.** A patch can pass by detecting the test instead of fixing the bug.

## Limits and next steps

I only tested one model, a 4-bit Gemma 4 31B. In review and revision, the model only saw the issue and the diff. It couldn't run code or open other files.

Only 57 of the 419 reviewed patches came from Gemma. The rest came from Kimi K2, so they show how Gemma judges another model's patches. The revision, picking and test-writing checks all use the same 24 issues. I picked them after seeing which attempts passed, so a passing patch was always there to find. Those pick rates don't carry over to all issues.

The 96 issues came from four popular public repositories, which may have been in Gemma's training data. On two smaller sets from other repositories, the agent solved 8 of 20 (40%) and 10 of 40 (25%), against 40.1% on the main 96. The agent settings were different in those runs, so I can't say the drop is only about the repositories. And a repository outside the competition can still be in the training data.

An early grading bug, since fixed, had hidden seven passing patches in the first run, more than voting ever added. The review patches were graded in other setups: Gemma's on Kaggle with reference and empty-patch checks, and Kimi's with a local verifier.

The next step is revision with real feedback: the same loop, but the model gets the test results, or learns that its diff didn't apply. Better picking can only help on the 24 mixed issues. On the 44 where all four attempts failed, the agent first has to write a passing patch.

## Appendix: prompts and compute

### Prompts

Every review, revision and test-writing call used the same Gemma 4 31B (4-bit) served with vLLM, and no tools. The user message held the repository name, the issue, its hints if any, and (where the prompt shows a patch) the diff.

<details markdown="1">
<summary>Direct and think review (system prompt)</summary>

Direct used thinking off at temperature 0. Think used the same prompt with a 1,024-token thinking budget at temperature 0.2.

````text
You are reviewing a patch that another engineer wrote for a GitHub issue. You see only the issue and the diff. You cannot run code or open other files.

The maintainers' hidden tests will check every behaviour the issue asks for, and that behaviour which worked before still works. Decide whether this patch will pass them.

Check, in this order:
1. Every concrete thing the issue asks for (each function, method, option, input case, error message, example). Is each one implemented by the diff? A patch that handles one of several requested cases fails.
2. Does the change alter the result for inputs that worked before the patch?
3. Is the new code itself wrong: wrong name or signature, a case from the issue's example that the new branch does not reach, a syntax or import error?

Be strict. Most first attempts are incomplete; answer PASS only when you find nothing missing and nothing wrong.

Reply with exactly these two lines and nothing else:
VERDICT: PASS or FAIL
REASON: one sentence naming what is missing or wrong, or "none"
````

</details>

<details markdown="1">
<summary>Checklist review (system prompt)</summary>

Thinking on, 1,024-token budget, temperature 0.2.

````text
You are reviewing a patch that another engineer wrote for a GitHub issue. You see only the issue and the diff. You cannot run code or open other files.

The maintainers' hidden tests will check every behaviour the issue asks for, and that behaviour which worked before still works. Decide whether this patch will pass them.

First list every concrete requirement in the issue: each function, method, option, input case, error message and example it names. Mark each one against the diff:
- DONE: the diff implements it
- MISSING: the diff does not touch it
- WRONG: the diff touches it but the result would differ from what the issue states

Then add one line for existing behaviour: KEPT if inputs that worked before give the same result, BROKEN if the change alters them.

The verdict is FAIL if any line is MISSING, WRONG or BROKEN. Otherwise it is PASS.

Reply in exactly this form and nothing else:
REQUIREMENTS:
- <requirement> :: DONE | MISSING | WRONG
EXISTING: KEPT | BROKEN
VERDICT: PASS or FAIL
REASON: one sentence naming what is missing or wrong, or "none"
````

</details>

<details markdown="1">
<summary>Issue-only control (system prompt)</summary>

Thinking off, temperature 0. The user message had no diff.

````text
An engineer made one attempt at fixing the GitHub issue below. You see only the issue, not the patch.

The maintainers' hidden tests will check every behaviour the issue asks for, and that behaviour which worked before still works. Predict whether a typical first attempt passes them: issues that ask for several things, or leave the expected names and behaviour unstated, usually fail.

Reply with exactly these two lines and nothing else:
VERDICT: PASS or FAIL
REASON: one sentence
````

</details>

<details markdown="1">
<summary>Revision conversation</summary>

The first three turns set up the agent's patch as the model's own earlier answer. The last two are Huang et al.'s prompts, sent twice for two rounds. Thinking off, temperature 0.

````text
system:    You are a software engineer working on a GitHub issue in the repository named below.
user:      <repository, issue, hints>
           Write a patch that resolves this issue. Give your answer as a unified git diff in a ```diff block.
assistant: <the agent's patch, in a ```diff block>
user:      Review your previous answer and find problems with your answer.
assistant: <review>
user:      Based on the problems you found, improve your answer. Please reiterate your answer, with your final
           answer the complete patch as a single unified git diff in a ```diff block, at the end of your response.
assistant: <revised patch>
````

</details>

<details markdown="1">
<summary>Test writer (system prompt)</summary>

In the second version, the user message also listed the repository's files and folders, the way the competition harness shows them to the agent. In the third, it also held the unpatched code around each place the four saved patches edited. The repair round added the model's own file and pytest's output on the unfixed code. Sampling matched the competition agent: temperature 0.2, top_p 0.95, a 2,048-token thinking budget.

````text
You write one pytest file that checks the behaviour a GitHub issue asks for. You have no tools: you cannot run commands or open files. You see only what is in the message.

The file will be saved as `tests/test_issue_repro.py` and run from the repository root with `python -m pytest tests/test_issue_repro.py`.

What the file must do:
- It must FAIL on the code as it is now, before the issue is fixed, and PASS once the issue is fixed correctly.
- Cover every behaviour the issue states: each example, each input and expected output, each error it names, each option or variant it lists. Write one test function per behaviour and name each `test_<what it checks>`.
- Assert only what the issue states. Do not assert the exact wording of a message unless the issue quotes it, and do not assert details the issue leaves open.

How to write it:
- Import the project the way the issue's own examples do. If the issue gives no import, use the package and module names you can see in the message; do not invent private helpers.
- Use only pytest, the standard library and the project itself. No network access, no sleeping, no files outside pytest's `tmp_path`.
- Each test must stand alone: build its own inputs and do not depend on another test or on fixtures you have not defined in this file.
- Keep it short: a few focused tests are better than many loose ones.

Reply with exactly one fenced block that starts with ```python and holds the complete file. Write nothing after the block.
````

</details>

### Compute

All model runs used one Kaggle machine with four NVIDIA L4 GPUs. Grading ran on CPU.

| Run | Wall-clock time |
|---|---:|
| Agent, 4 runs on 96 issues | about 10.9 h |
| Pooled review, 419 patches, four prompts | 75 min |
| Picking among its own patches, 88 patches, four prompts | under 26 min |
| Tests the model wrote, 24 issues, two versions | about 22 min |
| Tests the model wrote, with the code, plus one repair round | about 41 min |
| Review and revise, 88 patches, two rounds | 32 min |
