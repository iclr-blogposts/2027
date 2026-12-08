---
layout: distill
title: An Overview on the Usage of Neural ODEs within Neural Networks
description: Neural Ordinary Differential Equations (NODEs) replace
  discrete stacks of hidden layers with continuous-time dynamics
  parameterized by neural networks. This blog post introduces some basic types of
  NODEs and looks at GREAD as an example of incorporating NODE
  dynamics into graph neural networks. Selected GREAD node-classification experiments are reproduced to compare and
  validate performance, followed by a discussion of practical
  limitations involving numerical solvers, stochastic dynamics, and
  stiffness.
date: 2027-04-30
future: true
htmlwidgets: true

# anonymize when submitting
authors:
  - name: Anonymous

# do not fill this in until your post is accepted and you're publishing your camera-ready post!
# authors:
#   - name: Albert Einstein
#     url: "https://en.wikipedia.org/wiki/Albert_Einstein"
#     affiliations:
#       name: IAS, Princeton
#   - name: Boris Podolsky
#     url: "https://en.wikipedia.org/wiki/Boris_Podolsky"
#     affiliations:
#       name: IAS, Princeton
#   - name: Nathan Rosen
#     url: "https://en.wikipedia.org/wiki/Nathan_Rosen"
#     affiliations:
#       name: IAS, Princeton

# must be the exact same name as your blogpost
bibliography: 2027-04-30-an-overview-on-the-usage-of-neural-odes-within-neural-networks.bib

# Add a table of contents to your post.
#   - make sure that TOC names match the actual section names
#     for hyperlinks within the post to work correctly.
toc:
  - name: Introduction
  - name: What are Neural ODEs?
  - name: What are some existing Neural ODEs?
    subsections:
      - name: Augmented ODEs
      - name: Latent ODEs
  - name: What Models use NODEs?
  - name: Graph Neural Reaction-Diffusion Network (GREAD)
    subsections:
      - name: Results
        subsections:
          - name: Experimental Setup
          - name: Classification Accuracy
          - name: Results Validation
  - name: Limitations
  - name: Conclusion
---


# Introduction

Many neural networks, such as ResNet, VGG, and DenseNet
<d-cite key="he2016deep,simonyan2015very,huang2017densely"></d-cite>, are composed of
many stacked hidden layers on top of one another in hopes of ensuring
that the model learns rich and complex dynamics within the task at hand.
This naturally leads to large amounts of computational cost, which may
or may not lead to substantial rewards in terms of accuracy and/or
generalizability. That said, by introducing ODEs into the learning
process, convergence may be achieved significantly faster. Neural ODEs
(NODEs) are a way of replacing stacks of hidden layers with a
parameterizable differential equation, fundamentally changing how a
network's hidden state evolves over time, both in speed and memory cost
<d-cite key="chen2018neural"></d-cite>.

In this blog post, a survey of existing methods will be explored, and
the following questions will be addressed: 1. What are NODEs and how are
they implemented into models? 2. How can NODEs be adapted to fit various
use cases based on prior knowledge of the task at hand? 3. How do models
leverage the properties of NODEs to create new architectures?

# What are Neural ODEs?

The general formulation for gradient descent is commonly known to be:

$$h(t+1) = h(t) - \alpha(\nabla J(\theta_n)),$$

where $h(\cdot)$ is a parameter at time $t$, $\alpha$ is the learning
rate, and $\nabla J(\theta_n)$ is the gradient of the loss function $J$.
While this specific formula may not be used for all models, the form the
equation takes generally stays consistent. For example, in ResNet, the
update function can be seen as follows:

$$h(t+1) = h(t) + f(h(t),\theta(t)).$$

