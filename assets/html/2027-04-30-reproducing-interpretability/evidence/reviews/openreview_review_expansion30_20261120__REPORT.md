# 30 篇公开同行评审：评估独立性如何进入解释性审查

2026-11-20 · 扩展研究记录 · 当前 blog 与冻结 skill 均未改动

**这次扩展提供了清楚的 I 动机：一个解释结果是否成立，既取决于测量是否正确，也取决于评价对象此前是否影响了方法的形成。** 我们保留原来的 10 篇，新增 20 篇，合计 **30 篇论文、122 份正式评审**。其中补入 **5 篇视频或时序相关论文**。原始记录、逐条编码与关键作者回复已保存。

按照现有 I 的严格定义，找到了 **3 份明确意见，涉及 3 篇论文**；另外有 **14 份相关意见，涉及 9 篇论文**，讨论类别信息、选择性展示、评价参照或缺少验证集等邻近问题。这两层分开计数。原来 10 篇中的 I=0 记录保持不变。

## 1. 这 30 篇怎样组成

第一批 10 篇保留原方案，每个审稿创建年份 2020–2024 各两篇。这次新增 20 篇围绕三条线检索：解释方法与评价、视频/时序、评估独立性相关争论。新增样本是定向扩展，用来寻找具体动机和不同处理方式；下面的数量描述这个样本，不估计整个领域的问题发生率。

纳入依据是公开正式评审，而非论文摘要。记录按 forum、正式评审 invitation 与 reviewer note ID 对齐；作者答辩、决定和后续评论另存，共 435 条。所有正式评审的创建年份均在 2020–2024。下载的是当前公开版本，同时保留创建、修改与抓取时间。它们是历史同行评审记录，时间范围本身不能证明每份文字均由人类独立撰写。

两篇视频候选——*Mining the Diamond Miner: Mechanistic Interpretability on the Video PreTraining Agent* 与 *VideoCon*——在所查公开 forum 没有可见正式评审，因此记录为排除项，换入有公开意见的论文。扩展中的 8 个关键 forum 加原 10 个 forum 做了页面与 API 核对；其余新增论文按公开 API 中的精确正式评审身份收集。详见 [取样与编码方案](PROTOCOL.md) 和 [页面核对记录](browser_verification.json)。

## 2. 最适合支撑 I 的三个直接例子

### 2.1 CB2M：测试时冻结，不等于对象被留出

