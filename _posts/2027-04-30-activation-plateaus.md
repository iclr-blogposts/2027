---
layout: distill
title: 'Activation Plateaus Are the Norm, and Sharpen With Scale'
description: >-
  In order to study activation plateaus systematically, we introduced the transition width, a metric that summarises the shape of an interpolation curve in a single number, and used it to sweep across model vocabularies, contexts and model sizes. Empirically, we find that sharp transitions between plateaus are the norm, with broad transitions concentrated among semantically related tokens, and that transitions become sharper with model size.
date: 2027-04-30
future: true
htmlwidgets: true
authors:
  - name: Anonymous
bibliography: 2027-04-30-activation-plateaus.bib
toc:
  - name: "1. Motivation"
  - name: "2. What are activation plateaus?"
    subsections:
      - name: "Metrics for Activation Plateaus"
  - name: "3. Methodology"
    subsections:
      - name: "Interpolation:"
      - name: "Measurement"
  - name: "4. Statistical properties of plateaus"
    subsections:
      - name: "4.1 Plateau transitions are common"
      - name: "4.2 Plateau transitions scale with size"
  - name: "5. Hypotheses: what do plateaus correspond to?"
    subsections:
      - name: "H1: Transition width is determined by activation-space distance"
      - name: "H2: More familiar inputs have sharper transitions"
      - name: "H3: Sharp transitions correspond to different next-token predictions"
      - name: "H4: Sharp transitions correspond to semantic differences of the last token"
      - name: "H5: Sharp plateau transitions reflect different future predictions"
      - name: "H6: Sharp plateau transitions indicate changes in active features"
  - name: "6. Discussion and Future Work"
  - name: "7. Conclusion"
  - name: "Appendix"
    subsections:
      - name: "A1: Plateau definition and metric"
      - name: "A2: Best practices:"
      - name: "A3: Properties of activation plateaus"
      - name: "A4 Extended Results"
---

## 1. Motivation
{: id="1-motivation"}

Interpreting the internal computations of large language models (LLMs) promises to let us monitor their latent reasoning, and check that they compute what we intend them to. As chain-of-thought becomes a less reliable window into model reasoning <d-cite key="korbak2025"></d-cite>, interpretability grows in importance, since we expect it to be considerably harder for a model to obfuscate its internal states than its verbalised reasoning. Delivering on the promises of interpretability, however, has proven as difficult. Many interpretability methods have been shown to have a strong dataset dependence <d-cite key="kissane2024,makou2026"></d-cite>, and it is generally hard to verify a method as the true features are unknown. Perturbation-based methods offer a promising direction, as they ground interpretability in how the model responds to changes to its activations <d-cite key="mack2024"></d-cite>. Activation plateaus are one such perturbation phenomenon and the focus of this study.

Perturbing LLM activations often result in little downstream response; a phenomenon known as activation plateaus <d-cite key="heimersheim2024"></d-cite>. This is in tension with the linear representation hypothesis, which proposes that features are represented as directions in activation space, with intensity standing in for representation strength. Better understanding of plateaus then promises fundamental new knowledge about LLMs, as well as routes to improved reading and editing of LLM activations <d-cite key="finlayson2026"></d-cite>.

To our knowledge, no previous study of activation plateaus introduced a quantitative metric for plateau intensity, which limits large-scale, automated studies. As part of our proposed best practices for studying activation plateaus, we introduce such metrics and use them to conduct systematic sweeps across the model’s vocabulary. In this work, we describe these methods and our findings.

We make two types of contributions:

1. **Methodology and tooling**

   - We introduce new metrics for quantifying plateau intensity.
   - We introduce a software tool for easily running plateau experiments across different models and make it publicly available <a href="https://interpolation-review-interpolation-workbench.hf.space/" target="_blank" rel="noopener noreferrer" aria-label="Run the activation interpolation explorer">[LINK]</a>.
   - We compile best practices for experiments on activation plateaus to assist practitioners with their investigation.

2. **Empirical evidence on activation plateaus**

   - We show that activations plateaus exist for transitions between most token pairs, becoming more pronounced in bigger models.
   - We experimentally rule out token-level explanations for the existence of activation plateaus, and show that the existence of plateaus is not simply determined by distance in the residual stream.

## 2. What are activation plateaus?
{: id="2-what-are-activation-plateaus"}

Following Shinkle and Heimersheim <d-cite key="shinkle2025"></d-cite>, activation plateaus can be elicited by interpolating between the last-token activations of two inputs with common prefixes. Concretely, they interpolate the last token's early-layer activations from "The house is big" to "The house is in" (denoted "The house is \[big\] → \[in\]") and plot the effect on the last layer as L2 distance (Figure 1, left).

<div id="fig-1" class="plateau-figure">
<a class="figure-original" href="/2027/assets/img/2027-04-30-activation-plateaus/figure-1.png" target="_blank" rel="noopener" aria-label="View Figure 1 at full resolution">{% include figure.liquid path="assets/img/2027-04-30-activation-plateaus/figure-1.png" alt="Conceptual examples of the activation plateaus elicited through interpolations ‘The house is [big] -&gt; [in]’ (left) and ‘The house is [big] -&gt; [large]’ (right)." class="img-fluid" %}</a>
</div>

**Figure 1:** Conceptual examples of the activation plateaus elicited through interpolations ‘The house is \[big\] \-\> \[in\]’ (left) and ‘The house is \[big\] \-\> \[large\]’ (right).
{: .caption}

This results in an S-shaped effect curve, with two insensitive areas close to the endpoints (the plateaus) connected by an area of rapid transition. How clear the activation plateaus are depends strongly on the choice of activations to interpolate. In fact, Figure 1 (right) shows there are barely any plateaus when interpolating between ‘The house is big’ and ‘The house is large’. This shows that the plateau-transition-plateau phenomenon is not universal and raises the question of what determines the smoothness of a transition. In this work, we investigate several possible explanations.

### Metrics for Activation Plateaus
{: id="metrics-for-activation-plateaus"}

Previous work mostly investigates plateaus based on individual examples, with the exception of Ferreira da Silva and Heimersheim <d-cite key="ferreira2026correction"></d-cite>, who quantify a plateau by the perturbation strength required to reach the area of rapid transition. To our knowledge, no metric has been proposed to quantify the strength of the plateau effects in an interpolation. To fill this gap, we propose the **transition-width** metric.

<div id="fig-2" class="plateau-figure">
<a class="figure-original" href="/2027/assets/img/2027-04-30-activation-plateaus/figure-2.png" target="_blank" rel="noopener" aria-label="View Figure 2 at full resolution">{% include figure.liquid path="assets/img/2027-04-30-activation-plateaus/figure-2.png" alt="Conceptual visualisation of the transition-width metric." class="img-fluid" %}</a>
</div>

**Figure 2:** Conceptual visualisation of the *transition-width* metric. Transition-width is defined as the fraction of the interpolation path corresponding to the central 80% of the total downstream effect.
{: .caption}

The transition width is defined as the fraction of the interpolation path length corresponding to the central 80% of the total downstream effect<d-footnote>See section 3 for a discussion of different effect metrics.</d-footnote>.

$$
W = t_{0.9} - t_{0.1}, \quad t \in (0, 1)
$$

where $$t_{0.1}$$ and $$t_{0.9}$$ are the interpolation steps that lead to at least 10% and 90% of the total observed effect respectively. A transition width of $$W = 0.8$$ describes a curve that is approximately linear.

We use transition width for all of our interpolation experiments, and discuss alternative metrics and plateau definitions in Appendix A1.

## 3. Methodology
{: id="3-methodology"}

We now describe how we elicit plateaus and the settings used for our experiments. A more complete set of best practices can be found in Appendix A2.

### Interpolation:
{: id="interpolation"}

An interpolation is defined by three choices: the endpoint activations (base activation, end-activation), the layer and sequence positions where we interpolate (interpolation location), and the method used (interpolation method).

We use activations from forward passes on short token sequences as our **base activations.** We interpolate towards **end-activations**, that are results of equal length token sequence, with some token difference. We use spherical interpolation<d-footnote>Appendix A2.1.3 provides a comprehensive definition.</d-footnote> (**interpolation method)** which rotates between the endpoint directions and interpolates their norm difference linearly. This keeps the activation norm in the range of the endpoint activation norms and is preferable to a linear interpolation <d-cite key="ferreira2026correction"></d-cite>. For most experiments, we only interpolate the last token activation after the first layer (**interpolation location)**. For example pairs with multiple different tokens, or where the tokens differ at a position other than the last, we interpolate all tokens from the first differing position. This is necessary to prevent information about the base token leaking through early attention blocks at later positions with identical tokens.

### Measurement
{: id="measurement"}

The effect measurement is determined by the effect metric and the location where the effect is measured.<br>
We generally use the *cumulative-path progress* (metric) for measuring the effect.

$$
c(t_k) = \frac{\sum_{i=1}^{k} \lVert h_m(t_i) - h_m(t_{i-1}) \rVert_2}{\sum_{i=1}^{N} \lVert h_m(t_i) - h_m(t_{i-1}) \rVert_2}
$$

Here, $$t_k$$ is the $$k^{th}$$ interpolation step and $$h_m(t_k)$$ is the corresponding hidden state at the measurement location. $$N$$ is the total number of interpolation steps.

