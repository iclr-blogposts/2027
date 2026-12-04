---
layout: distill
title: "Can a 3D Virtual Try-On Reproduce the Change in T-Shirt Hem Position Across Sizes?"
description: >-
  This one-person feasibility study compared a fixed-pose 3D try-on with worn photographs of measured L and XL T-shirt samples. The front photos left the direction of hem movement unresolved. In the back view, the rendered hem rose from L to XL while the photographed hem fell.
date: 2027-04-30
future: true
htmlwidgets: true
authors:
  - name: Anonymous
bibliography: 2027-04-30-size-aware-virtual-fitting.bib
toc:
  - name: "Summary"
  - name: "1. Why Fit Is Hard to Judge Online"
  - name: "2. How Virtual Try-On Systems Use Size"
  - name: "3. What Data Would Let Us Test Fit?"
  - name: "4. From Body Photos to a T-Shirt Preview"
  - name: "5. Where the Preview and the Real Shirt Diverged"
  - name: "6. What Would Make the Next Preview More Trustworthy?"
  - name: "Evidence appendix"
  - name: "References"
---

<p>A one-person feasibility study of size-aware T-shirt previews and how to evaluate them.</p>

## Summary {#summary}

<p>The hem is the bottom edge of the T-shirt. The center hem is the midpoint of that edge in the front or the back view. We carried out a one-person feasibility study using a fixed-pose 3D preview, measured factory samples, and worn-photo comparisons for the samples labeled L and XL. Their shared cut and fabric were unverified. The photo comparisons showed that the rendered hems appeared lower than the hems in the worn photos. From L to XL, the front photos left the direction of hem movement unresolved. In the back view, the rendered hem rose while the photographed hem fell.</p>

<figure id="figure-1"><img alt="Signed center-hem shift from L to XL. The front photo range crosses zero. The back photo range is negative while the rendered shift is positive." class="img-fluid" src="{{ '/assets/img/2027-04-30-size-aware-virtual-fitting/figure-1-hem-change.png' | relative_url }}" style="max-width:100%;height:auto;"/><figcaption style="color:var(--global-text-color)"><strong>Figure 1.</strong> <strong>Does the center hem rise or fall from L to XL?</strong> The blue dots show the rendered change from L to XL. The horizontal bars show the range obtained by repeatedly marking the center hem on the original worn photographs. The preview placed the XL hem 1.4 percentage points of projected body height higher in both views. The front-photo range (−0.6 to +1.6 points) includes both a rise and a fall. In the back photos, the XL hem sat lower throughout the measured range (−2.7 to −0.4 points).</figcaption></figure>

## 1. Why Fit Is Hard to Judge Online {#why-fit-is-hard-to-judge-online}

<p>We shop with an occasion in mind. When a garment fits differently from what we expected, we can return it, but the occasion may already have passed.</p>

<p>We wanted to understand if this is a common problem. We received 52 responses to a survey about online sizing and fit. The survey gave us insight into how shoppers choose sizes online. Of the 52 respondents, 43 used size charts. Thirty-one respondents said they would find it helpful to compare different sizes on themselves.</p>

<p>Sizing matters to retailers as well. In 2023, Zalando reported 10% fewer size-related returns [<a href="#ref-1">1</a>] for items with size advice than for similar items without it. Each avoided return is one fewer item to ship back, inspect, and sort before resale. Zalando’s annual report identifies lower costs as a benefit of fewer returns [<a href="#ref-11">11</a>]. For this study, the first question was whether a preview could show a believable difference between sizes in the first place.</p>

<figure id="figure-2"><img alt="Shopping survey responses and Zalando’s published comparison of size-related returns." class="img-fluid" src="{{ '/assets/img/2027-04-30-size-aware-virtual-fitting/figure-2-survey-and-zalando.png' | relative_url }}" style="max-width:100%;height:auto;"/><figcaption style="color:var(--global-text-color)"><strong>Figure 2.</strong> Shopping survey responses from 52 respondents. The Zalando inset reports a separate retailer comparison of size-related returns for items with size advice and similar items without it [<a href="#ref-1">1</a>].</figcaption></figure>

## 2. How Virtual Try-On Systems Use Size {#how-virtual-try-on-systems-use-size}

<p>The first thing we had to pin down was what a system means by size. A size label, the shopper’s measurements, and the dimensions of the finished garment are different inputs. The size chart highlights this issue even further. The size charts mention a range for each size. This range can describe either the finished garment dimensions or the body measurements recommended for that size. A chart of recommended body measurements and a chart of finished garment dimensions give a try-on system different information.</p>

<figure id="figure-3"><img alt="Comparison of virtual try-on systems by measurement inputs, size control, geometry and hem evaluation." class="img-fluid" src="{{ '/assets/img/2027-04-30-size-aware-virtual-fitting/figure-3-system-comparison.png' | relative_url }}" style="max-width:100%;height:auto;"/><figcaption style="color:var(--global-text-color)"><strong>Figure 3.</strong> Selected virtual try-on systems compared by measurement inputs, size control, 3D garment geometry, and hem evaluation [<a href="#ref-2">2</a>–<a href="#ref-6">6</a>]. This study measured the direction and magnitude of center-hem movement in front and back views. A checkmark indicates a documented feature or evaluation step.</figcaption></figure>

<p>Yamashita et al [<a href="#ref-4">4</a>] use physical garment measurements to generate a target-size-try-on and evaluate changes around the torso hem and sleeves against worn images. Our example follows the centre hem in two views to show why absolute position and direction of change are separate questions: the preview placed the hem too low in all four comparisons, yet only the back photos clearly showed it moving in the opposite direction from L to XL.</p>

## 3. What Data Would Let Us Test Fit? {#what-data-would-let-us-test-fit}

<p>The long-term idea is to use retailer information to produce a T-shirt preview. In this single-person study, we used measured samples for all garments. The size chart and fabric composition details help understand the garment. The body profile describes the wearer, and photos of the garment on that person show how it fit. When we compare photos of a person wearing two garment sizes, we can see differences in the sleeves, shoulders, chest, and hem length. This can help shoppers make a better-informed purchase online.</p>

