---
layout: distill
title: "Every Fix Opened a New Leak: Six Years of Concept Bottleneck Models"
description: "Concept bottleneck models promise predictions that pass through concepts a person can read and correct. We follow bird examples and one restaurant review through six years of CBM papers, with small experiments of our own. A score can carry more than its name suggests, and correcting the food in a review can change what the model thinks of the waiter."
date: 2027-04-30
future: true
htmlwidgets: true

authors:
  - name: Anonymous

# authors:   # camera-ready only
#   - name: ...
#     url: ...
#     affiliations:
#       name: ...

bibliography: 2027-04-30-cbm-evolution-walkthrough.bib

related_posts: false

toc:
  - name: "Why Concept Bottlenecks?"
  - name: "Preliminaries: What Is a Concept Bottleneck Model and How Is It Represented?"
  - name: Interactive Timeline
  - name: "Era 0: Before the Bottleneck"
  - name: "Era 1: The Classic Bottleneck (2020)"
  - name: "Era 2: The Leakage Awakening (2021–2022)"
  - name: "Era 3: Concept Embeddings and Intervention-Aware Training (2022–2023)"
  - name: "Era 4: Escaping the Annotation Wall (2023–2024)"
  - name: "Era 5: Grounding, Sparsity and Discovered Concepts (2024–2025)"
  - name: "Era 6: Uncertainty, Correlation and Energy (2023–2026)"
  - name: "Era 7: Causality, Counterfactuals, Prototypes, Hierarchies and Deferral (2025–2026)"
  - name: "The 2025–2026 Reckoning: Was There Ever a Bottleneck?"
  - name: Interactive Bird Walkthrough
  - name: Three Things to Check When Reading CBM Numbers
  - name: "Beyond Birds: Other Modalities"
  - name: "A Map of CBMs: Five Questions"
  - name: Further Discussion
---

## Why Concept Bottlenecks?
Winkler et al. tested what happened to a melanoma classifier when they added a purple surgical mark beside a lesion. They compared images of the same lesions without the mark, with the mark, and after cropping. Adding the mark raised melanoma scores and led to more false positives on benign lesions <d-cite key="winkler2019assoc"></d-cite>. The lesion itself was the same. Why had the model’s answer changed?
{% include figure.liquid path="assets/img/2027-04-30-cbm-evolution-walkthrough/why_skin_marking.png" class="img-fluid d-block mx-auto" max-width="70%" alt="A cartoon mole shown twice: without pen marks it is labelled benign, with purple surgical-pen marks added it is labelled melanoma." %}
<div class="caption">Illustration made with an AI image tool, after the experiment of Winkler et al. (2019) <d-cite key="winkler2019assoc"></d-cite>.</div>

<details>
  <summary><b>Click to see more examples</b></summary>
Similarly, to decide whether to approve a loan, a bank collects from the applicant her income, employment history, address and record of past repayments. Those same records get fed into machine learning models trained to flag who's likely to default. On deployment, you submit an applicant's file, and the model predicts a 'likely to default' verdict. So why was the application rejected? Nobody actually knows and that's a problem. The applicant cannot find out what to change, the compliance officer has no way to justify the decision if challenged, and the model offers nothing to either of them.
</details>


These cases, as well as many others, share the same limitation: we cannot find out what the model is really using. **Explainable AI (XAI)** is the usual answer to that. Many XAI methods are post-hoc, i.e. they highlight where a prediction most likely came from, without showing that _the explanation reflects how the output was actually computed_. And once we identify these factors, there is no guarantee that changing them will alter the prediction. So, there is a need for XAI methods where the explanation cannot diverge from how the prediction was computed.

**Concept bottleneck models** reverse the order. First, they map the input data into a short list of plain annotations that serve as an explanation and that domain experts know by heart, for example "Is the edge ragged?" or "Is there a blue-white veil?" These are called concepts. Second, in a classic CBM <d-cite key="koh2020concept"></d-cite>, the final verdict is derived strictly from those concepts and nothing else. As a result, the explanation does not become a post-hoc story about factors that most likely influenced the output, but instead it comes entirely from these human-annotated concepts. Changing these concepts is the only way to change the model's prediction, as they are the only path through which the prediction is computed, which is where the name "bottleneck" comes from.

Even if “purple pen in the photo” never appears on the checklist, the pen could still influence the model’s judgment about the edge of the lesion. If the model calls the edge irregular and the doctor sees a smooth edge, the doctor can correct that judgment and see whether the model’s prediction changes. A saliency map alone gives the doctor no comparable way to make that correction.

## Preliminaries: What Is a Concept Bottleneck Model and How Is It Represented?

The doctor's fix is easier to see on a bird. A classification model looks at an image of a Yellow Warbler and predicts the class "Yellow-headed Blackbird" (class score 0.36, against 0.32 for Yellow Warbler). The model in Figure 1(a) of Vandenhirtz et al.’s stochastic CBM paper shows its reasons (concepts) first, and one of them is wrong: it is fairly sure the wing is brown (concept score 0.82). When a user sets the primary color to yellow, the model revises the wing and the crown as well, and the Yellow Warbler jumps from 0.32 to 0.73, ahead of the blackbird <d-cite key="vandenhirtz2024scbm"></d-cite>. Why one correction moved the other features is the story of Era 6.

{% include figure.liquid path="assets/img/2027-04-30-cbm-evolution-walkthrough/scbm2024_fig1a.png" class="img-fluid d-block mx-auto" alt="Yellow Warbler color and species predictions before and after correcting primary color." %}
<div class="caption">Image credit: Vandenhirtz et al. (2024), Fig. 1(a).</div>

A normal classifier predicts the label $$y$$ from the input $$x$$ directly. A concept bottleneck model splits that into two steps <d-cite key="koh2020concept"></d-cite>. The concept predictor $$g$$ maps $$x$$ to a vector of named concepts, $$\hat{c} = g(x)$$, and the label predictor $$f$$ maps that vector to the label, $$\hat{y} = f(\hat{c})$$. Since $$f$$ sees only $$\hat{c}$$, the doctor's fix means replacing a wrong entry of $$\hat{c}$$ and running $$f$$ again, which is called a test-time intervention. Whether $$\hat{c}$$ carries only what its names say is another matter, and Era 2 is about what else gets through. Koh et al. draw the whole thing in their Figure 1 with a Yellow-headed Blackbird, the species the model above mistook our warbler for. 

{% include figure.liquid path="assets/img/2027-04-30-cbm-evolution-walkthrough/koh2020_fig1.png" class="img-fluid d-block mx-auto" max-width="65%" alt="Named bird attributes sit between the Yellow-headed Blackbird image and the species prediction." %}
<div class="caption">Image credit: Koh et al. (2020), Fig. 1. The function <i>g</i> is a CNN and <i>f</i> is a linear predictor.</div>

The training data include the final label and annotations for $$K$$ concepts. These data are used to train both $$g$$ and $$f$$.

Koh et al. train $$g$$ and $$f$$ in three ways. In independent training, $$g$$ learns to predict the annotated concepts $$c$$ from $$x$$, while $$f$$ learns to predict $$y$$ from those annotations. Sequential training starts with the same concept predictor. Once $$g$$ is frozen, $$f$$ learns to predict $$y$$ from the concepts $$g$$ predicts, $$\hat{c} = g(x)$$. In joint training, both predictors learn together by minimizing a loss that combines label prediction error $$\mathcal{L}_{\text{task}}$$ with concept prediction error $$\mathcal{L}_c$$,

$$\mathcal{L}_{\text{task}}(f(g(x)), y) + \lambda \sum_{j=1}^{K} \mathcal{L}_{c_j}(g_j(x), c_j).$$

The sum is over $$K$$ concepts, and $$\lambda$$ controls the trade-off between concept loss and task loss.<d-footnote>Koh et al.'s code for CUB then divides the whole thing by 1+λK. Both terms shrink by the same amount, so the balance doesn't move. What does move it is whether a paper sums the concept losses or averages them, which turns out to matter more than you'd think (see Three Things to Check).</d-footnote>


From here on we follow two examples: a bird from CUB, a widely used benchmark for image CBMs, and a restaurant review from CEBaB, where people re-rated every edited review.

> **CUB**
>
> CUB-200-2011 has 11,788 photos of 200 bird species, with 312 annotated attributes <d-cite key="wah2011cub"></d-cite>. To reduce noise, Koh et al. take a majority vote for each concept within each bird species, then keep the 112 concepts that appear in at least ten species <d-cite key="koh2020concept"></d-cite>.

> **CEBaB**
>
> CEBaB starts with 2,299 OpenTable reviews. Crowdworkers edited them to change one aspect of the dining experience at a time, expanding the total to 15,089 texts. Five annotators judged what each text said about the food, service, ambiance, and noise, marking each of the four aspects as positive, negative, or unknown. The overall rating is one to five stars <d-cite key="abraham2022cebab"></d-cite>.
>
> The review we follow is "Excellent lobster and decor, but rude waiter". Abraham et al. use this toy example in Table 1, and Tan et al. use it again in Figure 1 <d-cite key="abraham2022cebab,tan2024c3m"></d-cite>. The praise for the lobster and decor gives food and ambiance positive labels, while "rude waiter" makes the service label negative. The noise label is unknown because the diner never mentions it. Table 1 gives the review four stars.

