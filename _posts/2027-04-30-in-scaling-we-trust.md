---
layout: distill
title: In Scaling We Trust?
description: "Much of the methodological literature on scaling laws focuses on how to obtain better estimates, but a somewhat different question has received less systematic attention: what evidence do we need to justify the conclusions we draw from these estimates? In this post, we revisit several fundamental concepts from statistical modeling to better understand what our scaling-law experiments allow us to conclude. Using four empirical case studies, we demonstrate why commonly used assessments can give reassuring results while failing to reveal consequential errors. We bring these statistical concepts and empirical findings together to discuss which assessments researchers should prioritize and what their results do and do not establish."
enable_math: true
_styles: >
  d-article blockquote { font-size: 1rem; font-style: normal; color: inherit; }
  d-article blockquote p, d-article blockquote li { font-size: inherit; }
date: 2027-04-30
future: true
htmlwidgets: true

# Anonymous for review. Real authors go here at camera-ready only.
authors:
  - name: Anonymous

# must be the exact same name as the blogpost
bibliography: 2027-04-30-in-scaling-we-trust.bib

toc:
  - name: "Defining scaling law reliability"
  - name: "Part I: SparkNotes from Stats 101, Scaling Laws Edition"
    subsections:
      - name: "1. Identifiability"
      - name: "2. Inferential validity"
      - name: "3. Model validity"
      - name: "Putting the pieces together"
  - name: "Part II: When scaling-law conclusions go wrong"
    subsections:
      - name: "Case 1: Finding an effect that isn't there"
      - name: "Case 2: An exceptionally good fit recommends a poor training configuration"
      - name: "Case 3: Small residuals, large prediction errors"
      - name: "Case 4: When we'd be better off not fitting a scaling law"
  - name: "Part III: Practical guidance in scaling law evaluation"
    subsections:
      - name: "Specify the type of conclusion before any fitting"
      - name: "Which assessments should we prioritize?"
      - name: "How can we perform these assessments?"
      - name: "What should we do if our assessments give us reason for concern?"
  - name: "Related Work"
    subsections:
      - name: "Concluding remarks"
  - name: "Appendix"
    subsections:
      - name: "General fitting procedure"
      - name: "General uncertainty estimation procedures"
      - name: "Appendix A: Motivating example"
      - name: "Appendix B: Case 1"
      - name: "Appendix C: Case 2"
      - name: "Appendix D: Case 3"
      - name: "Appendix E: Case 4"
---


> *The machine learning community has made remarkable progress in its quest to fit the world's most complex functions. Yet some of our most consequential conclusions come from fitting remarkably simple functions, and we seem to have forgotten a few basic principles about how they should be used.* 

Scaling laws have become one of the primary tools through which we study large language models. We use them to investigate how architectural choices, training objectives, and data affect learning; to establish which properties of models change with scale; and to predict the outcomes of experiments that are too expensive to conduct. Beyond their role in scientific inquiry, scaling laws have informed some of the largest computational investments in the history of machine learning.


Much of this research follows a common protocol: we train a ladder of relatively small models, fit a simple function to their evaluation results, and use the resulting fit to draw conclusions that go beyond the experiments we have conducted. A difference between two fitted exponents becomes evidence that an architectural modification changes how loss scales; the intersection of two fitted curves becomes evidence that one training method will eventually outperform another; and the minimum of a fitted function becomes a recommendation for how to allocate a compute budget. These conclusions can have considerable consequences. They become premises of subsequent research and inform the design of experiments orders of magnitude more expensive than those from which they were drawn. The compute-allocation recommendations of Kaplan et al. <d-cite key="kaplan2020"></d-cite>, for instance, influenced the training of GPT-3 (<d-cite key="brown2020"></d-cite>), while scaling law experiments at Meta informed the choice to train a 405B parameter model with a compute budget of approximately $$3.8 \times 10^{25}$$ FLOPs (<d-cite key="dubey2024"></d-cite>). 

Given the weight we place on these conclusions, one might expect considerable care to be taken in establishing their reliability. Yet there is growing evidence that the statistical rigor with which we conduct and evaluate scaling-law analyses often falls short of what these conclusions' consequences warrant. Kaplan et al. <d-cite key="kaplan2020"></d-cite> report no standard errors for the exponents underlying their recommendations for allocating training compute. Hoffmann et al. <d-cite key="hoffmann2022"></d-cite> report an interval of 0.454 to 0.455 for one of their compute-allocation exponents, which Besiroglu et al. <d-cite key="besiroglu2024"></d-cite> later showed was implausibly narrow: "intervals this narrow would require over 600,000 experiments". In their survey of scaling law studies, Li et al. <d-cite key="li2025"></d-cite> found that most papers "do not report validating the scaling law in any meaningful way".

**Is there actually a problem?** It is one thing to point out shortcomings in the statistical protocol used by most scaling-law analyses; it is another to show that these shortcomings can lead us to draw incorrect conclusions. In this post, we use publicly available language model training runs to demonstrate how easily this can happen. Using commonly-employed and seemingly reasonable procedures, we can:

* Find statistically significant coefficients for 92% of a set of placebo variables that, by construction, could not have affected the models' losses.
* Obtain a scaling-law fit with a residual error of just 0.04% using an experimental design that nevertheless leads us to recommend less than half the reference estimate of the compute-optimal token count at three held-out compute budgets.
* Make more than four times as many incorrect choices between training data recipes by extrapolating scaling laws as we would by simply comparing the performance of the smaller models.


Machine learning is hardly the first field to encounter difficulties when trying to draw conclusions from simple mathematical models of complex systems. In physics and systems biology, for example, a substantial body of work investigates what we can learn about a system from fitting a simple mathematical model to a set of experiments. One important finding from this literature is that experiments can strongly constrain some predictions of a model while providing remarkably little information about its individual coefficients or other predictions. The reliability of the conclusions we draw from a model thus cannot be assessed solely by how well it fits our observations. The same lessons apply to scaling laws. Evidence that a scaling law describes a set of training runs well is not necessarily evidence that it can accurately predict the loss of a larger model, tell us which training method will be superior at a larger scale, or determine the optimal allocation of training compute. 

**So what should we be checking?** We should start by considering the conclusion we intend to draw: which quantities do we need to estimate reliably, under which conditions, and with what degree of accuracy or precision. We can then consider what might prevent our scaling-law analysis from providing sufficiently reliable estimates of these quantities. Distinguishing between these potential problems is useful because they require different forms of evidence to detect and different approaches to resolve. Fortunately, many of these problems are well understood in statistical modeling, and many of the tools we need to assess them already exist.  Our objective here is to establish how we can use this body of knowledge to assess the particular conclusions we draw from scaling laws. 

We start by introducing three concepts from statistical modeling that help us distinguish different aspects of the reliability of a conclusion drawn from a scaling law: identifiability, inferential validity, and model validity. We then consider four common uses of scaling laws: establishing that a variable affects how loss scales, determining a compute-optimal training configuration, predicting the loss of a larger model, and selecting a training recipe for a larger model. For each, we use publicly available training runs to examine when the conclusions drawn from scaling laws are supported by the experiments and when they are not, and what checks researchers could perform to distinguish between these cases. We conclude with practical recommendations organized by the types of conclusions we intend to draw from a scaling law. 

> If you'd rather see what can go wrong in practice before refreshing your statistics background, feel free to jump straight to [Part II](#part-ii-when-scaling-law-conclusions-go-wrong). We've structured the post so that you can read the empirical cases first and refer back to the relevant statistical concepts as needed.

**Glossary.** We'll use the following terms throughout this post:
* **Model:** We use this word both for the language <span style="color: orange;">models</span> whose losses we analyze and for the statistical <span style="color: green;">models</span> we fit to those losses. Going forward, we use orange and green, respectively, to distinguish the two meanings.
* **Quantity of interest:** The thing we're trying to estimate. This could be (among other things) a scaling exponent, the loss of a larger <span style="color: orange;">model</span>, the difference in loss between two training recipes, or the optimal number of training tokens for a given compute budget.
* **Formula:** The scaling law form, before its coefficients have been estimated. Common examples include the formulas of Kaplan et al. <d-cite key="kaplan2020"></d-cite> and Hoffmann et al. <d-cite key="hoffmann2022"></d-cite>.
* **Set of (<span style="color: orange;">model</span>) runs:** The training runs whose loss measurements are used for estimating our scaling law coefficients. Each run may contribute measurements from multiple checkpoints.
* **Fit:** The set of values that we estimate as the coefficients in our scaling law formula.
*  **Estimate:** The value of a quantity of interest obtained from a fit.

## Defining scaling law reliability 
Before subjecting you to statistical concepts, let's motivate why we need them. We consider an example that illustrates why establishing the reliability of a scaling law is not as straightforward as it might initially seem.

> ### Motivating example: What does it mean for a scaling-law fit to be reliable?
> Suppose we just trained a scaling ladder: 42 training runs covering six <span style="color: orange;">model</span> sizes between 5M and 57M parameters, with seven random seeds per size and about 50 checkpoints per run. 
> To the losses, we fit a standard scaling law: 
>  $$L(N,D)=E+AN^{-\alpha}+BD^{-\beta} \tag{1}$$ 
>  Here, $$L(N,D)$$ describes the typical loss of a <span style="color: orange;">model</span> with $$N$$ parameters trained on $$D$$ tokens, under a particular training setup. The coefficients $$A$$ and $$B$$ indicate the magnitude of the contributions of <span style="color: orange;">model</span> size and training tokens to loss, while $$\alpha$$ and $$\beta$$ govern how quickly these contributions decrease as we increase $$N$$ and $$D$$, respectively. $$E$$ represents asymptotic (a.k.a. irreducible) loss predicted by the formula as both <span style="color: orange;">model</span> size and training tokens tend to infinity. 
>
> We are responsible scientists, and before acting on any conclusions drawable from the estimates in the resulting fit, we ask: *How reliable is this fit?* 
>  
>  Let's consider some approaches to assessing (un)reliability, which we provide illustrations of in the figure below:
> * **Bootstrapped standard error estimate (checkpoint resamples).** We repeatedly sample from our per-checkpoint measurements with replacement, refit the scaling law, and compute the quantity we are interested in for each fit. The standard deviation of these estimates gives us an uncertainty estimate under the assumption that individual checkpoint measurements are independent observations (e.g., <d-cite key="olmohybrid2026"></d-cite>). 
> * **Bootstrapped standard error estimate (run resamples).** We instead resample entire training runs, keeping all checkpoints of a run together. We sample seven runs with replacement within each <span style="color: orange;">model</span> size and refit the scaling law. The resulting standard error estimates how much our estimate would vary if we trained the same configurations with new random seeds.
> * **Sensitivity to <span style="color: orange;">model</span> size selection.** We repeatedly refit the scaling law, each time excluding all runs of one <span style="color: orange;">model</span> size, and examine how much our estimates change. This tells us how sensitive our estimates are to the particular set of <span style="color: orange;">model</span> sizes we have chosen to train (cf. <d-cite key="mcleish2025"></d-cite>).
> * **Range of estimates across near-optimal fits.** We look for other sets of coefficient values that fit our observations almost as well as our original fit, allowing the fitting objective to increase by at most a specified amount. We examine how much our estimate of the quantity of interest varies across these fits.  The range of resulting estimates tells us how much our estimate could change while still fitting our observations almost optimally (e.g., <d-cite key="mlodozeniec2026"></d-cite>).
> * **Fit residuals.** We compute the differences between the losses predicted by our fitted scaling law and the losses measured at the checkpoints used to fit it. These tell us how closely the fitted formula describes our observed losses (e.g., <d-cite key="besiroglu2024"></d-cite>).
>* **Prediction errors on held-out larger <span style="color: orange;">models</span>.** We fit the scaling law to a subset of the smaller <span style="color: orange;">models</span> and compare its predictions for the larger <span style="color: orange;">models</span> with their observed losses. This tells us how accurately the formula extrapolates over the ranges of <span style="color: orange;">model</span> sizes we can test (e.g., <d-cite key="alabdulmohsin2022,choshen2025"></d-cite>). 
>
> {% include figure.liquid path="assets/img/2027-04-30-in-scaling-we-trust/fig1_how_statistics_are_computed_blog.png" class="img-fluid" %}
>  
> Each of these approaches tells us something different about the scaling law fit.  By resampling our training runs, we can estimate how much our prediction would vary had we trained the same configurations with different random seeds. By leaving out <span style="color: orange;">model</span> sizes, we can assess how much our prediction depends on the particular configurations we chose to train. By examining near-optimal fits, we can assess how much our prediction could change without appreciably worsening the fit to our observations. 
> 
> Most of these statistics are useful in their own right, but they are *not* interchangeable. Let's say we are interested in predicting the loss of a larger <span style="color: orange;">model</span> and want to estimate how far off we can expect our prediction might be from the loss we'd observe at the target configuration. Could we use one of the bootstrapped standard error estimates above? We shouldn't, and an analogy can help to see why this is the case.  Consider fitting a growth curve to a child’s monthly height measurements up to age ten. Resampling those measurements can tell us how much our prediction of their height at eighteen varies with the measurements used for fitting. It *cannot* tell us whether our curve extrapolates well to other ages, e.g., whether it adequately accounts for puberty. In using the bootstrap resample, we are estimating a different quantity from the one we ultimately care about.
> 
> The mismatch between these two error estimates can be seen empirically as well. We fit the scaling law above to the 42 seed-variation runs of Porian et al. <d-cite key="porian2024"></d-cite> on RefinedWeb, which (not so coincidentally) have the specifications described at the beginning of the example. Our fitted formula predicts a loss of 2.93 for a 1B parameter <span style="color: orange;">model</span> trained on 20B tokens. Our checkpoint-level bootstrap gives a standard error of 0.017, which would give us a seemingly reassuring nominal 95% interval of [2.90, 2.97]. We can examine whether intervals constructed in this way give us a good indication of prediction accuracy by fitting the scaling law to subsets of our smaller <span style="color: orange;">models</span> and predicting the losses of the remaining larger ones. Only two of the six observed losses fall within their corresponding intervals.<d-footnote>We fit to the three, four, and five smallest sizes and predict the remaining three, two, and one larger sizes, respectively. The three smallest sizes are trained to approximately 20 tokens per parameter, whereas the larger sizes for which we predict model losses are trained to 200. These predictions therefore involve extrapolation in both <span style="color: orange;">model</span> size and tokens per parameter. See Appendix A.</d-footnote> Evidently, the variation in our predictions across bootstrap resamples is not a good proxy for our prediction errors.



The above example hopefully evinces: which of these statistics we should turn to depends on the quantity we are estimating and the conclusion we intend to draw. The same scaling law fit might accurately predict the loss of a larger <span style="color: orange;">model</span> but give a poor estimate of its compute-optimal training configuration. Even the accuracy we require of a loss prediction depends on its intended use. An error of 0.05 might be perfectly acceptable if we are predicting the approximate performance of a larger <span style="color: orange;">model</span>. If we are comparing training recipes whose losses differ by only 0.01, however, even a small difference in the prediction errors for the two recipes could lead us to select the wrong one.
 

So rather than asking whether a scaling-law fit is reliable, we should be asking whether we have sufficient evidence for the particular conclusion we intend to draw from it. This post aims to give guidance on how to answer that question.




## Part I: SparkNotes from Stats 101, Scaling Laws Edition
> Here we use three concepts from statistical modeling—identifiability, inferential validity, and model validity—to organize the different properties we might need to prioritize in a scaling law fit. We explain how each property can be assessed. 


