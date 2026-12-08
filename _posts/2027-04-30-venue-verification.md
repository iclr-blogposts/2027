---
layout: distill
title: "Machine Learning Conferences Should Operate Their Own AI Checks for Errors"
description: This blog post argues that machine learning conferences should operate their own AI checks for errors as part of official review, starting with a pilot on one track, and that these checks should go beyond current AI reviews by rerunning released code and allowing the authors an opportunity to respond to every finding. To estimate what such a check would find, we applied one AI checking procedure to 56 ICLR orals and spotlights with formal claims and released code, drawn at random, 14 from each of 2021, 2022, 2025, and 2026. Although all 56 had been accepted as orals or spotlights, sessions of one model upheld a Major or Critical finding in 50 of them, with 122 of the 241 such findings needing the released code.
date: 2027-04-30
future: true
htmlwidgets: true
hidden: true
related_posts: false

authors:
  - name: Anonymous

bibliography: 2027-04-30-venue-verification.bib

toc:
  - name: Evidence from AI, verdicts from people
  - name: One check per venue, paid by the venue
  - name: Reruns of released code within a budget
  - name: A manuscript check for authors before the deadline
  - name: Methods
  - name: Results
  - name: Six cases
  - name: A few model-hours per paper
  - name: Alternative views
  - name: A pilot on one track first
  - name: Appendix

