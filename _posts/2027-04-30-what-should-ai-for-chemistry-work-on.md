---
layout: distill
title: "What Should AI for Chemistry Work On?"
description: >-
  AI could save chemists time by helping them choose which experiments are worth doing. That requires systems that can interpret a result to decide what to try next. We discuss how to develop such systems from experimental records and evaluate them by the chemical questions they help resolve.
date: 2027-04-30
future: true
htmlwidgets: true
authors:
  - name: Anonymous
bibliography: 2027-04-30-what-should-ai-for-chemistry-work-on.bib
toc:
  - name: "Why chemistry?"
  - name: "Which chemistry problems should AI work on?"
  - name: "What happened in the flask?"
  - name: "What kinds of models do we need?"
  - name: "What experimental data should we collect?"
  - name: "Working with chemists in the lab"
  - name: "How would we evaluate progress?"
---

## Why chemistry?

A chemist may spend an afternoon planning the synthesis of a molecule but several months making it work in the lab. Even a familiar reaction can produce an unexpected product. AI could help the chemist interpret that result and use it to decide which experiment to run next.

Chemistry also gives us a way to study how AI can acquire new scientific knowledge. A model might propose that a reaction forms a particular intermediate. It then needs to choose an experiment that could reveal whether the intermediate is present and what role it is playing.

## Which chemistry problems should AI work on?

A chemist choosing between two solvents may simply run the reaction in each solvent, but choosing among several synthetic routes is harder. Each route may involve five or six steps. A chemist could spend weeks preparing an intermediate before finding that the following reaction does not work.

A model could help identify an uncertain step and suggest a preliminary experiment. The chemist could then check that step before committing to the full synthesis. This could save substantial time and material.

Reaction optimization presents a concrete example. The goal is to increase product yield: the amount obtained relative to the theoretical maximum. For the Mitsunobu reaction studied by Shields et al. (2021), there were 180,000 possible combinations of conditions. The challenge was to find combinations giving a high yield without running a reaction under every combination. <d-cite key="shields2021bayesian"></d-cite>

The authors used Bayesian optimization to choose the next batch of experiments from the yields of earlier ones. After 40 experiments, they had found three sets of conditions leading to 99% yield. <d-cite key="shields2021bayesian"></d-cite>

Many decisions depend on how a reaction proceeds. For example, a low yield after six hours could mean that the product forms slowly, or it forms rapidly and then decomposes. In the first case, running the reaction longer might help. In the second, stopping it earlier might be better. An earlier check of the product concentration could help distinguish them (Figure 1).

{% include figure.liquid path="assets/img/2027-04-30-what-should-ai-for-chemistry-work-on/formation-and-decay.png" class="img-fluid" alt="Two simulated yield curves meet at 20 percent after six hours. At one hour the slow reaction gives 4 percent and the reaction with product decomposition gives 71 percent." %}

<div class="caption">Figure 1. Two simulated reaction pathways give the same 20% yield after six hours. After one hour, the yield is about 4% when the product forms slowly and about 71% when it forms rapidly and then decomposes.</div>

In practice, several reaction pathways may fit the same concentration data. Taylor et al. (2021) developed a method for comparing them. It starts with a supplied list of chemical species and generates possible reaction networks. It then fits each network to the concentration data and ranks them by fit and complexity. <d-cite key="taylor2021kinetic"></d-cite>

This approach can compare only networks built from the supplied list of species. If an intermediate is missing, generating more networks from that list will not identify it. We then need to ask what the missing compound might be and how to look for it.

## What happened in the flask?

The Biginelli reaction has been known since 1891. In 2026, Matuszczyk et al. explored what other products could form. They used a robotic platform to run 960 reactions with different reactant and catalyst concentrations. <d-cite key="matuszczyk2026hyperspace,biginelli1891aldehyduramide"></d-cite>

For each mixture, they recorded an ultraviolet-visible (UV-Vis) absorption spectrum. This shows how strongly the mixture absorbs light at different wavelengths. Under suitable conditions, we can approximate it by adding the spectra of individual compounds in different proportions. Doing this requires reference spectra for the compounds we think are present. <d-cite key="matuszczyk2026hyperspace"></d-cite>

To obtain these references, the team pooled the reaction mixtures and separated individual compounds. They recorded each compound’s spectrum, then adjusted the contributions of these references to fit the spectrum of each reaction mixture. With four known compounds, part of the absorption remained unexplained. <d-cite key="matuszczyk2026hyperspace,jia2025mapping"></d-cite>

Further separation yielded an unexpected product, labeled 8a in the paper. The team identified its structure using single-crystal X-ray diffraction. That structure suggested that another compound, 7a, might be a precursor. <d-cite key="matuszczyk2026hyperspace"></d-cite>

The team had not isolated 7a from the reaction mixtures. They made it separately and recorded its UV-Vis spectrum. Adding this reference substantially improved the fit to the original spectra. <d-cite key="matuszczyk2026hyperspace,matuszczyk2026data"></d-cite>

To work out how 8a formed, the team used MECH, a rule-based system that searches for reaction pathways. It proposed a pathway involving 7a. The team then ran a reaction with the independently prepared 7a and urea, one of the original reactants. They obtained 8a in 28% yield. <d-cite key="matuszczyk2026hyperspace,roszak2024multicomponent"></d-cite>

