# X255：冻结的基座／LoRA 对照身份测试

登记时间：2026-09-16，运行前。限定焦点：作者 `load_rankmistral` 返回的两个句柄能否代表文档承诺的 pre-LoRA 与 post-LoRA 模型，从而给 PAS 提供有效的激活差值。

- 使用冻结作者源码中该函数的原始 AST，不改函数逻辑；单独载入以避免无关抽样代码和依赖。
- 使用作者公开 Llama-3.1-8B CQTR adapter bb10415a 和已有真实预训练基座；仅将 adapter 配置中的模型下载名称替换为冻结的本地路径，记录原配置及全部相关哈希。
- 输入固定为 FaithfulRAG 仓库 Dolly/test.jsonl 前 8 条原始 input，完整保存原文，最多 256 token。它们是已发布的真实任务输入；本实验不评价 reranking 准确率或向该任务外推效果。
- 每条输入三个配对条件：作者返回的 base 句柄、LoRA 句柄、同一 LoRA 句柄暂时禁用 adapter。顺序固定、eval、无随机采样。
- 主终点为第 9 层 down_proj 的输入激活和对象身份。保存三套实际激活，比较前两者逐元素相等、以及禁用 adapter 后的差异。激活位置在分类头之前；不将禁用 adapter 后可能切换到未训练分类头的 logits 当作主证据。
- 若两个句柄引用同一已注入 adapter 的层且激活相同，同时禁用 adapter 改变激活，则原 base-versus-LoRA 对照不成立。若不满足，保持未裁决，不用旧合成输入替补。
- 不运行随机 reservoir、合成文本、随机矩阵或新训练；不据本测试认证全论文 coalition、运行时间、必要性或唯一性结论。
