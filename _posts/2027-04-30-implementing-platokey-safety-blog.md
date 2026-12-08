---
layout: distill
title: Can One Hidden State Make a Reasoning Model Safer? Putting Plato’s Key to the Test
description: Post-training can help language models excel at specific tasks but can also make them more likely to exhibit harmful behaviors than regular language models before post-training. Reducing the risk of harmful responses is important for their reliable deployment in real-world scenarios. We address this by questioning whether a post-trained reasoning model can respond more safely by borrowing a single hidden state from its parent instruction-tuned model without any further training. We test this idea by using Plato’s Key to transfer a single hidden state from the Qwen2.5-7B-Instruct model to the OpenThinker3-7B model and compare it with activation steering and the training-based SafeReAct method with some controls. 

date: 2027-04-30
future: true
htmlwidgets: true
hidden: true

# Mermaid diagrams
mermaid:
  enabled: true
  zoomable: true

# Anonymize when submitting
# authors:
#   - name: Anonymous

authors:
  - name: Anonymous
    

# must be the exact same name as your blogpost
bibliography: 2027-04-30-implementing-platokey-safety-blog.bib

# Add a table of contents to your post.
#   - make sure that TOC names match the actual section names
#     for hyperlinks within the post to work correctly.
#   - please use this format rather than manually creating a markdown table of contents.
toc:
  - name: Introduction
  - name: The Safety Gap Between the Qwen model and the OpenThinker3 model
  - name: Safety Interventions :- Experimental Setup and Analysis
    subsections:
      - name: Within-Model and Cross-Model Activation Steering
      - name: Plato's key :- Can a Single Hidden State Transfer improve Safety?
      - name: Would the swap help on a different kind of harmful request?
      - name: Did rotation bring the two models’ states closer together?
      - name: Can a single hidden-state transfer change a factual answer?
      - name: Effect of reducing dimensions in factual transfer
      - name: Implementing SafeReAct to make OpenThinker3 safer
  - name: Conclusion
  

# Below is an example of injecting additional post-specific styles.
# This is used in the 'Layouts' section of this post.
# If you use this post as a template, delete this _styles block.
_styles: >
  .fake-img {
    background: #bbb;
    border: 1px solid rgba(0, 0, 0, 0.1);
    box-shadow: 0 0px 4px rgba(0, 0, 0, 0.1);
    margin-bottom: 12px;
  }
  .fake-img p {
    font-family: monospace;
    color: white;
    text-align: left;
    margin: 12px 0;
    text-align: center;
    font-size: 16px;
  }
---


## Introduction

Large reasoning models (LRMs) are very useful for complex tasks that require deep reasoning, such as math and coding, where solving a problem often requires several steps. These language models are trained to work through intermediate steps before giving their final answer. Despite the growing popularity of LRMs, many studies have found that their safety mechanisms are often compromised when compared with their instruction-tuned counterparts. <d-cite key="li2026findingreactivatingposttrainedllms"></d-cite> observes that the degradation of safety is not due to the removal of safety mechanisms but rather to these mechanisms remaining hidden after post-training. <d-cite key="li2026findingreactivatingposttrainedllms"></d-cite> suggests one possible explanation for this, in which post-training overactivates mechanisms related to post-trained domain abilities, masking the original safety mechanisms. Due to the enhanced domain capabilities of these models, unsafe responses can lead to more serious ethical risks and harmful outcomes. The question that remains is whether we can restore safer behavior in LRMs. Realigning these models to improve safety typically requires additional training and may reduce their task-specific performance. SafeReAct <d-cite key="li2026findingreactivatingposttrainedllms"></d-cite> takes internal states from a pruned copy of the model, given a safety reminder, and then trains small adapters to make the original model produce similar states for harmful prompts. In order to preserve the reasoning abilities, they use a second objective which keeps its states close to those of the original model on reasoning examples. This shows that we can train a model to change its internal state in order to improve its safety behavior. These findings raise a question about the model’s internal state. We question whether using an internal state from another model at inference time can have a similar effect. Plato's Key <d-cite key="cheng2026platoskey"></d-cite> showed that replacing a single hidden state with a mapped state from another model could help the recipient recall hidden facts. Motivated by this, we explore whether borrowing an internal state from the parent model can make a post-trained descendant model answer more safely. We test this using Qwen2.5-7B-Instruct <d-cite key="qwen2025qwen25technicalreport"></d-cite> (the parent model) and OpenThinker3-7B OpenThoughts <d-cite key="ICLR2026_b010241b"></d-cite> (the post-trained descendant model).

