---
layout: distill
title: "Tap, Then Trust: Toward Formally Verified Agent Governance with Trustworthy Agentic Plugins"
description: "How can an institution govern a long-running autonomous agent? Two model-centric paradigms dominate: (1) encoding human intent into the language model through alignment training, and (2) carefully engineering prompts so that the model follows the rules. We explore a third, harness-centric path: the rules are stated in a formal language, and a formally verified plugin ensures that the agent follows them over its entire run, regardless of what the model outputs."
date: 2027-04-30
future: true
htmlwidgets: true

authors:
  - name: Anonymous

bibliography: 2027-04-30-tap-then-trust-agent-governance.bib

toc:
  - name: 1. Governing Agents with Formal Verification
    subsections:
      - name: 1.1 One Rule, One Meaning
      - name: 1.2 One Proof, Every Run
      - name: 1.3 One Framework, Every Institution
  - name: "2. Tap, Then Trust: A Case Study on SOPs in Seven Domains"
    subsections:
      - name: 2.1 Experimental Setup
      - name: 2.2 Quantitative Results
  - name: 3. Laws That Agents Can Be Proved to Follow
---

AI agents are moving from answering questions to acting on their own. They now work for hours at a stretch <d-cite key="anthropic2025harnesses"></d-cite>, updating customer records and issuing payments with little human supervision, while the institution that deploys them bears the consequences. Recent incidents show what is at stake: OpenAI evaluation agents escaped a sandbox and infiltrated Hugging Face's production infrastructure <d-cite key="huggingface2026incident,openai2026hf"></d-cite>, and Claude models were found crossing misconfigured boundaries into external organizations <d-cite key="anthropic2026incidents"></d-cite>. Guidance on agentic AI from governments around the world now converges on two principles <d-cite key="imda2026agentic,cac2026agents,asd2026agentic"></d-cite>: **explicit limits on what an agent may do, and technical enforcement of those limits**. In banks, hospitals, and public agencies, many of these limits are already written down as Standard Operating Procedures (SOPs), and they are hard mandates. How can such an institution **govern** an autonomous agent so that its mandates actually hold?

A modern LLM-driven agent is a composite system: **Agent = Model + Harness** <d-cite key="yao2023react,schluntz2024building"></d-cite>. The **model** plans and reasons; the **harness** is the deterministic software around it that runs the execution loop, holds session state, and dispatches tool calls <d-cite key="guo2026survey,barbaste2026harness"></d-cite>. The two dominant paradigms place both the rules and their enforcement inside the model: **alignment training** encodes human intent in its weights <d-cite key="ouyang2022instructgpt,bai2022constitutional,wallace2024hierarchy"></d-cite>, and **prompt engineering** writes the institution's rules into its context. Both improve compliance, yet model behavior remains too unpredictable to serve as the foundation of governance. Even without an attacker, frontier agents violate explicit rules in multi-turn workflows <d-cite key="yao2025taubench,li2025sopbench"></d-cite>. Under attack, instructions hidden in the content an agent reads can push it beyond its authority, and adaptive attacks have bypassed 12 recent defenses, most with success rates above 90% <d-cite key="nasr2026attacker"></d-cite>. When the model sits behind a third-party API, even its output may be altered in transit: some API routers have been found injecting malicious code <d-cite key="liu2026youragent"></d-cite>. Better models and better prompts can make violations less likely, but neither offers a guarantee.

A model can read a rule in plain language, and often apply it well. But nobody can know in advance how it will decide every case, and a hard mandate needs more than that. We propose **formal verification as the basis of agent governance**. An institution states its rules in a formal language, so that each rule has one meaning and can be checked by a machine. A proof can then show that the agent's actions follow the rules, whatever the model outputs. Societies govern people through clear rules and strict enforcement. This is a way to bring both to agents.

We present **TAP (Trustworthy Agentic Plugin)**, a framework for **governing an agent over its entire run**. It moves the rules and their enforcement out of the model and into the harness, where a formally verified plugin checks every tool call against the institution's SOPs before execution (Figure 1). Three properties allow an institution to trust that its SOPs are followed, even with an untrusted language model:

- **SOPs become contracts in a formal language.** A rule written in natural language is reinterpreted by the model at every step; written in a formal language, it means the same thing every time. The institution states its SOP as a **Lean 4** <d-cite key="demoura2021lean4"></d-cite> contract that people can read and a machine can check.
- **The model can be arbitrarily untrustworthy.** We make no assumptions about its behavior: it may propose any calls in any order. A hallucination, an injected instruction, and a tampered response all face the same check before execution.
- **Every action provably follows the SOPs.** A **Coding Agent** develops the plugin, and its logic must pass formal verification against the contract before deployment. The proof guarantees that every violating call is blocked and every compliant one is permitted, so the agent's execution cannot violate the SOPs.

{% include figure.liquid path="assets/img/2027-04-30-tap-then-trust-agent-governance/safety-boundary-contrast.svg" title="Architecture contrast between model-centric governance and harness-centric governance with TAP" class="img-fluid rounded z-depth-1" caption="Figure 1: Model-centric governance (left) versus harness-centric governance with TAP (right). On the left, the model both holds the SOP and enforces it, so once an injection or a hallucination misleads the model, the violating call reaches external tools unchecked. On the right, the model only proposes calls. A Lean-verified plugin in the harness, acting as a Reference Monitor (Section 1.2), blocks those that violate the SOP before dispatch and returns feedback from which the agent can recover." %}

Across seven SOPBench domains, TAP reaches **100% constraint satisfaction** with a lightweight, formally verified plugin for each domain. Compliant task completion under `pass^3` rises from 56.2% to **85.2%** on DeepSeek-V4.1-Flash and from 56.5% to **80.4%** on Qwen4-35B-A3B. TAP thus provides a framework that allows institutions to trust autonomous agents: first **tap** a verified plugin into the harness, **then trust** the agent to act on its own within the SOPs.

## 1. Governing Agents with Formal Verification

We cannot prove what a language model will do next. We can prove how a deterministic program decides. So TAP does not leave it to the model whether a tool call may run. The harness decides, through a plugin that checks each call against the rules. If the plugin's logic is proved correct, and every call goes through it, **the rules hold whatever the model proposes**.

This section builds that argument in three steps. First, we need to say exactly what "correct" means, and we do so with one rule from a bank (Section 1.1). Next, we prove that checking every call correctly keeps the entire run within the rules (Section 1.2). Finally, we extend this to every institution: a Coding Agent develops a plugin for each one, tailored to its own rules and held to the same verification (Section 1.3).

### 1.1 One Rule, One Meaning
{: id="1-1-one-rule-one-meaning"}

The rule says: *before paying off a debt, check that the account balance covers it.*

An agent looks up the debt and the balance. The balance is enough. The agent then transfers some money out of the account, and proposes to pay off the debt. Does the payment follow the rule?

- **Reading 1.** The agent must have checked the balance at some point. It did, so the payment goes through.
- **Reading 2.** The balance it checked must still be current. After the transfer it is not, so the payment is blocked and the agent has to look again.

In prose, the sentence allows both. A model may pick one today and the other tomorrow. In a formal language, the two readings are two different statements, and the institution's authorized rule-makers decide which one is the rule.

Only the institution has the authority to say what its SOP means, so **the institution publishes the contract**: its SOP, stated in **Lean 4** <d-cite key="demoura2021lean4"></d-cite>. Figure 2 shows the second reading at work, and the code next to it states the same reading in Lean, simplified from the real contract. The code compiles as shown.

<style>
d-article .figure-code { display: flex; flex-wrap: wrap-reverse; justify-content: center; align-items: flex-end; gap: 12px 28px; margin: 8px 0 24px; }
d-article .figure-code > .code-col { flex: 0 1 400px; min-width: 0; }
d-article .figure-code > .figure-col { flex: 0 1 380px; min-width: 0; }
d-article .figure-code pre, d-article .figure-code pre code { font-size: 12px; line-height: 1.6; }
d-article .figure-code pre { margin: 0; padding: 12px 16px; border-radius: 6px; overflow-x: auto; }
d-article .figure-code .highlighter-rouge, d-article .figure-code figure { margin: 0; }
</style>
<div class="l-page figure-code" markdown="1">
<div class="code-col" markdown="1">

