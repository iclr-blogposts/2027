---
layout: distill
title: "Benchmarking Traffic Accident Prediction: Challenges, Design Principles, and Beyond"
description: Machine learning can find high-risk roads before accidents occur by combining road networks with traffic volume, weather and satellite images, but results are hard to compare across studies. In this blogpost, we identify three challenges in benchmarking accident prediction regarding labels, features and evaluation metrics, and propose three corresponding design principles. Finally, we provide insights to design models that weigh road features against the accident history, and we discuss why agencies need explanations before acting on their predictions.
date: 2027-04-30
future: true
htmlwidgets: true
hidden: false
related_posts: false

authors:
  - name: Anonymous

bibliography: 2027-04-30-traffic-accident.bib

toc:
  - name: Overview
  - name: Background
  - name: Problem Setup
  - name: Existing Benchmarks
  - name: Challenges in Benchmarking
  - name: Benchmark Design Principles
  - name: Beyond Benchmarking
  - name: Discussion
---

## Overview

Traffic accidents kill about 1.16 million people each year <d-cite key="who2026road"></d-cite>, including 40,901 in the United States in 2023 <d-cite key="nhtsa2025overview"></d-cite>. Machine learning offers a way to find high-risk roads before accidents occur. One way to model this problem is to view the road network as a graph. Road segments are edges and intersections are nodes. Both carry features such as traffic volume and weather, and newer sources add satellite images and images from the cameras of autonomous vehicles. The label of an edge counts the accidents recorded on it in a period. However, the labels are usually noisy, features are missing in a pattern that models can exploit, and common metrics do not match how agencies choose roads. We propose a benchmark design principle for each of these problems.

Then, we discuss two extensions. The first concerns model design. The accident record of an edge ranks edges better than its road features, but a short record is noisy. Thus, a model should weigh the two sources by how certain the features are. The second concerns explainability. An accurate ranking does not tell an agency why an edge is flagged or what to change. Thus, a model that informs safety decisions should also explain its predictions.

## Background

{% include figure.liquid path="assets/img/2027-04-30-traffic-accident/headlines.png" class="img-fluid" %}
<div class="caption">
Figure 1. The World Health Organization (WHO) describes road safety as an urgent global issue. More than 2 people die on the roads every minute. Screenshot of the <a href="https://www.who.int/news/item/13-12-2023-despite-notable-progress-road-safety-remains-urgent-global-issue">WHO news release</a>, 13 December 2023.
</div>

Road accidents also injure 20 to 50 million people each year <d-cite key="who2026road"></d-cite>. 92% of road deaths occur in developing countries, and more than half of the victims are pedestrians, cyclists and motorcyclists. The burden is also large in developed countries. In the United States, the National Highway Traffic Safety Administration (NHTSA) estimates 36,640 deaths in 2025 <d-cite key="nhtsa2026early"></d-cite>. Accidents in 2023 led to more than 2.8 million emergency-department visits, and the deaths that year cost over \\$457 billion <d-cite key="cdc2026transportation"></d-cite>. An earlier NHTSA study put the societal cost of accidents in 2019 at \\$340 billion, or 1.6% of GDP <d-cite key="blincoe2023economic"></d-cite>. Between 2014 and 2023, deaths on urban roads rose by 50% while rural deaths stayed flat.

{% include figure.liquid path="assets/img/2027-04-30-traffic-accident/us_deaths_urban_rural.png" class="img-fluid" %}
<div class="caption">
Figure 2. U.S. traffic deaths by rural or urban road, 2014 to 2023, excluding deaths with an unknown road type. Data from NHTSA, FARS 2014 to 2022 Final File and 2023 Annual Report File.
</div>

The United Nations aims to halve road deaths by 2030. In the United States, the Federal Highway Administration's Complete Streets resources build safety into street design <d-cite key="fhwa2024completestreets"></d-cite>, and the Safe Streets and Roads for All program allocates \\$5 billion over 2022 to 2026 for local safety improvements <d-cite key="usdot2026ss4a"></d-cite>. However, road safety remains largely reactive, since dangerous roads are often identified only after accidents happen, and safer vehicles alone have not closed this gap. Knowing which roads are dangerous, when and why, before accidents occur, calls for data-driven prediction.

Machine learning can combine the data that transportation systems collect to estimate accident risk on each road segment, measured as an accident count or a severity-weighted count. In the next section, we provide the preliminaries to model this problem.

