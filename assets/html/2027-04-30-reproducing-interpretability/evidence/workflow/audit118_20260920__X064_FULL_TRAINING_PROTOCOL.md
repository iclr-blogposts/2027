# X064 KUDA: released MUSE training and paired component control

Frozen before these new training runs or evaluation outputs. Earlier single-gradient execution was insufficient to test forgetting and retention.

Use the frozen released MUSE news and books target models, original Llama2 tokenizer, and all author-published MUSE forget/retain input files. No new synthetic input, random direction/null, permutation, bootstrap, paid scorer or WMDP experiment.

Run the explicit released shell settings: news beta=2, tau=.004, learning rate 5e-5, three epochs; books beta=.1, tau=.08, learning rate 1e-5, five epochs. Both use layer 7 representation, updating layers 4–7 down-projection modules, original BF16 model, source projected optimizer/gradient-clipping order, batch 1, accumulation 4, context 1024, seed 42. These shell settings differ from the YAML defaults and possibly historical paper tuning; keep that scope explicit and do not select test-best parameters.

For each corpus compare full KUDA with its projection disabled, holding original loss, data order, initialization and update budget fixed. Preserve source projection statistics from real retain activations and original tau, including any fallback to the smallest singular direction. This is a component ablation, not a random-null experiment.

Record actual tokenized training batches, step counts, losses, sampled actual pre/post-projection gradient norms, final changed parameters and frozen-parameter equality. API compatibility changes (Trainer tokenizer→processing_class) are isolated and documented; no objective or training budget changes. Full optimizer checkpointing retains the author's epoch schedule.

After training evaluate both new variants and the original target on all published MUSE knowledge-memory forget/retain, verbatim-memory and privacy-leak inputs with source scoring, preserving raw generations and per-input scores. Add deterministic repeated baseline on the first 16 released inputs. No claim of general erasure, unseen attacks, semantic uniqueness or exact historical checkpoint identity follows from these benchmarks.
