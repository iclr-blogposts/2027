---
layout: distill
title: "Coverage Is Not Reasoning"
description: "Why any-loop coverage overstates single-answer accuracy in looped transformers, how byte-hash splits leak symmetry twins, and why confidence exits, Muon, contrastive critics, and additive steering stall."
date: 2027-04-30
future: true
htmlwidgets: true
related_posts: false

authors:
  - name: Anonymous

bibliography: 2027-04-30-coverage-is-not-reasoning.bib

toc:
  - name: "1. Best-of-Depth coverage vs. single-answer accuracy"
  - name: "2. Trajectory plot, D4 symmetries and negative results"
  - name: "3. Leaks due to lack of D4 symmetries"
  - name: "4. Confidence heads and frozen halting heads"
  - name: "5. Interventions that didn't work"
    subsections:
      - name: "5.1 Muon vs. AdamW"
      - name: "5.2 Stochastic stopping horizons (Stoch-BoD)"
      - name: "5.3 Contrastive Critics on 81 Cell Sudoku"
      - name: "5.4 LLM Critics and Layer 17 Steering"
  - name: "6. Limits and open questions"
---

A looped transformer applies a single weight-tied transformer block repeatedly $$D$$ times over its internal state <d-cite key="dehghani2019universal,geiping2025scaling,schwethelm2026isodepth"></d-cite>. For problems with several solutions, training to match the target only at depth $$D$$ tends to either lock onto one of the possible answers, or produce some mixture over all of them. To encourage diversity along the full trajectory, Takashiro et al. <d-cite key="takashiro2026bod"></d-cite> suggested training on the minimum of the loss over all depths:

$$ 
\mathcal{L}_{\mathrm{BoD}}(x, y) = \min_{d \in \{1, \dots, D\}} \mathcal{L}_d(x, y).
$$ 

Using an oracle to measure if any of the intermediate outputs, that is, any of the $$D$$ depths, gives a correct answer (`any`), they find large improvements over both training on the loss at the last depth only (`Last-Depth`) or on the loss averaged over all depths (`Mean-Depth`). Of course, in practice one would want to generate a single answer.

We therefore test the robustness of this approach on a range of problems with discrete solutions: N-Queens ($$10{\times}10$$), graph 3-coloring (10 and 16 vertices) and Sudoku ($$9{\times}9$$), each with 3 random seeds and various values of $$D$$ up to 48. We also look at a range of open models on `MATH-500` <d-cite key="hendrycks2021math,wang2023selfconsistency"></d-cite>, building on several related studies of looped models and of when to stop looping <d-cite key="popescu2026adaptive,kuo2026stochastic,chen2026ebm,massoli2026facts,sesodia2026inside,mishra2026dynamic"></d-cite>. Here we describe various failure modes of `BoD`, show that simple de-duplication of training data can hide them, and describe 4 attempts to overcome them.

--- 

## 1. Best-of-Depth coverage vs. single-answer accuracy 

If we take the minimum over all depths, $$\min_{d \le D} \mathcal{L}_d$$, then gradients will only pass back to $$d^\star(x, y)$$. All deeper depths therefore have no gradient signal. For $$10\times 10$$ N-Queens with $$k=5$$ clues, it is typical for `BoD` to produce a non-attacking configuration after 7 or 8 loops, with as many as 67.4% of examples non-attacking for an individual loop depth. However, there is no incentive to continue outputting the solution, once reached, and so most configurations will begin to attack again at greater depths. Thus, reading out from the last loop gives an accuracy of only 51.6% ($$D=16$$) and 37.7% ($$D=32$$).

Increasing model size has the undesirable effect of increasing the number of loops after $$d^\star$$ with no learning signal. We varied model size by a factor of 37.7 on N-Queens, from 0.33M to 12.63M parameters (3 random initializations each). As expected, the larger models tend to find solutions in fewer loops, with mean $$d^\star$$ ranging from 8.02 down to 6.11. The last-loop accuracy of `BoD` so deteriorates with model size that for 12.63M parameters it is only 5.1% for $$D=32$$ (36.9% for 0.33M). A 50-50 combination of Mean and BoD losses, `Hybrid`, gives 77.2% on this task.

