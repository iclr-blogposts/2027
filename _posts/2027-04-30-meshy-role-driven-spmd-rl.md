---
layout: distill
title: "Meshy: A Role-Driven RL Training Framework under SPMD Paradigm"
description: We introduce Meshy, a role-driven RL training framework without a central controller or Ray under the SPMD paradigm. Inference, Training, Rollout, and Teacher run as independent services over a unified TransferQueue data plane, with deterministic local topology derivation and token-ring multi-role GPU colocation supporting synchronous RL, bounded async, fully async streaming, and online policy distillation.
date: 2027-04-30
future: true

authors:
  - name: Anonymous

bibliography: 2027-04-30-meshy-role-driven-spmd-rl.bib

toc:
  - name: Why Single-Controller Worked and Where It Breaks
    subsections:
      - name: The Classic Synchronous RLHF Pipeline
      - name: Single-Controller as a Sequential Program
      - name: Four Structural Tensions Beyond Lockstep RLHF
  - name: A Role-Driven RL Runtime under SPMD
    subsections:
      - name: Design Goals
      - name: Everything Is a Service
      - name: Launching Without a Scheduler via Deterministic Topology
      - name: Data Transfer and Workflow Control with TransferQueue
      - name: Topology as Configuration via a Multi-Role Token Ring
  - name: Composing Algorithms Without Touching the Core
    subsections:
      - name: From Synchronous GRPO to Fully Asynchronous Streaming
      - name: Adding a Teacher Role for Online Policy Distillation
      - name: Comparing Extension Paths
  - name: Trade-Offs, Real Costs, and Ecosystem Context
    subsections:
      - name: Where the Service-Oriented Design Pays Off
      - name: The Real Costs
      - name: Converging Paths Across the RL Ecosystem
  - name: Conclusion

_styles: >
  d-article {
    --ms-bg: #ffffff;
    --ms-soft: #f7f8fa;
    --ms-ink: #181b20;
    --ms-ink2: #4a5260;
    --ms-muted: #6c7482;
    --ms-rule: #e4e7ec;
    --ms-hair: #eff1f5;
    --ms-accent: #c25638;
    --ms-blue: #4f6b88;
    --ms-ochre: #b0884a;
    --ms-teal: #3d7a6a;
  }
  html[data-theme="dark"] d-article {
    --ms-bg: #1f2329;
    --ms-soft: #272c34;
    --ms-ink: #edf0f5;
    --ms-ink2: #c2c8d4;
    --ms-muted: #929aa8;
    --ms-rule: #383e48;
    --ms-hair: #2c313a;
    --ms-accent: #e58264;
    --ms-blue: #8cb0d4;
    --ms-ochre: #ddb779;
    --ms-teal: #6abaa4;
  }
  d-article h2, d-article h3, d-article .ms-fig, d-article .ms-card {
    scroll-margin-top: 84px;
  }
  d-article .ms-tldr {
    background: var(--ms-soft);
    border: 1px solid var(--ms-rule);
    border-left: 3px solid var(--ms-accent);
    border-radius: 8px;
    padding: 0.95rem 1.2rem;
    margin: 1.3rem 0 1.7rem;
    font-size: 0.94rem;
    line-height: 1.6;
  }
  d-article .ms-tldr-title {
    font-size: 0.75rem;
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--ms-accent);
    margin: 0 0 0.5rem;
  }
  d-article .ms-tldr ul {
    margin: 0;
    padding-left: 1.2rem;
  }
  d-article .ms-tldr li {
    margin: 0.4rem 0;
  }
  d-article .ms-callout {
    background: var(--ms-soft);
    border: 1px solid var(--ms-rule);
    border-left: 3px solid var(--ms-blue);
    border-radius: 8px;
    padding: 0.9rem 1.15rem;
    margin: 1.3rem 0;
    font-size: 0.94rem;
    line-height: 1.6;
  }
  d-article .ms-callout.warn {
    border-left-color: var(--ms-ochre);
  }
  d-article .ms-callout p:first-child,
  d-article .ms-callout ul:first-child { margin-top: 0; }
  d-article .ms-callout p:last-child,
  d-article .ms-callout ul:last-child { margin-bottom: 0; }
  d-article .ms-fig {
    margin: 1.6rem 0;
  }
  d-article .ms-fig img {
    display: block;
    width: 100%;
    height: auto;
    background: #ffffff;
    border: 1px solid var(--ms-rule);
    border-radius: 10px;
    padding: 8px;
  }
  d-article .caption {
    font-size: 0.86rem;
    line-height: 1.55;
    margin-top: 0.6rem;
    color: var(--ms-ink2);
  }
  d-article .ms-card {
    background: var(--ms-bg);
    border: 1px solid var(--ms-rule);
    border-radius: 10px;
    padding: 1.2rem 1.4rem 1.3rem;
    margin: 1.6rem 0;
    color: var(--ms-ink);
    box-shadow: 0 1px 3px rgba(15, 23, 42, 0.045);
  }
  d-article .ms-head {
    padding-bottom: 0.65rem;
    margin-bottom: 0.9rem;
    border-bottom: 1px solid var(--ms-rule);
  }
  d-article .ms-eyebrow {
    font-size: 0.7rem;
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--ms-accent);
    margin-bottom: 0.2rem;
  }
  d-article .ms-title {
    font-family: Georgia, "Times New Roman", serif;
    font-size: 1.1rem;
    font-weight: 700;
    color: var(--ms-ink);
    margin: 0 0 0.2rem;
    line-height: 1.35;
  }
  d-article .ms-sub {
    font-size: 0.83rem;
    color: var(--ms-muted);
    margin: 0;
    line-height: 1.45;
  }
  d-article .ms-scroll {
    overflow-x: auto;
    max-width: 100%;
  }
  d-article .ms-table {
    width: 100%;
    border-collapse: collapse;
    margin: 0;
    border: 0;
    font-size: 0.86rem;
    line-height: 1.48;
  }
  d-article .ms-table thead th {
    text-align: left;
    font-size: 0.76rem;
    font-weight: 700;
    color: var(--ms-ink2);
    background: var(--ms-soft);
    padding: 0.58rem 0.72rem;
    border: 0;
    border-bottom: 1px solid var(--ms-rule);
    white-space: nowrap;
  }
  d-article .ms-table tbody td {
    padding: 0.65rem 0.72rem;
    color: var(--ms-ink);
    border: 0;
    border-bottom: 1px solid var(--ms-hair);
    vertical-align: top;
  }
  d-article .ms-table tbody tr:last-child td {
    border-bottom: 0;
  }
  d-article .ms-table tbody tr.ms-hl td {
    background: var(--ms-soft);
  }
  d-article .ms-qa {
    border: 1px solid var(--ms-rule);
    border-radius: 8px;
    padding: 1rem 1.2rem;
    margin: 1rem 0;
    background: var(--ms-bg);
  }
  d-article .ms-qa-q {
    font-weight: 700;
    color: var(--ms-ink);
    margin: 0 0 0.45rem;
    font-size: 0.98rem;
  }
  d-article .ms-qa-a {
    margin: 0 0 0.55rem;
    color: var(--ms-accent);
    font-weight: 600;
    font-size: 0.92rem;
  }
  d-article .ms-qa p:last-child {
    margin-bottom: 0;
  }
