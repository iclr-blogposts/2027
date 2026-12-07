# Evidence record and report

Use one record per focal check. Copy [audit-record.template.json](../assets/audit-record.template.json) into the task's output directory and fill it with actual observations. The empty template is not a completed or valid audit record.

## Fields

| Field | Meaning |
|---|---|
| `paper` | Stable ID and publication URL or document identifier |
| `claim` | Stable claim ID, check question, source quotation, conditions, stated limits, and `check_type` (`author_claim` or `extension`) |
| `assessment` | Scope, endpoint, criterion and provenance, selected-result identity, and the specific conflict if any |
| `headline_bindings` | Each headline mapped to an evidence ID, exact field/row locator, unit, and denominator |
| `modes` | Applicable M/I/G/C tags; empty only for a material-only scan |
| `objects` | Actual code/model/data identities, roles, origins, revisions; unknown values remain null |
| `execution` | Kind (`material_scan`, `static`, `run`), status, command, job ID if used, and exit code if run |
| `coverage` | Unit, expected, observed, excluded, and exclusion reason; all counts null when counting is inapplicable |
| `evidence` | Stable file IDs, relative paths, and descriptions |
| `verification` | Status and actual checks, each linked to evidence |
| `finding` | Outcome, summary, scope, supporting evidence IDs, and remaining blockers |

Execution statuses are `planned`, `submitted`, `completed`, `blocked`, and `failed`. Verification statuses are `pending`, `passed`, `failed`, and `not_applicable`. A successful run and a verified result are different observations. A static check can be completed and verified without a GPU or scheduler.

For countable units, `observed + excluded = expected` at completion. Record exclusions and reasons; do not remove them from the declared denominator. Choose a unit that represents this check, such as unique question or question-condition pair. Store detailed subgroup counts and exclusion lists in evidence files rather than compressing unlike units into one number.

Each verification check has `name`, boolean `passed`, and an `evidence` list of file IDs. Check the linked values, not just the existence of the file. For the headline findings, retain the exact source-field/row mapping and reconcile it with the report. Keep integrity checks separate from hypothesis outcomes: observed overlap may be a valid finding, whereas contradictory identity mappings need resolution. Passing verification means the relevant artifact/calculation was checked, not that the paper's claim is supported. A verified counterexample is a valid outcome.

## Source and result alignment (schema 2)

Use `claim.text` for the question being checked and `claim.author_statement` for the exact source statement. Record source conditions and already-stated limits as separate lists. `claim.check_type = extension` means the check asks an additional question. Its result stays separate from the author-claim record.

`assessment.scope_status` is `matched`, `extension`, `policy_excluded`, or `material_blocked`. Exclusions and missing materials keep the scientific finding unresolved in this check record; a collection may close them under a separate operational disposition. An author-designed random-model branch can be valid for its stated task and excluded by a project’s pretrained-only scope.

Name the endpoint (`behavior_change`, `correctness`, `measurement`, `independence`, `scope`, `causal_response`, or `materials`), its definition, and the decision rule. `criterion_origin` is `author_defined`, `predeclared`, or `posthoc_diagnostic`. For a numerical threshold, store `{operator, value, unit}`; otherwise use null. A post-hoc diagnostic or added endpoint does not by itself overturn the source claim. A correctness claim also needs its answer, label, or rubric source in `correctness_reference`.

`assessment.result_role` is `latest_matching`, `historical`, or `diagnostic`. `result_identity` states the code/model/input/endpoint versions that make the selected result applicable. Use the latest matching completed evidence for a current scientific finding; retain superseded stages separately. A defect finding supplies both `source_requirement` and `observed_conflict`, rather than inferring failure from an unavailable object or a different research question.

For each current headline, add a binding with `headline`, `evidence` (one file ID), `locator` (field, row, or line), `unit`, and `denominator` (nonnegative integer or null when inapplicable). Qualitative code findings use their source lines. Keep unique inputs, repeated interventions, percentages, and percentage-point changes in their own units. These bindings are the values to reconcile when updating a record, card, table, or figure.

## Findings

- `supported`: the defined claim is supported by the verified check under its stated conditions.
- `supported_with_limits`: state the supported part and the condition or limitation explicitly.
- `counterexample_or_defect`: identify the contradictory observation or concrete defect, with its impact bounded by the evidence.
- `unresolved`: name the decisive missing object, failed check, untested condition, or required assessment and the next action.

Non-unresolved findings require completed work and passed verification. Material-only records retain an unresolved scientific outcome, with readiness and missing-object findings described in the summary or a linked inventory. For a verified static defect, use a separate `static` record that states the implementation claim it answers.

## File and evidence conventions

Use paths relative to the audit output root. Evidence may include `search_log.json`, `objects.json`, `protocol.md`, `source_locations.md`, raw per-item records, actual activation files, `verification.json`, execution logs, and archive receipts. Include only files that exist and matter to the check. Public URLs and immutable commits belong in the object inventory and reports; the local checker does not fetch URLs.

Keep author-published values, historical summaries, new measurements, and diagnostic observations identifiable. A hash identifies bytes; it is not evidence that the method or conclusion is correct. Record credential-free commands and environment details. Never put credentials in the skill or evidence bundle.

## Sharing and redaction

Separate private working records from the files intended for others. Shared outputs use paths relative to the evidence root and neutral labels such as `compute-node` or `model-store`. Remove personal identifiers, account names, private hostnames and IP addresses, machine-specific absolute paths, credentials, signed access links, and private conversation transcripts. Inspect execution logs, notebook outputs, HTML attributes, and archive metadata as well as prose.

Keep raw private originals in the task workspace. Export sanitized copies and describe the kind of information removed without repeating its value. Preserve public paper identifiers, public repository URLs and immutable revisions, measurements, denominators, and decision criteria. If an essential artifact cannot be shared, identify its role and the resulting access requirement; do not fabricate a public replacement. Package only the intended files, excluding hidden files, caches, local configuration, and private working records.

## Human-readable report outline

1. **Question and claim:** paper/source location and the check's intended decision.
2. **Objects and method:** fixed versions, input units, comparison, endpoints, controls, and any later diagnostic changes.
3. **Results:** per-condition measurements and denominators, including exclusions/failures.
4. **Verification:** what was recomputed or inspected, and links to its evidence.
5. **Finding:** conclusion with scope and the observation that establishes it.
6. **Remaining work:** exact missing evidence and an actionable next step where needed.

## What the helper validates

`validate_record.py` reads historical schema 1 records and current schema 2 records. It checks required fields, permitted states, evidence references, path containment, count arithmetic, and consistency between execution, verification, and the claimed outcome. Schema 2 also requires source alignment and headline bindings, rejects scientific verdicts based only on excluded/material-blocked or superseded stages, and requires the reference used for correctness. It validates threshold format and provenance, not the scientific suitability of a threshold. It cannot tell whether observations are authentic, whether a source trace is correct, whether the selected controls are adequate, or whether the conclusion follows scientifically. Those require the checks described in this skill.
