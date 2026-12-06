---
layout: distill
title: "A blog post about blog posts: what five years of the ICLR Blogpost Track published"
description: The ICLR Blogpost Track was created to critique, reproduce and rethink published papers. We parsed every accepted post from 2022 to 2026, along with 4,908 references, to see what the track publishes in practice. Posts now cite preprints more than ICLR, NeurIPS and ICML papers combined, LLM posts went from none to a majority, and most posts still have no interactive figure.
date: 2027-04-30
future: true
htmlwidgets: true

# anonymize when submitting
authors:
  - name: Anonymous

bibliography: 2027-04-30-blogposts-about-blogposts.bib

toc:
  - name: Why look at the track itself
  - name: The data
  - name: What the posts cite
    subsections:
      - name: Preprints overtook the big three
      - name: Posts cite newer work
      - name: Does arXiv-only mean unreviewed
  - name: What the posts are about
  - name: What the posts look like
  - name: Explore the posts yourself
  - name: What we think this means
  - name: Limitations
  - name: Appendix on methods
---

## Why look at the track itself

The track's call has made the same case since at least 2023. Machine learning has a reproducibility problem and a reviewing problem. Blogs are a good place to argue about published work in the open, but academia gives them almost no credit. The track exists to fix that last part, so that a careful critique of a paper counts as a real contribution <d-cite key="iclr2027about,iclr2023about"></d-cite>.

This is the sixth edition. The track went from 11 posts in 2023 to 57 in 2026 (counting what is in the public repositories), and the 2025 edition reported 96 submissions and 48 acceptances <d-cite key="iclr2025about"></d-cite>. For 2027 the call adds a cap of two submissions per person and a rule that the text has to be written mainly by people <d-cite key="iclr2027about"></d-cite>.

We could not find an accepted post that measures what the track itself publishes. That surprised us, because the track is easy to audit. Every accepted post is a Markdown file with a BibTeX file beside it in a public GitHub repository. Checking published work against its stated claims is what the track asks its authors to do, so we did that to the track.

We asked three questions. What do the posts cite? The track presents itself as a place to discuss published papers, so the papers a post builds on are a fair test. What are the posts about? And do they use the things a web page can do and a PDF cannot, like interactive figures, code and reproductions?

One conflict is worth stating up front: this track's reviewers are being asked to judge a post about this track. We tried to keep to what the data shows and put our opinions in one marked section near the end.

## The data

We cloned the public repository for each edition from 2022 to 2026 <d-cite key="repo2022,repo2023,repo2024,repo2025,repo2026"></d-cite> and kept every file in `_posts/` apart from the template examples. That leaves 158 posts: 21 from 2022, 11 from 2023, 22 from 2024, 47 from 2025 and 57 from 2026.

Two of these counts differ from the announcements. The 2023 site says the 2022 edition accepted 20 posts <d-cite key="iclr2023about"></d-cite>, and the 2022 repository has 21. The 2025 site says 48, and its repository has 47. We used the repositories, since those are what a reader can open.

For each post we recorded its word count (with code, display math, HTML and Liquid tags removed), its author count and its number of image files. We also noted whether it ships an interactive HTML figure or embeds an iframe, and whether it links to code on GitHub, Colab or Hugging Face.

The 2022 edition used a different theme, with numbered references and no BibTeX files, so the citation analysis covers 2023 to 2026. That is 136 posts (one 2024 post has no bibliography file) and 4,908 BibTeX entries, 4,642 of which give a year.

Each reference went into one of four groups by the venue text in its entry. It counts as ICLR, NeurIPS or ICML when the booktitle, journal or series names one of them, and as arXiv only when it points to arXiv, CoRR or a preprint and names no conference or journal. Any other named conference or journal counts as other peer reviewed. Blog posts, documentation, software and anything else make up the last group.

We computed the share of each post's references in each group and then averaged over the posts in a year. Averaging per post keeps a post with 120 references from outweighing ten posts with 15 each. The figures show 95% bootstrap intervals over posts (5,000 resamples). The appendix has the details.

## What the posts cite

### Preprints overtook the big three

