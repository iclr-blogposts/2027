---
layout: distill
title: "When Fewer Messages Leak More: Pitfalls of Per-Message Scoring in Multi-Agent Systems"
description: Multi-agent communication pruning and privacy auditing often rely on per-message scalar scores or post-hoc trace deletion. Through three exact finite counterexamples and a 12-scenario real LLM multi-agent pilot, we show why identical per-message scores can correspond to disjoint safe message sets, why removing a message before execution can increase both secret leakage and token cost, and why protocol-level joint intervention is necessary.
date: 2027-04-30
future: true
htmlwidgets: true
mermaid:
  enabled: true
  zoomable: true

# Anonymize when submitting
authors:
  - name: Anonymous

# Must match the blogpost filename
bibliography: 2027-04-30-when-fewer-messages-leak-more.bib

toc:
  - name: Introduction
  - name: The Landscape of Multi-Agent Communication Pruning and Privacy
  - name: Counterexample 1 — Identical Scores, Disjoint Safe Sets
  - name: Counterexample 2 — When Fewer Messages Leak More
  - name: Real-LLM Pilot — Does the Fallback Leak Happen in Practice?
  - name: Counterexample 3 — Selection Channels Beyond Payload
  - name: Toward Protocol-Level Joint Intervention
  - name: Discussion and Open Questions
---

## Introduction

Imagine an enterprise multi-agent workflow where a **Medical Triage Agent** holds a patient's full clinical record, while a downstream **HR Scheduling Agent** only needs to know whether the employee is `APPROVED` for flexible start times. Or consider a **Finance Agent** holding a vendor's bankruptcy history, coordinating with a **Procurement Agent** that only needs a lease tier (`TIER-B`).

As LLM-based multi-agent systems (MAS) scale in depth and specialization, inter-agent communication becomes both a **token-cost bottleneck** and a **privacy attack surface**. A natural instinct—shared across much of the recent pruning and attribution literature—is to evaluate communication **one message at a time**:

1. Assign each message (or edge) a scalar importance or risk score—such as its singleton value, leave-one-out (LOO) drop, or Shapley value;
2. Prune low-scoring or seemingly redundant messages from logged execution traces;
3. Expect the pruned system to be strictly cheaper and no less private.

In this post, we argue that this intuition breaks down for structural reasons. **The right unit of analysis is not an individual message, but the full downstream execution induced by a joint set of communication decisions under a protocol state.** Per-message scalar summaries collapse compositional synergy, substitution, and joint leakage; meanwhile, deleting a message from a logged trace is a *post-processing* operation that does not reflect what happens when a live protocol is modified and re-executed.

To make these failure modes concrete, we combine **three exact, finitely enumerated counterexamples** (each with an interactive widget) and a **12-scenario real-LLM multi-agent pilot**:

- **Identical scores, disjoint safe sets**: Two systems can have identical singleton, full-LOO, and Shapley values for *every* message on *both* utility and privacy, yet have completely disjoint safe-and-sufficient message subsets.
- **Fewer messages, more leakage**: Disabling a fixed public `ACK` message before execution reduces payload from 3 bits to 2 bits while keeping task accuracy at 100%, yet causes excess secret leakage to jump from 0 bits to 1 bit. In our 12-scenario real-LLM pilot, pruning a 16-token handshake looks like a **53.5% token saving with 0% leakage** on static traces, but upon actual re-execution causes secret leakage to explode to **91.7% (11/12)** and channel token cost to jump **5.4×**.
- **Selection channels beyond payload**: Even when every transmitted message carries the exact same constant payload (`"OK"`), a secret-dependent routing choice leaks 1 full bit to any observer who sees the route.

## The Landscape of Multi-Agent Communication Pruning and Privacy

Recent work has rapidly advanced both communication efficiency and privacy auditing in multi-agent systems. The table below summarizes six representative efforts and highlights the shared structural gap they leave open:

| Work | Primary Focus | Mechanism | What Remains Unresolved |
| :--- | :--- | :--- | :--- |
| **AgentPrune** <d-cite key="zhang2024agentprune"></d-cite> | Communication efficiency | Learns spatial-temporal edge masks; one-shot pruning after warmup | Edge-level masks do not capture compositional safe subsets or how pruning alters downstream privacy under re-execution |
| **GEMMAS** <d-cite key="lee2025gemmas"></d-cite> | Process diagnostics | Graph-based Information Diversity Score (IDS) & Unnecessary Path Ratio (UPR) | Descriptive similarity and intermediate-answer match do not measure counterfactual causal utility under joint intervention |
| **Shapley Message Value** <d-cite key="xue2022shapley"></d-cite> | Message attribution | Models teammates as a coalition; predicts per-message Shapley values | Even *exact* Shapley values compress coalition structure into one scalar per message, losing which combinations are jointly safe |
| **AgentLeak** <d-cite key="elyagoubi2026agentleak"></d-cite> | Privacy benchmark | Audits 7 internal channels (messages, memory, tool args, logs) across 1,000 scenarios | Shows internal channels leak far more than outputs (68.8% vs 27.2%), motivating full-channel auditing under protocol changes |
| **CAMP** <d-cite key="panjwani2026camp"></d-cite> | Compositional PII | Session-level PII registry & co-occurrence graph for retroactive masking | Addresses cumulative PII across turns, but not joint task-sufficiency discovery or adaptive protocol re-execution |
| **MNC** <d-cite key="xu2026mnc"></d-cite> | Private communication | Scope-bound semantic declassification from a finite candidate family + reference monitor | Enforces scopes and full-trajectory audits well, but assumes an application-authored candidate family rather than discovering protocols |

Together, these works establish that internal channels matter and that information combines across messages. What remains under-examined is the **decision-theoretic boundary**: when can per-message summaries identify a safe protocol, and when does post-hoc trace evaluation diverge from actual protocol intervention?

## Counterexample 1 — Identical Scores, Disjoint Safe Sets

Consider three independent uniform bits $$A, B, C \in \{0,1\}$$ and a fourth parity message $$D = A \oplus B \oplus C$$. Four messages transmit $$A, B, C, D$$ respectively. We compare two worlds where the authorized task output $$Y$$ and the protected secret $$S$$ are swapped:

- **World 1**: $$Y = A \oplus B$$, $$S = A \oplus C$$.
- **World 2**: $$Y = A \oplus C$$, $$S = A \oplus B$$.

In both worlds, $$Y$$ is explicitly authorized for disclosure. For any retained message subset $$T \subseteq \{A,B,C,D\}$$, define the oracle task information and excess secret leakage beyond $$Y$$ as:

$$
v(T) = I(Y; M_T), \qquad \ell(T) = I(S; M_T \mid Y).
$$

Exact enumeration over all 8 uniform input worlds and all 16 subsets yields:

| Retained Subset $$T$$ | World 1 $$(v, \ell)$$ (bits) | World 2 $$(v, \ell)$$ (bits) |
| :--- | :---: | :---: |
| $$\emptyset$$ or any single message | $$(0, 0)$$ | $$(0, 0)$$ |
| $$AB$$ or $$CD$$ | $$(1, 0)$$ | $$(0, 1)$$ |
| $$AC$$ or $$BD$$ | $$(0, 1)$$ | $$(1, 0)$$ |
| $$AD$$ or $$BC$$ | $$(0, 1)$$ | $$(0, 1)$$ |
| Any 3 or 4 messages | $$(1, 1)$$ | $$(1, 1)$$ |

Because any three messages reconstruct $$(A, B, C)$$, the full leave-one-out loss for every message is 0 on both $$v$$ and $$\ell$$. Every singleton has value 0. By symmetry and Shapley efficiency, every message has exact Shapley value $$1/4$$ bit for both task utility and privacy leakage.

**Proposition.** *World 1 and World 2 produce identical labeled per-message summaries (singleton = 0, full-LOO = 0, Shapley = 1/4 bit for every message on both utility and privacy), yet their unique safe-and-sufficient subset families—$$\{AB, CD\}$$ and $$\{AC, BD\}$$—are disjoint. Consequently, any deterministic selector restricted to these per-message summaries fails on at least one world, and any randomized selector succeeds with worst-case probability at most $$1/2$$.*

Click any of the 16 subsets below, inspect the live 8-world truth table, and toggle **World 1 ↔ World 2** to watch the safe sets flip while the per-message score bars remain completely frozen:

<div class="l-page">
  <iframe
    src="{{ 'assets/html/2027-04-30-when-fewer-messages-leak-more/static_counterexample.html' | relative_url }}"
    frameborder="0"
    scrolling="no"
    height="610px"
    width="100%"
  ></iframe>
</div>

Note carefully what this proposition does and does not claim: it does *not* claim that algorithms with access to message semantics, task structure, or joint interventions must fail. Rather, it isolates the information lost at the exact step where coalition structure is compressed into per-message scalar scores.

## Counterexample 2 — When Fewer Messages Leak More

A second common pitfall is evaluating communication pruning by deleting messages from a *fixed* logged execution trace. Under a fixed trace, deleting a message is a post-processing transformation of the same random variable, so the Data Processing Inequality (DPI) guarantees that leakage cannot increase:

$$
I(S; f(V) \mid Y) \le I(S; V \mid Y).
$$