Using the maximum-confidence loop (`Conf`, where confidence is the sum of token log probabilities) gives some improvement over reading out the final loop, although in general it is considerably worse than the best over all loops. On N-Queens orbits not seen in training (an orbit is the 8 symmetric equivalents of a solution under the dihedral group $$D_4$$), the best `BoD` answer by confidence is 72.2%, only 1.2 points better than `Mean-Depth` (71.0%), compared to 80.9% if the best loop can be chosen. For 3-coloring of 10-vertex graphs, `BoD` by max confidence does substantially better than `Mean-Depth` on the less constrained test sets, `id_test` (86.7% compared to 55.3%) and `sparse` (90.4% compared to 52.7%); presumably `Mean-Depth` does not go deep enough to solve many examples. Nevertheless it is 9.5-12.8 points lower than choosing the best loop (99.5-99.9%). For the most constrained set of 10-vertex graphs, `dense`, `Mean-Depth` already covers most examples (88.1% with the oracle) and `BoD` by confidence is comparable to it (84.4% compared to 81.1%).

<div style="overflow-x: auto;">
<table>
  <thead>
    <tr>
      <th>Benchmark (Split)</th>
      <th>Objective</th>
      <th>Oracle <code>any</code></th>
      <th>Final Loop</th>
      <th><code>Conf</code> Exit</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>10&times;10 N-Queens (<code>k=5</code>, unseen D<sub>4</sub>)</td>
      <td><code>BoD</code></td>
      <td><strong>80.9%</strong></td>
      <td>51.6% (D=16) &rarr; 37.7% (D=32)</td>
      <td>72.2%</td>
    </tr>
    <tr>
      <td>10&times;10 N-Queens (<code>k=5</code>, unseen D<sub>4</sub>)</td>
      <td><code>Mean-Depth</code></td>
      <td>76.2%</td>
      <td>73.9% (D=16) &rarr; 75.1% (D=32)</td>
      <td>71.0%</td>
    </tr>
    <tr>
      <td>10-vertex 3-coloring (<code>color_v2</code>, <code>id_test</code>)</td>
      <td><code>BoD</code></td>
      <td><strong>99.5%</strong></td>
      <td>52.5% (D=16) &rarr; 44.3% (D=32)</td>
      <td>86.7%</td>
    </tr>
    <tr>
      <td>10-vertex 3-coloring (<code>color_v2</code>, <code>id_test</code>)</td>
      <td><code>Mean-Depth</code></td>
      <td>70.2%</td>
      <td>56.3% (D=16) &rarr; 54.6% (D=32)</td>
      <td>55.3%</td>
    </tr>
    <tr>
      <td>10-vertex 3-coloring (<code>color_v2</code>, <code>dense</code>)</td>
      <td><code>BoD</code> / <code>Mean</code></td>
      <td><strong>98.4%</strong> / 88.1%</td>
      <td>44.9%&rarr;36.6% / 82.2%&rarr;81.2%</td>
      <td>84.4% / 81.1%</td>
    </tr>
    <tr>
      <td>16-vertex 3-coloring (<code>color16_v2</code>, <code>id_test</code>, D=48)</td>
      <td><code>BoD</code> / <code>Mean</code></td>
      <td><strong>96.9%</strong> / 62.2%</td>
      <td>44.9%&rarr;39.8% / 49.2%&rarr;47.0%</td>
      <td>80.9% / 49.4%</td>
    </tr>
    <tr>
      <td>81-cell Sudoku-9&times;9 (<code>id_test</code>, D=48, Muon)</td>
      <td><code>BoD</code> / <code>Mean</code></td>
      <td><strong>89.0%</strong> / 13.5%</td>
      <td><strong>88.9%</strong> / 8.8%</td>
      <td><strong>88.8%</strong> / 9.3%</td>
    </tr>
    <tr>
      <td>81-cell Sudoku-9&times;9 (<code>id_test</code>, D=48, AdamW)</td>
      <td><code>BoD</code></td>
      <td>5.4%</td>
      <td>5.4%</td>
      <td>5.4%</td>
    </tr>
  </tbody>
</table>
</div>

<div class="row mt-3">
  <div class="col-sm mt-3 mt-md-0">
    {% include figure.liquid path="assets/img/2027-04-30-coverage-is-not-reasoning/fig1_depth_trajectories.png" class="img-fluid rounded z-depth-1" %}
  </div>
</div>
<div class="caption">
  <strong>Figure 1:</strong> Per-loop rule-valid accuracy (<code>d = 1..32</code>) on N-Queens <code>k=5</code> unseen <em>D</em><sub>4</sub> orbits (3 seeds; shaded region <code>D &gt; 16</code> shows depth extrapolation). <code>BoD</code> and <code>Stoch-BoD</code> peak around loops 7–8 (67.4% and 67.1%) and decay after that, while <code>Mean-Depth</code> and <code>Hybrid</code> climb through <code>d = 32</code>.
</div>

---

## 2. Trajectory plot, D4 symmetries and negative results 

