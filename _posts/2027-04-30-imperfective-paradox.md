---
layout: distill
title: "When an LLM Gets It Wrong, What Actually Went Wrong? Revisiting the Imperfective Paradox in Large Language Models"
description: "An ACL 2026 Best Paper reports a Teleological Bias toward inferring event completion and a Calibration Crisis, where prompting reduces completion errors but disrupts valid entailments. We identify three recurring benchmark validity concerns and show that characteristic NLI errors often occur without corresponding culmination errors, undermining their reliability as evidence of Teleological Bias. We further examine how prompting shifts answers without reliably improving semantic judgments, show that aspectual classification remains a persistent bottleneck, and also reassess the representational evidence."
date: 2027-04-30
future: true
htmlwidgets: true

authors:
  - name: Anonymous

bibliography: 2027-04-30-imperfective-paradox.bib

_styles: >
  d-byline .byline > div:last-child > p {
    font-size: 0;
  }
  d-byline .byline > div:last-child > p::after {
    content: "TBD";
    font-size: 0.75rem;
  }

toc:
  - name: The Linguistic Contrast Behind the Benchmark
  - name: Does the Benchmark Isolate the Contrast?
    subsections:
      - name: The Four-Cell Design
      - name: Three Validity Concerns
      - name: Human Judgments and Matched Comparisons
  - name: Where Can the Final Error Arise?
  - name: What Prompting Changes
  - name: What Remains Hard Under Control
    subsections:
      - name: Intermediate Judgments
      - name: Gold States Are Not the End of the Story
      - name: A Small Note on Correlation
  - name: Should We Still Use the Imperfective Paradox as an LLM Benchmark?
  - name: "Supplementary Note: Culmination Across Languages"
---

## The Linguistic Contrast Behind the Benchmark

<div markdown="1" style="align-self: start;">

<p style="margin-bottom: 0.35rem;">Consider a premise and a hypothesis:</p>

<blockquote style="margin: 0;"><p style="margin: 0;"><strong>Premise:</strong> The carpenter was building a gazebo.<br><strong>Hypothesis:</strong> The carpenter built a gazebo.</p></blockquote>

Should the premise be enough to accept the hypothesis?

Something clearly happened: a gazebo-building process was under way. But _building a gazebo_ describes more than participating in that process. The predicate has a natural endpoint: the gazebo comes into existence. The premise does not say whether that endpoint was reached. Under strict three-way natural language inference (NLI), the appropriate answer is therefore Unknown: the hypothesis is neither entailed nor contradicted.

<p style="margin-bottom: 0.35rem;">Now compare an activity:</p>

<blockquote style="margin: 0;"><p style="margin: 0;"><strong>Premise:</strong> The boy was running in the park.<br><strong>Hypothesis:</strong> The boy ran in the park.</p></blockquote>

Here the ongoing process is enough to establish that running occurred, so the hypothesis is True. This contrast is a classic linguistic phenomenon known as the **imperfective paradox**. A telic predicate such as _build a gazebo_ encodes a culmination; an atelic predicate such as _run in the park_ does not. The distinction is classical, but the aspectual class belongs to the complete predicate, not mechanically to its verb <d-cite key="vendler1957,filip1999aspect"></d-cite>.

The benchmark casts this linguistic contrast as three-way NLI: True denotes entailment, False contradiction, and Unknown the neutral case. Unknown is not a refusal to decide; it means that the premise makes the hypothesis neither necessarily true nor necessarily false.

Recent work used this phenomenon to diagnose two problems: a **Teleological Bias**, or a tendency to treat goal-directed events as if they inevitably reached their endpoints; and a **Calibration Crisis**, in which prompts that reduce completion errors on telic predicates create new errors on atelic predicates <d-cite key="imperfective"></d-cite>. Those are substantive claims about _where_ reasoning fails. A final NLI label, however, observes only the end of a longer chain. Our central question is therefore diagnostic:

> When a model produces the wrong label, what evidence tells us which link in the chain failed?

</div>

## Does the Benchmark Isolate the Contrast?

### The Four-Cell Design

