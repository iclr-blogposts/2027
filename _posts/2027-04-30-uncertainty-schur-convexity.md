---
layout: distill
title: "The Fundamental Role of Schur-Convexity in Uncertainty Estimation"
description: "We discuss how Schur convexity is a fundamental property of many confidences scores used for selective prediction in deep learning. We provide an intuitive introduction centred around the idea that confidence should decrease after a “Robin Hood” transfer that increases equality between softmax probabilities. We then discuss the quiet prevalence of Schur convex confidence scores in the literature, as well as the limits of how it characterises confidence score behaviour."
date: 2027-04-30
future: true
htmlwidgets: true
_styles: >
  .takeaway-box { margin: 1.4rem 0 1.6rem; padding: 1rem 1.1rem; border-left: 5px solid #2c7a7b; border-radius: 0 10px 10px 0; background: rgba(44, 122, 123, 0.08); }
  .takeaway-title { margin: 0 0 0.45rem; color: #2c7a7b; font-size: 1.15rem; font-weight: 700; letter-spacing: 0.04em; text-transform: uppercase; }
  .takeaway-box > :last-child { margin-bottom: 0; }
  .equation-box { margin: 1.2rem 0 1.5rem; }
  .equation-box mjx-container[display="true"] { margin-left: 0 !important; box-sizing: border-box; }
  d-article d-footnote { display: inline-block; }
  .blog-details { margin: 1.4rem 0 1.6rem; border: 1px solid rgba(125, 140, 160, 0.35); border-radius: 10px; background: rgba(125, 140, 160, 0.05); }
  .blog-details > summary { padding: 1rem 1.1rem; cursor: pointer; font-size: 20px; line-height: 1.4; font-weight: 600; }
  .blog-details > summary:focus-visible { outline: 2px solid currentColor; outline-offset: 3px; border-radius: 10px; }
  .blog-details-body { padding: 0 1.1rem 1rem; min-width: 0; }
  .blog-details-body > :last-child { margin-bottom: 0; }
  .blog-details, [data-property-number] { scroll-margin-top: 90px; }
authors:
  - name: Anonymous
bibliography: 2027-04-30-uncertainty-schur-convexity.bib
toc:
  - name: "What Fundamental Properties Should a Confidence Score Have?"
  - name: "Schur-Convexity Gives Us These Properties"
    subsections:
      - name: "Schur-Convexity, Formally"
  - name: "Wait, They Were Schur-Convex All Along?"
  - name: "We Still Need Empirical Comparison"
  - name: "Additional Thoughts"
    subsections:
      - name: "Sequences of Probabilities"
      - name: "Not All Confidence Scores Are Schur Convex"
  - name: "Concluding Remarks"
---
When discussing uncertainty estimation in deep learning, often, the first scenario that comes to mind is of the following shape:

- the model produces a measure of uncertainty about its prediction

- if the model is too uncertain, the prediction is deemed unreliable and discarded

This describes the setting of *selective prediction* <d-cite key="Geifman2017Selective,Malinin2021Shifts,Kang2025Scalable"></d-cite>: we *select* predictions where the model has high confidence and discard or process separately predictions with high uncertainty.<d-footnote>In this blogpost we use “confidence” and “uncertainty” simply as opposite notions.</d-footnote>

{% include figure.liquid path="assets/img/2027-04-30-uncertainty-schur-convexity/prediction_rejection.png" class="img-fluid" %}
<div class="caption">Selective prediction example: if the model is uncertain, an automated medical diagnosis is deferred to a human expert. Inspired by <d-cite key="Gehrung2021Triagedriven"></d-cite>.</div>

Selective prediction covers a range of popular tasks such as misclassification detection and OOD detection <d-cite key="Hendrycks2017Baseline,Jaeger2023Call"></d-cite> that the reader may be aware of.<d-footnote>Selective prediction is orthogonal to <em>confidence calibration</em>, which is not the focus of this blogpost. See <d-cite key="Xia2026Calibrated"></d-cite> for a blogpost that clarifies the differences.</d-footnote> It is well motivated by *safety critical* applications where serving a bad prediction comes with high costs.

*Confidence scores* <d-cite key="Jaeger2023Call"></d-cite>, $C\in \mathbb R$ are a core element of selective prediction; they convert model outputs into a scalar measure of confidence/uncertainty. A selection *decision* can then be made, *e.g.* accept a prediction only if $C$ exceeds a certain confidence threshold. There is plenty of research on these confidence scores <d-cite key="Jaeger2023Call,Zhang2023Openood,Vashurin2025Benchmarking"></d-cite>, generally focusing on improving their ability to distinguish good outputs from bad ones. The focus of this blogpost, however, lies elsewhere.

In this blogpost, we are interested in confidence scores $C$ that map the *softmax* output of a classification network into a scalar value,<d-footnote>\(\Delta^{K-1}\) refers to a probability simplex over \(K\) discrete outcomes – or in other terms, a \(K-\)event discrete probability distribution/vector.</d-footnote>

<div class="equation-box">
$$
C:\Delta^{K-1}\to\mathbb{R}, \quad \boldsymbol{\pi}\mapsto C(\boldsymbol{\pi}), \quad \boldsymbol{\pi}\in\Delta^{K-1}.
\tag{1}
$$
</div>

which is then used to perform selection based on whether it exceeds a threshold,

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

The AI research literature tends to take certain properties of softmax-based confidence scores *for granted*, and so readers may not have thought much about them. The aim of this blogpost is to explain some *fundamental* confidence score properties in an intuitive and enjoyable manner.<d-footnote>The ideas explored in this blogpost around Schur convexity are established in classical mathematics <d-cite key="hardy1929simple,marshall2011inequalities"></d-cite> and information theory <d-cite key="clausing1983type,cicalese2002supermodularity"></d-cite>. However, for the intended audience of AI researchers and practitioners, they are typically overlooked.</d-footnote>

<div class="takeaway-box" markdown="1">
<div class="takeaway-title">In this blogpost we:</div>

- Discuss some fundamental properties of confidence scores (that AI researchers often take for granted).

- Show how Schur convexity can induce these properties.

- Discuss the prevalence of Schur-convex scores in the literature.

- Show that Schur convexity nonetheless permits a wide range of selection behaviour.

</div>

## What *Fundamental* Properties Should a Confidence Score Have?

If you were to ask a deep learning researcher or practitioner what fundamental properties a softmax confidence score $C(\boldsymbol \pi)$ should have, they would probably say the following two things straight away off the top of their head:<d-footnote>Note that in this section we will keep definitions informal to keep things intuitive for all readers.</d-footnote>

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

For our next property, consider a *transfer* of probability mass from a larger probability to a smaller one, that makes the distribution less unequal, like Robin Hood -- stealing from the rich and giving to the poor.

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
          <img class="robin-hood-transfer__clip" src="data:image/png;base64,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" alt="Robin Hood aiming a bow and arrow" width="369" height="400">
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
      <img class="robin-hood-property__pmf" src="data:image/svg+xml;base64,PD94bWwgdmVyc2lvbj0iMS4wIiBlbmNvZGluZz0iVVRGLTgiIHN0YW5kYWxvbmU9Im5vIj8+CjwhLS0gQ3JlYXRlZCB3aXRoIElua3NjYXBlIChodHRwOi8vd3d3Lmlua3NjYXBlLm9yZy8pIC0tPgoKPHN2ZwogICB2ZXJzaW9uPSIxLjEiCiAgIGlkPSJzdmcxIgogICB3aWR0aD0iODMuMTQ5MzMiCiAgIGhlaWdodD0iNDQuNDQ4MDAyIgogICB2aWV3Qm94PSIwIDAgODMuMTQ5MzMgNDQuNDQ4MDAyIgogICBzb2RpcG9kaTpkb2NuYW1lPSJyb2Jpbl9ob29kX3BtZl9kb25vcl9oYXRjaGVkX2hhbGZfaGVpZ2h0LnBkZiIKICAgeG1sbnM6aW5rc2NhcGU9Imh0dHA6Ly93d3cuaW5rc2NhcGUub3JnL25hbWVzcGFjZXMvaW5rc2NhcGUiCiAgIHhtbG5zOnNvZGlwb2RpPSJodHRwOi8vc29kaXBvZGkuc291cmNlZm9yZ2UubmV0L0RURC9zb2RpcG9kaS0wLmR0ZCIKICAgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIgogICB4bWxuczpzdmc9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KICA8ZGVmcwogICAgIGlkPSJkZWZzMSI+CiAgICA8Y2xpcFBhdGgKICAgICAgIGNsaXBQYXRoVW5pdHM9InVzZXJTcGFjZU9uVXNlIgogICAgICAgaWQ9ImNsaXBQYXRoNyI+CiAgICAgIDxwYXRoCiAgICAgICAgIGQ9Ik0gMy42ODUyMSwyNS4xNDEwMiBWIDMxLjgwODIgSCAxMy4wMzk3IFYgMjUuMTQxMDIgWiIKICAgICAgICAgaWQ9InBhdGg3IiAvPgogICAgPC9jbGlwUGF0aD4KICAgIDxjbGlwUGF0aAogICAgICAgY2xpcFBhdGhVbml0cz0idXNlclNwYWNlT25Vc2UiCiAgICAgICBpZD0iY2xpcFBhdGg5Ij4KICAgICAgPHBhdGgKICAgICAgICAgZD0iTSAzLjY4NTIxLDI1LjE0MTAyIFYgMzEuODA4MiBIIDEzLjAzOTcgViAyNS4xNDEwMiBaIgogICAgICAgICBpZD0icGF0aDkiIC8+CiAgICA8L2NsaXBQYXRoPgogICAgPGNsaXBQYXRoCiAgICAgICBjbGlwUGF0aFVuaXRzPSJ1c2VyU3BhY2VPblVzZSIKICAgICAgIGlkPSJjbGlwUGF0aDExIj4KICAgICAgPHBhdGgKICAgICAgICAgZD0iTSAzLjY4NTIxLDI1LjE0MTAyIFYgMzEuODA4MiBIIDEzLjAzOTcgViAyNS4xNDEwMiBaIgogICAgICAgICBpZD0icGF0aDExIiAvPgogICAgPC9jbGlwUGF0aD4KICAgIDxjbGlwUGF0aAogICAgICAgY2xpcFBhdGhVbml0cz0idXNlclNwYWNlT25Vc2UiCiAgICAgICBpZD0iY2xpcFBhdGgxMyI+CiAgICAgIDxwYXRoCiAgICAgICAgIGQ9Ik0gMy42ODUyMSwyNS4xNDEwMiBWIDMxLjgwODIgSCAxMy4wMzk3IFYgMjUuMTQxMDIgWiIKICAgICAgICAgaWQ9InBhdGgxMyIgLz4KICAgIDwvY2xpcFBhdGg+CiAgICA8Y2xpcFBhdGgKICAgICAgIGNsaXBQYXRoVW5pdHM9InVzZXJTcGFjZU9uVXNlIgogICAgICAgaWQ9ImNsaXBQYXRoMTUiPgogICAgICA8cGF0aAogICAgICAgICBkPSJNIDMuNjg1MjEsMjUuMTQxMDIgViAzMS44MDgyIEggMTMuMDM5NyBWIDI1LjE0MTAyIFoiCiAgICAgICAgIGlkPSJwYXRoMTUiIC8+CiAgICA8L2NsaXBQYXRoPgogICAgPGNsaXBQYXRoCiAgICAgICBjbGlwUGF0aFVuaXRzPSJ1c2VyU3BhY2VPblVzZSIKICAgICAgIGlkPSJjbGlwUGF0aDE3Ij4KICAgICAgPHBhdGgKICAgICAgICAgZD0iTSAzLjY4NTIxLDI1LjE0MTAyIFYgMzEuODA4MiBIIDEzLjAzOTcgViAyNS4xNDEwMiBaIgogICAgICAgICBpZD0icGF0aDE3IiAvPgogICAgPC9jbGlwUGF0aD4KICAgIDxjbGlwUGF0aAogICAgICAgY2xpcFBhdGhVbml0cz0idXNlclNwYWNlT25Vc2UiCiAgICAgICBpZD0iY2xpcFBhdGgxOSI+CiAgICAgIDxwYXRoCiAgICAgICAgIGQ9Ik0gMy42ODUyMSwyNS4xNDEwMiBWIDMxLjgwODIgSCAxMy4wMzk3IFYgMjUuMTQxMDIgWiIKICAgICAgICAgaWQ9InBhdGgxOSIgLz4KICAgIDwvY2xpcFBhdGg+CiAgICA8Y2xpcFBhdGgKICAgICAgIGNsaXBQYXRoVW5pdHM9InVzZXJTcGFjZU9uVXNlIgogICAgICAgaWQ9ImNsaXBQYXRoMjEiPgogICAgICA8cGF0aAogICAgICAgICBkPSJNIDMuNjg1MjEsMjUuMTQxMDIgViAzMS44MDgyIEggMTMuMDM5NyBWIDI1LjE0MTAyIFoiCiAgICAgICAgIGlkPSJwYXRoMjEiIC8+CiAgICA8L2NsaXBQYXRoPgogICAgPGNsaXBQYXRoCiAgICAgICBjbGlwUGF0aFVuaXRzPSJ1c2VyU3BhY2VPblVzZSIKICAgICAgIGlkPSJjbGlwUGF0aDIzIj4KICAgICAgPHBhdGgKICAgICAgICAgZD0iTSAzLjY4NTIxLDI1LjE0MTAyIFYgMzEuODA4MiBIIDEzLjAzOTcgViAyNS4xNDEwMiBaIgogICAgICAgICBpZD0icGF0aDIzIiAvPgogICAgPC9jbGlwUGF0aD4KICAgIDxjbGlwUGF0aAogICAgICAgY2xpcFBhdGhVbml0cz0idXNlclNwYWNlT25Vc2UiCiAgICAgICBpZD0iY2xpcFBhdGgyNSI+CiAgICAgIDxwYXRoCiAgICAgICAgIGQ9Ik0gMy42ODUyMSwyNS4xNDEwMiBWIDMxLjgwODIgSCAxMy4wMzk3IFYgMjUuMTQxMDIgWiIKICAgICAgICAgaWQ9InBhdGgyNSIgLz4KICAgIDwvY2xpcFBhdGg+CiAgICA8Y2xpcFBhdGgKICAgICAgIGNsaXBQYXRoVW5pdHM9InVzZXJTcGFjZU9uVXNlIgogICAgICAgaWQ9ImNsaXBQYXRoMjciPgogICAgICA8cGF0aAogICAgICAgICBkPSJNIDMuNjg1MjEsMjUuMTQxMDIgViAzMS44MDgyIEggMTMuMDM5NyBWIDI1LjE0MTAyIFoiCiAgICAgICAgIGlkPSJwYXRoMjciIC8+CiAgICA8L2NsaXBQYXRoPgogIDwvZGVmcz4KICA8c29kaXBvZGk6bmFtZWR2aWV3CiAgICAgaWQ9Im5hbWVkdmlldzEiCiAgICAgcGFnZWNvbG9yPSIjZmZmZmZmIgogICAgIGJvcmRlcmNvbG9yPSIjMDAwMDAwIgogICAgIGJvcmRlcm9wYWNpdHk9IjAuMjUiCiAgICAgaW5rc2NhcGU6c2hvd3BhZ2VzaGFkb3c9IjIiCiAgICAgaW5rc2NhcGU6cGFnZW9wYWNpdHk9IjAuMCIKICAgICBpbmtzY2FwZTpwYWdlY2hlY2tlcmJvYXJkPSIwIgogICAgIGlua3NjYXBlOmRlc2tjb2xvcj0iI2QxZDFkMSI+CiAgICA8aW5rc2NhcGU6cGFnZQogICAgICAgeD0iMCIKICAgICAgIHk9IjAiCiAgICAgICBpbmtzY2FwZTpsYWJlbD0iMSIKICAgICAgIGlkPSJwYWdlMSIKICAgICAgIHdpZHRoPSI4My4xNDkzMyIKICAgICAgIGhlaWdodD0iNDQuNDQ4MDAyIgogICAgICAgbWFyZ2luPSIwIgogICAgICAgYmxlZWQ9IjAiIC8+CiAgPC9zb2RpcG9kaTpuYW1lZHZpZXc+CiAgPGcKICAgICBpZD0iZzEiCiAgICAgaW5rc2NhcGU6Z3JvdXBtb2RlPSJsYXllciIKICAgICBpbmtzY2FwZTpsYWJlbD0iMSI+CiAgICA8cGF0aAogICAgICAgaWQ9InBhdGgxIgogICAgICAgZD0ibSAzLjY4NTIxLDMuMzgxNjIgdiAyNy40MDYyMiBjIDAsMC41NjM1MiAwLjQ1NjgzLDEuMDIwMzYgMS4wMjAzNiwxLjAyMDM2IGggNy4zMTM3OCBjIDAuNTYzNTIsMCAxLjAyMDM1LC0wLjQ1Njg0IDEuMDIwMzUsLTEuMDIwMzYgViAzLjM4MTYyIGMgMCwtMC41NjM1MiAtMC40NTY4MywtMS4wMjAzNSAtMS4wMjAzNSwtMS4wMjAzNSBIIDQuNzA1NTcgYyAtMC41NjM1MywwIC0xLjAyMDM2LDAuNDU2ODMgLTEuMDIwMzYsMS4wMjAzNSB6IgogICAgICAgc3R5bGU9ImZpbGw6Izg1YTljNjtmaWxsLW9wYWNpdHk6MTtmaWxsLXJ1bGU6bm9uemVybztzdHJva2U6bm9uZSIKICAgICAgIHRyYW5zZm9ybT0ibWF0cml4KDEuMzMzMzMzMywwLDAsLTEuMzMzMzMzMyw0LjUzNDY2NjcsNDQuNDQ4KSIgLz4KICAgIDxwYXRoCiAgICAgICBpZD0icGF0aDIiCiAgICAgICBkPSJtIDE2LjcyNDQ5LDMuMzgxNjIgdiA5LjYyNzM0IGMgMCwwLjU2MzUyIDAuNDU2ODUsMS4wMjAzNyAxLjAyMDM3LDEuMDIwMzcgaCA3LjMxMzc4IGMgMC41NjM1MiwwIDEuMDIwMzYsLTAuNDU2ODUgMS4wMjAzNiwtMS4wMjAzNyBWIDMuMzgxNjIgYyAwLC0wLjU2MzUyIC0wLjQ1Njg0LC0xLjAyMDM1IC0xLjAyMDM2LC0xLjAyMDM1IGggLTcuMzEzNzggYyAtMC41NjM1MiwwIC0xLjAyMDM3LDAuNDU2ODMgLTEuMDIwMzcsMS4wMjAzNSB6IgogICAgICAgc3R5bGU9ImZpbGw6Izg1YTljNjtmaWxsLW9wYWNpdHk6MTtmaWxsLXJ1bGU6bm9uemVybztzdHJva2U6bm9uZSIKICAgICAgIHRyYW5zZm9ybT0ibWF0cml4KDEuMzMzMzMzMywwLDAsLTEuMzMzMzMzMyw0LjUzNDY2NjcsNDQuNDQ4KSIgLz4KICAgIDxwYXRoCiAgICAgICBpZD0icGF0aDMiCiAgICAgICBkPSJtIDI5Ljc2NDIyLDMuMzgxNjIgdiA3LjQwNDQ3IGMgMCwwLjU2MzUyIDAuNDU2ODMsMS4wMjAzNSAxLjAyMDM2LDEuMDIwMzUgaCA3LjMxMzc5IGMgMC41NjM1MywwIDEuMDIwMzYsLTAuNDU2ODMgMS4wMjAzNiwtMS4wMjAzNSBWIDMuMzgxNjIgYyAwLC0wLjU2MzUyIC0wLjQ1NjgzLC0xLjAyMDM1IC0xLjAyMDM2LC0xLjAyMDM1IGggLTcuMzEzNzkgYyAtMC41NjM1MywwIC0xLjAyMDM2LDAuNDU2ODMgLTEuMDIwMzYsMS4wMjAzNSB6IgogICAgICAgc3R5bGU9ImZpbGw6Izg1YTljNjtmaWxsLW9wYWNpdHk6MTtmaWxsLXJ1bGU6bm9uemVybztzdHJva2U6bm9uZSIKICAgICAgIHRyYW5zZm9ybT0ibWF0cml4KDEuMzMzMzMzMywwLDAsLTEuMzMzMzMzMyw0LjUzNDY2NjcsNDQuNDQ4KSIgLz4KICAgIDxwYXRoCiAgICAgICBpZD0icGF0aDQiCiAgICAgICBkPSJtIDQyLjgwMzUxLDMuMzgxNjIgdiAyLjk1OTUyIGMgMCwwLjU2MzUyIDAuNDU2ODUsMS4wMjAzNyAxLjAyMDM3LDEuMDIwMzcgaCA3LjMxMzc3IGMgMC41NjM1MiwwIDEuMDIwMzUsLTAuNDU2ODUgMS4wMjAzNSwtMS4wMjAzNyBWIDMuMzgxNjIgYyAwLC0wLjU2MzUyIC0wLjQ1NjgzLC0xLjAyMDM1IC0xLjAyMDM1LC0xLjAyMDM1IGggLTcuMzEzNzcgYyAtMC41NjM1MiwwIC0xLjAyMDM3LDAuNDU2ODMgLTEuMDIwMzcsMS4wMjAzNSB6IgogICAgICAgc3R5bGU9ImZpbGw6Izg1YTljNjtmaWxsLW9wYWNpdHk6MTtmaWxsLXJ1bGU6bm9uemVybztzdHJva2U6bm9uZSIKICAgICAgIHRyYW5zZm9ybT0ibWF0cml4KDEuMzMzMzMzMywwLDAsLTEuMzMzMzMzMyw0LjUzNDY2NjcsNDQuNDQ4KSIgLz4KICAgIDxwYXRoCiAgICAgICBpZD0icGF0aDUiCiAgICAgICBkPSJNIDIuMjY3NzgsMi4zNjEyNyBIIDUzLjU3NTQ0IgogICAgICAgc3R5bGU9ImZpbGw6bm9uZTtzdHJva2U6IzliYjNjNjtzdHJva2Utd2lkdGg6MC44MzY4NztzdHJva2UtbGluZWNhcDpyb3VuZDtzdHJva2UtbGluZWpvaW46cm91bmQ7c3Ryb2tlLW1pdGVybGltaXQ6MTA7c3Ryb2tlLWRhc2hhcnJheTpub25lO3N0cm9rZS1vcGFjaXR5OjEiCiAgICAgICB0cmFuc2Zvcm09Im1hdHJpeCgxLjMzMzMzMzMsMCwwLC0xLjMzMzMzMzMsNC41MzQ2NjY3LDQ0LjQ0OCkiIC8+CiAgICA8cGF0aAogICAgICAgaWQ9InBhdGg2IgogICAgICAgZD0iTSAzLjY4NTIxLDI1LjE0MTAyIFYgMzEuODA4MiBIIDEzLjAzOTcgViAyNS4xNDEwMiBaIgogICAgICAgc3R5bGU9ImZpbGw6I2ZmZmZmZjtmaWxsLW9wYWNpdHk6MC4xO2ZpbGwtcnVsZTpub256ZXJvO3N0cm9rZTpub25lIgogICAgICAgdHJhbnNmb3JtPSJtYXRyaXgoMS4zMzMzMzMzLDAsMCwtMS4zMzMzMzMzLDQuNTM0NjY2Nyw0NC40NDgpIgogICAgICAgY2xpcC1wYXRoPSJ1cmwoI2NsaXBQYXRoNykiIC8+CiAgICA8cGF0aAogICAgICAgaWQ9InBhdGg4IgogICAgICAgZD0ibSAtMTguOTkyMywyNC41ODU1MSAxNy4wMDgyNiw4LjMzMzkyIgogICAgICAgc3R5bGU9ImZpbGw6bm9uZTtzdHJva2U6IzM1NWM3ODtzdHJva2Utd2lkdGg6MC45NTY0MjtzdHJva2UtbGluZWNhcDpyb3VuZDtzdHJva2UtbGluZWpvaW46cm91bmQ7c3Ryb2tlLW1pdGVybGltaXQ6MTA7c3Ryb2tlLWRhc2hhcnJheTpub25lO3N0cm9rZS1vcGFjaXR5OjEiCiAgICAgICB0cmFuc2Zvcm09Im1hdHJpeCgxLjMzMzMzMzMsMCwwLC0xLjMzMzMzMzMsNC41MzQ2NjY3LDQ0LjQ0OCkiCiAgICAgICBjbGlwLXBhdGg9InVybCgjY2xpcFBhdGg5KSIgLz4KICAgIDxwYXRoCiAgICAgICBpZD0icGF0aDEwIgogICAgICAgZD0iTSAtMTQuNzQsMjQuNTg1NTEgMi4yNjgyMiwzMi45MTk0MyIKICAgICAgIHN0eWxlPSJmaWxsOm5vbmU7c3Ryb2tlOiMzNTVjNzg7c3Ryb2tlLXdpZHRoOjAuOTU2NDI7c3Ryb2tlLWxpbmVjYXA6cm91bmQ7c3Ryb2tlLWxpbmVqb2luOnJvdW5kO3N0cm9rZS1taXRlcmxpbWl0OjEwO3N0cm9rZS1kYXNoYXJyYXk6bm9uZTtzdHJva2Utb3BhY2l0eToxIgogICAgICAgdHJhbnNmb3JtPSJtYXRyaXgoMS4zMzMzMzMzLDAsMCwtMS4zMzMzMzMzLDQuNTM0NjY2Nyw0NC40NDgpIgogICAgICAgY2xpcC1wYXRoPSJ1cmwoI2NsaXBQYXRoMTEpIiAvPgogICAgPHBhdGgKICAgICAgIGlkPSJwYXRoMTIiCiAgICAgICBkPSJNIC0xMC40ODc3MywyNC41ODU1MSA2LjUyMDUxLDMyLjkxOTQzIgogICAgICAgc3R5bGU9ImZpbGw6bm9uZTtzdHJva2U6IzM1NWM3ODtzdHJva2Utd2lkdGg6MC45NTY0MjtzdHJva2UtbGluZWNhcDpyb3VuZDtzdHJva2UtbGluZWpvaW46cm91bmQ7c3Ryb2tlLW1pdGVybGltaXQ6MTA7c3Ryb2tlLWRhc2hhcnJheTpub25lO3N0cm9rZS1vcGFjaXR5OjEiCiAgICAgICB0cmFuc2Zvcm09Im1hdHJpeCgxLjMzMzMzMzMsMCwwLC0xLjMzMzMzMzMsNC41MzQ2NjY3LDQ0LjQ0OCkiCiAgICAgICBjbGlwLXBhdGg9InVybCgjY2xpcFBhdGgxMykiIC8+CiAgICA8cGF0aAogICAgICAgaWQ9InBhdGgxNCIKICAgICAgIGQ9Im0gLTYuMjM1NDQsMjQuNTg1NTEgMTcuMDA4MjIsOC4zMzM5MiIKICAgICAgIHN0eWxlPSJmaWxsOm5vbmU7c3Ryb2tlOiMzNTVjNzg7c3Ryb2tlLXdpZHRoOjAuOTU2NDI7c3Ryb2tlLWxpbmVjYXA6cm91bmQ7c3Ryb2tlLWxpbmVqb2luOnJvdW5kO3N0cm9rZS1taXRlcmxpbWl0OjEwO3N0cm9rZS1kYXNoYXJyYXk6bm9uZTtzdHJva2Utb3BhY2l0eToxIgogICAgICAgdHJhbnNmb3JtPSJtYXRyaXgoMS4zMzMzMzMzLDAsMCwtMS4zMzMzMzMzLDQuNTM0NjY2Nyw0NC40NDgpIgogICAgICAgY2xpcC1wYXRoPSJ1cmwoI2NsaXBQYXRoMTUpIiAvPgogICAgPHBhdGgKICAgICAgIGlkPSJwYXRoMTYiCiAgICAgICBkPSJtIC0xLjk4MzE3LDI0LjU4NTUxIDE3LjAwODIyLDguMzMzOTIiCiAgICAgICBzdHlsZT0iZmlsbDpub25lO3N0cm9rZTojMzU1Yzc4O3N0cm9rZS13aWR0aDowLjk1NjQyO3N0cm9rZS1saW5lY2FwOnJvdW5kO3N0cm9rZS1saW5lam9pbjpyb3VuZDtzdHJva2UtbWl0ZXJsaW1pdDoxMDtzdHJva2UtZGFzaGFycmF5Om5vbmU7c3Ryb2tlLW9wYWNpdHk6MSIKICAgICAgIHRyYW5zZm9ybT0ibWF0cml4KDEuMzMzMzMzMywwLDAsLTEuMzMzMzMzMyw0LjUzNDY2NjcsNDQuNDQ4KSIKICAgICAgIGNsaXAtcGF0aD0idXJsKCNjbGlwUGF0aDE3KSIgLz4KICAgIDxwYXRoCiAgICAgICBpZD0icGF0aDE4IgogICAgICAgZD0ibSAyLjI2OTA5LDI0LjU4NTUxIDE3LjAwODI0LDguMzMzOTIiCiAgICAgICBzdHlsZT0iZmlsbDpub25lO3N0cm9rZTojMzU1Yzc4O3N0cm9rZS13aWR0aDowLjk1NjQyO3N0cm9rZS1saW5lY2FwOnJvdW5kO3N0cm9rZS1saW5lam9pbjpyb3VuZDtzdHJva2UtbWl0ZXJsaW1pdDoxMDtzdHJva2UtZGFzaGFycmF5Om5vbmU7c3Ryb2tlLW9wYWNpdHk6MSIKICAgICAgIHRyYW5zZm9ybT0ibWF0cml4KDEuMzMzMzMzMywwLDAsLTEuMzMzMzMzMyw0LjUzNDY2NjcsNDQuNDQ4KSIKICAgICAgIGNsaXAtcGF0aD0idXJsKCNjbGlwUGF0aDE5KSIgLz4KICAgIDxwYXRoCiAgICAgICBpZD0icGF0aDIwIgogICAgICAgZD0ibSA2LjUyMTM2LDI0LjU4NTUxIDE3LjAwODI2LDguMzMzOTIiCiAgICAgICBzdHlsZT0iZmlsbDpub25lO3N0cm9rZTojMzU1Yzc4O3N0cm9rZS13aWR0aDowLjk1NjQyO3N0cm9rZS1saW5lY2FwOnJvdW5kO3N0cm9rZS1saW5lam9pbjpyb3VuZDtzdHJva2UtbWl0ZXJsaW1pdDoxMDtzdHJva2UtZGFzaGFycmF5Om5vbmU7c3Ryb2tlLW9wYWNpdHk6MSIKICAgICAgIHRyYW5zZm9ybT0ibWF0cml4KDEuMzMzMzMzMywwLDAsLTEuMzMzMzMzMyw0LjUzNDY2NjcsNDQuNDQ4KSIKICAgICAgIGNsaXAtcGF0aD0idXJsKCNjbGlwUGF0aDIxKSIgLz4KICAgIDxwYXRoCiAgICAgICBpZD0icGF0aDIyIgogICAgICAgZD0ibSAxMC43NzM2NCwyNC41ODU1MSAxNy4wMDgyNSw4LjMzMzkyIgogICAgICAgc3R5bGU9ImZpbGw6bm9uZTtzdHJva2U6IzM1NWM3ODtzdHJva2Utd2lkdGg6MC45NTY0MjtzdHJva2UtbGluZWNhcDpyb3VuZDtzdHJva2UtbGluZWpvaW46cm91bmQ7c3Ryb2tlLW1pdGVybGltaXQ6MTA7c3Ryb2tlLWRhc2hhcnJheTpub25lO3N0cm9rZS1vcGFjaXR5OjEiCiAgICAgICB0cmFuc2Zvcm09Im1hdHJpeCgxLjMzMzMzMzMsMCwwLC0xLjMzMzMzMzMsNC41MzQ2NjY3LDQ0LjQ0OCkiCiAgICAgICBjbGlwLXBhdGg9InVybCgjY2xpcFBhdGgyMykiIC8+CiAgICA8cGF0aAogICAgICAgaWQ9InBhdGgyNCIKICAgICAgIGQ9Im0gMTUuMDI1OTEsMjQuNTg1NTEgMTcuMDA4MjcsOC4zMzM5MiIKICAgICAgIHN0eWxlPSJmaWxsOm5vbmU7c3Ryb2tlOiMzNTVjNzg7c3Ryb2tlLXdpZHRoOjAuOTU2NDI7c3Ryb2tlLWxpbmVjYXA6cm91bmQ7c3Ryb2tlLWxpbmVqb2luOnJvdW5kO3N0cm9rZS1taXRlcmxpbWl0OjEwO3N0cm9rZS1kYXNoYXJyYXk6bm9uZTtzdHJva2Utb3BhY2l0eToxIgogICAgICAgdHJhbnNmb3JtPSJtYXRyaXgoMS4zMzMzMzMzLDAsMCwtMS4zMzMzMzMzLDQuNTM0NjY2Nyw0NC40NDgpIgogICAgICAgY2xpcC1wYXRoPSJ1cmwoI2NsaXBQYXRoMjUpIiAvPgogICAgPHBhdGgKICAgICAgIGlkPSJwYXRoMjYiCiAgICAgICBkPSJtIDE5LjI3ODIsMjQuNTg1NTEgMTcuMDA4MjcsOC4zMzM5MiIKICAgICAgIHN0eWxlPSJmaWxsOm5vbmU7c3Ryb2tlOiMzNTVjNzg7c3Ryb2tlLXdpZHRoOjAuOTU2NDI7c3Ryb2tlLWxpbmVjYXA6cm91bmQ7c3Ryb2tlLWxpbmVqb2luOnJvdW5kO3N0cm9rZS1taXRlcmxpbWl0OjEwO3N0cm9rZS1kYXNoYXJyYXk6bm9uZTtzdHJva2Utb3BhY2l0eToxIgogICAgICAgdHJhbnNmb3JtPSJtYXRyaXgoMS4zMzMzMzMzLDAsMCwtMS4zMzMzMzMzLDQuNTM0NjY2Nyw0NC40NDgpIgogICAgICAgY2xpcC1wYXRoPSJ1cmwoI2NsaXBQYXRoMjcpIiAvPgogICAgPHBhdGgKICAgICAgIGlkPSJwYXRoMjgiCiAgICAgICBkPSJNIDMuNjg1MjEsMjUuMTQxMDIgSCAxMy4wMzk3IgogICAgICAgc3R5bGU9ImZpbGw6bm9uZTtzdHJva2U6IzM1NWM3ODtzdHJva2Utd2lkdGg6MC45OTYyODtzdHJva2UtbGluZWNhcDpyb3VuZDtzdHJva2UtbGluZWpvaW46cm91bmQ7c3Ryb2tlLW1pdGVybGltaXQ6MTA7c3Ryb2tlLWRhc2hhcnJheTpub25lO3N0cm9rZS1vcGFjaXR5OjEiCiAgICAgICB0cmFuc2Zvcm09Im1hdHJpeCgxLjMzMzMzMzMsMCwwLC0xLjMzMzMzMzMsNC41MzQ2NjY3LDQ0LjQ0OCkiIC8+CiAgPC9nPgo8L3N2Zz4K" alt="">
      <span class="robin-hood-property__paren robin-hood-property__paren--right">)</span>
    </span>
    <span class="robin-hood-property__relation" aria-hidden="true">&gt;</span>
    <span class="robin-hood-property__confidence" aria-hidden="true">
      <span class="robin-hood-property__c">C</span>
      <span class="robin-hood-property__paren robin-hood-property__paren--left">(</span>
      <img class="robin-hood-property__pmf" src="data:image/svg+xml;base64,PD94bWwgdmVyc2lvbj0iMS4wIiBlbmNvZGluZz0iVVRGLTgiIHN0YW5kYWxvbmU9Im5vIj8+CjwhLS0gQ3JlYXRlZCB3aXRoIElua3NjYXBlIChodHRwOi8vd3d3Lmlua3NjYXBlLm9yZy8pIC0tPgoKPHN2ZwogICB2ZXJzaW9uPSIxLjEiCiAgIGlkPSJzdmcxIgogICB3aWR0aD0iODMuMTQ5MzMiCiAgIGhlaWdodD0iNDQuNDQ4MDAyIgogICB2aWV3Qm94PSIwIDAgODMuMTQ5MzMgNDQuNDQ4MDAyIgogICBzb2RpcG9kaTpkb2NuYW1lPSJyb2Jpbl9ob29kX3BtZl9yZWNlaXZlcl9oYXRjaGVkX2hhbGZfaGVpZ2h0LnBkZiIKICAgeG1sbnM6aW5rc2NhcGU9Imh0dHA6Ly93d3cuaW5rc2NhcGUub3JnL25hbWVzcGFjZXMvaW5rc2NhcGUiCiAgIHhtbG5zOnNvZGlwb2RpPSJodHRwOi8vc29kaXBvZGkuc291cmNlZm9yZ2UubmV0L0RURC9zb2RpcG9kaS0wLmR0ZCIKICAgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIgogICB4bWxuczpzdmc9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KICA8ZGVmcwogICAgIGlkPSJkZWZzMSI+CiAgICA8Y2xpcFBhdGgKICAgICAgIGNsaXBQYXRoVW5pdHM9InVzZXJTcGFjZU9uVXNlIgogICAgICAgaWQ9ImNsaXBQYXRoNyI+CiAgICAgIDxwYXRoCiAgICAgICAgIGQ9Im0gNDIuODAzNTEsNy4zNjE3MiB2IDYuNjY3MiBIIDUyLjE1OCB2IC02LjY2NzIgeiIKICAgICAgICAgaWQ9InBhdGg3IiAvPgogICAgPC9jbGlwUGF0aD4KICAgIDxjbGlwUGF0aAogICAgICAgY2xpcFBhdGhVbml0cz0idXNlclNwYWNlT25Vc2UiCiAgICAgICBpZD0iY2xpcFBhdGg5Ij4KICAgICAgPHBhdGgKICAgICAgICAgZD0ibSA0Mi44MDM1MSw3LjM2MTcyIHYgNi42NjcyIEggNTIuMTU4IHYgLTYuNjY3MiB6IgogICAgICAgICBpZD0icGF0aDkiIC8+CiAgICA8L2NsaXBQYXRoPgogICAgPGNsaXBQYXRoCiAgICAgICBjbGlwUGF0aFVuaXRzPSJ1c2VyU3BhY2VPblVzZSIKICAgICAgIGlkPSJjbGlwUGF0aDExIj4KICAgICAgPHBhdGgKICAgICAgICAgZD0ibSA0Mi44MDM1MSw3LjM2MTcyIHYgNi42NjcyIEggNTIuMTU4IHYgLTYuNjY3MiB6IgogICAgICAgICBpZD0icGF0aDExIiAvPgogICAgPC9jbGlwUGF0aD4KICAgIDxjbGlwUGF0aAogICAgICAgY2xpcFBhdGhVbml0cz0idXNlclNwYWNlT25Vc2UiCiAgICAgICBpZD0iY2xpcFBhdGgxMyI+CiAgICAgIDxwYXRoCiAgICAgICAgIGQ9Im0gNDIuODAzNTEsNy4zNjE3MiB2IDYuNjY3MiBIIDUyLjE1OCB2IC02LjY2NzIgeiIKICAgICAgICAgaWQ9InBhdGgxMyIgLz4KICAgIDwvY2xpcFBhdGg+CiAgICA8Y2xpcFBhdGgKICAgICAgIGNsaXBQYXRoVW5pdHM9InVzZXJTcGFjZU9uVXNlIgogICAgICAgaWQ9ImNsaXBQYXRoMTUiPgogICAgICA8cGF0aAogICAgICAgICBkPSJtIDQyLjgwMzUxLDcuMzYxNzIgdiA2LjY2NzIgSCA1Mi4xNTggdiAtNi42NjcyIHoiCiAgICAgICAgIGlkPSJwYXRoMTUiIC8+CiAgICA8L2NsaXBQYXRoPgogICAgPGNsaXBQYXRoCiAgICAgICBjbGlwUGF0aFVuaXRzPSJ1c2VyU3BhY2VPblVzZSIKICAgICAgIGlkPSJjbGlwUGF0aDE3Ij4KICAgICAgPHBhdGgKICAgICAgICAgZD0ibSA0Mi44MDM1MSw3LjM2MTcyIHYgNi42NjcyIEggNTIuMTU4IHYgLTYuNjY3MiB6IgogICAgICAgICBpZD0icGF0aDE3IiAvPgogICAgPC9jbGlwUGF0aD4KICAgIDxjbGlwUGF0aAogICAgICAgY2xpcFBhdGhVbml0cz0idXNlclNwYWNlT25Vc2UiCiAgICAgICBpZD0iY2xpcFBhdGgxOSI+CiAgICAgIDxwYXRoCiAgICAgICAgIGQ9Im0gNDIuODAzNTEsNy4zNjE3MiB2IDYuNjY3MiBIIDUyLjE1OCB2IC02LjY2NzIgeiIKICAgICAgICAgaWQ9InBhdGgxOSIgLz4KICAgIDwvY2xpcFBhdGg+CiAgICA8Y2xpcFBhdGgKICAgICAgIGNsaXBQYXRoVW5pdHM9InVzZXJTcGFjZU9uVXNlIgogICAgICAgaWQ9ImNsaXBQYXRoMjEiPgogICAgICA8cGF0aAogICAgICAgICBkPSJtIDQyLjgwMzUxLDcuMzYxNzIgdiA2LjY2NzIgSCA1Mi4xNTggdiAtNi42NjcyIHoiCiAgICAgICAgIGlkPSJwYXRoMjEiIC8+CiAgICA8L2NsaXBQYXRoPgogICAgPGNsaXBQYXRoCiAgICAgICBjbGlwUGF0aFVuaXRzPSJ1c2VyU3BhY2VPblVzZSIKICAgICAgIGlkPSJjbGlwUGF0aDIzIj4KICAgICAgPHBhdGgKICAgICAgICAgZD0ibSA0Mi44MDM1MSw3LjM2MTcyIHYgNi42NjcyIEggNTIuMTU4IHYgLTYuNjY3MiB6IgogICAgICAgICBpZD0icGF0aDIzIiAvPgogICAgPC9jbGlwUGF0aD4KICAgIDxjbGlwUGF0aAogICAgICAgY2xpcFBhdGhVbml0cz0idXNlclNwYWNlT25Vc2UiCiAgICAgICBpZD0iY2xpcFBhdGgyNSI+CiAgICAgIDxwYXRoCiAgICAgICAgIGQ9Im0gNDIuODAzNTEsNy4zNjE3MiB2IDYuNjY3MiBIIDUyLjE1OCB2IC02LjY2NzIgeiIKICAgICAgICAgaWQ9InBhdGgyNSIgLz4KICAgIDwvY2xpcFBhdGg+CiAgICA8Y2xpcFBhdGgKICAgICAgIGNsaXBQYXRoVW5pdHM9InVzZXJTcGFjZU9uVXNlIgogICAgICAgaWQ9ImNsaXBQYXRoMjciPgogICAgICA8cGF0aAogICAgICAgICBkPSJtIDQyLjgwMzUxLDcuMzYxNzIgdiA2LjY2NzIgSCA1Mi4xNTggdiAtNi42NjcyIHoiCiAgICAgICAgIGlkPSJwYXRoMjciIC8+CiAgICA8L2NsaXBQYXRoPgogIDwvZGVmcz4KICA8c29kaXBvZGk6bmFtZWR2aWV3CiAgICAgaWQ9Im5hbWVkdmlldzEiCiAgICAgcGFnZWNvbG9yPSIjZmZmZmZmIgogICAgIGJvcmRlcmNvbG9yPSIjMDAwMDAwIgogICAgIGJvcmRlcm9wYWNpdHk9IjAuMjUiCiAgICAgaW5rc2NhcGU6c2hvd3BhZ2VzaGFkb3c9IjIiCiAgICAgaW5rc2NhcGU6cGFnZW9wYWNpdHk9IjAuMCIKICAgICBpbmtzY2FwZTpwYWdlY2hlY2tlcmJvYXJkPSIwIgogICAgIGlua3NjYXBlOmRlc2tjb2xvcj0iI2QxZDFkMSI+CiAgICA8aW5rc2NhcGU6cGFnZQogICAgICAgeD0iMCIKICAgICAgIHk9IjAiCiAgICAgICBpbmtzY2FwZTpsYWJlbD0iMSIKICAgICAgIGlkPSJwYWdlMSIKICAgICAgIHdpZHRoPSI4My4xNDkzMyIKICAgICAgIGhlaWdodD0iNDQuNDQ4MDAyIgogICAgICAgbWFyZ2luPSIwIgogICAgICAgYmxlZWQ9IjAiIC8+CiAgPC9zb2RpcG9kaTpuYW1lZHZpZXc+CiAgPGcKICAgICBpZD0iZzEiCiAgICAgaW5rc2NhcGU6Z3JvdXBtb2RlPSJsYXllciIKICAgICBpbmtzY2FwZTpsYWJlbD0iMSI+CiAgICA8cGF0aAogICAgICAgaWQ9InBhdGgxIgogICAgICAgZD0ibSAzLjY4NTIxLDMuMzgxNjIgdiAyMC43MzkyNiBjIDAsMC41NjM1MiAwLjQ1NjgzLDEuMDIwMzYgMS4wMjAzNiwxLjAyMDM2IGggNy4zMTM3OCBjIDAuNTYzNTIsMCAxLjAyMDM1LC0wLjQ1Njg0IDEuMDIwMzUsLTEuMDIwMzYgViAzLjM4MTYyIGMgMCwtMC41NjM1MiAtMC40NTY4MywtMS4wMjAzNSAtMS4wMjAzNSwtMS4wMjAzNSBIIDQuNzA1NTcgYyAtMC41NjM1MywwIC0xLjAyMDM2LDAuNDU2ODMgLTEuMDIwMzYsMS4wMjAzNSB6IgogICAgICAgc3R5bGU9ImZpbGw6Izg1YTljNjtmaWxsLW9wYWNpdHk6MTtmaWxsLXJ1bGU6bm9uemVybztzdHJva2U6bm9uZSIKICAgICAgIHRyYW5zZm9ybT0ibWF0cml4KDEuMzMzMzMzMywwLDAsLTEuMzMzMzMzMyw0LjUzNDY2NjcsNDQuNDQ4KSIgLz4KICAgIDxwYXRoCiAgICAgICBpZD0icGF0aDIiCiAgICAgICBkPSJtIDE2LjcyNDQ5LDMuMzgxNjIgdiA5LjYyNzM0IGMgMCwwLjU2MzUyIDAuNDU2ODUsMS4wMjAzNyAxLjAyMDM3LDEuMDIwMzcgaCA3LjMxMzc4IGMgMC41NjM1MiwwIDEuMDIwMzYsLTAuNDU2ODUgMS4wMjAzNiwtMS4wMjAzNyBWIDMuMzgxNjIgYyAwLC0wLjU2MzUyIC0wLjQ1Njg0LC0xLjAyMDM1IC0xLjAyMDM2LC0xLjAyMDM1IGggLTcuMzEzNzggYyAtMC41NjM1MiwwIC0xLjAyMDM3LDAuNDU2ODMgLTEuMDIwMzcsMS4wMjAzNSB6IgogICAgICAgc3R5bGU9ImZpbGw6Izg1YTljNjtmaWxsLW9wYWNpdHk6MTtmaWxsLXJ1bGU6bm9uemVybztzdHJva2U6bm9uZSIKICAgICAgIHRyYW5zZm9ybT0ibWF0cml4KDEuMzMzMzMzMywwLDAsLTEuMzMzMzMzMyw0LjUzNDY2NjcsNDQuNDQ4KSIgLz4KICAgIDxwYXRoCiAgICAgICBpZD0icGF0aDMiCiAgICAgICBkPSJtIDI5Ljc2NDIyLDMuMzgxNjIgdiA3LjQwNDQ3IGMgMCwwLjU2MzUyIDAuNDU2ODMsMS4wMjAzNSAxLjAyMDM2LDEuMDIwMzUgaCA3LjMxMzc5IGMgMC41NjM1MywwIDEuMDIwMzYsLTAuNDU2ODMgMS4wMjAzNiwtMS4wMjAzNSBWIDMuMzgxNjIgYyAwLC0wLjU2MzUyIC0wLjQ1NjgzLC0xLjAyMDM1IC0xLjAyMDM2LC0xLjAyMDM1IGggLTcuMzEzNzkgYyAtMC41NjM1MywwIC0xLjAyMDM2LDAuNDU2ODMgLTEuMDIwMzYsMS4wMjAzNSB6IgogICAgICAgc3R5bGU9ImZpbGw6Izg1YTljNjtmaWxsLW9wYWNpdHk6MTtmaWxsLXJ1bGU6bm9uemVybztzdHJva2U6bm9uZSIKICAgICAgIHRyYW5zZm9ybT0ibWF0cml4KDEuMzMzMzMzMywwLDAsLTEuMzMzMzMzMyw0LjUzNDY2NjcsNDQuNDQ4KSIgLz4KICAgIDxwYXRoCiAgICAgICBpZD0icGF0aDQiCiAgICAgICBkPSJtIDQyLjgwMzUxLDMuMzgxNjIgdiA5LjYyNzM0IGMgMCwwLjU2MzUyIDAuNDU2ODUsMS4wMjAzNyAxLjAyMDM3LDEuMDIwMzcgaCA3LjMxMzc3IGMgMC41NjM1MiwwIDEuMDIwMzUsLTAuNDU2ODUgMS4wMjAzNSwtMS4wMjAzNyBWIDMuMzgxNjIgYyAwLC0wLjU2MzUyIC0wLjQ1NjgzLC0xLjAyMDM1IC0xLjAyMDM1LC0xLjAyMDM1IGggLTcuMzEzNzcgYyAtMC41NjM1MiwwIC0xLjAyMDM3LDAuNDU2ODMgLTEuMDIwMzcsMS4wMjAzNSB6IgogICAgICAgc3R5bGU9ImZpbGw6Izg1YTljNjtmaWxsLW9wYWNpdHk6MTtmaWxsLXJ1bGU6bm9uemVybztzdHJva2U6bm9uZSIKICAgICAgIHRyYW5zZm9ybT0ibWF0cml4KDEuMzMzMzMzMywwLDAsLTEuMzMzMzMzMyw0LjUzNDY2NjcsNDQuNDQ4KSIgLz4KICAgIDxwYXRoCiAgICAgICBpZD0icGF0aDUiCiAgICAgICBkPSJNIDIuMjY3NzgsMi4zNjEyNyBIIDUzLjU3NTQ0IgogICAgICAgc3R5bGU9ImZpbGw6bm9uZTtzdHJva2U6IzliYjNjNjtzdHJva2Utd2lkdGg6MC44MzY4NztzdHJva2UtbGluZWNhcDpyb3VuZDtzdHJva2UtbGluZWpvaW46cm91bmQ7c3Ryb2tlLW1pdGVybGltaXQ6MTA7c3Ryb2tlLWRhc2hhcnJheTpub25lO3N0cm9rZS1vcGFjaXR5OjEiCiAgICAgICB0cmFuc2Zvcm09Im1hdHJpeCgxLjMzMzMzMzMsMCwwLC0xLjMzMzMzMzMsNC41MzQ2NjY3LDQ0LjQ0OCkiIC8+CiAgICA8cGF0aAogICAgICAgaWQ9InBhdGg2IgogICAgICAgZD0ibSA0Mi44MDM1MSw3LjM2MTcyIHYgNi42NjcyIEggNTIuMTU4IHYgLTYuNjY3MiB6IgogICAgICAgc3R5bGU9ImZpbGw6I2ZmZmZmZjtmaWxsLW9wYWNpdHk6MC4xO2ZpbGwtcnVsZTpub256ZXJvO3N0cm9rZTpub25lIgogICAgICAgdHJhbnNmb3JtPSJtYXRyaXgoMS4zMzMzMzMzLDAsMCwtMS4zMzMzMzMzLDQuNTM0NjY2Nyw0NC40NDgpIgogICAgICAgY2xpcC1wYXRoPSJ1cmwoI2NsaXBQYXRoNykiIC8+CiAgICA8cGF0aAogICAgICAgaWQ9InBhdGg4IgogICAgICAgZD0ibSAyMC4xMjU5OCw2LjgwNjIxIDE3LjAwODI1LDguMzMzOTMiCiAgICAgICBzdHlsZT0iZmlsbDpub25lO3N0cm9rZTojMzU1Yzc4O3N0cm9rZS13aWR0aDowLjk1NjQyO3N0cm9rZS1saW5lY2FwOnJvdW5kO3N0cm9rZS1saW5lam9pbjpyb3VuZDtzdHJva2UtbWl0ZXJsaW1pdDoxMDtzdHJva2UtZGFzaGFycmF5Om5vbmU7c3Ryb2tlLW9wYWNpdHk6MSIKICAgICAgIHRyYW5zZm9ybT0ibWF0cml4KDEuMzMzMzMzMywwLDAsLTEuMzMzMzMzMyw0LjUzNDY2NjcsNDQuNDQ4KSIKICAgICAgIGNsaXAtcGF0aD0idXJsKCNjbGlwUGF0aDkpIiAvPgogICAgPHBhdGgKICAgICAgIGlkPSJwYXRoMTAiCiAgICAgICBkPSJNIDI0LjM3ODI3LDYuODA2MjEgNDEuMzg2NSwxNS4xNDAxNCIKICAgICAgIHN0eWxlPSJmaWxsOm5vbmU7c3Ryb2tlOiMzNTVjNzg7c3Ryb2tlLXdpZHRoOjAuOTU2NDI7c3Ryb2tlLWxpbmVjYXA6cm91bmQ7c3Ryb2tlLWxpbmVqb2luOnJvdW5kO3N0cm9rZS1taXRlcmxpbWl0OjEwO3N0cm9rZS1kYXNoYXJyYXk6bm9uZTtzdHJva2Utb3BhY2l0eToxIgogICAgICAgdHJhbnNmb3JtPSJtYXRyaXgoMS4zMzMzMzMzLDAsMCwtMS4zMzMzMzMzLDQuNTM0NjY2Nyw0NC40NDgpIgogICAgICAgY2xpcC1wYXRoPSJ1cmwoI2NsaXBQYXRoMTEpIiAvPgogICAgPHBhdGgKICAgICAgIGlkPSJwYXRoMTIiCiAgICAgICBkPSJNIDI4LjYzMDU0LDYuODA2MjEgNDUuNjM4OCwxNS4xNDAxNCIKICAgICAgIHN0eWxlPSJmaWxsOm5vbmU7c3Ryb2tlOiMzNTVjNzg7c3Ryb2tlLXdpZHRoOjAuOTU2NDI7c3Ryb2tlLWxpbmVjYXA6cm91bmQ7c3Ryb2tlLWxpbmVqb2luOnJvdW5kO3N0cm9rZS1taXRlcmxpbWl0OjEwO3N0cm9rZS1kYXNoYXJyYXk6bm9uZTtzdHJva2Utb3BhY2l0eToxIgogICAgICAgdHJhbnNmb3JtPSJtYXRyaXgoMS4zMzMzMzMzLDAsMCwtMS4zMzMzMzMzLDQuNTM0NjY2Nyw0NC40NDgpIgogICAgICAgY2xpcC1wYXRoPSJ1cmwoI2NsaXBQYXRoMTMpIiAvPgogICAgPHBhdGgKICAgICAgIGlkPSJwYXRoMTQiCiAgICAgICBkPSJtIDMyLjg4MjgxLDYuODA2MjEgMTcuMDA4MjcsOC4zMzM5MyIKICAgICAgIHN0eWxlPSJmaWxsOm5vbmU7c3Ryb2tlOiMzNTVjNzg7c3Ryb2tlLXdpZHRoOjAuOTU2NDI7c3Ryb2tlLWxpbmVjYXA6cm91bmQ7c3Ryb2tlLWxpbmVqb2luOnJvdW5kO3N0cm9rZS1taXRlcmxpbWl0OjEwO3N0cm9rZS1kYXNoYXJyYXk6bm9uZTtzdHJva2Utb3BhY2l0eToxIgogICAgICAgdHJhbnNmb3JtPSJtYXRyaXgoMS4zMzMzMzMzLDAsMCwtMS4zMzMzMzMzLDQuNTM0NjY2Nyw0NC40NDgpIgogICAgICAgY2xpcC1wYXRoPSJ1cmwoI2NsaXBQYXRoMTUpIiAvPgogICAgPHBhdGgKICAgICAgIGlkPSJwYXRoMTYiCiAgICAgICBkPSJtIDM3LjEzNTEsNi44MDYyMSAxNy4wMDgyNiw4LjMzMzkzIgogICAgICAgc3R5bGU9ImZpbGw6bm9uZTtzdHJva2U6IzM1NWM3ODtzdHJva2Utd2lkdGg6MC45NTY0MjtzdHJva2UtbGluZWNhcDpyb3VuZDtzdHJva2UtbGluZWpvaW46cm91bmQ7c3Ryb2tlLW1pdGVybGltaXQ6MTA7c3Ryb2tlLWRhc2hhcnJheTpub25lO3N0cm9rZS1vcGFjaXR5OjEiCiAgICAgICB0cmFuc2Zvcm09Im1hdHJpeCgxLjMzMzMzMzMsMCwwLC0xLjMzMzMzMzMsNC41MzQ2NjY3LDQ0LjQ0OCkiCiAgICAgICBjbGlwLXBhdGg9InVybCgjY2xpcFBhdGgxNykiIC8+CiAgICA8cGF0aAogICAgICAgaWQ9InBhdGgxOCIKICAgICAgIGQ9Im0gNDEuMzg3MzcsNi44MDYyMSAxNy4wMDgyOCw4LjMzMzkzIgogICAgICAgc3R5bGU9ImZpbGw6bm9uZTtzdHJva2U6IzM1NWM3ODtzdHJva2Utd2lkdGg6MC45NTY0MjtzdHJva2UtbGluZWNhcDpyb3VuZDtzdHJva2UtbGluZWpvaW46cm91bmQ7c3Ryb2tlLW1pdGVybGltaXQ6MTA7c3Ryb2tlLWRhc2hhcnJheTpub25lO3N0cm9rZS1vcGFjaXR5OjEiCiAgICAgICB0cmFuc2Zvcm09Im1hdHJpeCgxLjMzMzMzMzMsMCwwLC0xLjMzMzMzMzMsNC41MzQ2NjY3LDQ0LjQ0OCkiCiAgICAgICBjbGlwLXBhdGg9InVybCgjY2xpcFBhdGgxOSkiIC8+CiAgICA8cGF0aAogICAgICAgaWQ9InBhdGgyMCIKICAgICAgIGQ9Im0gNDUuNjM5NjYsNi44MDYyMSAxNy4wMDgyNiw4LjMzMzkzIgogICAgICAgc3R5bGU9ImZpbGw6bm9uZTtzdHJva2U6IzM1NWM3ODtzdHJva2Utd2lkdGg6MC45NTY0MjtzdHJva2UtbGluZWNhcDpyb3VuZDtzdHJva2UtbGluZWpvaW46cm91bmQ7c3Ryb2tlLW1pdGVybGltaXQ6MTA7c3Ryb2tlLWRhc2hhcnJheTpub25lO3N0cm9rZS1vcGFjaXR5OjEiCiAgICAgICB0cmFuc2Zvcm09Im1hdHJpeCgxLjMzMzMzMzMsMCwwLC0xLjMzMzMzMzMsNC41MzQ2NjY3LDQ0LjQ0OCkiCiAgICAgICBjbGlwLXBhdGg9InVybCgjY2xpcFBhdGgyMSkiIC8+CiAgICA8cGF0aAogICAgICAgaWQ9InBhdGgyMiIKICAgICAgIGQ9Ik0gNDkuODkxOTQsNi44MDYyMSA2Ni45MDAyLDE1LjE0MDE0IgogICAgICAgc3R5bGU9ImZpbGw6bm9uZTtzdHJva2U6IzM1NWM3ODtzdHJva2Utd2lkdGg6MC45NTY0MjtzdHJva2UtbGluZWNhcDpyb3VuZDtzdHJva2UtbGluZWpvaW46cm91bmQ7c3Ryb2tlLW1pdGVybGltaXQ6MTA7c3Ryb2tlLWRhc2hhcnJheTpub25lO3N0cm9rZS1vcGFjaXR5OjEiCiAgICAgICB0cmFuc2Zvcm09Im1hdHJpeCgxLjMzMzMzMzMsMCwwLC0xLjMzMzMzMzMsNC41MzQ2NjY3LDQ0LjQ0OCkiCiAgICAgICBjbGlwLXBhdGg9InVybCgjY2xpcFBhdGgyMykiIC8+CiAgICA8cGF0aAogICAgICAgaWQ9InBhdGgyNCIKICAgICAgIGQ9Im0gNTQuMTQ0MjMsNi44MDYyMSAxNy4wMDgyNSw4LjMzMzkzIgogICAgICAgc3R5bGU9ImZpbGw6bm9uZTtzdHJva2U6IzM1NWM3ODtzdHJva2Utd2lkdGg6MC45NTY0MjtzdHJva2UtbGluZWNhcDpyb3VuZDtzdHJva2UtbGluZWpvaW46cm91bmQ7c3Ryb2tlLW1pdGVybGltaXQ6MTA7c3Ryb2tlLWRhc2hhcnJheTpub25lO3N0cm9rZS1vcGFjaXR5OjEiCiAgICAgICB0cmFuc2Zvcm09Im1hdHJpeCgxLjMzMzMzMzMsMCwwLC0xLjMzMzMzMzMsNC41MzQ2NjY3LDQ0LjQ0OCkiCiAgICAgICBjbGlwLXBhdGg9InVybCgjY2xpcFBhdGgyNSkiIC8+CiAgICA8cGF0aAogICAgICAgaWQ9InBhdGgyNiIKICAgICAgIGQ9Im0gNTguMzk2NTEsNi44MDYyMSAxNy4wMDgyNiw4LjMzMzkzIgogICAgICAgc3R5bGU9ImZpbGw6bm9uZTtzdHJva2U6IzM1NWM3ODtzdHJva2Utd2lkdGg6MC45NTY0MjtzdHJva2UtbGluZWNhcDpyb3VuZDtzdHJva2UtbGluZWpvaW46cm91bmQ7c3Ryb2tlLW1pdGVybGltaXQ6MTA7c3Ryb2tlLWRhc2hhcnJheTpub25lO3N0cm9rZS1vcGFjaXR5OjEiCiAgICAgICB0cmFuc2Zvcm09Im1hdHJpeCgxLjMzMzMzMzMsMCwwLC0xLjMzMzMzMzMsNC41MzQ2NjY3LDQ0LjQ0OCkiCiAgICAgICBjbGlwLXBhdGg9InVybCgjY2xpcFBhdGgyNykiIC8+CiAgICA8cGF0aAogICAgICAgaWQ9InBhdGgyOCIKICAgICAgIGQ9Ik0gNDIuODAzNTEsNy4zNjE3MiBIIDUyLjE1OCIKICAgICAgIHN0eWxlPSJmaWxsOm5vbmU7c3Ryb2tlOiMzNTVjNzg7c3Ryb2tlLXdpZHRoOjAuOTk2Mjg7c3Ryb2tlLWxpbmVjYXA6cm91bmQ7c3Ryb2tlLWxpbmVqb2luOnJvdW5kO3N0cm9rZS1taXRlcmxpbWl0OjEwO3N0cm9rZS1kYXNoYXJyYXk6bm9uZTtzdHJva2Utb3BhY2l0eToxIgogICAgICAgdHJhbnNmb3JtPSJtYXRyaXgoMS4zMzMzMzMzLDAsMCwtMS4zMzMzMzMzLDQuNTM0NjY2Nyw0NC40NDgpIiAvPgogIDwvZz4KPC9zdmc+Cg==" alt="">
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
    <strong>Property 4</strong>: Confidence is <u>invariant</u> to <u>permutations</u>, \(\boldsymbol{\pi} \rightarrow \boldsymbol{\pi}^{\text{perm}}\).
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

The above property is desirable as it offers the practical advantage of not needing to build any assumptions or parameters about different outcomes/classes into $C$, allowing $C$ to be a more easily portable and deployable function across different tasks.<d-footnote>Practitioners tend to start by assuming permutation invariant \(C\), and then only progress to more complex class-specific \(C\) should it become justified.</d-footnote>

The literature tends to *take the above properties for granted*, and so readers may not have thought much about them. Confidence scores are motivated through decision theory <d-cite key="Chow1970Optimum,Elyaniv2010Foundations,Granese2021Doctor"></d-cite>, intuition <d-cite key="Kang2025Scalable,Liu2023Gen,Xia2024Augmenting"></d-cite> and empirical performance <d-cite key="Hendrycks2017Baseline,Feng2023Towards"></d-cite>, whilst rarely explicitly discussing the above properties.<d-footnote>To best of the authors’ knowledge, Robin Hood transfers/Schur convexity have not been mentioned explicitly in the deep learning uncertainty estimation literature at all, whilst maximisation at one-hot and minimisation at uniform appear very occasionally, but are assumed/taken for granted for the most part.</d-footnote> It may seem obvious that a confidence score *should* behave as the above, but the reader may be unsure of exactly *why* they do. We will now demonstrate how the last two properties, confidence decrease under "Robin Hood" transfers and permutation invariance, induce the other two, and together are formally known as \"Schur convexity\". We also show how Schur convexity organically appears throughout many of the softmax confidence scores in the deep learning uncertainty literature.

## Schur-Convexity Gives Us These Properties

If <a class="article-reference" href="#property-robin-hood-confidence">Property 3</a> holds for one Robin Hood transfer, then it also holds for a sequence of Robin Hood transfers, with $C$ decreasing at each step.

<div class="equation-box">
$$
\begin{align}
&\text{For Robin Hood transfers }
    \boldsymbol{\pi}^{(1)} \rightarrow \boldsymbol{\pi}^{(2)}
\rightarrow \cdots \rightarrow \boldsymbol{\pi}^{(n)}, \nonumber \\
&C;(\boldsymbol{\pi}^{(1)}) > C(\boldsymbol{\pi}^{(2)})
> \cdots > C(\boldsymbol{\pi}^{(n)})
\tag{3}
\end{align}
$$
</div>

<div class="l-page">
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

The neat thing, is that given the above, the maximum and minimum end-points drop out intuitively.

- Starting from any arbitrary distribution $\boldsymbol{\pi}$ that isn't uniform, you can always construct a sequence of Robin Hood transfers, decreasing confidence, to reach the uniform distribution $\boldsymbol{u}$ by transferring mass to outcomes with below average probability such that $\pi_i<1/K\rightarrow\pi'_i=1/K$. As there are no more possible Robin Hood transfers at $\boldsymbol{u}$, it is less confident than all other $\boldsymbol{\pi}$ and therefore *minimises* confidence.

- On the other hand, you can always reach a one-hot distribution by repeatedly *reverse* Robin Hood transferring into the most probable outcome, increasing confidence. Permutation invariance means that all one-hot distributions give the same confidence. As there are no more possible reverse Robin Hood transfers at a one-hot distribution, it is more confident than all other (non-one-hot) $\boldsymbol{\pi}$ and therefore *maximises* confidence.

Thus, <a class="article-reference" href="#property-robin-hood-confidence">Properties 3</a> and <a class="article-reference" href="#property-permutation-invariance">4</a> induce <a class="article-reference" href="#property-confidence-maximum">Properties 1</a> and <a class="article-reference" href="#property-confidence-minimum">2</a>.This is visualised in the following widget.

<div class="l-page">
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

It is intuitively desirable for a confidence score $C(\boldsymbol{\pi})$ to *decrease* after a Robin Hood transfer (<a class="article-reference" href="#property-robin-hood-confidence">Property 3</a>), *i.e.* increasing equality between two classes increases uncertainty. If this is the case, it will also decrease after a sequence of such transfers. If the score is also permutation invariant (<a class="article-reference" href="#property-permutation-invariance">Property 4</a>), $C$ is *maximised* for one-hot distributions and minimised for the uniform distribution (<a class="article-reference" href="#property-confidence-maximum">Properties 1</a> and <a class="article-reference" href="#property-confidence-minimum">2</a>).

</div>

### Schur-Convexity, Formally

The above behaviour, which we've tried to introduce intuitively, can be framed formally through majorisation and Schur convexity <d-cite key="hardy1929simple,marshall2011inequalities"></d-cite>:<d-footnote>We note that the mathematical theory is well established, and if the reader wishes to understand it in more detail they should consult the referenced resources. This blog aims to present ideas to a broader audience, so we will refrain from dwelling too long on theory.</d-footnote> **a confidence score $C$ that is permutation invariant and doesn't increase after a Robin Hood transfer is *Schur convex*; if it always decreases after a transfer, it is *strictly* Schur convex.**

<div class="takeaway-box" markdown="1">
<div class="takeaway-title">Key Takeaway</div>

If a permutation invariant (<a class="article-reference" href="#property-permutation-invariance">Property 4</a>) confidence score $C(\boldsymbol{\pi})$ decreases after a Robin Hood transfer (<a class="article-reference" href="#property-robin-hood-confidence">Property 3</a>), it is ***strictly* Schur Convex**. If it doesn't increase, it is **(non-strictly) Schur convex**<d-cite key="marshall2011inequalities"></d-cite>.

</div>

The next section formally introduces Schur convexity -- if the reader is not so mathematically inclined, they are free to skip to the next section. We will refer directly to Schur convexity for the remainder of the blogpost, rather than to <a class="article-reference" href="#property-robin-hood-confidence">Properties 3</a> and <a class="article-reference" href="#property-permutation-invariance">4</a>.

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

- Discrete probability vectors $\boldsymbol{\pi}$ all sum to 1, $\sum_k \pi_k=\sum_k \pi'_k=1$, so they all satisfy the first criterion for majorisation.

- If $\boldsymbol{\pi}^{(1)} \rightarrow \boldsymbol{\pi}^{(2)}$ via a single Robin Hood transfer, then the sorted cumulative sum of $\boldsymbol{\pi}^{(1)}$ will exceed $\boldsymbol{\pi}^{(2)}$ starting at the donor's original rank in $\boldsymbol{\pi}^{(1)}$.<d-footnote>Or potentially after the donor’s rank in the case of tied probabilities with the donor.</d-footnote> As probability mass was transferred to a lower-ranked outcome, the cumulative sum of $\boldsymbol{\pi}^{(2)}$ will never be able to exceed that of $\boldsymbol{\pi}^{(1)}$, only catch up to it, so $\boldsymbol{\pi}^{(1)}\succ\boldsymbol{\pi}^{(2)}$.

- Consequently, if $\boldsymbol{\pi}^{(1)} \rightarrow,\dots,\rightarrow \boldsymbol{\pi}^{(n)}$ via a sequence of Robin Hood transfers, each distribution will majorise all subsequent distributions, $\boldsymbol{\pi}^{(i)}\succ\boldsymbol{\pi}^{(k)}$ for all $k>i$. (This is visualised in the next widget.)

- So if $\boldsymbol{\pi}^{(n)}$ can be produced from $\boldsymbol{\pi}^{(1)}$ through a sequence of Robin Hood transfers, $\boldsymbol{\pi}^{(1)}\succ\boldsymbol{\pi}^{(n)}$.

- In fact, $\boldsymbol{x}\succ\boldsymbol{y}\quad\Longleftrightarrow\quad
  \boldsymbol{x}\xrightarrow[\text{(+ permutation)}]{\text{Robin Hood transfers}}\boldsymbol{y}$. Going the other direction, you can show that if $\boldsymbol{x}\succ\boldsymbol{y}$ there always exists a sequence of Robin Hood transfers (+ possibly a permutation) to get from $\boldsymbol{x}$ to $\boldsymbol{y}$.<d-footnote>If \(\boldsymbol{x}\succ\boldsymbol{y}\) Robin Hood transfers can always get you to a permutation of \(\boldsymbol{y}\), but you may need a permutation to reach \(\boldsymbol y\), <em>e.g.</em> \([0.6,0.2,0]\rightarrow[0.4,0.4,0]\rightarrow[0.4,0,0.4]\). Eq. \ref{eq:maj} means permutations of the same vector majorise each other, so technically we include the empty sequence of transfers.</d-footnote> <d-cite key="marshall2011inequalities"></d-cite>.

<div class="takeaway-box" markdown="1">
<div class="takeaway-title">Schur Convexity</div>

A function $f:\mathbb{R}^K\rightarrow\mathbb{R}$ is **Schur convex** if

<div class="equation-box">
$$
f(\boldsymbol{x}) \geq f(\boldsymbol{y}) \text{ when } \boldsymbol{x}\succ\boldsymbol{y}.
\tag{6}\label{eq:schur-convex}
$$
</div>

The above implies $f$ is necessarily permutation invariant. Permutations of the same vector majorise each other (Eq. \ref{eq:maj}), $\boldsymbol{x}\succ \boldsymbol{x}^\text{perm},\boldsymbol{x}\prec \boldsymbol{x}^\text{perm}$; thus for Eq. \ref{eq:schur-convex} to hold for permutations of the same vector $f$ needs to be permutation invariant, $f(\boldsymbol{x})=f(\boldsymbol{x}^\text{perm})$.

$f$ is **strictly Schur convex** if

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

As implies $\boldsymbol{\pi}\succ\boldsymbol{\pi}'$ implies there is a sequence of Robin Hood transfers (+possibly a permutation) from $\boldsymbol{\pi}\rightarrow\boldsymbol{\pi}'$, **the above *strict* definition of Schur convexity corresponds to our <a class="article-reference" href="#property-robin-hood-confidence">Properties 3</a> + <a class="article-reference" href="#property-permutation-invariance">4</a>.** <a class="article-reference" href="#property-robin-hood-confidence">Property 3</a> means that confidence must decrease going $\boldsymbol{\pi}\rightarrow\boldsymbol{\pi}'$, whilst <a class="article-reference" href="#property-permutation-invariance">Property 4</a> means confidence is unchanged by the permutation. The non-strict version permits confidence to stay the same under a Robin Hood transfer, but not increase. An example of a non-strict Schur-convex score would be the maximum of the softmax $C=\max_k \pi_k$ (MSP), where transfers between non-max outcomes do not change the score.

The following widget visualises how sequences of Robin Hood transfers relate to majorisation and Schur convexity.

<div class="l-page">
  <iframe
    src="{{ 'assets/html/2027-04-30-uncertainty-schur-convexity/cumulative-sums-schur-convexity.html' | relative_url }}"
    title="Cumulative-sums-schur-convexity"
    loading="lazy"
    style="width: 100%; height: 575px; border: 0;"
  ></iframe>
</div>
<div class="caption">Compare the sorted cumulative sums to see how Robin Hood transfers
relate to majorisation (Eq. \ref{eq:maj}) and Schur
convexity (Eq. \ref{eq:schur-convex}).</div>

In this blogpost, we chose to start with Robin Hood transfers conceptually as they more intuitively connect with confidence score behaviour compared to the formal definitions of majorisation and Schur convexity. In the remainder of the blog we will refer to <a class="article-reference" href="#property-robin-hood-confidence">Properties 3</a> + <a class="article-reference" href="#property-permutation-invariance">4</a> as Schur convexity;<d-footnote>Subject to the caveats regarding permutation invariance in <a class="article-reference" href="#a-few-mathematical-details">A Few Mathematical Details</a>.</d-footnote> however, we want to emphasise the underlying *intuition* -- Robin Hood transfers that decrease inequality also decrease confidence/increase uncertainty.<d-footnote>In fact, the Schur–Ostrowski criterion for Schur convexity tests precisely this for infinitesimal transfers <d-cite key="marshall2011inequalities"></d-cite>.</d-footnote>

Finally, we note that strict vs non-strict Schur convexity impacts the *uniqueness* of the maximum and minimum values from <a class="article-reference" href="#property-confidence-maximum">Properties 1</a> and <a class="article-reference" href="#property-confidence-minimum">2</a> <d-cite key="marshall2011inequalities"></d-cite>:

<table>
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
style="text-align: left;"><em>unique</em><d-footnote>Strictness may not hold at the boundary of the simplex even if it holds everywhere else; see the discussion in <a class="article-reference" href="#a-few-mathematical-details">A Few Mathematical Details</a>.</d-footnote>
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

We have built our intuition starting from the simple notion of a confidence score decreasing after a Robin Hood transfer; this introduces a few small theoretical wrinkles which we iron out here. If the reader is happy with the intuitions already presented they can skip this section.

#### Schur Convexity Implies Permutation Invariance

Consider Eqs. \ref{eq:maj} and \ref{eq:schur-convex}. If $\boldsymbol{x}$ and $\boldsymbol{y}$ are permutations/re-orderings of each other, then $\boldsymbol{x} \succ \boldsymbol{y}$ and $\boldsymbol{y} \succ \boldsymbol{x}$. If $f$ is Schur convex, then it follows that $f(\boldsymbol{x}) \geq f(\boldsymbol{y})$ and $f(\boldsymbol{x}) \leq f(\boldsymbol{y})$, therefore $f(\boldsymbol{x}) = f(\boldsymbol{y})$, *i.e.* $f$ is permutation invariant. Eq. \ref{eq:strict-invariant} makes this explicit for strict Schur convexity.

#### Continuously Varying Confidence Scores and Permutation Invariance

An interesting results, is that if $C$ varies *continuously* with $\boldsymbol{\pi}$, if it does not increase after a Robin Hood transfer, it is necessarily permutation invariance, *i.e.* our desired Robin Hood behaviour actually induces permutation invariance as a property, rather than it needing to be specified explicitly.

Recall that we started by showing that if confidence decreases (or stays the same) under a single Robin Hood transfer, the same holds for a series of Robin Hood transfers, $C(\boldsymbol{\pi}^{(1)})>C(\boldsymbol{\pi}^{(n)})$ or $C(\boldsymbol{\pi}^{(1)})\geq C(\boldsymbol{\pi}^{(n)})$. On the other hand, Schur convexity says $C(\boldsymbol{\pi})\geq C(\boldsymbol{\pi}')$ if $\boldsymbol{\pi} \succ \boldsymbol{\pi}'$. If $\boldsymbol{\pi}$ majorises $\boldsymbol{\pi}'$, $\boldsymbol{\pi}'$ can be obtain from $\boldsymbol{\pi}$ via a series of Robin Hood transfers *possibly followed by a permutation*. As discussed above, Schur convexity implies for permutations of the same vector $C(\boldsymbol{\pi})= C(\boldsymbol{\pi}^{\text{perm}})$. Thus, a Schur convex score can be defined as a score that decreases (strict) or doesn't increase (non-strict) after a series of Robin Hood transfers *and is also permutation invariant*. Our earlier argument specifies behaviour under Robin Hood transfers, but ignores permutation.

For *continuous* confidence scores, $C$ not increasing under Robin Hood transfers *implies* permutation invariance, closing the gap. If every Robin Hood transfer satisfies $C(\boldsymbol{\pi})\geq C(\boldsymbol{\pi}'(\delta))$ (strict or non-strict) and $0<\delta<\pi_i-\pi_j$, as $\delta\to\pi_i-\pi_j$, we approach a permutation of the original distribution, $\boldsymbol{\pi}^{\text{swap}}$. By continuity, $C(\boldsymbol{\pi})\geq C(\boldsymbol{\pi}^{\text{swap}})$. Starting from $\boldsymbol{\pi}^{\text{swap}}$ and reversing the same argument then gives $C(\boldsymbol{\pi})=C(\boldsymbol{\pi}^{\text{swap}})$. Extending the argument to repeated swaps, it follows that $C$ is permutation invariant. Practically, confidence scores in the literature tend to be continuous (for example, the scores we discuss in the next section), so for continuous scores, not increasing confidence after a Robin Hood transfer implies Schur convexity.

To give a counter-example, a score with a discontinuous step such as $C=
\mathbb{1}[\boldsymbol{\pi}=\boldsymbol{e}_1]+\max_k \pi_k$, where the first component is 1 when $\boldsymbol{\pi}$ is one-hot for the first outcome and zero otherwise, will never increase after a Robin Hood transfer. However, since it is not permutation invariant it is not Schur convex. Moreover, it has a single unique maximiser at a particular one-hot distribution $\boldsymbol{e}_1$.

#### Boundary Behaviour

Strict Schur convexity may apply to the simplex interior, but not at the simplex boundary. For example, $C=\sum_k- \log\pi_k$ is strictly Schur convex if we exclude $\boldsymbol{\pi}$ with zero probabilities, but is not strictly Schur convex if they are included as all $\boldsymbol{\pi}$ with any number of zero probabilities give $C=+\infty$. This means, for $K\geq3$, Robin Hood transfers can leave $C$ unchanged and one-hot distributions do not uniquely maximise $C$. Practitioners should be aware that for practical implementations of softmax<d-footnote><a href="https://docs.pytorch.org/docs/stable/generated/torch.softmax.html" class="uri">https://docs.pytorch.org/docs/stable/generated/torch.softmax.html</a></d-footnote>, zero probabilities arise either from $-\infty$ logits (*e.g.* from explicit masking) or numerical underflow, and so confidence scores may behave differently when these circumstances arise.

</div>
</details>

## Wait, They Were Schur-Convex All Along?

{% include figure.liquid path="assets/img/2027-04-30-uncertainty-schur-convexity/schur-convexity-meme-compressed.jpg" class="img-fluid" %}
<div class="caption">A meme</div>

Next, we'll discuss how many existing confidence scores used in the literature are in fact Schur convex, and so have the desirable properties discussed in this blogpost. The following table lists a number of examples:

<table>
<thead>
<tr>
<th style="text-align: left;">Name</th>
<th style="text-align: center;">\(C(\boldsymbol{\pi})\)</th>
<th style="text-align: center;">Schur-convexity</th>
</tr>
</thead>
<tbody>
<tr>
<td style="text-align: left;">Maximum Softmax Probability (MSP)
<d-cite key="Geifman2017Selective,Hendrycks2017Baseline,Chow1970Optimum"></d-cite></td>
<td style="text-align: center;">\(\displaystyle \max_k \pi_k\)</td>
<td style="text-align: center;">Non-strict</td>
</tr>
<tr>
<td style="text-align: left;">Negative Gini
<d-cite key="Gini1912Variabilita,Cattelan2024How,Gomes2024Datadriven"></d-cite>,<d-footnote>Interestingly, this score dates back to the same work that laid the foundations for the Gini coefficient, which is widely used to quantify income inequality – a more direct link to our Robin Hood analogy. In fact, there exists an economics analogue to Schur convexity, the Pigou–Dalton transfer principle, which says that a measure of inequality should decrease if wealth is transferred from a richer individual to a poorer one.</d-footnote>
DOCTOR \(D_\alpha\) <d-cite key="Granese2021Doctor"></d-cite></td>
<td
style="text-align: center;">\(\displaystyle \sum\nolimits_k \pi_k^2 - 1\)</td>
<td style="text-align: center;">Strict</td>
</tr>
<tr>
<td style="text-align: left;">Negative Shannon Entropy
<d-cite key="Shannon1948Mathematical,Malinin2021Uncertainty,Xia2024Augmenting"></d-cite></td>
<td
style="text-align: center;">\(\displaystyle \sum\nolimits_k \pi_k \log \pi_k\)</td>
<td style="text-align: center;">Strict</td>
</tr>
<tr>
<td style="text-align: left;">Negative Rényi Entropy
<d-cite key="Renyi1961Measures,Darrin2023Rainproof,Gomes2024Datadriven"></d-cite></td>
<td style="text-align: center;">\(\displaystyle \frac{1}{\alpha-1}
    \log \sum\nolimits_k \pi_k^\alpha\)<d-footnote>\(0&lt;\alpha&lt;\infty\) and \(\alpha\ne1\); the limit \(\alpha\to1\) is negative Shannon entropy.</d-footnote></td>
<td
style="text-align: center;">Strict<d-footnote>The limiting scores at \(\alpha=0\) and \(\alpha\to\infty\) are not strictly Schur convex.</d-footnote></td>
</tr>
<tr>
<td style="text-align: left;">Self-Certainty
<d-cite key="Kang2025Scalable"></d-cite></td>
<td
style="text-align: center;">\(\displaystyle -\frac{1}{K}\sum\nolimits_k \log(K\pi_k)\)</td>
<td
style="text-align: center;">Strict<d-footnote>Strict on simplex interior, see <a class="article-reference" href="#a-few-mathematical-details">A Few Mathematical Details</a>.</d-footnote></td>
</tr>
<tr>
<td style="text-align: left;">Negative Generalised Entropy (GEN,
untruncated) <d-cite key="Liu2023Gen"></d-cite></td>
<td
style="text-align: center;">\(\displaystyle -\sum\nolimits_k [\pi_k(1-\pi_k)]^\gamma\)<d-footnote>\(0&lt;\gamma&lt;1\)</d-footnote></td>
<td style="text-align: center;">Strict</td>
</tr>
<tr>
<td style="text-align: left;">GradNorm (softmax component)
<d-cite key="Huang2021Importance"></d-cite></td>
<td
style="text-align: center;">\(\displaystyle \sum\nolimits_k \left|\pi_k-\tfrac{1}{K}\right|\)</td>
<td style="text-align: center;">Non-strict</td>
</tr>
</tbody>
</table>

Some of these are established and widespread confidence scores in the literature, *e.g.* MSP, Shannon Entropy, whilst others are recently proposed and widely cited, *e.g.* GradNorm, Self-Certainty.

What's interesting is that in the above deep learning references, not a single one explicitly discusses Schur convexity. It seems like Schur-convexity has been organically selected for by researchers, without them necessarily understanding that it *fundamentally* determines some important properties of the scores that they propose.

Many confidence scores inherit Schur convexity via the following result: any (non-decreasing monotone transform of a) permutation-invariant convex function is Schur-convex <d-cite key="marshall2011inequalities"></d-cite>. A straightforward example is a confidence score of the form,

<div class="equation-box">
$$
C(\boldsymbol{\pi})=h\left(\sum_k f(\pi_k) \right)
\tag{9}\label{eq:convex-sum}
$$
</div>

where $f$ is convex and $h$ is non-decreasing monotone -- you can see that many of the listed scores in the above table follow this form.

The established theoretical and practical frameworks that researchers derive confidence scores from often contain the properties of permutation invariance and convexity, naturally giving rise to Schur convexity. Classes/outcomes are often treated symmetrically as a practical default giving scores permutation invariance -- this means scores don't require class-specific knowledge, improving portability across tasks and ease of deployment.<d-footnote>It’s often easiest to assume permutation invariance, especially when there are many classes <em>e.g.</em> LLM vocabularies. You just need to deploy a fixed function, rather than one that may need parameters to be set for each different class, where said parameters may vary depending on the specific task and data distribution.</d-footnote> Convexity arises in Bayesian decision theory <d-cite key="Chow1970Optimum"></d-cite> and Proper Scoring Rules <d-cite key="Dawid2014Theory,Kotelevskii2025From"></d-cite><d-footnote>Both MSP <d-cite key="Chow1970Optimum"></d-cite> and the negative generalised entropies associated with proper scoring rules <d-cite key="Dawid2014Theory"></d-cite> arise from maximising an expected utility under distribution \(\boldsymbol{\pi}\). Since the expected utility of a given decision is a linear function of the outcome probabilities, its maximum over all possible decisions is convex in \(\boldsymbol{\pi}\).</d-footnote> through which many of the above scores can be characterised.<d-footnote>We won’t dwell on proper scoring rules here, however, it may interest the reader that many confidence scores in the literature can be cast as negative generalised entropies within this theoretical framework <d-cite key="Dawid2014Theory"></d-cite>.</d-footnote> (The negatives of) most familiar entropies from information theory, where researchers often derive confidence scores, are of the form in Equation \ref{eq:convex-sum} <d-cite key="Salicru1993Asymptotic,Americo2022Channel"></d-cite>.

Researchers also like to explicitly construct scores as divergences from the uniform distribution (*e.g.* Gradnorm <d-cite key="Huang2021Importance"></d-cite>, GEN <d-cite key="Liu2023Gen"></d-cite> and Self-Certainty <d-cite key="Kang2025Scalable"></d-cite>), seeking to minimise confidence at the uniform and maximise it at one-hot distributions (<a class="article-reference" href="#property-confidence-maximum">Properties 1</a> and <a class="article-reference" href="#property-confidence-minimum">2</a>). Interestingly, the three listed examples all end up satisfying the notion of Schur convexity as well.

## We Still Need Empirical Comparison

Although Schur convexity gives a confidence score a number of desirable properties, it only constrains ranking behaviour between softmax distributions that majorise each other -- for other confidence comparisons it is completely permissive. This is illustrated in the following widget, where we use a score parameterised by power $\alpha$ to demonstrate how ranking behaviour can vary whilst Schur convexity is maintained.<d-footnote>Incidentally, we remark that this power score is able to encompass the ranking behaviour of a large range of existing confidence scores, as indicated on the widget. It is a monotone transform of Rényi Entropy <d-cite key="Renyi1961Measures"></d-cite> with different limiting behaviour at discontinuities.</d-footnote> Cycling through the modes, note that as $\alpha$ varies:

1.  The confidence rankings of different $\boldsymbol{\pi}$ vary wildly, shown by changing confidence isocontours.

2.  The relative ranking of $\boldsymbol{\pi}$ that majorise each other stays fixed due to Schur convexity.

3.  The relative ranking of $\boldsymbol{\pi}$ that do not majorise each other can change freely.

<div class="l-page">
  <iframe
    src="{{ 'assets/html/2027-04-30-uncertainty-schur-convexity/simplex-confidence.html' | relative_url }}"
    title="Simplex Confidence"
    loading="lazy"
    style="width: 100%; height: 1200px; border: 0;"
  ></iframe>
</div>
<div class="caption">Vary <span class="math inline">\(\alpha\)</span> to see how
confidence isocontours and ranking behaviour change whilst the score
remains Schur convex.</div>

In selective prediction, we are often interested in discriminating between two data populations (on the simplex), *e.g.* correct predictions and misclassifications. How well a score performs at this depends on *both* the global ranking behaviour (isocontours in the above widget) *and* the distribution of these populations on the simplex. Thus, for developing effective confidence scores for selective prediction, Schur convexity is not sufficient -- it simply provides some desirable properties. We still need *experimental evaluation* to determine which score has the best ranking behaviour for a given task.

We illustrate this with another widget, with the scores compared remaining Schur convex:

- On the left, high $\alpha$ best selects between positive and negative populations.

- On the right, low $\alpha$ best selects.

<div class="l-page">
  <iframe
    src="{{ 'assets/html/2027-04-30-uncertainty-schur-convexity/ranking.html' | relative_url }}"
    title="Ranking"
    loading="lazy"
    style="width: 100%; height: 500px; border: 0;"
  ></iframe>
</div>
<div class="caption">Confidence scores’ ability to select between positive and negative
samples depends on their global ranking behaviour as well as the
distribution of the positive and negative populations.</div>

<div class="takeaway-box" markdown="1">
<div class="takeaway-title">Key Takeaway</div>

Although Schur convexity gives a confidence score desirable properties, it is permissive of varying global ranking behaviour. To determine ranking performance, we still need empirical evaluations on task-specific distributions over softmax outputs.

</div>

## Additional Thoughts

### Sequences of Probabilities

In the age of large language models, uncertainty scores over *sequences* of softmax outputs are becoming increasingly pertinent. It turns out we can also define a sequence-wise notion of Schur convexity, based on row-wise majorisation <d-cite key="marshall2011inequalities"></d-cite>:

<div class="takeaway-box" markdown="1">
<div class="takeaway-title">Sequence Schur Convexity</div>

For two sequences of probability vectors of length $T$, $\boldsymbol{\Pi}=(\boldsymbol{\pi}^{(1)},\ldots,\boldsymbol{\pi}^{(T)})$ and $\boldsymbol{Q}=(\boldsymbol{q}^{(1)},\ldots,\boldsymbol{q}^{(T)})$, a sequence confidence score $C_{\mathrm{seq}}$ is **sequence Schur convex** if

<div class="equation-box">
$$
C_{\mathrm{seq}}(\boldsymbol{\Pi})\geq C_{\mathrm{seq}}(\boldsymbol{Q})
        \text{ when }
        \boldsymbol{\pi}^{(t)} \succ \boldsymbol{q}^{(t)}
        \text{ for all } t=1,\dots,T,
\tag{10}
$$
</div>

*i.e.* $\boldsymbol{\Pi}$ majorises $\boldsymbol{Q}$ at all sequence positions. Intuitively, a set of (sequences of) Robin Hood transfer(s) across any positions in the sequence should reduce confidence.

</div>

One can straightforwardly construct a sequence Schur convex score by aggregating a position-wise score over a sequence,

<div class="equation-box">
$$
C_{\mathrm{seq}}(\boldsymbol{\Pi}) =
    A\left(C(\boldsymbol{\pi}^{(1)}),\ldots,
    C(\boldsymbol{\pi}^{(T)})\right),
\tag{11}
$$
</div>

as long as the aggregation function $A$ is monotonically non-decreasing in each of its arguments, *e.g.* sum, mean, max, product (if $C\geq 0$). Indeed many existing sequence confidence scores proposed in the literature achieve sequence Schur convexity by doing this, such as negative mean token entropy <d-cite key="Vashurin2025Benchmarking"></d-cite>, negative mean Rényi entropy <d-cite key="Darrin2023Rainproof"></d-cite>, and self-certainty <d-cite key="Kang2025Scalable"></d-cite> (without mentioning Schur convexity).

### Not All Confidence Scores Are Schur Convex

Confidence score designers are free to forgo Schur convexity as a property (Robin Hood transfers mustn't increase confidence + permutation invariance) and there are some examples of this in the literature. Generative perplexity <d-cite key="Vashurin2025Benchmarking"></d-cite> evaluates on the generated tokens, so a Robin Hood transfer into a generated token's probability can increase confidence even if the softmax becomes more equal. The margin between the top 2 probabilities in $\boldsymbol{\pi}$ <d-cite key="Cattelan2024How"></d-cite>, keeps the maximum and minimum at one hot and uniform, however, a Robin Hood transfer out of the 2nd largest probability will increase confidence. Scores that treat specific classes/outcomes differently <d-cite key="Gomes2024Datadriven"></d-cite> are inherently not permutation invariant, and so are not Schur convex. However, they are more complex to implement and deploy, and so are generally adopted only if the additional complexity can be justified. Finally, softmax-truncated versions of Schur-convex scores, where only the top-$k$ probabilities are kept, may not retain Schur convexity, *e.g.* in GEN <d-cite key="Liu2023Gen"></d-cite>. Ultimately, ranking performance is the downstream goal -- Schur convexity provides *desirable* properties, but they are not *essential* or necessarily *optimal*.

## Concluding Remarks

In this blogpost we introduce the reader to Schur convexity in the context of confidence scores in deep learning. We motivate it from the perspective of *confidence decreasing after a Robin Hood transfer* and demonstrate how it induces maximum confidence at one-hot distributions and minimum confidence at the uniform distribution. We then discuss Schur convexity's quiet prevalence in the deep learning confidence score literature, and remark that empirical comparison of scores is still essential as Schur convexity still permits a wide range of confidence ranking behaviour.

<script>
(() => {
  const reveal = () => {
    if (location.hash !== '#a-few-mathematical-details') return;
    const details = document.getElementById('a-few-mathematical-details')?.closest('details');
    if (!details) return;
    details.open = true;
    details.scrollIntoView({block: 'start'});
  };
  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const link = event.composedPath().find(node => node.matches?.('a.article-reference[href="#a-few-mathematical-details"]'));
    if (!link) return;
    event.preventDefault();
    history.pushState(null, '', link.hash);
    reveal();
  });
  window.addEventListener('hashchange', reveal);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', reveal);
  else reveal();
})();
</script>
