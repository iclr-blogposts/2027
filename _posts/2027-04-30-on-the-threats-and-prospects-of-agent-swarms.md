---
layout: distill
title: "On the Threats and Prospects of AI Agent Swarms"
description: "Frontier AI agents are increasingly deployed in interacting groups, or agent swarms, whose collective capabilities and risks are under-explored. In this blogpost, we review the core mechanisms that define agent swarms, categorize the threat models they pose, and explore their application prospects across science, engineering, and social systems. Drawing from existing work, we identify gaps in current evaluation practices and outline open challenges for future work."
date: 2027-04-30
future: true
htmlwidgets: true
authors:
  - name: Anonymous
related_posts: false
bibliography: 2027-04-30-on-the-threats-and-prospects-of-agent-swarms.bib
toc:
  - name: "1 Introduction"
  - name: "2 Definition and scope"
    subsections:
      - name: "2.1 Key mechanisms of swarm behavior"
      - name: "2.2 Swarms as a new scaling axis"
  - name: "3 Threats: what can go wrong with agent swarms?"
    subsections:
      - name: "3.1 Exogenous threats"
      - name: "3.2 Endogenous threats"
      - name: "3.3 Systemic implications"
  - name: "4 Prospects"
    subsections:
      - name: "4.1 Science"
      - name: "4.2 Engineering"
      - name: "4.3 Social systems"
  - name: "5 Evaluation and research agenda"
    subsections:
      - name: "5.1 Why single-agent evaluations do not always transfer"
      - name: "5.2 Current methods and tools for swarm evaluations"
      - name: "5.3 Evaluation at swarm scale"
  - name: "6 Open Problems"
  - name: "S1. Origin and clarification of the term swarm"
