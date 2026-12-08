---
layout: distill
title: When a Lossless Table Split Changes a Prediction
description: >-
  A one-to-one table split can preserve every database fact and still change the predictions of a frozen Relational Transformer.
  In a synthetic example the same values reach the model under both schemas, but the attention connections change.
  On Formula 1 records the split reduced the sampler's access to driver nationality across all five seeds.
date: 2027-04-30
future: true
authors:
  - name: Anonymous
bibliography: 2027-04-30-lossless-table-split.bib
toc:
  - name: What does the model get to see?
  - name: Following one attention connection
  - name: Was customer 129 unusual?
  - name: What happens when the database doesn't fit?
  - name: Back to the join
  - name: Reproduction note
---



Suppose you're maintaining a database of customers, and someone asks you to move the income column into its own table. Here's what that change looks like for customer 129 in our dataset. 

```text
Before
Customers
id    age    income
129    27    24402.68

After
Customers          CustomerDetails
id    age          id    income
129    27          129   24402.68
```

Every customer gets exactly one details row, and the IDs agree across the two tables. Looking at the data, no information has been lost and nothing has fundamentally changed about what is being expressed. In fact, we can completely reconstruct the original table with a SQL query.

```sql
SELECT c.id, c.age, d.income
FROM Customers AS c
JOIN CustomerDetails AS d ON c.id = d.id
```

This is called a *lossless decomposition*. Now suppose we use a pretrained model to make predictions directly from the database. What happens to its predictions when the shape of the data changes?

To test this, we constructed a synthetic task with a binary label called "financial stability."<d-footnote>Each customer's label is a random draw from $p(y=1 \mid a, i) = \sigma\!\left(\frac{a-45}{12} + \frac{i-60000}{20000}\right)$, where $a$ is age, $i$ is income, and $\sigma(z)=1/(1+e^{-z})$. The name "financial stability" is just a label for this toy outcome. Plugging in 27 and 24,402.68 gives about 3.6%; running this oracle before and after the join gave identical results for every test customer, as expected.</d-footnote> Using a frozen Relational Transformer (RT), we predicted the probability that customer 129 had the positive label. With the original table, the model gave **79.94%**. In the split table, it gave **64.87%**. The content of the data is identical, so where did the fifteen percentage points go?

The Relational Transformer (RT) is a foundation model architecture designed to learn directly from relational databases and generalize to unseen schemas and tasks without extra fine-tuning.<d-cite key="ranjan2026rt"></d-cite> By design, RTs are *schema-agnostic*. This means that the same pretrained weights can operate on unfamiliar collections of tables. Whether those weights give the same answer on two equivalent schemas is a further question. Earlier work on *schema independence* asks a related question about the rules a relational algorithm learns across schemas.<d-cite key="picado2017schema"></d-cite> Here, we get to keep the model fixed and change only how we present the database. Despite this, we see that the predictions can vary significantly. To find out why this happens, we need to dive into the structure of the RT.

## What does the model get to see?


For a given task, the relational transformer receives a database, a task row linked to the customer, and a blank cell to put the answer. 
It knows nothing about the underlying processes that generated the data, whether synthetically or naturally.
To see concretely how it makes predictions, let's follow customer 129 through the model. RT first samples a neighborhood of rows around the query and turns cells in those rows into tokens. In our example, the entire input, apart from padding, fits on one line.

```text
[financial stability = ?]    [age = 27]    [income = 24402.68]
```

These are the human-readable values drawn directly from the data. Internally, the two numbers are standardized, and the model also receives a description of each column and information about which rows are linked. Each customer has their own small connected component, so the sampler can't wander over to another customer's task row and pick up a labeled example. There are three active tokens in a context window of 128.

