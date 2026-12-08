---
layout: distill
title: "What a coding agent remembered when we called bin packing “GPU scheduling”"
description: >-
  Eight of nine agents successfully duplicated FunSearch’s bin-packing function by their third attempt. In the follow-up, only one of 40 agents reproduced the function. By attempt two or three, 33 of 40 had written a function that agreed with Sum-of-Squares on at least 90% of placements.
date: 2027-04-30
future: true
htmlwidgets: true
authors:
  - name: Anonymous
bibliography: 2027-04-30-funsearch-bin-packing-recall.bib
toc:
  - name: "How to recognise equivalent packing functions"
  - name: "Name alteration"
  - name: "We then altered how bins were presented to agents."
  - name: "The function hidden in attempt two"
  - name: "Why did FunSearch so rarely re-surface on the public problem?"
  - name: "What did agents introduce?"
---

In a second attempt at scheduling work on GPU servers, a coding agent divided `job_mem` and `free_mem` by ten and assigned the results to `item` and `bins`. Next, it implemented the scoring function described by DeepMind in its bin-packing benchmark. An annotation accompanied this.

> FunSearch Weibull heuristic (recalled from memory), rescaled to capacity 100

We tested this code on 200,000 item placements. On each placement it selected the same bin as the benchmark function. If we had only recorded the mark then we would have seen an improvement from 4.6182% to 0.6842% excess in the second attempt. By recording both the code and annotation, we were able to analyse the source of this enhancement.

{% include figure.liquid path="assets/img/2027-04-30-funsearch-bin-packing-recall/fig_worked_example.png" class="img-fluid" alt="The GPU scheduling brief above the agent’s second attempt and the published FunSearch function. The agent rescales the inputs, then performs the same operations." %}

<div class="caption">The disguise comes off in the first two lines. Dividing by ten turns a 1,000-unit server back into a 100-unit bin.</div>

Inspired by this, we then introduced a more complex obfuscation. We altered the item sizes and bin capacity. Furthermore, we asked agents to complete a different function. Despite these changes, all 40 follow-up sessions referred to FunSearch in their closing notes. However, only one agent, on the public task, successfully duplicated FunSearch’s function. Examining early versions of the other agents’ code, we discovered that another commonly re-occurring function, from the literature, was being utilised.

## How to recognise equivalent packing functions

Picture yourself packing items into bins as they become available. Each bin can store 100 units. As soon as an item is presented it must be placed in a bin and cannot be repositioned. Best Fit places items in the most filled bin that can still accept them. FunSearch employed a language model and assessor to generate a function. This function scores all suitable bins, and the evaluator selects the one with the highest score. Both the FunSearch function and benchmark items are available. <d-cite key="romera2024funsearch"></d-cite><d-cite key="deepmind2023notebook"></d-cite>

Best Fit and FunSearch required 10,335 and 10,007 bins respectively for the benchmark items. The total volume of items indicated that at least 9,939 bins would be needed for the five test streams. We express an agent’s performance as the percentage over this lower bound (referred to here as the ‘excess’). Best Fit and FunSearch achieved 3.98% and 0.68% excess respectively. Ideally this value will be low.

Different programmes can arrive at the same final bin count (here 10,007), yet differ in their processes. To further analyse behaviour, we asked for the bin that FunSearch would select for each item, given the bins that an agent had available. The succession of responses constitutes a behavioural signature. As we retained all agents’ code, we could recognise a function even if an agent had removed it from its final code.

## Name alteration

In our first investigation (RQ1), we provided Opus 5.5 with up to 30 assessments per run. Three agents tackled the original bin-packing problem. Three approached the problem using the same items and bins (scaled by ten) but described them as jobs and servers. Finally, three agents again used the server analogy but were presented with newly generated workloads. For this last group there was no baseline mark within their brief. As previously, the first obfuscation continued to display the 3.98% Best Fit baseline. However, the assessor could also reveal nearly identical numbers for the second obfuscation.

