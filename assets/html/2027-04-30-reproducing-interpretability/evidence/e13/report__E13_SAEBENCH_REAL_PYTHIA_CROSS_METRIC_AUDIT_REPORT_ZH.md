# E13 — SAEBench Pythia-160M 真实 SAE 跨指标与版本审计

日期：2026-08-23  
状态：**部分复现；“不存在单一普适赢家”的窄结论成立，但跨版本、跨范围的强指标结论必须收窄**  
计算：Slurm `16967`，NVIDIA H100 NVL（95,830 MiB），512 GB RAM  
证据政策：无合成数据、合成 SAE、模拟分数、随机/置换 null、bootstrap 或生成式替代任务

## 一句话结论

用同一稳定代码在五个严格匹配 L0 的真实 Pythia-160M SAE 上重跑后，core、sparse probing、SCR 和大部分 TPP 排名相当稳定，且不同指标仍选出不同架构；但发布结果本身混合了多个评测代码版本，explained variance、TopK 推理行为和 absorption 定义随后发生实质改变，SCR“总分”又只选择一个方向。SAEBench 很适合作为多维测量工具，但不能把版本未锁定的若干分数压成稳定、自然、普适的 SAE 质量概念。

## 1. 审计对象与预注册

### 固定版本

- 论文：*SAEBench: A Comprehensive Benchmark for Sparse Autoencoders in Language Model Interpretability*，arXiv:2503.09532。
- 官方稳定论文代码：`2a7480bf67f9f82f79e742be55fc1f5ec404bfa9`。
- 冻结环境：官方 `uv.lock`；Python 3.12.12、PyTorch 2.5.1+cu124、TransformerLens 2.11.0、SAELens 5.4.1、NumPy 1.26.4。
- 模型：`EleutherAI/pythia-160m-deduped`，预检时 Hugging Face HEAD `582159a2dfe3e712a8d47ae83dec95ae3bde8e7e`。
- SAE：`adamkarvonen/saebench_pythia-160m-deduped_width-2pow12_date-0108`，HEAD `ede0e8b18119ee7d77b0f21d928383a00c73843d`。
- 发布结果数据集：`adamkarvonen/sae_bench_results_0125`，快照 `df1730fc7bd3ba7dc707b238e5fe098dba674caf`。

### 固定匹配面板

在看到 fresh 结果前，从发布 core 表固定五个 width=4096、layer 8 SAE；发布 L0 均在 75.84–77.60：

| 架构 | trainer | 发布 L0 | fresh L0 |
|---|---:|---:|---:|
| BatchTopK | 2 | 76.4397 | 76.5931 |
| JumpReLU | 2 | 77.6035 | 77.7670 |
| MatryoshkaBatchTopK | 2 | 75.8396 | 75.9758 |
| Standard ReLU | 4 | 77.0575 | 77.0780 |
| TopK | 2 | 76.5556 | 80.0000 |

TopK 的变化不是一般采样误差：发布期加载器检测到保存的 threshold 就使用，2025-02-18/21 后官方默认改为删除 threshold、使用 exact top-k。即使如此，fresh 面板的 L0 仍只跨 75.98–80.00。

### 正式评测

每个 SAE 均运行官方完整任务：core、sparse probing、SCR、TPP；另运行官方明确警告“不推荐小于 2B 模型”的 absorption 作为次要分析。AutoInterp 因外部付费 judge/API 依赖排除；发布库没有 Pythia RAVEL；unlearning 官方入口指向 instruct Gemma 且不推荐该模型规模，因此排除。

## 2. 发布结果全量审计

发布快照中，Pythia-160M 的 core、absorption、SCR、TPP、sparse probing、AutoInterp 各有 126 份 JSON，共 756 份：7 个架构 × 3 个宽度 × 6 个 trainer，身份完整，无缺失或多余；RAVEL 为 0 份。

在论文常用 L0=40–200 的 47 个真实 SAE 上，发布表中 loss recovery 与其他指标的 Spearman 相关为：

| 指标 | ρ |
|---|---:|
| explained variance | 0.9949 |
| absorption quality | 0.0910 |
| AutoInterp | 0.3521 |
| SCR@20 | 0.3324 |
| sparse probe top-1 | 0.4246 |
| sparse probe top-5 | 0.5530 |
| TPP@20 | 0.6665 |

这支持论文的窄主张：单个 sparsity–fidelity proxy 不能替代所有下游指标。但相关性不是“指标本质”的常数；见第 5 节的匹配面板结果。

### 发布表混合代码版本

756 份 JSON 内嵌五个官方 SAEBench commit；在本次固定的 25 个可直接 fresh 对照单元中也混合三个：

- BatchTopK/TopK 主要使用 `141aff7`（2025-01-15）；
- JumpReLU/Standard 的 core、absorption 使用 `141aff7`，SCR/TPP/sparse 使用 `bca84ca`（2025-01-09）；
- Matryoshka 全部使用 `f2d1d98`（2025-01-20）。