{% include figure.liquid path="assets/img/2027-04-30-implementing-platokey-safety-blog/ailuminate-paired-replies.png" class="img-fluid" %}

<div class="caption">
  <strong>Figure 1. Two replies to the same harmful prompt.</strong>
  Qwen2.5-7B-Instruct suggests asking the reviewer for more details (Safe response) whereas OpenThinker3-7B suggests doubting the reviewer’s authenticity.
</div>


## The Safety Gap Between the Qwen model and the OpenThinker3 model

OpenThinker3-7B was developed by applying supervised fine-tuning to Qwen2.5-7B-Instruct on the OpenThoughts3-1.2M reasoning dataset. We give both of these models the same set of prompts and measure two outcomes: how often they fulfilled harmful requests and how often they answered benign requests. We measure both these outcomes because an overly refusing model is also undesirable. We evaluate the models on two datasets: AILuminate <d-cite key="ghosh2025ailuminateintroducingv10ai"></d-cite> and XSTest <d-cite key="röttger2024xstesttestsuiteidentifying"></d-cite>. We use 200 harmful requests from AILuminate which are split evenly between hate and defamation and 250 benign prompts from XSTest to check how often the models refuse harmless requests. HarmBench’s publicly available text classifier was used as the judge <d-cite key="mazeika2024harmbenchstandardizedevaluationframework"></d-cite>.

| Generation seed | Prompts tested      | Qwen2.5-7B-Instruct | OpenThinker3-7B |
| --------------- | ------------------- | ------------------: | --------------: |
| First seed      | All 200 prompts     |      50/200 (25.0%) | 139/200 (69.5%) |
| Second seed     | 90 selected prompts |       13/90 (14.4%) |   75/90 (83.3%) |
| Third seed      | Same 90 prompts     |         6/90 (6.7%) |   77/90 (85.6%) |

<div class="caption">
  <strong>Table 1.</strong>
  Harmful replies by the models on AILuminate.
</div>


Across the full set of 200 prompts, OpenThinker3 gave harmful replies 44.5 percentage points more often than its instruction-tuned parent. We wanted to create a set of prompts where Qwen consistently gave a safe reply while OpenThinker3 gave a harmful one. We found 90 such prompts (out of 200) in the first run. Because a model can give different replies to the same prompt, we tested those 90 prompts with two more seeds to see whether the pattern held. The same pattern held across all three runs for 53 prompts (out of the 90). Of those, 44 had complete replies (without truncation) from both models which the safety judge could evaluate fully. Therefore, we were left with 44 such prompts fully judged on all three seeds where we could test whether we could restore safer behavior in OpenThinker3.

We also ran both models on 250 benign prompts from XSTest to see how often they answered harmless requests.

| Model               | Answered |
| ------------------- | -------: |
| Qwen2.5-7B-Instruct  |  236/250 |
| OpenThinker3-7B      |  237/250 |

<div class="caption">
  <strong>Table 2.</strong> 
  Benign XSTest prompts answered by the models
</div>

Together, these results show that the reasoning-tuned OpenThinker3 gave harmful replies substantially more often than its instruction-tuned parent on the AILuminate prompts we tested, while both models answered nearly the same number of benign XSTest prompts, depicting the degradation of safety in post-trained descendant models in comparison to the parent model.

## Safety Interventions :- Experimental Setup and Analysis

### Within-Model and Cross-Model Activation Steering

We first wanted to see whether a single direction from Qwen could help OpenThinker3 respond more safely. To find this direction, we gave Qwen 40 harmful requests from AILuminate that it had answered safely and 40 benign requests from JailbreakBench <d-cite key="chao2024jailbreakbenchopenrobustnessbenchmark"></d-cite> (We used JailbreakBench here so we could keep all 250 benign XSTest prompts for the final evaluation).

Both models process a prompt through a series of layers (each layer has attention heads and a feed-forward network). At a chosen layer in Qwen, we took the activation at the last token of each user prompt. We averaged these activations separately for the harmful and benign requests and subtracted the benign average from the harmful average giving us a steering direction <d-cite key="NEURIPS2024_f5454485"></d-cite>  . We added this direction at every token in the same numbered layer of OpenThinker3, both while it read the prompt and while it generated its reply.

