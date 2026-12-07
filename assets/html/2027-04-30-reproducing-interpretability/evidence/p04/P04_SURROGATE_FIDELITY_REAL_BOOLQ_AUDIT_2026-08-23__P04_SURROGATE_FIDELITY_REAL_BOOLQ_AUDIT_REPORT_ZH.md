# P04《Surrogate Fidelity》真实 BoolQ 复现与发布实现审计

完成日期：2026-08-23（JST）  
论文：Meta FAIR, *Surrogate Fidelity: When Can Open LLMs Explain Closed Ones?*，arXiv:2606.32008  
公开代码：https://github.com/facebookresearch/surrogate  
锁定 commit：`43184f819f062af6071a66d6c707097c87e46a03`  
服务器：compute-host / Slurm 16915 / gnode03 / NVIDIA H100 NVL

## 摘要

本审计的结论是：**论文提出的“代理模型有效性必须在解释所需层级上直接验证”这一
方法论主张仍然合理，但论文的主要 BoolQ 数值不能由公开仓库与公开结果包独立重建；
公开 runner 还包含一个会改变 intervention 对象的消息索引错误。** 因此判定为
**关键实现不一致 / 主文数值未能独立复现**，而不是对抽象框架本身的全面否定。

公开实现把 dialog 定义为 `[system, user]`，attention 明确分析 `messages[1]` 的真实
BoolQ user prompt，但 ablation 却读取并修改 `messages[0]`。发布结果也留下完全一致的
指纹：每个 prompt 恰好只有 3 个 ablation，总计 9,810，而固定 system instruction
按发布 regex 正好分成 3 段。发布 segment 表的 18,020 行实际上是 17,792 条用户
attention 段与 9,810 条 system ablation 段按 `seg_idx` 外连接的并集，不是论文所写
的 27,516 个 user-message sentence ablations。

我们用公开 Qwen2.5-0.5B-Instruct 与 Qwen2.5-3B-Instruct、全部 3,270 条真实 BoolQ
validation prompts 做了三个全量 H100 条件：原 runner、只修消息索引、以及同时修消息
索引并采用论文所述 Captum sentence pattern。`F_pred` 因原始 prompt 不变而保持
约 0.258；`F_attr` 则从原 runner 重跑的 0.128628（发布 artifact 为 0.115756）改为
user-message regex 的 0.228787 与 Captum user-message 的
0.249086。这证明公开实现测得的 attribution fidelity 对“实际删的是
哪条消息”高度敏感，不能把发布数值直接解释成 passage-level explanation transfer。

整个审计没有使用合成数据、synthetic SAE、模拟分数、随机/置换 null 或 bootstrap。

## 1. 论文主张与可证伪条件

论文区分：

- `F_pred`：两个模型在未干预输入上的输出 log-odds 一致度；
- `F_attr`：逐句 leave-one-out 后，两个模型的 log-odds 变化一致度；
- attention、perturbation magnitude、alignment 等 white-box 信号；
- “access–validity inversion”：容易得到的高一致 white-box 信号不一定预测更贴近
  因果的 input-ablation attribution。

主文 Table 1 写明 BoolQ sentence-level 有 3,270 prompts / 27,516 segments，11 个
模型；open→open 的 Pearson R² min/median/max 为：`F_pred`
0.177/0.652/0.795，`F_attr` 0.091/0.432/0.560。实践建议进一步称 prediction
fidelity 会“consistently overstate”解释所需层级的一致度。

本次预先采用以下失败判据：

1. 公开 runner 的 intervention 若不作用于论文写明的 user message，主文数值不能由
   该 runner 视为已复现；
2. 发布结果的 prompt/segment/model cardinality 若与主文不一致，必须把“发布 artifact
   复算”和“论文数值复现”分开；
3. 修正 intervention 目标后 `F_attr` 若发生实质变化，说明消息目标是足以改变 claim
   数值的实现要素；
4. 只要两模型子集不足以推翻论文全部模型上的定性结论，就不得夸大为整篇论文被否定。

