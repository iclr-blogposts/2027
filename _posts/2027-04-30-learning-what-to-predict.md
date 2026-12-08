---
layout: distill
title: "Learning What to Predict: When Unsupervised Learning Defines the Supervised Learning Problem"
description: >
  What happens when we have enough data to build a machine learning model, but we do not yet know what it should predict? This post uses synthetic examples to show how survey clustering can define candidate targets and how a separate behavioral model can test whether those targets are recoverable from features available at inference time.
date: 2027-04-30
future: true
htmlwidgets: true
authors:
  - name: Anonymous
bibliography: 2027-04-30-learning-what-to-predict.bib
toc:
  - name: "The Missing Piece Was the Target"
  - name: "Target Discovery: Using Surveys and Clustering to Define Labels"
  - name: "Target Recoverability: Testing Whether Behavioral Features Recover Those Labels"
    subsections:
      - name: "Preventing leakage across stages"
      - name: "Dual-stage evaluation metrics"
  - name: "Interactive Experiment: Exploring Varying Degrees of Behavioral Signal"
    subsections:
      - name: "Synthetic Data-Generating Process (DGP)"
      - name: "What the interactive visualization demonstrates"
      - name: "Experimental configuration"
  - name: "Practical Lessons: Three Questions Practitioners Should Ask"
    subsections:
      - name: "Is the target meaningful and reproducible?"
      - name: "Is the target recoverable at inference time?"
      - name: "Is the target useful for the downstream decision?"
---

## The Missing Piece Was the Target

Most introductions to supervised machine learning begin with a familiar setup: a feature matrix $$ X $$, a target variable $$ y $$, and a model $$ f $$ that learns a mapping $$ f:X\to y $$. In practice, however, defining $$ y $$ can be one of the most challenging parts of building a machine learning system.

This problem arises in predictive audience intelligence. The objective in this example is to understand distinct types of entertainment fans and develop scalable audience models that could support more relevant advertising strategies.

Entertainment franchises create complex ecosystems of consumer engagement. People interact with them across movies, television shows, streaming platforms, merchandise, games, and online communities. Yet observable interactions alone do not answer a fundamental question: *what constitutes a fan?*

Consider two consumers who have watched the same film and purchased similar merchandise. One might be a long-time enthusiast with a deep emotional attachment to the franchise. The other might be a parent whose engagement is driven entirely by their child's interests. Their observable digital footprints look nearly identical, but their underlying motivations are completely different.

This creates a modeling bottleneck that cannot be resolved simply by collecting more behavioral logs or selecting a more expressive classifier. Before training a predictive model, we first need to discover what meaningful categories of fandom exist in the first place.

The missing piece in this setting is the target. Solving this requires decoupling target definition from target prediction: using a high-signal, human-informed feature view ($$ S $$) to discover latent segments via unsupervised learning, and then testing whether a scalable behavioral view ($$ X $$) can recover those segments via supervised learning.

## Target Discovery: Using Surveys and Clustering to Define Labels

A conventional approach to audience segmentation begins by clustering users directly on observable behavioral features $$ X $$. While useful for grouping similar activity levels, behavioral clustering discovers patterns in *what people do*, not *why they do it*.

To capture underlying intent, we can incorporate survey-informed data into the target discovery process. Rather than imposing a top-down taxonomy of fandom, the goal is to collect structured responses covering motivations, emotional attachment, social influence, and engagement habits. Survey responses provide a privileged view of the individual that is rich in psychological signal, even if this view is impossible to obtain at platform scale. <d-cite key="vapnik2009privileged"></d-cite>

Formally, let $$ S\in \mathbb{R}^{n\times d_{s}} $$ represent a matrix of encoded survey features for $$ n $$ respondents across $$ d_{s} $$ survey dimensions. An unsupervised learning algorithm partitions these respondents into $$ K $$ latent groups based on structural similarity in survey space. For instance, K-means clustering <d-cite key="macqueen1967some"></d-cite> seeks cluster centroids $$ \{\mu _{1},\dots ,\mu _{K}\} $$ that minimize the within-cluster sum of squares:

$$
\min_{\{\mu _{k}\}_{k=1}^{K}} \sum_{i=1}^{n} \min_{k\in \{1,\dots ,K\}} \Vert s_{i}-\mu _{k}\Vert _{2}^{2}
$$

However, the mathematical output of a clustering algorithm is not automatically a meaningful taxonomy. A cluster index such as Cluster 2 carries no intrinsic semantics. Inspect cluster centroids, examine which survey dimensions drive separation, and test sensitivity to feature scaling and initialization. These checks assess interpretability and reproducibility. Construct validity requires separate evidence that the proposed interpretation captures the intended concept. <d-cite key="cronbach1955construct,luxburg2010stability"></d-cite>

In an entertainment context, this discovery phase might surface distinct archetypes such as:

- **Deep Enthusiasts:** High emotional attachment, lore knowledge, and sustained cross-platform engagement.

- **Occasion-Driven Viewers:** Engagement spikes around major theatrical releases or cultural moments, with low baseline activity.

- **Household / Family Buyers:** High merchandise or ticket purchasing driven by children or household members rather than personal affinity.

- **Casual Consumers:** Low emotional attachment and sporadic engagement confined to individual titles.

(These archetypes are illustrative examples. The synthetic experiment below uses a separate set of survey-cluster names.)

The crucial shift is that these categories emerge empirically from human-informed data rather than arbitrary behavioral thresholds. The resulting cluster assignments become candidate target labels $$ y_{i}=g(s_{i}) $$ for downstream supervised learning. Crucially, these labels are not objective ground truth; they are operational definitions shaped by survey design, feature representation, and clustering assumptions. <d-footnote>Weak supervision is another way to construct training labels without direct annotation. It uses different sources of supervision. <d-cite key="ratner2017snorkel"></d-cite></d-footnote>

## Target Recoverability: Testing Whether Behavioral Features Recover Those Labels

Discovering meaningful segments in survey space solves only half the problem. Surveys are expensive and limited to a small sample of respondents, whereas advertising and recommendation systems must operate across millions of users using routinely logged behavioral signals.

This motivates a two-stage cross-view learning architecture:

**Stage 1 (Target Discovery in Survey Space):** Learn a clustering function $$ g:\mathbb{R}^{d_{s}}\to \{1,\dots ,K\} $$ on survey representations $$ S $$ to assign segment labels $$ y_{i}=g(s_{i}) $$.

**Stage 2 (Target Recovery in Behavioral Space):** Pair those derived labels with behavioral feature vectors $$ x_{i}\in \mathbb{R}^{d_{x}} $$ for the same respondents, and train a supervised classifier $$ f:\mathbb{R}^{d_{x}}\to \Delta ^{K-1} $$ to estimate posterior segment probabilities:

$$
\hat{p}_{ik}=[f(x_i)]_k\approx P(y_i=k\mid x_i),\qquad k\in\{1,\ldots,K\}.
$$

During inference, survey data $$ s_{i} $$ is no longer required. The classifier maps observable behavioral logs directly to estimated probabilities of membership in the survey-defined segments.

{% include figure.liquid path="assets/img/2027-04-30-learning-what-to-predict/hybrid-learning-workflow.svg" class="img-fluid block mx-auto" alt="Training clusters discovery surveys, assigns labels to paired training behavior, and fits a classifier. Inference applies the frozen classifier to behavior alone." avoid_scaling=true max-width="566px" %}

<div class="caption text-center">Figure 1. Survey-based target discovery, training on paired behavioral features, and behavioral-only inference.</div>

### Preventing leakage across stages

A two-stage pipeline introduces subtle data-leakage risks that standard cross-validation can miss. If the clustering model $$ g $$ is fitted on the entire survey dataset before splitting into train and test sets, held-out respondents have already influenced the cluster centroids and label definitions.

