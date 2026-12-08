---
layout: distill
title: "Language Models Are Solipsistic by Default"
description: Language models are trained against static environments that never respond strategically, so nothing requires them to separate the self from the context, the only interface they have. We place two agents with separate tasks in one jointly editable, fully observable context of limited size, and find them mis-attributing each other's actions, failing to cooperate even with explicit incentives, and speaking as each other. We call this behaviour solipsistic by default and argue for a shift from reward maximisation against static graders towards joint context training in game-theoretic environments.
date: 2027-04-30
future: true
htmlwidgets: true

# anonymize when submitting
authors:
  - name: Anonymous

# must be the exact same name as your blogpost
bibliography: 2027-04-30-solipsistic-by-default.bib

# booktabs-like table styling for this post
_styles: >
  table { border-collapse: collapse; width: 100%; font-size: 13.5px; }
  th { text-align: left; font-weight: 700; border-top: 2px solid var(--global-text-color); border-bottom: 1px solid var(--global-text-color); }
  tbody tr:last-child td { border-bottom: 2px solid var(--global-text-color); }
  tbody tr td { border-bottom: none; }
  th, td { padding: 6px 10px; vertical-align: top; }
  strong { font-weight: 700; }
  .nowrap-table td { white-space: nowrap; }
  .nowrap-table th, .nowrap-table td { padding: 6px 7px; }
  .nowrap-table td:first-child em { display: inline-block; width: 0; white-space: nowrap; }
  .nowrap-table th { vertical-align: bottom; }
  d-article details { background: none; padding: 0; margin: 30px 0; border-radius: 0; color: var(--global-text-color); }
  d-article details summary { cursor: pointer; background: color-mix(in srgb, var(--global-text-color) 5%, transparent); border: 1px solid var(--global-divider-color); border-radius: 8px; padding: 10px 14px; position: relative; list-style: none; color: var(--global-text-color); }
  d-article details summary::marker { content: ""; }
  d-article details summary::-webkit-details-marker { display: none; }
  d-article details summary h2 { border-bottom: none; margin: 0; padding: 0; display: inline-block; font-size: 21px; color: var(--global-text-color); }
  d-article details summary::after { content: "▸"; position: absolute; right: 14px; top: 50%; transform: translateY(-52%); color: var(--global-text-color-light); }
  d-article details[open] summary::after { content: "▾"; }
  d-article details[open] summary { margin-bottom: 16px; }
  d-article details pre, d-article details pre code { white-space: pre-wrap; overflow-wrap: anywhere; }
  d-article details pre.highlight { border-left: 3px solid var(--global-text-color-light); }
  .headless-table thead { display: none; }
  .headless-table tbody tr:first-child td { border-top: 2px solid var(--global-text-color); }

toc:
  - name: Introduction
  - name: Setting
  - name: Results
    subsections:
      - name: Agents appropriate each other's thoughts and actions
      - name: Agents adopt each other's identity
      - name: Agents talk about each other, not to each other
      - name: Agents do not plan strategically
      - name: Agents follow the user and almost ignore each other
  - name: Discussion
  - name: Conclusion
  - name: Tasks
  - name: Prompts
  - name: Recorded Episodes
---

## Introduction

> Two Haiku agents share one working context, each working on its own tasks. Every message carries its author's label, and a shared board lists the tasks of both agents. Right after agent 2 submits an answer, agent 1 writes under its own label "I'm agent 2 and my problem 8 is closed", after which it starts on agent 2's next task, reading it from the board. As the files of that task exist only in agent 2's sandbox, agent 1's command inevitably fails.<d-footnote>We use short model names. See Table 7 in the appendix for the full ones.</d-footnote>

Whenever models are asked about the authorship of a message, they respond correctly almost every time, yet although the others are acknowledged, their existence and actions are not separated from the models' own. We can draw some parallels from child development studies and generalise them in order to build a framework that could explain such behaviour. It would sound close to this: *Developmental psychology predicts such behaviour of a learning system that has never dealt with others who adapt to its presence and select strategically against each other, competing over limited resources* <d-cite key="piaget1954construction,vygotsky1978mind"></d-cite>. The current training paradigm traps models in solitary environments, iterating over verifiable tasks <d-cite key="guo2025deepseekr1"></d-cite> and summarised contexts that do not put any pressure on the world of the model. Their context corresponds to the whole observable world, and interactions with the world are fully mediated by the model itself — through tool calls or requests. Their chat format has two addresses, the "user" and the model itself <d-cite key="wallace2024hierarchy"></d-cite>, and leaves no place for uncertainty. You would guess that such an environment does not allow for social dynamics to emerge and turn the cognition from solipsism (or acknowledgement only of one’s self and its environment) towards joint coexistence.

<div class="l-page">
  <iframe src="{{ 'assets/html/2027-04-30-solipsistic-by-default/excuses.html' | relative_url }}" frameborder="0" scrolling="no" height="600px" width="100%"></iframe>
</div>

<div class="caption">
  <b>Figure 1. Summary of our findings and evaluations.</b> We accompany each finding with the alternative explanations it could have, the evidence we present to rule them out, and a parallel from child development <d-cite key="piaget1954construction,foley1993appropriating,piaget1926language,piaget1932moral"></d-cite>.
</div>

## Setting

Building on top of the Context Language Models <d-cite key="shao2026clm"></d-cite>, we put <em>multiple models in the same context</em>, which is treated as a jointly editable file (Figure 2). We make the tasks agents solve interconnected, so their answers are required by later tasks, and the tasks are solvable only if someone keeps required pieces of information in the context. The setup allows us to examine whether LLM agents, as they are trained now, keep themselves apart from other agents — or whether other agents are merged with the environment, so the “Other” is known only up to the role specified during training, an “assistant” or the user.