Notice how the only parameter that changes is the final term
$f(h(t),\theta(t))$ that represents the change you want to make to the
hidden state of the system. A natural extension of this can be surmised
as $$h(t+1) = h(t) + \frac{dh}{dt}, $$ where once again the last term
$\frac{dh}{dt}$ represents some change made to the system. This
generalization thus gives way to the interpretation that the output of
the network can be solved directly through the solution of an initial
value problem via an ODE solver. This is the *essence* of a NODE.

You may now be asking "Why should we go through this process instead of
just using some simpler update function! Isn't this just the same thing
as before?" And this is natural, given this general formula doesn't
really do much. However, by allowing this form, it grants us access to a
number of existing tools and theoretical properties such as
<d-cite key="chen2018neural"></d-cite>:

-   **Memory efficiency**: Instead of storing every intermediate
    activation, the ODE can be solved directly for the gradient, thus
    bypassing growing memory costs with model depth

-   **Adaptive computation** There are countless ways to solve for ODEs
    all with their own errors. Depending on the model, different solvers
    can be used to prioritize speed of computation over accuracy,
    depending on the number of function evaluations (NFE) you wish to
    permit.

-   **Parameter efficiency** The same parameterized dynamics $f_\theta$
    can be evaluated throughout the continuous-depth transformation, so
    increasing the number of solver steps does not necessarily introduce
    additional model parameters.

# What are some existing Neural ODEs?

With the basic NODE as a starting point, let's explore some existing
techniques that are used to introduce unique properties into our update
functions.

## Augmented ODEs

    ![picture of Node and ANODE trajectories](NODEvANODE.png)
  -------------------------------------------------------------
   *Fig 1. The difference between NODE and ANODE trajectories*

Continuous gradient descent tends to follow a relatively natural
intuition, where all weight updates flow towards a local minimum.
However, this approach includes a geometric restriction. Let's suppose
during training that there are two different inputs being used, input A
and input B. Both inputs follow their natural trajectory towards the
local minimum of the dataset as the model learns. Since this process is
continuous, **the two trajectories of input A and B can never cross each
other** (interestingly, in discrete cases, this actually turns out to be
false, but for the purposes of this blog post, we will only consider
continuous processes) <d-cite key="dupont2019augmented"></d-cite>.

Augmented NODEs solve this issue by changing the number of dimensions
used to converge to the solution. This can be seen in the following
equation:

$$\frac{d}{dt}\begin{bmatrix} h(t) \\ a(t) \end{bmatrix} = f\left(\begin{bmatrix} h(t) \\ a(t) \end{bmatrix}, t\right), \qquad \begin{bmatrix} h(0) \\ a(0) \end{bmatrix} = \begin{bmatrix} x \\ 0 \end{bmatrix},$$

where $a(t)$ is initialized as a zero vector with $p$ extra dimensions.
By adding these extra dimensions, the trajectories of flow can now
bypass each other, increasing overall speed of convergence for the model
<d-cite key="dupont2019augmented"></d-cite>.

As a side note, in real-world scenarios we generally do not know what
the expected trajectory of updates is going to be; As such if we
introduce these extra dimensions into the model, while there is a chance
that it might speed up convergence, it could also just end up bloating
the model. An area of interest could be figuring out what is the minimum
number of dimensions to add to the NODEs to minimize the number of
functional evaluations (NFE) that the model needs to conduct for a given
task.

## Latent ODEs

   ![Latent ODE pipeline](Latent_ODE.png)
  ----------------------------------------
        *Fig 2. Latent ODE pipeline*

While standard Neural ODEs directly evolve a hidden state through
continuous time, Latent ODEs instead model a trajectory through an
underlying latent space. A sequence of observations is first encoded
into a distribution over an initial latent state $z_0$. After sampling
$z_0$, its evolution is governed by a Neural ODE,

$$
\frac{dz(t)}{dt}=f_\theta(z(t),t),
$$

which produces a continuous latent trajectory $z(t)$. The latent states
can then be decoded back into the observation space at any desired time
<d-cite key="rubanova2019latent"></d-cite>. This creates an encoder-ODE-decoder architecture
in which the ODE explicitly represents the underlying continuous-time
dynamics, while the encoder determines the initial condition from the
available observations (see Fig. 2).

