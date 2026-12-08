---
layout: distill
title: A Pull Request Is No Longer a Request
description: Public dashboards now count millions of merged Pull Requests (PRs) from AI coding agents. If each merge is accepted work, it should show the lifecycle of a typical pull request, so we looked further at what happens underneath each PR. We observe that for most agent merges, the person who asked for the change also merged it, and we find that most have no reader (neither human nor AI) on the record. 
date: 2027-04-30
future: true
htmlwidgets: true

# Anonymize when submitting
authors:
  - name: Anonymous

# must be the exact same name as your blogpost
bibliography: 2027-04-30-pull-request-no-longer-a-request.bib

# Add a table of contents to your post.
#   - make sure that TOC names match the actual section names
#     for hyperlinks within the post to work correctly.
toc:
  - name: 4 Jobs of a Pull Request
  - name: The Data
  - name: The Request
  - name: Before the Agents
  - name: The Gate
  - name: The Unit
  - name: The Record
  - name: What a Merge Count Measures
  - name: Conclusion
---

With significant adoption of AI coding agents over the past 2 years, recent literature has explored the question of how often human maintainers accept pull requests (PRs) from an agent, and what are the reasons why they are rejected<d-cite key="watanabe2025agentic,li2026aidev,ehsani2026failed"></d-cite>. Given the sheer scale, we now have public dashboards which count the PRs that the coding agents open on public GitHub. PR Arena reports a staggering >8.4 million merged PRs from OpenAI's Codex alone<d-cite key="prarena"></d-cite>. LogicStar's 'Agents in the Wild' dashboard tracks the PR merge rate for each agent per day<d-cite key="logicstarinsights"></d-cite>. What's common between both dashboards is the high PR merge rate (Table 1) and how they both treat a merged PR as a unit of accepted work.

But if you view the lifecycle of a PR, the merge step is the final step. A typical PR starts with a request to a second person to accept the code changes. The reviewer can leave comments, approve it or request additional changes based on the review. If the PR is approved, the approval is tied to the current version of the code. The PR can also be linked to an issue. We call these the 4 jobs of a PR: a request, a review gate, a unit, and a record. We ask a simple question. If a merged agent PR counts as accepted work, does it capture the lifecycle of a typical PR? Through this post, we look one level deeper beyond the top-level merge count number and try to answer this question.

We sampled 170,000 PRs that 5 coding agents opened in October 2026 on public GitHub. For our baseline, we sampled PRs that people opened in October 2024 from GH Archive, before coding agents became prevalent. We then measured each job (see [4 Jobs](#4-jobs-of-a-pull-request)) for each PR in both datasets. For the top-3 agents, we found that for nearly every merge no second person merged or reviewed the PR. In contrast, the baseline numbers are much higher. We see two changes since 2024. First, most agent PRs now go to the author's own repository (69-85% vs 38% for people in Oct 2024). In a personal repository, a PR was rarely a request before the agents either. But these PRs are now most of the agent merges that the dashboards count. Second, consider PRs to another owner's repository where the author has write access. There, a second person merged or reviewed 50.9% of the merges of people in Oct 2024, but only 6.8-10.3% of the merges of the top-3 agents (see [Before the Agents](#before-the-agents)). However, a merge count on the public dashboards counts these PRs as if they adhere to the standard definition and lifecycle of a PR that all of us have internalized. A PR with no request and no reader is not a PR, but a commit with a web page.


Our main goal in this post is to ask the question above and look one level deeper. The answer also has downstream implications for the machine learning community. SWE-bench, which made agentic coding mainstream in ML research, built each task from a GitHub issue and the merged PR that resolved it. The code files of the PR became the reference solution, and the updated tests were used for verifying a new solution<d-cite key="jimenez2024swebench"></d-cite>. SWE-rebench and SWE-bench-Live go beyond the static SWE-bench and mine new tasks from GitHub continuously<d-cite key="badertdinov2025swerebench,zhang2025swebenchlive"></d-cite>. In addition, SWE-rebench and SWE-RL<d-cite key="wei2025swerl"></d-cite> also create new tasks for training agents with reinforcement learning (RL) from the same open-source public GitHub. 

These data collection pipelines worked because they relied on the following items: a) a linked issue, b) a changed test file and c) a human maintainer who accepted the change. Now, consider the agent merges from Oct 2026 that have a) and b) for popular repositories (>=100 stars). Most have no reader (human or AI) on record, so you cannot say with confidence if anyone is reviewing these code changes.