The metric measures the fraction of the output’s total path length traveled by perturbation step $${t}_{k}$$. We choose the $$c(t)$$ metric over the previous relative L2 distance of Shinkle and Heimersheim <d-cite key="shinkle2025"></d-cite>, as the latter has a moving denominator absorbing some of the effect<d-footnote>Check Appendix A2.2.2 for a more extensive explanation.</d-footnote>. When using $$c(t)$$ on quantised models caution is required as the quantization noise will distort the results<d-footnote>Quantization noise can add positive step length to $$c(t)$$, which can dominate the metric even under moderate sampling density ($$N=41$$). Check Appendix A2.2.2 for a more detailed analysis and proposed fixes.</d-footnote>.

For one experiment we further use the *line-path progress*. *Line-path progress* reports proportion of distance traveled along the straight line-path from $$h_m^{(A)}$$ and $$h_m^{(B)}$$, where $$A$$ and $$B$$ denote the base- and end-activation.

$$
p(t_k) = \frac{\big(h_m(t_k) - h_m^{(A)}\big) \cdot ( h_m^{(B)} -  h_m^{(A)})}{\lVert  h_m^{(B)} -  h_m^{(A)} \rVert_2^{2}}
$$

The activation at interpolation step $$t_k$$ is projected onto the line path, ignoring effects perpendicular to it. We further use the last layer latent states for measuring the effect (position).

## 4. Statistical properties of plateaus
{: id="4-statistical-properties-of-plateaus"}

With transition width as a quantitative measure of plateau strength, we can now run interpolations at scale and ask statistical questions about plateaus that were previously out of reach. We first sweep the full vocabulary of GPT-2 Large in two fixed contexts, asking how common sharp transitions are and what distinguishes the smooth exceptions (Section 4.1). We then sample many contexts across three model families of increasing size, asking how the distribution of transition widths changes with scale (Section 4.2).

### 4.1 Plateau transitions are common
{: id="4-1-plateau-transitions-are-common"}

The measurements in the previous section reveal two contrasting behaviors: sharp transitions between plateaus and smooth, nearly linear transitions. We suspect that these different shapes may reflect different ways in which language models process information. If so, understanding when each behavior occurs could offer clues about how models organize their internal representations. As a first step, we investigate whether sharp plateau transitions are the norm, and what distinguishes the cases where the model responds smoothly.

We take the input “The house was big” and replace "big" with another token B. For each of the other 50,256 tokens in GPT-2 Large’s vocabulary, we spherically interpolate between the first transformer block outputs of the two inputs at the final token position, and measure the transition width in the final residual stream. To check whether this pattern generalizes beyond the specific context of “The house was big”, we repeat the same sweep for “The capital of France”, replacing “France” with each of the other 50,256 vocabulary tokens.

In both sweeps, the distribution is strongly concentrated at narrow transition widths, with a relatively small tail of broad transitions (Figure 3). Sharp plateau transitions appear to be the dominant behavior in these settings, while smooth transitions are the exceptions.

<div id="fig-3" class="plateau-figure">
<a class="figure-original" href="/2027/assets/img/2027-04-30-activation-plateaus/figure-3.png" target="_blank" rel="noopener" aria-label="View Figure 3 at full resolution">{% include figure.liquid path="assets/img/2027-04-30-activation-plateaus/figure-3.png" alt="Plateau transitions are common across vocabulary sweeps." class="img-fluid" %}</a>
</div>

**Figure 3\. Plateau transitions are common across vocabulary sweeps. Most transitions are well below the linear baseline (W=0.8).** We performed separate vocabulary sweeps for “The house was big” (a) and “The capital of France” (b). For each base prompt, we constructed variants by replacing its final token with every other token in the model’s vocabulary. We then spherically interpolated between the base prompt’s residual-stream activation and that of each variant, both taken after the first transformer block. We measured the transition width $$W$$ at the final layer. Smaller widths indicate sharper transitions.
{: .caption}

Interestingly, broader transitions show recognizable semantic structure in both contexts. We identified the semantic patterns among the 50 widest transitions in each sweep and grouped them into categories, as shown in Table 1\. 88% of the tokens in the “big” sweep were classified as size- or amount-related words or word fragments, while 96% in the “France” sweep were classified as geographic terms or place-name components (Table 1). Examples include “huge”, “giant”, and “spacious” for the “big” sweep, and “Belgium”, “Spain”, and “Lyon” for the “France” sweep.

<div id="table-1"></div>

**Table 1\. Token categories among the 50 widest transitions in each vocabulary sweep.** Tokens were ranked by final-layer transition width. The semantically related category includes size- or amount-related terms and identifiable word fragments for `big`, and geographic terms and place-name components for `France`. Percentages are calculated within each set of 50 tokens.

| Category | Subcategory (big sweep) | big | Sub category (France sweep) | France |
| :---- | :---- | :---- | :---- | :---- |
| **Related** |  | **88%** |  | **96%** |
|  | Synonyms of big: huge, immense, gigantic, enormous, giant, spacious | 64% | European countries & regions: Belgium, Portugal, Spain, Latvia | 40% |
|  | Antonyms of big: tiny, microscopic, meager | 8% | European cities: Lyon, Lisbon, Valencia, Barcelona | 10% |
|  | Praise/intensity adjectives: splendid, majestic, formidable | 16% | African countries & cities: Algeria, Tunisia, Madagascar, Angola | 22% |
|  |  |  | Americas, Caribbean & Pacific: Rica, Rico, Bahamas, Trinidad, Bolivia | 22% |
|  |  |  | Middle East: Palestin | 2% |
| **Code-like / scraped strings** | SolidGoldMagikarp, ゼウス | **4%** | (none) | **0%** |
| **Unrelated / ambiguous** | pandemonium, pieces, bananas | **8%** | Lucia, Guerrero | **4%** |

We hypothesize that the broad transitions involving code-like strings reflect their low frequency in the training data. This explanation is supported by a separate experiment in which training frequencies could be measured directly: interpolations involving lower-frequency tokens tended to produce broader transitions (see Section 5 H2.1 and A4.3).

### 4.2 Plateau transitions scale with size
{: id="4-2-plateau-transitions-scale-with-size"}

Previous work <d-cite key="janiak2024"></d-cite> already found evidence that transition width decreases with increasing model size. We were further interested in whether this effect depends on layer depth, or parameter count, and how the model size influences the distribution of transition widths.

We investigate scaling dynamics on Qwen 3 (base – 0.6B, 1.7B, 4B, 8B, 14B), Olmo-2 (base – 1B, 7B, 13B, 32B), and Llama 3.1 (instruct – 8B, 70B). We sampled 100 examples from the FineWeb dataset and constrained the input to the first 5-10 tokens. As an interpolation to each token in the vocabulary (120k+) would exceed our compute budget, we constrained interpolation to the 500 most likely continuations. For this experiment we used line-path progress instead of cumulative-path progress<d-footnote>Check Appendix A2.2.2 for a detailed explanation.</d-footnote>.

<div id="fig-4" class="plateau-figure">
<a class="figure-original" href="/2027/assets/img/2027-04-30-activation-plateaus/figure-4.png" target="_blank" rel="noopener" aria-label="View Figure 4 at full resolution">{% include figure.liquid path="assets/img/2027-04-30-activation-plateaus/figure-4.png" alt="The plot shows median transition width in correlation with parameter count (left), and layer depth (right)." class="img-fluid" %}</a>
</div>

Figure 4: The plot shows median transition width in correlation with parameter count (left), and layer depth (right).
{: .caption}

 For all three model families parameter count and layer depth has a negative correlation with transitions width; transitions get smaller with increased size and depth. While layer depth might seem to have a tighter correlation with transition width, the Qwen 3 model family shows that models with same depth but different parameter counts have varying median transition width. We see this as evidence that likely both parameter count as well as depth is relevant for the strength of the plateau effect, however, it is hard to draw broad conclusions. There might be many other aspects to the models architecture and training that have an influence on the transition width.

<div id="fig-5" class="plateau-figure">
<a class="figure-original" href="/2027/assets/img/2027-04-30-activation-plateaus/figure-5.png" target="_blank" rel="noopener" aria-label="View Figure 5 at full resolution">{% include figure.liquid path="assets/img/2027-04-30-activation-plateaus/figure-5.png" alt="The plot shows the distribution of transition widths (right)." class="img-fluid" %}</a>
</div>

Figure 5 The plot shows the distribution of transition widths (right).
{: .caption}

The distribution of transition width further not only shifts to the left (smaller transitions), but also becomes narrower. For large models (i.e. Llama 3.1 70B, Olmo 2 32B) most of the transitions are smaller than 0.1, which makes very distinct plateaus the norm. Despite the shift of the probability mass, the movement in the extremes is less strong. Maximum transition width for Qwen 3 reduces from 0.835 to 0.726 and min transition width from 0.031 to 0.011. Qualitative analysis indicates that interpolation pairs that preserve meaning generally keep a larger transition width, while others decline.<br>
We interpret these findings as preliminary evidence that plateaus might be linked to model capacity; the model learns to distinguish between similar input samples more distinctively when capacity grows.