A natural first guess is that moving income into a separate table caused the sampler to miss it. We can check this directly. For **all 64 test customers**, both age and income reached the model under both schemas, with identical encoded numeric values. We can also check the text. RT embeds descriptions like `income of Customers`, which becomes `income of CustomerDetails` after the split. Taking the original vector for that description and putting it back on the income token in the split input, Customer 129's prediction went from 64.87% to **64.51%**. Repeating the original run gave identical predictions, and shuffling the order of its rows and columns moved predictions by about **0.002** percentage points on average across all 64 customers. So what changed when both feature values stayed fixed?

## Following one attention connection

So far, we've drawn the input as a flat list, which hides a piece of information that RT uses. Let's add the rows back in. An arrow below means that the row on the left has a foreign key pointing to the row on the right.

```text
Before     Task [?] ──────► Customer [age, income]

After      Task [?] ──────► Customer [age] ◄────── Details [income]
```

Consider one of RT's attention rules, called *feature attention*. A cell can read cells on its own row and on rows that its row points to. Start at the question mark in the top ("Before") example and follow its arrow. You arrive at a row containing both age and income. Now do the same thing in the bottom example. You arrive at age. To get to income, you'd have to follow the next arrow **backwards**.

RT has another rule, *neighbor attention*, that lets cells read from rows pointing into their own row. This way, age can still read income after the split. Information about income can still travel through the network, but the way in which cells can communicate directly through different kinds of attention has changed. You can see the change in the actual masks below. Pick the bottom row (“Target”) in each of the two upper panels and look at the middle entry (“Income”).

<div style="max-width: 600px; margin: 0 auto;">
{% include figure.liquid path="assets/img/2027-04-30-lossless-table-split/pilot_attention.png" class="img-fluid" %}
</div>
<div class="caption">Feature and neighbor attention masks for customer 129 before and after the split. "Descriptor aligned" means the original income description was restored. In the feature mask, the target-to-income entry changes from 1 to 0.</div>

A 1 means the model is *allowed* to use that connection. The weight assigned to the connection is learned. For the three customers whose inputs we traced, the token positions, numeric values, and restored text vectors were identical. The feature and neighbor masks changed. Moving `income` cut the direct link from the target under feature attention. RT also has full attention, so income is never completely cut off from the target.<d-cite key="ranjan2026rt"></d-cite> What changes is which attention layers carry that connection. Since each layer has its own learned weights, the same information arriving through a different route can produce a different output.


## Was customer 129 unusual?

Somewhat. Splitting income lowered the predicted probability for every customer in the pilot, and customer 129 was on the larger end. Across the 64 customers, the average absolute change was **9.58 percentage points**. Five sampler seeds ended up revisiting the same customers, so to find out how much the initial draw of customers mattered, we generated five more databases.

Each new database had 640 customers, including 128 held out for testing. In this experiment, we also tried leaving income where it was and moving *age* to the details table. Each number below is the average absolute change in probability relative to the original schema, averaged across the five databases.

| Column moved | Use the new column description | Restore the original description |
| --- | ---: | ---: |
| Income | 8.96 points | 9.28 points |
| Age | 6.47 points | 6.33 points |

The income result was fairly consistent. The five individual averages ranged from 8.80 to 9.21 points. 

There's one important thing to note here. **The split actually improved the pilot experiment's ranking.** AUROC went from 0.575 to 0.710. Yet if you turned each probability into a class by thresholding at 0.5, you would conclude that absolutely nothing happened. Every prediction stayed above 0.5, although only 30 of the 64 labels were positive. The quantity we wanted to measure was how much a *given customer's* prediction moved when their record was reorganized.

## What happens when the database doesn't fit?

The customer example was convenient because we could list the whole input. Let's try the same idea in a setting where the sampler has to make choices. RelBench has a Formula 1 database with records of drivers, races, and results.<d-cite key="robinson2024relbench"></d-cite> For this experiment, we moved each driver's nationality into a one-to-one details table.


This time the query was whether a driver who had raced in the preceding year would record a non-finish in the next 30 days across 95 driver-date queries in 2010.<d-footnote>Specifically, the cohort includes drivers who had raced in the preceding year—chosen using past participation so we could know whom to make predictions for on each forecast date—evaluated across three dates in 2010, with some drivers appearing on more than one date. Non-finishes follow the dataset's result-status rule, and a driver who did not race in those 30 days counted as having no such event. Only past events and historical labels whose outcome windows had already closed were eligible as evidence.</d-footnote>