{% include figure.liquid path="assets/img/2027-04-30-cbm-evolution-walkthrough/cebab2022_table1.png" class="img-fluid d-block mx-auto" alt="A lobster review and eight illustrative edits with aspect labels and star ratings." %}
<div class="caption">Image credit: Abraham et al. (2022), Table 1.</div>

{% include figure.liquid path="assets/img/2027-04-30-cbm-evolution-walkthrough/c3m2024_fig1.png" class="img-fluid d-block mx-auto" alt="The lobster review passes through restaurant aspects and generated concepts to a rating." %}
<div class="caption">Image credit: Tan et al. (2024), Fig. 1.</div>

**_Concept Representation_**

To correct a concept, whoever corrects it has to know what its value means. In many CBMs, a zero activation is ambiguous. It can mean weak evidence that the concept is present, clear evidence that it is absent, or an unknown status because the relevant information is missing <d-cite key="knab2026bottle"></d-cite>. Concept embedding models give absence and presence their own vectors, but no vector represents unknown <d-cite key="espinosazarlenga2022cem"></d-cite>.

CUB's annotators recorded when a part was not visible, about one label in ten <d-cite key="wah2011cub"></d-cite>, but Koh et al.'s preprocessing turns each concept into present or absent, and the stochastic CBM paper uses those processed concepts <d-cite key="koh2020concept,vandenhirtz2024scbm"></d-cite>. In CEBaB, unknown stays a label of its own: if the diner says nothing about the noise, for example, the noise label is unknown <d-cite key="abraham2022cebab"></d-cite>.

## Interactive Timeline
The timeline below has 57 papers from 2018 through to 2026, one row per era. Blue dots are methods and red dots are critiques. Click a dot, or use the arrow keys, to open its card: the venue, how the method works, what it fixed, what it left open, a note on the bird or the review, and a figure from the paper. The buttons at the top highlight papers by what they change, from the concept source to the human's role, or highlight only the critiques. "Play history" steps through all of them in order. The timeline covers papers published up to November 2026. If you already know Koh et al., Era 2 is where the trouble starts, and the walkthrough near the end replays every era on the bird and the review.

<div class="l-page">
  <iframe src="{{ 'assets/html/2027-04-30-cbm-evolution-walkthrough/cbm-timeline.html' | relative_url }}" title="Interactive Timeline" frameborder="0" scrolling="no" height="960px" width="100%"></iframe>
</div>

## Era 0: Before the Bottleneck

For years, saliency maps were a common way to explain an image classifier after training <d-cite key="chen2020concept"></d-cite>. You pick a class and the map highlights pixels that the method judges important to its score.

> Looking at the husky map alone, it's easy to supply an explanation from what you already know about dogs.

> The flute map is more awkward. What did the network find in those same pixels that counted as evidence for a musical instrument?

<details markdown="1">
<summary>Saliency Map</summary>

The saliency map for "Siberian Husky" is convincing until you see the one for "Transverse Flute". Same photograph, same network, much the same parts of the dog lit up. You'd hardly notice if someone swapped the labels <d-cite key="rudin2019stop"></d-cite>.

{% include figure.liquid path="assets/img/2027-04-30-cbm-evolution-walkthrough/rudin2019_fig2.png" class="img-fluid d-block mx-auto" alt="Saliency maps illustrate the ambiguity of a model explanation." %}
<div class="caption">Image credit: Rudin (2019), Fig. 2.</div>

</details>

Adebayo et al. tested how much the maps owed to training in the first place. They took a trained network and progressively replaced its weights with random ones. In a separate experiment, they shuffled the training labels and trained the network again. Some saliency methods produced much the same maps after these changes as before. In fact, many of the outlines visible in those maps also turned up when the researchers ran a plain edge detector over the images <d-cite key="adebayo2018sanity"></d-cite>.

Suppose the feature you're interested in is stripes. With a saliency map of a zebra, you still have to decide for yourself whether the highlighted pixels matter because they form stripes. Kim et al. approached this by giving the concept a representation of its own. Their method, TCAV, needs examples of what you mean by "stripes", which you can provide even if the zebra classifier has already been trained <d-cite key="kim2018tcav"></d-cite>. The idea has aged well. A 2025 post on this same track pointed concept vectors at large language models and used them to steer the replies, into another language for one, or toward writing code <d-cite key="huang2025steering"></d-cite>.

{% include figure.liquid path="assets/img/2027-04-30-cbm-evolution-walkthrough/tcav2018_fig1.png" class="img-fluid d-block mx-auto" alt="Striped examples define a concept direction for testing a classifier’s sensitivity to stripes." %}
<div class="caption">Image credit: Kim et al. (2018), Fig. 1.</div>

There are two sets of pictures to keep track of in this figure. The stripe examples and random comparison images in (a) go through the network (c). At a chosen layer, the researchers record the activations for both groups and fit a linear classifier to distinguish them (d). Perpendicular to its decision boundary is a direction pointing toward the stripe examples. That's the concept vector.

The zebra photographs in (b) are for the second part. For each one, TCAV calculates whether a small move along the stripe direction would raise the network's score for "zebra" (e). The reported score is the fraction of zebra photographs for which it would.

Chen et al.’s Concept Whitening builds a similar idea into training <d-cite key="chen2020concept"></d-cite>. In place of a batch normalization layer, the authors use a layer that decorrelates the activations and rotates them so that selected axes line up with concepts. How much of a prediction those axes account for is a separate question. In the skin-lesion study, the researchers trained just two of the 512 axes to correspond to named concepts. The axis that mattered most to the prediction was one of the other 510. They suspected it tracked the lesion's border, though their dataset had no annotation for that feature.

Back to our warbler. Suppose a probe reads "brown wing" from the network's activations, and we can see from the photograph that the color is wrong. Before we even get to correcting it, there's some doubt about the reading itself. On CUB, Koh et al. fitted a linear probe to a black box trained to identify species. Its average concept error was 0.09, roughly three times the bottleneck model's 0.03 <d-cite key="koh2020concept"></d-cite>. Even a perfectly accurate probe would leave us with a practical problem. We know how to read wing color from a combination of neurons. Which of those activations should we change, and by how much, to correct the color while leaving everything else the model sees in the bird alone?

In our small CEBaB experiment, the black box gives the restaurant review 2.9 stars. Table 1 gives the example 4 stars. Say a saliency map highlights both "lobster" and "rude waiter". We'd still want to know whether the model understood that the reviewer *liked* the lobster. The disagreement over the rating doesn't tell us that it misread the food, but it does suggest an experiment worth trying.

Rudin argued for building models whose decisions we could interpret from the outset <d-cite key="rudin2019stop"></d-cite>. For this review, a concept bottleneck model would first predict what the reviewer thought of the food, the service, and the other aspects, then use those judgments to predict the rating. That gives us somewhere to make the edit: keep the service and the other judgments as they were, change the food judgment to "positive", and run the rating predictor again.

## Era 1: The Classic Bottleneck (2020)

The bird on the branch below is a Worm-eating Warbler. Koh et al.'s model calls it an Ovenbird and gives "white throat" a probability of 0.94. CUB labels the throat yellow, an attribute the model put at just 0.05. Setting white to 0 and yellow to 1 changes the model's answer to Worm-eating Warbler. The same figure shows a correction for a gull. Both examples come from the paper's independent bottleneck model <d-cite key="koh2020concept"></d-cite>.

{% include figure.liquid path="assets/img/2027-04-30-cbm-evolution-walkthrough/koh2020_fig3_birds.png" class="img-fluid d-block mx-auto" max-width="80%" alt="Bird attributes are corrected to change the predicted species." %}
<div class="caption">Image credit: Koh et al. (2020), Fig. 3 (bird examples).</div>

Koh et al. describe the bottleneck as a return to a "simple, classic idea". On CUB, one part of the model takes a photograph and predicts 112 bird attributes. The part that names the species sees only those predictions, so we can give it a revised description of the bird and ask it to name the species again. The paper's other task works much the same way, except that the input is a knee X-ray from the Osteoarthritis Initiative. There, the model assigns an arthritis grade from its assessment of signs such as joint space narrowing and bone spurs.

Before anyone corrected an attribute, the jointly trained model identified 80.1% of the birds correctly, close to the 82.5% of a black box with the same backbone. Independent and sequential training gave lower species accuracies, 76.0% and 75.7% respectively, even though all three bottleneck models got about 97% of the attributes right <d-cite key="koh2020concept"></d-cite>. Once corrections were allowed, it was the independent model that gained the most, although corrections generally helped on both tasks. Its label predictor had learned from human annotations. Each correction gave it a little more of the kind of input it had seen during training.

On CUB, correcting the Worm-eating Warbler's throat counted as one intervention even though it changed two scores. The authors grouped related attributes, so someone who knew the throat was yellow could supply the whole set of throat colors at once. Koh et al. call their results "still optimistic". The experiment assumes the expert gets every attribute right, and the same annotation stands for every bird of a species.

On the knee X-rays, the authors tried giving the concept loss very little weight during joint training ($$\lambda = 0.01$$). The resulting predictions were "not as well-aligned with the true concepts". In that run, replacing them with the annotated values "slightly increased test error" <d-cite key="koh2020concept"></d-cite>.

In our restaurant review, the independent model treats the food as unmentioned. Despite the praise for the lobster, it assigns a probability of only 0.28 to "positive" and gives the review 3.0 stars. Table 1 gives the example 4 stars. Changing just the food judgment to "positive" got us to 3.5 stars. We also tried giving the model all four human labels, which took it a little further from the 4 stars shown in Table 1, down to 3.4.

