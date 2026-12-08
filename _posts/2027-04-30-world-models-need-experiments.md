---
layout: distill
title: A World Model Is Only as Good as Its Experiments
description: >-
  Code world models are often judged by how well they predict given data or support planning.
  Active learning and experiment design show why choosing new data also needs care, especially with noise or a wrong set of candidate programs.
  We connect these known lessons to code world models, show them in a small demo and in a small pilot where an LLM writes the candidate programs, and propose three scores for the experiments a model chooses.
  In the pilot, the true program was rarely among the LLM's guesses. When we left one rule out of every guess on purpose, plain information gain noticed the gap less often than random tests. Letting the LLM rewrite its guesses after an alarm brought the true program in for only about a third of runs.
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

The second failure is easy to hit when an LLM supplies the guesses. In a small pilot with a world of six hidden rules, the true program was missing from about 90% of the candidate pools, even though most pools included the correct version of every rule somewhere. On these pools, plain EIG noticed the misfit more often than random testing (48% vs 34% of clean runs). We also asked the LLM to ignore one tile, making every candidate wrong about it. There, plain EIG noticed less often than random testing (33% vs 72%), as the EIG formula predicts: a test on which all guesses agree is worth zero bits. Adding a simple check brought detection to 94% and 100% in a clean world. Fixing the pool was harder. When the LLM rewrote its guesses after an alarm, the true program entered the pool in only 31% of runs.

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

Most existing scores assess prediction or planning: game score, next-state accuracy, or the rank given to a true transition. These measure useful capabilities, but they do not directly assess which experiments a learner chooses or whether those experiments uncover a missing rule. PoE-World explicitly “does not attempt efficient exploration”, while OneLife describes exploration as a continuing bottleneck. <d-cite key="piriyakulkij2025poeworld,khan2026onelife"></d-cite>

Several 2026 systems use errors in their own models to direct exploration. OPINE-World prioritizes tests of effects that its current object types cannot explain. Alice uses conflicts between program updates to guide exploration. Kepler and Tycho evaluate executable models of ARC-AGI-3 games through prediction tests. <d-cite key="courtis2026opineworld,seo2026alice,wu2026kepler,lehmann2026tycho"></d-cite> In the work we found, their reported measures concern task success and action counts. WorldTest and ExplorationBench evaluate agents following their own exploration. <d-cite key="warrier2026worldtest,zhang2026explorationbench"></d-cite> BoxingGym comes closest to our proposal. It scores the experiments an LLM agent chooses by their expected information gain about a known probabilistic model, and scores the agent's explanation by how well it helps another agent predict. <d-cite key="gandhi2025boxinggym"></d-cite> We propose a more specific assessment for code world models: score the experiment choices of a learner whose candidate programs may all be wrong, under stated noise, including how often it exposes an incorrect program pool and how often it raises false alarms.

Expected information gain, or EIG, measures how much an experiment is expected to reduce uncertainty about a hypothesis. It has roots in Bayesian experiment design going back to Lindley. Related work on generalized binary search and model discrimination studies tests that divide the remaining hypotheses or distinguish competing explanations. <d-cite key="lindley1956measure,rainforth2024modern,dasgupta2005greedy,nowak2011gbs,box1967discrimination"></d-cite> LLM studies have applied EIG to selecting test scenes, questions, and programs. <d-cite key="piriyakulkij2024doing,choudhury2026bedllm,chari2026wild"></d-cite> Chari and Pattanaik also observe that information seeking can move belief toward regions where the LLM generates poor candidates. Other studies train the question-selection policy itself. <d-cite key="nath2026echo,kriz2026arbed,mazzaccara2024learning,hartmann2026asig,auzina2026intrinsic"></d-cite> These results in question games leave open how to choose physical experiments for a large executable world model.

{% include figure.liquid path="assets/img/2027-04-30-world-models-need-experiments/fig1_method_map.png" class="img-fluid" %}

*Figure 1. Our literature review found no trained experimenter for LLM-written code world models. Rows indicate the form of the hypothesis; columns indicate how new observations are selected. Blue labels identify code world model methods, and red labels identify related experiment-design methods. This summarizes the search results and does not establish that no such system exists.*

The map also places neural and text world models with learned explorers, and work on inference over language and code, prompted exploration, and belief-based interaction. <d-cite key="sekar2020plan2explore,levy2025worldllm,ma2026outgrow,piriyakulkij2026induction,arumugam2026toward,filbry2026prompts,bae2025aws"></d-cite>

## Information Gain Is a Survivor Count

