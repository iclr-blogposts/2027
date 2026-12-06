---
layout: distill
title: Why Genomics Can't Do Lean-Style RLVR (and Needs Multi-Fidelity Active Verification Instead)
description: Genomic sequence models achieve high correlations across genes on the human reference genome yet collapse near zero when predicting counterfactual variant effects across real people. We show why reference pretraining and confounded negative controls mask this gap, why wet-lab assays act as biased or noisy reward channels, and how multi-fidelity active verification with overoptimization guardrails can replace brute-force RL rollouts.
date: 2027-04-30
future: true
htmlwidgets: true

authors:
  - name: Anonymous

bibliography: 2027-04-30-genomics-active-verification.bib

toc:
  - name: "1. Why Lean Works, and What Genomics Lacks"
  - name: "2. High Reference Scores, Counterfactual Collapse"
  - name: "3. Objective Mismatch and Shortcut Learning"
  - name: "4. Imperfect Oracles: Wet-Lab Assays as Noisy Reward Channels"
  - name: "5. From Brute-Force Rollouts to Multi-Fidelity Active Loops"
  - name: "6. Reward Overoptimization and Assay Leakage in Closed-Loop Genomics"
    subsections:
      - name: "Four Guardrails for Closed-Loop Genomic Verification"
  - name: "7. Open ML Problems and Closing Thoughts"
---

**TL;DR**
- Genomic sequence models reach $$R = 0.85$$ across genes on the human reference genome, yet drop near $$R = 0$$ (and often get the sign backwards) when predicting how single-base variants shift expression across real people.
- Reference training fits expression levels *between* genes $$f(x_i)$$, leaving counterfactual edits *within* a locus $$\Delta_v f(x)$$ unsupervised and easy to fake with locus-level shortcuts.
- Wet-lab assays and population genetics are not fast, exact Lean checkers; each readout carries domain shift, mixed-cell label noise, or variant collinearity, so verification has to run as a multi-fidelity active loop.
- Optimizing sequences against a learned predictor already leaves designed human elements more than twofold weaker in the wet lab than natural DNA given the same score, which is why closed loops need cross-assay validation on unseen loci, allele-blind shortcut controls, and disagreement-driven queries.

---

## 1. Why Lean Works, and What Genomics Lacks

If you follow reasoning models, you know why post-training suddenly started working so well. In reinforcement learning with verifiable rewards (RLVR <d-cite key="lambert2024tulu3,deepseek2025r1"></d-cite>) and formal theorem provers like AlphaProof <d-cite key="hubert2025alphaproof"></d-cite>, a compiler or Lean kernel checks each step in milliseconds and returns an exact pass/fail signal. No matter how polished a proof looks, if it fails the checker, it gets zero reward.

Genomics is the exact opposite. Give a frontier LLM a disease-associated genomic region with twenty correlated DNA variants and ask why variant #7 drives disease, and it will happily write three paragraphs of textbook-sounding regulatory biology. Ask it about variant #14 in the same region, and it will write an equally convincing story. When a genomic sequence model claims that flipping one nucleotide raises or lowers a gene's expression in a human cell type, we have no millisecond checker to call its bluff. Editing DNA inside living human cells takes weeks per batch, while observational population genetics entangles nearby variants inherited together. Because real interventions are slow and expensive, genomic ML has mostly trained and evaluated models on a proxy we *can* score cheaply at scale: predicting experimental signal tracks along the single human reference genome.

---

## 2. High Reference Scores, Counterfactual Collapse

Modern long-context architectures such as Enformer <d-cite key="avsec2021enformer"></d-cite>, Borzoi <d-cite key="linder2025borzoi"></d-cite>, and AlphaGenome <d-cite key="avsec2026alphagenome"></d-cite> read hundred-kilobase to megabase DNA windows and predict thousands of biochemical tracks on the reference genome. When you first see Enformer's headline number (a mean Pearson correlation of $$0.85$$ across human protein-coding genes on held-out chromosomes <d-cite key="avsec2021enformer"></d-cite>), it is tempting to assume sequence-to-expression modeling is almost solved.

Then you look at the personal-genome tests. Sasse et al. <d-cite key="sasse2023benchmarking"></d-cite> ran real personal genomes from 839 brain donors through Enformer and compared its predicted expression shifts at each gene against matched RNA-seq measurements. Across 1,570 heritable genes, mean cross-individual correlation collapsed to $$R = 0.02$$. At roughly $$40\%$$ of genes, Enformer's predictions correlated *negatively* with observed expression, flipping the direction of the genetic effect. Huang et al. <d-cite key="huang2023personal"></d-cite> saw the same near-zero correlations and frequent sign flips across four sequence models on 421 immune cell lines. Meanwhile, a simple linear genetics model fit by in-cohort cross-validation (PrediXcan) reached $$R = 0.26$$ on those same genes, proving that real genetic signal was sitting right there in the data.