<details markdown="1" style="border-left: 4px solid #d9480f; padding-left: 0.8em;">
<summary style="color: #c2410c; font-weight: 700;">How we trained the review models</summary>

We used CEBaB's exclusive split, which keeps one training text per edit group. We used 1,755 training texts, 1,673 validation texts, and 1,689 test texts. Of the training texts, 1,463 had a majority star rating. We froze the sentence encoder (all-MiniLM-L6-v2) so every model started from the same representation of a given review. In the bottleneck models, a small network predicts whether each of the four aspects is "positive", "negative", or "unknown". A linear layer takes those predictions as input and scores the five star classes.

We ran the three training regimes from the Preliminaries, a second joint model with a weak concept weight ($$\lambda = 0.05$$), and a black box. Training took about a minute on a laptop CPU with five seeds per model. The fractional star ratings above are expected values computed from the five class probabilities and averaged across seeds.

Tan et al. report 72.88% task accuracy for C³M with RoBERTa on their augmented CEBaB setup (Table 1) <d-cite key="tan2024c3m"></d-cite>. We use our frozen-encoder models to compare what happens when we correct the aspects.

</details>

Across the 1,689 test texts, the black box predicted the exact star rating 55.4% of the time. The independent and sequential models reached 49.4% and 49.9%. Joint training with $$\lambda = 1$$ came in at 46.5%, but reducing the concept weight to 0.05 brought it up to 54.2%, almost level with the black box. That same model matched the human aspect labels 51.7% of the time, compared with 46.3% for the simple rule of always assigning each aspect its most common label.

We took each model as it was and supplied the human labels for one aspect, then two, then three, and finally all available aspect labels. Aspects without a majority label kept their predicted values. Each point in the figure averages over which aspects we corrected.

{% include figure.liquid path="assets/img/2027-04-30-cbm-evolution-walkthrough/fig_cebab_interventions.png" class="img-fluid d-block mx-auto" alt="Rating accuracy on CEBaB by number of aspects corrected, averaged over five seeds." %}
<div class="caption">Our CEBaB experiment. Rating accuracy on CEBaB by number of aspects corrected, averaged over five seeds.</div>

The weak joint model was at 54.2% before we corrected anything. Replacing one aspect prediction with its human label brought rating accuracy down to 50.1%, two brought it to 45.8%, and three to 41.1%. With every available aspect label supplied, it got 36.6% of the ratings right. Koh et al. saw a slight increase in error on the knee task <d-cite key="koh2020concept"></d-cite>. On the reviews, the model lost 17.6 percentage points, about a third of its original accuracy. Concept leakage (Era 2) could account for some of that loss. If the score called "food" carries information about the rating beyond whether the reviewer liked the meal, setting it to "positive" also erases whatever else the rating head had learned to read from it.

The independent model starts at 49.4% and finishes at 49.9%, close to the 50.1% a linear rating head gets from the true aspects. In between, it drops to 47.1%. Partway through an edit to the lobster review, for instance, the head might get the annotator's "positive" for food alongside the model's own uncertain assessment of the service. Every aspect it saw during training came from an annotator, so that unfamiliar mix may explain the dip. The sequential run follows a similar curve and finishes at 50.6%.

The cost of getting the concept labels in the first place (Era 4) is easy to miss in our experiment. By the time we trained anything, someone had already read the lobster review and judged each aspect. Koh et al. could likewise draw on annotations of the bird attributes and the clinical signs in the knee X-rays.

In Koh et al.'s figure above, the score between the two edited throat values stays at 0.32 even as the species prediction changes. Models that account for relationships between concepts (Era 6) can let a correction to one attribute affect another. Here, white went down and yellow went up because both values were supplied. Had the birder set only "white throat" to 0, the model would still have given "yellow throat" a probability of 0.05.

## Era 2: The Leakage Awakening (2021–2022) {#era-2-the-leakage-awakening-2021-2022}
A review that never mentions the noise says nothing about it, so we used those aspects as a check. For every aspect that CEBaB's annotators marked "unknown", in reviews rated four or five stars or one or two, we fitted a logistic regression on the validation set to predict review polarity from the aspect's three log probabilities and its identity, and measured its AUROC on the test set. The independent model, whose concept network was trained on aspect labels and nothing else, came out at 0.93. The joint model with $$\lambda = 1$$, which did see the ratings, came out at 0.92, and the one with $$\lambda = 0.05$$ at 0.88 ± 0.09 across seeds. When we rounded the independent model's scores to hard labels, the AUROC fell to 0.59.

{% include figure.liquid path="assets/img/2027-04-30-cbm-evolution-walkthrough/fig_cebab_leakage.png" class="img-fluid d-block mx-auto" alt="AUROC for a review's polarity from the scores of aspects its annotators marked 'unknown'. Our small experiment on CEBaB, five seeds." %}
<div class="caption">AUROC for a review's polarity from the scores of aspects its annotators marked "unknown". Our small experiment on CEBaB, five seeds.</div>

The polarity probe also performed well on the independent model’s scores, even though its concept predictor was trained on aspect labels alone. All of our models read the same frozen MiniLM vector, and on its own that vector predicts the polarity of the same test texts with an AUROC of 0.98. The encoder probe uses one observation per text, while the aspect probe uses text–aspect pairs. Both can predict polarity. Our check cannot rule out that other properties of a review, such as its length, also line up with its polarity.

Mahinpei et al. found the same thing in 2021 <d-cite key="mahinpei2021promises"></d-cite>. They trained a model to separate odd MNIST digits from even ones through two concepts, "is a four" and "is a five", on a subset of MNIST that contained neither digit. Every concept label was therefore zero, and the concepts alone allowed 50%. The concept model was trained on those labels and frozen, and the label predictor trained on its scores still reached 69%. Earlier work had tied leaks of this kind to joint training and suggested training the concept model on its own <d-cite key="margeloiu2021intended"></d-cite>. That is exactly the setting the 69% comes from, and adding unsupervised concept dimensions or using concept whitening did not remove the leak either. The two concept activations still keep the images in roughly the order of MNIST's first principal component (correlations of −0.72 and −0.67).

{% include figure.liquid path="assets/img/2027-04-30-cbm-evolution-walkthrough/mahinpei2021_fig1.png" class="img-fluid d-block mx-auto" max-width="55%" alt="Soft concept outputs can encode information about the task label." %}
<div class="caption">Image credit: Mahinpei et al. (2021), Fig. 1.</div>

The weak joint model from Era 1 ($$\lambda = 0.05$$) reads the food in our review as 0.30 positive, 0.33 negative and 0.38 unknown, close to no opinion at all. It still rates the review 2.8 stars, near the independent model's 3.0. Setting food to "positive" moves it only to 3.0, where the same edit gives the independent model half a star. Across the whole test set, replacing all four of its aspects with human labels cost this model a third of its accuracy (Era 1).

Havasi et al. built on the hard-label result <d-cite key="havasi2022leakage"></d-cite>. Hard concepts block this route but usually cost accuracy, which they trace to an incomplete concept set and a concept predictor that scores each concept without regard to the others. They add a side channel of unnamed latent concepts for whatever the named ones miss, and predict the named concepts autoregressively.

{% include figure.liquid path="assets/img/2027-04-30-cbm-evolution-walkthrough/havasi2022_fig1.png" class="img-fluid d-block mx-auto" alt="Bottleneck designs illustrate concept correction and the addition of a side channel." %}
<div class="caption">Image credit: Havasi et al. (2022), Fig. 1. Left: a concept bottleneck model and an intervention, where setting "Two-legged" to 0 turns "T-Rex" into "Cat". Middle: the side channel $$z$$ of latent concepts. Right: the autoregressive concept predictor, where each concept depends on the ones before it.</div>

Hard CBMs built this way were competitive with soft ones, predicted the concepts much more accurately, and stayed correctable when part of the concept set was missing. Their side channel gives extra information an explicit route to the prediction. Our CEBaB check compares predictors fitted with and without access to the frozen text representation.<d-footnote>Havasi et al. discuss the ratio I(y;c)/I(y;c,x): of everything the input says about the label, how much gets through the named concepts. We estimated it on CEBaB from how well held-out ratings can be predicted, and obtained a ratio of 0.51 for those fitted predictors. We did not measure how much a trained side channel contributed to individual predictions.</d-footnote>


## Era 3: Concept Embeddings and Intervention-Aware Training (2022–2023) {#era-3-concept-embeddings-and-intervention-aware-training-2022-2023}
Espinosa Zarlenga et al. kept the bottleneck but changed what passes through it <d-cite key="espinosazarlenga2022cem"></d-cite>. In a Concept Embedding Model (CEM), each concept has two learned vectors, one for "present" and one for "absent", and the model passes on a mixture of the two, weighted by how likely it thinks the concept is. A correction replaces the mixture with the vector for the true state. During training, each concept is also corrected at random with probability 0.25, so the model gets used to receiving corrections; the authors call this RandInt.

{% include figure.liquid path="assets/img/2027-04-30-cbm-evolution-walkthrough/cem2022_fig2.png" class="img-fluid d-block mx-auto" max-width="85%" alt="Positive and negative embeddings are mixed for each concept and passed to the classifier." %}
<div class="caption">Image credit: Espinosa Zarlenga et al. (2022), Fig. 2.</div>

