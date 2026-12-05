---
layout: distill
title: Rethinking Multi-Agent Collaboration through the Lens of Distributed Optimization
description: Recent advances in large language model (LLM)-based agent systems, including recursive self-improvement (RSI), have spurred interest in multi-agent collaboration for complex tasks across various domains. In this post, we offer a fresh perspective on multi-agent collaboration by developing systematic connections to well-established ideas in distributed optimization. We discuss shared challenges, revisit existing work through this lens, and outline future research directions inspired by these connections.
date: 2027-04-30
future: true
htmlwidgets: true
hidden: false

# Mermaid diagrams
mermaid:
  enabled: true
  zoomable: true

# Anonymize when submitting
authors:
  - name: Anonymous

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
bibliography: 2027-04-30-rethinking-multi-agent-collaboration.bib

# Add a table of contents to your post.
#   - make sure that TOC names match the actual section names
#     for hyperlinks within the post to work correctly.
#   - please use this format rather than manually creating a markdown table of contents.
toc:
  - name: Background
  - name: Shared Common Challenges
  - name: Exploring Multi-Agent Collaboration through the Lens of Distributed Optimization
  - name: Future Work
  - name: Concluding the Remarks

# Below is an example of injecting additional post-specific styles.
# This is used in the 'Layouts' section of this post.
# If you use this post as a template, delete this _styles block.
_styles: >
  .fake-img {
    background: #bbb;
    border: 1px solid rgba(0, 0, 0, 0.1);
    box-shadow: 0 0px 4px rgba(0, 0, 0, 0.1);
    margin-bottom: 12px;
  }
  .fake-img p {
    font-family: monospace;
    color: white;
    text-align: left;
    margin: 12px 0;
    text-align: center;
    font-size: 16px;
  }
---

## Background
Foundation models are increasingly used in distributed intelligence systems. In deep learning, distributed optimization coordinates physically or virtually distributed computational workers to train neural networks, with the aim of improving training speed and model performance and, in some settings, supporting privacy preservation. Training a base LLM is one such application. With trained LLMs serving as the basis for agents, multi-agent reasoning explores how multiple agents can collaborate, typically at inference time, to perform diverse tasks.

Both paradigms involve knowledge sharing and collaboration, albeit in different forms. In this post, we ask: what connects multi-agent reasoning and distributed optimization? How can viewing multi-agent reasoning through the lens of distributed optimization guide research in this emerging area?

### Distributed Optimization
Over the past decades, growth in model size and data volume has driven a shift from single-machine training and inference to distributed computation. In distributed optimization, multiple computational workers jointly optimize an objective through local computation, communication, and aggregation. These methods are a key part of the infrastructure used to train foundation models.

A common formulation is

$$
\min_{\theta} F(\theta)=\min_{\theta} \sum_i p_i f_i(\theta)
$$

where $\theta$ denotes the model parameters and $f_i(\theta)$ is the local objective at worker $i$. The weights $p_i$ can represent the relative importance of the local objectives, for example when seeking Pareto-optimal solutions. Alternatively, we can set $p_i=\frac{\lvert d_i \rvert}{\sum_j \lvert d_j \rvert}$ to weight each worker by its share of the total samples, where $d_i$ denotes its local dataset. The choice of $p_i$ and $f_i$ depends on the task.

Distributed optimization encompasses several settings, including training with models or data distributed across workers under a central server, as well as decentralized learning without a central server, such as gossip-based peer-to-peer (P2P) frameworks. Federated learning is another application of distributed optimization in which raw data remain local to each client.
<img src="{{ '/assets/img/2027-04-30-rethinking-multi-agent-collaboration/distributed-systems.svg' | relative_url }}"
     alt="Distributed training, gossip-based P2P, and federated learning"
     style="display:block; width:100%; max-width:100%; height:auto; margin:0 auto;">

### Multi-Agent Reasoning
LLM-powered agents are increasingly deployed for complex, multi-step tasks. Multi-agent reasoning explores how multiple agents can collaborate on a shared task or exchange knowledge while working on separate tasks. Collaboration typically occurs at inference time, with text as the primary communication modality. Agents share reasoning outputs, proposed solutions, and reflections to support one another's work.

