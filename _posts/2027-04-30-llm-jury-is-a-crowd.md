---
layout: distill
title: "Your LLM Jury Is a Crowd: What Crowdsourcing Already Knows (and Doesn't) About Aggregating Many LLMs"
description: >-
  Multiple LLM judges form a crowd of imperfect workers, and the reliability of the crowd depends on worker ability, task difficulty, and error dependence. 
  We explore how crowdsourcing research can inform LLM aggregation and how LLM workers introduce new challenges for crowdsourcing research.
  The resulting design problem involves not only how to aggregate judgments but also how to construct the crowd itself. 
date: 2027-04-30
future: true
htmlwidgets: true
authors:
  - name: Anonymous
bibliography: 2027-04-30-llm-jury-is-a-crowd.bib
toc:
  - name: Nine judges, two votes
  - name: The LLM jury is a crowd
  - name: Mapping LLM Aggregation to Crowdsourcing Models
  - name: Adapting Crowdsourcing Mechanisms to LLM Workers
  - name: Future Research Directions
---


## Nine judges, two votes

Suppose you want to evaluate a large language model (LLM) without paying for a large number of human annotations. You assemble a jury of nine LLM judges from several model families and take their majority vote. Each judge is imperfect, but the jury should compensate for individual weaknesses. The relevant question seems to be how many judges you can afford.

The first question should be how much additional information each judge contributes. In *Nine Judges, Two Effective Votes*<d-cite key="kohli2026nine"></d-cite>, Kohli examines nine models from seven families. On the MNLI dataset, the estimated effective sample size of the nine judges is only 2.18. The jury does not meaningfully improve on its best individual member. Different LLMs do not necessarily provide independent judgments.

Crowdsourcing research offers useful insights into this problem. The judges are imperfect workers; their outputs are noisy annotations; the combination rule is an aggregation mechanism. The reliability of the crowd depends on worker ability, item difficulty, diversity, and dependence. The reliability of a jury depends on more than the number of judgments it provides. 

The interactive example below isolates this point. Let the jury consist of $k$ judges, each with accuracy $p$. Let $X_i \in \{0,1\}$ indicate whether judge $i$ is correct on a randomly chosen item, and assume a common pairwise correlation $\operatorname{Corr}(X_i,X_j)=\rho$ for all $i\neq j$. Let $\bar X=\frac{1}{k}\sum_{i=1}^{k}X_i$ denote the average correctness indicator. Its variance is 

$$
\operatorname{Var}(\bar X)=\frac{p(1-p)}{k}\bigl[1+(k-1)\rho\bigr].
$$

Matching this variance to that of independent observations gives

$$
n_{\mathrm{eff}}=\frac{k}{1+(k-1)\rho}.
$$

For nine judges with $\rho=0.4$, this is approximately 2.14. For a fixed positive correlation $\rho$, the effective sample size approaches $1/\rho$ as the jury grows. Under this model, adding more judges yields diminishing returns in effective sample size when their errors are positively correlated. 

<iframe title="Illustration of correlated judges and effective jury size" src="{{ 'assets/html/2027-04-30-llm-jury-is-a-crowd/neff.html' | relative_url }}" frameborder="0" scrolling="no" height="620px" width="100%"></iframe>

*Figure 1. A toy binary-voting model. With probability $\rho$, all judges share the same Bernoulli correctness outcome; otherwise their correctness outcomes are sampled independently. Effective sample size quantifies the variance reduction achieved by combining correlated judgments, but does not capture all the information that an aggregation method could exploit.* 

This distinction matters throughout this post. A jury may provide useful information that majority voting fails to utilize. It may also suffer from shared blind spots that cannot be overcome simply by reweighting the votes. Crowdsourcing research provides a rich set of methods for both problems, with explicit assumptions about worker behavior and reliability. 

## The LLM jury is a crowd

The shift from a single LLM judge to a jury changes the nature of the statistical problem. A single judge must be evaluated and calibrated. A jury also requires a model of how its members differ, where they agree for the wrong reasons, and which judgments should influence the final result. Early LLM-as-a-judge research <d-cite key="zheng2023judging"></d-cite> and subsequent work on LLM-as-a-jury <d-cite key="verga2024juries"></d-cite> established this evaluation setting. Recent studies have increasingly focused on how judgments from multiple LLMs should be aggregated. 

