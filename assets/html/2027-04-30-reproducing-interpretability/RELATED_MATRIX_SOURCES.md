# Related-work matrix: activity definitions, evidence and scale

V16 · 5 December 2026 · 11 works · 77 coverage cells · 11 scale entries.

[Table 1](table1.md) · [Machine-readable table](related_matrix.json)

## Reading the table

✓ = explicit methodological coverage; △ = partial or adjacent coverage; — = no qualifying coverage documented.

Each activity entry names its evidence type: proposed procedure, benchmark requirement or reported implementation. Scale retains the source’s units and separates benchmark inventory from evaluated or executed work.

## Column definitions

### Run & verify artifacts

Execute released or reconstructed artifacts and verify that the code, configuration and recorded outputs match the specified experiment.

Explicit coverage includes execution and output verification. Inspecting supplied traces without a complete execution chain is partial coverage. Evidence type states whether the procedure is proposed, required by a benchmark, or implemented.

### Trace missing materials

Locate and identify the code, data, weights, configurations or supporting records required for the investigation, including specific availability gaps.

Locating material sources and tracing specific gaps qualifies. Artifact collection or package-local dependency checks alone give partial coverage.

### Check measurement (M)

Check whether the measurement operation, metric, endpoint or experimental object represents the property stated in the scientific claim.

The method must address whether the measured quantity supports the stated property. Faithful implementation or numerical recomputation alone belongs to execution verification. Proposed and implemented procedures have separate evidence labels.

### Check independence (I)

Trace whether information used for evaluation influenced method construction, selection or tuning.

Explicit procedures tracing evaluation information into selection or method construction qualify. Their implementation status is stated separately.

### Test scope & retained behavior (G)

Test where a conclusion holds across conditions, or evaluate the target effect together with retained capabilities and other important outcomes.

Scope and sensitivity tests, or joint target/retained-outcome evaluation, qualify by their stated function. Each cell identifies the conditions actually covered and the evidence type.

### Verify causal comparisons (C)

Check whether intervention states and component comparisons identify the intended effect, using suitable controls and restoration where applicable.

A specified component ablation covers this category. Merely detecting an unexecuted arm belongs to execution verification. Statistical causal-estimation diagnostics provide adjacent coverage and are identified as such.

### Interpretability focus

Interpretability claims and their experimental objects are the primary domain of the study or workflow.

This column records the research domain.

### Scale

Reported evaluation scope, with papers, tasks, rubric checkpoints and artifact checks identified separately.

Counts retain their reported units and distinguish benchmark inventory, attempted work and actual execution.

## PaperBench

<a id="r09-run_verify"></a>

### Run & verify artifacts · ✓

**Evidence type:** Reported implementation.

Fresh executions produce logs and outputs checked against author-developed replication requirements.