To evaluate both stages cleanly, we partition the survey-linked population into three disjoint subsets:

- **Discovery Set (**$$ \mathcal{D}_{disc} $$**):** Used exclusively to fit survey preprocessing, choose $$ K $$ if it is tuned, and learn the clustering rule $$ g $$.

- **Supervised Training Set (**$$ \mathcal{D}_{train} $$**):** Labels are generated using the *frozen* clustering rule $$ y_{i}=g(s_{i}) $$, and the classifier $$ f $$ is trained on pairs $$ (x_{i},y_{i}) $$.

- **Holdout Evaluation Set (**$$ \mathcal{D}_{eval} $$**):** Used to evaluate the frozen end-to-end pipeline without refitting either $$ g $$ or $$ f $$.

{% include figure.liquid path="assets/img/2027-04-30-learning-what-to-predict/data-partitions.svg" class="img-fluid block mx-auto" alt="A 40–40–20 split into independent discovery, training and holdout groups. The common holdout is used for both agreement and prediction evaluation." avoid_scaling=true max-width="614px" %}

<div class="caption text-center">Figure 2. The three splits contain 2,400, 2,400, and 1,200 respondents. All fitting uses discovery or training records.</div>

### Dual-stage evaluation metrics

Because failure can occur at either stage, evaluation must separate **target reproducibility** from **target recoverability**:

- **Reproducibility (Stage 1):** Fit a separate survey scaler and clustering model on the training surveys, then compare both frozen assignments on $$ \mathcal{D}_{eval} $$. Adjusted Rand Index (ARI) measures agreement after adjustment for chance. A value near 1 indicates close agreement between these partitions, while a value near 0 indicates chance-level agreement under its reference model. <d-cite key="hubert1985comparing"></d-cite>

- **Recoverability (Stage 2):** On $$ \mathcal{D}_{eval} $$, we evaluate how well $$ f(x_i) $$ recovers $$ g(s_i) $$. Macro-F1 gives equal weight to each segment's F1 score. Per-class precision and recall, accuracy, and the confusion matrix provide complementary information. <d-cite key="sokolova2009systematic"></d-cite> Probability calibration is a separate check and is outside this demonstration. <d-cite key="guo2017calibration"></d-cite>

## Interactive Experiment: Exploring Varying Degrees of Behavioral Signal

A stable, interpretable clustering in survey space does not guarantee a learnable target in behavioral space. If two segments differ in motivation ($$ s_i $$) but have identical distributions of inference-time behavior ($$ x_i $$), those features cannot distinguish individuals in those segments beyond their prior frequencies. Mutual information $$ I(Y;X) $$ describes dependence between survey-derived labels and behavioral inputs. The experiment estimates classification performance without estimating mutual information.

To make this boundary concrete, consider a controlled synthetic experiment modeling two views of a latent consumer population.

### Synthetic Data-Generating Process (DGP)

Suppose each individual $$ i $$ belongs to one of $$ K=4 $$ latent consumer archetypes $$ z_i\in\{1,2,3,4\} $$ with distinct motivational profiles and prevalences 35%, 30%, 22%, and 13%. We generate two coupled feature views for each individual:

**Fixed Survey View** ($$ s_i\in\mathbb{R}^{d_s} $$): Six survey responses begin with a latent-profile mean $$ \mu_{z_i}^{(s)} $$, independent per-item noise, and a shared response-style draw $$ b_i $$:

$$
s_i=\operatorname{clip}_{[1,5]}\!\left(\operatorname{round}\left(\mu_{z_i}^{(s)}+\epsilon_i^{(s)}+b_i\mathbf{1}\right)\right),
$$

$$
\epsilon_i^{(s)}\sim\mathcal{N}(0,0.74^2I),\quad b_i\sim\mathcal{N}(0,0.27^2).
$$

The survey dimensions are narrative interest, emotional attachment, collecting interest, community participation, viewing motivation, and interest in new experiences. The fitted survey clusters are described as Casual Viewers, Story Enthusiasts, Collectors, and Community Fans using their discovery-set centroids. Their names describe survey signatures. ARI compares the two fitted rules, independently of the generator’s latent labels.