Consider the June 30 prediction for driver 19. This specific entry was picked because it had the **largest** change. RT had room for the masked target and 1,023 observed cells. After splitting nationality into its own table, the prediction dropped from **87.15%** on the original schema to **31.83%**. Checking the sampled cells, only 808 of the 1,023 cells overlapped.

*How much of that 55-point gap came from the attention mask (as in our previous example) and how much came from the difference in sampling?* To answer this, we took the original sample but kept its values, order, and historical labels while assigning its nationality cells to their new details row (while maintaining corresponding links). This yielded the following results:

| Schema | Sample source | Shared cells (of 1,023) | Predicted probability |
| --- | --- | ---: | ---: |
| Original | Sample the original database | 1,023 | 87.15% |
| Split | Sample the split database | 808 | 31.83% |
| Split | Carry the original sample into the split schema | 1,023 | **87.41%** |

For this prediction, that brought the probability back to within a fraction of a point of where it started.

At seed 0, across all 95 queries, ordinary sampling on the split database retained **57.91%** of the original sampled facts on average. There were 8.31 nationality cells per original context, compared with 0.59 after the split. All the nationalities were still in the database. Far fewer made it into the model's context window.

| How the split input was constructed | Mean absolute change | Decisions crossing 0.5 |
| --- | ---: | ---: |
| Sample each schema normally (seed 0) | 7.69 points | 7 of 95 |
| **Carry original sampled cells** | **0.69 points** | **0** of 95 |
| Carry original cells + restore column text | 0.85 points | 0 of 95 |

{% include figure.liquid path="assets/img/2027-04-30-lossless-table-split/replication_shifts.png" class="img-fluid" %}
<div class="caption">Mean absolute change in predicted probability. Left: one dot per synthetic database ("Permutation" shuffles rows and columns; "aligned" restores the original column description). Right: one dot per Formula 1 forecast date ("Native sampling" samples each schema separately; "Matched context" carries the original sampled cells into the split schema).</div>


How much do predictions move if we just draw a fresh sample? Across the ten pairs of seeds on the original schema, the mean absolute change was **7.33 percentage points**. Across the five same-seed comparisons between schemas, it was **7.42 points**. So on F1, the schema change moved predictions about as much as drawing a new random sample. What the split consistently changes is what gets sampled.

Look at what happened to nationality itself. At seed 0, the average fell from **8.31 to 0.59 cells per context**. Across all five seeds, original contexts averaged **8.16–8.34** nationality cells, and split contexts averaged **0.58–0.62**. Before the split, visiting a driver row was enough to pick up nationality. After the split, the sampler had to visit the details row too, and that extra visit had to happen before the context filled up.

## Back to the join

We have clearly shown that while a decomposition can be lossless for SQL, it can change what a Relational Transformer computes in two different ways. When the whole input fits, as in the synthetic task, the split changes the attention patterns, and predictions moved by about 9 points even while the model received the same values. When the context fills up, as in F1, the split changes which facts gets sampled: nationality almost disappeared from the model's context. For these models, the schema is more than a data representation and is instead a core part of their computation. When designing models that work across relational data, we must consider the impact of these differences. As an example, for the same query, which relevant facts actually reached the model? And for the facts that did reach it, which cells could read each other? Current Relational Transformers promise to be *schema-agnostic*, but truly general relational foundation models should be robust to data representation and achieve true *schema-invariance*.


## Reproduction note

We used the same frozen RT v1 checkpoint throughout (`pretrain_rel-f1_driver-dnf.pt`). In a separate check on all 702 cases in the released F1 test split, we obtained 0.791 AUROC. The paper reports 0.820.<d-cite key="ranjan2026rt"></d-cite> The gap remains unexplained. The table-split experiment used the 95 driver-date queries described above.