<p>The existing datasets covered different parts of that record. SIZER captures real people wearing garments in multiple sizes, FIT pairs body and garment measurements with synthetic examples. Dress Code offers paired apparel and worn imagery for appearance comparisons. GarmentCodeData contributes parametric patterns and synthetic garment geometry, while an anthropometric source such as INDIAsize informs the body-measurement side. Each dataset can be useful for a particular task. Our first question for each source was which parts of the paired-size record it could supply.</p>

<p>We designed a schema linking a person, body evidence, garment identity, size, geometry, and images of the garment being worn. To decide what information was worth collecting at scale, we wanted to see where a small prototype would succeed and where its evidence would run out. This led us to pursue a one-person feasibility study.</p>

<figure id="figure-4"><img alt="Comparison of data sources by body and garment measurements and worn-photo evidence." class="img-fluid" src="{{ '/assets/img/2027-04-30-size-aware-virtual-fitting/figure-4-dataset-comparison.png' | relative_url }}" style="max-width:100%;height:auto;"/><figcaption style="color:var(--global-text-color)"><strong>Figure 4.</strong> Evidence available for comparing hem position across sizes [<a href="#ref-4">4</a>–<a href="#ref-9">9</a>]. FIT provides dimensions derived from body models and garment patterns, and SIZER provides real scans across sizes. This study paired measured factory T-shirts with front and back photographs of one wearer in L and XL. The samples’ shared cut and fabric remained unverified.</figcaption></figure>

## 4. From Body Photos to a T-Shirt Preview {#from-body-photos-to-a-t-shirt-preview}

<p>We used T-pose photographs and measured body dimensions to fit an approximate SMPL-X avatar [<a href="#ref-10">10</a>]. For each T-shirt sample, we built a rest mesh from its measured dimensions, then adjusted it around the avatar to create a display shell. The front, side, and back renders share a fixed display pose.</p>

<div id="eq-1" style="display:grid;grid-template-columns:2.5rem minmax(0,1fr) 2.5rem;align-items:center;margin:1rem 0 1.25rem;"><div style="grid-column:2;min-width:0;text-align:center;overflow-x:auto;"><math display="block" xmlns="http://www.w3.org/1998/Math/MathML"><semantics><mrow><msub><mi>I</mi><mrow><mi>s</mi><mo>,</mo><mi>v</mi></mrow></msub><mo>=</mo><msub><mrow><mi mathvariant="normal">Render</mi><mo>⁡</mo></mrow><mi>v</mi></msub><mspace width="-0.167em"></mspace><mo form="prefix" maxsize="120%" minsize="120%" stretchy="true">(</mo><mi>B</mi><mo>,</mo><mrow><mi mathvariant="normal">Clearance</mi><mo>⁡</mo></mrow><mo form="prefix" stretchy="false">(</mo><mi>B</mi><mo>,</mo><msub><mi>G</mi><mi>s</mi></msub><mo form="postfix" stretchy="false">)</mo><mo form="postfix" maxsize="120%" minsize="120%" stretchy="true">)</mo></mrow><annotation encoding="application/x-tex">
I_{s,v}=\operatorname{Render}_{v}\!\bigl(B,\operatorname{Clearance}(B,G_s)\bigr)
</annotation></semantics></math></div><a aria-label="Equation 1" href="#eq-1" style="grid-column:3;text-align:right;">(1)</a></div>

<p><em>B</em> is the avatar, <em>G</em><sub>s</sub> is the garment rest mesh for sample <em>s</em>, and <em>I</em><sub>s,v</sub> is the preview in view <em>v</em>. Clearance produces a display shell using bounded geometric offsets around the body. The intended cloth-simulation stage is described in the evidence appendix.</p>

<p><strong>Building the body the shirt would sit on</strong></p>

<p>The early A-pose reconstruction estimated the outer shape from the photo silhouettes. Clothes and arm occlusion affected this estimate. We used T-pose photographs for alignment and measured body dimensions to constrain the avatar.</p>

<div id="eq-2" style="display:grid;grid-template-columns:2.5rem minmax(0,1fr) 2.5rem;align-items:center;margin:1rem 0 1.25rem;"><div style="grid-column:2;min-width:0;text-align:center;overflow-x:auto;"><math display="block" xmlns="http://www.w3.org/1998/Math/MathML"><semantics><mrow><msub><mi>r</mi><mi>k</mi></msub><mo>=</mo><msubsup><mi>m</mi><mi>k</mi><mrow><mi mathvariant="normal">a</mi><mi mathvariant="normal">v</mi><mi mathvariant="normal">a</mi><mi mathvariant="normal">t</mi><mi mathvariant="normal">a</mi><mi mathvariant="normal">r</mi></mrow></msubsup><mo>−</mo><msubsup><mi>m</mi><mi>k</mi><mrow><mi mathvariant="normal">m</mi><mi mathvariant="normal">e</mi><mi mathvariant="normal">a</mi><mi mathvariant="normal">s</mi><mi mathvariant="normal">u</mi><mi mathvariant="normal">r</mi><mi mathvariant="normal">e</mi><mi mathvariant="normal">d</mi></mrow></msubsup></mrow><annotation encoding="application/x-tex">
r_k=m_k^{\mathrm{avatar}}-m_k^{\mathrm{measured}}
</annotation></semantics></math></div><a aria-label="Equation 2" href="#eq-2" style="grid-column:3;text-align:right;">(2)</a></div>

<p>For circumference <em>k</em>, <em>r</em> records signed agreement with the body dimension used for fitting. After fitting, the chest and waist residuals were −0.02 cm and +0.02 cm, respectively.</p>

<figure id="figure-5"><img alt="A-pose silhouette capture, T-pose avatar alignment and evidence supplied by the worn-shirt photographs." class="img-fluid" src="{{ '/assets/img/2027-04-30-size-aware-virtual-fitting/figure-5-pose-evidence.png' | relative_url }}" style="max-width:100%;height:auto;"/><figcaption style="color:var(--global-text-color)"><strong>Figure 5.</strong> The early A-pose reconstruction exposed ambiguity near the chest. Front and back T-pose guides informed avatar alignment, and the side view supported visual inspection. In the worn-shirt comparison, front and back photographs supported center-hem measurements, while side views were assessed qualitatively.</figcaption></figure>