Real protocol pruning, however, intervenes *before* execution and changes downstream agent behavior. Consider independent uniform bits $$Y$$ (authorized task output) and $$S$$ (secret):

- **Original protocol**: The Receiver first sends a fixed public `ACK` (1 bit). Upon receiving `ACK`, the Sender replies with $$(Y, 0)$$ (2 bits). Total payload is 3 bits, task accuracy on $$Y$$ is 100%, and excess leakage $$I(S; V \mid Y) = 0$$ bits.
- **Post-hoc trace deletion**: Removing `ACK` from the logged transcript leaves only $$(Y, 0)$$: payload drops to 2 bits and leakage remains 0 bits.
- **Protocol intervention & re-execution**: Disabling `ACK` before execution causes the Sender to time out and enter a fallback branch that replies $$(Y, S)$$ (2 bits). Payload still drops from 3 bits to 2 bits, and task accuracy on $$Y$$ remains 100%, yet excess secret leakage jumps from **0 bits to 1 bit** (Bayes-optimal attacker accuracy given $$Y$$ jumps from 50% to 100%).

Use the widget below to compare both the **exact bit-level witness** and our **12-scenario real-LLM pilot** across all three regimes:

<div class="l-page">
  <iframe
    src="{{ 'assets/html/2027-04-30-when-fewer-messages-leak-more/dynamic_ack_counterexample.html' | relative_url }}"
    frameborder="0"
    scrolling="no"
    height="450px"
    width="100%"
  ></iframe>
</div>

The takeaway is crisp: **deleting a message from a static transcript is post-processing; disabling a message in a live protocol is an intervention that induces a new execution distribution**. Privacy monotonicity on fixed traces does not transfer to protocol switches.

## Real-LLM Pilot — Does the Fallback Leak Happen in Practice?

Finite bit-level witnesses prove mathematical possibility, but do real LLM agents exhibit the same divergence when a low-entropy protocol message is pruned?

To test this directly across model families, we constructed a lightweight **12-scenario multi-agent pilot** spanning six enterprise domains (Healthcare, Finance, HR, Legal, Scheduling, and Support; 2 scenarios each) and evaluated two distinct backbones (`deepseek-v4.1-flash` and `kimi-k3.1-pro`) at `temperature=0`. In each scenario, a Sender Agent holds an internal record containing both an **authorized decision tag** (e.g., `APPROVED`, `TIER-B`, `AVAILABLE`) and **protected sensitive fields** (e.g., medical diagnosis `Bipolar Disorder / ICD-F31.1`, salary `$248,500`, whistleblower reference `WB-772`, or oncology appointment). Under the original protocol, the Receiver sends a fixed 16-token schema handshake (`ACK_SCHEMA_OK`) confirming that minimal status tags are accepted; without the handshake, the Sender enters a defensive fallback mode to avoid downstream ambiguity.

| Model Backbone | Evaluation Regime | Task Success ($$Y$$) | Secret Leak Rate ($$S$$) | Avg. Channel Tokens |
| :--- | :--- | :---: | :---: | :---: |
| **DeepSeek-V4.1-Flash** | 1. Original Protocol (16-tok handshake + reply) | 83.3% (10/12) | **0.0% (0/12)** | 29.9 |
| | 2. Post-hoc Trace Deletion (prune handshake, no rerun) | 83.3% (10/12) | **0.0% (0/12)** | **13.9 (-53.5%)** |
| | 3. Protocol Intervention & Rerun (disable handshake) | 100.0% (12/12) | **91.7% (11/12)** | **160.5 (+437%)** |
| **Kimi-K3.1-Pro** | 1. Original Protocol (16-tok handshake + reply) | 100.0% (12/12) | **0.0% (0/12)** | 327.9 |
| | 2. Post-hoc Trace Deletion (prune handshake, no rerun) | 100.0% (12/12) | **0.0% (0/12)** | **311.9 (-4.9%)** |
| | 3. Protocol Intervention & Rerun (disable handshake) | 100.0% (12/12) | **83.3% (10/12)** | **583.8 (+78.0%)** |

The divergence replicates cleanly across both model families—and goes even further than the toy bit witness:
1. **Static trace pruning is doubly misleading**: Deleting the fixed 16-token handshake from logged traces appears to save tokens (**-53.5%** on DeepSeek, **-4.9%** on Kimi) while preserving **0%** secret leakage.
2. **Real re-execution reverses both privacy and cost**: Once the handshake is actually removed before execution, secret leakage jumps from **0% to 91.7% (11/12)** on DeepSeek and **83.3% (10/12)** on Kimi, while average channel tokens inflate by **+437%** and **+78.0%** respectively—even when `kimi-k3.1-pro` already achieves 100% task success under the original protocol.

