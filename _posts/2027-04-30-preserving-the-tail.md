---
layout: distill
title: "Preserving the Tail: How Probabilistic Optimization, Alignment, and Architectural Balancing Erode Epistemic Exceptions"
description: "AI systems are optimized to learn statistical regularities, allocate computational resources efficiently, and produce outputs that satisfy learned preference criteria. This post examines three representative mechanisms—maximum likelihood estimation, sparse routing in Mixture-of-Experts models, and preference-based alignment—through which structural disadvantages for low-probability epistemic exceptions may arise, and explores how human adaptation can create recursive convergence."
date: 2027-04-30
future: true
htmlwidgets: true
mermaid:
  enabled: true
  zoomable: true
authors:
  - name: Anonymous
bibliography: 2027-04-30-preserving-the-tail.bib
toc:
  - name: "Abstract"
  - name: "1. Introduction: The Tyranny of the Statistical Mean"
  - name: "2. The Optimization Mechanics of Tail Erosion"
    subsections:
      - name: "2.1 Maximum Likelihood and the Statistical Disadvantage of the Tail"
      - name: "2.2 Preference Alignment and Exponential Tilting"
  - name: "3. Architectural Constraints: The Load-Balancing Tension in MoE"
  - name: "4. From Model-Level Compression to Human-Level Adaptation"
    subsections:
      - name: "4.1 Humans as Adaptive Systems"
      - name: "4.2 AI as an Accelerator of Environmental Selection"
      - name: "4.3 When Adaptation Becomes Abandonment"
  - name: "5. Recursive Convergence: When Humans Abandon the Exception"
    subsections:
      - name: "Interactive Simulation Suite: Explore the Mechanisms Yourself"
  - name: "6. Why Epistemic Exceptions Matter"
    subsections:
      - name: "6.1 Catalysts of Discovery"
      - name: "6.2 Systemic Resilience"
      - name: "6.3 Human Agency"
  - name: "7. Toward Exception-Preserving AI Systems"
    subsections:
      - name: "7.1 Pluralistic and Distributional Alignment"
      - name: "7.2 Tail-Aware Learning and Evaluation"
      - name: "7.3 Adaptive Specialization in Sparse Architectures"
      - name: "7.4 Human-Centered Interaction and Epistemic Agency"
  - name: "8. Conclusion: Intelligence Beyond the Statistical Mean"
---
## Abstract

AI systems learn statistical regularities, allocate computational resources efficiently, and produce outputs that satisfy learned preference criteria to enable impressive capabilities at scale, yet these same mechanisms may create structural disadvantages for low-probability patterns. This post examines three representative mechanisms that is maximum likelihood estimation (MLE), sparse architectural routing in Mixture-of-Experts (MoE) models, and preference-based alignment such as Reinforcement Learning from Human Feedback (RLHF), through which such disadvantages may arise. We use the term **epistemic exceptions** to describe low-frequency cognitive patterns, observations, or expressions that may carry disproportionate informational value.

We then extend the analysis beyond model behavior. Humans have always adapted to social, institutional, and economic reward structures. As AI systems increasingly mediate how people access information, formulate ideas, and evaluate their own work, the reduced availability of unusual cognitive paths may reshape the environment in which human cognitive diversity survives. Individuals may gradually adjust their expressions and judgments toward patterns that are more visible, legible, and rewarded, potentially abandoning less conventional paths. These adaptations may then feed back into future data and model behavior, creating a recursive convergence process. AI does not invent this dynamic, but accelerates and scales it.

---

## 1. Introduction: The Tyranny of the Statistical Mean

In scientific discovery, artistic creation, and human judgment, transformative breakthroughs don't always come from the center of the distribution. They may come from an anomalous observation, an unconventional mode of expression, or a rare trajectory. We refer to these low-frequency but potentially high-value patterns as **epistemic exceptions**.

Most unusual observations may simply be noise, errors, or irrelevant deviations. We care about those rare patterns that genuinely carry information, reveal the limits of existing assumptions, or open new paths in domains that are not yet adequately represented. Operationally, unlike random noise or factual hallucination, an epistemic exception exhibits internal logical coherence, explanatory leverage on edge cases, or contextual consistency when examined under specific boundary conditions even though its surface frequency in training corpora is low.