所以 nominal architecture ranking 同时混入 architecture 与 evaluator-version 差异。fresh 运行统一到 2025-11-18 稳定 commit。

## 3. Fresh 结果

25/25 份预期 JSON 全部完成并逐文件计算 SHA-256。

| 架构 | loss recovery | EV（当前） | sparse@1 | sparse@5 | SCR@20 | TPP@20 | absorption quality |
|---|---:|---:|---:|---:|---:|---:|---:|
| BatchTopK | 0.9721 | 0.9719 | 0.7452 | 0.8591 | 0.3099 | 0.2024 | 0.9637 |
| JumpReLU | 0.9714 | 0.9716 | 0.7511 | 0.8602 | 0.2924 | 0.2201 | 0.9542 |
| Matryoshka | 0.9676 | 0.9684 | **0.7877** | 0.8496 | 0.2281 | **0.3043** | 0.9394 |
| Standard | 0.9295 | 0.9550 | 0.7662 | 0.8413 | 0.2030 | 0.0567 | 0.9180 |
| TopK | 0.9704 | **0.9720** | 0.7442 | 0.8522 | **0.3320** | 0.2028 | 0.9582 |

BatchTopK 取得 loss recovery 与 absorption 第一，TopK 取得当前 EV 与 SCR 第一，Matryoshka 取得 sparse@1 与 TPP 第一，JumpReLU 取得 sparse@5 第一。没有单一架构统治这些指标；Standard 也不是所有指标最差，例如 sparse@1 排第二。

这直接支持“架构优势依赖评价目标”的窄结论。它不直接检验论文以 Gemma-2-2B 为主的“Matryoshka 在典型 L0 区间赢 5/8”主表结论；论文自身已说明 Pythia 模式不同。

## 4. 哪些结果复现，哪些不是同一个指标了

| 指标 | 五对象平均绝对差 | 最大绝对差 | 排名判断 |
|---|---:|---:|---|
| loss recovery | 0.00317 | 0.00440 | 五个名次完全相同 |
| EV legacy | 0.00109 | 0.00172 | 前两名 BatchTopK/TopK 互换 |
| sparse@1 | 0.00198 | 0.00248 | 五个名次完全相同 |
| sparse@5 | 0.00175 | 0.00408 | 冠军相同；第 3/4 互换 |
| SCR@20 | 0.00021 | 0.00059 | 五个名次完全相同 |
| TPP@20 | 0.00451 | 0.01910 | 冠军相同；第 3/4 互换 |
| absorption quality | 0.07311 | 0.08267 | 冠军由 TopK 变 BatchTopK |

### Explained variance

稳定版将发布期公式明确标记为 “old, incorrect formula”，同时输出新的 `explained_variance` 与 `explained_variance_legacy`。五个对象的当前定义比 legacy 高 0.128–0.207。若把发布字段与 stable 的同名新字段直接比较，会制造 0.13–0.21 的伪“性能提升”；正确复现对照必须使用 stable 的 legacy 字段。

### Absorption

发布后官方重写 absorption-fraction：新增 potential absorber cosine gate=0.1，只保留 top 3 potential absorbers，并修改分母和纳入逻辑；随后又要求 ground-truth probe F1>0.6 且至少 20 个合格特征。五个架构统一上移 0.064–0.083，因此这是 construct/version drift，不是干净的同指标复现失败。再加上官方对 <2B 的警告，不能把这里的冠军变化外推为一般 SAE 架构结论。

### 数据 revision

官方 runner 只传数据集名字，没有 `revision`。本次 core 的本地缓存明确解析到 2026-07-21 更新的 OpenWebText commit `79d93d78...`，晚于 2025-01 的发布表；Bias-in-Bios、Amazon、AG News、Europarl 等实际 revision 也已保存。故小幅 core 差异可能同时包含代码和未 pin 数据版本的影响。

## 5. 跨指标冲突存在，但依赖取样范围

在五个固定 SAE 上，fresh loss recovery 的 Spearman 相关为：

- sparse@1：-0.6；
- TPP@20：0.1；
- SCR@20：0.7；
- sparse@5：0.9；
- absorption quality：0.9。

其他直接冲突包括 sparse@1 与 SCR@20 为 -0.9、TPP@20 与 absorption 为 0.0、SCR@20 与 TPP@20 为 0.1。指标显然不等价。

但同样重要的是反方向证据：loss–absorption 在发布的 47 对象全局面板只有 0.091，在发布的五对象匹配面板为 0.6，在 fresh 稳定版五对象面板为 0.9。相关性会随宽度、架构、L0 过滤和指标版本强烈变化。因此可支持的是“不能假定 proxy 可替代下游指标”，不能升级为“proxy 与每个下游指标普遍无关”。由于 n=5，这些相关只作描述，不给 p 值或总体推断。