[Primary source](https://arxiv.org/html/2504.01848v1) · §§2.1–2.4.

<a id="r09-materials"></a>

### Trace missing materials · —

**Evidence type:** No qualifying coverage documented.

Author repositories are excluded; the task does not trace missing author releases.

[Primary source](https://arxiv.org/html/2504.01848v1) · §§2.1, 2.5.

<a id="r09-m"></a>

### Check measurement (M) · —

**Evidence type:** No qualifying coverage documented.

Implementation grading checks conformity to specified metrics, without evaluating whether those metrics substantiate the scientific claim.

[Primary source](https://arxiv.org/html/2504.01848v1) · §2.4 Code Development requirements.

<a id="r09-i"></a>

### Check independence (I) · —

**Evidence type:** No qualifying coverage documented.

Hidden rubrics protect benchmark scoring; source-study selection-to-evaluation leakage is not investigated.

[Primary source](https://arxiv.org/html/2504.01848v1) · §2.1; §7 Contamination.

<a id="r09-g"></a>

### Test scope & retained behavior (G) · ✓

**Evidence type:** Benchmark requirement.

A rubric requirement covers comparisons across model, dataset and fine-tuning configurations. This source specifies the graded task; it is not a report that this particular comparison was completed.

[Primary source](https://arxiv.org/html/2504.01848v1) · §2.4 Result Match and Execution requirements.

<a id="r09-c"></a>

### Verify causal comparisons (C) · ✓

**Evidence type:** Benchmark requirement.

A rubric requirement covers removing the frequency-prior component and comparing forecasting performance. This is explicit task coverage, not evidence that this particular ablation was completed.

[Primary source](https://arxiv.org/html/2504.01848v1) · §2.4 Result Match and Execution requirements.

<a id="r09-interpretability"></a>

### Interpretability focus · —

**Evidence type:** Research domain.

The benchmark addresses general machine-learning replication.

[Primary source](https://arxiv.org/html/2504.01848v1) · Abstract; §3 Dataset.

<a id="r09-scale"></a>

### Scale

20 papers evaluated  
6 models × 3 attempts per paper

The displayed paper count is both benchmark scope and actual main-evaluation scope. Attempts include failures; the row does not claim 20 successful reproductions. Additional scaffold and human-baseline experiments are outside the short display.

- **20 papers:** Benchmark test papers, all included in the main experiment.
- **6 model backends:** BasicAgent backends evaluated in the main experiment.
- **3 attempts per paper per model:** Reported repetition count in the main experiment.
- **8,316 gradable rubric tasks:** Benchmark grading requirements; not executed experiments or successful reproductions.

[Primary source](https://arxiv.org/html/2504.01848v1) · §5.2 Main Experiment; Abstract; §3 Dataset.

The main experiment names six model backends and evaluates all 20 papers three times per model. The abstract separately counts 8,316 grading tasks.

## CORE-Bench

<a id="r10-run_verify"></a>

### Run & verify artifacts · ✓

**Evidence type:** Reported implementation.

Agents run supplied capsules; extracted results are checked against successful reference executions.

[Primary source](https://arxiv.org/html/2409.11363v2) · Figure 1; §§2.1–2.2.

<a id="r10-materials"></a>

### Trace missing materials · —

**Evidence type:** No qualifying coverage documented.

Tasks start from curated reproducible capsules; missing author releases are not searched.

[Primary source](https://arxiv.org/html/2409.11363v2) · §2.1; Table 2.

<a id="r10-m"></a>

### Check measurement (M) · —

**Evidence type:** No qualifying coverage documented.

Questions test execution and output extraction, not the scientific suitability of the original measurement.

[Primary source](https://arxiv.org/html/2409.11363v2) · §2.1; Appendix D.2.

<a id="r10-i"></a>

### Check independence (I) · —

**Evidence type:** No qualifying coverage documented.

No source-study selection-to-evaluation leakage investigation is reported.

[Primary source](https://arxiv.org/html/2409.11363v2) · §2.1; Appendix D.2.

<a id="r10-g"></a>

### Test scope & retained behavior (G) · —

**Evidence type:** No qualifying coverage documented.

Difficulty and agent comparisons evaluate benchmark performance, not source-claim boundaries.

[Primary source](https://arxiv.org/html/2409.11363v2) · §§2.1, 4.

<a id="r10-c"></a>

### Verify causal comparisons (C) · —

**Evidence type:** No qualifying coverage documented.

The reported task checks capsule outputs rather than executing component-effect or causal-identification tests.

[Primary source](https://arxiv.org/html/2409.11363v2) · §2.1; Appendix D.2.

<a id="r10-interpretability"></a>

### Interpretability focus · —

**Evidence type:** Research domain.

Capsules span computer science, medicine and social science.

[Primary source](https://arxiv.org/html/2409.11363v2) · Abstract.

<a id="r10-scale"></a>

### Scale

45 test papers / 135 tasks  
90 papers in the benchmark

135 denotes evaluation tasks, not 135 successful code executions. Easy tasks provide previously generated outputs; Medium and Hard require code execution. The 90-paper inventory also has three manual reference runs per capsule.

- **90 benchmark papers:** Curated reproducible CodeOcean papers, split equally into training and testing.
- **270 benchmark tasks:** Three difficulty levels per paper across the entire benchmark.
- **45 test papers:** Main reported agent results use the test split.
- **135 test tasks:** 45 test papers × 3 difficulty levels.
- **3 CORE-Agent repetitions:** Each tested CORE-Agent backend is run three times; AutoGPT is run once.

[Primary source](https://arxiv.org/html/2409.11363v2) · §2.1; Table 3; Figure 4; §4; Table 5.

The benchmark has 90 papers and three task levels, with 45 papers held out for testing. Main results use the test split; repetition counts differ by agent.

## Open Reproductions

<a id="r01-run_verify"></a>

### Run & verify artifacts · ✓

**Evidence type:** Reported implementation.

Published code, outputs and logbooks support separate judging and re-verification.

[Primary source](https://huggingface.co/blog/icml-2026-open-reproductions) · The hackathon; Falsifications.

<a id="r01-materials"></a>

### Trace missing materials · ✓

**Evidence type:** Reported implementation.

Participants identify unavailable datasets and unreleased checkpoints blocking full reproduction.

[Primary source](https://huggingface.co/blog/icml-2026-open-reproductions) · The hackathon; What we found.

<a id="r01-m"></a>

### Check measurement (M) · ✓

**Evidence type:** Reported implementation.

Padding-contaminated perplexity is diagnosed and corrected, changing the measured quality penalty.

[Primary source](https://huggingface.co/blog/icml-2026-open-reproductions) · Falsifications: Do Transformers Need Three Projections?.

<a id="r01-i"></a>

### Check independence (I) · —

**Evidence type:** No qualifying coverage documented.

The organizer’s documented checks do not investigate source-study selection-to-evaluation leakage.

[Primary source](https://huggingface.co/blog/icml-2026-open-reproductions) · The hackathon; Falsifications.

<a id="r01-g"></a>

### Test scope & retained behavior (G) · ✓

**Evidence type:** Reported implementation.

Extended parameter sweeps and longer trajectories test claimed boundaries; corrected evaluations reassess quality versus cache savings.

[Primary source](https://huggingface.co/blog/icml-2026-open-reproductions) · Falsifications: Paging; Frank–Wolfe; Three Projections.

<a id="r01-c"></a>

### Verify causal comparisons (C) · —

**Evidence type:** No qualifying coverage documented.

The accessible report documents metric corrections and counterexamples, without an executed causal-identification or component-effect check.

[Primary source](https://huggingface.co/blog/icml-2026-open-reproductions) · Falsifications; linked logbook access record.

<a id="r01-interpretability"></a>

### Interpretability focus · —

**Evidence type:** Research domain.

The initiative covers ICML research across topics.

[Primary source](https://huggingface.co/blog/icml-2026-open-reproductions) · The hackathon.

<a id="r01-scale"></a>

### Scale

2,226 papers attempted  
6,816 published logbooks

Attempted papers and logbooks include full, partial, toy-scale and inconclusive outcomes. The source separately reports 3,978 claims confirmed through real experiments.

- **2,226 papers attempted:** Distinct conference papers for which participants attempted reproduction.
- **6,816 published reproduction logbooks:** Reports from multiple teams and attempts; more than one can concern the same paper.
- **35,908 claims judged:** Per-claim judgments across published logbooks, not independent successful experimental replications.
- **2,962 HF cloud jobs launched:** Reported platform jobs; not the total number of scientific experiments across all participants.

[Primary source](https://huggingface.co/blog/icml-2026-open-reproductions) · The hackathon: By the numbers; What we found.

The official report lists 2,226 attempted papers, 6,816 logbooks and 35,908 judged claims. It distinguishes those totals from claims independently confirmed by experiments.

## Scaling Reproducibility

<a id="r05-run_verify"></a>

### Run & verify artifacts · ✓

**Evidence type:** Reported implementation.

Author-code outputs are matched to published coefficients and independently re-estimated before diagnostics.

[Primary source](https://arxiv.org/html/2602.16733v3) · §2 Phases A–C; §4.

<a id="r05-materials"></a>

### Trace missing materials · ✓

**Evidence type:** Reported implementation.

Package retrieval records access restrictions, incorrect datasets and missing variables.

[Primary source](https://arxiv.org/html/2602.16733v3) · §2 Phase A; §5.1; Appendix D.3.

<a id="r05-m"></a>

### Check measurement (M) · —

**Evidence type:** No qualifying coverage documented.

Parsing and sample repairs preserve specified analyses; evaluating substantive measurement choices is outside the reported checks.

[Primary source](https://arxiv.org/html/2602.16733v3) · §6; Appendix D.3.

<a id="r05-i"></a>

### Check independence (I) · —

**Evidence type:** No qualifying coverage documented.

The workflow does not report tracing selection-to-evaluation leakage within source studies.

[Primary source](https://arxiv.org/html/2602.16733v3) · §2; Appendix C.

<a id="r05-g"></a>

### Test scope & retained behavior (G) · ✓

**Evidence type:** Reported implementation.

Executed jackknife analyses test estimate sensitivity to observations or clusters.

[Primary source](https://arxiv.org/html/2602.16733v3) · §4 Table 2; Appendix C Sensitivity analysis.

<a id="r05-c"></a>

### Verify causal comparisons (C) · △

**Evidence type:** Reported implementation.

Performed instrument-strength and weak-instrument-robust inference diagnostics address statistical causal-estimation reliability. They are adjacent to the intervention-state and component-comparison checks defined here.

[Primary source](https://arxiv.org/html/2602.16733v3) · §§2, 4, 5.3; Appendix C.

<a id="r05-interpretability"></a>

### Interpretability focus · —

**Evidence type:** Research domain.

The application concerns political-science replication and instrumental-variable reanalysis.

[Primary source](https://arxiv.org/html/2602.16733v3) · Abstract; §3.

<a id="r05-scale"></a>

### Scale

254 studies executed (384 assessed)  
597 IV specifications / 84 studies

254 is the execution-stage count within the 384-paper primary assessment. The IV corpus is a separate, overlapping application; its 597 specifications are not 597 papers. The two paper totals must not be added.

- **384 studies assessed in the replication sample:** Includes profiling and retrieval failures before code execution.
- **254 studies with accessible data and executable code:** Main replication-sample papers entering full execution.
- **84 studies in the IV diagnostic corpus:** 66 prior-corpus studies plus 18 additional studies processed end to end.
- **597 verified IV specifications:** Specifications passing the verification chain and entering diagnostic analysis.
- **464 unique papers across both assessed corpora:** Deduplicated total reported by the source; the 384- and 84-paper groups overlap.

[Primary source](https://arxiv.org/html/2602.16733v3) · §5.2 Full-Paper Replication at Scale; Figure 1; Runtime and cost.

Of 384 sampled papers, 254 have accessible data and executable code and enter full execution; others stop at missing or restricted materials.

[Primary source](https://arxiv.org/html/2602.16733v3) · §5 Main Findings; §5.3 IV Diagnostic Results.

The IV application processes 84 studies and analyzes 597 verified specifications. The source reports 464 unique papers across both corpora.

## SEER-Repro

<a id="r06-run_verify"></a>

### Run & verify artifacts · ✓

**Evidence type:** Reported implementation.

Executed analyses undergo method and provenance assessment followed by numerical or qualitative comparison.

[Primary source](https://arxiv.org/html/2610.23845v1) · §3.1; Appendix F.

<a id="r06-materials"></a>

### Trace missing materials · ✓

**Evidence type:** Reported implementation.

Expert curation locates missing denominators and documentation and checks historical registry compatibility.

[Primary source](https://arxiv.org/html/2610.23845v1) · §4.1; Appendices A–B.

<a id="r06-m"></a>

### Check measurement (M) · ✓

**Evidence type:** Reported implementation.

Cohort definitions and outcome comparisons are examined; direct trend comparisons replace inference from separate significance tests.

[Primary source](https://arxiv.org/html/2610.23845v1) · §4.3.3 Table 4; Appendix F.1.

<a id="r06-i"></a>

### Check independence (I) · —

**Evidence type:** No qualifying coverage documented.

Independent reports and answer-provenance grading do not investigate source-study selection-to-evaluation leakage.

[Primary source](https://arxiv.org/html/2610.23845v1) · §3.2.1; Appendix F.1.

<a id="r06-g"></a>

### Test scope & retained behavior (G) · ✓

**Evidence type:** Reported implementation.

Executed alternatives test conclusion sensitivity to cohort, endpoint and analytical choices.

[Primary source](https://arxiv.org/html/2610.23845v1) · §3.2.2; §4.3; Appendix D.

<a id="r06-c"></a>

### Verify causal comparisons (C) · —

**Evidence type:** No qualifying coverage documented.

Analytical-choice perturbations test robustness, without a reported intervention-effect or causal-identification validation.

[Primary source](https://arxiv.org/html/2610.23845v1) · §3.2.2; §4.3 Table 4; Appendix D.

<a id="r06-interpretability"></a>

### Interpretability focus · —

**Evidence type:** Research domain.

The application concerns cancer epidemiology using registry data.

[Primary source](https://arxiv.org/html/2610.23845v1) · Abstract; §4.

<a id="r06-scale"></a>

### Scale

20 papers evaluated  
2,190 atomic claims assessed

The displayed 20 papers and 2,190 claims belong to the actual reported evaluation, not only a proposed benchmark. They include all outcomes. The 579-finding robustness eligibility denominator is excluded from the short display to avoid implying an execution count.

- **20 papers:** Benchmark papers included in the reported reproduction evaluation.
- **2,190 atomic claims assessed:** Targets receiving reproduction outcomes, including missing-data and unsuccessful cases.
- **901 parent findings:** Findings decomposed into the 2,190 atomic targets in Table 1.
- **579 findings eligible for robustness analysis:** Fully reproduced findings forming the robustness denominator; not a count of completed perturbation experiments.
- **40 independent research reports:** Two coding agents generate one report for each paper.

[Primary source](https://arxiv.org/html/2610.23845v1) · §4 Table 1; §4.2 SEER-Repro Benchmark and Reproduction Outcome.

The paper reports reproduction outcomes for 2,190 atomic claims across all 20 papers, grouped into 901 findings.

[Primary source](https://arxiv.org/html/2610.23845v1) · §4.3.1; §4.3.2 Table 3.

Two independent analysts produce 40 reports. Robustness reporting uses 579 fully reproduced eligible findings rather than a stated count of completed experiments.

## Lan et al.

<a id="r02-run_verify"></a>

### Run & verify artifacts · ✓

**Evidence type:** Proposed procedure.

Proposes collecting artifacts and reproducing selected patching results.

[Primary source](https://arxiv.org/html/2606.00033v1) · Appendix B.1 steps 2, 6–7; B.2 steps 2, 7–8.

<a id="r02-materials"></a>

### Trace missing materials · △

**Evidence type:** Proposed procedure.

The proposed procedure collects and pins models, code, prompts and evaluation artifacts; tracing specific missing releases is only partly addressed by this collection step.

[Primary source](https://arxiv.org/html/2606.00033v1) · Appendix B.1 step 2; B.2 step 2.

<a id="r02-m"></a>

### Check measurement (M) · ✓

**Evidence type:** Proposed procedure.

The proposed procedure checks hypothesis–metric alignment and illustrates replacing raw probability with a logit comparison.

[Primary source](https://arxiv.org/html/2606.00033v1) · Appendix B.1 steps 8–9; B.2 step 5.

<a id="r02-i"></a>

### Check independence (I) · ✓

**Evidence type:** Proposed procedure.

The proposed checklist explicitly calls for evaluation-set leakage checks.

[Primary source](https://arxiv.org/html/2606.00033v1) · Appendix B.2 step 3.

<a id="r02-g"></a>

### Test scope & retained behavior (G) · ✓

**Evidence type:** Proposed procedure.

Proposes sensitivity checks across metrics, corruptions, seeds and prompt distributions.

[Primary source](https://arxiv.org/html/2606.00033v1) · Appendix B.2 step 9; Appendix C.

<a id="r02-c"></a>

### Verify causal comparisons (C) · ✓

**Evidence type:** Proposed procedure.

Proposes testing patch targets, clean/corrupted baselines and redundant components.

[Primary source](https://arxiv.org/html/2606.00033v1) · Appendix B.2 steps 6–7, 10.

<a id="r02-interpretability"></a>

### Interpretability focus · ✓

**Evidence type:** Research domain.

Mechanistic interpretability is the primary domain.

[Primary source](https://arxiv.org/html/2606.00033v1) · Title; Abstract.

<a id="r02-scale"></a>

### Scale

Proposal

A position paper proposing a reviewing framework and example procedures; no executed evaluation cohort is reported.

[Primary source](https://arxiv.org/html/2606.00033v1) · Abstract; §§3–5; Appendix B.

The abstract identifies the work as a position paper and a framework proposal. Appendix B illustrates procedures rather than reporting a study population.

## ReproBridge

<a id="r03-run_verify"></a>

### Run & verify artifacts · ✓

**Evidence type:** Reported implementation.

Executes raw and refined artifacts; verifies numerical compatibility against execution records.

[Primary source](https://arxiv.org/html/2611.08452v1) · §§3–4.2; §4.6.

<a id="r03-materials"></a>

### Trace missing materials · ✓

**Evidence type:** Reported implementation.

Recovers matching revisions, missing collectors, experiment harnesses and dependency routes.

[Primary source](https://arxiv.org/html/2611.08452v1) · §4.4; Appendix D.5.

<a id="r03-m"></a>

### Check measurement (M) · ✓

**Evidence type:** Reported implementation.

Corrects tree-edit aggregation and mislabeled validation inputs, then compares resulting measurements.

[Primary source](https://arxiv.org/html/2611.08452v1) · §4.4, Completing measurement specifications and Effective Model Pruning.

<a id="r03-i"></a>

### Check independence (I) · —

**Evidence type:** No qualifying coverage documented.

No target-paper selection/evaluation leakage investigation is reported.

[Primary source](https://arxiv.org/html/2611.08452v1) · §§3–4; Appendix D.6.

<a id="r03-g"></a>

### Test scope & retained behavior (G) · —

**Evidence type:** No qualifying coverage documented.

Reported target-paper repairs restore specified experiments; no subsequent scope or retained-behavior test is demonstrated.

[Primary source](https://arxiv.org/html/2611.08452v1) · §4.4; Appendix D.5–D.6.

<a id="r03-c"></a>

### Verify causal comparisons (C) · —

**Evidence type:** No qualifying coverage documented.

Target-paper baseline contradictions are static findings, without executed causal comparisons.

[Primary source](https://arxiv.org/html/2611.08452v1) · Appendix D.6, Table 19 and interpretation.

<a id="r03-interpretability"></a>

### Interpretability focus · —

**Evidence type:** Research domain.

The target corpus covers general machine-learning research.

[Primary source](https://arxiv.org/html/2611.08452v1) · §2; §3.

<a id="r03-scale"></a>

### Scale

36 test papers · 1,029 tasks  
4 agents × 2 handoffs × 3 evaluations

The main downstream evaluation attempts 1,029 measurement tasks from 36 retained papers. A task is one table measurement, not an independent full-paper reproduction.

- **36 test papers:** Retained main evaluation cohort
- **1,029 measurement tasks:** Downstream evaluation tasks with compatible verified references
- **387 source experiments:** Experiments underlying the 1,029 tasks; several task scores can share an experiment
- **4 reproducer models:** Models evaluated on all tasks
- **2 handoff conditions:** Raw code and refined artifact
- **3 evaluations:** Table 3 reports means and standard deviations over three evaluations

Additional study: 10 development papers. Separately reported development evaluation; two reproducers, one evaluation · Appendix D.7, Table 20.

Additional study: 45 CORE-Bench Hard capsules. External comparison of three handoffs; 79 questions in total · §4.2, Table 4.

[Primary source](https://arxiv.org/html/2611.08452v1) · §2.2; §4.1; Table 3; §4.2 Table 4; Appendix D.7.

The corpus contains 1,463 curated tasks from 502 experiments; reference verification selects 1,029 tasks. Four models attempt these tasks in both conditions; main results aggregate three evaluations.

## RECLAIM

<a id="r04-run_verify"></a>

### Run & verify artifacts · ✓

**Evidence type:** Reported implementation.

Runs pinned experiments and traces measurements to execution, protocols and recomputed outputs.

[Primary source](https://arxiv.org/html/2609.28850v1) · §4; Appendix H.

<a id="r04-materials"></a>

### Trace missing materials · ✓

**Evidence type:** Reported implementation.

Searches paper sources and supplements; verifies access to code, data and weights.

[Primary source](https://arxiv.org/html/2609.28850v1) · §3.3; Appendix E.1–E.5.

<a id="r04-m"></a>

### Check measurement (M) · —

**Evidence type:** No qualifying coverage documented.

Metric recomputation checks fidelity to pinned specifications; no target-claim measurement-validity investigation is demonstrated.

[Primary source](https://arxiv.org/html/2609.28850v1) · §4; Appendix H.5–H.6.

<a id="r04-i"></a>

### Check independence (I) · —

**Evidence type:** No qualifying coverage documented.

No target-paper selection/evaluation leakage investigation is reported.

[Primary source](https://arxiv.org/html/2609.28850v1) · §3–4; Appendices G–H.

<a id="r04-g"></a>

### Test scope & retained behavior (G) · —

**Evidence type:** No qualifying coverage documented.

Checks adherence to pinned dataset, scale and configuration rather than testing the claim across new conditions.

[Primary source](https://arxiv.org/html/2609.28850v1) · §3.2; Appendix G.2; H.6–H.8.

<a id="r04-c"></a>

### Verify causal comparisons (C) · —

**Evidence type:** No qualifying coverage documented.

The cited cases check implementation and arm execution; no further scientific causal comparison is established.

[Primary source](https://arxiv.org/html/2609.28850v1) · Appendix H.2, H.4, H.8–H.10.

<a id="r04-interpretability"></a>

### Interpretability focus · —

**Evidence type:** Research domain.

The benchmark targets general machine-learning papers.

[Primary source](https://arxiv.org/html/2609.28850v1) · §3.3.

<a id="r04-scale"></a>

### Scale

100 papers × 4 agents  
396 of 400 runs started

The benchmark contains 100 target papers and evaluates four agents, yielding 400 agent–paper cells. The paper explicitly reports 396 started runs.

- **100 benchmark papers:** One pinned reproduction target per paper
- **4 evaluated agents:** Four model backends under the same harness
- **400 agent–paper evaluation cells:** Evaluation denominator, including cells without a started run
- **396 started runs:** Actual started runs, independently human-graded

[Primary source](https://arxiv.org/html/2609.28850v1) · §3; §4; §5.1; §5.2.

Section 4 states that human graders assessed all 396 runs that started; §5.2 reports outcomes over 400 agent–paper cells.

## ReplicatorBench

<a id="r07-run_verify"></a>

### Run & verify artifacts · ✓

**Evidence type:** Reported implementation.

Executes replication analyses and checks outputs and logs against the registered plan.

[Primary source](https://arxiv.org/pdf/2602.11354v3) · §§3.1.2–3.1.3; §6.2.

<a id="r07-materials"></a>

### Trace missing materials · ✓

**Evidence type:** Reported implementation.

Agents perform open-web retrieval of replication-data sources without candidate URLs.

[Primary source](https://arxiv.org/pdf/2602.11354v3) · §3.1.1; §4.1; §7.1.2.

<a id="r07-m"></a>

### Check measurement (M) · —

**Evidence type:** No qualifying coverage documented.

Checks method fidelity and prespecified statistics; no target-claim measurement-validity test is demonstrated.

[Primary source](https://arxiv.org/pdf/2602.11354v3) · §3.1.3; §§4.1–5.

<a id="r07-i"></a>

### Check independence (I) · —

**Evidence type:** No qualifying coverage documented.

Uses independently obtained replication samples; does not investigate target-paper selection/evaluation leakage.

[Primary source](https://arxiv.org/pdf/2602.11354v3) · §3.1; §4.

<a id="r07-g"></a>

### Test scope & retained behavior (G) · ✓

**Evidence type:** Reported implementation.

Executes focal-claim tests on new samples, directly examining generalizability.

[Primary source](https://arxiv.org/pdf/2602.11354v3) · §3.1; §4; §7.1.4.

<a id="r07-c"></a>

### Verify causal comparisons (C) · —

**Evidence type:** No qualifying coverage documented.

Agents reanalyse supplied replication samples; no additional target-paper intervention or component-comparison check is demonstrated.

[Primary source](https://arxiv.org/pdf/2602.11354v3) · §§3.1–4; §8.

<a id="r07-interpretability"></a>

### Interpretability focus · —

**Evidence type:** Research domain.

The target corpus covers social and behavioral sciences.

[Primary source](https://arxiv.org/pdf/2602.11354v3) · Title; §4.

<a id="r07-scale"></a>

### Scale

39 studies · 4 agents evaluated  
3,128 benchmark checkpoints

The benchmark has 39 replication studies with 3,128 gradable checkpoints. Main results evaluate four agent backends across the workflow.

- **39 replication studies:** Benchmark and main reported study cohort
- **3,128 gradable checkpoints:** Benchmark items spanning extraction, design, execution, interpretation and outcome; not experiments or successful runs
- **4 agent backends:** Main evaluation models: GPT-4o, GPT-5, GPT-5-mini and o3

[Primary source](https://arxiv.org/pdf/2602.11354v3) · §4; Table 2; §6.3; §7.1 Table 3.

Table 2 identifies the 39-study corpus and 3,128 checkpoint items. Section 6.3 and Table 3 identify four evaluated models and stage-level results.

## BenchGuard

<a id="r08-run_verify"></a>

### Run & verify artifacts · △

**Evidence type:** Reported implementation.

Inspects benchmark artifacts and supplied execution traces; does not itself rerun every target task.

[Primary source](https://arxiv.org/html/2604.24955v2) · §3.3; Appendix C.

<a id="r08-materials"></a>

### Trace missing materials · △

**Evidence type:** Reported implementation.

Traces packaged input/path/dependency defects; external recovery of missing research materials is not reported.

[Primary source](https://arxiv.org/html/2604.24955v2) · §3.2–3.3; Appendix E, task 29; Appendix J.4.

<a id="r08-m"></a>

### Check measurement (M) · ✓

**Evidence type:** Reported implementation.

Checks intended quantities against reference programs and scorers; detects confirmed metric and evaluation mismatches.

[Primary source](https://arxiv.org/html/2604.24955v2) · §3.3; Appendix E, tasks 9 and 12; Appendix J.4.

<a id="r08-i"></a>

### Check independence (I) · —

**Evidence type:** No qualifying coverage documented.

No selection/evaluation leakage investigation is reported for the benchmark tasks.

[Primary source](https://arxiv.org/html/2604.24955v2) · §3.2–3.3; Appendix A.

<a id="r08-g"></a>

### Test scope & retained behavior (G) · —

**Evidence type:** No qualifying coverage documented.

Task-specification and coverage checks do not demonstrate target-claim tests across conditions or retained behaviors.

[Primary source](https://arxiv.org/html/2604.24955v2) · §3.3; Appendix E.

<a id="r08-c"></a>

### Verify causal comparisons (C) · —

**Evidence type:** No qualifying coverage documented.

No causal intervention or component-comparison check of a target scientific claim is reported.

[Primary source](https://arxiv.org/html/2604.24955v2) · §3.3; Appendices D–J.

<a id="r08-interpretability"></a>

### Interpretability focus · —

**Evidence type:** Research domain.

The targets are agent benchmarks across scientific domains.

[Primary source](https://arxiv.org/html/2604.24955v2) · §4, Benchmarks.

<a id="r08-scale"></a>

### Scale

152 tasks × 5 backends  
+ 200 ProgramBench skill checks

Main evaluation checks artifacts for 102 ScienceAgentBench tasks and the 50-task BIXBench Verified subset using five backends. A separate Codex skill evaluation completes checks of 200 ProgramBench tasks.

- **102 ScienceAgentBench tasks:** Main evaluated tasks
- **50 BIXBench Verified tasks:** Evaluated subset of the 205-task parent benchmark
- **152 main evaluated tasks:** 102 + 50; arithmetic sum of explicitly reported cohorts
- **5 LLM backends:** Main definition-level evaluation backends
- **200 ProgramBench tasks with completed skill checks:** Additional Codex skill evaluation
- **1 partially checked ProgramBench metadata task:** Reported separately from the 200 completed checks

[Primary source](https://arxiv.org/html/2604.24955v2) · §4; Appendix J.1.

Section 4 specifies 102 SAB tasks, BIXBench Verified-50 and five models. Appendix J.1 reports 200 completed ProgramBench task checks plus one partial metadata task.

## This study

<a id="this-study-run_verify"></a>

### Run & verify artifacts · ✓

**Evidence type:** Reported implementation.

Fixed code, models and inputs are executed; verification checks identities, paired outputs, denominators and recomputed measurements.

[Primary source](EVIDENCE_INDEX.md#workflow) · §2.3; verification records.

<a id="this-study-materials"></a>

### Trace missing materials · ✓

**Evidence type:** Reported implementation.

Searches identify missing inputs, checkpoints, implementations and run-to-result mappings, together with the comparison each gap prevents.

[Primary source](EVIDENCE_INDEX.md#materials) · §2.2; §3.1; Appendix C.

<a id="this-study-m"></a>

### Check measurement (M) · ✓

**Evidence type:** Reported implementation.

Surrogate Fidelity traces the deletion target, repairs the wrong message selection and compares the resulting measurements.

[Primary source](EVIDENCE_INDEX.md#p04) · §3.2; Appendix A · Surrogate Fidelity.

<a id="this-study-i"></a>

### Check independence (I) · ✓

**Evidence type:** Reported implementation.

AdaRAS matches underlying questions and traces their use from neuron selection into the test set.

[Primary source](EVIDENCE_INDEX.md#x351) · §3.2; Appendix A · AdaRAS.

<a id="this-study-g"></a>

### Test scope & retained behavior (G) · ✓

**Evidence type:** Reported implementation.

KUDA compares forgetting with retained answers across datasets; DPN-LE compares target gains and fluency costs across intervention strengths.

[Primary source](EVIDENCE_INDEX.md#x064) · §3.3; Appendices A–B.

[Additional evidence](EVIDENCE_INDEX.md#evaluation_x362)

<a id="this-study-c"></a>

### Verify causal comparisons (C) · ✓

**Evidence type:** Reported implementation.

Hedonic Neurons checks actual model-state identity; PISCES compares component edits and verifies exact restoration.

[Primary source](EVIDENCE_INDEX.md#x255) · §3.2; Appendix A · PISCES and Hedonic Neurons.

[Additional evidence](EVIDENCE_INDEX.md#x246)

<a id="this-study-interpretability"></a>

### Interpretability focus · ✓

**Evidence type:** Research domain.

The collection, comparison rules and task briefs focus on interpretability claims and experimental objects.

[Primary source](EVIDENCE_INDEX.md#collection) · §§1.3, 2.1; Appendix E.

<a id="this-study-scale"></a>

### Scale

500 papers examined

The collection contains 500 papers. Its 284-paper code-reproduction branch includes both executed investigations and cases stopped by missing materials or other constraints.

- **500 papers examined:** Complete collection.
- **284 papers in the code-reproduction branch:** A workflow branch count that includes cases without completed execution.

[Primary source](EVIDENCE_INDEX.md#collection) · Collection records and Figure 1.

The saved collection has 500 records, with 216 outside the code-reproduction branch and 284 within it.