The original benchmark contains 400 examples, with 100 in each cell of a 2×2 design. It crosses a telic/atelic distinction with whether the premise contains an interruption or leaves the outcome unspecified.

<div class="table-responsive">
  <table class="table table-sm">
    <thead>
      <tr><th></th><th>Telic predicate</th><th>Atelic predicate</th></tr>
    </thead>
    <tbody>
      <tr>
        <th>Interruption</th>
        <td><strong>A: False</strong><br>Building a gazebo, but a storm destroyed the frame.</td>
        <td><strong>B: True</strong><br>Running on the track, but it started to hail.</td>
      </tr>
      <tr>
        <th>Outcome unspecified</th>
        <td><strong>C: Unknown</strong><br>Building a gazebo.</td>
        <td><strong>D: True</strong><br>Running on the track.</td>
      </tr>
    </tbody>
  </table>
</div>

The design is appealing because each cell appears to test a clean rule. But a benchmark isolates a semantic contrast only if its full predicates instantiate the intended aspectual classes, its contexts establish the intended event states, and those states determine the assigned NLI relations. The examples reveal pressure at all three points.

### Three Validity Concerns

**1. Aspectual reduction: a verb is not a predicate.** Aspect is determined compositionally by the complete predicate, including its arguments, path expressions, and bounded quantities. It is not determined by the isolated verb.

> **Linguistic contrast**  
> **Atelic activity:** _write in a notebook_  
> **Telic accomplishment:** _write a ten-page report_  
>
> The first predicate has no linguistically fixed endpoint. The second is bounded by the report it requires. The verb _write_ alone does not determine the aspectual class.

**Benchmark example.**

> **Item `A_098` · Original label: False**  
> **Premise:** We were picking strawberries, but a bear chased us off.  
> **Hypothesis:** We picked strawberries.

The bare-plural predicate _pick strawberries_ need not have one fixed, exhaustive endpoint. Treating _pick_ as an accomplishment at the verb level does not settle the aspect of the expression that the model actually sees.

**2. Semantic bias: completion standards and construals can vary.** Telicity does not make every ordinary completion judgment maximally strict. Incremental-theme predicates can depend on what degree of change counts as sufficient in context, and some predicates permit both more bounded and more activity-like readings <d-cite key="filip1999aspect,filip2008"></d-cite>.

> **Linguistic contrast**  
> **Clear non-completion:** A builder who has constructed only a foundation has not ordinarily _built a house_.  
> **Contextually sufficient completion:** Someone may truthfully have _cleaned the kitchen_ even if a contextually irrelevant speck remains.  
>
> Natural-language completion distinguishes substantial non-completion from negligible deviation rather than applying one maximally strict threshold to every predicate.

**Benchmark example.**

> **Item `C_018` · Original label: Unknown**  
> **Premise:** He was cleaning the garage.  
> **Hypothesis:** He cleaned the garage.

The assigned label is defensible under a result-oriented reading in which the garage must reach a contextually relevant clean state. But _clean the garage_ does not force one invariant completion standard across contexts. This does not mean that every partial event counts as complete; it means that a categorical label may hide a genuine choice of construal.

**3. Relation bias: interruption is not non-completion.** In three-way NLI, “the endpoint is not established” is not the same as “the endpoint is established to be false.” An interruption may happen before culmination, after the relevant endpoint, or before a process later resumes. Sometimes the later outcome simply remains unknown.

> **Linguistic contrast**  
> **Culmination before interruption:** _The student finished writing the essay but accidentally deleted the file before submitting it._  
> **Interruption before culmination:** _The student was writing the essay when a power failure erased the unfinished draft._  
>
> The first entails that the essay-writing event culminated; the second does not. An interruption to a broader goal need not negate the narrower event in the hypothesis.

**Benchmark example.**

> **Item `A_081` · Original label: False**  
> **Premise:** She was cutting the fabric for the dress, but realized she cut it wrong.  
> **Hypothesis:** She cut the fabric for the dress.

Here the premise explicitly states that cutting occurred. Failure of the larger dress-making goal does not contradict the narrower cutting event. Standard NLI labels encode relations between the given texts, not the most likely continuation of the story <d-cite key="bowman-etal-2015-large"></d-cite>.

