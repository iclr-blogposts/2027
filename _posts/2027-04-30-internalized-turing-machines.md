---
layout: distill
title: Internalized Turing Machines
description: Multimodal large language models (MLLMs) operate as stateless controllers across calls, relying on external harnesses that pass working state through discrete text. Can we instead endow a frozen model with statefulness from within by treating memory as a latent extension of the controller? We introduce Internalized Turing Machines (ITM), a training-free paradigm that compacts multimodal context ahead of time into latent memory and executes read and write transitions in embedding space, improving accuracy while reducing query latency relative to external harnesses.
date: 2027-04-30
future: true
htmlwidgets: true
related_posts: false

# Anonymized for double-blind ICLR 2027 Blogposts Track review
authors:
  - name: Anonymous

bibliography: 2027-04-30-internalized-turing-machines.bib

toc:
  - name: "1. Background and Motivation"
    subsections:
      - name: "1.1 Related work in the lens of NTM"
  - name: "2. Our Design: Internalized Turing Machines"
  - name: "3. Cases of Context Management"
    subsections:
      - name: "3.1 Fits within the context window"
      - name: "3.2 Outside the context window limit"
      - name: "3.3 Multimodality across text, images, and videos"
  - name: "4. Conclusion"
    subsections:
      - name: "4.1 Contributions"
      - name: "4.2 Limitations and Future Work"