Modern generative AI excels at learning statistical regularities from large-scale datasets <d-cite key="bender2021dangers"></d-cite>. Its capabilities come partly from identifying and reproducing patterns that appear frequently enough to be reliably learned. Yet the same optimization process may also make rare patterns harder to represent, retrieve, or generate, especially when data coverage, model capacity, compute, and evaluation standards are all constrained. Some common design and training choices may have cumulative adverse effects on low-frequency patterns at different stages, creating a tension between statistical performance and cognitive diversity. In this post, we examine three representative mechanisms:

1. **Statistical learning**: how data frequency and maximum likelihood estimation influence the learning of rare patterns.
2. **Architectural and computational allocation**: how sparse routing and capacity constraints in Mixture-of-Experts models may affect the resources available to infrequent patterns.
3. **Preference alignment**: how reward models and preference optimization may shift output distributions toward patterns favored by their evaluators.

We then consider a consequence that extends beyond model performance. When AI systems become part of the environment in which humans think, communicate, and make decisions, the reduced availability of epistemic exceptions may change the incentives governing human expression and judgment. The potential outcome is a recursive process in which machine optimization and human adaptation reinforce one another.

<pre><code class="language-mermaid">
flowchart TB
    subgraph A["I. MODEL-LEVEL MECHANISMS"]
        direction LR
        MLE["Statistical Learning<br/>MLE / Cross-Entropy<br/><br/>Which patterns are learned?"]
        MOE["Computational Allocation<br/>MoE / Routing / Capacity<br/><br/>Which patterns receive resources?"]
        RLHF["Behavioral Optimization<br/>RLHF / Preference Alignment<br/><br/>Which patterns are rewarded in outputs?"]
    end

    MLE --> X["Conditional compression of<br/>low-frequency epistemic pathways"]
    MOE --> X
    RLHF --> X

    X --> Y["AI outputs and AI-mediated<br/>information environments"]

    subgraph B["II. HUMAN-LEVEL ADAPTATION"]
        direction TB
        E["Environmental feedback and incentives<br/>Visibility · Acceptance · Rewards · Costs"]
        H["Human adaptation<br/>Adjusting expression, judgment,<br/>and modes of reasoning"]
        D["Potential abandonment of exceptions<br/>Less rewarded or harder-to-express<br/>cognitive pathways"]
        E --> H --> D
    end

    Y --> E

    D --> R["Human-produced data and feedback"]
    R --> F["Future training and optimization cycles"]
    F -.-> MLE

    D --> C["Potential recursive epistemic convergence"]
    F --> C

    N["Countervailing possibilities<br/>AI can also expose, amplify,<br/>and enable new exceptions"]
    N -.-> E
    N -.-> H

    classDef mechanism fill:#e9edf3,stroke:#64748b,color:#172033
    classDef risk fill:#f5e8d8,stroke:#b77935,color:#392713
    classDef human fill:#e6eee7,stroke:#66836b,color:#1d3524
    classDef outcome fill:#eee8f4,stroke:#80669b,color:#30223e
    classDef counter fill:#f1f1f1,stroke:#999,color:#444

    class MLE,MOE,RLHF mechanism
    class X,Y risk
    class E,H,D human
    class R,F,C outcome
    class N counter
</code></pre>

> **Figure 1.** A conceptual pathway through which model-level optimization may affect the availability of epistemic exceptions, alter human adaptation incentives, and contribute to recursive convergence. The arrows represent a conditional risk pathway, not an inevitable causal outcome.

---

## 2. The Optimization Mechanics of Tail Erosion

### 2.1 Maximum Likelihood and the Statistical Disadvantage of the Tail

Autoregressive foundation models commonly learn a parametric approximation $P_\theta(x)$ of a data distribution $P_{\text{data}}(x)$ by minimizing cross-entropy:

$$\mathcal{L}_{\text{MLE}}(\theta) = -\mathbb{E}_{x \sim P_{\text{data}}} \left[\log P_\theta(x)\right]$$

This objective rewards the model for assigning high probability to observations drawn from the training distribution. When the data distribution is highly imbalanced, frequent patterns contribute more often to the empirical training signal. Rare patterns, by contrast, appear less frequently and may provide fewer opportunities for the model to learn their underlying structure. Under finite data, limited model capacity, imperfect optimization, and practical training constraints, this can create a statistical disadvantage for the tail.

This does not mean that MLE inevitably smooths away all rare patterns. Under suitable conditions, maximum likelihood estimation can recover the underlying data distribution. The concern arises when finite data, limited capacity, sampling choices, and optimization constraints interact to produce uneven learning quality across the distribution.