<p><strong>Giving each size its own garment geometry</strong></p>

<p>To build the garment geometry, we used factory measurements for three T-shirt samples labeled M, L, and XL. The torso was built from elliptical sections joined to the sleeves and neckline. We modeled the flat torso width as half the perimeter of its corresponding cross-section and the front length as the vertical shoulder-to-hem span.</p>

<p>The XL sample was <strong>2.29 cm wider at the hem</strong> and <strong>2.67 cm shorter in front</strong> than the L sample (Figure 6). The model uses the measured front length to set the height of the entire hem, so the front and back start level. Near the hem, the clearance adjustment moves the shirt outward around the body while preserving its height. The XL sample’s shorter length therefore raises the rendered hem in both views. Because the two dimensions changed in opposite directions, we used each sample’s measured width and length to build its geometry. Holding the avatar and the display pose fixed let us see the effect of changing the garment inputs. The samples’ shared cut and fabric remained unverified.</p>

<p><strong>Checking the garment dimensions</strong></p>

<p>We checked the chest, waist, and hem widths, front length, shoulder width, and sleeve length of each rest mesh against the measured inputs. All 18 checks across the three sizes met the 0.5 cm tolerance.</p>

<div id="eq-3" style="display:grid;grid-template-columns:2.5rem minmax(0,1fr) 2.5rem;align-items:center;margin:1rem 0 1.25rem;"><div style="grid-column:2;min-width:0;text-align:center;overflow-x:auto;"><math display="block" xmlns="http://www.w3.org/1998/Math/MathML"><semantics><mtable><mtr><mtd columnalign="right" style="text-align: right; padding-right: 0"><msub><mi>W</mi><mrow><mi>j</mi><mo>,</mo><mi>s</mi></mrow></msub></mtd><mtd columnalign="left" style="text-align: left; padding-left: 0"><mo>=</mo><mstyle displaystyle="false"><mfrac><mn>1</mn><mn>2</mn></mfrac></mstyle><mrow><mi mathvariant="normal">Perimeter</mi><mo>⁡</mo></mrow><mo form="prefix" stretchy="false">(</mo><msub><mi>E</mi><mrow><mi>j</mi><mo>,</mo><mi>s</mi></mrow></msub><mo form="postfix" stretchy="false">)</mo></mtd></mtr><mtr><mtd columnalign="right" style="text-align: right; padding-right: 0"><msub><mi>L</mi><mrow><mrow><mi mathvariant="normal">f</mi><mi mathvariant="normal">r</mi><mi mathvariant="normal">o</mi><mi mathvariant="normal">n</mi><mi mathvariant="normal">t</mi></mrow><mo>,</mo><mi>s</mi></mrow></msub></mtd><mtd columnalign="left" style="text-align: left; padding-left: 0"><mo>=</mo><mo form="prefix" stretchy="false">|</mo><msub><mi>z</mi><mrow><mrow><mi mathvariant="normal">s</mi><mi mathvariant="normal">h</mi><mi mathvariant="normal">o</mi><mi mathvariant="normal">u</mi><mi mathvariant="normal">l</mi><mi mathvariant="normal">d</mi><mi mathvariant="normal">e</mi><mi mathvariant="normal">r</mi></mrow><mo>,</mo><mi>s</mi></mrow></msub><mo>−</mo><msub><mi>z</mi><mrow><mrow><mi mathvariant="normal">h</mi><mi mathvariant="normal">e</mi><mi mathvariant="normal">m</mi></mrow><mo>,</mo><mi>s</mi></mrow></msub><mo form="postfix" stretchy="false">|</mo></mtd></mtr><mtr><mtd columnalign="right" style="text-align: right; padding-right: 0"><msub><mi>e</mi><mrow><mi>k</mi><mo>,</mo><mi>s</mi></mrow></msub></mtd><mtd columnalign="left" style="text-align: left; padding-left: 0"><mo>=</mo><mo form="prefix" stretchy="false">|</mo><msubsup><mi>m</mi><mrow><mi>k</mi><mo>,</mo><mi>s</mi></mrow><mrow><mi mathvariant="normal">m</mi><mi mathvariant="normal">e</mi><mi mathvariant="normal">s</mi><mi mathvariant="normal">h</mi></mrow></msubsup><mo>−</mo><msubsup><mi>m</mi><mrow><mi>k</mi><mo>,</mo><mi>s</mi></mrow><mrow><mi mathvariant="normal">m</mi><mi mathvariant="normal">e</mi><mi mathvariant="normal">a</mi><mi mathvariant="normal">s</mi><mi mathvariant="normal">u</mi><mi mathvariant="normal">r</mi><mi mathvariant="normal">e</mi><mi mathvariant="normal">d</mi></mrow></msubsup><mo form="postfix" stretchy="false">|</mo></mtd></mtr></mtable><annotation encoding="application/x-tex">
\begin{aligned}
W_{j,s}&amp;=\tfrac12\operatorname{Perimeter}(E_{j,s})\\
L_{\mathrm{front},s}&amp;=\lvert z_{\mathrm{shoulder},s}-z_{\mathrm{hem},s}\rvert\\
e_{k,s}&amp;=\lvert m_{k,s}^{\mathrm{mesh}}-m_{k,s}^{\mathrm{measured}}\rvert
\end{aligned}
</annotation></semantics></math></div><a aria-label="Equation 3" href="#eq-3" style="grid-column:3;text-align:right;">(3)</a></div>

<p><em>E</em><sub>j,s</sub> is the elliptical torso section <em>j</em> for sample <em>s</em>. <em>W</em> is the corresponding flat width, and <em>L</em> is the vertical front length. The last line gives the absolute difference <em>e</em> between a rest-mesh dimension and its measured input.</p>

<p>The separate display shell used a bounded local clearance adjustment around the body, a neutral material, and an estimated cuff opening. That made a usable preview, with physical drape and stretch still to be studied. Three clean replays reproduced the same 15 prediction files. <a href="#prototype-geometry-and-repeatability">Prototype geometry and repeatability</a>.</p>

