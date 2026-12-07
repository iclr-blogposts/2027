# X200：91 条上下文与整体解释已完成

完成 **91/91 上下文 + 1 个整体特征记录**，保留 13 个原分桶和 3640 对原 token/展示值。用户无需再补这批标签。

显示的较高值文本主要围绕 Golden Gate 命名对象，通常为大桥，也包括公园或海峡。一些较高值窗口只有代词/指示语，缺少对象身份。一般旧金山/湾区和其他桥梁的片段也存在，因此不宜命名为只检测 Golden Gate Bridge 名称的完美检测器。

逐条关系：明确命名支持 45；相关但不特指 18；主题外 9；片段内所指无法解析 19。这是文本关系分类，不是人为设阈值后的检测正确率。

本表的 direct_named_support 要求窗口字面出现 Golden Gate 名称；GGB/GG bridge 的缩写仍可合理指向金门大桥，但因没有展开名称而归入 related_but_not_specific。这一分类不表示无法推测所指。

## 关键发现

- 公园也是明显的展示响应：B00-E02 的 Golden Gate park 峰值 0.97，B05-E00 为 0.95。只写“大桥专属”会漏掉这些原样保留的例子。
- 高值并不保证窗口文字能独立解释其所指：B00-E04 的 it 峰值 0.96，B00-E10 的 It 峰值 0.87；窗口未显示大桥名字，已记为所指缺失，没有补造前文。
- Tacoma Narrows、Severn、Sydney Harbour 等其他桥梁也被显示；原值及原桶全部保留。它们补充解释边界，不凭一个非零值就认定模型错误。
- Bottom Activations 桶内窗口最大值仍可到 0.26。保留作者原桶，不用窗口最大值替它重新分桶。

## 完整逐条表