**Parameterized Behavioral View** ($$ x_i\in\mathbb{R}^{d_x} $$): Behavioral signal strength $$ \alpha\in[0,1] $$ scales a latent-profile mean in an intermediate activity vector $$ u_i $$:

$$
u_i=\alpha\mu_{z_i}^{(x)}+\sqrt{1-\alpha^2}\,\eta_i+a_i\lambda+0.32\,\xi_i.
$$

Here $$ \eta_i $$ and $$ \xi_i $$ are independent standard normal vectors, $$ a_i $$ is a standard normal activity draw, and $$ \lambda $$ is a fixed loading vector. For each proxy $$ j $$, use fixed offsets $$ m_j $$ and caps $$ c_j $$:

$$
v_{ij}=(m_j+1)\exp(0.75u_{ij})-1,
$$

$$
x_{ij}=\operatorname{clip}_{[0,c_j]}\!\left(\operatorname{round}(v_{ij})\right).
$$

The seven proxies describe sessions, viewing days, merchandise purchases, searches, time since last visit, community interactions, and browsing categories. Within a seed, all underlying draws and survey records are held fixed. Varying the signal changes both the latent term and the weight on the fixed idiosyncratic noise draw. At zero signal the behavior features contain no intended latent-profile term.

### What the interactive visualization demonstrates

In the interactive simulation below, the survey view $$ S $$ and the Stage 1 clustering model $$ g $$ remain fixed while you vary behavioral signal strength $$ \alpha $$. The experiment fits a standard scaler and multinomial logistic regression on behavioral inputs from the supervised-training respondents. Each projection uses its own PCA fit on the corresponding non-holdout split. The panels show the same 1,200 held-out people and use the same survey-derived colors. The two-dimensional views are illustrative, and the classifier uses the full behavioral feature vector.

~~~text
g = fit_survey_scaler_and_kmeans(discovery.survey, K=4)
g_replica = fit_survey_scaler_and_kmeans(training.survey, K=4)
y_train, y_holdout = g(training.survey), g(holdout.survey)
survey_ari = ARI(y_holdout, g_replica(holdout.survey))
for signal in signal_grid:
    X = build_behavior(fixed_draws, signal)
    f = fit_behavior_scaler_and_logistic_regression(X.training, y_train)
    report(survey_ari, macro_f1(y_holdout, f.predict(X.holdout)))
~~~

- **Low Behavioral Signal** ($$ \alpha=0 $$): The four groups overlap in the behavioral projection. At seed 42, holdout Macro-F1 is 0.151, compared with 0.129 for the majority baseline and 0.246 for the class-frequency random baseline. These finite-sample scores also reflect how each prediction rule distributes its guesses.

- **Intermediate Signal** ($$ \alpha=0.40 $$): At seed 42, recall is 71% for Casual Viewers and 8% for Community Fans. Overall accuracy can obscure these differences, which the row-normalized confusion matrix makes visible.

- **High Behavioral Signal** ($$ \alpha=1 $$): At seed 42, holdout Macro-F1 reaches 0.813. The improved agreement is with the frozen survey-based labels.

The central takeaway from the simulation is structural: survey-cluster reproducibility and behavioral predictability are distinct empirical properties. Agreement between survey rules stays fixed as behavioral recovery changes in this experiment.

<div class="l-page">
  <iframe class="block mx-auto"
    src="{{ 'assets/html/2027-04-30-learning-what-to-predict/target-recoverability.html' | relative_url }}"
    title="Can a Reproducible Target Always Be Predicted? Interactive experiment"
    frameborder="0"
    height="760"
    width="100%"
  ></iframe>
</div>

<div class="caption text-center">Figure 3. Seed 42. Survey coordinates and ARI are fixed. The slider changes the behavioral projection, Macro-F1, accuracy, and the confusion matrix. Matrix rows are survey assignments; cells show the share of each row predicted as each segment.</div>