{% include figure.liquid path="assets/img/2027-04-30-blogposts-about-blogposts/fig1_citations.png" class="img-fluid" %}
<div class="caption">
    (a) Mean share of a post's references that are arXiv-only preprints (orange) or ICLR, NeurIPS and ICML papers (blue). (b) Mean share of a post's references from the post's year or the year before. Points are means over posts; bars are 95% bootstrap intervals over posts. n = 11, 21, 47 and 57 posts for 2023 to 2026. 2022 is left out because its posts have no BibTeX files.
</div>

In 2023 the average post drew 44% of its references from ICLR, NeurIPS or ICML (95% interval 27 to 60%) and 18% from arXiv-only preprints (11 to 26%). By 2025 the order had flipped, with 15% from the big three (11 to 21%) and 42% from arXiv only (34 to 51%). The 2026 figures were 21% and 38%.

ICLR's own share fell from 16% of a post's references in 2023 to 6% in 2025 and again in 2026.

Only 11 posts sit behind the 2023 point, so its interval is wide. A rank correlation between each post's year and its shares points the same way, though weakly: Spearman's rho is 0.17 for the arXiv-only share (p = 0.048) and −0.18 for the big-three share (p = 0.03), across 136 posts. With a signal that weak, we wanted to know whether the measure itself was misleading us, and the subsection after next takes that up.

### Posts cite newer work

In 2023, 7% of a post's references came from the post's year or the year before. That rose to 30% in 2025 and was 28% in 2026. Pooling all references, the median age dropped from five years in 2023 and 2024 to three years in 2025 and 2026. Bibliographies also got longer, from a median of 17 references per post in 2023 and 15 in 2024 to 24 in 2025 and 23 in 2026.

Author lists grew too. The mean number of authors was 2.1 in 2023 and about 3.0 in 2025 and 2026, and single-author posts dropped from 45% of the 2024 program to 21% in 2025.

### Does arXiv-only mean unreviewed

Not always, and this is the weak point of our measure. People often cite the arXiv version of a paper that has since appeared at a conference. If that habit drove the trend, panel (a) would mostly reflect citation style.

Two numbers speak to this. Many arXiv-only references are old: in 2026, 55% were at least two years old, and some of those papers have surely been published since. The newest references, though, show the change most clearly. Among references from the post's year or the year before, the arXiv-only share was 6% in 2023, 46% in 2024 and 52% in both 2025 and 2026. When a recent post builds on recent work, that work is now a preprint at least half the time.

So the track more and more often discusses work that has not been through peer review, or had not been when the post was written. The original pitch was to give published papers the scrutiny their reviews missed, and this is close to the reverse.

## What the posts are about

{% include figure.liquid path="assets/img/2027-04-30-blogposts-about-blogposts/fig2_topics_format.png" class="img-fluid" %}
<div class="caption">
    (a) Share of posts whose title or description matches an LLM keyword list. (b) Share of posts that ship an interactive HTML figure or embed an iframe. Points are shares of posts; bars are 95% bootstrap intervals over posts. n = 21, 11, 22, 47 and 57 posts for 2022 to 2026.
</div>

A post counts as being about large language models here if its title or description contains a word such as LLM, language model, GPT, RLHF, token, prompt, reasoning, alignment, agent, jailbreak or in-context. That is a blunt tool (an RL post that says "agent" gets caught), but the change is too big to be an artifact of it. No 2022 post matched. The share was 18% in 2023, 36% in 2024, 49% in 2025 and 56% in 2026.

Other topics moved less. Meta-learning appears in four titles from 2022 to 2024 and in none after that. Diffusion and flow models went from one post in 2022 to ten in 2026, about 18% of that year's program.

We suspect the topic shift explains a lot of the citation pattern. If LLM work tends to circulate as preprints and often skips the big three, a post about this year's models will have few peer-reviewed sources to draw on. In that case the drift in panel (a) would come from what authors choose to write about, and not from any change in how carefully they work. Our data cannot separate the two.

## What the posts look like

A blog track only makes sense if posts do things a PDF can't. We found less of that than we expected.

Panel (b) above shows interactive figures. One of the 21 posts in 2022 had one. The share reached 36% in 2023, a year with only 11 posts, then fell to 18% in 2024 and 17% in 2025 before rising to 28% in 2026. In four of the five years, more than seven in ten accepted posts had no interactive figure at all.