The paper presents this as a way out of the usual trade-off between accuracy and interpretability. On CUB, in their setup, CEM reached 77.11% task accuracy, against 67.11% for a CBM with hard concepts, 72.98% with soft ones, 70.70% for a hybrid CBM with extra unsupervised dimensions, and 73.41% without concepts <d-cite key="espinosazarlenga2022cem"></d-cite>. Their backbone and training differ from Koh et al.'s, so these numbers don't line up with Era 1's. The abstract also says the embeddings capture "meaningful semantics including and beyond their ground truth labels", which after Era 2 was the part we most wanted to measure.

We trained a small CEM on CEBaB with the same frozen encoder as our other models. It matched the black box, 55.3% against 55.4%, and predicted the aspects about as well as the independent model (75.0% against 75.4%). On the leakage test from Era 2, the embedding of an aspect the annotators marked "unknown" predicted the review's polarity with an AUROC of 0.97, close to the 0.98 of the frozen sentence vector itself. We expected corrections to go badly after that. The weak joint model in Era 1 had shown what a leaky bottleneck does when you overwrite it. They didn't. Rating accuracy rose with each corrected aspect, to 56.2% after one and 59.4% after all four, which puts it above the black box and makes it the only one of our models that improved at every step. A corrected embedding is something RandInt showed the model many times during training, which may help explain the rise.

<details markdown="1" style="border-left: 4px solid #d9480f; padding-left: 0.8em;">
<summary style="color: #c2410c; font-weight: 700;">How we trained the CEM</summary>

The CEM uses the same frozen MiniLM vector and hidden layer as the concept model in Era 1. For each aspect it learns one 16-dimensional embedding per label ("positive", "negative" and "unknown"), three rather than the original two, since CEBaB's aspects take three values. A single scoring layer, shared by all embeddings, turns them into label probabilities, and each aspect is represented by the probability-weighted mixture of its embeddings. A linear layer maps the four mixtures to the five star classes. The loss is the rating loss plus the aspect loss, summed over aspects as in our other models, and RandInt corrects each labelled aspect with probability 0.25 during training. We used five seeds, and training took about 40 seconds on CPU.

</details>

{% include figure.liquid path="assets/img/2027-04-30-cbm-evolution-walkthrough/fig_cebab_cem.png" class="img-fluid d-block mx-auto" alt="Accuracy rises as CEM aspects are corrected. The second panel shows polarity probe AUROCs." %}
<div class="caption">Our small experiment on CEBaB, five seeds. Left: rating accuracy as aspects are corrected, averaged over which ones. Right: leakage AUROC from the representations of aspects marked "unknown"; the dotted line is the frozen sentence vector alone.</div>

On the lobster review, the CEM read the food as "unknown" with probability 0.79 and rated the review 2.7 stars; correcting the food brought it to 3.2.

Our test reviews, though, come from the same pool as the training ones. Espinosa Zarlenga et al. took CUB photos, added noise, and corrected concepts on the noisy versions <d-cite key="espinosazarlenga2025leakage"></d-cite>. Models like the CEM, which let information slip past their concepts, improved far less there than on clean photos, presumably because the extra information they lean on is damaged too. The authors call this leakage poisoning. Their fix, MixCEM, lets the model's own confidence decide when to use that extra information: keep it for inputs that look familiar, drop it for strange ones.

{% include figure.liquid path="assets/img/2027-04-30-cbm-evolution-walkthrough/mixcem2025_fig1.png" class="img-fluid d-block mx-auto" alt="Intervention curves compare clean and out-of-distribution noisy bird images." %}
<div class="caption">Image credit: Espinosa Zarlenga et al. (2025), Fig. 1. Right: task accuracy as concepts are corrected, for in-distribution images (solid) and noisy out-of-distribution ones (dashed).</div>

We also haven't said anything yet about the order of corrections. Our chart averages over every choice of which aspects to correct, which is roughly what you get by picking at random. Shin et al. tried smarter rules, such as correcting first the concepts the model is least sure about, and in realistic settings the best of them cut the task error more than tenfold compared with picking at random, for the same number of corrections <d-cite key="shin2023closer"></d-cite>. How much you gain depends on what counts as one correction: a single attribute, or a whole group such as every wing color at once. They also warn that some common habits in intervention experiments make the reported results less reliable.

{% include figure.liquid path="assets/img/2027-04-30-cbm-evolution-walkthrough/shin2023_fig3a.png" class="img-fluid d-block mx-auto" max-width="55%" alt="CUB task error under different rules for choosing which concept to correct next." %}
<div class="caption">Image credit: Shin et al. (2023), Fig. 3(a), CUB. Task error as concepts are corrected, under different rules for choosing the next one. RAND chooses at random. LCP corrects the concepts with the largest loss first; it needs the true labels, which are unavailable in practice, and the authors use it as a reference.</div>

IntCEM goes a step further and learns the choice <d-cite key="espinosazarlenga2023intcem"></d-cite>. Next to its concepts and its label, it trains a policy that picks which concept to ask about next. The loss then punishes wrong predictions after whole sequences of corrections drawn from that policy, and the longer the sequence, the harder it punishes. Shen et al. found a cheaper way to get there at test time. They distil the concept-to-label part into small decision trees, and the trees point to the few concepts worth asking about <d-cite key="shen2025adaptivetti"></d-cite>.

IntCEM's authors also ran a leakage test on their own model, and it leaked more than the CBMs and CEMs they compared it with. They took it well: "contrary to common assumptions, leakage may be a healthy byproduct of more expressive concept representations" <d-cite key="espinosazarlenga2023intcem"></d-cite>, though they admit nobody yet knows quite what that costs. On reviews from the same pool it was trained on, our CEM is on their side. MixCEM's noisy birds are the other half of the story. Whatever you make of it, none of this made the labelling any lighter. Every model in this section, ours included, learned from a human concept label on every training example. Someone had to read each of our 1,755 reviews and judge its aspects, and on CUB someone filled in a full attribute sheet for every photo.

## Era 4: Escaping the Annotation Wall (2023–2024) {#era-4-escaping-the-annotation-wall-2023-2024}
On CUB the attribute sheet runs to 312 attributes, and crowdworkers filled one in for each of the 11,788 photos, deciding again and again whether a wing was buff or brown and whether a bill was hooked. That's a lot of clicking, and it's a big part of why the same few datasets keep turning up in CBM papers. In 2023 several groups stopped asking people and asked a language model instead. Yang et al. prompted GPT-3 to "describe what the black-throated sparrow looks like", turned the answer into concepts such as "black throat with a white border", and let CLIP score how well each one matched an image <d-cite key="yang2023labo"></d-cite>. Label-free CBM follows a similar recipe and was the first CBM to scale to ImageNet <d-cite key="oikarinen2023labelfree"></d-cite>, and Post-hoc CBMs turn an existing network into a bottleneck using concepts borrowed from other datasets or from text <d-cite key="yuksekgonul2023posthoc"></d-cite>. Laguna et al. went the other way. They made pretrained black boxes accept concept corrections, given only a small validation set with concept labels <d-cite key="laguna2024beyond"></d-cite>.

{% include figure.liquid path="assets/img/2027-04-30-cbm-evolution-walkthrough/labo2023_fig1.png" class="img-fluid d-block mx-auto" max-width="90%" alt="Human-written bird attributes alongside concepts generated by GPT-3." %}
<div class="caption">Image credit: Yang et al. (2023), Fig. 1. Top: concepts written by people, in CUB's style. Bottom: concepts GPT-3 wrote when asked to describe the bird.</div>

Ludan et al.’s text version is Text Bottleneck Models <d-cite key="ludan2023tbm"></d-cite>. An LLM proposes concepts for the task, scores each review on every concept as +1, −1, or 0, and a linear layer turns the scores into a prediction. On twelve text datasets it holds its own against GPT-4 given a few examples and against a fine-tuned DeBERTa; a fine-tuned GPT-3.5 still beats it. The authors also checked their concepts by hand and flagged about 15% of them, on average, as leakage, which for them means a concept that "directly performs the task". One of the concepts in their CEBaB example is "Customer Recommendation". We would have flagged that one as well. 


{% include figure.liquid path="assets/img/2027-04-30-cbm-evolution-walkthrough/tbm2023_fig2.png" class="img-fluid d-block mx-auto" alt="A text model generates and scores named concepts before predicting a label." %}
<div class="caption">Image credit: Ludan et al. (2023), Fig. 2.</div>

Tan et al. had ChatGPT label the four human aspects for 5,113 CEBaB texts, and its labels matched the annotators' 77.9% of the time for food, 78.7% for service, 77.7% for noise and 69.2% for ambiance <d-cite key="tan2024c3m"></d-cite>. The aspect predictor in our small experiment from Era 1, trained on 1,755 labelled training texts, gets 75.4% of the test labels right. We did not expect a chatbot that was given no CEBaB labels to do this well.

We tried the cheapest version ourselves, with hand-written prompts and no aspect labels for training. Each review is compared with two short sentences per aspect, such as "The food was delicious." and "The food was bad.", using the same frozen encoder, and a linear layer reads the resulting eight similarities. It predicts the rating as well as our supervised models (49.9%, against 49.4% for the independent one), but its aspects agree with the annotators only 60.7% of the time, where guessing each aspect's most common label already gets 46.3%. 

