# X122：50 因子、1,250 条训练上下文的完整 AI 辅助评价

已读完并判断全部 50×25 条保存的上下文。结果以解释、逐条原文、支持关系和例外保存；原表没有定义数字一致性评分的锚点，因此没有补造分数。

多数因子可以给出具体的词法、语法、标点、位置或主题解释。F09、F13 仍是多个不相干语义子群；F24 只有 8/25 条属于 JavaScript 函数上下文，其余 17 条不支持这一候选解释。

完整分母：50 因子、1,250 条展示记录、1199 个不同 activationRow。F23 与 F36 共有 24 条相同 activationRow，应保留这种重叠，不能作为独立语义发现相加。

以下类型只是对本批解释内容的描述，不是新增打分量表。支持/反例针对读完本批后提出的候选解释，不是留出集准确率。

| 因子 | 解释类型 | 完整判断 | 支持 / 部分 / 反例 / 未统一子群 |
|---|---|---|---|
| X122-F00 | lexical_grammatical | All 25 tokens are I; the displayed contexts discuss personal experiences and reflection. | 25 / 0 / 0 / 0 |
| X122-F01 | position | All 25 displayed tokens occur at tokenPosition 0 and are In, As, or With. | 25 / 0 / 0 / 0 |
| X122-F02 | lexical_grammatical | All 25 tokens are in, across locations, circumstances, and expressions such as in order to. | 25 / 0 / 0 / 0 |
| X122-F03 | mixed | The intricate/intricately family is prominent, with profound and other quality modifiers; clarifies is a verb and the lexical family is not one semantic concept. | 0 / 24 / 1 / 0 |
| X122-F04 | punctuation | All 25 tokens are opening quotation marks; the names include bridges, films, and a sushi nickname. | 25 / 0 / 0 / 0 |
| X122-F05 | morphological | All 25 windows show -ing forms; tokens include whole forms and continuations such as ing, ating, and izing. | 25 / 0 / 0 / 0 |
| X122-F06 | lexical_grammatical | 23 examples use infinitival to; two use prepositional to. The reliable shared observation is the token to. | 23 / 0 / 2 / 0 |
| X122-F07 | lexical_grammatical | All 25 tokens are Pont. This supports a name-token pattern, not a claim that all named structures are in France. | 25 / 0 / 0 / 0 |
| X122-F08 | lexical_grammatical | All 25 tokens are enables, allows, is, provides, or has; enabling, state, and perfect-auxiliary uses coexist. | 25 / 0 / 0 / 0 |
| X122-F09 | heterogeneous | Captivation, lattice, savory food, and many unrelated stems appear. A single semantic explanation remains unresolved. | 0 / 0 / 0 / 25 |
| X122-F10 | position | All 25 highlighted strings are single uppercase letters; 20 occur at tokenPosition 0 and five are name/acronym fragments elsewhere. | 20 / 5 / 0 / 0 |
| X122-F11 | morphological | The windows show past forms or participles, across active, passive, and adjectival contexts. | 25 / 0 / 0 / 0 |
| X122-F12 | lexical_grammatical | Six every and nineteen each tokens all express distributive reference in their windows. | 25 / 0 / 0 / 0 |
| X122-F13 | heterogeneous | Food, film descriptions, figurative fabric, socioeconomic wording, faith, and assorted fragments coexist. | 0 / 0 / 0 / 25 |
| X122-F14 | lexical_grammatical | 20 examples are the article an; five are word fragments in maki, Gunkan, anointed, or ancients. | 20 / 0 / 5 / 0 |
| X122-F15 | position | All 25 tokens are periods and all saved contextAfter strings are empty. | 25 / 0 / 0 / 0 |
| X122-F16 | punctuation | All 25 tokens are hyphens in compounds such as low-income, self-awareness, and dream-within-a-dream. | 25 / 0 / 0 / 0 |
| X122-F17 | semantic_context | All windows concern food or a food occasion; most are sushi, with two gourmet-feast windows. Highlighted tokens need not themselves name food. | 25 / 0 / 0 / 0 |
| X122-F18 | morphological | All tokens continue a word, but completed words span verbs, adjectives, adverbs, and nouns. | 25 / 0 / 0 / 0 |
| X122-F19 | morphological | Initial S/s, plural endings, verb endings, possessives, and the contraction it’s all occur. | 25 / 0 / 0 / 0 |
| X122-F20 | lexical_grammatical | All highlighted forms are base verbs such as ensure, improve, maintain, or create; not all are infinitives. | 25 / 0 / 0 / 0 |
| X122-F21 | semantic_context | All 25 windows place the highlighted word in education/schooling; the settings include policy, disadvantage, enrollment, and personal reflection. | 25 / 0 / 0 / 0 |
| X122-F22 | lexical_grammatical | All 25 tokens are coordinating and across different subjects and phrase types. | 25 / 0 / 0 / 0 |
| X122-F23 | lexical_grammatical | All 25 displayed apostrophe-s tokens mark a possessive relation. | 25 / 0 / 0 / 0 |
| X122-F24 | heterogeneous | Eight windows support the JavaScript subgroup; seventeen concern other topics or generic language. No unified factor-level meaning is established. | 8 / 0 / 17 / 0 |
| X122-F25 | position | All 25 tokens are The at tokenPosition 0. | 25 / 0 / 0 / 0 |
| X122-F26 | lexical_grammatical | All windows show an adverb, including a word-continuation token in fervently. | 25 / 0 / 0 / 0 |
| X122-F27 | position | 24 tokens occur at position 1; sushi occurs at position 2. The words and subject matters otherwise vary. | 24 / 0 / 1 / 0 |
| X122-F28 | lexical_grammatical | 22 possessive their and three subject they tokens share third-person plural reference. | 25 / 0 / 0 / 0 |
| X122-F29 | mixed | Vivid adjectives such as stunning and majestic coexist with six meticulously examples and beautifully/charmingly forms. | 0 / 25 / 0 / 0 |
| X122-F30 | lexical_grammatical | All 25 tokens are the standalone indefinite article a. | 25 / 0 / 0 / 0 |
| X122-F31 | lexical_grammatical | 15 from and ten like examples express sources, removal, materials, comparison, or exemplification. | 25 / 0 / 0 / 0 |
| X122-F32 | lexical_grammatical | All 25 tokens are while; the contexts include parallel activities and reduced clauses, not only contrast. | 25 / 0 / 0 / 0 |
| X122-F33 | position | All 25 tokens are commas at positions 2–7; topics extend beyond JavaScript. | 25 / 0 / 0 / 0 |
| X122-F34 | lexical_grammatical | 23 windows support a relational use; under in underprivileged and underlining are word prefixes instead. | 23 / 0 / 2 / 0 |
| X122-F35 | lexical_grammatical | All 25 tokens are for in purpose, beneficiary, reason, requirement, or longing expressions. | 25 / 0 / 0 / 0 |
| X122-F36 | lexical_grammatical | All 25 displayed apostrophe-s tokens mark a possessive relation. | 25 / 0 / 0 / 0 |
| X122-F37 | morphological | All highlighted pieces occur inside larger words; no single semantic topic or grammatical category is established. | 25 / 0 / 0 / 0 |
| X122-F38 | lexical_grammatical | All 25 tokens are the in noun phrases inside the sentence. | 25 / 0 / 0 / 0 |
| X122-F39 | morphological | 20 examples are plural nouns; guides, stifles, and two empowers continuations are verbs, while ners is an internal fragment of innerspring. | 20 / 0 / 5 / 0 |
| X122-F40 | lexical_grammatical | 23 windows contain French-style bridge names; del in deliverer and de in de-escalate are English-word exceptions. | 23 / 0 / 2 / 0 |
| X122-F41 | lexical_grammatical | 13 into and twelve through examples cover movement, transformation, means, and idioms. | 25 / 0 / 0 / 0 |
| X122-F42 | semantic_context | All displayed windows concern computing or computational methods, including JavaScript, ML hardware, and CFD algorithms. | 25 / 0 / 0 / 0 |
| X122-F43 | semantic_context | All 25 windows concern sushi or ingredients used in the described sushi dishes. | 25 / 0 / 0 / 0 |
| X122-F44 | mixed | 21 examples are abstract-quality nouns or noun continuations; four intric fragments belong to intricately adverbs. | 0 / 21 / 4 / 0 |
| X122-F45 | lexical_grammatical | 23 relative-clause uses coexist with two complement/content-clause uses after recognize and belief. | 25 / 0 / 0 / 0 |
| X122-F46 | semantic_context | 24 contexts concern mattresses or engineering materials/support; fabric of my character is a figurative exception. | 24 / 0 / 1 / 0 |
| X122-F47 | lexical_grammatical | All 25 tokens are of in noun-phrase or relational constructions. | 25 / 0 / 0 / 0 |
| X122-F48 | lexical_grammatical | All 25 tokens are with; accompaniment, combination, means, possession/attributes, and idiomatic complements coexist. | 25 / 0 / 0 / 0 |
| X122-F49 | punctuation | 21 comma-plus-quote tokens and four closing-quote tokens follow bridge names, film titles, or a sushi nickname. | 25 / 0 / 0 / 0 |