## 4 Jobs of a Pull Request

The name 'Pull Request' comes from git's `request-pull` command, which will "Generate a request asking your upstream project to pull changes into their tree"<d-cite key="gitrequestpull"></d-cite>. GitHub made a web page for it with a merge button. In a human team, the 4 jobs of a PR are:

1. **A request.** One person asks a second person to accept a change. The integrator, who decides, is not the author<d-cite key="gousios2015integrator"></d-cite>.
2. **A review gate.** A person (not the PR author) will read the changes before it can be merged. The review finds any defects, and it also spreads knowledge of the codebase across the team members<d-cite key="bacchelli2013expectations,sadowski2018google"></d-cite>.
3. **A unit.** The reviewer either accepts or rejects the change as a whole, and the approval captures the version that gets merged.
4. **A record.** The PR, or an issue linked to it, captures the reason for the code changes.

Each job leaves a trace on GitHub. For the *request*, a merge event records the account that merged the PR. For the *review gate*, each reader is recorded in the list of reviews. For the *unit*, the commits and the reviews are stored in order in the timeline. For the *record*, the PR is linked to an issue to capture its reason. Note that a missing trace does not mean that the job did not happen. For instance, a developer could review the code changes in a terminal and provide no review on GitHub. Therefore, in this post, "no reader" and "no linked issue" mean that we did not find traces for them in the GitHub data.

With agent PRs, a person `P` asks an agent for a code change and usually the agent writes the PR. In this post, the author of a PR is the person who asked for the change. For the top-3 agents by scale, i.e. Codex, Claude Code, and Cursor, the PR comes from the account of this person `P`. For Copilot and Devin, it comes from the agent account. A second person is someone who merges or reviews the PR and is not its author or a bot. We call a merged PR a *merge with a second person* if a second person merged it or reviewed it.

If you play the devil's advocate and claim that the developer who merges an agent PR is the reviewer, then it would not be entirely incorrect. It's true that in this scenario, the PR is still a request which comes from the agent to the developer. The agent wrote the code, which the developer had asked for, so other than the change in role and responsibilities, a PR should still be a PR. But, we disagree. Even though an agent PR is still technically a PR, there is still only one person involved in this scenario. There is no second person who judged the changes and then accepted the request. We argue that counting such agent PRs as accepted PRs dilutes the meaning of a PR. Therefore, for the remainder of this article, the developer who asked an agent for code changes is never the second person, even if the developer reads the code carefully.

## The Data

Before we unpack our observations, we explain how we retrieved the data for our analysis in this section. We crawled the PRs that five agents opened on public GitHub in October 2026 using the GitHub search API<d-cite key="githubapi"></d-cite>.

- Codex (OpenAI), Claude Code (Anthropic), and Cursor all open PRs from separate branches, whose names start with `codex/`, `claude/`, and `cursor/`<d-footnote>PRs from branches which did not adhere to this convention are not included in the data, e.g. if the developer opened a PR from a local agent session with a branch name without the prefix. These PRs can have a different pattern of review.</d-footnote>. A developer starts the agent, and the PR comes from the developer's own account.
- The Copilot coding agent (GitHub) opens PRs from `copilot/` branches, under the account `Copilot`.
- Devin (Cognition) opens PRs under the account `devin-ai-integration[bot]`.

