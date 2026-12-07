---
layout: distill
title: A World Model Is Only as Good as Its Experiments
description: >-
  Code world models are often judged by how well they predict given data or support planning.
  Active learning and experiment design show why choosing new data also needs care, especially with noise or a wrong set of candidate programs.
  We connect these known lessons to code world models, show them in a small demo, and propose three scores for the experiments a model chooses.
date: 2027-04-30
future: true
htmlwidgets: true
hidden: true

authors:
  - name: Anonymous

bibliography: 2027-04-30-world-models-need-experiments.bib

toc:
  - name: The Child Picks the Test
  - name: How Code World Models Are Judged Today
  - name: The Authors Already Name the Gap
  - name: Experiment Choice Grew Up Elsewhere
  - name: Information Gain Is a Survivor Count
  - name: Two Known Failures Carried Over
    subsections:
      - name: Noise
      - name: A Pool Without the Truth
  - name: Known Fixes in the Toy
  - name: Judge World Models by Their Experiments
    subsections:
      - name: Experiments to Identify
      - name: Noise Robustness of Belief
      - name: Misfit Detection Rate
      - name: What a Method Would Need
  - name: Limits
  - name: Closing
---

## The Child Picks the Test

A child playing with an unfamiliar toy can do more than watch what happens. They can choose a test that separates possible explanations. Cook, Goodman, and Schulz found that preschoolers did this when evidence about a bead toy's causes was unclear: they chose and designed tests that could resolve the uncertainty. <d-cite key="cook2011where"></d-cite>

That is a useful standard for a world model. Can it choose what to see next? A model may explain every observation it has received while missing a rule that no one has tested.

Code world models make this question concrete. Their guesses are executable programs, so we can run several guesses on a possible experiment and ask where they disagree. Active learning and experiment design already study this kind of choice. They also explain two ways it can fail: one noisy outcome can rule out the truth, and a pool of wrong guesses can agree on every test the learner values.

This post connects those known lessons to code world models. The demo makes the connection visible. The final proposal is to score the experiments a model chooses alongside the predictions it makes.

<div class="l-page">
  <iframe title="Choose experiments over a pool of hidden rule programs" src="{{ 'assets/html/2027-04-30-world-models-need-experiments/demo.html' | relative_url }}" loading="lazy" scrolling="auto" height="1120" width="100%" style="display:block;border:0;"></iframe>
  <script>
  (() => {
    const frame = document.currentScript.previousElementSibling;
    window.addEventListener('message', event => {
      if (event.source !== frame.contentWindow) return;
      if (event.data?.type !== 'research-widget-height') return;
      const height = Number(event.data.height);
      if (Number.isFinite(height) && height > 200 && height < 10000) {
        frame.style.height = Math.ceil(height) + 'px';
      }
    });
  })();
  </script>
</div>

*Demo. Each card shows an experiment and its exact expected information gain in bits. Start with “Find the rule”. Then choose “Missing truth” and follow the guided tests. Open “Change the assumptions” to compare EIG with the check picker. The world noise slider and soft likelihood setting control different things: what the world does and what the learner allows.*

## How Code World Models Are Judged Today

A code world model is a program, or a collection of programs, that predicts what happens after an action. Some encode exact transitions; others return distributions over outcomes. The source of their observations varies as much as their code.

| Method | Model | Where the data comes from | How uncertainty is represented |
|---|---|---|---|
| PoE-World | A weighted product of small expert programs | A short human demonstration, fewer than 1,000 frames | Fitted expert weights, rather than a posterior over possible program sets |
| WorldCoder | A transition and reward program repaired after counterexamples | Its own interaction, using optimism and 5% random actions | One working program at a time |
| OneLife | Laws with preconditions and effects | One Crafter-OO episode collected by a prompted LLM explorer | Fitted law weights |
| CASSANDRA | Code for exact parts and a Bayesian network for random parts | Offline trajectories | A selected program and network structure |
| PatchWorld | Executable Python repaired against counterexamples | Offline interaction logs | A fitted program |

These descriptions come from the respective papers. <d-cite key="piriyakulkij2025poeworld,tang2024worldcoder,khan2026onelife,lymperopoulos2026cassandra,bai2026patchworld"></d-cite> The distinction between a weighted model and a belief over models matters. PoE-World and OneLife fit weights by maximum likelihood. Those weights help predict outcomes, but do not by themselves give a posterior over which full program is right.

The usual scores concern prediction or planning: game score, next-state accuracy, or the rank assigned to a true transition. OneLife reports Rank@1 of 18.7%, compared with 10.8% for its PoE-World-style comparison. <d-cite key="khan2026onelife"></d-cite> Such scores are useful. They can also reflect the effects of exploration indirectly. But they leave open which experiments a model should choose, and how well those experiments expose a missing rule.

