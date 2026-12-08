---
layout: distill
title: "Towards Understanding Multi-Step Reasoning: An Algorithmic Perspective"
description: >-
  In this blog post, we provide an overview of the literature on algorithmic reasoning, which provides a formal framework about the concept of reasoning through classical algorithms. We will survey existing approaches, defining basic concepts, providing benchmarking comparisons, discussions and references to facilitate open-source research and evaluation in this area.
date: 2027-04-30
future: true
htmlwidgets: true
related_posts: false  # hide the "Enjoy Reading This Article?" list at the end
# The difficulty is that, when one network tries to learn them all at once, the tasks interfere with each other due to the difference in their algorithmic execution process.
# In this post, we discuss a method that automatically learns a branching neural network that groups related tasks together while separating those that diverge.

# Anonymize when submitting
authors:
  - name: Anonymous

# must be the exact same name as your blogpost
bibliography: 2027-04-30-multi-step-algorithmic-reasoning.bib

# Add a table of contents to your post.
#   - make sure that TOC names match the actual section names
#     for hyperlinks within the post to work correctly.
toc:
  - name: Overview
  - name: What is Algorithmic Reasoning?
    subsections:
      - name: An Example
      - name: Problem Setup
  - name: Neural Algorithmic Reasoning
    subsections:
      - name: Neural Architecture Design
      - name: Multitask Algorithmic Reasoning
      - name: Branching Neural Networks
  - name: Algorithmic Reasoning in Language Models
    subsections:
      - name: CLRS-Text
      - name: Other Graph Reasoning Benchmarks
  - name: Multi-Hop Reasoning and Iterative Refinement
  - name: Discussions
  - name: References

# Keep figure captions readable in dark mode (distill hard-codes them to 60% black).
_styles: >
  html[data-theme="dark"] d-article figcaption {
    color: rgba(255, 255, 255, 0.6);
  }
---