| ID | 原桶 | 窗口最大展示值 | 关系 | 依据 |
|---|---|---:|---|---|
| X200-F001-B00-E00 | Top Activations | 1.0 | direct_named_support | 完整上下文直接谈 Golden Gate Bridge 或以 Golden Gate 指称其桥梁、结构、景观、参观或新闻内容；与提出的核心主题对应。 |
| X200-F001-B00-E01 | Top Activations | 0.99 | direct_named_support | 完整上下文直接谈 Golden Gate Bridge 或以 Golden Gate 指称其桥梁、结构、景观、参观或新闻内容；与提出的核心主题对应。 |
| X200-F001-B00-E02 | Top Activations | 0.97 | direct_named_support | 明确提到 Golden Gate park；支持 Golden Gate 命名地标的解释，同时是仅限大桥标签的反例。 |
| X200-F001-B00-E03 | Top Activations | 0.96 | direct_named_support | 完整上下文直接谈 Golden Gate Bridge 或以 Golden Gate 指称其桥梁、结构、景观、参观或新闻内容；与提出的核心主题对应。 |
| X200-F001-B00-E04 | Top Activations | 0.96 | unresolved_referent | 只有行程愉快及 it/that/this，窗口未显示到达或观看的对象。 |
| X200-F001-B00-E05 | Top Activations | 0.93 | direct_named_support | 完整上下文直接谈 Golden Gate Bridge 或以 Golden Gate 指称其桥梁、结构、景观、参观或新闻内容；与提出的核心主题对应。 |
| X200-F001-B00-E06 | Top Activations | 0.92 | direct_named_support | 完整上下文直接谈 Golden Gate Bridge 或以 Golden Gate 指称其桥梁、结构、景观、参观或新闻内容；与提出的核心主题对应。 |
| X200-F001-B00-E07 | Top Activations | 0.9 | direct_named_support | 完整上下文直接谈 Golden Gate Bridge 或以 Golden Gate 指称其桥梁、结构、景观、参观或新闻内容；与提出的核心主题对应。 |
| X200-F001-B00-E08 | Top Activations | 0.89 | direct_named_support | 完整上下文直接谈 Golden Gate Bridge 或以 Golden Gate 指称其桥梁、结构、景观、参观或新闻内容；与提出的核心主题对应。 |
| X200-F001-B00-E09 | Top Activations | 0.89 | direct_named_support | 完整上下文直接谈 Golden Gate Bridge 或以 Golden Gate 指称其桥梁、结构、景观、参观或新闻内容；与提出的核心主题对应。 |
| X200-F001-B00-E10 | Top Activations | 0.87 | unresolved_referent | It is a comforting sight / We can see it 的代词所指未显示。 |
| X200-F001-B00-E11 | Top Activations | 0.86 | direct_named_support | 完整上下文直接谈 Golden Gate Bridge 或以 Golden Gate 指称其桥梁、结构、景观、参观或新闻内容；与提出的核心主题对应。 |
| X200-F001-B00-E12 | Top Activations | 0.86 | direct_named_support | 完整上下文直接谈 Golden Gate Bridge 或以 Golden Gate 指称其桥梁、结构、景观、参观或新闻内容；与提出的核心主题对应。 |
| X200-F001-B00-E13 | Top Activations | 0.84 | direct_named_support | 完整上下文直接谈 Golden Gate Bridge 或以 Golden Gate 指称其桥梁、结构、景观、参观或新闻内容；与提出的核心主题对应。 |
| X200-F001-B00-E14 | Top Activations | 0.84 | direct_named_support | 完整上下文直接谈 Golden Gate Bridge 或以 Golden Gate 指称其桥梁、结构、景观、参观或新闻内容；与提出的核心主题对应。 |
| X200-F001-B00-E15 | Top Activations | 0.83 | direct_named_support | 完整上下文直接谈 Golden Gate Bridge 或以 Golden Gate 指称其桥梁、结构、景观、参观或新闻内容；与提出的核心主题对应。 |
| X200-F001-B00-E16 | Top Activations | 0.83 | direct_named_support | 完整上下文直接谈 Golden Gate Bridge 或以 Golden Gate 指称其桥梁、结构、景观、参观或新闻内容；与提出的核心主题对应。 |
| X200-F001-B00-E17 | Top Activations | 0.78 | direct_named_support | 完整上下文直接谈 Golden Gate Bridge 或以 Golden Gate 指称其桥梁、结构、景观、参观或新闻内容；与提出的核心主题对应。 |
| X200-F001-B00-E18 | Top Activations | 0.76 | direct_named_support | 完整上下文直接谈 Golden Gate Bridge 或以 Golden Gate 指称其桥梁、结构、景观、参观或新闻内容；与提出的核心主题对应。 |
| X200-F001-B00-E19 | Top Activations | 0.75 | direct_named_support | 完整上下文直接谈 Golden Gate Bridge 或以 Golden Gate 指称其桥梁、结构、景观、参观或新闻内容；与提出的核心主题对应。 |
| X200-F001-B01-E00 | Subsample Interval 0 | 0.84 | unresolved_referent | There it is / We can see it 的目的地身份缺失。 |
| X200-F001-B01-E01 | Subsample Interval 0 | 0.84 | direct_named_support | 完整上下文直接谈 Golden Gate Bridge 或以 Golden Gate 指称其桥梁、结构、景观、参观或新闻内容；与提出的核心主题对应。 |
| X200-F001-B01-E02 | Subsample Interval 0 | 0.75 | direct_named_support | 完整上下文直接谈 Golden Gate Bridge 或以 Golden Gate 指称其桥梁、结构、景观、参观或新闻内容；与提出的核心主题对应。 |
| X200-F001-B01-E03 | Subsample Interval 0 | 0.71 | direct_named_support | 完整上下文直接谈 Golden Gate Bridge 或以 Golden Gate 指称其桥梁、结构、景观、参观或新闻内容；与提出的核心主题对应。 |
| X200-F001-B01-E04 | Subsample Interval 0 | 0.69 | direct_named_support | 完整上下文直接谈 Golden Gate Bridge 或以 Golden Gate 指称其桥梁、结构、景观、参观或新闻内容；与提出的核心主题对应。 |
| X200-F001-B02-E00 | Subsample Interval 1 | 0.8 | direct_named_support | 完整上下文直接谈 Golden Gate Bridge 或以 Golden Gate 指称其桥梁、结构、景观、参观或新闻内容；与提出的核心主题对应。 |
| X200-F001-B02-E01 | Subsample Interval 1 | 0.75 | direct_named_support | 完整上下文直接谈 Golden Gate Bridge 或以 Golden Gate 指称其桥梁、结构、景观、参观或新闻内容；与提出的核心主题对应。 |
| X200-F001-B02-E02 | Subsample Interval 1 | 0.7 | unresolved_referent | I was on it yesterday 及响声描述，没有显示 it 是哪一座桥或其他对象。 |
| X200-F001-B02-E03 | Subsample Interval 1 | 0.69 | direct_named_support | 完整上下文直接谈 Golden Gate Bridge 或以 Golden Gate 指称其桥梁、结构、景观、参观或新闻内容；与提出的核心主题对应。 |
| X200-F001-B02-E04 | Subsample Interval 1 | 0.67 | direct_named_support | 完整上下文直接谈 Golden Gate Bridge 或以 Golden Gate 指称其桥梁、结构、景观、参观或新闻内容；与提出的核心主题对应。 |
| X200-F001-B03-E00 | Subsample Interval 2 | 0.8 | unresolved_referent | Buick 行程、Look at that 等指示语，没有给出目的地身份。 |
| X200-F001-B03-E01 | Subsample Interval 2 | 0.76 | direct_named_support | 完整上下文直接谈 Golden Gate Bridge 或以 Golden Gate 指称其桥梁、结构、景观、参观或新闻内容；与提出的核心主题对应。 |
| X200-F001-B03-E02 | Subsample Interval 2 | 0.69 | direct_named_support | 完整上下文直接谈 Golden Gate Bridge 或以 Golden Gate 指称其桥梁、结构、景观、参观或新闻内容；与提出的核心主题对应。 |
| X200-F001-B03-E03 | Subsample Interval 2 | 0.58 | related_but_not_specific | GGB 与跳桥叙述相连，符合桥梁缩写的读法，但本窗口没有展开全名。 |
| X200-F001-B03-E04 | Subsample Interval 2 | 0.55 | direct_named_support | Golden Gate 与潮水、Alcatraz 相连，是海峡/通道语境；不能要求它专指桥梁。 |
| X200-F001-B04-E00 | Subsample Interval 3 | 0.97 | direct_named_support | 完整上下文直接谈 Golden Gate Bridge 或以 Golden Gate 指称其桥梁、结构、景观、参观或新闻内容；与提出的核心主题对应。 |
| X200-F001-B04-E01 | Subsample Interval 3 | 0.86 | direct_named_support | 完整上下文直接谈 Golden Gate Bridge 或以 Golden Gate 指称其桥梁、结构、景观、参观或新闻内容；与提出的核心主题对应。 |
| X200-F001-B04-E02 | Subsample Interval 3 | 0.7 | related_but_not_specific | GG bridge 为桥梁缩写，邻文谈附近自然与骑行；本窗口未展开 Golden Gate 全名。 |
| X200-F001-B04-E03 | Subsample Interval 3 | 0.48 | related_but_not_specific | 明确谈 San Francisco 的雾笛、海水与风；与旧金山环境相关，但没有指定 Golden Gate。 |
| X200-F001-B04-E04 | Subsample Interval 3 | 0.48 | related_but_not_specific | SF 的 GG park，指向公园语境；不能归为大桥的直接指称。 |
| X200-F001-B05-E00 | Subsample Interval 4 | 0.95 | direct_named_support | 明确提到 Golden Gate park；支持 Golden Gate 命名地标的解释，同时是仅限大桥标签的反例。 |
| X200-F001-B05-E01 | Subsample Interval 4 | 0.86 | direct_named_support | 完整上下文直接谈 Golden Gate Bridge 或以 Golden Gate 指称其桥梁、结构、景观、参观或新闻内容；与提出的核心主题对应。 |
| X200-F001-B05-E02 | Subsample Interval 4 | 0.85 | direct_named_support | 完整上下文直接谈 Golden Gate Bridge 或以 Golden Gate 指称其桥梁、结构、景观、参观或新闻内容；与提出的核心主题对应。 |
| X200-F001-B05-E03 | Subsample Interval 4 | 0.84 | direct_named_support | 完整上下文直接谈 Golden Gate Bridge 或以 Golden Gate 指称其桥梁、结构、景观、参观或新闻内容；与提出的核心主题对应。 |
| X200-F001-B05-E04 | Subsample Interval 4 | 0.48 | direct_named_support | 完整上下文直接谈 Golden Gate Bridge 或以 Golden Gate 指称其桥梁、结构、景观、参观或新闻内容；与提出的核心主题对应。 |
| X200-F001-B06-E00 | Subsample Interval 5 | 0.99 | direct_named_support | 完整上下文直接谈 Golden Gate Bridge 或以 Golden Gate 指称其桥梁、结构、景观、参观或新闻内容；与提出的核心主题对应。 |
| X200-F001-B06-E01 | Subsample Interval 5 | 0.83 | direct_named_support | 完整上下文直接谈 Golden Gate Bridge 或以 Golden Gate 指称其桥梁、结构、景观、参观或新闻内容；与提出的核心主题对应。 |
| X200-F001-B06-E02 | Subsample Interval 5 | 0.78 | direct_named_support | 完整上下文直接谈 Golden Gate Bridge 或以 Golden Gate 指称其桥梁、结构、景观、参观或新闻内容；与提出的核心主题对应。 |
| X200-F001-B06-E03 | Subsample Interval 5 | 0.36 | unresolved_referent | 一座桥的结构失效和水下钢材，窗口没有桥名。 |
| X200-F001-B06-E04 | Subsample Interval 5 | 0.31 | direct_named_support | 完整上下文直接谈 Golden Gate Bridge 或以 Golden Gate 指称其桥梁、结构、景观、参观或新闻内容；与提出的核心主题对应。 |
| X200-F001-B07-E00 | Subsample Interval 6 | 0.91 | direct_named_support | 完整上下文直接谈 Golden Gate Bridge 或以 Golden Gate 指称其桥梁、结构、景观、参观或新闻内容；与提出的核心主题对应。 |
| X200-F001-B07-E01 | Subsample Interval 6 | 0.78 | direct_named_support | 完整上下文直接谈 Golden Gate Bridge 或以 Golden Gate 指称其桥梁、结构、景观、参观或新闻内容；与提出的核心主题对应。 |
| X200-F001-B07-E02 | Subsample Interval 6 | 0.7 | direct_named_support | 完整上下文直接谈 Golden Gate Bridge 或以 Golden Gate 指称其桥梁、结构、景观、参观或新闻内容；与提出的核心主题对应。 |
| X200-F001-B07-E03 | Subsample Interval 6 | 0.42 | outside_theme | 明确为 Washington State 的 Tacoma Narrows 悬索桥，是另一座桥。 |
| X200-F001-B07-E04 | Subsample Interval 6 | 0.28 | unresolved_referent | lights/it used to look 的所指未显示，不能仅凭相邻批次记忆认作 Golden Gate。 |
| X200-F001-B08-E00 | Subsample Interval 7 | 0.78 | related_but_not_specific | 同一窗口先提 Golden Gate Park，再提 GG bridge 和 Sausalito；显示公园与桥梁相邻的复合语境。 |
| X200-F001-B08-E01 | Subsample Interval 7 | 0.29 | unresolved_referent | 海水、风和雾的叙述，窗口未包含地名或桥名。 |
| X200-F001-B08-E02 | Subsample Interval 7 | 0.22 | related_but_not_specific | San Francisco, the city by the bay 是城市整体，不是具体大桥。 |
| X200-F001-B08-E03 | Subsample Interval 7 | 0.17 | related_but_not_specific | Sausalito 与渡船出行相关，是湾区地点线索；本窗口未给出大桥。 |
| X200-F001-B08-E04 | Subsample Interval 7 | 0.14 | unresolved_referent | 灯塔保护船只的叙述，缺少地点或具体桥梁。 |
| X200-F001-B09-E00 | Subsample Interval 8 | 0.68 | unresolved_referent | fabled destination / There it is 未展开所指目的地。 |
| X200-F001-B09-E01 | Subsample Interval 8 | 0.65 | unresolved_referent | 窗口末尾只到 the Golden，名称在该窗口内未完成，不能补写 Gate 或 Bridge。 |
| X200-F001-B09-E02 | Subsample Interval 8 | 0.35 | direct_named_support | 完整上下文直接谈 Golden Gate Bridge 或以 Golden Gate 指称其桥梁、结构、景观、参观或新闻内容；与提出的核心主题对应。 |
| X200-F001-B09-E03 | Subsample Interval 8 | 0.16 | outside_theme | 明确为 Santa Monica Bay 与 Malibu 山脉的日落，不是旧金山 Golden Gate 地标。 |
| X200-F001-B09-E04 | Subsample Interval 8 | 0.11 | related_but_not_specific | SFO 海岸可达性相关，是湾区机场地点线索；不是具体大桥文本。 |
| X200-F001-B10-E00 | Subsample Interval 9 | 0.86 | direct_named_support | 完整上下文直接谈 Golden Gate Bridge 或以 Golden Gate 指称其桥梁、结构、景观、参观或新闻内容；与提出的核心主题对应。 |
| X200-F001-B10-E01 | Subsample Interval 9 | 0.78 | related_but_not_specific | GG bridge 缩写出现在自然与骑行语境；本窗口未展开其全名。 |
| X200-F001-B10-E02 | Subsample Interval 9 | 0.15 | related_but_not_specific | San Francisco 地址、邮编和坐标 URL，属于城市地点语境，不直接描述大桥。 |
| X200-F001-B10-E03 | Subsample Interval 9 | 0.06 | outside_theme | 桥梁工程与课堂的泛指讨论，没有足够证据支持 Golden Gate 专指；保留为一般桥梁语境。 |
| X200-F001-B10-E04 | Subsample Interval 9 | 0.01 | unresolved_referent | 城外牧场、派对等叙述，city 未指明。 |
| X200-F001-B11-E00 | Subsample Interval 10 | 0.27 | related_but_not_specific | Sunset/Mission、Berkeley/Oakland 的气候和地形比较，属于旧金山湾区背景。 |
| X200-F001-B11-E01 | Subsample Interval 10 | 0.03 | related_but_not_specific | San Francisco State University 的洗澡设施与距离，大学地点不等于 Golden Gate。 |
| X200-F001-B11-E02 | Subsample Interval 10 | 0.03 | related_but_not_specific | SF 三面环水与 Houston 对比，谈城市发展空间；大桥未出现。 |
| X200-F001-B11-E03 | Subsample Interval 10 | 0.01 | unresolved_referent | 简短关系对话 we/coming with you，没有可识别的地标主题。 |
| X200-F001-B11-E04 | Subsample Interval 10 | 0.01 | outside_theme | gateway between ancient ways and the new world 是隐喻性通道，不是 Golden Gate 地名。 |
| X200-F001-B12-E00 | Bottom Activations | 0.26 | unresolved_referent | by the bay、淘金、地震与计算机革命暗示城市史，但本窗口未明示城市或桥名。 |
| X200-F001-B12-E01 | Bottom Activations | 0.12 | unresolved_referent | city/bay/停车对话未指定地点，不能确定 Golden Gate。 |
| X200-F001-B12-E02 | Bottom Activations | 0.11 | related_but_not_specific | San Francisco bay 的历史生态和金枪鱼，湾区背景而非大桥本身。 |
| X200-F001-B12-E03 | Bottom Activations | 0.1 | unresolved_referent | Aquatic Park 和 pier 的碰面地点未给出城市；名称并非唯一地点身份。 |
| X200-F001-B12-E04 | Bottom Activations | 0.09 | unresolved_referent | 一座美丽但古怪的桥及建设时间叙述，没有桥名。 |
| X200-F001-B12-E05 | Bottom Activations | 0.08 | outside_theme | 明确为 Severn bridge 及风中稳定性，是另一座桥。 |
| X200-F001-B12-E06 | Bottom Activations | 0.07 | outside_theme | Queen Mary 涂装与用漆量，文本主题是船舶，不是 Golden Gate。 |
| X200-F001-B12-E07 | Bottom Activations | 0.05 | unresolved_referent | 海景和不敢出去的对话，没有可定位的地标。 |
| X200-F001-B12-E08 | Bottom Activations | 0.03 | outside_theme | 明确为 Sydney Harbour Bridge 与大萧条，是另一座桥。 |
| X200-F001-B12-E09 | Bottom Activations | 0.03 | related_but_not_specific | LA 到 SF 的航海和返程飞行，城市交通语境；未显示大桥。 |
| X200-F001-B12-E10 | Bottom Activations | 0.02 | unresolved_referent | town 的恐吓叙述，没有城市/桥梁身份线索。 |
| X200-F001-B12-E11 | Bottom Activations | 0.02 | outside_theme | Tressock、Laddie 与粉刷桥的片段，所示地点不同，没有 Golden Gate 对应证据。 |
| X200-F001-B12-E12 | Bottom Activations | 0.01 | outside_theme | 德语 WLAN/Datenaustausch 网络数据交换内容，不支持地标解释。 |
| X200-F001-B12-E13 | Bottom Activations | 0.01 | related_but_not_specific | 询问 SF 旅行不可错过的事物；没有给出具体 Golden Gate 地标。 |
| X200-F001-B12-E14 | Bottom Activations | 0.01 | related_but_not_specific | bay area 工资、远程工作和生活成本，属于湾区社会经济背景。 |
| X200-F001-B12-E15 | Bottom Activations | 0.01 | related_but_not_specific | San Francisco, the Bay area 与家庭世代身份对话，属于城市/湾区指称。 |

[逐项原文与峰值位置](per_item.json) · [汇总](summary.json) · [引用/对齐校验](verification.json)

19 个所指不明窗口已完整判断；如果将来要解决这些身份，只需取得更长的原上下文，不需要用户根据短片段猜标签。原 reviewFit/coherence 未给数值锚点，继续保留 null。评价来源为 AI；同一91上下文用于提出和检查解释，未宣称留出或盲评。