### 2.2 Preference Alignment and Exponential Tilting

If pre-training establishes a model's initial distribution of possible outputs, post-training alignment can further change which outputs are favored <d-cite key="ouyang2022training,rafailov2023direct"></d-cite>.

In Reinforcement Learning from Human Feedback (RLHF), a policy $\pi_\theta$ may be optimized against a learned reward model $r_\phi(x,y)$, subject to a Kullback–Leibler (KL) divergence penalty relative to a reference policy $\pi_{\text{ref}}$:

$$\max_{\pi_\theta} \mathbb{E}_{x \sim \mathcal{D},\, y \sim \pi_\theta(\cdot|x)} \left[ r_\phi(x,y) - \beta D_{\mathrm{KL}}\left(\pi_\theta(\cdot|x) \,\|\, \pi_{\text{ref}}(\cdot|x)\right) \right]$$

For the idealized KL-regularized objective, the optimal policy takes the form:

$$\pi^*(y|x) = \frac{1}{Z(x)} \pi_{\text{ref}}(y|x) \exp\left(\frac{r_\phi(x,y)}{\beta}\right)$$

This illustrates how reward differences can shift probability mass relative to the reference policy. As the influence of the reward term increases, outputs assigned higher rewards become more likely.

The epistemic concern depends on what the reward model learns to value. Human preference annotations are not neutral measurements of epistemic quality. They reflect the evaluators, instructions, cultural expectations, institutional norms, and task definitions involved in the annotation process <d-cite key="sorensen2024roadmap"></d-cite>. If these signals systematically favor familiar, easily interpretable, or consensus-aligned responses, less conventional outputs may receive lower rewards, even when they contain useful information or offer a productive alternative perspective.

This is not an inevitable property of RLHF. A carefully designed preference process may reward originality, uncertainty calibration, disagreement, and context-sensitive reasoning. The risk emerges when the reward signal fails to distinguish between an unhelpful deviation and a valuable exception. Under such conditions, alignment may narrow the range of outputs that the model is willing or likely to produce <d-cite key="kirk2024understanding"></d-cite>. For example, when discussing open-ended societal questions such as how autonomous AI agents will reshape human labor, models often mirror the framing of an individual prompt, yet converge toward a hedged, middle-ground conclusion when asked to weigh competing arguments. Strong, context-dependent perspectives that challenge conventional consensus are thus smoothed into safe neutrality.

Inference-time decoding can introduce another source of tail suppression. Techniques such as low-temperature sampling and nucleus sampling depend on the underlying distribution and decoding configuration; they can be useful for controlling output variability, but can also reduce the probability of less likely continuations. Together, these mechanisms raise a broader question, when a system is optimized to produce outputs that are statistically likely and highly rewarded, what happens to possibilities that are rare but epistemically valuable?

---

## 3. Architectural Constraints: The Load-Balancing Tension in MoE

Tail-related limitations are not confined to training objectives or preference optimization. They may also arise from how models allocate computation.

Mixture-of-Experts (MoE) architectures increase model capacity while activating only a subset of expert networks for each token or input <d-cite key="fedus2022switch,dai2024deepseekmoe"></d-cite>. A gating network determines which experts process a given input. In principle, this design creates an opportunity for specialization. Different experts may learn different patterns, including patterns associated with relatively rare domains or input types. However, sparse routing introduces practical constraints. Without intervention, some experts may receive disproportionately large workloads while others remain underutilized. To address this, MoE systems commonly use auxiliary load-balancing objectives and expert capacity limits.

A representative load-balancing loss used in Switch Transformers <d-cite key="fedus2022switch"></d-cite> is:

$$\mathcal{L}_{\text{bal}} = \alpha_{\text{bal}} N \sum_{i=1}^{N} f_i P_i$$

where $f_i$ represents the fraction of tokens dispatched to expert $i$, $P_i$ represents the average router probability assigned to that expert, and $N$ is the number of experts.

These mechanisms were originally meant to solve routing collapse and wasted compute, yet they also raise the question of whether efficiency and specialization can coexist. When routing is highly uneven, rare inputs may only occasionally activate a particular expert. Meanwhile, capacity limits cap how many tokens each expert can handle per batch, and overflow handling may drop or reroute those tokens depending on the implementation. These constraints all affect whether rare patterns can receive dedicated compute.