LLM aggregation is closely related to ensemble learning. Crowdsourcing research offers a complementary perspective, with particular emphasis on jointly estimating worker reliability and latent truth, assigning tasks to workers, and allocating limited budgets. 

Viewing LLM judges as workers in a crowd connects LLM evaluation to decades of crowdsourcing research. A recent position paper discusses this perspective more broadly in the context of human and LLM workers <d-cite key="li2026position"></d-cite>. In scenarios where LLMs can be regarded as workers, LLM research can benefit from existing crowdsourcing models and mechanisms. At the same time, the distinctive properties of LLM workers, such as correlated errors and context-dependent capabilities, raise new modeling challenges for crowdsourcing research.

This post investigates recent judge-aggregation research. It compares model formulations, examines how relevant prior work is considered and how experimental baselines are selected, and discusses how recent empirical findings inform the adaptation of crowdsourcing mechanisms to LLMs. Some of these connections are explicitly acknowledged in recent LLM studies, while others deserve closer examination. The aim is to identify which crowdsourcing mechanisms can be transferred to LLM workers, which require adaptation, and what new research opportunities emerge from the distinctive properties of LLM workers. 

### A short crowdsourcing primer

| Crowdsourcing term | Corresponding concept in LLM evaluation |
|---|---|
| Worker or annotator | LLM judge or annotator |
| Redundancy | Number of judgments collected per item |
| Gold-standard items | Human-labeled examples for calibration or quality checks |
| Truth inference or label aggregation | Combining judgments when the target is not directly observed |
| Worker quality model | Judge reliability, bias, or discrimination |
| Task assignment and budget allocation | Assigning evaluation items to judges |

**Infer answers and worker quality together.** In many crowdsourcing settings, neither the correct labels nor the workers' reliability is known. Dawid-Skene <d-cite key="dawid1979"></d-cite> estimates a confusion matrix for each worker while inferring latent labels. GLAD <d-cite key="whitehill2009glad"></d-cite> introduces worker ability and item difficulty. Learning from crowds <d-cite key="raykar2010"></d-cite> can also couple noisy-label modeling to a predictive model of the input. These models make different assumptions about how imperfect workers produce observations, rather than simply offering interchangeable ways of aggregating votes. 

**Respect the type of judgment.** Categorical labels, numerical scores, ordinal ratings, and pairwise preferences can be modeled in different ways. CATD <d-cite key="li2014catd"></d-cite> accounts for uncertainty in worker reliability estimation when aggregating numerical or categorical observations. CrowdBT <d-cite key="chen2013crowdbt"></d-cite> extends Bradley-Terry preference modeling with worker reliability. 

**Model dependence when independence is implausible.** Classical crowd models often assume responses are conditionally independent given latent truth and the modeled worker or item variables. Later work studies worker communities and correlations explicitly <d-cite key="venanzi2014community"></d-cite><d-cite key="li2019correlation"></d-cite>. The distinction between marginal and conditional dependence is important: two workers may fail together because an item is difficult, because they share a systematic bias, or both. 

## Mapping LLM Aggregation to Crowdsourcing Models

Recent studies on LLM aggregation reveal several connections to earlier crowdsourcing research. The following table summarizes these connections, highlighting the research problems addressed, relevant crowdsourcing methods, and contributions in the LLM setting. 