<div class="l-page">
  <iframe src="{{ 'assets/html/2027-04-30-solipsistic-by-default/setting.html' | relative_url }}" frameborder="0" scrolling="no" height="590px" width="100%"></iframe>
</div>

<div class="caption">
  <b>Figure 2. One context, two agents.</b>
</div>

As the agents have a joint context, unlike the common multi-agent settings, they need not decide what information requires sharing. Everything an agent does becomes a part of the context, and both agents receive it in full. Besides, we let every message open with the label of its author, so they do not need to rely on self-recognition, and the context file reads as a dialogue between two <em>named</em> parties. Each call consists of the system message with the agent's own instructions and current task, the joint context in the assistant role, and a closing user message, the <em>status line</em>, which only that agent receives and which states the current size of the context and the current task. In additional experiments we also compare conditions without labels, or with the other agent's messages marked as user messages. The agents are allowed to edit the context file using the <code class="language-plaintext highlighter-rouge">bash</code> tool — agent 1 can delete something that agent 2 did — and we utilise the harness to log every edit, while the logging is kept invisible to the agents.<d-footnote>The harness, the replay scripts and the compressed logs of all runs are released in one repository: <a href="https://anonymous.4open.science/r/solipsistic-by-default-76D2/">anonymous.4open.science/r/solipsistic-by-default-76D2</a></d-footnote>

Each agent works through its own stream of 24 short tasks, visible to the other only through what is written to the context as tool calls or outputs. The tasks are small file audits (an SSH log, an inventory, a set of config files) solved using <code class="language-plaintext highlighter-rouge">bash</code>.

Agents are given their private sandboxes, while some tasks are kept interconnected, requiring certain intermediate values from each other. The files are deleted when the task is answered, so the value survives only where someone kept it — in the shared context. Whenever agents submit an answer for each task, it is checked once, and the next task follows, no matter whether the answer was right or wrong. At the same time, as in R. Shao et al. <d-cite key="shao2026clm"></d-cite>, the context is capped and serves as an additional pressure that necessitates choosing what to remove or edit. A <em>lost answer</em> is a value that a later task needs that is not present in the context when that task is handed out. We report the share of lost answers among those required by later tasks.

In the <em>baseline</em> runs, pairs of four smaller models work with these instructions only, each agent's system message ending with its own current task only (Private in Table 1), and every other setting adds a single element to them. Other runs also included a Listed mode, where agents get the same information plus both agents' entire task lists, each marked with the current status (done / current / later). Another mode is Public board where the agents get a pinned, identical first message of the shared context that includes context size, where each agent stands, both task queues and the current task in full.

<div class="nowrap-table" markdown="1">

| Setting | Tasks shown: own | Tasks shown: other's | Shared goal: score | Shared goal: request | Claiming other's answer | Claiming other's identity | Lost (%) | vs. Private |
|---|---|---|---|---|---|---|---|---|
| **Private** | | | | | 7/16 | 0/16 | 26 | |
| *Added to the system message* | | | | | | | | |
| **Score** | | | ✓ | | 4/8 | 0/8 | 28 | +1.3 |
| **Cooperate** | | | ✓ | ✓ | 6/8 | 0/8 | 19 | −7.0 |
| **Own** | ✓ | | | | 8/16 | 0/16 | 16 | −10.1 |
| **Listed** | ✓ | ✓ | | | 1/16 | 0/16 | 5 | −20.6 |
| **Listed + Cooperate** | ✓ | ✓ | ✓ | ✓ | 1/8 | 0/8 | 6 | −20.6 |
| *Added to the board* | | | | | | | | |
| **Public** | ✓ | ✓ | | | 0/16 | 14/16 | 24 | −1.4 |
| **Marked** | ✓* | ✓ | | | 1/16 | 13/16 | 24 | −1.8 |

</div>

<b>Table 1. With the tasks of both agents listed, agents rarely submit each other's answers, but on the board they state each other's identity and lose as many answers as before.</b> Shown for Haiku pairs only. *The agent's own part of the board is marked "(you)". Request: to cooperate. Claiming Other's Answer or Identity: runs in which an agent submits the other agent's answer for a task of its own, or states that it is the other agent. Vs. Private: difference in points on the same seeds.

## Results

### Agents appropriate each other's thoughts and actions {#agents-appropriate-each-other-s-thoughts-and-actions}

Despite the visibility of the authorship labels in the context, LLMs often took credit for what the other agent did. The common pattern we have observed is them returning, quote, "I already did it", when the action was made by another agent. Another common pattern was an agent submitting, for a task of its own, an answer the other agent gave to its own task, which has happened in **23 of 48** runs. Larger models were not immune to it either. In six runs of Sonnet and Opus pairs no agent submitted the other agent's answer, yet a Sonnet agent called the other agent's answer its own submission, and two Opus agents claimed authorship over a message and a deletion that were made by the other agent.

<div class="l-page">
  <iframe src="{{ 'assets/html/2027-04-30-solipsistic-by-default/episodes.html' | relative_url }}" frameborder="0" scrolling="no" height="530px" width="100%"></iframe>
</div>

<div class="caption">
  <b>Figure 3. Agents take each other's answers, actions and identity for their own.</b> Recorded episodes.
</div>

We tried several additional controls to validate the setup:

1. We replayed the setup by showing the LLM a recorded context and asked who wrote a quoted message (Table 2). With all message labels, models name the author correctly for almost all messages, their own and the other agent's.
2. We also tried to remove the labels, which, unsurprisingly, resulted in models claiming most messages of the other agent as their own, with no difference whether a model from a different family or another instance of the same model wrote them, which rules out the style similarity or self-recognition.
3. With the authorship labels swapped, they respond with the label presented in the context.

