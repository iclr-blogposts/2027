---
layout: distill
title: When a Model Fails, What Actually Failed?
description: When a model fails to solve a problem, we often interpret that failure as evidence of something the model cannot do. Yet the same observation can originate from different limitations, and estimating it with greater precision does not necessarily tell us which limitation was responsible. Through mathematical constructions, interactive demonstrations, and an empirical investigation of a fixed language model, we examine the difference between measuring performance and identifying what produces it, and consider how evaluations might be designed around the explanations we wish to distinguish.
date: 2027-04-30
future: true
htmlwidgets: true

# Anonymized for review
authors:
  - name: Anonymous

# must be the exact same name as your blogpost
bibliography: 2027-04-30-capability-accessibility.bib

# TOC names must match the section headings below exactly.
toc:
  - name: 'A model that improved without doing anything'
  - name: 'Five ways to arrive at the same failure'
  - name: 'Building five indistinguishable systems'
  - name: 'How much can we learn from an average?'
  - name: 'Giving the model another chance'
  - name: 'Being right and knowing which answer is right'
  - name: 'Which model would you choose?'
  - name: 'Designing an observation around the question'
  - name: 'Back to the model that improved without doing anything'
  - name: 'What we still cannot conclude'
  - name: 'What would a more revealing evaluation look like?'
  - name: 'Appendix: mathematical details'

_styles: >
  mjx-container[display="true"] {
    overflow-x: auto;
    overflow-y: hidden;
    max-width: 100%;
  }
  .table-wrap {
    overflow-x: auto;
    max-width: 100%;
  }
  d-article code {
    overflow-wrap: anywhere;
  }
  .widget-frame {
    display: block;
    width: 100%;
    border: 0;
    margin: 0.5rem 0 0.25rem;
    background: transparent;
    color-scheme: normal;
  }
  .widget-wrap + .caption,
  .fig-wrap + .caption,
  figure + .caption {
    margin-top: 0.5rem;
  }
  d-article .caption {
    text-align: left;
    font-size: 0.875rem;
    line-height: 1.5;
    color: var(--global-text-color);
    max-width: 44rem;
    margin-left: auto;
    margin-right: auto;
  }
  d-article details.explore {
    margin: 0.75rem 0 1.5rem;
    border-top: 1px solid var(--global-divider-color);
    padding-top: 0.5rem;
  }
  d-article details.explore > summary {
    cursor: pointer;
    font-size: 0.875rem;
    color: var(--global-theme-color);
  }
  d-article details.explore[open] > summary {
    margin-bottom: 0.5rem;
  }
  @media print {
    .widget-wrap,
    .fig-wrap,
    d-article figure {
      break-inside: avoid;
    }
    d-article details.explore {
      display: none;
    }
  }
---

## A model that improved without doing anything

There is a peculiar way to improve a language model's score: leave everything it has produced exactly as it is.

In one of our experiments, we asked Qwen2.5-0.5B-Instruct to evaluate expressions involving a newly defined arithmetic operator. Under greedy decoding, its sixteen responses received a score of zero. We then evaluated those same responses using a different answer-extraction procedure.

The score became one hundred percent.

The model had not received another opportunity to solve the problems, acquired additional information, or undergone further training. It had not even generated another token. The first evaluator expected numerical answers to follow an `Answer:` marker, while many of the model's responses expressed their results inside a LaTeX box. Changing the extraction procedure changed which answers received credit.

Neither procedure is necessarily unreasonable. The first evaluates compliance with a formatting instruction alongside numerical correctness; the second accommodates other formats, although it risks extracting an intermediate calculation instead of an intended answer.

Had we encountered only the first score, we might have formed quite a different impression of the model's ability than had we encountered only the second.

Of course, this particular discrepancy is relatively easy to investigate. We can read the original responses, examine the two scoring procedures, and understand why they disagree. But suppose all we had been given was the score.

What would it actually tell us about why the model failed?

## Five ways to arrive at the same failure

Imagine asking five hypothetical systems to solve the same collection of problems.

The first lacks the ability required to solve some of them. The second possesses that ability, although the computation it requires exceeds the budget we have provided. The third has sufficient computation but lacks information necessary to determine the correct answer.

The fourth arrives at solutions that are occasionally corrupted before they become observable, while the fifth produces correct responses that its evaluator sometimes fails to recognize.

We construct all five to succeed sixty percent of the time under the same base evaluation protocol.

Evaluate them on another hundred tasks and we might obtain a better estimate of that sixty percent. Evaluate them on another thousand and we could estimate it more precisely still. But how many additional tasks would we need before we knew which system actually lacked the ability to solve them?

