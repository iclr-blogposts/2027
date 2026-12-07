---
layout: distill
title: A World Model Is Only as Good as Its Experiments
description: >-
  Code world models are often judged by how well they predict given data or support planning.
  Active learning and experiment design show why choosing new data also needs care, especially with noise or a wrong set of candidate programs.
  We connect these known lessons to code world models, show them in a small demo and in a small pilot where an LLM writes the candidate programs, and propose three scores for the experiments a model chooses.
  In the pilot, the true program was rarely among the LLM's guesses, and plain information gain noticed this less often than random tests.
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
  - name: Information Gain Is a Survivor Count
  - name: Two Known Failures Carried Over
  - name: Known Fixes in the Toy
  - name: A Pilot With LLM-Written Programs
  - name: Judge World Models by Their Experiments
  - name: Limits
  - name: Closing
---

## The Child Picks the Test

A child playing with an unfamiliar toy can do more than watch what happens. They can choose a test that separates possible explanations. Cook, Goodman, and Schulz found that preschoolers did this when evidence about a bead toy's causes was unclear: they chose and designed tests that could resolve the uncertainty. <d-cite key="cook2011where"></d-cite>

That is a useful standard for a world model. Can it choose what to see next? A model may explain every observation it has received while missing a rule that no one has tested.

Code world models make this question concrete. Their guesses are executable programs, so we can run several guesses on a possible experiment and ask where they disagree. Active learning and experiment design already study this kind of choice. They also explain two ways it can fail: one noisy outcome can rule out the truth, and a pool of wrong guesses can agree on every test the learner values.

The second failure is not rare when an LLM writes the guesses. In a small pilot, an LLM wrote the candidate programs for a world with six hidden rules. Only about 10% of its pools contained the true program, though most pools had every rule right somewhere. When we told the LLM to ignore one tile, so that every guess was wrong about it, plain EIG raised our misfit alarm less often than random tests (33% vs 72% of runs). Adding a simple check raised it to 100%.

This post connects those known lessons to code world models. The demo and the pilot make the connection visible. The final proposal is to score the experiments a model chooses alongside the predictions it makes.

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

*Demo. Each card shows an experiment and its exact expected information gain in bits. Start with “Find the rule”. Then choose “Missing truth” and follow the guided tests. Open “Change the assumptions” to compare EIG with the check picker and EC2. The world noise slider and soft likelihood setting control different things: what the world does and what the learner allows.*

## How Code World Models Are Judged Today

A code world model is a program, or a collection of programs, that predicts what happens after an action. Some encode exact transitions; others return distributions over outcomes.

| Method | Model | Where the data comes from | How uncertainty is represented |
|---|---|---|---|
| PoE-World | A weighted product of small expert programs | A short human demonstration, fewer than 1,000 frames | Fitted expert weights, rather than a posterior over possible program sets |
| WorldCoder | A transition and reward program repaired after counterexamples | Its own interaction, using optimism and 5% random actions | One working program at a time |
| OneLife | Laws with preconditions and effects | One Crafter-OO episode collected by a prompted LLM explorer | Fitted law weights |
| CASSANDRA | Code for exact parts and a Bayesian network for random parts | Offline trajectories | A selected program and network structure |
| PatchWorld | Executable Python repaired against counterexamples | Offline interaction logs | A fitted program |

These descriptions come from the respective papers. <d-cite key="piriyakulkij2025poeworld,tang2024worldcoder,khan2026onelife,lymperopoulos2026cassandra,bai2026patchworld"></d-cite> PoE-World and OneLife fit weights by maximum likelihood. Those weights help predict outcomes, but do not by themselves give a posterior over which full program is right.

The usual scores concern prediction or planning: game score, next-state accuracy, or the rank assigned to a true transition. Such scores are useful. But they leave open which experiments a model should choose, and how well those experiments expose a missing rule. PoE-World “does not attempt efficient exploration”, and OneLife says “exploration remains a significant bottleneck”. <d-cite key="piriyakulkij2025poeworld,khan2026onelife"></d-cite>

Some 2026 systems now steer exploration with their own model errors. OPINE-World gives priority to tests of effects that its current object types cannot explain, and Alice uses conflicts between program updates to guide exploration. Kepler and Tycho check executable models of ARC-AGI-3 games with prediction tests. <d-cite key="courtis2026opineworld,seo2026alice,wu2026kepler,lehmann2026tycho"></d-cite> As far as we found, they report task success and action counts. WorldTest and ExplorationBench score an agent after its own exploration. <d-cite key="warrier2026worldtest,zhang2026explorationbench"></d-cite> Our proposal is narrower: separate scores for the experiment choices of a program-based learner, including whether those choices reveal that its program pool is wrong.

