---
layout: distill
title: Scaling Laws for Marketing AI
description: How does a transformer's loss on next-basket prediction scale with the number of
  households, model size, compute, and the length of each household's purchase history? We train
  seven decoder-only transformers across seven data sizes on a year of household grocery purchases
  spanning 1,460 product categories, and fit scaling laws to the results. Customers turn out to be
  the scarce resource, data should grow faster than the model, and breadth beats depth.
date: 2027-04-30
future: true
htmlwidgets: true
hidden: false

# Anonymized for review.
authors:
  - name: Anonymous

# must be the exact same name as your blogpost
bibliography: 2027-04-30-scaling-laws-for-marketing-ai.bib

# Add a table of contents to your post.
#   - make sure that TOC names match the actual section names
#     for hyperlinks within the post to work correctly.
toc:
  - name: Introduction
    subsections:
      - name: Measuring progress
      - name: Research questions
      - name: Data and models
  - name: Scaling data, models and compute
    subsections:
      - name: Model size
      - name: Households
      - name: "Compute: where to spend it"
      - name: When does learned personalization pay off?
      - name: Where the gains go
  - name: "Breadth or depth: more households or longer histories"
    subsections:
      - name: History
      - name: Households against history
      - name: Where more data should go
  - name: Starting from choice models
  - name: Takeaways
  - name: Disclaimer
---

## Introduction

A scaling law says that a model's loss falls as a smooth power law as we add parameters, data and
compute. Such laws were first mapped for language models <d-cite key="kaplan2020scaling"></d-cite>,
and they now guide where effort goes in other fields. In biological AI, JURA Bio reports a smooth
power-law decline in test loss across nearly three orders of magnitude of laboratory data <d-cite key="jurabio2026scaling"></d-cite>, and in robotic manipulation a policy's ability to
generalize grows roughly as a power law in the number of environments and objects it is trained on <d-cite key="lin2025data"></d-cite>.

Marketing is adopting the same tools. Deep neural networks scale product choice models to retail
assortments of thousands of products <d-cite key="gabel2022product"></d-cite>. Transformers now
predict customer journeys <d-cite key="lu2026ai"></d-cite> and discrete choices from an assortment <d-cite key="wang2026transformer,ko2024modeling,zhang2026deephalo"></d-cite>, sequential choices
within an ordered bundle <d-cite key="kohli2024sequential"></d-cite>, and they learn the preferences
of new customers from only a few observations <d-cite key="yin2026modeling"></d-cite>. These transformer models predict
over few alternatives: Lu and Kannan predict 14 outcomes, and the largest assortment in Transformer
Choice Net has 50 items. Only a working paper on grocery baskets goes much further, to 30,383
products <d-cite key="gabel2026market"></d-cite>. How such models scale has not been measured,
neither with model size and compute nor with the two ways a firm can grow its data: more customers,
or longer histories per customer.

<div>
  <iframe src="{{ 'assets/html/2027-04-30-scaling-laws-for-marketing-ai/lit.html' | relative_url }}" frameborder="0" scrolling="no" height="340px" width="100%"></iframe>
</div>
<div class="caption">Number of alternatives predicted by transformer choice models.</div>

So how do these models scale in marketing? Does a larger model pay off? Should a firm collect more
customers or longer histories? And how much data does a learned model need before it beats the
simple rules marketers already use?

We study these questions on one of marketing's most basic prediction tasks: given a household's past
shopping trips, which product categories will it buy on its next trip?

### Measuring progress

Language-model developers compare models by perplexity, the exponential of the next-token
cross-entropy, and OpenAI has proposed perplexity as a shared measure of capability across
developers <d-cite key="pachocki2026perplexity"></d-cite>. Plotted against release date, each drop of
a few hundredths in log-perplexity has come with a new capability, from fluent conversation to
solving a Millennium Prize problem. Loss moves slowly and smoothly, but small gains in it can matter
a great deal.

A basket holds several categories, so we use a soft cross-entropy. The target $$q$$ spreads its mass
evenly over the categories in the basket $$B$$, and the model $$p_\theta$$ is a softmax over all
$$J = 1{,}460$$ categories given the household's history $$x$$:

<p>
\[
\mathcal{L}(\theta) \;=\; -\sum_{j=1}^{J} q_j \log p_\theta(j \mid x)
\;=\; -\frac{1}{|B|} \sum_{j \in B} \log p_\theta(j \mid x),
\qquad q_j = \frac{\mathbb{1}[j \in B]}{|B|}.
\]
</p>