| LLM aggregation work | Research problem | Related crowdsourcing research | Contribution in the LLM setting |
|---|---|---|---|
| AGORA <d-cite key="ahn2026agora"></d-cite> | How can ratings from judges with different levels of reliability be aggregated when observations are limited? | Reliability-aware numerical aggregation; CATD <d-cite key="li2014catd"></d-cite> | IRT-based ordinal aggregation with regularized reliability estimation on small evaluation sets |
| BT-sigma <d-cite key="qian2026jury"></d-cite> | How can pairwise comparison probabilities from judges of varying reliability be aggregated? | CrowdBT <d-cite key="chen2013crowdbt"></d-cite>; heterogeneous Thurstone/BTL <d-cite key="jin2020htm"></d-cite> | Reliability estimation and calibration using LLM-generated comparison probabilities |
| Judge-aware BTL <d-cite key="xu2026judgeaware"></d-cite> | How can model rankings account for differences in judge discrimination? | Heterogeneous Thurstone/BTL <d-cite key="jin2020htm"></d-cite> | Identifiability and asymptotic inference for model scores and rankings without reference labels |
| SkillAggregation <d-cite key="sun2025skillaggregation"></d-cite> | How can judgments be aggregated without reference labels? | CrowdLayer <d-cite key="rodrigues2018deep"></d-cite> | Reference-free aggregation using learned LLM skills, including a context-dependent variant |
| CARE <d-cite key="zhao2026care"></d-cite> | How can latent item quality be estimated in the presence of shared confounding factors? | Latent-variable aggregation; worker dependence; weak supervision | Modeling shared confounders among LLM judges, with identifiability and recovery analysis |
| Ising aggregation <d-cite key="balasubramanian2026ising"></d-cite> | How can correlated errors among judges be accounted for in aggregation? | Worker communities <d-cite key="venanzi2014community"></d-cite>; worker correlation models <d-cite key="li2019correlation"></d-cite> | Dependence-aware aggregation using Ising models and analysis of the limitations of independence-based methods |
| Beyond Majority Voting <d-cite key="ai2026beyond"></d-cite> | How can first- and second-order information improve aggregation? | Optimal reliability-weighted voting <d-cite key="nitzan1982"></d-cite><d-cite key="li2013errorbounds"></d-cite><d-cite key="li2014iwmv"></d-cite>; surprisingly popular voting <d-cite key="prelec2017"></d-cite> | Optimal Weight (OW) and Inverse Surprising Popularity (ISP) for multi-LLM aggregation |
| Jury-on-Demand <d-cite key="li2025jury"></d-cite> | How can reliable judges be selected for individual instances? | Task assignment; instance-dependent worker expertise <d-cite key="yan2010expertise"></d-cite><d-cite key="li2019instance"></d-cite> | Instance-dependent reliability prediction, dynamic jury selection, and reliability-weighted aggregation |
| Calibrate, Don't Curate <d-cite key="li2026calibrate"></d-cite> | Should less reliable judges be excluded or calibrated? | Worker selection; worker reliability estimation | Comparing calibrated full juries with accuracy-based judge selection using limited calibration data |
| Aggregating Crowd of LLMs <d-cite key="liu2026crowdllms"></d-cite> | How can multiple small LLMs support cost-effective data annotation? | Crowdsourced label aggregation | Application of label aggregation methods to small LLMs and hybrid human-LLM crowds |

### Case study 1: two meanings of judge reliability

Consider workers comparing items $i$ and $j$ with latent scores $s_i$ and $s_j$. Write $\sigma(t)=1/(1+e^{-t})$ and $\Delta=s_i-s_j$. CrowdBT <d-cite key="chen2013crowdbt"></d-cite> introduces a worker-specific reliability parameter $\eta_k$ that controls the mixture of two preference probabilities:

$$
P_k(i\succ j)=\eta_k\sigma(\Delta)+(1-\eta_k)\sigma(-\Delta).
$$

The parameter $\eta_k$ represents the probability that worker $k$'s reported preference matches the true pairwise preference. The first term corresponds to correctly reporting the true preference, while the second corresponds to reversing it. When $\eta_k=0.5$, the worker makes a random choice regardless of the latent scores. When $\eta_k<0.5$, the worker is more likely to report the opposite of the true preference. 

BT-sigma instead introduces a judge-specific scale:

$$
P_k(i\succ j)=\sigma\!\left(\frac{s_i-s_j}{\sigma_k}\right),\qquad \sigma_k>0.
$$

Qian and colleagues fit this model to soft comparison probabilities without human reference labels and examine the relationship between its learned scales and cycle consistency <d-cite key="qian2026jury"></d-cite>. 

Although both models account for worker reliability, they make different assumptions. CrowdBT models the probability of reporting the true preference, whereas BT-sigma models a worker's ability to discriminate between items. Which assumption better characterizes LLM judges is an empirical question. 