## The Authors Already Name the Gap

The papers are clear about their scope. PoE-World “does not attempt efficient exploration”. OneLife says “exploration remains a significant bottleneck”. CASSANDRA names “improving sample efficiency through active learning” as future work. PatchWorld points out that many programs can explain the same offline logs. <d-cite key="piriyakulkij2025poeworld,khan2026onelife,lymperopoulos2026cassandra,bai2026patchworld"></d-cite>

There is already a benchmark idea nearby. WorldTest, including AutumnBench, scores an agent after its own reward-free interaction with an environment. Its authors link the gap between humans and frontier models to exploration and belief updating. <d-cite key="warrier2026worldtest"></d-cite> So evaluating an agent after its own exploration is established. Our proposal is narrower: separate scores for the experiment choices of a program-based learner, including whether those choices reveal that its program pool is wrong.

## Experiment Choice Grew Up Elsewhere

Expected information gain, or EIG, asks how much an experiment should reduce uncertainty about a hypothesis. Its roots in Bayesian experiment design go back to Lindley. Generalized binary search studies tests that split the remaining hypotheses, while model discrimination studies experiments that tell competing explanations apart. <d-cite key="lindley1956measure,rainforth2024modern,dasgupta2005greedy,nowak2011gbs,box1967discrimination"></d-cite>

LLM work has already used these ideas. In a Zendo rule-learning task, Piriyakulkij et al. report scores of 4.72 out of eight test scenes for an LLM experiment picker, 5.84 for random choice, and 6.55 for InfoGain. At ten candidates, random and LLM hypothesis proposers both score 6.55. That separates writing useful guesses from choosing a useful test. <d-cite key="piriyakulkij2024doing"></d-cite> BED-LLM raises GPT-4o success from 45% to 93% in its Animals version of 20 Questions. <d-cite key="choudhury2026bedllm"></d-cite>

Chari and Pattanaik use EIG over LLM-proposed programs in the Number Game. Their setting is especially close: information seeking helps rule out guesses, but can also lead belief toward regions where the LLM writes poor candidates. These are programs for concepts, rather than environment dynamics. <d-cite key="chari2026wild"></d-cite>

Other work trains the question picker. ECHO rewards the fraction of candidates removed on a turn. AR-BED uses GRPO with a reward equal to one-step EIG over a fixed finite hypothesis set. <d-cite key="nath2026echo,kriz2026arbed"></d-cite> Related approaches use DPO preferences for informative questions, multi-turn information rewards, or changes in the model's own belief. <d-cite key="mazzaccara2024learning,hartmann2026asig,auzina2026intrinsic"></d-cite> These question-game results do not yet show how to choose physical tests for a large executable world model.

There are bridges on both sides. Plan2Explore uses disagreement among neural world models to choose data. WorldLLM pairs text hypotheses with a learned explorer using curiosity rewards. <d-cite key="sekar2020plan2explore,levy2025worldllm"></d-cite> Ma et al.'s *Learning to Outgrow a Theory* trains a policy that chooses experiments and edits symbolic models of dynamical systems. <d-cite key="ma2026outgrow"></d-cite>

{% include figure.liquid path="assets/img/2027-04-30-world-models-need-experiments/fig1_method_map.png" class="img-fluid" %}

*Figure 1. Rows describe a hypothesis; columns describe how new data is chosen. Blue labels mark code world model methods. Red labels mark related experiment-design methods. The upper-right corner includes trained discovery for symbolic differential equations. In the work reviewed here, we found no trained experimenter for LLM-written code world models. This is a search finding, not proof that none exists.*

The map also includes work on inference over language and code, prompted exploration, and belief-based interaction. <d-cite key="piriyakulkij2026induction,arumugam2026toward,filbry2026prompts,bae2025aws"></d-cite> Its purpose is to show where ideas could meet, rather than rank methods tested on different tasks.

## Information Gain Is a Survivor Count

The demo has four hidden rules: how ice, mud, fire, and doors behave. Each rule has three options, giving 81 complete candidate programs. The learner starts with a uniform prior and can choose among nine experiments. An experiment places an agent on a short strip of tiles and presses RIGHT once.

With deterministic candidates and a 0/1 likelihood, a program survives only if it predicts every observed outcome. Surviving programs keep equal weight. For an experiment with N survivors before the test and N_y survivors after outcome y,

$$
\operatorname{EIG}(e)=\log_2 N-\sum_y\frac{N_y}{N}\log_2 N_y.
$$