Lower is better, and $$\exp(\mathcal{L})$$ is a basket perplexity: the number of categories the model
is effectively choosing among. Guessing uniformly gives $$\mathcal{L} = \ln J = 7.29$$ (1,460
categories). Giving every household the same list of popular categories gives 5.58 (about 265).
Without a choice model, our best transformer reaches 4.90 (about 135). Starting from a choice model,
it reaches 4.87 (about 130).

### Research questions

1. **How does loss scale with households, model size and compute, and where should more resources
   go?** In next-basket recommendation, simple rankings built from a household's own purchase
   frequency beat many deep models <d-cite key="li2023next"></d-cite>. How much data does a
   transformer need before personalization learned from data beats them?
2. **Data can grow in two directions: more households, or more history per household. Which is worth
   more?**
3. **How does a transformer compare with established choice models, and do they help it as a
   starting point?**

### Data and models

We use the 2020 NielsenIQ Consumer Panel (Homescan), in which households record every purchase they
bring home, provided through the Kilts Center for Marketing at the University of Chicago Booth School
of Business <d-cite key="nielseniq2020"></d-cite>. We split households 80/20 into training and test.
Each prompt is a short household description followed by the household's most recent trips, one token
per category bought, up to 4,096 tokens.

<details>
<summary>Data, models and training details</summary>
<table>
  <thead><tr><th></th><th>Training</th><th>Test</th></tr></thead>
  <tbody>
    <tr><td>Households</td><td>48,078</td><td>12,020</td></tr>
    <tr><td>Trips to predict</td><td>3,264,487</td><td>817,733</td></tr>
    <tr><td>Product categories</td><td>1,460</td><td>1,460</td></tr>
  </tbody>
</table>
<table>
  <thead><tr><th>Households</th><th>751</th><th>1,502</th><th>3,004</th><th>6,009</th><th>12,019</th><th>24,039</th><th>48,078</th></tr></thead>
  <tbody>
    <tr><td>Trips to predict</td><td>51K</td><td>103K</td><td>204K</td><td>408K</td><td>815K</td><td>1.6M</td><td>3.3M</td></tr>
  </tbody>
</table>
<table>
  <thead><tr><th>Parameters</th><th>0.5M</th><th>1.8M</th><th>6.7M</th><th>27M</th><th>59M</th><th>105M</th><th>235M</th></tr></thead>
  <tbody>
    <tr><td>Layers</td><td>4</td><td>6</td><td>8</td><td>14</td><td>20</td><td>22</td><td>24</td></tr>
    <tr><td>Width</td><td>96</td><td>160</td><td>256</td><td>384</td><td>512</td><td>640</td><td>896</td></tr>
    <tr><td>Optimal learning rate</td><td>4e-3</td><td>2e-3</td><td>1e-3</td><td>5e-4</td><td>5e-4</td><td>3e-4</td><td>1e-4</td></tr>
  </tbody>
</table>
<p>Every run trains for one epoch with AdamW at an effective batch size of 1,024, with no warmup and
a cosine decay to 10% of the initial learning rate. The optimal learning rate differs by model size.
We swept it for each model on 3K training households and used the best value at every data size. It
falls as the model grows, roughly as \(N^{-0.5}\). With one shared learning rate the largest models
looked worse than mid-sized ones; with a rate chosen per model, that gap disappears.</p>
</details>

## Scaling data, models and compute

Data can grow in two ways: more households, or a longer history read for each household. This section
focuses on households. Every training household contributes all its trips, each read with the
household's full history, and data grows by adding households. The next section turns to history.

### Model size

<div>
  <iframe src="{{ 'assets/html/2027-04-30-scaling-laws-for-marketing-ai/ln.html' | relative_url }}" frameborder="0" scrolling="no" height="445px" width="100%"></iframe>
</div>
<div class="caption">Test loss as model size grows, with one line per number of training households.</div>

Larger models help at every data size, but the gain flattens quickly. With all 48K households, almost
all of it is reached by 27M parameters, and the two largest models are indistinguishable. With few
households the largest model is not even the best: the data, not the model, limits performance.

### Households

<div>
  <iframe src="{{ 'assets/html/2027-04-30-scaling-laws-for-marketing-ai/ld.html' | relative_url }}" frameborder="0" scrolling="no" height="445px" width="100%"></iframe>
</div>
<div class="caption">Test loss as training households grow, with one line per model size.</div>

More households help every model, and the curves do not flatten within our range: at 48K households,
each doubling still lowers loss by about 0.04. Every model, even the smallest trained on the fewest
households, beats the popular-category list.

