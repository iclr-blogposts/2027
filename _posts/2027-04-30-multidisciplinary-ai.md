---
layout: distill
title: "The Many Homes of Multidisciplinary AI: The Publication Dilemma and Scientific Exchange"
description: >-
  As AI becomes increasingly intertwined with other sciences, multidisciplinary researchers face choices about where to publish and which scientific communities to reach. Analyzing approximately 312,000 papers across 42 venues (2017–2025), we find growing AI representation in scientific journals but a declining share of AI research linked to other disciplines within traditional AI venues; an exploratory survey also reveals a gap between researchers' sense of belonging to the AI community and their sense that its conferences value their work. We discuss the trade-offs involved in publication choices, ways researchers can maintain connections across communities and extend the reach of their findings beyond their publication venue, and how publication venues can foster scientific exchange in both directions.
date: 2027-04-30
future: true
htmlwidgets: true
authors:
  - name: Anonymous
bibliography: 2027-04-30-multidisciplinary-ai.bib
toc:
  - name: 00. Intro
  - name: "01. The Publication Dilemma: Different Venues, Different Trade-offs"
  - name: "02. Where Does Interdisciplinary AI Research Actually Go?"
  - name: "03. Why Do Researchers Choose These Venues?"
  - name: "04. Beyond the Individual Paper: What Might Be Lost Between Communities?"
  - name: "05. Building a Better Bridge: Potential Strategies for Researchers and Publication Venues"
  - name: "06. Closing: Beyond a Single Scientific Home"
  - name: Appendix
---

<a id="section-00"></a>

## 00. Intro

Scientific gatherings and journals developed to serve complementary purposes. Meetings allowed researchers to present findings, discuss ideas, and interact directly with their peers. Journals provided a lasting written record that other researchers could read, examine, and build upon. Over time, publication venues acquired an additional role: publishing was no longer only about sharing knowledge, but also about earning recognition and establishing a place within a scientific community <d-cite key="Fyfe2022,incentives_misalignment_pnas2025"></d-cite>.

The internet has fundamentally changed how scientific knowledge is shared. Preprints, digital libraries, and search engines allow researchers to access findings regardless of where, or even whether, they are formally published. Yet wider access has not made publication venues interchangeable. Conferences and journals still help direct scientific attention and signal which contributions are valued within particular communities <d-cite key="journals_still_matter_2020"></d-cite>.

In computer science, this distinction is particularly important. Unlike the journal-centered traditions of many other disciplines, prestigious conferences have become central venues for both scientific publication and professional recognition <d-cite key="CS_conf_vs_journals_2015"></d-cite>. The rise of increasingly capable and accessible large language models (LLMs) has drawn AI into nearly every scientific community. AI can now be applied to almost any scientific question, while methodologies from psychology, neuroscience, and other sciences can be used to study AI itself. As a result, AI researchers increasingly encounter communities with different publication cultures, expectations, and audiences. A study applying psychological theories to understand LLM behavior, for instance, may interest both AI researchers and psychologists, but reaching one community does not guarantee reaching the other.

These boundaries may have consequences beyond the individual paper. Previous studies have already identified uneven citation relationships between AI and other scientific disciplines, raising concerns about how effectively ideas cross these communities <d-cite key="Frank2019"></d-cite>. When ideas do cross, the effects can be dramatic. In 2015, a paper at ICML drew on non-equilibrium statistical physics to propose a new approach to generative modeling <d-cite key="sohl2015"></d-cite>; its descendants, diffusion models, now underpin many of today's leading image generators. In the other direction, DeepLabCut, a deep-learning method for tracking animal movement in video, appeared in *Nature Neuroscience* <d-cite key="mathis2018"></d-cite> and became a standard tool in behavioral neuroscience, accumulating over 6,000 citations and surpassing 600,000 software downloads. Physics affected AI through an AI conference; AI shaped neuroscience researchers through a scientific journal.

For interdisciplinary AI researchers, choosing where to publish is therefore not simply a decision about prestige or publication format. It may shape which communities encounter the work, which researchers build upon it, and ultimately how scientific ideas move between fields. So where should interdisciplinary AI research be published, and what should guide that choice?

<a id="section-01"></a>

## 01. The Publication Dilemma: Different Venues, Different Trade-offs