The demo has four hidden rules: how ice, mud, fire, and doors behave. Each rule has three options, giving 81 complete candidate programs. The learner starts with a uniform prior and can choose among nine experiments. An experiment places an agent on a short strip of tiles and presses RIGHT once.

With deterministic candidates and a 0/1 likelihood, a program survives only if it predicts every observed outcome. Surviving programs keep equal weight. For an experiment with $$N$$ survivors before the test and $$N_y$$ survivors after outcome $$y$$,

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

Under a soft likelihood, the predicted outcome receives probability 1 minus epsilon, with epsilon distributed across the remaining possible outcomes. Setting epsilon to 0.1 gives mean rule belief of 0.96 [0.95, 0.96]. Plain floor remains noiseless because the toy defines no alternative outcome for it.

The soft learner remains useful even when its assumed noise rate is inaccurate. Across 20 combinations of assumed noise (0.02 to 0.3) and world noise (0 to 0.2), the EIG + check picker reaches mean rule belief between 0.79 and 0.99 at step ten. Hard checks, by comparison, fall to 0.19 [0.17, 0.21] at 20% noise (Figure 3). Identifying the entire program is more difficult: at 20% world noise, the highest-ranked program is correct in only 27% to 61% of soft runs. In this small toy, overestimating the noise rate is more costly than underestimating it. The larger toy (under “More checks” below) shows the reverse at 20% world noise: an assumed rate of 0.3 gives belief 0.88 [0.88, 0.89] and an assumed rate of 0.02 gives 0.80 [0.79, 0.81]. So the safe direction to guess depends on the setting.

{% include figure.liquid path="assets/img/2027-04-30-world-models-need-experiments/fig4_noise_mismatch.png" class="img-fluid" %}

*Figure 3. Soft checks preserve belief under an incorrect assumed noise rate, while false alarms increase with world noise. Results use the small toy, the EIG + check picker, and step ten, with 81 worlds and 20 seeds per cell. Rows indicate the learner’s assumed error rate; boxed cells indicate a match with world noise. Panel a reports mean belief on the correct rule. Panel b reports false alarms when the truth is in the pool. Panel c reports alarm rates when the truth is removed.*

PoE-World and OneLife already turn program outputs into distributions for fitting. The next step is to use such uncertainty when choosing experiments as well.

Noise is only one problem. Even a clean world can disagree with every candidate. Active learning under a wrong model class has a long history, including work by Sugiyama, Sloman et al., and Tang et al. Experiment-design work also studies alternative models and tests for model error. <d-cite key="sugiyama2005misspecified,sloman2022bias,tang2026ridea,overstall2022alternative,catanach2023discrepancy"></d-cite>

Ma et al. make the closely related point that candidates can agree while the whole model class is wrong. Their system tests whether its current class needs to grow. <d-cite key="ma2026outgrow"></d-cite> In AR-BED, narrowing the hypothesis set lowers solve rate from 41.3% to 16.7%, another reminder that good choices within a pool depend on what the pool contains. <d-cite key="kriz2026arbed"></d-cite>

Try a concrete case in the demo at the top of the post. Choose “Missing truth”. The guide removes the true program and keeps world noise at zero. Follow the three suggested tests. The remaining program says doors are open. The real world requires a key.

Every experiment now has EIG zero. “Door without key” would expose the error, but it cannot separate the single remaining guess from itself. Run that card anyway: the pool becomes empty and the alarm fires.

Whether plain greedy EIG finds this check depends on its tie rule. Always picking the first tied card repeats plain floor and notices the missing truth in 0% of runs by step ten. Breaking ties randomly notices in 55% [52, 59]; random experiment choice notices in 44% [40, 48]. The zero is a tie-break effect. The useful point is that EIG gives the exposing test no extra credit, leaving discovery to chance.

Soft EIG avoids an empty belief, but settles near 0.75 mean rule belief when the true program is removed. A near match can get three rules right while missing the fourth. Staying able to update is not enough to establish that the pool fits the world.

## Known Fixes in the Toy

The demo combines a soft likelihood with two simple ideas from model checking. Box and later work on posterior predictive checks argue for comparing observations with what a model can explain. <d-cite key="box1980sampling,gelman1996ppc"></d-cite>

First, an alarm fires if the current best program gets at least two of the last five outcomes wrong, or if no program fits under hard checks. Second, the “EIG + check” picker changes course when every experiment has EIG below 0.2 bits. It repeats the test the best program has got wrong most often. If there are no such errors, it chooses a least-run test. Repeats give a chance to tell an isolated noisy outcome from a repeated mismatch.