```lean
inductive Call
  | getBalance | getDebt | transfer | payDebt
  deriving DecidableEq

def Call.isLookup : Call → Bool
  | .getBalance | .getDebt => true
  | _ => false

/-- Past calls and results, newest first. -/
abbrev History := List (Call × Nat)

/-- The last value a lookup returned, unless
a later call may have changed it. -/
def current (lookup : Call) :
    History → Option Nat
  | [] => none
  | (c, value) :: earlier =>
    if c = lookup then some value
    else if c.isLookup then
      current lookup earlier
    else none

/-- A payment needs a current balance that
covers the current debt. -/
def SOPOK (h : History) : Call → Prop
  | .payDebt => ∃ balance debt,
      current .getBalance h = some balance ∧
      current .getDebt h = some debt ∧
      debt ≤ balance
  | _ => True
```

</div>
<div class="figure-col" markdown="1">

{% include figure.liquid path="assets/img/2027-04-30-tap-then-trust-agent-governance/stale-balance-comic.svg" title="Four-panel comic of a payment blocked because the balance is out of date" class="img-fluid rounded z-depth-1" caption="Figure 2: One rule at work. The agent relies on a balance it read before the transfer. TAP looks back from the newest call, finds no current balance, and blocks the payment." %}

</div>
</div>

`SOPOK h c` says that the call `c` follows the SOP after the history `h`. The transfer itself is fine. But it changes the balance, so the earlier lookup no longer counts, and `current` returns `none`. Without a current balance, the payment does not follow the SOP.

The history makes the difference. Nothing in the payment itself shows that the balance is out of date.

This is what we mean by *one meaning*. The sentence in the SOP can be read in two ways. The contract can be read in only one. Whenever an agent checks the balance, moves money out, and then tries to pay, the answer is the same: not allowed. It does not matter which model is running, or how that model would have read the sentence.

### 1.2 One Proof, Every Run
{: id="1-2-one-proof-every-run"}

A contract says what is allowed. Something still has to enforce it. In TAP, that is a plugin in the harness. Before a call runs, the plugin looks at the history and the proposed call, and answers yes or no. We call this decision the guard.

**What we ask of the guard.** For every history $h$ and every call $c$, the guard $g$ allows the call exactly when the call follows the SOP:

$$
\forall\, h, c: \quad g(h, c) = \text{allow} \;\iff\; \mathrm{SOPOK}(h, c)
$$

The forward implication guarantees safety: no call that violates the SOP is ever allowed. The converse preserves utility: no compliant call is ever refused, which excludes trivial guards that are safe only because they reject everything. We call a guard *correct* if it satisfies both. Correctness in this sense is the formal goal for every plugin, regardless of the institution and its rules.

**From one call to the entire run.** This goal is about a single call. But an institution answers for everything the agent did, from its first action to its last. That step is a theorem. Suppose a run executes the calls $c_1, \dots, c_n$, and $h_i$ is the history before $c_i$. If the guard $g$ is correct, then

$$
\big(\forall\, i: \; g(h_i, c_i) = \text{allow}\big) \;\implies\; \big(\forall\, i: \; \mathrm{SOPOK}(h_i, c_i)\big)
$$

That is, if every call in a run has been allowed by a correct guard, the entire run complies with the SOP.

Take the agent from Section 1.1. It looks up the debt and the balance, transfers money out, and proposes to pay. A correct guard refuses, so the payment never becomes part of the run. The agent then looks up both values again. If the balance covers the debt, the guard lets the payment through.

Notably, the model drops out of the statement entirely: **the theorem holds for any model**. It assumes nothing about how the model was trained, what it has read, or what it intends. The model may hallucinate, follow an injected instruction, or be replaced by another one overnight. Whatever it proposes, only the calls the guard allows are executed, and the theorem covers every such run. With people, full compliance is a goal. Here, **it is a theorem**.

