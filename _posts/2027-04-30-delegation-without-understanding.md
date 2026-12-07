---
layout: distill
title: Delegating Work Without Surrendering Understanding
description: As agents become more capable of completing work independently, how well do they support human understanding of that work? We argue that successful delegation should be evaluated not only by how much work an agent completes, but also by whether it preserves the understanding that users need to supervise that work and make decisions about it.
date: 2027-04-30
future: true
htmlwidgets: true

# Anonymize when submitting
authors:
  - name: Anonymous

# must be the exact same name as your blogpost
bibliography: 2027-04-30-delegation-without-understanding.bib

toc:
  - name: '1. When Doing and Understanding Come Apart'
  - name: '2. Successful Execution Does Not Guarantee Human Understanding'
  - name: '3. The Problem Predates Language Models'
  - name: '4. Autonomy Changes the Conditions for Understanding'
    subsections:
      - name: '4.1 More Work Does Not Necessarily Create More Common Ground'
      - name: '4.2 When Working Language Becomes Reporting Language'
      - name: '4.3 The Growing Burden of Understanding'
  - name: '5. We Measure the Agent, But What About the Human?'
    subsections:
      - name: '5.1 Evaluating the Work Is Not the Same as Evaluating Its Communication'
      - name: '5.2 Readable Does Not Necessarily Mean Understandable'
      - name: '5.3 From Evaluating Reports to Evaluating Understanding'
  - name: '6. Building Agents That Preserve Human Understanding'
    subsections:
      - name: '6.1 Better Reports Are a Starting Point'
      - name: '6.2 Understanding Should Be Maintained, Not Merely Reconstructed'
      - name: '6.3 More Information Is Not Always Better'
      - name: '6.4 Open Questions'
  - name: Conclusion
---

## 1. When Doing and Understanding Come Apart

Delegating a coding task to an AI agent changes both who performs the work and how the user comes to understand it. In an interactive workflow, users review responses and decide how to proceed as the task develops. An autonomous agent, by contrast, may inspect a codebase, modify files, resolve errors, and run tests between an initial instruction and a final report. The user receives the outcome without necessarily having participated in the process that produced it. This shift raises a question: as agents become more capable of completing work independently, how well do they support human understanding of that work?

Figure 1 illustrates three interaction patterns with different opportunities for human participation. In interactive assistance, users participate throughout the process, gradually building an understanding of the task as it progresses. In task-level delegation, much of the work takes place between human interactions. With long-horizon autonomous execution, users may ultimately encounter the results of an extended process in which they did not directly participate. Progress in execution does not necessarily entail a corresponding increase in the user's understanding.

{% include figure.liquid path="assets/img/2027-04-30-delegation-without-understanding/delegation_patterns.png" class="img-fluid" %}
<div class="caption">
    Figure 1: Three interaction patterns with different opportunities for human participation.
</div>

Communication takes on a different role under delegation. Active participation gives users opportunities to develop an understanding of the task as it unfolds. When execution is delegated, they rely more heavily on the agent's reports. Those reports must explain what was accomplished and provide the context needed to interpret the results, assess the decisions behind them, and identify remaining uncertainties. This understanding informs both the evaluation of completed work and decisions about what to do next.

We argue that successful delegation should be evaluated not only by how much work an agent completes, but also by whether it preserves the understanding that users need to supervise that work and make decisions about it.

## 2. Successful Execution Does Not Guarantee Human Understanding

Consider a coding agent tasked with repairing an evaluation pipeline and rerunning a set of failed experiments. After working independently, the agent returns a report stating that the configuration has been adjusted, the fallback mechanism has been patched, and all tests have passed. The report is concise and technically phrased. Yet the user may still struggle to answer basic questions: What exactly was wrong? What has changed? And what do the passing tests actually establish?

{% include figure.liquid path="assets/img/2027-04-30-delegation-without-understanding/report_example.png" class="img-fluid" %}
<div class="caption">
    Figure 2: A successful task can still produce an incomprehensible report.
</div>

The task may have been completed correctly, and every statement in the report may be accurate. The communication problem arises because information that is meaningful within the agent's execution context may depend on background unavailable to the reader.

Empirical studies have begun to examine this gap. Jiang et al. (2026) <d-cite key="jiang2026measuring"></d-cite> introduce *reply usability*, evaluating whether an agent's response can be interpreted using the information available to its requester. Of 480 replies generated by eight models from seven model families, 54% failed the usability assessment. Even the best-performing model had a failure rate of 30%. Common problems included references to materials unavailable to the user and labels that agents had introduced during their own execution.

