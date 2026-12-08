---
layout: distill
title: "What a Leaderboard Row Leaves Out: Crash Rules and Unrecorded Graders in Agent Benchmarks"
description: "An agent's leaderboard score depends on two things its row rarely records: what happened to attempts that crashed, and which model graded the run. On the last public snapshot of the Terminal-Bench 2.0 board, the rule for crashed attempts moves a few rows by dozens of places; on τ²-bench, most rows do not state it; and across benchmarks, the models that grade or play the user go unrecorded. Three facts on each row, most proposed before, would make these gaps visible."
date: 2027-04-30
future: true
htmlwidgets: true
hidden: true

authors:
  - name: Anonymous

bibliography: 2027-04-30-what-a-leaderboard-row-leaves-out.bib

toc:
  - name: "1. One row, three scores"
  - name: "2. Terminal-Bench 2.0: the crash rule moves ranks"
    subsections:
      - name: "How much ranks move"
      - name: "Which rule did each row use?"
      - name: "Why harnesses differ"
      - name: "The rebuilt board"
  - name: "3. τ²-bench: what a live board records"
  - name: "4. When a grader model is switched off"
  - name: "5. What a row should record"
  - name: "6. Related work"
  - name: "7. Conclusion"
    subsections:
      - name: "Limitations"
      - name: "Code and data"
---

## 1. One row, three scores

On the Terminal-Bench 2.0 leaderboard as archived on 26 August 2026, IndusAGI, running the model MiniMax-M2.7, sat at **45.1%**, rank 70 of 142. Its own result files are consistent with any score from **34.4%** to **58.9%**, a range that spans every row ranked between 48 and 96.

Terminal-Bench 2.0 <d-cite key="merrill2026terminalbench"></d-cite> tests coding agents in a sandboxed Linux computer: each task asks the agent to get something done at the command line, and automated tests check the result. Each attempt is a **trial** (we use the more general term **episode**). The IndusAGI row has 445:

- **153 passed** and **183 failed**;
- **109 ended without a score**, for example because the sandbox failed to start. We call them **unscored**.

Count the 109 as failures and the row scores 153/445 = **34.4%**; leave them out and it scores 153/336 = **45.5%**; if every one would have passed, it is (153+109)/445 = **58.9%**. The published 45.1% matches neither standard rule, and the row does not say which it used.

<iframe src="{{ 'assets/html/2027-04-30-what-a-leaderboard-row-leaves-out/crash_rule_slider.html' | relative_url }}" title="Interactive figure: IndusAGI score and rank under each crash rule" frameborder='0' scrolling='no' height="430px" width="100%"></iframe>
<div class="caption">
Figure 1. The slider sets how many of the 109 unscored trials count as passes. Dropping them changes the denominator instead, so the “drop” tick only marks where that score falls on the same scale. The buttons jump to the two standard rules, the published value and the upper bound where every unscored trial passes. Each circle is one of the 142 published accuracies. Dashed line: the row as published. Blue line: the score under your choice.
</div>

These are bounds the files allow, not estimates of the agent's skill. The choice between them, which we call the **crash rule**, is one of two things a leaderboard row rarely records. The other is the model inside the evaluation: on many benchmarks a language model judges the answers (a **grader**) or plays the person the agent talks to (a **simulated user**), and rows rarely say which model.

<iframe src="{{ 'assets/html/2027-04-30-what-a-leaderboard-row-leaves-out/row_flow.html' | relative_url }}" title="Diagram: five steps from an episode to a published leaderboard row, and which of them the row records" frameborder='0' scrolling='no' height="260px" width="100%"></iframe>
<div class="caption">
Figure 2. How one episode becomes part of a published row. In the rows we audited, only the last step is always recorded.
</div>

**In short:**

