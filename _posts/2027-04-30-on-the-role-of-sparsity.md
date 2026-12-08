---
layout: distill
title: On the Role of Sparsity in Tabular Deep Learning
description: "We show that simple fixed random sparsity improves plain tabular MLPs. This gives a new perspective on numerical feature embeddings (a sparse building block already common in modern tabular models) and ties together related work on sparsity, rotation invariance, and feature-learning dynamics."
date: 2027-04-30
future: true
htmlwidgets: true
authors:
  - name: Anonymous
bibliography: 2027-04-30-on-the-role-of-sparsity.bib
toc:
  - name: "Sparsity as an inductive bias"
    subsections:
      - name: "Most of the gain can be attributed to the first layer"
      - name: "Connection to rotation invariance"
      - name: "How sparsity stacks with better architectures and optimizers"
  - name: "When and how sparsity helps"
    subsections:
      - name: "Sparse models help when the target is sparse"
      - name: "Sparse models can learn the signal before relying on irrelevant inputs"
  - name: "Conclusion"
---

## Sparsity as an inductive bias

The fact that decision trees perform well on tabular data suggests that sparse decision rules may be a good inductive bias for this domain. Somewhat surprisingly, despite the success of sparse neural networks in other domains <d-cite key="golubeva2021are,graesser2022state,hayase2024understanding"></d-cite>, there is no standard sparse baseline for tabular deep learning, and recent methods mostly rely on dense MLP components <d-cite key="gorishniy2025tabm,holzmuller2024better"></d-cite>.

In tabular DL, sparsity mostly appeared in strong architectural priors, like additive models <d-cite key="agarwal2021nam"></d-cite>, differentiable trees <d-cite key="popov2020neural"></d-cite>, or learned gating <d-cite key="arik2020tabnet"></d-cite>.

To establish a simple baseline for sparsity in tabular MLPs, we implement fixed random sparsity: for each linear layer, we sample a random binary mask at initialization and keep the masked weights fixed at zero throughout training, while keeping the prediction head dense.