## Problem Setup

{% include figure.liquid path="assets/img/2027-04-30-traffic-accident/road_graph.png" class="img-fluid" %}
<div class="caption">
Figure 3. Accident prediction on a road graph. Nodes are intersections and dead ends, and edges are road segments, with both carrying features. The label counts the accidents recorded on each edge in each time step.
</div>

### The Road Network

The literature on road accident prediction typically uses a graph $$G = (V, E)$$ to model the road network, with five components.

- **Nodes** $$v \in V$$ represent intersections and dead ends.
- **Edges** $$(u, v) \in E$$ are the road segments between nodes.
- **Node features** $$x_v$$ describe a node, including its degree, the weather in that area, and a satellite image of its surroundings.
- **Edge features** $$e_{uv}$$ describe an edge, including its type, length, number of lanes, speed limit and traffic volume.
- **Labels** are the accident records on an edge. Counting the records on edge $$(u, v)$$ in time step $$t$$ gives the label $$y_{uv}^t$$. It is kept as a count for regression or turned into a binary occurrence for classification.

<!-- The related benchmarks are based on similar graph structures, with some minor variations. TAP <d-cite key="huang2023tap"></d-cite> labels each intersection with the occurrence and severity of accidents. Nippani et al. <d-cite key="nippani2023graph"></d-cite> use edge labels to predict the monthly number of accidents on each edge. MMTraCE <d-cite key="zhang2026mmtrace"></d-cite> uses nodes labeled with weather, road type, and even a satellite image of the surrounding area. GSNet <d-cite key="wang2021gsnet"></d-cite> and RiskOracle <d-cite key="zhou2020riskoracle"></d-cite> use grid cells or regions as nodes and connect them to neighboring nodes. -->

### The Prediction Task

Given the graph as the input, a model $$f$$ predicts the risk for every edge

$$
\hat{y}^{\,t+1} = f\left(G,\ \{x_v\},\ \{e_{uv}\},\ y^{\,1}, \dots, y^{\,t}\right).
$$

We focus on time steps up to a year or no time step when places are ranked by the long-term risk.

### Examples

We provide three edges in Boston as examples.

{% include figure.liquid path="assets/img/2027-04-30-traffic-accident/ma_examples.png" class="img-fluid" %}
<div class="caption">
Figure 4. Three edges in Boston, with the satellite image centered on one end of each edge.
</div>

| | Southeast Expressway (I-93) | Atlantic Avenue | Saint Botolph Street |
| --- | --- | --- | --- |
| Road type, length | motorway, 2,045 m | primary, 100 m | residential, 82 m |
| Traffic volume per day | 359,550 | missing | missing |
| Weather, January 2022 | -2.3 °C, 59.1 mm precipitation | -2.3 °C, 59.1 mm precipitation | -2.3 °C, 59.1 mm precipitation |
| Satellite image | multi-lane highway, rail line, parking lot | large intersection, crosswalks, bike lane | narrow streets lined with parked cars |
| Accidents per month, Jan to Dec 2022 | 7 4 5 4 6 4 5 9 5 10 2 4 | 0 1 1 4 4 2 5 3 5 8 7 4 | 0 0 0 0 0 0 0 0 0 0 0 0 |


## Existing Benchmarks

Existing benchmarks are based on similar graph structures, with some minor variations. We list some representative works in Table 1.

| Dataset | Region and Period | Spatiotemporal Unit | Label |
| --- | --- | --- | --- |
| Najjar et al. <d-cite key="najjar2017combining"></d-cite> (2017) | New York City and Denver | one satellite image tile | one of three safety levels |
| Hetero-ConvLSTM <d-cite key="yuan2018hetero"></d-cite> (2018) | Iowa, 8 years | a 5 km by 5 km grid cell on one day (setup as described in HintNet <d-cite key="an2022hintnet"></d-cite>) | accident count |
| US-Accidents <d-cite key="moosavi2019countrywide"></d-cite> (2019) | 49 states, 2016 to 2019 | one incident from traffic data feeds | the event itself, with severity measured as impact on traffic |
| RiskOracle <d-cite key="zhou2020riskoracle"></d-cite> (2020) | New York City and Suzhou Industrial Park | a city region in a 10 or 30 minute window | accident risk, with zero labels transformed before training |
| GSNet <d-cite key="wang2021gsnet"></d-cite> (2021) | New York City in 2013 and Chicago from February to September 2016 | a grid cell of about 2 km by 2 km in one hour (as used in a 2024 follow-up <d-cite key="tan2024sslekamba"></d-cite>) | risk score with accidents weighted 1, 2 or 3 by casualty level |
| TAP <d-cite key="huang2023tap"></d-cite> (2023) | 1000 cities and 49 states | a node in the road network, with no time step | whether the node has at least one accident |
| Nippani et al. <d-cite key="nippani2023graph"></d-cite> (2023) | eight U.S. states, from official records | nodes and edges on the road graph | the occurrence and number of accidents |
| MMTraCE <d-cite key="zhang2026mmtrace"></d-cite> (2026) | six U.S. states | nodes and edges on the road graph with multimodal features | the occurrence and number of accidents |