Our review got a strange reading. The food came out positive, which the supervised model had missed. Then the service came out positive too, despite the rude waiter. All four raw similarity differences are positive. The thresholded noise label is "unknown". Our best guess is that the sentence about friendly service is being matched against the whole review, and most of the review is praise.

<details markdown="1" style="border-left: 4px solid #d9480f; padding-left: 0.8em;">
<summary style="color: #c2410c; font-weight: 700;">How we built the label-free bottleneck</summary>

For each aspect we wrote one positive and one negative sentence: "The food was delicious." and "The food was bad.", "The service was friendly and attentive." and "The service was rude and slow.", "The ambiance was lovely." and "The ambiance was unpleasant.", "The restaurant was pleasantly quiet." and "The restaurant was too loud." The frozen MiniLM encoder turns each review and each sentence into a vector, and the bottleneck is the eight cosine similarities between them. A linear layer trained on CEBaB's exclusive split maps those eight numbers to the five star classes, with five seeds. No aspect label is used for any of this. To compare the bottleneck with the annotators, we turned each aspect's two similarities into "positive", "negative" or "unknown" with two thresholds per aspect, set on the validation labels; the rating predictor never sees these thresholds. The sentences are ours and we did not tune them, so other wording would give other numbers.

</details>

{% include figure.liquid path="assets/img/2027-04-30-cbm-evolution-walkthrough/fig_cebab_labelfree_review.png" class="img-fluid d-block mx-auto" alt="How our label-free bottleneck reads the review. Each bar is the similarity to the positive sentence minus the similarity to the negative one. Our small experiment on CEBaB." %}
<div class="caption">How our label-free bottleneck reads the review. Each bar is the similarity to the positive sentence minus the similarity to the negative one. Our small experiment on CEBaB.</div>

Image models have a sharper form of the same problem. With hundreds of machine-written concepts, an explanation usually shows only the few with the largest weights. Srivastava et al. checked whether those few are enough on CUB: they kept only the five concepts with the largest absolute classifier weights for each class and counted how many predictions changed <d-cite key="srivastava2024vlgcbm"></d-cite>. For Label-free CBM, 49.21% did, and for LaBo, 81.40%. Part of the trouble is the same one our review ran into: a similarity between a whole image and a sentence, like ours between a whole review and a prompt, doesn't say where in the input the concept was found. We keep coming back to that 81.40%.

{% include figure.liquid path="assets/img/2027-04-30-cbm-evolution-walkthrough/vlgcbm2024_fig1.png" class="img-fluid d-block mx-auto" alt="Detected image regions supply labels for a visual concept bottleneck." %}
<div class="caption">Image credit: Srivastava et al. (2024), Fig. 1.</div>

## Era 5: Grounding, Sparsity and Discovered Concepts (2024–2025) {#era-5-grounding-sparsity-and-discovered-concepts-2024-2025}
Srivastava et al. kept the language model's concepts but changed where the labels come from <d-cite key="srivastava2024vlgcbm"></d-cite>. For each training image, an open-vocabulary detector, Grounding DINO, is prompted with the candidate concepts for the image's class and returns bounding boxes with confidences. The confident boxes become the concept labels the bottleneck is trained on: for our warbler, say, a box drawn around the crown and labelled "yellow crown".

{% include figure.liquid path="assets/img/2027-04-30-cbm-evolution-walkthrough/vlgcbm2024_fig2.png" class="img-fluid d-block mx-auto" alt="Boxes on a bird mark image regions associated with concepts." %}
<div class="caption">Image credit: Srivastava et al. (2024), Fig. 2.</div>

There is also a control experiment in the same paper. Srivastava et al. trained bottlenecks whose concept layer was left at random initialization and compared them with real ones while varying how many concepts each class may use (they call it the number of effective concepts, NEC). With enough concepts per class, the random layer gets close to the best accuracy. On CUB it beats Label-free CBM at every NEC tried. We had to read that panel twice, and it made us less sure what the accuracy of the large bottlenecks in Era 4 was measuring.

{% include figure.liquid path="assets/img/2027-04-30-cbm-evolution-walkthrough/vlgcbm2024_fig3c.png" class="img-fluid d-block mx-auto" max-width="48%" alt="CUB accuracy by effective concepts per class for three bottleneck variants." %}
<div class="caption">Image credit: Srivastava et al. (2024), Fig. 3(c). Test accuracy on CUB as the number of effective concepts per class grows, for VLG-CBM, Label-free CBM and a randomly initialized concept layer.</div>

<p><a href="{{ 'assets/img/2027-04-30-cbm-evolution-walkthrough/vlgcbm2024_fig3c.png' | relative_url }}">Open the VLG-CBM comparison figure at full size</a>.</p>

Their answer is to train with NEC fixed at five. In Table 4, under the top-five pruning test from Era 4, 0.12% of VLG-CBM's decisions change, against 49.21% for Label-free CBM and 81.40% for LaBo. Part of that is by construction: a model trained to use about five concepts per class doesn't lose much when everything else is removed. Still, it means the five concepts you see are, more or less, the ones doing the work.

On text, the nearest thing to a detector box is the part of the review that talks about an aspect. We gave our label-free bottleneck from Era 4 that much grounding: each aspect is scored on the single clause that best matches its two sentences, instead of on the whole review. Ours falls into three pieces: "Excellent lobster", "decor" and "rude waiter".<d-footnote>The split is crude on purpose. We cut after . ! ? and ;, and before "but", "and", "although", "though" and "however", and that's all.</d-footnote> Agreement with the annotators rose from 60.7% to 68.4%, with food and service gaining about ten points each, and rating accuracy dropped from 49.9% to 47.7%. On our review, service is now read from "rude waiter" and leans negative. Ambiance did not move to "decor", though. The bare word "decor" is less similar to "The ambiance was lovely." than "Excellent lobster" is, so the ambiance is still being read off the lobster. This is a bit absurd, and it shows the matching step can fail too.


{% include figure.liquid path="assets/img/2027-04-30-cbm-evolution-walkthrough/fig_cebab_grounded_review.png" class="img-fluid d-block mx-auto" alt="Our small experiment on CEBaB: the clause each aspect is read from, and its 'positive minus negative' similarity." %}
<div class="caption">Our small experiment on CEBaB: the clause each aspect is read from, and its "positive minus negative" similarity.</div>

We won't go through every grounding method here, since the timeline has them. DCBM is the closest to what we tried: it cuts the image into regions with segmentation models such as SAM2 and treats the regions as concepts <d-cite key="prasse2025dcbm"></d-cite>. It's our clause splitting done properly. A few papers work in the opposite order: a sparse autoencoder finds features in the backbone first, and names are attached afterwards <d-cite key="rao2024discover,kulkarni2026cbsae"></d-cite>. Object-centric bottlenecks <d-cite key="steinmann2025objectcentric"></d-cite> and UCBM <d-cite key="schrodi2025ucbm"></d-cite> are in the timeline too.

One thing grounding did not change. The service score is still −0.12. Nothing in that number says how confident the model is, and if we correct the service by hand, the ambiance and the noise stay exactly where they were.

## Era 6: Uncertainty, Correlation and Energy (2023–2026) {#era-6-uncertainty-correlation-and-energy-2023-2026}
Back in Era 1 there was a number we didn't make much of. When the birder fixed the Worm-eating Warbler's throat, the score sitting between the two edited values was 0.32 before the edit and the same after it. A classic bottleneck has no way of letting one correction change its mind about anything else, and it has no way of saying how sure it is either: a 0.9 from a clear photo and a 0.9 from a blurry one look exactly the same.

Kim et al. open their ProbCBM paper with photos of a Green Jay in which part of the bird can't be seen, such as a close-up of the head with the tail out of the frame, or a shot taken from so far away that the belly is hard to make out <d-cite key="kim2023probcbm"></d-cite>. A concept like "tail pattern: solid" can't be judged from those photos, yet a classic CBM still has to output a number for it. ProbCBM makes each concept a distribution rather than a point, so the model can say it doesn't know, and that doubt carries through to its prediction of the class.

{% include figure.liquid path="assets/img/2027-04-30-cbm-evolution-walkthrough/probcbm2023_fig1.png" class="img-fluid d-block mx-auto" max-width="75%" alt="A probabilistic bottleneck represents concept predictions as distributions." %}
<div class="caption">Image credit: Kim et al. (2023), Fig. 1.</div>

The other gap, corrections that stop at one concept, is what the warbler at the very start of this post was about. Vandenhirtz et al. model all the concept logits together as one multivariate normal <d-cite key="vandenhirtz2024scbm"></d-cite>, and that is the whole trick behind their Figure 1: the user only sets the primary color to yellow, but the model also lifts "yellow crown" from 0.39 to 0.93 and drops "brown wing" from 0.82 to 0.11, because in its covariance yellow crown goes with yellow primary color and brown wing goes against both, and so the warbler climbs from 0.32 to 0.73. The same uncertainty tells them which concepts to ask about first.

{% include figure.liquid path="assets/img/2027-04-30-cbm-evolution-walkthrough/scbm2024_fig1.png" class="img-fluid d-block mx-auto" alt="A primary-color correction changes crown and wing probabilities and the warbler species score." %}
<div class="caption">Image credit: Vandenhirtz et al. (2024), Fig. 1.</div>

Energy-based CBMs score the input, the concepts and the label with a single energy function, so they can answer questions like how likely one concept is, given the label and another concept <d-cite key="xu2024ecbm"></d-cite>. Hoffmann et al. found that you don't have to retrain anything to get SCBM's covariance: a small module added to an existing CBM does it, and corrections work much better with it than without <d-cite key="hoffmann2026pscbm"></d-cite>.

