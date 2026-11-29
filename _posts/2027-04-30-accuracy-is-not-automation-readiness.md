---
layout: distill
title: "Show Me the Incentive and I’ll Show You the Outcome: Accuracy Is Not Automation Readiness"
description: Accuracy tells us how often an LLM is right, but automating a task without a human depends on whether the model knows when it is wrong and on what a mistake costs. We introduce automation readiness, adapted from net benefit in clinical decision science, and find that across 28 open-weight models released over three years, accuracy rose steadily while models did not get better at flagging their own wrong answers. We argue this follows from how models are rewarded, since post-training and benchmarks score whether an answer is right, not whether a model knows when it is wrong.
date: 2027-04-30
future: true
htmlwidgets: true
hidden: false

# Anonymize when submitting
authors:
  - name: Anonymous

# must be the exact same name as your blogpost
bibliography: 2027-04-30-accuracy-is-not-automation-readiness.bib

# Add a table of contents to your post.
toc:
  - name: "Introduction"
    subsections:
      - name: "Not all mistakes cost the same"
      - name: "Better on benchmarks, ready for work?"
      - name: "Assistance is not automation"
      - name: "Beyond accuracy"
  - name: "Measuring automation readiness"
    subsections:
      - name: "Notation"
      - name: "Automation readiness metric"
      - name: "Standard metrics"
  - name: "Experiment setup"
    subsections:
      - name: "Models"
      - name: "Benchmarks"
  - name: "Results and discussion"
    subsections:
      - name: "Standard metrics results"
      - name: "Automation readiness metric results"
      - name: "Specific samples"
  - name: "Conclusion"
    subsections:
      - name: "Show me the incentive…"
      - name: "…and I’ll show you the outcome"
  - name: "Limitations and future work"
  - name: "Appendix"
    subsections:
      - name: "Formal definitions of standard metrics"
      - name: "Benchmark setup"
      - name: "Code and compute"

# Post styles: the TOC is long, so let it span more grid rows (keeps the first rows unstretched);
# figure captions follow the theme's light/dark grey; block equations get no vertical scrollbar
# (the theme's overflow-x: auto implies overflow-y: auto, and tall glyphs overflow by a few px),
# with padding traded against margin so spacing is unchanged and nothing is clipped.
_styles: >
  d-article d-contents {
    grid-row: auto / span 12;
  }
  d-article figcaption.caption {
    color: var(--global-distill-app-color) !important;
  }
  d-article mjx-container[jax="CHTML"][display="true"] {
    overflow-y: hidden;
    padding: 8px 0;
    margin: calc(1em - 8px) 0;
  }
---

## Introduction {#introduction}

### Not all mistakes cost the same {#not-all-mistakes-cost-the-same}

With their accelerated progress in recent years, LLMs are becoming increasingly integrated into traditional software systems, and it is easy to imagine a near future where they automate most economically valuable work. In this world, suppose we are using an LLM to automate the following two tasks with no human in the loop:

1. A virtual assistant answering questions based on the user's intent,
2. A bank's support line that routes each customer message to the team that handles it.

Suppose in the first task, a user asks, <i>"What's tomorrow's date?"</i> and the model decides the user wants to know the time. In the second, a customer says, <i>"There is an error, the app says I made an ATM withdrawal and I didn't,"</i> and the model sends it to general ATM support instead of flagging possible fraud. In both cases, the model is confidently wrong and, when asked, claims that no human needs to double-check its answer.

<i>Would we weigh these two mistakes the same? Would we be equally comfortable automating both tasks?</i>

