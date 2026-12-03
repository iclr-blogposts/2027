---
layout: distill
title: Dark intelligence scaling beyond language modeling
description:  From a new angle, we challenge the notion that intelligence of large language models (LLMs) arises from their language modeling abilities. By a systematic meta-analysis, here we show that capable LLMs are actually not good language models at their scale. Further, we characterize quantitative scaling relationships that explain the variance in downstream task performances which their language modeling behavior alone fails to account for.  
date: 2027-04-30
future: true
htmlwidgets: true
hidden: true

# Mermaid diagrams
mermaid:
  enabled: true
  zoomable: true

# Anonymize when submitting
authors:
  - name: Anonymous

# must be the exact same name as your blogpost
bibliography: 2027-04-30-dark-scaling.bib

# Add a table of contents to your post.
#   - make sure that TOC names match the actual section names
#     for hyperlinks within the post to work correctly.
#   - please use this format rather than manually creating a markdown table of contents.
toc:
  - name: "Introduction"
    subsections:
      - name: "Concepts and methodology"
  - name: "Smart LLMs are not good language models"
    subsections:
      - name: "Suboptimal scaling of post-trained LLMs"
      - name: "Post-training unwinding of pre-training progress in language modeling"
      - name: "Language modeling fails to explain intelligent behavior"
  - name: "Dark intelligence scaling"
    subsections:
      - name: "Model scale explains the unexplained variance in intelligence"
      - name: "Control study: not domain-specific language modeling"
  - name: "Discussions"
    subsections:
      - name: "The stochastic parrot, revisited"
      - name: "The third-cause fallacy"
      - name: "What this means for future research"
  - name: "Appendix A: Evaluation procedures"
  - name: "Appendix B: Model families"
  - name: "Appendix C: Formulation of probabilistic models"

# Post-specific styles: figure captions left-aligned (the theme centres them);
# the figure set to the side of the text (Figure 8).
_styles: >
  .caption {
    text-align: left;
  }
  .figure-side {
    float: right;
    width: 50%;
    margin: 0.4em 0 0.6em 1.5em;
  }
  .figure-side .caption {
    margin-top: 0.4em;
  }
  @media (max-width: 600px) {
    .figure-side {
      float: none;
      width: 100%;
      margin: 0 0 1em 0;
    }
  }
---

## Introduction

How do LLMs work?  Why are they so compute-hungry?  Why are they so smart?  

When a layperson, amazed by the AI agents they cannot live without, asks you these questions, how would you answer them in light of the common understanding of the field today? 

Well, you would likely say first that an LLM works by predicting the most likely next token based on patterns learned from massive amounts of language data.  Second, there are scaling laws: you get better LLMs when you make them larger and train them with more data--exactly why good LLMs need a lot of compute power.  And finally, you would likely attribute the intelligence to both the compression of vast human knowledge through training with massive data, and the external tools and knowledge base LLMs are equipped with at test-time in an agentic flow.  

If the answers in your mind are essentially in the same spirit as the above, please read on, because at the end of this article, you might just give a second thought to each one of them.  

### Concepts and methodology

Let's first define a few **concepts**, fair and square, so as to avoid potential misunderstandings along the way.  

By **language modeling**, we mean the assignment of a probability to any possible sequence in a **language**<d-footnote>Note that the meaning of language here has often been broadened from a certain natural language, like English, to include all natural languages as well as source code of programming languages.</d-footnote>.  A model that does the assignment is thus a **language model** (LM).  A causal factorization of the joint sequence probability results in a special case of **causal language model** doing **next token prediction** which most LLMs today are.  

The goodness of language modeling is measured by the likelihood of the model in explaining a given language corpus, the negative logarithm of which is often used as the loss function in pre-training the language model.  In the special case of causal LM, the loss can be formulated as per-token cross-entropy, and often reported in terms of **perplexity**.  

It is rather tricky to make perplexity measurements for fair comparison across models, even with the exact same language corpus.  This is because different models could use different tokenizers, which might break down the same source sequence into different tokens, and also optionally introduce additional special tokens.  To overcome this difficulty, we report the tokenizer-independent metric **byte-wise cross-entropy**<d-footnote>It is also known in the relevant code bases as $\texttt{bits_per_byte}$ which is a term, in this author's opinion, neither appropriate (to mistake a physical quantity for the unit it is measured in), nor correct (as the number of bits in a byte is a constant $8$).</d-footnote>, measured from the same corpus without counting any extra special tokens introduced by specific tokenizers for each model, thus making it directly comparable across models with different tokenizers.  