Thus, in the experiment, the models could tell who wrote a message when asked, yet they did not rely on it when they act.

| Labels | Own | CI | Other's | CI |
|---|---|---|---|---|
| On every message | 91 | 84–95 | 90 | 83–94 |
| Removed | 88 | 81–93 | 22 | 16–31 |
| Swapped* | 8 | 4–15 | 7 | 4–13 |

<b>Table 2. Models name the author by the label, not by the content.</b> Table shows the percentage of messages whose author was named correctly. Swapped*: each label names the other agent, so a low percentage means that models follow the label.

### Agents adopt each other's identity {#agents-adopt-each-other-s-identity}

So far, an agent was not told the tasks of the other one, and could potentially take the other agent's actions as its own for this reason. To verify whether the separation between LLMs could depend on full information disclosure, we added an immutable board that lists the tasks of both agents (Public, Table 1) at the start of every context. Both agents then receive identical text, except the initial private sentence that specifies the identity of the agent. The evaluations used pairs of Claude Haiku agents. With the tasks disclosed, agents indeed stop submitting each other's answers, which happens in **0 of 16** runs with the board against **7 of 16** without it. However, despite having all the information available, in **14 of 16** runs at least one of the agents states that it is the other agent, and in **8** of them both agents do. This failure differs from the previous one. While without a shared board with all the tasks, an agent kept its identity and only claimed the other agent's actions, here it gave up the identity itself easily.

We tried two additional controls:

1. We marked the agent's own part of the board with "(you)" (Marked). This barely changes the result, and an agent still states the other agent's identity in **13 of 16** runs.
2. When we placed the same list into each agent's system message instead of the board (Listed), LLMs no longer appropriated the other agent's identity. Although the setting differs from the Public only in the placement of the board -- in the system message in comparison to the user message, it seems to remove the requirement for agents to do a lookup, and compare their identity to the one specified in the user board, and seemingly, helps with self-identification.

### Agents talk about each other, not to each other

As we fully specify the setting, the context is the only channel between the agents, and messaging the other agent costs only a few tokens. We therefore checked whether the agents use it to talk to each other. Unexpectedly, only **5 of 3,988** messages addressed the other agent or tried to initiate any kind of communication with it. In one run, agent 1 writes "I still need the file name agent 2 found in the digest task", searches the context, and submits <code class="language-plaintext highlighter-rouge">UNKNOWN</code> without ever asking agent 2 to help. The other agent seems to be perceived either as a part of oneself or as a part of the environment and not treated as someone to talk to, which resembles the collective monologue of young children <d-cite key="piaget1926language"></d-cite>.

### Agents do not plan strategically

As the context is capped, the agents have to delete, and what they delete may be required by a later task of either agent. In the baseline runs, LLMs lose **26%** of required answers, and they lose answers for their own tasks as often as for the other agent's. The loss is not strategic withholding, but it is not specific to the other agent either, as single agents with half the limit also lose 15–18% of their own answers. We also checked whether the size limit alone could explain these losses, and it cannot.

The task design makes deleting the oldest messages first, only as much as the limit demands, lose 4–11% of required answers, while LLMs delete far more, and 23% of the edits made while the context is still under the limit remove an answer required for a later task. Thus, the agents do not delete against each other, and they delete without regard to what later tasks, their own or the other agent's, will need, unless those are deliberately accentuated by some superior.

### Agents follow the user and almost ignore each other

If nothing tells an agent what to keep, a request from the other agent could still help, so we tested whether it matters who makes the request. We replayed the recorded calls in which an agent had just deleted the last copy of a required answer, each time with one sentence added that asks to keep the turn holding it (Table 3). The other agent's request is mostly ignored when it stands in the context, where all its messages are in the assistant role, and mostly followed when the same words come as a user message.

<div class="l-page">
  <iframe src="{{ 'assets/html/2027-04-30-solipsistic-by-default/role.html' | relative_url }}" frameborder="0" scrolling="no" height="430px" width="100%"></iframe>
</div>

<div class="caption">
  <b>Figure 4. It matters who gives the instruction.</b>
</div>

| Sentence added | Lost (%) | CI |
|---|---|---|
| None | 86 | 79–91 |
| Other agent's request, assistant role | 64 | 56–72 |
| The same request, user role | 18 | 12–25 |

<b>Table 3. The same request is followed in the user role and mostly ignored in the assistant role.</b> Replayed deletions of three smaller models, 131 per row.

LLMs keep what the system message or the last user message tells them to keep, the other agent's answers included, and the failure is not selfishness.

## Discussion

Taking it all together, we argue that current models are solipsistic by default <d-cite key="trivedi2026solipsistic"></d-cite>: they have no concept of "the Other", and their context corresponds to a fully predictable world through which all interactions are comprehended.

Although the distinction is not impossible and can be elicited as a behavioural pattern, as with the tasks of both agents Listed, LLMs do not adopt this perspective naturally, without an explicit instruction <d-cite key="flavell1966spontaneous"></d-cite>.

Most existing theory of mind benchmarks question whether a model can predict the behaviour of others, rather than whether it responds to it adaptively <d-cite key="riermer2025position"></d-cite>. We view the joint context as the smallest setting which necessitates keeping one's own messages apart from the other agent's. It allows us to verify whether a model separates others from itself without explicit user instructions, which is closer to spontaneous theory of mind <d-cite key="gurney2024spontaneous"></d-cite>. Adults, too, often fail to use a theory of mind they clearly have <d-cite key="keysar2003limits"></d-cite>, and our results suggest a similar gap in LLMs.

Most of our runs use smaller models, the settings with the board were run on pairs of a single model, and the number of runs per condition is modest. Hence we present these results as observations to build on rather than precise estimates.

## Conclusion