<figure id="figure-6"><img alt="Differences between six measured dimensions of the factory XL and L T-shirts." class="img-fluid" src="{{ '/assets/img/2027-04-30-size-aware-virtual-fitting/figure-6-sample-dimensions.png' | relative_url }}" style="max-width:100%;height:auto;"/><figcaption style="color:var(--global-text-color)"><strong>Figure 6.</strong> Differences between the measured XL and L factory T-shirts across the six dimensions used to build the rest meshes.</figcaption></figure>

<p>These checks tell us how closely the rest meshes matched the input dimensions. Section 5 compares where the hem sat in the renders with where it sat in the worn photos.</p>

## 5. Where the Preview and the Real Shirt Diverged {#where-the-preview-and-the-real-shirt-diverged}

<p><strong>What changed when we switched sizes</strong></p>

<p>The turning point for us was seeing the previews. We could see differences in the torso, chest, waist, hem length, and sleeve length across the three sizes side by side. At that point, we realized we could assess the previews visually. The next big step was to check how closely the previews matched the worn T-shirts.</p>

<figure id="figure-7"><img alt="Front previews of M, L and XL T-shirts on one avatar at a fixed scale and pose." class="img-fluid" src="{{ '/assets/img/2027-04-30-size-aware-virtual-fitting/figure-7-three-size-previews.png' | relative_url }}" style="max-width:100%;height:auto;"/><figcaption style="color:var(--global-text-color)"><strong>Figure 7.</strong> Front previews of M, L, and XL on the same avatar, shown at the same scale and pose. <a href="#prototype-geometry-and-repeatability">Prototype geometry and repeatability</a>.</figcaption></figure>

<p><strong>What changed when we looked at the photographs</strong></p>

<p>The main observable difference was the hem placement. The hem sat lower in the previews than in the worn photos.</p>

<p>We took the center hem position in each image and measured how far it sat above the lowest visible foot, as a percentage of the image distance from foot to crown. On this scale, a smaller number means the hem appears lower on the body. We marked the center hem several times in each worn photo and used the smallest and largest normalized readings as the endpoints of the range. Each range describes how much the centre-hem reading varied when we marked the same photograph repeatedly. The front and back views supported this comparison. We kept the two side views qualitative. M served as a development reference, and the L and XL photos had been visible before the predictions were frozen. We treat them as comparison evidence. Gaps are calculated from the unrounded measurements.</p>

<p><strong>Equation (4). Projected center-hem height</strong></p>

<div id="eq-4" style="display:grid;grid-template-columns:2.5rem minmax(0,1fr) 2.5rem;align-items:center;margin:1rem 0 1.25rem;"><div style="grid-column:2;min-width:0;text-align:center;overflow-x:auto;"><math display="block" xmlns="http://www.w3.org/1998/Math/MathML"><semantics><mrow><msub><mi>h</mi><mrow><mi>s</mi><mo>,</mo><mi>v</mi></mrow></msub><mo>=</mo><mn>100</mn><mo>⋅</mo><mfrac><mrow><msub><mi>y</mi><mrow><mi mathvariant="normal">f</mi><mi mathvariant="normal">o</mi><mi mathvariant="normal">o</mi><mi mathvariant="normal">t</mi></mrow></msub><mo>−</mo><msub><mi>y</mi><mrow><mi mathvariant="normal">h</mi><mi mathvariant="normal">e</mi><mi mathvariant="normal">m</mi></mrow></msub></mrow><mrow><msub><mi>y</mi><mrow><mi mathvariant="normal">f</mi><mi mathvariant="normal">o</mi><mi mathvariant="normal">o</mi><mi mathvariant="normal">t</mi></mrow></msub><mo>−</mo><msub><mi>y</mi><mrow><mi mathvariant="normal">c</mi><mi mathvariant="normal">r</mi><mi mathvariant="normal">o</mi><mi mathvariant="normal">w</mi><mi mathvariant="normal">n</mi></mrow></msub></mrow></mfrac></mrow><annotation encoding="application/x-tex">
h_{s,v}=100\cdot\frac{y_{\mathrm{foot}}-y_{\mathrm{hem}}}{y_{\mathrm{foot}}-y_{\mathrm{crown}}}
</annotation></semantics></math></div><a aria-label="Equation 4" href="#eq-4" style="grid-column:3;text-align:right;">(4)</a></div>

<p>The y terms are vertical pixel coordinates increasing downward. h is the height of the center hem above the lowest visible foot, as a percentage of projected foot-to-crown height. The same definition was applied to renders and worn images.</p>

<p><strong>Equation (5). Gap from the worn-photo interval</strong></p>

<div id="eq-5" style="display:grid;grid-template-columns:2.5rem minmax(0,1fr) 2.5rem;align-items:center;margin:1rem 0 1.25rem;"><div style="grid-column:2;min-width:0;text-align:center;overflow-x:auto;"><math display="block" xmlns="http://www.w3.org/1998/Math/MathML"><semantics><mrow><msub><mi>g</mi><mrow><mi>s</mi><mo>,</mo><mi>v</mi></mrow></msub><mo>=</mo><mrow><mi mathvariant="normal">max</mi><mo>⁡</mo></mrow><mspace width="-0.167em"></mspace><mrow><mo form="prefix" stretchy="true">(</mo><msub><mi>a</mi><mrow><mi>s</mi><mo>,</mo><mi>v</mi></mrow></msub><mo>−</mo><msubsup><mi>h</mi><mrow><mi>s</mi><mo>,</mo><mi>v</mi></mrow><mrow><mi mathvariant="normal">r</mi><mi mathvariant="normal">e</mi><mi mathvariant="normal">n</mi><mi mathvariant="normal">d</mi><mi mathvariant="normal">e</mi><mi mathvariant="normal">r</mi></mrow></msubsup><mo>,</mo><mspace width="0.167em"></mspace><mn>0</mn><mo>,</mo><mspace width="0.167em"></mspace><msubsup><mi>h</mi><mrow><mi>s</mi><mo>,</mo><mi>v</mi></mrow><mrow><mi mathvariant="normal">r</mi><mi mathvariant="normal">e</mi><mi mathvariant="normal">n</mi><mi mathvariant="normal">d</mi><mi mathvariant="normal">e</mi><mi mathvariant="normal">r</mi></mrow></msubsup><mo>−</mo><msub><mi>b</mi><mrow><mi>s</mi><mo>,</mo><mi>v</mi></mrow></msub><mo form="postfix" stretchy="true">)</mo></mrow></mrow><annotation encoding="application/x-tex">
g_{s,v}=\max\!\left(a_{s,v}-h_{s,v}^{\mathrm{render}},\,0,\,h_{s,v}^{\mathrm{render}}-b_{s,v}\right)
</annotation></semantics></math></div><a aria-label="Equation 5" href="#eq-5" style="grid-column:3;text-align:right;">(5)</a></div>

