# Interpretability Audit · v0.1.3

A reusable skill for checking claims in language-model interpretability research. It connects a focal claim to its experimental objects, an executable comparison, and a finding supported by saved evidence.

## Install and use

For Codex, copy the entire `interpretability-audit` folder into your skills directory, normally `~/.codex/skills/`. Keep the references, templates, scripts, and agent metadata together. Then provide a paper and a concrete question:

```text
Use $interpretability-audit on the attached paper and its public repository.
Check the claim that the selected neurons generalize to new questions.
First inspect the released materials and identify feasible checks.
Save the report and evidence records under ./audit/neuron-study/.
```

For executable work, identify the available objects and budget:

```text
Use $interpretability-audit to check measurement validity and intervention
identity. Use the supplied fixed inputs and checkpoints. You may run paired
checks on the available GPU for up to two hours. Keep original behavior and
corrections as separate conditions. Return per-input results, verification
evidence, and the finding supported by each comparison.
```

In other agent environments, load `SKILL.md` as task instructions and provide the referenced files. One agent can perform the workflow; delegation is optional. Configure execution for the user's environment. No specific server, account, private ledger, or paid service is required.

## Checks and outputs

- **M — Measurement:** trace the stated quantity to its implementation and aggregation.
- **I — Independence:** trace whether evaluation units influenced selection or tuning.
- **G — Scope:** test relevant conditions, target effects, and retained behavior together.
- **C — Causal comparisons:** verify model states, intervention effects, and the controls needed for the claim.

Use the modes relevant to the question. Return a report, one JSON record per check, and linked evidence. Missing objects produce a specific material finding and next action. Keep run completion, verification, and scientific judgment separate.

## Record checker

The optional helper uses Python 3.9+ and the standard library:

```sh
python3 /path/to/interpretability-audit/scripts/validate_record.py \
  ./audit/neuron-study/check-01/record.json \
  --root ./audit/neuron-study/check-01
```

It checks record consistency and local evidence references. It neither runs the experiment nor decides whether the scientific conclusion is correct. Populate the JSON template with actual observations before validation.

## Sharing results

Use task-relative paths and neutral environment labels in shared reports. Keep credentials, personal identifiers, private hostnames, machine-specific paths, and private conversation transcripts out of exports. Inspect logs and metadata as well as prose. Keep private originals in the task workspace and share sanitized copies when needed; preserve the scientific measurements and public artifact identities needed to understand the check.

## Package contents

- `SKILL.md`: entry point and workflow.
- `SKILL.html`: browser-readable rendering of the entry point.
- `references/materials.md`: public search and object matching.
- `references/checks.md`: M/I/G/C checks and interpretation.
- `references/worker-briefs.md`: shared brief and mode instructions.
- `references/records.md`: record contract and reporting conventions.
- `assets/audit-record.template.json`: record template.
- `scripts/validate_record.py`: read-only record checker.
- `agents/openai.yaml`: optional Codex interface metadata.

## Version compatibility

Version 0.1.3 provides English-only distribution text and explicit guidance for preparing shareable outputs. The four check modes, schema 2 template, and record-validator implementation are unchanged from version 0.1.2. The validator continues to read historical schema 1 records.