Throughout this blog post, we refer to five broad categories of publication venues: **AI conferences**, **AI journals**, **bridge venues**, **general-purpose scientific journals**, and **domain-specific scientific venues** ([Figure 1](#fig-1)). Each offers a different audience, review process, publication timeline, and form of recognition. But perhaps more importantly, each may hold a different view of what makes a scientific contribution valuable. To understand why multidisciplinary AI researchers face a real choice between them, it helps to first look at how computer science, and AI in particular, arrived at its current publication culture.

<a id="fig-1"></a>

{% include figure.liquid path="assets/img/2027-04-30-multidisciplinary-ai/fig1.png" class="img-fluid" %}

<div class="caption" markdown="1">
**Figure 1.** **Publication homes for multidisciplinary AI.** The categories describe broad tendencies in audience and process, not strict boundaries. Some venues, such as Nature Machine Intelligence, combine characteristics of multiple categories. The listed venues are illustrative examples.
</div>

### How we got here

Computer science has an unusual publication culture. In most sciences, conferences are where work in progress is presented, and journals are where it is published. In computer science, peer-reviewed conference papers have long served as the final, archival publication of completed research. Historical analyses trace this to the field’s early ties with non-academic practitioners and to a degree of path dependence, which allowed conferences to gain and hold prominence as the field grew rapidly in the 1980s <d-cite key="bouma21"></d-cite>. By 1999, the Computing Research Association formally advised universities that judging computer scientists by journal publications alone ignores significant evidence of their accomplishments <d-cite key="patterson1999evaluating"></d-cite>. Conferences became central not only to publication but also to professional recognition <d-cite key="CS_conf_vs_journals_2015"></d-cite>. They are where researchers publish their findings, present their work, meet collaborators, and establish their place within the community. Their fixed deadlines and predictable decision dates suit a field in which the models underlying a paper may be outdated within months. A recent exploratory study revisiting 50 LLM findings estimated that 16% had expired within a year of publication and 39% within two years <d-cite key="queen2026shelflife"></d-cite>. Given that the original experiments necessarily precede publication, lengthy review cycles may further reduce the window in which such findings remain relevant.

AI followed the same path. Conferences such as NeurIPS, ICML, ACL, CVPR, and later ICLR, became the field’s flagship venues, typically paired with immediate posting on arXiv. Journals never disappeared: JMLR, TACL, and more recently TMLR offer AI researchers year-round submission and the chance to revise. But for most AI researchers, the conference remains the default.

### Enter LLMs

Large language models have rapidly evolved from powerful zero- and few-shot learners <d-cite key="brown2020"></d-cite> to systems with extensive world knowledge <d-cite key="DBLP:conf/iclr/HendrycksBBZMSS21"></d-cite>, complex reasoning capabilities <d-cite key="wei2022"></d-cite>, and the ability to act as agents, independently selecting and executing actions <d-cite key="yao2023reactsynergizingreasoningacting"></d-cite>. These advances have changed this ecosystem in at least two ways:

First, **they have strengthened the connections between AI and other scientific disciplines.** A study of 41.3 million papers across the natural sciences found that scientists who use AI publish about three times as many papers and receive nearly five times as many citations. It also found that AI-augmented research collectively narrows the range of topics science explores <d-cite key="Hao2026"></d-cite>. For many researchers, AI is no longer a separate field but a tool and a collaborator in their own. This growing presence of AI across scientific disciplines is also reflected in our own analysis of publication records ([Section 02](#section-02)). At the same time, the capabilities of LLMs open new research questions at the intersection of AI and other sciences. Psychologists draw on theories of human cognition and behavior to characterize LLMs <d-cite key="binz2023,pmlr-v235-coda-forno24a,nahum2026motivationlargelanguagemodels"></d-cite>, neuroscientists compare their representations to the brain <d-cite key="Tikochinski2025,alkhamissi-etal-2025-language"></d-cite>, and education researchers investigate how LLM-based tutoring and feedback influence human learning <d-cite key="Kestin2025,DENG2025105224"></d-cite>. This “Science of AI” or “AI for Science” research addresses two (or more) audiences at once.

Second, **they have reduced the time and effort required to produce scientific papers.** The duration of software tasks that AI models can reliably complete has doubled approximately every seven months since 2019 <d-cite key="NEURIPS2025_85069585"></d-cite>, while AI assistance has been shown to accelerate scientific writing <d-cite key="Kacena2024"></d-cite>. These developments may partly explain the recent surge in submissions and the resulting reviewing burden: ICLR received 19,525 submissions in 2026, up from 11,603 in 2025 <d-cite key="iclr2026factsheet"></d-cite>, while ACL Rolling Review received 17,087 submissions in its May 2026 cycle alone, compared with 10,518 in January, with its organizers warning that reviewing capacity is not keeping up <d-cite key="arr2026may"></d-cite>. The use of LLMs has also extended to peer review itself: previous research estimated that 6.5%--16.9% of review text at major AI conferences was substantially modified by LLMs <d-cite key="liang24b"></d-cite>, while a more recent analysis by the AI-text detection company Pangram classified about a fifth of ICLR 2026 reviews as fully AI-generated <d-cite key="emi2025pangram"></d-cite>. Such detectors are imperfect, but these findings raise important questions about review quality at scale.

Together, these changes put multidisciplinary AI researchers in a new position. Their work is increasingly relevant across disciplines, the venues they are trained to publish in are under unprecedented strain, and they face a growing range of potential publication homes.

To illustrate how the same scientific contribution may be viewed differently across publication communities, consider the following example: *From Language to Cognition: How LLMs Outgrow the Human Language Network* <d-cite key="alkhamissi-etal-2025-language"></d-cite>, published at EMNLP 2025. The authors examine how alignment between LLM representations and human brain activity changes throughout model training, finding that brain alignment tracks formal linguistic competence more closely than broader cognitive abilities. For the NLP community, the paper may be particularly interesting for what it reveals about the abilities LLMs acquire during training, with reviewers potentially placing greater emphasis on model comparisons and experimental controls. For the cognitive neuroscience community, its findings may instead be particularly interesting for what they suggest about the functional specialization of the human language network, with greater emphasis on competing cognitive theories and the interpretation of neural data. Although these interests and standards are not exclusive to either community, researchers must choose which community to primarily address. A closely related study examining how LLMs and the human brain accumulate linguistic context appeared in Nature Communications <d-cite key="Tikochinski2025"></d-cite>. Interestingly, the two papers have attracted citations from different publication communities. Excluding self-citations and unpublished preprints, 77% of the papers citing AlKhamissi et al. (N = 22) appeared in AI/CS venues, compared with 29% for Tikochinski et al. (N = 24). Conversely, 54% of the papers citing Tikochinski et al. appeared in domain-specific venues, compared with just 9% for AlKhamissi et al. Although these differences cannot be attributed to publication venue alone, they illustrate how closely related research, framed differently through aspects such as the title and emphasis of the paper, can find its way into different scientific communities.

For multidisciplinary AI researchers, the choice of publication venue extends beyond practical considerations. Different communities may ask different questions of the same paper, place greater weight on different evidence, and recognize different aspects of its contribution. Yet each also stands to gain something from it. The question is therefore not only where a paper is most likely to be accepted, but also which scientific community will encounter it, evaluate it, and build on it. Given these different opportunities and trade-offs, where does interdisciplinary AI research actually get published?

<a id="section-02"></a>

## 02. Where Does Interdisciplinary AI Research Actually Go?

To examine where AI research is published, we assembled a dataset of approximately 312,000 research papers published during 2017--2025 across 42 selected conferences and journals. These include 17 traditional AI and computer science (CS) venues, spanning general machine learning, NLP, and computer-vision conferences alongside AI journals (e.g., NeurIPS, AAAI, ACL, CVPR, and JMLR); five domain-science journals (e.g., Nature Neuroscience and Nature Medicine); and five general-science journals (e.g., Nature and PNAS). We also included 15 *bridge venues* connecting computing with other disciplines (e.g., CogSci, CHI, and Bioinformatics). Given our focus on AI, the dataset provides broader coverage of traditional AI venues than of the publication venues of individual scientific disciplines. Using research-topic labels assigned by OpenAlex, we identified *AI-related papers* (carrying at least one AI topic) and *cross-disciplinary AI papers* (carrying both an AI topic and a non-CS topic). A paper may have up to three such labels. Dataset construction and definitions are detailed in [Appendix A](#appendix-a).

**AI is becoming increasingly present across scientific publication communities.** Between 2017--2021 and 2022--2025, AI-related papers grew from 27.9% to 40.0% of papers in the sampled bridge venues, from 4.2% to 7.7% in domain-science journals, and from 1.7% to 2.9% in general-science journals. The corresponding share in traditional AI/CS venues remained around 90%, with annual values rising from 87.0% in 2017 to 91.3% in 2025 ([Figure 2A](#fig-2)). AI research, in other words, is occupying a larger fraction of publications in the scientific communities beyond its traditional venues.

A contrasting trend emerges *within* traditional AI/CS venues. Among AI-related papers, the share also carrying a non-CS topic fell from 31.4% in 2017--2021 to 28.9% in 2022--2025. If engineering topics are excluded, to distinguish other scientific connections from technical fields closely related to AI, the share of AI-related papers carrying at least one non-CS, non-engineering topic declines from 25.6% to 21.9%. This stricter measure declined in 14 of the 17 traditional venues, with the largest change among general-ML conferences and little change in AI journals ([Figure 2B](#fig-2)). Thus, AI is gaining space in venues serving other fields while non-CS topics occupy a smaller share of AI-related work in traditional AI venues. This contrast suggests a possible **asymmetry in publication patterns**; whether it extends to the exchange of scientific ideas is a separate question.

<a id="fig-2"></a>

{% include figure.liquid path="assets/img/2027-04-30-multidisciplinary-ai/fig2.png" class="img-fluid" %}

<div class="caption" markdown="1">
**Figure 2. The changing disciplinary composition of publication venues.** **(A)** Annual share of papers labelled AI, CS but not AI, or neither in each venue community, 2017–2025. **(B)** Within traditional AI/CS venues, the share of cross-disciplinary AI papers among all AI-related papers, excluding engineering as a partner discipline; the subgroups are shown separately. Percentages refer only to the selected venues.
</div>

Publication destinations also differ across the scientific fields connected to AI ([Figure 3](#fig-3)). Among the publications we collected, AI papers with mathematics topics were concentrated in traditional AI/CS venues, while those associated with biology appeared mostly elsewhere; psychology-related AI papers were more evenly divided. Although these patterns partly depend on the venues we sampled, they raise different questions. When one publication community dominates, might the work be less visible to researchers in the other field? When several communities publish research at the same intersection, which audience should an author prioritize?

<a id="fig-3"></a>

{% include figure.liquid path="assets/img/2027-04-30-multidisciplinary-ai/fig3.png" class="img-fluid" %}

<div class="caption" markdown="1">
**Figure 3. Publication destinations of cross-disciplinary AI papers by partner discipline, 2017--2025.** Each bar shows the distribution across the four selected venue communities for papers carrying both an AI topic and the indicated non-CS discipline; labels at right give paper counts. Papers with several partner disciplines appear in several rows. Selection of science venues is deliberately uneven across disciplines, so these are within-panel distributions, not estimates for the literature as a whole.
</div>

**How do researchers with multidisciplinary publication histories differ from those whose work has been concentrated in one discipline?** We retrieved their broader publication histories from OpenAlex, including papers published outside our 42 venues. A researcher was classified as multidisciplinary when at least 20% of their classified previous publications belonged to a second discipline (based on each publication's top-ranked OpenAlex topic, not its venue); their profile was determined using only work published *before* the paper being examined. This definition is not restricted to researchers whose primary or secondary publication discipline is CS; however, our comparisons below focus exclusively on their AI-related publications.

Among all AI-related papers contributed by multidisciplinary researchers, 16.9% appeared outside traditional AI/CS venues, compared with 8.6% for researchers predominantly publishing in one discipline ([Figure 4](#fig-4)). This includes AI papers with no non-CS topic, for which a traditional AI venue may be a natural destination. When we focus on *cross-disciplinary AI papers*, the respective shares rise to 35.9% and 24.5%. In both comparisons, researchers with multidisciplinary publication histories have a greater share of their work appearing beyond traditional AI/CS venues. Given the typically shorter publication cycles of AI conferences, publication counts may underestimate their relative engagement with other scientific communities.

One possible explanation for this difference is that researchers with multidisciplinary publication histories are more likely to study topics that naturally fit venues outside traditional AI/CS. To examine whether the difference in publication destinations extends beyond differences in research topics, we fitted a multivariable logistic regression predicting where cross-disciplinary AI papers were published, using the researcher's disciplinary profile alongside publication year, AI research area, and associated non-CS disciplines as predictors. Even after adjusting for these differences in research topics and year, multidisciplinary researchers had higher odds of publishing outside traditional AI/CS venues (adjusted OR = 1.78, 95% CI: 1.70--1.87, p \< 0.001).

<a id="fig-4"></a>

{% include figure.liquid path="assets/img/2027-04-30-multidisciplinary-ai/fig4.png" class="img-fluid" %}

<div class="caption" markdown="1">
**Figure 4. Where different researchers' AI papers are published.** Each point is the percentage appearing outside traditional AI/CS venues for the indicated author group: **(top)** all AI-related papers and **(bottom)** cross-disciplinary AI papers only. A coauthored paper contributes separately for each eligible researcher, and researchers may contribute multiple papers. Bars are 95% confidence intervals based on resampling researchers; details of group definitions and counts appear in Appendix A.
</div>

A researcher's publication profile is not necessarily the discipline in which they trained. For 9,558 researchers whose PhD fields we could identify (17.7% of the eligible author population), the doctorate matched the *secondary rather than primary* publication discipline for 27.8% of multidisciplinary researchers, compared with 12.2% of predominantly single-discipline researchers. This limited subset illustrates why educational background and publication record should not be treated as interchangeable measures of disciplinary identity.

Publication records show where research ultimately appeared, but not the alternatives its authors considered. The same interdisciplinary study might plausibly fit an AI conference, a bridge venue, or a journal in another discipline, each offering different audiences, reviewing expectations, and forms of recognition. Choosing where to publish therefore also involves choosing which scientific community to address, and how researchers navigate that choice is an important part of the picture.

<a id="section-03"></a>

## 03. Why Do Researchers Choose These Venues?

To get a sense of what drives multidisciplinary AI researchers’ decisions about where to publish their work, we asked 34 AI researchers to share their perspectives through a 15-question survey. Respondents described their research area by selecting all that apply from three categories: *Core AI* (developing or analyzing AI methods, e.g., new architectures, training methods, learning theory), *AI for Science* (developing AI models to answer a question in another field, e.g., predicting dementia from speech, modeling protein structure), and *Science of AI* (studying AI models themselves using ideas or methods from another field, e.g., running psychology experiments on LLMs, comparing language models to the brain). We define ***multidisciplinary AI** researchers* as respondents who selected AI for Science, Science of AI, or both, whether or not they also selected Core AI. We define *Core AI researchers* as those who selected Core AI only.

Participants were recruited through social media, academic collaborations, and public mailing lists such as Corpora-list. Respondents span six countries and 12 institutions across academia and industry. Our questions covered how researchers define their research, where they publish, what they read, which scientific communities they identify with, and what factors drive their publication decisions. Given its small and geographically skewed sample, this exploratory survey does not aim to characterize the broader AI research community, but rather to offer a glimpse into the lived experiences of researchers navigating different publication cultures, what they value in each, and what they find missing. Survey methods, sample details, and additional results appear in [Appendix B](#appendix-b).

<a id="fig-5"></a>

{% include figure.liquid path="assets/img/2027-04-30-multidisciplinary-ai/fig5.png" class="img-fluid" %}

<div class="caption" markdown="1">
**Figure 5.** How multidisciplinary AI researchers handle the choice between AI venues and scientific journals. Left: share of each group who, in the past three years, debated whether to submit a paper to an AI or a non-AI venue. Right: share of multidisciplinary researchers who have ever split one project into an AI-venue paper and a non-AI-venue paper, and who have ever submitted a paper rejected from one venue type to the other.
</div>

**For multidisciplinary AI researchers, there is a choice to be made.** Core AI researchers rarely question where their work belongs, but most multidisciplinary AI researchers have debated whether a given paper should go to an AI conference or a scientific journal ([Figure 5](#fig-5)). Our survey does not tell us where these papers ultimately ended up, but it does suggest how researchers address this decision. Some deliberately avoid having to choose: 38% report splitting a project into two submissions, one for each community, allowing them to reach both audiences and reap the different benefits of the two publication ecosystems. Others report submitting a rejected paper to the other venue type, in both directions, which suggests that many of these papers may have suited both communities to begin with. The dilemma is real, and multidisciplinary AI researchers are actively looking for ways to reach both communities.

<a id="fig-6"></a>

{% include figure.liquid path="assets/img/2027-04-30-multidisciplinary-ai/fig6.png" class="img-fluid" %}

<div class="caption" markdown="1">
**Figure 6.** Share of multidisciplinary AI researchers who feel part of each community, and who feel their work is valued at AI conferences or in scientific journals.
</div>

**Where researchers belong vs. where their work is valued.** The AI community is clearly home for many of our respondents. 85% hold their highest degree in a CS-related field, 29 of 34 have published at an AI conference in the past three years, and 30 regularly read AI conference papers, far more than for any type of journal. So it is not surprising that most of our multidisciplinary respondents (79%) feel part of the AI community. Yet only 38% feel that their work is valued at AI conferences, less than half the share who feel they belong ([Figure 6](#fig-6)). We see no such gap for their scientific domain communities, where 63% feel they belong and 71% feel their work is valued in scientific journals. Within our sample, this suggests an unmet need within the AI community itself: researchers who identify with it and actively contribute to it are far less confident that its publication venues value their work.

<a id="fig-7"></a>

{% include figure.liquid path="assets/img/2027-04-30-multidisciplinary-ai/fig7.png" class="img-fluid" %}

<div class="caption" markdown="1">
**Figure 7. Reasons for choosing each venue type.** Respondents were asked separately about their main reasons for submitting to AI venues and to non-AI venues (general science or disciplinary journals), and could select several reasons for each. Bars show the share of multidisciplinary AI researchers who named each reason for each venue type. *Shared drivers* are reasons commonly named for both. *What sets them apart* are reasons named mainly for one, with the higher share in each row shown in bold. A partial selection of the survey’s reasons is shown.
</div>

**What drives the choice?** We asked respondents to indicate their reasons for submitting to AI venues and to scientific journals separately, allowing them to select multiple reasons for each ([Figure 7](#fig-7)). Multidisciplinary researchers choose both types of venues for many of the same reasons: to reach the right audience, for prestige within their community, and for what counts for their careers. More telling is what researchers value in one ecosystem but not the other. AI venues are perceived to offer a quicker review cycle: over half of our multidisciplinary respondents named *time to decision* as a reason to submit to an AI venue. Scientific journals, in turn, are perceived to offer a deeper review process: two-thirds named *depth and rigor of review* as a reason to submit to a journal, while none cited it as a reason to submit to an AI venue. Nearly half of our multidisciplinary respondents selected both motivations, suggesting that for many of these researchers the choice may entail a direct trade-off between a quicker cycle and a deeper review. AI venues also offer community: feeling part of the venue’s community and presenting in person were both cited far more often for AI venues than for scientific journals. A quicker review cycle and a strong sense of community draw these researchers to AI venues, while the prospect of an in-depth review draws them to scientific journals.

**What would make each venue a better home, and should it even be one?** Multiple questions in our survey mapped out what multidisciplinary researchers find missing in each venue type. Researchers want a deeper review process at AI conferences, with more domain expertise (46% disagreed that reviewers at AI venues understand the domain side of their work, and another 38% were neutral or did not know). In open-ended answers, they proposed having designated scientific tracks in the main AI conferences (*“not a workshop”*), domain-expert reviewers when needed, and *“keynote speakers from my community”*. The demand is clear: 92% said they would be likely to submit to an AI-conference track reviewed partly by experts in their domain. For scientific journals, beyond a quicker and more predictable review cycle, respondents asked for “more visibility and credit within the AI community” and for opportunities to present their work in person.

Not all respondents, however, agreed that both types of venues should be equally good homes for multidisciplinary AI research: *“I’m not sure that they should be a better home for my work. I think that there should be specialized venues for the intersection of AI and different disciplines (e.g., a venue for AI + Law, another for AI + bio, etc.)”*. Perhaps the question is not only how to make existing venues better homes for multidisciplinary AI research, but also which kinds of multidisciplinary contributions each should aim to accommodate in the first place.

Our descriptive survey suggests that multidisciplinary AI researchers try to contribute to several research communities, yet their work does not fit neatly within any single publication ecosystem. Many move between the two ecosystems, weighing a quicker review cycle and a strong community against a deeper, domain-informed review, a trade-off that could be alleviated by changes to the publication ecosystem. But beyond what this means for individual researchers, what does it mean for science itself? When the AI and domain sides of a project are published in different venues, reviewed by different experts, and read by different audiences, do the ideas find their way back across these boundaries, and what might this mean for the circulation of scientific ideas and the development of AI research?

<a id="section-04"></a>

## 04. Beyond the Individual Paper: What Might Be Lost Between Communities?

The implications of interdisciplinary publication choices extend beyond individual researchers. Our dataset reveals two contrasting trends: AI-related research occupies a growing share of publications in scientific venues outside traditional AI/CS, while the share of AI papers connected to non-CS disciplines has declined within traditional AI venues. These patterns raise a question about the AI community itself: **as AI becomes increasingly relevant to other sciences, is the AI community maintaining equally strong connections to the knowledge developed in those fields?**

Our survey offers another reason to consider this question. Among multidisciplinary respondents, 79% feel part of the AI community, yet only 38% feel their work is valued at AI conferences. Respondents also expressed concerns about reviewers' expertise in the scientific domains their research draws upon. Although our small survey cannot establish how widespread these perceptions are, they suggest a potential disconnect between researchers' participation in the AI community and the kinds of interdisciplinary contributions its publication venues recognize and evaluate.

Scientific exchange requires more than access to published papers. Different communities frame research questions differently, use different terminology, and apply different standards of evidence. As illustrated in [Section 01](#section-01), two closely related studies connecting LLMs and human brain activity attracted citations from substantially different publication communities, in patterns associated with their publication venues. The EMNLP study was cited predominantly by AI/CS publications, whereas the Nature Communications study attracted more citations from domain-specific scientific venues. Although these differences cannot be attributed to publication venue alone, they illustrate how research addressing similar scientific questions can circulate differently across communities. The concern is not only whether researchers encounter relevant findings, but whether those findings enter their scientific discussions and benefit from their expertise.

Previous research highlights the significance of disciplinary and community boundaries. Wahle et al. <d-cite key="wahle-etal-2023-cite"></d-cite> documented declining cross-disciplinary citation diversity in NLP, while Lucy et al. <d-cite key="lucy-etal-2023-words"></d-cite> found that discipline-specific language is generally associated with lower interdisciplinary citation impact. Leto et al. <d-cite key="leto-etal-2024-first"></d-cite> further distinguish between citing research from another field and meaningfully engaging with its ideas.

These observations raise the possibility of **asymmetric knowledge exchange**. AI methods and findings may increasingly enter psychology, medicine, and other sciences without the theories, methodological challenges, and new research questions emerging there necessarily finding their way back into AI. Conversely, research published primarily within AI venues may not meaningfully reach the scientific communities that could benefit from it.

**The stakes for the AI community extend beyond where interdisciplinary papers are published.** As AI research spreads across scientific disciplines, its continued development may depend on whether the knowledge generated in those disciplines can also find its way back into AI. The challenge is not simply to expand AI's reach across science, but to ensure that scientific exchange remains a two-way process.

<a id="section-05"></a>

## 05. Building a Better Bridge: Potential Strategies for Researchers and Publication Venues

The findings discussed so far suggest that interdisciplinary AI research faces challenges at two levels: researchers must decide where their work belongs, while scientific communities must ensure that relevant knowledge can move across their boundaries. We consider these challenges from two complementary perspectives: the researcher's publication dilemma and the role of publication venues in shaping scientific exchange.

### For researchers: Publication choices and cross-community engagement

Researchers can approach publication decisions from both the perspective of an individual paper and that of their longer-term involvement in different scientific communities. Beyond choosing a venue, they can also take steps to maintain connections between those communities.

First, researchers can **consider the needs of the particular paper**. At the paper level, relevant considerations include where its central contribution can be best evaluated, which audience will find it most significant, how long its findings are likely to remain relevant, and practical considerations such as acceptance prospects and publication timelines. These priorities will differ across projects. A rapidly evolving technical contribution may benefit from a conference's predictable (and generally shorter) timeline, whereas authors who value detailed reviewer feedback and the opportunity to improve their paper through substantive revisions may prefer a journal, even at the cost of a longer publication process.

AI journals deserve particular consideration in this context. Our survey suggests that researchers value the deeper review they associate with scientific journals, yet many also value the community interaction offered by AI conferences. These benefits need not be mutually exclusive. Journals such as TACL, and the [<u>joint NeurIPS–ICML–ICLR Journal-to-Conference track</u>](https://icml.cc/public/JournalToConference) for selected JMLR and TMLR papers, already offer opportunities to present journal-published research at major conferences.

Second, from a longer-term perspective, multidisciplinary researchers may benefit from **maintaining a presence on both sides of the disciplinary bridge**. A publication record concentrated entirely in one community may provide recognition within that field, but maintaining collaborations, visibility, and engagement across communities can help researchers both contribute to and learn from different scientific traditions. Interdisciplinary collaborations are especially valuable in this respect: they bring researchers with different expertise and scientific standards into the same project, creating opportunities to challenge one another's assumptions and to communicate the resulting findings through their respective academic networks. This does not require alternating mechanically between AI and non-AI venues, but rather recognizing that a long-term research identity need not be confined to one publication ecosystem.

Third, **the publication venue should not determine the limits of a paper's scientific reach.** Even when a paper is appropriately published in one community, researchers can actively communicate its contributions to others through invited talks, non-archival workshops, blog posts, interdisciplinary collaborations, or distinct follow-up studies addressing questions of particular interest to another field. Reaching another audience may require more than sharing the same paper: it may involve communicating its findings in ways that connect to that community's questions, terminology, and existing knowledge.

Finally, researchers can also **explore intermediate opportunities** for publication and scientific exchange, including bridge venues and specialized interdisciplinary conferences as primary publication destinations, as well as focused symposia and non-archival workshops for presenting published work. Beyond offering alternative publication routes, these settings can help researchers exchange ideas, establish collaborations, and develop connections between scientific communities.

### For publication venues

Our findings also raise questions about how publication communities themselves can better support interdisciplinary research. In our survey, many multidisciplinary researchers identified with the AI community but felt that their work was not sufficiently valued at its conferences. Moreover, 92% expressed interest in submitting to an AI-conference track involving reviewers from their scientific domain.

**AI conferences have an opportunity not only to accommodate interdisciplinary papers, but also to bring the relevant scientific expertise into their communities.** This could include involving psychologists, neuroscientists, medical researchers, economists, and other domain experts who actively study or work with AI as reviewers, area chairs, invited speakers, and conference participants. Such expertise is particularly important in the review process: domain specialists can assess the soundness of the methods, the validity of the interpretations, and the significance of a contribution within their field, aspects that may be difficult to evaluate fully without the relevant disciplinary background. Initiatives such as EMNLP 2025's *Interdisciplinary Recontextualization of NLP* special-theme track <d-cite key="emnlp2025theme"></d-cite> and AAAI 2026's emphasis on building collaborative bridges within and beyond AI <d-cite key="aaai2026theme"></d-cite> offer useful precedents. Importantly, interdisciplinary participation should not be confined to workshops or isolated peripheral tracks; bringing researchers from different backgrounds into the relevant main-conference tracks can create opportunities for shared scientific discussions and exchange.

**Another opportunity lies in separating conference participation from the venue of archival publication.** Existing journal-to-conference arrangements demonstrate that journal publication and conference presentation can complement each other. NeurIPS 2026, for example, expanded its journal track to include selected papers from the *Annals of Statistics*, alongside JMLR and TMLR <d-cite key="neurips2026journaltrack"></d-cite>. This principle could extend further, with selected relevant work published in journals such as *Nature Machine Intelligence*, *Nature Human Behaviour*, or other scientific journals presented and discussed at AI conferences. Such opportunities could bring domain researchers into AI conferences without requiring them to publish their work a second time.

At first glance, an intuitive response to the possible asymmetry discussed in [Section 02](#section-02) and [Section 04](#section-04) would be to encourage more interdisciplinary AI papers to remain within traditional AI venues. But publishing outside AI is not the problem, and bringing every paper back is not the solution. Scientific journals may be the most appropriate home for many interdisciplinary contributions. What matters is that publication in another field does not unnecessarily separate those contributions from the AI community.

Scientific journals can play a complementary role. As AI-related research occupies an increasing share of their publications, they can actively help relevant findings reach AI researchers, rather than relying on their availability in online libraries. Possible mechanisms include AI-oriented research summaries, collaboration with AI societies and conference organizers, targeted dissemination through AI research channels, and nominating relevant papers for cross-community presentation opportunities. These efforts could help scientific findings reach audiences beyond a journal's established readership.

The broader opportunity is to allow researchers to choose where their work is best published without unnecessarily limiting where its ideas can travel, and to make scientific communities more receptive to knowledge developed beyond their traditional boundaries.

<a id="section-06"></a>

## 06. Closing: Beyond a Single Scientific Home

Interdisciplinary AI research challenges the boundaries of scientific publishing. Our analysis shows that AI is increasingly represented in venues beyond traditional AI/CS, while connections to other disciplines occupy a declining share of research within traditional AI venues. Our survey further suggests that researchers navigating these communities face competing priorities when choosing where to publish. These decisions can be approached from the perspective of the scientific fit of each paper, their long-term engagement with different communities, and how to communicate their findings across disciplinary boundaries.

A paper may have one formal publication home, but its scientific contribution need not belong to only one community. Researchers can choose venues that best serve their work while maintaining connections across disciplines, and publication venues can help ensure that valuable ideas reach beyond their traditional audiences. As AI becomes increasingly intertwined with other sciences, its development will depend not only on how much it contributes to those fields, but also on how effectively it learns from them. Scientific progress across disciplines depends on keeping ideas, expertise, and researchers moving between communities.

## Appendix

<a id="appendix-a"></a>

### Appendix A. Dataset and Analysis

#### A.1. Dataset collection

We collected 311,712 research papers published during 2017–2025 across 42 selected venues: 17 traditional AI/CS conferences and journals, 15 interdisciplinary bridge venues, five domain-science journals, and five general-science journals. Publication records were gathered from official proceedings, journal databases, and scholarly metadata sources, including ACL Anthology, DBLP, Crossref, and OpenAlex. We included archival research publications, excluded non-research content, and deduplicated publication records.

The dataset comprises 129,864 papers (41.7%) from traditional AI/CS venues, 46,292 (14.9%) from bridge venues, 7,489 (2.4%) from domain-science journals, and 128,067 (41.1%) from general-science journals.

OpenAlex research-topic labels were available for 304,662 papers (97.7%), with coverage of 96.1% in traditional AI/CS venues, 95.7% in bridge venues, and over 99.9% in both science-journal communities. Among labelled papers, 132,520 (43.5%) were classified as AI-related, of which 49,789 (37.6%) were cross-disciplinary AI papers.

We identified 212,367 researchers with at least one AI-related paper in the dataset, with broader OpenAlex publication histories available for 189,892 (89.4%). Researcher-level analyses focused on 54,427 researchers with at least four publications in the selected venues, of whom 54,003 (99.2%) had classifiable disciplinary profiles. Doctoral disciplines were identifiable for 9,558 (17.7%) of these researchers using public ORCID and Wikidata records.

Venues were selected to represent different scientific publishing communities, rather than provide an exhaustive or proportionally representative sample of all disciplines. Our AI-centered perspective motivated broader coverage of traditional AI venues, while the coverage of domain-specific publication venues is more selective. Accordingly, reported percentages describe the selected venues, and comparisons of publication destinations should be interpreted within this scope.

<a id="appendix-a2"></a>

#### A.2. Venue Coverage and Definitions

We collected research publications from 42 selected venues, grouped into four publication communities:

- **Traditional AI/CS (17):** NeurIPS, ICML, ICLR, AAAI, IJCAI, ACL, EMNLP, NAACL, CVPR, ICCV, ECCV, KDD, SIGIR, WWW, JMLR, JAIR, and TACL.

- **Bridge (15):** CHI, CSCW, UIST, ICRA, RSS, Nature Machine Intelligence, Nature Computational Science, ACM EC, CogSci, ICWSM, FAccT, AIES, Bioinformatics, PLOS Computational Biology, and Artificial Intelligence in Medicine.

- **Domain science (5):** Nature Human Behaviour, Nature Methods, Nature Neuroscience, Nature Medicine, and Nature Physics.

- **General science (5):** Nature, Science, PNAS, Science Advances, and Nature Communications.

*Bridge venues* connect computing with particular scientific fields or applications. We also group HCI and robotics venues here, reflecting their position between computing and research on human or physical systems.

**Operational definitions**

- **AI-related paper:** A paper with at least one OpenAlex topic classified under Artificial Intelligence or Computer Vision and Pattern Recognition, considering its top three topics.

- **Cross-disciplinary AI paper:** An AI-related paper that also carries at least one topic from a non-CS discipline.

- **Partner discipline:** A non-CS discipline associated with an AI-related paper. One paper may have multiple partner disciplines.

- **Multidisciplinary researcher:** A researcher whose second-most-frequent publication discipline accounts for at least 20% of their classified publications, with a minimum of four classified works and sufficient label coverage.

- **Predominantly single-discipline researcher:** A researcher with an adequately observed publication history who does not meet the multidisciplinary threshold.

- **Primary and secondary publication disciplines:** The two most frequent disciplines in a researcher's publication history, determined using each publication's top-ranked topic.

The 15 analytical disciplines are Computer Science; Mathematics & Statistics; Decision Science & Operations Research; Engineering & Technology; Economics & Finance; Business & Management; Psychology & Behavioral Sciences; Neuroscience; Biological & Life Sciences; Medicine & Health Sciences; Physical & Chemical Sciences; Earth & Environmental Sciences; Social Sciences; Linguistics; and Humanities.

The dataset covers publications from 2017–2025. Venue selection was designed to compare scientific publishing communities, rather than represent all disciplines proportionally.

#### A.3. Identifying AI and cross-disciplinary research

We used OpenAlex's automatically assigned research topics, available for 97.7% of the collected papers. Each paper has up to three ranked topics, which we mapped into 15 scientific disciplines.

A paper was classified as *AI-related* if any of its topics belonged to Artificial Intelligence or Computer Vision. A *cross-disciplinary AI paper* additionally required a topic associated with a discipline outside computer science. Papers could be associated with multiple disciplines.

For the within-AI analysis in [Figure 2B](#fig-2), we also examined a narrower definition excluding Engineering & Technology, whose topics frequently overlap with core AI methods.

These classifications reflect bibliometric topic assignments rather than manual evaluations of paper content. OpenAlex may also use publication-venue information when assigning topics.

#### A.4. Researchers and disciplinary backgrounds

Researchers were linked using scholarly identifiers, and their broader publication histories were retrieved from OpenAlex, including publications outside our selected venues. Each publication was associated with its primary discipline.

We classified researchers as *multidisciplinary* when at least 20% of their publications belonged to a second discipline, requiring at least four classified publications and sufficient label coverage. For comparisons involving publication destinations, disciplinary profiles were determined exclusively from work published before the paper being examined. Author-level analyses were restricted to researchers with at least four publications in our selected venues.

[Figure 4](#fig-4) compares publication contributions: a coauthored paper is counted separately for each eligible researcher. Confidence intervals were estimated using researcher-level bootstrap resampling.

To examine whether the observed difference between researcher groups could be explained by differences in their research subjects, we fitted a multivariable logistic regression predicting publication outside traditional AI/CS venues. Predictors included researcher profile, publication year, primary AI research area (five categories), and associated non-CS disciplines. We report adjusted odds ratios with researcher-clustered 95% confidence intervals and two-sided Wald tests.

We also identified doctoral disciplines from public ORCID and Wikidata records for 9,558 researchers (17.7% of eligible authors). These results describe the subset with available educational information.

#### A.5. Additional observations and limitations

Among 44,351 researchers with at least three AI-related papers in traditional AI/CS venues, 7,852 (17.7%) also published AI-related work in another community included in our dataset.

The analyses describe observed publications rather than submission decisions, readership, citations, or actual knowledge transfer between scientific communities. These distinctions guide the interpretation of the findings discussed in the main text.

#### A.6. Citation analysis of the illustrative example

We retrieved citing papers for AlKhamissi et al. (2025) and Tikochinski et al. (2025) from OpenAlex, Semantic Scholar, OpenCitations, and Europe PMC on November 26, 2026. Records were deduplicated, retaining the published version when available. Self-citations were identified through shared authorship.

Publication venues were classified according to their scope and scientific community, following the definitions in [Appendix A.2](#appendix-a2) and distinguishing between AI/CS conferences and journals. Venues outside our original dataset were classified using the same criteria. The differences reported in [Section 01](#section-01) remained directionally consistent when including self-citations.

<a id="appendix-b"></a>

### Appendix B. Survey and Analysis

#### B.1. Survey instrument

The survey was a Google Form with 15 numbered questions and took about five minutes to complete. A consent page opened the form, stating that participation was voluntary, that respondents could stop at any time, and that results would be reported in aggregate and seen only by the research team. The questions covered five topics: respondents’ background, their publishing experience, their reasons for choosing each venue type, how they see the AI and domain communities, and what would change their choice. The full questionnaire, including the definitions shown to respondents, is not linked here to preserve anonymity during review.

#### B.2. Recruitment and sample

The analysis uses 34 responses, all with consent, collected between November 15 and November 18, 2026. Participants were recruited through social media, academic collaborations and public mailing lists such as Corpora-List. Although respondents came from six countries, their geographical distribution was uneven, with a substantial concentration in one country.

#### B.3. Group definitions

We split respondents into two groups by their answer to the area-of-research question:

- **Multidisciplinary AI researchers (n = 24):** respondents who selected AI for Science, Science of AI, or both, whether or not they also selected Core AI.
- **Core AI researchers (n = 10):** respondents who selected Core AI only.

<a id="table-b1"></a>

**Table B1.** Combinations of research areas selected.

| **Areas selected**                       | **Respondents** | **Group**         |
|------------------------------------------|-----------------|-------------------|
| Core AI only                             | 10              | Core AI           |
| Core AI + AI for Science + Science of AI | 7               | Multidisciplinary |
| AI for Science only                      | 7               | Multidisciplinary |
| Core AI + Science of AI                  | 5               | Multidisciplinary |
| AI for Science + Science of AI           | 4               | Multidisciplinary |
| Core AI + AI for Science                 | 1               | Multidisciplinary |

#### B.4. Respondent population

[Table B2](#table-b2) summarizes the 34 respondents by group. Half are PhD students, and most hold their highest degree in computer science or AI (29, 85%), including 19 of the 24 multidisciplinary respondents. The groups differ mainly in where they publish: all 10 Core AI respondents published at an AI conference in the last three years, but only multidisciplinary respondents published in AI journals or general science journals.

<a id="table-b2"></a>

**Table B2.** Respondent characteristics by group. Cells show counts with column percentages.

| **Characteristic**                              | **Multidisciplinary (n = 24)** | **Core AI (n = 10)** | **Total (N = 34)** |
|-------------------------------------------------|--------------------------------|----------------------|--------------------|
| **Position**                                    |                                |                      |                    |
| MSc student                                     | 1 (4%)                         | 1 (10%)              | 2 (6%)             |
| PhD student                                     | 14 (58%)                       | 3 (30%)              | 17 (50%)           |
| Postdoc                                         | 2 (8%)                         | 2 (20%)              | 4 (12%)            |
| Faculty, pre-tenure                             | 2 (8%)                         | 1 (10%)              | 3 (9%)             |
| Faculty, tenured                                | 3 (13%)                        | 0                    | 3 (9%)             |
| Researcher in industry                          | 2 (8%)                         | 3 (30%)              | 5 (15%)            |
| **Field of highest degree**                     |                                |                      |                    |
| Computer science / AI                           | 19 (79%)                       | 10 (100%)            | 29 (85%)           |
| Physics                                         | 2 (8%)                         | 0                    | 2 (6%)             |
| Mathematics / statistics                        | 1 (4%)                         | 0                    | 1 (3%)             |
| Social sciences                                 | 1 (4%)                         | 0                    | 1 (3%)             |
| Data science and medical sciences               | 1 (4%)                         | 0                    | 1 (3%)             |
| **Age**                                         |                                |                      |                    |
| 20–30                                           | 6 (25%)                        | 1 (10%)              | 7 (21%)            |
| 30–40                                           | 14 (58%)                       | 7 (70%)              | 21 (62%)           |
| 40–50                                           | 2 (8%)                         | 2 (20%)              | 4 (12%)            |
| Not given                                       | 2 (8%)                         | 0                    | 2 (6%)             |
| **Gender**                                      |                                |                      |                    |
| Female                                          | 9 (38%)                        | 2 (20%)              | 11 (32%)           |
| Male                                            | 13 (54%)                       | 8 (80%)              | 21 (62%)           |
| Not given                                       | 2 (8%)                         | 0                    | 2 (6%)             |
| **Published ≥1 paper in the last 3 years (Q5)** |                                |                      |                    |
| AI conference                                   | 19 (79%)                       | 10 (100%)            | 29 (85%)           |
| AI journal                                      | 11 (46%)                       | 0                    | 11 (32%)           |
| General science journal                         | 11 (46%)                       | 0                    | 11 (32%)           |
| Scientific disciplinary journal                 | 11 (46%)                       | 1 (10%)              | 12 (35%)           |

#### B.5. Additional results

Beyond the results in [Section 03](#section-03), Core AI respondents feel valued at AI conferences far more often than multidisciplinary respondents (7 of 10 vs. 9 of 24), and the two groups read and publish in different venues.

#### B.5.1. How each group sees the two communities

<a id="fig-b1"></a>

{% include figure.liquid path="assets/img/2027-04-30-multidisciplinary-ai/figB1.png" class="img-fluid" %}

<div class="caption" markdown="1">
**Figure B1.** Agreement with the six statements of Q11, by group.
</div>

Both groups feel part of the AI community, but only Core AI respondents mostly feel their work is valued there. The gap between belonging and being valued that [Section 03](#section-03) reports is specific to multidisciplinary respondents. The two journal statements mirror this: multidisciplinary respondents mostly feel valued in scientific journals, Core AI respondents mostly do not.

On reviewers, the groups differ in kind. Multidisciplinary respondents most often disagree that AI-venue reviewers understand the domain side of their work. On whether journal reviewers understand the AI side, most chose Neutral, which suggests uncertainty about journal reviewing rather than satisfaction with it.

#### B.5.2. Reading habits

Multidisciplinary respondents read across all four venue types, while Core AI respondents rarely read outside AI ([Figure B2](#fig-b2)). This matches their publishing ([Table B2](#table-b2)): no Core AI respondent published in an AI journal or a general science journal in the last three years.

<a id="fig-b2"></a>

{% include figure.liquid path="assets/img/2027-04-30-multidisciplinary-ai/figB2.png" class="img-fluid" %}

<div class="caption" markdown="1">
**Figure B2.** How often respondents read each venue type (Q12), by group.
</div>

#### B.5.3. Debating, splitting and resubmitting

[Table B3](#table-b3) compares the two groups on debating where to submit, splitting a project and resubmitting a rejected paper.

<a id="table-b3"></a>

**Table B3.** Experiences with venue choice (Q6–Q8).

| **Experience**                                                      | **Multidisciplinary (n = 24)** | **Core AI (n = 10)** |
|---------------------------------------------------------------------|--------------------------------|----------------------|
| Debated where to submit a paper in the last 3 years (Q6)            | 18 (75%)                       | 1 (10%)              |
| Ever split a project into an AI-venue and a non-AI-venue paper (Q7) | 9 (38%)                        | 0                    |
| Ever resubmitted a rejected paper to the other venue type (Q8)      | 5 (21%)                        | 1 (10%)              |
| From an AI venue to a non-AI venue                                  | 3                              | 1                    |
| From a non-AI venue to an AI venue                                  | 4                              | 0                    |

Two multidisciplinary respondents resubmitted in both directions. Of the 9 respondents who split a project, 7 added details (Q7b). Four gave a count, between once and two to three times. Three split by type of contribution, for example the AI method versus the scientific result. One splits only when a co-author asks.