We fetched each PR in its entirety by capturing all related information such as its commits, reviews, comments, events on its timeline, files and linked issues, as well as the star count for the repository.<d-footnote>The PRs were fetched between November 4 and 29, 2026, with the rule that each PR is at least 30 days old to allow its lifecycle to complete. The state of a PR i.e. open, closed, or merged, reported in our data is the state on the day it was fetched.</d-footnote> We could not fetch the full data for every agent PR for a month even if we wanted to, since GitHub's rate limits permit a reasonable API quota per account. Therefore, we limited the crawler to time windows across five different days of the week.<d-footnote>Each window lasts 4 hours for Claude Code, 8 hours for Codex, and 24 hours for Cursor, Copilot, and Devin.</d-footnote> Codex, Claude Code, and Cursor have the largest number of PRs. For each agent, we randomly sampled PRs with equal numbers from each window, to ensure that each window has the same weight and avoid bias. For Codex, Claude Code, and Cursor, we exclude the PRs that bot accounts opened<d-footnote>We define a bot account as one that ends in <code>[bot]</code> or <code>-bot</code>, or <code>Copilot</code>. Copilot and Devin open every PR from a bot account, so we keep their PRs. The same rule decides if a merge or a review came from a person or a bot.</d-footnote>.  We observed that Copilot and Devin's PR count is much lower in comparison, so we used all the PRs these agents opened instead of a random sample. In total, we have 170,024 PRs of the five agents, which we refer to as *the 2026 sample* going forward. The rest of this post focuses on Codex, Claude Code, and Cursor, the three agents with the most PRs.

Table 1 counts all PRs we fetched, as the dashboards count them: before our equal-weight sampling per time window, and whatever account opened them.

**Table 1.** All PRs in the five windows, next to two public dashboards. "Merged / all" divides the merged PRs by all PRs. "Merged / closed" divides them by the PRs that merged or closed without a merge. The last two columns come from the dashboards<d-cite key="prarena,logicstarinsights"></d-cite>.<d-footnote>Ready PRs are PRs that are not drafts. PR Arena counts all time and has no row for Claude Code. The LogicStar values cover October 1 to 16. Values for both dashboards are from November 29, 2026.</d-footnote>

| Agent | PRs | Repositories | Merged / all | Merged / closed | PR Arena: merged / ready | LogicStar: merged / closed |
|---|---:|---:|---:|---:|---:|---:|
| Codex | 64,433 | 22,255 | 87.7% | 93.6% | 90.9% | 93.4% |
| Claude&nbsp;Code | 67,786 | 23,438 | 94.9% | 97.5% | n/a | 97.6% |
| Cursor | 66,181 | 14,854 | 78.7% | 92.3% | 96.1% | 92.0% |
| Copilot | 10,018 | 5,246 | 71.3% | 85.0% | 95.9% | 85.4% |
| Devin | 9,047 | 1,439 | 69.6% | 85.7% | 66.0% | 88.0% |

We observe that the rates for "Merged/closed" for our crawl are within 2.3 points of the LogicStar rates. PR Arena divides by ready PRs over all time, so its rates differ. This comparison with the dashboards provides fidelity for our *2026 sample*. Even though our sample is much smaller in size, when compared to the much larger volumes of PRs being merged daily, it can be considered a good representative for further analysis and answer our question whether an agent PR captures the lifecycle of a typical PR?

For our baseline, we used the PRs that people opened in October 2024, before these agents became mainstream. We used GH Archive as our data source, and read PR events of September to November 2024 from the tables on BigQuery<d-cite key="gharchive"></d-cite>. We followed the same methodology that we used for our *2026 sample*, i.e. the same time windows, taking a random sample per equal-weighted time windows and recording a merge/review/approval only within 36<d-footnote>The median age of the 2026 PRs at the fetch.</d-footnote> days after the PR was opened. In total, we used 439,550 PRs, which we call *PRs of people* going forward.

We will release our analysis code and the aggregate data publicly later. Note that we will not release the data of single PRs as parts of it can be used to identify a person and GitHub requires anyone collecting personal information to keep it secure<d-cite key="githubaup"></d-cite>. In the following sections, we describe our analysis for each job one by one and share interesting observations for each.

## The Request

A *request* by definition needs two people: one person who asks, and the second person who decides. For the agent PRs, the person asking for code changes is the developer, and the person who decides/reviews/merges can be the same developer, another human reviewer, or a bot. Figure 1 uncovers who merged the agent PRs in our *2026 sample*.