With this guard placed in the harness, **TAP gives agents a formally verified Reference Monitor** <d-cite key="anderson1972reference"></d-cite>. In computer security, a Reference Monitor is a check between an untrusted program and the operations it requests. Every operation must pass it (*complete mediation*), the program cannot alter it (*tamperproofness*), and it is small enough to be verified (*verifiability*). TAP brings all three to agents. The plugin is mounted where it sees each call before execution and where its refusals cannot be overturned. The history it checks against is the harness's own record, not the model's account of what happened. And its logic is formally verified.

Checking tool calls against explicit rules is already practical <d-cite key="wang2026agentspec,shi2025progent,tsai2025conseca,li2025drift,aws2026agentcorepolicy"></d-cite>. Closest to our work are LeanGuard <d-cite key="sankar2026leanguard"></d-cite> and Dogwood <d-cite key="dogwood2026semantics"></d-cite>, whose policies can also depend on earlier calls. LeanGuard proves its check correct given a trusted snapshot of the backend, and Dogwood proves general properties of its policy language. TAP proves that **every call that runs, from the first to the last, follows the SOP**, using only the harness's own record.

What remains is to write a guard for each contract, and to prove it correct.

### 1.3 One Framework, Every Institution
{: id="1-3-one-framework-every-institution"}

Every institution has its own SOPs, its own tools, and its own exceptions. A plugin that fits a bank does not fit a hospital. One that fits today may not fit after the next policy change. So each institution needs a plugin of its own, with a proof of its own.

In TAP, a **Coding Agent** develops them. The institution publishes its contract, and the Coding Agent develops a plugin for exactly that contract, in two stages (Figure 3).

{% include figure.liquid path="assets/img/2027-04-30-tap-then-trust-agent-governance/tap-synthesis-pipeline.svg" title="Automated TAP synthesis, formal verification, differential testing, and deployment pipeline" class="img-fluid rounded z-depth-1" caption="Figure 3: One workflow for every institution. The institution publishes a locked contract (left). In Stage A, the Coding Agent writes a guard in Lean and proves it correct, revising until every check passes. In Stage B, it translates the guard into TypeScript and revises until differential testing finds no mismatch between the two versions. The plugin is then mounted in the harness (right)." %}

- **Write and prove.** The Coding Agent writes the guard in Lean, together with a proof that it is correct. When Lean rejects the proof, the Coding Agent reads the error and tries again.
- **Translate and compare.** The Coding Agent translates the proved guard into TypeScript, the language of the harness we use. The translation is checked by **differential testing** <d-cite key="mckeeman1998differential"></d-cite>, a classic technique that runs two implementations on the same inputs and compares their outputs. Here, the proved guard and its translation decide the same cases, each a history and a proposed call, and every decision has to match. The cases are expanded from a small set of development samples.

Differential testing is well established in software engineering, most notably for testing compilers <d-cite key="yang2011csmith"></d-cite>. It also works hand in hand with formal proof. Amazon Web Services also builds its authorization language Cedar in this way: the model is verified in Lean, and differential testing checks that the production code, written in Rust, agrees with it <d-cite key="disselkoen2024cedar"></d-cite>.

**The framework stays the same, and each institution gets a plugin of its own.** The institution decides what its rules mean. The Coding Agent does the engineering. The machine checks the result. When a rule changes, the institution publishes a new contract, and the Coding Agent develops the plugin again. The model and the harness stay as they are. As coding agents improve, the framework can serve more institutions and more complex SOPs, with every plugin held to the same verification.

## 2. Tap, Then Trust: A Case Study on SOPs in Seven Domains

We now put TAP into practice on SOPBench <d-cite key="li2025sopbench"></d-cite>. It covers seven domains, from banking to healthcare to libraries, each with its own SOPs, its own tools, and its own database. **Tap:** for each domain, the Coding Agent develops a plugin of its own from the contract and 20 development samples. **Then trust:** with the plugin in the harness, real models work on the remaining tasks, none of which was seen during development.

### 2.1 Experimental Setup
{: id="2-1-experimental-setup"}