Across 20 independent simulation seeds (42–61), mean holdout Macro-F1 was 0.159 ± 0.018 at zero signal, 0.370 ± 0.015 at signal strength $$ \alpha=0.50 $$, and 0.813 ± 0.010 at full signal (mean ± sample SD). Mean survey ARI was 0.966 ± 0.010 across seeds (range 0.943–0.980). The majority and class-frequency random baselines were 0.128 ± 0.004 and 0.249 ± 0.001, respectively. The majority rule always predicts the largest training class. The random rule draws independently from training class frequencies and averages 128 draws per seed. Both are evaluated on the same holdout labels as the classifier. Survey ARI is constant across signal strengths within each seed by construction: the survey records, fitted survey rules, and holdout respondents stay fixed.

At zero signal, pooling the holdouts across all 20 simulation seeds (42-61), logistic regression’s argmax assigned 90.0% of holdout cases to Casual Viewers, the largest class, even though 34.4% carried that label. Without intended behavioral signal, class imbalance makes the largest class the most likely prediction for most cases. The frequency baseline guesses all four classes, giving the smaller classes more chance matches and a higher Macro-F1. As a diagnostic, sampling from the same fitted probabilities instead of taking the argmax gave mean Macro-F1 of 0.250 across the 20 seeds and 128 draws per seed.

{% include figure.liquid path="assets/img/2027-04-30-learning-what-to-predict/signal-sweep.svg" class="img-fluid block mx-auto" alt="Two panels show Macro-F1 increasing as signal strengthens and survey ARI remaining constant across signal settings. Shading shows one standard deviation over 20 seeds." avoid_scaling=true max-width="614px" %}

<div class="caption text-center">Figure 4. The sweep covers 21 signal settings from 0 to 1 in steps of 0.05. The shaded bands show one sample SD across synthetic seeds. Confidence intervals and production uncertainty are outside the scope of this experiment.</div>

### Experimental configuration

**Feature order.** Survey: Narrative interest, Emotional attachment, Collecting interest, Community participation, Viewing motivation, New experiences. Behavior: Content sessions, Viewing days, Merchandise purchases, Related searches, Days since last visit, Community event interactions, Browsing categories.

~~~text
Latent-profile weights: [0.35, 0.3, 0.22, 0.13]
Survey means, one row per latent profile:
  [2.7, 2.2, 1.7, 1.7, 2.9, 2.3]
  [4.5, 4.3, 2.4, 2.4, 4.3, 3.8]
  [3.3, 3.5, 4.6, 2.4, 3.4, 4.0]
  [3.6, 4.0, 2.7, 4.6, 3.7, 4.3]
Behavior means, same latent-profile order:
  [-0.55, -0.35, -0.45, -0.5, 0.55, -0.35, -0.5]
  [0.75, 0.75, -0.2, 0.55, -0.4, -0.12, 0.3]
  [0.1, -0.05, 1.15, 0.45, 0.02, -0.12, 0.5]
  [0.42, 0.35, 0.23, 0.7, -0.32, 1.3, 0.65]
Offsets: [9, 6, 1, 4, 7, 1, 4]
Caps: [120, 30, 30, 90, 30, 40, 18]
Activity loadings: [0.52, 0.48, 0.2, 0.36, -0.48, 0.2, 0.42]
~~~

These are generator parameters. The four displayed segment names are assigned to the fitted survey centroids using relative survey signatures. The one-to-one mapping maximizes the sum of the four signature scores over permutations of the centroids. For centered survey coordinates, the signatures are negative mean score, mean of narrative and attachment minus 0.30 times mean of collecting and community, collecting minus 0.30 times mean of narrative and community, and community minus 0.30 times mean of collecting and narrative.

**Randomness and splits.** For seeds 42–61, NumPy SeedSequence spawns separate PCG64 streams for survey generation, behavior generation, and the 40/40/20 respondent permutation. Each seed generates latent profiles and behavior draws for 10,000 records to preserve the generator's draw order. Only the first 6,000 have survey records and enter the analysis. The frequency baseline uses SeedSequence([seed, 2907]) for its 128 draws per seed.