The sum covers outcomes with nonzero predicted probability. This is the entropy of the split by predicted outcome. A single-tile test initially splits the pool into 27, 27, and 27 programs, worth 1.585 bits. “Ice then fire” splits it into 45, 18, 9, and 9, worth 1.658 bits. Plain floor is worth zero because all programs agree.

This is the familiar counting view behind generalized binary search. <d-cite key="dasgupta2005greedy,nowak2011gbs"></d-cite> ECHO's candidate-removal reward uses a related count, though it is not numerically the same reward. BED-LLM notes the reduction to predictive entropy for deterministic answers. WorldCoder's action bound also tracks how counterexamples shrink the set of fitting programs. <d-cite key="nath2026echo,choudhury2026bedllm,tang2024worldcoder"></d-cite>

The identity applies under the stated assumptions. Probabilistic programs or unequal posterior weights need the fuller EIG calculation. Being executable alone does not make a model deterministic.

## Two Known Failures Carried Over

### Noise

A hard check treats a wrong outcome as proof that a candidate is false. One noisy observation can therefore delete the true program forever. Repeating that experiment has zero EIG under the hard model: all survivors already agree on its answer.

This problem is well studied. Golovin, Krause, and Ray show failures of greedy generalized binary search with noisy observations and develop EC2 to address noisy active learning. <d-cite key="golovin2010noisy"></d-cite> It matters for code learners that use exact consistency checks. WorldCoder, for example, states that it assumes deterministic dynamics. <d-cite key="tang2024worldcoder"></d-cite>

{% include figure.liquid path="assets/img/2027-04-30-world-models-need-experiments/fig2_demo_curves.png" class="img-fluid" %}

*Figure 2. Toy runs over all 81 hidden worlds and 20 random seeds, giving 1,620 runs per condition and a budget of ten experiments. Panels a and b show belief on the correct value of each rule, averaged over the four rules and then over runs. This is different from posterior mass on the complete true program. Empty beliefs count as zero. Panel c shows whether the misfit alarm has fired by each step. The missing-truth conditions use a clean world.*

With no noise and the truth in the pool, greedy EIG reaches mean rule belief 1.00 by step six. Random experiment choice reaches about 0.89 at step ten. With 10% outcome noise, the hard learner reaches only 0.41 at step ten if it keeps testing and breaks EIG ties at random. If it stops gathering new information when EIG reaches zero, it keeps a mean belief of 0.86. Stopping preserves some wrong conclusions; continuing risks contradictions that empty the whole pool.

A soft likelihood gives the predicted outcome probability 1 minus epsilon and spreads epsilon over the other possible outcomes. With epsilon 0.1, mean rule belief reaches 0.96. Plain floor stays noiseless because the toy has no alternative outcome for it. The soft learner's assumed noise rate matches the world's here, so this result does not establish performance with unknown noise.

PoE-World and OneLife already turn program outputs into distributions for fitting. The next step is to use such uncertainty when choosing experiments as well.

### A Pool Without the Truth

Noise is only one problem. Even a clean world can disagree with every candidate. Active learning under a wrong model class has a long history, including work by Sugiyama, Sloman et al., and Tang et al. Experiment-design work also studies alternative models and tests for model error. <d-cite key="sugiyama2005misspecified,sloman2022bias,tang2026ridea,overstall2022alternative,catanach2023discrepancy"></d-cite>

Ma et al. make the closely related point that candidates can agree while the whole model class is wrong. Their system tests whether its current class needs to grow. <d-cite key="ma2026outgrow"></d-cite> In AR-BED, narrowing the hypothesis set lowers solve rate from 41.3% to 16.7%, another reminder that good choices within a pool depend on what the pool contains. <d-cite key="kriz2026arbed"></d-cite>

Try a concrete case in the demo. Choose “Missing truth”. The guide removes the true program and keeps world noise at zero. Follow the three suggested tests. The remaining program says doors are open. The real world requires a key.

Every experiment now has EIG zero. “Door without key” would expose the error, but it cannot separate the single remaining guess from itself. Run that card anyway: the pool becomes empty and the alarm fires.

Whether plain greedy EIG finds this check depends on its tie rule. Always picking the first tied card repeats plain floor and notices the missing truth in 0% of runs by step ten. Breaking ties randomly notices in 55%; random experiment choice notices in 44%. The zero is a tie-break effect. The useful point is that EIG gives the exposing test no extra credit, leaving discovery to chance.

Soft EIG avoids an empty belief, but settles near 0.75 mean rule belief when the true program is removed. A near match can get three rules right while missing the fourth. Staying able to update is not enough to establish that the pool fits the world.