_styles: >
  @media (min-width: 1040px) {
    d-title,
    d-byline,
    d-article,
    d-appendix,
    distill-appendix,
    d-footnote-list,
    d-citation-list,
    distill-footer {
      grid-template-columns: [screen-start] 1fr [page-start kicker-start] 210px [middle-start text-start kicker-end] minmax(0, 710px) [text-end middle-end gutter-start page-end gutter-end] 1fr [screen-end] !important;
      grid-column-gap: 3.2rem !important;
    }
    d-title > *,
    d-byline > *,
    d-article > *,
    d-appendix > * {
      grid-column: text !important;
      min-width: 0 !important;
    }
    d-appendix > d-footnote-list,
    d-appendix > d-citation-list,
    d-appendix > distill-appendix {
      grid-column: screen !important;
    }
    d-appendix h3 {
      grid-column: page-start / text-start !important;
    }
    d-article d-contents {
      grid-column: page-start / text-start !important;
      grid-row: 1 / span 80 !important;
      position: sticky !important;
      top: 5.2rem !important;
      align-self: start !important;
      justify-self: stretch !important;
      width: 210px !important;
      padding: 0.25rem 1.15rem 0 0 !important;
      margin: 0 !important;
      display: block !important;
      border-right: 1px solid var(--global-divider-color) !important;
    }
    d-article d-contents nav {
      grid-column: auto !important;
    }
  }
  @media (max-width: 1039px) {
    d-title,
    d-byline,
    d-article,
    d-appendix,
    distill-appendix,
    d-footnote-list,
    d-citation-list,
    distill-footer {
      grid-template-columns: [screen-start] 20px [page-start kicker-start middle-start text-start] minmax(0, 1fr) [text-end middle-end gutter-start page-end gutter-end] 20px [screen-end] !important;
      grid-column-gap: 0 !important;
    }
    d-title > *,
    d-byline > *,
    d-article > *,
    d-appendix > * {
      grid-column: text !important;
      min-width: 0 !important;
    }
    d-appendix > d-footnote-list,
    d-appendix > d-citation-list,
    d-appendix > distill-appendix {
      grid-column: screen !important;
    }
    d-appendix h3 {
      grid-column: text !important;
    }
    d-article d-contents {
      grid-column: text !important;
      grid-row: auto !important;
      position: static !important;
      width: 100% !important;
      display: block !important;
      padding: 0.85rem 1.1rem !important;
      margin: 0 0 1.6rem 0 !important;
      border: 1px solid var(--global-divider-color) !important;
      border-radius: 8px;
    }
  }
  d-appendix,
  d-citation-list,
  d-footnote-list {
    overflow: visible !important;
  }
  d-citation-list .references,
  d-footnote-list ol,
  d-appendix ol {
    grid-column: text !important;
    width: 100% !important;
    max-width: 100% !important;
    min-width: 0 !important;
    margin-left: 0 !important;
    padding-left: 1.65rem !important;
    box-sizing: border-box !important;
    overflow-wrap: break-word !important;
    word-break: normal !important;
  }
  d-appendix li {
    overflow-wrap: break-word !important;
    word-break: normal !important;
  }
  d-article d-contents nav h3 {
    font-size: 0.74rem !important;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    margin: 0 0 0.75rem 0 !important;
    opacity: 0.65;
  }
  d-article d-contents nav div {
    font-size: 0.82rem !important;
    font-weight: 500 !important;
    line-height: 1.42 !important;
    margin-bottom: 0.46rem !important;
  }
  d-article d-contents nav ul {
    padding-left: 0.75rem !important;
    margin: 0 0 0.55rem 0 !important;
  }
  d-article d-contents nav ul li {
    font-size: 0.78rem !important;
    line-height: 1.38 !important;
    margin-bottom: 0.34rem !important;
  }
  .itm-fig-media {
    width: 100% !important;
    margin: 1.75rem 0 0 !important;
  }
  .itm-fig-media figure,
  .itm-fig-media picture,
  .itm-fig-media img,
  .itm-fig-media iframe {
    width: 100% !important;
    max-width: 100% !important;
    margin: 0 !important;
    display: block !important;
  }
  d-article .itm-fig-caption {
    width: 100% !important;
    max-width: 100% !important;
    margin: 0.62rem 0 1.95rem 0 !important;
    font-size: 0.84rem !important;
    line-height: 1.5 !important;
    color: #504945;
    text-align: left !important;
  }
  d-article .itm-fig-caption p {
    margin: 0 !important;
    font-size: 0.84rem !important;
    line-height: 1.5 !important;
  }
  d-article mjx-container[display="true"] {
    display: block !important;
    max-width: 100% !important;
    overflow-x: auto !important;
    overflow-y: hidden !important;
    padding: 0.2rem 0 !important;
    margin: 1.15rem 0 !important;
  }
  .procedure-card {
    width: 100% !important;
    border: 1px solid #e0e0dc;
    border-radius: 8px;
    background: #fafaf8;
    margin: 1.45rem 0 1.75rem !important;
    overflow: hidden;
  }
  .procedure-head {
    padding: 0.62rem 1rem;
    border-bottom: 1px solid #e5e5e2;
    background: #f3f3ef;
    font-size: 0.9rem;
    font-weight: 600;
    color: #282828;
  }
  .procedure-body ol {
    padding: 0.85rem 1.25rem 0.9rem 2.2rem !important;
    margin: 0 !important;
    font-size: 0.9rem !important;
    line-height: 1.58 !important;
    color: #282828;
  }
  .procedure-body li {
    margin-bottom: 0.46rem !important;
  }
  .procedure-body li:last-child {
    margin-bottom: 0 !important;
  }
  d-article table {
    display: table !important;
    width: 100% !important;
    max-width: 100% !important;
    border-collapse: collapse !important;
    margin: 1.25rem 0 0.75rem !important;
    font-size: 0.86rem !important;
    line-height: 1.44 !important;
    font-variant-numeric: tabular-nums;
  }
  d-article thead th {
    border-top: 1.5px solid #282828 !important;
    border-bottom: 1px solid #8d8d8d !important;
    padding: 0.48rem 0.55rem !important;
    font-weight: 600 !important;
    color: #282828 !important;
    background: #fafaf8;
  }
  d-article tbody td {
    border-bottom: 1px solid #ecece8 !important;
    padding: 0.42rem 0.55rem !important;
    color: #282828 !important;
  }
  d-article tbody tr:last-child td {
    border-bottom: 1.5px solid #282828 !important;
  }
  d-article h2 + h3 {
    margin-top: 0.75rem !important;
  }
---

## 1. Background and Motivation

Language models can be viewed as stateless machines that process each call independently, relying on the prompt to supply all relevant context. To handle inputs larger than a single prompt can hold cleanly, current agentic systems keep state outside the model in an external harness. Recursive Language Models (RLM) <d-cite key="zhang2026recursivelanguagemodels"></d-cite> and Context Language Models (CLM) <d-cite key="shao2026context"></d-cite>, for example, issue search queries, code filters, or workspace edits across turns and append the returned pieces to an active text prompt.

Neural Turing Machines (NTMs) <d-cite key="graves2014neuralturingmachines"></d-cite> offer a clear lens for how a stateless model becomes stateful. An NTM couples a neural **controller** to an addressable **memory** through **read** and **write** operations inside one continuous loop (Figure 1A). Modern multimodal large language models (MLLMs) scaled the controller while breaking that continuous boundary, moving memory and its read and write pathways outside the network behind discrete text and code interfaces (Figure 1B).