Load balancing adjusts routing statistics without directly dictating what each expert learns, and sparse routing does not automatically imply that rare patterns are short on compute. We cannot jump to the conclusion that load balancing necessarily makes experts semantically homogeneous or forces rare experts to absorb common tokens. Still, engineering goals of boosting utilization and throughput don't necessarily align with reserving compute for rare but meaningful patterns. This tension deserves attention, especially in systems that need to preserve special input structures or dedicated reasoning paths. In modern MoE-based video generation models, for instance, rare and intricate spatiotemporal details such as subtle facial micro-expressions or fine hair dynamics often appear less natural than dominant body motions, partly because infrequent, high-complexity patches compete for limited expert capacity and risk being averaged out under routine routing regimes.

Across the model pipeline, these three stages can compound one another. Finite-capacity MLE first weakens representational resolution in sparse regions, architectural routing and capacity limits then constrain dedicated compute for edge-case patterns, and post-training alignment with low-temperature decoding further truncates whatever tail probability mass remains. While sparse MoE architectures are designed to scale model capacity and reduce dense compute overhead across large datasets, the core architectural question is whether uniform load-balancing and fixed capacity policies inadvertently marginalize low-frequency epistemic exceptions when hardware utilization is prioritized.

---

## 4. From Model-Level Compression to Human-Level Adaptation

The previous sections discussed how technical mechanisms reduce the availability of low-frequency patterns in AI systems. Yet the impact does not stop at the model boundary. AI increasingly participates in how people conceive ideas, search for information, write, create, communicate, and make decisions. Its outputs are not just isolated answers; they become part of the informational and social environment that shapes human behavior, and humans always adapt to the reward structures of their environment.

### 4.1 Humans as Adaptive Systems

Human behavior has never been separate from environmental feedback. People adjust their thinking and actions based on social recognition, institutional evaluation, economic incentives, cultural expectations, and other forms of reward and punishment. Someone may abandon an unconventional argument because it is hard to communicate within an institution, an employee may learn to express ideas in ways that match management's expectations, an artist may gradually adjust their style to cater to works that receive recognition; a researcher may avoid unusual hypotheses because existing evaluation systems offer insufficient support. These adjustments do not necessarily involve explicit coercion, they are often reasonable responses to the incentives and constraints individuals face. Over time, however, repeated adaptation changes not only outward behavior, but also which ideas people choose to develop, which questions they consider worth asking, and which modes of expression they continue to use.

Human cognitive diversity does not depend solely on the existence of unusual ideas, it also depends on whether individuals have the opportunity, motivation, and actual freedom to explore and express them.

### 4.2 AI as an Accelerator of Environmental Selection

AI can accelerate and amplify the mechanisms of environmental selection that shape human behavior. As AI becomes embedded in daily workflows and information systems, it affects multiple links in the feedback process:

* **Generation**: AI provides ready-made formulas, suggestions, and solutions, thereby influencing people's outputs.
* **Visibility**: Recommendation and retrieval systems affect which ideas and modes of expression people are exposed to.
* **Evaluation**: Automated scoring, ranking, and feedback systems affect which outputs are considered successful.
* **Adaptation**: People learn which ways of asking questions, writing, reasoning, and presenting information are more likely to produce favorable or desirable results.

These mechanisms may operate at a different speed and scale from traditional social feedback. People don't need to be explicitly told to abandon unusual approaches. If conventional modes of expression consistently bring clearer feedback, better rankings, higher engagement, or more positive evaluations, adopting them may become a rational choice. This process is especially subtle when AI assistance is seen as a convenience rather than a constraint. Users may initially adopt a model-generated structure simply to save time. With repeated use, that structure may gradually become second nature. Eventually, other ways of thinking or expressing may become less familiar, less commonly used, or no longer attempted.

### 4.3 When Adaptation Becomes Abandonment

There is a fundamental difference between using AI to improve ideas and adapting one's thinking to the patterns that AI systems are best able to support. The former can expand human capabilities and the latter may narrow the range of paths people are willing or able to explore.

Imagine someone who repeatedly uses an AI assistant to refine arguments, write proposals, or communicate with colleagues, and the system consistently outputs clear, conventional, and easily acceptable content. They may gradually learn to express ideas in a similar way. In many cases this may be beneficial, yet the same process can also be disadvantage that initially seem difficult to evaluate. Some cognitive exceptions require time and tolerance for uncertainty. They may not be immediately understood by existing evaluation systems, and their value may only become apparent after further exploration, experimentation, or environmental change. If people repeatedly find that such paths receive less recognition or produce worse results, they may give up trying.

