---
layout: distill
title: After the Proof Checks, What Counts as Progress?
description: AI systems can now generate formally verified proofs at scale, but a proof that checks is not necessarily a proof that people can use. We look at what recent proof-optimization methods measure, at what historians, philosophers and sociologists of mathematics have long said about proofs, and at a pilot study in which readers compared Lean proofs of the same theorems.
date: 2027-04-30
future: true
htmlwidgets: true

# anonymize when submitting
authors:
  - name: Anonymous

# must be the exact same name as your blogpost
bibliography: 2027-04-30-after-the-proof-checks.bib

# Add a table of contents to your post.
toc:
  - name: Introduction
  - name: 0. A Very Brief Introduction to Formal Proofs
    subsections:
      - name: What is a formal proof?
      - name: Why attach a formal proof to an informal one?
      - name: One Theorem, Three Proofs
  - name: I. What Does Proof Optimization Actually Optimize?
    subsections:
      - name: Three things we might evaluate
      - name: From measurable criterion to claimed benefit
  - name: II. What the Social Sciences Can Teach Us About Proof Optimization
    subsections:
      - name: "Objectivity, trust and understanding"
      - name: "Building a proof: a community building exercise"
      - name: Learning by proving
      - name: Anchoring results in reality
      - name: A pulse check from the Lean community
  - name: III. A Preliminary Exploratory Look at Mathematical Judgment
    subsections:
      - name: Takeaways
      - name: What participants said on their forms
      - name: Observations from the room
  - name: "IV. Conclusion: What Should AI for Mathematics Optimize Next?"
    subsections:
      - name: Moving Forward
---

## Introduction

AI systems can now generate formally verified proofs, from olympiad solutions to formalizations of the most challenging research mathematics. They could speed up parts of mathematical research in ways that seemed out of reach not so long ago. Yet many mathematicians are wary. Part of the debate is about who owns and controls these systems. Another part of the debate concerns how formal proofs can be useful to mathematicians who want to understand and build on them.

A checked Lean proof certifies that a formal statement follows from its assumptions. In mathematical practice, proof is also a social process. By writing, reading, and discussing a proof, mathematicians work out why a result holds, which hypotheses matter, and whether an idea or technique might work on a new problem. They also share that understanding with others. These roles have often gone together: the work of establishing a result and communicating the argument was also a way of coming to understand it. While proving and understanding have always been distinct but related activities in mathematical practice, AI-generated Lean proofs drive the two further apart than ever. We can now produce certificates at scale, but mathematicians may still have to do heavy lifting to reconstruct the argument before they can explain it or build on it. For instance, in *How to Formalize All of Mathematics*, Jeremy Avigad, Kevin Buzzard, Johan Commelin, Rémy Degenne, Kim Morrison, Oliver Nash and Adam Topaz describe a sphere-packing project whose team found it easier to rebuild an AI-generated formalization than to clean it up <d-cite key="avigad2026formalize"></d-cite>.

> **This raises the crucial question: once a proof checks, what makes it useful to the people who might read or build on it?**

In this blog post, we investigate the question from the dual point of view of computer science and social sciences. We start with a gentle introduction to formal proofs (Section 0). We then look at what methods for proof optimization have been proposed recently in the machine learning community, what they measure and what those measures tell us about the proofs they produce (Section I). Historians, philosophers, and sociologists of mathematics have long studied how mathematicians develop and share understanding through proofs (Section II). We drew on that work in our pilot study, where we asked readers to compare different Lean proofs of the same statement. The study gives us a starting point for asking how we might tell whether a system is getting better at producing proofs that people can use. Along the way, one tension keeps returning: a proof that serves a library well is not always the one that helps a mathematician understand. Our pilot was designed around it (Section III). We close with what this suggests for AI for mathematics (Section IV).

Because we draw on both computer science and the social sciences, we’ve tried to make this post accessible to readers from both communities. We hope that by the end, you’ll want to check out a reference from a field that isn’t yours. Let us know which\!

## 0. A Very Brief Introduction to Formal Proofs

### What is a formal proof?

Mathematics is broadly structured around statements that have been shown to be correct. To certify the correctness of their arguments, mathematicians produce proofs: pieces of mathematical reasoning that take us in incremental steps from known or assumed premises to a conclusion.

To better understand what a formal proof entails, suppose we want to prove that we can drive from Paris to Amsterdam without refueling. For this example, let’s make two assumptions:

1.  There is an open route from Paris to Amsterdam via Lille.
2.  The car starts with a full tank and can travel at least 500 km on that tank.

How do we get from these assumptions to our conclusion? We use a rule that applies to any route in our simplified model: if the route is no longer than the distance the car can travel on a full tank, then the car can complete the route without refueling. We can then check that the route via Lille is less than 500 km long. From the second hypothesis we also know that the car can travel at least 500 km. We can thus apply the rule to conclude that it is possible to drive from Paris to Amsterdam without refueling.

A formal proof is written in a language precise enough for a program to check each step. A step can draw on an axiom, a hypothesis, a previously proved result, or a conclusion from an earlier step. The checker verifies correctness by ensuring that each deduction rule is applied only when its conditions are met. Importantly, each instruction has a precise meaning within the model. “Drive fast on the autobahn” leaves the speed up to the driver. “Drive at 150 km/h” specifies it. In much the same way, a formal proof gives the checker enough information to determine whether each inference is valid.

The idea goes back at least to Automath <d-cite key="debruijn1970automath"></d-cite>, which N. G. de Bruijn began developing in the 1960s so that a computer could check mathematical arguments. Today, one system mathematicians use is Lean <d-cite key="demoura2021lean4"></d-cite>, but it is worth mentioning that there are many other proof assistants (Isabelle/HOL <d-cite key="nipkow2002isabelle"></d-cite>, Rocq <d-cite key="rocq2025rocq"></d-cite>, Agda <d-cite key="norell2007towards"></d-cite>…), some with interfaces quite close to the way mathematics is written informally (Mizar <d-cite key="bancerek2015mizar"></d-cite>, Isar <d-cite key="wenzel1999isar"></d-cite>, Waterproof <d-cite key="wemmenhove2024waterproof"></d-cite>, Lean Verbose <d-cite key="massot2024teaching"></d-cite>…). Explained very simply, if our Lean code is accepted by the compiler without errors, then the statement that was being demonstrated is deemed correct.

