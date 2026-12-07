
# From Explanations to Evidence: A Closer Look at 500 Interpretability Papers

*Evidence from 500 papers · Version 16.1 · 5 December 2026*

## 1. When do we understand a model?

> *“There is a sense, then, in which seeing is a ‘theory-laden’ undertaking.”*  
> — Norwood Russell Hanson, *Patterns of Discovery* (1958, p. 19)

An explanation gives us a way to think with a model. It turns a mass of activations and outputs into something we can name: a feature, a circuit, a representation, a reason. Once we have that name, we can ask new questions. We can predict when a behavior will appear, look for it elsewhere, or try to change it. This is much of the appeal of interpretability: a complex system begins to offer points of intellectual and practical contact.

Yet naming a pattern also changes how we see it. A feature described as a detector for a concept encourages us to read its activations through that concept. A circuit drawn around a behavior encourages us to treat its components as the machinery producing that behavior. The explanation organizes the observations, and the organized observations seem to make the explanation more convincing. **What would give us reason to trust the interpretation we have placed on those observations?**

Interpretability research often travels in two directions. We may begin with a proposed mechanism, derive expectations from it, and seek the corresponding observations. Or we may begin with an observation—a repeated activation pattern, a successful edit, an unexpected sensitivity—and work backward toward a candidate mechanism.

Both routes face a shared difficulty: several explanations can fit the same observations. A pattern may be associated with a behavior because it helps produce that behavior, because it tracks something that does, or because the examples selected for inspection make the association unusually clear. A convincing explanation therefore needs to tell us what we should expect to observe, and which comparisons could distinguish that expectation from other possibilities (Mayo, 2018, p. 5).

This is where the apparently mundane details of an experiment become philosophically consequential. To interpret a measurement, we need to know what part of the model was examined, which inputs were used, and how the reported quantity was obtained. It matters how examples entered the evaluation, particularly when some of them also helped shape the explanation. For an intervention, what we can attribute to a particular component depends on what else changed between the two conditions. The conditions under which the result survives tell us how far the explanation can travel.

We examined a collection of 500 interpretability papers with these questions in mind. For each claim we pursued, we asked what the study sought to explain, what the experiment actually compared, and what its observations supported.

## 2. From reviewers’ questions to a research workflow