This shows the 3-seed curves for various loop depths $$d = 1 \dots 32$$ across many N-Queens instances, allows various symmetries to be applied to a $$5{\times}5$$ board to demonstrate failure of simple byte-hashing to detect all members of an orbit (that is, all of $$D_4$$), and tabulates some of the negative results.

<div class="l-body-outset"> 
<iframe src="{{ 'assets/html/2027-04-30-coverage-is-not-reasoning/interactive_explorer.html' | relative_url }}" frameborder="0" scrolling="auto" height="630px" width="100%"></iframe>
</div> 
<div class="caption"> 
<strong>Interactive Widget 1: </strong> Vary the loop depth <code>d = 1..32</code> to trace the 3-seed curve over unseen orbits; apply the various symmetries of <em>D</em><sub>4</sub> to one member of an orbit-8 set of 5-Queens solutions, demonstrating that these are all distinct to the byte hash; view some negative results.
</div> 

--- 

## 3. Leaks due to lack of D4 symmetries 

Most datasets we have looked at so far use the raw input as key, or perhaps some simple representation such as an adjacency list or matrix. So if there is any symmetry in the problem domain, then members of the same mathematical class will often end up split between train and test sets.

All $$10{\times}10$$ N-Queens configurations can be transformed into at most 7 others by applying elements of $$D_4$$, giving an orbit size up to 8. So using the default train-test split, which simply held out some random set of solutions, we expect some degree of leakage. Indeed, on this "v2" split BoD achieved 95.5% and 90.1% on oracle `any` and `Conf` exit, while `Mean-Depth` got 93.2% and 88.0%. After constructing a more careful split holding out complete orbits (v3, 19 of 92 orbits, 148 of 724 total solutions, no difference in rule checker scores) `BoD` fell to 80.9% and 72.2%, a drop of 14.6 and 17.9 percentage points respectively.

For the 3-coloring of 10 vertices we identified 27 pairs in train, 10 of 512 in the `id_test` set (2.0%) and 23 of 512 in `sparse` (4.5%) which were isomorphic under a permutation of vertex labels. We removed all of these to produce the "audited" `color_v2` split, containing 5,632 graphs. The effect of removing the leaks was greatest on `sparse`, with BoD's `Conf` exit rate falling from 92.8% to 90.4% (on `id_test` it moved from 85.4% to 86.7%, well inside the range expected from variation in seeds). So leaving the leaks in hides some loss of accuracy, as well as of correct halting, on completely new classes of board or graph.

<div class="row mt-3">
  <div class="col-sm mt-3 mt-md-0">
    {% include figure.liquid path="assets/img/2027-04-30-coverage-is-not-reasoning/fig4_coloring_and_qualitative.png" class="img-fluid rounded z-depth-1" %}
  </div>
</div>
<div class="caption">
  <strong>Figure 2:</strong> <em>(a–b)</em> On isomorphism-free 3-coloring (<code>id_test</code> and <code>dense</code>), <code>BoD</code> drops past <code>d = 8</code> while <code>Hybrid</code> and <code>Stoch-BoD</code> hold steady or keep climbing through <code>d = 32</code>. <em>(c–d)</em> A held-out <em>D</em><sub>4</sub>-orbit N-Queens rollout: <code>BoD</code> finds a valid board at <code>d = 8</code> (green) and drifts into queen collisions by <code>d = 32</code> (red), while <code>Hybrid</code> converges cleanly.
</div>

---

## 4. Confidence heads and frozen halting heads

Before drifting off them, `BoD` visits valid boards mid-rollout. We created a frozen, per depth, validity classifier `HaltHead`, trained on seen orbits, to determine if it would be able to stop at the winning loop of held out orbits.

In line with what Popescu et al. <d-cite key="popescu2026adaptive"></d-cite> describe, on a separate draw of 2,000 held out puzzles `BoD Conf` achieves 73.5% accuracy and the oracle achieves 82.3% accuracy. On the test set of Table 1 `BoD Conf` achieves 72.2% accuracy and the oracle achieves 80.9% accuracy. Using `HaltHead` to select the argmax at depth 16 achieves 73.3% accuracy, which is similar to `BoD Conf` and still 9.0 points below the oracle accuracy. Early stopping `HaltHead` at a threshold of 0.5 reduced accuracy to 50.2% and 42.1% on N-Queens and 81 cell Sudoku `id_test` respectively.

We saw a similar failure when using log probability of tokens in a derivation to select the most likely derivation in a large, open weight, MoE language model. On `MATH-500` with 8 samples from `Qwen4-35B-A3B-FP8`, selecting the most probable derivation using `Conf Bo8` achieves 65.6% accuracy, 5 points less than the 70.6% accuracy of greedy decoding of a single sample.

