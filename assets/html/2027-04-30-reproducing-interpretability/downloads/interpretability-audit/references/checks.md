# Four check modes

Select only the sections required by the claim. A static code observation is a lead until its relevance to the claimed experiment is established. A verified static defect can itself answer a narrowly defined implementation question.

## M — Measurement validity

**Scan:** follow the input through preprocessing, message/token indexing, masks, segmentation, activation hooks, modifications, scoring, and aggregation. Check units, signs, normalization, weighting, exclusions, and whether model predictions and labels are being compared in the intended space.

**Execute:** reconstruct the paper's quantity from per-item observations using its stated transformation and aggregation (for example, correlation versus squared correlation). Report alternate metrics as separate diagnostics, alongside the original definition. When an operation appears wrong, preserve its original behavior and isolate each correction. Hold the declared comparison objects fixed. Report changes in intervention counts even when the original input count stays fixed.

**Return:** source locations and a data-flow account; original/corrected conditions; per-item scores; aggregate calculation; both input and intervention denominators; numerical tolerances and their rationale.

**Interpret:** compare against the exact source definition, including its mathematical domain and any distinction between prose, printed equation, and executable code. Record those separately when they disagree. A numerical example outside the equation’s stated domain is not a counterexample to it. Support requires a correspondence between the stated quantity and the implemented operation. A documented mismatch supports a defect finding at that location. Quantifying its impact on a reported result requires the corresponding rerun or saved observations. A metric improvement alone is not validation of an explanation.

## I — Evaluation independence

**Scan:** trace data used for feature/neuron selection, threshold setting, tuning, early stopping, and evaluation. Identify the relevant unit: question, document, subject, sequence, or another entity. Establish which files the actual pipeline reads.

**Execute:** establish the identifier namespace before matching. Per-file row numbers can be reassigned; compare canonical task/entity IDs and inspect exact content where available. If ID and content matches disagree, inspect matched rows and explain the discrepancy before claiming separation. Then match stable identities or use an explicitly documented normalization rule. Count unique units and repeated observations separately. Retain the overlap list, duplicate map, and both denominators. Exact matching does not rule out paraphrase or subject-level leakage; state what the match tests.

**Return:** split lineage, the selection-to-evaluation data path, match rule, overlap identities, unique counts, and counts in both directions. Record uncertainty where versions or identities cannot be reconciled.

**Interpret:** distinguish declared conditioning (for example, evaluating interventions on initially correct answers) from reuse in selection and evaluation. Bind overlap to the files and processing steps actually used; a nearby released file with similar names is not that binding. Overlap that demonstrably enters selection and evaluation can contradict an independence claim. It does not by itself estimate accuracy inflation. A disjoint exact-ID comparison establishes only the separation it measures. A performance-impact check needs a properly separated comparison with matched selection and evaluation procedures.

## G — Scope and joint endpoints

**Scan:** decompose the claim across models, datasets, domains, budgets, endpoint definitions, and failure settings. Connect experiment tables to released configurations. Distinguish a measured local claim from broader language in the paper.

**Execute:** construct a condition-by-endpoint matrix. Run available authorized conditions under fixed choices. Preserve the complete outcome vector: e.g. forgetting together with retention and relevant privacy/cost measures. For component comparisons, match initialization, input stream, optimization budget, and all other intended constants.

**Return:** matrix with observed, missing, and inapplicable cells; fixed configurations; per-condition denominators; budgets/hardware where relevant; failed runs and actual reasons.

**Interpret:** joint claims require their declared constituent endpoints to hold in the stated setting. Keep author-stated limits, our newly measured limits, and added questions separate. Check an apparent failure against the original condition and endpoint before changing the original finding. A documented, intended condition is not a defect just because it is narrower than a question we would prefer to study. Missing cells identify untested scope, not a demonstrated failure. New models or datasets are separately named extensions; do not silently enlarge the original task or select conditions after inspecting evaluation outcomes.

## C — Causal strength

**Scan:** inspect object aliases, model loading, shared parameter storage, adapter switches, hooks, locations, cached states, and edit/restore code. Establish that the baseline and intervention exist as distinct experimental conditions.

**Execute:** capture actual pre/post states or activations. Test original-state replacement or weight restoration where applicable. Choose controls that address the claim: removal for necessity, addition/patching for sufficiency, component or matched natural-condition comparisons for specificity. Use controls permitted by the task; do not force a universal control list.

**Return:** state identities, manipulation locations, actual activation/state evidence, target/control outputs, restoration checks, and any failed comparison. Keep intervention success distinct from a favorable task score.

**Interpret:** define success using the paper’s endpoint. Distinguish any output change, a valid class-to-class flip, a correct answer, and an unknown/invalid prediction. An edit/recovery result can connect a local response change to an operation. Shared comparison states can invalidate a claimed contrast. Neither observation alone identifies a unique semantic mechanism. Match conclusions to necessity, sufficiency, specificity, generalization, or actionable behavior as actually tested.