## 5. Hypotheses: what do plateaus correspond to?
{: id="5-hypotheses-what-do-plateaus-correspond-to"}

We have seen that plateaus are the norm. It is tempting to interpret differences in transition sharpness as evidence of how a model organizes its representations. Before drawing that conclusion, however, we first check for a trivial explanation: that plateaus simply reflect the distance between the endpoints. Having ruled this out, we test several hypotheses that are each plausible a priori, relating plateaus to the model's familiarity with its inputs, the meaning of the final token, the model's predictions, and the features it uses. We note that these hypotheses are not mutually exclusive, and some are hard to separate experimentally.

### H1: Transition width is determined by activation-space distance
{: id="h1-transition-width-is-determined-by-activation-space-distance"}

Differences in transition sharpness could simply reflect how far apart the interpolated endpoints lie in activation space. We first test this possibility at the interpolation layer, comparing transition width with the distance between the endpoints.

We use the same “The house was big” setup, keeping the preceding context fixed. At the output of the first transformer block, we spherically interpolate between the final-token activation for “big” and that for another vocabulary token. For each pair, we calculate the interpolation path length as the sum of Euclidean (L2) step distances along the path and compare it with the transition width at the final-block residual-stream readout.

<div id="fig-6" class="plateau-figure">
<a class="figure-original" href="/2027/assets/img/2027-04-30-activation-plateaus/figure-6.png" target="_blank" rel="noopener" aria-label="View Figure 6 at full resolution">{% include figure.liquid path="assets/img/2027-04-30-activation-plateaus/figure-6.png" alt="Transition width shows only a weak correlation with interpolation path length." class="img-fluid" %}</a>
</div>

**Figure 6\. Transition width shows only a weak correlation with interpolation path length.** Final-block transition width W versus cumulative L2 distance along the spherical interpolation path at the output of block 0 in GPT-2 Large. Each point represents one interpolation; only monotonic final-block curves are included; color indicates local point density on a logarithmic scale.
{: .caption}

As shown in Figure 6, We did not observe a consistent tendency for shorter interpolation paths to produce broader transitions. Broad and narrow transitions occurred at comparable distances, suggesting that the smooth cases cannot be explained simply by unusually small input perturbations. Results from other LLMs support the same conclusion (see Appendix A4.2).

We were further interested in the relationship of transition width and distance at the last layer. For this we reuse the data from the scaling experiment presented in section 4.2.

<div id="fig-7" class="plateau-figure">
<a class="figure-original" href="/2027/assets/img/2027-04-30-activation-plateaus/figure-7.png" target="_blank" rel="noopener" aria-label="View Figure 7 at full resolution">{% include figure.liquid path="assets/img/2027-04-30-activation-plateaus/figure-7.png" alt="Final layer transition width versus relative distance (L2) at final layer." class="img-fluid" %}</a>
</div>

Figure 7: Final layer transition width versus relative distance (L2) at final layer.
{: .caption}

The three panels show the point cloud correlation between transition width and relative distance of the smallest (0.6B), median (4B), and biggest Qwen model. We use relative distance to make models with different depth and hidden dimension count comparable. At the last layer, transition width is moderately negatively correlated with endpoint distance: pairs whose endpoints end up further apart tend to have sharper transitions. This correlation weakens with increasing model size<d-footnote>The separated patch in the Qwen 3 14B results is one prompt with an unusually low activation norm of the clean activation, thus separating interpolations from the bulk.</d-footnote>.

<div id="fig-8" class="plateau-figure">
<a class="figure-original" href="/2027/assets/img/2027-04-30-activation-plateaus/figure-8.png" target="_blank" rel="noopener" aria-label="View Figure 8 at full resolution">{% include figure.liquid path="assets/img/2027-04-30-activation-plateaus/figure-8.png" alt="Rank correlation and slope of final layer transition width versus relative distance (L2)." class="img-fluid" %}</a>
</div>

Figure 8: Rank correlation and slope of final layer transition width versus relative distance (L2).
{: .caption}

Measuring rank correlation and fitting a linear function to the data validates the visual intuition<d-footnote>We use within-prompt estimators to eliminate prompt-based effects due to a low activation norm of the base activation.</d-footnote>. Both the median Spearman correlation and the slope are negative and move towards zero with increasing model size .

### H2: More familiar inputs have sharper transitions
{: id="h2-more-familiar-inputs-have-sharper-transitions"}

#### H2.1 More familiar tokens have sharper transitions
{: id="h2-1-more-familiar-tokens-have-sharper-transitions"}

Another possibility is that activation plateaus reflect the model’s familiarity with its inputs. As discussed by Ferreira da Silva and Heimersheim <d-cite key="ferreira2026correction"></d-cite> and investigated by Finlayson et al. <d-cite key="finlayson2026"></d-cite>, LLMs may exhibit broad basins of attraction in activation space, within which predictions remain stable under perturbations. Building on this view, we hypothesize that repeated exposure during training could make downstream responses to familiar inputs more stable under small activation perturbations, producing broader regions of stability separated by sharper transitions—a form of learned robustness. This could help explain why unusual tokens appeared among the broadest transitions in our vocabulary sweeps.

We examined the relationship between training frequency and transition width in a character-level GPT, where each character’s frequency in the training data is known. The training setup follows Humayun et al. <d-cite key="humayun2024"></d-cite>. The model architecture, training setup, and interpolation procedure are described in Appendix A4.3. As shown in Figure 9, more frequent characters tended to have narrower transitions, while interpolations involving rare characters generally changed more gradually. We also observed a weaker association in the same direction in Pythia-1.4B (see Appendix A4.4). These results support a relationship between familiarity with individual tokens and transition sharpness. However, some tokens have similar occurrences but have quite different transition widths, so model familiarity doesn’t fully explain the effect.

<div id="fig-9" class="plateau-figure">
<a class="figure-original" href="/2027/assets/img/2027-04-30-activation-plateaus/figure-9.png" target="_blank" rel="noopener" aria-label="View Figure 9 at full resolution">{% include figure.liquid path="assets/img/2027-04-30-activation-plateaus/figure-9.png" alt="More frequent characters tend to have narrower transitions." class="img-fluid" %}</a>
</div>

**Figure 9\. More frequent characters tend to have narrower transitions.** In a character-level GPT, we performed a character sweep using “My house was b” as the base prompt, replacing “b” with every other character in the model’s vocabulary. We then spherically interpolated between the base prompt’s residual-stream activation and that of each variant. Each point plots the resulting transition width $$W$$ (measured from the logits) against the replacement character’s count in the training dataset.
{: .caption}

#### H2.2 More familiar contexts have sharper transitions
{: id="h2-2-more-familiar-contexts-have-sharper-transitions"}

Input familiarity can stem either from individual tokens or from the surrounding context formed by a token sequence. Having tested token-level familiarity, we next asked whether plateau behavior also depends on context familiarity. However, context familiarity is difficult to define cleanly: contexts can vary in how closely they relate to the endpoint tokens, so raw frequency alone is insufficient to characterize familiarity. We therefore contrasted two extremes on the familiarity spectrum: random token sequences (unfamiliar) and common natural-language phrases (familiar).

In GPT-2 Large, we kept the endpoint words fixed and varied their shared prefix, interpolating between the final-token activations after the first transformer block. As shown in Figure 10, clear plateau transitions persisted for “big” **→** “in” even under random-token prefixes, which we assume the model is least familiar with as they rarely appear in the training corpus. For comparison, we picked some common natural-language prefix phrases that the model should be familiar with, and they generally produced sharper transitions, while the random prefix made the change more gradual. Context therefore affects transition sharpness, but a coherent natural-language context is not necessary for plateaus to occur.

<div id="fig-10" class="plateau-figure">
<a class="figure-original" href="/2027/assets/img/2027-04-30-activation-plateaus/figure-10.png" target="_blank" rel="noopener" aria-label="View Figure 10 at full resolution">{% include figure.liquid path="assets/img/2027-04-30-activation-plateaus/figure-10.png" alt="Sharp transitions persist under random-token prefixes." class="img-fluid" %}</a>
</div>

**Figure 10\. Sharp transitions persist under random-token prefixes.** In GPT-2 Large, we interpolate between the final-token activations for “big” and “in” after the first transformer block, keeping the shared prefix fixed within each pair. Panels compare (a) natural-language prefixes and (b) random-token prefixes. Each curve represents one prefix and shows the cumulative-path progress c(t) of the logits along the interpolation. The grey dashed line indicates the linear reference c(t)=t. Both conditions exhibit regions of relative stability separated by sharp transitions, showing that a coherent natural-language context is not necessary for plateau behavior.
{: .caption}

Together, these observations suggest that familiarity may help shape plateau behavior partly at the level of individual tokens. Frequently encountered tokens can still produce sharp plateau transitions even in unfamiliar contexts, which suggests that the stability learned during training carries over even when the surrounding context is new. However, tokens with similar training frequencies can still exhibit different transition strengths. What accounts for this variation remains an open question.

### H3: Sharp transitions correspond to different next-token predictions
{: id="h3-sharp-transitions-correspond-to-different-next-token-predictions"}

