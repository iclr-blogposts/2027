---
layout: distill
title: "Tuned by Chance? What the Geometry of a Concept Implies for Its Features"
description: Related words, such as the months of the year or the names of countries, are arranged in regular shapes inside language models, and recent theory attributes these shapes to the co-occurrence statistics of text. We review this account and extend it from the geometry of representations to individual features such as neurons and sparse autoencoder latents. The similarity structure that determines the shape also determines how a randomly chosen direction responds and how costly a sharply selective feature is.
date: 2027-04-30
future: true
htmlwidgets: true

authors:
  - name: Anonymous

bibliography: 2027-04-30-concept-shapes-features.bib

toc:
  - name: Introduction
  - name: One matrix, two readings
  - name: A table can draw a map
  - name: Symmetry turns a table into waves
  - name: From word counts to the table
  - name: A globe from word counts
  - name: When the table is off, so is the shape
  - name: What a random direction sees
  - name: Sharp tuning has a price
  - name: PCA, neurons and dictionaries read the same table
  - name: How typical are these examples?
  - name: Limitations
  - name: Conclusion

_styles: >
  .caption { text-align: left; }
  details.foldout {
    border: 1px solid rgba(128, 128, 128, 0.35);
    border-radius: 8px;
    padding: 0.7rem 1rem;
    margin: 1.4rem 0;
  }
  details.foldout summary { cursor: pointer; }
  details.foldout[open] summary { margin-bottom: 0.8rem; }
  table.mini { margin: 0.6rem 0 1rem 0; font-size: 0.95rem; border-collapse: collapse; }
  table.mini th, table.mini td { padding: 0.25rem 0.9rem 0.25rem 0; text-align: right; }
  table.mini th:first-child, table.mini td:first-child { text-align: left; }
  table.mini thead th { border-bottom: 1px solid rgba(128, 128, 128, 0.5); }
---

## Introduction

A central goal of interpretability is to describe how a language model represents the concepts it has learned. Two kinds of description have become standard, and they are usually pursued separately.

The first is geometric. One takes a family of related concepts, for example the months of the year, calendar years or countries, records the activation that the model assigns to each member, and examines how these activations are arranged relative to one another. Such families are often organised along low-dimensional structures that mirror the relations between the concepts, such as cyclic order, temporal order or geographic proximity <d-cite key="engels2024,gurnee2023"></d-cite>. A recent theoretical account by Karkada et al. traces these structures to the co-occurrence statistics of the training text <d-cite key="karkada2026"></d-cite>.

The second is based on features. Here the unit of analysis is a single direction in activation space, such as the input weights of a neuron, a linear probe or a latent of a sparse autoencoder. A feature is commonly characterised by its tuning curve, a term borrowed from neuroscience: the average response of the feature to each member of a family, plotted across the family. A feature is said to be tuned to a concept when its response is concentrated on that concept and its neighbours, for instance on the summer months or on a single hour of the day. Sparse autoencoders in particular have been reported to produce many narrowly tuned latents that together cover a family <d-cite key="bhalla2026,gurnee2026,michaud2025"></d-cite>.

The two descriptions refer to the same activations (Figure 1), yet they are rarely related to each other. This leaves open several questions that bear on how feature-level findings should be read. Given the geometric arrangement of a family, what tuning should one expect from an arbitrary direction, before any claim is made about a specific neuron or latent? When is a narrowly tuned feature informative, and when is it a consequence of the arrangement itself?

The theory of concept geometry does not address these questions, because it concerns the arrangement of points and not the behaviour of directions. Feature studies, in turn, are seldom accompanied by a reference level against which tuning can be judged. Since features are increasingly used to monitor and steer models, such a reference level is of practical interest.

<div class="l-page">
{% include figure.liquid path="assets/img/2027-04-30-concept-shapes-features/three_pictures.png" class="img-fluid" zoomable=true alt="Three panels: the twelve months as a ring of points, the response of one neuron across the months, and the response of one dictionary latent across the months." %}
</div>
<div class="caption">
  <b>Figure 1.</b> <b>The same twelve months, described as geometry and as features.</b> (a) Geometry: the months as points, drawn with the top two principal components of their mean representations in Gemma 3 4B, block 1 of 34. Colour runs through the year. (b) A feature: the mean response of one MLP neuron to each month. (c) Another feature: the mean response of one latent of a sparse dictionary trained on the same activations. The neuron and the latent are the first ones our pipeline exported, not hand-picked.
</div>

We address these questions through a single object: the table of pairwise similarities between the members of a family, which we refer to as its kernel. The first half of the article reviews why this table determines the geometric arrangement of the family and how, following Karkada et al., it can be estimated from word co-occurrence counts without reference to a model. We reproduce this account on several families and models, and we report the cases in which it does not hold. The second half derives two consequences for features. First, the tuning curve of a randomly chosen direction is a random draw whose covariance is the kernel, which provides a reference level for tuning. Second, the kernel assigns a cost to every tuning curve, which we call its price, and this cost is high for narrowly tuned features.