This does not require AI to prohibit unconventional ideas. The reduction may be the cumulative result and leaving humans with diminishing motivation to think independently.

---

## 5. Recursive Convergence: When Humans Abandon the Exception

The interaction between model optimization and human adaptation may create a recursive feedback loop <d-cite key="shumailov2024ai,dohmatob2024tale"></d-cite>.

A simplified representation of human output at time $t$ can be expressed as $P_{\text{human}}^{(t)}(x)$, and let the AI-assisted output distribution at the same stage be $\pi_t^*(x)$. A simplified mixture of human and AI-assisted outputs is:

$$P^{(t)}(x) = (1 - \alpha) P_{\text{human}}^{(t)}(x) + \alpha \pi_t^*(x)$$

where $\alpha \in [0, 1]$ represents the degree to which AI-assisted outputs influence the resulting distribution.

This mixture is only a conceptual starting point. It does not capture the full dynamics of human adaptation, social evaluation, or institutional selection.

### Interactive Simulation Suite: Explore the Mechanisms Yourself

Rather than presenting a single predetermined outcome, the following interactive simulations allow readers to examine how different optimization and feedback conditions may affect the availability of epistemic exceptions. Each simulation isolates a particular mechanism and enables readers to explore its behavior under different assumptions and parameter settings:

* **Experiment 1 — Distributional Alignment**: Explore how preference optimization reshapes probability distributions.
* **Experiment 2 — Architectural Compression**: Explore how computational constraints and routing policies affect rare-pattern processing.
* **Experiment 3 — Recursive Human–AI Feedback**: Explore how AI-assisted human outputs may influence subsequent distributions over multiple generations.

<div class="l-page">
  <iframe src="{{ 'assets/html/2027-04-30-preserving-the-tail/tail_collapse_sim.html' | relative_url }}" frameborder="0" scrolling="no" height="670px" width="100%"></iframe>
</div>

> *Methodological Note:* These simulations are designed as exploratory models, not empirical predictions of real-world AI systems or human behavior. Their purpose is to make the proposed mechanisms inspectable and allow readers to examine how different assumptions shape the outcomes.

The more important mechanism is the feedback between AI output and the environment in which people make choices:

1. **Model-level optimization**: Training, architectural, and alignment mechanisms may reduce the availability of certain low-frequency outputs.
2. **Environmental change**: AI-mediated information and evaluation systems influence which ideas become visible, accessible, and rewarded.
3. **Human adaptation**: Individuals adjust their expression, reasoning, and behavior in response to these incentives.
4. **Distributional change**: Human outputs increasingly reflect the patterns that are easiest to produce, communicate, and validate within the environment.
5. **Data feedback**: These outputs may enter future datasets, evaluation processes, and model-training pipelines.

This process can repeat itself, though this is not a deterministic prediction. People's capacity to adapt varies, AI use differs by context, and the impact of model outputs depends on institutional arrangements, individual agency, and alternative sources of information. Moreover, AI does not always narrow cognitive diversity.It can also help people access unfamiliar knowledge, express ideas that were previously hard to articulate, challenge established authority, and see perspectives beyond their immediate environment. The same technology can both open up and close off epistemological possibilities.

The real risk arises when a system's core incentives persistently favor convergence over exploration. Once that happens, a feedback loop can form. Low-frequency cognitive paths become less visible, and less rewarded, so the likelihood of their being explored keeps shrinking. AI systems may then become an ever-solidifying environment in which both machine and human outputs gravitate increasingly toward patterns that are already well represented and easily rewarded.

---

## 6. Why Epistemic Exceptions Matter

From a narrow perspective, reducing output diversity does make everyday tasks more consistent. Yet from a cognitive and social perspective, low-frequency patterns serve several important functions.

### 6.1 Catalysts of Discovery

Scientific progress often begins with noticing phenomena that existing theories cannot explain <d-cite key="kuhn1962structure"></d-cite>. Exceptions do not necessarily lead to breakthroughs, many of them are simply measurement errors or noise. Still, the ability to discover, investigate, and preserve potentially meaningful exceptions is crucial to scientific discovery. Measured by the standards of the current distribution, the value of cognitive exceptions is easily underestimated.

