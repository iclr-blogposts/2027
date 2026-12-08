---
layout: distill
title: The value of transition points for long horizon LLM training
description: LLM training for long horizon tasks has emerged as one of the most prolific research areas in the past year resulting in multiple variations of policy optimization algorithms that address issues of sparse feedback and credit assignment. In this blog we connect three somewhat disjoint directions in long horizon agentic and reasoning tasks via the lens of transition points. Specifically, we build intuition starting from step level to chunk level transitions and characterize how these transition points relate to credit assignment and curriculum learning for the long horizon LLM training regime. We conclude with a framework for learning these transition points as an important axis for long horizon policy optimization.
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
GRPO <d-cite key="shao2024deepseekmathpushinglimitsmathematical"></d-cite> and related algorithms RLOO <d-cite key="ahmadian-etal-2024-back"></d-cite> etc. allowed to bypass learning a critic model in PPO <d-cite key="schulman2017proximalpolicyoptimizationalgorithms"></d-cite>. This helped because it learns a baseline instead of value function V(s) but GRPO still had the issue of sparse feedback from outcome reward only. 
One way to address this issue is to form groups within the outer trajectory level groups in GRPO.
Group in group level policy optimization <d-cite key="feng2025groupingroup"></d-cite>, Hierarchical GigPO <d-cite key="he2026hierarchyofgroups"></d-cite> find when the trajectories from the same prompt group when they share the same current state or same history. 

{% include figure.liquid
   path="assets/img/2027-04-30-transition-points/step_level.png"
   class="img-fluid"
   caption='The above figure from <d-cite key="feng2025groupingroup"></d-cite> shows step level transition and grouping'
%}

Even without learning any reward model and only using discounted rewards for the step level rewards, learning the state level grouping and nested groups improves performance as it learns to assign credit to shorter vs longer trajectories and avoid the problem of getting stuck.

The state level groupsing shown in Figure 1 from  <d-cite key="feng2025groupingroup"></d-cite> corresponds to natural steps like arriving at the same product page via different routes.

#### Chunk level transition
Chunk Level MDP in agentic tasks goes a step further, where instead of using the agentic steps or tokens they find semantic chunk interaction boundaries 
<!-- Specifically cite() find the crucial forks  -->

{% include figure.liquid
   path="assets/img/2027-04-30-transition-points/chunk_level.png"
   class="img-fluid"
   caption='The above figure from <d-cite key="wang2026letflowagenticcrafting"></d-cite> shows chunk level interaction'
%}


These works did not consider any partial progress rewards. They use discounted returns for step level credit. Thus a failed trajectory gets no credit assignment for any of the steps. The discounted returns ensures that later steps get more credit as compared to the earlier steps.

MiRA <d-cite key="wang2026a"></d-cite>


Reasoning tasks such as POPE and PPM are also contingent on using reasoning points or prefixes as hints and then roll out from there.
Both MiRA <d-cite key="wang2026a"></d-cite> for agentic tasks PPM <d-cite key="fu2026longhorizonlanguagemodelreinforcement"></d-cite> for reasoning tasks show how these transition points are useful. Neither of them learns it and both of them use a frontier API to identify these transition points based on a prompt.

#### Curriculum learning

If we could learn these transition points, then it would reduce to curriculum learning. For instance h1 paper stitched shorter horizon reasoning tasks but they left the question of how to form the curriculum open.


#### Learning transition points
Connection
Why this is not the same as learning a value function V(s) practically ?

<div style="
  background: #fff4cc;
  border-left: 4px solid #d9a400;
  border-radius: 6px;
  padding: 1rem 1.25rem;
  margin: 1.5rem 0;
  color: #1f2937;
">
  <strong style="color: inherit;">Key Takeaway 1: </strong><br>
</div>

<div style="
  background: #e6f4ff;
  border-left: 4px solid #3793d1;
  border-radius: 6px;
  padding: 1rem 1.25rem;
  margin: 1.5rem 0;
  color: #1f2937;
">
  <strong style="color: inherit;">Key Takeaway 2: </strong>
</div>

Taken together these works that do not reference each other show the value of transition points. Below we list a call to action
1. Learning these transition points
    a. This involves learning not too fine vs not too coarse. When it is too fine it goes towards bias like the token level reward. When it is too coarse it has high variance. Learning the transition point can give the optimal bias variance tradeoff.
    
2. This is more effective than learning the value function V(s) because learning V(s) at every token or even every step is not useful. It is only useful at the critical points where the prob of succeeding drstically changes based on the next action taken.