<div class="itm-fig-media">
  {% include figure.liquid path="assets/img/2027-04-30-internalized-turing-machines/ntm_taxonomy.svg" class="img-fluid" %}
</div>
<div class="caption itm-fig-caption" markdown="1">
  **Figure 1: From external discrete harnesses to Internalized Turing Machines.** **(A)** A Neural Turing Machine <d-cite key="graves2014neuralturingmachines"></d-cite> couples its controller and memory through continuous read and write operations. **(B)** Existing read pathways (**RAG** <d-cite key="lewis2020rag"></d-cite>, **RLM** <d-cite key="zhang2026recursivelanguagemodels"></d-cite>, **Cartridges** <d-cite key="eyuboglu2026cartridges"></d-cite>, **MeMo** <d-cite key="quek2026memo"></d-cite>) and write pathways (**CLM** <d-cite key="shao2026context"></d-cite>, **Weight-Space Programming** <d-cite key="takehi2026weightspace,mehta2026iwsp"></d-cite>) connect the controller (MLLMs) to external context across a discrete text or multi-turn boundary (blue). **(C)** **Internalized Turing Machines (ITM)** treat memory as a latent extension of the controller (MLLMs), keeping read and write operations in embedding space (orange).
</div>

<h3 id="1-1-related-work-in-the-lens-of-ntm">1.1 Related work in the lens of NTM</h3>

Grouping existing long-context and agentic systems into **read** pathways (how stored context enters the controller) and **write** pathways (how context is written into memory) clarifies where discrete boundaries remain (Figure 1B):

- **Read pathways.** Retrieval-Augmented Generation (RAG) <d-cite key="lewis2020rag"></d-cite> indexes context in continuous embedding space (orange), but exchanges discrete query strings and text chunks with the controller (blue). Recursive Language Models (RLM) <d-cite key="zhang2026recursivelanguagemodels"></d-cite> keep both storage and read operations discrete, storing raw text in an external environment and generating code or regular-expression filters across turns. Recent latent-memory methods move storage back into continuous states: **Cartridges** <d-cite key="eyuboglu2026cartridges"></d-cite> distills a corpus into a static prefix KV cache via gradient descent, and **MeMo** <d-cite key="quek2026memo"></d-cite> trains a secondary memory model queried in text across turns.
- **Write pathways.** Context Language Models (CLM) <d-cite key="shao2026context"></d-cite> give the controller explicit search, load, keep, and delete actions to edit a text workspace across turns, keeping both the write step and the stored context discrete. **Weight-Space Programming (WSP)** <d-cite key="takehi2026weightspace,mehta2026iwsp"></d-cite> generates discrete code or weight-patch programs (blue) that write task information directly into associative key-value structures inside a network's weights (orange) without backpropagation.

In each of these designs, the controller still interacts with memory across a discrete text boundary or a per-corpus training step. Passing state through text is effective when queries match surface words, but adds multi-turn overhead and narrows retrieval when evidence depends on indirect links or visual inputs. Inside the network, however, text, images, and videos already share a continuous representation space. This leads to our central question: *can we endow a frozen model with statefulness from within by treating memory as a latent extension of the controller itself?*

We explore this direction with **Internalized Turing Machines (ITM)** (Figure 1C). Ahead of time, one forward pass writes an input collection into a persistent latent memory consisting of top-block representations and closed-form linear block projections. At query time, the frozen model looks up relevant pieces in representation space, refines multi-hop lookups internally without emitting text, and fuses the selected representations across its blocks in a single pass. Using a single frozen multimodal backbone with zero gradient training across 18 text, image, and video benchmarks up to 1.04M tokens, ITM improves macro-average accuracy by 14.9 points over CLM and 22.0 points over RLM while reducing mean query latency by 10× and 27×.

## 2. Our Design: Internalized Turing Machines

Given an input context $$D = \{d_1, \dots, d_n\}$$ of text passages, document pages, or video segments, our goal is to turn a frozen multimodal model $$f$$ into a stateful system without updating its weights. We separate context perception from question answering: an ahead-of-time **write** pass compacts $$D$$ once into a persistent latent memory without seeing any question, and a query-time **read** pass receives only the user's question $$q$$ and answers in a single forward pass.

Modern hybrid backbones organize their layers into $$N$$ repeating **hybrid blocks** (Block 1 through Block N; in Qwen3.5-4B <d-cite key="yang2025gateddeltanet"></d-cite>, 32 layers form $$N = 8$$ four-layer blocks). Each block updates local sequential state through three recurrent Gated-DeltaNet layers and mixes information globally through one self-attention layer. ITM aligns its latent write and read operations directly with this block structure.

