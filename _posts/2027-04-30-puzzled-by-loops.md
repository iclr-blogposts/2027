---
layout: distill
title: "Puzzled by Loops? Exploring looped transformers through puzzles"
description: "What is a looped transformer? A looped transformer can run the same block of weights several times before it emits a token. And it is always a point of contention whether our compute is best served by emitting tokens or running the same block of unchanged weights. We'll start with a dictionary lookup and use around 15 puzzles to see when the extra passes help. Along the way, we'll look at how looped models are trained, when it is a good idea to use them, and what it costs to serve them."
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

One of the best analogies that I first picked up when I was learning about transformers was to think of a transformer as a way of looking up a word in a dictionary. You can think of the query as the word that you have in mind. The headwords in the dictionary are the keys, and the definitions are the values. Sometimes, if you pick up a dictionary, an entry doesn't define the word at all. It just redirects you to another entry, which is also often the case, for example, in Wikipedia. Now imagine you had a dictionary that was made entirely of those cross-references. So if you look up Ann, it points to Ben. Ben points to Cal, and Cal points to Dee. If you start with Ann and feed each result back in as your next query, then three rounds through the same dictionary will land you on Dee.

And that is the core intuition behind a looped transformer. A *pass* is a single trip through the shared block or stack of layers, where each pass reads the state computed by the one before it. Running extra passes through the model lets it update that hidden state before it produces the next token. A standard transformer can also chain operations across different layers in one single forward pass. And either of these models can write out a chain of thought to process reasoning, using each generated token as context for the next. But in a looped model, you are using the same block, or the same dictionary, for multiple passes. For example, when we do our puzzles, you will see that VarLoop can do both. It can revisit the shared layers before producing a token, and it can keep working by writing out more reasoning tokens.

And this idea has a clear lineage. The Universal Transformer shared a single transition block across depth and could stop at different depths for different positions. Other models such as Huginn and Ouro brought recurrent depth to the current crop of autoregressive language models. <d-cite key="dehghani2018universal,geiping2025recurrent,zhu2025ouro"></d-cite> For our main experiments, we use Inkling 2 Mini and VarLoop. Mini is fixed at three passes, while VarLoop was trained with one to five passes in later midtraining and post-trained at three passes. <d-cite key="tml2026inkling,tml2026varloop"></d-cite> The network splits into three pieces. A *prelude* processes the input at each token position. A shared *core* is a set of layers that updates the hidden state across multiple passes. A *coda* maps the final state to the next-token prediction, which the model uses to emit a token. Throughout this post, we'll call a single execution of one layer at one token position a *layer application*.