A complementary study by Xu et al. (2026) <d-cite key="xu2026coding"></d-cite> examines how much task state—the state of a coding task's execution—can be recovered from an agent's reports. Across 37 coding tasks, model-based readers with access to the full execution context achieved a recovery rate of 92.7%, compared with 52.0% for those relying solely on user-facing reports. A substantial gap remained even at the final checkpoint of the 30 tasks whose fixes passed the hidden tests (91.9% versus 57.1%).

{% include figure.liquid path="assets/img/2027-04-30-delegation-without-understanding/task_state_recovery.png" class="img-fluid" %}
<div class="caption">
    Figure 3: Task-state recoverability from full execution context versus user-facing reports. Image source: Xu et al. (2026), Figure 1 <d-cite key="xu2026coding"></d-cite>.
</div>

These studies distinguish task completion from the communication needed to make completed work understandable. Successful execution alone does not establish that a report is accurate or that its intended reader can interpret it.

Neither study establishes that increasing autonomy necessarily reduces human understanding. Instead, they reveal a potential weakness in delegated workflows: limitations in the communication channel through which users try to reconstruct work they did not directly observe.

The implications of this communication gap extend beyond language models. Research on automation helps explain why understanding remains necessary even when people no longer perform the work themselves.

## 3. The Problem Predates Language Models

In her 1983 analysis of industrial automation, Lisanne Bainbridge described a tension between automating routine work and retaining human responsibility for intervention. As automated systems became more capable, human operators were increasingly relieved of routine work. Yet when something went wrong, they were still expected to intervene, diagnose the failure, and restore the system. The irony was that automation could deprive operators of the very experience they needed to perform these remaining responsibilities. Bainbridge called this phenomenon the *Ironies of Automation* <d-cite key="bainbridge1983ironies"></d-cite>.

In related work, Endsley and Kiris (1995) <d-cite key="endsley1995out"></d-cite> investigated a related phenomenon known as the *out-of-the-loop performance problem*. In an automated navigation task, reduced situation awareness was associated with slower decision-making when the automated system failed. Their findings suggested that the transition from actively processing information to passively receiving it played an important role. Automation changed not only what humans did, but also how they acquired and maintained their understanding of the task.

Software engineering offers a related account of the relationship between producing an artifact and understanding it. In *Programming as Theory Building* <d-cite key="naur1985programming"></d-cite>, Peter Naur (1985) argued that programming is not merely the production of code. It is also the construction of an understanding of how a problem is solved. From this perspective, writing software produces two outcomes: an executable artifact and a human understanding of that artifact. When we delegate programming to an agent, we may accelerate the production of the former without necessarily supporting the development of the latter.

Research on AI-assisted programming extends this concern to skill acquisition. In a randomized study involving 52 developers learning an unfamiliar Python library, Shen and Tamkin (2026) <d-cite key="shen2026ai"></d-cite> found that participants with AI assistance performed worse on subsequent assessments of conceptual understanding, code reading, and debugging. Learning outcomes also varied with interaction patterns: participants who actively sought explanations or asked conceptual questions tended to preserve their learning outcomes.

{% include figure.liquid path="assets/img/2027-04-30-delegation-without-understanding/skill_formation_patterns.png" class="img-fluid" %}
<div class="caption">
    Figure 4: AI interaction patterns and skill formation. Image source: Shen and Tamkin (2026), Figure 11 <d-cite key="shen2026ai"></d-cite>.
</div>

At the project level, Storey (2026) <d-cite key="storey2026technical"></d-cite> describes a related risk as *cognitive debt*: the gradual erosion of the shared understanding that allows a team to reason about and safely modify a software system. A project can accumulate working code while losing the collective knowledge needed to maintain it.

Situation awareness, skill acquisition, and collective understanding are distinct phenomena. Across these settings, however, a recurring concern is that the ability to produce an outcome and the ability to understand it may develop unevenly.

Language-model agents offer a potential means of addressing this problem through natural-language communication. They can describe their actions, provide accounts of their decisions, and explain the context behind their work. This capability could help preserve human understanding without requiring users to perform every step themselves.

Whether this capability supports oversight depends on the communication itself. **Can an agent make its work understandable to a user who did not participate in its execution?**

## 4. Autonomy Changes the Conditions for Understanding