### Latent write: compacting context into $$(Z,\, \mathcal{G})$$

Ahead of time, one forward pass through $$f$$ encodes each piece $$d_i \in D$$ into its normalized top-block representations:

$$
Z = f(D) = \{Z_1, \dots, Z_n\}, \qquad Z_i \in \mathbb{R}^{L_i \times d}
$$

where $$L_i$$ is the token or visual-patch length of piece $$d_i$$ and $$d$$ is the hidden dimension. Writing memory at the top of Block N rather than caching intermediate attention keys and values is deliberate: intermediate keys and values depend on the cumulative recurrent history of earlier tokens and drift out of alignment over long streams, whereas top-block outputs $$Z$$ stay normalized, require only one vector per token (5.12 KB per token in bfloat16), and represent text, images, and videos in one shared space.

Storing top-block vectors $$Z$$ introduces one core tension between searching and reading. Searching works at Block N, where $$Z$$ and an encoded question $$Z_q = f(q)$$ share the same semantic space. Reading the selected pieces alongside $$q$$, however, requires feeding input embeddings into Block 1 and supplying full-document context inside each block.

Because every block adds its update onto the residual stream, both a position's Layer-0 input embedding and each block's normalized self-attention input remain linearly recoverable from its top-block vector $$\mathbf{z}_t$$ and immediate neighbors $$(\mathbf{z}_{t-1}, \mathbf{z}_{t+1})$$. During the same pass $$f(D)$$, we fit linear read-back maps $$\mathcal{G} = \{g_0, g_1, \dots, g_N\}$$ in closed form via ridge regression:

$$
g_b(\mathbf{z}_t) = \big[\mathbf{z}_t,\; \mathbf{z}_{t-1},\; \mathbf{z}_{t+1},\; 1\big]\mathbf{W}_b, \qquad b = 0, 1, \dots, N
$$

where $$\mathbf{W}_b \in \mathbb{R}^{(3d+1) \times d}$$. Here $$g_0$$ maps top-block vectors back to Layer-0 input embeddings, while $$g_1, \dots, g_N$$ recover the normalized self-attention input of each block $$1, \dots, N$$. Raw tokens, pixels, and KV caches are then discarded, leaving the latent memory $$\mathcal{K}(D) = (Z,\, \mathcal{G})$$.

<div class="itm-fig-media">
  <iframe src="{{ 'assets/html/2027-04-30-internalized-turing-machines/architecture_blocks.html' | relative_url }}" frameborder="0" scrolling="no" height="390px" width="100%"></iframe>
</div>
<div class="caption itm-fig-caption" markdown="1">
  **Figure 2: Architecture of an Internalized Turing Machine (ITM).** Ahead of time, one question-free pass writes context $$D$$ into latent memory $$(Z,\, \mathcal{G})$$. At query time, **Block N** looks up relevant pieces in $$Z$$, concatenates $$g_0(Z_S)$$ ahead of the query embeddings, and fuses $$g_b(Z_S)$$ before self-attention across all blocks $$1, \dots, N$$ in one forward pass.
</div>

### Latent read: lookup, bridge, and single-pass fusion

At query time, only the user's question $$q$$ enters the controller (Figure 2):

1. **Look up and bridge at Block N.** Passing $$q$$ through the model produces its top-block representation $$Z_q = f(q)$$, and cosine similarity against $$Z$$ selects top-matching pieces $$S_1 \subset \{1, \dots, n\}$$. For multi-hop questions where one piece points to another, concatenating $$g_0(Z_{S_1})$$ with the question's input embeddings $$E_q$$ and passing $$[\,g_0(Z_{S_1});\, E_q\,]$$ to Block N produces a continuous bridge query $$Z_{q'}$$ without decoding text, selecting additional pieces $$S_2$$ from $$Z \setminus S_1$$ to form $$S = S_1 \cup S_2$$.
2. **Concatenate at the input.** Mapping the selected pieces $$Z_S$$ back to Layer 0 via $$g_0(Z_S)$$ and placing them directly ahead of $$E_q$$ forms the readout input:

   $$
   H^{(0)} = \big[\,g_0(Z_S);\; E_q\,\big]
   $$

   To the frozen controller, $$H^{(0)}$$ has the exact form of a compact prompt containing only the selected pieces followed by the question.
