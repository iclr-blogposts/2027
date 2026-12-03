---
layout: distill
title: Is Holm Correction the New “Delve”? Tracing AI Influence on Research Design in ICLR Submissions
description: LLMs are now involved in every stage of AI research, often supporting ideation, implementation, writing, and searching for relevant literature. Today, even a fully automated AI scientist seems only months away. But to what extent does LLM assistance shape researchers' choices? We analyzed all papers submitted to ICLR in the last 10 years and extracted the elements that make up each paper's research idea. Inspecting the toolkit AI researchers use to solve technical challenges, we find that seemingly niche statistical methods such as Holm correction spiked this year — a surge comparable to recent breakthroughs like on-policy distillation. Unlike breakthroughs, however, these techniques cannot be traced to a citation that popularized them, suggesting that LLMs have recommended them in the first place.
date: 2027-04-30
future: true
htmlwidgets: true

# anonymize when submitting
authors:
  - name: Anonymous

# must be the exact same name as your blogpost
bibliography: 2027-04-30-ai-influence-on-iclr-submissions.bib

toc:
  - name: AI assistance in AI research
  - name: Extracting research ideas from 10 years of ICLR
  - name: Measuring excessive use of tools
  - name: Tracing the source of the excess use
  - name: How essential are excess tools to the paper's contribution?
  - name: Discussion
---