In the original CEBaB training reviews, the aspect labels move together: 0.37 between food and service, 0.43 between service and ambiance, 0.56 between ambiance and noise, though food and ambiance barely go together at all (0.14). Against the star rating, food comes first (0.76), then service (0.65), ambiance (0.46) and noise (0.27). Many reviews leave an aspect unlabelled, so each number uses only the reviews where both labels exist, between 80 and 237 of them.

{% include figure.liquid path="assets/img/2027-04-30-cbm-evolution-walkthrough/fig_cebab_correlation.png" class="img-fluid d-block mx-auto" max-width="60%" alt="Our analysis of CEBaB's training labels. Each cell shows a correlation and, below it, the number of reviews it is based on." %}
<div class="caption">Our analysis of CEBaB's training labels. Each cell shows a correlation and, below it, the number of reviews it is based on.</div>

Since Hoffmann et al.'s version works on a model that is already trained, we tried a rough copy on ours: a single covariance over the independent model's 12 aspect log probabilities, estimated on the training texts, used to nudge the other aspects whenever one is corrected. SCBM learns a separate covariance for each input, so ours is a much cruder version. Then we corrected the food in our review. 

The service moved. Before, the model had it at 0.52 negative and 0.43 positive; after the food correction it was 0.35 negative and 0.46 positive, so by a small margin the rude waiter had turned into good service, which is what you'd expect in a dataset where good food and good service usually come together, even though this reviewer complained about the waiter. The rating ended at 3.7 stars, against 3.5 with the plain correction, nearer the 4 stars shown in Table 1. We went back and forth on whether this counts as working. Over the whole test set it doesn't. With one aspect corrected, accuracy drops to 42.7%, five points under the plain correction's 47.8%, and the curves come close again at the last point (49.6% with the correlated update and 49.9% with the plain update). This comparison covers the two updates we ran on CEBaB.

<div class="l-page">
{% include figure.liquid path="assets/img/2027-04-30-cbm-evolution-walkthrough/fig_cebab_correlated.png" class="img-fluid d-block mx-auto" alt="Accuracy curves compare plain and correlated corrections. A second panel shows service probabilities for the example." %}
<div class="caption">Our small experiment on CEBaB. Left: rating accuracy as aspects are corrected, with and without the correlated update. Right: what the model believes about the service in our review.</div>
</div>

If you've ever had a great meal with terrible service, you already know what went wrong here. The model doesn't. All it has seen is that, across the reviews it was trained on, the two usually show up together, so when we told it the food was excellent, it quietly decided the waiter must have been nice too. Telling apart things that happen together from things that cause each other is where Era 7 picks up.

## Era 7: Causality, Counterfactuals, Prototypes, Hierarchies and Deferral (2025–2026) {#era-7-causality-counterfactuals-prototypes-hierarchies-and-deferral-2025-2026}
De Felice et al. arrange the concepts themselves in a causal graph <d-cite key="defelice2025causally"></d-cite>. In their Causally reliable CBM (C²BM), a chest X-ray goes through a neural encoder into a small network of concepts where "smoker" points to "bronchitis", and "bronchitis" and "tuberculosis" both point to "dyspnea". The graph is learned from the data together with background knowledge such as the scientific literature, and each concept is predicted from its parents in it. A correction then travels along the arrows: telling the model the patient smokes should change what it thinks about bronchitis and breathlessness, and leave tuberculosis alone. The paper reports better consistency with real causal mechanisms and more effective interventions on downstream concepts, without losing accuracy.

{% include figure.liquid path="assets/img/2027-04-30-cbm-evolution-walkthrough/c2bm2025_fig1.png" class="img-fluid d-block mx-auto" max-width="85%" alt="A chest-X-ray schematic shows causal arrows between medical concepts." %}
<div class="caption">Image credit: De Felice et al. (2025), Fig. 1. The illustration shows the architecture. The synthetic Asia benchmark and the Siim-pneumothorax evaluation are separate experiments.</div>

CEBaB lets us test the causal reading of a correction on real data, because each of its edits is a small experiment. A crowdworker changes one aspect of a review and leaves everything else as written, and new annotators rate the edited text, so for each pair we measured the edited review’s mean annotator rating minus the original’s. There are 1,417 such pairs in the test split. Reading the edited text, our black box gets the change in rating wrong by 0.49 stars on average, and our independent CBM by 0.60. The CBM can also answer without the edited text at all: set the edited aspect to its new label and run the rating head again. That misses by 0.61 stars, hardly worse than reading the rewritten review, which we did not expect. With the correlated update from Era 6, the same estimate misses by 0.69, and it is worse for every one of the four aspects. The edits held the other aspects fixed, and moving them along with the corrected one was the wrong thing to do.

{% include figure.liquid path="assets/img/2027-04-30-cbm-evolution-walkthrough/fig_cebab_counterfactual.png" class="img-fluid d-block mx-auto" alt="Our small experiment on CEBaB: how far each estimate is from the change in rating that people gave to an edited review, over 1,417 edit pairs and five seeds." %}
<div class="caption">Our small experiment on CEBaB: how far each estimate is from the change in rating that people gave to an edited review, over 1,417 edit pairs and five seeds.</div>

Table 1 also gives an illustrative edit of this review. "Excellent lobster and decor, and friendly waiter" is shown with 5 stars in CEBaB’s Table 1, and our CBM gives that edited text 4.1. Without the edit, setting the service to positive on the original review gives 3.7, and correcting the food first and then the service gives 4.0. Those two numbers answer different questions, "what if the waiter had been friendly?" and "what if we had read the food right, and the waiter had been friendly?". Neither reaches 5.

Counterfactual CBMs go one step further and answer the question in reverse <d-cite key="dominici2025counterfactual"></d-cite>: besides predicting a label and simulating a change, they suggest what would have to change in the concepts for the prediction to come out differently, without a separate search after training.

The rest of this era widens what a person can do with a bottleneck, and the timeline has each of them. Prototype-grounded models tie every concept to image parts it was learned from, so a person can look at what "red crown" actually means to the model and correct it there <d-cite key="colamonaco2026pgcm"></d-cite>.

{% include figure.liquid path="assets/img/2027-04-30-cbm-evolution-walkthrough/pgcm2026_fig1.png" class="img-fluid d-block mx-auto" alt="Image-region prototypes ground the concepts used by the classifier." %}
<div class="caption">Image credit: Colamonaco et al. (2026), Fig. 1.</div>

Deferring CBMs go the other way and let the model admit it can't judge a concept and hand that concept to a human <d-cite key="pugnana2025deferring"></d-cite>. Editable CBMs remove or change concepts and data without retraining <d-cite key="hu2025editable"></d-cite>, HiCEM organizes concepts into hierarchies and finds finer sub-concepts on its own <d-cite key="hill2026hicem"></d-cite>, and memory-based and relational models change what sits after the bottleneck, from rules picked out of a learned memory <d-cite key="debot2024cmr"></d-cite> to reasoning over related objects <d-cite key="barbiero2024rcbm"></d-cite>. CONDA is the odd one out, because it worries less about the person and more about the world changing under the model: it adapts the bottleneck when the data shifts after deployment <d-cite key="choi2024conda"></d-cite>.

By now the bottleneck is carrying a lot of extra parts. CEM gave every concept a vector, Havasi et al. ran a side channel past it, SCBM hung a covariance on it, and this era added a causal graph and a shelf of prototypes. Whether the prediction still passes through the concepts we named is a separate question, one that most of these papers measured only indirectly, if at all, and since 2025 a handful of papers have gone after it head-on.


## The 2025–2026 Reckoning: Was There Ever a Bottleneck? {#the-2025-2026-reckoning-was-there-ever-a-bottleneck}
The most direct test came from Bader et al., with a Blue Jay that has a yellow crown <d-cite key="bader2025sub"></d-cite>. No such bird exists, so they generated one. Their benchmark, SUB, has 38,400 synthetic images built from 33 CUB species, each with one attribute swapped for another, such as a crown color or a belly pattern. People who checked the images spotted the new attribute 94.0% of the time. Every CBM the authors tested scored below their 50% random baseline for detecting the substituted attribute (Table 1). The best, a CEM, found the substituted attribute in 45.7% of the images. One variant trained on per-class soft labels found it in only 11.2%, and scored 91.6% on the removed attribute, consistent with a tendency to predict absence. In their Figure 1, the CBM looks at the yellow-crowned jay, reports a blue crown, and says Blue Jay. It has learned what a Blue Jay's concept vector looks like, and it hands that vector back. This fits something we found in Koh et al.'s processed CUB labels, which Three Things to Check explains below: every species there has exactly one concept vector.

{% include figure.liquid path="assets/img/2027-04-30-cbm-evolution-walkthrough/sub2025_fig1.png" class="img-fluid d-block mx-auto" max-width="65%" alt="A generated Blue Jay has a yellow crown, while the CBM predicts a blue crown." %}
<div class="caption">Image credit: Bader et al. (2025), Fig. 1. Top: prompting alone doesn't give the Blue Jay a yellow crown; their tied guidance does. Bottom: shown the yellow-crowned jay, a CBM still reports a blue crown and predicts Blue Jay.</div>

