---
layout: distill
title: "Mechanistic Interpretability When the Target Is Known: The Case of Prior-Data Fitted Networks"
description: >-
  Tabular foundation models such as TabPFN have spread quickly through applied work, replacing classical estimators like logistic regression and gradient boosting, yet little is known about how they arrive at their predictions. The interpretability tools developed for language models carry over to these prior-data fitted networks (PFNs), and they show that two models of equal accuracy can behave like different classical estimators, TabPFN like a kernel smoother with a learned kernel and TabICL like a nearest-centroid classifier. Furthermore, a PFN is trained to approximate the posterior predictive distribution of a chosen prior, and for simple priors that distribution can be computed exactly, so an interpretability result can be checked against the ground truth. We show this on a Gaussian process prior, where the layer-by-layer readouts can be scored against the exact posterior and linear probes recover the exact posterior mean and log variance from the middle of the network.
date: 2027-04-30
future: true
htmlwidgets: true

# on narrow screens, wide equations and tables scroll sideways instead of being clipped
_styles: >
  d-article .l-body figure { margin-bottom: 8px; }
  d-article mjx-container[display="true"] { overflow-y: hidden; }
  d-article p.callout { border-left: 3px solid #2a9d8f; background: #f2f8f7; padding: 14px 18px; border-radius: 0 6px 6px 0; margin: 1.6em 0; }
  html[data-theme=dark] d-article p.callout { border-left-color: #21b39a; background: #1f2a29; }
  d-article p mjx-container:not([display]) { font-size: 92% !important; }
  @media (max-width: 768px) {
    d-article mjx-container[display="true"] { overflow-x: auto; overflow-y: hidden; max-width: 100%; font-size: 90%; }
    d-article table { display: block; overflow-x: auto; }
    d-article table th, d-article table td { font-size: 13px; }
  }

# anonymize when submitting
authors:
  - name: Anonymous

# do not fill this in until the post is accepted (camera-ready)
# authors:
#   - name:
#     affiliations:
#       name:

# must be the exact same name as the blogpost
bibliography: 2027-04-30-interpreting-pfns.bib

# TOC names must match the section headings below exactly.
toc:
  - name: "What are these prior-data fitted networks?"
  - name: "Triad of questions"
  - name: "Anatomy of Transformer for Mechanistic interpretability"
  - name: "What they compute"
  - name: "How they compute it"
  - name: "Where they hold information"
  - name: "What changes from language models to PFNs"
---
This post is for you if you are:

1. a tabular foundation model or PFN researcher wondering why two models with the same accuracy behave (and fail) so differently;
1. a mechanistic interpretability researcher looking for a transformer with an exact mathematical target, where your tools give explanations that can be checked mathematically instead of judged by plausibility;
1. a statistician moving to tabular models and wondering what they actually compute (spoiler: it is closer to classical statistics than you might expect).

If you are in (1), feel free to skip the [PFN primer](#what-are-these-prior-data-fitted-networks) and jump straight to [Mechanistic interpretability](#anatomy-of-transformer-for-mechanistic-interpretability) or [What they compute](#what-they-compute). If you are in (2), read the short [PFN setup](#what-are-these-prior-data-fitted-networks) and skip the [interpretability overview](#anatomy-of-transformer-for-mechanistic-interpretability).

If you burn some GPU hours and run TabPFN and TabICL on the same test sets, you will find them reaching almost the same accuracy. Biloš et al. <d-cite key="bilos2026mechanistic"></d-cite> found exactly this: across 49 classification datasets, TabPFN v2 and TabICL v2 reach nearly identical accuracy, 0.854 and 0.864. One possible explanation is that both are prior-data fitted networks (PFNs), transformers trained to do Bayesian prediction. However, this cozy closeness shatters as soon as you look at how they behave. Look inside, and TabPFN's prediction works like a kernel smoother whose kernel the network has learned, while TabICL acts like a nearest-centroid classifier. This also implies they fail in different ways, even though their accuracy is the same. TabPFN relies on the few training rows it finds most similar to the test row, so a handful of wrong labels in exactly those rows can flip its answer. TabICL compares the test row with the average of each class, so a few wrong labels barely move it. But if an average no longer describes its class, TabICL gets into trouble.

Interest in these models is growing fast, mainly because single pre-trained tabular foundation models have started replacing logistic regression, random forests, and gradient boosting in applied studies <d-cite key="xu2026aki,schmidinger2026kriging"></d-cite>. But before fully relying on a new estimator, one would want to understand what it does with the data. For a PFN (which these tabular foundation models actually are) that is hard to say. The prediction comes out of one forward pass through a large transformer, without any per-task fitted parameters to inspect.

Incidentally, language models have raised the same problem earlier, and a full blown field has grown up around it. Mechanistic interpretability researchers inspect  a trained network and ask which computations its intermediate layers might be carrying out. The set of tools built by that community works on any transformer, PFNs included, and over the past two years they have been applied to TabPFN and related models as well. For a statistician, these interpretability results are of interest as they show what kind of estimator a PFN turns out to be. But, an often missed salient detail for interpretability research is that these PFNs offer something LLMs lack. For an LLM trained on text, the ground truth of correct operation does not exist as nobody can say what the correct computation an LLM should be doing. However, a PFN's training target is the posterior predictive distribution (PPD) of a chosen prior, and for many simple priors that target can be computed exactly. Therefore, an interpretation can finally be checked against the right answer instead of judged by how plausible it looks.

## What are these prior-data fitted networks?

A PFN is a transformer trained to perform Bayesian prediction <d-cite key="muller2022pfn"></d-cite>. You first choose a prior over datasets that you can sample from, such as a Gaussian process with fixed hyperparameters or a distribution over randomly generated causal models. Training then repeats a single step: draw a dataset from the prior, split it into a labelled context $$ D_{\text{train}} $$ and a held-out query $$ (x, y) $$, and train the network, with parameters $$ \theta $$, to predict $$ y $$ from $$ x $$ and $$ D_{\text{train}} $$ under negative log-likelihood (standard cross-entropy for discrete labels). Averaged over draws from the prior, this loss splits cleanly into two terms:

$$
\begin{aligned}
\mathcal{L}(\theta) &= \mathop{\mathbb{E}}_{D_{\text{train}},\,x,\,y}\Big[-\log q_\theta\big(y \mid x, D_{\text{train}}\big)\Big] \\
&= \mathop{\mathbb{E}}_{D_{\text{train}},\,x}\Big[\mathrm{KL}\big(p(\cdot \mid x, D_{\text{train}}) \,\big\|\, q_\theta(\cdot \mid x, D_{\text{train}})\big)\Big] + C,
\end{aligned}
$$

where $$ p(\cdot \mid x, D_{\text{train}}) $$ is the exact posterior predictive distribution of the prior and $$ C $$ is a constant that depends only on the prior, not on $$ \theta $$. With enough network capacity and training draws, the minimiser matches $$ p(\cdot \mid x, D_{\text{train}}) $$ exactly. However, in practice, a trained network approximates the PPD. You pay the cost of Bayesian inference once during pretraining, so at test time the model takes a new dataset as its context and returns a predictive distribution for a query point in one forward pass, without any per-task fitting or MCMC sampling.

TabPFN <d-cite key="hollmann2023tabpfn,hollmann2025tabpfn"></d-cite> and TabICL <d-cite key="qu2025tabicl"></d-cite> bring this idea to tables, using priors built from synthetic data generators. That line of work has grown into what are now called tabular foundation models, and much of what follows applies to them as well. For this blog, we keep the focus on PFNs here because they make the target $$ p(\cdot \mid x, D_{\text{train}}) $$ explicit.

## Triad of questions

Since PFNs are estimators, it is natural to ask three fundamental questions we would ask of any estimator, such as a kernel smoother or a Gaussian process.

- **What do they compute?** How closely do these tabular foundation models match classical estimators such as kernel smoothers, and what makes them different?
- **How do they compute the prediction?** PFNs are multilayer stacks of attention-MLP blocks. Does the prediction build up gradually from one layer to the next, or does it appear at a single stage?
- **Where do they store information about the data and the prior?** Assuming PFNs behave like Bayesian predictors, their hidden states should carry the quantities a Bayesian update needs, such as summary statistics of the data. Which layers hold them, and in what form?

The mechanistic interpretability (aka mech interp hereafter) community has asked the first two questions of LLMs for years, and its tools can be applied to PFNs as well, with little change. But the third question is different as in a PFN, the prior can tell us  which internal quantities might store specific information and also in what form information might be there.

## Anatomy of Transformer for Mechanistic interpretability

The starting point of mech interp work is a particular way of looking at a transformer <d-cite key="elhage2021framework"></d-cite>. In a transformer, every input token carries a vector through the network, from the first layer to the last. Each attention or feed-forward block reads this vector, computes something from it, and adds the result back instead of overwriting what came before. So the vector at any depth is the running sum of the input embedding and all the updates made up to that point. This running sum is called the **residual stream**. Because it builds up by addition, you can decode the residual stream at a middle layer and often see a working answer taking shape. Inside each layer, attention heads move information between tokens by computing weights over the other tokens and adding in a weighted combination of their vectors. A feed-forward block then processes each token separately, working on what attention has just gathered into it.

Unlike LLMs which read a line of words, a table is a grid making each cell of table a token in TabPFN, with the test row's label cell starting out empty. Within a layer, attention first runs across the features of each row (i.e. columns) to combine a data point's own values, and then across the rows of each column so different data points can compare themselves. First one is called feature attention and second one is sample attention. Test rows attend only to training rows, not among themselves. Finally, the prediction is read from the vector of the test row's label cell after the last layer. The [figure below](#transformer-widget) steps through this.

<div class="l-body" id="transformer-widget">
  <iframe src="{{ 'assets/html/2027-04-30-interpreting-pfns/transformer.html' | relative_url }}" frameborder="0" scrolling="no" height="470px" width="100%" style="height: min(470px, calc(57vw + 110px));"></iframe>
</div>

Once you view a transformer as a residual stream, most mech interp tools come down to three kinds of analysis:

- **Probing** reads the residual stream. A probe is simply a small classifier or regressor, usually linear, trained to predict a target quantity from a layer's (or at best from a set of layers) hidden states. If it has low error that target quantity is considered to be represented there. Importantly, this only shows the information is present (existence), not that the model uses it (causality).
- **Intervention** writes to the residual stream. You change the vector at some layer, for example by swapping in the vector the model computed for a different input, and check how the output changes. If the output moves, the model actually uses that part of the computation. This tests causality, which probing cannot.
- **Circuit tracing** zooms in on the parts that write to the stream, mostly attention heads. It looks for a small set of heads that together carry out one identifiable step, such as the induction heads that copy an earlier token <d-cite key="olsson2022induction"></d-cite> or the 26 heads GPT-2 small uses to work out who receives an object in a sentence <d-cite key="wang2022ioi"></d-cite>. Circuits are usually confirmed with interventions, and they show how a step is computed, not just where.

Now let's turn these tools on our three questions. What changes from language models is that a PFN has mathematical rules it ought to obey. For simple priors, its posterior is known in closed form. For any exchangeable prior, its predictions must also be internally consistent, which means two things an exact Bayesian predictor must satisfy. First, the order of the data should not matter: shuffling the context rows, or changing the order in which you condition on new points one at a time, should leave the joint prediction unchanged. Second, the current prediction should equal the average of the predictions the model would make after seeing one more point drawn from that same prediction, so new data is not expected to push it in any particular direction (the martingale property of Bayesian updating). We come back to these checks [later](#consistency-checks).
{: #bayes-checks .callout}

## What they compute

In LLMs, the best-known results of mech interp are circuits, small groups of heads that together carry out one identifiable step. For PFNs, the clearest finding so far is closer to classical statistics which we saw at the start: TabPFN and TabICL reach the same accuracy by acting like two different estimators. Opening the two networks shows how that split happens.

Start with TabPFN, where the evidence comes from Biloš et al. <d-cite key="bilos2026mechanistic"></d-cite>. At layer 9, the attention across samples becomes sharp, so that each test row puts most of its weight on a few training rows, and this is the sharpest layer on all 49 classification datasets they test. Using the attention weights of that layer for a weighted vote over the training labels reproduces TabPFN's predicted class probabilities with an average correlation of 0.89. It also passes an intervention test: when the layer-9 attention is replaced with uniform weights, accuracy drops from 0.87 to 0.49, close to the rate of always predicting the majority class.

A statistician in you will recognise this readout. The Nadaraya–Watson estimator <d-cite key="nadaraya1964,watson1964"></d-cite> predicts at a query point by averaging the training labels with weights given by a kernel. An attention head averages vectors with softmax weights computed from similarities between tokens. The two have the same form, with a learned similarity in place of a fixed kernel. The similarity at layer 9 is built by all the layers before it, and it is not a plain distance on the final features, where five nearest neighbours reach only 0.547 ([table below](#readout-table)). TabPFN's prediction is a kernel smoother whose kernel the network has learned. The comparison with Nadaraya–Watson is ours, since Biloš et al. present the vote as a rule that reproduces the model's behaviour. It also fits a theoretical result of Nagler <d-cite key="nagler2023statistical"></d-cite>, that the bias of a PFN can vanish only if the predictor becomes local around the test point, and sharp attention on a few training rows is one way to become local.

TabICL gets to the same accuracy by a different route. Biloš et al. find no sharp attention layer in it. Its final representation is instead clustered by class, and assigning each test row to the nearest class mean of the training rows reproduces its predictions. That is a nearest-centroid classifier. To check that each description really belongs to its own model, the authors swap the two readouts and apply each model's rule to the other model's representation:

| Backbone | Native | Weighted vote | 5 nearest neighbours | Class prototype | Linear head |
|---|---|---|---|---|---|
| TabPFN v2 | 0.854 | **0.804** | 0.547 | 0.523 | 0.617 |
| TabICL v2 | 0.864 | 0.470 | 0.856 | **0.854** | 0.859 |
{: #readout-table}

<div class="caption">
Accuracy when different readout rules are applied to each model's final representation, averaged over 49 datasets and five seeds (Table 1 of Biloš et al. <d-cite key="bilos2026mechanistic"></d-cite>). Bold marks the rule the authors identify for each model.
</div>

Clearly, the attention vote works on TabPFN and fails on TabICL. TabPFN's final representation supports none of the simple readouts well, because its prediction is formed by attention over the training rows rather than by separating classes in feature space. TabICL's final representation supports every simple readout, because it is already clustered by class. This difference is actually more than a neat statistical analogy. It predicts how to break each model. Biloš et al. use these readouts to design corruptions of the context aimed at each rule (e.g. flipping the labels of the training rows that are closest to all others) on which a vote over neighbours depends.

Note that there are only a few head-level results beyond these. Like LLMs,  tokenisation seems to matter here too as in models that compress each row into a single token, Cannistraci and Vogt <d-cite key="cannistraci2026shallow"></d-cite> find attention close to uniform at every layer, unlike the peaked attention of a 4-billion-parameter language model. They leave out models with one token per cell, such as TabPFN v2. On the circuit side, Gupta et al. <d-cite key="gupta2026computation"></d-cite> patch individual heads on two synthetic tasks and find a single head with a large effect, at a layer that differs between the tasks. Complete circuits of the kind traced in language models are still to be found in a PFN.

## How they compute it

The second question is about depth. A PFN applies the same kind of layer many times. Does each layer move the prediction a little, or does the answer appear at one point? At first glance, standard interpretability tools make tabular models look much like language models. Though on a closer look at what the layers actually do, and we can find a sharper split. Unlike LLMs, where network depth acts as a multi-stage processing pipeline, PFN depth appears to behave like an iterative numerical solver.

To see the surface similarity first, consider how language models build an answer across depth. The simplest tool for this is the logit lens <d-cite key="nostalgebraist2020logitlens"></d-cite>. One takes the residual stream at an intermediate layer and applies the model's final output map to it, as if the network stopped there. In GPT-2 this often gives a reasonable prediction by the middle of the network. Intermediate layers need not use the same basis as the last one, and the tuned lens <d-cite key="belrose2023tunedlens"></d-cite> accounts for this by fitting one affine map per layer into the output space before decoding. With either lens the picture is the same. A rough prediction appears early and later layers sharpen it. Language models are also robust to removing layers. Lad et al. <d-cite key="lad2024stages"></d-cite> delete or swap individual layers and keep 72–95% of the original top-1 accuracy, with the first and last layers mattering most.

On the surface, tabular models show the same pattern. Balef et al. <d-cite key="balef2026onelayer"></d-cite> fit a decoder to each layer of six tabular models and find that the representations support good predictions early, before the model's own output head can read them, the same gap that separates the logit lens from the tuned lens. On toy regression tasks, Gupta et al. <d-cite key="gupta2026lookingglass"></d-cite> read the answer out of TabPFN with a linear probe at layer 5, while the logit lens reaches it only around layer 8. On classification, Biloš et al. <d-cite key="bilos2026mechanistic"></d-cite> see probe accuracy jump at layer 9 ([figure below](#fig-lit_tabpfn_depth)). Where the answer forms depends on the task, and in every study it forms before the last layer. The first layer is indispensable in every study that tests it <d-cite key="balef2025layers,balef2026onelayer,cannistraci2026shallow,bilos2026mechanistic"></d-cite>, and later layers can often be skipped at small cost <d-cite key="balef2026onelayer"></d-cite>.

<div class="l-body" id="fig-lit_tabpfn_depth">
<div class="only-light">
{% include figure.liquid path="assets/img/2027-04-30-interpreting-pfns/lit_tabpfn_depth.png" class="img-fluid" %}
</div>
<div class="only-dark">
{% include figure.liquid path="assets/img/2027-04-30-interpreting-pfns/lit_tabpfn_depth_dark.png" class="img-fluid" %}
</div>
</div>
<div class="caption">
Redrawn from Biloš et al. <d-cite key="bilos2026mechanistic"></d-cite>, Tables 12 and 13. Left, accuracy of a linear probe for the class label at each layer of TabPFN v2, averaged over 49 classification datasets, with a band of one standard deviation across datasets. Right, change in the accuracy of the layer-9 probe when the feed-forward block of one layer is zeroed, over 11 datasets, with bars of one standard deviation.
</div>

The break between LLMs and tabular foundation models comes in terms of what those later layers are doing. Repeating a layer badly damages a language model <d-cite key="sun2025painters"></d-cite>, where different depths handle distinct stages of processing. But in tabular models repeating a layer is much less harmful and can even help <d-cite key="balef2025layers"></d-cite>. Balef et al. <d-cite key="balef2026onelayer"></d-cite> go further and train a model that applies a single layer six times in a loop. It performs on par with a six-layer model, using only 20% of the parameters. That is the structure of an iterative solver, not a multi-stage pipeline. In a simpler setting the correspondence is exact: Von Oswald et al. <d-cite key="vonoswald2023gd"></d-cite> show that a linear-attention layer can implement one step of gradient descent on a least-squares loss, and that trained networks find this solution.

An even more striking finding is how much of the tabular foundation model depth actually collapses into a single simple map once you fix the dataset. Cannistraci and Vogt <d-cite key="cannistraci2026shallow"></d-cite> replace a contiguous block of layers in eight tabular models with one affine map, fitted in closed form by ridge regression on the hidden states of the dataset's own unlabelled rows. Replacing half of the blocks this way costs at most 0.002 in median AUROC (area under the receiver operating characteristic curve) over 171 classification datasets. Removing the same blocks without the map drops most models to chance. So the blocks are doing real work, yet on any given dataset what several stacked layers do together is close to a sequence of iterative updates.

The surface similarity in the lenses is expected. In both cases a sequence of vectors passes through a transformer trained with cross-entropy, and the lenses and ablations measure properties of that process, whatever the vectors stand for. They show how a prediction forms across depth. They do not say what the numbers in the residual stream mean, and that is where PFNs and language models part ways completely.

## Where they hold information

The third question has no real counterpart in language-model interpretability work, and the reason is that they actually hold different things in weights. A language model learns from text about the world as a next-token predictor, and much of what it learns, such as facts, syntax and conventions, is stored in its weights. A PFN has seen only datasets drawn from a prior, and everything specific to a given problem arrives with the data at prediction time. Its weights store a prior and an update rule on how to learn from context, not facts about the world. Once that prior is conditioned on the context data, all that should come out is the posterior predictive distribution i.e. approximate Bayesian inference.

That difference explains why much of the feature search work in language models looks for stored knowledge about the world. Elhage et al. <d-cite key="elhage2022superposition"></d-cite> show in toy models how a network can store many sparse features in fewer dimensions, which they call superposition, and Bricken et al. <d-cite key="bricken2023monosemanticity"></d-cite> train sparse autoencoders on a small language model and recover thousands of interpretable features, which can be used to steer its behaviour. This work finds which properties of the input a model encodes. It cannot say whether those are the properties a correct solution requires, because nobody knows which internal quantities a model needs in order to produce language, and language carries a baseline of ambiguity, so there is no single correct output to look for.

Because a PFN's weights hold an update rule rather than world facts, applying this kind of feature search to TabPFN finds little useful content. Knauer et al. <d-cite key="knauer2025grandmother"></d-cite> look for neurons that respond to clinical concepts in emergency-department data and report moderate, statistically significant selectivity in some neurons, while most neurons are neither salient nor selective. Gupta et al. <d-cite key="gupta2026computation"></d-cite> try to steer TabPFN with a direction that separates multiplicative from additive relationships. The direction is stable across data splits, but adding it has no effect, and random directions do as well. Gupta et al. <d-cite key="gupta2026lookingglass"></d-cite> train a probe to read regression coefficients from TabPFN across many datasets, and it fails. The coefficients can be read only within a single context, so each dataset is encoded in its own coordinates. Gupta et al. <d-cite key="gupta2026computation"></d-cite> draw the same conclusion from their steering result, writing that TabPFN's weights "encode only how to learn from context". This rests on negative results so far, and the direct test, looking for features of the prior itself such as a direction that marks a table as tree-generated, has not been done.

Instead, a PFN's hidden states should carry the quantities a Bayesian update needs to condition the prior on context and provide the posterior. Asking where a network holds a quantity only makes sense if we know which quantities a correct solution would need. In a PFN we do. The network is trained toward the posterior predictive distribution of its prior, and for many priors that distribution is a known function of a few statistics of the data. For Bayesian linear regression with a Gaussian prior and known noise variance, for example, the posterior predictive depends on the data only through $$ X^\top X $$ and $$ X^\top Y $$. One can therefore ask whether these quantities appear in the hidden states, at which layer, and in which form.

Simpler settings already show them. Akyürek et al. <d-cite key="akyurek2023learning"></d-cite> train transformers on in-context linear regression and probe their hidden states. The cross-moment $$ X^\top Y $$ becomes decodable around layer 7 and the fitted weight vector around layer 12, the order in which one would compute them. In TabPFN, on a task of the form $$ z = a \cdot b + c $$, Gupta et al. <d-cite key="gupta2026lookingglass"></d-cite> find the product $$ a \cdot b $$ linearly decodable in the middle layers, before the final answer forms. In both cases a quantity the correct solution needs appears at a particular depth, which is exactly what this section asks about.

A known target also says whether the final output is right. Müller et al. <d-cite key="muller2022pfn"></d-cite> train a PFN on a Gaussian process prior with fixed hyperparameters so that they can compare it with the exact posterior, and find its predictions very close. Trained transformers match least squares on linear tasks <d-cite key="garg2022whatcan"></d-cite> and move towards the Bayes predictor as they grow <d-cite key="akyurek2023learning"></d-cite>. The target also shows where networks depart from Bayes. Raventós et al. <d-cite key="raventos2023diversity"></d-cite> vary the number of distinct regression tasks seen in training. With few tasks the network behaves like the Bayes estimator for that finite set. Above a threshold it switches to ridge regression, which generalises to new tasks but is no longer Bayes-optimal for the training distribution. Matching the posterior of the training prior is therefore not automatic.

None of the tabular interpretability studies above uses the target. Every comparison in them is between the network and itself, an intermediate layer against the final output, or one model's readout against another's. Behavioural tests of Bayesianity exist, bringing us back to the [consistency checks from earlier](#bayes-checks). Klotergens et al. <d-cite key="klotergens2026agree"></d-cite> propose prior-free consistency conditions for the joint predictions obtained by chaining a model's outputs. They test if sequential conditioning behaves like an exact Bayesian update and every tabular foundation model they test violates them. Such tests say whether a model departs from Bayes, but not where in the network the departure arises.
{: #consistency-checks}

We ran one such comparison, in the simplest setting where the exact posterior is available. We trained a small PFN, with eight layers of width 256, on a Gaussian process prior over one-dimensional inputs with a fixed squared-exponential kernel (lengthscale 0.25, output scale 1, noise standard deviation 0.1) and between 1 and 50 context points. Its output head is a Gaussian. The exact posterior predictive of this prior is Gaussian, so the argument of the [first section](#what-are-these-prior-data-fitted-networks) holds exactly and a perfectly trained network would reproduce it. We trained three seeds for 40,000 steps of 128 datasets each and evaluated them on 2,048 held-out datasets from the prior. Where the three seeds differ, the range across them is given.
{: .callout .callout-setup}

The trained network matches the exact posterior closely. The average KL divergence from the exact posterior predictive to the network's prediction is 0.0026 nats, against 1.70 nats for the prior predictive, which ignores the data. With the target known, the lenses of the [previous section](#how-they-compute-it) can be scored against the posterior itself, not only against the network's final output. At layer 0, the output of the encoder, the tuned lens gives the prior predictive, as it must, since the query token has not yet seen the context. Its divergence from the posterior then falls steadily with depth, to between 0.25 and 0.35 nats after layer 3, between 0.07 and 0.09 after layer 5 and between 0.01 and 0.02 after layer 7. The logit lens is worse than the prior predictive up to layer 3 and stays between 0.6 and 0.9 nats from layer 4 to layer 7, the same gap between the two lenses that is seen in language models and tabular models.

The known target also says what to probe for. A linear probe on the query token's residual stream recovers the exact posterior mean with a held-out $$ R^2 $$ between 0.88 and 0.92 after layer 2 and between 0.97 and 0.98 after layer 3. The logarithm of the exact posterior variance is recovered with $$ R^2 $$ between 0.73 and 0.80 after layer 2, between 0.89 and 0.93 after layer 3 and 0.96 after layer 4. Both quantities a Bayesian predictor needs are linearly available from the middle of the network onwards.

<div class="l-body" id="fig-gp_ground_truth">
<div class="only-light">
{% include figure.liquid path="assets/img/2027-04-30-interpreting-pfns/gp_ground_truth.png" class="img-fluid" %}
</div>
<div class="only-dark">
{% include figure.liquid path="assets/img/2027-04-30-interpreting-pfns/gp_ground_truth_dark.png" class="img-fluid" %}
</div>
</div>
<div class="caption">
A PFN trained on a Gaussian process prior, compared with the exact posterior. Left, KL divergence from the exact posterior predictive to the prediction decoded after each layer by the logit lens and the tuned lens, with the prior predictive as a dotted reference. Right, held-out \(R^2\) of linear probes for the exact posterior mean and the log posterior variance at the query point. Layer 0 is the encoder output and layer \(k\) the output of the \(k\)-th transformer block. Lines are means over three seeds, and bands span the seeds.
</div>

A probe shows that the posterior mean and variance can be read from layers 3 and 4, not that the network uses them there; confirming causal use requires intervening along those probed directions. More broadly, a statistician using these models wants to know whether a single forward pass computes the posterior of its prior, or of any prior at all. Behavioural checks like order invariance and the martingale property can catch when a model departs from Bayes, but they cannot tell you which layer or component caused the drift. Pairing those consistency checks with interventions on known-target priors is how interpretability can turn into an exact diagnostic for Bayesian inference.

## What changes from language models to PFNs

Most of the language-model toolkit carries over to PFNs without change. The residual-stream view, the logit and tuned lenses, layer ablations and attention readouts apply to TabPFN and its relatives just as they do to GPT-2. The results also look alike at first. In both kinds of model a rough prediction can be read out well before the last layer and is sharpened by the layers after it <d-cite key="nostalgebraist2020logitlens,belrose2023tunedlens,balef2026onelayer,gupta2026lookingglass"></d-cite>, and the network survives the loss of most single layers <d-cite key="lad2024stages,balef2026onelayer"></d-cite>. The two kinds of model differ in what depth does. In a language model successive layers seem to carry out distinct stages of processing <d-cite key="lad2024stages"></d-cite>, while PFN depth appears closer to an iterative solver. Repeating a layer does little harm, a single layer applied in a loop matches a six-layer model, and a block of layers can be replaced by one affine map fitted to each dataset <d-cite key="balef2025layers,balef2026onelayer,cannistraci2026shallow"></d-cite>. They also differ in what an explanation can be checked against. A language model has no correct computation to compare with, whereas a PFN is trained towards the posterior predictive distribution of a chosen prior, and for simple priors this target is known exactly.

The known target opens two problems that cannot be posed for a language model. The first is to find where a model departs from Bayes. The [consistency checks from earlier](#bayes-checks) can show that a model breaks the rules of Bayesian updating <d-cite key="falck2024martingale"></d-cite>, and TabPFN does <d-cite key="nagler2025martingale"></d-cite>. They cannot show where in the network this happens. On a prior with a closed-form posterior, the prediction decoded after each layer can be scored against the exact posterior and put through the same checks, and interventions can then test what causes a departure.

The second is to ask questions about representation that have a definite answer. A model trained on a mixture of priors, such as tree-generated and smooth data, must in effect judge which family a dataset comes from, and a probe can test whether that judgement appears in the early layers. Under Bayesian linear regression one can go further, search for the complete circuit that computes XᵀX and XᵀY, and check it against their exact values. Akyürek et al. <d-cite key="akyurek2023learning"></d-cite> have already found XᵀY with a probe. The circuit that computes it has not been traced, and in a PFN, unlike in a language model, we would know it when we found it.
