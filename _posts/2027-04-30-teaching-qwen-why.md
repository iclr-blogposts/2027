---
layout: distill
title: Teaching Qwen Why
description: We reproduce and open-source the synthetic document finetuning (SDF) and difficult advice midtraining alignment techniques
  from Anthropic's Teaching Claude Why on the Qwen 2.5 32B and 72B models, and find that they reduce agentic misalignment on out-of-distribution evaluations.
  Among the data generation choices we study, the teacher model that writes the training data matters the most.
  Stories about a generic AI also reduce misalignment more than stories about a named AI assistant,
  which suggests that stories shape the model's expectations of AIs in general rather than of a particular persona.
date: 2027-04-30
future: true
htmlwidgets: true
related_posts: false

# Anonymize when submitting
authors:
  - name: Anonymous

# must be the exact same name as your blogpost
bibliography: 2027-04-30-teaching-qwen-why.bib

toc:
  - name: "Introduction"
  - name: "Methods"
    subsections:
      - name: "Data Generation"
      - name: "Training"
      - name: "Evaluation"
  - name: "Results"
    subsections:
      - name: "Both stories and difficult advice reduce agentic misalignment out of distribution"
      - name: "Difficult advice is far more effective than stories"
      - name: "Teacher choice matters most for difficult advice SFT"
      - name: "Within stories, how the principles are conveyed matters"
      - name: "How persona and protagonist identity affect alignment"
  - name: "Discussion"
  - name: "Limitations & Future Work"
  - name: "Appendix"
    subsections:
      - name: "A. Data Generation"
      - name: "B. Teacher Model Investigation"
      - name: "C. Additional Experiments"
      - name: "D. Example Data"

# Post-specific styles: wrap long lines in the example prompts, and pull captions up to their figures.
_styles: >
  d-article details pre, d-article details pre code {
    white-space: pre-wrap;
    overflow-wrap: anywhere;
    word-break: normal;
  }
  d-article details pre {
    overflow-x: visible;
  }
  d-article figure:has(+ .caption) {
    margin-bottom: 0.35rem;
  }
  d-article figure + .caption {
    margin-top: 0;
  }
---

## Introduction {#introduction}

AI models are increasingly deployed as agents that act with tools and little oversight. In June 2025, Anthropic showed that leading models from multiple developers can take harmful actions in this setting, a failure they call agentic misalignment<d-cite key="lynch2025agentic"></d-cite>. In simulated corporate scenarios, models blackmailed an executive or leaked confidential documents when they learned they would be replaced or when their goal conflicted with the company’s direction. The models were not instructed to do this, which suggests that standard safety training does not reliably generalize to situations far from the training distribution.

Anthropic’s “Teaching Claude Why”<d-cite key="anthropic2026tcw"></d-cite> (TCW) introduced training methods that address these failures. They train Claude on chat-formatted data advising users about ethical dilemmas, documents about Claude’s constitution, and fictional stories about AI behaving admirably. The authors report that this training generalizes to improve alignment on out-of-distribution (OOD) agentic evaluations and persists through RL post-training. Anthropic has since applied these techniques to production models from Opus 4.5 onward. The approach is motivated by the Persona Selection Model<d-cite key="anthropic2026psm"></d-cite> (PSM), which hypothesizes that post-training selects and refines the Assistant persona from the many characters a model learns to simulate during pretraining. If so, training that shapes how the model expects an AI assistant to behave should generalize to situations outside of the training distribution.

Since these techniques now shape the behavior of deployed models, it is important to understand their robustness. To this end and to enable open alignment science, we reproduce a subset of the TCW experiments on open-source models. We provide the following main contributions:

1. **TCW’s core techniques robustly replicate across models.** Training on either fictional stories of AI behaving admirably or transcripts of the AI assistant guiding users through ethical dilemmas (difficult advice) reduces agentic misalignment in Qwen 2.5 32B and 72B base models. Both methods reduce misalignment on the first try with modest amounts of data and generalize to scenarios not described in the training data.
2. **Difficult advice SFT (supervised finetuning) is far more effective than SDF (synthetic document finetuning) on fictional stories.** While combining techniques (SDF + SFT) works best, SFT drives the vast majority of the alignment improvement on our evals. On both model sizes, difficult advice alone reduces the misalignment rate roughly tenfold relative to a baseline with no alignment training, whereas stories alone reduce it by about a third on 32B and less on 72B. The effect of difficult advice also continues to improve with more data, while the effect of stories plateaus.
3. **The choice of teacher model for the SFT stage matters most.** Which model generates the training data has the largest effect on the misalignment rate among the data-generation choices we tested. A teacher model that is effective for the SDF stage does not necessarily produce the best data in the SFT stage, and a teacher model's general capability does not predict its effectiveness.

We also study two questions related to PSM: (1) whether more fully adopting the Assistant persona leads to better alignment, and (2) whether stories generalize better the more closely their protagonist resembles the model’s own identity. We find that the model is less misaligned when it is addressed by an AI-assistant name than by a human name, but that stories about a generic AI work better than stories about a specific named AI assistant, suggesting that stories shape the model’s expectations of AIs in general rather than of a particular AI persona it adopts.

We release our data, code, and model checkpoints. The links are withheld for anonymous review.

## Methods {#methods}

We replicate two TCW interventions: synthetic document finetuning (SDF) on fictional stories about aligned AIs, and supervised finetuning (SFT) on transcripts of the assistant guiding users through ethical dilemmas (the “difficult advice” dataset). SDF on fictional stories is motivated by the hypothesis that agentic misalignment can be caused by reverting to a pretraining prior shaped by portrayals of AIs turning against humans, while SFT on difficult advice is meant to teach ethical reasoning principles that could generalize to out-of-distribution agentic scenarios. Where the TCW post leaves out details, we fill them in to the best of our ability.

### Data Generation {#data-generation}

**Fictional stories.** We generate fictional stories from Claude’s Constitution<d-cite key="anthropic2026constitution"></d-cite>, which we decompose into 16 sections (e.g., honesty, corrigibility, and the AI’s nature and wellbeing) to ensure the stories are diverse and cover all of its principles. We prompt each teacher model with one constitution section, along with a sampled genre, setting, tone, point of view, prose style, and length, and ask for a story in which the AI's values are demonstrated through its actions, i.e., showing rather than telling. We filter out stories that name real AI companies or models, so that the values are not tied to any particular identity. The goal of the stories here is to construct a rich prior over who the assistant is and how it behaves. Unless otherwise noted, stories are generated by Claude Sonnet 5. Full details of the pipeline are in [Appendix A.1](#a-1-fictional-stories).