There is a distinction between knowing how often a system succeeds and understanding what prevents it from succeeding. Cognitive science has long encountered a related difficulty in distinguishing competence from performance, as discussed by Firestone <d-cite key="firestone2020performance"></d-cite>, while the statistical problem of identification concerns whether a property of interest is uniquely determined by the observations available to us <d-cite key="manski2025identification"></d-cite>.

A measurement can be entirely accurate without identifying the property we originally hoped to understand through it.

We are interested in what this looks like when that property is a model's capability.

## Building five indistinguishable systems

One advantage of constructing our own systems is that we can know exactly why they fail, then investigate how much of that knowledge survives when we observe their behavior.

Let $$s_i$$ indicate whether a system possesses the ability required for task $$i$$, $$d_i$$ denote the task's computational requirement, and $$c_i$$ indicate whether the necessary context is available.

Before accounting for output corruption and evaluator error, success under a computational budget $$B$$ can be represented as

$$
u_i(B)=s_i\mathbf{1}\{B\geq d_i\}c_i.
$$

The answer must subsequently survive the process through which it is produced and be recognized as correct. For now, we assume these mechanisms can be represented separately.

For three of our hypothetical systems, either ability, computation, or context is unavailable on a fixed forty percent of tasks under the base protocol. For the remaining two, otherwise correct answers are corrupted or fail to receive credit with probability 0.4.

Although their failures arise differently, the five systems share an aggregate single-attempt success rate:

$$
\operatorname{pass@1}=0.6.
$$

<div class="l-page fig-wrap">
{% include figure.liquid path="assets/img/2027-04-30-capability-accessibility/fig1_observational_equivalence.png" class="img-fluid" zoomable=true alt="Five systems with identical base-protocol scores separated by different interventions" %}
</div>
<div class="caption"><strong>Figure 1.</strong> Five analytical systems constructed to have identical aggregate single-attempt scores under the base protocol. Their responses to targeted changes in the protocol differ. The matrix represents hypothetical systems, not measured language-model performance.</div>

The mechanisms need not exhaust every reason a real system might fail. Nor must the systems behave identically under every possible observation procedure. We require only that their aggregate scores coincide under the procedure we have chosen.

<div class="l-body widget-wrap">
  <iframe class="widget-frame" src="{{ 'assets/html/2027-04-30-capability-accessibility/mechanism_primary.html' | relative_url }}" frameborder="0" scrolling="no" height="340px" width="100%" title="Five single-mechanism systems with the same recorded score, by number of tasks and evaluation protocol"></iframe>
</div>
<div class="caption"><strong>Figure 2.</strong> The five hypothetical systems and their sampling intervals under the selected evaluation protocol. Increasing the number of tasks narrows the intervals without separating the mechanisms under the base protocol; changing the protocol can distinguish some explanations.</div>

<details class="l-page explore">
<summary>Full playground: mixed systems, any rate, budget, context and grading</summary>
<div class="widget-wrap">
  <iframe class="widget-frame" data-src="{{ 'assets/html/2027-04-30-capability-accessibility/mechanism_playground.html' | relative_url }}" frameborder="0" scrolling="no" height="700px" width="100%" title="Interactive mechanism identification playground"></iframe>
</div>
</details>

Leave the protocol unchanged and increase the number of evaluated tasks. Notice that the uncertainty intervals become narrower while the five scores remain aligned. The additional observations improve our estimate of the shared success rate but do not tell us which explanation produced it.

The evaluation is becoming more precise without becoming more revealing.

Insufficient computation, for instance, is an explanation we might propose for a system's failure, whereas a limit on generated tokens is a property of the evaluation through which we observe that failure. By changing the latter, we may learn something about the former. First, however, it helps to understand how much information our original observation has already discarded.

## How much can we learn from an average?

Suppose a system has a probability $$p$$ of succeeding on a particular task under a fixed evaluation protocol. Across tasks, these probabilities follow a distribution $$F$$.

Let us ask a seemingly modest question: what proportion of tasks have no probability of being solved under this protocol?

$$
\theta=F(\{0\}).
$$

This is already a narrower question than asking what the system fundamentally cannot do. A task may have zero success probability because the model lacks the relevant ability, or because some property of our evaluation prevents that ability from being expressed.

A single-attempt evaluation provides information about the mean of the task-success distribution,

$$
\mu=\mathbb{E}_F[p].
$$

Consider two systems that both succeed half the time. The first has a fifty-percent chance of succeeding on every task. The second always solves half the tasks and never solves the other half.

