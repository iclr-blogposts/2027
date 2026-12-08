---
layout: distill
title: Why World Models Need Causality
description: Accurate predictions can still lead to bad decisions, because choosing an action means asking what that action would change; causal reasoning helps establish which answers follow from the evidence. This post connects world models that predict pixels, features, or rewards through a common framework grounded in causal theory, explaining what makes their knowledge transferable across tasks and environments. Worked tabletop examples, with reproducible code, illustrate which action effects and counterfactuals the evidence and assumptions support, what representations must preserve when a task changes, and when learned components can be reused.
date: 2027-04-30
future: true
authors:
  - name: Anonymous
bibliography: 2027-04-30-why-world-models-need-causality.bib
toc:
  - name: World models through a causal lens
    subsections:
      - name: What representations must retain
      - name: World model families and learning objectives
      - name: Causal methods for world models
  - name: A common framework for world models
    subsections:
      - name: Components and interface assumptions
      - name: Computational worked examples
  - name: Causal questions and evidence
    subsections:
      - name: Representation equivalence and learning
      - name: "Interventions: identifying action effects"
      - name: "Counterfactuals: another action, same episode"
  - name: From causal identification to modular reuse
    subsections:
      - name: Aligning encoders and dynamics
      - name: What component alignment preserves
  - name: Evaluating and building causal world models
    subsections:
      - name: Evaluating the intended causal question
      - name: Assembling a modular causal world model
---
## World models through a causal lens

A robot learns to push a red block into a goal region. Now ask it to place the block beside a blue one, give it a new camera, or move it to a rougher table. We would like it to reuse what it has learned about objects and motion. Yet each change can expose a different gap in that knowledge.

A world model represents relevant aspects of an environment and how they evolve, so an agent can anticipate consequences and explore possible actions before acting <d-cite key="ha2018world,lecun2022path"></d-cite>. Kenneth Craik captured the ambition in 1943: an organism carrying a “‘small-scale model’ of external reality and of its own possible actions” could try out alternatives internally and prepare for future situations (*The Nature of Explanation*, p. 61) <d-cite key="craik1943nature"></d-cite>.

Figure 1 builds on Pearl's *ladder of causation*, whose three rungs distinguish association, intervention, and counterfactual reasoning <d-cite key="bareinboim2022on"></d-cite>. Follow the tabletop example from the bottom upward: *seeing, understanding, doing*, and *imagining*. The numbered rungs correspond to the three causal questions; the added, unnumbered *understanding* layer makes the representation work supporting all three explicit.

<div class="l-page">
  <img class="img-fluid" data-zoomable src="{{ '/assets/img/2027-04-30-why-world-models-need-causality/causal-ladder-understanding-v2.png' | relative_url }}" alt="Four matching thin tabletop platforms ascend in regular steps from blue seeing, through teal understanding, to purple doing and orange imagining. Only seeing, doing, and imagining carry causal rung numbers 1, 2, and 3. Seeing includes a robot arm and a camera recording the blocks. Understanding shows objects and a spatial relation. Barred mapping arrows labelled phi and psi O connect observations to attributes and relational state. In a separate environmental graph, ordinary causal arrows connect current position and surface roughness to next position. Push strength enters next position as a separate control from the doing band. Imagining compares observed and alternative pushes in the same episode. Green goal regions occupy the same right-hand position on all four tabletops. A shared band shows inference, transition, observation readout, and task utility." style="width:100%;height:auto;display:block;" />
</div>
<div class="caption"><strong>Figure 1. The same tabletop, different questions.</strong> The numbered rungs follow Pearl's causal hierarchy <d-cite key="bareinboim2022on"></d-cite>: <strong>seeing</strong> learns patterns from observations, <strong>doing</strong> asks what a chosen push would change, and <strong>imagining</strong> asks what another push would have changed in the same observed episode. The unnumbered <strong>understanding</strong> layer represents the objects, properties, and relations that support all three <d-cite key="scholkopf2021toward,kori2026unifying"></d-cite>. The causal graph shows how next position depends on current position, surface roughness, and push strength in our assumed tabletop mechanism. The bottom band shows the components that must work together to answer these questions and support reuse across tasks.</div>

<br />

<strong class="cwm-rung-label" style="color:#0e589d;color:color-mix(in srgb, currentColor 30%, #147de0 70%);">Seeing (rung 1).</strong> The robot learns motion patterns from recorded observations. When push strength is also observed or recorded, it can learn associations between push strength and movement. Suppose stronger pushes are associated with less movement. Predicting that pattern captures an observed association; it does not establish what choosing a stronger push would change.

<strong class="cwm-rung-label" style="color:#006154;color:color-mix(in srgb, currentColor 30%, #008b78 70%);">Understanding.</strong> The camera supplies pixels, but “beside the blue block” refers to objects and their relative positions. Here, understanding means representing the entities, properties, relations, and candidate mechanisms needed for the intended questions. Blue's position matters for a new goal; a surface cue may matter for choosing a push strength. Recovering such structure from observations is itself a learning problem <d-cite key="scholkopf2021toward,kori2026unifying"></d-cite>.

<strong class="cwm-rung-label" style="color:#6f3087;color:color-mix(in srgb, currentColor 30%, #9f45c1 70%);">Doing (rung 2).</strong> To choose a push, the robot needs to know what each push would do to the block. A model can predict the recorded movements accurately and still get the effect of a chosen push wrong <d-cite key="pearl2009causality"></d-cite>. Stronger pushes might move the block farther on *every* surface: the robot simply used them more often when the table was rough. The purple control input in Figure 1 marks the question we now ask: what happens when we choose the push strength?

<strong class="cwm-rung-label" style="color:#a45100;color:color-mix(in srgb, currentColor 30%, #ea7300 70%);">Imagining (rung 3).</strong> After observing one push, the robot can ask *where the same block would have ended up under a different push in that episode.* The solid observed path and dashed alternative path refer to the same event. Answering this question uses evidence from the observed outcome and assumptions about how the two outcomes share disturbances <d-cite key="bareinboim2022on,pearl2009causality"></d-cite>. 

*Causal inference* studies how observations, experiments, and assumptions can answer these questions—and where the evidence leaves the answer unresolved. Start with a precise target, or *estimand*: for example, the average difference in the block's displacement under a hard rather than a soft push, over a specified mix of surfaces. *Identification* asks whether the available data distribution and assumptions uniquely determine that quantity. *Estimation* uses a finite sample to approximate its value, with sampling uncertainty. An action-conditioned predictor can already answer intervention questions when its data, retained state, and modelling assumptions justify interpreting its predictions as action effects. It need not contain an explicit causal graph: a graph is one way to state and inspect the assumptions that justify this interpretation <d-cite key="pearl2009causality,hernan2020whatif"></d-cite>.

<a id="component-compatibility"></a>
The component band at the bottom of Figure 1 shows how these requirements meet in a *causal world model*. Causal assumptions and evidence justify its action-effect claims. Its representation must retain the information needed for the intended question, and its transition mechanisms and utilities must use that information consistently <d-cite key="kori2026unifying"></d-cite>. Each component may be learned only up to a transformation, such as a change of coordinates or object ordering. The distinctions needed for the task must survive, and the other components must respect the same transformation. *Guarantees for individual components carry over to the whole model only when their interfaces are compatible.*

The tabletop will be our running example: a robot observes two blocks through a camera and pushes the red one towards a goal. Even this simple setting combines objects and their properties, spatial relations, and the effects of actions. Changing the goal, camera, or surface lets us examine which information and mechanisms remain useful, and which need updating <d-cite key="pearl2014transportability"></d-cite>. Its simplicity lets us trace those dependencies explicitly. We can then ask the same questions of models trained on pixels, features, and rewards, using a common mathematical framework to connect them.

### What representations must retain

A representation can retain blue's position in learned features without an explicitly labelled position variable. The robot must still be able to use that information to choose an action. Three kinds of information matter on the tabletop:

| What the model represents | What it means here | Why another task may need it |
|---|---|---|
| Entities and their properties | Red and blue retain their identities; their positions can be recovered. | A goal involving blue needs its position even if predicting red's motion did not. |
| Relations | The relative position $$d=p_B-p_R$$ describes where blue is with respect to red. | “Move beside blue” can reuse positions to define a new goal. |
| Environmental properties and candidate mechanisms | Surface roughness and the current position help determine the next position under a given push. | Choosing a push on another surface requires knowing which response mechanism applies. |

The relative position of the blocks follows from their individual positions. The graph labelled “Environmental dynamics” in Figure 1 adds assumptions about what causes motion: next position depends on current position, surface roughness, and push strength. Position and roughness describe the environmental state; push strength is the robot's control. Recovering these variables supplies the ingredients for a causal account. Establishing their causal relationships also requires suitable data and modelling assumptions <d-cite key="scholkopf2021toward,locatello2020object"></d-cite>.

### World model families and learning objectives

Representing the scene and modelling its evolution are shared concerns across world model families. A classical controlled state-space model specifies how a state evolves under actions and how observations arise from it. When the state is only partly observed, prediction and control can use a belief about it or a sufficient summary of the observation history <d-cite key="moerland2023model"></d-cite>. Learned world models inherit these questions: what information must the state retain, how should uncertainty be represented, and what can experience tell us about future actions?

One way to compare learned world models is through three overlapping learning objectives:

- **Observation prediction.** The model learns to predict future observations, such as images, measured state variables or tokens, or a distribution over them. Autoregression <d-cite key="bruce2024genie"></d-cite> and diffusion <d-cite key="alonso2024diamond"></d-cite> are different ways to construct such predictions.
- **Representation prediction** <d-cite key="assran2025vjepa2,zhou2025dinowm"></d-cite>. The model learns to predict features extracted from future observations. The encoder and learning rule determine which distinctions those features retain.
- **Decision-oriented learning** <d-cite key="schrittwieser2020mastering,hansen2024tdmpc"></d-cite>. The model learns to predict quantities that help choose actions, such as rewards, expected future returns or a policy for action selection.

These objectives can be combined: Dreamer <d-cite key="hafner2025dreamer"></d-cite> reconstructs observations, predicts future latent states and rewards, and learns behaviour from imagined trajectories. The table uses *observations, representations*, and *decisions* as shorthand for these learning objectives.


<div class="l-body table-responsive" tabindex="0" role="region" aria-label="World-model approaches and learning objectives" markdown="1">
<div style="min-width: 700px;" markdown="1">

| Approach | Learning focus | Representative contribution | Causal question |
|---|---|---|---|
| Generative latent dynamics | Observations + representations; decisions in Dreamer. | Ha and Schmidhuber's approach <d-cite key="ha2018world"></d-cite> and Dreamer <d-cite key="hafner2025dreamer"></d-cite> learn compact dynamics; Dreamer trains behaviour through *imagined* trajectories. | Which changes of action policy are supported by the learned state and interaction data? |
| Generative video and interactive environments | Observations; decisions in DIAMOND. | DIAMOND <d-cite key="alonso2024diamond"></d-cite> uses diffusion for visual world modelling; Genie <d-cite key="bruce2024genie"></d-cite> learns controls from changes between video frames, without recorded action labels. | Do the learned controls correspond to actions in the environment? |
| Feature prediction | Representations. | V-JEPA 2-AC <d-cite key="assran2025vjepa2"></d-cite> and DINO-WM <d-cite key="zhou2025dinowm"></d-cite> use action-conditioned feature prediction for planning. | Which aspects of the scene survive the encoder, and are they sufficient for the proposed goal? |
| Decision-oriented dynamics | Decisions; representations in TD-MPC2. | MuZero <d-cite key="schrittwieser2020mastering"></d-cite> learns reward, value, and policy predictions for search; TD-MPC2 <d-cite key="hansen2024tdmpc"></d-cite> learns latent dynamics and value information for control. | Which new rewards or planning computations remain valid after task-specific compression? |
| Object and interaction models | Observations (physical states); representations in Causal-JEPA. | Neural Relational Inference <d-cite key="kipf2018nri"></d-cite> learns interaction structure; graph-network simulators <d-cite key="sanchez2020simulator"></d-cite> share local computations; Causal-JEPA <d-cite key="namcausal"></d-cite> encourages interaction-dependent prediction. | What makes a useful predictive dependency an identified environmental mechanism? |
| Explicit causal dynamics | Observations (state variables); decisions in CDL's reward model. | CDL <d-cite key="wang2022cdl"></d-cite> learns dependencies for state abstraction; object-oriented causal dynamics models <d-cite key="yu2024oocdm"></d-cite> share mechanisms among objects of the same class. | What assumptions and observations justify those dependencies and their reuse? |
| Implicit state in sequence models | Observations (move tokens). | Othello sequence models <d-cite key="li2023othello"></d-cite> provide evidence that next-token prediction can encode board state. | What does the recovered state support beyond the tested sequence task? |

</div>
</div>

These approaches make different bets about which details to retain. Feature prediction <d-cite key="lecun2022path,zhou2025dinowm"></d-cite> and learning rewards and values for planning <d-cite key="schrittwieser2020mastering,hansen2024tdmpc"></d-cite> focus training on selected quantities. DIAMOND <d-cite key="alonso2024diamond"></d-cite> shows how fine visual detail can improve control. On our tabletop, wallpaper may be irrelevant, while a texture cue can reveal friction. The useful distinction depends on the goal and on what might change.

The training evidence determines what those predictions can tell us about actions. Videos show motion; logged trajectories also record commands; active interaction lets an agent vary them. To use a model under a new policy, we must establish what its controls mean physically, whether its state retains the context needed to interpret action effects, and whether the proposed choices are supported by the data and assumptions <d-cite key="pearl2009causality,hernan2020whatif"></d-cite>.

Structure offers a way to make reuse more selective. Object and interaction models <d-cite key="kipf2018nri,sanchez2020simulator"></d-cite> share computations across entities; explicit causal dynamics models <d-cite key="wang2022cdl,yu2024oocdm"></d-cite> bring dependencies and mechanism reuse into the learning problem. A rule for how one block responds to a push might apply to another block, while a change in surface friction may require revising only the affected mechanism. Justifying this reuse requires establishing which mechanisms remain stable and ensuring that the components agree on the meaning of their variables and controls.

### Causal methods for world models

Causality research provides tools for establishing which action effects follow from the evidence and assumptions, which mechanisms remain valid after a change, and how causal conclusions carry through different representations. Each tool comes with conditions for its use:

| What the world model needs | Existing foundation | What must be justified |
|---|---|---|
| Effects of chosen actions | Randomisation and adjustment <d-cite key="pearl2009causality"></d-cite>; sequential causal inference <d-cite key="hernan2020whatif"></d-cite> | Action meanings, control of confounding, and coverage of the actions and histories being queried. |
| Variables and mechanisms that support those effects | Causal discovery <d-cite key="wang2022cdl"></d-cite> and causal representation learning <d-cite key="scholkopf2021toward,lippe2022citris"></d-cite> | The assumptions and supervision that identify the required variables or dependencies, including any remaining ambiguity. |
| Alternative outcomes for an observed episode | Structural causal models <d-cite key="pearl2009causality"></d-cite> and abduction–intervention–prediction <d-cite key="pearl2009causality,oberst2019counterfactual"></d-cite> | How factual and alternative outcomes share disturbances, and what the observation reveals about them. |
| Reuse across environments | Mechanism invariance <d-cite key="scholkopf2021toward"></d-cite> and causal transportability <d-cite key="pearl2014transportability"></d-cite> | Which mechanisms remain stable, which change, and what evidence is available in the new setting. |
| Agreement between model descriptions | Causal consistency and transformations between causal models <d-cite key="rubenstein2017causal"></d-cite> | A correspondence that preserves the meaning and effects of the relevant interventions. |

On our tabletop, choosing a push to move red into the goal region requires an estimate of the scene, predictions of what each available push would change, and an objective that specifies success. The common framework below makes these components explicit, along with the assumptions that justify their predictions and the connections needed to use them together.

## A common framework for world models

### Components and interface assumptions

The understanding layer supplies the variables that the other components use. Let $$x$$ denote an observation, $$a$$ an action, and $$r$$ an internal state; primes indicate the next step. The internal state can take different forms. In the entity-relation example used here, an encoder maps observations to entity attributes $$v=\phi(x)$$. An assembly map then forms $$r=\psi_O(v)=(v,g(v))$$ for the represented entities $$O$$. The barred arrows $$x\overset{\phi}{\mapsto}v\overset{\psi_O}{\mapsto}r$$ in Figure 1 denote these representation maps. On the tabletop, the attributes can include block positions and surface properties, and the relations can include displacement and contact. The feasible state space $$\mathcal R_O$$ contains the combinations consistent with that assembly. Uncertainty about these quantities is represented by the inference distribution below.

A compact specification makes these components explicit <d-cite key="kori2026unifying"></d-cite>:

$$
W=\bigl(\mathcal X,\mathcal A,\{\mathcal R_O\}_O,\mathbb P,\mathcal U\bigr).
$$

Here $$\mathcal X$$ and $$\mathcal A$$ are the observation and action spaces. The formal state $$s=(x,r)$$ collects the observation and internal state. The joint distribution $$\mathbb P$$ describes successive formal states and recorded actions in a specified data-collection regime, and $$\mathcal U(a,s)$$ evaluates an action-state pair. To interpret this specification causally, we also need assumptions connecting recorded actions to interventions on the environment. Episode counterfactuals require a further account of how the observed and alternative outcomes share disturbances.

Suppose the goal changes from placing red in a fixed region to placing it beside blue. This changes the utility $$\mathcal U$$, and a policy pursuing the new goal may choose different pushes. The blocks can still respond to each push through the same physical dynamics. Because $$\mathbb P$$ describes the data collected under a particular policy, it can change with that policy even when the dynamics stay fixed. Distinguishing these changes is essential for deciding which parts of the model can be reused.

To expose the components of $$\mathbb P$$, make three assumptions about what the interfaces retain:

1. *Decoder sufficiency.* Once the next state $$r'$$ is known, the next observation $$x'$$ needs no further information from $$x,r,a$$.
2. *Transition sufficiency.* Once $$r,a$$ are known, $$x$$ adds no information about the distribution of $$r'$$.
3. *Action-independent inference.* Once $$x$$ is known, the recorded action adds no information about $$r$$.

Under these assumptions, the observation-level predictive law factorises as

