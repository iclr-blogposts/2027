---
layout: distill
title: "Puzzled by Loops? Exploring looped transformers through puzzles"
description: "What is a looped transformer? You can think of it as a block of weights that gets reused for multiple passes before each token is produced. There’s ongoing debate over whether compute is better spent generating more tokens, as in a chain of thought, or repeating the unchanged weight block. In this post, we’ll start with a simple dictionary lookup example and then work through several experiments as we learn how looped transformers work, how they are trained, where they make sense, and what it costs to serve them."
date: 2027-04-30
future: true
htmlwidgets: true
authors:
  - name: Anonymous
bibliography: 2027-04-30-puzzled-by-loops.bib
toc:
  - name: How looping works
    subsections:
      - name: From a lookup to a repeated block
      - name: Shared weights and extra computation
      - name: Training the lookup toy
  - name: What extra passes change across puzzles
    subsections:
      - name: What changes from one pass to three
      - name: Fifteen puzzles and what they test
      - name: Which puzzle answers changed
      - name: When an answer is legal, useful or optimal
      - name: How the games and formats were chosen
      - name: When a final answer arrives
      - name: Compare token, compute and time budgets
  - name: Training looped models
    subsections:
      - name: Boundaries, inputs and state updates
      - name: Stability across passes
      - name: Train the shared core
      - name: Repeat layers with frozen weights
      - name: Convert with continued training
      - name: Train a one-pass student
      - name: Fine-tuning Mini at a fixed depth
  - name: Follow a token through the server
    subsections:
      - name: Cache state across passes
      - name: Batch size, throughput, and outputs
      - name: Prefill and decode schedules
      - name: Early and late readouts in LoopCD
      - name: Checking a draft against the original decoder
      - name: Routing and early exits
      - name: Choosing an inference setup
  - name: Conclusion
---

<style>
  body:has(d-article .looped-figure) {
    --looped-gutter: clamp(1rem, 3vw, 2rem);
    --looped-mono: "IBM Plex Mono", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
    --looped-text-width: 49rem;
  }
  body:has(d-article .looped-figure) > header:has(nav)::after {
    background-size: min(400px, calc(100% - 2 * var(--looped-gutter))) auto;
  }
  body:has(d-article .looped-figure) :is(d-title, d-byline, d-article, d-appendix) {
    column-gap: 0;
    grid-template-columns:
      [screen-start] minmax(var(--looped-gutter), 1fr)
      [page-start text-start middle-start kicker-start] minmax(0, var(--looped-text-width))
      [page-end text-end middle-end kicker-end gutter-start gutter-end]
      minmax(var(--looped-gutter), 1fr) [screen-end];
  }
  d-article:has(.looped-figure) > d-contents {
    display: block;
    box-sizing: border-box;
    grid-column: text;
    grid-row: auto;
    width: 100%;
    margin: 0 0 1.25rem;
    padding: .8rem 1rem;
    border: 1px solid var(--global-divider-color);
    border-radius: .5rem;
  }
  d-article:has(.looped-figure) > d-contents nav > ul {
    display: none;
  }
  @media (min-width: 82rem) {
    d-article:has(.looped-figure) > d-contents {
      grid-column: screen-start / text-start;
      grid-row: 1 / span 5;
      justify-self: end;
      width: 13rem;
      margin: 0 1.5rem 0 0;
      padding: 0 .75rem 0 0;
      border: 0;
      border-inline-end: 1px solid var(--global-divider-color);
      border-radius: 0;
    }
  }
  d-article:has(.looped-figure) > :is(h2[id], h3[id]) {
    scroll-margin-top: 5rem;
  }
  #varloop-second-draw { scroll-margin-top: 7rem; }
  .looped-figure { display: block; width: 100%; border: 0; }
  html[data-theme="light"] .looped-figure { color-scheme: light; }
  html[data-theme="dark"] .looped-figure { color-scheme: dark; }
  d-article .looped-figure-details {
    grid-column: text;
    min-width: 0;
    margin: 0 0 1.35rem;
    padding: 0;
    border-block: 1px solid var(--global-divider-color);
    border-radius: 0;
    background: transparent;
  }
  d-article .looped-figure-details > summary {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: .85rem;
    padding-block: .7rem;
    padding-inline-end: .35rem;
    color: inherit;
    cursor: pointer;
    font-size: .9em;
    font-weight: 500;
    line-height: 1.45;
    list-style: none;
  }
  .looped-figure-details > summary::-webkit-details-marker { display: none; }
  .looped-figure-details > summary::after {
    content: "";
    flex: none;
    width: .55em;
    height: .55em;
    border-inline-end: 2px solid currentColor;
    border-block-end: 2px solid currentColor;
    rotate: 45deg;
  }
  .looped-figure-details[open] > summary::after { rotate: 225deg; }
  .looped-figure-details[open] > summary { margin-bottom: .5rem; }
  .looped-figure-details[open] { padding-block-end: .6rem; }
  .looped-figure-details > .caption { margin: .55rem .85rem .75rem; }
  .looped-figure-details > summary:focus-visible,
  .looped-table-scroll:focus-visible {
    outline: 2px solid var(--global-theme-color);
    outline-offset: 2px;
  }
  d-article:has(.looped-figure) :is(p, td) code {
    background: none;
    color: inherit;
    font-family: var(--looped-mono);
    font-size: .89em;
    white-space: nowrap;
  }
  d-article:has(.looped-figure) .looped-figure-details .looped-results td code {
    white-space: normal;
    overflow-wrap: anywhere;
  }
  d-article .looped-results { min-width: 0; margin: .2rem 0 1.65rem; }
  d-article .looped-results figcaption {
    margin: 0 0 .45rem;
    color: var(--global-text-color);
    font-size: .88em;
    line-height: 1.45;
  }
  .looped-table-scroll {
    overflow-x: auto;
    border: 1px solid var(--global-divider-color);
    border-radius: .5rem;
  }
  d-article .looped-results table {
    width: 100%;
    margin: 0;
    border: 0;
    font-size: max(13px, .88em);
    line-height: 1.4;
  }
  d-article .looped-results :is(th, td) {
    padding: .52rem clamp(.45rem, 1.5vw, .9rem);
    font-size: inherit;
    text-align: left;
    vertical-align: top;
    border-bottom: 1px solid var(--global-divider-color);
  }
  .looped-results thead {
    background: color-mix(in srgb, var(--global-text-color) 7%, var(--global-bg-color));
  }
  .looped-results tbody tr:nth-child(even) {
    background: color-mix(in srgb, var(--global-text-color) 3%, var(--global-bg-color));
  }
  d-article .looped-results tbody tr:last-child > * { border-bottom: 0; }
  .looped-results tbody th { font-weight: 550; }
  .result-triplets .game-baseline { display: block; margin-top: .3rem; font-weight: 400; }
  d-article .looped-results .result-number { text-align: right; }
  .looped-results td.result-number {
    font-family: var(--looped-mono);
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }
  @media (max-width: 30rem) {
    d-article .looped-results :is(th, td) { padding-inline: .35rem; }
    d-article .looped-results .result-triplets {
      table-layout: fixed;
      font-size: max(12px, .84em);
    }
    .result-triplets th:first-child { width: 31%; }
    .result-triplets tbody th { overflow-wrap: anywhere; }
  }
</style>

## How looping works

One of my favorite analogies from my early days learning about transformers is to think of a transformer’s QKV attention as looking up a word in a dictionary. The query is the word that you hold in your head. The dictionary has headwords that are keys, and their definitions are values. Sometimes dictionary entries won’t directly give you the definition. They reroute you to a different headword. You see this in Wikipedia and other places too. For example, in Google Search, you enter a query and it asks, “Did you mean X instead?”

You can then think of a looped transformer as a dictionary built from nothing but cross-references. For example, you want to look up Ann, and you’re sent to Ben. Then Ben leads to Cal and Cal leads to Dee. When you start at Ann and reuse each answer as the next query, you reach Dee after three rounds or passes using one unchanged dictionary.

This repeated lookup through a single block is the main intuition behind what is known as a looped transformer. A *pass* is defined as one application of the shared layer block or stack, which takes in the previous pass’s state as its input. In this case, any additional pass given to the model is a chance for it to refine its hidden state before it can produce the next token. Standard transformers are also able to chain such operations. These are spread over different layers within a single forward pass. Both standard and looped models can write out a chain of thought, where every new token becomes context for the one that comes after. One of the main features of looped models is that they reuse one block of layers, like using the same dictionary over multiple passes.

In this post, we’ll work mostly with Inkling’s newly released open-source models, VarLoop and Inkling 2 Mini. We’ll also look at a schematic using Qwen3.5-2B. The Inkling models do both. They produce reasoning tokens and can make multiple passes over the same weights.

And there’s clearly some history behind this idea. The Universal Transformer shared a single transition block across depth and was able to stop at different depths for different positions. Huginn and Ouro are other models that bring recurrent depth into autoregressive language models. <d-cite key="dehghani2018universal,geiping2025recurrent,zhu2025ouro"></d-cite> In our case, Mini was trained at three passes and runs at that depth. VarLoop sampled one to five passes at different rates during later midtraining and was then post-trained at three passes. <d-cite key="tml2026inkling,tml2026varloop"></d-cite>

The network of a looped transformer, especially in the case of Inkling, is generally divided into three parts. The loop sits in the middle, with layers before it and layers after it. The layers before it are called the *prelude*, which handles the input at every token position. The layers that loop and revise the hidden state through repeated passes are called the shared *core*. The final set of layers, called the *coda*, converts the hidden state into the next-token prediction and outputs a token. A *layer application* means that one layer is executed once at a given token position.

