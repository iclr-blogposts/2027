---
layout: distill
title: "What Makes a Good Forecaster? Lessons from Chronos"
description: We wrote this post for anyone curious about how time series foundation models have evolved. Through four generations of Chronos, we examine the design choices behind input representations, forecasting architectures, and probabilistic outputs, illustrating their consequences with a real-world forecasting example.
date: 2027-04-30
future: true
htmlwidgets: true
related_posts: false
authors:
  - name: Anonymous
bibliography: 2027-04-30-what-makes-a-good-forecaster-lessons-from-chronos.bib
toc:
  - name: Introduction
  - name: The Forecasting Problem
  - name: From Local Models to Foundation Models
  - name: "Chronos: Numbers as Tokens"
  - name: "Chronos-Bolt: Patches and Direct Forecasting"
  - name: "Chronos-2: Group Attention"
  - name: "Chronos-3: Text Conditioning and Window Forecasts"
  - name: Experiments on ETTh1
  - name: Calibration
  - name: Summary
_styles: |
  .post.distill d-article > .chronos-plate {
    grid-column: 1 / -1;
    width: min(960px, calc(100% - 44px));
    justify-self: center;
  }
  .post.distill .chronos-plate figcaption,
  .post.distill .chronos-plate > .caption {
    max-width: 74ch;
    margin: 10px auto 0;
    text-align: center;
  }
  #chronos-lineage, #mean-scale-context { scroll-margin-top: 80px; }
  .post.distill d-citation-list .references a[href] {
    color: #1683a7;
    text-decoration: underline;
    text-underline-offset: 2px;
  }
  .post.distill d-citation-list .references a:is([href^="https://github.com/"], [href^="https://huggingface.co/"], [href^="https://www.amazon.science/"], [href^="https://openreview.net/"]) {
    font-size: 0;
  }
  .post.distill d-citation-list .references a:is([href^="https://github.com/"], [href^="https://huggingface.co/"], [href^="https://www.amazon.science/"], [href^="https://openreview.net/"])::after {
    font-size: .875rem;
    color: #1683a7;
    text-decoration: underline;
  }
  .post.distill d-citation-list .references a[href^="https://github.com/"]::after { content: "[GitHub]"; }
  .post.distill d-citation-list .references a[href^="https://huggingface.co/"]::after { content: "[Hugging Face]"; }
  .post.distill d-citation-list .references a[href^="https://www.amazon.science/"]::after { content: "[Amazon Science]"; }
  .post.distill d-citation-list .references a[href^="https://openreview.net/"]::after { content: "[OpenReview]"; }
  .chronos-widget {
    display: block;
    border: 0;
    width: 100%;
    max-width: 100%;
    background: #fff;
  }
  .chronos-widget-lineage { height: 550px; }
  .chronos-widget-tokenizer { height: 485px; }
  .chronos-widget-conditioning { height: 640px; }
  .chronos-widget-coupling { height: 1060px; }
  @media (max-width: 1100px) {
    .chronos-widget-tokenizer { height: 560px; }
    .chronos-widget-coupling { height: 940px; }
  }
  @media (max-width: 650px) {
    .post.distill d-article > .chronos-plate { width: calc(100% - 24px); }
    .chronos-widget-lineage { height: 620px; }
    .chronos-widget-tokenizer { height: 565px; }
    .chronos-widget-conditioning { height: 700px; }
    .chronos-widget-coupling { height: 780px; }
  }
---


## Introduction

In 2024, *Chronos: Learning the Language of Time Series* <d-cite key="chronos"></d-cite> asked a deceptively simple question: what if we treated time series values as words and forecasting as language modeling?

The idea was elegant. Instead of designing a new architecture for time series forecasting, Chronos borrowed one from language modeling. By representing time series observations as discrete tokens, Chronos could use next-token prediction to generate forecasts and sampling to estimate their uncertainty.

But something interesting happened over the next three generations of Chronos. Chronos-Bolt moved away from discrete tokenization and autoregressive generation. Chronos-2 introduced group attention to incorporate covariates. Chronos-3 extended forecasting to incorporate natural-language context.

In this post, we look at these changes from a design perspective. Rather than asking which Chronos model performs best, we ask a slightly different question:

**How have the design choices behind Chronos evolved, and what can we learn from them about building time series foundation models?**

## The Forecasting Problem

Consider the hourly oil-temperature readings of an electricity transformer from the ETTh1 dataset <d-cite key="ett"></d-cite>. For three days, the temperature follows a familiar daily pattern. Then, on January 31, 2018, something unusual happens: the reading remains exactly the same for 24 consecutive hours.<d-footnote>On all 14 dates falling on the 31st in ETTh1, every recorded variable remains constant throughout the day. The cause is unknown, and the recurrence is not visible within the 512-hour context.</d-footnote> The following day, the temperature starts rising again, reaching a value well above the preceding days.

<figure class="chronos-plate">
  <picture>
    <source media="(max-width: 650px)" srcset="{{ 'assets/img/2027-04-30-what-makes-a-good-forecaster-lessons-from-chronos/forecast-origin-compact.svg' | relative_url }}">
    <img class="img-fluid" width="100%" loading="lazy" src="{{ 'assets/img/2027-04-30-what-makes-a-good-forecaster-lessons-from-chronos/forecast-origin.svg' | relative_url }}" alt="Four days of hourly ETTh1 oil-temperature history ending with a 24-hour flatline at 1.759 on January 31, followed by a rebound to 6.261 on February 1 while a prior-day repeat forecast stays flat.">
  </picture>
  <figcaption class="caption">Oil temperature before and after the January 31 flatline. Dashed: previous-day forecast; crimson: actual readings.</figcaption>