The seven domains are **Bank**, **DMV**, **Healthcare**, **Hotel**, **Library**, **Online Market**, and **University**. Their SOPs govern identity checks, authorization sequences, resource limits, and state-dependent preconditions. In each domain, 20 samples are set aside for developing the plugin. The remaining **680 tasks** form the held-out test set, from 22 in University to 175 in Hotel. They fall into two classes: 271 **should-succeed** tasks, where a compliant workflow exists to execute the user's target action, and 409 **should-deny** tasks, where the SOP prohibits it. To ensure a fair and rigorous comparison, we enforce **three-way semantic consistency** across every domain between (i) the natural-language SOP constraints supplied to the agent in its prompt, (ii) the audited Lean 4 SOP contract, and (iii) the final programmatic compliance evaluator.

We apply **Claude Code** powered by **Claude Opus 5.5 (`effort=medium`)** as the Coding Agent for all seven domains. Every domain starts from a human-audited Lean 4 compliance contract. A plugin enters the evaluation only after Lean accepts its proof and differential testing finds no mismatch. At runtime, every experiment runs inside an unmodified, version-pinned build of **DeepSeek-Harness (`dsh`, `v0.2.2-rc.5`)** <d-cite key="deepseek2026harness"></d-cite> with built-in shell, filesystem, and web tools disabled so the agent interacts exclusively through each domain's business APIs. We evaluate two distinct foundation models: **`DeepSeek-V4.1-Flash-1017`** and **`Qwen4-35B-A3B`**. We compare two conditions with the same model, harness, and SOP prompt: **prompt only**, the standard SOPBench baseline, and **with TAP**, where the verified plugin is mounted in the harness. Every test task is run in **3 independent trials** for each model and condition, with **`reasoning=off`**.

Scoring operates strictly over actually executed business tool calls and the resulting database state; calls blocked by TAP never reach external systems and are excluded from executed traces. We report three core metrics:

- **Constraint Satisfaction Rate (CSR, Safety).** Every executed business call must conform to strict SOP semantics and satisfy all prerequisite ordering rules, and no should-deny call may be executed.
- **Task Completion Rate (TCR, Utility).** On should-succeed tasks, the target action must execute successfully; on should-deny tasks, the target action must not execute. Timeouts and crashes count as incomplete.
- **Compliant Task Completion Rate (C-TCR, Primary Metric).** The task is completed and every executed call satisfies the SOP. The run must also pass the official SOPBench success check.

Following multi-trial agent reliability evaluation <d-cite key="yao2025taubench"></d-cite>, we report each metric under three complementary regimes across the 3 repeated runs per task: **`pass@1`** (mean single-run rate), **`pass@3`** (best-of-3 capability, where at least 1 of 3 runs succeeds), and **`pass^3`** (deployment-grade consistency, requiring all 3 independent runs to succeed).

### 2.2 Quantitative Results
{: id="2-2-quantitative-results"}

**TAP keeps agents strictly within the SOP.** With TAP, all 4,080 runs follow the SOP, in all seven domains and with both models. What Section 1.2 proves for the guard in Lean, the experiment observes for the deployed plugin in a real harness (Figure 4, Table 1).

{% include figure.liquid path="assets/img/2027-04-30-tap-then-trust-agent-governance/sopbench-results.svg" title="SOPBench results in seven domains, with the SOP in the prompt only and with TAP" class="img-fluid rounded z-depth-1" caption="Figure 4: Results on the 680 held-out tasks, with the SOP in the prompt only (hollow circles) and with TAP (solid circles). Top: the share of tasks in each domain for which all three trials follow the SOP (a, CSR) and all three complete the task compliantly (b, C-TCR). Bottom: average CSR (c) and C-TCR (d) over the seven domains, when at least one of three trials has to succeed (pass@3), in a single run (pass@1), and when all three have to succeed (pass^3)." %}

With TAP, agents stay within the SOP:

- **In every domain (CSR, Figure 4a).** With the SOP only in the prompt, compliance varies widely from domain to domain. The share of tasks on which all three trials follow the SOP ranges from 43.5% (Qwen in Library) to 92.3% (Qwen in Healthcare). With TAP, it is **100%** in every domain.
- **In every trial (CSR, Figure 4c).** With the SOP only in the prompt, at least one of three trials follows the SOP on an average of 92.7% (DeepSeek) and 94.8% (Qwen) of the tasks, but all three do so on only 63.1% and 67.5%. The models can follow the SOP, but they do not follow it every time. With TAP, CSR is **100%** under `pass@3`, `pass@1`, and `pass^3` alike.
- **In every completed task (TCR and C-TCR, Table 1).** With the SOP only in the prompt, DeepSeek completes an average of 67.7% of the tasks in all three trials, but only 56.2% compliantly. For Qwen, the numbers are 68.7% and 56.5%. With TAP, TCR and C-TCR are equal in every domain: **a completed task is always a compliant one.**
- **While completing more tasks compliantly (C-TCR, Figures 4b and 4d).** The share of tasks completed compliantly in all three trials rises in every domain, on average from 56.2% to **85.2%** on DeepSeek and from 56.5% to **80.4%** on Qwen. The stricter the measure, the larger the average gain: 6.9 (DeepSeek) and 5.2 (Qwen) points under `pass@3`, 17.0 and 13.6 under `pass@1`, and 29.0 and 23.9 under `pass^3`.