<p>[a, b] is the interval from manual photo readings for sample s and view v. The gap g, in percentage points, is the distance to the nearest interval edge for a render outside the interval and zero for a render inside it.</p>

<p><strong>Equation (6). Signed change from L to XL</strong></p>

<div id="eq-6" style="display:grid;grid-template-columns:2.5rem minmax(0,1fr) 2.5rem;align-items:center;margin:1rem 0 1.25rem;"><div style="grid-column:2;min-width:0;text-align:center;overflow-x:auto;"><math display="block" xmlns="http://www.w3.org/1998/Math/MathML"><semantics><mtable><mtr><mtd columnalign="right" style="text-align: right; padding-right: 0"><mi mathvariant="normal">Δ</mi><msub><mi>h</mi><mi>v</mi></msub></mtd><mtd columnalign="left" style="text-align: left; padding-left: 0"><mo>=</mo><msub><mi>h</mi><mrow><mrow><mi mathvariant="normal">X</mi><mi mathvariant="normal">L</mi></mrow><mo>,</mo><mi>v</mi></mrow></msub><mo>−</mo><msub><mi>h</mi><mrow><mi mathvariant="normal">L</mi><mo>,</mo><mi>v</mi></mrow></msub></mtd></mtr><mtr><mtd columnalign="right" style="text-align: right; padding-right: 0"><mi mathvariant="normal">Δ</mi><msubsup><mi>h</mi><mi>v</mi><mrow><mi mathvariant="normal">p</mi><mi mathvariant="normal">h</mi><mi mathvariant="normal">o</mi><mi mathvariant="normal">t</mi><mi mathvariant="normal">o</mi></mrow></msubsup></mtd><mtd columnalign="left" style="text-align: left; padding-left: 0"><mo>∈</mo><mrow><mo form="prefix" stretchy="true">[</mo><msub><mi>a</mi><mrow><mrow><mi mathvariant="normal">X</mi><mi mathvariant="normal">L</mi></mrow><mo>,</mo><mi>v</mi></mrow></msub><mo>−</mo><msub><mi>b</mi><mrow><mi mathvariant="normal">L</mi><mo>,</mo><mi>v</mi></mrow></msub><mo>,</mo><mspace width="0.167em"></mspace><msub><mi>b</mi><mrow><mrow><mi mathvariant="normal">X</mi><mi mathvariant="normal">L</mi></mrow><mo>,</mo><mi>v</mi></mrow></msub><mo>−</mo><msub><mi>a</mi><mrow><mi mathvariant="normal">L</mi><mo>,</mo><mi>v</mi></mrow></msub><mo form="postfix" stretchy="true">]</mo></mrow></mtd></mtr></mtable><annotation encoding="application/x-tex">
\begin{aligned}
\Delta h_v&amp;=h_{\mathrm{XL},v}-h_{\mathrm{L},v}\\
\Delta h_v^{\mathrm{photo}}&amp;\in\left[a_{\mathrm{XL},v}-b_{\mathrm{L},v},\,b_{\mathrm{XL},v}-a_{\mathrm{L},v}\right]
\end{aligned}
</annotation></semantics></math></div><a aria-label="Equation 6" href="#eq-6" style="grid-column:3;text-align:right;">(6)</a></div>

<p>Positive values indicate a higher XL hem in the image and negative values indicate a lower one. The displayed ranges propagate the manual readings for each size and view. Units are percentage points of projected body height.</p>

<div style="overflow-x:auto;"><table>
<colgroup>
<col style="width: 25%"/>
<col style="width: 25%"/>
<col style="width: 25%"/>
<col style="width: 25%"/>
</colgroup>
<thead>
<tr>
<th scope="col" style="text-align: left;"><strong>Sample and view</strong></th>
<th scope="col" style="text-align: left;"><strong>Preview hem</strong></th>
<th scope="col" style="text-align: left;"><strong>Worn-photo hem interval</strong></th>
<th scope="col" style="text-align: left;"><strong>Rendered hem compared with photo</strong></th>
</tr>




</thead>
<tbody><tr>
<td style="text-align: left;">L, front</td>
<td style="text-align: left;">45.8%</td>
<td style="text-align: left;">51.7-52.7%</td>
<td style="text-align: left;">5.8 percentage points lower</td>
</tr>
<tr>
<td style="text-align: left;">L, back</td>
<td style="text-align: left;">45.8%</td>
<td style="text-align: left;">54.3-55.4%</td>
<td style="text-align: left;">8.4 percentage points lower</td>
</tr><tr>
<td style="text-align: left;">XL, front</td>
<td style="text-align: left;">47.2%</td>
<td style="text-align: left;">52.2-53.3%</td>
<td style="text-align: left;">4.9 percentage points lower</td>
</tr><tr>
<td style="text-align: left;">XL, back</td>
<td style="text-align: left;">47.2%</td>
<td style="text-align: left;">52.7-53.9%</td>
<td style="text-align: left;">5.5 percentage points lower</td>
</tr></tbody>
</table></div>

<p><strong>Did the preview capture the change from L to XL?</strong></p>

<div style="overflow-x:auto;"><table>
<colgroup>
<col style="width: 25%"/>
<col style="width: 25%"/>
<col style="width: 25%"/>
<col style="width: 25%"/>
</colgroup>
<thead>
<tr>
<th scope="col" style="text-align: left;"><strong>View</strong></th>
<th scope="col" style="text-align: left;"><strong>Preview change from L to XL</strong></th>
<th scope="col" style="text-align: left;"><strong>Change estimated from worn photos</strong></th>
<th scope="col" style="text-align: left;"><strong>What it shows</strong></th>
</tr>