<!-- **TL;DR** Modern AI systems are increasingly built on step-by-step reasoning abilities of the underlying models. Systems like [OpenAI’s o3](https://openai.com/index/introducing-o3-and-o4-mini/) are designed to “think longer” on hard problems instead of immediately producing an answer. Many agentic systems (cf. [NVIDIA’s overview of LLM reasoning and test-time scaling](https://developer.nvidia.com/blog/an-easy-introduction-to-llm-reasoning-ai-agents-and-test-time-scaling/?utm_source=chatgpt.com)) rely on models that plan, call tools, execute subtasks, and refine results in stages. As a result, there is a growing need for models that can handle multiple step-by-step reasoning tasks at the same time. -->

## Overview

Reasoning is tied to the ability of a neural network to draw accurate inference from its internal states, and it remains a central challenge in artificial intelligence.
Perhaps one of the first question one might ask is this: how is reasoning formally defined?
In this blog post, we address this question by resorting to algorithms or pieces of code that execute upon a given input.
This leads to the concept of <em>algorithmic reasoning:</em> can a neural network learn to follow the step-by-step execution of one or several algorithms simultaneously?<br><br>
As an example, imagine running a search algorithm on a graph. Not only are we asking the model to output the final answer of the search procedure correctly, but also the intermediate steps or execution traces of the entire procedure. Several natural questions arise: How does this work --- How should the algorithmic execution process be encoded, and how would a neural network learn or memorize the entire process?
What sort of algorithms will the corresponding reasoning traces be easier to learn or memorize?<br><br>
In this blog post, we provide an overview of this burgeoning area. We start by stating a problem setup, along with mathematical notations to define what constitutes algorithmic reasoning.
Then, we revisit neural algorithmic reasoning, reviewing several existing approaches for tackling this problem, along with a critical review from an implementation standpoint.
Next, we move on to discuss extensions of this problem when they are described in text and prompted to a language model.
We will give a review of existing comparison results in this area.
Finally, we end with a critical discussion.

## What is Algorithmic Reasoning?

### An Example
<!--# Reasoning is defined as the drawing of inferences or conclusions through the use of reason.-->
To explain the concept of algorithmic reasoning,
<!--how can we train a neural network to follow the step-by-step execution of several classical algorithms simultaneously? The moment it encounters a new city layout, it may gets lost. train a single network on all thirty CLRS tasks and  --> 
we first present an example corresponding to encoding the intermediate steps and the final answer of breadth-first search (BFS) on a simple, undirected graph $X$ with five vertices.
The source node is given with label 1. We break ties by prioritizing nodes with a smaller node label.

{% include figure.liquid path="assets/img/2027-04-30-multi-step-algorithmic-reasoning/bfs.png" class="img-fluid" alt="BFS example" caption="Breadth-first search (BFS) on a five-node undirected graph, starting from source node 1. Each node's label is its predecessor on the traversal path, initialized to its own index. The highlighted entry in each label vector is the node visited at that step." %}

- Starting from node 1, the first step of BFS visits node 2. Hence, we update node 2's label to 1, its predecessor.
- Step 2 visits node 3, hence its node label is updated as 1.
- Step 3 visits node 4 (with predecessor 2) and Step 4 visits node 5 (with predecessor 2).

At each step $i$, the output is encoded in a node label vector, denoted as $A_i(X)$, for $i = 1, 2, 3, 4$ (There are four steps in total in this example).

**Question:** Can a neural network learn to perform an algorithmic reasoning procedure, in the sense that the network is capable of predicting all the intermediate and final-step label vectors (e.g., $A_1(X), A_2(X), A_3(X), A_4(X)$ in this example), given the input graph $X$?

The above example measures a neural network's reasoning ability by how well it can learn to mimic the step-by-step computations performed by classical algorithms. For a real-world example, imagine asking an AI assistant to navigate a complex, unseen city grid to find the shortest route. A standard neural network, acting purely on pattern recognition, might just guess a path based on similar-looking maps it memorized during training. A model capable of algorithmic reasoning can learn to execute a procedure like Dijkstra's algorithm. Thus, algorithmic reasoning focuses on teaching neural networks how to perform step-by-step logical inference by learning to execute an algorithm or a piece of code. Instead of just memorizing the final output, the network learns the internal logical executions of the algorithm.

### Problem Setup

Next, we formally define the problem setup corresponding to an algorithmic reasoning task. Each sample is defined as a trajectory, which contains the input, the final output, and a sequence of intermediate steps that capture the state of the algorithm at every computational step.

- Because algorithms generally manipulate sets of objects and relations, data is typically represented as a graph of nodes and edges.
- Predicting an intermediate algorithmic step is often formulated as a node-labeling classification task. 
- For example, when running a Breadth-First Search (BFS), the network is trained to predict the index of the predecessor node in the current traversal path at each individual step.

To formulate the problem, we describe the following list of notations:

- Recall that the input graph is given by $$X$$.
- The $$j$$-th intermediate step label of an algorithm $$A$$ on input $$X$$ is given by $$A_j(X)$$.
- We would like to learn a neural network with parameters $$W$$ such as a graph neural network (or a graph transformer) given by $$f_W$$.
- The prediction of the network at step $$j$$ on input $$X$$ is given by $$f_W(X; j)$$.
- Training objective minimizes the averaged loss over all steps in the execution:

$$ \sum_{X} \frac 1 {S(X)} \sum_{j = 1}^{S(X)} \ell(f_W(X; j), A_j(X)), $$

where $S(X)$ is the number of steps in the execution of algorithm $$A$$ on input $$X$$.

To unify research in this area, the CLRS algorithmic reasoning benchmark (CLRS-30) was created <d-cite key="velickovic2022clrs"></d-cite>. It provides defined trajectories for 30 classical algorithms sourced from the *Introduction to Algorithms* textbook <d-cite key="cormen2009introduction"></d-cite>, spanning algorithms from sorting and searching to complex dynamic programming and graph traversals.

- In particular, each intermediate step is treated as a node labeling sub-task, and the loss objective sums over all the intermediate node labeling sub-tasks.

- Prior work has found that message-passing neural networks can learn to accurately predict both the intermediate and final steps of a graph algorithm, where a graph is sampled from a fixed distribution.

## Neural Algorithmic Reasoning

In the next section, we discuss several lines of literature to solve the problem of algorithmic reasoning.

### Neural Architecture Design

One of the earliest attack, originating from the seminal work of Velickovic et al. (2020) <d-cite key="velickovic2020neural"></d-cite>, propose to design graph neural networks for mimicing the internal execution of an algorithm.

One of the most widely known result from the early work <d-cite key="velickovic2022clrs"></d-cite>, showed that message-passing neural networks (MPNNs), such as graph convolutional networks, are capable of accurately predictin the execution of simple algorithms such as graph reachability and shortest paths, in the setting of in-distribution testing.
To be clear, one should take this statement with a grain of salt, in the sense that this result is evaluated on the Erdos-Renyi random graph distribution with 16 vertices (for a fixed edge sampling probability).
That is, both the training set and the test set are drawn from the same random gragh distribution.
Moreover, the same work found that sharing parameters (in the encoding of the message-passing neural network) between related algorithms (such as breadth-first research and Bellman-Ford) can lead to positive transfer that improves the prediction performance for both algorithms simultaneously.
Another finding from this seminal work is that when the test set is drawn from a different random graph distribution, then, the trained neural network will perform poorly.

Following-up works in this literature have designed novel neural architectures to solve the algorithmic reasoning problem.
One notabl example is the work by Ibarz et al. <d-cite key="ibarz2022generalist"></d-cite>, adding triplet edge attention to each graph attention layer.
The idea involves calculating the influence of 2-hop neighbors relative to the target node's state.
<!--The main idea is that certain algorithms such as Floyd-Warshall store values on edges and update each edge from the values of its adjacent edges. Therefore, adding gating and triplet counting to MPNNs can support such edge-based updates. -->
The same work also observes both positive and negative transfer compared to training on each individual algorithmic reasoning task separately.

One of the most recent, state-of-the-art architectural design in this literature is the work on graph transformers, which apply triangular attention over pairs of nodes. Edge transformers have been shown to substantially improve accuracy on algorithmic reasoning tasks <d-cite key="muller2024principled"></d-cite>.

**Comparison Results.** The table below compares an MPNN with an edge transformer on twelve graph algorithms from CLRS, training a separate model for each algorithm. The edge transformer improves the average score by more than ten points, with the largest gains on MST Prim, topological sort, and DFS, while the MPNN remains ahead on SCC Kosaraju, Floyd-Warshall, and articulation points. The edge transformer also needs about ten times as many GPU hours.

| Algorithm | MPNN | Edge transformer |
| :-- | :-: | :-: |
| BFS | 100.0<sub>±0.0</sub> | 99.7<sub>±0.4</sub> |
| DFS | 38.7<sub>±1.5</sub> | 65.6<sub>±1.6</sub> |
| Topological sort | 66.0<sub>±2.6</sub> | 98.7<sub>±0.2</sub> |
| Articulation points | 99.8<sub>±0.2</sub> | 93.0<sub>±3.6</sub> |
| Bridges | 82.6<sub>±2.0</sub> | 91.9<sub>±0.3</sub> |
| SCC Kosaraju | 93.1<sub>±3.1</sub> | 65.8<sub>±3.6</sub> |
| MST Kruskal | 69.9<sub>±1.5</sub> | 84.0<sub>±1.4</sub> |
| MST Prim | 53.8<sub>±1.3</sub> | 93.0<sub>±1.6</sub> |
| Dijkstra | 70.9<sub>±2.3</sub> | 91.9<sub>±1.6</sub> |
| Bellman-Ford | 63.8<sub>±4.1</sub> | 89.9<sub>±1.4</sub> |
| DAG shortest paths | 89.2<sub>±1.4</sub> | 97.6<sub>±0.8</sub> |
| Floyd-Warshall | 69.4<sub>±0.5</sub> | 61.5<sub>±3.4</sub> |
| **Average** | 74.8 | 86.0 |
| GPU hours | 3.2 | 30.4 |
| GPU memory (GB) | 49.6 | 126.1 |

<div class="caption">
Test F1-score (%) of the final output on twelve CLRS algorithms, with one model trained per algorithm. Models are trained and tested on Erdos-Renyi random graphs with 16 nodes. The results are averaged over three random seeds.
</div>

### Multitask Algorithmic Reasoning

The above architectural designs focus on providing trained weights for one algorithmic reasoning.
Perhaps more ambitiously, can we design a model capable of solving multiple algorithmic reasoning tasks simultaneously?
This problem is inherently difficult due to the negative interference, when execution steps differ drastically between algorithms. For instance, BFS and Bellman-Ford might share the exact same intermediate node labels in their first step, but a Depth-First Search will quickly branch off into a different traversal path. If a single processor is forced to predict all three simultaneously, interference is unavoidable. Conversely, training separate networks for multiple tasks scales poorly, drastically increasing memory costs at inference time.

To help understand the labeling conflicts, let's look at the example graph with five nodes again, for three algorithms (breadth-first search, depth-first search, and Bellman-Ford). To understand the encoding, each intermediate step is labeled by the predecessor of each node along the traversal path, leading to a node label vector for each step. The node labels are initially the indices of the nodes. 

- In BFS, starting from node 1, the first step visits node 2. Hence, we update node 2's label as 1, which is its predecessor. In step 2, node 3 is visited, hence its node label is 1. Step 3 visits node 4 (with predecessor 2) and Step 4 visits node 5 with predecessor 2.

- In DFS, step 1 visits node 2, whose predecessor becomes 1. Step 2 goes deeper and visits node 4 from 2, and step 3 visits node 5 from 4. Step 4 visits node 3 from 5, so node 3's predecessor is 5, not 1 as in BFS.

- Notice that in step 2, BFS and Bellman-Ford follow the same traversal path, but DFS follows a different path.

{% include figure.liquid path="assets/img/2027-04-30-multi-step-algorithmic-reasoning/tasks.png" class="img-fluid" alt="1" caption="Intermediate node labels of BFS (top), DFS (middle), and Bellman-Ford (bottom) on the same graph with source node 1. BFS and Bellman-Ford produce the same labels at every step, while DFS diverges from step 2 onward." %}

### Branching Neural Networks

Yet another alternative architecture is branching neural networks <d-cite key="guo2020learning"></d-cite>, that groups related tasks together while separating those that diverge. Instead of manually designing task-specific models or exhaustively searching over architectures, this approach  constructs a branching structure layer by layer. Thus, the branching design can be applied on top of graph neural networks or large language models with LoRA adapters.
<!-- We now describe a recent algorithm <d-cite key="li2026autobrane"></d-cite> that automatically learns one neural network for multitask algorithmic reasoning.  The approach involves learning a branching network that can be applied on top of any base model, enabling more flexible parameter sharing based on estimated task similarity scores. -->
For example:

- For GNNs, one can instantiate multiple networks per layer and assign a specific GNN to each task at each layer. See the Figure below for several examples of branching GNNs.
- For LLMs, one can apply parameter-efficient fine-tuning such as low-rank adapters (LoRA), and design a branching structure of LoRAs on top of a pretrained LLM.

- We present three examples of branching GNNs, each designed to learn a pair of algorithms. As shown in the toy graph above, all three algorithms share identical node labels in the first step, so the same initial GNN layer applies to all. BFS and Bellman–Ford continue to share encodings in steps 2 and 3, thus reusing the second layer, while DFS branches out. 

{% include figure.liquid path="assets/img/2027-04-30-multi-step-algorithmic-reasoning/branching_examples.png" class="img-fluid" alt="pipeline" caption="Three branching GNNs, each learning a pair of algorithms. Left: BFS and Bellman-Ford share both layers. Middle and right: DFS shares only the first layer with BFS or Bellman-Ford, then branches into its own second layer." %}

The primary challenge in building such a network is determining the optimal structure. If we have $$n$$ tasks, $$L$$ layers, and each layer can be split into $$k$$ branches, the number of possible tree configurations is $$k^{nL}$$. For even a modest number of tasks and layers, this search space is large, making an exhaustive search impossible.
There has been progress recently about how to automatically find a branching structure from task data efficiently. 
{% comment %}
In a high-level, the algorithm has two components. First, it uses an algorithm that, given a set of algorithmic reasoning tasks, partitions them into (at most) disjoint groups via convex optimization. Second, it searches for a branching network by recursively performing the partitioning from the first layer until layer $$L$$.

We first describe the procedure that, given a subset of tasks $$S\subseteq \set{1, \dots, n}$$ at one layer, determines a partition of $$S$$, corresponding to the branching structure at the next layer. The procedure involves two main steps as illustrated in a Figure below.

{% include figure.liquid path="assets/img/2027-04-30-multi-step-algorithmic-reasoning/Illustration_of_algorithmic_reasoning.png" class="img-fluid d-block mx-auto" max-width="80%" alt="pipeline" %}

- First, we estimate task affinity scores based on partitioning inherited from previous layers. Each task affinity score between two tasks measures the average performance of a target when another task appears in the same subset of it. To compute such task affinity scores, it is analogous to the feature importance score used in random forests, which evaluates model performances trained on randomly sampled task subsets <d-cite key="li2024scalable"></d-cite>. 
- After computing the task affinity score matrix, we generate a partition of the tasks by applying a clustering algorithm. 

{% include figure.liquid path="assets/img/2027-04-30-multi-step-algorithmic-reasoning/task_affinity_scores.png" class="img-fluid" alt="2" %}

Computing the task affinity scores requires training networks repeatedly on many subsets. Instead, the method estimates affinity scores *without repeated training*. The key idea is to use *a first-order approximation of the network output around an initialization*.

- We apply a first-order approximation of the network output around a pretrained network initiation, such as one trained on all tasks.  

- Then, applying the approximation in the model loss in training the network on a subset of tasks, we can estimate the network parameters fine-tuned on a subset of tasks by *solving a logistic regression problem using the gradients as features*.

Therefore, we replace the repeated training on random subsets with solving logistic regression problems on the gradients of each subset. Crucially, the running time involves training the initialization on all tasks and evaluating the gradients on the samples of all tasks. We illustrate the procedure in a figure below. 

{% include figure.liquid path="assets/img/2027-04-30-multi-step-algorithmic-reasoning/illustration_approach.png" class="img-fluid d-block mx-auto" max-width="80%" alt="pipeline" %}

Next, we search for a branching network via a top-down procedure. The algorithm begins with a single network with one module per layer. Starting at the first layer, tasks are grouped into $$k_1$$ clusters, creating $$k_1$$ modules. If $$k_1 = 2$$, tasks are split into two groups. The procedure continues recursively: Each group is further split at the next layer. If both are split into two groups, the second layer then contains four modules. This continues until the last layer. We illustrate a splitting of a branching network with GNN as the base model below. 

{% include figure.liquid path="assets/img/2027-04-30-multi-step-algorithmic-reasoning/illustration_of_splitting.png" class="img-fluid" alt="pipeline" %}

In summary, in terms of running time, for $$n$$ tasks, at each layer, the algorithm takes $$O(n)$$ time to find a partitioning, since the union of sets is at most $$n$$. In total, AutoBRANE takes $$O(nL)$$ time. Regarding memory usage,  suppose the last layer contains $$k$$ clusters, and at each layer, the number of clusters grows by a constant factor.  Then the total number of nodes in the tree is roughly $$k$$.
{% endcomment %}

**Benchmark Comparison Results.** Next, we report evaluation results based on twelve classical graph algorithms from the CLRS benchmark, using the input-output encoding scheme from the example above. The table below compares training one neural network on each algorithm with a branching neural network, an architecture that fits a single neural network for all twelve algorithms. In particular, this experiment uses graph neural networks (specifically, graph isomorphism networks) as the base model.

| Approach | A single GNN for each algorithm | A branching neural network for all algorithms |
| :-- | :-: | :-: |
| BFS | 100.0<sub>±0.0</sub> | 99.6<sub>±0.3</sub> |
| DFS | 38.7<sub>±1.5</sub> | 38.7<sub>±1.5</sub> |
| Topological sort | 66.0<sub>±2.6</sub> | 74.2<sub>±1.7</sub> |
| Articulation points | 99.8<sub>±0.2</sub> | 93.0<sub>±0.2</sub> |
| Bridges | 82.6<sub>±2.0</sub> | 96.2<sub>±1.4</sub> |
| SCC Kosaraju | 93.1<sub>±3.1</sub> | 92.0<sub>±1.8</sub> |
| MST Kruskal | 69.9<sub>±1.5</sub> | 66.4<sub>±1.3</sub> |
| MST Prim | 53.8<sub>±1.3</sub> | 52.2<sub>±2.4</sub> |
| Dijkstra | 70.9<sub>±2.3</sub> | 68.8<sub>±1.7</sub> |
| Bellman-Ford | 63.8<sub>±4.1</sub> | 61.8<sub>±2.4</sub> |
| DAG shortest paths | 89.2<sub>±1.4</sub> | 89.1<sub>±1.5</sub> |
| Floyd-Warshall | 69.4<sub>±0.5</sub> | 63.1<sub>±1.3</sub> |

<div class="caption">
Test F1-score (%) on twelve graph algorithms, using graph neural networks (specifically, graph isomorphism networks) as the base model, averaged over three random seeds.
</div>

There are two main takeaways from this evaluation:

1. **Depth-first search (DFS) is notably hard to “learn” compared to breadth-first search (BFS).** For inputs generated from Erdős–Rényi random graphs with 16 nodes, existing neural network architectures achieve less than 70% accuracy, which is consistent with earlier findings <d-cite key="velickovic2022clrs"></d-cite>.

2. **Learning multiple algorithmic reasoning processes is as easy as learning a single process.** For all twelve algorithms tested in this evaluation, training a single model with separate prediction heads for each algorithm plus a shared base performs as well as training a separate model for each.

<!-- 3. **For text descriptions of the same problems, fine-tuning existing LLMs follows similar patterns, but the evaluation also becomes more challenging.** -->

<!--  When applied to the CLRS benchmark, AutoBRANE achieves the best trade-off between error rate, GPU hours, and memory usage, as compared to existing multitask and branching network baselines. The results below, reported in <d-cite key="li2026autobrane"></d-cite>, use edge transformers as the base model. AutoBRANE outperforms a single multitask network by 3.7%, demonstrating the effectiveness of branching networks in leveraging positive task transfer. It also achieves the best overall trade-off, reducing the average error rate by 1.2% compared to other multitask learning baselines, while using 48% fewer GPU hours and 26% less memory. -->

{% comment %}{% include figure.liquid path="assets/img/2027-04-30-multi-step-algorithmic-reasoning/illustration_of_results.png" class="img-fluid" alt="pipeline" %}{% endcomment %}

<!-- Moreover, the resulting branching structure aligns well with task similarities in their intermediate steps, revealing three major clusters. As shown in an example below, the largest includes BFS, Bellman-Ford, and several DFS-based algorithms. Notably, BFS and Bellman-Ford are grouped together, consistent with observations from <d-cite key="velickovic2020neural"></d-cite>. Five DFS-related tasks, including topological sort and DAG shortest paths, are clustered around DFS. Prim’s and Dijkstra’s algorithms form a group, reflecting their shared greedy edge-selection strategy. Kruskal’s and Floyd-Warshall are grouped as well, both involving edge selection within components.  -->

{% comment %}{% include figure.liquid path="assets/img/2027-04-30-multi-step-algorithmic-reasoning/tree_graph_algorithms.png" class="img-fluid" alt="2" %}{% endcomment %}

## Algorithmic Reasoning in Language Models

Next, we survey more recent developments in the algorithmic reasoning literature, such as the CLRS-text benchmark <d-cite key="markeeva2026clrstext"></d-cite>, which provides a text description of the algorithmic reasoning tasks.
<!-- The approach also applies to text-based graph reasoning tasks, by constructing a branching structure of LoRA adapters on a large language model. -->

### CLRS-Text

CLRS-Text <d-cite key="markeeva2026clrstext"></d-cite> converts the execution traces of the CLRS benchmark into text, so that the same set of the evaluations can be applied to (open-source) language models.
Given the input in plain text, a language model is prompted to generate the execution traces of an algorithm, followed by the final output.
To keep sequences short enough for small models, only one variable is printed at each step, namely the one that eventually converges to the output. For example, here is the input corresponding to executing BFS on the five-node graph from the toy example above:

```text
BFS:
s: 1, A: [[0 1 1 0 0], [1 0 0 1 1], [1 0 0 0 1], [0 1 0 0 1], [0 1 1 1 0]],
Initial trace: [1 2 3 4 5]
trace | pi:
[1 1 3 4 5] | [1 1 1 2 2]
```

Here, `s` is the source node and `A` is the adjacency matrix (CLRS-Text numbers nodes from 0; we shift them by one to match the figure). The trace records the predecessor pointers after each step, the same encoding as in the toy example above, and the final output follows the `|`. `[1 1 3 4 5]` corresponds to Step 2, and the output `[1 1 1 2 2]` corresponds to Step 4. 
<!--Since the data is generated procedurally, new training and test graphs can be sampled from any input distribution, which avoids overfitting to a fixed test set.  The experiments in  use the same twelve graph algorithms as in the CLRS evaluation above, with 1,000 training graphs of 10 nodes and 200 graphs each for validation and testing.-->

**Benchmark Comparison Results.** The table below shows the per-algorithm results on CLRS-Text. It compares fine-tuning a single LoRA adapter on all twelve tasks, multitask learning with multiple LoRA adapters separated via task-affinity grouping <d-cite key="fifty2021efficiently"></d-cite>, and branching neural networks.
<!-- AutoBRANE is compared against MTN, which fine-tunes a single LoRA adapter across all tasks, and the strongest multitask baseline.  -->
In the CLRS-Text benchmark, the branching neural network design improves average test accuracy by 5.5% relative to single-task learning baselines and by 3.2% over the existing multitask baseline.
<!-- This highlights the advantage of the branching structure in capturing varying levels of task similarity. To demonstrate the broader applicability, it is also evaluated on the [GraphQA](https://research.google/blog/talk-like-a-graph-encoding-graphs-for-large-language-models/) and [GraphWiz](https://arxiv.org/abs/2402.16029) datasets, with quantitatively similar gains. -->

| Algorithm | Low-rank adaptation | GradTAG | Branching neural networks |
| :-- | :-: | :-: | :-: |
| BFS | 79.3<sub>±0.0</sub> | 83.5<sub>±0.4</sub> | 89.6<sub>±0.2</sub> |
| DFS | 51.1<sub>±0.7</sub> | 55.7<sub>±0.8</sub> | 62.5<sub>±1.9</sub> |
| Topological sort | 19.0<sub>±1.0</sub> | 18.8<sub>±0.1</sub> | 18.2<sub>±0.4</sub> |
| Articulation points | 96.9<sub>±0.1</sub> | 97.4<sub>±0.3</sub> | 98.4<sub>±0.2</sub> |
| Bridges | 73.4<sub>±0.0</sub> | 73.3<sub>±0.8</sub> | 73.2<sub>±0.7</sub> |
| SCC Kosaraju | 93.6<sub>±0.2</sub> | 94.1<sub>±0.5</sub> | 95.2<sub>±0.1</sub> |
| MST Kruskal | 98.5<sub>±0.2</sub> | 98.6<sub>±0.2</sub> | 98.9<sub>±0.9</sub> |
| MST Prim | 62.1<sub>±0.1</sub> | 62.9<sub>±0.3</sub> | 64.2<sub>±0.2</sub> |
| Dijkstra | 63.6<sub>±0.8</sub> | 64.1<sub>±0.7</sub> | 65.0<sub>±0.3</sub> |
| Bellman-Ford | 74.8<sub>±0.3</sub> | 79.1<sub>±0.8</sub> | 85.0<sub>±0.1</sub> |
| DAG shortest paths | 91.1<sub>±0.9</sub> | 89.1<sub>±0.9</sub> | 85.7<sub>±0.2</sub> |
| Floyd-Warshall | 29.3<sub>±0.5</sub> | 34.5<sub>±0.9</sub> | 43.0<sub>±0.9</sub> |
| **Average** | 69.4 | 70.9 | 73.3 |

<div class="caption">
Test accuracy (%) on twelve CLRS-Text tasks, fine-tuning Qwen3-1.7B with LoRA adapters. Accuracy is measured at every intermediate step and averaged over three random seeds.
</div>

### Other Graph Reasoning Benchmarks

It is worth mentioning that there are several other benchmarks out there for evaluatin graph algorithmic.
Two notable exmaples are GraphQA <d-cite key="fatemi2024talk"></d-cite> and GraphWiz <d-cite key="chen2024graphwiz"></d-cite>. 
Both are text-based datasets designed to evaluate a transformer model's reasoning capability on graphs.
The main difference between them and CLRS-Text is that GraphQA is designed to study how graphs should be encoded as text when prompting LLMs. Its tasks only ask for a final answer, such as whether an edge exists, the degree of a node, or the number of triangles, and several of them are basic graph queries rather than algorithmic problems.

GraphWiz is an instruction-tuning dataset in which each answer comes with a natural-language rationale, generated by chain-of-thought prompting of GPT-4. These rationales explain how to solve the problem, but they are not the exact states of a fixed algorithm. Its tasks also go beyond classical polynomial-time algorithms, including NP-complete problems such as Hamiltonian path and subgraph matching.
By contrast, CLRS-Text asks the model to produce every intermediate state of a classical algorithm, and each state can be checked against the procedurally generated ground truth. 
<!-- Fine-tuning experiments in <d-cite key="li2026autobrane"></d-cite> suggest that producing these intermediate states is substantially more challenging than answering the GraphQA queries. -->

## Multi-Hop Reasoning and Iterative Refinement

Another notion of multi-step reasoning, called **latent multi-hop reasoning**, has also been studied to evaluate large language models in factual information retrieval and natural language processing <d-cite key="yang2024latent"></d-cite>. This literature examines how models internally retrieve and utilize intermediate factual knowledge stored in their parameters to answer a question when such information is not explicitly provided in the prompt. 

For example, imagine prompting language models to answer the question: "Who is the spouse of the performer of Imagine?"  A latent reasoning in an LLM will first latently identify the performer of Imagine as John Lennon. Then, it uses its knowledge of John Lennon’s spouse to complete the prompt.
Recent work <d-cite key="biran2024hopping"></d-cite> identifies a mechanism for latent two-hop reasoning in which the first hop is resolved in earlier layers through identifying the intermediate answer, which then propagates to later layers to resolve the second hop.
In the figure below, their analysis observes evidence of latent reasoning in two-hop queries where (1) during the early layers, the first hop is resolved, and the source entity encodes the intermediate entity, John Lennon. (2) Then, during the middle layers, the information propagates to the last position. (3) During the later layers, the second hop is resolved, and the last token now encodes the target entity, Yoko Ono. 

{% include figure.liquid path="assets/img/2027-04-30-multi-step-algorithmic-reasoning/latent_multihop_reasoning.png" class="img-fluid d-block mx-auto" max-width="85%" alt="pipeline" caption="Latent two-hop reasoning on the prompt <em>the spouse of the performer of Imagine is</em>, from Biran et al. <d-cite key='biran2024hopping'></d-cite>. (1) In early layers, the first hop is resolved at the token Imagine into the bridge entity John Lennon (blue). (2) In middle layers, this information propagates to the last token. (3) In later layers, the second hop is resolved into the target entity Yoko Ono (green)." %}

Mechanistic interpretability methods have been proposed to analyze failures in latent multi-hop reasoning by tracing how logits propagate across layers and positions <d-cite key="yu2025back"></d-cite>. This analysis shows that errors can arise from conflicts among entity logits extracted in higher layers. It is an intriguing future direction to study whether branching neural networks can capture reasoning over multiple factual knowledge.

Yet another powerful paradigm for enhancing the reasoning capability of language models is based on iterative refinement.
For instance, Zhou et al. <d-cite key="zhou2023leasttomost"></d-cite> introduce the framework of least-to-most prompting, and applying it to chain-of-thought reasoning, teaching language models how to solve a complex problem by decomposing it to a series of simpler problems. When evaluated on code-generation and math reasoning benchmarks, self-refinement <d-cite key="madaan2023selfrefine"></d-cite> improves upon base models by 5-13% absolute improvement

## Discussions

In this blog post, we have provided an overview of the area of algorithmic reasoning.
We have provided the formal definition and a problem setup, along with numerous examples to illustrate the concept of algorithmic reasoning.
As Alan Turing asks in the seminal paper that also introduced the concept of imitation games, "Can Machines Think?"
Revisiting and reinventing new notions of reasoning continue to inspire novel studies and provide new insights about what constitutes <em>machine intelligence</em> <d-cite key="turing1950computing,feigenbaum1963computers"></d-cite>.
We now summarize some of the key open directions:

- In the comparison on algorithmic reasoning, we noted the discrepancy between the prediction accuracy of BFS and DFS. In particular, DFS is notably harder for the neural network to learn. Our hypothesis is that the operations needed to accurately predict BFS are a lot more local than DFS <d-cite key="wittig2026algorithms"></d-cite>. An example about how to formalize this can be realized through a branching tree. For instance, one can imagine a counting argument showing that DFS requires more backtracks than BFS.

- For the experiments regarding algorithmic reasoning on language models, existing benchmarks sometimes provide overlapping evaluation tasks (e.g., graph connectivity), use different graph distributions, making it time-consuming to cross-compare the evaluations. Future work can consider consolidating existing benchmarks and protocols to provide a unified evaluation.