<div class="row mt-3">
    <div class="col-sm mt-3 mt-md-0">
        {% include figure.liquid loading="lazy" path="assets/img/2027-04-30-pull-request-no-longer-a-request/who-merged.png" class="img-fluid rounded z-depth-1" alt="Figure 1. Three bars, one each for the top-3 most active agents in the 2026 sample: Codex, Claude Code, and Cursor. Each bar splits the merged PRs of one agent on the basis of who merged them: the author, a bot account, or a second person. The figure shows that the author/developer merged most of the agent PRs for each agent, whereas a second person merged <=4%." zoomable=true %}
    </div>
</div>
<div class="caption">
    <strong>Figure 1.</strong> Who merged the PRs of the top-3 most active agents in the 2026 sample. Each bar covers only the merged PRs from the 2026 sample.
</div>

For Codex and Claude Code, we find that the author who had made the request also merged almost all of the PRs. For Cursor, the account `cursor[bot]` merged about one in four, and the rest of the merges came from the author. An interesting finding is that a second person merged at most 1 in 25 of these agent PRs. In Figure 1, 'A bot account' covers `cursor[bot]` and automation accounts, such as `github-actions[bot]` and `mergify[bot]`. For Copilot and Devin, the share that a second person merged was low as well, about 1 in 40 for Copilot and 1 in 10 for Devin.

When we looked at the time to merge, we found it to be minutes. For each agent, roughly half of merges happened within 15 minutes of the PR being opened. For Claude Code, it was even lower and about 1 in 4 merges happened within one minute. Most of these PRs go to small repositories, for individual developers where there may be nobody else to ask. We found that >80% of agent PRs went to repositories with <=10 stars. Personal repositories are not new. Back in 2014, Kalliamvakou et al. warned that most GitHub repositories are personal<d-cite key="kalliamvakou2014promises"></d-cite>, but the difference to highlight now is that these agent PRs are now a significant part of public counts of agent success.

## Before the Agents

Self-merges are not new and were common before the agents became prevalent. To identify what changed, we measured the same jobs on the PRs of people from October 2024 (see [The Data](#the-data)).

Figures 2 and 3 split the PRs into two categories, based on where they are opened. Either a PR is in the author's own repository, or it's in another owner's repository. We further divide into subcategories depending on whether the PR comes from a branch or from a fork. This categorization is crucial as it reveals different patterns as it connects to access levels and permissions of the author. For instance, the author of a PR from a branch has write access (e.g. as a member of the company or lab that owns the repository), so the author can merge the PR directly. Figure 3 gives the share of merges with a second person, which covers the request and the reviews by people. [The Gate](#the-gate) section adds the AI reviews.

<div class="row mt-3">
    <div class="col-sm mt-3 mt-md-0">
        {% include figure.liquid loading="lazy" path="assets/img/2027-04-30-pull-request-no-longer-a-request/where-the-prs-go.png" class="img-fluid rounded z-depth-1" max-width="80%" alt="Figure 2. A grid of bars for the PRs of people in October 2024 and of top-3 agents in October 2026. It shows where the PRs are opened: to the author's own repository, or to the repository of another owner, with write access or from a fork." zoomable=true %}
    </div>
</div>
<div class="caption">
    <strong>Figure 2.</strong> Where the PRs are opened. Each bar is a share of all PRs of a group: people in October 2024, or the top-3 agents in October 2026. A PR from a branch of the repository shows that its author has write access.
</div>

<div class="row mt-3">
    <div class="col-sm mt-3 mt-md-0">
        {% include figure.liquid loading="lazy" path="assets/img/2027-04-30-pull-request-no-longer-a-request/second-person-merged-or-reviewed.png" class="img-fluid rounded z-depth-1" alt="Figure 3. A grid of bars for the merges of people in October 2024 and the top-3 agents in October 2026. It shows how often a second person merged or reviewed the PR, for each kind of PR in Figure 2 and for all merges." zoomable=true %}
    </div>
</div>
<div class="caption">
    <strong>Figure 3.</strong> Merges with a second person. Each bar is the share of a group's merges where a second person merged or reviewed the PR. The last column covers all merges, to provide an overall number across the categories.
</div>

A large chunk of agent PRs are opened in the author's own repository. In their own repositories, people also merged their own PRs in 2024, often within one minute. A second person rarely merged or reviewed them (Figure 3). So in a personal repository, a PR was rarely a request before the agents either.

In others' repositories, most agent PRs come from a new branch, so their authors can merge them as they have write access. For people PRs in 2024, a second person merged or reviewed ~50% of the merges. For agents, this share is much lower at about 10% or less (the shaded column of Figure 3). But, on the few agent PRs opened from forks, a second person merged or reviewed most PRs, as we observe for the people PRs. This highlights that in the absence of permissions to merge, a second person is usually included in the lifecycle. But, such PRs are a small fraction of the total agent PRs being opened and merged daily. Together, these 3 shares give the totals in the last column of Figure 3, which we highlight for a top-level comparison.

Counting by stars shows the same. Established repositories (>=100 stars, a threshold similar to AIDev<d-cite key="li2026aidev"></d-cite>) received fewer than 1 in 10 of the merged agent PRs. In these repositories, a second person merged or reviewed at most 1 in 3 of the merged agent PRs, much higher than the rate for personal repositories. In contrast, in 2024, a second person merged or reviewed about 75% of the merged PRs that people opened in such repositories.

## The Gate

The review gate is a reader who is not the author. We found two kinds of reader: 1) a second person who reviewed the PR, and 2) an AI review app. We count an AI review as a reader, but not an automated check such as a CI run. Counting the AI reviews is the generous choice for the agents. Figure 4 puts the gate and the size of the change together. It shows 100 merges of each agent, by size and by who read them.

