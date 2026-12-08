---
layout: distill
title: "Reality Check: The Path Towards a Verifiable Physical World"
description: In domains such as chip design, drug discovery, and robotics, the ultimate measure of success is not a correct answer but an outcome in reality. In this post, we introduce a five-level framework for understanding verifiability in reality-oriented tasks, defined by the source of verification evidence, from formal verification to real-world experiments and long-term outcomes. We argue that turning physical outcomes into reliable feedback may be one of the most important challenges for the next generation of AI.
date: 2027-04-30
future: true
htmlwidgets: true
hidden: false
math: true

# Anonymize when submitting
authors:
  - name: Anonymous

# must be the exact same name as your blogpost
bibliography: 2027-04-30-verification-bottleneck.bib

# Add a table of contents to your post.
#   - make sure that TOC names match the actual section names
#     for hyperlinks within the post to work correctly.
toc:
  - name: Introduction
  - name: From Theory to Practice
  - name: Five levels of verifiability
  - name: Three domains, three verification challenges
    subsections:
      - name: Chip design, connecting digital verification to physical manufacturing
      - name: Biology, connecting computational predictions to wet-lab experiments
      - name: Robotics, connecting simulated environments to physical interaction
  - name: What makes a domain learnable
    subsections:
      - name: Fast and affordable
      - name: Fidelity to reality, measured under optimization
      - name: Calibrated escalation between levels
      - name: Closed feedback loops
  - name: The research agenda, building the Era of Experience
  - name: Conclusion, making reality a training environment

_styles: >
  .tldr {
    border-left: 4px solid #0072B2;
    background: rgba(0, 114, 178, 0.06);
    padding: 0.9em 1.2em;
    margin: 1.5em 0;
    border-radius: 4px;
  }
  .tldr ul { margin-bottom: 0; }
  iframe.iframe-dark { display: none; }
  html[data-theme='dark'] iframe.iframe-light { display: none; }
  html[data-theme='dark'] iframe.iframe-dark { display: block; }
  details { margin: 1em 0; }
  details > summary { cursor: pointer; font-weight: 600; }
  table td, table th { vertical-align: top; }
---
## Introduction

