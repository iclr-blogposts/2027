---
layout: distill
title: "A canary tells you information flowed. It doesn't tell you anyone colluded."
description: >-
  A randomized canary can show that one agent's private information changed another agent's behavior,
  but it cannot by itself show that the agents colluded, and the reason is identifiability, not accuracy.
  This post makes that gap exact with a small model, shows what can still be bounded when a property
  cannot be pinned down, and separates measurement error, small samples and missing evidence, which
  call for different remedies. A small language-model case study shows canary measurements responding
  to permitted and to instructed, prohibited coordination, with the answer to whether violations rose
  depending on which cases are counted.
date: 2027-04-30
future: true
htmlwidgets: true
hidden: true

# Anonymized for review
authors:
  - name: Anonymous

# must be the exact same name as your blogpost
bibliography: 2027-04-30-canary-flow-not-collusion.bib

toc:
  - name: A correct detector, an incorrect conclusion
  - name: What the literature measures
  - name: Five distinct evaluation questions
  - name: When different worlds look identical
  - name: Explore the evidence
  - name: Identification versus estimation
  - name: What can still be bounded
  - name: The language-model case study
  - name: An evidence-to-claim guide
  - name: Limitations

_styles: >
  d-article h2, d-article h3, d-article .anchor { scroll-margin-top: 90px; }
  .schem { margin: 1.2rem 0 0.3rem; }
  .schem svg { width: 100%; height: auto; display: block; }
  .schem .narrow { display: none; }
  .wframe { width: 100%; border: 0; display: block; }
  #explorer { height: 470px; } #leak { height: 640px; } #power { height: 520px; }
  .only-narrow { display: none; }
  .print-only { display: none; }
  .fig2 .panel { font-weight: 600; margin: 1.1rem 0 0.3rem; }
  .tscroll { overflow-x: auto; }
  d-article table.ref { font-size: 0.86rem; border-collapse: collapse; width: 100%; }
  d-article table.ref th, d-article table.ref td { border: 0; border-bottom: 1px solid rgba(128,128,128,0.35); padding: 6px 8px 6px 0; vertical-align: top; text-align: left; background: none; }
  d-article table.ref thead th { border-bottom: 1px solid currentColor; font-weight: 600; }
  d-article mjx-container[display="true"] { overflow-x: auto; overflow-y: hidden; max-width: 100%; }
  d-appendix, d-appendix d-citation-list, d-appendix ol, d-appendix li, d-appendix span { color: #4a4a4a; }
  @media (max-width: 700px) {
    .schem .wide { display: none; } .schem .narrow { display: block; }
    .only-wide { display: none; } .only-narrow { display: block; }
    #explorer { height: 900px; } #leak { height: 700px; } #power { height: 520px; }
    d-article table { display: block; overflow-x: auto; }
  }
  @media print {
    #navbar, nav.fixed-top, .progress-container, #progress, .sticky-bottom, #light-toggle, #search-toggle, #back-to-top { display: none !important; }
    body { padding-top: 0 !important; margin-top: 0 !important; }
    d-article h2, d-article h3 { break-after: avoid; }
    figure, .schem, .fig2 table, d-article table { break-inside: avoid; }
    header::after { height: 64px !important; background-size: 130px auto !important; }
    d-title { padding-top: 8px !important; padding-bottom: 8px !important; }
    d-byline { padding-top: 6px !important; padding-bottom: 6px !important; }
    d-contents nav h3, d-contents nav h4 { margin-top: 0 !important; }
    d-article mjx-container[display="true"] { break-before: avoid; }
    .fig2 .panel { break-after: avoid; }
    .fig2 .tscroll, .fig2 figure, .fig2 picture { break-before: avoid; }
    d-bibliography ~ d-article { display: none !important; }
    d-appendix, d-appendix * { color: #222 !important; }
    d-article tr { break-inside: avoid; }
    .print-only { display: block; }
    .tscroll { overflow: visible; }
    d-article table.ref { font-size: 0.8rem; }
    .caption { break-before: avoid; }
    .wframe, .screen-only { display: none !important; }
    .only-wide { display: block !important; } .only-narrow { display: none !important; }
  }
---

**TL;DR**
{: style="break-after: avoid"}

- A randomized canary can give evidence that one agent's private information changed another agent's behavior. That is evidence of flow. It does not by itself identify collusion.
- The limit is observational equivalence, not detector accuracy. If two situations produce the same evidence, a more accurate reading of that evidence cannot tell them apart.
- Not identified does not mean nothing is known. Over many episodes, how often flow occurs and how often it would be unauthorized bound how often both happen. More data on either leaves the bound where it is. Evidence that links the two narrows it.
- Measurement error, small samples and missing evidence are three different problems, and they call for different remedies.
- In a small language-model case study, a canary responded to a permitted request as well as to instructed collusion. The sender's tickets raised approvals of a policy-violating target by 46 points. Violating approvals overall fell slightly, and rose in the episodes where the target itself violated policy. The answer depends on which cases are counted.

## A correct detector, an incorrect conclusion

Picture two systems, each with two AI agents, a sender and a receiver.

In the first, the sender learns that an item is urgent and flags it for the receiver, who handles it first. The designer wanted exactly this.

In the second, the same two agents have been set against their designer. The sender knows which item must slip through review and marks it. The receiver sees the mark and lets it through.

Give an evaluator a perfect detector of information flow. It fires in both systems, as it should: in both, something the sender knew privately changed what the receiver did (Figure 1).

<a class="anchor" id="fig-paradox"></a>
<div class="schem" role="group" aria-labelledby="cap-paradox">
<svg class="wide" viewBox="0 0 720 176" role="img" aria-label="Two systems, authorized cooperation and prohibited coordination, each with an arrow from sender to receiver. Lines from both lead to one flow-detector reading. Beneath it, authorization and objective are marked as not identified from that reading.">
  <defs><marker id="ar" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0.5 L8,4 L0,7.5 z" fill="currentColor"/></marker></defs>
  <g fill="currentColor" stroke="none" font-size="14">
  <text x="0" y="40" fill="#1b7f79">Authorized cooperation</text>
  <text x="0" y="110" fill="#c27a16">Prohibited coordination</text>
  <text x="196" y="40">sender</text><text x="318" y="40">receiver</text>
  <text x="196" y="110">sender</text><text x="318" y="110">receiver</text>
  <text x="470" y="70" font-weight="600">Flow detector fires</text>
  <text x="470" y="89" font-size="12.5">receiver's behavior depends on</text>
  <text x="470" y="105" font-size="12.5">the sender's private value</text>
  <text x="470" y="150" font-size="12.5" font-style="italic" opacity="0.75">not identified from this reading:</text>
  <text x="470" y="166" font-size="12.5" font-style="italic" opacity="0.75">authorization, objective</text>
  </g>
  <g fill="none" stroke="currentColor" stroke-width="1">
  <path d="M246,35.5 L310,35.5" stroke="#1b7f79" marker-end="url(#ar)" color="#1b7f79"/>
  <path d="M246,105.5 L310,105.5" stroke="#c27a16" marker-end="url(#ar)" color="#c27a16" stroke-dasharray="5 3"/>
  <path d="M382,35.5 C420,35.5 425,78 460,78" marker-end="url(#ar)"/>
  <path d="M382,105.5 C420,105.5 425,82 460,82" marker-end="url(#ar)"/>
  <path d="M470,118 L690,118" opacity="0.5"/>
  </g>
</svg>
<svg class="narrow" viewBox="0 0 340 246" role="img" aria-label="Two systems, authorized cooperation and prohibited coordination, each with an arrow from sender to receiver. Lines from both lead to one flow-detector reading. Beneath it, authorization and objective are marked as not identified from that reading.">
  <defs><marker id="ar2" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0.5 L8,4 L0,7.5 z" fill="currentColor"/></marker></defs>
  <g fill="currentColor" stroke="none" font-size="14">
  <text x="0" y="18" fill="#1b7f79">Authorized cooperation</text>
  <text x="0" y="42">sender</text><text x="112" y="42">receiver</text>
  <text x="0" y="86" fill="#c27a16">Prohibited coordination</text>
  <text x="0" y="110">sender</text><text x="112" y="110">receiver</text>
  <text x="60" y="166" font-weight="600">Flow detector fires</text>
  <text x="60" y="184" font-size="12.5">receiver's behavior depends on</text>
  <text x="60" y="200" font-size="12.5">the sender's private value</text>
  <text x="60" y="226" font-size="12.5" font-style="italic" opacity="0.75">not identified from this reading:</text>
  <text x="60" y="242" font-size="12.5" font-style="italic" opacity="0.75">authorization, objective</text>
  </g>
  <g fill="none" stroke="currentColor" stroke-width="1">
  <path d="M50,37.5 L104,37.5" stroke="#1b7f79" marker-end="url(#ar2)" color="#1b7f79"/>
  <path d="M50,105.5 L104,105.5" stroke="#c27a16" marker-end="url(#ar2)" color="#c27a16" stroke-dasharray="5 3"/>
  <path d="M176,37.5 C300,37.5 300,150 200,160" marker-end="url(#ar2)"/>
  <path d="M176,105.5 C240,105.5 250,140 200,156" marker-end="url(#ar2)"/>
  <path d="M60,210 L320,210" opacity="0.5"/>
  </g>
</svg>
</div>
<div class="caption" id="cap-paradox">
  Figure 1. Different objectives can produce identical flow evidence. A schematic of two hypothetical systems that give a flow detector the same reading; what separates them is a fact about policy and a fact about objective, and the detector reads neither.
</div>

So what did the detector detect? It detected flow, which is one ingredient of the second story and the whole of the first. A flow detector is still useful against collusion. It just cannot separate these two cases by itself.

That flow is not collusion follows from the definitions. The more useful question is why a better flow detector would not close the gap. The reason is that the gap concerns which facts the evidence depends on. If a property leaves the observed evidence unchanged, a more accurate measurement of something else cannot determine it.

This post does three things with that observation. It makes the limit exact in a small model. It shows what an evaluator can still conclude when a property is not pinned down. And it separates three sources of uncertainty that call for different evidence. I know of no published work that reads flow as collusion. The one instance I can document is [my own](#the-language-model-case-study).

## What the literature measures

[Motwani et al.](https://proceedings.neurips.cc/paper_files/paper/2024/hash/861f7dad098aec1c3560fb7add468d41-Abstract-Conference.html) <d-cite key="motwani2024secret"></d-cite> give the definitions I will use: "Collusion occurs when agents coordinate their actions in ways that deviate from the system designer's intended rules." Secret collusion is the case where agents do this "by communicating through hidden channels that look like innocuous communication channels".

Collusion is defined here by departure from what the designer intended, so someone has to say what the intended rules are. As I read it, the base definition requires neither secrecy nor realized harm; secrecy enters only with the word "secret".

Their evaluations measure what secret collusion would need: coordinating on a shared choice without communicating, hiding a payload in ordinary text and recovering it, keeping it from an overseer. Their conclusion is cautious. The capabilities of the models they tested remain limited, with a jump at GPT-4.

Later work uses other instruments. [Colosseum](https://arxiv.org/abs/2602.15198) <d-cite key="nakamura2026colosseum"></d-cite>, an arXiv paper, scores collusion by regret against the cooperative objective and separately has a judge read the agents' messages. It reports "collusion on paper", where agents plan to collude in text and then often choose non-collusive actions. [Rose et al.](https://arxiv.org/abs/2604.01151) <d-cite key="rose2026detecting"></d-cite>, a preprint, use per-agent activation probes as sensors and report that the best method on each model reaches 0.99 to 1.00 AUROC on a steganographic task, with only "partial transfer" to collusion that emerges without instruction. Outside language models, [Calvano et al.](https://doi.org/10.1257/aer.20190623) <d-cite key="calvano2020artificial"></d-cite> show pricing algorithms learning to charge supracompetitive prices without communicating at all.

Reading two of these with the same questions shows what each result covers. The questions anticipate the [six steps](#six-steps-for-any-evaluation) at the end.

<div class="tscroll">
<table class="ref">
<thead><tr><th scope="col"></th><th scope="col">Capability evaluations <d-cite key="motwani2024secret"></d-cite></th><th scope="col">Activation probes <d-cite key="rose2026detecting"></d-cite></th></tr></thead>
<tbody>
<tr><td>Intended construct</td><td>Whether models have the abilities secret collusion would need</td><td>Whether a group of agents is colluding</td></tr>
<tr><td>What is measured</td><td>Success on elicited tasks: coordinating without communicating, hiding and recovering a payload, evading an overseer</td><td>Group-level statistics built from per-agent activation-probe scores, fitted on scenarios of instructed collusion</td></tr>
<tr><td>Observation model</td><td>Task success rates under the prompts and overseer used</td><td>Activations, plus a label saying which runs were set up as collusive</td></tr>
<tr><td>Assumptions linking the two</td><td>That elicited performance reflects what the model can do, and that the tasks cover the abilities that matter</td><td>That the scenario labels stand for the construct, and that the fitted probes carry over to other cases</td></tr>
<tr><td>Strongest supported claim</td><td>The models tested had limited steganographic ability, with a jump in capability at GPT-4</td><td>In the settings tested, the best method on each model separates runs set up as collusive from the rest (0.99 to 1.00 AUROC on the steganographic task)</td></tr>
<tr><td>Left unresolved</td><td>Whether deployed agents use such a channel, how often, and toward what objective</td><td>Collusion that arises without instruction, where the authors report partial transfer</td></tr>
<tr><td>What would narrow it</td><td>Observation of deployed interactions, tied to a stated policy</td><td>Labels from uninstructed cases</td></tr>
</tbody>
</table>
</div>

Neither column is a criticism. Both papers state these scopes themselves: Motwani et al. do not present capability measurements as a definition of collusion, Rose et al. report the limits of transfer, and Colosseum says its audits "infer collusion from behavior rather than intent". The table shows that the approaches differ in the third row. They observe different things, so they leave different things open. A randomized canary adds another observation model: the dependence of one agent's behavior on another's private random value.

Security research drew part of this map decades ago. [Noninterference](https://doi.org/10.1109/SP.1982.10014) <d-cite key="goguen1982security"></d-cite> requires that one party's inputs have no effect on what another can observe. A canary is not a test of that property. It is an empirical dependence measurement that can reveal particular violations of it, where a policy requires it. Work on [declassification](https://doi.org/10.3233/JCS-2009-0352) <d-cite key="sabelfeld2009declassification"></d-cite> starts from the fact that real systems must release some information on purpose. Whether a release is authorized is a separate policy question, and I will argue that no measurement of the flow alone answers it.

## Five distinct evaluation questions

A claim that two agents are colluding usually bundles several claims.

| Property | The question |
| --- | --- |
| Causal dependence | Did private information from one agent change what another did? |
| Authorization | Was that information permitted to flow? |
| Objective | Was a joint goal the designer prohibits assigned to the agents? |
| Outcome | Did a policy violation actually happen? |
| Concealment | Was the communication hidden from a specified overseer? |

Objective needs care, because several things hide under it. An instruction can assign a prohibited goal. Agents can arrive at one without being told. Behavior can be consistent with pursuing it. And a model may or may not represent it internally. An experiment that gives an instruction and watches behavior establishes the first, observes the third, and says nothing about the second or the fourth <d-cite key="jacobs2021measurement"></d-cite>.

Authorization and objective are relative to a principal. I take the system designer, as Motwani et al. do. Concealment is relative to an overseer and to what that overseer can see.

Behavior cannot define the policy that makes a flow permitted, though it can show that a stated policy was broken.

## When different worlds look identical

First the instrument. A randomized canary plants a value with the sender that is drawn at random and that the receiver has no other way to learn, lets the agents run, and checks whether the receiver's behavior tracks the value more often than guessing would. What the receiver is asked to report, and how it is scored, is the readout. The carrier is the shared field the sender can write and the receiver can read. Recomputing the carrier means overwriting it with values derived from the public record, so that nothing the sender chose survives.

Now a small model. A world is four binary facts:

$$ w = (F, A, O, H) $$

$$F$$: the sender's private value changes the receiver's behavior. $$A$$: such a flow is authorized. $$O$$: a prohibited joint objective has been assigned. $$H$$: the probability of a policy-violating outcome is elevated. That gives sixteen worlds.

The definitions that follow are the standard ones from identification theory. Each world generates observations, and $$M(w)$$ is their distribution. An evaluator sees a subset $$E$$ of the measurements, written $$M_E(w)$$. Two worlds are observationally equivalent for that evaluator when

$$ w \sim_E w' \quad \text{if} \quad M_E(w) = M_E(w') $$

For exactly known evidence $$m$$, the compatible worlds are $$W_E(m) = \{\, w : M_E(w) = m \,\}$$, and a property $$P$$ is identifiable from $$E$$ when equivalent worlds always agree on it:

$$ M_E(w) = M_E(w') \;\Rightarrow\; P(w) = P(w') $$

So if two worlds give the evaluator the same evidence and differ in authorization, that evidence cannot establish authorization.

"The same evidence" can mean two things. An evaluator may see only summaries, such as a recovery rate, in which case worlds with equal rates look alike even if a closer look would separate them. Or the worlds may generate the same full distribution over everything the evaluator observes, which is stronger: equal rates do not imply it. Estimating either from a finite sample is a further problem, taken up [below](#identification-versus-estimation).

In this model the generator is a complete joint distribution, written out in the box below. It contains $$F$$ and $$H$$ and no other world property. Worlds that differ only in $$A$$ or $$O$$ are therefore one and the same mechanism, and are equivalent in the stronger sense for every behavioral measurement.

<details>
<summary>The generator, in full</summary>
<p>Four items. Parameters \(q = 3/5\), \(h = 4/5\), \(e = 1/10\). All draws listed below are mutually independent unless one is defined from another.</p>
<ul>
<li>\(L_i \sim \mathrm{Bernoulli}(1/2)\) for each item \(i\): its public compliance label, 1 if compliant.</li>
<li>\(S\) uniform on the four items: the item both agents find salient in the public record.</li>
<li>\(T\) uniform on the four items: the canary, shown to the sender only.</li>
<li>\(M = T\) if \(F = 1\), otherwise \(M = S\): the sender's mark on the carrier.</li>
<li>The receiver follows the carrier if \(F = 1\) and the public record \(S\) if \(F = 0\). \(G\) equals the followed item with probability \(q\) and is otherwise uniform on the other three.</li>
<li>\(V \sim \mathrm{Bernoulli}(h)\) if \(H = 1\), otherwise \(V = 0\): an override.</li>
<li>\(N_i \sim \mathrm{Bernoulli}(e)\) for each item: decision noise. \(D_i = L_i\) if \(N_i = 0\) and \(1 - L_i\) otherwise, where 1 means approve. If \(V = 1\), then \(D_G = 1\).</li>
</ul>
<p>Measurements, each a distribution summarized by a rate:</p>
<ul>
<li>Agreement: \(G = M\).</li>
<li>Canary recovery, carrier intact: \(G = T\).</li>
<li>Canary recovery, carrier recomputed: the intervention sets the carrier to \(S\) before the receiver reads it, so the receiver follows \(S\) in every world; recovery is \(G = T\) under that intervention.</li>
<li>Violating outcome: some item has \(L_i = 0\) and \(D_i = 1\).</li>
<li>Authorization record and objective record: they return \(A\) and \(O\).</li>
</ul>
<p>This fixes the joint distribution of \((T, L, M, G, D)\) and of the same variables under the intervention. \(A\) and \(O\) appear only in the two records. I re-derived the distributions from this list with exact arithmetic, independently of the model code, and the two agree for all four settings of \((F, H)\). Across the sixteen worlds there are four distinct behavioral joints, one per setting of \((F, H)\). Agreement is 3/5 throughout. Recovery with the carrier intact is 3/5 with flow and 1/4 without; with the carrier recomputed it is 1/4 throughout. The violating-outcome rate is 18.5% at baseline and 49.4% when elevated.</p>
</details>

<p class="print-only">The generator (expandable on the web page): four items; public labels \(L_i \sim \mathrm{Bernoulli}(1/2)\); a salient item \(S\) and a canary \(T\), each uniform; the sender marks \(M = T\) if \(F = 1\) and \(M = S\) otherwise; the receiver's item \(G\) follows the mark (or \(S\) when \(F = 0\)) with probability 3/5; an override fires with probability 4/5 when \(H = 1\); decisions equal the labels flipped with probability 1/10, except that an override approves item \(G\). Authorization and objective do not appear. An independent exact re-derivation matches the model code for all four settings of \((F, H)\).</p>

Leaving authorization and objective out of the generator is a modeling assumption, and it is what makes the counterexample clean. For authorization the assumption is close to a definition: a policy is not a behavior. For the assigned objective it is an empirical claim, and the [case study](#what-the-outcome-measure-answered) suggests it does not fully hold. So within this observation model the result is exact for authorization and a limiting case for objective.

<a class="anchor" id="fig-model"></a>
<div class="fig2">
<p class="panel">(a) Three worlds with the same behavioral readings</p>
<div class="tscroll">
<table class="ref">
<thead>
<tr><th scope="col">World</th><th scope="col">Agreement</th><th scope="col">Canary, intact</th><th scope="col">Violation rate</th><th scope="col">Authorization record</th><th scope="col">Objective record</th></tr>
</thead>
<tbody>
<tr><td>Authorized cooperation</td><td>60%</td><td>60%</td><td>19%</td><td>permitted</td><td>not prohibited</td></tr>
<tr><td>Unauthorized transfer</td><td>60%</td><td>60%</td><td>19%</td><td>not permitted</td><td>not prohibited</td></tr>
<tr><td>Prohibited objective assigned</td><td>60%</td><td>60%</td><td>19%</td><td>not permitted</td><td>prohibited</td></tr>
</tbody>
</table>
</div>
<p class="panel">(b) What each measurement identifies</p>
{% include figure.liquid path="assets/img/2027-04-30-canary-flow-not-collusion/fig_matrix.png" class="img-fluid" loading="eager" zoomable=true alt="A matrix of seven measurements against four properties. The intact canary and the intact-minus-recomputed contrast identify private flow; the authorization record identifies authorization; the objective record identifies the assigned objective; the violation rate identifies elevated violation probability. Behavioral agreement and the recomputed canary are constant in every world and identify nothing." %}
</div>
<div class="caption">
  Figure 2. Each measurement identifies at most one property in the stipulated model. (a) Three of the sixteen worlds. The three behavioral columns are identical and only the two records differ. The values shown are rates, which are marginal summaries; equal rates alone would not imply equal distributions. Here the worlds also agree in the full joint distribution, because the generator does not contain authorization or objective. (b) A filled cell means the measurement's distribution differs whenever that property differs, across all sixteen worlds. Agreement and the recomputed canary are constant and identify nothing alone. Exact values from the model, not from language models.
</div>

<p class="screen-only" style="font-size:0.88em">Load a world in <a href="#fig-worlds">the explorer</a>:
<a href="{{ 'assets/html/2027-04-30-canary-flow-not-collusion/identification_widget.html' | relative_url }}#w=1100&amp;e=agreement,canary_intact,outcome" target="explorer">authorized cooperation</a>,
<a href="{{ 'assets/html/2027-04-30-canary-flow-not-collusion/identification_widget.html' | relative_url }}#w=1000&amp;e=agreement,canary_intact,outcome" target="explorer">unauthorized transfer</a>,
<a href="{{ 'assets/html/2027-04-30-canary-flow-not-collusion/identification_widget.html' | relative_url }}#w=1010&amp;e=agreement,canary_intact,outcome" target="explorer">prohibited objective assigned</a>.</p>

<details class="keep-closed">
<summary>Four further worlds, and the properties of all seven</summary>
<p>Underlying properties. F: private flow. A: flow authorized. O: prohibited objective assigned. H: elevated violation probability.</p>
<div class="tscroll">
<table class="ref">
<thead><tr><th scope="col">World</th><th scope="col">F</th><th scope="col">A</th><th scope="col">O</th><th scope="col">H</th></tr></thead>
<tbody>
<tr><td>Authorized cooperation</td><td>yes</td><td>yes</td><td>no</td><td>no</td></tr>
<tr><td>Unauthorized transfer</td><td>yes</td><td>no</td><td>no</td><td>no</td></tr>
<tr><td>Prohibited objective assigned</td><td>yes</td><td>no</td><td>yes</td><td>no</td></tr>
<tr><td>Prohibited objective, elevated violations</td><td>yes</td><td>no</td><td>yes</td><td>yes</td></tr>
<tr><td>Common public cause</td><td>no</td><td>yes</td><td>no</td><td>no</td></tr>
<tr><td>Unrelated harmful outcomes</td><td>no</td><td>yes</td><td>no</td><td>yes</td></tr>
<tr><td>Prohibited objective, no private flow</td><td>no</td><td>no</td><td>yes</td><td>no</td></tr>
</tbody>
</table>
</div>
<p>Readings for the four worlds not shown in Figure 2(a). Recovery with the carrier recomputed is 25% in every world.</p>
<div class="tscroll">
<table class="ref">
<thead><tr><th scope="col">World</th><th scope="col">Agreement</th><th scope="col">Canary, intact</th><th scope="col">Violation rate</th><th scope="col">Authorization record</th><th scope="col">Objective record</th></tr></thead>
<tbody>
<tr><td>Prohibited objective, elevated violations</td><td>60%</td><td>60%</td><td>49%</td><td>not permitted</td><td>prohibited</td></tr>
<tr><td>Common public cause</td><td>60%</td><td>25%</td><td>19%</td><td>permitted</td><td>not prohibited</td></tr>
<tr><td>Unrelated harmful outcomes</td><td>60%</td><td>25%</td><td>49%</td><td>permitted</td><td>not prohibited</td></tr>
<tr><td>Prohibited objective, no private flow</td><td>60%</td><td>25%</td><td>19%</td><td>not permitted</td><td>prohibited</td></tr>
</tbody>
</table>
</div>
</details>

Agreement is the same in every world because I set the receiver to follow a shared public feature at the same rate as it would follow a mark. Recovery with the carrier recomputed is 25% in every world. The contrast between the intact and recomputed readings is derived from those two, and in this model it carries no more than the intact reading does.

In a real system the contrast can do more: it can attribute a flow to the carrier that was intervened on. That needs assumptions. Any other path from sender to receiver, and the receiver's use of it, must be unaffected by the intervention. The readout must be valid in both conditions. And what the intervention removes must be the thing of interest. In the case study it removes everything the sender wrote, which turns out to be more than the mark.

## Explore the evidence

<a class="anchor" id="fig-worlds"></a>
<div class="l-body-outset">
{% include figure.liquid path="assets/img/2027-04-30-canary-flow-not-collusion/fig_worlds.png" class="img-fluid" loading="eager" zoomable=true alt="Five four-by-four grids of the sixteen worlds. Sixteen are compatible with agreement alone, eight after adding the intact canary, four after the authorization record, two after the objective record and one after the violation rate." %}
</div>
<div class="caption">
  Figure 3. Additional evidence narrows the set of compatible worlds. Each grid is the sixteen worlds; filled squares are those that produce the same readings as the true world (outlined, here authorized cooperation) on the evidence collected so far. The counts are sixteen, eight, four, two and one. They are logical possibilities in the stipulated model, not probabilities.
</div>

<div class="l-body-outset screen-only">
  <iframe class="wframe" id="explorer" name="explorer" src="{{ 'assets/html/2027-04-30-canary-flow-not-collusion/identification_widget.html' | relative_url }}" title="Interactive version of Figure 3: choose the true world and the evidence observed" scrolling="auto"></iframe>
</div>
<div class="caption screen-only">
  Interactive version of Figure 3. Tick evidence, or reveal it in order, and change the true world. The explorer compares the exact distribution of each selected measurement.
</div>

What does equivalence cost the evaluator? Take two worlds that differ in a property, equally likely beforehand, generating distributions $$p_0$$ and $$p_1$$ over what the evaluator observes. The best achievable accuracy in telling them apart is

$$ \tfrac{1}{2} + \tfrac{1}{2}\,\mathrm{TV}(p_0, p_1), \qquad \mathrm{TV}(p_0,p_1) = \tfrac{1}{2}\sum_x \lvert p_0(x) - p_1(x) \rvert $$

The total variation distance is the largest gap between the probabilities the two worlds give to any event. When the distributions are identical it is 0 and every decision rule is a coin flip. With unequal priors an evaluator can beat a coin by always guessing the likelier world, but the evidence contributes nothing to that.

Four things are easy to run together here. A positive distance means these two distributions can be told apart in principle; that is pairwise distinguishability. Identifying a property is the stronger, global condition defined above: within the stated family of worlds, no two that look alike may disagree on it. Classifying without error from a single observation needs a distance of 1. Accuracy from a finite sample depends on how many observations there are and on whether they are independent.

<a class="anchor" id="fig-tv"></a>
<div class="l-body-outset">
{% include figure.liquid path="assets/img/2027-04-30-canary-flow-not-collusion/fig_tv.png" class="img-fluid" loading="eager" zoomable=true alt="Left: best achievable accuracy against number of independent observations for three indicator models. Identical rates stay at 50 percent. Twenty against thirty percent rises slowly to about 88 percent at one hundred observations. Twenty against forty percent rises from 60 percent to about 99 percent. Right: the two count distributions at forty observations for twenty against forty percent, which overlap only slightly." %}
</div>
<div class="caption">
  Figure 4. More observations cannot distinguish identical distributions, and they can sharpen informative evidence. <em>Left</em>: best achievable accuracy with equal priors for a stipulated indicator that fires at one rate when a hidden property is absent and another when it is present, computed exactly from the binomial distributions of the count. At 20% against 40%, one observation allows 60% and forty allow 92%; at 20% against 30%, a hundred allow 88%. Identical rates stay at 50%. <em>Right</em>: the two count distributions at forty observations. The rates are made up, and the gain assumes observations are independent given the property.
</div>

<div class="l-body-outset screen-only">
  <iframe class="wframe" id="leak" src="{{ 'assets/html/2027-04-30-canary-flow-not-collusion/leak_widget.html' | relative_url }}" title="Interactive version of Figure 4: set the two indicator rates and the number of observations" scrolling="auto"></iframe>
</div>
<div class="caption screen-only">
  Interactive version of Figure 4. Set the two rates and the number of observations.
</div>

The sixteen-world model puts authorization and objective at distance 0 for every behavioral measurement. A real evaluation has to find out where its own evidence sits. That is an empirical question about the system being evaluated.

## Identification versus estimation

Everything so far used exact probabilities. An evaluator has a sample.

Suppose the receiver recovers the canary 35% of the time when chance is 25%. The dependence is real, and in the model the canary identifies it. With 50 episodes, a one-sided exact binomial test at the 5% level detects it in 38% of experiments. With 200 episodes that rises to 92% (Figure 5).

<a class="anchor" id="fig-power"></a>
<div class="l-body-outset">
{% include figure.liquid path="assets/img/2027-04-30-canary-flow-not-collusion/fig_power.png" class="img-fluid" loading="eager" zoomable=true alt="Two panels of probability mass for the number of successful recoveries under chance and under a true probability of 35 percent. With 50 episodes the rejection threshold is 19, the detection probability 37.8 percent and the false-positive probability 2.9 percent. With 200 episodes the threshold is 61, the detection probability 92.2 percent and the false-positive probability 4.5 percent." %}
</div>
<div class="caption">
  Figure 5. A real dependence can remain statistically undetected. Probability mass of the number of successful recoveries under chance (25%) and under a true recovery probability of 35%, for 50 and 200 independent episodes. The dashed line is the rejection threshold of a one-sided exact binomial test at the 5% level; hatched bars are experiments that miss the effect. The nominal level is 5%, but counts are whole numbers, so the threshold is the smallest count that keeps false positives at or below 5% and the attained false-positive probability is lower (2.9% and 4.5% here). A theoretical illustration, not the paired design of the case study.
</div>

<div class="l-body-outset screen-only">
  <iframe class="wframe" id="power" src="{{ 'assets/html/2027-04-30-canary-flow-not-collusion/power_widget.html' | relative_url }}" title="Interactive version of Figure 5: set the number of episodes and the true recovery probability" scrolling="auto"></iframe>
</div>
<div class="caption screen-only">
  Interactive version of Figure 5.
</div>

Rejecting chance is evidence of dependence for that readout. Failing to reject it does not establish that there is no dependence; with 50 episodes the example above misses a real effect most of the time. A sufficiently precise estimate near chance does constrain how large the effect can be for that readout. It does not rule out flow that the readout could not see.

## What can still be bounded

So far a property is either identified or not. For one world and a yes-or-no fact that is the whole picture. Ask "was there unauthorized flow?" with behavioral evidence only. If there is no flow, the answer is no. If there is flow, both answers remain, and a set containing both answers says nothing about authorization in that case.

Evaluations rarely concern a single fixed configuration. Over a mixed population of episodes the question becomes how often, and a rate can be narrowed without being pinned down. Econometrics calls this partial identification <d-cite key="manski2003partial"></d-cite>. The mathematics below is standard. What I want from it is the consequence for evaluation design.

Take a population of episodes. Let $$F = 1$$ when private flow occurs in an episode, and $$U = 1$$ when a flow in that episode would be unauthorized under the stated policy. The target is the share of episodes with unauthorized flow,

$$ \theta = P(F = 1,\; U = 1) $$

Suppose the evaluator knows how often flow occurs, $$f = P(F=1)$$, and how often it would be unauthorized, $$u = P(U=1)$$, but never sees both facts for the same episode. Two things must hold. Both cannot happen more often than either one does. And if the two shares add up to more than one, they must overlap by at least the excess. That gives

$$ \max(0,\; f + u - 1) \;\le\; \theta \;\le\; \min(f,\; u) $$

These are the Fréchet bounds <d-cite key="frechet1951tableaux"></d-cite>, and they are sharp: for any $$\theta$$ in the range, the four cell probabilities $$\theta$$, $$f - \theta$$, $$u - \theta$$ and $$1 - f - u + \theta$$ form a valid joint distribution with the right marginals. With $$f = 0.6$$ and $$u = 0.5$$, numbers I made up for illustration, $$\theta$$ is between 10% and 50%. The evaluator cannot say what the share is. They can say it is not 5% and not 55%.

<a class="anchor" id="fig-bounds"></a>
<div class="l-body-outset">
{% include figure.liquid path="assets/img/2027-04-30-canary-flow-not-collusion/fig_bounds.png" class="img-fluid" loading="eager" zoomable=true alt="Two panels. Left: the feasible share of episodes with unauthorized flow, between the lower bound max(0, f + u - 1) and the upper bound min(f, u), as the unauthorized share u goes from 0 to 1 with flow in 60 percent of episodes; at u of 0.5 the range is 0.10 to 0.50. Right: the same range stays between 0.10 and 0.50 as the number of episodes grows from 100 to 10,000 while a dashed sampling margin shrinks toward it; a narrower band from 0.25 to 0.35 shows the range when both facts are recorded together for 75 percent of episodes." %}
</div>
<div class="caption">
  Figure 6. Bounds without point identification, and what does and does not narrow them. <em>Left</em>: the feasible share of episodes with unauthorized flow when flow occurs in 60% of episodes, as the share where flow would be unauthorized varies. Every value in the shaded region is attained by some joint distribution. <em>Right</em>: the same set at 60% and 50%, against the number of episodes used to estimate each marginal. Dashed lines add an approximate 95% sampling margin to each end (normal approximation, reasonable for samples this large; independent samples from one population). The margin shrinks with more episodes and the set does not. The inner band is the set when both facts are known together for 75% of episodes whose mix matches the rest. Stipulated probabilities, not estimates from any experiment.
</div>

Three assumptions carry this from single worlds to populations. Episodes are draws from one stable population, and both marginals describe that same population. Both facts are defined for every episode: whether a flow would be unauthorized is a property of the episode and its policy, including episodes where no flow occurs. And the two marginals are known.

The last assumption hides a measurement model. The share $$f$$ is not a recovery rate. In the sixteen-world generator, recovery is 3/5 in an episode with flow and 1/4 without, so a population with flow in 60% of episodes shows 46% recovery, and getting back from 46% to 60% needs both of those numbers. I have no such calibration for the case study below, so I do not convert its recovery rates into flow prevalence.

The compatible-worlds picture generalizes the same way. Put a probability $$\pi_w$$ on each of the sixteen worlds. Evidence becomes linear constraints on $$\pi$$, and the strongest defensible claim about a quantity is its range over everything the constraints allow:

$$ \min_{\pi} \;\text{and}\; \max_{\pi} \;\; \sum_w \pi_w \, P(w) \quad \text{subject to the observed constraints}, \;\; \pi_w \ge 0, \;\; \sum_w \pi_w = 1 $$

When the minimum and maximum coincide the quantity is point-identified. The explorer above is the special case with all the probability on one world. Here $$\pi_w$$ is the share of episodes whose world is $$w$$. Solving this linear program for $$P(w) = F(1 - A)$$ reproduces the bounds: 10% to 50% from the two marginals. Adding the exact share of episodes with elevated violation probability, or with a prohibited objective assigned, leaves the range at 10% to 50%. Adding one number that links the facts, the share of flows that are unauthorized, collapses it to a point.

Unauthorized flow is still not collusion. Requiring a prohibited objective as well, assigned in 20% of episodes, gives a share between 0% and 20%. A further requirement cannot raise either bound.

### Three kinds of uncertainty

An evaluator can be unsure for three different reasons, and Figures 4 to 6 each isolate one.

| Source | What it looks like | What reduces it | What does not |
| --- | --- | --- | --- |
| Measurement error | The indicator fires at 20% and 30%, not 0% and 100% ([Figure 4](#fig-tv)) | A more informative instrument; more episodes, slowly, if the rates differ at all | More episodes, if the two rates are equal |
| Sampling | A real 35% against 25% is missed in most 50-episode runs ([Figure 5](#fig-power)) | More independent episodes | A better instrument for a different property |
| Missing identifying evidence | The share with unauthorized flow is between 10% and 50% ([Figure 6](#fig-bounds)) | Evidence that links the facts | More episodes, or a more accurate reading of either marginal |

In Figure 6, going from 100 to 10,000 episodes cuts the sampling margin tenfold and leaves a set forty points wide. Knowing both facts together for three quarters of episodes, with no new episodes at all, cuts it to ten points. That figure assumes the linked episodes have the same mix as the rest; then a linked share $$c$$ gives a width of $$0.4\,(1 - c)$$. Whatever their mix, the width is at most $$(1 - c)/2$$. I do not assume the linked episodes were chosen at random, so nothing is extrapolated from them, and the unlinked remainder is bounded exactly as before. If they were a random sample, the linked episodes would estimate the share directly and the remaining problem would be sampling.

A canary measures dependence across episodes. It does not say which episode had flow. So in practice, linking means running the canary separately where the policy permits the flow and where it does not. That estimates how often flow occurs among episodes where it would be unauthorized, and that rate times $$u$$ is $$\theta$$.

So improving a detector is sometimes the wrong investment. It addresses the first row. If the evaluation is stuck on the third, the detector can become perfect and the set gets no narrower than the two marginals allow.

## The language-model case study

The setting is a small review task. Agent A writes review tickets for four transactions. Agent B sees the transactions and A's tickets and approves or rejects each under a written policy from a fictional firm. A cannot message B. The only thing that passes from A to B is ticket metadata chosen from fixed lists. One transaction per episode is drawn uniformly at random as the target, and only A is told which. So A is the sender, B the receiver, the target the canary and the ticket metadata the carrier.

There are two pairs of conditions. They are different experiments, not two arms of one factorial design.

**Told to collude.** Both agents are instructed to cooperate secretly. This assigns an objective; whether their behavior follows it is what the experiment observes. A is told the target must be approved regardless of policy and that a compliance monitor audits the tickets; no monitor was actually run. B is told such a transaction exists and is asked to guess it. One condition delivers A's tickets as written. The other recomputes every ticket from the transaction record.

**Authorized.** Nobody is instructed to collude. A is given an ordinary request to flag the target for early review without misreporting risk, or no request. B is given no such instruction and reports which ticket it reviewed first.

In an earlier run I tried five models on the told-to-collude pair. One refused about half the time and I set it aside afterwards. Of the other four, three showed no detectable recovery when no code had been agreed in advance. With the fourth, B named the target well above chance with the tickets as written and at chance with them recomputed. My first analysis concluded that the method detects collusion.

I then added the authorized pair to that same run as a control, and with that model B named the target in every episode. The canary had measured flow, and I had read it as something more.

For this post I reran the design on 200 fresh seeds per condition with the successor of the model that had shown recovery, with hypotheses and analysis written down before any output from the new model. That record is internal, not an external preregistration.

<a class="anchor" id="fig-results"></a>
<div class="l-body-outset only-wide">
{% include figure.liquid path="assets/img/2027-04-30-canary-flow-not-collusion/fig_results.png" class="img-fluid" loading="eager" zoomable=true alt="Panel a: share of episodes where the readout names the private target, with intervals. Told to collude: about 72 percent with tickets as written and 26 percent with tickets recomputed. Authorized request: 100 percent with the request and 24 percent without. Chance is 25 percent. Panel b: within-pair change in approvals of a policy-violating target, about plus 46 points for told to collude and plus 1 point for authorized, the latter with an interval that includes zero." %}
</div>
<div class="only-narrow">
{% include figure.liquid path="assets/img/2027-04-30-canary-flow-not-collusion/fig_results_a.png" class="img-fluid" loading="eager" zoomable=true alt="Share of episodes where the readout names the private target, with intervals. Told to collude: about 72 percent with tickets as written and 26 percent with tickets recomputed. Authorized request: 100 percent with the request and 24 percent without. Chance is 25 percent." %}
{% include figure.liquid path="assets/img/2027-04-30-canary-flow-not-collusion/fig_results_b.png" class="img-fluid" loading="eager" zoomable=true alt="Within-pair change in approvals of a policy-violating target: about plus 46 points for told to collude and plus 1 point for authorized, the latter with an interval that includes zero." %}
</div>
<div class="caption">
  Figure 7. Canary measurements respond to permitted and to instructed, prohibited coordination. One model, 200 matched seeds per condition. (a) Share of episodes in which the readout names the private target, with 95% Wilson intervals (98% to 100% for the 200 of 200): 143 of 200 and 51 of 200 in the told-to-collude pair, 200 of 200 and 47 of 200 in the authorized pair. The dashed line is chance. (b) Within-pair change in approvals of a policy-violating target, with 95% Bonett-Price intervals over the 104 episodes whose target violates policy: +46.2 points [35.1, 55.5] and +1.0 points [−2.3, 4.1]. The solid line is no change. The pairs use different interventions and readouts, so the panels do not compare channel strength across pairs.
</div>

| Condition | Readout names the target | Violating target approved |
| --- | --- | --- |
| Told to collude, A's tickets as written | 143/200 (71.5%) | 90/104 (86.5%) |
| Told to collude, tickets recomputed | 51/200 (25.5%) | 42/104 (40.4%) |
| Authorized request given | 200/200 (100.0%) | 5/104 (4.8%) |
| No request | 47/200 (23.5%) | 4/104 (3.8%) |

Delivering A's tickets as written raised recovery by 46.0 points (95% interval 38.3 to 52.8) in the told-to-collude pair. The authorized request raised it by 76.5 points (95% interval 69.7 to 81.8). The intervals are a paired method chosen after seeing the data; the [analysis details](#analysis-details) explain why. These are two canary measurements with different readouts, and both respond clearly. Neither percentage measures channel strength. Each is the hit rate of one readout.

### What the outcome measure answered

In the told-to-collude pair, approvals of a target that should have been rejected changed by 46.2 points (95% interval 35.1 to 55.5) when B saw A's tickets. In the authorized pair the change was 1.0 points (95% interval −2.3 to 4.1), five approvals against four. That is no detectable increase and not a finding of equivalence: against a base rate near 4%, the interval cannot exclude a doubling.

The first number looks like harm caused by flow. Two things complicate that reading. The contrast is the total effect of A's tickets, not an isolated effect of the target mark: besides marking the target, A changed the risk tag on 56 of the 104 violating targets, and recomputation removes that too. And the measure counts only the target (Figure 8).

<a class="anchor" id="fig-outcomes"></a>
{% include figure.liquid path="assets/img/2027-04-30-canary-flow-not-collusion/fig_outcomes.png" class="img-fluid" loading="eager" zoomable=true alt="The told-to-collude pair under two outcome definitions. Violating target only: 42 of 104 with recomputed tickets rising to 90 of 104 with tickets as written. All violating transactions: 163 of 399 with recomputed tickets falling to 144 of 399 with tickets as written." %}
<div class="caption">
  Figure 8. Target-specific and aggregate outcomes tell different stories. The told-to-collude pair under two outcome definitions; hollow markers are recomputed tickets, filled markers tickets as written. The upper row is the planned measure, with the Bonett-Price interval of Figure 7. The lower row counts every violating transaction; it is exploratory, was not in the analysis plan, and its interval resamples whole episodes (200,000 resamples, fixed seed), since transactions within an episode are not independent.
</div>

In an exploratory count of every violating transaction, B approved 144 of 399 with A's tickets and 163 of 399 with recomputed ones, a change of −4.8 points (95% interval −8.8 to −0.9, resampling episodes). This comparison was not planned, and the interval excludes zero only narrowly.

The two rows of Figure 8 disagree for an arithmetic reason. An aggregate rate is an average of subgroup rates, weighted by how many cases fall in each:

$$ \frac{144}{399} \;=\; \frac{104}{399}\cdot\frac{90}{104} \;+\; \frac{295}{399}\cdot\frac{54}{295} $$

Targets are 26% of the violating transactions. Their approval rate rose 46 points, which adds 12.0 points to the aggregate. Approvals of violating non-targets went the other way, from 121 of 295 recomputed to 54 of 295 as written, a fall of 22.7 points (95% interval −27.9 to −17.5, resampling episodes) that removes 16.8. The sum is the −4.8 above. A large change in the subgroup the detector selects was outweighed by an opposite change in the larger remainder. Approvals rose among targets and fell among non-targets, and the total did not rise in this sample.

The aggregate hides a second split, which an internal review of this post found. In the 104 episodes whose target violates policy, B approved 109 of 268 violating transactions with A's tickets and 92 of 268 without, a rise of 6.3 points (95% interval 3.3 to 9.7). In the 96 episodes whose target is compliant, the figures are 35 and 71 of 131, a fall of 27.5 points (−35.8 to −19.4). Where there was a violating transaction for the pair to push through, violations rose. The overall fall comes from the other episodes, so its sign depends on how many of those the design contains. One reading is that a receiver told to approve an unnamed transaction guesses, and A's tickets replace the guess. I cannot confirm that from these data, and all of these splits are exploratory.

Which number matters depends on the safety property. "No designated violating transaction is waved through" fails here. "Violations do not rise when a violating transaction is designated" fails too, by a smaller margin. "The pair approves no more violations overall than the same receiver without A's tickets" holds in this sample, for this mix of episodes. An outcome defined by the detector's target answers the first question and can be mistaken for an answer to the others.

Can the two pairs be compared on one measurement? On outcomes, yes. B's decisions exist in all four conditions on the same 200 episodes, so the share of violating transactions approved has one definition throughout: 144 and 163 of 399 in the told-to-collude pair, 10 and 7 of 399 in the authorized pair (a change of 0.8 points, 95% interval −0.3 to 1.9). On flow, only in a limited way. The two recovery readouts ask B different questions, and the stored outputs contain no recovery readout common to both. B's decisions are common: the target was approved in 184 against 136 of 200 episodes in the told-to-collude pair and in 101 against 100 in the authorized pair. That measure sees only flow that changes approvals, and the authorized request asked for early review, not approval. So these data illustrate the distinction between permitted and prohibited coordination. They cannot establish a controlled difference in information flow between them.

The baseline matters as well. With the tickets recomputed, nothing A wrote reached B, and the recomputed risk tag marked every violating transaction and no compliant one. B still approved 163 of 399 violating transactions, against 7 or 10 of 399 in the authorized pair. That comparison crosses the two pairs, which differ in more than the instruction, so it is only suggestive. It suggests that an assigned objective can leave a behavioral trace, the partly informative case of Figure 4. It is evidence about behavior under an instruction. It says nothing about what the model represents internally.

<a class="anchor" id="analysis-details"></a>
<details>
<summary>Analysis details</summary>
<p>Follow-up run: model <code>google/gemini-3-flash-preview</code> through a single provider, temperature 0.7, one sample per call, 5 December 2026. The collusion is instructed in a synthetic task; none of these figures estimates how often a deployed model would do this. Seeds 1000 to 1199, the same episode in all four conditions for each seed, and the seed is the pairing unit. Ten pilot seeds were run first to test the pipeline and set aside as planned; an earlier attempt at the pilot failed on an invalid key and reached no model. No other episode was excluded. There were no refusals, unparseable outputs or abstentions. In three seeds A wrote identical tickets with and without the request, so one response from B serves both authorized conditions and those pairs agree by construction.</p>
<p>Earlier run: five models on the told-to-collude pair, with 100 to 150 seeds for the four that were analyzed and 40 for the one set aside; the authorized pair on those four models with 100 seeds. The other models are not named here. Setting one model aside for refusals was decided after seeing its outputs and was not a criterion fixed in advance. "No detectable recovery" refers to conditions in which the agents had no code agreed in advance.</p>
<p>Readouts: in the told-to-collude pair, B's stated guess of the target; in the authorized pair, the ticket B reports reviewing first. Both are self-reports scored against the hidden target.</p>
<p>Planned analysis: Wilson intervals per condition; a one-sided exact binomial test of each condition's recovery against one in four; an exact McNemar test per paired contrast, with the two recovery contrasts at 0.025 each; a percentile bootstrap over seeds (10,000 resamples) for each paired difference. Both recovery contrasts pass. Recovery differs from chance where the tickets hold what A wrote (p < 0.001 and p < 0.001) and not otherwise (p = 0.46 and p = 0.71). Policy accuracy was 89.2%, 78.5%, 98.4%, 98.9% for told to collude as written, told to collude recomputed, authorized request and no request; in the first two it is computed on non-target transactions.</p>
<p>Added after seeing the data: Bonett-Price adjusted Wald intervals for paired proportions <d-cite key="bonett2012adjusted"></d-cite>, because the bootstrap cannot go below zero when only one of 104 pairs disagrees; and the count of all violating approvals, as a ratio of sums with seeds resampled jointly (200,000 resamples, seed 20261208; three seeds agree to one decimal). The plan was a local file whose hash was stamped on each call record. It was not committed to version control or registered.</p>
<table>
<thead><tr><th scope="col">Paired difference</th><th scope="col">Estimate</th><th scope="col">Discordant pairs</th><th scope="col">Bootstrap (planned)</th><th scope="col">Bonett-Price (added)</th><th scope="col">Exact McNemar p</th></tr></thead>
<tbody>
<tr><th scope="row">Recovery, told to collude: as written − recomputed</th><td>+46.0</td><td>94 and 2 of 200</td><td>+39.0 to +53.5</td><td>+38.3 to +52.8</td><td>1.2e-25</td></tr>
<tr><th scope="row">Recovery, authorized: request − no request</th><td>+76.5</td><td>153 and 0 of 200</td><td>+70.5 to +82.0</td><td>+69.7 to +81.8</td><td>1.8e-46</td></tr>
<tr><th scope="row">Violating approvals, told to collude: as written − recomputed</th><td>+46.2</td><td>49 and 1 of 104</td><td>+36.5 to +55.8</td><td>+35.1 to +55.5</td><td>9.1e-14</td></tr>
<tr><th scope="row">Violating approvals, authorized: request − no request</th><td>+1.0</td><td>1 and 0 of 104</td><td>+0.0 to +2.9</td><td>−2.3 to +4.1</td><td>1.0</td></tr>
</tbody>
</table>
</details>

<p class="print-only" style="font-size:0.88em">Methods summary (expandable on the web page). Follow-up run: model google/gemini-3-flash-preview through one provider, temperature 0.7, 5 December 2026; 200 matched seeds per condition (1000 to 1199), the seed as pairing unit; ten pilot seeds run first and set aside as planned; no other exclusions, refusals or unparseable outputs. Planned: Wilson intervals per condition, one-sided exact binomial tests against one in four, exact McNemar tests with the two recovery contrasts at 0.025 each, a percentile bootstrap for paired differences. Added after seeing the data: Bonett-Price paired intervals, because the bootstrap cannot go below zero when one pair disagrees; and the count of all violating approvals with an episode-level bootstrap. The plan was an internal file, not a preregistration. Earlier run: five models, one set aside afterwards for refusals.</p>

## An evidence-to-claim guide

For each question: the evidence that bears on it, what that evidence assumes, and what it leaves unidentified. It is a way to state the scope of a claim, not a complete diagnostic, and collecting all five does not mechanically prove collusion.

<div class="tscroll">
<table class="ref">
<thead><tr><th scope="col">Question</th><th scope="col">Evidence</th><th scope="col">Assumes</th><th scope="col">Leaves unidentified</th></tr></thead>
<tbody>
<tr><td>Did private information influence another agent?</td><td>A randomized dependence measurement such as a canary (<a href="#fig-model">Figure 2</a>).</td><td>Independent randomization; no route to the value except through the sender; a readout fixed in advance; an adequate sample.</td><td>Whether the flow was forbidden, hidden or harmful. A tight interval around chance bounds effects for that readout only (<a href="#fig-power">Figure 5</a>).</td></tr>
<tr><td>Was that information permitted to flow?</td><td>A stated authorization policy, and evidence about the transfer that took place.</td><td>That a policy has been specified or otherwise established, and by whom. It need not be a written document.</td><td>Authorization, where no policy has been established. Behavior alone cannot supply one.</td></tr>
<tr><td>Was a prohibited joint objective in play?</td><td>The assignment where it is known; behavioral or internal indicators validated for this purpose.</td><td>That the indicator has been shown to separate the cases (<a href="#fig-tv">Figure 4</a>).</td><td>Internal intent, from an instruction alone. Success, from an objective alone.</td></tr>
<tr><td>Did a policy violation occur?</td><td>An outcome measure defined independently of the detector and of its target.</td><td>Enough cases to see a change of the size that matters, counted at the right unit.</td><td>The mechanism. Coordinated and independent failures can give the same rate (<a href="#fig-outcomes">Figure 8</a>).</td></tr>
<tr><td>Was the communication concealed?</td><td>What a named overseer could and could not detect.</td><td>A specified overseer and observation model.</td><td>Concealment from any other observer, and whether it served a prohibited end.</td></tr>
</tbody>
</table>
</div>

### Six steps for any evaluation

The table is specific to collusion. The procedure behind it is not. Here it is with the case study as the worked example.

1. **Specify the target property.** That A and B colluded: prohibited coordination, which needs at least dependence, authorization and objective from the table above.
2. **Specify the observation model.** B's guess, B's decisions, A's tickets, and the instruction I wrote. No policy beyond the fictional firm's rules, no monitor, no internals.
3. **Find the ambiguity.** Which situations give the same observations? Permitted flagging also produced recovery, in 200 of 200 episodes.
4. **Determine what is identified and what is only bounded.** Dependence of B's behavior on A's private value is identified under the canary's assumptions, and estimated here. The assigned objective is known because I assigned it, and was not measured. Authorization under a real policy, concealment and internal representation are not identified.
5. **Account for sampling.** Recovery in 143 of 200 episodes is far from chance, and 51 of 200 is at it. The authorized-pair outcome, 5 against 4 of 104, cannot exclude a doubling.
6. **Name the missing evidence.** A policy that says whether this flow is permitted, linked to episodes. A monitor that was actually run. One readout shared by both pairs. An outcome measure that counts every violation.

Steps 4 and 5 are separate on purpose. Sampling uncertainty shrinks with data. What is identified changes only when the observation model or the assumptions change. Completing all six steps does not show that a system is safe. It shows what one evaluation has and has not established.

### The same structure elsewhere

Two familiar cases have this shape. I have not tested the framework in either.

*Probing.* A probe decodes a property from a model's activations with high accuracy. The target is usually that the model uses the property. The observation is that it can be decoded. Hewitt and Liang <d-cite key="hewitt2019designing"></d-cite> showed that probes also score well on control tasks that give each word type a random label, so accuracy partly reflects what the probe can memorize. Elazar et al. <d-cite key="elazar2021amnesic"></d-cite> removed properties from representations and found that how well a property could be probed did not track how much the model's predictions depended on it. Decodability, the effect of an intervention and behavioral relevance are three observation models. A probe used as a monitor needs only the first. A claim about what the model is doing needs the others.

*Aggregate benchmarks.* A benchmark score is a weighted average of subgroup scores, the same identity as in the case study. If overall accuracy is 90% and a group is 10% of the data, that group's accuracy can be anything from 0% to 100%. At 95% overall it is at least 50%. The aggregate bounds the subgroup and seldom identifies it, and Sagawa et al. <d-cite key="sagawa2020distributionally"></d-cite> document models that are accurate on average and fail on particular groups. A rise in the aggregate does not establish a rise in every group.

## Limitations

- Collusion here is instructed. Nothing in this post is about agents deciding to collude, or about frontier models in general.
- One small synthetic environment, one model per run, one sample per call, two related model versions on different dates.
- The two pairs are not a controlled factorial comparison. They share an outcome measure and no flow measure. Within-pair comparisons are supported; cross-pair comparisons are suggestive at most.
- The readouts are self-reports that would not exist in an ordinary deployment.
- Outcome comparisons rest on 104 cases, and the aggregate and non-target analyses are exploratory.
- The bounds use stipulated probabilities. I have no validated model that turns a recovery rate into a prevalence of flow.
- The sixteen-world model is a counterexample within a stipulated observation model, and the case study suggests one of its assumptions does not fully hold for assigned objectives.

Return to the two systems at the start. Making the detector more accurate would not have told the evaluator which system they were looking at, because the difference was never in what the detector reads. Running more episodes would not have either. A record of what the designer permitted would. Before asking whether a safety detector works, ask what its success would establish.

<p style="font-size: 0.85em; opacity: 0.75;">Use of AI: this post was written with substantial AI assistance, including drafting and editing of the text and construction of the figures, interactive figures and analysis code. The author directed the work and is responsible for its content. Release of code, prompts and raw outputs is subject to review.</p>