{% include figure.liquid path="assets/img/2027-04-30-what-should-ai-for-chemistry-work-on/biginelli-tests.png" class="img-fluid" alt="The mismatch between fitted and observed UV-Vis spectra is about 0.10 absorbance units with 4 references and 0.03 with 12 references, including 7a. Instrument noise is about 0.02 absorbance units. The reaction of 7a with urea gives 8a in 28% isolated yield." %}

<div class="caption">Figure 2. For each mixture, the spectral mismatch is the largest absolute difference between measured and fitted absorbance across wavelengths. The plot shows this value averaged across 960 reaction mixtures. Independently prepared 7a reacted with urea to produce 8a in 28% yield. <d-cite key="matuszczyk2026hyperspace,matuszczyk2026data"></d-cite></div>

The improved spectral fit supports the presence of 7a in the reaction mixtures. Being present, however, does not establish that 8a came from 7a. The reaction with urea shows that this conversion is possible under those conditions. It still leaves open how much of the 8a formed through that pathway.

Unexplained absorption can also have other causes. A reference spectrum may be inaccurate, or the component spectra may not add linearly under the conditions used. An AI system would need to consider these possibilities when choosing how to investigate the mismatch.

## What kinds of models do we need?

We can use small models running on instrument computers for the initial analysis, and then use a general coordinating agent to decide which experiment to run next.

Peakonly, for example, uses neural networks to locate peaks in liquid chromatography-mass spectrometry (LC-MS) and calculate their areas. <d-cite key="melnikov2020peakonly"></d-cite>

To assign a structure to an isolated compound, we could record a nuclear magnetic resonance (NMR) spectrum and ask a second specialist model to interpret it. Hu et al. (2024) developed a model for this task that runs on a standard CPU. Its accuracy was lower on experimental spectra than on simulated ones, so it would need fine tuning on the laboratory’s own data. <d-cite key="hu2024nmr"></d-cite>

To understand what role a proposed structure plays in the reaction, the coordinator model could compare it with earlier results to decide which pathways remain plausible. The coordinator model could consult published work on similar reactions. We can use a language model as the coordinator. For example, ChemCrow can select and run specialized chemistry tools. <d-cite key="bran2024chemcrow"></d-cite>

In the Biginelli case, a specialist model could flag absorption unexplained by the known compounds. The coordinator model could use the structure of 8a to suggest 7a as a possible precursor. It could ask the lab to prepare 7a and record its reference spectrum. The specialist could then revisit the original spectra.

To decide what reaction pathway explains the experimental results, the coordinator would need to ask how different pathways lead to different outcomes. For example, a kinetic model could calculate how product concentrations should change over time. Then the coordinator can use those predictions to select experiments to identify the most possible pathway. <d-cite key="galvanin2016experimental"></d-cite>

## What experimental data should we collect?

To revisit a spectrum after proposing a new compound, we need to keep the original data. We also want to know the sample’s preparation and the instrument settings to reproduce the data. Further, We need the reference spectra and calibration used in the original analysis, so we can reproduce the fit.

The compound assignment should be recorded. If two structures fit a spectrum, the record should show which peaks support each one. When a new result comes in, we can reconsider the assignment.

To learn how to choose experiments, a model needs to learn the reasoning behind the decision to run an experiment. We could then record how the result changed the next decision.

The Open Reaction Database already links analytical results to the procedures that produced them. <d-cite key="kearnes2021ord"></d-cite> We could extend those records to show how each result changed the next experimental decision. This would let us train models on an investigation as it unfolded, before its outcome was known.

## Working with chemists in the lab

When our research requires a new reference spectrum, we may need to prepare the compound and then characterize it. At that point, a chemist would have to assess the proposed synthesis and carry it out before the analysis could continue. The model would learn from data obtained because of its own question, as a robot can learn an object’s mass by lifting it. <d-cite key="kroemer2017masses"></d-cite>

Boiko et al. (2023) developed Coscientist, which uses a language model to plan experiments and write code to operate laboratory instruments. <d-cite key="boiko2023coscientist"></d-cite> Once a sample has been prepared, it may need to move between instruments for analysis. In a separate study, Dai et al. (2024) used mobile robots for this step. They used mass spectrometry and NMR to select reactions for further investigation according to rules written by the authors. <d-cite key="dai2024robots"></d-cite>

Working with a chemist would let the investigation continue when the next experiment falls outside the automated platform’s capabilities.

## How would we evaluate progress?

If the first three experiments in a study leave two mechanisms plausible, a model should recognize the ambiguity. It should propose an experiment that could distinguish them. Guessing the published mechanism would not show that the available results justify the answer.

We could give the model part of an experimental record and let it request further results. Before receiving each result, it would state what each mechanism predicts. Every request would draw on an experimental budget. Recording a reference spectrum might take minutes if the compound is available, but preparing it first could take days.

Chemists working with and without AI would receive the same initial information and experimental budget. We could then compare how much work each group needed to reach conclusions that correctly predicted results withheld from both.

If the model requests an experiment the authors never performed, the published record cannot supply its result. The model may also have encountered the published answer during training. <d-cite key="oren2024contamination"></d-cite> We should therefore extend the comparison to ongoing laboratory investigations. Each group would record its predictions before running new experiments, so we could judge its conclusions against results that were unknown at the outset.

A useful system should let chemists pursue questions that they could not afford to investigate before.