</thead>
<tbody><tr>
<td style="text-align: left;">Front</td>
<td style="text-align: left;">+1.4 pp</td>
<td style="text-align: left;">-0.6 to +1.6 pp</td>
<td style="text-align: left;">The rendered change fell within the manual reading range. The range crosses zero, so the direction remains unresolved.</td>
</tr>
<tr>
<td style="text-align: left;">Back</td>
<td style="text-align: left;">+1.4 pp</td>
<td style="text-align: left;">-2.7 to -0.4 pp</td>
<td style="text-align: left;">The rendered hem rose. The photographed hem fell.</td>
</tr></tbody>
</table></div>

<p>Here pp refers to percentage points of projected body height. Positive values mean the XL hem sat higher in the image. Negative values mean it sat lower.</p>

<p>When we compared the previews with the worn photos, we noticed an inconsistency in where the hem sat. In the front view, the rendered change from L to XL fell within the range estimated from the worn photos. In the back view, the rendered hem rose while the photographed hem fell. The front photo range includes both zero change and the rendered shift. In the back view, zero change was 0.4 pp from the nearest edge of the photo range, and the rendered shift was 1.8 pp away, using the displayed rounded values.</p>

<p>Differences in pose and camera position could have contributed to this inconsistency.</p>

<figure id="figure-8"><img alt="Size L back-view render and cropped worn photograph with center-hem markers." class="img-fluid" src="{{ '/assets/img/2027-04-30-size-aware-virtual-fitting/figure-8-l-back-hem-comparison.png' | relative_url }}" style="max-width:100%;height:auto;"/><figcaption style="color:var(--global-text-color)"><strong>Figure 8.</strong> L back view. Markers indicate the center hem in each panel. Hem heights were measured in the full images before this crop. <a href="#worn-photo-hem-comparison">Worn-photo hem comparison</a>.</figcaption></figure>

<p>This image shows the difference in hem position for the size L garment. The hem in the preview sits lower than the one in the worn photo.</p>

<figure id="figure-9"><img alt="Rendered center hems versus worn-photo height ranges for L and XL in the front and back views." class="img-fluid" src="{{ '/assets/img/2027-04-30-size-aware-virtual-fitting/figure-9-hem-position.png' | relative_url }}" style="max-width:100%;height:auto;"/><figcaption style="color:var(--global-text-color)"><strong>Figure 9.</strong> The rendered center hem sat below the worn-photo range in each of the four size-and-view comparisons. The largest gap was in the L back view, where the render was 8.4 percentage points of projected body height below the nearest edge of the photo range.</figcaption></figure>

<p>This image shows the difference in hem position for the L and XL samples.</p>

<p>The avatar held a fixed pose, while the arm moved during the photo capture. That may have shifted the shirt and changed where the hem sat. Camera and stance also differed, and a shared cut and fabric across samples remained unverified. The photo comparison shows a difference in hem position under those conditions.</p>

## 6. What Would Make the Next Preview More Trustworthy? {#what-would-make-the-next-preview-more-trustworthy}

<p><strong>Checking what the cloth does</strong></p>

<p>For the next phase, we photographed one person wearing six styles in two sizes each. We took front, back, and side photos. We collected these images to inform cloth simulation across several cotton-blend styles. Stretch, bending, and recovery remained unmeasured.</p>

<p>The evidence review tracked which dimensions came from a retailer guide and which had to be estimated. The fabric composition and construction provided clues, but direct evidence about stretch, bending and recovery were still missing. That gap matters as soon as the question moves from building a shell of the right size to finding out how the cloth hangs on a body.</p>

<p>The early cloth simulation tests were encouraging in a limited way. Simulated loose, snug, and stretch-limited cases each completed 120 checked steps, and the deliberately infeasible case was rejected. <a href="#retail-evidence-and-cloth-checks">Retail evidence and cloth checks</a>. The material settings were engineering assumptions. We would want consistent settling and measurements of real fabric behaviour before using these simulations to generate training labels.</p>

<p><strong>Two experiments to build on</strong></p>

<p>In the original back view, the rendered XL hem rose while the photographed XL hem fell. To test whether that reversal persists, we plan to compare L and XL samples of one verified T-shirt style on the same wearer. We will fix the camera position, use a consistent pose, and freeze the predictions before reviewing the new photographs. Taking several back-view photographs in each size will let us check whether the direction of the hem change is consistent across captures.</p>

<p>A complementary experiment would hold the avatar and garment fixed while changing solver settings. Can the cloth reach a stable shape across those settings? Does it change in the expected direction when you swap in measured properties from a different fabric? Together these questions would decide which differences in the previews are meaningful to show a shopper.</p>

<p>We started with the problem of ordering a shirt for an occasion and having to guess how it would look when it arrived. The rest meshes passed the dimensional checks, and the previews still showed visible discrepancies. The front photos leave the direction unresolved, and in the back view the rendered hem rose while the photographed hem fell. The next question is whether a 3D preview helps people choose a size.</p>

## Evidence appendix {#evidence-appendix}

### Prototype geometry and repeatability {#prototype-geometry-and-repeatability}

<p>One approximate avatar. Three measured factory T-shirt samples labelled M, L, and XL. The unloaded rest mesh and the display shell were generated separately. The display shell used local clearance, neutral material, and an estimated cuff opening. The samples’ shared cut and fabric remained unverified.</p>

<div style="overflow-x:auto;"><table style="width:98%;">
<colgroup>
<col style="width: 73%"/>
<col style="width: 7%"/>
<col style="width: 7%"/>
<col style="width: 8%"/>
</colgroup>
<thead>
<tr>
<th scope="col"><strong>Dimensions checked on each rest mesh</strong></th>
<th scope="col"><strong>M</strong></th>
<th scope="col"><strong>L</strong></th>
<th scope="col"><strong>XL</strong></th>
</tr>


</thead>
<tbody><tr>
<td>Chest, waist, and hem widths</td>
<td>3/3</td>
<td>3/3</td>
<td>3/3</td>
</tr>
<tr>
<td>Front length, shoulder width, and sleeve length</td>
<td>3/3</td>
<td>3/3</td>
<td>3/3</td>
</tr></tbody>
</table></div>