<div class="row mt-3">
    <div class="col-sm mt-3 mt-md-0">
        {% include figure.liquid loading="lazy" path="assets/img/2027-04-30-pull-request-no-longer-a-request/100-merged-prs.png" class="img-fluid rounded z-depth-1" alt="Figure 4. Three grids of 100 squares, one each for the top-3 most active agents in the 2026 sample: Codex, Claude Code, and Cursor. Every square is a merged PR (default color is gray). The size of the square represents the number of lines changed, so the bigger squares show more lines changed vs a smaller square. Blue squares reflect if a person or AI review app read the PR. The figure shows that most squares are gray for each agent, irrespective of whether the PR is big or small." zoomable=true %}
    </div>
</div>
<div class="caption">
    <strong>Figure 4.</strong> What 100 merged agent PRs look like. Each square is one merge, in proportion to the merges of each agent in the 2026 sample. The size of a square shows the changed lines. The color shows the strongest review trace. The gray squares are the merges with no reader.
</div>

Most merges have no reader on record, at least four in five for each agent. Even in repositories with 100 or more stars, more than half of the agent merges had no reader. In Figure 4, the large squares are gray about as often as the small ones. About a quarter of the merges change more than 1,000 lines, and at least four in five of these have no reader on record.

For the reviews that do exist, bots wrote most of them. We identified 30 AI review apps by hand, from the bot accounts with the most reviews and inline comments on the PR. We then created rules to sort each text from the bot into a) findings, b) a clean result, c) a limit notice, or d) no run for another reason. A review from a bot counted only when it reported findings or a clean result. For most bots, the agent vendor often provided a bot app for reviewing. For instance, Codex review app of OpenAI (`chatgpt-codex-connector[bot]`) is the most frequent reviewer for Codex merges, and Bugbot (the review app of Cursor) for Cursor merges. We observed cross-vendor usage too, where the Codex review app was also the most frequent reviewer of Claude Code merges.

Funny enough, even though these bot review apps were installed, some AI reviews did not run due to usage limits. We found a notice instead of a review, e.g., Codex review app said "You have reached your Codex usage limits for code reviews". On about 1 in 30, a notice like this was the only AI-review trace (Figure 4). These PRs still merged with the limit notice and without an actual review.