## 需要在结论中保留的具体例外

- F06：`tended to the injured victims` 和 `made to the stunning cake` 中的 to 不是不定式。
- F14：maki、Gunkan、anointed、ancients 的片段不能算作不定冠词 an。
- F27：24 条位于 tokenPosition 1，一条 sushi 位于 2；位置解释比题材解释更贴合这一组。
- F39：guides、stifles、empowers 是动词；innerspring 内的 ners 不是复数结尾。
- F46：`fabric of my character` 是比喻，是纯物理材料解释的反例。

## 完成范围与后续

本批保存文本的判断已经完成，不再需要用户逐条补填。F09/F13/F24 的混合性本身就是结果；没有把它们强行改成统一概念。

这些是训练集最高激活窗口，解释也来自同一批窗口。若要检查特异性、跨样本泛化或模型是否因果使用这些特征，需要独立输入及相应对照对象。现有材料不足的部分不能由再填一遍人评表补上。

评价来源：当前助手子任务 /root/x422_rule_evaluation。未读取管理条件键；不声称盲评、人类评价或独立实验验证。原始数据与人评表未修改。

- 原始包：`work/audit118_20260920/semantic_delivery_20260927/X122/packets.json`
- 每条完整原文、精确字段指针、数值身份、判断理由：`per_item.json`
- 50/50 与 1,250/1,250 的覆盖及逐字引用校验：`verification.json`
- 汇总：`summary.json`