Unlike a standard Neural ODE, the initial state is therefore not simply
an observed input but a latent random variable inferred from the data.
This gives the model a distribution over possible trajectories and
allows uncertainty about the underlying state to be represented
explicitly. Because the ODE defines $z(t)$ continuously, the model can
also evaluate the latent state at arbitrary times, making Latent ODEs
particularly natural for irregularly sampled time-series data where
observations may occur at unequal intervals <d-cite key="rubanova2019latent"></d-cite>.

# What Models use NODEs?

There are a number of ML models that implement NODEs, such as GREAD
<d-cite key="choi2023gread"></d-cite>, FFJORD <d-cite key="grathwohl2019ffjord"></d-cite>, and ODE-RNNs
<d-cite key="rubanova2019latent"></d-cite>. For the purposes of this post, we will go over
only GREAD, but I encourage readers to look into the other models as
they have some fun intuitive interpretations.

## Graph Neural Reaction-Diffusion Network (GREAD)

The primary motivation behind GREAD is to prevent **oversmoothing**,
where repeated diffusion causes the representations of neighboring nodes
to become increasingly similar. This is done by adding a reaction
component $\mathbf r(\mathbf H(t))$ to our ODE via:

$$\mathbf H(T) = \mathbf H(0) + \int_0^T f(\mathbf H(t)) dt,$$

where
$f(\mathbf H(t)) := \frac {d\mathbf H(t)}{dt} = -\alpha \mathbf{LH}(t) + \beta \mathbf r(\mathbf H(t))$
and $\alpha, \beta$ are learnable parameters <d-cite key="choi2023gread"></d-cite>.

To test whether the addition of a reaction term addresses this problem,
Choi et al. construct a synthetic graph using a contextual stochastic
block model (cSBM) containing 100 nodes and evaluate GNNs with up to 40
layers <d-cite key="choi2023gread"></d-cite>.

The amount of oversmoothing is measured using the **Dirichlet energy**
of the node representations,

$$
E(\mathbf{H},\mathbf{A})
=
\frac{1}{N}\sum_{i}\sum_{j\in\mathcal{N}_i}
\|\mathbf{H}_i-\mathbf{H}_j\|_2^2.
$$

This quantity measures how different the representations of connected
nodes remain. If diffusion causes all node representations to converge
toward the same value, then

$$
E(\mathbf{H},\mathbf{A})\rightarrow 0,
$$

providing a direct indication of oversmoothing.

   ![Dirichlet energy on synthetic data](dirichlet_kernel.png)
  --------------------------------------------------------------
   *Fig 3. Evolution of the Dirichlet energy on synthetic data*

Figure 3 compares the Dirichlet energy as the network depth increases.
Conventional diffusion-based GNNs such as GCN and GAT rapidly lose
energy, with their Dirichlet energy approaching zero within the first
few layers. GREAD, on the other hand, prevents the representations from
collapsing in this manner due to the reaction component, allowing the
Dirichlet energy to remain bounded as the effective depth increases
<d-cite key="choi2023gread"></d-cite>.

This experiment demonstrates the purpose of the reaction term in GREAD
particularly clearly. **Diffusion encourages neighboring representations
to become similar, while reaction can counteract this process and
preserve differences between nodes.** The reaction-diffusion formulation
therefore allows a continuous-depth graph network to propagate
information through the graph without necessarily forcing all node
representations toward the same state.

## Results

The Dirichlet energy experiment shows that the reaction term keeps node
representations from collapsing. The more practical question is whether
this actually improves accuracy on real graphs. In this section, we go
through the paper's node-classification results and check them against a
re-run of the authors' released code.

