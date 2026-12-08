---
layout: distill
title: "What Might Interpretability Be, If Not (Just) Mechanistic?"
# Alternate title: Is Mechanistic Interpretability the Best Approach for Understanding LLMs?
# Alternate title: What Might LLM Cognition Be, If Not (Just) Computation?
description: "LLMs compute, but must understanding their cognition mean reconstructing their computations? What should an explanation preserve, and what can it ignore?"
date: 2027-04-30
future: true
authors:
  - name: Anonymous
related_posts: false
bibliography: 2027-04-30-explaining-llm-cognition.bib
toc:
  - name: "1. Introduction"
  - name: "2. Is Reconstructing Computation Enough?"
  - name: "3. Could mechanistic interpretability rediscover the explanations of other sciences?"
    subsections:
      - name: "The Watt governor: dynamical explanation"
      - name: "The ideal gas: statistical explanation"
      - name: "The Ising model: universality"
      - name: "The Königsberg bridges: mathematical constraints"
      - name: "Efficient coding: explaining the emergence of representations"
  - name: "4. Conclusion"
    subsections:
      - name: "Takeaways"
---

## 1. Introduction

Is Mechanistic Interpretability (MI) the best approach for understanding LLMs? Given the rapid growth of MI, this question might sound strange.

In this article, we hope to make this question sound less strange, by doing two things.
First, we argue that MI assumes a particular framework, or *explanatory paradigm*, that determines the vocabular and methods for devising and testing explanations of the complex systems, i.e. neural networks, that we want to understand.
This explanatory paradigm is computationalism.
In simple terms, computationalism posits that the system to be analyzed is best understood as performing computation over represententations.
Computationalism is an intuitively appealing paradigm for interpretability researchers with a computer science background, since one can think of representations as variables that have certain values and of computations as function application that returns new values.
Second, we draw connections to other sciences in which computationalism was or still is a dominant explanatory paradigm and give an overview of alternative modes of explanation.

At the finest level of explanation, corresponding to the implementation or hardware level in Marr's levels of analysis <d-cite key="marr1982vision"></d-cite>, computationalism is trivially true for all artificial neural networks that are defined by a computation graph.
What computationalism posits is that computation is also the best approach for simplifying and abstracting low-level computation to a higher level, corresponding to Marr's algorithmic level, which is typicall more amenable to human understanding.