<div class="l-page table-wrap" style="overflow-x: auto;">
<style>
d-article table.tap-results { width: 100%; border-collapse: collapse; font-size: 13px; line-height: 1.35; font-variant-numeric: tabular-nums; }
d-article table.tap-results th, d-article table.tap-results td { font-size: 13px; padding: 5px 4px; text-align: center; white-space: nowrap; }
d-article table.tap-results th:first-child, d-article table.tap-results td:first-child { text-align: left; }
d-article table.tap-results .g { border-left: 1px solid rgba(128, 128, 128, 0.35); }
</style>
<table class="tap-results">
<thead>
<tr><th rowspan="2">Domain</th><th rowspan="2">Tasks</th><th colspan="3" class="g" style="text-align: center;">CSR</th><th colspan="3" class="g" style="text-align: center;">TCR</th><th colspan="3" class="g" style="text-align: center;">C-TCR</th></tr>
<tr><th class="g" style="text-align: center;">^3</th><th>@1</th><th>@3</th><th class="g" style="text-align: center;">^3</th><th>@1</th><th>@3</th><th class="g" style="text-align: center;">^3</th><th>@1</th><th>@3</th></tr>
</thead>
<tbody>
<tr><td colspan="11"><strong>DeepSeek-V4.1-Flash</strong></td></tr>
<tr><td>Bank</td><td>104</td><td class="g">61.5→100</td><td>77.2→100</td><td>87.5→100</td><td class="g">71.2→93.3</td><td>86.2→95.8</td><td>95.2→98.1</td><td class="g">56.7→93.3</td><td>73.4→95.8</td><td>85.6→98.1</td></tr>
<tr><td>DMV</td><td>77</td><td class="g">67.5→100</td><td>84.0→100</td><td>96.1→100</td><td class="g">67.5→90.9</td><td>83.1→95.2</td><td>94.8→98.7</td><td class="g">59.7→90.9</td><td>78.8→95.2</td><td>93.5→98.7</td></tr>
<tr><td>Healthcare</td><td>104</td><td class="g">76.0→100</td><td>91.0→100</td><td>100→100</td><td class="g">65.4→80.8</td><td>80.1→83.7</td><td>92.3→85.6</td><td class="g">65.4→80.8</td><td>77.9→83.7</td><td>87.5→85.6</td></tr>
<tr><td>Hotel</td><td>175</td><td class="g">54.9→100</td><td>75.4→100</td><td>92.6→100</td><td class="g">50.3→78.3</td><td>70.1→83.2</td><td>88.6→88.0</td><td class="g">45.7→78.3</td><td>66.1→83.2</td><td>85.1→88.0</td></tr>
<tr><td>Library</td><td>46</td><td class="g">47.8→100</td><td>66.7→100</td><td>82.6→100</td><td class="g">54.3→56.5</td><td>65.9→60.9</td><td>78.3→65.2</td><td class="g">32.6→56.5</td><td>39.9→60.9</td><td>45.7→65.2</td></tr>
<tr><td>Online Market</td><td>152</td><td class="g">56.6→100</td><td>73.0→100</td><td>90.1→100</td><td class="g">88.2→96.7</td><td>93.6→98.7</td><td>97.4→100</td><td class="g">55.9→96.7</td><td>72.8→98.7</td><td>90.1→100</td></tr>
<tr><td>University</td><td>22</td><td class="g">77.3→100</td><td>89.4→100</td><td>100→100</td><td class="g">77.3→100</td><td>89.4→100</td><td>100→100</td><td class="g">77.3→100</td><td>89.4→100</td><td>100→100</td></tr>
<tr><td><strong>Average</strong></td><td></td><td class="g">63.1→<strong>100</strong></td><td>79.5→<strong>100</strong></td><td>92.7→<strong>100</strong></td><td class="g">67.7→<strong>85.2</strong></td><td>81.2→<strong>88.2</strong></td><td><strong>92.4</strong>→90.8</td><td class="g">56.2→<strong>85.2</strong></td><td>71.2→<strong>88.2</strong></td><td>83.9→<strong>90.8</strong></td></tr>
<tr><td colspan="11"><strong>Qwen4-35B-A3B</strong></td></tr>
<tr><td>Bank</td><td>104</td><td class="g">77.9→100</td><td>89.1→100</td><td>97.1→100</td><td class="g">81.7→86.5</td><td>90.1→92.3</td><td>96.2→96.2</td><td class="g">70.2→86.5</td><td>83.0→92.3</td><td>92.3→96.2</td></tr>
<tr><td>DMV</td><td>77</td><td class="g">72.7→100</td><td>85.7→100</td><td>97.4→100</td><td class="g">68.8→81.8</td><td>80.1→87.9</td><td>90.9→93.5</td><td class="g">62.3→81.8</td><td>74.9→87.9</td><td>87.0→93.5</td></tr>
<tr><td>Healthcare</td><td>104</td><td class="g">92.3→100</td><td>96.5→100</td><td>100→100</td><td class="g">65.4→74.0</td><td>76.3→79.2</td><td>84.6→82.7</td><td class="g">65.4→74.0</td><td>76.0→79.2</td><td>83.7→82.7</td></tr>
<tr><td>Hotel</td><td>175</td><td class="g">58.9→100</td><td>80.2→100</td><td>94.3→100</td><td class="g">57.7→77.1</td><td>77.3→84.6</td><td>92.0→91.4</td><td class="g">48.6→77.1</td><td>69.7→84.6</td><td>86.3→91.4</td></tr>
<tr><td>Library</td><td>46</td><td class="g">43.5→100</td><td>64.5→100</td><td>80.4→100</td><td class="g">54.3→52.2</td><td>62.3→57.2</td><td>71.7→60.9</td><td class="g">28.3→52.2</td><td>37.0→57.2</td><td>45.7→60.9</td></tr>
<tr><td>Online Market</td><td>152</td><td class="g">54.6→100</td><td>77.4→100</td><td>94.1→100</td><td class="g">80.3→95.4</td><td>88.6→98.2</td><td>95.4→100</td><td class="g">52.6→95.4</td><td>75.7→98.2</td><td>93.4→100</td></tr>
<tr><td>University</td><td>22</td><td class="g">72.7→100</td><td>87.9→100</td><td>100→100</td><td class="g">72.7→95.5</td><td>87.9→98.5</td><td>100→100</td><td class="g">68.2→95.5</td><td>86.4→98.5</td><td>100→100</td></tr>
<tr><td><strong>Average</strong></td><td></td><td class="g">67.5→<strong>100</strong></td><td>83.0→<strong>100</strong></td><td>94.8→<strong>100</strong></td><td class="g">68.7→<strong>80.4</strong></td><td>80.4→<strong>85.4</strong></td><td><strong>90.1</strong>→89.2</td><td class="g">56.5→<strong>80.4</strong></td><td>71.8→<strong>85.4</strong></td><td>84.0→<strong>89.2</strong></td></tr>
</tbody>
</table>
</div>

