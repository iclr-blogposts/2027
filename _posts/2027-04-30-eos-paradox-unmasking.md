---
layout: distill
title: "The EOS Paradox: Which Slot Should a Masked Diffusion Model Fill First?"
description: >-
  Fixing the canvas, the weights and the number of forward passes, we find that delaying the end-of-sequence token helps long reasoning by 21 points, costs short answers 22 points, and changes nothing at all when a code suffix already closes the span. The same instruction produces opposite effects in the three regimes.
date: 2027-04-30
future: true
authors:
  - name: Anonymous
bibliography: 2027-04-30-eos-paradox-unmasking.bib
toc:
  - name: "1. Introduction and Motivation"
  - name: "2. Uncertainty Sorting Can Lose to Random and Degrade with Compute"
  - name: "3. Writable-Space Compression, Sign Reversal, and a Closed-Suffix Control"
  - name: "4. Dissecting the Tail: Keys, Values, and the Online Cascade"
  - name: "5. A Methodological Warning: Three Implementations of Ban EOS"
  - name: "6. Answering the Question: Content-Gated EOS and Practical Guidance"
htmlwidgets: true
---

<div class="abstract">
Masked diffusion language models decode by repeatedly choosing which positions to commit. Everything downstream — accuracy, length, whether the answer is even written down — depends on that choice. We hold the canvas, the weights and the number of forward passes fixed, and vary only the order. Three results follow. First, confidence sorting is not a safe default: on a planning task it loses to a fixed random order at every budget. Second, the effect of delaying the end-of-sequence token reverses sign with canvas width, from +12.9 points at L=64 to −5.9 at L=256 on the same model and task. Third, almost none of the gain survives when the commit order is frozen, which locates the mechanism in the trajectory rather than in the read-out. We close with a single-scalar gate that keeps the gain without the collapse, and a warning: three implementations commonly called "ban EOS" differ by up to 17 points on the same three tasks.
</div>