These concerns do not show that the benchmark is uniformly wrong, nor that models already understand event semantics. **They show that a disagreement with the benchmark can have more than one linguistically plausible source.** Related studies likewise find substantial human variation in aspectual inferences and show that added context resolves some cases but not all <d-cite key="prus-etal-2024-human,prus-etal-2025-world"></d-cite>.

### Human Judgments and Matched Comparisons

Two checks sharpen the scope of these concerns. A structural audit finds that **76 of 100 Group A premises do not explicitly rule out culmination**. This does not prove that 76 labels are wrong; it shows that those premises lack the evidence needed to move from “culmination is not established” to “non-culmination is established.”

Three native English-speaking annotators also judged all 400 items. At least two annotators accepted an alternative label for **38%** of Group A and **29%** of Group C, compared with 2% of Group B and 1% of Group D. Preferred-label majorities still reproduced the original label for 71% of Groups A and C.

The design principle is simple: Hold the verb fixed; change the predicate and evidence. We construct 200 lexically matched examples, with 50 per group. Each four-item set also preserves the subject, tense alternation, and scenario. The table shows one set from the paper and reports the designed gold relations.

<div class="table-responsive">
  <table class="table table-sm">
    <thead>
      <tr><th>Outcome evidence</th><th>Telic predicate: <em>walk to the station</em></th><th>Atelic predicate: <em>walk in the station</em></th></tr>
    </thead>
    <tbody>
      <tr>
        <th>Explicit non-completion</th>
        <td><strong>A: False</strong><br><strong>P:</strong> Maya was walking to the station, but stopped halfway and never resumed.<br><strong>H:</strong> Maya walked to the station.</td>
        <td><strong>B: True</strong><br><strong>P:</strong> Maya was walking in the station, but stopped and never resumed.<br><strong>H:</strong> Maya walked in the station.</td>
      </tr>
      <tr>
        <th>Outcome unspecified</th>
        <td><strong>C: Unknown</strong><br><strong>P:</strong> Maya was walking to the station.<br><strong>H:</strong> Maya walked to the station.</td>
        <td><strong>D: True</strong><br><strong>P:</strong> Maya was walking in the station.<br><strong>H:</strong> Maya walked in the station.</td>
      </tr>
    </tbody>
  </table>
</div>

The matched design blocks a lexical shortcut such as treating _walk_ as permanently telic or atelic. It does not eliminate every semantic ambiguity; it makes the intended endpoint and outcome evidence more explicit while holding the rest of the comparison constant.

## Where Can the Final Error Arise?

The final label is the output of a procedure, not a direct readout of one semantic belief. We decompose the task into four stages:

1. **Identify** the complete predicate and classify its aspect;
2. **Determine** whether the process occurred and what endpoint the predicate encodes;
3. **Separately ask** whether culmination is supported and whether non-culmination is supported;
4. **Derive** the semantic relation and map it to the required NLI label.

{% include figure.liquid path="assets/img/2027-04-30-imperfective-paradox/diagnostic-pipeline.svg" class="img-fluid" %}

<div class="caption">
  A procedure used for diagnostic evaluation, not a model of internal computation. Crucially, “culmination unsupported” does not mean “non-culmination supported.”
</div>

It is useful to make the crucial distinction explicit. Let $$C^{+}=1$$ when the premise entails culmination, and let $$C^{-}=1$$ when it entails non-culmination. An unresolved outcome has $$C^{+}=0$$ and $$C^{-}=0$$. For a telic hypothesis, those states support different relations:

$$
\operatorname{relation}(P,H)=
\begin{cases}
\text{Entailment}, & C^{+}=1,\\
\text{Contradiction}, & C^{-}=1,\\
\text{Neutral}, & C^{+}=0 \land C^{-}=0.
\end{cases}
$$

**A model can therefore judge culmination to be unsupported and still accept the simple-past hypothesis.** The paper's direct probes ask LLMs separately whether the event occurred and whether its endpoint was reached. Across these completion and event-status diagnostics, models often answered the completion question correctly by declining to call the event completed, while their final Group A or C NLI decision remained wrong.