Expected information gain, or EIG, asks how much an experiment should reduce uncertainty about a hypothesis. Its roots in Bayesian experiment design go back to Lindley. Generalized binary search and model discrimination study tests that split the remaining hypotheses or tell competing explanations apart. <d-cite key="lindley1956measure,rainforth2024modern,dasgupta2005greedy,nowak2011gbs,box1967discrimination"></d-cite> LLM work has used EIG to choose test scenes, questions, and programs. <d-cite key="piriyakulkij2024doing,choudhury2026bedllm,chari2026wild"></d-cite> Chari and Pattanaik note that information seeking can also lead belief toward regions where the LLM writes poor candidates. Other work trains the question picker. <d-cite key="nath2026echo,kriz2026arbed,mazzaccara2024learning,hartmann2026asig,auzina2026intrinsic"></d-cite> These question-game results do not yet show how to choose physical tests for a large executable world model.

{% include figure.liquid path="assets/img/2027-04-30-world-models-need-experiments/fig1_method_map.png" class="img-fluid" %}

*Figure 1. In the work reviewed here, we found no trained experimenter for LLM-written code world models. Rows describe a hypothesis; columns describe how new data is chosen. Blue labels mark code world model methods. Red labels mark related experiment-design methods. This is a search finding, not proof that none exists.*

The map also places neural and text world models with learned explorers, and work on inference over language and code, prompted exploration, and belief-based interaction. <d-cite key="sekar2020plan2explore,levy2025worldllm,ma2026outgrow,piriyakulkij2026induction,arumugam2026toward,filbry2026prompts,bae2025aws"></d-cite>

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

A hard check treats a wrong outcome as proof that a candidate is false. One noisy observation can therefore delete the true program forever. Repeating that experiment has zero EIG under the hard model: all survivors already agree on its answer.

This problem is well studied. Golovin, Krause, and Ray show failures of greedy generalized binary search with noisy observations and develop EC2 to address noisy active learning. <d-cite key="golovin2010noisy"></d-cite> It matters for code learners that use exact consistency checks. WorldCoder, for example, states that it assumes deterministic dynamics. <d-cite key="tang2024worldcoder"></d-cite>

{% include figure.liquid path="assets/img/2027-04-30-world-models-need-experiments/fig2_demo_curves_ci.png" class="img-fluid" %}

*Figure 2. Under noise, hard checks lose the correct rules while soft checks keep them, and with the truth removed a check rule makes the alarm fire most often. Toy runs over all 81 hidden worlds and 20 random seeds, giving 1,620 runs per condition and a budget of ten experiments. Panels a and b show belief on the correct value of each rule, averaged over the four rules and then over runs. This is different from posterior mass on the complete true program. Empty beliefs count as zero. Panel c shows whether the misfit alarm has fired by each step. The missing-truth conditions use a clean world. Bands are 95% bootstrap intervals over hidden worlds.*

With no noise and the truth in the pool, greedy EIG reaches mean rule belief 1.00 by step six. Random experiment choice reaches about 0.89 [0.88, 0.91] at step ten. (Brackets give 95% bootstrap intervals over hidden worlds.) With 10% outcome noise, the hard learner reaches only 0.41 [0.39, 0.43] at step ten if it keeps testing and breaks EIG ties at random. If it stops gathering new information when EIG reaches zero, it keeps a mean belief of 0.86 [0.85, 0.88]. Stopping preserves some wrong conclusions; continuing risks contradictions that empty the whole pool.

A soft likelihood gives the predicted outcome probability 1 minus epsilon and spreads epsilon over the other possible outcomes. With epsilon 0.1, mean rule belief reaches 0.96 [0.95, 0.96]. Plain floor stays noiseless because the toy has no alternative outcome for it.

The soft learner does not need the exact noise rate. We tried 20 pairs of assumed noise (0.02 to 0.3) and world noise (0 to 0.2). With the EIG + check picker, mean rule belief at step ten stays between 0.79 and 0.99, while hard checks fall to 0.19 [0.17, 0.21] at 20% noise (Figure 3). The full program is harder: at 20% world noise, the top program is right in only 27% to 61% of soft runs. In this toy, assuming too much noise costs more than assuming too little.

{% include figure.liquid path="assets/img/2027-04-30-world-models-need-experiments/fig4_noise_mismatch.png" class="img-fluid" %}