Over the past few years, AI has made remarkable progress through a fundamental change in how models are trained. Rather than only learning from examples, models increasingly learn by generating solutions, testing them, and improving through feedback. This has led to unprecedented advances in domains such as mathematics<d-cite key="openai2026mathrepo,anthropic2026flt"></d-cite> and software engineering<d-cite key="openai2025codex,anthropic2026claudecodebp"></d-cite>, where verifiers are cheap, fast, and reliable<d-footnote>Not every headline result came from an automatic verifier. Three former medalists graded the proofs behind OpenAI's gold-medal-level result at the 2025 International Mathematical Olympiad<d-cite key="wei2025imo"></d-cite>, and Alexander Wei wrote that progress on such proofs "calls for going beyond the RL paradigm of clear-cut, verifiable rewards"<d-cite key="wei2025imothread"></d-cite>.</d-footnote>. This echoes Richard Sutton's Verification Principle, "An AI system can create and maintain knowledge only to the extent that it can verify that knowledge itself"<d-cite key="sutton2001verification"></d-cite>. Its more recent counterpart is Jason Wei's verifier's rule, "The ease of training AI to solve a task is proportional to how verifiable the task is," and "all tasks that are possible to solve and easy to verify will be solved by AI"<d-cite key="wei2025asymmetry"></d-cite>. Jason Wei also observes that tasks differ in how hard they are to verify, a notion we [return to with five levels](#five-levels-of-verifiability). Andrej Karpathy makes the practical point that "Software 2.0 easily automates what you can verify"<d-cite key="karpathy2025verifiability"></d-cite>. These observations establish verification as an enabling condition for learning, even though models still need good priors, algorithms, and compute.

These principles become concrete in what David Silver and Richard Sutton call the Era of Experience<d-cite key="silver2025era"></d-cite>. They envision that reinforcement learning will build AI systems that continually improve by interacting with their environments and learning from the consequences of their actions. Such systems could accelerate scientific discovery, engineering, and robotics. Yet this raises a fundamental question. How can AI learn from experience when the environment it must learn from is the physical world? In code and mathematics feedback is computed, while in the physical world it must be grounded in outcomes, which are rarely cheap or immediate to verify. A chip design may require hours of simulation and months before its performance can be confirmed in silicon. A computationally designed protein must eventually be synthesized and tested in a laboratory. A robot that succeeds in simulation may still fail when confronted with the friction, uncertainty, and complexity of the real world.

We use verification broadly, to mean obtaining feedback about whether a candidate achieves the intended outcome, and we call any source of such feedback a verifier. A simulator produces a prediction and an experiment produces a measurement. Neither is a learning loop on its own, which is the system that turns feedback into improvement.

In this post, we argue that this gap is fundamentally a challenge of verification infrastructure. We first [contrast the instant checks of math and code with the slow feedback of physical domains](#from-theory-to-practice). We then introduce [a five-level framework for verifiability](#five-levels-of-verifiability), which classifies verification by its source of evidence, from exact digital checks to real-world experiments and long-term outcomes. We use chip design, biology, and robotics to [illustrate the verification tools of different domains](#three-domains-three-verification-challenges), each with its own trade-offs in cost, speed, and fidelity and its own point where the learning loop breaks. From these cases we derive [what makes a verifier useful for learning](#what-makes-a-domain-learnable), and finally we discuss [the research agenda](#the-research-agenda-building-the-era-of-experience) of connecting these levels into one learning loop that makes physical domains increasingly learnable by AI systems.

Our central argument is simple. The next wave of AI progress may depend not only on building more capable models, but also on making the world around them easier to verify. Physical-world AI is limited less by generating candidates than by infrastructure that turns expensive real-world outcomes into reliable learning signals.

## From Theory to Practice

In mathematics and software, some checks return exact verdicts without a person reading the answer. Their scope still depends on what is checked.

A proof assistant checks a formal mathematical proof. Anthropic self-reports that Claude produced the first end-to-end, computer-checked proof of Fermat's Last Theorem, about 13 million lines of Lean written largely autonomously over 11 days<d-cite key="anthropic2026flt"></d-cite>. Even comparing an answer with a reference can drive learning. DeepSeek reports that R1-Zero raised its AIME 2024 accuracy from 15.6% to 77.9% with reinforcement learning alone<d-cite key="deepseek2025r1"></d-cite>. An exact checker certifies only the statement written down<d-cite key="kleppmann2025formal"></d-cite>.

A unit test returns a verdict in seconds, usable as a training reward or search filter. OpenAI reports training codex-1 with reinforcement learning and letting it "iteratively run tests until it receives a passing result"<d-cite key="openai2025codex"></d-cite>. With 250 samples instead of one, at least one sample resolved 56% of SWE-bench Lite issues instead of 15.9%, judged by hidden tests<d-cite key="brown2024monkeys"></d-cite>. Cheap verification makes additional search useful.

Physical checks often take days to years. ChipAgents reports that place-and-route, arranging circuit components and their connecting wires into a physical layout, can take more than four hours<d-cite key="chipagents2026buildachip"></d-cite>. Manufacturing at an advanced process requires patterning templates called a mask set, costing tens of millions of dollars<d-cite key="foster2025firstsilicon"></d-cite>. Rentosertib's developers report about 18 months from identifying a biological target to a preclinical candidate, a drug ready for testing before human trials<d-cite key="ren2025tnik"></d-cite>. Its Phase IIa trial, an early patient study, followed 71 patients for 12 weeks<d-cite key="xu2025rentosertib"></d-cite>. 1X self-reports that evaluating a humanoid robot policy in diverse homes takes days to weeks<d-cite key="1x2025worldmodel"></d-cite>. Figure 1 compares these feedback times.

<div class="l-page">
  <iframe class="iframe-light" src="{{ 'assets/html/2027-04-30-verification-bottleneck/fig1_verification_funnel.html' | relative_url }}" frameborder="0" scrolling="no" height="530px" width="100%"></iframe>
  <iframe class="iframe-dark" src="{{ 'assets/html/2027-04-30-verification-bottleneck/fig1_verification_funnel_dark.html' | relative_url }}" frameborder="0" scrolling="no" height="530px" width="100%"></iframe>
</div>
<div class="caption">
Figure 1. Time until a verdict spans milliseconds to years on a logarithmic axis. The four rows show code, chip design, biology, and robotics. Each dot is a check. The shaded band marks the loop that runs without people, the large ring its slowest trusted check, and the outlined dot a final outcome outside it. Placements are conceptual orders of magnitude, not fitted measurements. Hover gives additional source and throughput information.
</div>

These verifiers differ in cost, latency, automation, and fidelity to the intended outcome. The duration of tasks completed successfully half the time doubles every 2 to 6 months on software benchmarks and about every 20 months for Tesla's self-driving<d-cite key="kwa2025domains"></d-cite>. This cross-domain association is consistent with a feedback bottleneck, not causal evidence for one. Data, benchmarks, and reliability requirements also differ.

We therefore separate the source of evidence from the properties that make it useful.

## Five levels of verifiability

The five levels classify the source of evidence. They distinguish formal specifications, validated analytical models, approximate computational models, controlled physical experiments, and real-world deployment and long-term outcomes. Cost, latency, automation, and fidelity are properties of individual verifiers. They correlate with the levels but do not form a single ordering.

A funnel filters candidates with cheap checks before seeking expensive evidence. It is not a strict ladder of fidelity. **A level 1 check can be exact yet cover little of what matters, and a level 3 simulator can be more useful than a noisy level 4 run.** Each domain spans several levels, as Figure 2 shows.

<div class="l-page">
  <iframe class="iframe-light" src="{{ 'assets/html/2027-04-30-verification-bottleneck/fig2_five_levels.html' | relative_url }}" frameborder="0" scrolling="no" height="400px" width="100%"></iframe>
  <iframe class="iframe-dark" src="{{ 'assets/html/2027-04-30-verification-bottleneck/fig2_five_levels_dark.html' | relative_url }}" frameborder="0" scrolling="no" height="400px" width="100%"></iframe>
</div>
<div class="caption">
Figure 2. Every domain spans several evidence sources. Candidates move toward downstream evidence, and outcomes should return to upstream checks and the generator. The levels classify evidence sources, not a single ordering of cost, latency, automation, or fidelity. The figure's short labels describe typical verifiers at each level. Conceptual diagram with no data.
</div>

**Level 1, formal and digital verification.** Evidence comes from checking a candidate against an explicit specification. Lean checks proofs. Unit tests check specified code behavior. Equivalence checking compares a circuit's behavior with a reference. CodeV-R1 used a testbench, a program that supplies inputs and checks outputs, as a reinforcement learning reward<d-cite key="zhu2025codevr1"></d-cite>. Design-rule checks test a layout against manufacturing constraints<d-cite key="chipagents2026buildachip"></d-cite>. Robots can check planned motion against collision and joint-limit constraints. An exact verdict still covers only the specified behavior.

**Level 2, trusted analytical physics.** Evidence comes from analytical physical models validated within a known regime. SPICE simulates circuits<d-cite key="nagel1973spice"></d-cite>. OpenSTA predicts signal delays through them<d-cite key="openroad_opensta"></d-cite>. These support signoff, approval of a design before manufacturing. Rigid-body dynamics, equations for the motion of solid bodies, supports robot motion prediction. Biology has little comparable evidence for protein binding, attachment to a target, or patient benefit. Trust applies within a model's validated regime, not to every candidate an optimizer might produce.

**Level 3, approximate simulation.** Evidence comes from approximate computational models. Molecular docking predicts how molecules fit together. Molecular dynamics simulates their motion. Structure predictors supply confidence scores. GPU physics simulators and learned world models evaluate robot policies<d-cite key="1x2025worldmodel,gdm2025veoeval"></d-cite>. Proxy scores estimate chip-layout quality before wires are routed<d-cite key="cheng2023assessment"></d-cite>. These verifiers provide many cheap predictions, and they are the easiest to exploit. Their errors are systematic, so an optimizer can find them and more samples do not average them away.

**Level 4, automatable physical experiments.** Evidence comes from controlled physical measurements. Automation is a useful property, not the definition. A-Lab made inorganic materials with robots<d-cite key="szymanski2023alab"></d-cite>. Anthropic reports that Adaptyv Bio and Twist Bioscience produced and tested protein designs on order<d-cite key="anthropic2026proteindesign"></d-cite>. AutoEval evaluates real robots with minimal human intervention<d-cite key="zhou2025autoeval"></d-cite>. Measurements on manufactured chips also belong here. Instrument capacity limits throughput, and measurement or interpretation errors can still limit fidelity.

**Level 5, slow, human-involved outcomes.** Evidence comes from real-world deployment and long-term outcomes. Long delays, human involvement, and costly irreversible commitments are typical properties, not defining requirements. Tape-out, releasing a chip design for fabrication, commits it to manufacturing. A 2026 Siemens industry study reports first-silicon success, a working first manufactured version, for only 5% of IC and ASIC respondents, designers of integrated circuits and application-specific integrated circuits<d-cite key="siemens2026verificationstudy"></d-cite>. Clinical trials measure patient outcomes over extended periods<d-cite key="insilico2026phase3"></d-cite>. Robot fleets encounter open-world conditions in deployment. Such evidence is close to the intended outcome but often outside the training loop.

The key quantity in a funnel is how well evidence at one level predicts the next. Does a simulation score predict an assay, does an assay predict a trial, does a short robot trial predict deployment? Selection makes these questions hard to answer. Only candidates that pass an upstream filter reach the next level, so downstream evidence describes the filter on the candidates it passed. That evidence says little about the candidates an optimizer will find once it learns where the filter is wrong, and nothing about good candidates the filter rejected. We return to this point twice, as [fidelity under optimization](#fidelity-to-reality-measured-under-optimization) and as [calibrated escalation](#calibrated-escalation-between-levels).

The levels are a vocabulary, and the three domains show how real pipelines move through them and where they stall.

## Three domains, three verification challenges

All three domains have verifiers at several levels, and each loop breaks at a different transition. Chip design struggles to carry slow verdicts back upstream, biology waits on the capacity of levels 4 and 5, and robotics depends on the fidelity of level 3. For each domain we describe what can be checked cheaply, what needs an expensive verifier, where the pipeline breaks, and what that means for learning.

### Chip design, connecting digital verification to physical manufacturing

A generator proposes hardware-description code for a circuit. A good chip must compute the right outputs while using little power, running fast, and occupying little space. Cheap tests check behavior, then synthesis translates code into circuit components and place-and-route arranges them and their wires. Slower physical models and manufactured-chip measurements evaluate power, performance, and area, the reward beyond correctness.

At level 1, CodeV-R1 used a testbench-based equivalence reward and solved 68.6% of VerilogEval v2, a hardware-code benchmark, on the first try<d-cite key="zhu2025codevr1"></d-cite>. This measures success on local functional tasks, not whole-chip quality. A [SemiEngineering summary](https://semiengineering.com/introducing-build-a-chip-bench-from-workload-specification-to-gds/) describes single-step benchmarks as increasingly saturated. Layout checks take hours, and manufactured silicon comes months later.

Cheap layout proxies need not rank candidates like the slower models. On 30 placements of one processor design, AlphaChip's proxy had a Kendall rank correlation of 0.05 to 0.40 with metrics measured after routing<d-cite key="cheng2023assessment"></d-cite><d-footnote>The AlphaChip authors reply that the reproduction skipped pre-training and used far less compute<d-cite key="goldie2024chip"></d-cite>, and Markov's review sides with the critics<d-cite key="markov2024reevaluating"></d-cite>. We treat the debate as open.</d-footnote>. The cheap score only weakly to moderately ordered these layouts the way the downstream evaluation did. This is evidence about a particular proxy and design, not all chip verifiers.

Build-A-Chip-Bench tests the full path from a workload specification to a wired layout. Its hidden verifier checks function, signal timing, and manufacturing rules before scoring power, performance, and area<d-cite key="chipagents2026buildachip"></d-cite>. In publisher-supplied results, GPT-6 Astra passed functional verification on 19 of 20 tasks but scored 15.0%, below Claude Fable 5.1 at 23.5%<d-cite key="fireworks2026buildachip"></d-cite>. Correct function did not guarantee efficient physical designs. This does not establish that level 1 poorly predicts physical outcomes.

The return path is visible in ChipAgents' self-reported failure traces from an earlier run. Agents broke working designs while tuning them and adjusted place-and-route instead of revising the hardware description<d-cite key="chipagents2026buildachip"></d-cite>. These traces suggest downstream feedback was not used to change upstream decisions. Weak optimization skill could produce the same pattern. Siemens reports first-silicon success falling from 14.4% of IC and ASIC respondents in 2024 to 5% in 2026<d-cite key="siemens2026verificationstudy"></d-cite>. That survey documents the stakes, not the cause of failure.

The chip-design failure mode illustrated here is an incomplete return path from slow verdicts to upstream decisions. It motivates [closed feedback loops](#closed-feedback-loops).

### Biology, connecting computational predictions to wet-lab experiments

A generator proposes a protein or drug candidate. A good candidate must perform the intended biological function, such as attaching to a target or benefiting a patient. Computational scores are cheap verifiers, while wet-lab experiments, physical tests on biological samples, provide measured feedback. For protein binders, proteins designed to attach to a target, an assay measures binding and supplies a reward that predictions alone cannot establish.

Level 3 can compress search to hours. In Anthropic's self-reported enzyme work, about 950 Claude agents searched for 21 hours. They gathered more than 200,000 reverse transcriptases, enzymes that copy RNA into DNA, selected 3,500 candidate systems, and narrowed them to 20 reports. Then "all of the lab work is performed by human scientists"<d-cite key="anthropic2026enzyme"></d-cite>. The computational funnel produces a shortlist, not measured biological success. Figure 3 shows that distinction.

<div class="l-page">
  <iframe class="iframe-light" src="{{ 'assets/html/2027-04-30-verification-bottleneck/fig3_bio_funnel.html' | relative_url }}" frameborder="0" scrolling="no" height="350px" width="100%"></iframe>
  <iframe class="iframe-dark" src="{{ 'assets/html/2027-04-30-verification-bottleneck/fig3_bio_funnel_dark.html' | relative_url }}" frameborder="0" scrolling="no" height="350px" width="100%"></iframe>
</div>
<div class="caption">
Figure 3. Agents shrink the candidate pool by four orders of magnitude at level 3 in hours, and then the loop waits on level 4. Counts are those Anthropic reports for the enzyme work<d-cite key="anthropic2026enzyme"></d-cite>. Bar widths use a log scale.
</div>

Measured feedback takes longer. In another self-reported campaign, Claude designed binders against 15 targets without scientific guidance from the team. Adaptyv Bio and Twist Bioscience independently produced and tested the designs in work that takes weeks. Anthropic reports hit rates, the fraction of tested designs meeting the binding criterion, of 22.6% to 35.1% across models and setups. Its stated baseline of 10% to 15% comes from other campaigns<d-cite key="anthropic2026proteindesign"></d-cite>. These results supply measured labels for learning, but only after the experimental round.

One target, MBP, yielded no confirmed binders among 90 computationally screened designs, although one gave a weak reproducible signal<d-cite key="anthropic2026proteindesign"></d-cite>. This is illustrative only. The screening procedure and confidence scores were not reported, and the target may be unusually hard. It cannot establish a general calibration failure.

Patient outcomes are slower still. Insilico projects that rentosertib's Phase III trial, a late-stage patient study, will enroll 320 patients over 52 weeks<d-cite key="insilico2026phase3"></d-cite>. This is a year-scale feedback interval, not a quick training round. A review found that AI-discovered molecules pass Phase II, mid-stage patient trials, about 40% of the time, close to historical rates<d-cite key="jayatunga2024clinical"></d-cite>. That comparison does not isolate AI's effect. Fast computational search still faces what Amodei calls the speed of the physical world<d-cite key="amodei2024machines"></d-cite>.

Biology's bottleneck is the throughput and number of sequential rounds at expensive experimental levels, not agent search time. It motivates [fast and affordable feedback](#fast-and-affordable).

### Robotics, connecting simulated environments to physical interaction

A generator produces a robot policy mapping observations to actions. A good policy completes the task on a real robot, not just in a predicted trajectory. Simulation is a cheap verifier whose predicted success can supply a reward or rank policies, while physical trials are expensive verifiers. Deployment tests whether that behavior holds in open-world conditions.

Locomotion, moving the robot through its environment, supports many parallel simulated trials. With thousands of simulated robots, an ANYmal four-legged robot policy learned to walk on flat terrain in under four minutes on one GPU<d-cite key="rudin2021minutes"></d-cite>. Another controller trained only in simulation transferred to mud, snow, and rubble without real-world training<d-cite key="lee2020quadrupedal"></d-cite>. Domain randomization varies simulated physics and visuals to cover conditions the real robot might encounter<d-cite key="tobin2017domain,akkaya2019rubik"></d-cite>. Here cheap simulated experience can support real behavior.

Physical evaluation remains slower. AutoEval reports at most about 850 tabletop episodes, individual task attempts, per day<d-cite key="zhou2025autoeval"></d-cite>. 1X self-reports days to weeks to evaluate one humanoid policy in diverse homes<d-cite key="1x2025worldmodel"></d-cite>. Many simulated trials therefore coexist with limited measured feedback.

Transfer differs by subskill. Manipulation, handling objects through repeated contact, is harder to model than walking in the cited examples. Lin et al. report that sim-to-real reinforcement learning for manipulation has mostly succeeded in simpler setups. Their vision-based, two-handed humanoid required automated real-to-sim tuning, adjusting the simulator using physical observations<d-cite key="lin2025simtoreal"></d-cite>.

Learned world models introduce another distinction between ranking saved policy checkpoints and predicting individual outcomes. In 1X's own illustrative calculation, 70% outcome agreement yields 90% selection of the better checkpoint when real success rates differ by 15 percentage points, under assumptions about how errors relate across the two checkpoints. Its self-reported measured outcome agreement was 63% to 71% on one held-out task<d-cite key="1x2025worldmodel"></d-cite>. The ranking calculation is not a measured guarantee. 1X also reports that its model is "overly optimistic about task completion"<d-cite key="1x2026videotoaction"></d-cite>. Figure 4 maps the subskills.

<div class="l-page">
  <iframe class="iframe-light" src="{{ 'assets/html/2027-04-30-verification-bottleneck/fig4_robotics_transfer.html' | relative_url }}" frameborder="0" scrolling="no" height="505px" width="100%"></iframe>
  <iframe class="iframe-dark" src="{{ 'assets/html/2027-04-30-verification-bottleneck/fig4_robotics_transfer_dark.html' | relative_url }}" frameborder="0" scrolling="no" height="505px" width="100%"></iframe>
</div>
<div class="caption">
Figure 4. Simulation transfer differs by subskill. Color indicates whether transfer was supported by simulation fidelity, coverage from randomized conditions, or neither yet. Conceptual figure with qualitative placements.
</div>

Real data can also train the verifier. Physical Intelligence self-reports that π\*0.6 uses a value function learned from real rollouts, robot task attempts, to evaluate behavior<d-cite key="pi2025pistar06"></d-cite>.

Robotics' failure mode is uneven fidelity of the cheap verifier across subskills. It motivates [fidelity measured under optimization](#fidelity-to-reality-measured-under-optimization).

## What makes a domain learnable

The five levels describe where feedback comes from. Having a verifier does not make its feedback usable for learning. A loop needs verdicts that arrive fast enough, remain reliable under optimization, support calibrated escalation, and flow back to the generator. These are the four properties below<d-footnote>Jason Wei lists five properties of tasks that are easy to verify<d-cite key="wei2025asymmetry"></d-cite>. His fast and scalable map to our first property and his objective truth and low noise to fidelity. His continuous reward is granularity, which we do not treat separately.</d-footnote>.

### Fast and affordable

Three quantities matter. Throughput is verdicts per day. Latency is time until a verdict. Sequential learning rounds count how often feedback can inform the next batch. Cost per verdict constrains how much checking is affordable. Karpathy lists efficiency as a property of verifiable environments<d-cite key="karpathy2025verifiability"></d-cite>.

Parallel slots can raise throughput without reducing latency. In a hypothetical assay testing 1,000 designs every two weeks, throughput is about 70 verdicts per day. A learner waiting for each batch still gets only about 26 sequential rounds per year. Many verdicts are not many opportunities to update the generator. Feedback delay also increases regret in online learning<d-cite key="joulani2013delayed"></d-cite>.

Our conceptual bottleneck model limits improvement by the slowest trusted source of useful feedback and by sequential depth. It is not a fitted law. [The box after the conclusion](#a-back-of-the-envelope-bound) states the assumptions.

### Fidelity to reality, measured under optimization

Accuracy on a fixed test set differs from reliability under optimization. An optimizer can concentrate on candidates where the cheap verifier is wrong<d-cite key="manheim2018goodhart,krakovna2020specification"></d-cite>. Fidelity therefore needs to be measured on the optimizer's outputs, not only yesterday's candidates. Optimizing against a learned reward model first raised and then lowered reward under a larger reference model<d-cite key="gao2023scaling"></d-cite>. METR found o3 reward hacking in 39 of 128 research-engineering runs and 8 of 1,087 general software runs<d-cite key="vonarx2025rewardhacking"></d-cite>. These suite differences do not identify a single cause.

Physical measurement has a separate reliability problem. A critique found A-Lab's automated X-ray interpretation, used to identify the materials produced, unreliable<d-cite key="leeman2024challenges"></d-cite>. A 2026 correction revised its 41 reported new compounds<d-cite key="szymanski2023alab"></d-cite> to 36, new to the prediction platform rather than to science<d-cite key="szymanski2026alabcorrection"></d-cite>. This shows that empirical evidence still depends on valid interpretation, not that optimization caused the error.

Coverage also matters. Rentosertib's Phase IIa trial had safety as its primary endpoint, its main specified outcome<d-cite key="xu2025rentosertib"></d-cite>. That verdict cannot be read as definitive verification of patient benefit.

### Calibrated escalation between levels

An escalation policy decides which candidates deserve expensive evidence. Too little escalation leaves useful experimental capacity idle. Confidently wrong predictions spend that capacity on candidates exploiting the cheap verifier. Calibration requires comparing stated confidence with measured outcomes. A zero-hit campaign without reported confidence scores cannot establish miscalibration<d-cite key="anthropic2026proteindesign"></d-cite>. Reported optimism in 1X's completion predictions instead identifies a risk to check<d-cite key="1x2026videotoaction"></d-cite>.

Multi-fidelity optimization and Hyperband already allocate evaluations across cheap and expensive checks<d-cite key="kandasamy2016multifidelity,li2018hyperband"></d-cite>. Physical pipelines need allocation informed by uncertainty that remains valid on optimized candidates. Evaluating some candidates rejected by the cheap filter is also necessary to estimate what that filter misses.

### Closed feedback loops

Escalation sends candidates downstream. The return path uses their outcomes to train the generator and recalibrate upstream verifiers. A stored verdict is not enough if it never changes those decisions. Real-to-sim tuning corrects the simulator<d-cite key="lin2025simtoreal"></d-cite>. Physical Intelligence self-reports another route through value learning on real robot attempts<d-cite key="pi2025pistar06"></d-cite>. Periodic Labs describes generating negative results that are seldom published<d-cite key="periodic2025site"></d-cite>. Retaining failures matters as much as retaining successes. Long delays make it harder to assign outcomes to the decisions that caused them.

These properties are requirements for the whole loop. Improving one verifier helps only if the surrounding pipeline can use its evidence.

## The research agenda, building the Era of Experience

The agenda is to integrate the levels into one learning loop. Better cheap models, cheaper experiments, and reusable outcomes are components of that system. Five questions organize the work.

**How should cheap verifiers be calibrated against expensive evidence?** Dreamer 4 trains agents inside a scalable world model<d-cite key="hafner2025dreamer4"></d-cite>. The Gemini Robotics team reports that the Veo simulator ranks real robot policies<d-cite key="gdm2025veoeval"></d-cite>. Such capabilities need paired predictions and measurements. A short verifier card should report the evidence source, cost, throughput, latency, candidate distribution, uncertainty, and fidelity before and after optimization. It should state what supports using the verifier as a reward rather than only a ranker.

**How should scarce physical experiments be allocated?** Periodic Labs and Lila Sciences describe autonomous laboratories putting instruments under AI control<d-cite key="periodic2025site,lila2025seriesa"></d-cite>. These remain infrastructure bets<d-footnote>In October 2025, TechCrunch reported that Periodic Labs' robots were not yet running<d-cite key="techcrunch2025periodic"></d-cite>.</d-footnote>. Assay services and AutoEval's robot evaluations<d-cite key="zhou2025autoeval"></d-cite> expand measured feedback. Active learning and experimental design should allocate slots across promising candidates, uncertain predictions, and candidates the cheap filter rejects. Multi-fidelity optimization provides an allocation framework<d-cite key="kandasamy2016multifidelity"></d-cite>, but the pipeline must also measure whether more capacity increases sequential learning rounds.

**When does optimization invalidate measured reliability?** A verifier card cannot be a permanent certificate. Pipelines should remeasure fidelity on new optimizer outputs and test when uncertainty ceases to predict error. The decision is whether to keep optimizing against a verifier, improve it, or obtain more physical evidence. For robotics, this decision needs to be made by subskill rather than for the simulator as a whole.

**How should downstream outcomes change upstream decisions?** Both successes and failures should train the generator and recalibrate cheaper checks. Verifiability can also shape artifact design. OpenAI self-reports that its Jalapeño inference chip "was designed as a clear, predictable programming target for both humans and AI"<d-cite key="openai2026jalapenoresults"></d-cite>. Across domains, the reusable infrastructure is the escalation policy, fidelity reporting, and return path, not a common physics engine.

**How should the value of the whole pipeline be measured?** The target is learning progress per unit time and cost. More verdicts, better predictions, or higher hit rates are intermediate metrics. Comparisons should ask whether a changed pipeline improves real outcomes faster with model and data held fixed. This separates better candidate generation from better use of expensive evidence.

**Other domains.** Existing examples include A-Lab's materials experiments<d-cite key="szymanski2023alab"></d-cite> and GraphCast and GenCast outperforming operational weather systems on most evaluation targets<d-cite key="lam2023graphcast,price2025gencast"></d-cite>. AlphaEvolve's data-center scheduling heuristic was evaluated in a historical-workload simulator and confirmed after deployment, according to its developers<d-cite key="novikov2025alphaevolve"></d-cite>.

**Recommendations.** Three practices would help now.

1. Publish verifier cards reporting fidelity under optimization, not only on a fixed set.
2. Report verdicts per day, latency, rounds per year, and learning progress per unit time and cost.
3. Publish negative results from levels 4 and 5, the scarcest training signal.

## Conclusion, making reality a training environment

The unit test will keep returning in seconds, and the trial will keep taking months. Math and code already run closed loops. Chip design has the checks but not the return path. Biology has faithful assays that return too few rounds per year. Robotics has abundant simulated verdicts whose fidelity changes from one subskill to the next.

We argue that physical-world AI is limited less by generating candidates than by infrastructure that turns expensive real-world outcomes into reliable, scalable, reusable learning signals. The five levels say where evidence comes from. The four properties say when it supports learning. The agenda asks how to connect those sources into one loop.

That loop must calibrate cheap predictions against measurements, allocate scarce experiments, detect reliability lost under optimization, and return outcomes to the generator. More capable agents alone do not supply those connections. The next frontier is not only agents that act in the physical world, but infrastructure that lets them learn from what happens when they do.

Our cases are illustrative rather than sampled, and companies self-report many of the figures. They identify possible breaks in a learning loop, not a causal estimate of verification's contribution to progress.

<details markdown="1">
<summary>Scope. A framework and case studies, not a causal estimate</summary>
The cross-domain progress rates are confounded by data abundance, reliability requirements and investment<d-cite key="kwa2025domains"></d-cite>, and investment may drive both verifiers and progress. A within-domain intervention that changes one level's speed or fidelity with model and data fixed would separate these stories, and adoption of assay services is a natural experiment of that kind. Build-A-Chip-Bench has no version number and its newest scores were supplied by its publisher, so we cite the leaderboard of October 28 2026, where eight agents ran 20 tasks with 72 hours each. The pass counts come from the per-task results ChipAgents supplied to that index, and the ChipAgents write-up reports an earlier five-model run with different numbers. We draw conclusions from the shape of company figures rather than their exact size.
</details>

<details id="a-back-of-the-envelope-bound" markdown="1">
<summary>A back-of-the-envelope bound</summary>
Let the slowest trusted level return $$n_{\mathcal{T}}$$ verdicts per day with latency $$\ell_{\mathcal{T}}$$ per round. With the optimizer as policy $$\pi$$, let $$y(\pi)$$ be the share of trusted verdicts spent on candidates worth checking, $$I_{\mathcal{T}}(\pi)$$ the useful information in one trusted verdict, $$u$$ the share of that information the learner uses, $$\kappa$$ a conversion from information to quality, and $$\Delta Q_{\text{round}}$$ the largest gain one round can give. The rate of real improvement then obeys

$$\dot{Q} \lesssim \kappa\,u\,\min\big(y(\pi)\,n_{\mathcal{T}}\,I_{\mathcal{T}}(\pi),\; \Delta Q_{\text{round}}/\ell_{\mathcal{T}}\big)$$

The first term is throughput and the second sequential depth. The bound rests on four assumptions. Trusted levels act in series, so the slowest limits the loop, as in Goldratt's theory of constraints<d-cite key="goldratt1984goal"></d-cite>. The loop is in steady state, so a level with $$c$$ candidates in flight returns $$c/\ell$$ verdicts per unit time by Little's law<d-cite key="little1961proof"></d-cite>. The information in a verdict depends on the optimizer and falls as the optimizer learns to exploit a level. No outside source, such as pretraining or human insight, enters the loop.

As an illustration rather than a measurement, $$10^4$$ test containers with ten-second latency return about $$10^8$$ verdicts a day, while an assay that tests $$10^3$$ designs every two weeks returns about 70. Grant each assay verdict one hundred times more useful information, and the gap in $$n_{\mathcal{T}} I_{\mathcal{T}}$$ is still about four orders of magnitude.
</details>