Let's take a step back. Scaling laws are just simple statistical <span style="color: green;">models</span>: we posit a functional relationship, estimate its parameters from a finite set of noisy observations, and use the resulting <span style="color: green;">model</span> to make statements about quantities that we have not directly measured. 
This protocol has been around for decades, if not centuries. In fact, it's the basic framework in which most of us were taught machine learning. 
So we don't need to reinvent the wheel. 
We just need to pull out the textbooks collecting dust on the shelf and flip to the relevant pages. 
Heck, we'll make it easy for you and give the SparkNotes on those pages right here! 


As we saw in our motivating example, different statistical checks tell us different things about the reliability of a scaling-law analysis. To understand when these checks are useful, it helps to understand the underlying statistical concepts. We focus on three that are particularly relevant to scaling laws: identifiability, inferential validity, and model validity. Each helps explain how a scaling-law analysis can fare well under one assessment and nevertheless lead to an incorrect conclusion. Understanding these concepts will also allow us to draw more general lessons from the particular instances of scaling-law failures we encounter in Part II.

### 1. Identifiability

**We must consider not just whether the law fits, but also whether the experiments constrain the particular quantity we're going to use.**

<div style="background: rgba(108, 99, 255, 0.10); border-left: 4px solid #6c63ff; padding: 1em 1.2em; margin: 1.5em 0; border-radius: 4px;" markdown="1">
    
A quantity is **identifiable** under a given formula and experimental design if different values of it necessarily imply different distributions of our observations. In practice, our observations are finite and noisy: we also need them to constrain the quantity sufficiently well for our intended conclusion.
</div>

A scaling-law fit is used to estimate a quantity: an exponent, the predicted loss of a larger <span style="color: orange;">model</span>, or the token count that is recommended for a compute budget. The quantity we're interested in estimating needs to be sufficiently constrained by our experimental design. Otherwise, we cannot trust our estimate: the fitted value is one of several values that are compatible with the formula we're fitting and the <span style="color: orange;">model</span> runs, and each could lead us to a completely different conclusion.

This phenomenon has been studied extensively in physics and systems biology, where many nonlinear <span style="color: green;">models</span> have been found to exhibit a property known as *sloppiness*<d-footnote>Sloppiness and non-identifiability are closely related but not equivalent concepts. The former concerns the relative sensitivities of a <span style="color: green;">model</span> to changes in different combinations of its coefficients; the latter concerns whether the observations sufficiently constrain the quantity of interest (<d-cite key="chis2016"></d-cite>).</d-footnote> (<d-cite key="brownsethna2003,gutenkunst2007"></d-cite>). The behavior of these <span style="color: green;">models</span> is highly sensitive to changes in some combinations of coefficients (the *stiff* directions) and remarkably insensitive to changes in others (the *sloppy* directions). Thus, even when changing any one coefficient considerably worsens the fit, changing several coefficients together can leave the fit virtually unchanged. Whether this poses a problem for us depends on how much the quantity we are interested in changes as we move along these poorly constrained directions.

* **Identifiability is a property of three things  *together*: the quantity, the formula and the set of <span style="color: orange;">model</span> runs.** It is not a property of a scaling law formula or the runs alone. The coefficients of a given formula can be identified by one set of runs but not by another. Similarly, the same set of runs can identify one quantity but not another. We need not identify every coefficient if the quantity we are interested in depends primarily on combinations of coefficients that are well constrained by our experiments. 
* **Small residuals of a particular fit do not establish identifiability.** Residuals are computed from our specific set of runs, and two sets of coefficient values can give the same losses there but different losses for runs at different <span style="color: orange;">model</span> sizes or token counts.
* **A quantity can be identifiable in principle but not in practice.** Different values of a quantity may give different predictions for our runs, but these differences may be too small to distinguish given the noise in our observations. This is known as practical non-identifiability. For example, even if we vary the number of tokens per parameter across our runs, the range of values we consider may be too narrow to distinguish the separate effects of <span style="color: orange;">model</span> size and training tokens on loss (cf. <d-cite key="kricheli2026"></d-cite>).


> **Concrete Example.** Suppose we are fitting the Chinchilla scaling law form (Eq. 1). In every datapoint in our set of runs, the <span style="color: orange;">model</span> is trained with the same tokens per parameter ratio of 20.  For any set of coefficient values, a second set gives exactly the same loss at every fitted run: we take our first set of coefficients, exchange $$\alpha$$ and $$\beta$$ ($$\alpha' = \beta$$, $$\beta' = \alpha$$) and rescale A and B ($$A' = B / 20^{\beta}$$, $$B' = A \cdot 20^{\alpha}$$). The two sets therefore have the same residuals. 
> 
> Let's assume the first set of coefficients are those of Hoffmann et al. <d-cite key="hoffmann2022"></d-cite> ($$E$$ = 1.69, $$A$$ = 406.4, $$B$$ = 410.7, $$\alpha$$ = 0.34, $$\beta$$  = 0.28), with compute taken as $$6ND$$. The token count with the lowest loss at $$10^{21}$$ FLOPs is 91B under the first set of coefficients and 36B under the second set that we derived just above ($$E'$$ = 1.69, $$A'$$ = 177.5, $$B'$$ = 1125.4, $$\alpha'$$ = 0.28, $$\beta'$$  = 0.34). These runs therefore do not identify the recommended token count. Nor should we expect them to identify predictions for any runs with tokens per parameter ratios other than 20: at 100M parameters and 80 tokens per parameter, the two predicted losses differ by 1.2 percent. 
> 
> On the other hand,  the two sets of coefficients predict the same loss for every <span style="color: orange;">model</span> with a tokens per parameter ratio of 20, so for predictions *at this ratio*, this particular ambiguity in our coefficients does not pose a problem. Whether it matters depends on the quantity we intend to estimate. Note that the residuals gave us no indication of the problem because both sets of coefficient values led to fits with the same residuals.<d-footnote>When the number of tokens per parameter is fixed, the Chinchilla formula can be rewritten as a sum of two exponential decays in log <span style="color: orange;">model</span> size (plus a constant). Fitting sums of exponential decays is a classical example of a poorly conditioned fitting problem in physics and is commonly used to illustrate sloppiness (<d-cite key="brownsethna2003,transtrum2015"></d-cite>). Even beyond the exact symmetry we have demonstrated here, substantially different combinations of coefficients can give nearly indistinguishable curves over the range of our observations.</d-footnote>






### 2. Inferential validity
**Before drawing conclusions based on a scaling law estimate, we need to establish how much uncertainty there is in the estimate, and whether we have computed that uncertainty correctly.**

Suppose we fit scaling laws for two training recipes and find that recipe A is predicted to give a lower loss than recipe B at our target <span style="color: orange;">model</span> size. Even if we have run enough configurations to identify this difference, and even if our scaling law formula is correct, we do not necessarily have enough evidence to conclude that A is better. Had we trained the same <span style="color: orange;">models</span> with different random seeds, we might have obtained slightly different losses, fitted different coefficients, and reached the opposite conclusion.

Confidence intervals and hypothesis tests are tools for assessing whether the variation we could expect across repetitions of our experiments is large enough to call our conclusions into question. However, plugging in some numbers to compute a confidence interval or a p-value is not sufficient: the procedure used to compute it must itself be valid and relevant.

<div style="background: rgba(108, 99, 255, 0.10); border-left: 4px solid #6c63ff; padding: 1em 1.2em; margin: 1.5em 0; border-radius: 4px;" markdown="1">
 
  A procedure for drawing statistical conclusions is **inferentially valid** if it provides the guarantees it claims to provide. For example, a procedure for computing 95% confidence intervals should produce intervals that contain the true value of the quantity of interest in at least 95% of repetitions of the experiment. A hypothesis test at the 5% significance level should incorrectly reject the null hypothesis in at most 5% of repetitions when the null hypothesis is true.

</div>

Identifiability concerns how much information our experiments provide about a quantity under the assumed formula; inferential validity, on the other hand, concerns whether our statistical procedure correctly characterizes the uncertainty in its estimate.
    
There are several things to consider when assessing the validity of such a procedure:

* **Uncertainty must be estimated for the quantity we are interested in.**  If we want to determine whether two scaling exponents are different, it is not sufficient to compute the uncertainty in each exponent individually: we need to compute the uncertainty in their difference, accounting for how the two estimates vary together. Similarly, uncertainty in our estimate of a configuration's average loss across seeds is not the same as uncertainty about the loss of an individual training run.
* **We need to specify what varies across repetitions of our experiments.** Would we train the same configurations with different random seeds? Would we sample a new training dataset? Would we train a different set of <span style="color: orange;">model</span> sizes? Our estimates could vary considerably more across one type of repetition than across another. An uncertainty estimate with respect to one source of variation is not necessarily a good estimate with respect to the others.
* **The procedure must account for how the observations were obtained.** Loss measurements from checkpoints of the same training run are not independent. Other dependencies can arise when <span style="color: orange;">models</span> share a portion of their training or are evaluated on the same finite set of examples. Ignoring such dependencies can substantially overstate how much information our experiments provide.



> **Concrete example.** Suppose we fit a scaling law to 20 training runs with 50 checkpoints each. The losses at checkpoints of the same run are correlated: a run whose loss is unusually low at one checkpoint tends to have unusually low losses at subsequent checkpoints.
To illustrate the consequences of not accounting for this dependence in our uncertainty estimates, consider a simplified setting in which we know the shape of the loss curve and only need to estimate a constant offset. Suppose that each training run has a random offset shared by all its checkpoints, and that each checkpoint also has its own independent noise. 
>
> If these two sources of noise have equal variance, the 1,000 loss measurements provide about as much information for estimating the offset as 40 independent measurements would.
If we treat all 1,000 measurements as independent, we underestimate the standard error by a factor of approximately 5. Assuming Gaussian noise, our supposedly 95% confidence interval would contain the true value in only about 30% of repetitions of the experiment. The problem is not with the scaling law formula or the quantity we are estimating, but with how we compute its uncertainty.


The magnitude of an uncertainty estimate thus tells us nothing about its validity on its own. Recall, for instance, the implausibly narrow confidence intervals reported by Hoffmann et al. <d-cite key="hoffmann2022"></d-cite>, which Besiroglu et al. <d-cite key="besiroglu2024"></d-cite> traced to the optimizer stopping prematurely when refitting the scaling law during bootstrapping. Conversely, a wide confidence interval may be entirely valid but tell us that we have insufficient evidence to draw our intended conclusion.





### 3. Model validity

**We must consider not just whether we can estimate a quantity precisely under a given scaling law formula, but also whether the formula adequately describes the relationship we are interested in.**

Throughout the previous two sections, we have largely assumed that our scaling law formula correctly describes the relationship we are interested in. Even if we can estimate a quantity precisely under this assumption, we may still arrive at an incorrect conclusion if the assumed relationship is a poor approximation of the true relationship.

<div style="background: rgba(108, 99, 255, 0.10); border-left: 4px solid #6c63ff; padding: 1em 1.2em; margin: 1.5em 0; border-radius: 4px;" markdown="1">

A statistical <span style="color: green;">model</span> is **valid** for a particular use case if its assumptions about the relationship between the variables hold sufficiently well for that use case.
</div>

When we choose a scaling law formula, we make assumptions about how training variables relate to loss. For example, the Chinchilla scaling law assumes that the contributions of <span style="color: orange;">model</span> size and training tokens to loss are additive and that each follows a power law with a constant exponent. When we fit this formula, we estimate the coefficients that best describe a set of runs under these assumptions. We do not establish that the assumptions themselves are correct.

This is a different problem from the uncertainty arising from variation across our training runs. Repeating our experiments can reduce uncertainty in our estimates of expected loss, but it cannot eliminate errors arising from an inadequate formula. The latter source of error is commonly referred to as model discrepancy in the literature on statistical modeling of physical systems (<d-cite key="brynjarsdottir2014,white2016"></d-cite>).

* **Model validity is specific to the intended use of the scaling law.** A formula may accurately describe how loss decreases with compute up to $$10^{21}$$ FLOPs but give poor predictions beyond that. Similarly, it may give sufficiently accurate loss predictions to estimate the compute required to reach a target loss, but not to distinguish between two training recipes whose losses differ very little.
* **A good fit to the observed runs does not establish that the assumptions of the formula hold sufficiently well for our intended use.** Two different formulas can describe the observed losses almost equally well while making very different predictions for other configurations or implying different relationships between training variables and loss (cf. <d-cite key="alabdulmohsin2022"></d-cite>).
* **Model validity is not just a concern when extrapolating to larger scales.** Suppose we fit a scaling law that assumes the effect of <span style="color: orange;">model</span> size on loss is the same for all data mixtures. If this assumption is wrong, we could reach incorrect conclusions about which mixture is best, even at <span style="color: orange;">model</span> sizes within the range of our experiments.
* **A scaling law describes a relationship within the experiments used to establish it, rather than necessarily a universal property of a training method.**  A scaling law fitted on <span style="color: orange;">models</span> trained with particular learning rates, batch sizes, and other hyperparameters need not describe the relationship that would hold if these were chosen differently. Porian et al. <d-cite key="porian2024"></d-cite>, for example, show that differences between the compute-optimal scaling laws of Kaplan et al. <d-cite key="kaplan2020"></d-cite> and Hoffmann et al. <d-cite key="hoffmann2022"></d-cite> can largely be explained by methodological choices concerning compute accounting, warmup duration, and hyperparameter tuning.

> **Concrete example.** Suppose we are interested in predicting the loss of a <span style="color: orange;">model</span> trained with $$10^{21}$$ FLOPs using runs at compute budgets between $$10^{18}$$ and $$10^{19}$$ FLOPs. Consider two possible relationships between loss and compute, where C is compute in units of $$10^{18}$$ FLOPs:
>
> $$L_1(C) = 2 + C^{-0.2}$$
>
> $$L_2(C) = 3C^{-0.057}$$
>
> Over the range of compute covered by our experiments, the two formulas give loss predictions that differ by less than 0.6%. Depending on the amount of noise in our observations, it could be very difficult to distinguish between them. At our target compute budget, however, the first formula predicts a loss of 2.25, while the second predicts a loss of 2.02—a difference of approximately 10%.
>
> The first formula assumes that loss approaches a nonzero value as compute increases; the second assumes that loss approaches zero. Over the range of our experiments, these different assumptions have little effect on the predicted losses. At larger scales, they have a considerable effect. Even if we could estimate the coefficients of either formula with very little uncertainty, we would still need evidence that the relationship described by that formula holds sufficiently well at our target compute budget. The precision of our coefficient estimates does not provide this evidence.





### Putting the pieces together

Hopefully, we can now better appreciate why the question we posed in our motivating example—*how reliable is our scaling-law fit?*—does not have a straightforward answer. Establishing whether our experiments sufficiently constrain a quantity of interest (identifiability), whether we correctly characterize the uncertainty in its estimate (inferential validity), and whether our formula adequately describes the underlying relationship (model validity) requires different forms of evidence. Further, evidence of one of these properties need not constitute evidence of another.

How much importance we should place on establishing each of these properties, and what evidence would be sufficient to establish it, depends on the conclusion we intend to draw from the scaling law, which we use the next section to demonstrate. In Part II, we illustrate this by examining four uses of scaling laws for which the quantities of interest and the statistical problems we encounter differ. In Part III, we return to these three considerations to discuss how they should inform our choice of assessments for different types of conclusions.



## Part II: When scaling-law conclusions go wrong
So far, we have discussed three reasons why a conclusion drawn from a scaling-law fit might be unreliable. But how easily can these problems arise in practice, and how can we tell when they have arisen?