<h3 id="4-1-more-work-does-not-necessarily-create-more-common-ground">4.1 More Work Does Not Necessarily Create More Common Ground</h3>

Colleagues working together on a project gradually develop a shared vocabulary. They might give an experiment a nickname, designate a particular configuration as the baseline, or use a few words to refer to a complex procedure. Communication becomes more efficient because both participants have helped establish what these expressions mean.

Psycholinguistics describes how such shared background supports communication. Clark and Brennan (1991) <d-cite key="clark1991grounding"></d-cite> describe *common ground* as the mutual knowledge, beliefs, and assumptions that support communication. Establishing and maintaining this shared background is a process known as *grounding*. Clark and Murphy (1982) <d-cite key="clark1982audience"></d-cite> also introduce *audience design*: speakers adapt their utterances to what their listeners already know.

Autonomous agents change the conditions under which common ground is established. During an extended period of execution, an agent may inspect hundreds of lines of code, discover unexpected dependencies, introduce new experiment names, and even revise its original plan. The user, meanwhile, may still be waiting for the final result. Although the agent's working context has expanded substantially, much of it has not become shared knowledge.

{% include figure.liquid path="assets/img/2027-04-30-delegation-without-understanding/common_ground.png" class="img-fluid" %}
<div class="caption">
    Figure 5: Shared context accumulation in interactive assistance and autonomous execution.
</div>

Establishing common ground is already a challenge for language models. Shaikh et al. (2024) <d-cite key="shaikh2024grounding"></d-cite> find that language models exhibit fewer grounding behaviors than humans, often responding as though shared understanding has already been established. More recently, Jones et al. (2026) <d-cite key="jones2026llms"></d-cite> show that humans and language-model agents can develop effective communicative conventions with partners of their own kind, yet struggle to establish equally effective conventions with each other.

We argue that autonomous execution compounds these communication difficulties: an agent must communicate across an information boundary that its own actions continually reshape.

<h3 id="4-2-when-working-language-becomes-reporting-language">4.2 When Working Language Becomes Reporting Language</h3>

An agent organizing a complex task may introduce identifiers to distinguish experiments, record notes to track intermediate results, and compress earlier interactions to continue working within a limited context window.

These practices support continued execution. For example, ReSum (Wu et al., 2025) <d-cite key="wu2025resum"></d-cite> uses periodic context summarization to support extended exploration beyond ordinary context-window limits. The resulting summaries provide compact representations of previous work for use during subsequent execution.

However, a representation that helps an agent continue working is not necessarily one that helps a human understand the work.

The two purposes impose different requirements: organizing information for continued execution and explaining it to someone who did not participate in that execution. This distinction does not establish that context compression causes incomprehensible reports. It does, however, motivate separating representations optimized for agents from explanations designed for human readers.

<h3 id="4-3-the-growing-burden-of-understanding">4.3 The Growing Burden of Understanding</h3>

Longer intervals between human interactions may increase the amount of work that users must reconstruct from reports.

Jiang et al. find that replies following three or more tool-calling turns fail their usability assessment 70% of the time, compared with 40% following one or two tool-calling turns and 48% without tool calls.

{% include figure.liquid path="assets/img/2027-04-30-delegation-without-understanding/failure_by_tool_turns.png" class="img-fluid" %}
<div class="caption">
    Figure 6: Reply usability failure rates by the number of preceding tool-calling turns. Image source: Jiang et al. (2026), Figure 3(b) <d-cite key="jiang2026measuring"></d-cite>.
</div>

Xu et al. (2026) <d-cite key="xu2026coding"></d-cite> provide a complementary observation: across four checkpoints in coding tasks, the absolute number of task-state facts unrecoverable from reports increases, although the normalized recovery gap does not increase monotonically.

The distinction between absolute information loss and a normalized recovery gap matters here. Extended execution may increase the amount of information users need to reconstruct without making each report proportionally less informative.

Delegation therefore redistributes cognitive effort rather than eliminating it altogether. Users spend less effort performing the work itself, but may need to spend additional effort interpreting results, reconstructing decisions, and checking whether the agent's conclusions are justified.

This possible divergence between task execution and human understanding raises a measurement question: which aspects of the gap do current agent evaluations capture?

## 5. We Measure the Agent, But What About the Human?

The evaluation-pipeline example illustrates the distinction. An agent may satisfy established performance criteria while leaving its user unable to explain why a solution was chosen, what the tests establish, or which uncertainties remain.

