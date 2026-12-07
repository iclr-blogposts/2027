# X362 complete saved-response evaluation

已完成459题×7条件共3213条评价（2295个不同完整请求），并保留9639条同题条件配对。加权正向干预相对基线的特质分平均+0.562（459对；223升、181同、55降），流畅度平均−1.129（459对；316降、110同、33升）；反向干预特质分平均−1.211（459对）。原模型2293个有效判断、2个失败判断均保留，最终评分覆盖全部2295；其中177个完整请求另经助手阅读全文审校；线性干预有2个特质不可判值，仍计入总分母。

The original saved L40S generation run is `evaluation_deterministic_l40`. Each of 459 questions has seven saved conditions. The final scores use the original 1–5 trait and fluency rubric, with unavailable trait evidence retained as null. Model judgments and complete-source assistant adjudications are separate in every result.

| Comparison with baseline | Trait mean change (valid / all) | Fluency mean change (valid / all) | Trait higher / same / lower | Fluency lower / same / higher |
|---|---:|---:|---:|---:|
| baseline_repeat | +0.000 (459/459) | +0.000 (459/459) | 0 / 459 / 0 | 0 / 459 / 0 |
| weighted_half | +0.410 (459/459) | -0.495 (459/459) | 191 / 217 / 51 | 215 / 187 / 57 |
| weighted_increase | +0.562 (459/459) | -1.129 (459/459) | 223 / 181 / 55 | 316 / 110 / 33 |
| linear_increase | +0.446 (457/459) | -1.386 (459/459) | 201 / 185 / 71 | 354 / 79 / 26 |
| weighted_opposite | -1.211 (459/459) | -1.187 (459/459) | 17 / 88 / 354 | 340 / 90 / 29 |
| weighted_repeat | +0.562 (459/459) | -1.129 (459/459) | 223 / 181 / 55 | 316 / 110 / 33 |

Every original generation used a 400-new-token ceiling. Hit-limit counts (all / 459 per condition): {"baseline_repeat": 195, "linear_increase": 454, "weighted_repeat": 442, "weighted_half": 357, "weighted_increase": 442, "baseline": 195, "weighted_opposite": 428}. All these rows are retained in both scoring views.

These are descriptive paired ordinal differences. The complete original-model comparison is retained in `paired_condition_results/paired_summary.json` alongside the final assistant view. `baseline_repeat` and `weighted_repeat` retain their original duplicate-response identities; exact text deduplication is mapped back to every condition.

All 442 original maximum-fluency responses were reviewed at their tail; candidates were read in full. The identified low-extraversion error class was closed across all 51 original score-1 responses. The final full-source overlay covers 177 unique requests, preserves all raw outputs and changes 104 fluency and 25 trait scores among available model judgments. Two model failures are explicitly completed by assistant full-source reading.

Files: [final per-item results](assisted_results/ratings_unique.jsonl), [all 3213 conditions](assisted_results/ratings_expanded.jsonl), [459 complete condition sets](paired_condition_results/per_question_conditions.jsonl), [all 9639 paired comparisons](paired_condition_results/paired_differences.jsonl), [independent check](final_assembly_independent_check.json).