Let’s start small with the dictionary example we talked about before. We’ll look up entries that point to one another in the dictionary, then test whether a tiny transformer can be trained to perform the same procedure. We’ll run Inkling VarLoop on [a variety of puzzles](#fifteen-puzzles-and-what-they-test). Do extra passes give us more correct answers? How does that vary across puzzles, and what can we get under different ways of defining a fixed budget? In the final two sections, we’ll talk about the engineering costs of looped and untied models and what that means for building, training, and serving looped models.

### From a lookup to a repeated block

You can think of a dictionary lookup as a toy representation. In this representation, each name has a vector assigned to it. This can be a one-hot vector, for example. In a one-hot vector, you put a one in the slot for that name and a zero in all the other slots. For each entry, the key is the name’s own vector, while the value is the vector of the name it links to. In the interactive figure below, you can follow the exact lookups and soft attention steps calculated from these manually constructed vectors.

<div class="l-page">
  <iframe class="looped-figure" src="{{ 'assets/html/2027-04-30-puzzled-by-loops/puzzled-by-loops-figures.html' | relative_url }}?embed=1#scene=e01" title="Follow the key" loading="lazy" width="100%" height="760"></iframe>
</div>

<div class="caption">Predict the endpoint, then step through the lookups with exact selection or soft attention.</div>

Instead of making a hard choice, soft attention uses a softmax over similarity scores, and the resulting weights can be used to mix the new vectors. In the figure’s 16-node permutation, the correct node holds probability mass $p$, and the other 15 nodes share $1-p$ equally. We start from $p=1$. The probability of landing on the next correct node after one hop is given by the equation below.

$$
p_{\mathrm{next}} = \frac{1}{1 + 15\exp[-\beta(p - (1-p)/15)]}.
$$

Here, $\beta$ is the inverse temperature, which defines how sharply the lookup snaps onto the nearest key.

Real-world autoregressive transformers also follow the same principle. The major difference is that the projections are learned. The query is formed from the hidden state at the current position, and keys and values are computed for the positions that the query can see. For a causal transformer, the visible positions are the current one plus the earlier ones. To compute attention, we take a softmax over the query–key scores and use those weights to mix the value vectors. The output updates the hidden state, which then goes through a feed-forward network at each position. <d-cite key="vaswani2017attention"></d-cite>

<div class="l-page">
  <iframe class="looped-figure" src="{{ 'assets/html/2027-04-30-puzzled-by-loops/puzzled-by-loops-figures.html' | relative_url }}?embed=1#scene=model" title="Single transformer block" loading="lazy" width="100%" height="760"></iframe>
</div>

<div class="caption">Step through the attention and feed-forward operations of a single block.</div>

The credit for the interactive diagrams goes to the Polo Club of Data Science at Georgia Tech. The diagrams are adapted from the *Transformer Explainer* canvas by Aeree Cho and colleagues. <d-cite key="cho2026transformer"></d-cite> [Original explainer](https://poloclub.github.io/transformer-explainer/) · [Source code and MIT license](https://github.com/poloclub/transformer-explainer/tree/bfe50afba10b9b560b84143ee1107d977defa74f)
{: #visualization-credits}

We have been dealing with the convenience of a hand-built lookup. That is, every value also serves as the next key. In a looped transformer, we want to generalize this hand-built pattern. Each pass in a looped transformer will refresh the hidden state, and the following pass can look at that hidden state and form a fresh query before it needs to produce any token. As we discussed before, an ordinary transformer can still chain lookups by producing intermediate steps as tokens.

Let us start by hand-building a tiny transformer. We’ll manually wire the keys and values to follow the pointers. The hard part here is having the model pick up the algorithm from examples alone using gradient descent and backpropagation. It is much easier to wire the pointers manually than to learn them through backpropagation. In the example checkpoint below, when we try to train a transformer block that does looped passes, it still gets the endpoint wrong. You can see [how this task went across various seeds and architectures](#toy-training-runs).

<div class="l-page">
  <iframe class="looped-figure" src="{{ 'assets/html/2027-04-30-puzzled-by-loops/puzzled-by-loops-figures.html' | relative_url }}?embed=1#scene=loops" title="Three passes through the same transformer weights" loading="lazy" width="100%" height="760"></iframe>
</div>

<div class="caption">Step through a trained checkpoint that ranked the correct endpoint third after its last pass.</div>

Let us now consider VarLoop. At any token position, VarLoop has a prelude that gives us the initial state $h_0$, and each pass $s$ updates it via $h_s = F(h_{s-1}; H_s)$, with $F$ as the core and $H_s$ as the history that is available on the pass. We can also consider [a separate cache schedule](#cache-state-across-passes), where a query at pass $s$ attends to the keys and values from that pass, as well as those of the tokens that came before it at the same pass. After we go through the last pass, the third part of the architecture, the coda, readies the state to predict the next token. <d-cite key="tml2026varloop,maile2026reuse"></d-cite>

If we return to the dictionary analogy, every dictionary lookup has one link by design. Headwords in a dictionary rarely, if ever, point a reader to two different headwords. In the case of a looped transformer, a trained block can model information from several positions within one pass. The example above shows a trained toy transformer and its activations.

<figure class="looped-results">
  <figcaption id="causal-cache-caption">Keys and values visible to the query at token 3 in a separate-cache schedule.</figcaption>
  <table aria-labelledby="causal-cache-caption">
    <thead><tr><th scope="col">Query</th><th scope="col">Token 1</th><th scope="col">Token 2</th><th scope="col">Token 3</th></tr></thead>
    <tbody><tr><th scope="row">Pass 1</th><td>Pass 1 KV</td><td>Pass 1 KV</td><td>Current KV</td></tr>
    <tr><th scope="row">Pass 2</th><td>Pass 2 KV</td><td>Pass 2 KV</td><td>Current KV</td></tr></tbody>
  </table>
</figure>

<details class="looped-figure-details">
  <summary>Inspect the three paths through a transformer</summary>

<div class="l-page">
  <iframe class="looped-figure" src="{{ 'assets/html/2027-04-30-puzzled-by-loops/puzzled-by-loops-figures.html' | relative_url }}?embed=1#scene=dependencies" title="Three paths through a transformer" loading="lazy" width="100%" height="760"></iframe>
</div>

<div class="caption">Select a dependency path through depth, emitted text or cross-position state.</div>

</details>

### Shared weights and extra computation

Let us talk about the layer and weight counts in a looped transformer. For the layers, if we assign $A$ prelude layers, $C$ core layers, and $Z$ coda layers, then we need storage for $A+C+Z$ blocks in memory. If we run the core $r$ times, then we get $A+rC+Z$ blocks applied per token position. In Inkling VarLoop, we have six prelude, twelve core, and six coda layers, which amount to 24, 36, and 48 layers applied at each token position for one, two, and three passes, respectively. Gates, embeddings, unshared weights, and the output head also count toward the total parameters. The model width and attention head dimensions are used to compute the parameter count and the KV cache size, which you can explore in the following visualization. <d-cite key="tml2026varloop"></d-cite>

<div class="l-page">
  <iframe class="looped-figure" src="{{ 'assets/html/2027-04-30-puzzled-by-loops/puzzled-by-loops-figures.html' | relative_url }}?embed=1#scene=accounting" title="Stored weights and applied depth" loading="lazy" width="100%" height="760"></iframe>
</div>

<div class="caption">The diagram starts with VarLoop’s layer counts. Change the model dimensions to compare estimated weights, prefill FLOPs, and KV memory.</div>

Let us understand what this looks like compared to a normal transformer architecture. A three-layer core that is run twice has six block applications. A regular three-layer transformer, also called an untied transformer, has the same parameter footprint, with less compute. This is the trade-off between compute and parameter memory. If we match block width and applied depth, sharing the weights saves parameters. What we can assume in that case is that the estimated prefill FLOPs stay the same. The KV cache memory also stays the same if we assume that each pass has a separate cache.

### Training the lookup toy

We trained a few toy checkpoints on two lookup tasks, *propagation* and *memorization*, to figure out whether small models benefit from extra passes and whether they can learn to use them. The propagation task requires the model to hop across the graph by following the edges listed in the prompt to the endpoint. In the memorization task, the prompt supplies a key, and the model has to recall the value it saw for that key during training.
{: #toy-training-runs}

When we did this with hand-wired structures, we were able to follow the pointer chain. But when we train a toy transformer to do this with the different schedules we tried, we find that the three-pass model performs worse than the one-pass model on memorization.

Sure, for the one-pass model and the shared three-pass model, we have about 1 million stored parameters each and about 2.7 million for a three-layer untied model, but the performance decrease is noteworthy.

<details class="looped-figure-details">
  <summary>Inspect a missed lookup in all three toy checkpoints</summary>

<div class="l-page">
    <iframe class="looped-figure" src="{{ 'assets/html/2027-04-30-puzzled-by-loops/puzzled-by-loops-figures.html' | relative_url }}?embed=1#scene=compare" title="Shared and untied transformer checkpoints" loading="lazy" width="100%" height="760"></iframe>
  </div>
  <div class="caption">Switch checkpoints to inspect the activations and final next-token probabilities.</div>

</details>

It might be possible that this task is especially hard, but we tested across different seeds at a fixed learning rate. There are experiments by other people that try different learning rates and see a performance improvement when moving from an untied to a looped transformer. <d-cite key="sesodia2026permutation"></d-cite>

By the way, we plot the training curve by averaging next-token cross-entropy over the answer and end-of-sequence tokens in each worker’s minibatch. The loss can fall as the model learns when to stop, even if it still ranks the wrong answer first.

<details class="looped-figure-details">
  <summary>Inspect toy training by objective and seed</summary>

<div class="l-page">
  <iframe class="looped-figure" src="{{ 'assets/html/2027-04-30-puzzled-by-loops/puzzled-by-loops-figures.html' | relative_url }}?embed=1#scene=e02" title="Training the pointer toy" loading="lazy" width="100%" height="760"></iframe>
</div>

<div class="caption">Compare training curves and evaluation results by task, seed, and topology.</div>

</details>

## What extra passes change across puzzles

Let us now shift from a toy network to an actual large model. A VarLoop checkpoint can run at depths of one, two, and three passes, and we label these P1, P2, and P3. Pass counts from one to five were sampled in the ratio `1:2:6:2:1` during midtraining, and the depth was fixed at three during post-training. One of the results of that schedule is that pass one and pass two saw far less training than pass three. We are unsure how much of the results below reflects pass three’s extra training exposure versus the effect of the pass count itself. Given that the checkpoint was built to run at different pass counts, we assume that the experiments are still valid.

In total, there are around 26 billion parameters stored in VarLoop if we count all of the experts in its mixture-of-experts layers. The router in a mixture-of-experts layer usually picks only some experts at each token position. In a looped model, the router can pick different experts at each pass. Inkling Mini is built to run at a fixed three passes. <d-cite key="tml2026varloop,tml2026inkling"></d-cite>

For all of the experiments, we will use certain terms. A response is *capped* when it reaches its output-token limit. A response is *valid* when it finishes under the cap and produces a parsable answer. An answer is *correct* when the grader marks it correct. A response is *other invalid* when it stops under the cap with a missing or unparseable answer.

For input and output, we first use 50 puzzles per game on Mini and decide which formats perform best on that set of puzzles, so we can lock them in and vary only depth for the comparison. We also describe [how the games and formats were chosen](#how-the-games-and-formats-were-chosen) below.

### What changes from one pass to three

In our puzzle experiments, we used 50 game states per game for a total of 750, with a shared 60,000-output-token cap. VarLoop reached a solution in `76`, `184`, and `230` cases at P1, P2, and P3, respectively. That’s `10.1%`, `24.5%`, and `30.7%`. This rise in accuracy still holds if we only calculate accuracy among valid responses.

With paired grading, we can separate gains from answers becoming valid and correct from gains on puzzles where both passes already gave valid answers. From P1 to P2, we got `108` more solves. Some came from valid answers becoming correct, and some came from invalid or capped outputs becoming valid and correct. The move from P2 to P3 is slightly different. We gained `48` net solves on puzzles where both depths gave valid answers. P2 and P3 each produced `607` valid, parsable outputs, though the sets of puzzles with valid answers differed. The numbers are in the table below.

<figure class="looped-results">
  <figcaption id="varloop-outcomes-caption">VarLoop outcomes on the same 750 held-out puzzles at each pass count.</figcaption>
  <div class="looped-table-scroll" role="region" aria-labelledby="varloop-outcomes-caption" tabindex="0">
    <table aria-labelledby="varloop-outcomes-caption">
      <thead>
        <tr>
          <th scope="col">Outcome</th>
          <th scope="col" class="result-number">P1</th>
          <th scope="col" class="result-number">P2</th>
          <th scope="col" class="result-number">P3</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <th scope="row">Correct</th>
          <td class="result-number">76</td>
          <td class="result-number">184</td>
          <td class="result-number">230</td>
        </tr>
        <tr>
          <th scope="row">Valid, wrong</th>
          <td class="result-number">395</td>
          <td class="result-number">423</td>
          <td class="result-number">377</td>
        </tr>
        <tr>
          <th scope="row">Capped</th>
          <td class="result-number">171</td>
          <td class="result-number">108</td>
          <td class="result-number">123</td>
        </tr>
        <tr>
          <th scope="row">Other invalid</th>
          <td class="result-number">108</td>
          <td class="result-number">35</td>
          <td class="result-number">20</td>
        </tr>
      </tbody>
    </table>
  </div>
</figure>

We generated a response at each depth for the same held-out prompts, using native thinking at effort 0.5 and temperature 1. We evaluated the responses using the same graders and answer formats.

We'll use *assignment* to mean a single prompt evaluated under one model condition in one draw.

### Fifteen puzzles and what they test

The puzzle gallery shows the input, rules, scored question, and evaluation prompt we used for our puzzle experiments. It also links to public sources for the puzzles and credits the solvers we used where applicable.

<div class="l-page">
  <iframe class="looped-figure" src="{{ 'assets/html/2027-04-30-puzzled-by-loops/puzzled-by-loops-figures.html' | relative_url }}?embed=1#scene=daily-puzzle-gallery" title="Fifteen puzzle examples with rules and scored tasks" loading="lazy" width="100%" height="760"></iframe>
</div>

<div class="caption">Each example comes from an evaluated input. Purple markers show the edges, cells, or stone group the question refers to.</div>

The models reach solutions in different ways across these puzzles. In some games, we can simulate what happens after a move. In others, we look at the rest of the grid to decide whether a particular edge belongs in the loop. Both count as solves in the aggregate, but they test different kinds of reasoning.

### Which puzzle answers changed

If we look at each puzzle individually, we see much more variation than what the headline tells us. We don’t always gain solves, and there are definitely validity losses as we increase the number of passes.

In general, there’s a gain of around 14.4 percentage points from pass one to pass two and 6.1 points from pass two to pass three. We get paired 95% bootstrap intervals of 11.3 to 17.5 and 2.8 to 9.5 points, respectively, when we resample 50 matched puzzles per game with replacement. This can reflect the uncertainty from which puzzles were sampled, but the other thing we would probably want to consider is decoding noise.

On 495 puzzles reused from the first set, we see a margin for P3 over P2 of 3.6 points in the first draw and 5.5 points in the second draw. Games such as Rule Tiles, Golf Shot, and Stacking Tactics favored P3 in both draws, and Loop Grid favored P2 in both draws. Other games reversed direction between draws.
{: #varloop-second-draw}

<div class="l-page">
  <iframe class="looped-figure" src="{{ 'assets/html/2027-04-30-puzzled-by-loops/puzzled-by-loops-figures.html' | relative_url }}?embed=1#scene=daily-results" title="Results across 15 puzzles" loading="lazy" width="100%" height="760"></iframe>
</div>

<div class="caption">Compare VarLoop depths and checkpoint references, then switch between the two matched draws.</div>

You can look at the figure above and see how moving from P2 to P3 increases solves for Stacking Tactics and decreases them for Loop Grid. In Fence Puzzle, you also get more legal enclosures when you add extra passes, but none of the answers reach the optimum, which is really interesting.

<figure class="looped-results">
  <figcaption id="varloop-puzzles-caption">Per-game VarLoop outcomes. Depth columns give correct / valid / capped counts out of 50 assignments.</figcaption>
  <div class="looped-table-scroll" role="region" aria-labelledby="varloop-puzzles-caption" tabindex="0">
    <table class="result-triplets" aria-labelledby="varloop-puzzles-caption">
      <thead>
        <tr>
          <th scope="col">Game</th>
          <th scope="col" class="result-number">P1</th>
          <th scope="col" class="result-number">P2</th>
          <th scope="col" class="result-number">P3</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <th scope="row">Disc-Flipping Endgame</th>
          <td class="result-number">1/47/0</td>
          <td class="result-number">2/48/0</td>
          <td class="result-number">2/50/0</td>
        </tr>
        <tr>
          <th scope="row">Go Life and Death</th>
          <td class="result-number">7/24/16</td>
          <td class="result-number">24/46/4</td>
          <td class="result-number">20/47/2</td>
        </tr>
        <tr>
          <th scope="row">Stacking Tactics</th>
          <td class="result-number">0/34/5</td>
          <td class="result-number">13/48/1</td>
          <td class="result-number">19/48/2</td>
        </tr>
        <tr>
          <th scope="row">Chess Tactics</th>
          <td class="result-number">7/8/34</td>
          <td class="result-number">20/21/25</td>
          <td class="result-number">19/20/27</td>
        </tr>
        <tr>
          <th scope="row">Four in a Row</th>
          <td class="result-number">12/49/0</td>
          <td class="result-number">23/50/0</td>
          <td class="result-number">32/50/0</td>
        </tr>
        <tr>
          <th scope="row">Two-Tone Regions</th>
          <td class="result-number">3/32/11</td>
          <td class="result-number">4/40/4</td>
          <td class="result-number">4/36/9</td>
        </tr>
        <tr>
          <th scope="row">Connect Matching Pairs</th>
          <td class="result-number">2/21/23</td>
          <td class="result-number">4/32/14</td>
          <td class="result-number">12/32/12</td>
        </tr>
        <tr>
          <th scope="row">Arrow Loop</th>
          <td class="result-number">5/28/16</td>
          <td class="result-number">8/39/11</td>
          <td class="result-number">9/35/15</td>
        </tr>
        <tr>
          <th scope="row">Symmetric Regions</th>
          <td class="result-number">3/39/11</td>
          <td class="result-number">13/48/1</td>
          <td class="result-number">14/45/5</td>
        </tr>
        <tr>
          <th scope="row">Loop Grid<small class="game-baseline">Always yes <code>25/50</code></small></th>
          <td class="result-number">16/33/13</td>
          <td class="result-number">35/47/3</td>
          <td class="result-number">26/45/5</td>
        </tr>
        <tr>
          <th scope="row">Rule Tiles</th>
          <td class="result-number">0/44/0</td>
          <td class="result-number">17/47/2</td>
          <td class="result-number">34/49/1</td>
        </tr>
        <tr>
          <th scope="row">Fence Puzzle</th>
          <td class="result-number">0/19/24</td>
          <td class="result-number">0/26/24</td>
          <td class="result-number">0/20/30</td>
        </tr>
        <tr>
          <th scope="row">Golf Shot<small class="game-baseline">Uniform guess <code>12.5/50</code> expected</small></th>
          <td class="result-number">16/46/4</td>
          <td class="result-number">16/49/1</td>
          <td class="result-number">28/50/0</td>
        </tr>
        <tr>
          <th scope="row">Cryptic Clue</th>
          <td class="result-number">4/35/0</td>
          <td class="result-number">4/46/0</td>
          <td class="result-number">6/45/1</td>
        </tr>
        <tr>
          <th scope="row">Word Groups</th>
          <td class="result-number">0/12/14</td>
          <td class="result-number">1/20/18</td>
          <td class="result-number">5/35/14</td>
        </tr>
      </tbody>
    </table>
  </div>
</figure>

So where did P2’s lead in Loop Grid show up? On one board where the marked edge was required, the three depths answered `no`, `yes`, and `no`. When we built the puzzle set, we labeled a probe *local* if the clues and edge rules around the marked edge settled whether it belonged to the loop. We used *connectivity* when the solver found a different answer after relaxing the one-loop rule, and *other nonlocal* for the rest.

So you can see that the local probes are `10/10` for both P2 and P3. P3 solves fewer of the other nonlocal probes. On the connectivity probes, both passes give the same number of valid answers, but P2 gets more of them right. That reversal has also been seen in VarLoop and Huginn evaluations. You can look at the [published example](#stability-across-passes) in the state stability section to learn more. <d-cite key="agrawal2026limitcycle,hao2026portfolio"></d-cite>

<div class="l-page" id="saved-varloop-cases">
  <iframe class="looped-figure" src="{{ 'assets/html/2027-04-30-puzzled-by-loops/puzzled-by-loops-figures.html' | relative_url }}?embed=1#scene=daily-evidence" title="Saved puzzle answers across pass counts" loading="lazy" width="100%" height="760"></iframe>
</div>

<div class="caption">Open a saved case from any of the 15 games to see the three outputs and their grades.</div>

We also tried Inkling Mini as a three-pass point of reference. On the 750 held-out prompts, `235` were solved by Mini versus `230` by VarLoop at P3. The checkpoints differ in [pass inputs](#boundaries-inputs-and-state-updates).

We ran them differently, with VarLoop on our own GPU setup and Mini on the hosted variant, but we used identical prompts, effort, temperature, and output-token caps across the two setups. Even if the numbers seem close, the models get different puzzles right.

### When an answer is legal, useful or optimal

One of the things we should consider is that a binary solve score is a limited metric for judging many games, even though it is popular. One way to think about it is to check whether a binary score is masking some underlying behavior. For example, in Stacking Tactics, many moves can pass a binary legality check, but on the board below there is only one winning move. The other legal moves don’t force a win.

In the Stacking Tactics case below, `PLACE X2 5` is the only winning move. P1 mentioned it in its scratchpad before running out of tokens. P2 played it and won. P3 listed it as a legal candidate and went ahead and played `MOVE 7 5`. That move was legal and lost.

Many of the submitted moves are legal across P1, P2, and P3. When we search the reasoning traces for the winning move string, it appears in more traces as the number of passes increases, but the model doesn’t always capitalize on it.

<div class="l-page">
  <iframe class="looped-figure" src="{{ 'assets/html/2027-04-30-puzzled-by-loops/puzzled-by-loops-figures.html' | relative_url }}?embed=1#scene=game-lab&amp;game=stacking-tactics" title="Replay saved Stacking Tactics answers" loading="lazy" width="100%" height="760"></iframe>
</div>

<div class="caption">Case 056. P1 ran out of tokens, P2 won, and P3 played a legal losing move.</div>

Let us look at a second example of the gap between partial progress and getting a correct grade. Fence Puzzle is one of those puzzles where model performance is pretty low. On one board, P2 left an escape route to boundary cell `(14, 7)`, but P3 trapped the horse and scored `28`. That is still below the optimum of `94` for this board. Across all 50 held-out boards, P1, P2, and P3 produced only `0`, `11`, and `14` enclosures that actually trapped the horse, and none met the target score.

You can try trapping the horse on this board from the format-selection set to get a feel for how difficult the task is. You’ll see your move history on the right or below the board, depending on your device. In the starting state, six fences are already down. The horse can reach 20 boundary cells, and you have four additional fences. There are multiple ways to trap the horse. The goal is to get the best score for the area it can roam in.

<div class="l-page" id="fence-puzzle-exercise" style="scroll-margin-top:4rem">
  <iframe class="looped-figure" src="{{ 'assets/html/2027-04-30-puzzled-by-loops/puzzled-by-loops-figures.html' | relative_url }}?embed=1#scene=fence-puzzle-exercise" title="Try Fence Puzzle and replay your move history" loading="lazy" width="100%" height="740"></iframe>
</div>

### How the games and formats were chosen

Now that we’ve looked at the results, let’s look at how we came to select the games and the prompt and answer formats. Defining the games and constructing the data are usually seen as less enjoyable parts of the study. But one reason to spend time on them is that the methodological choices we make here help us interpret the results.

We started with small games, like Sudoku and Wordle. The models seemed to be already good at these tasks, possibly from training, so we hit a ceiling pretty quickly. We changed our philosophy and moved to tougher generated variants and challenge boards, where a legal move might not be enough to win. Based on those results, we froze the prompts, rules, and graders before comparing the model depths across the puzzle experiments.

By the way, you can think of *thinking effort* as a generation setting. The output-token cap limits how many tokens the model can generate, including when it gets stuck repeating itself or keeps thinking. When a response reaches its closing thinking delimiter, we call the number of reasoning tokens before that delimiter the *closed thinking length*.

We also ran a [separate comparison](#thinking-effort-comparison) with different thinking effort settings. When we moved from 0.5 to 0.7, Mini solved fewer cases. When we moved from 0.5 to 0.9, VarLoop solved more cases and hit the cap more often. The output-token count includes the thinking trace and its delimiters as well as the final answer.

To score each uncapped response, we extracted the final channel, parsed the format, and checked the game rules. You can see examples in the [gallery](#fifteen-puzzles-and-what-they-test) and [saved responses](#saved-varloop-cases). We used the native VarLoop checkpoint for the depth and serving runs. For Mini, we used frozen Mini on Tinker Free and the released tokenizer for local checks. For the Mini adapters, we used rank-16 LoRA on the Tinker Free PEFT model with a 65,536-token context. <d-cite key="tml2026varloop,tml2026inkling"></d-cite>

<details class="looped-figure-details">
  <summary id="checkpoint-revisions-backends-and-training-access-caption">Checkpoint revisions, backends and training access</summary>
  <figure class="looped-results">
    <div class="looped-table-scroll" role="region" aria-labelledby="checkpoint-revisions-backends-and-training-access-caption" tabindex="0">
      <table aria-labelledby="checkpoint-revisions-backends-and-training-access-caption">
        <thead><tr><th scope="col">Run</th><th scope="col">Model and backend</th><th scope="col">Reference</th></tr></thead>
        <tbody>
        <tr><th scope="row">VarLoop depth and serving</th><td>Native TML-d24-varloop-research at revision <code>91a57fe2</code></td><td>The same weights at each tested pass count or serving setting.</td></tr>
        <tr><th scope="row">Mini puzzle reference</th><td>Frozen Mini on Tinker Free, with released tokenizer revision <code>c9d02830</code> used for local checks</td><td>Released three-pass setting. Tinker identifies the hosted model by name. The served weight revision is unavailable.</td></tr>
        <tr><th scope="row">Mini adapters</th><td>Rank-16 LoRA on the Tinker Free PEFT model, <code>thinkingmachines/Inkling-2-Mini:peft:65536:free</code></td><td>Frozen and adapted samplers use the same hosted model identifier and three-pass schedule. The game retests reuse the archived frozen scores.</td></tr>
        <tr><th scope="row">Mini native serving</th><td>Native Mini snapshot at revision <code>c9d02830</code></td><td>Within-engine serial control. The hosted sampler is a separate reference for puzzle and training studies.</td></tr>
        </tbody>
      </table>
    </div>
  </figure>
</details>

### When a final answer arrives

We decided to score the models with a general 60K-token limit. But what if you need an answer sooner? At the 8K-token mark, P1, P2, and P3 turned in fewer correct finals. Of the traces still running, `57`, `167`, and `197` eventually landed on the right answer within 60K tokens. Asking a model to wrap up early might change how it plans its response.

<details class="looped-figure-details">
  <summary>Compare answers at output-token cutoffs</summary>

<div class="l-page">
  <iframe class="looped-figure" src="{{ 'assets/html/2027-04-30-puzzled-by-loops/puzzled-by-loops-figures.html' | relative_url }}?embed=1#scene=early-completions" title="Final answers at output-token cutoffs" loading="lazy" width="100%" height="760"></iframe>
</div>

<div class="caption">Compare the answers recorded by each cutoff in the original 60,000-token runs.</div>

</details>

To test what happens when we cut the thinking short, we took 10 held-out boards from each of Rule Tiles, Stacking Tactics, Loop Grid, and Fence Puzzle and sliced the saved P1 and P3 prefixes at two [layer-work cutoffs](#compare-token-compute-and-time-budgets). These were equivalent to producing 16K or 30K output tokens at P1. Whenever a trace was still thinking at the cutoff, we kept its prefix, inserted VarLoop’s native delimiters to close the thinking, and let generation continue in the final-answer channel. Both the thinking and the answer tokens count against the output-token cap, and generation stops once it reaches the cap.

<figure class="looped-results">
  <figcaption id="varloop-forced-final-caption">In each row, solve counts cover only the responses still thinking at that cutoff. We compare how the original responses eventually finished with what happened when we forced those same responses to answer.</figcaption>
  <div class="looped-table-scroll" role="region" aria-labelledby="varloop-forced-final-caption" tabindex="0">
    <table aria-labelledby="varloop-forced-final-caption">
      <thead>
        <tr>
          <th scope="col">Depth and work cutoff</th>
          <th scope="col" class="result-number">Still thinking</th>
          <th scope="col" class="result-number">Valid after forcing</th>
          <th scope="col" class="result-number">Original solves</th>
          <th scope="col" class="result-number">Forced solves</th>
          <th scope="col" class="result-number">Gains / losses</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <th scope="row">P1 · 16K</th>
          <td class="result-number">24 / 40</td>
          <td class="result-number">19</td>
          <td class="result-number">4</td>
          <td class="result-number">5</td>
          <td class="result-number">3 / 2</td>
        </tr>
        <tr>
          <th scope="row">P1 · 30K</th>
          <td class="result-number">21 / 40</td>
          <td class="result-number">13</td>
          <td class="result-number">3</td>
          <td class="result-number">7</td>
          <td class="result-number">5 / 1</td>
        </tr>
        <tr>
          <th scope="row">P3 · 16K</th>
          <td class="result-number">38 / 40</td>
          <td class="result-number">27</td>
          <td class="result-number">15</td>
          <td class="result-number">8</td>
          <td class="result-number">3 / 10</td>
        </tr>
        <tr>
          <th scope="row">P3 · 30K</th>
          <td class="result-number">32 / 40</td>
          <td class="result-number">27</td>
          <td class="result-number">10</td>
          <td class="result-number">4</td>
          <td class="result-number">0 / 6</td>
        </tr>
      </tbody>
    </table>
  </div>
</figure>

This flipped completely between depths. Forcing an early final helped P1 and hurt P3 at both cutoffs.

If we look at individual traces, we can see the differences more clearly than in the aggregate numbers. For example, on a Rule Tiles board, P3 had already found the winning route (`URULDLUDRRRRR`) in its thinking trace. When we forced an answer at the earlier cutoff, it gave a move string we couldn’t parse. On a Loop Grid board, it still got the yes-or-no answer right at the later cutoff even though it misread the clue next to the marked edge.

On another Rule Tiles board where all three plans were replayable, P1 emitted `UUUUD` in `9,694` tokens and P2 emitted `UULLL` in `11,910` tokens, and both lost. P3 won with `LLLDDRDRUUURULLLLDLUDDDRRRRD` in `15,891` tokens. The raw token count went up even though three passes already cost more per token.
{: #rule-tiles-plan}

### Compare token, compute and time budgets

One way to think about this is to ask how we count passes against a budget, and what we mean by a budget here. For example, the Rule Tiles win fit within 16K output tokens. Is the number of output tokens the budget we want to use? It depends on how we want to count the work. One option is to give each layer the same cost. For a prompt of length $L$ and a response of $T$ emitted tokens, that’s $\ell_r(L+T-1)$ layer applications, where $\ell_r$ is the applied depth at $r$ passes. The minus one is there because prefill produces the first output token, and the last output token needs no further forward pass. If we include the prompt, a budget of $w$ P1-equivalent output tokens corresponds to $24(L+w-1)$ VarLoop layer applications.

If we plug in the numbers for our experiment, a `1,000`-token prompt and a `16,000`-token P1-equivalent budget give us $24(1{,}000+16{,}000-1)=407{,}976$ layer applications. At 48 layers per position, P3 only gets room for at most `7,500` output tokens once you account for the prompt.

VarLoop’s [prelude and coda run once per position](#shared-weights-and-extra-computation). With an equal cost for each block, we count six prelude blocks, 12 core blocks per pass, and six coda blocks, for a total of 24 at P1 and 48 at P3. If we weight the work by the parameters used at each position, we count the experts selected for the token as well as the weights outside the loop. Only the core’s active weights count again on extra passes. VarLoop’s [model card](#train-the-shared-core) puts P1 at `3.4B` effective active parameters and adds about `1.0B` per core pass after that. So P3 costs about `1.6×` as much as P1 per position. We include the prompt in both the layer count and the parameter-weighted estimates.

<figure class="looped-results">
  <figcaption id="varloop-budget-caption">Correct VarLoop finals in P1 / P2 / P3 order. The work columns use P1-equivalent output-token cutoffs. With per-position weight <var>a</var><sub><var>r</var></sub>, an answer fits when <var>a</var><sub><var>r</var></sub>(<var>L</var> + <var>T</var> − 1) ≤ <var>a</var><sub>1</sub>(<var>L</var> + <var>w</var> − 1).</figcaption>
  <div class="looped-table-scroll" role="region" aria-labelledby="varloop-budget-caption" tabindex="0">
    <table aria-labelledby="varloop-budget-caption">
      <thead>
        <tr>
          <th scope="col" class="result-number">Cutoff</th>
          <th scope="col" class="result-number">By emitted tokens</th>
          <th scope="col" class="result-number">Equal layer costs</th>
          <th scope="col" class="result-number">Effective active parameters</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <th scope="row" class="result-number">16K</th>
          <td class="result-number">33 / 64 / 84</td>
          <td class="result-number">33 / 31 / 28</td>
          <td class="result-number">33 / 37 / 48</td>
        </tr>
        <tr>
          <th scope="row" class="result-number">30K</th>
          <td class="result-number">44 / 123 / 166</td>
          <td class="result-number">44 / 84 / 77</td>
          <td class="result-number">44 / 99 / 104</td>
        </tr>
        <tr>
          <th scope="row" class="result-number">60K</th>
          <td class="result-number">76 / 184 / 230</td>
          <td class="result-number">76 / 153 / 166</td>
          <td class="result-number">76 / 162 / 191</td>
        </tr>
      </tbody>
    </table>
  </div>
</figure>

As we can see from the table, the winning depth changes from column to column. It depends on how we define the budget. If we weight by effective active parameters, P3 leads at all three cutoffs. If we give each layer the same cost, P1 leads at the 16K cutoff and P2 leads at the 30K cutoff.

These gaps can actually be pretty small. With equal layer costs, counting decode work alone turns P1’s 16K lead into a tie (`33 / 33 / 33`).

What happens if we count seconds? We timed the same prompts across four replicas with two B200s each, using CUDA graphs, separate caches per pass, and up to eight concurrent requests per replica. Time starts at engine admission and includes communication and quantized kernel time. Each depth produces its own outputs.

Across the 750 held-out cases, median service time was `70.6`, `97.6`, and `142.3` seconds for P1, P2, and P3. By 60 seconds P2 led (`44`, `64`, and `57` solves). P3 took the lead by 120 seconds (`71`, `133`, and `140`), with a wider gap at 180 seconds (`76`, `167`, and `182`). By 300 seconds the counts reached `76`, `184`, and `229`. The last P3 solve came in after that.

At the 30K equal-layer cutoff, P2 led P3 by `0.9` percentage points across the 750 held-out puzzles. The graph below shows how the results change with each budget.

<div class="l-page">
  <iframe class="looped-figure" src="{{ 'assets/html/2027-04-30-puzzled-by-loops/puzzled-by-loops-figures.html' | relative_url }}?embed=1#scene=quality-budget" title="Correct answers under three budgets" loading="lazy" width="100%" height="760"></iframe>
</div>

<div class="caption">Select output-token, equal-layer or service-time cutoffs. With active-parameter weights, the 16K cutoff gives <code>33 / 37 / 48</code> solves and the 30K cutoff gives <code>44 / 99 / 104</code> (P1 / P2 / P3). <a href="#varloop-budget-caption">Compare both work proxies in the table</a>.</div>

Even at a fixed depth, thinking effort steers how many reasoning tokens the model is going to produce. Since looped models can vary both depth and reasoning tokens, we tested different thinking efforts in both checkpoints on two workloads.

On hosted Mini, we ran a 25-task suite with exact graders across 4,663 matched assignments, keeping the original task temperatures and a 60K cap. Surprisingly, lowering the effort helped. Mini solved more assignments at lower effort because the number of capped outputs fell significantly. Among the cases with valid answers at both effort levels of 0.9 and 0.5, lowering effort lost more solves than it gained.
{: #thinking-effort-comparison}

On native VarLoop, effort pulled in the opposite direction. On 150 held-out puzzles with a 60K cap, raising effort from 0.5 to 0.9 pushed both solves and caps up. Solves increased from `28` to `36` at P2 and from `35` to `46` at P3. Thinking effort seems to be a hyperparameter you need to tune for your task and model, even when both models come from the same lineage.

## Training looped models

Up to now, we’ve been looking at what happens when we run inference at different depths with the weights fixed. Let’s shift our focus to training. We’ll look at three ways to get a looped model, as well as what happens when we train adapters on a frozen checkpoint at fixed depth. We can train a model to loop from the start, repeat some of its layers at inference time (*test-time looping*), or convert an existing model through continued training.

### Boundaries, inputs and state updates

One of the biggest design decisions is how and where we put the loop in the architecture. A second, closely related decision is how many layers it spans and what information it carries from one pass to the next. In *Part I* of the topology study, Huang et al. compared two 730M models with identical budgets. Both stored 28 blocks, applied 112 blocks per position, and trained on 336B tokens. Looping the entire 28-block stack four times was less effective on MATH500 than sandwiching a 12-block core repeated eight times between an 8-block prelude and an 8-block coda. <d-cite key="huang2026topology"></d-cite>

<div class="l-page">
  <iframe class="looped-figure" src="{{ 'assets/html/2027-04-30-puzzled-by-loops/puzzled-by-loops-figures.html' | relative_url }}?embed=1#scene=recurrence" title="One core, several passes" loading="lazy" width="100%" height="760"></iframe>
</div>

<div class="caption">Step across the boundaries of the shared core and inspect the state at each pass.</div>

We can use the original input representation $e$ in every pass, with the update $h_{\mathrm{next}}=F(h,e)$. This way, the core keeps access to the starting input for the original token. In the same study, input injection increased BBH-CoT scores by `6.63` points and reduced MATH500 scores by `3.60` points. GLM-5.4 uses a gated residual update over two passes through 28 layers. Mini restarts each pass from the prelude representation and, starting with pass two, adds a gated message from the previous pass. In a scalar update like $h+g\Delta$, setting the gate $g$ to zero leaves $h$ untouched even though you have already paid to compute $\Delta$. <d-cite key="huang2026topology,zai2026glm54,tml2026inkling"></d-cite>

The figure above shows which layers repeat and what state each pass receives. The figure below lets you compare how different models implement the loop.

<div class="l-page">
  <iframe class="looped-figure" src="{{ 'assets/html/2027-04-30-puzzled-by-loops/puzzled-by-loops-figures.html' | relative_url }}?embed=1#scene=architectures" title="What each recurrent architecture reads" loading="lazy" width="100%" height="760"></iframe>
</div>

<div class="caption">Choose the token, layer and pass and inspect what the selected architecture reads.</div>

A pass can read from the preceding step. It can also pull from earlier layers at the same token or from earlier tokens in the sequence. LoopRes looks back across residuals at the current position. Mixture-of-Loops Transformer (MoLT) designs let later passes or a separate decoder attend to the earlier token states. <d-cite key="zhao2026loopres,zhu2026molt"></d-cite>

The exact architecture and composition vary across models. LoopRes learns weights over same-position residuals within a one-loop lookback. MoLT-KV restarts from the token embedding and attends strictly to earlier positions ($j<t$). MoLA puts same-position depth keys and values and sequence keys and values inside the same attention softmax. U-MoLT pairs the encoder with a separate decoder that cross-attends to the encoder memory up to and including the current position ($j\leq t$).

<details class="looped-figure-details">
  <summary>Compare residual reads in stock, repeated-core, and LoopRes models</summary>

<div class="l-page">
  <iframe class="looped-figure" src="{{ 'assets/html/2027-04-30-puzzled-by-loops/puzzled-by-loops-figures.html' | relative_url }}?embed=1#scene=e13" title="Read residuals across passes" loading="lazy" width="100%" height="760"></iframe>
</div>

<div class="caption">Switch among stock, repeated-core and LoopRes paths and inspect their residual sources.</div>

</details>

### Stability across passes

Running the same weights repeatedly doesn’t guarantee that the hidden state settles smoothly. It can drift or oscillate from one pass to another, and accuracy can change direction. In a published greedy VarLoop run on 200 GSM8K problems at effort zero, accuracy dipped from `89%` at three passes to `83%` at four before rebounding to `88%` at five. Both four and five passes were in VarLoop’s midtraining range. <d-cite key="agrawal2026limitcycle"></d-cite>

You can think of it in terms of a tiny scalar recurrence. Start at $x=0.5$ and repeatedly average with 1 using $(x+1)/2$. You get 0.75, 0.875, and 0.9375, which converge smoothly toward 1. Averaging with −1 pulls it toward −1 instead. If you swap the map to $-x$, the state flips between −0.5 and 0.5 endlessly. Published analyses derive conditions for fixed-point convergence and show how re-injecting the input keeps the state anchored to the input token. You could run this experiment on VarLoop by tracking its hidden states directly. <d-cite key="huang2026fixedpoints,labovich2026stability,agrawal2026limitcycle,tml2026varloop"></d-cite>

<details class="looped-figure-details">
  <summary>Step through converging and alternating recurrences</summary>

<div class="l-page">
  <iframe class="looped-figure" src="{{ 'assets/html/2027-04-30-puzzled-by-loops/puzzled-by-loops-figures.html' | relative_url }}?embed=1#scene=stability&amp;view=scalar" title="Convergence and oscillation across passes" loading="lazy" width="100%" height="760"></iframe>
</div>

<div class="caption">Step through the scalar examples.</div>

</details>

### Train the shared core

So how do we actually train a looped core in a model with a prelude, core, and coda? Different model families introduce recurrence at different stages. Ouro loops layers right from pretraining and adds reasoning supervision afterward. Mini and VarLoop share both pretraining and the first stage of midtraining. VarLoop then randomizes pass count during midtraining before post-training at three passes, while the released Mini stays fixed at three passes. <d-cite key="geiping2025recurrent,zhu2025ouro,tml2026varloop,tml2026inkling"></d-cite>

In terms of scale, Mini and VarLoop share the same stored weight footprint and first-pass active parameter count. As mentioned before, each extra pass adds compute roughly equivalent to 1.0B active parameters, putting Mini's reported effective active count at 5.4B at three passes. For context, Qwen3.5-2B is a standard dense model, while Qwen3.5-35B-A3B stores 35B parameters and activates 3B per token. <d-cite key="tml2026varloop,tml2026inkling,qwen2026qwen35small,qwen2026qwen35moe"></d-cite>

<details class="looped-figure-details">
  <summary>Compare the routes to a looped model</summary>

<div class="l-page">
  <iframe class="looped-figure" src="{{ 'assets/html/2027-04-30-puzzled-by-loops/puzzled-by-loops-figures.html' | relative_url }}?embed=1#scene=training-routes" title="How recurrent computation is introduced" loading="lazy" width="100%" height="760"></iframe>
</div>

<div class="caption">Compare native training, conversion and frozen repetition on the same diagram.</div>

</details>

If we reuse the same weights across passes, that also complicates the backward pass. Each pass contributes to the weight gradients. What we decide to keep in memory between passes affects the training cost.

In a three-pass model, full backpropagation flows both into the shared weights at each pass and backward through the hidden state connecting the passes. If we detach the state between passes, we truncate that cross-pass gradient to save memory. With activation checkpointing, we can preserve the exact gradient by discarding intermediate activations and then recomputing them during backpropagation. One published recipe samples a single recurrence depth per microbatch from a learned distribution and projects the carried state off the input direction before re-injecting the input. <d-cite key="huang2026fixedpoints"></d-cite>

<details class="looped-figure-details">
  <summary>Gradient paths through a shared core</summary>

<div class="l-page">
  <iframe class="looped-figure" src="{{ 'assets/html/2027-04-30-puzzled-by-loops/puzzled-by-loops-figures.html' | relative_url }}?embed=1#scene=recurrence&amp;view=training" title="One core, several passes (training view)" loading="lazy" width="100%" height="760"></iframe>
</div>

<div class="caption">Follow gradient routes and compare full backpropagation, truncation and recomputation.</div>

</details>

### Repeat layers with frozen weights

Another way to make a looped model is to repeat layers with frozen weights. A lot of current open-source models are standard transformers, so do you even need to train a model to loop? One training-free shortcut people have started exploring is to take an ordinary pretrained transformer and simply repeat a slice of its frozen layers at inference time. This is called test-time looping. The diagram below traces how layer calls and cache entries behave in this situation.

Here, a frozen four-layer window maps $x$ to $g(x)$. In a three-step Euler schedule, you apply $x\leftarrow x+(g(x)-x)/3$ three times while reusing the exact same weights on a slightly updated state at each substep. You can also explore other schedules below that either blend back toward an anchor state or repeat each individual layer. <d-cite key="chen2026trainingfree"></d-cite>

<div class="l-page">
  <iframe class="looped-figure" src="{{ 'assets/html/2027-04-30-puzzled-by-loops/puzzled-by-loops-figures.html' | relative_url }}?embed=1#scene=e09" title="Frozen layer repetition schematic" loading="lazy" width="100%" height="760"></iframe>
</div>

<div class="caption">Compare the layer calls and cache entries in the stock and Euler schedules. The schematic uses symbolic states.</div>

### Convert with continued training

If you already have a model and want to train it to be better at looping, you can continue training to convert it. You retrofit an existing model with repeated layers and keep training it. GLM-5.4 takes that route by adding repeated layers to GLM-5 and training further, while MoLT conversions rewire which hidden states each pass can read. <d-cite key="zai2026glm54,zhu2026molt"></d-cite>

To show how the published MoLT design changes the architecture, we drew it on Qwen3.5-2B. We first split its 24 layers into a shared encoder and a separate decoder. On every pass, the encoder restarts from the token embeddings and reads encoder history from earlier tokens along its feedback path. The decoder attends up to and including the current position. You can toggle between the views to compare the information paths with the stock model. The MoLT training results below come from the models in the paper. <d-cite key="zhu2026molt"></d-cite>

<div class="l-page">
  <iframe class="looped-figure" src="{{ 'assets/html/2027-04-30-puzzled-by-loops/puzzled-by-loops-figures.html' | relative_url }}?embed=1#scene=e05" title="Qwen to MoLT conversion schematic" loading="lazy" width="100%" height="760"></iframe>
</div>

<div class="caption">Compare stock Qwen with the MoLT conversion schematic.</div>

In this literature, the payoff from looping is usually reported in terms of either token efficiency or effective parameter scaling. On token efficiency, U-MoLT reports `1.7×` training-token efficiency at matched validation cross-entropy for a 700M model trained on 400B tokens. A Qwen3.5-0.8B-Base conversion with 100B continued-training tokens averaged `1.4×` across eleven domains. In a separate MoE comparison, mean perplexity across ten domains dropped from `13.99` to `13.24`, and mean accuracy across ten tasks increased from `60.1%` to `62.2%`. <d-cite key="zhu2026molt"></d-cite>

On effective size, an iso-depth study asked how big an untied model would need to be to match the fitted loss at 20 applied layers across one, two, four, and eight passes. Using FineWeb-Edu as the training data, the study found that the core's effective contribution scales as $r^{0.46}$ in the *equivalent-loss* size estimate. <d-cite key="schwethelm2026recurrence"></d-cite>

<details class="looped-figure-details">
  <summary>Compare layouts at fixed depth</summary>

<div class="l-page">
  <iframe class="looped-figure" src="{{ 'assets/html/2027-04-30-puzzled-by-loops/puzzled-by-loops-figures.html' | relative_url }}?embed=1#scene=iso-depth&amp;view=layout" title="Layer layouts at fixed depth" loading="lazy" width="100%" height="760"></iframe>
</div>

<div class="caption">Switch among four layouts with 20 applied layers per token.</div>

</details>

### Train a one-pass student

Passes are always going to add FLOPs. So what if you want the speed of a one-pass model but want what you get from a three-pass model? In *write-back*, we distill a deeper teacher into a shallow student by training it on the teacher’s full completions, including the thinking trace, so it learns to produce those tokens at its own lower depth. This is related to depth-induced preference training. <d-cite key="chen2026recurrence"></d-cite> We trained and evaluated both students at one pass while varying teacher depth on the adaptation set.

<details class="looped-figure-details">
  <summary>Step through write-back training</summary>

<div class="l-page">
  <iframe class="looped-figure" src="{{ 'assets/html/2027-04-30-puzzled-by-loops/puzzled-by-loops-figures.html' | relative_url }}?embed=1#scene=e10" title="Teacher, training and inference depth" loading="lazy" width="100%" height="760"></iframe>
</div>

<div class="caption">Step through teacher generation, target construction and training at fixed student depth.</div>

</details>

Both students were trained on the same 2,560 general-instruction prompts for one epoch. On the 2,048 adaptation prompts, one student got one-pass teacher completions and the other got three-pass teacher completions. Both shared the same 512 three-pass replay targets. We compared next-token cross-entropy at one pass over every saved continuation token. This includes thinking, final text when present, and the retained prefix of any trace that ran out of tokens. We masked out all the prompt tokens.

The two teachers produced noticeably different targets on those prompts. The P1 teacher had a median length of `901.5` tokens, while the P3 teacher had a median of `761.5` tokens and hit the cap in `255` fewer cases.

But we got a surprise. When we evaluated both one-pass students on 120 held-out puzzles, the student trained on P3 targets solved fewer puzzles and hit the cap more often, even though its teacher hit the cap far less often and produced fewer tokens at the median. One possible factor is that holding the update count fixed gave the P1-target student nearly three times as many supervised tokens on the adaptation set.

<figure class="looped-results">
  <figcaption id="varloop-writeback-caption">VarLoop write-back on 120 held-out puzzles. At the same update count, the P1 teacher supplied about <code>2.8×</code> as many adaptation target tokens as the P3 teacher (<code>23.14M</code> and <code>8.21M</code>). Both students also saw identical three-pass replay targets.</figcaption>
  <div class="looped-table-scroll" role="region" aria-labelledby="varloop-writeback-caption" tabindex="0">
    <table aria-labelledby="varloop-writeback-caption">
      <thead>
        <tr>
          <th scope="col">VarLoop condition</th>
          <th scope="col" class="result-number">Correct</th>
          <th scope="col" class="result-number">Valid</th>
          <th scope="col" class="result-number">Capped</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <th scope="row">Frozen model at one pass</th>
          <td class="result-number">9</td>
          <td class="result-number">71</td>
          <td class="result-number">34</td>
        </tr>
        <tr>
          <th scope="row">P1 student with one-pass adaptation targets</th>
          <td class="result-number">13</td>
          <td class="result-number">49</td>
          <td class="result-number">68</td>
        </tr>
        <tr>
          <th scope="row">P1 student with three-pass adaptation targets</th>
          <td class="result-number">4</td>
          <td class="result-number">36</td>
          <td class="result-number">80</td>
        </tr>
        <tr>
          <th scope="row">Frozen model at three passes</th>
          <td class="result-number">34</td>
          <td class="result-number">95</td>
          <td class="result-number">19</td>
        </tr>
      </tbody>
    </table>
  </div>
</figure>

For example, on one Loop Grid puzzle, the P1-target student reasoned its way to the correct `no` in `1,712` thinking tokens, while the P3-target student was still enumerating cell constraints when it hit the cap. On a Four in a Row board, both finished, but the P3-target student wrote a shorter trace and dropped into column 4 when column 3 was the win. So we can’t say that training a one-pass student on P3 traces will always work better than training it on more P1 tokens.

<details class="looped-figure-details">
  <summary id="write-back-training-settings-caption">Write-back training settings</summary>
  <figure class="looped-results">
    <div class="looped-table-scroll" role="region" aria-labelledby="write-back-training-settings-caption" tabindex="0">
      <table aria-labelledby="write-back-training-settings-caption">
        <thead><tr><th scope="col">Setting</th><th scope="col">Both write-back runs</th></tr></thead>
        <tbody>
        <tr><th scope="row">Student weights</th><td>VarLoop revision <code>91a57fe2</code>, with only the twelve shared core layers trained.</td></tr>
        <tr><th scope="row">Optimizer</th><td>AdamW at a fixed <code>3 × 10⁻⁶</code> learning rate, with a global batch of <code>16</code>.</td></tr>
        <tr><th scope="row">Loss</th><td>Cross-entropy on the saved continuation tokens, with all prompt tokens masked.</td></tr>
        <tr><th scope="row">Teacher generation</th><td>High thinking effort and greedy decoding, with up to <code>60,000</code> continuation tokens within a <code>65,536</code>-token context. Capped continuations were kept as generated.</td></tr>
        <tr><th scope="row">Student evaluation</th><td>Effort <code>0.5</code> and temperature <code>1</code>.</td></tr>
        </tbody>
      </table>
    </div>
  </figure>
</details>

### Fine-tuning Mini at a fixed depth

Up to now, we’ve been asking what we get from spending more passes at inference. Write-back asks how much a student can bring over from a teacher while running at one pass. Mini already runs at three passes. What can we learn from training alone in this case? We tried transferring skills across operations and games, with and without explanations. We looked at which answers were valid and which were correct.

#### Transfer across operations and games

We used rank-16 LoRA on the hosted Mini checkpoint for all transfer experiments. We evaluated at effort 0.5 and temperature 1 with a 60K output cap.

We fine-tuned Mini for 16 updates on 256 instruction-following targets. On held-out filter-and-sort prompts, the solve count barely moved. On the 750 puzzles, solves dropped from `235` to `205`, mostly because Mini produced fewer valid outputs.

Next, we tested compositional generalization on table operations. We trained on pairs of operations and checked whether the model could compose them in unseen orders. In this case, the order matters. Sorting before taking the top row changes which row gets selected. Each adapter trained on 256 examples with matched counts of each operation at each position. One saw other operation pairs, while the other trained directly on the two target orders.

The example below shows where things broke down. Three records tied on score, and the tiebreaker sorts by record ID to give `D, E, I`. The other-pairs adapter wrote `I, E, D` and carried that reverse order through the remap. When we told it the correct sorted order as an intermediate result, it remapped the records cleanly. The failure was already locked in after the first step.

Frozen Mini got both orders right on `47/50` tables, whereas the other-pairs adapter fell to `23/50` and the target-pairs adapter got `30/50`. Across 100 single-order prompts, feeding the other-pairs adapter the right intermediate result rescued `24` of its `32` failures. On those cases, it could execute the second operation once the first was fixed.

<details class="looped-figure-details">
  <summary>Inspect order changes and supplied intermediates</summary>

<div class="l-page">
  <iframe class="looped-figure" src="{{ 'assets/html/2027-04-30-puzzled-by-loops/puzzled-by-loops-figures.html' | relative_url }}?embed=1#scene=mini-composition" title="Changing operation order changes the answer" loading="lazy" width="100%" height="760"></iframe>
</div>

<div class="caption">Change the operation order and work through a saved table or compare the two- and three-step results.</div>

</details>

On the full puzzle set, those adapters solved far fewer boards. The other-pairs adapter got `48/750` and the target-pairs adapter got `37/750`, down from `235/750`. This may be because of the difference between the original training data and the new data we generated.

We saw the same pattern when training adapters on synthetic move and grid exercises. The adapters often produced answers that tripped the grader. Across the full 750-puzzle suite, each adapter produced over 300 malformed outputs. The move and grid adapters solved `56/750` and `43/750`, respectively.

<details class="looped-figure-details">
  <summary>Compare component exercises with full-game scores</summary>

<div class="l-page">
  <iframe class="looped-figure" src="{{ 'assets/html/2027-04-30-puzzled-by-loops/puzzled-by-loops-figures.html' | relative_url }}?embed=1#scene=mini-game-transfer" title="Do exercise gains transfer to games?" loading="lazy" width="100%" height="760"></iframe>
</div>

<div class="caption">Compare the adapters on component exercises and held-out puzzles.</div>

</details>

To address the formatting issue, we tried mixing real game traces into general instructions. A move-family adapter and a grid-family adapter each trained on twelve complete solver-accepted traces from its family and 244 general instructions. On the full suite, the move-family adapter moved solves up to `251/750`, and the grid-family adapter landed at `232/750`, right around frozen Mini’s `235/750`.

We held out two games, Stacking Tactics and Loop Grid, to see if Mini could learn from one game and apply it to another. The move-family and grid-family adapters matched or trailed frozen Mini on those games, as you can see below.

<details class="looped-figure-details">
  <summary>Compare related-game training on held-out puzzles</summary>

<div class="l-page">
  <iframe class="looped-figure" src="{{ 'assets/html/2027-04-30-puzzled-by-loops/puzzled-by-loops-figures.html' | relative_url }}?embed=1#scene=mini-family-transfer" title="Do Mini adapters transfer to held-out games?" loading="lazy" width="100%" height="760"></iframe>
</div>

<div class="caption">Compare the two held-out games or the full suite. The Details view shows accuracy among valid answers, paired solve changes, and median thinking length.</div>

</details>

#### Train for earlier answers

The other thing we considered was training Mini to respond sooner with fewer reasoning tokens. As you saw above, we tested how many VarLoop answers survived tighter compute cutoffs. Now we were asking a training-time question on fixed-depth Mini. If we fine-tune it on shorter worked explanations, do correct answers arrive sooner? We [tracked solves across token cutoffs](#when-a-final-answer-arrives) using two teachers. In both cases, Mini solved more puzzles at the early cutoff and fewer by the full 60K budget than its matched control. Mini used fewer thinking tokens in both cases.

To build the targets, we first took general instructions and reference answers from NVIDIA’s Nemotron dataset, then asked DeepSeek V4.1 Flash to write concise worked explanations. We fine-tuned Mini to put the short explanation in its thinking channel before giving the original final answer. The matched control used the same instructions and answers with Nemotron’s original reasoning. We ran the same paired experiment using short explanations from Sol 6.2. <d-cite key="nvidia2026nemotronchat"></d-cite>

We also included a Direct DeepSeek recipe, giving DeepSeek only the instruction and training Mini on both the reasoning and the final answer DeepSeek produced on its own. We compared it with frozen Mini as the unadapted baseline. You can see the training setup below.

<figure class="looped-results">
  <figcaption id="mini-worksheet-design">Mini training recipes. Every row was evaluated on the same 750 held-out puzzles.</figcaption>
  <div class="looped-table-scroll" role="region" aria-labelledby="mini-worksheet-design" tabindex="0">
    <table aria-labelledby="mini-worksheet-design">
      <thead><tr><th scope="col">Condition</th><th scope="col" class="result-number">Training rows</th><th scope="col" class="result-number">Updates</th></tr></thead>
      <tbody>
        <tr><th scope="row">Frozen Mini</th><td class="result-number">0</td><td class="result-number">0</td></tr>
        <tr><th scope="row">DeepSeek short explanations and original-target control (each)</th><td class="result-number">250</td><td class="result-number">16</td></tr>
        <tr><th scope="row">Sol short explanations and original-target control (each)</th><td class="result-number">242</td><td class="result-number">16</td></tr>
        <tr><th scope="row">Direct DeepSeek</th><td class="result-number">222</td><td class="result-number">14</td></tr>
      </tbody>
    </table>
  </div>
</figure>

At the full 60K allowance, frozen Mini led this comparison. With DeepSeek’s short explanations, Mini solved `51` puzzles by 8K tokens, ahead of frozen Mini (`32`) and its matched control (`13`). By 16K, frozen Mini was ahead again. My guess is that Mini learned to finish early from the short explanations.

One benefit was that even at 60K, the short explanations gave us `106` more valid finals, but solves dropped from `197` to `108`. We can train Mini to shorten its thinking traces, but we may need training data that more closely matches the puzzles to keep the same performance.

<details class="looped-figure-details">
  <summary>Compare solves, valid answers and caps by training recipe</summary>

<div class="l-page">
  <iframe class="looped-figure" src="{{ 'assets/html/2027-04-30-puzzled-by-loops/puzzled-by-loops-figures.html' | relative_url }}?embed=1#scene=mini-sft-outcomes" title="What changes after Mini fine-tuning?" loading="lazy" width="100%" height="760"></iframe>
</div>

<div class="caption">Switch recipes and games to compare solves, answer validity and thinking.</div>

</details>

Sol's short explanations showed a milder version of the same curve, which you can see in the figures below.

<details class="looped-figure-details">
  <summary>Compare when correct finals arrived</summary>

<div class="l-page">
  <iframe class="looped-figure" src="{{ 'assets/html/2027-04-30-puzzled-by-loops/puzzled-by-loops-figures.html' | relative_url }}?embed=1#scene=mini-sft-tokens" title="How soon does Mini solve a game?" loading="lazy" width="100%" height="760"></iframe>
</div>

<div class="caption">See how many correct answers had arrived by each token cutoff in the saved 60K runs.</div>

</details>

We inspected the traces to see what was happening. On Stacking Tactics case `064`, both the original-target and Direct DeepSeek variants identified the winning move (`PLACE X2 7`) in their thinking. Yet only Direct DeepSeek played it. Across all 50 Stacking Tactics boards, DeepSeek’s short explanations cut explicit mentions of the winning move from 31 to six, and Mini solved fewer boards. On Fence Puzzle, valid answers increased from `17/50` to `47/50`, but the number of boards where the horse was contained fell from ten to five. Neither version found an optimum.

<details class="looped-figure-details">
  <summary>Compare winning moves in the trace and final answer</summary>

<div class="l-page">
  <iframe class="looped-figure" src="{{ 'assets/html/2027-04-30-puzzled-by-loops/puzzled-by-loops-figures.html' | relative_url }}?embed=1#scene=mini-sft-traces" title="Move in the trace versus the final answer" loading="lazy" width="100%" height="760"></iframe>
</div>

<div class="caption">Compare explicit winning move strings with the emitted finals in four solver-checked pairs.</div>

</details>

#### Reward the final answer

The last thing to consider here is what happens if we reward the final answer. We tried a small outcome-RL run on Mini, rewarding exact numeric answers on 16 general problems using thinking rollouts. The change in puzzle solves was inconclusive. On a separate numeric evaluation, frozen and adapted Mini tied on every problem. Across the 750 puzzles, solves increased by six, with 79 gains and 73 losses. You can see the training setup and the results below.

<details class="looped-figure-details">
  <summary>Compare numeric rewards with held-out game outcomes</summary>

<div class="l-page">
  <iframe class="looped-figure" src="{{ 'assets/html/2027-04-30-puzzled-by-loops/puzzled-by-loops-figures.html' | relative_url }}?embed=1#scene=mini-outcome-rl" title="Outcome rewards and held-out games" loading="lazy" width="100%" height="760"></iframe>
</div>

<div class="caption">Compare frozen and adapted Mini on numeric draws and the shared 750 game assignments.</div>

</details>

If you step back from these fixed-depth Mini runs, the recurring theme is that narrow wins can be deceptive. An adapter can improve a subskill or shorten a response, but it can also hurt accuracy or formatting. This is familiar from RL, but it was interesting to see it in SFT as well, especially when starting with a strong checkpoint. Whenever we pick adaptation targets, we have to evaluate both the targeted skill and the completed answer to see whether the skill carries over.

## Follow a token through the server

One way we can change latency and memory requirements is by changing how we serve the model, even if the weights are frozen. We’ll start with the cache and sample puzzle answers to see what changes when we use native terminal KV. Then we’ll measure throughput and greedy outputs under CUDA-graph batching and get into prefill schedules, contrastive decoding, and speculative verification.

### Cache state across passes

Let’s start with the KV cache. As the [attention history table](#causal-cache-caption) illustrates, an earlier token can have different keys and values at different passes through the same layer. The layer can receive a different hidden state each time. In our [Rule Tiles request](#rule-tiles-plan), the engine processes the prompt and writes the history during prefill so the last prompt token emits the first output token. During decode, each newly generated thinking or answer token adds its keys and values to the cache. A looped model server has to pick a cache policy that determines which passes write and which ones just read. In the benchmarks below, time to first token tracks the initial wait within the stated serving boundary, and aggregate throughput counts the tokens produced per second across concurrent requests.

For full context retention, the memory math is pretty straightforward. We can multiply batch size, context length, KV heads, head width, bytes per element, and the number of cached attention applications, then double that for the keys and values. A single request at 2,048 tokens with four KV heads of width 64 in 2-byte precision takes 2 MiB per attention application, or 32 MiB across sixteen attention applications. We can use sliding-window attention to trim that footprint to a shorter horizon. Short-convolution and recurrent states live in their own separate buffers.

<div class="l-page">
  <iframe class="looped-figure" src="{{ 'assets/html/2027-04-30-puzzled-by-loops/puzzled-by-loops-figures.html' | relative_url }}?embed=1#scene=e07" title="Which pass writes and reads the cache?" loading="lazy" width="100%" height="760"></iframe>
</div>

<div class="caption">Switch cache policies to see which passes read and write each cache.</div>

In the *full history* case, every core layer keeps a separate KV cache for every pass. To save memory, we can let later passes read the first pass’s attention and convolution history. With *native terminal KV*, passes share the *final* pass’s attention history, with separate short-convolution states per pass. In the literature, KV Replay reads keys and values from a chosen pass, while the Looped Prediction Transformer trains end-to-end with a shared memory bank and an explicit read/write schedule. <d-cite key="licakova2026kvreplay,monea2026sharedmemory"></d-cite>

Does shrinking the cache preserve accuracy? In *Part II* of their fixed-point paper, Huang et al. give conditions for equivalence in the limit involving stable prefix KV states and a contractive update at the current token. On two 1.6B five-pass models, cutting the cache from twelve banks to four barely reduced GSM8K accuracy for the model trained with a learned depth prior. It reduced accuracy substantially for the model trained at a fixed depth. <d-cite key="huang2026fixedpoints"></d-cite>

In our case, we tested native terminal KV by sampling each policy at temperature 1 on the same 120 held-out VarLoop P3 puzzles. We used the same eight cases per game as in write-back and generated a fresh full-history control. Full history got `34` solves out of `100` valid finals, and terminal KV got `30` solves. Terminal KV gained ten solves and lost fourteen.

On one Loop Grid board, full history got `no` right using a quick vertex-degree argument. Terminal KV spent over four times as many tokens working through global connectivity.

With four concurrent requests, terminal KV roughly halved logical attention cache memory, and decode throughput went from `820.8` to `816.1` produced tokens per second. In another timing check, we processed the same 60,904-token prompt from scratch. Time to first output token went from `1.74` seconds with full history to `0.64` with terminal KV.

Why would prefill be faster if both policies still run all three passes and compute and write KV on every pass? Terminal KV allocates one attention cache per core layer and overwrites it on each pass. Writing to a smaller set of buffers could change memory traffic. We could profile the engine to see which part accounted for the difference. [vLLM implementation](https://github.com/vllm-project/vllm/blob/54b713f990214bce1fda519caa89e15523828776/vllm/models/inkling2/nvidia/attention.py#L424)

<details class="looped-figure-details">
  <summary>Inspect native terminal KV</summary>

<div class="l-page">
  <iframe class="looped-figure" src="{{ 'assets/html/2027-04-30-puzzled-by-loops/puzzled-by-loops-figures.html' | relative_url }}?embed=1#scene=terminal-kv" title="Native terminal attention KV" loading="lazy" width="100%" height="760"></iframe>
</div>

<div class="caption">Compare puzzle outcomes, cache size, decode throughput, and fixed-history prefill time.</div>

</details>

### Batch size, throughput, and outputs

Larger batches gave us higher throughput and different greedy outputs. All three batching comparisons used CUDA graphs, greedy decoding at effort 0.9, and two B200s with tensor parallelism. On the 256-request VarLoop P3 workload, moving to batch 8 nearly doubled throughput from `261.0` to `506.0` generated tokens per second and reduced total generation-loop time from `14,300` to `5,867` seconds. The batch also produced fewer tokens.

We saw higher throughput on the 32-request puzzle workloads too, but the workloads scaled differently. With batch 8, throughput increased more than fivefold on both. You can look at the numbers below.

<div class="l-page">
  <iframe class="looped-figure" src="{{ 'assets/html/2027-04-30-puzzled-by-loops/puzzled-by-loops-figures.html' | relative_url }}?embed=1#scene=batching-timing" title="Batch size and observed generation time" loading="lazy" width="100%" height="760"></iframe>
</div>

<div class="caption">Switch among the three saved workloads and compare time, token volume and throughput.</div>

### Prefill and decode schedules

The other thing to consider is how you schedule *prefill*. That changes both time to first token and the downstream answers. In Zhu et al.’s U-MoLT paper, pure Mixture-of-Loops (MoL) starts with empty caches and goes through the tokens sequentially, so each position reads settled memory from earlier ones. Hybrid-2 instead runs two parallel prefill passes across the prompt to seed the memory, then decodes with one traversal per token. On an H20, this cut total time for 128 prompt tokens and 64 decode steps from `2.39` to `0.99` seconds. <d-cite key="zhu2026molt"></d-cite>

Huang et al. tried another prefill shortcut in *Part II* of their study. They swapped in a distilled model for prefill and kept the teacher decoder. At batch 8 and 8K prompt tokens, prefill latency dropped from `1,482` to `830` ms, and mean downstream accuracy dropped from `60.00%` to `55.53%`. <d-cite key="huang2026fixedpoints"></d-cite>

We tried a simple training-free version on VarLoop. We populated the later-pass prompt caches with first-pass prompt history while still running all three passes on the final prompt position and each decoded token. Across 15 matched greedy requests, every sequence diverged. The shortcut nudged solves up from `1/15` to `2/15`, tripled valid finals from `2/15` to `6/15`, and cut capped outputs from `13/15` to `9/15`. Median time to first token fell from `2.26` to `1.72` seconds, but median total time barely moved.
{: #varloop-shallower-prefill}

### Early and late readouts in LoopCD

One of the other things to consider is when to do the readout. A looped model generates intermediate states on its way to the final pass, so you can contrast an early readout against the last one. Loop-wise contrastive decoding (LoopCD) runs the coda and output head after pass 1 to get early logits $z_1$, then contrasts them with the standard late logits $z_r$. At strength 0.5, it scores tokens by $z_r+0.5(z_r-z_1)$, boosting tokens whose logits increased. <d-cite key="liu2026loopcd"></d-cite>

<div class="l-page">
  <iframe class="looped-figure" src="{{ 'assets/html/2027-04-30-puzzled-by-loops/puzzled-by-loops-figures.html' | relative_url }}?embed=1#scene=e06" title="Contrast early and late logits" loading="lazy" width="100%" height="760"></iframe>
</div>

<div class="caption">Step from early and late readouts through contrast to token selection.</div>

Does this extra readout help VarLoop finish more answers? On Two-Tone Regions, LoopCD cut caps from seven to two in the first draw and from five to three in the second. Neither method solved a board in either draw.

We ran two independent 120-case draws comparing standard P3 against LoopCD at effort 0.9, temperature 1, and a 60K cap. Solves increased from `36` to `43` in the first draw and from `35` to `37` in the second, and caps fell from `45` to `25` and from `42` to `30`. The median paired reduction in closed thinking length was `4,429` and `3,417` tokens, respectively. Even with fewer thinking tokens, median service time fell from `262.1` to `248.6` seconds in the first draw and increased from `251.5` to `276.8` seconds in the second. You can look at the results below.

<details class="looped-figure-details">
  <summary>Compare both LoopCD draws</summary>

<div class="l-page">
  <iframe class="looped-figure" src="{{ 'assets/html/2027-04-30-puzzled-by-loops/puzzled-by-loops-figures.html' | relative_url }}?embed=1#scene=loopcd-sampled" title="Ordinary decoding and LoopCD across 15 games at temperature 1" loading="lazy" width="100%" height="760"></iframe>
</div>

<div class="caption">Switch between the sampled cohort and the independent replication.</div>

</details>

### Checking a draft against the original decoder

An early readout can also act as a built-in *draft model* in speculative decoding. It can propose tokens that the full decoder then verifies. Under greedy speculation, the engine accepts the matching prefix, emits the verifier’s token at the first mismatch, and throws away the rejected suffix’s cache. WaveFront pipelines shallow drafting alongside deeper verification. <d-cite key="ha2026wavefront"></d-cite> Floodgates trains a shallow drafter to fill learned mask slots in parallel using verified final-pass KV from earlier tokens. In both setups, the full verifier has the final say over every committed token. <d-cite key="leviathan2023speculative,suleymanzade2026floodgates"></d-cite> You can look at the examples below.

<div class="l-page">
  <iframe class="looped-figure" src="{{ 'assets/html/2027-04-30-puzzled-by-loops/puzzled-by-loops-figures.html' | relative_url }}?embed=1#scene=e08" title="Draft, verify, commit" loading="lazy" width="100%" height="760"></iframe>
</div>

<div class="caption">Switch serving schedules and step through draft, verification and committed tokens. The schematic counts token-pass applications.</div>

Published results show speedups when verification is heavy. Yang et al. ran batch-one greedy speculation with a six-token draft window. Draft depths of four, six, and eight yielded `4.89`, `5.59`, and `6.03` tokens per round, cutting time per token to `43.4%`, `45.3%`, and `48.6%` of serial. <d-cite key="yang2026speculative"></d-cite> Floodgates reports batch-one speedups of `3.70×` on GSM8K and `3.68×` on MATH500. <d-cite key="suleymanzade2026floodgates"></d-cite>

We ran WaveFront and pass-one KV reuse benchmarks on Mini at its fixed three passes, with batch-one eager mode on two B200s and 15 prompts, one per game. WaveFront matched serial token for token on all 15 Mini prompts, but ran slower on every one. Pass-one KV reuse halved Mini’s median cache buffer per GPU. Every sequence changed, every one hit the cap, and Mini often got stuck repeating tokens.

### Routing and early exits

The final two things to know about are routing and early exits. The hidden state evolves across passes in a looped model, so a mixture-of-experts router can pick different experts on each pass. All experts live in stored weights, and each pass pays for its chosen experts plus the always-on layers. One published design gives the final two calls different learned input offsets so the shared core can execute them in parallel, then mixes the output distributions with a gate. <d-cite key="csordas2024moeut,williams2026mixtures"></d-cite>

Early exiting can only save compute if the engine can skip the remaining passes for finished positions. If one token needs a single pass and the other needs three, keeping both in a fixed three-pass batch uses six token-pass slots. Regrouping after pass 1 lets only the second token continue, cutting the total to four slots. Dropping a sublayer removes work. If we zero out a gate after computing an update, we still do the full computation. <d-cite key="zheng2026carving,wu2026halting,schwethelm2026batching"></d-cite>

<details class="looped-figure-details">
  <summary>Compare fixed batching and regrouping after an exit</summary>

<div class="l-page">
  <iframe class="looped-figure" src="{{ 'assets/html/2027-04-30-puzzled-by-loops/puzzled-by-loops-figures.html' | relative_url }}?embed=1#scene=allocation&amp;view=halting" title="Passes, generated words, and early exits (halting view)" loading="lazy" width="100%" height="760"></iframe>
</div>

<div class="caption">See which positions still run after a token exits, with and without regrouping.</div>

</details>

### Choosing an inference setup

<figure class="looped-results">
  <figcaption id="inference-choices-caption">What to measure when choosing a looped-model inference setup.</figcaption>
  <div class="looped-table-scroll" role="region" aria-labelledby="inference-choices-caption" tabindex="0">
    <table aria-labelledby="inference-choices-caption">
      <thead><tr><th scope="col">Goal</th><th scope="col">What to compare</th><th scope="col">What to check</th></tr></thead>
      <tbody>
        <tr><th scope="row">More solves by a deadline</th><td>Run the same requests at each supported depth on the target engine.</td><td>Count correct finals within the deadline. Check whether the same depth leads at the time limit you expect to use.</td></tr>
        <tr><th scope="row">Smaller KV memory</th><td>Start with the checkpoint’s native cache. Measure first-pass reuse against that baseline if the engine supports it.</td><td>Check memory, answer validity, and repetition. Repeat sampled comparisons before attributing a small solve difference to the cache policy. Use native terminal KV where the model supports it.</td></tr>
        <tr><th scope="row">Earlier usable answers</th><td>Compare LoopCD with ordinary decoding at the same depth.</td><td>Measure time to a correct final. Shorter responses can still take longer when each token requires an extra readout.</td></tr>
        <tr><th scope="row">Better serving throughput</th><td>Vary prefill scheduling and batch size separately on the same workload.</td><td>Check aggregate throughput, first-token delay, and whether the outputs and scores change.</td></tr>
      </tbody>
    </table>
  </div>
</figure>

## Conclusion

Stepping back across everything we tested, looping is more subtle than “more passes equals a smarter model.” We started with a hand-built dictionary that followed pointers by construction. With a fixed learning rate, our small toy models got no reliable benefit from repeating the block. In a separate study, Sesodia et al. found that equally deep untied models could learn graph traversal with a lower learning rate. <d-cite key="sesodia2026permutation"></d-cite>

In the VarLoop sweep, extra passes sometimes gave us an answer we’d consider valid even if it was incorrect. On other puzzles, they sometimes turned a valid wrong answer into a correct one. The effect varied from puzzle to puzzle, and how often the checkpoint saw different pass counts may also have played a role. That’s why we included different kinds of puzzles in the same experiment, so we could look at differences like these.

For example, looking past the binary scores often mattered. A model can name a winning move in its thinking trace and still play a losing move. Or it can build a valid fence but earn no credit for missing the optimum. Inspecting the board state often showed progress that exact-match scores missed.

So when do these answers actually show up? Repeating the core adds work at each token position. In our saved runs, the improvement under a tight budget depended on how we counted that work, which puzzles we included, and how long we waited. We saw a related trade-off with Mini. Compared with training on the original reasoning, training on short explanations brought more correct answers at early token budgets. The advantage disappeared at later budgets.

How we serve these models can change speed and outputs even with the weights frozen. In our small eager-mode experiments on Mini, WaveFront matched serial token for token and still took longer. Most of these requests hit the output cap. Reusing first-pass history saved memory and changed the greedy sequences. On a new workload, we’d compare supported depths on the engine we plan to use and count the correct answers that arrive within our time and memory limits.

That brings us to the end of our primer on looped models through puzzle experiments. We hope you’re no longer puzzled by loops.