---

Over the past few years, the workload of LLM RL systems has changed dramatically. Early RLHF focused on synchronous training: the model generated, scored, and trained in a fixed order, with clear synchronization boundaries between stages. Today, systems must also handle asynchronous generation, continual training, multi-turn agents, and interaction with external environments. States, versions, and failure boundaries that were implicit in synchronous execution now have to be managed explicitly.

The **Single-Controller** architecture, represented by verl <d-cite key="verl2025"></d-cite>, expresses heterogeneous distributed computation as a sequential program and effectively solves the most important orchestration problem of the synchronous RLHF era. Once execution is no longer strictly synchronous and tasks span multiple training rounds, however, Single-Controller gradually changes from an abstraction that simplifies the system into an obstacle to data transfer and task scheduling.

More and more systems are removing general-purpose distributed orchestration frameworks from the default dependencies of their core execution engines. A similar decoupling is happening in inference infrastructure: in its V1 engine, vLLM <d-cite key="vllm2023"></d-cite> provides native execution paths for multi-node tensor and pipeline parallelism without Ray <d-cite key="ray2018"></d-cite>. vLLM processes are started independently on each node, and PyTorch `torch.distributed` establishes the cross-node process group.

**Meshy** emerged as a response to this changing landscape. We model roles like Inference, Training, Rollout, and Teacher as independent services instead of making a distributed orchestration framework the center of the RL system. All sample data flows between services through the unified TransferQueue <d-cite key="transferqueue2025"></d-cite> data plane. Data drives the control flow, while each process derives the topology locally from the same recipe on startup, bringing the RL workflow closer to the SPMD design commonly used by pretraining frameworks.

Meshy's structure naturally supports fully asynchronous training while remaining compatible with traditional synchronous training. Compared with a Single-Controller design, Meshy avoids various RPC calls and sheds the heavyweight distributed framework Ray, providing substantial advantages in debugging, performance, continuous integration, and code simplicity.

<div class="ms-tldr">
  <div class="ms-tldr-title">Core Highlights</div>
  <ul>
    <li>We introduce <strong>Meshy</strong>, an RL training framework <strong>without a central controller</strong>: Inference, Training, Rollout, and Teacher are independent services. Samples reach consumers directly through the TransferQueue data plane, and the workflow is driven by the <strong>readiness of data columns</strong>, bringing RL training back to the SPMD design used by pretraining.</li>
    <li><strong>Meshy gets rid of Ray</strong> and requires no RPC calls: one <code>torchrun</code> command starts all processes, and every process deterministically derives the topology locally from the same recipe, removing runtime task dispatch. Large tensors never pass through an orchestration process.</li>
    <li>The same services can be freely composed through service-based role components to implement <strong>synchronous RL, bounded asynchronous training, fully asynchronous streaming training, and online policy distillation (OPD)</strong>. Switching training modes only requires changing configuration fields; adding a role does not require modifying the framework core. A token-ring-based multi-role colocation mechanism lets arbitrary role combinations share the same GPUs.</li>
  </ul>
</div>

---

## Why Single-Controller Worked and Where It Breaks

### The Classic Synchronous RLHF Pipeline

Using PPO <d-cite key="ppo2017"></d-cite> as an example, a round of traditional RLHF training looks roughly like this:

<div class="ms-fig l-page" id="fig-rlhf">
  <img src="{{ 'assets/img/2027-04-30-meshy-role-driven-spmd-rl/rlhf_pipeline.svg' | relative_url }}" alt="Classic synchronous RLHF (PPO) pipeline" class="img-fluid">
  <div class="caption"><strong>Figure 1. Classic synchronous RLHF (PPO) pipeline.</strong> Prompts enter Actor Rollout to generate a complete batch of trajectories, which are evaluated in parallel by the Reference, Reward, and Critic models before Advantage Estimation and parameter updates produce updated weights for the next iteration.</div>
</div>

This pipeline has three important characteristics. **First**, synchronization between stages is explicit: rewards and advantages are computed only after the entire batch has finished rollout, and the next round uses the new weights only after the parameter update is complete. **Second**, the control flow of synchronous RLHF is fixed: which stages run in each round and how they depend on one another are determined before training starts. **Third**, trajectories are generated in one shot: most samples are the result of a single generation and do not require environment state to be maintained across rounds.

Thus, although the computational components of traditional RLHF are heterogeneous (the Actor, Critic, and Reward Model may use different engines and parallelization strategies), its control flow is **synchronous, regular, and predictable**. In other words, the system is always in a determinate stage, and its state changes follow a **globally unified execution timeline**.

### Single-Controller as a Sequential Program

Training and inference engines usually follow the SPMD paradigm: every process runs the same program and processes cooperate through collective communication. SPMD is well suited to expressing the forward and backward passes of a single model, but it is poor at expressing the top-level RL workflow. Rollout, Inference, and Trainer belong to different engines and use different parallel layouts, so an SPMD program is difficult to use for describing complex data flow and execution order. RL frameworks therefore usually add a control plane above the SPMD execution inside the engines to orchestrate roles.

Single-Controller offers a direct answer: if the system follows a single global execution timeline, write it as a sequential program. Google's Pathways <d-cite key="pathways2022"></d-cite> first presented this design systematically. verl's HybridFlow <d-cite key="verl2025"></d-cite> combines it with SPMD execution and has become a mainstream form for RL training frameworks: **top-level control flow is concentrated in one process, and each role appears externally as a callable object**:

```python
for step in range(num_steps):
    sequences  = rollout.generate(prompts)     # one "function call"
    rewards    = reward.compute(sequences)
    advantages = estimate_advantage(sequences, rewards)
    actor.update(advantages)
```

Behind each call, the controller partitions the input by data parallelism, makes remote calls to all worker processes, and collects and merges sharded results. A distributed computation is folded into an ordinary function call.

This design maps neatly onto the three characteristics of synchronous RLHF:

- **Explicit synchronization points** are naturally expressed by function returns. Once `generate` returns, the rollout for the entire batch is complete—no additional synchronization mechanism is needed.
- **The fixed control flow** is carried directly by the loop body. The training procedure is that Python loop; to change the workflow, you simply edit these few lines of code.
- **The single global progress line** is naturally tracked by the call stack. The loop counter is the policy version, and whichever line the program is executing tells you exactly which stage the system is in.

The implicit state of synchronous RLHF—versions, stages, and dependencies—fits naturally into the structure of a sequential program and needs no explicit management. This is exactly where Single-Controller is coupled to synchronous RLHF: it works well because the workload has a "single global progress" property.

For small-scale synchronous RLHF, Single-Controller adds almost no overhead. A rollout or parameter update can take seconds or minutes, making the central process's dispatch cost negligible by comparison. The benefits are real: algorithm and distributed infrastructure are decoupled; changing the algorithm only requires changing the controller, while replacing an engine only requires changing workers. When something fails, a single process call stack identifies the current stage, batch, and failed call. The design has also matured considerably in engineering practice, for example by allowing training and generation roles to share GPUs and switching memory layouts in place by stage (a hybrid engine), pushing hardware utilization of synchronous pipelines very high. For small and medium-scale synchronous training with a fixed workflow, this design remains a benchmark for efficiency and developer experience.

### Four Structural Tensions Beyond Lockstep RLHF

The entire Single-Controller abstraction rests on one assumption: the system has one unified global execution progress. As workloads move toward asynchronous generation, continual training, and multi-turn agent interaction, this assumption fails. At the same time, samples with multiple weight versions may be generating, trajectories may be waiting for a tool call to resume, and training may be consuming data from the previous version. Several structural problems then emerge:

1. **The controller becomes a single-point bottleneck in the data path.** Partitioning, executing, and collecting means that trajectories, log probabilities, and advantages produced at every step must pass through the central process. Its bandwidth and memory become system-wide bottlenecks, and scheduling overhead grows with scale.
2. **Every call requires global fan-out and a synchronization wait.** The controller makes remote calls to every worker and waits for the slowest one to return. Batch completion is determined by the longest sample, so larger differences in output length waste more compute.
3. **State that was encoded in the program structure has nowhere to live.** When a batch contains multiple policy versions or a trajectory spans several parameter updates, "has this function returned?" and "which loop iteration are we on?" cannot express that state. If it is stuffed into the central process, the sequential program becomes a hand-written distributed state machine, defeating the purpose of Single-Controller.
4. **Asynchronous capabilities can only live outside the main flow.** The main loop is synchronous, so asynchronous behavior can be added only as parallel branches or experimental modules. Each module moves some responsibility out of the controller, but the programming interface remains sequential calls.

