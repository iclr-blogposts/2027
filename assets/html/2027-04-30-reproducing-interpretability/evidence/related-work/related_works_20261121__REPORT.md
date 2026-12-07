# Related work 调查：这项可解释性审查的贡献应放在哪里

2026-11-21（Asia/Tokyo） · 供讨论的独立报告 · 当前正文 EN-4 未修改

## 先说结论

**这项工作有可以清楚表达的贡献。最有力的定位是：一项由 AI 执行工具操作、以具体实验为依据的可解释性研究审查，展示研究材料如何转化为可以使用、需要修正或仍待补齐的证据，并把这些检查整理成可复用流程。**

读者最终应从文章中得到三样东西：这个研究集合目前具有怎样的证据基础；哪些具体实现和评价选择会改变对解释性主张的判断；怎样在自己的论文上执行同类检查。我们已有的总图、五个案例和 skill 实测分别承担这三项贡献。

调查也找到了几项必须正面讨论的近邻。Hugging Face 与 alphaXiv 已组织过涉及两千多篇论文的 AI 辅助复现；Lan 等人已提出机制可解释性的持续审查方案；ReproBridge、RECLAIM 已把执行证据、独立核验和复现流程做得相当具体。因此，应把文章的重心放在**我们新增的实证发现与领域方法**，充分引用这些前人的工作。下文区分来源中实际报告的内容与我们据此作出的定位判断。

本次核对了 **21 项相关工作与活动**，另核对 ICLR 2027 Blogposts Track 的官方征稿说明。检索覆盖通用自动复现、实际大规模应用、AI 审查、可解释性评价四条线；详细来源与阅读范围见 [REFERENCES.md](REFERENCES.md)，英文定位草稿另存于 [POSITIONING_EN.md](POSITIONING_EN.md)。

## 1. 最接近的工作已经做到什么

### 1.1 大规模、逐主张的 AI 复现已经有直接先例

