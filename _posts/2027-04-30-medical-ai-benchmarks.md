---
layout: distill
title: When Medicine Stops Being a Language Problem
description: "Frontier language models clear medical board exams above 90% and still stumble on real hospital charts, imaging, and inpatient care. The gap is not just a dataset flaw: it shows how far human-compiled clinical language carries AI, and where hospital reality and biology take over."
date: 2027-04-30
future: true
htmlwidgets: true
authors:
  - name: Anonymous

bibliography: 2027-04-30-medical-ai-benchmarks.bib

toc:
  - name: 1. The Human-Compiled Interface
  - name: 2. Four Cracks in the Exam-Hall Illusion
  - name: 3. Where the Language Cushion Runs Out
  - name: 4. Evaluating Medicine Instead of Its Shadow

_styles: >
  .fig-block {
    width: 100%;
    max-width: 880px;
    justify-self: center;
    margin: 2rem auto 2.4rem !important;
  }
  .fig-block iframe {
    display: block;
    width: 100%;
    border: 0;
    background: transparent;
  }
  .fig-block p.caption {
    max-width: 880px;
    margin: 0.75rem 0 0 !important;
    text-align: left !important;
    font-size: 0.92rem !important;
    line-height: 1.58 !important;
    opacity: 0.86;
  }
---

Hand a frontier language model a four-paragraph USMLE vignette and it looks ready to run a clinic. Scores on licensing benchmarks like MedQA<d-cite key="jin2021medqa"></d-cite> climbed from near-chance guessing to 92–96% within a few model generations, clearing human physician pass marks with room to spare. Put that same model in front of an unedited hospital chart, a whole-slide pathology scan, or an inpatient admission that unfolds over several days, and half that apparent mastery vanishes.

Across recent evaluations built out of real clinical work rather than test-prep booklets, the drop-off is startling. Top models hit 44.8% on multilingual hospital records in BRIDGE<d-cite key="bridge2026"></d-cite>, ~32% at launch on the hardest open-ended consultations in HealthBench Hard<d-cite key="openai2025healthbench"></d-cite>, 53.96% on multi-modality visual grounding in GMAI-MMBench<d-cite key="ye2024gmaimmbench"></d-cite>, and ~0.31 overall decision F1 in longitudinal inpatient simulations on ClinEnv (with sequential treatment actions sinking to ~0.17 F1)<d-cite key="lu2026clinenv"></d-cite>. Outside benchmarks altogether, fewer than 0.5% of published clinical AI studies have ever gone through prospective randomized controlled trials<d-cite key="naturemed2026reliability"></d-cite>.

The lazy explanation is data contamination: models memorized board exams off the web and blanked on fresh files. Memorization plays a part, especially in verbatim public question banks, yet it misses the bigger story. Why did medical knowledge fold so effortlessly into large language models in the first place, only to crack the moment we asked those models to perceive pixels, gather sparse clues, or manage care over time?

Figure 1 puts those benchmarks side by side while keeping their different denominators and prospective clinical validation strictly separate, so a test-score collapse is never confused with deployment reality.

<div class="l-page fig-block">
  <iframe id="if1" src="{{ 'assets/html/2027-04-30-medical-ai-benchmarks/fig1.html' | relative_url }}" frameborder="0" scrolling="no" height="510px" width="100%"></iframe>
  <p class="caption"><strong>Figure 1.</strong> Benchmark accuracy, rubric scores, and ClinEnv decision F1 (x100 on left panel) are plotted separately from the share of published clinical AI studies validated via prospective randomized controlled trials (right panel, &lt;0.5%) so distinct denominators are never conflated. Click any row for exact source context.</p>
</div>

## 1. The Human-Compiled Interface

A cleaner explanation comes from comparing **AI for Medicine** against **AI for Science**, particularly biology. At the layer of perception and representation, AI for Medicine behaves largely like a pure AI problem. AI for Science remains stubbornly a Science problem.

Set regulatory red tape aside for a moment and ask why medical AI scaled so quickly inside universities. The reason is that clinical medicine was engineered by humans, for humans. Its tools, workflows, and categories all live inside a feedback loop of human observation and human intervention. Long before neural networks arrived, centuries of physicians had already compiled messy physiology into standardized language: chief complaints, troponin cutoffs, pathology grades, radiology impressions, ICD codes, SOAP notes, clinical guidelines, and trial endpoints.

Medicine spans five biological scales, from assays up to whole populations. Yet nearly every scale in routine care can be anchored to something a clinician can inspect, name, and act upon: a fever curve, a CT slice, a creatinine trend, or thirty-day survival. Clinical semantics glues those layers together. When language models and vision-language models showed up, they generalized impressively over clinical tasks because medicine had already done half their representation learning for them.

> Biology is not waiting around in natural language. Medicine mostly is, right up to the point where our current clinical concepts stop working.