Even giving a deep sequence model that same personal-genome supervision does not automatically produce general causal rules. Variformer <d-cite key="drusinsky2026variformer"></d-cite> fine-tunes a sequence-to-expression backbone directly on paired donor genomes and RNA levels. Accuracy jumps across held-out people on the *training genes*, then falls back toward baseline zero-shot on *unseen genes*. In effect, fine-tuning acts like a per-gene regression: it memorizes locus-specific variant weights without learning a general rule for how sequence edits alter transcription. Telling a highly expressed housekeeping gene apart from a silenced developmental gene on the reference genome is simply a different problem from predicting how one base change shifts a single gene. Knowing which skyscrapers in a city are tall does not tell you which one collapses if you knock out a single load-bearing column.

---

## 3. Objective Mismatch and Shortcut Learning

Formally, variant interpretation asks for a counterfactual finite difference at a fixed locus $$x$$ and cellular context $$c$$,

$$
\Delta_v f(x, c) = f(x \oplus v, c) - f(x, c),
$$

where $$x \oplus v$$ substitutes variant $$v$$ into background $$x$$. Reference-genome pretraining instead minimizes prediction error on $$f(x_i, c)$$ across different genomic windows $$i = 1, \dots, G$$. Models do pick up some local motif sensitivity indirectly because the same transcription-factor motifs recur across the genome, but the training loss never directly penalizes mistakes in $$\Delta_v f$$. Unaligned DNA language models run into a similar problem: without multispecies alignments to anchor evolutionary constraint, sequence likelihoods mix genuine regulatory motifs with background mutation-rate biases <d-cite key="tang2025evaluating,benegas2025gpnmsa"></d-cite>.

In ML terms, this is textbook **shortcut learning** <d-cite key="geirhos2020shortcut"></d-cite>. Even if you ignore distal enhancers completely, coarse window features like promoter proximity, distance to the transcription start site (TSS), and baseline chromatin accessibility already explain much of the gene-to-gene variance on the reference genome <d-cite key="karollus2023promoters,schreiber2020pitfall"></d-cite>.

A related shortcut creeps into binary variant classification tasks. If positive variants come from active regulatory elements and negative controls are drawn from random background DNA, an **allele-blind baseline** (a classifier given only reference accessibility and TSS distance, with the variant allele masked out) can post a high AUROC simply by spotting open regulatory regions. Once we match negative controls on TSS distance and reference accessibility, that allele-blind baseline drops to $$0.50$$ and only genuine allele-level skill remains.

<div class="l-page">
  <iframe src="{{ 'assets/html/2027-04-30-genomics-active-verification/widget-shortcut-auroc.html' | relative_url }}" frameborder="0" scrolling="no" height="645px" width="100%"></iframe>
</div>

Try dragging the slider from 0% to 100%. Something counterintuitive happens: raw model AUROC drops from $$0.90$$ down to $$0.62$$, yet the *net gain* over the allele-blind baseline jumps twelvefold, from $$+0.01$$ to $$+0.12$$. Unmatched negatives flatter weak models while hiding genuine improvements in a tiny gap near the top of the curve. Sequence models certainly pick up real motif footprints in *in silico* mutagenesis, so the problem is not that they learn nothing. The problem is that reference correlations and unmatched AUROCs cannot tell us how much of a score comes from reading $$\Delta_v f$$ versus recognizing the neighborhood.

---

## 4. Imperfect Oracles: Wet-Lab Assays as Noisy Reward Channels

If reference tracks are the wrong objective, we have to evaluate or post-train on $$\Delta_v f$$ using experimental perturbations or human genetics. In practice, every biological readout forces an ugly trade-off between **domain shift**, **mixed-cell label noise**, **variant collinearity**, and **cost** *(Table 1)*.