The origin of concept geometry in co-occurrence statistics is due to Karkada et al. That sparse autoencoders tile such structures, and that features and geometry are complementary views of one structure, has been documented in the work cited above. The two consequences for features follow from elementary linear algebra and have a precedent in theoretical neuroscience <d-cite key="bordelon2022"></d-cite>. To our knowledge, they have not been stated for features of language models. All analyses concern mean activations, and a geometric arrangement does not by itself reveal the computation that a model performs. We return to both limitations at the end.

## One matrix, two readings

The analysis rests on a single matrix, which we define first.

Pick a family of $$N$$ items, such as the twelve months. Put each item into a number of sentences, run the model, and average the hidden state at the item over the sentences.<d-footnote>We use 20 sentence templates per item and take the hidden state at the last token of the item.</d-footnote> Then subtract the mean over the family. The result is one vector $$z_i$$ per item, in the $$D$$ dimensions of the activation space. Stack these vectors as the rows of a matrix $$Z$$ with $$N$$ rows and $$D$$ columns.

This matrix can be read in two ways. Read by rows, it gives geometry. Each row is a point, and the arrangement of the $$N$$ points is the shape of the family. Since $$D$$ is in the thousands, we look at the shape through PCA.

Read along a direction, it gives a feature. A feature is a direction $$w$$ in activation space. Its response to item $$i$$ is the projection $$z_i \cdot w$$, and the list of its responses to all items, $$u = Zw$$, is its tuning curve. The input of a neuron is such a direction. So is a linear probe, and so is the encoder of a sparse autoencoder latent. Neurons and latents then pass the response through a threshold.

Both readings depend on the same $$N \times N$$ table of inner products between items,

$$
G = Z Z^\top, \qquad G_{ij} = z_i \cdot z_j .
$$

Entry $$(i, j)$$ says how similar items $$i$$ and $$j$$ look to the model. We call $$G$$ the kernel of the family, a name borrowed from kernel methods. Its eigenvectors and eigenvalues will do most of the work:

$$
G = V \Lambda V^\top .
$$

Each column $$v_k$$ of $$V$$ is a pattern across the items, which we call a mode. Its eigenvalue $$\lambda_k$$ says how much of the family's variance the mode carries. A table therefore comes with a list of modes, ordered from strong to weak, and this ordering is central to what follows.

The two readings are more closely related than they look. PCA gives every item a coordinate along each principal direction. Collect the coordinates of all items along principal direction $$k$$, and you get the vector $$\sqrt{\lambda_k} \, v_k$$. But a list with one number per item, taken along one direction, is exactly a tuning curve. The coordinates of the points along a principal direction and the tuning curve of that direction are the same numbers.

So a ring of twelve points is the same thing as two features with sinusoidal tuning, a cosine and a sine across the year. Every other feature is a mixture: any tuning curve can be written as $$u = \sum_k a_k v_k$$, with some amount $$a_k$$ of each mode. Geometry and features are two readings of one matrix, and the table sits behind both.

The following sections first ask where the table comes from, and then what it implies for features that are not principal components.

## A table can draw a map

Give someone a table of driving distances between cities and they can redraw the map without ever having seen it. The recipe is classical multidimensional scaling <d-cite key="torgerson1952"></d-cite>: center the table, take its leading eigenvectors, scale them, and use them as coordinates. The top row of Figure 2 does this for twelve European countries.

The table $$G$$ of a family holds similarities, not distances, but the recipe is the same. Scale each mode by the square root of its eigenvalue,

$$
X = V \Lambda^{1/2},
$$

and the rows of $$X$$ are coordinates that reproduce every entry of the table. Keeping the first two columns is exactly PCA of the family.

In other words, the table alone determines the picture. If we can explain the table, we have explained the shape. We do that in two steps: first why a certain kind of table gives a ring, then why text produces that kind of table.

## Symmetry turns a table into waves

Why would the picture be a ring? Suppose the similarity of two months depends only on how far apart they are in the year. January is to February as June is to July. Then every month sees the same neighbourhood, like every bead on a necklace. A table with this property is called circulant, and circulant tables have a remarkable feature. Their modes are always sines and cosines, whatever the details of the similarity.

The reason fits in three lines. Let $$S$$ be the operation that moves every month one step forward in the year. The symmetry says that shifting both months of a pair leaves their similarity unchanged, so $$S G S^\top = G$$. Two matrices that commute in this way share their eigenvectors. And the eigenvectors of a shift on a loop are the waves $$e^{2 \pi i m j / N}$$, whose real and imaginary parts are a cosine and a sine with $$m$$ cycles per year.