Code links have stayed fairly flat: 48% of posts in 2022, 68% in 2024 and about 40% in 2025 and 2026. The words "reproduce" or "replicate" appear somewhere in about a third of posts each year (33% in 2022, 35% in 2026). That is a generous test, since one passing mention counts, and it still leaves most posts out in a track founded partly on reproducibility.

Length barely changed. The median post runs about 3,600 words, from 3,126 in 2024 to 3,949 in 2026.

## Explore the posts yourself

This table lists all 158 posts with the numbers we computed for each. Click a column header to sort it, or use the filters. The citation columns are empty for 2022 because those posts have no BibTeX files.

<iframe src="{{ 'assets/html/2027-04-30-blogposts-about-blogposts/explorer.html' | relative_url }}" frameborder='0' scrolling='no' height="520px" width="100%"></iframe>

## What we think this means

Everything up to here is data. This section is our opinion.

We don't think the move toward preprints and LLMs is bad in itself. Catching a weak preprint result before it spreads may be one of the most useful things a blog can do. But it is a different job from the one the call describes. The 2027 call says posts about earlier work should discuss papers from top venues that are fairly recent, and it names ICLR, NeurIPS, ICML and others <d-cite key="iclr2027about"></d-cite>. In the posts where we can read the references, a large and growing share of the recent work they build on comes from none of those venues. Either that rule is applied loosely, or most posts aren't "about earlier work" in the sense the rule means. Our data can't say which, and we think the organizers would want to know.

Some cheap changes would make this visible each year.

The submission form could ask what kind of post it is: a critique of a published paper, a critique of a preprint, a tutorial, a survey or a position piece. With that one field the track could report its own mix every year.

The OpenReview form already asks for the related ICLR papers when there is a conflict of interest <d-cite key="iclr2027reviewing"></d-cite>. Asking every author to list the main works a post discusses, and whether each is peer reviewed, would make the analysis above exact and cost authors a minute.

Reviewers could also be asked directly whether a post uses the medium. The 2027 call already welcomes interactive figures built with AI tools <d-cite key="iclr2027about"></d-cite>, and most accepted posts still have none.

None of this should push preprint critiques out of the track. The track will be on firmer ground defending its purpose when it knows what it actually publishes.

## Limitations

Venue labels come from BibTeX text. Authors format entries inconsistently, and an arXiv citation does not prove a paper is unreviewed. Even the sharpest signal, among references from the last two years, measures a citation habit and has not been checked against proceedings.

Topic tags come from keywords in titles and descriptions, so they miss some LLM posts and catch some that aren't.

We only see accepted posts. We can't tell whether reviewers favor posts built on preprints or whether authors just submit more of them.

The repositories don't match the announced counts exactly (21 against 20 for 2022, 47 against 48 for 2025).

2023 is small, with 11 posts and wide intervals, so comparisons with it are rough.

We count a post as interactive only if it ships an HTML file or an iframe. A post that builds interactivity some other way counts as static.

## Appendix on methods

For each year we cloned the repository's default branch and read every file in `_posts/`, leaving out the template posts (`distill-example`, `distill-example2`, and the 2022 `example-content` and `sample-submission`). For 2022 we counted authors by splitting the `authors:` line on semicolons and counted images in `public/images/<post>/`. For later years we read the YAML `authors` list and counted files in `assets/img/<post>/`.

A post counts as interactive if `assets/html/<post>/` contains an `.html` file or its body contains an `<iframe>` tag. It counts as linking code if its body contains `github.com`, `colab.research` or `huggingface.co`.

We parsed BibTeX entries with a reader that matches braces. A reference's age is the post's year minus the reference's year. Venues were matched in a fixed order: ICLR, then NeurIPS, then ICML (excluding AISTATS, UAI, COLT and CoRL, which also publish through PMLR), then arXiv only, then other peer reviewed, then everything else.

Per-post shares were averaged within each year. Intervals are percentile intervals from 5,000 bootstrap resamples of posts, with seed 2027. Trend tests are Spearman rank correlations between a post's year and its per-post share.