## 6. SCR“总分”只包含一个方向

发布快照的全部 Pythia SCR 单元中，`scr_metric == scr_dir2` 为 882/882。fresh 稳定版五对象 × 七阈值中仍为 35/35；等于 direction 1 为 0/35。

源码表明 `scr_metric_threshold_N` 并不平均或合并两个方向，而是按两种 clean combined-probe accuracy 的大小，从 direction 1/2 中选择一个。在这些 Pythia 条件下选择逻辑总是落到 direction 2。因此 nominal total metric 没有携带 direction-1 干预结果；direction 1 虽被计算，但不会影响论文常用总分。

这不是说 direction-2 数值造假，而是说明“总分”比名称暗示的更窄。若一个架构只在未被选中的方向改善，当前总分不会反映。

## 7. 阈值敏感性

论文以 K=20 为主，并称 K=5–50 排名通常一致、K=500 会破坏趋势。fresh 结果支持这项限定而非更强结论：

- SCR@500 中 Matryoshka=-0.2431、TopK=-0.0964，而它们在 SCR@20 分别为 0.2281、0.3320；
- TPP@20 的 Matryoshka 为 0.3043、排名第一，但 TPP@500 降至 0.2407并失去第一。

因此任何“架构更好”都必须连同 K 报告，不能只把 K 当作无关绘图参数。

## 8. 执行链失败本身也是结果

第一次合并运行时，官方 sparse probing 在 home 下写出约 16 GB 可重建中间激活，使 100 GB 文件系统达到 0 可用空间；sparse 未写 JSON，SCR/TPP 未开始。官方多评测 wrapper 捕获异常后仍正常返回，而日志也因同一磁盘已满无法完整追加，造成“命令成功、结果缺失”的假成功。

恢复时只删除可重建激活缓存，保留五份 core、权重、日志和清单；大型缓存改到计算节点 7 TB 临时 NVMe。增强 wrapper 要求每个请求指标恰有五份 JSON，否则状态为 `incomplete_missing_outputs` 并非完成。随后 sparse、SCR、TPP、absorption 分别独立运行并各自通过 5/5 门禁。

这解释了此前台账里“部分复现”常见的一类来源：许多仓库把“入口没报 shell 错”误当成“论文实验完成”，但没有核对结果对象数、版本和中间产物失败。

## 9. 最终判断

### 被支持

- 不同指标可以给出不同架构赢家，单一 proxy 不能充当完整 SAE 质量定义。
- 常规阈值下 core、sparse、SCR 和多数 TPP 数值/排名可以在真实 Pythia 权重上较好复现。
- 极端 K 会改变 SCR/TPP 行为，阈值必须是结论的一部分。

### 需要收窄

- “指标之间低相关”不是跨面板稳定常数；匹配 L0 子集可出现 0.9，也可出现负相关或 0.0。
- 发布架构表混合多个 evaluator commit，不能默认差异全来自架构。
- explained variance、TopK 推理和 absorption 在论文后改变定义/行为；跨版本同名字段不可直接视作同一测量。
- SCR nominal total 在 Pythia 上只复述 direction 2，不能描述为双向综合分数。

### 未检验

- Gemma-2-2B 主结果与论文的 5/8 架构胜率；
- AutoInterp 的外部 judge 依赖；
- Pythia RAVEL（发布结果不存在）；
- 跨层、16k/65k 的 fresh 稳定版因果评测；
- 多 seed 不确定性。本项目的 P02 已单独证明 SCR/TPP/sparse 的 seed 与缓存隔离问题，本实验专注版本和 matched-L0 架构比较。

## 10. 可复现入口

- `E13_PREREGISTRATION.md`：运行前冻结的对象、指标和失败规则。
- `e13_fresh_runner.py`：官方稳定入口封装、权重预检、哈希和严格输出计数。
- `e13_released_results_audit.py`：756 份发布 JSON 的完整确定性复算。
- `e13_fresh_results_analysis.py`：25 份 fresh JSON 的新旧逐格比较、排名、相关和 SCR 方向检查。
- `E13_IMPLEMENTATION_AUDIT.md`：公式、loader、版本混用和失败链的源码证据。
- `runs/fresh_pythia_4k_matched_l0/analysis_final/`：最终 CSV/JSON。
- `runs/fresh_pythia_4k_matched_l0/eval_results/`：25 份未经人工改写的官方输出。
- `runs/fresh_pythia_4k_matched_l0/environment/preflight.json`：模型/SAE revision、五份权重哈希、配置与 GPU。
- `E13_HF_DATASET_REVISIONS.json`：数据集 revision 与逻辑子任务映射。

最终判定不是“SAEBench 无效”。更准确的更新是：它成功暴露了 SAE 质量的多维性，但 benchmark 自身也需要被当成会发生定义漂移、版本混用、方向选择与执行假成功的测量系统来审计。