Nature does not write SOAP notes. In biology, every level speaks its own dialect, with no shared clinical coordinate frame tying molecular states to tissue behavior. Simply observing a living system often means freezing it, slicing it, or grinding millions of cells into a bulk average. Modality alignment at the same scale is noisy, and our governing theories jump across scales with awkward seams: atomic and molecular dynamics enjoy crisp physical priors, whereas cellular networks and organ-level plasticity mostly lack compact first-principles equations. When both the observations and the rules are incomplete, representation cannot just sit back and scale on fluent text; models stay tied to wet-lab hypotheses and physical structure.

<div class="l-page fig-block">
  <iframe id="if2" src="{{ 'assets/html/2027-04-30-medical-ai-benchmarks/fig2.html' | relative_url }}" frameborder="0" scrolling="no" height="545px" width="100%"></iframe>
  <p class="caption"><strong>Figure 2.</strong> Click any scale band to inspect how clinical medicine projects cross-scale phenomena onto human-legible endpoints and natural language, whereas biology faces discontinuous theories and observation bottlenecks until clinical questions cross the bottom boundary into unencoded biology.</p>
</div>

Seeing medicine as a human-compiled semantic interface clears up two puzzles that otherwise look contradictory in the 2025–2026 literature:

**First, it explains why generalist LLMs keep beating medical fine-tunes.** Both BRIDGE<d-cite key="bridge2026"></d-cite> and head-to-head evaluations in *Nature Medicine*<d-cite key="naturemed2026reliability"></d-cite> documented updated general-purpose models outperforming older domain-trained medical LLMs and bespoke clinical query tools. Once medical knowledge already lives in clean prose, broad pretraining and test-time reasoning transfer straight into clinical exams without specialized biological inductive biases.

**Second, it explains why medical benchmarks broke so fast.** Writing a test in protein design or cell perturbation is brutal because physical chemistry supplies the grading key; fluent wording cannot fake an atomic coordinate or a CRISPR screen. Writing a medical benchmark looked deceptively cheap because board exams, textbook pearls, and paired radiology reports were sitting on the shelf in plain text. Without noticing it, the field spent five years grading the linguistic shadow of medicine and mistaking it for clinical readiness.

## 2. Four Cracks in the Exam-Hall Illusion

Line up major medical benchmarks chronologically from 2019 to 2026 (Figure 3) and you do not see a smooth upward march in clinical intelligence. You see an arms race against shortcuts: each wave caught a flaw in the previous generation's framing and tried to seal it off.

<div class="l-page fig-block">
  <iframe id="if3" src="{{ 'assets/html/2027-04-30-medical-ai-benchmarks/fig3.html' | relative_url }}" frameborder="0" scrolling="no" height="475px" width="100%"></iframe>
  <p class="caption"><strong>Figure 3.</strong> Each successive generation emerged to patch a structural blind spot left by the previous one, moving from closed-book MCQs (Gen 1) toward vision grounding (Gen 2), messy clinical records and rubrics (Gen 3), and long-horizon, cost-aware inpatient agents (Gen 4). Click any point for details.</p>
</div>

Rather than touring every dataset on that timeline, four concrete cracks show exactly how exam-hall fluency comes apart when put under pressure.

### The Four-Letter Crutch

A multiple-choice question does half the diagnostic work before the model parses the opening sentence. It promises that the real disease appears verbatim below the vignette and supplies three distractors to rule out by elimination. When researchers took those four letters away from MedQA in open-ended setups like FreeMedQA, GPT-4o's score fell by ~39.4 percentage points (down to 54.6%)<d-cite key="freemedqa2025"></d-cite>. Nothing in human physiology changed overnight; only the test-prep scaffolding disappeared.

### The Expensive Doctor

Even an open-ended vignette flatters an AI model because someone else already did the detective work. A human author interviewed the patient, noticed the telling drug exposure, ordered the right panel, and trimmed three chaotic days down to four clean paragraphs.

Microsoft's SDBench peeled that shortcut away by turning 304 clinicopathological cases from the *New England Journal of Medicine*, along with MIMIC-IV-ED emergency records, into gated sequential encounters<d-cite key="nori2026sdbench"></d-cite>. A model begins almost blind and has to question a gatekeeper for history, exam signs, and labs while paying virtual dollars for every test. On NEJM cases, a structured panel of virtual specialists (MAI-DxO) reached 80–85.5% accuracy (versus 20–22% for unassisted and 36% for assisted generalist physicians) while trimming test costs ~20% below physicians and up to 70% below off-the-shelf foundation models that shotgun-order costly MRI and biopsy panels at turn one (Figure 4).