Raman et al. came at it from the input side <d-cite key="raman2025localities"></d-cite>. If the concept predictor for "tail colour" really reads the tail, hiding the tail should hurt it. On CUB they blacked out the region around each concept, and it hardly mattered. Masking the concept's own region and masking somewhere else changed the predictions by amounts only 4.7 percentage points apart on their locality masking metric, which was at most 15% (Fig. 5). Their example is a bird with a black disc over its tail, and the model still gets the tail colour, which the authors trace to the body and the head. On synthetic data, where they could search for the worst small change outside a concept's region, the average worst-case change in concept probability was at least 0.4, and deeper convolutional predictors moved more.

Then there are the labels themselves. Park et al. added noise to CUB's concept annotations and found that even a moderate amount hurts everything a CBM is for at once: accuracy, how interpretable the concepts are, and how much a correction helps <d-cite key="park2025noisy"></d-cite>. The damage isn't spread evenly. About a quarter of the concepts, 23% in their analysis, cause most of it, and their fix pairs sharpness-aware training with correcting the concepts the model is least sure about at test time. Their noise was added on purpose, but CUB has some of its own. For the 17 attributes Bader et al. checked, only 57.5% of CUB's per-image labels agree with the species-level vectors that Koh et al. train on.

Tapli et al. went after the names <d-cite key="tapli2026rethinking"></d-cite>. They trained CBMs on ImageNet100 whose concepts meant nothing, either random strings or terms from Roman law, and the linear ones still scored above 85%. A linear map from image features to concept scores, followed by another linear map to the class, is a linear probe with a vocabulary attached, and it doesn't care what the vocabulary says. Era 5 showed the same thing from another side, with VLG-CBM's randomly initialised concept layer. Their fix puts a non-linearity between the two maps, adds a distillation loss, and gives a score for checking a concept set before training anything. In their figure, the top random string for a photo of a fox is "psybxtfoxqxlw", so even the nonsense had something to hold on to.

{% include figure.liquid path="assets/img/2027-04-30-cbm-evolution-walkthrough/cbmsuite2026_fig2.png" class="img-fluid d-block mx-auto" max-width="75%" alt="Two ImageNet100 classifiers display top concepts with random-string and Roman-law names." %}
<div class="caption">Image credit: Tapli et al. (2026), Fig. 2. The five strongest concepts for two images, in linear CBMs on ImageNet100 whose concepts are random strings (left) or Roman-law terms (right). Such models still reach over 85% accuracy.</div>

None of these results are about text, and our CEBaB models are far smaller, but they point the same way. An aspect the reviewer never mentioned still predicted whether the review was positive (Era 2). The CEM’s embeddings still made the review’s polarity easy to predict (Era 3). And pushing correlations into the concepts made our counterfactual estimates worse (Era 7).

Two ICLR 2026 papers try to put the bottleneck back. Almudévar et al. say it in their title: there was never a bottleneck in concept bottleneck models <d-cite key="almudevar2026never"></d-cite>. A slot trained to predict "red crown" can still carry anything else the encoder knows, so Minimal CBMs add a variational information-bottleneck term that keeps each slot to its own concept and as little else as possible. In their measurements, CEMs and energy-based CBMs often kept more of that extra information than a model with no concepts at all, which is what our CEM's 0.97 looked like from the inside. Galliamov et al. regularise the whole concept layer instead, penalising how much it knows about the input, $$I(X;C)$$, while keeping what it knows about the label, $$I(C;Y)$$ <d-cite key="galliamov2026cib"></d-cite>. Across six CBM families, corrections then helped at every step. Soft joint CBMs, by contrast, dipped partway through the sequence, the same shape our independent model drew in Era 1, although ours wasn't trained jointly.

## Interactive Bird Walkthrough

Below, every era happens to one input at a time. Pick an era from the tabs and you get the input as that era's model sees it, the architecture, the concept scores and the prediction. Then press Intervene, which plays the human: one concept is set to its true value, and the rest of the model reacts however that era lets it. In Bird mode it's the warbler from the Preliminaries, still being called a blackbird, and its colours are painted from what the model believes, so a correction shows up on the feathers.

Check the badge next to the title before you trust a bar. Most bird values are illustrative; we picked them to show a mechanism, and no model produced them. Era 6 is the exception, copied from SCBM's Fig. 1. Flip to Review and the bird becomes "Excellent lobster and decor, but rude waiter.", and here most eras show real outputs of the small models we trained on CEBaB, averaged over five seeds. Eras 4 and 5 keep illustrative bars, with a line saying what our label-free and grounded runs actually did. If you only try one thing, correct the food in Era 1, then do the same in Era 6. In Era 1 nothing else moves, and the rating goes from 3.0 to 3.5 stars. Before you press Intervene in Era 6, guess what happens to the waiter.

<div class="l-page">
  <iframe src="{{ 'assets/html/2027-04-30-cbm-evolution-walkthrough/bird-walkthrough.html' | relative_url }}" title="Interactive Bird Walkthrough" frameborder="0" scrolling="no" height="1060px" width="100%"></iframe>
</div>

## Three Things to Check When Reading CBM Numbers

Putting our small models next to published ones, we kept tripping over the same three things. None of them is a mistake in any paper. They're places where a number means less than it looks like it means, or something slightly different.

Concept accuracy has a floor. On CUB, only 20.4% of the test concept labels are positive. A model that answers "absent" to all 112 concepts, without ever opening the photo, scores 79.6%, and guessing each concept's most common training value scores 81.9%. So Koh et al.'s 96.9% for the joint model <d-cite key="koh2020concept"></d-cite> is really about fifteen points above a floor, and those fifteen points are honest work. CEBaB's floor sits much lower. "Unknown" for every aspect gets 38.0%, the per-aspect majority 46.3%, and our concept model's 75.4% is nearly thirty points clear of it. Comparing concept accuracy across the two datasets without the floors would be comparing heights measured from different steps. Balanced accuracy or F1 next to plain accuracy fixes most of this, and so does just printing the floor.