<div class="caption">
Table 1. Benchmarks for accident prediction.
</div>

These benchmarks fall into three categories.

- **Large-scale event logs:** US-Accidents <d-cite key="moosavi2019countrywide"></d-cite> collects accident reports from traffic data feeds across 49 states in the US.
- **Short-term forecasting in cities:** Hetero-ConvLSTM <d-cite key="yuan2018hetero"></d-cite>, RiskOracle <d-cite key="zhou2020riskoracle"></d-cite> and GSNet <d-cite key="wang2021gsnet"></d-cite> predict the next hour or day on a grid with deep spatio-temporal models.
- **Long-term road-risk ranking:** Najjar et al. <d-cite key="najjar2017combining"></d-cite>, TAP <d-cite key="huang2023tap"></d-cite>, Nippani et al. <d-cite key="nippani2023graph"></d-cite> and MMTraCE <d-cite key="zhang2026mmtrace"></d-cite> rank places by long-term risk, often on the real road network and sometimes with images. This is closest to how agencies screen roads.

## Challenges in Benchmarking

Although related work has unified the framework across several regions, three issues still make both model training and comparison difficult. They are noisy labels, systematically missing features and mismatched evaluation metrics.

### Noisy Labels
The target is the risk of an edge, which is usually measured as the expected number of accidents per year. However, each label is a single random draw of this number, and most edges have zero accidents in a given period. Their risk is still not zero. Thus, the gaps between methods can be smaller than the variation across repeated runs <d-cite key="tan2024sslekamba"></d-cite>.

### Systematically Missing Features
Many input features are systematically missing. Traffic counts exist on highways but rarely on local roads. For example, only 13% of minor roads in England and Wales are recorded <d-cite key="yao2025interval"></d-cite>, and U.S. road maps are less complete in rural areas than in metropolitan counties <d-cite key="li2025mapping"></d-cite>. Imputed values carry their errors into the risk estimate. Since the missingness correlates with road type and location, a model can learn the missingness pattern as a spurious correlation with risk.

### Mismatched Evaluation Metrics
Agencies act only on a small subset of the riskiest edges, but common machine learning metrics score the whole distribution. With rare positives, accuracy and mean squared error are dominated by the many zero labels, and AUROC is insensitive to how many true accidents fall in the top of the ranking. Different metrics can rank the same methods in opposite order, so a reported improvement depends on which metric a project chooses.

## Benchmark Design Principles

These challenges and the differences among existing benchmarks suggest three principles for a benchmark that supports reliable comparison of learning methods.

### Evaluate Against the Label Noise Ceiling

An accident label records what happened, not how risky a road is. Let $$\lambda_{uv}$$ be the expected number of accidents per year on edge $$(u,v)$$. The label counts the accidents on the edge over $$w$$ years. We drop the time index $$t$$. For a monthly label, $$w = 1/12$$. This count is random even when the risk is fixed. We model it as Poisson with mean $$\lambda_{uv} w$$ and use the ground truth $$f^\star$$. We score it by its precision at the top $$K$$ ranked edges:

$$
\mathrm{P@}K^{\star}(w) = \mathbb{E}_{y_{uv} \sim \mathrm{Poisson}(\lambda_{uv} w)}\left[\frac{1}{K}\sum_{(u,v) \in \mathcal{T}_K(f^{\star})} \mathbb{1}\left[y_{uv} > 0\right]\right].
$$

Here $$\mathcal{T}_K(f)$$ is the set of $$K$$ edges that a model $$f$$ ranks highest. For a given benchmark and a fixed $$K$$, this ceiling depends only on $$w$$.