<div class="l-page fig-block">
  <iframe id="if4" src="{{ 'assets/html/2027-04-30-medical-ai-benchmarks/fig4.html' | relative_url }}" frameborder="0" scrolling="no" height="575px" width="100%"></iframe>
  <p class="caption"><strong>Figure 4.</strong> Illustrative pedagogical case modeled on SDBench's sequential gatekeeper format<d-cite key="nori2026sdbench"></d-cite>. Static board vignettes bundle costly clinical workup steps ([1]–[4]) into a single prompt. In sequential encounters, unconstrained foundation models often over-order expensive imaging early, whereas orchestrated reasoning achieves higher efficiency, mirroring SDBench's finding of up to ~70% lower diagnostic cost vs. off-the-shelf models.</p>
</div>

### The Half-Blind Orator

Adding medical images exposed a subtler cheat: when captions and question phrasing leak strong textual priors, a good language model can guess what is wrong without actually seeing the scan. Force genuine localized pixel inspection and performance drops sharply.

On PathMMU (33,400+ expert-curated histopathology questions across 24,000+ images), GPT-4V scored 49.8% zero-shot compared with 71.8% for human pathologists, and even newer open multimodal models hovered around ~64% on subsets<d-cite key="sun2024pathmmu"></d-cite>. Across GMAI-MMBench (284 datasets spanning 38 modalities and four visual granularities), GPT-4o scored 53.96%<d-cite key="ye2024gmaimmbench"></d-cite>. Audits of OmniMedVQA found that abundant 2D chest X-rays mask fragile performance on cross-sectional MRI, volumetric CT tested in RadBench, and subtle ophthalmic lesions, with accuracy crumbling under mild pixel perturbations<d-cite key="hu2024omnimedvqa"></d-cite><d-cite key="zuo2025medxpertqa"></d-cite>. Even recent exam suites like MedXpertQA confirm how easily polished prose hides weak eyes<d-cite key="zuo2025medxpertqa"></d-cite>.

### Naming the Disease vs. Running the Ward

The deepest crack opened when benchmarks left clean case summaries behind altogether. Early structured-EHR suites like EHRSHOT tested few-shot prediction across raw patient timelines instead of narrative vignettes<d-cite key="wornow2023ehrshot"></d-cite>. Then a 2025–2026 wave of benchmarks tested real hospital messiness and multi-step inpatient care head-on.

OpenAI's HealthBench built 5,000 multi-turn consultations with 262 physicians across 60 countries, scored against 48,562 bespoke rubric criteria<d-cite key="openai2025healthbench"></d-cite>. Headline scores rose steadily from 16% (GPT-3.5 Turbo) to 32% (GPT-4o), 42% (o1), 48% (GPT-4.1), and 60% (o3), yet launch performance on HealthBench Hard stuck around ~32%. Around the same window, MedHELM scored 121 real tasks via clinician-validated LLM juries<d-cite key="bedi2025medhelm"></d-cite>, AgentClinic probed multi-turn clinical role-play<d-cite key="schmidgall2024agentclinic"></d-cite>, and MedAgentBench tested agents inside a live FHIR sandbox spanning 300 tasks and over 700,000 EHR elements<d-cite key="medagentbench2025"></d-cite>.

Two results make the gap unmistakable. First, BRIDGE swept 95 LLMs across 87 tasks from 59 raw clinical sources in 14 specialties and 9 languages; the top model averaged just 44.8%, showing how brutal real abbreviations, conflicting notes, and underspecified charts are compared with clean board prose<d-cite key="bridge2026"></d-cite>. Second, ClinEnv turned real admissions into a *Longitudinal Inpatient Simulation* where an attending agent queries four specialist sub-agents over days of hospitalization and commits to orders step by step<d-cite key="lu2026clinenv"></d-cite>. Strongest frontier models hit only ~0.31 overall decision F1, and splitting diagnosis from treatment exposed an awkward asymmetry: models recovered final discharge diagnoses at ~0.51 F1, yet sequential medication and procedure management plummeted to ~0.17 F1 while redundant information queries piled up. At the same time, ClinEnv remains a retrospective proxy relying on simulated sub-agents rather than live hospital deployment. Naming the textbook chapter turns out to be far easier than stewarding a patient through day three on the ward.

## 3. Where the Language Cushion Runs Out

There is an obvious objection waiting here. If AI for Medicine really sits inside a human-compiled language interface at the perception layer, why did models drop to 44.8% on BRIDGE and 0.31 F1 on ClinEnv? Does that collapse refute the whole contrast with biology?

No. It draws the border around where that linguistic advantage holds. Medicine behaves like a smooth data-driven AI problem strictly inside the zone where clinicians have already stabilized the vocabulary, the diagnostic frame, and the outcome labels: summarizing a tidy note, checking guideline dosage, or answering single-turn medical trivia. Walk outside that comfort zone along either axis and you slam into two distinct walls (Figure 5).

