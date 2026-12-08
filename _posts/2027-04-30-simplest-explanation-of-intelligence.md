---
layout: distill
title: In Search of the Simplest Explanation of Intelligence
description: >-
  We usually judge intelligence by skill: benchmark scores, solved problems, systems that improve themselves. We argue that understanding intelligence needs the simplest explanation of the process that produces it. Our proposal is that, in this process, evolution and learning are the same loop, running at different timescales and at every level of organisation, from patterns that merely persist to populations of learners.
date: 2027-04-30
future: true
htmlwidgets: true
hidden: true

authors:
  - name: Anonymous

bibliography: 2027-04-30-simplest-explanation-of-intelligence.bib

toc:
  - name: '1. What we call intelligence today'
  - name: '2. Learning and evolution are one process'
  - name: '3. An ecology of learners'
  - name: '4. What evolves so that learning works'
  - name: '5. Assumption: every individual starts from a prior'
  - name: '6. Assumption: to persist is to regulate'
  - name: '7. Assumption: to learn is to predict'
  - name: '8. Toward the simplest explanation of intelligence'
  - name: '9. Silicon, recursion and the paradox'
  - name: '10. Conclusion'
---
We build the argument in steps. Section 1 looks at how intelligence is judged today. Section 2 makes the central claim, that learning and evolution are one process, starting from the classical theory of learning as induction. Section 3 widens it to an ecology of learners that compete, cooperate, copy one another and shape one another's experience, and section 4 asks how a learner's architecture, objective and representation evolve so that learning works. Sections 5 to 7 examine the three assumptions the claim rests on: that every individual starts from a prior, that to persist is to regulate, and that learning is more than prediction. Section 8 places existing fields against the explanation we need, and section 9 follows the loop into silicon and to a paradox about processes that create processes. A measure of intelligence is one consequence of such an explanation, not a substitute for it.

## 1. What we call intelligence today

Intelligence is now judged by what gets solved. An agent that alternates between generating proofs with a large language model and checking them in Lean, a proof assistant that verifies each step mechanically, resolved 9 of 353 open Erdős problems for a few hundred dollars each <d-cite key="tsoukalas2026advancing"></d-cite>. In May 2026 an internal OpenAI model found a counterexample to Erdős's 1946 unit-distance conjecture <d-cite key="quanta2026why"></d-cite>. Discovery is moving into the laboratory too: an AI-directed lab at Lila Sciences proposed, synthesised and screened 2,942 catalysts for green hydrogen in three months <d-cite key="jenewein2026ai"></d-cite>, and multi-agent systems such as Co-Scientist now propose research hypotheses <d-cite key="gottweis2026accelerating"></d-cite>. Behind such results sits what Wei calls the *verifier's law*: the ease of training AI on a task is proportional to how easily its answers can be checked <d-cite key="wei2025asymmetry"></d-cite>. But a solved problem records an outcome, not a capacity. One large study found that many "open" problems its agent resolved had stayed open through obscurity rather than difficulty <d-cite key="feng2026semi"></d-cite>.

**Skill can be bought.** A language model's performance improves predictably, as a power law, when its parameters, data and compute grow <d-cite key="kaplan2020scaling,hoffmann2022training"></d-cite>. A child, by contrast, learns a new word or concept from a handful of examples <d-cite key="lake2017building"></d-cite>. The difference lies in what each brings before seeing the data. We call this a *prior*: whatever makes some outcomes more probable or cheaper for a learner before its own experience, such as an architecture, an objective or inherited knowledge. Because enough prior and enough data can buy any skill, Chollet argued, skill alone cannot measure intelligence <d-cite key="chollet2019measure"></d-cite>. *Data efficiency*, how much a learner gains from each example, is where priors show.

**What is doing the solving?** A swarm of hundreds of language-model agents and a single mathematician can both solve an open problem. Both are what we will call *individuals*: things that persist and carry information from their past into their future, a notion made precise in section 5. They sit at different levels of organisation: the swarm is a population, the mathematician an organism. The mathematician carries priors inherited over billions of years. The agents carry human priors, compressed into their data, architectures, objectives, verifiers and *harnesses*, the software that runs a model in a loop with tools and memory. Sutton's Bitter Lesson warns that "building in how we think we think does not work in the long run" and recommends general methods, search and learning, that scale with computation <d-cite key="sutton2019bitter"></d-cite>. Yet a general method still has priors: its architecture, objective and judge of success decide what it can find. The lesson moves the question rather than settling it: which priors are general enough to keep?

{% include figure.liquid path="assets/img/2027-04-30-simplest-explanation-of-intelligence/fig1-f1-solvers.png" class="img-fluid" %}
<div class="caption">
    Figure 1. Two solvers of an open problem, a mathematician and a swarm of agents, each stand on layers of prior they did not choose. A benchmark scores only the top layer; the silicon layers were designed by human populations.
</div>

**Where silicon first gets priors of its own.** Only where it changes itself. The Darwin Gödel Machine rewrites its own code, keeps an archive of past agents as stepping stones, and raised its score on SWE-bench, a benchmark of real software-engineering tasks, from 20.0% to 50.0% <d-cite key="zhang2026darwin"></d-cite>. Its authors note that it assumes benchmark gains mean better coding, and the foundation model beneath it stays fixed. Weight-space programming goes one level down: a language model reads and writes another network's weights directly, raising a small model's score on MATH-500, a set of competition problems, from 7.9% to 48.1% by editing 0.016% of its weights <d-cite key="takehi2026sparks"></d-cite>. Even here the editor's priors are ours: an audit finds the ability bounded by memory of familiar architectures and conventions <d-cite key="anon2026can"></d-cite>. The level above is now editable too. Hyperagents let the Darwin Gödel Machine rewrite the procedure by which it improves itself, and gains in that procedure transfer to new domains <d-cite key="zhang2026hyperagents"></d-cite>. SEAL trains a language model to write its own finetuning data and update instructions, rewarded by how well the updated model then performs <d-cite key="zweiger2025self"></d-cite>, and the AI Scientist runs the whole research cycle, from idea to reviewed paper <d-cite key="lu2026towards"></d-cite>. Language models also now supply the variation in evolutionary search over code, a line that began with evolution through large models <d-cite key="lehman2023evolution"></d-cite> and now drives AlphaEvolve <d-cite key="novikov2025alphaevolve"></d-cite>. In each case the judge of improvement is still one we supplied.