Another component of a review gate is the automated check, such as a CI run. Our data found that a check other than an AI review did run on most merges, also on most of the merges with no reader.<d-footnote>We fetched the checks of a random sample of 2,000 merges per agent on December 4, 2026. GitHub still had 1,900 to 1,946 of them. A check shows its state on that day, not at the merge.</d-footnote> But a check runs only the steps that the repository defines, and it does not read the change. For each agent, at least 16.9% of the merges had no reader and no check.

Our findings show that the *review gate* is absent from most agent PRs. Even when the AI reviews count as readers, these agent merges have no reader more often than the merges of people did (81.4-90.9% vs 70.9%, Figure 5). In the author's own repository, it is the other way around. People rarely had a reader there in 2024 (3.8%), and AI review apps now read some of the agent merges (7.6-16.0%).

## The Unit

A PR is an atomic unit, i.e. when the reviewer accepts or rejects the change, the decision stands for the current version of changes as a whole. On the GitHub timeline, a PR stores its commits and reviews in the order they arrive. So we can check if a commit came after the last review. Table 2 gives the shares.

**Table 2.** Commits after a review, in the merged PRs of the 2026 sample. 

| | Codex | Claude Code | Cursor |
|---|---:|---:|---:|
| A review by an account other than the author | 14.5% | 8.1% | 10.0% |
| Of the reviewed merges, a commit after the last review | 37.0% | 47.3% | 27.3% |
| An approval by a person | 3.0% | 0.8% | 0.8% |
| Of the approved merges, a commit after the last approval | 14.2% | 19.7% | 14.3% |

Given that very few merges had a review (bot reviews count, bot comments do not), the numbers for this analysis are minuscule. To put things into perspective and show how small the numbers are, the raw numbers for the row 'An approval by a person' are 1,319, 385, and 315 out of 44,415, 47,951, and 41,729 merges. Likewise, in 27-47% of the reviewed merges, a commit came after the last review and there was no follow-up review that covered the updated code in those PRs.


Even though the numbers for merges that a person approved are minuscule, we do not observe much change in the unit job for the two time periods: before the agents and our *2026 sample*. In 2024, a commit came after the last approval by a person in 15.6% of the approved merges. This rate is in line with what we observe for the agents in the last row in Table 2. Even if you extrapolate that a larger version of our *2026 sample* will maintain the same rate of commits after the last approval, there is still one point that can't be disputed. The review gate findings still hold, so in terms of raw counts, very few agent merges have an approval for the unit to cover.

## The Record

The *record* captures the reason behind the PR i.e. why are the code changes needed? Usually, the record is tracked by an issue which is linked to a PR. The link can be added in two ways. The PR description can include a specific keyword, such as 'Closes', 'Fixes' etc., or the issue itself can mention a PR. In this section, we analyze how the record has changed for agent PRs. Table 3 below provides the share for the top-3 agents from our *2026 sample*.

**Table 3.** The record of the agent PRs in the 2026 sample. The issue links are shares of all PRs.

| | Codex | Claude Code | Cursor |
|---|---:|---:|---:|
| An issue links to the PR | 8.3% | 6.1% | 4.4% |
| Of the linked issues, the author of the PR filed the issue | 88.0% | 91.3% | 77.9% |
| The description mentions the agent in a footer, marker comment, or link | 1.0% | 93.0% | 90.1% |
| The description links to the session of the agent | 1.0% | 76.7% | 89.9% |

We observe that very few agent PRs (4-8% per agent) are linked to an issue, and most of these issues were filed by the same developer who then asked the agent to make the code changes. We did not find any linked issue for the remaining agent PRs in GitHub. Based on our experience with these agents, we posit that the task details for these remaining PRs are either not recoverable from GitHub (if they were provided to the agent in the chat session), or present in the PR description. 


So, we dive deeper into the PR descriptions and analyze them. At a first glance, we observe that almost all merged PRs have a description with the median length of >150 words. Claude Code and Cursor descriptions have a special footer, a marker comment, or a link. For example, Claude Code adds the footer `🤖 Generated with [Claude Code](https://claude.com/claude-code)`. Cursor uses HTML comments to wrap the description text, which are hidden in the UI, but visible when you view the raw markdown text: `<!-- CURSOR_AGENT_PR_BODY_BEGIN -->` and `<!-- CURSOR_AGENT_PR_BODY_END -->`. These descriptions are usually a summary of the code changes generated by the agents. Most Claude Code and Cursor descriptions also link to the agent session ID in which the agent got its task. We think these links are primarily meant as back references for the agent in the future for debugging purposes. For our analysis, we could not retrieve details from these sessions since they are private sessions.