We estimate this ceiling on six U.S. states from the MMTraCE benchmark <d-cite key="zhang2026mmtrace"></d-cite>. We take each edge's average yearly count over up to ten years as $$\lambda_{uv}$$. We set $$K$$ to 1% of edges. As shown in Table 2, with monthly labels, the ceiling is only 0.24 to 0.50. With yearly labels, it rises to 0.93 to 1.00. Thus, with monthly labels, even the ground-truth model finds an accident on at most half of its top edges.

| State | Years | Edges with an accident per year | Ground truth, 1 month | Ground truth, 1 year |
| --- | --- | --- | --- | --- |
| Delaware | 2015 to 2024 | 21.2% | 0.44 | 1.00 |
| Iowa | 2015 to 2024 | 8.7% | 0.24 | 0.94 |
| Maryland | 2015 to 2023 | 15.7% | 0.37 | 0.99 |
| Massachusetts | 2015 to 2024 | 13.8% | 0.50 | 1.00 |
| Montana | 2016 to 2023 | 6.1% | 0.24 | 0.93 |
| Nevada | 2016 to 2023 | 9.5% | 0.41 | 1.00 |

<div class="caption">
Table 2. Precision at the top 1% of edges for the ground-truth model under simulated monthly and yearly labels.
</div>

We also evaluate this ceiling on the GSNet benchmark <d-cite key="wang2021gsnet"></d-cite>, which divides New York City and Chicago into a 20 by 20 grid and predicts accident risk for each cell in each hour. Its label weights accidents by the number of casualties, and we treat it as a count. We take each cell's mean hourly risk over the whole period as its rate and set $$K$$ to 5% of the cells with any accident. As shown in Table 3, with hourly labels, the ceiling is only 0.30 in New York City and 0.11 in Chicago. With daily labels, it increases to 1.00 and 0.90. Thus, the hourly setting used by GSNet and many later papers mostly measures randomness.

| City | Period | Cells | Ground truth, 1 hour | Ground truth, 1 day | Ground truth, 1 week |
| --- | --- | --- | --- | --- | --- |
| New York City | 2013 | 243 | 0.30 | 1.00 | 1.00 |
| Chicago | February to September 2016 | 197 | 0.11 | 0.90 | 1.00 |

<div class="caption">
Table 3. Precision at the top 5% of grid cells for the ground-truth model on the GSNet benchmark, under simulated hourly, daily and weekly labels.
</div>

Thus, benchmarks should report this ceiling with every result. They should also use label periods long enough for the ceiling to separate competing methods. Since $$\lambda_{uv}$$ is estimated from the same records, our ceilings are optimistic.

The ceiling above assumes that every accident is recorded. In practice, about 30% of accidents go unreported, and most of them are minor <d-cite key="nhtsa2015unreported"></d-cite>. Thus, an edge with no record may still have accidents. Accidents with injuries or deaths are reported far more often. A benchmark should also report results on these severe accidents alone.

### Test for Spurious Correlations

A model can learn spurious correlations. These are links between a feature and the label that hold in the training data other than what makes a road dangerous. Whether a feature is missing is one example. Let $$m_{uv} = 1$$ if the traffic volume of edge $$(u,v)$$ is recorded and $$m_{uv} = 0$$ otherwise. A model that sees $$m_{uv}$$ along with the edge features $$e_{uv}$$ can learn to use it. Agencies count traffic mostly on busy roads. Thus, $$m_{uv}$$ is correlated with the label $$y_{uv}$$ in the training data. In Massachusetts in 2022, $$P(y_{uv} > 0 \mid m_{uv} = 1) = 0.47$$, while $$P(y_{uv} > 0 \mid m_{uv} = 0) = 0.14$$. This correlation reflects where agencies measure, not how dangerous a road is. It breaks when the measurement pattern changes, as in a new state or a region without counters.

Thus, a benchmark should test whether a model relies on $$m_{uv}$$. It should score each model twice, once under the measurement pattern of the training data and once under a shifted pattern. The drop between the two scores shows how much the model relies on where data happens to be recorded. We train gradient-boosted trees and leave missing volumes empty. For the shifted pattern, we set $$m_{uv} = 0$$ on every test edge, as in a region with no counters. As shown in Table 4, on the original pattern, adding volume raises the precision at the top 1% of edges from 0.726 to 0.747 in Massachusetts and from 0.770 to 0.831 in Nevada. On the shifted pattern, it falls to 0.719 and 0.760, below the model without volume. Thus, the gain comes from the measurement pattern, not from the roads.