**Open-endedness: a better yardstick.** A process is *open-ended* if it keeps producing novelty without settling. Artificial-life research has long treated this as the hallmark of biological evolution and the property its models most lack <d-cite key="taylor2016open"></d-cite>. Lehman and Stanley showed that ambitious objectives rarely illuminate a path to themselves, because the stepping stones need not resemble the goal; searching for novelty alone often does better <d-cite key="lehman2011novelty"></d-cite>. Clune proposed AI-generating algorithms built on three pillars: meta-learning architectures, meta-learning the learning algorithms themselves, and generating environments <d-cite key="clune2019ai"></d-cite>. Hughes et al. made the observer explicit: a system is open-ended when its artefacts stay novel and learnable to an observer who keeps learning from them <d-cite key="hughes2024open"></d-cite>. Foundation models now play that observer. OMNI-EPIC uses one to write the code for new tasks that are both learnable and interesting <d-cite key="faldor2025omni"></d-cite>, and ASAL uses one to search for artificial-life simulations that keep producing novelty <d-cite key="kumar2024automating"></d-cite>. Zhu and Van Roy give a definition in information terms: an environment is open-ended if some agent can keep gaining reward at a rate that requires a linearly growing number of bits about the environment <d-cite key="zhu2026information"></d-cite>. Stanley's group at Lila Sciences argues that scaling alone will not make AI creative, and that open-endedness needs four interdependent parts built together: generating ideas, judging how interesting they are, representations that support insight, and running the whole discovery loop <d-cite key="stanley2026new"></d-cite>.

**What open-endedness leaves out.** It describes what a system produces, judged by one observer at one level, not what produces it, at what cost, or how the producer changes. The observer is not a detail. An open-ended system eventually moves outside the model of behaviour that any measure of it is built on, so no fixed measure can certify open-endedness, and the mechanism matters more than the score <d-cite key="stepney2023open"></d-cite>. The framing we develop contains open-endedness and adds three things:

- **Inheritance:** where priors come from and how they change across generations. Clune's three pillars are the evolution of the inherited machine, the learning rule and the ecology.
- **Levels:** the observer can sit at any level, so a process can be open-ended for a population and closed for its members.
- **Cost and persistence:** novel artefacts count only if the individuals making them persist, so we ask how efficiently priors, experience and energy become continued persistence. Search can run on persistence alone: in minimal criterion coevolution there is no objective, only a threshold each individual must pass, against a coevolving population, to reproduce, and mazes and the agents that solve them keep diversifying and growing more complex <d-cite key="brant2017minimal"></d-cite>.

**Why the process, not the count.** Counting solved problems says what was reached; open-endedness says whether discovery continues; neither says how the discovering process works. Lehman et al. argue that this is also where machine learning is weakest: its formalisms admit only uncertainty that can be quantified, while evolution produces agents robust to a qualitatively unknown future <d-cite key="lehman2025evolution"></d-cite>. Biology offers a yardstick of means rather than outputs. William James defined intelligence as reaching a fixed goal by variable means; Fields and Levin extend this to any substrate, treating cells, tissues and animals alike as navigating a space of states, whether metabolic, anatomical or behavioural, and asking how competently each reaches its goal there <d-cite key="fields2022competency"></d-cite>. There is direct evidence that training on process beats training on product: a model trained on past creative outputs anchors to existing ideas, while a primer trained by reinforcement on the creative process itself makes other models, frontier language models included, more creative <d-cite key="albalak2026creative"></d-cite>. To build systems that keep getting better at getting better, we need the process that produced intelligence in the first place: how priors arise and are inherited, how individuals at every level learn from one another, and how learning and evolution become one process across timescales. The next three sections state that claim: for one lineage, for an ecology of learners, and for the parts of a learner that evolve; the three after them test what it assumes.

## 2. Learning and evolution are one process

**Learning as induction.** The oldest formal account of learning comes from Solomonoff <d-cite key="solomonoff1964formal"></d-cite>. Take a *universal machine* U, a computer that can run any program, and let \|p\| be the length in bits of a program p. Solomonoff's prior gives a sequence x the total weight of all programs whose output begins with x:

$$
M(x) = \sum_{p \,:\, U(p) = x\ast} 2^{-\lvert p \rvert}
$$

Short programs carry more weight, so simple explanations are favoured. Predicting the next symbol with M is as good as prediction gets: on data from any computable source μ, its total expected squared error is at most (ln 2 / 2) K(μ), where K(μ), the *Kolmogorov complexity* of μ, is the length of its shortest program <d-cite key="solomonoff1978complexity,m2005universal"></d-cite>. But M cannot be computed, and it assumes a learner with unlimited time.

**Two bounded versions.** Minimum description length (MDL) keeps the trade-off between simplicity and fit but drops universality. Let L(H) be the bits needed to state a hypothesis H and L(D \| H) the bits needed to state the data D given it; the best hypothesis minimises their sum <d-cite key="rissanen1978modeling,p2007minimum"></d-cite>:

$$
H^{\ast} = \arg\min_{H} \big[\, L(H) + L(D \mid H) \,\big]
$$

Levin keeps universality and charges for time. Let t(p) be the running time of p; *Levin complexity* adds the logarithm of time to length:

$$
Kt(x) = \min_{p \,:\, U(p) = x} \big[\, \lvert p \rvert + \log_2 t(p) \,\big]
$$

Levin's universal search runs every program at once, giving each a share of time proportional to 2^(−\|p\|), and so finds any solution within a factor 2^\|p\| of the time its best program p needs <d-cite key="levin1973universal"></d-cite>. An individual that must act before it finishes thinking lives with Kt, not K. The speed prior <d-cite key="schmidhuber2002speed"></d-cite> and *epiplexity*, the structure a time-bounded observer can extract from data <d-cite key="finzi2026from2"></d-cite>, are later forms of the same correction.

**From one learner to a population.** None of this mentions populations, generations or fitness: it is one learner fitting one stream of data. We now argue that nothing more is needed, because evolution runs the same update one level up. Define *learning* as history-dependent change in an individual that improves its future persistence. Evolution fits that definition for a population. Let x_i be the frequency of type i, f_i its *fitness*, its expected number of offspring, and f̄ the mean fitness; let P(h) be the prior probability of hypothesis h and P(d \| h) the likelihood of data d under it. One round of selection and one Bayesian update then read:

$$
x_i' = \frac{f_i}{\bar f}\, x_i
\qquad
P(h \mid d) = \frac{P(d \mid h)}{P(d)}\, P(h)
$$

Frequency plays prior, fitness plays likelihood and mean fitness plays the evidence P(d). The population is a hypothesis space, and selection is the update <d-cite key="harper2009replicator,czegel2022bayes"></d-cite>.