## 2. 真实实验对象与环境

### 2.1 输入

- SuperGLUE BoolQ validation：3,270 条真实 passage/question；
- `Qwen/Qwen2.5-0.5B-Instruct`；
- `Qwen/Qwen2.5-3B-Instruct`；
- 论文发布的两模型 segment/token TSV 与全量 `f_table.tsv`；
- arXiv 源码 tar SHA-256：
  `db00bf31277ad1c9b8dc9f49ac9c49c11be3521b4dea6587d54e4f5fd5c2d556`。

### 2.2 计算环境

- Python 3.12.12；PyTorch 2.11.0+cu130；Transformers 4.57.6；
- datasets 3.6.0；pandas 2.3.3；SciPy 1.17.1；
- NVIDIA H100 NVL 95,830 MiB；
- 完整 freeze、脚本哈希和 `/usr/bin/time -v` 日志随包保存。

上游 `pyproject.toml` 只有宽松版本下界；本次先跑 10 条真实 prompt 的双模型
attention+ablation smoke test，确认链路后才运行全量。smoke 数值不进入正式结论。

### 2.3 明确未做的事情

- 没有生成或重写 BoolQ 文本；
- 没有 synthetic/model-free 统计实验；
- 没有随机标签、置换 null 或随机方向；
- 没有 bootstrap；发布 F-table 自带的区间不作为本次新证据；
- 没有调用闭源 API，因此结论只覆盖公开 artifact 与一对 open-weight 模型。

## 3. 发布 point estimates 可复算，但不是主文生产对象

对发布 TSV 运行官方 consolidation/log-odds 后处理，并独立计算 point estimates：

| Metric | Pearson R² | Spearman | 有效单位数 |
|---|---:|---:|---:|
| F_pred | 0.255455 | 0.520254 | 3,270 prompts |
| F_attr | 0.115756 | 0.340263 | 9,810 ablations |
| F_attn_mean | 0.929029 | 0.931369 | 17,792 user segments |
| F_mag | 0.936180 | 0.887839 | 9,810 ablations |
| F_align | 0.202089 | 0.520283 | 9,810 ablations |

这些值与发布 `f_table.tsv` 对应行在浮点精度内一致。这说明后处理可复现，但不说明
intervention 对象正确。

发布 `f_table.tsv` 的 BoolQ `F_pred` 有 12 个模型名和 66 个无序 pair，而论文写
11 个模型（应为 55 pair）。从 representation 行识别出的 5 个 open-weight 模型上，
发布表与论文 Table 1 对比为：

| Metric | 发布 min/median/max | 论文 min/median/max | 发布−论文 median |
|---|---:|---:|---:|
| F_pred | 0.186 / 0.662 / 0.784 | 0.177 / 0.652 / 0.795 | +0.010 |
| F_attr | 0.004 / 0.021 / 0.116 | 0.091 / 0.432 / 0.560 | -0.411 |
| F_attn_mean | 0.929 / 0.960 / 0.987 | 0.762 / 0.905 / 0.984 | +0.055 |
| F_mag | 0.909 / 0.949 / 0.974 | 0.641 / 0.855 / 0.903 | +0.094 |
| F_align | 0.001 / 0.007 / 0.202 | 0.058 / 0.200 / 0.294 | -0.193 |

因此“发布结果可复算”与“论文 Table 1 可复现”是两件不同的事；后者没有成立。

## 4. 关键源码错误：attention 与 ablation 分析不同消息

公开 commit 的逻辑关系是：

```text
make_dialog(system_prompt, user_prompt)
  messages[0] = system
  messages[1] = user

attention_segment_scores: dialog.messages[1].content
segment_and_ablate:       prompt.messages[0].content
```

对应源码分别位于：

- `surrogate/model_types.py` 第 30–31 行；
- `surrogate/attention_scoring.py` 第 264 行；
- `surrogate/text_augmentation.py` 第 35 行，并在第 47 行写回 index 0。