The evolution of the community is confirming this trend. verl <d-cite key="verl2025"></d-cite> introduced the independent TransferQueue <d-cite key="transferqueue2025"></d-cite> data queue so samples can bypass the driver and reach consumers directly, while asynchronous training is handled by an independent fully-async branch. slime <d-cite key="slime2025"></d-cite> turns the inference side into an independent HTTP service and transfers data through object storage, leaving the sequential driver with fewer than one hundred lines. **Single-Controller frameworks are themselves gradually moving data transfer, inference services, and asynchronous drivers out of the controller.** This naturally raises a question: if these responsibilities are already independent, does an RL framework still need a central controller?

---

## A Role-Driven RL Runtime under SPMD

Meshy is our solution to the problem above. Instead of continually expanding the Single-Controller design, we model the system from the beginning as a set of services that cooperate through minimal interfaces. Based on torchtitan <d-cite key="torchtitan2025"></d-cite> and SGLang <d-cite key="sglang2024"></d-cite>, Meshy implements complete RL and distillation training without Ray or a central scheduler. Services cooperate only through data-column conventions in queues, gate signals that control generation progress, and a small number of HTTP management endpoints for health monitoring.

### Design Goals

Meshy's design centers on two goals.

**Goal 1: Minimize communication and scheduling overhead.** Single-Controller overhead mainly comes from three sources: the central process batches RPC calls and collects results, the controller fully loads and serializes data, and global synchronization occurs between every stage. Meshy removes these steps architecturally. Each process derives the topology locally, so runtime task dispatch is unnecessary. Data travels through an independent data plane directly from producers to consumers without passing through an orchestration process. Synchronization depends only on one control signal per weight version and requires no global barrier.

**Goal 2: Let developers freely compose components.** Every role in the system implements the same Service interface, and the complete topology for one training run is defined only by a declarative list of `ServiceGroup`s. Changing the algorithm, adjusting the topology, or adding a role requires editing only this list, not the framework.

### Everything Is a Service

In Meshy, every role—Inference, Training, Rollout, Teacher, and so on—exists as a Service and is defined as a dataclass in the recipe.

The configuration defined by developers in a Meshy recipe has two parts:

- **`ServiceGroup`** describes a group of service instances with the same role, including stable IDs, typed configs, replica count, and GPUs per replica.
- **`ColocationRing`** describes colocated ServiceGroups, their scheduling mode, and their order on the shared GPUs.

Here is a complete example of a training topology:

```python
SERVICE_GROUPS = [
    ServiceGroup(
        id="actor_infer",
        config=InferenceConfig(...),
        n_replicas=1,
        n_gpus_per_replica=8,
    ),
    ServiceGroup(
        id="actor_train",
        config=TrainingConfig(...),
        n_replicas=1,
        n_gpus_per_replica=8,
    ),
    ServiceGroup(
        id="rollout",
        config=RolloutConfig(pacing_window=1, ...),
        n_replicas=1,
        n_gpus_per_replica=0,
    ),
]
COLOCATIONS = [
    ColocationRing(
        group_id="actor_card",
        ring=(
            ("actor_infer", SchedulingMode.FALLBACK),
            ("actor_train", SchedulingMode.ON_DEMAND),
        ),
    ),
]
```

In Meshy, no central controller explicitly orchestrates the execution order of services. Upstream and downstream relationships are implicitly expressed by data availability in TransferQueue: producers write certain columns, consumers declare the columns they need, and a sample is taken only when all of its dependency columns exist. Data itself therefore carries the signal that advances the workflow. The technical details of TransferQueue are introduced in the Data Transfer and Workflow Control section below.

<div class="ms-fig l-page" id="fig-arch">
  {% include figure.liquid path="assets/img/2027-04-30-meshy-role-driven-spmd-rl/architecture.png" class="img-fluid" zoomable=true %}
  <div class="caption"><strong>Figure 2. Meshy system architecture.</strong> A single declarative recipe feeds the SPMD Ignitor on every GPU. Independent services (Rollout, Inference, Training, Teacher, or custom roles) wrap their own backend engines and cooperate through TransferQueue channels (<code>Samples</code>, <code>Gate</code>, and <code>GPU token</code>) alongside lightweight HTTP and checkpoint interfaces.</div>
</div>

This design makes Meshy a loosely coupled framework. As long as the input and output column contracts remain stable for a service, its upstream and downstream services can be implemented, replaced, and extended independently. Developers select participating roles through `ServiceGroup`, let TQ column contracts determine data transfer between roles, and specify colocation through `ColocationRing`. They can then assemble synchronous RL, asynchronous RL, OPD, or a new training recipe easily without the need to duplicate a central control flow. In colocated settings, multiple GPU roles can be freely arranged to share the same cards. Inference, Training, Teacher, or another compute role only needs to join the same colocation ring to share unified resource arbitration; each role retains its own Engine, Worker, and processing logic. The following sections describe these capabilities further.

### Launching Without a Scheduler via Deterministic Topology

Service-oriented architectures usually first need to solve service discovery: where does each service run, and which port does it use? A registry or configuration file is commonly used, but such methods add additional components that must be maintained. Meshy uses a simpler method: **compute the topology with a pure function**.

Meshy starts in SPMD fashion: one `torchrun` command starts an **ignitor** process on every GPU. An ignitor performs no training computation; it derives the topology, starts the services assigned to its card, and supervises their lifecycles. At startup, all ignitors use `all-gather` to obtain the global GPU list (the host and rank of every card). Each process then independently executes the same **deterministic pure function**, using the service declaration list and GPU list as input to compute complete deployment information for every service instance: which GPUs it uses, which host it runs on, and its service address and distributed port.