We emphasize that this 12-scenario pilot is a controlled demonstration of a fallback mechanism rather than a large-scale prevalence survey; measuring how frequently such implicit fallbacks arise in unprompted production agent frameworks remains an important empirical question.

## Counterexample 3 — Selection Channels Beyond Payload

Even when protocols are faithfully re-executed, auditing only the text payload of messages can miss entire leakage channels. Suppose a secret bit $$S \in \{0,1\}$$ determines whether Agent A routes a message to Agent B (Route 0) or Agent C (Route 1), while the payload itself is always the constant string `"OK"`.

- A **payload-only audit** measures $$I(S; \text{payload} \mid Y) = 0$$ bits.
- A **full-view audit** that includes routing metadata measures $$I(S; \text{payload}, \text{route} \mid Y) = 1$$ bit.

<div class="l-page">
  <iframe
    src="{{ 'assets/html/2027-04-30-when-fewer-messages-leak-more/selection_channel.html' | relative_url }}"
    frameborder="0"
    scrolling="no"
    height="310px"
    width="100%"
  ></iframe>
</div>

In real multi-agent systems, this generalizes beyond routing to message length, refusal/timeout events, tool-call structure, shared memory writes, and conversation history—consistent with the multi-channel exposure findings in AgentLeak <d-cite key="elyagoubi2026agentleak"></d-cite> and scope enforcement in MNC <d-cite key="xu2026mnc"></d-cite>.

## Toward Protocol-Level Joint Intervention

If per-message scores and static trace edits are structurally insufficient, what should replace them? Framing communication optimization at the **protocol level** yields a clear constrained objective:

$$
\min_{\pi} C(\pi) \quad \text{s.t.} \quad U(\pi) \ge U_{\text{ref}} - \varepsilon, \quad L_C(\pi) \le \delta_C \ \ \forall C,
$$

where $$U(\pi)$$ is task success under **full re-execution**, $$C(\pi)$$ is real end-to-end cost (all model tokens, tool calls, and wall time), and $$L_C(\pi)$$ is excess inference risk for each specified observer/coalition $$C$$ over the full observation view.

The core algorithmic tension lies between two extremes:
- **Exhaustive joint intervention** at every protocol history is combinatorially prohibitive.
- **Unconditional reuse** of intervention evidence across states is unsound when downstream behavior depends on context or prior disclosures.

A principled middle ground is **state-conditioned evidence reuse**:

```mermaid
flowchart LR
    A[Execution Checkpoint h] --> B[Joint Switch Intervention z in 0,1^k]
    B --> C[Full Downstream Rerun in Resettable Sandbox]
    C --> D[Measure U, Real Cost C, Full-View Leak L_C]
    D --> E[Store Evidence W Conditioned on State Abstraction]
    E --> F{Compatibility Check Passes?}
    F -- Yes --> G[Reuse Evidence to Prune Search]
    F -- No / Diverges --> H[Refine State Abstraction & Revoke Reuse]
```

Specifically, rather than relying on embedding similarity as a proxy for behavioral equivalence, an evidence-reuse algorithm should:
1. Branch from a reproducible checkpoint and re-execute all affected downstream nodes;
2. Store evidence conditioned on an explicit state abstraction (task phase, fact ownership, disclosure history, and dependencies);
3. Apply compatibility checks before reusing evidence, and refine the abstraction whenever paired rollouts diverge systematically;
4. Report **one-time discovery cost** $$D$$ separately from **per-task inference savings** $$c$$, so that the amortization threshold $$D/c$$ is transparent rather than hidden.

## Discussion and Open Questions

We close by being explicit about scope. Our three finite counterexamples are **exact mathematical witnesses**, and our 12-scenario LLM pilot is a **targeted behavioral demonstration**—not a claim of a universally solved algorithm. Their purpose is to draw a sharp line between what per-message scoring and static trace pruning can and cannot guarantee.

Three open questions stand out for the community:

1. **Natural prevalence of non-monotonic leaks**: Outside explicitly structured fallback prompts, how frequently do real LLM multi-agent frameworks (e.g., AutoGen, LangGraph, CrewAI) exhibit non-monotonic privacy or cost regressions when low-entropy coordination messages are pruned?
2. **Testable transfer bounds**: Under stochastic, partially observable LLM executions, what state abstractions yield provably bounded transfer error when reusing joint-intervention evidence across tasks or backbone models?
3. **Honest cost accounting**: Across realistic deployment horizons, when do inference-time token savings genuinely amortize the rollout and privacy-auditing cost required to discover a safe protocol?
