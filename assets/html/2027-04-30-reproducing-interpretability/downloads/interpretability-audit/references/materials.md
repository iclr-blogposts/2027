# Material search and experimental identity

## Three passes

1. **Publication entry points.** Inspect paper/appendix links, the project page, author-linked repositories, release assets, and linked model/data registries. Use the paper title, stable identifier, and method name to locate additional public entry points. Record redirects and ownership evidence before treating a repository as the authors' release.
2. **Experiment identity.** Read README instructions, manifests, configuration files, loaders, split readers, and the command that produces the relevant result. Inspect pinned commits, tags, release assets, and external links. Match objects to one another, not just to a paper title.
3. **Readiness.** For each focal claim, list obtained objects, their roles, and what remains missing. Separate a ready static check from a blocked model run. State the next action that each finding permits.

Record an inspection time and URL for each endpoint. For acquired objects, record release/commit identifiers and hashes when computed in the permitted environment. If an identity cannot be established, retain that uncertainty. A moving default branch is not an immutable version.

## Matching questions

- Does the checkpoint have the correct architecture, revision, base/instruction variant, tokenizer, and adapters?
- Does the SAE or probe match the model, layer, activation type, width, normalization, feature index, and threshold?
- Is this the original split, a later release, training/tuning data, or an unrelated public dataset?
- Does the preprocessing reproduce message formatting, truncation, token positions, masks, and label interpretation?
- Can the configuration and command be connected to the reported table or figure?
- Which inputs selected the feature, intervention, layer, or hyperparameters, and which evaluated it?

Use only the questions relevant to the claim. A later compatible object can support a clearly named extension; it does not inherit the historical experiment's identity.

## Readiness and reason labels

Use `ready`, `partial`, or `blocked`, with one or more concrete reasons:

| Reason | Evidence to retain |
|---|---|
| `author_material_missing` | Inspected author-linked release locations and the exact unpublished or inaccessible object |
| `identity_unresolved` | Available candidates and the missing version/run/split mapping |
| `access_restricted` | Actual access outcome and the affected endpoint; no bypass attempts |
| `policy_or_scope` | The applicable instruction and the experiment it excludes |
| `environment_failure` | Failing command/log and repair attempted within the authorized scope |
| `human_evaluation_needed` | Required assessment, input materials, and which labels remain absent |

An error or timeout on one request is not proof that material was never released. Record transport failure separately; use a working public entry point if available. Stop retries that cannot resolve the missing fact. Do not reopen access paths the user has closed.

## Return from a material-only task

Return a search log, object inventory, claim-level readiness table, and specific next actions. Leave the scientific outcome unresolved unless an independently verified static finding already answers the focal claim. Keep authors' published results labeled separately from measurements produced by the audit.