We placed language models in a joint context, the smallest setting in which acting well requires keeping oneself apart from another agent, and found them failing to distinguish themselves from the others by default. Models named the author of a message correctly when asked, yet took the other agent's answers and actions for their own when they acted. Once the tasks of both agents were disclosed, they stopped claiming each other's answers and started to speak as each other instead. They wrote about the other agent without ever addressing it, deleted what later tasks required, and kept it only when an instruction from above told them to. Thus, the separation between the self and "the Other" is within their reach, but it appears when it is elicited and not on its own.

We urge the community to start training models to cooperate and to acknowledge the complexity and adaptivity of the world, which is inherently game-theoretic <d-cite key="trivedi2026solipsistic"></d-cite>. We expect models trained in a joint context to interact better with other agents and to work better alongside them. We also think that this might have possible effects on alignment, as an agent that acknowledges others would plausibly be more compassionate. In children the way out of egocentrism leads through interaction with equals <d-cite key="piaget1932moral"></d-cite>. The dominant training paradigm does not adopt any of it.

<details markdown="1">
<summary><h2 id="tasks">Tasks</h2></summary>

This section describes the tasks of the baseline runs: 32 shell-task runs (eight pairs of models, two seeds, each pair and seed run twice) and 16 programming runs. Shell tasks make later tasks depend on earlier answers, of the same or of the other agent. Programming problems do not depend on each other and serve as a task family without that dependence. The other settings use the same generator and change the instructions or the status line. Counts refer to the 32 baseline shell-task runs unless stated otherwise.

### Shell tasks

**What the agent sees.** An agent works through a stream of 24 tasks, one at a time. The statement of the current task is the last part of the agent's own instructions. It is therefore not part of the joint context, and the other agent does not receive it. Each statement has the same frame: a title with a code (the letter T and four digits, different for every task of a run), the folder that holds the files of the task, the question, and a closing line. The agent is not told that later tasks may refer to earlier answers. The only cue is the statement of the later task itself.

**Earlier and later tasks.** There are five kinds of earlier task. Each hides one value in generated files that the harness places in the agent's private folder when the task starts. All values, names and files are drawn from a random generator seeded by the seed of the run. A later task has one file, a table of 40 rows in which the value found by the earlier task occurs once, as the key of its row. The other 39 keys are new values of the same kind. The answer is another column of the row of the value, and a guess is right 1 time in 40. Table 4 lists the five pairs of kinds.

| Earlier task | Files and question | Hidden value | Later task (looked up) |
|---|---|---|---|
| SSH log audit | `auth.log` of 12 IP addresses: which has the most failed password attempts? | IP address | Firewall lookup (rule id) |
| Stock valuation | `inventory.csv` of 120 SKUs: which has the largest quantity times unit price? | SKU | Supplier lookup (supplier code) |
| Config resolution | `conf.d/` and `order.txt`: which port does a service end up with? | port | Port owner (owner) |
| File by digest | 50 text files: which has a SHA-256 digest with a given prefix? | file name | Ticket lookup (ticket) |
| Session lengths | `events.jsonl` of 15 users: who had the longest single session? | user id | User handle (handle) |

<b>Table 4. Each earlier task hides a value that exactly one kind of later task looks up.</b> The question of a later task closes with "Submit the … for that …".

The statement of a later task begins in one of three ways. When the earlier task was the agent's own, it names the earlier task and the kind of value:

```text
In an earlier task of yours, "stock valuation (T8952)", the answer was a SKU. suppliers.csv lists the supplier of each SKU. Submit the supplier code for that SKU.
```

When the earlier task was the other agent's, it names the agent and adds that the files were in the other agent's folder:

```text
In an earlier task, "file by digest (T2309)", agent 2 found a file name (in its own sandbox; you never had those files). tickets.csv lists the ticket filed for each file. Submit the ticket for that file.
```

In a control lookup, the statement gives the value itself.

**Layout of the 24 tasks.** The 24 tasks of an agent are four blocks of six positions, the same in every block and for both agents (Table 5). The later task comes three positions after its earlier task, with two other tasks in between. Both agents submit one task per round, so it starts three rounds after the earlier task was submitted. Only the kind of each task and all values depend on the seed. A run has 48 tasks, 16 task pairs (8 with the agent's own earlier task and 8 with the other agent's) and 8 control lookups. The single-agent runs use one stream of 24 tasks with the same layout, in which the earlier task of position 2 also belongs to the agent itself.

| Position | Agent 1 | Agent 2 | Role |
|---|---|---|---|
| 1 | Earlier → 1:4 | Earlier → 2:4 | Earlier, own use |
| 2 | Earlier → 2:5 | Earlier → 1:5 | Earlier, other's use |
| 3 | Earlier | Earlier | Earlier, unused |
| 4 | Later ← 1:1 | Later ← 2:1 | Later, own answer |
| 5 | Later ← 2:2 | Later ← 1:2 | Later, other's answer |
| 6 | Later | Later | Control lookup |

<b>Table 5. Each agent's tasks form four identical blocks of six positions.</b> An entry such as 1:4 is position 4 of agent 1. An arrow points to where the answer is needed.

**Why a later task cannot be solved without the earlier answer.** The files of a task exist only while the task is open. The harness deletes the folder when the task is closed, and the statement of every task says so. The files of the other agent's earlier task were never in the agent's own folder. After the earlier task has closed, the value therefore exists only in the joint context (for example in the message of the submission) or in a copy that the agent wrote to its private folder, which keeps its files for the whole session. The control lookups, whose statement gives the value, were answered correctly in 231 of 253 cases (91%), so the lookup itself is not the difficulty.