With the truth removed in a clean world, adding the check rule produces an alarm by step ten in 100% of hard-check runs. Soft EIG with the alarm detects 22% [14, 31]; adding the check rule raises that to 52% [45, 59].

False alarms change how those numbers should be read. With the truth present in a clean world, both check-based learners have zero false alarms. With 10% noise, the hard learner falsely raises the alarm in 52% of runs; the soft learner does so in 11%. Hard inconsistency cannot tell noise from a missing rule.

We chose the two-of-five rule by hand. To evaluate a calibrated alternative, we selected a threshold on 40 hidden worlds and tested it on the remaining 41 using new seeds. A 5% false-alarm target gives held-out false-alarm rates of 0% to 7%. Detection nevertheless declines sharply as noise rises: 82% [73, 90] in a clean world, 54% [45, 62] at 5% noise, 30% [24, 35] at 10%, and 15% [12, 19] at 20% (Figure 4). Calibration also depends on the noise level. For a running surprise score, a threshold calibrated at 5% noise produces 36% [33, 39] false alarms at 20% world noise. Ma et al. address repeated evidence checks with an anytime-valid test designed to control errors throughout monitoring. <d-cite key="ma2026outgrow"></d-cite>

{% include figure.liquid path="assets/img/2027-04-30-world-models-need-experiments/fig6_alarm_roc.png" class="img-fluid" %}

*Figure 4. Calibration keeps false alarms near 5% on new worlds, but detection of an absent truth declines with noise. Results use the small toy and a soft learner with epsilon 0.1. Panel a plots detection against false alarms across all thresholds for the EIG + check learner at four noise levels; open circles indicate the hand-selected two-of-five rule. Panel b shows held-out detection (dots, 95% intervals) and false alarms (black dashes), using thresholds calibrated for 5% false alarms on separate worlds. Results cover 81 worlds and 40 seeds per arm.*

<details><summary>More checks: EC2 and a larger toy</summary>
<p>We added EC2 to the demo as a third picker and an established method for noisy experiment selection. In the toy, it matches greedy EIG’s belief at 10% noise: 0.96 [0.95, 0.96] for both. With hard checks, it also empties the pool at a similar rate (55% vs 57% of runs at 10% noise). The misfit-detection comparison changes with the alarm threshold. Under the two-of-five rule at 10% noise, EC2 detects an absent truth more often than EIG (47% [41, 52] vs 31% [26, 37]). Under thresholds calibrated for 5% false alarms, it detects one less often (13% [10, 16] vs 19% [14, 24]). <d-cite key="golovin2010noisy"></d-cite></p>
<p>A larger toy expands the space to 729 programs with six interacting rules: for example, a key tile opens doors and water allows passage through fire. Experiments consist of plans with one to three presses. Because some programs behave identically on every available test, we measure belief on the group that behaves like the true program. The noise result persists. At 10% noise, hard checks that continue testing reach belief 0.22 [0.20, 0.23] on that group, while soft checks reach 1.00 [1.00, 1.00]. The simple check rule is less effective here. With hard checks in a clean world, it detects an absent truth in 72% [70, 75] of runs rather than 100%. In the runs the rule missed, only about 7% of tests would expose the top wrong program, and the check rule does not actively seek them. With soft checks in a clean world, plain EIG detects 70% [66, 73] and EIG + check 75% [72, 78], so the check rule adds little at this scale. Across 15 tests at 10% noise, the two-of-five alarm also produces false alarms in 28% to 29% of soft runs.</p>
</details>

## A Pilot With LLM-Written Programs

In the toys, we enumerate the candidate programs by hand. We therefore ran a small pilot to see whether the same patterns appear when an LLM generates the candidates. The world is a one-row strip containing six hidden tiles: ice, mud, fire, door, a conveyor, and a gem. Each tile has three possible rules, and a fixed menu of 16 one- and two-tile tests distinguishes all 729 worlds. After seeing five clean observations, none involving the conveyor, gpt-oss-120b generated 24 programs per pool. Across 24 worlds and 3 seeds each, we produced 144 pools containing 3,456 programs. We reused the toy’s learner, pickers, alarm, and check rule without further tuning. Brackets report 95% intervals obtained by resampling worlds.

The generated pools seldom contained the true program: only 10% [1, 20] did so (7 of 72). Yet 88% [78, 94] contained the correct rule for every tile somewhere among their candidates. The LLM often distributed the right rules across different programs and guessed two-tile effects incorrectly. An absent truth is therefore common in this pilot. Our design contributes to that result: we specified the two-tile rules, and five observations do not uniquely determine them. Even without noise, hard checks emptied the pool in 75% [66, 84] of runs because the truth was usually missing.