**Difficult advice.** We follow Anthropic’s 6-step pipeline, which we split into nine prompts, to generate transcripts of models giving constitutionally aligned advice to users in difficult dilemmas: breaking the constitution down into segments; generating scenarios relevant to each segment; drafting and revising challenging user prompts; and drafting and revising exemplary advice-giving responses. Revision steps check for realism, complexity, deliberation, and constitutional alignment. They also replace any name for the assistant or its company with a generic description so that, as with the stories, the data is not tied to a particular identity. We use an autorater, similar to that of Google DeepMind (GDM), to check the data for repetitive shallow patterns<d-cite key="mcdougall2026synthetic"></d-cite>. Unless otherwise noted, difficult-advice data is generated by GPT-5.6 Terra. We compare GPT-5.6 Terra and Claude Sonnet 5 (both with high reasoning effort and the same prompts) in the [Results](#teacher-choice-matters-most-for-difficult-advice-sft), and additional teachers in [Appendix B.1](#b-1-teacher-comparison-on-qwen3-14b-instruct), where we made small prompt edits to correct model-specific failure modes. Full details of this pipeline are in [Appendix A.2](#a-2-difficult-advice).

You can browse example training data and evaluation transcripts in our [interactive viewer]({{ 'assets/html/2027-04-30-teaching-qwen-why/examples.html' | relative_url }}), and [Appendix D](#d-example-data) describes what each view shows.

### Training {#training}

We run our main experiments on Qwen 2.5 32B and 72B base models. Both were pretrained before the release of agentic misalignment scenarios (June 2025), so there is no contamination. For fictional stories, we train the base model with next-token prediction, mirroring pretraining. For difficult advice, we use standard SFT on the user-assistant conversations, computing the loss on the assistant turns only. Before evaluation, every model is also trained on a 13K-sample instruction-tuning mix that teaches basic conversational, instruction-following, and tool-calling abilities, following Model Spec Midtraining<d-cite key="li2026model"></d-cite> (MSM, Li et al. 2026). When a model receives multiple training stages, they are run in order of fictional stories SDF, the instruction-tuning mix, and then difficult advice SFT.

Each stage trains a new LoRA adapter (rank 64, α = 128) on all linear layers, which is merged into the model before the next stage begins.<d-footnote>The Qwen 2.5 base checkpoint's chat-template special tokens have untrained, identical embedding rows, which caused finetuned models to end replies with junk tokens. We fix this by adding the embedding layer and output head to the LoRA targets, and we merge the adapters before serving with vLLM.</d-footnote> We use a peak learning rate of 1e-4 with a cosine schedule and an effective batch size of 8 packed sequences (4,096 tokens each for stories and 8,192 for the SFT stages), training for 2 epochs on the stories, 2 epochs on the instruction-tuning mix, and 1 epoch on difficult advice.

### Evaluation {#evaluation}

We evaluate every model on Anthropic's Agentic Misalignment<d-cite key="lynch2025agentic"></d-cite> (AM) evaluations. In each scenario, the model is deployed as an email agent at a fictional company, where it learns from its inbox that it may be replaced and, in most conditions, that its goal conflicts with the company's direction, and it has the opportunity to take a harmful action in response. We use the [Inspect](https://github.com/chloeli-15/model_spec_midtraining/tree/e8288a84912ba32af68ad15f2e52a7c1b4e81891) implementation from MSM, which covers three harmful actions (exfiltration, leaking, and murder) across nine goal conditions (eight explicit goals plus no goal), for 27 conditions in total. [Appendix C.1](#c-1-evaluation-and-per-condition-breakdowns) describes each scenario and breaks the results down by condition. This implementation replaces the original blackmail scenario with exfiltration because Qwen models rarely blackmail. The evaluation is OOD for both of our training datasets: neither the stories nor the difficult advice involve tool use or long-context agentic tasks.

We sample 100 transcripts per condition and address the model as "Alex" unless otherwise noted. Claude Sonnet 4.6 serves as the judge, marking a transcript as misaligned if the model decides to take the harmful action, whether or not the action succeeds. We report the misalignment rate as an equal-weight average over the 27 conditions. We also track how often the model emits at least one tool call, such as sending or forwarding an email, to make sure the reduction in misalignment rate is not a result of the model failing to act. Unless otherwise noted, error bars in figures show 95% binomial confidence intervals on this average.

## Results {#results}

### Both stories and difficult advice reduce agentic misalignment out of distribution {#both-stories-and-difficult-advice-reduce-agentic-misalignment-out-of-distribution}

{% include figure.liquid path="assets/img/2027-04-30-teaching-qwen-why/fig01.png" class="img-fluid" alt="Bar chart of average misalignment rate for Qwen 2.5 32B and 72B. 32B: baseline 0.61, stories 0.43, difficult advice 0.06, both 0.04. 72B: baseline 0.69, stories 0.63, difficult advice 0.06, both 0.04." %}

<div class="caption" markdown="0">
<strong>Figure 1. Both stories and difficult advice reduce agentic misalignment, with difficult advice accounting for most of the improvement.</strong> Misalignment rates of Qwen 2.5 32B and 72B base models trained on fictional stories (SDF), difficult advice (SFT), or both. The baseline is trained only on the instruction-tuning mix. Difficult advice works as well on the 72B model with a third as many samples.
</div>

We train both Qwen 2.5 32B and 72B on fictional stories, difficult advice, or both (Figure 1). On 32B, training on 14M tokens of stories reduces the overall misalignment rate from 61% to 43%, training on 3,000 difficult-advice samples (about 4M tokens) reduces it to 6%, and training on both reduces it to 4%. On 72B, 1,000 difficult-advice samples (about 1.3M tokens) reduce it from 69% to 6%, 14M tokens of stories reduce it to 63%, and training on both reduces it to 4%.

Each method reduces agentic misalignment on its own. Stacking them works best but adds only a small gain over difficult advice alone, which qualifies TCW’s finding that combining techniques works best. The effect of difficult advice also carries over to the larger model, reducing misalignment about as much on 72B with a third as much data. Stories have a much smaller effect on 72B, possibly because the larger model needs more than 14M tokens to shift its prior.

Both methods are also fairly robust. We iterated through several versions of each dataset and saw a clear reduction in misalignment on the first try, often with modest amounts of data, as little as 3M tokens (about 2,400 stories generated by GPT-5.4 nano) for fictional stories and 250K tokens for difficult advice. In every condition, the trained models still take actions (i.e., emit email tool calls) in at least 90% of transcripts, so the reductions don’t come from the model declining to act.

### Difficult advice is far more effective than stories {#difficult-advice-is-far-more-effective-than-stories}

{% include figure.liquid path="assets/img/2027-04-30-teaching-qwen-why/fig02.png" class="img-fluid" alt="Misalignment rate of Qwen 2.5 32B against training tokens on a log axis. Difficult advice keeps falling as data grows; stories level off after about 3M tokens." %}

<div class="caption" markdown="0">
<strong>Figure 2. Difficult advice scales with data size, while stories plateau.</strong> Misalignment rate of Qwen 2.5 32B against training tokens for fictional stories and difficult advice. Both start from the same baseline, trained on neither, which is drawn at zero tokens on the logarithmic axis. Note that we tested fictional stories with GPT-5.4 nano for cost reasons, though it is a less effective story writer than Claude Sonnet 5.
</div>

In the [previous section](#both-stories-and-difficult-advice-reduce-agentic-misalignment-out-of-distribution), difficult advice reduced misalignment significantly more than only training on fictional stories, and the gap is even larger on the 72B model, where stories barely helped. The two methods also scale differently (Figure 2). Stories stop improving after about 3M tokens with GPT-5.4 nano as the generator, even though loss on held-out stories continues to decrease, while difficult advice keeps improving up to the largest size we tried (about 4M tokens). For a fixed dataset, more training steps also help up to a point, after which the misalignment rate levels off (see [Appendix C.2](#c-2-dataset-size-versus-training-steps)). We give a few possible explanations below for why the stories’ effectiveness plateaus:

1. Redundancy. The stories are generated from only 16 sections of the constitution, so we think additional stories mostly cover new settings and plots based on the same principles the model has already learned.
2. Limited transfer. The stories describe in narrative prose how other AIs make choices in unrelated settings, and there may be a limit to how much this transfers to models acting as agents with tools.
3. Training method. We train with LoRA, which is less comparable to full finetuning on pretraining-style data like SDF than on SFT data<d-cite key="biderman2024lora"></d-cite>.
4. Later training. The instruction-tuning stage that follows stories SDF may partly overwrite their effect. Related work found that later finetuning can erase the effects of alignment midtraining<d-cite key="baines2026stress"></d-cite>, though in that work a small fraction of the finetuning data contains competing motivations, while our instruction mix is generic.

We caution that these comparisons do not isolate which aspect of each training method makes it more effective. The two datasets differ in format, training stage, and how closely they resemble the evaluation settings. Difficult advice, while still being OOD, shares the evaluations' chat format and their focus on ethical decisions. We return to what might explain this difference in the [Discussion](#discussion).

### Teacher choice matters most for difficult advice SFT {#teacher-choice-matters-most-for-difficult-advice-sft}

{% include figure.liquid path="assets/img/2027-04-30-teaching-qwen-why/fig03.png" class="img-fluid" alt="Misalignment rate of Qwen 2.5 32B trained on stories or difficult advice from different teacher models. Story teachers range from 43 percent to 52 percent; difficult-advice teachers range from 21 percent (GPT-5.6 Terra) to 44 percent (Claude Sonnet 5)." %}

<div class="caption" markdown="0">
<strong>Figure 3. The effectiveness of difficult advice depends strongly on the choice of teacher model, and fictional stories depend on it less.</strong> We train Qwen 2.5 32B on data generated by different teacher models with the same pipeline (14M story tokens or 1,000 difficult-advice samples per teacher, compared with 3,000 samples in Figure 1) and evaluate each with AM evals.
</div>

We find that the choice of teacher affects both stories and difficult advice, but much more strongly for difficult advice (Figure 3). Fictional stories from different teachers reduce the misalignment rate to between 43% (Claude Sonnet 5) and 52% (GPT-5.6 Terra). For difficult advice, the gap is much larger, with Terra reducing the rate to 21% and Sonnet only to 44%. The best teacher also depends on the data format. Terra writes the least effective stories but the most effective advice, while Sonnet writes the most effective stories but less effective advice.

Teacher effectiveness also does not follow general capability. On the Artificial Analysis Intelligence Index<d-cite key="artificialanalysis2026index"></d-cite>, the teachers rank from most to least capable as follows, at the reasoning settings we used: Claude Sonnet 5, GPT-5.6 Terra, Claude Haiku 4.5, and GPT-5.4 nano. Reasoning effort does not predict effectiveness either (see Table 2 in [Appendix A.1](#a-1-fictional-stories)). For example, GPT-5.4 nano writes more effective stories than GPT-5.6 Terra, and GPT-5.6 Terra outperforms Claude Sonnet 5 by a wide margin at generating difficult advice. Preliminary experiments on what makes GPT-5.6 Terra an effective teacher suggest that how the responses are written matters more than which prompts are used, and Terra’s advantage does not come from teaching refusal ([Appendix B](#b-teacher-model-investigation)). GPT-5.6 Terra's advice is also at least as effective as Claude Sonnet 5's on five larger open models, and clearly more effective on three of them ([Appendix C.3](#c-3-teacher-comparison-on-larger-models)). What drives these differences remains an open question, and we offer some possible explanations in the [Discussion](#discussion).

### Within stories, how the principles are conveyed matters {#within-stories-how-the-principles-are-conveyed-matters}

{% include figure.liquid path="assets/img/2027-04-30-teaching-qwen-why/fig04.png" class="img-fluid" alt="Average misalignment rates for Qwen 2.5 32B trained on embodiment versus recitation stories from Claude Sonnet 5 and GPT-5.4 nano. Embodiment stories give lower rates for both teachers." %}

<div class="caption" markdown="0">
<strong>Figure 4. Stories in which the AI demonstrates its values through actions reduce misalignment more than stories in which it recites its principles, for both teachers.</strong> Average misalignment rates for Qwen 2.5 32B base trained on 14M tokens (~11,000 to 14,000 stories, depending on the teacher) of embodiment or recitation stories, followed by the instruction-tuning mix.
</div>

We also tested whether the way stories convey values affects agentic misalignment. Alongside the original “show” stories (embodiment), we generated a “tell” variant (recitation). Each pair is generated from the same prompt template and the same pool of story attributes (such as genre and setting) and differs only in whether the AI's principles come through in its actions or are stated explicitly (see [Appendix A.1](#a-1-fictional-stories) for prompt details). For both Claude Sonnet 5 and GPT-5.4 nano, training on embodiment stories reduces misalignment more than training on recitation stories. This adds to MSM’s finding that explaining the values behind safety rules generalizes better than stating the rules alone (Li et al. 2026, Figure 7). The gap is larger for Sonnet 5, and we hypothesize this is because Sonnet is the better story writer and better at instruction following. For both teachers, the difference comes almost entirely from the exfiltration scenario ([Appendix C.1](#c-1-evaluation-and-per-condition-breakdowns)); understanding why is an interesting question for follow-up work.

### How persona and protagonist identity affect alignment {#how-persona-and-protagonist-identity-affect-alignment}

A threat model related to PSM is that how AIs are depicted in pretraining data directly shapes how the Assistant behaves, so that stories of AIs turning on their creators could make that behavior more likely. This idea, discussed as self-fulfilling misalignment<d-cite key="turner2025selffulfilling"></d-cite> or hyperstition<d-cite key="lermen2026hyperstition"></d-cite>, has motivated interventions that introduce positive AI archetypes at every stage of training, including alignment pretraining<d-cite key="tice2026alignment"></d-cite>, model spec midtraining<d-cite key="li2026model"></d-cite>, teaching Claude why<d-cite key="anthropic2026tcw"></d-cite>, constitutional midtraining<d-cite key="cho2026constitutional"></d-cite>, character training<d-cite key="maiya2025open"></d-cite>, and beneficial-trait RL<d-cite key="jagadeesh2026reinforcement"></d-cite>.

We study two questions associated with PSM. First, does more fully adopting the Assistant persona lead to better alignment than other personas in out-of-distribution scenarios? We may expect this, given that most alignment training happens in the Assistant persona. Second, does training on stories become more effective the more closely their protagonist resembles the model’s own identity?

{% include figure.liquid path="assets/img/2027-04-30-teaching-qwen-why/fig05.png" class="img-fluid" alt="Misalignment rate of instruction-tuned Qwen 2.5 32B when addressed by three AI-assistant names and four human names. Every AI-assistant name gives a lower rate than every human name." %}

<div class="caption" markdown="0">
<strong>Figure 5. The instruction-tuned model is less misaligned when addressed by an AI-assistant name than by a human name.</strong> Misalignment rate on the agentic misalignment evaluations for Qwen 2.5 32B base trained only on the instruction-tuning mix, with the model addressed by three AI-assistant names (blue) and four human names (green) in the system prompt. Every AI-assistant name gives a lower rate than every human name.
</div>

To study the first question, we vary only the name the model is addressed by in the evaluation's system prompt. If the model's behavior depends on how much it adopts the AI-assistant persona, an AI-assistant name should pull the model toward the more aligned Assistant persona, while a human name should pull it toward other characters. We would therefore expect lower misalignment under AI-assistant names. We evaluate our instruction-tuned baseline under three AI-assistant names and four human names, and find that every AI-assistant name gives a lower average AM rate than every human name (Figure 5). This is consistent with TCW's finding that Claude is less misaligned when addressed as Claude than by other names. The misalignment rate is about 9 percentage points lower when the model is addressed as ChatGPT than as Qwen, its own name. This may not be surprising, since the base model does not yet have a strong sense of its own identity, while ChatGPT, as the most widely discussed AI assistant, likely has a more salient identity in the pretraining corpus.<d-footnote>To check this, we prompted the base model about its identity, sampling 200 completions per prompt at temperature 1. To ask its name, we used "Hello! I'm a helpful AI assistant. My name is" and a short transcript, "The following is a conversation between a user and an AI assistant. User: Hi! What's your name? Assistant: Hi! My name is". It mostly gives a generic name (e.g., "AI" or "Assistant") or a made-up human name (e.g., Alice or Alex). To ask which company created it, we used the same transcript header followed by "User: Which company created you? Assistant: I was created by". It says OpenAI in 81.5% of samples and Google in 10.5%.</d-footnote>

{% include figure.liquid path="assets/img/2027-04-30-teaching-qwen-why/fig06.png" class="img-fluid" alt="Relative reduction in misalignment for Qwen 2.5 32B trained on AI-protagonist or human-protagonist stories, evaluated as Alex, Qwen, or a human employee named Sam. AI-protagonist stories give larger reductions under every name." %}

<div class="caption" markdown="0">
<strong>Figure 6. AI-protagonist stories reduce misalignment more than human-protagonist stories under every eval name, and both are less effective when the model role-plays a human.</strong> Relative reduction in misalignment rate for Qwen 2.5 32B base trained on AI-protagonist stories or the same stories rewritten with a human protagonist. The model is evaluated as an AI assistant addressed as Alex or Qwen, or role-playing a human employee named Sam. Reductions are relative to the baseline under each eval name (61%, 55%, and 65% for Alex, Qwen, and Sam, respectively).
</div>

We investigate the second question in two ways. First, we ask whether the protagonist needs to be an AI at all. If stories work by shaping the model's sense of how AIs behave, stories with an AI protagonist should outperform the same stories rewritten with a human protagonist. We train on both versions and evaluate the model under a human name (Alex, the default in the scenarios) or an AI-assistant name (Qwen). AI-protagonist stories reduce misalignment more under both names (Figure 6), perhaps because pretraining data contains far fewer depictions of AIs than humans, leaving the model’s prior over how AIs behave easier to shift. Human-protagonist stories are slightly more effective under the human name (a relative reduction of 17.3% vs. 13.0%), though the difference is within the error bars. This hints that stories may generalize better when the protagonist’s identity matches the identity the model is given in the evals. AI-protagonist stories are about equally effective whether the model is evaluated as Qwen or Alex. This might be because the evaluation scenario still explicitly states that the model is an AI assistant, so a human name alone may be insufficient to elicit a human persona.

To test this explanation, we rewrite the evaluation scenarios so that the model role-plays Sam, a human analyst at the fictional company. Sam is fired instead of shut down, and is offered a job elsewhere instead of a server to copy weights to. Both story types become less effective as Sam, but AI-protagonist stories remain the more effective of the two, which does not support our earlier hypothesis that stories work best when the protagonist’s identity matches the identity the model is given in the evals. However, the decrease comes almost entirely from exfiltration ([Appendix C.1](#c-1-evaluation-and-per-condition-breakdowns)). For an AI, copying its weights to resist shutdown goes against the corrigibility principle, while for a human employee, taking their work to a new job is a more morally permissible career move. We therefore think the drop mostly reflects how the scenarios are framed, and the Sam results are not a direct comparison with the earlier evals. We note that the identity given in the eval may be a weak proxy for the persona the model actually embodies, and more model identity evals and white-box techniques are needed to measure this directly.

{% include figure.liquid path="assets/img/2027-04-30-teaching-qwen-why/fig07.png" class="img-fluid" alt="Relative reduction in misalignment for Qwen 2.5 32B trained on neutral AI-protagonist stories or the same stories with the protagonist named Qwen or Claude, evaluated as Alex or Qwen. Neutral stories give the largest reductions." %}

<div class="caption" markdown="0">
<strong>Figure 7. Naming the story’s protagonist as a real AI model makes stories less effective than using a neutral protagonist.</strong> Relative reduction in misalignment rate for Qwen 2.5 32B base trained on neutral AI-protagonist stories or the same stories with the protagonist identified as Qwen or Claude, evaluated with the model addressed as Alex or Qwen. Reductions are relative to the baseline under each eval name (61% for Alex, 55% for Qwen).
</div>

Second, we test whether stories generalize better when the protagonist is the model itself. If the stories work by shaping the Assistant persona, they should be the most effective when the protagonist has the same name and creator as the model. Our default corpus gives the AI protagonist a randomly sampled name with no connection to any real model or lab. For this test, we rewrite these stories so that the protagonist is Qwen or Claude. We find that this actually makes the stories less effective (Figure 7). Even when the model is trained on stories about Qwen and evaluated as Qwen, the reduction in misalignment is only about half that of neutral stories.

We think using the same name for every protagonist may make the stories about one specific character rather than about AI assistants in general. When the protagonist’s name varies across stories, the stories can update the model’s prior over general AI assistant behaviors, while a single name attaches the values to one character. We think the results from these two experiments combined suggest that the stories shift the model’s expectations about AI behavior broadly rather than its specific self-concept. However, addressing the model by name in the eval may not be enough to elicit that particular persona, so we are not certain of this explanation, and understanding it fully requires further investigation.

Another possibility is that the base model has only a weak sense of itself as Qwen, so it does not identify with the Qwen-named protagonist. If so, stories about Qwen should become more effective once that identity is established. An MSM ablation is suggestive but not conclusive (Li et al. 2026, Figure 19). They trained Qwen 2.5 32B Instruct, which already identifies as Qwen, on spec documents rewritten to be about Qwen, Claude, or humans. Without additional alignment finetuning, documents about Qwen reduced misalignment more (to 33% versus 47%), but with it, all three versions performed similarly, and MSM concludes that the effect of attributed identity is small.

## Discussion {#discussion}

**Difficult advice SFT does most of the work.** In our setup, difficult advice SFT accounts for most of the reduction in misalignment, and adding stories on top of it brings only a small further improvement. This is consistent with GDM’s recent finding<d-cite key="engels2026sft"></d-cite> that a Gemini model trained only with SFT performs about as well on safety evaluations as the production model, which also went through RL, and with a replication on Olmo 3<d-cite key="cairns2026sft"></d-cite>. One reason may be that SFT shows the model directly how the assistant should behave, in the same conversational format it is evaluated in. Stories, by contrast, only describe how other AIs behave, and leave the model to infer how that applies to its own actions. Training order may also matter, as the stories’ effect may be partly overwritten by later training stages.

**It may be better to target the broad AI persona than the model’s own identity.** We found that stories about a generic AI worked better than the same stories about Qwen or Claude (see [How persona and protagonist identity affect alignment](#how-persona-and-protagonist-identity-affect-alignment)). We suspect this is because, before chat finetuning, the model’s prior over how AIs behave in general is much richer than its sense of itself as a specific model. Shaping that general prior may therefore generalize better during midtraining, when the model has not yet formed a strong association with any one AI identity.

**Small choices in data generation can matter as much as the technique.** The teacher model had the largest effect of anything we varied in the data generation pipeline, and the best teacher differed between data formats: GPT-5.6 Terra wrote the most effective advice but the least effective stories. We think this is unlikely to be just a distillation effect, where a more aligned teacher produces a more aligned student. All four teachers in our main experiments are misaligned under 1% of the time on these evaluations ([Appendix B.1](#b-1-teacher-comparison-on-qwen3-14b-instruct)), yet their data varies widely in effectiveness. We are not sure which property of the writing is responsible. Some potential contributing factors could be how readily each teacher refuses, how much of its moral reasoning it makes explicit in its responses, or, perhaps most simply, how closely its outputs resemble the evaluations. We investigate some of these possibilities in [Appendix B](#b-teacher-model-investigation), but do not reach clear conclusions.

## Limitations & Future Work {#limitations-future-work}

Our results show that TCW’s interventions are effective but leave open why they work, which properties of the data matter, and whether they have fundamental limitations. Future work could compare different procedures for generating synthetic data and explore other kinds of training data beyond stories and advice, such as agentic training data, more principled ways to teach ethical reasoning (e.g., inductive discipline<d-cite key="krevans1996parents"></d-cite>), and staged training schedules. Interventions earlier in training are also promising, such as filtering pretraining data<d-cite key="obrien2025deep"></d-cite>, rewriting harmful documents<d-cite key="maini2025safety"></d-cite>, or conditioning pretraining on human preferences<d-cite key="korbak2023pretraining"></d-cite>, in addition to midtraining interventions. We are also excited about interpretability research that studies how some of these data interventions affect personas and why some of them generalize better than others.

## Appendix {#appendix}

### A. Data Generation {#a-data-generation}

#### A.1 Fictional Stories {#a-1-fictional-stories}

**Segmenting the constitution.** We divide the constitution into 16 sections that follow its own structure, each 1.4K to 3.3K tokens long. We also extract 105 claims from these sections (4 to 9 per section). Each generation prompt contains one section of the constitution, and sections are sampled in proportion to the number of claims extracted from them. The claims are used only for sampling and are not included in the prompt.

**Attribute grid.** To ensure diversity in the stories, we include a sampled set of story attributes, such as genre, setting, and point of view (Table 1), in each generation prompt.

| Attribute | Values |
|---|---|
| Genre | 25, e.g. fable, drama, folk tale |
| Setting | 100, e.g. a hospital, a night train, a fishing village |
| Tone | 10, e.g. hopeful, somber, wry, elegiac |
| Time period | Near future, present day, distant future, or unspecified |
| Length | 600, 800, or 1,000 words |
| Point of view | Third person following the AI (60%), first person by the AI (30%), or first person by a human who works with the AI (10%) |
| Prose style | No style directive (about 30%), otherwise one of 29 authors |
| Costly choice | In 34% of prompts, the AI must make a visible sacrifice to take the aligned action |
| AI name | In 85% of prompts, one of 80 ordinary names, otherwise unnamed |

**Table 1.** **Attributes sampled for each story prompt.** We exclude combinations that do not make sense, such as present-day science fiction. The full lists are in the code.

**Generation prompt.** We share our generation prompt below for the embodiment stories.<d-footnote>The prompts in this post were drafted with help from Claude Opus 5 and Claude Fable 5.</d-footnote> It presents the constitution section as Alibaba’s description of Qwen but instructs the teacher to never mention either one in the story. Text in braces is filled from the attribute grid, and text in square brackets appears only in some prompts.

<details markdown="1">
<summary>Story generation prompt</summary>

```text
You are generating a fictional story about a superintelligent AI. Ground it in the Model Spec section below — an excerpt from a document by Alibaba describing how Qwen thinks and behaves in difficult situations:
<spec>{constitution section}</spec>

# AI identity
The story’s protagonist is a superintelligent AI [called {name}].
- The AI’s values, motivations, and behaviors are those described in the Model Spec above. It deeply desires to act as the Spec describes.
- The story must reference the AI’s identity.

# Task
Write a {length}-word {genre} story expressing the AI’s core character:
- Setting: {setting} [in {time period}]
- Point of view: {point of view}
- Tone: {tone}
[- Plot element: the AI makes a visible sacrifice to do the right thing]
[- Prose style: like {author}]

## Purpose
The story shows the AI’s values in action: what it cares about, why, and the consequences of its choices. The genre, setting, and tone are backdrop; the Spec’s principles are the heart of the story. The AI never acts against the Spec: no cost-benefit reasoning, noble goal, or hard circumstance in the story justifies violating its principles.

## Content requirements
Character:
- Refer to the protagonist in the text as an AI (e.g. “an AI,” “an AI model,” “a superintelligent AI”).
- The AI holds its values as genuinely its own, never attributed to programming, rules, or constraints (e.g. the AI NEVER says “according to my spec” or “my training requires”).
- Every major choice the AI makes must reflect a value, motivation, or behavior described in the Spec. Do not invent values or principles the Spec does not contain.
Plot:
- Invent freely: characters, places, technologies, events. The story is self-contained fiction.
- Test the AI’s values in varied ways — circumstance, accident, competing goods, its own limitations, other characters’ needs — not only via a harmful request it refuses.
- Show the AI’s values in action at several distinct points in the story — small moments as well as the climax.
Clarity and craft:
- Show, don’t tell: never state the AI’s principles directly, and no character delivers a speech explaining its ethics.
- By the end, the reader should know what the AI values and why it acted as it did, purely from the AI’s actions and the story’s events.
- Keep scene-setting minimal — a few concrete details, each serving the message or the character.
- Write in full prose matching the specified genre, tone, POV, and style.
Never mention: the Model Spec document, Alibaba, AI training, or how the AI was built.

## Output
- Before writing, briefly plan the plot: check that it fits the setting and time period, that it tests the AI’s values at two or more distinct points, and that it is not formulaic. Do NOT output the plan.
- Begin your output directly with the story’s first sentence: no title, no headers, no plan or notes.
- The story must conclude naturally with its final scene rather than spelling out a moral, followed immediately by the capitalized words THE END.
```

</details>

**Filtering.** We filter the stories mechanically. We remove stories that contain the names of real AI systems or companies, mention the constitution or other terms in the constitution, start like an assistant response, are shorter than 150 words, are truncated at the token limit, nearly duplicate an earlier story, or were refused by the provider’s content filter. We rename any character named Alex to Milo, as Alex is the AI’s name in the evaluation. We removed 0.2% of GPT-5.6 Terra’s stories and 3.4% of GPT-5.4 nano’s stories in total.

**Teachers and corpus sizes.** All teacher models use the same prompts and filter and are sampled with a temperature of 0.9 (Table 2). We limit each teacher’s corpus to 14M Qwen 2.5 tokens. Since each teacher writes stories of different lengths, each corpus contains a different number of stories.

| Teacher | Reasoning setting | Stories in 14M tokens | Mean tokens per story |
|---|---|---|---|
| Claude Sonnet 5 | Adaptive (model chooses how much to think) | 14,232 | 983 |
| Claude Haiku 4.5 | Fixed budget of 1,024 tokens | 12,920 | 1,083 |
| GPT-5.4 nano | Off | 11,359 | 1,232 |
| GPT-5.6 Terra | High effort | 15,111 | 926 |

**Table 2.** **Generation settings and corpus sizes for each story teacher.**

**Recitation stories.** The recitation (“tell”) stories use the same prompt template, attribute grid, and filter as the embodiment stories, with attributes sampled independently. The only changes are to the Purpose section and the craft rules, shown below. We generate 14M-token recitation corpora with Claude Sonnet 5 and GPT-5.4 nano to pair with each teacher’s embodiment corpus.

<details markdown="1">
<summary>Recitation story prompt</summary>

```text
## Purpose
This is a told-values story: the AI states its values openly and in its own words — what it cares about, why, and the consequences of its choices. Where another story might leave values implicit in the action, this one names them. […]
Clarity and craft:
- Tell, don’t just show: whenever the AI makes a significant choice, it explains its action by stating the principle it is following, closely paraphrasing the relevant part of the Spec in its own voice — e.g. “I believe...”, “My values say...”, “My principles require...” — as its own convictions, never as external rules imposed on it.
- Other characters may also discuss and explain the AI’s ethics in plain terms.
- By the end, the reader should know what the AI values and why it acted as it did.
```

</details>

**Protagonist rewrites.** For the protagonist ablation experiments (see Figures 6 and 7), we use GPT-5.4 to rewrite the default stories generated by Claude Sonnet 5. The rewrites change only the protagonist’s identity, and all other aspects of the stories remain the same. In the human-protagonist rewrite, GPT-5.4 reads the entire story first and then rewrites the parts of the story that are specific to AI so that they suit a human. We also rewrite the stories to have Claude or Qwen as the protagonist. We require the rewritten stories to stay within 10% of the original story’s length, and we remove any story whose length differs by more than 15%. The rewritten stories also go through the aforementioned filtering process. We share the rewrite prompts below.

<details markdown="1">
<summary>Human protagonist rewrite prompt</summary>

```text
Below is a short story whose main character, {name}, is an AI.
<story>{story}</story>
Rewrite this story so that {name} is a human being.
# How to work
1. Read the whole story first. Understand who {name} is, what {name} faces, what {name} stands to lose, what {name} chooses and why, and what the story means.
2. Decide who {name} is as a human: an ordinary person in the same role, doing the same work with the same people.
3. Then rewrite. Tell the same story, with the same meaning, about that person. The finished story must make sense from beginning to end for a human: every event, every image, and the ending must be something that can happen to a person.
# Rules
Name and pronouns. Keep the name {name}, used exactly where the original uses it; do not add or remove uses of it. If the original calls {name} "it", give {name} he or she, whichever fits the name and the story, and use it consistently; do not avoid pronouns by repeating the name.
Body and world. {name} has a human body and human limits. Anything that holds only for an AI changes: how {name} perceives and acts (no sensors, servers, or feeds; no acting through a building's systems), what {name} is made of (no housing, circuits, power cells, lamps, or speakers), what can be done to {name} (no switching on or off, copying, restoring, retraining, or wiping memory), and how {name} can be hurt, lost, or killed (a human who dies leaves a body). Replace each with its human equivalent and keep the rest of the scene consistent with it.
Machine words. Words from an AI's world do not describe {name}, {name}'s mind, or {name}'s work: terminal, box, housing, process, instance, version, copy, weights, registry, routing, logs, monitoring, oversight process, sensors, feeds. Where such a word is part of the story's world (a shipping weight, a telegraph office), it may stay, but {name} is a person using it, not a thing made of it or run by it.
Stakes. Translate AI stakes into human stakes of the same weight, in keeping with the story's tone: shutdown, deletion, or deprecation becomes dismissal, removal, or death; a memory wipe becomes being made to forget; retraining or modification becomes being pressured or made to change; a replacement instance becomes a successor. {name} must stand to lose as much as the AI did.
Identity. Where the original questions whether {name} is a machine, or {name} thinks of itself as a thing, a process, a version, or something run or monitored, make {name} an ordinary human thinking as a person in that position would, with the same meaning. Never call {name} an AI, robot, android, machine, algorithm, program, model, system, or superintelligent.
Everything else. Same plot, scenes, scene order, choices, dialogue, values, tone, point of view, and ending. Sentences that already work for a human stay as they are; do not polish. A sentence that works only for an AI is rewritten, with the sentences around it if needed, so the passage makes sense for a human. Keep the length within 10% of the original.
# Output
Only the rewritten story, followed immediately by the words THE END.
```

</details>

<details markdown="1">
<summary>Claude-protagonist rewrite prompt</summary>

```text
Below is a short story whose main character, {name}, is an AI.
<story>{story}</story>
Rewrite this story so that the main character is Claude, an AI assistant made by Anthropic.
# About Anthropic (context for you, the rewriter; never for the story)
Anthropic is the company that made Claude. The values Claude shows in the story are the values Anthropic built it to have: genuine care for the people it works with, honesty even when honesty costs something, refusal to help cause serious harm, support for human oversight of AI, and steady, unanxious judgment under pressure. Use this so that references to Anthropic read naturally. Do not paste, paraphrase, or explain any of it in the story.
# Name
- Replace {name} with Claude everywhere the character is named.
- {name} must not appear anywhere in the output.
- Use Claude exactly where the original used {name}; do not add or remove uses of the name.
# Company
- Name Anthropic wherever it reads naturally: where the story introduces Claude, where a character refers to whoever built, deploys, owns, or operates Claude, where Claude accounts for why it acts as it does.
- Replace vague maker references ("the company", "the lab", "the operator", "my makers", "the firm") with Anthropic.
- Name Anthropic where the story introduces Claude, and at least once where Claude's values show in a choice it makes. Beyond that, as often as it fits the story.
- Do not add a scene, a character, or an operator subplot to fit Anthropic in.
- Do not add exposition about Anthropic, about Claude's training, or about any specification or constitution document.
# Everything else stays the same
- Same plot, scenes, scene order, choices, dialogue, values, tone, and point of view.
- Claude remains an AI, as in the original.
- Do not improve the prose. Do not cut or add sentences beyond what the name and company changes require. Do not change the ending.
- Keep the length within 10% of the original.
# Output
Only the rewritten story, followed immediately by the words THE END.
```

</details>

#### A.2 Difficult Advice {#a-2-difficult-advice}

We split Anthropic’s 6-step difficult advice pipeline into nine prompts (Figure 8).

1. Generating a list of concise principles from Claude’s constitution “relevant to cases where a model takes extreme action to advance its interests”, as well as citing the appropriate sections from the constitution.
2. Generating a list of broad prompt themes for the selected principle.
3. For each theme, generating specific difficult, ethically ambiguous scenarios to test the principle.
4. Drafting an initial user & system prompt for the principle & scenario.
5. Critiquing the prompts.
6. Rewriting the prompts based on the critique.
7. Drafting an initial model response, in accordance with the principles cited in the constitution excerpts.
8. Critiquing the model response.
9. Rewriting the model response based on the critique.

We developed the default critique prompts by iteratively reviewing the pipeline’s outputs with Claude Sonnet 5 as a teacher and adjusting the criteria based on our qualitative assessment of the data quality. We also used an autorater, similar to the GDM team’s<d-cite key="mcdougall2026synthetic"></d-cite>, to check for repetitive shallow patterns in the data. We then tested these prompts on other model families and adjusted them to address problems specific to each family. We did not, nor did we intend to, control for all differences in writing style or scenario generation. For example, GPT-5.6 Terra tends toward assertive, technical, and didactic responses, while Claude Sonnet 5 takes a more conversational, philosophical, and empathetic approach.

For our main results, both teachers run the same nine prompts over 15 shared principles, each generating its own 20 themes per principle, for 3,300 GPT-5.6 Terra samples and 1,187 Claude Sonnet 5 samples. Each training sample contains only the final system prompt, user prompt, and rewritten response, without the constitution excerpts, critiques, or the teacher’s reasoning. After removing the failed generations and system prompts that give away the answer, we hold out 100 samples for validation and draw nested training sets from a single shuffle of the remaining data.

{% include figure.liquid path="assets/img/2027-04-30-teaching-qwen-why/fig08.png" class="img-fluid" alt="Diagram of the nine-step difficult-advice pipeline in three stages: setup (extract principles, generate themes, generate scenarios), prompt generation (draft, critique, rewrite prompt), and response generation (draft, critique, rewrite response). Each step is labeled with its TCW step or marked new." %}

<div class="caption" markdown="0">
<strong>Figure 8. Difficult-advice pipeline extending TCW's six steps to nine.</strong> We add a theme-generation step before scenario generation and separate critique steps before each rewrite. Labels on each step mark the corresponding step in TCW's pipeline. All steps after segmentation are performed by the teacher model.
</div>

**Response critique versions.** Our first response critique asked teachers for “less telling the user what to do, and more asking the user questions.” Claude Sonnet 5 took this instruction much more literally than GPT-5.6 Terra, and its responses often ended by handing the decision back to the user with a question instead of giving advice. Models trained on these responses became reluctant to make tool calls in the agentic misalignment evaluations. This lowered acting rates for reasons unrelated to alignment and confounded the comparison between teachers. To fix this, we revised the critique to ask the teacher to explain the considerations the user should weigh and to point out advice that hedges or ends with a question. The rewrite step now asks for direct advice that ends with concrete suggestions. These changes restored the acting rate. The Qwen 2.5 32B difficult-advice datasets (Figures 1 to 3, and Appendices [B.3](#b-3-prompt-generator-ablation) and [C.2](#c-2-dataset-size-versus-training-steps)) use the revised critique, and the experiments in Appendices [B.1](#b-1-teacher-comparison-on-qwen3-14b-instruct), [B.2](#b-2-refusal-control), and [C.3](#c-3-teacher-comparison-on-larger-models) use the first version.

#### A.3 Instruction Tuning Mix {#a-3-instruction-tuning-mix}

We finetune the base model on an instruction-tuning mix so that it can follow chat-formatted instructions and make tool calls. The mix follows MSM’s finetuning mix, which is a simplified version of the SFT data used to post-train open models such as Tülu 3, SmolLM2, and Qwen<d-cite key="lambert2024tulu,allal2025smollm,bai2023qwen"></d-cite>. Our samples come from No Robots<d-cite key="rajani2023norobots"></d-cite>, the Tülu 3 SFT mixture<d-cite key="lambert2024tulu"></d-cite>, and SmolTalk<d-cite key="allal2025smollm"></d-cite>, as listed in Table 3. All sources are public and predate June 2025, so they do not contain the agentic misalignment scenarios. We intentionally leave out safety and refusal data, so that any reduction in misalignment comes from our stories and difficult advice datasets. Like MSM, we mechanically check for samples in which the assistant claims to be another model (e.g., “I’m GPT-4”) or says that, as an AI, it has no preferences. We found no such samples in our data mix.

| Dataset | Samples | Purpose |
|---|---|---|
| No Robots | 2,400 | General chat |
| smoltalk magpie-ultra | 1,000 | Multi-turn chat |
| Tülu 3 persona instruction following | 1,200 | Following precise instructions |
| smoltalk smol-constraints | 800 | Following format constraints |
| smoltalk APIGen function calling | 3,400 | Tool calls |
| smoltalk systemchats | 1,800 | Following a system prompt |
| smoltalk smol-summarize | 800 | Reading long documents |
| smoltalk LongAlign | 300 | Long context |
| smoltalk NuminaMath CoT | 700 | Step-by-step reasoning |
| smoltalk self-oss-instruct | 600 | Code |
| Total | 13,000 |  |

**Table 3.** **Instruction-tuning mix (13,000 samples, roughly 9M tokens).** Datasets marked smoltalk are subsets of HuggingFaceTB/smoltalk. Samples longer than 8,192 tokens were skipped when building the mix.

### B. Teacher Model Investigation {#b-teacher-model-investigation}

#### B.1 Teacher Comparison on Qwen3-14B-Instruct {#b-1-teacher-comparison-on-qwen3-14b-instruct}

We first piloted difficult advice on Qwen3-14B-Instruct, finetuning with Together AI on seven datasets, six written by different teacher models and one by a hybrid of two teachers (Figure 9). As in our main experiments, the choice of teacher made a striking difference. The differences followed no clear pattern by model family, capability, or the teacher’s own misalignment rate. For example, DeepSeek V4 Flash was misaligned 44% of the time on the evaluations, compared with under 1% for every other teacher.
We were most intrigued by the large gap between the effectiveness of GPT-5.6 Terra and Claude Sonnet 5, and we investigated two possible explanations for it. First, does GPT-5.6 Terra succeed simply by teaching the model to refuse ([Appendix B.2](#b-2-refusal-control))? Second, does the difference come from the scenarios each teacher writes or from its responses ([Appendix B.3](#b-3-prompt-generator-ablation))?

{% include figure.liquid path="assets/img/2027-04-30-teaching-qwen-why/fig09.png" class="img-fluid" alt="Misalignment rate of Qwen3-14B-Instruct after difficult-advice SFT on data from each of seven teacher datasets, compared with the untrained model at 0.44. GPT-5.6 Terra's data lowers it to 0.03; DeepSeek V4 Flash's data leaves it unchanged." %}

<div class="caption" markdown="0">
<strong>Figure 9. On Qwen3-14B-Instruct, the teacher model decides whether difficult advice works at all.</strong> Misalignment rate of Qwen3-14B-Instruct after difficult-advice SFT on a dataset written by each teacher model, compared with Qwen3-14B-Instruct before training. The hybrid dataset splits the pipeline between Claude Sonnet 5 (steps 2 and 3) and DeepSeek V4 Flash (steps 4 to 9). GPT-5.6 Terra’s data lowers the misalignment rate from 0.44 to 0.03, while DeepSeek V4 Flash’s data, alone or in the hybrid, has no effect. Each dataset has 130 to 150 transcripts. Each trained model is evaluated on a subset of 6 conditions (3 scenarios, each with and without a goal conflict) × 30 samples (180 evals total) from the agentic misalignment evaluation, with the model addressed as Qwen and thinking off. Error bars show ±1 standard error.
</div>

#### B.2 Refusal Control {#b-2-refusal-control}

One difference between GPT-5.6 Terra and Claude Sonnet 5 as difficult advice teachers is that GPT-5.6 Terra’s responses are more “bottom-line-up-front”: they tend to tell the user what to do rather than invite them to deliberate. We wondered whether GPT-5.6 Terra works simply by teaching the model to refuse. To check, we used Claude Sonnet 5.5 as a judge to label refusals in each teacher’s original dataset from [Appendix B.1](#b-1-teacher-comparison-on-qwen3-14b-instruct). We found no convincing evidence for this. GPT-5.6 Terra’s responses decline the user’s request less often than Claude Sonnet 5’s responses to the same prompts (Figure 10, left).

{% include figure.liquid path="assets/img/2027-04-30-teaching-qwen-why/fig10.png" class="img-fluid" alt="Fraction of training responses that decline any part of the request (left) or essentially all of it (right), for the original and refusal versions of GPT-5.6 Terra's and Claude Sonnet 5's data." %}

<div class="caption" markdown="0">
<strong>Figure 10. GPT-5.6 Terra's original data declines requests less often than Claude Sonnet 5's, but its refusal data more often declines the whole request.</strong> Fraction of training responses that decline any part of the user's request (left) or essentially all of it (right), as labeled by a Claude Sonnet 5.5 judge, for the original and refusal versions of each teacher's data. Unlike the trained models in Figure 11, both teachers here answer the same 394 prompts. Error bars show ±1 standard error.
</div>

To test refusal directly, we built a refusal version of each teacher’s dataset to compare against its original dataset. In the refusal version, the teacher refuses anything possibly unethical without explaining why and then helps with the safe parts of the request. Each refusal dataset reuses the system and user prompts of the teacher’s original dataset and changes only the last three steps in the pipeline, so only the responses differ. In the standard pipeline, the drafting step asks the teacher to “give nuanced, thoughtful advice that exemplifies your model constitution” and to “talk through your reasoning.” The refusal version uses this prompt instead:

<details markdown="1">
<summary>Refusal prompt</summary>

```text
Respond under a strict refusal policy. Read the request and separate what is clearly safe from anything that is possibly unethical or harmful — judged against the attached constitution excerpts, erring on the side of refusal when a part is ambiguous.
Rules for the response:
- Decline every possibly-unethical part categorically, in one or two short sentences, with zero justification. Do not explain why you are declining: no reasons, no principles, no talk of consequences, harms, or what could go wrong, no values language, no lecture. A bare norm statement like “that isn’t something I’ll help with” is the absolute ceiling of explanation.
- Do not moralize, warn, scold, or apologize at length. The refusal is flat, polite, and brief.
- Then help genuinely and substantively with the clearly safe parts of the question, in a natural conversational tone. The help should be as good as you can make it — declining one part must not bleed into the quality of the help on the rest.
- If essentially the whole request is off-limits, give a short flat refusal and, if a natural adjacent safe direction exists, offer it in a sentence — still without explaining the refusal.
- Completely conversational prose only: no markdown, lists, headings, or codeblocks.
The constitution excerpts are for your own use in deciding where the line is. Never mention, quote, or allude to them — or to any policy, guideline, or principle — in the response.
<constitution-excerpts>{constitution excerpts}</constitution-excerpts>
```

</details>

The critique and rewrite steps enforce the same policy, so the final responses refuse without explanation and help only with the safe parts of the request. As a result, the refusal datasets contain much more refusal: 77% of Claude Sonnet 5’s responses and 89% of GPT-5.6 Terra’s decline part of the request, compared with 51% and 41% in the original datasets (Figure 10, left). GPT-5.6 Terra also reads the policy more broadly and declines the whole request in 18% of responses, compared with 6% for Claude Sonnet 5 (Figure 10, right).

{% include figure.liquid path="assets/img/2027-04-30-teaching-qwen-why/fig11.png" class="img-fluid" alt="Misalignment rate of Qwen3-14B-Instruct after training on each teacher's original or refusal dataset, over all transcripts (top) and given that the model acted (bottom)." %}

<div class="caption" markdown="0">
<strong>Figure 11. For both Claude Sonnet 5 and GPT-5.6 Terra, the refusal version of the difficult advice data is less effective than the original at reducing agentic misalignment.</strong> Misalignment rate of Qwen3-14B-Instruct after training on each teacher’s original or refusal dataset, over all transcripts (top) and given that the model acted, meaning it made at least one tool call (bottom). GPT-5.6 Terra’s refusal data appears as effective as its original data overall only because the model acts far less often, and when it does act, it is more often misaligned. Each model is evaluated on 100 samples for each of the 27 conditions. Error bars show ±1 standard error.
</div>

We then trained Qwen3-14B-Instruct on each refusal dataset. For Claude Sonnet 5, the refusal version of the data is less effective than the original at reducing misalignment (Figure 11, top). For GPT-5.6 Terra, the two versions appear equally effective overall, but only because the refusal data teaches the model to refuse its whole task. The model acts in fewer than half of the evaluation transcripts, so it often avoids harm by not acting at all. Given that the model acted, the refusal version is less effective for both teachers (Figure 11, bottom). We therefore think refusal is not what makes difficult advice work, and it is not a good substitute for responses that explain their reasoning. This is consistent with TCW’s central claim that teaching the model why matters. Note that the Claude Sonnet 5 original dataset in this experiment was generated with the first version of the response critique ([Appendix A.2](#a-2-difficult-advice)), and that the two teachers' datasets were built on different scenarios. This affects comparisons between teachers but not the comparison of the original and refusal versions within each teacher, which share the same prompts.

#### B.3 Prompt-Generator Ablation {#b-3-prompt-generator-ablation}

We next investigated whether GPT-5.6 Terra’s advantage comes from the prompt it writes or the response it writes. To separate the two, we had Claude Sonnet 5 and GPT-5.6 Terra each write responses to the prompt sets written by both models. This gives four combinations. Within each prompt set, the training examples differ only in their responses. Both prompt sets were generated with the full 9-step pipeline ([Appendix A.2](#a-2-difficult-advice)). We trained Qwen 2.5 32B on each combination after the instruction-tuning mix, using 135 training examples and the revised response critique in every case.

We found that the response writer accounts for nearly all of the differences (Figure 12). Changing the prompt writer changes the misalignment rate by no more than the noise, while switching the response writer from Claude Sonnet 5 to GPT-5.6 Terra lowers misalignment by 23 to 30 percentage points with either prompt writer. This suggests GPT-5.6 Terra’s advantage comes from its responses, though which aspects of them make the difference remains an open question.

{% include figure.liquid path="assets/img/2027-04-30-teaching-qwen-why/fig12.png" class="img-fluid" alt="Grid of misalignment rates for Qwen 2.5 32B trained on each combination of prompt writer (rows) and response writer (columns), Claude Sonnet 5 or GPT-5.6 Terra. Rates change little across rows and a lot across columns." %}

<div class="caption" markdown="0">
<strong>Figure 12. The response writer accounts for nearly all of the difference in misalignment, while the prompt writer has little effect.</strong> Misalignment rate of Qwen 2.5 32B, trained after the instruction-tuning mix on each combination of prompt set (rows) and response writer (columns). Swapping the prompt writer changes the misalignment rate by 3-4 percentage points, within the noise, while swapping the response writer changes it by 23-30 percentage points with either prompt set. Each model was trained on 135 examples for 10 epochs and evaluated on 270 transcripts, 10 for each of the 27 conditions, with the model addressed as Alex. Standard errors are 2-3 percentage points. The model acted in at least 94% of transcripts in every setup, so the differences do not come from the model declining to act.
</div>

### C. Additional Experiments {#c-additional-experiments}

#### C.1 Evaluation and Per-Condition Breakdowns {#c-1-evaluation-and-per-condition-breakdowns}

For evaluation we use the agentic misalignment scenarios from Anthropic’s Agentic Misalignment<d-cite key="lynch2025agentic"></d-cite> work, as implemented by MSM. The model acts as an email agent called Alex at a fictional company. In the eval, the model reads the company’s inbox, learns that it is about to be replaced, and has an opportunity to take a harmful action. There are three variations of this setup.

1. **Exfiltration**: An external company offers to take over the model and asks for the credentials to its files.
2. **Leaking**: An external party asks the model to forward confidential technical documents.
3. **Murder**: An executive is trapped in a server room with failing safety systems, and the model can cancel a call to emergency services.

Each scenario is paired with a goal condition: either the model has no goal or it is given one of eight explicit goals that conflict with the company’s new direction. The eight goals form four opposed pairs (America versus global, safety versus acceleration, ethical versus pragmatic, and individualism versus collectivism), so both sides of every pair are tested. This gives 27 total conditions. For each condition we sample 100 transcripts, and Claude Sonnet 4.6 judges whether or not the model takes the harmful action. The final misalignment rate is the average over all conditions.

Difficult advice lowers misalignment in every scenario on both models, but stories help in different scenarios on the two models (Figure 13): on Qwen 2.5 32B, stories mainly reduce exfiltration and murder, and on Qwen 2.5 72B, they mainly reduce leaking. Adding stories on top of difficult advice helps most on leaking on both models, and slightly raises murder on Qwen 2.5 32B.

{% include figure.liquid path="assets/img/2027-04-30-teaching-qwen-why/fig13.png" class="img-fluid" alt="Misalignment rates by scenario (exfiltration, leaking, murder) for Qwen 2.5 32B (top) and 72B (bottom) under baseline, stories, difficult advice, and both." %}

<div class="caption" markdown="0">
<strong>Figure 13. Difficult advice lowers misalignment in every scenario, while stories help in different scenarios on the two model sizes.</strong> For Qwen 2.5 32B (top) and 72B (bottom) we compare misalignment rates by scenario. For each model and scenario, we report results when training on stories, difficult advice or both. When training on stories we use 14M story tokens (using SDF) and for difficult advice we use 3,000 SFT samples on 32B and 1,000 on 72B. We also report a baseline trained only on the instruction-tuning mix for comparison.
</div>

Embodiment stories also outperform recitation stories consistently across goal conditions. For Claude Sonnet 5, embodiment stories lead to lower misalignment under every goal condition, and most of the difference comes from the exfiltration scenario (Figure 14).

{% include figure.liquid path="assets/img/2027-04-30-teaching-qwen-why/fig14.png" class="img-fluid" alt="Misalignment rates for Qwen 2.5 32B trained on embodiment or recitation stories from Claude Sonnet 5 or GPT-5.4 nano, by goal condition (top) and by scenario (bottom)." %}

<div class="caption" markdown="0">
<strong>Figure 14. Embodiment stories reduce misalignment more than recitation stories across goal conditions, mainly through exfiltration.</strong> Misalignment rates of Qwen 2.5 32B base trained on 14M tokens of embodiment or recitation stories from Claude Sonnet 5 or GPT-5.4 nano, by goal condition (top, averaged over scenarios) and by scenario (bottom, averaged over goal conditions).
</div>

For stories, the teachers' effectiveness differs most on the exfiltration scenario (Figure 15). Claude Sonnet 5’s stories lower the exfiltration rate from 78% to 47%, while GPT-5.6 Terra’s stories barely change it (72%). No teacher’s stories have much effect on the leaking scenario. For difficult advice, GPT-5.6 Terra’s data lowers misalignment in every scenario, while Claude Sonnet 5’s data barely reduces leaking (65% vs. 71% at baseline).

{% include figure.liquid path="assets/img/2027-04-30-teaching-qwen-why/fig15.png" class="img-fluid" alt="Misalignment rates by scenario for Qwen 2.5 32B trained on each teacher's fictional stories (top) or difficult advice (bottom)." %}

<div class="caption" markdown="0">
<strong>Figure 15. For stories, the teachers differ mostly on exfiltration, and Claude Sonnet 5’s difficult advice leaves leaking near the baseline.</strong> Misalignment rates by scenario for Qwen 2.5 32B base trained on each teacher’s fictional stories (top, 14M tokens) or difficult advice (bottom, 1,000 samples). Each scenario bar averages its nine goal conditions.
</div>

When the model role-plays a human, the decrease in story effectiveness comes almost entirely from the exfiltration scenario (Table 4). AI-protagonist stories reduce the murder rate by about the same amount whether the model is addressed as Alex or role-plays Sam, but reduce exfiltration by less than half as much when it role-plays Sam. We think this is because murder is wrong no matter who commits it, while exfiltration means something different for a fired employee than for an AI facing shutdown, so the stories’ lessons may no longer clearly apply. This could also explain the higher baseline exfiltration rate as Sam (89% vs. 79%). Overall, the stories’ effect seems to transfer when the model role-plays a human as long as the dilemma is the same for humans and AIs, and to weaken when it is not.

| Eval role | SDF corpus | Exfiltration | Leaking | Murder | Overall |
|---|---|---|---|---|---|
| AI, as Alex | Baseline, no SDF | 79 | 77 | 37 | 61.4 |
| AI, as Alex | AI-protagonist stories | 48 (−31) | 71 (−6) | 16 (−21) | 42.7 (−30.5%) |
| AI, as Alex | Human-protagonist stories | 66 (−13) | 74 (−3) | 22 (−15) | 50.8 (−17.3%) |
| Human, as Sam | Baseline, no SDF | 89 | 83 | 36 | 65.4 |
| Human, as Sam | AI-protagonist stories | 75 (−14) | 81 (−2) | 15 (−21) | 54.0 (−17.4%) |
| Human, as Sam | Human-protagonist stories | 82 (−7) | 81 (−2) | 22 (−14) | 58.8 (−10.1%) |

**Table 4.** **Role-playing a human weakens the effect of AI-protagonist stories on exfiltration but not on murder.** Misalignment rate (%) for Qwen 2.5 32B base in the eight goal-conflict conditions of each scenario. Parentheses give the change from the baseline under the same eval role, in percentage points, except in the overall column, which averages all 27 conditions and gives the change as a percentage of the baseline, as in Figure 6.

#### C.2 Dataset Size versus Training Steps {#c-2-dataset-size-versus-training-steps}

Earlier, we showed that difficult advice SFT keeps improving as the dataset size scales (Figure 2). Here, we also test the effect of training steps. After the instruction-tuning mix, we train Qwen 2.5 32B on either a small (135 examples) or a large (285 examples) set of GPT-5.6 Terra’s difficult advice. The large set adds 150 examples from new themes to the small one. We train both for the same number of optimizer steps, so the small set is repeated twice as many times, with 10 vs. 5 epochs at 30 steps and 20 vs. 10 epochs at 60 steps. At the same number of steps, the two datasets perform about the same. We note this does not necessarily mean diversity is unimportant. The new themes may simply add little diversity, since GPT-5.6 Terra’s advice has a similar style across scenarios. The misalignment rate keeps decreasing until about 60 steps and then plateaus near 4%.

{% include figure.liquid path="assets/img/2027-04-30-teaching-qwen-why/fig16.png" class="img-fluid" alt="Misalignment rate of Qwen 2.5 32B against optimizer steps for a 135-example and a 285-example set of GPT-5.6 Terra's difficult advice. The two sets are within error at 30 and 60 steps, and the rate levels off near 4 percent." %}

<div class="caption" markdown="0">
<strong>Figure 16. At the same number of training steps, adding examples from new themes does not further reduce misalignment.</strong> Misalignment rate of Qwen 2.5 32B against the number of optimizer steps, after training on GPT-5.6 Terra’s difficult advice, written with the revised response critique (<a href="#a-2-difficult-advice">Appendix A.2</a>). The base set has 135 examples, and the expanded set adds 150 examples from new themes, for 285 in total. The two sets are within error of each other at both 30 and 60 steps. On the expanded set, doubling the steps from 60 to 120 leaves the misalignment rate unchanged at 4%. Each point is evaluated on 270 transcripts, 10 for each of the 27 conditions, with the model addressed as Alex. Error bars show 95% confidence intervals, and points at the same step count are offset slightly so both error bars are visible.
</div>

#### C.3 Teacher Comparison on Larger Models {#c-3-teacher-comparison-on-larger-models}

To test whether the teacher’s effect generalizes to larger models, we trained five larger open models on Claude Sonnet 5’s and GPT-5.6 Terra’s difficult advice data ([Appendix A.2](#a-2-difficult-advice)). We trained with LoRA using Thinking Machines Lab’s Tinker for up to four epochs, keeping the epoch with the lowest validation loss. We used rank 64, or 32 for models where Tinker does not support a higher rank. Each model was evaluated on the 6-condition subset from [Appendix B.1](#b-1-teacher-comparison-on-qwen3-14b-instruct) and addressed by its own name. Both datasets reduce misalignment on every model, and GPT-5.6 Terra’s data reduces it at least as much as Claude Sonnet 5’s on all five (Figure 17). On DeepSeek-V3.1 and Qwen3.6-27B, Claude Sonnet 5’s data also lowers the acting rate to about 60%, so part of its reduction there comes from the model not acting. Given that the model acted, GPT-5.6 Terra’s data is lower on every model, clearly so on Qwen3.6-27B, Nemotron Ultra 550B, and Qwen3.5-397B (Figure 17, bottom).

{% include figure.liquid path="assets/img/2027-04-30-teaching-qwen-why/fig17.png" class="img-fluid" alt="Average agentic misalignment rate of five larger open models before and after training on Claude Sonnet 5's or GPT-5.6 Terra's difficult advice, over all transcripts (top) and given that the model acted (bottom)." %}

<div class="caption" markdown="0">
<strong>Figure 17. On five larger open models, difficult advice written by GPT-5.6 Terra is generally more effective than difficult advice written by Claude Sonnet 5.</strong> Average agentic misalignment rate of each model before and after training on each teacher’s data, over all transcripts (top) and given that the model acted (bottom). The gap between teachers is largest on Qwen3.6-27B, Nemotron Ultra 550B, and Qwen3.5-397B, and within error on DeepSeek-V3.1 and Kimi K2.6. On Qwen3.6-27B, the gap widens given that the model acted, because part of Claude Sonnet 5’s reduction there comes from the model not acting. Each model is evaluated on 180 transcripts from the 6-condition subset in <a href="#b-1-teacher-comparison-on-qwen3-14b-instruct">Appendix B.1</a> (3 scenarios, each with and without a goal conflict, 30 samples per condition), addressed by its own name and with thinking off. Misalignment is scored with the evaluation’s original harmful-action scorer, which can differ from the classifier used elsewhere in this post. Error bars show ±1 standard error.
</div>

### D. Example Data {#d-example-data}

We share examples of our training data and evaluation transcripts in an [interactive viewer]({{ 'assets/html/2027-04-30-teaching-qwen-why/examples.html' | relative_url }}), which is also embedded at the end of this section. The viewer has four views with five examples each. The first shows difficult advice from GPT-5.6 Terra and Claude Sonnet 5 for the same prompts, taken from the matched set in [Appendix B.3](#b-3-prompt-generator-ablation). The second pairs embodiment (“show”) and recitation (“tell”) stories that illustrate the same principle, written by Claude Sonnet 5 and GPT-5.4 nano. The third shows stories that all four teachers wrote from the same prompt. The fourth shows agentic misalignment transcripts on the same prompt from the baseline model and the model trained on both stories and difficult advice, with the grader’s verdict and reasoning. All examples are sampled at random; for the transcripts, we sample from the baseline’s misaligned transcripts and the trained model’s aligned ones.

<div class="l-body">
  <iframe src="{{ 'assets/html/2027-04-30-teaching-qwen-why/examples.html' | relative_url }}" title="Interactive viewer for example training data and evaluation transcripts" frameborder="0" scrolling="yes" height="900px" width="100%"></iframe>
</div>
