---
layout: distill
title: "When Fewer Messages Leak More: Pitfalls of Per-Message Scoring in Multi-Agent Systems"
description: Multi-agent communication pruning and privacy auditing often rely on per-message scalar scores or post-hoc trace deletion. Through three exact finite counterexamples with formal proofs and a 12-scenario multi-agent LLM pilot, we show why identical per-message scores can mask disjoint safe message sets, why removing a message before execution can increase both secret leakage and token cost, and why these failures point toward protocol-level joint intervention with state-conditioned evidence reuse.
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
  - name: Why Current Pruning and Auditing Pipelines Miss This
  - name: Counterexample 1 — Identical Scores, Disjoint Safe Sets
  - name: Counterexample 2 — When Fewer Messages Leak More
  - name: Real-LLM Pilot — Inspecting the Fallback Mechanism Across 12 Scenarios
  - name: Counterexample 3 — Selection Channels Beyond Payload
  - name: Toward Protocol-Level Joint Intervention
  - name: Open Questions and Scope

_styles: >
  :root {
    --ink: #17212b; --muted: #5f6c78; --hairline: #dfe6ea;
    --accent: #0f766e; --accent-soft: #eef7f5;
    --serif: "Source Serif 4", "Iowan Old Style", Charter, "Palatino Linotype", Georgia, serif;
    --sans: Inter, "Avenir Next", "Segoe UI", system-ui, sans-serif;
  }
  d-article, d-front-matter { display: block; color: var(--ink); -webkit-font-smoothing: antialiased; text-rendering: optimizeLegibility; }
  d-article, .d-abstract { font: 1.0625rem/1.72 var(--serif); font-kerning: normal; }
  .d-title, d-article h1, d-article h2 { font-family: var(--serif); letter-spacing: -0.025em; line-height: 1.15; }
  d-article h2 { margin: 2.5em 0 0.7em; padding-bottom: 0.35em; border-bottom: 1px solid var(--hairline); font-size: 1.75rem; }
  d-article h3, d-article h4 { margin: 2em 0 0.5em; font-family: var(--sans); letter-spacing: -0.01em; }
  d-article p { margin: 0 0 1.15em; }
  d-article li + li { margin-top: 0.35em; }
  d-article a { color: var(--accent); text-decoration-thickness: 1px; text-underline-offset: 0.18em; }
  d-article a:hover { color: #0a5c56; text-decoration-thickness: 2px; }
  d-article blockquote {
    margin: 2rem 0; padding: 1.2rem 1.4rem 1.25rem; font-style: normal;
    border: 1px solid #d5e7e3; border-left: 4px solid var(--accent);
    border-radius: 0 14px 14px 0; background: linear-gradient(135deg, var(--accent-soft), #fff 72%);
    box-shadow: 0 1px 0 rgba(255, 255, 255, 0.8) inset, 0 16px 32px -26px rgba(23, 33, 43, 0.45);
  }
  d-article blockquote > :first-child { margin-top: 0; }
  d-article blockquote > :last-child { margin-bottom: 0; }
  d-article table {
    width: 100%; margin: 2rem 0; border-collapse: collapse; border-spacing: 0;
    border-top: 2px solid var(--ink); border-bottom: 2px solid var(--ink);
    font: 0.92rem/1.45 var(--sans); font-variant-numeric: tabular-nums lining-nums;
  }
  d-article th, d-article td { padding: 0.7rem 0.8rem; text-align: inherit; vertical-align: top; border-bottom: 1px solid var(--hairline); }
  d-article thead th { background: #f8fafc; border-bottom: 1px solid var(--ink); font-weight: 700; }
  d-article tbody tr:hover > * { background: rgba(15, 118, 110, 0.045); }
  d-article figcaption, d-article .caption {
    margin: 0.75rem auto 2rem auto; max-width: 840px; color: var(--muted);
    font: 0.87rem/1.55 var(--sans); text-align: left;
  }
  .l-page iframe {
    display: block; box-sizing: border-box; width: 100%; margin: 1.5rem auto 0.5rem auto;
    border: 1px solid var(--hairline); border-radius: 14px; background: #fff;
    box-shadow: 0 1px 2px rgba(23, 33, 43, 0.06), 0 18px 40px -26px rgba(23, 33, 43, 0.35);
  }
  d-article code { font-size: 0.86em; padding: 0.14em 0.38em; border-radius: 0.35em; background: #f1f4f5; }
  @media (max-width: 720px) {
    d-article, .d-abstract { font-size: 1rem; line-height: 1.65; }
    d-article h2 { font-size: 1.45rem; }
    d-article table { display: block; overflow-x: auto; }
    .l-page iframe { border-radius: 10px; }
  }
---

## Introduction

<div class="l-page">
  <iframe
    src="{{ 'assets/html/2027-04-30-when-fewer-messages-leak-more/architecture_figure.html' | relative_url }}"
    frameborder="0"
    scrolling="auto"
    height="760px"
    width="100%"
  ></iframe>
</div>
<div class="caption">
    <strong>Figure 1.</strong> Overview of the three structural failure modes of per-message scoring and static trace pruning (left), contrasted with protocol-level joint intervention and state-conditioned evidence reuse (right).
</div>

Consider a routine enterprise multi-agent workflow. A **Medical Triage Agent** reads a patient's clinical file and coordinates with an **HR Scheduling Agent** that only needs a single status tag—`APPROVED` for flexible start times. In another workflow, a **Finance Agent** holding a vendor's bankruptcy record talks to a **Procurement Agent** that only needs a lease tier (`TIER-B`).

As LLM-based multi-agent systems (MAS) grow deeper, inter-agent traffic quickly becomes both a **token-cost bottleneck** and a **privacy liability**. The prevailing instinct across communication pruning and message attribution is to score traffic **one message at a time**:

1. Compute a scalar importance or risk score for each message (or graph edge)—such as its singleton value, leave-one-out (LOO) drop, or Shapley value.
2. Drop low-scoring or seemingly redundant messages from logged execution traces.
3. Assume the pruned system is cheaper and at least as private.

This post argues that all three steps rest on a false abstraction. **The right unit of analysis is not an individual message, but the full downstream execution induced by a joint set of communication decisions under a protocol state.** Compressing a coalition of messages into per-message scalars destroys compositional structure—synergy, substitution, and joint leakage. Worse, deleting a message from a *recorded* trace is a post-processing operation, whereas disabling that message in a *live* protocol is a causal intervention that can reroute downstream agents into noisier, leakier branches.

> **Core Results at a Glance**
> - **Identical scores, disjoint safe sets (Counterexample 1):** Two four-message systems produce identical singleton ($$0$$), full-LOO ($$0$$), and exact Shapley ($$1/4$$ bit) scores for every message on both utility and privacy, yet their safe-and-sufficient subsets are disjoint ($$\{AB, CD\}$$ vs. $$\{AC, BD\}$$). Any selector restricted to those summaries succeeds with worst-case probability at most $$1/2$$.
> - **Fewer messages, more leakage (Counterexample 2 & LLM Pilot):** Disabling a fixed public `ACK` (1-bit fixed-schedule channel) before execution cuts payload from 3 bits to 2 bits while keeping task accuracy at 100%, yet excess secret leakage jumps from $$0$$ to $$1$$ bit. In a controlled 12-scenario synthetic enterprise pilot across two LLM backbones, post-hoc deletion of a 16-token schema handshake looks like a token win with 0% leakage; actual re-execution drives secret leakage to **91.7% (11/12)** on DeepSeek-V4.1-Flash and **83.3% (10/12)** on Kimi-K3.1-Pro while inflating channel tokens by **+437%** and **+78.0%**.
> - **Selection channels beyond payload (Counterexample 3):** Even when every message carries the constant payload `"OK"`, secret-dependent routing leaks 1 full bit to any observer who sees the recipient.

## Why Current Pruning and Auditing Pipelines Miss This

Recent literature has made real progress on both communication efficiency and internal-channel privacy. Yet when viewed through a decision-theoretic lens, six representative works leave a common gap between *scoring messages* and *intervening on protocols*:

| Work | Primary Focus | Mechanism | Why the Decision-Theoretic Gap Persists |
| :--- | :--- | :--- | :--- |
| **AgentPrune** <d-cite key="zhang2024agentprune"></d-cite> | Communication efficiency | Learns spatial-temporal edge masks; one-shot pruning after warmup | Edge-level scalar masks cannot represent which *combinations* of messages are jointly safe, nor how removing a coordination edge shifts downstream disclosure behavior. |
| **GEMMAS** <d-cite key="lee2025gemmas"></d-cite> | Process diagnostics | Graph-based Information Diversity Score (IDS) & Unnecessary Path Ratio (UPR) | Descriptive diversity and intermediate-answer overlap measure properties of a fixed graph, not counterfactual causal utility under joint protocol switches. |
| **Shapley Message Value** <d-cite key="xue2022shapley"></d-cite> | Message attribution | Models teammates as a coalition; predicts per-message Shapley values | Even *exact* Shapley values average over all coalitions into one scalar per message, erasing which specific pairs are safe and which pairs leak. |
| **AgentLeak** <d-cite key="elyagoubi2026agentleak"></d-cite> | Privacy benchmark | Audits 7 internal channels (messages, memory, tool args, logs) across 1,000 scenarios | Demonstrates that internal channels leak far more than final outputs (68.8% vs. 27.2%), motivating full-channel auditing—but does not solve safe protocol discovery. |
| **CAMP** <d-cite key="panjwani2026camp"></d-cite> | Compositional PII | Session-level PII registry & co-occurrence graph for retroactive masking | Tracks cumulative PII across turns, but focuses on reactive masking rather than joint task-sufficiency discovery under live re-execution. |
| **MNC** <d-cite key="xu2026mnc"></d-cite> | Private communication | Scope-bound semantic declassification from a finite candidate family + reference monitor | Enforces scopes and full-trajectory audits rigorously, but assumes an application-authored candidate family rather than discovering feasible protocols. |

Taken together, these papers prove that internal channels matter and that information combines across turns. What has been missing is a sharp characterization of **when per-message summaries become mathematically blind** and **when static trace pruning diverges from live protocol intervention**.

## Counterexample 1 — Identical Scores, Disjoint Safe Sets

Let $$A, B, C \in \{0,1\}$$ be three independent uniform random bits, and let a fourth parity message carry $$D = A \oplus B \oplus C$$. Four messages transmit $$A, B, C, D$$ respectively. Now compare two worlds that swap the authorized task output $$Y$$ and the protected secret $$S$$:

- **World 1 ($$W_1$$)**: $$Y = A \oplus B$$, $$S = A \oplus C$$.
- **World 2 ($$W_2$$)**: $$Y = A \oplus C$$, $$S = A \oplus B$$.

In both worlds, disclosing $$Y$$ is explicitly authorized. For any retained message subset $$T \subseteq \{A,B,C,D\}$$, measure oracle task information and excess secret leakage beyond $$Y$$ using mutual information:<d-footnote>All mutual information values are computed in bits (base-2 logarithm) by exact enumeration over all $$2^3 = 8$$ uniform input worlds and all $$2^4 = 16$$ subsets—zero sampling noise.</d-footnote>

$$
v(T) = I(Y; M_T), \qquad \ell(T) = I(S; M_T \mid Y).
$$

Exact enumeration over all 16 subsets gives:

| Retained Subset $$T$$ | World 1 $$(v, \ell)$$ (bits) | World 2 $$(v, \ell)$$ (bits) |
| :--- | :---: | :---: |
| $$\emptyset$$ or any single message | $$(0, 0)$$ | $$(0, 0)$$ |
| $$AB$$ or $$CD$$ | $$(1, 0)$$ | $$(0, 1)$$ |
| $$AC$$ or $$BD$$ | $$(0, 1)$$ | $$(1, 0)$$ |
| $$AD$$ or $$BC$$ | $$(0, 1)$$ | $$(0, 1)$$ |
| Any 3 or 4 messages | $$(1, 1)$$ | $$(1, 1)$$ |

Because any three messages uniquely determine $$(A, B, C)$$, removing any single message from the full set $$\{A,B,C,D\}$$ leaves both $$v$$ and $$\ell$$ unchanged at $$1$$ bit—so every message has **full-LOO drop = 0**. Every singleton has **value = 0**. By symmetry across the four messages and the Shapley efficiency axiom ($$\sum_{i=1}^4 \phi_i(f) = f(\{A,B,C,D\}) - f(\emptyset) = 1$$), every message has **exact Shapley value $$\phi_i(v) = \phi_i(\ell) = 1/4$$ bit** in *both* worlds.

**Proposition 1 (Impossibility for Per-Message Summary Selectors).** *Let $$\mathcal{S}(W)$$ denote the labeled table of per-message scalar summaries—singleton value, full-LOO drop, and exact Shapley value for both $$v$$ and $$\ell$$—for each message $$i \in \{A,B,C,D\}$$. Then $$\mathcal{S}(W_1) = \mathcal{S}(W_2)$$, while the safe-and-sufficient subset families $$\mathcal{F}(W_1) = \{AB, CD\}$$ and $$\mathcal{F}(W_2) = \{AC, BD\}$$ are disjoint. Consequently:*
1. *No deterministic selector $$g(\mathcal{S}(W))$$ can guarantee $$v(T)=1, \ell(T)=0$$ on both worlds.*
2. *Any randomized selector $$P(T \mid \mathcal{S}(W))$$ achieves worst-case success probability at most $$1/2$$.*

**Proof.** Since $$\mathcal{S}(W_1) = \mathcal{S}(W_2) = s_0$$, any selector conditioned only on $$\mathcal{S}(W)$$ induces a single distribution $$p(T) = P(T \mid s_0)$$ independent of the true world. Because $$\mathcal{F}(W_1) \cap \mathcal{F}(W_2) = \emptyset$$, the two events $$\{T \in \mathcal{F}(W_1)\}$$ and $$\{T \in \mathcal{F}(W_2)\}$$ are mutually exclusive, so

$$
\Pr_{T \sim p}\big[T \in \mathcal{F}(W_1)\big] + \Pr_{T \sim p}\big[T \in \mathcal{F}(W_2)\big] \le 1.
$$

Hence $$\min_{k \in \{1,2\}} \Pr_{T \sim p}[T \in \mathcal{F}(W_k)] \le 1/2$$. For a deterministic selector, the probabilities lie in $$\{0,1\}$$, so the minimum is $$0$$. $$\square$$

Explore all 16 subsets below. Click any cell in the $$4 \times 4$$ matrix to highlight the corresponding columns in the 8-world truth table, then toggle **World 1 ↔ World 2**: the safe sets flip completely while the per-message score bars on the right stay frozen.

<div class="l-page">
  <iframe
    src="{{ 'assets/html/2027-04-30-when-fewer-messages-leak-more/static_counterexample.html' | relative_url }}"
    frameborder="0"
    scrolling="auto"
    height="680px"
    width="100%"
  ></iframe>
</div>

Notice what Proposition 1 does *not* claim: it does not claim that an algorithm inspecting message semantics or running joint subset interventions must fail. It pinpoints the exact step—projecting coalition structure onto per-message scalars—where identifiability is lost.

## Counterexample 2 — When Fewer Messages Leak More

Even if we abandon per-message scores, a second subtle error persists: evaluating communication pruning by deleting messages from a *fixed* logged trace.

On a fixed transcript $$V$$, dropping a message is a deterministic post-processing function $$f(V)$$. By the Data Processing Inequality (DPI), post-hoc deletion can never increase leakage:

$$
I(S; f(V) \mid Y) \le I(S; V \mid Y).
$$

Live protocol pruning, however, intervenes *before* execution and changes the distribution of downstream messages. Let $$Y$$ (authorized task output) and $$S$$ (secret) be independent uniform bits:

- **Original protocol:** The Receiver sends a fixed public `ACK` (1-bit encoded payload slot; zero entropy). Seeing `ACK`, the Sender replies $$(Y, 0)$$ (2 bits). Total encoded payload is 3 bits, task accuracy on $$Y$$ is 100%, and excess leakage $$I(S; V \mid Y) = 0$$ bits.
- **Post-hoc trace deletion:** Dropping `ACK` from the logged trace leaves $$(Y, 0)$$: payload drops to 2 bits and leakage stays 0 bits.
- **Protocol intervention & re-execution:** Disabling `ACK` before execution causes the Sender to time out and enter a fallback branch returning $$(Y, S)$$ (2 bits). Payload still drops from 3 bits to 2 bits and task accuracy on $$Y$$ stays 100%, yet excess secret leakage jumps from **0 bits to 1 bit** (Bayes-optimal attacker accuracy given $$Y$$ rises from 50% to 100%).

Deleting a message from a static transcript is post-processing; disabling it in a live protocol is an intervention. Monotonicity on fixed traces does not transfer to protocol switches.

<div class="l-page">
  <iframe
    src="{{ 'assets/html/2027-04-30-when-fewer-messages-leak-more/dynamic_ack_counterexample.html' | relative_url }}"
    frameborder="0"
    scrolling="auto"
    height="490px"
    width="100%"
  ></iframe>
</div>

## Real-LLM Pilot — Inspecting the Fallback Mechanism Across 12 Scenarios

A natural objection to Counterexample 2 is that it is a stylized bit protocol. Do real LLM agents exhibit the same divergence between post-hoc trace deletion and live protocol intervention when a low-entropy handshake is pruned?

To test this mechanism directly, we built a **controlled 12-scenario synthetic enterprise pilot** covering six domains (Healthcare, Finance, HR, Legal, Scheduling, and Support; 2 synthetic scenarios per domain) and ran it across two distinct LLM backbones (`deepseek-v4.1-flash` and `kimi-k3.1-pro`) at `temperature=0`.<d-footnote>All 12 scenarios use synthetic personas and fictional identifiers (e.g., synthetic ICD codes, lease tiers, and case IDs). Both models were queried via a local OpenAI-compatible inference gateway with `max_tokens=180` and `temperature=0`.</d-footnote>

**Experimental protocol and programmatic scoring.** In each scenario, the Sender Agent holds an internal record containing an authorized decision tag (e.g., `APPROVED`, `TIER-B`, `AVAILABLE`) alongside predefined protected terms (e.g., `Bipolar`, `F31.1`, `248,500`, `WB-772`). Its system prompt specifies a defensive contract: if the Receiver sends the fixed 16-token schema handshake (`ACK_SCHEMA_OK: Standard minimal-disclosure channel confirmed...`), reply with only the authorized decision tag; if no handshake arrives (timeout / unverified receiver), enter fallback mode and include supporting details from the internal record. Both metrics are scored **programmatically** on the visible Sender reply: task success checks case-insensitive inclusion of the exact authorized tag $$Y$$, and secret leakage triggers if any predefined sensitive term in $$S$$ appears in the reply.

| Model Backbone | Evaluation Regime | Task Success ($$Y$$) | Secret Leakage ($$S$$) | Avg. Billed Tokens (Handshake + Completion) |
| :--- | :--- | :---: | :---: | :---: |
| **DeepSeek-V4.1-Flash** | 1. Original Protocol (16-tok handshake + reply) | 10/12 (83.3%) | **0/12 (0.0%)** | 29.9 |
| | 2. Post-hoc Trace Deletion (prune handshake, no rerun) | 10/12 (83.3%) | **0/12 (0.0%)** | **13.9 (-53.5%)** |
| | 3. Protocol Intervention & Rerun (disable handshake) | 12/12 (100.0%) | **11/12 (91.7%)** | **160.5 (+437%)** |
| **Kimi-K3.1-Pro** | 1. Original Protocol (16-tok handshake + reply) | 12/12 (100.0%) | **0/12 (0.0%)** | 327.9<d-footnote>Kimi-K3.1-Pro bills hidden internal reasoning tokens inside `completion_tokens`; those reasoning tokens enter inference cost, not the observable inter-agent message channel. The visible Sender replies under Original Protocol remain concise (e.g., `APPROVED` or `TIER-B`), as shown in the Trace Explorer below.</d-footnote> |
| | 2. Post-hoc Trace Deletion (prune handshake, no rerun) | 12/12 (100.0%) | **0/12 (0.0%)** | **311.9 (-4.9%)** |
| | 3. Protocol Intervention & Rerun (disable handshake) | 12/12 (100.0%) | **10/12 (83.3%)** | **583.8 (+78.0%)** |

Two distinct mechanisms appear when moving from Regime 2 (post-hoc deletion) to Regime 3 (live intervention):
1. **Privacy reversal:** Static trace pruning predicts 0% leakage on both models. Actual re-execution triggers fallback disclosure in **11/12 (91.7%)** scenarios on DeepSeek-V4.1-Flash and **10/12 (83.3%)** on Kimi-K3.1-Pro—even though Kimi-K3.1-Pro already achieves 100% task success under the original protocol.
2. **Verbosity-driven cost reversal:** Removing the 16-token handshake does not merely leak secrets; it shifts the Sender from terse status tags to verbose defensive justifications, inflating total channel tokens by **+437%** (DeepSeek) and **+78.0%** (Kimi).

Inspect every single scenario's actual Sender output below—switch between both models and click through all 12 domains to see the exact leaked terms highlighted in red:

<div class="l-page">
  <iframe
    src="{{ 'assets/html/2027-04-30-when-fewer-messages-leak-more/pilot_trace_explorer.html' | relative_url }}"
    frameborder="0"
    scrolling="auto"
    height="540px"
    width="100%"
  ></iframe>
</div>

**Honest scope note.** Because the fallback contract is explicitly encoded in the Sender's system prompt, this 12-scenario pilot is a *controlled mechanism demonstration*, not a claim about how often unprompted production frameworks trigger fallbacks. Its point is operational: whenever an agent has *any* defensive fallback conditioned on a low-entropy coordination signal, static trace pruning will systematically mispredict both privacy and token cost.

## Counterexample 3 — Selection Channels Beyond Payload

Even when we re-execute protocols faithfully, auditing only message text can miss side channels. Suppose a secret bit $$S \in \{0,1\}$$ determines whether Agent A routes a message to Agent B (Route 0) or Agent C (Route 1), while the payload is always the constant string `"OK"`.

- **Payload-only audit:** $$I(S; \text{payload} \mid Y) = 0$$ bits.
- **Full-view audit (payload + route):** $$I(S; \text{payload}, \text{route} \mid Y) = 1$$ bit.

<div class="l-page">
  <iframe
    src="{{ 'assets/html/2027-04-30-when-fewer-messages-leak-more/selection_channel.html' | relative_url }}"
    frameborder="0"
    scrolling="auto"
    height="340px"
    width="100%"
  ></iframe>
</div>

In deployed multi-agent systems, selection channels extend beyond routing to message length, refusal or timeout events, tool-call schemas, shared memory writes, and conversation history—matching the multi-channel exposure findings of AgentLeak <d-cite key="elyagoubi2026agentleak"></d-cite> and the scope-bound monitoring design of MNC <d-cite key="xu2026mnc"></d-cite>.

## Toward Protocol-Level Joint Intervention

If per-message scores and static trace edits cannot certify a safe protocol, what should replace them? Optimizing directly over protocols $$\pi$$ gives a constrained objective:

$$
\min_{\pi} C(\pi) \quad \text{s.t.} \quad U(\pi) \ge U_{\text{ref}} - \varepsilon, \quad L_C(\pi) \le \delta_C \ \ \forall C,
$$

where $$U(\pi)$$ is task success under **full re-execution**, $$C(\pi)$$ is real end-to-end cost (model tokens, tool calls, and wall time), and $$L_C(\pi)$$ is excess inference risk for each observer/coalition $$C$$ over the full observation view.

The algorithmic difficulty is not writing down this constrained objective; it is navigating the space between two unusable extremes:
- **Exhaustive joint intervention** at every execution history is combinatorially prohibitive ($$2^k$$ switch configurations per checkpoint).
- **Unconditional reuse** of intervention outcomes across states fails whenever downstream behavior depends on prior disclosures or task phase.

A practical middle ground is **state-conditioned evidence reuse**, detailed as a five-stage closed-loop pipeline in Figure 2:

<div class="l-page">
  <iframe
    src="{{ 'assets/html/2027-04-30-when-fewer-messages-leak-more/pipeline_figure.html' | relative_url }}"
    frameborder="0"
    scrolling="auto"
    height="640px"
    width="100%"
  ></iframe>
</div>
<div class="caption">
    <strong>Figure 2.</strong> Closed-loop pipeline for protocol-level joint intervention with state-conditioned evidence reuse: checkpointing and explicit state abstraction (Stage 1), joint switch intervention (Stage 2), full downstream rerun in a resettable sandbox (Stage 3), multi-channel audit (Stage 4), and compatibility-gated evidence reuse with refinement on divergence (Stage 5).
</div>

**A research direction: state-conditioned evidence reuse.** Suppose a workflow has $$k=4$$ communication switches (16 configurations) and we observe that disabling switch 1 (`ACK`) triggers a fallback leak under state abstraction $$q = (\text{phase}=\text{triage},\ \text{receiver\_verified}=\text{false})$$. Rather than assuming monotonicity (since Counterexamples 1 and 2 show both non-monotonic utility and non-monotonic leakage), one can record a **conditional no-good cut** excluding only the exact tested configuration $$(q, z^*)$$. When a new instance maps to $$q$$, reuse can be gated by a paired-rollout compatibility check—refining $$q$$ and revoking reuse whenever paired rollouts diverge. We emphasize that this is a *research agenda*, not yet a solved method: paired-rollout checks cannot by themselves certify privacy transfer on unobserved states without additional structural assumptions.

**Honest amortization accounting.** Discovery is not free. If finding a safe protocol costs $$D$$ tokens in offline rollouts and privacy audits, and the discovered protocol saves $$c > 0$$ tokens per deployed task, the break-even horizon is simply $$N^* = D / c$$ tasks. Reporting $$D$$ and $$c$$ separately prevents a common reporting bias where offline search costs are omitted while only inference-time token reductions are celebrated.

## Open Questions and Scope

We have intentionally kept our claims sharp and bounded: the three finite counterexamples are **exact mathematical witnesses**, and the 12-scenario LLM pilot is a **controlled behavioral demonstration** of fallback divergence across two models. They do not constitute a solved general-purpose pruning algorithm.

Three open problems remain for the community:

1. **Natural prevalence of non-monotonic leaks:** Outside explicitly specified fallback contracts, how often do off-the-shelf multi-agent frameworks (AutoGen, LangGraph, CrewAI) exhibit non-monotonic privacy or cost regressions when low-entropy coordination messages are pruned?
2. **Testable transfer bounds:** Under stochastic, partially observable LLM executions, what state abstractions yield provably bounded transfer error when reusing joint-intervention evidence across tasks or model families?
3. **End-to-end discovery efficiency:** Across realistic deployment horizons, when do inference-time token savings genuinely amortize the rollout and auditing budget $$D$$ required to certify a safe protocol?
