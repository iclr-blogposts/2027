# V13.2: source-linked case review

4 December 2026. The five featured cases were checked against source claims, code paths and saved results. The current records are in [the 500-paper collection](../collection_final500.json); [the change record](current_record_changes.json) retains the previous fields.

| Case | Current focal finding | Correction made in V13.2 |
|---|---|---|
| PISCES | Supported edit-and-restoration implementation; C+ | Restored S. The authors measure specificity through answer correctness; our added literal-response comparison is a separate endpoint. |
| Surrogate Fidelity | Message-target implementation defect; M! | Separated the message-index correction from Captum segmentation sensitivity. |
| AdaRAS | Released MBPP selection/test overlap; I! | Bound the finding to the 15 selection questions and 378 test questions; the AIME-RCN transfer experiment is a separate branch. |
| KUDA | Fixed-configuration joint-endpoint evidence; M+, G~, C~ | Changed D to L. Our news evaluation used final epoch three, whereas Table 6 selects epoch two; hardware-specific tuning also differs. |
| Hedonic Neurons | Shared-state loader comparison defect; M!, C! | Verified the released loader and the eight saved state comparisons; named the diagnostic inputs and numerical precision. |

PISCES contributes 48 saved output cells plus restoration receipts. AdaRAS contributes all 120 selection traces and 378 test entries. KUDA contributes six states and 1,800 generated evaluations. Surrogate Fidelity contributes the three existing full-condition rerun records. Hedonic Neurons contributes eight saved per-input results and the prior independent activation-verification receipt. This round checked these records and their provenance; it did not launch new model experiments.

- [PISCES and Hedonic source review](cases_pair_review.json)
- [Surrogate Fidelity, AdaRAS and KUDA source review](cases_trio_review.json)
- [Record-level changes and collection counts](current_record_changes.json)
- [Skill validation receipt](skill_validation_receipt.json)
- [28 record-contract regression checks](skill_contract_regression.json)

The revised totals are 8 supported focal claims, 61 supported with limitations, 125 counterexamples or verified defects, 54 material/access outcomes, 20 scope exclusions, 16 insufficient-evaluation outcomes and 216 papers outside code reproduction. They sum to 500. Measurement occurs in 114 of the 125 defect records; scope occurs in 55 of the 61 limited-support records.

Skill 0.1.2 records the author claim, its conditions and stated limits; identifies added diagnostics; binds findings to the matching result stage and original endpoint; and requires denominators and field-level evidence. Its 28 regression checks validate record contracts. The ten earlier fresh-context assignments remain validation of version 0.1.1.