| State | Train and test without volume | Train and test with volume | Train with volume, test without volume |
| --- | --- | --- | --- |
| Massachusetts | 0.726 | 0.747 | 0.719 |
| Nevada | 0.770 | 0.831 | 0.760 |

<div class="caption">
Table 4. Precision at the top 1% of edges in 2022 for gradient-boosted trees. In the middle column, volume is recorded on the same edges in training and test. In the last column, it is removed from every test edge, as in a region with no counters.
</div>

### Match the Metric to the Decision

An agency with a limited budget can repair only $$K$$ edges. It picks the $$K$$ edges that a model ranks as most risky. This set is $$\mathcal{T}_K(f)$$. The value of this choice is the number of accidents expected on these edges, since these are the accidents that repairs could prevent. We divide it by the value of the ground-truth model $$f^\star$$,

$$
U_K(f) = \frac{\sum_{(u,v) \in \mathcal{T}_K(f)} \lambda_{uv}}{\sum_{(u,v) \in \mathcal{T}_K(f^{\star})} \lambda_{uv}}.
$$

Here $$U_K(f)$$ is the share of preventable accidents that the model's choice covers, from 0 to 1. In practice, $$\lambda_{uv}$$ is unknown, and we use the accident counts observed in the test period instead.

Common metrics differ from this value in three ways. Accuracy and mean squared error score every edge, but the decision uses only the top $$K$$. AUROC averages over all possible budgets, from one edge to all edges. Precision at the top $$K$$ counts whether an edge had an accident, not how many. Thus, an edge with 20 accidents counts the same as an edge with one.

These differences change which baseline wins. In four states from the MMTraCE benchmark <d-cite key="zhang2026mmtrace"></d-cite>, we compare gradient-boosted trees on road features with a ranking by accident counts over the past three years. As shown in Table 5, AUROC prefers the trees in three states, but precision at the top 1% prefers past counts in all four. The gap is largest on $$U_{1\%}$$, where the trees cover 48% to 61% of the preventable accidents and past counts cover 72% to 87%.

| State | AUROC, trees | AUROC, past counts | P@1%, trees | P@1%, past counts | $$U_{1\%}$$, trees | $$U_{1\%}$$, past counts |
| --- | --- | --- | --- | --- | --- | --- |
| Iowa | 0.853 | 0.784 | 0.773 | 0.897 | 0.569 | 0.720 |
| Maryland | 0.859 | 0.814 | 0.907 | 0.986 | 0.605 | 0.835 |
| Massachusetts | 0.843 | 0.846 | 0.729 | 0.939 | 0.480 | 0.810 |
| Nevada | 0.883 | 0.839 | 0.840 | 0.997 | 0.583 | 0.871 |

<div class="caption">
Table 5. Scores of gradient-boosted trees on road features and of a ranking by past accident counts, for predicting next-year accidents on held-out edges.
</div>

We then evaluate this comparison on six cities from the TAP benchmark <d-cite key="huang2023tap"></d-cite>. Here the unit is an intersection, and we apply the same metrics to intersections. The target is the number of accidents in 2021, and the past count is the number in 2020. As shown in Table 6, AUROC prefers the trees in all six cities. Precision at the top 1% and $$U_{1\%}$$ prefer the ranking by past counts in five cities. In Charlotte, the trees win on precision, and the two tie on $$U_{1\%}$$.

| City | AUROC, trees | AUROC, past counts | P@1%, trees | P@1%, past counts | $$U_{1\%}$$, trees | $$U_{1\%}$$, past counts |
| --- | --- | --- | --- | --- | --- | --- |
| Austin | 0.815 | 0.645 | 0.765 | 0.843 | 0.343 | 0.441 |
| Charlotte | 0.842 | 0.692 | 0.847 | 0.780 | 0.280 | 0.283 |
| Dallas | 0.788 | 0.637 | 0.861 | 0.972 | 0.382 | 0.701 |
| Houston | 0.723 | 0.603 | 0.555 | 0.765 | 0.098 | 0.361 |
| Los Angeles | 0.828 | 0.736 | 0.878 | 0.959 | 0.311 | 0.655 |
| Miami | 0.771 | 0.709 | 0.882 | 1.000 | 0.368 | 0.871 |