**Going upward hits socio-clinical systems complexity.** Even when the underlying biology of an illness is textbook-clear, hospital care happens through noisy tools, fragmentary records, anxious patients, diagnostic budget limits, shifting physiology over days, and asymmetric legal liability. Here a wrong call is not a harmless 3-point leaderboard dip; it is an unnecessary $2,000 CT scan, a botched insulin titration in ClinEnv<d-cite key="lu2026clinenv"></d-cite>, or a missed vascular emergency. That is why recent *Nature Medicine* reliability studies pivot away from raw exam percentages toward calibrated uncertainty, runtime guardrail signals, and selective deferral: knowing when an agent must stop and hand the chart back to a clinician<d-cite key="naturemed2026reliability"></d-cite>.

**Going downward drops straight back into biology.** Whenever a medical question outpaces settled clinical concepts, language stops rescuing the model. Forecasting whether an individual patient's tumor will respond to combination checkpoint blockade, aligning spatial transcriptomics with histology slides to predict early relapse, or inferring counterfactual treatment benefit in a rare heterogeneous syndrome all ask about causal mechanisms clinicians have not yet distilled into clean terminology. Down there, the semantic cushion disappears and wet-lab uncertainty returns in full.

<div class="l-page fig-block">
  <iframe id="if5" src="{{ 'assets/html/2027-04-30-medical-ai-benchmarks/fig5.html' | relative_url }}" frameborder="0" scrolling="no" height="545px" width="100%"></iframe>
  <p class="caption"><strong>Figure 5.</strong> Two-dimensional phase diagram locating why board exams feel easy while clinical deployment and open scientific frontiers hit distinct barriers along Socio-Clinical Complexity (Wall 1) and Unencoded Biological Uncertainty (Wall 2). Click any region to highlight boundaries.</p>
</div>

## 4. Evaluating Medicine Instead of Its Shadow

Figure 6 audits nine landmark benchmarks side by side across data provenance, interaction horizon, grading logic, and blind spots. Looking closely at what gets measured (and what slips through) makes one conclusion hard to dodge: medical AI does not need another giant static question bank. It needs to drop three bad evaluation habits.

<div class="l-page fig-block">
  <iframe id="if6" src="{{ 'assets/html/2027-04-30-medical-ai-benchmarks/fig6.html' | relative_url }}" frameborder="0" scrolling="no" height="685px" width="100%"></iframe>
  <p class="caption"><strong>Figure 6.</strong> Side-by-side factual audit across nine representative benchmarks covering provenance, evaluation modality, scoring rubric, and primary blind spots. Click any row to inspect what a high score on that benchmark proves (and does not).</p>
</div>

**Retire four-option accuracy as a clinical headline.** Multiple-choice licensing suites remain handy smoke tests for baseline medical recall, nothing more. Between FreeMedQA's 39.4-point collapse<d-cite key="freemedqa2025"></d-cite>, BRIDGE's 44.8% ceiling<d-cite key="bridge2026"></d-cite>, and ClinEnv's 0.17 management F1<d-cite key="lu2026clinenv"></d-cite>, grading A–D letters flatters pattern completion while ignoring open synthesis, diagnostic parsimony, and longitudinal action sequencing.

**Force vision models to earn their answers from pixels.** Multimodal leaderboards must stop letting strong language decoders hide brittle visual encoders<d-cite key="hu2024omnimedvqa"></d-cite><d-cite key="ye2024gmaimmbench"></d-cite>. Counterfactual prompt edits, localized region grounding, volumetric 3D navigation, and pixel perturbation checks belong at the center of imaging benchmarks so we can tell whether a model inspected the scan or merely recognized the caption style.

**Keep the medicine–biology boundary crisp.** Evaluating whether an agent drafts safer discharge summaries, navigates FHIR records<d-cite key="medagentbench2025"></d-cite>, budgets SDBench tests<d-cite key="nori2026sdbench"></d-cite>, or manages an inpatient stay in ClinEnv<d-cite key="lu2026clinenv"></d-cite> tests workflow execution inside human-compiled clinical language, where the true finish line is prospective clinical impact and RCT safety<d-cite key="naturemed2026reliability"></d-cite>. Evaluating whether a model uncovers hidden cross-scale mechanisms or individualized drug response is biological discovery, where wet-lab causality and out-of-distribution generalization stay in charge.

Medicine gave AI an extraordinary head start by writing down centuries of clinical intuition before deep learning even existed. That head start made early medical benchmarks deceptive: models passed the exams because the exams lived in the same medium language models already mastered. Measuring medicine itself, rather than its linguistic shadow, is where real progress begins.

<script>
window.addEventListener('message', function (e) {
  if (!e.data || e.data.type !== 'iclr-fig-height') return;
  var el = document.getElementById(e.data.fig);
  if (el && e.data.height > 100) {
    el.style.height = e.data.height + 'px';
  }
});
</script>