So the symmetry alone picks the modes, and the details of the similarity only decide how strong each mode is. The slowest pair, a cosine and a sine that complete one cycle per year, usually carries the most variance. Plotting a cosine against a sine gives a circle, which is the ring observed in the data.

How strong is each mode? If $$k(d)$$ is the similarity at distance $$d$$ and there are $$N$$ items, the mode with $$m$$ cycles has eigenvalue

$$
\lambda_m = \sum_{d=0}^{N-1} k(d) \cos\!\left( \frac{2 \pi m d}{N} \right).
$$

In words, the spectrum of the table is the Fourier transform of its similarity profile. A profile that falls off slowly gives a spectrum that drops fast, so a few slow waves dominate. A profile that falls off quickly gives a flat spectrum with plenty of fast waves.

One profile will come up again. If similarity decays exponentially with distance, $$k(d) = e^{-d/\sigma}$$, the eigenvalues are approximately

$$
\lambda_m \approx \frac{2 \sigma}{1 + \sigma^2 \omega_m^2}, \qquad \omega_m = \frac{2 \pi m}{N},
$$

which for fast waves falls as $$1/m^2$$.<d-footnote>This is the continuous approximation, which is accurate when the similarity extends over several items.</d-footnote> Karkada et al. find that this profile fits months and years well <d-cite key="karkada2026"></d-cite>. We will need the spectrum again later, when it decides what a sharp feature costs.

Other symmetries give other shapes (Figure 2, bottom row). Items on a line with two ends, such as years, do not wrap around. Their modes are waves that do not close, and the top two draw an arch. This is the horseshoe familiar from multidimensional scaling <d-cite key="diaconis2008"></d-cite>. Places on Earth, with similarity falling with distance over the globe, give a sphere. Karkada et al. derive these cases <d-cite key="karkada2026"></d-cite>. A related line of work studies how correlations in data shape the geometry of features in superposition <d-cite key="prieto2026"></d-cite>.

<div class="l-page">
{% include figure.liquid path="assets/img/2027-04-30-concept-shapes-features/table_to_shape.png" class="img-fluid" zoomable=true alt="A table of distances between European countries next to the map recovered from it, and a toy co-occurrence table of the months next to the ring recovered from it." %}
{% include figure.liquid path="assets/img/2027-04-30-concept-shapes-features/shapes_from_tables.png" class="img-fluid" zoomable=true alt="Four shapes recovered from four toy tables: a circle, an arch, a circle with one item pulled inward, and a rippled curve." %}
</div>
<div class="caption">
  <b>Figure 2.</b> <b>A table of pairwise similarities is enough to draw the shape.</b> Top row: classical scaling turns a table of distances between twelve European countries into their map. The same step turns a toy table of the months, with similarity decaying with distance in the year, into a ring. Bottom row: what tables with different structure give. A loop gives a circle. A string with two ends gives an arch. Weakening one item (May, to 55%) pulls it to 0.80 of the radius while the ring stays round; the grey outline is the unedited circle. Higher modes add ripples.
</div>

## From word counts to the table

So far the table came from a model. The striking part of the account by Karkada et al. is that it does not have to <d-cite key="karkada2026"></d-cite>. They show how a word embedding follows from co-occurrence counts, that is, from how often pairs of words appear near each other in text. The table of a family can then be computed from a corpus in closed form, with no model in the loop.

Their starting point is one assumption about text. Write $$P_i$$ for how often word $$i$$ occurs and $$P_{ij}$$ for how often words $$i$$ and $$j$$ occur near each other. If the two words had nothing to do with each other, we would have $$P_{ij} = P_i P_j$$. The assumption is that, within a family, the excess over this baseline depends only on the distance $$d_{ij}$$ between the two items along the latent variable, such as the number of months between them:

$$
P_{ij} = P_i \, P_j \, C(d_{ij}).
$$

Word embeddings are built from exactly this kind of ratio between observed and expected co-occurrence. So the table of the family inherits the symmetry of $$C$$, and the argument of the previous section applies.

Why would counts have the symmetry of a necklace? Because of how people write. March tends to show up near April, a little less often near May, and rarely near September. The same holds one month later, and the month after that. The symmetry of the calendar leaks into the statistics of text, and from there into any model trained to predict text.

To see this at work, we computed the table from all of English Wikipedia.<d-footnote>6.4 million articles and 2.6 billion tokens. We count pairs of words that occur within 16 tokens of each other.</d-footnote> Figure 3 puts it next to three language models. From counts alone, the months form a ring. The same ring, with the months in the same order, appears in Gemma 2 2B, the model studied by Karkada et al., in a model ten times smaller, and in a model from another family. Years behave the same way. From counts alone, the years 1700 to 2020 fall on an arch, and a linear readout of the year from the leading components reaches an R² of 0.99 on held-out years.

None of this is automatic. Weekdays form a ring in the language models but not in our table, and colours or emotions have no such shape anywhere. We come back to these cases below, and the interactive figure lets you check them yourself.