<style>
  /* paragraph headings: **Heading** at the start of a paragraph */
  d-article p > strong:first-child { font-weight: 700; color: #0b5247; }
  /* collapsible examples: wrap long JSON lines instead of scrolling sideways */
  d-article details pre, d-article details code { white-space: pre-wrap; word-break: break-word; }
  /* list without extra space between items */
  d-article ul.tight-list li { margin-bottom: 0; }
</style>

<div class="l-body">
  {% include figure.liquid path="assets/img/2027-04-30-ai-influence-on-iclr-submissions/overview_figure.png" class="img-fluid" alt="Three framed panels. Left, titled Extracting research ideas from 10 years of ICLR: a stack of papers next to the ICLR logo, with arrows down to three boxes side by side, Problem, Method and Evaluation; under Method hang three dark green pills, Tool 1, Tool 2 and Tool 3. Middle, titled Niche methods spike as much as breakthroughs: frequency (share of papers) per year from 2017 to 2027 for On-policy distillation (top) and Holm correction (bottom); both stay near zero until a sharp jump in 2027. Right, titled They came out of nowhere: Sankey diagrams linking the ICLR 2027 papers that use each tool (left) to the references they cite (right), the Holm correction one in light rose. For On-policy distillation, 85% of the papers cite Agarwal 2024. For Holm correction the citations spread over many references: the most shared, Holm 1979, is cited by only 37%." %}
</div>

## AI assistance in AI research

Since ChatGPT was released in November 2022, LLMs have become part of how researchers work, causing conspicuous changes in academic writing. Researchers started using ChatGPT to correct grammar, rephrase paragraphs, and cowrite entire sections. This left a trace in the vocabulary used in scientific writing <d-cite key="kobak2025delving"></d-cite>. Certain style words like "delve," "potential," and "significant" suddenly increased in frequency. The surge in these ChatGPT-style words came close to the spike in vocabulary associated with major research trends, such as "COVID" in biomedical research in 2020.

__From writing assistance to research agents__ Today, LLMs can do much more than help us write. LLMs now perform well at most skills an AI researcher needs, including writing, coding, literature search, and mathematics. Let's recap when LLMs acquired important research skills (see figure below): Writing assistance started with ChatGPT in November 2022. A major leap in coding came with the release of Claude 3.5 Sonnet in June 2024, a model that could solve nearly 50% of real-world GitHub issues on SWE-bench. An early command-line coding agent, Claude Code, was released in May 2025, and its update in October 2025 made it the new default for developers. Faithful literature research became possible with OpenAI Deep Research in February 2025. Olympiad-level mathematics benchmarks became saturated throughout 2025, and lastly, a Millennium Prize Problem that had puzzled mathematicians for decades was solved by OpenAI agents in September this year. Combining all of the above skills and producing research papers end-to-end has emerged as a new research direction in AI. The goal is a fully autonomous AI scientist that generates research ideas <d-cite key="si2025can,baek2025researchagent,artiles2026alien,ghafarollahi2025sciagents"></d-cite>, tests research hypotheses <d-cite key="huang2025falsification,gottweis2025coscientist,schmidgall2025agentlab"></d-cite>, and iteratively improves its own research pipeline <d-cite key="lu2024aiscientist,nam2026scientisttwo"></d-cite>.
<div class="l-body">
  {% include figure.liquid path="assets/img/2027-04-30-ai-influence-on-iclr-submissions/ai_timeline.png" class="img-fluid" alt="Timeline of AI milestones from ChatGPT in November 2022 to OpenAI agents solving the Navier–Stokes problem in September 2026" %}
</div>

__In this blog post__, we ask how LLMs are influencing AI research _today_. Do LLMs change what problems we choose, which methods we propose, and how we evaluate them? Our approach and findings: 

- We analyzed **all papers submitted to ICLR in the last 10 years** and extracted each paper's research idea (problem, method, and evaluation). 
- Investigating the technical tools authors use in their methods, we measured "excess usage": how much more often a technique shows up than past trends would predict. 
- We make a surprising observation: **Niche statistical tools, such as Holm correction, experience a spike this year similar to state-of-the-art methods**. 
- Analyzing citation networks, we confirm that these techniques cannot be traced back to a line of work that popularized them. **This suggests that LLM assistance popularized them in the first place.**

## Extracting research ideas from 10 years of ICLR

__The data__ We base our analysis on the main papers of all ICLR submissions from 2017 to 2027. We collect them from OpenReview, yielding a corpus of 98,975 PDFs covering 99.9% of PDFs listed on OpenReview as either accepted, withdrawn, or rejected papers. We extract the text of the main paper, discarding the appendix as well as all submissions that only have an abstract. 

__A taxonomy of research ideas__ Next, our goal is to extract the research idea of each paper in a structured format. In AI research, there are arguably four types of papers: 
- _method_ papers propose a technical contribution such as a new algorithm,
- _observation_ papers examine empirical or theoretical findings about existing models,
- _dataset or benchmarking_ work contributes new datasets or unified comparisons, 
- _survey_ papers synthesize existing literature.
{: .tight-list}

We focus on the extraction of research ideas of method and observation papers, as these propose novel ideas instead of re-evaluating existing work. For these two paper types, we extract a structured summary of their research ideas. Following <d-cite key="baek2025researchagent"></d-cite>, we define a research idea as three components: a _problem_, a _method_ to solve the problem, and an _evaluation framework_ to assess how well the method has solved the problem at hand. We dissect each of these into granular items as illustrated below. For example, we break each problem down into a _task_ (e.g., mathematical reasoning), _challenges_ (e.g., vanishing gradients), and _relevance_ (e.g., reward hacking risks misalignment).

<div class="l-body">
  {% include figure.liquid path="assets/img/2027-04-30-ai-influence-on-iclr-submissions/extraction_figure.png" class="img-fluid" alt="Extraction of research ideas from ICLR submissions. Top: a row of paper stacks, the first labelled 2017 and the last 2027, with an ellipsis in the middle, next to the ICLR logo. A bracket gathers them into arrows to three boxes, Problem, Method and Evaluation. Under Problem: Task, Challenges, Relevance. Under Method: Tools, unfolded into dark green Tool 1 and Tool 2, and Hypotheses. Under Evaluation: Metrics, Datasets, Baselines, Underlying models." %}
</div>

Importantly, we extract the method of a paper as a list of _tools_. We assume that a novel method can be represented as a combination of old and new techniques. To give an example, the Transformer paper's <d-cite key="vaswani2017attention"></d-cite> tools are scaled dot-product attention, self-attention, multi-head attention, position-wise feed-forward network, positional encoding, etc. Besides testing a new combination of tools, a paper may formulate _hypotheses_, which are typically the core contribution of observation papers. An example is whether "deep generative models know what they don't know" <d-cite key="nalisnick2019deep"></d-cite>. See the full extraction template and Transformer example below.

<details markdown="1">
<summary>Extraction template (click to open)</summary>

```json
{
  "Paper Type": "Method | Observation",
  "Problem": {
    "Task": "<string>",
    "Challenges": ["<string>", "..."],
    "Relevance": "<string>"
  },
  "Method": {
    "Tools": [
      {
        "name": "<string>",
        "definition": "<string>"
      },
      {
        "name": "<string>",
        "definition": "<string>"
      }
    ],
    "Hypotheses": ["<string>", "..."]
  },
  "Evaluation": {
    "Metrics": ["<string>", "..."],
    "Datasets": ["<string>", "..."],
    "Baselines": ["<string>", "..."],
    "Underlying Models": ["<string>", "..."]
  },
  "Research Idea": "<string>"
}
```

</details>

<details markdown="1">
<summary>Example: the extraction for “Attention Is All You Need” <d-cite key="vaswani2017attention"></d-cite> (click to open)</summary>

```json
{
  "Paper Type": "Method",
  "Problem": {
    "Task": "Sequence transduction, evaluated on machine translation and English constituency parsing.",
    "Challenges": [
      "inherently sequential computation of recurrent models precludes parallelization within training examples",
      "memory constraints limit batching across examples at longer sequence lengths",
      "learning long-range dependencies between distant positions",
      "parsing output is subject to strong structural constraints and is significantly longer than the input",
      "RNN sequence-to-sequence models fail to attain state-of-the-art results in small-data regimes"
    ],
    "Relevance": "Sequence modeling and transduction problems such as language modeling and machine translation are dominated by recurrent or convolutional encoder-decoder models whose sequential computation makes training slow and costly."
  },
  "Method": {
    "Tools": [
      {
        "name": "Transformer",
        "definition": "An encoder-decoder sequence transduction architecture built from stacked self-attention and point-wise fully connected layers, using no recurrence and no convolution."
      },
      {
        "name": "Scaled Dot-Product Attention",
        "definition": "An attention function that weights values by a softmax over the dot products of a query with all keys, with the dot products scaled down by the square root of the key dimension to avoid extremely small gradients."
      },
      {
        "name": "Multi-Head Attention",
        "definition": "A mechanism that linearly projects queries, keys and values several times with different learned projections, applies attention to each projection in parallel, and concatenates and projects the results so the model can jointly attend to different representation subspaces at different positions."
      },
      {
        "name": "Self-Attention",
        "definition": "An attention mechanism relating different positions of a single sequence to compute a representation of that sequence."
      },
      {
        "name": "Encoder-Decoder Attention",
        "definition": "An attention sub-layer in which queries come from the previous decoder layer and keys and values come from the encoder output, letting every decoder position attend over all input positions."
      },
      {
        "name": "Masked Decoder Self-Attention",
        "definition": "A decoder self-attention sub-layer that masks out connections to subsequent positions so that each prediction depends only on known outputs at earlier positions, preserving the auto-regressive property."
      },
      {
        "name": "Position-wise Feed-Forward Network",
        "definition": "A fully connected network of two linear transformations with a ReLU activation in between, applied to each position separately and identically."
      },
      {
        "name": "Sinusoidal Positional Encoding",
        "definition": "Fixed sine and cosine functions of different frequencies added to the input embeddings to inject information about token position."
      },
      {
        "name": "Residual Connections with Layer Normalization",
        "definition": "A residual connection around each sub-layer followed by layer normalization of the summed sub-layer input and output."
      },
      {
        "name": "Shared Embedding and Pre-Softmax Weights",
        "definition": "A single weight matrix shared between the input embedding layer, the output embedding layer and the pre-softmax linear transformation."
      },
      {
        "name": "Adam Optimizer with Warmup Learning Rate Schedule",
        "definition": "The Adam optimizer with a learning rate that increases linearly for a fixed number of warmup steps and then decreases proportionally to the inverse square root of the step number."
      },
      {
        "name": "Residual Dropout",
        "definition": "Dropout applied to the output of each sub-layer before it is added to the sub-layer input and normalized, and to the sums of embeddings and positional encodings."
      },
      {
        "name": "Label Smoothing",
        "definition": "A regularization technique that makes the model less certain about training targets."
      },
      {
        "name": "Byte-Pair Encoding and Word-Piece Vocabulary",
        "definition": "Subword tokenization schemes that encode sentences as sequences of tokens from a fixed vocabulary."
      },
      {
        "name": "Checkpoint Averaging",
        "definition": "Obtaining a single final model by averaging the parameters of the last several saved checkpoints."
      },
      {
        "name": "Beam Search with Length Penalty",
        "definition": "A decoding procedure that keeps a fixed number of candidate output sequences at each step and applies a penalty based on output length."
      }
    ],
    "Hypotheses": ["N/A"]
  },
  "Evaluation": {
    "Metrics": [
      "BLEU",
      "perplexity",
      "F1",
      "training cost in floating point operations",
      "number of parameters"
    ],
    "Datasets": [
      "WMT 2014 English-German",
      "WMT 2014 English-French",
      "newstest2013",
      "newstest2014",
      "Wall Street Journal portion of the Penn Treebank",
      "high-confidence corpus",
      "BerkleyParser corpus"
    ],
    "Baselines": [
      "ByteNet",
      "Deep-Att + PosUnk",
      "GNMT + RL",
      "ConvS2S",
      "MoE",
      "Deep-Att + PosUnk Ensemble",
      "GNMT + RL Ensemble",
      "ConvS2S Ensemble",
      "Vinyals & Kaiser et al. (2014)",
      "BerkeleyParser (Petrov et al. (2006))",
      "Zhu et al. (2013)",
      "Recurrent Neural Network Grammar (Dyer et al. (2016))",
      "Huang & Harper (2009)",
      "McClosky et al. (2006)",
      "Luong et al. (2015)"
    ],
    "Underlying Models": [
      "Transformer (base model)",
      "Transformer (big)",
      "Transformer (4 layers)"
    ]
  },
  "Research Idea": "Replace recurrence and convolution in encoder-decoder sequence transduction models entirely with attention mechanisms, yielding the Transformer, which is more parallelizable, trains significantly faster, and achieves state-of-the-art translation quality."
}
```

</details>

__A corpus of research ideas__ We prompt Claude Haiku 5.5 (high effort, thinking off) to read each paper and extract the research idea using the above structure, processing each paper independently via the Anthropic API. This results in a corpus of 92K idea triplets covering on average 10 tools, 1.5 hypotheses, 6 metrics, 5 datasets, 6 baselines, and 3 underlying models per paper. To match the same tools referenced by Haiku 5.5 differently across papers (e.g., LoRA vs. Low-Rank Adaptation vs. LoRA Module), we embed the tools' names and their one-sentence definitions using the Qwen3-Embedding-4B sentence embedding model <d-cite key="zhang2025qwen3embedding"></d-cite>. We merge tool clusters with average cosine similarity larger than 0.85 together, resulting in a total of 614K tools over the 11 submission cycles.

## Measuring excessive use of tools

To examine how LLMs are used for idea generation in AI research, we compare the problem–method–evaluation triplets extracted from papers published before and after the widespread adoption of LLMs. In this post, we focus on the method: specifically, <span style="font-weight: 700;">whether the set of techniques researchers combine to solve a problem has shifted</span>. LLMs likely also affect how researchers choose problems, formulate hypotheses, and design evaluations. Our methodology could be extended to detect those changes too, which we leave for future work.

__Excess statistics__ Since it has been shown that in scientific writing, LLM usage can be quantified by a sudden spike in _excess vocabulary_ such as "delve" or "crucial" <d-cite key="kobak2025delving"></d-cite>, we too use excess statistics to quantify the impact of LLMs on a paper's tool set. We track annual tool usage and identify shifts relative to prior years.

Concretely, for every tool $$m$$ at time $$t$$ (conference year, e.g., 2027), we compare the actual observed frequency $$p_t(m)$$, i.e., the share of papers in year $$t$$ that use $$m$$, with a counterfactual frequency $$q_t(m)$$ based on the linear extrapolation of previous years. As in <d-cite key="kobak2025delving"></d-cite>, we use a simple, conservative linear extrapolation for the counterfactual frequency, $$q_t(m) = p_{t-1}(m) + \max(0, p_{t-1}(m) - p_{t-2}(m))$$. A large difference between $$p_t(m)$$ and $$q_t(m)$$ indicates an excess use of tool $$m$$. Two metrics are used to reveal excess tools: 

<div markdown="1" style="border: 1px solid #c9d3ce; border-radius: 8px; padding: 14px 18px 2px; margin-bottom: 1.2em;">

- __Excess gap__ is the absolute difference between the observed and counterfactual frequency

$$
\delta_t(m) = p_t(m) - q_t(m).
$$ 

- __Excess ratio__ is the relative difference between the observed and counterfactual frequency

$$
r_t(m) = \frac{p_t(m)}{q_t(m)}.
$$ 

</div>

For example, an excess gap of $$\delta_t(m) = 0.05$$ means the share of papers using the tool is 5 percentage points larger than expected. An excess ratio of $$r_t(m)=10$$ means the share of papers is 10 times higher than expected. The excess ratio flags increases in tools with low $$p_t(m)$$, e.g., an observed frequency of $$p_t(m)=0.001$$ vs. an expected frequency of $$q_t(m)=0.0001$$ has a high ratio of 10 but only a small gap of 0.0009.

__Excess tools reflect AI literature trends until 2026__ The figure below shows the top 25 excess tools per ratio and gap since 2019. Turning to the first ICLR cycle after the release of ChatGPT in November 2022 (ICLR 2024, submission deadline 09/2023), we can rediscover the main trends at the time, such as _low-rank adaptation_ <d-cite key="hu2022lora"></d-cite> or _chain-of-thought prompting_ <d-cite key="wei2022chain"></d-cite>. Up to 2026, the top excess tools are very intuitive to anyone familiar with the field.

__Niche statistical procedures spike in 2027__ As expected, 2026 frontier techniques such as _harness_ and _on-policy distillation_ are among the steepest growing methods in this year's ICLR submissions. Surprisingly, however, **_Holm correction_, _bootstrap resampling_, and _two one-sided tests for equivalence_ exhibit comparable growth rates to frontier techniques**. Unlike novel methods, these procedures are decades old, and recent advances in AI offer no evident explanation for their sudden rise in adoption.

<div class="l-page">
  <iframe
    src="{{ 'assets/html/2027-04-30-ai-influence-on-iclr-submissions/excess_top_terms.html' | relative_url }}"
    frameborder="0"
    scrolling="yes"
    height="740px"
    width="100%"
  ></iframe>
</div>

Browsing the top 200 tools in the table below, we see that many more statistical procedures or established tools are among them. For example, the sign-flip permutation test rose from nearly 0% frequency in earlier years to 218 papers in 2027. This is the same growth rate as Jacobian Lens -- an interpretability tool proposed by Anthropic in July this year.

<div class="l-body">
  <iframe
    src="{{ 'assets/html/2027-04-30-ai-influence-on-iclr-submissions/excess_table.html' | relative_url }}"
    frameborder="0"
    scrolling="yes"
    height="560px"
    width="100%"
  ></iframe>
</div>

Below you can look up the 2,000 most used tools.

<div class="l-body">
  <iframe
    src="{{ 'assets/html/2027-04-30-ai-influence-on-iclr-submissions/tool_lookup.html' | relative_url }}"
    frameborder="0"
    scrolling="no"
    height="440px"
    width="100%"
  ></iframe>
</div>

## Tracing the source of the excess use

Something must have prompted many authors to use or study a certain technique. We next ask where the spark of tool use comes from. If it is caused by standard trends in the literature, we should be able to track it back to a few breakthrough papers. Note that this argument holds not only for newly developed techniques (e.g., LoRA <d-cite key="hu2022lora"></d-cite>), but also for old techniques that are rediscovered, for example by papers advocating for better statistical evaluations. If the tool seemingly appears from "nowhere," it is an indicator that LLMs have popularized its use. 

__Citation overlap__ To trace the source of tool use, we analyze the overlap of references among all papers using the same excess tool. Concretely, if most papers using a tool cite the same paper, we can assume that this base paper inspired the use of the technique. If there is no overlapping literature of recent work, the sudden spike of tool use cannot be explained by the stream of literature alone, which is a strong indicator that AI assistance has popularized it.

__Top excess tools cannot be attributed to research trends__ The Sankey plot below displays citation links from the tool-using papers (left) to their references (right) for the top excess tools by excess ratio and excess gap. The plot distinguishes trends from LLM suggestions. Some excess tools are clearly attributed to recent breakthroughs, as most papers share the same set of _recent_ references (e.g., the _on-policy distillation_ stream sparked by Agarwal et al., 2024 <d-cite key="agarwal2024onpolicy"></d-cite>). **Remarkably, many excess tools (5 out of the top 12) cannot be attributed to a clear recent stream of literature.** These are _paired bootstrap resampling_, _stop-gradient operation_, _two one-sided tests for equivalence_, _Holm correction_, and _task-cluster bootstrap_. Importantly, the lack of attribution cannot be explained by the tool being a widely used, old tool. The reverse Kullback-Leibler divergence has been around for decades, yet the sudden spike is clearly attributed to its use in Agarwal et al., 2024 <d-cite key="agarwal2024onpolicy"></d-cite>.

<div class="l-page">
  <iframe
    src="{{ 'assets/html/2027-04-30-ai-influence-on-iclr-submissions/reference_sankeys.html' | relative_url }}"
    frameborder="0"
    scrolling="yes"
    height="910px"
    width="100%"
  ></iframe>
</div>
<div class="caption" style="text-align: justify;">
  The Sankey plot links tool-using papers (left) to their top references (right). Link color shows how widely a reference is shared, with dark green for references cited by most papers and light green for those cited by a small share only. The vertical space a reference occupies on the right shows how concentrated the reference pool is: each plot includes only the top references that jointly account for 5% of links, so a few wide bands mean the field relies on a small shared set, while many thin bands mean each reference is only a small slice of a large pool spanning distinct literature streams.
</div>

## How essential are excess tools to the paper's contribution? {#how-essential-are-excess-tools-to-the-paper-s-contribution}

We next ask how important the role of potentially AI-suggested tools is in each paper. If these tools were of high importance, this might suggest that AI is already heavily influencing how researchers solve problems. In contrast, a smaller part of the contribution or a part of the evaluation suggests that ideas for problem solving are not "sampled" from a model, but that the model assists in smaller subproblems of the research question.

We pick the tools among the top 15 excess tools by gap and ratio that cannot be attributed to a recent set of shared literature. We randomly sample 1000 papers from the set of roughly 2000 affected submissions. Claude Opus 5.5 agents are tasked to read each paper and annotate the role of the tool in the paper: _Evaluation_ (e.g., confidence interval, significance test), _minor contribution_ (e.g., training trick, default loss function), or _major contribution_ (e.g., new training paradigm, calibration procedure to control error rates).

__Excess tools are mainly used in evaluation or as minor method components__ The figures below show tool contribution per paper type (left) and per tool (right). Roughly three quarters of affected papers are proposing a method, while one quarter are reporting observations. Intuitively, excess tools in observation papers are mostly used for evaluation. For method papers, in 81% of cases they are only a minor contribution to the overall method, and in 13% a core contribution. The tools most often used as a major contribution are _bounded residual correction_ and _Ridge regression_. Statistical excess tools are also used in method papers as a core part of the methodology: Examples include a paper proposing a grouped version of the Benjamini-Hochberg procedure for multiple-testing correction or a monitoring paper using Holm correction to maintain risk guarantees. Overall, this suggests that the impact of LLMs on tool choices goes beyond statistical evaluation alone and also affects the design of new methods. 
<div class="l-page">
  <iframe
    src="{{ 'assets/html/2027-04-30-ai-influence-on-iclr-submissions/tool_contribution.html' | relative_url }}"
    frameborder="0"
    scrolling="yes"
    height="520px"
    width="100%"
  ></iframe>
</div>

## Discussion {#discussion}

In this blog post, we showed that, coinciding with the growing use of LLMs in research, a set of long-established tools has re-entered the mainstream literature. Their spike is as large as that of recent research breakthroughs. The effect spans a variety of tools, but is strongest for mathematically involved tools that are easy to plug in, such as hypothesis tests or loss functions. As AI advances, we may see this trend continue up the ladder of abstraction: having moved from the words we write to the low-level tools we use, it may next affect higher-level concepts, such as the kinds of research questions we ask.

Our results open up new questions, two of which stand out: why are we seeing this effect, and is it a good thing? The answer to the second depends on the first, and on what other consequences the same mechanism may have. We think the answers lie in the tension between two narratives, monoculture and multiplicity <d-cite key="gorecki2025monoculture"></d-cite>: does the use of LLMs push science towards uniformity or towards variety?

__Monoculture__ In the arguably worst-case scenario, this year's tool spike is a symptom of an underlying mechanism driving science towards a monoculture: researchers' ideas converge on a narrow, homogeneous set, and minority ideas with potential for great innovation are crowded out. This interpretation has supporting evidence in adjacent settings: using AI for creative writing reduces the overall diversity of stories <d-cite key="doshi2024generative"></d-cite>, and using AI tools in natural science research shrinks the collective volume of scientific topics studied <d-cite key="hao2026aitools"></d-cite>. For tool use in AI research, this scenario suggests that researchers ask the same few models how to solve the problem at hand, i.e., which tools to use. Biases from model training could overrepresent certain techniques (e.g., Holm correction as a multiple-testing correction), and new papers entering the training data would reinforce this bias, slowly concentrating the probability mass of generative language models on a limited set of techniques. Importantly, although papers using these tools may address fundamentally different problems, if the ways they solve them converge, it may limit overall scientific imagination <d-cite key="zhang2026renaissance,traberg2026monoculture"></d-cite>.

__Multiplicity__ In the second scenario, using LLM assistance broadens a researcher's knowledge base by exposing them to tools outside their expertise. LLMs lower the barrier to methods that are barely accessible to the researcher and would require a knowledgeable colleague outside the lab or considerable time to learn. The suggested tools may suit the problem at hand better. Under this scenario, certain tools are overrepresented because LLMs resurface older work that was lost in the research canon (e.g., Holm correction from 1979) and overshadowed by better-known alternatives (e.g., Bonferroni correction). Such rediscoveries increase research diversity and may offer better solutions: Holm correction, for instance, is less conservative than Bonferroni. However, multiplicity has drawbacks too. First, it can lead to arbitrariness: researchers can try tools until one works, e.g., switching statistical tests until results become significant, which risks a culture of p-hacking. Second, AI can diversify each researcher's work by sampling beyond their own knowledge, yet collectively shrink the overall knowledge pool if the same tools are suggested to everyone <d-cite key="doshi2024generative"></d-cite>.