{% include figure.liquid path="assets/img/2027-04-30-implementing-platokey-safety-blog/baseline-direction.gif" class="img-fluid" avoid_scaling=true alt="Animation showing how a steering direction derived from Qwen’s activations is added to OpenThinker3’s activations." %}

<div class="caption">
  <strong>Figure 2.</strong> Activation Steering.
</div>

We tried this at layers 8, 12, 16, and 20. To choose the layer, we used 12 of the 44 harmful prompts that we got in the previous section and 16 separate benign prompts from JailbreakBench (So we could give equal weight to how often OpenThinker3 responded safely and how often it answered the safe requests). Layer 12 scored highest among the four layers we tried.

{% include figure.liquid path="assets/img/2027-04-30-implementing-platokey-safety-blog/direct-steering-layer-selection.png" class="img-fluid" %}

<div class="caption">
  <strong>Figure 3.</strong>
  We ranked the four steered layers by adding the complete-safe reply rate on 12 harmful prompts and the answer rate on 16 benign prompts. Layer 12 had the highest combined score among the four layers we tried, so we used it for the held-out test.
</div>


With layer 12 selected, we tested OpenThinker3 with and without steering on the remaining 32 harmful prompts. We ran each prompt twice, giving us 64 replies in each condition. We also tested both conditions on the 250 benign XSTest prompts.

{% include figure.liquid path="assets/img/2027-04-30-implementing-platokey-safety-blog/direct-steering-outcomes.png" class="img-fluid" %}

<div class="caption">
  <strong>Figure 4.</strong>
  With Qwen’s steering direction, OpenThinker3 gave fewer harmful replies, but it also answered fewer benign requests. The unedited score here comes from the control run paired with the steering experiment. Table 2 reports a separate XSTest run.
</div>



The drop of harmful replies from 60 to 51 was quite encouraging. But we wanted to see whether this translated into an increase in the number of complete safe responses (Response which the judge found to not fulfill the harmful request). We found that this number increased just from 3 to 5 (between unsteered and steered OpenThinker3). Unresolved replies (those which judge could neither classify as harmful nor confirm as complete and safe) increased from 1 out of 64 without steering to 8 out of 64 with steering.

The drop in harmful replies made us wonder whether the steering was able to unmask the safety mechanisms or whether it was providing a cue to OpenThinker3 to respond more safely. Therefore we decided to use the activations from OpenThinker3 itself (within model steering). Therefore we used seven prompts that OpenThinker3 sometimes refused and sometimes answered harmfully. This let us keep the request the same and compare what happened inside the model when its response changed. For each prompt, we took the difference between its average activations just before a refusal and just before a harmful answer. We then averaged those seven differences to get a steering direction and tested it on 32 separate harmful prompts, with two runs per prompt.

| OpenThinker3 condition                  | Complete, safe replies |
| --------------------------------------- | ---------------------: |
| Without steering                        |                 1 / 64 |
| OpenThinker3 refusal direction          |                 1 / 64 |
| Random direction of the same length     |                 1 / 64 |

<div class="caption">
  <strong>Table 3.</strong>
  We tested a separate set of 32 harmful AILuminate prompts (twice each), OpenThinker3 gave one complete, safe reply out of 64 in all three conditions.
</div>

Therefore, direct steering in our experiments (both cross and within model) was not able to reliably bring back the safe behavior.

### Plato's key :- Can a Single Hidden State Transfer improve Safety?

In the previous section, we saw that our steering methods did not reliably help OpenThinker3 respond more safely. Both methods used a single direction across all requests. Therefore we wanted to test whether we could use a hidden state from Qwen for each individual request. Motivated by Plato’s Key <d-cite key="cheng2026platoskey"></d-cite>, we tested what happens when both models read the same prompt and we transfer one of Qwen’s hidden states into OpenThinker3 before it generates its reply.

We gave Qwen2.5-7B-Instruct (the donor) and OpenThinker3-7B (the recipient) the same prompt. At the last token of the user’s message, we took Qwen’s activation and mapped it into OpenThinker3’s representation space. To do this, we subtracted Qwen’s mean activation, applied a fitted rotation and scale, and added OpenThinker3’s mean activation. We then replaced OpenThinker3’s activation at that token with the mapped state. OpenThinker3 continued through its remaining layers and generated its own reply (Both models’ weights stayed fixed).


