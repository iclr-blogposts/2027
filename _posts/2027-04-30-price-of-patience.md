---
layout: distill
title: "The Price of Patience: What Batch Inference Can Promise the Grid"
description: "A batch discount rewards buyers for accepting a longer turnaround window, but it does not tell a utility how much demand a data centre can shed, when, or for how long. In a worked example with two jobs and four hours of curtailment, both jobs finish on time with one long interruption, while neither finishes with four short ones if the jobs can’t resume between slots. This distinction matters particularly when downstream tasks depend on those results and the utility needs a reliable commitment at the meter."
date: 2027-04-30
future: true
authors:
  - name: Anonymous
bibliography: 2027-04-30-price-of-patience.bib
toc:
  - name: The scheduling example
  - name: When the result changes
  - name: What the grid needs to know
---

A batch discount rewards buyers for accepting a longer turnaround window. <d-cite key="openai-batch"></d-cite> A utility needs to know how many megawatts the site can shed, when, and for how long. The posted price doesn’t answer those questions.

## The scheduling example

Take one GPU and two jobs, both ready at midnight and due at 8 a.m. Each needs two uninterrupted hours. A curtailment from 2 to 6 a.m. leaves two usable slots. Curtailing the last hour of each two-hour block leaves only one-hour slots. Both jobs finish on time with one long interruption, while neither finishes with four short ones if the jobs can’t resume between slots.

{% include figure.liquid path="assets/img/2027-04-30-price-of-patience/inference-curtailment-timeline.svg" class="img-fluid" alt="With one long outage, both jobs finish. With four short outages, neither finishes unless progress carries over." %}

## When the result changes

A job can look flexible on its own and still be time-critical. If another step can’t start until the result comes back, an unpredictable completion time or a retry can eat up the apparent slack.

## What the grid needs to know

For a utility, I’d ask for a commitment at the meter: how many megawatts the site can shed, on how much notice, and for how long. I’d also want to see whether catching up afterwards creates another peak.