**Scope of our validation.** The paper evaluates GREAD on nine
benchmarks <d-cite key="choi2023gread"></d-cite>. We re-ran only the three smallest ones:
Texas, Wisconsin, and Cornell (all from the WebKB collection, all
heterophilic). The other six (Film, Squirrel, Chameleon, Cora, Citeseer
and PubMed) were not re-run, because training would take too long on the
CPU we had available. Everything about those six datasets in this post
is therefore taken from the paper and is **not independently verified**.
In particular, we did **not** re-run any homophilic dataset, so our
validation says nothing about the paper's homophilic results.

### Experimental Setup

The datasets are usually split by their **homophily ratio**: the
fraction of edges that connect two nodes with the same label. On
*homophilic* graphs (high ratio), neighbors tend to share a label, so
smoothing features across edges helps. On *heterophilic* graphs (low
ratio), neighbors usually have *different* labels, so a purely diffusive
model mixes together exactly the information it needs to keep apart.
These graphs are where we would expect the reaction term to matter most
<d-cite key="choi2023gread,pei2020geomgcn"></d-cite>.

  Dataset     Type             Nodes   Edges   Classes   Homophily ratio
  ----------- -------------- ------- ------- --------- -----------------
  Texas       Heterophilic       183     279         5              0.11
  Wisconsin   Heterophilic       251     466         5              0.21
  Cornell     Heterophilic       183     277         5              0.30

*Table 1. Statistics of the three datasets used for validation (a subset
of Table 3 of the paper) <d-cite key="choi2023gread"></d-cite>.*

Following the paper, every model is trained for 200 epochs with Adam on
the 10 fixed 48%/32%/20% train/validation/test splits of Pei et al.
<d-cite key="pei2020geomgcn,choi2023gread"></d-cite>. For each split, we report the test
accuracy at the epoch with the best validation accuracy. Results are
given as the mean ± standard deviation over the 10 splits.

We reran the experiment using the authors' published code for GREAD to
see if we could validate their results <d-cite key="greadgithub"></d-cite>. The model was run
using the best hyperparameters, though some changes had to be made to
the script to ensure compatibility of the PyTorch/PyTorch Geometric
libraries with CPU. That said, the model's code itself was not changed.

### Classification Accuracy

We focus on the reaction-diffusion variant introduced by the paper,
**GREAD-BS** (blurring-sharpening). We compare it against GRAND, its
purely diffusive ancestor, and against the strongest baselines in the
paper. The baseline rows are copied from the paper and were not re-run
<d-cite key="choi2023gread"></d-cite>.

  -----------------------------------------------------------------------
  Method               Texas            Wisconsin           Cornell
  -------------- ------------------ ------------------ ------------------
  GRAND              75.68±7.25         79.41±3.64         82.16±7.09
  (diffusion                                           
  only)                                                

  GloGNN             84.32±4.15         87.06±3.53         83.51±4.26

  ACM-GCN            87.84±4.40         88.43±3.22         85.14±6.07

  Sheaf              85.05±5.51         89.41±4.74         84.86±4.71

  GRAFF              88.38±4.53         87.45±2.94         83.24±6.49

  **GREAD-BS       **88.92±3.72**     **89.41±3.30**     **86.49±7.15**
  (paper)**                                            

  GREAD-BS (our      83.78±5.27         83.53±5.56         74.59±4.05
  run)                                                 
  -----------------------------------------------------------------------

*Table 2. Mean ± std. test accuracy (%) over 10 splits. Baselines were
provided by the paper <d-cite key="choi2023gread"></d-cite>.*

Across all nine datasets of the original paper (including the 3 tested
in Table 2), GREAD-BS is reported to have the best average rank of the
28 baselines (1.56; the next best, GloGNN, is at 8.17) and the highest
average accuracy (76.64%). What makes GREAD-BS notable is that it does
this consistently. GCNII, for instance, is essentially tied with
GREAD-BS on the homophilic graphs (88.37 vs. 88.57 on Cora, 90.15
vs. 90.23 on PubMed) but falls well behind on the heterophilic ones
(77.57 vs. 88.92 on Texas and 77.86 vs. 86.49 on Cornell; on Squirrel
the gap is 38.47 vs. 59.22). GREAD-BS stays at or near the top on both
kinds of graph <d-cite key="choi2023gread"></d-cite>.

