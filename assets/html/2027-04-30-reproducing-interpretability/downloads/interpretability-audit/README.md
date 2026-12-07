# Interpretability Audit · v0.1.2

A reusable skill for checking claims in language-model interpretability research. It turns a paper and available artifacts into material-readiness findings, bounded experiments, and an evidence-linked report.

The English instructions are tool-agnostic. They can be executed by one agent or, where supported and authorized, by multiple workers. This package requires no private audit ledger, particular server, or paid API. Model runs still require the actual code, weights, inputs, compatible execution environment, and compute permitted for the task.

## Test history and this revision

The v0.1.1 test history is retained here. In the frozen first pass on eight curated prior audits, five completed analysis and three were blocked by compute/runtime availability. Coordinator review accepted three scoped results, rated one partial, and rejected one incorrectly reported conclusion despite correct computed evidence. Version 0.1.1 addressed identifier namespaces, native metric definitions, and result-to-report reconciliation.

Follow-up execution now covers all eight selected cases: two delayed saved-result plans passed numerical verification, two corrected same-case diagnostics passed executed raw-result assertions, and the remaining real-model state/restoration check passed independent saved-tensor verification across eight inputs and 24 input-layer pairs. A source-exact parser replay also reconciled previously differing counts. The first-pass score remains unchanged; these follow-ups are not an unseen-case accuracy estimate. The test used curated material packets and did not measure end-to-end public-material discovery success. Use evidence review before accepting a scientific verdict.

Version 0.1.2 adds source-claim alignment, separate exploratory endpoints and policy exclusions, current-result selection, and explicit links from findings to units, denominators, criteria, and source rows. Its record format is schema 2; the checker still reads schema 1 historical records. The original eight-case results above remain v0.1.1 results. Tests of the new rules are targeted regressions on known failures, not a new blind benchmark.

## Quick start

For Codex, copy the **entire `interpretability-audit` folder** into your skills directory (normally `~/.codex/skills/`). Keep `references/`, `assets/`, `scripts/`, and `agents/` together. Then invoke it with a concrete paper and scope:

```text
Use $interpretability-audit on the attached paper and repository.
First inspect the public materials and identify the checks we can complete.
Focus on the claim that the selected neurons generalize to new questions.
Save a report and evidence records under ./audit/neuron-study/.
```

For an authorized executable audit, supply the relevant objects and budget:

```text
Use $interpretability-audit to check measurement validity and intervention
identity for this paper. Use the supplied fixed inputs and checkpoints.
You may run the required paired checks on the available GPU, up to two hours.
Preserve original behavior and identify corrections separately.
Return per-input results, verification evidence, and the scoped finding.
```

In another agent environment, load `SKILL.md` as task instructions and provide access to the referenced files. The optional `agents/openai.yaml` contains UI metadata; the audit method does not depend on it. Use the environment's available search, filesystem, and execution tools.

## Inputs and outputs

Minimum input is a paper or stable source plus the question to check. Add code/model/data locations and execution scope when available. Missing materials produce a dated readiness report and specific next actions; they are not replaced with generated evidence.

The output is a readable report, one JSON record per check, and linked evidence files. The four modes are M (measurement), I (independence), G (scope), and C (causal strength). They can overlap. There is no fixed four-agent deployment or universal passing score.

The bundled Python helper requires Python 3.9+ and only the standard library:

```sh
python3 /path/to/interpretability-audit/scripts/validate_record.py \
  ./audit/neuron-study/check-01/record.json \
  --root ./audit/neuron-study/check-01
```

It validates record consistency and evidence-file references. It does not run the experiment or decide whether a paper is correct. The empty JSON template must be populated before validation.

## Package map

- `SKILL.md`: workflow, mode selection, execution and reporting rules.
- `references/materials.md`: public searches and object matching.
- `references/checks.md`: M/I/G/C scan, execution, evidence, and interpretation.
- `references/worker-briefs.md`: shared task packet and four reusable instructions.
- `references/records.md`: evidence contract and report outline.
- `assets/audit-record.template.json`: portable record template.
- `scripts/validate_record.py`: local, read-only consistency checker.

## 中文使用说明

把完整技能文件夹交给支持技能的代理即可使用；在 Codex 中放到技能目录后，用 `$interpretability-audit` 调用。核心指令为英文，输出语言可在请求中指定。

建议第一次这样使用：

```text
使用 $interpretability-audit 审查这篇论文及其公开仓库。
先确认代码、权重、原始输入和运行身份能否对应；再选择适用的 M/I/G/C 检查。
本次先做公开材料与静态实现核查，用中文输出结果和缺口。
输出保存在 ./audit/paper-name/。已有可用实验记录请优先复核。
```

如需运行实验，补充模型、数据位置、可使用的算力和预算。技能会把任务拆成明确问题，交回逐例结果、对象身份、核验记录和带适用范围的结论。它可以由一个代理顺序完成；允许委派时，也可使用附带的四类任务指令模板。

这份技能提炼自一次500篇可解释性论文审查中的材料核查、执行方案和验证流程。模板是可复用的方法整理，未将历史对话或某次固定子代理架构当作安装要求。它没有包含原项目的私有材料、凭据、实验结果或用户目录。