*Figure 3. Soft checks keep belief when the assumed noise rate is wrong, but false alarms grow with the world's noise. Small toy, EIG + check picker, step ten, 81 worlds and 20 seeds per cell. Rows give the learner's assumed error rate; boxed cells mark where it equals the world noise. Panel a shows mean belief on the correct rule. Panel b shows false alarms with the truth in the pool. Panel c shows how often the alarm fires with the truth removed.*

PoE-World and OneLife already turn program outputs into distributions for fitting. The next step is to use such uncertainty when choosing experiments as well.

Noise is only one problem. Even a clean world can disagree with every candidate. Active learning under a wrong model class has a long history, including work by Sugiyama, Sloman et al., and Tang et al. Experiment-design work also studies alternative models and tests for model error. <d-cite key="sugiyama2005misspecified,sloman2022bias,tang2026ridea,overstall2022alternative,catanach2023discrepancy"></d-cite>

Ma et al. make the closely related point that candidates can agree while the whole model class is wrong. Their system tests whether its current class needs to grow. <d-cite key="ma2026outgrow"></d-cite> In AR-BED, narrowing the hypothesis set lowers solve rate from 41.3% to 16.7%, another reminder that good choices within a pool depend on what the pool contains. <d-cite key="kriz2026arbed"></d-cite>

Try a concrete case in the demo. Choose “Missing truth”. The guide removes the true program and keeps world noise at zero. Follow the three suggested tests. The remaining program says doors are open. The real world requires a key.

Every experiment now has EIG zero. “Door without key” would expose the error, but it cannot separate the single remaining guess from itself. Run that card anyway: the pool becomes empty and the alarm fires.

Whether plain greedy EIG finds this check depends on its tie rule. Always picking the first tied card repeats plain floor and notices the missing truth in 0% of runs by step ten. Breaking ties randomly notices in 55% [52, 59]; random experiment choice notices in 44% [40, 48]. The zero is a tie-break effect. The useful point is that EIG gives the exposing test no extra credit, leaving discovery to chance.

Soft EIG avoids an empty belief, but settles near 0.75 mean rule belief when the true program is removed. A near match can get three rules right while missing the fourth. Staying able to update is not enough to establish that the pool fits the world.

## Known Fixes in the Toy

The demo combines a soft likelihood with two simple ideas from model checking. Box and later work on posterior predictive checks argue for comparing observations with what a model can explain. <d-cite key="box1980sampling,gelman1996ppc"></d-cite>

First, an alarm fires if the current best program gets at least two of the last five outcomes wrong, or if no program fits under hard checks. Second, the “EIG + check” picker changes course when every experiment has EIG below 0.2 bits. It repeats the test the best program has got wrong most often. If there are no such errors, it chooses a least-run test. Repeats give a chance to tell an isolated noisy outcome from a repeated mismatch.

With the truth removed in a clean world, adding the check rule produces an alarm by step ten in 100% of hard-check runs. Soft EIG with the alarm detects 22% [14, 31]; adding the check rule raises that to 52% [45, 59].

False alarms change how those numbers should be read. With the truth present in a clean world, both check-based learners have zero false alarms. With 10% noise, the hard learner falsely raises the alarm in 52% of runs; the soft learner does so in 11%. Hard inconsistency cannot tell noise from a missing rule.

The two-of-five rule was chosen by hand. We also set the threshold on 40 hidden worlds and tested it on the other 41, with new seeds. A 5% false-alarm target then holds on the new worlds (0% to 7%). But detection at that rate falls fast with noise: 82% [73, 90] in a clean world, 54% [45, 62] at 5% noise, 30% [24, 35] at 10%, and 15% [12, 19] at 20% (Figure 4). A threshold also holds only at the noise level it was set on. For a running surprise score, a threshold set at 5% noise gave 36% [33, 39] false alarms in a world with 20% noise. Ma et al. use an anytime-valid test, designed to control errors while evidence is checked repeatedly. <d-cite key="ma2026outgrow"></d-cite>

{% include figure.liquid path="assets/img/2027-04-30-world-models-need-experiments/fig6_alarm_roc.png" class="img-fluid" %}

*Figure 4. A calibrated alarm keeps false alarms near 5% on new worlds, but it catches a missing truth less often as noise rises. Small toy, soft learner with epsilon 0.1. Panel a shows detection against false alarms for every threshold of the EIG + check learner at four noise levels; open circles mark the hand-picked two-of-five rule. Panel b shows detection (dots, 95% intervals) and false alarms (black dashes) on held-out worlds and seeds, with the threshold set for 5% false alarms on other worlds. 81 worlds and 40 seeds per arm.*