Intuitively, sharp transitions may reflect that the next-token predictions are very different. For example, “My house is big” is likely to be followed by punctuation such as a comma, whereas “My house is in” is likely to be followed by a place name such as “California,” so interpolating between the two inputs may produce an abrupt shift in prediction. We therefore hypothesized that transitions are sharper when these predictive patterns are more distinct. To test this, we investigated whether token pairs with more dissimilar next-token predictions exhibit sharper transitions.

To measure this, we use the LLM's next-token probability distributions. For each interpolation between two inputs, we compared the distributions predicted after the two inputs, using Jensen–Shannon divergence (JSD<d-footnote>The Jensen–Shannon divergence (JSD) is a symmetric measure of the difference between two probability distributions, defined as $$\operatorname{JSD}(P,Q)=\frac{1}{2}D_{\mathrm{KL}}(P\parallel M)+\frac{1}{2}D_{\mathrm{KL}}(Q\parallel M)$$, where $$M=(P+Q)/2$$ and $$D_{\mathrm{KL}}$$ denotes the Kullback–Leibler divergence. Using base-2 logarithms, JSD ranges from 0 for identical distributions to 1 for distributions with disjoint support.</d-footnote>). Low JSD indicates similar predictions, while high JSD indicates different predictions.

We measured the JSD and transition width over 3,000 interpolations. Each input is constructed by appending an eligible token to one of three predefined sentence prefixes: “The thing was \[token\],” “They said it was \[token\],” and “I thought it was \[token\]”. The token was determined to be eligible if it is lowercase and starts with a leading space to be grammarly correct, and it needs to have at least two letters to be semantically meaningful. To avoid interference of rare tokens, we made sure each eligible token occurred  at least 20,000 times in the corpus of measurement. We also required the token to be ranked among the model’s top 256 continuations within this token class for all three frames to avoid numerical instability in rare vocabularies. Using the final checkpoint of Pythia-1.4B-deduped, we interpolated between the two tokens’ residual states after the first transformer block, and measured the transition width of the output logits.

<div id="fig-11" class="plateau-figure">
<a class="figure-original" href="/2027/assets/img/2027-04-30-activation-plateaus/figure-11.png" target="_blank" rel="noopener" aria-label="View Figure 11 at full resolution">{% include figure.liquid path="assets/img/2027-04-30-activation-plateaus/figure-11.png" alt="More divergent next-token predictions are associated with sharper transitions, with substantial variation at similar JSD values." class="img-fluid" %}</a>
</div>

**Figure 11\. More divergent next-token predictions are associated with sharper transitions, with substantial variation at similar JSD values.** Transition width of the logits versus JSD (in bits) between endpoint next-token distributions in Pythia-1.4B-deduped. Each point represents one interpolation between prompts with the same sentence prefix and different final tokens. Colors and marker shapes distinguish the three prefixes. The Pearson correlation is (r \= \-0.559), indicating the plateau transition width is a moderate predictor of divergent downstream predictions.
{: .caption}

Pairs with more different successor distributions tended to have narrower transitions. Nevertheless, the result leaves substantial unexplained variation. Token pairs with almost identical successor JSD can still have very different transition widths, as the scatter in Figure 11 makes clear. The sharpness of plateau transitions is thus not explained by differences in next-token prediction statistics.

### H4: Sharp transitions correspond to semantic differences of the last token
{: id="h4-sharp-transitions-correspond-to-semantic-differences-of-the-last-token"}

Another hypothesis would be that plateaus transitions occur when interpolating between input tokens with different semantics. The interpolation ‘The house is \[big\] \-\> \[in\]’, for example, introduces a semantic change at the last token position, resulting in a strong plateau, whereas the interpolation ‘The house is \[big\] \-\> \[large\]’ does not, and hence might not have a strong plateau.

We found evidence against the hypothesis that plateaus correspond to semantics of the last input token by prepending contextual clues to otherwise identical inputs. We consider the following inputs:

| Contextual Clue | Common Suffix |
| :---- | :---- |
| Let’s talk about soccer: | The city of Hamburg |
| Let’s talk about geography: | The city of Hamburg |

If plateaus solely correspond to the semantics of the token at the last position, we shouldn’t observe a plateau as the last tokens are identical.

We test this on Llama 3.1 8B on a set of 50 prompts, each with two distinct contextual clues. As described in the methodology section, we interpolate all token positions from the first token of divergence (e.g. soccer vs. geography).

<div id="fig-12" class="plateau-figure">
<a class="figure-original" href="/2027/assets/img/2027-04-30-activation-plateaus/figure-12.png" target="_blank" rel="noopener" aria-label="View Figure 12 at full resolution">{% include figure.liquid path="assets/img/2027-04-30-activation-plateaus/figure-12.png" alt="Transition curves for interpolating between the contextual clues in 50 prompts." class="img-fluid" %}</a>
</div>

**Figure 12:** Transition curves for interpolating between the contextual clues in 50 prompts. The thick line is the transition curve of the pair with the median transition-width ("In the context of \[art\] \-\> \[geography\], Florence").
{: .caption}

The change of the contextual clues produces a clearly observable plateau. This is strong evidence against the hypothesis that plateaus correspond to semantic differences between the last input tokens.

### H5: Sharp plateau transitions reflect different future predictions
{: id="h5-sharp-plateau-transitions-reflect-different-future-predictions"}

Most activation-plateau experiments compare two endpoints of which next-token predictions differ. In that setting, a transition from one plateau to another might simply reflect the model switching between those two predictions. We wanted to know whether a transition between plateaus could instead reflect information that the model would use only later. To be more specific, we looked for sharp transitions between plateaus where the model’s next-token predictions stayed the same but its predictions for later tokens diverged.

We constructed a simple example:

> The capital of France is Paris. The capital of Japan<br>
> The capital of France is Paris. The capital of Germany

In both cases, we expect the next-token prediction to be "is", while the subsequent predictions should differ ("Tokyo" versus "Berlin"). If a plateau transition occurs despite identical immediate predictions, it could suggest that the transition reflects information about later predictions rather than solely the next token.

For this study, we used GPT-2 Large.  We spherically interpolated the block-0 output of the country token from “Japan” to “Germany,” and measured the cumulative progress in logits. The immediate prediction was nearly identical at the two endpoints. Both predicted “is”, their full next-token distributions differed by only 0.0014 bits of JSD, and “is” remained the top prediction at every point along the interpolation. The delayed predictions were completely different: the endpoint distributions after “is” differed by 0.9945 bits, close to the maximum possible value of one bit. Along the interpolation path, the top-1 subsequent prediction remained Tokyo, changed rapidly near the midpoint, and then settled on Berlin. As shown in Figure 13, the resulting plateau transition is sharp.

<div id="fig-13" class="plateau-figure">
<a class="figure-original" href="/2027/assets/img/2027-04-30-activation-plateaus/figure-13.png" target="_blank" rel="noopener" aria-label="View Figure 13 at full resolution">{% include figure.liquid path="assets/img/2027-04-30-activation-plateaus/figure-13.png" alt="The delayed prediction switches near the midpoint of the plateau transition." class="img-fluid" %}</a>
</div>

**Figure 13\. The delayed prediction switches near the midpoint of the plateau transition.** As we interpolate between the activations for “Japan” and “Germany,” the next-token prediction remains “is,” while the subsequent top-1 prediction switches from “Tokyo” to “Berlin” (top). The lower panel shows c(t), with the transition region shaded.
{: .caption}

### H6: Sharp plateau transitions indicate changes in active features
{: id="h6-sharp-plateau-transitions-indicate-changes-in-active-features"}

One possibility is that each plateau corresponds to a particular set of active features, and transitions occur when the set of active features changes. To test this, we constructed pairs of prompts that should produce the same next-token prediction but might activate different features. We note that this method is imperfect, as it rests on our assumptions of which features might activate for a given input, for which we do not have ground truth. Hence, our results here should be taken as suggestive.

We tested three examples:

1. **Copying vs. factual recall:** "The capital of France is Paris. The capital of France is" vs. "The capital of Spain is Madrid. The capital of France is". The first prompt provides the answer in the context, while the second requires recalling it.
2. **Different operations:** "The number after six is" vs. "The number before eight is". Both should produce "seven", but involve counting in opposite directions.
3. **Different factual associations:** "The author of Hamlet is" vs. "The author of Macbeth is". Both should produce "Shakespeare", although they may rely on different factual associations.

<div id="fig-14" class="plateau-figure">
<a class="figure-original" href="/2027/assets/img/2027-04-30-activation-plateaus/figure-14.png" target="_blank" rel="noopener" aria-label="View Figure 14 at full resolution">{% include figure.liquid path="assets/img/2027-04-30-activation-plateaus/figure-14.png" alt="Sharp transitions may reflect changes in active features, even when both endpoints produce the same answer." class="img-fluid" %}</a>
</div>

**Figure 14\. Sharp transitions may reflect changes in active features, even when both endpoints produce the same answer.** We compare three examples using Gemma-2-9B-IT: (a) copying versus factual recall, (b) opposite counting operations, and (c) different factual associations. Panel (a) shows a sharp transition between relatively stable regions, and (b) shows a localized sharp change alongside gradual variation. In contrast, (c) shows an approximately linear transition. These examples provide suggestive evidence that sharp plateau transitions could indicate different sets of active features. Shaded regions mark the transition intervals; dotted lines show the linear reference.
{: .caption}