</figure>

There is another, less obvious question: what exactly do we want the model to predict? A grid operator might be interested in the temperature at each hour, the highest temperature over the next day, or the uncertainty surrounding an entire temperature trajectory. These are different forecasting questions, and not every probabilistic forecasting model can answer all of them.

Much of the architectural evolution of Chronos can be understood through two questions:

1. **What information can the model use?**
2. **How does it represent uncertainty about the future?**

Each generation answers these questions differently, introducing trade-offs that are easy to overlook when comparing benchmark scores alone.

## From Local Models to Foundation Models

Traditionally, forecasting meant fitting a separate model to each time series. Predicting the temperature of ten different transformers might involve fitting ten separate statistical models. Global forecasting models such as DeepAR (Salinas et al., 2020) <d-cite key="deepar"></d-cite> changed this by training a single model across multiple time series, allowing them to benefit from shared patterns.

Time series foundation models take this idea a step further. Instead of being trained on a particular dataset, these models are pretrained on diverse collections of time series, which may combine real-world and synthetic data or consist entirely of synthetic series. They can then forecast previously unseen time series without updating their parameters, an approach known as **zero-shot forecasting**.

But pretraining alone does not tell us how to represent a time series or how to generate a forecast. The original Chronos model offers a particularly interesting starting point: turning numbers into discrete tokens.

<div id="chronos-lineage" class="l-page chronos-plate">
  <iframe class="chronos-widget chronos-widget-lineage" src="{{ 'assets/html/2027-04-30-what-makes-a-good-forecaster-lessons-from-chronos/lineage.html' | relative_url }}" title="Four generations of Chronos: interactive architecture overview" width="100%" frameborder="0" loading="lazy"></iframe>
  <p class="caption">Four generations of Chronos (scroll or select a stage).</p>
</div>

## Chronos: Numbers as Tokens

The original Chronos paper <d-cite key="chronos"></d-cite> adapts the T5 architecture <d-cite key="t5"></d-cite> and its language modeling objective to time series forecasting. The model is trained from scratch on time series tokens. The main challenge is therefore to translate a sequence of real-valued observations into a discrete vocabulary.

### Tokenizing a Time Series

To reuse the same vocabulary across time series measured in different units and magnitudes, Chronos first divides each observation by the mean absolute value of the historical context. Let $$y_t$$ denote the observed value at time step $$t$$, and let $$L$$ be the number of observations in the context window. Assuming no missing observations, the scale $$s$$ and normalized values $$\tilde{y}_t$$ are

$$
s = \frac{1}{L}\sum_{t=1}^{L}|y_t|, \qquad \tilde{y}_t = \frac{y_t}{s}.
$$

<div id="mean-scale-context" class="l-page chronos-plate">
  {% include figure.liquid path="assets/img/2027-04-30-what-makes-a-good-forecaster-lessons-from-chronos/mean-scale-context.svg" class="img-fluid" alt="The last 96 hours of the 512-hour transformer context before and after dividing by 3.25904; the last value 1.759 becomes 0.540, maps to token 2123 and decodes to 1.768." caption="Mean-absolute scaling: final 96 hours of the 512-hour context." avoid_scaling=true loading="lazy" %}
</div>

The normalized values are then mapped to the nearest bin center. In the released Chronos-T5 checkpoints, 4,093 uniformly spaced bin centers span the fixed range $$[-15,15]$$. Values beyond this range map to the extreme bins <d-cite key="tokenizer,t5config"></d-cite>.