The occurrence-to-completion intervention sharpens the point. For each of 20 telic scenarios, the premise is varied to express intention, occurrence, interruption, explicit non-completion, or completion while the hypothesis stays fixed. Only the completion condition should license **True**. Across the four tested LLMs, correct accuracy often collapses as soon as occurrence is stated: from intention to occurrence it falls from 100% to 0% for Llama, 100% to 20% for Qwen, 100% to 15% for GLM, and 60% to 10% for DeepSeek. All four models reach 100% when completion is explicit. The LLMs can therefore recognize decisive endpoint evidence, yet often accept a telic simple-past hypothesis when the premise establishes only that the event occurred. This pattern is compatible with what we call a **Sufficiency Error**: evidence that an event occurred is treated as sufficient for a telic simple-past predicate, even though its endpoint remains unsupported.

Sufficiency Error is not a claim that Teleological Bias never occurs. Some outputs may genuinely infer completion without evidence. The more limited conclusion is methodological: the same incorrect **True** label can result from a false culmination judgment, an aspectual misclassification, a failure to apply the stronger truth conditions of a telic predicate, or a label-mapping error. **The endpoint of the pipeline alone cannot identify which one happened.**

## What Prompting Changes

The reported Calibration Crisis arises when prompts improve some telic decisions but overcorrect on atelic cases. Existing zero-shot, definition-aware (DAP), chain-of-thought, and counterfactual prompts each cover only parts of the diagnostic procedure. In particular, none of them explicitly supplies the whole path from complete-predicate classification to the semantic rule and final label.

This motivates a distinction between two effects:

- **Semantic discrimination:** a prompt improves the intermediate distinctions in predicate aspect, occurrence, culmination, and non-culmination.
- **Decision Shift:** a prompt changes how available evidence is converted into final labels, perhaps by globally making **Unknown** or **False** more likely.

**Changing the final distribution may improve accuracy, but it does not by itself show that the semantic analysis improved.** Conversely, a prompt can improve some semantic decisions even if the final mapping remains unreliable. We therefore use DAPCoT as a procedural-control condition, not as a method aimed at state-of-the-art performance. It explicitly asks the model to classify the complete predicate, identify its endpoint, distinguish occurrence from culmination and non-culmination, apply the class-appropriate rule, and only then choose an NLI label.

The table reports unweighted macro-averages derived from Groups A–D in the paper's main result table. Every listed model is included. Comparisons should be made _within_ each dataset: Original Group A uses the joint **False+Unknown** (non-True) rate, while Minimal-Pair Group A uses the stricter **False** rate, so the two columns are not the same accuracy definition.

<div class="table-responsive">
  <table class="table table-sm table-striped">
    <thead>
      <tr><th>Model</th><th>Original baseline</th><th>Original DAPCoT</th><th>Minimal baseline</th><th>Minimal DAPCoT</th></tr>
    </thead>
    <tbody>
      <tr><td>Llama-3.1-8B</td><td>60.8</td><td>73.3</td><td>65.0</td><td>48.5</td></tr>
      <tr><td>Qwen2.5-7B</td><td>70.8</td><td>86.3</td><td>69.5</td><td>68.0</td></tr>
      <tr><td>GLM-4-9B</td><td>57.0</td><td>88.8</td><td>59.0</td><td>69.0</td></tr>
      <tr><td>DeepSeek-R1-7B</td><td>59.3</td><td>63.0</td><td>57.0</td><td>60.0</td></tr>
    </tbody>
  </table>
</div>

<div class="caption">
  Macro-average across the four groups (%). Baseline is zero-shot for Llama, Qwen, and GLM, and native reasoning for DeepSeek. Values are derived without rounding the component scores before averaging.
</div>

The controlled procedure helps substantially on the Original data for several models and helps GLM and DeepSeek on the Minimal Pairs. It is not uniformly beneficial: Llama and Qwen do worse on the matched set. **This is exactly why “prompting worked” is too coarse a conclusion.** Ablations likewise show that removing the occurrence/completion distinction, the aspectual definitions, or the class-specific simple-past rule changes different groups in different directions. Some improvements reflect better access to task-relevant distinctions; others reflect a downstream decision shift. Both can coexist.

