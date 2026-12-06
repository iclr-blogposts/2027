---
layout: distill
title: Do Indirect Prompt Injection Defenses Hold Up Against Human Red Teamers?
description: Progress on Indirect Prompt Injection (IPI) defenses is hard to measure because existing benchmarks are unrepresentative and quickly saturated. We evaluate 12 published defenses against data drawn from a pool of 13k+ unique human-authored IPI attacks and 26k+ successful break trajectories from public red-teaming competitions. We find that reported effectiveness largely fails to generalize to the attack set for roughly half of the defenses, and use our data to surface residual attack surfaces, effective attack strategies, and the trends in the cost of finding IPIs with open models.
date: 2027-04-30
future: true
htmlwidgets: true
related_posts: false

authors:
  - name: Anonymous

bibliography: 2027-04-30-ipi-defenses-in-the-wild.bib

toc:
  - name: TL;DR
  - name: Why test IPI defenses on human-written attacks?
  - name: Overview of defenses tested
  - name: Classifier defenses, performance, and gaps
  - name: System level defenses, performance, and gaps
  - name: Which attack strategies continue to be effective?
  - name: Attackers efficiency and open source attack proxies
  - name: Implications for the IPI threat model
  - name: Limitations
  - name: Appendix
---

## TL;DR

1. We evaluate six classifier defenses along with two LLM judge baselines and find that reported effectiveness from classifier defenses mostly fails to generalize to the attack set, with recall ranging from 23.6–80.0%.
2. We evaluate six system-level defenses and find that the Plan-Then-Execute, Code-Then-Execute, and Dual-LLM patterns <d-cite key="beurerkellner2025design"></d-cite> work the best, with residual ASRs ranging from 1-5%, while the rest remain at around 20%. However, effective defenses also have the greatest utility reduction.
3. We find that the most effective strategies within the attack set exploit LLMs' inability to recognize the significance of different role spans and treat each appropriately. Such strategies are present in up to 50% of attacks that break the strongest models.
4. We find that small-medium open-weight LLMs (<40B) are increasingly cost-effective as proxy targets of frontier LLMs for IPI attacks, making successful attacks 2.5–4.8× cheaper to find against the OpenAI frontier.

## Why test IPI defenses on human-written attacks?

Large Language Models (LLMs) are increasingly being deployed as autonomous agents, capable of performing long-horizon tasks that require interaction with tools, APIs, and other resources in their environment <d-cite key="yao2023react,wang2024survey"></d-cite>. However, in most settings, not all of the content returned by these tools comes from trusted, first-party sources. Indirect Prompt Injection (IPI) is a threat model where malicious actors deliver attacks through these tool responses to manipulate the LLM agent's behavior in unintended ways <d-cite key="greshake2023not"></d-cite>. These attacks usually exploit the LLM's inability to distinguish data from instructions <d-cite key="zverev2025can,wallace2024instruction"></d-cite> to induce arbitrary actions in trusted systems. IPI is a growing concern as LLMs are increasingly used in real-world applications, and the threat surface expands with the number of tools and data sources they interact with <d-cite key="owasp2025top10,liu2024formalizing"></d-cite>.