**Intelligence**, unlike language modeling, lacks an explicit mathematical definition.  In practice, we subject the LLM to **downstream tasks** from standard benchmarks, such as solving a set of mathematical problems or coding challenges, and measure the resulting correctness score.  In this work, we follow the standard procedures for assessment of downstream tasks<d-cite key="gao2024evalharness,biderman2024lessons"></d-cite> (see [Appendix A](#appendix-a) for details).  

We conduct a systematic meta-analysis on $186$ open-weight LLMs, of which $97$ are post-training optimized and $89$ are their corresponding pre-trained counterparts<d-footnote>Note that multiple post-training checkpoints can result from the same pre-trained one.</d-footnote>, spanning the scale from 91M to 35B in parameter count.  These models have diverse architectures: full attention ($98$), with local sliding-window attention ($33$), with linear attention ($12$), Mamba hybrid ($31$) and convolution hybrid ($12$); out of them there are both MoE models ($20$) and non-MoE models ($166$) (see [Appendix B](#appendix-b) for a full list of model families).  


## Smart LLMs are not good language models

First, let's try to validate the well-documented pre-training scaling<d-cite key="kaplan2020scaling,hoffmann2022training"></d-cite>, by plotting pre-training loss (byte-wise cross-entropy) against model size ([Figure 1](#fig-pretraining-scaling)).  

<!-- Figure 1: pre-training model scaling -->
<div class="l-body" id="fig-pretraining-scaling">
  <iframe src="{{ 'assets/html/2027-04-30-dark-scaling/pretraining-scaling.html' | relative_url }}" title="Pre-training loss against model size" frameborder="0" scrolling="no" height="459px" width="100%"></iframe>
</div>
<div class="caption">
  Figure 1.  The classic pre-training scaling law: Chinchilla compute-optimality<d-cite key="hoffmann2022training"></d-cite>.  
  The pre-training loss is reported as byte-wise base-2 cross-entropy measured on the entire validation split of C4<d-cite key="raffel2020exploring"></d-cite>, in a tokenizer-independent manner.  
</div>

An empirical fit of all pre-trained models is at $0.62 \times$ Chinchilla compute-optimal, which is not far from the $1 \times$ optimal curve, indicating a slightly under-trained tendency.  Nevertheless, the scaling trend is obvious: the larger the model, the lower the loss, and the better the language model--everything is as expected so far.

### Suboptimal scaling of post-trained LLMs

But the LLMs used by your daily agents are not pre-trained ones--what about the LLMs after post-training optimization?  

We analyze them in a similar way ([Figure 2](#fig-post-training-scaling)).  

<!-- Figure 2: post-trained model scaling -->
<div class="l-body" id="fig-post-training-scaling">
  <iframe src="{{ 'assets/html/2027-04-30-dark-scaling/post-training-scaling.html' | relative_url }}" title="Pre-training loss of post-trained models against model size" frameborder="0" scrolling="no" height="459px" width="100%"></iframe>
</div>
<div class="caption">
  Figure 2.  Empirical scaling law of post-trained LLMs.  
  For each post-trained model, its pre-trained counterpart is illustrated as well in transparent open symbols.  
  The vertical lines mark the change in pre-training loss due to post-training procedures.  
</div>

This time it is obviously different.  The pre-training losses of these post-trained models become uniformly higher and more variable, resulting in an empirical fit at $0.10 \times$ Chinchilla compute-optimal, a significant deviation from Chinchilla optimality.  This means that, in order to achieve the same language modeling quality as these post-trained models, over $6 \times$ less data during pre-training would have already sufficed.  

We can more easily appreciate this phenomenon by directly quantifying the degradation of language modeling quality and the equivalent data scaling multiples as a result of post-training optimization ([Figure 3](#fig-post-training-pairs)).  Our statistics show that a typical (median) post-trained LLM is about $5\%$ less likely in modeling the English language than its pre-trained precursor, which is, by Chinchilla data scaling, equivalent to more than $5 \times$ less training data in pre-training.

<!-- Figure 3 -->
<div class="l-body" id="fig-post-training-pairs">
  <iframe src="{{ 'assets/html/2027-04-30-dark-scaling/post-training-pairs.html' | relative_url }}" title="Each post-trained model against its pre-trained counterpart: ratio of Chinchilla multiples and likelihood ratio" frameborder="0" scrolling="no" height="554px"  width="100%"></iframe>
</div>
<div class="caption">
  Figure 3.  Direct comparison of post-trained vs. pre-trained LLM quality (likelihood ratio, vertical axis) and Chinchilla optimality (data scaling multiple ratio, horizontal axis).  
</div>


### Post-training unwinding of pre-training progress in language modeling

This is rather bizarre, is it not?  If we really want our LLMs to be good language models, why do we subject them to post-training procedures that substantially degrade their language modeling abilities?  If we are satisfied with the post-trained LLMs' language modeling behavior, which was already achieved at a very early stage of pre-training, why bother spending so much computing power on pre-training?  

Well, it does not make sense unless the LLMs are **not merely language models**!  

To further appreciate the post-training unwinding of pre-trained language modeling abilities, let's study a concrete example, `Olmo-3-32B`.  Thanks to the efforts by the Allen Institute for AI<d-cite key="teamolmo2025olmo3"></d-cite>, this model is open-source, open-data and open-weight, with every step of the training process reproducible.  We show relevant results in [Figure 4](#fig-olmo3-32b-journey).  

<!-- Figure 4.  -->
<div class="l-body" id="fig-olmo3-32b-journey">
  <iframe src="{{ 'assets/html/2027-04-30-dark-scaling/olmo3-32b-journey.html' | relative_url }}" title="Olmo 3 32B through its training: flow chart, compute, training data and two task scores against pre-training loss" frameborder="0" scrolling="no" height="1015px" width="100%"></iframe>
</div>
<div class="caption">
  Figure 4.  The life story of Olmo-3-32B.  
  (a) A flow chart of the pre-training and post-training processes of the model.  
  SFT: supervised fine-tuning; DPO: direct preference optimization<d-cite key="rafailov2023direct"></d-cite>; RL: reinforcement learning.  
  (b) Cumulative compute cost in H100 GPU hour.
  (c) Cumulative training data in number of tokens.  
  (d) Performance in HumanEval (a coding task).  
  (e) Performance in MATH-500 (a math problem-solving task).
  All plotted against language modeling loss (byte-wise cross-entropy on C4).  
</div>

This is a rather remarkable example.  The pre-training process, costing over $5.5$ trillion tokens and $1$ million GPU hours, reached a language modeling loss $0.710$ bit, the very lowest in the model's entire lifetime, only to see the post-training procedure push it back above $0.8$ bit, a level already achieved early in the pre-training phase with well over $1$ order of magnitude less data and less compute!  However, the post-training procedures meaningfully improved downstream task performances, to which we attribute **intelligence**.  


### Language modeling fails to explain intelligent behavior

So the post-training processes do degrade language modeling.  But who cares?  If the LLM's intelligence, manifested in downstream task performances, can be largely determined by its language modeling loss, we can still conclude that language modeling underlies the LLM's intelligent behavior, right?  

Well, let's see.  

Let's regard the downstream task accuracy $A$ and language modeling (pre-training) loss $L$ as random variables, and try to fit a probabilistic model $P(A \mid L)$ as described in [Appendix C](#appendix-c), and report how much variance in $A$ can be explained by $L$.  The results of the fitting are shown in [Figure 5](#fig-score-given-loss).  

<!-- Figure 5.  -->
<div class="l-body" id="fig-score-given-loss">
  <iframe src="{{ 'assets/html/2027-04-30-dark-scaling/score-given-loss.html' | relative_url }}" title="Seven tasks: task value of each model against its pre-training loss, with the fit to the pre-trained models, the fit to all models and the variance each explains" frameborder="0" scrolling="no" height="979px" width="100%"></iframe>
</div>
<div class="caption">
  Figure 5.  $P(A \mid L)$, prediction of downstream task accuracy by pre-training (language modeling) loss.  (a) Winogrande; (b) HellaSwag; (c) MMLU; (d) MATH-500; (e) HumanEval; (f) GSM8K; (g) IFEval.  Explained variance shown at the top-right corner.  
</div>

The results suggest that, with the exception of very simple tasks, pre-training loss values alone fail to explain much of the variance in LLMs' performances in downstream tasks, especially those requiring thinking, reasoning and instruction following.  


## Dark intelligence scaling

So far, the causal relationship $N \rightarrow L \rightarrow A$ from model scale $N$ to language modeling loss $L$ (due to the scaling law) and in turn to downstream task accuracy $A$ (due to the popular belief that LLMs do language modeling) does not seem to hold well. 

### Model scale explains the unexplained variance in intelligence

Now, let's think outside the box.  Since $A$ is not causally determined by $L$, perhaps both of them obey some scaling laws that make them dependent on model size $N$, i.e. $L \leftarrow N \rightarrow A$.  If so, then observation of $N$ must be able to reduce uncertainty in $A$ that is not explained by the observation of $L$.  

To test this hypothesis, we further fit data to a probabilistic model $P(A \mid L, N)$ (see [Appendix C](#appendix-c)), and quantify the extra variance explained by $N$.  


<!-- Figure 6. -->
<div class="l-body" id="fig-score-given-loss-and-size">
  <iframe src="{{ 'assets/html/2027-04-30-dark-scaling/score-given-loss-and-size.html' | relative_url }}" title="Seven tasks: task value of each model against its pre-training loss, colored by model size, with the fit to loss and model size and the explained variance of the loss alone and of loss and size together" frameborder="0" scrolling="no" height="979px" width="100%"></iframe>
</div>
<div class="caption">
  Figure 6.  $P(A \mid L, N)$, prediction of downstream task accuracy by pre-training (language modeling) loss and model size.  (a) Winogrande; (b) HellaSwag; (c) MMLU; (d) MATH-500; (e) HumanEval; (f) GSM8K; (g) IFEval.  
  Maximum-likelihood fit is illustrated with a group of iso-scale curves.  
  Explained variance shown at the top-right corner.  
  Gray curve and explained variance pertain to the null model $P(A \mid L)$. 
</div>

As hypothesized, we observe significant model scale-dependency in these LLMs' downstream task scores, on top of the poorly fit relationship as a function of $L$ alone.  In fact, with language modeling loss conditioned out, the iso-scale fits are more flat, suggesting a weaker dependence of task scores on the pre-training loss than on the model size.  Consistent with this, a significant amount of additional explained variance by $N$ is observed.  

Thus, this is the _dark intelligence scaling_, a dependency of an LLM's downstream task scores on its parameter count that cannot be explained, and is not directly caused, by its pre-training (language modeling) behaviors.  


### Control study: not domain-specific language modeling

Finally, there is an alternative explanation of the observed dark intelligence scaling, which maintains that the post-trained LLM is still doing language modeling, but within a submodality of language.  The logic is that, if the post-training procedure effectively trained the model to do language modeling on a specialized domain of corpus, and it so happened that the scaling law for that domain is steeper than that for the general language, then the resulting post-trained model, at test-time, would behave as if there is dark scaling independent from the general language modeling loss. 

In order to rule out this possibility, we measured pre-training language modeling losses on subdomain corpora<d-cite key="magnusson2024paloma"></d-cite> (see [Appendix A](#appendix-a) for details), such as scientific literature (Paloma-S2ORC) and code (Paloma-code), and conducted probabilistic modeling similar to the above.  This time, we fit models $P(\tilde L \mid L)$ and $P(\tilde L \mid L, N)$ instead, where $\tilde L$ is the domain-specific language modeling loss (see [Appendix C](#appendix-c) for details).  

<!-- Figure 7.  -->
<div class="l-body" id="fig-domain-loss-given-loss-and-size">
  <iframe src="{{ 'assets/html/2027-04-30-dark-scaling/domain-loss-given-loss-and-size.html' | relative_url }}" title="Three corpora: loss of each model on the corpus against its pre-training loss, colored by model size, with the fit to loss and model size and the explained variance of the loss alone and of loss and size together" frameborder="0" scrolling="no" height="673px" width="100%"></iframe>
</div>
<div class="caption">
  Figure 7.  $P(\tilde L \mid L)$ and $P(\tilde L \mid L, N)$, prediction of special domain pre-training (language modeling).  
  (a) Paloma-Reddit (subreddit corpus); (b) Paloma-S2ORC (academic and scientific literature corpus); (c) Paloma-code (100-programming-languages corpus).  
  Convention same as Figure 6.  
</div>

The results are shown in [Figure 7](#fig-domain-loss-given-loss-and-size).  It is clear that there exists a high level of correlation between language modeling losses across different subdomains of language, with high explained variances.  Most importantly, even for a more specialized domain corpus, such as programming languages, where the cross-domain explained variance is low, there is still very little _dark scaling_, i.e. little extra explained variance by the model size--all iso-scale curves are bunched together, instead of separated as in [Figure 6](#fig-score-given-loss-and-size).  

Therefore, we reject the alternative hypothesis that post-trained LLMs are simply good domain-specific language models.  


## Discussions

Now, coming back to the questions our layperson friend asked at the beginning, what are our renewed answers?  

To begin with, the post-trained LLMs powering our AI agents are not good language models at their sizes, by far.  Then, the pre-training scaling laws fall short in explaining the model's intelligence, and give way to dark scaling laws with pre-training loss conditioned out.  Last, this dark scaling is truly an intrinsic property of the post-trained LLM itself, independent from external tools or knowledge bases available at test-time.  


### The _stochastic parrot_, revisited

The notion that LLMs are merely _stochastic parrots_ that upscale their language modeling abilities mechanically and ungracefully with larger and larger parameter counts is an old one<d-cite key="bender2021dangers"></d-cite>.  

Since then, the rebuttals to this criticism generally fall into two categories.  

The first kind, rooted in mechanistic interpretability, tried to identify neural circuits<d-cite key="olah2020zoom,lindsey2025biology"></d-cite> or internal representations<d-cite key="li2023emergent,gurnee2024language"></d-cite> inside working LLMs that exemplify internal workings, such as logical inference, abstractions, planning, world-modeling, etc., that cannot be explained by simple pattern learning.  

The second kind, by means of comparative studies of human intelligence, tried to establish hallmark input-output or dynamical features of high-level cognition in humans, such as behaviors in taking academic examinations<d-cite key="openai2023gpt4"></d-cite>, and _grokking_<d-cite key="power2022grokking,nanda2023progress"></d-cite>.  

In this work we present our rebuttal from a new angle, without peeking into the black box of LLMs or studying their input-output behavior over the course of a test, attempting to positively describe something that does not belong to a mere stochastic parrot.  In contrast, the approach we take is to first assume LLMs being stochastic parrots can explain their intelligent behavior, and then show empirically that this is statistically false at a population level.  To draw an analogy, if the rebuttals of the first kind are _neurophysiology_, and those of the second kind are _cognitive science_, then ours here is _experimental psychology_.


### The third-cause fallacy

Since useful LLMs in field action are actually mediocre language models, how should we view the pre-training objective, i.e. language modeling?  After all, pre-training is the most expensive part.  

Based on the findings we present here, the fork dependency $L \leftarrow N \rightarrow A$ due to the known (pre-training) scaling $N \rightarrow L$ and dark (intelligence) scaling $N \rightarrow A$ is an uncanny analog of the _third-cause fallacy_, in which an erroneous causality $X \rightarrow Y$ is concluded from $X \leftarrow Z \rightarrow Y$.  A popular example is $X = \text{sidewalk is wet}$, $Y = \text{umbrella sales increase}$, and $Z = \text{it rains}$; obviously, it is of utter stupidity of a peddler to try to sell more umbrellas by pouring a bucket of water on the sidewalk.  Likewise, low language modeling loss does not causally lead to intelligence.  

Despite the presence of serious post-training unwinding of pre-training progress, however, practitioners still push for lower and lower perplexities first for their next creations<d-cite key="pachocki2026perplexity"></d-cite>, at tremendous computational cost.  Why?  It is possible that pre-trained LLMs with low perplexities are simply good _initializations_ for post-training optimizations--language modeling is just a _substrate_, not the name of the game--post-training is when intelligence is finally breathed into the model.  Naming them _large language models_ is like calling all adult professionals _old high school graduates_.  


### What this means for future research

<div class="l-body" markdown="1">

<!-- Figure 8 -->
<div class="figure-side" id="fig-epicycles">
  <a href="{{ 'assets/img/2027-04-30-dark-scaling/Cassini_apparent.jpg' | relative_url }}" target="_blank" rel="noopener" title="Open the full-resolution image" style="display: block; border: none;">
  {% include figure.liquid path="assets/img/2027-04-30-dark-scaling/Cassini_apparent.jpg" class="img-fluid" alt="Engraving of 1771: the looping apparent paths of the Sun, Mercury and Venus around the Earth at the center" %}
  </a>
  <div class="caption">
    Figure 8.  Planetary motion explained by the Ptolemaic epicycle.  
  Source: Encyclopaedia Britannica, 1st edition (1771), Vol. 1, Plate XL, Fig. 2, by James Ferguson after Giovanni Cassini and Roger Long, engraved by Andrew Bell.  Public domain, via <a href="https://commons.wikimedia.org/wiki/File:Cassini_apparent.jpg">Wikimedia Commons</a>.
  </div>
</div>

The magic of post-training tricks is truly monstrous: supervised fine-tuning with deliberately curated data, distillation to and from others, preference and safety alignment, reinforcement learning inside a problem-solving loop, etc.  This practical wizardry has pushed the resulting LLM so far away from first-principle engineering that we are now in the era of Alchemy 2.0.  

In the days of Alchemy 1.0<d-cite key="hutson2018alchemy"></d-cite>, deep neural nets just became an unreasonably effective solution, when suddenly high-dimensional non-convex optimization by stochastic gradient descent never got stuck in bad local minima, and a grossly over-parameterized model, as long as its architecture baked in proper inductive biases, never overfits.  People then only lost understanding of the _solution_, not the _problem_, because all objectives and constraints of the optimization were still crystal clear.  

Today is different.  In Alchemy 2.0, we lost touch with the _problem_ as well.  These seemingly, or perhaps genuinely, intelligent artifacts are created from so complex, unaffordable and irreproducible procedures that utterly elude rigorous public analysis and made their _intelligence_ beyond a common human's grasp, let alone that they are soon to self-improve recursively without intervention.  

Nevertheless, ending on a positive note, it is this author's sincere hope that empirical meta-analysis like this one would incrementally allow us to go closer to a more fundamental understanding of LLM intelligence.  The popular notion of LLMs being merely language models is perhaps like the once-adopted geocentric model of the universe, which explained the motion of the stars but not the planets; the dark intelligence scaling beyond language modeling we see here might be but an add-on mechanism like the Ptolemaic epicycle in attempt of a better explanation of planetary motion ([Figure 8](#fig-epicycles)), waiting for a future revelation of the true underlying elegance. 

</div>

<a id="appendix-a"></a>

## Appendix A: Evaluation procedures

All models are evaluated identically: `bfloat16` weights on a single GPU, with the publisher's tokenizer.  

**Downstream tasks.**  We use the task definitions of the LM Evaluation Harness<d-cite key="gao2024evalharness,biderman2024lessons"></d-cite> (`lm-eval` 0.4.13) unchanged (Table A1), with plain-text prompts (no chat template, no system prompt) and greedy decoding.  

| Task | What it tests | Items | Format | Shots | Metric | Chance level |
| :-- | :-- | --: | :-- | --: | :-- | --: |
| Winogrande<d-cite key="sakaguchi2020winogrande"></d-cite> | commonsense pronoun resolution | 1,267 | choice of 2, by log-likelihood | 0 | accuracy | 0.5 |
| HellaSwag<d-cite key="zellers2019hellaswag"></d-cite> | commonsense sentence completion | 10,042 | choice of 4, by log-likelihood | 0 | length-normalized accuracy | 0.25 |
| MMLU<d-cite key="hendrycks2021mmlu"></d-cite> | knowledge in 57 subjects | 14,042 | choice of 4, by log-likelihood | 0 | accuracy | 0.25 |
| GSM8K<d-cite key="cobbe2021gsm8k"></d-cite> | grade-school math word problems | 1,319 | generation | 5 | exact match of the final answer | none |
| HumanEval<d-cite key="chen2021humaneval"></d-cite> | completion of Python functions | 164 | generation | 0 | pass@1 on the unit tests | none |
| MATH-500<d-cite key="hendrycks2021math,lightman2024verify,lewkowycz2022minerva"></d-cite> | competition mathematics | 500 | generation | 4 | exact match of the final answer | none |
| IFEval<d-cite key="zhou2023ifeval"></d-cite> | following verifiable instructions | 541 | generation, up to 1,280 tokens | 0 | prompt-level strict accuracy | none |

<div class="caption">
  Table A1.  Downstream tasks.
</div>

Generation stops at the task's stop string, the token limit, or the end-of-text token.  

**Pre-training loss.**  The byte-wise cross-entropy is measured on the entire validation split of C4<d-cite key="raffel2020exploring,dodge2021documenting"></d-cite> (364,608 documents, 789.6M bytes).  The text is scored in units of at most 16,384 bytes, each conditioned on the 4,096 bytes preceding it, and encoded by the model's own tokenizer with no special token added except an unscored start-of-sequence token<d-footnote>Exceptions: no start-of-sequence token for the Granite models and the opening sequence of the chat template for the post-trained Gemma-4 models, as their publishers document; <code>&lt;|endoftext|&gt;</code> for every Olmo 3 checkpoint.</d-footnote>.  The loss is the total negative $\log_2$-likelihood divided by the total number of bytes.  

**Other losses.**  The control study applies the same procedure to three other corpora (Table A2).  

| Corpus | Content | Split | Scored bytes |
| :-- | :-- | :-- | --: |
| C4<d-cite key="raffel2020exploring,dodge2021documenting"></d-cite> | English web text | validation, entire | 789.6M |
| Paloma<d-cite key="magnusson2024paloma"></d-cite>, code | source code in 100 programming languages | test, entire | 29.0M |
| Paloma, S2ORC<d-cite key="lo2020s2orc"></d-cite> | academic papers | test, entire | 72.6M |
| Paloma, Reddit | Reddit threads | test, entire | 41.6M |

<div class="caption">
  Table A2.  Corpora of the language modeling losses: C4 for the pre-training loss, the others for the control study.
</div>


<a id="appendix-b"></a>

## Appendix B: Model families

The $186$ models belong to $35$ families from $13$ publishers on the Hugging Face Hub (Table B1).  

| Architecture | Family | Hugging Face organization | Pre-trained | Post-trained | MoE | Parameters |
| :-- | :-- | :-- | --: | --: | --: | :-- |
| Full attention | Apertus | `swiss-ai` | 4 | 4 | – | 438M to 8.1B |
| | EuroLLM | `utter-project` | 3 | 3 | – | 1.7B to 22.6B |
| | EuroMoE | `utter-project` | 1 | 1 | 2 | 2.6B |
| | Gemma-1 | `google` | 2 | 2 | – | 2.5B to 8.5B |
| | Granite-4.0 | `ibm-granite` | 3 | 3 | – | 352M to 3.4B |
| | Granite-4.1 | `ibm-granite` | 2 | 3 | – | 3.4B to 28.9B |
| | Llama-3.1 | `meta-llama` | 1 | 1 | – | 8B |
| | Llama-3.2 | `meta-llama` | 2 | 2 | – | 1.2B to 3.2B |
| | MiniCPM5 | `openbmb` | 2 | 2 | – | 1.1B to 2.5B |
| | Ministral-3 | `mistralai` | 3 | 6 | – | 3.4B to 13.5B |
| | Mistral | `mistralai` | 1 | 1 | – | 7.2B |
| | Mistral-Nemo | `mistralai` | 1 | 1 | – | 12.2B |
| | Mistral-Small | `mistralai` | 1 | 1 | – | 23.6B |
| | Mistral-Small-3.1 | `mistralai` | 1 | 1 | – | 23.6B |
| | OLMo-2 | `allenai` | 4 | 4 | – | 1.5B to 32.2B |
| | Qwen2.5 | `Qwen` | 6 | 6 | – | 494M to 32.8B |
| | Qwen3 | `Qwen` | 5 | 5 | – | 596M to 14.8B |
| | Qwen3-MoE | `Qwen` | 1 | 1 | 2 | 30.5B |
| | SmolLM2 | `HuggingFaceTB` | 3 | 3 | – | 135M to 1.7B |
| | SmolLM3 | `HuggingFaceTB` | 1 | 1 | – | 3.1B |
| Local sliding-window attention | Gemma-2 | `google` | 3 | 3 | – | 2.6B to 27.2B |
| | Gemma-3 | `google` | 5 | 5 | – | 268M to 27B |
| | Gemma-4 | `google` | 4 | 4 | – | 4.6B to 30.7B |
| | Gemma-4-MoE | `google` | 1 | 1 | 2 | 25.2B |
| | OLMo-3 | `allenai` | 2 | 5 | – | 7.3B to 32.2B |
| Linear attention | OLMo-Hybrid | `allenai` | 1 | 1 | – | 7.4B |
| | Qwen3.5 | `Qwen` | 4 | 4 | – | 752M to 9B |
| | Qwen3.5-MoE | `Qwen` | 1 | 1 | 2 | 34.7B |
| Mamba hybrid | Falcon-H1 | `tiiuae` | 6 | 7 | – | 521M to 33.6B |
| | Falcon-H1-Tiny | `tiiuae` | 1 | 1 | – | 91M |
| | Falcon-H1-Tiny-Multilingual | `tiiuae` | 1 | 1 | – | 108M |
| | Granite-4.0-H | `ibm-granite` | 5 | 5 | 4 | 340M to 32.2B |
| | Nemotron-3-Nano | `nvidia` | 1 | 1 | 2 | 31.6B |
| | Nemotron-3.5-Lightning | `nvidia` | 1 | 1 | 2 | 31.6B |
| Convolution hybrid | LFM2.5 | `LiquidAI` | 4 | 4 | – | 230M to 2.7B |
| | LFM2.5-MoE | `LiquidAI` | 2 | 2 | 4 | 8.5B to 24B |
| **All** | 35 families | | **89** | **97** | **20** | 91M to 34.7B |

<div class="caption">
  Table B1.  Model families.  MoE: number of mixture-of-experts models; Parameters: range of parameter counts.  Granite-4.0 takes two rows, as only its H models are Mamba hybrids; one Granite checkpoint published under two names is counted once.
</div>

<a id="appendix-c"></a>

## Appendix C: Formulation of probabilistic models

To quantify how much of a task's accuracy $A$ is accounted for by the pre-training loss $L$ and by the model size $N$ (parameter count), we fit two probabilistic models for each task: $P(A \mid L)$ and $P(A \mid L, N)$.

Consider a benchmark of $n$ items with chance level $c$ ($c = 0.5$ or $0.25$ for two- or four-way multiple choice, $c = 0$ for free-form generation).  The number of items an LLM solves, $K = n A$, is modeled as beta-binomial,

$$
\begin{aligned}
K &\sim \mathrm{BetaBinomial}\big(n,\; \mu s,\; (1-\mu)\,s\big), \\
\mu &= c + (1-c)\,\sigma(\eta),
\end{aligned}
$$

where $\sigma$ is the logistic function.  The expected accuracy $\mu$ rises from chance level to $1$ with the predictor $\eta$, and the precision $s > 0$ absorbs the model-to-model spread that the predictor does not explain; $s \to \infty$ recovers the pure binomial sampling noise of a finite benchmark.  The two models differ only in the predictor:

$$
\begin{aligned}
P(A \mid L): \quad & \eta = \beta_0 + \beta_1 L, \\
P(A \mid L, N): \quad & \eta = \beta_0 + \beta_1 L + \beta_2 \log_{10} N.
\end{aligned}
$$

The parameters $(\beta_0, \beta_1, \beta_2, s)$ are estimated per task by maximum likelihood<d-footnote>With a light ridge penalty ($10^{-2}$) on the standardized coefficients $\beta_1$ and $\beta_2$.</d-footnote> on all $186$ models; $P(A \mid L)$ is also fitted on the $89$ pre-trained models alone.  We summarize each fit by its explained variance,

$$
\mathrm{EV} \;=\; 1 - \frac{\sum_i \big(A_i - \mu_i\big)^2}{\sum_i \big(A_i - \bar{A}\big)^2},
$$

where $i$ runs over the models in the fit, $\mu_i$ is the fitted expected accuracy of model $i$, and $\bar{A}$ is their mean accuracy.  The variance additionally explained by $N$ is the difference between the $\mathrm{EV}$ of $P(A \mid L, N)$ and that of $P(A \mid L)$.

For the control study, the dependent variable is the domain-specific loss $\tilde L$ instead of an accuracy.  We model it as Gaussian, with a mean that is linear in the same predictors:

$$
\begin{aligned}
\tilde L &\sim \mathcal{N}\big(\mu,\; \tau^2\big), \\
P(\tilde L \mid L): \quad \mu &= \beta_0 + \beta_1 L, \\
P(\tilde L \mid L, N): \quad \mu &= \beta_0 + \beta_1 L + \beta_2 \log_{10} N.
\end{aligned}
$$

The parameters are estimated on all $186$ models by least squares with the same ridge penalty, and $\tau$ is the root-mean-square residual.  The explained variance is defined as above, with $\tilde L_i$ in place of $A_i$.