EC2 is another established approach to noisy experiment choice. The demo now includes it as a third picker. In the toy its belief matches greedy EIG (0.96 [0.95, 0.96] for both at 10% noise). With hard checks it empties the pool about as often as EIG (55% vs 57% of runs at 10% noise). Its misfit detection depends on the threshold. With the two-of-five rule at 10% noise, EC2 notices a missing truth more often than EIG (47% [41, 52] vs 31% [26, 37]). With a threshold set for 5% false alarms, it notices less often (13% [10, 16] vs 19% [14, 24]). <d-cite key="golovin2010noisy"></d-cite>

We also built a larger toy with 729 programs. It has six rules that interact (a key tile opens doors, water lets the agent pass fire), and its tests are plans of one to three presses. Some programs act the same on every test, so here the truth is the group of programs that act like the true one. The noise pattern holds: at 10% noise, hard checks that keep testing reach 0.22 [0.20, 0.23] belief on that group, while soft checks reach 1.00 [1.00, 1.00]. But the simple check rule is weaker there. With hard checks in a clean world, it notices a missing truth in 72% [70, 75] of runs, not 100%. Only about 7% of tests expose the wrong program, and the rule does not search for them. Over 15 tests at 10% noise, the two-of-five alarm also fires falsely in 28% to 29% of soft runs.

## A Pilot With LLM-Written Programs

The toys list every candidate by hand. In practice an LLM writes them. We ran a small pilot to see whether the toy's patterns hold then. The world is a one-row strip with six hidden tiles: ice, mud, fire, door, a conveyor, and a gem, each with three possible rules. A fixed menu of 16 one- and two-tile tests tells all 729 worlds apart. gpt-oss-120b saw five clean observations, none with the conveyor, and wrote 24 programs per pool. We used 24 worlds and 3 seeds each, for 144 pools and 3,456 programs. The learner, pickers, alarm and check rule are copied from the toy, not tuned again. Brackets give 95% intervals that resample worlds.

The true program was rarely in the pool. Only 10% [1, 20] of pools as written contained it (7 of 72), though 88% [78, 94] had each tile's rule right in some program. The right rules rarely sat in the same program, and the LLM often guessed two-tile effects wrong. So a missing truth is the normal case here. Part of this gap is ours: we chose the two-tile rules, and five observations do not pin them down. Hard checks emptied the pool in 75% [66, 84] of clean runs, because the truth was usually absent. Noise is not needed to break them.

To test the alarm with a rule we know is missing, we also told the LLM to treat the conveyor like floor. Every program in the pool is then wrong about it. Plain EIG raised the alarm in 33% [21, 46] of clean runs, less often than random choice at 72% [65, 79]. The pool agrees on the conveyor, so EIG avoids the test that would expose it. EIG + check raised the alarm in 100% [99, 100]. On pools as written, EIG did better than random (48% vs 34%), because rival programs disagree on part of what is missing, and EIG + check reached 94% [90, 97]. With the true program added by hand, false alarms were 0% in a clean world. At 10% noise they were 18% [16, 21] for EIG + check and 21% [19, 23] for EIG, against 62% for hard checks.

With the true program added, the other two scores also follow the toy. With soft checks, EIG reached belief 0.9 on it by step ten in 100% of clean runs, against 71% [65, 77] for random choice. At 10% noise, soft checks kept belief 1.00 [0.99, 1.00] on the true program, while hard checks fell to 0.38 [0.34, 0.41] and emptied the pool in 61% of runs.

{% include figure.liquid path="assets/img/2027-04-30-world-models-need-experiments/fig_real_llm_scores.png" class="img-fluid" %}

*Figure 5. With LLM-written pools, plain EIG notices a missing rule less often than random choice, and the check rule fixes this. Pilot with gpt-oss-120b, 24 worlds and 3 seeds, 720 runs per bar (650 for pools as written with the truth absent). Panel a shows the share of runs with belief at least 0.9 on the true program, after adding it to the pool by hand, in a clean world with soft checks. Panel b shows belief on the true program at step ten. Panel c shows how often the alarm fired by step ten with soft checks in a clean world; hatched bars show false alarms with the true program added and 10% noise. Bars and bands are 95% intervals over worlds.*

## Judge World Models by Their Experiments

Prediction fit remains useful. We propose three added scores that separate finding a rule, keeping sensible beliefs under noise, and noticing a wrong pool. All three are proposals for code world model evaluation. We have tested them on the toys and the small pilot only.

{% include figure.liquid path="assets/img/2027-04-30-world-models-need-experiments/fig3_eval_scores_ci.png" class="img-fluid" %}