<style>
.tblwrap{margin:22px 0;overflow-x:auto}
table.eostbl{border-collapse:collapse;width:100%;font-size:11.5px;line-height:1.35}
table.eostbl caption{caption-side:top;text-align:left;font-size:12px;color:#333;padding:0 0 6px}
table.eostbl .tno{font-weight:700;margin-right:8px}
table.eostbl th,table.eostbl td{border-bottom:1px solid #111111;padding:3px 6px;text-align:center}
table.eostbl thead tr:first-child th{border-top:1.5px solid #111111}
table.eostbl thead th{border-bottom:1.2px solid #111111;font-weight:600;vertical-align:bottom;line-height:1.2}
table.eostbl tbody tr:last-child td{border-bottom:1.5px solid #111111}
table.eostbl .rowlab{text-align:left;font-weight:500}
table.eostbl .grp td{text-align:left;font-weight:700;font-size:11px;border-bottom:1px solid #111111;padding-top:9px}
table.eostbl .num{font-variant-numeric:tabular-nums}
table.eostbl .pos{font-weight:700}
table.eostbl .neg{color:#B3261E;font-weight:700}
table.eostbl .strong{font-weight:700}
table.eostbl .hot{color:#B3261E;font-weight:700}
table.eostbl .na{color:#bbb}
table.eostbl .st{font-size:8px;vertical-align:super;color:#555}
table.eostbl .sub{font-weight:400;color:#666;font-size:10px}
d-math,.d-math,mjx-container[display="true"],.katex-display{overflow:visible!important}
.abstract{border-left:3px solid #C2E5CF;padding:6px 0 6px 14px;margin:16px 0 20px;
  font-size:16px;line-height:1.55;color:#333}
.tnote{font-size:11.5px;color:#555;margin-top:6px;line-height:1.5}
iframe{width:100%;border:1px solid #e2e2e2;margin:18px 0}
</style>

## 1. Introduction and Motivation

Ask a masked diffusion model a question and it will answer in a fixed number of forward passes. Within that budget it must decide, at every step, which masked positions to commit. This is the only degree of freedom the sampler has. The question we set out to answer is narrow: **which positions should be filled first?** <d-cite key="sahoo2024mdlm,nie2025llada,arriola2025bd3lm"></d-cite>

The standard answer is confidence: commit the positions the model is most sure about <d-cite key="kim2025train,wu2025fastdllm"></d-cite>. This sounds circular, but the numbers below show it is not. On Countdown with a canvas of $L=128$ slots and $T=64$ steps, confidence sorting reaches 28.1% while entropy sorting reaches 3.5%. A *fixed random* priority vector — one random permutation, reused for every question — reaches 44.1%. On this task the model's own uncertainty signal performs worse than a fixed random order. Throughout, EOS is the end-of-sequence token, NFE the number of function evaluations (one forward pass per step here), CoT chain-of-thought, MDLM a masked diffusion language model, BD3LM a block-discrete variant, KL the Kullback-Leibler divergence, CGE the content-gated EOS score of Section 6, SDPA scaled dot-product attention, and bf16 bfloat16.

{% include figure.liquid loading="eager" path="assets/img/2027-04-30-eos-paradox-unmasking/fig1_motivation.svg" class="img-fluid rounded z-depth-1" caption="The fixed-canvas question. Left: four lines of work, each fixing a different axis of the sampler. Right: the same instruction applied to three regimes; the terminator is the answer in one, the bottleneck in another, and irrelevant in the third." %}

Figure 1 places this result against the literature. Four lines of work touch the commit order: acceleration by parallel decoding <d-cite key="wu2025fastdllm,benhamu2025ebsampler"></d-cite>, inference-time remasking <d-cite key="wang2025remdm,peng2025p2,zhai2026core"></d-cite>, architecture (full versus block) <d-cite key="sahoo2024mdlm,arriola2025bd3lm"></d-cite>, and length control <d-cite key="li2026daedal,yang2026rhoeos,liu2026voidpadding"></d-cite>. Each fixes a different axis. None holds the canvas and the NFE fixed while changing only what fills first, which is the comparison a practitioner actually faces at deployment.

Our contributions are four, and each is a measurement rather than a method:

1. **A fixed-canvas protocol.** Three models and five tasks, one rule: the number of forward passes equals $T$, one pass per step, greedy commit. The models are LLaDA-8B-Instruct, Tiny-A2D and Tiny-BD3LM; the tasks are Countdown <d-cite key="zhao2025d1"></d-cite>, GSM8K-Direct and GSM8K-CoT <d-cite key="cobbe2021gsm8k"></d-cite>, HumanEval infilling <d-cite key="chen2021humaneval"></d-cite> and arith_hard, a synthetic multi-step arithmetic benchmark. Tiny-A2D is the 0.6B model released with dLLM <d-cite key="zhou2026dllm"></d-cite>. Every table below is paired per question against a confidence baseline in the same batch.
2. **A sign reversal with a physical cause.** Delaying the terminator gains 21.1 points on CoT and loses 21.9 on direct answers. The variable that predicts the sign is not the task name but the writable space: how many content tokens the canvas can hold before the terminator eats it.
3. **A decomposition that kills the read-out story.** Replaying the baseline's commit order and changing only the read-out turns every gain negative. The cascade, not the attention edit, carries the effect.
4. **A gate, and a caveat.** A two-tier content gate `CGE(τ)` with one scalar retains nearly the full gain on Countdown and CoT without a significant loss on any grid. The caveat is that the three common implementations of "ban EOS" are not the same intervention, and the ranking between them reverses across tasks.

{% include figure.liquid loading="eager" path="assets/img/2027-04-30-eos-paradox-unmasking/fig2_framework.svg" class="img-fluid rounded z-depth-1" caption="The protocol. A standardised canvas, one read-out, a two-tier gate and a top-k commit. The bottom row is the instrumentation: three tensor surgeries, two execution modes, three diagnostics." %}

Figure 2 sketches the pipeline: a standardised canvas, one attention and value read-out, the two-tier gate, and a top-k commit. The bottom row is the part we consider non-negotiable — three orthogonal tensor surgeries, two execution modes, and three diagnostics that turn each claim into a row of numbers.

## 2. Uncertainty Sorting Can Lose to Random and Degrade with Compute

Let $T$ be the number of denoising steps and $m_t$ the number of positions still masked before step $t$. We use the linear schedule

$$
k_t = \begin{cases}\max\!\left(1,\ \operatorname{round}\!\left(\dfrac{m_t}{T-t}\right)\right), & m_t > 0,\\[2pt] 0, & m_t = 0,\end{cases}
$$

where $t\in\{0,\dots,T-1\}$, $k_t$ is the number of positions committed at step $t$ (clamped to at least one while $m_t>0$ and to zero once the canvas is full), $m_t$ the remaining mask count, and $T$ the fixed budget. Because exactly one forward pass is spent per step, the number of function evaluations equals $T$ for every arm in every table; no comparison below can be explained by extra compute. When $T$ exceeds the number of slots $L$ — the arith_hard grid runs $L=24$ with $T=32$ — the schedule reaches $m_t=0$ before the last step and the remaining passes commit nothing; they are still counted, so NFE stays $T$.

Every ordering rule is a score over positions. The four we test are

$$
s_{\text{conf}}(i)=p_1(i),\quad
s_{\text{margin}}(i)=p_1(i)-p_2(i),\quad
s_{\text{ent}}(i)=-H_i=\sum_{v\in\mathcal{V}} p_i(v)\log p_i(v),
$$

where $p_i(\cdot)$ is the softmax distribution at position $i$ over vocabulary $\mathcal{V}$, $p_1\ge p_2$ are its two largest probabilities, and $H_i=-\sum_v p_i(v)\log p_i(v)$ is the Shannon entropy at that position. The fourth score is PSHC (phase-switching hybrid criterion), which mixes negative entropy and margin with a linear time weight, $(1-t/T)\,(-H_i) + (t/T)\,(p_1(i)-p_2(i))$, so early steps follow entropy and late steps follow the margin. All four scores are maximised, and $s_{\text{ent}}$ carries a minus sign because the least uncertain position should win.

<figure class='tblwrap'><table class='eostbl'><caption><span class='tno'>Table 1</span>Step-budget scaling. Accuracies and the fraction of canvas slots that end as EOS, for two tasks at three budgets each (LLaDA-8B, n=256, greedy, equal NFE).</caption><thead>
<tr><th rowspan='2'>Task / budget</th><th colspan='3'>LLaDA-8B Countdown (L=128)</th><th colspan='3'>LLaDA-8B GSM8K-Direct (L=128)</th></tr>
<tr><th>T=16</th><th>T=32</th><th>T=64</th><th>T=16</th><th>T=32</th><th>T=64</th></tr>
</thead><tbody>
<tr class='grp'><td colspan='7'>Accuracy (%)</td></tr>
<tr><td class='rowlab'>Confidence</td><td class='num'>24.2</td><td class='num'>28.9</td><td class='num'>28.1</td><td class='num'>39.1</td><td class='num'>47.7</td><td class='num'>49.2</td></tr>
<tr><td class='rowlab'>Entropy</td><td class='num'>11.7</td><td class='num'>7.0</td><td class='num'>3.5</td><td class='num'>37.5</td><td class='num'>45.7</td><td class='num'>47.3</td></tr>
<tr><td class='rowlab'>Random</td><td class='num'>29.7</td><td class='num'>43.8</td><td class='num'>44.1</td><td class='num'>44.9</td><td class='num'>45.3</td><td class='num'>45.3</td></tr>
<tr><td class='rowlab'>No-EOS (flat)</td><td class='num'>35.9</td><td class='num'>45.3</td><td class='num'>52.3</td><td class='num'>11.7</td><td class='num'>25.8</td><td class='num'>41.8</td></tr>
<tr class='grp'><td colspan='7'>Committed EOS share (%)</td></tr>
<tr><td class='rowlab'>Confidence</td><td class='num'>83.1</td><td class='num'>87.1</td><td class='num'>90.6</td><td class='num'>90.2</td><td class='num'>90.6</td><td class='num'>85.9</td></tr>
<tr><td class='rowlab'>Entropy</td><td class='num'>84.6</td><td class='num'>89.8</td><td class='num'>92.8</td><td class='num'>89.8</td><td class='num'>90.5</td><td class='num'>83.0</td></tr>
<tr><td class='rowlab'>Random</td><td class='num'>84.8</td><td class='num'>85.2</td><td class='num'>85.2</td><td class='num'>95.3</td><td class='num'>95.5</td><td class='num'>95.4</td></tr>
<tr><td class='rowlab'>No-EOS (flat)</td><td class='num'>82.1</td><td class='num'>81.8</td><td class='num'>82.0</td><td class='num'>72.9</td><td class='num'>55.0</td><td class='num'>45.5</td></tr>
</tbody></table></figure>

Stars throughout mark the paired McNemar test against the same-cell baseline: *** p<.001, ** p<.01, * p<.05, no star means not significant. Accuracies and deltas are rounded independently to one decimal place, so a displayed difference may be off by 0.1 pp from the difference of the displayed accuracies. Table 1 is the first surprise. On Countdown, confidence improves from 24.2% to 28.1% as the budget grows from 16 to 64 steps, while random improves from 29.7% to 44.1%. The gap widens with compute: the better the sampler gets at committing *something*, the more the ordering matters, and confidence is on the wrong side of it. The EOS share explains the flatness. At T=64, 90.6% of the canvas ends as a special token under confidence; the model spends its extra steps confirming that it is done rather than writing.

{% include figure.liquid loading="eager" path="assets/img/2027-04-30-eos-paradox-unmasking/fig3_scaling_and_oracle.svg" class="img-fluid rounded z-depth-1" caption="(a) Countdown accuracy against budget, with the EOS share rising to 91%; random beats confidence at every budget. (b) The same three budgets as a slope. (c) Four heuristics on three grids: tightly clustered on Direct and arith_hard, 34-point spread on Countdown. (d) Order-oracle headroom, +14.1 to +40.6 points." %}

On GSM8K-Direct the three ordering baselines stay close: 39.1/37.5/44.9 at T=16 and 49.2/47.3/45.3 at T=64 for confidence, entropy and random. They disagree far less than on Countdown, where the same three span 18.0 to 40.6 points. Flat-floor No-EOS is the exception in the other direction: 11.7 at T=16 and 41.8 at T=64, a 27.3-point loss at the short budget. Among the four heuristics at T=32, the band is 2.0 points. Direct answers have one canonical slot for the number, so any order that reaches it works.

<figure class='tblwrap'><table class='eostbl'><caption><span class='tno'>Table 2A</span>Four single-position heuristics, same canvas and same NFE. They stay within a few points on Direct and arith_hard, diverge by 34 points on Countdown, and none wins everywhere.</caption><thead>
<tr><th>Single-position heuristic</th><th>LLaDA-8B<br>Direct<br><span class='sub'>L=128, T=32</span></th><th>LLaDA-8B<br>Countdown<br><span class='sub'>L=128, T=32</span></th><th>Tiny-A2D<br>arith_hard<br><span class='sub'>L=24, T=32</span></th></tr>
</thead><tbody>
<tr><td class='rowlab'>Confidence</td><td class='num'>47.7</td><td class='num'>28.9</td><td class='num'>50.8</td></tr>
<tr><td class='rowlab'>Entropy</td><td class='num'>45.7</td><td class='num'>7.0</td><td class='num'>48.4</td></tr>
<tr><td class='rowlab'>Margin</td><td class='num'>46.1</td><td class='num'>41.0</td><td class='num'>53.1</td></tr>
<tr><td class='rowlab'>PSHC</td><td class='num'>46.5</td><td class='num'>35.9</td><td class='num'>50.4</td></tr>
</tbody></table></figure>

Table 2A makes the same point across models. On the 0.6B model over arith_hard, margin sorting (53.1) beats confidence (50.8); on Countdown, margin (41.0) and PSHC (35.9) both beat confidence (28.9) while entropy collapses to 7.0. No single heuristic wins three grids. The spread between the best and worst heuristic is 34.0 points on Countdown and 2.0 on Direct.

If the ordering headroom were small, this would be a curiosity. It is not. Table 2B gives the order oracle: sample $K$ random priority vectors, run the full decode for each, and keep the best. Weights and NFE are untouched, so the gap to confidence is a lower bound on what a *search* over orders can find — and an upper bound on what any single rule could reach. The headroom runs from +14.1 to +40.6 points. On GSM8K-Direct at T=32, confidence reaches 50.0 and the best of 16 random orders reaches 70.3.

<figure class='tblwrap'><table class='eostbl'><caption><span class='tno'>Table 2B</span>Order oracle: sample K random priority vectors, keep the best. Weights and NFE are frozen; only which slot is committed first changes.</caption><thead>
<tr><th>Model</th><th>Task</th><th>L</th><th>T</th><th>n</th><th>K</th><th>Confidence</th><th>Random mean</th><th>Best-of-K</th><th>Headroom</th></tr>
</thead><tbody>
<tr><td class='rowlab'>LLaDA-8B</td><td>Countdown</td><td class='num'>128</td><td class='num'>32</td><td class='num'>64</td><td class='num'>16</td><td class='num'>43.8</td><td class='num'>38.4</td><td class='num strong'>78.1</td><td class='num pos'>+34.3</td></tr>
<tr><td class='rowlab'>LLaDA-8B</td><td>GSM8K-Direct</td><td class='num'>128</td><td class='num'>32</td><td class='num'>64</td><td class='num'>16</td><td class='num'>50.0</td><td class='num'>50.4</td><td class='num strong'>70.3</td><td class='num pos'>+20.3</td></tr>
<tr><td class='rowlab'>LLaDA-8B</td><td>GSM8K-Direct</td><td class='num'>128</td><td class='num'>64</td><td class='num'>64</td><td class='num'>16</td><td class='num'>56.2</td><td class='num'>52.2</td><td class='num strong'>70.3</td><td class='num pos'>+14.1</td></tr>
<tr><td class='rowlab'>Tiny-A2D</td><td>arith_hard</td><td class='num'>24</td><td class='num'>32</td><td class='num'>48</td><td class='num'>24</td><td class='num'>54.2</td><td class='num'>39.1</td><td class='num strong'>83.3</td><td class='num pos'>+29.2</td></tr>
<tr><td class='rowlab'>Tiny-A2D</td><td>GSM8K-Direct</td><td class='num'>64</td><td class='num'>64</td><td class='num'>32</td><td class='num'>16</td><td class='num'>18.8</td><td class='num'>15.4</td><td class='num strong'>59.4</td><td class='num pos'>+40.6</td></tr>
<tr><td class='rowlab'>Tiny-A2D</td><td>GSM8K-Direct</td><td class='num'>128</td><td class='num'>64</td><td class='num'>32</td><td class='num'>16</td><td class='num'>31.2</td><td class='num'>14.3</td><td class='num strong'>59.4</td><td class='num pos'>+28.1</td></tr>
<tr><td class='rowlab'>Tiny-A2D</td><td>GSM8K-Direct</td><td class='num'>256</td><td class='num'>32</td><td class='num'>32</td><td class='num'>16</td><td class='num'>12.5</td><td class='num'>8.2</td><td class='num strong'>40.6</td><td class='num pos'>+28.1</td></tr>
</tbody></table></figure>

Two readings of Table 2B matter for the rest of the post. The random *mean* is often at or below confidence (50.4 versus 50.0 on Direct at T=32), so the average order is not better — the variance is. The oracle is a verifier, not a method: it needs $K$ full decodes and the reference answer to pick the winner (K = 16 or 24 here). The oracle measures how much headroom exists; it is not a usable policy.

## 3. Writable-Space Compression, Sign Reversal, and a Closed-Suffix Control

The intervention we study is the simplest one available: stop the terminator from taking a slot. Three flavours exist, and Section 5 shows they behave differently; for now take the *flat-floor* version, which assigns every special position the same constant score, so the tie is broken by canvas index and EOS drifts left.

<figure class='tblwrap'><table class='eostbl'><caption><span class='tno'>Table 3A</span>Canvas width vs the sign of the No-EOS effect on GSM8K-Direct (Tiny-A2D, T=32, n=512 per seed). Spearman ρ = -0.717 over the six points. Semi-AR B=16 commits inside blocks of 16 slots.</caption><thead>
<tr><th>Metric</th><th>L=64</th><th>L=128</th><th>L=256</th></tr>
</thead><tbody>
<tr><td class='rowlab'>Writable content share (1 − EOS)</td><td class='num'>0.51</td><td class='num'>0.72</td><td class='num'>0.88</td></tr>
<tr class='grp'><td colspan='4'>Confidence and flat-floor No-EOS, two seeds each</td></tr>
<tr><td class='rowlab'>Confidence (mean ± sd)</td><td class='num'>20.0 ±0.5</td><td class='num'>30.1 ±0.2</td><td class='num'>11.8 ±0.9</td></tr>
<tr><td class='rowlab'>No-EOS (mean ± sd)</td><td class='num'>30.0 ±2.3</td><td class='num'>26.0 ±0.0</td><td class='num'>7.9 ±1.1</td></tr>
<tr><td class='rowlab'>Δ No-EOS, seed 0</td><td class='num'>+7.2</td><td class='num'>-3.9</td><td class='num'>-2.0</td></tr>
<tr><td class='rowlab'>Δ No-EOS, seed 1</td><td class='num'>+12.9</td><td class='num'>-4.3</td><td class='num'>-5.9</td></tr>
<tr><td class='rowlab'>Semi-AR B=16</td><td class='num'>30.3</td><td class='num'>22.3</td><td class='num'>2.1</td></tr>
</tbody></table></figure>

The 0.6B model here is Tiny-A2D. Table 3A varies canvas width at a fixed budget, two seeds per cell, n=512. At L=64 the intervention gains 7.2 and 12.9 points. At L=128 it loses 3.9 and 4.3. At L=256 it loses 2.0 and 5.9. The writable share moves the other way, from 0.51 to 0.72 to 0.88, and the rank correlation between the two columns is −0.72 over the six points. The mechanism is visible in the same rows. On the narrow canvas the baseline already spends about half its slots on EOS (committed share 0.49 at L=64), so the answer is cut off and blocking the terminator recovers 7 to 13 points. On the wide canvas the baseline stops early far less often (0.12 at L=256) and each step commits $k_t=8$ positions at once; forcing content into that schedule only disturbs it, and the effect turns slightly negative.

{% include figure.liquid loading="eager" path="assets/img/2027-04-30-eos-paradox-unmasking/fig4_phase_and_space.svg" class="img-fluid rounded z-depth-1" caption="(a) Writable share against the sign of the No-EOS effect (two seeds, ρ = −0.72). (b) The 8B direct grid is negative in all nine cells. (c) CoT reaches a large, significant gain at L=512, T=128. (d) The canvas composition of six strategies on direct answers." %}

The same manipulation on the 8B model produces a 3×3 grid that is negative in every cell (Table 3B): from −3.5 at L=64/T=64 to −30.9 at L=256/T=32. There is no budget at which delaying EOS helps a direct answer.

<figure class='tblwrap'><table class='eostbl'><caption><span class='tno'>Table 3B</span>Canvas width × step budget on GSM8K-Direct (LLaDA-8B, n=256). Every cell is negative: wider canvas makes the No-EOS loss larger.</caption><thead>
<tr><th rowspan='2'>Budget</th><th colspan='3'>L=64</th><th colspan='3'>L=128</th><th colspan='3'>L=256</th></tr>
<tr><th>Conf</th><th>No-EOS</th><th>Δ</th><th>Conf</th><th>No-EOS</th><th>Δ</th><th>Conf</th><th>No-EOS</th><th>Δ</th></tr>
</thead><tbody>
<tr><td class='rowlab'>T=16</td><td class='num'>46.5</td><td class='num'>18.0</td><td class='num strong hot'>-28.5<sup class='st'>***</sup></td><td class='num'>39.1</td><td class='num'>11.7</td><td class='num strong hot'>-27.3<sup class='st'>***</sup></td><td class='num'>31.6</td><td class='num'>5.9</td><td class='num strong hot'>-25.8<sup class='st'>***</sup></td></tr>
<tr><td class='rowlab'>T=32</td><td class='num'>50.0</td><td class='num'>39.8</td><td class='num'>-10.2<sup class='st'>**</sup></td><td class='num'>47.7</td><td class='num'>25.8</td><td class='num strong'>-21.9<sup class='st'>***</sup></td><td class='num'>41.4</td><td class='num'>10.5</td><td class='num strong hot'>-30.9<sup class='st'>***</sup></td></tr>
<tr><td class='rowlab'>T=64</td><td class='num'>50.0</td><td class='num'>46.5</td><td class='num'>-3.5</td><td class='num'>49.2</td><td class='num'>41.8</td><td class='num'>-7.4<sup class='st'>*</sup></td><td class='num'>44.1</td><td class='num'>24.2</td><td class='num strong'>-19.9<sup class='st'>***</sup></td></tr>
</tbody></table></figure>

Now widen the canvas on a task that needs it. Table 3C walks GSM8K-CoT from L=128 to L=512. The committed EOS share rises from 2.3% to 78.9% — with a short canvas the model cannot even reach its terminator — and the No-EOS effect crosses zero: +4.7 at L=128/T=32, −0.8 at L=384/T=32, and +21.1 at L=512/T=128, where the canvas finally fits the derivation.

<figure class='tblwrap'><table class='eostbl'><caption><span class='tno'>Table 3C</span>Canvas expansion on GSM8K-CoT (LLaDA-8B). The No-EOS effect only becomes a large, significant gain when canvas and step budget are both large (L=512, T=128); at L=512/T=32 it stays negative.</caption><thead>
<tr><th>Metric</th><th>L=128<br><span class='sub'>T=32</span></th><th>L=256<br><span class='sub'>T=32</span></th><th>L=256<br><span class='sub'>T=64</span></th><th>L=384<br><span class='sub'>T=32</span></th><th>L=384<br><span class='sub'>T=64</span></th><th>L=512<br><span class='sub'>T=32</span></th><th>L=512<br><span class='sub'>T=64</span></th><th>L=512<br><span class='sub'>T=128</span></th></tr>
</thead><tbody>
<tr><td class='rowlab'>n</td><td class='num '>128</td><td class='num '>256</td><td class='num '>256</td><td class='num '>128</td><td class='num '>256</td><td class='num '>128</td><td class='num '>256</td><td class='num '>256</td></tr>
<tr><td class='rowlab'>Committed EOS share (%)</td><td class='num '>2.3</td><td class='num '>13.2</td><td class='num '>10.5</td><td class='num '>50.0</td><td class='num '>48.2</td><td class='num '>74.3</td><td class='num '>78.4</td><td class='num '>78.9</td></tr>
<tr><td class='rowlab'>Confidence acc (%)</td><td class='num '>50.8</td><td class='num '>37.9</td><td class='num '>50.0</td><td class='num '>39.8</td><td class='num '>39.1</td><td class='num '>25.8</td><td class='num '>37.9</td><td class='num '>35.9</td></tr>
<tr><td class='rowlab'>No-EOS acc (%)</td><td class='num '>55.5</td><td class='num '>43.0</td><td class='num '>49.6</td><td class='num '>39.1</td><td class='num '>45.3</td><td class='num '>21.9</td><td class='num '>42.6</td><td class='num '>57.0</td></tr>
<tr><td class='rowlab'>Δ No-EOS</td><td class='num'>+4.7</td><td class='num'>+5.1</td><td class='num'>-0.4</td><td class='num'>-0.8</td><td class='num'>+6.2</td><td class='num'>-3.9</td><td class='num'>+4.7</td><td class='num strong'>+21.1<sup class='st'>***</sup></td></tr>
</tbody></table></figure>

<figure class='tblwrap'><table class='eostbl'><caption><span class='tno'>Table 3D</span>Writable space and a mutually exclusive error split (Acc + A + B + C = 100) for LLaDA-8B at n=256. Content length is what A alone cannot show.</caption><thead>
<tr><th>Strategy</th><th>Acc</th><th>Content tokens</th><th>Canvas share</th><th>A trunc</th><th>B runaway</th><th>A+B</th><th>C wrong</th></tr>
</thead><tbody>
<tr class='grp'><td colspan='8'>GSM8K-Direct (128,32)</td></tr>
<tr><td class='rowlab'>Confidence</td><td class='num'>47.7</td><td class='num'>12.0</td><td class='num'>9.4%</td><td class='num'>0.8</td><td class='num'>0.8</td><td class='num '>1.6</td><td class='num'>50.8</td></tr>
<tr><td class='rowlab'>CGE (τ = 0.50)</td><td class='num'>46.9</td><td class='num'>23.8</td><td class='num'>18.6%</td><td class='num'>0.8</td><td class='num'>1.2</td><td class='num '>2.0</td><td class='num'>51.2</td></tr>
<tr><td class='rowlab'>CGE (τ = 0.00)</td><td class='num'>33.6</td><td class='num'>73.1</td><td class='num'>57.1%</td><td class='num'>5.1</td><td class='num'>14.8</td><td class='num neg'>19.9</td><td class='num'>46.5</td></tr>
<tr><td class='rowlab'>No-EOS (flat)</td><td class='num'>25.8</td><td class='num'>57.6</td><td class='num'>45.0%</td><td class='num'>14.8</td><td class='num'>9.0</td><td class='num neg'>23.8</td><td class='num'>50.4</td></tr>
<tr><td class='rowlab'>Logit-Masking</td><td class='num'>41.8</td><td class='num'>128.0</td><td class='num'>100.0%</td><td class='num'>0.0</td><td class='num'>28.5</td><td class='num neg'>28.5</td><td class='num'>29.7</td></tr>
<tr><td class='rowlab'>Zero-Values (frozen)</td><td class='num'>14.1</td><td class='num'>108.8</td><td class='num'>85.0%</td><td class='num'>1.6</td><td class='num'>29.7</td><td class='num neg'>31.2</td><td class='num'>54.7</td></tr>
<tr class='grp'><td colspan='8'>Countdown (128,64)</td></tr>
<tr><td class='rowlab'>Confidence</td><td class='num'>28.1</td><td class='num'>12.0</td><td class='num'>9.4%</td><td class='num'>0.0</td><td class='num'>0.0</td><td class='num '>0.0</td><td class='num'>71.9</td></tr>
<tr><td class='rowlab'>Entropy</td><td class='num'>3.5</td><td class='num'>9.2</td><td class='num'>7.2%</td><td class='num'>11.7</td><td class='num'>0.0</td><td class='num neg'>11.7</td><td class='num'>84.8</td></tr>
<tr><td class='rowlab'>No-EOS (flat)</td><td class='num'>52.3</td><td class='num'>23.0</td><td class='num'>18.0%</td><td class='num'>0.0</td><td class='num'>0.0</td><td class='num '>0.0</td><td class='num'>47.7</td></tr>
<tr><td class='rowlab'>Logit-Masking</td><td class='num'>38.3</td><td class='num'>128.0</td><td class='num'>100.0%</td><td class='num'>0.0</td><td class='num'>5.5</td><td class='num '>5.5</td><td class='num'>56.2</td></tr>
<tr><td class='rowlab'>Zero-Values (frozen)</td><td class='num'>5.5</td><td class='num'>110.8</td><td class='num'>86.6%</td><td class='num'>0.8</td><td class='num'>39.5</td><td class='num neg'>40.2</td><td class='num'>54.3</td></tr>
<tr class='grp'><td colspan='8'>GSM8K-CoT (512,128)</td></tr>
<tr><td class='rowlab'>Confidence</td><td class='num'>35.9</td><td class='num'>108.1</td><td class='num'>21.1%</td><td class='num'>6.6</td><td class='num'>0.0</td><td class='num '>6.6</td><td class='num'>57.4</td></tr>
<tr><td class='rowlab'>CGE (τ = 0.50)</td><td class='num'>59.0</td><td class='num'>310.8</td><td class='num'>60.7%</td><td class='num'>2.0</td><td class='num'>0.4</td><td class='num '>2.3</td><td class='num'>38.7</td></tr>
<tr><td class='rowlab'>CGE (τ = 0.00)</td><td class='num'>59.0</td><td class='num'>372.8</td><td class='num'>72.8%</td><td class='num'>0.4</td><td class='num'>1.2</td><td class='num '>1.6</td><td class='num'>39.5</td></tr>
<tr><td class='rowlab'>No-EOS (flat)</td><td class='num'>57.0</td><td class='num'>374.8</td><td class='num'>73.2%</td><td class='num'>0.0</td><td class='num'>0.0</td><td class='num '>0.0</td><td class='num'>43.0</td></tr>
<tr><td class='rowlab'>Logit-Masking</td><td class='num'>41.8</td><td class='num'>512.0</td><td class='num'>100.0%</td><td class='num'>0.4</td><td class='num'>0.0</td><td class='num '>0.4</td><td class='num'>57.8</td></tr>
<tr><td class='rowlab'>UNCODE-Strong</td><td class='num'>63.3</td><td class='num'>270.7</td><td class='num'>52.9%</td><td class='num'>2.3</td><td class='num'>0.0</td><td class='num '>2.3</td><td class='num'>34.4</td></tr>
</tbody></table></figure>

Table 3D says what "writable space" means in tokens. Under confidence, GSM8K-Direct writes 12.0 content tokens — 9.4% of a 128-slot canvas — and stops. Countdown writes 12.0 as well. CoT writes 108.1 of 512. Delaying EOS leaves Direct at 57.6 tokens with 23.8% of samples now failing through truncation or repetition (A+B rising from 1.6% to 23.8%), and lifts CoT to 374.8 tokens with A+B at zero. The intervention does not make the model smarter; it changes how much of the canvas is available for content, and whether the answer survives that space.



Figure 4 collects the evidence: (a) the sign of the No-EOS effect against writable share, (b) the 8B direct grid, (c) the CoT expansion, and (d) how much of each canvas six strategies fill with content. On direct answers the same model stops after twelve tokens; on CoT with a 512-slot canvas it writes 108 tokens under confidence and 375 once the terminator is delayed.

<figure class='tblwrap'><table class='eostbl'><caption><span class='tno'>Table 4</span>Closed-suffix control (HumanEval infill, LLaDA-8B, n=164). A real code suffix sits to the right of the span, so EOS never competes for the slot.</caption><thead>
<tr><th rowspan='2'>Strategy</th><th colspan='2'>L=64, T=32</th><th colspan='2'>L=128, T=32</th><th colspan='2'>L=64, T=64</th></tr>
<tr><th>Acc</th><th>Δ</th><th>Acc</th><th>Δ</th><th>Acc</th><th>Δ</th></tr>
</thead><tbody>
<tr class='grp'><td colspan='7'>Ordering baselines</td></tr>
<tr><td class='rowlab'>Confidence</td><td class='num'>21.3</td><td class='num'>—</td><td class='num'>18.3</td><td class='num'>—</td><td class='num'>29.9</td><td class='num'>—</td></tr>
<tr><td class='rowlab'>Entropy</td><td class='num'>23.8</td><td class='num'>+2.4</td><td class='num'>16.5</td><td class='num'>-1.8</td><td class='num'>28.7</td><td class='num'>-1.2</td></tr>
<tr><td class='rowlab'>Margin</td><td class='num'>22.6</td><td class='num'>+1.2</td><td class='num'>19.5</td><td class='num'>+1.2</td><td class='num'>25.0</td><td class='num'>-4.9</td></tr>
<tr><td class='rowlab'>Left-to-Right</td><td class='num'>16.5</td><td class='num'>-4.9</td><td class='num'>6.1</td><td class='num'>-12.2<sup class='st'>***</sup></td><td class='num'>27.4</td><td class='num'>-2.4</td></tr>
<tr><td class='rowlab'>Semi-AR B=16</td><td class='num'>17.1</td><td class='num'>-4.3</td><td class='num'>13.4</td><td class='num'>-4.9</td><td class='num'>25.0</td><td class='num'>-4.9</td></tr>
<tr><td class='rowlab'>Random</td><td class='num'>17.7</td><td class='num'>-3.7</td><td class='num'>14.0</td><td class='num'>-4.3</td><td class='num'>17.1</td><td class='num'>-12.8<sup class='st'>**</sup></td></tr>
<tr class='grp'><td colspan='7'>EOS tail surgery</td></tr>
<tr><td class='rowlab'>Drop EOS Keys</td><td class='num'>21.3</td><td class='num'>0.0</td><td class='num'>18.3</td><td class='num'>0.0</td><td class='num'>29.9</td><td class='num'>0.0</td></tr>
<tr><td class='rowlab'>Zero EOS Values</td><td class='num'>20.7</td><td class='num'>-0.6</td><td class='num'>17.1</td><td class='num'>-1.2</td><td class='num'>29.9</td><td class='num'>0.0</td></tr>
<tr><td class='rowlab'>Mask EOS Identity</td><td class='num'>20.1</td><td class='num'>-1.2</td><td class='num'>17.1</td><td class='num'>-1.2</td><td class='num'>28.7</td><td class='num'>-1.2</td></tr>
</tbody></table></figure>

The closed-suffix control is the cleanest test in the post. In HumanEval infilling <d-cite key="chen2021humaneval,bavarian2022fim"></d-cite> the canvas is three segments: prefix, a masked span of length L, and a real code suffix. The right-hand boundary is no longer a terminator the model must invent; it is text that already exists. Table 4 shows what happens to the three EOS surgeries: 0.0, −0.6, −1.2 on L=64/T=32, and flat across the other two configurations. There is nothing to fight, so nothing changes. Meanwhile the ordering baselines still move: left-to-right costs 12.2 points (p < .001) and a fixed random order costs 12.8 (p < .01). The commit order matters even when the terminator is irrelevant. What moves the number is which slot comes next, not which tensor stays visible, and Section 4 makes that distinction explicit.



<iframe src="{{ '/assets/html/2027-04-30-eos-paradox-unmasking/denoising_duel.html' | relative_url }}"
        title="Commit-order duel" style="width:100%;height:540px;border:1px solid #111"></iframe>

The widget above plays the recorded commit orders for four Countdown questions under three arms. Each square is a canvas position; its shade is the step at which the model committed it. The confidence row fills the head and then the tail; the No-EOS row keeps writing. Nothing is re-simulated — these are the arrays the sampler wrote.

## 4. Dissecting the Tail: Keys, Values, and the Online Cascade

A committed EOS can affect a later step in two ways. It can change the read-out directly, by entering attention as a key and a value, or it can change the trajectory, by occupying a slot that content would otherwise have taken. To separate them we run three surgeries and two execution modes.

EOS tokens are not inert: recent work shows their hidden states can carry computation <d-cite key="breckner2026eos"></d-cite>. That is a different question from ours — we ask which slot is committed first, not what a committed terminator computes — but it is the reason we separate read-out from scheduling below. The three surgeries are orthogonal by construction. *Drop-EOS-Keys* removes committed special positions from the key set. *Zero-EOS-Values* keeps the column and the softmax denominator but sets its value vector to zero, so attention still lands there and finds nothing. *Mask-EOS-Identity* leaves attention untouched and instead replaces committed special tokens in the input with `[MASK]`, so the visible sequence length is preserved but the model no longer sees what it wrote.

The two modes are what make the decomposition possible. In *online* mode the intervention runs as usual. In *frozen-order replay* we lock the commit order recorded by the confidence baseline and change only the read-out: at each step the same positions are committed as the baseline, but the tokens written into them are the greedy predictions of the forward pass under the active surgery. The difference between the two modes is the cascade.

$$
D_t^{(m)}=\frac{1}{|\mathcal{U}_t|}\sum_{i\in\mathcal{U}_t} D_{\mathrm{KL}}\!\left(p_t^{(0)}(\cdot\mid x_t)\,\|\,p_t^{(m)}(\cdot\mid x_t)\right),
$$

where $\mathcal{U}_t$ is the set of positions still masked at step $t$, $x_t$ the canvas state at that step (committed tokens plus remaining masks), $p_t^{(0)}$ the undisturbed forward distribution, and $p_t^{(m)}$ the distribution after perturbation $m\in\{\text{drop},\text{zero},\text{mask}\}$.

<figure class='tblwrap'><table class='eostbl'><caption><span class='tno'>Table 5A</span>Online rollout vs frozen-order replay (LLaDA-8B, n=256). Frozen replay locks the baseline commit order and changes only the read-out, so the gap between the two Δ columns is the scheduling cascade.</caption><thead>
<tr><th rowspan='2'>Surgery</th><th colspan='4'>Direct (128,32)</th><th colspan='4'>Countdown (128,64)</th></tr>
<tr><th>Online</th><th>Δ</th><th>Frozen</th><th>Δ</th><th>Online</th><th>Δ</th><th>Frozen</th><th>Δ</th></tr>
</thead><tbody>
<tr><td class='rowlab'>Confidence (reference)</td><td class='num'>47.7</td><td class='num'>—</td><td class='num'>47.7</td><td class='num'>—</td><td class='num'>28.1</td><td class='num'>—</td><td class='num'>28.1</td><td class='num'>—</td></tr>
<tr><td class='rowlab'>Drop-EOS-Keys</td><td class='num'>39.5</td><td class='num'>-8.2<sup class='st'>**</sup></td><td class='num'>29.3</td><td class='num strong'>-18.4<sup class='st'>***</sup></td><td class='num'>2.0</td><td class='num strong hot'>-26.2<sup class='st'>***</sup></td><td class='num'>0.0</td><td class='num strong hot'>-28.1<sup class='st'>***</sup></td></tr>
<tr><td class='rowlab'>Zero-EOS-Values</td><td class='num'>18.8</td><td class='num strong hot'>-28.9<sup class='st'>***</sup></td><td class='num'>14.1</td><td class='num strong hot'>-33.6<sup class='st'>***</sup></td><td class='num'>5.9</td><td class='num strong'>-22.3<sup class='st'>***</sup></td><td class='num'>5.5</td><td class='num strong'>-22.7<sup class='st'>***</sup></td></tr>
<tr><td class='rowlab'>Mask-EOS-Identity</td><td class='num'>19.1</td><td class='num strong hot'>-28.5<sup class='st'>***</sup></td><td class='num'>24.2</td><td class='num strong'>-23.4<sup class='st'>***</sup></td><td class='num'>49.2</td><td class='num strong'>+21.1<sup class='st'>***</sup></td><td class='num'>25.4</td><td class='num'>-2.7</td></tr>
</tbody></table></figure>

Table 5A is the result. On Countdown, Mask-EOS-Identity gains 21.1 points online and loses 2.7 when the order is frozen (p = .51). The cascade accounts for +23.8 points: frozen, the same arm loses 2.7; online, it gains 21.1. On Direct the same arm loses 28.5 online and 23.4 frozen, and there the damage is truncation rather than repetition: replacing committed terminators with `[MASK]` in the input leaves the commit bookkeeping untouched but changes what the remaining answer slots read, which pushes the truncation share to 18.4% online and 13.7% frozen and cuts the twelve-token answer short.

<figure class='tblwrap'><table class='eostbl'><caption><span class='tno'>Table 5A′</span>Scheduling cascade, isolated: how many points of the online effect disappear when the trajectory cannot react.</caption><thead>
<tr><th>Task</th><th>Surgery</th><th>Scheduling contribution (pp)</th></tr>
</thead><tbody>
<tr><td class='rowlab'>Direct (128,32)</td><td>Drop-EOS-Keys</td><td class='num'>+10.2</td></tr>
<tr><td class='rowlab'>Direct (128,32)</td><td>Zero-EOS-Values</td><td class='num'>+4.7</td></tr>
<tr><td class='rowlab'>Direct (128,32)</td><td>Mask-EOS-Identity</td><td class='num'>-5.1</td></tr>
<tr><td class='rowlab'>Countdown (128,64)</td><td>Drop-EOS-Keys</td><td class='num'>+1.9</td></tr>
<tr><td class='rowlab'>Countdown (128,64)</td><td>Zero-EOS-Values</td><td class='num'>+0.4</td></tr>
<tr><td class='rowlab'>Countdown (128,64)</td><td>Mask-EOS-Identity</td><td class='num strong'>+23.8</td></tr>
</tbody></table></figure>

Table 5A′ isolates the cascade per cell. Two rows show large positive cascades: Countdown's mask arm (+23.8, turning a frozen drop into an online gain) and Direct's drop arm (+10.2, where online scheduling softens a frozen −18.4 to −8.2). Direct's mask arm (−5.1) is the only cell where freezing helps. The remaining three rows (+4.7, +1.9, +0.4) sit within ±5 points, the same order as the paired noise on 256 questions.

<figure class='tblwrap'><table class='eostbl'><caption><span class='tno'>Table 5B</span>All six frozen-order replays (n=256). Read-out damage is negative everywhere except one non-significant cell; the large online gains do not survive.</caption><thead>
<tr><th>Frozen surgery</th><th>LLaDA<br>Direct (128,32)</th><th>LLaDA<br>CD (128,32)</th><th>LLaDA<br>CD (128,64)</th><th>LLaDA<br>CoT (512,128)</th><th>Tiny-A2D<br>Direct (128,32)</th><th>Tiny-A2D<br>CD (128,32)</th></tr>
</thead><tbody>
<tr><td class='rowlab'>Baseline Confidence acc</td><td class='num'>47.7</td><td class='num'>28.9</td><td class='num'>28.1</td><td class='num'>35.9</td><td class='num'>28.5</td><td class='num'>7.4</td></tr>
<tr><td class='rowlab'>Drop EOS Keys</td><td class='num strong'>-18.4<sup class='st'>***</sup></td><td class='num strong hot'>-28.1<sup class='st'>***</sup></td><td class='num strong hot'>-28.1<sup class='st'>***</sup></td><td class='num strong'>-22.7<sup class='st'>***</sup></td><td class='num'>-4.7</td><td class='num'>+1.2</td></tr>
<tr><td class='rowlab'>Zero EOS Values</td><td class='num strong hot'>-33.6<sup class='st'>***</sup></td><td class='num strong'>-21.1<sup class='st'>***</sup></td><td class='num strong'>-22.7<sup class='st'>***</sup></td><td class='num strong hot'>-28.9<sup class='st'>***</sup></td><td class='num strong'>-16.4<sup class='st'>***</sup></td><td class='num'>-3.5</td></tr>
<tr><td class='rowlab'>Mask EOS Identity</td><td class='num strong'>-23.4<sup class='st'>***</sup></td><td class='num'>-1.6</td><td class='num'>-2.7</td><td class='num strong hot'>-25.8<sup class='st'>***</sup></td><td class='num'>-14.1<sup class='st'>***</sup></td><td class='num'>-4.7<sup class='st'>*</sup></td></tr>
</tbody></table></figure>

Across all six frozen replays, 17 of 18 cells are negative (Table 5B). The exception, +1.2 on the 0.6B Countdown drop arm, does not reach significance (p = .25). The read-out never produces the gain. Whatever the online tables show, it is produced by the trajectory reacting to its own commits.

<figure class='tblwrap'><table class='eostbl'><caption><span class='tno'>Table 5C</span>Step-wise distribution shift under three tail perturbations. Zeroing the value vectors moves the distribution far more than dropping the keys.</caption><thead>
<tr><th>Model</th><th>Task</th><th>Position×step pairs</th><th>KL drop</th><th>KL zero</th><th>KL mask</th><th>zero / drop</th><th>Top-1 kept (zero)</th></tr>
</thead><tbody>
<tr><td class='rowlab'>LLaDA-8B</td><td>Countdown</td><td class='num'>496</td><td class='num'>0.1407</td><td class='num strong'>1.4642</td><td class='num'>0.3520</td><td class='num'>10.4×</td><td class='num'>0.708</td></tr>
<tr><td class='rowlab'>LLaDA-8B</td><td>GSM8K-CoT</td><td class='num'>762</td><td class='num'>0.2050</td><td class='num strong'>0.7966</td><td class='num'>0.7034</td><td class='num'>3.9×</td><td class='num'>0.624</td></tr>
<tr><td class='rowlab'>LLaDA-8B</td><td>GSM8K-Direct</td><td class='num'>496</td><td class='num'>0.1319</td><td class='num strong'>0.8907</td><td class='num'>0.7821</td><td class='num'>6.8×</td><td class='num'>0.877</td></tr>
<tr><td class='rowlab'>Tiny-A2D</td><td>Countdown</td><td class='num'>720</td><td class='num'>0.0628</td><td class='num strong'>0.3059</td><td class='num'>0.2491</td><td class='num'>4.9×</td><td class='num'>0.661</td></tr>
<tr><td class='rowlab'>Tiny-A2D</td><td>GSM8K-CoT</td><td class='num'>1512</td><td class='num'>0.0214</td><td class='num strong'>0.5112</td><td class='num'>0.2674</td><td class='num'>23.9×</td><td class='num'>0.423</td></tr>
<tr><td class='rowlab'>Tiny-A2D</td><td>GSM8K-Direct</td><td class='num'>720</td><td class='num'>0.0692</td><td class='num strong'>0.2857</td><td class='num'>0.6758</td><td class='num'>4.1×</td><td class='num'>0.680</td></tr>
</tbody></table></figure>

Table 5C explains why the surgeries are not interchangeable. Zeroing values moves the distribution 3.9 to 23.9 times more than dropping keys, in KL, on the same steps and positions. Keeping the denominator while emptying the numerator is a stronger perturbation than removing the column and letting attention renormalise. The top-1 prediction survives on 42% to 88% of positions, which is why the effect is invisible in accuracy on some cells and catastrophic on others.

{% include figure.liquid loading="eager" path="assets/img/2027-04-30-eos-paradox-unmasking/fig5_causal_surgery.svg" class="img-fluid rounded z-depth-1" caption="(a) Online (filled) versus frozen-order (open) deltas. (b) All six frozen replays. (c) Step-wise KL trajectories for the drop and mask probes; aggregate zero-value KL ratios are annotated from Table 5C. (d) Same backbone, two training objectives." %}

The same table carries a negative result worth stating plainly: KL does not predict accuracy damage. On Countdown the zero surgery has 10.4× the KL of the drop surgery and *smaller* accuracy damage (−22.3 versus −26.2). On Direct the ordering reverses (−28.9 versus −8.2). A larger distribution shift is not a larger error; it depends on whether the shift lands on the slots that decide the answer.

<figure class='tblwrap'><table class='eostbl'><caption><span class='tno'>Table 5D</span>Same 0.6B backbone, two training targets on arith_hard, a synthetic multi-step arithmetic benchmark (L=24, T=8, n=256). Prefill-25% writes EOS into the last quarter of the canvas before decoding starts. The tail-attention dependence comes from the full-canvas objective, not from scale.</caption><thead>
<tr><th rowspan='2'>Strategy</th><th colspan='2'>Tiny-A2D MDLM (full canvas)</th><th colspan='2'>Tiny-BD3LM block diffusion</th></tr>
<tr><th>Acc</th><th>Δ</th><th>Acc</th><th>Δ</th></tr>
</thead><tbody>
<tr><td class='rowlab'>Confidence</td><td class='num'>44.5</td><td class='num'>—</td><td class='num'>63.7</td><td class='num'>—</td></tr>
<tr><td class='rowlab'>Entropy</td><td class='num'>44.1</td><td class='num'>-0.4</td><td class='num'>57.8</td><td class='num'>-5.9<sup class='st'>**</sup></td></tr>
<tr><td class='rowlab'>No-EOS (flat)</td><td class='num'>41.0</td><td class='num'>-3.5</td><td class='num'>54.3</td><td class='num'>-9.4<sup class='st'>***</sup></td></tr>
<tr><td class='rowlab'>Drop EOS Keys</td><td class='num'>29.3</td><td class='num strong'>-15.2<sup class='st'>***</sup></td><td class='num'>61.7</td><td class='num'>-2.0</td></tr>
<tr><td class='rowlab'>Prefill-25% EOS</td><td class='num'>34.8</td><td class='num'>-9.8<sup class='st'>**</sup></td><td class='num'>58.6</td><td class='num'>-5.1<sup class='st'>*</sup></td></tr>
</tbody></table></figure>

Table 5D closes the mechanism question with a same-backbone ablation. Tiny-A2D and Tiny-BD3LM share a 0.6B parameter budget but train on different objectives: full-canvas MDLM versus block diffusion. On arith_hard at T=8, dropping EOS keys costs the full-canvas model 15.2 points (p < .001) and the block model 2.0 (n.s.). The tail dependence is a property of the training objective, not of scale.

## 5. A Methodological Warning: Three Implementations of Ban EOS

Here is a trap we fell into, and a number that should stop others from falling into it. "Ban EOS" is not one intervention.

*Flat-Floor* assigns every special position the same constant score (−10³ in our runs). Ties are broken by canvas index, so EOS moves left and truncates. *Order-Preserving* lifts content positions above the special pool while keeping the specials ordered among themselves; EOS is delayed but still reachable. *Logit-Masking* sets the special logits to −∞, so the model cannot emit a terminator at all and writes until the canvas is full.

<figure class='tblwrap'><table class='eostbl'><caption><span class='tno'>Table 6</span>Three implementations of the same instruction on LLaDA-8B (n=256). The ranking reverses between short answers and long reasoning.</caption><thead>
<tr><th rowspan='2'>Implementation</th><th colspan='2'>Direct (128,32)</th><th colspan='2'>Countdown (128,64)</th><th colspan='2'>CoT (512,128)</th></tr>
<tr><th>Acc</th><th>Δ</th><th>Acc</th><th>Δ</th><th>Acc</th><th>Δ</th></tr>
</thead><tbody>
<tr><td class='rowlab'>Flat-Floor</td><td class='num'>25.8</td><td class='num strong'>-21.9<sup class='st'>***</sup></td><td class='num'>52.3</td><td class='num strong'>+24.2<sup class='st'>***</sup></td><td class='num'>57.0</td><td class='num strong'>+21.1<sup class='st'>***</sup></td></tr>
<tr><td class='rowlab'>Order-Preserving</td><td class='num'>33.6</td><td class='num'>-14.1<sup class='st'>***</sup></td><td class='num'>52.7</td><td class='num strong'>+24.6<sup class='st'>***</sup></td><td class='num'>59.0</td><td class='num strong'>+23.0<sup class='st'>***</sup></td></tr>
<tr><td class='rowlab'>Logit-Masking</td><td class='num'>41.8</td><td class='num'>-5.9</td><td class='num'>38.3</td><td class='num'>+10.2<sup class='st'>**</sup></td><td class='num'>41.8</td><td class='num'>+5.9</td></tr>
<tr class='grp'><td class='rowlab'>Spread across implementations</td><td class='num' colspan='2'>16.0 pp</td><td class='num' colspan='2'>14.4 pp</td><td class='num' colspan='2'>17.2 pp</td></tr>
</tbody></table></figure>

Table 6 runs all three on the same three tasks at n=256. On Direct the accuracies are 25.8, 33.6 and 41.8 — a 16.0-point spread, ordered from worst to best. On Countdown the order inverts: 52.3, 52.7 and 38.3. On CoT the best implementation is again order-preserving at 59.0, with flat-floor at 57.0 and logit-masking at 41.8; the spread is 17.2 points. The logit-masking arm is not significant on Direct (−5.9, p = .11) or CoT (+5.9, p = .10), and 14.0 to 14.4 points below the other two on Countdown.

{% include figure.liquid loading="eager" path="assets/img/2027-04-30-eos-paradox-unmasking/fig6_three_ban_eos.svg" class="img-fluid rounded z-depth-1" caption="(a) What each implementation does to a 20-slot canvas. (b) The ranking reverses between short and long tasks. (c) Error composition on direct answers." %}

Figure 6 shows the mechanism behind the reversal. Flat-floor truncates because ties resolve by index, so the terminator creeps left into the answer. Logit-masking cannot stop, so on a task where a stop is legitimate it wastes the canvas and on a task where the canvas is too short it overflows. Order-preserving sits in between and wins the long-reasoning case.



The practical rule is short. Any claim of the form "banning EOS helps" must name the implementation, the canvas and the task. Our three implementations share a name, a code path and a paper phrase, and they differ by up to 17 points on the same data.

## 6. Answering the Question: Content-Gated EOS and Practical Guidance

If the effect comes from *when the terminator becomes eligible*, the natural control is a single scalar on that eligibility. We use a two-tier score:

$$
s_{\text{CGE}}(i;\tau)=p_1(i)+M\cdot\mathbb{1}\!\left[\hat{y}_i\notin\mathcal{S}_{\text{spec}}\ \wedge\ p_1(i)\ge\tau\right],
$$

where $\hat{y}_i=\arg\max_v p_i(v)$ is the greedy prediction at position $i$, $\mathcal{S}_{\text{spec}}$ the set of special and padding token ids, $\tau\in[0,\infty)$ a content-confidence threshold, $\mathbb{1}[\cdot]$ the indicator, and $M=2$ a constant large enough to place promoted content strictly ahead of the remaining pool. At $\tau=0$ the gate promotes all content and reproduces order-preserving deferral; for $\tau>1$ no position is promoted and the rule is exactly confidence. It is a parameterised family, not a new model: no training, no external token-frequency table, no change to the sampler beyond one line.

<figure class='tblwrap'><table class='eostbl'><caption><span class='tno'>Table 7</span>CGE accuracy across seven thresholds plus the un-gated confidence baseline. n=256 except HumanEval (n=164). The optimum moves with the task. Blank cells in the CoT column were swept only at n=128 and are left empty rather than mixed in.</caption><thead>
<tr><th>τ</th><th>LLaDA<br>Direct (128,32)</th><th>LLaDA<br>CD (128,32)</th><th>LLaDA<br>CD (128,64)</th><th>LLaDA<br>CoT (512,128, n=256)</th><th>LLaDA<br>HumanEval (64,32)</th><th>Tiny-A2D<br>Direct (128,32)</th><th>Tiny-A2D<br>CoT (512,128)</th></tr>
</thead><tbody>
<tr><td class='rowlab'>Confidence (τ &gt; 1)</td><td class='num'>47.7</td><td class='num'>28.9</td><td class='num'>28.1</td><td class='num'>35.9</td><td class='num'>21.3</td><td class='num'>28.5</td><td class='num'>18.4</td></tr>
<tr><td class='rowlab'>0.00</td><td class='num'>33.6</td><td class='num'>44.5</td><td class='num'>52.7</td><td class='num'>59.0</td><td class='num'>20.1</td><td class='num'>20.7</td><td class='num'>9.4</td></tr>
<tr><td class='rowlab'>0.15</td><td class='num'>36.3</td><td class='num'>44.5</td><td class='num'>52.7</td><td class='num na'></td><td class='num'>20.1</td><td class='num'>21.5</td><td class='num'>10.5</td></tr>
<tr><td class='rowlab'>0.25</td><td class='num'>41.0</td><td class='num'>44.5</td><td class='num'>52.7</td><td class='num na'></td><td class='num'>20.1</td><td class='num'>21.5</td><td class='num'>11.3</td></tr>
<tr><td class='rowlab'>0.35</td><td class='num'>45.7</td><td class='num'>44.9</td><td class='num'>52.7</td><td class='num'>60.5</td><td class='num'>19.5</td><td class='num'>26.6</td><td class='num'>13.7</td></tr>
<tr><td class='rowlab'>0.50</td><td class='num'>46.9</td><td class='num'>47.3</td><td class='num'>54.3</td><td class='num'>59.0</td><td class='num'>20.1</td><td class='num'>27.3</td><td class='num'>20.3</td></tr>
<tr><td class='rowlab'>0.65</td><td class='num'>45.3</td><td class='num'>49.6</td><td class='num'>53.1</td><td class='num'>40.2</td><td class='num'>20.7</td><td class='num'>30.1</td><td class='num'>19.9</td></tr>
<tr><td class='rowlab'>0.80</td><td class='num'>47.3</td><td class='num'>44.1</td><td class='num'>44.1</td><td class='num na'></td><td class='num'>20.7</td><td class='num'>28.9</td><td class='num'>18.4</td></tr>
</tbody></table></figure>

Table 7 sweeps seven thresholds on seven grids, plus the un-gated baseline. The optimum moves: 0.50 on Countdown T=64 (54.3, +26.2), 0.65 on Countdown T=32 (49.6, +20.7), 0.35 on CoT (60.5, +24.6), and no interior optimum at all on Direct, where the curve is flat from 0.35 to 0.80. The CoT column is the sharpest: 60.5 at τ=0.35, 59.0 at 0.50, and 40.2 at 0.65. The transition is abrupt rather than gradual. Once a moderately confident terminator is allowed to compete, the model takes it.

<figure class='tblwrap'><table class='eostbl'><caption><span class='tno'>Table 8</span>Head-to-head at equal NFE, same grid settings as Table 7 (n=256 except HumanEval, n=164). CGE(0.50) never loses significantly; Remask-P2 wins only where a closed suffix already blocks EOS.</caption><thead>
<tr><th rowspan='2'>Equal-NFE strategy</th><th colspan='2'>LLaDA<br>Direct</th><th colspan='2'>LLaDA<br>CD64</th><th colspan='2'>LLaDA<br>CoT</th><th colspan='2'>LLaDA<br>HumanEval</th><th colspan='2'>Tiny-A2D<br>Direct</th></tr>
<tr><th>Acc</th><th>Δ</th><th>Acc</th><th>Δ</th><th>Acc</th><th>Δ</th><th>Acc</th><th>Δ</th><th>Acc</th><th>Δ</th></tr>
</thead><tbody>
<tr><td class='rowlab'>Confidence</td><td class='num'>47.7</td><td class='num'>—</td><td class='num'>28.1</td><td class='num'>—</td><td class='num'>35.9</td><td class='num'>—</td><td class='num'>21.3</td><td class='num'>—</td><td class='num'>28.5</td><td class='num'>—</td></tr>
<tr><td class='rowlab'>CGE (τ = 0.00)</td><td class='num'>33.6</td><td class='num'>-14.1<sup class='st'>***</sup></td><td class='num'>52.7</td><td class='num strong'>+24.6<sup class='st'>***</sup></td><td class='num'>59.0</td><td class='num strong'>+23.0<sup class='st'>***</sup></td><td class='num'>20.1</td><td class='num'>-1.2</td><td class='num'>20.7</td><td class='num'>-7.8</td></tr>
<tr><td class='rowlab'>CGE (τ = 0.50)</td><td class='num'>46.9</td><td class='num'>-0.8</td><td class='num'>54.3</td><td class='num strong'>+26.2<sup class='st'>***</sup></td><td class='num'>59.0</td><td class='num strong'>+23.0<sup class='st'>***</sup></td><td class='num'>20.1</td><td class='num'>-1.2</td><td class='num'>27.3</td><td class='num'>-1.2</td></tr>
<tr><td class='rowlab'>UNCODE-Strong</td><td class='num'>43.0</td><td class='num'>-4.7</td><td class='num'>55.9</td><td class='num strong'>+27.7<sup class='st'>***</sup></td><td class='num'>63.3</td><td class='num strong'>+27.3<sup class='st'>***</sup></td><td class='num'>23.2</td><td class='num'>+1.8</td><td class='num'>26.6</td><td class='num'>-2.0</td></tr>
<tr><td class='rowlab'>Remask-P2</td><td class='num'>42.6</td><td class='num'>-5.1<sup class='st'>*</sup></td><td class='num'>24.6</td><td class='num'>-3.5</td><td class='num'>38.7</td><td class='num'>+2.7</td><td class='num'>26.2</td><td class='num'>+4.9</td><td class='num'>25.8</td><td class='num'>-2.7</td></tr>
</tbody></table></figure>

Table 8 is the head-to-head at equal NFE. CGE(0.50) never loses significantly: −0.8 on Direct (p = .88), +26.2 on Countdown, +23.0 on CoT, −1.2 on HumanEval (p = .50), −1.2 on the 0.6B Direct grid (p = .85). UNCODE-Strong <d-cite key="huang2026uncode"></d-cite> is stronger on CoT (63.3, +27.3) but pays 4.7 points on Direct. Remask-P2 <d-cite key="peng2025p2,wang2025remdm"></d-cite> — an inference-time remasking scheme rather than a gate — recovers only 2.7 on CoT and is the best arm on HumanEval (+4.9, p = .17), which is the one place where an already-closed suffix makes a post-hoc fix cheap.

{% include figure.liquid loading="eager" path="assets/img/2027-04-30-eos-paradox-unmasking/fig7_cge_and_benchmark.svg" class="img-fluid rounded z-depth-1" caption="(a) Seven thresholds plus the un-gated baseline on four 8B grids; dashed lines mark grids measured at a subset of τ. (b) The 0.6B mirror. (c) Content length and format collapse against τ. (d) Head-to-head at equal NFE." %}

Figure 7 collects the evidence: the four 8B curves, the 0.6B mirror, the content-length knee on Direct, and the cross-method comparison. The gate adds no capability; it prevents the sampler from spending budget on a token that ends the answer.

<iframe src="{{ '/assets/html/2027-04-30-eos-paradox-unmasking/tau_surgery_explorer.html' | relative_url }}"
        title="CGE gate explorer" style="width:100%;height:590px;border:1px solid #111"></iframe>

The second widget lets you move τ and watch four grids respond, then switch between online and frozen execution for the three surgeries. Every number in it is a table cell from this post; nothing is interpolated. Where a grid was measured at only four of the seven thresholds, the curve is drawn through the measured points and the missing ones are left empty.

### What to do if you are deploying one of these models

1. **Do not ship confidence sorting by default on planning tasks.** On Countdown it loses to a single fixed random order at every budget, by 5.5 points at T=16 (not significant) and 15 to 16 points at T=32 and T=64 (p < .001).
2. **Gate the terminator by content confidence, not by position.** A threshold of 0.50 on $p_1$ of a *content* token keeps the large Countdown and CoT gains (+18.4 to +26.2 on LLaDA-8B) while costing at most 1.2 points, and never losing significantly, across all seven grids on both models in Table 7.
3. **Name your implementation.** If your baseline "bans EOS", report which of the three you ran. Two of these three rules cost nothing at deployment: the gate is one comparison per position, and the implementation label is a string in the config. The difference between them is larger than the difference between your method and the baseline.

### Limits

The gains are schedule-level, and we say so. Frozen replay removes all of them, which means a model with a better read-out would not necessarily benefit; what benefits is the trajectory. Our cross-model evidence is two full-canvas models (8B and 0.6B) on one objective family, so the scaling claim is a joint statement about size and initialisation, not about size alone.

Two measurement caveats belong on the same list. LLaDA in bf16 shows a max logit difference of 1.4 between a zero additive mask and no mask, which looks alarming until the same comparison in float32 returns 0.0 with identical top-1 on every position; the gap is a kernel path difference in SDPA, and every arm in this post uses the same bias path, so arm-to-arm comparisons are unaffected. The 0.6B repeated runs move by up to 6.4 points between seeds on arith_hard, with a median of 1.4, so any 0.6B difference below about 3 points should be read as noise; this is why the two-seed canvas sweep in Table 3A is reported as mean ± sd rather than as a single value.

### The short answer

The answer is therefore conditional, and the condition is measurable. Fill content first when the canvas is long enough to hold the derivation and the terminator is the binding constraint; let confidence decide when the answer is short and the terminator is the answer. The quantity that tells you which regime you are in is not the task name — it is how many slots the content needs, divided by how many the canvas has.