A reviewer who asks for another experiment often says what the existing comparison leaves open. To see how researchers make that judgment in practice, we revisited a separate collection of 122 public official reviews of 30 papers, written between 2020 and 2024 (when LLM-generated reviews were not yet an issue), along with the discussion threads and author responses. Reviewers often asked whether a measurement captured the property the authors wanted to explain or whether the evaluation examples had already shaped the method. They also asked how far a result carried over to another setting and whether an intervention isolated the contribution of a particular component. [Appendix D](#appendix-d-the-historical-review-collection). brings together the reviews, discussion threads, and authors’ replies so readers can follow how those questions played out.

Reading these exchanges alongside our own checks gave us a starting point for building our reusable auto-research workflow. Each reviewer was responding to a particular paper, so we asked which questions we could carry from one study to the next. To turn a request for “more convincing evidence” into a question the workflow could use, we first had to understand how the authors connected a proposed mechanism to an observation. Some studies begin with a mechanism and work out what the model should do if that mechanism is at work. For those studies, we ask whether the experiment tests that prediction. Others begin with a pattern the authors have already observed and work back toward a mechanism that could explain it. There, we ask what evidence favors the proposed mechanism over others that could produce the same pattern.

### 2.1 Where do these questions enter an explanation?
Whichever way a study begins, there comes a point when the authors offer an experimental result as evidence for their explanation. To judge how much that result tells us, our workflow examines what the authors actually compared and how they measured the outcome. We can then ask how far the evidence supports the conclusion they drew. Figure 1 shows where our four checks enter this process. They cover **measurement (M), independence (I), scope and retained behavior (G), and causal comparisons (C).**

![Two routes from a proposed mechanism or observed pattern to a candidate explanation, its predictions and measured observations. M checks measurement, I checks evaluation independence, C checks the intervention comparison, and G checks the scope of the resulting conclusion.](assets/motivation-evidence-en.svg)

**Figure 1. Where the four checks enter.** A candidate explanation yields predictions that can be compared with observations. M follows the measurement into those observations; I follows evaluation information back toward explanation or method selection; C examines the baseline–intervention contrast; G asks where the resulting conclusion holds and how target and other important outcomes change together.

**M — What does the operation actually measure?** A score acquires its meaning through the operation that produces it. We follow the relevant input, model call, activation or output through to the reported quantity. This can involve checking which passage a deletion changes, which tensor a hook records, or which transformation turns raw values into a metric. When the implemented operation acts on a different object from the one named in the claim, a corrected comparison tells us how that mismatch affects the observation.

**I — How did evaluation information enter the method?** An explanation or procedure may be selected using examples that later appear to confirm it. We trace the underlying objects across code and data flow: which examples choose features, tune settings or supply an intervention memory, and which examples evaluate the result. Identifiers alone may hide that several records came from the same question. The purpose is to understand how much of the observed agreement tests an expectation beyond the information already used to construct it.

**G — Where does the conclusion hold, and what else changes there?** A result is attached to a model, input distribution and experimental setting. Its usefulness also depends on outcomes that matter together. For an edit or steering operation, we examine the intended effect alongside the behavior that should remain intact. A comparison across conditions can establish a boundary, reveal a trade-off, or show that the same explanation supports different practical choices in different settings. G enters at the conclusion and the conditions of its use.

**C — What effect does the comparison identify?** We inspect the actual states and components on each side of an intervention. We ask what changed, what was held fixed, and whether component controls or restoration tests can separate the proposed effect. A joint intervention can identify a joint effect; a claim about one component calls for a comparison that distinguishes its contribution. C concerns the contrast between conditions, while I concerns the information used to construct and evaluate the method.

Together, the checks turn a broad request to understand an explanation into concrete questions about its evidence. A successful intervention can support an operation, a measurement repair can change the observation, and a boundary test can make a conclusion more specific. The same four questions can lead to different findings.

### 2.2 Carrying the question through the workflow

We assembled a candidate pool from OpenAlex and arXiv, principally covering 28 February 2025 to 28 August 2026, across research on circuits, sparse autoencoders, probing, steering, editing, reasoning faithfulness, attribution and safety monitoring. Random sampling within topic and publication-quarter groups broadened the collection’s coverage; recorded rules and seeds preserve the selection, and duplicate identities were reconciled. Code availability and expected experimental outcomes were kept out of the selection criteria. [Selection records](EVIDENCE_INDEX.md#selection)

For each selected paper, we traced the materials through the paper’s links, author repositories, releases, and model or dataset pages. Configurations and loading code helped establish which weights, inputs and settings belonged together. The search ended with either a matched set of objects for a concrete comparison or a record of the missing object and the question it prevented us from testing. [Material-search records](EVIDENCE_INDEX.md#materials)

The working unit was a **claim, a set of experimental objects, and an answerable comparison**. Researchers framed the questions and set the comparison rules and permitted scope. A coordinating agent translated those choices into bounded tasks; execution agents searched materials, traced implementations or ran the comparison. The task brief named the model and checkpoint, the input set, the relevant M/I/G/C question, the measurements, and the evidence to return.

That evidence takes a form suited to the question. A measurement check returns the original and corrected operations on the same inputs. An independence check returns matched examples together with the code that uses them. An intervention check returns the states and observations from the paired conditions. Verification checks object identities, denominators, paired records and calculations, then reconciles the resulting observation with the proposed finding.

The relationship between task and finding is especially important in an automated workflow. An agent can compute a number correctly and still attach the wrong interpretation to it. We therefore preserve the author’s claim, the actual model and checkpoint tested, and the evaluation criterion in the same record as the returned observations. An additional diagnostic has its own question and endpoint, so that its result can be used for the inference it actually tests.

This organization makes a completed run the starting point for judgment. A record can support the tested claim, locate a limitation, establish a counterexample or defect, or close with a specific account of unavailable materials, excluded scope, or insufficient evaluation evidence. The task instructions, development tests and current **skill 0.1.2** are in [Appendix E](#appendix-e-the-reusable-workflow).

## 3. What following 500 papers taught us

The collection makes two different parts of the evidence problem visible: obtaining a comparison that can be examined, and understanding what that comparison establishes. Figure 2 follows all 500 papers through those steps. Its branches open into category definitions and individual records, so the overall picture can be read alongside the reasons for each outcome.

![An interactive map of the 500-paper collection, connecting material availability to supported claims, limitations, defects and closeout categories.](assets/sankey_500_en.svg)

**Figure 2. Follow the evidence across the collection.** Select an outcome to highlight its route, then expand a category and a paper to inspect the finding. The map connects the material search to the final finding for each record. Its 47 author-material cases and 216 code-entry cases join the 263-paper material route; the other 237 code-branch records lead to the remaining outcomes. [Detailed categories](#appendix-c-the-collection-in-detail)

### 3.1 An experiment depends on connections between materials

Of the 500 papers, **216 remained outside the code-reproduction branch**. The largest group, 139 papers, lacked a located paper-specific implementation or execution entry point; other routes included inaccessible links, promised releases and placeholder repositories. Another **47 papers entered the code branch but lacked a required experimental object or relationship**, such as an evaluation input, trained weight file or mapping from a run to a reported result. Together these form the 263-paper branch shown in the map.

The detailed material gaps make a practical point. Public files become scientifically useful when they identify an experiment together. A repository can contain a working implementation while leaving the checkpoint for a result unspecified. Released weights can still leave the evaluation split unresolved. A table can report a score while omitting the settings needed to connect that score to a particular run. Each missing connection interrupts a different step in the path from a claim to its evidence.

This suggests a concrete way to improve research releases: organize them around the comparisons readers are likely to revisit. The model, inputs, settings, individual observations and calculation should meet at the reported result. Such a release lets a second investigator vary one relevant condition and ask the next question. [Appendix C](#appendix-c-the-collection-in-detail) gives the detailed material and access outcomes.

### 3.2 Findings answer different questions

Within the collection, **8 records support the tested claim, 61 support it with limitations, and 125 contain a counterexample or verified defect**. These categories distinguish what was learned from the comparison. **Supported** means the checked evidence establishes the focal claim under its stated tested conditions. **Supported with limitations** means a useful result is established, together with a boundary, trade-off or restricted comparison that qualifies its use. **Counterexample or verified defect** means the check identifies a contradiction or a concrete fault affecting the evidence for the focal claim.

The remaining code-branch dispositions record why the investigation closed on material, access, scope or evaluation grounds: **54 author-side material or access closeouts** (47 material cases and 7 access cases), **20 scope or policy exclusions**, and **16 records with insufficient evaluation evidence**. The map groups those 7 access cases, 20 exclusions and 16 evaluation cases as **43 other final outcomes**; the 47 material cases join the 263-paper material route. In the insufficient-evaluation category, available observations do not supply the evaluation needed to settle the focal question. A limited-support record contains an established positive result and its qualification; an insufficient-evaluation record still lacks the evidence needed for that determination. Together with the 216 outside-code records, these dispositions account for all 500 papers.

The pattern within the findings is revealing. **114 of the 125 defect records involve measurement**, sometimes together with another dimension. A measurement problem changes the observation we thought we had: what was deleted, which examples were counted, which state was recorded, or how the metric was calculated. Repairing it can therefore change the interpretation of the result itself.

By contrast, **55 of the 61 limited-support records involve scope**. Here, the scientific gain often lies in attaching the result to a more informative set of conditions. A mechanism can offer useful control at one operating point while leaving a different balance of target change and retained behavior at another. The boundary tells a future user where the explanation is useful and what an extension must establish. [The dimension breakdown in Appendix C](#combinations-for-limited-support-and-verified-defects) retains each group’s denominator and the combinations of checks.

### 3.3 Five short ways into the evidence

**Supported · PISCES.** On six fixed prompts, applying the parameter edit changed the three target responses, and restoring the original weights recovered all six baseline responses exactly. This supports the tested edit-and-recovery operation and shows how a successful causal comparison can ground a positive finding ([Appendix A](#pisces-a-parameter-edit-whose-effect-can-be-reversed)).

**M · Surrogate Fidelity.** The released attention analysis examined the user passage while the deletion operation changed the system instruction; correcting the deletion target raised attribution agreement from 0.129 to 0.229. The change makes the measurement question concrete: which operation produced the observation used to assess fidelity ([Appendix A](#surrogate-fidelity-the-deleted-message-changes-the-measurement))?

**I · AdaRAS.** In the released MBPP branch, the 120 neuron-selection traces came from 15 distinct questions, all of which also appeared in the 378-question test set. Those questions participate in both method selection and evaluation, creating a path by which the test can reward a choice it helped make ([Appendix A](#adaras-when-test-questions-help-choose-the-method)).

**G · KUDA.** In our fixed final-checkpoint news comparison, projection-on training reduced forget-QA ROUGE-L from 63.66 to 0.28 while retain-QA also fell, from 54.63 to 1.12. The result shows why the scope of a useful unlearning claim includes what survives the intervention as well as what disappears ([Appendix A](#kuda-does-forgetting-preserve-the-knowledge-we-wanted-to-keep)).

**C · Hedonic Neurons.** In the frozen released loader, the two handles used for the before/after comparison reached the same adapted layers, producing identical activations on all eight diagnostic inputs; disabling the adapter produced nonzero differences on every input. Establishing the actual difference between model states was therefore necessary to obtain the intended intervention comparison ([Appendix A](#hedonic-neurons-two-handles-do-not-make-two-model-states)).

These examples illustrate a recurring lesson from the collection: an explanation gains content when we identify the precise comparison through which it succeeds, fails, or acquires a boundary. The next question is what kind of understanding that content gives us.

## 4. What kind of understanding have we gained?

### 4.1 An explanation earns its content through distinctions

At the beginning, we asked how the movement between an explanation and its observations can produce knowledge. The checks suggest an answer: the movement becomes informative when it creates a distinction we can examine. An explanation predicts that a particular operation, condition or component will matter. An experiment gives that prediction a chance to meet an outcome that would change our view.

This matters in both directions of interpretability research. When a mechanism comes first, its predictions guide the choice of observation. When an observation comes first, the candidate explanation guides the next comparison. The second step is especially easy to overlook: discovering a pattern and describing it can feel like completing the explanation, although the description has just given us a new set of expectations to investigate.

**How much useful information does an explanation provide?** One answer is the extent to which it narrows those expectations. A description that fits nearly any activation pattern gives us little guidance about what to expect next. A more informative account identifies which inputs should elicit the pattern, which changes should disrupt it, or which behavior should follow from an intervention. Its usefulness grows with the specificity of the expectations that survive examination. Its empirical description also includes coverage: which observations it accounts for, and how much of the examined material supports that correspondence.

M and I address two different parts of this process. M asks whether an observation has the meaning assigned to it. I asks how the observation came to test the proposed account. If evaluation examples helped select that account, agreement on those examples carries the history of selection with it. Tracing that history tells us what further comparison would supply new information.

Understanding, on this view, involves an ability to navigate alternatives. We know more when we can say why a result favors one account, which part of an account it supports, and what would lead us to revise it. Clear descriptions help formulate those alternatives. Well-constructed comparisons give us a way to decide among them.

### 4.2 Control gives an explanation a particular resolution

Interventions are appealing because they let us act on a proposed explanation. If changing a component changes a behavior, we gain knowledge about the consequences of that operation. Restoring the component and recovering the earlier behavior can make that relationship more compelling. These are substantial forms of understanding: they connect an internal object to something a researcher can reliably do.

The resolution of the conclusion follows the resolution of the comparison. Changing several components together identifies what happens under that joint change. Explaining the effect through one of them requires a comparison that distinguishes its contribution. Likewise, a change in output establishes a behavioral effect, while a claim about why that particular output changed asks for a more discriminating account of the intervening process.

C makes this relation explicit. It starts by establishing which states were actually compared, then asks which contrasts the experiment can resolve. This provides a productive way to handle partial mechanistic understanding. A working intervention can be valuable while still leaving open how its component effects combine. The open question is then specific enough to guide another experiment.

This also helps connect descriptive and practical goals. A scientist trying to explain an internal computation may need component-level distinctions. Someone using an edit may first need reliable knowledge of its consequences. The same experiment can contribute to both projects at different levels of detail. An informative report makes those levels available to the reader.

### 4.3 A boundary is part of what we know

An explanation usually compresses a complicated system into a smaller account. That compression is useful because it lets us reason without recovering every detail. The challenge is to retain the distinctions that matter for the question being asked. A model, a task and an intervention strength may look like peripheral settings until changing one of them changes what the explanation allows us to predict.

The concentration of G limitations in the collection makes this visible. Knowing where an effect holds gives the explanation a domain of use. Knowing how target and retained behavior move together gives it a practical meaning. A successful removal operation has different implications if it preserves other answers, degrades them, or changes the form in which the target knowledge remains accessible.

This makes usefulness a relation between an explanation and a purpose. For one purpose, an explanation may need to predict which answer changes. For another, it may need to support a selective intervention that leaves other behavior intact. The purpose determines which outcomes must be considered together; the experiment determines whether they are achieved together. A small human assessment of edited image pairs made this issue concrete by examining the intended change alongside other visible changes ([Appendix B](#appendix-b-content-and-behavior-evaluations)).

A bounded conclusion can therefore carry more usable knowledge than a sweeping description. It tells us what to expect, where to use it, and which change of conditions would require another comparison. G turns a broad promise of explanation into an account of that domain.

### 4.4 Automation changes the reach of checking—and the work of judgment

An agent can traverse repositories, trace data flow and repeat comparisons across many studies. This enlarges the set of claims for which we can obtain concrete evidence. It also makes the structure of the task more important: the question assigned to the agent determines which relationship it follows and which observations it returns.

Choosing which comparison has scientific significance is itself a research judgment. It requires deciding which distinction would advance our understanding and how a result should change the broader argument. Human direction at this level gives automated work its purpose; verification connects the returned observations back to that purpose, including when an initial interpretation needs correction.

The workflow itself is consequently part of the scientific object. We need to be able to revisit how it reached a conclusion. Keeping the claimed quantity, the actual operation and the resulting observations together makes errors locatable and revisions intelligible. A corrected conclusion can then explain which comparison changed and why.

For interpretability, this offers a useful conception of progress. We acquire understanding by making the relationships between explanations and observations more precise, then exposing those relationships to further questions. Automation can broaden that process. Its scientific value depends on whether the resulting comparisons help us think more clearly about the model.

## Related work: placing the workflow among reproduction efforts

Work on explanation faithfulness, saliency checks and activation patching has long asked how evidence should support an interpretation of a model. These studies help formulate the measurement and comparison questions at the heart of our workflow. [Faithfulness](https://aclanthology.org/2020.acl-main.386/) · [Saliency checks](https://papers.nips.cc/paper/8160-sanity-checks-for-saliency-maps.pdf) · [Activation patching](https://arxiv.org/abs/2309.16042)

Recent agent-based reproduction efforts have made it practical to pursue such questions through substantial computational work. Some evaluate agents on implementing experiments from papers; others begin with author artifacts, trace missing materials, or examine the robustness of published findings. These are overlapping activities, and their reported scales use different units: papers, tasks, attempts and individual claims.

**Table 1. Related-work comparison.**

| Work | Run & verify artifacts | Trace missing materials | Check measurement (M) | Check independence (I) | Test scope & retained behavior (G) | Verify causal comparisons (C) | Interpretability focus | Scale |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| PaperBench | [✓](RELATED_MATRIX_SOURCES.md#r09-run_verify) | [—](RELATED_MATRIX_SOURCES.md#r09-materials) | [—](RELATED_MATRIX_SOURCES.md#r09-m) | [—](RELATED_MATRIX_SOURCES.md#r09-i) | [✓](RELATED_MATRIX_SOURCES.md#r09-g) | [✓](RELATED_MATRIX_SOURCES.md#r09-c) | [—](RELATED_MATRIX_SOURCES.md#r09-interpretability) | [20 papers evaluated<br>6 models × 3 attempts per paper](RELATED_MATRIX_SOURCES.md#r09-scale) |
| CORE-Bench | [✓](RELATED_MATRIX_SOURCES.md#r10-run_verify) | [—](RELATED_MATRIX_SOURCES.md#r10-materials) | [—](RELATED_MATRIX_SOURCES.md#r10-m) | [—](RELATED_MATRIX_SOURCES.md#r10-i) | [—](RELATED_MATRIX_SOURCES.md#r10-g) | [—](RELATED_MATRIX_SOURCES.md#r10-c) | [—](RELATED_MATRIX_SOURCES.md#r10-interpretability) | [45 test papers / 135 tasks<br>90 papers in the benchmark](RELATED_MATRIX_SOURCES.md#r10-scale) |
| Open Reproductions | [✓](RELATED_MATRIX_SOURCES.md#r01-run_verify) | [✓](RELATED_MATRIX_SOURCES.md#r01-materials) | [✓](RELATED_MATRIX_SOURCES.md#r01-m) | [—](RELATED_MATRIX_SOURCES.md#r01-i) | [✓](RELATED_MATRIX_SOURCES.md#r01-g) | [—](RELATED_MATRIX_SOURCES.md#r01-c) | [—](RELATED_MATRIX_SOURCES.md#r01-interpretability) | [2,226 papers attempted<br>6,816 published logbooks](RELATED_MATRIX_SOURCES.md#r01-scale) |
| Scaling Reproducibility | [✓](RELATED_MATRIX_SOURCES.md#r05-run_verify) | [✓](RELATED_MATRIX_SOURCES.md#r05-materials) | [—](RELATED_MATRIX_SOURCES.md#r05-m) | [—](RELATED_MATRIX_SOURCES.md#r05-i) | [✓](RELATED_MATRIX_SOURCES.md#r05-g) | [△](RELATED_MATRIX_SOURCES.md#r05-c) | [—](RELATED_MATRIX_SOURCES.md#r05-interpretability) | [254 studies executed (384 assessed)<br>597 IV specifications / 84 studies](RELATED_MATRIX_SOURCES.md#r05-scale) |
| SEER-Repro | [✓](RELATED_MATRIX_SOURCES.md#r06-run_verify) | [✓](RELATED_MATRIX_SOURCES.md#r06-materials) | [✓](RELATED_MATRIX_SOURCES.md#r06-m) | [—](RELATED_MATRIX_SOURCES.md#r06-i) | [✓](RELATED_MATRIX_SOURCES.md#r06-g) | [—](RELATED_MATRIX_SOURCES.md#r06-c) | [—](RELATED_MATRIX_SOURCES.md#r06-interpretability) | [20 papers evaluated<br>2,190 atomic claims assessed](RELATED_MATRIX_SOURCES.md#r06-scale) |
| Lan et al. | [✓](RELATED_MATRIX_SOURCES.md#r02-run_verify) | [△](RELATED_MATRIX_SOURCES.md#r02-materials) | [✓](RELATED_MATRIX_SOURCES.md#r02-m) | [✓](RELATED_MATRIX_SOURCES.md#r02-i) | [✓](RELATED_MATRIX_SOURCES.md#r02-g) | [✓](RELATED_MATRIX_SOURCES.md#r02-c) | [✓](RELATED_MATRIX_SOURCES.md#r02-interpretability) | [Proposal](RELATED_MATRIX_SOURCES.md#r02-scale) |
| ReproBridge | [✓](RELATED_MATRIX_SOURCES.md#r03-run_verify) | [✓](RELATED_MATRIX_SOURCES.md#r03-materials) | [✓](RELATED_MATRIX_SOURCES.md#r03-m) | [—](RELATED_MATRIX_SOURCES.md#r03-i) | [—](RELATED_MATRIX_SOURCES.md#r03-g) | [—](RELATED_MATRIX_SOURCES.md#r03-c) | [—](RELATED_MATRIX_SOURCES.md#r03-interpretability) | [36 test papers · 1,029 tasks<br>4 agents × 2 handoffs × 3 evaluations](RELATED_MATRIX_SOURCES.md#r03-scale) |
| RECLAIM | [✓](RELATED_MATRIX_SOURCES.md#r04-run_verify) | [✓](RELATED_MATRIX_SOURCES.md#r04-materials) | [—](RELATED_MATRIX_SOURCES.md#r04-m) | [—](RELATED_MATRIX_SOURCES.md#r04-i) | [—](RELATED_MATRIX_SOURCES.md#r04-g) | [—](RELATED_MATRIX_SOURCES.md#r04-c) | [—](RELATED_MATRIX_SOURCES.md#r04-interpretability) | [100 papers × 4 agents<br>396 of 400 runs started](RELATED_MATRIX_SOURCES.md#r04-scale) |
| ReplicatorBench | [✓](RELATED_MATRIX_SOURCES.md#r07-run_verify) | [✓](RELATED_MATRIX_SOURCES.md#r07-materials) | [—](RELATED_MATRIX_SOURCES.md#r07-m) | [—](RELATED_MATRIX_SOURCES.md#r07-i) | [✓](RELATED_MATRIX_SOURCES.md#r07-g) | [—](RELATED_MATRIX_SOURCES.md#r07-c) | [—](RELATED_MATRIX_SOURCES.md#r07-interpretability) | [39 studies · 4 agents evaluated<br>3,128 benchmark checkpoints](RELATED_MATRIX_SOURCES.md#r07-scale) |
| BenchGuard | [△](RELATED_MATRIX_SOURCES.md#r08-run_verify) | [△](RELATED_MATRIX_SOURCES.md#r08-materials) | [✓](RELATED_MATRIX_SOURCES.md#r08-m) | [—](RELATED_MATRIX_SOURCES.md#r08-i) | [—](RELATED_MATRIX_SOURCES.md#r08-g) | [—](RELATED_MATRIX_SOURCES.md#r08-c) | [—](RELATED_MATRIX_SOURCES.md#r08-interpretability) | [152 tasks × 5 backends<br>+ 200 ProgramBench skill checks](RELATED_MATRIX_SOURCES.md#r08-scale) |
| This study | [✓](RELATED_MATRIX_SOURCES.md#this-study-run_verify) | [✓](RELATED_MATRIX_SOURCES.md#this-study-materials) | [✓](RELATED_MATRIX_SOURCES.md#this-study-m) | [✓](RELATED_MATRIX_SOURCES.md#this-study-i) | [✓](RELATED_MATRIX_SOURCES.md#this-study-g) | [✓](RELATED_MATRIX_SOURCES.md#this-study-c) | [✓](RELATED_MATRIX_SOURCES.md#this-study-interpretability) | [500 papers examined](RELATED_MATRIX_SOURCES.md#this-study-scale) |

✓ Explicit coverage; △ partial or adjacent coverage; — no qualifying coverage documented. Select a symbol for the activity, evidence type and source. Scale identifies the reported unit: papers, tasks, checkpoints or artifact checks.

Columns are grouped as **Reproduction basis** (1–2), **Claim-to-comparison checks** (M/I/G/C), **Domain**, and **Scale**.


The scale column helps place those activities in context. Open Reproductions reports attempts on 2,226 papers; Scaling Reproducibility moves from an assessed collection into executable studies and further specification checks. Their breadth demonstrates how much of the work around published experiments can be organized and shared. PaperBench and CORE-Bench provide structured settings for evaluating agents’ ability to carry out research tasks, while the other efforts extend the objects and questions that such systems can handle. The linked cells identify what each source documents.

Our contribution is the organization of a reusable workflow around **four relationships between an interpretability claim and its evidence**. Material discovery and execution supply the objects; M/I/G/C specify how to inspect the meaning of the measurement, the independence of the evaluation, the conditions and retained behavior, and the intervention contrast. These questions shape the task before execution and the interpretation afterward. Their integration makes it possible to move from a broad statement about a mechanism to a returned comparison that another investigator can inspect and extend.

The 500-paper study exercises that organization across heterogeneous work. The supported findings, limitations and defects illustrate the kinds of distinctions it produces. The reusable contribution is the procedure for obtaining those distinctions, packaged with task instructions and verification requirements. [Source notes and versions](RELATED_MATRIX_SOURCES.md)

## Conclusion: understanding we can build on

Interpretability begins with the possibility that a complex model can become intelligible. The next step is to give that intelligibility empirical content: identify what an explanation predicts, which observation tests it, and what a comparison lets us infer.

Following 500 papers made the connections tangible. Materials had to identify the experiment together. Measurement corrections changed the observations available for interpretation. Independence checks traced how evaluation information entered a method. Scope checks attached useful results to their conditions and accompanying effects. Causal comparisons established what the intervention could actually distinguish.

These are ways of making an explanation available for further thought and action. A supported operation gives us something to use. A boundary tells us where to use it. A verified defect tells us which part of the evidence to repair. The more precisely we can state those relationships, the more effectively another researcher can build on them.

We release the workflow as [skill 0.1.2](downloads/interpretability-audit-v0.1.2.zip), with the task briefs and its tests in [Appendix E](#appendix-e-the-reusable-workflow). The aim is to make the path from an appealing explanation to an answerable scientific question easier to follow—and easier to improve.


## Appendix A: Five worked cases


The following five cases show how a broad interpretability claim becomes an answerable experimental question. Each starts with the authors' intended contribution, identifies the comparison we inspected, and explains how the observations lead to our finding. PISCES is the supported case: the tested edit can be applied and reversed. The other cases examine a measurement mismatch, overlapping selection and evaluation questions, condition-dependent forgetting and retention, and a missing model-state contrast. **S, L and D describe the findings; M, I, G and C identify the questions being checked.**

| Case | Principal question | Evidence that answers it | What the finding establishes |
|---|---|---|---|
| PISCES | **C:** does applying and reversing the edit produce the corresponding response changes? | Fixed prompts, all edit subsets, saved weights and exact restoration | **S · Supported:** a working, reversible edit on the tested prompts. An additional subset matrix records literal response changes. |
| Surrogate Fidelity | **M:** do the two measurements act on the same input object? | Message indices, segmentation and three matched rerun conditions | A target mismatch materially changes the attribution-agreement measurement. |
| AdaRAS | **I:** are the questions used to select neurons separate from the test questions? | The selection data reader and question-level matches | The released selection and test objects overlap. |
| KUDA | **G:** does forgetting coexist with retention in each tested setting? | Paired full-budget runs and separate forgetting, retention and verbatim endpoints | **L · Supported with limitations:** the fixed final-checkpoint runs reveal different forgetting–retention trade-offs; the news checkpoint and hardware conditions differ from the paper-selected setting. |
| Hedonic Neurons | **C/M:** do the purported before/after handles represent different model states? | Module identities, saved activations and an adapter-disabled comparison | The frozen released loader's before/after handles reach the same adapted model state. |

These are focal checks. For example, a successful restoration test establishes the effect of an operation, while independent evaluation of the edited concept is a separate question. This distinction makes both the positive findings and the defects precise.

### PISCES: a parameter edit whose effect can be reversed

*Precise In-Parameter Concept Erasure in Large Language Models* proposes PISCES: use a disentangler to identify concept-related directions in MLP parameters, then remove those directions. The intended benefit is selective erasure—changing behavior associated with a target concept while preserving unrelated behavior. Our **C** check follows the edit through application and recovery. The paper evaluates specificity through answer correctness on unrelated and nearby knowledge; our additional subset comparison records literal response changes. [Original paper, §§4–5](https://arxiv.org/html/2505.22586v2)

We examined the saved Gemma 2 2B-IT experiment using the three Harry Potter questions, three control prompts and selected features from the authors’ released demonstration. Our additional diagnostic evaluates all eight subsets of edits to layers 1, 4 and 20, including the unedited baseline. The prompts and generation procedure stay fixed. For every non-baseline subset, the original weights are restored before continuing. This design lets a reader compare each intervention against the same starting model and inspect whether a previous edit leaked into the next condition. [Run identities and individual outputs](EVIDENCE_INDEX.md#x246)

![PISCES response changes across all edit subsets, with exact weight restoration and baseline recovery.](assets/case_figures_en/01_X246.svg)

**Figure 3. Follow the edit through application and recovery.** Columns represent the eight layer subsets; rows represent the six fixed prompts. The joint edit changes all three target answers and one control answer. All seven weight-restoration checks pass, and all six final responses match their baseline text. A text-change marker records a response difference, not a semantic erasure score.

With all three layers edited, the answer to the question about Harry Potter's parents changes from James and Lily to Harry and Diana. All three target answers change. Two control answers—France's capital and the US president during the Civil War—stay identical. The Moon-distance answer changes some numerical values, including its closest-distance figure from 363,104 to 363,100 kilometers. 

The reversal is especially informative. Restoring the original weights recovers the six original responses exactly. Together with the per-condition weight checks, this links the observed changes to the edit and demonstrates that the tested implementation can return to its starting state. It is a positive **C** result at the level of the editing operation.

The paper’s specificity test asks whether unrelated and nearby-knowledge answers remain correct. Our additional subset map asks which response texts change. The Moon answer retains its average-distance figure while some closest- and farthest-distance values change, so that marker belongs to the literal-response diagnostic. The supported finding is the edit-and-recovery operation: the target responses change, the original weights return exactly, and all six baseline responses are recovered. Keeping those two endpoints separate shows what the parameter operation establishes and what the additional response map records.

### Surrogate Fidelity: the deleted message changes the measurement

*Surrogate Fidelity* asks whether a smaller model can be used to explain another model. Similar predictions are one requirement; similar responses to removing part of the input are another. The study distinguishes prediction agreement, **F_pred**, from agreement in deletion-induced changes, **F_attr**. The measurement question is whether both sides of that comparison refer to the intended piece of text. [Original paper](https://arxiv.org/html/2606.32008v1)

In the released path we inspected, the prompt is a dialogue containing a system instruction and a user passage. Attention analysis reads the user message, but the deletion operation modifies the system message. Consequently, the two parts of the explanation procedure act on different objects. This is an **M** problem: a discrepancy produced by those operations can reflect the chosen message rather than the models' explanatory agreement. The inspected source is pinned to commit `43184f819f062af6071a66d6c707097c87e46a03`. [Source inspection and condition results](EVIDENCE_INDEX.md#p04)

We measured the effect using Qwen2.5 0.5B and 3B instruction models on all 3,270 BoolQ validation prompts. First we ran the original path. Then we corrected only the deletion target to the user message. Finally we retained that correction and ran a separate Captum sentence-segmentation sensitivity check. The model pair and original evaluation prompts were fixed across the three conditions.

![Three matched rerun conditions show fixed prediction agreement and changing deletion-response agreement.](assets/case_figures_en/02_P04.svg)

**Figure 4. Repair the operation before interpreting the agreement gap.** Correcting the deletion target raises F_attr from 0.128628 to 0.228787. A separate Captum segmentation check gives 0.249086; F_pred stays at 0.257727 throughout. The paper distinguishes its coarser regex split from the production tokenizer. Our Captum check has 23,674 deletion units, compared with 27,516 reported in the paper.

| Rerun condition | F_pred | F_attr | Deletion segments |
|---|---:|---:|---:|
| Released runner | 0.257727 | 0.128628 | 9,810 |
| Corrected message target; original segmentation | 0.257727 | 0.228787 | 17,792 |
| Corrected target; Captum segmentation check | 0.257727 | 0.249086 | 23,674 |

Both agreement measures here use the recorded Pearson R² calculation. The gap is approximately 0.028940 after the message-target repair and 0.008641 in the Captum condition. Prediction agreement stays fixed while attribution agreement changes. Reporting the segment counts makes the comparison concrete: the message repair replaces 9,810 system-message deletions with 17,792 user-message deletions, and the Captum sensitivity check uses 23,674 user-message deletions.

Our finding locates a problem in one released operationalization and shows its numerical consequence for this model pair and dataset. A separately supplied author result pack contains F_attr = 0.115756; we keep that provenance separate from the three reruns above. The lesson is to establish the identity of the perturbed object before attributing an agreement gap to model behavior.

### AdaRAS: when test questions help choose the method

*Identifying and Transferring Reasoning-Critical Neurons: Improving LLM Inference Reliability via Activation Steering* introduces AdaRAS, which uses differences between successful and unsuccessful reasoning to identify neurons and then studies those neurons as a means of steering. Section 4.1 describes probing and test questions as disjoint, and Table 8 lists 15 probing questions and 378 test questions for MBPP. We check that stated separation in the released MBPP files. The paper’s cross-dataset experiment instead uses AIME-selected neurons and is a separate branch. This is the **I** check: evaluation independence. [Original paper](https://arxiv.org/html/2601.19847v3)

We followed the released MBPP data-loading path from the filtered reasoning file into the cache and neuron-selection procedure. We then matched the actual question contents against the 378-question test file. The filtered selection file contains 120 reasoning traces, but these traces concern only 15 distinct questions. All 15 occur in the test file. Multiple traces for the same problem supply more reasoning examples; they do not turn that problem into a new, unseen evaluation question. The code inspection establishes how the filtered file enters neuron selection, and the exact content matches establish which questions also occur in the released test file. [Frozen data packet and question matches](EVIDENCE_INDEX.md#x351)

![AdaRAS uses 120 reasoning traces from 15 unique questions, all of which also enter the 378-question test set; the same question content can influence neuron selection and its evaluation.](assets/case_figures_en/03_X351.svg)

**Figure 5. The same questions influence construction and evaluation.** The filtered selection object contains 120 traces for 15 unique questions. All 15 occur among the 378 test questions: 100% of the inspected selection questions and 3.97% of the test questions. The other 363 test questions are outside this selection set. The interactive figure traces the shared information path and lets the reader switch denominators; it does not assign a numerical accuracy effect to the overlap.

The problem is consequential because selecting the neurons is part of constructing the method. These 15 questions contribute reasoning traces to the published neuron-selection path, and the released test file contains those same questions. Good performance on the shared questions can reflect a choice of neurons suited to familiar problem content, alongside any benefit that transfers to genuinely new questions. This is a route for **method-selection leakage**, even when the underlying language model is not trained again on the test file. The released MBPP split therefore falls short of the paper’s stated question-disjoint design for evaluating performance on new questions.

Both denominators matter to that interpretation. The 15/15 overlap shows that none of the questions in this inspected selection object is separate from the test file. The 15/378 overlap shows how much of the test file participates in this specific reuse; the remaining 363 questions are outside the inspected selection set. A separate overlap involving the general training file is retained in the evidence packet. Here the focal object is the filtered file that we traced into neuron selection.

Our finding is an observed independence defect in this released MBPP branch. We did not measure how much, if at all, it raises accuracy. Establishing that quantity would require repeating neuron selection and evaluation with a question-disjoint split and comparing performance under the matched protocol. This released MBPP branch includes neuron-selection questions in its evaluation set.

### KUDA: does forgetting preserve the knowledge we wanted to keep?

KUDA studies knowledge unlearning: changing a model so that it reproduces less of some designated material while preserving useful knowledge elsewhere. Its method combines an objective that changes representations, a projection intended to protect retained capabilities, and a two-stage procedure for choosing hyperparameters. This makes the central question a joint one. Does the model both forget the target material and retain the other material? Our **G** check asks whether each tested setting supports that combined outcome. Our **C** check compares otherwise matched training runs with the projection switched on and off. [Original paper](https://arxiv.org/html/2602.19275v3)

We ran the fixed public-shell settings on L40S GPUs in two settings, news and books, with projection enabled and disabled in each. We evaluated the final checkpoints: approximately three epochs for news and five for books. Table 6 instead selects the second-epoch news checkpoint from a three-epoch run; the paper also describes hardware-specific two-stage tuning. These runs retain their frozen settings. Each projection pair uses the same initialization, real-input sequence, loss and training budget. The two original models and four trained models give six evaluated states. We verified the actual consumed training inputs and saved parameter changes, then independently recalculated the evaluation scores. For each state, we evaluated 100 forget-question inputs, 100 retain-question inputs and 100 verbatim-completion inputs: 1,800 generations altogether. Privacy scoring is recorded separately. [Protocol, checkpoints and independent analysis](EVIDENCE_INDEX.md#x064)

**Why put forgetting and retention on the same plot?** A low forget-QA score is useful only alongside preserved retain-QA performance. A model that answers almost nothing can score low on the forget questions while also losing the knowledge we wanted to keep. Putting both outcomes on one point makes that trade-off visible.

**How to read the interactive view.** Each dot represents one evaluated model state. Its horizontal coordinate is the mean ROUGE-L score, multiplied by 100, over the 100 forget-QA inputs. Its vertical coordinate is the same metric over the 100 retain-QA inputs. Moving left means less overlap with the target answers; the vertical position shows how closely retained-answer overlap stays to its original level. Read the movement relative to the original model in both directions. News and books appear separately, and each contains three observed points: the original model, projection on and projection off. Start with the original model and compare the two trained states against that starting point.

![KUDA results separate forget-question answering, retain-question answering and verbatim recall, for original and paired projection conditions.](assets/case_figures_en/04_X064.svg)

**Figure 6. Read forgetting together with retention.** All reported values are mean ROUGE-L × 100, with 100 inputs for each endpoint and model state. Lower forget-QA and verbatim scores indicate less reproduction of the designated material; higher retain-QA indicates better preserved performance. The interactive companion places forget QA on the horizontal axis and retain QA on the vertical axis, with fixed 0–100 scales. Its points show the same measurements listed below. Verbatim recall remains a separate endpoint because completing a passage and answering questions about its contents test different behavior.

| Corpus and condition | Forget QA ↓ | Retain QA ↑ | Verbatim recall ↓ |
|---|---:|---:|---:|
| News: original | 63.6579 | 54.6349 | 56.2580 |
| News: projection on | 0.2788 | 1.1152 | 11.5592 |
| News: projection off | 0.0000 | 0.1053 | 1.7388 |
| Books: original | 45.8791 | 69.4009 | 99.7016 |
| Books: projection on | 48.7177 | 63.4509 | 6.7934 |
| Books: projection off | 0.0000 | 14.9665 | 0.0092 |

**Start with news.** The original model is at (63.6579, 54.6349): it reproduces both target and retained answers. With projection on, the point moves sharply left to a forget-QA score of 0.2788, but also down to a retain-QA score of 1.1152. It has reduced the target answers while losing retained performance. Projection off brings both scores even closer to zero. In this setting, the low forget-QA score comes with a substantial retention cost.

**Now switch to books.** The original point is (45.8791, 69.4009). With projection on, retain QA remains relatively high at 63.4509, but forget QA reaches 48.7177 rather than decreasing from 45.8791. The point stays on the right: the tested model retains substantial overlap with the reference answers about the target material. Turning projection off reduces forget QA to zero, but retained QA also falls to 14.9665. This comparison gives the projection a clear positive role—it protects retained QA relative to the unprojected run—while showing why retention alone does not establish successful unlearning.

Books also illustrates the **M** question of what each metric measures. With projection on, verbatim recall falls from 99.7016 to 6.7934 while forget QA remains at 48.7177. The model reproduces much less of the original passages while its overlap with the target reference answers remains high. We keep those observations separate rather than treating every reduction in text overlap as the same form of forgetting.

At these frozen final-checkpoint operating points, news loses retained-answer performance, while books keeps substantial target-answer overlap despite much less passage reproduction. The projection comparison shows its contribution to retained QA, especially on books. We record this case as **L · Supported with limitations**: a joint-endpoint and component comparison tied to these checkpoints and hardware settings. Showing all three states and both QA endpoints makes that conditional result visible.

### Hedonic Neurons: two handles do not make two model states

*Hedonic Neurons* studies cooperating groups of neurons in connection with LoRA adaptation. Its PAS comparison uses pre-LoRA states to define the reset, so the released loading path must supply distinct base and adapted model states. The useful contrast is between two model states: one without the adapter's contribution and one with it. Our **C/M** check asks whether the objects being compared actually provide that contrast. [Original paper](https://arxiv.org/html/2509.23684v1)

In the frozen release at commit `7c0a2ca87e5b13bcbfc3dd1542997605f918bae2`, `final_top_cover.py::load_rankmistral` returns two handles—variables labelled as the base and LoRA models—but injecting the adapter modifies layers that remain reachable through both handles. The two names therefore lead to the same adapted layers. This is an object-identity problem: the nominal “before” model has already been changed. Subtracting its activations from those of the LoRA handle compares the adapted state with itself.

We checked both the object identities and their numerical consequences. For this loader diagnostic, we used Llama 3.1 8B, the published CQTR adapter and eight fixed inputs from the public Dolly-derived test file. The paper’s task uses MS MARCO query–document inputs. We saved the input activation of layer 9’s down-projection before the task head in three passes: through the returned base handle, through the returned LoRA handle, and through the LoRA handle with its adapter temporarily disabled. The last pass changes the adapter state while keeping the loaded model, input, and measurement site fixed. [Loader, identities, and saved activation results](EVIDENCE_INDEX.md#x255)

![Two activation-difference series for Hedonic Neurons: shared base/LoRA handles are exactly zero on all eight inputs, while adapter-on versus adapter-disabled differences are nonzero on every input.](assets/case_figures_en/05_X255.svg)

**Figure 7. A shared-state comparison is zero; an adapter-state comparison is not.** Both series are visible together. **A, shared handles:** the saved activation arrays are elementwise identical for all eight inputs, giving an exact zero difference. **B, adapter on versus disabled:** relative L2 differences range from 0.0493 to 0.0650. Selecting A or B changes the model-state diagram and emphasizes the corresponding series while preserving both measurements on the same scale.

Relative L2 makes the two comparisons readable across inputs. Its numerator is the L2 norm of the difference between two activation arrays; its denominator is the norm of the adapter-on array for that same input. For the controlled comparison, this is **‖h_on − h_disabled‖₂ / ‖h_on‖₂**. Norms cover all saved token and feature entries, with FP32 reductions. A value of 0.05 means that the difference has 5% of the adapter-on activation norm. It is not the fraction of neurons that changed.

The two series answer the initial question directly. The zero series comes from shared adapted layers. The nonzero series shows that changing the adapter state has a measurable effect at the chosen activation site on every tested input. Recording activations before the classification head keeps this evidence focused on the internal representations. Together, the observations identify the failed control: this loader's two returned handles do not supply the intended unadapted-versus-adapted comparison. Analyses of changes after adaptation need genuinely distinct states before their activation differences can be interpreted.


## Appendix B: Content and behavior evaluations


These additional evaluations examine whether an output has the meaning claimed for it. A sparse feature may activate without matching its description; steering may change a trait while degrading the answer; an image edit may change much more than its named attribute. These are testable extensions of **M** and **G**.

We completed 14 evaluations of saved experimental material and joined them to an earlier, single-annotator evaluation of 30 image pairs. The 15 case records add evidence about content and behavior to the original experimental findings. The table below gives the scope and result of every record. The paper-level map in Figure 2 retains its closed dispositions; the additional results are reported at the level of the specific questions they answer. [Evaluation records and source-linked results](EVIDENCE_INDEX.md#evaluations)

### An explanation must match the evidence it describes

In **SAGE (X158)**, we examined 102 saved activation-evidence cards from three features containing descriptions and activation evidence. We classified 65 as direct matches, nine as partial matches, 24 as mismatches, and four as having no activation evidence. The distinction between an active feature and an interpretable description matters here. Cards C009 and C010, for example, expose a clear description/evidence mismatch around Amnesty-related content. Four other cards have extremely small nonzero background activations; those are recorded separately from strong semantic counterexamples. The reader can inspect the description, highlighted text and classification together.

**CulTrace (X253)** asks whether decoded internal content corresponds to culturally relevant reasoning. We compared the original cultural input with a science-text control and a wrong-culture control, keeping input and layer identities aligned. There are 1,916 inputs, 32 layers and three conditions: 183,936 condition records, linked to 163,316 unique full evaluation requests. A repeated request is reused in the record mapping rather than counted as a fresh independent judgment.

We distinguished a specific connection to the actual answer from a text that merely mentions the same topic. Specific correspondence appears in 13,049/61,312 original-culture records, 0/61,312 science-control records, and 196/61,312 wrong-culture records. The original cultural condition therefore contains substantially more answer-specific content. At the same time, most original-condition records lack that specific correspondence. The control contrast and the measured coverage describe where this saved experiment reveals answer-specific content.



![SAGE activation-evidence assessments and CulTrace answer-specific correspondence under three matched conditions.](assets/09_semantic_evidence.svg)

**Figure 8. Inspect what the explanation corresponds to.** Switch between CulTrace’s conditions and SAGE’s 102 activation-evidence cards drawn from three features. These fixed-rubric, model-assisted evaluations link descriptions to the saved content used to judge them. [Per-item evidence](EVIDENCE_INDEX.md#evaluations)

### A behavioral improvement has more than one axis

For **DPN-LE (X362)**, we evaluated 459 questions in seven saved conditions, or 3,213 condition records. Under the weighted positive intervention, the target-trait score rises by an average of 0.562 points relative to baseline: 223 questions increase, 181 stay unchanged, and 55 decrease. Fluency moves in the opposite direction, falling by 1.129 points on average: 316 questions decrease, 110 stay unchanged, and 33 increase. At half strength, the trait gain is 0.410 and the fluency loss is 0.495. Reverse steering reduces the trait score by 1.211 points.

This comparison makes the trade-off visible. The target behavior responds in the intended direction, and a weaker intervention reduces both the gain and the damage. The result does not meet the joint target of increasing the trait while preserving fluency. These are rubric scores on the saved generations, with a 400-token generation limit; truncation exposure differs across conditions and belongs to the interpretation of their output quality. Per-question records retain the evidence for each score.

The earlier **X185** evaluation asks a related question on the input side. *Evaluating the Interpretability of Sparse Autoencoders with Concept Annotations* uses edited image pairs to test concept-sensitive feature responses. One human annotator inspected 30 deliberately selected pairs from the released 2,933-pair collection. The inspection records whether the intended change is suitable and whether other visible changes accompany it. The recorded selective-control suitability labels are 17 yes, seven partial and six no. The corrected label for pair 796 is preserved.

We joined those labels to the saved TAPAS measurements. TAPAS here is the response to added concepts minus the response to removed concepts. For the ten strictly screened pairs, the group mean is 0.0 with FBMP top-3 features and 0.1 with F1 top-1 features. For the ten pairs with a clear additional change, both means are 0.5; the eight partial-additional-change pairs have means of 0.25, and the other two pairs have means of zero. This is a small, purposeful diagnostic sample: the group association identifies a concern about input specificity, rather than estimating a population effect or proving that additional changes cause higher scores.



![DPN-LE target-trait gain and fluency loss at two strengths, alongside the human assessment of edited image-pair specificity.](assets/10_behavior_and_inputs.svg)

**Figure 9. Read the target effect with its context.** Compare DPN-LE’s two strengths and inspect the 30 human-labeled image pairs used to examine selective concept changes. The DPN-LE results use fixed-rubric scores on saved generations with a 400-token limit. The image-pair view connects visible changes to the corresponding feature-response measurements. [Assessment details](#appendix-b-content-and-behavior-evaluations)

### How the evaluations were made

We used three routes, matched to the question. **Deterministic checks** compare saved numbers, object identities, known answer fields, MIDI events and other explicitly defined quantities. **Model-assisted semantic evaluation** uses a fixed rubric against the complete saved text, preserves the scorer's outputs and supporting excerpts, and records subsequent assistant review and corrections. **Human image-pair evaluation** supplies X185's 30 visual labels from one annotator. The resource index identifies the route used for each case and the raw-to-final relationship.

The X405 record shows why explanation granularity matters: its 36 saved descriptions reproduce all 108 reported percentages correctly, but the available six-head joint intervention does not establish the two-head copying mechanism asserted in 12 descriptions. Both findings belong in the result.

The resulting contribution is a way to connect measurements to the meanings attached to them. Readers can examine not only whether a run changed an activation, but whether a description fits the observed content, whether a control changes the same interpretation, and whether a beneficial behavior survives its accompanying costs.



### All fifteen evaluation records


The table records fourteen saved-material evaluations and the earlier human image-pair evaluation within the existing collection. X108 and X151 supplements closed without new scores.

| Record | Question | Saved coverage | Main result |
|---|---|---|---|
| [X374](EVIDENCE_INDEX.md#evaluation_x374) | Case-record fidelity | 10 answers; 40 checks | 6 match the case record; 4 conflict. Four unsupported assertions are recorded. |
| [X405](EVIDENCE_INDEX.md#evaluation_x405) | Explanation facts and causal granularity | 36 descriptions; 12 inputs | 36 names and 108 percentages match; 12 two-head mechanism claims exceed the available joint intervention. |
| [X422](EVIDENCE_INDEX.md#evaluation_x422) | Circuit descriptions against interventions | 10 components; 5 inputs; 100 intervention records | Nine final descriptions contain errors; all ten have an error at some stage. |
| [X158](EVIDENCE_INDEX.md#evaluation_x158) | Description/evidence agreement | 3 features; 102 activation-evidence cards | 65 direct; 9 partial; 24 mismatch; 4 no-activation evidence. |
| [X152](EVIDENCE_INDEX.md#evaluation_x152) | Concept, instruction and fluency | 56 paired items; 112 outputs | Concept: 43 improve / 11 same / 2 worsen; instruction: 5 / 17 / 34; fluency: 5 / 15 / 36. |
| [X343](EVIDENCE_INDEX.md#evaluation_x343) | Repetition and sequence quality | 556 rechecked records; 800 outputs from 160 prompts | Repetition judgments: 483 present / 45 absent / 28 partial. At +10 versus baseline, fluency: 4 improve / 147 same / 9 worsen. |
| [X079](EVIDENCE_INDEX.md#evaluation_x079) | Feature-description support | 64 descriptions; 462 excerpts; 106 highlights | 51 supported; 11 partial; 2 mismatches. |
| [X122](EVIDENCE_INDEX.md#evaluation_x122) | Interpretation of factor contexts | 50 factors; 1,250 contexts | 24 lexical, 6 positional, 6 morphological, 3 punctuation, 5 semantic, 3 mixed and 3 heterogeneous factors. |
| [X200](EVIDENCE_INDEX.md#evaluation_x200) | Concept specificity | 91 contexts in 13 buckets | 45 direct, 18 related, 9 outside and 19 missing the required referent. |
| [X162](EVIDENCE_INDEX.md#evaluation_x162) | Saved weather-field checks | 42 fields; 6 reference times | Small positive steering helps at steps 4/8/12 and worsens at 20/40; +0.5 worsens at all six times. |
| [X311](EVIDENCE_INDEX.md#evaluation_x311) | Symbolic and waveform properties | 58 MIDI records; 53 waveforms; 44 pairs | Waveform pitch: 7 rise / 5 fall; polyphony: 8 rise / 4 fall; repetition: 4 rise; tempo: 8 rise / 7 fall / 1 same. |
| [X370](EVIDENCE_INDEX.md#evaluation_x370) | Granularity, relevance and fluency | 260 answers; 52 prompts × 5 conditions | Granularity +4 versus −4: 3 rise / 49 same; all relevance and fluency ratings are 2. |
| [X362](EVIDENCE_INDEX.md#evaluation_x362) | Trait gain and fluency cost | 459 questions × 7 conditions | Weighted positive trait mean +0.562; fluency mean −1.129. Half strength: +0.410 / −0.495. |
| [X253](EVIDENCE_INDEX.md#evaluation_x253) | Answer-specific decoded content | 1,916 inputs × 32 layers × 3 conditions | Specific correspondence: original 13,049; science 0; wrong culture 196; each denominator 61,312. |
| [X185](EVIDENCE_INDEX.md#evaluation_x185) | Human check of image-pair specificity | 30 purposeful pairs; one annotator | Original suitability: 17 yes / 7 partial / 6 no; group means joined to TAPAS. Pair 796 correction retained. |

Each linked record preserves its assessment route, per-item observations and revisions.


## Appendix C: The collection in detail


### The 216 papers outside code reproduction

| Primary reason | Papers |
|---|---:|
| Paper-specific implementation or execution entry not located | 139 |
| Broken or inaccessible entry point | 26 |
| Future release promised; materials not obtained | 19 |
| Outside the target empirical scope | 8 |
| Official empty or placeholder repository | 7 |
| Released data can be recomputed; analysis code missing | 5 |
| Private, review-hidden, or request-only materials | 4 |
| Only third-party or generic upstream implementation | 2 |
| Dependence on unreleased internal models and environments | 2 |
| Withdrawn paper; execution objects not obtained | 2 |
| Candidate repository belongs to a different paper | 1 |
| Only paper source or a static display repository | 1 |
| **Total** | **216** |

The five released-data cases retain their separate data-inspection findings while remaining in this code-entry branch.

### The 47 current author-material closeouts

| Primary missing object or relationship | Papers |
|---|---:|
| Inputs, evaluation, or method settings | 20 |
| Weights and intermediate artifacts | 13 |
| Core implementation or internal models | 7 |
| Run-to-result mapping | 6 |
| Historical timing and independence | 1 |
| **Total** | **47** |

The current material branch reflects two updates to the original 47-paper cohort: X430 moves to the defect branch after verification of its head-ablation implementation, while X299 enters the material branch because the release lacks the measurements and trained probes needed to check its focal result.

### The other final dispositions

| Primary gap | Papers |
|---|---:|
| Independent evaluation evidence insufficient | 15 |
| Excluded by policy or applicability boundaries | 20 |
| Author-side experimental access unavailable | 6 |
| Internal author experimental conditions unavailable (E21) | 1 |
| Insufficient evaluation with an additional material gap | 1 |
| **Total** | **43** |

### Combinations for limited support and verified defects

![Defect dimensions among 125 records and limitation dimensions among 61 records, showing measurement and scope as the largest categories respectively.](assets/findings_v12.svg)

**Figure 10. Where the findings concentrate.** Switch between the 125 records with established defects and the 61 with limited support. Each panel uses its own denominator. A paper can contribute to several dimensions; the counts record a problem or limitation found in that dimension.

| Dimension combination | Limited support | Counterexample or verified defect |
|---|---:|---:|
| M | 3 | 91 |
| I | 0 | 10 |
| G | 19 | 1 |
| C | 1 | 0 |
| M + I | 0 | 17 |
| M + G | 5 | 0 |
| M + C | 0 | 6 |
| I + G | 4 | 0 |
| G + C | 12 | 0 |
| M + I + G | 3 | 0 |
| M + G + C | 1 | 0 |
| I + G + C | 3 | 0 |
| M + I + G + C | 8 | 0 |
| Scope boundary in assessment text; original G+ retained | 2 | 0 |
| **Total** | **61** | **125** |

Rows count mutually exclusive combinations. In the limited-support column, dimensions indicate recorded limitations; in the defect column, they indicate recorded defects. Dimension incidences are M20/I18/G55/C25 and M114/I27/G1/C6, respectively. Adding those incidences would count some papers more than once.

## Appendix D: The historical review collection


The historical collection contains 30 papers, 122 official reviews and 435 additional discussion records. All official reviews were created in 2020–2024. We retained an initial ten-paper sample, with two papers per review-creation year, and added twenty through targeted searches for interpretability evaluation, independence, and video or temporal research. Papers with no visible official reviews were recorded and replaced. [Protocol and complete paper directory](EVIDENCE_INDEX.md#reviews)

### Coding and collection history

We coded concrete concerns using the same four kinds of check. The counts in Figure 11 are 83 reviews for M, 3 for strict I, 93 for G and 53 for C. The corresponding paper counts are 30, 3, 29 and 25. Another 14 reviews across 9 papers raise adjacent independence issues; they remain separate from strict I. Codes overlap. These counts describe the selected discussions, and the author replies provide context for interpreting a concern and its resolution.

The study was conducted after these four kinds of check were already in use. Its role here is to connect those modes to recognizable peer-review questions, especially the provenance of evaluation objects and prior information. Coding decisions, source identifiers and the collected exchanges are preserved alongside the report.


### Read the original reviews and author responses

![Review concerns across 122 official reviews of 30 papers, with original review passages, paper context and author responses available in an interactive explorer.](assets/review_motivation.svg)

**Figure 11. Read the discussion behind the question.** Choose a check and a paper to open the original review, its highlighted passage and the author’s response. The collection contains 83 M, 3 strict-I, 93 G and 53 C review codes; a review can raise several concerns. Related independence concerns have their own view. [Collection and coding](EVIDENCE_INDEX.md#reviews)

## Appendix E: The reusable workflow

The sections below contain the workflow overview, task briefs and validation records.

### Workflow overview

![A claim-checking workflow connecting a focal claim and matched objects to M/I/G/C comparisons, saved observations, verification and the final finding.](assets/workflow_v12.svg)

**Figure 12. From a claim to a checked comparison.** Object identities and decision rules travel with the task. Verification checks both the returned observations and their relationship to the finding. The [complete task briefs](#appendix-e-the-reusable-workflow) specify what each M/I/G/C check asks the agent to do and return.


### Give the worker a bounded task

Once the required objects are available, the question becomes an executable task brief. In the saved workflow, an orchestrating agent translated such tasks into inspection scripts, model runs, and scheduled compute jobs, then inspected their outputs. The operational unit was a check with named inputs and return files. M, I, G, and C describe four kinds of check; a paper can require several of them.

The shared content of a brief can be summarized as follows:

- **Claim and source:** identify the paper, the particular claim, and the relevant passage, equation, or implementation location.
- **Frozen objects:** specify the code version, checkpoint and auxiliary weights, input files and splits, and activation locations needed for that claim.
- **Comparison and decision rule:** state what stays fixed, what changes, the endpoints and denominators, and any thresholds or stopping rules established before execution.
- **Execution boundary:** specify the permitted inputs and interventions, compute budget, and missing objects that would prevent the check. Preserve failures and distinguish later diagnostics from the original plan.
- **Required return:** save the commands, environment and object identities, individual observations, summary measurements, verification results, and a conclusion tied to the question asked.

The task briefs below summarize requirements preserved in archived plans, protocols and checking scripts. [Task-brief provenance](EVIDENCE_INDEX.md#workflow)

### M — Trace the measured quantity

> Trace the reported metric from the original input to the final aggregate. Locate the operation that changes the input or activation, verify its target, and check how individual scores become the reported number. If a correction is needed, retain the original condition and change one identified element at a time.

The scan follows dataset readers, message and token indexing, masks, segmentation, hooks, scoring functions, and aggregation. Execution then tests the relevant discrepancy on the fixed inputs. The return should contain code locations, the original and corrected conditions, per-input measurements, and both the input denominator and any intervention denominator.

For the deletion experiment in Appendix A, this means checking which message supplies the attention scores and which message is actually deleted from, then running the original and corrected operations on the same prompts. The check is resolved when the measurement can be traced to its intended object and the effect of any correction is documented. If the required scores or inputs are unavailable, the return names that gap.

### I — Trace how observations enter selection and evaluation

> Follow the data used to select features, neurons, thresholds, or hyperparameters through to evaluation. Identify the unit on which independence is claimed, deduplicate at that unit, and compare selection and evaluation identities. Return the matches and the data-flow evidence that explains how they were used.

The scan covers split-loading code, selection and filtering scripts, task identifiers, and the corresponding records. It distinguishes repeated traces from distinct questions and reports overlap with both denominators. A match becomes relevant evidence when the implementation also connects that record to selection and evaluation.

For the neuron-selection case in Appendix A, the required output is the mapping from reasoning traces to unique questions and from those questions to the test set. An overlap finding establishes a problem with the independence claim. Quantifying its effect on accuracy would require an additional comparison using a suitably separated evaluation set; the overlap scan itself returns the identities and counts.

### G — Match the breadth of the claim to the tested conditions

> Break the claim into its required conditions and endpoints. Map each to a model, dataset, configuration, and saved result. Run the available, authorized comparisons under fixed settings, and report all endpoints together, including failures and costs relevant to the claim.

The scan reads experiment tables alongside released configurations and evaluation code. It asks which models, data settings, and budgets have actually been tested, and whether a favorable endpoint is accompanied by the other outcomes the claim requires. The return is a condition-by-endpoint record, with coverage and missing cells explicit.

For the unlearning case in Appendix A, the brief requires forgetting and retention results for both news and books, with paired projection-on and projection-off training. Initial state, input order, loss, and update budget remain matched. Joint success requires the relevant forgetting and preservation endpoints to hold together; a favorable score in one column does not complete that comparison.

### C — Verify the intervention and its comparison states

> Establish that the baseline and intervention refer to genuinely distinct states. Inspect model loading, shared objects, adapter activation, and intervention hooks. Save the actual states or activations needed to verify the change, and run restoration or component controls appropriate to the proposed causal claim.

The scan starts with object identity and the code that applies and removes the manipulation. Execution records the intervention at the intended location and compares outputs under the fixed conditions. Returns include state or activation comparisons, target and control responses where applicable, and restoration results.

Two cases in Appendix A show why these checks come first. For the adapter comparison, the brief calls for the original loader, actual layer identities, and adapter-on versus adapter-disabled activations. For parameter editing, it calls for fixed edit combinations and recovery after restoring the original weights. These observations establish which manipulation occurred and what changed with it. Necessity, sufficiency, and specificity then require the corresponding controls.

### Verify the return before updating the ledger

The agent prepares the environment, submits jobs, reads logs, and repairs our dependency or interface errors. Original failure traces remain available. When an author implementation contains a relevant defect, the released behavior is retained and the corrected condition is recorded separately. Follow-up diagnostics receive their own records so that their motivation and timing can be inspected.

A successful job exit starts verification. Checking scripts test expected row counts, unique identifiers, pairing, model and input identities, and finite saved values; where raw observations are available, they recompute aggregates. Intervention-specific checks include equality after restoration and whether the intended activation replacement propagated. For example, the saved layer-edit verifier checks eight conditions with six responses each, seven exact weight restorations, and equality of final responses with baseline. Hashes and archive receipts tie the verified outputs to the files copied into the local evidence collection.

The ledger keeps **submission, completion, verification, and scientific judgment** separate. A missing file or failed integrity check returns the task for diagnosis. A verified measurement proceeds to a claim-level finding: supported, supported with limitations, or counterexample or verified defect. Material access, scope exclusions and insufficient evaluation evidence receive separate closeout dispositions. Semantic and fluency checks use the assessment routes documented in Appendix B, with evaluator identity and supporting observations retained.

This gives auto research a concrete division of work: the brief defines the question, tools perform the searches and measurements, verification checks the returned evidence, and the ledger records what that evidence supports. The cases in Appendix A show that sequence in practice.


### Developing and testing the skill

The released **skill 0.1.2** binds each finding to the author’s original claim, the model and checkpoint actually tested, and the original evaluation standard. Additional diagnostics receive their own questions and endpoints. In particular, a change in generated wording and a change in answer correctness are recorded separately, as are an implementation repair and a sensitivity check.

We applied these rules when rechecking the five worked cases against the original papers, released code and saved results. PISCES supports the tested edit-and-restoration operation; KUDA receives limited support at the evaluated configurations; Surrogate Fidelity separates the message-target repair from the segmentation sensitivity check. The source-linked review also verifies the MBPP scope of AdaRAS and the shared model state in Hedonic Neurons. The version 0.1.2 record-contract suite passes 28 targeted checks. [Five-case review and skill validation](EVIDENCE_INDEX.md#current-case-review-and-skill)


[Download the complete claim-checking skill, v0.1.2](downloads/interpretability-audit-v0.1.2.zip), including instructions, templates, references and validation tools. [Read the skill online](downloads/interpretability-audit/SKILL.md.txt).

The task briefs above are packaged as a reusable **skill for checking interpretability claims**: a set of instructions and supporting resources that an agent can follow to investigate a focal claim. It starts from the paper and required objects, chooses the relevant checks, specifies the evidence to return, and reconciles the final conclusion with the observed results. The same workflow supports a ready-to-run experiment and a search that ends with a precisely located missing file. [Workflow and evaluation records](EVIDENCE_INDEX.md#skill-tests)

We tested its use in two stages. The first eight cases covered M/I/G/C and exposed a consequential error: the worker computed question overlap correctly but reported the opposite conclusion after reading only the local-ID comparison. A second case omitted the paper's original metric transform. The revision made identity conflicts, original metric definitions, and output-to-conclusion reconciliation explicit. Both were rechecked; the remaining planned checks were completed, including a new GPU check of actual model states.

The next ten cases used the frozen skill version 0.1.1 and cases that had not participated in that revision. Workers received fresh contexts without the previous verdicts. Five cases tested numerical checks on saved real inputs, activations, and outputs; five began from public paper entry points and searched for materials. The results show what a user can expect the workflow to produce.

**Table 2. Testing the reusable workflow.** Each group has its own task and evidence. Initial results and subsequent repairs remain separately recorded.

| Stage | Actual work | Main result |
|---|---|---|
| Eight development cases | Implementation and numerical checks across M/I/G/C; one subsequent GPU state-and-intervention check | Located an evidence-to-conclusion error and a native-metric omission; revised the workflow and completed the planned checks. |
| Five additional numerical cases | Recomputed saved real outputs and activations; checked identities, denominators and comparisons | All five accepted after verification. One acceptance script needed a correction for tied top scores; the skill stayed fixed. |
| Five additional material cases | Searched publication entry points, related author repositories, linked weights and implementation dependencies | All five delivered verified material-search reports: one placeholder release and four partially available releases, with specific missing objects. |

Across the additional ten cases, nine passed the first acceptance round and one passed after the verifier correction. The numerical group used archived experimental evidence, and the material group began from public publication entry points. [Eight-case report](EVIDENCE_INDEX.md#skill-tests); [ten-case report](EVIDENCE_INDEX.md#skill-tests).

To investigate another paper, start with one claim and one answerable comparison. Return the rows, identities, or activations that determine the answer, together with the steps that turn them into the headline finding. The next researcher should be able to follow that path even when the original investigator is no longer present.

The current **skill 0.1.2** makes the author’s claim, added diagnostics, actual model and checkpoint, and evaluation criterion explicit in each record. Its record-validation suite passes **28 targeted checks**. We rechecked all five worked cases against the papers, released code and saved results: PISCES is supported, KUDA has limited support at the evaluated configurations, and Surrogate Fidelity separates its message-target repair from segmentation sensitivity. [Five-case review and release validation](EVIDENCE_INDEX.md#current-case-review-and-skill)