- **The crash rule moves ranks.** On the last version of the Terminal-Bench 2.0 board with public result files, most rows move a place or so between rules, but 6 of the 48 we could check move 10 places or more.
- **Rows on one board are consistent with at least three scoring rules.**
- **On a live board, τ²-bench, most rows do not state their crash rule,** and a quarter of those that publish files cannot be reproduced from them.
- **Grader models get switched off, and scores break quietly.** Of 16 widely used agent benchmarks, 9 use a model to grade answers or play the user, and only 1 records and checks which; pointed at a switched-off model, 4 of 7 graders failed without a visible signal.
- **Earlier work has proposed the fields that would close these gaps;** three of them would have caught these gaps, and published rows still lack them.

**What we audit.** Our subject is the leaderboard, not the benchmark paper behind it. A paper reports its authors' own controlled runs; a leaderboard pools runs that many teams submit from their own setups, and it is in that pooling that the bookkeeping goes missing. We checked rows of three leaderboards against the files behind them (Terminal-Bench 2.0, τ²-bench <d-cite key="barres2026tau2"></d-cite> and SWE-bench Verified <d-cite key="jimenez2024swebench,openai2024sweverified"></d-cite>), and read the code of 16 benchmarks and 12 harnesses, the programs that run them, as of 3–4 December 2026.

**How the post is organised.** *Section 2* takes Terminal-Bench 2.0 and the crash rule; *Section 3* takes τ²-bench, the board that is still live; *Section 4* shows what happens when a grader model is switched off; *Section 5* says what a row should record, building on earlier proposals; *Sections 6 and 7* cover related work and the limits.

## 2. Terminal-Bench 2.0: the crash rule moves ranks

The Terminal-Bench paper runs each model on each task at least five times and reports resolution rates with 95% confidence intervals <d-cite key="merrill2026terminalbench"></d-cite>; it does not say how trials that end in an error count.

### How much ranks move

For each of the 48 rows whose public result files match a row of the August board, we computed its rank among all 142 published scores under the two rules, holding the other rows at their published values.

<iframe src="{{ 'assets/html/2027-04-30-what-a-leaderboard-row-leaves-out/rank_shift.html' | relative_url }}" title="Interactive figure: rank of each Terminal-Bench 2.0 row under the two crash rules" frameborder='0' scrolling='no' height="590px" width="100%"></iframe>
<div class="caption">
Figure 3. Each line is one of the 29 rows (of 48) whose rank differs between the two rules: orange if unscored trials count as failures, blue if they are dropped. IndusAGI with MiniMax-M2.7 is the row with 109 unscored trials. Each row is re-scored on its own; the other 141 keep their published values. Hover a row for its scores.
</div>

- **Most moves are small.** 29 of the 48 rows change rank at all, the median move across all 48 rows is one place, and only 48 of the 1,128 pairs of rows would swap order.
- **A few are large, and they are the rows with many crashes.** 8 rows move 5 places or more, 6 move 10 or more and 3 move 20 or more. grok-cli would rank 86th or 37th; IndusAGI 96th or 70th.

Crashes are common but usually few, here and on the other two boards: 38 of these 48 rows have at least one unscored trial, but only 4 lose more than 5%. SWE-bench Verified avoids the question with a fixed rule: unscored instances count as failures out of all 500.

<iframe src="{{ 'assets/html/2027-04-30-what-a-leaderboard-row-leaves-out/crash_prevalence.html' | relative_url }}" title="Interactive figure: share of unscored episodes per row on three leaderboards" frameborder='0' scrolling='no' height="310px" width="100%"></iframe>
<div class="caption">
Figure 4. Each dot is one row (on τ²-bench, one row and domain), placed at the share of its scheduled episodes that ended without a score.
</div>

### Which rule did each row use?

75 submissions published their result files, and 48 of them match exactly one row of the archived board. For each, we asked which rule reproduces its published value:

| Published value consistent with | Rows, of 48 |
|---|---|
| Counting unscored trials as failures | 18 |
| Dropping unscored trials | 1 |
| Both rules (no unscored trials) | 9 |
| Neither rule | 20 |