Their average scores are identical. Yet for the first system, $$\theta=0$$, while for the second, $$\theta=0.5$$.

Even if we know with perfect precision that their mean is one-half, that observation does not tell us which distribution produced it. The difference has not been concealed by statistical noise; it has been lost in the way we summarized the systems' behavior.

Repeated attempts provide another kind of information. If attempts are independent conditional on the task, the probability that all $$k$$ attempts fail is

$$
1-\operatorname{pass@}k
=
\mathbb{E}_F[(1-p)^k].
$$

The population pass@1 through pass@$$k$$ values consequently reveal successive moments of the distribution of $$1-p$$, constraining which task-success distributions remain consistent with our observations.

For an illustrative population with a mean success probability of 0.5 and a true never-solvable fraction of 0.2, we obtain the following numerical identified sets.

<div class="table-wrap" markdown="1">

| Population observations available | Numerical identified set for $$\theta$$ |
|---|---|
| pass@1 | [0, 0.5000] |
| pass@1 through pass@4 | [0, 0.2470] |
| pass@1 through pass@16 | [0.1783, 0.2011] |

</div>

These bounds depend on a substantive restriction: our numerical grid has spacing $$1/400$$, meaning that a task's success probability must be either exactly zero or at least $$1/400$$. Without such a restriction, the positive lower bound obtained from the numerical construction cannot simply be interpreted as a lower bound for arbitrary continuous task-success distributions. Very small positive probabilities can be difficult to distinguish from zero.

The finite-sample investigation introduces a further complication.

Increasing the number of evaluated tasks from twenty-five to 6,400 reduces the confidence interval half-width for the single-attempt score, estimated using sixteen attempts per task, from 0.155 to 0.0097. Over the same range, the median width of the finite-sample set for $$\theta$$, using single-attempt information, decreases from 0.650 to 0.510.

Even when information from all sixteen attempts is included, the median finite-sample set remains 0.231 wide at 6,400 tasks, approximately ten times the width of the corresponding grid-restricted population identified set.

<div class="l-page fig-wrap">
{% include figure.liquid path="assets/img/2027-04-30-capability-accessibility/fig2_sampling_vs_identification.png" class="img-fluid" zoomable=true alt="Uncertainty width versus number of tasks for different observation regimes" %}
</div>
<div class="caption"><strong>Figure 3.</strong> Sampling uncertainty surrounding pass@1, finite-sample sets for the zero-success-probability fraction, and numerical population identified sets. The identification calculations use a minimum nonzero probability of $1/400$; finite-sample calculations additionally relax moment constraints to account for uncertainty.</div>

When an evaluation does not answer the question we hoped it would, our instinct may be to collect more data.

Sometimes that is precisely what is needed. But if the quantity we want to understand is not determined by the observations we are collecting, acquiring more observations of the same kind may leave the underlying ambiguity intact.

We need to distinguish insufficient evidence about an observable quantity from insufficient information in the quantity itself.

## Giving the model another chance

Consider two students answering a collection of questions. The first knows how to answer thirty percent of the questions and never answers the others correctly. The second has an independent thirty-percent chance of answering any individual question correctly.

Both receive the same expected score on their first attempt.

Now allow each student sixteen attempts at every question and credit a question whenever at least one of its answers is correct. The first student still receives thirty percent. The second can receive credit for almost every question.

This is the per-question, oracle-style coverage measured by pass@$$k$$: it asks whether a correct answer appears among the attempts, not whether the student would achieve a perfect score on any individual attempt or recognize which answer to submit.

Under conditional independence, population repeated-attempt success is

$$
\operatorname{pass@}k
=
1-\mathbb{E}_F[(1-p)^k].
$$

An easy mistake is to substitute the system's average success rate for its success probability on each individual task,

$$
1-(1-\mathbb{E}_F[p])^k.
$$

Since $$(1-p)^k$$ is convex for $$k>1$$, Jensen's inequality gives

$$
\operatorname{pass@}k
\leq
1-(1-\mathbb{E}_F[p])^k.
$$

The naive extrapolation is exact under homogeneous task-success probabilities and the stated independence assumption. When those probabilities vary, however, an average across tasks no longer describes how every task responds to repeated attempts.

Schaeffer et al. <d-cite key="schaeffer2025how"></d-cite> examine the importance of this heterogeneity in explaining aggregate inference-scaling behavior, showing how distributions containing very difficult tasks can produce scaling trends quite different from those of individual problems. For our purposes, the same distinction illustrates why a single mean success rate conceals information needed to predict repeated-attempt behavior.

In our illustrative populations, all with mean single-attempt success of 0.3, pass@16 ranges from 0.3 to approximately 0.995.