这不是单纯注释错误。发布真实结果满足：

- 两台模型、3,270 prompts 均恰好 3 个 ablation；
- representation/ablation 非空行均为 9,810 = 3 × 3,270；
- user attention 非空行均为 17,792；
- 228 个 prompt 的 user regex 只有 2 段，和 3 段 system ablation 外连接后多出一个
  只含 representation 的 `seg_idx=2`，使总行数从 17,792 变成 18,020。

这构成源码、发布 payload 与精确计数三重一致证据：发布 `F_attr` 删除的是固定 system
instruction 的三个片段。

## 5. 全量真实模型复现与修正实验

### 5.1 条件

| 条件 | Attention 文本 | Ablation 文本 | 分句器 | prompts |
|---|---|---|---|---:|
| 原 runner | user | system | 发布 regex | 3,270 |
| 修消息索引 | user | user | 发布 regex | 3,270 |
| 修消息索引 + Captum | user | user | Captum sentence pattern | 3,270 |

三个条件使用完全相同的原始 BoolQ 和模型。只修消息目标的条件用于隔离 index bug；
Captum 条件再检验论文写明的分句器。

### 5.2 结果

| 条件 | segments / ablations | F_pred R² | F_attr R² | F_attn_mean R² | F_mag R² | F_align R² |
|---|---:|---:|---:|---:|---:|---:|
| 原 runner | 18,020 union rows / 9,810 ablations | 0.257727 | 0.128628 | 0.929088 | 0.938142 | 0.210847 |
| user + 发布 regex | 17,792 rows / 17,792 ablations | 0.257727 | 0.228787 | 0.929088 | 0.585553 | 0.113977 |
| user + Captum | 23,674 rows / 23,674 ablations | 0.257727 | 0.249086 | 0.840069 | 0.685936 | 0.095187 |

原 runner 全量重跑与发布对象的行数、列顺序和所有非数值结构字段逐行一致；关键 point
estimate 的差异较小（例如 F_attr 0.1286 vs 0.1158），但原始数值并非逐位相同。这表明错误不是离线
审计误读，而是公开执行路径的真实行为。

修正后最重要的变化是：只改消息索引便使 `F_attr` 增加 0.100159，
`F_pred-F_attr` 从 0.129099 缩到 0.028940；再换成 Captum pattern 后，`F_attr`
增加到 0.249086，与 `F_pred` 只差 0.008641。与此同时 `F_mag` 从 0.938142 降到
regex 的 0.585553、Captum 的 0.685936，`F_align` 从 0.210847 降到
0.113977/0.095187。也就是说，公开实现制造了更强的“prediction 明显高于
attribution”差距，也制造了异常高的 perturbation-magnitude 一致性；修正真实
intervention 对象后，这个具体 Qwen pair 的 headline 差距几乎消失。

### 5.3 真实置信度分层

发布 artifact 中，这一模型对的总体 `F_pred > F_attr`，但按两模型绝对 log-odds
均值的真实五分位分层：最低档 `F_pred R²=0.0103`、`F_attr R²=0.0811`；第二档
0.0532 vs 0.1089。到最高档才变成 0.5801 vs 0.1837。

因此“prediction fidelity overstates attribution fidelity”适合作为总体/高置信区间的
经验性描述，不是对每个真实置信度层都成立的点态规律。论文附录本身也讨论置信度
效应；本次结果把这一边界落实到公开的特定模型对。

## 6. 分句器也是未闭合的复现边界

在全部真实 BoolQ user prompts 上：

- 发布 regex：17,792 段，平均 5.441；
- Captum v0.9.0 官方 sentence pattern：23,674 段，平均 7.240；
- 3,187 / 3,270 prompts 的两种段数不同；
- 论文报告：27,516 段，平均 8.415。

当前官方 Captum pattern 能解释一部分差距，但仍少 3,842 段。论文源码承认仓库 regex
比 production sentence-tokenizer 产生更少的段，但公开仓库没有提供能得到 27,516 的
生产分句器或对应主文 per-model 原始结果。因此本审计不会把 Captum 修正版冒充主文
的精确重建；它是有明确来源、可复跑的敏感性条件。