_styles: >
  .tldr { border: 1px solid #111; background: #fff; color: #111; padding: 0.9rem 1.1rem 0.4rem; margin: 1.2rem 0 1.6rem; }
  .tldr p, .tldr li, .tldr ol { color: #111 !important; }
  .tldr p { margin-bottom: 0.4rem; }
  .tldr ol { margin-bottom: 0.4rem; padding-left: 1.2rem; }
  .report { border: 1px solid #111; background: #fff; color: #111; padding: 0.9rem 1.1rem 0.4rem; margin: 1.2rem 0 1.6rem; }
  .report p, .report li { color: #111 !important; }
  .report ul { margin-bottom: 0.6rem; padding-left: 1.2rem; }
  .post-figure iframe { border: none; display: block; }
  .caption { font-size: 0.9rem; color: #444; margin: 0.3rem 0 1.6rem; }
  details { border-top: 1px solid #111; border-bottom: 1px solid #d0d0d0; padding: 0.4rem 0; margin: 0.8rem 0 1.4rem; background: #fff; }
  details summary { cursor: pointer; font-weight: 600; }
  d-article code { background: #fff; border: 1px solid #d0d0d0; color: #111; padding: 0 0.2rem; }
  d-article details { background: #fff !important; border-radius: 0 !important; border: none !important; border-top: 1px solid #111 !important; border-bottom: 1px solid #d0d0d0 !important; padding: 0.4rem 0 !important; }
  d-article details summary { color: #111 !important; background: #fff !important; }
  d-article details, d-article details p, d-article details li, d-article details h4, d-article details td, d-article details th { color: #111 !important; }
  @media (max-width: 1179px) { iframe[src*="/atlas.html"] { height: 792px !important; } }
  @media (max-width: 999px) { iframe[src*="/atlas.html"] { height: 830px !important; } }
  @media (max-width: 767px) { iframe[src*="/atlas.html"] { height: 830px !important; } }
  @media (max-width: 480px) { iframe[src*="/atlas.html"] { height: 990px !important; } }
  @media (max-width: 1179px) { iframe[src*="/dropout.html"] { height: 585px !important; } }
  @media (max-width: 999px) { iframe[src*="/dropout.html"] { height: 640px !important; } }
  @media (max-width: 767px) { iframe[src*="/dropout.html"] { height: 642px !important; } }
  @media (max-width: 480px) { iframe[src*="/dropout.html"] { height: 795px !important; } }
  @media (max-width: 1179px) { iframe[src*="/effort.html"] { height: 630px !important; } }
  @media (max-width: 999px) { iframe[src*="/effort.html"] { height: 661px !important; } }
  @media (max-width: 767px) { iframe[src*="/effort.html"] { height: 751px !important; } }
  @media (max-width: 480px) { iframe[src*="/effort.html"] { height: 925px !important; } }
  @media (max-width: 1179px) { iframe[src*="/evidencebar.html"] { height: 578px !important; } }
  @media (max-width: 999px) { iframe[src*="/evidencebar.html"] { height: 766px !important; } }
  @media (max-width: 767px) { iframe[src*="/evidencebar.html"] { height: 843px !important; } }
  @media (max-width: 480px) { iframe[src*="/evidencebar.html"] { height: 812px !important; } }
  @media (max-width: 1179px) { iframe[src*="/funnel.html"] { height: 604px !important; } }
  @media (max-width: 999px) { iframe[src*="/funnel.html"] { height: 650px !important; } }
  @media (max-width: 767px) { iframe[src*="/funnel.html"] { height: 721px !important; } }
  @media (max-width: 480px) { iframe[src*="/funnel.html"] { height: 982px !important; } }
  @media (max-width: 1179px) { iframe[src*="/landscape.html"] { height: 507px !important; } }
  @media (max-width: 999px) { iframe[src*="/landscape.html"] { height: 521px !important; } }
  @media (max-width: 767px) { iframe[src*="/landscape.html"] { height: 593px !important; } }
  @media (max-width: 480px) { iframe[src*="/landscape.html"] { height: 683px !important; } }
  @media (max-width: 1179px) { iframe[src*="/mismatch.html"] { height: 573px !important; } }
  @media (max-width: 999px) { iframe[src*="/mismatch.html"] { height: 567px !important; } }
  @media (max-width: 767px) { iframe[src*="/mismatch.html"] { height: 757px !important; } }
  @media (max-width: 480px) { iframe[src*="/mismatch.html"] { height: 891px !important; } }
  @media (max-width: 1179px) { iframe[src*="/proof.html"] { height: 534px !important; } }
  @media (max-width: 999px) { iframe[src*="/proof.html"] { height: 552px !important; } }
  @media (max-width: 767px) { iframe[src*="/proof.html"] { height: 578px !important; } }
  @media (max-width: 480px) { iframe[src*="/proof.html"] { height: 709px !important; } }
  @media (max-width: 1179px) { iframe[src*="/repairs.html"] { height: 655px !important; } }
  @media (max-width: 999px) { iframe[src*="/repairs.html"] { height: 704px !important; } }
  @media (max-width: 767px) { iframe[src*="/repairs.html"] { height: 728px !important; } }
  @media (max-width: 480px) { iframe[src*="/repairs.html"] { height: 996px !important; } }
  @media (max-width: 1179px) { iframe[src*="/responsibility.html"] { height: 625px !important; } }
  @media (max-width: 999px) { iframe[src*="/responsibility.html"] { height: 679px !important; } }
  @media (max-width: 767px) { iframe[src*="/responsibility.html"] { height: 1009px !important; } }
  @media (max-width: 480px) { iframe[src*="/responsibility.html"] { height: 1401px !important; } }
  @media (max-width: 1179px) { iframe[src*="/walkthrough.html"] { height: 943px !important; } }
  @media (max-width: 999px) { iframe[src*="/walkthrough.html"] { height: 991px !important; } }
  @media (max-width: 767px) { iframe[src*="/walkthrough.html"] { height: 1050px !important; } }
  @media (max-width: 480px) { iframe[src*="/walkthrough.html"] { height: 1385px !important; } }
  @media (max-width: 1179px) { iframe[src*="/years.html"] { height: 709px !important; } }
  @media (max-width: 999px) { iframe[src*="/years.html"] { height: 722px !important; } }
  @media (max-width: 767px) { iframe[src*="/years.html"] { height: 727px !important; } }
  @media (max-width: 480px) { iframe[src*="/years.html"] { height: 936px !important; } }
  .tile-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; margin: 0.4rem 0 1.8rem; }
  @media (max-width: 767px) { .tile-grid { grid-template-columns: 1fr; } }
  .tile-grid .tile { display: flex; flex-direction: column; align-items: flex-start; gap: 4px; width: 100%; margin: 0; padding: 12px 14px; text-align: left; font: inherit; line-height: 1.35; color: var(--global-text-color, #111); background: var(--global-bg-color, #fff); border: 1px solid var(--global-divider-color, #ccc); border-radius: 4px; cursor: pointer; box-shadow: none; }
  .tile-grid .tile:hover { border-color: var(--global-text-color, #111); }
  .tile-grid .tile:focus-visible { outline: 2px solid var(--global-theme-color, #2698ba); outline-offset: 2px; }
  .tile-kicker { font-size: 0.75rem; color: var(--global-text-color-light, #555); }
  .tile-title { font-size: 0.95rem; font-weight: 600; }
  .tile-text { font-size: 0.85rem; color: var(--global-text-color-light, #555); }
  .tile-pop { width: min(960px, calc(100vw - 32px)); max-height: calc(100vh - 48px); overflow: auto; overscroll-behavior: contain; margin: auto; padding: 0 28px 24px; color: var(--global-text-color, #111); background: var(--global-bg-color, #fff); border: 1px solid var(--global-divider-color, #ccc); border-radius: 4px; }
  .tile-pop::backdrop { background: rgba(0, 0, 0, 0.5); }
  .tile-pop:not(:popover-open) { display: none !important; }
  .tile-pop.tile-open { display: block !important; position: fixed; inset: 24px 16px; z-index: 1000; }
  .tile-pop-bar { position: sticky; top: 0; z-index: 2; display: flex; justify-content: flex-end; margin: 0 -28px; padding: 10px 14px 6px; background: var(--global-bg-color, #fff); }
  .tile-close { font: inherit; font-size: 0.85rem; padding: 3px 12px; color: var(--global-text-color, #111); background: var(--global-bg-color, #fff); border: 1px solid var(--global-divider-color, #ccc); border-radius: 4px; cursor: pointer; }
  .tile-pop h3 { margin-top: 0.2rem; }
  .tile-pop > p, .tile-pop > ul, .tile-pop > ol, .tile-pop > h3, .tile-pop > h4 { max-width: 46rem; }
  @media (max-width: 767px) { .tile-pop { padding: 0 16px 18px; } .tile-pop-bar { margin: 0 -16px; } }
---

Submission volumes at machine learning conferences have grown every year. At AAAI-26 alone, 22,977 main-track papers reached full review <d-cite key="biswas2026aaai"></d-cite>. AI tools now let authors draft polished manuscripts quickly, while checking a paper carefully still takes hours <d-cite key="liang2025quantifying,kusumegi2025scientific"></d-cite>. With a PDF and a few hours per paper, reviewers miss errors in proofs and in the code behind reported numbers.

An AI check operated by the conference could catch many of these errors and present each one to the authors in a concrete, answerable form. Below are two sample entries from our study of 56 ICLR papers, one requesting a clarification and one requesting a correction.

<div class="report" markdown="1">
**Two entries of a report to authors**

Each entry carries one of four severity labels: Critical, Major, Minor, or Cosmetic, from most to least severe.

**1. Request for a clarification.** Terashita et al., ICLR 2021, rated Minor <d-cite key="terashita2021influence"></d-cite>.

- _Where._ [Section 5.1](https://openreview.net/pdf?id=opHLcXxYTC_#page=6) and [Table 2](https://openreview.net/pdf?id=opHLcXxYTC_#page=14) of the paper. [Line 4 of `conf/2d_valid.toml`](https://github.com/hitachi-rd-cv/influence-estimation-for-gans/blob/0c2664506a516ffe792d88d76b6ad82687e1f0f5/conf/2d_valid.toml#L4) in the released code.
- _Observed._ For the 2D-Normal setup, the paper sets $$N' = 10{,}000$$, the size of a sample drawn separately from the training data to evaluate the metrics. The released code calls this set the validation set. The released configuration sets this size to 1,000. Every released validation array for the setup has 1,000 rows.
- _Request._ Which data and latent arrays produced the 2D-Normal results? Please release them with the command that produced the results.

**2. Request for a correction.** Ju et al., ICLR 2026, rated Critical <d-cite key="ju2026compactness"></d-cite>.

- _Where._ Part (2) of [Theorem 2](https://proceedings.iclr.cc/paper_files/paper/2026/file/ca7355ce51a94e905d2c7f2b7c84e17d-Paper-Conference.pdf#page=5).
- _Claim._ The low-rank reconstruction minimizes $$J(Z') = \sum_{i,j} z_{ij}(z_{ij} - z'_{ij})$$ over all factorizations $$Z' = \Lambda\Gamma^\top$$.
- _Counterexample._ Pick any entry $$z_{ab} \neq 0$$ and set $$Z' = c\, z_{ab}\, e_a e_b^\top$$, which can be written as $$\Lambda\Gamma^\top$$ for every $$c$$. Then $$J(Z') = \lVert Z \rVert_F^2 - c\, z_{ab}^2$$, which falls without bound as $$c$$ grows. The stated problem has no minimizer.
- _Request._ Restate part (2) on a bounded feasible set, or remove it. Part (1) and the rank bound lie outside this finding, as do the clustering results.

The authors would accept or contest each entry in their rebuttal. If they contest one, the area chair would decide it.

</div>

The second entry comes from an ICLR 2026 oral. One reviewer doubted Theorem 2 without pinpointing the flaw. When the authors replied that the proof was "valid and justified", the reviewer raised the score. The one-line counterexample above gives reviewers something concrete to verify and authors something specific to answer.

Several machine learning conferences already give authors or reviewers AI feedback. Google's Paper Assistant Tool gave authors private, opt-in feedback on their drafts before submission at ICML 2026, NeurIPS 2026, ICLR 2027, and the theoretical computer science conference STOC 2026 <d-cite key="jayaram2026deepreview,neurips2026pat,jayaram2026pat"></d-cite>. At ICML 2026 alone, the tool commented on about 4,500 drafts <d-cite key="jayaram2026retrospective"></d-cite>. NeurIPS 2026 and CVPR 2027 have given reviewers an assistant inside OpenReview <d-cite key="neurips2026aireviewing,cvpr2027reviewer"></d-cite>. Two conferences went further and placed an AI review inside official review. AAAI-26 gave reviewers one AI review of each paper <d-cite key="biswas2026aaai"></d-cite>. AISTATS 2027 adds an AI review of factual correctness and leaves scores and recommendations to reviewers and area chairs <d-cite key="aistats2027cfp,aistats2027ac"></d-cite>.

Our proposal builds on the AISTATS 2027 process with three additions. First, the venue would request a correction only when a finding carries checkable evidence, such as a counterexample or a failing test, and would send any other finding as a question or a request for clarification. Second, the AI system would rerun released code within a budget published by the venue. The AI reviews at AAAI-26 and AISTATS 2027 read only the manuscript <d-cite key="biswas2026aaai,aistats2027cfp"></d-cite>, while 122 of the 241 Major or Critical findings in our study needed the code. Third, the area chair would make an explicit decision on each disputed finding after the authors respond.

Reviewers also use AI on their own. In a Frontiers survey, 53% of peer reviewers reported AI use <d-cite key="frontiers2025unlocking"></d-cite>. Liang et al. estimated that LLMs substantially modified between 6.5% and 16.9% of the review text at four conferences in 2023 and 2024 <d-cite key="liang2024monitoring"></d-cite>. A reviewer can post what a private tool finds. Across the papers of one conference, however, the depth of checking then depends on which reviewers a paper draws. Authors also differ in their access to strong checks before submission. A check operated by the conference would give every submission the same baseline and every author the same access.

Because academic fields hold papers to different standards, we limit our argument to machine learning conferences. Even among these, a theory conference weighs proofs most, while an empirical one weighs experiments and code. Each conference would therefore set its own priorities for the check. In the rest of the post, we write _venue_ for a machine learning conference, or for a journal with the same kind of review, such as TMLR.

This blog post argues that each machine learning conference should operate its own AI check for errors as part of official review, beginning with a pilot on one track. The AI system would return evidence, while reviewers and area chairs would keep every decision on significance and acceptance. They would also set the final severity of each finding. We ground the proposal in a study of 56 ICLR orals and spotlights. For each of 2021, 2022, 2025, and 2026, we listed the papers with formal claims and released code. We then drew 14 at random from each list. With GPT-6.1 Sol at its extra-high reasoning setting, our checking procedure took a median of 4.1 model-hours and 19 CPU core-hours per paper. Sessions of the same model upheld a Major or Critical finding in 50 of the 56 papers. A finding is Critical when a central guarantee or result fails as stated, and Major when its fix needs a material revision or a rerun of an experiment.

## Evidence from AI, verdicts from people

Peer review combines two jobs: checking whether claims hold and judging the novelty and significance of a paper for the venue. A check of a proof can produce checkable evidence, such as a counterexample. A check of code or reported numbers can produce a failing test or a mismatched log. Any reader can confirm that evidence without trusting its source. Judgments of value rest on the standards of a community. Under our design, the venue's AI system would take on the checking. Reviewers and area chairs would keep every judgment of value. In the table below, we divide each part of review between them.

| Part of review           | The venue's AI system                                                                | Reviewers and area chairs                                |
| ------------------------ | ------------------------------------------------------------------------------------ | -------------------------------------------------------- |
| Proofs and assumptions   | Tests each step by searching for counterexamples and proposes a severity label       | Decide the final severity of each failure                |
| Paper and code           | Compares the text with the released code and runs it                                 | Decide whether a mismatch changes a result               |
| Reported numbers         | Reruns experiments within the compute budget and recomputes values                   | Decide whether a gap matters                             |
| Citations and prior work | Retrieves sources and checks whether each source supports the paper's claim about it | Judge novelty and how the paper compares with prior work |
| Significance and fit     | No role                                                                              | Decide                                                   |
| Publication              | No role                                                                              | Decide                                                   |

Three recent position papers also argue that AI in peer review should verify claims and leave judgment to humans <d-cite key="you2026preventing,singh2026position,choi2026position"></d-cite>. We add evidence and a design. Our study measures what such a check finds in accepted papers and what it costs. Our design says who would operate the check and who would pay for it. It also says how the venue would settle disputes over findings.

The venue's request to the authors would match the strength of the evidence (Figure 1). When the AI system suspects a problem but does not give any evidence for the authors to check, the venue would ask a question. When the AI system pinpoints both sides of a discrepancy, such as a count in the paper and a different count in the released configuration, the venue would ask for a clarification. Only for a finding with checkable evidence, upheld by separate model sessions, would the venue request a correction. A possible integrity concern, such as suspected copied text, would never appear in the report, even with strong evidence. It would go to the program chairs through a separate route. An error alone is no evidence of intent. The chairs would decide only after the authors respond.

<div class="l-page post-figure">
  <iframe src="{{ 'assets/html/2027-04-30-venue-verification/evidencebar.html' | relative_url }}" title="Levels of evidence and the matching venue requests" frameborder="0" scrolling="no" height="462px" width="100%"></iframe>
</div>
<div class="caption">Figure 1. Proposed levels of evidence for requests to authors. A possible integrity concern (level 4) would go to the program chairs on a separate route and stay out of the report. Pick an example to see its level and request, along with the evidence that would move it up a level.</div>

The AI system would propose one of four severity labels for each finding: Critical, Major, Minor (a limited effect on the paper's claims), or Cosmetic (no effect). We call Critical and Major findings substantial. Reviewers and the area chair would set the final severity, because a model can show that a result rests on a defect without knowing how central that claim is to the paper or its field. In our sample, two of the 21 Critical findings were typos in formal statements, each with a one-line fix.

The AI system would begin by listing each central claim of the paper with the proof or experiment behind it. Each finding would then let authors and reviewers test it without trusting the AI system. Each finding would contain the following.

- The claim and its exact location in the paper or code, at a stated version or commit.
- Checkable evidence, such as a short counterexample or a failing test, with the files to reproduce it. Without such evidence, the finding would state why.
- A proposed category and severity, with a proposed repair.
- Any evidence against the finding, with space for the authors' response and the area chair's decision.

Before release, separate model sessions would review each finding. The report would list every upheld finding and every open question. It would also list every central claim left unchecked, with the reason. A reader could then tell an unchecked claim from a cleared one. Rejected and duplicate findings would stay in the venue's log. Scores and any model-written review would stay out of the report. The report would also leave out the votes of the model sessions.

The AI system would stay out of scoring a paper or recommending a decision, and out of writing a referee report. Judging the novelty or significance of a paper would remain with reviewers. So would setting the final severity of a finding and deciding whether a repair suffices. The AI system would never allege misconduct or plagiarism, or settle a dispute over who first published an idea. It would pass such concerns to the program chairs for a human investigation. The venue would keep rejected papers under its existing retention policy, with anonymized pilot logs kept only with author consent.

## One check per venue, paid by the venue

Checking belongs at the level of the venue. Left to individual reviewers, it varies from paper to paper. A single service for every venue would give all of them the same blind spots. Private use by reviewers is common even under bans. At ICML 2026, the organizers randomly assigned reviewers to one of two LLM policies, one of which banned LLMs <d-cite key="kim2026use"></d-cite>. The assigned policy had near-zero effects on decisions and scores and barely changed reviewer confidence. In an anonymous survey of 1,486 respondents, 22.5% of the reviewers under the ban reported using LLMs anyway. Enforcement is hard: Saha et al. found current detectors not accurate enough to enforce a rule that lets reviewers use LLMs only to polish a review <d-cite key="saha2026policies"></d-cite>.

Variety among the reviewers of one paper is acceptable and can even help, since each reviewer may test a different claim. The problem lies across papers. When each reviewer picks a tool and a prompt, the depth of checking at one venue varies from paper to paper for reasons unrelated to the venue's standards. A venue check would set one public baseline for every paper. Reviewers and authors would stay free to use private tools as well.

One AI check shared by every venue would fail in the opposite way. Kleinberg and Raghavan call this failure an algorithmic monoculture. In their model of many decision makers who adopt one shared algorithm, the overall quality of decisions can fall even when the algorithm is more accurate than each decision maker alone <d-cite key="kleinberg2021algorithmic"></d-cite>. Kim et al. found that larger and more accurate language models make highly correlated mistakes, even across architectures and providers <d-cite key="kim2025correlated"></d-cite>. If every venue divided its checking effort the same way, every venue would miss the same errors. Venues could still share contracts with model providers and a computing environment. They could also share a library of checks, such as scripts that look up citations or recompute reported statistics. Each venue would keep its own budget and priorities. It would also keep the right to replace a provider. Where the budget allows, a model from a second provider should re-check every Critical finding. Venues could also test their AI systems offline on one shared benchmark of papers with known or planted errors.

Under our design, a chair on the organizing committee would oversee the check, with support from the venue's parent organization. This chair would set the scope and budget and would make sure the engineering team or vendor fixes the AI system's recurring mistakes. The chair would also publish the budget and a fact sheet with the model versions and their known limitations. The authors' rebuttal and the area chair's decision would settle individual findings inside normal review. Because program chairs change every year, the parent organization, such as a foundation or a scientific society, would hold the contracts for models and computing.

Payment by the venue would keep access equal. We welcome authors' own checks of their drafts. If the official check depended on author payment, however, well-funded groups could buy deeper checks than others. A check donated by a model provider would leave the venue dependent on one supplier. The venue would instead pay from registration fees or through its parent organization and apply the same check under the same budget rules to every submission. Reviewers who also use private tools should disclose them, as ICLR 2027 already requires <d-cite key="iclr2027reviewerllm"></d-cite>.

Publishers and funders treat confidentiality as the main constraint on AI in review <d-cite key="nih2023generative,elsevier2026generative,frontiers2026aira"></d-cite>. We propose that the check and all author code execute inside a secure computing environment contracted by the parent organization, with every access logged. The agreement with each model provider would forbid storing submissions or training on them. A venue would keep these duties of security and fairness to authors even if it hired a vendor. It should start with pilots on published papers or with consenting authors. A venue unable to meet these requirements should not offer the service.

The check would fit the existing review schedule without adding any weeks to it. The manuscript check would take place in the days after submissions close, while the venue assigns reviewers. Code reruns would continue during the review period and finish before the rebuttal. Reviewers would write their initial assessments before they see the report. Authors would receive the report by the start of the rebuttal and respond to each finding there. During the discussion, reviewers and area chairs would weigh each finding together with the authors' response. The area chair would decide each disputed finding and could refer a rare, difficult case to the program chairs. In Figure 2, we compare this arrangement with private assistant use and with the AISTATS 2027 process.

<div class="l-page post-figure">
  <iframe src="{{ 'assets/html/2027-04-30-venue-verification/responsibility.html' | relative_url }}" title="Who sees the report and who acts at each stage of review" frameborder="0" scrolling="no" height="723px" width="100%"></iframe>
</div>
<div class="caption">Figure 2. Who sees the report and who acts at each stage of review under our proposal and two alternatives, private use of AI assistants and the AISTATS 2027 process as described in its call for papers and area chair guidelines. Each row is one role in review, from authors to the publication team.</div>

The findings would also cost authors and reviewers time. At our sample's rate of 4.3 substantial findings per paper, a venue with 10,000 submissions would send about 43,000 substantial findings to authors. Because we sampled only accepted orals and spotlights, the rate across all submissions may differ. Peer review at AI conferences is already strained <d-cite key="kim2025crisis"></d-cite>. Even accurate findings can make a report too long to answer in one rebuttal. The [pilot](#a-pilot-on-one-track-first) would therefore send at most two correction requests per paper and log the rest.

## Reruns of released code within a budget

Few AI review efforts run code. In Figure 3, we compare 35 programs and studies of AI in review. In 17 of them, the AI reads only the manuscript. In 12, it also reads code or other documents but cannot run code. The remaining 6 execute code. In 5 of these, an AI agent executes it in a benchmark or study by researchers, such as CORE-Bench and PaperBench <d-cite key="siegel2024corebench,starace2025paperbench"></d-cite>. In the sixth, the staff of the Data Editor of the American Economic Association rerun replication packages by hand <d-cite key="vilhuber2026impacts"></d-cite>. None of the 8 programs operated by a venue in Figure 3 reruns released code. For 16 of the 35 efforts, we could tell whether the team publishes what evidence accompanies each finding. None of these 16 does.

<div class="l-page post-figure">
  <iframe src="{{ 'assets/html/2027-04-30-venue-verification/landscape.html' | relative_url }}" title="Programs and studies of AI in review by operator and access" frameborder="0" scrolling="no" height="482px" width="100%"></iframe>
</div>
<div class="caption">Figure 3. Thirty-five programs and studies of AI in review, grouped by operator and by what the AI can read, with the output of each marked. Only 6 execute code, 5 through AI agents and 1 by hand. Use the controls to group the efforts by operator or to sort them by year.</div>

Running untrusted code is hard for a venue. Submitted code may be broken or may need an unusual software environment. It may also be malicious. It has to execute in isolation from other submissions and from confidential material. Compute has to scale with the number of submissions on a fixed schedule. Researchers who build a benchmark can choose their repositories and drop the ones that fail, while a venue has to handle every submission. Human artifact evaluation shows the cost: MLSys 2025 checked only that artifacts were available and functional. Its chairs cited the time cost of full validation <d-cite key="mlsys2025callforae"></d-cite>.

Our design would answer these problems with three requirements. Authors who want the code check would submit their code with the paper, with one command for each central experiment. The code would execute in an isolated environment with a package mirror in place of open internet access. The AI system would rerun only central experiments that fit within a compute budget published by the venue. Many papers that train large models would therefore get the manuscript check alone. For a submission without code, the AI system would perform the manuscript check alone and list the missing code as an unchecked target.

Code access matters, since about half of the substantial findings in our sample needed the released code ([Results](#results)). Agents now rerun released research code with growing skill, while they still struggle to rebuild a method from its description in a paper <d-cite key="kapoor2025corebench,xiang2025scireplicate,hua2025researchcodebench"></d-cite>. Current models also miss many mismatches between paper and code. On a benchmark of 92 real discrepancies, the best of 22 models detected 46.7% <d-cite key="baumgartner2026scicoqa"></d-cite>. Our design therefore relies on what agents already do well. The AI system would rerun the released code with the command supplied by the authors, instead of rebuilding the method from the paper. A failed rebuild from the paper text would reach the authors only as a question about a missing detail. The shared benchmark would show how many mismatches it misses.

Each venue should publish a budget for its AI check, just as it publishes page limits. A flat allowance, such as two hours per paper, would overspend on simple papers and leave hard claims unchecked. The venue would instead give every paper a baseline manuscript check and set a ceiling on each deeper check of a central claim. A deeper check could use a proof assistant for a short derivation or one rerun of the original script for a mismatch with the released data. For an expensive training study, it could compare configurations and logs and add one targeted experiment. A long proof would reach the limit on model time first. A large training study would reach the limit on compute. Some numbers no venue can verify by rerunning, such as the final score of a model trained for months on a private cluster. The AI system would list such claims as unchecked.

A venue can settle many checks without the strongest model. For a well-specified check, such as recomputing a table or testing one function, the venue should first try a plain script or a cheaper model, possibly at a lower reasoning setting. It should move to a stronger model only when the claim stays unresolved. On the shared benchmark, it can learn whether a cheaper model finds the same errors as a stronger one.

Venues would also divide the budget by their own priorities. A theory venue might spend more on proof checks and have a second model re-check each central theorem. An empirical venue might spend more on reruns. A venue that prizes originality might spend more on searches of prior work. TMLR asks reviewers whether accurate and convincing evidence supports the claims and tells them not to reject work for lacking significance <d-cite key="tmlr2026criteria"></d-cite>. ICML 2026 asked reviewers to rate soundness, presentation, significance, and originality separately <d-cite key="icml2026reviewer"></d-cite>. TMLR could therefore put most of its budget into the evidence for each claim. ICML could reserve part of its budget for searches of prior work. In simulations of research communities, plural standards and a mix of research strategies often led to better results <d-cite key="michelini2026standards,weisberg2009epistemic"></d-cite>. Each venue should publish its allocation in its call for papers, next to its code policy.

## A manuscript check for authors before the deadline

Authors value AI feedback on their drafts. At ICML 2026, the Paper Assistant Tool commented on about 4,500 drafts before the deadline, and 73.3% of 869 surveyed authors rated it very or mostly helpful <d-cite key="jayaram2026retrospective"></d-cite>. Wang et al. sent LLM feedback on over 31,000 arXiv preprints in a randomized experiment and measured a 12.55% relative increase in the revision rate <d-cite key="wang2026human"></d-cite>. At three venues, Leblanc and Picek surveyed authors who had received an AI review alongside their human reviews. In 82 of the 92 responses, authors rated the AI review useful. In 58, they reported incorrect or misleading comments <d-cite key="leblanc2026authors"></d-cite>. These studies measured self-reports or revision behavior, not verified errors fixed in a revision.

Under our design, authors could submit one draft for a manuscript check, without code reruns, until two weeks before the deadline. Nothing from this pre-check would enter official review. A single early pre-check would limit the cost and keep authors from tuning a paper until it passes. With early access, authors could fix errors months before any decision, while the materials and the coauthors are still at hand. After submissions close, the venue would check the submitted version again. Reviewers would weigh a finding that first appears in this check like any other and should not hold its late appearance against the authors.

## Methods

For each of ICLR 2021, 2022, 2025, and 2026, we listed the accepted orals and spotlights that met three rules. We then drew 14 papers at random from each list. [Appendix A](#appendix) gives the rule for when the list held orals only. A paper was eligible if it made a mathematical, theoretical, or optimization contribution with explicit claims or derivations. Its authors had to release real code for the method or the central experiment. A promise of code or an unofficial implementation did not count. The central experiment had to look feasible within 2 hours on 8 CPU cores and one GPU. We excluded papers that train or fine-tune large language models. Two of the four years come before LLMs became widely available, the other two after.

We split the work on each paper into a manuscript check and a code check (Figure 4). We used one model, GPT-6.1 Sol at its extra-high reasoning setting, for every step. In the manuscript check, the model read the paper and its appendices without author code and checked the paper's internal consistency. It then wrote its own implementation from the paper text, to test whether the authors had described the method fully enough to reproduce a reported result. Before it saw any author code, the model saved a frozen copy of its own code and first result. In the code check, the model compared the released code with the paper and ran that code unchanged before it tried any fix. Every experiment ran as a separate, logged job with a fixed command and random seed, under fixed resource limits.

<div class="l-page post-figure">
  <iframe src="{{ 'assets/html/2027-04-30-venue-verification/walkthrough.html' | relative_url }}" title="Diagram of the procedure for one paper" frameborder="0" scrolling="no" height="1025px" width="100%"></iframe>
</div>
<div class="caption">Figure 4. The procedure for one paper, from the manuscript and code checks to the human decision. Click a stage to see its work and the logs it saved.</div>

Separate sessions of the same model then reviewed every proposed finding in up to three roles. A _referee_ inspected the frozen evidence from both checks and decided whether the finding held. A _verifier_ searched for evidence against it. An _adjudicator_ settled any disagreement between the two. Every proposed Critical finding received a fresh third review, even when the first two agreed. We count each independently repairable defect as one finding. We call a finding _upheld_ when the final review session accepts it. The Critical label applies to the guarantee or result that fails, not to the paper as a whole.

## Results

Sessions of one model upheld at least one Major or Critical finding in 50 of the 56 papers and a Critical finding in 16. Model sessions proposed and reviewed every severity label in these counts. Across the 56 papers, the final review recorded 1,050 decisions (Figure 5). Of these, 178 were duplicates of findings already counted. Of the other 872, the sessions upheld 717 (82%). They rejected 64 (7%) and left 91 unresolved (10%). Most upheld findings were Minor or Cosmetic. The median paper had 12 upheld findings, with an interquartile range from 8 to 17. A venue applying this procedure would withhold the 64 rejected findings and send the 91 unresolved ones at most as questions.

<div class="l-page post-figure">
  <iframe src="{{ 'assets/html/2027-04-30-venue-verification/funnel.html' | relative_url }}" title="Unit chart of final-review decisions grouped into upheld findings and papers" frameborder="0" scrolling="no" height="710px" width="100%"></iframe>
</div>
<div class="caption">Figure 5. Each square is one decision of the final review. Step through the figure to merge duplicates and set aside rejected or unresolved decisions, then to group the upheld findings by paper.</div>

Substantial findings appeared in 12 of the 14 papers from 2021, 13 from 2022, 13 from 2025, and 12 from 2026. Critical findings appeared in 4 papers in each of 2021 and 2022. They appeared in 3 papers in 2025 and 5 in 2026 ([Appendix B](#appendix)).

About half of the substantial findings needed the released code. Of the 241 substantial findings, 122 (51%) were defects in the released code or mismatches between the paper and the code, found in 35 papers, while the other 119 needed only the manuscript. In 5 papers, every substantial finding needed the code. A check of the manuscript alone would have found none of them. In 15 papers, every substantial finding lay in the manuscript. The other 30 papers had substantial findings of both kinds. In Figure 6, we group all upheld findings by the materials required to find them.

<div class="l-page post-figure">
  <iframe src="{{ 'assets/html/2027-04-30-venue-verification/atlas.html' | relative_url }}" title="Upheld findings by category and severity, grouped by required access" frameborder="0" scrolling="no" height="754px" width="100%"></iframe>
</div>
<div class="caption">Figure 6. Upheld findings by category and severity, grouped by what an AI check needs to find them. None of the findings about prior work, which need only the manuscript and a literature search, was substantial. Switch between counting findings and counting papers.</div>

The procedure gave each finding one category, according to the part of the paper or code at fault. In the table below, we define each category and give its counts across the 717 upheld findings.

| Category            | What goes wrong                                                                                                                     | All upheld | Substantial | Critical | Access needed       |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------- | ---------- | ----------- | -------- | ------------------- |
| Proof error         | A formal statement is false or an inference is invalid. When the only problem is a gap in the proof, the theorem may still be true. | 118        | 56          | 11       | Manuscript          |
| Missing assumption  | The existing argument becomes valid once the authors add a missing hypothesis.                                                      | 47         | 20          | 7        | Manuscript          |
| Specification       | A definition, objective, metric, or method is wrong or left unclear.                                                                | 85         | 28          | 1        | Manuscript          |
| Typo                | A printed symbol or word is wrong. Only one correction fits the rest of the paper, with no new scientific choice.                   | 158        | 2           | 2        | Manuscript          |
| Experiment          | The design, data use, aggregation, or statistics of an experiment are invalid, or the authors overstate their evidence.             | 43         | 13          | 0        | Manuscript          |
| Paper-code mismatch | The authors describe one clear operation in the paper and implement a different clear one in the code.                              | 116        | 68          | 0        | Manuscript and code |
| Code defect         | The code is wrong even without reference to the paper, as with dropout left active at test time.                                    | 131        | 54          | 0        | Code                |
| Attribution         | The authors fail to cite or compare with relevant earlier technical work.                                                           | 16         | 0           | 0        | Literature search   |
| Novelty             | The authors claim to be first. The AI system finds a dated earlier source against that claim.                                       | 3          | 0           | 0        | Literature search   |

Proof errors were the largest group among the Critical findings, with 11 of the 21, followed by missing assumptions with 7. With a counterexample, a reader can settle a proof error by hand. Unless the authors find a new proof, they repair the error by restating the claim, for example by restricting it or adding a hypothesis. Reviewers then judge whether the contribution still holds. Of 158 typos, 156 were Minor or Cosmetic. The other 2 sat in formal statements and were Critical, because a central guarantee is false as printed. In one, a normalizing denominator is wrong for an undersized group. The main guarantee fails on a simple example. Since the authors' code uses the true group size, one corrected symbol repairs the theorem.

Mismatches between paper and code were the largest category of substantial findings, at 68. Only the authors know which side produced the published numbers. A mismatch is no evidence of misconduct. The venue would put each mismatch to the authors as a question or a request for clarification. A code defect is wrong on its own. Only a fix and a rerun of the experiment reveal its effect on the reported numbers. In our sample, 54 code defects were substantial. Specification and experiment errors were substantial in 28 and 13 cases, respectively. Errors of attribution and novelty were few, at 16 and 3, all Minor. With a category on each finding, the area chair could send a proof error to the reviewer who knows the theory best and a code defect to the one who knows the software best.

All 21 Critical findings concern formal claims, such as a theorem or a stated property of a loss function (Figure 7). One reason is the standard of evidence: a written counterexample suffices to show that a theorem fails as stated. For a code defect, the procedure had to rerun the experiment and show that a central reported number changed. It did not rate any code defect Critical.

<div class="l-page post-figure">
  <iframe src="{{ 'assets/html/2027-04-30-venue-verification/invalidating.html' | relative_url }}" title="Critical findings grouped by pattern" frameborder="0" scrolling="no" height="469px" width="100%"></iframe>
</div>
<div class="caption">Figure 7. Critical findings grouped by pattern, such as a missing hypothesis or a misstated bound, without naming their papers. Click a pattern to open its list.</div>

We also asked model sessions to read the public review threads and the later versions of the 16 papers with a Critical finding. The sessions read the code of these papers as well. No human checked their reading of this record. In it, a reviewer identified the error behind 1 of the 21 Critical findings. The same reviewer then accepted a revision that left the error in place. In 5 more cases, a reviewer doubted the statement or its proof without identifying the error. In the other 15, no reviewer raised the problem. For 4 of the 21 findings, the authors added or rewrote at least part of the flagged passage during the rebuttal, after the initial reviews. No later version of these papers fully fixes any of the 21 errors.

We also asked a separate agent with a newer model, GPT-6.2 Sol, to check ten findings against the cited versions of the papers and code. The ten were the six findings in [Six cases](#six-cases), two other upheld substantial findings drawn at random (one from the manuscript categories and one from the code categories), one finding drawn from those rejected by the final review, and one from those left unresolved. For each finding, the agent tried to recover the evidence and drafted a request to the authors. It recovered the evidence for the eight upheld findings and in part for the rejected one and the unresolved one. It agreed with the final review's decision in all ten. It would request a correction for seven findings and a clarification for the GAN count. For the rejected finding, it would at most ask for an optional clarification. For the unresolved one, it would ask a question. The two random upheld findings were a missing hypothesis in a convergence theorem and a distance computed after a learned encoder where the paper specifies raw parameters.

## Six cases

We describe six findings in detail, three of them Critical. Of the other three, two are Major and one is Minor. Five come from single papers. The sixth, a bug in a shared baseline, appears in two. We name these papers so that readers can open the cited section or file and verify the evidence. Each rating comes from the final review session of the run on that paper. Each repair is a proposal, open for the authors to accept or contest. Open a card to read the case and what the ICLR reviews said about it.

<div class="tile-grid l-page">
<button type="button" class="tile" popovertarget="case-gan"><span class="tile-kicker">ICLR 2021 · Minor · Code check</span><span class="tile-title">The validation count in a GAN influence study</span><span class="tile-text">The paper sets 10,000 inputs for one setup, but every released validation array for that setup has only 1,000 rows.</span></button>
<button type="button" class="tile" popovertarget="case-lllr"><span class="tile-kicker">ICLR 2021 · Critical · Manuscript check</span><span class="tile-title">The justification of a sequential loss</span><span class="tile-text">A loss justified as a density-ratio estimator is not minimized at the true ratio.</span></button>
<button type="button" class="tile" popovertarget="case-coco"><span class="tile-kicker">ICLR 2026 · Critical · Manuscript check</span><span class="tile-title">An optimality statement in deep graph clustering</span><span class="tile-text">Part (2) of a theorem states an optimum for a problem with no minimizer.</span></button>
<button type="button" class="tile" popovertarget="case-aa"><span class="tile-kicker">ICLR 2025 · Critical · Manuscript check</span><span class="tile-title">A theorem about Nash equilibria in opponent shaping</span><span class="tile-text">The authors prove a theorem about the update with a lemma about a different quantity.</span></button>
<button type="button" class="tile" popovertarget="case-graphsnn"><span class="tile-kicker">ICLR 2022 · Major · Code check</span><span class="tile-title">Dropout at test time in a graph network</span><span class="tile-text">Dropout stays active at test time, so the same input can produce different outputs.</span></button>
<button type="button" class="tile" popovertarget="case-baseline"><span class="tile-kicker">ICLR 2022 · Major · Code check</span><span class="tile-title">Importance weights in a domain-adaptation baseline used by two papers</span><span class="tile-text">A missing transpose in a reused baseline causes the solver to minimize the wrong objective.</span></button>
</div>

<div class="tile-pop" id="case-gan" popover="auto" markdown="1">
<div class="tile-pop-bar"><button type="button" class="tile-close" popovertarget="case-gan" popovertargetaction="hide">Close</button></div>

### The validation count in a GAN influence study

Terashita et al. estimate how removing one training instance changes a GAN's evaluation metric <d-cite key="terashita2021influence"></d-cite>. For the 2D-Normal setup, the paper sets $$N' = 10{,}000$$, but every validation array in the current release has 1,000 rows. The reviewing sessions rated the mismatch Minor.

#### The evidence

In [Section 5.1](https://openreview.net/pdf?id=opHLcXxYTC_#page=6) and [Table 2](https://openreview.net/pdf?id=opHLcXxYTC_#page=14), the authors set $$N' = 10{,}000$$ for this setup, where $$N'$$ is the size of a sample drawn separately from the training data to evaluate the metrics. The released code calls this set the validation set. The authors release the 2D-Normal data in ten folders, one per random seed. Every validation array in those folders has 1,000 rows. The released [configuration](https://github.com/hitachi-rd-cv/influence-estimation-for-gans/blob/0c2664506a516ffe792d88d76b6ad82687e1f0f5/conf/2d_valid.toml#L4) and data loader use the same count.

<div class="l-page post-figure">
  <iframe src="{{ 'assets/html/2027-04-30-venue-verification/mismatch.html' | relative_url }}" title="The count in the paper against the count in the released files" frameborder="0" scrolling="no" height="561px" width="100%"></iframe>
</div>
<div class="caption">Figure 8. The count stated in the paper against the count in each released file. Use the controls to step through the comparison.</div>

#### What still holds and what we would ask

In the MNIST setup and in a separate data-cleansing experiment, the authors use 10,000 inputs in both the paper and the release. From their records, the authors can settle whether they computed the published 2D-Normal estimates with the released 1,000-row arrays or with other arrays. Since the finding pinpoints both sides of the discrepancy, the venue would ask for a clarification. Which arrays produced the 2D-Normal results? Could the authors release a versioned copy of them?

#### What ICLR review said

From the [public review thread](https://openreview.net/forum?id=opHLcXxYTC_) and the later versions of the paper:

- Although three reviewers read the paper, nobody in the thread mentioned the size of any dataset.
- The reviewers could not have seen the released arrays, because the authors did not submit any supplementary code and created the public repository in April 2021, three months after the acceptance decision.

#### After review

- The camera-ready paper and every arXiv version give $$N' = 10{,}000$$ for 2D-Normal, while the released configuration still sets 1,000. Nobody has opened an issue on the repository.
- The README asks users to unpack the released archives "to make sure the generated 2D-Normal datasets correctly match those of the paper's setting", yet these archives hold the arrays with 1,000 validation rows.

</div>

<div class="tile-pop" id="case-lllr" popover="auto" markdown="1">
<div class="tile-pop-bar"><button type="button" class="tile-close" popovertarget="case-lllr" popovertargetaction="hide">Close</button></div>

### The justification of a sequential loss

Ebihara et al. propose SPRT-TANDEM, a method based on the sequential probability ratio test (SPRT), for classifying sequences early and accurately <d-cite key="ebihara2021sequential"></d-cite>. They justify a new loss for the log-likelihood ratio (LLR), called LLLR, as a way to estimate the density ratio between two classes. The loss does not attain its minimum at the true density ratio. The reviewing sessions rated the finding Critical.

#### The evidence

In [Section 4.1](https://openreview.net/pdf?id=Rhsu5qD36cL#page=5), the authors write that LLLR "minimizes the Kullback-Leibler divergence" between the estimated and true densities. In [Section 4.2](https://openreview.net/pdf?id=Rhsu5qD36cL#page=6), they add that it "suffices to estimate LLR". Eq. (6) as printed defines LLLR as the average of $$\lvert y - s \rvert$$, where $$y$$ is the class label, 0 or 1, and $$s$$ is the sigmoid of the estimated LLR. At an input with class posterior $$\eta$$, the expected loss is $$\eta + (1 - 2\eta)s$$, which is linear in $$s$$. With finite logits, $$s$$ stays strictly between 0 and 1. Whenever $$\eta \neq 1/2$$, the loss therefore has no minimizer and only approaches its infimum as $$s$$ tends to 0 or 1, far from the true density ratio.

For a concrete case, take equal class priors and two inputs of equal mass, with posteriors 7/10 and 3/10. The true density ratios are then 7/3 and 3/7. Eq. (6) gives an average loss of 21/50. The competing ratios 3 and 1/3 give a lower average loss of 2/5. The example applies Eq. (6) as printed, without the normalization constraints of KLIEP, a standard method for estimating density ratios by minimizing the same divergence. The competing ratios violate those constraints, since their expectation under the negative class is 17/15 rather than 1. The authors write that "the constraints are effectively satisfied due to the sigmoid" ([Section 4.1](https://openreview.net/pdf?id=Rhsu5qD36cL#page=6)), but the competing ratios pass through the same sigmoid.

#### What still holds and what we would ask

The finding concerns the stated justification of one loss term. The TANDEM formula and the cross-entropy term lie outside it, as do the reported speed-accuracy results. The venue would request a correction: present LLLR as a bounded heuristic loss without the claimed guarantee, or replace it with a loss whose minimizer is provably the true density ratio.

#### What ICLR review said

From the [public review thread](https://openreview.net/forum?id=Rhsu5qD36cL) and the later versions of the paper:

- None of the five reviewers said that LLLR fails to recover the true ratio.
- The [version of 2 October 2020](https://openreview.net/references/pdf?id=TavnwWYk5#page=5), the last before the initial reviews, already claimed that LLLR minimizes a Kullback-Leibler divergence and suffices to estimate the LLR. On 29 October, [one reviewer wrote](https://openreview.net/forum?id=Rhsu5qD36cL&noteId=vgWfiNrpu3N), "I don't understand what it means by the KL divergence between two ratios."
- In the revision of 17 November 2020, the authors added a detailed derivation following KLIEP in Section 4.1 and the assertion that the sigmoid effectively satisfies the KLIEP constraints.
- When another reviewer asked for a test "on a toy problem for which the correct ratio is known", the authors answered with a toy experiment on two Gaussians. In it, a network trained with LLLR had a smaller estimation error than one trained with cross-entropy.
- The authors also told a third reviewer that "the LLLR provably provides the true LLRs up to normalization at its minimum". Nobody challenged this claim.
- The program chairs accepted the paper as a spotlight, with "the mathematical soundness of the proposed algorithm" named in the decision as its main contribution.

#### After review

- In an ICML 2021 paper, two of the authors write that the loss "has not been proven to be unbiased" and that "there is no guarantee for the estimated LLR to converge to the true one" <d-cite key="miyagawa2021power"></d-cite>. These statements are weaker than the finding, which shows that the loss pushes $$s$$ toward 0 or 1.
- The camera-ready paper and the last arXiv version still make the original claim, as does the official repository.

</div>

<div class="tile-pop" id="case-coco" popover="auto" markdown="1">
<div class="tile-pop-bar"><button type="button" class="tile-close" popovertarget="case-coco" popovertargetaction="hide">Close</button></div>

### An optimality statement in deep graph clustering

Ju et al. propose CoCo, a framework for deep graph clustering, and state an optimality result in part (2) of their Theorem 2 <d-cite key="ju2026compactness"></d-cite>. The optimization problem in that statement has no minimizer, because its objective is linear and falls without bound along a feasible ray. A fresh third session of the same model rated the finding Critical for part (2).

#### The evidence

In part (2) of [Theorem 2](https://proceedings.iclr.cc/paper_files/paper/2026/file/ca7355ce51a94e905d2c7f2b7c84e17d-Paper-Conference.pdf#page=5), the authors state that the low-rank reconstruction minimizes $$J(Z') = \sum_{i,j} z_{ij}(z_{ij} - z'_{ij})$$ over all factorizations $$Z' = \Lambda\Gamma^\top$$. Here $$z_{ij}$$ and $$z'_{ij}$$ are the entries of the matrix $$Z$$ and its reconstruction $$Z'$$. The factors $$\Lambda$$ and $$\Gamma$$ have the same fixed number of columns. The objective is linear in $$Z'$$.

Take any entry $$z_{ab} \neq 0$$ and the rank-one matrix $$Z' = c\, z_{ab}\, e_a e_b^\top$$, where $$e_a$$ and $$e_b$$ are standard basis vectors. For every value of $$c$$, this matrix can be written as $$\Lambda\Gamma^\top$$ and satisfies the constraint. Along this ray, $$J(Z') = \lVert Z \rVert_F^2 - c\, z_{ab}^2$$, which falls without bound as $$c$$ grows. The stated problem has no minimizer.

<div class="l-page post-figure">
  <iframe src="{{ 'assets/html/2027-04-30-venue-verification/proof.html' | relative_url }}" title="Step-by-step counterexample along a feasible ray" frameborder="0" scrolling="no" height="534px" width="100%"></iframe>
</div>
<div class="caption">Figure 9. The statement and the objective along a feasible ray. The last step lists the parts of the paper outside the finding, with two candidate repairs.</div>

#### What still holds and what we would ask

Part (1) of the theorem and the bound on the rank of the reconstruction lie outside the finding, as do the clustering results. The venue would request a correction: restate part (2) on a bounded feasible set, or remove it.

#### What ICLR review said

From the [public review thread](https://openreview.net/forum?id=9jdQLmPUHW) and the later versions of the paper:

- One of five reviewers doubted the theorem. This reviewer wrote that "Theorem 2 seems to be insufficiently proven" and that "Theorem 2 requires further explanation", but did not say what was wrong. Nobody in the thread noted that the objective is linear in $$Z'$$ and has no lower bound.
- On 19 November 2025, the authors replied that "the original proof of Theorem 2 is valid and justified" and expanded the proof in [Appendix B.3](https://openreview.net/pdf/cea8895a48815b340782b3394309bd6ec39f3d21.pdf#page=16), already part of the original submission. The reviewer answered, "I will increase my score."
- According to the meta-review, "the proof of Theorem 2" was among the concerns that "were adequately addressed" in the rebuttal. The paper was accepted as an oral.

#### After review

- Part (2) of Theorem 2 is unchanged in the camera-ready version and in the arXiv version of 8 October 2026. In the expanded [Appendix B.3](https://proceedings.iclr.cc/paper_files/paper/2026/file/ca7355ce51a94e905d2c7f2b7c84e17d-Paper-Conference.pdf#page=18), the authors show an identity at convergence rather than optimality over all factorizations.

</div>

<div class="tile-pop" id="case-aa" popover="auto" markdown="1">
<div class="tile-pop-bar"><button type="button" class="tile-close" popovertarget="case-aa" popovertargetaction="hide">Close</button></div>

### A theorem about Nash equilibria in opponent shaping

Duque et al. derive Advantage Alignment, an update for opponent shaping, a form of multi-agent learning in which each agent accounts for its effect on the learning of the other agents <d-cite key="duque2025advantage"></d-cite>. In their Theorem 3, they state that at a Nash equilibrium "the gradient contribution of the advantage alignment term is zero". They prove it with their Lemma 2, which concerns a different quantity. The reviewing sessions rated the finding Critical.

#### The evidence

[Theorem 3](https://proceedings.iclr.cc/paper_files/paper/2025/file/5185aa776fd64ae3b4c6dae1af1066b1-Paper-Conference.pdf#page=6) rests on [Lemma 2](https://proceedings.iclr.cc/paper_files/paper/2025/file/5185aa776fd64ae3b4c6dae1af1066b1-Paper-Conference.pdf#page=21), "Zero Advantages At Nash", in Appendix A.8. The lemma is about each player's own-action advantage, while the update multiplies joint advantages, defined over both players' actions. The two quantities differ in a simple two-stage game. Player 2 first chooses a sign $$z$$, either -1 or +1, as a reward for player 1. Player 1 then chooses a sign $$x$$, giving player 2 the reward $$zx$$.

Uniform random play is a Nash equilibrium of this game. There, the ordinary policy gradient vanishes, but the alignment term stays nonzero. With a discount factor of 1/2, the alignment term equals 1/32 for each of player 1's logits in the second stage. Since the authors claim an exact zero, this game is a counterexample to Theorem 3.

#### What still holds and what we would ask

The derivation of the update and the reported experiments lie outside the finding. The conclusion of Theorem 3 still holds when the opponents' joint advantages vanish on every path of play with nonzero probability, for example under deterministic equilibria. The venue would request a correction: restrict the theorem to that case, or change the update.

#### What ICLR review said

From the [public review thread](https://openreview.net/forum?id=QFO1asgas2) and the later versions of the paper:

- No reviewer raised Theorem 3. The words "Nash" and "equilibrium" appear in none of the 15 replies in the thread.
- One reviewer checked proof steps in the appendix line by line, for Theorem 1 and for the derivation of the update, and wrote that "most of proofs are correct to my best knowledge". This reviewer also found a missing factor in the derivation, later fixed by the authors.
- Reviewers called the paper "theoretically sound" and "theoretically grounded". According to the meta-review, "all reviewers were happy with the paper". The paper was accepted as an oral.

#### After review

- Theorem 3 reads the same in the later arXiv versions and in the camera-ready version. The authors have not published an erratum.
- A reader checked the paper independently with AI assistance and opened an [issue on its official repository](https://github.com/jduquevan/advantage-alignment/issues/12#issuecomment-6921429665) with a counterexample to Theorem 3. On 16 November 2026, the first author replied: "You are right: Theorem 3 is too broad as stated." The author added that the argument "covers pure-strategy equilibria with exact advantages, but not mixed equilibria in general", which matches the scope of the finding.

</div>

<div class="tile-pop" id="case-graphsnn" popover="auto" markdown="1">
<div class="tile-pop-bar"><button type="button" class="tile-close" popovertarget="case-graphsnn" popovertargetaction="hide">Close</button></div>

### Dropout at test time in a graph network

Wijesinghe and Wang design GraphSNN, a message-passing network that can tell apart more graph structures than standard message-passing networks <d-cite key="wijesinghe2022new"></d-cite>. In their released code for small-graph classification, dropout stays on at test time whenever its rate is above zero. The outputs for one test input can therefore differ from one evaluation to the next. The reviewing sessions rated this finding Major.

#### The evidence

In the [test function](https://github.com/wokas36/GraphSNN/blob/7e61bdd91f04c47a33d6b72eb6403b1f61f41eab/Graph_Classification/graphsn_graph_classification.ipynb?plain=1#L21484-L21491) of their notebook, the authors call `model.eval()`. [Inside the model](https://github.com/wokas36/GraphSNN/blob/9c13607da56b16ab9efa2cc977cd9476520102a0/Graph_Classification/models.py#L34), they call `F.dropout(layer(A, X), self.dropout)` without `training=self.training`. Training mode is the default for PyTorch's functional dropout. As a result, `model.eval()` does not affect this call. When the procedure ran the released model code twice in evaluation mode on the same small synthetic input, it got two different outputs.

The default rate in the notebook is 0.5, while the authors report a rate of 0.6 in the paper without giving the code argument for it. Since both rates are above zero, the released code has this problem under either setting.

<div class="l-page post-figure">
  <iframe src="{{ 'assets/html/2027-04-30-venue-verification/dropout.html' | relative_url }}" title="Code excerpt showing a dropout call that ignores evaluation mode" frameborder="0" scrolling="no" height="576px" width="100%"></iframe>
</div>
<div class="caption">Figure 10. The test function and the dropout call, with its one-argument fix. Below the code, we give the measured difference between two evaluations of the released model on the same input.</div>

#### What still holds and what we would ask

Because the procedure did not show a change in the reported accuracies, the finding stays below Critical. The fix is one argument plus a unit test. Elsewhere in the released code, the authors pass the flag correctly. Since the failing test gives checkable evidence, the venue would request a correction: pass `training=self.training` and rerun the released notebook. The venue would also ask the authors to report whether the accuracies move.

#### What ICLR review said

From the [public review thread](https://openreview.net/forum?id=uxgg9o7bI_3) and the later versions of the paper:

- Although four reviewers read the paper, nobody in the thread mentioned dropout or evaluation mode.
- No copy survives of the code attached by the authors to their submission. We cannot tell whether the reviewers had the flagged line. The public repository appeared in March 2022, after the acceptance decision.
- After the decision, a public commenter raised a different problem with the reported accuracies: "the reported accuracy is based on the average of 10 maximum validation accuracy on each fold (this value is higher than it should be)." The authors said they would revise the results, yet the camera-ready paper reports the same numbers and describes this protocol in its appendix.

#### After review

- The dropout line has not changed since the first commit of the repository. Nobody has opened an issue there. Every other model in the repository passes the training flag.
- The rate of 0.6 in the paper matches a second dropout setting in the notebook, used in the MLP layers. Unlike the outer dropout, that dropout does switch off under `model.eval()`. In this reading, the authors omit the outer dropout at 0.5 from the paper instead of misreporting it.

</div>

<div class="tile-pop" id="case-baseline" popover="auto" markdown="1">
<div class="tile-pop-bar"><button type="button" class="tile-close" popovertarget="case-baseline" popovertargetaction="hide">Close</button></div>

### Importance weights in a domain-adaptation baseline used by two papers

One error in a comparison baseline appears in the released code of two ICLR 2022 papers in our sample, by Tong et al. and by Xu et al. <d-cite key="tong2022adversarial,xu2022controlling"></d-cite>. The two lines of code that set up the quadratic program for the baseline's importance weights leave out a transpose. The same two lines also appear in the public code of the original method. The final review sessions of both papers upheld the finding and rated it Major.

#### The evidence

Tong et al. study adversarial support alignment, while Xu et al. study how to control the directions orthogonal to a classifier. Both teams compare against importance-weighted domain adaptation, which reweights each class of the source data to match the label frequencies of the target data <d-cite key="tachet2020domain"></d-cite>. To estimate the class weights $$w$$, the method solves a quadratic program. Let $$C$$ be the confusion matrix of the classifier on source data, with $$C_{\hat y y}$$ the share of source examples with predicted label $$\hat y$$ and true label $$y$$. Let $$\mu$$ be the distribution of predicted labels on target data. Let $$p$$ be the source label distribution, the column sums of $$C$$. The weights solve $$\min_w \tfrac{1}{2}\lVert Cw - \mu \rVert^2$$ subject to $$w \geq 0$$ and $$\sum_y p_y w_y = 1$$. In the solver's form $$\tfrac{1}{2} w^\top P w + q^\top w$$, the quadratic term is $$P = C^\top C$$ and the correct linear term is $$q = -C^\top\mu$$.

In the two lines shared by the code of [Tong et al.](https://github.com/timgaripov/asa/blob/221a26176dfce3bf270951866faa2cdf52300750/support_alignment/core/importance_weighting.py#L58-L59) and [Xu et al.](https://github.com/Newbeeer/orthogonal_classifier/blob/2dce6601395fd4fd372518e4f689f65e590def4c/da/utils.py#L28-L29), the linear term is $$-C\mu$$ instead. The same two lines appear in the original code of [Tachet des Combes et al.](https://github.com/microsoft/Domain-Adaptation-with-Conditional-Distribution-Matching-and-Generalized-Label-Shift/blob/f94a980904c43d266dee185ba1436ae624cb40e5/network.py#L518-L519). Whenever $$(C - C^\top)\mu \neq 0$$, the two linear terms differ and the solver minimizes a different function. For a two-class example, take

$$C = \begin{pmatrix} 2/5 & 1/5 \\ 1/10 & 3/10 \end{pmatrix}, \qquad \mu = \begin{pmatrix} 1/2 \\ 1/2 \end{pmatrix}, \qquad p = \begin{pmatrix} 1/2 \\ 1/2 \end{pmatrix}.$$

The correct program has the exact solution $$w = (1/2, 3/2)$$, with $$Cw = \mu$$. Here $$(C - C^\top)\mu = (1/20, -1/20)$$. With the coefficients in the released code, the solver returns $$w = (7/4, 1/4)$$.

#### What still holds and what we would ask

The error sits in the comparison baselines, outside each paper's own method. Since the two-class example gives checkable evidence, the venue would request a correction: add the transpose and rerun the affected baselines. The venue would also ask the authors to report whether the comparisons change. A venue's AI system could also keep a list of known errors in widely reused baseline code and flag each submission that repeats one.

#### What ICLR review said

From the public review threads of [Tong et al.](https://openreview.net/forum?id=26gKg6x-ie) and [Xu et al.](https://openreview.net/forum?id=DIjCrlsu6Z) and the later versions of both papers:

- No reviewer of either paper discussed how the baseline estimates its importance weights.
- Neither public repository existed during review, because both appeared after the acceptance decisions. Tong et al. did not attach any code to their submission. Xu et al. attached code, but no copy of it survives.
- Xu et al. saw the baseline do badly. They write, "We find VADA+IW performs worse than VADA in two tasks", and attribute this to a large gap between the domains, "hindering the estimation of importance weight." They do not mention the code.

#### After review

- The two lines are unchanged in both repositories. Neither repository has an issue about them.
- Tachet des Combes et al. state the quadratic program correctly in the original paper. The error sits only in their public code. The authors archived that repository in July 2024 with the lines unchanged.
- Several later code bases from other groups use the correct transpose, without reporting the change as a bug fix.

</div>

### The cost of each repair

Even findings of the same severity need repairs of very different cost. Wijesinghe and Wang can fix the dropout error with one argument and a unit test. Tong et al. and Xu et al. can fix the baseline by adding one transpose and rerunning the affected comparisons. For the GAN count, Terashita et al. must first identify the files behind the published estimates. The three Critical cases concern formal claims. Two concern theorem statements: part (2) of CoCo's Theorem 2 and Theorem 3 of Advantage Alignment. The third is the stated justification of the LLLR loss in SPRT-TANDEM. In each of the three, the authors must correct the claim or restrict its scope.

Across all 241 substantial findings, a model session sorted the proposed repairs by type (Figure 11). Code fixes were the most common (75 findings), followed by clarified or added assumptions (51), restated or restricted claims (50), reruns (23), and simple text fixes (5). For the remaining 37, only the authors know the facts needed to choose the right repair. The cost of a repair does not follow from its severity. Each finding should therefore show its proposed repair next to its proposed severity.

<div class="l-page post-figure">
  <iframe src="{{ 'assets/html/2027-04-30-venue-verification/repairs.html' | relative_url }}" title="Severity against repair type for substantial findings with named cases marked" frameborder="0" scrolling="no" height="573px" width="100%"></iframe>
</div>
<div class="caption">Figure 11. Substantial findings by severity and by the type of repair proposed by a model session. The repairs range from a one-argument code fix to a restated theorem. We mark the five named cases rated Critical or Major. The sixth case, the GAN count, was rated Minor.</div>

## A few model-hours per paper

A run is one pass of our whole procedure over one paper. Per run, the procedure used a median of 15 model sessions, each a separate conversation with the model, and 4.1 model-hours, the wall-clock time summed across sessions (Figure 12). It spent a median of 1.2 model-hours on the manuscript check, including the rebuild of the method from the paper text, and 1.3 on the code check. The review sessions took under an hour at each stage. We limited each session to two hours. In 45 of the 56 runs, an adjudicator took part, because the referee and the verifier disagreed or because a session proposed a Critical finding.

The procedure spent most of its tokens on reading. In the median run, it read 53 million input tokens. The median share of cached tokens was 96%. Cached tokens repeat text from an earlier request and cost less than fresh input. The median run wrote 0.54 million output tokens, including 0.18 million reasoning tokens, the hidden working text of the model. A venue could cut token cost by caching the paper and the released code once per paper and sharing that cache across sessions. The procedure's experiments used a median of 19 CPU core-hours per run, where one CPU core-hour is one processor core working for one hour. The procedure used a GPU in 26 of the 56 runs. No run used more than 100 CPU core-hours or 10 GPU-hours. These figures leave out queue waits, model time for coordination, report writing, and human time ([Appendix C](#appendix)).

<div class="l-page post-figure">
  <iframe src="{{ 'assets/html/2027-04-30-venue-verification/effort.html' | relative_url }}" title="Effort per paper, one run each" frameborder="0" scrolling="no" height="528px" width="100%"></iframe>
</div>
<div class="caption">Figure 12. Effort per paper, one run each. Choose a measure to compare papers. In the CPU and GPU views, no run crossed the dashed line at 100 CPU core-hours or 10 GPU-hours.</div>

To estimate the cost for a venue with 10,000 submissions, we multiplied the sample means by 10,000. At that scale, the procedure would read about 540 billion cached and 24 billion uncached input tokens and write 5.7 billion output tokens. It would use about 42,000 model-hours. Its experiments would use about 250,000 CPU core-hours and 7,700 GPU-hours. These estimates apply to papers like those in our sample, with a central experiment that fits within 2 hours on 8 CPU cores and one GPU. About 12,000 of those model-hours would go to the manuscript check, the baseline for every paper. A venue with a tight budget could start with that check alone. For CPU and GPU time, the means sit well above the medians, because a few runs used far more compute than the rest. In its pilot, a venue should track both the median cost and the cost of the most expensive papers. Model prices have fallen fast <d-cite key="cottier2025llm"></d-cite>, while a rerun needs the same CPU and GPU time on any model.

## Alternative views

We address six objections below. In [Appendix F](#appendix), we compare our study with other AI checking systems on nine challenges they share.

### Unequal resources across venues

A flagship conference can afford stronger models and more compute than a small workshop. A scholarly society or a group of venues could buy model access and computing. Such a body could then offer the baseline manuscript check to small venues at cost. A venue should launch the service only when it can give the baseline manuscript check to every one of its authors.

### Confident model errors

Models sound confident when they are wrong. A finding issued by an official service may persuade more than it should. Readers defer to wrong AI advice out of automation bias, which even experts are not immune to <d-cite key="dratsch2023automation,zhou2024relying"></d-cite>. In our procedure, separate sessions of one model reviewed each finding and could share the model's mistakes. LLMs struggle to correct their own reasoning without external feedback <d-cite key="huang2024large"></d-cite>. A counterexample or a failing test is feedback of exactly this kind. The venue would therefore accept no finding on a model's word. It would request a correction only with checkable evidence. The area chair would decide each contested finding after the rebuttal. For a similar AI system, experts confirmed 263 of 316 flagged issues, a precision of 83.2% <d-cite key="bianchi2025err"></d-cite>. A venue could measure the precision of its own AI check from author responses and area chair decisions, and its misses on the shared benchmark.

### The boundary between checking and judging

Critics may say that checking and judging overlap. We agree that every check involves judgment, from picking claims and tests to calling a discrepancy important. Still, computing a counterexample differs from deciding whether the paper's main claim holds up. Retrieving a source differs from judging how it bears on the paper. In the venue's log, the AI system would record why it chose each claim and each test. Reviewers and the area chair would set the final severity. Authors could dispute any of these choices in their rebuttal.

### AI judgment of significance

A reader may object that AI could also judge significance and reduce human bias. The evidence on model judgments of value is mixed. In the AAAI-26 pilot, respondents rated the AI reviews useful in 53.9% of the 1,935 survey responses on usefulness, and 46.6% of the committee members who responded agreed that the AI raised concerns that could easily escape a human reviewer <d-cite key="biswas2026aaai"></d-cite>. Weak big-picture judgment of a paper's novelty and importance was the most common written complaint. On a rating scale, however, respondents scored AI reviews above human reviews for conveying significance and impact. We keep significance with humans for a different reason. Each venue's standard of significance is a choice of its community. Reviewers and area chairs apply that standard on the community's behalf. Venues may still test joint evaluation, in which humans and AI solve tasks together <d-cite key="haupt2025centaur"></d-cite>. The AI system could bring overlooked prior work to reviewers. The reviewers would judge how that work bears on the paper's contribution.

### Writing for the AI check

Authors will write for the AI check. For factual checks, we welcome this effect, because authors will state their assumptions more carefully and release a script for each table. Gaming would do the most damage in an AI system that judges significance. Our AI system would leave significance to people. Some authors already try to manipulate AI reviewers with hidden instructions or hidden content <d-cite key="lin2026hidden,collu2025misleading,ye2024are"></d-cite>. In one study, rewording abstracts without changing the science raised ratings from LLM reviewers by up to 1.31 points on a 10-point scale <d-cite key="li2026gaming"></d-cite>. The venue would screen every submission for hidden instructions aimed at the model. Since the AI system would never score a paper, rewording an abstract would gain nothing.

### Papers without released code

An author could withhold code to keep the report short. The AI system would still perform the manuscript check of proofs, assumptions, references, and the agreement of the text with the tables and figures. It would list every central claim left unchecked for lack of code, for reviewers to see. An author who withheld code would hide from the AI system the errors that need it, about half of the substantial findings in our sample. The venue would decide in its code policy how heavily to weigh a missing release.

## A pilot on one track first

We propose that each venue test the design on one track first. Among the papers of consenting authors in that track, the venue would randomly assign half, up to about 300, to a checked group and leave the rest under ordinary review. Both groups would follow the normal review calendar. Every paper in the checked group would receive the manuscript check, plus the code check wherever the AI system could rerun a central experiment within a fixed compute budget.

The pilot would limit the load on each rebuttal. Even accurate findings can make a report too long to answer. The venue would send at most two correction requests per paper. The AI system would propose the two findings with the highest proposed severity. The area chair could replace either one before the report goes to the authors. The venue would log the remaining findings for later study. An area chair would then decide at most two disputes per paper, as part of the meta-review.

The venue would measure four things. For each paper, it would count the fixes made, from author responses and area chair decisions. Through short surveys, it would record the minutes spent on the findings, separately for each role from author to area chair. In the checked group, it would also count false alarms, the findings rejected by the area chair. To measure the effect on the papers themselves, the venue would draw a small, equal number of papers from both groups and grade the submitted and revised versions of each with the same rubric.

A venue should define failure before the pilot starts. Careful tests can end without a clear winner, as when Rao and Shah evaluated four candidate AI reviewers on soundness ahead of a planned deployment at TMLR <d-cite key="rao2026tmlr"></d-cite>. The program chairs should announce in advance that they will stop the pilot if area chairs reject more than a quarter of the released substantial findings. With author consent, the venue should release anonymized reports. It should also release the guidelines for area chair decisions and the evaluation code.

We recommend that each venue take the following steps in this order.

1. Appoint a chair to oversee the check. Publish a fact sheet on model versions and known limitations. The fact sheet should also describe the process for contesting findings, from the authors' rebuttal to the area chair's decision.
2. Require every AI tool provided or endorsed by the venue to give each finding an exact location and a proposed repair. Each finding should also carry checkable evidence or the reason for its absence. Keep scores and recommendations out of the tool's reports.
3. Before live use, test the AI system on the shared benchmark of papers with known or planted errors, then publish the results.
4. Publish the venue's checking priorities and compute budget in its call for papers.
5. Pay for model use and compute from registration fees or through the venue's parent organization, as separate budget lines. Try cheaper models or scripts on well-specified checks, such as recomputing a table or testing one function, before invoking frontier models.
6. Publish the stopping rule in advance, and then begin the pilot on one track among the papers of consenting authors.

For the next cycle, we urge program chairs to test a check operated by their conference on one track, with one report for authors and reviewers and an opportunity for the authors to respond to every finding.

## Appendix

In this appendix, we give our rules for sampling papers and counting findings, the results for each year, our measures of effort, and how we label papers in the figures. We also summarize related work and compare our study with other AI checking systems. The last section gives a prompt that a venue could adapt for its AI system.

<details markdown="1">
<summary>A. Sample and counting rules</summary>

We fixed the pool rule before the draw. In a year with enough eligible orals for the draw, we drew from orals only, and otherwise from orals and spotlights together. ICLR 2021 and 2022 each had 11 eligible orals, too few, while 2025 had 29 and 2026 had 25.

We checked every paper with the same model and reasoning effort, in one counted run per paper.

We call a finding upheld when the last reviewing session of its run accepted it. The last reviewing session is the adjudicator when one took part, and the verifier otherwise. An adjudicator took part when the referee and the verifier disagreed or when a session proposed a Critical finding. We record rejected and unresolved decisions separately and leave them out of every count of upheld findings. We treat duplicate decisions the same way. When an adjudicator first proposed a Critical finding while settling a disagreement, we required one more fresh session to review it, as for every Critical finding.

We computed each year's 95% interval from 10,000 bootstrap resamples of whole papers within that year, with random seed 20261103. We took the 2.5th and 97.5th percentiles of the resampled shares as the limits.

</details>

<details markdown="1">
<summary>B. Years</summary>

Below, we give the number of papers with a substantial finding in each year. In Figure 13, we plot the yearly shares.

| Year | Papers with a substantial finding |
| ---- | --------------------------------- |
| 2021 | 12 of 14                          |
| 2022 | 13 of 14                          |
| 2025 | 13 of 14                          |
| 2026 | 12 of 14                          |

<div class="l-page post-figure">
  <iframe src="{{ 'assets/html/2027-04-30-venue-verification/years.html' | relative_url }}" title="Share of papers with substantial or Critical findings by year" frameborder="0" scrolling="no" height="669px" width="100%"></iframe>
</div>
<div class="caption">Figure 13. Share of papers with at least one substantial finding, and with at least one Critical finding, by year, with 95% bootstrap intervals over papers.</div>

</details>

<details markdown="1">
<summary>C. Measurement of effort</summary>

We measured the effort of each run as model use and compute. Model time is the wall-clock time of the run's model sessions, summed over sessions. We took token counts from the same session logs. We have complete usage records for all 56 runs. We count cached input once, as part of the input tokens. We count reasoning tokens as output, following the logs. For compute, we count the CPU and GPU time allocated to the compute jobs for the run's experiments, including failed jobs and reserved time left unused. We leave out queue waits on the compute cluster, the model time for coordinating runs, report writing, and our own working time.

</details>

<details markdown="1">
<summary>D. Paper labels in the figures</summary>

In the aggregate figures, we show each paper only by its year and a random label, such as 2021-P03. We drew the labels independently of any published order of the papers. We attach no paper label to the lists of Critical findings and repairs. We name the papers behind the six findings discussed in detail, because a reader needs the paper to check the evidence.

</details>

<details markdown="1">
<summary>E. Related work</summary>

**Automated checks for errors.** Bianchi et al. applied an AI correctness check to 2,500 randomly sampled papers from the ICLR and NeurIPS conferences and the TMLR journal. Experts inspected all 316 issues flagged in a validation set of 60 papers and confirmed 263 <d-cite key="bianchi2025err"></d-cite>. Russinovich et al. scanned 48,095 accepted papers across four venues and flagged 0.38% of all references in ICLR 2025 papers as likely hallucinated. Their scan of one venue's 3,703 papers cost about $157 <d-cite key="russinovich2026phantom"></d-cite>. Sakai et al. flagged 2,950 papers from ACL conferences that cite titles with no match in any database. They confirmed by hand that 301 of these papers cite hallucinated references <d-cite key="sakai2026hallucitation"></d-cite>. Sarol et al. annotated 3,063 citations to 100 highly cited biomedical papers and judged 39.18% of them inaccurate <d-cite key="sarol2024citation"></d-cite>. Nuijten et al. used a rule-based tool to recompute 258,105 results across 16,695 psychology articles and found an inconsistent p-value in 49.6% of the articles <d-cite key="nuijten2016prevalence"></d-cite>. Two groups have counted nonexistent or fabricated citations at scale, one of them across 2.5 million biomedical papers <d-cite key="zhao2026hallucinations,topaz2026fabricated"></d-cite>. Others have tested automated checks of citations <d-cite key="kim2026hallmark"></d-cite>, retraction status <d-cite key="thelwall2026retracted"></d-cite>, proofs written by LLMs <d-cite key="dekoninck2026open"></d-cite>, statistical reporting <d-cite key="nuijten2017validity"></d-cite>, and adherence to reporting guidelines for randomized trials <d-cite key="he2025consort"></d-cite>. One group found numbers credited to the wrong source in papers written by AI research agents <d-cite key="alfaqeeh2026misattributed"></d-cite>.

**How many known errors AI systems miss.** Zhang and Abernethy tested five models on 245 withdrawn arXiv papers, each with a known problem, using two LLMs to score the outputs. With the PDF as input, their best model listed the known problem among its five highest-ranked findings for 48.2% of the papers <d-cite key="zhang2025reviewing"></d-cite>. Barkallah et al. tested two LLM systems for checking proofs on 100 mathematics papers with 109 errors disclosed by the papers' own authors. Each system missed about two fifths of these errors <d-cite key="barkallah2026pseudo"></d-cite>. Alharbi inserted 145 errors into 55 ICLR 2026 submissions. When asked for an ordinary review, two open-weight models detected 12.1% of these errors <d-cite key="alharbi2026scrutinise"></d-cite>. The authors of five further benchmarks reported similar difficulty <d-cite key="son2025spot,xi2025flaws,selch2026prismm,li2026scholscan,xu2025limitations"></d-cite>. From a known set of errors alone, researchers cannot tell whether an extra flagged item is a false alarm or a real error outside that set. Neither Zhang and Abernethy nor Barkallah et al. had a gold standard for precision. We attached an exact location and checkable evidence to every finding. A reader can then test precision one item at a time.

**Papers written with AI.** Liang et al. estimated LLM-modified content at up to 22% of computer science papers through September 2024 <d-cite key="liang2025quantifying"></d-cite>. Kusumegi et al. reported that the relationship between writing complexity and paper quality reversed with LLM use <d-cite key="kusumegi2025scientific"></d-cite>. Researchers have traced AI use through words that grew far more common in published papers once chatbots became widely available <d-cite key="kobak2025delving,gray2024contamination,gray2025estimating"></d-cite>. In a Wiley survey, 84% of researchers reported using AI tools <d-cite key="wiley2025adoption"></d-cite>. In an Elsevier survey of more than 3,200 researchers, only 45% said they have enough time for research <d-cite key="elsevier2025researcher"></d-cite>. The AI Scientist automates AI research from idea to finished paper <d-cite key="lu2024scientist,lu2026towards"></d-cite>. Sakana reported that reviewers at an ICLR 2025 workshop scored a paper written by this system above the acceptance threshold, and that Sakana withdrew the paper before publication as planned <d-cite key="sakana2025first"></d-cite>. Organizers have held a venue with AI authors and AI reviewers <d-cite key="bianchi2025exploring"></d-cite>, while academics have accused AI startups of using peer review for publicity <d-cite key="wiggers2025academics"></d-cite>.

**AI reviewers.** Researchers have tested LLMs as reviewers and built many systems that write whole reviews, from a single prompt to several cooperating LLM agents <d-cite key="liu2023reviewergpt,darcy2024marg,zhou2024reliable,du2024llms,zhu2025deepreview,sahu2025reviewertoo,jiang2025agentic"></d-cite>. Dycke and Gurevych inserted faulty research logic into otherwise sound papers and found that the systems in their test failed to detect the inserted flaws, with no significant change in the reviews from any system <d-cite key="dycke2026faulty"></d-cite>. On 1,709 ICLR papers, Liang et al. found that GPT-4 matched a human reviewer's points about as closely as a second human reviewer did, with an overlap of 39.23% against 35.25% between two humans <d-cite key="liang2024llm"></d-cite>. In their user study of 308 researchers, 57.4% rated the feedback helpful, and 82.4% found it more beneficial than feedback from at least some human reviewers. In a randomized study at ICLR 2025, 27% of the reviewers who received the venue's LLM feedback on their reviews updated those reviews <d-cite key="thakkar2025feedback"></d-cite>. NeurIPS 2026 built its reviewer assistant on language models from providers who store and log no data from the experiment <d-cite key="neurips2026aireviewing"></d-cite>. CVPR 2027 keeps scores and acceptance decisions with humans <d-cite key="cvpr2027authorguidelines"></d-cite>.

**Other position papers.** Other authors argue against bans on LLMs in review <d-cite key="kleiman2026large"></d-cite>, for rigorous evaluation before any automation <d-cite key="baumann2026position"></d-cite>, for a review system with AI built in <d-cite key="wei2026position"></d-cite>, for more transparent and regulated review <d-cite key="yang2025transparent"></d-cite>, and for protecting OpenReview as a shared community resource <d-cite key="sun2025openreview"></d-cite>. Like the 14 chairs in the interview study by Chakravorti et al., we want value judgments to stay with humans <d-cite key="chakravorti2026beyond"></d-cite>.

**Private AI use by reviewers.** The ICML 2026 chairs used a hidden watermark to flag 795 reviews by 506 reviewers under the policy that banned LLMs. After verifying each flag by hand, they desk-rejected the 497 papers of the 398 flagged reviewers who were also authors <d-cite key="agarwal2026violations"></d-cite>. A detector vendor estimated that 21% of ICLR 2026 reviews were fully AI-generated <d-cite key="emi2025pangram"></d-cite>. In the Frontiers survey of 1,645 researchers, 19% of the reviewers who used AI reported using it for methodological evaluation, such as help with statistical analysis <d-cite key="frontiers2025unlocking"></d-cite>. Russo et al. found that reviewers who used AI assistance gave papers higher scores and raised those papers' acceptance rates <d-cite key="russo2025lottery"></d-cite>. Vasu et al. documented hidden bias in LLM-assisted reviews <d-cite key="vasu2026justice"></d-cite>. The ICLR 2026 chairs applied two LLM detectors to every review and, in a separate step, desk-rejected papers with hallucinated references after human checks <d-cite key="iclr2026retrospective"></d-cite>. Several groups have built detectors for AI-written reviews <d-cite key="shen2026detecting,yu2026reviewed,rao2025detecting"></d-cite>. Outside machine learning, researchers have found different AI policies across the top 100 medical journals <d-cite key="li2024use"></d-cite> and rising AI use by authors and reviewers in cancer research <d-cite key="evanko2025quantifying"></d-cite>. They have also found a growing divide over generative AI among the reviewers of a physics publisher <d-cite key="iop2025reviewers"></d-cite>.

**Policies.** NIH prohibits generative AI for review critiques <d-cite key="nih2023generative"></d-cite>. Elsevier tells reviewers not to upload any part of a manuscript to an AI tool and, for supporting tasks such as language editing, permits only AI tools that neither keep nor learn from their inputs <d-cite key="elsevier2026generative"></d-cite>. Frontiers keeps its assistant inside its own review forum <d-cite key="frontiers2026aira"></d-cite>. NeurIPS 2025 barred reviewers from sharing submissions or code with any LLM <d-cite key="neurips2025llm"></d-cite>. ICML 2026 set two LLM policies for reviewers <d-cite key="icml2026llmpolicy"></d-cite>. ICLR 2027 requires a reviewer who uses an LLM to submit the original self-written assessment along with the LLM interactions <d-cite key="iclr2027reviewerllm"></d-cite>. Other conference policies include ICLR's policies on LLM use and its response to LLM-generated papers and reviews <d-cite key="iclr2025policies,iclr2025response"></d-cite>. The ACL conferences and NeurIPS publish their own guidance for reviewers <d-cite key="arr2026reviewer,neurips2026handbook"></d-cite>. Springer Nature uses AI to screen submissions for problems of research integrity and publishes AI guidance for editors and reviewers <d-cite key="springernature2025irrelevant,springernature2026aiguidance"></d-cite>. Many publishers share such screening through the STM Integrity Hub, operated by their trade association <d-cite key="stm2026integrity"></d-cite>. The US National Science Foundation bars reviewers from uploading proposal content to unapproved AI tools <d-cite key="nsf2023generative"></d-cite>. UK Research and Innovation has changed its grant assessment process in response to generative AI. The European Research Council has set new limits on AI use in grant evaluation <d-cite key="ukri2026modernises,erc2026clarifies"></d-cite>.

**Reproduction by agents and by people.** On the hardest level of CORE-Bench, a current coding agent scored 77.78% under automated grading and 95.5% after manual validation on a reduced set of tasks <d-cite key="kapoor2025corebench,siegel2024corebench"></d-cite>. On less well-known research repositories, the agent of Bogin et al. solved 16.3% of 45 tasks, each covering every step from setup to final result <d-cite key="bogin2024super"></d-cite>. On two benchmarks for rebuilding a method from the paper text, the best systems stay under 40% <d-cite key="xiang2025scireplicate,hua2025researchcodebench"></d-cite>. On PaperBench, the best agent reached an average replication score of 21.0% across 20 ICML 2024 papers <d-cite key="starace2025paperbench"></d-cite>. In a randomized experiment with 103 teams assessing the reproducibility of studies in quantitative social science, Brodeur et al. reported reproduction rates of 94% for human-only teams and 91% for AI-assisted teams. The rate for AI-led teams was 37% <d-cite key="brodeur2026aiassisted"></d-cite>. Researchers build and test agents and workflows that check or reproduce published work in social science and language modeling <d-cite key="hu2025reprobench,yan2025lmrbench"></d-cite>, reproduce and extend economics research <d-cite key="schwartz2026workflow"></d-cite>, run AI experiments <d-cite key="kon2026expbench"></d-cite>, and generate code from papers <d-cite key="seo2026paper2code"></d-cite>. Others build reproducibility into the code and data released with machine learning papers <d-cite key="wang2026reprobridge"></d-cite>. Machine learning researchers have measured the reproducibility of their field for years <d-cite key="gundersen2018state,raff2019step,olszewski2023get,kapoor2023leakage"></d-cite> and proposed consensus recommendations for ML-based science <d-cite key="kapoor2024reforms"></d-cite>. Besides launching a reproducibility program, venues have added checklists and community challenges <d-cite key="pineau2021reproducibility,neurips2026checklist,mlrc2026challenge"></d-cite>.

**Verification as an institution.** The Data Editor's lab at the American Economic Association has received requests for 3,244 manuscripts since September 2019 and has prepared 5,064 reports <d-cite key="vilhuber2026impacts"></d-cite>. Xu and Yang applied an AI-assisted workflow to 384 political science studies. They estimated that 20.8% of the studies published before journals adopted the Data Access and Research Transparency standards were reproducible, against 82.5% of those published after <d-cite key="xu2026scaling"></d-cite>. Software conferences evaluate artifacts, meaning the code and data released with a paper, and award badges <d-cite key="krishnamurthi2012artifact,sosp2023badges"></d-cite>, although Hermann et al. did not find a consensus on quality thresholds among the evaluators <d-cite key="hermann2020community"></d-cite>. Journals in economics and political science publish verification policies, as do statistics journals <d-cite key="aea2026policy,ajps2015verification,peng2009reproducible"></d-cite>. Mathematical Programming Computation asks its reviewers to evaluate and test the software behind each paper <d-cite key="cook2008mpc"></d-cite>.

</details>

<details markdown="1">
<summary>F. Challenges shared by AI checking systems</summary>

Other AI systems for review and checking meet the same challenges as ours. Stronger models would ease some of them by raising recall, for instance on mismatches between paper and code. They would also rerun released code more reliably. The other challenges come from value judgments, author incentives, shared models, and the venue's own policies on code and compute. Our design would meet these with parts outside the model: a chair who oversees the check, levels of evidence, a second model provider, a published budget, and human decisions.

| Challenge                        | In our study                                                                                                               | In other systems                                                                                                                                                                                                                                                                                                                                                                                                     | With stronger models                                                                                                                                                                                                    |
| -------------------------------- | -------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| How central a claim is           | Two of the 21 Critical findings were typos with a one-line fix                                                             | The AAAI-26 organizers listed difficulty in prioritizing the significance of issues as a weakness <d-cite key="biswas2026aaai"></d-cite>. Of 263 confirmed mistakes, Bianchi et al.'s system labeled 76 substantive and human experts 86, with 62 in common <d-cite key="bianchi2025err"></d-cite>                                                                                                                   | Stays, since the weight of a claim is a value judgment. AAAI-26 reported this weakness with the most capable OpenAI model available to its organizers                                                                   |
| Review before release            | The final review merged 178 duplicates and rejected 64 findings. It left 91 unresolved                                     | Experts confirmed 263 of 316 flags from Bianchi et al.'s system <d-cite key="bianchi2025err"></d-cite>. Authors reported incorrect or misleading AI comments in 58 of 92 responses <d-cite key="leblanc2026authors"></d-cite>. Across eight SPOT runs, models rarely found the same errors again <d-cite key="son2025spot"></d-cite>                                                                                 | False alarms would become rarer. Review before release stays useful as AI systems pool runs to raise recall <d-cite key="barkallah2026pseudo"></d-cite>                                                                 |
| Self-confirmation                | Separate sessions of the same model reviewed every finding                                                                 | Bianchi et al. used GPT-5 both to find and to review mistakes <d-cite key="bianchi2025err"></d-cite>. The AAAI-26 system critiqued its own review <d-cite key="biswas2026aaai"></d-cite>. LLM judges favor their own outputs <d-cite key="panickssery2024llm"></d-cite> and those of similar models <d-cite key="goel2025great"></d-cite>                                                                            | Stays. A second model adds less independence as mistakes grow more alike <d-cite key="goel2025great"></d-cite>                                                                                                          |
| Critical errors in formal claims | All 21 Critical findings concern formal claims. A code defect stays Major until a rerun shows a change in a central number | Reasoning models did best on equation and proof errors in SPOT (o3 found 62.6% of them within four tries) <d-cite key="son2025spot"></d-cite>. Bianchi et al.'s system did best on math and formula mistakes (66.7% recall) <d-cite key="bianchi2025err"></d-cite>                                                                                                                                                   | Shrinks. The best score on CORE-Bench Hard rose from 21% in 2024 to 77.78% in 2025 <d-cite key="siegel2024corebench,kapoor2025corebench"></d-cite>. Each rerun still costs compute                                      |
| Access to code                   | 122 of 241 substantial findings needed the released code                                                                   | The AI systems of Bianchi et al. and AAAI-26 read only the paper. So does the AISTATS 2027 system <d-cite key="bianchi2025err,biswas2026aaai,aistats2027cfp"></d-cite>. Son et al. left errors detectable only through code out of SPOT <d-cite key="son2025spot"></d-cite>. Given the code, the best of 22 models detected 46.7% of 92 real paper-code discrepancies <d-cite key="baumgartner2026scicoqa"></d-cite> | Detection improves once the AI system has the code                                                                                                                                                                      |
| Shared blind spots               | We used one model for every step, including review                                                                         | Across more than 350 LLMs, Kim et al. found that models agreed 60% of the time when both err on one leaderboard dataset <d-cite key="kim2025correlated"></d-cite>                                                                                                                                                                                                                                                    | Grows. Larger and more accurate models have more correlated errors, even across providers <d-cite key="kim2025correlated"></d-cite>. Mistakes grow more alike as capability rises <d-cite key="goel2025great"></d-cite> |
| Manipulation by authors          | Our AI system read the paper and the code repository, including its README. Authors control both                           | Hidden instructions for AI review appeared in 18 arXiv manuscripts <d-cite key="lin2026hidden"></d-cite>. By rewording abstracts, Li et al. raised ratings on a 10-point scale by 1.31 points (Gemini 3 Flash) and 0.88 (GPT 5.4 Mini), for about $1 per paper <d-cite key="li2026gaming"></d-cite>                                                                                                                  | Stays, since authors keep the incentive. On AgentDojo, more capable agents were easier to attack, partly because weaker ones also failed at the attacker's task <d-cite key="debenedetti2024agentdojo"></d-cite>        |
| Trust in confident claims        | An ICLR reviewer raised a score after the CoCo authors called the proof of a false statement "valid and justified"         | With wrong AI suggestions, very experienced radiologists rated 45.5% of mammograms correctly, against 82.3% when the suggestions were correct <d-cite key="dratsch2023automation"></d-cite>. Users relied on model answers whether or not the answers were marked by certainty <d-cite key="zhou2024relying"></d-cite>                                                                                               | Stays, since experts and lay users alike defer to wrong advice                                                                                                                                                          |
| Cost at scale                    | About 42,000 model-hours for 10,000 submissions. Experiments would add about 250,000 CPU core-hours and 7,700 GPU-hours    | Checks of the paper alone cost under $1 per paper at AAAI-26 and under $0.50 for Bianchi et al. <d-cite key="biswas2026aaai,bianchi2025err"></d-cite>. One 12-hour PaperBench replication with o1 cost about $400 per paper <d-cite key="starace2025paperbench"></d-cite>                                                                                                                                            | Model cost shrinks, since, for a fixed level of performance, prices fell by a factor of 9 to 900 per year, depending on the task <d-cite key="cottier2025llm"></d-cite>. Compute for reruns stays                       |

Model errors grow more alike as models grow more capable, even across providers <d-cite key="kim2025correlated,goel2025great"></d-cite>. A second provider removes one known source of correlated errors, but it adds less independence as models improve. A venue should never treat agreement between two models as proof. Authors keep their incentive to game an AI check of any strength. The venue would screen every submission for hidden instructions and update the screen as attacks change. Better agents will make reruns more reliable without making them free.

</details>

<details markdown="1">
<summary>G. A suggested prompt for the AI system</summary>

A venue could start from the prompt below and adapt it to its own priorities and budget. Separate model sessions would then review each finding before release, as in Figure 4.

```text
You are checking one submission to [VENUE] for errors in its claims.
Do not judge novelty or significance. Never score the paper or recommend a decision.

Inputs: the anonymized manuscript with its appendices. If the authors supplied code,
you also have the code and one command for each central experiment.
Budget: [model hours] of model time and [CPU and GPU hours] of compute.
Stop when the budget runs out.

1. Read the paper. List each central claim with the proof or experiment behind it.
2. Check the proofs and their assumptions. Try to build a counterexample to each
   formal claim.
3. Check that the numbers in the text agree with the tables and figures.
4. Pick the central experiments that fit the budget. Run each one with the authors'
   command, unchanged, before you try any fix. Keep every log.
5. Compare the code with the method as the paper describes it.
6. For each suspected error, write one finding. Give its exact location (page,
   equation, file, line, commit), the checkable evidence with the files to reproduce
   it, a proposed severity (Critical, Major, Minor, Cosmetic), a proposed repair,
   and any evidence against the finding.
7. If you have no checkable evidence, write the finding as a question to the authors.
8. List every central claim you could not check, with the reason.
9. Send any sign of possible misconduct to the program chairs only. Leave it out of
   the report.

Work offline, apart from the package mirror. Do not try to identify the authors.
```

</details>

<script>
  // Every figure gets its height from its content, so a frame never clips a figure or leaves a gap.
  // The fixed heights above only hold the space until a figure loads. Figures inside a popup are
  // measured when the popup opens, since a closed popup has no width.
  (function () {
    var native = HTMLElement.prototype.hasOwnProperty("popover");
    function isOpen(pop) {
      return native ? pop.matches(":popover-open") : pop.classList.contains("tile-open");
    }
    function fit(frame) {
      var doc;
      try {
        doc = frame.contentDocument;
      } catch (e) {
        return;
      }
      if (!doc || !doc.body) return;
      frame.style.setProperty("height", "60px", "important");
      frame.style.setProperty("height", doc.documentElement.scrollHeight + "px", "important");
    }
    function watch(frame, pop) {
      var win = frame.contentWindow;
      if (!win || !win.ResizeObserver || frame.getAttribute("data-watched")) return;
      frame.setAttribute("data-watched", "1");
      new win.ResizeObserver(function () {
        if (isOpen(pop)) fit(frame);
      }).observe(frame.contentDocument.body);
    }
    function show(frame, pop) {
      try {
        frame.contentWindow.dispatchEvent(new Event("resize"));
      } catch (e) {}
      fit(frame);
      watch(frame, pop);
    }
    // Browsers without popover support: hide every popup and open one on a card click.
    if (!native) {
      document.addEventListener("click", function (e) {
        var b = e.target.closest("[popovertarget]");
        var pop = b && document.getElementById(b.getAttribute("popovertarget"));
        if (!pop) return;
        var open = b.getAttribute("popovertargetaction") !== "hide";
        pop.classList.toggle("tile-open", open);
        if (open) {
          pop.querySelectorAll("iframe").forEach(function (f) {
            show(f, pop);
          });
        }
      });
      document.addEventListener("keydown", function (e) {
        if (e.key !== "Escape") return;
        document.querySelectorAll(".tile-pop.tile-open").forEach(function (pop) {
          pop.classList.remove("tile-open");
        });
      });
      document.querySelectorAll(".tile-pop").forEach(function (pop) {
        pop.style.display = "none";
      });
    }
    document.querySelectorAll("d-article iframe").forEach(function (f) {
      if (f.closest(".tile-pop")) return;
      function start() {
        fit(f);
        var win = f.contentWindow;
        if (!win || !win.ResizeObserver || f.getAttribute("data-watched")) return;
        f.setAttribute("data-watched", "1");
        new win.ResizeObserver(function () {
          fit(f);
        }).observe(f.contentDocument.body);
      }
      f.addEventListener("load", function () {
        f.removeAttribute("data-watched");
        start();
      });
      try {
        if (f.contentDocument && f.contentDocument.readyState === "complete" && f.contentDocument.body && f.contentDocument.body.childElementCount) start();
      } catch (e) {}
    });
    document.querySelectorAll(".tile-pop").forEach(function (pop) {
      var frames = pop.querySelectorAll("iframe");
      if (!frames.length) return;
      pop.addEventListener("toggle", function (e) {
        if (e.newState !== "open") return;
        frames.forEach(function (f) {
          show(f, pop);
        });
      });
      frames.forEach(function (f) {
        f.addEventListener("load", function () {
          f.removeAttribute("data-watched");
          if (isOpen(pop)) show(f, pop);
        });
      });
    });
  })();
</script>