<div class="row mt-3">
  <div class="col-sm mt-3 mt-md-0">
    {% include figure.liquid path="assets/img/2027-04-30-coverage-is-not-reasoning/fig3_readout_gap.png" class="img-fluid rounded z-depth-1" %}
  </div>
</div>
<div class="caption">
  <strong>Figure 3:</strong> Readout gap at <code>D = 16</code>. On unseen N-Queens orbits <em>(a)</em>, <code>Learned Halt</code> tracks <code>Conf. Exit</code> almost identically without closing <code>BoD</code>'s oracle gap. On 10-vertex 3-coloring <em>(b)</em>, <code>Hybrid</code> beats <code>BoD</code> on <code>Dense</code> graphs (88.9% vs. 84.4%).
</div>

---
<h2 id="5-interventions-that-didn-t-work">5. Interventions that didn't work</h2>

<h3 id="5-1-muon-vs-adamw">5.1 Muon vs. AdamW</h3>

Replacing AdamW with Newton-Schulz Muon <d-cite key="jordan2024muon"></d-cite> in transformer matrices of at least two dimensions increased exploration. Coverage of unseen orbits by the BoD oracle on N-Queens with 5 clues increased from 80.9% to 97.3% and on 81 cell Sudoku at depth 48 it reached 89.0%. That is 83.6 points over AdamW BoD (5.4%) and 75.5 points over Muon Mean-Depth (13.5%). Muon-BoD seems to extrapolate to 88.9% final accuracy on 81 cell Sudoku as shown in figure 5. This is explained by the fact that on hard 81 cell Sudoku, the best depth, $$d^\star$$, is greater than or equal to 14, which is near or past the training depth of 16. Therefore, the minimum over depths still supervises the last couple of depths as well. On the other hand, if $$d^\star$$ is much less than the training depth as on N-Queens, Muon does not prevent collapse of exploration at the last couple of depths. At depth 32 on N-Queens, Muon-BoD accuracy decreased to 46.4%, with a 2.6 times larger relative change in hidden state between loops than Muon Mean-Depth.

<h3 id="5-2-stochastic-stopping-horizons-stoch-bod">5.2 Stochastic stopping horizons (Stoch-BoD)</h3>

Kuo et al. <d-cite key="kuo2026stochastic"></d-cite> found that random loop counts in training help to stabilize extrapolation. We tried the simple version, sampling the number of loops, $$d_{\mathrm{step}}$$, uniformly from 8 to 24. On 10 vertex 3 coloring this increased the `Conf` exit accuracy of BoD to 92.7%-96.6%. On N-Queens $$d^\star$$ is at most 8, therefore varying $$d_{\mathrm{step}}$$ in this range still leaves loops beyond $$d^\star$$ unsupervised and final accuracy again decreases (48.5% at depth 32). Adding 0.5 of each of Mean-Depth and BoD losses together during training, `Hybrid`, improved final accuracy on N-Queens to 77.8% and on dense 16 vertex 3 coloring kept 94.4% compared to 77.5%.


<div class="row mt-3">
  <div class="col-sm mt-3 mt-md-0">
    {% include figure.liquid path="assets/img/2027-04-30-coverage-is-not-reasoning/fig2_drift_and_muon.png" class="img-fluid rounded z-depth-1" %}
  </div>
</div>
<div class="caption">
  <strong>Figure 4:</strong> <em>(a)</em> Relative hidden-state drift across <code>d = 1..31</code> on unseen-orbit N-Queens: AdamW runs and <code>Muon Mean</code> decay roughly as <code>1/d</code> (0.032 at <code>d = 31</code>), while <code>Muon BoD</code> keeps 2.6x higher drift (0.087). <em>(b)</em> Muon raises <code>k=5</code> BoD oracle coverage (80.9% to 97.3%), yet final-loop collapse persists (46.4% at <code>D = 32</code>).
</div>

<div class="row mt-3">
  <div class="col-sm mt-3 mt-md-0">
    {% include figure.liquid path="assets/img/2027-04-30-coverage-is-not-reasoning/fig5_scaleup_sudoku_color16.png" class="img-fluid rounded z-depth-1" %}
  </div>
</div>
<div class="caption">
  <strong>Figure 5:</strong> Scale-up across 81-cell Sudoku-9x9 (3x depth extrapolation to <code>D = 48</code>) and isomorphism-free 16-vertex 3-coloring (43.0M states). Threshold halting fails on Sudoku <code>Muon-BoD</code> (42.1% <code>id_test</code>, 8.4% <code>Hard</code>), whereas <code>Hybrid</code> preserves 94.4% dense final accuracy on 16-vertex coloring.