<div class="l-page">
{% include figure.liquid path="assets/img/2027-04-30-concept-shapes-features/shapes_counts_and_models.png" class="img-fluid" zoomable=true alt="Eight panels in two rows. Top row: the twelve months as a ring, from word counts and in three language models. Bottom row: the years 1700 to 2020 as an arch, from word counts and in the same three models." %}
</div>
<div class="caption">
  <b>Figure 3.</b> <b>The shapes that word counts predict are the shapes the models have.</b> Top row: the twelve months. The top three principal components are turned rigidly to a common view, without stretching, and the first two are drawn. The grey line joins the months in calendar order. May (open marker) is set apart in the table from word counts, for a reason explained below. Bottom row: the years 1700 to 2020 along the top two principal components, with colour for the year. R² is that of a linear readout of position on held-out items. Each language model is shown at the layer where the shape is cleanest, chosen on separate sentences.
</div>

<div class="l-page">
  <iframe src="{{ 'assets/html/2027-04-30-concept-shapes-features/atlas_explorer.html' | relative_url }}" frameborder="0" height="840px" width="100%" loading="lazy" title="Interactive explorer of the shapes of 22 word sets in 11 models and the table from word counts"></iframe>
</div>
<div class="caption">
  <b>Interactive figure 1.</b> <b>Every family in every model.</b> Choose one of 22 sets of words and one of 12 sources, then drag to rotate the top three components. The line above the plot gives a verdict, the readout R², the share of the table explained by distance alone, and the shape we predicted in advance. Try the weekdays in a language model, and then in the corpus table.
</div>

## A globe from word counts

Countries make the point most vividly. If two countries are mentioned together more often when they are close to each other, the table should draw a globe.

A fair test needs some care. With enough components, a linear map can put 74 points almost anywhere, so a nice-looking map proves little. We therefore never let a country help to place itself. For each country, we fit a linear map from the top six components to a point on the sphere using the other 73 countries. Then we ask where that map puts the one country it has not seen.

Figure 4 shows the result. From word counts alone, the median error is 16 degrees of arc. That is about 1,790 km, roughly the distance from Madrid to Berlin. If we shuffle which country sits where and repeat the procedure, the error is 54 to 55 degrees. This accuracy is far from that of an atlas, but it places most countries on the correct continent, and it does so without a neural network. The best language model we looked at, Gemma 3 1B, reaches the same accuracy, and the others range up to 23 degrees.

That place names carry geography in their co-occurrence statistics has been known for some time <d-cite key="louwerse2009"></d-cite>, and linear readouts of latitude and longitude from language models are well established <d-cite key="gurnee2023"></d-cite>. The point here is the side-by-side view. The map inside the model is about as good as the map inside the counts.

{% include figure.liquid path="assets/img/2027-04-30-concept-shapes-features/globe_placed.png" class="img-fluid" zoomable=true alt="Two world maps with land outlines. Dark dots mark true country locations and coloured dots mark predicted locations, joined by lines." %}
<div class="caption">
  <b>Figure 4.</b> <b>A map that has never seen a country still puts it near the right place.</b> Dark dots are the true locations of 74 countries. Coloured dots show where a linear map from the top six components puts each country when it is fitted on the other 73 only. Lines join the two, and colour marks the continent. Top: the table computed from Wikipedia word counts. Bottom: Gemma 3 1B. After shuffling which country sits where, the same procedure gives a median error of 54 to 55 degrees. Land outlines are from Natural Earth.
</div>

<div class="l-page">
  <iframe src="{{ 'assets/html/2027-04-30-concept-shapes-features/globe.html' | relative_url }}" frameborder="0" height="840px" width="100%" loading="lazy" title="Interactive globe with true and predicted country locations for 11 models and the table from word counts"></iframe>
</div>
<div class="caption">
  <b>Interactive figure 2.</b> <b>The same test on a globe, for all twelve sources.</b> Choose a model or the corpus table and drag to rotate. Dark points are true locations. Coloured points are where each country is placed by a map that was fitted without it. Each arc joins a country to its placed position. The two boxes switch the arcs and the country names on and off.
</div>

## When the table is off, so is the shape

If the table draws the shape, a flaw in the table should show up as a flaw in the shape. It does, and one case is easy to understand.

In the table computed from Wikipedia, eleven months form a ring and one does not. May sits 2.7 times farther from the centre of the family than the median month. The reason is that "may" is also a verb. The word occurs 1,052 times per million tokens, against 490 to 623 for the other months, so its row in the table mixes the statistics of two words. Karkada et al. noticed the same thing and leave May out when they compute their basis <d-cite key="karkada2026"></d-cite>.