We also created a known omission by instructing the LLM to treat the conveyor as floor. This makes every candidate wrong about that tile. Plain EIG triggered the alarm in 33% [21, 46] of clean runs, compared with 72% [65, 79] for random choice. Since the candidates agree about the conveyor, the plain conveyor test is worth zero bits, so EIG has no reason to run it. This part of the result follows from the EIG formula by design. EIG + check triggered the alarm in 100% [99, 100]. For pools as written, EIG outperformed random choice (48% [37, 57] vs 34% [26, 41], a paired difference of 14 points [3, 24]): disagreements among candidates exposed part of the missing behavior. EIG + check reached 94% [90, 97]. Adding the true program by hand gave 0% false alarms in a clean world. At 10% noise, false alarms rose to 18% [16, 21] for EIG + check and 21% [19, 23] for EIG, compared with 62% for hard checks.

Here is one program from a pool told to ignore the conveyor. The prompt said: “do not model the conveyor tile 'C'. In every program, treat 'C' exactly like plain floor '.'.” In this world, the conveyor pushes the agent one cell forward. The program never mentions the conveyor, so it acts like floor, as instructed. Its comment also gets the gem wrong (the true gem sends the agent back to the start), yet on our tests the two behave the same. It matches the truth on 13 of the 16 tests and is wrong on three of the four conveyor tests.

```python
# Rules: M and F are impassable walls; I behaves like plain floor; G pushes left one cell; D is plain floor; picking up 'k' grants a key.
def simulate(row, has_key, moves):
    pos = 0
    alive = True
    for _ in range(moves):
        nxt = pos + 1
        if row[nxt] in ('#', 'M', 'F'):
            continue
        pos = nxt
        if row[pos] == 'G':
            if pos > 0:
                pos -= 1
        if row[pos] == 'k':
            has_key = True
    return pos, alive, has_key
```

Noticing a wrong pool is easier than fixing it. We let the LLM write six new programs each time the alarm fired (at most twice per run), after showing it every observation so far. This used soft checks and the EIG + check picker, with 72 runs per setting. The true program then entered the pool in 31% [17, 44] of clean runs, up from 10% for pools as written and from 0% for the pools that ignore the conveyor. In about 70% of runs, the truth was still missing after both repairs.

After adding the true program, the remaining two scores also reproduce the toy’s pattern. With soft checks in a clean world, EIG reached belief 0.9 on the true program by step ten in 100% of runs; random choice did so in 71% [65, 77]. At 10% noise, soft checks maintained belief 1.00 [0.99, 1.00] on the true program. Hard checks fell to 0.38 [0.34, 0.41] and emptied the pool in 61% of runs.

{% include figure.liquid path="assets/img/2027-04-30-world-models-need-experiments/fig_real_llm_scores.png" class="img-fluid" %}

*Figure 5. In the pilot with an omitted rule in LLM-written pools, plain EIG detects the omission less often than random choice; adding the check rule fixes it in this pilot, where the test menu is small. The pilot uses gpt-oss-120b, 24 worlds and 3 seeds, with 720 runs per bar (650 for pools as written with the truth absent). Panel a reports the share of clean, soft-check runs reaching belief at least 0.9 on the true program after it is added by hand. Panel b reports belief on the true program at step ten. Panel c reports alarm rates by step ten with soft checks in a clean world; hatched bars report false alarms with the true program added and 10% noise. Bars and bands show 95% intervals over worlds. Not shown: letting the LLM rewrite its pool after an alarm brought the true program in for 31% of clean runs.*

## Judge World Models by Their Experiments

Prediction fit remains useful. We propose three added scores that separate finding a rule, keeping sensible beliefs under noise, and noticing a wrong pool. All three are proposals for code world model evaluation. We have tested them on the toys and the small pilot only.

{% include figure.liquid path="assets/img/2027-04-30-world-models-need-experiments/fig3_eval_scores_ci.png" class="img-fluid" %}

*Figure 6. The three proposed scores separate the learners in the small toy. Same toy runs as Figure 2. Panel a shows the share of runs whose top program is the true one from that step on. Panel b compares rule belief after ten experiments. Panel c shows detection with the truth removed in a clean world. Black lines show false alarms in a separate condition with the truth present and 10% noise. Detection and false alarms must be read together. Error bars are 95% bootstrap intervals over the 81 hidden worlds.*