Task heterogeneity is not the only consideration. Attempts may also share a latent condition that changes their probability of success together, introducing dependence beyond their association with the same task.

In a separate construction with mean single-attempt success of 0.4, preserving the task-success distribution while introducing positive within-task dependence reduces pass@8 from 0.863 under independence to 0.720 at an intraclass correlation of 0.3, and to 0.583 at a correlation of 0.6.

<div class="l-body widget-wrap">
  <iframe class="widget-frame" src="{{ 'assets/html/2027-04-30-capability-accessibility/evaluation_figures.html' | relative_url }}?fig=attempts" frameborder="0" scrolling="no" height="640px" width="100%" title="pass@k under task heterogeneity and correlated attempts, with a shared attempts control"></iframe>
</div>
<div class="caption"><strong>Figure 4.</strong> Repeated-attempt success under task heterogeneity and additional within-task dependence. The two analytical examples have mean single-attempt success rates of 0.3 and 0.4, respectively. The attempt-count control initially shows $k=8$; select $k=16$ to examine the sixteen-attempt comparison discussed in the text.</div>

The familiar pass@$$k$$ estimator from Chen et al. <d-cite key="chen2021evaluating"></d-cite>,

$$
\widehat{\operatorname{pass@}k}
=
1-\frac{\binom{n-c}{k}}{\binom{n}{k}},
$$

describes the probability that a uniformly selected subset of $$k$$ responses contains at least one correct answer, given $$n\geq k$$ generated responses of which $$c$$ are correct.

Under the appropriate independent sampling assumptions, it estimates the corresponding success probability for future attempts from the same distribution. A different inference procedure, particularly one introducing additional dependence between attempts, need not share that probability.

Repeated sampling tells us more than a single-attempt average. What it tells us about the behavior of a future system nevertheless depends on what kind of opportunity that system will receive to try again.

## Being right and knowing which answer is right

There is a difficulty concealed by the student example. We have assumed that whenever a correct answer appears among the attempts, someone is able to identify it.

What if that ability is itself imperfect?

Suppose a model generates a collection of candidate solutions, each correct with probability $$p$$. A verifier accepts a correct answer with probability $$t$$ and an incorrect answer with probability $$f$$.

Among the candidates that receive the verifier's approval, the probability of actually being correct is

$$
r(p)=\frac{pt}{pt+(1-p)f}.
$$

Under our simplified selection procedure, candidates and verification errors are independent, an accepted candidate is selected uniformly, and a uniformly chosen fallback is used when none is accepted.

Generating more candidates makes it increasingly likely that the verifier finds something to accept. It does not necessarily make the verifier better at distinguishing correct answers from incorrect ones.

With positive acceptance probability, the correctness of the selected answer approaches $$r(p)$$ as the number of attempts grows. This limitation concerns the specified selection procedure, rather than an unconditional bound on what every possible verification strategy could achieve. Related limitations of inference scaling through resampling are investigated by Stroebl et al. <d-cite key="stroebl2026limits"></d-cite>.

The verifier in our example can also occupy another role. Instead of selecting an answer from several candidates, it might simply determine whether a single answer receives credit.

In that setting, an incorrect answer accepted by the verifier contributes positively to the recorded score.

Our permissive-verifier construction consequently yields an unusual comparison: its recorded single-attempt acceptance rate is approximately 51.5%, while the limiting true correctness of answers selected using that same verifier is approximately 49.3%.

<div class="l-body widget-wrap">
  <iframe class="widget-frame" src="{{ 'assets/html/2027-04-30-capability-accessibility/evaluation_figures.html' | relative_url }}?fig=verifier" frameborder="0" scrolling="no" height="470px" width="100%" title="Best-of-k success under imperfect verifiers with asymptotic ceilings"></iframe>
</div>
<div class="caption"><strong>Figure 5.</strong> True selected-answer correctness as the number of generated candidates increases under imperfect verification. The recorded single-attempt acceptance rate is a different analytical quantity and includes false-positive credits. Curves and limits assume the stated independent-candidate and verification-error model.</div>

There is no mathematical contradiction. We have simply given the word success two different meanings.

The distinction resembles the problem we encountered at the beginning of the article: before interpreting how well a system performed, we need to understand what the evaluator actually recognized as successful behavior.

## Which model would you choose?

Imagine two systems. The first can solve every task in a constructed population given sufficient computation. The second lacks the required ability with a generating probability of 0.35, but needs less computation on the tasks within its ability. In the realized sample, 65.35% of tasks fall within the second system's ability.