Ports are computed by a fixed rule from the rank of the replica's primary GPU. As long as the declaration and GPU lists are the same, every ignitor obtains exactly the same topology. Meshy therefore needs no registry and does not need to exchange service addresses between processes. Every process computes the full topology locally, and there is no runtime task dispatch; each ignitor looks up the topology and starts only the services assigned to its card.

This approach reduces components and also improves reproducibility and debuggability. The same recipe produces the same deployment under the same GPU topology. Errors such as port conflicts, insufficient GPUs, and mismatched colocation rings can be detected at startup instead of after services are running.

### Data Transfer and Workflow Control with TransferQueue

Service cooperation falls into three categories, each using a suitable communication method. Both the data plane and control plane are built on **TransferQueue (TQ)** <d-cite key="transferqueue2025"></d-cite>, an independent open-source post-training data system ([Ascend/TransferQueue](https://github.com/Ascend/TransferQueue)), so we first introduce its model.

TQ can be understood as a set of **fixed-capacity sample tables**. Each table is called a **partition** in TQ. A sample is a row, and a row contains named **data columns** (tokens, log probabilities, advantages, and so on). Different roles can append different columns to the same row. TQ consists of two types of processes: the **controller** records only metadata—which columns of each row have been generated and who has consumed them—while **storage** keeps the actual tensors. A consumer first asks the controller which rows are ready, transferring only metadata, and then pulls data directly from storage. Large tensors therefore pass through no intermediate process.

**Data plane.** Meshy uses specific TransferQueue partitions to transfer data between roles. Every role that uses TransferQueue declares the partitions and data columns it consumes in the recipe. After startup, a role polls the TransferQueue controller for samples whose consumed columns are all ready. Once it has collected a sample, it invokes its own Engine locally to execute its computation. Each role runs independently and must write its results back to TransferQueue for downstream consumers. A terminal consumer such as Trainer destroys samples from TQ after consumption to prevent uncontrolled storage growth.

Unlike Single-Controller, Meshy has no central loop that calls Rollout, Teacher, and Trainer in sequence. Each Service runs independently and advances at its own polling frequency and computation speed. When consumers pull data, they declare the columns they need, and the query returns only samples for which **all** requested columns have been generated. The generation state of columns is itself the readiness signal, so producers and consumers need no explicit handshake. Consumption records are maintained separately by consumer identity, so multiple consumers do not compete for data. This is especially clear in distillation (see the OPD example below): Trainer adds Teacher's scoring column to its required columns, and once Teacher writes back the result, the sample naturally becomes visible to Trainer without a separate "scoring complete" notification.

**Control plane.** Some control signals still need to be passed explicitly in addition to the implicit propagation described above. For example, Rollout needs to control the pace at which it reads the dataset according to the weight version currently being trained by Trainer. For each signal, we use a separate TransferQueue partition. In the example above, after finishing each step, Trainer writes a gate signal containing the latest weight version to the `gen-gate` partition. Before each dataset read, Rollout accesses that partition to determine the latest weight version and uses the signal to decide how many samples to read.

The complete data flow is as follows:

<div class="ms-fig l-page" id="fig-dataflow">
  {% include figure.liquid path="assets/img/2027-04-30-meshy-role-driven-spmd-rl/dataflow.png" class="img-fluid" zoomable=true %}
  <div class="caption"><strong>Figure 3. End-to-end Meshy data and control flow.</strong> Rollout pulls prompts according to its pacing window, requests generations from Inference over HTTP, and writes samples tagged with <code>weight_version</code> into TransferQueue's <code>samples</code> partition. Training polls for ready rows, updates weights, clears consumed samples, and writes a compact gate signal to <code>gen-gate</code> while publishing updated weights for Inference.</div>
</div>

This design follows two important principles.

**Tensors no longer pass through an orchestration process.** Meshy has no central controller, and Rollout does not forward data. It writes the samples it generates directly to TQ, while Trainer pulls them according to the contract; metadata and tensors are transferred separately. By contrast, verl by default fully loads and forwards all sample data in the driver. This is the most substantive architectural difference. verl, ROLL <d-cite key="roll2025"></d-cite>, and other Single-Controller frameworks are also introducing TransferQueue, but their use is different: there it is an optional optimization to relieve the driver's data bottleneck; in Meshy it is the only data transfer mechanism. This design removes data-transfer responsibilities from the orchestration process entirely. As a result, it eliminates the centralized data bottleneck, establishes clearer component boundaries, and enables better scalability as the numbers of Rollout and Trainer instances grow.

**Synchronization depends only on a sequence of simple control signals.** The system needs no distributed locks, barrier collectives, or cross-service transactions. Control signals are ordered and traceable. By observing signal delivery in TransferQueue, developers can understand the framework's global runtime state and determine whether events were lost, reordered, or consumed more than once. Services remain loosely coupled while versions, pacing, resource ownership, and other global state receive the explicit synchronization they need.

### Topology as Configuration via a Multi-Role Token Ring

GPU topology is one of the most important efficiency decisions in RL training, and Meshy delegates it entirely to declarative configuration. Each service only needs to describe the GPU capabilities it requires and the colocation relationships it participates in: in disaggregated deployment, training and inference run in parallel on separate GPUs; in colocated deployment, multiple roles share the same set of GPUs and take turns acquiring them at runtime. As a result, switching topologies requires nothing more than a configuration change, and adding new roles or altering the parallel layout requires no modification to the business logic of existing services.

<div class="ms-callout">
  <p><strong>Why generalize beyond training–inference colocation?</strong> Previous frameworks typically implemented switching logic only for training–inference colocation; in more complex scenarios such as OPD, multi-role switching had to be adapted recipe by recipe. To improve the development experience in such scenarios, we built a token-ring-based multi-role colocation mechanism: it allows an arbitrary number of roles to jointly occupy a set of GPUs and allocates GPUs among them on demand, without designating fixed upstream–downstream handover pairs, thereby enabling dynamic resource scheduling.</p>
</div>

Meshy's colocation mechanism requires minimal code changes for developers: each service only needs to place GPU-dependent code in a **GPU context** and provide interfaces for **releasing** and **restoring** memory. When a service reaches a GPU context, the system pauses the current execution flow and submits a GPU-use request to the token ring. Only the role holding the GPU token can continue executing GPU code in the context. After obtaining the token, the role invokes its registered memory-restore interface to reload its previously saved model, cache, or intermediate state onto the GPU, and then performs the corresponding computation.

When the context finishes, the service invokes its memory-release interface to clean up its GPU state and passes the token to the next role waiting in the ring. If no role is currently requesting the token, it is passed to a `FALLBACK` service such as Inference so samples continue to be produced. Token requests and grants are implemented through TransferQueue: requesting a token creates a new row, and granting it marks a data column on that row.

This mechanism turns GPU ownership from a fixed resource binding into coordinated, schedulable dynamic access among multiple roles. Developers do not need to implement complex memory-switching logic for every role combination. They only need to implement unified release and restore interfaces and explicitly define the participating roles and their colocation token ring in the recipe.

For example, in an **Inference–Teacher–Training** OPD scenario, Inference is the fallback service and uses the GPU when Teacher and Training have no requests, handling inference tasks. When Teacher or Training makes an on-demand request, the system pauses Inference, calls its memory-release interface, and gives the GPU token to the corresponding service. After Teacher completes distillation, it passes the token to Training, which restores its training state and performs the parameter update. Once the on-demand task finishes, the service releases its GPU memory and returns the token. Inference then restores its memory state and takes over the GPU again.

This capability means service composition is no longer limited to predefined role pairings. Developers can combine roles according to business needs and build more flexible multi-role colocation recipes with limited GPU resources.

---

## Composing Algorithms Without Touching the Core

The most direct benefit of a service architecture is the ability to combine roles and scheduling strategies flexibly through recipes.

### From Synchronous GRPO to Fully Asynchronous Streaming

Meshy recipes show several combinations of the same services:

- **Synchronous GRPO <d-cite key="grpo2024"></d-cite>:** a baseline configuration with a lockstep window; adding a colocation ring switches from disaggregated to colocated deployment.
- **JustRL <d-cite key="justrl2025"></d-cite>:** the same model and hyperparameters, with the window changing from `1` (lockstep) to `2` (bounded asynchronous overlap) and then to unlimited (fully asynchronous plus streaming mini-batches). The only difference among the three recipes is configuration fields.
- **OPD:** introducing an entirely new role, providing the most complete validation of this architecture.

<div class="ms-card l-page" id="table-recipes">
  <div class="ms-head">
    <div class="ms-eyebrow">Table 1 · Declarative Composition</div>
    <div class="ms-title">One Set of Services Covers Lockstep, Bounded Async, Streaming, and Multi-Role Distillation</div>
    <div class="ms-sub">All four regimes execute the same core framework code; switching scheduling semantics, topology, or roles happens purely in the recipe.</div>
  </div>
  <div class="ms-scroll">
    <table class="ms-table">
      <thead>
        <tr>
          <th>Training Regime</th>
          <th>Participating Services</th>
          <th>Pacing &amp; Consumption</th>
          <th>TQ Column Contract</th>
          <th>GPU Topology</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td><strong>Synchronous GRPO / JustRL</strong></td>
          <td>Rollout · Inference · Training</td>
          <td><code>pacing_window = 1</code> (lockstep)</td>
          <td>Base trajectory + reward / advantage columns</td>
          <td>Disaggregated or 2-role <code>ColocationRing</code></td>
        </tr>
        <tr>
          <td><strong>Bounded Async (JustRL)</strong></td>
          <td>Rollout · Inference · Training</td>
          <td><code>pacing_window = 2</code> (bounded overlap)</td>
          <td>Same base columns (tagged with <code>weight_version</code>)</td>
          <td>Colocated or disaggregated</td>
        </tr>
        <tr>
          <td><strong>Fully Async Streaming</strong></td>
          <td>Rollout · Inference · Training</td>
          <td><code>pacing_window = None</code> + streaming mini-batches</td>
          <td>Same base columns; Trainer consumes chunks continuously</td>
          <td>Disaggregated</td>
        </tr>
        <tr class="ms-hl">
          <td><strong>Online Policy Distillation (OPD)</strong></td>
          <td>Rollout · Inference · <strong>Teacher</strong> · Training</td>
          <td>Configured via <code>pacing_window</code></td>
          <td>Teacher appends score columns in-place; Trainer adds them to inputs</td>
          <td>Disaggregated or 3-role <code>ColocationRing</code></td>
        </tr>
      </tbody>
    </table>
  </div>
</div>

### Adding a Teacher Role for Online Policy Distillation

OPD requires a new role: the **Teacher service**, which uses a frozen large model to score the Student's Top-K candidates. Its integration combines all of the mechanisms described above:

- **Implementation: Teacher and Trainer are peer Services rather than an inheritance relationship.** Both are built on the same GPU engine foundation. Each GPU runs an engine subprocess with its own computation communication group and control communication group; rank 0 broadcasts commands and exposes management interfaces. Each role only needs four categories of hooks: initialization, execution, management interfaces, and background tasks. The Teacher engine has no optimizer and does not include the weight-update logic used by the training service.
- **Data: the distillation workflow is defined entirely by required data columns.** Rollout writes the Student's Top-K candidates and their log probabilities. Teacher consumes the sample, scores it, and **writes the result back to the same sample**. Once the Student trainer adds the scoring column to its data requirements, it sees only samples scored by Teacher; the three parties need no explicit handshake.
- **Resources: memory handoff among the three colocated services is managed by the token ring.** In colocated mode, Inference, Teacher, and Training belong to the same token ring and pass GPU tokens through a dedicated TQ partition. Teacher only needs to implement memory release and restore interfaces to join the token ring. During execution, after Trainer has collected enough samples, it submits a GPU request to the ring, obtains the token from Inference or Teacher, restores its memory, and trains. In disaggregated deployment, these calls automatically become no-ops, so business logic needs no additional topology checks.

These changes do not require modifying the core logic of the inference service, training service, or ignitor. Developers only need to implement the new service and write a new service declaration list to assemble components freely and create a new training mode.

### Comparing Extension Paths

In a Single-Controller framework, adding a role usually requires a new Worker class and data-dispatch registration, computation logic in the central training loop, and another branch in shared-memory management, with every step modifying the framework core. In Meshy, the same goal takes three steps: implement the new service, maintain its configuration in the recipe, and add its outputs to downstream data requirements. All changes stay in the experiment recipe and service code.

<div class="ms-card l-page" id="table-ext">
  <div class="ms-head">
    <div class="ms-eyebrow">Table 2 · Extensibility Surface</div>
    <div class="ms-title">What It Takes to Add a New GPU Role (e.g., OPD Teacher)</div>
    <div class="ms-sub">Contrast between modifying a central orchestration loop and composing autonomous services over column contracts.</div>
  </div>
  <div class="ms-scroll">
    <table class="ms-table">
      <thead>
        <tr>
          <th>Dimension</th>
          <th>Single-Controller Framework</th>
          <th>Meshy (Role-Driven Services)</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td><strong>Role definition</strong></td>
          <td>Add a new Worker class and register its data-dispatch / sharding signatures in the framework.</td>
          <td>Implement one peer <code>Service</code> with four standard hooks on the shared GPU engine foundation.</td>
        </tr>
        <tr>
          <td><strong>Workflow wiring</strong></td>
          <td>Edit the central training loop to insert remote calls, intermediate tensors, and synchronization points.</td>
          <td>Declare the new <code>ServiceGroup</code> in the recipe and add its output column names to downstream consumer requirements.</td>
        </tr>
        <tr>
          <td><strong>GPU colocation</strong></td>
          <td>Add another hand-coded branch to shared-memory / offload management for the new role combination.</td>
          <td>Implement release/restore hooks and list the role in <code>ColocationRing</code>; disaggregated runs require zero changes.</td>
        </tr>
        <tr>
          <td><strong>Impact on core</strong></td>
          <td>Every step modifies framework orchestration internals.</td>
          <td>All changes stay local to the new service and experiment recipe.</td>
        </tr>
      </tbody>
    </table>
  </div>
</div>

---

## Trade-Offs, Real Costs, and Ecosystem Context

Splitting an RL system into multiple autonomous services changes how computation advances and redistributes responsibilities previously handled by the central controller. Why can a service-oriented design reduce runtime overhead, simplify new recipe development, and improve system operations and debugging? The following questions explain how Meshy addresses these issues.

### Where the Service-Oriented Design Pays Off

<div class="ms-qa">
  <div class="ms-qa-q">Why can a service-oriented design reduce overhead?</div>
  <div class="ms-qa-a">Meshy lets services advance the workflow autonomously, eliminating central-controller scheduling overhead.</div>
  <p>Intuitively, more services seem to imply more inter-process communication and coordination. In Single-Controller, however, every stage requires the central controller to partition tasks, dispatch calls, collect results, and wait for the entire stage to finish. Data and control are concentrated on the same path, so the scheduling, communication, and synchronization burden on this intermediate component grows with the number of roles.</p>
  <p>Meshy services advance according to data readiness. No central controller dispatches tasks one by one, collects results, or waits for a stage to finish. Producers deliver samples directly to downstream consumers, and generation and training can proceed in parallel. Adding a role therefore adds only its own computation and data processing; communication and scheduling overhead do not grow linearly with the number of roles through an additional central path.</p>
</div>

<div class="ms-qa">
  <div class="ms-qa-q">How can a new workflow be introduced without modifying the framework core?</div>
  <div class="ms-qa-a">Developers can compose algorithmic workflows through data contracts and independent services.</div>
  <p>Single-Controller writes role calls and stage order into the central loop. A workflow change often requires changing control logic, data dispatch, and remote-call interfaces, making new algorithms increasingly expensive to integrate.</p>
  <p>Meshy splits the workflow into data-column contracts and independent services. Roles connect through TQ, so algorithmic workflows can be recombined without changing the framework core. Different runtime modes share the same infrastructure, and new recipes can be implemented through role composition and column contracts.</p>
</div>

<div class="ms-qa">
  <div class="ms-qa-q">How does Meshy improve debugging experience?</div>
  <div class="ms-qa-a">Service-process logs and observable queue state can be used to locate failures.</div>
  <p>In a Ray-based architecture, a failure often appears as a driver stuck in a remote call: a task hangs in the cluster without a traceback, or an exception is wrapped in layers of nested remote errors.</p>
  <p>Every Meshy service is an ordinary local process, so exceptions appear directly in that service's own log with a complete call stack. The framework also provides observability for TransferQueue; when a service fails, the accumulation of samples in the queue helps locate the problem.</p>
</div>

### The Real Costs

The service-oriented design also has costs, mainly in two areas:

<div class="ms-callout warn">
  <p><strong>Debugging spans processes.</strong> In a Single-Controller system, one breakpoint can show global state. In Meshy, one training run involves ignitors, Inference, Trainer, Rollout, TransferQueue, and other process types. Diagnosis therefore relies mainly on logs and queue state rather than a single call stack. To reduce the difficulty, we keep protocols simple—a set of data-column conventions, a set of gate signals, and a small number of management endpoints—and provide independently runnable tests for each layer. Window behavior, gate signals, and data writes and reads all have unit tests backed by a real TQ.</p>
</div>

<div class="ms-callout warn">
  <p><strong>TQ becomes required infrastructure.</strong> Both the data and control planes use TransferQueue, so every startup must also run a group of controller and storage processes. The ignitor automatically computes capacity and completes service discovery, and training configuration usually does not need to care about TQ details, but users still need to understand and maintain this component. This is the cost of unifying data transfer across all runtime modes.</p>
</div>

### Converging Paths Across the RL Ecosystem

The broader community is exploring similar architectures from different directions. verl uses TransferQueue to separate data transfer and turns Rollout into independent replicas through server mode. slime implements inference as an HTTP service deployable on an external cluster. Relax <d-cite key="relax2026"></d-cite>, open-sourced by Xiaohongshu, deploys each RL role as a Ray Serve service and drives fully asynchronous training with a policy-lag limit.

<div class="ms-card l-page" id="table-ecosystem">
  <div class="ms-head">
    <div class="ms-eyebrow">Table 3 · Design Space Across RL Frameworks</div>
    <div class="ms-title">How Recent LLM RL Frameworks Partition Control, Data Movement, and Serving</div>
    <div class="ms-sub">Rather than a binary rivalry, recent frameworks reflect progressive stages of moving data transfer, inference serving, and asynchronous pacing out of a central driver.</div>
  </div>
  <div class="ms-scroll">
    <table class="ms-table">
      <thead>
        <tr>
          <th>Framework</th>
          <th>Orchestration Model</th>
          <th>Distributed Runtime</th>
          <th>Data Plane</th>
          <th>Async &amp; Multi-Role Pattern</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td><strong>verl</strong> <d-cite key="verl2025"></d-cite></td>
          <td>Single-Controller (HybridFlow)</td>
          <td>Ray + SPMD workers</td>
          <td>Driver staging by default; optional TransferQueue <d-cite key="transferqueue2025"></d-cite></td>
          <td>Server-mode rollout replicas + dedicated fully-async branch</td>
        </tr>
        <tr>
          <td><strong>slime</strong> <d-cite key="slime2025"></d-cite></td>
          <td>Minimal sequential driver (&lt;100 LOC)</td>
          <td>Ray + external HTTP serving</td>
          <td>Object storage staging</td>
          <td>Inference externalized as an independent HTTP service</td>
        </tr>
        <tr>
          <td><strong>Relax</strong> <d-cite key="relax2026"></d-cite></td>
          <td>Service-oriented roles</td>
          <td>Ray Serve</td>
          <td>Service-to-service dataflow</td>
          <td>Fully asynchronous training governed by a policy-lag bound</td>
        </tr>
        <tr class="ms-hl">
          <td><strong>Meshy</strong></td>
          <td><strong>No central controller</strong> (data-driven)</td>
          <td><strong>Ray-less SPMD</strong> (<code>torchrun</code> + pure-function topology)</td>
          <td><strong>TransferQueue</strong> as the sole data &amp; control plane</td>
          <td>Unified <code>pacing_window</code> + arbitrary <em>K</em>-role <code>ColocationRing</code></td>
        </tr>
      </tbody>
    </table>
  </div>
</div>

Their paths differ: these frameworks start from Single-Controller and gradually move responsibilities out; Meshy has no central process from the beginning. Meshy also uses the same open-source data component as verl, TransferQueue, but here it is not an optional performance optimization—it is the only data plane. Ultimately, Meshy connects services using one data queue, one set of control signals, and a small number of management endpoints.

---

## Conclusion

The core value of Single-Controller is that when a system has one notion of global progress, it can express complex distributed computation with a simple sequential program. It solved the problems of the synchronous RLHF era well and remains a good choice for small-scale training with a fixed workflow.

When the smallest unit of RL progress changes from **"one training round"** to **"one trajectory, one version, or one service,"** however, a central process is no longer a suitable boundary for the entire system. Meshy splits the system into independent services that cooperate through simple protocols: processes derive the topology locally, data reaches consumers through a unified queue, each weight version produces one gate signal, and the algorithm itself runs as an independent service. This reduces communication and scheduling steps architecturally and uses the same components to implement synchronous RL, fully asynchronous RL, online distillation, and other training modes.