We now consider four common uses of scaling laws. For each, we use publicly available <span style="color: orange;">model</span> ladders to demonstrate how a seemingly reasonable analysis can lead to an incorrect or insufficiently supported conclusion. We examine what went wrong in terms of the concepts introduced in Part I and, importantly, whether we could have known something was wrong before drawing the conclusion.


### Case 1: Finding an effect that isn't there

*Use case: Establishing the effect of a variable on <span style="color: orange;">model</span> loss.*

Suppose we want to understand whether the performance of a language <span style="color: orange;">model</span> depends on how its parameters are distributed across its layers, rather than just on its total number of parameters. One way to investigate this question is to train a set of <span style="color: orange;">models</span> with different combinations of width and depth and fit two scaling law formulas to their losses: one that accounts for <span style="color: orange;">model</span> width and depth and one that does not. If the inclusion of these variables significantly improves our fit, we might conclude that they matter beyond their contribution to parameter count.

How readily could such an analysis lead us to conclude that a variable has an effect when it does not?

#### Experimental setup and results
>
> **Problem.** We set out to investigate whether the width-to-depth ratio of a <span style="color: orange;">model</span> affects its loss beyond what is accounted for by its parameter count. To this end, we train a <span style="color: orange;">model</span> suite with different combinations of width and depth. To perform our analysis, we augment the Chinchilla scaling law (Eq. 1) with an additional term:
>
> $$\log L(N,D,r)=\log\left(E+AN^{-\alpha}+BD^{-\beta}\right)+k\log r \tag{2}$$
>
> where $$r$$ is the width-to-depth ratio. We test the null hypothesis that $$k=0$$, i.e., that the additional term does not contribute to describing loss under our chosen scaling law formula.<d-footnote>Although the placebo variables cannot have affected the observed losses, their coefficients need not be zero under a misspecified scaling law: an additional variable can improve the fit by compensating for systematic errors of the original formula.</d-footnote>
>
> **Training runs.** We use the training runs from the Gemstones paper (<d-cite key="mcleish2025"></d-cite>), which include 21 <span style="color: orange;">models</span><d-footnote>The original suite contains 22 <span style="color: orange;">models</span>. We exclude the <span style="color: orange;">model</span> with width 768 and depth 3 because its logged training records mix two learning-rate settings.</d-footnote> ranging from 50M to 2B parameters with varying width-to-depth ratios.  We make one modification to the data: rather than using the <span style="color: orange;">models</span>' actual widths and depths, we assign them fictitious ones. Concretely, we estimate trends relating width and depth to parameter count and add randomly reassigned deviations from the average widths and depths of similarly sized <span style="color: orange;">models</span>, leaving the observed losses unchanged (Appendix B). The resulting variables retain approximately the same relationship with parameter count as the real architectural variables. We refer to them as *placebo variables*. All checkpoints of the same run share a placebo variable. Since we assign the placebo ratios after training, they cannot have affected the observed losses. We would therefore not want our analysis to provide evidence that these variables matter for training. Note, however, that under a misspecified scaling law, a placebo variable can help account for systematic errors of the original formula and consequently have a nonzero coefficient. For each number of checkpoints per run that we consider (5, 20, or all available checkpoints), we repeat this random reassignment 300 times, using the same set of observed losses.
> 
> As an additional check, we also conduct a version of this experiment on simulated training runs. Explicitly, we use the Chinchilla scaling law with the coefficients reported by Hoffmann et al. <d-cite key="hoffmann2022"></d-cite> to simulate the losses for 200 suites of 20 runs per checkpoint setting, with <span style="color: orange;">model</span> sizes ranging from 10M to 1B parameters. To mimic the variation we would expect across training runs and checkpoints, we add a random offset shared by all checkpoints of a run and noise correlated between successive checkpoints. We assign each run a placebo variable independently of its <span style="color: orange;">model</span> size and loss. Unlike in the Gemstones experiment, here we generate new training runs for each repetition and know that the formula is correctly specified. The true coefficient of the placebo variable is therefore zero, and we would expect a well-calibrated test at the 5% significance level to reject the null hypothesis in approximately 5% of our simulated suites. This gives us a setting in which we can directly assess the false-positive rates of our tests.
>
> **Analysis.** In both suites, we test for an effect of the placebo variable using three statistical tests, each at a nominal significance level of 5%:
>
> - An F-test that treats each checkpoint as an independent observation.<d-footnote>The F-test compares the reduction in the sum of squared residuals from introducing a variable with the residual sum of squares of the augmented linearized formula divided by its residual degrees of freedom (an estimate of the residual variance under the usual assumptions). Its conventional reference distribution assumes independent observations, as does the checkpoint bootstrap of our motivating example. See Appendix B for the exact tests.</d-footnote>
> - A version of the F-test that adjusts the test statistic according to the estimated correlation between checkpoints of the same training run and uses the number of runs, rather than checkpoints, to determine its reference distribution.
> - A wild cluster bootstrap (<d-cite key="cameron2008"></d-cite>), in which we generate alternative sets of loss measurements under the null hypothesis, perturbing the residuals of each training run together rather than independently (see Appendix B).
>
>{% include figure.liquid path="assets/img/2027-04-30-in-scaling-we-trust/01_placebo_rejection_rates.png" class="img-fluid" %}
>
> **Results.** The results are pretty definitive. When using just five checkpoints per run on Gemstones, the first test rejects the null hypothesis for 42% of our placebo variables. When using all available checkpoints (approximately 214 per run), that number goes up to 92%. By using more loss measurements from exactly the same set of training runs but treating them as independent data points, we have obtained seemingly stronger evidence for the relevance of variables that cannot have affected the <span style="color: orange;">models</span>’ losses.
>
> The two tests that account for the dependence between checkpoints fare considerably better. With all available Gemstones checkpoints, they reject the null hypothesis for 9% and 3% of the placebo variables, respectively. On our simulated runs, their false-positive rates range from 4% to 8%, considerably closer to the intended 5% than the first test's rates of 35% to 57%.