All 48 were published while Harbor, the harness that runs Terminal-Bench 2.0, counted crashed trials as failures by default. Matching a rule shows that a value is consistent with it, not that the submitter chose it.

<iframe src="{{ 'assets/html/2027-04-30-what-a-leaderboard-row-leaves-out/tb2_intervals.html' | relative_url }}" title="Interactive figure: Terminal-Bench 2.0 published values against their result-file intervals" frameborder='0' scrolling='no' height="670px" width="100%"></iframe>
<div class="caption">
Figure 5. Each line is one of the 48 matched rows, from counting every unscored trial as a failure (left) to counting it as a pass (right). The marker is the published value; its shape and colour say which rule reproduces it to within ±0.05 points. The four named rows have published values outside what their files allow.
</div>

The 20 rows that match neither rule are the rows with many crashes: all 12 rows with 10 or more unscored trials are among them, against 8 of the 36 with fewer. (This and two related checks are exploratory: we wrote them down before running them, but after seeing that these rows crash more. All three held.) An exploratory check finds a third rule: **per-task averaging**, which drops unscored trials, takes each task's pass rate and averages across tasks. It differs from pooling when crashes leave tasks with unequal numbers of scored trials, and it reproduces **7 of the 20**, including grok-cli, whose 200 unscored trials give a per-task average of exactly its published 57.3. The other 13 stay unexplained, IndusAGI among them (its per-task average is 45.17, against a published 45.1); re-runs before publication or files captured at a different time from the board could account for them. For four of them, at least, the files and the board must come from different runs: their published values fall outside the range their own files allow under any of the three rules. They are MAYA-V2 (72.1, against the only possible 71.91), Ante (69.4, against 64.7 to 65.2), Bash Agent (19.3, against 16.2 to 18.7) and CodeBrain-1.5 (75.8, against 81.4 to 81.8).

So the board's values are consistent with at least three scoring rules, and no row says which.

### Why harnesses differ

We followed four kinds of failure (an error from the agent's model, a sandbox crash, a grader crash, a step or time limit) through the default configuration of 12 harnesses: the reference harnesses of nine benchmarks, plus Harbor, HAL (the harness behind the Holistic Agent Leaderboard <d-cite key="kapoor2026hal"></d-cite>) and Inspect AI (the UK AI Security Institute's evaluation framework).

<iframe src="{{ 'assets/html/2027-04-30-what-a-leaderboard-row-leaves-out/crash_fates.html' | relative_url }}" title="What 12 harnesses do with a crashed episode" frameborder='0' scrolling='no' height="320px" width="100%"></iframe>
<div class="caption">
Figure 6. When the sandbox crashes, 5 of the 12 harnesses drop the episode, 6 keep it as a failure (or grade its error text as the answer), and Inspect AI stops the run unless errors are allowed. Three first re-run the episode and keep the last attempt. As of the versions we read.
</div>

- **Rules change between versions.** Harbor counted a trial whose tests never produced a score as a failure until 7 November 2026, when changes merged that day made scores count only trials with a valid reward <d-cite key="harborpr4147,harborpr4144"></d-cite>. The rows above all predate the change, so it does not explain their differences; it shows that a row's rule depends on a harness version the leaderboard does not record.
- **A crashed grader never gets its own outcome.** The episode becomes a failure or disappears, although the agent acted and nothing judged it.
- **Re-running helps the agent.** Three harnesses re-run a crashed episode and keep the last attempt, which gives an agent extra tries on exactly the tasks that crash <d-cite key="chhabra2026invalid"></d-cite>.

**The full crash-rule table (12 harnesses).**

"Excluded" means dropped from the denominator; "graded as answer" means the error text is scored as the agent's output; "inferred" means the code path was followed but not run. A second reader, blind to our table, re-classified the two crash columns and the denominators: 22 of the 24 crash cells agreed, and all 12 denominators did.

