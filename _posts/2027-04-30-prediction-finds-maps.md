---
layout: distill
title: "Why Latent World Models Learn Maps, Not Physical Laws"
description: "World models should learn the underlying physical mechanism which explains how the world works. But we observe that current latent world model architectures like JEPA are failing to do so. We introduce a mechanism to fix this with a predictor that applies the same rule to every matching local situation. With this change, the model learns the underlying mechanics from just a single layout, achieving selectivity of 0.94 to 1.00, compared to at most 0.05 for standard JEPA."
date: 2027-04-30
future: true
htmlwidgets: true
hidden: false

authors:
  - name: Anonymous

bibliography: 2027-04-30-prediction-finds-maps.bib

toc:
  - name: TL;DR
  - name: 1. Introduction
  - name: 2. Experimental setup
  - name: 3. Does the model read wall ahead?
  - name: 4. Preventing collapse is not learning the law
  - name: 5. Why prediction gives maps
  - name: 6. A law is a local symmetry
  - name: 7. Building the symmetry in
  - name: 8. Three requirements for learning a law
  - name: 9. Conclusion
  - name: "Appendix: experiment ledger"

_styles: >
  .tldr { border: 1px solid var(--global-divider-color); border-radius: 8px; padding: 1rem 1.25rem; margin: 1.5rem 0; }
  .takeaway { border-left: 3px solid #D2502A; padding: 6px 14px; margin: 1.2rem 0; }
  .xref { font-size: 0.85em; opacity: 0.75; margin: -0.4rem 0 1.2rem; }
  iframe.wg { width: 100%; border: 0; }
  table.ledger { font-size: 0.8em; }
  table.ledger td, table.ledger th { vertical-align: top; padding: 4px 8px 4px 0; }
  mjx-container[display="true"] { overflow-x: auto; overflow-y: hidden; max-width: 100%; }
---

<div id="tl-dr"></div>

## TL;DR

<div class="tldr" markdown="1">
1. A latent world model, such as a JEPA, is learning the world in latent space by predicting the future states. But the real question is “whether it learns the underlying physical mechanisms that govern how the world changes, instead of just learning predictable patterns.”
2. Techniques like stop gradient, moment regularisers, distribution regularisers and structured targets help prevent the collapsing of the latent representation. But they do not guarantee that the model learns the underlying physical laws needed to understand how the world behaves.
3. Predictive learning naturally favours the slow changing environment patterns since they are easy to predict. So these patterns help model to learn the spatial map but not the physical rules because each map is specific to its environment. When multiple environments are combined, the model learns a collection of maps rather than one shared physical rule.
4. A physical law defines consistent outcomes for equivalent local situations, regardless of the environment; also known as local symmetry. By incorporating this symmetry into the predictor, the model can learn the underlying physical mechanisms rather than simply memorising environmental layouts.
5. We identify three requirements to address this: exposure (observe different outcomes for the relevant situations), carriage (architecture or learning objective should be defined to preserve the true mechanics) and no competing symmetry (regularisation must not force the model to learn an incompatible structure).
6. Standard JEPA world models trained on 256 layouts react to the wall in front of the agent at chance level (selectivity at most 0.05). A JEPA whose predictor applies one rule to every matching local situation learns the wall law from a single layout (selectivity 0.94 to 1.00).
</div>

<div class="l-body">
<video autoplay loop muted playsinline width="100%" src="{{ 'assets/img/2027-04-30-prediction-finds-maps/walk.mp4' | relative_url }}"></video>
</div>
<div class="caption">
Figure 1. One walk on a layout that neither model saw in training. Left: the world. Middle: a whole-scene JEPA trained on 256 layouts; its predicted next state (diamond) often goes through walls. Right: a local JEPA trained on one layout (Section 7). Interior walls predicted correctly in this walk: 16 of 16 for the local model, 11 of 16 for the whole-scene model.
</div>

---

<div id="sec1"></div>

## 1. Introduction

A world model learns an internal representation of how the world works and then it can predict how the world changes when an action is taken <d-cite key="ha2018world,lecun2022path"></d-cite>. This can be done using pixel based models which predict the next image <d-cite key="hafner2023dreamerv3"></d-cite>. However, they spend most of their capacity on fine details such as texture and lighting, which is inefficient for understanding the world <d-cite key="lecun2022path,assran2023ijepa"></d-cite>. Since understanding the world does not need to focus on those fine-grained details, the Joint-Embedding Predictive Architectures (JEPAs) were introduced to predict in a learned latent space <d-cite key="lecun2022path,assran2023ijepa,bardes2024vjepa,assran2025vjepa2"></d-cite>. We focus here on JEPA family as the latent world models which are trained to predict their own next latent state without reconstructing the pixels or tokens.

A world model is useful if it can learn the underlying mechanics which can be applied in any environment without being limited to the one on which it was trained <d-cite key="schoelkopf2021causal,peters2016icp"></d-cite>. So instead of learning the map, it should be able to learn the rule on how to act when an agent meets a wall <d-cite key="kansky2017schema"></d-cite>. Learning that rule helps to answer "what if" questions in planning and adapting <d-cite key="lake2017building"></d-cite>. So the most important question is not just whether the world model can predict better, but whether it predicts well because it has learned the world <d-cite key="vafa2024evaluating,vafa2025found"></d-cite>.

Predictive learning objective are recovering slow patterns which are easy to predict <d-cite key="wiskott2002sfa,sprekeler2011slowness"></d-cite>. Prior studies show that the optimal LeJEPA encoder selects the slowest eigenfunctions of the data's transition operator <d-cite key="klindt2026lejepa"></d-cite> and learns latent maps of the environment <d-cite key="ren2026content"></d-cite>. V-JEPA like architectures succeed in detecting physically impossible events in videos <d-cite key="garrido2025intuitive"></d-cite>. However learning predictable representation does not ensure that they capture the underlying physical mechanism of the world <d-cite key="vafa2025found,kang2025videophysics,luo2026fliptest,liu2026kepler"></d-cite>.

In this blog, we show that where does JEPA fails to learn how the world works, what requirements are needed to learn the world, and how a predictor that shares the symmetry can address this. We explore these questions through a simple grid world and a more complex GPU kernel optimisation task.

<div class="l-body"><img src="{{ 'assets/img/2027-04-30-prediction-finds-maps/fig_teaser.png' | relative_url }}" width="100%"></div>
<div class="caption">Figure 2. The post in one picture. (a, b) What a predictive objective converges to, computed exactly: the three slowest eigenvectors of the walk operator form a smooth sheet in an open box and a layout-specific folded shape with walls (Section 5). (c, d) Every transition predicted on 8 unseen layouts: a whole-scene JEPA trained on 256 layouts gives a cloud; a local JEPA trained on one layout gives five tight clusters, one per outcome (Section 7).</div>

<div id="sec2"></div>

## 2. Experimental setup

An encoder $f$ first converts each observation $x_t$ into a latent representation $z_t$ and then a predictor $g$ uses the current and previous representations, together with the action $a_t$, to predict the next latent representation:

$$
\hat{z}_{t+1}=g(z_{t-1},z_t,a_t),
\qquad
\mathcal{L}_{pred}=\left\|\hat{z}_{t+1}-\operatorname{sg}(f(x_{t+1}))\right\|^2.
$$

Here, $\operatorname{sg}$ denotes stop-gradient <d-cite key="grill2020byol,chen2021simsiam"></d-cite>. This means the target representation is kept fixed during the update, so the prediction loss trains the predictor and the encoder of the current observations, without updating the target representation.

<div class="l-body"><img src="{{ 'assets/img/2027-04-30-prediction-finds-maps/jepa.svg' | relative_url }}" width="100%"></div>
<div class="caption">Figure 3. A JEPA world model (top) and the two kinds of predictor compared in this post (bottom). The local predictor is defined in Section 7.</div>

We use a 12x12 grid world called PushGrid where agents can move up, down, left or right. The grid contains randomly placed walls and if an agent moves into a wall, it stays in the same position. We generate 1024 episodes, each containing 64 steps where agents perform random movements, goal oriented movements and pushing. We use up to 256 different layouts for training where the total amount of training data stays the same, regardless of how many layouts are used.

We use three JEPA models which are specifically designed to learn the world, SpecWM, Temporal contrastive <d-cite key="oord2018cpc"></d-cite> and LeWM <d-cite key="maes2026leworldmodel,balestriero2025lejepa"></d-cite>. All these models use the whole scene predictor that processes the entire latent representation at once. We also added a local JEPA version which has a local predictor that applies the same predictor function at every grid cell. So we can compare the whole-scene JEPA with the shared local prediction.

| Model | How it prevents collapse | Predictor |
| --- | --- | --- |
| SpecWM | spectral slowness loss (structured temporal target) | whole-scene MLP |
| Temporal contrastive | InfoNCE <d-cite key="oord2018cpc"></d-cite> | whole-scene MLP |
| LeWM | SIGReg <d-cite key="balestriero2025lejepa"></d-cite> | whole-scene MLP |
| Local JEPA (Section 7) | same losses as above | one shared function at every cell |

<details><summary>Training details</summary>
15,000 steps; batches of 40 clips of 16 frames; AdamW, learning rate 5 × 10⁻⁴ with 300 warm-up steps and cosine decay; 3 seeds per configuration. The model sees each 12 × 12 grid as a 24 × 24 colour image. Whole-scene encoder: convolutions to a 256-dimensional latent. Local encoder: a 12 × 12 map of 8-channel cell vectors. The pushable block is parked out of the way in every test. Layouts proc_0 to proc_255 are for training; separate unseen layouts are for testing and for fixing thresholds.
</details>

We want to test whether JEPA can learn the physical mechanism or the rules. This is tested through wall blocking behaviour by using minimal pairs, where we change one cell and check whether the model’s prediction changes rather than simply measuring predictive accuracy <d-cite key="luo2026fliptest,gardner2020contrast,warstadt2020blimp"></d-cite>.

We compare two situations:

- Crossing pair: Put a wall directly in front of the agent so then the outcome should change from moving to blocked.
- Same-side pair: Put a wall beside the agent. The outcome should remain the same.

<div class="l-body"><img src="{{ 'assets/img/2027-04-30-prediction-finds-maps/minimal_pairs.svg' | relative_url }}" width="100%"></div>
<div class="caption">Figure 4. A crossing pair changes the cell ahead, so the true outcome flips. A same-side pair changes a cell beside the agent, so the true outcome stays the same. The prediction is read as "blocked" or "moved" from the size of the predicted step, ‖ẑ<sub>t+1</sub> − z<sub>t</sub>‖, with a threshold fixed in advance on separate validation layouts.</div>

We measure how well the model distinguishes between these two situations using selectivity.

$$
S = P(\text{prediction flips}\mid\text{crossing pair}) - P(\text{prediction flips}\mid\text{same-side pair}),
$$

where $S=1$ means the model correctly distinguishes the two situations, while $S\approx 0$ means it does not.

<div id="sec3"></div>

## 3. Does the model read wall ahead?

We measure the selectivity on unseen layouts to check whether standard JEPA world models respond to the wall in front of the agent.

<div class="l-body"><iframe class="wg" src="{{ 'assets/html/2027-04-30-prediction-finds-maps/wall_toggle.html' | relative_url }}" scrolling="no" height="565px"></iframe></div>
<div class="caption">Figure 5 (interactive). Click any cell of an unseen layout to add or remove a wall and see both models' real predictions for every move into it. Over all 99 interior cells, in both states, the local model (Section 7) is right 100% of the time and the whole-scene model 55%.</div>

For all 27 whole-scene runs (three models on different numbers of layouts in three seeds), the selectivity scores were between −0.02 and +0.05. The best out of them was SpecWM which achieved high accuracy in distinguishing blocked and open movements on its training layouts (Youden's J = 0.94) <d-cite key="youden1950index"></d-cite> also failed on properly recognizing the walls with a selectivity of just 0.024.

| Selectivity $S$, unseen layouts (3 seeds) | 1 layout | 16 layouts | 256 layouts |
| --- | --- | --- | --- |
| SpecWM | 0.00 to 0.01 | 0.00 to 0.02 | 0.01 to 0.05 |
| Temporal contrastive | −0.01 to 0.01 | −0.02 to −0.01 | −0.01 to 0.01 |
| LeWM | −0.02 to 0.02 | 0.00 to 0.01 | 0.00 to 0.03 |

We compared predictions when an agent moved towards a wall with predictions when there was no wall, to understand why this is happening. The model predicted the same movement in both cases when facing a wall (0.85 to 0.99 of the movement without a wall) in unseen layouts, ignoring interior walls entirely. But it recognised the outer walls where predicted movement dropped to 0.13 to 0.27 of the movement without a wall, because they were always in the same position across layouts.

<div class="l-body"><img src="{{ 'assets/img/2027-04-30-prediction-finds-maps/fig_wallratio.png' | relative_url }}" width="100%"></div>
<div class="caption">Figure 6. Each move into a one-cell-thick interior wall is rendered twice, with and without the wall (196 wall spots per seed, unseen layouts). Blue: the predicted step with the wall divided by the step without it; 1 means the wall is ignored. Orange: the same ratio for moves into the outer wall, which is in the same place in every layout. SpecWM shrinks its step at the outer wall (0.13 to 0.27) but hardly at interior walls (0.85 to 0.99); temporal contrastive shrinks it partly at the outer wall (0.36 to 0.55); LeWM ignores both. Each dot is one seed.</div>

<div class="takeaway"><b>Takeaway:</b> This shows that model learns the position and spatial layout of the environment but failed to learn the underlying physical rule that walls block movement.</div>

<div class="xref">→ Why this happens: <a href="#sec5">Section 5</a>.</div>

<div id="sec4"></div>

## 4. Preventing collapse is not learning the law

Many techniques, such as stop gradient with a moving average target (EMA) <d-cite key="grill2020byol"></d-cite>, moment regularisers such as VICReg <d-cite key="bardes2022vicreg"></d-cite>, distribution regularisers such as SIGReg <d-cite key="balestriero2025lejepa"></d-cite> or structured targets such as SpecWM’s temporal kernel are used to prevent the representation collapse. This is because prediction loss alone has a trivial solution to get perfect prediction by the encoder mapping every frame to the same vector <d-cite key="grill2020byol,jing2022collapse"></d-cite>.

We need to test whether any of these or more data can make the model learn the law. We trained all three models on 1, 4, 16, 64 and 256 layouts.

<div class="l-body"><iframe class="wg" src="{{ 'assets/html/2027-04-30-prediction-finds-maps/accuracy.html' | relative_url }}" scrolling="no" height="305px"></iframe></div>
<div class="caption">Figure 7 (interactive). Left: accuracy on unseen layouts (AUROC of blocked against open moves) rises with the number of training layouts. Right: selectivity to the wall in front stays at zero for every whole-scene model. Hover a point for its value.</div>

For SpecWM, the accuracy in unseen data rose from 0.68 to 0.88 with more layouts but the selectivity stayed almost at zero for all three ways of preventing collapse.

We also increased data in two ways, by showing it more layouts and letting it visit the same layout more often. We found that visiting the same layout more times increased the memory override (0.17 to 0.87) while adding more layouts did not (0.17 to 0.19).

<div class="l-body"><iframe class="wg" src="{{ 'assets/html/2027-04-30-prediction-finds-maps/exposure.html' | relative_url }}" scrolling="no" height="465px"></iframe></div>
<div class="caption">Figure 8 (interactive). Left, PushGrid: a doorway in a training layout is changed, and we count how often the model follows its memory of the old layout instead of the new image (higher is worse). Memory grows with visits per layout (0.17 to 0.87) and not with the number of layouts (0.17 to 0.19). Right, GPU kernels (Section 8): more configurations per task raise selectivity to the decisive knob.</div>

We tested whether the encoder is capable of learning the wall information by using a simple linear probe that can detect whether a wall was next to the agent <d-cite key="alain2016probes"></d-cite>. The information was already present with AUROC of 0.68 to 0.75 even though the predictor did not use them in making predictions.

<div class="takeaway"><b>Takeaway:</b> Representation collapsing is sorted but not the information collapse with existing regularisers.</div>

<div id="sec5"></div>

## 5. Why prediction gives maps?

We can compute what a predictive objective converges to without training, which helps us to understand why JEPA learns the map instead of underlying rules. Changes in the environment can be described using a transition matrix $P$, which represents the probability $P_{ss'}$ of moving from one cell $s$ to another $s'$. In our setting, the optimal representations of a predictive objective are determined by the structure of $P$ <d-cite key="klindt2026lejepa,tang2023selfpredictive,predictiveclosure2026"></d-cite>.

Since the value of a feature changes little from one step to the next they are known as slow features. Mathematically, for a reversible Markov transition process, these slow patterns are the eigenvectors associated with the largest eigenvalues of its transition matrix <d-cite key="wiskott2002sfa,sprekeler2011slowness,levin2017markov"></d-cite>.

$$
\min_{\varphi}\ \mathbb{E}\big[(\varphi(s_{t+1})-\varphi(s_t))^2\big] \quad \text{subject to unit variance and no correlation between features}
$$

Therefore slow features become a smooth representation of the agent’s position and they form a coordinate system that represents the layout of the environment. The same mathematical structure appears in Laplacian eigenmaps <d-cite key="belkin2003laplacian,mahadevan2007pvf"></d-cite>, in the successor representation of the hippocampus <d-cite key="dayan1993successor,stachenfeld2017hippocampus"></d-cite>, in self-predictive learning <d-cite key="tang2023selfpredictive"></d-cite> and in the optimal LeJEPA encoder <d-cite key="klindt2026lejepa"></d-cite>.

In our setting, suppose an operation $T$ (for example, shifting everything one cell to the right) commutes with the dynamics, $TP = PT$.

If the pattern is an eigenvector: $P\varphi = \lambda\varphi$

Then: $P(T\varphi) = T(P\varphi) = \lambda(T\varphi)$

This means the transformed pattern $T\varphi$ is also an eigenvector with the same eigenvalue. That means the same spatial pattern works even after a new operation. Therefore the slow features and so the latent carry this symmetry <d-cite key="higgins2018definition"></d-cite>.

When walls are added, these movement dynamics change. So the movement rules are changed after the operation.

$$
TP \neq PT
$$

Therefore, the symmetry breaks, and the eigenvectors change.
Walls break the commutation and bend the waves into a shape that belongs to one layout.

<div class="l-body"><iframe class="wg" src="{{ 'assets/html/2027-04-30-prediction-finds-maps/sheet.html' | relative_url }}" scrolling="no" height="625px"></iframe></div>
<div class="caption">Figure 9 (interactive, exact, no training). Drag the slider to add wall cells. Each cell is placed at its values in the three slowest eigenvectors of the walk operator; lines join neighbouring cells. The open box is a smooth sheet of cosine waves (Fourier purity 1.00, commutator with translation 0.00) whose eigenvalues come in equal pairs. With 30 wall cells the sheet is torn and folded (purity 0.66, commutator 0.39).</div>

When we combine multiple layouts, the pooled operator is block-diagonal, one block per layout (Each layout has its own transition matrix $P_1, P_2, P_3, \dots$).

$$
\bar P = \begin{bmatrix} P_1 & 0 & 0\\ 0 & P_2 & 0\\ 0 & 0 & P_3 \end{bmatrix}
$$

Each block represents one layout and eigenvectors of this matrix describe one layout. Therefore the model learns a collection of spatial maps instead of one shared physical rule.

<div class="l-body"><img src="{{ 'assets/img/2027-04-30-prediction-finds-maps/fig_symmetry.png' | relative_url }}" width="100%"></div>
<div class="caption">Figure 10. (a) Exact, eight random layouts per point: as interior walls are added, the slow eigenvectors drift away from pure cosines and the commutator with translation grows. (b) Slow eigenvectors of the pooled operator for four training layouts: each eigenvector puts all of its weight on a single layout, as the block-diagonal form predicts.</div>

<div class="l-body"><iframe class="wg" src="{{ 'assets/html/2027-04-30-prediction-finds-maps/structure.html' | relative_url }}" scrolling="no" height="435px"></iframe></div>
<div class="caption">Figure 11 (interactive, exact). Two kinds of structure in the same four training layouts. The slow modes of the pooled operator each light up a single layout. The law's matches (every place with the same local situation) are spread across all layouts. The second kind of structure is the subject of Section 6.</div>

For SpecWM, representation across different layouts overlap by 0.72 to 0.80 and random directions only overlap by 0.06. This proves that the network keeps one shared chart of where the agent is and depending on the layout, it bends this coordinate system.
Therefore the underlying physical rule of wall blocking is missing since it is not represented by these slow features.

<div class="l-body">
<video autoplay loop muted playsinline width="100%" src="{{ 'assets/img/2027-04-30-prediction-finds-maps/maps.mp4' | relative_url }}"></video>
</div>
<div class="caption">Figure 12. The latent of each trained model with the agent placed on every free cell of one layout (top three principal components; lines join neighbouring cells). The exact slow modes of the layout (left) and the three whole-scene latents are maps of the room (map score 0.72 to 0.97). The local JEPA's latent is not a map (0.21): it does not record where the agent is.</div>

<div id="sec6"></div>

## 6. A law is a local symmetry

What matters is a law that can describe what happens based on a small local situation. In PushGrid, the outcome depends on the cell directly ahead of the agent and the action it takes. Not the layout or where it is located. If the transition dynamics $P_e(\cdot \mid s,a)$ depend only on the local situation $\kappa_e(s)$ and action $a$, a family of environments follows the same law $L$ regardless of the environment $e$. If two states from different environments have the same local situation, they are considered as equivalent and the dynamics are the same under the swap $(e,s)\mapsto(e',s')$ whenever $\kappa_e(s)=\kappa_{e'}(s')$. This symmetry is called a groupoid, or simply a local symmetry <d-cite key="weinstein1996groupoids"></d-cite>.

$$
P_e(\cdot \mid s,a) = L(\cdot \mid \kappa_e(s), a) \quad \text{for every environment } e .
$$

<div class="l-body">
<video autoplay loop muted playsinline width="100%" src="{{ 'assets/img/2027-04-30-prediction-finds-maps/orbit.mp4' | relative_url }}"></video>
</div>
<div class="caption">Figure 13. One local situation (wall ahead, open sides, moving right) and its copies in one training layout and three unseen layouts. The local symmetry swaps any copy for any other, inside a layout or across layouts. It never moves a whole layout at once, which is why it is a groupoid and not a group. A rule that stays the same across environments is also the idea behind invariant causal prediction <d-cite key="peters2016icp,arjovsky2019irm"></d-cite>.</div>

As shown in [section 5](#sec5), predictive learning tends to learn separate representations for each environment since the model learns from transition patterns it observes which depend on the environment. Since the local symmetry does not depend on the entire layout, the predictive objective does not naturally preserve this. Therefore the model cannot learn the underlying physical rule of the environment.

If the predictor cares about the symmetry, every copy of a local situation is another training example of the same rule. This is the familiar gain of invariance allowing it to learn from repeated situations instead of learning the layout <d-cite key="mei2021invariance,bietti2021stability,cohen2016gcnn"></d-cite>. This explains why the local model can learn the wall rule from just a single layout.

<div class="l-body"><iframe class="wg" src="{{ 'assets/html/2027-04-30-prediction-finds-maps/repeats.html' | relative_url }}" scrolling="no" height="378px"></iframe></div>
<div class="caption">Figure 14 (interactive, exact counts). How often a situation repeats depends on what counts as "the same". The law's situations (the cell ahead and the action) repeat a median 36.5 times in one layout; exact 7 × 7 windows almost never repeat, even across 256 layouts. One training layout holds 90 blocked moves and 202 open moves for a shared rule to learn from.</div>

<div class="xref">→ The test of this idea: <a href="#sec7">Section 7</a>.</div>

<div id="sec7"></div>

## 7. Building the symmetry in

To test above idea, we changed the setup by giving the predictor the law’s local symmetry with local model keeping a 12x12 map of cell vectors. It applies the same predictor function $h$ (shared weights), in every cell $i$:

$$
\hat z_{t+1}[i] = z_t[i]+h\left( z_{t-1}[\mathcal N(i)], z_t[\mathcal N(i)], a_t \right)
$$

Where $\mathcal N(i)$ is the $3\times3$ (radius 1) or 7 x 7 (radius 3) neighbourhood around cell $i$ .
Since the $h$ is the same in every cell, identical situations get identical predictions <d-cite key="lecun1998gradient,mordvintsev2020nca,battaglia2018relational"></d-cite>. The data, loss and training budgets are same for every run.

Results show that local model learns the wall rule from just a single layout.

| Selectivity $S$, unseen layouts (3 seeds) | 1 layout | 16 layouts | 256 layouts |
| --- | --- | --- | --- |
| Whole-scene SpecWM | 0.00 to 0.01 | 0.00 to 0.02 | 0.01 to 0.05 |
| Same cell-map encoder, unshared whole-scene predictor | 0.00 to 0.01 | 0.04 to 0.05 | 0.07 to 0.15 |
| **Local SpecWM, radius 1** | **0.94 to 1.00** | **0.99 to 1.00** | **1.00** |
| **Local SpecWM, radius 3** | **0.99 to 1.00** | **1.00** | **1.00** |
| **Local LeWM, radius 1** | — | **0.68 to 1.00** | **0.92 to 1.00** |

<div class="caption">Table. The second row is the control used in Section 8 (carriage): it keeps the local model's cell-map encoder and replaces only the shared predictor with an ordinary whole-scene one.</div>

Also we collect every transition predicted on unseen layouts, so the predicted change of the latent $\hat z_{t+1}-z_t$ and plot them to see the law directly.

<div class="l-body"><iframe class="wg" src="{{ 'assets/html/2027-04-30-prediction-finds-maps/lawspace.html' | relative_url }}" scrolling="no" height="555px"></iframe></div>
<div class="caption">Figure 15 (interactive). Every transition predicted on 8 unseen layouts. Local transitions are read in the agent's own frame. The local model's 2,372 transitions land on five points: one per direction and one for "blocked". The whole-scene model's form a cloud. Hover a point to see its situation; press play to add layouts one at a time.</div>

We group predictions by local situation $\kappa$, which includes the 3 x 3 neighbourhood and the action and measure how much prediction variance remains within each group.

$$
\delta_{\mathrm{orb}} = \frac{\mathbb E_{\kappa}\left[\operatorname{Var}(\hat y\mid\kappa)\right]} {\operatorname{Var}(\hat y)}
$$

$\delta_{\mathrm{orb}}=0$ the model has learned the law since identical situations get identical predictions. Whole-scene SpecWM had orbit defects of 0.66, 0.43, and 0.37 across 1, 16, and 256 layouts and Local SpecWM achieved 0.000 to 0.003, almost perfectly capturing the law.

Whole-scene models learn the map with scores of 0.72 to 0.99 but they fail to learn the law. On the other hand, local models are learning the rule perfectly but they fail to learn the map (scores are around 0.21). Therefore we can conclude that learning spatial awareness and learning the true physical mechanism of the world are two different things.

<div class="l-body"><iframe class="wg" src="{{ 'assets/html/2027-04-30-prediction-finds-maps/maplaw.html' | relative_url }}" scrolling="no" height="360px"></iframe></div>
<div class="caption">Figure 16 (interactive). Left: map score (correlation with the layout's exact slow modes) against law score (1 − orbit defect on unseen layouts) for every trained model. No model is high on both. Right: law score during training, snapshots every 500 steps. The split is decided early: the whole-scene law score falls to 0.25 within 500 steps and stays near 0.21; the local one passes 0.96 by step 500.</div>

<div class="l-body">
<video autoplay loop muted playsinline width="100%" src="{{ 'assets/img/2027-04-30-prediction-finds-maps/training.mp4' | relative_url }}"></video>
</div>
<div class="caption">Figure 17. The same two training runs as geometry, with the projection fixed so that all motion is the model changing. The whole-scene transitions spread into a cloud; the local ones gather into five points.</div>

This is related to prior works like From Kepler to Newton which showed that adding locality in time can help a model learn Newtonian force instead of just fitting orbital trajectories <d-cite key="liu2026kepler,vafa2025found"></d-cite>.
Therefore the local symmetry built on the predictor is giving us a clear path to learn the underlying mechanics of the world with less data.

<div id="sec8"></div>

## 8. Three requirements for learning a law

We also identify three main requirements that required to learn the underlying physical mechanism instead of just the map. In this section, we use GPU kernel optimisation task instead of just only the PushGrid. It is KernelWorld-A100, a dataset of GPU kernel runtimes measured on an NVIDIA A100 GPU where the task is to learn representation of kernel configurations and predict their runtime <d-cite key="chen2018tvm,tillet2019triton"></d-cite>.

<div class="l-body"><img src="{{ 'assets/img/2027-04-30-prediction-finds-maps/requirements.svg' | relative_url }}" width="100%"></div>
<div class="caption">Figure 18. The three requirements and the main evidence for each.</div>

1. Exposure: The data must show different outcomes in situations the model treats as the same. Repeating the same layout shows the same data and improves memory which increases the memory override from 0.17 to 0.87. On GPU kernel task, more data per task has the opposite effect which is changing configurations expose the model to different values of the law's input. So the selectivity increased from 0.33 to 0.63 for an MLP, and 0.27 to 0.53 for a JEPA. Therefore the exposure is about what changes, not the amount of data the model sees.
2. Carriage: The predictor must share the law’s local symmetry. This can be achieved in three ways: 1) Build it into the predictor with using same prediction function for every state, 2) adding a loss to penalise the model when it gives different predictions for same local situations and 3) data augmentation. The local model achieved selectivity of 0.94 to 1.00 from one layout, while the unshared predictor using the same encoder achieved only 0.00 to 0.15. Therefore the predictor needs to carry the same rule across different situations and layouts.
3. No competing symmetry: A regulariser should not force the representation into a shape that the law does not have. SIGReg pushes the latent towards Gaussian, which looks similar in every direction. But the thing is actual physical law may have a specific structure that does not follow this Gaussian assumptions. Therefore it interferes with learning that structure. In the GPU kernel optimisation task, with the runtime label, increasing SIGReg weight from 0 to 1: Increased error from 0.059 to 0.133 and spread the latent from 2.6 to 82 dimensions. Without a label, removing all anti-collapse terms causes the model to collapse. In PushGrid, with SIGReg or a variance floor, selectivity reaches $S=1.00$. Without anti-collapse, $S\approx 0$. Therefore we need to prevent collapse without forcing an unnecessary structure onto the representation.

<div class="xref">→ Exposure: Figure 8. Carriage: the table in <a href="#sec7">Section 7</a>; the three routes are weight sharing <d-cite key="cohen2016gcnn"></d-cite>, an invariance penalty <d-cite key="arjovsky2019irm"></d-cite> and augmentation <d-cite key="chen2020augmentation"></d-cite>. No competing symmetry: Figure 19.</div>

<div class="l-body"><iframe class="wg" src="{{ 'assets/html/2027-04-30-prediction-finds-maps/isotropy.html' | relative_url }}" scrolling="no" height="380px"></iframe></div>
<div class="caption">Figure 19 (interactive). KernelWorld-A100, unseen tasks, one seed per weight. With a runtime label, raising SIGReg's weight from 0 to 1 raises error from 0.059 to 0.133 and spreads the latent from 2.6 to 82 dimensions; a variance floor, which keeps variance without forcing isotropy, matches no regulariser (error 0.062). Without a label, SIGReg is what prevents collapse.</div>

<div id="sec9"></div>

## 9. Conclusion

Predictive learning captures the world through the symmetries of its data dynamics. Adding more environments creates more separate transition patterns which can improve the spatial maps without revealing the shared physical law. The law's symmetry must come from the model itself. This helps us to understand why more diverse layouts did not help, why the local predictor could learn the law from one layout, and why models tended to learn either a map or a law.

<div class="xref">→ Diverse layouts: <a href="#sec4">Section 4</a>. One layout: <a href="#sec7">Section 7</a>. Map or law: Figure 16. Related work on dynamics shared across environments: <d-cite key="yin2021leads,kirchmeyer2022coda,sanchez2020gns,whittington2020tem"></d-cite>.</div>


### Limitations

We use PushGrid mainly which is a small, fully observed environment with a simple one-bit law. The general argument is proposed to apply more broadly even though the effect is measured here. The local symmetry was manually built into the model because we already knew the law was local. In open-ended environments, the law's coordinates are unknown.

### Future work

The main open problem is learning the coordinates of the law. We tested the first step using 144,502 measured GPU kernel edits and measured how runtime changes when one kernel configuration is edited. Using only the edit information leaves 0.73 of the variance unexplained. Adding one bit of information about whether the kernel starts or stops spilling registers reduces the unexplained variance by half. Using physical coordinates reduces it further to 0.18 and predicts unseen tasks with: $R^2=0.77$
This suggests that identifying the right physical variables could help models discover laws without manually building their symmetry into the predictor.

<div class="l-body"><iframe class="wg" src="{{ 'assets/html/2027-04-30-prediction-finds-maps/lawcoords.html' | relative_url }}" scrolling="no" height="480px"></iframe></div>
<div class="caption">Figure 20 (interactive, measured runtimes, no model). Orbit defect (Section 7) of the measured runtime change under candidate law coordinates. The edit alone: 0.73. Adding whether the kernel starts or stops spilling registers: 0.41. Physical coordinates (spill, arithmetic intensity, registers, distance to the hardware's peak, shared memory) <d-cite key="williams2009roofline"></d-cite>: 0.18, with held-out-task R² = 0.77. The full configuration context does worse (0.24) with more classes.</div>

<div id="appendix"></div>

## Appendix: experiment ledger

<div class="caption">Table A1. Every experiment behind this post, with the requirement it tests: R1 exposure, R2 carriage, R3 no competing symmetry, V verification. Rows N1 to N7 are new in this post.</div>

| # | World | Question | What we found | Tests |
|---|---|---|---|---|
| 1 | Push world | **Is a task signal enough for planning?** | The shape of the cost along the path matters more than the information: a temporal kernel in the encoder plans best (66% with a task head). | R2 |
| 2 | Push world | **What does a temporal kernel latch onto?** | Drifting distractor dots: the kernel keeps them and drops the agent; planning falls from 63% to 11%. Slow is not controllable. *(negative result)* | R2 |
| 3 | PushGrid | **Can a latent hold several feasible routes?** | Only a filter helps (coverage 0.22 vs 0.04); two of three bases had no decodable map. *(negative result)* | V |
| 4 | PushGrid | **Which models build a cognitive map?** | A long temporal horizon in the encoder (SpecWM, 64-frame clips) builds the map; maps do not update when the world changes. | R2 |
| 5 | PushGrid | **Are wall knowledge and the map the same thing?** | Three models predict every wall (AUROC 0.99–1.00) with no map (ρ ≈ 0). Two separate skills. | V |
| 6 | PushGrid | **Does hierarchy give a map and a planner?** | Levels improve the map (maze 0.47 → 0.91) but plan 0–2% of detours. *(negative result)* | R2 |
| 7 | PushGrid | **What does LeJEPA learn when the world has walls?** | Alignment recovers the transition operator's slow eigenvectors: a cognitive map. | R2 |
| 8 | PushGrid | **Do predictors that know the walls know the rule?** | Changed moves follow the old layout 88–92% of the time; the encoder sees the change, the predictor ignores it. *(negative result)* | R1 |
| 9 | PushGrid | **Do more layouts teach the rule?** | Same change, two answers: 0–11% on a familiar layout, ~80% on an unseen one. Familiarity decides. *(negative result)* | R1 |
| 10 | PushGrid | **Diversity or exposure?** | Memory override climbs 0.17 → 0.87 with visits per layout and stays at 0.17–0.19 from 4 to 256 layouts. | R1 |
| 11 | PushGrid | **Do predictors read interior walls at all?** | No: a wall ahead keeps 0.85–0.99 of the predicted step. The outer wall is known only because it never moves. *(negative result)* | V, R2 |
| 12 | PushGrid | **Selectivity on minimal pairs** | All 27 runs between −0.02 and +0.05, while J reaches 0.94. Accuracy hides blindness. *(negative result)* | V |
| 13 | PushGrid | **What is the encoder's latent made of?** | Position, 91% linear in row and column; walls are at most 1.7% of the variance. | R2 |
| 14 | KernelWorld v0 | **Can public kernel-search logs teach laws?** | Edits move many knobs at once, so no law input moves alone. *(negative result)* | R1 |
| 15 | Hardware | **How good are GPU simulators?** | Each fails somewhere; stride-8 copy costs 7.2× on A4000 and 3.4× on A100. Measure, do not simulate. | V |
| 16 | KernelWorld-A100 | **Build a benchmark with one-knob transitions** | 240 tasks with dense tipping points and exact optima. | R1 |
| 17 | KernelWorld-A100 | **How well do simple models do?** | Trees learn how kernels usually respond to a knob, not when. | V |
| 18 | KernelWorld-A100 | **JEPA world models on kernels** | The predictor does not carry what it measured into what it imagines. *(negative result)* | R2 |
| 19 | KernelWorld-A100 | **What are the kernel latents made of?** | A random network reads runtime with R² = 0.86. Probes mislead; geometry does not. | V |
| 20 | KernelWorld-A100 | **Law versus exposure on kernels** | More configurations per task lift fine selectivity 0.33 → 0.63 (MLP). Exposure helps when it varies the law's input. | R1 |
| 21 | KernelWorld-A100 | **Is the isotropic prior the price?** | With a label, error 0.059 without SIGReg, 0.099 at the default weight (0.09) and 0.133 at weight 1. Without a label, only SIGReg learns. | R3 |
| 22 | PushGrid | **Is SIGReg why LeWM's grid latent is empty?** | No: a temporal kernel, not a regulariser swap, makes position appear (probe R² ≤ 0.10 → 0.89–0.91). | R3, R2 |
| N1 | PushGrid | **Does a local predictor learn the law from one layout?** | S = 0.94–1.00 from one layout; whole-scene models stay ≤ 0.05 after 256. | R2 |
| N2 | Exact | **Do walls break the symmetry prediction can see?** | Fourier purity 1.00 → 0.76, commutator 0 → 0.45 as wall cells are added. | R2 |
| N3 | PushGrid | **Map or law in trained latents?** | Whole-scene map scores 0.72–0.99 with orbit defect 0.37–0.69; local 0.21–0.41 with 0.000–0.003. | R2, V |
| N4 | PushGrid | **What do layouts share inside a whole-scene latent?** | A shared position chart (overlap 0.72–0.80), not the law. | R2 |
| N5 | PushGrid | **When does the law form in training?** | Within 500 steps: local orbit defect 0.20 → 0.035, whole-scene jumps to 0.75 and stays there. | R2 |
| N6 | KernelWorld-A100 | **Does a one-knob star beat random sampling?** | No (fine selectivity 0.26 vs 0.30 at matched budget). The isotropy tax replicates. *(negative result)* | R1, R3 |
| N7 | PushGrid | **Does radius-3 fail because windows never repeat?** | No: S = 1.00. The unit of evidence is the law's orbit, not the window. *(negative result)* | R2 |
{: .ledger}

<script>
(function () {
  function fit(f) { try { f.style.height = (f.contentDocument.body.scrollHeight + 4) + 'px'; } catch (e) {} }
  var frames = document.querySelectorAll('iframe.wg');
  frames.forEach(function (f) { f.addEventListener('load', function () { fit(f); }); fit(f); });
  var t; function all() { frames.forEach(fit); }
  window.addEventListener('resize', function () { all(); clearTimeout(t); t = setTimeout(all, 400); });
  window.addEventListener('load', function () { all(); setTimeout(all, 1000); });
})();
</script>