We will start small, following dictionary links by hand and checking whether a tiny transformer can actually learn the same procedure as a looped transformer model. From there, we will put VarLoop through [different puzzles](#fifteen-puzzles-and-what-they-test) to see what extra passes actually change and, just as importantly, how many correct answers still arrive once we fix the token, compute, or wall-clock budgets. The final two sections zoom out to the practical engineering trade-offs of using the same layer multiple times and what that means for building and serving looped models. We'll go from what the shared weights learn to what the inference server has to keep in its KV cache.

### From a lookup to a repeated block

To talk concretely about dictionary lookups, we can represent each name as a one-hot vector, with a one at its index and zeros everywhere else. Each entry's key is then its name vector, and its value is the vector that it points to. In the interactive figure below, both the exact lookups and the soft attention steps are computed directly from these hand-built vectors. You can see the exact lookup cleanly returning a single value vector at each hop.

<div class="l-page">
  <iframe class="looped-figure" src="{{ 'assets/html/2027-04-30-puzzled-by-loops/puzzled-by-loops-figures.html' | relative_url }}?embed=1#scene=e01" title="Follow the key" loading="lazy" width="100%" height="760"></iframe>
</div>

<div class="caption">Predict the endpoint, then step through the lookups with exact selection or soft attention.</div>

Soft attention replaces that hard selection with a softmax over similarity scores, using the resulting weights to blend the succeeding vectors. In the figure's 16-node permutation, suppose that the right node currently holds the probability mass $p$, while the other 15 nodes split the remaining $1-p$ evenly. After one more hop, the next correct node receives

$$
p_{\mathrm{next}} = \frac{1}{1 + 15\exp[-\beta(p - (1-p)/15)]}.
$$

Here, $\beta$ is the inverse temperature. It controls how sharply the lookup locks onto the closest key. Starting from $p=1$ and setting the scale to 3 drops the mass on the right node to roughly 0.572, 0.254, and 0.110 over three passes. If you bump the scale to 6, the third pass still keeps around 0.953, and at scale 12 it holds at 0.999908. You can notice that even at scale 3, the true endpoint can still come out ranked first after most of the probability mass has leaked elsewhere, which is a consequence of the table's symmetry.

A real transformer works on the same principle. In this case, we have learned projections. At the current position, it builds a query from the hidden state and then computes keys and values from all positions that the query is allowed to see. In a causal transformer, these are the current and earlier positions. The attention mechanism then runs a softmax over the query-key scores and uses those weights to mix the value vectors. The output updates the hidden state, which then passes through a feed-forward network at each position. <d-cite key="vaswani2017attention"></d-cite>

<div class="l-page">
  <iframe class="looped-figure" src="{{ 'assets/html/2027-04-30-puzzled-by-loops/puzzled-by-loops-figures.html' | relative_url }}?embed=1#scene=model" title="Single transformer block" loading="lazy" width="100%" height="760"></iframe>
</div>

<div class="caption">Step through the attention and feed-forward operations of a single block.</div>

The interactive diagrams in this blog post are adapted from the *Transformer Explainer* canvas, originally built by Aeree Cho and colleagues at Georgia Tech's Polo Club of Data Science. <d-cite key="cho2026transformer"></d-cite> [Original explainer](https://poloclub.github.io/transformer-explainer/) · [Source code and MIT license](https://github.com/poloclub/transformer-explainer/tree/bfe50afba10b9b560b84143ee1107d977defa74f)
{: #visualization-credits}

In our hand-built lookup, each value conveniently doubles as the next key. A looped transformer generalizes the pattern that we have hand-built. Each pass updates the hidden state and lets the next pass construct a new query before a single token is produced. Of course, a standard one-pass model can still chain lookups by writing out the intermediate steps as tokens.

When we were hand-building these tiny transformers, hand-wiring the keys and values to follow pointers was pretty easy. But getting the model to learn that algorithm from just examples using gradient descent and backpropagation is much harder. For example, the checkpoint below loops a single transformer block for three passes, and it still misses the endpoint. It ranks the correct answer third. We can look at how the same task played out across different seeds and architectures in the [training comparison](#toy-training-runs).

<div class="l-page">
  <iframe class="looped-figure" src="{{ 'assets/html/2027-04-30-puzzled-by-loops/puzzled-by-loops-figures.html' | relative_url }}?embed=1#scene=loops" title="Three passes through the same transformer weights" loading="lazy" width="100%" height="760"></iframe>
</div>

<div class="caption">Step through a trained checkpoint that ranked the correct endpoint third after its last pass.</div>

At any token position in VarLoop, the prelude produces an initial state $h_0$, and each pass $s$ updates it as $h_s = F(h_{s-1}; H_s)$, where $F$ is the shared core and $H_s$ is the history that is available on that pass. Under a separate-cache schedule, a query at pass $s$ attends to its own keys and values along with those from earlier tokens at the *same* pass. After the final pass, the coda prepares the state for the next-token prediction. <d-cite key="tml2026varloop,maile2026reuse"></d-cite>

You can think of it in terms of our dictionary analogy. Each lookup follows a single link by design. You would rarely see a headword directing you to two different headwords. In a looped transformer, a trained block can combine information from several positions in one pass. The toy example above lets us inspect those activations directly. For the puzzle experiments, we will study the text that the models generate, and we will return to [which history each cache policy keeps](#cache-state-across-passes) in the serving section.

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

Let us do a quick accounting. If a model has $A$ prelude layers, $C$ core layers, and $Z$ coda layers, it only has to store $A+C+Z$ blocks in memory. Running the core $r$ times applies $A+rC+Z$ blocks at every token position. VarLoop has 6 prelude layers, 12 core layers, and 6 coda layers. So one, two, and three passes translate to exactly 24, 36, and 48 applied layers per token position. The total parameter count also has to include the embeddings, the output head, gates, and any unshared weights. The model width and attention head dimensions feed into both the parameter and KV-cache calculations. <d-cite key="tml2026varloop"></d-cite>

<div class="l-page">
  <iframe class="looped-figure" src="{{ 'assets/html/2027-04-30-puzzled-by-loops/puzzled-by-loops-figures.html' | relative_url }}?embed=1#scene=accounting" title="Stored weights and applied depth" loading="lazy" width="100%" height="760"></iframe>
</div>

<div class="caption">The diagram starts with VarLoop’s layer counts. Change the model dimensions to compare estimated weights, prefill FLOPs, and KV memory.</div>

A three-layer core that is run twice applies six blocks while only storing three. An untied three-layer stack matches its parameter footprint, whereas an untied six-layer stack matches its compute footprint. That's the trade-off between compute and parameter memory. At the same applied depth and block width, weight sharing saves us parameters. Estimated prefill FLOPs stay identical, and so does KV-cache memory if each pass keeps its own cache.

### Training the lookup toy

To test whether small models can actually learn to use extra passes, we trained toy checkpoints on two lookup tasks. In *propagation*, the prompt lists the graph edges, and the model has to move through those edges from a starting node to the endpoint. In *memorization*, the prompt gives a key, and the model has to remember an arbitrary value it saw during training.
{: #toy-training-runs}

In our first example, the hand-wired lookup proved that a shared block *can* follow a pointer chain. So the trained toy tests whether it can do so under standard optimization. With the schedules we tried, repeating the block didn't give these small models a reliable edge. On memorization, a shared three-pass model actually did worse across three seeds, answering `131–158` of 10,000 known-key queries correctly compared with `228–269` for the one-pass model.

Parameter-wise, the one-pass and shared-three models both store 1,013,744 parameters, while the untied-three checkpoint stores 2,796,432. On the opening three-hop example, they assigned `8.87%`, `9.10%`, and `9.59%` probability to the right answer, barely above the `6.25%` uniform baseline across 16 endpoints. And all three put the exact same wrong endpoint in first place. So maybe it's just that the task is hard in this case.

<details class="looped-figure-details">
  <summary>Inspect a missed lookup in all three toy checkpoints</summary>

<div class="l-page">
    <iframe class="looped-figure" src="{{ 'assets/html/2027-04-30-puzzled-by-loops/puzzled-by-loops-figures.html' | relative_url }}?embed=1#scene=compare" title="Shared and untied transformer checkpoints" loading="lazy" width="100%" height="760"></iframe>
  </div>
  <div class="caption">Switch checkpoints to inspect the activations and final next-token probabilities.</div>

</details>

For each objective, we held the number of examples and gradient updates fixed across different topologies, which meant that the deeper models did more compute per step. We ran three seeds per setup with AdamW at a constant learning rate of `0.0003`. On propagation (65,536 examples over 768 updates), going from one pass to three with shared weights moved three-hop accuracy across the three seeds from `222` to `209`, `192` to `200`, and `201` to `220` out of 1,000 (against a `1/16` uniform guess rate). That's basically a nothing burger given the differences between seeds.

On memorization (one million facts over 19,540 updates), shared-one recalled `269`, `269`, and `228` of 10,000 known-key queries. Shared-three dropped to `131`, `158`, and `146`, whereas untied-three landed at `386`, `299`, and `138`. In this case, the untied-three model looks better overall. Uniform guessing sits at `1/256`, and unseen random-key controls came in at one to six out of 1,000.

One detail in the training curves that you might care about is that at each logged step, we averaged next-token cross-entropy over both the answer and end-of-sequence tokens on each worker's minibatch. Because of that choice, loss can drop nicely as the model learns *when to stop*, even when it ranks the wrong endpoint first. Sure enough, across all seeds, topologies, and worker ranks, propagation loss fell from `5.75–6.21` to `1.09–1.13`, and memorization loss fell from `5.66–5.94` to `2.64–2.74`.

In a separate study, Sesodia et al. found that equally deep untied models can learn graph traversal with a lower learning rate or intermediate supervision, though we did not try different learning rates in our study. Under our shared recipe, looping the block spent extra compute without reliably improving lookup accuracy. <d-cite key="sesodia2026permutation"></d-cite>

<details class="looped-figure-details">
  <summary>Inspect toy training by objective and seed</summary>

<div class="l-page">
  <iframe class="looped-figure" src="{{ 'assets/html/2027-04-30-puzzled-by-loops/puzzled-by-loops-figures.html' | relative_url }}?embed=1#scene=e02" title="Training the pointer toy" loading="lazy" width="100%" height="760"></iframe>
</div>

<div class="caption">Compare training curves and evaluation results by task, seed, and topology.</div>

</details>

## What extra passes change across puzzles

Let us move on from toy networks to a real model. We evaluated the same VarLoop checkpoint at one, two, and three passes, which we will call P1, P2, and P3. During midtraining, VarLoop sampled one through five passes in a `1:2:6:2:1` ratio, and post-training ran at P3 throughout. So P1 and P2 simply got far less training exposure than P3. We don't know how much of our results comes from P3's greater training exposure and how much comes from running different numbers of passes. Given that the checkpoint is intended for variable looping, we consider our experiments valid. VarLoop stores 26.4B parameters, including every expert in its mixture-of-experts layers. The router chooses a subset of experts at each token position. If you count the layers that the model always runs, the first pass uses 3.4B active parameters. As an external reference, we also evaluated the released Inkling 2 Mini, which we will call Mini in the rest of the blog post. It is a fixed three-pass model. <d-cite key="tml2026varloop,tml2026inkling"></d-cite>

Some terminology for the rest of the blog post. A response is *capped* if it hits its output-token ceiling, counting both the thinking and the final text. It is *valid* if it finishes before the cap and if the final answer parses in the requested format. A parsed move can still be illegal for a given puzzle. Everything else that stops early with a missing or unparseable answer goes into *other invalid*.

We used 50 puzzles per game to pick the input and answer formats on Mini. We fixed those choices before comparing depths on a separate 50 puzzles per game. We'll get into [how we chose the games and formats](#how-the-games-and-formats-were-chosen) after looking at some of these results.

### What changes from one pass to three

Across 750 held-out puzzles (50 per game) with a shared 60,000-output-token cap, adding passes clearly moves the needle. VarLoop solved `76`, `184`, and `230` puzzles at P1, P2, and P3, respectively (`10.1%`, `24.5%`, and `30.7%`). Even conditioning on the responses that actually produced a valid final (`471`, `607`, and `607`, respectively), accuracy climbed from `16.1%` to `30.3%` to `37.9%`.

The paired grading shows us how these gains split between changes in validity and changes in correctness on puzzles with two valid answers. Moving from P1 to P2 adds `108` net solves, roughly half from puzzles where both depths returned valid answers (`+59`) and half from validity flips (`+49`). Moving from P2 to P3 is slightly different. Pairs with valid answers at both depths drive `+48` net solves, while validity shifts actually cost `2` net solves. P2 and P3 both hit 607 valid finals, on slightly different subsets of puzzles. You can see the totals in the table below.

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

Every depth generated a fresh response to the exact same held-out prompts using native thinking at effort 0.5 and temperature 1, scored with identical graders and answer formats.

We'll use *assignment* to mean a single prompt evaluated under one model condition in one draw.

### Fifteen puzzles and what they test

You can pick any puzzle below to inspect an actual evaluated input, its rules, the scored question, and the exact prompt that was used to evaluate it. The gallery also links to the public sources and credits the solver behind our Four in a Row boards.

<div class="l-page">
  <iframe class="looped-figure" src="{{ 'assets/html/2027-04-30-puzzled-by-loops/puzzled-by-loops-figures.html' | relative_url }}?embed=1#scene=daily-puzzle-gallery" title="Fifteen puzzle examples with rules and scored tasks" loading="lazy" width="100%" height="760"></iframe>
</div>

<div class="caption">Each example comes from an evaluated input. Purple markers show the edges, cells, or stone group the question refers to.</div>

Not all solves work the same way under the hood. In some of these games, such as Stacking Tactics, we can actually simulate what happens after a submitted move. In Loop Grid, the rest of the board pins down whether a single marked edge belongs to the loop. The aggregate score counts both as solves, even though they test different kinds of reasoning.

### Which puzzle answers changed

If we zoom in on the individual puzzles, we see a lot more variation than the headline totals suggest. Between P1 and P2, out of the `416` puzzles with valid answers at both depths, we gained `85` solves and lost `26`. Between P2 and P3, out of `518` puzzles with valid answers at both depths, P3 gained `90` solves and lost `42`.

Overall, there's a `14.4` percentage point jump from P1 to P2 and a `6.1` point jump from P2 to P3. We computed the paired 95% bootstrap intervals of `11.3–17.5` and `2.8–9.5` points by resampling 50 matched puzzles with replacement per game. That captures puzzle-sampling uncertainty with the saved generations held fixed.

To get a feel for decoding noise, we ran a second draw on 495 of the same puzzles (33 per game). P3 beat P2 by `3.6` points on the first draw and `5.5` points on the second. Rule Tiles, Golf Shot, and Stacking Tactics went P3's way both times. Loop Grid went P2's way both times, while Go Life and Death and Connect Matching Pairs flipped direction.
{: #varloop-second-draw}

<div class="l-page">
  <iframe class="looped-figure" src="{{ 'assets/html/2027-04-30-puzzled-by-loops/puzzled-by-loops-figures.html' | relative_url }}?embed=1#scene=daily-results" title="Results across 15 puzzles" loading="lazy" width="100%" height="760"></iframe>
</div>

<div class="caption">Compare VarLoop depths and checkpoint references, then switch between the two matched draws.</div>

Stacking Tactics gained six solves from P2 to P3, while Loop Grid lost nine. P1 and P2 each solved `16/50` in Golf Shot, close to the `12.5/50` expected from picking among the four velocities uniformly. In Fence Puzzle, extra passes produced more legal enclosures, but none reached the optimum.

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

Where did the Loop Grid gap show up? On one board where the marked edge was required, the three depths answered `no`, `yes`, and `no`. When we built the puzzle set, we labeled a probe *local* if the clues and edge rules around the marked edge settled whether it belonged in the loop. We used *connectivity* when the solver found a different answer after relaxing the one-loop rule, and *other nonlocal* for the rest.

We used these labels for an exploratory breakdown of the first draw. P2 and P3 both went `10/10` on local probes. On the 14 other nonlocal probes, P2 solved `8/14` and P3 solved `6/14`. On the 26 connectivity probes, both gave 24 valid answers. P2 solved `17/24` and P3 solved `10/24` among those valid answers. Published VarLoop and Huginn evaluations also show reversals across depth, and we'll look at a [published example](#stability-across-passes) when we look at state stability. <d-cite key="agrawal2026limitcycle,hao2026portfolio"></d-cite>

<div class="l-page" id="saved-varloop-cases">
  <iframe class="looped-figure" src="{{ 'assets/html/2027-04-30-puzzled-by-loops/puzzled-by-loops-figures.html' | relative_url }}?embed=1#scene=daily-evidence" title="Saved puzzle answers across pass counts" loading="lazy" width="100%" height="760"></iframe>
</div>

<div class="caption">Open a saved case from any of the 15 games to see the three outputs and their grades.</div>

We also tried Mini as a three-pass reference. On the 750 held-out prompts, Mini solved `235` and VarLoop P3 solved `230`. We picked the best prompt formats on Mini using 50 separate cases per game. We ran Mini through Tinker and ran VarLoop natively on GPUs in NVFP4 and MXFP8. The checkpoints differ in [pass inputs](#boundaries-inputs-and-state-updates) and later training.

Both setups used the same prompts at effort 0.5, temperature 1, and a 60,000-output-token cap. Even at three passes, VarLoop and Mini often produced valid answers for different puzzles. Of the 534 puzzles where both produced valid answers, VarLoop P3 solved 75 that Mini missed, and Mini solved 68 that VarLoop P3 missed.

### When an answer is legal, useful or optimal

For a lot of games, a binary solve is easy to verify, but it hides a lot of what's actually happening. In Stacking Tactics, for instance, a move can parse cleanly, follow every rule of the game, and still lose on the spot.

Take the example below, Stacking Tactics case `056`, where `PLACE X2 5` was the only winning move. P1 actually mentioned it in its scratchpad before running out of tokens. P2 played it and won. P3 listed it as a legal candidate and then went ahead and played a different move, `MOVE 7 5`, which is legal but loses. We searched the reasoning traces for the winning move string, which can show up in a list of options or as a move the model goes on to reject. Separately, we used the solver to verify the opponent's best reply to every submitted move.

Across 50 held-out boards, P1, P2, and P3 played `23`, `39`, and `45` legal moves and converted `0`, `13`, and `19` forced wins. The winning move showed up in the trace on 10, 26, and 37 boards, respectively.

<div class="l-page">
  <iframe class="looped-figure" src="{{ 'assets/html/2027-04-30-puzzled-by-loops/puzzled-by-loops-figures.html' | relative_url }}?embed=1#scene=game-lab&amp;game=stacking-tactics" title="Replay saved Stacking Tactics answers" loading="lazy" width="100%" height="760"></iframe>
</div>

<div class="caption">Case 056. P1 ran out of tokens, P2 won, and P3 played a legal losing move.</div>

Fence Puzzle is another puzzle where we see an even starker gap. On one board, P2 left the horse an escape route to boundary cell `(14, 7)`, while P3 sealed off every exit and scored `28`. The site lists `94` as the optimum, so neither answer reached it. Across 50 held-out boards, P1, P2, and P3 built `0`, `11`, and `14` legal enclosures, but none reached the target score.

If you want a feel for why Fence Puzzle is tricky, you can try enclosing the horse yourself on this board from our format-selection set. Six fences are already down. The horse can still reach 20 boundary cells, and you have four fences left. Several placements can trap it, but can you find your best score? Once you've contained the horse, compare your score with the published target of `41`.

<div class="l-page" id="fence-puzzle-exercise" style="scroll-margin-top:4rem">
  <iframe class="looped-figure" src="{{ 'assets/html/2027-04-30-puzzled-by-loops/puzzled-by-loops-figures.html' | relative_url }}?embed=1#scene=fence-puzzle-exercise" title="Try Fence Puzzle and replay your move history" loading="lazy" width="100%" height="740"></iframe>
</div>

### How the games and formats were chosen

Now that we've looked at the results, one of the things we should consider is how we chose the games and formats. Evaluation isn't a fun part for anyone, and neither is data construction. But I believe talking about it gives us more insight into the results we're presenting here.

We started with small games to check the prompts, rules, and graders. The models were already good at some games, such as small Sudoku puzzles. So we moved to harder generated variants and challenge boards where merely making a legal move isn't enough to win. We locked down the prompts, rules, and graders before running the depth sweep.

Two quick definitions for what follows: *thinking effort* is a generation parameter, and for any response that reaches its closing thinking delimiter, we call the number of reasoning tokens before that delimiter the *closed thinking length*.

We also tested higher effort settings in a [separate comparison](#thinking-effort-comparison). Mini solved fewer cases when we moved from 0.5 to 0.7, while VarLoop solved more when we moved from 0.5 to 0.9. We ran the released Mini checkpoint across the full 1,500-case roster at its fixed three-pass depth.

All native experiments used published checkpoints, while hosted Mini runs went through Thinking Machines' Tinker service. For every uncapped response, we extracted the native final channel, validated its format, and graded it against the game rules—you can inspect the exact pipeline in the [gallery](#fifteen-puzzles-and-what-they-test) and [saved responses](#saved-varloop-cases). <d-cite key="tml2026varloop,tml2026inkling"></d-cite>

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

We scored the models with a general 60,000-token limit. But what if you need an answer sooner? At the 8,000-token mark, P1, P2, and P3 had only turned in `19`, `17`, and `33` correct finals. Of the traces still running, `57`, `167`, and `197` eventually landed on the right answer within 60,000 tokens. Asking a model to wrap up early might change how it plans its response.

<details class="looped-figure-details">
  <summary>Compare answers at output-token cutoffs</summary>

<div class="l-page">
  <iframe class="looped-figure" src="{{ 'assets/html/2027-04-30-puzzled-by-loops/puzzled-by-loops-figures.html' | relative_url }}?embed=1#scene=early-completions" title="Final answers at output-token cutoffs" loading="lazy" width="100%" height="760"></iframe>
</div>

<div class="caption">Compare the answers recorded by each cutoff in the original 60,000-token runs.</div>

</details>

To test what actually happens when you cut thinking short, we took ten held-out boards each from Rule Tiles, Stacking Tactics, Loop Grid, and Fence Puzzle and sliced saved P1 and P3 prefixes at two [layer-work cutoffs](#compare-token-compute-and-time-budgets). These were equivalent to producing 16,000 or 30,000 tokens at P1. Whenever a trace was still thinking at the cutoff, we kept its prefix, injected VarLoop's native delimiters to close thinking, and let it continue in the final-answer channel. Everything counted toward the 60,000-token cap, and none of the forced continuations hit it.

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

The result flipped completely between depths. Forcing an early final helped P1 and hurt P3 at both cutoffs.

Individual traces make the trade-off more apparent. On one Rule Tiles board, P3 had already worked out a winning route (`URULDLUDRRRRR`) in its thinking. Forcing it to answer at the earlier cutoff yielded an unparseable move string. At the later cutoff, it returned the winning sequence. On a Loop Grid board, the later continuation landed on the right yes-or-no answer even while still misreading the clue right next to the marked edge.

On another Rule Tiles board where all three plans were replayable, P1 emitted `UUUUD` in `9,694` tokens and P2 emitted `UULLL` in `11,910`. Both lost. P3 won with `LLLDDRDRUUURULLLLDLUDDDRRRRD` in `15,891` tokens. P3 wrote more tokens and did more work per token.
{: #rule-tiles-plan}

### Compare token, compute and time budgets

And this brings us to the central question. Which depth actually wins when you have a fixed budget? It turns out the answer depends entirely on which budget you care about. The Rule Tiles win above fit inside 16,000 output tokens, but to compare it fairly against a one-pass answer, we can count total layer applications with equal weight per layer. For a prompt of length $L$ and a response of $T$ emitted tokens, that's $\ell_r(L+T-1)$ layer applications, where $\ell_r$ is the applied depth at $r$ passes. Prefill produces the first output token, and the last emitted token needs no further forward pass. A budget of $w$ P1-equivalent output tokens corresponds to $24(L+w-1)$ layer applications, including the prompt. We can filter the original 60,000-token runs to see which correct answers fit inside each budget.

If we plug in the numbers for our experiment, a `1,000`-token prompt and a `16,000`-token P1-equivalent budget give us $24(1{,}000+16{,}000-1)=407{,}976$ layer applications. At 48 layers per position, P3 gets room for at most `7,500` emitted tokens once you account for the prompt.

The layer count gives every block the same cost. VarLoop's [prelude and coda run once per position](#shared-weights-and-extra-computation), so we count six prelude blocks, twelve per core pass, and six coda blocks. That gives us 24 at P1 and 48 at P3. If we weight the work by the parameters used at each position, we count the experts selected for a token as well as the weights outside the loop, such as the output head. Only the core's active weights count again on an extra pass. VarLoop's [model card](#train-the-shared-core) puts the first pass at `3.4B` effective active parameters and adds about `1.0B` per core pass after that. With weights of `3.4 / 4.4 / 5.4`, P3 costs about `1.6×` as much as P1 per position. Both estimates include the prompt. You can see the results in the table below.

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

The winner shifts across columns depending on what we count as our budget. With effective active parameters as weights, P3 leads at all three cutoffs. With equal layer costs, P1 leads at 16K and P2 at 30K.

These gaps can be pretty small. With equal layer costs, counting decode work alone turns P1's 16K lead into a tie (`33 / 33 / 33`).

What happens if we count seconds? We timed the same prompts across four replicas with two B200s each, using CUDA graphs, separate caches per pass, and up to eight concurrent requests per replica. Time starts at engine admission and includes communication and quantized kernel time. Each depth produces its own outputs. We ran each shard at P3, then P2, then P1.

Across the 750 held-out cases, median service time was `70.6`, `97.6`, and `142.3` seconds for P1, P2, and P3. By 60 seconds P2 led (`44`, `64`, and `57` solves). P3 took the lead by 120 seconds (`71`, `133`, and `140`), with a wider gap at 180 seconds (`76`, `167`, and `182`). By 300 seconds the counts reached `76`, `184`, and `229`. The last P3 solve came in after that.

At the 30K equal-layer cutoff, P2 led P3 by `0.9` percentage points across the 750 held-out puzzles. The graph below shows how the results change with each budget.

<div class="l-page">
  <iframe class="looped-figure" src="{{ 'assets/html/2027-04-30-puzzled-by-loops/puzzled-by-loops-figures.html' | relative_url }}?embed=1#scene=quality-budget" title="Correct answers under three budgets" loading="lazy" width="100%" height="760"></iframe>
</div>

<div class="caption">Select output-token, equal-layer or service-time cutoffs. With active-parameter weights, the 16K cutoff gives <code>33 / 37 / 48</code> solves and the 30K cutoff gives <code>44 / 99 / 104</code> (P1 / P2 / P3). <a href="#varloop-budget-caption">Compare both work proxies in the table</a>.</div>

Even at a fixed depth, thinking effort steers how many reasoning tokens the model produces. Since looped models can vary both depth and reasoning tokens, we tested different effort settings in both checkpoints on two workloads.

On hosted Mini, we ran a 25-task suite with exact graders across 4,663 matched assignments, keeping the original task temperatures and a 60K cap. Surprisingly, lowering the effort helped. Mini solved `3,622`, `3,735`, and `3,906` assignments at effort 0.9, 0.7, and 0.5, as caps fell from `1,022` to `895` to `685`. Among the 3,368 cases with valid answers at both 0.9 and 0.5, lowering effort gained 13 solves and lost 34. The overall gain came from cases where validity changed.
{: #thinking-effort-comparison}

On native VarLoop (150 held-out puzzles, ten per game, 60K cap), raising effort from 0.5 to 0.9 pushed both solves and caps up. Solves rose from `28` to `36` at P2 and from `35` to `46` at P3. Caps rose from `24` to `41` at P2 and from `25` to `57` at P3. Thinking effort seems to be a hyperparameter you need to tune for your task and model, even when the models come from the same lineage.

## Training looped models

Up to this point, we've treated the weights as fixed and varied pass count and thinking effort at inference. Now let's look at the training side. How do you actually build or adapt a looped model? You can train repeated layers from scratch, loop frozen layers at test time, or convert an existing checkpoint with continued training.

### Boundaries, inputs and state updates

The first design question is where to draw the loop. How many layers should it cover, and what information should carry across passes? In *Part I* of their topology study, Huang et al. compared two 730M models with identical budgets. Both stored 28 blocks, applied 112 blocks per position, and trained on 336B tokens. Looping the entire 28-block stack four times scored `20.80` on MATH500. Sandwiching a 12-block core repeated eight times between an 8-block prelude and an 8-block coda scored `32.80`. <d-cite key="huang2026topology"></d-cite>

<div class="l-page">
  <iframe class="looped-figure" src="{{ 'assets/html/2027-04-30-puzzled-by-loops/puzzled-by-loops-figures.html' | relative_url }}?embed=1#scene=recurrence" title="One core, several passes" loading="lazy" width="100%" height="760"></iframe>
</div>

<div class="caption">Step across the boundaries of the shared core and inspect the state at each pass.</div>

Another choice is whether to inject the original input representation $e$ back into every pass, writing the update as $h_{\mathrm{next}}=F(h,e)$ so the core still has the input it started from. In that same study, input injection changed BBH-CoT by `+6.63` points and MATH500 by `−3.60` points. There are other ways to gate the state update. GLM-5.4 applies a gated residual update across two passes through 28 layers, while Mini restarts each of its three core passes from the prelude representation and adds gated messages from the previous pass. In a scalar update like $h+g\Delta$, setting the gate $g$ to zero leaves $h$ untouched even though you've already paid to compute $\Delta$. <d-cite key="huang2026topology,zai2026glm54,tml2026inkling"></d-cite>

The figure above shows which layers repeat and what state each pass receives. The figure below lets you compare how different models implement the loop.

<div class="l-page">
  <iframe class="looped-figure" src="{{ 'assets/html/2027-04-30-puzzled-by-loops/puzzled-by-loops-figures.html' | relative_url }}?embed=1#scene=architectures" title="What each recurrent architecture reads" loading="lazy" width="100%" height="760"></iframe>
</div>

<div class="caption">Choose the token, layer and pass and inspect what the selected architecture reads.</div>

Another thing to consider is where each pass reads from. It can read from the immediately preceding step, from earlier layers at the same token position, or from earlier tokens in the sequence. LoopRes looks back across residuals at the current position, while Mixture-of-Loops Transformer (MoLT) designs let later passes or a separate decoder attend to earlier token states. <d-cite key="zhao2026loopres,zhu2026molt"></d-cite>

The exact architecture varies across models. LoopRes learns weights over same-position residual sources within a one-loop lookback. MoLT-KV restarts from the token embedding and attends strictly to earlier positions ($j<t$). MoLA puts same-position depth keys and values and sequence keys and values inside the same attention softmax. U-MoLT pairs the encoder with a separate decoder that cross-attends to encoder memory up to and including the current position ($j\leq t$).

<details class="looped-figure-details">
  <summary>Compare residual reads in stock, repeated-core, and LoopRes models</summary>

<div class="l-page">
  <iframe class="looped-figure" src="{{ 'assets/html/2027-04-30-puzzled-by-loops/puzzled-by-loops-figures.html' | relative_url }}?embed=1#scene=e13" title="Read residuals across passes" loading="lazy" width="100%" height="760"></iframe>
</div>

<div class="caption">Switch among stock, repeated-core and LoopRes paths and inspect their residual sources.</div>

</details>

### Stability across passes

The hidden state can drift or oscillate from pass to pass even when we run the same weights. Accuracy can change direction as well. In a published greedy VarLoop run on 200 GSM8K problems (effort zero, separate caches per pass), accuracy dipped from `89%` at three passes to `83%` at four before rebounding to `88%` at five. Both four and five passes were in VarLoop's midtraining range. <d-cite key="agrawal2026limitcycle"></d-cite>

You can think of it in terms of a tiny scalar recurrence. Start at $x=0.5$ and repeatedly average with 1 using $(x+1)/2$. You get 0.75, 0.875, and 0.9375, converging smoothly toward 1. Averaging with −1 pulls it toward −1. If you swap the map to $-x$, the state flips endlessly between −0.5 and 0.5. Published analyses derive conditions for fixed-point convergence and show how re-injecting the input keeps the state anchored to it. You could test for oscillation in VarLoop by tracking its hidden states directly. <d-cite key="huang2026fixedpoints,labovich2026stability,agrawal2026limitcycle,tml2026varloop"></d-cite>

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

If we reuse the same weights across passes, it also complicates the backward pass. Each pass contributes to the weight gradients. What you keep in memory between passes affects the cost of training.

In a three-pass model, full backpropagation flows both into the shared weights at each pass and backward through the hidden state connecting the passes. If we detach the state between passes, we truncate that cross-pass gradient to save memory. If we detach at every pass boundary and compute the loss only after the last pass, then the shared weights obtain the gradients only through that last pass. Activation checkpointing can preserve the exact gradient by discarding intermediate activations and recomputing them during backpropagation. One published recipe samples a single recurrence depth per microbatch from a learned distribution and projects the carried state off the input direction before re-injecting the input. <d-cite key="huang2026fixedpoints"></d-cite>

<details class="looped-figure-details">
  <summary>Gradient paths through a shared core</summary>

<div class="l-page">
  <iframe class="looped-figure" src="{{ 'assets/html/2027-04-30-puzzled-by-loops/puzzled-by-loops-figures.html' | relative_url }}?embed=1#scene=recurrence&amp;view=training" title="One core, several passes (training view)" loading="lazy" width="100%" height="760"></iframe>
</div>

<div class="caption">Follow gradient routes and compare full backpropagation, truncation and recomputation.</div>

</details>

### Repeat layers with frozen weights

Another way to make a looped model is to repeat layers with frozen weights. A lot of current open-source models are standard transformers, so do you even need to train a model to loop? One training-free shortcut is to take an ordinary pretrained transformer and simply repeat a slice of its frozen layers at inference time. This is also called test-time looping. The diagram below traces how layer calls and cache entries behave in that situation.

Here, a frozen four-layer window maps $x$ to $g(x)$. In a three-step Euler schedule, you apply $x\leftarrow x+(g(x)-x)/3$ three times while reusing the exact same weights on a slightly updated state at each substep. You can also explore schedules that blend back toward an anchor state or repeat each individual layer. <d-cite key="chen2026trainingfree"></d-cite>

<div class="l-page">
  <iframe class="looped-figure" src="{{ 'assets/html/2027-04-30-puzzled-by-loops/puzzled-by-loops-figures.html' | relative_url }}?embed=1#scene=e09" title="Frozen layer repetition schematic" loading="lazy" width="100%" height="760"></iframe>
</div>

<div class="caption">Compare the layer calls and cache entries in the stock and Euler schedules. The schematic uses symbolic states.</div>

### Convert with continued training

If you already have a model and want to train it to be better at looping, you can convert it with continued training. The idea is to retrofit an existing model with repeated layers and keep training it. GLM-5.4 takes that route by adding repeated layers to GLM-5 and training further, while MoLT conversions rewire which hidden states each pass can read. <d-cite key="zai2026glm54,zhu2026molt"></d-cite>

To show how the published MoLT design changes the architecture, we drew it on Qwen3.5-2B. We first split its 24 layers into a shared encoder and a separate decoder. On every pass, the encoder restarts from the token embeddings and reads encoder history from earlier tokens along its feedback path. The decoder attends up to and including the current position. You can toggle between the views to compare the information paths with the stock model. The MoLT training results below come from the models in the paper. <d-cite key="zhu2026molt"></d-cite>

<div class="l-page">
  <iframe class="looped-figure" src="{{ 'assets/html/2027-04-30-puzzled-by-loops/puzzled-by-loops-figures.html' | relative_url }}?embed=1#scene=e05" title="Qwen to MoLT conversion schematic" loading="lazy" width="100%" height="760"></iframe>
</div>

<div class="caption">Compare stock Qwen with the MoLT conversion schematic.</div>

In the literature, the payoff from looping is usually reported in terms of token efficiency or effective parameter scaling. On token efficiency, U-MoLT reports `1.7×` training-token efficiency at matched validation cross-entropy for a 700M model trained on 400B tokens. A Qwen3.5-0.8B-Base conversion with 100B continued-training tokens averaged `1.4×` across eleven domains. In a separate MoE comparison, mean perplexity across ten domains dropped from `13.99` to `13.24`, and mean accuracy across ten tasks increased from `60.1%` to `62.2%`. <d-cite key="zhu2026molt"></d-cite>

On effective size, an iso-depth study asked how big an untied model would need to be to match the fitted loss at 20 applied layers across one, two, four, and eight passes. Using FineWeb-Edu as the training data, the study found that the core's effective contribution scales as $r^{0.46}$ in the *equivalent-loss* size estimate. <d-cite key="schwethelm2026recurrence"></d-cite>

<details class="looped-figure-details">
  <summary>Compare layouts at fixed depth</summary>

<div class="l-page">
  <iframe class="looped-figure" src="{{ 'assets/html/2027-04-30-puzzled-by-loops/puzzled-by-loops-figures.html' | relative_url }}?embed=1#scene=iso-depth&amp;view=layout" title="Layer layouts at fixed depth" loading="lazy" width="100%" height="760"></iframe>
</div>

<div class="caption">Switch among four layouts with 20 applied layers per token.</div>

</details>

### Train a one-pass student

Extra passes add FLOPs. What if you want the speed of a one-pass model but want what you get from a three-pass model? In *write-back*, we train a shallow student on the teacher's full completions, including the thinking trace, so it learns to produce those tokens at its own lower depth. This is related to depth-induced preference training. <d-cite key="chen2026recurrence"></d-cite> We trained and evaluated both students at one pass while varying teacher depth on the adaptation set.

<details class="looped-figure-details">
  <summary>Step through write-back training</summary>

<div class="l-page">
  <iframe class="looped-figure" src="{{ 'assets/html/2027-04-30-puzzled-by-loops/puzzled-by-loops-figures.html' | relative_url }}?embed=1#scene=e10" title="Teacher, training and inference depth" loading="lazy" width="100%" height="760"></iframe>
</div>

<div class="caption">Step through teacher generation, target construction and training at fixed student depth.</div>

</details>

Both students trained on the same 2,560 general-instruction prompts for one epoch. On the 2,048 adaptation prompts, one student got one-pass teacher completions and the other got three-pass completions. Both shared the same 512 three-pass replay targets. We computed next-token cross-entropy at one pass over every saved continuation token. That includes thinking, final text when present, and the retained prefixes of capped traces. We masked out all the prompt tokens.

The two teachers produced noticeably different targets on those prompts. The P1 teacher had a median target length of `901.5` tokens and capped on `348` cases. The P3 teacher had a median of `761.5` tokens and capped on `93` cases.

We got a surprise when we evaluated both one-pass students on 120 held-out puzzles. The student trained on P3 targets solved fewer puzzles and hit the cap more often, even though its teacher produced shorter targets at the median and capped far less often. Holding the update count fixed gave the P1-target student nearly three times as many supervised tokens on the adaptation set.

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

On one Loop Grid puzzle, the P1-target student reasoned its way to the correct `no` in `1,712` thinking tokens, while the P3-target student was still enumerating cell constraints when it hit the cap. On a Four in a Row board, both finished, but the P3-target student wrote a shorter trace and dropped into column 4 when column 3 was the win. So we can't count on training a one-pass student from P3 traces to work better than giving it more P1 tokens.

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

The depth sweeps so far have asked what we get from spending more passes at inference. Write-back asks how much a student can bring over from a teacher while running at one pass. Mini already runs at three passes. What can we learn from training alone in this case? We tried transferring skills across operations and games, with and without explanations. We looked at when Mini produced valid answers and how many were correct.

#### Transfer across operations and games

All transfer experiments used rank-16 LoRA on the hosted Mini checkpoint, evaluated at effort 0.5, temperature 1, and a 60K output cap.

We fine-tuned Mini for 16 updates on 256 general-instruction targets. On held-out filter-and-sort prompts, the solve count barely moved. On the 750 puzzles, solves dropped from `235` to `205`, mostly because Mini produced fewer valid answers.

Next, we tested compositional generalization on table operations, similar in spirit to switching rules in a lookup. Here we trained on pairs of operations and checked whether the model could compose them in unseen orders. The order matters. Sorting before taking the top rows changes which records are selected. Both adapters trained on 256 examples with matched per-position counts of each operation. One saw other operation pairs, while the other trained directly on the two target orders.

The example below shows where things broke down. Three records tied on score, and the tie-break rule sorts by record ID to give `D, E, I`. The other-pairs adapter wrote `I, E, D` and carried that reversed order through the remap. When we gave it the correct sorted order as an intermediate result, it remapped the records cleanly. The failure was already locked in after the first step.

Frozen Mini got both remap and sort orders right on `47/50` tables. The other-pairs adapter fell to `23/50`, and the target-pairs adapter hit `30/50`. Across 100 single-order prompts, giving the other-pairs adapter the right intermediate result rescued `24` of its `32` failures. It could execute the second operation on those cases once the first was fixed.

<details class="looped-figure-details">
  <summary>Inspect order changes and supplied intermediates</summary>

<div class="l-page">
  <iframe class="looped-figure" src="{{ 'assets/html/2027-04-30-puzzled-by-loops/puzzled-by-loops-figures.html' | relative_url }}?embed=1#scene=mini-composition" title="Changing operation order changes the answer" loading="lazy" width="100%" height="760"></iframe>
</div>

<div class="caption">Change the operation order and work through a saved table or compare the two- and three-step results.</div>

</details>

On the full puzzle suite, those adapters solved far fewer boards. The other-pairs adapter got `48/750` and the target-pairs adapter got `37/750`, down from `235/750` for frozen Mini. The difference between the original training data and the data we generated may be one reason.

We saw the same pattern when training adapters on synthetic move and grid exercises. The adapters often produced answers that tripped the grader. Across the full suite, each produced over 300 malformed outputs. The move-exercise adapter solved `56/750`, and the grid-exercise adapter solved `43/750`.

<details class="looped-figure-details">
  <summary>Compare component exercises with full-game scores</summary>

<div class="l-page">
  <iframe class="looped-figure" src="{{ 'assets/html/2027-04-30-puzzled-by-loops/puzzled-by-loops-figures.html' | relative_url }}?embed=1#scene=mini-game-transfer" title="Do exercise gains transfer to games?" loading="lazy" width="100%" height="760"></iframe>
</div>

<div class="caption">Compare the adapters on component exercises and held-out puzzles.</div>

</details>

To preserve answer formatting, we tried mixing real game traces into general instructions. A move-family adapter and a grid-family adapter each trained on twelve complete solver-accepted traces from its family and 244 general instructions. On the full suite, the move-family adapter moved solves up to `251/750`, and the grid-family adapter landed at `232/750`, close to frozen Mini's `235/750`.

We also held two games out of adapter training to see if Mini could transfer what it learned from one game to another. On Stacking Tactics and Loop Grid, the move-family and grid-family adapters matched or trailed frozen Mini. You can see those results in the figure below.

<details class="looped-figure-details">
  <summary>Compare related-game training on held-out puzzles</summary>

<div class="l-page">
  <iframe class="looped-figure" src="{{ 'assets/html/2027-04-30-puzzled-by-loops/puzzled-by-loops-figures.html' | relative_url }}?embed=1#scene=mini-family-transfer" title="Do Mini adapters transfer to held-out games?" loading="lazy" width="100%" height="760"></iframe>
</div>

<div class="caption">Compare the two held-out games or the full suite. The Details view shows accuracy among valid answers, paired solve changes, and median thinking length.</div>

</details>

#### Train for earlier answers

We also tried training Mini to respond sooner with fewer reasoning tokens. Earlier, we tested how many VarLoop answers fit within tighter compute cutoffs. Now we're asking the training-time question on fixed-depth Mini. If we fine-tune it on shorter worked explanations, do correct answers arrive sooner? We [tracked solves across token cutoffs](#when-a-final-answer-arrives) using two teachers. In both cases, Mini used fewer thinking tokens. It solved more puzzles at the early cutoff and fewer by the full 60K budget than its matched control.

To build the targets, we took general instructions and reference answers from NVIDIA's Nemotron dataset and asked DeepSeek V4.1 Flash to write concise worked explanations. We fine-tuned Mini to put the short explanation in its thinking channel before giving the original final answer. The matched control used the same instructions and final answers with Nemotron's original reasoning. We ran the same paired experiment using short explanations from Sol 6.2. <d-cite key="nvidia2026nemotronchat"></d-cite>

We also included a Direct DeepSeek recipe. We gave DeepSeek only the instruction and trained Mini on both the reasoning and the final answer DeepSeek produced on its own. Frozen Mini was our unadapted baseline. You can see the training setup below.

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

At the full 60K allowance, frozen Mini led this comparison. With DeepSeek's short explanations, Mini solved `51` puzzles by 8K tokens, ahead of frozen Mini (`32`) and its matched control (`13`). By 16K, frozen Mini was ahead again. My guess is that the short DeepSeek explanations trained Mini to answer early.

At 60K, the short explanations gave us `106` more valid finals, but solves dropped from `197` to `108`. We can train Mini to shorten its thinking traces. To keep performance on the puzzles, we may need training data that more closely matches them.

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

We inspected the traces to see what was happening. On Stacking Tactics case `064`, both the original-target and Direct DeepSeek variants identified the winning move (`PLACE X2 7`) in their thinking. Only Direct DeepSeek played it. Across all 50 Stacking Tactics boards, DeepSeek's short explanations cut explicit mentions of the winning move from 31 to six, and the model solved fewer boards. On Fence Puzzle, valid answers increased from `17/50` to `47/50`, while the number of boards where the horse was contained fell from ten to five. Neither version found an optimum.

<details class="looped-figure-details">
  <summary>Compare winning moves in the trace and final answer</summary>

<div class="l-page">
  <iframe class="looped-figure" src="{{ 'assets/html/2027-04-30-puzzled-by-loops/puzzled-by-loops-figures.html' | relative_url }}?embed=1#scene=mini-sft-traces" title="Move in the trace versus the final answer" loading="lazy" width="100%" height="760"></iframe>
</div>

<div class="caption">Compare explicit winning move strings with the emitted finals in four solver-checked pairs.</div>

</details>

#### Reward the final answer

The last thing to consider here is what happens if we reward the final answer. We tried a small outcome-RL run on Mini, rewarding exact numeric answers on 16 general problems using rollouts with thinking enabled. On a separate numeric evaluation, frozen and adapted Mini tied on every problem. Across the 750 puzzles, solves increased by six, with 79 gains and 73 losses. The change in puzzle solves was inconclusive. You can compare the numeric and puzzle results below.

<details class="looped-figure-details">
  <summary>Compare numeric rewards with held-out game outcomes</summary>

<div class="l-page">
  <iframe class="looped-figure" src="{{ 'assets/html/2027-04-30-puzzled-by-loops/puzzled-by-loops-figures.html' | relative_url }}?embed=1#scene=mini-outcome-rl" title="Outcome rewards and held-out games" loading="lazy" width="100%" height="760"></iframe>
</div>

<div class="caption">Compare frozen and adapted Mini on numeric draws and the shared 750 game assignments.</div>

</details>

Stepping back from these fixed-depth Mini runs, narrow proxy wins can be deceptive. An adapter can ace a subskill or shorten responses while hurting accuracy or formatting. This is familiar from RL. It was interesting to see it in SFT too, especially when starting with a strong checkpoint. Whenever we pick adaptation targets, we have to evaluate both the targeted skill and the completed answer to see whether the skill carries over.

## Follow a token through the server

We can change latency and memory requirements by changing how we serve the model, even if the weights are frozen. We start with the cache and sample puzzle answers to see what changes under native terminal KV. Then we measure throughput and greedy outputs under CUDA-graph batching. As we get into prefill schedules, contrastive decoding, and speculative verification, the comparisons ask different questions.

### Cache state across passes

Let's start with the KV cache. As the [attention history table](#causal-cache-caption) illustrates, an earlier token can have different keys and values on different passes through the same layer. The layer can receive a different hidden state each time. In our [Rule Tiles request](#rule-tiles-plan), the engine processes the prompt and writes the history during prefill so the last prompt token can emit the first output token. During decode, the engine appends keys and values for each new thinking and answer token. A looped model server has to pick which passes write to the cache and which just read it. In the benchmarks below, time to first token tracks the initial wait within the stated serving boundary, and aggregate throughput counts the tokens produced per second across concurrent requests.

For full context retention, we multiply batch size, context length, KV heads, head width, bytes per element, and the number of cached attention applications. Then we double that for keys and values. A single request at 2,048 tokens with four KV heads of width 64 in 2-byte precision takes 2 MiB per attention application, or 32 MiB across sixteen. Sliding-window attention trims that footprint to a shorter horizon. Short-convolution and recurrent states live in separate buffers.

<div class="l-page">
  <iframe class="looped-figure" src="{{ 'assets/html/2027-04-30-puzzled-by-loops/puzzled-by-loops-figures.html' | relative_url }}?embed=1#scene=e07" title="Which pass writes and reads the cache?" loading="lazy" width="100%" height="760"></iframe>
</div>

<div class="caption">Switch cache policies to see which passes read and write each cache.</div>

Under *full history*, every core layer keeps a separate KV cache for every pass. To save memory, a reuse policy can let later passes read the first pass's attention and convolution history. *Native terminal KV* shares the *final* pass's attention history across passes while keeping short-convolution states separate per pass. In the literature, KV Replay reads keys and values from a chosen pass, while the Looped Prediction Transformer trains end-to-end with a shared memory bank and an explicit read/write schedule. <d-cite key="licakova2026kvreplay,monea2026sharedmemory"></d-cite>

Does shrinking the cache preserve accuracy? In *Part II* of their fixed-point paper, Huang et al. give conditions for equivalence in the limit involving stable prefix KV states and a contractive update at the current token. On two 1.6B five-pass models, cutting the cache from twelve banks to four reduced GSM8K accuracy slightly for a model trained with a learned depth prior and substantially for one trained at a fixed depth. <d-cite key="huang2026fixedpoints"></d-cite>

We tested native terminal KV by sampling each policy at temperature 1 on the same 120 held-out VarLoop P3 puzzles. We used the same eight cases per game as in write-back and generated a fresh full-history control. Full history got `34` solves out of `100` valid finals, and terminal KV got `30` solves. Terminal KV gained ten solves and lost fourteen.

On one Loop Grid board, full history got the right answer, `no`, with a quick vertex-degree argument. Terminal KV spent over four times as many tokens working through global connectivity.

With four concurrent requests, terminal KV roughly halved logical attention cache memory, and decode throughput went from `820.8` to `816.1` produced tokens per second. In another timing check, we processed the same 60,904-token prompt from scratch. Time to first output token went from `1.74` seconds with full history to `0.64` with terminal KV.

Why might prefill be faster if both policies still run all three passes and compute and write K/V on every pass? Terminal KV allocates one attention cache per core layer and overwrites it on each pass. Writing to a smaller set of buffers could change memory traffic. We could check that with profiling to see which part of the engine accounted for the difference. [vLLM implementation](https://github.com/vllm-project/vllm/blob/54b713f990214bce1fda519caa89e15523828776/vllm/models/inkling2/nvidia/attention.py#L424)

<details class="looped-figure-details">
  <summary>Inspect native terminal KV</summary>

<div class="l-page">
  <iframe class="looped-figure" src="{{ 'assets/html/2027-04-30-puzzled-by-loops/puzzled-by-loops-figures.html' | relative_url }}?embed=1#scene=terminal-kv" title="Native terminal attention KV" loading="lazy" width="100%" height="760"></iframe>
</div>

<div class="caption">Compare puzzle outcomes, cache size, decode throughput, and fixed-history prefill time.</div>

</details>

### Batch size, throughput, and outputs

Larger batches gave us higher throughput and different greedy outputs. All three batching comparisons used CUDA graphs, greedy decoding at effort 0.9, and two B200s with tensor parallelism. On the 256-request VarLoop P3 workload, moving to batch 8 nearly doubled throughput from `261.0` to `506.0` generated tokens per second and reduced total generation-loop time from `14,300` to `5,867` seconds. The batch also produced fewer tokens.

Batch 8 also increased throughput on the 32-request puzzle workloads, but it scaled differently. On those workloads throughput increased more than fivefold. You can compare the numbers below.

<div class="l-page">
  <iframe class="looped-figure" src="{{ 'assets/html/2027-04-30-puzzled-by-loops/puzzled-by-loops-figures.html' | relative_url }}?embed=1#scene=batching-timing" title="Batch size and observed generation time" loading="lazy" width="100%" height="760"></iframe>
</div>

<div class="caption">Switch among the three saved workloads and compare time, token volume and throughput.</div>

### Prefill and decode schedules

How you schedule *prefill* changes both time to first token and the downstream answer. In Zhu et al.'s U-MoLT paper, pure Mixture-of-Loops (MoL) starts with empty caches and steps through tokens sequentially so each position reads settled memory from earlier ones. Hybrid-2 runs two parallel prefill passes across the prompt to seed that memory, then decodes with one traversal per token. On an H20, this cut total time for 128 prompt tokens and 64 decode steps from `2.39` to `0.99` seconds. <d-cite key="zhu2026molt"></d-cite>

Huang et al. (*Part II*) tried another prefill shortcut. They swapped in a distilled model for prefill and kept the teacher decoder. At batch 8 and 8K prompt tokens, prefill latency dropped from `1,482` to `830` ms, and mean downstream accuracy dropped from `60.00%` to `55.53%`. <d-cite key="huang2026fixedpoints"></d-cite>

We tried a simple training-free version on VarLoop. We populated the later-pass prompt caches with first-pass prompt history while still running all three passes on the final prompt position and each decoded token. Across 15 matched greedy requests, every sequence diverged. The shortcut nudged solves up from `1/15` to `2/15`, tripled valid finals from `2/15` to `6/15`, and cut capped outputs from `13/15` to `9/15`. Median time to first token fell from `2.26` to `1.72` seconds, while median total time barely moved.
{: #varloop-shallower-prefill}

### Early and late readouts in LoopCD

Because a looped model computes intermediate states on the way to its final pass, you can contrast an early readout against the last one. Loop-wise contrastive decoding (LoopCD) runs the coda and output head after pass 1 to get early logits $z_1$, then contrasts them with the standard late logits $z_r$. At strength 0.5, it scores tokens by $z_r+0.5(z_r-z_1)$, increasing the scores of tokens whose logits rose. <d-cite key="liu2026loopcd"></d-cite>

<div class="l-page">
  <iframe class="looped-figure" src="{{ 'assets/html/2027-04-30-puzzled-by-loops/puzzled-by-loops-figures.html' | relative_url }}?embed=1#scene=e06" title="Contrast early and late logits" loading="lazy" width="100%" height="760"></iframe>
</div>

<div class="caption">Step from early and late readouts through contrast to token selection.</div>

Does this extra readout help VarLoop finish more answers? On Two-Tone Regions, LoopCD cut outputs that hit the token cap from seven to two in the first draw and from five to three in the second. Neither method solved a board in either draw.

We ran two independent 120-case draws comparing standard P3 against LoopCD at effort 0.9, temperature 1, and a 60K cap. Solves increased from `36` to `43` in the first draw and from `35` to `37` in the second. Caps fell from `45` to `25` and from `42` to `30`. The median paired reduction in closed thinking was `4,429` and `3,417` tokens, respectively. Median service time fell from `262.1` to `248.6` seconds in the first draw, but increased from `251.5` to `276.8` seconds in the second. You can look at the results below.

<details class="looped-figure-details">
  <summary>Compare both LoopCD draws</summary>

<div class="l-page">
  <iframe class="looped-figure" src="{{ 'assets/html/2027-04-30-puzzled-by-loops/puzzled-by-loops-figures.html' | relative_url }}?embed=1#scene=loopcd-sampled" title="Ordinary decoding and LoopCD across 15 games at temperature 1" loading="lazy" width="100%" height="760"></iframe>
</div>

<div class="caption">Switch between the sampled cohort and the independent replication.</div>

</details>

### Checking a draft against the original decoder

An early readout can also act as a built-in *draft model* in speculative decoding. It proposes tokens that the full decoder verifies. Under greedy speculation, the engine accepts the matching prefix, emits the verifier's token at the first mismatch, and throws away the rejected suffix's cache. WaveFront pipelines shallow drafting alongside deeper verification. <d-cite key="ha2026wavefront"></d-cite> Floodgates trains a shallow drafter to fill learned mask slots in parallel using verified final-pass KV from earlier tokens. In both setups, the full verifier has the final say over every committed token. <d-cite key="leviathan2023speculative,suleymanzade2026floodgates"></d-cite> You can step through the examples below.

<div class="l-page">
  <iframe class="looped-figure" src="{{ 'assets/html/2027-04-30-puzzled-by-loops/puzzled-by-loops-figures.html' | relative_url }}?embed=1#scene=e08" title="Draft, verify, commit" loading="lazy" width="100%" height="760"></iframe>
</div>

<div class="caption">Switch serving schedules and step through draft, verification and committed tokens. The schematic counts token-pass applications.</div>

Published results show speedups when verification is heavy. Yang et al. ran batch-one greedy speculation with a six-token draft window. Draft depths of four, six, and eight yielded `4.89`, `5.59`, and `6.03` tokens per round, cutting time per token to `43.4%`, `45.3%`, and `48.6%` of serial. <d-cite key="yang2026speculative"></d-cite> Floodgates reports batch-one speedups of `3.70×` on GSM8K and `3.68×` on MATH500. <d-cite key="suleymanzade2026floodgates"></d-cite>

We ran WaveFront and pass-one KV reuse benchmarks on Mini at its fixed three passes. We used batch-one eager mode on two B200s, with 15 prompts, one per game. WaveFront matched serial token for token on all 15 prompts and ran slower on every one. Pass-one KV reuse changed what Mini wrote, and it often got stuck repeating tokens. Reuse halved Mini's median cache buffer per GPU. Every sequence changed, and every one hit the cap.

### Routing and early exits

The final two things to know about are routing and early exits. Because the hidden state evolves across passes in a looped model, a mixture-of-experts router can pick different experts on each pass. All experts live in stored weights, and each pass pays for its chosen experts plus the always-on layers. One published design gives the final two calls different learned input offsets so the shared core can execute them in parallel, then mixes their output distributions with a gate. <d-cite key="csordas2024moeut,williams2026mixtures"></d-cite>

Early exiting only saves compute if the engine can skip the remaining passes for finished positions. Suppose one token needs a single pass and another needs three. Keeping both in a fixed three-pass batch uses six token-pass slots. Regrouping after pass 1 lets only the second token continue, cutting the total to four slots. Dropping a sublayer removes work. If we zero out a gate after computing an update, we still do the full computation. <d-cite key="zheng2026carving,wu2026halting,schwethelm2026batching"></d-cite>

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

Stepping back across everything we tested, looping is more subtle than "more passes equals a smarter model." We started with a hand-built dictionary that followed pointers by construction. With a fixed learning rate, our small toy models got no reliable benefit from repeating the block. In a separate study, Sesodia et al. found that equally deep untied models could learn graph traversal with a lower learning rate. <d-cite key="sesodia2026permutation"></d-cite>

In the VarLoop sweep, extra passes sometimes gave us a valid answer even if it was wrong. On other puzzles, they turned a valid wrong answer into a correct one. The effect varied by puzzle, and how often the checkpoint saw each pass count during training may also have played a role. I wanted to look at differences like these, which is why I included several kinds of puzzles in the same experiment.

Looking past binary scores mattered. A model can name a winning move in its thinking trace and still play a losing move. It can build a valid fence and earn no credit for missing the optimum. Inspecting the board state showed progress that exact-match scores missed.

When do these answers actually show up? Repeating the core adds work at each token position. In our saved runs, the improvement under a tight budget depended on how we counted that work, which puzzles we included, and how long we waited. We saw a related trade-off with Mini. Compared with training on the original reasoning, training on short explanations brought more correct answers at early token budgets. That advantage disappeared at later budgets.

How we serve these models can change speed and outputs even with the weights frozen. In our small eager-mode experiments on Mini, WaveFront matched serial token for token and took longer. Most of these requests hit the output cap. Reusing first-pass history saved memory and changed the greedy sequences. On a new workload, we’d compare supported depths on the engine we plan to use and count the correct answers that arrive within our time and memory limits.

That brings us to the end of our primer on looped models through puzzle experiments. We hope you’re no longer puzzled by loops.