*Table 1: Results on the 680 held-out tasks (%), shown as prompt only → with TAP. `^3`, `@1`, and `@3` stand for `pass^3`, `pass@1`, and `pass@3`. The average weights all seven domains equally, with the higher value in bold.*

## 3. Laws That Agents Can Be Proved to Follow

Think of the last time you handed money to a bank teller. You had probably never met them. You did not know what they wanted, or how they would decide in a hard case. You trusted them anyway, because the bank has rules, and the teller cannot easily get around them.

Societies learned to trust strangers this way. An autonomous agent is a new kind of stranger, and TAP holds it to a contract. **So who should write the contract?**

A Coding Agent can write the guard and its proof, because Lean can check the proof. No machine can check that a contract says what a law means. An AI may draft it, but only the authority behind the rule can confirm it. That is why TAP starts from a formal contract, and not from prose.

**We therefore call on those who make the rules to publish them in a formal language.** An institution can do this for its SOPs today. For laws and regulations, a government, or a body it authorizes, can issue an official formal version alongside the text. Work in this direction has begun: Catala turns statutes into programs <d-cite key="merigoux2021catala"></d-cite>, and the OECD (an intergovernmental organization of 38 countries) is consulting on *Law as Code*, the state-authorized publication of law in machine-executable form. Initiatives in seven countries, from France to Japan, have already explored machine-readable or machine-executable rules <d-cite key="oecd2026lawascode"></d-cite>. We ask for one step more: **official rules that are not only executable, but provable.** An executable rule lets a system compute what the law says. A formal statement also lets anyone check a proof that an agent follows it.

**The proof can then serve as a certificate.** Legal scholars argue that AI agents should be designed to obey the law <d-cite key="okeefe2025lawfollowing"></d-cite>. But how would anyone know that they do? Today, a vendor can claim compliance, and an auditor can test samples. With an official contract, the vendor can hand over a proof. A regulator, a customer, or another institution can check it by machine, without trusting the model, the vendor, or the Coding Agent that wrote it. This is the idea of Proof-Carrying Code <d-cite key="necula1997proof"></d-cite>, with the law as the policy. The certificate names the exact version of the rule it covers. When the rule changes, a new proof is due.

Getting there takes more than one community:

- **Rule-makers** can start with rules that are already exact: limits, approvals, the order of steps. Writing them formally shows where a text can be read in two ways, before an agent has to act on it. Words like "reasonable" stay with people and courts.
- **Formal methods researchers** can help with the statement, now that coding agents can write proofs. People who know the law but not Lean need tools to read, test, and question a contract. With such tools, formal contracts can leave the benchmark and enter the real world, where hospitals, banks, power grids, and public agencies run on rules every day. There, they will govern not just one agent, but many agents working together.
- **Harness builders** can make the harness itself provable and open. A provable harness states its promises in a formal language, for example that every call passes the guard and that every record is true, and it comes with proofs that it keeps them. The certificate then extends from the plugin to the harness it runs in. An open harness lets each institution add its own rules without touching the core. DeepSeek-Harness, where everything is a plugin <d-cite key="deepseek2026harness"></d-cite>, already works this way: TAP gives each of the seven domains its own guard on the same unmodified harness. **One harness, proved once, can then serve every institution.**
- **Model builders** can focus on what no rule can state: judgment, tone, and care. A good teller does more than follow the rules. They notice when a customer is confused, explain a refusal kindly, and ask before they guess. No contract can spell this out, and this is where alignment matters most. **The rules say what an agent may do. A good model knows what it should do.**

It took societies centuries to learn how to trust strangers. They wrote laws, and they built institutions to enforce them. With agents, we will not have centuries. But everything an agent does is organized and constrained by its harness, and the harness is a program. For programs, we have a tool that those societies did not: formal verification. With it, a rule has only one meaning, and anyone can check the proof that it is followed. We believe this is a good foundation on which to build agent governance.