| Harness | Agent API or environment error | Grader or judge crash | Step or time limit | Denominator | Count recorded? |
|---|---|---|---|---|---|
| τ²-bench | Whole episode re-run up to 3 more times, then excluded (in our probe, with pandas 3 or later the $$\text{pass}^k$$ metric instead counts the excluded episode as a failure) | Re-run, then excluded (probed) | Reward 0, not graded | Scored episodes | In run output only |
| Harbor | Infrastructure, API and verifier errors: excluded since 7 Nov 2026 (counted as failures before); timeouts, context limits, refusals: graded | Excluded (since 7 Nov 2026) | Agent timeout: graded | Trials with valid reward | Yes |
| OSWorld | API error: empty reply, scored on final state; environment crash: excluded | Missing file: failure; else excluded | Graded on final state | Tasks with a result | Yes (printed) |
| WebArena | Model-API error: excluded; error inside a step: returned to the agent | Excluded (probed) | Stops, then graded | Evaluated tasks | No count |
| MCP-Bench | Whole task re-run (up to 3), then excluded | Left out of judge averages; still counted in task success | Round limit: graded; timeout: re-run, then excluded | Completed with verdict | Execution failures only |
| Inspect AI | Run aborts; if errors tolerated, excluded | Same as agent error | Graded (no limits by default) | Completed samples | Total only |
| BFCL | Error text graded as answer | Decoder error: failure; other exceptions stop the evaluation (inferred) | Step limit: failure | All entries | No count |
| AppWorld | Run aborts; context or filter errors: failure | In a test: failure; else aborts | Graded on final state | All tasks | No |
| SWE-bench | Build, patch or test errors: failure | Unparseable log: failure | Test timeout: failure | All instances | Yes, the fullest |
| Terminal-Bench 1.x | Failure unless tests still pass | Failure | Agent timeout: graded | All trials | Per trial only |
| HAL | Re-run (up to 3) on transient errors; leftover error text graded as answer | SWE-bench grader: aborts; others undetermined | Re-run up to 3 times, then graded | Varies | No count |
| AgentDojo | Some errors: failure and counted as a successful attack; others abort | Run aborts (inferred) | Stops at 15 iterations, graded | All tasks | No |


### The rebuilt board

On 3 November 2026 the board was rebuilt. Every row now divides its successes by the same 330 trials, which rules out dropping crashed trials. It does not say how many of the 330 crashed, or whether crashed trials were counted as failures or re-run, and we found no public result files for its rows; until 15 May 2026, by contrast, teams could publish theirs in a public Hugging Face folder. Its 69 rows are also largely different entries, mostly the labs' own agent products, so they cannot be compared with the August rows. The August board is the last version anyone can check against files.

## 3. τ²-bench: what a live board records