<div class="caption">
Table 6. Scores of gradient-boosted trees on node features and of a ranking by 2020 accident counts, for predicting 2021 accidents on held-out intersections in six cities of the TAP benchmark.
</div>

Thus, benchmarks should report a count-weighted metric such as $$U_K$$ for several budgets $$K$$. Precision at the top $$K$$ is less affected by a few edges with extreme counts, so it can serve as a secondary metric.

## Beyond Benchmarking

### Learning the Accident Rate

Given the challenges and principles above, we derive two insights for designing an accident prediction approach. First, the record of an edge is the strongest signal of its risk, but a short record is noisy. Second, a missing feature should make a model less certain, not make an edge look safer.

Our approach is a model with two levels. The first level describes what the features say about the rate and how certain they are. We model the rate $$\lambda_{uv}$$ as a draw from a Gamma distribution, a standard distribution for positive values. Its mean $$\mu_{uv}$$ and its shape $$\phi_{uv}$$ are computed from the edge features $$e_{uv}$$ by a model such as gradient-boosted trees or a graph neural network. The mean is the typical rate of edges with these features. The shape measures how similar these edges are, so a larger $$\phi_{uv}$$ means that the features pin down the rate more tightly. The second level adds the record. Let $$h_{uv}$$ be the number of accidents on edge $$(u,v)$$ in the $$w_h$$ years before the target year. We model it as Poisson with mean $$\lambda_{uv} w_h$$.

We cannot observe $$\lambda_{uv}$$, so we combine the two levels. The past count $$h_{uv}$$ then follows a negative binomial distribution. This distribution describes counts that vary more than a Poisson count, as happens when the rate differs across similar edges. Its mean is $$\mu_{uv} w_h$$ and its shape is $$\phi_{uv}$$. We train the model by minimizing the negative log-likelihood of the past counts,

$$
-\sum_{(u,v)} \log P\left(h_{uv} \mid \mu_{uv} w_h,\, \phi_{uv}\right),
$$

where $$P$$ is the negative binomial probability of observing $$h_{uv}$$ accidents and the sum runs over the training edges. Work on travel demand finds that the choice of count distribution matters more for uncertainty estimates than the network architecture <d-cite key="wang2024uncertainty"></d-cite>. Thus, we learn the shape $$\phi_{uv}$$ along with the mean $$\mu_{uv}$$.

The two levels give the estimated rate in closed form,

$$
\hat{\lambda}_{uv} = \mathbb{E}\left[\lambda_{uv} \mid h_{uv}\right] = \alpha_{uv}\, \mu_{uv} + \left(1 - \alpha_{uv}\right) \frac{h_{uv}}{w_h}, \qquad \alpha_{uv} = \frac{\phi_{uv}}{\phi_{uv} + \mu_{uv} w_h}.
$$

The estimate is a weighted average of the typical rate $$\mu_{uv}$$ and the past rate $$h_{uv}/w_h$$. The weight $$\alpha_{uv}$$ increases with $$\phi_{uv}$$ and decreases with the expected count $$\mu_{uv} w_h$$. A missing feature can lower the learned $$\phi_{uv}$$, which shifts the estimate toward the record. Ranking by $$\hat{\lambda}_{uv}$$ maximizes the expected number of accidents on the chosen edges. The rate given the record is also Gamma distributed and yields a prediction interval. The empirical Bayes method in road safety uses the same form, but it fixes the first level by regression <d-cite key="hauer2002estimating"></d-cite>.

We fit $$\mu_{uv}$$ with gradient-boosted trees under the Poisson loss, which targets the same mean. We then fix $$\mu_{uv}$$ and fit a linear model for $$\log \phi_{uv}$$ by the negative binomial likelihood. The inputs of the linear model are the road type, whether traffic volume is recorded, and $$\log \mu_{uv}$$. We use three past years, so $$w_h = 3$$.

We test our model in Massachusetts in the setup of Table 4. The baselines are gradient-boosted trees that predict whether an edge has at least one accident in 2022 and rank edges by the predicted probability. One baseline uses only road features, and the other also uses past counts. All models use traffic volume as a road feature. As shown in Table 7, models that use past counts reach a $$U_{1\%}$$ of about 0.85, compared with 0.45 for the baseline that uses only road features. Our model improves $$U_{1\%}$$ over the baseline with past counts by 0.013 on the original pattern and by 0.014 with volume hidden. 