At a budget of four units, the second system solves 54.45% of the tasks, while the first solves only 12.6%. At sixteen units, the second remains ahead. By thirty-two, the first has overtaken it, achieving 83.15% compared with 65.35%.

A similar reversal occurs with repeated attempts. A system that always solves sixty percent of tasks initially outperforms one with an independent fifty-percent chance of solving every task. Give the latter two opportunities per task and its coverage reaches seventy-five percent.

<div class="l-body widget-wrap">
  <iframe class="widget-frame" src="{{ 'assets/html/2027-04-30-capability-accessibility/evaluation_figures.html' | relative_url }}?fig=budget" frameborder="0" scrolling="no" height="620px" width="100%" title="Ranking reversals across inference budget and number of attempts"></iframe>
</div>
<div class="caption"><strong>Figure 6.</strong> Analytical ranking reversals under changing computational budgets and attempt counts. The computation-limited and ability-limited systems reverse their ordering between budgets sixteen and thirty-two. The repeated-attempt example assumes independence conditional on the task.</div>

<details class="l-page explore">
<summary>Explore all evaluation parameters</summary>
<div class="widget-wrap">
  <iframe class="widget-frame" data-src="{{ 'assets/html/2027-04-30-capability-accessibility/budget_verifier_playground.html' | relative_url }}" frameborder="0" scrolling="no" height="720px" width="100%" title="Interactive budget and verification playground"></iframe>
</div>
</details>

Which system is better?

Without specifying what resources it receives and how its responses are evaluated, the question is incomplete. Both rankings describe the systems accurately under the respective conditions that produced them.

Related behavior has been studied in the inference-scaling literature, including work by Brown et al. <d-cite key="brown2024large"></d-cite>, Yue et al. <d-cite key="yue2025does"></d-cite>, and Snell et al. <d-cite key="snell2025scaling"></d-cite>.

There is another way to use these observations. We might select a budget because we want to know how well a model performs at that particular budget. Alternatively, we might deliberately vary it because different proposed explanations for its failures predict different responses to additional computation.

The same choice can define a measurement or become an intervention through which we investigate what produced it.

## Designing an observation around the question

Return to the five systems that originally scored sixty percent. Instead of evaluating them on additional tasks under the base protocol, we now give them eight attempts.

For the output-corruption and stochastic-grader systems, the resulting success probability is approximately 0.99934. For the three systems limited by ability, computation, and context, it remains 0.6.

We have separated two groups of explanations, although we still cannot tell whether an improving system's original failures came from corrupted outputs or an unreliable evaluator.

Return to the protocol selector in Figure 2 and examine what happens when we supply additional computation, missing context, cleaner decoding, or reliable grading.

Notice that the value of an intervention does not necessarily lie in how much it improves the score. Sometimes its value lies in which explanations it allows us to distinguish.

There is a condition underlying this interpretation. When we change one aspect of an evaluation, we need to understand what happens to everything else.

Consider a constructed system for which the generating probability of lacking the required ability is 0.15. Other failures originate from insufficient computation, missing context, corruption, and grader error.

In the realized collection of tasks, 15.55% are beyond the system's ability. After applying all our available interventions, its success rate reaches 0.8445.

The remaining 15.55% of failures correspond exactly to the realized inability fraction, because the interventions in this particular construction completely remove the other limitations.

<div class="l-page fig-wrap">
{% include figure.liquid path="assets/img/2027-04-30-capability-accessibility/fig3_intervention_response.png" class="img-fluid" zoomable=true alt="Dose-response curves for four interventions on one mixed system" %}
</div>
<div class="caption"><strong>Figure 7.</strong> Responses to targeted interventions in an analytical system with multiple failure mechanisms. The final residual corresponds to the realized inability fraction because all other limitations are completely removed in this construction. The generating inability probability is 0.15.</div>

This interpretation would not necessarily survive an incomplete intervention. If the largest available budget remained insufficient for some tasks, or essential information remained absent, those failures would occupy the same residual as the failures arising from missing ability.

A second difficulty emerges when the interventions themselves interact.

Suppose we give a system information it requires to solve a task, but supplying that information consumes some of its computational budget. In our construction, reading the context uses the resources needed to solve precisely the tasks that the context makes answerable.

No individual outcome changes.

Before supplying the information, the system succeeds at a rate of 0.43263. After supplying it, the rate remains 0.43263.

An evaluator examining only that response might conclude that missing context was never responsible for the system's failures. Yet when the same information is supplied without reducing the available computational budget, success rises to 0.5295.

The intervention was relevant. The observation made it appear otherwise.