3. **Fuse across every block.** Because $$g_0(Z_S)$$ maps each token back to a context-free Layer-0 embedding, we restore its document-level context inside every block $$b = 1, \dots, N$$ right before self-attention by blending the live normalized state $$U^{(b)}_S$$ on the retrieved positions with $$g_b(Z_S)$$:

   $$
   \widetilde{U}^{(b)}_S = (1 - \gamma)\,U^{(b)}_S + \gamma\,g_b(Z_S), \qquad b = 1, \dots, N
   $$

   with a small mixing weight $$\gamma \in [0, 0.08]$$ ($$\gamma = 0$$ when pieces come from separate beyond-window chunks). Self-attention then integrates the selected memory pieces with the question across every block and decodes the answer in one pass.

<div class="procedure-card">
  <div class="procedure-head" markdown="span">Algorithm 1 · Internalized Turing Machine (ITM)</div>
  <div class="procedure-body" markdown="1">

1. **Write ahead of time:** Run $$f(D)$$ once to compute top-block representations $$Z = f(D)$$, fit the closed-form linear maps $$\mathcal{G} = \{g_0, g_1, \dots, g_N\}$$, and store $$\mathcal{K}(D) = (Z,\, \mathcal{G})$$.
2. **Look up in $$Z$$:** Encode the question as $$Z_q = f(q)$$ at Block N and select top-matching pieces $$S_1$$ by cosine similarity.
3. **Bridge in latent space:** Pass $$[\,g_0(Z_{S_1});\, E_q\,]$$ to Block N to form a continuous bridge query $$Z_{q'}$$ without decoding text, expanding the selection to $$S = S_1 \cup S_2$$.
4. **Read in one pass:** Form $$H^{(0)} = [\,g_0(Z_S);\, E_q\,]$$, blend $$g_b(Z_S)$$ before self-attention in every block $$b = 1, \dots, N$$, and decode the answer.

  </div>
</div>

Figure 3 traces this execution on a multi-step query over 4,814 pieces compacted ahead of time into $$\mathcal{K}(D) = (Z,\, \mathcal{G})$$. Drag to rotate the 3D similarity surface, step through the four stages, or click any piece to inspect how the latent bridge state $$Z_{q'}$$ at Block N brings the second-hop piece into the readout sequence $$[\,g_0(Z_S);\, E_q\,]$$.

<div class="itm-fig-media">
  <iframe src="{{ 'assets/html/2027-04-30-internalized-turing-machines/knowledge_surface.html' | relative_url }}" frameborder="0" scrolling="no" height="555px" width="100%"></iframe>
</div>
<div class="caption itm-fig-caption" markdown="1">
  **Figure 3: Query-time interaction with an ahead-of-time latent memory $$\mathcal{K}(D) = (Z,\, \mathcal{G})$$.** Every point on the surface is a text piece from a 529k-token context compacted ahead of time. Stepping from Stage 1 to Stage 4 traces initial lookup $$Z_q = f(q)$$, latent bridge refinement $$Z_{q'}$$ at Block N, and input concatenation $$[\,g_0(Z_S);\, E_q\,]$$ fused across the hybrid blocks in one pass to emit the answer.
</div>

## 3. Cases of Context Management

To test internalized statefulness under controlled conditions, we hold a single frozen multimodal backbone fixed (Qwen3.5-4B, question-only query entry) and compare four ways of managing context: attending over the raw input in one prompt (Full Context), multi-turn external harnesses (RLM <d-cite key="zhang2026recursivelanguagemodels"></d-cite> and CLM <d-cite key="shao2026context"></d-cite>), and single-pass ITM. Every method receives the same raw context $$D$$ (with any pre-corpus copy of the question removed) and sees the question $$q$$ only at query time. For a fair baseline comparison on the same frozen model, RLM runs at recursion depth 1 over a Python REPL with batched sub-model calls across up to eight turns (five on visual tasks), and zero-shot CLM curates a 24k-token editable workspace via search, load, keep, and delete actions across up to eight turns (five on visual tasks) with hybrid prefix-cache reuse. Across 18 benchmark splits from 8k to 1.04M tokens <d-cite key="singhal2026ctc,bertsch2026oolong,ma2024mmlongbench,fu2025videomme"></d-cite>, ITM improves macro-average accuracy by 14.9 points over CLM and 22.0 points over RLM while reducing mean query latency by 10× and 27× to 2.2 seconds (Figure 4A).

These 18 splits span both single-query and multi-query settings. In 1-to-1 haystacks ($$(D_i, q_i)$$ in CTC-Bench <d-cite key="singhal2026ctc"></d-cite>), Stage 1 compacts each haystack $$D_i$$ without seeing $$q_i$$ before Stage 2 answers $$q_i$$. In 1-to-many collections ($$D_c \to \{q_{c,1}, \dots, q_{c,k}\}$$ across OOLONG-Real <d-cite key="bertsch2026oolong"></d-cite>, MMLongBench-Doc <d-cite key="ma2024mmlongbench"></d-cite>, and Video-MME <d-cite key="fu2025videomme"></d-cite>), Stage 1 compacts each transcript, multi-page PDF, or video **once** into $$\mathcal{K}(D_c) = (Z_c,\, \mathcal{G}_c)$$ and reuses that latent memory across all $$k$$ independent queries without re-reading $$D_c$$, whereas stateless baselines must re-prefill or re-search $$D_c$$ on every query. Figure 4B explains why storing top-block outputs $$Z = f(D)$$ is critical: cached intermediate layer KVs degrade past 100k tokens as recurrent history drifts, whereas $$(Z,\, \mathcal{G})$$ stays aligned from 16k out to 1.04M tokens.

<div class="itm-fig-media">
  {% include figure.liquid path="assets/img/2027-04-30-internalized-turing-machines/pareto_and_drift.svg" class="img-fluid" %}
</div>
<div class="caption itm-fig-caption" markdown="1">
  **Figure 4: Controlled comparison across 18 splits and state representation ablation.** **(A)** Macro-average score vs. mean query latency per question across all 18 text, image, and video splits on the same frozen backbone (0.661 at 2.2 s for ITM vs. 0.512 at 21.5 s for CLM and 0.441 at 59.2 s for RLM). **(B)** On HotpotQA, caching intermediate layer KVs degrades past 100k tokens due to recurrent state drift (0.204), whereas storing top-block representations $$(Z,\, \mathcal{G})$$ outperforms full-context attention at 16k (0.659 vs. 0.561) and 128k (0.663 vs. 0.476), holds steady at 512k (0.600), and reaches 0.492 at 1.04M tokens.
</div>

Because context bottlenecks shift with input length and modality, we organize the results along three regimes:

1. **Fits within the context window (Section 3.1):** Text contexts up to 171k tokens within the model's 262k window limit, testing whether latent lookup and all-block fusion reduce distraction relative to reading everything at once or searching through external text turns.
2. **Outside the context window limit (Section 3.2):** Text contexts from 411k to 1.04M tokens exceeding the 262k window limit, testing whether chunked ahead-of-time memory creation scales without recurrent state saturation.
3. **Multimodality across text, images, and videos (Section 3.3):** Visual document collections and videos up to 406k visual tokens where raw pixels offer no surface strings to search, testing whether shared top-block representations transfer the same latent loop across modalities.

<h3 id="3-1-fits-within-the-context-window">3.1 Fits within the context window</h3>

Table 1 compares all four methods on 8 within-window splits from CTC-Bench <d-cite key="singhal2026ctc"></d-cite> and OOLONG-Real <d-cite key="bertsch2026oolong"></d-cite>, covering needle retrieval, scientific and financial claims (SciFact <d-cite key="wadden2020scifact"></d-cite>, FiQA <d-cite key="maia2018fiqa"></d-cite>), open-domain and multi-hop QA (Natural Questions <d-cite key="kwiatkowski2019natural"></d-cite>, HotpotQA <d-cite key="yang2018hotpotqa"></d-cite>), and long dialogue transcripts. Two patterns stand out. First, even when the full input fits inside the 262k window, selecting pieces in $$Z$$ and fusing $$g_b(Z_S)$$ across all eight blocks improves 8-split mean accuracy over full-context attention by 8.9 points (0.743 vs. 0.654) at 23× lower query latency (2.0 s vs. 45.8 s). Second, the gap over both full-context reading and multi-turn text search widens as context length grows from 16k to 128k tokens: full-context accuracy drops on HotpotQA (0.561 to 0.476) while RLM and CLM spend 56.2 s and 20.7 s per question across external search turns, whereas ITM reaches 0.875 on 128k Natural Questions and 0.663 on 128k HotpotQA in one pass.

| Task | Tokens | Full Context | RLM | CLM | ITM |
| :--- | ---: | ---: | ---: | ---: | ---: |
| **CTC-Bench** | | | | | |
| Needle in a Haystack | 8k | **1.000** | 0.750 | **1.000** | **1.000** |
| Scientific Claims (SciFact) | 8k | **0.986** | 0.444 | 0.833 | 0.950 |
| Financial QA (FiQA) | 8k | 0.760 | 0.281 | 0.514 | **0.766** |
| Natural Questions (16k) | 16k | 0.583 | 0.500 | 0.542 | **0.792** |
| HotpotQA (16k) | 16k | 0.561 | 0.518 | 0.422 | **0.659** |
| Natural Questions (128k) | 130k | 0.625 | 0.542 | 0.583 | **0.875** |
| HotpotQA (128k) | 130k | 0.476 | 0.439 | 0.449 | **0.663** |
| **OOLONG-Real** | | | | | |
| Single-Session Dialogue Transcripts | 80k–171k | 0.245 | **0.295** | 0.235 | 0.235 |
| Mean Score (8 splits) | 8k–171k | 0.654 | 0.471 | 0.572 | **0.743** |
| Mean Query Latency (s) | — | 45.8 s | 56.2 s | 20.7 s | **2.0 s** |

**Table 1: Text benchmarks within the 262k context window ($$n=24$$ per split).** RLM and CLM run multi-turn external search and code loops (averaging 5.6 and 4.9 turns per question), whereas ITM answers in a single pass (one-time Stage-1 compaction averages 1.4 s on 8k–16k haystacks, 34.5 s on 128k haystacks, and 10.8 s per question when amortized across 4 questions per OOLONG-Real transcript).

<h3 id="3-2-outside-the-context-window-limit">3.2 Outside the context window limit</h3>

When a context $$D$$ exceeds the 262k window limit, single-pass full-context attention cannot run, and carrying recurrent DeltaNet states continuously across segments saturates recurrent memory (dropping 512k HotpotQA F1 to 0.092). Instead, during ahead-of-time memory creation we split $$D$$ into bounded chunks $$D^{(1)}, \dots, D^{(M)}$$ that each fit within the window, run $$f(D^{(m)})$$ from a fresh initial state with a 512-token boundary overlap from $$D^{(m-1)}$$ so split sentences keep local context, and concatenate the resulting top-block outputs $$Z^{(1)}, \dots, Z^{(M)}$$ into one latent memory $$Z$$. Because pieces retrieved from separate chunks do not share a common intermediate recurrent trajectory, query-time readout sets $$\gamma = 0$$ on multi-chunk builds and routes through the chunk-invariant Layer-0 map $$g_0(Z_S)$$ entering Block 1.

Table 2 evaluates this regime from 411k to 1.04M tokens. Because only matched pieces are mapped back to Block 1 (~1.9k active tokens on average, a 355× compression of $$D$$), ITM keeps query latency between 2.0 and 3.4 seconds even at one million tokens, outperforming multi-turn RLM and CLM across the beyond-window suite (0.631 vs. 0.491 and 0.474) while matching 5.4-turn RLM on 1.04M HotpotQA in one twentieth of the query time.

| Task | Tokens (Chunks) | RLM | CLM | ITM |
| :--- | ---: | ---: | ---: | ---: |
| **CTC-Bench** | | | | |
| Needle in a Haystack (512k) | 507k (4) | 0.375 | 0.750 | **0.875** |
| Natural Questions (512k) | 518k (4) | 0.750 | 0.708 | **0.917** |
| HotpotQA (512k) | 521k (4) | 0.492 | 0.338 | **0.600** |
| HotpotQA (1M) | 1.04M (8) | **0.494** | 0.338 | 0.492 |
| **OOLONG-Real** | | | | |
| Multi-Session Dialogue (8 Sessions) | 411k (3) | 0.376 | 0.428 | **0.484** |
| Multi-Session Dialogue (16 Sessions) | 858k (6–7) | 0.360 | 0.383 | **0.419** |
| Mean Score (6 splits) | 411k–1.04M | 0.474 | 0.491 | **0.631** |
| Mean Query Latency (s) | — | 71.5 s | 19.0 s | **2.5 s** |

**Table 2: Text benchmarks outside the 262k context window limit (411k to 1.04M tokens; single-pass full-context attention exceeds both the 262k window limit and GPU memory on every row).** ITM keeps active readout context near 1.9k tokens (355× smaller than $$D$$) and answers in 2.5 seconds per query (one-time Stage-1 compaction takes ~133 s at 512k, ~321 s at 1.04M, and 26–58 s per question when amortized across 4 queries per multi-session OOLONG-Real campaign).

<h3 id="3-3-multimodality-across-text-images-and-videos">3.3 Multimodality across text, images, and videos</h3>

Because text tokens, document images, and video frames all converge to the same top-block representation space at Block N, the same ahead-of-time memory creation and query-time loop transfer directly to visual contexts without OCR or text transcripts. Each multi-page PDF or video is compacted **once** ahead of time (1-to-many, serving 3 to 4 independent questions per visual collection) into $$(Z_c,\, \mathcal{G}_c)$$, scored directly against text queries $$Z_q = f(q)$$, mapped onto the input stream as continuous vision-encoder patch embeddings $$g_0(Z_S)$$ with 2D spatial coordinates preserved, and fused across all $$N$$ blocks on single-window collections. Across MMLongBench-Doc <d-cite key="ma2024mmlongbench"></d-cite> and Video-MME <d-cite key="fu2025videomme"></d-cite> (Table 3), ITM outperforms multi-turn Visual RLM and Visual CLM on every split at an order-of-magnitude lower query latency (0.542 vs. 0.423 and 0.329), improves within-window mean accuracy over full-context visual attention (0.572 vs. 0.518), and scales single-pass reading to 395-page PDFs and hour-long videos beyond the 262k window limit.

| Task | Visual Tokens | Full Context | Visual RLM | Visual CLM | ITM |
| :--- | ---: | ---: | ---: | ---: | ---: |
| **MMLongBench-Doc (ImageQA)** | | | | | |
| Document Pages & Charts (20–42 pages) | 17k | **0.452** | 0.086 | 0.344 | 0.436 |
| Long Document Collections (230–395 pages) | 406k | — | 0.313 | 0.125 | **0.411** |
| **Video-MME (VideoQA)** | | | | | |
| Short & Medium Videos (48 frames) | 23k | 0.583 | 0.417 | 0.667 | **0.708** |
| Long 30–60m Videos (320 HD frames) | 288k | — | 0.500 | 0.556 | **0.611** |
| Mean Score (4 splits) | 17k–406k | 0.518* | 0.329 | 0.423 | **0.542** (0.572*) |
| Mean Query Latency (s) | — | 3.0 s | 46.9 s | 26.7 s | **2.1 s** |

**Table 3: Multimodal evaluation across 1-to-many PDF document and video collections (3–4 independent questions per PDF or video).** Visual RLM and Visual CLM require ~9–11 model calls per question, whereas ITM compacts each visual collection once (averaging 2.0 s amortized per question on within-window PDFs/videos and 21.6 s on 288k–406k collections) and answers each query in 2.1 seconds. *Mean on the 2 within-window splits where single-pass full-context visual attention fits inside the 262k limit (0.572 ITM vs. 0.518 Full Context).

## 4. Conclusion

<h3 id="4-1-contributions">4.1 Contributions</h3>

Internalized Turing Machines reframe context management as endowing a frozen model with statefulness from within. Our central takeaways can be summarized in three points:

- **Memory as an extension of the controller (MLLMs).** Rather than storing working state outside the network behind discrete text prompts, we treat memory as a native latent extension of the controller itself, enabling richer interactions between the model and its context.
- **Read and write in embedding space.** Keeping both write operations (ahead-of-time top-block compaction and linear block projections) and read operations (query-time lookup and all-block fusion) in continuous embedding space lets context and memory communicate directly and efficiently across text, images, and videos.
- **Transforming multi-turn workflows into a single turn.** By internalizing search, multi-hop bridge refinement, and reading as continuous state transitions inside the model, multi-turn context management problems collapse into a single forward pass at an order-of-magnitude lower query latency.

<h3 id="4-2-limitations-and-future-work">4.2 Limitations and Future Work</h3>

Because our training-free prototype focuses on isolating internalized statefulness in its simplest form, it also opens up several promising directions for future work:

- **Dynamic and recursive block-level interactions.** Our current setup writes memory once at Block N and performs lookup from Block N while fusing projections across intermediate blocks. Allowing individual blocks to read from and write back to $$(Z,\, \mathcal{G})$$ dynamically during inference could support recursive reasoning and adaptive computation depth inside a single pass.
- **Richer operational tools in latent space.** We currently instantiate read and write operations with simple deterministic functions, namely cosine similarity and closed-form linear maps. Exploring richer or learned latent operators, or selectively pairing latent transitions with external tools when exact symbolic computation is helpful, could broaden the range of tasks an ITM handles natively.
- **Cross-chunk alignment and modular memories.** On beyond-window inputs compacted in separate chunks, readout currently relies on the Layer-0 map $$g_0(Z_S)$$ rather than intermediate block fusion ($$\gamma = 0$$). Lightweight alignment maps across chunks or across specialist encoders could let a controller fuse latent memories seamlessly over long streams and diverse models.