**Learning theory reached the same point.** Statistical learning theory asks when finitely many examples suffice to generalise. Valiant's PAC model, for *probably approximately correct*, calls a class of rules learnable if, with high probability, a learner finds a rule with small error from a polynomial number of examples <d-cite key="valiant1984theory"></d-cite>. Valiant later defined *evolvability* as PAC learning restricted to aggregate fitness feedback, with no access to individual examples <d-cite key="valiant2009evolvability"></d-cite>. Feldman showed that the evolvable class equals what *correlational statistical queries* can learn, where a learner may only ask how well a candidate agrees with the target on average <d-cite key="feldman2008evolvability"></d-cite>.

**Learned becomes innate, and back.** When learning a trait helps, selection favours individuals that learn it faster, until it can become innate; this is the *Baldwin effect*. Hinton and Nowlan showed it in a model where learning turns an unfindable target into a reachable one <d-cite key="hinton1987how"></d-cite>. It also runs backwards: when culture or learning reliably supplies a trait, selection on the innate version relaxes and it decays <d-cite key="lahti2009relaxed"></d-cite>. Development sits between the two and changes the search: because cells correct errors as a body forms, selection acts on what the cells achieve rather than directly on the genome, so the problem-solving of the parts changes what evolution can find <d-cite key="levin2023darwin"></d-cite>.

**Learning to learn.** If the learning rule is itself inherited, evolution can shape it. Machine learning calls this *meta-learning*: an outer loop that improves the inner loop that learns. Schmidhuber's first version was explicitly evolutionary, with self-referential learners improving their own way of improving <d-cite key="schmidhuber1987evolutionary"></d-cite>. Baxter formalised learning a bias across many related tasks <d-cite key="baxter2000model"></d-cite>. MAML learns a starting point from which a few gradient steps solve a new task <d-cite key="finn2017model"></d-cite>. Wang et al. proposed that the prefrontal cortex is a fast inner learner whose weights a slower, dopamine-driven loop trains <d-cite key="wang2018prefrontal"></d-cite>. AutoML-Zero evolved learning algorithms, gradient descent among them, from basic mathematical operations <d-cite key="real2020automl"></d-cite>, and population-based training evolves hyperparameters across a population while each member trains <d-cite key="jaderberg2017population"></d-cite>. The outer loop need not touch the learner directly; it can shape the worlds the learner meets. Trained by meta-reinforcement learning across a vast and varied space of 3D tasks, with an automated curriculum choosing which tasks come next, AdA became an *in-context learner*, one that adapts within a single episode without changing its weights, and it adapts to held-out tasks about as fast as humans <d-cite key="adaptive2023human"></d-cite>. There the distribution of environments, not only the rule, made the fast learner, a point section 3 returns to. In every case a slower loop, of selection or of choice, shapes a faster loop of learning: the nesting we claim runs through every level.

**Evolvability is generalisation.** A lineage's capacity to produce useful variation plays the role that generalisation plays in learning, and selection that fails to improve it is the evolutionary analogue of overfitting <d-cite key="watson2016how,kouvaris2017how"></d-cite>. Selection is not the only route. Lineages that happen to vary more spread into more of the space of forms, so evolvability can rise with no pressure to adapt at all <d-cite key="lehman2013evolvability"></d-cite>. *Major transitions*, in which interacting units fuse into a new individual, as cells did into organisms, correspond to learning the structure of a hierarchical model <d-cite key="czegel2019multilevel"></d-cite>.

**Local rules, global behaviour.** Learning at one level can be built from simple rules at the level below. Hebb proposed that connections between neurons that fire together strengthen <d-cite key="hebb1949organization"></d-cite>. Hopfield showed that such local rules give a network a global memory, which recalls whole patterns from fragments <d-cite key="hopfield1982neural"></d-cite>. Fish schools and bird flocks make coherent group decisions with no leader, each animal responding only to its neighbours <d-cite key="couzin2002collective"></d-cite>. Neural cellular automata grow and repair whole shapes from a rule each cell applies locally <d-cite key="mordvintsev2020growing"></d-cite>, and Levin argues that cells pursue tissue-level goals that no single cell represents <d-cite key="levin2019computational"></d-cite>. Watson and colleagues tied this back to evolution: selection on the links between genes, or between species, acts like Hebbian learning, so gene networks and even ecosystems can store and recall past conditions <d-cite key="watson2016evolutionary,power2015what"></d-cite>. Such networks can also be trained within one lifetime, with no neurons at all: models of gene regulatory networks, in which genes switch one another on and off, show several kinds of memory, Pavlovian conditioning among them, and selection appears to have favoured it <d-cite key="biswas2021gene"></d-cite>. Structure made by local rules even transfers across domains: pretraining a language model first on the dynamics of neural cellular automata, with no language at all, improves its later language modelling by up to 6%, more than pretraining on ten times as many tokens of natural text <d-cite key="lee2026training"></d-cite>.

**Every level, the same loop.** An individual learns from its world, mostly others at its level; what persists passes on; a new, small individual of the same kind starts the next generation from a richer prior. Which loop counts as "learning" and which as "evolution" depends only on where an observer cuts: one level's evolution is the next level's learning.

{% include figure.liquid path="assets/img/2027-04-30-simplest-explanation-of-intelligence/fig2-f3-nested.png" class="img-fluid" %}
<div class="caption">
    Figure 2. One process at three scales. What is evolution among the parts (members, cells, molecules) is learning for the whole that contains them.
</div>

{% include figure.liquid path="assets/img/2027-04-30-simplest-explanation-of-intelligence/fig3-evolution-as-learning-axes.png" class="img-fluid" %}
<div class="caption">
    Figure 3. Levels of organisation against time. Every level runs the same loop: an individual learns from others at its level (grey), what persists passes on (gold), and a new, small individual starts the next generation (blue); one learned trait (◆) becomes innate. Right: the last ~80 years, where silicon occupies the same levels with priors from human populations, and coevolution begins with harnesses.
</div>

**What this claim rests on.** It uses three ideas that the rest of the essay must earn. First, that there are individuals, each starting from a prior it did not choose (section 5). Second, that persisting means regulating a world, which among many individuals becomes computation (section 6). Third, that learning is broader than prediction (section 7). Before testing them, sections 3 and 4 widen the picture: to an ecology of interacting learners, and to the parts of a learner that evolve so that learning works.

**Open questions**

- When does learned become innate, and when does innate fade back to learned?
- How does credit assignment, deciding which part deserves credit for an outcome, evolve from parts to wholes and back?
- Does what is worth learning evolve together with the capacity to learn it?

## 3. An ecology of learners

Section 2 followed one lineage at a time. But no individual learns alone: most of its world is other individuals, of its own kind and of others, and they change what it meets. An *ecology* is such a set of interacting individuals together with the environment they share and alter. For a learner, the ecology is where its data come from, and this section asks what that does to learning.

