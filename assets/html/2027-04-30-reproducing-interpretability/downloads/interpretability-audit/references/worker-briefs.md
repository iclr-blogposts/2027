# Executable worker briefs

These are reusable instructions distilled from an audit workflow, not historical prompt transcripts. A worker may be the current agent, an authorized sub-agent, or a script/compute job prepared by the agent. Four modes do not require four agents.

## Shared brief

Fill the fields with known values; mark genuinely unknown fields explicitly. Include the common brief plus the selected mode's instruction. Give workers the relevant source artifacts, not a desired verdict.

```text
Audit paper [paper_id], claim [claim_id]: [focal claim + source location].
Author statement: [exact quotation + conditions + already-stated limits].
Question: [single answerable question]. Target: [author claim / added question].
Mode(s): [M/I/G/C].
Objects: [code revision, model/tokenizer, auxiliary weights, inputs/splits,
          activation locations, and known missing objects].
Comparison: [baseline, intervention/correction, fixed conditions].
Measurements: [endpoints, units, expected denominators, exclusions].
Decision rule: [original endpoint + criterion/threshold + provenance; or unknown].
Result selection: [latest matching evidence; earlier stages kept separately].
Allowed work: [inspection / specified runs; resources and budget].
Policy and stopping conditions: [applicable rules, access limits, stops].
Output location: [task-specific directory].

Return source locations and object identities, commands/configurations,
individual observations or a reproducible static check, coverage counts,
verification evidence, and a proposed finding with its exact scope. For a
defect, identify the author requirement and the observed conflict; for added
endpoints, keep the original claim’s finding separate.
Preserve failed attempts and explain any correction. Report blockers by
missing object or failed operation. Do not alter the shared ledger.
```

## M instruction

```text
Trace the reported quantity from input to aggregate. Inspect target indexing,
masks/segmentation, intervention code, scoring, and the denominator. Check
that attention/activation analysis and the operation address the intended
object. Recompute from individual observations when available. If execution
is authorized, compare original behavior with separately identified
corrections while holding other choices fixed. Return each condition's
observations and denominators, and locate the evidence for any mismatch.
```

## I instruction

```text
Trace the objects used in selection/tuning and evaluation. Identify the unit
on which independence is claimed, reconcile its identifiers, and deduplicate
at that unit. Return the match rule, matched identities, split lineage,
selection and evaluation denominators, and code showing how each object is
used. Separate exact overlap from suspected similarity. Do not infer an
accuracy effect from overlap counts alone.
```

## G instruction

```text
Translate the focal claim into required conditions and endpoints. Map every
cell to a released configuration and available objects. Run only the approved
conditions; keep fixed choices fixed and report the complete endpoint vector,
failures, and relevant costs. Return the coverage matrix and explain which
claim scope is observed, missing, or contradicted by the measurements.
```

## C instruction

```text
Verify that baseline and intervention are distinct states. Inspect loader
identity, shared parameters, adapter switches, and intervention hooks. Capture
the actual state/activation change at the intended location. Run the specified
restoration and component controls. Return state identities, target/control
observations, and restoration checks. Tie the proposed conclusion to the
causal relationship those controls address.
```

## Merge and verification

Give concurrent workers separate output directories and non-overlapping mutations. Share frozen inputs read-only. When an M finding invalidates a score used by G, reconcile the measurement before merging the scope result. When C finds identical states, resolve that comparison before interpreting a zero effect. Reuse existing verified evidence instead of launching the same experiment per mode.

The orchestrator inspects returned files, verifies coverage and identities, and reconciles incompatible assumptions. Reconcile the final record, paper card, figure category, and displayed denominator against the same current evidence. Keep historical verdicts in their historical stage. A second check should inspect raw artifacts and calculations, not just agree with another agent's narrative. Record actual delegation only when it happened. Preserve human-review requirements and do not count agent consensus as human annotation.