**What went wrong?** This is primarily a problem of [inferential validity](#inferential-validity), as our simulations with a known null hypothesis demonstrate. Suppose a training run happens to have lower losses than predicted by our original formula. Since every checkpoint of that run has the same width-to-depth ratio, all of its residuals may suggest a similar association between the ratio and loss. Treating these checkpoints as independent observations counts this same run-level association as evidence for an effect many times. Although additional checkpoints can give us more information about how loss changes with training tokens, they do not provide the same information as additional training runs with different width-to-depth ratios.

{% include figure.liquid path="assets/img/2027-04-30-in-scaling-we-trust/case_1_checkpoint_viz.png" class="img-fluid" %}


**Could we have known something was wrong?** In this case, we could have identified the problem simply by examining the assumptions of our statistical test and how our observations were obtained. Our experiments demonstrate that accounting for within-run dependence can largely mitigate the problem. 

But are the alternative tests simply making it much harder to find an effect, whether it is there or not? Returning to the Gemstones runs, we now use the <span style="color: orange;">models</span>' actual width-to-depth ratios. The wild cluster bootstrap still finds statistically significant evidence for including the ratio variable ($$p=0.005$$ for each of the three checkpoint settings). Further, adding the actual ratio reduces the fitting objective by more than adding any of the 300 placebo variables at each checkpoint setting. These results provide further evidence for one of the findings of the Gemstones paper: parameter count alone does not fully account for the differences in loss between <span style="color: orange;">models</span> with different width-to-depth ratios (Appendix B).



**Is accounting for within-run dependence sufficient?**   Even if we correctly account for the dependence between checkpoints, a variable may appear to explain differences in loss simply because it compensates for errors of our original formula. Suppose, for instance, that our fitted formula systematically underestimates the losses of <span style="color: orange;">models</span> at some sizes and overestimates them at others. A variable whose value varies across <span style="color: orange;">model</span> sizes could help account for these errors. We investigate this possibility using the Porian et al. <d-cite key="porian2024"></d-cite> RefinedWeb and OpenWebText2 runs, which contain seven seeds per <span style="color: orange;">model</span> size When we assign one placebo value per <span style="color: orange;">model</span> size, the wild cluster bootstrap rejects the null hypothesis for 55–64% of the placebo constructions, compared with 3.5–7% when we assign placebo values independently across runs.<d-footnote>Since the wild cluster bootstrap independently flips the signs of the residuals of different training runs, it does not preserve systematic errors shared by runs of the same <span style="color: orange;">model</span> size.</d-footnote> To assess how much of this phenomenon could be explained by systematic errors of the original formula, we simulate losses using the Porian experimental design. Under a correctly specified scaling law, the rejection frequency for size-level placebo variables is approximately 4%. Adding systematic deviations equal to the mean errors at each size in the real runs increases this figure to 25% on RefinedWeb and 52% on OpenWebText2. Thus, at least part of the problem is thus one of [model validity](#model-validity): an apparent effect can be a byproduct simply of deficiencies in the original formula. See Appendix B for further details and two additional examples of problems that can arise when using scaling laws to establish scientific findings.

**Takeaway.** Before using a scaling law to establish a scientific finding, examine whether your statistical tests account for how your observations were obtained. In particular, do not treat losses from different checkpoints of the same training run as independent observations. Even when our statistical procedure is valid, finding that a variable significantly improves a fit does not establish the interpretation we give to its coefficient. We also need to consider whether our experiments sufficiently constrain the coefficient we intend to interpret ([identifiability](#identifiability)), and whether its value could arise from inadequacies in our original formula ([model validity](#model-validity)).




### Case 2: An exceptionally good fit recommends a poor training configuration

*Use case: Determining a compute-optimal training configuration.*

Suppose we have a compute budget for training a large language <span style="color: orange;">model</span> and want to determine how much of that budget to allocate to increasing <span style="color: orange;">model</span> size versus increasing the number of training tokens. A common approach is to train a set of smaller <span style="color: orange;">models</span>, fit the Chinchilla scaling law (Eq. 1), and use the fitted relationship to determine the <span style="color: orange;">model</span> size and token count that minimize loss under our compute constraint.

We have limited compute for our scaling law experiments. When deciding which smaller <span style="color: orange;">models</span> to train, we take a seemingly reasonable approach: train <span style="color: orange;">models</span> of increasing size, keeping the number of training tokens per parameter approximately constant. If the resulting scaling law describes these runs well, do we have a good basis for deciding how to allocate compute at a budget for which we have not trained <span style="color: orange;">models</span>?

#### Experimental setup and results
>
> **Problem.** Consider two developers with approximately the same compute budget for the scaling law experiment described above, but who allocate this budget differently:
>
> - The first developer trains <span style="color: orange;">models</span> at only the four lowest compute budgets (39 runs, $$6.45\times10^{20}$$ FLOPs in total), but considers several allocations of compute between <span style="color: orange;">model</span> size and training tokens at each budget.
> - The second developer trains one <span style="color: orange;">model</span> at each of the seven compute budgets (seven runs, $$6.30\times10^{20}$$ FLOPs in total), holding the number of tokens per parameter relatively constant (selecting the ratio closest to 20 on a logarithmic scale).
>
>{% include figure.liquid path="assets/img/2027-04-30-in-scaling-we-trust/case_2_compute_allocation_comparison.png" class="img-fluid" %}
>
> Both developers fit the Chinchilla scaling law to their respective sets of runs, minimizing the same Huber objective over residuals in log loss. They then determine the model size and token count that minimize the fitted loss at a fixed product $$N\dot D$$, set to the geometric mean of $$N\dot D$$ over the runs trained at that budget.
>
> **Training runs.** We use the training runs from Marin's Delphi scaling law experiments (<d-cite key="held2026"></d-cite>). For the AdamH training recipe, the suite contains 81 runs at seven compute budgets ranging from $$3\times10^{18}$$ to $$3\times10^{20}$$ FLOPs. At each budget, between 5 and 15 different combinations of <span style="color: orange;">model</span> size and training tokens were trained. This relatively extensive set of runs lets us mimic the scenario where we conducted considerably fewer experiments; we take subsets of the runs and see how well we could have estimated the compute-optimal configuration had we only trained that subset to fit our scaling law.
>
> **Analysis.** We first fit the Chinchilla formula to each developer’s complete set of runs (their *full-ladder fit*) to examine how well it describes their observed losses. To assess the accuracy of their recommendations, we evaluate each developer at the seven compute budgets in turn, excluding any runs at the target budget before fitting the formula (their *held-out-budget fit*). Developer 2 thus fits six of its seven runs at each target budget. Developer 1 fits to three of its four budgets for the four lower targets, and to all 39 runs for the three higher targets. Although the original ladders require approximately equal training compute, the reduced fitting sets need not. We want to answer two questions about their recommendations:
> - **How close are their recommended token counts to the optimum?** Since we have several runs at each compute budget, we can estimate the optimal token count directly from these runs, without having to model how loss scales with compute. Following the original Delphi analysis, we fit a quadratic to loss as a function of log token count at each budget and use its minimum as our reference optimum. We report the ratio of our developers' predicted optimal token count to this reference value: a ratio of 1 indicates perfect agreement, while a ratio of 0.5 indicates a recommendation to train on half as many tokens.
> - **How much worse is the configuration they recommend?** At each compute budget, we take the configurations that were actually trained and ask which one each developer would select based on their fitted scaling law. We report the difference between the observed loss of their selected configuration and the lowest observed loss at that budget. We call this difference the *loss penalty*. Unlike our first metric, this comparison relies entirely on observed losses. We use the same set of configurations at each target budget to estimate the reference optimum and evaluate both developers' recommendations.
>
> **Results.** 
>| Runs in the original ladder | Number of runs | Fit RMSE | Token count ratio (ideal: 1) | Maximum loss penalty (ideal: 0) |
>|---|---:|---:|---:|---:|
>| Developer 1: four lowest budgets, wide coverage | 39 | 0.24% | 0.93–1.01 | 0.007 |
>| Developer 2: one run per budget, near 20 tokens per parameter | 7 | **0.04%** | **0.38–0.91** | **0.092** |
>
> *Number of runs and fit RMSE refer to the original, complete, approximately compute-matched ladders. Fit RMSE is 100 times the root mean square residual in log loss. The token count ratio and maximum loss penalty summarize the seven held-out-budget evaluations, using coefficients fitted without runs at the respective target budget.*
>
> Developer 2’s full-ladder fit (seven runs) has considerably smaller residuals than developer 1’s full-ladder fit (39 runs). This apparent advantage does not translate into better recommendations when we evaluate the two experimental designs at held-out budgets.
> At three of the seven compute budgets, the corresponding held-out-budget fits for developer 2 recommend training on just 38–43% of our reference estimate of the optimal number of tokens, with an observed loss penalty of up to 0.092 (roughly 3% of the loss). In contrast, the first developer’s recommendations are within 7% of the reference optimum at every budget, including budgets up to ten times the largest budget it used for fitting.

**What went wrong?** To determine the compute-optimal configuration, we need to estimate how loss changes as we allocate a given amount of compute differently between <span style="color: orange;">model</span> size and training tokens. The second developer's experiments primarily tell us something else: how loss changes when we increase <span style="color: orange;">model</span> size and training tokens together. Despite spanning two orders of magnitude in compute, its runs provide little information about the relationship on which its recommendations depend. In fact, all seven of those runs have a higher tokens-per-parameter ratio than the reference optimum at their respective compute budgets. To obtain its recommendations, the second developer thus relies on the fitted formula to describe how loss varies across combinations of <span style="color: orange;">model</span> size and training tokens that are poorly represented in its experiments. The accuracy of the second developer’s recommendations thus depends on two properties that we discussed in Part I: whether its training runs provide enough information to determine the compute-optimal configuration under the chosen formula ([identifiability](#identifiability)), and whether the formula adequately describes how loss changes as we allocate compute differently between <span style="color: orange;">model</span> size and training tokens ([model validity](#model-validity)). Small residuals on the configurations the developer chose to train establish neither.

{% include figure.liquid path="assets/img/2027-04-30-in-scaling-we-trust/04_wide_vs_narrow_coverage_simple.png" class="img-fluid" %}



**Could we have known something was wrong?** Our second developer does not have access to the extensive set of runs that we used to evaluate its recommendations. They can, however, examine how well their own experiments cover the region of training configurations for which it is making recommendations, and how much those recommendations depend on the particular runs it chose to train. We consider two assessments that our developers could have performed using only their own training runs:


- **Coverage of the recommended configuration in our <span style="color: orange;">model</span> runs.** For each held-out-budget fit, we check whether the recommended tokens-per-parameter ratio lies within the range covered by the runs used for that fit. The second developer’s recommendations fall outside this range at every budget (recommended tokens-per-parameter ratios were 0.5–7.4, while all runs in the fitting data had ratios in the range 15–28); the first developer’s recommendations lie inside at every budget. We evaluate this check on 41 additional AdamH experimental designs. At held-out larger budgets, when outside the fitted range, the recommended token count is off by a (median) factor of 1.7, compared to 1.2 when inside the range. 
- **Sensitivity to the fitted budgets.** Starting from each developer’s full ladder, we exclude the runs at one budget at a time and refit the scaling law. At each of the seven target budgets, we compare the token counts recommended by all of these refits at that same target budget. For the first developer, the largest recommended token count is 1.00–1.06 times the smallest, depending on the target budget. For the second, this factor ranges from 1.3 to 3.5. This tells us how much the recommendation depends on which budgets were fitted, not whether it is accurate.

If these checks give us reason for concern, we could train a configuration near the recommendation at a budget we can afford and compare its observed improvement over a configuration we have already trained with the improvement predicted by our scaling law. For example, at $$3\times10^{19}$$ FLOPs, the second developer's full fit predicts an improvement in loss of 0.067 for the available configuration nearest its recommendation; the observed improvement is just 0.016. With just one additional training run at a compute budget it had already explored, our developer could have obtained evidence that their scaling law considerably overestimates the benefits of moving towards its recommended configuration.

We give the results for the other Delphi training recipe and details of these analyses in Appendix C.

**Takeaway.** When designing scaling law experiments, we need to consider not just the range of compute budgets covered by our runs, but whether the configurations we train provide information about the particular quantity we intend to estimate. In this case, covering a large range of compute budgets was not a substitute for varying how compute was allocated, as this latter property was the one we ultimately wanted to use our scaling law to choose. Notably, small residuals gave us no indication of this problem.

### Case 3: Small residuals, large prediction errors

*Use case: Predicting the loss of a larger <span style="color: orange;">model</span>.*

Suppose we want to estimate the loss we can expect to achieve with a particular training recipe before committing the compute to train a large <span style="color: orange;">model</span>. We train a set of smaller <span style="color: orange;">models</span>, fit a scaling law to their losses, and extrapolate the fitted relationship to our target scale. Ideally, we would also like to give some indication of how accurate we believe our prediction to be.

But how can we assess the accuracy of a prediction for a <span style="color: orange;">model</span> that we have not yet trained? Does the accuracy with which our scaling law describes the losses of our smaller <span style="color: orange;">models</span> give us any indication of the accuracy we can expect at larger scales?

#### Experimental setup and results
>
> **Problem.** We want to establish which statistics give us a useful indication of how accurately a scaling law predicts loss at larger scales. To investigate this, we first obtain predictions from two approaches to fitting a scaling law::
> - **The Delphi formula.** We follow the approach of Held <d-cite key="held2026"></d-cite>. For each compute budget at which we have trained <span style="color: orange;">models</span>, we estimate the lowest achievable loss using the quadratic fits described in Case 2. We thus obtain seven pairs of values: a compute budget and an estimate of the minimum loss at that budget. We then fit the formula:
>$$L(C)=E+A(C/10^{19})^{-\gamma}.$$
>to these seven observations. This formula describes how the minimum achievable loss decreases as we increase our compute budget. Here, $$C$$ is training compute in FLOPs, $$E$$ is the asymptotic loss, and $$A$$ and $$\gamma$$ determine the magnitude and rate of decrease of the compute-dependent contribution to loss. We express compute in units of $$10^{19}$$ FLOPs. We defer the reader to Held <d-cite key="held2026"></d-cite> for further details on the protocol.
> - **The Chinchilla formula.** We fit Eq. (1) directly to the losses of all training runs. Rather than first estimating the lowest loss at each compute budget, this approach explicitly models the contributions of <span style="color: orange;">model</span> size and training tokens to loss. 
>
>
> **Training runs.** We again use the Delphi AdamH recipe training runs from Case 2. In addition to the 81 training runs at seven compute budgets between $$3\times10^{18}$$ and $$3\times10^{20}$$ FLOPs, the Delphi authors subsequently trained considerably larger <span style="color: orange;">models</span> at $$10^{21}$$, $$10^{22}$$, and $$10^{23}$$ FLOPs. These runs allow us to evaluate predictions at up to 333 times the largest compute budget used to fit the scaling law.
>
> 
> **Analysis.** We fit the two formulas as described above. We additionally fit the Delphi formula using only the four, five, or six lowest compute budgets to examine how the range of compute budgets covered by our experiments affects the predictions. We compare each formula's predictions with the losses of the three larger configurations subsequently trained by the Delphi authors. For the Chinchilla formula, we predict the loss at the <span style="color: orange;">model</span> size and token count of each of these larger configurations. The Delphi formula, in contrast, predicts the minimum achievable loss at each configuration's compute budget. We compare these estimates of minimum loss with the observed losses of the larger <span style="color: orange;">models</span>, although the configurations trained are not necessarily compute-optimal.<d-footnote>Even an accurate estimate of minimum loss need not match the loss of a particular configuration if that configuration is suboptimal. This difference in the quantities being estimated does not necessarily favor either procedure in practice.</d-footnote> At the first two target budgets, we average the observed losses across three seeds; at the largest, only one run is available.
>
> {% include figure.liquid path="assets/img/2027-04-30-in-scaling-we-trust/case3_forecast_errors.png" class="img-fluid" %}
>
> | Scaling law and fitted runs | Fit RMSE (log loss × 100) | Relative prediction error at $$10^{21}$$ FLOPs | At $$10^{22}$$ FLOPs | At $$10^{23}$$ FLOPs |
>|---|---:|---:|---:|---:|
>| Delphi, all seven budgets | 0.06% | −0.4% | 0.0% | +0.2% |
>| Delphi, six lowest budgets | 0.06% | −0.2% | +0.3% | +0.8% |
>| Delphi, five lowest budgets | 0.02% | +0.4% | +1.6% | +2.8% |
>| Delphi, four lowest budgets | 0.02% | +0.8% | +2.4% | +4.1% |
>| Chinchilla, all 81 runs | 0.62% | +2.3% | +6.7% | **+11.3%** |
>
> *Prediction errors are computed as 100 times the predicted loss minus the observed loss, divided by the predicted loss. Positive values indicate that the scaling law overestimates the observed loss. Fit residuals are computed as in Case 2, but over different observations: the estimated minimum losses for Delphi and the individual runs for Chinchilla.*
>
> **Results.** The Delphi formula gives remarkably accurate predictions when fitted using all seven compute budgets. Yet using the exact same training runs to fit the Chinchilla formula gives substantially less accurate predictions: despite a root mean square residual of just 0.6% on the observed runs, its prediction for the largest <span style="color: orange;">model</span> is off by over 11%.
>


**What went wrong?**  These results are consistent with a problem of [model validity](#model-validity). Interestingly, under the compute constraint $$C=6ND$$, the two formulas make the same assumption about the functional form of the relationship between compute and the lowest achievable loss. If we minimize the Chinchilla formula subject to this constraint (for positive scaling exponents and positive $$A$$ and $$B$$), we obtain

$$L^*(C)=E+KC^{-\frac{\alpha\beta}{\alpha+\beta}},$$

where $$K$$ is a constant determined by the coefficients of the Chinchilla formula. This is of the same form as the Delphi formula. Why, then, do we obtain such different predictions?

When fitting the Chinchilla formula, we need to find a set of coefficient values that not only describes how the lowest achievable loss decreases with compute, but also describes how much higher the loss is when we allocate compute suboptimally. If the formula describes this latter relationship poorly, the inclusion of runs far from the compute-optimal configuration can adversely affect our estimates of the coefficients that determine the former relationship. As a retrospective analysis of the source of these errors, we refit the Chinchilla formula using only the 33 runs whose token counts are within a factor of approximately two of the estimated optimal token count at their respective compute budgets. Our prediction error at $$10^{23}$$ FLOPs decreases from 11.3% to 3.1%. We do not see a comparable improvement when fitting the formula to randomly chosen subsets with the same number of runs at each budget (see Appendix D). These results illustrate that fitting a simplified functional relationship to observations in regions quite different from those in which we ultimately intend to use it can adversely affect the accuracy of our estimates in the region of interest.

**Would other approaches to uncertainty estimation have helped?** If uncertainty in the coefficients of our formula were a major source of our prediction errors, we might expect the variation in predictions obtained by resampling our observations to give us some indication of the magnitude of these errors. We examine whether this is the case using ten different procedures for estimating uncertainty in the Chinchilla predictions, including bootstraps that resample individual runs or groups of runs (all runs of one compute budget or one <span style="color: orange;">model</span> size). None of the ten procedures yields an interval that contains the observed loss at any of the three target compute budgets. This result is perhaps unsurprising in light of our discussion of [model validity](#model-validity): resampling our training runs and refitting the same formula tells us how sensitive our prediction is to the observations used to estimate its coefficients, but does not account for systematic errors introduced by an inadequate formula. The failure of these intervals to contain the observed losses is consistent with systematic errors in the fitted formula, although it does not by itself identify their source.

What about the Delphi formula, for which we have evidence that the assumed relationship holds over a considerably larger range of compute budgets? We follow the uncertainty estimation procedure of Held <d-cite key="held2026"></d-cite>: we resample the compute budgets (and their corresponding estimates of minimum loss) with replacement, refit the formula, and take the middle 95% of the resulting predictions. When fitting to all seven budgets, the resulting intervals contain the observed losses for all three target compute budgets. When fitting to only the five lowest budgets, however, none of the three observed losses falls within the intervals produced by this particular bootstrap procedure. Restricting our experiments to these five budgets both gives us less information about the shape of the relationship and requires us to extrapolate further. The variation in predictions obtained from this particular resampling procedure does not adequately reflect the resulting increase in prediction error. The result depends on the resampling scheme; Appendix D gives a comparison with an alternative procedure.



**Could we have known something was wrong?** So far, we have seen that neither the residuals of a fit nor the variation among predictions obtained by resampling our observations necessarily gives us a good indication of the magnitude of our prediction errors. Could we instead obtain such an indication by measuring how accurately our formula extrapolates over smaller distances?

We examine this question using the training runs from four suites: Delphi, Gemstones, Porian et al. <d-cite key="porian2024"></d-cite>, and Khandelwal et al. <d-cite key="khandelwal2026"></d-cite>. Suppose we have trained <span style="color: orange;">models</span> with between 10M and 100M parameters and want to predict the loss of a <span style="color: orange;">model</span> with 1B parameters. Using only the <span style="color: orange;">models</span> we have available, we conduct a series of smaller extrapolation experiments. For example, we fit the formula to <span style="color: orange;">models</span> with up to 20M parameters and compare its predictions for each available <span style="color: orange;">model</span> larger than 20M and up to 100M with its observed loss. We repeat this procedure using other eligible cutoffs and compute the root mean square of all resulting prediction errors in log loss. We then fit the formula to all <span style="color: orange;">models</span> up to 100M parameters and predict the loss of the 1B <span style="color: orange;">model</span>. We construct an error band around this prediction by extending 1.96 times our estimated RMSE in either direction in log loss. No loss from a <span style="color: orange;">model</span> larger than 100M parameters is used to construct this band. Across the four suites, we repeat the analysis for different final fitting sets and evaluate their bands against the observed losses of larger <span style="color: orange;">models</span>. The multiplier 1.96 is a convention, not a guarantee of 95% coverage.

We are particularly interested in whether the usefulness of these error bands depends on how far we are extrapolating. We define the extrapolation distance of a prediction as the ratio of the target <span style="color: orange;">model</span> size (or compute budget) to the largest <span style="color: orange;">model</span> size (or compute budget) used to fit the scaling law:
$$d=\frac{\text{Target scale}}{\text{Largest fitted scale}}$$

For example, if we have trained <span style="color: orange;">models</span> up to 100M parameters and want to predict the loss of a 1B parameter <span style="color: orange;">model</span>, our extrapolation distance is 10. If the largest extrapolation distance over which we could measure prediction errors using our available runs was 5, we are extrapolating twice as far as we have been able to validate our formula. We group our predictions according to this ratio and examine how often the corresponding error bands contain the observed losses.

{% include figure.liquid path="assets/img/2027-04-30-in-scaling-we-trust/case3_extrapolation_error_bands.png" class="img-fluid" %}


Across our experiments, the error bands contain the observed losses for 95% of the predictions (226 of 239) when extrapolating over distances that were less than or equal to those over which we measured the errors. This figure drops to 73% (100 of 137) when extrapolating between one and ten times as far, and to 11% (2 of 18) when extrapolating more than ten times as far.<d-footnote>All 18 predictions in the last group come from just two of the suites (Delphi and Gemstones), as there is considerable variation across the <span style="color: orange;">model</span> sizes covered in the different <span style="color: orange;">model</span> suites.</d-footnote>  Thus, the extrapolation errors we can measure from our available runs can be informative, but how informative they are depends on how far we ultimately intend to extrapolate. See Appendix D for the per-suite results and sensitivity analyses. 


There is one other aspect of [model validity](#model-validity) worth considering here. In addition to the AdamH recipe, the Delphi authors conducted the scaling law experiments with an earlier training recipe, called Cautious AdamC. Their published scaling law underestimates the observed losses by approximately 0.8% and 2.5% at $$10^{21}$$ and $$10^{22}$$ FLOPs, respectively, and the <span style="color: orange;">model</span> trained at $$10^{23}$$ FLOPs diverges. A training recipe typically includes rules for how to set hyperparameters, such as learning rate and batch size, as a function of <span style="color: orange;">model</span> size and training length. Applying these rules at a larger scale may give us hyperparameter values under which training behaves quite differently from the smaller runs. In the case of Cautious AdamC, the batch size was increased to keep the number of training steps roughly constant, resulting in very large batch sizes and correspondingly large learning rates for the larger runs. The Delphi authors subsequently identified the learning rate as a likely cause of the divergence. This is exemplary of an important property of scaling laws: Our scaling law describes how loss changes with compute under the training setup of the fitted <span style="color: orange;">models</span>; it does not account for the possibility that the training recipe itself becomes unstable at larger scales. Beyond assessing the accuracy of our fitted formula, it is therefore worth examining the training setup implied by our recipe at the target scale and whether we have reason to believe that our law extrapolates to that setting.

**Takeaway.** To assess the accuracy of a scaling law prediction, measure prediction errors on held-out larger runs rather than relying solely on residuals or uncertainty estimates obtained by refitting the same formula. Measure these errors for the quantity you ultimately intend to predict. Consider how far you intend to extrapolate relative to how far you have been able to validate the formula. If the former is considerably larger than the latter, recognize that your measured prediction errors may substantially underestimate those at your target scale. Finally, examine whether the training setup to which you are extrapolating is itself plausible. This last consideration is more difficult to quantify, but can reveal potential problems that are not reflected in the fitted formula or its uncertainty estimates.

### Case 4: When we'd be better off not fitting a scaling law

*Use case: Selecting a training recipe for a larger <span style="color: orange;">model</span>.*

Suppose we want to determine which of several candidate data mixtures to use to train a large language <span style="color: orange;">model</span>. Rather than training our target <span style="color: orange;">model</span> with each data mixture, we train smaller <span style="color: orange;">models</span> with each mixture and use their performance to decide which one to use at our target scale.

One approach is to simply select the data mixture with which our smaller <span style="color: orange;">models</span> perform best. However, the relative performance of two data mixtures may change with <span style="color: orange;">model</span> size. To account for such changes, we could instead train a ladder of <span style="color: orange;">models</span> with each mixture, fit scaling laws to their evaluation results, and select the mixture whose scaling law predicts the best performance at our target <span style="color: orange;">model</span> size. Are we more likely to make the right choice if we take this approach?

#### Experimental setup and results

> **Problem.** We want to determine which of two training recipes will give us better performance at our target <span style="color: orange;">model</span> size, using the results of experiments with smaller <span style="color: orange;">models</span>. We consider two approaches:
>
> - **Ranking at a smaller <span style="color: orange;">model</span> size.** We compare the performance of <span style="color: orange;">models</span> trained with the two recipes at the largest <span style="color: orange;">model</span> size our experiments cover and select the better-performing recipe.
> - **Ranking by extrapolating scaling laws.** We fit a separate scaling law to the evaluation results of the <span style="color: orange;">models</span> trained with each recipe:
$$f(N)=E+AN^{-\gamma}$$.
>
> For the accuracy experiments, we fit this formula to one minus accuracy. We evaluate both fitted formulas at our target <span style="color: orange;">model</span> size and select the recipe with the better predicted performance. Direct ranking effectively assumes that the ordering of the recipes at the largest available <span style="color: orange;">model</span> size persists at our target size. Extrapolating scaling laws allows us to account for changes in this ordering with scale. Whether this improves our selections depends on both how much the ordering changes and how accurately we can estimate these changes from our smaller <span style="color: orange;">models</span>.
>
> **Training runs.** We use the training runs from DataDecide (<d-cite key="magnusson2025"></d-cite>), which contains <span style="color: orange;">models</span> trained with 25 different pretraining data recipes at 14 <span style="color: orange;">model</span> sizes ranging from 4M to 1B parameters. Each configuration is trained with three random seeds, and the <span style="color: orange;">models</span> are trained with approximately the same number of tokens per parameter. We use the 1B parameter <span style="color: orange;">models</span> to assess the selections we would have made using the smaller <span style="color: orange;">models</span>.
>
> **Analysis.** We consider four settings, in which the largest <span style="color: orange;">models</span> we have available for making our selection have 20M, 60M, 150M, or 300M parameters. For each setting, we use the two approaches described above to select between each of the 300 possible pairs of recipes. For the first approach, we compare the mean performance across three seeds at the largest available <span style="color: orange;">model</span> size. For the second, we fit the scaling law to the three-seed means at every available <span style="color: orange;">model</span> size up to and including that size. We thus match the largest available model size and the number of seeds per configuration between the two approaches, rather than the total training compute.
>
> We use the rankings obtained from the mean performances across the three seeds at 1B parameters as our reference rankings. We report two quantities:
>
> - **Number of incorrect selections.** For how many of the 300 pairs did we select the recipe with worse performance according to our reference estimates at 1B parameters?
> - **Mean regret.** How much performance do we lose, on average, as a result of our selections? For each pair, we compute the difference in performance at 1B between the better recipe and the recipe we selected (zero if we selected the better recipe), and average this quantity across all 300 pairs.
>
> We perform this analysis separately for three evaluation metrics: log perplexity on C4, log perplexity on the Pile, and accuracy averaged across ten multiple-choice tasks.
>
>{% include figure.liquid path="assets/img/2027-04-30-in-scaling-we-trust/case4_selection_errors_and_regret.png" class="img-fluid" %}
>
> **Results.** As also observed by Magnusson et al. <d-cite key="magnusson2025"></d-cite>, fitting scaling laws does not necessarily improve our selections over simply ranking the recipes at a smaller <span style="color: orange;">model</span> size. However, we find considerable differences in the relative performance of the two approaches across evaluation metrics. On C4, when using <span style="color: orange;">models</span> up to 20M parameters, we make 112 incorrect selections out of 300 by extrapolating scaling laws, compared to just 26 by simply using the rankings at 20M. Our mean regret is also considerably larger when extrapolating: 0.053 versus 0.003 in log perplexity. In this case, we would have been better off training fewer <span style="color: orange;">models</span> and not fitting scaling laws at all.<d-footnote>A power law without an additive asymptote, following an approach evaluated by Magnusson et al. <d-cite key="magnusson2025"></d-cite>, reduces the number of incorrect C4 selections at the 20M cutoff from 112 to 49 (direct ranking: 26). Neither formula gives fewer incorrect selections than direct ranking on C4 at any of the four cutoffs in our observed comparisons.</d-footnote>
>
> On the Pile, extrapolating scaling laws gives us slightly fewer incorrect selections and lower mean regret when using <span style="color: orange;">models</span> up to 60M or 150M parameters. However, these differences are small relative to how much the two procedures' relative performance varies just when we resample the set of 25 recipes. At 20M parameters, directly using the smaller <span style="color: orange;">model</span> rankings  gives considerably fewer incorrect selections (33 versus 59). In none of the twelve settings we consider do we find an advantage for extrapolation in selection accuracy that is large relative to this variation. See Appendix E for the full comparisons, including an evaluation restricted to recipe pairs for which we have statistically significant evidence of a difference at 1B parameters.


**What went wrong?** When selecting between two training recipes, we are not particularly interested in accurately predicting the performance of either recipe in isolation. We are interested in predicting which recipe performs better at our target scale. Our loss predictions for two recipes could both be off by 0.1 and yet give us exactly the right indication of which recipe is better. Conversely, if the observed difference in their losses is just 0.01, considerably smaller prediction errors could lead us to select the wrong recipe.

On C4, when using <span style="color: orange;">models</span> up to 20M, 60M, or 150M parameters, our scaling laws overestimate the log perplexity at 1B parameters for all 25 recipes. However, the magnitude of this overestimation differs across recipes. When fitting to <span style="color: orange;">models</span> up to 20M parameters, the standard deviation of our prediction errors across recipes is 0.161 in log perplexity, approximately as large as the standard deviation of the observed 1B log perplexities across recipes (0.155). In attempting to account for changes in relative performance with scale via a mathematical <span style="color: green;">model</span> (i.e., a scaling law), we have introduced another source of error into our estimates of the performance differences between recipes. Before adding this complexity, we might ask how much we expect the relative performance of recipes to change with scale, compared with the variation in our estimates of these differences across seeds. In Appendix E, we investigate this, looking at how much observed changes in recipe rankings across model sizes could be explained by variation across training seeds alone. 



**Could we have anticipated whether fitting scaling laws would help?** Before relying on scaling laws to account for changes in the relative performance of recipes at our target scale, it would be worth examining whether using them helps us account for that same type of change over the range of <span style="color: orange;">model</span> sizes we have already trained. If extrapolation is useful there, we might expect to see some improvement of scaling law <span style="color: green;">modeling</span> over direct ranking. 

As in Case 3, we can use subsets of our smaller <span style="color: orange;">models</span> to make predictions for the larger <span style="color: orange;">models</span> we have available. Here, however, rather than measuring the accuracy of individual performance predictions, we assess whether the predicted *differences* in performance lead us to select the better-performing recipe at the held-out <span style="color: orange;">model</span> size. We compare these selections with those we would make by directly ranking the recipes at the largest fitted <span style="color: orange;">model</span> size.

We conduct these intermediate-scale experiments for each of our four settings (<span style="color: orange;">models</span> up to 20M, 60M, 150M, and 300M parameters) and each of our three evaluation metrics. In all twelve settings, we make fewer incorrect selections, on average across the intermediate-scale experiments, by directly ranking the recipes than by extrapolating their scaling laws. Thus, using these experiments to decide which approach to take, we would not have chosen to fit scaling laws in any of our twelve settings. In this particular suite, therefore, we could have obtained evidence against using scaling laws before training our 1B parameter <span style="color: orange;">models</span>. 

**Takeaway.** When using scaling laws to select a training recipe, assess how accurately they predict differences in performance rather than just the performance of individual recipes. Accounting for seed variation can help us establish whether there is a difference at a smaller <span style="color: orange;">model</span> size, but not whether this difference persists at larger scales. Before using scaling laws to account for changes in relative performance with scale, examine how much these differences actually change across the <span style="color: orange;">model</span> sizes we have trained and whether fitting scaling laws improves our selections at held-out larger <span style="color: orange;">model</span> sizes. If these experiments give us no evidence of an advantage from extrapolation, direct ranking may be a reasonable alternative.


## Part III: Practical guidance in scaling law evaluation


Throughout this post, we have seen that establishing the reliability of a scaling-law estimate requires considerably more than establishing how well the scaling law fits our observations. We have also seen that the different assessments we can perform tell us quite different things about the reliability of our estimates.

So how should we go about designing and evaluating our next set of scaling-law experiments?

### Specify the type of conclusion before any fitting

Before fitting a scaling law (and ideally before training the <span style="color: orange;">models</span> we will use to fit it), we would encourage researchers to explicitly specify three things:

- **The quantity of interest.** What are we actually trying to estimate? A coefficient in our formula? The loss of a larger <span style="color: orange;">model</span>? The difference in performance between two training recipes?
- **The conditions of interest.** For which <span style="color: orange;">model</span> sizes, compute budgets, training recipes, etc., do we intend our conclusion to hold?
- **The accuracy or precision we need.** How much could our estimate change before we would draw a different conclusion or make a different decision?

Given these considerations, we can return to the three questions introduced in Part I: do our experiments constrain the quantity we are interested in ([identifiability](#identifiability)), are we correctly characterizing the uncertainty in our estimate ([inferential validity](#inferential-validity)), and does our formula adequately describe the relationship under the conditions of interest ([model validity](#model-validity))?

The distinction between these questions is practically useful for two reasons. First, as we have seen in Part II, an assessment that gives us information about one of these properties need not give us much information about the others. Second, the experiments or changes to our analysis that would help us address a problem with one property can be quite different from those that would help us address a problem with another.

### Which assessments should we prioritize?

All three considerations from Part I are relevant to most uses of scaling laws. However, the quantities we are interested in and the consequences of misestimating them differ considerably across uses. Below, we discuss some assessments we would particularly emphasize for three common objectives of scaling-law studies. The assessments highlighted in bold are described in more detail in the subsequent table.

**Scientific inference: learning something about the relationship between training variables and performance.** We might be interested in the value of a scaling exponent, whether a particular architectural property affects loss, or whether there is positive transfer between modalities. In these cases, [identifiability](#identifiability) of the coefficients or other quantities that we intend to interpret is particularly important. Through examining our **experimental design** and **near-optimal fits**, we can assess whether our experiments allow us to distinguish the relationships we are interested in. When making statistical claims, we should examine the **assumptions of the statistical procedure** and, where possible, perform **empirical validation of statistical procedures**, e.g., measuring the false-positive rate of a hypothesis test on simulated runs for which we know the null hypothesis is true (as in Case 1). We should also consider whether the apparent relationship could be an artifact of assumptions we have made about other relationships in the formula, e.g., through **residual analysis** and examining **alternative formulas**. Finding that a term significantly improves a scaling-law fit is not necessarily sufficient evidence for the interpretation we give to that term. Appendix B gives two further examples of challenges in using scaling laws for scientific inference: establishing a difference in loss at larger scales and interpreting fitted coefficients as evidence of cross-modal transfer. These examples illustrate how two problems we encountered elsewhere in Part II—uncertainty in extrapolated quantities and poorly constrained coefficients—can also limit the scientific conclusions we are able to draw.

**Prediction: estimating quantities we have not directly measured.** We might want to predict the loss of a larger <span style="color: orange;">model</span>, estimate the compute required to reach a particular performance level, or predict performance under a new training configuration. Here, we may be less concerned with the [identifiability](#identifiability) of individual coefficients than with the [identifiability](#identifiability) of our prediction and the validity of the formula under the target conditions. We should particularly emphasize **held-out evaluation**, assessing the accuracy of predictions resembling those we ultimately intend to make. When extrapolating, consider how far we intend to extrapolate relative to how far we have been able to validate the formula. Examining **near-optimal fits**, **sensitivity to the selection of runs**, and **alternative formulas** can reveal how much our predictions depend on choices made when fitting the scaling law. When performing **uncertainty estimation**, distinguish uncertainty arising from estimating the coefficients of an assumed formula from uncertainty about whether the formula itself describes the relationship correctly (as in our motivating example). Finally, examine the **training setup at the target settings.** A scaling law describes relationships under the training conditions of the runs used to fit it. Ask yourself: can we confidently expect these relationships to persist under the training choices at the target scale?

**Decision-making: using estimates to choose between alternatives.** We might want to select a training recipe, determine how to allocate a compute budget, or choose among possible architectures or data mixtures. Here, what matters is whether our estimates are sufficiently accurate to lead us to a good decision. We should therefore perform **uncertainty estimation** and **held-out evaluation** for the quantities that determine our decision, rather than necessarily for the individual quantities predicted by the formula. Through examining **near-optimal fits** and **alternative formulas**, we can assess how much the recommended course of action depends on artifacts of our fitting procedure or assumptions about underlying variable relationships. When optimizing over training configurations, we should examine our **experimental design** to establish whether our runs cover the range of configurations we might ultimately recommend. It is also worth considering how much performance we might lose by acting on our estimate. For instance, if training on 80B rather than 100B tokens would give us nearly the same loss at our compute budget, we may not need to determine the optimal token count any more precisely. Finally, through **comparison against simpler alternatives**, we can assess whether using a scaling law actually leads to better decisions.

### How can we perform these assessments?

We have various techniques from statistical modeling at our disposal to perform the above assessments. The table below summarizes several of the more straightforward options, including those that we encountered in our motivating example and used in Part II.

For each, we indicate which properties it is particularly useful for assessing, how to perform the assessment, and what a reassuring result does not establish.

| Assessment | How to perform it and what to look for | What a reassuring result does not establish |
|---|---|---|
| **Experimental design** — *[Identifiability](#identifiability), [model validity](#model-validity)* | Examine whether the training variables relevant to our conclusion have been varied sufficiently and independently of one another. Examine whether our experiments cover the region of training configurations relevant to our conclusion. | That the experiments uniquely determine the quantity under the chosen formula (structural identifiability) or that the formula describes the relevant relationship adequately. |
| **Near-optimal fits** — *[Identifiability](#identifiability)* | Find alternative sets of coefficients that fit the observed runs nearly as well. Examine how much our estimates of the quantity of interest vary across these fits. Repeat the analysis with different tolerances for the increase in the fitting objective to see how much our conclusion depends on this choice. | That the range of estimates contains the true value or that the assumptions of the formula are correct. |
| **Sensitivity to the selection of runs** — *[Identifiability](#identifiability), [model validity](#model-validity)* | Refit the scaling law after excluding particular runs, <span style="color: orange;">model</span> sizes, compute budgets, or training configurations. Examine how much our estimates change. | That stable estimates are accurate, or that they would vary little under independent repetitions of the experiments. |
| **Assumptions of the statistical procedure** — *[Inferential validity](#inferential-validity)* | Examine whether statistical analyses account for dependencies between observations, the relevant sources of variation, and any selection of hypotheses or formulas based on the observed results. | That the procedure provides its intended statistical guarantees in our particular experimental setting. |
| **Uncertainty estimation** — *Statistical precision* | Compute standard errors or confidence intervals for the quantity of interest, acknowledging what varies across repetitions of the experiments. Assess whether the uncertainty is sufficiently small for the conclusion we intend to draw. | That other sources of uncertainty or systematic errors are small, or that the estimation procedure itself is valid for the specific question. |
| **Empirical validation of statistical procedures** — *[Inferential validity](#inferential-validity)* | Use repeated experiments or simulations for which the null hypothesis or true quantity is known to assess whether the procedure provides its intended guarantees. Placebo variables on real runs can additionally reveal misleading associations when the formula is not a good proxy of true relationships. | That the guarantees hold under conditions different from those tested. |
| **Residual analysis** — *[Model validity](#model-validity)* | Examine where the formula systematically over- or underestimates loss, especially for configurations or quantities relevant to our conclusion. | That the formula adequately describes relationships outside the range of observations. |
| **Held-out evaluation** — *[Model validity](#model-validity)* | Assess the accuracy of estimates obtained from the scaling law on runs not used to fit it. Choose evaluation quantities and held-out configurations that resemble the intended use of the scaling law. | That estimates are equally accurate under substantially different conditions or at much larger scales. |
| **Alternative formulas** — *[Model validity](#model-validity)* | Fit formulas that make different assumptions about the relationship between training variables and loss. Examine whether they give substantially different estimates of the quantity of interest. Where possible, compare their accuracy on held-out observations relevant to that quantity. | That assumptions shared by the formulas are adequate,  or that the more accurate formula on our held-out observations will also be more accurate under the target conditions. |
| **Comparison against simpler alternatives** — *Predictive and decision-making utility* | Compare the accuracy of estimates or the quality of decisions obtained using scaling laws with those obtained using simpler procedures, e.g., ranking training recipes at a smaller <span style="color: orange;">model</span> size. | That the benefits of fitting a scaling law persist under different conditions, or that this assessment reliably identifies when fitting a scaling law helps. |
| **Training setup at the target** — *[Model validity](#model-validity)* | Examine the hyperparameters, architectural properties, and other training choices implied by the training recipe under the target conditions. Check whether there is evidence that the resulting training configuration is viable. | That the relationship between the training variables and loss remains the same at the target scale, even if training there is stable. |

Note that several of these assessments can reveal problems with more than one of the properties discussed in Part I. For example, sensitivity to the selection of <span style="color: orange;">model</span> sizes might arise because our experiments poorly constrain some of the coefficients of our formula, or because the formula gives an inadequate description of the relationship over the range of <span style="color: orange;">model</span> sizes we have trained.


### What should we do if our assessments give us reason for concern?

One reason it is worth distinguishing between the different sources of unreliability is that identifying the nature of a problem can help us decide how to resolve it. Given the cost of training language <span style="color: orange;">models</span>, we would ideally like to establish which additional experiments would provide the information we are missing, rather than simply conduct more experiments.

The table below gives some examples of how the assessments above might inform our next steps. In several cases, these steps involve changes to our analysis rather than additional training runs.

| What our assessments might reveal | What might be missing or wrong | What could help resolve the problem | What would not necessarily help |
|---|---|---|---|
| Relevant training variables vary together, or near-optimal fits attribute very different effects to them. | Our experiments do not distinguish the effects of these variables. *([Identifiability](#identifiability))* | Train configurations that vary the relevant variables more independently. | More runs that vary the variables in the same way. |
| The assumptions of our statistical procedure do not match how the observations were obtained, or the procedure rejects a known null hypothesis much more frequently than its nominal significance level.|	Our statistical procedure may give misleading evidence about the quantity of interest. *([Inferential validity](#inferential-validity))*	| Identify the violated assumptions and choose a procedure that accounts for them (e.g., account for within-run dependence). Evaluate the revised procedure on simulations with the relevant dependence structure and a known null hypothesis.	| Collecting more observations without correcting the statistical procedure. |
| An estimated effect or performance difference is small relative to (appropriately-estimated) standard error. | We have insufficient statistical precision to establish the effect or difference. | Train additional independent runs under the relevant configurations. | Obtaining more measurements from the same training runs. |
| Excluding a compute budget or using near-optimal fits considerably changes the recommended training configuration, or the recommendation lies outside the region covered by our runs. | Our experiments may provide insufficient information about the loss surface in the region of interest. *([Identifiability](#identifiability), [model validity](#model-validity))* | Train configurations exploring the region containing the plausible optima (i.e., the recommended configurations). | Extending the scaling ladder while keeping the same narrow range of training configurations. |
| Alternative formulas describe the observed losses similarly well but give substantially different estimates under the target conditions. | Our experiments do not establish which functional assumptions hold under the conditions of interest. *([Model validity](#model-validity))* | Train configurations at which the formulas predict substantially different losses (relative to the variation across runs) and compare their predictions with the observed losses. For example, if two formulas predict different rates of loss improvement with scale, train a larger <span style="color: orange;">model</span> at a budget we can afford. | Training additional configurations for which the formulas predict nearly the same loss. |
| Prediction errors increase considerably when we evaluate the formula on held-out larger <span style="color: orange;">models</span>. | The formula or its fitted coefficients may give an inadequate description of the relationship at larger scales. *([Model validity](#model-validity), [identifiability](#identifiability))* | Investigate systematic residuals, consider alternative formulas, and extend the scaling ladder. | More precise estimates of the same relationship exclusively at the smallest scales. |
| Residuals are small overall, but the formula systematically misestimates losses for the configurations relevant to our conclusion. | The coefficients that give the best fit across all runs may give a poor description of the particular relationship we intend to use. *([Model validity](#model-validity))* | Examine whether fitting directly to observations relevant to the quantity of interest changes our estimate; investigate alternative descriptions of the loss surface. | Improving the fit to configurations that are not relevant to the quantity we intend to estimate. |
| We can confidently distinguish between training recipes at smaller scales, but their relative performance changes with scale. | The assumption that relative performance remains constant is inadequate. *([Model validity](#model-validity))* | Train <span style="color: orange;">models</span> at additional or larger sizes and investigate whether we can accurately model changes in relative performance. | More precise estimates of relative performance at only one small <span style="color: orange;">model</span> size. |
| The training recipe implies unusual hyperparameter values at the target scale. | The relationship described by our scaling law may cease to hold because the training recipe is no longer viable. *([Model validity](#model-validity))* | Test the implied training choices where feasible, e.g., the learning rate and batch size at a larger scale. If they cause unstable training, revise the rules used to set these hyperparameters as we increase scale and collect new observations under the revised recipe. | Obtaining more precise estimates of the coefficients of the existing scaling law. |

Of course, these assessments need not allow us to unambiguously identify the cause of a problem. For example, large prediction errors on held-out runs could arise both from poorly determined coefficients and from an inadequate formula. Further, we deliberately do not give universal thresholds for the statistics in these tables. How much variation among near-optimal fits is acceptable, how large our standard errors can be, or how large the prediction errors on held-out runs can be depends on the <span style="color: orange;">model</span> suite and the conclusion we intend to draw.

In some cases, we may not have the compute to conduct the additional experiments needed to resolve a problem. We can, however, be more precise about what our existing experiments establish. We might have enough evidence to conclude that one training recipe outperforms another over the range of <span style="color: orange;">model</span> sizes we have studied, but not at much larger scales. We might have enough evidence to recommend a range of approximately compute-optimal configurations, but not to recommend a particular one. These are still useful conclusions.




## Related Work
Many of the difficulties encountered in scaling-law studies have long been recognized in other fields. In systems biology, work on sloppy <span style="color: green;">models</span> has demonstrated that experiments can strongly constrain some predictions while providing remarkably little information about individual <span style="color: green;">model</span> parameters (<d-cite key="brownsethna2003,gutenkunst2007"></d-cite>). This literature also illustrates how experiments designed to improve parameter estimation can expose inadequacies in the assumed <span style="color: green;">model</span> (<d-cite key="white2016"></d-cite>). Similarly, work on identifying power-law distributions in empirical data has emphasized the importance of assessing the adequacy of the assumed functional form rather than merely estimating its coefficients (<d-cite key="clauset2009"></d-cite>; see also [Shalizi](https://bactra.org/weblog/491.html)<d-cite key="shalizi2007"></d-cite>).

Within the neural scaling laws literature, a growing body of work provides methodological guidance:

* **Reproducibility and methodological choices.** Li et al. <d-cite key="li2025"></d-cite> document how choices made throughout a scaling-law study can affect its conclusions, provide empirical recommendations for making these choices, and propose a checklist to improve reproducibility.
* **Training setup and experimental design.** Porian et al. <d-cite key="porian2024"></d-cite> demonstrate the importance of compute accounting and scale-dependent training hyperparameters. Choshen et al. <d-cite key="choshen2025"></d-cite> investigate how to allocate compute across training runs and which checkpoints to use for fitting. Kricheli et al. <d-cite key="kricheli2026"></d-cite> establish the importance of covering a range of tokens-per-parameter ratios.
* **Fitting, sensitivity, and uncertainty.** Besiroglu et al. <d-cite key="besiroglu2024"></d-cite> identify problems with reported fits and confidence intervals; McLeish et al. <d-cite key="mcleish2025"></d-cite> demonstrate the sensitivity of scaling-law recommendations to experimental design and checkpoint selection; Mlodozeniec and Frei <d-cite key="mlodozeniec2026"></d-cite> develop methods for reliably finding near-optimal fits and bounding the variation in their predictions.
* **Formula choice and predictive evaluation.** Alabdulmohsin et al. <d-cite key="alabdulmohsin2022"></d-cite> advocate evaluating formulas based on their extrapolation errors rather than their fit residuals. Caballero et al. <d-cite key="caballero2023"></d-cite> propose more flexible formulas to account for changes in scaling behavior, while Lourie et al. <d-cite key="lourie2025"></d-cite> investigate the prevalence of and conditions for predictable scaling on downstream tasks.
* **Decision-making.** Magnusson et al. <d-cite key="magnusson2025"></d-cite> evaluate scaling laws in terms of the quality of the decisions made using them, demonstrating the importance of comparing these decisions against those obtained through simpler procedures.

Prior work has thus identified numerous factors that affect scaling-law estimates and provided recommendations for obtaining better estimates. A somewhat different question has received less systematic attention: given a particular conclusion we intend to draw from a scaling law, what evidence would justify that conclusion? Recommendations that improve the accuracy of loss predictions, for instance, need not improve the reliability of the scientific conclusions we draw from the coefficients of the same formula.

In this post, we draw on established concepts from statistical modeling to distinguish the different properties of a scaling-law analysis for which we need evidence. Across four common uses of scaling laws, we empirically demonstrate why seemingly reassuring assessments can be insufficient to support the intended conclusion. We bring together these statistical concepts and empirical findings to discuss which assessments researchers should consider, how to interpret their results, and, importantly, what those results do not establish.

### Concluding remarks

Scaling laws have become an important means of acquiring scientific knowledge about language <span style="color: orange;">models</span>. They allow us to study relationships that we could not readily study through direct experimentation and to make decisions about experiments that would otherwise be prohibitively expensive to conduct.

One of the benefits of using relatively simple statistical <span style="color: green;">models</span> is that we have a considerable body of knowledge about how to assess their reliability. We should be taking advantage of it. As we have seen throughout this post, the evidence that a formula describes our observations well can be quite different from the evidence we need to justify the conclusions we draw from it.

The question, then, is not whether we should trust scaling laws in general, but what evidence we have for the particular conclusions we draw from them. 

## Appendix

### General fitting procedure

Unless stated otherwise, we fit scaling laws by minimizing the sum of the Huber losses of the residuals in log loss, with threshold $$10^{-3}$$. For the standard Chinchilla formula, we optimize $$\log E$$, $$\log A$$, $$\log B$$, $$\alpha$$, and $$\beta$$ using L-BFGS-B from the 20 best of 243 grid initializations (three values per coefficient). Refits also consider the original fit as an initialization. Optimizing the logarithms makes $$E$$, $$A$$, and $$B$$ positive in exact arithmetic, although numerical underflow can produce values effectively equal to zero. We do not constrain $$\alpha$$ or $$\beta$$ in this implementation. For fits used to determine compute-optimal configurations, we require the fitted exponents to be positive. The fitted loss at a fixed product of model size and token count is then strictly convex in log model size, so its stationary point is the minimum under the compute constraint.

All L-BFGS-B calls use `ftol` $$10^{-13}$$, `gtol` $$10^{-8}$$ and at most 20,000 iterations. We retain the solution with the lowest finite objective, regardless of whether the optimizer reports successful convergence. Multiple initializations reduce dependence on a particular starting point but do not establish that we have found a global optimum or that a finite solution has converged to the stated tolerances. In particular, the same limitation applies to the refits used for estimating uncertainty. 
The Delphi and DataDecide three-coefficient formulas use three initializations and bounds on the asymptote and exponent ($$0\leq E\leq(1-10^{-9})\min_i y_i$$, $$10^{-4}\leq\gamma\leq3$$, where $$y_i$$ are the observed values being fitted). The independent variables are scaled by $$10^{19}$$ FLOPs and $$10^8$$ parameters, respectively, which rescales $$A$$ without changing the functional form. The per-budget quadratics in Cases 2 and 3 are fitted by ordinary least squares on the loss scale as a function of $$\log_{10}D$$. We require at least four distinct token counts and a positive quadratic coefficient. Their minima are reference estimates, not measurements of the true optimum.


### General uncertainty estimation procedures

We consider the following procedures for estimating uncertainty in quantities computed from fitted coefficients. Some are designed to estimate standard errors under particular statistical assumptions, while others quantify how much our estimates vary when we change the observations used for fitting. A point is an individual loss measurement; a group is a set of observations treated as a unit (e.g., the checkpoints of a training run). The relevant grouping depends on the experiment, as specified in the case appendices. For methods operating on a linearization, we approximate the predicted log losses by a first-order Taylor expansion around the original fit.

| Procedure | How uncertainty is estimated | Unit treated as independent |
|---|---|---|
| 80% subsampling (Hoffmann et al.) | Refit to random subsets of 80% of the points, drawn without replacement; take the standard deviation of the resulting estimates. Without further adjustment, this measures variation across checkpoint subsets rather than estimating the standard error of the full-data fit. | Point |
| Ordinary bootstrap (Besiroglu et al.) | Resample points with replacement, refit, and take the standard deviation of the resulting estimates. | Point |
| Nonlinear fitting covariance | Use the coefficient covariance returned by `scipy.optimize.curve_fit` (trust-region reflective method with Huber loss, scale $$10^{-3}$$), initialized at the original fit. | Point |
| Cluster bootstrap | Resample entire groups with replacement, refit, and take the standard deviation of the resulting estimates. | Group |
| Stratified cluster bootstrap | Resample groups within each <span style="color: orange;">model</span>-size stratum, preserving its number of groups; refit and estimate variation across resamples. | Group within stratum |
| Wild cluster bootstrap | Perturb leverage-adjusted least-squares residuals of the linearized formula with one random weight per group; compute coefficient covariance across the perturbed fits. Use random signs with at least ten groups and Webb's six equiprobable weights $$\pm\sqrt{3/2},\ \pm1,\ \pm\sqrt{1/2}$$ otherwise. | Group |
| Cluster jackknife | Leave out each of $$g$$ groups in turn, refit, and estimate the standard error as $$\sqrt{(g-1)/g\sum_j(q_j-\bar q)^2}$$, where $$q_j$$ is the estimate with group $$j$$ omitted. | Group |
| CR1 | Compute a cluster-robust sandwich covariance on the linearized formula, aggregating residual contributions within groups and applying the finite-sample factor $$g/(g-1)\cdot(n-1)/(n-k)$$ for $$n$$ observations and $$k$$ coefficients. | Group |
| CR3 | Compute the leave-one-group-out form of the cluster-robust sandwich covariance on the linearized formula (the `cluster-crv3` estimator). | Group |
| GEE (exchangeable) | Use generalized estimating equations on the linearized formula, assuming a common correlation between any two observations in a group; use the <span style="color: green;">model</span>-based coefficient covariance. | Group |
| GEE (AR(1)) | As above, with working correlation $$\rho^{\lvert i-j\rvert}$$ for observations $$i$$ and $$j$$ in the specified within-group ordering. | Group |

For methods returning coefficient covariance $$V$$, we estimate the standard error of a quantity $$q(\theta)$$ using the delta method, $$\sqrt{\nabla q^\top V\nabla q}$$, evaluating the gradient at the original fit. For the Chinchilla prediction intervals in Appendix D, $$q$$ is predicted log loss and we use central differences with step $$10^{-6}$$. We form normal intervals on the log-loss scale and exponentiate their endpoints. These are nominal intervals for the fitted quantity under the assumptions of the respective procedure, not guarantees of coverage for observed losses of new runs. The wild cluster bootstrap in Appendix B is a different use of residual perturbation: there we simulate the reference distribution of a test statistic under the restricted formula rather than estimate coefficient covariance.

### Appendix A: Motivating example

The 42 RefinedWeb runs comprise seven seeds at each of six <span style="color: orange;">model</span> sizes. We retain 2,065 training-loss measurements after removing duplicate checkpoints. The checkpoint bootstrap uses 1,000 resamples of the 2,065 measurements. The stratified run bootstrap instead resamples seven entire training runs independently within each of the six size strata, retaining all of their checkpoints. For each resample we refit and evaluate the target quantity; the interval in the example is the full-data estimate plus or minus 1.96 times the standard deviation of the resampled estimates.

| Number of smallest sizes fitted | Number of larger sizes predicted | Predictions whose nominal 95% intervals contain the observed loss |
|---:|---:|---:|
| 3 | 3 | 0 |
| 4 | 2 | 2 |
| 5 | 1 | 0 |

The first fit uses only <span style="color: orange;">models</span> trained to approximately 20 tokens per parameter, whereas its target configurations use approximately 200. These three predictions miss the observed loss by 16–54 estimated standard errors. The six predictions are not independent repetitions of one experiment; the aim is to illustrate the mismatch between the uncertainty estimated by resampling checkpoints and errors in predicting larger <span style="color: orange;">models</span>.


### Appendix B: Case 1

#### Constructing the placebo variables and simulated runs

For Gemstones, we regress $$\log w_i$$ and $$\log d_i$$ separately on the actual log parameter counts $$\log N_i$$, obtaining fitted trends $$a_w+b_w\log N_i$$ and $$a_d+b_d\log N_i$$. We then construct size classes: we sort the 21 <span style="color: orange;">models</span> by parameter count and start a new size class whenever consecutive parameter counts differ by a factor of at least 1.25, giving six classes. Within each class, we subtract the class mean from each <span style="color: orange;">model</span>'s log width and log depth. For each placebo construction, we use a single random permutation $$\pi$$ within each class $$c$$ for both variables. The assigned log width is $$a_w+b_w\log N_i+(\log w_{\pi(i)}-\overline{\log w}_c)$$; the assigned log depth is constructed analogously. Thus the deviations are from class means, not regression predictions. This retains the dependence on parameter count while breaking the correspondence between architectural deviations and losses. Log parameter count explains 40.0% of the variance in the actual log width-to-depth ratio and, on average, 41.5% in the placebo ratios. The placebo constructions share the same training runs; their rejection frequencies are not estimates of false-positive rates over independent repetitions of training. Further, although assigning the placebo ratios after training cannot affect the observed losses, the population-optimal coefficient of a placebo term under a misspecified formula need not be zero.

For the simulated suites in the main experiment, we use the coefficients of Hoffmann et al. <d-cite key="hoffmann2022"></d-cite> given in Part I. We generate 20 log-spaced <span style="color: orange;">model</span> sizes from 10M to 1B parameters, cycling through final token counts of 20, 80, and 320 tokens per parameter. Checkpoints are spaced evenly in log tokens from 10% to 100% of the final count. To the log loss given by the formula, we add an independent Gaussian offset per run (standard deviation 0.003) and stationary autoregressive Gaussian noise along checkpoints (standard deviation 0.01, lag-one correlation 0.8). Each setting uses 200 independently generated suites, with one independent uniform placebo value per run. We replace $$log r$$ in Eq. (2) with the simulated placebo variable directly. This gives us a setting in which the null hypothesis is true and the formula is correctly specified.

#### Statistical tests

We fit the Chinchilla formula without the added variable by the Huber objective, then linearize the augmented formula around these coefficients with $$k=0$$. Let $$J_0$$ be its Jacobian without the placebo column and $$J$$ the Jacobian including that column. We regress the linearized response on each Jacobian by ordinary least squares. Write $$S=\mathrm{RSS}_0-\mathrm{RSS}_1$$, where $$\mathrm{RSS}_0$$ and $$\mathrm{RSS}_1$$ are the respective residual sums of squares, $$n$$ the number of checkpoint measurements, and $$g$$ the number of training runs.

| Test | Statistic and reference distribution |
|---|---|
| Checkpoint-level F-test | $$F=S/[\mathrm{RSS}_1/(n-6)]$$, compared with $$F(1,n-6)$$. |
| Corrected F-test | $$F/[1+(n/g-1)\hat\rho]$$, compared with $$F(1,g-6)$$. |
| Wild cluster bootstrap | $$S$$ compared with its empirical distribution under the restricted linearized formula. |

For the corrected F-test, we estimate a common within-run correlation from the restricted residuals $$e_i$$ as $$\hat\rho=\sum_h\sum_{i<j\in h}e_i e_j/[s^2\sum_h c_h(c_h-1)/2]$$, where $$c_h$$ is the number of checkpoints of run $$h$$ and $$s^2=e^\top e/(n-5)$$. We clip the estimate to $$[0,1]$$. This adjustment assumes a common correlation between checkpoints within a run.

For the wild bootstrap, we adjust each run's restricted least-squares residual vector by $$(I-H_{hh})^{-1/2}$$, with $$H=J_0J_0^+$$, multiply it by a random sign shared by the entire run, and add it to the restricted predictions. We compute $$S$$ on each perturbed set of observations using the same Jacobians. With 199 draws, the p-value is $$(1+\#\{S^*\geq S\})/200$$. In supplementary simulated settings with fewer than ten runs, we use Webb's six-point weights rather than random signs. All tests use a nominal significance level of 5%.

#### Does the actual width-to-depth ratio provide additional information about loss?

At each of the three checkpoint counts on Gemstones, under the wild bootstrap, we reject the null hypothesis (that $$k=0$$) at $$p=0.005$$ when using the actual ratio in , and including it reduces the Huber objective more than any of the 300 placebo ratios. We also examine whether the architectural term improves predictions of held-out larger <span style="color: orange;">models</span>. In the table, we fit with five checkpoints per run and evaluate the RMSE of predicted log validation loss at the final checkpoints of the held-out <span style="color: orange;">models</span>.

| <span style="color: orange;">Models</span> fitted | <span style="color: orange;">Models</span> predicted | Chinchilla | Chinchilla plus log width-to-depth ratio |
|---:|---:|---:|---:|
| 11 smallest | 10 | 0.0424 | 0.0456 |
| 15 smallest | 6 | 0.0092 | 0.0070 |

Including the actual ratio improves the predictions in the second comparison, but not in the first. Statistical evidence for including an additional term does not necessarily establish that including it improves extrapolation.

#### Further limitations of statistical inference

**Estimating differences in extrapolated losses.** Having enough runs to establish a difference at the scales we have trained does not imply having enough runs to establish a difference at larger scales. Using the Porian et al. <d-cite key="porian2024"></d-cite> runs, we randomly partition the seven runs at each <span style="color: orange;">model</span> size into groups of three and four, and multiply the losses in the second group by $$e^{0.02}$$ (an increase of approximately 2%). By construction, the underlying difference between the two groups is 0.02 in log loss at every training configuration. We can thus examine how readily the different procedures detect a difference of the same magnitude at configurations within and outside the range of our training runs. We fit a scaling law to each group and compare the two fitted laws at 57M parameters (11.5B tokens) and at 1B parameters (20B tokens). We repeat this experiment for 200 random partitions per dataset and checkpoint count (5, 20 or 50). For each group we estimate the standard error of its predicted log loss with each of the eleven procedures in the general uncertainty estimation section, treating runs as groups for the eight dependence-aware methods, stratifying by <span style="color: orange;">model</span> size when applicable and ordering checkpoints by token count for AR(1). We estimate the standard error of the difference by taking the square root of the sum of the squared standard errors of the two predictions, treating the estimates from the two groups as independent. We declare a difference when its magnitude exceeds 1.96 times this standard error.  At the largest trained size, ten of eleven uncertainty estimation procedures give statistically significant evidence of a difference in at least 99.5% of partitions across the settings considered. At 1B, six of the eight procedures that account for within-run dependence give such evidence in at most 2% of partitions. The other two do so in up to 7% and 36%, respectively; procedures treating checkpoints as independent do so in up to 63%. The partitions overlap in training runs, and a low rejection frequency can also arise from an overly conservative procedure. The contrast illustrates the difficulty of establishing differences in extrapolated quantities.

**Placebos assigned per <span style="color: orange;">model</span> size.** For each model size, we construct a placebo covariate by adding an independent uniform draw on $$[-1,1]$$ to its standardized log parameter count. We use this covariate in place of $$\log r$$ in Eq. (2). In a supplementary construction using only the uniform draw, the wild bootstrap rejects for 57% and 64% of the placebo variables on RefinedWeb and OpenWebText2, respectively. For the simulations, we generate 100 suites per dataset and condition, each with the real Porian design, and use ten placebo constructions per suite. The data-generating coefficients come from the Chinchilla fit to each dataset. We estimate the following noise parameters from its residuals:

| Dataset | Run offset SD | Checkpoint noise SD | Lag-one correlation |
|---|---:|---:|---:|
| RefinedWeb | 0.00150 | 0.01080 | 0.905 |
| OpenWebText2 | 0.00287 | 0.01069 | 0.886 |

We then repeat the simulation, with the same random draws, adding the mean residual of each size on the real runs to the simulated log losses. With the correctly specified formula, the rejection frequency is about 4% for both datasets. After introducing these size-level errors, it increases to 25% and 52%, respectively. This experiment does not account for all the rejections on the real runs, particularly on RefinedWeb.

**Identifying the direction of cross-modal transfer.** We examine the multimodal scaling law of Khandelwal et al. <d-cite key="khandelwal2026"></d-cite>, which has six coefficients whose signs are intended to indicate whether training on one modality helps or hurts performance on another. We randomly split the [runs](https://huggingface.co/datasets/epfl-nlp/multimodal-scaling-laws) into halves 200 times, fit the same formula to both halves and compare the signs of these six coefficients. The fits agree on all six signs in only 11 splits (5.5%), despite giving similar loss predictions. Thus, the observed runs may constrain predictions much more strongly than the signs of coefficients we intend to interpret. This raises a question of [identifiability](#identifiability) rather than prediction accuracy alone.


### Appendix C: Case 2

#### Evaluating the two experimental designs

The developers use approximately equal total training compute for their original ladders. In the held-out-budget evaluation, developer 1 fits only three of their four budgets when the target is among those four, and otherwise uses their complete ladder. Developer 2 fits six of their seven runs for each target. The compute totals in the experimental setup and the in-sample residuals in the main table are for the complete ladders, not the held-out-budget fits. At a given target budget, we omit developer 2's original run from its reference quadratic and its set of candidate configurations, so the two developers' reference estimates are not computed from identical sets of observations. We use the observed loss penalty as the second metric, rather than the loss predicted by the reference quadratic at the recommended token count.

On AdamH, the three largest deviations from the reference-optimal token counts occur at lower compute budgets. At the three highest budgets, developer 2’s held-out-budget recommendations range from 74% to 91% of the reference optimum, with observed loss penalties below 0.01.

The same evaluation on Cautious AdamC gives token count ratios of 0.87–1.23 for developer 1 and 0.33–2.24 for developer 2. When we instead retain developer 2's run at the target budget in the fitting data, the latter ratios are 0.86–1.07. This illustrates why it matters whether the recommendation is evaluated at a budget used for fitting. All runs at the seven grid budgets have just one training seed; the reference quadratic is itself an estimate based on a finite set of configurations.

#### Other experimental designs and the coverage check

We also consider ladders covering the four to seven lowest budgets of each recipe, taking the one, two, or three runs per budget nearest (in log tokens per parameter) to target ratios of 3, 5, 10, 20, or 40. Of the 120 designs, 100 have at least six runs and are fitted. The check concerning coverage of the recommended tokens-per-parameter ratio was motivated by the initial results. Among the 41 further AdamH designs, for recommendations at budgets above the fitted range, the median multiplicative deviation from the reference optimum is 1.7 for the 51 recommendations outside the fitted range and 1.2 for the 14 inside. Here the multiplicative deviation is $$\max(\hat D/D^*,D^*/\hat D)$$.

For comparison, fitting all 81 AdamH runs gives an in-range token count ratio of 0.94–1.04 and a maximum observed loss penalty of 0.003. Fitting three runs per budget nearest 20 tokens per parameter gives 0.51–0.95 and 0.028, respectively. These two comparisons are evaluated at budgets included in the fit and are not directly comparable with the main table.

#### Sensitivity and additional experiments

For each developer we omit each of their fitted budgets in turn and compute the recommended token count at every budget for every refit. The largest-to-smallest ratio across the refits ranges from 1.00 to 1.06 for developer 1 and from 1.3 to 3.5 for developer 2 on AdamH. On Cautious AdamC the corresponding ranges are 1.03–1.19 and 2.1–24. This statistic does not require an estimate of seed variation, but it is not a confidence interval or a measure of the error in the recommendation.

We can also use the existing Delphi grid to mimic a follow-up training experiment. We fit the scaling law to all seven runs of developer 2, then at each of the four lowest budgets select the trained configuration with a token count nearest the recommended one. We compare the predicted reduction in loss relative to developer 2's original configuration with the observed reduction:

| Compute budget (FLOPs) | Predicted reduction | Observed reduction |
|---|---:|---:|
| $$3\times10^{18}$$ | 0.182 | 0.121 |
| $$9\times10^{18}$$ | 0.116 | 0.001 |
| $$1.8\times10^{19}$$ | 0.059 | −0.021 |
| $$3\times10^{19}$$ | 0.067 | 0.016 |

At three of the four budgets, the observed gain is much smaller than the predicted gain. This comparison uses a single run at each configuration, and the nearest available configuration need not be the exact recommendation. It illustrates the kind of information an additional experiment could provide, rather than a guarantee that one validation run is sufficient.


### Appendix D: Case 3

#### Modeling the minimum-loss curve

To compare the two fitted formulas on the same quantity, we compute the minimum-loss curve implied by the Chinchilla formula. Tabulated FLOPs are not exactly $$6ND$$ for the Delphi runs. We therefore use two approximations: (i) minimize the fitted Chinchilla formula at the geometric mean of $$ND$$ over runs of each budget, and (ii) apply the Delphi quadratic procedure to the losses predicted by the Chinchilla formula at the configurations actually trained at that budget. On the seven AdamH budgets, these minimum-loss estimates differ from the reference minima by an RMSE of 0.68% and 0.83%, respectively. The Delphi formula, fitted directly to those minima, has an RMSE of 0.06%. Leaving each budget out in turn and predicting its minimum loss gives RMSEs of 0.90%, 1.05%, and 0.15%, respectively.

Restricting the Chinchilla fit to configurations closer to the estimated optimum reduces its prediction error at the largest target budget:

| Maximum absolute distance from optimum in $$\log_{10}D$$ | Prediction error at $$10^{23}$$ FLOPs |
|---|---:|
| All runs | +11.3% |
| 1.0 | +10.7% |
| 0.5 | +6.4% |
| 0.3 | +3.1% |
| 0.15 | +0.5% |

At width 0.3, the 33 runs have token counts within approximately a factor of two of their budget's optimum. For 20 random subsets with the same number of runs per budget, the middle 90% of prediction errors ranges from +9.1% to +12.4%. The width of 0.3 was first tried after observing the prediction errors; the full set of widths was specified afterwards. This analysis provides evidence that the observations away from the optimum influence the estimated minimum-loss relationship; it does not identify which functional assumptions are responsible or establish a generally preferable fitting procedure.

#### Uncertainty estimation

For the Chinchilla predictions, each Delphi run contributes one final loss measurement. We use the eleven procedures described in the general uncertainty estimation section, with 100 refits for subsampling, 200 for ordinary and cluster bootstraps, and 999 draws for the wild cluster bootstrap. Groups are compute budgets (seven groups) or <span style="color: orange;">model</span> sizes (22 groups) for the fit to all 81 runs. For autoregressive correlations, runs within a group are ordered by token count. The stratified group bootstrap cannot be applied here: groups defined by budget contain several <span style="color: orange;">model</span> sizes, whereas grouping by <span style="color: orange;">model</span> size leaves just one group per stratum. The ten successful procedures give nominal normal intervals in log loss, transformed back to loss. None of the intervals contains any of the seven individual observed losses at the three larger budgets.

For Delphi, the budget bootstrap resamples the fitted per-budget minima 2,000 times, redrawing samples with fewer than four distinct budgets. We do not compute this bootstrap for four fitted budgets, since every admissible sample then contains the same four minima. A second procedure resamples the residuals of each quadratic, adjusts them by $$\sqrt{n/(n-3)}$$ (where $$n$$ is the number of runs at that budget), refits the quadratics and then the scaling law. We omit draws with an invalid quadratic minimum or a nonfinite fit (5–11 failures out of 2,000, depending on the number of budgets). Unlike the budget bootstrap, this procedure produces intervals containing all three observed AdamH losses when fitting to five budgets. The residual bootstrap requires at least 20 finite draws to compute the percentile interval. We also consider leaving out one budget at a time for fits to at least five budgets, using the jackknife standard error described above to construct normal intervals. These procedures quantify variation under different resampling schemes, not all sources of prediction error.

#### Error bands from smaller extrapolation experiments

For each suite and formula, we construct a separate error band for each final fitting set. To construct this band, we use only smaller-scale extrapolation experiments whose fitting and evaluation observations belong to that final fitting set. Thus, all observations used to estimate prediction errors would have been available to us before making our final prediction. The RMSE pools the individual log-loss prediction errors, rather than averaging per-cutoff RMSEs; the largest distance among these predictions defines the distance against which we compare the final extrapolation. The scale is compute for Delphi and parameter count for the other suites.  Of the 740 predictions considered, 394 have both a completed prediction and an applicable error band and enter this analysis. The table gives the number of these predictions whose observed losses fall within the error bands defined in the main text, grouped by the ratio of the final extrapolation distance to the largest distance used to construct the band.

| Training suite / formula | At most 1 | Above 1, at most 10 | Above 10 |
|---|---:|---:|---:|
| Delphi / Delphi | 7/8 | 4/8 | 2/5 |
| Delphi / Chinchilla | 61/64 | 27/40 | 0/7 |
| Gemstones | 13/14 | 4/14 | 0/6 |
| Multimodal | 143/151 | 61/71 | — |
| Porian | 2/2 | 4/4 | — |
| Pooled | 226/239 | 100/137 | 2/18 |
| Equal weight per data suite | 96% | 70% | 8% |

In the equal-weight calculation, the two Delphi formulas form one data suite. Predictions share training runs and fitted coefficients, and the longest-distance group has only two data suites. We also restrict the analysis to bands constructed from at least ten predictions: pooled coverage is 217/228, 88/111, and 0/7 in the same three groups. Under a log-distance ratio, $$\log d_{\mathrm{target}}/\log d_{\mathrm{validated}}$$, using cutoffs of 1 and 2, pooled coverage is 226/239, 91/109, and 11/46 (all bands); equal-weight coverage is 96%, 88%, and 47%. The log-distance cutoffs were selected after inspecting other bins. These results support the broad observation that the distance over which we validate a prediction matters, not a universal calibration rule for extrapolation.


### Appendix E: Case 4

The two selection procedures are matched in the largest available <span style="color: orange;">model</span> size and number of seeds, not total training compute. Training the full ladder requires approximately 1.3–2.9 times as much compute as training only the largest available configuration (2.87, 1.32, 1.61 and 1.38 times at the four cutoffs, respectively).
For the three-coefficient formula in Case 4, the implementation uses $$N/10^8$$ as its independent variable; this rescaling can be absorbed into the coefficient $$A$$. For accuracy, we fit to one minus accuracy.

#### How robust are the recipe-selection results?

**Sensitivity to the set of recipes.** Our 300 pairwise comparisons are not independent, as each recipe appears in 24 comparisons. To examine how sensitive our results are to the particular collection of recipes, we sample 25 recipes with replacement and compute the difference in the fraction of incorrect selections between the two approaches over the resulting pairs (excluding comparisons of a recipe with itself). We repeat this procedure 2,000 times.

The table gives the middle 95% of these differences, multiplied by 300 to facilitate comparison with the selection counts in the main text. Negative differences favor direct ranking.

| Metric | 20M | 60M | 150M | 300M |
|---|---:|---:|---:|---:|
| C4 | [−131.5, −42.2] | [−50.3, −7.3] | [−54.6, −7.2] | [−48.4, −3.1] |
| Pile | [−53.1, −4.2] | [−16.7, 18.8] | [−10.5, 19.9] | [−11.5, 13.5] |
| Accuracy | [−39.4, 17.8] | [−58.5, 19.7] | [−11.7, 18.6] | [−29.7, 7.3] |

The disadvantage of extrapolation on C4 persists across all four cutoff sizes under this analysis. On the Pile and average accuracy, the differences are generally small relative to their variation across recipe resamples. The analogous analysis of mean regret gives similar results, although on accuracy at 300M the range excludes zero in favor of direct ranking.

These ranges characterize sensitivity to the collection of recipes, rather than uncertainty arising from variation across training seeds. Further, since the 25 recipes are not necessarily representative of a well-defined population of training recipes, we interpret the results as a sensitivity analysis rather than as population-level confidence intervals.

**Uncertainty in the reference rankings.** We evaluate our selections against rankings obtained from just three seeds per recipe at 1B parameters. For recipes with very similar performances, a disagreement with this ranking need not imply that we have selected the recipe with worse expected performance.

We therefore repeat our evaluation, restricting it to recipe pairs for which the nominal 95% Welch interval for the difference in mean performance at 1B excludes zero. This changes only which pairs we evaluate, not how either approach makes its selections.

| Metric | Largest available size | Pairs | Incorrect selections | Mean regret |
|---|---:|---:|---:|---:|
| C4 | 20M | 295 | 24 / 109 | 0.003129 / 0.053467 |
| C4 | 60M | 295 | 7 / 31 | 0.000338 / 0.002966 |
| C4 | 150M | 295 | 2 / 28 | 0.000033 / 0.002514 |
| C4 | 300M | 295 | 3 / 22 | 0.000043 / 0.001728 |
| Pile | 20M | 283 | 30 / 52 | 0.012856 / 0.019450 |
| Pile | 60M | 283 | 23 / 20 | 0.008752 / 0.003797 |
| Pile | 150M | 283 | 16 / 9 | 0.004994 / 0.001510 |
| Pile | 300M | 283 | 8 / 6 | 0.001871 / 0.001049 |
| Accuracy | 20M | 210 | 42 / 53 | 0.004622 / 0.006104 |
| Accuracy | 60M | 210 | 35 / 53 | 0.003707 / 0.006908 |
| Accuracy | 150M | 210 | 29 / 29 | 0.003307 / 0.003147 |
| Accuracy | 300M | 210 | 18 / 29 | 0.002025 / 0.003172 |

*Each cell in the last two columns reports the result for direct ranking followed by scaling-law extrapolation. Regret is measured in nats of log perplexity or accuracy as a fraction.*

The main result on C4 persists, so the poorer performance of extrapolation cannot simply be attributed to disagreement over recipes whose performances are difficult to distinguish at 1B. On the Pile, however, extrapolation gives lower observed regret at three of the four cutoff sizes.

**Choice of scaling law formula.** To examine whether the particularly poor results on C4 are specific to our chosen formula, we also fit a power law in compute without an additive asymptote, following one of the approaches evaluated by Magnusson et al. <d-cite key="magnusson2025"></d-cite>.

| Procedure | 20M | 60M | 150M | 300M |
|---|---:|---:|---:|---:|
| Direct ranking | 26 | 9 | 3 | 4 |
| Power law in <span style="color: orange;">model</span> size with asymptote | 112 | 35 | 30 | 24 |
| Power law in compute without asymptote | 49 | 69 | 17 | 16 |

*Number of incorrect selections on C4 out of 300 recipe pairs.*

The alternative formula considerably improves selection accuracy at the 20M cutoff. Unlike with the original formula, the difference between extrapolation and direct ranking at this cutoff is inconclusive under recipe resampling. The magnitude of the failure thus depends considerably on our choice of formula, although neither of the two formulas gives fewer incorrect selections than direct ranking on C4 at any of the four cutoffs.

#### When is ranking at a smaller model size sufficient?

There are two reasons why ranking recipes at a smaller <span style="color: orange;">model</span> size might lead us to select the wrong recipe. First, we may have incorrectly estimated the difference in performance at the smaller <span style="color: orange;">model</span> size due to variation across seeds. Second, even if we have accurately estimated this difference, the relative performance of the recipes may change with scale.

{% include figure.liquid path="assets/img/2027-04-30-in-scaling-we-trust/case4_sources_of_selection_error_schematic.png" class="img-fluid" %}

**Does accounting for seed variation help?** To investigate the first of these problems, we repeat our direct ranking experiment, but this time only select a recipe when we have statistical evidence that it performs better than the alternative at the smaller <span style="color: orange;">model</span> size. Specifically, we compute a nominal 95% Welch interval for the difference in mean performance using the three seeds per recipe, and make a selection only if this interval excludes zero. The Welch interval estimates uncertainty in the difference between the two means without assuming equal variances across recipes.

{% include figure.liquid path="assets/img/2027-04-30-in-scaling-we-trust/case4_direct_ranking_uncertainty.png" class="img-fluid" %}

On C4, when ranking recipes at 60M parameters, this reduces the number of incorrect selections from nine to zero, while still allowing us to make a selection for 249 of the 300 pairs. On the Pile, however, at the same <span style="color: orange;">model</span> size, we still make 20 incorrect selections among the 276 pairs for which the interval excludes zero. While accounting for seed variation can help us establish which recipe performs better at a smaller <span style="color: orange;">model</span> size, it does not tell us whether this difference persists at larger <span style="color: orange;">model</span> sizes.

**Can seed variation alone explain the changes in rankings we observe?** To better understand the contrasting results on C4 and the Pile, we simulate a setting in which the expected differences in performance between recipes remain constant across <span style="color: orange;">model</span> sizes, but our estimates of these differences are subject to noise.

For each recipe, we use its three-seed mean performance at 1B parameters as its underlying performance value. At each <span style="color: orange;">model</span> size, we independently add Gaussian noise to this value, with variance equal to the average within-recipe seed variance at that size divided by three. This approximates the variation we would expect when estimating mean performance using three seeds. Since the underlying differences between recipes are fixed, any changes in their rankings across <span style="color: orange;">model</span> sizes arise solely from the added noise. We repeat this simulation 2,000 times.

| Evaluation metric | Observed ranking reversals | Middle 95% of simulated reversals |
|---|---:|---:|
| C4 | 3.0% | 0.7–4.0% |
| Pile | 8.7% | 1.0–4.3% |
| Average accuracy | 22.3% | 4.7–11.0% |

*Percentage of recipe pairs whose rankings change between 60M and 1B parameters.*

On C4, the observed frequency of ranking reversals lies within the range obtained from our simulations. The same holds when comparing the 150M and 300M <span style="color: orange;">models</span> with the 1B <span style="color: orange;">models</span>, although not at the 20M cutoff. On the Pile and average accuracy, however, we observe considerably more ranking reversals between 60M and 1B than we would expect under our <span style="color: green;">model</span> of seed variation.

These results help explain why accounting for seed variation is particularly useful when ranking recipes on C4. On the Pile, in contrast, we have more reason to want to account for changes in relative performance with scale. Whether fitting scaling laws actually helps us account for these changes is, of course, a separate question.

There are several limitations to this analysis: we assume independent Gaussian noise, use a pooled estimate of seed variance rather than recipe-specific variances, and treat our estimates of performance at 1B as the underlying performance values. Consequently, agreement with the simulated reversal frequencies does not establish that seed variation is the only source of ranking changes. The analysis is also retrospective, as it uses information about the 1B <span style="color: orange;">models</span>.

#### Could we have anticipated whether fitting scaling laws would help?

We examine whether comparing the two selection procedures at intermediate <span style="color: orange;">model</span> sizes could have informed our choice of procedure for selecting recipes at 1B parameters.

For each of the twelve settings in the main experiment (three metrics and four largest available <span style="color: orange;">model</span> sizes), we conduct all feasible smaller-scale selection experiments. In each experiment, we use runs up to a smaller cutoff size to select recipes for an intermediate target size, requiring that at least four distinct <span style="color: orange;">model</span> sizes are available for fitting the scaling law. Importantly, the intermediate target size must not exceed the largest <span style="color: orange;">model</span> size available in the corresponding main experiment: we use only information that would have been available before making our selections at 1B.

We consider two rules for deciding which selection procedure to use:

- Choose the procedure with the fewest incorrect selections, on average across the available intermediate-scale experiments.
- Choose the procedure with the fewest incorrect selections in the intermediate-scale experiment with the largest extrapolation distance.

Both rules were specified before conducting this analysis.

The first rule favors direct ranking in all twelve settings. At 1B parameters, direct ranking gives fewer incorrect selections in five settings for which the difference in selection counts is robust to recipe resampling (all four C4 settings and the 20M Pile setting). The remaining seven comparisons are inconclusive under recipe resampling. The second rule favors extrapolation for average accuracy at the 60M and 300M cutoffs, both of which are among the inconclusive settings.

Thus, these intermediate-scale experiments would generally not have encouraged us to use extrapolation in settings where it subsequently leads to considerably worse selections. However, since none of our settings establishes an advantage for extrapolation at 1B, these results do not establish whether either rule would help us identify situations in which fitting scaling laws is beneficial. In particular, the first rule performs no better than simply always choosing direct ranking on this suite.

