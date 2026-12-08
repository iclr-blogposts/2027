---
layout: distill
title: "What Is Agent Memory a Memory Of? Reading ReasoningBank Through a Classic Study of Diagrams"
description: We revisit ReasoningBank, a recent ICLR paper on agent memory, through Jill Larkin and Herbert Simon’s account of why diagrams help with problem solving. Which memories could a better interface replace, and does making memories more general make them more useful? We categorize several memories from the paper’s agent memory bank, finding that some of what looks like an agent learning to reason may be an agent learning to work around how it sees the page and that the utility of remembering principles vs application instructions may depend on model capabilities.
date: 2027-04-30
future: true
htmlwidgets: true
hidden: false

# anonymized for review
authors:
  - name: Anonymous

bibliography: 2027-04-30-what-is-agent-memory-a-memory-of.bib

toc:
  - name: "1. A memory about something no person ever sees"
  - name: "2. Why the same information can cost more to use"
  - name: "3. Sorting what ReasoningBank remembers"
  - name: "4. What the memory contents tell us"
  - name: "5. From directions to principles"
  - name: "6. Implications and scope"
---

## 1. A memory about something no person ever sees

“…it’s crucial to first re-check the element’s current identifier…” – this memory is one the agents in ReasoningBank <d-cite key="ouyang2025reasoningbank"></d-cite> saved after performing a web use task. What does this even mean? Well, an element identifier is the number labeling each element in the *accessibility tree*, a text outline of the page that browsers build for screen readers and that the agent reads instead of seeing the page. A person never sees these numbers, let alone re-checks them. For the agent, this gotcha presumably made it into memory after the agent learned by clicking one that had changed. In the same memory bank sits “Before scanning, always leverage any available search or filter functionalities.” Now, this is a reminder a person performing a web task would find useful.

This memory bank, like others <d-cite key="tan2026hmt"></d-cite>, mixes memories about the world itself with memories specific to the agent’s view of it. We suspect that, just like human memories about how to do certain tasks with certain tools, the latter might become unnecessary when the interface is intuitive, follows a standard that all similar interfaces follow, and puts all the buttons you need right there.

For a sense of scale, ReasoningBank (a memory framework used with a web agent that writes short notes on what worked and what failed after each task and reuses them on later tasks) found an increase from 40.5% to 48.8% in success rate on its 684-task evaluation of WebArena <d-cite key="zhou2024webarena"></d-cite> (a benchmark of 812 tasks on self-hosted copies of sites like online stores, code repositories, and forums) with Gemini 2.5 Flash when memory was added. AgentOccam <d-cite key="yang2024agentoccam"></d-cite> (a web agent that does not carry memory across tasks and instead simplifies what the agent sees and what it can do) reports an improvement from 16.5% to 43.1% in success rate by changing only the agent’s view (by reducing the page text presented to the agent) and the actions available to the agent (i.e. removing rare actions). ReasoningBank’s memories include “Detect pagination mode” and “Avoid infinite scrolls,” while one step of AgentOccam’s gain (25.9% to 31.7%) came specifically from removing scrolling, because agents “engage in aimless and repetitive scrolling when an essential link is not visible at the top of the page” <d-cite key="yang2024agentoccam"></d-cite>. The two systems address related navigation difficulties through different mechanisms: stored instructions in ReasoningBank and interface changes in AgentOccam. Though we cannot directly compare these results, as the models and setups are different, they raise an interesting question: *what should be solved via information representation or interface, and what should be solved via learning or memory?*

We turn to **Larkin and Simon’s “Why a Diagram is (Sometimes) Worth Ten Thousand Words”** <d-cite key="larkin1987diagram"></d-cite>, a classic cognitive science paper that discusses when the same information is cheap to use when presented in one form but expensive in another form, and what a solver has to know to tell the difference. Even when the rendered page and its accessibility tree expose the same task-relevant information, that information can take different amounts of work to find and use.

## 2. Why the same information can cost more to use

In their paper, Larkin and Simon look at physics and geometry problems presented as structured sentences or diagrams. They describe how a solver would work through each version: what it knows, what it needs to look for, and what it can conclude from what it finds. Two representations can contain the same information (they are **informationally equivalent**) and still differ in how much work it takes to use them (they are not **computationally equivalent**) <d-cite key="larkin1987diagram"></d-cite>. For example, something obvious in a diagram might take several steps to work out when all the relationships are written as prose.