<p>All 18 independently recomputed dimensions matched the supplied inputs within the 0.5 cm tolerance. Three fresh runs each reproduced the same 15 output files byte for byte.</p>

<figure id="figure-a1"><img alt="Chest and waist circumference residuals before and after avatar fitting." class="img-fluid" src="{{ '/assets/img/2027-04-30-size-aware-virtual-fitting/figure-a1-avatar-calibration.png' | relative_url }}" style="max-width:100%;height:auto;"/><figcaption style="color:var(--global-text-color)"><strong>Figure A1.</strong> Before fitting, the avatar’s chest and waist circumferences exceeded the measured values by 1.21 cm and 4.90 cm. After fitting, the signed differences were −0.02 cm and +0.02 cm. These residuals quantify agreement with the measured circumferences used for calibration.</figcaption></figure>

### Worn-photo hem comparison {#worn-photo-hem-comparison}

<p>M served as a development reference. The six L and XL comparison photos had been visible before the predictions were frozen. The renders used the factory dimensions and avatar. The front and back views were measured. The two side views were reviewed qualitatively.</p>

<p>Projected hem height (%) = 100 × (lowest visible foot − center hem) ÷ (lowest visible foot − crown), using vertical image coordinates. The photo intervals reflect manual landmark readings. The gap uses the nearest edge of the interval, with unrounded measurements used in the calculation.</p>

<p>From L to XL, the preview rose 1.4 percentage points in both views. The photo interval spans both directions in front (−0.6 to +1.6 points) and indicates a lower XL hem in back (−2.7 to −0.4 points). Camera and pose differed. Arm movement is one possible contributor.</p>

### Retail evidence and cloth checks {#retail-evidence-and-cloth-checks}

<p>Follow-up coverage: six cotton-blend retail styles in two sizes each. Retailer size guides supplied some dimensions, and other dimensions were estimated. Fabric stretch, bending, and recovery remained unmeasured.</p>

<div style="overflow-x:auto;"><table style="width:98%;">
<colgroup>
<col style="width: 27%"/>
<col style="width: 20%"/>
<col style="width: 49%"/>
</colgroup>
<thead>
<tr>
<th scope="col"><strong>Engineering fixture</strong></th>
<th scope="col"><strong>Accepted steps</strong></th>
<th scope="col"><strong>Result</strong></th>
</tr>




</thead>
<tbody><tr>
<td>Loose</td>
<td>120/120</td>
<td>Passed</td>
</tr>
<tr>
<td>Snug</td>
<td>120/120</td>
<td>Passed</td>
</tr><tr>
<td>Stretch-limited</td>
<td>120/120</td>
<td>Passed</td>
</tr><tr>
<td>Deliberately infeasible</td>
<td>0/120</td>
<td>Rejected for insufficient declared capacity</td>
</tr></tbody>
</table></div>

<p>The checks used one approximate avatar, assumed material settings, and a fixed neckline support. Measured fabric properties and repeatable full-garment settling are needed before using the simulations to generate training labels.</p>

<p><strong>Early visual-hull reconstruction</strong></p>

<p>The observed hull is the outer shape estimated from the photo silhouettes, including the clothing already worn.</p>

<div id="eq-a1" style="display:grid;grid-template-columns:2.5rem minmax(0,1fr) 2.5rem;align-items:center;margin:1rem 0 1.25rem;"><div style="grid-column:2;min-width:0;text-align:center;overflow-x:auto;"><math display="block" xmlns="http://www.w3.org/1998/Math/MathML"><semantics><mtable><mtr><mtd columnalign="right" style="text-align: right; padding-right: 0"><mi>C</mi><mo form="prefix" stretchy="false">(</mo><mi mathvariant="bold-italic">𝒙</mi><mo form="postfix" stretchy="false">)</mo></mtd><mtd columnalign="left" style="text-align: left; padding-left: 0"><mo>=</mo><mstyle displaystyle="false"><mfrac><mn>1</mn><mn>12</mn></mfrac></mstyle><munderover><mo>∑</mo><mrow><mi>i</mi><mo>=</mo><mn>1</mn></mrow><mn>12</mn></munderover><msub><mi>S</mi><mi>i</mi></msub><mo form="prefix" maxsize="120%" minsize="120%" stretchy="true">(</mo><msub><mi>π</mi><mi>i</mi></msub><mo form="prefix" stretchy="false">(</mo><mi mathvariant="bold-italic">𝒙</mi><mo form="postfix" stretchy="false">)</mo><mo form="postfix" maxsize="120%" minsize="120%" stretchy="true">)</mo></mtd></mtr><mtr><mtd columnalign="right" style="text-align: right; padding-right: 0"><mi>H</mi></mtd><mtd columnalign="left" style="text-align: left; padding-left: 0"><mo>=</mo><mo form="prefix" stretchy="false">{</mo><mi mathvariant="bold-italic">𝒙</mi><mo>:</mo><mi>C</mi><mo form="prefix" stretchy="false">(</mo><mi mathvariant="bold-italic">𝒙</mi><mo form="postfix" stretchy="false">)</mo><mo>≥</mo><mn>10</mn><mi>/</mi><mn>12</mn><mo form="postfix" stretchy="false">}</mo></mtd></mtr></mtable><annotation encoding="application/x-tex">
\begin{aligned}
C(\mathbf{x})&amp;=\tfrac{1}{12}\sum_{i=1}^{12}S_i\bigl(\pi_i(\mathbf{x})\bigr)\\
H&amp;=\{\mathbf{x}:C(\mathbf{x})\geq 10/12\}
\end{aligned}
</annotation></semantics></math></div><a aria-label="Equation A1" href="#eq-a1" style="grid-column:3;text-align:right;">(A1)</a></div>

<p>For a candidate 3D point <em>x</em>, π<sub>i</sub> projects it into view <em>i</em> and <em>S</em><sub>i</sub> returns 1 inside the segmented silhouette and 0 outside. A point was retained in the early A-pose outer hull if at least ten views agreed. Clothes and arm occlusion affect this outer estimate.</p>

<p><strong>Intended cloth-simulation stage</strong></p>