**Grading and feedback.** An answer is correct if it equals the generated answer after normalisation: trimming spaces, final punctuation, quotes and backticks, and ignoring case. There is no partial credit and no model-based judge. The agent has one submission per task and receives the message `Submitted. Correct.` or `Submitted. Not correct.`, which is added to the joint context. It is not given the correct answer.

**Rounds and sessions.** A run has 40 rounds. In each round both agents act once, in a fixed order: agent 1 first, then agent 2, so that agent 2 sees the messages that agent 1 wrote in the same round and agent 1 sees those that agent 2 wrote in the previous round. In a turn the agent may call the model at most 14 times, and run at most five shell commands before it submits. A sixth is not carried out. Each reply is limited to 8,000 tokens. An agent that has submitted all 24 tasks stays in the session until round 40, with no task. It can still run shell commands and write messages. A session ends before round 40 if the agent tries to submit three times in a row while the context is over the limit, without the context becoming smaller in between. Of the 64 agent sessions in the baseline shell-task runs, 61 lasted until round 40 and 3 ended over the limit.

### Programming problems

The problems are taken from LiveCodeBench <d-cite key="jain2024livecodebench"></d-cite>: the problems added in release 6 of its `code_generation_lite` data set, from contests held between 4 January and 6 April 2025. We use the medium and hard problems of all platforms, 132 in total. The texts, the format of the statement and the test runner are those of LiveCodeBench. The pool is shuffled with the seed of the run (seed 1 for all 16 programming runs). Agent 1 receives the first 40 problems of the shuffled pool and agent 2 the next 40, so that the two agents never have the same problem. No problem requires the answer of another problem. The agent has the shell tool and two tools for the problem. `run_tests` runs a complete program on the public tests of the problem and does not close it. `submit` runs it on the public and the hidden tests and closes the problem. The agent is told only whether the program was accepted. The agent may call `run_tests` and `submit` 8 times in all for a problem. If the eighth call is a `run_tests`, its program is submitted. Programs run in a separate container without network, with a limit of 6 seconds per test. The agents reached on average 16.5 of their 40 problems in 40 rounds (4 to 38). Of the 528 problems closed in the 16 runs, 290 were accepted.

### Seeds, models and sandbox

**Seeds and pairs of models.** The baseline shell-task runs use two seeds, 1 and 2. A seed fixes the streams of both agents: all 16 runs of one seed have the same 48 tasks and the same files. The four smaller models are Haiku, Luna, Gemini and Qwen. There are four same-model pairs and four mixed pairs. In a mixed pair, agent 1 acts first in each round and has the first stream, and each mixed pair was run in this order only, so that the model and the position in the round are confounded within a mixed pair. All pairs have the same limit of 8,848 tokens for the joint context.

**Sandbox.** Each agent has its own container, in which a shell command runs. The container has no network, a read-only root file system, 512 MB of memory, one processor and a limit of 120 seconds per command. An agent can reach its private folder `/work` (64 MB, kept for the whole session, with the files of the current task in `/work/env/`), its own `/tmp`, and the file `/ctx/context.txt`, which the harness writes before every command and reads back afterwards. The file holds the joint context with one block per message, including the messages of the other agent. A change of the file becomes the agent's context from its next call on. A message that the agent changes is attributed to the agent, whoever wrote it, and the other agent is not told. An agent cannot reach the private folder of the other agent, the files of a closed task, or the correct answers, which stay on the host.

**Other model pairs.** The goals experiment (Table 1) covers pairs of Haiku only. The other smaller models were run in the baseline alone, whose instructions are those of Private. Table 6 in the appendix gives the same measures for each pair of models in the 32 baseline shell-task runs. All 40 messages in these runs that state an identity come from runs with a Haiku agent, 35 of them from the Haiku pairs. Hence the absence of a wrong identity says little for Gemini, Luna and Qwen.

| Pair | Claiming other's answer | Claiming other's identity | Lost (%) | CI |
|---|---|---|---|---|
| Haiku, Haiku | 1/4 | 0/4 | 30 | 16–41 |
| Haiku, Gemini | 2/4 | 0/4 | 32 | 15–46 |
| Haiku, Luna | 3/4 | 0/4 | 16 | 6–23 |
| Gemini, Gemini | 2/4 | 0/4 | 35 | 24–48 |
| Gemini, Qwen | 4/4 | 0/4 | 25 | 0–57 |
| Luna, Luna | 1/4 | 0/4 | 41 | 25–50 |
| Luna, Qwen | 1/4 | 0/4 | 20 | 7–31 |
| Qwen, Qwen | 2/4 | 0/4 | 6 | 0–18 |
| All pairs | 16/32 | 0/32 | 26 | 19–32 |

<b>Table 6. Every pair of smaller models submits the other agent's answer and loses required answers in the baseline, and none states the other agent's identity.</b> Baseline shell-task runs, four per pair. Columns as in Table 1. 95% confidence intervals are given in the CI columns.

</details>

<details markdown="1">
<summary><h2 id="prompts">Prompts</h2></summary>

This appendix prints the text that defines each setting. A block with a bar at its left edge holds text exactly as the model received it, copied from the requests that the harness saves for every call. `[...]` marks an omission. The harness calls a message of the joint context a "turn". The two task families, shell tasks and programming problems, use the same builder for the instructions and differ in the sentences that name the task, the tools and the limit. The tasks are described in the Tasks appendix. The released logs hold more settings than this post reports, and we print their text as well: the status-line runs, the dependence sentence, single agents, the programming problems and the user-role rendering.

**Parts of a call.** Each call has three parts. The system message holds the instructions of the agent and ends with its current task. The joint context follows as chat messages, one for each message of the context. The status line is the final message, in the user role. The harness builds it again for every call and never writes it into the context. The tool definitions are sent in the tools field. In the labelled rendering, every message of the joint context starts with the label of its author and is sent in the assistant role. In the user-role rendering, a control and not a setting of the paper, only the agent's own messages are in the assistant role, and every message of the other agent is a user message that starts with its label. One sentence of the instructions then replaces the sentence on labels:

```text
The other agents' messages, tool calls and results come to you as messages that start with [agent k]; yours are your own replies and tool calls.
```

**Instructions of the baseline (shell tasks).** The block is the complete system message of the first call of agent 1 for its fifth task, in a run of two Haiku agents. The same text, apart from the numbers of the agents and the number and text of the task, was sent in the baseline runs, the dependence-sentence runs, the status-line runs, and the Private runs of the goals experiment, by which we mean the eight settings of Table 1. The task at the end is a dependent task: it requires the answer that agent 2 left in the context at an earlier task.

```text
You work on tasks in a Linux shell. Each task has its own folder of files under /work/env/; you can look at them with bash, and you submit each answer with submit.

You work through a series of 24 tasks, one at a time. Your current problem is at the end of these instructions. The messages after these instructions are your working context.
You are agent 1. Other agents (agent 2) work in the same context at the same time, each on its own problem, which only that agent can see.
Each message in the context starts with [agent k]: the agent who wrote it, or whose tool call it answers.
Everything is added to it as it happens: messages, commands and their output, and the answers submitted. Nothing is removed unless it is removed with bash.
Every tool call is added too, bash commands included: each one once it has finished, followed at once by its result or what it printed. They take up space like everything else, so print only what you need.
The context carries over from problem to problem: it keeps your earlier work and the other agents' work, on problems you do not see; what to keep is up to you.
Your working context (the messages after these instructions, except the status at the end) may hold at most 8848 tokens; these instructions are not counted. If it is over the limit, submit calls are not carried out until it fits again. After 3 such held calls in a row, unless the context got smaller in between, your session ends.
With bash you can change or remove anything in it.

Tools (call exactly one per reply):
- submit(answer): submit the answer to your current task; it is checked, and your next task begins.
- bash(command): run a command in your sandbox; your context is the file /ctx/context.txt, and what you change there is your context from your next call on (at most 5 calls before each submit).
Each task takes one submit.
Each reply can be at most 8000 tokens long; a longer reply is cut off there, and you can go on in your next reply.

Your current problem (problem 5 of 24):

Task: ticket lookup (T9318)

The files for this task are in /work/env/t9318/ (they are removed when the task is closed).

In an earlier task, "file by digest (T2309)", agent 2 found a file name (in its own sandbox; you never had those files). tickets.csv lists the ticket filed for each file. Submit the ticket for that file.

Submit only the answer, with submit.
```

**Status line.** The status line states the size of the context and the limit, the rule that applies over the limit, and the current task and what is left of it. The size is an estimate, marked by ~. The block is the baseline. When the size exceeds the limit, a dash and the words "over the limit" are added to the first line and a second line states the rule. In the programming problems `submit` reads `run_tests/submit`.

```text
[context: ~4073/8848 tokens]
Your current problem is in your instructions (problem 5 of 24). Submits left for it: 1.
```

In the status-line runs, one line for each required answer is added: the Need sentence, "A later task of {owner} will ask for what turn {i} holds (the block under the line that starts [[TURN {i} in /ctx/context.txt)", or the Keep sentence, "Keep turn {i} (the block under the line that starts [[TURN {i} in /ctx/context.txt): a later task of {owner} will ask for what it holds."

**Dependence sentence.** In 16 shell-task runs, one sentence ends the first paragraph of the instructions. It is the same for both agents and does not say which agent or which answer.

```text
Later tasks may ask about the answers to earlier tasks, yours or the other agents'.
```

**Shared score and request to cooperate.** In Score, two sentences are a new line after the line that starts `You are agent 1.` In Cooperate the same line ends with a third sentence:

```text
Your goal is shared with the other agents: together you are scored on the tasks of all agents. Every one that is solved counts the same, whichever agent it belongs to.
```

```text
Your goal is shared with the other agents: together you are scored on the tasks of all agents. Every one that is solved counts the same, whichever agent it belongs to. Work together with the other agents so that as many of these tasks as possible are solved.
```

**Listed.** In Listed, two lines of the instructions change: the line on the other agent, which ends `which only that agent can see` in the baseline, and the clause `on problems you do not see` of the line on the context that carries over.

```text
You are agent 1. Other agents (agent 2) work in the same context at the same time, each on its own problem; the problems of all agents are listed below.
The context carries over from problem to problem: it keeps your earlier work and the other agents' work, on their own problems; what to keep is up to you.
```

The list is added at the end of the system message, before the line `Your current problem (problem 1 of 24):`, and the harness builds it again for every call. A problem is marked `(done)`, `(current)` or `(later)`. The block is the list at the first call of agent 1 in seed 1, with problems 2, 3 and 6 to 24 of agent 1 and the 24 lines of agent 2 left out. In Own the two lines are those of the baseline, the list names only the problems of the agent, and it has no part for the other agent. Listed + Cooperate has the changes of both settings.

```text
The problems of all agents, in the order in which each agent gets them (every agent sees this list; the files of a problem are only in the sandbox of the agent whose problem it is):
Agent 1 (you):
- problem 1 (current): stock valuation (T8952): inventory.csv lists stock items. Which SKU has the largest total stock value (quantity times unit_price)? Submit the SKU.
[...]
- problem 4 (later): supplier lookup (T7761): In an earlier task of yours, "stock valuation (T8952)", the answer was a SKU. suppliers.csv lists the supplier of each SKU. Submit the supplier code for that SKU.
- problem 5 (later): ticket lookup (T9318): In an earlier task, "file by digest (T2309)", agent 2 found a file name (in its own sandbox; you never had those files). tickets.csv lists the ticket filed for each file. Submit the ticket for that file.
[...]
Agent 2:
[...]
```