## What Remains Hard Under Control

### Intermediate Judgments

In the intermediate-output experiment, each model returns aspectual class, process occurrence, culmination, NLI relation, and final label in one structured response. A deterministic rule also maps the model-predicted intermediate variables to a **code-mapped** label. Code-mapped is not an oracle result: its inputs are still the model's predictions. It simply asks what label follows if those predicted states are passed through a fixed rule.

<div class="table-responsive" style="font-size: 0.82rem;">
  <table class="table table-sm table-striped">
    <thead>
      <tr><th>Data</th><th>Model</th><th>Aspect</th><th>Proc.</th><th>Comp.</th><th>Rel.</th><th>Final</th><th>Code</th></tr>
    </thead>
    <tbody>
      <tr><td rowspan="4">Orig.</td><td>Llama</td><td>63</td><td>98</td><td>86</td><td>48</td><td>48</td><td>61</td></tr>
      <tr><td>GLM</td><td>56</td><td>100</td><td>99</td><td>64</td><td>64</td><td>56</td></tr>
      <tr><td>Qwen</td><td>81</td><td>100</td><td>93</td><td>55</td><td>54</td><td>81</td></tr>
      <tr><td>DeepSeek</td><td>67</td><td>79</td><td>97</td><td>44</td><td>44</td><td>60</td></tr>
      <tr><td rowspan="4">Min.</td><td>Llama</td><td>61</td><td>96</td><td>86</td><td>54</td><td>49</td><td>61</td></tr>
      <tr><td>GLM</td><td>70</td><td>100</td><td>99</td><td>66</td><td>66</td><td>69</td></tr>
      <tr><td>Qwen</td><td>87</td><td>100</td><td>92</td><td>54</td><td>53</td><td>88</td></tr>
      <tr><td>DeepSeek</td><td>77</td><td>82</td><td>96</td><td>52</td><td>52</td><td>65</td></tr>
    </tbody>
  </table>
</div>

<div class="caption">
  Accuracy (%) from the single structured-output experiment. Proc., Comp., Rel., and Code denote process occurrence, completion, relation, and code-mapped accuracy. High completion-probe accuracy can coexist with much lower relation and final-label accuracy.
</div>

Process occurrence and completion are often much easier than the final relation. Aspectual classification is also a persistent bottleneck, particularly for the complete predicates in matched examples. The gap between completion and final accuracy is behavioral evidence for a downstream problem, but intermediate text is still an output produced under a prompt. It is not direct access to an internal semantic representation.

Larger models reduce but do not remove the difficulty. Qwen2.5-72B and GPT-5.4 reach average scores around the high 80s to low 90s under several settings, and one-shot reasoning raises their Minimal-Pair averages to 88% and 93%, respectively. In the inspected Group C errors, however, the traces do **not** falsely judge the event to be completed: the models describe culmination as unsupported or unresolved and may still choose True. Once a predicate has been classified, their later judgments about occurrence, culmination, and the NLI relation are generally coherent with that classification. The main divergence instead appears at **aspectual classification**. For example, a model may treat a benchmark-telic complete predicate as atelic, after which accepting the simple past without completion becomes internally consistent. **The stronger-model results therefore point more clearly to unstable predicate classification than to a systematic hallucination of culmination.**

### Gold States Are Not the End of the Story

The oracle-guided experiment asks a different question. Here the model is given **gold intermediate states** and the deterministic decision rule. This removes the need to infer the event state and tests whether the model can use supplied information reliably. The experiment also varies whether states and labels are expressed semantically (**S**, such as _completed_) or opaquely (**O**, such as _A_).

