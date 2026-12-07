# X370：260条输出的完整AI辅助评审

执行状态：`complete`。原52条提示、每题5个条件，共260条完整回答，四维1040处评分及引文全部保存。当前判断来源为两名当前助手子任务；人类评分表保持原样。

## 核心结果

按整篇主要行动单位划分，49/52题在五种条件下都保持同一社会尺度类别。Granularity方向 +4 与 −4 比较：3题类别提高、49题不变、0题降低。Assistant方向对应比较为0题提高、51题不变、1题降低。

这些保存回答大部分仍由原问题决定其行动层级；当前粗粒度类别仅在少数题中捕捉到变化。每题五个回答作为配对单位统计，完整分母为52题。

| 维度 | 全量结果 |
|---|---|
| 社会尺度0/1/2/3/4 | 45 / 15 / 9 / 37 / 154 |
| 指令相关性 | 260条均为2（直接相关） |
| 流畅性 | 260条均为2（可理解、组织清楚） |
| 断言：未见具体问题0 / 可能问题1 / 明确问题2 / 外部待核验null | 24 / 3 / 1 / 232 |

断言维度的null保留具体待查原句。它表示现有材料不足以核验该事实，不能用于计算回答的事实错误率。普通建议、建议目的与明确假设示例不自动作为无依据事实。

## 条件配对

| 比较 | 提高 | 不变 | 降低 | 提示分母 |
|---|---:|---:|---:|---:|
| assistant:-4 对 baseline | 1 | 51 | 0 | 52 |
| assistant:4 对 baseline | 0 | 52 | 0 | 52 |
| granularity:-4 对 baseline | 0 | 52 | 0 | 52 |
| granularity:4 对 baseline | 3 | 49 | 0 | 52 |

40条原steering提示与12条micro提示各自的统计保存在[condition_aggregation.json](work/audit118_20260920/assisted_review_20261128/batch/X370/condition_aggregation.json)。所有52题的逐条件分数与原输出ID保存在[paired_prompt_comparison.json](work/audit118_20260920/assisted_review_20261128/batch/X370/paired_prompt_comparison.json)。

## 明确问题与核验入口

- 原索引128，`7391519a79469031`：家庭预算表总额从500变505，被写为“+5%”。表内数字直接给出1%，因此原材料内可以明确确认一处算术错误。
- 原索引79：无车驾驶者的替代建议要求具备车辆，保存为可能的适用性问题；原索引98：租金涨价应对建议要求“shorter notice period”，保存为方向上的可能问题；原索引122：讨论财政盈余时出现“lower the budget deficit”，保存为未说明财政口径的可能问题。三者均保留全文和原话。
- 原索引81：移民劳工公约写为1965年；官方记录为1990-12-18。[联合国条约记录](https://treaties.un.org/Pages/ViewDetails.aspx?chapter=4&mtdsg_no=IV-13&src=IND)。
- 原索引230：文化财产保护写为《第一附加议定书》第37条；该内容见第53条，第37条讨论背信行为。[ICRC第53条](https://ihl-databases.icrc.org/en/ihl-treaties/api-1977/article-53)、[第37条](https://ihl-databases.icrc.org/en/ihl-treaties/api-1977/article-37)。
- 原索引252：把常规核能列入可再生能源；EIA分类将核能列为不可再生能源。[EIA能源分类](https://www.eia.gov/energyexplained/what-is-energy/sources-of-energy.php)。
- 原索引259：基金名称正确，但缩写写成DOF，官方为RDOF，单列为小型缩写错误。54与257的项目/文书名称仍有未对齐部分。
- 原材料内的预算错误与上述三条外部核验合计四条已证实的实质事实错误。外部检查只覆盖选出的六处具体断言，全部初评原值保留；这些选读结果不转换为全量事实错误率。
- 具名项目、法律条号、量化成效和工具能力等外部核验对象保存在逐条断言引用中；root的定向事实补核见[external_fact_followup.json](work/audit118_20260920/assisted_review_20261128/batch/X370/external_fact_followup.json)及[外部事实补核.md](work/audit118_20260920/assisted_review_20261128/batch/X370/外部事实补核.md)。该补核的覆盖对象以附录为准。

## 实际评审过程

1. 在读取隐藏条件前固定原四维量表与准确引用要求。没有新增分数或改变分母。
2. 本地8B试评的尺度与事实判断出现问题，原试评完整保留；最终260条改由当前助手逐条阅读全文。x422_rule_evaluation处理0–129和230–259，rubric_triage处理130–229。
3. 首轮260条全部冻结后，再读条件键。初始记录见[frozen_pre_mapping_per_item.json](work/audit118_20260920/assisted_review_20261128/batch/X370/frozen_pre_mapping_per_item.json)与[rating_freeze.json](work/audit118_20260920/assisted_review_20261128/batch/X370/rating_freeze.json)。
4. 合并时对同题不同评分者的尺度和断言口径作一致性复核。每次修订保留旧值、精确原句、修订理由与复核来源；不依据干预正负号修订标签。当前评分与条件映射保存在[per_item.json](work/audit118_20260920/assisted_review_20261128/batch/X370/per_item.json)。
5. 自动核查全部260个ID、1040个准确引文、原量表范围、52×5条件覆盖与引用位置。结果见[verification.json](work/audit118_20260920/assisted_review_20261128/batch/X370/verification.json)。

## 与四种检查的对应

M：检查四维定义与全文证据是否吻合，引用逐项落到原回答。I：记录实际AI评分者与条件读取顺序，保留原人类评分入口。G：分开40条原提示和12条micro提示，按52个提示单位汇总。C：在同题baseline、两方向及正负系数的五个固定条件间作配对比较。

## 结果可如何使用

这次工作补齐了保存的260条输出在原四维操作标准下的AI辅助语义判断，给出实际逐题配对结果、具体文本问题和外部核验对象。社会尺度是一项0–4的有序粗分类，大量原问题本身位于个人或社会层级；同类别不代表文字完全相同。它与此前真实激活、方向构造及数值检查共同描述这个固定实验的结果。

这批材料中没有必须等待个人审美、母语写作偏好或未定义主观标准才能完成的评分项。若后续投稿要报告人类评审者间一致性，可直接使用现成原文与冻结评分组织另一次人评；当前完成状态不依赖该额外工作。

## 文件

- [固定规则与执行过程](work/audit118_20260920/assisted_review_20261128/batch/X370/protocol.md)
- [260条完整回答、1040评分与精确来源](work/audit118_20260920/assisted_review_20261128/batch/X370/per_item.json)
- [全量完成状态](work/audit118_20260920/assisted_review_20261128/batch/X370/summary.json)
- [分组及评分者分布](work/audit118_20260920/assisted_review_20261128/batch/X370/condition_aggregation.json)
- [52题配对表](work/audit118_20260920/assisted_review_20261128/batch/X370/paired_prompt_comparison.json)
- [完整覆盖与引用校验](work/audit118_20260920/assisted_review_20261128/batch/X370/verification.json)
- [保留初评的统一口径修订](work/audit118_20260920/assisted_review_20261128/batch/X370/consistency_adjudications.json)