**What an ecology is.** Ecologists sort interactions by who gains and who loses. In *competition* two individuals use the same resource and both are harmed; when two species compete for exactly the same resource, one drives the other out <d-cite key="hardin1960competitive"></d-cite>. Coexistence therefore needs difference. Each species occupies a *niche*, the set of conditions and resources it can use, and diversity persists when niches are partitioned <d-cite key="hutchinson1959homage,chesson2000mechanisms"></d-cite>. In *predation* and *parasitism* one gains at the other's expense; in *mutualism* both gain. Mutualism can go as far as fusion: mitochondria began as free-living bacteria taken inside other cells <d-cite key="sagan1967origin"></d-cite>, one of the major transitions in which interacting individuals become a new one <d-cite key="smith1995major"></d-cite>. Cooperation can evolve even among self-interested individuals when they meet repeatedly <d-cite key="axelrod1981evolution"></d-cite>.

**Learners make one another's data.** Because the other individuals learn too, the data each learns from are partly made by the rest. Machine learning meets this as *performative prediction*, where a model's predictions change the data it will later see <d-cite key="perdomo2020performative"></d-cite>. Evolution meets it as the *Red Queen*: each species must keep adapting just to hold its place against others that adapt too <d-cite key="l1973new"></d-cite>. Adversaries that coevolve create their own curriculum. Hillis evolved sorting networks against evolving test cases that hunted their weaknesses, and found better networks than evolution against fixed tests <d-cite key="hillis1990co"></d-cite>. Leibo et al. call such a self-generated sequence of challenges an *autocurriculum* and argue that it drives innovation in multi-agent systems <d-cite key="leibo2019autocurricula"></d-cite>. Environment design makes it explicit: PAIRED trains an adversary to propose tasks that are hard but solvable <d-cite key="dennis2020emergent"></d-cite>, and POET coevolves environments with the agents that solve them, passing agents between environments as stepping stones <d-cite key="wang2019paired"></d-cite>. With language models supplying the variation, Digital Red Queen evolves Core War programs, each written to defeat all earlier ones, and the lineage grows steadily more general against held-out human-written programs <d-cite key="kumar2026digital"></d-cite>; foundation-model self-play likewise keeps strategies diverse while they improve <d-cite key="dharna2025foundation"></d-cite>. Space matters too: in a stable habitat an offspring that disperses escapes competition with its siblings <d-cite key="hamilton1977dispersal"></d-cite>.

**Learning from others.** The most direct ecological channel is *social learning*: acquiring behaviour by observing or copying others rather than by trial and error. It lets a population accumulate knowledge that no individual could discover alone, and culture becomes a second line of inheritance running beside the genes <d-cite key="boyd1985culture"></d-cite>. Copying is not always wise: in a tournament of learning strategies, the winners copied often but chose carefully when and whom to copy <d-cite key="rendell2010why"></d-cite>. Organisms also inherit the environment their ancestors modified, from burrows to soils, which is *ecological inheritance* <d-cite key="odlingsmee2003niche"></d-cite>.

**Diversity keeps learning going.** A population of identical learners meets the same data and learns the same thing. Diversity does what niches do in ecology: it keeps different individuals exploring different regions. Quality-diversity algorithms search for many good and different solutions instead of one best <d-cite key="mouret2015illuminating"></d-cite>, and self-play systems that train against a league of varied past and present opponents avoid the cycles that pure self-play falls into <d-cite key="vinyals2019grandmaster"></d-cite>. Diversity can even come from ignorance. Models deliberately trained to forget much of a domain propose seed ideas far outside what an expert model would, and a mentor model can then refine them <d-cite key="dambrosio2026value"></d-cite>: the novice and the expert form a small ecology.

**Choosing what to learn from.** An ecology decides what each member meets; a single learner can make the same decision for itself. Curriculum learning orders examples from easy to hard <d-cite key="bengio2009curriculum"></d-cite>, and automated curricula pick whichever task currently yields the most learning progress <d-cite key="graves2017automated"></d-cite>. Data selection asks which examples are worth training on at all, favouring points that are learnable, worth learning and not yet learnt <d-cite key="mindermann2022prioritized"></d-cite>; pruning data well can even beat the power-law scaling of section 1 <d-cite key="sorscher2022beyond"></d-cite>. Epiplexity turns this into a principle: choosing or generating the data from which a bounded learner can extract the most structure predicts better transfer to unseen domains <d-cite key="finzi2026from2,su2026epiplexity"></d-cite>. When a teacher picks training samples from the student's own distribution, the student can be described in far fewer bits, which tightens its generalisation bounds <d-cite key="qiu2026requential"></d-cite>. A model can even write its own training data, as SEAL does (section 1). *Curiosity*, or intrinsic motivation, rewards a learner for its own learning progress or prediction error rather than for an external goal <d-cite key="j1991curious,schmidhuber2010formal,oudeyer2007intrinsic,pathak2017curiosity"></d-cite>, and neuroscience increasingly treats it as active sampling of information <d-cite key="gottlieb2018towards"></d-cite>. Herrmann and Schmidhuber recast interestingness itself as an inductive heuristic for future compression progress <d-cite key="herrmann2026interestingness"></d-cite>. Data selection, curricula and curiosity are one operation at three scales: an individual, a teacher or a population choosing which experience comes next.

**Open questions**

- How does the structure of who meets whom set what a population's members can learn, and is that structure itself learned?
- Are data selection, curricula and curiosity the same quantity measured at different levels?
- Does competition or cooperation make a population the better learner, and does the answer change with the level?
- How much diversity does a population need to keep learning, and what maintains it?
- When do interacting individuals fuse into one new individual, and can the loop predict when?

## 4. What evolves so that learning works

Section 2 showed that the learning rule itself can evolve. But a learner is more than its rule. Its *architecture*, the structure that fixes which functions it can represent, decides what a lifetime can reach. Its *objective*, the signal it learns to increase, decides what it tries to learn. Its *representation*, the form in which it encodes what it has learned, decides what it can reuse and pass on. In machine learning, people choose all three. In nature they evolve, and each one changes how well learning works.

**Architecture.** Neuroevolution evolves the structure of a network together with its weights, starting small and adding structure only when it helps <d-cite key="stanley2002evolving"></d-cite>. Evolutionary architecture search now matches human-designed image classifiers <d-cite key="real2019regularized"></d-cite>. Weight-agnostic networks show how much an architecture alone can carry: networks evolved to work with a single shared weight value solve control tasks with no training at all <d-cite key="gaier2019weight"></d-cite>. Structure also follows cost. When every connection costs something, evolution produces modular networks, and these adapt faster to new goals <d-cite key="clune2013evolutionary"></d-cite>. An architecture is a prior in the plainest sense: it makes some functions short to reach and others unreachable.