The first two examples exhibited plateau-like behavior, with relatively stable regions separated by a sharp transition, whereas the Hamlet–Macbeth pair showed a smooth transition. We interpret the sharp transitions in the first two cases as evidence that the endpoint activations occupy distinct plateaus. Both prompts in each of these pairs elicit the same correct answer. Since the output answer stays the same, the observed separation can be explained by differences in the features used to arrive at it, such as those involved in copying versus factual recall or counting in opposite directions. In the third example, changing the factual association while preserving the same type of retrieval task did not produce a sharp boundary.

## 6. Discussion and Future Work
{: id="6-discussion-and-future-work"}

Two broader interpretations of activation plateaus have been proposed elsewhere: that plateaus are a signature of feature-specific error correction, which theory suggests is necessary for computation in superposition <d-cite key="ferreira2026correction,hanni2024"></d-cite>, and that activations lie in distinct basins of attraction to which perturbed activations are pulled back <d-cite key="finlayson2026"></d-cite>. We refer to these works for a more in-depth discussion.

While this work does not provide conclusive evidence regarding the cause of activation plateaus, our experiments do rule out two explanations. First, transition width is not explained by the distance between the interpolated endpoints or the distance between the measured endpoints (H1). Second, plateaus do not require the final tokens of the two inputs to differ: a difference earlier in the context suffices (H4).

We also put forward several other hypotheses, for which we found only weaker evidence. Token familiarity (H2) and next-token divergence (H3) are both associated with transition sharpness but leave much of its variation unexplained. The evidence that plateaus track future predictions (H5) or the set of active features (H6), on the other hand, rests on a handful of hand-constructed examples and is therefore inconclusive.

The hypothesis that plateaus correspond to sets of active features is appealing, but hard to test without ground truth about which features a model uses. This suggests turning to toy models trained on data with known features, where one could check directly whether plateau boundaries coincide with changes in the set of active features.

Another direction is to estimate how many distinct plateaus a model has. Restricting to short inputs, so that the space of inputs can be sampled densely, one could interpolate between many pairs and group together inputs whose interpolations show no sharp transition, treating each group as a single plateau. If the number of plateaus grew with model size, that would suggest that larger models draw finer distinctions between inputs.

## 7. Conclusion
{: id="7-conclusion"}

In order to study activation plateaus systematically, we introduced the transition width, a metric that summarises the shape of an interpolation curve in a single number, and used it to sweep across model vocabularies, contexts and model sizes. We release a software tool for running such experiments across models <a href="https://interpolation-review-interpolation-workbench.hf.space/" target="_blank" rel="noopener noreferrer" aria-label="Run the activation interpolation explorer">[LINK]</a>, and compile best practices for eliciting and measuring plateaus (Appendix A2). Empirically, we find that sharp transitions between plateaus are the norm, with broad transitions concentrated among semantically related tokens, and that transitions become sharper with model size. We rule out two simple explanations for plateaus, endpoint distance and last-token semantics, and provide partial evidence on several others: transition width is associated with token familiarity and with next-token divergence, and sharp transitions can occur between inputs that share the same next-token prediction. What plateaus correspond to remains an open question, and we hope the metrics and tools introduced here make it easier to answer.

## Appendix
{: id="appendix"}

### A1: Plateau definition and metric
{: id="a1-plateau-definition-and-metric"}

In addition to the transition-width metric, we searched for a general metric describing plateau intensity that works for interpolations as well as any other perturbation. To this end, we define an activation plateau as:

> a region in activation space where small perturbations to a model’s early-layer activations have disproportionately small effects on downstream computation.<d-footnote>A similar definition is used in Ferreira da Silva and Heimersheim <d-cite key="ferreira2026correction"></d-cite>.</d-footnote>

Let $${t}_{i}$$ be the $$i$$th sampled perturbation coordinate and $${d}_{i}$$ the measured effect at $${t}_{i}$$, with $${t}_{0}={d}_{0}=0$$. For a threshold $$T>0$$, let $$k=\min\{i:{d}_{i}\geq T\}$$. We estimate the crossing coordinate $${t}_{T}$$ by linearly interpolating between $$({t}_{k-1},{d}_{k-1})$$ and $$({t}_{k},{d}_{k})$$. The proportional-effect line through $$(0,0)$$ and $$({t}_{T},T)$$ has slope $$\delta =T/{t}_{T}$$. We call the region before the threshold an activation plateau if $${d}_{i}<\delta {t}_{i}$$ at every sampled point with $$0<{t}_{i}<{t}_{T}$$.<br>
Figure A1 illustrates the definition for interpolation (left) and perturbation (right).

<div id="fig-a1" class="plateau-figure">
<a class="figure-original" href="/2027/assets/img/2027-04-30-activation-plateaus/figure-a1.png" target="_blank" rel="noopener" aria-label="View Figure A1 at full resolution">{% include figure.liquid path="assets/img/2027-04-30-activation-plateaus/figure-a1.png" alt="Visualised plateau definition for  interpolation (left) and perturbation (right)." class="img-fluid" %}</a>
</div>

Figure A1:  Visualised plateau definition for  interpolation (left) and perturbation (right).
{: .caption}

A plateau occurs when the effect curve lies below the proportional-effect line before the threshold, as it does in both panels. Inspired by Ferreira da Silva and Heimersheim <d-cite key="ferreira2026correction"></d-cite> we set the threshold in our experiments as half of the maximum effect measured in the perturbation sweep.

We define plateau intensity $$G$$ as the signed area between the proportional-effect line and the effect curve on $$[0,{t}_{T}]$$, divided by the area under the proportional-effect line over the same interval. Areas where the effect curve lies below the reference line contribute positively. Areas above it contribute negatively. If the effect stays in $$[0,T]$$ before the crossing, then $$G\in [-1,1]$$. The limiting cases $$G=1$$ and $$G=-1$$ correspond to ideal plateau and inverse-plateau shapes, respectively. A proportional effect gives $$G=0$$, as does any curve whose positive and negative contributions cancel.

$$
G =\frac{A}{A+B}  = 1-\frac{2}{Tt_T}  \left( \sum_{i=1}^{k-1} \frac{d_{i-1}+d_i}{2}(t_i-t_{i-1}) + \frac{d_{k-1}+T}{2}(t_T-t_{k-1}) \right)
$$

In Figure A1, $$A$$ is the signed area and $$A+B$$ is the area under the reference line.

While transition-width is the more intuitive metric, plateau-intensity can be used for both interpolation<d-footnote>For an interpolation, compute $$G$$ in each direction, once with $$A$$ as the base activation and once with $$B$$ as the base activation. Report the mean of the two scores.</d-footnote> and perturbation. Transition-width on the other hand only works for the interpolation case where two endpoints exist.

### A2: Best practices:
{: id="a2-best-practices"}

While investigating activation plateaus, several best practices should be considered to avoid skewed or inconclusive results. The best practices naturally divide into a section on ‘perturbation’ and one on ‘measurement’.

#### A2.1 Perturbation
{: id="a2-1-perturbation"}

A perturbation is defined by four choices: the activation we start from (base activation), the layer at which and sequence positions over which we perturb (perturbation location), the direction we move in (perturbation direction), and the method used (perturbation method).

##### A2.1.1 Base activation.
{: id="a2-1-1-base-activation"}

Plateaus appear around activations from ordinary forward passes (real activations) <d-cite key="heimersheim2024,shinkle2025,janiak2024,giglemiani2024,ferreira2026correction"></d-cite>. Synthetic activations, whether sampled randomly or constructed from SAE latents, do not necessarily show plateaus and should therefore be compared with real activations with care <d-cite key="heimersheim2024,giglemiani2024"></d-cite>. When a synthetic comparison is needed, sampling from a distribution fitted to real activations, $$h\sim N(\mu ,\Sigma )$$ <d-cite key="heimersheim2024,giglemiani2024"></d-cite>, gives a much fairer reference than sampling isotropically.

##### A2.1.2 Direction.
{: id="a2-1-2-direction"}

The direction determines much of what the effect curves express.

**Towards another activation:** For distinct endpoint activations, the direction from $${h}^{(A)}$$ to $${h}^{(B)}$$ is $$\hat v=\Delta h/\|\Delta h\|_2$$, where $$\Delta h={h}^{(B)}-{h}^{(A)}$$. As a baseline against other directions, though, it has an unfair advantage. The endpoint difference includes a component that subtracts the base activation, which can make this direction a stronger baseline than feature or random directions.

**Random directions**: Isotropic random directions behave quite differently from other perturbations <d-cite key="lee2024"></d-cite>, so they make a weak baseline. Lee and Heimersheim <d-cite key="lee2024"></d-cite> and Ferreira da Silva and Heimersheim <d-cite key="ferreira2026directions"></d-cite> argue for *mixture directions* instead: the difference between two other activations, either real ones (Real Mixture) or samples from the reference distribution (Cov-random Mixture). These directions are structured like the real thing without subtracting the base.

**Feature directions** are taken from SAE decoder rows <d-cite key="lee2024,ferreira2026directions"></d-cite> or contrastive mean differences over a set of samples <d-cite key="ferreira2026correction"></d-cite>. Interpreting them assumes that a direction means the same thing whichever activation it is added to. Plateaus are themselves part of the evidence against the linear representation hypothesis, so we treat this assumption with caution.