<div>
  <iframe src="{{ 'assets/html/2027-04-30-scaling-laws-for-marketing-ai/hm.html' | relative_url }}" frameborder="0" scrolling="no" height="375px" width="100%"></iframe>
</div>
<div class="caption">Test loss across model sizes and training households. The best model for each number of households is outlined. Hover a cell for its recall@10.</div>

Adding households moves loss far more than growing the model: about 0.4 across a row, against less
than 0.1 down a column. The best model, outlined, grows with the data, so the right model size depends
on how much data there is.

### Compute: where to spend it

We count training compute as $$C \approx 6NT$$ plus the attention term, where $$N$$ is the number of
parameters and $$T$$ the number of training tokens; the attention term matters at a 4,096-token
context for the narrower models. A given budget can buy a larger model or more households. Which
should grow first?

<div>
  <iframe src="{{ 'assets/html/2027-04-30-scaling-laws-for-marketing-ai/compute.html' | relative_url }}" frameborder="0" scrolling="no" height="450px" width="100%"></iframe>
</div>
<div class="caption">Test loss as training compute grows. Each thin line is one run traced through training; the heavier line is the lowest loss reached at each budget. Hover a run, or a legend entry, to pick out one model size.</div>

At small budgets the best use of compute is the smallest model trained on more and more households.
Larger models catch up only once all 48K households are in use.

The envelope only shows what our grid contains. Past 48K households there are no households left to
add, so it cannot say where extra compute should go. To extrapolate, we fit one law to all our runs <d-cite key="kaplan2020scaling"></d-cite>:

<p>
\[
\mathcal{L}(N, D) \;=\; E + \frac{A}{N^{\alpha}} + \frac{B}{D^{\beta}},
\]
</p>

where $$D$$ is the number of training trips. The fit gives $$E = 4.56$$, $$\alpha = 0.43$$ and
$$\beta = 0.20$$, with a log error of 0.2%. With compute $$C \approx 6ND\tau$$, where
$$\tau \approx 816$$ tokens per trip, the loss at a fixed budget is lowest at

<p>
\[
N_{\text{opt}} \propto C^{\beta/(\alpha+\beta)} = C^{0.32},
\qquad D_{\text{opt}} \propto C^{\alpha/(\alpha+\beta)} = C^{0.68}.
\]
</p>

<div>
  <iframe src="{{ 'assets/html/2027-04-30-scaling-laws-for-marketing-ai/split.html' | relative_url }}" frameborder="0" scrolling="no" height="470px" width="100%"></iframe>
</div>
<div class="caption">Compute-optimal split between model size and households.</div>

As compute grows, most of it should go to data: a millionfold increase is best spent on about 12,000
times more households and a model only about 80 times larger. The model term of the law fades
quickly, while the data term fades slowly and holds most of the loss that can still be removed.

<div>
  <iframe src="{{ 'assets/html/2027-04-30-scaling-laws-for-marketing-ai/planner.html' | relative_url }}" frameborder="0" scrolling="no" height="360px" width="100%"></iframe>
</div>
<div class="caption">Plan a training run. Pick a compute budget and the law above returns the compute-optimal model size, the number of households it wants, and the test loss it predicts. Enter the households you actually have to see where data, rather than compute, becomes the limit.</div>

By this law every run in our grid is short of data: even our smallest budget calls for more households
than the 48K we have. The exact split is uncertain, since refitting on subsets of runs moves the data
exponent between 0.59 and 0.91, but every fit says data should grow faster than the model. These are
extrapolations far beyond our data, a direction rather than a forecast.

### When does learned personalization pay off?

Personalization learned from data is not free. In next-basket recommendation, a household's own
purchase frequency is a strong signal: ranking the categories a household has bought most often beats
many deep models <d-cite key="li2023next"></d-cite>. A transformer has to learn from other households
what this rule gets for free from the household itself. How many training households does it take
before a transformer beats it, and before it beats the simplest rule of all, the same popular choices
for everyone?

<div>
  <iframe src="{{ 'assets/html/2027-04-30-scaling-laws-for-marketing-ai/rc.html' | relative_url }}" frameborder="0" scrolling="no" height="445px" width="100%"></iframe>
</div>
<div class="caption">Recall@10 of transformers and of two rankings that need no training.</div>

Recall@10 is the share of a basket's categories found in the model's top 10. Every transformer beats
the best single list for everyone (0.248) from the smallest data size. A household's own most-bought
categories (0.345) are a much harder bar: with fewer than 3K training households this rule beats every
transformer, and beyond that the transformers pull ahead, further with every doubling.