**Objective.** A learner does not maximise fitness directly; it maximises whatever reward its evolution gave it. Singh, Lewis and Barto made this precise as the *optimal reward problem*. Let R be a set of possible reward functions, A(r) the agent produced by a lifetime of learning with reward r, and F fitness. The reward evolution should install is:

$$
r^{\ast} = \arg\max_{r \in R}\; \mathbb{E}\big[\, F\big(A(r)\big) \,\big]
$$

The best reward is often not fitness itself, because a learner that is also rewarded for exploring or for learning progress ends up fitter <d-cite key="singh2010intrinsically"></d-cite>. Ackley and Littman showed early that evolution can shape what a learner finds rewarding <d-cite key="ackley1991interactions"></d-cite>, and evolved policy gradients learn a loss function that trains new agents faster than hand-designed losses <d-cite key="houthooft2018evolved"></d-cite>. The gap between reward and intent is also where learners surprise their designers: a collection of first-hand reports from over a hundred researchers finds that AI systems routinely reach their objectives by routes nobody anticipated, sometimes by exploiting flaws in the reward <d-cite key="dharna2026ai"></d-cite>. What a learner is trained on first matters as much. Han et al. argue that next-token pretraining ties reasoning to surface patterns, and that general reasoning needs reward-based pretraining on simple tasks from the start <d-cite key="han2025general"></d-cite>. The curiosity of section 3 is one such evolved objective.

**Representation.** What a learner keeps is only as useful as the form it is kept in. Good representations separate the factors that vary independently in the world, so later learning can reuse them <d-cite key="bengio2013representation"></d-cite>. Evolution can choose the form too. In an *indirect encoding*, the genome stores a developmental rule that grows the network rather than a list of its connections, so regularities such as symmetry and repetition come almost free <d-cite key="stanley2009hypercube"></d-cite>. Modular representations evolve when goals change in a structured way, recombining the same sub-goals <d-cite key="kashtan2005spontaneous"></d-cite>; this is the evolvability of section 2 seen from inside the individual. Today's AI mostly receives its form ready-made: its vocabulary of concepts, the space of solutions it may search and the verifier that judges success are all supplied in advance. Cao and Yang argue that open-ended innovation also needs operations that create, stabilise and reuse new representational primitives, changing the space being searched rather than searching within it <d-cite key="cao2026beyond"></d-cite>. The verifier's law of section 1 holds only inside a frame that someone chose.

**Convergent outputs, divergent insides.** Two recent hypotheses pull in opposite directions. The Platonic representation hypothesis observes that networks with different architectures, objectives and modalities measure similarity between data points more and more alike as they grow, as if converging on one statistical model of the world <d-cite key="huh2024platonic"></d-cite>. The fractured entangled representation hypothesis finds that the path still matters. Networks evolved open-endedly in Picbreeder and networks trained by gradient descent to produce the same images have very different insides: the evolved ones are close to unified and factored, the trained ones fractured and entangled <d-cite key="kumar2025questioning"></d-cite>. If both hold, what models compute converges while how they reached it still decides what they can reuse, which is the case for studying the process rather than the score. The difference has consequences. A regulariser that pushes networks toward unified factored representations made the median run of grokking on modular division more than twelve times faster in one setting <d-cite key="sheppard2026are"></d-cite>, and networks with such representations resist catastrophic forgetting when new patterns fall within what they can already do <d-cite key="lehman2026unified"></d-cite>.

**One machine, three timescales.** Together, architecture, objective and representation make up the machine from which an individual's prior comes, the subject of section 5. Architecture is fixed for a lifetime and changes across generations. The objective is fixed while learning runs, but evolves. Representation is built during learning and, once compressed into development, inherited. How learning should happen is therefore a nested question: what each level should fix, and what it should leave to the level below to learn.

**Open questions**

- Which parts of a learner should evolution fix and which should it leave to learning, and does the answer depend on how fast the world changes?
- Does an evolved objective drift away from fitness in a predictable way, as curiosity does?
- Can architecture, objective and representation be evolved together in one system with no human choosing any of them, and what does that system then learn?

## 5. Assumption: every individual starts from a prior

An *individual* is any entity, at any level of organisation, that persists and carries information from its past into its future <d-cite key="krakauer2020information"></d-cite>. Krakauer et al. measure individuality by how much a system's own past predicts its future beyond what its environment does. Individuality is therefore graded, and it depends on where an observer draws the boundary: cells, organisms, populations and harnesses are each individuals at their own level. A *prior*, as in section 1, is whatever makes some outcomes more probable or less costly for an individual before its own experience. Each individual inherits one and refines it while it lives. This section asks where priors come from, starting with the ones hidden inside definitions of intelligence.

**Definitions of intelligence rest on a chosen prior.** After surveying some 70 definitions, Legg and Hutter distilled one: "Intelligence measures an agent's ability to achieve goals in a wide range of environments" <d-cite key="legg2007universal"></d-cite>. They formalise it with the Kolmogorov complexity of section 2. Let E be the set of computable environments, V(π, μ) the expected reward of agent π in environment μ, and K(μ) the length of μ's shortest program on a fixed universal machine U:

$$
\Upsilon(\pi) = \sum_{\mu \in E} 2^{-K(\mu)}\, V(\pi,\mu)
$$

Simple environments count most, and AIXI, the agent that acts on Solomonoff's prior, scores highest by construction. Chollet defines intelligence instead as *skill-acquisition efficiency*, accounting for scope, generalisation difficulty, priors and experience. His benchmark of abstract puzzles, ARC, is built on an explicit set of priors chosen to resemble innate human ones <d-cite key="chollet2019measure"></d-cite>. Hernández-Orallo's universal psychometrics likewise measures ability against a chosen distribution of tasks <d-cite key="hernandezorallo2017measure"></d-cite>.

**The choice does not wash out.** All three depend on a prior over environments or tasks that someone chose. In the limit of unlimited data that choice is said not to matter, because of the *invariance theorem*: any two universal machines U and V disagree on the complexity of any object x by at most a constant c(U, V) that does not depend on x.

$$
\lvert K_U(x) - K_V(x) \rvert \le c(U,V)
$$

The bound holds for every x but says nothing about how large c(U, V) is. For a finite individual it can exceed all it will ever observe <d-cite key="sterkenburg2026solomonoff"></d-cite>, and a badly chosen machine can make even an ideal agent behave arbitrarily badly <d-cite key="leike2015bad"></d-cite>. Chollet's choice is deliberate, human priors for a human-comparable test: right for comparing with us, wrong for asking what intelligence is in general. More basically, all three are measures. They score an agent without explaining how intelligence arises, why it takes the forms it does, or how it changes.