*Learning to Intervene on Concept Bottlenecks* 使用记忆重用概念干预。审稿人发现部分实验先把原始测试对象加入记忆，再评价其修改版本，要求避免训练/测试信息重用，并建议拆开测试集；另问进入测试阶段后记忆是否继续变化。[正式评审](https://openreview.net/forum?id=oNkYPgnfHt&noteId=X2kua0jJAr)

作者先确认评价期间记忆冻结。后续进一步说明，原始与增强测试对象的关联是有意设计的，目的是研究再次遇到相似对象时能否重用干预；同时承认原始基线信息条件不一致，补入也能访问原始测试集的微调基线。[第一次答复](https://openreview.net/forum?id=oNkYPgnfHt&noteId=Ml3lnu9M9a)；[最终说明](https://openreview.net/forum?id=oNkYPgnfHt&noteId=LvOcGi1Ekp)

**可写入文章的启发：** 先说明要检验“新对象泛化”还是“已见对象的相似实例适应”，再按该主张追踪对象身份。仅检查评价期间参数或记忆是否更新，无法回答全部独立性问题。这个例子与我们现有 AdaRAS 案例的“轨迹对应哪些原始问题”能够自然衔接。

### 2.2 B-cosification：测试集调参是明确的评审关注点

在 *B-cosification* 的正式评审中，审稿人明确提出在测试集上优化超参数的风险。作者回复增加了多次运行及标准差，审稿人随后提高评分。[正式评审](https://openreview.net/forum?id=TA5zPfH8iI&noteId=qNombcMig1)；[作者答复](https://openreview.net/forum?id=TA5zPfH8iI&noteId=GVtTSOsmcI)；[后续意见](https://openreview.net/forum?id=TA5zPfH8iI&noteId=W6rHIhiUy6)

**可写入文章的启发：** 随机波动与选择偏差需要分别检查。重复运行可以描述波动；确认超参数如何选择，则需要追踪选择过程所使用的数据。这条历史意见证明该风险曾被直接提出，并未提供足够信息让我们宣布这篇论文确实发生了测试集调参。

### 2.3 物理对称表示：不同文件可能来自同一序列

*Learning Interpretable Low-dimensional Representation via Physical Symmetry* 同时研究音频序列和运动球视频。审稿人明确指出，音频测试集与训练集是相同序列的轻微失谐版本，并质疑这种划分支持真实场景音高估计的能力。[正式评审](https://openreview.net/forum?id=3iSj4l8ZGT&noteId=LJmhZM51Dy)

作者回复主要解释重建目标、物理对称贡献与表述。审稿人后续认可核心想法，但在已读的这条答辩链中没有看到替换上述划分的说明。[作者答复](https://openreview.net/forum?id=3iSj4l8ZGT&noteId=i0Qsv1VY2o)；[审稿人后续](https://openreview.net/forum?id=3iSj4l8ZGT&noteId=36mNfkm3s7)

**可写入文章的启发：** 按样本行或文件名分开数据，不一定按来源对象分开。此例的直接意见来自音频分支；把这个逻辑延伸到视频片段与源视频，是我们的审查方法推论。

## 3. 视频补充：信息使用条件能够被具体澄清

最有价值的补充是 *Language-based Action Concept Spaces Improve Video Self-Supervised Learning*。多位审稿人指出，下游评价数据集的动作类别词汇进入了预训练的概念空间，因此“自监督”与“下游迁移”的比较条件需要说清楚。这涉及数据集级词汇先验，区别于逐例测试标签。[评审一](https://openreview.net/forum?id=oyFyOPZUCs&noteId=vUk311XrTu)；[评审二](https://openreview.net/forum?id=oyFyOPZUCs&noteId=qDKUO6qhVz)

作者增加了两种替代概念空间：通用动作词汇，以及仅从训练视频生成的词汇。作者详细解释了数据来源，一位审稿人明确表示主要疑问已解决，另一位表示答辩回答了全部问题。[补充实验与解释](https://openreview.net/forum?id=oyFyOPZUCs&noteId=c1JedrBEcx)；[来源澄清](https://openreview.net/forum?id=oyFyOPZUCs&noteId=KCRBIjXLKa)；[确认一](https://openreview.net/forum?id=oyFyOPZUCs&noteId=2bi5Tjr9q2)；[确认二](https://openreview.net/forum?id=oyFyOPZUCs&noteId=tML5hskCUn)

**它展示了 I 能带来的正面价值：把评价前使用了哪些信息讲清楚，再设计相应的比较，方法的适用条件就更可信、更容易理解。** 本轮将其计为 I 邻近意见，保留原有 I 的严格口径。

另外两条视频意见也值得保留：

- **MECD：验证集为什么缺席？** 审稿人追问缺少验证集，并质疑模型间训练监督不一致。作者计划增加验证集，补报同等训练条件的基线，并澄清原LLM基线使用少样本提示。历史答复中的“计划补充”保留为计划，不写成已经验收的结果。[审稿](https://openreview.net/forum?id=F8aSOovlEP&noteId=CvJ8uZ9Zwt)；[答复](https://openreview.net/forum?id=F8aSOovlEP&noteId=LhwCYPtSYv)
- **T2V 人类评价协议：省掉哪些比较会影响结论？** 审稿人质疑动态评价频繁省略强模型比较可能导致排名偏差。作者以排序模型、置信区间与初始覆盖来回应，审稿人随后更新评分。这可作为评价选择过程的动机；作者的偏差论证并未在本次文献分析中重新计算。[审稿](https://openreview.net/forum?id=0AwMciNShl&noteId=hjxIskvcbe)；[答复](https://openreview.net/forum?id=0AwMciNShl&noteId=UQ7g3CNmqo)

五篇新增视频/时序样本的作用如下，避免把任务推理与模型机制解释混在一起：

| 论文 | 与当前研究的关系 | 主要评审问题 |
|---|---|---|
| HENASY（P26） | 直接的视频模型解释 | 视觉定位只有定性图是否足够；结构改动的贡献；跨视频场景范围 |
| Physical Symmetry（P27） | 视频/音频的可解释时序表示 | 源序列划分、简单任务的范围、表示改进来自哪项训练目标 |
| T2VHE（P28） | 视频评价方法的参照 | 动态选择比较与偏差；指标定义；评价者培训与一致性 |
| MECD（P29） | 视频事件因果推理的相邻任务 | 验证集、视频数与事件对数、基线的训练信息条件 |
| Language-based Action Concept Spaces（P30） | 视频概念表示学习 | 下游动作词汇在预训练中的角色及替代设置 |

## 4. 哪些内容不应该混成同一种 I

三个有辨别力的例子可以帮助我们保持叙述准确：

- **概念瓶颈中的信息泄漏**：ECBM 的审稿人提出软概念可能携带额外类别信息，这是表示通路问题。另一位怀疑推理算法访问了真值；作者明确说明是符号笔误，并改为当前迭代的预测值。[概念通路答复](https://openreview.net/forum?id=I1quoTXZzc&noteId=2tnrLeI1tW)；[真值访问澄清](https://openreview.net/forum?id=I1quoTXZzc&noteId=r3xuJYizsV)
- **测试集合组成改变指标**：Holistic Concept Extraction 的审稿人问局部重要性是否依赖整个测试集。作者澄清单图重要性不依赖其他图像，而 reliability/prevalence 是集合聚合量。[答复](https://openreview.net/forum?id=MziFFGjpkb&noteId=zFUesF5CGo) 这能引出评价对象与聚合范围，不能据此直接判定训练测试泄漏。
- **看图确认预想解释、只展示有用干预**：Prototype Generation 与 Label-free CBM 的评审提供了选择偏差的例子，提醒我们区分发现性展示与系统验证。[原型解释意见](https://openreview.net/forum?id=qW9GVa3Caa&noteId=RJkNO2Wv7k)；[展示样本意见](https://openreview.net/forum?id=FlCg47MNvBA&noteId=yi3CnJzEQP)

## 5. M/I/G/C 在扩展样本中的分布

按正式评审逐份编码，同一份可以涉及多个模式。只计具体论点；一般性的“实验很好”“还需更多工作”不自动命中。I 邻近问题单列，不加入 I 一列。

| 模式 | 原10篇：40份评审 | 新20篇：82份评审 | 合计评审 / 122 | 涉及论文 / 30 |
|---|---:|---:|---:|---:|
| M · 测量有效性 | 27 | 56 | 83 | 30 |
| I · 评估独立性（严格口径） | 0 | 3 | 3 | 3 |
| G · 范围与联合端点 | 30 | 63 | 93 | 29 |
| C · 因果强度与对照 | 13 | 40 | 53 | 25 |

| 审稿创建年份 | 论文 | 正式评审 |
|---|---:|---:|
| 2020 | 2 | 8 |
| 2021 | 2 | 8 |
| 2022 | 4 | 15 |
| 2023 | 15 | 63 |
| 2024 | 7 | 28 |

对于写作，这组数据的主要作用是呈现**评审如何把对解释的怀疑转化为可回答的问题**。M 和 G 经常以指标、任务与范围的形式出现；C 常表现为对照、消融与机制解释的要求；I 则通过数据角色、来源对象和选择过程变得具体。四种模式无需在样本里等频，才能各自回答不同问题。

## 6. 30 篇逐篇目录

年份是正式评审的创建年份；会议年份可能晚一年。每篇的全部已收集正式意见均保留在对应记录中。

| ID | 年份 / 评审数 | 论文 | 方向与本轮重点 |
|---|---|---|---|
| [P01](review_texts/P01.md) | 2020 / 4 | [Interpreting Graph Neural Networks for NLP With Differentiable Edge Masking](https://openreview.net/forum?id=WznmQa42ZAx) | 图神经网络解释；GraphMask：裁剪后的任务表现、边的作用与真实任务范围。 |
| [P02](review_texts/P02.md) | 2020 / 4 | [Rethinking the Role of Gradient-based Attribution Methods for Model Interpretability](https://openreview.net/forum?id=dYeAHXnpWJ4) | 梯度归因；梯度分数究竟解释什么，指标与声称的解释性质是否一致。 |
| [P03](review_texts/P03.md) | 2021 / 4 | [Measuring the Interpretability of Unsupervised Representations via Quantized Reversed Probing](https://openreview.net/forum?id=HFPTzdwN39) | 语言表示探测；探测结果的测量含义、基线与跨条件适用性。 |
| [P04](review_texts/P04.md) | 2021 / 4 | [Attention-based Interpretability with Concept Transformers](https://openreview.net/forum?id=kAa9eDS0RdO) | 概念模型；概念解释的可测质量、表现与可解释性的联合要求。 |
| [P05](review_texts/P05.md) | 2022 / 4 | [Emergent World Representations: Exploring a Sequence Model Trained on a Synthetic Task](https://openreview.net/forum?id=DeG07_TcZvT) | 机制解释；Othello内部世界表示的证据与适用范围。 |
| [P06](review_texts/P06.md) | 2022 / 4 | [Interpretability in the Wild: a Circuit for Indirect Object Identification in GPT-2 Small](https://openreview.net/forum?id=NpsVSN6o4ul) | 语言模型回路；IOI回路功能、消融与完整模型表现的对应关系。 |
| [P07](review_texts/P07.md) | 2023 / 4 | [Towards Automated Circuit Discovery for Mechanistic Interpretability](https://openreview.net/forum?id=89ia77nZ8u) | 自动回路发现；ACDC发现回路的度量、对照及一般性。 |
| [P08](review_texts/P08.md) | 2023 / 5 | [Sparse Autoencoders Find Highly Interpretable Features in Language Models](https://openreview.net/forum?id=F76bwRSLeK) | 稀疏自编码器；SAE特征的测量质量、适用范围和控制。 |
| [P09](review_texts/P09.md) | 2024 / 4 | [Improving Sparse Decomposition of Language Model Activations with Gated Sparse Autoencoders](https://openreview.net/forum?id=zLBlin2zvW) | 稀疏自编码器；Gated SAE的改进来源、度量与范围。 |
| [P10](review_texts/P10.md) | 2024 / 3 | [Hypothesis Testing the Circuit Hypothesis in LLMs](https://openreview.net/forum?id=5ai2YFAXV7) | 回路统计检验；回路检验的统计含义、因果解释与覆盖范围。 |
| [P11](review_texts/P11.md) | 2023 / 3 | [Learning to Intervene on Concept Bottlenecks](https://openreview.net/forum?id=oNkYPgnfHt) | 概念干预记忆；直接I：原始测试对象先进入记忆，随后评价其增强版本；作者解释为重复相似对象的适应。 |
| [P12](review_texts/P12.md) | 2024 / 4 | [B-cosification: Transforming Deep Neural Networks to be Inherently Interpretable](https://openreview.net/forum?id=TA5zPfH8iI) | 视觉归因；直接I：审稿人提出测试集调参风险；答辩增加多次运行，但这不是独立验证集的替代。 |
| [P13](review_texts/P13.md) | 2023 / 4 | [A Holistic Approach to Unifying Automatic Concept Extraction and Concept Importance Estimation](https://openreview.net/forum?id=MziFFGjpkb) | 自动概念提取；邻近I：测试集合组成与聚合指标的关系；作者澄清单图重要性本身不随集合改变。 |
| [P14](review_texts/P14.md) | 2022 / 3 | [Post-hoc Concept Bottleneck Models](https://openreview.net/forum?id=nA5AZ8CEyow) | 概念瓶颈；概念解释与残差性能的关系，以及领域词表的范围。 |
| [P15](review_texts/P15.md) | 2023 / 5 | [Energy-Based Concept Bottleneck Models: Unifying Prediction, Concept Intervention, and Probabilistic Interpretations](https://openreview.net/forum?id=I1quoTXZzc) | 能量概念瓶颈；邻近I：推理阶段真值访问被澄清为笔误；概念瓶颈泄漏属于另一种信息通路问题。 |
| [P16](review_texts/P16.md) | 2023 / 4 | [Faithful Vision-Language Interpretation via Concept Bottleneck Models](https://openreview.net/forum?id=rp0EdI8X4e) | 视觉语言概念解释；邻近I：以旧概念为解释性参照，仍需先验证参照本身。 |
| [P17](review_texts/P17.md) | 2023 / 4 | [Measuring Information in Text Explanations](https://openreview.net/forum?id=bpheRCxzb4) | 自然语言解释指标；互信息估计器、银标及评分含义需要明确。 |
| [P18](review_texts/P18.md) | 2023 / 3 | [Do Models Explain Themselves? Counterfactual Simulatability of Natural Language Explanations](https://openreview.net/forum?id=VvAiCXwPvD) | 自然语言解释；模拟者是否有效，归一化一致率是否支持所作结论。 |
| [P19](review_texts/P19.md) | 2023 / 5 | [Interpretability Illusions in the Generalization of Simplified Models](https://openreview.net/forum?id=v675Iyu0ta) | 机制解释泛化；简化模型在分布内外是否忠实，玩具任务能支持多大范围。 |
| [P20](review_texts/P20.md) | 2023 / 3 | [Is This the Subspace You Are Looking for? An Interpretability Illusion for Subspace Activation Patching](https://openreview.net/forum?id=Ebt7JgMHv1) | 子空间激活干预；干预效果、理论机制及分布外激活之间的联系。 |
| [P21](review_texts/P21.md) | 2023 / 5 | [LATEC — A benchmark for large-scale attribution & attention evaluation in computer vision](https://openreview.net/forum?id=tQYsKBTTaV) | 视觉解释评测；大量异质指标是否适合汇总为统一的解释质量排序。 |
| [P22](review_texts/P22.md) | 2023 / 5 | [Estimation of Concept Explanations Should be Uncertainty Aware](https://openreview.net/forum?id=WqsYs05Ri7) | 概念不确定度；不确定度的定义、探针集覆盖、先验与公平基线。 |
| [P23](review_texts/P23.md) | 2023 / 3 | [Prototype Generation: Robust Feature Visualisation for Data Independent Interpretability](https://openreview.net/forum?id=qW9GVa3Caa) | 特征可视化；邻近I：解释者是否带着预想答案读图；少数类别与平均原型的代表性。 |
| [P24](review_texts/P24.md) | 2022 / 4 | [Label-free Concept Bottleneck Models](https://openreview.net/forum?id=FlCg47MNvBA) | 无标注概念瓶颈；邻近I：展示样本是否挑选；有效和无效干预如何报告。 |
| [P25](review_texts/P25.md) | 2024 / 5 | [Knowledge Circuits in Pretrained Transformers](https://openreview.net/forum?id=YVXzZNxcag) | 知识回路；邻近I：回路解释应导出可被后续观察验证的预测。 |
| [P26](review_texts/P26.md) | 2024 / 4 | [HENASY: Learning to Assemble Scene-Entities for Interpretable Egocentric Video-Language Model](https://openreview.net/forum?id=7uWzoGn4kv) | 视频·模型解释；HENASY：定性视觉定位是否有定量支持，参数量/初始化对照与跨场景范围。 |
| [P27](review_texts/P27.md) | 2023 / 5 | [Learning Interpretable Low-dimensional Representation via Physical Symmetry](https://openreview.net/forum?id=3iSj4l8ZGT) | 视频与音频·时序表示；直接I来自音频分支：训练测试是相同序列的轻微变化；同时含运动球视频的可解释表示。 |
| [P28](review_texts/P28.md) | 2024 / 4 | [Rethinking Human Evaluation Protocol for Text-to-Video Models: Enhancing Reliability, Reproducibility, and Practicality](https://openreview.net/forum?id=0AwMciNShl) | 视频·人类评价协议；邻近I：自适应省略比较会不会改变排名；指标重叠则归M。 |
| [P29](review_texts/P29.md) | 2024 / 4 | [MECD: Unlocking Multi-Event Causal Discovery in Video Reasoning](https://openreview.net/forum?id=F8aSOovlEP) | 视频·事件因果推理；邻近I：缺少验证集；还涉及视频数/事件对数与监督条件不同的比较。 |
| [P30](review_texts/P30.md) | 2023 / 5 | [Language-based Action Concept Spaces Improve Video Self-Supervised Learning](https://openreview.net/forum?id=oyFyOPZUCs) | 视频·动作概念表示；邻近I：下游数据集类别词汇进入预训练；答辩补不依赖类别名的版本。 |

## 7. 给当前文章的写作安排

建议保留当前四模式结构，在 I 前加一段自然过渡：**“即使分数算对了，我们还需要知道，被评价的对象此前是否已经影响了被评价的方法。”** 随后用 CB2M 的原始/增强对象说明问题，再接已有 AdaRAS 的问题身份核对。视频的类别词汇例子可作为一句补充或脚注。

可直接编辑的中英文文字已单独放在 [I 的动机段落](I_MOTIVATION_ZH_EN.md)。这次不修改当前 blog、不扩大 C 指令，也不加入按具体问题追踪返修的流程；两项想法存入 [下一篇文章备忘](DEFERRED.md)。

## 8. 证据与验收

- [122 份正式评审逐条编码](逐条审稿编码.md)：每个标签链接到评审、字段和短文本定位。
- [逐篇目录数据](papers.json)、[原始正式评审字段](reviews.json)、[作者答辩及其他讨论](discussion.json)、[编码数据](coding.json)、[统计结果](analysis.json)。
- `raw/` 保留公开 API 原始响应及请求收据；`pilot10/` 保留首批已验收材料。
- [机器验收](validation.json)、[计算节点哈希清单](MANIFEST_SHA256.json)、[归档收据](archive_receipt.json)、[本地交付记录](delivery.json)。

标签是本次对公开审稿论点的解释性编码。机器验收核对的是来源、时间、身份、分母、文本定位和统计一致性。研究对象是公开评审中的理由，不是重新判定这 30 篇论文对错。

讨论记录中，434 条创建于 2020–2024；另有 1 条后续记录随原始公开页面保存，不参与历史意见分析。
