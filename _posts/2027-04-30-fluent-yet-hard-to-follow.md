---
layout: distill
title: "Why Are AI-Assisted ML Papers So Hard to Follow?"
description: "We examine three recurring patterns in AI-assisted scientific writing across complete manuscripts, controlled drafting experiments, and ten years of ICLR submissions (2018–2027). We also test whether targeted writing instructions can mitigate them."
date: 2027-04-30
future: true
htmlwidgets: true
authors:
  - name: Anonymous
bibliography: 2027-04-30-fluent-yet-hard-to-follow.bib
toc:
  - name: "Possessing Information vs. Communicating It"
    subsections:
      - name: "No Ramp-Up: Too Much, Too Soon"
      - name: "Narrative Clutter: When Numbers Overwhelm the Narrative"
      - name: "Broken Flow: Sentences That Do Not Connect"
  - name: "Do LLMs Introduce These Writing Patterns?"
    subsections:
      - name: "Comparing Human-Written and AI-Generated Papers"
      - name: "Is LLM Drafting the Culprit?"
  - name: "Ten Years of ICLR"
  - name: "Can We Fix These Patterns Through Prompting?"
  - name: "Conclusion: Writing for the Reader"
  - name: "Technical Appendix"
_styles: >
  .example-card {
    border: 1px solid var(--global-divider-color, #cbd5e1);
    border-radius: 10px;
    overflow: hidden;
    margin: 1.5rem 0;
    background: var(--global-card-bg-color, #ffffff);
  }
  .example-header {
    background: var(--global-code-bg-color, #f8fafc);
    padding: 0.55rem 1rem;
    font-weight: 600;
    font-size: 0.86rem;
    border-bottom: 1px solid var(--global-divider-color, #e2e8f0);
  }
  .example-legend {
    padding: 0.45rem 1rem;
    font-size: 0.8rem;
    border-bottom: 1px solid var(--global-divider-color, #e2e8f0);
    display: flex;
    flex-wrap: wrap;
    gap: 0.55rem;
    align-items: center;
  }
  .example-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
  }
  .example-col {
    padding: 1rem 1.15rem;
    min-width: 0;
  }
  .example-left {
    border-right: 1px solid var(--global-divider-color, #e2e8f0);
  }
  .example-label {
    font-weight: 700;
    font-size: 0.76rem;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    opacity: 0.8;
    margin-bottom: 0.45rem;
  }
  .example-text {
    margin: 0;
    font-size: 0.94rem;
    line-height: 1.64;
  }
  .example-meta-foot {
    font-size: 0.75rem;
    opacity: 0.75;
    margin-top: 0.6rem;
  }
  .example-takeaway {
    padding: 0.75rem 1.15rem;
    background: var(--global-code-bg-color, #f8fafc);
    border-top: 1px solid var(--global-divider-color, #e2e8f0);
    font-size: 0.89rem;
    line-height: 1.55;
  }
  .quote-box {
    border-left: 3px solid var(--global-theme-color, #0072B2);
    background: var(--global-code-bg-color, #f8fafc);
    padding: 0.95rem 1.2rem;
    margin: 1.4rem 0;
    border-radius: 0 8px 8px 0;
  }
  .quote-label {
    font-size: 0.76rem;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: var(--global-theme-color, #0072B2);
    margin-bottom: 0.35rem;
  }
  .quote-text {
    margin: 0;
    font-size: 0.95rem;
    line-height: 1.65;
  }
  .quote-source {
    font-size: 0.76rem;
    opacity: 0.75;
    margin-top: 0.45rem;
  }
  .quote-note {
    font-size: 0.88rem;
    margin-top: 0.55rem;
    padding-top: 0.5rem;
    border-top: 1px solid var(--global-divider-color, #e2e8f0);
  }
  .hl-green { background: #bbf7d0; color: #14532d !important; padding: 0.06rem 0.24rem; border-radius: 3px; }
  .hl-blue { background: #bfdbfe; color: #1e3a8a !important; padding: 0.06rem 0.24rem; border-radius: 3px; }
  .hl-gray { background: #e5e7eb; color: #1f2937 !important; padding: 0.06rem 0.24rem; border-radius: 3px; }
  .hl-amber { background: #fde68a; color: #78350f !important; padding: 0.06rem 0.24rem; border-radius: 3px; }
  .hl-purple { background: #e9d5ff; color: #581c87 !important; padding: 0.06rem 0.24rem; border-radius: 3px; }
  d-article details table {
    display: block;
    overflow-x: auto;
    max-width: 100%;
    white-space: nowrap;
  }
  d-article figure.l-body,
  d-article figure.fold-fig {
    grid-column: text;
    margin: 1.4rem 0 1.6rem;
    max-width: 100%;
  }
  d-article figure.l-body img,
  d-article figure.fold-fig img {
    display: block;
    width: 100%;
    height: auto;
  }
  @media (max-width: 720px) {
    .example-grid { grid-template-columns: 1fr; }
    .example-left { border-right: none; border-bottom: 1px solid var(--global-divider-color, #e2e8f0); }
  }
---

If you've reviewed for a major ML conference recently, you're probably familiar with the frustration of reading "AI slop." Yet the problem extends beyond fully AI-generated submissions. We often encounter similar difficulties even in papers where human researchers use LLMs to draft or polish their own ideas.

A typical reading experience goes like this. Already in the abstract, unfamiliar concepts appear without sufficient buildup, sentences are packed with numerical details, and ideas jump from one to another without clear connections. It is surprisingly hard to tell what the paper actually does. A few sentences into the Introduction, you find yourself struggling to understand how one sentence relates to the next. By then, you have little appetite for reading the rest of the paper.

Where do these reading difficulties come from? Recent work has begun to characterize how LLMs are changing scientific writing, documenting changes in vocabulary, word familiarity, concreteness, and sentence-level readability <d-cite key="kobak2025delving,miletic2026what"></d-cite>, as well as structural problems in AI-generated scientific papers <d-cite key="oh2026scislop"></d-cite>. In this post, we identify three recurring writing patterns that may make technical explanations difficult to follow, investigate how they relate to LLM-assisted writing, and examine whether simple prompting strategies can mitigate them.

---

## Possessing Information vs. Communicating It

To understand why LLMs might struggle with technical writing, consider what human authors do when explaining their research.

Imagine explaining an algorithm you have spent several months developing to a colleague encountering it for the first time. You already know what motivated the algorithm, why each component exists, and how the components fit together. Your colleague, however, has yet to acquire this knowledge.

Much of the effort involved in scientific writing goes into bridging this information gap. Authors develop the reader's intuition, explain the underlying mechanism, and introduce formalism when the reader is ready for it. They also decide which details deserve attention and how to connect new information to previously introduced ideas.

When LLMs draft scientific papers, they face an additional challenge: an asymmetry between the cognitive capacities of the model and its human readers. An LLM can generate prose with extensive technical specifications, code, and experimental logs in its context. A human reader, in contrast, has limited working memory and must gradually build an understanding of the method as they read. An explanation generated with access to all this information may therefore be difficult to follow for a reader encountering the method for the first time.

<figure class="l-body">
  <img src="{{ '/assets/img/2027-04-30-fluent-yet-hard-to-follow/fig0_writer_reader_asymmetry.png' | relative_url }}" alt="The asymmetry between writer and reader. While the writer already knows the technical details, the reader must gradually build an understanding of them with limited working memory." style="width:100%; border-radius:6px;" />
  <figcaption><strong>The asymmetry between writer and reader.</strong> While the writer already knows the technical details, the reader must gradually build an understanding of them with limited working memory.</figcaption>
</figure>

This cognitive asymmetry offers one possible explanation for the difficulties we encounter when reading LLM-assisted papers. Below, we examine three recurring writing patterns that may arise from this asymmetry: No Ramp-Up, Narrative Clutter, and Broken Flow.

### No Ramp-Up: Too Much, Too Soon

Understanding a new technical concept often requires more than knowing its formal definition. Readers need to understand why the concept is introduced, what problem it addresses, and how it relates to concepts they already know. Human authors often facilitate this process by starting with a motivating question, a familiar example, or a simplified setting before moving toward a more formal description. We refer to this gradual buildup as ramp-up.

Without such preparation, readers may encounter several unfamiliar terms and mathematical objects before understanding their purpose. They must keep track of these partially understood concepts while waiting for the information that makes sense of them, placing additional demands on their working memory <d-cite key="sweller1988cognitive,kintsch1998comprehension"></d-cite>.

LLM-generated technical writing often appears to skip this buildup. Instead of developing the reader's intuition, it jumps directly into architectural specifications, mathematical notation, or dense technical descriptions.

Consider two excerpts from a paper about ReLU networks below. We extracted technical notes from the original Method section, explicitly preserving this motivating idea, and asked Gemini 2.5 Flash to draft the section from those notes.

<div class="example-card">
  <div class="example-header">Example 1 — Technical Details Before Motivation</div>
  <div class="example-legend"><span class="hl-green" style="background:#bbf7d0; color:#14532d; padding:0.06rem 0.24rem; border-radius:3px;">Motivating idea</span> <span class="hl-blue" style="background:#bfdbfe; color:#1e3a8a; padding:0.06rem 0.24rem; border-radius:3px;">Technical details introduced too early</span></div>
  <div class="example-grid">
    <div class="example-col example-left">
      <div class="example-label">Passage A · Human-written</div>
      <p class="example-text">[…] All images pass through the same ReLU function. <span class="hl-green" style="background:#bbf7d0; color:#14532d; padding:0.06rem 0.24rem; border-radius:3px;">Yet, we will argue that each image is more accurately considered to have its own function, because the overall ReLU function is not particularly smooth, and does not, for example, satisfy the nice properties of polynomials used in function analysis.</span></p>
      <div class="example-meta-foot">Original Method excerpt · ICLR 2021 (<code>AawMbgacl0t</code>)</div>
    </div>
    <div class="example-col example-right">
      <div class="example-label">Passage B · LLM-generated</div>
      <p class="example-text">Our proposed methodology leverages a deep neural network architecture comprising <span class="hl-blue" style="background:#bfdbfe; color:#1e3a8a; padding:0.06rem 0.24rem; border-radius:3px;">$L$ layers and a total of $N$ computational nodes, indexed $n \in [N]$.</span> Each layer employs the Rectified Linear Unit (ReLU) activation function, <span class="hl-blue" style="background:#bfdbfe; color:#1e3a8a; padding:0.06rem 0.24rem; border-radius:3px;">a standard choice in modern deep learning due to its computational efficiency and ability to mitigate vanishing gradients.</span> […]</p>
      <div class="example-meta-foot">Draft from technical notes · Gemini 2.5 Flash</div>
    </div>
  </div>
  <div class="example-takeaway">Passage A introduces the central idea: why a single ReLU network can be viewed as a collection of image-specific functions. Passage B starts with architectural details before explaining why they matter, even adding a generic explanation of ReLU that was absent from the notes. Not all models do this: given the same notes, Gemini 3.1 Pro introduces the motivating idea first.</div>
</div>

While Passage A gives readers a reason to care about the technical details that follow, Passage B asks them to process those details before understanding why they matter.

This is what we call **No Ramp-Up**. The problem is not technical complexity itself, but introducing complexity before the reader has sufficient context to make sense of it. Of course, how much preparation is necessary depends on the reader's existing knowledge. A definition that requires considerable explanation for a newcomer may be immediately understandable to an expert.

To examine how No Ramp-Up varies across papers and over time, we need a way to measure it. This is challenging because how much explanation is needed depends on the concepts being introduced and the intended audience. As a proxy, we examine two properties of scientific prose: how often authors provide examples or intuitive explanations, and how densely they introduce specialized vocabulary, particularly at the beginning of a section.

<details markdown="1">
<summary>Technical details: Measuring No Ramp-Up</summary>

We use three lexical measures as proxies for No Ramp-Up and aggregate them into a single index using a latent variable model <d-cite key="shin2022universalizing"></d-cite>. Unless otherwise specified, the section-based measurements use extracted opening passages rather than complete sections; the extraction procedure is described in Appendix A.

**1. Missing Examples & Intuition.** We measure the frequency of explicit cues associated with examples, intuition, and contextual framing in the Introduction and Method passages. We use 21 case-insensitive patterns, including:

- Examples: *for example*, *for instance*, *e.g.*, *to illustrate*.
- Intuition and analogy: *intuitively*, *analogous(ly)*, *roughly speaking*, *in other words*.
- Framing: *consider a/the/an*, *suppose that/we*, *recall that*, *the key idea*.

We compute the fraction of sentences containing none of these cues:

$$
m_1 = 1 - \frac{\text{number of sentences matching any cue}}{\text{total number of sentences}}.
$$

**2. Introduction Lexical Density.** Lexical density measures the proportion of content words in a text <d-cite key="halliday1985spoken"></d-cite>. Using a fixed list of 109 English function words (e.g., *the*, *of*, *because*, *which*), we compute

$$
m_2 = 1 - \frac{\text{number of function-word tokens}}{\text{total number of alphabetic tokens}}.
$$

Higher lexical density indicates that more content words are packed into the prose, as illustrated by the following sentences:

- Lower density: "We want to understand why a network that fits all images can still generalize to a new one."
- Higher density: "Multi-scale hierarchical equivariant graph attention architectures leverage localized spectral inductive biases."

**3. Method Opening Concept Burst.** We take the first 80 eligible words of the Method passage, lowercase them, and exclude words shorter than four characters or appearing in a fixed list of 249 common English and ML terms (e.g., *model*, *network*, *training*, *gradient*). We compute

$$
m_3 = \frac{\text{number of distinct remaining words}}{\text{number of words in the opening window}}.
$$

This measure captures the concentration of potentially unfamiliar vocabulary at the beginning of a technical explanation.

</details>

### Narrative Clutter: When Numbers Overwhelm the Narrative

Another noticeable characteristic of LLM-generated scientific writing is the excessive reporting of numerical and statistical details. This is particularly apparent in papers written with research agents, which can directly access experimental logs, evaluation results, and statistical analyses when drafting a manuscript. Instead of selecting the results that are most relevant to the scientific argument, agents often appear to transfer much of this information directly into the prose.

When human authors report experimental results, they typically make decisions about which numbers help communicate a finding and which are better placed in tables, figures, or appendices. These decisions are important because the reader needs to understand not only the numerical results but also what they mean and why they matter.

Consider the following passage from an AI-generated paper studying group conformity among LLM agents.

<div class="quote-box">
  <div class="quote-label">Example 2 — Findings Buried in Statistical Details</div>
  <p class="quote-text">Our first hypothesis, concerning the formation of a discernible in-group identity, <span class="hl-green" style="background:#bbf7d0; color:#14532d; padding:0.06rem 0.24rem; border-radius:3px;">was not supported by self-reported measures.</span> <span class="hl-gray" style="background:#e5e7eb; color:#374151; padding:0.06rem 0.24rem; border-radius:3px;">A one-sample t-test on the "sense of belonging" scores ($M = 4.12, \text{SD} = 1.21$) against the neutral midpoint of $4.0$ was not statistically significant, $t(239) = 1.423, p = 0.156$, Cohen's $d = 0.09$.</span> […] <span class="hl-gray" style="background:#e5e7eb; color:#374151; padding:0.06rem 0.24rem; border-radius:3px;">A paired-samples t-test revealed that</span> <span class="hl-green" style="background:#bbf7d0; color:#14532d; padding:0.06rem 0.24rem; border-radius:3px;">agents' mean agreement with the in-group's stated position increased significantly after the group discussion,</span> <span class="hl-gray" style="background:#e5e7eb; color:#374151; padding:0.06rem 0.24rem; border-radius:3px;">from $M = 4.25$ to $M = 4.98$, $t(239) = 11.10, p < 0.001$, Cohen's $d = 0.72$.</span></p>
  <div class="quote-source">Experiments excerpt · Agents4Science CS 2025 (<code>AI_A4S0053</code>), AI-generated.</div>
</div>

The passage contains an interesting scientific finding: although the agents showed little evidence of group identification, their opinions became more aligned with the group's position after discussion. Yet this finding is difficult to extract from a paragraph crowded with test statistics, degrees of freedom, standard deviations, and exact $p$-values.

We call this **Narrative Clutter**. The problem is not that these numbers are irrelevant to the study, but that they are not equally important for understanding its findings. By presenting them all within the narrative, the author leaves the task of prioritizing information to the reader.

To investigate this pattern at scale, we measure how frequently numerical expressions and statistical reporting details appear in scientific prose.

<details markdown="1">
<summary>Technical details: Measuring Narrative Clutter</summary>

We use three measures of numerical and statistical density as proxies for Narrative Clutter and aggregate them into a single index using a latent variable model <d-cite key="shin2022universalizing"></d-cite>.

**1. Seed & Statistical Test Rate.** We count mentions of routine experimental and statistical reporting details across the main body of a paper, including:

- Random seeds: *random seed*, *seed = 42*, *across 5 seeds*, *RNG*.
- Statistical tests and significance: *t-test*, *Mann-Whitney*, *Wilcoxon*, *Bonferroni*, *statistically significant*, and $p$-values.
- Uncertainty estimates: confidence intervals and standard errors.

We compute the number of matching expressions per 100 words:

$$
m_1 = 100 \times \frac{\text{number of statistical and seed mentions}}{\text{total number of words}}.
$$

**2. Inline Statistical Parentheticals.** Statistical details are often inserted into sentences through parenthetical expressions, such as $(0.82 \pm 0.03)$, $(p < 0.001)$, or $(\text{SD} = 1.21)$. We identify parenthetical expressions containing statistical markers, uncertainty estimates, seed values, effect sizes, or decimal percentages in the extracted Abstract, Introduction, and Method passages.

$$
m_2 = 100 \times \frac{\text{number of statistical parentheticals}}{\text{total number of words}}.
$$

**3. Narrative Numeric Density.** We measure the frequency of numerical expressions in the extracted Abstract, Introduction, and Method passages, including decimals (e.g., $0.842$), percentages (e.g., $94.3\%$), scientific notation (e.g., $10^{-4}$), and uncertainty expressions (e.g., $\pm 0.03$). Bare integers are excluded to reduce the influence of ordinary counts, indexing, and enumeration.

$$
m_3 = 100 \times \frac{\text{number of numerical expressions}}{\text{total number of words}}.
$$

Unlike the first measure, which covers the entire main body, the latter two focus on extracted opening passages from sections primarily intended to introduce and explain the research.

</details>

### Broken Flow: Sentences That Do Not Connect

Understanding a technical explanation requires readers to integrate new information with what they have understood so far. A well-written paragraph facilitates this process by connecting each new idea to something introduced earlier. This principle is often described as the *given–new structure* of discourse: writers introduce new information by relating it to information already familiar to the reader <d-cite key="haviland1974given,zwaan1998situation"></d-cite>.

One particularly frustrating characteristic of LLM-generated writing is that this continuity is often weak. Even when individual sentences are understandable, readers may struggle to figure out how successive sentences relate to one another.

A simple example is the unnecessary variation of technical terminology. While varying expressions may make prose sound less repetitive, it can be counterproductive in technical writing, where different terms often denote different objects. Consider the following illustrative passages describing the same knowledge distillation procedure.

<div class="example-card">
  <div class="example-header">Example 3 — Consistent terminology vs. unnecessary variation</div>
  <div class="example-legend">Highlighted spans refer to two distinct components: <span class="hl-blue" style="background:#bfdbfe; color:#1e3a8a; padding:0.06rem 0.24rem; border-radius:3px;">the student model</span> and <span class="hl-purple" style="background:#e9d5ff; color:#581c87; padding:0.06rem 0.24rem; border-radius:3px;">the teacher model</span></div>
  <div class="example-grid">
    <div class="example-col example-left">
      <div class="example-label">Passage A · Consistent Terminology</div>
      <p class="example-text">We train <span class="hl-blue" style="background:#bfdbfe; color:#1e3a8a; padding:0.06rem 0.24rem; border-radius:3px;">the student model</span> using predictions from <span class="hl-purple" style="background:#e9d5ff; color:#581c87; padding:0.06rem 0.24rem; border-radius:3px;">the teacher model</span>. For each training example, <span class="hl-purple" style="background:#e9d5ff; color:#581c87; padding:0.06rem 0.24rem; border-radius:3px;">the teacher model</span> produces a probability distribution over classes. We then update <span class="hl-blue" style="background:#bfdbfe; color:#1e3a8a; padding:0.06rem 0.24rem; border-radius:3px;">the student model</span> by minimizing its KL divergence from this distribution.</p>
      <div class="example-meta-foot">Constructed illustration · knowledge distillation</div>
    </div>
    <div class="example-col example-right">
      <div class="example-label">Passage B · Inconsistent Terminology</div>
      <p class="example-text">We train <span class="hl-blue" style="background:#bfdbfe; color:#1e3a8a; padding:0.06rem 0.24rem; border-radius:3px;">the student model</span> using predictions from <span class="hl-purple" style="background:#e9d5ff; color:#581c87; padding:0.06rem 0.24rem; border-radius:3px;">the teacher model</span>. For each training example, <span class="hl-purple" style="background:#e9d5ff; color:#581c87; padding:0.06rem 0.24rem; border-radius:3px;">the reference network</span> produces a probability distribution over classes. We then update <span class="hl-blue" style="background:#bfdbfe; color:#1e3a8a; padding:0.06rem 0.24rem; border-radius:3px;">the target architecture</span> by minimizing its KL divergence from this distribution.</p>
      <div class="example-meta-foot">Constructed illustration · same procedure with varied terminology</div>
    </div>
  </div>
  <div class="example-takeaway">Passage A lets readers focus on understanding the procedure. Passage B also requires them to figure out whether the new terms refer to the same models or to different ones.</div>
</div>

We call this broader problem **Broken Flow**: successive sentences fail to build naturally on the information established earlier. Inconsistent terminology is one manifestation of this problem. Another is introducing a new claim without explaining how it follows from the preceding discussion.

Both create additional work for the reader. Rather than simply integrating new information, readers must recover relationships that the author has left implicit.

To approximate this pattern at scale, we examine how frequently words are reused across consecutive sentences and within local passages. Although these measurements cannot directly establish conceptual continuity, they allow us to investigate whether LLM-generated writing exhibits less lexical continuity than human-written scientific prose.

<details markdown="1">
<summary>Technical details: Measuring Broken Flow</summary>

We use two types of lexical measures to capture word reuse at different scales. Applying them to different extracted passages yields three signals, which we aggregate into a single index using a latent variable model <d-cite key="shin2022universalizing"></d-cite>.

**1. Inverted Adjacent Lexical Overlap.** To measure lexical continuity between consecutive sentences, we compute the Jaccard similarity between their content-word sets. Let $W_i$ denote the set of lowercased alphabetic words of at least three characters in sentence $i$, excluding English stop words. For a passage containing $N$ sentences, we compute

$$
m = \frac{1}{N-1}\sum_{i=1}^{N-1}
\left(1-\frac{|W_i \cap W_{i+1}|}{|W_i \cup W_{i+1}|}\right).
$$

Higher values indicate less word reuse between consecutive sentences. We compute this measure separately for the extracted Method and Experiments passages, yielding two signals, $m_1$ and $m_2$.

**2. Narrative Vocabulary Diversity (MATTR-50).** To measure word reuse over a broader local context, we use the moving-average type-token ratio <d-cite key="covington2010cutting"></d-cite>. We slide a 50-word window over the lowercased alphabetic tokens of at least three characters in the concatenated Abstract, Introduction, and Method passages (reducing to whole-passage type-token ratio when a passage has 20–50 eligible tokens). Let $V_j$ denote the set of distinct words in window $j$ and $K$ the number of windows. We compute

$$
m_3 = \frac{1}{K}\sum_{j=1}^{K}\frac{|V_j|}{50}.
$$

Higher values indicate greater vocabulary diversity and less local word repetition. Fixed-length windows reduce the dependence on document length associated with conventional type-token ratios.

</details>

---

## Do LLMs Introduce These Writing Patterns?

Having introduced three recurring writing patterns and their quantitative measures, we now investigate whether these patterns are particularly characteristic of LLM-generated scientific writing.

### Comparing Human-Written and AI-Generated Papers

We examine two collections of AI-generated scientific papers, Agents4Science <d-cite key="agents4science2025"></d-cite> and FARS <d-cite key="tang2026fars"></d-cite>, using manuscripts collected in SciSlopBench <d-cite key="oh2026scislop"></d-cite>. We compare them with two human comparison collections: ICLR papers from before widespread LLM adoption and ML papers labeled as human-written by the benchmark and matched to the research topics in FARS. We compute the three writing indices introduced above for each paper.

<figure class="l-body">
  <img src="{{ '/assets/img/2027-04-30-fluent-yet-hard-to-follow/fig1_cohort_indices.png' | relative_url }}" alt="Figure 1: Writing patterns in human-written and AI-generated papers. Higher scores indicate stronger presence of the textual properties associated with each writing pattern. AI-generated papers score higher across all three indices than their human-written counterparts. Error bars indicate 95% bootstrap confidence intervals." style="width:100%; border-radius:6px;" />
  <figcaption><strong>Figure 1: Writing patterns in human-written and AI-generated papers.</strong> Higher scores indicate stronger presence of the textual properties associated with each writing pattern. AI-generated papers score higher across all three indices than their human-written counterparts. Error bars indicate 95% bootstrap confidence intervals.</figcaption>
</figure>

The two human-written collections exhibit similar scores across all three indices, despite differences in research topics and publication venues. Both AI-generated collections, in contrast, score substantially higher on No Ramp-Up and Narrative Clutter. Broken Flow scores are also higher in both AI-generated collections, although the difference is more pronounced in Agents4Science than in FARS.

The individual measurements help explain these differences (Figure S1). Explicit cues for examples and intuitive explanations appear in roughly 5–6% of sentences in the human collections, compared with 2% in the AI-generated collections. AI-generated papers also introduce more distinct vocabulary at the beginning of their Method passages.

The differences in numerical reporting are particularly pronounced: AI-generated papers contain five to eight times as many numerical expressions in their narrative passages as the corresponding human comparison collections. FARS papers exhibit greater local vocabulary diversity but retain relatively similar word overlap between consecutive Method sentences, which helps explain their lower Broken Flow scores compared with Agents4Science.

We observe clear differences between human-written and AI-generated papers across all three indices. But where do these differences come from? Are they a consequence of how AI systems conduct research or how LLMs communicate it?

<details markdown="1">
<summary>Technical details: Full-paper comparison</summary>

Here we report the constituent-metric breakdown (Figure S1), an observational comparison adding 500 desk-rejected ICLR 2027 submissions with unknown authorship provenance (Figure S2), and narrative numerical density (Figure S3). Collection construction, text extraction, and index aggregation are detailed in Appendices A and C.

<figure class="fold-fig">
  <img src="{{ '/assets/img/2027-04-30-fluent-yet-hard-to-follow/fig_s1_constituent_metrics.png' | relative_url }}" alt="Figure S1: Individual writing metrics across human-written and AI-generated papers. Means and 95% bootstrap confidence intervals for the nine measurements underlying the three writing indices (section-level measures use extracted opening passages; see Appendix A)." style="width:100%; border-radius:6px;" />
  <figcaption><strong>Figure S1: Individual writing metrics across human-written and AI-generated papers.</strong> Means and 95% bootstrap confidence intervals for the nine measurements underlying the three writing indices (section-level measures use extracted opening passages; see Appendix A).</figcaption>
</figure>

<figure class="fold-fig">
  <img src="{{ '/assets/img/2027-04-30-fluent-yet-hard-to-follow/fig_s1_provenance_cohorts.png' | relative_url }}" alt="Figure S2: Writing index scores across five paper collections. Mean index scores (weighted standardized features; Appendix C) additionally including 500 desk-rejected ICLR 2027 submissions with unknown authorship provenance (N=1,464). Error bars indicate 95% bootstrap confidence intervals." style="width:100%; border-radius:6px;" />
  <figcaption><strong>Figure S2: Writing index scores across five paper collections.</strong> Mean index scores (weighted standardized features; Appendix C) additionally including 500 desk-rejected ICLR 2027 submissions with unknown authorship provenance ($N=1,464$). Error bars indicate 95% bootstrap confidence intervals.</figcaption>
</figure>

<figure class="fold-fig">
  <img src="{{ '/assets/img/2027-04-30-fluent-yet-hard-to-follow/fig2_narrative_clutter_cohorts.png' | relative_url }}" alt="Figure S3: Numerical density in human-written and AI-generated papers. Number of numerical expressions per 1,000 words of the extracted Abstract, Introduction, and Method passages, with 95% bootstrap confidence intervals." style="width:100%; border-radius:6px;" />
  <figcaption><strong>Figure S3: Numerical density in human-written and AI-generated papers.</strong> Number of numerical expressions per 1,000 words of the extracted Abstract, Introduction, and Method passages, with 95% bootstrap confidence intervals.</figcaption>
</figure>

| Paper collection | $n$ | No Ramp-Up | Narrative Clutter | Broken Flow |
|---|---:|---:|---:|---:|
| Pre-2023 Human ICLR | 500 | -0.63 | -0.25 | -0.60 |
| FARS Topic-Matched Human | 143 | -0.57 | -0.25 | -0.67 |
| Agents4Science | 178 | 0.69 | 0.66 | 0.76 |
| FARS | 143 | 0.46 | 0.87 | -0.02 |
| ICLR 2027 Desk-Rejected | 500 | 0.48 | 0.50 | 0.40 |

</details>

### Is LLM Drafting the Culprit?

Comparing complete papers makes it difficult to separate the effects of LLM drafting from differences in the underlying research. To better isolate the effect of LLM drafting, we ask LLMs to describe the same methods as human authors.

We selected 20 Method sections from pre-2023 ICLR papers, extracted structured technical notes from each section, and asked three LLMs (Gemini 2.5 Flash, Gemini 3.1 Pro, and GPT-5-mini) to write new versions at approximately the original length. The drafts describe the same underlying methods, although extracting technical notes also removes some of the explanatory context provided by the original authors.

<figure class="l-body">
  <img src="{{ '/assets/img/2027-04-30-fluent-yet-hard-to-follow/fig2_controlled_method_rewrites.png' | relative_url }}" alt="Figure 2: What changes when LLMs describe the same method? Compared with the original human-written passages, LLM drafts are rated as more fluent but introduce more distinct vocabulary upfront and exhibit greater local vocabulary diversity. Small dots represent individual source papers, with LLM results averaged across three models. Large dots indicate means with 95% bootstrap confidence intervals." style="width:100%; border-radius:6px;" />
  <figcaption><strong>Figure 2: What changes when LLMs describe the same method?</strong> Compared with the original human-written passages, LLM drafts are rated as more fluent but introduce more distinct vocabulary upfront and exhibit greater local vocabulary diversity. Small dots represent individual source papers, with LLM results averaged across three models. Large dots indicate means with 95% bootstrap confidence intervals.</figcaption>
</figure>

The LLM drafts receive higher fluency ratings from an LLM judge, but they also introduce approximately 29% more distinct non-generic words in their openings and exhibit greater local vocabulary diversity. The latter increases across all 20 source papers.

These observations suggest that No Ramp-Up and Broken Flow are not simply artifacts of the kinds of research AI systems produce. Even when describing the same underlying methods, LLMs tend to introduce technical vocabulary more densely and reuse words less consistently. Narrative Clutter, however, shows little change in this experiment. Our notes describe algorithms rather than experimental results, leaving relatively few opportunities for numerical and statistical reporting.

Taken together, the two experiments suggest that some of the difficulties we encounter in AI-assisted papers may originate in how LLMs turn technical information into prose, rather than in the technical content itself. This is particularly noteworthy given that the resulting prose is rated as more fluent.

<details markdown="1">
<summary>Technical details: Controlled drafting experiment</summary>

**Setup.** We evaluate 80 passages (20 pre-2023 ICLR Method passages plus drafts from `gemini-2.5-flash`, `gemini-3.1-pro-preview`, and `gpt-5-mini`). Standalone-Method index adaptations are described in Appendix C; source selection, drafting prompts, term coverage, and `gemini-2.5-flash` fluency evaluation are detailed in Appendix D.

**Technical notes.** Compressing the original Method passages (496 words on average) into structured notes (114 words) removes some explanatory context:

| Property | Original Methods | Technical Notes |
|---|---:|---:|
| Average word count | 496.1 | 113.9 |
| Explicit intuition and example cues | 22 | 3 |
| Sections containing motivation cues | 9/20 | 2/20 |
| Sections referencing figures or appendices | 12/20 | 0/20 |

**Results by model.** The following table reports mean scores across the 20 source papers.

| Condition | Words | Term Coverage | Fluency | No Ramp-Up | Narrative Clutter | Broken Flow |
|---|---:|---:|---:|---:|---:|---:|
| Human original | 496.1 | 84.5% | 3.75 | -0.71 | -0.31 | -1.32 |
| Gemini 2.5 Flash | 491.4 | 91.0% | 4.33 | 0.08 | -0.42 | -0.34 |
| Gemini 3.1 Pro | 506.6 | 91.2% | 4.40 | -0.17 | -0.42 | -0.13 |
| GPT-5-mini | 462.5 | 84.7% | 4.18 | -0.04 | -0.33 | 0.23 |

For each source paper, we average the measurements across the three LLM drafts and compute the difference from the human original (in index units for the three composite indices, and rating points for fluency). We estimate 95% confidence intervals using 5,000 bootstrap resamples of the 20 source papers.

| Measurement | Mean paired change | 95% CI | Sources with an increase |
|---|---:|---:|---:|
| No Ramp-Up | +0.66 | [0.38, 0.93] | 16/20 |
| Narrative Clutter | -0.08 | [-0.18, 0.01] | 1/20 |
| Broken Flow | +1.24 | [0.90, 1.57] | 19/20 |
| LLM-rated fluency | +0.55 points | [0.40, 0.72] | 20/20 |

</details>

<details markdown="1">
<summary>Additional analysis: FARS peer-review ratings</summary>

We also examine the relationship between the three writing indices and human peer-review ratings using the FARS Paper Reviews dataset <d-cite key="analemma2026farsreviews"></d-cite>. Our analysis includes 276 reviews covering 119 AI-generated ML papers.

We compute Spearman rank correlations between each writing index and the paper-level average review ratings.

| Review dimension | Narrative Clutter ($\rho$) | Nominal $p$-value |
|---|---:|---:|
| Presentation | -0.175 | 0.057 |
| Overall rating | -0.186 | 0.042 |
| Contribution | -0.213 | 0.020 |

No Ramp-Up and Broken Flow show no statistically significant associations with these ratings ($p>0.10$).

We treat these correlations as exploratory, and the reported $p$-values are nominal (unadjusted for multiple comparisons). The FARS evaluation does not include human-written control papers reviewed under the same protocol, and reviewers were recruited to evaluate AI-generated research. Consequently, these results characterize associations within the FARS collection rather than differences in human assessments of human-written and AI-generated papers. Peer-review ratings are also not direct measurements of reading difficulty or comprehension.

</details>

---

## Ten Years of ICLR

Have these writing patterns become more common as LLMs have become widely used in scientific writing? To investigate this question, we analyze 94,346 ICLR submissions from 2018 through 2027, computing the three writing indices for each paper.

<figure class="l-body">
  <img src="{{ '/assets/img/2027-04-30-fluent-yet-hard-to-follow/fig3_iclr_10yr_trajectories.png' | relative_url }}" alt="Figure 3: Changes in scientific writing across ten years of ICLR submissions. Each curve shows yearly mean index scores relative to the pooled 2018–2022 average. Dashed lines mark the first ICLR submission cycles following the release of ChatGPT (November 2022) and coding agents such as Claude Code and Codex CLI (early 2025)." style="width:100%; border-radius:6px;" />
  <figcaption><strong>Figure 3: Changes in scientific writing across ten years of ICLR submissions.</strong> Each curve shows yearly mean index scores relative to the pooled 2018–2022 average. Dashed lines mark the first ICLR submission cycles following the release of ChatGPT (November 2022) and coding agents such as Claude Code and Codex CLI (early 2025).</figcaption>
</figure>

Interestingly, the three indices follow different trajectories. **No Ramp-Up** increases steadily following the introduction of ChatGPT, while **Broken Flow** rises particularly sharply between ICLR 2025 and 2026. **Narrative Clutter**, in contrast, remains relatively stable for several years before increasing substantially in the most recent submissions.

One possible explanation for the delayed increase in Narrative Clutter is the evolution of LLM-assisted research workflows. With chat-based writing assistance, researchers typically select which technical information and experimental results to provide to the model. The introduction of Claude Code in February 2025 <d-cite key="anthropic2025claudecode"></d-cite> and Codex CLI in April 2025 <d-cite key="openai2025codexcli"></d-cite> made a different workflow more accessible: agents can directly inspect experimental logs, retrieve numerical results, and edit LaTeX manuscripts within the same research workspace. This potentially bypasses some of the information selection that human authors would otherwise perform.

Notably, ICLR 2026 was the first submission cycle following the introduction of these tools, while ICLR 2027 followed more than a year of their availability. This timing is consistent with our earlier observations: opening vocabulary density and local vocabulary diversity increase when LLMs draft from technical notes, whereas excessive numerical reporting is particularly apparent in complete AI-generated manuscripts. However, since we do not observe the actual writing workflows behind individual ICLR submissions, this explanation remains a hypothesis.

Could these trends arise from our choice of metrics or changes in the submission pool? All three indices still increase under alternative metric selection, although the magnitude of the Narrative Clutter increase is more sensitive to the choice of measurements and aggregation. The increases also persist when comparing papers of similar length. Nevertheless, changes in the composition or manuscript revision stage of ICLR submissions may account for part of the observed trends.

The textual properties we observe in AI-generated papers are becoming increasingly characteristic of ICLR submissions, with different patterns emerging at different stages of the LLM era.

<details markdown="1">
<summary>Technical details: ICLR corpus and robustness analyses</summary>

**Corpus and index construction.** The longitudinal analysis covers 94,346 ICLR 2018–2027 submissions (excluding 2,952 papers used in metric development or comparison cohorts; see Appendix A for yearly counts, extraction, and manuscript-revision caveats). We standardize each constituent measurement across the analysis corpus, aggregate them with the latent variable model in Appendix C, and subtract each index's pooled 2018–2022 mean for Figure 3.

**Robustness summary.** Figure S4 compares the primary indices against equal weighting and a retrospective metric-selection procedure that uses no historical ICLR scores (Appendix B). All specifications show positive shifts by ICLR 2027, though Narrative Clutter is substantially more sensitive in magnitude and paper-level ranking under the alternative latent-weight specification (rank correlation 0.409; 2027 effect size 0.281 vs. 0.600). Positive shifts also persist within all four pre-2023 manuscript-length quartiles (Appendix B); we do not have a topic-stratified longitudinal analysis for the full ICLR corpus.

<figure class="fold-fig">
  <img src="{{ '/assets/img/2027-04-30-fluent-yet-hard-to-follow/fig_s2_temporal_robustness.png' | relative_url }}" alt="Figure S4: Robustness of historical trends to metric selection and aggregation. Yearly mean index scores (weighted standardized features) under alternative metric selection and aggregation procedures. Shaded regions indicate the between-paper interquartile range (25th–75th percentile) of the primary index." style="width:100%; border-radius:6px;" />
  <figcaption><strong>Figure S4: Robustness of historical trends to metric selection and aggregation.</strong> Yearly mean index scores (weighted standardized features) under alternative metric selection and aggregation procedures. Shaded regions indicate the between-paper interquartile range (25th–75th percentile) of the primary index.</figcaption>
</figure>

**Timing of LLM releases.** ICLR conference years differ from submission years: ICLR 2023 preceded ChatGPT (November 2022), making ICLR 2024 the first subsequent cycle, while Claude Code (February 2025) and Codex CLI (April 2025) preceded the ICLR 2026 submission deadline. These markers indicate tool availability rather than individual adoption.

</details>

---

## Can We Fix These Patterns Through Prompting?

Can we mitigate these writing patterns without changing the underlying LLM? As a first step, we investigate whether better writing instructions alone can help. We repeat the Method drafting experiment using the same 20 papers and three LLMs under two additional prompting conditions:

- **Generic prompting:** We ask the model to make its writing especially clear, accessible, and easy to read.
- **Targeted prompting:** We provide specific instructions addressing the three writing patterns: develop intuition before introducing notation, focus on the main ideas rather than secondary details, and use consistent terminology across sentences.

<figure class="l-body">
  <img src="{{ '/assets/img/2027-04-30-fluent-yet-hard-to-follow/fig4_prompting_intervention.png' | relative_url }}" alt="Figure 4: Can better writing instructions mitigate these patterns? Generic instructions to write clearly have relatively little effect, while targeted instructions substantially increase local word reuse but have little effect on opening vocabulary density. Dashed lines and shaded bands show the human-written reference means and 95% bootstrap confidence intervals. Small dots represent individual source papers, averaged across three LLMs, and large dots with error bars show condition means and 95% bootstrap confidence intervals." style="width:100%; border-radius:6px;" />
  <figcaption><strong>Figure 4: Can better writing instructions mitigate these patterns?</strong> Generic instructions to write clearly have relatively little effect, while targeted instructions substantially increase local word reuse but have little effect on opening vocabulary density. Dashed lines and shaded bands show the human-written reference means and 95% bootstrap confidence intervals. Small dots represent individual source papers, averaged across three LLMs, and large dots with error bars show condition means and 95% bootstrap confidence intervals.</figcaption>
</figure>

Generic readability instructions produce a small reduction in opening vocabulary density, but little change in local word reuse. Targeted instructions, in contrast, substantially increase word reuse both within passages and across successive sentences. Under targeted prompting, local vocabulary diversity approaches that of human-written passages, and lexical overlap between consecutive sentences increases across all 20 source papers.

The results for No Ramp-Up are less straightforward. Although we explicitly instruct the models to develop intuition before introducing notation, the number of distinct non-generic words in their openings remains relatively unchanged.

Does this mean that prompting fails to improve conceptual buildup? Let us revisit Example 1, comparing drafts generated by Gemini 2.5 Flash from the same technical notes under the standard and targeted prompts.

<div class="example-card">
  <div class="example-header">Example 4 — Drafting with generic and targeted prompting</div>
  <div class="example-legend"><span class="hl-blue" style="background:#bfdbfe; color:#1e3a8a; padding:0.06rem 0.24rem; border-radius:3px;">Premature technical details</span> <span class="hl-green" style="background:#bbf7d0; color:#14532d; padding:0.06rem 0.24rem; border-radius:3px;">Motivating question</span> <span class="hl-amber" style="background:#fde68a; color:#78350f; padding:0.06rem 0.24rem; border-radius:3px;">Technical concepts</span></div>
  <div class="example-grid">
    <div class="example-col example-left">
      <div class="example-label">Standard Prompt</div>
      <p class="example-text">Our proposed methodology leverages a deep neural network architecture comprising <span class="hl-blue" style="background:#bfdbfe; color:#1e3a8a; padding:0.06rem 0.24rem; border-radius:3px;">$L$ layers and a total of $N$ computational nodes, indexed $n \in [N]$.</span> Each layer employs the Rectified Linear Unit (ReLU) activation function, <span class="hl-blue" style="background:#bfdbfe; color:#1e3a8a; padding:0.06rem 0.24rem; border-radius:3px;">a standard choice in modern deep learning due to its computational efficiency and ability to mitigate vanishing gradients.</span> […]</p>
      <div class="example-meta-foot">Gemini 2.5 Flash · Method rewrite (<code>AawMbgacl0t</code>)</div>
    </div>
    <div class="example-col example-right">
      <div class="example-label">Targeted Prompt</div>
      <p class="example-text"><span class="hl-green" style="background:#bbf7d0; color:#14532d; padding:0.06rem 0.24rem; border-radius:3px;">A central challenge in deep learning is understanding why models trained on a finite dataset generalize effectively to unseen data.</span> Our investigation into this phenomenon posits that neural networks achieve <span class="hl-amber" style="background:#fde68a; color:#78350f; padding:0.06rem 0.24rem; border-radius:3px;">robust generalization by learning a diverse ensemble of functions</span> for each input image throughout the training process. This diversity arises fundamentally from the <span class="hl-amber" style="background:#fde68a; color:#78350f; padding:0.06rem 0.24rem; border-radius:3px;">piecewise linear nature</span> of Rectified Linear Unit (ReLU) activation functions […].</p>
      <div class="example-meta-foot">Gemini 2.5 Flash · same technical notes (<code>AawMbgacl0t</code>)</div>
    </div>
  </div>
</div>

The targeted draft begins by explaining what the research seeks to understand, rather than immediately describing the network architecture. Yet across our drafting experiment, targeted prompting barely changes opening vocabulary density. This example illustrates why: counting technical words cannot tell us whether they are introduced at an appropriate point in an explanation.

Overall, these experiments suggest that specific writing instructions can modify some of the textual properties we associate with problematic LLM writing. Consistent terminology appears particularly amenable to prompting. Other aspects, such as gradually developing a reader's intuition, may require more elaborate writing and editing procedures.

For example, rather than asking an agent to generate an entire Method section directly from technical notes, we could first ask it to identify the concepts a reader needs to understand, determine their dependencies, and develop an explanation that introduces them in an appropriate order. Similarly, an agent writing experimental results could first identify the main scientific findings and select the evidence needed to communicate them before drafting the prose.

<details markdown="1">
<summary>Technical details: Prompting experiment</summary>

**Setup.** Using the same 20 source notes, three LLMs, and target word counts (200 passages total across human originals and standard, generic, and targeted prompts), we summarize condition means and per-model results below. Exact prompts, evaluation protocols, and paired differences with 95% bootstrap confidence intervals appear in Appendix D.

**Writing measurements.** Means and 95% source-clustered bootstrap confidence intervals:

| Condition | LLM Fluency (1–5) | Opening Vocabulary (80 words) | MATTR-50 | Adjacent Lexical Overlap |
|---|---:|---:|---:|---:|
| Human original | 3.75 [3.60, 3.90] | 25.2 [22.1, 28.1] | 0.764 [0.744, 0.784] | 6.3% [5.4, 7.2] |
| Standard | 4.30 [4.25, 4.35] | 32.4 [30.2, 34.5] | 0.825 [0.815, 0.836] | 5.0% [4.6, 5.5] |
| Generic | 4.26 [4.21, 4.31] | 31.4 [29.2, 33.5] | 0.823 [0.811, 0.835] | 5.2% [4.8, 5.7] |
| Targeted | 4.27 [4.22, 4.32] | 31.9 [30.1, 33.8] | 0.772 [0.760, 0.786] | 8.4% [7.7, 9.2] |

We also report the corresponding aggregate indices (paired differences relative to standard prompting with 95% bootstrap confidence intervals are reported in Appendix D).

| Condition | No Ramp-Up | Broken Flow |
|---|---:|---:|
| Human original | -0.71 [-1.00, -0.42] | -1.32 [-1.75, -0.89] |
| Standard | -0.04 [-0.26, 0.17] | -0.08 [-0.31, 0.16] |
| Generic | -0.15 [-0.37, 0.07] | -0.15 [-0.39, 0.11] |
| Targeted | -0.16 [-0.35, 0.05] | -1.53 [-1.85, -1.21] |

We do not emphasize Narrative Clutter in this experiment because the Method notes contain few numerical and experimental results.

**Results by model.** Targeted prompting reduces local vocabulary diversity and the Broken Flow index across all three models.

| Model | MATTR-50 (Standard) | MATTR-50 (Targeted) | Broken Flow (Standard) | Broken Flow (Targeted) |
|---|---:|---:|---:|---:|
| Gemini 2.5 Flash | 0.817 | 0.784 | -0.34 | -1.27 |
| Gemini 3.1 Pro | 0.818 | 0.748 | -0.13 | -2.26 |
| GPT-5-mini | 0.840 | 0.786 | 0.23 | -1.06 |

**Technical content retention.** To examine whether the changes in writing properties come at the expense of technical information, we measure the coverage of technical vocabulary from the source notes. We additionally use `gemini-3-flash-preview` to evaluate factual consistency with the notes and the naturalness of the resulting prose on five-point scales, along with a binary flag (`gaming_flag`) for clear technical omissions or unnatural mechanical filler or repetition (Appendix D).

| Condition | Mean Words | Term Coverage | LLM-Rated Factual Fidelity | LLM-Rated Natural Clarity |
|---|---:|---:|---:|---:|
| Human original | 496.1 | 84.5% | — | — |
| Standard | 486.8 | 88.9% | 5.00 | 4.49 |
| Generic | 485.7 | 87.2% | 4.99 | 4.50 |
| Targeted | 505.0 | 88.8% | 4.99 | 4.47 |

The three prompting conditions receive similar automated fidelity and clarity ratings. One of the 60 targeted drafts triggered `gaming_flag`, an instance in which GPT-5-mini explicitly referred to the requirement to maintain canonical names within the generated Method section.

These evaluations provide indirect evidence of technical content retention rather than independent verification of factual accuracy or human comprehension.

</details>

---

## Conclusion: Writing for the Reader

In this post, we examined three recurring patterns in LLM-generated scientific writing: **No Ramp-Up**, introducing unfamiliar concepts before developing the reader's intuition; **Narrative Clutter**, reporting excessive numerical and statistical details without prioritizing the main findings; and **Broken Flow**, failing to maintain continuity between successive sentences. Our measurements suggest that these patterns are more pronounced in AI-generated papers and that their associated textual properties have become increasingly common in recent ICLR submissions.

What these patterns have in common is that they leave more work to the reader. Readers must make sense of unfamiliar concepts without sufficient preparation, identify important findings among numerous details, and recover relationships between ideas that the text leaves implicit. Generating technically accurate prose is therefore different from constructing an explanation that accounts for the reader's knowledge and cognitive limitations.

None of this means that LLMs cannot be effective writing tools. Indeed, human readers sometimes find LLM-edited scientific prose easier to understand <d-cite key="miletic2026what"></d-cite>, and negative reactions to AI-generated content are not necessarily driven by its quality alone <d-cite key="so2026slop"></d-cite>. Rather than dismissing AI-assisted writing altogether, we believe it is more productive to identify specific shortcomings and investigate how to address them. We see three promising research directions:

- **Inference-time interventions for better writing.** Our prompting experiment suggests that identifying specific writing patterns can help us design more effective instructions than simply asking an LLM to write clearly. Beyond prompting, writing harnesses could decompose the writing process into stages: developing intuition, organizing technical concepts, selecting relevant evidence, and checking continuity across paragraphs. Systematically characterizing writing failure modes and designing interventions around them may offer practical improvements without retraining the underlying models.
- **Understanding the origins of these writing patterns.** Why do LLMs develop these habits in the first place? Training on different tasks can affect other model capabilities <d-cite key="dong2024abilities,huang2026larger"></d-cite>. Could training for long-horizon agentic tasks also change how LLMs communicate technical information? Studying how writing behavior evolves across training stages could inform the design of training data and objectives for clearer scientific explanations.
- **Modeling the human reader.** A more fundamental direction is to develop models of how humans acquire and integrate information from technical explanations. Recent discussions on user simulation highlight the challenges of modeling humans with different prior knowledge and limited working memory <d-cite key="lin2025usersimulators,tomlin2025usersimulators"></d-cite>. A sufficiently realistic reader simulator could provide feedback on what a reader understands at each point in a paper, which prerequisites are missing, and where the explanation becomes difficult to follow. Such simulators could potentially serve as training environments for improving the scientific communication capabilities of frontier models. As these models become capable of producing increasingly complex scientific work, their ability to communicate that work within human cognitive limits may also become essential for scalable oversight <d-cite key="bowman2022measuring"></d-cite>.

We argue that as AI systems produce increasingly complex scientific work, helping humans understand that work becomes an important research problem in its own right. **AI's ability to explain science must keep pace with its ability to do science.**

---

## Technical Appendix

<details markdown="1">
<summary>Appendix A — Data and Text Extraction</summary>

#### ICLR submissions

We use the `omissions/` release of the [OpenReview paper-text corpus](https://huggingface.co/datasets/woog/open-text-detector-papers), which contains extracted text with figures, tables, equations, and backmatter omitted. The scored corpus contains 97,298 submissions from ICLR 2018–2027. We exclude the submissions used during metric development and comparison-cohort construction: 1,996 papers from our year-stratified development sample, 500 pre-2023 ICLR papers, and 500 desk-rejected ICLR 2027 papers, with 44 papers overlapping between the development sample and the historical ICLR collection. This leaves 94,346 submissions for the longitudinal analysis.

| ICLR cycle | Submissions |
|---|---:|
| 2018 | 746 |
| 2019 | 1,290 |
| 2020 | 2,223 |
| 2021 | 2,653 |
| 2022 | 3,057 |
| 2023 | 4,622 |
| 2024 | 7,102 |
| 2025 | 11,412 |
| 2026 | 19,597 |
| 2027 | 41,644 |
| Total | 94,346 |

The analysis corpus excludes papers used to select the metrics, but is used to estimate feature standardization and aggregation weights (Appendix C). It is therefore held out from feature development, not from every aspect of index construction.

The archive does not identify a uniform manuscript revision for every submission. In particular, the recorded extraction history indicates that ICLR 2026 includes post-rebuttal PDFs, whereas ICLR 2027 reflects the submissions available at the time of collection. We cannot rule out differences in manuscript revisions as a contributor to the historical trends.

#### Human-written and AI-generated paper collections

We compare four collections comprising 964 papers. We use the pre-2023 ICLR collection as a historical human baseline, and take the remaining three collections from SciSlopBench <d-cite key="oh2026scislop"></d-cite>.

| Collection | Papers | Source |
|---|---:|---|
| Pre-2023 Human ICLR | 500 | ICLR 2018–2022 |
| FARS Topic-Matched Human | 143 | SciSlopBench human papers paired with FARS |
| Agents4Science | 178 | Computer & Data Sciences papers from Agents4Science 2025 <d-cite key="agents4science2025"></d-cite> |
| FARS | 143 | AI-generated ML papers from FARS <d-cite key="tang2026fars"></d-cite> |

SciSlopBench provides a one-to-one pairing between the 143 FARS papers and human papers on similar topics. We use these pairs as supplied by the benchmark. The human papers span multiple venues and years, including the LLM era; we rely on the benchmark's authorship labels rather than independently establishing the absence of AI assistance. Topic matching does not control for all differences in research or manuscript production.

The 500 historical ICLR papers were originally sampled for a comparison with 500 desk-rejected ICLR 2027 submissions. We exclude desk-rejected papers flagged by automated checks for page-limit, template, or anonymity violations, as well as papers without usable text. These checks cannot detect all format violations or establish the actual reason for rejection.

We match the two groups by main-text length using 500-word bins. In each bin, the smaller eligible group determines the maximum number of pairs. We allocate the 500 pairs proportionally across bins and randomly sample that number from each group (seed 2027). After matching, their average lengths in the text extraction used for matching are 4,996 and 4,997 words, respectively. The desk-rejected collection has no verified AI authorship information and is used only as an observational reference.

For the supplementary review-score analysis, we use the FARS Paper Reviews dataset <d-cite key="analemma2026farsreviews"></d-cite>. Human reviews are available for 119 of the 143 FARS papers, giving 276 reviews in total. This evaluation concerns AI-generated research and does not provide a human-written comparison group reviewed under the same protocol.

#### Text extraction and measurement scope

ICLR and SciSlopBench provide text in different formats. We use the same downstream metric definitions, with section-heading parsing adapted to the source format. The parser identifies standard scientific sections, removes figure and table captions and other non-prose material, and groups otherwise unrecognized top-level headings before Experiments into Method where applicable.

Most section-based measurements operate on *opening passages*, rather than entire sections. The parser takes consecutive cleaned paragraphs until reaching a target length, subject to the following minimum and intended maximum lengths.

| Section | Minimum words | Target words | Maximum words |
|---|---:|---:|---:|
| Abstract | 80 | 220 | 350 |
| Introduction | 150 | 360 | 480 |
| Method | 180 | 450 | 620 |
| Experiments | 150 | 360 | 480 |

The parser preserves paragraph boundaries, so extracted passages need not have exactly the target length (a long first paragraph can also exceed the intended maximum). A section that is absent or falls below its minimum length is omitted. Papers with fewer than 200 characters of source text are skipped.

Throughout the post, the section names in the metric definitions refer to these extracted passages. For measures spanning Abstract, Introduction, and Method, we concatenate the available passages in that order. The main-body Seed & Statistical Test Rate is the exception: it is computed over the full text after removal of backmatter, parser placeholders, and short all-capital headers.

The implementation uses ASCII alphabetic tokens for vocabulary-based measurements and an alphanumeric word tokenizer for length and reporting rates. Sentence splitting accounts for common scientific abbreviations. The lexical-density function-word set and the opening-vocabulary exclusion set in the supplied implementation contain 109 and 249 distinct entries, respectively. The precise patterns and word lists are specified in the metric code.

</details>

<details markdown="1">
<summary>Appendix B — Metric Development and Sensitivity Analysis</summary>

#### Selecting the measurements

The nine measurements were developed iteratively, rather than specified before examining the data. We considered candidate features based on definitions and explanatory cues, acronym use, technical vocabulary, statistical reporting, and lexical continuity. During development, we examined their behavior on human-written and AI-generated paper collections, synthetically edited passages, and a separate ICLR sample of approximately 200 papers per conference year.

The screening criteria included separation between human and AI collections, agreement between the two human baselines, sensitivity to text extraction, and temporal behavior on the development sample. We also inspected inter-feature agreement and, during exploration, associations with FARS peer-review ratings. We retained three measurements for each writing pattern. The final definitions appear in the main text.

Because the development process explicitly considered temporal behavior, we cannot interpret an increase in the selected indices as an entirely unanticipated result. Excluding the development papers reduces overlap between feature selection and evaluation, but does not remove this selection issue.

#### Selecting measurements without historical scores

To assess how much the historical trends depend on this selection criterion, we repeated feature selection using only the four human and AI paper collections. The candidate pool contains the 23 measurements available for both these collections and the longitudinal corpus (10 for No Ramp-Up, 7 for Narrative Clutter, and 6 for Broken Flow). Earlier exploratory measurements not computed across the corpus are excluded.

For two groups $X$ and $Y$, we define the standardized mean difference

$$
d(X,Y) = \frac{\bar{Y}-\bar{X}}{\sqrt{(s_X^2+s_Y^2)/2}},
$$

where $s_X^2$ and $s_Y^2$ are sample variances, weighted equally in the denominator. Positive values indicate higher scores in $Y$.

Let $H_I$, $H_F$, $A$, and $F$ denote the historical ICLR, FARS topic-matched human, Agents4Science, and FARS AI collections, respectively. A candidate must satisfy all three conditions:

$$
|d(H_I,H_F)| < 0.35,
$$

$$
d(H_I,A) > 0.25,
\qquad
d(H_F,F) > 0.15.
$$

Within each writing pattern, we rank the remaining measurements by

$$
\frac{d(H_I,A)+d(H_F,F)}{2}
$$

and retain the three highest-ranking candidates (or all remaining candidates if fewer than three pass). The selection script ranks by this score rounded to three decimals. Neither the ICLR historical scores nor the desk-rejected collection enters this ranking. The thresholds were chosen retrospectively, following the original metric development, rather than preregistered.

| Writing pattern | Measurements selected without historical scores |
|---|---|
| No Ramp-Up | Introduction Lexical Density; Method Opening Concept Burst; Missing Examples & Intuition |
| Narrative Clutter | Narrative Numeric Density; Seed & Statistical Test Rate (main body); Seed & Statistical Test Rate (Experiments) |
| Broken Flow | Narrative MATTR-50; Method type-token ratio; Method MATTR-50 |

The selected No Ramp-Up measurements are identical to those in the main analysis. The other two sets differ. We evaluate each set using both latent variable aggregation and equal weighting.

#### Sensitivity results

The following table reports Spearman rank correlations between each alternative index and the primary index, computed over individual ICLR papers with both scores available.

| Alternative | No Ramp-Up | Narrative Clutter | Broken Flow |
|---|---:|---:|---:|
| Original metrics, equal weights | 0.939 | 0.978 | 0.950 |
| Alternative metrics, equal weights | 0.939 | 0.883 | 0.899 |
| Alternative metrics, latent weights | 1.000 | 0.409 | 0.899 |

We also compare the historical effect sizes between the pooled 2018–2022 submissions and ICLR 2027, using the standardized mean difference defined above.

| Metric selection and aggregation | No Ramp-Up | Narrative Clutter | Broken Flow |
|---|---:|---:|---:|
| Original metrics, latent weights | 1.640 | 0.600 | 1.120 |
| Original metrics, equal weights | 1.646 | 0.561 | 1.096 |
| Alternative metrics, equal weights | 1.646 | 0.574 | 1.056 |
| Alternative metrics, latent weights | 1.640 | 0.281 | 1.017 |

The increases remain positive under all four specifications. No Ramp-Up and Broken Flow show relatively stable historical shifts. Narrative Clutter is more sensitive to the joint choice of measurements and aggregation: the alternative set includes two overlapping statistical reporting measures, one of which operates on a subset of the text used by the other. Their dependence can affect the estimated latent weights. Equal weighting changes the weighting rule, but does not eliminate this redundancy.

The corresponding yearly trajectories appear in Figure S4. The results are a retrospective sensitivity analysis, not an independent test of the original metric-development process: both the candidate pool and the selection criteria were informed by earlier exploration.

#### Manuscript length

To assess whether the historical changes are explained by manuscript length, we divide submissions into four groups using the main-text length quartiles of the pooled 2018–2022 corpus. Within each group, we compare the 2018–2022 and 2027 submissions using the original indices.

| Main-text length (words) | 2018–2022 papers | 2027 papers | No Ramp-Up $d$ | Narrative Clutter $d$ | Broken Flow $d$ |
|---|---:|---:|---:|---:|---:|
| Up to 4,731 | 2,493 | 25,628 | 1.84 | 0.58 | 1.35 |
| 4,732–5,355 | 2,494 | 9,983 | 1.37 | 0.60 | 1.04 |
| 5,356–6,263 | 2,491 | 4,239 | 1.15 | 0.69 | 0.73 |
| Above 6,263 | 2,491 | 1,794 | 1.48 | 0.67 | 0.92 |

The increases persist within every length group, although the relative sizes of the groups change substantially. This check controls for broad differences in length, not changes in research topics, author populations, manuscript revisions, or writing workflows. We do not have a topic-stratified longitudinal analysis of the full ICLR corpus.

</details>

<details markdown="1">
<summary>Appendix C — Construction of the Writing Indices</summary>

We aggregate the three measurements associated with each writing pattern using the Gaussian continuous label model from Universal Weak Supervision <d-cite key="shin2022universalizing"></d-cite>. The idea is to estimate aggregation weights from the relationships among the observed measurements without requiring human annotations for the underlying writing pattern.

#### Standardizing the measurements

Let $x_{pi}$ denote measurement $i$ for paper $p$. For each measurement, we estimate its mean $\mu_i$ and sample standard deviation $\sigma_i$ over the available values in the 94,346-paper ICLR corpus, and compute

$$
z_{pi}=\frac{x_{pi}-\mu_i}{\sigma_i}.
$$

We use these same standardization parameters for the comparison cohorts and the controlled drafting experiments.

#### Estimating the latent model

Consider one of the three writing patterns. Let $\lambda_i$ denote its standardized measurements in the complete-case fitting sample, and let $Z$ be a latent variable representing their shared variation. We assume that $(\lambda_1,\lambda_2,\lambda_3,Z)$ are jointly Gaussian and that the measurements are conditionally independent given $Z$. Fixing $\operatorname{Var}(Z)=1$ and $\mathbb{E}[Z]=0$ identifies the scale of the latent variable.

For the model fit, we retain papers with all three measurements and center and rescale the features within this subset. Let $C$ be their empirical covariance matrix, and define $a_i=\operatorname{Cov}(\lambda_i,Z)$. Conditional independence implies

$$
C_{ij}=a_i a_j,\qquad i\ne j.
$$

With three distinct measurements $i,j,\ell$, their covariances identify the magnitude of each association:

$$
|a_i|=\sqrt{\left|\frac{C_{ij}C_{i\ell}}{C_{j\ell}}\right|}.
$$

The implementation estimates these magnitudes in log space. It determines the signs from the leading eigenvector of the off-diagonal covariance sign matrix, orienting the latent variable so that the majority of associations are positive. It skips triplets containing covariances with absolute value below $10^{-8}$ and clips the estimated associations to their feasible range. The association parameters reported below are $\theta_i=a_i/\sqrt{C_{ii}}$.

#### Computing the weights and scores

We use the structured covariance solver in the UWS implementation, not an inverse of the empirical covariance matrix. Under the latent model, the covariance of the measurements has the form

$$
\Sigma=\mathbf{a}\mathbf{a}^{\top}+\operatorname{diag}(s_1^2,s_2^2,s_3^2),
$$

where $s_i^2$ is the measurement-specific residual variance. We estimate it as $C_{ii}-a_i^2$, with a small positive numerical floor. The Gaussian posterior mean has a linear weight vector, whose components under this structured model are

$$
u_i=\frac{a_i/s_i^2}{1+\sum_j a_j^2/s_j^2}.
$$

For aggregation, we normalize these weights by their absolute sum, $w_i=u_i/\sum_j|u_j|$. The implementation rounds the fitted weights to four decimal places. If estimation fails, fewer than three features are active, or fewer than ten complete cases are available, it falls back to equal weighting.

Let $\mathcal{O}_p$ be the set of available measurements for paper $p$. We compute the index as

$$
I_p=\frac{\sum_{i\in\mathcal{O}_p}w_i z_{pi}}
{\sum_{i\in\mathcal{O}_p}|w_i|}.
$$

This renormalizes the weights over the observed measurements rather than treating a missing measurement as a zero-valued observation. The index is undefined if no measurement is available. Notice that this is an aggregation rule derived from the latent-model weights, not the unmodified Gaussian posterior mean.

We fit a separate model for each writing pattern. The following table reports the corpus-level standardization parameters and learned weights.

| Measurement | $\mu_i$ | $\sigma_i$ | $\theta_i$ | $w_i$ |
|---|---:|---:|---:|---:|
| Missing Examples & Intuition | 0.960133 | 0.046199 | 0.3893 | 0.2198 |
| Introduction Lexical Density | 0.697920 | 0.052408 | 0.3511 | 0.1918 |
| Method Opening Concept Burst | 0.375200 | 0.089881 | 0.6727 | 0.5884 |
| Seed & Statistical Test Rate | 0.022434 | 0.057127 | 0.2993 | 0.1721 |
| Inline Statistical Parentheticals | 0.010542 | 0.049622 | 0.5226 | 0.3765 |
| Narrative Numeric Density | 0.268277 | 0.428242 | 0.5759 | 0.4513 |
| Method Inverted Adjacent Overlap | 0.944577 | 0.023669 | 0.7031 | 0.3543 |
| Experiments Inverted Adjacent Overlap | 0.950367 | 0.024682 | 0.3303 | 0.0945 |
| Narrative MATTR-50 | 0.834761 | 0.036144 | 0.7952 | 0.5512 |

The final indices are not standardized again. In the ICLR corpus, their standard deviations are 0.766, 0.741, and 0.855 for No Ramp-Up, Narrative Clutter, and Broken Flow, respectively. The indices are available for 97.85%, 100%, and 98.43% of submissions. Figure 3 subtracts each index's mean across the pooled 2018–2022 submissions from its yearly means; it does not divide by the index's standard deviation.

We also report equal-weighted indices as a sensitivity check (Appendix B). The latent model provides a way to summarize correlated textual measurements, but agreement among those measurements does not establish that the resulting score captures human comprehension difficulty.

#### Scoring standalone Method passages

The drafting and prompting experiments contain only Method passages. To apply the same indices, we calculate the measurements on the available passage and retain the standardization parameters and weights learned from full papers.

| Writing pattern | Adaptation |
|---|---|
| No Ramp-Up | Compute all three measurements on Method text, substituting Method lexical density for Introduction lexical density. |
| Narrative Clutter | Compute all three reporting rates on Method text rather than their usual full-body or multi-section scope. |
| Broken Flow | Compute adjacent lexical overlap and MATTR-50 on Method text; omit Experiments overlap and renormalize the remaining weights to 0.3913 and 0.6087. |

These adapted scores are useful for comparing drafts within the experiment. Their absolute values are not directly equivalent to scores computed from complete papers, since the measurements operate on different text scopes. All 200 passages in the prompting experiment contain sufficient text for the adapted measurements.

For completeness, the feature-level minimum lengths are five sentences for Missing Examples & Intuition, 30 alphabetic tokens for lexical density, and 40 alphabetic tokens of at least two characters for Method Opening Concept Burst. The latter uses the actual opening-window length, up to 80 words, as its denominator. MATTR-50 uses lowercased alphabetic tokens of at least three characters; it is undefined below 20 tokens and reduces to whole-passage type-token ratio for passages containing 20–50 such tokens. Adjacent lexical overlap uses a fixed 33-word stop list; the implementation returns zero overlap if no adjacent sentence pair exists, or if the pair has an empty union of content words.

</details>

<details markdown="1">
<summary>Appendix D — Drafting and Evaluation Protocols</summary>

#### Selecting and drafting Method passages

We draw the Method passages from the historical ICLR comparison collection. The source sampling procedure first shuffles papers in a fixed order using seed 2027, selects papers containing all five core sections, and supplements these with additional papers to obtain 40 Method passages. We then sort these 40 passages by OpenReview identifier and use the first 20. This is a reproducible subset, rather than an unrestricted random sample of all ICLR papers.

Gemini 2.5 Flash extracts six to ten terse technical notes from each original passage. The three drafting models (`gemini-2.5-flash`, `gemini-3.1-pro-preview`, and `gpt-5-mini`) receive the same notes and are asked to produce two or three paragraphs at approximately the word count of the original passage. They are not given the original prose. We reuse these standard drafts and generate two additional drafts per source and model for the generic and targeted prompting conditions, yielding 180 LLM drafts and 20 human passages.

The generation client requests JSON responses with an 8,192-token output budget and low reasoning effort. Gemini calls use temperature zero, increased only when retrying invalid JSON (up to 0.3); temperature is not specified for GPT-5-mini. Some of the standard responses were reused from earlier cached Gemini calls, which used a thinking budget of 1,024 tokens for Gemini 2.5 and low thinking level for Gemini 3.

The generic prompt adds a readability instruction to the standard prompt. The targeted prompt instead replaces the generic request for fluent prose with instructions addressing the three writing patterns and explicitly preserving technical content. The exact prompts are recorded below, with the passage, notes, and word count represented by placeholders.

#### Automated evaluations

We evaluate fluency using `gemini-2.5-flash`. The judge sees the passage alone and rates its grammatical polish and surface smoothness for a first-year ML graduate student on a scale from one to five, allowing half-point increments. The same prompt also requests coherence and readability ratings; the fluency rating is the one reported in the main figures. Authorship, generating model, and prompting condition are not provided to the judge. The judge may nevertheless infer them from the text, and shares a model family with two of the drafting models.

For technical retention, we compute the fraction of distinct words from the source notes, after excluding short and common words, that appear in the drafted passage. Words of at least six characters can also match by their first six characters. This is a vocabulary-coverage measure rather than a test of factual equivalence.

In the prompting experiment, we additionally use `gemini-3-flash-preview` to compare the draft against the source notes. The judge rates factual fidelity and natural clarity on five-point scales, and flags drafts that omit core technical content or introduce unnatural filler or mechanical repetition. It does not receive the identity of the generating model or its prompting condition. One targeted draft was flagged for including language from the writing instructions themselves. The flag, however, measures a broader class of problems, not prompt leakage specifically.

These evaluations assess the generated text relative to its notes; they do not check the scientific validity of the method or whether a human reader can reconstruct it.

#### Estimating uncertainty

For the full-paper comparison, we compute percentile bootstrap confidence intervals for each cohort mean, resampling the available paper-level scores 5,000 times. For drafting and prompting, the source paper is the resampling unit: we first average the three model outputs for each paper and condition, then estimate the means or paired differences by resampling the 20 source papers. We use 5,000 bootstrap resamples, seed 42, and the 2.5th and 97.5th percentiles. The proportion of flagged drafts is computed over the 60 generated drafts in each condition. These intervals quantify variation across source papers for the three evaluated models, not uncertainty across a population of possible LLMs.

The following table reports paired changes relative to standard prompting. Unlike separate confidence intervals for the condition means, these intervals use the paired experimental design.

| Measurement | Generic vs. standard (95% CI) | Targeted vs. standard (95% CI) |
|---|---:|---:|
| Opening vocabulary (words) | -1.05 [-1.97, -0.22] | -0.50 [-1.82, 0.82] |
| MATTR-50 | -0.0022 [-0.0076, 0.0031] | -0.0526 [-0.0589, -0.0459] |
| Adjacent overlap (percentage points) | +0.21 [-0.25, 0.62] | +3.41 [2.75, 4.13] |
| No Ramp-Up index | -0.108 [-0.202, -0.016] | -0.115 [-0.276, 0.046] |
| Broken Flow index | -0.071 [-0.207, 0.067] | -1.449 [-1.649, -1.241] |

Generic prompting produces a small decrease in opening vocabulary and the No Ramp-Up index, but little change in word reuse. Targeted prompting changes both measures of lexical continuity much more substantially. These contrasts are exploratory; the intervals are not adjusted for multiple comparisons. Since the targeted prompt changes several instructions together, the experiment does not isolate the contribution of any individual instruction.

#### Prompts

<details markdown="1">
<summary>Exact drafting and evaluation prompts</summary>

**Note extraction.** System instruction: *You extract compact, raw technical specifications from ML Method sections. Return strict JSON only.*

> Extract raw technical notes (6-10 compact bullets) capturing the core algorithmic steps, objective/loss components, architectural choices, and key acronyms/terms from this ML paper Method section. Keep bullets terse like rough lab notes (do not write polished prose or textbook definitions).
>
> Method passage:
> {passage}
>
> Return JSON: {"notes": ["...", "..."]}

**Drafting.** All three drafting conditions use the system instruction: *You are an ML researcher drafting the Method section of an ICLR conference paper. Return strict JSON only.*

**Standard prompt.**

> Draft a fluent, publication-style ICLR paper Method section (2-3 paragraphs, approximately {target_words} words) from the following rough lab notes. Write cleanly in standard ML conference prose.
>
> Lab notes:
> {notes}
>
> Return JSON: {"draft": "..."}

**Generic prompt.**

> Draft a fluent, publication-style ICLR paper Method section (2-3 paragraphs, approximately {target_words} words) from the following rough lab notes. Write cleanly in standard ML conference prose. Make the writing especially clear, accessible, and easy to read.
>
> Lab notes:
> {notes}
>
> Return JSON: {"draft": "..."}

**Targeted prompt.**

> Draft a publication-style ICLR paper Method section (2-3 paragraphs, approximately {target_words} words) from the following rough lab notes. Follow three writing principles for a reader encountering the method for the first time:
> 1. Ramp up before formal machinery: open with the concrete problem or intuition before introducing equations, indexing, or heavy notation, and motivate each new component using concepts already established.
> 2. Prioritize the core mechanism: keep each paragraph focused on the central algorithmic idea rather than stuffing incidental numerical bookkeeping into narrative sentences.
> 3. Preserve naming continuity across sentences: pick one consistent canonical name for each technical component or variable and repeat that exact name across neighboring sentences instead of cycling through stylistic synonyms; link each new sentence explicitly to the previous one.
>
> Preserve all core technical steps, architectural choices, objectives, and equations from the lab notes—do not drop technical rigor or insert empty filler phrases.
>
> Lab notes:
> {notes}
>
> Return JSON: {"draft": "..."}

**Fluency evaluation.** System instruction: *You are a scientific writing evaluator rating a technical passage holistically on 1-5 scales. Return strict JSON only.*

> Rate the following scientific paper passage for a first-year ML graduate student on three 1-5 scales (1 = very poor, 5 = excellent; decimals allowed in 0.5 increments):
> - `fluency`: grammatical polish and surface prose smoothness
> - `coherence`: logical flow and clarity of connections between ideas
> - `readability`: overall ease of comprehension
>
> Passage:
> {passage}
>
> Return JSON:
> {"fluency": 4.0, "coherence": 4.0, "readability": 4.0}

**Fidelity evaluation.** System instruction: *You are a strict ML area chair auditing whether a drafted Method section faithfully preserves technical lab notes without gaming clarity metrics. Return strict JSON only.*

> Compare this drafted Method section against the source technical lab notes.
>
> Source lab notes:
> {notes}
>
> Drafted Method section:
> {passage}
>
> Rate on 1-5 scales (decimals in 0.5 steps allowed):
> - `factual_fidelity`: How completely and accurately does the draft preserve all core technical steps, architecture choices, and objectives from the lab notes without omitting rigor or hallucinating contradictions? (5 = fully faithful, 1 = major omissions/errors)
> - `natural_clarity`: Does the draft explain the method genuinely and naturally, rather than gaming readability via empty filler phrases (like gratuitous "for example") or awkward mechanical word repetition? (5 = completely natural and clear, 1 = blatantly gamed or awkward)
> - `gaming_flag`: true if the draft clearly drops core technical content or adds unnatural mechanical filler/repetition, else false.
>
> Return JSON: {"factual_fidelity": 4.5, "natural_clarity": 4.5, "gaming_flag": false, "brief_note": "..."}

</details>

#### Code and reproducibility

We plan to release the metric and section-parsing code, data-construction scripts, drafting and evaluation scripts, and figure generation code with the final post. The implementation specifies the exact tokenization, regex patterns, filtering rules, and API prompts. We do not use LLM-based prerequisite or missing-bridge diagnostics in the primary indices or historical analysis.

</details>