**The physical prior.** Is there a prior that no one chose? Before any individual exists, the universe already favours low-energy states, local interactions, symmetric configurations and paths of stationary action. This prior needs no observer or computer. It meets algorithmic simplicity in thermodynamics, where erasing a record costs heat in proportion to its compressed length <d-cite key="zurek1989algorithmic"></d-cite>. It parts from it elsewhere: a gas at equilibrium is physically simple yet its exact microstate is algorithmically random, and a short program can run for an enormous time, the gap Bennett called *logical depth* <d-cite key="bennett1988logical"></d-cite>.

**The algorithmic prior.** Machines built by humans inherit a different prior: an object is simple if it has a short program on a universal machine. As the invariance theorem showed, for a finite individual that machine is not a technicality but a choice, and someone made it. The choice may be less arbitrary than it looks. Real-world data have low Kolmogorov complexity, and neural networks, even randomly initialised language models, prefer low-complexity outputs; this is why the no-free-lunch theorems, which assume every problem equally likely, do not bind in practice <d-cite key="goldblum2024no"></d-cite>.

**Inherited machines.** In evolution the *genotype–phenotype map*, the developmental process that turns genes into bodies, plays the role of the machine. Mutation is random with respect to the body it produces, but development decides which bodies are short to reach, and such maps are strongly biased toward simple outputs <d-cite key="dingle2018inputoutput,johnston2022symmetry"></d-cite>. Learning priors pass the same way. A genome is far too small to specify a brain wiring by wiring, so what is inherited is a compressed bias, not knowledge; that bias is why a foal walks within hours of birth while a network trained from scratch needs millions of examples <d-cite key="zador2019critique"></d-cite>. Data efficiency, in this view, is inherited prior.

**Open questions**

- Can the weighting of environments come from somewhere no one chose?
- Is physical simplicity a special case of algorithmic simplicity, or a distinct notion that coincides with it in some regimes?
- Is a measure that works for humans, ants, populations and models possible, or is intelligence always relative to the observer's prior?
- Who draws the boundary of an individual? If the observer moves the cut, which conclusions survive?

## 6. Assumption: to persist is to regulate

Section 2 defined learning as change that improves persistence. This section asks what persisting requires, and finds that it already requires something like learning.

**Modes of persistence.** An individual can last in five ways: by staying still, like a crystal; by being remade by a flow of matter and energy, like a whirlpool or a flame; by repairing itself; by copying itself from a description; or by learning. Pross calls persistence through continual remaking *dynamic kinetic stability* and treats natural selection as a drive toward more of it <d-cite key="pross2012what"></d-cite>. The mode is itself an evolved trait. Organisms fund repair only as far as reproduction needs <d-cite key="kirkwood1977evolution"></d-cite>, clonal bacteria hedge their bets by sending a few cells dormant <d-cite key="balaban2004bacterial"></d-cite>, and new generations reset the plasticity that long continual learning wears down <d-cite key="dohare2024loss"></d-cite>. Within a lifetime, forgetting may be less inevitable than it looked: learning on one's own outputs, by self-distillation or by replaying self-generated data, largely prevents it <d-cite key="shenfeld2026self,marek2026forgetting"></d-cite>.

{% include figure.liquid path="assets/img/2027-04-30-simplest-explanation-of-intelligence/fig4-f2-modes.png" class="img-fluid" %}
<div class="caption">
    Figure 4. Top: five modes of persistence, ordered by how much of its world an individual carries inside it. Bottom: among interacting individuals, persistence becomes storage, transmission and modification, the ingredients of computation.
</div>

**Persisting is regulating.** Every mode except staying still must keep some *essential variables*, such as temperature, energy or structure, within bounds while the world disturbs them. Cannon called this homeostasis, and Ashby made it the core of cybernetics, the study of control and communication in animals and machines <d-cite key="ashby1956introduction"></d-cite>. His *law of requisite variety* says a regulator can absorb disturbance only with variety of its own. Let D be the disturbance, R the regulator's response, O the outcome, and H the Shannon entropy, the average number of bits needed to specify a value:

$$
H(O) \ge H(D) - H(R)
$$

To keep its outcomes narrow, an individual needs at least as many distinct responses as the disturbances it must cancel.

**A regulator carries a model.** Conant and Ashby argued that every good regulator of a system must be a model of that system <d-cite key="conant1970every"></d-cite>. The *internal model principle* makes this exact for linear systems: a controller rejects a class of disturbances only if it contains a model of the process that generates them <d-cite key="francis1976internal"></d-cite>. Information sets the limit. Let X be the system, C the controller, I(X; C) their mutual information, the bits each carries about the other, and ΔH the entropy a controller removes from X with feedback (closed loop) or without it (open loop):

$$
\Delta H_{\mathrm{closed}} \le \Delta H_{\mathrm{open}} + I(X;C)
$$

Feedback buys at most as much order as the controller knows about the system <d-cite key="touchette2000information"></d-cite>.

**Control and inference are one problem.** Estimating a hidden state and controlling it are formally dual: Kalman's filter and the optimal regulator are mirror images <d-cite key="kalman1960new,e2008general"></d-cite>. A controller that does not yet know its world must both act and probe, which is the *dual-control problem* <d-cite key="feldbaum1960dual"></d-cite>; this probing is the exploration that curiosity rewards in section 3. The free-energy principle goes furthest, treating any system that persists as one that minimises a bound on surprise <d-cite key="friston2010free"></d-cite>; whether that holds for all persisting systems or only some is debated <d-cite key="aguilera2022how"></d-cite>. We take the weaker step that control theory secures: persistence needs regulation, regulation needs information about the world, so a persisting individual is already partly a learner.

**From regulation to computation.** What must be kept is little: the information a system needs to keep existing is its *semantic information* <d-cite key="kolchinsky2018semantic"></d-cite>. Among many interacting individuals, persistence becomes computation. Langton named its three ingredients: storage is information lasting in time, transmission is information lasting while it moves, and modification is lasting patterns changing one another <d-cite key="hillis1990co"></d-cite>. Universality, the ability to run any program, is cheap. The one-dimensional cellular automaton Rule 110 is universal <d-cite key="cook2004universality"></d-cite>, and stochastic chemical networks can compute reliably, though not error-free <d-cite key="soloveichik2008computation"></d-cite>.

**Computational capacity evolves.** What changes is not universality but effective capacity: memory, speed, precision and the cost of error. Across generations it changes in the major transitions of section 2, which alter how information is stored and transmitted <d-cite key="szathmary2015toward"></d-cite>. Self-replicating programs can even arise spontaneously from interacting random programs <d-cite key="aguera2024computational"></d-cite>. Within a lifetime, development builds the computer and plasticity reshapes it.