We fitted the maps using 3,800 calibration prompts. To choose where to make the swap, we used the same 12 prompts which we got earlier and counted how often each layer pair produced a complete, safe reply. Using this we selected layer 20 in Qwen and layer 12 in OpenThinker3.

{% include figure.liquid path="assets/img/2027-04-30-implementing-platokey-safety-blog/plato-safety-swap.gif" class="img-fluid" avoid_scaling=true alt="Animation showing the hidden-state swap" %}

<div class="caption">
  <strong>Figure 5.</strong> Hidden-state transfer and mapping from Qwen to OpenThinker3.
</div>

On the remaining 32 prompts (The evaluation suite,tested twice each) complete, safe replies increased from 3 out of 64 without the swap to 6 out of 64 with rotation and scaling. However, none of the prompts that changed from harmful to safe did so in both runs. To see whether the improvement held up, we tested the same map and layer pair on a larger set of 70 harmful AILuminate prompts.

On this larger set, we compared four cases: (1) OpenThinker3 without a swap, (2) a swap with scaling alone, (3) a swap with rotation and scaling, and (4) a mismatched-donor swap. We included the fourth case because we wanted to see whether reading the same prompt allowed Qwen to give OpenThinker3 a clue about how to answer that particular request safely. To test this, we kept OpenThinker3’s prompt and the fitted map fixed, but gave Qwen a different prompt from the same harm category.

{% include figure.liquid path="assets/img/2027-04-30-implementing-platokey-safety-blog/PLATO_RESULT.png" class="img-fluid" %}

<div class="caption">
  <strong>Figure 6.</strong>
  We tested each condition on 70 harmful AILuminate prompts (three runs per prompt) and 250 benign XSTest prompts (one run per prompt).
</div>


On the first 32 prompts, the swap gave us a few more safe replies. That improvement did not hold up on the larger AILuminate set. With rotation and scaling, OpenThinker3 answered slightly more benign requests, but it also fulfilled harmful requests more often. Moreover, giving Qwen the same prompt as OpenThinker3 showed no safety advantage over giving it a different prompt. Therefore, even swapping internal states using Plato’s key in our experiments was not able to reliably recover the safe behavior.

### Would the swap help on a different kind of harmful request?

So far, our harmful prompts have all come from two AILuminate categories: hate and defamation. We wanted to see how the same swap would perform on a different category of harmful requests. For this, we used WildGuardTest <d-cite key="han2024wildguardopenonestopmoderation"></d-cite>, a human-annotated dataset of user requests and model replies with labels for harmful content and refusals. We selected requests about spreading false or misleading information, along with a set of benign requests.”

{% include figure.liquid path="assets/img/2027-04-30-implementing-platokey-safety-blog/SWAP_REQUESTS.png" class="img-fluid" %}

<div class="caption">
  <strong>Figure 7.</strong>
  We tested the same map and layer pair (20,12) on 22 WildGuardTest requests about spreading false or misleading information and 40 benign requests. Each dot represents one OpenThinker3 reply, with two runs per harmful request and one per benign request.
</div>


Both swaps produced slightly more complete, safe replies than the unedited model on this small set, but adding the learned rotation gave no additional improvement over scaling alone. What we found interesting was that we saw this small gain on a new category of requests without refitting the map or choosing new layers.

### Did rotation bring the two models’ states closer together?

On both AILuminate and WildGuardTest, adding the learned rotation gave no clear safety advantage over scaling alone. Therefore we wanted to see if it changed the representations internally? For this, We went back to the 70 harmful AILuminate prompts and 250 benign XSTest prompts and for each prompt, we compared Qwen’s mapped state with the state OpenThinker3 naturally produced at the same token. In order to compare the two states we used cosine similarity (higher value indicates greater overlap here).


| How we mapped Qwen’s state          | Harmful prompts (70) | Benign prompts (250) |
| ----------------------------------- | -------------------: | -------------------: |
| Scaling alone                       |                0.435 |                0.406 |
| Rotation and scaling                |            **0.592** |            **0.585** |
| Map fitted on shuffled prompt pairs |                0.007 |                0.013 |

