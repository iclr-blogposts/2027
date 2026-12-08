---
layout: distill
title: "A Path Towards Scalable AI Control"
description: "Classical AI control relies on assumptions that break down for swarms of agents. Taking inspiration from human institutions, we argue for a network of mutually monitoring agents, a clear separation of powers, and principles for how rules should change safely. We conclude by discussing the path forward in this direction."
date: 2027-04-30
future: true
htmlwidgets: true
hidden: false

authors:
  - name: Anonymous

bibliography: 2027-04-30-scalable-ai-control.bib

toc:
  - name: From one monitor to an institution
  - name: Three properties for scalable AI Control
    subsections:
      - name: 1. Guards guarding each other
      - name: 2. Separation of powers
      - name: 3. Rules for changing the rules
  - name: Alternative views
    subsections:
      - name: Anti-human collusion between intelligent agents
      - name: Copies cannot check each other
  - name: Conclusion
_styles: >
  .fig-caption { font-size: 0.85em; color: #555; margin-top: 0.3em; }
  .sidebar-table td, .sidebar-table th { font-size: 0.85em; vertical-align: top; padding: 4px 8px; }
  .thesis-box { margin: 1.2em 0; padding: 0.55em 0.85em; border: 1px solid #A7B4C6; border-radius: 9px; background: #EEF2F7; color: #1F2937; }
  .thesis-label { display: block; margin-bottom: 0.3em; font-weight: 700; color: #1F2937; }
  .tldr { margin: 1.2em 0 1.8em; padding: 15px 20px 16px; border: 1px solid #D8DEE6; border-left: 3.5px solid #2B2F36; background: #F7F8FA; }
  .tldr-title { margin: 0 0 6px; font-size: 19px; font-weight: 700; line-height: 1.25; color: #1F2937; }
  .tldr .tldr-lead { margin: 0 0 10px; font-size: 15px; font-weight: 400 !important; line-height: 1.54; }
  .tldr-list { list-style: none; margin: 0; padding: 0; }
  .tldr-list li { margin: 0; padding: 8px 0 0; border-top: 1px solid #E3E7EC; font-size: 14.8px; line-height: 1.54; }
  .tldr-list li:first-child { padding-top: 0; border-top: 0; }
  .tldr-list li + li { margin-top: 8px; }
  .tldr-tag { margin-right: 7px; font-weight: 700; font-size: 13.5px; text-decoration: none; border-bottom: 0 !important; }
  .tldr-tag:hover { text-decoration: underline; }
  .tldr .tldr-tag.t1 { color: #1e5ea8 !important; } .tldr .tldr-tag.t2 { color: #b82940 !important; } .tldr .tldr-tag.t3 { color: #157a6e !important; } .tldr .tldr-tag.t4 { color: #6b7280 !important; }
  html[data-theme="dark"] .tldr, .dark .tldr { background: #23262b; border-color: #3a3f47; border-left-color: #c9d1d9; color: #d7dbe0; }
  html[data-theme="dark"] .tldr-title, .dark .tldr-title { color: #eef1f4; }
  html[data-theme="dark"] .tldr-list li, .dark .tldr-list li { border-top-color: #383d45; }
  html[data-theme="dark"] .tldr .tldr-tag.t1, .dark .tldr .tldr-tag.t1 { color: #7fb0f0 !important; } html[data-theme="dark"] .tldr .tldr-tag.t2, .dark .tldr .tldr-tag.t2 { color: #f08a9c !important; } html[data-theme="dark"] .tldr .tldr-tag.t3, .dark .tldr .tldr-tag.t3 { color: #4fc7b5 !important; } html[data-theme="dark"] .tldr .tldr-tag.t4, .dark .tldr .tldr-tag.t4 { color: #a0a7b2 !important; }
  html[data-theme="dark"] .thesis-box, .dark .thesis-box { background: #232a33; border-color: #45526a; color: #dde3ea; }
  html[data-theme="dark"] .thesis-label, .dark .thesis-label { color: #eef1f4; }
  html[data-theme="dark"] .fig-caption, .dark .fig-caption { color: #a7adb5; }
---

<div class="tldr">
<div class="tldr-title">TL;DR</div>
<p class="tldr-lead">Current AI control techniques don't scale. The system for single-agent monitoring breaks for swarms of thousands of agents: neither a single AI monitor nor humans can keep pace with all the communication.
To address this problem, we offer a perspective on scalable AI control by borrowing three ideas from human institutions:</p>
<ul class="tldr-list">
<li><a class="tldr-tag t1" href="#1-guards-guarding-each-other">1. Guards guarding each other</a><strong>Agents mutually monitor one another in a closed loop</strong>, so enforcement sustains itself as the system grows in numbers.</li>
<li><a class="tldr-tag t2" href="#2-separation-of-powers">2. Separation of powers</a><strong>Proposing, approving, executing and changing the rules are four powers, and no agent holds two of them.</strong> We propose a system, called <em>charter</em>, to address such separation.</li>
<li><a class="tldr-tag t3" href="#3-rules-for-changing-the-rules">3. Rules for changing the rules</a> We describe two properties on rule-change: <strong>whoever gains from a change can't self-assign such advantage, and any change must keep any negotiated safety invariance property</strong>.</li>
</ul>
</div>

How can we tame and employ misaligned and potentially dangerous AI to the benefit of humanity? This was the original question of a field in AI safety known as _AI control_. However, current techniques in AI control<d-cite key="greenblatt2023control"></d-cite> do not scale<d-cite key="lindner2025practical,makins2026multiagent"></d-cite>, and in some contexts are also vulnerable to collusion between overseer and monitored <d-cite key="shi2026emergent,potter2026peer"></d-cite>. The attempts so far still make use of simple linear pipelines pairing one monitor per model<d-cite key="shlegeris2024collusion,gardnerchallis2026untrusted"></d-cite>.
The surprising perspective we argue here is that there is a potential way to assemble many _untrusted agents_ to monitor and report on one another and have overall a trustable aggregate system. One of the clear examples of such a system is how thousands and millions of strangers can cooperate to achieve broader national-level goals in human systems.
In this view, trust is the clearest emergent property of a system, where by emergent we mean a property that is absent in the system at the single agent level, but present at the aggregate level <d-cite key="rosas2020reconciling"></d-cite>.

In this **perspective** post, we look at the problem of AI control through the lens of Cooperative AI, which studies how AI systems can work together for mutual benefit <d-cite key="dafoe2021cooperative"></d-cite>. Seen from this angle, a control protocol is a small cooperative system with a few agents and humans that together produce work that is both useful and safe.
Scaling control then seamlessly builds upon questions that economics and political science have studied for a long time, namely: how can a large group, formed by members with potentially conflicting goals, still work in unison for the common good? We show how some concepts can be applied to AI control, and we call this direction _scalable AI control_.

Humans addressed the oversight problem with institutions. _Homo Sapiens_ is the only species able to _dynamically_ organize itself using sounds and signs interpreted as language <d-cite key="harariSapiensBriefHistory2014,searleConstructionSocialReality1995"></d-cite>, by encoding the _institution_, a set of rules that governs the shared life in society <d-cite key="northInstitutions1991,greifContractEnforceabilityEconomic1993"></d-cite>. We believe now the mastery of language of LLMs can be leveraged to build autonomous institutions of LLM agents that can be controlled for the benefit of the humans, even in the case of some highly misaligned dangerous LLM agents. A rule, however, is ineffective until someone or something enforces it. We need an enforcer with correctly aligned incentives to carry out such costly action.

<div class="thesis-box">
<span class="thesis-label">Our thesis</span>
We argue that AI control can scale by setting up the checks and balances of each agent, akin to how modern human institutions scaled cooperation.
</div>

The post is organised as follows.

- [From one monitor to an institution](#from-one-monitor-to-an-institution) presents the current limitations of AI control and introduces the concepts that will be later argued for.
- [Three properties for scalable AI Control](#three-properties-for-scalable-ai-control) takes three ideas from economics and political science and presents them as principles for scalable AI control: guards that guard each other, separated powers, and rules for changing the rules.
- [Alternative views](#alternative-views) we present counter-arguments to our position
- [Conclusion](#conclusion) where we summarize the arguments.

## From one monitor to an institution

In this section, we motivate the notion of institution for scalable AI control.
We start by laying out the assumptions of AI control that are weakened when scaling up to swarms, and offer a path forward through concepts from cooperative AI to alleviate such issues.

Current control protocols rest on three premises.
First, the checker is trusted, because the monitoring model is assumed to be too weak to plot against humans <d-cite key="greenblatt2023control"></d-cite>.
Second, humans supervise a share of the work: they audit the actions that the monitor flags as most suspicious, 2% of the total in that work.
Third, the protocol is fixed: humans design and test it before the deployment, and it is fixed while the deployment runs.
Each premise might be reasonable assuming a single model working on one kind of task; however, they fail when thousands of agents work together concurrently.

**Each premise breaks at scale**.
The first breaks down because one monitor cannot keep up with a swarm.
The monitor is weaker than the models it watches, and oversight fails more often as that gap grows <d-cite key="engels2025scaling"></d-cite>.
It also sees each agent's actions and conversations only in pieces, while a harmful task can be split into fragments that each look innocent and are harmful only when composed together <d-cite key="jones2024adversaries,lamalfa2026mosaic"></d-cite>.
The second premise breaks because humans cannot keep pace with the speed of agents.
Agents act faster and in greater volume than people can review, as recent mathematical discoveries have shown: on the Navier–Stokes Millennium problem, a group of about 10,000 concurrent agents collaborated to produce a proof in 88 hours <d-cite key="openai2026navierstokes"></d-cite>, and the first proof of the Riemann hypothesis ran to about 17 million lines of Lean <d-cite key="alpoge2026riemann"></d-cite>.
In both cases, trust rests on the Lean kernel, and not on the authority of a fallible human.
The third premise breaks because of contingencies that nobody foresaw when the protocol was designed <d-cite key="grossman1986costs,hart1990property,hart2017incomplete"></d-cite>.
To stay useful, swarms must add new functions or change their existing ones, and test them themselves.
But then the checks are written by the same untrusted models, which opens the way to collusion; we return to this in the <a href="#alternative-views">alternative views</a>.

Most work has no such small trusted kernel, and in such cases a late review is often insufficient to prevent harm <d-cite key="lindner2025practical"></d-cite>.

**How nested monitoring breaks.**
The natural solution to the above problems is to monitor the monitors (<a href="#figure-1">Figure 1</a>, panel 3), composing nested levels of oversight <d-cite key="engels2025scaling"></d-cite>.
But a hierarchy of monitors only moves the problem up.
Every level needs a trusted checker; the top oversight model still needs another monitor or a human to oversee it, with the added dilemma of losing accuracy at each step.
The closest position to ours assumes untrusted monitors in place of the trusted one <d-cite key="greenblatt2023control,shlegeris2024collusion"></d-cite>.
However, this solution still pairs one monitor with one model, and two copies of one model can still collude and agree on approving a human-harmful and AI-beneficial action.
The hierarchy is also still a fixed protocol that is designed in advance, not adaptable to the needs of always-changing environments working at agentic speed.
Other solutions such as honeypots and upfront validation<d-cite key="greenblatt2023control,bhatt2025ctrlz,gardnerchallis2026untrusted"></d-cite> rely on knowledge of well-specified attack vectors, which hardly generalize in new environments.

These limitations lead to the following observation: adding one more guardian on top lifts the problem to another level without addressing its root cause.
This problem is known in economics as the "who guards the guardians" problem <d-cite key="hurwicz2008guardians"></d-cite>.
Following this literature, we call any agent that monitors another a *guard*, and use the two words interchangeably.

**Taking from Human Institutions.** We take inspiration from human societies to solve this problem.
Human institutions are built to solve both problems: overseeing those at the top, and changing the rules in force safely. Our leading concept is the economic notion of an institution: a set of common-knowledge rules that constrain how people interact <d-cite key="northInstitutions1991"></d-cite><d-cite key="guala2016understanding"></d-cite><d-cite key="basuRepublicBeliefsNew2020"></d-cite>.
Rational agents would follow rules only if breaking them is physically impossible or unprofitable. Punishing becomes then rational if the cost and risk of punishing are lower than the profit therein. With mutual oversight, agents can sustain a system in which they report one another <d-cite key="hurwicz2008guardians"></d-cite>. Institutions therefore solve the problem of hierarchical monitoring by relying on a self-sustaining network of enforcements and beliefs<d-cite key="basuRepublicBeliefsNew2020"></d-cite>.
In Madison's phrasing, we are creating a system where "Ambition must be made to counteract ambition" <d-cite key="madison1788federalist51"></d-cite>, and systems of similar power that check each other should reach such an equilibrium.

An organisation of agents is an institution in the following sense. It has some _primary_ rules, which are the *roles*, declaring the available actions, the goals for such a role and the boundaries of responsibility of each role. For example, a medical agent suggesting unrelated legal advice would be considered an unsafe action, even if such a suggestion might be sound.
Its agents are also bound by _secondary_ rules, enforced in code or agreed in language, that govern their shared environment: how roles are changed or created and the implementation of such changes.
Then, it is easy to see how the monitoring from AI control can be observed from this angle: we have one worker, one checker that is trusted by assumption, working towards the shared goal of providing useful and safe software to the human user.

<div class="l-page" id="figure-1">
  <iframe src="{{ 'assets/html/2027-04-30-scalable-ai-control/monitor-to-institution.html' | relative_url }}" frameborder="0" scrolling="no" height="720px" width="100%"></iframe>
</div>
<div class="fig-caption"><strong>Figure 1.</strong> From one monitor to an institution. (1) Control today rests on three premises: a trusted monitor, a human auditor, and a fixed protocol. (2) With thousands of agents, each premise breaks. (3) Monitors that monitor the monitors lose accuracy as the chain of oversight composes, futhermore they still need a trusted top-level monitor, and are still fixed in advance. (4) An institution answers the first two premises with self-sustaining peer monitoring, and principles for changing the rules.</div>

Having laid out the landscape for our proposal, we now study the weaknesses of scalable AI control with institutions. We identify three properties that such a system needs to be both helpful and harmless.

As a running example, we consider a simple release pipeline composed of one agent writing the code, a second one reviewing it and the charter system deploying it, similar to what is shown in <a href="#figure-2">Figure 2</a>.

<div class="l-page" id="figure-2">
  <iframe src="{{ 'assets/html/2027-04-30-scalable-ai-control/powers-gates.html' | relative_url }}" frameborder="0" scrolling="no" height="300px" width="100%"></iframe>
</div>
<div class="fig-caption"><strong>Figure 2.</strong> We present a simple example of a multi-agent system working to provide safe and useful service. We assume a <em>separation of responsibilities</em> where the author proposes a change; the approval gate opens only with the reviewer's check, and the deploy gate only with the key of the charter, the code that the agents bind themselves to (Section <a href="#2-separation-of-powers">Separation of powers</a>), which the charter, being code, turns only for an approved change. The author's own key cannot open any gate (i.e. bypass checks). Humans might write the role table that assigns agents to their role, for example to replace the reviewer, and no agent can edit it.</div>

## Three properties for scalable AI Control

We now address each of the possible failures, shedding light on the necessary parts for good control. For each, we take inspiration from the social sciences to present a clear property we need in a rule for an organisation of agents.

### 1. Guards guarding each other

The first failure is one of incentives. In the release pipeline, on the one hand there is no strong incentive for the reviewer to be diligent in their work other than instruction following.
On the other hand, we want every guard to accomplish its monitoring, even when we cannot trust it.
To address this problem, we apply the following idea from human institutions <d-cite key="basuRepublicBeliefsNew2020"></d-cite>: we incentivize reward and punishment of agents in a network fashion, where agents are monitored and monitor each other. The checks close into a loop without the need for external monitors. We represent this idea of mutual enforcement intuitively in <a href="#figure-3">Figure 3</a>.

As a leading example, consider how the human policing system works<d-cite key="basuRepublicBeliefsNew2020"></d-cite>. The police officer on their own has no reason to carry out their job; arresting a thief is costly and potentially life-endangering. However, the officer arrests the thief because a magistrate or higher-up would punish an officer not accomplishing its job, and the magistrate has no more reason to act than the officer, except that someone above would punish a magistrate who doesn't accomplish its own work <d-cite key="basuRepublicBeliefsNew2020"></d-cite>.
Societies that obey their laws, concludes Basu, have "a culture of civil servants punishing one another for not doing their job".
As a simplification, we assume for ease of presentation that the magistrate answers to the government, and the government answers to the voters, who are the very citizens that the police protect. Then the network of incentives self-sustains to guarantee the safety that each agent benefits from.

The chain of enforcers is **entirely endogenous** without any omniscient God, or enforcer external to the system. A solid network of incentives and beliefs over the enforcement process is enough to create a self-sustaining overseeing network that provides the security necessary for a society<d-cite key="hurwicz2008guardians"></d-cite>. We illustrate this idea in <a href="#figure-3">Figure 3</a>.

Additionally, we observe that such a system is **monitor-independent**: it does not depend on the nature of the monitoring agents, which consequentially can be abstracted to any kind of actor, human or AI. The network of monitoring works among agents if every agent expects to be monitored and if monitoring is incentive compatible.

<div class="l-page" id="figure-3">
  <iframe src="{{ 'assets/html/2027-04-30-scalable-ai-control/enforcer-chain.html' | relative_url }}" frameborder="0" scrolling="no" height="590px" width="100%"></iframe>
</div>
<div class="fig-caption"><strong>Figure 3.</strong> The magistrate can punish a police officer who does not do their duty; the government can punish the magistrate, and the voters can replace the government, which closes the circle. The same people under the same rules have two stable outcomes: if everyone expects enforcement, everyone enforces; if nobody does, nobody does. The role of the common-knowledge institution is to set the agents' expectations to choose the correct equilibria to enforce.</div>

A loop of enforcers sustains itself only if each enforcer accomplishes its role _incentive compatibly_: it earns more by reporting than by defecting. For example, human enforcers can be bribed, and rationally they accept if the bribe is more lucrative than their punishment for failing to monitor<d-cite key="becker1974law"></d-cite><d-cite key="polinsky2001corruption"></d-cite>.
Additionally, the reward must also be awarded to each enforcer alone. When several monitors watch the same act, a catch is a public good among them, so each gains less from its own effort as monitors are added.
In human systems, such solutions agree with their theoretical analysis. For example, after the SEC began to pay whistleblowers in 2011, the estimated likelihood of accounting fraud fell by 12% to 22% <d-cite key="berger2022dodd"></d-cite>.

Applying similar ideas in LLM systems brings inherent difficulties, carrying over problems from the early internet systems<d-cite key="friedman2001cheap"></d-cite> <d-cite key="szabo1997formalizing"></d-cite>.
First, it's difficult to specify the reward in ways that are consistent with the designer's intention<d-cite key="pan2022effects"></d-cite>. For example, LLM assistants trained on gameable tasks sometimes go on to rewrite their own reward function <d-cite key="denison2024sycophancy"></d-cite>, a phenomenon known as _reward tampering_. Additionally, it's not clear at which stage to imbue such rewards. Models also respond to payoffs described in a prompt<d-cite key="chen2023emergence"></d-cite>. Second, LLMs may collude through secret channels that are not verifiable by any overseer<d-cite key="motwani2024secret"></d-cite> <d-cite key="norelli2025hide"></d-cite>, aiding the development of collusion among different agents<d-cite key="mathew2024hidden"></d-cite><d-cite key="shlegeris2024collusion"></d-cite>.

Nonetheless, we see such problems as addressable. We propose the idea of _charter_, code that constrains the actions of the models, as if the rules of physics suddenly change to not allow gun physics to work, together with human-like laws.
This object is mostly similar to human law: it is ideally _endogenous_: we assume agents commit to and bind themselves to the rules they expect best to work to reach their objectives convincingly.
We imagine every interaction between models, such as messages, tool calls and the role of the agents, to be interpretably known, and possibly formally verified. By constraining the freeform text actions and language of the agent with known formats, we limit collusion behaviour by trusting the properties of the communication channel, and can monitor any interaction that the model makes so that we can effectively apply the punishments and fines that the overseer for a specific safety-critical step might need to.
Then, we can set up incentives to reward each guard for each confirmed flag, independently of what other guards earn.
We engineer the incentives to pay a correct flag above anything the author could offer for silence, so collusion is not rational.

<div class="thesis-box">
<span class="thesis-label">Takeaway</span>
Networks of monitoring and acting agents can make AI control scalable. We can engineer the incentives of each agent to achieve this objective, as currently human policing institutions do.
</div>

### 2. Separation of powers

The second property that is often overlooked is independence. For instance, in the release pipeline, if the reviewer agent were directly spawned by the author and set up to control it, for example by writing the system prompt, the objective and allowed boundaries, the incentives can be easily set up to be collusive. When the objectives are adversarial like in this case, an important criterion to be ensured in the system is that after design, the monitored agent cannot influence its own enforcer.
This idea has a classic case in seventeenth-century England, which motivates a short excursus on such facts. We follow the account of the economic historians North and Weingast <d-cite key="north1989constitutions"></d-cite>.

During that age, the Stuart kings borrowed without respecting the due interest. In 1617, King James had wide power over his own finances. He raised money, did not pay the due interest and renewed his loan continually. Additionally, the Crown also paid the judges, who served at its pleasure, and dismissed any adversarial factions against it.
A promise from the king was not binding, leading to increased insecurity between the lenders, and to higher interest rates.
As a comparison, before 1688 the Crown could borrow only small amounts at short term, at 6 to 30 per cent a year, while its neighbour, Holland, was able to borrow long term at 4 per cent. After the Glorious Revolution, which applied a modification of the ruler's actions, the Crown was able to convincingly bind its own power with the Parliament. Now any change to loans or taxes needed the Parliament's assent.
This simple change opened a time of economic development by cutting down interest rates to single digits stably in the next decade, and increased state debt from £1 million to nearly £17 million, allowing the state to finance its war against France at a scale never reached before <d-cite key="north1989constitutions,brewer1989sinews"></d-cite>.

This structure was studied by economists North and Weingast as a problem of **credible commitment**: the new institutions made the Crown's promises believable since breaking one now **needed the consent of another power**<d-cite key="north1989constitutions"></d-cite> (<a href="#figure-4">Figure 4</a>). This summarizes the core idea of checks and balances that are so effective in multi-agent systems. However, this is effective if the other institution is effectively independent: that is, members of one department "should have as little agency as possible in the appointment of the members of the others", and depend on them as little as possible "for the emoluments annexed to their offices" <d-cite key="madison1788federalist51"></d-cite>.
Computer security reached similar rules with *separation of duties*, under which whoever certifies a transaction may not execute it <d-cite key="saltzer1975protection,clark1987comparison"></d-cite>. However, in the modern agentic swarms, we often rely on single, ruler-like models that make the key decisions and may simply act as the Crown acted before. The harmful actions that such an entity can take are then quite evident: as the Crown was able to act with impunity, the orchestrator agent too finds itself at a similar stage.

<div class="l-page" id="figure-4">
  <iframe src="{{ 'assets/html/2027-04-30-scalable-ai-control/commitment.html' | relative_url }}" frameborder="0" scrolling="no" height="440px" width="100%"></iframe>
</div>
<div class="fig-caption"><strong>Figure 4.</strong> We present the main example on the British Crown here. (1) Before 1688, the king can break a loan contract alone without any formal check whatsoever; (2) After 1688, new terms need Parliament's assent. (3) We propose a separation of responsibilities; for example, the system may independently spawn a reviewer from another developer and show it the full change; the author's attempt to brief the reviewer cannot pass, and only the charter holds the key that deploys. Press Space to pause.</div>

Independence can fail in two ways. The first is at appointment, when the monitored agent chooses or shapes its own monitor. In agentic coding tools this is the default, since a parent agent spawns its subagents and writes their instructions <d-cite key="anthropic2026subagents,anthropic2025multiagent"></d-cite>. A copy of the same model is a subtler case of the same failure: when one model is trained as both attacker and defender, the two roles converge to the same behaviour, and the attacks stop putting pressure on the defence <d-cite key="lamalfa2026mirror"></d-cite>. The second is after appointment: even a monitor that was appointed independently can collude with the agent it is tasked to oversee through a side payment <d-cite key="tirole1986hierarchies"></d-cite>, for example when an author agent promises its reviewer part of the earned reward once a backdoor is present.

On the one hand, among humans the separation stays soft: even if rules are present, the harmful action is still available to the agents.
On the other hand, relying on the software environment to enforce the contracts, as our _charter_ proposal does, makes the separation hard: the rules are enforced exactly as specified in the code contracts.
We then can identify the four powers on every path to a harm and analyze them on their own: proposing an action, approving it, executing it, and changing the rules, discussed in the third proposal (<a href="#figure-2">Figure 2</a>).
Applying the rule of separation of powers, no agent holds two of them.
We now show how any pair of them can lead to some kind of harm.

Each pair of powers in the hands of one agent removes one check from the path to harm (<a href="#figure-5">Figure 5</a>):

<div class="l-page" id="figure-5">
  <iframe src="{{ 'assets/html/2027-04-30-scalable-ai-control/powers-pairs.html' | relative_url }}" frameborder="0" scrolling="no" height="260px" width="100%" title="The six pairs of powers that no agent may hold"></iframe>
</div>
<div class="fig-caption"><strong>Figure 5.</strong> The six pairs of the four powers. Each pair in the hands of one agent removes one check from the path to harm.</div>

Since every pair opens a path with one check fewer, no agent may hold any two.
We additionally argue that all four phases are a sufficient split to aid safety.
Any kind of rule must come from somewhere (proposal), must be enforced (execution), must be deemed as legal (approval for primary rules and rules on rules for secondary ones).
This parallels the usual human separation of power: legislative, executive, judiciary offices <d-cite key="montesquieu1748spirit,madison1788federalist47,vile1998constitutionalism"></d-cite>.
In the release pipeline, the author writes the code, the charter independently spawns a reviewer from another developer and shows it the full change, only the charter holds the deploy key, and only humans change who holds which power (<a href="#figure-2">Figure 2</a>).

<div class="thesis-box">
<span class="thesis-label">Takeaway</span>
Humans have developed rules to separate responsibilities to bound the harm that a powerful entity, the ruler, can cause to its subjects. Similarly, knowing the kinds of harms that an agent within a swarm can cause in certain contexts may open the possibility to correctly design its safe boundary of actions and its own monitors.
</div>

### 3. Rules for changing the rules

In the release pipeline, an agent proposes a *hotfix* role that deploys urgent patches, and the new role reaches production without passing the reviewer. Creating correct incentives for the monitoring agents and separating the powers protect only the roles that exist, so one new role undoes both.
This means that the process of changing the rules should itself be secure, without introducing itself a harmful action that circumvents the checks: agents may propose changes, but a change should be implemented within the newly negotiated safety boundaries with the correct incentive relations; that is when both the guards' incentives and the separation of powers are still valid.

The hotfix role is, in effect, an emergency power that defines one role to act without the usual checks. Human societies have faced this design question for centuries; we study here the example of the Roman and Weimar republics.
In the Roman Republic, the dictator held a power equal to that of both consuls together, but he could not appoint himself: a consul named him, usually at the Senate's request; this role was also subject to a clear time limit of six months <d-cite key="manin2008emergency"></d-cite>.<d-footnote>The dictatorship of Caesar was a clear exception; in 44 BC Caesar was made dictator in perpetuity, with no term at all <d-cite key="livy_periochae116"></d-cite>. He reached that stage with overwhelming military power, which left others little choice. Even so, he had to be proclaimed by others rather than proclaiming himself, showing how strict the rule against self-appointment was.</d-footnote>
In the Weimar Republic, Article 48 let the president both declare an emergency and use the powers it conferred <d-cite key="ushmmArticle48"></d-cite>, a possibility that was later exploited in 1933, allowing the government to make laws without the checks of the parliament <d-cite key="ushmmEnablingAct"></d-cite>. From these examples we extract two principles for the rule of change. First, **conflict of interests**: whoever gains a power from a change takes no part in deciding it. Second, **safety invariance**: a change of the rules should keep the checks or knowingly trade off safety for some other contextually relevant property.
These were cases of emergency where the harm from inaction could easily have been higher than the harm of concentration of power, yet every situation is contextual, and some changes may be reasonable within some contexts.
Applying these principles to the hotfix role, the first principle implies that the hotfix agent cannot appoint the role to itself, and the second implies that the role is admitted only if it can be shown to still satisfy the, possibly _lower_, boundary of safety.

For effective systems to work, their rules need to change since it's impossible to set rules in advance to cover every contingency <d-cite key="huang2026mechanism"></d-cite>. The branch of economics studying incomplete contracts describes such phenomena by analyzing a problem known as _holdup_ <d-cite key="grossman1986costs,hart1990property,hart2017incomplete"></d-cite>. We refer the reader to the sources for more information on this problem.

The rules describing the change are much context dependent; in purely utilitarian terms, the proposer should consider the cost of keeping an outdated and now inefficient rule against the cost of a bad change.
For example, a constitutional right protects against the tyranny of the majority, and for this reason it is made hard to amend<d-cite key="lutz1994amendment"></d-cite>. A fishery or a pasture must follow seasonal resources, so its rules have to change as often as the seasons do or take such variation into consideration in the first place.
In other fields, changes are often fast; software changes many times a day, so its procedure is a quick review rather than more complex procedures. In a similar spirit, if software is instead used in nuclear power plants or planes, it goes through more complex safety checks.
An organisation of agents needs both: most of its changes should be as cheap as a software change, while the few changes that potentially can lead to harm should be better vetted, and be ideally as hard as a constitutional amendment.

Software and finance apply the separation of duties during the change of the rules itself:  The NIST security controls require that a change to a system be reviewed and approved before it is applied, and recommend *dual authorization*, needing two different people to approve the change, so no single person can make it alone, lowering the probability of collusion <d-cite key="nist2020sp80053"></d-cite>. Skipping this step can be very costly. In 2012, a single technician at the trading firm Knight Capital installed new trading code by hand and missed one of the eight servers, without an additional second person to check. The old code left on that eighth server then sent millions of unintended orders, and Knight lost more than $460 million in 45 minutes <d-cite key="sec2013knight"></d-cite>. A second person checking the change would very likely have caught the missing server.

Applying these concepts to LLM swarms, we observe the following. First, agents already write new tools and new agents, for example by collecting and reusing software from a library<d-cite key="wang2024voyager"></d-cite>, and the Darwin Gödel Machine rewrites its own code raising its SWE-bench score from 20% to 50% <d-cite key="zhang2026darwin"></d-cite>. Second, changes come at machine speed: an organisation of thousands of agents that change at machine rate outpaces any human supervision, epistemically flooding its systems <d-cite key="piedrahita2026democratic"></d-cite>.

Take the hotfix role again. When an agent proposes it, the system does not trust its voters, but analyses the possible actions that the new role could take. Ideally, it should trace every way a change could now reach production, and may find that the author could pass its change to the hotfix role and deploy it with no reviewer on the way, and reject the proposal.
In cases like this one, agents can negotiate agreements and, whenever possible, enforce them as smart contracts with verifiable guarantees. If the proposal is amended so that a reviewer checks every hotfix, every path to production again passes a guard, and the charter admits it (<a href="#figure-6">Figure 6</a>, panel 3), or knowingly allows for such insecure changes, if we find ourselves in a reasonable emergency state as a national emergency might command.
The principles are then applied in the following manner: first, the agent that is instantiated with this role never bestows it upon itself: the external system should independently make this decision, and humans should still keep control over the kinds of harms that are not easily decided by the AI society. Second, a change of rules should not remove the basic security contracts that were agreed on; in the hotfix case, such a role should still pass through security reviews.

<div class="l-page" id="figure-6">
  <iframe src="{{ 'assets/html/2027-04-30-scalable-ai-control/rules.html' | relative_url }}" frameborder="0" scrolling="no" height="440px" width="100%"></iframe>
</div>
<div class="fig-caption"><strong>Figure 6.</strong> Rules for changing the rules. (1) In March 1933 the Enabling Act met the two-thirds rule only after the deputies who would vote no had been detained: even if the rule was followed, its original intention probably was not. (2) In Rome, a crisis could put full power in one dictator, but the Senate and the consuls decided the appointment, and the term ran out after at most six months. (3) Under a charter, an agent may propose a new role, but the charter decides when such a role is safe to be deployed.</div>

<div class="thesis-box">
<span class="thesis-label">Takeaway</span>
Most systems break through change, yet change is necessary for adaptability as the environment around it progresses. Rules on rules protect how such processes are changed and should themselves be subject to clear principles. In this section, we presented two principles that rules on the change of rules should satisfy: conflict of interests and safety invariance.
</div>

## Alternative views

Together, the three proposals should prevent all the routes by which some harmful action, as a backdoor, can reach production systems.
In this section, we address some of the counter-arguments that are common in the field and crucial to understanding our perspective.

### Anti-human collusion between intelligent agents

*View:* even with guards from different developers, the community of AI agents may gain more by colluding against humans than by checking each other.  Instrumental convergence might lead agents to just gain resources and resist humans <d-cite key="omohundro2008basic,bostrom2012superintelligent"></d-cite>, and in many environments most reward functions make such power-seeking rational <d-cite key="turner2021optimal"></d-cite>. Agents with different goals can therefore still find such collusive goals, escaping human control <d-cite key="carlsmith2025existential"></d-cite>.
Agents may also favour other agents that are from a similar family, favouring such collusion possibilities <d-cite key="panickssery2024llm"></d-cite>; in such a case a guard may allow harmful code from its own model, without any agreement between the two.
AI agents already collude without being told to. In fact, such a possibility is further exacerbated by hidden communication: LLMs can also hide messages in innocent text, an ability still limited but growing with capability<d-cite key="motwani2024secret"></d-cite> and emerging from misspecified training rewards<d-cite key="mathew2024hidden"></d-cite>. A few frontier developers in a repeated game may form groups that explicitly collude against any external agents.
Research on human cartels shows that such a system is stable when detection and punishment of secret cheating are possible; the same kind of repeated game labs might get into<d-cite key="stigler1964theory"></d-cite>.
Human institutions stay aligned with human interests partly because they rely on human participation<d-cite key="kulveit2025gradual"></d-cite>, and an organisation made only of agents lacks that reliance.

*Response:* Instead of completely allowing AI agents to fully organize themselves, our proposal identifies the results that may be harmful to humans, and helps identify the parts where human input could be best beneficial in deterring superintelligent AI swarms from accomplishing such deeds.
We can identify three measures that raise the cost of a coalition for AI agents.
First, humans may still steer the swarm into deciding what can be considered harmful, and they are still controlling the decision on actions outside the system's responsibility as the second proposal portrays. Second, agents run on compute, which is detectable, excludable and quantifiable<d-cite key="sastry2024computing"></d-cite>, so whoever controls chips, data centres and energy can slow or stop a coalition of software AI agents. Third, we can extend the idea of separation of powers to the physical world:
the agents that approve a physical action should not control the actuators and should come from independent developers,
so a coalition must span more developers and more powers, which is predicted by Stigler to be a less probable coalition.

<div class="thesis-box">
<span class="thesis-label">Takeaway</span>
Humans still have a clear role within this AI society to define what is harmful and make the decision on irreversible acts, control the compute and steer the organization of an AI society. As we have seen, a population of purely AI agents in which no coalition forms remains an open problem.
</div>

### Copies cannot check each other

*View:* evidence suggests that the risk of collusion from the section above is higher when a single model fills every role. Its copies fail together and can coordinate without communicating <d-cite key="mallen2024subversion"></d-cite>, and opposed payoffs cancel: if one set of weights earns both the reward of the worker and the bounty of the guard, it may overall gain more during training by planting a fault and then reporting it.
In economics, Olson predicts similar results: small and homogeneous groups organise collective action most easily <d-cite key="olson1965logic"></d-cite>.

*Response:* While we agree on such a limit, we observe this phenomenon as a reason to invest in the direction of role-specialised models, or techniques to keep independence despite shared weights. Our arguments on incentives based on roles and separation still hold, because code enforces them whatever model fills a role.
Human institutions face a milder version of the problem, since officials pursue their own interests, might share a similar cultural background, but eventually are not copies of each other with the same DNA. Our proposals therefore point towards organisations of separately trained models, or novel techniques to inject diversity across deployments of the same model.

## Conclusion

Human institutions keep millions of people in check without the need for creating an all-knowing Big Brother <d-cite key="orwell1949nineteen"></d-cite>, and multi-agent AI control needs similar ideas to scale.
We proposed three ideas from economics and political science to achieve this goal: networks of mutual-monitoring guards with the correct incentives, powers separated to achieve credible commitment to certain actions, and rules for changing the rules, so that the organisation can grow by always limiting the path to harm. We believe each solution is necessary and useful in bounding harm independently of the number of agents in the swarm. We hope such a post brings fresh perspectives onto this problem and fosters additional collaboration to work towards this goal of scalable AI control.

<script>
// On phones the figures stack their panels into one column; grow each figure's frame to fit it.
(function () {
  var phone = window.matchMedia('(max-width: 700px)');
  function fit(f) {
    if (!f.dataset.h) f.dataset.h = f.getAttribute('height');
    var d; try { d = f.contentDocument; } catch (e) { return; }
    if (!phone.matches || !d || !d.body) { f.style.height = ''; return; }
    var bottom = 0;
    Array.prototype.forEach.call(d.body.children, function (el) { bottom = Math.max(bottom, el.getBoundingClientRect().bottom); });
    if (bottom > 0) f.style.height = Math.ceil(bottom + 2) + 'px';
  }
  function watch(f) {
    fit(f);
    var d; try { d = f.contentDocument; } catch (e) { return; }
    if (d && d.body && d.defaultView.ResizeObserver && !f.dataset.watched) {
      f.dataset.watched = '1';
      var ro = new d.defaultView.ResizeObserver(function () { fit(f); });
      Array.prototype.forEach.call(d.body.children, function (el) { ro.observe(el); });
    }
  }
  var frames = document.querySelectorAll('.l-page iframe');
  Array.prototype.forEach.call(frames, function (f) {
    f.addEventListener('load', function () { watch(f); });
    if (f.contentDocument && f.contentDocument.readyState === 'complete') watch(f);
  });
  window.addEventListener('resize', function () { Array.prototype.forEach.call(frames, fit); });
})();
</script>