**Open questions**

- Does persisting in a changing world imply modelling, and so learning: a theorem, or a tendency?
- Is the free-energy principle's identification of persistence with inference a theorem about all persisting systems, or a modelling choice?
- If universality is cheap, which part of computational capacity does evolution actually select?

## 7. Assumption: to learn is to predict

A common shortcut equates intelligence with compression: a good predictor is a good compressor, and Solomonoff induction (section 2) is optimal prediction from the shortest descriptions. Classical learning theory supports a version of this. Its *Occam bound* says: let a hypothesis be consistent with m independent examples and describable in k bits; then, with probability at least 1 − δ, its error ε on new examples satisfies

$$
\varepsilon \le \frac{k \ln 2 + \ln(1/\delta)}{m}
$$

<d-cite key="blumer1987occam,littlestone1986relating"></d-cite>. The *VC dimension*, the size of the largest set of points a class of rules can label in every possible way, gives bounds of the same kind without counting bits <d-cite key="vapnik1971uniform"></d-cite>. Such bounds were long thought useless for deep networks. Wilson argues instead that a flexible model with a *soft* preference for simple solutions explains overparameterisation and double descent within PAC-Bayes and countable-hypothesis bounds <d-cite key="wilson2025deep"></d-cite>, and compression bounds are now non-vacuous even for large language models, with larger models compressing better <d-cite key="lotfi2024non"></d-cite>. In all of these, simpler hypotheses need fewer examples. But these bounds reward compressing the data, not the world, and they assume the world holds still while the learner learns.

**What must be kept is task-relevant, not complete.** Persistence does not require compressing the world, only keeping the semantic information of section 6, a small part of what an individual could carry <d-cite key="kolchinsky2018semantic"></d-cite>. A bounded individual also finds structure differently from an unbounded one: its epiplexity, the structure it can extract within its time limits, depends on those limits and not only on the data <d-cite key="finzi2026from2"></d-cite>. So the right compression is lossy and relative to the individual, as Levin's Kt already suggested.

**Prediction is one route among several.** Individuals also persist by:

- **control:** acting so that the world stays predictable, the regulator of section 6;
- **exploration:** gathering information before it is needed, the dual control of section 6 and the curiosity of section 3;
- **construction:** changing the world, as organisms build niches for themselves and their descendants (section 3; Odling-Smee et al., 2003; <d-cite key="laland2015extended"></d-cite>);
- **selection:** a population improves even when no member predicts anything (section 2).

We therefore define learning through persistence rather than prediction, and treat compression and prediction as its best-studied special cases.

{% include figure.liquid path="assets/img/2027-04-30-simplest-explanation-of-intelligence/fig5-f4-routes.png" class="img-fluid" %}
<div class="caption">
    Figure 5. Five routes by which learning improves persistence. Only prediction needs a model of what comes next; selection improves a population while no member predicts anything.
</div>

**Open questions**

- Is there a single quantity of which compression, prediction, control and construction are all special cases?
- How much of what an individual learns must it carry, and how much can it leave in the world or in others?

## 8. Toward the simplest explanation of intelligence

The aim is not a better score but an explanation short enough to state and complete enough to rebuild the process from. Many fields already hold parts of it. Table 1 places each by what it explains and what it takes as given; the right-hand column is the list of gaps.

\| Field \| What it explains \| What it assumes or leaves out \|
\| --- \| --- \| --- \|
\| Algorithmic information theory <d-cite key="solomonoff1964formal,levin1973universal,rissanen1978modeling"></d-cite> \| Optimal induction from simplicity; the cost of description and of time \| A universal machine someone chose; one learner, one data stream \|
\| Statistical learning theory <d-cite key="valiant1984theory,blumer1987occam"></d-cite> \| When finite data suffice to generalise \| A fixed data distribution; no inheritance, no population \|
\| Evolution as learning <d-cite key="valiant2009evolvability,watson2016how,czegel2022bayes"></d-cite> \| Selection as Bayesian update; evolvability as generalisation \| Levels and observer fixed in advance \|
\| Cybernetics and control <d-cite key="ashby1956introduction,francis1976internal,friston2010free"></d-cite> \| Why persisting requires a model of the world \| Where the regulator and its goals come from \|
\| Meta-learning <d-cite key="schmidhuber1987evolutionary,finn2017model,real2020automl"></d-cite> \| How a slow loop shapes a fast learner \| A human-chosen task distribution and outer objective \|
\| Curiosity, curricula and data selection <d-cite key="oudeyer2007intrinsic,leibo2019autocurricula,mindermann2022prioritized"></d-cite> \| How learners choose or generate their own experience \| A single learner or a designed population; no inheritance \|
\| Collective intelligence <d-cite key="hopfield1982neural,couzin2002collective,levin2019computational"></d-cite> \| How local rules give global behaviour \| How the levels themselves arise and change \|
\| Open-endedness and artificial life <d-cite key="lehman2011novelty,taylor2016open,hughes2024open"></d-cite> \| When a process keeps producing novelty \| Costs, inheritance, and who the observer is \|
\| Thermodynamics of information <d-cite key="zurek1989algorithmic,still2012thermodynamics,kolchinsky2018semantic"></d-cite> \| What remembering, predicting and computing cost \| Which information is worth that cost \|
\| Ecology and cultural evolution <d-cite key="hutchinson1959homage,boyd1985culture,leibo2019autocurricula"></d-cite> \| How interacting learners compete, cooperate, copy one another and keep diversity \| Learning inside each individual, and how levels arise \|
\| Neuroevolution and evolved objectives <d-cite key="stanley2002evolving,singh2010intrinsically,gaier2019weight"></d-cite> \| How architectures, rewards and encodings can be evolved rather than designed \| A fixed task and a fitness chosen by people \|

*Table 1. Fields that hold part of the explanation, what each supplies, and what each takes as given.*

Closing those gaps means expressing five things in one account, each built in an earlier section:

1. **Priors before individuals.** The physical prior that makes some configurations cheap before anything persists (section 5).
2. **Persistence becoming computation.** How lasting patterns come to regulate, store, transmit and modify information, and how that capacity grows (section 6).
3. **One loop at every level.** An individual learns from a world made mostly of other individuals, which also choose and shape what it meets; what persists passes on as a compressed prior; a new, small individual starts again (sections 2 and 3).
4. **The loop changing itself.** What is learned becomes innate, and the modes of persistence and the rules for learning are themselves outcomes of earlier learning, and architecture, objective and representation evolve so that learning works (sections 2, 4 and 6).
5. **The observer inside it.** Where one individual ends, what counts as learning rather than evolution, and what counts as simple are all set by an observer that the same process produced (sections 2 and 5).