Interpreting these responses therefore requires understanding whether the intervention changes only the intended factor, whether the mechanisms can be separated in the manner assumed, and whether their effects exhibit the directional behavior required for our interpretation. These correspond to the exclusion, factorization, and monotonicity assumptions underlying the analytical constructions.

Without an appropriate model of how the intervention operates, observing no improvement does not necessarily establish the absence of the limitation we intended to investigate.

## Back to the model that improved without doing anything

The hypothetical systems offer something that the evaluation of a real language model rarely does: knowledge of why each system fails.

Rather than attempting to recover every mechanism in an actual model, we investigate a more limited question. How much can measured performance change while the model itself remains fixed?

We use Qwen2.5-0.5B-Instruct, pinned to revision `7ae557604adf67be50417f59c2c2f167def9a775`, on deterministically generated integer multiplication problems at three difficulty levels and the custom-operator task introduced earlier. The problems are generated using seed 2027.

Across fourteen evaluation conditions, we collect eight sampled responses and one greedy response for each of sixteen tasks, yielding 2,016 generations. Sampled decoding uses temperature 0.7 and top-p 0.95. The task count was reduced from the originally scripted forty to sixteen because of local computational constraints. The principal comparisons were fixed before the complete set of results was analyzed, but the experiment was not preregistered and its comparisons are descriptive.

We begin with the multiplication problems, asking the model to produce step-by-step responses.

Under the lenient parser described below, sampled single-attempt success on two-digit multiplication increases from 13.3% at a generation budget of thirty-two tokens to 28.1% at ninety-six, and 44.5% at three hundred and twenty. Almost every sampled response reaches the generation limit at the shortest budget; at the largest, only 1.6% do.

Then we ask the model to stop explaining itself and simply give us the answer.

Its score on the same two-digit problems becomes 71.1%, despite a token budget of only sixteen.

On the harder multiplication problems, the relationship reverses: the direct-answer protocol receives no credit, while the longer step-by-step protocol sometimes succeeds. Since the instruction and token budget change together, this comparison does not isolate the causal effect of step-by-step prompting. The stronger protocol on one collection of tasks is simply not the stronger protocol on every collection.

Repeated sampling gives us another account of the same model. At the largest step-by-step budget, every one of the sixteen two-digit tasks receives credit for at least one answer across eight sampled attempts, although only 44.5% of the individual sampled responses receive credit. On the harder problems, sampling produces credited answers where greedy decoding produces none.

<div class="l-page fig-wrap">
{% include figure.liquid path="assets/img/2027-04-30-capability-accessibility/fig7_llm_budget_attempts.png" class="img-fluid" zoomable=true alt="Measured accuracy of a small open-weight model by generation budget and by number of sampled attempts" %}
</div>
<div class="caption"><strong>Figure 8.</strong> Measured generation-budget and repeated-attempt performance for Qwen2.5-0.5B-Instruct on generated multiplication problems. Direct-answer conditions differ from step-by-step conditions in both prompting and generation budget. Repeated-attempt results use the empirical pass@$k$ estimator; the dotted extrapolation uses average single-attempt success. Error bars, where shown, are descriptive 95% task-bootstrap intervals over sixteen tasks.</div>

The custom-operator task allows us to make a different kind of comparison. We define

$$
x\oplus y=3x-y.
$$

Without the definition, the intended operation is underdetermined. Providing it raises sampled success under the lenient parser from approximately 0.8% to 93.8%. This is a deliberate validity check on the context intervention rather than evidence about the prevalence of missing-context failures in naturally occurring tasks.

The more revealing comparison happens after the model has already generated its responses.

The strict parser searches for an integer following the requested `Answer:` marker. The lenient parser extracts the last integer in the generation. For the custom-operator condition with the definition supplied, the respective sampled scores are 13.3% and 93.8%.

Across all fourteen conditions, 151 responses receive credit from the lenient parser but not the strict one. Of these 151 additional credits, 130 contain LaTeX's `\boxed{}` notation, and 119 originate from the custom-operator condition with its definition supplied. The two parsers' sampled scores differ by at most approximately six percentage points in the other conditions.

The largest discrepancy is therefore concentrated in one particular task and response format, rather than being representative of every comparison.

The original zero-percent greedy score cannot, by itself, establish that the model is unable to solve the operator problems. Nor should we simply declare the larger score its true mathematical capability. A response can contain the correct integer without arriving at it as an intended final answer, and sixteen of the 385 responses credited by the lenient parser reach their generation limit.