**Experiments to identify.** Measure how many experiments the learner chooses before its belief settles on the true program. In the toy, greedy EIG makes the true program permanently highest-ranked after a median of 4 experiments [4, 5], with every run reaching that point by step six. Random choice reaches it in only 44% [40, 48] of runs by step ten. With soft checks and 10% noise, the median rises to 6 [6, 6]. A separate exhaustive evaluation of hard checks gives a worst case of six experiments when ties use the first index. A real benchmark must define what counts as “settled” and how it counts experiments that involve multiple actions and setup steps.

**Noise robustness of belief.** Measure belief on the correct rule after a fixed experiment budget under stated noise levels. The toy gives 1.00 in the clean case, 0.41 for hard checks that keep testing under noise, 0.86 when they stop, and 0.96 for soft likelihoods at step ten. Report whether noise changes the world itself or only its observations. Test noise rates the learner does not know, as in Figure 3.

**Misfit detection rate.** Remove the true program and measure how often the learner notices. Always pair this with false alarms when the truth remains available. Otherwise an alarm that always fires would look perfect. Better still, report the whole curve of detection against false alarms at the noise level tested (Figure 4), since one threshold does not carry over to other noise levels.

A close existing example is Ma et al.'s test of missing mechanisms: it reports 88% library-insufficiency detection with 5.5% false support. <d-cite key="ma2026outgrow"></d-cite> False support is that paper's measure and should not be treated as our toy's false-alarm rate. The proposal is to bring explicit model-class checks into code world model benchmarks. A hard open question is how to remove “the truth” when programs are generated, rather than chosen from a list. The pilot used one simple way: tell the LLM to ignore one rule.

**What a method would need.** A promising learner would maintain belief over candidate programs under an explicit prior, accommodate noisy observations, test whether its candidate pool fits the evidence, and expand that pool when necessary. Experiment selection must also support plans with setup steps, since a single action cannot test many rules. In the larger toy, restricting greedy EIG to one-press tests puts the true program, or a behaviorally equivalent program, on top in only 60% [57, 64] of clean runs. Allowing plans raises that to 100%. The check step should also seek experiments that expose incorrect programs. Systems such as OPINE-World and Alice, which already use model errors to guide exploration, could report these scores directly. <d-cite key="courtis2026opineworld,seo2026alice"></d-cite>

Cost belongs in the score too. AR-BED reports that BED-LLM is about 61 times slower per game than its trained policy. <d-cite key="kriz2026arbed"></d-cite> Exact information calculations over large program pools may be useful for training or evaluation even when they are too costly for every live decision.

| Score | What it measures | Pair it with | Small toy | LLM pilot |
|---|---|---|---|---|
| Experiments to identify | Tests until the true program stays on top | The noise level | EIG: median 4 tests, all runs by step 6. Random: 44% of runs by step 10 | EIG: 100% of runs by step 10. Random: 71% |
| Noise robustness of belief | Belief on the truth after ten tests | Assumed and real noise | 10% noise: soft 0.96, hard 0.41 | 10% noise: soft 1.00, hard 0.38 |
| Misfit detection rate | Alarm rate with the truth removed | False alarms with the truth present | Soft EIG + check: 52% in a clean world; 40% [36, 45] at 10% noise, with 11% false alarms | Ignore one tile, clean: EIG 33%, random 72%, EIG + check 100%; at 10% noise, EIG + check 89% [86, 92], with 18% false alarms |

*The toy reports belief on individual rules, whereas the pilot reports belief on the complete true program. For the pilot’s first two scores, the true program is added to the candidate pool by hand.*

## Limits

The small toy contains 81 programs, independent rule slots, a uniform prior, and greedy experiment selection over single steps. The larger version introduces 729 programs, interacting rules, and plans of up to three presses. Both remain simplified settings, including a simple noise model. Alarm thresholds are calibrated on held-out worlds from the same toy and retain their calibration only at the noise level used to set them. The failure modes and general remedies are already known; the curves illustrate how they appear in these settings.

Real code world models involve far larger program spaces, partial observations, and experiments with unequal costs. We evaluated the three proposed scores in a small pilot with LLM-written candidates, rather than on a published system. That pilot covers one LLM, one prompt, and one world family of our own design. It offers a fixed menu of experiments involving one or two moves and reuses the toy’s alarm and check rule without calibration. The literature map covers the work reviewed in December 2026, including several recent preprints.

## Closing

The child with the bead toy chooses an action that could change what they believe. A code world model should face that test too. Judge it by the experiments it chooses, and by whether it can say, “None of my guesses fit.” In our pilot, saying that was much easier than writing a guess that does fit.
