---
layout: distill
title: "The Fundamental Role of Schur Convexity in Uncertainty Estimation"
description: "We discuss how Schur convexity is a fundamental property of many confidences scores used for selective prediction in deep learning. We provide an intuitive introduction centred around the idea that confidence should decrease after a “Robin Hood” transfer that decreases inequality between softmax probabilities. We then discuss the quiet prevalence of Schur convexity in the confidence score literature, as well as the limits of the extent to which it characterises confidence score behaviour."
date: 2027-04-30
future: true
htmlwidgets: true
_styles: >
  .takeaway-box { margin: 1.4rem 0 1.6rem; padding: 1rem 1.1rem; border-left: 5px solid #2c7a7b; border-radius: 0 10px 10px 0; background: rgba(44, 122, 123, 0.08); }
  .takeaway-title { margin: 0 0 0.45rem; color: #2c7a7b; font-size: 1.15rem; font-weight: 700; letter-spacing: 0.04em; text-transform: uppercase; }
  .takeaway-box > :last-child { margin-bottom: 0; }
  d-article .equation-box { margin: 1.2rem 0 1.5rem; min-width: 0; max-width: 100%; overflow-x: auto; overflow-y: hidden; overscroll-behavior-x: contain; padding-block: 0.15rem; }
  d-article .equation-box mjx-container[display="true"] { margin-left: 0 !important; box-sizing: border-box; overflow: visible !important; }
  d-article .blog-widget { min-width: 0; max-width: 100%; }
  d-article .blog-widget > iframe { display: block; box-sizing: border-box; max-width: 100%; }
  @media (max-width: 1179px) { d-article > .blog-widget { grid-column: text; } }
  d-article d-footnote { display: inline-block; }
  table.reference-table { position: relative; }
  .table-reference { cursor: help; anchor-name: var(--table-reference-anchor); }
  .table-reference > d-cite, .table-reference > d-footnote { pointer-events: none; }
  .table-reference:focus-visible { outline: 2px solid var(--global-theme-color); outline-offset: 3px; }
  .table-reference-popup { position: absolute; left: 0; right: 0; top: auto; margin-top: calc(1.5em + 12px); z-index: 20000; visibility: hidden; pointer-events: none; text-align: left; white-space: normal; font-size: 16px; line-height: 1.5; color: var(--global-text-color); }
  .table-reference-popup::before { content: ''; position: absolute; inset: calc(-1.5em - 12px) 0 100%; }
  .table-reference-popup::after { content: ''; position: absolute; top: 100%; left: 0; right: 0; height: 12px; }
  .table-reference-popup-body { display: block; padding: 10px; max-height: min(45vh, 32rem); overflow: auto; overflow-wrap: anywhere; border: 1px solid var(--global-divider-color); border-radius: 4px; background: var(--global-bg-color); box-shadow: 0 0 7px rgba(0,0,0,.1); }
  .table-reference:is(:hover, :focus-within) > .table-reference-popup { visibility: visible; pointer-events: auto; }
  .table-citation-entry { display: block; }
  .table-citation-entry + .table-citation-entry { border-top: 1px solid var(--global-divider-color); margin-top: 10px; padding-top: 10px; }
  @supports (top: anchor(bottom)) {
  .table-reference-popup { position-anchor: var(--table-reference-anchor); top: calc(anchor(bottom) + 8px); margin-top: 0; position-try-fallbacks: flip-block; }
  .table-reference-popup::before { top: -10px; bottom: 100%; }
  }
  .blog-details { margin: 1.4rem 0 1.6rem; border: 1px solid rgba(125, 140, 160, 0.35); border-radius: 10px; background: rgba(125, 140, 160, 0.05); }
  .blog-details > summary { padding: 1rem 1.1rem; cursor: pointer; font-size: 20px; line-height: 1.4; font-weight: 600; }
  .blog-details > summary:focus-visible { outline: 2px solid currentColor; outline-offset: 3px; border-radius: 10px; }
  .blog-details-body { padding: 0 1.1rem 1rem; min-width: 0; }
  .blog-details-body > :last-child { margin-bottom: 0; }
  .blog-details, [data-property-number], .toc-anchor { scroll-margin-top: 90px; }
  #a-few-mathematical-details { scroll-margin-top: 150px; }
authors:
  - name: Anonymous
bibliography: 2027-04-30-uncertainty-schur-convexity.bib
toc:
  - name: "What Fundamental Properties Should a Confidence Score Have?"
  - name: "Schur Convexity Gives Us These Properties"
    subsections:
      - name: "Schur Convexity, Formally"
  - name: "Wait, They Were Schur-Convex All Along?"
  - name: "We Still Need Empirical Comparison"
  - name: "Additional Thoughts"
    subsections:
      - name: "Sequences of Probabilities"
      - name: "Not All Confidence Scores Are Schur-Convex"
  - name: "Concluding Remarks"
---
When discussing uncertainty estimation in deep learning, the first scenario that oft comes to mind is of the following shape:

- the model produces a measure of uncertainty about its prediction

- if the model is too uncertain, the prediction is deemed unreliable and discarded

This describes the setting of *selective prediction* <d-cite key="Geifman2017Selective,Malinin2021Shifts,Kang2025Scalable"></d-cite>: we *select* predictions where the model has high confidence and discard or process separately predictions with high uncertainty.<d-footnote>In this blogpost we use “confidence” and “uncertainty” simply as opposite notions.</d-footnote>

{% include figure.liquid path="assets/img/2027-04-30-uncertainty-schur-convexity/prediction_rejection.png" class="img-fluid" %}
<div class="caption">Selective prediction example: if the model is uncertain, an automated medical diagnosis is deferred to a human expert. Inspired by <d-cite key="Gehrung2021Triagedriven"></d-cite>.</div>

Selective prediction, defined broadly as above, covers a range of popular tasks such as misclassification detection<d-cite key="Hendrycks2017Baseline,Jaeger2023Call"></d-cite>, OOD detection<d-cite key="Zhang2023Openood"></d-cite> and best-of-n selection <d-cite key="Kang2025Scalable"></d-cite>.<d-footnote>Selective prediction is orthogonal to <em>confidence calibration</em>, which is not the focus of this blogpost. See <d-cite key="Xia2026Calibrated"></d-cite> for a blogpost that clarifies the differences.</d-footnote> It is well motivated by *safety critical* applications where serving a bad prediction comes with high costs.

*Confidence scores* <d-cite key="Jaeger2023Call"></d-cite> $C$ are functions that convert model outputs into a scalar measure of confidence/uncertainty. A selection *decision* can then be made, *e.g.* accept a prediction only if $C$ exceeds a certain confidence threshold. There is plenty of research on confidence scores <d-cite key="Jaeger2023Call,Zhang2023Openood,Vashurin2025Benchmarking"></d-cite>, generally focusing on improving their ability to distinguish good outputs from bad ones. The focus of this blogpost, however, lies elsewhere.

In this blogpost, we are interested in confidence scores $C$ that map the *softmax* output of a classification network into a scalar value,

<div class="equation-box">
$$
C:\Delta^{K-1}\to\mathbb{R}, \quad \boldsymbol{\pi}\mapsto C(\boldsymbol{\pi}), \quad \boldsymbol{\pi}\in\Delta^{K-1}.
\tag{1}
$$
</div>

where $\Delta^{K-1}$ is the probability simplex over $K$ discrete outcomes, *i.e.* the space of valid probability vectors. $C$ is then used to perform selection based on whether it exceeds a threshold,

<div class="equation-box">
$$
g(\boldsymbol \pi;\tau) = \begin{cases}
    0\text{ (reject prediction if uncertain)}, &\text{if }C(\boldsymbol \pi) < \tau\\
    1\text{ (accept prediction if confident)}, &\text{if }C(\boldsymbol \pi) \geq \tau~,
    \end{cases}
\tag{2}\label{eq:select}
$$
</div>

Notably, since the threshold can be freely set, strictly increasing transforms $h(C(\boldsymbol{\pi}))$ give equivalent performance.

{% include figure.liquid path="assets/img/2027-04-30-uncertainty-schur-convexity/selective_prediction_pipeline.png" class="img-fluid" %}
<div class="caption">Softmax-based confidence scores and selective prediction: \(C\) is a function that maps a categorical softmax distribution \(\boldsymbol \pi\) to a scalar measure of confidence. Higher-confidence predictions are selected according to a decision threshold.</div>

The AI research literature tends to take certain properties of softmax-based confidence scores *for granted*, and so readers may not have thought much about them. The aim of this blogpost is to shed some light on some oft-overlooked *fundamental* confidence score properties in an intuitive and enjoyable manner.<d-footnote>The ideas explored in this blogpost around Schur convexity are established in classical mathematics <d-cite key="hardy1929simple,marshall2011inequalities"></d-cite> and information theory <d-cite key="clausing1983type,cicalese2002supermodularity"></d-cite>. However, for the intended audience of AI researchers and practitioners, they are typically overlooked.</d-footnote>

<div class="takeaway-box" markdown="1">
<div class="takeaway-title">In this blogpost we:</div>

- Discuss some fundamental properties of confidence scores, building around the intuition that confidence ought to decrease when a softmax distribution becomes less unequal.

- Show how Schur convexity relates to these properties.

- Discuss the (quiet) prevalence of Schur-convex scores in the literature.

- Show that Schur convexity nonetheless permits a wide range of selection behaviour.

</div>

## <span class="toc-anchor" id="what-fundamental-properties-should-a-confidence-score-have"></span>What *Fundamental* Properties Should a Confidence Score Have? {#sec:confidence-properties}

If you were to ask a deep learning researcher or practitioner what properties a softmax confidence score $C(\boldsymbol \pi)$ ought to have, they would probably say the following two things straight away off the top of their head:<d-footnote>Note that in this section we will keep definitions informal to keep things intuitive for all readers.</d-footnote>

<style>
  .confidence-extrema-card-container {
    container: confidence-extrema / inline-size;
  }

  .confidence-extrema-card {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 1rem;
    margin: 0 0 1em;
  }

  .confidence-extrema-card__case {
    display: grid;
    grid-template-columns: minmax(0, 3fr) minmax(0, 2fr);
    align-items: center;
    gap: 0.75rem;
    min-width: 0;
    margin: 0;
    padding: 0.975rem 1.1rem;
    border: 1px solid rgba(80, 90, 105, 0.22);
    border-radius: 0.75rem;
    background: rgba(125, 140, 160, 0.07);
  }

  .confidence-extrema-card__property {
    margin: 0;
    min-width: 0;
    padding-right: 0.75rem;
    line-height: 1.45;
    overflow-wrap: break-word;
  }

  .confidence-extrema-card__expression {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 0.55rem;
    min-width: 0;
    padding-left: 0.75rem;
    border-left: 1px solid rgba(80, 90, 105, 0.22);
    color: inherit;
  }

  .confidence-extrema-card__expression-line {
    display: flex;
    align-items: center;
    justify-content: center;
    min-width: 0;
    flex-shrink: 0;
  }

  .confidence-extrema-card__extremum {
    gap: 0.22em;
    font-family: MJXZERO, MJXTEX, serif;
    font-size: 1.55rem;
    font-weight: 700;
    line-height: 1;
  }

  .confidence-extrema-card__operator {
    font-size: 0.72em;
    font-style: normal;
  }

  .confidence-extrema-card__c {
    flex: 0 0 auto;
    font-family: MJXZERO, MJXTEX-I, MJXTEX, serif;
    font-size: 1.24rem;
    font-weight: 700;
    font-style: normal;
    line-height: 1;
  }

  .confidence-extrema-card__paren {
    flex: 0 0 auto;
    font-family: MJXZERO, MJXTEX, serif;
    font-size: 1.52rem;
    font-weight: 300;
    line-height: 1;
    transform: scaleX(0.72);
  }

  .confidence-extrema-card__paren--left { margin-right: 0.05rem; }
  .confidence-extrema-card__paren--right { margin-left: 0.05rem; }

  .confidence-extrema-card__pmf {
    display: flex;
    align-items: end;
    justify-content: center;
    gap: 0.2rem;
    box-sizing: border-box;
    flex: 0 0 4.1rem;
    width: 4.1rem;
    height: 1.5rem;
    padding: 0 0.2rem 0.1rem;
    border-bottom: 1px solid rgba(80, 90, 105, 0.45);
    transform: translateY(-0.4rem);
  }

  .confidence-extrema-card__bar {
    width: 0.68rem;
    min-height: 0;
    border-radius: 0.12rem 0.12rem 0 0;
    background-color: #85a9c6;
  }

  .confidence-extrema-card__bar--full { height: 100%; }
  .confidence-extrema-card__bar--zero { height: 0; }
  .confidence-extrema-card__bar--equal { height: 25%; }

  @container confidence-extrema (max-width: 48rem) {
    .confidence-extrema-card { grid-template-columns: 1fr; }
  }

  @container confidence-extrema (max-width: 30rem) {
    .confidence-extrema-card__case { grid-template-columns: 1fr; }
    .confidence-extrema-card__property { padding-right: 0; }
    .confidence-extrema-card__expression {
      padding: 0.65rem 0 0;
      border-top: 1px solid rgba(80, 90, 105, 0.22);
      border-left: 0;
    }
  }
</style>

<div class="confidence-extrema-card-container">
<div class="confidence-extrema-card" data-concept-card="confidence-extrema">
  <section id="property-confidence-maximum" class="confidence-extrema-card__case" data-property-number="1" aria-label="Property 1: maximum confidence">
    <p class="confidence-extrema-card__property">
      <strong>Property 1</strong>: Confidence is <u>maximised</u> for a <u>one-hot</u> distribution, e.g. \([0,1,0,\dots,0]\)
    </p>
    <div class="confidence-extrema-card__expression" role="img" aria-label="Maximum confidence equals confidence of a one-hot probability mass function">
      <span class="confidence-extrema-card__expression-line confidence-extrema-card__extremum" aria-hidden="true">
        <span class="confidence-extrema-card__operator">max</span><span class="confidence-extrema-card__c">C</span><span>=</span>
      </span>
      <span class="confidence-extrema-card__expression-line" aria-hidden="true">
        <span class="confidence-extrema-card__c">C</span>
        <span class="confidence-extrema-card__paren confidence-extrema-card__paren--left">(</span>
        <span class="confidence-extrema-card__pmf">
          <span class="confidence-extrema-card__bar confidence-extrema-card__bar--zero"></span>
          <span class="confidence-extrema-card__bar confidence-extrema-card__bar--full"></span>
          <span class="confidence-extrema-card__bar confidence-extrema-card__bar--zero"></span>
          <span class="confidence-extrema-card__bar confidence-extrema-card__bar--zero"></span>
        </span>
        <span class="confidence-extrema-card__paren confidence-extrema-card__paren--right">)</span>
      </span>
    </div>
  </section>

  <section id="property-confidence-minimum" class="confidence-extrema-card__case" data-property-number="2" aria-label="Property 2: minimum confidence">
    <p class="confidence-extrema-card__property">
      <strong>Property 2</strong>: Confidence is <u>minimised</u> for a <u>uniform</u> distribution, \([\frac{1}{K},\frac{1}{K},\dots,\frac{1}{K}]\)
    </p>
    <div class="confidence-extrema-card__expression" role="img" aria-label="Minimum confidence equals confidence of a uniform probability mass function">
      <span class="confidence-extrema-card__expression-line confidence-extrema-card__extremum" aria-hidden="true">
        <span class="confidence-extrema-card__operator">min</span><span class="confidence-extrema-card__c">C</span><span>=</span>
      </span>
      <span class="confidence-extrema-card__expression-line" aria-hidden="true">
        <span class="confidence-extrema-card__c">C</span>
        <span class="confidence-extrema-card__paren confidence-extrema-card__paren--left">(</span>
        <span class="confidence-extrema-card__pmf">
          <span class="confidence-extrema-card__bar confidence-extrema-card__bar--equal"></span>
          <span class="confidence-extrema-card__bar confidence-extrema-card__bar--equal"></span>
          <span class="confidence-extrema-card__bar confidence-extrema-card__bar--equal"></span>
          <span class="confidence-extrema-card__bar confidence-extrema-card__bar--equal"></span>
        </span>
        <span class="confidence-extrema-card__paren confidence-extrema-card__paren--right">)</span>
      </span>
    </div>
  </section>
</div>
</div>

To many, this will be intuitive and obvious. When a model thinks there is only a single possible outcome, it should be maximally confident. On the other hand, when it assigns equal probability to all outcomes, it should be maximally uncertain.

Next, consider a *transfer* of probability mass from a larger probability to a smaller one, that makes the distribution less unequal, like Robin Hood -- stealing from the rich and giving to the poor.

<style>
    .robin-hood-transfer-container {
      container: robin-hood-transfer / inline-size;
    }

    /* Block 1: geometric spacing inherited from the original Property 1/2 boxes. */
    .robin-hood-transfer {
      display: grid;
      grid-template-columns: minmax(0, 1fr);
      align-items: center;
      gap: 0.75rem;
      box-sizing: border-box;
      min-width: 0;
      margin: 0 0 1em;
      padding: 0.975rem 1.1rem;
      border: 1px solid rgba(72, 100, 77, 0.23);
      border-radius: 0.75rem;
      background: rgba(91, 135, 101, 0.09);
    }
    .robin-hood-transfer__left {
      display: grid;
      grid-template-columns: minmax(0, 25fr) minmax(0, 20fr);
      align-items: center;
      gap: 0.75rem;
      min-width: 0;
    }
    .robin-hood-transfer__definition {
      margin: 0;
      min-width: 0;
      line-height: 1.45;
      overflow-wrap: break-word;
    }
    .robin-hood-transfer__clip-slot {
      display: flex;
      justify-content: center;
      align-items: center;
      min-width: 0;
      padding: 0 0.25rem;
    }
    .robin-hood-transfer__clip {
      display: block;
      width: min(100%, 97.6px);
      height: auto;
      object-fit: contain;
    }
    .robin-hood-transfer__right {
      display: flex;
      align-items: center;
      justify-content: center;
      min-width: 0;
      padding-top: 0.75rem;
      border-top: 1px solid rgba(72, 100, 77, 0.23);
    }
    .robin-hood-transfer__diagram {
      display: block;
      width: 100%;
      max-width: 100%;
      height: auto;
      overflow: visible;
    }
    @container robin-hood-transfer (max-width: 48rem) {
      .robin-hood-transfer { grid-template-columns: minmax(0,1fr); }
      .robin-hood-transfer__right {
        padding: 0.75rem 0 0;
        border-top: 1px solid rgba(72, 100, 77, 0.23);
        border-left: 0;
      }
    }
    @container robin-hood-transfer (max-width: 32rem) {
      .robin-hood-transfer__left { grid-template-columns: minmax(0, 1fr); }
      .robin-hood-transfer__clip { width: min(100%, 100px); }
    }
</style>

<div class="robin-hood-transfer-container">
<div class="robin-hood-transfer" data-concept-card="robin-hood" role="group" aria-label="Robin Hood transfer">
      <div class="robin-hood-transfer__left">
        <p class="robin-hood-transfer__definition">
          <strong>Robin Hood Transfer</strong>: Move probability mass \(\delta\) from a larger probability \(\pi_i\) to a smaller one \(\pi_j\), where \(\pi_i > \pi_j\) and \(0 < \delta < \pi_i - \pi_j\). The distribution becomes “more equal”.
        </p>
        <div class="robin-hood-transfer__clip-slot">
          <img class="robin-hood-transfer__clip" src="{{ 'assets/img/2027-04-30-uncertainty-schur-convexity/robin-hood-robin-hood-transfer.png' | relative_url }}" alt="Robin Hood aiming a bow and arrow" width="369" height="400">
        </div>
      </div>
      <div class="robin-hood-transfer__right">
        <!-- Inline SVG generated from robin_hood_transfer_pmf_matched_half_height_fixed.svg. -->
<svg
   class="robin-hood-transfer__diagram"
   role="img"
   aria-label="Four probability distributions illustrating a Robin Hood transfer of probability mass from a larger class to a smaller class."
   version="1.1"
   id="svg1"
   width="392.336"
   height="82.134666"
   viewBox="0 0 392.336 82.134666"
   sodipodi:docname="robin_hood_transfer_pmf_matched_half_height_fixed.pdf"
   xmlns:inkscape="http://www.inkscape.org/namespaces/inkscape"
   xmlns:sodipodi="http://sodipodi.sourceforge.net/DTD/sodipodi-0.dtd"
   xmlns="http://www.w3.org/2000/svg"
   xmlns:svg="http://www.w3.org/2000/svg">
  <defs
     id="defs1">
    <clipPath
       clipPathUnits="userSpaceOnUse"
       id="clipPath26">
      <path
         d="m 80.78856,25.14102 v 6.66718 h 9.35408 v -6.66718 z"
         id="path26" />
    </clipPath>
    <clipPath
       clipPathUnits="userSpaceOnUse"
       id="clipPath28">
      <path
         d="m 80.78856,25.14102 v 6.66718 h 9.35408 v -6.66718 z"
         id="path28" />
    </clipPath>
    <clipPath
       clipPathUnits="userSpaceOnUse"
       id="clipPath30">
      <path
         d="m 80.78856,25.14102 v 6.66718 h 9.35408 v -6.66718 z"
         id="path30" />
    </clipPath>
    <clipPath
       clipPathUnits="userSpaceOnUse"
       id="clipPath32">
      <path
         d="m 80.78856,25.14102 v 6.66718 h 9.35408 v -6.66718 z"
         id="path32" />
    </clipPath>
    <clipPath
       clipPathUnits="userSpaceOnUse"
       id="clipPath34">
      <path
         d="m 80.78856,25.14102 v 6.66718 h 9.35408 v -6.66718 z"
         id="path34" />
    </clipPath>
    <clipPath
       clipPathUnits="userSpaceOnUse"
       id="clipPath36">
      <path
         d="m 80.78856,25.14102 v 6.66718 h 9.35408 v -6.66718 z"
         id="path36" />
    </clipPath>
    <clipPath
       clipPathUnits="userSpaceOnUse"
       id="clipPath38">
      <path
         d="m 80.78856,25.14102 v 6.66718 h 9.35408 v -6.66718 z"
         id="path38" />
    </clipPath>
    <clipPath
       clipPathUnits="userSpaceOnUse"
       id="clipPath40">
      <path
         d="m 80.78856,25.14102 v 6.66718 h 9.35408 v -6.66718 z"
         id="path40" />
    </clipPath>
    <clipPath
       clipPathUnits="userSpaceOnUse"
       id="clipPath42">
      <path
         d="m 80.78856,25.14102 v 6.66718 h 9.35408 v -6.66718 z"
         id="path42" />
    </clipPath>
    <clipPath
       clipPathUnits="userSpaceOnUse"
       id="clipPath44">
      <path
         d="m 80.78856,25.14102 v 6.66718 h 9.35408 v -6.66718 z"
         id="path44" />
    </clipPath>
    <clipPath
       clipPathUnits="userSpaceOnUse"
       id="clipPath46">
      <path
         d="m 80.78856,25.14102 v 6.66718 h 9.35408 v -6.66718 z"
         id="path46" />
    </clipPath>
    <clipPath
       clipPathUnits="userSpaceOnUse"
       id="clipPath52">
      <path
         d="m 197.01022,7.36172 v 6.6672 h 9.3545 v -6.6672 z"
         id="path52" />
    </clipPath>
    <clipPath
       clipPathUnits="userSpaceOnUse"
       id="clipPath54">
      <path
         d="m 197.01022,7.36172 v 6.6672 h 9.3545 v -6.6672 z"
         id="path54" />
    </clipPath>
    <clipPath
       clipPathUnits="userSpaceOnUse"
       id="clipPath56">
      <path
         d="m 197.01022,7.36172 v 6.6672 h 9.3545 v -6.6672 z"
         id="path56" />
    </clipPath>
    <clipPath
       clipPathUnits="userSpaceOnUse"
       id="clipPath58">
      <path
         d="m 197.01022,7.36172 v 6.6672 h 9.3545 v -6.6672 z"
         id="path58" />
    </clipPath>
    <clipPath
       clipPathUnits="userSpaceOnUse"
       id="clipPath60">
      <path
         d="m 197.01022,7.36172 v 6.6672 h 9.3545 v -6.6672 z"
         id="path60" />
    </clipPath>
    <clipPath
       clipPathUnits="userSpaceOnUse"
       id="clipPath62">
      <path
         d="m 197.01022,7.36172 v 6.6672 h 9.3545 v -6.6672 z"
         id="path62" />
    </clipPath>
    <clipPath
       clipPathUnits="userSpaceOnUse"
       id="clipPath64">
      <path
         d="m 197.01022,7.36172 v 6.6672 h 9.3545 v -6.6672 z"
         id="path64" />
    </clipPath>
    <clipPath
       clipPathUnits="userSpaceOnUse"
       id="clipPath66">
      <path
         d="m 197.01022,7.36172 v 6.6672 h 9.3545 v -6.6672 z"
         id="path66" />
    </clipPath>
    <clipPath
       clipPathUnits="userSpaceOnUse"
       id="clipPath68">
      <path
         d="m 197.01022,7.36172 v 6.6672 h 9.3545 v -6.6672 z"
         id="path68" />
    </clipPath>
    <clipPath
       clipPathUnits="userSpaceOnUse"
       id="clipPath70">
      <path
         d="m 197.01022,7.36172 v 6.6672 h 9.3545 v -6.6672 z"
         id="path70" />
    </clipPath>
    <clipPath
       clipPathUnits="userSpaceOnUse"
       id="clipPath72">
      <path
         d="m 197.01022,7.36172 v 6.6672 h 9.3545 v -6.6672 z"
         id="path72" />
    </clipPath>
  </defs>
  <sodipodi:namedview
     id="namedview1"
     pagecolor="#ffffff"
     bordercolor="#000000"
     borderopacity="0.25"
     inkscape:showpageshadow="2"
     inkscape:pageopacity="0.0"
     inkscape:pagecheckerboard="0"
     inkscape:deskcolor="#d1d1d1">
    <inkscape:page
       x="0"
       y="0"
       inkscape:label="1"
       id="page1"
       width="392.336"
       height="82.134666"
       margin="0"
       bleed="0" />
  </sodipodi:namedview>
  <g
     id="g1"
     inkscape:groupmode="layer"
     inkscape:label="1">
    <path
       id="path1"
       d="m 3.68521,3.38162 v 27.40622 c 0,0.56352 0.45683,1.02036 1.02036,1.02036 h 7.31378 c 0.56352,0 1.02035,-0.45684 1.02035,-1.02036 V 3.38162 c 0,-0.56352 -0.45683,-1.02035 -1.02035,-1.02035 H 4.70557 c -0.56353,0 -1.02036,0.45683 -1.02036,1.02035 z"
       style="fill:#85a9c6;fill-opacity:1;fill-rule:nonzero;stroke:none"
       transform="matrix(1.3333333,0,0,-1.3333333,7.192,67.710667)" />
    <path
       id="path2"
       d="m 16.72449,3.38162 v 9.62734 c 0,0.56352 0.45685,1.02037 1.02037,1.02037 h 7.31378 c 0.56352,0 1.02036,-0.45685 1.02036,-1.02037 V 3.38162 c 0,-0.56352 -0.45684,-1.02035 -1.02036,-1.02035 h -7.31378 c -0.56352,0 -1.02037,0.45683 -1.02037,1.02035 z"
       style="fill:#85a9c6;fill-opacity:1;fill-rule:nonzero;stroke:none"
       transform="matrix(1.3333333,0,0,-1.3333333,7.192,67.710667)" />
    <path
       id="path3"
       d="m 29.76422,3.38162 v 7.40447 c 0,0.56352 0.45683,1.02035 1.02036,1.02035 h 7.31379 c 0.56353,0 1.02036,-0.45683 1.02036,-1.02035 V 3.38162 c 0,-0.56352 -0.45683,-1.02035 -1.02036,-1.02035 h -7.31379 c -0.56353,0 -1.02036,0.45683 -1.02036,1.02035 z"
       style="fill:#85a9c6;fill-opacity:1;fill-rule:nonzero;stroke:none"
       transform="matrix(1.3333333,0,0,-1.3333333,7.192,67.710667)" />
    <path
       id="path4"
       d="m 42.80351,3.38162 v 2.95952 c 0,0.56352 0.45685,1.02037 1.02037,1.02037 h 7.31377 c 0.56352,0 1.02035,-0.45685 1.02035,-1.02037 V 3.38162 c 0,-0.56352 -0.45683,-1.02035 -1.02035,-1.02035 h -7.31377 c -0.56352,0 -1.02037,0.45683 -1.02037,1.02035 z"
       style="fill:#85a9c6;fill-opacity:1;fill-rule:nonzero;stroke:none"
       transform="matrix(1.3333333,0,0,-1.3333333,7.192,67.710667)" />
    <path
       id="path5"
       d="M 2.26778,2.36127 H 53.57544"
       style="fill:none;stroke:#9bb3c6;stroke-width:0.83687;stroke-linecap:round;stroke-linejoin:round;stroke-miterlimit:10;stroke-dasharray:none;stroke-opacity:1"
       transform="matrix(1.3333333,0,0,-1.3333333,7.192,67.710667)" />
    <path
       id="path6"
       d="m 80.78856,3.38162 v 27.40622 c 0,0.56352 0.45684,1.02036 1.02037,1.02036 h 7.31378 c 0.56352,0 1.02036,-0.45684 1.02036,-1.02036 V 3.38162 c 0,-0.56352 -0.45684,-1.02035 -1.02036,-1.02035 h -7.31378 c -0.56353,0 -1.02037,0.45683 -1.02037,1.02035 z"
       style="fill:#85a9c6;fill-opacity:1;fill-rule:nonzero;stroke:none"
       transform="matrix(1.3333333,0,0,-1.3333333,7.192,67.710667)" />
    <path
       id="path7"
       d="m 93.82785,3.38162 v 9.62734 c 0,0.56352 0.45683,1.02037 1.02035,1.02037 h 7.3138 c 0.56352,0 1.02036,-0.45685 1.02036,-1.02037 V 3.38162 c 0,-0.56352 -0.45684,-1.02035 -1.02036,-1.02035 h -7.3138 c -0.56352,0 -1.02035,0.45683 -1.02035,1.02035 z"
       style="fill:#85a9c6;fill-opacity:1;fill-rule:nonzero;stroke:none"
       transform="matrix(1.3333333,0,0,-1.3333333,7.192,67.710667)" />
    <path
       id="path8"
       d="m 106.86757,3.38162 v 7.40447 c 0,0.56352 0.45683,1.02035 1.02035,1.02035 h 7.3138 c 0.56352,0 1.02036,-0.45683 1.02036,-1.02035 V 3.38162 c 0,-0.56352 -0.45684,-1.02035 -1.02036,-1.02035 h -7.3138 c -0.56352,0 -1.02035,0.45683 -1.02035,1.02035 z"
       style="fill:#85a9c6;fill-opacity:1;fill-rule:nonzero;stroke:none"
       transform="matrix(1.3333333,0,0,-1.3333333,7.192,67.710667)" />
    <path
       id="path9"
       d="m 119.90688,3.38162 v 2.95952 c 0,0.56352 0.45683,1.02037 1.02035,1.02037 h 7.31378 c 0.56352,0 1.02036,-0.45685 1.02036,-1.02037 V 3.38162 c 0,-0.56352 -0.45684,-1.02035 -1.02036,-1.02035 h -7.31378 c -0.56352,0 -1.02035,0.45683 -1.02035,1.02035 z"
       style="fill:#85a9c6;fill-opacity:1;fill-rule:nonzero;stroke:none"
       transform="matrix(1.3333333,0,0,-1.3333333,7.192,67.710667)" />
    <path
       id="path10"
       d="M 79.37114,2.36127 H 130.6788"
       style="fill:none;stroke:#9bb3c6;stroke-width:0.83687;stroke-linecap:round;stroke-linejoin:round;stroke-miterlimit:10;stroke-dasharray:none;stroke-opacity:1"
       transform="matrix(1.3333333,0,0,-1.3333333,7.192,67.710667)" />
    <path
       id="path11"
       d="m 157.89192,3.38162 v 20.73926 c 0,0.56352 0.45683,1.02036 1.02036,1.02036 h 7.31379 c 0.56353,0 1.02036,-0.45684 1.02036,-1.02036 V 3.38162 c 0,-0.56352 -0.45683,-1.02035 -1.02036,-1.02035 h -7.31379 c -0.56353,0 -1.02036,0.45683 -1.02036,1.02035 z"
       style="fill:#85a9c6;fill-opacity:1;fill-rule:nonzero;stroke:none"
       transform="matrix(1.3333333,0,0,-1.3333333,7.192,67.710667)" />
    <path
       id="path12"
       d="m 170.93121,3.38162 v 9.62734 c 0,0.56352 0.45685,1.02037 1.02037,1.02037 h 7.31377 c 0.56352,0 1.02035,-0.45685 1.02035,-1.02037 V 3.38162 c 0,-0.56352 -0.45683,-1.02035 -1.02035,-1.02035 h -7.31377 c -0.56352,0 -1.02037,0.45683 -1.02037,1.02035 z"
       style="fill:#85a9c6;fill-opacity:1;fill-rule:nonzero;stroke:none"
       transform="matrix(1.3333333,0,0,-1.3333333,7.192,67.710667)" />
    <path
       id="path13"
       d="m 183.97093,3.38162 v 7.40447 c 0,0.56352 0.45683,1.02035 1.02036,1.02035 h 7.31379 c 0.56352,0 1.02036,-0.45683 1.02036,-1.02035 V 3.38162 c 0,-0.56352 -0.45684,-1.02035 -1.02036,-1.02035 h -7.31379 c -0.56353,0 -1.02036,0.45683 -1.02036,1.02035 z"
       style="fill:#85a9c6;fill-opacity:1;fill-rule:nonzero;stroke:none"
       transform="matrix(1.3333333,0,0,-1.3333333,7.192,67.710667)" />
    <path
       id="path14"
       d="m 197.01022,3.38162 v 9.62734 c 0,0.56352 0.45684,1.02037 1.02036,1.02037 h 7.31378 c 0.56352,0 1.02036,-0.45685 1.02036,-1.02037 V 3.38162 c 0,-0.56352 -0.45684,-1.02035 -1.02036,-1.02035 h -7.31378 c -0.56352,0 -1.02036,0.45683 -1.02036,1.02035 z"
       style="fill:#85a9c6;fill-opacity:1;fill-rule:nonzero;stroke:none"
       transform="matrix(1.3333333,0,0,-1.3333333,7.192,67.710667)" />
    <path
       id="path15"
       d="m 156.4745,2.36127 h 51.30765"
       style="fill:none;stroke:#9bb3c6;stroke-width:0.83687;stroke-linecap:round;stroke-linejoin:round;stroke-miterlimit:10;stroke-dasharray:none;stroke-opacity:1"
       transform="matrix(1.3333333,0,0,-1.3333333,7.192,67.710667)" />
    <path
       id="path16"
       d="m 234.99527,3.38162 v 20.73926 c 0,0.56352 0.45683,1.02036 1.02036,1.02036 h 7.31379 c 0.56352,0 1.02036,-0.45684 1.02036,-1.02036 V 3.38162 c 0,-0.56352 -0.45684,-1.02035 -1.02036,-1.02035 h -7.31379 c -0.56353,0 -1.02036,0.45683 -1.02036,1.02035 z"
       style="fill:#85a9c6;fill-opacity:1;fill-rule:nonzero;stroke:none"
       transform="matrix(1.3333333,0,0,-1.3333333,7.192,67.710667)" />
    <path
       id="path17"
       d="m 248.03458,3.38162 v 9.62734 c 0,0.56352 0.45683,1.02037 1.02035,1.02037 h 7.31378 c 0.56353,0 1.02036,-0.45685 1.02036,-1.02037 V 3.38162 c 0,-0.56352 -0.45683,-1.02035 -1.02036,-1.02035 h -7.31378 c -0.56352,0 -1.02035,0.45683 -1.02035,1.02035 z"
       style="fill:#85a9c6;fill-opacity:1;fill-rule:nonzero;stroke:none"
       transform="matrix(1.3333333,0,0,-1.3333333,7.192,67.710667)" />
    <path
       id="path18"
       d="m 261.0743,3.38162 v 7.40447 c 0,0.56352 0.45683,1.02035 1.02035,1.02035 h 7.31378 c 0.56352,0 1.02036,-0.45683 1.02036,-1.02035 V 3.38162 c 0,-0.56352 -0.45684,-1.02035 -1.02036,-1.02035 h -7.31378 c -0.56352,0 -1.02035,0.45683 -1.02035,1.02035 z"
       style="fill:#85a9c6;fill-opacity:1;fill-rule:nonzero;stroke:none"
       transform="matrix(1.3333333,0,0,-1.3333333,7.192,67.710667)" />
    <path
       id="path19"
       d="m 274.11359,3.38162 v 9.62734 c 0,0.56352 0.45683,1.02037 1.02035,1.02037 h 7.3138 c 0.56352,0 1.02036,-0.45685 1.02036,-1.02037 V 3.38162 c 0,-0.56352 -0.45684,-1.02035 -1.02036,-1.02035 h -7.3138 c -0.56352,0 -1.02035,0.45683 -1.02035,1.02035 z"
       style="fill:#85a9c6;fill-opacity:1;fill-rule:nonzero;stroke:none"
       transform="matrix(1.3333333,0,0,-1.3333333,7.192,67.710667)" />
    <path
       id="path20"
       d="m 233.57787,2.36127 h 51.30764"
       style="fill:none;stroke:#9bb3c6;stroke-width:0.83687;stroke-linecap:round;stroke-linejoin:round;stroke-miterlimit:10;stroke-dasharray:none;stroke-opacity:1"
       transform="matrix(1.3333333,0,0,-1.3333333,7.192,67.710667)" />
    <path
       id="path21"
       d="m 3.0922891,-6.8214375 c 0,-0.2109375 -0.1523438,-0.3867187 -0.3984375,-0.3867187 -0.2929688,0 -0.5859375,0.28125 -0.5859375,0.5742187 0,0.2109375 0.1523437,0.3867188 0.4101562,0.3867188 0.2460938,0 0.5742188,-0.2460938 0.5742188,-0.5742188 z M 2.2719766,-2.719875 c 0.1289062,-0.3164062 0.1289062,-0.3398437 0.234375,-0.6328125 0.09375,-0.2109375 0.140625,-0.3632812 0.140625,-0.5742187 0,-0.4921875 -0.3515625,-0.9023438 -0.890625,-0.9023438 -1.03125004,0 -1.44140629,1.5820313 -1.44140629,1.6875 0,0.1054688 0.10546875,0.1054688 0.12890625,0.1054688 0.10546875,0 0.1171875,-0.023437 0.17578125,-0.1992188 0.29296875,-1.0195312 0.72656249,-1.3476562 1.10156249,-1.3476562 0.09375,0 0.2695313,0 0.2695313,0.3515625 0,0.2226562 -0.070312,0.4570312 -0.1171875,0.5625 -0.082031,0.28125 -0.5742188,1.546875 -0.75,2.015625 -0.1054688,0.2929687 -0.25781254,0.6445312 -0.25781254,0.8789062 0,0.515625 0.37500004,0.890625 0.90234374,0.890625 1.0195313,0 1.4296875,-1.5820312 1.4296875,-1.6757812 0,-0.1054688 -0.1054687,-0.1054688 -0.1289062,-0.1054688 -0.1171875,0 -0.1171875,0.023437 -0.1640625,0.1875 -0.1992188,0.69140625 -0.5625,1.359375 -1.1132813,1.359375 -0.1875,0 -0.2695312,-0.1171875 -0.2695312,-0.36328125 0,-0.26953125 0.070312,-0.421875 0.3164062,-1.08984375 z m 0,0"
       style="fill:#525252;fill-opacity:1;fill-rule:nonzero;stroke:none"
       aria-label="i"
       transform="matrix(1.3333333,0,0,1.3333333,118.63867,78.064)" />
    <path
       id="path22"
       d="m 4.3359062,-6.8209844 c 0,-0.2109375 -0.1523437,-0.3867187 -0.421875,-0.3867187 -0.2460937,0 -0.5742187,0.2460937 -0.5742187,0.5742187 0,0.2226563 0.1523437,0.3867188 0.3984375,0.3867188 0.2929687,0 0.5976562,-0.28125 0.5976562,-0.5742188 z M 2.1327812,0.55010938 C 1.9335625,1.3704219 1.4062187,1.9915156 0.79684375,1.9915156 c -0.0703125,0 -0.234375,0 -0.421875,-0.09375 0.328125,-0.082031 0.4921875,-0.3632812 0.4921875,-0.5742187 0,-0.1757813 -0.12890625,-0.38671877 -0.421875,-0.38671877 -0.26953125,0 -0.5859375,0.23437497 -0.5859375,0.62109377 0,0.4335937 0.43359375,0.6796875 0.9609375,0.6796875 0.76171875,0 1.78124995,-0.5742188 2.05078125,-1.66406252 L 3.878875,-3.4108281 c 0.046875,-0.2226563 0.046875,-0.375 0.046875,-0.4101563 0,-0.6210937 -0.4570313,-1.0078125 -0.9960938,-1.0078125 -1.1132812,0 -1.7460937,1.5820313 -1.7460937,1.6875 0,0.1054688 0.1171875,0.1054688 0.140625,0.1054688 0.09375,0 0.1054687,-0.011719 0.1875,-0.2109375 0.28125,-0.6679688 0.7851562,-1.3359375 1.3828125,-1.3359375 0.1523437,0 0.3515625,0.046875 0.3515625,0.5039062 0,0.2460938 -0.035156,0.3632813 -0.082031,0.5507813 z m 0,0"
       style="fill:#525252;fill-opacity:1;fill-rule:nonzero;stroke:none"
       aria-label="j"
       transform="matrix(1.3333333,0,0,1.3333333,169.89067,76.649333)" />
    <path
       id="path23"
       d="m 3.0928047,-6.8214375 c 0,-0.2109375 -0.1523438,-0.3867187 -0.3984375,-0.3867187 -0.2929688,0 -0.5859375,0.28125 -0.5859375,0.5742187 0,0.2109375 0.1523437,0.3867188 0.4101562,0.3867188 0.2460938,0 0.5742188,-0.2460938 0.5742188,-0.5742188 z M 2.2724922,-2.719875 c 0.1289062,-0.3164062 0.1289062,-0.3398437 0.234375,-0.6328125 0.09375,-0.2109375 0.140625,-0.3632812 0.140625,-0.5742187 0,-0.4921875 -0.3515625,-0.9023438 -0.890625,-0.9023438 -1.03125001,0 -1.44140626,1.5820313 -1.44140626,1.6875 0,0.1054688 0.10546875,0.1054688 0.12890625,0.1054688 0.10546875,0 0.1171875,-0.023437 0.17578125,-0.1992188 0.29296875,-1.0195312 0.72656246,-1.3476562 1.10156246,-1.3476562 0.09375,0 0.2695313,0 0.2695313,0.3515625 0,0.2226562 -0.070312,0.4570312 -0.1171875,0.5625 -0.082031,0.28125 -0.5742188,1.546875 -0.75,2.015625 -0.1054688,0.2929687 -0.25781251,0.6445312 -0.25781251,0.8789062 0,0.515625 0.37500001,0.890625 0.90234371,0.890625 1.0195313,0 1.4296875,-1.5820312 1.4296875,-1.6757812 0,-0.1054688 -0.1054687,-0.1054688 -0.1289062,-0.1054688 -0.1171875,0 -0.1171875,0.023437 -0.1640625,0.1875 -0.1992188,0.69140625 -0.5625,1.359375 -1.1132813,1.359375 -0.1875,0 -0.2695312,-0.1171875 -0.2695312,-0.36328125 0,-0.26953125 0.070312,-0.421875 0.3164062,-1.08984375 z m 0,0"
       style="fill:#525252;fill-opacity:1;fill-rule:nonzero;stroke:none"
       aria-label="i"
       transform="matrix(1.3333333,0,0,1.3333333,221.44267,78.064)" />
    <path
       id="path24"
       d="m 4.3364219,-6.8209844 c 0,-0.2109375 -0.1523438,-0.3867187 -0.421875,-0.3867187 -0.2460938,0 -0.5742188,0.2460937 -0.5742188,0.5742187 0,0.2226563 0.1523438,0.3867188 0.3984375,0.3867188 0.2929688,0 0.5976563,-0.28125 0.5976563,-0.5742188 z M 2.1332969,0.55010938 C 1.9340781,1.3704219 1.4067344,1.9915156 0.79735938,1.9915156 c -0.0703125,0 -0.234375,0 -0.421875,-0.09375 0.328125,-0.082031 0.4921875,-0.3632812 0.4921875,-0.5742187 0,-0.1757813 -0.12890625,-0.38671877 -0.421875,-0.38671877 -0.26953125,0 -0.5859375,0.23437497 -0.5859375,0.62109377 0,0.4335937 0.43359375,0.6796875 0.9609375,0.6796875 0.76171872,0 1.78125002,-0.5742188 2.05078122,-1.66406252 L 3.8793906,-3.4108281 c 0.046875,-0.2226563 0.046875,-0.375 0.046875,-0.4101563 0,-0.6210937 -0.4570312,-1.0078125 -0.9960937,-1.0078125 -1.1132813,0 -1.7460938,1.5820313 -1.7460938,1.6875 0,0.1054688 0.1171875,0.1054688 0.140625,0.1054688 0.09375,0 0.1054688,-0.011719 0.1875,-0.2109375 0.28125,-0.6679688 0.7851563,-1.3359375 1.3828125,-1.3359375 0.1523438,0 0.3515625,0.046875 0.3515625,0.5039062 0,0.2460938 -0.035156,0.3632813 -0.082031,0.5507813 z m 0,0"
       style="fill:#525252;fill-opacity:1;fill-rule:nonzero;stroke:none"
       aria-label="j"
       transform="matrix(1.3333333,0,0,1.3333333,272.69467,76.649333)" />
    <path
       id="path25"
       d="m 80.78856,25.14102 v 6.66718 h 9.35408 v -6.66718 z"
       style="fill:#ffffff;fill-opacity:0.1;fill-rule:nonzero;stroke:none"
       transform="matrix(1.3333333,0,0,-1.3333333,7.192,67.710667)"
       clip-path="url(#clipPath26)" />
    <path
       id="path27"
       d="M 58.11102,24.58551 75.1193,32.91943"
       style="fill:none;stroke:#355c78;stroke-width:0.95642;stroke-linecap:round;stroke-linejoin:round;stroke-miterlimit:10;stroke-dasharray:none;stroke-opacity:1"
       transform="matrix(1.3333333,0,0,-1.3333333,7.192,67.710667)"
       clip-path="url(#clipPath28)" />
    <path
       id="path29"
       d="m 62.36331,24.58551 17.00826,8.33392"
       style="fill:none;stroke:#355c78;stroke-width:0.95642;stroke-linecap:round;stroke-linejoin:round;stroke-miterlimit:10;stroke-dasharray:none;stroke-opacity:1"
       transform="matrix(1.3333333,0,0,-1.3333333,7.192,67.710667)"
       clip-path="url(#clipPath30)" />
    <path
       id="path31"
       d="m 66.6156,24.58551 17.00826,8.33392"
       style="fill:none;stroke:#355c78;stroke-width:0.95642;stroke-linecap:round;stroke-linejoin:round;stroke-miterlimit:10;stroke-dasharray:none;stroke-opacity:1"
       transform="matrix(1.3333333,0,0,-1.3333333,7.192,67.710667)"
       clip-path="url(#clipPath32)" />
    <path
       id="path33"
       d="m 70.86787,24.58551 17.00827,8.33392"
       style="fill:none;stroke:#355c78;stroke-width:0.95642;stroke-linecap:round;stroke-linejoin:round;stroke-miterlimit:10;stroke-dasharray:none;stroke-opacity:1"
       transform="matrix(1.3333333,0,0,-1.3333333,7.192,67.710667)"
       clip-path="url(#clipPath34)" />
    <path
       id="path35"
       d="m 75.12016,24.58551 17.00826,8.33392"
       style="fill:none;stroke:#355c78;stroke-width:0.95642;stroke-linecap:round;stroke-linejoin:round;stroke-miterlimit:10;stroke-dasharray:none;stroke-opacity:1"
       transform="matrix(1.3333333,0,0,-1.3333333,7.192,67.710667)"
       clip-path="url(#clipPath36)" />
    <path
       id="path37"
       d="M 79.37244,24.58551 96.3807,32.91943"
       style="fill:none;stroke:#355c78;stroke-width:0.95642;stroke-linecap:round;stroke-linejoin:round;stroke-miterlimit:10;stroke-dasharray:none;stroke-opacity:1"
       transform="matrix(1.3333333,0,0,-1.3333333,7.192,67.710667)"
       clip-path="url(#clipPath38)" />
    <path
       id="path39"
       d="m 83.62473,24.58551 17.00824,8.33392"
       style="fill:none;stroke:#355c78;stroke-width:0.95642;stroke-linecap:round;stroke-linejoin:round;stroke-miterlimit:10;stroke-dasharray:none;stroke-opacity:1"
       transform="matrix(1.3333333,0,0,-1.3333333,7.192,67.710667)"
       clip-path="url(#clipPath40)" />
    <path
       id="path41"
       d="m 87.877,24.58551 17.00825,8.33392"
       style="fill:none;stroke:#355c78;stroke-width:0.95642;stroke-linecap:round;stroke-linejoin:round;stroke-miterlimit:10;stroke-dasharray:none;stroke-opacity:1"
       transform="matrix(1.3333333,0,0,-1.3333333,7.192,67.710667)"
       clip-path="url(#clipPath42)" />
    <path
       id="path43"
       d="m 92.12929,24.58551 17.00824,8.33392"
       style="fill:none;stroke:#355c78;stroke-width:0.95642;stroke-linecap:round;stroke-linejoin:round;stroke-miterlimit:10;stroke-dasharray:none;stroke-opacity:1"
       transform="matrix(1.3333333,0,0,-1.3333333,7.192,67.710667)"
       clip-path="url(#clipPath44)" />
    <path
       id="path45"
       d="m 96.38156,24.58551 17.00826,8.33392"
       style="fill:none;stroke:#355c78;stroke-width:0.95642;stroke-linecap:round;stroke-linejoin:round;stroke-miterlimit:10;stroke-dasharray:none;stroke-opacity:1"
       transform="matrix(1.3333333,0,0,-1.3333333,7.192,67.710667)"
       clip-path="url(#clipPath46)" />
    <path
       id="path47"
       d="m 80.78856,25.14102 h 9.35408"
       style="fill:none;stroke:#355c78;stroke-width:0.99628;stroke-linecap:round;stroke-linejoin:round;stroke-miterlimit:10;stroke-dasharray:none;stroke-opacity:1"
       transform="matrix(1.3333333,0,0,-1.3333333,7.192,67.710667)" />
    <path
       id="path48"
       d="m 89.29227,32.08606 c 8.78787,10.9733 30.61461,9.30635 35.33865,-19.56691"
       style="fill:none;stroke:#355c78;stroke-width:1.69366;stroke-linecap:round;stroke-linejoin:round;stroke-miterlimit:10;stroke-dasharray:none;stroke-opacity:1"
       transform="matrix(1.3333333,0,0,-1.3333333,7.192,67.710667)" />
    <path
       id="path49"
       d="M 5.0838,0 1.92336,1.1373 2.99007,0 1.92336,-1.1373 Z"
       style="fill:#355c78;fill-opacity:1;fill-rule:nonzero;stroke:#355c78;stroke-width:1.14803;stroke-linecap:round;stroke-linejoin:miter;stroke-miterlimit:10;stroke-dasharray:none;stroke-opacity:1"
       transform="matrix(0.21525333,1.3158,1.3158,-0.21525333,172.78471,47.46176)" />
    <path
       id="path50"
       d="m 2.8832656,-4.7691719 c -1.3710937,0.328125 -2.42578122,1.7460938 -2.42578122,3.0703125 0,1.04296877 0.70312502,1.82812502 1.72265622,1.82812502 1.2773438,0 2.1796875,-1.71093752 2.1796875,-3.21093752 0,-0.9960937 -0.4335937,-1.546875 -0.796875,-2.0390625 -0.3984375,-0.4921875 -1.0429687,-1.3007812 -1.0429687,-1.78125 0,-0.2460937 0.2226562,-0.5039062 0.5976562,-0.5039062 0.328125,0 0.5507813,0.140625 0.7734375,0.2929687 0.2226563,0.1289063 0.4453125,0.2695313 0.609375,0.2695313 0.2695313,0 0.4335938,-0.2578125 0.4335938,-0.4335938 0,-0.234375 -0.1757813,-0.2695312 -0.5742188,-0.3632812 -0.5625,-0.1171875 -0.7148437,-0.1171875 -0.890625,-0.1171875 -0.8554687,0 -1.2421875,0.46875 -1.2421875,1.125 0,0.5859375 0.3164063,1.1953125 0.65625,1.8632812 z m 0.1289063,0.2460938 c 0.2695312,0.4921875 0.5976562,1.0898437 0.5976562,1.875 0,0.7148437 -0.4101562,2.54296872 -1.4296875,2.54296872 -0.5976562,0 -1.0429687,-0.45703125 -1.0429687,-1.28906252 0,-0.6914062 0.3984375,-2.7421875 1.875,-3.1289062 z m 0,0"
       style="fill:#355c78;fill-opacity:1;fill-rule:nonzero;stroke:none"
       aria-label="δ"
       transform="matrix(1.3333333,0,0,1.3333333,151.08533,12.757333)" />
    <path
       id="path51"
       d="m 197.01022,7.36172 v 6.6672 h 9.3545 v -6.6672 z"
       style="fill:#ffffff;fill-opacity:0.1;fill-rule:nonzero;stroke:none"
       transform="matrix(1.3333333,0,0,-1.3333333,7.192,67.710667)"
       clip-path="url(#clipPath52)" />
    <path
       id="path53"
       d="m 174.33269,6.80621 17.00827,8.33393"
       style="fill:none;stroke:#355c78;stroke-width:0.95642;stroke-linecap:round;stroke-linejoin:round;stroke-miterlimit:10;stroke-dasharray:none;stroke-opacity:1"
       transform="matrix(1.3333333,0,0,-1.3333333,7.192,67.710667)"
       clip-path="url(#clipPath54)" />
    <path
       id="path55"
       d="m 178.58498,6.80621 17.00825,8.33393"
       style="fill:none;stroke:#355c78;stroke-width:0.95642;stroke-linecap:round;stroke-linejoin:round;stroke-miterlimit:10;stroke-dasharray:none;stroke-opacity:1"
       transform="matrix(1.3333333,0,0,-1.3333333,7.192,67.710667)"
       clip-path="url(#clipPath56)" />
    <path
       id="path57"
       d="m 182.83725,6.80621 17.00827,8.33393"
       style="fill:none;stroke:#355c78;stroke-width:0.95642;stroke-linecap:round;stroke-linejoin:round;stroke-miterlimit:10;stroke-dasharray:none;stroke-opacity:1"
       transform="matrix(1.3333333,0,0,-1.3333333,7.192,67.710667)"
       clip-path="url(#clipPath58)" />
    <path
       id="path59"
       d="m 187.08954,6.80621 17.00827,8.33393"
       style="fill:none;stroke:#355c78;stroke-width:0.95642;stroke-linecap:round;stroke-linejoin:round;stroke-miterlimit:10;stroke-dasharray:none;stroke-opacity:1"
       transform="matrix(1.3333333,0,0,-1.3333333,7.192,67.710667)"
       clip-path="url(#clipPath60)" />
    <path
       id="path61"
       d="m 191.34183,6.80621 17.00824,8.33393"
       style="fill:none;stroke:#355c78;stroke-width:0.95642;stroke-linecap:round;stroke-linejoin:round;stroke-miterlimit:10;stroke-dasharray:none;stroke-opacity:1"
       transform="matrix(1.3333333,0,0,-1.3333333,7.192,67.710667)"
       clip-path="url(#clipPath62)" />
    <path
       id="path63"
       d="m 195.5941,6.80621 17.00826,8.33393"
       style="fill:none;stroke:#355c78;stroke-width:0.95642;stroke-linecap:round;stroke-linejoin:round;stroke-miterlimit:10;stroke-dasharray:none;stroke-opacity:1"
       transform="matrix(1.3333333,0,0,-1.3333333,7.192,67.710667)"
       clip-path="url(#clipPath64)" />
    <path
       id="path65"
       d="m 199.84637,6.80621 17.00826,8.33393"
       style="fill:none;stroke:#355c78;stroke-width:0.95642;stroke-linecap:round;stroke-linejoin:round;stroke-miterlimit:10;stroke-dasharray:none;stroke-opacity:1"
       transform="matrix(1.3333333,0,0,-1.3333333,7.192,67.710667)"
       clip-path="url(#clipPath66)" />
    <path
       id="path67"
       d="m 204.09865,6.80621 17.00827,8.33393"
       style="fill:none;stroke:#355c78;stroke-width:0.95642;stroke-linecap:round;stroke-linejoin:round;stroke-miterlimit:10;stroke-dasharray:none;stroke-opacity:1"
       transform="matrix(1.3333333,0,0,-1.3333333,7.192,67.710667)"
       clip-path="url(#clipPath68)" />
    <path
       id="path69"
       d="m 208.35094,6.80621 17.00825,8.33393"
       style="fill:none;stroke:#355c78;stroke-width:0.95642;stroke-linecap:round;stroke-linejoin:round;stroke-miterlimit:10;stroke-dasharray:none;stroke-opacity:1"
       transform="matrix(1.3333333,0,0,-1.3333333,7.192,67.710667)"
       clip-path="url(#clipPath70)" />
    <path
       id="path71"
       d="m 212.60321,6.80621 17.00827,8.33393"
       style="fill:none;stroke:#355c78;stroke-width:0.95642;stroke-linecap:round;stroke-linejoin:round;stroke-miterlimit:10;stroke-dasharray:none;stroke-opacity:1"
       transform="matrix(1.3333333,0,0,-1.3333333,7.192,67.710667)"
       clip-path="url(#clipPath72)" />
    <path
       id="path73"
       d="m 197.01022,7.36172 h 9.3545"
       style="fill:none;stroke:#355c78;stroke-width:0.99628;stroke-linecap:round;stroke-linejoin:round;stroke-miterlimit:10;stroke-dasharray:none;stroke-opacity:1"
       transform="matrix(1.3333333,0,0,-1.3333333,7.192,67.710667)" />
    <path
       id="path74"
       d="m 61.86676,16.9459 h 6.04756"
       style="fill:none;stroke:#99a69d;stroke-width:1.43463;stroke-linecap:round;stroke-linejoin:round;stroke-miterlimit:10;stroke-dasharray:none;stroke-opacity:1"
       transform="matrix(1.3333333,0,0,-1.3333333,7.192,67.710667)" />
    <path
       id="path75"
       d="M 4.45947,0 1.67354,1.01086 2.61372,0 1.67354,-1.01086 Z"
       style="fill:#99a69d;fill-opacity:1;fill-rule:nonzero;stroke:#99a69d;stroke-width:1.00453;stroke-linecap:round;stroke-linejoin:miter;stroke-miterlimit:10;stroke-dasharray:none;stroke-opacity:1"
       transform="matrix(1.3333333,0,0,-1.3333333,94.594307,45.116133)" />
    <path
       id="path76"
       d="m 138.97011,16.9459 h 6.04757"
       style="fill:none;stroke:#99a69d;stroke-width:1.43463;stroke-linecap:round;stroke-linejoin:round;stroke-miterlimit:10;stroke-dasharray:none;stroke-opacity:1"
       transform="matrix(1.3333333,0,0,-1.3333333,7.192,67.710667)" />
    <path
       id="path77"
       d="M 4.45947,0 1.67354,1.01086 2.61372,0 1.67354,-1.01086 Z"
       style="fill:#99a69d;fill-opacity:1;fill-rule:nonzero;stroke:#99a69d;stroke-width:1.00453;stroke-linecap:round;stroke-linejoin:miter;stroke-miterlimit:10;stroke-dasharray:none;stroke-opacity:1"
       transform="matrix(1.3333333,0,0,-1.3333333,197.39879,45.116133)" />
    <path
       id="path78"
       d="m 216.07349,16.9459 h 6.04756"
       style="fill:none;stroke:#99a69d;stroke-width:1.43463;stroke-linecap:round;stroke-linejoin:round;stroke-miterlimit:10;stroke-dasharray:none;stroke-opacity:1"
       transform="matrix(1.3333333,0,0,-1.3333333,7.192,67.710667)" />
    <path
       id="path79"
       d="M 4.45947,0 1.67354,1.01086 2.61372,0 1.67354,-1.01086 Z"
       style="fill:#99a69d;fill-opacity:1;fill-rule:nonzero;stroke:#99a69d;stroke-width:1.00453;stroke-linecap:round;stroke-linejoin:miter;stroke-miterlimit:10;stroke-dasharray:none;stroke-opacity:1"
       transform="matrix(1.3333333,0,0,-1.3333333,300.20327,45.116133)" />
    <path
       id="path80"
       d="m 3.7258438,-4.1597422 h 1.3359375 c -0.2578125,1.1132813 -0.3867188,1.8398438 -0.3867188,2.5429688 0,0.82031246 0.2109375,1.72265621 0.7851563,1.72265621 0.3984375,0 0.8320312,-0.38671875 0.8320312,-0.7734375 0,-0.140625 -0.046875,-0.2109375 -0.1523437,-0.39843751 C 5.589125,-2.0269297 5.589125,-2.9527109 5.589125,-3.2691172 c 0,-0.2929687 0,-0.4101562 0.070312,-0.890625 h 1.4882813 c 0.2226562,0 0.421875,0 0.5976562,-0.1757812 0.082031,-0.082031 0.234375,-0.234375 0.234375,-0.5039063 0,-0.46875 -0.4101562,-0.46875 -0.6328125,-0.46875 H 2.6477188 c -0.2460938,0 -0.7617188,0 -1.3945313,0.5742188 -0.421875,0.3867187 -0.87890625,0.9960937 -0.87890625,1.1132812 0,0.1640625 0.140625,0.1640625 0.26953125,0.1640625 0.17578125,0 0.1875,-0.011719 0.3046875,-0.140625 0.4453125,-0.5625 1.2421875,-0.5625 1.4648438,-0.5625 h 0.7148437 c -0.2929687,0.9492188 -0.7734375,1.921875 -1.4179687,3.1289063 -0.1875,0.36328121 -0.234375,0.42187496 -0.234375,0.58593746 0,0.328125 0.2695312,0.5390625 0.5742187,0.5390625 0.2578125,0 0.4335938,-0.12890625 0.515625,-0.19921875 0.1875,-0.17578125 0.1992188,-0.234375 0.2578125,-0.48046875 z m 0,0"
       style="fill:#355c78;fill-opacity:1;fill-rule:nonzero;stroke:none"
       aria-label="π"
       transform="matrix(1.3333333,0,0,1.3333333,36.985333,75.698667)" />
    <g
       id="g80"
       aria-label="π&#10;′"
       transform="matrix(1.3333333,0,0,1.3333333,343.532,78)">
      <path
         id="path81"
         d="m 3.726,-4.1601562 h 1.3359375 c -0.2578125,1.1132812 -0.3867188,1.8398437 -0.3867188,2.5429687 0,0.8203125 0.2109375,1.72265625 0.7851563,1.72265625 0.3984375,0 0.8320312,-0.38671875 0.8320312,-0.7734375 0,-0.140625 -0.046875,-0.2109375 -0.1523437,-0.39843745 -0.5507813,-0.9609376 -0.5507813,-1.8867188 -0.5507813,-2.2031251 0,-0.2929687 0,-0.4101562 0.070312,-0.8906249 H 7.147875 c 0.2226562,0 0.421875,0 0.5976562,-0.1757813 0.082031,-0.082031 0.234375,-0.234375 0.234375,-0.5039062 0,-0.46875 -0.4101562,-0.46875 -0.6328125,-0.46875 H 2.647875 c -0.2460938,0 -0.7617188,0 -1.3945313,0.5742187 -0.42187495,0.3867188 -0.8789062,0.9960937 -0.8789062,1.1132812 0,0.1640625 0.140625,0.1640625 0.26953125,0.1640625 0.17578125,0 0.1875,-0.011719 0.3046875,-0.140625 C 1.3939687,-4.1601562 2.1908437,-4.1601562 2.4135,-4.1601562 H 3.1283437 C 2.835375,-3.2109375 2.3549062,-2.2382813 1.710375,-1.03125 1.522875,-0.66796875 1.476,-0.609375 1.476,-0.4453125 c 0,0.328125 0.2695312,0.5390625 0.5742187,0.5390625 0.2578125,0 0.4335938,-0.12890625 0.515625,-0.19921875 0.1875,-0.17578125 0.1992188,-0.234375 0.2578125,-0.48046875 z m 0,0"
         style="fill:#355c78;fill-opacity:1;fill-rule:nonzero;stroke:none" />
      <path
         id="path82"
         d="m 10.710375,-8.1123047 c 0.04687,-0.1054687 0.07031,-0.1640625 0.07031,-0.2460937 0,-0.2578125 -0.234375,-0.4335938 -0.457031,-0.4335938 -0.316406,0 -0.410156,0.28125 -0.4453123,0.3867188 l -1.0078125,3.4335937 c -0.035156,0.09375 -0.035156,0.1171875 -0.035156,0.1289063 0,0.070312 0.046875,0.09375 0.1289062,0.1171875 0.1523438,0.058594 0.1640625,0.058594 0.1757813,0.058594 0.023437,0 0.070312,0 0.1289062,-0.1289062 z m 0,0"
         style="fill:#355c78;fill-opacity:1;fill-rule:nonzero;stroke:none" />
    </g>
  </g>
</svg>



      </div>
</div>
</div>

Doesn't it make sense that confidence should *decrease* after such a transfer? Which gives us:

<style>
  .robin-hood-property-container {
    container: robin-hood-property / inline-size;
  }

  .robin-hood-property {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    align-items: center;
    gap: 0.75rem;
    box-sizing: border-box;
    min-width: 0;
    margin: 0 0 1em;
    padding: 0.975rem 1.1rem;
    border: 1px solid rgba(80, 90, 105, 0.22);
    border-radius: 0.75rem;
    background: rgba(125, 140, 160, 0.07);
  }

  .robin-hood-property__text {
    min-width: 0;
    margin: 0;
    padding-right: 0.75rem;
    line-height: 1.45;
    overflow-wrap: break-word;
  }

  .robin-hood-property__expression {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.35rem;
    min-width: 0;
    padding-left: 0.75rem;
    border-left: 1px solid rgba(80, 90, 105, 0.22);
    color: inherit;
  }

  .robin-hood-property__confidence {
    display: inline-flex;
    flex: 0 0 auto;
    align-items: center;
    justify-content: center;
    min-width: 0;
  }

  .robin-hood-property__c {
    flex: 0 0 auto;
    margin-right: 0.05rem;
    font-family: MJXZERO, MJXTEX-I, MJXTEX, serif;
    font-size: 1.35rem;
    font-weight: 700;
    font-style: normal;
    line-height: 1;
    transform: translateY(0.5rem);
  }

  .robin-hood-property__paren {
    display: grid;
    flex: 0 0 0.42em;
    place-items: center;
    box-sizing: border-box;
    width: 0.42em;
    height: 2.8rem;
    font-family: MJXZERO, MJXTEX, serif;
    font-size: 3rem;
    font-weight: 300;
    line-height: 1;
    transform: translateY(calc(0.5rem - 0.02em)) scaleX(0.72);
    transform-origin: center;
  }

  .robin-hood-property__paren--left { margin-right: 0; }
  .robin-hood-property__paren--right { margin-left: 0; }

  .robin-hood-property__pmf {
    display: block;
    flex: 0 0 5.2rem;
    width: 5.2rem;
    height: auto;
  }

  .robin-hood-property__relation {
    flex: 0 0 auto;
    font-family: MJXZERO, MJXTEX, serif;
    font-size: 1.35rem;
    font-weight: 700;
    line-height: 1;
    transform: translateY(0.5rem);
  }

  @container robin-hood-property (max-width: 44rem) {
    .robin-hood-property { grid-template-columns: 1fr; }
    .robin-hood-property__text { padding-right: 0; }
    .robin-hood-property__expression {
      padding: 1.05rem 0 0;
      border-top: 1px solid rgba(80, 90, 105, 0.22);
      border-left: 0;
    }
  }

  @container robin-hood-property (max-width: 22rem) {
    .robin-hood-property__expression {
      display: grid;
      grid-template-columns: max-content max-content;
      gap: 0.65rem 0.35rem;
    }
    .robin-hood-property__confidence:first-child {
      grid-column: 1 / -1;
      justify-self: center;
    }
  }
</style>

<div class="robin-hood-property-container">
<section id="property-robin-hood-confidence" class="robin-hood-property" data-concept-card="robin-hood-property" data-property-number="3" aria-label="Property 3: confidence decreases after a Robin Hood transfer">
  <p class="robin-hood-property__text">
    <strong>Property 3</strong>: Confidence <u>decreases</u> after a <u>Robin Hood transfer</u>, \(\boldsymbol \pi \rightarrow \boldsymbol{\pi'}\).
  </p>
  <div class="robin-hood-property__expression" role="img" aria-label="Confidence of the donor distribution is greater than confidence of the receiver distribution">
    <span class="robin-hood-property__confidence" aria-hidden="true">
      <span class="robin-hood-property__c">C</span>
      <span class="robin-hood-property__paren robin-hood-property__paren--left">(</span>
      <img class="robin-hood-property__pmf" src="{{ 'assets/img/2027-04-30-uncertainty-schur-convexity/robin-hood-property-before-transfer.svg' | relative_url }}" alt="">
      <span class="robin-hood-property__paren robin-hood-property__paren--right">)</span>
    </span>
    <span class="robin-hood-property__relation" aria-hidden="true">&gt;</span>
    <span class="robin-hood-property__confidence" aria-hidden="true">
      <span class="robin-hood-property__c">C</span>
      <span class="robin-hood-property__paren robin-hood-property__paren--left">(</span>
      <img class="robin-hood-property__pmf" src="{{ 'assets/img/2027-04-30-uncertainty-schur-convexity/robin-hood-property-after-transfer.svg' | relative_url }}" alt="">
      <span class="robin-hood-property__paren robin-hood-property__paren--right">)</span>
    </span>
  </div>
</section>
</div>

Although the above property may not immediately come to mind for an AI researcher, spreading out probability so it is more equal between outcomes intuitively ought to increase a model's uncertainty. Our final property is permutation invariance, *i.e.* $C$ should treat permutations of a distribution $\boldsymbol{\pi}$ the same.

<style>
  .permutation-invariance-container {
    container: permutation-invariance / inline-size;
  }

  .permutation-invariance {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    align-items: center;
    gap: 0.75rem;
    box-sizing: border-box;
    min-width: 0;
    margin: 0 0 1em;
    padding: 0.975rem 1.1rem;
    border: 1px solid rgba(80, 90, 105, 0.22);
    border-radius: 0.75rem;
    background: rgba(125, 140, 160, 0.07);
  }

  .permutation-invariance__text {
    min-width: 0;
    margin: 0;
    padding-right: 0.75rem;
    line-height: 1.45;
    overflow-wrap: break-word;
  }

  .permutation-invariance__expression {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.35rem;
    min-width: 0;
    padding-left: 0.75rem;
    border-left: 1px solid rgba(80, 90, 105, 0.22);
    color: inherit;
  }

  .permutation-invariance__confidence {
    display: inline-flex;
    flex: 0 0 auto;
    align-items: center;
    justify-content: center;
    min-width: 0;
  }

  .permutation-invariance__c {
    flex: 0 0 auto;
    margin-right: 0.05rem;
    font-family: MJXZERO, MJXTEX-I, MJXTEX, serif;
    font-size: 1.35rem;
    font-weight: 700;
    font-style: normal;
    line-height: 1;
    transform: translateY(0.5rem);
  }

  .permutation-invariance__paren {
    display: grid;
    flex: 0 0 0.42em;
    place-items: center;
    box-sizing: border-box;
    width: 0.42em;
    height: 2.8rem;
    font-family: MJXZERO, MJXTEX, serif;
    font-size: 3rem;
    font-weight: 300;
    line-height: 1;
    transform: translateY(calc(0.5rem - 0.02em)) scaleX(0.72);
    transform-origin: center;
  }

  .permutation-invariance__pmf {
    display: block;
    flex: 0 0 5.2rem;
    width: 5.2rem;
    height: auto;
  }

  .permutation-invariance__relation {
    flex: 0 0 auto;
    font-family: MJXZERO, MJXTEX, serif;
    font-size: 1.35rem;
    font-weight: 700;
    line-height: 1;
    transform: translateY(0.5rem);
  }

  @container permutation-invariance (max-width: 44rem) {
    .permutation-invariance { grid-template-columns: 1fr; }
    .permutation-invariance__text { padding-right: 0; }
    .permutation-invariance__expression {
      padding: 1.05rem 0 0;
      border-top: 1px solid rgba(80, 90, 105, 0.22);
      border-left: 0;
    }
  }

  @container permutation-invariance (max-width: 22rem) {
    .permutation-invariance__expression {
      display: grid;
      grid-template-columns: max-content max-content;
      gap: 0.65rem 0.35rem;
    }
    .permutation-invariance__confidence:first-child {
      grid-column: 1 / -1;
      justify-self: center;
    }
  }
</style>

<div class="permutation-invariance-container">
<section id="property-permutation-invariance" class="permutation-invariance" data-concept-card="permutation-inv" data-property-number="4" aria-label="Property 4: permutation invariance">
  <p class="permutation-invariance__text">
    <strong>Property 4</strong>: Confidence is <u>invariant</u> to <u>permutations</u>, \(\boldsymbol{\pi} \rightarrow \boldsymbol{\pi}^{\text{perm}}\), so \(C(\boldsymbol{\pi})=C(\boldsymbol{\pi}^{\text{perm}})\).
  </p>
  <div class="permutation-invariance__expression" role="img" aria-label="Confidence stays the same when the probabilities cycle one position to the right, moving the last bar to the front.">
    <span class="permutation-invariance__confidence" aria-hidden="true">
      <span class="permutation-invariance__c">C</span>
      <span class="permutation-invariance__paren">(</span>
      <svg class="permutation-invariance__pmf" viewBox="0 0 96 52" aria-hidden="true">
        <g fill="#85a9c6">
          <rect x="6" y="34" width="15" height="12" rx="1" />
          <rect x="29" y="6" width="15" height="40" rx="1" />
          <rect x="52" y="18" width="15" height="28" rx="1" />
          <rect x="75" y="26" width="15" height="20" rx="1" />
        </g>
        <path d="M2 46H94" fill="none" stroke="#687480" stroke-width="1.2" />
      </svg>
      <span class="permutation-invariance__paren">)</span>
    </span>
    <span class="permutation-invariance__relation" aria-hidden="true">=</span>
    <span class="permutation-invariance__confidence" aria-hidden="true">
      <span class="permutation-invariance__c">C</span>
      <span class="permutation-invariance__paren">(</span>
      <svg class="permutation-invariance__pmf" viewBox="0 0 96 52" aria-hidden="true">
        <g fill="#85a9c6">
          <rect x="6" y="26" width="15" height="20" rx="1" />
          <rect x="29" y="34" width="15" height="12" rx="1" />
          <rect x="52" y="6" width="15" height="40" rx="1" />
          <rect x="75" y="18" width="15" height="28" rx="1" />
        </g>
        <path d="M2 46H94" fill="none" stroke="#687480" stroke-width="1.2" />
      </svg>
      <span class="permutation-invariance__paren">)</span>
    </span>
  </div>
</section>
</div>

This is desirable as it offers the practical advantage of not needing to build any assumptions or parameters about different outcomes/classes into $C$, allowing $C$ to be a more easily portable and deployable function across different tasks.<d-footnote>Practitioners/researchers often start by assuming permutation invariant \(C\), and then only progress to more complex class-specific \(C\) <d-cite key="Gomes2024Datadriven"></d-cite> should it become justified.</d-footnote> The literature tends to *take the above properties for granted*, and so readers may not have thought much about them. Confidence scores are motivated through decision theory <d-cite key="Chow1970Optimum,Elyaniv2010Foundations,Granese2021Doctor"></d-cite>, intuition <d-cite key="Kang2025Scalable,Liu2023Gen,Xia2024Augmenting"></d-cite> and empirical performance <d-cite key="Hendrycks2017Baseline,Feng2023Towards"></d-cite>, whilst rarely explicitly discussing the above properties<d-footnote>To best of the authors’ knowledge, Robin Hood transfers/Schur convexity have not been mentioned explicitly in the deep learning uncertainty estimation literature, whilst maximisation at one-hot and minimisation at uniform and permutation invariance appear very occasionally, but are assumed/taken for granted for the most part.</d-footnote> -- the narrative focus is elsewhere. **It may seem obvious that a confidence score *should* behave as the above, but the reader may be unsure of exactly *why* they do, or *which* scores actually exhibit such behaviour.** We will now demonstrate how the last two properties, confidence decrease under "Robin Hood" transfers and permutation invariance, actually *induce* the first two properties that concern extrema, and together are formally known as "Schur convexity". We also show how Schur convexity organically appears throughout many of the softmax confidence scores in the deep learning uncertainty literature as a shared fundamental property.

## Schur Convexity Gives Us These Properties

If <a class="article-reference" href="#property-robin-hood-confidence">Property 3</a> holds for one Robin Hood transfer, then it also holds for a sequence of Robin Hood transfers, with $C$ decreasing at each step.

<div class="equation-box">
$$
\begin{align}
&\text{For Robin Hood transfers }
    \boldsymbol{\pi}^{(1)} \rightarrow \boldsymbol{\pi}^{(2)}
\rightarrow \cdots \rightarrow \boldsymbol{\pi}^{(n)}, \nonumber \\
&C(\boldsymbol{\pi}^{(1)}) > C(\boldsymbol{\pi}^{(2)})
> \cdots > C(\boldsymbol{\pi}^{(n)})
\tag{3}
\end{align}
$$
</div>

<div class="l-page blog-widget">
  <iframe
    src="{{ 'assets/html/2027-04-30-uncertainty-schur-convexity/robin-hood-sequence.html' | relative_url }}"
    title="Robin Hood Sequence"
    loading="lazy"
    style="width: 100%; height: 600px; border: 0;"
  ></iframe>
</div>
<div class="caption">If confidence decreases for a single Robin Hood transfer, then it
will decrease between two distributions connected by a sequence of Robin
Hood transfer. Follow along and watch confidence decrease at each
step.</div>

The neat thing, is that given the above, the maximum and minimum end-points drop out intuitively!

- Starting from any arbitrary distribution $\boldsymbol{\pi}$ that isn't uniform, you can always construct a sequence of Robin Hood transfers to reach the uniform distribution $\boldsymbol{u}$, decreasing confidence along the way. You can do this by repeatedly transferring mass to outcomes with below-average probability such that $\pi_i<1/K\rightarrow\pi'_i=1/K$. As there are no more possible Robin Hood transfers at $\boldsymbol{u}$, and it is reachable from all other $\boldsymbol{\pi}$, it *minimises* confidence (<a class="article-reference" href="#property-confidence-minimum">Property 2</a>).

- Similarly, you can always reach a one-hot distribution by repeatedly *reverse* Robin Hood transferring into the most probable outcome, increasing confidence. Permutation invariance means that all one-hot distributions give the same confidence. As there are no more possible reverse Robin Hood transfers at a one-hot distribution, and one is always reachable from any given $\boldsymbol{\pi}$, it *maximises* confidence (<a class="article-reference" href="#property-confidence-maximum">Property 1</a>).

Thus, <a class="article-reference" href="#property-robin-hood-confidence">Properties 3</a> and <a class="article-reference" href="#property-permutation-invariance">4</a> *induce* <a class="article-reference" href="#property-confidence-maximum">Properties 1</a> and <a class="article-reference" href="#property-confidence-minimum">2</a>. This is visualised in the following widget.

<div class="l-page blog-widget">
  <iframe
    src="{{ 'assets/html/2027-04-30-uncertainty-schur-convexity/robin-hood-extrema.html' | relative_url }}"
    title="Robin Hood Extrema"
    loading="lazy"
    style="width: 100%; height: 750px; border: 0;"
  ></iframe>
</div>
<div class="caption">Robin Hood transfers lead to a minimum at the uniform distribution;
reverse Robin Hood transfers lead to a maximum at a one-hot
distribution.</div>

<div class="takeaway-box" markdown="1">
<div class="takeaway-title">Key Takeaway</div>

It is intuitively desirable for a confidence score $C(\boldsymbol{\pi})$ to *decrease* after a Robin Hood transfer (<a class="article-reference" href="#property-robin-hood-confidence">Property 3</a>), *i.e.* increasing equality between two classes increases uncertainty. If this is the case, it will also decrease after a sequence of such transfers. It then follows that $C$ is *minimised* for the uniform distribution (<a class="article-reference" href="#property-confidence-minimum">Property 2</a>). If the score is also permutation invariant (<a class="article-reference" href="#property-permutation-invariance">Property 4</a>), $C$ is *maximised* for one-hot distributions (<a class="article-reference" href="#property-confidence-maximum">Property 1</a>).

</div>

### Schur Convexity, Formally

The above behaviour, which we've tried to introduce intuitively, can be framed formally through the mathematical concepts of majorisation and Schur convexity <d-cite key="hardy1929simple,marshall2011inequalities"></d-cite>.<d-footnote>We note that the mathematical theory is well established, and if the reader wishes to understand it in more detail they should consult the referenced resources. This blog is aimed at a broader AI/ML audience, so we will refrain from dwelling too long on theory.</d-footnote>

<div class="takeaway-box" markdown="1">
<div class="takeaway-title">Majorisation</div>

For vectors $\boldsymbol{x},\boldsymbol{y}\in \mathbb{R}^K$, where $\sum_k x_k=\sum_k y_k$, $\boldsymbol{x}$ **majorises** $\boldsymbol{y}$ if, after sorting each vector from largest to smallest:

<div class="equation-box">
$$
\sum_{i=1}^k x_i^\text{sorted} \geq \sum_{i=1}^k y_i^\text{sorted}\quad \text{for all } k=1,\dots,K,
\tag{4}\label{eq:maj}
$$
</div>

*i.e.* adding one element at a time, the cumulative sum of sorted (highest to lowest) $\boldsymbol{x}$ stays greater than or equal to that of $\boldsymbol{y}$, all the way. This is denoted:

<div class="equation-box">
$$
\boldsymbol{x} \succ \boldsymbol{y}
\tag{5}
$$
</div>

</div>

Linking to our above illustrations about probabilities, note that:

- Discrete probability vectors $\boldsymbol{\pi}$ all sum to 1, $\sum_k \pi_k=1$, so they all satisfy the first criterion for majorisation.

- If $\boldsymbol{\pi}^{(1)} \rightarrow \boldsymbol{\pi}^{(2)}$ via a single Robin Hood transfer, then the sorted cumulative sum of $\boldsymbol{\pi}^{(2)}$ will be less than that of $\boldsymbol{\pi}^{(1)}$ starting at the donor's original rank in $\boldsymbol{\pi}^{(1)}$.<d-footnote>Or potentially after the donor’s rank in the case of tied probabilities with the donor.</d-footnote> As probability mass was transferred to a lower-ranked outcome, the cumulative sum of $\boldsymbol{\pi}^{(2)}$ will never be able to exceed that of $\boldsymbol{\pi}^{(1)}$, only catch up to it, so $\boldsymbol{\pi}^{(1)}\succ\boldsymbol{\pi}^{(2)}$.

- Consequently, if $\boldsymbol{\pi}^{(1)} \rightarrow,\dots,\rightarrow \boldsymbol{\pi}^{(n)}$ via a sequence of Robin Hood transfers, each distribution will majorise all subsequent distributions, $\boldsymbol{\pi}^{(i)}\succ\boldsymbol{\pi}^{(k)}$ for all $k>i$. (This is visualised in the next widget.)

- So if $\boldsymbol{\pi}^{(n)}$ can be produced from $\boldsymbol{\pi}^{(1)}$ through a sequence of Robin Hood transfers, $\boldsymbol{\pi}^{(1)}\succ\boldsymbol{\pi}^{(n)}$.

- In fact, $\boldsymbol{x}\succ\boldsymbol{y}\quad\Longleftrightarrow\quad
  \boldsymbol{x}\xrightarrow[\text{(+ permutation)}]{\text{Robin Hood transfers}}\boldsymbol{y}$ -- **majorisation can be characterised in terms of Robin Hood transfers and permutations**. Any majorisation relationship, $\boldsymbol{x}\succ\boldsymbol{y}$, can be realised by a sequence of Robin Hood transfers (+ possibly a permutation)<d-footnote>If \(\boldsymbol{x}\succ\boldsymbol{y}\) Robin Hood transfers can always get you to a permutation of \(\boldsymbol{y}\), but you may need a permutation to reach \(\boldsymbol y\), <em>e.g.</em> \([0.6,0.2,0]\rightarrow[0.4,0.4,0]\rightarrow[0.4,0,0.4]\). Eq. \ref{eq:maj} means permutations of the same vector majorise each other, so technically we include the empty sequence of transfers.</d-footnote> and any such sequence of operations results in a majorisation relationship <d-cite key="marshall2011inequalities"></d-cite>.

The following widget visualises how sequences of Robin Hood transfers relate to majorisation. Observe how transfers repeatedly lower the cumulative sum line, meaning each distribution majorises all subsequent distributions.

<div class="l-page blog-widget">
  <iframe
    src="{{ 'assets/html/2027-04-30-uncertainty-schur-convexity/cumulative-sums-schur-convexity.html' | relative_url }}"
    title="Cumulative-sums-schur-convexity"
    loading="lazy"
    style="width: 100%; height: 575px; border: 0;"
  ></iframe>
</div>
<div class="caption">Compare the sorted cumulative sums to see how Robin Hood transfers
relate to majorisation (Eq. \ref{eq:maj}). Each
distribution majorises all subsequent distributions.</div>

<div class="takeaway-box" markdown="1">
<div class="takeaway-title">Schur Convexity</div>

A function $f:\mathbb{R}^K\rightarrow\mathbb{R}$ is **Schur-convex** if

<div class="equation-box">
$$
f(\boldsymbol{x}) \geq f(\boldsymbol{y}) \text{ when } \boldsymbol{x}\succ\boldsymbol{y}.
\tag{6}\label{eq:schur-convex}
$$
</div>

$f$ is **strictly Schur-convex** if

<div class="equation-box">
$$
f(\boldsymbol{x}) > f(\boldsymbol{y}) \text{ when } \boldsymbol{x}\succ\boldsymbol{y}
\tag{7}
$$
</div>

when $\boldsymbol{x}$ and $\boldsymbol{y}$ are not permutations of each other. If they are,

<div class="equation-box">
$$
f(\boldsymbol{x}) = f(\boldsymbol{y}).
\tag{8}\label{eq:strict-invariant}
$$
</div>

</div>

Permutations of the same vector majorise each other (Eq. \ref{eq:maj}), so for Eq. \ref{eq:schur-convex} to hold in both directions, Schur convexity requires $f$ to be permutation invariant, $f(\boldsymbol{x})=f(\boldsymbol{x}^\text{perm})$. Recall that $\boldsymbol{\pi}\succ\boldsymbol{\pi}'$ is equivalent to the two distributions being connected by a series of Robin Hood transfers and possibly a permutation. **Thus, Schur convexity is equivalent to requiring that confidence not change after a permutation and not increase after Robin Hood transfers.** Strict Schur convexity then additionally requires confidence to *decrease* after a Robin Hood transfer. We now see that **strict Schur convexity is *equivalent* to our <a class="article-reference" href="#property-robin-hood-confidence">Properties 3</a> + <a class="article-reference" href="#property-permutation-invariance">4</a>**.

<div class="takeaway-box" markdown="1">
<div class="takeaway-title">Key Takeaway</div>

For a confidence score $C(\boldsymbol{\pi})$, permutation invariance (<a class="article-reference" href="#property-permutation-invariance">Property 4</a>) + decreasing after a Robin Hood transfer (<a class="article-reference" href="#property-robin-hood-confidence">Property 3</a>) is **equivalent to *strict* Schur Convexity**. Permutation invariance and not increasing after a Robin Hood transfer is equivalent to non-strict Schur convexity <d-cite key="marshall2011inequalities"></d-cite>.

</div>

An example of a non-strict Schur-convex score would be the maximum of the softmax $C=\max_k \pi_k$ (MSP), where transfers between non-max outcomes do not change the score.

In this blogpost, we chose to start with Robin Hood transfers conceptually as they more intuitively connect to fundamental confidence score behaviour compared to the formal definitions of majorisation and Schur convexity. In the remainder of the blog we will refer to <a class="article-reference" href="#property-robin-hood-confidence">Properties 3</a> + <a class="article-reference" href="#property-permutation-invariance">4</a> as Schur convexity; however, we want to emphasise the underlying *intuition* -- Robin Hood transfers that decrease inequality also decrease confidence/increase uncertainty.<d-footnote>In fact, the Schur–Ostrowski criterion for Schur convexity tests precisely this for infinitesimal transfers <d-cite key="marshall2011inequalities"></d-cite>.</d-footnote>

Finally, we note that strict vs non-strict Schur convexity impacts the *uniqueness* of the maximum and minimum values from <a class="article-reference" href="#property-confidence-maximum">Properties 1</a> and <a class="article-reference" href="#property-confidence-minimum">2</a> <d-cite key="marshall2011inequalities"></d-cite>:

<table class="reference-table">
<thead>
<tr>
<th style="text-align: left;">Property</th>
<th style="text-align: left;">strictly Schur-convex</th>
<th style="text-align: left;">Schur-convex</th>
</tr>
</thead>
<tbody>
<tr>
<td style="text-align: left;">3: (sequence of) Robin Hood
transfer(s)</td>
<td style="text-align: left;">decreases score</td>
<td style="text-align: left;">Cannot increase score</td>
</tr>
<tr>
<td style="text-align: left;">1: one-hot distribution(s)</td>
<td
style="text-align: left;"><em>unique</em><span class="table-reference" tabindex="0" aria-describedby="table-reference-popup-1" style="--table-reference-anchor: --table-reference-1"><d-footnote>Strictness may not hold at the boundary of the simplex even if it holds everywhere else; see the discussion in <a class="article-reference" href="#a-few-mathematical-details">A Few Mathematical Details</a>.</d-footnote><span class="table-reference-popup" id="table-reference-popup-1" role="note"><span class="table-reference-popup-body">Strictness may not hold at the boundary of the simplex even if it holds everywhere else; see the discussion in <a class="article-reference" href="#a-few-mathematical-details">A Few Mathematical Details</a>.</span></span></span>
global maximiser(s)</td>
<td style="text-align: left;">global maximiser(s), unique or
non-unique</td>
</tr>
<tr>
<td style="text-align: left;">2: uniform distribution</td>
<td style="text-align: left;"><em>unique</em> global minimiser</td>
<td style="text-align: left;">global minimiser, unique or
non-unique</td>
</tr>
</tbody>
</table>
<details class="blog-details" markdown="1">
<summary>A Few Mathematical Details</summary>
<div class="blog-details-body" markdown="1" id="a-few-mathematical-details">

This section is optional reading with some extra details.

#### Schur Convexity Implies Permutation Invariance

We explain why Schur convexity requires permutation invariance a little more clearly. Consider Eq. \ref{eq:maj}. If $\boldsymbol{x}$ and $\boldsymbol{x}^\text{perm}$ are permutations/re-orderings of each other, then $\boldsymbol{x} \succ \boldsymbol{x}^\text{perm}$ and $\boldsymbol{x} \prec \boldsymbol{x}^\text{perm}$. If $f$ is Schur-convex following Eq. \ref{eq:schur-convex}, then it follows that $f(\boldsymbol{x}) \geq f(\boldsymbol{x}^\text{perm})$ and $f(\boldsymbol{x}) \leq f(\boldsymbol{x}^\text{perm})$, therefore $f(\boldsymbol{x}) = f(\boldsymbol{x}^\text{perm})$, *i.e.* $f$ is permutation invariant. Eq. \ref{eq:strict-invariant} makes this explicit for strict Schur convexity.

#### Continuously Varying Confidence Scores and Permutation Invariance

An interesting result is that if $C$ varies *continuously* with $\boldsymbol{\pi}$ and it does not increase after a Robin Hood transfer, it is *necessarily permutation invariant*, *i.e.* our desired Robin Hood behaviour actually induces permutation invariance as a property, rather than it needing to be specified explicitly.

If every Robin Hood transfer of size $\delta$ satisfies $C(\boldsymbol{\pi})\geq C(\boldsymbol{\pi}'(\delta))$ (strict or non-strict) and $0<\delta<\pi_i-\pi_j$, as $\delta\to\pi_i-\pi_j$, we approach a permutation of the original distribution, $\boldsymbol{\pi}^{\text{swap}}$. By continuity, $C(\boldsymbol{\pi})\geq C(\boldsymbol{\pi}^{\text{swap}})$. Starting from $\boldsymbol{\pi}^{\text{swap}}$ and reversing the same argument then gives $C(\boldsymbol{\pi})=C(\boldsymbol{\pi}^{\text{swap}})$. Extending the argument to repeated swaps, it follows that $C$ is permutation invariant. Practically, confidence scores in the literature tend to be continuous (see the scores in the table in the next section), so for continuous scores, not increasing confidence after a Robin Hood transfer *by itself* implies Schur convexity.

To give a counter-example, a score with a discontinuous step such as $C=
\mathbb{1}[\boldsymbol{\pi}=\boldsymbol{e}_1]+\max_k \pi_k$, where the first component is 1 when $\boldsymbol{\pi}$ is one-hot for the first outcome and zero otherwise, will never increase after a Robin Hood transfer. However, since it is not permutation invariant, *e.g.* $C(\boldsymbol{e}_1)>C(\boldsymbol{e}_2)$, it is *not* Schur-convex. Moreover, it has a single unique maximiser at a particular one-hot distribution $\boldsymbol{e}_1$.

#### Boundary Behaviour

Strict Schur convexity may apply to the simplex interior, but not at the simplex boundary. For example, $C=\sum_k- \log\pi_k$ is strictly Schur-convex if we exclude $\boldsymbol{\pi}$ with zero probabilities, but is not strictly Schur-convex if they are included as all $\boldsymbol{\pi}$ with any number of zero probabilities give $C=+\infty$. This means, for $K\geq3$, Robin Hood transfers can leave $C$ unchanged and one-hot distributions do not uniquely maximise $C$. Practitioners should be aware that for practical implementations of softmax,<d-footnote><a href="https://docs.pytorch.org/docs/stable/generated/torch.softmax.html" class="uri">https://docs.pytorch.org/docs/stable/generated/torch.softmax.html</a></d-footnote> zero probabilities arise either from $-\infty$ logits (*e.g.* from explicit masking) or numerical underflow, and so confidence scores may behave differently when these circumstances arise.

</div>
</details>

## Wait, They Were Schur-Convex All Along?

{% include figure.liquid path="assets/img/2027-04-30-uncertainty-schur-convexity/schur-convexity-meme-compressed.jpg" class="img-fluid" %}
<div class="caption">A meme</div>

Next, we'll discuss how many existing confidence scores used in the literature are in fact Schur-convex, and so have the [properties](#sec:confidence-properties) discussed in this blogpost. The following table lists a number of examples:

<table class="reference-table">
<thead>
<tr>
<th style="text-align: left;">Name</th>
<th style="text-align: center;">\(C(\boldsymbol{\pi})\)</th>
<th style="text-align: center;">Schur convexity</th>
</tr>
</thead>
<tbody>
<tr>
<td style="text-align: left;">Maximum Softmax Probability (MSP)
<span class="table-reference" tabindex="0" aria-describedby="table-reference-popup-6" style="--table-reference-anchor: --table-reference-6"><d-cite key="Geifman2017Selective,Hendrycks2017Baseline,Chow1970Optimum"></d-cite><span class="table-reference-popup" id="table-reference-popup-6" role="note"><span class="table-reference-popup-body"><span class="table-citation-entry">
Geifman, Yonatan, and Ran El-Yaniv. 2017. <span>“Selective
Classification for Deep Neural Networks.”</span> In <em>Advances in
Neural Information Processing Systems</em>, edited by I. Guyon, U. Von
Luxburg, S. Bengio, et al., vol. 30. <a href="https://proceedings.neurips.cc/paper_files/paper/2017/file/4a8423d5e91fda00bb7e46540e2b0cf1-Paper.pdf">https://proceedings.neurips.cc/paper_files/paper/2017/file/4a8423d5e91fda00bb7e46540e2b0cf1-Paper.pdf</a>.
</span>
<span class="table-citation-entry">
Hendrycks, Dan, and Kevin Gimpel. 2017. <span>“A Baseline for Detecting
Misclassified and out-of-Distribution Examples in Neural
Networks.”</span> <em>5th International Conference on Learning
Representations, <span>ICLR</span> 2017, Toulon, France, April 24-26,
2017, Conference Track Proceedings</em>.
</span>
<span class="table-citation-entry">
Chow, C. 1970. <span>“On Optimum Recognition Error and Reject
Tradeoff.”</span> <em>IEEE Transactions on Information Theory</em>.
</span>
</span></span></span></td>
<td style="text-align: center;">\(\displaystyle \max_k \pi_k\)</td>
<td style="text-align: center;">Non-strict</td>
</tr>
<tr>
<td style="text-align: left;">Temperature-scaled MSP (\(T&gt;1\))
<span class="table-reference" tabindex="0" aria-describedby="table-reference-popup-7" style="--table-reference-anchor: --table-reference-7"><d-cite key="Galil2023What,Rabanser2025What"></d-cite><span class="table-reference-popup" id="table-reference-popup-7" role="note"><span class="table-reference-popup-body"><span class="table-citation-entry">
Galil, Ido, Mohammed Dabbah, and Ran El-Yaniv. 2023. <span>“What Can We
Learn from the Selective Prediction and Uncertainty Estimation
Performance of 523 Imagenet Classifiers?”</span> <em>The International
Conference on Learning Representations</em>.
</span>
<span class="table-citation-entry">
Rabanser, Stephan, and Nicolas Papernot. 2025. <span>“What Does It Take
to Build a Performant Selective Classifier?”</span> <em>The Thirty-Ninth
Annual Conference on Neural Information Processing Systems</em>. <a href="https://openreview.net/forum?id=pcwI5cNFJK">https://openreview.net/forum?id=pcwI5cNFJK</a>.
</span>
</span></span></span></td>
<td
style="text-align: center;">\(\displaystyle \frac{(\max_k \pi_k)^{1/T}}{\sum_k \pi_k^{1/T}}\)</td>
<td style="text-align: center;">Strict</td>
</tr>
<tr>
<td style="text-align: left;">Negative Gini
Impurity <span class="table-reference" tabindex="0" aria-describedby="table-reference-popup-8" style="--table-reference-anchor: --table-reference-8"><d-cite key="Gomes2024Datadriven,Gini1912Variabilita,Cattelan2024How"></d-cite><span class="table-reference-popup" id="table-reference-popup-8" role="note"><span class="table-reference-popup-body"><span class="table-citation-entry">
Gomes, Eduardo Dadalto Câmara, Marco Romanelli, Georg Pichler, and Pablo
Piantanida. 2024. <span>“A Data-Driven Measure of Relative Uncertainty
for Misclassification Detection.”</span> <em>The Twelfth International
Conference on Learning Representations</em>. <a href="https://openreview.net/forum?id=ruGY8v10mK">https://openreview.net/forum?id=ruGY8v10mK</a>.
</span>
<span class="table-citation-entry">
Gini, Corrado. 1912. <em>Variabilit<span>à</span> e
Mutabilit<span>à</span>: Contributo Allo Studio Delle Distribuzioni e
Delle Relazioni Statistiche</em>. Tipografia di Paolo Cuppini.
</span>
<span class="table-citation-entry">
Cattelan, Luı́s Felipe Prates, and Danilo Silva. 2024. <span>“How to Fix
a Broken Confidence Estimator: Evaluating Post-Hoc Methods for Selective
Classification with Deep Neural Networks.”</span> <em>Proceedings of the
Conference on Uncertainty in Artificial Intelligence</em>. <a href="https://proceedings.mlr.press/v244/cattelan24a.html">https://proceedings.mlr.press/v244/cattelan24a.html</a>.
</span>
</span></span></span>,
DOCTOR \(D_\alpha\) <span class="table-reference" tabindex="0" aria-describedby="table-reference-popup-9" style="--table-reference-anchor: --table-reference-9"><d-cite key="Granese2021Doctor"></d-cite><span class="table-reference-popup" id="table-reference-popup-9" role="note"><span class="table-reference-popup-body"><span class="table-citation-entry">
Granese, Federica, Marco Romanelli, Daniele Gorla, Catuscia Palamidessi,
and Pablo Piantanida. 2021. <span>“DOCTOR: A Simple Method for Detecting
Misclassification Errors.”</span> <em>Advances in Neural Information
Processing Systems</em>. <a href="https://proceedings.neurips.cc/paper_files/paper/2021/hash/2cb6b10338a7fc4117a80da24b582060-Abstract.html">https://proceedings.neurips.cc/paper_files/paper/2021/hash/2cb6b10338a7fc4117a80da24b582060-Abstract.html</a>.
</span>
</span></span></span></td>
<td
style="text-align: center;">\(\displaystyle \sum\nolimits_k \pi_k^2 - 1\)</td>
<td style="text-align: center;">Strict</td>
</tr>
<tr>
<td style="text-align: left;">Negative Shannon Entropy
<span class="table-reference" tabindex="0" aria-describedby="table-reference-popup-10" style="--table-reference-anchor: --table-reference-10"><d-cite key="Xia2024Augmenting,Shannon1948Mathematical,Malinin2021Uncertainty"></d-cite><span class="table-reference-popup" id="table-reference-popup-10" role="note"><span class="table-reference-popup-body"><span class="table-citation-entry">
Xia, Guoxuan, and Christos-Savvas Bouganis. 2024. <span>“Augmenting the
Softmax with Additional Confidence Scores for Improved Selective
Classification with out-of-Distribution Data.”</span> <em>International
Journal of Computer Vision</em> 132 (9): 3714–52. <a href="https://doi.org/10.1007/s11263-024-02029-3">https://doi.org/10.1007/s11263-024-02029-3</a>.
</span>
<span class="table-citation-entry">
Shannon, Claude E. 1948. <span>“A Mathematical Theory of
Communication.”</span> <em>Bell System Technical Journal</em> 27:
379–423, 623–56.
</span>
<span class="table-citation-entry">
Malinin, Andrey, and Mark J. F. Gales. 2021. <span>“Uncertainty
Estimation in Autoregressive Structured Prediction.”</span> <em>9th
International Conference on Learning Representations, <span>ICLR</span>
2021, Virtual Event, Austria, May 3-7, 2021</em>.
</span>
</span></span></span></td>
<td
style="text-align: center;">\(\displaystyle \sum\nolimits_k \pi_k \log \pi_k\)</td>
<td style="text-align: center;">Strict</td>
</tr>
<tr>
<td style="text-align: left;">Negative Rényi Entropy
<span class="table-reference" tabindex="0" aria-describedby="table-reference-popup-11" style="--table-reference-anchor: --table-reference-11"><d-cite key="Gomes2024Datadriven,Renyi1961Measures,Darrin2023Rainproof"></d-cite><span class="table-reference-popup" id="table-reference-popup-11" role="note"><span class="table-reference-popup-body"><span class="table-citation-entry">
Gomes, Eduardo Dadalto Câmara, Marco Romanelli, Georg Pichler, and Pablo
Piantanida. 2024. <span>“A Data-Driven Measure of Relative Uncertainty
for Misclassification Detection.”</span> <em>The Twelfth International
Conference on Learning Representations</em>. <a href="https://openreview.net/forum?id=ruGY8v10mK">https://openreview.net/forum?id=ruGY8v10mK</a>.
</span>
<span class="table-citation-entry">
Rényi, Alfréd. 1961. <span>“On Measures of Entropy and
Information.”</span> <em>Proceedings of the Fourth Berkeley Symposium on
Mathematical Statistics and Probability</em> 1: 547–61.
</span>
<span class="table-citation-entry">
Darrin, Maxime, Pablo Piantanida, and Pierre Colombo. 2023.
<span>“<span>RainProof</span>: An Umbrella to Shield Text Generator from
out-of-Distribution Data.”</span> <em>Proceedings of the 2023 Conference
on Empirical Methods in Natural Language Processing</em>, 5831–57. <a href="https://doi.org/10.18653/v1/2023.emnlp-main.357">https://doi.org/10.18653/v1/2023.emnlp-main.357</a>.
</span>
</span></span></span></td>
<td style="text-align: center;">\(\displaystyle \frac{1}{\alpha-1}
    \log \sum\nolimits_k \pi_k^\alpha\)<span class="table-reference" tabindex="0" aria-describedby="table-reference-popup-2" style="--table-reference-anchor: --table-reference-2"><d-footnote>\(0&lt;\alpha&lt;\infty\) and \(\alpha\ne1\); the limit \(\alpha\to1\) is negative Shannon entropy.</d-footnote><span class="table-reference-popup" id="table-reference-popup-2" role="note"><span class="table-reference-popup-body">\(0&lt;\alpha&lt;\infty\) and \(\alpha\ne1\); the limit \(\alpha\to1\) is negative Shannon entropy.</span></span></span></td>
<td
style="text-align: center;">Strict<span class="table-reference" tabindex="0" aria-describedby="table-reference-popup-3" style="--table-reference-anchor: --table-reference-3"><d-footnote>The limiting scores at \(\alpha=0\) and \(\alpha\to\infty\) are not strictly Schur-convex.</d-footnote><span class="table-reference-popup" id="table-reference-popup-3" role="note"><span class="table-reference-popup-body">The limiting scores at \(\alpha=0\) and \(\alpha\to\infty\) are not strictly Schur-convex.</span></span></span></td>
</tr>
<tr>
<td style="text-align: left;">Self-Certainty
<span class="table-reference" tabindex="0" aria-describedby="table-reference-popup-12" style="--table-reference-anchor: --table-reference-12"><d-cite key="Kang2025Scalable"></d-cite><span class="table-reference-popup" id="table-reference-popup-12" role="note"><span class="table-reference-popup-body"><span class="table-citation-entry">
Kang, Zhewei, Xuandong Zhao, and Dawn Song. 2025. <span>“Scalable
Best-of-n Selection for Large Language Models via
Self-Certainty.”</span> <em>The Thirty-Ninth Annual Conference on Neural
Information Processing Systems</em>. <a href="https://openreview.net/forum?id=29FRqmVQK8">https://openreview.net/forum?id=29FRqmVQK8</a>.
</span>
</span></span></span></td>
<td
style="text-align: center;">\(\displaystyle -\frac{1}{K}\sum\nolimits_k \log(K\pi_k)\)</td>
<td
style="text-align: center;">Strict<span class="table-reference" tabindex="0" aria-describedby="table-reference-popup-4" style="--table-reference-anchor: --table-reference-4"><d-footnote>Strict on simplex interior, see <a class="article-reference" href="#a-few-mathematical-details">A Few Mathematical Details</a>.</d-footnote><span class="table-reference-popup" id="table-reference-popup-4" role="note"><span class="table-reference-popup-body">Strict on simplex interior, see <a class="article-reference" href="#a-few-mathematical-details">A Few Mathematical Details</a>.</span></span></span></td>
</tr>
<tr>
<td style="text-align: left;">Negative Generalised Entropy (GEN,
untruncated) <span class="table-reference" tabindex="0" aria-describedby="table-reference-popup-13" style="--table-reference-anchor: --table-reference-13"><d-cite key="Liu2023Gen"></d-cite><span class="table-reference-popup" id="table-reference-popup-13" role="note"><span class="table-reference-popup-body"><span class="table-citation-entry">
Liu, Xixi, Yaroslava Lochman, and Christopher Zach. 2023. <span>“GEN:
Pushing the Limits of <span>Softmax</span>-Based out-of-Distribution
Detection.”</span> <em>Proceedings of the IEEE/CVF Conference on
Computer Vision and Pattern Recognition</em>.
</span>
</span></span></span></td>
<td
style="text-align: center;">\(\displaystyle -\sum\nolimits_k [\pi_k(1-\pi_k)]^\gamma\)<span class="table-reference" tabindex="0" aria-describedby="table-reference-popup-5" style="--table-reference-anchor: --table-reference-5"><d-footnote>\(0&lt;\gamma&lt;1\)</d-footnote><span class="table-reference-popup" id="table-reference-popup-5" role="note"><span class="table-reference-popup-body">\(0&lt;\gamma&lt;1\)</span></span></span></td>
<td style="text-align: center;">Strict</td>
</tr>
<tr>
<td style="text-align: left;">GradNorm (softmax component)
<span class="table-reference" tabindex="0" aria-describedby="table-reference-popup-14" style="--table-reference-anchor: --table-reference-14"><d-cite key="Huang2021Importance"></d-cite><span class="table-reference-popup" id="table-reference-popup-14" role="note"><span class="table-reference-popup-body"><span class="table-citation-entry">
Huang, Rui, Andrew Geng, and Yixuan Li. 2021. <span>“On the Importance
of Gradients for Detecting Distributional Shifts in the Wild.”</span>
<em>Advances in Neural Information Processing Systems</em>. <a href="https://proceedings.neurips.cc/paper_files/paper/2021/hash/063e26c670d07bb7c4d30e6fc69fe056-Abstract.html">https://proceedings.neurips.cc/paper_files/paper/2021/hash/063e26c670d07bb7c4d30e6fc69fe056-Abstract.html</a>.
</span>
</span></span></span></td>
<td
style="text-align: center;">\(\displaystyle \sum\nolimits_k \left|\pi_k-\tfrac{1}{K}\right|\)</td>
<td style="text-align: center;">Non-strict</td>
</tr>
</tbody>
</table>

Some of these are established and widespread confidence scores in the literature, *e.g.* MSP and Shannon Entropy, whilst others are recently proposed and widely cited, *e.g.* GradNorm and Self-Certainty. What's interesting is that in the above deep learning references, not a single one explicitly discusses Schur convexity (or behaviour under Robin Hood transfers). It seems like Schur convexity has been organically selected for by researchers, without them necessarily understanding that it *fundamentally* determines some important properties of the scores that they propose.

Many confidence scores inherit Schur convexity via the following result: any (non-decreasing monotone transform of a) permutation-invariant convex function is Schur-convex <d-cite key="marshall2011inequalities"></d-cite>. A straightforward example is a confidence score of the form,

<div class="equation-box">
$$
C(\boldsymbol{\pi})=h\left(\sum_k f(\pi_k) \right),
\tag{9}\label{eq:convex-sum}
$$
</div>

where $f$ is convex and $h$ is non-decreasing monotone -- you can see that many of the scores in the above table follow this form.

The established theoretical and practical frameworks that researchers derive confidence scores from often contain the properties of permutation invariance and convexity, naturally giving rise to Schur convexity. Classes/outcomes are often treated symmetrically as a practical default giving scores permutation invariance -- this means scores don't require class-specific knowledge, improving portability across tasks and ease of deployment.<d-footnote>It’s often easiest to assume permutation invariance, especially when there are many classes <em>e.g.</em> LLM vocabularies. You just need to deploy a fixed function, rather than one that may need parameters to be set for each different class, where said parameters may vary depending on the specific task and data distribution.</d-footnote> Convexity arises in Bayesian decision theory <d-cite key="Chow1970Optimum"></d-cite> and Proper Scoring Rules <d-cite key="Dawid2014Theory,Kotelevskii2025From"></d-cite><d-footnote>Both MSP <d-cite key="Chow1970Optimum"></d-cite> and the negative generalised entropies associated with proper scoring rules <d-cite key="Dawid2014Theory"></d-cite> arise from maximising an expected utility under distribution \(\boldsymbol{\pi}\). Since the expected utility of a given decision is a linear function of the outcome probabilities, its maximum over all possible decisions is convex in \(\boldsymbol{\pi}\).</d-footnote> through which many of the above scores can be characterised.<d-footnote>We won’t dwell on proper scoring rules here, however, it may interest the reader that many confidence scores in the literature can be cast as negative generalised entropies within this theoretical framework <d-cite key="Dawid2014Theory"></d-cite>.</d-footnote> (The negatives of) most familiar entropies from information theory, where researchers often derive confidence scores, are of the form in Equation \ref{eq:convex-sum} <d-cite key="Salicru1993Asymptotic,Americo2022Channel"></d-cite>.

Researchers also like to explicitly construct scores as divergences from the uniform distribution (*e.g.* Gradnorm <d-cite key="Huang2021Importance"></d-cite>, GEN <d-cite key="Liu2023Gen"></d-cite> and Self-Certainty <d-cite key="Kang2025Scalable"></d-cite>), seeking to minimise confidence at the uniform and maximise it at one-hot distributions (<a class="article-reference" href="#property-confidence-maximum">Properties 1</a> and <a class="article-reference" href="#property-confidence-minimum">2</a>). Interestingly, the three listed examples all end up satisfying the notion of Schur convexity as well.

In this blogpost, the aim is highlight the behaviour of confidence scores under Robin Hood transfers, as it is something overlooked in the machine learning community. In contrast, in economics, such behaviour is considered fundamental to measures of inequality. In fact, there exists an analogue to Schur convexity, the Pigou--Dalton transfer principle, which says that a measure of inequality should decrease if wealth is transferred from a richer individual to a poorer one without changing their relative wealth ranking <d-cite key="Dalton1920Measurement"></d-cite>, directly linking to our Robin Hood analogy. Gini Impurity <d-cite key="Gini1912Variabilita"></d-cite>, mentioned above, dates back to the same work that laid the foundations for the Gini coefficient, which is arguably the best-known and most widely-used measure of income inequality.

<div class="takeaway-box" markdown="1">
<div class="takeaway-title">Key Takeaway</div>

Schur convexity is a shared fundamental property of many confidence scores in the deep learning uncertainty estimation literature.

</div>

## We Still Need Empirical Comparison

Although Schur convexity gives a confidence score a number of desirable [properties](#sec:confidence-properties), it only constrains ranking behaviour between softmax distributions that majorise each other -- for other confidence comparisons it is completely permissive. This is illustrated in the following widget, where we use a score parameterised by power $\alpha$ to demonstrate how ranking behaviour can vary whilst Schur convexity is maintained,<d-footnote>Incidentally, we remark that this power score is able to encompass the ranking behaviour of a large range of existing confidence scores, as indicated on the widget. It is a monotone transform of Rényi Entropy <d-cite key="Renyi1961Measures"></d-cite> with different limiting behaviour at discontinuities.</d-footnote>

<div class="equation-box">
$$
C_\alpha(\boldsymbol{\pi}) =
    \frac{-K^{1-\alpha} + \sum_{i=1}^{K} \pi_i^\alpha}{\alpha(\alpha-1)}.
\tag{10}\label{eq:power-score}
$$
</div>

Cycling through the modes, note that as $\alpha$ varies:

<span style="color: #527B99"><strong style="color: inherit">Explore:</strong></span> The confidence rankings of different $\boldsymbol{\pi}$ vary wildly, shown by changing confidence isocontours.

<span style="color: #4E886B"><strong style="color: inherit">Majorisation:</strong></span> The relative ranking of $\boldsymbol{\pi}$ that majorise each other stays fixed due to Schur convexity.

<span style="color: #B16569"><strong style="color: inherit">Incomparable:</strong></span> The relative ranking of $\boldsymbol{\pi}$ that do not majorise each other can change freely.

<div class="l-page blog-widget">
  <iframe
    src="{{ 'assets/html/2027-04-30-uncertainty-schur-convexity/simplex-confidence.html' | relative_url }}"
    title="Simplex Confidence"
    loading="lazy"
    style="width: 100%; height: 1200px; border: 0;"
  ></iframe>
</div>
<div class="caption">Vary <span class="math inline">\(\alpha\)</span> to see how
confidence isocontours and ranking behaviour change whilst the score
remains Schur-convex.</div>

In selective prediction, we are often interested in discriminating between two data populations (on the simplex), *e.g.* correct predictions and misclassifications <d-cite key="Jaeger2023Call"></d-cite>. How well a score performs at this depends on *both* the global ranking behaviour (isocontours in the above widget) *and* the distribution of these populations on the simplex. Thus, for developing effective confidence scores for selective prediction, Schur convexity is not sufficient -- it simply provides some intuitively desirable properties. We still need *experimental evaluation* to determine which score has the best ranking behaviour for a given task.

We illustrate this with another widget showing the same family of Schur-convex scores; selective discrimination performance is measure by AUROC (higher is better) <d-cite key="Mcdermott2024Closer"></d-cite>:

- On the left, high $\alpha$ best selects between positive and negative populations.

- On the right, low $\alpha$ best selects.

<div class="l-page blog-widget">
  <iframe
    src="{{ 'assets/html/2027-04-30-uncertainty-schur-convexity/ranking.html' | relative_url }}"
    title="Ranking"
    loading="lazy"
    style="width: 100%; height: 500px; border: 0;"
  ></iframe>
</div>
<div class="caption">Confidence scores’ ability to select between positive and negative
samples depends on their global ranking behaviour (isocontours) as well
as the distribution of the positive and negative populations (scatter
plots).</div>

<div class="takeaway-box" markdown="1">
<div class="takeaway-title">Key Takeaway</div>

Although Schur convexity gives a confidence score intuitively desirable properties, it is permissive of varying global ranking behaviour. To determine ranking performance, we still need empirical evaluations on task-specific distributions over softmax outputs.

</div>

## Additional Thoughts

### Sequences of Probabilities

In the age of large language models, uncertainty scores over *sequences* of softmax outputs are becoming increasingly pertinent. It turns out we can also define a sequence-wise notion of Schur convexity, based on row-wise majorisation <d-cite key="marshall2011inequalities"></d-cite>:

<div class="takeaway-box" markdown="1">
<div class="takeaway-title">Sequence Schur Convexity</div>

For two sequences of probability vectors of length $T$, $\boldsymbol{\Pi}=(\boldsymbol{\pi}^{(1)},\ldots,\boldsymbol{\pi}^{(T)})$ and $\boldsymbol{Q}=(\boldsymbol{q}^{(1)},\ldots,\boldsymbol{q}^{(T)})$, a sequence confidence score $C_{\text{seq}}$ is **sequence Schur-convex** if

<div class="equation-box">
$$
C_{\text{seq}}(\boldsymbol{\Pi})\geq C_{\text{seq}}(\boldsymbol{Q})
        \text{ when }
        \boldsymbol{\pi}^{(t)} \succ \boldsymbol{q}^{(t)}
        \text{ for all } t=1,\dots,T,
\tag{11}
$$
</div>

*i.e.* $\boldsymbol{\Pi}$ majorises $\boldsymbol{Q}$ at all sequence positions. Intuitively, a set of position-wise (sequences of) Robin Hood transfer(s) across the sequence should reduce confidence.

</div>

One can straightforwardly construct a sequence Schur-convex score by aggregating a position-wise Schur-convex score over a sequence,

<div class="equation-box">
$$
C_{\text{seq}}(\boldsymbol{\Pi}) =
    A\left(C(\boldsymbol{\pi}^{(1)}),\ldots,
    C(\boldsymbol{\pi}^{(T)})\right),
\tag{12}
$$
</div>

as long as the aggregation function $A$ is monotonically non-decreasing in each of its arguments, *e.g.* sum, mean, max, product (if $C\geq 0$). Indeed many existing sequence confidence scores proposed in the literature achieve sequence Schur convexity by doing this, such as negative mean token entropy <d-cite key="Vashurin2025Benchmarking"></d-cite>, negative mean Rényi entropy <d-cite key="Darrin2023Rainproof"></d-cite>, and self-certainty <d-cite key="Kang2025Scalable"></d-cite>, although the papers do not explicitly discuss the above property.

### Not All Confidence Scores Are Schur-Convex

Confidence score designers are free to forgo Schur convexity as a property, and we discuss some examples. Generative perplexity <d-cite key="Vashurin2025Benchmarking"></d-cite> evaluates on the generated tokens, so a Robin Hood transfer into a generated token's probability can increase confidence even if the softmax becomes more equal. The margin between the top 2 probabilities in $\boldsymbol{\pi}$ <d-cite key="Cattelan2024How"></d-cite> keeps the maximum and minimum at one hot and uniform, however, a Robin Hood transfer out of the 2nd largest probability can increase confidence. Scores that treat specific classes/outcomes differently <d-cite key="Gomes2024Datadriven"></d-cite> are inherently not permutation invariant, and so are not Schur-convex. However, they are more complex to implement and deploy <d-cite key="Gomes2024Datadriven"></d-cite>, and so should be adopted only if the additional complexity is justified. Finally, softmax-truncated versions of Schur-convex scores, where only the top-$k$ probabilities are kept, may not retain Schur convexity, *e.g.* in GEN <d-cite key="Liu2023Gen"></d-cite>. Ultimately, ranking performance is the downstream goal -- Schur convexity provides *intuitively desirable* properties, but they are not *essential* nor necessarily even *optimal*.

## Concluding Remarks

In this blogpost we introduce the reader to Schur convexity in the context of confidence scores in deep learning. We motivate it from the perspective of *confidence decreasing after a Robin Hood transfer* and demonstrate how it induces maximum confidence at one-hot distributions and minimum confidence at the uniform distribution. We then discuss Schur convexity's quiet prevalence in the deep learning confidence score literature, and remark that empirical comparison of scores is still essential as Schur convexity still permits a wide range of confidence ranking behaviour. Hopefully the the reader has learnt something interesting from this blogpost, and it has prompted them to think about confidence scores in a new way!