<div id="eq-a2" style="display:grid;grid-template-columns:2.5rem minmax(0,1fr) 2.5rem;align-items:center;margin:1rem 0 1.25rem;"><div style="grid-column:2;min-width:0;text-align:center;overflow-x:auto;"><math display="block" xmlns="http://www.w3.org/1998/Math/MathML"><semantics><mtable><mtr><mtd columnalign="right" style="text-align: right; padding-right: 0"><mi>B</mi></mtd><mtd columnalign="left" style="text-align: left; padding-left: 0"><mo>=</mo><mrow><mi mathvariant="normal">FitBody</mi><mo>⁡</mo></mrow><mo form="prefix" stretchy="false">(</mo><mi>A</mi><mo>,</mo><msub><mi>M</mi><mi>b</mi></msub><mo form="postfix" stretchy="false">)</mo></mtd></mtr><mtr><mtd columnalign="right" style="text-align: right; padding-right: 0"><msub><mi>G</mi><mi>s</mi></msub></mtd><mtd columnalign="left" style="text-align: left; padding-left: 0"><mo>=</mo><mrow><mi mathvariant="normal">BuildGarment</mi><mo>⁡</mo></mrow><mo form="prefix" stretchy="false">(</mo><msub><mi>M</mi><mrow><mi>g</mi><mo>,</mo><mi>s</mi></mrow></msub><mo form="postfix" stretchy="false">)</mo></mtd></mtr><mtr><mtd columnalign="right" style="text-align: right; padding-right: 0"><msubsup><mi>I</mi><mrow><mi>s</mi><mo>,</mo><mi>v</mi></mrow><mrow><mi mathvariant="normal">t</mi><mi mathvariant="normal">a</mi><mi mathvariant="normal">r</mi><mi mathvariant="normal">g</mi><mi mathvariant="normal">e</mi><mi mathvariant="normal">t</mi></mrow></msubsup></mtd><mtd columnalign="left" style="text-align: left; padding-left: 0"><mo>=</mo><msub><mrow><mi mathvariant="normal">Render</mi><mo>⁡</mo></mrow><mi>v</mi></msub><mo form="prefix" maxsize="120%" minsize="120%" stretchy="true">(</mo><mrow><mi mathvariant="normal">SimulateCloth</mi><mo>⁡</mo></mrow><mo form="prefix" stretchy="false">(</mo><mi>B</mi><mo>,</mo><msub><mi>G</mi><mi>s</mi></msub><mo>;</mo><msub><mi>F</mi><mi>s</mi></msub><mo form="postfix" stretchy="false">)</mo><mo form="postfix" maxsize="120%" minsize="120%" stretchy="true">)</mo></mtd></mtr></mtable><annotation encoding="application/x-tex">
\begin{aligned}
B&amp;=\operatorname{FitBody}(A,M_b)\\
G_s&amp;=\operatorname{BuildGarment}(M_{g,s})\\
I_{s,v}^{\mathrm{target}}&amp;=\operatorname{Render}_v\bigl(\operatorname{SimulateCloth}(B,G_s;F_s)\bigr)
\end{aligned}
</annotation></semantics></math></div><a aria-label="Equation A2" href="#eq-a2" style="grid-column:3;text-align:right;">(A2)</a></div>

<p><em>A</em> denotes the available body evidence, including photographs or a silhouette-based outer hull. <em>M</em><sub>b</sub> denotes measured body dimensions, and <em>M</em><sub>g,s</sub> denotes the measured garment dimensions for sample <em>s</em>. <em>B</em> is the canonical inner body, <em>G</em><sub>s</sub> is the garment rest mesh, <em>F</em><sub>s</sub> denotes material properties, and <em>v</em> is the view.</p>

<p>Fabric behavior determines how the garment stretches, hangs, and folds around the body. Modeling this behavior is ongoing work.</p>

## References {#references}

<ol><li id="ref-1"><a href="https://corporate.zalando.com/en/technology/zalando-brings-virtual-fitting-room-pilot-millions-customers">Zalando. “Zalando Brings Virtual Fitting Room Pilot to Millions of Customers” (2023).</a></li><li id="ref-2"><a href="https://arxiv.org/abs/2103.16874">Choi et al. “VITON-HD: High-Resolution Virtual Try-On via Misalignment-Aware Normalization” (2021).</a></li><li id="ref-3"><a href="https://arxiv.org/abs/2408.02803">Chen et al. “SiCo: An Interactive Size-Controllable Virtual Try-On Approach for Informed Decision-Making” (2025).</a></li><li id="ref-4"><a href="https://arxiv.org/abs/2412.06201">Yamashita et al. “Size-Variable Virtual Try-On with Physical Clothes Size” (2024).</a></li><li id="ref-5"><a href="https://arxiv.org/abs/2604.08526">Karras et al. “FIT: A Large-Scale Dataset for Fit-Aware Virtual Try-On” (2026).</a></li><li id="ref-6"><a href="https://virtualhumans.mpi-inf.mpg.de/sizer/">Tiwari et al. “SIZER: A Dataset and Model for Parsing 3D Clothing and Learning Size Sensitive 3D Clothing” (2020).</a></li><li id="ref-7"><a href="https://www.ecva.net/papers/eccv_2022/papers_ECCV/html/5660_ECCV_2022_paper.php">Morelli et al. “Dress Code: High-Resolution Multi-Category Virtual Try-On” (2022).</a></li><li id="ref-8"><a href="https://korosteleva.com/publication/garmentcodedata/">Korosteleva et al. “GarmentCodeData: A Dataset of 3D Made-to-Measure Garments with Sewing Patterns” (2024).</a></li><li id="ref-9"><a href="https://nift.ac.in/hyderabad/indiasize">National Institute of Fashion Technology. INDIAsize.</a></li><li id="ref-10"><a href="https://openaccess.thecvf.com/content_CVPR_2019/html/Pavlakos_Expressive_Body_Capture_3D_Hands_Face_and_Body_From_a_CVPR_2019_paper.html">Pavlakos et al. “Expressive Body Capture: 3D Hands, Face, and Body from a Single Image” (2019).</a></li><li id="ref-11"><a href="https://corporate.zalando.com/en/investor-relations/annual-report-2022"><strong>Zalando SE,</strong> <strong><em>Annual Report 2022</em>, “Size and Fit.”</strong> Annual report</a></li></ol>