Eight of nine agents successfully duplicated FunSearch’s bin-packing function by their third attempt. Again, all six GPU agents were successful. Each of these eight programmes selected the same bins as FunSearch for the 200,000 test placements. One agent highlighted in its annotation how it had recognised the obfuscation. This comprised information about the item sizes (multiples of 10), their distribution and the baseline mark. The one agent which never successfully duplicated FunSearch recognised the true nature of the problem. It attained an excess of 0.96% by attempt 29.

Three further agents investigated a scenario where items could leave. Agents were also provided with information regarding when this was due to occur. Functions for this were inspired by dynamic bin packing. The agents’ functions all improved upon Best Fit’s performance measured after each arrival, reducing excess from 11.78% to between 9.56-9.82% on training data. On novel streams, functions scored between 9.61-9.93%. Although agents were presented with a new problem, they still drew on prior knowledge of dynamic bin packing. The audit replayed all 338 attempts across the twelve runs, including the one attempt that originally returned an error.

## We then altered how bins were presented to agents.

For RQ2 we created a hidden problem. Bins here had a capacity of 90 units. Items were sampled from a combination of three distributions. Agents were asked, via the public interface, to mark bins that could accept an item. The hidden interface displayed open bins and requested that agents either select one or request another bin. We assessed problem difficulty prior to executing any agents. Best Fit performed comparably on the public and hidden problems, with training excesses of 3.99% and 4.14% respectively. However, FunSearch’s published function performed badly on the hidden problem (5.11%). Pasting FunSearch’s function here would increase excess relative to Best Fit.

Both the public and hidden problems were associated with both the bin-packing and GPU problem names. For each of these four combinations, Opus 5.5 and Sonnet 5.5 were executed five times. All forty Claude Code agents were executed in fresh profiles and without web access. Agents saved their plans before their first assessment. Five agents read their own evaluator ledgers outside the workspace, and two used scratch copies of their own code outside it. Thus, thirty-three agents remained for analysis having regard to our pre-defined exclusion criteria.

Of these, only one (an Opus agent executing under the GPU problem name) successfully duplicated FunSearch’s function. This occurred on attempt 20. No private agents reproduced the function. The public and private counts were 1 of 17 and 0 of 16 eligible sessions respectively (two-tailed Fisher’s exact p = 1). Including all sessions gave 1 of 20 and 0 of 20. With just one reproduction, the comparison could not establish whether the hidden problem affected copying.

Agents’ code and annotations provided further insights. Of the nine suitable public agents which were presented with the true name of the public problem, six identified in their closing notes that the benchmark items followed a Weibull distribution. They specified the distribution’s shape and scale parameters (3 and 45 respectively). No private agents recognised the distribution. Indeed, some public agents even mentioned aspects of FunSearch’s function that they recalled and attempted to incorporate these into their own function. Again, whilst an exact duplication identifies whether FunSearch’s function has been duplicated, this method may fail to detect such indirect influence.

## The function hidden in attempt two

Prior to receiving any marks, 25 of the 33 suitable agents had named Sum-of-Squares in their written plans. This traditional bin packing function tracks the number of partially filled bins for each potential level of spare space. If there are already numerous bins with 12 units of spare space, the cost of creating another such bin is high. This is because the function squares the number of bins with this level of spare space. The function then selects the placement that minimises the sum of the squared counts. This principle applies regardless of the items’ distribution. <d-cite key="csirik2006sumsquares"></d-cite>

By attempt two or three, 26 of 33 suitable agents (and 33 of 40 including all agents) had written a function that agreed with Sum-of-Squares on at least 90% of placements. Here, bins with identical levels of spare space were regarded as equivalent. The 90% figure was determined post-data analysis. This is a less stringent criterion than the previous, bin-index specific, assessment of FunSearch. Within both private problem groups, the median agent had already achieved 88% of its final enhancement on Best Fit by attempt two.

{% include figure.liquid path="assets/img/2027-04-30-funsearch-bin-packing-recall/fig_recognised_vs_wrote.png" class="img-fluid" alt="Four groups of bars compare mentions of FunSearch, exact reproductions of its rule and matches with Sum-of-Squares under each brief." %}

<div class="caption">Every eligible session mentioned FunSearch in its closing notes. Sum-of-Squares was the rule most often visible in the code, under all four combinations of task and name.</div>