##### A2.1.3 Method.
{: id="a2-1-3-method"}

**Linear perturbation** adds a scaled direction vector to the base activation:

$$
h{'}_{p}(t)={h}_{p}+t\hat{v},
$$

where $${h}_{p}$$ is the base activation at perturbation location $$p$$, $$\hat{v}$$ is a unit vector in the perturbation direction, and $$t\in\mathbb R$$ is the signed perturbation magnitude. Equal increments in $$t$$ give equal Euclidean steps. The activation norm generally varies along the sweep, so any measured effect can reflect changes in both direction and norm.

**Spherical perturbation** rotates the base activation $${h}_{p}\ne 0$$ toward the target direction $$\hat{v}$$ while preserving its $${L}_{2}$$ norm. Let $$\hat h_p=h_p/\|h_p\|_2$$, and let $$\hat{u}$$ be the unit vector obtained by projecting $$\hat{v}$$ onto the subspace orthogonal to $${\hat{h}}_{p}$$:

$$
\hat u= \frac{\hat v-(\hat h_p^\top\hat v)\hat h_p} {\|\hat v-(\hat h_p^\top\hat v)\hat h_p\|_2}.
$$

The perturbed activation at angle $$\theta$$, measured in radians from the base direction toward $$\hat{v}$$, is

$$
h'_p(\theta)=\|h_p\|_2 \bigl(\cos\theta\,\hat h_p+\sin\theta\,\hat u\bigr).
$$

At $$\theta =0$$, this recovers $${h}_{p}$$. At $$\theta =\arccos ({\hat{h}}_{p}^{\top }\hat{v})$$, it reaches the target direction at the base norm. Equal increments in $$\theta$$ give equal angular steps. We generally prefer spherical perturbation when we want to measure the effect of changing direction at a fixed norm. <d-cite key="heimersheim2024,ferreira2026correction"></d-cite>

**Linear interpolation (lerp)** follows the straight line between two endpoint activations $${ {h}_{p}}^{(A)}$$ and $${ {h}_{p}}^{(B)}$$:

$$
h(t)=(1-t){ {h}_{p}}^{(A)}+t{ {h}_{p}}^{(B)},t\in [0,1].
$$

The interpolation parameter $$t$$ runs from the first activation at $$t=0$$ to the second at $$t=1$$. As with linear perturbation, the activation norm can vary along the path, even when the endpoint norms are equal. <d-cite key="shinkle2025,janiak2024"></d-cite>

**Spherical interpolation** applies spherical linear interpolation (slerp) to the unit directions of two nonzero endpoint activations and interpolates their norms linearly. Let $$\hat a=h_p^{(A)}/\|h_p^{(A)}\|_2$$, $$\hat b=h_p^{(B)}/\|h_p^{(B)}\|_2$$, and $$\omega =\arccos ({\hat{a}}^{\top }\hat{b})$$. For $$t\in [0,1]$$,

$$
h(t)= \underbrace{\bigl((1-t)\|h_p^{(A)}\|_2+t\|h_p^{(B)}\|_2\bigr)}_{\text{interpolated norm}} \underbrace{\left( \frac{\sin((1-t)\omega)}{\sin\omega}\,\hat a+ \frac{\sin(t\omega)}{\sin\omega}\,\hat b \right)}_{\text{interpolated unit direction}}.
$$

The direction rotates at a constant angular rate along the shorter arc, and the norm follows the linear schedule shown above. The path starts at $${h}_{p}^{(A)}$$ at $$t=0$$ and reaches $${h}_{p}^{(B)}$$ at $$t=1$$. Its norm is constant when the endpoint norms are equal.

Both spherical formulas above assume an angle strictly between $$0$$ and $$\pi$$ between the relevant directions. If the directions coincide, the direction stays fixed. If they are opposite, a rotation plane must be chosen.

##### A2.1.4 Location.
{: id="a2-1-4-location"}

**Layer.** Generally, perturbation should happen at an early layer, as the distance between perturbation and measurement is significant for the strength of the effect <d-cite key="shinkle2025"></d-cite>. Perturbing the input embeddings is also possible but may lead to unexpected results because tokens are discrete and their embeddings, especially those of subword tokens, do not lie on a continuous manifold <d-cite key="robinson2025"></d-cite>. The usual choice is to perturb at the input of the second layer. In case of interpolation over several token positions, the perturbation layer has to be chosen carefully (see below).

**Sequence position.** Most often, the perturbation happens exclusively at the last token of an input sequence <d-cite key="heimersheim2024,shinkle2025,janiak2024,giglemiani2024,ferreira2026directions"></d-cite>.  Perturbations of very short sequences (1–3 tokens) can give unexpected results. We therefore recommend using longer sequences. When interpolating between two prompts where the first divergence is earlier than the last token, perturbing only the last position or only at the position of divergence is not enough. Attention would still carry clean information around the perturbation into the final residual state. We therefore interpolate every position from the first diverging token onward. In multi-position settings we also noticed a dependence on layer choice. When interpolating over a long context, a perturbation layer that is too early can produce *inverse* plateaus ($$G<0$$) instead of plateaus. We don’t yet fully understand why this happens.

#### A2.2 Measurement
{: id="a2-2-measurement"}

##### A2.2.1 Representation space.
{: id="a2-2-1-representation-space"}

A common pitfall is measuring after the softmax, for example with KL divergence or log-probabilities <d-cite key="heimersheim2024,ferreira2026directions"></d-cite>. The softmax saturates, so even a perfectly linear change in logits becomes a plateau-shaped curve in probabilities. The plateau then comes from the readout rather than the network. We therefore measure before the softmax. The residual stream <d-cite key="shinkle2025,janiak2024,giglemiani2024,ferreira2026directions"></d-cite> puts perturbation and effect in the same space. Logits <d-cite key="janiak2024"></d-cite> are a linear map of the final hidden state and closer to the model’s prediction. They are, however, much higher-dimensional (vocabulary size rather than hidden size), and distances such as L2 carry less information there. The final layer can also behave atypically, probably due to retokenization, so we usually look at the layers before it as well.

##### A2.2.2 Distance metric.
{: id="a2-2-2-distance-metric"}

Plain L2 <d-cite key="shinkle2025,janiak2024,giglemiani2024,ferreira2026directions"></d-cite> and cosine distance <d-cite key="ferreira2026directions"></d-cite> are straightforward but absolute, which makes curves hard to compare across examples. The relative alternatives have flaws of their own.

Let $${h}_{m}({t}_{i})$$ denote the activation at measurement location $$m$$ for the $$i$$th sampled interpolation point, with $$i=0,\ldots ,N$$. The sweep has $$N$$ sampled steps.

**The relative L2 distance** of Shinkle and Heimersheim <d-cite key="shinkle2025"></d-cite>,

$$
d(t) = \frac{\lVert h_m(t) -  h_m^{(A)}\rVert_2}{\lVert h_m(t) - h_m^{(A)} \rVert_2 + \lVert h_m(t) - h_m^{(B)} \rVert_2},
$$

 has a shifting denominator. When the trajectory bulges away from the straight line between the endpoints $$A$$ and $$B$$, the denominator grows and the effect is underestimated.

The variant of Janiak et al. <d-cite key="janiak2024"></d-cite>,

$$
\tilde d(t) = \frac{\lVert h_m(t) - h_m^{(A)} \rVert_2}{\lVert h_m^{(B)} - h_m^{(A)} \rVert_2},
$$

fixes the denominator but counts any perpendicular movement as progress towards endpoint $$B$$.

We address this with two complementary metrics both either measuring the L2 distance or the angular distance.

***Cumulative progress*** reports what fraction of the total distance travelled by the output has been covered by $$t$$:

The *cumulative-path progress* reports distance in the Euclidean space:

$$
c(t_k) = \frac{\sum_{i=1}^{k} \lVert h_m(t_i) - h_m(t_{i-1}) \rVert_2}{\sum_{i=1}^{N} \lVert h_m(t_i) - h_m(t_{i-1}) \rVert_2}.
$$

Here, the normalization is fixed, so the moving-denominator problem disappears. Since every step counts, detours and backtracking count as movement rather than being misread as progress or regress. Flat sections of the curve mean the output barely moves, and steep sections mean movement is concentrated there. The reference line $$c=t$$ means even progress, not a straight path. Note that $$c$$ measures the sampled polyline, so a finer grid can reveal additional movement. When the sampled path has nonzero length, $$c({t}_{k})$$ is non-decreasing in $${t}_{k}$$ and runs from 0 to 1, even if the endpoints coincide.

With bfloat16 (bf16) readouts, rounding can introduce apparent movement between successive activations even on a plateau. Because Euclidean step lengths are nonnegative, these rounding errors can accumulate in $$c(t)$$ and dominate the measured progress as the sampling grid gets denser. To reduce this effect, we fit a principal curve by alternating between ridge-regularised least-squares fitting with 12 cubic B-spline basis functions and projecting each readout onto the nearest point on a 2,001-point grid along the fitted curve. We retain the fit with the lowest RMS projection error and compute $$c({t}_{i})=({s}_{i}-{s}_{0})/({s}_{P-1}-{s}_{0})$$, where $${s}_{i}$$ is the projected arc-length position of readout $$i$$ and $$P$$ is the number of readouts. We then apply a running maximum before computing the plateau metrics.

<div id="fig-a2" class="plateau-figure">
<a class="figure-original" href="/2027/assets/img/2027-04-30-activation-plateaus/figure-a2.png" target="_blank" rel="noopener" aria-label="View Figure A2 at full resolution">{% include figure.liquid path="assets/img/2027-04-30-activation-plateaus/figure-a2.png" alt="Quantisation error versus sampling density." class="img-fluid" %}</a>
</div>

**Figure A2:** Quantisation error versus sampling density. Errors in $$W$$ and $$G$$ grow with raw bf16 step lengths and stay low on dense grids with principal-curve fitting.
{: .caption}

The error sweep shows that principal-curve errors stay small on denser grids as errors from raw bf16 step lengths grow.

<div id="fig-a3" class="plateau-figure">
<a class="figure-original" href="/2027/assets/img/2027-04-30-activation-plateaus/figure-a3.png" target="_blank" rel="noopener" aria-label="View Figure A3 at full resolution">{% include figure.liquid path="assets/img/2027-04-30-activation-plateaus/figure-a3.png" alt="Principal-curve progress in Qwen3-4B-Base." class="img-fluid" %}</a>
</div>

**Figure A3:** Principal-curve progress in Qwen3-4B-Base. The 81-sample fit closely matches the float32 reference, while the 21-sample fit overstates transition sharpness.
{: .caption}

In the Qwen3 example, the fit with $$P=81$$ closely matches the dense float32 reference ($$W=0.386$$ vs. $$0.387$$, $$G=0.574$$ vs. $$0.560$$), while the fit with $$P=21$$ departs from the reference trajectory and makes the transition appear sharper.

**Line-path progress** $$p({t}_{k})$$ is the signed projection of the output displacement onto the line from $${h}_{m}^{(A)}$$ to $${h}_{m}^{(B)}$$, normalized by the endpoint separation. It can decrease or lie outside $$[0,1]$$ and is undefined when the endpoints coincide.

$$
p(t_k) = \frac{\big(h_m(t_k) - h_m^{(A)}\big) \cdot \big(h_m^{(B)} - h_m^{(A)}\big)}{\lVert h_m^{(B)} - h_m^{(A)} \rVert_2^{2}},
$$

The line-path progress metrics are a useful counterpart to the cumulative progress metrics as they focus on the direction we care most instead of counting any movement in any direction towards the effect.

##### A2.2.3 Aggregation
{: id="a2-2-3-aggregation"}

The maximum slope of the effect curve has been used to measure plateau strength <d-cite key="janiak2024"></d-cite> and to locate the “blowup” <d-cite key="giglemiani2024"></d-cite>. It works for clean sigmoid shapes, but uneven or non-plateau curves can produce steep slopes without a real plateau. The plateau (Gini) index and the transition width introduced above are less sensitive to such irregularities.

Plateau spans vary considerably between examples. Averaging curves point-by-point over $$t$$ therefore smooths out the plateaus and leaves a near-straight line with a wide error band. Medians have the same problem when plateaus are not aligned. In Figure 3 of Ferreira da Silva and Heimersheim <d-cite key="ferreira2026directions"></d-cite>, most individual SAE-feature curves show a plateau, yet their median is a straight line. We therefore compute a per-curve metric first, such as plateau index, transition width, or plateau span, and aggregate those values. Alternatively, we rescale each curve by its own half-effect point before combining them.

### A3: Properties of activation plateaus
{: id="a3-properties-of-activation-plateaus"}

We highlight ten properties of activation plateaus that have been demonstrated in public results:

#### When does plateau appear?
{: id="when-does-plateau-appear"}

1. **Plateaus occur across perturbation positions.** They arise when perturbing only the final token, all tokens simultaneously, or any single token other than the first.
2. **The chosen endpoints affect whether a clear plateau appears.** While perturbing the final token, Janiak et al. <d-cite key="janiak2024"></d-cite> found that some pairs of activations produced nearly linear curves, while others produced clear plateaus with sharp transitions.
3. **Activation plateaus are learned during training.** In experiments with OLMo checkpoints, Janiak et al. <d-cite key="janiak2024"></d-cite> found that interpolation-response curves were approximately linear at initialization and developed increasingly flat interiors and sharp transitions during training. This supports the view that plateaus are learned properties of the model’s computation, rather than generic consequences of the architecture.
4. **Plateaus were observed around model-generated activations, but not around random activations in the experiment.** In GPT-2 Small, Heimersheim and Mendel <d-cite key="heimersheim2024"></d-cite> found that perturbations around real activations caused little change in the output distribution, whereas perturbations around random activations produced more pronounced changes. The random activations were sampled from Gaussian distributions to match the mean and covariance of real activations.This result shows that matching the mean and covariance of real activations was not enough to reproduce the plateau.

#### When is the plateau stronger?
{: id="when-is-the-plateau-stronger"}

5. **Plateaus emerge progressively across layers.** Shinkle and Heimersheim <d-cite key="shinkle2025"></d-cite> found that interpolation curves in GPT-2 Large became flatter within the plateau and steeper at its boundary as the perturbed activation passed through more downstream layers. Their controlled experiments varying the number of intervening layers suggest that plateau formation is a distributed computation performed across multiple transformer blocks, rather than an effect localized to a single layer. Consistent with this, Janiak et al. <d-cite key="janiak2024"></d-cite> found that plateaus remained visible when interventions were performed at a later layer, although the transition became smoother.
6. **Plateau boundaries become sharper as model size increases.** Across the OLMo and Qwen2 model families, Janiak et al. <d-cite key="janiak2024"></d-cite> reported that larger models exhibited larger maximum slopes along activation-space interpolation paths. Thus, although stable regions are already present in relatively small models, the separation between them appears to become sharper with scale.
7. **Contrastive directions break plateaus sooner than random or SAE directions.** Ferreira da Silva and Heimersheim <d-cite key="ferreira2026directions"></d-cite> found that moving an activation along a contrastive direction, such as an English-to-Mandarin direction, changed the model at a smaller perturbation size than moving it along a random or SAE direction. In our terms, this suggests that plateaus have a shorter span along contrastive directions. However, the authors did not calculate plateau span using our half-effect measure.
8. **Spreading a perturbation across two candidate feature directions can increase the plateau span.** In later work, Ferreira da Silva and Heimersheim <d-cite key="ferreira2026correction"></d-cite> found that a perturbation along one candidate feature direction broke the plateau sooner than a perturbation spread across two such directions. This pattern appeared for contrastive, SAE, and MELBO directions, but not for random or PCA directions. This is a different comparison from the previous point: it compares one direction with a mixture of directions of the same type. These findings do not prove that the candidate directions are the model’s true feature directions.

#### What happens near a plateau boundary?
{: id="what-happens-near-a-plateau-boundary"}

9. **MLP Jacobian norms increase near plateau boundaries.** Shinkle and Heimersheim <d-cite key="shinkle2025"></d-cite> found that the Jacobian norms of MLP activations peaked near plateau boundaries and that these peaks became sharper in later layers. This suggests that MLPs respond more strongly to changes near the boundary. However, the result is a correlation and does not show that the increase in MLP sensitivity causes the plateau.

#### Which part of the model may create them?
{: id="which-part-of-the-model-may-create-them"}

10. **Plateaus are mainly created by MLP blocks in the tested model.** In GPT-2 Large, Shinkle and Heimersheim <d-cite key="shinkle2025"></d-cite> found that freezing MLP outputs removed the plateau, while freezing attention outputs did not. They also found that MLPs were more sensitive near the plateau boundary and that, in this region, more MLP neurons changed between positive and negative outputs. Together, these results suggest that MLPs create the plateau by responding differently on the two sides of its boundary.

### A4 Extended Results
{: id="a4-extended-results"}

#### A4.1 Plateau intensity and model size.
{: id="a4-1-plateau-intensity-and-model-size"}

Figures A4 and A5 show how plateau intensity $$G$$ varies with model size in the experiments described in Section 4.2.

<div id="fig-a4" class="plateau-figure">
<a class="figure-original" href="/2027/assets/img/2027-04-30-activation-plateaus/figure-a4.png" target="_blank" rel="noopener" aria-label="View Figure A4 at full resolution">{% include figure.liquid path="assets/img/2027-04-30-activation-plateaus/figure-a4.png" alt="Median plateau intensity versus parameter count (left) and number of transformer blocks (right)." class="img-fluid" %}</a>
</div>

Figure A4: Median plateau intensity versus parameter count (left) and number of transformer blocks (right).
{: .caption}

<div id="fig-a5" class="plateau-figure">
<a class="figure-original" href="/2027/assets/img/2027-04-30-activation-plateaus/figure-a5.png" target="_blank" rel="noopener" aria-label="View Figure A5 at full resolution">{% include figure.liquid path="assets/img/2027-04-30-activation-plateaus/figure-a5.png" alt="Distributions of plateau intensity by model family and size." class="img-fluid" %}</a>
</div>

Figure A5: Distributions of plateau intensity by model family and size.
{: .caption}

We further provide the min, median and max transition-width for all models discussed in section 4.2 in table A1.

<div id="table-a1"></div>

| Model family | Size | Min *W* | Median *W* | Max *W* |
| ----- | ----: | ----: | ----: | ----: |
| Qwen 3 Base | 0.6B | 0.031 | 0.264 | 0.835 |
|  | 1.7B | 0.023 | 0.207 | 0.794 |
|  | 4B | 0.013 | 0.152 | 0.742 |
|  | 8B | 0.012 | 0.128 | 0.691 |
|  | 14B | 0.011 | 0.098 | 0.726 |
| Llama 3.1 Instruct | 8B | 0.023 | 0.178 | 0.740 |
|  | 70B | 0.011 | 0.059 | 0.658 |
| OLMo 2 Base | 1B | 0.027 | 0.349 | 0.826 |
|  | 7B | 0.011 | 0.211 | 0.829 |
|  | 13B | 0.010 | 0.194 | 0.786 |
|  | 32B | 0.010 | 0.057 | 0.784 |

Table A1: Min, median and max transition-width for all models discussed in section 4.2

#### A4.2 Interpolation distance across models
{: id="a4-2-interpolation-distance-across-models"}

We extended the GPT-2 Large distance analysis to GPT-2 XL, Pythia-1.4B, Llama-3.1-8B, and Qwen3-8B-Base. For each model, we kept the prefix “The house was” fixed and interpolated from the final-token activation for “big” to that of each other vocabulary token after the first transformer block. We compared the L2 length of the SLERP path with transition width in the final-block residual stream. The relationship varied across models, with weak positive associations in some and little association in others. Broad and narrow transitions nevertheless occurred at comparable distances, indicating that interpolation distance alone does not explain transition sharpness.

<div id="fig-a6" class="plateau-figure">
<a class="figure-original" href="/2027/assets/img/2027-04-30-activation-plateaus/figure-a6.png" target="_blank" rel="noopener" aria-label="View Figure A6 at full resolution">{% include figure.liquid path="assets/img/2027-04-30-activation-plateaus/figure-a6.png" alt="Interpolation path length alone does not fully explain transition sharpness." class="img-fluid" %}</a>
</div>

<strong>Figure A6. Interpolation path length alon</strong>e does not fully explain transition sharpness. Final-block transition width versus the cumulative L2 length of the spherical interpolation path at the output of block 0 for GPT-2 XL, Pythia-1.4B, Llama-3.1-8B, and Qwen3-8B-Base. Each point represents an interpolation between the residual-stream activations of “The house was big” and “The house was \[token\]”, where \[token\] is any vocabulary token other than “big”. Colors indicate local point density on a logarithmic scale, normalized within each panel. Only monotonic final-block curves are included.
{: .caption}

The following figures (A7, A8) show the relationship of plateau-intensity and distance at the last layer. The setup is identical to that described in Section 5 H1.

<div id="fig-a7" class="plateau-figure">
<a class="figure-original" href="/2027/assets/img/2027-04-30-activation-plateaus/figure-a7.png" target="_blank" rel="noopener" aria-label="View Figure A7 at full resolution">{% include figure.liquid path="assets/img/2027-04-30-activation-plateaus/figure-a7.png" alt="Plateau intensity G versus relative endpoint distance \lVert x_B - x_A \rVert_2 / \lVert x_A \rVert_2, where {x}_{A} and {x}_{B} are the endpoint activations at the final-layer readout." class="img-fluid" %}</a>
</div>

Figure A7: Plateau intensity $$G$$ versus relative endpoint distance $$\lVert x_B - x_A \rVert_2 / \lVert x_A \rVert_2$$, where $${x}_{A}$$ and $${x}_{B}$$ are the endpoint activations at the final-layer readout.
{: .caption}

<div id="fig-a8" class="plateau-figure">
<a class="figure-original" href="/2027/assets/img/2027-04-30-activation-plateaus/figure-a8.png" target="_blank" rel="noopener" aria-label="View Figure A8 at full resolution">{% include figure.liquid path="assets/img/2027-04-30-activation-plateaus/figure-a8.png" alt="Median within-prompt slope (left) and median within-prompt Spearman rank correlation \rho (right) between plateau intensity and relative endpoint distance, plotted against parameter count." class="img-fluid" %}</a>
</div>

Figure A8: Median within-prompt slope (left) and median within-prompt Spearman rank correlation $$\rho$$ (right) between plateau intensity and relative endpoint distance, plotted against parameter count.
{: .caption}

#### A4.3 Character-level GPT: training and character classes
{: id="a4-3-character-level-gpt-training-and-character-classes"}

**Model and training.** We trained a character-level GPT on Tiny Shakespeare, using a 65-character vocabulary and a contiguous 90%/10% training–validation split. The model has 12 transformer blocks, 12 attention heads, a hidden width of 240, a context length of 128 characters, and dropout of 0.2. Training used Adam with no weight decay, batches of 48 sequences, and 30,000 steps. After a 100-step warmup, the learning rate decayed from $$10^{-3}$$ to $$10^{-4}$$ following a cosine schedule. We evaluated the final checkpoint, counted character frequencies in the training split, and interpolated the final-position residual state after the first transformer block.

**Transition width and character class.** We fixed one endpoint to “My house was ,” and replaced the final comma with each of the other 64 characters in the vocabulary. We measured the transition width for each pair and classified the replacement characters as lowercase letters, uppercase letters, punctuation or digits, or whitespace. With the comma as the anchor, transitions to most other punctuation marks were broader than those to letters. The digit “3” also produced a broad transition, and we suspect it is due to its low occurrence (27 times in the training split, about 0.003%).

<div id="fig-a9" class="plateau-figure">
<a class="figure-original" href="/2027/assets/img/2027-04-30-activation-plateaus/figure-a9.png" target="_blank" rel="noopener" aria-label="View Figure A9 at full resolution">{% include figure.liquid path="assets/img/2027-04-30-activation-plateaus/figure-a9.png" alt="Transitions from a comma to other punctuation marks tend to be broader than those to letters." class="img-fluid" %}</a>
</div>

**Figure A9. Transitions from a comma to other punctuation marks tend to be broader than those to letters.** Each bar shows the transition width obtained by interpolating between the final-position residual-stream activations of “My house was ,” and “My house was \[character\]”, where \[character\] is one of the other 64 vocabulary characters. Bars are sorted by increasing transition width; colors and hatching indicate character class.
{: .caption}

#### A4.4 Token frequency and transition width in Pythia
{: id="a4-4-token-frequency-and-transition-width-in-pythia"}

We examined the relationship between token frequency and transition width in Pythia-1.4B-deduped, using “My house was big” as a fixed endpoint and interpolating to “My house was \[token\]” across the model’s vocabulary. Token occurrences were counted in a 2.05-billion-token sample of the training stream. More frequent tokens tended to produce narrower transitions, as reflected in the declining median width across occurrence bins. Substantial variation remained among tokens with similar occurrence counts, indicating that frequency alone does not fully account for differences in transition sharpness.

<div id="fig-a10" class="plateau-figure">
<a class="figure-original" href="/2027/assets/img/2027-04-30-activation-plateaus/figure-a10.png" target="_blank" rel="noopener" aria-label="View Figure A10 at full resolution">{% include figure.liquid path="assets/img/2027-04-30-activation-plateaus/figure-a10.png" alt="More frequent tokens tend to have narrower transitions, with substantial variation at similar occurrence counts." class="img-fluid" %}</a>
</div>

**Figure A10. More frequent tokens tend to have narrower transitions, with substantial variation at similar occurrence counts.** Using Pythia-1.4B-deduped, we interpolate between the residual-stream activations of “My house was big” and “My house was \[token\]”, where \[token\] ranges over all vocabulary tokens except “big”. Each blue point plots the transition width against the replacement token’s occurrence count in a 2.05-billion-token sample of the training stream. Orange squares show median transition widths within occurrence bins.
{: .caption}

#### A4.5 Contextual-clue interpolations with identical final tokens.
{: id="a4-5-contextual-clue-interpolations-with-identical-final-tokens"}

The following plot shows the transition curves when interpolating between contextual clues on the 50 prompts expressed through plateau-intensity instead of transition width. The setup is identical to that described in H4.

<div id="fig-a11" class="plateau-figure">
<a class="figure-original" href="/2027/assets/img/2027-04-30-activation-plateaus/figure-a11.png" target="_blank" rel="noopener" aria-label="View Figure A11 at full resolution">{% include figure.liquid path="assets/img/2027-04-30-activation-plateaus/figure-a11.png" alt="Transition curves for interpolating between the contextual clues in 50 prompts." class="img-fluid" %}</a>
</div>

**Figure A11:** Transition curves for interpolating between the contextual clues in 50 prompts. The thick line is the transition curve of the pair with the median plateau-intensity ("Let's talk about \[movies\] \-\> \[geography\]: The town of Hollywood").
{: .caption}

Figure A11 shows the effect curves for 50 pairs of prompts that differ in their contextual clues and share a common suffix. The highlighted curve is the pair selected by median plateau intensity $$G$$.<br>
Across the 50 pairs, the mean plateau intensity was $$0.521$$ (SD $$0.108$$).

Further reading: Dmitry Vaintrob’s *In search of natural features* <d-cite key="vaintrob2026"></d-cite>.