One common application is to coordinate multiple agents through communication protocols and collaboration strategies to solve a shared problem. Related examples of LLM-assisted scientific work include a [reported proof of the Riemann Hypothesis](https://alpo.ge/remark.pdf), [molecular rigidification](https://deepmind.google/blog/agentic-cheminformatics-with-google-antigravity/), and a [reported solution to the Navier–Stokes Millennium Prize Problem](https://openai.com/index/navier-stokes-solution/), the last of which explicitly involves groups of communicating agents.

Alternatively, as in federated learning and distributed training, agents can work on separate tasks within their own domains and share insights to improve individual performance. Examples include Federation over Text <d-cite key="yao2026federation"></d-cite>, Federated Agent Optimization <d-cite key="yang2026federated"></d-cite>, and Dynamic Agent Skills <d-cite key="li2026dynamic"></d-cite>. Agents can also interact in decentralized environments, such as a simulated research town <d-cite key="liu2023dynamic,chen2024agentverse,yu2024researchtown"></d-cite>. Across these settings, agents may use the same LLM or different LLMs and pursue shared or individual tasks <d-cite key="kim2025towards"></d-cite>.

<img src="{{ '/assets/img/2027-04-30-rethinking-multi-agent-collaboration/multi-agent-systems.svg' | relative_url }}"
     alt="Multi-agent collaboration on a shared task, federated individual tasks, and decentralized individual tasks"
     style="display:block; width:100%; max-width:100%; height:auto; margin:0 auto;">

Although we can express the objective abstractly as $\max_{\mathcal{A}}\mathcal{R}(\mathcal{A})$, this notation alone does not specify which components of the agent system to optimize or how to update them. This makes it difficult to formulate the [challenges](#shared-common-challenges) of multi-agent collaboration as concrete optimization problems. In this post, we draw connections to distributed optimization to identify these components and explore how established optimization ideas can inform the design of multi-agent systems.

## Shared Common Challenges
We next describe three of the core shared challenges associated with distributed optimization and multi-agent reasoning because of the base challenge that multi-agent collaboration is hard to formulate. From these challenges, we can conceptually see how ideas for solving challenges in distributed optimization can inform solutions to challenges in multi-agent reasoning.

### Performance
The first challenge is how we can improve performance, which is accuracy in most cases. If we give a distributed system the same amount of data, the challenge is how we can help downstream users complete their tasks as well as possible.

<link rel="stylesheet" href="{{ '/assets/html/2027-04-30-rethinking-multi-agent-collaboration/challenges-table.css' | relative_url }}">

| Challenges | Distributed Optimization | Multi-Agent Collaboration |
|:-----------|:-------------------------|:----------------------|
|Aggregation| How can we aggregate model weights or gradients distributed over devices?|How can we coordinate agents' reasoning outputs to produce a good final answer?|
|Data Distribution|Distributed workers can hold different numbers of samples, or their data may not be independently and identically distributed. | Distributed agents can hold different numbers of tasks, and these tasks can come from different domains and be of different types (coding, question answering, or computer use agent tasks).|
|Personalization|Different clients may want to hold different local models rather than a global model and achieve different objectives.|Different agents may want to hold a different memory and harness and resolve different types of tasks.|
{: .do2ma-challenges}

### Efficiency
Along with performance, there are many challenges that limit efficiency in both scenarios. These concern not only statistical efficiency, such as convergence, but also system efficiency, such as the wall-clock time needed for training or inference.

| Challenges | Distributed Optimization | Multi-Agent Collaboration |
|:-----------|:-------------------------|:----------------------|
| Statistical Heterogeneity| How do we derive a guaranteed theoretical bound for convergence? |How do we decide how many rounds or iterations multiple agents need to communicate with each other before stopping?|
| Systems Heterogeneity| Devices can vary in hardware (CPU, GPU, memory) and network connectivity (NVLink, PCIe, Wi-Fi).| Different agents can have different hardware, network connectivity, and token budgets.|
|Expensive Communication| Frequent exchange of model weights or gradients between workers will cause a heavy communication load.| Excessive exchange of long model reasoning outputs and chains of thought will cause a heavy communication load.|
{: .do2ma-challenges}

### Trustworthiness
The third important challenge in a common distributed system would be trustworthiness: how to ensure that the results distributed systems generate are reliable and trustworthy. More importantly, it has been a long-term challenge to preserve the privacy of data on distributed workers and ensure that the whole distributed system is sufficiently robust, safe, and secure against various vulnerabilities and potential malicious attacks. Similarly, in multi-agent collaboration, the first important question is how we can give a clear definition of robustness, safety, security, and privacy. For example, we should first regulate at what level the multi-agent communication is safe enough that malicious attackers will not corrupt the system, either through empirical study (e.g., red teaming) or theoretical guarantees.

| Challenges | Distributed Optimization | Multi-Agent Collaboration |
|:-----------|:-------------------------|:----------------------|
|Robustness| How do we guarantee correctness if some workers are malicious and submit suboptimal model weights and gradients? |How do we guarantee the correctness of skills and reasoning if some workers are malicious and submit faulty chains of thought or reasoning trajectories?|
|Safety and Security|How do we handle the case where one client acts alone or several colluding clients work together to break and corrupt the system?|How do we deal with the vulnerability where one agent acts alone or several colluding agents work together to exploit and break the whole system?|
|Privacy| How do we preserve the sensitive information in each worker's local data? |How do we make sure that the sensitive information in the prompt, task description, and task environment will not be exposed to other agents?|
{: .do2ma-challenges}

In summary, we can see that distributed optimization and multi-agent collaboration share important challenges, with similar high-level ideas underlying the two schemes.

## Exploring Multi-Agent Collaboration through the Lens of Distributed Optimization

In this part, we would like to answer the core question of what benefits we can get if we bridge distributed optimization and multi-agent collaboration, and how this will help us resolve the challenges in the new multi-agent collaboration community. The high-level idea for having this connection is that since multi-agent collaboration is hard to formulate, we can first approach distributed optimization, which is easier to formulate. Then, we transfer the successful experience to multi-agent collaboration. First, we would like to give a canonical formulation through which we can view Federation over Text<d-cite key="yao2026federation"></d-cite> and Federation over Harness<d-cite key="yao2026federationharness"></d-cite> in terms of FedAvg<d-cite key="mcmahan2017communication"></d-cite>.

Federation over Text is a federated-like framework that enables a set of agents to collaboratively and iteratively build an evolving library of reusable insights from independent local reasoning traces. We can formalize the utility of an insight library $l$ as $U(l)$, which is an average of the utilities across all agents it serves: $U(l) = \frac{1}{N} \sum_{i=1}^{N} U(A(x_i, l))$. $U(A(x_i, l))$ denotes the utility of agent $i$ solving its task $x_i$ using some base LLM with reference to the external library $l$. In FoT, each agent independently solves some task $x_i$ with a base language model, and then the thinking processes of multiple agents solving different but related tasks are aggregated together. Finally, an insight library $l$ is produced, which is a high-level aggregation of the common principles and ideas shared across the agents’ tasks.

We can see that FoT is analogous to classic federated/distributed learning, where these two regimes can be interpreted within the same conceptual framework. This mapping allows us to transfer concrete algorithmic principles from distributed optimization (such as staleness weighting, robust aggregation, and personalization) to the design of semantic aggregation rules, as discussed in detail later in this section.
<iframe
  src="{{ '/assets/html/2027-04-30-rethinking-multi-agent-collaboration/fedavg-fot-foh-workflow.html' | relative_url }}"
  title="FedAvg and FoT/FoH workflows"
  style="display:block; width:100%; height:auto; aspect-ratio:1120/486; border:0;">
</iframe>

We can see that both share a workflow in each iteration of local computation, keeping raw data local and uploading processed content (reasoning traces of reflection and updated model weights instead of raw task completion trajectories and raw data). Then, a server aggregates the uploaded content into reusable content (an insight library or harness and global model weights) so that existing distributed workers and agents can use it to improve performance. Also, when new workers and agents are added in the future, they can use it directly to complete tasks. The idea in FedAvg helps FoT/FoH adopt a similar design in a federated setting to resolve the research question of how to aggregate multiple agents' reasoning while keeping the raw trajectories local.

### Performance
{: #performance-research}

In conventional distributed optimization, when we aim to improve performance, we focus on developing theoretical analyses or empirical methods to optimize a well-defined formulation. In multi-agent reasoning, one important challenge arising from the lack of a clear formulation is that we do not have clearly defined components as in distributed optimization. Hence, a natural idea is to first consider existing approaches in distributed optimization and then map each component to its counterpart in multi-agent collaboration. Since many of these designs are supported by rigorous theoretical analysis or extensive empirical evidence in distributed optimization, we can leverage similar conceptual analogies to experimentally or theoretically investigate whether they are also effective in multi-agent collaboration.

For example, in distributed optimization, a common approach is to use AllReduce or federated learning algorithms to optimize the process of collaborative model training across distributed devices. In multi-agent collaboration, we can adopt similar communication topologies to structure interactions between agents. For instance, we can follow the communication pattern of AllReduce to allow agents to communicate and exchange information with each other.

Another example is personalization, a classical problem in distributed optimization. We can explicitly define local and global models and employ optimization methods such as Ditto<d-cite key="li2021ditto"></d-cite> to achieve personalization. In multi-agent collaboration, when directly addressing personalization, it is unclear which components of each agent should be optimized, such as its prompt or harness design. Similarly, by mapping local and global models, as well as the mechanisms for aggregating gradients or model updates, to local and global agents and their mechanisms for sharing reasoning traces, we can approach the personalization problem in a more systematic manner.

| Challenges | Research Question Studied in Multi-Agent Collaboration | Ideas from Distributed Optimization |
|:-----------|:------------------------------------------------|:------------------------------------|
| Aggregation | Combine diverse reasoning and reflections from multiple agentic systems into a reusable knowledge base or a good final answer through a well-designed topology and agent deployment structure, such as multi-agent debate <d-cite key="du2024debate"></d-cite>, a federated setting <d-cite key="yao2026federation"></d-cite>, and a specific communication topology <d-cite key="zhou2026mass"></d-cite>. | Adapt distributed communication and model-design strategies such as AllReduce <d-cite key="patarasuk2009allreduce"></d-cite>, FedAvg <d-cite key="mcmahan2017communication"></d-cite>, and federated neural architecture search <d-cite key="yao2024perfedrlnas"></d-cite>.|
| Data Distribution | Effectively distill knowledge from agents with uneven task coverage, different domains, and asymmetric local information to share useful knowledge <d-cite key="yao2026federationharness,mohtashami2023social"></d-cite> and coordinate agents with asymmetric information <d-cite key="liu2024asymmetry"></d-cite>. | Use algorithms to cluster clients with related objectives and group clients to reduce interference between unrelated domains <d-cite key="ghosh2020clustered"></d-cite>. |
| Personalization | Each agent retains user-specific memory and behavior while benefiting from shared experience, as in MAEL <d-cite key="li2025experiential"></d-cite> and LEGOMem<d-cite key="han2025legomem"></d-cite>.| Use Ditto's idea of separating global and personalized models <d-cite key="li2021ditto"></d-cite> to maintain a shared global model together with personalized client models. |
{: .do2ma-challenges .do2ma-performance-ideas}

### Efficiency
{: #efficiency-research}
At the efficiency level, people may think that multi-agent collaboration will differ more from distributed optimization. For example, in multi-agent collaboration at the text inference level, efficiency may be related to the number of tokens. Agents and LLMs may tend to generate long responses, and the length is not deterministic. In distributed optimization, however, the updated parts are model parameters, which are usually of a fixed size.

Nevertheless, similar ideas and techniques can still be transferred. For example, to tackle system heterogeneity, a series of techniques in distributed optimization have been proposed to deal with issues such as differences in device memory and connections, where some GPUs may communicate via NVLink while some can only communicate via PCIe. Similarly, among multiple agents, it is not guaranteed that the systems have the same resources to run agents: some may have faster systems, and some may have larger token budgets. At the same time, some agents can have fast network connections, such as 5G or connected networks, while some may only have slow LTE connections. Similar structures have been studied in distributed optimization and can be adapted to the new multi-agent challenges. Another instance is communication, where we can adapt the original pruning and communication optimization techniques from the gradient and parameter level to the text sent between agents.
<img src="{{ '/assets/img/2027-04-30-rethinking-multi-agent-collaboration/async-client-agents.svg' | relative_url }}"
     alt="Synchronous collaboration, where fast client agents wait for the slowest one, and asynchronous collaboration, where the server agent updates whenever a client agent finishes"
     style="display:block; width:100%; max-width:100%; height:auto; margin:0 auto;">

| Challenges | Research Question Studied in Multi-Agent Collaboration | Ideas from Distributed Optimization |
|:-----------|:------------------------------------------------|:------------------------------------|
| Statistical Heterogeneity | Stop communication early to reduce communication when the reasoning tends to converge<d-cite key="hu2025stability,niu2026armormad,yao2026federationharness"></d-cite>. | Reduce communication and stop early according to local-computation and aggregation signals <d-cite key="wang2019adaptive"></d-cite>.|
| Systems Heterogeneity | First check latency, memory demand, and device capacity, and then allocate different roles and models to agents accordingly to minimize inference costs and end-to-end execution time <d-cite key="yue2025masrouter,zhao2026scmas"></d-cite>. | Assign client workloads and select clients to participate in distributed training according to the available resources and system heterogeneity <d-cite key="lai2021oort,diao2021heterofl"></d-cite>.|
| Expensive Communication | Prune unnecessary information exchanges, redundant agents, or connections <d-cite key="zhang2025agentprune,wang2025agentdropout"></d-cite>.| Prune and quantize the gradients exchanged <d-cite key="lin2018compression,alistarh2017qsgd"></d-cite>, or prune redundant clients and connections <d-cite key="chen2018lag,wang2019matcha"></d-cite>.|
{: .do2ma-challenges .do2ma-efficiency-ideas}


### Trustworthiness
{: #trustworthiness-research}
Trustworthiness would be an important direction where such a connection would be pretty helpful. For example, in conventional distributed optimization, a series of threat models for robustness and privacy has been established:

- Malicious clients acting individually or in collusion can intentionally poison the dataset and uploaded model weights and gradients to corrupt the whole system, make the aggregated model suboptimal, or retrieve sensitive information from underlying clients.
- Malicious clients acting individually or in collusion can also deliberately and iteratively modify or construct uploaded model weights and gradients so that they can corrupt the system or retrieve sensitive information from underlying clients.
- A curious server can also try to retrieve sensitive information from underlying clients, either by itself or by working with some malicious clients.
  
Using the connection between these, we can easily construct similar threat models in multi-agent collaboration scenarios:

- Agents acting individually or in collusion can intentionally upload poisoned chains of thought or reasoning reflections to either prevent the final system from outputting a correct answer or retrieve task information and sensitive data from underlying agents.
- Malicious agents acting individually or in collusion can also deliberately revise correct reasoning traces and reflections so that the server agent or another agent may summarize them into a false memory.
- A curious server agent can, in some cases, work with other malicious agents to retrieve sensitive information. It can also try its best to retrieve underlying client agents' sensitive information by itself.

<iframe
  src="{{ '/assets/html/2027-04-30-rethinking-multi-agent-collaboration/threat-models.html' | relative_url }}"
  title="Threat models in distributed optimization and multi-agent collaboration"
  style="display:block; width:100%; height:auto; aspect-ratio:1120/384; border:0;">
</iframe>

When we build such threat models, a natural idea would be at the empirical methodology level, where we can red-team these agents and let them self-evolve more robust, secure, and privacy-preserving reasoning or collaboration processes to defend against these threats. Further, at the level of the definition of privacy, a helpful technology in conventional distributed optimization is leveraging differential privacy to define privacy leakage: an adversary has a probability that it cannot differentiate whether a sample belongs to the private training dataset or not, and this probability is a deterministic number defined by the privacy budget. In such a way, we can have a clear, provable definition of privacy.

Next, since a lot of defense methods have been established in the area of distributed optimization, we can similarly introduce these techniques into multi-agent collaboration, considering the similarity in patterns of data sharing and communication between multiple entities. The focus of tackling these challenges can be narrowed down to how we can transfer methods that operate on gradients and model parameters to methods that operate on plain text or reasoning trajectories, rather than the design of the entire system and its communication, making it easier to tackle these challenges.


| Challenges | Research Question Studied in Multi-Agent Collaboration | Ideas from Distributed Optimization |
|:-----------|:------------------------------------------------|:------------------------------------|
| Robustness | Use LLM agents to first detect malicious messages in order to restrict their propagation <d-cite key="amayuelas2024collaborationattack,wang2025gsafeguard"></d-cite>.| Design a Byzantine-robust aggregation algorithm to mitigate the impact of malicious agents <d-cite key="blanchard2017byzantine,yin2018byzantine"></d-cite>. |
| Safety and Security | Build guardrails to check if agent actions follow the principles and if safety constraints are satisfied <d-cite key="xiang2025guardagent,debenedetti2024agentdojo,wang2025gsafeguard"></d-cite>. | When the server receives the model updates, design an algorithm to validate these updates before aggregation <d-cite key="xie2019zeno,xie2020zenoplus"></d-cite>. |
| Privacy | For each agent, before uploading the traces, use agents to check whether the information to be shared contains any sensitive information and modify it accordingly <d-cite key="juneja2025magpie,li2025check,shao2024privacylens"></d-cite>. |Add random noise or some manipulated perturbation to the gradient to be shared with other entities <d-cite key="bonawitz2017secure,bell2020secure"></d-cite>. |
{: .do2ma-challenges .do2ma-trustworthiness-ideas}

From these examples, we can see that, when facing new challenges in multi-agent reasoning, instead of directly addressing these problems, we can first revisit previous high-level and methodological ideas in conventional distributed optimization. Next, we find the counterpart of each component in distributed optimization within multi-agent collaboration (e.g., mapping model updates to shared reasoning traces and mapping Byzantine attacks by malicious workers to Byzantine poisoning by malicious agents) and then adapt distributed optimization techniques to resolve challenges in multi-agent collaboration more clearly.

## Future Work
<!-- add citation -->
In this post, we propose an analogy between multi-agent reasoning and distributed optimization so that we can transfer well-established ideas and formulations from distributed optimization to the more challenging setting of multi-agent collaboration. Finally, we discuss potential future directions for multi-agent collaboration and how this connection can help us approach them.

**Pareto Frontiers in Multi-Agent Systems and Collaboration**. As discussed in the performance challenges, different agents may have different objectives. Moreover, each agent may need to balance multiple objectives and find a Pareto frontier representing trade-offs between accuracy, efficiency, and privacy. Conventional distributed optimization faces similar challenges. In the future, we need to explore how to adapt established Pareto optimization theory and empirical methods to the text space.

**Novel Models of Autonomous Communication**. FoH <d-cite key="yao2026federationharness"></d-cite> proposes a structure in which agents actively pull the harness from a GitHub repository when they need to solve new tasks, rather than having the server agent actively send out a new harness. However, extending this structure to peer-to-peer and asynchronous settings remains unexplored. Distributed optimization includes fully decentralized schemes without a participating server, allowing more varied topologies of communication. In multi-agent collaboration, we should also consider, apart from fixed ones, communication topologies between agents that can dynamically change during the collaboration and evolution. 

**Autonomous Systems and Recursive Self-Improvement**. An important aspect of multi-agent systems and collaboration is recursive self-improvement, where agents iteratively update their memory and LLMs to become more capable. As the whole system operates autonomously, an important direction is how to enable multi-agent collaboration itself to evolve. In conventional distributed optimization, adaptive optimization and continual learning help systems adapt over time. For example, we can use a server agent to continuously check whether the agents' revisions are consistent. Similarly, for multi-agent systems, we can adapt similar evolution algorithms between different model weights into evolution between different agent memories and harnesses <d-cite key="zhang2026dgm"></d-cite>.

**Better Agent Relations**. An important underexplored direction is how to clearly formalize relationships between agents, constructing a relation matrix or mapping, to determine which agents each agent should communicate with. In distributed optimization, researchers have explored methods to determine what parameters and data distributed workers should send to each other, especially in decentralized cases such as AllReduce. Using a similar idea, we should design such a relationship metric and matrix and then apply similar algorithms to determine the connections between agents.

<!-- **Theoretically Guaranteed Privacy**. Not all text-level reasoning necessarily contains sensitive information. Some trajectories contain structural or task-level information, such as what agents are doing or whether they are performing banking tasks, while actual bank identifiers can be hidden. -->
<!-- definition of privacy, safety, robustness,  appropriately-->
 <!-- Nevertheless, we still seek formal privacy guarantees, such as differential privacy. In conventional methods operating in parameter space, it is more straightforward to implement differential privacy or cryptographic methods such as homomorphic encryption and secure multiparty computation. At the text and chain-of-thought level, this is harder, and proving theoretical guarantees remains a challenging and important future direction. -->
<!-- robust aggregation, privacy between two paradigms. -->

**Industry-Level Products**. Today, there are many well-established products based on distributed optimization. Multi-agent collaboration still faces multiple challenges in deployment, including building infrastructure to run agents continuously, handling variations in device behavior at different times of the day or week, and addressing cold-start problems when new devices enter the network. We need to examine the steps taken to turn distributed optimization into products and apply those lessons to multi-agent collaboration.

**Data and Computation Markets**. In conventional distributed optimization, such as distributed training and federated learning, an interesting question is how to set prices and establish market standards for entities that contribute computational resources and data. Existing industry platforms offer products for renting computing resources. In multi-agent collaboration, how to price agent computation, harness contributions, and task contributions, and establish rules for these markets, remains an open question.

## Concluding the Remarks

In this post, we build a connection between distributed optimization and multi-agent collaboration. By mapping components including distributed workers, model updates, and aggregation mechanisms to agents, shared reasoning traces, and agent aggregation, we can adapt established ideas to help address challenges in performance, efficiency, and trustworthiness. The connection provides a systematic starting point for future work on agents, which we can then approach more easily and cleanly.