## Known Fixes in the Toy

The demo combines a soft likelihood with two simple ideas from model checking. Box and later work on posterior predictive checks argue for comparing observations with what a model can explain. <d-cite key="box1980sampling,gelman1996ppc"></d-cite>

First, an alarm fires if the current best program gets at least two of the last five outcomes wrong, or if no program fits under hard checks. Second, the “EIG + check” picker changes course when every experiment has EIG below 0.2 bits. It repeats the test the best program has got wrong most often. If there are no such errors, it chooses a least-run test. Repeats give a chance to tell an isolated noisy outcome from a repeated mismatch.

With the truth removed in a clean world, adding the check rule produces an alarm by step ten in 100% of hard-check runs. Soft EIG with the alarm detects 22%; adding the check rule raises that to 52%.

False alarms change how those numbers should be read. With the truth present in a clean world, both check-based learners have zero false alarms. With 10% noise, the hard learner falsely raises the alarm in 52% of runs; the soft learner does so in 11%. Hard inconsistency cannot tell noise from a missing rule.

These thresholds were chosen by hand on this toy. They are examples, not a calibrated test for use elsewhere. Ma et al. use an anytime-valid test, designed to control errors while evidence is checked repeatedly. <d-cite key="ma2026outgrow"></d-cite> EC2 is another established approach to noisy experiment choice; the demo does not implement it. <d-cite key="golovin2010noisy"></d-cite>

## Judge World Models by Their Experiments

Prediction fit remains useful. We propose three added scores that separate finding a rule, keeping sensible beliefs under noise, and noticing a wrong pool. All three are proposals for code world model evaluation. We have tested their toy versions only.

{% include figure.liquid path="assets/img/2027-04-30-world-models-need-experiments/fig3_eval_scores.png" class="img-fluid" %}

*Figure 3. Three proposed scores, illustrated with the same toy runs as Figure 2. Panel a reads a threshold from the mean belief curve. Panel b compares rule belief after ten experiments; error bars are standard errors across the simulated runs. Panel c shows detection with the truth removed in a clean world. Black lines show false alarms in a separate condition with the truth present and 10% noise. Detection and false alarms must be read together.*

### Experiments to Identify

Count the experiments a learner chooses before its belief settles on the true rule. In the toy, the mean EIG curve reaches 0.99 at step six; random choice does not reach it by step ten. This is a threshold on an average curve, not the average of per-run identification times. A separate exhaustive hard-check test finds a worst case of six experiments with first-index ties.

A real benchmark needs a stated meaning of “settled”, plus a way to count experiments that require several actions and setup steps.

### Noise Robustness of Belief

Measure belief on the correct rule after a fixed experiment budget under stated noise levels. The toy gives 1.00 in the clean case, 0.41 for hard checks that keep testing under noise, 0.86 when they stop, and 0.96 for soft likelihoods at step ten.

Report whether noise changes the world itself or only its observations. Test noise rates the learner does not know, rather than only the matched setting used here.

### Misfit Detection Rate

Remove the true program and measure how often the learner notices. Always pair this with false alarms when the truth remains available. Otherwise an alarm that always fires would look perfect.

A close existing example is Ma et al.'s test of missing mechanisms: it reports 88% library-insufficiency detection with 5.5% false support. <d-cite key="ma2026outgrow"></d-cite> False support is that paper's measure and should not be treated as our toy's false-alarm rate. The proposal is to bring explicit model-class checks into code world model benchmarks. A hard open question is how to remove “the truth” when programs are generated, rather than chosen from a list.

### What a Method Would Need

A promising learner would keep a belief over candidate programs with a stated prior, allow noisy outcomes, check whether the pool fits, and grow that pool when needed. It would also choose plans with setup steps, since many rules cannot be tested by a single action.

Cost belongs in the score too. AR-BED reports that BED-LLM is about 61 times slower per game than its trained policy. <d-cite key="kriz2026arbed"></d-cite> Exact information calculations over large program pools may be useful for training or evaluation even when they are too costly for every live decision.

## Limits

The toy has 81 programs, independent rule slots, a uniform prior, and one-step greedy experiment choice. Its noise model is simple, and its alarm thresholds were chosen on the same toy that scores them. The failures and broad fixes are known; these curves illustrate them.

Real code world models have much larger program spaces, partial observations, and experiments with different costs. We have not run the three proposed scores on any published system. The literature map reflects the work reviewed in December 2026, includes several recent preprints, and needs another search before publication.

## Closing

The child with the bead toy chooses an action that could change what they believe. A code world model should face that test too. Judge it by the experiments it chooses, and by whether it can say, “None of my guesses fit.”