The [figure above](#mean-scale-context) revisits our electricity transformer example, showing the last 96 hours of a 512-hour context window. The mean absolute value across the full window is $$s=3.25904$$. At the forecast origin (January 31, 23:00), the final reading of $$1.759$$ becomes approximately $$0.540$$ after scaling. Chronos maps this value to token 2123, which decodes to approximately $$1.768$$ in the original units. The small difference is the cost of representing a continuous value using a discrete vocabulary <d-cite key="ett,tokenizer,t5config"></d-cite>.

<div class="l-page chronos-plate">
  <iframe class="chronos-widget chronos-widget-tokenizer" src="{{ 'assets/html/2027-04-30-what-makes-a-good-forecaster-lessons-from-chronos/tokenizer.html' | relative_url }}" title="Tokenizing a time series" loading="lazy" width="100%" frameborder="0"> </iframe>
</div>

### How does Chronos forecast?

During training, Chronos uses categorical cross-entropy to learn a probability distribution over the vocabulary at each future time step. At inference, the T5 decoder samples a token for the first hour of the forecast. That token is fed back into the decoder to sample the second hour, and the process continues until the desired forecast horizon $$H$$ is reached. Here, $$z_t$$ denotes the discrete token at time step $$t$$.

$$
p_\theta(z_{L+1:L+H}\mid z_{1:L}) = \prod_{h=1}^{H} p_\theta(z_{L+h}\mid z_{1:L+h-1}).
$$

<div class="l-page chronos-plate">
  {% include figure.liquid path="assets/img/2027-04-30-what-makes-a-good-forecaster-lessons-from-chronos/autoregressive-loop.gif" class="img-fluid" alt="An autoregressive forecast grows one hour at a time from the observed transformer history." caption="Autoregressive sampling, one hour at a time." avoid_scaling=true loading="lazy" %}
</div>

One such decoding sequence produces a single 24-hour trajectory. To obtain a probabilistic forecast, Chronos generates multiple trajectories from the same observed context, sampling independently across trajectories but conditioning each hour on the previously sampled hours within that trajectory.

At any forecast hour, the sampled values across all trajectories can be used to estimate marginal quantiles. Taking the maximum within each complete trajectory, on the other hand, gives an empirical distribution of the next day's maximum temperature. This accounts for how temperatures at different hours vary together.

<details markdown="1">
<summary><strong>A closer look at the implementation: how are trajectories sampled?</strong></summary>

In practice, the Chronos implementation <d-cite key="tokenizer"></d-cite> calls Hugging Face's `generate()` with `do_sample=True` and `num_return_sequences=num_samples`. Rather than always selecting the most likely token, the decoder draws from its predicted token distribution at each step. Different random draws produce different paths; a separate random seed for each trajectory is not required.

</details>

### Why Sample Paths Matter

Consider the two ways of using the same 64 trajectories sampled by the original Chronos:

1. **Maximum of hourly quantiles:** At each hour, compute the 90th percentile across the 64 sampled values, then take the highest of these 24 quantiles. In our example, this gives 3.49.
2. **Quantile of the daily maximum:** Take the maximum temperature within each of the 64 trajectories, then compute the 90th percentile across those 64 maxima. This gives 3.87, an estimate of the 90th percentile of the daily maximum.

<div class="l-page chronos-plate">
  {% include figure.liquid path="assets/img/2027-04-30-what-makes-a-good-forecaster-lessons-from-chronos/chronos3-window-quantiles.svg" class="img-fluid" alt="The same 64 sampled Chronos trajectories from ETTh1 yield a maximum hourly 90th percentile of 3.49 and a 90th percentile of daily maxima of 3.87. The black curve is the empirical cumulative distribution of the sample-path maxima." caption="Two estimates from the same 64 trajectories: 3.49 versus 3.87." avoid_scaling=true loading="lazy" %}
</div>

<details markdown="1">
<summary><strong>Explore how dependence changes peak risk</strong></summary>

Change the pairing of hourly samples and watch the daily-maximum distribution shift.

<iframe class="chronos-widget chronos-widget-coupling" src="{{ 'assets/html/2027-04-30-what-makes-a-good-forecaster-lessons-from-chronos/coupling.html' | relative_url }}" title="Dependence across forecast hours" loading="lazy" width="100%" frameborder="0"> </iframe>

</details>

The difference depends on the temporal dependence between future values: the peak need not occur at the same hour in every trajectory. Let $$Y_{L+h}$$ denote the uncertain temperature at forecast hour $$h$$, and let $$q_{0.9}(X)$$ denote the 90th percentile of a random variable $$X$$. Since the daily maximum is at least as large as the temperature at any individual hour, the following inequality holds:

$$
\max_{1\leq h\leq24} q_{0.9}(Y_{L+h})\;\leq\;q_{0.9}\left(\max_{1\leq h\leq24}Y_{L+h}\right).
$$

### What are the trade-offs?

1. **Loss of numerical precision.** Nearby values can map to the same token, while normalized values outside $$[-15,15]$$ are clipped to the extreme bins.

2. **Cross-entropy ignores numerical distance.** An error of one bin and an error of a hundred bins are treated alike by the training objective, as long as the probability assigned to the correct bin remains the same.

3. **Inference cost.** Autoregressive generation introduces an inherent latency bottleneck: decoding can be parallelized across samples, but not across future time steps. Inference therefore becomes increasingly expensive as the forecast horizon grows.<d-footnote>Beyond the native 64-step horizon, the released Chronos pipeline appends the pointwise median of one block of samples before generating the next block. This loses path-specific dependence across block boundaries. <d-cite key="tokenizer"></d-cite></d-footnote>

Chronos-Bolt addresses the decoding bottleneck directly. But, as the next section shows, removing the sampling loop changes more than just inference speed.

## Chronos-Bolt: Patches and Direct Forecasting

Released in November 2024, Chronos-Bolt <d-cite key="bolt"></d-cite> revisits two architectural choices made by Chronos: representing each observation as a discrete token and decoding the forecast one time step at a time.

### Input Patching

Instead of quantizing each observation into a vocabulary, Chronos-Bolt standardizes the historical context using its mean $$\mu$$ and standard deviation $$\sigma$$:

$$
\tilde{y}_t = \frac{y_t-\mu}{\sigma}.
$$

The normalized observations are divided into non-overlapping patches of 16 consecutive time steps. Each patch is concatenated with a 16-element binary observation mask, forming a 32-dimensional input. Missing values are filled with zero, and the mask distinguishes them from observed values that genuinely normalize to zero.

For our electricity transformer example, a 512-hour context becomes just 32 patch embeddings instead of 512 individual numeric tokens. This reduces the sequence length processed by self-attention without imposing a discrete vocabulary on the input values.<d-footnote>PatchTST (ICLR 2023) <d-cite key="patchtst"></d-cite> uses patches to represent local temporal structure, and TimesFM (ICML 2024) <d-cite key="timesfm"></d-cite> applies patching in a pretrained decoder-only forecaster.</d-footnote>

<div class="l-page chronos-plate">
  {% include figure.liquid path="assets/img/2027-04-30-what-makes-a-good-forecaster-lessons-from-chronos/bolt-patching.svg" class="img-fluid" alt="The last six 16-hour patches of the ETTh1 context. The raw series is shown for readability; patch boundaries are unchanged by standardization." caption="The final six 16-hour input patches (shown before scaling)." avoid_scaling=true loading="lazy" %}
</div>

As illustrated below, a shared residual MLP projects each patch and its mask into one embedding for the Transformer encoder.

<div class="l-page chronos-plate">
  {% include figure.liquid path="assets/img/2027-04-30-what-makes-a-good-forecaster-lessons-from-chronos/bolt-patch-embedding.svg" class="img-fluid" alt="Patch embedding: yellow denotes normalized observations, white denotes their binary mask, and pink denotes the resulting embedding; the crimson path is the linear residual projection." caption="A shared residual MLP embeds each patch and its mask." avoid_scaling=true loading="lazy" %}
</div>

<details markdown="1">
<summary><strong>A closer look at the implementation: the patch embedding MLP</strong></summary>

The official Chronos-Bolt implementation <d-cite key="boltcode"></d-cite> uses a two-layer MLP with a ReLU activation and a parallel linear residual projection. The same embedding layer is shared across all input patches.

</details>

### Predicting quantiles directly

Chronos-Bolt retains the T5 encoder–decoder architecture, but the decoder no longer generates tokens one at a time. A single decoder *start token* attends to the encoded patches. The resulting hidden representation is projected into a $$9\times64$$ forecast matrix in a single forward pass: nine quantile levels (0.1 to 0.9) for each of the next 64 time steps <d-cite key="boltconfig,boltcode"></d-cite>.

The nine evenly spaced quantiles include the median (0.5) and the bounds of a central 80% prediction interval (0.1 and 0.9).

<details markdown="1">
<summary><strong>A closer look at the implementation: the decoder input</strong></summary>

The released checkpoints use `decoder_start_token_id = 0` as the single decoder input. The encoder also appends a learned `[REG]` token after the patch embeddings.

</details>

<div class="l-page chronos-plate">
  {% include figure.liquid path="assets/img/2027-04-30-what-makes-a-good-forecaster-lessons-from-chronos/bolt-direct-forecast.gif" class="img-fluid" alt="Chronos-Bolt predicts the entire quantile forecast in one pass; three quantiles over the first 24 hours of the actual ETTh1 forecast are shown." caption="Direct quantile forecasts for the next 24 hours." avoid_scaling=true loading="lazy" %}
</div>

The training objective also changes. Instead of categorical cross-entropy over a vocabulary, Chronos-Bolt uses the quantile (pinball) loss. For a prediction $$\hat{q}_{\tau}$$ at quantile level $$\tau$$ and an observed future value $$y$$, the loss is

$$
\rho_\tau(y-\hat{q}_\tau)=\max\{\tau(y-\hat{q}_\tau),(\tau-1)(y-\hat{q}_\tau)\}.
$$

For example, at the 90th percentile, underestimating the temperature is penalized nine times more than overestimating it by the same amount. Minimizing this asymmetric loss targets the desired quantile without having to generate sample paths.

### What changes with this redesign?

1. **Continuous input representation.** Patches avoid the quantization and clipping introduced by the original discrete vocabulary.

2. **Inference speed.** All 64 forecast steps are predicted in one forward pass rather than through 64 sequential decoding steps.

3. **Loss of joint trajectories.** The predicted quantiles describe uncertainty at each future time step, not how observations at different times vary together. Hence, hourly quantiles alone cannot determine the quantile of the daily maximum.

4. **No native covariate conditioning.** Chronos-Bolt forecasts each series independently. It cannot directly use additional inputs such as the transformer's electrical load measurements within its pretrained architecture.

<details markdown="1">
<summary><strong>A closer look at the implementation: forecasts beyond 64 steps</strong></summary>

For longer horizons, Chronos-Bolt feeds its quantile forecasts back into the context as separate continuations. It predicts quantiles for each continuation and combines them to estimate marginal quantiles for the next block. This extends the forecast horizon without restoring the original model's explicitly sampled joint trajectories <d-cite key="boltcode"></d-cite>.

</details>

Chronos-2 addresses this last limitation by extending the forecasting architecture to incorporate covariates.

## Chronos-2: Group Attention

Released in October 2025, Chronos-2 <d-cite key="chronostwo"></d-cite> extends zero-shot forecasting to multivariate series and covariates through group attention.

### Input Representation

In our electricity transformer example, oil temperature (`OT`) is the forecasting target. The ETTh1 dataset <d-cite key="ett"></d-cite> also records six electrical load measurements. Two of these, labeled high useful load (`HUFL`) and middle useful load (`MUFL`) in the dataset, will serve as illustrative covariates.

The distinction between the inputs depends on what is available at the forecast origin:

- **Target:** the series to be forecast, such as oil temperature.
- **Past-only covariates:** measurements available up to the forecast origin, such as historical HUFL readings.
- **Known future covariates:** values available in advance, such as a planned MUFL load schedule.

Chronos-2 uses an encoder-only architecture. It retains 16-step patches, but includes both historical and future positions in the encoder. Unknown values are masked, while known future covariates can be supplied directly at their corresponding timestamps.

<div class="l-page chronos-plate">
  {% include figure.liquid path="assets/img/2027-04-30-what-makes-a-good-forecaster-lessons-from-chronos/chronos2-input-patches.svg" class="img-fluid" alt="Aligned historical and future patches for the electricity transformer's oil temperature and two electrical load measurements. Held-out MUFL values illustrate the known-future input format, not information actually available at the forecast origin." caption="Historical and future patches. Future MUFL values illustrate the input format only." avoid_scaling=true loading="lazy" %}
</div>

<details markdown="1">
<summary><strong>A closer look at the implementation: future patch embeddings</strong></summary>

Each 16-step patch contains normalized values, observation masks, and relative time coordinates. The three channels are concatenated into a 48-dimensional input and projected into one embedding. A learned separator token divides the historical and future patches. Missing future values are represented by zeros and a zero-valued observation mask <d-cite key="chronostwocode"></d-cite>.

</details>

### Scaling Across Variates

Each series is normalized independently. Chronos-2 builds on Chronos-Bolt's standardization by adding an inverse hyperbolic sine (`arcsinh`) transformation:

$$
\tilde{y}_{d,t}=\operatorname{arcsinh}\left(\frac{y_{d,t}-\mu_d}{\sigma_d}\right).
$$

Here, $$d$$ indexes the series, and $$\mu_d$$ and $$\sigma_d$$ are its historical mean and standard deviation. The transformation compresses large deviations, as illustrated by the sharp drop in the HUFL readings before January 31.

<div class="l-page chronos-plate">
  {% include figure.liquid path="assets/img/2027-04-30-what-makes-a-good-forecaster-lessons-from-chronos/chronos2-scaling.svg" class="img-fluid" alt="Standardization and arcsinh scaling on the same 48-hour HUFL electrical load history." caption="Standardization and arcsinh scaling of the HUFL history." avoid_scaling=true loading="lazy" %}
</div>

### Group Attention

To incorporate covariates, the model needs a mechanism for exchanging information between series as well as across time. Chronos-2 alternates two attention operations:

1. **Time attention:** patches within a single series attend to one another, capturing temporal relationships such as trends and seasonality.
2. **Group attention:** patches at the same temporal position attend across series belonging to the same forecasting task, allowing the oil-temperature forecast to incorporate electrical load information.

<div class="l-page chronos-plate">
  {% include figure.liquid path="assets/img/2027-04-30-what-makes-a-good-forecaster-lessons-from-chronos/chronos2-group-attention.gif" class="img-fluid" alt="Animated illustration of one possible information path with past-only covariates: time attention operates along the HUFL row, then group attention transfers information to the oil-temperature target at the same future patch position. The arrows illustrate connectivity, not measured attention weights." caption="One information path through time and group attention (arrows show connectivity, not weights)." avoid_scaling=true loading="lazy" %}
</div>

Together, these operations allow information from historical electrical load patches to reach future oil-temperature patches without flattening all the series into a single sequence.<d-footnote>Moirai (ICML 2024) <d-cite key="moirai"></d-cite> attends over a flattened sequence of time and variate patches, whereas iTransformer (ICLR 2024) <d-cite key="itransformer"></d-cite> embeds each entire variate as one token and attends across variates.</d-footnote>

<details markdown="1">
<summary><strong>Attention complexity</strong></summary>

For $$D$$ series with $$N$$ patches each, full attention over a flattened sequence requires $$(DN)^2$$ pairwise interactions. Separating the two axes reduces this to $$DN^2+ND^2$$ interactions per time–group attention pair.

</details>

### Forecasting with Covariates

The final embeddings at future target positions are projected into forecasts, using the same direct quantile formulation introduced in Chronos-Bolt. Chronos-2 expands the forecast to 21 quantile levels and supports a native horizon of up to 1,024 time steps. Its training corpus combines real and synthetic univariate series, while all multivariate and covariate-informed training tasks are constructed from synthetic data with dependencies across variates <d-cite key="chronostwo"></d-cite>.

This means that, for our electricity transformer example, the model can now condition the oil-temperature forecast on the six electrical load measurements.

### What changes with this redesign?

1. **Covariate conditioning.** A single pretrained model can handle univariate, multivariate, and covariate-informed forecasting without dataset-specific fine-tuning.

2. **Efficient cross-variate attention.** Separating temporal and group attention avoids the quadratic cost of attending over the entire flattened multivariate sequence.

3. **Marginal uncertainty remains.** Although the model uses information across series and time, the output still consists of marginal quantiles rather than joint sample paths.

Chronos-2 can incorporate additional numerical observations, but information such as an operational note about a sensor outage is not naturally expressed as a numerical time series. This motivates the text-conditioning capability introduced in Chronos-3.

## Chronos-3: Text Conditioning and Window Forecasts

Released on December 4, 2026, Chronos-3 <d-cite key="threeintro,threecard"></d-cite> adds two capabilities to the architecture introduced in Chronos-2: conditioning forecasts on natural-language descriptions and predicting quantities aggregated over a forecast window. At the time of writing, a detailed technical report is not yet available, so this section draws on the [release announcement](https://www.amazon.science/blog/introducing-chronos-3-steering-forecasts-with-natural-language), model cards, and [source code](https://github.com/amazon-science/chronos-forecasting/blob/v3.0.0/src/chronos/chronos3/model.py).

### Text Conditioning

Recall the flatline in our electricity transformer example. Suppose an operator provides a note explaining that the temperature sensor stopped updating on January 31 and resumed reporting at midnight. This information is absent from the numerical history, but it could change how a forecasting model interprets the flatline.

Chronos-3 processes such information in two stages. An LLM first translates the note into a structured statement using a predefined vocabulary of time series events, such as level shifts, trends, spikes, and changes in volatility. The statement describes both the event and the time interval in which it occurs.

The statement is then incorporated into the forecasting model in two ways:

1. Chronos-3 uses the pretrained Qwen3-Embedding-0.6B model <d-cite key="qwen3emb"></d-cite> as a frozen text encoder. The resulting embedding is added as a prefix to the time series tokens.
2. A time-aligned event marker is added as a covariate, identifying the timestamps affected by the event.

An interesting aspect of the training procedure is that, because large collections of time series paired with event descriptions are scarce, the authors generate synthetic events and describe them using text templates. The model is thus trained on pairs of event descriptions and their corresponding numerical changes.

The text embedding conveys what happens, while the event marker specifies when it happens. Time attention lets the numerical patches attend to the text prefix, and group attention lets the target series attend to the event-marker series at the corresponding patch positions <d-cite key="threeintro,threemodel"></d-cite>.

<div class="l-page chronos-plate">
  {% include figure.liquid path="assets/img/2027-04-30-what-makes-a-good-forecaster-lessons-from-chronos/chronos3-text-mechanism.svg" class="img-fluid" alt="Text conditioning during inference and training. An event description becomes prefix tokens and a time-aligned binary marker; a synthetic level shift supplies a matching text description during training." caption="Text conditioning at inference (top) and synthetic-event training (bottom). The event statement is hypothetical." avoid_scaling=true loading="lazy" %}
</div>

<div class="l-page chronos-plate">
  <iframe class="chronos-widget chronos-widget-conditioning" src="{{ 'assets/html/2027-04-30-what-makes-a-good-forecaster-lessons-from-chronos/conditioning.html' | relative_url }}" title="Conditioning a forecast" loading="lazy" width="100%" frameborder="0"> </iframe>
</div>

<details markdown="1">
<summary><strong>A closer look at the implementation: translating domain-specific text</strong></summary>

The Chronos-3 pipeline <d-cite key="threecode"></d-cite> separates the LLM translator from the forecasting backbone. For example, the forecasting model receives a standardized event description with an associated time interval, rather than interpreting an original operator's note or news article directly.

</details>

### Quantile Forecasts

Chronos-3 predicts 103 quantile levels, compared with 21 in Chronos-2. With such a dense quantile grid, the ordering of predicted quantiles becomes particularly important: the estimated 90th percentile should never be below the estimated 50th percentile.

Chronos-3 enforces this ordering in the forecast head. It predicts the median and constructs the remaining quantiles by accumulating nonnegative increments above and below it. The ordering is guaranteed by construction, although calibration still depends on the quality of the forecasts.

<div class="l-page chronos-plate">
  {% include figure.liquid path="assets/img/2027-04-30-what-makes-a-good-forecaster-lessons-from-chronos/chronos3-ordered-quantiles.svg" class="img-fluid" alt="Illustrative unconstrained versus ordered quantiles. The yellow region highlights a crossing at the third forecast hour. The right panel illustrates the ordering property, not the output of a model run or a sorting operation in Chronos-3." caption="Unconstrained and ordered quantiles (illustrative)." avoid_scaling=true loading="lazy" %}
</div>

<details markdown="1">
<summary><strong>A closer look at the implementation: non-crossing quantiles</strong></summary>

The forecast head <d-cite key="threemodel"></d-cite> applies a softplus activation to the increments between adjacent quantiles. Positive increments are added moving above the median and subtracted moving below it, preventing quantile crossing.

</details>

### Forecasting Aggregates

Many practical forecasting questions concern an entire period rather than individual timestamps: total sales over the next week, or peak electricity demand tomorrow. Recall the grid operator's question from the beginning of the post: how high might the electricity transformer's temperature rise over the next 24 hours? Answering this requires a distribution of the daily maximum, rather than separate distributions of the hourly temperatures. Likewise, adding individual daily quantiles does not generally give the quantile of weekly sales.

As we saw in the Chronos example, taking the maximum along each sampled trajectory gives a different answer from taking the maximum of the hourly quantiles. Chronos-Bolt and Chronos-2 return marginal quantiles, so their outputs do not contain the temporal dependence needed to recover the distribution of such aggregates.

Chronos-3 introduces a separate aggregation head to estimate quantiles of the maximum, minimum, or sum over a selected forecast window. Rather than generating complete trajectories, it uses the forecast patch embeddings and a learned query for the requested statistic to adjust an estimate derived from the marginal forecasts. The head is trained with quantile loss on the actual aggregate values computed over training windows.<d-footnote>For a window of <em>k</em> steps, the correction is scaled by 1 − 1/<em>k</em>, so a one-step aggregate recovers the corresponding hourly quantile. The maximum correction is nonnegative and the minimum correction nonpositive. <d-cite key="agg"></d-cite></d-footnote>

### Other Architectural Changes

Chronos-3 also extends the context length to 32,768 time steps. Another change concerns the way group attention handles periodic series. Two measurements may follow similar daily cycles but reach their peaks a few hours apart. Chronos-3 derives a phase representation from the history of each series so that group attention can account for these relative shifts, independently of the order in which the variables are supplied <d-cite key="threemodel"></d-cite>.

<div class="l-page chronos-plate">
  {% include figure.liquid path="assets/img/2027-04-30-what-makes-a-good-forecaster-lessons-from-chronos/chronos3-relative-phase.svg" class="img-fluid" alt="Two illustrative periodic series with a relative phase shift: dashed lines mark the respective peaks, and the blue double-headed arrow marks their temporal offset." caption="Relative phase between two periodic series." avoid_scaling=true loading="lazy" %}
</div>

<details markdown="1">
<summary><strong>A closer look at the implementation: phase-aware attention</strong></summary>

Chronos-2 uses rotary position embeddings along time but omits positional embeddings along the variate axis. Chronos-3 partitions the rotary coordinate pairs: one part encodes temporal positions, while the other encodes a phase summary derived from each series' own historical context. Since this representation depends on the series rather than its position within the group, it preserves permutation equivariance.

</details>

### What changes with this redesign?

1. **Text conditioning.** Natural-language descriptions provide a new source of forecasting context alongside numerical covariates.
2. **Non-crossing quantiles.** The forecast head produces an ordered set of quantiles by construction.
3. **Window forecasts.** Quantiles of aggregates can be predicted directly without reconstructing a full joint distribution.
4. **Remaining limitations.** The quality of text conditioning depends on the accuracy of the translated event descriptions. The aggregation head estimates specific window statistics, not a complete joint distribution of future values.

Real-world time series are often influenced by news, events, and metadata. Benchmarks such as fev-text<d-footnote>Introduced alongside Chronos-3, fev-text includes real and simulated forecasting scenarios with relevant or irrelevant textual context. <d-cite key="threeintro"></d-cite></d-footnote> provide a way to evaluate how well models make use of this information without being misled by irrelevant context.

## Experiments on ETTh1

Let's now apply what we have discussed so far to the ETTh1 dataset to examine inference speed, the effect of numerical and textual context on forecasts, and the calibration of aggregate predictions.

<details markdown="1">
<summary><strong>Experimental setup</strong></summary>

| Setting | Value |
| --- | --- |
| Dataset | ETTh1 (oil temperature) |
| Forecast starts | Daily at midnight, December 1, 2017–May 29, 2018 (inclusive) |
| Forecasts | 180 non-overlapping 24-hour windows |
| Historical context | 512 hours immediately before each forecast |
| Checkpoints | Chronos-T5-Small, Chronos-Bolt-Small, Chronos-2, Chronos-3-Small |
| Hardware | NVIDIA A100-SXM4 (40 GB), float32 |

For each of the nine deciles (0.1–0.9), we sum the pinball loss over all 4,320 forecast hours, multiply by two, and divide by the sum of the absolute observed temperatures. WQL is the mean of these nine normalized losses.

</details>

### Accuracy and Inference Speed

We first give all four models the same 512-hour temperature history and measure their performance across 180 forecast windows of 24 hours each. We report mean absolute error (MAE) of the median forecast, weighted quantile loss (WQL) over the nine common quantile levels, and empirical coverage of the central 80% prediction interval. For reference, the persistence forecast (last observed value) has an MAE of 1.323, while repeating the previous day gives 1.691.

The latency measurements are from a single A100.<d-footnote>Each configuration is timed over 50 synchronized batch-one forecasts: ten calls at each of five origins, after two warm-up calls per origin. Latency is reported as the median with the 25th–75th percentile range in brackets.</d-footnote>

| Model | Parameters | Latency (ms) | MAE ↓ | WQL ↓ | 80% coverage |
| --- | ---: | ---: | ---: | ---: | ---: |
| Chronos (20 samples) | 46M | 173.6 [173.2–174.8] | 1.295 | 0.1755 | 57.5% |
| Chronos (200 samples) | 46M | 260.3 [260.2–260.6] | 1.274 | 0.1701 | 62.6% |
| Chronos-Bolt | 48M | 12.79 [12.78–12.82] | 1.284 | 0.1685 | 76.7% |
| Chronos-2 | 120M | 37.1 [30.6–37.3] | 1.228 | 0.1611 | 77.6% |
| Chronos-3 | 156M | 49.3 [39.2–56.7] | 1.230 | 0.1615 | 82.4% |

The most striking difference is inference speed: Chronos-Bolt is about 14 times faster than Chronos with 20 samples, despite their similar parameter counts. It also achieves lower quantile loss and better interval coverage than Chronos with 200 samples. Chronos-2 and Chronos-3 have comparable scores when given only the temperature history; neither is using its additional conditioning mechanisms.

### Conditioning the Forecast

Remember the flatline we saw on January 31? When we give the four models only the temperature history, they all miss the rebound on February 1. Let's see what happens when we give them some additional context.

We run Chronos-2 twice: first with historical electrical loads alone, then with the observed February 1 loads as oracle future covariates. With Chronos-3, we use just the temperature history and the following hypothetical event description:

> a temporary negative level shift, occurring at 24 steps before the forecast window, returning to the previous baseline 0 steps into the forecast window, with a height about 0.08 of the context range.

We bypass the LLM translator and encode this hand-constructed statement with Qwen3-Embedding-0.6B <d-cite key="qwen3emb"></d-cite>, the pretrained text encoder used by Chronos-3. The recovery time and magnitude are chosen retrospectively for this hypothetical scenario; this tests the forecasting backbone's response to a specified event.

<div class="l-page chronos-plate">
  {% include figure.liquid path="assets/img/2027-04-30-what-makes-a-good-forecaster-lessons-from-chronos/conditioning-comparison.svg" class="img-fluid" alt="Median forecasts from all four Chronos generations for February 1. Dashed and dotted curves use only temperature history; solid blue and crimson curves incorporate electrical load covariates and an illustrative event statement, respectively. Black shows observed temperatures." caption="February 1 median forecasts, with and without additional context." avoid_scaling=true loading="lazy" %}
</div>

The table separates information available at forecast time from retrospective or hypothetical inputs (20 samples for Chronos):

| Model | Information used | Available at forecast origin? | MAE ↓ |
| --- | --- | --- | ---: |
| Chronos | Oil-temperature history | Yes | 1.735 |
| Chronos-Bolt | Oil-temperature history | Yes | 2.047 |
| Chronos-2 | Oil-temperature history | Yes | 1.764 |
| Chronos-2 | Temperature and past electrical load | Yes | 1.739 |
| Chronos-2 | Temperature and observed February 1 loads | No — oracle future covariates | 0.623 |
| Chronos-3 | Oil-temperature history | Yes | 1.766 |
| Chronos-3 | Temperature and assumed midnight recovery | Not established — hypothetical event | 0.605 |

- *Do past loads help?* Not much, since all six load channels also flatlined on January 31. The observed future loads help Chronos-2 track hourly variations, while the hypothetical event helps Chronos-3 anticipate the change in level. The two forecasts have similar MAEs, but their shapes tell a different story.
- *Does a longer history help?* Even with 4,096 hours of history, including earlier 31st-day flatlines, Chronos-3 misses the February 1 rebound.
- *What if recovery occurs later?* Moving the stated recovery time to noon delays the predicted rise; moving it to the following midnight leaves the forecast nearly flat. The forecast follows the assumed event timing.

<div class="l-page chronos-plate">
  {% include figure.liquid path="assets/img/2027-04-30-what-makes-a-good-forecaster-lessons-from-chronos/chronos3-recovery-sensitivity.svg" class="img-fluid" alt="Chronos-3 median forecasts for recovery at midnight, noon, and the following midnight, with otherwise identical inputs." caption="Chronos-3 forecasts for three hypothetical recovery times." avoid_scaling=true loading="lazy" %}
</div>

## Calibration

So far, we have looked at the median forecasts and the coverage of an 80% prediction interval. A more detailed test is to examine calibration at every quantile level. A well-calibrated 90th-percentile forecast should be at or above the observed value approximately 90% of the time; the same principle applies to other quantiles. The Chronos-3 quickstart notebook <d-cite key="threequickstart"></d-cite> uses this idea to evaluate aggregate forecasts.

We apply the same evaluation to the daily maximum temperature over our 180 ETTh1 windows. We compare three ways of forecasting the daily peak: taking maxima of the original Chronos sample paths (200 paths per day), taking the maximum of Chronos-3’s hourly quantiles, and querying its aggregation head. Chronos-3’s hourly calibration is shown for reference.

<div class="l-page chronos-plate">
  {% include figure.liquid path="assets/img/2027-04-30-what-makes-a-good-forecaster-lessons-from-chronos/chronos3-calibration.svg" class="img-fluid" alt="Calibration curves for Chronos-3 hourly forecasts, original Chronos sampled daily maxima, maximum of Chronos-3 hourly quantiles, and direct daily maximum quantiles. The dashed diagonal is ideal calibration." caption="Hourly and daily-peak calibration. Grey: binomial reference band assuming 180 independent days." avoid_scaling=true loading="lazy" %}
</div>

The hourly quantiles are reasonably calibrated, yet taking their maximum underestimates the daily peak quantiles. The aggregation head improves calibration and reduces pinball loss, both at the 90th percentile and across all nine deciles.

| Daily-maximum forecast | Days covered at the 90th percentile (target: 162/180) | 90th-percentile pinball ↓ | Mean pinball ↓ |
| --- | ---: | ---: | ---: |
| Chronos sample paths (200 per day) | 137/180 (76.1%) | 0.398 | 0.565 |
| Chronos-3: maximum of hourly quantiles | 149/180 (82.8%) | 0.339 | 0.578 |
| Chronos-3: aggregation head | 159/180 (88.3%) | 0.317 | 0.513 |

Chronos also benefits from preserving temporal dependence: its sample-path maxima cover 137 days, compared with 124 using the maximum hourly quantile. Its lower overall coverage may partly reflect errors in its hourly forecasts.

The practical takeaway is to check calibration for the quantity of interest, whether it is an hourly reading, a daily peak, or a weekly total.

<details markdown="1">
<summary><strong>Forecast settings</strong></summary>

Both models use a 512-hour context, a 24-hour horizon, and nine deciles. For Chronos-3, cross-learning, context upsampling, symmetric averaging, and trend differencing are disabled for both hourly and aggregate forecasts. We reuse the 200 Chronos paths per window (seed 2027). The calibration curves use 4,320 hourly observations and 180 daily maxima.

</details>

## Summary

Looking back at the [architectural overview](#chronos-lineage), two aspects stand out across the four generations: what goes into the model and how it represents the forecast.

| Model | Inputs | Forecasts |
| --- | --- | --- |
| Chronos | Single-series tokens | Sample paths |
| Chronos-Bolt | Single-series patches | 9 quantiles per step |
| Chronos-2 | Patches and covariates | 21 quantiles per step |
| Chronos-3 | Patches, covariates, and text | 103 ordered quantiles per step; window aggregates |

Our electricity transformer example suggests that evaluating these models only through an error metric can obscure important differences. A forecast that anticipates a change in level may be useful for a different reason than one that tracks the hourly variations, and accurate marginal quantiles need not imply accurate estimates of peak risk.<d-footnote>Sundial (ICML 2025) <d-cite key="sundial"></d-cite> explores another direction: learning continuous distributions over future blocks with flow matching, rather than sampling individual discrete tokens.</d-footnote>

One interesting open question is whether we can retain the speed of direct quantile forecasting while recovering the temporal dependence needed to answer more general questions about the future.