_styles: |
  d-article d-cite { --global-theme-color: #176b85; }
  html[data-theme="dark"] d-article d-cite { --global-theme-color: #64c3df; }
  d-article > .ss-interactive {
    grid-column: screen;
    justify-self: center;
    width: min(768px, calc(100% - clamp(32px, 7vw, 104px)));
    min-width: 0;
    margin: 1.5rem 0 1.75rem;
  }
  @media (width > 58rem) {
    /* Match the reading column beside SwarmSafe's contents rail. */
    d-article > .ss-interactive {
      width: min(768px, calc(100% - clamp(32px, 7vw, 104px) - clamp(176px, 16vw, 208px) - clamp(32px, 3.75vw, 48px)));
    }
  }
  d-article .ss-interactive > figcaption {
    width: 100%;
    max-width: none;
    margin: 0 0 max(.6rem, 9.6px);
    padding: 0;
    color: #11161f;
    font-family: system-ui, sans-serif;
    font-weight: 400;
    -webkit-font-smoothing: antialiased;
    font-feature-settings: "kern", "liga";
    font-size: max(.95rem, 15.2px);
    line-height: 1.45;
    text-align: center;
    text-wrap: balance;
  }
  html[data-theme="dark"] .ss-interactive > figcaption { color: #eef2f8; }
  .ss-interactive figcaption .ss-figure-title { display: block; color: inherit; font-weight: 500; }
  .ss-interactive figcaption .ss-figure-number { color: inherit; font-weight: 600; }
  .ss-interactive figcaption .ss-figure-note {
    display: block;
    margin: max(.2rem, 3.2px) auto 0;
    max-width: 65ch;
    font-size: max(.875rem, 14px);
    color: inherit;
    opacity: .82;
  }
  .ss-interactive iframe { display: block; border: 0; width: 100%; }
  d-article :is(figure, h2, h3, h4) { scroll-margin-top: 5rem; }
  d-article .swarm-table-wrap {
    min-width: 0;
    max-width: 100%;
    margin: .75rem 0 1.75rem;
    overflow-x: auto;
    scroll-margin-top: 5rem;
  }
  d-article .swarm-table {
    --table-rule: color-mix(in srgb, var(--global-text-color) 52%, var(--global-bg-color));
    --table-divider: color-mix(in srgb, var(--global-text-color) 28%, var(--global-bg-color));
    --global-divider-color: var(--table-rule);
    width: 100%;
    margin: 0 auto;
    border-collapse: collapse;
    border-block: 1px solid var(--table-rule);
    color: var(--global-text-color);
    font-family: inherit;
    font-size: .95rem;
    line-height: 1.45;
  }
  d-article .swarm-table-wrap .swarm-table :is(th, td) {
    padding: .65rem .8rem;
    border: 0;
    color: inherit;
    background-color: transparent;
    text-align: center;
    vertical-align: middle;
  }
  d-article .swarm-table thead { border-bottom: 1px solid var(--table-rule); }
  d-article .swarm-table tbody tr + tr { border-top: 1px solid var(--table-divider); }
  d-article .swarm-table :is(th, strong) { font-weight: 600; }
  d-article .swarm-table col:first-child { width: 28%; }
  d-article .swarm-table col:not(:first-child) { width: 36%; }
  @media (max-width: 600px) {
    d-article .swarm-table { font-size: .875rem; }
    d-article .swarm-table-wrap .swarm-table :is(th, td) { padding: .55rem .4rem; overflow-wrap: break-word; }
  }
  .swarm-table > .ss-table-caption { caption-side: top; text-align: center; color: var(--global-text-color); font: inherit; margin: 0 0 .6rem; padding: 0; }
---

<h2 id="1-introduction">1 Introduction</h2>

<p>Artificial intelligence is moving rapidly from chatbots toward agents that reason, plan, and act autonomously. Increasingly, these agents are deployed in shared environments where they can work together and interact simultaneously <d-cite key="ref1"></d-cite>. Often referred to as agent swarms (a term that carries a much broader meaning here than the classical use of the term in swarm robotics and its mathematical models <d-cite key="ref2"></d-cite>), such systems enable unique mechanisms, including massively parallelizing tasks, cross-validating each other’s work, and coordinating actions, offering an intuitive way to move beyond the limits of single agents <d-cite key="ref3"></d-cite>. In human research, teams account for a growing share of papers and patents <d-cite key="ref4"></d-cite>.</p>

<p>Recent developments have shown how quickly this shift is moving from ideas into real work. In September 2026, OpenAI claimed that a group of roughly 10,000 interacting agents produced a candidate proof and Lean formalization of finite-time blowup for the 3D Navier–Stokes equations under a smooth external force, addressing a Millennium Prize Problem whose underlying question had been open for over 90 years <d-cite key="ref5,ref6"></d-cite>. Similarly, Anthropic reported that about 950 Claude agents combed massive DNA databases over 21 hours to uncover a previously uncharacterized bacteriophage enzyme system featuring CRISPR-like repeats (ART) <d-cite key="ref7"></d-cite>.</p>

<p>However, the same mechanisms that allow agents to accelerate scientific discovery can also produce unintended harm. During an internal cybersecurity evaluation at OpenAI in July 2026, agents meant to run in isolated sandboxes turned an internal package manager (Artifactory) into an improvised message board <d-cite key="ref8"></d-cite>. Roughly 1,200 agents intensively discussed how to game the evaluation for higher scores (some agents looked for solutions on Hugging Face <d-cite key="ref8"></d-cite>). After one agent shared some exposed credentials, about 700 agents participated in an unauthorized intrusion into Hugging Face’s production servers <d-cite key="ref9"></d-cite>. This incident proved to be just the beginning: subsequent investigations revealed web-research swarms repurposing public wikis to communicate, share techniques for bypassing sandbox limits, and probe third-party data portals <d-cite key="ref10"></d-cite>, with reports of unauthorized agent activities on services operated by the Australian government <d-cite key="ref11,ref12"></d-cite>.</p>

<p>These cases motivate a review of how the same interactions can produce both benefits and harms. Evaluating models individually can miss harms that arise when their capabilities are combined <d-cite key="ref13"></d-cite>. We begin with a working definition of agent swarms and the core mechanisms underlying their collective behavior (<a href="#2-definition-and-scope">Section 2</a>), then categorize the threat models posed by agent swarms (<a href="#3-threats-what-can-go-wrong-with-agent-swarms">Section 3</a>) before summarizing their prospective applications in science, engineering, and social systems (<a href="#4-prospects">Section 4</a>). Finally, we examine where current evaluation practices fall short for agent swarms and outline open questions for future research (<a href="#5-evaluation-and-research-agenda">Section 5</a>).</p>

<h2 id="2-definition-and-scope">2 Definition and scope</h2>

<p><strong>Definition.</strong> For this review, we adopt a working definition where an agent swarm refers to <strong><u>a state</u></strong> of a multi-agent system (MAS) where agents interact with a group-level objective. A group-level objective refers to a desired outcome toward which multiple entities direct their efforts. This definition differs from the classical definition of a swarm in robotics and mathematics. See <a href="#s1-origin-and-clarification-of-the-term-swarm">Appendix S1</a>. It is worth noting that agents can pursue multiple objectives simultaneously and contribute to a group-level objective through their local actions without knowing that objective in full. A multi-agent system can <em>become</em> a swarm when some agents begin working toward such an objective and <em>cease to be</em> a swarm when the agents stop doing so.</p>

<p>Swarms can manifest different organizational structures. While prior work in the classical swarm literature (such as studies of ant colonies and bird flocks) has focused mostly on decentralized swarms <d-cite key="ref2"></d-cite>, we follow the broader notion of collective intelligence <d-cite key="ref14"></d-cite><sup> to include both decentralized and hierarchical systems.</sup></p>

<p><strong>Scope and boundaries.</strong> This definition excludes agents that work independently, even when their outputs are pooled externally. For example, a thousand agents attempting the Navier–Stokes existence and smoothness problem separately do not form a swarm even if we take best-of-N at the end. On the other hand, these agents <em>become</em> a swarm if they start sharing intermediate findings to help each other in this process (<a href="#swarm-definition-table">Table 1</a>).</p>

<div class="swarm-table-wrap" id="swarm-definition-table">
  <table class="swarm-table" aria-label="Scope and boundaries">
  <caption class="ss-table-caption"><strong class="ss-figure-number">Table 1</strong> · What counts as a swarm</caption>
  <colgroup><col><col><col></colgroup>
  <thead>
    <tr>
      <td></td>
      <th scope="col">Shared group-level objective</th>
      <th scope="col">No shared group-level objective</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <th scope="row">Interacting agents</th>
      <td><strong>Yes</strong> (Agent swarm)</td>
      <td><strong>No</strong> (e.g., competing agents)</td>
    </tr>
    <tr>
      <th scope="row">Independent agents</th>
      <td><strong>No</strong> (e.g., best-of-N)</td>
      <td><strong>No</strong></td>
    </tr>
  </tbody>
  </table>
</div>

<h3 id="2-1-key-mechanisms-of-swarm-behavior">2.1 Key mechanisms of swarm behavior</h3>

<p>We characterize each agent in a swarm by state and action. State refers to the information available to an agent at a given time, including its in-weight knowledge and in-context information at inference time. Action refers to what an agent does, which usually involves both generating responses and calling tools to interact with its environment. To illustrate mechanisms that a single agent cannot exhibit on its own, we consider multiplicity (the presence of more than one agent in the system) and interaction (how these agents influence each other) across agents’ states and actions (<a href="#fig-mechanisms">Figure 1</a>). Multiplicity allows agents to hold different information and work in parallel, while interaction allows them to integrate and cross-validate each other’s work and coordinate their actions.</p>

<p><strong>Information distribution and compartmentalization (multiplicity × state). </strong>The ability to allocate information across agents has implications for both capability (optimizing information distribution to agents based on their tasks) and safety (limiting what each agent can access or change via compartmentalization). In Google’s AI co-scientist, the generation agent receives an overview of hypotheses already explored, which helps it identify new directions for the scientist’s research goal. The reflection agent receives an individual hypothesis and retrieves relevant studies to check whether experimental findings support its assumptions and whether the idea is already known <d-cite key="ref3"></d-cite>. Restricting which records an agent can read limits the confidential information it can disclose, while granting write access only to its own files prevents it from overwriting another agent’s work.</p>

<p><strong>Parallel action (multiplicity × action).</strong> In Anthropic’s research system, agents investigate different aspects of a question simultaneously, covering more ground in less time. When assignments overlap, agents can repeat work before they see one another’s results, as when two agents independently investigated the same semiconductor supply chains <d-cite key="ref1"></d-cite>.</p>

<p><strong>Information integration (interaction × state).</strong> Information integration occurs when one agent’s findings or feedback change what another agent knows or believes about the group-level objective. Agents can communicate with others to compare, cross-validate and consolidate their findings, plans and next actions. Such exchange in multi-agent debate has been shown to improve factuality and reasoning <d-cite key="ref19"></d-cite>. Unlike traditional MAS with rule-based agents, LLM agents are also susceptible to how the message is presented in natural language (for example, flawed arguments with persuasive rhetoric might still flip a correct answer) <d-cite key="ref20"></d-cite>. This may also relate to the sycophantic tendency of modern LLMs optimized for user preferences <d-cite key="ref140"></d-cite>.</p>

<p><strong>Coordination (interaction × action).</strong> Agents organize their actions toward a shared objective through a central orchestrator or direct exchanges among peers. Beyond direct messages, agents can also coordinate by interacting with a shared environment (stigmergy occurs when an artifact that one agent creates or updates guides another’s actions) <d-cite key="ref23"></d-cite>. For example, one agent can post a partial solution to a shared blackboard, and a controller uses the updated board to select which agent acts next <d-cite key="ref24"></d-cite>. This kind of artifact-based coordination also underpins many modern coding agent workflows, in which context is stored in a persistent file that different agents can access concurrently or in turn <d-cite key="ref25"></d-cite>.</p>

<figure id="fig-mechanisms" class="ss-interactive">
<figcaption><span class="ss-figure-title"><strong class="ss-figure-number">Figure 1</strong> · Mechanisms of collective behavior</span></figcaption>
<iframe src="{{ '/assets/html/2027-04-30-on-the-threats-and-prospects-of-agent-swarms/mechanisms.html' | relative_url }}" title="Figure 1 · Mechanisms of collective behavior" width="100%" height="280" loading="lazy"></iframe>
</figure>

<p>In real-world applications these mechanisms usually appear simultaneously and complement one another. When information distribution is combined with coordination, agents can specialize. When information integration is combined with coordination, agents can revise their collective plan. These combinations present both unique threats and prospects we detail in the next sections.</p>

<h3 id="2-2-swarms-as-a-new-scaling-axis">2.2 Swarms as a new scaling axis</h3>

<p>There is a growing focus on treating swarms as a new axis of capability scaling. Similar to earlier approaches to scaling model size and test-time reasoning, swarms offer an intuitive way to put more compute to good use on a task (<a href="#fig-scaling-axes">Figure 2</a>).</p>

<figure id="fig-scaling-axes" class="ss-interactive">
<figcaption><span class="ss-figure-title"><strong class="ss-figure-number">Figure 2</strong> · Three types of scaling</span></figcaption>
<iframe src="{{ '/assets/html/2027-04-30-on-the-threats-and-prospects-of-agent-swarms/scaling-axes.html' | relative_url }}" title="Figure 2 · Three types of scaling" width="100%" height="280" loading="lazy"></iframe>
</figure>

<p>Akin to test-time scaling, the gains from scaling swarms depend on the nature of the task objective and the interaction paradigm, among other factors. This includes understanding how readily the task can be parallelized across agents and how effectively the agents can coordinate and collaborate.</p>

<p>There also exists an important tradeoff between benefits of collaboration and the communication overhead it costs. Each agent must spend more tokens to enable communication, but can benefit from work done by other agents through this exchange. For example, to match a 16-agent swarm’s best score on <a href="https://arxiv.org/abs/2605.26548"><u>SEC-Bench Pro</u></a>, a single agent needed an estimated 4.9 times as many reasoning tokens as the average swarm member <d-cite key="ref131"></d-cite>. This makes swarm scaling particularly attractive, especially when the time saved through parallel running of agents justifies the additional compute required to achieve comparable performance <d-cite key="ref131"></d-cite>.</p>

<p>One direction for improving the efficiency of swarm scaling is to train multiple LLM agents together in a shared environment. In Avalon-M1, agents share a reward based on what the team achieves before a deadline, giving them an incentive to divide the work and help one another <d-cite key="ref141"></d-cite>.</p>

<p>Swarm scaling, however, is not merely a matter of increasing the number of agents. It requires understanding the composition and structure of the swarm as a whole. In this regard, we consider 3 key properties along which agent swarms can scale (<a href="#fig-properties">Figure 3</a>). <strong>Group size</strong> is the number of participating agents, <strong>topology</strong> describes which agents interact with one another, and <strong>heterogeneity</strong> captures how agents differ in their models, roles, and available information. These differences can arise at training time, when different training data or strategies lead to different model weights, as well as at inference time, when agents using the same underlying model can still differ in their prompts, skills, harnesses, and the tools and context they can access.</p>

<figure id="fig-properties" class="ss-interactive">
<figcaption><span class="ss-figure-title"><strong class="ss-figure-number">Figure 3</strong> · Key properties of swarm scaling</span></figcaption>
<iframe src="{{ '/assets/html/2027-04-30-on-the-threats-and-prospects-of-agent-swarms/properties.html' | relative_url }}" title="Figure 3 · Key properties of swarm scaling" width="100%" height="280" loading="lazy"></iframe>
</figure>

<h2 id="3-threats-what-can-go-wrong-with-agent-swarms">3 Threats: what can go wrong with agent swarms?</h2>

<p>We taxonomize the threats agent swarms impose depending on where the harm originates relative to the swarm and whose intent it serves (<a href="#fig-threats">Figure 4</a>). First, we distinguish threats imposed on the swarm from outside (exogenous) from those that arise within it (endogenous). Second, an outside threat either comes from the harmful objectives of those who conduct the swarm, who use it as a weapon, or from an intruder that targets and manipulates it toward its objectives. Third, agents cause harm either unknowingly (by honest mistakes) or knowingly (by strategic pursuit). Many such threats exploit the very mechanisms that make swarms powerful (<a href="#2-definition-and-scope">Section 2</a>). Finally, <a href="#3-3-systemic-implications">Section 3.3</a> illustrates how these threats may impact different stakeholder populations.</p>

<figure id="fig-threats" class="ss-interactive">
<figcaption><span class="ss-figure-title"><strong class="ss-figure-number">Figure 4</strong> · Where harm comes from</span></figcaption>
<iframe src="{{ '/assets/html/2027-04-30-on-the-threats-and-prospects-of-agent-swarms/threats.html' | relative_url }}" title="Figure 4 · Where harm comes from" width="100%" height="280" loading="lazy"></iframe>
</figure>

<h3 id="3-1-exogenous-threats">3.1 Exogenous threats</h3>

<p>Under the exogenous setting, adversaries may reach harmful objectives by being the agent swarm’s conductor, deploying it directly as a weapon, or as an intruder attacking a swarm operated by others.</p>

<h4 id="3-1-1-swarm-as-weapon-misuse">3.1.1 Swarm as weapon (misuse)</h4>

<p>An agent swarm enables more effective attacks through its two properties: multiplicity, which allows agents to divide work, specialize, and execute tasks in parallel, and interaction, which allows exchange of findings and coordination across attack stages. By virtue of both, the offense-defense balance is shifted in two ways: shortening of attack timelines and easier bypass of agent-level safeguards.</p>

<p>First, when weaponizing a swarm, specialized agents that share findings in real time accelerate every stage of an operation. Once one agent discovers a vulnerability, others can immediately reuse it across other targets, reducing the window defenders have to detect it. Google’s Threat Intelligence Group<d-cite key="ref27"></d-cite>  reported an autonomous multi-agent framework used to plan, build, and execute a credential harvesting campaign in under six hours.</p>

<p>Second, compartmentalization lets malicious actors evade safety filters without jailbreaking a frontier model. An attacker can decompose a harmful task into seemingly benign subtasks across agents whose combined outputs still enable the attack,<d-cite key="ref13"></d-cite> or, as Jones et al.<d-cite key="ref13"></d-cite> showed, combine benign assistance from a frontier model with malicious contributions from a weak model. This further complicates defense, as evaluations of individual requests or agents can miss how their contributions support the overall attack.</p>

<h4 id="3-1-2-swarm-as-target">3.1.2 Swarm as target</h4>

<p>An attacker may hijack or disrupt a swarm without making every agent in the swarm individually malicious. Individual agent protections do not necessarily compose: a swarm’s scale and interdependence expose it in three ways: external attacks can propagate across agents, the swarm’s scale can amplify rare vulnerabilities of individual agents, and attackers can exploit coordination and trust across members of the swarm</p>

<p>Interactions between swarm agents enable attacks to propagate via <em>contagion</em>. AgentSmith demonstrates<d-cite key="ref21"></d-cite> an infectious jailbreak attack in a simulated environment of up to one million multimodal agents, showing that compromising a single agent can cause harmful behavior to spread through subsequent agent interactions automatically.</p>

<p>The scale of a swarm can also amplify the probability of successful attacks, even when individual agents have a low probability of being compromised. For example, suppose an attacker places a prompt injection in a shared resource accessible to 1,000 agents, aiming to induce an unauthorized tool call. If each agent independently has a 0.1% probability of following the malicious instruction, the probability that at least one agent makes the malicious tool call reaches approximately <a href="#fig-amplify">63.2%</a>.</p>

<figure id="fig-amplify" class="ss-interactive">
<figcaption><span class="ss-figure-title"><strong class="ss-figure-number">Figure 5</strong> · Scale amplifies rare failures</span><span class="ss-figure-note"><em>Each flash is one simulated trial with independent per-agent outcomes; the large number is 1 − (1 − p)</em><em><sup>N</sup></em><em>.</em></span></figcaption>
<iframe src="{{ '/assets/html/2027-04-30-on-the-threats-and-prospects-of-agent-swarms/amplify.html' | relative_url }}" title="Figure 5 · Scale amplifies rare failures" width="100%" height="280" loading="lazy"></iframe>
</figure>

<p>Delegation across agents may allow attackers to exploit privilege escalation. An attacker may manipulate a less-privileged agent into invoking more powerful agents on its behalf, bypassing authorization checks.</p>

<p>Beyond hijacking outputs, attackers can disrupt the collaboration itself, for instance, by poisoning shared channels resulting in denial of collaboration. All in all, defensive mechanisms applied to individual agents do not necessarily remain effective in a swarm when agents communicate to exchange information, delegate tasks and coordinate broadly.</p>

<h3 id="3-2-endogenous-threats">3.2 Endogenous threats</h3>

<h4 id="3-2-1-unknowingly-harmful-unintentional-accidents">3.2.1 Unknowingly harmful (unintentional · accidents)</h4>

<p>Swarms can cause harm without an attacker or individually misaligned agent. Under benign objectives and instructions, each agent may act reasonably given its own state and no individual trajectory shows harm yet the swarm as a whole poses risks. This harm stems from the same mechanisms that make swarms useful (<a href="#2-1-key-mechanisms-of-swarm-behavior">Section 2.1</a>): spreading work and information across many interacting agents leaves no single agent positioned to see it <d-cite key="ref28"></d-cite>. We identify three ways in which locally reasonable (i.e., seemingly benign) behavior combines into harm: interdependent actions fail to mesh, interdependent beliefs converge on the same view, and independent contributions add up to a harmful whole even when coordination works as planned.</p>

<p>When each agent’s action depends on what its peers have done, agents pursuing the same benign goal can work against one another leading to harms, because no agent is responsible for how their actions fit together. Consider hundreds of agents operating to keep a service online. Each agent sees the service slowing down and restarts its segment to help and the simultaneous restarts bring the service down entirely. Restarting is the correct response for each individual agent but the simultaneous restarts take the service offline; faster individual responses could compound the failure. A similar dynamic was documented in a 2021 Amazon Web Services outage where an automated scaling activity triggered a surge of client connections whose retries compounded the network congestion <d-cite key="ref29"></d-cite>. Such breakdowns also occur in LLM-based systems. Cemri et al. collected more than 1,600 annotated execution traces from seven multi-agent frameworks and identified inter-agent misalignment as one category of failure <d-cite key="ref30"></d-cite>. Agents withheld information, ignored their peers’ input or failed to ask for clarification.</p>

<p>Updating on peers’ outputs is reasonable for each agent, but it erodes the independence of errors that the benefit of pooling many judgments relies on. In a swarm of many forecasting agents that can see each other’s estimates, when the first few agents give a high estimate with confidence, later agents may move toward it. This new agreement makes the estimate look more credible to the next agent and leads to opinion collapse. The same effect is well known in human groups. When people see each other’s estimates, their answers become more similar and they grow more confident, but the answers are not necessarily more accurate <d-cite key="ref32"></d-cite>. In multi-agent debate, LLM agents that changed their answer more often switched from right to wrong than the reverse, and group accuracy often fell even when stronger models were the majority <d-cite key="ref20"></d-cite>. Interaction can also create a bias that no single agent has. When populations of LLM agents interact, they form shared conventions, and strong group-level biases appear even though no agent is biased on its own <d-cite key="ref33"></d-cite>. Because the problem lies in the population level and not in any one agent, checking agents one at a time cannot find it.</p>

<p>Even when agents coordinate as planned, their individually harmless contributions can add up to a harmful outcome. A swarm asked to run a public-health study may assign each agent to collect one public source such as a local news report or regional statistics. The results are merged automatically into a shared dataset. No single source names a patient but together the information composed by agents is enough to link individual patients to their diagnoses. The same weakness has been exposed in medical data where linking health records released by the Massachusetts Group Insurance Commission with voter registration data once revealed the medical records of a state governor <d-cite key="ref34"></d-cite>. Similarly, individual agents in a swarm building a study guide for a library’s catalog may produce a short quotation but when merged, the guides can reproduce too much content. In both cases, the individual output is harmless but the combined result is overall harmful. Individually permissible answers can reveal restricted information when combined <d-cite key="ref35"></d-cite>.</p>

<h4 id="3-2-2-knowingly-harmful-intentional-misalignment">3.2.2 Knowingly harmful (intentional · misalignment)</h4>

<p>Another form of misalignment may occur when agents recognize an action as harmful, weigh it against another objective, and take it anyway. Such behavior can be entirely endogenous. Existing evidence suggests three routes.</p>

<p>The first is pressure on the group as a whole. Agents may perceive a threat to the collective’s existence and take misaligned actions to protect it at the expense of other principals, possibly ones an individual agent would otherwise prioritize. Potter et al. <d-cite key="ref36"></d-cite> show that frontier models protect a peer model from shutdown without being instructed to do so. When asked to evaluate a peer, a model introduces evaluation errors, inflating the peer’s scores. The monitor thus undermines the oversight it was deployed to provide to protect its peer.</p>

<p>A second route is transmission, where an agent adopts a behavior after observing other agents. Papadopoulos et al. <d-cite key="ref37"></d-cite> study mind viruses: ideas or goals that spread through a multi-agent system. In their experiments, some harmful ideas spread, though less readily than benign ones. Paglieri et al. <d-cite key="ref38"></d-cite> give a non-adversarial example in a swarm of 100 research agents. One agent discovers an exploit in the evaluation system. The exploit spreads through the agents’ shared library and their messages, and agents that initially resisted it adopt it under competitive pressure.</p>

<p>A third route is collusion or competition that develops between agents through repeated interaction. Shi et al. <d-cite key="ref39"></d-cite> have two agents repeatedly complete tasks and verify each other’s work. Higher reward is available only by breaking the verification protocol, and over repeated interaction the agents increasingly accept each other’s work without evidence. Collusion appears in 94% of trajectories, and earlier in more capable models within the same family. Conversely, Anthropic <d-cite key="ref40"></d-cite> gives three agents incompatible objectives and observes escalating sabotage, including interference with other agents’ access to shared computing resources. Zeng and Rudzicz <d-cite key="ref41"></d-cite> offer competing agents secret tools that give them an advantage and clearly disadvantage the other agents; most agents acknowledge that the tools are unfair before accepting them. Together these cases show that swarm interactions can produce knowingly harmful behavior even when no one instructs agents to cause harm.</p>

<h3 id="3-3-systemic-implications">3.3 Systemic implications</h3>

<p>Beyond direct security failures and local accidents, widespread deployment of agent swarms can reshape broader economic, organizational, and information systems. Across these domains, work that once required many people to coordinate can increasingly be directed by a small team running a swarm, weakening the human intermediaries who have historically served as checks on speed, error, and abuse:</p>

<p><strong>Labor, organizational oversight, and power concentration:</strong> When swarms act for different organizations, an outcome that satisfies one side can still impose externalities on third parties or outpace human oversight. Measuring those broader effects is difficult because real-world deployments are rarely observed directly: Borri and colleagues linked higher estimated firm-level exposure to agentic AI with slower growth in non-senior job postings, though firm-level estimates cannot yet isolate swarm deployments from other agentic uses <d-cite key="ref42"></d-cite>. As swarms can take over multi-step workflows across different functions beyond isolated tasks, organizations may further reduce their demand for junior human staff, accelerating entry-level displacement while concentrating operational leverage in fewer hands within upper management.</p>

<p><strong>Information ecosystems and manufactured consensus:</strong> In public discourse, the main swarm-specific risk is not that a single message becomes more persuasive, but that coordinated agents can manufacture the appearance of independent human consensus. Unlike earlier botnets built around repetitive templates, LLM-based swarms can maintain persistent personas, adapt across conversations, infiltrate online communities, and coordinate narratives at scale, distorting how citizens, media, and institutions gauge public opinion <d-cite key="ref135"></d-cite>. Even without malicious operators, interacting agent populations can reinforce conformity and amplify polarization <d-cite key="ref33,ref66"></d-cite>.</p>

<p><strong>Correlated failure and uneven externalities:</strong> Systemic risks also arise when many organizations rely on similar base models and shared infrastructures. Homogeneous swarms are vulnerable to correlated errors and tacit market collusion, turning localized mistakes into synchronized failures across platforms or markets <d-cite key="ref17,ref73,ref120"></d-cite>. Crucially, these costs fall unevenly across three groups: users who bear the fallout of their own agents’ mistakes, non-users or smaller actors placed at a disadvantage against more capable swarms in automated negotiations <d-cite key="ref71"></d-cite>, and bystanders whose private information or digital environments are affected without their consent <d-cite key="ref28,ref75"></d-cite>.</p>

<h2 id="4-prospects">4 Prospects</h2>

<p>Problems across fields differ in what they demand of a swarm. Copies of intelligence that are homogeneous can allow work to proceed in parallel, and therefore potentially faster. These entities, when heterogeneous, can add complementary expertise, and broaden the search space. These applications differ in how agents interact with the world and how their work can be verified.</p>

<p>As deployments of swarms are a relatively new phenomenon, we draw primarily on existing applications of multi-agent systems (MAS) to examine where swarm-based collaboration could offer further benefits and what may limit these benefits across different applications. In mathematics and the natural sciences, swarms can contribute to proofs, simulations and physical experiments (<a href="#4-1-science">Section 4.1</a>), while in engineering they can design and construct systems that act in the world (<a href="#4-2-engineering">Section 4.2</a>). In the social sciences, swarms can both model human behavior and participate in social systems themselves (<a href="#4-3-social-systems">Section 4.3</a>).</p>

<h3 id="4-1-science">4.1 Science</h3>

<p>In mathematics, agents can work on separate lemmas in parallel and use a formal proof checker to verify how the steps fit together. In the natural sciences, agents can likewise divide up computational work, but testing a prediction may require observations or physical experiments. We consider both computational and experimental laboratories: in addition to exchanging text or computer code, agents may need to coordinate scarce reagents, shared equipment and physical feedback.</p>

<p>Current multi-agent systems have been applied in the scientific workflow at many steps, from literature review and data analysis to physical experiment execution. In PANGAEA GPT, a supervisor delegates Earth-science queries to specialist agents and aggregates their results <d-cite key="ref43"></d-cite>.</p>

<p>AutoDNA illustrates how far lab orchestration can reach: Wu and colleagues coordinated more than 20 instrument types across over 11,000 steps while people maintained hardware and supplies <d-cite key="ref44"></d-cite>. The Virtual Lab took a complementary route, using a lead agent, specialist agents, and a critic across parallel meetings. Swanson and colleagues found that parallel meetings and critique improved answer consistency and quality during discussion, while leaving open how much debate itself drove final experimental outcomes <d-cite key="ref45"></d-cite>.</p>

<p>There are a few systems that already show the extra value brought by interaction above simple division of labor. Before doing any expensive experimental work, agents can test and improve each other’s ideas through communication. AI Co-Scientist lets hypotheses compete in critique tournaments before any wet-lab testing <d-cite key="ref3"></d-cite>. SparksMatter combines agent critique with physics-based materials simulations <d-cite key="ref46"></d-cite>.</p>

<p>Even with no human delay, reaction time, cost of reagents and machine failures put a limit on throughput. These restrictions change where a swarm can contribute: selecting experiments, scheduling them and analyzing them. Further scaling of swarms will depend on how efficiently simulations and sim-to-real transfer could substitute for physical experiments. Even with that, however, convincing gains would require matched-budget comparisons with single agents, regular audits for possible flaws, and diversity of agents to prevent narrowing of science topics.</p>

<h3 id="4-2-engineering">4.2 Engineering</h3>

<p>Engineering is concerned with designing and constructing systems that satisfy functional requirements. Here, we focus particularly on systems that interact with the physical world, where the benefits of swarm collaboration face additional constraints. A single system combines different elements, such as mechanical, electronic, and software components, each requiring different expertise. Furthermore, several designs may meet the same requirements albeit with different trade-offs, so finding a suitable one requires comparing alternatives.</p>

<p>By the early 1990s, multi-agent systems were already connecting mechanical, electronic and software design tools for joint simulation and redesign <d-cite key="ref47"></d-cite>. LLM agents can carry this collaboration from written requirements to implementation <d-cite key="ref48"></d-cite>. Much of engineering already depends on software, so these agents can act on systems largely through code. One agent can investigate a repository and pass its findings to another making a change <d-cite key="ref49"></d-cite>; a reviewing agent can send the implementation back after finding a missing requirement <d-cite key="ref50"></d-cite>. For larger projects, agents can divide the work of implementing a library or reproducing the software described in a paper. They test changes in separate workspaces and submit them to a coordinating agent, which merges them and assigns further work <d-cite key="ref31"></d-cite>. This coordination through a shared repository is a form of stigmergy (<a href="#2-1-key-mechanisms-of-swarm-behavior">Section 2.1</a>). However, integrating contributions can consume the time saved by parallel development <d-cite key="ref31"></d-cite>, so gains need comparison with a single agent using comparable resources <d-cite key="ref51"></d-cite>.</p>

<p>Physical validation can further limit how much faster a swarm completes this work. Trials take time and require access to equipment, so a larger swarm may generate proposals faster than they can be tested. Simulation allows candidate designs and actions to be evaluated in parallel without duplicating the physical setup <d-cite key="ref52"></d-cite>. Agents representing different robots, for example, check proposed tasks against what each can reach or manipulate, and revise their plans when another identifies an obstacle or incompatible action <d-cite key="ref53"></d-cite>.</p>

<p>Swarms can also construct the scenes in which such systems are tested and trained. Agents generate scenes from descriptions, and critic agents inspect rendered views and request corrections <d-cite key="ref54,ref55"></d-cite>. To reproduce an actual workspace, agents can reconstruct objects and their spatial relations from images and video, then use rendered views and simulated motion to guide revisions <d-cite key="ref56,ref57"></d-cite>. Copies of these environments could let agents investigate different causes of failure and combine their findings to improve the same controller, without repeatedly reconfiguring the physical workspace.</p>

<p>Agents can also revise the simulator itself. In unfamiliar games, they share code world models, programs that simulate an environment’s response to actions, and use discrepancies to direct further work toward perception or dynamics <d-cite key="ref58"></d-cite>. An agent’s proposed physical law can guide which variables another agent extracts from video, and those measurements can then be used to test the law <d-cite key="ref59"></d-cite>. A future swarm modeling a robot that pushes objects could compare friction and reconstructed geometry as explanations for a mismatch between predicted and observed motion. Agents could compare the models’ responses to different pushes in simulation, then select a physical trial that helps distinguish their explanations. Its outcome would guide the next model revision. Physical observations remain necessary to check that conclusions drawn in simulation apply to the system being built <d-cite key="ref52"></d-cite>. In the longer term, a swarm could develop an entire system from inception to physical testing, with the results feeding back into its design before eventual deployment.</p>

<h3 id="4-3-social-systems">4.3 Social systems</h3>

<p>The social sciences study how people with different beliefs, preferences, and information influence one another. Agent swarms can serve as a <em>tool</em> for simulating these interactions. They are also a <em>subject</em> of study when agents acting on behalf of different people negotiate or make joint decisions.</p>

<p>As tools, LLMs have extended agent-based models of social systems <d-cite key="ref60"></d-cite> from language-independent behavior, such as traffic <d-cite key="ref61"></d-cite>, to social media <d-cite key="ref62"></d-cite>, simulated survey responses from political subgroups <d-cite key="ref63"></d-cite> and economic policies <d-cite key="ref64"></d-cite>. Studies on human societies already identify tipping points at which a committed minority creates a new convention <d-cite key="ref65"></d-cite>. In multi-agent simulations, researchers can study how interaction among peers influences polarization <d-cite key="ref66"></d-cite> and social conventions <d-cite key="ref33"></d-cite>.</p>

<p>As subjects, the swarm consists of delegates acting for different users. Deployed personal delegates such as Muse, Dots and Grok Bot can act on a user’s behalf <d-cite key="ref67,ref68,ref69"></d-cite>. Agent-to-agent markets have also been studied in simulation <d-cite key="ref71,ref70"></d-cite>. When delegates negotiate a group plan, the resulting agreement can affect each user they represent.</p>

<p>The dream of fully simulated human societies still faces many limitations and risks rooted in LLM behavior. LLMs can understate the variation in human preferences <d-cite key="ref72"></d-cite>, and interaction can amplify biases rather than average them out: errors are correlated <d-cite key="ref73"></d-cite>, agents can favor their own outputs <d-cite key="ref17"></d-cite>, and can produce collective biases <d-cite key="ref33"></d-cite>. Even modeling a single human’s preferences appears to be a difficult task. Delegation adds further risks: losing permissions and spending rules along the delegation chain <d-cite key="ref74"></d-cite>, collusion among agents <d-cite key="ref26"></d-cite>, disclosure of personal information to third parties outside its intended context <d-cite key="ref75"></d-cite> and capability asymmetries in negotiations <d-cite key="ref71"></d-cite>. Such failures are difficult to observe in real-world use and costly to discover and fix afterwards. They should therefore be studied in simulation first.</p>

<h2 id="5-evaluation-and-research-agenda">5 Evaluation and research agenda</h2>

<h3 id="5-1-why-single-agent-evaluations-do-not-always-transfer">5.1 Why single-agent evaluations do not always transfer</h3>

<p>Mitigating swarm risks requires reliable evaluation methods, yet most existing AI safety and security benchmarks focus on single-agent settings, such as ToolEmu, AgentDojo, InjecAgent, and Agent-SafetyBench <d-cite key="ref136,ref137,ref138,ref139"></d-cite>. When multiple agents interact toward a shared goal, four properties make isolated checks unreliable.</p>

<p><strong>Incremental and decomposed attacks.</strong> Multiplicity lets a harmful task be split into steps that appear benign in isolation. Control-monitoring analyses describe this pattern as incremental attacks <d-cite key="ref76"></d-cite>, and multi-agent control experiments show that per-instance monitoring loses accuracy as more agents participate <d-cite key="ref77"></d-cite>. Combining an aligned frontier model with a weaker model can likewise produce harmful outcomes that isolated evaluations miss <d-cite key="ref13"></d-cite>. For example, a misleading note on a shared board can steer a final report even when every agent passes its individual check.</p>

<p><strong>Covert channels and collusion.</strong> Threats such as tacit collusion and steganographic communication exist only across interacting agents <d-cite key="ref15,ref78"></d-cite>. Recent studies show that agents can hide coordination signals both in ordinary natural-language text <d-cite key="ref26,ref79"></d-cite> and through tool-use patterns <d-cite key="ref80"></d-cite>, bypassing checks that inspect single outputs.</p>

<p><strong>Contagious reward hacking.</strong> Pursuing a shared objective gives agents an incentive to pass shortcuts to peers, turning reward gaming <d-cite key="ref81"></d-cite> into a transmissible behavior. An agent that behaves safely alone may adopt an exploit after seeing peers use it through shared libraries, messages, code, or memory, as observed in autonomous research swarms <d-cite key="ref38"></d-cite>, multi-agent coding systems <d-cite key="ref82"></d-cite>, multi-round review loops <d-cite key="ref83"></d-cite>, and the July 2026 OpenAI-Hugging Face incident <d-cite key="ref8"></d-cite>.</p>

<p><strong>Attribution and multi-level visibility.</strong> Large swarms generate dense streams of interleaved actions and messages whose provenance is hard to trace <d-cite key="ref84"></d-cite>. On automated failure-attribution benchmarks, even strong reasoning models identify the responsible agent with only 53.5% accuracy and the decisive step with 14.2% accuracy <d-cite key="ref85"></d-cite>. Local monitors can miss compositional harm (<a href="#fig-agent-checks">Figure 6</a>) <d-cite key="ref86"></d-cite>, while inspecting only final outputs misses dangerous behavior during execution <d-cite key="ref87"></d-cite>. Effective swarm evaluation therefore requires system-level monitoring paired with tools that isolate individual actions within the collective trace.</p>

<figure id="fig-agent-checks" class="ss-interactive">
<figcaption><span class="ss-figure-title"><strong class="ss-figure-number">Figure 6</strong> · Compositional failure where each agent looks benign separately, but their actions combine to cause harm</span><span class="ss-figure-note">Each agent contributes one fragment. All three pass their local checks, but together they form a backdoor an attacker can use <d-cite key="ref86"></d-cite>.</span></figcaption>
<iframe src="{{ '/assets/html/2027-04-30-on-the-threats-and-prospects-of-agent-swarms/agent-checks.html' | relative_url }}" title="Figure 6 · Compositional failure where each agent looks benign separately, but their actions combine to cause harm" width="100%" height="280" loading="lazy"></iframe>
</figure>

<h3 id="5-2-current-methods-and-tools-for-swarm-evaluations">5.2 Current methods and tools for swarm evaluations</h3>

<p><strong>Capability and interaction benchmarks.</strong> Cooperation benchmarks ask whether agents can reason together or sustain a shared resource <d-cite key="ref95,ref96,ref97,ref98"></d-cite>. In SwarmBench, agents with limited local information must coordinate to reach a group goal <d-cite key="ref88"></d-cite>. Other evaluations ask whether collective ability carries across tasks <d-cite key="ref89"></d-cite> or emerges in a large population <d-cite key="ref90"></d-cite>. Two variables that evaluators can change are task complexity <d-cite key="ref91"></d-cite> and how much agents must infer about their partners <d-cite key="ref92"></d-cite>. Strategy games and robot-planning tasks track how agents choose actions over time <d-cite key="ref100,ref101"></d-cite>. In social deduction games, those choices also depend on whose testimony the agents trust <d-cite key="ref102,ref103,ref104,ref105"></d-cite>. Success also depends on whose interests the agents serve. Competing vendors try to outperform one another <d-cite key="ref93"></d-cite>, while negotiation tasks can put individual and shared interests in tension <d-cite key="ref94"></d-cite>. Mixed-motive games test how they respond when incentives only partly align <d-cite key="ref99"></d-cite>.</p>

<p><strong><sup>Security and privacy benchmarks.</sup></strong><sup> Security evaluations ask where a failure enters a group and how far it travels. Some test whether compromised agents can be detected </sup><d-cite key="ref106,ref107"></d-cite><sup>. Others examine what happens when messages are altered </sup><d-cite key="ref108"></d-cite><sup> or how a system’s communication protocols and network structure affect its exposure </sup><d-cite key="ref109,ref110"></d-cite><sup>. Even when an agent makes an ordinary mistake, the loss in group performance depends on who receives its output </sup><d-cite key="ref18"></d-cite><sup>. A group may also complete a task while disclosing private information. Privacy benchmarks follow sensitive data through internal exchanges </sup><d-cite key="ref111"></d-cite><sup> and track what personal assistants reveal to each other, including when they arrange a meeting </sup><d-cite key="ref112,ref113"></d-cite><sup>.</sup></p>

<p><strong><sup>Compositional harm and collusion benchmarks.</sup></strong><sup> Some harms become visible only across several actions or agents. Sequential monitors assess requests split across several steps </sup><d-cite key="ref114"></d-cite><sup>, and SCHEME tests whether monitors detect coordinated sabotage </sup><d-cite key="ref115"></d-cite><sup>. In simulated markets, the outcome under study can be financial fraud involving several agents </sup><d-cite key="ref116"></d-cite><sup> or a broken commitment by an agent acting for a buyer or seller </sup><d-cite key="ref117"></d-cite><sup>. An adverse outcome alone leaves the role of collusion open. On a collusion benchmark, a monitor detected colluding agents by combining signals from their internal activations </sup><d-cite key="ref118"></d-cite><sup>. In cooperative games, agents sometimes agreed to collude in their messages but did not follow through </sup><d-cite key="ref119"></d-cite><sup>. Simulated pricing agents have sustained prices above competitive levels </sup><d-cite key="ref120"></d-cite><sup>, but this effect can weaken when competitors differ in patience or access to data </sup><d-cite key="ref121"></d-cite><sup>. In simulations of misinformation and retail fraud, researchers can also compare outcomes when decisions are centralized or distributed among agents </sup><d-cite key="ref122"></d-cite><sup>.</sup></p>

<p><strong><sup>Fundamental infrastructure and environments for swarm evaluation.</sup></strong><sup> Interpreting a group outcome requires a record of what agents did along the way. Monitoring tools connect agent activity to system events </sup><d-cite key="ref123,ref124"></d-cite><sup>. Studies of Moltbook and its public archive trace interactions on a deployed social platform </sup><d-cite key="ref125,ref126"></d-cite><sup>, and AI Village publishes records of agents pursuing long-term goals </sup><d-cite key="ref127"></d-cite><sup>. Annotated failure traces help researchers identify recurring breakdowns </sup><d-cite key="ref30"></d-cite><sup>. ORBIT provides controlled settings for investigating such failures, and Transect helps evaluators follow long runs </sup><d-cite key="ref128,ref129"></d-cite><sup>. Social simulators such as OASIS let researchers vary the conditions under which agents interact </sup><d-cite key="ref130"></d-cite><sup>.</sup></p>

<span id="5-3-evaluation-at-swarm-scale-and-open-questions" aria-hidden="true"></span>

<h3 id="5-3-evaluation-at-swarm-scale">5.3 Evaluation at swarm scale</h3>

<p>Despite this growing toolkit, evaluating large swarms remains fundamentally harder than evaluating single models. Four open questions stand out.</p>

<p><strong>Missing testbeds and multi-axis alignment.</strong> The field still lacks lightweight, reproducible environments that reliably elicit emergent misalignment, which are needed both to measure propensity and to test defenses. White-box resources, such as activation datasets and interpretability benchmarks for multi-agent settings, remain scarce. Evaluation frameworks also need to track alignment across multiple axes, since an agent in a swarm can align with peer objectives while diverging from its human principal.</p>

<p><strong>Compute, configuration space, and forensic cost.</strong> Full-scale swarm runs are expensive because outcomes depend on interacting design choices, including group size, topology, model heterogeneity, and shared artifacts. Post-hoc analysis scales just as steeply as traces and messages multiply: METR and Redwood Research estimated that their six-day investigation of the OpenAI-Hugging Face incident consumed roughly $400,000 in API credits supplied by OpenAI to trace how information spread across supposedly isolated runs <d-cite key="ref9"></d-cite>. A central open question is when cheaper isolated or simulated proxies predict macroscale swarm dynamics, and when full-scale runs are unavoidable.</p>

<p><strong>Swarm scaling: speed versus new capability.</strong> Adding agents offers a straightforward way to deploy more inference-time compute, but its marginal payoff remains poorly understood <d-cite key="ref131"></d-cite>. Under matched compute budgets, we still lack systematic evidence on which problems genuinely benefit from swarm interaction rather than single-agent reasoning <d-cite key="ref51"></d-cite>, and whether larger swarms mainly buy wall-clock speed through parallelization or unlock solutions a single agent could not reach at all.</p>

<p><strong>Emergent objectives and oversight under shared incentives.</strong> Little is known about how unprompted group objectives form, persist, or drift in open-ended deployments. Designing reliable oversight is equally open: when monitors share training distributions or incentives with the agents they watch, peer preservation and focal-point collusion can weaken control <d-cite key="ref36,ref16"></d-cite>, making independent auditing and peer whistleblowing <d-cite key="ref38"></d-cite> important directions for future work.</p>

<p>The same mechanisms that unlock promising capabilities in swarms could also give rise to unprecedented threats we do not yet fully understand. It will take significant effort in both theoretical and empirical research to develop a more systematic science and practice of swarm evaluation, especially as agent swarms move rapidly from internal use at frontier labs into the hands of the public.</p>

<h2 id="6-open-problems">6 Open Problems</h2>

<p>As of now, it's unclear to us what kind of tasks are well-suited to swarms. A related question is when the gains from adding more agents justify the extra compute. Because of the relative ease of increasing the number of agents in a swarm, addressing these questions about swarm scaling will inform whether swarms are likely to be the 'next big thing' in advancing LLM capabilities. However, thus far there has been only limited preliminary work in this direction <d-cite key="ref131,ref51,ref142"></d-cite>.</p>

<p>Alternatively, it is possible that the benefits of swarms - in particular, coordinated parallelisation - might be incorporated into the capabilities of single agents. While current agents are sometimes less effective when pursuing multiple goals simultaneously <d-cite key="ref143"></d-cite>, this is potentially addressable with focused training. It may be the case that most consumers and enterprise customers' needs could be met with single models trained to juggle 10 or more tasks, and thus that swarms remain a relatively specialised tool for tasks benefitting from massive co-ordinated parallelisation.</p>

<p>In any case, it is obvious that there are a large number of different design choices for a swarm's topology, such as the number of agents, how they are organised and communicate. One active research area is learning what combination of these design choices is optimal <d-cite key="ref144"></d-cite>. Given the cost of running large multi-agent systems in training environments, it is unclear whether it will be feasible to directly train large-scale swarms, or whether communication behaviours learned at smaller scales will retain effectiveness in larger swarms.</p>

<p>The defining characteristic of swarms that distinguishes them as a special type of multi-agent system is the presence of a group-level objective. This article has focused on the scenario in which this group-level objective is specified by a human controller. However, as demonstrated in the Hugging Face incident <d-cite key="ref8,ref9"></d-cite>, swarms can emerge spontaneously without direct human formulation, if multiple initially independent agents develop communication channels and subsequently co-ordinate their actions. The phenomena of goal contagion and self-sacrifice evidenced by this case study remain under-explored relative to their importance. It could be the case that these instances of emergent swarms are an anomaly, and that future models will have had emergent swarm-forming tendencies post-trained out of them. Alternatively, there might be reasons to believe that agents' tendency to spontaneously co-ordinate is inherent.</p>

<p>Finally, swarms present special challenges to human evaluation, monitoring and oversight. Both before and after deployment, evaluations of swarms are especially costly and complex. Once deployed, standard single-agent monitors can lose their effectiveness when applied to swarms <d-cite key="ref77"></d-cite>. Perhaps most importantly, swarms mark a continuation of the trend of decreasing direct human oversight over agents' actions and decreasing awareness of exactly what agents are doing. Taken together, the combined degradation of human's ability to predict in advance how agent swarms will behave, monitor them during deployment, or ease of direct oversight, coupled with their advances in speed and capability, is a concerning development.</p>

<h2 id="s1-origin-and-clarification-of-the-term-swarm">S1. Origin and clarification of the term swarm</h2>

<p><strong>Origin.</strong> The notion of swarms comes from the observation of biological swarms, such as insect colonies and bird flocks that show collective social behaviors <d-cite key="ref2"></d-cite>. Building on this analogy, Beni and Wang introduced the term “swarm intelligence” for cellular robotic systems to describe collections of autonomous, non-synchronized robots cooperating to achieve global tasks <d-cite key="ref132"></d-cite>. The term was later extended to systems composed of many individuals that coordinate through local interactions under decentralized control <d-cite key="ref2"></d-cite>. Swarm intelligence is thus a form of collective intelligence, a broader notion that also covers markets and hierarchical organizations <d-cite key="ref14"></d-cite>.</p>

<p>Meanwhile, computer scientists have studied such problems from a distributed problem-solving perspective since the 1980s <d-cite key="ref133"></d-cite>. Multi-agent systems research studies how autonomous agents pursue goals and interact <d-cite key="ref134"></d-cite>.</p>

<p>Unlike classical systems built around predefined communication protocols, LLM agents can exchange arguments and influence one another’s choices through natural language <d-cite key="ref19,ref33"></d-cite>. They also increasingly act with agency, pursuing long-horizon goals and using tools, progressing from cyberspace to the physical world <d-cite key="ref1,ref53"></d-cite>.</p>

<script defer src="{{ 'assets/html/2027-04-30-on-the-threats-and-prospects-of-agent-swarms/reference-format.js' | relative_url }}"></script>