We randomly sampled 100 merges per agent and used an LLM-as-a-judge to check whether the PR's title and description recorded the reason for the code changes.<d-footnote>Claude Haiku 5.5 labeled each merge twice, with one written rule. When the two labels differed (26 of the 300 merges), we chose the label by hand.</d-footnote> We found that for roughly 60% of PRs, the description did capture the reason as the problem (current behavior), a need (why?), or a goal (expected behavior) behind the code changes. The remaining 40% however, only captured what was changed.


The missing issue is not specific to agent PRs. For people PRs in 2024, we found that a closing keyword in the PR description linked an issue to very few PRs (4.0%, Figure 5). But, this has downstream effects.

This pattern where there is no issue which captures the reason for the code changes, and instead the reason lives in the PR description matters for the SWE-bench-style data collection pipelines we mentioned. SWE-bench takes the problem statement of a task from the linked issue<d-cite key="jimenez2024swebench"></d-cite> and extensions of SWE-bench adopt similar approaches. If you ran this pipeline today, it would skip most of the agent PRs. Extracting the task from the PR description also leads to another problem, since they also capture a brief note on what changed and why. This is in contrast to the standard issue descriptions which do not necessarily reveal the solution.

## What a Merge Count Measures

Putting it all together across the 4 jobs we covered, we observe that most agent PRs from our *2026 sample* do not do the first two jobs: the request and the gate. For most of the agent PRs, the person who asked the agent for code changes also decided on the PR, and no second person (or AI review) read the code changes in the PR. These are new gaps we observe in the lifecycle of people PRs vs agent PRs (Figures 3 and 5). The numbers for the remaining 2 jobs: the unit and the record, look similar to the period before the agents, but with caveats which we covered.

<div class="row mt-3">
    <div class="col-sm mt-3 mt-md-0">
        <iframe src="{{ 'assets/html/2027-04-30-pull-request-no-longer-a-request/four-jobs-2024-2026.html' | relative_url }}" title="Figure 5. The four jobs of a PR, for people PRs in October 2024 and for the 3 agents: Codex, Claude Code, and Cursor in October 2026. Buttons select the kind of PR." loading="lazy" frameborder="0" scrolling="no" width="100%" height="540" class="rounded z-depth-1"></iframe>
    </div>
</div>
<div class="caption">
    <strong>Figure 5.</strong> The four jobs, for people PRs in October 2024 and for the top-3 most active agents in October 2026. The buttons select the kinds of PR of Figure 3, or the repositories with 100 or more stars. For 2024, a rebase after the approval also counts as a commit.
</div>

In Oct 2024, before the agents became mainstream, when people wrote PRs for another owner's repository, they were meant for other people to read, understand and accept/reject or provide comments. A merged PR carried weight. Today, based on our *2026 sample*, for most agent PRs a merge does not carry the same weight. Instead it now stands for something else entirely: the developer used an agent and kept the result.
A count of such merges measures tool-usage, i.e. how much people use agents as tools. It does not measure how often a second person accepted the work.

## Conclusion

We started with a simple question. If a merged agent PR counts as accepted work on public dashboards, *does* it capture the lifecycle of a typical PR? Through our analysis on the *2026 sample*, we find that for most agent merges on public GitHub, the answer is a resounding **NO**.

Prior work<d-cite key="mcintosh2014impact"></d-cite> has shown for human projects that components with low review coverage had more defects found after release. Based on our findings, a natural question that comes to our mind is: Does the same hold true for agent PRs merged without a reader? And do the models that are trained on data collected from these merges inherit the same defects?

The final step of most agent PRs is still a merge. The first step is no longer a request. We posit that a PR with no request and no reader is not a PR, but a commit with a web page.