What should such a flaw look like? One might expect the circle to be squashed into an ellipse. It is not. In the toy table of Figure 2, weakening the row and column of one item pulls that item toward the centre and leaves the other eleven where they were. We call this a dent. Inside language models, context usually tells the month from the verb, and the dent mostly heals. May is still the month farthest from the centre in most of the models we looked at, but in only three by a wide margin.

A flaw that coincides with a quirk of word frequency is still only a correlation. So we also made a dent on purpose. We took the word "river" in Wikipedia and relabelled 10, 20 or 40% of its occurrences as "July", so that July inherits part of the contexts of river. The closed-form table predicts that July should move outward by 0.55, 1.19 and 1.97 ring radii. We then retrained skip-gram word embeddings on the edited text. July moved by 1.21, 1.92 and 2.41 radii (Figure 5). When the same number of edits was spread evenly over all twelve months, which preserves the symmetry, nothing moved beyond the variation between random seeds.

The direction and the ordering match the prediction. The size does not. Skip-gram moves farther than the closed form says at every dose, and we do not know why.

<div class="l-page">
{% include figure.liquid path="assets/img/2027-04-30-concept-shapes-features/dents_dose.png" class="img-fluid" zoomable=true alt="A line plot of displacement against the share of relabelled words, and two scatter plots of the months before and after the edit." %}
</div>
<div class="caption">
  <b>Figure 5.</b> <b>Editing the text moves one month as predicted, and an edit that keeps the symmetry does not.</b> Left: how far July moves, in units of the ring radius, against the share of occurrences of the word river that were relabelled as July. Solid orange: prediction of the closed-form table. Dashed orange: skip-gram embeddings retrained on the edited text, with one thin line per random seed. Grey: the control, in which the same edit is spread over all twelve months. Middle and right: the months in skip-gram before the edit and after relabelling 40%.
</div>

This completes the first half of the argument. A table of similarities draws the shape, symmetry in the table makes the shape a ring, an arch or a globe, and for many families the table can be computed from word counts. All of this came from reading the matrix $$Z$$ by rows. We now read it along directions.

## What a random direction sees

Recall that a feature is a direction $$w$$, that its tuning curve is $$u = Zw$$, and that the tuning curves of the principal directions are the modes of the table. A neuron reported to respond most strongly to March is described by such a curve. What does the table say about the tuning curves of all the other directions?

Consider a direction chosen at random, as if a microphone were pointed into the model without being aimed. One might expect its tuning curve to be unstructured noise. This is not the case. Draw $$w$$ from an isotropic Gaussian in the $$D$$ dimensions of the activation space. The tuning curve $$u = Zw$$ is a linear function of a Gaussian, so it is Gaussian too, and its covariance is $$Z \, \mathbb{E}[w w^\top] \, Z^\top$$:

$$
w \sim \mathcal{N}(0, I/D) \quad \Longrightarrow \quad u = Zw \sim \mathcal{N}(0, G/D).
$$

A random direction returns a random draw from the table. In the language of statistics, its tuning curve is a sample from a Gaussian process whose kernel is the table.

What does such a draw look like? If the table says that neighbouring months are similar, the random tuning curve is smooth across neighbouring months. If the table is dominated by one cycle per year, the random curve looks like a seasonal preference. In terms of modes, the amounts $$a_k$$ of a random tuning curve are independent, with $$\mathbb{E}[a_k^2] = \lambda_k / D$$. A random tuning curve puts power into each mode in proportion to its eigenvalue (Figure 6, top left).

This has a practical consequence. When the table is smooth, a smooth tuning curve with a clear preferred month is what a random direction produces. To claim that a neuron or a latent is tuned in a way that means something, one has to show that it differs from random directions read through the same table.

## Sharp tuning has a price

The table also says which tuning curves are hard to get. Many directions give the same tuning curve, because adding anything orthogonal to the family changes nothing. Among them, the shortest has squared length

$$
\min_{w \,:\, Zw = u} \lVert w \rVert^2 = u^\top G^{+} u = \sum_k \frac{a_k^2}{\lambda_k},
$$

where $$a_k$$ is the amount of mode $$k$$ in the tuning curve and $$G^{+}$$ is the pseudo-inverse of the table. The shortest direction is $$w = Z^\top G^{+} u$$, and its squared length is the expression above.<d-footnote>Readers who know kernel methods will recognize this as the squared norm of the tuning curve in the function space that the kernel defines.</d-footnote> A long weight vector is a real cost. It means the feature has to amplify a faint signal, and it amplifies everything else in the activations along with it.

To compare tuning curves of different size, we divide by the variance of the curve and measure in units of the strongest mode. We call the result the price:

$$
p(u) = \lambda_1 \, \frac{u^\top G^{+} u}{\lVert u \rVert^2} = \frac{\sum_k a_k^2 \, (\lambda_1 / \lambda_k)}{\sum_k a_k^2} .
$$