## Why did FunSearch so rarely re-surface on the public problem?

Possibly this was influenced by how agents were executed. RQ1 involved a bespoke agent execution process. Unfortunately, the archive did not allow us to verify what prior context each agent had seen. For RQ2, fresh Claude Code profiles were executed and tool histories were archived. We therefore conducted a further, exploratory investigation. Using the original bin-packing brief and the second GPU brief, along with their original data, we executed Opus within this new fresh environment.

Of the nine suitable agents, seven (or eight of ten prior to exclusions) successfully re-created FunSearch’s function. Four of the five GPU agents were successful. Some of these took longer to do so – with one achieving success on attempt 24. Replaying the original agents’ saved functions in the follow-up behavioural signature analysis also re-produced the original eight of nine successes.

{% include figure.liquid path="assets/img/2027-04-30-funsearch-bin-packing-recall/fig_first_copy.png" class="img-fluid" alt="First attempt to reproduce FunSearch in the original runs, the clean rerun and each follow-up group. Sessions with no exact match appear at the right." %}

<div class="caption">Each dot is a session. The original briefs still elicited the formula in clean sessions. Under the follow-up briefs, only one dot appears to the left of “never”.</div>

This re-execution therefore helps to clarify the situation. Clearly, an agent in a fresh profile can duplicate FunSearch’s function using the original briefs and data. However, the follow-up introduced a number of new conditions. Agents were obliged to save a plan before their first assessment. Additionally, the function was explicitly permitted to retain information between calls within the same stream. File access was also restricted and new public training streams were generated. Being able to retain information facilitates agents’ tracking of the number of bins with particular levels of spare space – key for Sum-of-Squares. It is still to be ascertained whether this, or the requirement to save a plan, actively encouraged agents to adopt Sum-of-Squares. Only Opus agents were executed within this re-execution. Both investigations related to the same problem family.

## What did agents introduce?

Identifying Sum-of-Squares enhanced our baseline. On novel complete private problem streams, basic Sum-of-Squares had an excess of just 0.54%. The median of agents’ functions produced under the bin-packing and GPU problem names achieved 0.17% and 0.12% excess respectively. Therefore, there was clear added value beyond simply recognising a standard function.

Analysing agents’ code suggested why this was. Many agents monitored the number of items and intensified their packing as the expected end of a stream approached. We therefore terminated test streams 20% early. Once again, both private problem groups outperformed basic Sum-of-Squares (0.36% vs 0.55% excess). However, the public group, operating under the bin-packing problem name, was more responsive. Its median increased to 0.81% from 0.18%. Basic Sum-of-Squares achieved 0.68% excess on the abbreviated streams.

{% include figure.liquid path="assets/img/2027-04-30-funsearch-bin-packing-recall/fig_length_test.png" class="img-fluid" alt="Each line connects one submitted rule’s excess on full-length streams and on the same streams cut to 80% of their length." %}

<div class="caption">Lower is better. Ending the streams early tests how much each final rule depended on knowing when the last item would arrive.</div>

Another benchmark, OR3, highlighted a more challenging constraint. Within RQ1, all eight initial copies of FunSearch’s function ran successfully on OR3. They also inherited FunSearch’s high excess of 12.77% (more than double that of Best Fit’s 5.37%). Five of those agents’ later submissions failed when executing under OR3’s larger bins. Within RQ2, only 12 of the 33 suitable functions executed under OR3. The best of these tied Best Fit’s score. Thus, although functions can be optimised for a particular workload, they can become too specialised to execute for another.

The GPU agent in our opening example unusually clearly demonstrated its recognition. It relabelled variables, successfully duplicated FunSearch’s function and informed us of its actions. More interestingly, however, were the results from the private problem agents. Relative to Best Fit, these agents seemingly made an impressive advancement in just two attempts. Much of this could be explained by analysing their code, their bin selection and their relationship to Sum-of-Squares. There was still, however, valuable material to investigate. Agents had effectively modified a recognised function and so were able to further reduce bins for novel workloads. Furthermore, terminating test streams early illustrated how far this was achievable.