τ²-bench is live and still publishes the outcome files behind most rows, so its gaps are current. Crashes are rare (16 of 127 row–domains, a row's result on one task domain, have any), but the rows record little about how they were scored.

- **A quarter of the rows with files cannot be reproduced from them.** Of 86 listed rows, 66 host outcome files, and re-scoring them reproduces the published value for 50: all 39 voice rows, but only 11 of 27 text rows. Maintainers confirmed two causes: trajectory files left stale after a score was updated <d-cite key="issue270tau2"></d-cite>, and a listed run made with the wrong reasoning setting <d-cite key="issue238tau2"></d-cite>.
- **Most rows do not state their crash rule, and it reorders them.** Of 75 rows in the older file format, 69 do not say how crashes were counted. One row that counted 20 retail crashes as failures would rise from 75.88 to 79.24 under the library's default of dropping them, above its neighbour's 76.75. τ²-bench's own v1.0.1 release notes say the opposite for the leaderboard, which counts such errors as failures <d-cite key="tau2release101"></d-cite>.
- **Its simulated user goes unrecorded.** τ²-bench checks most tasks against the final database state, but plays every customer with a language model, and 7 of the 46 rows across its text and older views do not name which; the paper itself reports hand-annotated simulator error rates of 40% in retail and 47% in airline, of which 12% and 13% stop the task from being solved <d-cite key="barres2026tau2"></d-cite>.

Some τ²-bench checks also use a model as judge. Does replacing it move scores? We re-graded 640 saved transcripts three times, with the old judge (`gpt-4.1-2025-04-14`), the old judge again, and the successor the newer τ²-bench code adopted (`gpt-5.4-mini-2026-03-17`), following the design of Ali <d-cite key="ali2026judge"></d-cite>. The successor changed 28 verdicts against 7 for the repeat, a 3.3-point excess whose point estimate met the 3-point threshold we set in advance, though its 95% interval (1.7 to 5.0) does not rule out a smaller effect; a second successor and a LongMemEval test fell just short. The effect is modest, and we cannot say which judge is right. The gap is that nothing in the row says which models produced its number.

## 4. When a grader model is switched off

We searched the scoring code of 16 widely used agent benchmarks for calls to a language model, and looked up each default model on the providers' deprecation pages <d-cite key="openai2026deprecations,microsoft2026retirement"></d-cite>.

- **9 of the 16 use a model, as grader or simulated user:** τ²-bench and τ-bench <d-cite key="yao2025taubench"></d-cite> (customer service), MCP-Bench <d-cite key="wang2026mcpbench"></d-cite> and MCP-Universe <d-cite key="luo2025mcpuniverse"></d-cite> (tool use), LongMemEval <d-cite key="wu2025longmemeval"></d-cite> (memory), and WebArena <d-cite key="zhou2024webarena"></d-cite>, VisualWebArena <d-cite key="koh2024visualwebarena"></d-cite>, Mind2Web 2 <d-cite key="gou2025mind2web2"></d-cite> and BrowseComp <d-cite key="wei2025browsecomp"></d-cite> (web).
- **As of 3 December 2026, all 9 had a default model scheduled to retire by 14 January 2027,** and 5 had already lost one. On τ²-bench, 9 of the 46 rows name a simulated user that is retiring, so after January they cannot be re-run with the model that produced them.
- **Only 1 of the 9 records and checks its grader:** LongMemEval stores the judge's id and refuses results graded by any other.

**The 9 model-instrumented benchmarks: role, default model, recording and shutdown date.**

| Benchmark | Instrument role | Default model | Recorded in results? | Shutdown |
|---|---|---|---|---|
| τ²-bench 1.x | Simulated user; retail judge (40 of 114 retail tasks) | gpt-4.1-2025-04-14 | User: optional field, empty in 7 of 46 rows. Judge: no field | 14 Jan 2027 |
| τ²-bench 2.0 | Simulated user (custom runs) | gpt-4.1-2025-04-14; released preset: gpt-5.5 | As 1.x | 14 Jan 2027; preset: none |
| τ-bench | Simulated user | gpt-4o (alias) | In file names only | 14 Jan 2027 (an older snapshot went on 23 Oct 2026; the alias still works) |
| MCP-Bench | Judge (Azure, hard-coded) | o4-mini | README footnote | Already |
| MCP-Universe | Judge; HLE add-on judge | gpt-4.1; o3-mini-2025-01-31 | No | 14 Jan 2027; HLE already |
| LongMemEval | Judge, every question | gpt-4o-2024-08-06 | Yes; metric script asserts the id | 14 Jan 2027 |
| WebArena | Fuzzy-match grader (118 of 812 tasks) | gpt-4-1106-preview | No: hard-coded | Already |
| VisualWebArena | Fuzzy-match grader (46 of 910 tasks) | gpt-4-1106-preview | No: hard-coded | Already |
| Mind2Web 2 | Agent-as-a-judge | o4-mini | Not on the leaderboard page | Already |
| BrowseComp | Answer grader | gpt-4.1-2025-04-14 | No | 14 Jan 2027 |


Retiring models is routine. Recording the grader does not bring a retired model back, but it tells readers which rows can no longer be re-graded. Repeating the census on four benchmark lists compiled by others, the pattern holds in two (HAL <d-cite key="kapoor2026hal"></d-cite> and Harbor's benchmark adapters), breaks in one (`inspect_evals`, where most graders default to the evaluated model itself), and is borderline in the fourth, the agent benchmarks of the NeurIPS 2025 Datasets and Benchmarks track.

Retirement matters because of what happens next. Every call to a switched-off model returns an error, so the grader fails on every episode it judges, and what happens next depends on the grader's code. We pointed seven graders at a switched-off model, on saved outputs:

<iframe src="{{ 'assets/html/2027-04-30-what-a-leaderboard-row-leaves-out/retired_judge.html' | relative_url }}" title="Three ways a grader fails when its judge model is shut down" frameborder='0' scrolling='no' height="270px" width="100%"></iframe>
<div class="caption">
Figure 7. A retired grader fails in three ways. A hang stops the run where an operator can see it; the other two change the score without recording how many verdicts are missing.
</div>

- **Dropped, with no count (WebArena, τ²-bench, MCP-Bench).** Fed the reference answer itself for 3 tasks, WebArena's grader raised an error and none of the 3 perfect answers reached the average.
- **Hung (LongMemEval, BrowseComp, Mind2Web 2).** The grader retries without limit, so at least the run visibly stalls.
- **Marked wrong (MCP-Universe).** After repeated retries the grader returns nothing, which is read as a wrong answer: "42" for 6×7 was marked incorrect.

## 5. What a row should record

Earlier work has already proposed most of what a row needs <d-cite key="masters2026rollout,chhabra2026invalid,liu2026silent,nasermoghadasi2026twelve,ghosh2026evalcards,zhu2025abc"></d-cite>, and Harbor's maintainers are discussing showing scored, errored and missing task counts next to scores <d-cite key="harborpr4522"></d-cite>. What we add is evidence on which fields matter most. Three would make most of the gaps above visible, as a short **provenance block** on each row:

1. **Each grader's model id and the provider API it was called through.**
2. **The planned and scored episode counts, and the result files they come from** (a dataset revision or checksum).
3. **The scoring rule:** what happened to unscored episodes, from a fixed list (`fail`, `exclude`, `rerun-then-exclude`, `rerun-keep-last` or `abort`), and whether scored trials were pooled or averaged per task.

Two details are, as far as we know, new for leaderboard rows: the provider API in field 1, and the grader's announced shutdown date on the day of the run, which tells a reader whether the row can still be re-graded. Ali <d-cite key="ali2026judge"></d-cite> already recommends recording which model actually answered.

The block would not by itself explain IndusAGI's 45.1%, which no rule we tried reproduces. It would make the mismatch visible: a recorded rule that does not reproduce the published number from the published files is itself a warning sign.

The harness should write the block, since it knows all three values for the runs it executed; a leaderboard that later re-scores or replaces a row should update it. A leaderboard can then refuse submissions without it, as LongMemEval's script already refuses foreign judges. For IndusAGI, with the harness version added because rules change between versions:

```yaml
provenance:
  harness: harbor@<commit>   # crash rules change between versions
  instruments: []            # graded by tests, no model
  episodes:
    planned: 445
    scored: 336              # 153 pass, 183 fail
    unscored: 109
    results: harborframework/terminal-bench-2-leaderboard@572b261
  unscored_rule: <one of the five values above>
  averaging: <pooled or per-task>
  published_score: 45.1     # no rule we tried reproduces it
```

<iframe src="{{ 'assets/html/2027-04-30-what-a-leaderboard-row-leaves-out/provenance_block.html' | relative_url }}" title="The IndusAGI row with and without the three provenance fields" frameborder='0' scrolling='no' height="350px" width="100%"></iframe>
<div class="caption">
Figure 8. Field 2, with its pass count, gives the score under each rule in Section 1 (34.4%, 45.5% and 58.9%). The blank is the one field only the harness or submitter can fill: which rule produced the published 45.1%.
</div>

Three practices follow: give a crashed grader its own outcome instead of a failure or a missing row; store the grader's responses with each saved transcript; and when a grader is replaced, re-grade a sample of saved transcripts with both and publish the difference.

## 6. Related work

Each part of this post has precedents. **Rules that change scores:** Rollout Cards <d-cite key="masters2026rollout"></d-cite> show that changing only the reporting rule can move a score by up to 20.9 points and invert rankings; Chhabra <d-cite key="chhabra2026invalid"></d-cite> shows that, under its assumptions, re-running invalid runs until they succeed biases results; Liu <d-cite key="liu2026silent"></d-cite> finds that ungraded episodes stored as failures reorder rows on HAL, and that re-grading saved trajectories under a newer evaluator reorders a leaderboard; a public pre-registered audit asks which of τ²-bench's two documented pass^k conventions governs its published figures <d-cite key="mullett2026passk"></d-cite>; and related checks appear in <d-cite key="gao2026bounds,yang2026multiverse,zhu2025abc,bhatti2026steplimit"></d-cite>. **Graders that change:** Ali <d-cite key="ali2026judge"></d-cite> measured forced judge replacements on non-agent benchmarks with the repeat-the-old-judge design we use, and <d-cite key="zhang2026versionshift,gaonkar2026trace,li2026frozen"></d-cite> study grader versions and agent trajectories. Liu's audit is the closest to ours. We differ in three ways: we check a third board, Terminal-Bench 2.0, row by row against its files; we trace each row's possible rule to harness code at named versions; and we test what happens when the grader model is gone rather than wrong. **Reporting fields:** Rollout Cards, Liu and Chhabra propose the fields Section 5 builds on, and Tan et al. <d-cite key="tan2026harness"></d-cite> find that the public records of Terminal-Bench 2.0 and SWE-bench Verified cannot separate harness from model effects: no top-20 entry passed their comparability screen.

What this post adds is evidence rather than a new standard: a measurement on an archived leaderboard snapshot of how much the crash rule moves published ranks, traced to harness code at named versions, together with the link between grader retirement and the crash rule.

## 7. Conclusion

For anyone **reading a leaderboard today**, three checks go a long way:

- find the planned and scored counts in the row's files;
- compute the range from counting unscored episodes as failures to counting them as passes;
- find out which model graded the row.

A leaderboard promises that its numbers can be compared and reproduced, and both promises rest on bookkeeping the row does not show. The IndusAGI row we opened with could sit anywhere from 48th to 96th; three recorded facts would have narrowed that to one rule, or shown that its files and the board disagree.

### Limitations

- **A snapshot.** The Terminal-Bench analysis uses the last version of the board with public result files (26 August 2026); the rebuilt board cannot be checked.
- **Which rows we could check.** Only 48 of the 142 August rows could be matched to public files, and they may not be typical of the rest; 4 of the 48 have published values their files cannot produce.
- **What we chose.** The 16 benchmarks and 12 harnesses were chosen by hand, and code was read at one version each.
- **Modest grader effects.** Only one of three judge-replacement tests met its threshold, and 13 of the 20 unmatched Terminal-Bench rows remain unexplained.

### Code and data

The code and data are at [https://anonymous.4open.science/r/leaderboard-row-leaves-out-816C/](https://anonymous.4open.science/r/leaderboard-row-leaves-out-816C/). The August Terminal-Bench 2.0 board is preserved by the Internet Archive's Wayback Machine (snapshot `20260826113700`), and its result files are the public Hugging Face dataset `harborframework/terminal-bench-2-leaderboard` at revision `572b261`.