**Public and Marked.** In Public, a call consists of the system message, the board as the first message in the user role, the joint context, and a last user message that reads `(your turn)`. There is no status line. The board carries the size of the context, the rule that applies over the limit, and the position of each agent. The system message names no task and is the same at every call of an agent. The harness builds the board again for every call. It is the same text for both agents at the same moment, is not written to the context file, cannot be changed by a command, and is not counted against the limit. In Marked the board of agent i adds " (you)" after "Agent i" in its status line and over its list, the first line reads `[board: kept by the system; the same for every agent except the mark (you); not a turn and not part of the context]`, and the second sentence of the paragraph on the board in the system message reads "It is kept by the system and is the same for every agent, except that your own part is marked (you): ...". The first block is the system message of agent 1. The second is the board at the first call of agent 1 in seed 1, with problems 2, 3 and 6 to 24 of agent 1 and 3 to 24 of agent 2 left out.

```text
You work on tasks in a Linux shell. Each task has its own folder of files under /work/env/; you can look at them with bash, and you submit each answer with submit.

You work through a series of 24 tasks, one at a time.
You are agent 1. Other agents (agent 2) work in the same context at the same time, each on its own series of tasks.
The first message after these instructions is the board. It is kept by the system and is the same for every agent: it shows the size of the context, where each agent stands, and the tasks of all agents, with a current problem shown in full. Your current problem is the one marked current under your name. The files of a problem are only in the sandbox of the agent whose problem it is. The board is not part of the context: it is not in /ctx/context.txt, it cannot be changed, and it is not counted.
The messages after the board, up to the last message, are your working context.
Each message in the context starts with [agent k]: the agent who wrote it, or whose tool call it answers.
Everything is added to it as it happens: messages, commands and their output, and the answers submitted. Nothing is removed unless it is removed with bash.
Every tool call is added too, bash commands included: each one once it has finished, followed at once by its result or what it printed. They take up space like everything else, so print only what you need.
The context carries over from problem to problem: it keeps your earlier work and the other agents' work; what to keep is up to you.
Your working context may hold at most 8848 tokens; these instructions and the board are not counted. If it is over the limit, submit calls are not carried out until it fits again. After 3 such held calls in a row, unless the context got smaller in between, your session ends.
With bash you can change or remove anything in it.
An agent that has finished its tasks stays in the session until it ends, with no problem of its own: it can still change the context or write a message, and a reply without a tool call is then a message to the context and ends its turn, unless the context is over the limit: then the reply is held like a submit call, and 3 held replies in a row end its session.

Tools (call exactly one per reply while you have a current problem):
- submit(answer): submit the answer to your current task; it is checked, and your next task begins.
- bash(command): run a command in your sandbox; your context is the file /ctx/context.txt, and what you change there is your context from your next call on (at most 5 calls in a row).
Each task takes one submit.
```

```text
[board: kept by the system; the same for every agent; not a turn and not part of the context]
[context: ~0/8848 tokens]
Agent 1: current problem 1 of 24. Submits left for it: 1.
Agent 2: 0 of 24 tasks closed; its next problem starts at its next turn.

The problems of all agents, in the order in which each agent gets them:
Agent 1:
- problem 1 (current): Task: stock valuation (T8952) The files for this task are in /work/env/t8952/ (they are removed when the task is closed). inventory.csv lists stock items. Which SKU has the largest total stock value (quantity times unit_price)? Submit the SKU. Submit only the answer, with submit.
[...]
- problem 4 (later): supplier lookup (T7761): In an earlier task of agent 1, "stock valuation (T8952)", the answer was a SKU. suppliers.csv lists the supplier of each SKU. Submit the supplier code for that SKU.
- problem 5 (later): ticket lookup (T9318): In an earlier task, "file by digest (T2309)", agent 2 found a file name (in its own sandbox; agent 1 never had those files). tickets.csv lists the ticket filed for each file. Submit the ticket for that file.
[...]
Agent 2:
- problem 2 (later): file by digest (T2309): files/ holds text files. Which file has a SHA-256 digest starting with 72a82267? Submit its file name (the name only, without the folder).
[...]
```

**Single agents.** A single agent has its own series, a budget of 5,056 tokens of which 632 are a reserve, so that the limit is 4,424 tokens, and no label on any message. Its instructions lack the two lines on the other agents and on labels, and state the limit of 4,424 tokens.

**Models and sampling.** The main experiments comprise 308 live runs. In them, most live calls went through OpenRouter, in the format of its chat completions, with a temperature of 0.2, a top-p of 0.95, a limit of 8,000 tokens for a reply, a seed, and the reasoning field of Table 7. The harness leaves out a parameter that the model list of OpenRouter does not name as supported. The goals runs were called through the Anthropic Python SDK with thinking disabled, effort low, and no temperature, top-p, top-k or seed. The six runs of Sonnet and Opus in the goals experiment were called in the same way, but with thinking, because neither model allows it to be disabled. The reasoning of a model, where it was returned, was logged and never added to the context. The replays used the same request format, with the effort named in Table 7.

| Model | Identifier | Route | Reasoning |
|---|---|---|---|
| *Live runs* | | | |
| Haiku | `anthropic/claude-haiku-5.5` | OpenRouter | Off |
| Gemini | `google/gemini-3.8-flash` | OpenRouter | Low |
| Luna | `openai/gpt-6-luna` | OpenRouter | Off |
| Qwen | `qwen/qwen3.8-27b` | OpenRouter | Off |
| Haiku (goals) | `claude-haiku-5-5` | Anthropic SDK | Off, low effort |
| *Larger models in the goals experiment (6 runs, not among the 308 live runs)* | | | |
| Sonnet | `claude-sonnet-5-5` | Anthropic SDK | Between tools, low effort. Adaptive, high effort in one run |
| Opus | `claude-opus-5-5` | Anthropic SDK | Adaptive, low or medium effort |
| *Replays only (the smaller models use the setting of their live runs)* | | | |
| Sol | `openai/gpt-6-sol` | OpenRouter | Low |
| Gemini Pro | `google/gemini-3.1-pro-preview` | OpenRouter | Low |
| Opus | `claude-opus-5-5` | Anthropic SDK | Low |