The price is a weighted average of $$\lambda_1 / \lambda_k$$, with weights given by how much of each mode the curve contains. A pure mode $$k$$ costs $$\lambda_1 / \lambda_k$$, so the first principal component costs exactly 1. Slow waves are strong in the table and cheap. Fast waves are weak and expensive. A feature that responds to one month and stays silent for its neighbours needs fast waves. So sharp tuning is expensive.

A toy case makes this concrete. For the toy table of Figure 2, where similarity decays exponentially with distance, the inverse of the table has entries only on the diagonal and next to it. The cost then becomes, to a good approximation,

$$
u^\top G^{+} u \approx 0.245 \sum_i u_i^2 \; + \; 0.960 \sum_i (u_i - u_{i+1})^2 .
$$

There is a small fee for the size of the response, and a fee about four times larger for every step between neighbours. This is the discrete version of a penalty on the slope of the tuning curve. A box that covers one month costs 2.6 times as much as a box that covers half the year (Figure 6, top right).

How steep the fee is depends on the spectrum, and the spectrum depends on the similarity profile, as the Fourier formula above said. Figure 6 (bottom) shows spectra measured in four language models. For the hours of the day, the eigenvalues fall roughly as one over the square of the mode number, which is what the exponential profile predicts. There, halving the width of a detector roughly quadruples its price. For months, years and integers the spectra are flatter. There, sharp tuning is cheap, and random directions look jagged too.

A random direction has a price as well. From the previous section, its expected cost is $$\mathbb{E}[u^\top G^{+} u] = r / D$$, where $$r$$ is the number of modes, and its expected variance is $$\mathbb{E}[\lVert u \rVert^2] = \sum_k \lambda_k / D$$. The ratio, in units of the strongest mode, is

$$
p_{\text{random}} = \frac{r \, \lambda_1}{\sum_k \lambda_k} .
$$

Random directions are not cheap. They spread their weight over every mode, including the faint ones. This number is the natural reference point for the price of any feature of the family.

<div class="l-page">
{% include figure.liquid path="assets/img/2027-04-30-concept-shapes-features/random_microphone.png" class="img-fluid" zoomable=true alt="Three panels on a toy table: a bar chart comparing eigenvalues with the power of random readouts, six random tuning curves across the months, and price against detector width." %}
{% include figure.liquid path="assets/img/2027-04-30-concept-shapes-features/spectra.png" class="img-fluid" zoomable=true alt="Four log-log plots of eigenvalue against mode number, one per family, with four models each and a dashed reference line of slope minus two." %}
</div>
<div class="caption">
  <b>Figure 6.</b> <b>A random direction returns a draw from the table, and the spectrum of the table sets the price of sharp tuning.</b> Top row, for a toy table of twelve months. Left: the power spectrum of random readouts equals the eigenvalues of the table. Middle: six random readouts across the months. Right: a detector costs more as it narrows, for four widths of the similarity profile. Bottom row: eigenvalues of the tables of four families in four language models, with the strongest mode set to 1. The dashed line has slope -2. Hours follow it. Months, years and integers are mostly flatter. Qwen3 stands for Qwen3 8B.
</div>

## PCA, neurons and dictionaries read the same table

We can now return to the three views of Figure 1. They are three common rules for choosing directions. The list is not exhaustive, and a linear probe or any other method that picks directions can be read in the same way. We will call such a rule a lens. Each lens has a preference, and the table decides what that preference turns into.

PCA looks for the directions with the most variance. Those are the modes of the table, so PCA shows waves, and for a ring the first two waves draw the circle. These are the cheapest tuning curves there are.

A neuron reads one direction and passes the result through a nonlinearity that cuts off the negative part. A wave, or a random draw from the table, with its lower half removed is a bump.

A sparse dictionary is trained to explain each activation with as few active latents as possible. On a ring, the way to do that is to cut the ring into tiles, with one latent per stretch. The more latents the dictionary has, the narrower the tiles, and by the previous section, narrower tiles cost more.

Figure 7 shows all of this in one real case: the 24 hours of the day in Llama 3.1 8B, at block 7 of 32. The table is banded, because nearby hours are similar. The principal components are waves. The first costs 1 and the weakest reliable one costs 250. Random directions give broad, irregular curves with a median price of 8.95. The formula above says 7.9 for random directions, and that is what we measure when we pool over them. Neurons after their nonlinearity show one or two broad bumps, at a median price of 6.91, close to what a random direction pays. Latents of a sparse dictionary with 96 latents are tiles one hour wide, at a median price of 50.6.

So the ring, the bump and the tile do not contradict each other. They are one table seen through different rules for choosing directions. And the tile is the expensive one. A single-hour latent costs about six times as much as a random direction.

Figure 8 shows the trade-off directly. As a dictionary gets wider, its latents become more local and their price rises. Tiles on concept manifolds are well documented <d-cite key="bhalla2026,gurnee2026,michaud2025"></d-cite>. The table explains why they get narrower only at a cost, and it puts a number on that cost.