Computational abstractions have two kinds of constituents, namely (1) representations and (2) computation over these representations.
Suppose we think we have identified the algorithm a network uses, including the activations that represent one of its variables. We can test this account by changing the value of that variable. For the same input, we run the algorithm with the new value and compare its output with the output we decode from the network after setting the corresponding activations. If the two routes give the same answer for the inputs and interventions of interest, the diagram *commutes*. [Figure 1](#mi-goal-levels) illustrates this criterion for a causal abstraction using the circuit and mapping from Méloux et al. [Méloux et al. (2025), Figure 1](https://arxiv.org/html/2502.20914v1#S2.F1) and [§2.3](https://arxiv.org/html/2502.20914v1#S2.SS3) <d-cite key="meloux2025identifiable"></d-cite>

<style>
  .explanation-figure, .explanation-figure img { scroll-margin-top: 5rem; }
  .explanation-figure img { display: block; width: 100%; height: auto; }
  @media (max-width: 999px) {
    #fig-parasite-features picture { display: block; max-width: 32rem; margin-inline: auto; }
  }
  @media (min-width: 1000px) {
    #fig-parasite-features { grid-column: page; display: grid; grid-template-columns: subgrid; }
    #fig-parasite-features picture { grid-column: 1 / -1; }
    #fig-parasite-features figcaption { grid-column: text; }
  }
  .governor-schematic { display: block; width: 100%; height: auto; aspect-ratio: 620 / 229; border: 0; }
  .governor-controls { display: flex; align-items: center; gap: .7rem; margin: .15rem 0 .75rem; font: inherit; font-size: .94rem; line-height: 1.3; }
  .governor-controls[hidden] { display: none; }
  .governor-controls button { flex: none; min-height: 2.5rem; padding: .25rem .65rem; border: 1px solid currentColor; border-radius: .25rem; background: transparent; color: inherit; font: inherit; cursor: pointer; }
  .governor-controls button:focus-visible { outline: 2px solid currentColor; outline-offset: 3px; }
  @media print { .governor-controls { display: none; } }
  d-article figure > figcaption { color: var(--global-text-color); }
  .explanation-figure figcaption { margin-top: 0.5rem; font-size: 1rem; line-height: 1.5; }
  @media screen {
    html[data-theme="dark"] .explanation-figure { background-color: var(--global-bg-color); isolation: isolate; }
    html[data-theme="dark"] .mi-goal-diagram { filter: invert(1) hue-rotate(180deg); mix-blend-mode: screen; }
  }
</style>

<figure id="mi-goal-levels" class="explanation-figure">
  <img id="mi-goal-token" class="mi-goal-diagram" data-zoomable src="{{ '/assets/img/2027-04-30-explaining-llm-cognition/mi-intervention-square.svg' | relative_url }}" width="1240" height="646" alt="A square connects the full network to its proposed algorithm. Downward arrows set the outlined activations H and the variable Z they encode. Horizontal arrows decode both network runs.">
  <figcaption><strong>Figure 1. Two routes to the same counterfactual.</strong> Under the proposed mapping, the outlined activations <i>H</i> represent <i>Z</i>. With the input fixed, setting <i>H</i> and decoding the output should give the same <i>Y</i> as setting <i>Z</i> to the corresponding value.</figcaption>
</figure>

We see MI as a worthwhile scientific endeavour with practical uses. Goodfire and Rakuten used model activations to [detect personally identifiable information in messages to Rakuten’s AI agent](https://www.goodfire.com/research/rakuten-sae-probes-for-pii-detection) <d-cite key="nguyen2025rakuten"></d-cite>. The Qwen team compared the features activated by different benchmarks to [look for overlap and gaps in what they test](https://qwen.ai/blog?id=qwen-scope#evaluation-addressing-redundancy-and-gaps-in-test-samples) <d-cite key="qwen2026scope"></d-cite>. MI’s role in AI safety is more contested. Hendrycks and Hiscott [question how much reverse-engineering models can contribute to safety](https://ai-frontiers.org/articles/the-misguided-quest-for-mechanistic-ai-interpretability) <d-cite key="frontiers2025misguided"></d-cite>. Dario Amodei [argues that inspecting models could reveal risks before deployment](https://darioamodei.com/post/the-urgency-of-interpretability) <d-cite key="amodei2025urgency"></d-cite>, and Anthropic’s interpretability team reports [using model activations to look for signs of misalignment during training](https://transformer-circuits.pub/2026/priorities-update/index.html) <d-cite key="anthropic2026priorities"></d-cite>.

What we *do* want to is

- highlight some of the fundamental(?) problems of MI
- point out that MI is only one possible approach/framework in one explanatory paradigm
- discuss alternative explanatory paradigms
- draw parallels to other sciences

## 2. Is Reconstructing Computation Enough?

We have access to the full computations performed by LLMs, but they are simply too complex for us to understand directly. The dominant research programs in AI interpretability aim to solve this problem by finding simpler algorithmic descriptions of these computations. In particular, MI aims to identify meaningful abstract variables and reconstruct the algorithmic relationships between them. However, this is proving difficult. Interpretability methods can find seemingly meaningful structures in randomly initialized networks (Adebayo et al., 2018; Meloux et al., 2026) <d-cite key="adebayo2018sanity,meloux2026salmons"></d-cite>, while causal interventions can trigger compensatory mechanisms (McGrath et al., 2023) <d-cite key="mcgrath2023hydra"></d-cite> or activate pathways that are not used in the original computation (Makelov et al., 2024) <d-cite key="makelov2024illusion"></d-cite>.

There are also difficulties in establishing what constitutes a valid computational explanation. Multiple circuits and algorithms can satisfy the same validation criteria (Méloux et al., 2025) <d-cite key="meloux2025identifiable"></d-cite>. [Figure 2](#fig-xor-explanations) shows the result for a network with six hidden neurons. Its task is XOR, which returns 1 when its two inputs differ and 0 when they match.

<figure id="fig-xor-explanations" class="explanation-figure">
  <picture>
    <source media="(max-width: 600px)" srcset="{{ '/assets/img/2027-04-30-explaining-llm-cognition/xor-explanations-mobile.svg' | relative_url }}" width="610" height="1316">
    <img data-zoomable loading="lazy" src="{{ '/assets/img/2027-04-30-explaining-llm-cognition/xor-explanations.svg' | relative_url }}" width="1130" height="738" alt="Across two formulas for XOR, 159 minimal mappings to neurons pass every tested intervention. Separately, 85 subnetworks compute XOR on their own. In one of them, the same pair of neurons can represent OR and NAND, or AND and NOR.">
  </picture>
  <figcaption><strong>Figure 2. One XOR network admits multiple computational explanations.</strong> For each formula, several mappings of gates to neurons passed every tested interchange intervention. The upper diagrams mark NAND with rectangles and OR with ovals. The lower search found subnetworks that computed XOR on their own. The table shows two ways to interpret the same neurons in the outlined circuit’s first hidden layer. Adapted from <a href="https://arxiv.org/html/2502.20914v1#S3.F2">Méloux et al. (2025), Fig. 2</a> (<a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>).</figcaption>
</figure>

Causal alignments can also be vacuous or rely on spurious pathways (Sutter et al., 2025, 2026) <d-cite key="sutter2025dilemma,sutter2026parasite"></d-cite>. [Figure 3](#fig-parasite-features) shows how a spurious pathway can appear in a test of subject–verb agreement.

<figure id="fig-parasite-features" class="explanation-figure">
  <picture>
    <source media="(max-width: 999px)" srcset="{{ '/assets/img/2027-04-30-explaining-llm-cognition/parasite-agreement-sutter-stacked.png' | relative_url }}" width="924" height="1952">
    <img data-zoomable loading="lazy" src="{{ '/assets/img/2027-04-30-explaining-llm-cognition/parasite-agreement-sutter.svg' | relative_url }}" width="2400" height="749" alt="A shows prompts in a model’s hidden space. B shows separate interventions on number and gender. In C, moving between masculine and feminine inputs crosses a singular–plural output boundary, making subject gender appear to control verb number.">
  </picture>
  <figcaption><strong>Figure 3. An intervention can make subject gender appear to control verb number.</strong> Panel A shows prompts in a hypothetical model’s activation space. In B, intervening on subject number changes verb number, and intervening on subject gender changes pronoun gender. In C, a parasite feature links a direction that distinguishes subject gender to a separate direction that steers the choice between <i>is</i> and <i>are</i>. Reproduced from <a href="https://arxiv.org/html/2611.26711v1#S1.F1">Sutter et al. (2026), Fig. 1</a> (<a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>).</figcaption>
</figure>

These difficulties are becoming well documented and give us reason to examine what we are trying to achieve with these methods. Clearly, complexity motivates abstraction, but that does not tell us what an abstraction should preserve or ignore. By seeking simpler algorithmic descriptions, we are making a further assumption: that the computational structure of a neural network is what we need to capture to explain its behavior. In fact, why should this form of abstraction be privileged over others? Other sciences have long faced the problem of explaining complex systems, and the emergence of new scientific fields has often gone hand in hand with the development of new explanatory paradigms. In the following, we consider several such systems and ask what explanations we might have obtained had we studied them using typical AI interpretability methods, and compare them with the explanations scientists ultimately developed.


## 3. Could mechanistic interpretability rediscover the explanations of other sciences?

In [*Can a Biologist Fix a Radio?*](https://pubmed.ncbi.nlm.nih.gov/12242150/), Lazebnik (2002) <d-cite key="lazebnik2002radio"></d-cite> asks whether the methods of molecular biology could produce a useful understanding of a radio.
[Jonas and Kording (2017)](https://pmc.ncbi.nlm.nih.gov/articles/PMC5230747/) <d-cite key="jonas2017microprocessor"></d-cite> later conducted a similar experimentation, applying methods from neuroscience to understanding the high-level principles of a microprocessor even under observational and causal access to the transistor-level system. Both answered fairly negatively.
We propose, as thought experiments, variations on these experiments: given a complex system and full experimental access to its internal processes, would the research program of AI interpretability lead us to discover the scientific explanations we have come to favor for that system?

By a *privileged explanation* we mean the kind of answer a paradigm seeks to a particular question. In MI, this is usually an algorithm over representations and an account of how the network implements it.

### The Watt governor: dynamical explanation

Consider the Watt governor, which regulates the speed of a steam engine by adjusting its throttle valve. Using the tools of MI, we could identify the variables involved in regulating engine speed and reconstruct their causal relationships. We could even discover a negative feedback mechanism and could validate this description by intervening on the position of the arms or the opening of the valve. But negative feedback does not guarantee stability: a governor may successfully regulate engine speed or cause increasingly large oscillations, even though its causal organization remains the same.

Maxwell approached the problem by studying differential equations and deriving mathematical conditions for stability. At a fixed load, the engine speed, the angle of the arms, and the rate at which that angle changes together define the state $x$. A **system of coupled differential equations** $\dot{x}=f(x)$ describes how this state changes. Near an equilibrium we can linearize the equations. A small disturbance decays if every eigenvalue of the linearized system has negative real part ([Figure 4](#fig-dynamical-explanation)). The resulting theory explains the behavior of an entire class of governors without requiring a description of their particular mechanisms. [Maxwell (1868)](https://www.damtp.cam.ac.uk/user/gold/pdfs/teaching/old_literature/Maxwell1868.pdf) <d-cite key="maxwell1868governors"></d-cite>

<figure id="fig-dynamical-explanation" class="explanation-figure">
  <object id="watt-governor-diagram" class="governor-schematic" data="{{ '/assets/img/2027-04-30-explaining-llm-cognition/watt-governor.svg' | relative_url }}" type="image/svg+xml" width="1240" height="458" role="img" aria-label="An engine-driven spindle turns two hinged weights. As speed rises, they swing out and lift a sleeve. A linkage partly closes the steam valve, slowing the engine." tabindex="-1">
    <img src="{{ '/assets/img/2027-04-30-explaining-llm-cognition/watt-governor.svg' | relative_url }}" width="1240" height="458" alt="An engine-driven spindle turns two hinged weights. As speed rises, they swing out and lift a sleeve. A linkage partly closes the steam valve, slowing the engine.">
  </object>
  <div class="governor-controls" hidden>
    <button type="button" aria-controls="watt-governor-diagram">Play animation</button>
    <span aria-live="polite" aria-atomic="true">Steady speed</span>
  </div>
  <img data-zoomable loading="lazy" src="{{ '/assets/img/2027-04-30-explaining-llm-cognition/paradigm-dynamics.svg' | relative_url }}" width="1240" height="284" alt="Two simulations use the same initial speed increase and the same time and speed scales. Oscillations decay at lower feedback gain and grow at higher gain. Dashed lines mark steady speed.">
  <figcaption><strong>Figure 4. How a Watt governor responds to a change in speed.</strong> As the engine speeds up, the spinning weights rise and partly close the steam valve. Less steam slows the engine. In the simulations, the same speed disturbance dies away at lower feedback gain and grows at higher gain.</figcaption>
</figure>
<script type="module" src="{{ '/assets/img/2027-04-30-explaining-llm-cognition/watt-governor.js' | relative_url }}"></script>

A dynamical perspective has already been applied to understanding recurrent neural networks, where [Sussillo and Barak (2013)](https://pubmed.ncbi.nlm.nih.gov/23272922/) <d-cite key="sussillo2013fixed"></d-cite> explain network behavior through the organization of fixed points and the dynamics around them. In a language model studied by Geiping et al., the repeated computation is built into the architecture. For a fixed prompt representation $u$, the model applies the same block $F$ to its hidden state at each step, giving $h_{t+1}=F(h_t,u)$. Some token representations approached a fixed point, while others traced loops in a low-dimensional projection of their trajectories. [Geiping et al. (2025)](https://arxiv.org/html/2502.05171) <d-cite key="geiping2025recurrent"></d-cite>

### The ideal gas: statistical explanation

Imagine having access to a molecular simulation of a gas and trying to explain the pressure it exerts on its container. We could trace the contribution of individual particles, identify the collisions responsible for changes in pressure, and reconstruct how momentum is transferred through the system. But which of these causal relationships would we want to preserve in our explanation? Statistical mechanics dispenses with the identities and trajectories of individual particles.

For a monatomic ideal gas at equilibrium, pressure is related to the total kinetic energy $E$ by $PV = \frac{2}{3}E$, from which the ideal gas law can be derived. Here $E$ is the mean total kinetic energy of the particles. For $N$ particles at absolute temperature $T$, this mean is $\frac{3}{2}Nk_{\mathrm B}T$. Substitution gives the **equation of state** $PV=Nk_{\mathrm B}T$. The explanation accounts for why gases with vastly different microscopic configurations obey the same macroscopic law. Averaging over microscopic states is central to the explanation: the particular sequence of collisions that produces a given pressure is largely irrelevant to the relationship we are trying to explain. A computational reconstruction of this sequence, however accurate or compact, would miss this generality. [OpenStax, *Kinetic Theory*](https://openstax.org/books/college-physics-2e/pages/13-4-kinetic-theory-atomic-and-molecular-explanation-of-pressure-and-temperature) <d-cite key="openstax2022kinetic"></d-cite>

<figure id="fig-statistical-explanation" class="explanation-figure">
  <img data-zoomable loading="lazy" src="{{ '/assets/img/2027-04-30-explaining-llm-cognition/paradigm-statistical.svg' | relative_url }}" width="1240" height="314" alt="Two snapshots from the same gas show different molecular positions and velocities. An arrow labeled Average leads to the ideal gas law.">
  <figcaption><strong>Figure 5. From molecular motion to gas pressure.</strong> Averaging the momentum that molecules transfer to the walls gives the equilibrium pressure. For an ideal gas, this pressure depends on particle count <i>N</i>, volume <i>V</i> and temperature <i>T</i>.</figcaption>
</figure>

Consider giving an LLM several attempts at each problem on a benchmark. If it solves a particular problem with probability $p$ per attempt, the probability of failing $k$ independent attempts is $(1-p)^k$. For a fixed $p$ between zero and one, this probability falls exponentially with $k$. Across the benchmark, the rate of improvement also depends on how common the hardest problems are. Schaeffer et al. showed that if the distribution of success probabilities has a power-law tail near zero, the expected fraction of problems left unsolved can fall as a power law. [Schaeffer et al. (2025)](https://proceedings.mlr.press/v267/schaeffer25a.html) <d-cite key="schaeffer2025monkeys"></d-cite>

In a short dialogue, Tom asks “Is three more than two?” TinyModel’s two most probable next tokens are “Yes” (43.3%) and “No” (42.1%). <d-cite key="nabeshima2026tinymodel"></d-cite> The [interactive explorer](#tinymodel-contributions) shows how the hidden state after the third block contributes to the difference in their scores. In native coordinates, some terms favor “Yes” and others favor “No”. The same holds for sparse autoencoder (SAE) features and for the axes of a principal component analysis (PCA), although the positive and negative totals change. All three decompositions describe one hidden state. If we aligned an orthonormal basis with the difference between the tokens’ output weight vectors, one coordinate would account for the entire projection. An explanation analogous to the gas law would use a few statistics of hidden states to predict, for instance, how often the correct answer ranks first on new number comparisons.

<figure id="tinymodel-contributions" style="scroll-margin-top: 5rem">
  <iframe title="TinyModel explorer with an editable prompt and next-token contributions" src="{{ '/assets/html/2027-04-30-explaining-llm-cognition/index.html' | relative_url }}" loading="lazy" width="704" height="740" style="display: block; width: 100%; height: clamp(740px, 85vh, 800px); border: 0; border-radius: .4rem"></iframe>
  <figcaption><strong>Three decompositions of the same hidden state.</strong> For the initial prompt, “Yes” leads by 0.62 logits after the third block (“After block 2” in the explorer). In native coordinates, the terms that favor “Yes” contribute +7.57 logits and those that favor “No” contribute −6.95. The fourth block and the output bias narrow that lead to 0.027 logits. To recover the same 0.62 from the PCA coordinates, we add back the contribution of the mean hidden state used to center the data. For the SAE, we add the contributions of the decoder bias and the reconstruction error. Swap “three” and “two” and select <i>Run prompt</i> to see how the prediction and its contributions change. <a href="{{ '/assets/html/2027-04-30-explaining-llm-cognition/index.html' | relative_url }}">Open the explorer on its own.</a></figcaption>
</figure>

We can also study a distribution by asking a model the same question several times. If it gives several paraphrases of one answer, each wording can have low probability even when their combined probability is high. Farquhar et al. grouped answers by meaning, added the probabilities within each group, and computed the entropy of the resulting distribution. Their measure, *semantic entropy*, captures uncertainty about which answer the model will give. [Farquhar et al. (2024)](https://www.nature.com/articles/s41586-024-07421-0) <d-cite key="farquhar2024entropy"></d-cite>

### The Ising model: universality

One of the remarkable discoveries of statistical physics is that physically different systems, such as magnets and fluids, can obey the same scaling laws near their critical points. Suppose we successfully reverse-engineered both systems. We would recover different mechanisms, involving interactions between spins in one case and between molecules in the other. We could perhaps explain the behavior of each system separately, yet the fact that they exhibit the same critical behavior would remain unexplained.

Renormalization group theory addresses this question by progressively coarse-graining systems and studying how their descriptions change with scale. For the Ising magnet in [Figure 6](#fig-universality), we replace each block of nine spins with its majority spin and determine the effective interactions between the new spins. Systems with different microscopic interactions can converge towards the same fixed point, with their critical behavior determined by a few properties such as dimensionality and symmetry ([Batterman & Rice, 2014](https://doi.org/10.1086/676677) <d-cite key="batterman2014minimal"></d-cite>). Here, the object of explanation is a phenomenon shared across systems, and the theory explains why differences between their mechanisms do not matter. In this **renormalization-group argument**, the behavior of the interactions near the fixed point determines the critical exponents. One such exponent describes how quickly the correlation length grows as the temperature approaches its critical value. [Wilson (1982)](https://www.nobelprize.org/uploads/2018/06/wilson-lecture-2.pdf) <d-cite key="wilson1982renormalization"></d-cite>

<figure id="fig-universality" class="explanation-figure">
  <img data-zoomable loading="lazy" src="{{ '/assets/img/2027-04-30-explaining-llm-cognition/paradigm-universality.svg' | relative_url }}" width="1240" height="346" alt="Six of nine spins point up, so one up spin represents the block. Repeated rescaling takes the effective interactions of two critical systems toward the same fixed point.">
  <figcaption><strong>Figure 6. Different systems can share a critical exponent.</strong> Six up spins outvote three down spins, so one up spin represents the block. At criticality, repeated rescaling can take different systems toward the same fixed point, which determines their shared scaling exponents.</figcaption>
</figure>

Research on [neural collapse (Papyan et al., 2020)](https://arxiv.org/abs/2008.08186) <d-cite key="papyan2020collapse"></d-cite> similarly takes a geometric regularity observed across different neural networks as its object of investigation, with subsequent work deriving this geometry under simplified models of learning ([Zhu et al., 2021](https://proceedings.neurips.cc/paper/2021/hash/f92586a25bb3145facd64ab20fd554ff-Abstract.html) <d-cite key="zhu2021geometry"></d-cite>). For example, late in training the mean feature vectors for different classes approach an arrangement in which the distance between any two class means is the same.

Huajian Ruan et al. looked for a regularity of this kind in generated text. They varied the sampling temperature for several sizes of Qwen3 and measured how fluctuations in token embeddings were correlated across positions. This measure peaked near a characteristic temperature across the sizes they studied, which the authors interpret as evidence of a possible transition in generation. Whether the models share a critical exponent is a further question. [Ruan et al. (2026 preprint)](https://arxiv.org/abs/2606.06238) <d-cite key="ruan2026criticality"></d-cite>

### The Königsberg bridges: mathematical constraints

Why is it impossible to cross each of the seven bridges of Königsberg exactly once? An interpretability study of an agent attempting to solve the problem could reconstruct its planning algorithm and identify the decisions responsible for its failure. We could repeat this investigation across agents, discovering different strategies and different causes of failure.

Euler's explanation requires no knowledge of these agents or their computations. By representing the city as a graph, he showed that the connectivity of the bridges precludes a successful traversal: such a traversal requires at most two vertices of odd degree, whereas the Königsberg graph has four. The **impossibility proof** turns on a simple pairing. Each time the route visits an intermediate vertex, it uses one edge to enter and another to leave. Only the start and end of the route can have an unpaired edge. [Euler’s bridge paper](https://scholarlycommons.pacific.edu/euler-works/53/) <d-cite key="euler1741bridges"></d-cite> The explanation establishes the impossibility of success across all possible algorithms, including those we have yet to discover. Mathematical explanations of this kind have been extensively discussed in the philosophy of science ([Lange, 2016](https://academic.oup.com/book/4928) <d-cite key="lange2016cause"></d-cite>).

<figure id="fig-mathematical-constraints" class="explanation-figure">
  <img data-zoomable loading="lazy" src="{{ '/assets/img/2027-04-30-explaining-llm-cognition/paradigm-constraints.svg' | relative_url }}" width="1240" height="390" alt="The four land masses meet five, three, three and three bridges. All four counts are odd. A continuous walk has only two endpoints.">
  <figcaption><strong>Figure 7. Why no walk crosses each bridge exactly once.</strong> The numbers count bridges at each land mass. Every arrival needs a matching departure except at the start or finish. Four land masses have an odd count, and one walk has only two endpoints.</figcaption>
</figure>

In machine learning, theoretical results establishing the computational limitations of self-attention under architectural constraints provide a related form of explanation ([Hahn, 2020](https://aclanthology.org/2020.tacl-1.11/) <d-cite key="hahn2020attention"></d-cite>). Consider a hard-attention transformer with a fixed number of layers and heads, trained to predict whether a bit string contains an odd number of ones. Hahn showed in Corollary 2 that for any choice of weights we can find two sufficiently long strings that differ in just one bit and receive the same prediction. Since their parities differ, the model must be wrong on one of them.

### Efficient coding: explaining the emergence of representations

Neurons in the primary visual cortex respond selectively to edges of particular orientations. Interpretability methods could help identify these representations, determine how they are computed from visual inputs, and establish their causal role in subsequent visual processing. Such an investigation would tell us a great deal about how the visual cortex processes information, but would leave open a fundamental question: why is visual information organized into these particular features in the first place?

[Olshausen and Field (1996)](https://www.nature.com/articles/381607a0) <d-cite key="olshausen1996emergence"></d-cite> showed that representations resembling the receptive fields of these neurons emerge from learning sparse codes of natural images. They formulated this as an **optimization problem**. The same basis functions have to reconstruct many different image patches, and the objective penalizes both reconstruction error and the use of many active coefficients for a patch. The explanation follows from the statistical structure of the environment and the constraints of the encoding problem, without requiring a reconstruction of the biological mechanisms responsible for learning these representations.

<figure id="fig-efficient-coding" class="explanation-figure">
  <img data-zoomable loading="lazy" src="{{ '/assets/img/2027-04-30-explaining-llm-cognition/paradigm-efficient-coding.svg' | relative_url }}" width="1240" height="384" alt="Natural-image patches lead to schematic filters of different positions and orientations when a sparse code is fitted.">
  <figcaption><strong>Figure 8. Sparse coding favors oriented filters.</strong> Learning to reconstruct natural images with few active filters per patch favors localized, oriented shapes like those sketched here. <a href="https://www.deviantart.com/linolafett/art/Grass-01-434853879">Grass photograph by linolafett (CC0)</a>.</figcaption>
</figure>

*Toy Models of Superposition* illustrates how mechanistic interpretability can use an optimization argument. In one of Elhage et al.’s toy networks, two input features share a single hidden dimension. The trained weights show how the network encodes them. One feature contributes a positive value and the other a negative value. Why would training favor this code over devoting the dimension to just one feature? The authors compared the reconstruction errors of the two codes. When the features are rarely active together, the gain from recovering either feature on its own can outweigh the errors when both are active. As in the efficient-coding account of vision, the objective and the statistics of the inputs help explain which representation emerges. [Elhage et al. (2022)](https://transformer-circuits.pub/2022/toy_model/index.html#phase-change) <d-cite key="elhage2022superposition"></d-cite>

## 4. Conclusion

What these examples have in common is that the successful explanations involve a substantial inductive leap. Entire aspects of the system are ignored in favor of a few abstract properties. This involves a conceptual step that goes beyond the analysis and compression of experimental data, however extensive these data may be. Once formulated, these abstractions can account for a large body of experimental results and predict new ones.

We should continue our efforts to extract and compress information about neural computations. The question for AI interpretability is therefore how the knowledge gained in doing so can inform such productive inductive leaps.

### Takeaways

- Mechanistic interpretability can explain how a particular model computes an answer. Even a successful reconstruction can leave open why models with different mechanisms behave alike.
- What an explanation should preserve depends on the question. The examples from other sciences show how leaving out details can reveal a relationship that holds across many cases.
- What we learn about neural computations can suggest more general explanations. We can judge an abstraction by the observations it brings together and the new predictions it makes possible.