<div class="l-page">
{% include figure.liquid path="assets/img/2027-04-30-cbm-evolution-walkthrough/fig_floor_cub_cebab.png" class="img-fluid d-block mx-auto" alt="Dot plots compare concept-accuracy reference points on CUB and CEBaB." %}
<div class="caption">Our checks on CUB (Koh et al.'s processed concept labels) and CEBaB. The two panels don't share an axis: CUB starts at 70%, CEBaB at 0%, so compare the printed numbers across panels.</div>
</div>

Ask what λ multiplies. One number balances the concept loss against the task loss in joint training, and papers don't agree on what it's attached to. Koh et al. sum the binary cross-entropy over all 112 concepts, multiply by λ = 0.01, and divide the whole loss by 1 + λK <d-cite key="koh2020concept"></d-cite> ([Koh et al.’s loss code](https://github.com/yewsiang/ConceptBottleneck/blob/master/CUB/train.py#L114-L120)). CEM puts α = 5 on the mean over concepts <d-cite key="espinosazarlenga2022cem"></d-cite> ([CEM’s loss code](https://github.com/mateoespinosa/cem/blob/d67716cf8435/cem/models/cbm.py#L226)). Put on the same footing, that's a weight of about 1.12 on the mean concept loss for Koh and 5 for CEM, roughly four and a half times more, and you'd never guess it from "λ = 0.01" and "α = 5" sitting side by side. Our own loss sums over four aspects, so the weak joint model from Era 1 (λ = 0.05) is really putting 0.2 on the mean. That's the model whose concepts barely beat the majority rule and whose accuracy fell by a third once we corrected them. A short note on whether the concept loss is summed or averaged, with K and the weight, would save readers the arithmetic.

Check what the true concepts can decide. An intervention curve climbs as a human fixes concepts, and its last point is tempting to read as "what perfect concepts give you". On CUB that last point sits close to 100%, partly for a reason that's easy to miss. Koh et al. clean the attributes per species: an attribute counts as present for a species if most of its photos show it, and every photo then inherits its species' vector. We counted what that leaves. There are exactly 200 concept vectors in training, one per species, and the test set contains no new ones, so a plain lookup table from concepts to species is right 100% of the time. Koh et al. describe the cleaning themselves <d-cite key="koh2020concept"></d-cite>. What it does to the top of the curve is the part we'd point out.

CEBaB is the opposite case. From the true aspects, a linear head gets 50.1% of the ratings right and a lookup table 46.7%. Training has 228 distinct aspect vectors, and 27 test vectors were unseen in training. The lookup treats a missing label as a separate value. Neither predictor reliably recovered the exact star rating from those four aspects. Knab et al. list completeness as an open problem and name CUB's annotation bias without measuring it; these two numbers are one way to measure it.

{% include figure.liquid path="assets/img/2027-04-30-cbm-evolution-walkthrough/fig_true_concept_ceiling.png" class="img-fluid d-block mx-auto" alt="CUB species lookup reaches 100%. A CEBaB linear head reaches 50.1%, and lookup reaches 46.7%." %}
<div class="caption">Our checks: rating or species accuracy when every concept is set to its true value. CUB uses Koh et al.'s processed concepts; CEBaB uses a linear head on the true aspects (50.1%) and reports lookup accuracy separately (46.7%).</div>

The same 50.1% is useful for reading our CEM, whose curve ends at 59.4%, 9.3 percentage points above the linear head evaluated on the true aspects. That's possible because a corrected CEM aspect becomes that label's embedding, and the embedding is still computed from the review. Even after the human has spoken, some of the text is still talking to the head.

## Beyond Birds: Other Modalities

Birds and restaurant reviews carry most of this post because CUB and CEBaB come with concept labels. The idea has travelled a lot further than that, and in a few places an intervention stops looking like a click.

Our favourite is Pong. Delfosse et al. built SCoBots, reinforcement-learning agents whose concepts are game objects and the relations between them, such as how far apart two paddles are vertically <d-cite key="delfosse2024scobots"></d-cite>. Their agents learned to track the enemy paddle instead of the ball, which works fine, because the enemy paddle follows the ball. Importance maps for ordinary deep agents lit up the player, the ball and the enemy, the kind of reasonable-looking map Era 0 was worried about. Then the authors hid the enemy, and deep agents and SCoBots alike collapsed to the level of a random policy. With SCoBots they could take the enemy out of the objects the agent is allowed to look at, and the agents built that way played both versions.

Forest et al. predict how many cycles a turbofan engine has left <d-cite key="forest2025prognostics"></d-cite>. The concepts are the wear on four components (the fan, the high-pressure compressor, and the high- and low-pressure turbines), and the label is a number, the remaining useful life. In their experiment, the intervention simulates an engineer inspecting the engine. When a component's concept crosses 0.5, an engineer checks it, and if the damage is real, the concept is set to 1 for that cycle and every cycle after, since a turbine doesn't heal. In their Fig. 3, that one correction drags the predicted remaining life down toward the true curve.

{% include figure.liquid path="assets/img/2027-04-30-cbm-evolution-walkthrough/forest2025_fig3.png" class="img-fluid d-block mx-auto" alt="Estimated turbine wear and remaining useful life before and after an inspection confirms a fault." %}
<div class="caption">Image credit: Forest et al. (2025), Fig. 3. Left: the predicted wear of the low-pressure turbine, and the cycle where it first crosses 0.5. Right: remaining useful life, true (green), predicted (blue), and predicted after the inspection confirms the fault (red).</div>

In generative models the intervention turns into a dial. Ismail et al. put a concept bottleneck layer inside GANs, VAEs and diffusion models (CBGM) <d-cite key="ismail2024cbgm"></d-cite>, with some extra unlabelled units kept orthogonal to the named concepts, and steer the output by setting concepts. In some of their settings that's ten times more effective than the baselines. CB-AE gets a similar effect after the fact, on generators that are already trained and with little concept supervision <d-cite key="kulkarni2025cbae"></d-cite>. The CBGM authors later scaled the layer into protein language models <d-cite key="ismail2025cbplm"></d-cite>. CB-pLM goes up to 3 billion parameters and over 700 concepts, the largest CBMs trained so far by their count, and when you raise the helix fraction, the protein it generates grows helices. For text, CB-LLM puts a bottleneck into LLMs for both classification and generation, and uses it to catch toxic prompts and to steer or unlearn concepts <d-cite key="sun2025cbllm"></d-cite>.

{% include figure.liquid path="assets/img/2027-04-30-cbm-evolution-walkthrough/cbplm2025_fig1.png" class="img-fluid d-block mx-auto" max-width="75%" alt="Examples of generated protein structures after changing the target fraction of helices, sheets, or turns." %}
<div class="caption">Image credit: Ismail et al. (2025), Fig. 1. Raising one structure concept (helix, sheet or turn fraction) changes the protein CB-pLM generates.</div>

The rest are shorter. TabCBM brings concepts to tabular data, where nobody hands you named attributes, and learns them from partial concept labels or none at all <d-cite key="espinosazarlenga2023tabcbm"></d-cite>. MM-CBM puts two concept bottleneck layers into CLIP for zero-shot classification and retrieval <d-cite key="shi2025mmcbm"></d-cite>. And Koh et al.'s own paper had a second dataset sitting next to the birds the whole time: knee X-rays from the Osteoarthritis Initiative, where the concepts are findings a radiologist grades and the label is how bad the arthritis is <d-cite key="koh2020concept"></d-cite>.

## A Map of CBMs: Five Questions

After seven eras the names start running into each other, so here's the map we used to keep them apart. It asks any CBM five questions: where the concepts come from, what sits inside c, how it's trained, how c becomes y, and what a human can do to it. Follow the numbers rather than the layout; box 5 is up in the top row, beside the concepts it acts on. Under each question are the answers the eras gave, with a few models for each. Most papers in this post change one answer and leave the other four roughly where Koh et al. put them.

Question 1 is really two questions, and Knab et al. pull them apart <d-cite key="knab2026bottle"></d-cite>. One is which concepts to use and what they mean (concept semantics). The other is how the model finds them in the input (concept grounding). The label-free models of Era 4 changed the first. VLG-CBM and the grounded models of Era 5 changed the second and kept an LLM-written concept list for the first. Our own label-free and grounded runs differ only in grounding, with the same eight prompts scored against the whole review or against one clause, and that alone turned the rude waiter from good service into bad.

<div class="l-page">
{% include figure.liquid path="assets/img/2027-04-30-cbm-evolution-walkthrough/fig_compass.png" class="img-fluid d-block mx-auto" alt="A map categorizes CBMs by concept source, representation, training, prediction, and intervention." %}
<div class="caption">Five questions to ask of any CBM, with the answers the eras gave and a few models for each. Read the boxes by their numbers. Three models in the boxes aren't discussed in the text: HybridCBM <d-cite key="liu2025hybridcbm"></d-cite>, SSCBM <d-cite key="hu2025sscbm"></d-cite> and XBM <d-cite key="yamaguchi2025xbm"></d-cite>. Image credit: ours.</div>

<p><a href="{{ 'assets/img/2027-04-30-cbm-evolution-walkthrough/fig_compass.png' | relative_url }}">Open the five-question CBM map at full size</a>.</p>
</div>

Here are the six models we trained on CEBaB, placed on the map:

|                       | 1. Concepts from                   | 2. Inside c                           | 3. Training                                           | 4. c → y | 5. A human can           |
|-----------------------|------------------------------------|---------------------------------------|-------------------------------------------------------|----------|--------------------------|
| Independent CBM       | CEBaB aspect labels                | 3 probabilities per aspect            | independent                                           | linear   | set an aspect            |
| Joint CBM, λ = 0.05 on the sum | CEBaB aspect labels                | 3 probabilities per aspect            | joint, weak concept loss                              | linear   | set an aspect            |
| CEM                   | CEBaB aspect labels                | 3 embeddings per aspect, mixed        | joint, random corrections while training              | linear   | set an aspect            |
| Label-free            | 8 written prompts, whole review    | 2 similarity scores per aspect        | post hoc, only the head trained                       | linear   | not tested               |
| Grounded              | same prompts, best-matching clause | 2 similarity scores per aspect        | post hoc, only the head trained                       | linear   | not tested               |
| Correlated            | CEBaB aspect labels                | probabilities + one shared covariance | covariance fitted afterwards on the independent model | linear   | set one, update the rest |

Column 4 says "linear" all the way down. We never touched that question, and the map makes it obvious.

Other maps exist, and they're more thorough. Poeta et al. <d-cite key="poeta2023survey"></d-cite> cover concept-based explainability as a whole, post-hoc methods included, in nine categories. Knab et al. sort over a hundred CBM papers into four modules of the pipeline: input, concept, output and training. Wang et al. <d-cite key="wang2026cbmsurvey"></d-cite> use four dimensions (concept acquisition, decision making, intervention and evaluation), and Sinha and Zhang <d-cite key="sinha2025risks"></d-cite> collect the risks and limitations. Ours is smaller on purpose. It has no box for evaluation, which Wang et al. do have; the nearest thing we offer is the Three Things section above.

## Further Discussion

We started with the purple pen in a lesion image, then we promised a fix: _change the concept and watch the answer_. Six years of papers later, can a doctor do that and trust what comes back? Not yet. The reasons fall into two groups.

- First, some models give information a path around the named concepts. Even when the scores are the only path, they can carry more than their names suggest. The question worth asking is whether the leak changes what a correction does.
- Second, a correction does not always do what the interface suggests. In our global-covariance baseline, telling the model that the food was excellent shifted its service judgment from slightly negative to slightly positive, even though the review called the waiter rude. A model can report its concepts honestly and still be wrong about what changing one of them means.

Both groups raise a question about the person doing the correcting. Many intervention evaluations assume the expert supplies the correct concept value. Real experts can make mistakes. Models that hand a concept back to a person when they cannot judge it are at least built for an expert who might be wrong <d-cite key="pugnana2025deferring"></d-cite>. Would doctors using an editable bottleneck make better decisions on the same cases than doctors using a saliency map? Helping a person read and fix the model is the whole point of a bottleneck. That is the gap we would most like to see filled.

All of this boils down to a five-point checklist. Keep it handy the next time you read a CBM paper or write one:

- Demand a balanced metric or calculate the majority-class baseline yourself.
- Check whether the concept loss is summed or averaged, and look for both the number of concepts and the weight.
- Train a classifier directly on the ground-truth concepts before interpreting the upper end of an intervention curve.
- Evaluate concept edits on inputs the model didn't see during training.
- Check whether each concept actually draws on the part of the input its name describes.

Knab et al. raise the possibility of a bottleneck that exists only when somebody asks for it <d-cite key="knab2026bottle"></d-cite>. It is a strange thought after six years of making the bottleneck tighter. If the concepts are built on request, we also need to ask who is asking and what they will do with the answer. We think that is the better question.