Learned personalization comes from data, not from model size. With enough households even the smallest
model passes the rule; with too few, no model does, however large. The lead comes from small trips of
one or two categories; on large baskets, a household's own purchase frequency remains hard to beat.

### Where the gains go

The average loss hides who benefits. We split the test set by household and by category, and compare
the two ways to scale: more households for the 59M model, and a larger model with all 48K households.

<div>
  <iframe src="{{ 'assets/html/2027-04-30-scaling-laws-for-marketing-ai/seg.html' | relative_url }}" frameborder="0" scrolling="no" height="435px" width="100%"></iframe>
</div>
<div class="caption">Reduction in test loss by household segment.</div>

More households help every kind of household several times more than a larger model does. The gain
from data is largest for households with long histories and for those who buy a few categories per
trip; a larger model adds about the same small amount everywhere.

<div>
  <iframe src="{{ 'assets/html/2027-04-30-scaling-laws-for-marketing-ai/pop.html' | relative_url }}" frameborder="0" scrolling="no" height="445px" width="100%"></iframe>
</div>
<div class="caption">Share of purchased categories ranked in the top 10, by category popularity.</div>

Popular categories are learned early: the 74 categories that make up half of all purchases stop
improving after a few thousand households. The less popular categories keep gaining with every
doubling, so more data broadens what the model can recommend rather than sharpening what it already
knows.

## Breadth or depth: more households or longer histories

Data has two dimensions: how many households the model learns from, and how much of each household's
past it reads. The trip to predict is the same in both cases, so the two can be traded against each
other. We vary history by capping the prompt length, which leaves each prompt with 0, 3, 20, 45, 75 or
95 of the household's most recent baskets. We call this number the training baskets: the mean number
of past baskets the model reads per prompt. The previous section used the longest cap, where almost
every household's whole history fits.

### History

<div>
  <iframe src="{{ 'assets/html/2027-04-30-scaling-laws-for-marketing-ai/kn.html' | relative_url }}" frameborder="0" scrolling="no" height="445px" width="100%"></iframe>
</div>
<div class="caption">Test loss as training baskets grow. Curves are the fitted exponential; points are the runs.</div>

The household description alone is worth almost nothing. History carries the signal, and most of it
sits in the most recent 20 baskets: by about 75 baskets every model matches its full-history loss.
Larger models make somewhat more of long histories.

### Households against history

<div>
  <iframe src="{{ 'assets/html/2027-04-30-scaling-laws-for-marketing-ai/kd.html' | relative_url }}" frameborder="0" scrolling="no" height="445px" width="100%"></iframe>
</div>
<div class="caption">Test loss as training households grow, at each number of training baskets.</div>

Without history, more households do not help at all: the line stays at the level of the
popular-category list. With history, every extra household helps, and the longer the history, the more
each household is worth.

<div>
  <iframe src="{{ 'assets/html/2027-04-30-scaling-laws-for-marketing-ai/iso.html' | relative_url }}" frameborder="0" scrolling="no" height="445px" width="100%"></iframe>
</div>
<div class="caption">Test loss at equal training tokens.</div>

At an equal number of training tokens, going from 3 to 20 baskets of history is clearly worth it.
Beyond 20 baskets the comparison flips: the same tokens are better spent on more households than on
longer histories.

### Where more data should go

To extrapolate beyond our grid, we fit one law to the 6.7M model's runs with history, where $$H$$ is
the number of training households and $$b$$ the number of training baskets:

<p>
\[
\mathcal{L}(H, b) \;=\; E + \frac{A}{H^{\alpha}} + B\,e^{-b/b_0}.
\]
</p>

Households enter as a power law, history as an exponential that saturates. The fit gives
$$\alpha = 0.19$$ and $$b_0 \approx 9$$ baskets, with a log error of 0.5%. A budget of $$T$$ training
tokens buys $$T \approx H\,n\,(106 + 7.6\,b)$$: $$n \approx 68$$ trips per household, 106 tokens to
describe the household and about 7.6 tokens per basket. Minimizing the loss at each budget, the best
history grows only with the logarithm of $$T$$.

<div>
  <iframe src="{{ 'assets/html/2027-04-30-scaling-laws-for-marketing-ai/sat.html' | relative_url }}" frameborder="0" scrolling="no" height="370px" width="100%"></iframe>
</div>
<div class="caption">Test loss as training baskets grow (left) and as training households grow (right). Dashed lines extend each model along the law fitted to all our runs.</div>