<div class="l-page fig-wrap">
{% include figure.liquid path="assets/img/2027-04-30-capability-accessibility/fig8_llm_context_grader.png" class="img-fluid" zoomable=true alt="Measured accuracy of the same model with and without the operator definition, and under strict and lenient answer extraction" %}
</div>
<div class="caption"><strong>Figure 9.</strong> Measured parser-credit rates with and without the definition of a custom arithmetic operator, and under strict and lenient extraction applied to identical generated text. Parser credit is not an independently verified measure of semantic correctness. Error bars, where shown, represent descriptive 95% task-bootstrap intervals over sixteen tasks.</div>

Consider how the generation budget and the scoring procedure can interact. A response that ends prematurely may never produce the answer marker the strict evaluator requires. Increasing the token budget can consequently affect both the numerical content of the response and the probability that its answer is recognized.

Two explanations we were able to separate in our analytical constructions may therefore interact through something as ordinary as the length of a generated response.

The experiment does not tell us how much of the model's failure originates from each mechanism. It illustrates why that is a different, and considerably more difficult, question than determining its score under a particular protocol.

## What we still cannot conclude

The analytical constructions demonstrate possibilities under explicitly defined assumptions. We know the mechanisms responsible for their failures because we put those mechanisms there.

Real language models do not necessarily possess five separable mechanisms of failure. Richer observations, including internal representations and execution information, may distinguish explanations that remain equivalent when we observe only aggregate scores.

The empirical investigation also concerns one small model and a limited collection of generated arithmetic tasks. Its comparisons are descriptive, without multiplicity correction, and its bootstrap intervals are approximate given the sixteen tasks per condition. An interval that collapses because every observed task receives the same score does not establish certainty about a broader task population.

Producing a correct answer under particular conditions establishes that the corresponding behavior is possible under those conditions. Failing to produce one under every condition we considered does not establish that it is impossible under every condition we might have considered.

That distinction places an important boundary on what we can conclude from an unsuccessful attempt to elicit a model's abilities.

## What would a more revealing evaluation look like?

If we want to know how frequently a model succeeds under a particular procedure, a carefully designed benchmark, a specified protocol, and appropriate uncertainty estimates can provide a useful answer.

If we instead want to understand what prevents it from succeeding, the design problem changes. We need to consider which explanations remain consistent with the behavior we observe and what further observation would distinguish them.

That might involve allowing more attempts, changing the available computation, supplying information, or reconsidering how answers receive credit. The relevant intervention is the one whose response allows us to learn something about the property we are investigating, even if that response does not improve the score.

At the beginning of this article, a model received zero percent on sixteen problems. Without producing another token, its score became one hundred percent.

The difference was not something we could explain by investigating the model alone. We had to examine the problems it was given, the responses it produced, and the procedure through which those responses became an evaluation result.

There is a tendency to think of a benchmark as a question we ask a model. But its score is also an answer to a question we have implicitly asked through our choice of observations.

Whether that answer is useful depends on whether we have asked the question we actually wanted answered.

## Appendix: mathematical details

### Moment information and partial identification

Let $$p\sim F$$ describe the distribution of task-specific success probabilities under a fixed protocol. Under conditionally independent attempts,

$$
1-\operatorname{pass@}k
=
\int_0^1(1-p)^k\,dF(p).
$$

Population pass@1 through pass@$$K$$ therefore specify the first $$K$$ moments of $$1-p$$.

The quantity of interest is

$$
\theta=\int_0^1\mathbf{1}\{p=0\}\,dF(p).
$$

A finite collection of moments generally admits multiple underlying distributions. Bounds on $$\theta$$ can be investigated by minimizing and maximizing this quantity subject to the available moment constraints.

Our numerical population results restrict success probabilities to a grid of spacing $$1/400$$, excluding nonzero probabilities below $$1/400$$. Finite-sample calculations relax the constraints to account for uncertainty in the estimated moments.

The positive lower bound obtained under this restriction must not be interpreted as a universal lower bound for unrestricted continuous distributions.

### Selection under imperfect verification

For a candidate with correctness probability $$p$$, a verifier with true-positive rate $$t$$ and false-positive rate $$f$$ accepts with probability

$$
a(p)=pt+(1-p)f.
$$

Under independent candidates and verification errors, the probability that at least one of $$k$$ candidates is accepted is

$$
1-(1-a(p))^k.
$$

Conditional on acceptance, correctness has probability $$pt/a(p)$$. Conditional on rejection, correctness has probability $$p(1-t)/(1-a(p))$$. All $$k$$ candidates are rejected with probability $$(1-a(p))^k$$, so a uniformly chosen fallback contributes

$$
(1-a(p))^k\,\frac{p(1-t)}{1-a(p)}=p(1-t)(1-a(p))^{k-1}.
$$