Of course, if every time we gave someone directions we had to explain what it means to turn left, right down to checking the mirrors and putting on the indicator, we’d never get out of Paris. Lean authors can likewise refer to familiar results by name. Mathlib <d-cite key="mathlib2020"></d-cite>, Lean’s community-maintained mathematics library, contains hundreds of thousands of definitions and theorems that authors can draw on in their own proofs. As of 24 November 2026, Mathlib lists 142,131 definitions and 296,355 theorems <d-cite key="mathlibstats"></d-cite>.

Additionally, routine steps can be handed over to small programs called *tactics*, which fill in the missing details on the author's behalf. A one-line call to a tactic such as `ring` or `simp` can stand for many elementary steps that no one cares to write out, even less read. Tactics make formal proofs practical to write in interactive proof assistants such as Lean but, as we will see, also make them hard to read.

### Why attach a formal proof to an informal one?

The idea is simple. *If the formal statement says what the informal statement says*, a checked formal proof certifies the result relative to the axioms and definitions it uses. That *if* matters. You can check every turn of an itinerary and still have directions to the wrong city if you haven’t checked that the itinerary you were given was in fact the one from Paris to Amsterdam. We return to this question in Section I, when we discuss this ongoing question of semantic alignment or “how to tell whether a formal statement captures the claim we meant to prove”.

### One Theorem, Three Proofs

Let’s look at a familiar example from undergraduate mathematics. A continuous real-valued function on a nonempty closed interval $$[a,b]$$ attains its minimum.

If you’re unsure what a function is, think of it as a black box that takes a number as input and gives you a number as output. Plot each input horizontally and its corresponding output vertically, and you get the graph of the function. For a continuous function on $$[a,b]$$, you can picture that graph as a curve running from $$a$$ to $$b$$, with both endpoints included. The theorem says that somewhere on that curve there is a lowest point.

There are different ways to prove this theorem, and there are also different ways to write down the same argument. Here is the statement in Lean:

  - In the Lean statement below, `hab` says that $$a\leq b$$, so the interval $$[a,b]$$ is nonempty. We chose to call it `hab`, as in “hypothesis on a and b”, but it could have been named completely differently\!
  - The second hypothesis, `hf`, says that $$f$$ is continuous on that interval. Same comment for `hf` as for `hab`: it’s a choice we made.
  - The last line says that $$f$$ attains its minimum there.

```lean
theorem main_theorem (f : ℝ → ℝ) (a b : ℝ) (hab : a ≤ b)
    (hf : ContinuousOn f (Set.Icc a b)) :
    ∃ x ∈ Set.Icc a b, ∀ y ∈ Set.Icc a b, f x ≤ f y :=
```