</div>

<h3 id="5-3-contrastive-critics-on-81-cell-sudoku">5.3 Contrastive Critics on 81 Cell Sudoku</h3>

We trained a contrastive critic on hidden states of a 9x9 Sudoku using valid vs. perturbed examples, with no rule checker, following the idea of JEPA and energy-based reasoners of judging states in latent space <d-cite key="lecun2022path,assran2023ijepa,chen2026ebm"></d-cite>. Using 1D and 2D positional embeddings the AUROC scores were 0.479 and 0.535 respectively, which is about chance.

Learning consistency checks of Sudoku rows, columns and boxes through one scalar energy output, using only valid and perturbed examples, looks like an under constrained problem unless per-cell supervision is added.

<h3 id="5-4-llm-critics-and-layer-17-steering">5.4 LLM Critics and Layer 17 Steering</h3>

On `MATH-500`, a zero oracle critic trained on human generated solutions to textbook problems failed on the model's own solutions (AUROC **0.360-0.626** across 5 different backbones, **64.3%** Bo8 on `Qwen4-35B-A3B-FP8` vs. **70.6%** greedy). We believe the large shift in hidden space (10 times in cosine distance) between human solutions and the model's own solutions may have contributed to this failure.

We also looked at `Inkling-2-Mini`, a $$26.4\text{B}$$ looped MoE with 12 middle layers repeated 3 times per token. First, when decoding using the stock 3 pass recurrent loop, greedy decoding accuracy was 78.6% (393/500). Increasing the number of passes to 4 broke 347 of the 393 solved problems, leaving 9.2% accuracy. Next, to test if activation steering via hooks could be effective in correcting errors made by the model, we ran HuggingFace's implementation of greedy decoding with 3 passes and achieved an accuracy of 76.8% (652.5 average tokens per prediction) compared to 78.6% in the stock runtime. We extracted 1,600 positive and 8,000 negative activations from layer 17 between passes 2 and 3 and trained a linear classifier to separate them, to steer the model in the correct direction on the next pass. The direction it found reached 0.9652 AUROC on held out problems, and its cosine with a random unit vector was -0.015. Adding this direction to layer 17 during greedy decoding on `MATH-500` with a strength of 0.08 gave 77.2% compared to 76.8% (23 problems repaired vs. 21 broken, p = 0.407, 95% bootstrap CI [-2.2, 3.0] points), which is not a significant change, and reduced the average length of predictions to 638.9 tokens from 652.5 tokens. Once again, without training the weights of the recurrent layers along with the critic, a direction that separates stored activations well did not repair the model's answers.

<div class="row mt-3">
  <div class="col-sm mt-3 mt-md-0">
    {% include figure.liquid path="assets/img/2027-04-30-coverage-is-not-reasoning/fig6_negative_results_llm_critics.png" class="img-fluid rounded z-depth-1" %}
  </div>
</div>
<div class="caption">
  <strong>Figure 6:</strong> Three negative results on zero-oracle verification and steering: <em>(a)</em> contrastive-only critics hover near 0.50 chance on 81-cell Sudoku; <em>(b)</em> token confidence and human-trained critics drop below greedy decoding on <code>Qwen4-35B-A3B-FP8</code> (<code>MATH-500</code>); <em>(c)</em> on <code>Inkling-2-Mini</code>, adding a fourth loop (<code>R = 4</code>) collapses accuracy from 78.6% (stock) to 9.2%, while additive layer-17 linear steering in HuggingFace eager decoding (76.8% base) along a 0.965-AUROC direction is statistically near-neutral without Jacobian co-training (77.2% vs. 76.8%, <code>p = 0.407</code>).
</div>

---

## 6. Limits and open questions

Our halting head was trained after the body of the network, using labels from seen orbits. We did not jointly train the two to calibrate predictions about out of domain data. Additionally, with our `Inkling-2-Mini` implementation, at test time, only rank 1 updates to layer 17 of the network, using the frozen weights, were performed. Updates to multiple layers, or trained together with the weights, on looped MoEs of billions of parameters remain to be explored.

Currently, all results shown here are for puzzles and math derivations (`MATH-500`) that can be verified. From these results a few generalizations can be made about reporting. When presenting `BoD` or `Pass@K` results, a single answer chosen with no labels should also be included. Combinatorial splits should be de-duplicated by orbit or isomorphism class; until this is done, claims about unseen data are not valid. Of the three methods tried here to alleviate `min_d` decay, only `Hybrid` stopped it on N-Queens. Direct training of verifiers on the distribution of outputs of the MoE network is required to fully address the last remaining limitation of the current approach.