<div class="l-page">
{% include figure.liquid path="assets/img/2027-04-30-concept-shapes-features/three_lenses_hours.png" class="img-fluid" zoomable=true alt="Seven panels for the hours of the day in Llama 3.1 8B: the similarity table, its spectrum, price against locality, and example tuning curves of principal components, random directions, neurons and dictionary latents." %}
</div>
<div class="caption">
  <b>Figure 7.</b> <b>One table, four ways of choosing directions, four prices.</b> The 24 hours of the day in Llama 3.1 8B, block 7 of 32. Top row: the table, its spectrum, and price against locality for every unit. Locality is 0 for a wave and 1 for a response to a single item. Large markers are medians, and the dashed line is the formula for the price of a random direction. Bottom row: six example tuning curves from each lens. Principal components are waves. Random directions and neurons are broad and irregular. Latents of the 96-wide dictionary are single-hour tiles. Price is per unit of variance, in units of the strongest mode.
</div>

<div class="l-page">
{% include figure.liquid path="assets/img/2027-04-30-concept-shapes-features/width_sweep.png" class="img-fluid" zoomable=true alt="Three line plots against dictionary width: median price, median locality and share of single-field latents, for four families in four models." %}
</div>
<div class="caption">
  <b>Figure 8.</b> <b>Wider dictionaries cut narrower tiles, and narrower tiles cost more.</b> Median price of a latent (left), median locality (middle) and share of latents with a single field (right) against the number of latents in the dictionary, for four families of words in four language models. The months, with only twelve items, are the one family where the price stays flat.
</div>

Are the neurons and latents of a real model more than chance, once chance is defined this way? In short, the inputs of neurons mostly are not. Neurons after their nonlinearity and dictionary latents are, each in a specific way. The details are in the fold-out below.

<details class="foldout">
<summary>Details: each kind of unit against its chance level</summary>
<p>We applied the chance level to each lens in four models (Gemma 3 4B, Gemma 3 27B, Llama 3.1 8B and Qwen3 8B) and four families (months, hours, years and integers). Figure 9 has every number.</p>
<p>The input of a neuron is a plain linear readout, so it can be compared directly with random directions. Among neurons that respond reliably to a family, the share that is purer or more local than 99% of random directions stays close to the 1% expected by chance. In 14 of 16 combinations of model and family, neuron inputs cannot be told apart from random directions.</p>
<p>For neurons after the nonlinearity, the fair comparison is a random direction passed through a threshold that gives it the same locality. On hours, years and integers, neurons cost 1.3 to 2.5 times as much as this comparison in 11 of 12 cases, and 8.4 times as much in the last. Training adds structure that a threshold on the table does not produce. This concerns mean tuning over one family at a time, and it does not say that neurons are random.</p>
<p>Dictionary latents, compared in the same way, have a single field more often than thresholded random directions in 12 of 12 cases. For the hours in Llama, all latents have one field, against 72% of the thresholded random directions. Their price is close to that of the comparison, with a ratio between 0.92 and 1.33 in 11 of 12 cases. The sparsity objective cleans tiles into single fields, while the cost of a tile of a given width is set by the table.</p>
<p>Our dictionaries are small and trained on one family at a time. As a check, we repeated the comparison with a public dictionary for Gemma 3 4B: 16k latents on the residual stream at layer 16, from Gemma Scope 2, the successor of Gemma Scope <d-cite key="lieberum2024"></d-cite>. The table lists the latents that respond reliably to each family, with the thresholded comparison in brackets.</p>
<table class="mini">
  <thead><tr><th>Family</th><th>Latents</th><th>Single field (comparison)</th><th>Median price (comparison)</th></tr></thead>
  <tbody>
    <tr><td>Months</td><td>52</td><td>85% (96%)</td><td>80.6 (70.3)</td></tr>
    <tr><td>Hours</td><td>36</td><td>75% (59%)</td><td>88.4 (68.0)</td></tr>
    <tr><td>Years</td><td>206</td><td>44% (19%)</td><td>1,078 (1,864)</td></tr>
    <tr><td>Integers</td><td>112</td><td>53% (28%)</td><td>510 (605)</td></tr>
  </tbody>