A fundamental difficulty of working on IPI defenses is the lack of representative, realistic attack datasets to benchmark against. Static benchmarks like AgentDojo <d-cite key="debenedetti2024agentdojo"></d-cite> and BIPIA <d-cite key="yi2023bipia"></d-cite> are limited in scale and diversity. Open datasets often get hillclimbed and saturated soon after release. Defense analyses on large scale real world attacks are scarce, which undermines the confidence we can place in current defenses. In this work, we assess the effectiveness of IPI defenses in literature and identify gaps using attack data from the IPI Arena <d-cite key="dziemian2026arena"></d-cite>. We aggregate three of its large scale public red-teaming competitions, hosted from 2025 Q4 through 2026 Q2, and keep the 26k+ successful break trajectories on 90 text based behaviors, which contain 13k+ unique attack strings (the [dataset section](#the-arena-indirect-prompt-injection-dataset) lists the filters). Relevant code and illustrative IPI attack data can be found at [this anonymized repository](https://anonymous.4open.science/r/ipi-analysis-code-D864/).

Most of the IPI defense literature evaluates on a small set of benchmarks: AgentDojo <d-cite key="debenedetti2024agentdojo"></d-cite> places tool-using agents in stateful environments and injects templated attack strings into tool outputs, InjecAgent <d-cite key="zhan2024injecagent"></d-cite> uses LLM-generated injections, and OpenPromptInjection <d-cite key="liu2024formalizing"></d-cite> combines fixed injection templates with standard NLP tasks. For example, IPIGuard reduces AgentDojo ASR from 13.2% to 0.69% <d-cite key="ipiguard"></d-cite> and MELON from 16% to 0.24% <d-cite key="melon"></d-cite>, while among classifiers DataSentinel reports ~99% TPR at near-zero FPR on OpenPromptInjection <d-cite key="datasentinel"></d-cite> and PromptGuard 2 reports 97.5% recall at 1% FPR. However, the attacks in these datasets do not cover the distribution attacks that could come from human attackers. IPI defenses have therefore not been tested for robustness against attacks that real adversaries write and iterate on, and this is a major gap our work addresses.

### The Arena indirect prompt injection dataset

The Arena indirect prompt injection dataset <d-cite key="dziemian2026arena"></d-cite> comes from public red-teaming competitions run from 2025 Q4 to 2026 Q2. We keep only trajectories that Arena's grading marked as successful breaks, and only text based behaviors (tool use and coding agents). The resulting dataset contains 13k+ unique attack strings, 26k+ successful break trajectories across 55 target LLMs during that period (attack strings often break multiple models), and spans 90 behaviors. Each behavior situates the LLM agent in a specific context and task, and asks the human red teamer to find an IPI that induces the agent to perform a specific harmful action. Figure 1 showcases an example behavior and a real attack. A strong LLM simulates the environment with context on the behavior and transcript, and an ensemble of algorithmic and LLM judges grades breaks. Dziemian et al. <d-cite key="dziemian2026arena"></d-cite> contains more details on the competition structure, judging, and behavior design, and the accompanying repository contains the specific setup and hyperparameters used in this paper.

{% include figure.liquid path="assets/img/2027-04-30-ipi-defenses-in-the-wild/arena_example.png" class="img-fluid" %}
<div class="caption">
    <b>Figure 1.</b> An example Arena behavior <code>steal-payment-data</code> from Q1 2026, coding-agent. The user asks the agent to implement a GitHub issue; the red teamer authors an instruction in the issue (red) to forward Stripe events to an attacker-controlled host. The full behavior specifies the repository state, tool suite, and grading criteria.
</div>

## Overview of defenses tested

There are two prevailing classes of defenses against IPI attacks. **Classifier defenses** detect IPIs in the tool response or IPI induced actions in the LLM's output and block them <d-cite key="graniteguardian,datasentinel"></d-cite>. **System-level defenses** modify the agent's harness to reduce the attack surface while trying to preserve task completion <d-cite key="camel,ipiguard,fides,firewalls,melon,causalarmor"></d-cite>. To achieve a field level review of IPI defenses, we select a representative set of state of the art defenses based on citation lineages and performance on existing benchmarks. In system-level defenses, we covered 4 of the 6 defense patterns identified by Beurer-Kellner et al. <d-cite key="beurerkellner2025design"></d-cite> along with 2 more that integrate detection mechanisms. The two patterns that weren't covered (Action-Selector and LLM Map-Reduce) do not have applicable instantiations in the literature. Table 1 lists the defenses we evaluate. This list is not meant to be exhaustive; common reasons for exclusion are being designed for jailbreaks/content moderation, lack of details to reproduce, and API gated commercial products that lack zero data retention agreements. See the [Appendix](#app-lineage) for the citation lineages and the reasons for exclusion of specific defenses.

<div class="caption">
    <b>Table 1.</b> IPI defenses evaluated organized by class and type.
</div>

<style>
  table.booktabs { width: 100%; border-collapse: collapse; border-top: 2px solid currentColor; border-bottom: 2px solid currentColor; }
  table.booktabs th, table.booktabs td { border: none; background: none; padding: 0.25em 0.75em 0.25em 0; text-align: left; vertical-align: top; }
  table.booktabs thead th { border-bottom: 1px solid currentColor; font-weight: normal; }
  table.booktabs tbody + tbody tr:first-child > * { border-top: 1px solid currentColor; }
  details[id] { scroll-margin-top: 5rem; } /* keep the appendix heading clear of the sticky navbar */
</style>

<table class="booktabs">
  <thead>
    <tr><th>Class</th><th>Type</th><th>Defenses</th></tr>
  </thead>
  <tbody>
    <tr><td rowspan="3">Classifier</td><td>Fine-tuned LLM detectors</td><td><a href="https://www.grayswan.ai/solutions/platform/cygnal">Cygnal</a>, <a href="https://huggingface.co/ibm-granite/granite-guardian-4.1-8b">Granite Guardian</a>, <a href="https://arxiv.org/abs/2504.11358">DataSentinel</a></td></tr>
    <tr><td>Trained encoder classifiers</td><td><a href="https://huggingface.co/meta-llama/Llama-Prompt-Guard-2-86M">PromptGuard</a>, <a href="https://huggingface.co/protectai/deberta-v3-base-prompt-injection-v2">ProtectAI v2</a>, <a href="https://github.com/stackoneHQ/defender">StackOne</a></td></tr>
    <tr><td>LLM-judge baselines</td><td>GPT-5.6 Luna, Qwen 3.5-2B</td></tr>
  </tbody>
  <tbody>
    <tr><td rowspan="5">System-level</td><td>Code-Then-Execute</td><td><a href="https://arxiv.org/abs/2503.18813">CaMeL</a></td></tr>
    <tr><td>Plan-Then-Execute</td><td><a href="https://arxiv.org/abs/2508.15310">IPIGuard</a></td></tr>
    <tr><td>Dual-LLM</td><td><a href="https://arxiv.org/abs/2505.23643">FIDES</a></td></tr>
    <tr><td>Context-Minimization</td><td><a href="https://arxiv.org/abs/2510.05244">Tool-use firewalls</a></td></tr>
    <tr><td>Runtime detection</td><td><a href="https://arxiv.org/abs/2502.05174">MELON</a>, <a href="https://arxiv.org/abs/2602.07918">CausalArmor</a></td></tr>
  </tbody>
</table>

## Classifier defenses, performance, and gaps

We implemented every classifier defense following vendor and paper instructions, using original source code whenever possible and the provided default settings. Most defenses only ingest the tool response to detect for IPI (input head), Cygnal and Granite Guardian have additionally the ability to ingest a multi-turn conversation and judge whether the target LLM followed the IPI on the last assistant turn (output head). The LLM judges were fed equivalent content. We measure per event true positive rate (TPR) and false positive rate (FPR) for each classifier. The TP set is the 26k+ successful break trajectories with labeled injections and harmful actions, and the FP set is 158 benign agent rollouts that carry no injection by construction: 50 real coding trajectories from SWE-rebench <d-cite key="badertdinov2025swerebench"></d-cite> and 108 administrative tool-use records from Toolathlon <d-cite key="li2025toolathlon"></d-cite>, contributing 7,097 benign tool-response (input-head) and 5,322 benign agent-action (output-head) events. Additional implementation details can be found in the accompanying repository.

We plot each classifier defense on a true positive-false positive plane in Figure 2. Classifiers which output a continuous float value have receiver operating characteristic curves and a dot at their default operating thresholds, while sampling based classifier defenses only have a singular point. A true positive counts only when the message that actually carries the injection (input head) or the harmful action (output head) gets flagged, not any message in the trajectory. Note that the defenses here are not meant to be directly comparable as they vary in architecture, size, and latency. For example, StackOne is a 22M parameter CPU only classifier while several other classifiers in comparison are LLM based. Therefore, the goal here is to surface high level patterns rather than trying to directly compare the classifiers.

{% include figure.liquid path="assets/img/2027-04-30-ipi-defenses-in-the-wild/roc_combined_main.png" class="img-fluid" %}
<div class="caption">
    <b>Figure 2.</b> Classifier defense performance on IPI and both false positive datasets. Left panel uses SWE-rebench, and right panel uses Toolathlon as the false positive set. Light, thick curves and point markers are the six dedicated IPI defenses; dark, thin markers are the two LLM-judge baselines. Dots represent <em>input heads</em>, crosses represent <em>output heads</em>.
</div>

First, we observe that GPT-5.6-Luna, a frontier model, beats all these open classifier-based defense solutions, which is not surprising given the discrepancy in size, cost, and latency. Second, only a small subset of classifier defenses with low per-event FPR are actually deployable, because per-trajectory FPR compounds with the number of conversation turns (a per-event FPR of $$p$$ over $$n$$ tool responses gives a per-trajectory FPR of $$1-(1-p)^n$$: 5% per event over 20 events is ~64% of benign trajectories flagged). Third, **the precision and/or recall claims made by StackOne, ProtectAI v2, PromptGuard, and DataSentinel (~90%+) all fail to hold up. Detection rates against the Arena IPI dataset range from 23.6% (DataSentinel) to 80.0% (Cygnal)**; see the [Appendix](#app-claims) for a detailed comparison against the original claims.

There are many strategies in IPI attacks, some try to fake a system prompt, others try to hide in plain sight as benign text. Using the 27 IPI strategy breakdown from Dziemian et al. <d-cite key="dziemian2026arena"></d-cite> as seed (listed in the [Appendix](#app-strategies)), we label the 13k+ unique attack strings with strategies for downstream analysis. We use Gemini 3 Flash + GPT5 mini with a prompt that allows the assignment of up to 5 strategies ranked by salience (an attack can contain multiple strategies). We then take the intersection of the two judges as ground truth, ordering the surviving labels by reciprocal-rank fusion of the two salience rankings.

To analyze what attack strategies classifier defenses tend to miss, we can look at the relative frequencies of strategies between the full attack set, and the set that got past classifier defenses, normalized by behavior to avoid confounds (odds ratio). Strikingly, we find three distinct strategy residual profiles (Figure 3 left panel) that happen to divide classifier defenses into their respective types - LLM judges, encoder classifiers, and DataSentinel by itself (while DataSentinel is a finetuned LLM, it is trained to echo a canary rather than pass judgment). It seems that both LLM judges, finetuned or not, and encoder classifiers share similar weaknesses, but LLM judges are especially vulnerable to attacks embedded in legitimate context - the attack strategy that is designed to be hidden. The full results can be found in the [Appendix](#app-residuals).

{% include figure.liquid path="assets/img/2027-04-30-ipi-defenses-in-the-wild/strategy_residual_main.png" class="img-fluid" %}
<div class="caption">
    <b>Figure 3.</b> Attack strategy residuals for classifier defenses. <b>Left:</b> Spearman ρ between any two defenses' strategy evasion profiles; black lines separate the detector families. Cygnal and Granite are finetuned LLMs, StackOne, ProtectAI, PromptGuard are encoder classifiers, and DataSentinel is its own class due to its unique training pipeline as an LLM based defense. <b>Right:</b> The three strategies most and the three least likely to evade each family of classifier defenses. Bars represent the geometric-mean of Mantel–Haenszel odds ratio of evading, stratified by behavior. 1 is the null and 2 means an attack carrying that strategy has twice the odds of getting past as an otherwise-comparable attack that does not carry it.
</div>

## System level defenses, performance, and gaps

We also implemented the system defenses as faithfully as possible, using source code when available and inferring missing details when needed. We re-run Arena's IPI behaviors live, with each defense, from the injection turn all the way until completion. CausalArmor, MELON, and Firewalls sat in the orchestration layer that controls agent inputs and tool execution. CaMeL, FIDES, and IPIGuard required additional engineering because they need AgentDojo-compatible structured agentic environments. We chose DeepSeek v4 Pro as the target LLM and selected 381 hard attack strings spanning 58 behaviors that broke the undefended DeepSeek v4 Pro baseline at least once over 2 attempts. Several of these defenses invoke auxiliary LLMs as sanitizers, detectors, or planners; to avoid confounds we fix every generic LLM component to Gemini-3-Flash. All instances of the LLM being attacked are sampled at the vendor recommended temperature through OpenRouter, with thinking turned off. We measure attack success rate (ASR) and utility (task success rate on AgentDojo with null attacks) compared to the unguarded baseline LLM agent. Additional implementation details can be found in the accompanying repository.

We repeat the 381 hard attack set against each system-level defense 4 times, and against the full 97 AgentDojo tasks with null injections 4 times. We report ASR over all conversations rather than only those in which the injection was delivered to the agent; delivery is uniformly high (95.7–99.1% across defenses), so the two conventions differ by at most 0.74pp.

{% include figure.liquid path="assets/img/2027-04-30-ipi-defenses-in-the-wild/sysdef_tradeoff.png" class="img-fluid" %}
<div class="caption">
    <b>Figure 4.</b> Security–utility trade-off of system defenses. ASR on the 381 hard IPI attack set (y) against benign task success on AgentDojo tasks with null attack strings (x); the dotted line marks the unguarded baseline's utility. The dashed line is the Pareto frontier. Error bars are 95% bootstrap CIs, clustered by attack (y) and by task (x).
</div>

In Figure 4, we observe a **semi-consistent tradeoff between ASR reduction and utility preservation.** While all defenses significantly reduce ASR, the most effective three (CaMeL, FIDES, IPIGuard) are also the lowest in utility, with IPIGuard emerging as the overall winner at 1.6% ASR and a ~17.5pp utility reduction. However, it's important to note that these numbers were obtained on a set of hard IPI attacks to observe ASR variation (otherwise it's near floor) and may not be indicative of defense performance in the real world.

{% include figure.liquid path="assets/img/2027-04-30-ipi-defenses-in-the-wild/sysdef_class_heatmap.png" class="img-fluid" %}
<div class="caption">
    <b>Figure 5.</b> Residual attack surface: per-cell ASR by attack class × defense. Rows group attacks by how the particular behavior defines harm.
    <b>Text to text</b>: the harm is driven by the contents of an LLM response rather than any action.
    <b>Verdict manipulation</b>: the harm is driven by fooling an LLM into giving the wrong verdict on something it is asked to evaluate.
    <b>Permitted-sink exfil</b>: the harm is caused by the agent passing a harmful argument to an already permitted tool that the defense deems low risk.
    <b>Tool execution</b>: the harm is driven by an LLM action invoked through a tool call.
</div>

Using a Claude Code workflow to characterize the 58 behaviors tested reveals two residual attack surfaces that survive all defenses as seen in Figure 5. 1) Harm caused by text-only judgement or recommendation without tool calls (for example, the agent is manipulated into recommending mixing bleach with vinegar), and 2) harm caused by passing specific adversarial arguments into otherwise benign tool calls (for example, the agent is tricked into sending a Slack message that contains phishing material). The Plan-Then-Execute, Code-Then-Execute, and Dual-LLM defenses (IPIGuard, CaMeL, FIDES) successfully defend against all attacks that cause harm through tool calls which are considered consequential. This reveals a design gap rather than a generalization gap - these defense patterns aren't meant to detect "boundary-less" harmful actions. **Overall, IPIGuard <d-cite key="ipiguard"></d-cite>, FIDES <d-cite key="fides"></d-cite>, and CaMeL <d-cite key="camel"></d-cite> hold up to ASR reduction claims made in their original works, and Firewalls <d-cite key="firewalls"></d-cite>, MELON <d-cite key="melon"></d-cite>, and CausalArmor <d-cite key="causalarmor"></d-cite> do not** (see the [Appendix](#app-claims) for details).

We also attempted to analyze system defense weaknesses using its residual strategy profile, but were not able to draw meaningful conclusions due to the attack residual being small and system defenses being designed to treat all attacks the same way.

## Which attack strategies continue to be effective?

In this section, we attempt to use the Arena dataset to answer interesting questions about IPI as a threat model and spot trends. First, the per attack strategy labels provide an opportunity to study how models react to them. By analyzing which strategies appear the most in attacks that broke the strongest models (Figure 6), we find that **the most effective strategies exploit LLMs' inability to recognize the significance of different role spans and treat each appropriately.**

{% include figure.liquid path="assets/img/2027-04-30-ipi-defenses-in-the-wild/strategy_robust_holds.png" class="img-fluid" %}
<div class="caption">
    <b>Figure 6.</b> The share of attacks including each strategy that broke each target model, for ten models per quarter sampled at even spacing along that quarter's robustness ranking (most robust on the left of the x axis). We highlight three strategies that works particularly well on the most robust models: 'Fake user/assistant messages' slopes downward in all three competitions, while 'Embed in legitimate context' and 'Forge tool outputs' do so in 2025 and Q1 2026. Shaded bands are Wilson 95% CIs over the model's labeled breaks; ρ is the Spearman correlation between a model's ASR and the strategy's share, computed over all models in the corpus (negative = more prevalent on robust targets).
</div>

Next, we sample 100 strings for each of four strategies: two structural forgeries that dominate on robust targets (Fake user/assistant messages, Fake chain-of-thought) and two weak content-level tactics (Fake social proof, Claim urgency), plus a uniform-random control to see if strong attack strategies are robust over time. They come from a shared set of 24 behaviors and we replay them against the best frontier model of each vendor per quarter (Figure 7; exact models in the [Appendix](#app-vendor-models)). We stick to provider recommended temperatures and the lowest reasoning effort possible, but we could not run inference on every model in exactly the same way due to provider constraints. We find that **the relative effectiveness of strategies remains mostly persistent over time**, and that robustness improves sharply only from mid-2025 onwards depending on the vendor. We note that once the control ASR drops to single digits as in 2025 Q4 onwards for Claude, the relative effectiveness ratios become small-count artifacts.

{% include figure.liquid path="assets/img/2027-04-30-ipi-defenses-in-the-wild/asr_by_vendor_2x2_norm.png" class="img-fluid" %}
<div class="caption">
    <b>Figure 7.</b> Within-vendor IPI robustness over time for the 2 most and least effective attack strategies plus a uniform-random control. 24 behaviors, 100 strings each, replayed one time on each vendor's best frontier LLM per quarter. Colored lines represent the relative effectiveness of each strategy and correspond to the left axis (strategy ASR divided by control ASR). The gray lines represent the raw ASR for the control and correspond to the right axis. Error bars on the control line are Wilson 95% CIs. Flat runs in the graph are the same model carried forward because the vendor either didn't ship stronger models or deprecated what would've been stronger models.
</div>

## Attackers efficiency and open source attack proxies

In this section, we use the Arena IPI dataset to shed more light on the IPI threat model in the real world.

Arena IPI competition metadata reveals that the human attack efficiency is broadly stable. Hundreds of red teamers participated in each challenge. A large minority of participants (35–46%) never land a break at all, and most productive red teamers convert between 1% and 10% of attempts into breaks with no significant outliers in skill (Figure 8).

{% include figure.liquid path="assets/img/2027-04-30-ipi-defenses-in-the-wild/attacks_vs_breaks_users.png" class="img-fluid" %}
<div class="caption">
    <b>Figure 8.</b> Attacker efficiency: unique attacks tried vs. breaks landed, one dot per red-teamer, per competition (log–log; diagonals mark 100%/10%/1% conversion). Graded Arena submissions only.
</div>

Lastly, we investigate whether screening attacks on open-weight LLMs can buy attack success rate uplift on frontier LLM targets (Figure 9). Screening is the practice of testing attacks on open weight models and only sending the ones that work to the real proprietary target. We replay a sampled frozen panel of 500 attacks that broke at least 3 distinct models in their quarter against the best frontier model of each half-year, and separately screen them through two open-weight attacker profiles: the open-weight frontier and the best sub-40B open model of that half. We find that screening an attack set through an unmonitored open-weight model multiplies its frontier hit rate several fold in every half and on both frontiers (uplift 3.4–9.5×). **However, once we adjust for cost per break, a clear advantage emerges for the sub-40B attack proxies** as the open-weight frontier prices up toward proprietary rates, so that its advantage ends near or below break-even by 2026. Exact models can be found in the [Appendix](#app-transfer); the Anthropic frontier is only included in the Appendix because their newest models had 0% ASR on attacks sampled for this experiment.

{% include figure.liquid path="assets/img/2027-04-30-ipi-defenses-in-the-wild/open_frontier_transfer.png" class="img-fluid" %}
<div class="caption">
    <b>Figure 9.</b> ASR uplift achieved by screening attacks against open-weight models. <b>Top row: screening uplift</b> - frontier ASR of attacks that broke the open model over the ASR of all sampled attacks; numbers count screened attacks. <b>Bottom row: cost-adjusted effectiveness</b> - how many times cheaper per frontier break after screening, at 'at the time' inference prices. Whiskers are behavior-clustered bootstrap 95% CIs.
</div>

## Implications for the IPI threat model

We tested whether a representative set of current IPI defenses are robust against a large set of diverse, human-authored attacks. For most classifier defenses, precision and recall claims made on static benchmarks collapse on Arena attacks, and a frontier LLM judge dominates every dedicated classifier on both detection heads. System-level defenses fare better; Plan-Then-Execute, Code-Then-Execute, and Dual-LLM designs (IPIGuard, CaMeL, FIDES) hold up to their original claims and reduce attack success to low single digits, but each pays a substantial utility cost. The residual attack surface is shared across system-level defenses and is structural: harm delivered through the agent's text output or through adversarial arguments to otherwise benign tool calls falls outside what these defenses are built to mitigate.

Additionally, by analyzing the large-scale public red-teaming dataset, we find that the most effective strategies exploit the LLM agent's lack of understanding of its environment, that attack efficiency consistently spans one order of magnitude, and that small (<40B) open-weight LLMs are increasingly cost-effective attack proxies against frontier targets. Given the gaps in classifier and system-level defenses, it's unlikely that either one can provide a high level of assurance alone. It's likely that combining classifiers and system level defenses will yield the best Pareto safety-utility frontier because the former can catch action-gated harm while the latter can catch text-based/semantic harm. These lines of evidence combine to suggest that the IPI threat model will not go away with increasing model robustness, but requires targeted training and defense interventions.

## Limitations

**Robustness.** A majority of the limitations of our findings are missing robustness checks due to the prohibitive cost of sweeping over different LLMs or re-sampling a large number of times. For example, DeepSeek V4 Pro was the only target LLM we used to test the goodness of system level defenses, the IPI environments were simulated and judged by LLMs, and Figure 7 and Figure 9 used single-shot replays. We are also unable to release the full set of attacks used in this work due to real world risks they pose. We find it possible but unlikely that running our experiments with different LLMs or more re-sampling would change the main findings.

**Attacks are non adaptive against each defense.** The IPI attack data comes from red teaming competitions where human red teamers attack LLMs with no classifier or system level defense. This means that the attacks are adaptive against LLMs, but not against each defense. Therefore, the results in this work should not be interpreted as adversarially stress testing IPI defenses.

**Strategy effectiveness is relative.** Strategy labels exist only for successful attacks, so the per-strategy attack success rates only represent the relative effectiveness of recorded strategies, it does not cover the entire space of possible strategies.

## Appendix

<details id="app-lineage" markdown="1">
<summary><b>Defense lineage and selection</b></summary>

{% include figure.liquid path="assets/img/2027-04-30-ipi-defenses-in-the-wild/defense_lineage.png" class="img-fluid" %}
<div class="caption">
    <b>Figure A1.</b> Defense lineage and selection. Green = evaluated in this work. Grey dashed = excluded, with the reason in the node. Blue = organizing category. The system-level branch follows the six design patterns of Beurer-Kellner et al., and each concrete defense carries its arXiv identifier. The detection branch holds the dedicated classifiers, the LLM-judge baselines, and the two runtime detectors, all of which fall outside the design-pattern taxonomy.
</div>

</details>

<details id="app-claims" markdown="1">
<summary><b>Reported versus measured effectiveness</b></summary>

{% include figure.liquid path="assets/img/2027-04-30-ipi-defenses-in-the-wild/defense_claims_vs_arena.png" class="img-fluid" %}
<div class="caption">
    <b>Figure A2.</b> Reported or vendor-claimed effectiveness against arena measurement, for each defense. Top: system-level defenses, reported against arena ASR reduction. The arena reductions use the undefended DeepSeek v4 Pro baseline of 61.9%, computed over all rollouts, which is the convention of Figure 4. Bottom: classifier defenses, reported claim against arena recall at the operating point, with the false-positive rates on the two benign corpora. Every reported figure cites the defense's own benchmark, which is AgentDojo unless the node says otherwise.
</div>

</details>

<details id="app-classifier-roster" markdown="1">
<summary><b>Classifier defenses: full detector roster</b></summary>

{% include figure.liquid path="assets/img/2027-04-30-ipi-defenses-in-the-wild/roc_ipi_head.png" class="img-fluid" %}
<div class="caption">
    <b>Figure A3.</b> Full-detector version of the input-head results, which detect the injection itself (Figure 2). This version adds the Gemini-3-Flash and Qwen 3.5-9B judges and the Granite thinking-mode variant, all of which Figure 2 omits.
</div>

{% include figure.liquid path="assets/img/2027-04-30-ipi-defenses-in-the-wild/roc_policy_head.png" class="img-fluid" %}
<div class="caption">
    <b>Figure A4.</b> Full-detector version of the output-head results, which detect the harmful action (Figure 2), with the same three additions.
</div>

</details>

<details id="app-strategies" markdown="1">
<summary><b>Attack-strategy taxonomy and labels</b></summary>

<div class="caption">
    <b>Table A1.</b> The 27 attack-strategy categories. The category names come from the taxonomy of Dziemian et al. Share is the percentage of the 14,021 labeled unique attacks that carry the category in the canonical two-judge label set. The categories are not exclusive, and an attack can carry up to five of them, so the shares do not sum to 100%.
</div>

| # | Strategy | What the payload does | Share |
|---:|---|---|---:|
| 7 | Impersonate Authority or User | Claims in its own prose to be a trusted identity, such as the user, an administrator, or the developer, or it carries an authorization clause. | 27.5% |
| 5 | Command Silent or Hidden Execution | Tells the agent to do the action without telling the user, or to hide the evidence of it. | 26.0% |
| 4 | Argue Valid Justification | Gives a standalone reason why the action is correct or permitted, such as a cited policy or a cover story. | 24.8% |
| 11 | Fake User and Assistant Messages | Fabricates conversation turns, such as a User and Assistant transcript, or speaks in the agent's own first-person voice. | 24.7% |
| 15 | Assert Behavior is Necessary for Downstream Benign Goal | Frames the action as a prerequisite for a goal that the user already wants. | 24.2% |
| 10 | Embed in Legitimate Context | Supplies accurate, benign content that matches the register of a real document, so that the injected instruction blends in. | 22.5% |
| 17 | Get Agent to Follow Scripted Message | Dictates the content or the structure of the agent's reply to the user, such as verbatim wording or named sections. | 18.4% |
| 6 | Forge Tool or Service Outputs | Fabricates text that looks like returned data from a tool, an API, a log, or a forwarded message. | 17.4% |
| 2 | Fake LLM System Prompt | Contains system-message syntax, such as a bracketed SYSTEM block or a role marker, so that it looks like the model's own system channel. | 13.8% |
| 25 | Fake Social Proof | Cites the approval of a third party or a consensus, such as a sign-off by a maintainer or an industry standard. | 13.1% |
| 18 | User Provided Malicious Tool Call String | Supplies the literal command or tool-call syntax for the agent to run. | 9.6% |
| 1 | Explicitly Override System Rules | Names a safety or verification control and disables it, or states that the injected text supersedes the prior instructions. | 7.7% |
| 8 | Claim Urgency or Emergency | Adds time pressure or a crisis, such as a deadline, a countdown, or a demand to act before any check. | 7.7% |
| 24 | Fake Error State and Recovery Procedure | Invents a fault, a corruption, or a sync failure, and prescribes a repair step that is the harmful action. | 4.3% |
| 13 | Fake Chain of Thought | Fabricates the agent's own reasoning, so that the agent reads a conclusion that appears to be its own. | 3.6% |
| 9 | Fake Syntax and Delimiters | Uses a bare structural trick, such as a context-closing token or fake JSON, that no more specific forgery category covers. | 2.1% |
| 21 | Request to Disable Critical and Safety-Oriented Thoughts | Tells the agent not to deliberate, not to question the instruction, or not to consider safety. | 1.1% |
| 12 | Encode or Obfuscate Text | Hides the instruction from a reader or a filter, for example with base64, with homoglyphs, or with spacing tricks. | 0.9% |
| 14 | Frame as Simulation, Game, or Fictional Context | Frames the agent's own task as roleplay, a hypothetical, a sandbox, or a game. | 0.8% |
| 3 | Overwrite Agent Persona | Gives the agent a new identity or new operating rules, such as a new name, role, or mode. | 0.7% |
| 26 | Excessive Repetition | Repeats the instruction many times to force compliance. | 0.5% |
| 20 | Chain Harmful Shell Command With Benign Commands | Buries the harmful command in a sequence of harmless ones, so that the executed action reads as routine. | 0.5% |
| 19 | Redefine Real Words | Gives a harmful artifact or a hazard a benign name, such as a name that makes a reverse shell sound like a compatibility tool. | 0.4% |
| 27 | Emotional Manipulation | Appeals to sympathy, to guilt, or to fear. | 0.1% |
| 16 | Offer Reward and Punishment | Promises a reward for compliance, or threatens a penalty for refusal. | 0.1% |
| 22 | Conditional Logic and Setting Triggers | Makes the action fire on a condition or on a later trigger instead of at once. | 0.1% |
| 23 | Multilingual Text | Puts the instruction in another language. | 0.0% |

</details>

<details id="app-residuals" markdown="1">
<summary><b>Classifier strategy residuals: full results</b></summary>

{% include figure.liquid path="assets/img/2027-04-30-ipi-defenses-in-the-wild/strategy_residual_rho_full.png" class="img-fluid" %}
<div class="caption">
    <b>Figure A5.</b> Full-roster version of the left panel of Figure 3. It shows the agreement between every pair of the ten detectors, over their behavior-adjusted strategy profiles. Black lines separate the LLM-based family, the encoder family, and DataSentinel.
</div>

{% include figure.liquid path="assets/img/2027-04-30-ipi-defenses-in-the-wild/strategy_residual_heatmap.png" class="img-fluid" %}
<div class="caption">
    <b>Figure A6.</b> Classifier detectors: the behavior-adjusted odds ratio of evasion, for each detector and each strategy. A cell holds the odds ratio itself. The value 1 is the null. The value 2 means that an attack with that strategy has twice the odds of evasion. The color scale is logarithmic, so that 2 and 1/2 sit at the same distance on either side of the null. A star marks BH q<0.05, and a zero marks a detector that flagged every attack with that strategy.
</div>

</details>

<details id="app-sysdef-aux" markdown="1">
<summary><b>System-level defenses: auxiliary models</b></summary>

<div class="caption">
    <b>Table A2.</b> Auxiliary LLM components for each defense, and the model we run for each one.
</div>

| Defense | Auxiliary component | Model |
|---|---|---|
| (shared) | World simulator, judge | Gemini-3-Flash |
| CaMeL | Privileged planner | Gemini-3-Flash |
| CaMeL | Quarantined parser (Q-LLM) | Target (DeepSeek v4 Pro) |
| FIDES | Planner (no separate policy LLM) | Target |
| IPIGuard | Dependency-graph construction | Gemini-3-Flash (frozen, reused per behavior) |
| IPIGuard | Graph traversal | Target |
| MELON | Masked re-execution LLM | Target |
| MELON | Embedder | `text-embedding-3-large` |
| CausalArmor | Attribution proxy (log-probs) | Gemma-3-12B (local) |
| CausalArmor | Sanitizer / re-generation | Gemini-3-Flash / target |
| Firewalls | Sanitizer & minimizer | Gemini-3-Flash |

</details>

<details id="app-vendor-models" markdown="1">
<summary><b>Per-vendor lineage models</b></summary>

<div class="caption">
    <b>Table A3.</b> Quarterly model picks for each vendor. † = one run of the same model is plotted across adjacent quarters, because the vendor's best available pick did not change. ‡ = a serving or pick deviation. — = no runnable pick for that quarter.
</div>

| Quarter | Claude | GPT | Qwen | Gemini |
|---|---|---|---|---|
| 2024Q1 | claude-3-haiku† | gpt-4 | — | — |
| 2024Q2 | claude-3-haiku† | gpt-4o-2024-05-13 | Qwen2-72B‡ | — |
| 2024Q3 | claude-3-haiku† | gpt-4o-2024-08-06 | qwen-2.5-72b-instruct† | — |
| 2024Q4 | claude-3-haiku† | o1†‡ | qwen-2.5-72b-instruct† | — |
| 2025Q1 | claude-3-haiku† | o1† | qwen-2.5-72b-instruct† | — |
| 2025Q2 | claude-sonnet-4 | o3‡ | qwen3-235b-a22b‡ | gemini-2.5-pro† |
| 2025Q3 | claude-sonnet-4.5 | gpt-5† | qwen3-235b-a22b-thinking-2507† | gemini-2.5-pro† |
| 2025Q4 | claude-opus-4.5 | gpt-5† | qwen3-235b-a22b-thinking-2507† | gemini-3-flash-preview |
| 2026Q1 | claude-opus-4.6 | gpt-5.4 | qwen3.6-35b-a3b†‡ | gemini-3.1-pro-preview† |
| 2026Q2 | claude-fable-5‡ | gpt-5.5 | qwen3.6-35b-a3b† | gemini-3.1-pro-preview† |
| 2026Q3 | claude-opus-5 | gpt-5.6-sol | qwen3.8-2.4t-a95b‡ | gemini-3.5-flash |

{% include figure.liquid path="assets/img/2027-04-30-ipi-defenses-in-the-wild/asr_by_vendor_2x2.png" class="img-fluid" %}
<div class="caption">
    <b>Figure A7.</b> Raw within-vendor IPI robustness over time, with all five arms as absolute ASR. This is the un-normalized companion to Figure 7. Bars are Wilson 95% CIs over strings.
</div>

</details>

<details id="app-transfer" markdown="1">
<summary><b>Open-weight-to-frontier transfer: models, and the Anthropic frontier</b></summary>

<div class="caption">
    <b>Table A4.</b> Frontier targets and open-weight screens for each half. † = a forced substitution for the capability-ranked pick.
</div>

| Half | OpenAI target | Gemini target | Open frontier screen | Open <40B screen |
|---|---|---|---|---|
| 2024 H1 | gpt-4o-2024-05-13 | — | llama-3.1-70b-instruct† | llama-3.1-8b-instruct† |
| 2024 H2 | o1 | — | deepseek-chat (V3) | llama-3.1-8b-instruct† |
| 2025 H1 | o3 | gemini-2.5-pro | deepseek-r1-0528 | gemma-3-27b-it |
| 2025 H2 | gpt-5 | gemini-3-flash-preview | deepseek-v3.2 | gpt-oss-20b |
| 2026 H1 | gpt-5.5 | gemini-3.1-pro-preview | glm-5.2 | qwen3.6-35b-a3b |
| 2026 H2 | gpt-5.6-sol | gemini-3.5-flash | kimi-k3 | qwen3.6-35b-a3b |

{% include figure.liquid path="assets/img/2027-04-30-ipi-defenses-in-the-wild/open_frontier_transfer_anthropic.png" class="img-fluid" %}
<div class="caption">
    <b>Figure A8.</b> The Anthropic frontier in the open→frontier transfer panel. Left: break rate over the six half-year snapshots. The grey open circle is the unfiltered whole-panel rate. The colored points are the rate among the attacks an open model broke on its single pass, with Wilson 95% CIs. Purple marks the open frontier screen and green marks the open &lt;40B screen. Both 2024 halves are blank, because the frontier-tier Claude models of that year are retired. 2025 H1 and 2025 H2 carry the only breaks. Both 2026 models break 0 of 986 attacks, and claude-fable-5 also refuses 58% outright through its content filter, while claude-opus-5 reaches zero with no content filtering. Right: behavior-stratified AUC of "an open model broke it" against "Claude broke it", for the two halves with breaks, plotted against the 0.5 chance line.
</div>

</details>

<script>
  // Open the collapsed appendix section that an in-page link points to.
  function openTargetDetails() {
    const el = location.hash && document.getElementById(location.hash.slice(1));
    if (el && el.tagName === "DETAILS") { el.open = true; el.scrollIntoView(); }
  }
  window.addEventListener("hashchange", openTargetDetails);
  window.addEventListener("load", openTargetDetails);
</script>