| Verifier family | Signal type | Typical scale | Cost & latency | ML supervision / reward failure mode |
| :--- | :--- | :--- | :--- | :--- |
| **Synthetic reporter assays (MPRA)** <d-cite key="kircher2019saturation,agarwal2025lentimpra"></d-cite> | Interventional (short DNA insert) | $$10^4$$–$$10^5$$ variants | Low per variant; weeks per pool | **Domain shift:** tests 150–300 bp fragments detached from native 3D chromosomal context and target genes |
| **Pooled CRISPR / base-edit screens (guide readout)** <d-cite key="dixit2016perturbseq,morris2023stingseq"></d-cite> | Interventional (native genome) | $$10^2$$–$$10^4$$ guides | Moderate to high; weeks | **Mixed-cell label noise:** guide ID averages over an unknown mix of unedited, heterozygous, homozygous, and bystander cells |
| **Single-cell base editing + direct DNA/RNA readout** <d-cite key="kim2024tisccseq,cooper2024scsnvseq,baglaenko2025craftseq,lindenhofer2025sdrseq,liu2025stagseq"></d-cite> | Interventional (native genome) | $$10^1$$–$$10^2$$ loci | High per locus; weeks | **Tiny query budget:** reads exact per-cell zygosity (0/1/2 alleles) paired with RNA, at steep per-variant cost |
| **Allelic imbalance in heterozygotes (ASE / ASCA)** <d-cite key="castel2015ase"></d-cite> | Observational (within-cell) | $$10^3$$–$$10^5$$ sites | Low (reuses cohort sequencing) | **Haplotype confounding:** cancels cell-state noise inside one nucleus, but sums all linked variants on the same chromosome copy |
| **Fine-mapped population QTLs** <d-cite key="wang2020susie,zou2022susierss"></d-cite> | Observational (cross-donor) | Genome-wide (common SNPs) | Low marginal compute | **Feature collinearity:** linkage disequilibrium (LD) leaves blocks of correlated variants statistically indistinguishable |

*Table 1: Five families of functional genomic evidence viewed as supervision and verification channels for $$\Delta_v f$$. (For coding survival phenotypes in haploid lines, saturation genome editing achieves both native context and high scale <d-cite key="findlay2018sge"></d-cite>.)*

Every row in Table 1 trades **clean labels** against **scale**. Synthetic reporter assays (MPRAs) give ML plenty of training examples, but they pull 150–300 bp fragments out of the native genome and strip away the long-range chromosomal interactions that control real genes. Pooled CRISPR and base-editing screens put the edit back into native chromatin, yet introduce a multiple-instance noise problem: editing in primary human cells is incomplete, so cells carrying the same guide RNA are an unknown mixture of wild-type ($$0$$), heterozygous ($$1$$), and homozygous ($$2$$) genotypes. Averaging across that mixture shrinks measured effect sizes toward zero and flattens nonlinear dosage responses.

Newer single-cell protocols solve that mixture problem by reading both the edited DNA locus and the transcriptome inside the same cell <d-cite key="kim2024tisccseq,cooper2024scsnvseq,baglaenko2025craftseq,lindenhofer2025sdrseq,liu2025stagseq"></d-cite>. You get clean per-cell $$(0, 1, 2)$$ genotypes paired with RNA counts, but only for tens to low hundreds of variants per experiment. Observational population genetics sits at the opposite corner: QTL cohorts cover the entire genome once sequencing is done, yet linkage disequilibrium leaves blocks of correlated variants tightly collinear. Not a single row in Table 1 looks anything like a fast, noiseless Lean kernel.

---

## 5. From Brute-Force Rollouts to Multi-Fidelity Active Loops

Lean's core lesson still applies to genomics: judge models by interventional outcomes, not plausible explanations. What breaks completely is the rollout budget. A Lean kernel checks a proof step in milliseconds for fractions of a cent, so you can run millions of on-policy RL rollouts. When a single genotype-resolved wet-lab batch takes weeks, costs tens of thousands of dollars, and returns noisy cell counts, brute-force RL is off the table.

That cost gap turns genomic verification into **active learning** <d-cite key="settles2009active"></d-cite> and **multi-fidelity Bayesian optimization**, where cheap proxies are both noisy and systematically biased relative to native cellular edits <d-cite key="kandasamy2017mfbo,poloczek2017miso,huang2024iterpert"></d-cite> *(Figure 1)*.

{% include figure.liquid path="assets/img/2027-04-30-genomics-active-verification/fig-active-verification-loop.svg" class="img-fluid" %}

*Figure 1: Lean 4 and software testing allow millions of rollouts against a fast, deterministic checker (left). Functional genomics requires a multi-fidelity active loop where cheap proxies propose candidates, scarce endogenous assays test high-uncertainty queries, and verified causal contrasts feed back into post-training (right).*

In this multi-fidelity loop, sequence models, reporter assays, single-cell enhancer-gene priors <d-cite key="fulco2019abc,sakaue2024scent"></d-cite>, and fine-mapped QTL statistics act as a fast **proposal layer** that narrows collinear SNP blocks down to concrete `(variant, element, gene, cell state)` hypotheses. Rather than burning scarce native edits to reconfirm easy promoter hits where every model already agrees, **query-by-committee acquisition** <d-cite key="seung1992qbc"></d-cite> points wet-lab capacity at loci where models clash on effect sign or LD blocks stay tangled. Each verified mistake then feeds back as an informative causal example $$\Delta_v y$$ to calibrate and fine-tune the model.

---

## 6. Reward Overoptimization and Assay Leakage in Closed-Loop Genomics