Detecting this problem requires specifying whose understanding, and which aspects of the work, an evaluation is intended to assess.

<h3 id="5-1-evaluating-the-work-is-not-the-same-as-evaluating-its-communication">5.1 Evaluating the Work Is Not the Same as Evaluating Its Communication</h3>

Agent benchmarks assess different aspects of performance. SWE-bench (Jimenez et al., 2024) <d-cite key="jimenez2024swebench"></d-cite>, for example, evaluates whether a model can resolve real-world software engineering issues. Its primary concern is the correctness of the resulting code changes. DeepResearch Bench (Du et al., 2025) <d-cite key="du2025deepresearch"></d-cite> evaluates research reports through reference-based quality assessment and citation evaluation.

These evaluations provide evidence about task outcomes and report quality. Neither property alone establishes whether users understand the work sufficiently to assess it and decide what to do next.

We distinguish four questions that are easily conflated:

- **Task success:** Did the agent accomplish the requested work?
- **Report faithfulness:** Does its report accurately reflect what happened?
- **Report readability:** Is the information presented clearly?
- **Human understanding:** Can the intended reader understand the results, their supporting evidence, and their limitations?

These properties are related. A report can be accurate without being understandable, and understandable without being accurate. Evaluating any one of these properties alone provides an incomplete account of successful communication.

<h3 id="5-2-readable-does-not-necessarily-mean-understandable">5.2 Readable Does Not Necessarily Mean Understandable</h3>

Evidence from plain language summarization illustrates this distinction. In a study involving 150 participants, Guo et al. (2025) <d-cite key="guo2025llm"></d-cite> found that readers rated LLM-generated medical summaries similarly to human-written summaries, yet demonstrated better comprehension after reading the human-written versions.

Similarly, Cachola et al. (2025) <d-cite key="cachola2025evaluating"></d-cite> show that widely used readability metrics correlate poorly with human readability judgments. Language-model evaluators perform better in their study, particularly when accounting for the background knowledge required to understand a text.

These studies concern summarization rather than autonomous agents, but they illustrate a broader measurement distinction: assessments of a text's quality are not equivalent to assessments of what its reader understands.

This distinction is especially relevant in agentic workflows. A report may use ordinary words, short sentences, and a clear structure while still relying on information its intended reader has never encountered. Conversely, a technically dense report may be entirely appropriate for a reader who shares the relevant background.

<h3 id="5-3-from-evaluating-reports-to-evaluating-understanding">5.3 From Evaluating Reports to Evaluating Understanding</h3>

The reply-usability and task-state recovery frameworks discussed earlier begin to address this distinction. Jiang et al. evaluate responses from the requester's informational position; Xu et al. examine what information about an agent's work remains recoverable from its reports.

These approaches orient evaluation towards the reader, but information recoverability, reply usability, and human understanding remain distinct constructs. A reader may be able to recover individual facts without understanding how those facts relate to one another or what they imply for a subsequent decision.

We suggest that evaluation should also consider the cognitive effort required to obtain this understanding. How much additional explanation does a user need? How often must they return to earlier messages or inspect execution records? Can they distinguish established results from unresolved questions?

As agents become more autonomous, assessing their outputs remains necessary, while assessing what users understand may become equally important. Evaluation should therefore extend beyond the agent alone to encompass the human–agent collaboration as a whole.

## 6. Building Agents That Preserve Human Understanding

<h3 id="6-1-better-reports-are-a-starting-point">6.1 Better Reports Are a Starting Point</h3>

Jiang et al. (2026) <d-cite key="jiang2026measuring"></d-cite> show that explicit requirements for agent replies reduce usability failures from 52% to 43%. Having a secondary model rewrite the default replies instead reduces the failure rate from 52% to 36%, an improvement also confirmed through blinded human annotation.

{% include figure.liquid path="assets/img/2027-04-30-delegation-without-understanding/reply_interventions.png" class="img-fluid" %}
<div class="caption">
    Figure 7: Improving reply usability through explicit instructions and rewriting. Image source: Jiang et al. (2026), Figure 4(a) <d-cite key="jiang2026measuring"></d-cite>.
</div>

These results suggest that reply usability can improve without modifying the underlying execution process, although substantial failures remain after intervention.

Moreover, improving a report after execution does not necessarily recover every piece of context that would have helped the user understand the work. Some decisions may no longer be represented in the agent's accessible context, while others may require clarification from the user rather than further explanation from the agent.