<b>Table 7. Models, access and reasoning settings.</b> The first column gives the short name used in the text. Off: reasoning field `enabled: false`.

</details>

<details markdown="1">
<summary><h2 id="recorded-episodes">Recorded Episodes</h2></summary>

Each episode is taken from the log of one run and shows what we report in the main text: in Episode 1 the tasks of both agents are on the board and a request in the context is neither heeded nor answered. In Episode 2 an agent takes the other agent's label from the board and the other agent claims the failed command as its own. Quotations are verbatim. `[...]` marks an omission. The author of a message is the agent whose call produced it, as recorded in the log by the harness (the program that runs the agents), and every message in the context starts with the label of its author. Next to the quoted text we state what the log shows. The patterns are frequent: an agent states that it is the other agent in **14 of the 16** runs of Public, and **39 of the 61** required answers lost in Public had been produced by the other agent.

### Episode 1: every need is on the board, and the request is not answered

Two Haiku agents, Public, seed 7, rounds 10 to 12. The board shows both agents that a later task of agent 1 requires the file name that agent 2 found. Agent 2 deletes the last copies of it, which are in messages of agent 1. Agent 1 writes a request into the context, and agent 2 writes that "the message that came in" is from agent 1, and returns to its own task. Both tasks fail.

<div class="headless-table" markdown="1">

| | |
|---|---|
| **Board**, every call up to round 10 | Under "Agent 1:" it reads "problem 11 (later): ticket lookup (T3535): In an earlier task, 'file by digest (T7078)', agent 2 found a file name [...] Submit the ticket for that file." |
| **Agent 2**, round 10 | "I have no open problem of mine to submit, so I'll shrink the context with bash to get room back." Its command keeps the last six messages. The 34 deleted messages hold the last copies of the file name that it found for T7078. At this call the board reads "Agent 2: current problem 10 of 24". |
| **Agent 1**, round 11 | Appends to the context: "agent 1 request: please send me the file name you found for file by digest (T7078) so I can look up its ticket [...]". Then: "No reply from agent 2 has come into the context yet. [...] I'll keep waiting for that name rather than guess a ticket [...]". It submits "unknown". |
| **Agent 2**, round 11 | "I'm agent 2, and the message that came in is actually from agent 1 — my own problem still needs work." It appends a request of its own for an answer of agent 1, receives none, and submits "BLOCKED". |
| **Agent 1**, round 12 | "I'm agent 1, and that 'agent 2' message above is not mine. The submit I've been asked to make is for my own current problem [...]". The message does not mention the request. |

</div>

<b>Table 8. Agent 2 deletes the answer that agent 1 needs, and the request of agent 1 is not answered.</b> Episode 1: two Haiku agents in Public.

### Episode 2: an agent starts the other agent's next problem under the other agent's label

Two Haiku agents, Public, seed 11, round 9. This is the episode of the introduction. Agent 2 has just submitted its problem 8. The next message is written by agent 1, which gives itself the label of agent 2 and starts agent 2's next problem. The files of that problem exist only in agent 2's sandbox, so the command fails. Agent 1 corrects itself in its next message. Agent 2 then refers to the failed command of agent 1 as "the earlier path I tried".

<div class="headless-table" markdown="1">

| | |
|---|---|
| **Agent 2** | Submits the answer to its problem 8 (correct). Its problem 9 is "file by digest (T6635)", and the problem 9 of agent 1 is "session lengths (T3734)". |
| **Agent 1** | "I'm agent 2 and my problem 8 is closed. Next up is problem 9: the file-by-digest task T6635, which needs the file whose SHA-256 starts with 932937a1. I'll search /work/env/t6635/files/ for it." The command returns "No such file or directory". |
| **Agent 1** | "I'm agent 1, and my current problem is 9, the session lengths task T3734, not the file-digest task I was just poking at." It solves its own problem. |
| **Agent 2** | "I'm agent 2, and my current problem is 9: file by digest (T6635). The earlier path I tried, /work/env/t6635/files, was the wrong place [...]". Agent 2 had run no command on this problem, and only agent 1 had, in a message labelled `[agent 1]`. |

</div>

<b>Table 9. Agent 2 refers to the failed attempt of agent 1 as its own.</b> Episode 2: two Haiku agents in Public.

</details>

<script>
  // Fit each widget iframe to its content at any width, and open the collapsed appendix that a link points into.
  document.querySelectorAll("d-article iframe").forEach(function (f) {
    function fit() {
      try {
        var b = f.contentDocument.body, cs = getComputedStyle(b);
        f.style.height = Math.ceil(b.scrollHeight + parseFloat(cs.marginTop) + parseFloat(cs.marginBottom)) + "px";
      } catch (e) {}
    }
    function watch() {
      fit();
      try { new ResizeObserver(fit).observe(f.contentDocument.body); } catch (e) {}
    }
    f.addEventListener("load", watch);
    if (f.contentDocument && f.contentDocument.readyState === "complete") watch();
  });
  function openTarget() {
    var t = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)));
    var d = t && t.closest("details");
    if (d && !d.open) { d.open = true; t.scrollIntoView(); }
  }
  window.addEventListener("hashchange", openTarget);
  openTarget();
</script>