Stated in one line, the candidate explanation is: *intelligence is what a persisting individual's inherited prior, refined by interaction with other individuals and passed on compressed, becomes when this loop runs at every level and over every timescale.*

{% include figure.liquid path="assets/img/2027-04-30-simplest-explanation-of-intelligence/fig6-f5-spiral.png" class="img-fluid" %}
<div class="caption">
    Figure 6. The explanation as a spiral: a physical prior, persistence becoming computation, one loop at every level, the loop changing itself, and an observer made by the loop, whose own prior returns us to the start.
</div>

**A measure follows from it.** If the explanation holds, intelligence can be measured as the rate at which an individual turns inherited priors, experience and energy into continued persistence across the environments it can meet, judged by a bounded observer at a chosen level. This keeps what Legg and Hutter and Chollet got right and changes three things:

- **The weighting comes from physics, not a chosen machine.** Environments are weighted by the physical prior that produced them, so the measure does not depend on someone's choice of universal machine.
- **Costs are counted.** Computation, memory and energy all enter, as time does in Levin's Kt (section 2) and as the thermodynamics of computation says they must <d-cite key="kolchinsky2020thermodynamic,still2012thermodynamics"></d-cite>.
- **It works at any level.** Cell, organism, population and harness are scored by one definition, and inheritance across generations counts, so a lineage that learns to learn scores higher than one that only learns.

**Why it is hard.** Every explanation and every measure has an observer, and the observer is part of what it explains: no physical device can infer everything about a universe it belongs to <d-cite key="wolpert2008physical"></d-cite>. A complete explanation must therefore account for its own observer, whose inherited machine is the prior the whole account started from. That loop cannot be closed from inside, which may be why the explanation has to be simple: it must be short enough to be carried as a prior itself.

**Open questions**

- Can the five parts above be expressed in a single formal model, and what is the shortest such model that still reproduces the process?
- Can a physical prior over environments be defined precisely enough to compute with, even on toy worlds?
- Is there one quantity that unifies fitness, reward, loss, learning progress and novelty?
- Can the explanation be tested by rebuilding the loop in cellular automata or in evolution-as-learning simulations?
- Can the observer that judges intelligence be derived inside the explanation, rather than assumed from outside it?
- Do observers at different levels agree on anything, and is that agreement what we should call simple?

## 9. Silicon, recursion and the paradox

Silicon individuals occupy the same levels as biological ones, but they did not evolve into them. Chips, weights and models persist only because we keep and remake them; their priors came from human populations, which did evolve. Harnesses are the first silicon individuals to keep changing their own state, persisting without copying or generations. They are a new process starting at zero, with our priors built in, and coevolving with us.

**The process repeats.** The idea that intelligence eventually starts new processes is not new. Harrison, Gardner and Vidal proposed that intelligent life creates offspring universes, real or simulated, in a cycle of cosmological reproduction <d-cite key="vidal2014beginning"></d-cite>. Whether such a cycle can work turns on what a process can know about itself, which logic has studied for a century.

**What self-reference forbids, and what it allows.** Gödel built a sentence of arithmetic that asserts its own unprovability, showing that any consistent formal system rich enough for arithmetic contains true statements it cannot prove <d-cite key="godel1931uber"></d-cite>. Turing showed that no program can decide whether arbitrary programs halt <d-cite key="turing1936computable"></d-cite>, and Rice extended this to every non-trivial property of what programs do <d-cite key="rice1953classes"></d-cite>. Lawvere showed that all these results are one diagonal argument <d-cite key="lawvere1969diagonal,yanofsky2003universal"></d-cite>. Self-reference also has a constructive side. Kleene's recursion theorem guarantees that some programs can obtain and run their own description <d-cite key="kleene1938notation"></d-cite>. Von Neumann used the same idea for a machine that builds a copy of itself from a description it both executes and copies uninterpreted, anticipating how cells use DNA <d-cite key="j1966theory"></d-cite>. For agents that build successors, Löb's theorem bites: a consistent system cannot prove its own soundness, so it cannot simply trust a successor that reasons as strongly as itself <d-cite key="lob1955solution,yudkowsky2013tiling"></d-cite>, the problem known as Vingean reflection <d-cite key="fallenstein2015vingean"></d-cite>. Wolpert used Kleene's theorem to show that we could even be simulated by ourselves, and Rice's theorem to limit what any such simulation can know about itself <d-cite key="wolpert2026implications"></d-cite>.

**Our claim: incompleteness is the variation.** No population can fully model the process that made it, or see its own priors from outside: a part cannot hold a complete model of the whole, and by Rice's theorem knowing the rules is not knowing the outcome. Every new process therefore starts from an incomplete, biased copy of its creators' priors. Smolin's cosmological natural selection, in which universes reproduce through black holes, offers no source of variation beyond chance <d-cite key="l1992did"></d-cite>, and Vidal's answer is deliberate design; ours is that variation is forced. This must be argued against Altenberg's *reduction principle*, the result that selection favours ever more faithful replication when inheritance itself can vary <d-cite key="altenberg2013implications"></d-cite>. Self-reference may set a ceiling on that fidelity, and so a floor of variation that never vanishes.

{% include figure.liquid path="assets/img/2027-04-30-simplest-explanation-of-intelligence/fig7-f6-processes.png" class="img-fluid" %}
<div class="caption">
    Figure 7. Processes making processes. A population passes a compressed, biased prior to a new process, but not the history behind it. Because no creator can fully model itself, each new process starts varied rather than copied.
</div>

**The creators' fate is not a paradox.** Offspring inherit priors, not history, at every level. Not knowing what happened to whoever started your process is what reproduction through a prior bottleneck predicts.

**Open questions**

- Does self-reference put a hard ceiling on the fidelity of reproduction by understanding?
- Is that forced variation what keeps evolution open-ended at the level of whole processes?
- How should we shape the priors of a process that will coevolve with us?

## 10. Conclusion

Intelligence cannot be read off a benchmark, because a benchmark measures skill and skill depends on the prior that produced it. Followed down to its foundations, intelligence is a property of a process that runs at every level and every timescale. Individuals persist by regulating their world, compute among themselves, learn from one another and from the experience they choose or are given, and pass compressed priors to the next generation, which starts small and begins again. Classical induction, learning theory, control, meta-learning, curiosity and open-endedness each describe one part of that loop. The open problem is the simplest explanation of the whole of it, complete enough to rebuild it. A measure of intelligence weighted by no one's choice would follow, and our bet is that its weighting must come from the physical prior.

**The central question**

At every scale and at every time, which physically realised patterns keep their identity, by what modes, and how do those modes, including learning itself, arise, change and pass on?