Improving the final report is one opportunity to support understanding; communication during execution offers another.

<h3 id="6-2-understanding-should-be-maintained-not-merely-reconstructed">6.2 Understanding Should Be Maintained, Not Merely Reconstructed</h3>

Another approach is to treat communication as an ongoing part of agent execution rather than as a final delivery step.

Evidence from interactive software engineering suggests that communication can improve the execution process itself. Vijayvargiya et al. (2026) <d-cite key="vijayvargiya2026ambig"></d-cite> introduce Ambig-SWE to study how agents handle underspecified programming tasks. They find that interaction with users can substantially improve performance when essential information is missing, although models struggle to recognize when clarification is necessary.

The timing of communication matters. Frequent interruptions can undermine the benefits of delegation, whereas communication at consequential decision points can address changes to the user's goals, assumptions, or interpretation of the outcome.

Such communication might include explaining why an original plan has changed, identifying an unexpected constraint, or distinguishing a provisional finding from a verified result.

This approach would move some communication from the end of the task to the moments when shared understanding can still be established.

{% include figure.liquid path="assets/img/2027-04-30-delegation-without-understanding/maintaining_understanding.png" class="img-fluid" %}
<div class="caption">
    Figure 8: From end-of-task reporting to delegation that maintains shared understanding.
</div>

<h3 id="6-3-more-information-is-not-always-better">6.3 More Information Is Not Always Better</h3>

Exposing more of an agent's execution process may make additional information available without ensuring that users can use it effectively.

Grunde-McLaughlin et al. (2026) <d-cite key="grunde2026overseeing"></d-cite> investigate interfaces for overseeing computer-use agents without constant monitoring. Their proposed interface reduced the time participants spent identifying errors and increased their confidence, but did not meaningfully improve the accuracy of their final judgments.

Information availability, ease of inspection, and judgment accuracy are therefore separate outcomes to assess.

Nor does effective oversight require understanding every detail of a delegated task. Much of the value of automation comes from allowing people to work at a higher level of abstraction. Requiring users to reconstruct every tool call or implementation decision would defeat this purpose.

The goal should therefore be to ensure that the information users have is appropriate to their responsibilities. A researcher may not need to know how every experiment was scheduled, but should understand what conclusions the experimental evidence supports. A developer may not need to inspect every intermediate edit, but should understand the assumptions and limitations of a change they are about to deploy.

The design challenge is to make information understandable in relation to a user's responsibilities and the decisions they need to make.

<h3 id="6-4-open-questions">6.4 Open Questions</h3>

The research reviewed here leaves several questions about the relationship between agent autonomy and human understanding unresolved.

- **Does greater autonomy increase the cost of understanding?** Extended execution may increase the amount of context that users need to reconstruct, but more capable agents may also become better at communicating that context. The relationship need not be monotonic.
- **What understanding should be preserved?** Users differ in their expertise, responsibilities, and reasons for delegating work. Which aspects of understanding are necessary for meaningful oversight, and which can safely remain abstracted away?
- **When should agents communicate?** Can agents recognize when establishing shared understanding is more valuable than continuing independently, without imposing unnecessary interruptions?
- **Can local communication failures accumulate into cognitive debt?** A single unclear report may be resolved through a follow-up question. Whether repeated failures gradually undermine users' understanding of an entire project remains an open question.
- **How should we evaluate delegation that preserves understanding?** Beyond task completion and report quality, can evaluations capture what users actually understand, how much effort they invest in understanding it, and whether that understanding supports informed decisions?

Together, these questions define a research agenda for agents that expand what humans can accomplish while preserving their capacity to reason about and evaluate the resulting work.

## Conclusion

Delegated execution places users in the position of assessing work they did not directly perform or observe.

The code may function correctly, the experiments may be complete, and the report may be accurate, while the user's understanding has not advanced alongside execution.

This tension connects agent systems to longstanding concerns in automation. Language-model agents also offer a potential means of addressing those concerns through explanation and the establishment of shared understanding. Realizing that potential requires treating communication as part of successful delegation.

Greater autonomy need not diminish human understanding, and meaningful oversight need not involve participation in every technical decision. Preserving the understanding required for human judgment should nevertheless be an explicit objective in the design and evaluation of autonomous agents.

Progress in AI agents is often measured by how much work they can perform independently. An equally important question is whether humans can continue to understand the work they no longer perform themselves.

We should be able to delegate execution while retaining our understanding of the work.
