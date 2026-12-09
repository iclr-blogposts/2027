---
layout: distill
title: The value of transition points for long horizon LLM training
description: LLM training for long horizon tasks has emerged as one of the most prolific research areas in the past year resulting in multiple variations of policy optimization algorithms that address issues of sparse feedback and credit assignment. In this blog, we connect three somewhat disjoint directions in long horizon agentic and reasoning tasks via the lens of transition points. Specifically, we build intuition starting from step level to chunk level transitions and characterize how these transition points relate to credit assignment and curriculum learning for the long horizon LLM training regime. We conclude with a framework for learning these transition points as an important axis for long horizon policy optimization.
date: 2027-04-30
future: true
htmlwidgets: true
hidden: true

# Mermaid diagrams
mermaid:
  enabled: true
  zoomable: true

# Anonymize when submitting
authors:
  - name: Anonymous

# must be the exact same name as your blogpost
bibliography: 2027-04-30-transition-points.bib

# Add a table of contents to your post.
#   - make sure that TOC names match the actual section names
#     for hyperlinks within the post to work correctly.
#   - please use this format rather than manually creating a markdown table of contents.
toc:
  - name: Introduction
  - name: Step level transition
    # subsections:
    #   - name: Interactive Figures
  - name: Chunk level transition
  - name: Curriculum learning
  - name: Learning transition points 


# Keep figure captions readable in both light and dark themes.
_styles: |
  d-article figure figcaption.caption {
    color: var(--global-text-color);
  }
  d-article figure figcaption.caption a {
    color: var(--global-theme-color);
  }

---

#### Introduction

LLM training for long horizon agentic and reasoning tasks is challenging due to (a) sparse feedback - outcome is only observed at the end of the trajectory and (b) credit assignment issues. To overcome these, research in this area has proposed various ways to assign partial credit using feedback on intermediate steps and tokens. For instance, process reward models <d-cite key="tiwari2026reward"></d-cite> learn a reward model to assign partial credit along the trajectory. However, these reward models are imperfect and can steer the training away from outcome rewards. 

More recently, within the last year, evidence for another axis of research in long horizon LLM training: leveraging the transition points has been emerging. In the remaining blog, we discuss the importance, connection and open challenges with learning these transition points.

<!-- #### Preliminaries -->

#### Step level transition
GRPO <d-cite key="shao2024deepseekmathpushinglimitsmathematical"></d-cite> and related algorithms RLOO etc. allowed to bypass learning a critic model in PPO. This improved performance because GRPO learns a baseline instead of value function V(s) but GRPO still has the issue of sparse feedback from outcome reward only. 
To address this issue a line of work including Group in group level policy optimization <d-cite key="feng2025groupingroup"></d-cite> , <d-cite key="he2026hierarchyofgroups"></d-cite> proposed forming step level groups within the outer trajectory level groups. Specifically, step level groups consist of all the steps from rollout trajectories that share the same current state.
<!-- find when the trajectories from the same prompt group when they share the same current state or same history.  -->

<div style="max-width: 300px; margin: 0 auto;">
{% include figure.liquid
   path="assets/img/2027-04-30-transition-points/step_level_gigpo.png"
   class="img-fluid"
   caption='The above figure adapted from <d-cite key="feng2025groupingroup"></d-cite> shows step level transition and grouping'
%}
</div>

As shown in the above figure from <d-cite key="feng2025groupingroup"></d-cite>, the steps with the same/similar state $\tilde{s}$ are grouped together to get the step advantage. Note that these works did not involve any partial progress reward models. They used outcome discounted returns for step level rewards. This has two consequences. First, for rollout trajectories with successful outcome, the shorter and more direct trajectory is preferred since the shorter trajectory would get higher step level advantage. Second, unsuccessful trajectories get no step level credit even if part of the trajectory was successful.  
<!-- Even without learning any reward model and only using discounted rewards for the step level rewards, learning the state level grouping and nested groups improves performance as it learns to assign credit to shorter vs longer trajectories and avoid the problem of getting stuck. -->
The step level transition corresponds to natural agentic boundaries. For e.g., in Webshop, arriving at the same product page or the same search page. But its unclear whether assigning credit to every step is necessary. 
<!-- But still, credit is assigned per step instead of tokens, which would be too granular. -->