History saturates; households do not, and this holds at every model size. With all 48K households,
test loss falls steeply over the first ten baskets of history and is nearly flat after about 30, where
each model has collected about 95% of what history can give. Larger models gain a little more from
history, but the shape does not change. With full histories, loss keeps falling as households are
added, with no plateau in sight. On a yogurt scanner panel, a pretrained transformer gains most for
consumers with a moderate number of past purchases, neither few nor many <d-cite key="liu2026tabular"></d-cite>.

<div>
  <iframe src="{{ 'assets/html/2027-04-30-scaling-laws-for-marketing-ai/hsplit.html' | relative_url }}" frameborder="0" scrolling="no" height="470px" width="100%"></iframe>
</div>
<div class="caption">Loss-optimal split of a token budget between households and history.</div>

As the token budget grows, nearly all of it should go to more households. Across a hundred-thousandfold
increase, the best history grows only from about 20 to about 45 baskets, while the number of households
grows about 60,000-fold. The fit uses one model size, and history is capped by what households have,
about 95 baskets.

## Starting from choice models

Marketing has long-standing models of what households buy. We take two that were built for large
assortments, the mixture of Dirichlet-multinomials (MDM) and the LDA-X topic model <d-cite key="jacobs2016model"></d-cite>, and fit each on the same training households. We first compare
them with the transformer on their own, then use each as a fixed starting point: its logits are added
to the transformer's output, and only the transformer is trained.

<div>
  <iframe src="{{ 'assets/html/2027-04-30-scaling-laws-for-marketing-ai/pr.html' | relative_url }}" frameborder="0" scrolling="no" height="440px" width="100%"></iframe>
</div>
<div class="caption">Test loss of transformers and choice models as training households grow.</div>

With little data the choice models are hard to beat: below about 6K households, MDM on its own does
better than any transformer trained from scratch. The transformer keeps improving with data while the
choice models barely move, and overtakes both. Starting the transformer from MDM gives the best of the
two: it leads at every data size and keeps falling with more households.

<div>
  <iframe src="{{ 'assets/html/2027-04-30-scaling-laws-for-marketing-ai/prg.html' | relative_url }}" frameborder="0" scrolling="no" height="370px" width="100%"></iframe>
</div>
<div class="caption">Change in test loss from adding a choice model.</div>

MDM helps every model at every data size, but less as data grows: the transformer learns on its own
what the choice model supplies. LDA-X helps only while data is scarce. With all 48K households it no
longer helps, and for most model sizes it makes predictions worse.

The two models carry different information. MDM is, in effect, a smoothed version of each household's
own purchase frequencies: it tells the transformer, household by household, which categories this
household tends to buy. That is the signal the transformer needs thousands of households to learn on
its own, so MDM fills a real gap, and its value fades only as the transformer catches up. LDA-X instead
describes each household as a mix of about 120 shopping themes. The compression helps when data is
scarce, but it blurs what is specific to each household, and the transformer learns the same
co-purchase themes from the data anyway. Because the prior enters as a fixed offset, the transformer
cannot switch it off: with enough data it has to work against a blurred signal, and ends up worse than
starting from scratch.

## Takeaways

- **Customers are the scarce resource, not model capacity.** Predictions keep improving with every
  doubling of households, with no sign of slowing, while a model of about 100M parameters is already
  enough for 48K households. A firm gains more from reaching more customers than from building a
  larger model, and the extra data pays off most for customers with long histories and for less
  popular categories.
- **Grow the data before the model.** When a compute budget grows tenfold, the best split is about
  five times more data and only twice the model. Model size should follow the data, not lead it.
- **Personalization is earned with scale.** With only a few thousand customers, a simple rule that
  recommends what each household buys most is hard to beat. Learned models pull ahead as the customer
  base grows, and no model size makes up for too few customers.
- **Breadth beats depth.** A customer's most recent 30 or so baskets capture nearly all that their
  past can tell. Beyond that, data on more customers is worth more than longer records of the same
  customers.
- **Classic choice models are a strong head start.** With little data, an established choice model
  beats a transformer trained from scratch. Building the transformer on top of it keeps that lead and
  still gains from more data, though the benefit shrinks as data grows, and a poorly matched choice
  model can hurt at scale.

## Disclaimer

Researchers' own analyses calculated (or derived) based in part on data from Nielsen Consumer LLC and
marketing databases provided through the NielsenIQ Datasets at the Kilts Center for Marketing Data
Center at The University of Chicago Booth School of Business. The conclusions drawn from the NielsenIQ
data are those of the researchers and do not reflect the views of NielsenIQ. NielsenIQ is not
responsible for, had no role in, and was not involved in analyzing and preparing the results reported
herein.