## 7. 对论文 claim 的逐层判定

| Claim | 判定 | 理由 |
|---|---|---|
| 发布 Qwen pair 的 point estimate 可复算 | 成立 | 独立后处理与 `f_table.tsv` 浮点一致 |
| 公开 runner 实现论文所述 user sentence ablation | 不成立 | ablation 使用 system index 0；payload 每 prompt 恰 3 段 |
| 公开 artifact 可重建 Table 1 | 不成立 | 12 vs 11 模型；18,020/9,810 vs 27,516；open→open `F_attr` median 0.021 vs 0.432 |
| 输出一致度可以高估归因一致度 | 仅弱成立，需收窄 | 修正 user+Captum 后 0.257727 vs 0.249086，只差 0.008641；低置信前三档均为 F_attr>F_pred |
| 高 white-box 一致度足以证明 explanation transfer | 不支持 | 即使在修正条件下也必须直接报告目标层级；这一方法论建议仍合理 |
| “consistently overstates” 是无条件规律 | 需收窄 | 发布真实置信度最低两档中 F_attr > F_pred；依赖模型对与分层 |
| 本审计否定所有 closed-model surrogate 结论 | 未检验 | 未调用闭源 API，不能从一对 open models 外推 |

## 8. 哪些因素可能造成主文 claim 不成立或数值漂移

按本次证据强度排序：

1. **消息索引 / intervention target**：system 与 user 删除测量的是不同问题，且本次
   全量真实模型实验显示会实质改变 `F_attr`；
2. **生产分句器未发布**：同一真实 dataset 的公开 regex、Captum v0.9.0 与主文段数
   三者不同；
3. **artifact/model universe 漂移**：发布 F-table 为 12 模型/66 pair，主文为 11/55；
4. **统计总体与条件层**：总体 `F_pred>F_attr` 不代表每个置信度分层成立；
5. **模型对覆盖**：0.5B→3B 的结果不能代表 Qwen 7B→14B 或 open→closed；
6. **宽松依赖版本**：pyproject 没有完整 lock；浮点级数值可能随 torch/transformers
   变化，但无法解释消息目标和 cardinality 的离散错误。

## 9. 限制

- 只重跑两个公开 Qwen 模型；没有 7B/14B、Llama 或闭源 API；
- 没有拿到主文生产分句器和 27,516 段的原始 TSV；
- Captum v0.9.0 修正版是可追溯的近似生产条件，不是声称与作者内部 pipeline 相同；
- 没有 bootstrap，因此不提供新置信区间；所有比较是完整真实样本的 point estimate；
- 论文 conceptual recommendation 可能在正确实现下仍成立。本报告质疑的是当前公开
  证据能否支持具体数值与“一致”措辞。

## 10. 最终结论

**最终状态：关键实现不一致；论文主文数值未独立复现。**

可确认的正面部分是：代理模型不能只凭输出或表示相似就被假定为解释有效，验证应匹配
实际解释层级。不能确认的部分是公开代码/数据与主文 Table 1 的一致性。发布 runner
在 attribution 路径上删错消息，发布结果包的段数、模型数和 open→open 汇总也与主文
不一致；所以它不能被当作主文 claim 的可执行证据。

对后续使用者最直接的建议是：任何 surrogate fidelity 评估都必须在 manifest 中显式
记录 `(message_role, message_index, segmenter_name, segmenter_version, segment_count)`，
并在至少一个 prompt 上保存真实 ablated text。否则即便指标名称写作 `F_attr`，也可能
测量完全不同的 intervention。

## 11. 归档位置

本报告、输入、源码审计、三条件真实结果、日志、环境 freeze、manifest 和全量哈希均
保存在同一输出目录。端到端执行步骤见 `WORKFLOW.md`，机器可读边界见
`EXPERIMENT_MANIFEST.json`。