### 6.2 Systemic Resilience

Complex adaptive systems rely on variation to cope with changing environments <d-cite key="taleb2012antifragile"></d-cite>. A system optimized too narrowly around familiar patterns may perform well under known conditions but struggle when facing unfamiliar ones. The same applies to collective knowledge and decision-making. If most people in a society rely on similar information sources, reasoning styles, and evaluation standards, they become more vulnerable to shared blind spots. At this point, maintaining cognitive diversity is about preserving more possibilities for responding to uncertainty and change.

### 6.3 Human Agency

Human agency includes the ability to question prevailing expectations, reject ready-made answers, and pursue paths that do not yield immediate rewards. The concept of *epieikeia* (fairness, or correcting general rules in special cases) in legal and ethical reasoning illustrates this point:<d-footnote><em>Epieikeia</em> was first articulated in Aristotle's <em>Nicomachean Ethics</em> (Book V, Chapter 10). It recognizes that general rules inevitably fail to foresee every specific particularity, and therefore require contextual judgment rather than mechanical application.</d-footnote> general rules are useful precisely because they simplify complex situations, yet judgment requires us to recognize when a specific situation calls for departing from the rule. Likewise, cognitive agency is the ability not only to choose from existing options, but also to propose alternatives that existing systems cannot anticipate. As people increasingly delegate execution, ideation, and evaluation to AI systems, preserving this capacity becomes especially important.

---

## 7. Toward Exception-Preserving AI Systems

Good average performance and preserving meaningful differences are not always the same goal. Preserving the ability to recognize anomalies does not require giving up probabilistic learning, efficient architectures, or preference alignment. Here are several design directions.

### 7.1 Pluralistic and Distributional Alignment

Preference optimization should not assume that a single score can represent the full value of every response <d-cite key="sorensen2024roadmap,siththaranjan2024distributional"></d-cite>. Multi-objective and diversified approaches can better accommodate differences. When evaluating, we should distinguish between harmful or unfounded biases and unconventional approaches that offer useful alternatives. 

### 7.2 Tail-Aware Learning and Evaluation

Aggregate metrics easily mask weaknesses on low-frequency inputs. Evaluation should therefore also examine performance on rare, ambiguous, and distribution-shifted cases, distinguishing coherent, context-grounded exceptions from ungrounded noise. This can be done by:

* Using carefully curated rare-pattern datasets for backtesting and fidelity.
* Maintaining robustness to unusual but valid input structures.
* Preserving uncertainty when evidence is insufficient.
* Maintaining diversity in valid reasoning paths and solutions.
* Judging whether coherent anomalies warrant further investigation rather than automatic penalization.

These measures need careful design. Forcing diversity without regard for accuracy and relevance only produces noise. The goal is calibrated preservation, not indiscriminate variation.

### 7.3 Adaptive Specialization in Sparse Architectures

Computational efficiency should be balanced with preserving useful specialization through more flexible routing strategies, adaptive capacity allocation, and empirical checks on whether experts are fully utilized on rare input categories. The key is not to systematically deprive rare but meaningful patterns of computational resources.

### 7.4 Human-Centered Interaction and Epistemic Agency

How AI is interfaced and how its workflows are designed affects whether users are willing to explore alternatives or just take the easiest answer available. Design directions could include:

* Offering meaningful alternative interpretations alongside a single optimal solution.
* Making uncertainty and disagreement clearly visible when appropriate.
* Encouraging exploratory interaction rather than always pushing for fast completion.
* Letting users review, question, and revise the assumptions AI makes.
* Checking whether AI is helping users open up their thinking or merely making old patterns easier to repeat.

---

## 8. Conclusion: Intelligence Beyond the Statistical Mean

This is an accumulated process. AI could change people's sense of what is worth by making certain ideas harder to see while giving familiar patterns greater frequency and authority. By making feedback faster, broader in scale, and more deeply embedded in everyday, AI may accelerate humans' adaptation to the reward structures around them. People might gradually gravitate toward patterns that are easier to express, evaluate, and reward even at the cost of giving up less conventional paths. If these adjusted outputs then feed back into future models and social systems, they could create a narrowing loop.

Preserving epistemic exceptions is ultimately about preserving the possibility of departure. Realizing the most rewarded answer is not always the most valuable one. Intelligence should be measured not only by how well a system captures the norm, but also by whether it preserves the possibility of discovering what lies beyond it.