Anyone who has worked on RLHF recognizes what happens when you optimize hard against an imperfect verifier: **reward overoptimization** <d-cite key="gao2023overoptimization"></d-cite>. Because high-throughput proxies in Table 1 (like plasmid MPRAs or guide-level pooled screens) are orders of magnitude cheaper than genotype-resolved native edits, a post-training loop naturally feeds mostly on proxy labels. If you optimize too far on that proxy, proxy scores keep climbing while true native-genome accuracy starts to drop. The model begins fitting plasmid promoter quirks, cloning biases, or guide cutting efficiency instead of real endogenous regulation.

You do not even have to jump from plasmids to native chromatin to watch this happen. Gosai et al. <d-cite key="gosai2024coda"></d-cite> trained a sequence model (Malinois) on human MPRA data, used three optimization algorithms to design $$200\text{ bp}$$ regulatory elements with high predicted activity, and tested $$59,122$$ natural and designed sequences side by side in the same MPRA across three human cell lines *(Figure 2)*.

<div class="l-page">
  <iframe src="{{ 'assets/html/2027-04-30-genomics-active-verification/widget-coda-goodhart.html' | relative_url }}" frameborder="0" scrolling="no" height="655px" width="100%"></iframe>
</div>

In Figure 2, as predicted activity rises, natural human sequences keep climbing in the wet lab while optimizer-designed sequences flatten out at a ceiling. For sequences given the exact same predicted score, designed elements produce less than half as much RNA on average as natural DNA. That gap appears under all three optimizers, and the model's correlation with the wet-lab readout drops from $$r = 0.77$$ on unselected natural sites to $$r = 0.30$$ on its own designs. Assay saturation is not the reason: replicate agreement on the designed set is $$0.95$$, and restricting natural sequences to the same measured range changes $$r$$ by under $$1\%$$. Even inside the exact plasmid assay the model was trained to predict, optimizing hard into the tails finds sequence patterns that fool the predictor. Moving from plasmids to native chromatin adds a second domain-shift gap on top.

A second trap is **locus leakage**. Just as personal-genome fine-tuning can memorize per-gene weights across held-out donors while failing on unseen genes <d-cite key="drusinsky2026variformer"></d-cite>, an active loop tested on held-out variants *inside regulatory elements it already trained on* can look artificially strong without learning transferable rules. To know whether a closed-loop update fixed a real biological error instead of fitting the assay, we have to hold out whole chromosomes and paralogous gene families <d-cite key="whalen2022pitfalls"></d-cite> and check performance on an orthogonal assay.

### Four Guardrails for Closed-Loop Genomic Verification
1. **Cross-assay validation:** Test models fine-tuned on cheap proxies (like plasmid MPRAs) against an orthogonal native-genome assay, not random held-out splits of the same proxy.
2. **Unseen-locus splits:** Hold out whole chromosomes and paralogous gene families <d-cite key="whalen2022pitfalls"></d-cite>, so models must generalize to unseen genes rather than unseen donors or edits inside seen loci.
3. **Allele-blind shortcut controls:** Always report an allele-blind baseline trained on matched locus context alongside the sequence model, verifying that context shortcuts sit near chance.
4. **Disagreement-driven queries:** Spend scarce native-cell editing capacity on loci where models disagree or LD is tight, instead of confirming easy promoter hits.

---

## 7. Open ML Problems and Closing Thoughts

Even with better assays and guardrails, three core ML problems remain wide open:

- **Cell-state conditioning without baseline shortcuts.** Two cell types from the same person share identical DNA yet respond differently to the same variant because different regulatory proteins are active <d-cite key="yazar2022onek1k"></d-cite>. How do we condition a sequence model on cell-state embeddings without letting it cheat via baseline gene expression?
- **Combinatorial edits across haplotypes.** Real personal genomes carry multiple nearby variants whose joint effect is not always additive <d-cite key="abell2022multiple"></d-cite>, which turns single-base *in silico* mutagenesis into a combinatorial experimental-design problem.
- **Batched multi-fidelity bandits under biased rewards.** How should an active loop split a fixed wet-lab budget between cheap biased proxies (MPRA) and scarce native edits so that calibration improves without triggering the reward overoptimization in Figure 2?

Maybe sheer pretraining scale across genomes and single-cell atlases will eventually generalize to $$\Delta_v f$$ zero-shot without active wet-lab loops. So far, first-generation personal-genome fine-tuning suggests observational data runs out of steam well before that point. Either way, we will only know once evaluations test counterfactual edits on unseen loci against orthogonal native assays, with allele-blind baselines sitting right next to the models. Human biology will never give us a millisecond Lean checker, so the real ML challenge is learning how to make a few hundred expensive, noisy experiments count.