**ICML 2026 Open Reproductions** 是目前最应该在引言中承认的应用先例。组织方报告 1,221 名参与者、6,816 份 logbook，涉及 **2,226 篇被尝试复现的论文**。活动围绕论文主张组织代码、执行记录与结果，区分 verified、falsified、toy 与 inconclusive，并专门复查被报告为推翻的结果。这里的 2,226 是尝试覆盖的论文数。[组织方总结](https://huggingface.co/blog/icml-2026-open-reproductions)

它直接影响我们的写法：使用 AI、覆盖很多论文、按主张记录结果、保留失败证据，都有先例。我们的比较点应当是**可解释性特有的对象与检查，以及它们在这一研究集合中实际揭示的问题**。规模有助于说明工作量和覆盖面，不宜单独承担 novelty。

另一项实际应用是 Xu 与 Yang 的 **Scaling Reproducibility**：在 384 项政治学研究、3,523 个实证模型上组织复现，并进一步对部分工具变量结果开展再分析。**SEER-Repro** 则从 20 篇医学研究的 2,190 个原子主张出发，复现后继续考察合理分析选择下的稳健性。两者说明“复现之后继续检查结论”也已有实证研究。[Scaling Reproducibility，v3](https://arxiv.org/abs/2602.16733v3)；[SEER-Repro，v1](https://arxiv.org/abs/2610.23845v1)

我们与它们的联系很自然：同属 AI 支持的研究再分析；我们进一步处理解释性研究里的特征身份、真实激活、选择数据、干预位置、模型状态和联合评价端点。

### 1.2 机制可解释性审查也已有直接的方法论先例

Lan 等人的 **Make Mechanistic Interpretability Auditable**（ACL 2026）提出通过持续协作审查形成指南，追踪主张与来源，并讨论如何借助 agent 扩大代码与实验核查。文章包含具体方法问题和审查示例，已经触及测量选择、选择性展示和因果控制。[正式发表页](https://aclanthology.org/2026.acl-long.159/)；[全文](https://arxiv.org/html/2606.00033v1)

**这是领域定位上最接近的一篇。** 我们可以直接接上它提出的研究议程，再呈现已经完成的材料调查、逐例实验和可复用执行说明。我们新增的内容在于具体证据及其覆盖，不在于首次提出“机制可解释性需要被审查”。

### 1.3 自动执行、证据核验与可复用流程已有很强的近邻

| 近邻 | 已有贡献与我们重叠之处 | 本文应突出什么 |
|---|---|---|
| **ReproBridge**，2026-11 预印本 | 将论文对象整理为可执行代码、环境、启动方式和指南；使用持续记录、任务约定与独立审查者核验执行证据。在 36 篇测试论文的 387 个实验、1,029 项任务上评估准备材料的作用，也讨论论文与代码之间的矛盾。[论文](https://arxiv.org/abs/2611.08452) | 我们把解释性主张拆成 M/I/G/C 的实际检查，并报告这些检查发现的科学问题。任务说明、日志和独立验收属于共享的工作方法。 |
| **RECLAIM**，2026-09 预印本 | 在 100 篇 NeurIPS 2025 论文中冻结核心结果、配置与容差，按材料划分运行、重训、重实现三个层级；另设审查者核对执行文件与结果。[论文](https://arxiv.org/abs/2609.28850v1) | 重点落在解释性证据的有效性和条件：例如实验比较是否成立、选择与评价对象是否交叠。 |
| **ReplicatorBench**，2026 | 把材料检索、实验设计执行与结果解释连起来，同时纳入人类核验过的可复现与不可复现主张。[论文](https://arxiv.org/abs/2602.11354v3) | 我们补充解释性研究的对象匹配和具体材料缺口；“考虑失败案例与材料不齐”本身已有先例。 |
| **BenchGuard**，COLM 2026 版本 | 联合检查 benchmark 规范、代码、数据与评价器，定位影响评价有效性的跨文件问题。[论文](https://arxiv.org/abs/2604.24955v2) | 我们关注跨论文的解释性科学主张，并通过实际激活、对象身份和干预对照定位问题。 |
| **ReproAgent**，2026 | 通过持续保存的实施约定与参考材料组织代码构建、执行准备和修复；报告 PaperBench Code-Dev 结果。[论文](https://arxiv.org/abs/2608.24291v1) | skill 的价值在于检查内容和证据要求，以及具体使用测试；“给 agent 一份规范”已有成熟近邻。 |
| **Paper2Agent**，Nature 2026 | 把论文及其代码、数据和工作流转为可调用的研究 agent，并进行测试与教程执行。[论文](https://www.nature.com/articles/s41586-026-11044-y) | 我们整理的是跨论文复用的审查程序；它重点包装每篇论文自身可提供的研究能力。 |

这里有一个重要写作判断：**我们可以把 skill 作为资源与实践贡献来写，而且应当写；它的贡献需要由检查的具体内容和实测案例说明。** 这比泛泛强调“用了多个 agent”“有一个独立 reviewer”更有说服力。

### 1.4 自动复现基准与 AI 审稿提供哪些背景

| 工作 | 研究对象和评价单位 | 对本文的作用 |
|---|---|---|
| **PaperBench**，ICML 2025 | 20 篇 ICML 2024 论文，8,316 个细分评分任务；要求从头实施并执行，作者代码对参评 agent 不开放。[正式论文](https://proceedings.mlr.press/v267/starace25a.html) | 解释“衡量 agent 能否复现论文”这条研究线。我们提供的是一个领域的证据调查和检查发现。 |
| **CORE-Bench**，2024/2025 | 90 篇论文、270 个任务，围绕现有代码与数据的计算复现。[论文](https://arxiv.org/abs/2409.11363) | 说明依靠作者材料进行复现已有基准。其 2026 年后续工作进一步讨论基准饱和、捷径与构念有效性。[后续论文](https://arxiv.org/abs/2606.26158v1) |
| **ScienceAgentBench**，ICLR 2025 | 44 篇论文中的 102 个科学任务，评价 agent 交付可执行分析程序的能力。[正式论文](https://proceedings.iclr.cc/paper_files/paper/2025/hash/f12b4df26344f3be803c06b555252efe-Abstract-Conference.html) | 放在自动科研能力评价背景中，一句足够。 |
| **ProReviewer**，2026-10 修订版 | 用结构化记录组织审稿调查；主体实验围绕稿件内部信息，外部检索原型另列。[论文](https://arxiv.org/abs/2606.13349v2) | 帮读者区分文字审稿、材料核查和实际实验核查的不同证据来源。 |
| **The AI Scientist**，2024 | 把想法生成、代码、实验、论文写作与自动审稿连接成研究流程。[论文](https://arxiv.org/abs/2408.06292v3) | 交代 auto research 背景，无需占据 related work 主体。 |

这些工作的百分比对应不同任务：细分 rubric 得分、程序成功率、数值匹配率、主张核验比例。我们的 8/59/129/88 对应集合内的焦点主张分类。正文比较时应说明各自的研究问题，保留各自分母；本文没有必要做跨基准成功率排名。

## 2. 我们可以据现有结果提出的三项贡献

### 贡献一：一幅连通材料可用性与主张证据的领域图景

我们将 500 篇论文放进同一个可追查集合，记录它们的材料入口、实验对象和焦点审查结果。当前图中，284 篇进入代码分支，216 篇位于该分支之外；284 篇内的焦点结果为 8 项支持、59 项有限支持、129 项反例或已验证缺陷、88 项未裁决。作者材料缺口、访问限制、范围限制与评价缺口保留各自含义。[当前总图与计数证据](../blog_current_20261115/EVIDENCE_INDEX.md#collection)

**新增价值：** 读者能够从总图走到一个确切实验或确切缺失对象，理解一个领域的研究结果离可使用证据还有哪些步骤。已知自动复现工作提供了强有力的执行与评价方法；我们把这种调查落在解释性研究的异质对象上，并保留难以执行的案例。

建议贡献句：

> We document material availability and focal-claim evidence across a collection of 500 interpretability papers, linking aggregate outcomes to the experimental objects, checks, and remaining gaps behind them.

500 描述调查集合；新正文中继续明确 284 的代码分支和各项检查深度。总图中的 263 合流包含多种材料、访问及范围原因，应沿用已确认的细分类。这个口径能够让宏观图与具体案例互相解释。

### 贡献二：通过控制具体对象，揭示解释性结论受哪些选择影响

这应当是文章的主贡献。M/I/G/C 各自有长期方法论基础；我们的增量是把问题落到真实对象，执行检查，再把变化追到一个可说明的原因。

| 检查 | 既有研究基础 | 我们已有的具体增量 |
|---|---|---|
| **M：测量有效性** | 忠实性与表面合理性需要区别；saliency sanity checks、activation patching 的指标研究已说明评价设计的重要性。[Jacovi & Goldberg](https://aclanthology.org/2020.acl-main.386/)；[Adebayo 等](https://papers.nips.cc/paper/8160-sanity-checks-for-saliency-maps.pdf)；[Zhang & Nanda](https://arxiv.org/abs/2309.16042) | P04 追到删除对象与分句操作，固定模型和原提示，依次改变对应实现，重算原指标。贡献是明确哪项操作改变了观察。 |
| **I：评价独立性** | 数据泄漏和评价集参与方法选择已有系统研究。[Kapoor & Narayanan](https://www.sciencedirect.com/science/article/pii/S2666389923001599) | X351 从 120 条轨迹追到 15 道原问题，再核对这 15 道题全部进入 378 题测试集，把独立性的单位明确到问题身份。 |
| **G：结论适用范围** | 评价条件、泛化范围和主张强度是既有科学审查问题；上述 Lan 等人的指南直接讨论解释性主张与证据。 | X064 同时追踪遗忘与保留，在固定配置中做成对比较，说明哪个联合要求没有得到满足。 |
| **C：干预与比较状态** | Activation patching 方法研究已经讨论干预设置如何影响解释。[Zhang & Nanda](https://arxiv.org/abs/2309.16042) | X255 从共享模型对象追到真实激活，确认原双 hook 比较了同一状态，再用关闭适配器与回填恢复检查验证实际变化。 |

X246 的可逆编辑让读者先看到一项可直接观察和恢复的操作；随后四类案例解释如何追问其证据。案例与逐例结果的入口见[正文证据索引](../blog_current_20261115/EVIDENCE_INDEX.md)。近期 skill 测试又补充了 X255 的新 GPU 激活核验；该结果可以作为后续版本的补充证据，按自己的模型身份与日期呈现。[补验报告](../skill_forward_test_20261119/技能独立实测报告.md)

建议贡献句：

> Through controlled case studies, we show how measurement targets, evaluation-unit identity, joint endpoints, and model-state construction change the evidence available for an interpretability claim.

这里的新意由每个案例的实际检查承担。四个字母帮助组织这些工作，读者也可以把同样的问题带回自己的实验。

### 贡献三：提供并实测一套可以执行的审查流程

skill 把材料搜索、对象匹配、限定任务说明、执行边界、所需返回文件和结果核验写成可操作步骤。它最值得公开的部分，是读者能据此生成什么检查，以及拿到什么可复查产物。[当前技能与配套资源](../claim_audit_skill_20261119/interpretability-audit/SKILL.md)

已有测试能够支持这项资源贡献：

- **第一轮八篇**覆盖 M/I/G/C。测试暴露了 X351 的证据转结论错误和 P04 的原指标遗漏，修订后复测；延迟执行的检查也已完成，其中 X255 有新 GPU 激活检查。首轮与反馈后结果分别留存。[八篇报告](../skill_forward_test_20261119/技能独立实测报告.md)
- **第二轮十篇**采用未参与上轮修订的案例：五篇用保存的真实输入、激活和输出做数值核查，另五篇从公开论文入口重新寻找缺失材料。9 篇首轮直接通过；X349 的验收脚本并列分数处理修复后通过，skill 保持 v0.1.1。[十篇报告](../skill_holdout_test_20261119/REPORT.md)

**新增价值：** 把审查经验变成别人可以执行并检查返回证据的资源，而且测试覆盖了“有结果可算”与“缺关键对象”两种工作场景。它的使用证据应按这两个场景呈现。若未来要研究它相对普通 agent 提示的性能增益，可以另做同预算对照；本篇的实证与资源贡献已经有相应材料。

建议贡献句：

> We package the checks as a reusable audit workflow and evaluate its use on executable and material-limited cases, retaining the initial findings, verification results, and subsequent repairs.

## 3. 哪些表述最适合现在这篇投稿

| 想表达的价值 | 推荐写法 | 对应证据 |
|---|---|---|
| 工作覆盖广 | “A collection-level audit of 500 interpretability papers, with executable checks where matching objects were available.” | 总图、逐项台账、材料记录 |
| AI 真正参与研究操作 | “An AI-assisted, tool-executed workflow for material search, implementation inspection, and claim-specific experiments.” | 实际搜索、任务说明、作业与结果记录 |
| M/I/G/C 有方法价值 | “Four operational questions that connect familiar validity concerns to concrete checks.” | 来源文献、检查指令与五个案例 |
| skill 可以交付 | “A reusable workflow tested on numerical audits and incomplete-material searches.” | 两轮测试报告与逐项证据 |
| 结果具有科学意义 | “Specific implementation and evaluation choices change what the tested evidence supports.” | 控制条件、逐例结果、原指标复算 |

“first”“largest”“fully autonomous”“优于人类审稿人”都没有必要放进贡献句。上面的写法直接说明做了什么、发现了什么、别人能使用什么，读者也能逐项核实。

ICLR Blogposts Track 的官方征稿明确欢迎复现、分析、扩展和新的理解，强调清楚的讲解与实际洞见。这个定位与当前以五个案例串联的文章结构契合。投稿应让案例解释充分，让方法和证据可查。[ICLR 2027 官方征稿](https://iclr-blogposts.github.io/2027/call/)

## 4. 30 篇历史同行评审怎样与 related work 接起来

两部分承担不同但连续的作用。**Related work 交代 AI 复现和解释性审查已经发展到哪里；历史评审说明科学审查中为何需要关注这些具体问题。** 然后我们展示工具执行怎样把问题转为证据。

已有评审研究涵盖 30 篇论文、122 份正式意见和 435 条其他讨论记录，含 5 篇视频或时序相关论文。按现有 I 的严格定义，3 篇有直接意见；另有 9 篇出现邻近问题。新增论文包含围绕 I 的定向检索，这组材料适合提供动机和实例。[完整评审研究](../openreview_review_expansion30_20261120/REPORT.md)

最自然的连接是：

1. 审稿人已经在问：评价对象是否曾进入记忆、超参数选择或训练；不同文件是否其实来自同一个源对象。
2. 这些问题提示我们，检查 split 文件名还不够，需要追踪对象在研究过程中的使用。
3. I 检查据此要求返回问题级身份映射和选择—评价关系；X351 给出实际实施例子。

其中 *Learning to Intervene on Concept Bottlenecks* 最适合放进正文：审稿人质疑原测试对象进入记忆后再评价其修改版本，作者进一步说明目标是相似对象上的干预重用，并补充更匹配的信息条件。这能说明独立性检查如何跟着科学问题走。[正式意见](https://openreview.net/forum?id=oNkYPgnfHt&noteId=X2kua0jJAr)；[作者后续说明](https://openreview.net/forum?id=oNkYPgnfHt&noteId=LvOcGi1Ekp)

这部分应称为“历史评审中的问题实例”或“历史同行评审提供的动机”。M/I/G/C 在收集这些评审之前已用于我们的审查；新正文按实际时间关系描述：**用历史评审对照并说明已有检查的动机**。人审材料也不承担我们 500 篇裁决的金标准角色。

按之前的决定，新 C 的判别性扩展以及按问题追踪修改的方案继续留给下一篇。此次 related work 调查不改变现有四类检查。

## 5. 用户确认后，新版本怎么组织

建议保留当前“总图—抽样—材料—检查—案例”的阅读顺序，只做以下连接：

| 插入位置 | 新增内容 | 建议长度 |
|---|---|---|
| 引言动机与总图附近 | 承认自动复现已有规模化成果；用两三句提出本文的领域问题与三项贡献 | 约 150–200 英文词 |
| 方法前的 related work 小节 | 自动复现基准与实际应用；解释性审查与评价；可复用 agent 工作流。重点讨论最接近的工作 | 约 400–500 英文词 |
| 四类检查开头，尤其 I | 用一个历史评审争论说明为什么要追踪评价对象身份，随后进入我们的任务说明 | 约 120–180 英文词 |
| skill/材料附录 | 两轮使用测试的设计、主要发现和完整报告入口 | 一小段与一张表 |

正文优先引用 **Open Reproductions、Lan 等、ReproBridge、RECLAIM、PaperBench、CORE-Bench、Scaling Reproducibility、SEER-Repro**；M/I/C 的方法段再引用相应基础文献。其余工作作为补充背景，可根据篇幅取舍。

英文定位草稿见 [POSITIONING_EN.md](POSITIONING_EN.md)。它是这次报告的附属草稿，尚未合入当前文章。

## 本次交付的范围

本报告完成了先例调查、与现有证据的逐项比较、三项贡献的建议表述，以及与历史评审材料的整合方案。所有现有实验与正文保持原样。待用户确认本报告后，再把两部分整合到新的文章版本。