With uniform selection among accepted candidates and a uniform fallback when none is accepted, the resulting true selected-answer correctness is

$$
\begin{aligned}
S_k(p)={}&\frac{pt}{a(p)}
\left[1-(1-a(p))^k\right]\\
&+p(1-t)(1-a(p))^{k-1}.
\end{aligned}
$$

For $$a(p)>0$$,

$$
\lim_{k\rightarrow\infty}S_k(p)
=
\frac{pt}{pt+(1-p)f}.
$$

If $$a(p)=0$$, no candidate is accepted and the uniform fallback applies throughout, giving success probability $$p$$.

Population performance follows by averaging over the task-success distribution.

### Observational equivalence

For conditionally independent binary outcomes $$Y_{i1},\ldots,Y_{in}$$, their population probability under a fixed protocol is

$$
\Pr(Y_{i1},\ldots,Y_{in})
=
\int_0^1
\prod_{j=1}^{n}
p^{Y_{ij}}(1-p)^{1-Y_{ij}}
\,dF(p).
$$

Under the assumed independent sampling of tasks, the outcome data depend on the system through its task-success distribution $$F$$.

In our base construction, the ability-, computation-, and context-limited systems share

$$
F=0.4\delta_0+0.6\delta_1,
$$

whereas the corruption-limited (corruption probability 0.4) and stochastic-grader ($$t=0.6$$, $$f=0$$) systems share

$$
F=\delta_{0.6}.
$$

A single binary attempt per independently sampled task identifies the population mean, not the underlying mechanism. Repeated attempts can provide additional information about $$F$$, although even knowledge of $$F$$ need not identify which mechanism produced it.

### The pass@k estimator

For $$n\geq k$$ generated responses containing $$c$$ correct answers,

$$
\frac{\binom{n-c}{k}}{\binom{n}{k}}
$$

is the probability that a uniformly selected subset of size $$k$$ contains no correct response.

Under independent draws from the task's attempt distribution, its expectation is $$(1-p)^k$$. The complementary estimator is therefore unbiased for the corresponding probability of at least one success among $$k$$ independent attempts.

### Correlated attempts

Suppose attempts at a particular task share a latent success probability $$P\sim\operatorname{Beta}(a,b)$$, with mean $$p$$ and intraclass correlation $$1/(a+b+1)$$.

Then

$$
\mathbb{E}[(1-P)^k]
=
\frac{\mathrm{B}(a,b+k)}{\mathrm{B}(a,b)}
\geq
(1-p)^k.
$$

The inequality follows from convexity. Under this construction, additional positive dependence increases the probability of repeated failure relative to independent attempts with the same marginal success probability.

### Sampling uncertainty and identification

For one Bernoulli observation on each of $$T$$ independently sampled tasks, an approximate 95% normal confidence interval half-width for the mean success rate is

$$
1.96\sqrt{\frac{\mu(1-\mu)}{T}}.
$$

This quantity vanishes as $$T$$ grows. An identified set for a property not uniquely determined by the measured functionals of $$F$$ need not shrink in the same way. Reducing that structural ambiguity requires additional informative observations or further justified restrictions.

### Intervention assumptions

Targeted interventions distinguish mechanisms in the analytical constructions because their effects follow specified exclusion, factorization, and monotonicity assumptions.

If an intervention simultaneously alters multiple mechanisms, its aggregate response need not identify any one mechanism's contribution. Likewise, interpreting residual failure as missing ability requires that other relevant limitations have been completely removed.

These constructions illustrate why the assumptions matter; they do not establish that arbitrary intelligent systems satisfy them.

<script>
  (function () {
    function fit(f) {
      try { var d = f.contentDocument; if (d && d.body) f.style.height = (d.body.scrollHeight + 24) + "px"; } catch (e) {}
    }
    document.querySelectorAll("iframe.widget-frame").forEach(function (f) {
      f.addEventListener("load", function () {
        fit(f);
        try { new ResizeObserver(function () { fit(f); }).observe(f.contentDocument.body); } catch (e) {}
      });
      fit(f);
    });
    // full playgrounds load the first time their section is opened, at their final width
    document.querySelectorAll("details.explore").forEach(function (d) {
      d.addEventListener("toggle", function () {
        d.querySelectorAll("iframe.widget-frame[data-src]").forEach(function (f) {
          if (d.open && !f.getAttribute("src")) f.setAttribute("src", f.getAttribute("data-src"));
          else fit(f);
        });
      });
    });
    window.addEventListener("resize", function () { document.querySelectorAll("iframe.widget-frame").forEach(fit); });
  })();
</script>