**Proof A** invokes a theorem from Mathlib. A continuous function on a nonempty compact set attains its minimum, and our interval is such a set (see the [Mathlib documentation](https://leanprover-community.github.io/mathlib4_docs/Mathlib/Topology/Order/Compact.html)).

```lean
by
  exact isCompact_Icc.exists_isMinOn (Set.nonempty_Icc.2 hab) hf
```

Here’s how to read that one line of Lean:

  - `isCompact_Icc` tells Lean that the closed interval `[a, b]` is compact. In this example, that comes from the interval being closed and bounded. `Icc` stands for interval, closed on the left, closed on the right.
  - `exists_isMinOn` is a property of compact sets, which states that continuous functions on nonempty sets of this kind attain their minimum. It eats two assumptions, which are presented next on the Lean line: the fact that the set is nonempty and that the function is continuous.
  - `Set.nonempty_Icc.2 hab` uses `hab`, our assumption that $$a\leq b$$, to show that the interval contains at least one point. More specifically, `Set.nonempty_Icc.2 hab` says **the closed interval $$[a,b]$$ is nonempty if and only if $$a\leq b$$**. The `.2` picks the second direction of that “if and only if.” It takes $$a\leq b$$ as input and gives you that the interval is nonempty. So `Set.nonempty_Icc.2 hab` means “Use `hab`, our proof that $$a\leq b$$, to show that $$[a,b]$$ is nonempty.”
  - `hf` is our other assumption. It says that $$f$$ is continuous on the interval.
  - `exact` tells Lean “This is giving us exactly what we were trying to prove.”

**Proof B** uses the same theorem but gives each property of the interval a name.

Each `have` line tells you what Lean needs to check. The name comes first, the claim comes after `:`, and its proof comes after `:=`. For example, the first line gives the name `compact_interval` to the claim that the interval is compact, and proves it using the Mathlib lemma `isCompact_Icc`. The last line uses both named facts together with `hf`.

```lean
by
  have compact_interval : IsCompact (Set.Icc a b) := isCompact_Icc
  have nonempty_interval : (Set.Icc a b).Nonempty := Set.nonempty_Icc.2 hab
  exact compact_interval.exists_isMinOn nonempty_interval hf
```

**Proof C** gives more of the argument.

It looks at the image of the interval, the set of values the function actually takes. This set is compact, as the image of a compact set under a continuous function, and nonempty, so it contains its infimum. Some input $$x$$ therefore gives us that lowest value. In the code below, `f '' Set.Icc a b` means the image of $$[a,b]$$, and the lines beginning with `--` are comments for the reader.

  - **`obtain`** gives us a point `x` and names two facts about it. `hx` says that `x` lies in the interval, and `hfx` says that `f x` equals the infimum.
  - **`refine`** offers `x` as the point where the minimum is attained and uses `hx` to show that it belongs to the interval. The `?_` marks what’s left to prove. For any other point `y` in the interval, we need to show that `f x ≤ f y`.
  - **`rw`** stands for “rewrite.” Here, `rw [hfx]` replaces `f x` with the infimum. The last line then uses the fact that the infimum is a lower bound for all the values the function takes on the interval.

```lean
by
  -- The image f([a, b]) is compact and nonempty.
  have hK : IsCompact (f '' Set.Icc a b) :=
    isCompact_Icc.image_of_continuousOn hf
  have hne : (f '' Set.Icc a b).Nonempty :=
    (Set.nonempty_Icc.2 hab).image f

  -- The image contains its infimum, so some x realizes it.
  obtain ⟨x, hx, hfx⟩ := hK.sInf_mem hne
  refine ⟨x, hx, fun y hy => ?_⟩

  -- Every value f y is at least the infimum.
  rw [hfx]
  exact csInf_le hK.bddBelow (Set.mem_image_of_mem f hy)
```

Which proof is best?

1.  A Mathlib maintainer might pick A. It is short, idiomatic, and leaves little code to maintain.
2.  A mathematician who is learning Lean might prefer B because it names the intermediate steps explicitly.
3.  A student meeting compactness for the first time in their real analysis class might learn more from C, where the comments explain why the lowest value is actually attained. Someone checking that the formalization follows a textbook proof would want the version whose steps line up with the book’s.

A mathematician might find B easier to read but C easier to explain to someone else. Which proof they prefer depends on what they are trying to do.

## I. What Does Proof Optimization Actually Optimize?

Now that we have a better understanding of what a formal proof is, and of the wide variety of ways that it can be written, we can discuss criteria for evaluating them.

### Three things we might evaluate

When someone tells us that a formal proof is good, or that it has improved, there are at least three things they might mean.

1.  Formal correctness: Does the proof prove the formal statement? This is what the Lean kernel checks.
2.  Semantic alignment: Does the formal statement say what the informal mathematics says? A perfectly checked proof of a misstated theorem proves the wrong thing.
3.  Usefulness: Does the proof serve its purpose: being understood, explained, modified, reused, maintained?

The Mathlib Initiative roadmap <d-cite key="mathlibroadmap"></d-cite> clearly states this gap: “The Lean kernel checks that proofs type-check; but it can not check a formalization's semantic alignment with the intended mathematics or its suitability for reuse.”

This question of “the proof checks, but is it good?” is not new. Computer scientists De Millo, Lipton and Perlis raised it in 1979 <d-cite key="demillo1979social"></d-cite>, mathematicians from Thurston to Gowers have written about it, and social scientists have studied it for decades (Section II). What is new is the scale at which machines now produce proofs. In the context of the rapid progress in the ability of LLMs to generate formal proofs that are correct but not necessarily useful, those older texts have made a comeback, and new work has emerged from the ML community. The table below lists a sample of such works, where one can notice the variety of metrics that are optimized in order to improve alignment and usefulness.

| Method | What it does | What it optimizes |
| :- | :- | :- |
| ImProver <d-cite key="ahuja2025improver"></d-cite> | LLM agent that rewrites Lean proofs, with Chain-of-States context, error correction and retrieval | Length (number of tactics); declarativity (share of explicitly typed `have` steps); a mix |
| ProofOptimizer <d-cite key="gu2026proofoptimizer"></d-cite> | 7B model trained by expert iteration and RL to simplify proofs, Lean-checked | Length (tokens) |
| FormalAlign <d-cite key="lu2025formalalign"></d-cite> | Scores whether an informal and a formal statement match | Semantic alignment |
| BEq+ / ProofNetVerif <d-cite key="poiroux2025reliable"></d-cite> | Proposes BEq+, an automated metric that correlates strongly with human judgment, and ProofNetVerif, a dataset of 3,752 annotated examples for assessing evaluation metrics. | Semantic alignment of formal and informal statements, validated against human judgment. |
| FormalRx <d-cite key="wang2026formalrx"></d-cite> | Diagnoses, locates, and proposes repairs for semantic errors, develops 28-category taxonomy to prioritize repairs. | Alignment of formal and informal statements, localization of error, and actionable feedback using error categories. |
| Roundtrip Verification and Repair <d-cite key="amrollahi2026faithful"></d-cite> | Formalizes, back-translates, and re-formalizes a statement. SMT solver compares the two formal versions. | Round-trip agreement and targeted repair. |
| It Compiles. Now What? <d-cite key="ilin2026compiles"></d-cite> | Audits AI-generated LeanEval solutions against human-written formalization projects. | Proof style, dependency graph measures of reuse, documentation, and checking efficiency. |
| Lean Census <d-cite key="asher2026leancensus"></d-cite> | Compares four AI-generated and two human-written Lean libraries with Mathlib. | Proof length, inline claims, declaration reuse, and library design. |
| ProofJudge <d-cite key="caldwell2026proofjudge"></d-cite> | Uses a tool-assisted LLM as a judge of initial and merged versions of Mathlib declarations. | Library use, correct use of automation, structural clarity, statement quality, and Mathlib conventions. |
| Proof-Refactor <d-cite key="fu2026proofrefactor"></d-cite> | Extracts and generalizes helper lemmas from verified proofs. | LLM-as-a-judge metric emphasizing structure, lemma signatures, tactics, reuse, and readability. |
| Pistis <d-cite key="mao2026pistis"></d-cite> | Formalizes Euclid’s proofs while tracking the source’s steps and cited dependencies. | Faithfulness to the informal argument. |
| Simulated collaboration <d-cite key="gyevnar2026autonomous"></d-cite> | Compares location of AI agents’ Lean edits with human contributors’ edits. | Edit location metrics, e.g. proximity to `sorry` and position in the dependency graph. |

As a case study, we will take a closer look at the first three papers in the table. ImProver and ProofOptimizer rewrite proofs that already check. FormalAlign asks whether the formal statement says what the informal one says.

Alignment is a core problem of formal mathematics in the LLM era, since a formal proof can be correct, of the right statement, and still not be a formalization of your argument. In other words, models are often right about the wrong question: “63 solutions were technically correct, but only 13 solutions correctly addressed the intended problem statement” (a Google DeepMind study of Gemini on 700 open Erdős problems <d-cite key="feng2026erdos"></d-cite>). Misalignment between the informal and formal proofs was also detected in the recent formalization by OpenAI of the Navier–Stokes Millennium problem <d-cite key="bastounis2026navier"></d-cite>. More generally, semantic alignment has long been a focus of the formalization community <d-cite key="szegedy2020promising,wu2022autoformalization,li2024autoformalize"></d-cite>. Interestingly, Gui et al. <d-cite key="gui2026robustness"></d-cite> show that when informal proofs are slightly altered, formalizers “mostly fail to remain faithful under local perturbations”, drifting back to a familiar proof instead of the one they were given.

### From measurable criterion to claimed benefit

These various works demonstrate that we can train a system to improve formal proofs according to a criterion we can measure. However, unlike for correctness, the choice of criteria for alignment and for usefulness is a priori not straightforward. Indeed, the motivations are inherently qualitative (readability, robustness, style, and pedagogy), so any quantitative metric can only act as a proxy. For example, ImProver motivates proof optimization this way:

*“Although any two correct formal proofs of a statement equally establish the validity of their conclusion, there are various criteria on which one of them may be preferred over another. (...) When an expert formalizer finishes a proof, they always go back and revise it.” *

To move to a quantitative metric, length is a natural starting point given the scale of some recent formalizations. For example, an independent build report counted about 430,000 lines across the 816 Lean files in the Navier–Stokes portion of OpenAI’s release <d-cite key="cotton2026formal"></d-cite>. In this spirit, ImProver counts tactic invocations to measure length and uses the proportion of tactics that state an explicit intermediate claim to measure declarativity. ProofOptimizer measures length by counting Lean tokens. Another intuition behind measuring length is that shorter proofs bring benefits. For instance, ProofOptimizer reports that its simplified proofs check faster in Lean and that training on them slightly improves a prover’s performance.

However, whether a shorter proof is easier to read depends on who is reading it and what they are trying to do. Return to the proofs we saw above. Removing a page of routine algebra and hiding the one step that explains why the theorem is true can both improve the same length score. A reader trying to understand the proof might welcome the first change and undo the second. We return to this in later sections, in particular in light of our pilot study (Section III).

A recent position paper makes a similar diagnosis for AI4Math benchmarks as a whole, and calls for evaluating every step of mathematical work, from the very beginning to proof summaries, not only the final proof <d-cite key="frieder2026benchmarks"></d-cite>. We agree with those authors and go a step further: even the final proof has more than one facet. Length is a measure, but it says little about whether the proof actually helps mathematicians. If no single number can tell us whether a proof helps, we need a richer picture of what makes a proof useful, and to whom. Historians, philosophers and sociologists of mathematics have been building that picture for decades.

## II. What the Social Sciences Can Teach Us About Proof Optimization

In 2000, Fields medallist Timothy Gowers was already imagining computers taking over much of proof-finding and asking what would make a proof “good” <d-cite key="gowers2000rough"></d-cite>. Since the gap between “this is correct” and “this is a good proof” is older than Lean, understanding its nuances can help us build better practices.

To see why, it helps to think of mathematical proofs as both static and dynamic.

  - A proof is static in the sense that it anchors a result. Once the result is established, the rest of us can build on it without having to prove it all over again.
  - A proof is also dynamic. We discuss it, teach it, and sometimes, in trying to explain one step to someone else, discover that the argument works under weaker assumptions than we thought.

### Objectivity, trust and understanding

The past few months have revived a tension that historians of science know well. In *Objectivity* (2007) <d-cite key="daston2007objectivity"></d-cite>, Lorraine Daston and Peter Galison describe a series of "epistemic virtues" that have coexisted and shaped scientific practice since the eighteenth century. Of particular interest here is "structural objectivity", which developed in the late nineteenth and early twentieth centuries among mathematicians and logicians such as Frege, Poincaré and Russell. It sought to strip reasoning of everything private, intuitions and mental images, and keep only formal structures communicable to any thinking being. A proof checked by Lean may be the fullest realization of that ideal, as it seeks to attain validity without relying on human intuition. Judging the interest and the quality of a proof, by contrast, seems to belong to another virtue, "trained judgment": the expert’s capacity to recognize what no explicit rule can fully capture. It is worth noting that the ironies of “structural objectivity” seem to extend into the age of AI. Frege's *Begriffsschrift* (1879), a notation designed to make arithmetic perfectly communicable, proved opaque even to readers sympathetic to his cause. AI-generated Lean proofs face the same paradox: communicable in principle to any mind, machines included, they are often opaque to the mathematicians who must decide what they are worth.

Donald MacKenzie's *Mechanizing Proof* (2001) <d-cite key="mackenzie2001mechanizing"></d-cite> follows what might be read as a later chapter of structural objectivity: the rise of formal verification in computer science in the second half of the twentieth century, as researchers sought mathematical guarantees for safety-critical and security-critical computer systems. His account places the question of trust at the center. A mathematician's confidence in a proof had traditionally come from the approval of other mathematicians; advocates of formal verification sought to make the machine a source of trust in its own right. Yet even in this field, trust was never entirely transferred to the computer but remained distributed among people, theorem provers, and communities. This is made evident in the case of HOL, a theorem prover developed at Cambridge University in the 1980s, which included a feature that let users simply declare a statement proven. Among academics, this was deemed harmless, but when HOL entered the industry, its engineers removed the feature because, as one engineer put it, academics are "not pathologically suspicious of each other". AI-generated proofs raise the same question in mathematics, in a new guise, because they introduce a foreign kind of authorship in writing formal proofs, one that is far from being accepted and trusted as part of the mathematical community. What becomes of formal proofs, designed to strengthen trust by delegating verification to a machine, when the writing itself is done by a third actor that introduces distrust?

Trust, however, is only part of the problem. Whereas MacKenzie had studied proof in computer science, Bettina Heintz <d-cite key="heintz2003proof"></d-cite> draws on her fieldwork among pure mathematicians and notes that one can understand a result without being able to prove it, and prove it without understanding it. A good proof is expected to explain why a result is true, not merely establish that it is. Formal verification, she suggests, belongs to the second case: proving without understanding. Scale makes this gap tangible, even for trained formalization specialists. The Coq formalization of the Feit–Thompson Odd Order Theorem <d-cite key="gonthier2013odd"></d-cite> took a team of fifteen researchers six years and ran to about 150,000 lines, including supporting libraries. More recently, a Lean formalization of the Riemann Hypothesis still ran to about 300,000 lines in its readable edition <d-cite key="grhlean2026"></d-cite>, down from a reported 17 million in the original release <d-cite key="alpoge2026rh"></d-cite>. A checker can verify an argument on that scale. Mathematicians still have to work out which ideas drive the proof, explain them to one another and see where else they might apply. As formal proofs grow, and as machines take over their production, writing a proof and understanding it risks drifting further apart, and the resources devoted to the first far exceed those devoted to the second.

### Building a proof: a community building exercise

In *Social Processes and Proofs of Theorems and Programs* (1979) <d-cite key="demillo1979social"></d-cite>, three computer scientists, Richard De Millo, Richard Lipton and Alan Perlis, took a provocative stand against formal program verification. Mathematicians, they argued, do not believe a theorem merely because a proof exists. They believe it because the proof has been read, discussed and simplified by others. A correct proof that no one can read will never earn the community's trust. Forty-seven years later, AI-generated formalizations running to tens of thousands of lines put this claim to a direct test, and so far the evidence points the same way.

Sociologists of mathematics have watched this kind of work for decades. Eric Livingston studies proving as something mathematicians *do*. He distinguishes the *proof account*, the written text, from the *lived work* of proving: the reader's activity of following each step, filling in what is left out, and seeing why it holds. The text does not stand on its own. It works as a set of instructions for redoing that work, and only for a reader who can carry them out. In *Practical Reasoning and the Witnessably Rigorous Proof* (2021) <d-cite key="livingston2021practical"></d-cite>, he argues that rigor is something a reader achieves and can witness, not only a property of the text.

Christian Greiffenhagen's study of mathematical peer review (2024) <d-cite key="greiffenhagen2024checking"></d-cite>, based on 95 interviews with journal editors and over 100 referee reports, shows the same thing at the level of a community. Referees disagree not only about whether a gap matters, but sometimes about whether an argument is a proof at all. A result is fully accepted only once it has stood the test of time and others have used it.

### Learning by proving

In *Proofs and Refutations: The Logic of Mathematical Discovery* (1976) <d-cite key="lakatos1976proofs"></d-cite>, Imre Lakatos stages a Socratic dialogue between a teacher and a class of students, each defending a legitimate point of view. He calls a proof a "thought-experiment", and shows how discussing a proof with peers can force us to redefine the very statement we set out to prove.

His example is Euler's conjecture that V − E + F = 2 for every polyhedron, where V, E and F count its vertices, edges and faces. To prove it, the class imagines removing one face and stretching the remaining surface flat. That move exposes a question the original statement left implicit: which polyhedra can actually be flattened this way? One student answers with a counterexample, a picture frame with a hole through the middle, for which V − E + F = 0. If polyhedra are hard to picture, take a simpler case. "All birds fly. Proof: they all have wings." Now show me a penguin. It has wings, yet it does not fly. Looking back at my reasoning, you can see where I went wrong: I assumed that having wings was enough to fly. We can now ask what actually lets a bird fly, and restate the claim. That is Lakatos's idea. The counterexample tells us the conjecture is wrong. Proof-reading the proof (no pun intended) tells us why, and points to a better statement.

For Lakatos, a useful proof is built in discussion with others. When a conjecture is broken into steps that can each be examined on their own, a counterexample shows where the argument breaks, which hypothesis it relied on, and what that changes for the result. This suggests a criterion for choosing between proofs: which one makes it easiest to see what would break if we changed a hypothesis or a definition?

Suppose we formalize Euler’s formula in Lean and the proof checks. What happened to the picture frame? Perhaps our definition of a polyhedron excludes it. Perhaps the theorem carries an extra hypothesis that the frame fails. To find out, a reader has to inspect the definitions and hypotheses. For Lakatos, deciding how to treat such an awkward example was part of doing mathematics.

### Anchoring results in reality

In 1993, Arthur Jaffe and Frank Quinn <d-cite key="jaffe1993theoretical"></d-cite> sounded the alarm about speculative "theoretical mathematics": results announced with broad arguments but without full proofs. In their view, such claims were not yet useful, because what gives a result its value is a rigorous proof that anchors it. Mathematician William Thurston’s work was a case in point. He had announced his geometrization theorem for Haken manifolds in the late 1970s, but a complete written proof was slow to appear, and he acknowledged that this had held back others working in the area. A year later, Thurston replied in *On Proof and Progress in Mathematics* (1994) <d-cite key="thurston1994proof"></d-cite> that what mathematicians really produce is understanding, and that proofs are only one way of conveying it. Kevin Buzzard <d-cite key="buzzard2026grieve"></d-cite> has recently built on Thurston's argument, pointing out that formal mathematics forces arguments "known to the experts" to be written down and made public.

Furthermore, the formalization of the Feit–Thompson theorem that we mentioned above illustrates another reason to use a proof assistant. Some proofs or parts of proofs are so difficult that even a trained mathematician might spend years trying to understand them fully. Yet the result may still be useful in their own work. How can they trust the proof enough to build on the result? A machine-checked formalization gives them the strongest possible guarantee that the argument establishes the stated theorem.

### A pulse check from the Lean community

Social sciences, like proofs, are a dynamic field of knowledge. In 2026, a wave of AI-generated formalizations made those long-studied questions relevant through a new lens, and the Lean community argued about them in public on its forum, the Lean Zulip. When an AI-written formalization of De Giorgi–Nash–Moser theory appeared, Anatole Dedecker wrote that "this 'Mathlib quality' is not only a property of the code, but also of the process" <d-cite key="zulip_dgnm"></d-cite>. Joseph Myers went further: "the value of an autoformalisation that doesn't contribute to understanding is negligible."

Others pointed to reuse. Of OpenAI's Astra release, Alex Meiburg said he had tried to read the files, "decided it was utterly unnavigable otherwise, and gave up" <d-cite key="zulip_astra"></d-cite>. After Anthropic's formalization of Fermat's Last Theorem, Chris Birkbeck, a researcher there, observed: "At this scale, just trying to clean it up would be a bigger job than producing the proof" <d-cite key="zulip_flt"></d-cite>. And when OpenAI released Lean statements weaker than the papers they accompanied, Jeremy Avigad summed up: "It seems that OpenAI views Lean as nothing more than a correctness signal for certifying a result" <d-cite key="zulip_openai_hundreds"></d-cite>.

Not everyone agrees. Scott Armstrong argued that messy code is acceptable when Lean serves as low-level code for checking AI output, and was candid about his own project: "No human hand actually touched the Lean files." That disagreement is our point. Different people want different things from the same proof, and they say so. This is not only a disagreement between some mathematicians and AI labs. Gowers described “two cultures” within mathematics itself:

  - For problem-solvers, the point of understanding is to solve problems;
  - For theory-builders, the point of solving problems is to understand.

That directly shows us that a proof can fully serve one culture and not the other <d-cite key="gowers2000twocultures"></d-cite>.

The broader community has started writing these values down. The *Leiden Declaration on Artificial Intelligence and Mathematics* <d-cite key="leiden2026"></d-cite> insists that "Credit and responsibility continue to belong to humans within the mathematical community". For ML researchers, this is unusual and valuable: a user community stating, in public and in detail, what it needs from AI-generated proofs.

## III. A Preliminary Exploratory Look at Mathematical Judgment

So far, we’ve asked what makes one Lean proof more useful than another. To see what that question looks like in practice, we draw on a small pilot in which readers compared proofs of the same theorem and explained which version they would choose for different purposes. On 17 November 2026, 21 participants took part in this pilot study. Each participant was assigned two exercises. For each exercise, they compared four proofs of the same Lean statement and read one of them closely.

**The participants.** The 21 participants returned 36 forms, as some participants only completed one. We asked about background on each form, so participants who completed two are counted twice. Of the 36 forms, 15 came from PhD students (CS/Maths), 11 from postdocs, 8 from faculty or permanent researchers, and 2 from respondents who selected “other”.

On 16 forms, readers reported never having used Lean or another proof assistant. On 6, they had seen formal proofs but had never written one. On 10, they had completed tutorials or written a few proofs, and on 4, they reported using a proof assistant regularly. Before the exercises, a professor gave a short introduction to Lean to help everyone read the notation and follow a proof in the editor.

**The material.** We used 14 undergraduate exercises, ranging from $${a}^{2}+{b}^{2}=1\Rightarrow a+b\leq \sqrt{2}$$ to the birthday paradox, Putnam problems and harmonic-number bounds. None could be proved by a single Mathlib lemma. Each exercise came with four proofs that Lean accepts, on a scale from “delegate to Mathlib” to “build it by hand”:

  - **Library, terse.** Relies as much as possible on general Mathlib theorems, in a few lines. For the birthday paradox, it counts injections with `Fintype.card_embedding_eq`, then calls `decide`.
  - **Library, step by step.** The same Mathlib argument, with each step written out.
  - **Factored.** The main theorem shows only the key steps of the informal argument. The technical facts are separate lemmas, each with a docstring.
  - **By hand.** The most specialized proof, written in one block and close to a pen-and-paper argument. For the birthday paradox, it applies $$1-t\leq {e}^{-t}$$ factor by factor, then shows that $${e}^{-253/365}<1/2$$.

The terse and step-by-step proofs always share the same mathematical idea. Further along the scale, the factored and by-hand proofs sometimes use a different idea and sometimes just re-prove a library fact by hand.

Each style was read closely between 5 and 12 times. We report counts per form throughout, since a participant could contribute more than one response. The patterns suggest questions for a larger study.

### Takeaways

**The terse proof was most often ranked last for understandability.** On 30 of 36 forms, readers ranked the step-by-step proof above the terse proof, which used the same mathematical idea. The terse proof was ranked least understandable on 25 forms. Across its 8 close readings, it received the lowest mean rating for ease of reading the Lean (3.5 out of 7, compared with 5.0 for the factored proof). On 7 of those 8 forms, readers described it as too compressed.

**The other three styles had similar mean ranks.** For the step-by-step, factored and by-hand proofs, mean ranks for understandability ranged from 2.1 to 2.2 out of 4.

**The preferred proof varied with the task.** The by-hand proof was the most frequent choice for teaching (14 of 36 forms) and learning (12). Factored and by hand tied for checking correctness (11 each). Step by step was the most frequent choice for modifying the proof (13). The terse proof, so often ranked last for understandability, was the top choice for inclusion in a library (12).

**Readers often rated their understanding of mathematics higher than their ease of reading the Lean.** This happened on 24 of 36 forms. Several readers knew the argument well but could not say whether specific lines of Lean matched it.

**An explanation of the central idea was the most requested addition to a verified proof.** It was selected on 31 of 36 forms. An accessible informal explanation and an account of how the result relates to the literature were each selected on 27 forms. In only one form did a reader say the verified proof alone would be enough.

### What participants said on their forms

Participants wanted to see the mathematical structure in the Lean code. Explicit intermediate reasoning was the most frequently cited reason for preferring one proof over another.

*What most influenced your preference?* Respondents could select several options per form.

  - Explicit intermediate reasoning (23)
  - Mathematical clarity (19)
  - Ease of reading Lean syntax (18)
  - Concision (17)
  - Familiarity of the mathematical argument (8)
  - Elegance (7)
  - Potential for reuse (5)

*On reading Lean*

  - One reader described starting by matching each part of the code to the mathematical idea it expressed. Comments and lemma names made that easier.
  - One newcomer said their “choices tend to reflect proofs that uses the minimum number of methods/functions from the library”.
  - Splitting a proof into lemmas could also go too far. One reader felt the factored proof “creates lots of theorems that look a bit too tautological”.
  - In the birthday paradox exercise, one reader noticed that a step depended on Lean computing with large numbers. Only the factored and by-hand proofs made that computation explicit.

*What would you need to evaluate a machine-verified proof of an unknown result?* Respondents could select several options per form.

  - An explanation of the central mathematical idea (31)
  - An accessible informal explanation (27)
  - How the result relates to existing literature (27)
  - Which assumptions are essential (20)
  - Possible generalizations or applications (8)
  - Independent human assessment (4)
  - Nothing beyond the verified proof (1)

*What would make an AI-generated proof useful?*

The most common answers were explaining why a result is true (22) and revealing a reusable technique (20). These were followed by establishing a result respondents could not prove themselves (17) and suggesting generalizations or connections (17). Providing a proof they could formally verify or modify was selected on 7 forms.

*Trust and understanding*

Two themes recurred in the open answers. One was trust. Respondents mentioned “fact-checking AI’s proof proposals”, reviewing papers and catching their own errors. The other was understanding. One reader wanted a “clear mathematical structure I can follow”. For another, the fact that a proof compiles was “already a useful thing”, though only a first step.

### Observations from the room

To complement the results from the survey, we also used qualitative methods to provide deeper insights. Two of us, trained in anthropological and sociological qualitative inquiry, took extensive notes throughout the day. We sat with four participants as they thought aloud during the individual reading exercise and, later, looked for errors together.

Interestingly, the distinction between proving and understanding showed up before the afternoon exercises, when the Lean instructor, a Mathlib maintainer, was giving the tutorial. One of his first examples was a short proof that a function is measurable, written out step by step. "It looks awful", he commented in passing, as no sane mathematician would write those steps on paper. Lean does not let you leave them out, he explained, but it lets you hand them over to programs called tactics: for some properties, "there's no need to think about anything to produce that proof, so you can write a program that does that for you." Later, after closing one exercise by applying hypotheses until no goal was left, he remarked: "We wrote a proof without understanding it."

One reader began by putting the Lean statement next to the one in ordinary language to check that they said the same thing. He was happy to skip lines of the proof he couldn’t follow, though he wished there had been a comment at the beginning explaining the idea. As he put it, “The proof is a certificate of truth. To understand what’s going on, I go to the proof in natural language” (our translation).

Another reader found it frustrating to skip anything. For him, having to pass over a step meant there was still something he hadn’t understood. He looked for familiar mathematical notation and tried to relate the Lean code to what he knew from Python and C++. He also drew a small diagram in his notebook. He consulted Lean’s InfoView, the panel that shows the proof state at the cursor, though he found its descriptions of functions more formal than he needed.

Their different reactions to skipping a step bring to mind two ideals of proof that Rodrigo Ochigame <d-cite key="ochigame2024automated"></d-cite> discusses, drawing on the philosopher Ian Hacking. Under the Cartesian ideal, “after some reflection and study, one totally understands the proof, and can get it in one’s mind ‘all at once’”. Under the Leibnizian ideal, “every step is meticulously laid out, and can be checked, line by line, in a mechanical way” (Hacking <d-cite key="hacking2014why"></d-cite>, p. 21, quoted in Ochigame <d-cite key="ochigame2024automated"></d-cite>). Ochigame argues that the descendants of these ideals share the work. Post-Leibnizian standards govern validity in principle. Post-Cartesian standards shape judgments of validity in practice and of what makes a proof valuable. In Ochigame’s words, “A proof is often said to be ‘better’ or more ‘elegant’ or more ‘interesting,’ or to contribute to a deeper ‘understanding,’ when it approximates the Cartesian ideal” (2024, p. 426). Some mathematicians are already building such resources: Gowers’s group is assembling a database of “motivated proofs”, which make explicit why each step is taken <d-cite key="gowers2025motivated"></d-cite>.

Lean gives concrete form to one aspect of the Leibnizian ideal. Its kernel can check each inference in the underlying proof term. Someone still has to check that the formal statement says what the mathematician means. Our first reader did exactly that, setting the Lean statement beside the informal one. Inside the proof, both readers searched for what we came to call *hinges*: a comment, a lemma name, a piece of familiar notation that helped them connect a line of code to the informal argument. The distinction between proving and understanding also surfaced on our forms, where an explanation of the central idea was the most frequent request. In Ochigame’s words, for many mathematicians understanding is “not just a requirement for believing it, but the very point of doing mathematics”.

Watching these two readers gave us a way to think about one of the survey results. On 24 of 36 forms, respondents rated their understanding of the mathematical argument higher than their ease of reading the Lean. One reader reconstructed the argument from the comments and rated their understanding 6 out of 7 and their ease of reading the Lean 2 out of 7. Weber and Mejía-Ramos <d-cite key="weber2011read"></d-cite> describe *modular reading* as one way mathematicians read published proofs. A reader can follow what a passage establishes and how it fits into the argument without checking every step. That leaves us with a question we’d like to ask in the next study. When you skipped a passage, could you say what it contributed to the proof?

During individual reading, participants told us which steps they felt comfortable skipping. Later, when they looked for a flaw together, we could hear which steps they thought deserved a closer look. Paper often came out early. Some sketched a function to make sense of the statement, then returned to the screen even though they had a printed copy of the proof. We saw little editing of the code. Participants went back to the comments and looked for the kinds of mistakes they knew to check for in a handwritten argument. Was the function defined over the whole domain? Could the term being cancelled be zero?

We’d like to know how well those instincts carry over to errors in AI-generated formalizations. The exercise also left us with a question for tool designers. Would a short introduction to inspecting a proof state help readers who are new to Lean find the step they care about? Or would they get further with an informal outline that lets them jump from a mathematical idea to the lines of Lean that establish it?

These observations suggest a few tentative conclusions. The first concerns understanding itself. Just as historians have described different virtues of objectivity, and MacKenzie different cultures of proving, readers drew on different ways of understanding a proof. Designing proofs, and the tools that present them, for understanding will therefore require knowing what understanding means in which situations, and through which hinges readers achieve it.

A second conclusion concerns the difference between reading and writing. Lean's properties and affordances, designed with the goal of writing formal proofs, do not always give readers what they need in practice to follow, understand or check a proof. Making formal proofs more useful may therefore require tools and conventions designed with readers in mind.

A third observation concerns authorship. Readers evaluated an author as much as a text. They spoke of proofs as the work of someone with intentions: "I see what *they* want to do", while another could not see "how *they* found the result". When a group finally identified an error, one observed: "that's not really the kind of error you'd find in a human paper", because a human "would have realized" that something was wrong while writing the proof. Two things follow. First, AI-generated proofs seem harder to check and understand when readers cannot relate them to their own practice of reasoning and writing. Second, part of what shapes mathematical judgment may lie outside the proof itself, in the expectations attached to its presumed author.

## IV. Conclusion: What Should AI for Mathematics Optimize Next?

A Lean proof that checks is a certificate. In mathematical practice, a proof is not only a mechanical certificate; it is also the means by which understanding is produced, shared and passed on to future generations of mathematicians. Until recently, getting a proof usually also meant getting all those other properties, but as AI-generated formalizations have become more and more capable, one can be left with a correct proof of a great result but no understanding of it.

In this post, we have seen that correctness is what the kernel guarantees. Alignment between the formal statement and the informal mathematics is a separate failure that the current ML literature is aiming to solve. Usefulness is barely measured, and we hope that our post can act as a good starting point for future discussions.

As we saw in our preliminary experimental study, usefulness is relative to a reader and a task. Although this study involved only 21 participants and therefore cannot be considered a benchmark, it still allowed us to see that this question of usefulness addressed in the social sciences could also be approached through empirical methods. The sharpest finding we got was that the terse proof was ranked least understandable on 25 of 36 forms, yet it was the top choice for inclusion in a library (12 of 36). The same object was the worst choice for one purpose and the best for another. This first result is interesting for us, as it could indicate that optimizing for length silently chooses a reader. It serves the maintainer, which is a legitimate goal, but not the student or mathematician reading the paper and trying to find the hinges or compare a formal proof to an informal one. What readers asked for was not a better certificate but a way into the argument: an explanation of the central idea (31 of 36 forms). In the room, readers looked for hinges (comments, lemma names, familiar notation) linking the code to an argument they could follow.

Overall, we hope to have shown that the usefulness of a proof partly lies outside the proof itself. With no bad pun intended, the usefulness of a proof is largely determined by its use, often starting, through exchanges with peers, before it has even been written. New tools have opened new venues for this social exchange: reviews, Zulip threads and a library’s conventions, just as much as a classroom or an office. None of this is new to the social sciences. Livingston <d-cite key="livingston2021practical"></d-cite> described a proof text as instructions for redoing the work. De Millo, Lipton and Perlis <d-cite key="demillo1979social"></d-cite> argued that belief in a theorem comes from a proof being read, discussed and reused. Lakatos <d-cite key="lakatos1976proofs"></d-cite> showed proofs improving through exactly that discussion. What is new is that a proof can now arrive without anyone having done that work. A formal proof, we argue, is part of a larger ecosystem that includes its reader, its documentation, its informal counterpart and the community that maintains it. Some of the most useful contributions may therefore sit between informal and formal proofs: explanations, and traceability links from each formal step to the sentence it implements. Gowers’s database of motivated proofs <d-cite key="gowers2025motivated"></d-cite> is one existing effort in that direction.

### Moving Forward

For machine learning researchers:

  - **Engage with mathematicians:** Talk with the mathematical community to understand its needs, instead of treating mathematics purely as a benchmark to be solved. In particular, frontier labs should clarify why they publish formal proofs: are they meant only as certificates, or as something more?
  - **Say who the proof is for, and what it is for:** Before generating a proof, state who it is for and what it is meant to do. Is it purely a mechanical certificate, or something others will build on?
  - **Evaluate correctness and usefulness separately**: This builds on recent work on how AI4Math benchmarks need to improve <d-cite key="frieder2026benchmarks"></d-cite>. Correctness is a first step, but other, more qualitative qualities must also be evaluated.

For mathematicians:

  - **Engage with the new tools:** AI-generated Lean proofs are close to fulfilling the long-standing promise of automated theorem proving. Mathematicians should take up these tools, and rethink the social conventions around proofs in an environment where correctness certificates are no longer a scarce resource.

For everyone, and particularly social scientists:

  - **Bring your insights:** Do not hesitate to share what your disciplines have to say: there is a clear need for interdisciplinary work to rethink how we do science. Let’s encourage dialogue between disciplines, find new results and new ideas.