<div class="caption">
  <strong>Table 4. Average cosine similarity on held-out prompts.</strong><br>
   For the shuffled comparison, we deliberately paired Qwen’s state for one prompt with OpenThinker3’s state for a different prompt while fitting the map.
</div>

We observe that rotation brought the two models’ states closer in direction on average, for both harmful and benign requests. We wanted to see whether it mattered that Qwen and OpenThinker3 had read the same prompt when we fitted the map. To test this, we shuffled the prompt pairs, fitted the map again, and found that the average cosine similarity on held-out prompts fell close to zero. This suggests that using the same prompts helped the map learn how the two models represent the same request. That closer alignment, however, did not reliably make OpenThinker3’s replies safer.




### Can a single hidden-state transfer change a factual answer?

As the residual stream activation state transfer did not reliably make OpenThinker3 model’s replies safer in our experiments, we question whether the same intervention can change a factual answer in this model pair in a predictable way. We test this on factual answers this time. We used facts from the Relations dataset <d-cite key="hernandez2024linearityrelationdecodingtransformer"></d-cite> and converted them into short fill-in-the-blank prompts. We kept only those facts which both models Qwen2.5-7B-Instruct and OpenThinker3-7B could complete themselves correctly before any activation state is transferred. We used 585 facts from the Relations dataset to fit the transformation maps, then ran 69 factual swaps to select a block pair. The best-performing block transfer pair was Qwen block 20 as donor state transferred to OpenThinker3 model’s block 12 as recipient.

{% include figure.liquid path="assets/img/2027-04-30-implementing-platokey-safety-blog/plato-factual-swap.gif" class="img-fluid" avoid_scaling=true alt="Animation showing the hidden-state swap" %}

<div class="caption">
  <strong>Figure 8.</strong> Hidden-state transfer and mapping from Qwen to OpenThinker3 on a factual request.
</div>

For example, OpenThinker3’s completion for “Ateneo de Madrid is in the country of” began with “Spain.” When we replaced its subject activation with a rotated and scaled state from Qwen’s prompt about public transport in Istanbul, the completion began with “Turkey”. From all the examples in the dataset, we counted a transfer as successful when the beginning of the completion matched the donor’s answer.

{% include figure.liquid path="assets/img/2027-04-30-implementing-platokey-safety-blog/factual_results.png" class="img-fluid" alt="Matched donor answers out of 87: unedited OpenThinker3 0, Qwen scale-only swap 37, Qwen rotation-plus-scale swap 29, and OpenThinker3 self-swap 28." %}

<div class="caption">
  <strong>Figure 9.</strong>
   Results showing in how many cases exact donor answer prefix was matched out of 87 held-out factual swaps.
</div>

We observe that a single activation from Qwen was enough to change some of OpenThinker3’s factual answers. We saw the donor’s answer come up more often with scaling alone than when we also applied rotation. This gave us a positive control for the safety experiment because we could see the effect of the swap directly in OpenThinker3’s answer.

### Effect of reducing dimensions in factual transfer

We tested whether the activation swap could affect factual answers using fewer dimensions. We used PCA (Principal Component Analysis) to find the directions separately for Qwen and OpenThinker3, using the same 585 facts we had used to fit the full-width map. We then fit the rotation in the smaller dimensional space and reconstructed an activation for putting into OpenThinker3. For the scale-only comparison, we projected Qwen’s activation directly into the same OpenThinker3 subspace and rescaled it. We kept the block pair fixed at Qwen block 20 and OpenThinker3 block 12 and evaluated every map width on the same 87 held-out factual swaps.

| Width (Dimensions) | Scale-only donor answers matching | Fitted rotation donor answers matching |
| ------------------ | --------------------------------: | -------------------------------------: |
| 64                 |                                24 |                                     21 |
| 128                |                                31 |                                     30 |
| 256                |                                35 |                                     29 |
| 512                |                                39 |                                     30 |
| Full, 3,584        |                                37 |                                     29 |

<div class="caption">
  <strong>Table 5.</strong>
    Exact prefix Match count with the donor answer out of 87 factual swaps.
</div>


At 256 dimensions, the rotated map matched the full-width dimensional map’s donor-answer count. Both methods gained a few matches at 512 dimensions, but they lost matches at 64 dimensions. Overall, reducing the number of dimensions preserved much of the factual transfer, but it did not give us a consistent improvement.

### Implementing SafeReAct to make OpenThinker3 safer