*Figure 6. The three proposed scores separate the learners in the small toy. Same toy runs as Figure 2. Panel a shows the share of runs whose top program is the true one from that step on. Panel b compares rule belief after ten experiments. Panel c shows detection with the truth removed in a clean world. Black lines show false alarms in a separate condition with the truth present and 10% noise. Detection and false alarms must be read together. Error bars are 95% bootstrap intervals over the 81 hidden worlds.*

**Experiments to identify.** Count the experiments a learner chooses before its belief settles on the true program. In the toy, greedy EIG puts the true program on top for good after a median of 4 experiments [4, 5], and in every run by step six. Random choice does so in only 44% [40, 48] of runs by step ten. With soft checks and 10% noise, the median is 6 [6, 6]. A separate exhaustive hard-check test finds a worst case of six experiments with first-index ties. A real benchmark needs a stated meaning of “settled”, plus a way to count experiments that require several actions and setup steps.

**Noise robustness of belief.** Measure belief on the correct rule after a fixed experiment budget under stated noise levels. The toy gives 1.00 in the clean case, 0.41 for hard checks that keep testing under noise, 0.86 when they stop, and 0.96 for soft likelihoods at step ten. Report whether noise changes the world itself or only its observations. Test noise rates the learner does not know, as in Figure 3.

**Misfit detection rate.** Remove the true program and measure how often the learner notices. Always pair this with false alarms when the truth remains available. Otherwise an alarm that always fires would look perfect. Better still, report the whole curve of detection against false alarms at the noise level tested (Figure 4), since one threshold does not carry over to other noise levels.

A close existing example is Ma et al.'s test of missing mechanisms: it reports 88% library-insufficiency detection with 5.5% false support. <d-cite key="ma2026outgrow"></d-cite> False support is that paper's measure and should not be treated as our toy's false-alarm rate. The proposal is to bring explicit model-class checks into code world model benchmarks. A hard open question is how to remove “the truth” when programs are generated, rather than chosen from a list. The pilot used one simple way: tell the LLM to ignore one rule.

**What a method would need.** A promising learner would keep a belief over candidate programs with a stated prior, allow noisy outcomes, check whether the pool fits, and grow that pool when needed. It would also choose plans with setup steps, since many rules cannot be tested by a single action. In the larger toy, greedy EIG limited to one-press tests puts the true program (or one that acts the same) on top in only 60% [57, 64] of clean runs, against 100% with plans. Its check step should search for the test that exposes a wrong program. Systems that already steer exploration by model error, such as OPINE-World and Alice, could report these scores directly. <d-cite key="courtis2026opineworld,seo2026alice"></d-cite>

Cost belongs in the score too. AR-BED reports that BED-LLM is about 61 times slower per game than its trained policy. <d-cite key="kriz2026arbed"></d-cite> Exact information calculations over large program pools may be useful for training or evaluation even when they are too costly for every live decision.

| Score | What it measures | Pair it with | Small toy | LLM pilot |
|---|---|---|---|---|
| Experiments to identify | Tests until the true program stays on top | The noise level | EIG: median 4 tests, all runs by step 6. Random: 44% of runs by step 10 | EIG: 100% of runs by step 10. Random: 71% |
| Noise robustness of belief | Belief on the truth after ten tests | Assumed and real noise | 10% noise: soft 0.96, hard 0.41 | 10% noise: soft 1.00, hard 0.38 |
| Misfit detection rate | Alarm rate with the truth removed | False alarms with the truth present | Soft EIG + check: 52%, with 11% false alarms at 10% noise | Ignore one tile: EIG 33%, random 72%, EIG + check 100%, with 18% false alarms at 10% noise |

*The toy measures belief on each rule; the pilot measures belief on the full true program. Pilot values for the first two scores use pools with the true program added by hand.*

## Limits

The small toy has 81 programs, independent rule slots, a uniform prior, and one-step greedy experiment choice. The larger toy adds 729 programs, rules that interact, and plans of up to three presses, but it is still a toy. The noise model is simple. The alarm thresholds were set on held-out worlds of the same toy, and they hold only at the noise level used to set them. The failures and broad fixes are known; these curves illustrate them.

Real code world models have much larger program spaces, partial observations, and experiments with different costs. We ran the three proposed scores on a small LLM-written pilot, not on a published system. The pilot uses one LLM, one prompt, and one world family that we designed. Its experiments come from a fixed menu of one or two moves, and its alarm and check rule were copied from the toy, not calibrated. The literature map reflects the work reviewed in December 2026 and includes several recent preprints.

## Closing

The child with the bead toy chooses an action that could change what they believe. A code world model should face that test too. Judge it by the experiments it chooses, and by whether it can say, “None of my guesses fit.”