$$
\begin{aligned}
\mathbb P(x'\mid x,a)
&=\,\,\int_{r,r'}
\underbrace{\mathbb P(x'\mid r')}_{\text{observation decoding}}\,
\underbrace{\mathbb P(r'\mid r,a)}_{\text{transition}}\,
\underbrace{\mathbb P(r\mid x)}_{\text{inference}}.
\end{aligned}
$$

Read the factors from right to left: infer the current state, predict its evolution under the recorded action, then predict the next observation. The integral combines the predictions for possible current and next states, weighted by their probabilities; for discrete states, this is a sum. On the tabletop, uncertainty about positions and friction carries through the motion prediction into uncertainty about the next image.

A deterministic map fits the same expression by assigning probability one to its output. For the representation maps $$r=f(x)=\psi_O(\phi(x))$$ in Figure 1, this means $$\mathbb P(r=f(x)\mid x)=1$$. The integral over $$r$$ then simply evaluates the transition at $$f(x)$$.

The assumptions matter. If the logging policy uses information absent from $$x$$, its action can reveal something about $$r$$, violating action-independent inference. Then the inference factor for a logged case must be $$\mathbb P(r\mid x,a)$$, provided decoder and transition sufficiency still hold. Before choosing an action, inference can use only the available observations and past history. Longer rollouts also require adequate memory and temporal state sufficiency.

The three learning objectives from the table make different demands on these components. The equality above requires enough state information to predict the full next observation. If blue does not affect red's motion, a representation sufficient for choosing a push to move red farther can omit blue's position, even though predicting the whole next image would need it. Feature and decision-oriented models can therefore support their intended queries without meeting that observation-level requirement. The framework connects these targets through common component roles:

- **Observation prediction** targets $$\mathbb P(x'\mid x,a)$$, the distribution over future observations. In the factorisation, this combines **state inference** $$\mathbb P(r\mid x)$$, the **transition** $$\mathbb P(r'\mid r,a)$$, and **observation decoding** $$\mathbb P(x'\mid r')$$. Dreamer <d-cite key="hafner2025dreamer"></d-cite> learns all three roles, with observation reconstruction, latent prediction and reward prediction supplying complementary training signals.
- **Representation prediction** trains the **transition** $$\mathbb P(r'\mid r,a)$$ against encoded future states. In V-JEPA 2-AC <d-cite key="assran2025vjepa2"></d-cite> and DINO-WM <d-cite key="zhou2025dinowm"></d-cite>, visual encoders supply the representations used for **state inference** $$\mathbb P(r\mid x)$$, and predictors learn how those representations evolve under actions. Their feature prediction loss does not require the observation decoder $$\mathbb P(x'\mid r')$$.
- **Decision-oriented learning** adds **reward, value or policy readouts** to the inferred and predicted states. MuZero <d-cite key="schrittwieser2020mastering"></d-cite> and TD-MPC2 <d-cite key="hansen2024tdmpc"></d-cite> train their representations and transitions to support these task predictions. Such readouts constrain what the dynamics must preserve for the task, while other aspects of $$\mathbb P(r'\mid r,a)$$ can remain undetermined <d-cite key="grimm2020value"></d-cite>. TD-MPC2 also trains its latent transition to match encoded future states, illustrating the overlap with representation prediction.

The training objective specifies what the model learns to predict; the task utility $$\mathcal U(a,s)$$ specifies what the agent is trying to achieve. The same inference and transition components can therefore receive several kinds of training signal and support several kinds of readout.

To use these learned components to choose a push, the robot needs a prediction of what setting that push would change. For the transition component, this is $$\mathbb P(r'\mid r,\operatorname{do}(a))$$, where $$\operatorname{do}(a)$$ sets the action while leaving the other environmental mechanisms unchanged <d-cite key="pearl2009causality"></d-cite>. The three interface assumptions justify the predictive factorisation; using the learned $$\mathbb P(r'\mid r,a)$$ for an intervention requires an additional causal justification from the available data and assumptions. Revisiting an observed push as an episode counterfactual takes the argument one step further: the model must use the episode's evidence to relate the actual outcome to the outcome under another push, including the disturbances shared between them <d-cite key="bareinboim2022on,pearl2009causality"></d-cite>.

### Computational worked examples

Our computational worked examples put a shared **tabletop simulation** through four tests of reuse: pursue a new goal, choose a new action policy, revisit an observed episode, and use a replacement encoder.

Put the blocks on separate tracks so they cannot collide. Positions vary continuously, and the tracks extend indefinitely, so no edge limits their motion. The state is $$r=(p_R,p_B,U)$$, where $$U=0$$ means smooth and $$U=1$$ rough. A soft push is $$A=0$$ and a hard push $$A=1$$. Red moves according to

<div class="l-body">
  <img class="img-fluid" data-zoomable src="{{ '/assets/img/2027-04-30-why-world-models-need-causality/tabletop-setup.svg' | relative_url }}" alt="Two parallel tracks extend in both directions. The red block is at position p_R and receives push A; the blue block stays at position p_B. Beside the tracks, the equations specify p_R prime = p_R + A + 2(1-U) + N; p_B prime = p_B; U prime = U; and N is normal with mean zero and standard deviation 0.25. Surface U is 0 for smooth or 1 for rough; A is 0 for a soft push or 1 for a hard push." style="width:100%;height:auto;display:block;" />
</div>

Each trial consists of a single push from a freshly sampled scene. Red's starting position is drawn uniformly between $$-1$$ and $$1$$, and the surface is independently chosen to be smooth or rough with equal probability. To position blue, consider where red would end up if $$N=0$$: $$p_R+2(1-U)$$ after a soft push or $$p_R+1+2(1-U)$$ after a hard push. We place blue on its own track at either of these coordinates with equal probability. The disturbance $$N$$ is independent of the state and action and hidden from the learner. Position units are arbitrary; the equation specifies exactly how action, surface, and disturbance affect motion.

Write $$Y=p_R'-p_R$$ for red's displacement. The learner estimates its mean from the recorded pushes, using a linear model whose prediction of the next position is

$$
\widehat{p_R'}=p_R+\hat b_0+\hat b_A A+\hat b_U U.
$$

<a id="tabletop-predictor-fit"></a>
We fit the three coefficients to recorded transitions by least squares, minimising squared prediction error, and evaluate on separate episodes. The state descriptions and the rules $$p_B'=p_B$$ and $$U'=U$$ are supplied. For the later action-effect comparison, we also fit a predictor that omits the surface term. This lets us examine how the information available to a component affects what it can predict.

The representations are supplied here. The comparisons test what information they retain and whether the fitted components use it consistently; they do not evaluate recovery from images or compare trained versions of the named architectures.

#### Reproduce the figures

The accompanying <a href="https://anonymous.4open.science/r/CWM-examples/">CWM-examples repository</a> contains the simulator, analytical checks, and figure scripts. The figures aggregate 24 independent runs, with fixed seeds. Each run uses 4,096 training episodes per data regime, 8,192 independent episodes per evaluation set, and 32 calibration states. The 95% intervals use 4,000 percentile bootstrap resamples of the mean across runs; they describe sampling and fitting variation under the specified mechanism.

The code runs on CPU. After installing the pinned dependencies, regenerate the results and all four computational figures with:

```sh
python -m cwm_examples --config configs/tabletop.json --output results/reference
```

The output records the configuration, seeds, fitted coefficients and coordinate maps, per-run metrics, package versions, source commit, and code hashes. Analytical checks verify the limiting cases used in the examples that follow.

## Causal questions and evidence

### Representation equivalence and learning

Suppose one encoder represents the block positions as $$r=(p_R,p_B)$$ and another as $$z=(p_B,p_R)$$. With the appropriate transition and readout, both can predict the same red-block motion. Recovering one globally preferred ordering would add nothing to that query.

Let $$\mathcal Q$$ be a set of questions stated in a common physical frame. Two models are **query-equivalent** when every question in that set receives the same answer:

$$
W_1\sim_{\mathcal Q}W_2
\quad\Longleftrightarrow\quad
q(W_1)=q(W_2)\ \text{for every }q\in\mathcal Q.
$$

**Causal identification** asks whether the available evidence determines those answers <d-cite key="bareinboim2022on,pearl2009causality"></d-cite>. Write $$\mathbb P_{\mathfrak D}(W)$$ for the data distribution a model implies under an evidence regime $$\mathfrak D$$: for example, videos collected under one behaviour policy. The queries are identified within a declared candidate class if, for every pair of models in that class,

$$
\mathbb P_{\mathfrak D}(W_1)=\mathbb P_{\mathfrak D}(W_2)
\quad\Longrightarrow\quad
W_1\sim_{\mathcal Q}W_2.
$$

Query equivalence allows different representations to give the same answers; identification asks whether the evidence forces that agreement. If two models explain the same recorded pushes yet disagree about the effect of a chosen push, that question remains unresolved. Even a justified answer can be lost when components use incompatible coordinates: a blue-first encoder can mislead a transition that expects red first. **Component compatibility** preserves the answer through those connections. Finite data and imperfect optimisation can still limit how accurately we estimate it.

#### When a new goal exposes missing state information

First isolate the information needed for a new goal in a **two-position example** we can solve exactly. Put the blocks on two parallel tracks, each with positions labelled $$0$$ and $$1$$. An action $$a\in\{0,1\}$$ sets the red block's next position: $$p_R'=a$$. The blue block remains fixed: $$p_B'=p_B$$.

A **policy** maps the robot's available information and task goal to an action or a probability distribution over actions. We compare a full-state policy, which receives both block positions, $$(p_R,p_B)$$, with a policy using the reduced state $$z=p_R$$, which retains only red's position.

For the task “place red at position 1,” both policies can choose $$a=1$$ and succeed regardless of blue. The reduced state is therefore sufficient for this goal. Now change the task to “place red beside blue.” Assume $$p_B$$ is equally likely to be $$0$$ or $$1$$ and independent of everything available to the policy using the reduced state, including its history and randomisation.

| Available state | Place red at 1 | Place red beside blue |
|---|---:|---:|
| Both positions | Best success probability: 1 | Best success probability: 1 |
| Red position only | Best success probability: 1 | Best success probability: 1/2 |

For the new goal, the full-state policy chooses $$a=p_B$$. With only red's position available, any policy must guess blue's position and succeeds with probability $$1/2$$. Even perfect prediction of $$p_R'$$ cannot supply the missing information: scenes requiring different actions for the new goal have been mapped to the same internal state.

Now return to the [tabletop simulation](#computational-worked-examples), where positions vary continuously and the motion predictor is learned from noisy transitions. We specify the two goals through reward functions. For **move farther**, the reward is red's displacement, $$R_{\mathrm{move}}=Y=p_R'-p_R$$. For **reach blue**, it is the negative squared distance to blue, $$R_{\mathrm{blue}}=-(p_R'-p_B)^2$$, so getting closer earns a higher reward. The policy uses the learned predictor to compare the expected rewards of the soft and hard pushes, then chooses the better one. If the predicted rewards tie, it chooses the soft push ($$A=0$$). Both pushes have the same disturbance variance, so their predicted mean positions suffice to rank the actions for these rewards.

Figure 2 compares three representation scenarios that use those rewards. **Scenario 1 (full state)** retains $$(p_R,p_B,U)$$. **Scenario 2 (translated and aligned)** expresses Scenario 1's transition in the coordinate order $$(p_B,p_R,U)$$, using matching conversions at its input and output. **Scenario 3 (reduced state)** keeps only $$(p_R,U)$$, removing blue's position.

Within each run, all three scenarios reuse the coefficients learned by the linear predictor above. Its formula needs only $$p_R,A,U$$, so all three can make identical predictions of red's motion, with held-out root mean squared error (RMSE) of **0.250** position units. To evaluate their decisions, we use the simulator's dynamics to determine which push has the larger expected reward in each complete test scene, averaging over the disturbance $$N$$. The **optimal-action rate** is how often a policy chooses that push. All three scenarios achieve 100% for the first goal. Change the goal, and Scenario 3 falls to **50.03%**, with a 95% interval of **49.84–50.23%**. Scenarios 1 and 2 remain at 100%.

The policy in Scenario 3 is given the correct conditional distribution of blue's possible locations, but not which location was selected for this episode. It therefore averages the reach-blue reward over that distribution when choosing a push. Its inputs contain no separate blue-position goal that could restore the missing information. An optimal choice concerns expected reward; the resulting motion remains noisy.

<div class="l-page">
  <img class="img-fluid" data-zoomable src="{{ '/assets/img/2027-04-30-why-world-models-need-causality/task-transfer.svg' | relative_url }}" alt="Three numbered representation scenarios share the same fitted motion predictor. Scenario 1, full state (p_R,p_B,U), and Scenario 2, translated and aligned state (p_B,p_R,U), select the optimal action on both goals. Scenario 3, reduced state (p_R,U), selects the optimal action on the original goal but only about half the time when the goal requires blue's position." style="width:100%;height:auto;display:block;" />
</div>
<div class="caption"><strong>Figure 2.</strong> Equal prediction error can hide unequal capacity to transfer. Scenarios 1 (full state) and 2 (translated and aligned) retain blue's position for the new goal; Scenario 3 (reduced state) omits it. All three use the same learned coefficients to predict red's motion; Scenario 2 wraps Scenario 1's transition with coordinate conversions. The rewards are displacement for moving farther and negative squared distance for reaching blue. Error bars show 95% bootstrap intervals for the mean over 24 independent runs. Optimal-action selection measures agreement with the simulator's expected-reward ranking for each complete scene.</div>

Scenario 3 can ignore blue while solving “move farther” because blue's position never enters that reward. This is the appeal of the [decision-oriented approaches in our earlier table](#world-model-families-and-learning-objectives): a representation can support the required decisions while leaving other properties of the scene unspecified. For tasks involving several actions, planners can supplement reward predictions with **value estimates**, which predict the total reward expected from a state onward. MuZero <d-cite key="schrittwieser2020mastering"></d-cite> uses reward, value and policy predictions to guide search; TD-MPC2 <d-cite key="hansen2024tdmpc"></d-cite> uses learned latent dynamics with reward and value predictions to plan actions.

A planner can evaluate a policy by combining expected immediate reward with the expected value of the next state, discounting the latter to give less weight to later rewards. **Value equivalence** <d-cite key="grimm2020value"></d-cite> requires two models to agree on these calculations for a specified set of policies and value estimates. A new reward may need information those calculations never used, as reaching blue does in Scenario 3.

The range of tasks matters. In a finite world, consider a reward that pays 1 only when the next state is a particular state: $$g_c(r')=\mathbf{1}\{r'=c\}$$. Its expected value under a chosen action is exactly the probability of reaching that state: $$\mathbb E[g_c(r')\mid r,\operatorname{do}(a)]=\mathbb P(r'=c\mid r,\operatorname{do}(a))$$. Knowing these expected rewards for every next state and action therefore gives the whole transition distribution. Stronger results connect sufficiently general goal-directed competence to predictive world models, and robustness across specified shifts to causal models <d-cite key="richens2025general,richens2024robust"></d-cite>. Their behavioural coverage and policy-access assumptions are substantially stronger than observing one successful trained policy.

Representation recovery asks whether an encoder retains the hidden variables that generate the observations. LeJEPA <d-cite key="balestriero2025lejepa"></d-cite> aligns embeddings of related views and regularises their distribution towards a standard Gaussian. For a specified stationary, linear Gaussian latent process, with matching latent and embedding dimensions and ideal optimisation over the data distribution, a recovery theorem shows that the learned embedding is an orthogonal transformation of the underlying state <d-cite key="klindt2026when"></d-cite>. The variables assumed to generate the data can therefore all be reconstructed by a linear readout, although rotations and reflections can mix them across embedding coordinates.

The coordinate swap in Scenario 2 makes the practical issue concrete: both positions are retained, but a reward calculation that treats the first coordinate as red's position needs the conversion back to $$(p_R,p_B,U)$$. Alternatively, the reward and transition can both operate in the new coordinates, with no need to give each coordinate a physical name. LeJEPA's analysis likewise shows that consistent dynamics and costs can preserve planning decisions in the recovered coordinates <d-cite key="klindt2026when"></d-cite>. Its representation guarantee does not itself establish that action-conditioned dynamics have been learned correctly.

#### Learning representations and causal structure

On the tabletop, object positions and their relations offer useful reusable variables. For instance, an encoder can produce $$v=(p_R,p_B)$$ and an assembly map can form $$r=(p_R,p_B,d)$$ with $$d=p_B-p_R$$. Slot Attention <d-cite key="locatello2020object"></d-cite> supplies one approach to object representations; Neural Relational Inference <d-cite key="kipf2018nri"></d-cite> and graph-network simulators <d-cite key="sanchez2020simulator"></d-cite> illustrate ways to model interactions.

In the factorisation, object inference and relation assembly determine $$\mathbb P(r\mid x)$$, while interaction models constrain $$\mathbb P(r'\mid r,a)$$. Recovering useful variables supplies a description of the scene; interpreting their dependencies as environmental mechanisms takes further work.

A causal model can include the geometric relation too: the equation $$d=p_B-p_R$$ gives a derived variable with arrows $$p_R\to d\leftarrow p_B$$. The graph records the dependency; the equation specifies the relation. Here it is fixed by our definition of relative position, while the physical response to a push requires its own assumptions and evidence <d-cite key="pearl2009causality"></d-cite>.

Relative displacement is blue's position minus red's, so it cannot change while both positions stay fixed. With $$p_R=0$$ and $$p_B=1$$, the relative displacement is necessarily $$d=1$$. Editing only $$d$$ to 5 creates an infeasible representation; a physical intervention must specify how it changes the underlying configuration or mechanism. Deterministic relations can also complicate causal discovery, so a supplied geometric identity must be distinguished from a learned environmental dependency <d-cite key="li2024deterministic"></d-cite>.

**Causal-JEPA** <d-cite key="namcausal"></d-cite> makes object interactions matter to the training objective. It hides selected objects' past states, apart from their first observation, and trains the predictor to reconstruct the missing states and predict what comes next. This discourages simply extrapolating each object's recent motion and encourages using other objects and available action inputs. The authors report improved visual reasoning and efficient planning on Push-T, a 2D task in which a circular pusher moves a T-shaped block, like the T-piece in Tetris, into a target position and orientation. Its planner compares candidate action sequences and selects one predicted to bring the block closest to the goal. The training objective thus connects object representations to dynamics that use interactions. The authors distinguish this useful bias from causal identification.

**Causal Dynamics Learning (CDL)** targets the structure of the transition model. It learns which state variables are needed for each transition and derives an abstraction intended to support a class of downstream tasks. Its identification analysis uses full-state Markov dynamics, faithfulness (no statistical independences beyond those implied by the graph), restrictions on temporal edges, and conditional independence of next-state coordinates <d-cite key="wang2022cdl"></d-cite>. This shows how assumptions can turn a predictive-dependence test into a causal claim. Object-oriented causal dynamics extends this direction through shared structure and parameters among objects of the same class <d-cite key="yu2024oocdm"></d-cite>.

**CITRIS** addresses representation learning from images using temporal sequences and labels identifying the *intervention targets*: the causal factors acted on, without specifying their numerical values. Under its assumptions, these labels enable recovery of representations of the intervention-dependent parts of those factors, up to invertible transformations <d-cite key="lippe2022citris"></d-cite>. For example, if the target is a two-dimensional position but the available interventions change only its horizontal coordinate, the guarantee need not cover the full position.

The methods offer complementary ingredients: Causal-JEPA encourages learning interactions, CDL targets transition dependencies, and CITRIS targets representation recovery. Combining their ideas would require checking that the recovered variables and learned mechanisms have compatible meanings. The next example shows how a retained surface variable helps justify action effects when the data-collection policy creates a misleading association.

### Interventions: identifying action effects

Return to the **move farther** goal in our [tabletop simulation](#computational-worked-examples). We compare the same red-block displacement $$Y$$ used as its reward. Subtracting the starting position from the motion equation gives

$$
Y=p_R'-p_R=A+2(1-U)+N.
$$

Smooth and rough surfaces are still equally likely, but the robot collecting the data chooses hard pushes more often on rough ones. The table shows its action probabilities and the mean displacement for each surface and push.

<div class="l-body table-responsive" tabindex="0" role="region" aria-label="Recorded action probabilities and mean displacement" markdown="1">
<div style="min-width:640px;" markdown="1">

| Surface | Probability of a hard push in the logs | Mean displacement under a soft push | Mean displacement under a hard push |
|---|---:|---:|---:|
| Smooth, $$U=0$$ | 0.2 | 2 | 3 |
| Rough, $$U=1$$ | 0.8 | 0 | 1 |

</div>
</div>

Half the logged pushes are hard. Among soft pushes, 80% occur on smooth surfaces, so average displacement is $$0.8\times2+0.2\times0=1.6.$$ Among hard pushes, only 20% occur on smooth surfaces, giving $$0.2\times3+0.8\times1=1.4.$$ The disturbance $$N$$ is independent of the state and action and has mean zero, hence it averages out of the expected displacements.

The logged comparison favours soft pushes. But setting the push independently of the surface gives

$$
\begin{aligned}
\mathbb E[Y\mid\operatorname{do}(A=0)]&=\tfrac12(2)+\tfrac12(0)=1,\\
\mathbb E[Y\mid\operatorname{do}(A=1)]&=\tfrac12(3)+\tfrac12(1)=2.
\end{aligned}
$$

Here $$\operatorname{do}(A=a)$$ is Pearl's *do operator* <d-cite key="pearl2009causality"></d-cite> for interventions: replacing the action-selection mechanism by a specified push while leaving the surface distribution and response mechanism unchanged. Hard pushes are better on both surfaces and in the intervened population.

In Figure 1, the purple **push strength** input on <strong class="cwm-rung-label" style="color:#6f3087;color:color-mix(in srgb, currentColor 30%, #9f45c1 70%);">doing (rung 2)</strong> connects the robot's action to the block's next position. Figure 3 includes that same input as the node $$A$$: the state $$r=(p_R,p_B,U)$$ describes the scene before the push, and $$A$$ specifies the robot's action on it. Expressing the outcome as displacement gives the causal relations $$U\to Y$$ and $$A\to Y$$. The additional arrow $$U\to A$$ records how the robot collected its experience: it used roughness to choose the push. An intervention replaces that action-selection policy, removing $$U\to A$$ while retaining the environmental response arrows.

<div class="l-body">
  <img class="img-fluid" data-zoomable src="{{ '/assets/img/2027-04-30-why-world-models-need-causality/logging-and-intervention-v2.svg' | relative_url }}" alt="Left: surface roughness U affects both push strength A and red's displacement Y, and A also affects Y. Right: setting A to a chosen value removes the arrow from U to A, while U to Y and A to Y remain." style="width:100%;height:auto;display:block;" />
</div>
<div class="caption"><strong>Figure 3.</strong> The left graph shows how the recorded pushes were chosen: surface roughness affects both push strength and red's displacement. On the right, an intervention replaces the robot's action-selection rule with a fixed push, removing the arrow from roughness to push strength. The response mechanism and surface distribution stay the same.</div>

The reversal above arose because soft and hard pushes were averaged over different mixes of surfaces. If the model retains the recorded roughness $$U$$, we can first compare the pushes separately on smooth and rough surfaces, then average both using the same mix of scenes. This is an *adjustment* <d-cite key="pearl2009causality,hernan2020whatif"></d-cite> for the *confounding* surface roughness:

$$
\mathbb E[Y\mid\operatorname{do}(A=a)]
=\sum_{u\in\{0,1\}}\mathbb E[Y\mid A=a,U=u]\,\mathbb P(U=u).
$$

Here $$\mathbb E[Y\mid A=a,U=u]$$ is the mean displacement for one push on one surface, as shown in the table. The weight $$\mathbb P(U=u)$$ is that surface's fraction of all scenes; in our example, both weights are $$1/2$$. The formula therefore recovers the same means calculated above: 1 for soft pushes and 2 for hard pushes.

This works under our motion equation $$Y=A+2(1-U)+N$$: once we fix the surface, the independent disturbance $$N$$ has the same distribution whether a push was chosen by the recording robot (<strong class="cwm-rung-label" style="color:#0e589d;color:color-mix(in srgb, currentColor 30%, #147de0 70%);">Seeing (rung 1)</strong>) or imposed by us (<strong class="cwm-rung-label" style="color:#6f3087;color:color-mix(in srgb, currentColor 30%, #9f45c1 70%);">Doing (rung 2)</strong>). Both pushes occur on both surfaces, so the logs can supply all four conditional means. A missing combination would require additional data or a modelling assumption.

Randomly choosing between soft and hard pushes, independently of roughness, makes each action encounter a half-smooth, half-rough mix of scenes on average. We can then estimate the expected displacement under each chosen push by averaging its recorded outcomes directly.

In the [tabletop simulation](#computational-worked-examples), the fitted action-only predictor closely matches those logged averages: **1.599** for soft pushes and **1.397** for hard pushes. A planner that treats these estimates as action effects chooses the worse push. Including roughness in the predictor and averaging its predictions with the half-smooth, half-rough weights above gives **1.001** and **2.001**, recovering the correct ranking. Training the action-only predictor on the same number of randomised transitions gives **1.000** and **2.001**. Both routes estimate the expected displacement under each chosen push. Answering what another push would have done in an observed episode (<strong class="cwm-rung-label" style="color:#a45100;color:color-mix(in srgb, currentColor 30%, #ea7300 70%);">Imagining (rung 3)</strong>) requires a further step.

<div class="l-page">
  <img class="img-fluid" data-zoomable src="{{ '/assets/img/2027-04-30-why-world-models-need-causality/action-transfer-v2.svg' | relative_url }}" alt="Panel A: the action-only model in red and the model using action and roughness in blue are trained on identical biased logs and fit mean displacements near 1.6 for soft pushes and 1.4 for hard pushes. Panel B: the red model retains that reversed ranking. Averaging the blue model over equally likely surfaces, or training an action-only model on randomised pushes in green, recovers intervention means near 1 and 2." style="width:100%;height:auto;display:block;" />
</div>
<div class="caption"><strong>Figure 4.</strong> <strong>A:</strong> The action-only model (red) and the model using action and roughness (blue) are trained on identical recorded pushes from the surface-dependent policy. Both fit the logged means near 1.6 and 1.4. <strong>B:</strong> Averaging the blue model over equal proportions of smooth and rough surfaces recovers intervention means near 1 and 2; the red model retains the reversed ranking. An action-only model trained on independently collected randomised pushes (green) also recovers those means. Black marks show the exact means for each panel. Error bars show 95% bootstrap intervals for the mean across 24 runs; some are smaller than the markers.</div>

This adjustment illustrates a standard route from an action-conditioned predictor to an intervention model: recorded and deployed actions must have the same meaning; conditioning on the retained state or history must remove action–outcome confounding; and the data must cover the actions being queried. These are consistency, conditional exchangeability, and positivity <d-cite key="hernan2020whatif"></d-cite>. Sequential planning requires their counterparts over the relevant histories, along with adequate state and transition modelling.

Dreamer's interaction loop and V-JEPA 2-AC's robot trajectories supply evidence about actions and responses <d-cite key="hafner2025dreamer,assran2025vjepa2"></d-cite>. Under the conditions just described, an action-conditioned predictor can answer intervention queries without an explicit causal graph. However, if its representation omits the roughness used by the logging policy, it can inherit the same reversal of the action ranking. That risk depends on what information reaches the predictor, whether it predicts pixels or features.

Genie <d-cite key="bruce2024genie"></d-cite> trains its video model without recorded action labels. It infers a small set of controls from changes between frames, then uses these inferred controls to predict future frames. In its separate agent experiment, a small set of labelled examples maps the learned controls to game commands. For our robot, the corresponding mapping would specify which control means “push red with this force.” Changing the action-selection policy, changing what a learned control means, and changing the table's friction could require different supporting evidence.

#### Transportability: reusing a stable response mechanism

Consider now a new setting where rough surfaces appear in 75% of episodes, while each surface responds to a push exactly as before. Reweighting the known responses gives mean displacement $$0.25\times2+0.75\times0=0.5$$ for soft pushes and $$0.25\times3+0.75\times1=1.5$$ for hard pushes. The learned response within each surface remains useful; the population weights need updating.

This is a simple instance of **causal transportability**: use explicit assumptions about what changes to determine which evidence can be reused <d-cite key="pearl2014transportability"></d-cite>. If the response to a push changes even at the same recorded surface value, reweighting alone no longer justifies those answers. A causal account tells us both what we can carry over and which part of the model needs new evidence.

### Counterfactuals: another action, same episode

An intervention query predicts what would happen under a chosen action, averaging over disturbances compatible with the pre-action information. An **episode counterfactual** (<strong class="cwm-rung-label" style="color:#a45100;color:color-mix(in srgb, currentColor 30%, #ea7300 70%);">Imagining (rung 3)</strong>) can also use the observed outcome: given what actually happened, what would another action have done in that same episode? Here, the alternatives must share the relevant background circumstances. A model can already specify how outcomes under different actions are paired within one episode; the intervention distributions alone do not generally determine that pairing <d-cite key="bareinboim2022on,oberst2019counterfactual"></d-cite>.

<a id="line-crossing-example"></a>

A separate **line-crossing example** shows how models with the same intervention distributions can disagree about an episode counterfactual. Two commands are labelled $$A=0$$ and $$A=1$$; these labels distinguish the commands, not push strengths. Here $$Y=1$$ means a block crosses a line and $$Y=0$$ means it does not. An unobserved condition $$N$$ is equally likely to be 0 or 1. We choose the command at random, independently of that condition.

Two possible mechanisms tell different stories. Under $$W_1$$, the command makes no difference: the block crosses exactly when $$N=1$$. Under $$W_2$$, command 0 gives that same outcome, but switching to command 1 reverses it. Each row below holds the hidden condition fixed and shows what the two commands would do:

| Mechanism | Hidden condition | Command $$A=0$$ | Command $$A=1$$ |
|---|---|---|---|
| $$W_1$$ | $$N=0$$ | $$Y=0$$ (No crossing) | $$Y=0$$ (No crossing) |
| $$W_1$$ | $$N=1$$ | $$Y=1$$ (Crossing) | $$Y=1$$ (Crossing) |
| $$W_2$$ | $$N=0$$ | $$Y=0$$ (No crossing) | $$Y=1$$ (Crossing) |
| $$W_2$$ | $$N=1$$ | $$Y=1$$ (Crossing) | $$Y=0$$ (No crossing) |

Across repeated trials, either command makes the block cross half the time under either mechanism. Even perfect knowledge of these success rates cannot distinguish $$W_1$$ from $$W_2$$ <d-cite key="oberst2019counterfactual"></d-cite>. Their difference lies in which outcomes are paired within the same trial: $$W_1$$ pairs two failures or two successes, while $$W_2$$ pairs a failure with a success. This pairing, together with how often each pair occurs, is called a *coupling* of the outcomes under the two commands <d-cite key="lorberbom2021generalized"></d-cite>.

Now suppose we used command 0 and the block did not cross: $$A=0,Y=0$$. Both mechanisms tell us that this trial had $$N=0$$. To ask what command 1 would have done **in this same trial**, keep $$N=0$$ and read the last column: $$W_1$$ predicts another failure, while $$W_2$$ predicts success. Drawing a fresh $$N$$ would describe a new trial and lose the evidence supplied by the observed failure.

A **structural causal model (SCM)** specifies a coupling between the outcomes that different actions would produce in the same episode. Its equations generate these outcomes from shared disturbances, and the model specifies a probability distribution for those disturbances. Counterfactual reasoning first infers a distribution over disturbances from the factual evidence, then changes the action and propagates those disturbances through the alternative mechanism: abduction, intervention, and prediction <d-cite key="pearl2009causality"></d-cite>. Gumbel-Max SCMs provide one such coupling for discrete stochastic transitions <d-cite key="oberst2019counterfactual"></d-cite>; however, choosing a coupling remains a substantive assumption.

#### Residual reuse for counterfactual prediction

Return to the [two-block tabletop simulation](#computational-worked-examples), with red moving along its track and blue fixed. For an initial state $$s$$ and push $$A$$, its transition equation expresses red's displacement $$Y=p_R'-p_R$$ as a mean $$\mu(s,A)$$ plus the episode's disturbance $$N$$:

$$
Y=\mu(s,A)+N,\qquad \mu(s,A)=A+2(1-U).
$$

The disturbance has mean zero and is added unchanged under either push in the same episode. The linear predictor fitted earlier estimates the mean displacement as $$\hat\mu(s,A)=\hat b_0+\hat b_A A+\hat b_U U$$, using the coefficients learned from recorded transitions.

Suppose we observe a push $$a$$ and measure the resulting displacement $$y$$. Subtracting the predictor's mean $$\hat\mu(s,a)$$ from this observation gives the residual $$y-\hat\mu(s,a)$$. To estimate what an alternative push $$a'$$ would have done from the same initial state, we add that residual to the predictor's mean for $$a'$$:

$$
\widehat Y^{a'}=
\underbrace{\hat\mu(s,a')}_{\text{alternative mean}}
+\underbrace{\bigl[y-\hat\mu(s,a)\bigr]}_{\text{observed residual}}.
$$

For a hand calculation, use the exact mean $$\mu(s,A)=A+2(1-U)$$. On a smooth surface ($$U=0$$), a hard push has mean $$\mu(s,1)=3$$ and a soft push has mean $$\mu(s,0)=2$$. Suppose a hard push ($$a=1$$) actually moves red by $$y=2.7$$. The predicted displacement under a soft push ($$a'=0$$) in that same episode is

$$
\widehat Y^0=2+(2.7-3)=1.7.
$$

Here the residual $$2.7-3=-0.3$$ recovers the disturbance $$N$$ exactly. With learned means, the residual also contains prediction error. Under the stated equation $$Y=\mu(s,A)+N$$, the counterfactual prediction is still exact whenever the predicted mean change $$\hat\mu(s,a')-\hat\mu(s,a)$$ equals the true mean change $$\mu(s,a')-\mu(s,a)$$: errors shared by both mean predictions cancel.

Balestriero, LeCun and Varaku <d-cite key="balestriero2026counterfactual"></d-cite> develop residual reuse beyond exactly additive dynamics. Their analysis bounds the approximation error over short transitions under assumptions on smooth dynamics, separate action and disturbance contributions, and suitable representations. These requirements can fail in different ways, so it helps to examine them separately.

Consider three hand calculations on a smooth surface ($$U=0$$). For these calculations, let $$N=-0.5$$ or $$N=0.5$$ with equal probability, independently of the push. Each compares an observed soft push ($$a=0$$) with an alternative hard push ($$a'=1$$), changing one aspect of the free-motion mechanism $$Y=A+2+N$$.

1. Start with **contact**. Add a wall three units ahead of red, so $$Y=\min\{A+2+N,3\}$$. The soft-push mean is 2; the hard push now produces either 2.5 or 3, giving a mean of 2.75. If a soft push moves red by 2.5, its residual is $$2.5-2=0.5$$. Reusing it predicts a hard-push displacement of $$2.75+0.5=3.25$$, past the wall. The actual counterfactual stops at 3. Contact limits how the disturbance affects the hard push, so its contribution cannot be copied unchanged from the soft push.

2. Now remove the wall and consider **a representation that loses information**. Keep the additive motion, but record only $$z=(Y-2)^2$$, the squared deviation from the soft-push mean. Soft-push displacements of 1.5 and 2.5 both produce $$z=0.25$$. This feature cannot distinguish $$N=-0.5$$ from $$N=0.5$$, although the corresponding hard-push displacements would be 2.5 and 3.5. The representation has folded two distinct observations into one. Even an exact predictor of $$z$$ cannot determine which physical counterfactual applies to that episode.

3. A separate failure occurs when **the action scales the disturbance**. Restore direct observation of displacement and change the motion mechanism to $$Y=A+2+(1+A)N$$. This response is smooth, but the hard push doubles the disturbance's contribution. A soft-push displacement of 2.5 again reveals $$N=0.5$$. The hard-push mean is 3, so residual reuse predicts $$3+0.5=3.5$$, while the true counterfactual is $$3+2(0.5)=4$$. Here the observation contains the information needed to recover $$N$$; the correction must account for how the new action changes its effect.

To measure the effect of this last failure mode, return to the implemented [two-block tabletop simulation](#computational-worked-examples) with its original Gaussian disturbance. Each test scene is run twice from the same initial state with the same $$N$$, once under the observed push $$a$$ and once under the alternative $$a'$$. The first outcome supplies the observed displacement $$y$$; the second supplies the counterfactual target used only for evaluation. The linear predictors stay the same as in the original example.

Figure 5A compares two estimates that use this fitted predictor. **Alternative mean** returns $$\hat\mu(s,a')$$. **Residual reuse** adds the observed residual $$y-\hat\mu(s,a)$$ to that prediction. With the original additive disturbance, the alternative-mean estimate has counterfactual RMSE **0.251** position units; adding the residual reduces it to **0.007**. Because $$N$$ contributes identically under both pushes, the correction removes its effect on the prediction error, leaving only error in the learned difference between the two push means.

<div class="l-page">
  <img class="img-fluid" data-zoomable src="{{ '/assets/img/2027-04-30-why-world-models-need-causality/episode-counterfactuals.svg' | relative_url }}" alt="In the additive world, residual reuse reduces counterfactual RMSE from about 0.251 to 0.007. As the action increasingly amplifies the disturbance, residual-reuse error grows and eventually exceeds the alternative-mean error. The fully specified structural model remains exact because it supplies the disturbance mechanism." style="width:100%;height:auto;display:block;" />
</div>
<div class="caption"><strong>Figure 5.</strong> <strong>A:</strong> In the original tabletop simulation, reusing the observed residual improves counterfactual prediction. <strong>B:</strong> Increasing the disturbance gain tests the failure caused by an action amplifying the disturbance. The two learned estimates share a fitted mean predictor at each gain; the specified SCM is supplied with the true transition equation. The sweep uses common random numbers within each run. Error bars show 95% bootstrap intervals for the mean across 24 runs.</div>

Figure 5B then changes the disturbance contribution to

$$
Y=A+2(1-U)+(1+\lambda A)N.
$$

At $$\lambda=0$$ this is the original simulation; increasing $$\lambda$$ makes the hard push amplify the disturbance. The true mean displacement remains $$\mu(s,A)=A+2(1-U)$$ because $$N$$ has mean zero. We fit the linear predictor at each setting and compare the same two estimation rules. Even with exact means, the observed residual is now $$(1+\lambda a)N$$, while the alternative requires $$(1+\lambda a')N$$. Copying the residual unchanged therefore introduces error $$\lambda(a-a')N$$. At $$\lambda=3$$, residual reuse has RMSE **0.752**, slightly worse than the alternative-mean estimate's **0.732**.

The curve labelled **Specified SCM** shows what knowing the disturbance mechanism adds. It is given the true mean and $$\lambda$$, so it recovers $$N=(y-\mu(s,a))/(1+\lambda a)$$ from the observed push and applies the contribution $$(1+\lambda a')N$$ under the alternative. Its predictions match the counterfactual targets up to numerical precision. The disturbance is shared across the two outcomes, but its contribution must be recomputed for the action being considered.

The difference between the two push means could be predicted by a JEPA, a generative model, or an explicit dynamics model. Residual reuse is justified when that difference describes the physical action effects and the disturbance transfers as assumed. The representation and readout must preserve the coordinates in which the residual is reused.

## From causal identification to modular reuse

**Modularity** lets a world model retain useful components while replacing those affected by a change. Causal identification helps justify this reuse by establishing which action effects a transition component represents under stated assumptions. Reuse in a new setting then depends on which mechanisms remain stable. Causal models make that dependence explicit: the mechanisms outside the target of an intervention are assumed to remain unchanged <d-cite key="scholkopf2021toward,pearl2009causality"></d-cite>, and transportability asks which identified effects can be carried across settings <d-cite key="pearl2014transportability"></d-cite>.

For the tabletop robot, a new goal can reuse the action-effect model with a different utility, provided the state retains the variables that goal needs. A new camera can require adapting inference and observation decoding while preserving the physical transition. Changed friction can require updating motion dynamics while preserving object identities and positions. This is the advantage of selective reuse: several tasks can share the same learned mechanisms, and new data collection and training can focus on what changed.

Putting these components together requires the compatibility shown in the [component band in Figure 1](#component-compatibility): each output must have the meaning expected by the component receiving it. An encoder can preserve all the necessary information, and a transition model can predict action effects correctly, yet their combination can fail if they interpret the same state coordinates differently <d-cite key="kori2026unifying"></d-cite>. Correct alignment preserves the effects represented by a transition; whether those effects are causally justified and remain valid in a new setting must be established separately.

### Aligning encoders and dynamics

For a calculation we can follow by hand, consider a **four-position example** with $$p_R,p_B\in\{0,1,2,3\}$$. Each action advances its named block by one position, capped at 3; there is no contact interaction in this example. Start at $$(p_R,p_B)=(0,2)$$ and reward reaching $$p_R'=1$$.

A transition module expects states ordered as $$(p_R,p_B)$$. A replacement encoder instead produces $$z=(p_B,p_R)$$. Its own decoder and reward reader correctly treat the second coordinate as red. Connect it directly to the old transition module, and the predicted action ranking reverses.

<div class="l-body table-responsive" tabindex="0" role="region" aria-label="Component alignment and predicted rewards" markdown="1">
<div style="min-width:640px;" markdown="1">

| Physical action | Correct next state, in $$(R,B)$$ order | Unadapted output, read as $$(B,R)$$ | Predicted reward without alignment | Reward after alignment |
|---|---|---|---:|---:|
| Push red | $$(1,2)$$ | $$(3,0)$$ | 0 | 1 |
| Push blue | $$(0,3)$$ | $$(2,1)$$ | 1 | 0 |

</div>
</div>

For “push red,” the old module increments the first coordinate of its input $$(2,0)$$. The new reader interprets that as moving blue. Both the encoder–decoder pair and the old dynamics module are correct in their native coordinates. Their unadapted composition is wrong.

Let $$T(p_R,p_B)=(p_B,p_R)$$. Wrapping the old transition $$F$$ with the appropriate conversions gives

$$
\widetilde F(z,a)=T\,F(T^{-1}z,a).
$$

At $$z=(2,0)$$, the repaired red-push output is $$(2,1)$$, which the new reader correctly scores as success. No canonical latent ordering is necessary; the correspondence must be consistent.

The [tabletop simulation](#computational-worked-examples) shows how the same mismatch affects a learned motion model. Replace $$(p_R,p_B,U)$$ by $$(p_B,p_R,U)$$ while keeping the fitted transition, and let the readout follow the new ordering. Red's predicted outcome becomes independent of the push: the reader consumes what the transition treats as stationary blue. Both pushes therefore receive the same predicted reward.

When predicted rewards tie, our policy chooses the soft push ($$A=0$$), so it always pushes softly here. A hard push always produces greater expected displacement, giving an optimal-action rate of **0%** for **move farther**. For **reach blue**, the soft push is optimal in about half the scenes, giving about **50%**. The exact 0% figure depends on this tie-breaking convention; the coordinate mismatch has made the model unable to distinguish the effects of the two pushes.

**Calibration restores the decisions.** We sample 32 independent scenes and pair the two descriptions of each: $$r=(p_R,p_B,U)$$ and $$z=(p_B,p_R,U)$$. Least squares fits an affine map (a linear transformation plus an offset) in each direction. We then convert the new state to the old coordinates, apply the frozen transition, and convert its output back. The 32 scenes are a small fixed calibration budget for this demonstration. With noiseless three-coordinate states, four pairs would already determine an affine map if their input states do not all lie in one plane. Using 32 gives more equations than unknowns; we have not tested how accuracy changes with this budget.

On held-out states, both optimal-action rates return to **100%**, and the mean maximum prediction difference from the native model is below $$10^{-12}$$ position units. This precision is expected here: the mismatch is a permutation, and the noiseless calibration pairs span the coordinates. The adaptor restores the correspondence needed by the existing transition without retraining it.

<div class="l-page">
  <img class="img-fluid" data-zoomable src="{{ '/assets/img/2027-04-30-why-world-models-need-causality/component-reuse.svg' | relative_url }}" alt="Panel A shows 32 scenes represented in both coordinate systems, affine maps fitted in both directions, and the maps wrapped around the frozen transition. Panel B compares optimal-action rates for native components, a direct coordinate swap, and a calibrated swap. Calibration restores both task scores to 100 percent." style="width:100%;height:auto;display:block;" />
</div>
<div class="caption"><strong>Figure 6.</strong> <strong>A:</strong> Paired descriptions of 32 scenes calibrate affine maps into and out of the frozen transition's coordinate system. <strong>B:</strong> Native components choose the optimal action on both tasks. A direct swap reduces this rate to 0% for “move farther” and about 50% for “reach blue”; calibration restores both to 100%. After the direct swap, equal predicted rewards make the policy choose the soft push, explaining the 0% rate where the hard push is always better in expectation. Error bars show 95% bootstrap intervals for the mean across 24 runs. Calibration uses separate scenes, with no evaluation outcomes or task scores.</div>

The coordinate swap is deliberately simple so that we can follow the repair from start to finish: paired descriptions reveal the correspondence, and the fitted adaptor lets the existing transition use the new encoder's output correctly. With independently learned encoders, we would seek that correspondence by encoding the same recorded scenes with both encoders, or using synchronised views when the cameras differ. These scenes need to cover the positions, object configurations, and surface conditions expected in use. We can then fit an adaptor while keeping the transition frozen and check whether the original predictions and decisions are preserved on held-out scenes. Our example makes this process easy to inspect because an affine map is sufficient. For noisy or high-dimensional representations, choosing a suitable map and gathering enough calibration pairs become part of the learning problem.

If the models disagree, the remedy depends on the cause. Poor coverage calls for more varied calibration scenes, an inadequate map calls for a different adaptor, and missing information calls for a richer representation.

### What component alignment preserves

Figure 6 tests a single push. To see when alignment also preserves longer rollouts, assume the state retains the information those rollouts need. For a finite state space, write the intervention transition law as $$\mathbb P(r'\mid r,\operatorname{do}(a))$$. An invertible change of coordinates $$T$$ pairs each original state with a unique translated state. Their transition probabilities must agree:

$$
\widetilde{\mathbb P}(Tr'\mid Tr,\operatorname{do}(a))
=\mathbb P(r'\mid r,\operatorname{do}(a)).
$$

The other interfaces must agree too. Inference from the same observations must assign matching probabilities to corresponding states, and assembling corresponding attributes must produce corresponding feasible states. Policies must assign matching probabilities to the same physical actions. If the models encode those actions differently, their action representations must be translated too. In a shared observation frame, the observation and utility readouts require $$\widetilde{\mathbb P}(x'\mid Tr')=\mathbb P(x'\mid r')$$ and $$\widetilde{\mathcal U}(a,(x,Tr))=\mathcal U(a,(x,r))$$ for the queries that use them. Thus each component in the specification has a compatibility requirement.

Start the two models with matching probabilities over corresponding states. Their aligned policies and transitions give matching probabilities for the first action and next state. Repeating this reasoning at each step preserves the probability of every corresponding state–action sequence. With observation and utility readouts aligned too, the models predict the same observation distributions and expected task returns over any finite horizon, using the same discount. This connects the coordinate repair to **causal consistency**: agreement between models on the effects of corresponding interventions, formalised for structural equation models by Rubenstein and colleagues <d-cite key="rubenstein2017causal"></d-cite>.

#### Limits of coordinate alignment

Coordinate alignment cannot recover discarded information. In the two-position example, the reduced state $$z=p_R$$ maps $$(p_R,p_B)=(0,0)$$ and $$(p_R,p_B)=(0,1)$$ to the same $$z=0$$. Placing red beside blue requires $$a=0$$ in the first scene and $$a=1$$ in the second. An adaptor receiving only $$z$$ cannot distinguish them; blue's position must be retained or supplied as an additional input.

Matching transition probabilities also need not preserve episode counterfactuals. In the [line-crossing example](#line-crossing-example), both mechanisms give a 50% crossing rate under either command, yet predict opposite outcomes for command 1 after an observed failure under command 0. Preserving those answers requires agreement on the coupling between outcomes under alternative commands and on what the observation reveals about their shared disturbances. Using the same random seed in both models does not by itself establish that correspondence.

Finally, a change in the environment's response mechanism requires updating the affected transition component. If the response to a push changes at fixed positions and surface conditions, translating coordinates cannot restore the old transition's validity. Locating that change lets us focus new evidence and fitting on the motion mechanism while retaining other components whose assumptions still hold.

## Evaluating and building causal world models

### Evaluating the intended causal question

Each example exposes a failure that a good aggregate prediction loss or task score can miss. Evaluation of world models should therefore match the (causal) question the model is supposed to answer.

| Intended claim | An informative evaluation |
|---|---|
| Predict the logged process | Held-out prediction under the logging regime, with uncertainty calibration where relevant. |
| Preserve meaningful, useful state | Check object correspondence and recoverable properties on held-out scenes; test goals that require those properties and their relations. Such checks establish representational capabilities; causal interpretations also need appropriate evidence and assumptions. |
| Choose a new action policy | Responses under randomised or otherwise justified interventions, with state–action support reported. |
| Solve a different task | Reward changes chosen to require distinctions absent from the original task; report retained information and decision quality. |
| Answer episode counterfactuals | Compare the world model's predicted alternative outcome with a reference outcome from a known mechanism, holding the episode's initial state and disturbances fixed. State the coupling assumed for this comparison. |
| Reuse a component | Controlled changes of coordinates, slot identities, or units; compare physical predictions and decisions before and after calibration. |

Our counterfactual evaluation changes the push while keeping the episode's initial state and disturbance fixed. Comparing predictions with these reference outcomes measures accuracy under the specified SCM; the [line-crossing example](#line-crossing-example) explains why it does not establish that factual observations identify the coupling. Similarly, Figure 6 tests alignment under a known coordinate permutation. Independently learned components require their correspondence to be established and tested.

### Assembling a modular causal world model

A world model can learn representations and dynamics before its future tasks are known. Its components may also have been trained separately or with different objectives. The evaluations above can be applied ex post, as those learned components are assembled into a modular causal world model, to assess which uses their combination can support.

The proposed use can cover a family of goals, interventions, or changes of environment. We can assess these capabilities while leaving many latent coordinates uninterpreted. The required precision concerns the actions and outcomes we claim to model, the evidence for those claims, and the assumptions needed to carry them through the components. The examples suggest three complementary checks:

- **Causal support.** Assess whether the available data and assumptions justify the action effects used by the assembled model. Randomised interaction or a justified adjustment for confounding can support that assessment, with coverage of the relevant actions and states. Episode counterfactuals also require assumptions about how disturbances connect outcomes under alternative actions.
- **Available information.** Examine whether the information needed for the proposed use reaches the relevant components through the learned state, history, or goal inputs. Blue's position can remain encoded in unnamed features; the policy must still be able to use it when the goal requires it.
- **Component compatibility.** Check that connected components agree on state coordinates, object identities, units, and physical action meanings. Paired observations can help fit adaptors, while comparisons of physical predictions and decisions test whether the assembled system preserves the capabilities of its components.

These checks apply across observation prediction, representation prediction, and decision-oriented learning. A new goal can expose missing information in any of them; replacing an encoder can disrupt the connection between dynamics and task readouts; changing the action-selection policy can expose confounding. The learning objective helps locate the components to examine, but the causal justification concerns the combined system.

The assessment can expand as evidence and intended uses evolve. A failed check may call for more informative data, a richer representation, an adaptor, or an updated response mechanism. Learning and assembly can then continue while retaining components whose assumptions still hold. Successful checks provide evidence for the questions and settings tested. Broader reuse requires further evidence or assumptions about what remains stable. A complete causal graph and a physical interpretation of every latent coordinate are not prerequisites for this process; the causal claims made for the assembled model still need justification.

The component perspective has its own limits. Entities and pairwise relations are useful for our tabletop, but fields, deformable objects, and distributed mechanisms may need other representations. Under partial observability, a distribution over histories or latent states may be essential. Hidden confounding can remain after object discovery. Explicit graphs and modules do not remove these difficulties <d-cite key="scholkopf2021toward"></d-cite>.

Exact equivalence also idealises learning. A calibrated adaptor can be inaccurate, and a planner can visit states rarely represented in its training data. Practical reuse therefore needs checks on the composed system's trajectories and decisions, alongside local component checks. The questions are how much error the intended query tolerates and whether the available evidence controls it.

World models need causality when their predictions are used to change what happens. The causal literature helps establish which action effects and mechanisms the evidence supports, and supplies assumptions for episode counterfactuals and reuse across settings. The *understanding layer* must retain the information those questions require, while compatible interfaces preserve its meaning as components work together. **Understanding what learned world models represent, together with causal analysis of what remains valid under change, provides a basis for assessing their robustness and transferability.**

This analysis can guide learning as well as evaluation. Future work could investigate how to combine representations learned from video, dynamics learned through interaction, and planners trained for different goals, while preserving the capabilities each contributes. Learning the correspondences between those components would need to go hand in hand with quantifying how errors affect the assembled model's decisions. When reuse fails, causal analysis could help choose observations or interventions that distinguish a changed mechanism from missing information or an incompatible interface. Benchmarks could then test whether such systems adapt more reliably with less data and retraining. The broader goal is world models that accumulate knowledge they can retain, combine, and revise as their tasks and environments change.

<script>
// Keep Distill's reference previews and make each citation number navigable.
(() => {
  function initialiseCitationLinks() {
    const article = document.querySelector("d-article");
    if (!article || !window.customElements) return;
    customElements.whenDefined("d-cite").then(() => {
      const citations = [...article.querySelectorAll("d-cite[key]")];
      function refresh() {
        const references = [...document.querySelectorAll("d-citation-list .references > li[id]")];
        if (!references.length) return;
        const numbers = new Map(references.map((entry, index) => [entry.id, index + 1]));
        references.forEach(entry => { entry.style.scrollMarginTop = "5rem"; });
        citations.forEach(citation => {
          const label = citation.shadowRoot?.querySelector(".citation-number");
          if (!label) return;
          const keys = [...new Set(citation.getAttribute("key").split(",").map(key => key.trim()))];
          if (keys.some(key => !numbers.has(key))) return;
          keys.sort((a, b) => numbers.get(a) - numbers.get(b));
          const signature = keys.map(key => `${key}:${numbers.get(key)}`).join(",");
          if (label.dataset.cwmReferences === signature) return;
          label.replaceChildren(document.createTextNode("["));
          keys.forEach((key, index) => {
            if (index) label.append(document.createTextNode(", "));
            const link = document.createElement("a");
            link.href = "#" + encodeURIComponent(key);
            link.textContent = numbers.get(key);
            link.setAttribute("aria-label", "Go to reference " + numbers.get(key));
            link.style.color = "inherit";
            link.style.textDecoration = "none";
            label.append(link);
          });
          label.append(document.createTextNode("]"));
          label.dataset.cwmReferences = signature;
        });
      }
      const observer = new MutationObserver(refresh);
      const referenceList = document.querySelector("d-citation-list");
      if (referenceList) observer.observe(referenceList, {childList: true, subtree: true});
      citations.forEach(citation => {
        if (citation.shadowRoot) observer.observe(citation.shadowRoot, {childList: true, subtree: true});
      });
      refresh();
    });
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initialiseCitationLinks, {once: true});
  } else {
    initialiseCitationLinks();
  }
})();
</script>