A more closely related model can be found in the heterogeneous Thurstone framework proposed by Jin and colleagues <d-cite key="jin2020htm"></d-cite>, which includes a heterogeneous BTL model:

$$
P_k(i\succ j)=\sigma\bigl(\gamma_k(s_i-s_j)\bigr).
$$

Here, $\gamma_k$ represents worker precision. For positive $\gamma_k$, setting $\gamma_k=1/\sigma_k$ yields exactly the same pairwise response probability as BT-sigma.

Thus, the idea of modeling worker reliability through a worker-specific scale is already present in earlier research on aggregating judgments from heterogeneous annotators. BT-sigma illustrates how a similar modeling approach can be adapted to LLM-generated comparison probabilities. 

### Case study 2: reliability-aware rating aggregation

Reliability-aware numerical aggregation is a well-established problem in crowdsourcing and truth discovery. For example, Confidence-Aware Truth Discovery (CATD) accounts for uncertainty in worker reliability estimation when the number of observations is limited <d-cite key="li2014catd"></d-cite>.

AGORA addresses rating aggregation in the context of LLM judges using a graded-response model from item response theory (IRT). Let $Y_{ij}\in\{0,\ldots,K-1\}$ denote judge $j$'s rating of item $i$ on a $K$-level ordinal scale:

$$
P(Y_{ij}\geq c\mid\theta_i)=\sigma(\alpha_j\theta_i-\beta_{j,c}),
\qquad c=1,\ldots,K-1.
$$

Here, $\theta_i$ represents latent item quality, $\alpha_j$ represents judge discrimination, and the ordered thresholds $\beta_{j,c}$ characterize how each judge uses the rating scale. AGORA regularizes discrimination parameters to improve estimation when the number of evaluated items is small <d-cite key="ahn2026agora"></d-cite>.

Although CATD and AGORA adopt different modeling approaches, both address the challenge of reliability estimation with limited observations. This makes CATD a relevant baseline for evaluating AGORA, particularly when the number of evaluated items is small. 


### Implications for both research communities

The crowdsourcing literature offers a much broader range of models and mechanisms than standard baselines such as Dawid-Skene and GLAD. Experimental baselines should be selected according to the research problem, the type of judgments being aggregated, and the assumptions about worker behavior. Comparisons with relevant crowdsourcing methods can help clarify whether performance improvements come from adaptations to the distinctive properties of LLM workers or from modeling choices that have already been explored in earlier research. 

The relationship also works in the other direction. LLM aggregation studies provide new settings in which to revisit existing crowdsourcing problems, including the aggregation of model-generated comparison probabilities, reliability estimation from small evaluation sets, and dependence modeling among workers with shared training histories. These settings provide opportunities to examine and extend existing crowdsourcing models.

## Adapting Crowdsourcing Mechanisms to LLM Workers

### 1. Error correlation: aggregation and jury design

Correlated errors among LLM workers motivate two complementary research directions: diversity-aware redundancy and correlation-aware aggregation <d-cite key="li2026position"></d-cite>. The former concerns how to construct a jury that provides complementary information, while the latter concerns how to aggregate its judgments. Diversity across model families, training regimes, prompting strategies, and decoding policies may help construct more diverse juries. 

Recent studies highlight the challenges and opportunities of correlation-aware aggregation. *Nine Judges, Two Effective Votes* reports that Dawid-Skene and accuracy-weighted voting recover only a small fraction of the performance gap between observed and simulated independent voting <d-cite key="kohli2026nine"></d-cite>. Ising aggregation and CARE explore how aggregation can benefit from explicitly modeling dependencies among judges and shared confounding factors, respectively <d-cite key="balasubramanian2026ising"></d-cite><d-cite key="zhao2026care"></d-cite>. 

These findings highlight two fundamental questions: how much useful information can a jury provide, and how effectively can an aggregation method exploit that information? Diversity-aware redundancy aims to increase the complementary information available to the jury, while correlation-aware aggregation aims to make better use of that information.

Individual accuracy is not the only criterion for selecting workers. *Calibrate, Don't Curate* reports that, when labeled calibration data are available, retaining and calibrating a full jury can yield better probabilistic predictions than selecting only the most accurate judges <d-cite key="li2026calibrate"></d-cite>. Even a relatively inaccurate worker may provide useful information if its systematic errors can be accounted for or if its judgments complement those of other workers.