**Fitting.** StandardScaler centers and standardizes the permitted training features. Discovery and replication use Lloyd K-means with four clusters, k-means++ initialization, 16 initializations, 300 maximum iterations and tolerance 0.0001. Random states are seed and seed + 1, respectively. Behavioral prediction uses multinomial logistic regression with L-BFGS, L2 regularization (C = 1), an intercept, no class weighting, tolerance 0.0001 and at most 500 iterations. Predicted labels use probability argmax. Both PCAs use two components and the full SVD, fit on discovery surveys or training behavior as appropriate. Macro-F1 averages all four classes and assigns zero where the per-class F1 is undefined.

**Software.** Python 3.13.5. numpy 2.3.5, pandas 2.3.3, scikit-learn 1.7.2, threadpoolctl 3.6.0, plotly 6.3.0.

## Practical Lessons: Three Questions Practitioners Should Ask

Even when discovered targets are reproducible and behaviorally recoverable, predictive accuracy is still not the final objective. In advertising, accurately identifying a "Deep Enthusiast" does not prove that targeting them with a specific ad campaign will generate incremental conversions. Highly engaged fans may purchase merchandise organically without ad exposure. Predictive classification estimates $$ P(y_{i}=k\mid x_{i}) $$, whereas downstream decisions depend on causal lift or utility improvement.

Whether they are defining customer personas, patient phenotypes, or learner profiles, practitioners building two-stage target discovery pipelines should ask three questions before scaling.

{% include figure.liquid path="assets/img/2027-04-30-learning-what-to-predict/three-tests-of-target-discovery.svg" class="img-fluid block mx-auto" alt="The Three Tests of Target Discovery. Target discovery asks about construct validity, interpretability, clustering stability, independent agreement and domain validation. Recoverability asks about inference-time signal, holdout performance and calibration. Decision utility asks whether acting on predictions improves outcomes in controlled experiments. Passing one test does not guarantee passing the next." avoid_scaling=true max-width="540px" %}

<div class="caption text-center">Figure 5. Three distinct validation tests for machine learning systems with discovered targets. Target reproducibility, recoverability and downstream decision utility require separate evidence.</div>

### Is the target meaningful and reproducible?

Do the unsupervised segments reflect genuine, interpretable domain structure rather than artifacts of scaling, outliers, or arbitrary $$ K $$ selection? Compare out-of-sample assignments with ARI and inspect the cluster profiles. Evaluate the interpretation against independent domain evidence before treating cluster IDs as labels.

### Is the target recoverable at inference time?

Does the operational feature space $$ X $$ contain enough signal to predict the discovered labels reliably across all segments, including the smallest classes? Evaluate on a strictly held-out split where the clustering model is frozen, tracking Macro-F1, calibration, and robustness to survey sampling bias.

### Is the target useful for the downstream decision?

Does acting on the predicted segment probabilities improve real-world outcomes compared to simpler baselines? Verify decision utility through controlled experiments (such as randomized A/B tests) rather than assuming offline classification metrics translate directly into impact.

This synthetic experiment illustrates how the two evaluations can diverge. In practice, survey respondents may differ from the people a model will score, and segment definitions can drift over time. Hard clustering can hide overlapping motivations. A behavioral model recovers the labels defined by a survey and clustering rule. Claims about what people actually intend require separate evidence.

Machine learning is often framed as learning a mapping from inputs to outputs. Yet in many applied settings, we first have to discover, formalize, and test the output. Treating target discovery, target recoverability, and decision utility as separate empirical hurdles ensures we do not just build models that predict well, but models that predict something worth knowing.

*Disclosure: The digital advertising scenario motivates the methodology discussed in this post. The experiment uses only synthetic data and does not disclose proprietary datasets, production taxonomies, or commercial model performance.*