| Model | Inputs | P@1%, test with volume | $$U_{1\%}$$, test with volume | P@1%, test without volume | $$U_{1\%}$$, test without volume |
| --- | --- | --- | --- | --- | --- |
| Gradient-boosted trees | Road features | 0.748 | 0.448 | 0.717 | 0.441 |
| Gradient-boosted trees | Road features and past counts | 0.992 | 0.845 | 0.992 | 0.845 |
| Ours | Road features and past counts | 0.996 | 0.858 | 0.996 | 0.859 |

<div class="caption">
Table 7. Precision at the top 1% of edges and $U_{1\%}$ in Massachusetts in 2022. Past counts are the accident counts from 2019 to 2021.
</div>

Removing traffic volume lowers the median $$\phi_{uv}$$ on edges with recorded volume from 0.67 to 0.45. Thus, the estimates on these edges rely more on their past counts. The ranking changes little, since only 1.5% of edges have recorded volume. 

### The Role of Explainable AI

A ranking of edges informs where agencies spend safety funds, which roads they redesign and where they send inspectors. A risk score alone does not show why an edge ranks high or which change would lower its risk. Agencies need both answers to check a flagged edge, to detect spurious correlations such as those shown in Table 4, and to justify public spending.

SHAP <d-cite key="lundberg2017unified"></d-cite> splits the prediction of an edge into one contribution per feature, so that $$\hat{y}_{uv} = s_0 + \sum_i s_i$$. Here $$s_0$$ is the average prediction over a background set of edges, and $$s_i$$ is the contribution of feature $$i$$. A positive $$s_i$$ means that the feature raises the predicted risk. These contributions describe the model, not the road. When features are correlated, such as traffic volume and road type, the split between them depends on the model and on the background set.

Graph models are harder to explain. A graph neural network (GNN) computes the prediction for an edge from the features of nodes and edges several hops away. GNNExplainer <d-cite key="ying2019gnnexplainer"></d-cite> finds a small subgraph and a small set of features that best preserve a given prediction. For example, it can show that a flagged edge draws most of its predicted risk from a nearby arterial road with high traffic volume.

Counterfactual explanations report how a prediction changes when one input changes, such as a lower speed limit. Like SHAP values, they describe the model and do not show that the change would reduce accidents. Spatial heatmaps offer a simpler check, since engineers can compare predicted risk on a map with local knowledge. An explanation is useful to an agency only if it is stable across regions with similar roads and suggests changes that engineers consider feasible. Future benchmarks could report both properties along with accuracy.

<!-- With these in mind, explainable AI is a promising and growing area of research for crucial applications like road safety. As of now, existing benchmarks mainly measure predictive performance. As applied AI becomes more widely relevant, we expect explanation stability to be in demand alongside accuracy. Future benchmarks could therefore test whether explanations are stable across cities and states, consistent with transportation-safety knowledge and useful for identifying feasible interventions. Along with shared labels, regional and temporal tests, appropriate ranking metrics and reproducible preprocessing, trustworthy explanations can help ensure that better predictions lead to safer roads. -->


## Discussion

Autonomous vehicles are increasingly deployed on public roads. Their sensors record traffic conditions that accident reports do not capture. Computer vision work already infers accident risk maps from satellite images and GPS trajectories <d-cite key="he2021inferring"></d-cite>, and general-purpose embeddings make satellite images usable as features for many tasks <d-cite key="rolf2021mosaiks,klemmer2025satclip,brown2025alphaearth"></d-cite>. These sources give machine learning both new tools and new evidence for road safety. However, gaps remain between machine learning research and safety practice. Models now combine several data types, but few benchmarks test whether each type still helps in a new region. Many frameworks are also tuned for short-term forecasts on grids, while agencies plan road repairs over years. Programs such as Safe Streets and Roads for All fund local safety improvements <d-cite key="usdot2026ss4a"></d-cite>, and reliable risk rankings can guide where this funding goes.

Calibration also needs more attention. A model is calibrated when its predicted rates match the observed rates. Since most edges have zero accidents, a model can look calibrated overall and still be poorly calibrated on the few edges where accidents occur. Recent work on sparse spatiotemporal data calibrates zero and nonzero values separately <d-cite key="zhuang2024sauc"></d-cite>. Calibrated uncertainty and clear explanations would make these models easier for agencies to use and to trust. Benchmarks that report the label noise ceiling, test shifted measurement patterns and score the repair decision would reward such models.