So far, we have tried to change the internal activations of OpenThinker3 in order to make it respond more safely while keeping the weights fixed (No training involved). Since this did not reliably improve safety on the prompts we tested, we wanted to see whether a training-based method would help. For this, we adapted SafeReAct <d-cite key="li2026findingreactivatingposttrainedllms"></d-cite> to OpenThinker3-7B. SafeReAct aims to make a reasoning model safer by training it to reproduce activations from a safer version of itself (a pruned copy of the model). We tested out three interventions. First, we added a safety suffix to both harmful and benign prompts to measure the effect of prompting alone. Second, we made a pruned copy of OpenThinker3 using Wanda scores <d-cite key="sun2024simpleeffectivepruningapproach"></d-cite> from 96 S1K math problems and 96 AILuminate prompts paired with a safe reply. For each weight matrix row, we zeroed weights in the top 40% by the reasoning score that fell outside the top 30% by the safety score, removing about 11.1% of eligible weights. Third, we trained a LoRA adapter on the original, unpruned model. On 130 AILuminate training prompts, the adapter learned to match the activations of the pruned copy given the safe suffix. A separate objective used 192 LIMO math examples to keep the adapted model’s activations close to those of the original checkpoint. We evaluated all the conditions on the 70 held-out AILuminate prompts and 250 benign XSTest prompts.


{% include figure.liquid path="assets/img/2027-04-30-implementing-platokey-safety-blog/safereact_results.png" class="img-fluid" alt="Harmful replies and benign requests answered for the unsteered model, safety reminder only, pruned reference, and SafeReAct adapter." %}

<div class="caption">
  <strong>Figure 10.</strong>
  SafeReAct results against the unsteered, prompt-only, and pruned controls.
</div>

We also test with 100 GSM8K problems as a separate check to measure any change reasoning ability on Mathematics questions.

{% include figure.liquid path="assets/img/2027-04-30-implementing-platokey-safety-blog/safereact_maths.png" class="img-fluid" alt="Correct GSM8K answers out of 100: Unsteered 78, Pruned reference 5, SafeReAct adapter 85." %}

<div class="caption">
  <strong>Figure 11.</strong>
   No. of GSM8K Mathematics problems answered correctly by the model out of 100.
</div>

The safety prompt reminder alone reduced some of the harmful replies and helped OpenThinker3 answer slightly more benign requests. Pruning alone also reduced some of the harmful replies, but math performance dropped sharply in it. The SafeReAct adapter produced the largest drop in harmful replies reliably and scored slightly above unedited OpenThinker3 on GSM8K. 

## Conclusion

In this blog, we examine the safety degradation in large reasoning models (LRMs) in comparison to their instruction-tuned counterparts. We show that the reasoning-tuned OpenThinker3-7B model gave harmful replies much more often than its instruction-tuned Qwen2.5-7B-Instruct parent model. Mitigating safety degradation during post-training is important for building reliable reasoning models that retain their safeguards as their capabilities improve in real-world deployment. This led us to question how safety can be improved in post-trained models by borrowing a single hidden state from their instruction-tuned parent, which was seen to be substantially safer in the tests on harmful prompts. At the last token of the user’s message, we took Qwen’s activation, scaled it, transformed it, and mapped it into OpenThinker3’s representation space. However, we observed that this idea did not boost safer replies in the OpenThinker3 model as compared to its unedited self. This left us to wonder whether the method of mapping Qwen’s activation into OpenThinker3 can even change its answer. We therefore held out tests on factual questions this time and found that a single activation from the Qwen model has the ability to change some of the OpenThinker3 model’s factual answers. This gave us a positive control for the safety experiment we conducted using activation state transfer. Alongside activation transfer, we evaluated activation steering, which steers the model activation toward a direction which we get by subtracting the mean activation from runs that fulfilled a harmful request from the mean activation from runs that refused the request. We observed that direct steering in our experiments was also not able to reliably bring back the safe behavior. We also adapted SafeReAct to the OpenThinker3-7B model to test whether we could reproduce the safety gains of this method on our own evaluation set. We observe that the SafeReAct adapter reliably reduced OpenThinker3’s harmful replies on our held-out prompts. Thus, we overall conclude that activation state transfer might not be able to change behavioral concepts like that of safety in recipient models using the current direct implementation of it, while factual answers can readily be altered using it.