We evaluate this baseline on 17 academic and industrial (TabReD) datasets <d-cite key="gorishniy2025tabm,rubachev2025tabred"></d-cite>, tuning each model independently (including the sparsity rate $$s \in [0.01, 0.99]$$). **[Figure 1](#fig-plain-mask)** shows that **simple static sparsity improves plain tabular MLP performance**.

<figure class="essay-figure" id="fig-plain-mask">
  <link rel="stylesheet" href="{{ 'assets/html/2027-04-30-on-the-role-of-sparsity/figures.css' | relative_url }}">
  <iframe class="trajectory-frame" title="Dense MLP vs. MLP with fixed random sparsity" height="330" src="{{ 'assets/html/2027-04-30-on-the-role-of-sparsity/fig1-plain-mask.html' | relative_url }}"></iframe>
  <figcaption><strong>Figure 1.</strong> Dense MLP and a wider MLP with fixed random sparsity (75% masked). Below the illustration are the benchmark results across 17 tabular datasets.
    <small class="technical-note" markdown="span">To aggregate across tasks, we report $$\Delta$$ score: the mean relative improvement over the tuned dense MLP, using $$R^2$$ for regression and accuracy or ROC-AUC for classification. Per-dataset wins, ties, and losses are based on Welch’s t-test over 10 seeds ($$\alpha = 0.05$$).</small>
  </figcaption>
</figure>

### Most of the gain can be attributed to the first layer

To see where the gain comes from, we apply the mask to only part of the backbone. **[Figure 2](#fig-first-layer-embeddings)** shows that **masking only the first layer recovers most of the gain**, whereas **masking all layers except the first barely improves over a plain dense MLP**.

Since most of the gain comes from the input layer, it is natural to compare sparsity with numerical feature embeddings <d-cite key="gorishniy2022embeddings"></d-cite>, which act on the same layer. In the simplest case, Linear–ReLU (LR) embeddings can be viewed as a wide block-sparse first layer with a fixed sparsity pattern. **[Figure 2](#fig-first-layer-embeddings)** shows that **LR embeddings give gains comparable to sparsity.**

One explanation for why more expressive embeddings, such as piecewise-linear (PLE) and periodic embeddings, work well is that they make irregular relationships between individual features and the target easier for an MLP to learn <d-cite key="grinsztajn2022why,gorishniy2022embeddings"></d-cite>. Such embeddings are now standard across modern tabular architectures such as RealMLP <d-cite key="holzmuller2024better"></d-cite>, TabM <d-cite key="gorishniy2025tabm"></d-cite>, and TabPack <d-cite key="gorishniy2026tabpack"></d-cite>.

Looking at sparsity explicitly lets us separate the choice of encoding from a property these models share. Even without a feature-specific transformation, a sparse first layer delays dense feature mixing <d-cite key="li2025feature"></d-cite> and breaks rotation invariance <d-cite key="grinsztajn2022why"></d-cite>, much like processing each feature separately does.

<figure class="essay-figure" id="fig-first-layer-embeddings">
  <iframe class="trajectory-frame" title="First-layer sparsity ablation and numerical feature embeddings" height="580" src="{{ 'assets/html/2027-04-30-on-the-role-of-sparsity/fig2-first-layer-embeddings.html' | relative_url }}"></iframe>
  <figcaption><strong>Figure 2.</strong> Starting from Figure 1, restricting the mask to the first layer recovers most of the gain while masking later layers does not — paralleling Linear–ReLU (LR) numerical embeddings, which act as a block-sparse first layer.</figcaption>
</figure>

### Connection to rotation invariance

Grinsztajn et al. <d-cite key="grinsztajn2022why"></d-cite> identify *rotation invariance* as one reason MLPs lag behind trees on tabular data. To show this, they multiply the features by a random orthogonal matrix, which mixes every column with all the others without losing any information. Tree-based models split on individual columns, so they lose accuracy once the original features are mixed. A dense MLP is barely affected, since its first layer can learn to undo the rotation: the training algorithm is rotation invariant. But this also means it treats the original columns no differently from any of their mixtures, even though in tabular data those columns are usually meaningful.

Theory suggests this matters most when the target depends on a few features, which is common for tabular data. Ng <d-cite key="ng2004feature"></d-cite> first showed that rotation-invariant algorithms need more data when many features are irrelevant. Warmuth et al. <d-cite key="warmuth2025"></d-cite> show that with noise, they tend to fit the noise, while algorithms that break rotation invariance pick up the sparse signal first. This setting is realistic: tabular targets are often noisy, and data uncertainty plays a large role in how tabular models behave <d-cite key="kartashev2025unveiling"></d-cite>. Li et al. <d-cite key="li2025feature"></d-cite> find a related bias in dense networks, which tend to average features.

A sparse first layer changes this. Its mask is fixed at initialization, so the first layer can no longer learn to undo an arbitrary rotation: the training algorithm stops being rotation invariant and starts to depend on the original columns. If this is where the gain comes from, it should disappear once the columns are rotated. **[Table 1](#table-rotation)** shows that **it does: on the original columns, sparsity wins on 9 of 17 datasets with no losses; after rotation, the gain is gone**.

<figure class="essay-figure" id="table-rotation">
  <iframe class="trajectory-frame" title="Rotation test across 17 datasets" height="150" src="{{ 'assets/html/2027-04-30-on-the-role-of-sparsity/rotation-test.html' | relative_url }}"></iframe>
  <figcaption><strong>Table 1.</strong> Rotation test across 17 datasets.
    <small class="technical-note" markdown="span">Numerical features only; models are tuned separately in each basis (Welch’s t-test over 10 seeds, $$\alpha = 0.05$$).</small>
  </figcaption>
</figure>

### How sparsity stacks with better architectures and optimizers

First-layer sparsity plays a similar role to numerical embeddings, and breaking rotation invariance can change which features a model learns first. This leaves a practical question. Does random sparsity still help when we improve optimization with Muon or use a model like TabM that already has another form of regularization through weight sharing?

We compare sparse and dense versions of each model on the same 17 datasets. For MLPs with and without numerical embeddings, we switch from AdamW to Muon on the dense backbone layers <d-cite key="jordan2024muon,gorishniy2026benchmarking"></d-cite>. Since Muon’s updates do not preserve a random mask, we mask only the first backbone layer. For ensembles, we test TabM, which shares weights across ensemble members, and TabM-Packed, which does not <d-cite key="gorishniy2025tabm,kartashev2025unveiling"></d-cite>. We also test TabM with PLE embeddings.

<figure class="essay-figure" id="table-practical">
  <iframe class="trajectory-frame" title="Fixed sparsity with numerical embeddings, TabM ensembles, and Muon" height="390" src="{{ 'assets/html/2027-04-30-on-the-role-of-sparsity/table1-practical.html' | relative_url }}"></iframe>
  <figcaption><strong>Table 2.</strong> Fixed random sparsity in MLPs, TabM ensembles, and Muon-trained models across 17 datasets.
    <small class="technical-note" markdown="span">Dense and Sparse report mean relative score over the plain AdamW MLP; Win/Tie/Loss and $$\Delta$$ compare each sparse variant against its own dense counterpart (Welch’s t-test over 10 seeds, $$\alpha = 0.05$$).</small>
  </figcaption>
</figure>

**[Table 2](#table-practical)** shows that **without numerical embeddings, sparsity still helps**. A sparse first layer improves the plain MLP even with Muon. In ensembles, sparsity closes the gap between TabM-Packed and dense TabM, and improves TabM itself. For the strongest models and optimization setups, numerical embeddings seem to cover most of the gain. Adding random sparsity does not improve Muon-trained MLPs with LR or PLE embeddings, or TabM with PLE. However, a sparse first layer is still worth exploring when parameter efficiency matters, as it limits feature mixing without adding a potentially costly embedding module.

## When and how sparsity helps

To analyze when sparsity helps, we turn to synthetic data where we know the data generator and can control the properties of the data directly. Our setup is inspired by Warmuth et al. <d-cite key="warmuth2025"></d-cite>, who analyze noisy sparse linear targets where rotation-invariant learners are suboptimal; here we look at a nonlinear version of that setting.

As a data generator, we use a masked four-layer MLP with irrelevant features, which can be viewed as a simplified version of the SCM-based generators used for tabular foundation models. Specifically, we sample 32 Gaussian features, pass them through the generator, and add small label noise. Masking the generator’s weights controls the *target sparsity*, appending up to 64 unseen columns controls the number of irrelevant features, and masking the trained MLP controls the *model sparsity*.

### Sparse models help when the target is sparse

Unsurprisingly, randomly masking weights does not help in general. When the target is dense and there are few irrelevant features, sparse masks noticeably hurt performance ([Figure 3](#fig-sparsity-grid)).

Sparsity only helps when the data itself is sparse: as the target becomes sparser or more irrelevant features are added, sparse models consistently outperform the dense baseline, and with more irrelevant columns they help across a wider range of target sparsity.

<figure class="essay-figure" id="fig-sparsity-grid">
  <iframe class="trajectory-frame" title="Test RMSE reduction by model and target sparsity" src="{{ 'assets/html/2027-04-30-on-the-role-of-sparsity/heatmap.html' | relative_url }}"></iframe>
  <figcaption><strong>Figure 3.</strong> Test RMSE reduction (%) relative to the tuned dense MLP. Positive values mean lower error.</figcaption>
</figure>

### Sparse models can learn the signal before relying on irrelevant inputs

In Warmuth et al. <d-cite key="warmuth2025"></d-cite>’s linear analysis, algorithms that break rotation invariance follow different training trajectories: they move toward the sparse target before fitting noise, so early stopping selects a much better solution. We look for a similar effect in MLPs and find that sparse models pick up informative features before relying heavily on irrelevant ones, giving early stopping a better checkpoint to select.

To measure feature importance, we use permutation importance: we shuffle a column and measure the resulting increase in training error. For an irrelevant column that the generator never used, the true target is unchanged, so any rise in error means the model has learned to rely on per-sample noise. In [Figure 4](#fig-trajectories), we keep the dataset and hyperparameters fixed across sparsity levels to isolate the effect of the mask; the left plot tracks the importance of informative versus irrelevant features up to the early-stopped checkpoint, and the right plot shows the corresponding test MSE over training.

<figure class="essay-figure" id="fig-trajectories">
  <iframe class="trajectory-frame" title="Interactive feature-learning trajectories" src="{{ 'assets/html/2027-04-30-on-the-role-of-sparsity/feature-trajectories.html' | relative_url }}" loading="lazy"></iframe>
  <figcaption><strong>Figure 4.</strong> Feature importance during training on a dataset with 95% target sparsity and 32 irrelevant inputs.</figcaption>
</figure>

Increasing model sparsity shifts the training trajectory away from irrelevant features: the model learns informative inputs while relying much less on noise, so early stopping reaches a lower test MSE than the dense baseline. Pushing sparsity too far, however, also suppresses the importance of informative features — at that point, ignoring noise is no longer enough, and test error rises above the dense model’s.

In short, **fixed sparsity helps when the target itself is sparse or the input contains irrelevant features, because it lets the model pick up the signal before it starts fitting noise**.

## Conclusion

We highlighted fixed random weight sparsity as a simple and underexplored inductive bias for tabular MLPs. Despite requiring only a lightweight implementation change, sparsity consistently improves plain MLP-based models, closing a gap in the architectural toolbox of tabular DL. Our results further show that most of this benefit comes from the first layer, revealing a connection between sparse MLPs and numerical feature embeddings: both delay dense feature mixing, break the rotation invariance of standard MLPs, and preserve feature-wise structure early in the network. On controlled synthetic data, sparsity helps when the target itself is sparse or many inputs are irrelevant, and shifts training trajectories so models pick up informative features before fitting noise.

**Limitations**. We do not claim that sparsity is a new state-of-the-art method: in strong architectures with numerical embeddings or stronger optimization algorithms, additional random sparsity can become redundant. Rather, sparsity is valuable as a simple baseline for plain tabular MLPs, as a more parameter-efficient way to reduce feature mixing and break rotation invariance, and as a lens for understanding the benefits of sparse components in tabular MLPs.
