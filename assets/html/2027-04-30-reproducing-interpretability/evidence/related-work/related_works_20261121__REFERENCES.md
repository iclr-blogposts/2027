# 核对过的相关工作与来源

检索截止：2026-11-21（Asia/Tokyo）。按与本项目的关系排列。共 21 项研究/活动，另附官方投稿说明。使用作者论文、正式论文集、研究机构或组织方材料；网页更新不自动视为新的科学结果。

“阅读范围”记录本次用于比较的部分。预印本身份、活动总结与正式发表论文分别标明。下列链接是原始来源，编号便于核对，不代表重要性评分。

## 直接近邻

### R01 · ICML 2026 Open Reproductions

Abubakar Abid，Hugging Face / alphaXiv 活动总结，2026-08-13；活动在 2026-07-15 至 08-02 举行。**组织方活动报告。**

- [总结](https://huggingface.co/blog/icml-2026-open-reproductions)
- [官方挑战指南](https://huggingface.co/datasets/ICML-2026-agent-repro/challenge/blob/main/README.md)
- 阅读范围：参与和尝试数量、逐主张标签、logbook 审查与 falsification 复核说明。引用的 2,226 是尝试涉及论文数。

### R02 · Make Mechanistic Interpretability Auditable: A Call to Develop Guidelines via Continuous Collaborative Reviewing

Michael Lan, Narmeen Fatimah Oozeer, Chaithanya Bandi, Philip Quirke, Austin Meek, Fazl Barez, Amir Abdullah. **ACL 2026**，3516–3540。DOI: 10.18653/v1/2026.acl-long.159。

- [ACL 正式记录与全文入口](https://aclanthology.org/2026.acl-long.159/)
- [arXiv HTML](https://arxiv.org/html/2606.00033v1)
- 阅读范围：问题动机、协作审查与指南、§5 的来源/主张审查方案，以及附录中的审查示例。日期以正式论文集记录为准。

### R03 · ReproBridge: Building Reproducibility into ML Research Artifacts

Yubo Wang, Rui Meng, Jaehyun Nam, Tomas Pfister, Jinsung Yoon. **arXiv:2611.08452v1，2026-11-05，预印本。**

- [论文记录](https://arxiv.org/abs/2611.08452)
- [v1 全文](https://arxiv.org/html/2611.08452v1)
- 阅读范围：准备与复现流程、Specify/Execute/Preserve、任务层级与 §6.2 论文—代码问题、独立审查及评估设置。报告采用 36 篇测试论文 / 387 实验 / 1,029 任务的层级，未把它们混作论文数。

### R04 · RECLAIM: Can Agents Reproduce the Claims of Machine Learning Papers?

Mithil Salunkhe, Haochen Ding, Samridhi Verma, Volodymyr Kindratenko. **arXiv:2609.28850v1，2026-09-23，预印本。**

- [论文记录](https://arxiv.org/abs/2609.28850v1)
- [全文](https://arxiv.org/html/2609.28850v1)
- 阅读范围：核心目标与容差、材料分层、§3.3 选择流程、独立审查者与附录中的执行问题。其入选范围与本项目不同，不作总体成功率比较。

### R05 · Scaling Reproducibility: An AI-Assisted Workflow for Large-Scale Replication and Reanalysis

Yiqing Xu, Leo Yang Yang. **arXiv:2602.16733v3，2026-06-01；初版 2026-02-17，预印本。**

- [固定 v3](https://arxiv.org/abs/2602.16733v3)
- 阅读范围：摘要、工作流与再分析描述。采用 384 项研究、3,523 个实证模型。检索中作者站点另有数字不同的 PDF，本文不混合不同版本的成功率。

### R06 · AI-Driven Reproducibility and Analytical Robustness in Scientific Discovery（SEER-Repro）

Shicheng Liu, Krista Opsahl-Ong, Andrew Drozdov, Julian Killingback, Arnav Singhvi, Ronak Pradeep, Michael Bendersky, James C. Dickerson, Monica S. Lam. **arXiv:2610.23845v1，2026-10-16，预印本。**

- [固定 v1](https://arxiv.org/abs/2610.23845v1)
- 阅读范围：摘要与作者对复现、原子主张和分析稳健性阶段的描述。20 篇 / 2,190 主张为作者报告的范围。

### R07 · ReplicatorBench: Benchmarking LLM Agents for Replicability in Social and Behavioral Sciences

Bang Nguyen, Dominik Soós, Qian Ma, Rochana R. Obadage, Zack Ranjan, Sai Koneru, Timothy M. Errington, Shakhlo Nematova, Sarah Rajtmajer, Jian Wu, Meng Jiang. **arXiv:2602.11354v3，2026-06-29；初版 2026-02-11。**

- [固定 v3](https://arxiv.org/abs/2602.11354v3)
- [作者代码仓库](https://github.com/CenterForOpenScience/llm-benchmarking)
- 阅读范围：论文记录与摘要，核对材料检索、设计执行、解释结果三阶段，以及可复现/不可复现参照的组成。仓库链接来自论文，不表示本次重新执行了其中实验。

### R08 · Who Guards the Benchmarks? Automated Auditing of LLM Agent Benchmarks（BenchGuard）

Xinming Tu, Tianze Wang, Yingzhou (Minta) Lu, Kexin Huang, Yuanhao Qu, Sara Mostafavi. **arXiv:2604.24955v2，2026-10-02；作者记录注明 COLM 2026 camera-ready。**

- [固定 v2](https://arxiv.org/abs/2604.24955v2)
- 阅读范围：摘要与跨规范、代码、数据和 evaluator 的审查范围。旧标题带有 BenchGuard 前缀，本文用 v2 标题。

## 自动复现和 agent 工作流

### R09 · PaperBench: Evaluating AI’s Ability to Replicate AI Research

Giulio Starace 等。**ICML 2025，PMLR 267:56843–56873。**

- [正式论文及作者列表](https://proceedings.mlr.press/v267/starace25a.html)
- [全文](https://arxiv.org/html/2504.01848v1)
- 阅读范围：§2 任务与独立运行、rubric、作者代码使用限制，以及评价与限制。21% 是原实验的平均 rubric 分数，不是完整复现的论文比例；主报告不使用该历史数字比较当前 agent 能力。

### R10 · CORE-Bench: Fostering the Credibility of Published Research Through a Computational Reproducibility Agent Benchmark

Zachary S. Siegel, Sayash Kapoor, Nitya Nadgir, Benedikt Stroebl, Arvind Narayanan. **2024 年初版，后发表于 TMLR；当前 arXiv 记录含 2026 年修订。**

- [论文记录](https://arxiv.org/abs/2409.11363)
- 阅读范围：摘要、任务设置和三种材料条件。90 篇论文对应 270 个任务。

### R11 · Life After Benchmark Saturation: A Case Study of CORE-Bench

Nitya Nadgir 等。**arXiv:2606.26158v1，2026-06-23，预印本。**

- [固定 v1 与完整作者列表](https://arxiv.org/abs/2606.26158v1)
- 阅读范围：摘要关于饱和、捷径、分布外评价、可靠性与模型/框架贡献的说明。用于补足 CORE-Bench 后续进展。

### R12 · ReproAgent: Contract-Guided Paper-to-Code Reproduction

Xue Hu, Zewei Pan, Zhongyuan Wang, Zhou Liu, Zeli Su, Wentao Zhang. **arXiv:2608.24291v1，2026-08-25；作者注明 Findings of EMNLP 2026。**

- [固定 v1](https://arxiv.org/abs/2608.24291v1)
- 阅读范围：摘要中的实施约定、参考材料、阶段与 PaperBench Code-Dev 评价。本文将其归入实现/工作流近邻。

### R13 · Reimagining research papers as interactive and reliable AI agents（Paper2Agent）

Jiacheng Miao, Joe R. Davis, Yaohui Zhang, Jonathan K. Pritchard, James Zou. **Nature 658, 1272–1280，2026-09-16。**

- [正式论文](https://www.nature.com/articles/s41586-026-11044-y)
- 阅读范围：摘要与主文介绍的论文工具化、MCP、测试和教程执行。比较重点是“把论文能力变成工具”与“把跨论文审查程序变成工具”的对象差异。

### R14 · ProReviewer: Evidence-Driven Investigation for Scientific Peer Review

Haishuo Fang, Yue Feng, Iryna Gurevych. **arXiv:2606.13349v2，2026-10-14；初版 2026-06-11，预印本。**

- [固定 v2](https://arxiv.org/abs/2606.13349v2)
- [全文](https://arxiv.org/html/2606.13349v2)
- 阅读范围：摘要、§3.1 动作与审查记录、外部检索原型的单列说明。主报告依照主体实验的 manuscript-only 范围描述。

### R15 · ScienceAgentBench: Toward Rigorous Assessment of Language Agents for Data-Driven Scientific Discovery

Ziru Chen 等。**ICLR 2025。**

- [正式论文](https://proceedings.iclr.cc/paper_files/paper/2025/hash/f12b4df26344f3be803c06b555252efe-Abstract-Conference.html)
- [arXiv 与完整作者列表](https://arxiv.org/abs/2410.05080)
- 阅读范围：摘要与任务定义，102 个任务来自 44 篇论文。用于补充 agent 科研能力评价背景。

### R16 · The AI Scientist: Towards Fully Automated Open-Ended Scientific Discovery

Chris Lu, Cong Lu, Robert Tjarko Lange, Jakob Foerster, Jeff Clune, David Ha. **arXiv:2408.06292v3，2024-09-01；初版 2024-08-12，技术报告。**

- [固定 v3](https://arxiv.org/abs/2408.06292v3)
- 阅读范围：摘要及想法、代码、实验、写作、审稿流程概述。

## 解释性与评价的基础研究

### R17 · Towards Faithfully Interpretable NLP Systems: How Should We Define and Evaluate Faithfulness?

Alon Jacovi, Yoav Goldberg. **ACL 2020。**

- [正式论文](https://aclanthology.org/2020.acl-main.386/)
- 阅读范围：忠实性、合理性与评价问题的概念区分。用于 M 的方法背景。

### R18 · Sanity Checks for Saliency Maps

Julius Adebayo 等。**NeurIPS 2018。**

- [正式论文 PDF](https://papers.nips.cc/paper/8160-sanity-checks-for-saliency-maps.pdf)
- 阅读范围：saliency 的有效性检查及视觉表象的局限。这里介绍既有文献，不新增本项目的随机化实验。

### R19 · Leakage and the reproducibility crisis in machine-learning-based science

Sayash Kapoor, Arvind Narayanan. **Patterns 4(9), 100804，2023。** DOI: 10.1016/j.patter.2023.100804。

- [正式论文](https://www.sciencedirect.com/science/article/pii/S2666389923001599)
- 阅读范围：泄漏的系统性问题、分类与研究评价背景。用于 I 的基础动机。

### R20 · Towards Best Practices of Activation Patching in Language Models: Metrics and Methods

Fred Zhang, Neel Nanda. **ICLR 2024；arXiv 初版 2023。**

- [论文记录](https://arxiv.org/abs/2309.16042)
- 阅读范围：不同指标与干预设置如何改变解释性实验结果。用于 M/C 方法背景。

### R21 · Language models can explain neurons in language models

OpenAI，**2023-05-09 研究发布**；作者论文和代码在原页链接。

- [原始研究发布](https://openai.com/index/language-models-can-explain-neurons-in-language-models/)
- 阅读范围：自动产生神经元解释并以激活模拟评分的流程。它是自动可解释性研究背景；本次主报告优先讨论论文证据审查，因此未展开此项。

## 投稿依据与项目内证据

- [ICLR 2027 Blogposts Track 官方征稿](https://iclr-blogposts.github.io/2027/call/)：用于核对分析、复现、扩展与教学价值的适配；不推断录用结果。
- [现有正文证据索引](../blog_current_20261115/EVIDENCE_INDEX.md)：500 篇口径、材料与五个案例。
- [八篇技能实测](../skill_forward_test_20261119/技能独立实测报告.md)：首轮、修订与实际补验。
- [新增十篇技能实测](../skill_holdout_test_20261119/REPORT.md)：数值与缺材料两组。
- [30 篇历史同行评审](../openreview_review_expansion30_20261120/REPORT.md)：I 动机及具体争论。

## 检索和比较方法

本次围绕四组英文检索词寻找近邻：`AI agents scientific reproduction replication benchmark`、`large-scale AI-assisted replication reanalysis`、`mechanistic interpretability auditable reviewing`、`evidence-driven peer review agent`；并对 PaperBench、CORE-Bench、ReproBridge、RECLAIM 等项目做定向检索和引文追踪。

优先读取正式论文集，其次是作者固定版本预印本；活动数量采用组织方原始总结。搜索结果只用于发现来源；本文比较依据原始论文、正式记录或机构页面。仅将与实验执行、证据有效性、审查流程或解释性评价有直接关系的工作纳入，不把所有 AI 科学发现系统都列为强近邻。

这是为当前文章定位开展的定向相关工作调查。比较以研究问题、操作对象、证据与输出为单位，未重新运行先前工作的系统，也未对它们做统一性能测评。报告中的“本文应突出什么”和贡献建议是基于上述材料与本地记录的分析。

检查过程中，PaperBench 的一个推定 PDF 路径未成功打开，随后改用正式 PMLR 页面和 arXiv 全文；未将链接失败解释为作者材料缺失。Scaling Reproducibility 的不同公开版本有部分计数差异，报告使用固定 v3 的范围数字。其他引用以各条所列版本为准。