#### Chunk level transition
Chunk Level LLM training in agentic tasks <d-cite key="wang2026letflowagenticcrafting"></d-cite> goes a step further, where instead of using the steps or tokens they use semantic chunk interaction boundaries. 
<!-- Specifically cite() find the crucial forks  -->

{% include figure.liquid
   path="assets/img/2027-04-30-transition-points/chunk_level_interaction.png"
   class="img-fluid"
   caption='The above figure from <d-cite key="wang2026letflowagenticcrafting"></d-cite> shows chunk level interaction'
%}


<!-- These works did not consider any partial progress rewards. They use discounted returns for step level credit. Thus a failed trajectory gets no credit assignment for any of the steps. The discounted returns ensures that later steps get more credit as compared to the earlier steps. -->

<!-- MiRA <d-cite key="wang2026a"></d-cite> -->


Reasoning tasks such as POPE <d-cite key="qu2026popelearningreasonhard"></d-cite> and PPM <d-cite key="fu2026longhorizonlanguagemodelreinforcement"></d-cite> rely on using reasoning points or prefixes from expert trajectory and then roll out from that point forward. PPM argues that these reasoning points are critical and part of the trajectories up until these points can be formed into a group marking a transition. These works note that it is difficult to learn and use a frontier API to identify reasoning points.
<!-- Both MiRA <d-cite key="wang2026a"></d-cite> for agentic tasks PPM <d-cite key="fu2026longhorizonlanguagemodelreinforcement"></d-cite> for reasoning tasks show how these transition points are useful. Neither of them learns it and both of them use a frontier API to identify these transition points based on a prompt. -->

#### Curriculum learning

Learning these transition/reasoning points leads to developing a curriculum where the LLM is trained on progressively harder problems. For instance,  <d-cite key="pmlr-v306-ivanova26a"></d-cite> progressively solved reasoning tasks that can be solved in h steps and create a sequential dependency to construct reasoning problem that requires h+1 steps thus forming a curriculum from easy to hard tasks. But for real world tasks such construction is usually not feasible <d-cite key="rastogi2025multiscale"></d-cite>. Moreover, even for reasoning tasks in <d-cite key="pmlr-v306-ivanova26a"></d-cite>, training on each of {$h, h+1, \ldots h+k$}  horizon can be computatitionally expensive. 
<!-- This motivates us to draw key insights regarding learning of transition points. -->


#### Learning transition points
<!-- Connection
Why this is not the same as learning a value function V(s) practically ? -->
<!-- We propose learning transition points as a first class priority based on the following two insights. -->
Below we present two key insights.

<div style="
  background: #fff4cc;
  border-left: 4px solid #d9a400;
  border-radius: 6px;
  padding: 1rem 1.25rem;
  margin: 1.5rem 0;
  color: #1f2937;
">
  <strong style="color: inherit;">Insight 1: </strong><br>
  Learning the right granularity for transition is critical. Too coarse granularity leads to sparse feedback while overly granular can lead to bias.
</div>
This involves learning not too fine vs not too coarse. When it is too fine it goes towards bias like the token level reward. When it is too coarse it is unbiased but has high variance. Learning the transition point can give the optimal bias variance tradeoff. 
<div style="
  background: #e6f4ff;
  border-left: 4px solid #3793d1;
  border-radius: 6px;
  padding: 1rem 1.25rem;
  margin: 1.5rem 0;
  color: #1f2937;
">
  <strong style="color: inherit;">Insight 2: </strong><br>
  Learning transition points could improve scalability and effectiveness as compared to learning a full value function at every possible state since these crucial points is where the trajectory diverges.
</div>

<!-- Taken together these works that do not reference each other show the value of transition points. Below we list a call to action     -->
This is more effective than learning the value function V(s) because learning V(s) at every token or even every step is not useful. It is only useful at the critical points where the probability of succeeding drastically changes based on the next action taken. This is related to works in classical RL literature <d-cite key="1036843.1036862"></d-cite> where the state space is partitioned into regions that do not change and the regions where state change is critical.

<!-- To learn these transition points, one can collect offline trajectories and compare the  -->