{% include figure.liquid path="assets/img/2027-04-30-what-is-agent-memory-a-memory-of/pulley-sentences-vs-diagram.png" class="img-fluid" %}
<div class="caption">The same pulley problem as sentences (Larkin and Simon&#39;s wording) and as a diagram (our drawing) <d-cite key="larkin1987diagram"></d-cite>. Pulley A, Pulley C and the second weight are each described across two of the three numbered statements; the diagram draws everything attached to each of them in one place.</div>

Larkin and Simon split this work into three pieces. First, the solver has to find the relevant information: **search**. Then it has to recognize that what it found fits a rule it knows: **recognition**. Finally, it applies the rule to reach a conclusion: **inference**. In Larkin and Simon’s examples, diagrams save significant work in the first two steps by putting things that are used together next to each other. In a written description, those same things might be mentioned several sentences apart, leaving the solver to find them and match their labels before doing anything with them.

**Both recognition and inference depend on what the solver already knows how to do.** For recognition, Larkin and Simon give the example of a chess player recognizing an open file on a board. An experienced player “sees” a useful feature of the position, while a beginner may only see individual empty squares. For inference, knowing a physics principle doesn’t necessarily tell you how to apply it to the problem in front of you. The authors describe inference rules as “directions for applying these principles,” and these matter whether the problem is written out or drawn <d-cite key="larkin1987diagram"></d-cite>.

Thus, *“better”* *depends on who or what is using the representation, and what they know how to do with it*: diagrams “are useful only to those who know the appropriate computational processes for taking advantage of them” <d-cite key="larkin1987diagram"></d-cite>. Furthermore, a diagram has to group the right information together, otherwise its utility diminishes. Additionally, text could have an added index that speeds up search, as Larkin and Simon point out. The advantage of either representation comes from how information is organized and accessed in the particular situation.

Now consider a product-listing page. A person might recognize pagination from a row of page numbers with arrows on either side beneath the products. In a long accessibility tree, “Next Page” might be one line among hundreds of product names, prices, and links. The agent has to find that line (**search**), recognize that it matters for completing the request (**recognition**), and use its identifier to click it. On the other hand, the fix need not be a picture: a text interface could expose the pagination controls directly, in a predictable place, so the agent can find them without having to interpret a screenshot.

{% include figure.liquid path="assets/img/2027-04-30-what-is-agent-memory-a-memory-of/listing-vs-accessibility-tree.png" class="img-fluid" %}
<div class="caption">A simplified product-listing page we built in the style of WebArena&#39;s shopping site (left) and an excerpt of its accessibility tree as extracted by Chromium (right), with the pagination controls highlighted in both. A person sees the page numbers as one row under the products; the agent reads them as separate lines after every product.</div>

This brings us back to the memories. When an agent saves “Detect pagination mode,” how much of it is useful knowledge about completing the task, and how much is a reminder to search for something its current view makes hard to notice? A single memory might contain both.

## 3. Sorting what ReasoningBank remembers

ReasoningBank receives 684 WebArena tasks one at a time. After each attempt, an LLM judges whether it succeeded, and the system extracts up to three memory items from the experience. Note that in the paper’s check on WebArena-Shopping, the judge agreed with the ground-truth labels only 72.7% of the time, so these judgments are not necessarily correct. For a new task, the system retrieves the memory items associated with the most similar past query and puts them into the agent’s system prompt. After each completed task, its query, the agent’s attempt, and the extracted memory items are added to a shared memory bank for use on future tasks, and no pruning or merging is done <d-cite key="ouyang2025reasoningbank"></d-cite>. The released browsing code defaults to a text accessibility tree without screenshots ([run.py](https://github.com/google-research/reasoning-bank/blob/ed80611788292ea739f1effd31f16c53823b8a0d/WebArena/run.py#L98-L112)). In that default configuration, the agent receives the text tree without a screenshot of the rendered page.

We will now try sorting some tips by asking: *would an experienced web user looking at the rendered page need this tip?* Note that being “experienced” matters here for the same reason it mattered in the chess example: someone unfamiliar with a task may need instructions even when the relevant information is clearly presented.

- If an experienced user looking at the rendered page would not need the tip, because the work it describes comes from the agent’s interface and a different interface could remove it entirely, we call it a **possible interface repair**.
- If it would remain useful to an experienced person, we call it **general task advice**. This includes both strategies for how to proceed (e.g., using filters before scanning) and requirements for a satisfactory answer (e.g., checking that the answer is complete).
- Some tips are **ambiguous** because their utility depends on both the task and how the website presents it.

<table>
  <thead>
    <tr><th>Tip</th><th>Category</th><th>Why we put it here</th><th>ReasoningBank figure</th></tr>
  </thead>
  <tbody>
    <tr><td>Re-check the element’s current identifier.</td><td>Possible interface repair</td><td>Keeping track of changing action identifiers is specific to how the agent interacts with the page.</td><td>Fig. 6</td></tr>
    <tr><td>Detect pagination mode.</td><td>Possible interface repair</td><td>The interface could explicitly expose whether and how more results are available.</td><td>Fig. 1</td></tr>
    <tr><td>Find and click Next Page, Page X, or Load More.</td><td>Possible interface repair</td><td>A consistent action for requesting more results could replace searching for several possible controls.</td><td>Fig. 6</td></tr>
    <tr><td>Avoid infinite scrolling and use a fallback.</td><td>Possible interface repair</td><td>The action interface could limit repeated scrolling that reveals no useful new information.</td><td>Fig. 1</td></tr>
    <tr><td>Adjust the number of items displayed per page.</td><td>Ambiguous</td><td>This can help a person too, but its value depends on the costs of reading and navigating pages.</td><td>Fig. 17</td></tr>
    <tr><td>Filter products first to reach the right category (used to find men’s shoes).</td><td>Ambiguous</td><td>A person might also need to learn where the site puts this filter; missing visual cues could make the agent’s search harder.</td><td>Fig. 16</td></tr>
    <tr><td>Use My Orders rather than relying on Recent Orders.</td><td>Ambiguous</td><td>Knowing that recent orders are incomplete is useful, while the interface determines how clearly that distinction is presented.</td><td>Fig. 15</td></tr>
    <tr><td>Prioritize account sections when looking for personal information.</td><td>General task advice</td><td>It directs the search toward a part of the site likely to contain the answer.</td><td>Fig. 2</td></tr>
    <tr><td>Optimize the search query.</td><td>General task advice</td><td>Choosing more precise search terms can reduce irrelevant results for a person or an agent.</td><td>Fig. 17</td></tr>
    <tr><td>Use search or filters before scanning.</td><td>General task advice</td><td>It recommends a method for narrowing the search before inspecting results individually.</td><td>Fig. 6</td></tr>
    <tr><td>Use the available filters.</td><td>General task advice</td><td>It suggests using the task’s constraints to reduce the set of results.</td><td>Fig. 17</td></tr>
    <tr><td>Cross-reference the current view with the task requirements.</td><td>General task advice</td><td>Finding information is not enough; it must answer the question being asked.</td><td>Fig. 6</td></tr>
    <tr><td>Ensure completeness before reporting.</td><td>General task advice</td><td>A request for all matching results requires checking that the answer is complete.</td><td>Fig. 6</td></tr>
  </tbody>
</table>
<div class="caption">Tips from the memory excerpts and case studies shown in the ReasoningBank paper. Some rows come from the same memory item, and the paper does not always show full memory items. By our sort, four tips are possible interface repairs, three are ambiguous, and six are general task advice.</div>

Of course, there is room to disagree with this categorization. For example, with the pagination tip a person can also overlook another page of results, so “Detect pagination mode” might mean noticing a button that the representation makes hard to find, or remembering that the task requires examining additional pages. A different interface could help with the first, while the second would remain useful advice even after that change.

These examples were chosen by the authors to illustrate their system, so the tally doesn’t say anything about the proportions in the full memory bank. What it *does* show is that possible interface repairs and general task advice can get quite intertwined, sometimes even within a single memory item. We need to separate those contributions before deciding which memories a better interface would make unnecessary.

## 4. What the memory contents tell us

These three groups (task advice, interface repair, ambiguous) suggest different reasons a memory might help, therefore pointing to different changes we should make to an agent system.

- **Possible interface repairs** point to work the interface leaves to the agent. If the agent repeatedly needs to remember how to find pagination controls, perhaps its view should expose those controls more clearly. These memories could help diagnose poor organization, although their presence alone does not measure it. That is, we would still need to show that changing the interface consistently removes the difficulty which the memory addresses.
- **General task advice** can preserve knowledge about particular websites and reusable methods for completing tasks. For example, knowing where a website keeps the complete order history or which kinds of search terms work well can save exploration even when the interface is easy to navigate and are sensible things to retain in memory.
- **Ambiguous items** can contain both. “Use My Orders rather than Recent Orders” might teach the agent a useful fact about where the site keeps its records or it might compensate for a view that makes the distinction between those sections difficult to recognize.

For builders, this suggests a practical division of work. When a recurring memory compensates for how the agent receives page information, consider putting the solution into the page’s text representation itself. When the difficulty concerns how the agent acts (e.g. re-checking element identifiers, which can change when the page reloads or updates) the solution may belong in the action interface instead. Knowledge about the website and methods for completing its tasks can remain in memory.

Of course, neither choice is free: interface code needs maintenance, while memories need to be generated, retrieved, applied appropriately, and kept up to date. This is also not an argument that text is inherently a poor representation. As Larkin and Simon point out, text can also be indexed and organized for efficient access <d-cite key="larkin1987diagram"></d-cite>. A predictable textual field saying, “More results available,” paired with a consistent navigation action, might remove the need to search a long accessibility tree. The relevant improvement is in how the information is organized and accessed.

Existing work provides support for both approaches. AgentOccam demonstrates that the observation and action interfaces are substantial levers for performance. It removed scrolling in response to agents engaging in “aimless and repetitive scrolling,” and supplied the full-page content instead <d-cite key="yang2024agentoccam"></d-cite>. That change addressed a recurring difficulty directly in the interface.

But improving the interface does not necessarily make memory unnecessary. PlugMem <d-cite key="yang2026plugmem"></d-cite>, using AgentOccam with GPT-4o as its base web agent, reported online success rates increasing from 42.1% to 52.6% on Shopping and from 37.8% to 51.4% on GitLab when it added its memory modules, which run on Qwen2.5-32B and fall back to GPT-4o when Qwen's output has high perplexity. These online sets are small (38 Shopping and 37 GitLab tasks), and the AgentOccam numbers are taken from earlier work rather than rerun. While these results do not isolate stored memories alone, they do show that a memory-augmented system can improve on an agent whose interface has already been simplified.

HMT <d-cite key="tan2026hmt"></d-cite> makes a particularly relevant distinction. It argues that flat memories entangle “high-level task logic with site-specific action details,” opting to separate intent, intermediate stages, and action patterns. Our concern therefore overlaps with an existing problem in memory design: useful task knowledge needs to be separated from details that may not apply in the current situation.

## 5. From directions to principles

There is another distinction worth making within these memories: some state what should hold and others explain what to do in a particular situation. This cuts across our categories from [Section 3](#3-sorting-what-reasoningbank-remembers). Both an interface repair and a memory containing general task advice can be written as a concrete instruction or a broad statement.

Larkin and Simon make this distinction clear in a physics example. “The total force on an object at rest is zero” is a principle and to solve the pulley problem, the solver needs directions for applying it: for example, if a weight hangs from just one rope, the tension in that rope equals the weight. These directions connect a recognizable situation to an inference the solver can make. The authors argue that principles “must be rewritten as active inference rules,” and suggest that students may struggle because they “learn principles, and do not translate them into inference rules” <d-cite key="larkin1987diagram"></d-cite>.

Now we look again at the timeline in ReasoningBank’s Figure 6. Reading the excerpts from left to right:

{% include figure.liquid path="assets/img/2027-04-30-what-is-agent-memory-a-memory-of/reasoningbank-figure6.png" class="img-fluid" %}
<div class="caption">Figure 6 from ReasoningBank, reproduced from the original paper <d-cite key="ouyang2025reasoningbank"></d-cite>.</div>

- The first excerpt describes looking for and clicking “Next Page,” “Page X,” or “Load More” links.
- The next says to “re-check the element’s current identifier.”
- The following excerpt recommends using search or filters before scanning and ensuring completeness before reporting.
- The final excerpt begins, “Regularly cross-referencing the current view with the task requirements helps prevent errors…” <d-cite key="ouyang2025reasoningbank"></d-cite>

The authors present this as an example of memories developing from low-level actions into high-level reasoning. Applying Larkin and Simon’s distinction, we can also read it as a shift from specific directions toward a more general requirement: what the agent finds should satisfy what the task asks for.

“Ensure completeness” tells the agent what a satisfactory answer requires but does not tell it how to establish completeness on the page in front of it. For a product-listing task, that might require checking whether more pages exist, whether a filter excluded relevant products, or whether the current section contains the full set of records. These are examples of the work needed to turn the requirement into actions.

The final excerpt in the figure is not purely a principle either, as it continues by telling the agent to “reassess available options such as search filters, alternative sections” when the current information does not match expectations. It therefore combines a general requirement with directions for responding to a problem. The distinction between principle and inference rule concerns how much guidance each memory supplies about when and how to act.

If an LLM already knows how to turn a broad requirement into the appropriate steps, the more general memory could transfer well across websites without preserving irrelevant details. Otherwise, concrete directions could save the model from having to work out those steps again. Larkin and Simon’s point gives us a framework to examine that tradeoff rather than treating abstraction itself as evidence of improvement.

ReasoningBank reports overall benefits from memory, but Figure 6 does not establish whether its final excerpt helps more than its earlier ones. Whether and for which tasks and models the later memory is more useful remains unmeasured.

## 6. Implications and scope

Looking at what an agent remembers can tell us something about the system around it. A recurring memory may capture useful knowledge about a task or environment, identify a difficulty in the agent’s interface, or combine both. Those possibilities suggest different next steps for **builders**:

- **Inspect what the memory bank contains.**
  - Distinguish knowledge about completing tasks from instructions for handling the agent’s particular view and actions. A single memory can also contain both.
- **Use recurring possible interface repairs to guide interface changes.**
  - If the agent repeatedly learns how to locate the same controls, consider exposing those controls more consistently. The relevant test is whether the change empirically removes the difficulty that the memory addresses.
- **Preserve useful inference steps when generalizing a memory.**
  - “Ensure completeness” leaves the agent to work out how to check completeness on the current task. A direction such as “Before reporting all results, check whether another page exists” supplies one of those steps explicitly. When extracting memories, consider which steps are worth retaining because the model would otherwise have to derive them again. The appropriate level of detail depends on what the model can reliably work out for itself.

For **evaluators**, two comparisons matter.

- **Measure whether memory’s benefit depends on the interface.**
  - Compare the improvement from adding the same memories under the original and reorganized interfaces, using a baseline without memory for each.
- **Measure whether generalizing a memory improves its usefulness.**
  - Compare concrete directions with more abstract versions drawn from the same experience, keeping the model and evaluation tasks fixed. Check task success, tokens used, and the number of browsing actions for each version, including on unfamiliar sites where abstraction might help with transfer.

Model capability is another open question. A more capable model might need fewer instructions for navigating a familiar interface, while being better able to apply general task advice to an unfamiliar website. ReasoningBank’s WebArena gains of 8.3, 7.2, and 4.6 percentage points across its three evaluated models do not resolve this question <d-cite key="ouyang2025reasoningbank"></d-cite>, as they don’t isolate capability as the cause of the different gains, or distinguish the contribution of interface repairs from task knowledge. Larkin and Simon give us a reason to expect the answer to depend on what the solver (LLM agent) already knows how to do.

ReasoningBank explicitly focuses on “what should be stored and reused” <d-cite key="ouyang2025reasoningbank"></d-cite>. Our reading, informed by Larkin and Simon, asks how that choice depends on the agent’s interface and which reasoning steps the model can reliably supply for itself.

Our examples identify candidates for a distinction worth testing: task knowledge that remains useful across interfaces, and procedures whose usefulness depends on a particular interface difficulty.

Before asking whether an agent remembers, ask what its memory is a memory of.