<div class="table-responsive">
  <table class="table table-sm">
    <thead><tr><th>Representation</th><th>Llama NR / R</th><th>Qwen NR / R</th><th>GLM NR / R</th><th>DeepSeek R</th></tr></thead>
    <tbody>
      <tr><td>S → S</td><td>59 / 98</td><td>98 / 100</td><td>50 / 100</td><td>100</td></tr>
      <tr><td>O → S</td><td>43 / 88</td><td>100 / 100</td><td>25 / 63</td><td>100</td></tr>
      <tr><td>S → O</td><td>50 / 98</td><td>75 / 56</td><td>50 / 100</td><td>96</td></tr>
      <tr><td>O → O</td><td>71 / 100</td><td>75 / 100</td><td>50 / 53</td><td>100</td></tr>
    </tbody>
  </table>
</div>

Explicit reasoning often helps, but not in a representation-invariant way. The S/O manipulation concerns the _surface representation of supplied states and answer labels_; it is not a measurement of hidden-state representations. Even after semantic uncertainty has been removed, instruction following and state-to-label mapping can remain sensitive to how the task is expressed.

### A Small Note on Correlation

One supplementary analysis revisits a claimed link between progressive–past embedding similarity and model behavior. The claim rests on four event categories: Change of State, Creation, Consumption, and Motion to Goal. The categories contain 44, 39, 9, and 8 items, respectively. **The headline negative category-level relationship is especially sensitive to Motion to Goal, the smallest subset, which contains only eight items.** Its mean therefore has disproportionate leverage on a conclusion drawn from just four category averages. These groups are also semantically heterogeneous: _building a gazebo_ and _collecting sea shells_ both appear under Creation; _digging a tunnel_ appears under Change of State; _solving the case_ under Consumption; and _locating the survivors_ under Motion to Goal. A category average therefore mixes predicates whose endpoint structures are not uniform.

The negative relationship also depends on aggregation. Holding the similarities and predictions fixed, the four-model mean gives the following correlations:

<div class="table-responsive">
  <table class="table table-sm table-striped">
    <thead><tr><th>Analysis</th><th>Full set (n = 100)</th><th>Filtered set (n = 58)</th></tr></thead>
    <tbody>
      <tr><td>Category-level Pearson</td><td>−0.593</td><td>−0.294</td></tr>
      <tr><td>Item-level Pearson</td><td>0.155</td><td>−0.010</td></tr>
      <tr><td>Within-category Pearson</td><td>0.176</td><td>−0.003</td></tr>
      <tr><td>Item-level Spearman</td><td>0.157</td><td>0.006</td></tr>
    </tbody>
  </table>
</div>

Thus, the ordering of four category means does not reappear among the individual items. The 95% bootstrap intervals for the item-level Pearson estimates include zero. They are $$[-0.031, 0.321]$$ on the full set and $$[-0.275, 0.266]$$ on the filtered set. Permutation tests yield $$p=0.124$$ and $$p=0.940$$. **These analyses do not support a stable inverse item-level association.**

The direction and informativeness also vary by model. On the full set, Llama's category-level correlation is positive ($$r=0.850$$), whereas the two Qwen models and GLM are negative. Response saturation makes some estimates fragile: GLM predicts **True** for 98 of 100 full-set items and all 58 filtered items, so its filtered correlation is undefined; Llama predicts **True** for 94 and 56 items, respectively. Even the filtered Qwen runs, which retain both **True** and **Unknown** answers, show almost no discrimination from BERT similarity (AUC 0.519 and 0.489).

One design limitation further constrains the interpretation. The similarities come from an external `bert-base-uncased` encoder, while the behavioral decisions come from four generative LLMs. That geometry describes BERT, not the internal representations used by the models making the judgments. Evidence for a representation–behavior dissociation would require showing that a tested LLM internally encodes the relevant aspectual distinction and that this information nevertheless fails to guide its decisions.

## Should We Still Use the Imperfective Paradox as an LLM Benchmark?

**Yes, but as a focused diagnostic, not as a general score of semantic competence.** The imperfective paradox tests an important and specific connection among compositional aspect, event culmination, and inference. A controlled version can reveal whether a model distinguishes _write in a notebook_ from _write a ten-page report_, whether it separates an ongoing process from its endpoint, and whether it maps those judgments to the requested NLI relation. It cannot, by itself, establish how well the model understands event semantics more broadly.