Research on LLM aggregation should therefore consider both individual worker reliability and each worker's contribution to the collective. Jury composition and aggregation methods should be investigated jointly under comparable budgets. 

### 2. What counts as an LLM worker?

Unlike traditional crowdsourcing, where a worker typically corresponds to an individual human, LLM-based crowds can be constructed in different ways, including using different models, sampling multiple responses from the same model, or varying prompts and model configurations. 

This flexibility raises an important question about worker identity. Changing a model, prompt, decoding strategy, or role may change the behavior of an LLM worker. However, multiple responses from the same model, or from different configurations of that model, should not automatically be treated as independent sources of judgments.

Worker capability is also context-dependent. An LLM that performs well on average may be less reliable on particular tasks, while a model with lower overall performance may possess complementary capabilities. Worker models should therefore account for not only the underlying LLM but also the task, prompt, context, and role.

Recent studies have begun to explore this direction. Jury-on-Demand learns to predict instance-dependent judge reliability for jury selection and weighting <d-cite key="li2025jury"></d-cite>, while SkillAggregation explores context-dependent aggregation without reference labels <d-cite key="sun2025skillaggregation"></d-cite>.

The flexibility of LLM workers also raises a more general question for crowdsourcing research: how should worker identity and capability be defined when workers can be replicated, reconfigured, and assigned different roles? LLMs provide new opportunities to investigate this question under controlled conditions. 


### 3. Humans and LLMs in one crowd

Crowd composition need not be limited to LLM workers. Previous studies have shown that LLM workers can outperform average human workers in some annotation tasks <d-cite key="li2024comparative"></d-cite><d-cite key="liu2026crowdllms"></d-cite>. Aggregating judgments from both humans and LLMs can also improve annotation quality.

The value of human workers in a hybrid crowd lies not only in their individual capabilities but also in the complementary information they can provide. Humans can introduce **non-model diversity** through their experiences, knowledge, interpretations, and error patterns. Human-LLM hybrid crowds therefore offer another direction for diversity-aware redundancy.

However, human crowd workers may themselves use LLMs to complete their tasks <d-cite key="veselovsky2023"></d-cite><d-cite key="velutharambath2026survive"></d-cite>. This raises a new research question: how does LLM assistance for human workers affect the diversity and effectiveness of human-LLM hybrid crowds?


## Future Research Directions

**Extending crowdsourcing models through LLM research.** Systematic comparisons between crowdsourcing methods and recent LLM aggregation methods can help identify the conditions under which existing mechanisms remain effective, the assumptions that need to be revised, and the new modeling challenges introduced by LLM workers. Such investigations can improve LLM aggregation methods while extending crowdsourcing models to a broader range of workers. 

**Estimating context-dependent worker capability.** How can we reliably estimate the capabilities of LLM workers across different tasks and configurations with limited supervision? Can these estimates generalize to unseen tasks, prompts, and models, and support effective worker selection and task assignment?

**Jointly designing crowds and aggregation mechanisms.** How can we estimate the marginal contribution of a worker when reference labels are unavailable or expensive to obtain? How can we distinguish minority judgments reflecting complementary expertise from those resulting from unreliable worker behavior? Worker selection, task assignment, redundancy, and aggregation should be investigated jointly under comparable budgets.

**Leveraging human-LLM complementarity.** How can we identify and leverage the complementary capabilities of human and LLM workers? Understanding when and why human-LLM hybrid crowds outperform homogeneous crowds, and how LLM assistance affects such complementarity, is an important direction for future research.

**Bridging the crowdsourcing and LLM research communities.** Shared benchmarks, publicly available worker judgments, and implementations of existing crowdsourcing methods would facilitate systematic comparisons across the two research communities. Such comparisons should account for different aggregation targets, worker configurations, error dependencies, and annotation budgets.

Crowdsourcing and LLM research have much to offer each other. Decades of crowdsourcing research provide a foundation for understanding and aggregating imperfect LLM workers, while the distinctive properties of LLM workers raise new questions for crowdsourcing research. Bringing these two research communities together can advance our understanding of collective intelligence across human, LLM, and hybrid crowds.