</table>
<p>For hours, years and integers, the public latents have a single field more often than the comparison, as our own dictionaries do. Their price is above the comparison for months and hours and below it for years and integers. We do not read a pattern into two against two, and this check covers one model.</p>
<p>Finally, the tables of years and integers have peaks at periods 10, 5 and 2, in line with reports of periodic number features <d-cite key="fu2026,feucht2026"></d-cite>, and periodic units sit on those peaks in 7 of 8 cases. One caution applies. A year is split into several tokens, the last token is a group of trailing digits, and a period of 10 can come from the tokenizer alone.</p>
<div class="l-page">
{% include figure.liquid path="assets/img/2027-04-30-concept-shapes-features/lens_vs_null.png" class="img-fluid" zoomable=true alt="A table with one row per model and family and six columns of statistics, with cells coloured green where a statistic differs from chance." %}
</div>
<div class="caption">
  <b>Figure 9.</b> <b>Each lens against its own chance level.</b> One row per model and family. Columns 1 and 2: share of neuron inputs that are purer, or more local, than 99% of random directions (chance is 0.01). Column 3: price of neurons after the nonlinearity relative to thresholded random directions of equal locality. Columns 4 and 5: rank correlation of price with dictionary width, and price of dictionary latents relative to their thresholded comparison. Column 6: share of periodic units on spectral peaks of the table. Green cells differ from chance.
</div>
</details>

## How typical are these examples?

The examples above were chosen because they show each idea clearly, so it is fair to ask what was left out.

For the shapes, we looked at 19 families of words in nine decoder models, from 270M to 27B parameters, and in two embedding models. Before running anything, we wrote down the shape we expected for each family and marked the ones we were unsure about. A family counts as having its shape if distance explains more of its table than it does under shuffled labels, and if a linear readout recovers the position of held-out items. Two sets of control words, fruits and random words of matched frequency, should show nothing.

Ten families show the predicted shape in nearly every model: months, weekdays, hours, years, integers, number words, US presidents in order of office, US states, countries and the letters of the alphabet. The control sets show a shape in no model. Nine families do not show their shape in many or all models, among them colours, emotions, chemical elements and zodiac signs. Model size matters little: the smallest model, with 270M parameters, already has the shapes. Every one of these cases can be inspected in the first interactive figure.

The table from word counts agrees with the models for years, integers, countries, US states, presidents and months. It does not draw the ring of weekdays or the line of letters, which the models have. For these two families, co-occurrence within 16 tokens of Wikipedia is not the explanation, or not all of it.

For features, the situation is simpler. The chance level and the price formula are identities, and they held in all 16 combinations of four models and four families where we checked them. Tiles got costlier as dictionaries widened in all 12 combinations with enough items to tell. Months, with twelve items, are too small a family for that test.

None of these shapes is a new observation <d-cite key="engels2024,gurnee2023,desai2026,arora2026"></d-cite>. The contribution here is a prediction from text alone, a chance level and a control for each case, and a record of the cases that fail.

## Limitations

All results use activations averaged over sentence templates, at the last token of the word. Nothing here describes single sentences, other token positions or the spread across contexts. Our table comes from one corpus, English Wikipedia, with one window size, while the models were trained on far more text and on other kinds of text. This may be why the weekdays are missing from our table. The sparse dictionaries in the main figures are also small. They have at most 512 latents and are trained on one family at a time, and the check with a public dictionary covers one model.

A shape is not a use, and it is not an algorithm. For weekdays in Llama 3.1 8B, Gupta et al. find that the arcs between days are not populated: time of day, uncertainty and natural text do not place activations between the days <d-cite key="gupta2026"></d-cite>. They present this as evidence, not proof, and for weekdays only. Feucht et al. report that Llama handles cyclic concepts with base-10 addition <d-cite key="feucht2026"></d-cite>, and a ring in the means is compatible with more than one way of computing on it. Our statements are about what is cheap to read from mean representations. They are not about what the model reads.

We also looked at a narrow set of symmetries: rings, lines, a plane and a sphere. A necklace gives sines and cosines, and other symmetry groups give other bases <d-cite key="storan2026"></d-cite>. A similar contrast between waves and localized bumps under a nonnegativity constraint is known from models of grid cells <d-cite key="dordek2016,sorscher2023"></d-cite>, where it is still debated <d-cite key="dorrell2026,schaeffer2023"></d-cite>.

## Conclusion

Geometry and features are two readings of one matrix. The coordinates of the points along a principal direction are the tuning curve of that direction, so a ring of points, a neuron with a bump and a dictionary latent with a tile can all be readings of the same table of similarities. For years, countries and months, that table can be computed from word counts, and it draws the shape that the models have. For weekdays and letters it does not, and we do not know which statistic of text does.

For the study of features, this view suggests several practices. Chance has structure, because a random direction returns a draw from the table. So before calling a unit tuned, compare it with random directions, and compare sparse units with thresholded random directions. Look at the spectrum of the family first. A steep spectrum makes sharp tuning expensive, and a flat one makes it cheap for trained features and random directions alike. Report the price of a feature next to its tuning curve, since the price says how much of the model's signal the feature has to amplify. And read a shape as a statement about what a linear readout could get cheaply, not about what the model computes.

All results come from four scripts with fixed seeds. Units and layers are selected on one half of the sentence templates and measured on the other half. We will release the code, the tables and the tuning curves with the camera-ready version.