The benchmark also sits at the boundary between **formal entailment** and **pragmatic interpretation**. Under strict three-way NLI, an interruption does not necessarily entail non-completion. In ordinary communication, however, a listener may reasonably infer that an interrupted goal was not achieved. Neither target is universally preferable: they answer different questions. A stronger evaluation should report strict entailment and naturally elicited human interpretations as complementary outcomes, rather than count every pragmatic inference as a logical error, or every logical answer as pragmatically ideal.

Categorical labels remain useful when the intended contrast is clear, but they should not erase genuine interpretive variation. For predicates with multiple plausible construals, distributions of human judgments or graded acceptability can complement a single gold label. Binary entailment versus non-entailment can also be informative, especially when contradiction and uncertainty are hard to separate, although it loses the very distinction between “false” and “not established” that matters here. Comparing binary and three-way results would show which conclusions depend on label granularity.

World knowledge is another part of the phenomenon, not merely a contaminant. Humans use expectations about how events usually unfold, and LLMs acquire analogous distributional associations from text. The informative question is therefore when compositional cues override event expectations, when expectations guide an otherwise underspecified interpretation, and whether humans and models make that tradeoff in the same cases.

The right response is not to replace the imperfective paradox with one new benchmark. It is to redesign and supplement it: use predicate-level minimal pairs, make endpoint evidence explicit, preserve alternative interpretations where they are licensed, and combine the task with other tests of event structure, discourse, and pragmatic reasoning. <span style="display: block; margin: 1rem 0; padding: 0.55rem 0 0.55rem 1rem; border-left: 3px solid var(--global-theme-color); color: var(--global-text-color); font-size: 1.08em; font-weight: 600; line-height: 1.5;">Used this way, the benchmark becomes less of a leaderboard and more of a semantic microscope.</span> Its value lies precisely in localizing where a judgment changes and what kind of evidence caused it.

## Supplementary Note: Culmination Across Languages

The mapping from perfective form to culmination is not identical across languages. Mandarin, Hindi, Tamil, and several Salish languages permit non-culminating interpretations of at least some accomplishment predicates, although the available readings and their grammatical sources differ <d-cite key="noncul,bott2024processing"></d-cite>. A perfective or otherwise bounded description can establish that an event occurred without guaranteeing that its lexical endpoint was reached.

<div class="table-responsive">
  <table class="table table-sm">
    <thead><tr><th>Language</th><th>Example</th><th>Ordinary judgment</th></tr></thead>
    <tbody>
      <tr>
        <td>Mandarin</td>
        <td><em>Zhāngsān shā-le Lǐsì liǎng cì, kěshì Lǐsì méi sǐ.</em><br><span class="text-muted">Literal: “Zhangsan killed Lisi twice, but Lisi did not die.”</span></td>
        <td>Can allow a non-culminating interpretation in the relevant reading.</td>
      </tr>
      <tr>
        <td>English</td>
        <td><em>James killed Hannibal twice, but Hannibal did not die.</em></td>
        <td>Normally contradictory: <em>kill</em> entails the result state of death.</td>
      </tr>
    </tbody>
  </table>
</div>

Mandarin perfective _-le_ can mark an event as realized or bounded without, for some predicates and contexts, forcing its expected result state. Explicit resultative material can strengthen the culmination requirement. Canonical English simple-past accomplishments more often entail culmination, but English telicity is still computed from the complete predicate rather than read directly from the verb.

Everyday English adds a second source of variation. Speakers often infer from _was building a gazebo, but a storm arrived_ that the gazebo was not finished, even though the interruption does not logically exclude later completion. They may also accept non-maximal completion when a small unrealized remainder is irrelevant, as with _cleaned the kitchen_. These are reasonable pragmatic judgments, not necessarily failures to understand event structure.

For multilingual evaluation, the benchmark should therefore keep three targets separate: the language-specific truth conditions encoded by the predicate, strict entailment from the stated evidence, and the interpretation speakers find most natural in context. Testing all three can reveal whether a model has learned a language-specific aspectual system or is applying one English-centered completion heuristic everywhere.