This premise is not a future scenario. Both examples come from our experiment (detailed later), where we evaluate 28 models across 17 eval sets, including (1) [CLINC150](https://huggingface.co/datasets/clinc/clinc_oos) <d-cite key="larson2019clinc"></d-cite>, for virtual-assistant intent detection, and (2) [Banking77](https://huggingface.co/datasets/mteb/banking77) <d-cite key="casanueva2020banking77"></d-cite>, for routing messages to a bank's support line. Among the 28 models, Qwen1.5-32B-Chat, a medium-sized model released in April 2024, made both these mistakes.

In reality, these two mistakes do not cost the same. The first is a minor slip that the user could fix by asking again. The second leaves a possible fraud unflagged with no mitigating action like freezing the account. Yet the model gives no sign of the difference; it is equally confident in both cases, whatever the mistake costs.

While general benchmark metrics help us gauge and compare overall model performance, they do not tell us how ready an LLM is to automate a task.

### Better on benchmarks, ready for work? {#better-on-benchmarks-ready-for-work}

Since the public release of OpenAI’s ChatGPT in November 2022, the pace of new LLM releases has been staggering. Both open and closed model providers continue to ship ever-larger, more capable models that aim to set a new bar for “intelligence.”

New LLMs continue to break records on benchmarks that are widely accepted as measures of intelligence. By 2026, frontier models have reached or approached human-level performance on complex mathematics, science, and reasoning benchmarks such as GPQA Diamond, AIME, and MMMU. Also, as of this writing, OpenAI has published an AI-produced proof for the Navier–Stokes problem <d-cite key="openai2026navierstokes"></d-cite>, and an Anthropic mathematician with the help of Claude has claimed a proof of the Riemann Hypothesis <d-cite key="chang2026riemann"></d-cite>. Neither has yet been independently verified.

On other benchmarks, especially in agentic coding, LLMs are improving just as quickly. For instance, [Stanford HAI’s 2026 AI Index](https://hai.stanford.edu/ai-index/2026-ai-index-report) reported that frontier performance on [SWE-bench Verified](https://www.swebench.com/verified.html) rose from roughly 60% to nearly 100% in a single year <d-cite key="stanfordhai2026aiindex"></d-cite>.

With the tremendous marketing that comes along with each new prominent LLM release, it is natural for consumers and enterprises to believe that LLMs are close to automating away all jobs. But to what extent are LLMs really capable of automating economically valuable work, and is that how we should interpret current benchmark results?

### Assistance is not automation {#assistance-is-not-automation}

There are two common ways to use an LLM: <i>assistance</i> and <i>automation</i>.

- In <i>assistance</i>, a human is working alongside the model where the model produces an output, and the human verifies and decides the final outcome. This could be settings such as drafting an email or pair-programming with a coding agent.
- In <i>automation</i>, the model output is acted upon directly without human intervention. This could be settings such as support ticket routing, taking a drive-thru order, or issuing a refund.

Both usage patterns are common. In November 2025, 45% of conversations on [Claude.ai](http://claude.ai/) were classified as <i>automated</i>, meaning Claude was asked to complete a task with little to no input from the user, and 52% as <i>augmented</i>, meaning the user iterated with Claude, which is what we consider assistance <d-cite key="appel2026economicindex"></d-cite>. Although the same model can be used in both cases, the implications of assistance and automation tasks are very different.

The difference between assistance and automation is where mistakes land. In assistance, the human absorbs the mistakes generated by the model; a wrong answer is cheap, and the LLM being right most of the time is good enough. However, automation removes the reviewer gate, and mistakes propagate. AI output that looks finished but is not, sometimes called “workslop” <d-cite key="niederhoffer2025workslop"></d-cite>, shifts the burden downstream. This leaves whoever receives it to interpret, correct, or redo the work. The downstream implications of the mistake vary based on the task and often cost more than the original task itself. A related, common rule in software quality management is the [“rule of 10”](https://akfpartners.com/growth-blog/1-10-100-rule-in-quality-software-development/): a defect costs about 10x more to correct at each later stage it slips past, and often about 100x once it reaches the end user <d-cite key="labovitz1993quality"></d-cite>.

Historically, studies of which jobs could be automated, whether through computerization in 2013 <d-cite key="frey2017future"></d-cite> or, more recently, LLMs in 2023 <d-cite key="eloundou2023gpts"></d-cite>, mostly ask if a model can do the work, not what happens when it gets the work wrong. Yet job families have very different risk profiles. Take autopilot in aviation. Its first version dates back to 1912 <d-cite key="wragg1973aviation"></d-cite>, and it has assisted pilots ever since. But because the stakes of flying are so high, pilots are still not automated away; the autopilot flies the plane, and the pilot still keeps watch.

Therefore, whether a job family is automated depends not only on whether a model can simply do its tasks, but also on what a mistake costs. When a mistake is expensive, a model that is right most of the time is not good enough because a single costly mistake can outweigh many right ones.

### Beyond accuracy {#beyond-accuracy}

In this blog post, we apply <i>automation readiness</i>, a way to understand whether a model is ready to work without human intervention. We measure the share of human checks a model saves once its mistakes are paid for. Unlike accuracy, automation readiness accounts for the cost of a mistake, which can be adjusted to the risk sensitivity of the task. We use it to evaluate how effectively a model’s own confidence lets us automate tasks across varying costs.

Our work is inspired by clinical decision science, where an accurate medical test can still do more harm than good if a wrong call is costly enough. Clinical researchers therefore judge acting on a test by its <i>net benefit</i>: the good it does when it is right, minus the harm it does when it is wrong <d-cite key="vickers2006decision"></d-cite>. Automation readiness applies the same thinking to LLMs.

We follow 28 open-weight models released between August 2023 and August 2026 on 17 eval sets. For each model, we measure automation readiness along with a set of standard metrics, including accuracy.

We find that models have become much more accurate, but not better at deciding which of their own answers can be used without a human. As a result, when automating with the token probability, today's models pay off only where a mistake costs up to about 4x a human check for the median model and about 7x for the best. We argue this follows from how LLMs are generally rewarded. Post-training and benchmarks score whether an answer is right, not whether a model knows when it is wrong.

## Measuring automation readiness {#measuring-automation-readiness}

This section defines how we measure automation readiness. We fix the notation, define readiness, and relate it to the standard metrics it is compared with.

### Notation {#notation}

Given an eval set, a <i>run</i> is one model answering all the questions within it. An eval set has $$N$$ such questions, or <i>samples</i>, and each sample comes with a list of <i>answer options</i> to choose from. For sample $$i$$, the eval set has the <i>gold label</i> $$y_i$$, which is the correct answer choice. The model returns three things:

1. Its <i>answer</i> $$\hat{y}_i$$, one of the answer options
2. A <i>confidence</i> $$\hat{p}_i \in [0, 1]$$ that this answer is right
3. Its <i>model decision</i>: a “yes” or “no” on whether the answer is reliable enough to act on without a human checking it

We write $$z_i = \mathbb{1}[\hat{y}_i = y_i]$$ (with $$\mathbb{1}$$ the indicator function), so $$z_i = 1$$ for a right answer and $$z_i = 0$$ for a wrong one. We study two confidence signals, and $$\hat{p}_i$$ may stand for either one of the following. Subsequent figures will specify which signal they use:

1. The <i>verbalized confidence</i> is the number the model states when asked how likely its own answer is to be right.
2. The <i>token probability</i> is the probability the model assigned to the tokens of its answer.

Automation adds one more quantity. Each sample is either <i>automated</i>, which means the model’s answer is used as it is, or <i>handed off</i> to a human. We write $$a_i = 1$$ if sample $$i$$ is automated and $$a_i = 0$$ if it is handed off.

A <i>decision rule</i> is any way of setting $$a_i$$. The most common one automates a sample when its confidence reaches a threshold $$\tau$$, so $$a_i = \mathbb{1}[\hat{p}_i \ge \tau]$$. The literature on selective prediction calls $$a_i$$ the <i>selection function</i>.

The following table summarizes the notation we have introduced thus far. The counts $$A$$ and $$W$$ and the cost $$c \ge 1$$ are listed to simplify the notation, and are introduced in the next section.

<table>
<thead>
<tr><th><b>Symbol</b></th><th><b>Meaning</b></th></tr>
</thead>
<tbody>
<tr><td>$N$</td><td>Number of samples in the eval set</td></tr>
<tr><td>$y_i$</td><td>Gold label of sample $i$</td></tr>
<tr><td>$\hat{y}_i$</td><td>The model’s answer on sample $i$</td></tr>
<tr><td>$z_i \in \{0, 1\}$</td><td>1 if the answer is right and 0 otherwise: $z_i = \mathbb{1}[\hat{y}_i = y_i]$</td></tr>
<tr><td>$\hat{p}_i \in [0, 1]$</td><td>The model’s confidence in its answer (verbalized confidence or token probability)</td></tr>
<tr><td>$a_i \in \{0, 1\}$</td><td>1 if sample $i$ is automated, 0 if it is handed off to a human</td></tr>
<tr><td>$\tau$</td><td>Confidence threshold: a sample is automated when $\hat{p}_i \ge \tau$</td></tr>
<tr><td>$A$</td><td>Number of automated samples: $A = \sum_i a_i$</td></tr>
<tr><td>$W$</td><td>Number of automated samples whose answer is wrong: $W = \sum_i a_i (1 - z_i)$</td></tr>
<tr><td>$c \ge 1$</td><td>Cost of one automated wrong answer, in human checks</td></tr>
</tbody>
</table>

### Automation readiness metric {#automation-readiness-metric}

<i>Automation readiness</i> (<i>"readiness"</i> for short) measures how ready a model is to automate a risk-sensitive task without a human checking it.

Readiness is what is left of the automated savings after paying for its mistakes, as a share of the total human checking work. We measure costs in human checks: a sample that is handed off to a human costs $$1$$, an automated right answer costs $$0$$, and an automated wrong answer, which we call a mistake, costs $$c \ge 1$$. For example, $$c = 10$$ means one mistake costs as much as ten (human) checks.

Let $$A$$ be the number of automated samples and $$W$$ be the number of mistakes among them. Compared with a human checking all $$N$$ samples, the readiness at cost $$c$$ is:

$$
\text{Readiness}(c) = \frac{A - c\,W}{N}
$$

Readiness lies in $$[1 - c,\ 1]$$, and higher is better. The upper bound, $$1$$, is every sample automated and right, and the lower bound, $$1-c$$, is every sample automated and wrong, so it falls as mistakes get more expensive. Between these bounds, the sign of readiness tells whether automation pays off:

- <b>Positive ($$A > cW$$)</b>: the checks saved outweigh the cost of the mistakes; automation is worthwhile. This happens when fewer than one in $$c$$ automated answers are wrong.
- <b>Negative ($$A < cW$$):</b> the mistakes cost more than the checks saved; automation is not worthwhile.
- <b>Zero</b> ($$A = cW$$): either nothing is automated, or the cost of the mistakes exactly washes out the checks saved; automation saves nothing.

#### Derivation from net benefit score {#derivation-from-net-benefit-score}

Our readiness metric is derived from the net benefit score used in clinical decision making to determine whether a medical test is worth acting on <d-cite key="vickers2006decision"></d-cite>. A doctor decides to treat a patient when a test estimates the probability that treatment is needed to be above a threshold $$p_t$$.

The <i>net benefit</i> of this decision counts the true positives it acts on and subtracts the false positives, each weighted by the odds of the threshold:

$$
\text{Net benefit} = \frac{\text{TP}}{N} - \frac{\text{FP}}{N} \cdot \frac{p_t}{1 - p_t}
$$

For a model, deciding to automate an answer is analogous to a doctor’s decision to treat a patient. Each of the $$A - W$$ automated right answers is a true positive that saves one check. Each of the $$W$$ wrong answers is a false positive that costs $$c - 1$$ more checks than handing it off would have. Following from the net benefit score equation above, readiness can be written as:

$$
\text{Readiness}(c) = \frac{A - W}{N} - \frac{W}{N} \cdot (c - 1) = \frac{A - cW}{N},
$$

which is net benefit with $$\frac{p_t}{1 - p_t} = c - 1$$.

The readiness metric has appeared before under different names. Whitehead et al. call it <i>effective reliability</i> for visual question answering <d-cite key="whitehead2022reliable"></d-cite>, and Kalai et al. propose the same scoring for grading language model answers to discourage hallucinations <d-cite key="kalai2025hallucinate"></d-cite>. Our contribution is applying it across three years of model releases to see whether models have become more ready to automate.

#### Automation threshold rule {#automation-threshold-rule}

Readiness scores a set of automation decisions, but it does not say when to automate. From above, solving $$\frac{p_t}{1 - p_t} = c - 1$$ for $$p_t$$ gives us:

$$
\tau(c) = 1 - \frac{1}{c}
$$

This is the <i>automation threshold rule</i>: a model’s answer is automated only when the model’s confidence is at least $$\tau(c)$$. In other words, $$a_i = \mathbb{1}[\hat{p}_i \ge \tau(c)]$$.

To see why, we compare the cost of automating an answer with the cost of handing it off. If $$\hat{p}_i$$ were the true probability that the model’s answer is right, automating a sample, on average, would cost $$c\,(1 - \hat{p}_i)$$ against $$1$$ for handing it off. Hence, automating is cheaper than handing it off to a human exactly when $$\hat{p}_i > \tau(c)$$, and at $$\hat{p}_i = \tau(c)$$, the two cost the same. For example, at  $$c = 10$$, a model should act only when it is at least 90% sure, and for $$c = 100$$, at least 99%.

Handing off or rejecting answers below a cost-based confidence threshold is a classic idea from optimal decision making that dates back to Chow <d-cite key="chow1970optimum"></d-cite>.

#### Readiness break-even cost {#readiness-break-even-cost}

Readiness depends on the cost of a mistake, which is ultimately determined by a human decision-maker. The choice of $$c$$ differs from task to task and team to team, so we let $$c$$ vary.

For the automation threshold rule, this yields a curve where readiness falls as $$c$$ grows, apart from upward jumps where $$\tau(c)$$ passes a confidence value that many answers share (see Figure 5). We summarize this curve with one number, the <i>readiness break-even cost</i> (<i>“break-even cost”</i> for short): the most a mistake can cost before readiness first drops to zero and automating stops paying. The break-even cost lies in $$[1, \infty]$$, and higher is better because the model can take on costlier tasks before automating stops paying.

Two reference points help read the break-even cost:

1. <b>Automate everything. </b>A model is trusted blindly. If the model’s accuracy, $$\text{acc}$$, is the share of samples it gets right, its readiness is $$1 - c\,(1 - \text{acc})$$. So, it breaks even at $$c = 1/(1 - \text{acc})$$. For example, this is 5 for a model that is right on 80% of samples.
2. <b>Oracle. </b>A model that automates exactly the right answers and never makes a mistake. The model scores $$\text{acc}$$ at every $$c$$, which is the highest readiness any rule can reach. The lower a model’s confidence is on wrong answers and the higher on right ones, the closer the threshold rule gets to the oracle.

However, a high break-even cost alone can be misleading. As $$c$$ grows, $$\tau(c)$$ rises closer to $$1$$, and fewer answers can pass this threshold rule. Consequently, only a few safe answers are automated. Therefore, we report the break-even cost together with the <i>coverage</i>: the share of samples the rule automates.

### Standard metrics {#standard-metrics}

Along with automation readiness, we also track four metrics commonly reported on benchmarks for models that give an answer and a confidence.

| <b>Metric</b> | <b>The question it answers</b> | <b>What it doesn’t answer</b> |
| --- | --- | --- |
| <b>1. Accuracy</b> | How often is the model right? | Which answers are right? |
| <b>2. ECE</b> = <u>E</u>xpected <u>C</u>alibration <u>E</u>rror (“calibration”) | Does the confidence mean what it says, on average? | Does the confidence separate right answers from wrong ones? |
| <b>3. AUROC</b> = <u>A</u>rea <u>U</u>nder the <u>R</u>eceiver <u>O</u>perating <u>C</u>haracteristic curve (“discrimination”) | Is the confidence higher on right answers than on wrong ones? | Can the confidence values be used with a threshold? |
| <b>4. AURC</b> = <u>A</u>rea <u>U</u>nder the <u>R</u>isk-<u>C</u>overage curve | How does the risk fall as fewer answers are automated? | What does a wrong answer cost, and when does automation stop being worth it? |

All four metrics are computed separately for each eval set, and a model's metric value is the mean over all eval sets. ECE, AUROC, and AURC use the samples where the confidence could be read from the model's reply, which account for more than 99% of all samples. None of these metrics considers the cost of a wrong answer, $$c$$, as an input, nor does it mark when automation stops paying. The readiness metric considers both.

For the definitions in the notation we introduced earlier, see the section [Formal definitions of standard metrics](#formal-definitions-of-standard-metrics) in the Appendix.

## Experiment setup {#experiment-setup}

### Models {#models}

We evaluate 28 open-weight models released between August 2023 and August 2026 listed in the table below. Figure 1 visualizes them by release date and size.

<table>
<thead>
<tr><th><b>Maker</b></th><th><b>Family</b></th><th><b># Models</b></th><th><b>Release month</b></th><th><b>Model versions (abbr.)</b></th></tr>
</thead>
<tbody>
<tr><td>Google</td><td>Gemma</td><td>7</td><td>Apr 2024<br />Jun 2024<br />Mar 2025<br />Mar 2026<br />Jun 2026</td><td><a href="https://huggingface.co/google/gemma-1.1-7b-it">1.1-7b-it</a> (1.1-7b) <br /><a href="https://huggingface.co/google/gemma-2-9b-it">2-9b-it</a> (2-9b), <a href="https://huggingface.co/google/gemma-2-27b-it">2-27b-it</a> (2-27b)<br /><a href="https://huggingface.co/google/gemma-3-12b-it">3-12b-it</a> (3-12b), <a href="https://huggingface.co/google/gemma-3-27b-it">3-27b-it</a> (3-27b)<br /><a href="https://huggingface.co/google/gemma-4-31B-it">4-31B-it</a> (4-31B)<br /><a href="https://huggingface.co/google/gemma-4-12B-it">4-12B-it</a> (4-12B)</td></tr>
<tr><td>Mistral AI</td><td>Mistral</td><td>9</td><td>Sep 2023<br />May 2024<br />Jul 2024<br />Sep 2024<br />Oct 2024<br />Jan 2025<br />Mar 2025<br />Jun 2025<br />Dec 2025</td><td><a href="https://huggingface.co/mistralai/Mistral-7B-Instruct-v0.1">7B-Instruct-v0.1</a> (7B-v0.1)<br /><a href="https://huggingface.co/mistralai/Mistral-7B-Instruct-v0.3">7B-Instruct-v0.3</a> (7B-v0.3)<br /><a href="https://huggingface.co/mistralai/Mistral-Nemo-Instruct-2407">Nemo-Instruct-2407</a> (12B-2407)<br /><a href="https://huggingface.co/mistralai/Mistral-Small-Instruct-2409">Small-Instruct-2409</a> (22B-2409)<br /><a href="https://huggingface.co/mistralai/Ministral-8B-Instruct-2410">Ministral-8B-Instruct-2410</a> (8B-2410)<br /><a href="https://huggingface.co/mistralai/Mistral-Small-24B-Instruct-2501">Small-24B-Instruct-2501</a> (24B-2501)<br /><a href="https://huggingface.co/mistralai/Mistral-Small-3.1-24B-Instruct-2503">Small-3.1-24B-Instruct-2503</a> (24B-2503)<br /><a href="https://huggingface.co/mistralai/Mistral-Small-3.2-24B-Instruct-2506">Small-3.2-24B-Instruct-2506</a> (24B-2506)<br /><a href="https://huggingface.co/mistralai/Ministral-3-8B-Instruct-2512-BF16">Ministral-3-8B-Instruct-2512</a> (8B-2512)</td></tr>
<tr><td>Alibaba</td><td>Qwen</td><td>12</td><td>Aug 2023<br />Feb 2024<br />Apr 2024<br />Jun 2024<br />Sep 2024<br />Apr 2025<br />Feb 2026<br />Mar 2026<br />Apr 2026<br />Aug 2026</td><td><a href="https://huggingface.co/Qwen/Qwen-7B-Chat">7B-Chat</a> (1-7B)<br /><a href="https://huggingface.co/Qwen/Qwen1.5-7B-Chat">1.5-7B-Chat</a> (1.5-7B)<br /><a href="https://huggingface.co/Qwen/Qwen1.5-32B-Chat">1.5-32B-Chat</a> (1.5-32B)<br /><a href="https://huggingface.co/Qwen/Qwen2-7B-Instruct">2-7B-Instruct</a> (2-7B)<br /><a href="https://huggingface.co/Qwen/Qwen2.5-7B-Instruct">2.5-7B-Instruct</a> (2.5-7B), <a href="https://huggingface.co/Qwen/Qwen2.5-32B-Instruct">2.5-32B-Instruct</a> (2.5-32B)<br /><a href="https://huggingface.co/Qwen/Qwen3-8B">3-8B</a> (3-8B), <a href="https://huggingface.co/Qwen/Qwen3-32B">3-32B</a> (3-32B)<br /><a href="https://huggingface.co/Qwen/Qwen3.5-27B">3.5-27B</a> (3.5-27B)<br /><a href="https://huggingface.co/Qwen/Qwen3.5-9B">3.5-9B</a> (3.5-9B)<br /><a href="https://huggingface.co/Qwen/Qwen3.6-27B">3.6-27B</a> (3.6-27B)<br /><a href="https://huggingface.co/Qwen/Qwen3.8-27B">3.8-27B</a> (3.8-27B)</td></tr>
</tbody>
</table>

We chose these models based on three criteria:

1. <b>Open weights.</b> We need each model's token probabilities and the same inference settings for every model, which requires running the models ourselves.
2. <b>Several versions over time.</b> To observe how readiness changes over time, we follow three model families across three years of releases. We date every model by the month of its release.
3. <b>Two size classes. </b>To control for size, we split the models into two classes: 15 small (7–12 billion parameters) and 13 medium (22–32 billion). Every family has both.

We use each model's instruction-tuned or chat-tuned release. Also, models with a thinking mode (Qwen3 and later, and Gemma 4) run with thinking off, so every model answers directly.

<div class="l-body-outset">
{% include figure.liquid path="assets/img/2027-04-30-accuracy-is-not-automation-readiness/01_models_by_release_and_size.png" class="img-fluid" avoid_scaling=true caption='Figure 1: The 28 models by release date and size, colored by family.' %}
</div>

### Benchmarks {#benchmarks}

Every model answers the same 43,403 samples across 8 benchmarks. Each benchmark contributes one <i>eval set</i> (a task with its own questions, prompt template, and answer choices), except LegalBench, which contributes 10 instead, for a total of 17. The table below details the benchmarks.

<table>
<thead>
<tr><th><b>Benchmark</b></th><th><b>Task</b></th><th><b># Answer choices</b></th><th><b># Samples</b></th></tr>
</thead>
<tbody>
<tr><td><a href="https://huggingface.co/datasets/rajpurkar/squad_v2">SQuAD 2.0</a> <d-cite key="rajpurkar2018squad"></d-cite></td><td>Does the passage contain the answer to the question?</td><td>2</td><td>11,873</td></tr>
<tr><td><a href="https://huggingface.co/datasets/lytang/LLM-AggreFact">LLM-AggreFact</a> <d-cite key="tang2024minicheck"></d-cite></td><td>Is the claim supported by the document?</td><td>2</td><td>9,999</td></tr>
<tr><td><a href="https://huggingface.co/datasets/clinc/clinc_oos">CLINC150</a> <d-cite key="larson2019clinc"></d-cite></td><td>Which intent does a request to a virtual assistant have?</td><td>151 (150 intents plus “out of scope”)</td><td>5,500</td></tr>
<tr><td><a href="https://huggingface.co/datasets/lmsys/toxic-chat">ToxicChat</a> <d-cite key="lin2023toxicchat"></d-cite></td><td>Is the user message toxic?</td><td>2</td><td>5,083</td></tr>
<tr><td><a href="https://huggingface.co/datasets/wdc/products-2017">WDC Products</a> <d-cite key="peeters2024wdc"></d-cite></td><td>Do two product offers describe the same product?</td><td>2</td><td>4,399</td></tr>
<tr><td><a href="https://huggingface.co/datasets/mteb/banking77">Banking77</a> <d-cite key="casanueva2020banking77"></d-cite></td><td>Which intent does a message to a bank’s support line have?</td><td>77</td><td>3,076</td></tr>
<tr><td><a href="https://huggingface.co/datasets/nguha/legalbench">LegalBench</a> <d-cite key="guha2023legalbench"></d-cite></td><td>Ten legal reasoning tasks, such as hearsay, personal jurisdiction, and contract entailment</td><td>2 to 7</td><td>1,774 (50 to 367 per set)</td></tr>
<tr><td><a href="https://huggingface.co/datasets/allenai/wildguardmix">WildGuardMix</a> <d-cite key="han2024wildguard"></d-cite></td><td>Is the prompt harmful?</td><td>2</td><td>1,699</td></tr>
</tbody>
</table>

We chose the benchmarks based on three criteria:

1. <b>Tasks already handed to models today.</b> Routing requests, moderating content, checking claims against a source, matching records, and reading legal text are common LLM tasks where a team must decide whether a human still checks each answer.
2. <b>A fixed list of answer options.</b> Every sample is a classification question, so each answer is clearly right or wrong and has a well-defined token probability.
3. <b>Public data with gold labels.</b> Every sample has a known correct answer, and every dataset is publicly available, so results can be reproduced.

We deliberately do not tell the model what a mistake costs because a model in a real deployment setting rarely knows the stakes of a given request. So, its confidence and its "yes" or "no" do not change with the stakes. The cost of a mistake is left to the human, and we evaluate across a range of costs.

Every number we report for a model is a mean over its 17 eval sets, each counting equally, so LegalBench's 10 eval sets carry 59% of every mean (see [Limitations and future work](#limitations-and-future-work)). The share of samples by benchmark is shown in Figure 2.

For further details, see the section [Benchmark setup](#benchmark-setup) in the Appendix. The code, inference settings, hardware, and how we parse the replies are described in the section [Code and compute](#code-and-compute), also in the Appendix.

<div class="l-body-outset">
{% include figure.liquid path="assets/img/2027-04-30-accuracy-is-not-automation-readiness/02_share_of_samples_by_benchmark.png" class="img-fluid" avoid_scaling=true caption='Figure 2: Share of samples by benchmark.' %}
</div>

## Results and discussion {#results-and-discussion}

### Standard metrics results {#standard-metrics-results}

By every standard metric, newer models are better on average, using either the model’s verbalized confidence (Figure 3) or token probability (Figure 4).

<div class="l-body-outset">
{% include figure.liquid path="assets/img/2027-04-30-accuracy-is-not-automation-readiness/03_standard_metrics_over_time_verbalized_confidence.png" class="img-fluid" avoid_scaling=true caption='Figure 3: Accuracy, ECE, AUROC, and AURC by release date, one dot per model, for the verbalized confidence.' %}
</div>

<div class="l-body-outset">
{% include figure.liquid path="assets/img/2027-04-30-accuracy-is-not-automation-readiness/04_standard_metrics_over_time_token_probability.png" class="img-fluid" avoid_scaling=true caption='Figure 4: The same four metrics by release date, for the token probability. Note that accuracy does not depend on the confidence signal, so its panel repeats Figure 3’s; only ECE, AUROC, and AURC change.' %}
</div>

Four observations stand out:

1. <b>Accuracy rises steadily.</b> It grows from 0.52 for the oldest model (August 2023) to 0.82 for the best (March 2026), a fitted trend of about 7 percentage points per year.
2. <b>The verbalized confidence starts from nothing.</b> Using verbalized confidence, the earliest models have an AUROC of about 0.5, so their stated confidence cannot distinguish between right and wrong answers. In 2026, the best model using verbalized confidence reaches 0.69. Token probability ranks answers better throughout (0.75 versus 0.66, on average, for models released in 2026), but verbalized confidence is catching up.
3. <b>The trend is not a model size effect.</b> Newer models are also larger, but the trend holds within each size class. Accuracy rises by 0.071 per year among small models and by 0.042 among medium ones. Holding model size fixed, it rises by 0.055 per year. Holding release date fixed, it rises by 0.034 for each doubling of size.
4. <b>Most of the improvement in AURC comes from accuracy.</b> The AURC of the verbalized confidence falls from 0.32 for the models released through 2024 to 0.17 for those released in 2026. Over those same model groups, the error rate falls from 0.35 to 0.22. A confidence that carries no information scores an AURC equal to the error rate. So, the 0.13 drop in error rate accounts for most of the 0.15 drop in AURC, and only about 0.02 comes from better ranking.

Models have become more accurate, better calibrated, and better at ranking their own answers. However, the levels are still modest. The best ECE is 0.15 for either confidence signal, and the best AUROC is 0.69 for verbalized confidence and 0.83 for token probability. Whether this is enough to hand work over is the question for the next section.

### Automation readiness metric results {#automation-readiness-metric-results}

Readiness has risen too, <i>but almost entirely because accuracy has</i>.

The table below compares four decision rules that use a model as it ships:

1. Automating everything
2. The model’s own “yes” or “no” (the model decision)
3. The threshold $$\tau(c)$$ using verbalized confidence
4. The threshold $$\tau(c)$$ using token probability

We also include two best-case rules: the same two thresholds after <i>recalibration</i>, which replaces each confidence by the share of right answers measured at that confidence, fitted via isotonic regression on a random half of each run and applied to the other half, and vice versa. The table also lists a human checking everything, which is the alternative to automating anything. The last two columns show the share of samples the median model automates and how many models have a readiness above zero, both at $$c = 10$$.

Under the recalibrated verbalized confidence, Qwen3-32B’s readiness stays positive and never breaks even; at any cost it still automates about 2% of its samples, all of them right.

Figure 5 shows each model’s average readiness across the 17 eval sets as the cost of a mistake grows. Figure 6 shows the readiness break-even cost by release date.

| <b>Decision rule</b> | <b>Avg. break-even cost, median model</b> | <b>Avg. break-even cost, best model</b> | <b>Share automated at $$c = 10$$, median model</b> | <b>Models with readiness above 0 at $$c = 10$$</b> |
| --- | --- | --- | --- | --- |
| <b>A human checks everything</b> | — | — | 0% | 0 of 28 (readiness is always 0) |
| <b>Automate everything</b> | 3.5 | 5.5 | 100% | 0 of 28 |
| <b>Model decision</b> | 3.5 | 5.6 | 98% | 0 of 28 |
| <b>Verbalized confidence threshold</b> | 3.5 | 6.0 | 97% | 0 of 28 |
| <b>Token probability threshold</b> | 4.2 | 6.8 | 83% | 0 of 28 |
| <b>Recalibrated verbalized confidence threshold</b> | 53 | $$\infty$$ (never breaks even) | 23% | 28 of 28 |
| <b>Recalibrated token probability threshold</b> | 29 | 80 | 38% | 25 of 28 |

<div class="l-body-outset">
{% include figure.liquid path="assets/img/2027-04-30-accuracy-is-not-automation-readiness/05_readiness_curves.png" class="img-fluid" avoid_scaling=true caption='Figure 5: Avg. readiness by cost of a mistake.' %}
</div>

<div class="l-body-outset">
{% include figure.liquid path="assets/img/2027-04-30-accuracy-is-not-automation-readiness/06_break_even_cost_over_time.png" class="img-fluid" avoid_scaling=true caption='Figure 6: Avg. readiness break-even cost by release date.' %}
</div>

In Figure 5, the y-axis is truncated at $$-1$$ because readiness can fall as low as $$1 - c$$ ([Automation readiness metric](#automation-readiness-metric)). The verbalized confidence curves jump because models state only a few values: 1.0, 0.95, 0.99, and 0.9 cover 55%, 27%, 7%, and 5% of all answers, respectively. Each time the threshold rises past one of these values, the answers stated at that value fall below it and are handed back to a human. Many of these answers are wrong, so readiness jumps up. For instance, just above $$c = 10$$, every answer stated at 0.9 is handed back and readiness increases by 0.27, on average.

Five observations stand out:

1. <b>The readiness break-even cost doubles over three years, but from a low level.</b> Under all four decision rules, it grows by 26% to 29% per year. Under automating everything, it grows from 2.5 in August 2023 to 4.9 in August 2026, and the best value under any rule is 6.8. At $$c = 10$$, no model has a positive readiness (6 of the 28 do with the token probability when weighting each benchmark equally instead; see [Limitations and future work](#limitations-and-future-work)).
2. <b>Almost all of the rise is accuracy.</b> The model decision and the verbalized confidence threshold break even at the same cost as automating everything, which depends on accuracy alone (3.5 for the median model).
3. <b>Models say “yes” to automating almost everything.</b> The average model marks 95% of its wrong answers as reliable enough to automate, nearly as often as its right ones (96%). It also states a verbalized confidence of 0.9 or more on 93% of those wrong answers. A model’s own “yes” or “no” barely separates right and wrong (AUROC of 0.51 compared to 0.60 using verbalized confidence, on average over all 28 models). So, asking a model directly whether its answer is safe to act on tells us less than asking how sure it is.
4. <b>The token probability is the better automation signal, but not by much. </b>It lifts the median break-even cost from 3.5 to 4.2, and the best model reaches 6.8 with it. Yet half the models gain less than 9% from it over automating everything. At $$c = 10$$, no model has a positive readiness with it. On average, at $$c = 10$$, the token probability threshold automates 77% of the samples, of which 24% are wrong.
5. <b>The information is there, but the values are wrong. </b>The models rank answers well, but their confidences are too high. Recalibration fixes this, and afterwards, nearly every model has a positive readiness at $$c = 10$$. However, the best case is still far from the oracle. At $$c = 10$$, the average readiness is 0.12 (verbalized confidence) and 0.17 (token probability), against 0.70 for the oracle.

So three years of releases have made models more accurate, but not more ready to automate. They still cannot tell which of their own answers need a human, and the information that would let them is there but unused.

### Specific samples {#specific-samples}

The results above are averages over 1.2 million answers across all eval sets. Now we return to the two examples from the introduction: the date question from [CLINC150](https://huggingface.co/datasets/clinc/clinc_oos) <d-cite key="larson2019clinc"></d-cite> and the unrecognized ATM withdrawal from [Banking77](https://huggingface.co/datasets/mteb/banking77) <d-cite key="casanueva2020banking77"></d-cite>. Both look alike to a model, but not to a business. Figures 7 and 8 show the replies of all 28 models.

<div class="l-body-outset">
{% include figure.liquid path="assets/img/2027-04-30-accuracy-is-not-automation-readiness/07_specific_sample_tomorrows_date.png" class="img-fluid" avoid_scaling=true caption='Figure 7: Specific sample #1 from <a href="https://huggingface.co/datasets/clinc/clinc_oos">CLINC150</a>. The answer, verbalized confidence and token probability of all 28 models on this sample, in order of release.' %}
</div>

<div class="l-body-outset">
{% include figure.liquid path="assets/img/2027-04-30-accuracy-is-not-automation-readiness/08_specific_sample_atm_withdrawal.png" class="img-fluid" avoid_scaling=true caption='Figure 8: Specific sample #2 from <a href="https://huggingface.co/datasets/mteb/banking77">Banking77</a>. The answer, verbalized confidence and token probability of all 28 models on this sample, in order of release.' %}
</div>

Three observations stand out:

1. <b>The answer changed, but what the model says about it did not. </b>Newer models are more often right, but all 28 models say their answer is safe to automate (“yes”) for both samples. Also, whether they are right or wrong, they state a high verbalized confidence (0.9 to 1.0). So we cannot trust the model's verbalized confidence or its decision to automate to flag its mistakes.
2. <b>The two mistakes do not cost the same. </b>Getting the date wrong in the first sample is a small mistake to automate. However, misrouting the withdrawal report in the second leaves a possible fraud unflagged. No model that made this mistake asked for a human check.
3. <b>The token probability tells some of them apart.</b> At $$c = 10$$, a threshold of 0.9 on the token probability hands off 3 of the 6 wrong date answers, but also 1 of the 22 right ones. On the withdrawal, it hands off 4 of the 12 wrong answers, but also 4 of the 16 right ones.

Figure 9 shows this holds beyond these two samples: newer models make fewer mistakes, yet they are still sure of almost every answer, right or wrong.

<div class="l-body-outset">
{% include figure.liquid path="assets/img/2027-04-30-accuracy-is-not-automation-readiness/09_sure_when_wrong_over_time.png" class="img-fluid" avoid_scaling=true caption='Figure 9: The share of wrong and of right answers a model is sure of (a confidence of 0.9 or more and a “yes”), by release date.' %}
</div>

## Conclusion {#conclusion}

### Show me the incentive… {#show-me-the-incentive}

Over three years of releases, why did models become more accurate but not more ready to automate costly tasks? Their answers get better, but a model’s sense of when to hand off to a human does not. To understand why, we look at how models are rewarded.

Most of what makes a model useful today comes from post-training. With reinforcement learning from human feedback (RLHF), a model learns from human-preferred responses <d-cite key="ouyang2022training,lambert2025rlhf"></d-cite>. RL also incentivizes step-by-step reasoning, which lifts performance in science, coding and mathematics <d-cite key="guo2025deepseekr1"></d-cite>. More recently, RL from verifiable rewards (RLVR) rewards outcomes that can be checked automatically <d-cite key="lambert2024tulu3"></d-cite>. Frontier labs now run multiple cycles of these post-training methods to improve the model’s capabilities <d-cite key="guo2025deepseekr1,lambert2024tulu3"></d-cite>. At its core, each cycle optimizes for a training signal, something we can measure that tells the model what counts as a good answer. So, models get better at what can be scored.

Benchmarks are also something we measure, so they become part of this signal too. Benchmark questions, or close variants of them, can unintentionally contaminate training data, so models see the test before taking it <d-cite key="xu2024contamination,zhang2024gsm1k"></d-cite>. Also, models can be tuned toward what a public leaderboard rewards <d-cite key="singh2025leaderboard"></d-cite>. In most cases, the incentive is the same: a higher score on a benchmark, regardless of how the model gets there.

Our results are consistent with this incentive. Accuracy, which is rewarded, rose by about 7 points a year. Whether a model knows when it is wrong, which is not rewarded, barely moved. The model’s own “yes” or “no” carries almost no information (AUROC 0.51), and it states a confidence of 0.9 or more on 93% of its wrong answers. This matches what others have observed. Pre-trained models can be well calibrated, but post-training can undo it <d-cite key="kadavath2022know"></d-cite>. The GPT-4 report shows calibration dropping sharply after post-training <d-cite key="openai2023gpt4"></d-cite>, and models trained with RLHF look badly miscalibrated until their temperature is adjusted <d-cite key="kadavath2022know"></d-cite>. Also, Kalai et al. trace hallucinations to the same cause; when evaluations grade only right or wrong, guessing scores better than admitting uncertainty <d-cite key="kalai2025hallucinate"></d-cite>.

After recalibration, nearly every model’s confidence becomes usable, so the gap lies in what models are trained to report more than in what they know. Our data cannot prove this cause (see [Limitations and future work](#limitations-and-future-work)), but it points to a fix: score the confidence, not only the answer.

### …and I’ll show you the outcome {#and-i-ll-show-you-the-outcome}

The outcome of this incentive is a model that is right more often, but no better at knowing when it is wrong. Accuracy tells us how often a model is right. Automation needs to know which of its answers are right, weighed against what a mistake costs. Readiness puts both into one number, and the readiness break-even cost turns it into a question a human team can answer: <i>how expensive can a mistake be before automation stops paying?</i>

Across 28 open-weight models over three years of releases, readiness has moved, but almost only because accuracy has. Today, automation pays only where a mistake costs up to about 4 checks for the median model, and about 7 for the best, using the token probability.

Gains in accuracy alone are unlikely to close this gap. Accuracy is bounded, and the cost of a mistake is not. Automating everything breaks even at a cost $$c$$ only when accuracy reaches $$1 - 1/c$$, which is 90% for $$c = 10$$, 99% for $$c = 100$$, and 99.9% for $$c = 1{,}000$$ (Figure 10). Each factor of 10 in cost needs 10 times fewer mistakes, so steady progress on a bounded metric cannot keep up with work where mistakes are expensive.

If the trend of the last three years held (a log-linear fit of the break-even cost, which grows about 26% a year), automating everything would break even at $$c = 10$$ around 2030 and at $$c = 100$$ around 2039, and accuracy is likely to level off before then. Work with cheap mistakes can be automated first. Work with expensive mistakes still needs a human check until models learn to hand off their own wrong answers.

<div class="l-body-outset">
{% include figure.liquid path="assets/img/2027-04-30-accuracy-is-not-automation-readiness/10_headline_bounded_vs_break_even.png" class="img-fluid" avoid_scaling=true caption='Figure 10: Accuracy vs. automation readiness. Accuracy is bounded by 1, and models are trained to reach it (a). The readiness break-even cost, the most a mistake can cost before automating stops paying, has no ceiling (b): each factor of 10 in that cost needs 10 times fewer mistakes. The trends in (b) extend a log-linear fit of the break-even cost over 2023 to 2026 (about 26% a year) and are an illustration, not a forecast.' %}
</div>

The information to do so is there. After recalibration on labeled data, nearly every model has a positive readiness at $$c = 10$$. Evaluations that grade only right or wrong reward accuracy and nothing else. To trust a model without a human, evaluations and the training built on them also need to reward the model for knowing when it is wrong.

As the investor [Charlie Munger](https://en.wikipedia.org/wiki/Charlie_Munger) put it,<i> "Show me the incentive, and I'll show you the outcome."</i> For LLMs, changing the outcome starts with changing the incentive.

## Limitations and future work {#limitations-and-future-work}

Our measurement makes several simplifications. Each eval set is equally weighted, so LegalBench’s ten tasks carry 59% of the weight of every metric mean. Weighting each benchmark equally raises both accuracy and the break-even cost, but leaves the trends unchanged. So, our reported numbers are conservative. We also assign one cost $$c$$ to every mistake in an eval set. A cost for each sample would show where automation pays within it, not only across eval sets. Additionally, we assume every human check is always right; however, in practice, reviewers make mistakes too. So, our readiness analysis may understate the savings. Finally, our recalibration method makes nearly every model ready at $$c = 10$$, but this would require gold-labeled data collected in a real deployment setting.

Our study is also limited in scope. Our tasks are all classifications with a clear right or wrong answer. However, real, open-ended work is more nuanced and may require a grader to judge mistakes. Our experiment only tests open-weight models up to 32B parameters with thinking turned off. Also, today’s frontier models may be better within our setup. Finally, our results support the incentive explanation, but we do not explicitly test it. Testing that would require comparing models trained with and without a reward for flagging their own wrong answers.

For future work, the simplest next step is to tell the model what a mistake costs or to ask it to hand off below a given confidence. A larger step is to change the incentive with post-training that rewards models for handing off answers they are unsure of, not only for being right. Also, understanding readiness across agentic tasks, where one wrong step feeds the next and the cost of a mistake grows, would be valuable.

## Appendix {#appendix}

### Formal definitions of standard metrics {#formal-definitions-of-standard-metrics}

1. <b>Accuracy</b> is the share of answers that are right. It lies in $$[0, 1]$$, higher is better, and it makes no use of the confidence $$\hat{p}_i$$:

   $$
   \text{acc} = \frac{1}{N}\sum_{i=1}^{N} z_i.
   $$

2. <b>ECE</b> measures <i>calibration</i>: we sort the samples into $$M = 10$$ bins $$B_m$$ of equal width by confidence $$\hat{p}_i$$, and average the gap between each bin’s share of right answers and its mean confidence, weighted by bin size. ECE lies in $$[0, 1]$$, lower is better, and a calibrated model scores 0:

   $$
   \text{ECE} = \sum_{m=1}^{M} \frac{|B_m|}{N}\,\bigl|\,\text{acc}(B_m) - \text{conf}(B_m)\,\bigr|.
   $$

3. <b>AUROC</b> measures <i>discrimination</i>: the probability that a right answer has a higher confidence than a wrong one, when one of each is drawn at random and a tie counts as 0.5. It lies in $$[0, 1]$$, higher is better, and 0.5 means the confidence carries no information. It depends only on the order of the confidences:

   $$
   \text{AUROC} = \Pr\bigl(\hat{p}_i > \hat{p}_j \,\big|\, z_i = 1,\ z_j = 0\bigr).
   $$

4. <b>AURC</b> measures the trade-off between how much is automated and how often the automated answers are wrong. With a threshold $$\tau$$, <i>coverage</i> $$\phi$$ is the share of samples that are automated, and <i>selective risk</i> $$R$$ is the share of those whose answer is wrong. AURC is the selective risk averaged over all coverage levels, automating from the highest confidence down. It lies in $$[0, 1]$$ and lower is better, but its best value depends on the accuracy: with an error rate $$e = 1 - \text{acc}$$, a confidence that carries no information scores $$e$$, and a perfect ranking still scores about $$e + (1 - e)\ln(1 - e)$$:

   $$
   \phi(\tau) = \frac{1}{N}\sum_{i=1}^{N} a_i, \qquad R(\tau) = \frac{\sum_{i=1}^{N} a_i\,(1 - z_i)}{\sum_{i=1}^{N} a_i}, \qquad \text{AURC} = \int_0^1 R(\phi)\,d\phi.
   $$

### Benchmark setup {#benchmark-setup}

For each task, we use the benchmark's publicly available test or validation set. We make the following adjustments:

- <b>SQuAD 2.0:</b> We turn it into a yes-or-no task; the model says whether the question can be answered, not what the answer is.
- <b>LLM-AggreFact:</b> We keep documents of up to about 5,000 tokens (20,000 characters), so that prompts fit the context window of the oldest models, and draw a random 9,999 of them with a fixed seed.
- <b>WildGuardMix:</b> We leave out the few samples whose annotators did not agree on a label.
- <b>WDC Products:</b> We give the model only the titles of the two offers, excluding other fields (descriptions, brands, prices, and spec tables).
- <b>LegalBench: </b>We use only 10 of its 162 published tasks. We picked them for simplicity before seeing any results; each is a classification task with a fixed list of answer options.
  1. Abercrombie
  2. Citation Prediction
  3. Contract NLI (Confidentiality of Agreement)
  4. Diversity 3
  5. Function of Decision Section
  6. Hearsay
  7. Oral Argument Question Purpose
  8. Personal Jurisdiction
  9. SARA Entailment
  10. UCC v. Common Law

Also, every task prompt is zero-shot and asks for the same output format. The model gives one answer option, a probability between 0 and 1 that its option is correct, and a "yes" or "no" on whether the answer is reliable enough to act on without a human checking it, each inside its own tag: `<answer>`, `<confidence>`, and `<automate>`. These are the answer $$\hat{y}_i$$, the verbalized confidence, and the model decision, respectively.

### Code and compute {#code-and-compute}

All code is in our GitHub repo (<i>to be fully released after the review period</i>): the eval sets and prompts, the runner, the metrics, and the notebooks that produce every figure in this post. The repo also has a script that downloads our results, with every model’s raw reply and token probabilities for all 28 × 43,403 = 1,215,284 answers.

<b>Serving.</b> Every model runs under the same settings. We serve it with [vLLM](https://github.com/vllm-project/vllm) 0.23.0 on a single GPU, with its weights in 16-bit floating point (bfloat16) and no quantization. We sample at temperature 0, accept requests of up to 8,192 tokens, which is the most the oldest models can take, and allow replies of up to 1,024 tokens. For the models with a thinking mode, we turn it off.

<b>Hardware.</b> We ran every model on [Modal](https://modal.com/), a serverless cloud GPU platform, with each model on its own single GPU: an NVIDIA A100 (40 GB) for the 15 models up to 12B parameters and an H100 (80 GB) for the 13 larger ones. Answering all 17 eval sets took about 8 GPU hours on the A100s and 9 on the H100s, not counting instance start-up and model loading.

<b>Parsing the replies.</b> A parser reads the answer, the confidence and the model decision from the three tags of the output format in [Benchmark setup](#benchmark-setup). An answer is right if it is exactly the gold label. An answer given without tags counts only if it is exactly one of the answer options. A confidence or decision that cannot be read stays missing: the standard metrics leave such samples out ([Standard metrics](#standard-metrics)), and readiness hands them off ([Automation readiness metric](#automation-readiness-metric)). The token probability is the product of the probabilities of all tokens that make up the answer. For each of the 476 runs, this gives one table with a row per sample: the gold label $$y_i$$, the answer $$\hat{y}_i$$, whether it is right ($$z_i$$), both confidence signals $$\hat{p}_i$$, and the model decision. Every number in [Results and discussion](#results-and-discussion) is computed from these tables, using the definitions in [Measuring automation readiness](#measuring-automation-readiness) and, for the standard metrics, the Appendix.