### Results Validation

Our re-run reproduces the paper's qualitative picture only partially:
GREAD-BS beats the diffusion-only GRAND on Texas and Wisconsin, but not
on Cornell, and its accuracy is below the paper's on all three datasets.

-   **Gaps:** On the three WebKB graphs, our mean accuracy is below the
    paper's by 5.1 (Texas), 5.9 (Wisconsin) and 11.9 (Cornell) points,
    which are relatively large discrepancies. That said, there could be
    a few explanations for these differences.
-   **Possible reasons**:
    -   The released code does not set a random seed, and the WebKB test
        sets are tiny (37--51 nodes), so a single node changes accuracy
        by about 2--3 points.
    -   Some of the hyperparameters hard-coded in the repository differ
        from the paper's best-hyperparameter table (Table 13)
        <d-cite key="choi2023gread,greadgithub"></d-cite>, for example the Texas learning
        rate and the Wisconsin integration time $T$. We used the values
        hard-coded in the repository's `best_params_dict` (run with
        `--use_best_params`), not the values printed in the paper's
        table. For the three datasets we ran, the two sources agree on
        Cornell, differ on the learning rate for Texas (0.0188 in the
        code vs. 0.0100 in the paper), and differ on $T$ for Wisconsin
        (1.75 in the code vs. 0.75 in the paper).
    -   Software versions differ (current PyTorch / PyTorch Geometric
        vs. the PyTorch 1.11 / PyG 2.0.4 the paper used), and we
        replaced the compiled `torch_sparse` / `torch_scatter` libraries
        with equivalent pure-PyTorch code.
    -   Hardware differs (CPU vs. RTX 3090).

Overall, our re-run supports the paper's central idea only in part. On
two of the three heterophilic graphs we tested (Texas and Wisconsin),
reaction-diffusion clearly beat the diffusion-only GRAND, which is
consistent with the claim that a reaction term helps where diffusion
fails. We could not reproduce the paper's reported accuracies, though,
and on Cornell our result fell below the diffusion-only baseline. We
also did not test any homophilic graph. A fair summary is that the
qualitative trend is plausible on small heterophilic graphs, but the
exact numbers should be treated with caution.

# Limitations

NODEs make the assumption that the modeled hidden state that you work
with contains a continuous and smooth flow that may go towards
convergence, however this is not the case for all problems. For example,
presume the task you are working on requires stochastic analysis. Since
NODEs tend to be deterministic processes, this could lead to increased
difficulty during training <d-cite key="kidger2021neuralsde"></d-cite>. Additionally, as the
complexity of the dataset's vector field increases, the reduction in
computational cost becomes marginal compared to simpler methods.
Specifically, it has been found that stiffness within vector fields can
force the solver to take smaller steps toward convergence, increasing
the overall computational cost of training a model
<d-cite key="kim2021stiff,kelly2020easy"></d-cite>.

# Conclusion

Neural ODEs take a relatively simple and commonly used update function
and turn it into an incredibly flexible tool, allowing for model
architectures to be designed to evolve based off of surrounding
theoretical knowledge of the problem at hand. That said, they are not a
solution without drawbacks, as including NODEs also means that the
model's architecture needs to be designed around the settings of the ODE
solver being used. Overall, by introducing NODEs into a model, it allows
the user to choose variants that best suit the user's needs based solely
on data structure and intuitive data interaction, which may help in the
process of creating newer models.

Future work could include further exploration of stochastic-process
methods and improvements in computational stability
<d-cite key="kidger2021neuralsde,kim2021stiff"></d-cite>.
