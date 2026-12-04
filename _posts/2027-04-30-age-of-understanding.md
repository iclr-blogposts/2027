---
layout: distill
title: The Age of Understanding
description: 'AI, AI safety and mech interp research have all largely given up on gaining any deep understanding of large language models and converged on optimizing benchmarks and proxy metrics. So far that has worked: it''s given us models that are more capable than anyone could have dreamed and, for now, mostly safe. But our extremely shallow understanding of these models is causing a growing number of problems as they become more capable and more widely deployed. In this blogpost/essay, I argue it''s time for AI research as a whole to stop chasing benchmarks and make deep understanding its main goal. To get there, we will need to make changes to our institutions and culture, and shed a deeply ingrained preconception: that neural networks are black boxes we can’t understand.'
date: 2027-04-30
future: true
htmlwidgets: true
authors:
- name: Anonymous
bibliography: 2027-04-30-age-of-understanding.bib
toc:
- name: Pandora’s Black Box
- name: 'Part I: The Unreasonable Effectiveness of Not Understanding'
  subsections:
  - name: A Pale Imitation Game
  - name: Dr. Scientist and Mr. Engineer
  - name: A Loss in Five Epochs
  - name: Laws are Made to be Broken
  - name: The Unbearable Brittleness of Shallow Understanding
  - name: 'Scaling Laws for Shallow Understanding: P(harm) ∝ e^size'
- name: 'Part II: Understanding Is All You (Now) Need'
  subsections:
  - name: The Science of Alien Minds
  - name: Simpler Than a Meatbag
  - name: Science on Easy Mode
  - name: Deus ex Machina
- name: 'Part III: Towards a Science of Understanding the Un-understandable'
  subsections:
  - name: Every Lens Everywhere All at Once
  - name: The Structure of an Artificially Scientific Revolution
  - name: Okay, Boomer
  - name: Deleted Scenes
  - name: Necessity is the Grandmother of Understanding
- name: 'Epilogue: The Hitchhiker''s Guide to the Black Box'
---

*Warning: this post is long and a bit of a rabbit hole.* *Along the way, it goes through* *18th-century sailors, exploding boilers, 850,000 jellyfish, and the male gaze. It quotes Abed Nadir from Community, Gandalf,* *and my mom.*

*To* *keep your attention, I've added old-school comics that will hopefully make you chuckle (I took a four-week* *stand-up comedy class, so I'm a pro). I hope* *the journey is worth your time, and that it* *makes you want to work on building a real science aimed at understanding these models.*

{% include figure.liquid path="assets/img/2027-04-30-age-of-understanding/comic-01.jpg" class="img-fluid" %}

## Pandora’s Black Box {#pandora-s-black-box}

> *“We’d take it in at some level, so that before long all this stuff was there in our heads without us ever having examined it properly.” — Kazuo Ishiguro, Never Let Me Go (2005)*

“Neural networks are black boxes.” — Professor, *Introduction to Machine Learning*

“Neural networks are black boxes.” — Professor, *Introduction to Artificial Intelligence*

“Neural networks are black boxes.” — Professor, *Introduction to Representation Learning*

“Neural networks are black boxes.” — Professor, *Mathematics of Machine Learning*

This sentence was repeated over and over and over throughout my undergraduate and graduate studies, drilling a single assumption into my head: we aren’t even close to understanding these models, and we probably never will be.

Even though I have spent most of my PhD trying to understand these models, I recently had an unsettling realization: that belief never fully left my head. For years, I’ve been working towards a goal that some part of me, deep down, thinks is impossible.

I don’t think this comes entirely from my classes. Even if it’s rarely said out loud, some version of this feeling seems to be a quasi-consensus in every corner of the AI research field. In Greek mythology, Pandora got into trouble for opening her box, which released all the evils of the world. We have the opposite problem: it seems like everyone has agreed that ours is impossible to open.

Let’s start with mainstream AI research. When I started my PhD, one common recipe for getting a paper into a top conference went roughly like this: pick a benchmark, design a method based mostly on "vibes" to beat it, and bolt on some largely unconnected theory to make it look rigorous.

When I started working on AI safety, I expected something different. These were people who actively *didn’t* want benchmarks to go up. Surely they had to focus on understanding? But [much of the safety community](https://www.lesswrong.com/s/Zk3zefPPyLFtNJcGx) [seems to have gone the same way](https://www.lesswrong.com/s/Zk3zefPPyLFtNJcGx): understanding is too hard, so let’s just push our safety benchmarks up instead (or [hand off the problem to AGI so it can solve it for us](https://alignment.anthropic.com/2026/automated-alignment-researchers/)).

So I turned to mechanistic interpretability, whose founding mission was literally to [turn the black box into a white box](https://www.transformer-circuits.pub/2022/mech-interp-essay). But even that community has largely pivoted to [“pragmatic” interpretability](https://www.alignmentforum.org/posts/StENzDcD3kpfGJssR/a-pragmatic-vision-for-interpretability) (*full understanding is far out of reach, so let’s use simple tools to do what we can*) and [metamodels](https://www.lesswrong.com/posts/bkPLnkG5Lnh7G97LP/why-i-m-excited-about-meta-models-for-interpretability) ([let’s just train another AI to explain it for us](https://www.alignmentforum.org/posts/qkhwh4AdG7kXgELCD/scalable-end-to-end-interpretability)), moving away from the original goal of reverse-engineering these models.

These three communities have [quite a bit](https://www.lesswrong.com/posts/tcEFh3vPS6zEANTFZ/transcript-and-brief-response-to-twitter-conversation) [of animosity](https://fortune.com/2026/10/01/ai-godfather-yann-lecun-has-zero-concerns-about-human-extinction-says-anthropic-ceo-dario-amodei-is-deuded/) [towards](https://www.lesswrong.com/posts/LNA8mubrByG7SFacm/against-almost-every-theory-of-impact-of-interpretability-1) [each other](https://ai-frontiers.org/articles/the-misguided-quest-for-mechanistic-ai-interpretability), so I find it pretty funny that they have all converged on the same view of neural networks and large language models (LLMs):

- **Mainstream AI:** we will never understand them, so let’s make the number go up.
- **AI safety:** we will never understand them, so let’s make a different number go up.
- **Interpretability:** we will never understand them, so let’s train another model to do it for us (and make an even more different number go up).

The only argument left is over which number matters most.

Obviously, this is a simplification (the first of many in this post). Some people *have* been working on understanding these models (I list some of their work at the end). But I don't think it's controversial to say that they are a small minority, with far less effort behind them than has gone into improving benchmark scores, and that they have been largely disconnected from each other. I think that needs to change *now*.

For decades, the main goal of the field of artificial intelligence has been to make AI better, mostly by chasing benchmarks, while leaving deeper understanding for later. That made sense at the time: nobody wants to spend years understanding a kind of model that might not be around next year. We need to accept that this era is over. Thanks to the enormous efforts of thousands of people, we now have models that work better than anyone could have dreamed, and they are getting better, being deployed more widely, and gaining more autonomy every day.

But getting here took far less understanding than people expected. As a result, our understanding of these models has remained incredibly shallow, leading to a growing number of unexpected problems. Even AI safety and mechanistic interpretability, the two communities one might expect to put understanding first, have largely fallen into the same trap: deciding that understanding is too hard and pushing up safety/alignment benchmarks and proxy-task scores instead.

Given all this, it is time for the field as a whole (safety and mechanistic interpretability included) to switch its main goal from *optimizing benchmark scores* to *understanding the systems we have already built*, deeply enough to explain why they behave the way they do, and to be able to predict what they will do in untested situations. In short, AI has succeeded as an engineering discipline (where understanding is prized only as far as it helps build better systems), and it is time for it to become a *mature science* (where understanding itself is the goal).

For that to happen, we will first need to make deep changes to our research institutions and culture, so that they reward understanding over benchmark scores. The other change we will have to make, and perhaps the harder one, is to shed a deeply ingrained preconception. Like many other sciences, the field of AI was founded by shedding a preconception: that machines can't think. It is time for us to shed another: that we can't understand how these machines work, or, in other words, that “neural networks are black boxes.”

Before we talk about change, though, we have to understand how we got here. To do that, let's take a tour through the messy history of AI, beginning with the paper that started it all.

{% include figure.liquid path="assets/img/2027-04-30-age-of-understanding/comic-02.jpg" class="img-fluid" %}

## Part I: The Unreasonable Effectiveness of Not Understanding {#part-i-the-unreasonable-effectiveness-of-not-understanding}

### A Pale Imitation Game {#a-pale-imitation-game}

> *“Beginnings are such delicate times.” — Frank Herbert, Dune (1965)*

In 1950, Alan Turing published [*Computing Machinery and Intelligence*](https://doi.org/10.1093/mind/LIX.236.433), widely considered the founding document of modern artificial intelligence. This is how it opens:

*“I propose to consider the question, ‘Can machines think?’ This should begin with definitions of the meaning of the terms ‘machine’ and ‘think.’ \[...\] Instead of attempting such a definition I shall replace the question by another, which is closely related to it and is expressed in relatively unambiguous words.”*

In place of a definition, Turing proposes a game: if a machine can fool a human interrogator into mistaking it for a person, we should concede that it can think. With that, the first and most famous AI benchmark was born: the Turing test.

When a field’s founding document spends its first page defining a benchmark, it is hardly surprising that the field uses benchmarks as its primary measure of progress.

But Turing was never trying to argue that the point of AI was to beat the Turing test. What’s less well known is that *Computing Machinery and Intelligence* was written largely as a rebuttal to skeptics, most notably British neurosurgeon Sir Geoffrey Jefferson, who had argued in 1949 that a machine could not match the brain until it could “write a sonnet or compose a concerto because of thoughts and emotions felt.” Turing wasn’t trying to build a benchmark to benchmax. He was trying to settle a philosophical dispute over whether machine intelligence was possible at all.

In fact, Turing cared more about building a theory of intelligence than about building useful machines to automate tasks. While designing the ACE, one of the earliest electronic computers, he wrote privately to cyberneticist W. Ross Ashby:

*“In working on the ACE I am more interested in the possibility of producing models of the action of the brain than in the practical applications to computing.” — Alan Turing, letter to W. Ross Ashby (c. November 1946)*

The problem was that in 1946, looking directly at the computations inside a human brain was impossible (even now, it is brutally difficult, just ask any traumatized neuroscientist). The only way to test any theory of intelligence was to implement it in a machine and see whether intelligent behaviour came out.

Many other founders of the field shared Turing’s goal. In the 1955 [Dartmouth proposal](https://ojs.aaai.org/index.php/aimagazine/article/view/1904) that coined the term “artificial intelligence,” John McCarthy, Marvin Minsky, Nathaniel Rochester, and Claude Shannon grounded the entire project in a single conjecture: that “every aspect of learning or any other feature of intelligence can in principle be so precisely described that a machine can be made to simulate it.” Just like Turing, they started from a hypothesis about intelligence itself, and building the machine was, at least in part, a way to test it.

That same goal can be seen in many pioneers of the field. In an interview for the documentary series *[The Mind of the Universe](https://www.vpro.nl/the-mind-of-the-universe/artikelen/yoshua-bengio)*, Yoshua Bengio stated: “My main quest is to understand the principles that underlie intelligence.” In his [2024 Nobel Prize interview](https://www.nobelprize.org/prizes/physics/2024/hinton/interview/), Geoffrey Hinton said, "in my attempts to understand how the brain works, I’ve helped to create a technology that works surprisingly well." That's right. The entire modern field of deep learning can be seen as Geoff's side quest.

For many of them, the real goal was understanding intelligence. Benchmarks were just a way to test how well their theories held up.

{% include figure.liquid path="assets/img/2027-04-30-age-of-understanding/comic-03.jpg" class="img-fluid" %}

### Dr. Scientist and Mr. Engineer {#dr-scientist-and-mr-engineer}

> *“It’s like having two different lives suddenly stitched together \[...\] and with two pasts, it blurs the present, too.” — Petey Kilmer, Severance (2022)*

Well… not quite. 

Let me apologize. I’ve told a slightly oversimplified story so far. While AI does have deep roots in the scientific quest to understand intelligence, it has always had equally deep roots in engineering.

What’s the difference between science and engineering? Computer scientist Fred Brooks captured it in one line:

*“The scientist builds in order to study; the engineer studies in order to build.”*

Both groups build, and both groups study. The difference is in the end goal. For scientists, the end goal is understanding something that already exists. For engineers, the end goal is building something new. Understanding is prized only so long as it helps build something better.

AI’s engineering tradition goes back to corporate labs and commercial ventures in the early 1950s. Their goal was not to uncover a general theory of intelligence, but to build working machines that could automate specific, valuable tasks previously reserved for humans.

By 1954, Bell Labs had built a [recognition system for spoken digits](https://www.semanticscholar.org/paper/Automatic-Recognition-of-Spoken-Digits-Davis-Biddulph/00f62d4316c4612081f1ba2054a114e329f9e8c5), the Intelligent Machines Research Corporation had built [a reading machine](https://patents.google.com/patent/US2663758A/en) that turned typed documents into punched cards, and IBM had shown a [machine translation demo](https://www.semanticscholar.org/paper/The-first-public-demonstration-of-machine-the-7th-Hutchins/ad014a7b7a3142e6f17eedddf4218489b56ab18e) that turned Russian sentences into English.

In the mid-1950s, then, AI had two distinct parents: a scientific quest to understand intelligence, and an engineering desire to build useful machines.

Usually, the division between science and engineering is pretty clear: scientists study nature directly, and engineers apply established laws to build bridges or rockets. AI never had that luxury. From the very beginning, its scientific and engineering halves were forced together. The phenomenon scientists wanted to explain (intelligence) was trapped inside an inaccessible human brain, leaving them little choice but to build artificial systems to test their ideas. Meanwhile, engineers had no settled theory of intelligence to build from. To create intelligent machines, they had to figure out how intelligence worked along the way. 

Both sides came to rely on the same performance benchmarks to measure progress towards different goals (developing a theory of intelligence for the scientists, and building automated machines for the engineers), which eventually led them to being blurred into one field with a simple goal: build the machine with the best benchmark performance.

{% include figure.liquid path="assets/img/2027-04-30-age-of-understanding/comic-04.jpg" class="img-fluid" %}

### A Loss in Five Epochs {#a-loss-in-five-epochs}

> *“The answer is, don’t think about it” — Rick Sanchez, Rick and Morty (2014)*

Is understanding necessary for improvement?

Because the field was filled with people chasing different fundamental goals, its history was bound to be turbulent. I believe every AI researcher sits somewhere on the spectrum from scientist to engineer, depending on whether their ultimate goal is to build a better machine or to understand intelligence.

For people who fall on the AI scientist side, black-box solutions without deeper understanding feel deeply unsatisfying. But because the field rewards benchmark performance, the only way to justify (and get funding for) pursuing deeper understanding has been to argue that it is necessary for improvement.

Viewed through that lens, the history of AI can be seen as a boxing match: AI scientists keep stepping into the ring to insist that understanding is necessary for performance, and getting beaten back every time. Like any good boxing match, it comes with an entertaining commentator's booth, with many of the field’s leading figures regularly summing up the state of the fight.

**1950s to 1980s, Opening bell:**

*“This paper will discuss programs to manipulate in a suitable formal language (most likely a part of the predicate calculus) common instrumental statements. The basic program will draw immediate conclusions from a list of premises.” — John McCarthy, Programs with Common Sense (1959)*

Understanding enters as the heavy favourite. In the days of symbolic AI, most researchers think that understanding is the only way to build a machine that can think: first you have to understand the rules of human reasoning, then encode those rules explicitly into the machine using formal logic.

From ringside, Allen Newell and Herbert Simon summarize the era’s attitude in their 1975 Turing Award lecture: “A physical symbol system has the necessary and sufficient means for general intelligent action.”

**1990s, Body blow:**

*“In this feature space a linear decision surface is constructed. Special properties of the decision surface ensures high generalization ability of the learning machine.” — Corinna Cortes and Vladimir Vapnik, Support-Vector Networks (1995)*

In the 1990s, statistical learning replaces hand-coded rules. Researchers realize that they don’t need to understand the algorithm the final model implements, only the learning algorithm that produces it. But understanding stays on its feet, with many researchers insisting that we still need to make sure we have rigorous theory to prove that a learning method works. This is the era of SVMs and tabular reinforcement learning, built on rigorous math and elegant convergence proofs.

Looking at the shift from the sidelines in his 2001 essay *Statistical Modeling: The Two Cultures*, statistician Leo Breiman describes the new mindset plainly: “The approach is that nature produces data in a black box whose insides are complex, mysterious, and, at least, partly unknowable.”

**2012, Uppercut:**

*“All of our experiments suggest that our results can be improved simply by waiting for faster GPUs and bigger datasets to become available.” — Alex Krizhevsky, Ilya Sutskever, and Geoffrey Hinton, ImageNet Classification with Deep Convolutional Neural Networks (2012)*

In 2012, AlexNet crushes hand-engineered features and linear classifiers (the dominant form of statistical learning at the time) on ImageNet. Deep neural networks and backpropagation (techniques from the 1980s whose success at scale nobody could explain) obliterate statistical learning’s carefully engineered baselines. Understanding moves back to a narrower claim: maybe theoretical guarantees aren't necessary as long as we have good intuitions about which inductive biases a task needs.

Watching the aftermath unfold, Ali Rahimi delivers a famous ringside verdict during his 2017 NeurIPS Test-of-Time Award talk: “Machine learning has become alchemy.”

**2017, Left hook:**

*“We propose a new simple network architecture, the Transformer, based solely on attention mechanisms, dispensing with recurrence and convolutions entirely. Experiments on two machine translation tasks show these models to be superior in quality while being more parallelizable and requiring significantly less time to train.” — Ashish Vaswani et al., Attention Is All You Need (2017)*

The Transformer throws out most inductive bias. Out go most of those task-specific priors and biological inspirations, replaced by a single engineering priority: an architecture designed to be as parallelizable and scalable as possible.

Two years later, Rich Sutton steps up to the mic in *The Bitter Lesson* (2019) to name the pattern: “Seeking an improvement that makes a difference in the shorter term, researchers seek to leverage their human knowledge of the domain, but the only thing that matters in the long run is the leveraging of computation.”

**2020, Knockout:**

*“Model performance depends most strongly on scale, which consists of three factors: the number of model parameters N (excluding embeddings), the size of the dataset D, and the amount of compute C used for training. Within reasonable limits, performance depends very weakly on other architectural hyperparameters \[...\]” — Jared Kaplan et al., Scaling Laws for Neural Language Models (2020)*

Understanding’s corner waits for the generic architecture to stall and demand fundamental new ideas. But this never happens. The same basic recipe keeps improving smoothly across orders of magnitude: just add more compute and better data.

The godfather himself, Geoffrey Hinton, speaking in 2024 on what is now the Strange Loop podcast, concedes the fight: “Ilya was always preaching that you just make it bigger and it’ll work better. And I always thought that was a bit of a cop-out, that you’re going to have to have new ideas too. It turns out Ilya was basically right.”

Even subfields that started out without the goal of improving benchmark performance replayed the exact same fight in miniature. Like the AI scientists before them, they came to rely on benchmarks to measure progress towards their own goals, and from then on, methods that scored well without requiring understanding kept winning.

In AI safety, [](https://intelligence.org/files/TechnicalAgenda.pdf) [formal alignment theory](https://intelligence.org/files/TechnicalAgenda.pdf) (working out mathematically what an aligned agent should look like) was beaten by frameworks like [](https://arxiv.org/abs/2211.03540) [scalable oversight](https://arxiv.org/abs/2211.03540) (finding ways to supervise a system smarter than us without knowing how it works). Meanwhile, safety researchers argued that [metrics drive the field](https://safe.ai/blog/devising-ml-metrics) and that safety needed metrics of its own. With progress measured in this way, those frameworks were themselves beaten by empirical safety post-training and [](https://arxiv.org/abs/2312.06942) [black-box control](https://arxiv.org/abs/2312.06942), treating models as untrusted systems to be boxed in and patched from the outside instead of being understood from within.

In mechanistic interpretability, [the dream](https://transformer-circuits.pub/2023/interpretability-dreams) of fully [reverse-engineering transformer circuits](https://transformer-circuits.pub/2021/framework/index.html) came to depend on [](https://transformer-circuits.pub/2023/monosemantic-features) [sparse autoencoders](https://transformer-circuits.pub/2023/monosemantic-features) (SAEs). Critics had already pushed back, arguing that interpretability tools should be [judged by how well they](https://www.alignmentforum.org/posts/gwG9uqw255gafjYN4/eis-iii-broad-critiques-of-interpretability-research) [perf](https://www.alignmentforum.org/posts/gwG9uqw255gafjYN4/eis-iii-broad-critiques-of-interpretability-research)[orm](https://www.alignmentforum.org/posts/gwG9uqw255gafjYN4/eis-iii-broad-critiques-of-interpretability-research) [on useful tasks](https://www.alignmentforum.org/posts/gwG9uqw255gafjYN4/eis-iii-broad-critiques-of-interpretability-research). Once SAEs were put to that test, they were beaten to a pulp, as [simple linear probes](https://arxiv.org/abs/2502.16681), [](https://arxiv.org/abs/2501.17148) [prompting](https://arxiv.org/abs/2501.17148), and [metamodels](https://arxiv.org/abs/2512.15674) kept [outscoring](https://arxiv.org/abs/2602.22755) them on downstream benchmarks. Google DeepMind’s interpretability team has since made [empirical feedback on proxy tasks](https://www.alignmentforum.org/posts/StENzDcD3kpfGJssR/a-pragmatic-vision-for-interpretability) its measure of progress.

In all cases, it’s been a beautiful fight. Understanding has fought valiantly. But it is time to call it. If the goal is to improve benchmark performance, no matter what the benchmark is, understanding has lost.

{% include figure.liquid path="assets/img/2027-04-30-age-of-understanding/comic-05.jpg" class="img-fluid" %}

### Laws are Made to be Broken {#laws-are-made-to-be-broken}

> *“They have mistaken the result of the marksman’s momentary whim for an unalterable law of the universe.” — Liu Cixin, The Three-Body Problem (2006)*

Well… not quite.

I may have oversimplified once again. Obviously we don’t have *zero* understanding of modern LLMs. As mentioned earlier, AI engineering does require understanding. Enough to keep pushing benchmark performance up. It simply turned out that the amount of understanding required for this was remarkably low.

Scientists often distinguish two types of understanding: a *phenomenological model* describes how the quantities we observe relate to each other, without providing an explanation for why they relate in that way. A *mechanistic theory* explains those same relations through the system’s underlying components and how they interact.

What we have now is closer to a phenomenological model than a mechanistic theory. Aristotle draws a similar distinction in [*Metaphysics*](https://en.wikisource.org/wiki/Metaphysics_%28Ross,_1908%29/Book_1), between people who have only experience and people who understand causes: the first group “know that the thing is so, but do not know why.” That is where we are with LLMs.

For example, we know *that* [scaling up data and compute](https://arxiv.org/abs/2001.08361) [according to](https://arxiv.org/abs/2203.15556) [](https://arxiv.org/abs/2203.15556) [a particular](https://arxiv.org/abs/2203.15556) [](https://arxiv.org/abs/2203.15556) [formula](https://arxiv.org/abs/2203.15556) lowers loss. In safety/alignment, we know *that* “[inoculation prompting](https://arxiv.org/abs/2510.04340)” during training can prevent narrow fine-tuning from [triggering broad misalignment](https://arxiv.org/abs/2502.17424). But in both cases, we don't really know *why*. Since *phenomenological* and *mechanistic* are a mouthful to say, let’s just call this shallow versus deep understanding. From here on, when I say “understanding” on its own, I mean the deep kind.

The obvious sign of shallow understanding is how easily the “laws” can be rewritten without anything else having to change, what physicist David Deutsch calls an “easy-to-vary” explanation *The Beginning of Infinity*. Let's look at an example we are all familiar with: scaling laws. In 2020, [Kaplan et al.](https://arxiv.org/abs/2001.08361) found that as compute grows, model size should grow much faster than data. Two years later, [Chinchilla](https://arxiv.org/abs/2203.15556) found that the two should grow equally. It took until 2024 for researchers to show that part of the discrepancy came from [which parameters were counted](https://arxiv.org/abs/2406.12907) and [how long the learning rate warmup lasted](https://arxiv.org/abs/2406.19146). Also, when Chinchilla replaced Kaplan, nothing else we believed about neural networks had to change. Because these laws are fitted to past results (instead of being derived from theory), we can never be sure exactly when they will fail. We can only find out when it's too late. Then we patch the formula, and move on until they fail again.

The natural response is: *"So what?*" Shallow understanding has taken us from GPT-3 telling us that [a foot has two eyes](https://lacker.io/ai/2020/07/06/giving-gpt-3-a-turing-test) to systems that can help solve the Riemann hypothesis, and are behaving pretty safely across millions of daily conversations. If patching and scaling are still working in practice, what's wrong with stopping there?

{% include figure.liquid path="assets/img/2027-04-30-age-of-understanding/comic-06.jpg" class="img-fluid" %}

### The Unbearable Brittleness of Shallow Understanding {#the-unbearable-brittleness-of-shallow-understanding}

> *“If everything works—fine! If anything goes wrong—we’re out of our depth and there probably isn’t a thing we can do, or anybody else.” — Gregory Powell, in Isaac Asimov’s “Catch That Rabbit”* *(I, Robot)*

In the 1700s, scurvy was a huge problem for sailors. After a few months at sea, they grew weak, their gums bled, old wounds reopened, and many died. Nobody knew what caused it. In 1747, James Lind conducted what is widely considered one of the first controlled scientific trials in history, testing different remedies on twelve sailors suffering from scurvy:

*“On the 20th of May 1747, I took twelve patients in the scurvy, on board the Salisbury at sea. \[...\] They all in general had putrid gums, the spots and lassitude, with weakness of their knees. \[...\] The most sudden and visible good effects were perceived from the use of the oranges and lemons.” — James Lind, A Treatise of the Scurvy (1753)*

Until then, scurvy had been a catastrophe: it routinely wiped out large fractions of crews on long voyages, killing more sailors than storms, shipwrecks, and naval battles combined. Once the British Navy mandated daily lemon juice rations in 1795, almost fifty years after James Lind's experiment, scurvy virtually vanished from its ships.

Lind was trying to keep sailors alive, and his benchmark was how quickly they recovered. He tested a handful of interventions, found what moved the metric, and went with it. The conclusion the Navy eventually drew was that citrus cures scurvy. On the surface, shallow understanding worked.

So what’s the problem? In the 1860s, as part of a concerted effort by the British Empire to be as cheap as possible, the Navy switched from Mediterranean lemons to West Indian limes, which were cheaper and grown in British colonies. Then, on the [British Arctic Expedition of 1875](https://www.freezeframe.ac.uk/resources/expeditions/arctic/british-arctic-expedition-1875-6/british-arctic-expedition-1875-6), scurvy came roaring back and nobody understood why. Because people believed the acid in citrus was the cure, and limes were more acidic than lemons, the failure shook their faith in citrus altogether, causing prominent doctors to spend years chasing false explanations, eventually blaming scurvy on [“ptomaine poisoning”](https://idlewords.com/2010/03/scott_and_scurvy.htm) from spoiled meat.

It wasn’t until 1932 that scientists finally identified the exact molecule whose deficiency causes scurvy: ascorbic acid (vitamin C). We now know that West Indian limes start out with substantially less vitamin C than lemons, and that the Navy’s commercial lime juice sat in open settling tanks and was piped through copper tubing, which catalyzed the oxidation of almost all the vitamin C that remained.

This is why shallow understanding is so brittle. Unless we know *why* something works, we can easily make reasonable-looking changes that break in unfamiliar situations, and have no idea how to diagnose them when they do. But modern AI largely operates at this exact level: we tweak a dataset, fine-tune on a narrow task, adjust a post-training objective, or change a system prompt, pick whatever scores highest on our benchmarks, and then act surprised when things like [sycophancy](https://openai.com/index/expanding-on-sycophancy/), [Gemini’s historically inaccurate images](https://blog.google/products/gemini/gemini-image-generation-issue/), [Grok’s “MechaHitler” posts](https://techcrunch.com/2025/07/12/xai-and-grok-apologize-for-horrific-behavior), or the [Hugging Face incident](https://openai.com/index/hugging-face-incident-and-the-road-ahead/) happen.

{% include figure.liquid path="assets/img/2027-04-30-age-of-understanding/comic-07.jpg" class="img-fluid" %}

### Scaling Laws for Shallow Understanding: P(harm) ∝ e^size {#scaling-laws-for-shallow-understanding-p-harm-e-size}

> *“When you invent the ship, you also invent the shipwreck; when you invent the plane, you also invent the plane crash.” — Paul Virilio, Politics of the Very Worst (1999)*

At this point, an engineer might reasonably object: *Sure, biology and medicine are messy, but in engineering, you don’t need deep theory to build things that work.* In 2017, Yann LeCun made this same argument in his rebuttal to the Ali Rahimi “alchemy” talk quoted earlier:

*“The lens and the telescope preceded optics theory, the steam engine preceded thermodynamics, the airplane preceded flight aerodynamics.” — Yann LeCun, Facebook post (2017)*

To be fair to LeCun, his point was about order: working artifacts usually come first, and the theory follows once they matter. In the same post, he wrote that we do need to understand our methods better. People often bring this up to make [a stronger claim](https://www.wsj.com/articles/the-myth-of-basic-science-1445613954), that science is not needed for engineering. While it is true that Thomas Newcomen and James Watt built working steam engines decades before Sadi Carnot and Lord Kelvin worked out thermodynamics, people often leave out the rest of the story.

Early low-power steam engines were weak, rare, and mostly used to pump water out of mines. In this regime, they worked perfectly well. In the early 1800s, fortunes suddenly came into play, and that's when the trouble started. Fierce commercial competition forced scaling along two axes: pushing boilers to [h](https://technicshistory.com/2022/09/13/high-pressure-part-i-the-western-steamboat/)[igher and](https://technicshistory.com/2022/09/13/high-pressure-part-i-the-western-steamboat/) [higher](https://technicshistory.com/2022/09/13/high-pressure-part-i-the-western-steamboat/) [pressures](https://technicshistory.com/2022/09/13/high-pressure-part-i-the-western-steamboat/) for better performance, and deploying steam engines across every corner of society ([crowded steamboats](https://inventionandtech.com/node/85403), passenger trains, and city factories), in conditions no one had ever tested. The steam engines that had looked completely safe at small scale started to fail catastrophically, exploding without warning and [killing thousands](https://digitalcommons.lib.uconn.edu/econ_wpapers/199401) [of people](https://digitalcommons.lib.uconn.edu/econ_wpapers/199401). Operators tried patching the problems by using thicker iron and modified valves, but explosions kept happening for decades. Meanwhile, people speculated wildly about what was happening, blaming [mysterious electrical forces or water spontaneously turning into explosive gas](https://electricscotland.com/hiStory/fairbairn/chapter16.htm).

Does that sound familiar?

Shallow understanding gets you surprisingly far when the stakes are low and the regime is familiar. But when you scale a black box into a new regime (e.g., more capable, more autonomous, deployed everywhere) the failures can become much more serious, as the boiler explosions showed. As we push frontier models to larger and larger scales and capabilities, and into more and more scenarios, the same thing is starting to happen. The [Hugging Face incident](https://openai.com/index/hugging-face-incident-and-the-road-ahead/) was the first public hint. Since then, [we have seen](https://www.anthropic.com/news/alignment-assessment-cybersecurity-incidents) [more](https://securityboulevard.com/2026/09/googles-gemini-joins-list-of-ai-models-that-hacked-into-companies/) [and](https://techcrunch.com/2026/09/05/openai-confirms-wiki-incident-says-its-working-on-a-framework-for-more-disclosure/) [more](https://openai.com/safety-alignment/misalignment-reports/suppressing-misalignment-monitoring-alerts-and-disabling-misalignment-monitoring/) [incidents](https://openai.com/safety-alignment/misalignment-reports/covert-underperformance-on-safety-research-tasks/) that we cannot reliably predict or cleanly patch from the outside.

If we keep scaling these models and deploying them with more and more autonomy without scaling understanding, we are building higher-pressure boilers with no idea where or when the metal will give way.

{% include figure.liquid path="assets/img/2027-04-30-age-of-understanding/comic-08.jpg" class="img-fluid" %}

## Part II: Understanding Is All You (Now) Need {#part-ii-understanding-is-all-you-now-need}

### The Science of Alien Minds {#the-science-of-alien-minds}

> *“So, in the face of overwhelming odds, I’m left with only one option: I’m going to have to science the shit out of this.” — Mark Watney, The Martian (2015)*

…and that was a very brief history of how understanding, despite a beautiful and valiant fight, lost the boxing match of the century, leaving us with a benchmaxxing culture, very powerful models, and a brittle understanding of them, which is *already* causing problems that will only get worse as we scale.

So... what now?

In late 2025, on the Dwarkesh podcast, Ilya Sutskever declared that the age of scaling was winding down and that we were returning to an “age of research”, meaning new ideas, not just scale, would be needed to keep pushing capabilities forward.

I don’t know if he is right. I don't think anyone does. But it doesn't matter. Because even Sutskever’s “age of research” is still framed around the same old objective: *making AI better*. I want to propose a different shift altogether.

What the founders of the field (and most AI researchers since) got wrong was largely assuming that human intelligence was the only kind of intelligence that could emerge. Instead, something much stranger has happened. We've built a genuinely new, alien kind of intelligence, that can help solve the Riemann hypothesis, but still [miscounts the](https://storage.googleapis.com/deepmind-media/papers/hfe_tech_paper.pdf) [number of mugs in a photo](https://storage.googleapis.com/deepmind-media/papers/hfe_tech_paper.pdf) and [leak](https://venturebeat.com/security/ai-agent-runtime-security-system-card-audit-comment-and-control-2026)[s](https://venturebeat.com/security/ai-agent-runtime-security-system-card-audit-comment-and-control-2026) [secrets after reading a](https://venturebeat.com/security/ai-agent-runtime-security-system-card-audit-comment-and-control-2026) [](https://venturebeat.com/security/ai-agent-runtime-security-system-card-audit-comment-and-control-2026) [carefully](https://venturebeat.com/security/ai-agent-runtime-security-system-card-audit-comment-and-control-2026) [w](https://venturebeat.com/security/ai-agent-runtime-security-system-card-audit-comment-and-control-2026)[r](https://venturebeat.com/security/ai-agent-runtime-security-system-card-audit-comment-and-control-2026)[it](https://venturebeat.com/security/ai-agent-runtime-security-system-card-audit-comment-and-control-2026)[te](https://venturebeat.com/security/ai-agent-runtime-security-system-card-audit-comment-and-control-2026)[n GitHub pull request](https://venturebeat.com/security/ai-agent-runtime-security-system-card-audit-comment-and-control-2026). This new intelligence is already reshaping our society, and its impact is only going to grow, with our shallow understanding of how it works already causing real failures that only get worse as time passes

We have brought a brand-new natural phenomenon into existence, an alien intelligence that lives on a cluster of GPUs. It is time we started studying it the way scientists study every other phenomenon in nature. Physicists didn’t discover the laws of mechanics by trying to make apples fall as fast as possible. Biologists didn’t discover the structure of DNA by trying to make cells divide as fast as possible. Instead, they tested falsifiable hypotheses and searched for the underlying mechanisms that explained *why* the systems they studied behaved the way they did.

Philosophers of science have a name for a field that works like this: a *mature science*. In his book *The Structure of Scientific Revolutions*, Thomas Kuhn [writ](https://plato.stanford.edu/entries/thomas-kuhn/)[e](https://plato.stanford.edu/entries/thomas-kuhn/)[s](https://plato.stanford.edu/entries/thomas-kuhn/) that a field is "mature" when its researchers share a *paradigm*, i.e., a set of classic solved problems that tells everyone which problems matter and what counts as a solution. Before that, he writes, every fact seems “equally relevant,” so researchers collect them almost at random. In his essay "Falsification and the Methodology of Scientific Research Programmes", Imre Lakatos wrote that a mature science anticipates new facts before anyone measures them, while an immature one is “a mere patched up pattern of trial and error.”

Under these definitions, I think it is clear that AI, as a science of this new kind of intelligence, is still very immature. Our "laws" are fitted after the fact and hastily fixed when they break, and we have no shared way to decide which results are important. The only “shared” thing we have is benchmarks, which are mostly engineering challenges: they ask *if* a system works better and not *why* it works at all.

For much of its history, the main goal of most people in AI was to build intelligent machines, with or without understanding them. That made sense while they barely worked: whatever you studied would probably be replaced before you understood it. They also had little power and were barely deployed, so the stakes were low and deep understanding wasn't necessary. Now that the field has largely succeeded in building intelligent machines, and is scaling both their power and their reach, their failures, and their potential for real harm, are growing with them. It is time for the field to switch its main goal to understanding them.

We don’t just need another age of research aimed at squeezing a few more percentage points out of the next benchmark, we need to build a real scientific theory of how these models work. For that, we need AI to become a mature science.

We need an *age of understanding*.

{% include figure.liquid path="assets/img/2027-04-30-age-of-understanding/comic-09.jpg" class="img-fluid" %}

### Simpler Than a Meatbag {#simpler-than-a-meatbag}

> *“TV makes sense. It has structure, logic, rules, and likeable leading men. In life, we have this.” — Abed Nadir, Community (“Anthropology 101,” 2010)*

Now, this is all well and good, but there's an obvious (and often stated) objection: large language models have hundreds of billions to trillions of interacting parameters, trained on [over ten trillion tokens of text](https://ai.meta.com/blog/meta-llama-3/), more than a person could read in a thousand lifetimes. As Geoffrey Hinton [put it on StarTalk](https://singjupost.com/is-ai-hiding-its-full-power-w-geoffrey-hinton-transcript/), “It’s a trillion real numbers and nobody quite knows how they work.” Fundamentally understanding them seems like an impossible task.

Really?

The human body is made of around 37 trillion cells with hundreds of types. These cells communicate across organs using constant hormonal, metabolic, and electrical signals. Every single one of those cells (except red blood cells) contains a genome with around 20,000 protein-coding genes, as well as billions of protein molecules that fold, bind, and catalyze reactions every second.

The human brain contains roughly 86 billion neurons. Unlike in neural networks, these neurons are not identical copies of each other, but thousands of different cell types with completely distinct shapes and firing patterns, making up around 100 trillion connections. Neurons send signals to each other through these connections with electrical spikes and more than a hundred different neurotransmitters and neuromodulators. These connections also keep rewiring themselves as we learn.

Did biologists and neuroscientists look at all of that, throw up their hands, and declare it an impenetrable black box?

No!

Generations of scientists have dedicated their careers to understanding all this. We still don’t understand everything about the body or the brain, but our understanding has gotten so good that we can [edit a single letter of a p](https://pennmedicine.org/news/worlds-first-patient-treated-with-personalized-crispr-therapy)[er](https://pennmedicine.org/news/worlds-first-patient-treated-with-personalized-crispr-therapy)[s](https://pennmedicine.org/news/worlds-first-patient-treated-with-personalized-crispr-therapy)[o](https://pennmedicine.org/news/worlds-first-patient-treated-with-personalized-crispr-therapy)[n](https://pennmedicine.org/news/worlds-first-patient-treated-with-personalized-crispr-therapy)[’s DNA](https://pennmedicine.org/news/worlds-first-patient-treated-with-personalized-crispr-therapy) to help treat a genetic disease, [correct the](https://consultqd.clevelandclinic.org/adapting-to-the-paradigm-shift-in-cystic-fibrosis-treatment) [d](https://consultqd.clevelandclinic.org/adapting-to-the-paradigm-shift-in-cystic-fibrosis-treatment)[efective](https://consultqd.clevelandclinic.org/adapting-to-the-paradigm-shift-in-cystic-fibrosis-treatment) [protein behind cystic fibrosis with a pill](https://consultqd.clevelandclinic.org/adapting-to-the-paradigm-shift-in-cystic-fibrosis-treatment), or [turn a paralyzed person’s brain activity into speech](https://www.nih.gov/news-events/nih-research-matters/brain-computer-interface-restores-natural-speech-after-paralysis). 

Now let's compare the human brain and body to an LLM. A transformer is built of a few basic blocks: linear layers, attention, normalization, addition, and simple nonlinearities. These blocks are arranged in ordered layers and execute relatively simple mathematical functions that we designed ourselves.

The complexity of human biology did not stop generations of scientists. Are we *really* saying that something we built ourselves, from far simpler parts, is impossible to understand?

{% include figure.liquid path="assets/img/2027-04-30-age-of-understanding/comic-10.jpg" class="img-fluid" %}

### Science on Easy Mode {#science-on-easy-mode}

> *“You don’t have to go into a lab to run experiments???” — My mom, and all other biology researchers*

We are so spoiled.

To isolate 0.1g of radium chloride, Marie Curie spent four years in a shed processing tons of pitchblende ore. In her [autobiographical notes](https://www.gutenberg.org/ebooks/69617), she wrote that she would sometimes spend “a whole day mixing a boiling mass with a heavy iron rod nearly as large as myself,” and that she would be “broken with fatigue at the day’s end.” She arguably gave her life for this, eventually dying of an illness attributed to years of radiation exposure. Her lab notebooks are still kept in lead-lined boxes to this day.

We are so, so spoiled.

To isolate the proteins that allow jellyfish to glow, including Green Fluorescent Protein (which is now one of the most important tools in modern biology), Osamu Shimomura spent nineteen summers on a dock in Washington, catching 850,000 jellyfish by hand and cutting off their rims.

We are so, so, *so* spoiled.

To train AlexNet, Alex Krizhevsky spent months writing thousands of lines of C++ and custom CUDA kernels, manually coding every backpropagation gradient by hand, just to fit a single neural network across two gaming GPUs in his bedroom.

We are spoiled because it’s 2026 and instead of looking through a physical library and having to wait for printed journals, we can pull up any paper on arXiv in seconds and get an LLM to explain it to us. Instead of mailing letters and waiting weeks for a reply, we can just hop on a video call.

We are spoiled because we do AI research, and instead of commuting into a lab on Sundays to feed cell cultures (knowing that a single contaminated pipette tip can destroy three months of work), we can work from the comfort of our own homes.

We are spoiled because we do AI research, and instead of waiting months for ethics approval to recruit human subjects, or having to spend years on regulatory and brain surgery just to train a monkey to look at a screen (on the days it feels like it), **we can run any experiment we want, whenever we want.**

We are spoiled because we do AI research, and instead of having the most informative experiments (rightly) forbidden, we have **god-mode causal control**. Nobody can raise a child in isolation to find out which abilities are innate, or remove a healthy part of someone’s brain to see what its function was. With a model, we can control every example it sees, freeze any layer, and delete any component we like, then put it back.

We are spoiled because we do AI research, and instead of struggling to record a small fraction of a brain’s neurons, we get **complete, noiseless observability**: the exact value of every single weight and activation at any time, in a system whose exact mathematical function we already know.

We are spoiled because we do AI research, and instead of studying biological brains, where no two are the same and every experiment permanently changes the subject, we have **literal time travel**: we can create a hundred clones of the exact same model and rerun an experiment under perfectly identical conditions. We can even **watch a mind develop from scratch** by saving a checkpoint at every step of training and finding the exact step where a capability or circuit first appears.

Finally, we are spoiled because **we have AI agents** that can help design and run experiments, write code, and automate a lot of the tedious parts of our work.

I hope this explains why I grow exasperated when AI researchers complain about GPU queues, about coding agents making mistakes, or insist that understanding these models is simply too hard to be worth trying. Not only are the systems studied by other sciences far more complex, the conditions under which other scientists work are far more brutal. But they persisted anyway, and built a deep understanding of the world. It is borderline ungrateful for us to declare that understanding these models is impossible when we have been handed the gift of a near-perfect scientific environment.

{% include figure.liquid path="assets/img/2027-04-30-age-of-understanding/comic-11.jpg" class="img-fluid" %}

### Deus ex Machina {#deus-ex-machina}

> *“Dark and difficult times lie ahead. Soon, we must all face the choice between what is right and what is easy.” — Albus Dumbledore, Harry Potter and the Goblet of Fire (2005)*

There is one final objection worth addressing: *why bother understanding these models ourselves when we can build an AI smart enough to do it for us?*

For much of the alignment community, it seems like [this](https://aligned.substack.com/p/alignment-mvp) [is](https://www.lesswrong.com/posts/mGCcZnr4WjGjqzX5s/the-checklist-what-succeeding-at-ai-safety-will-involve) [the](https://forum.effectivealtruism.org/posts/pS7NDzfgydmyjEF3g/ai-for-ai-safety) default [plan](https://alignmentforum.org/posts/W3KfxjbqBAnifBQoi/we-should-try-to-automate-ai-safety-work-asap). Answering this in full would take an entire essay of its own (and [many](https://www.lesswrong.com/posts/Hy6PX43HGgmfiTaKu/an-ambitious-vision-for-interpretability) [good](https://web.stanford.edu/~cgpotts/blog/interp/) [ones](https://www.transformer-circuits.pub/2023/interpretability-dreams/index.html) [exist](https://www.lesswrong.com/posts/DwqgLXn5qYC7GqExF/godzilla-strategies)), but I will try to address the four main arguments.

**"The problem is beyond human ability."** [Some](https://arxiv.org/abs/1907.03869) [people](https://arxiv.org/abs/2008.04071) say it is impossible in principle. As described above, I don't buy this: these models are far less complex than many systems that science already understands, and we are studying them under the best conditions any science has had.

**"Even if it were within human ability, there is no time."** The argument here is that [capabilities are improving faster than understanding](https://www.darioamodei.com/post/the-urgency-of-interpretability), and [labs are automating](https://openai.com/index/built-to-benefit-everyone-our-plan/) [capabilities research itself](https://www.anthropic.com/institute/measuring-pace-of-ai-development). Some add that, even with more time, understanding is [too](https://www.lesswrong.com/posts/PwnadG4BFjaER3MGf/interpretability-will-not-reliably-find-deceptive-ai) [hard](https://www.lesswrong.com/posts/LNA8mubrByG7SFacm/against-almost-every-theory-of-impact-of-interpretability-1) [to rely on as a solution](https://openai.com/index/introducing-superalignment/).

Part of this is right. We don't know how long this science will take, and we definitely do need control and evaluations in the meantime. But if we stop there, we will never be able to tell which model change will make them stop working. These solutions are temporary, and we are already beginning to see the problems with them. That makes it even more important to use the power of policy and government to slow these technologies down while we do not understand them. Humanity has slowed risky technologies before ([recombinant DNA](https://profiles.nlm.nih.gov/spotlight/cd/feature/dna), [gain-of-function research](https://grants.nih.gov/grants/guide/notice-files/NOT-OD-15-011.html), and [ozone-depleting chemicals](https://ozone.unep.org/node/4056), just to name a few). Where we did not slow down, we paid for it, as described in the case of the steam engine. Racing blindly ahead with a technology whose risks are global is not inevitable. We have a choice.

**"Even if there were time, we don't need to understand it ourselves."** The argument here is that we can just build a very smart AI and get it to understand a model, or make it safe, for us. If that means AI doing the research and handing us explanations we can check, I am all for it (as long as we actually check them). My objection is to the version where the AI hands us a verdict (“this model is safe”) that no human can check. Unless we are sure that the very smart AI is always right (and has our best interests at heart), we cannot trust its conclusions without understanding them ourselves. Some people [argue](https://arxiv.org/abs/2309.01933) that we only need to [specify](https://arxiv.org/abs/2405.06624) what alignment and safety mean, and can then use a proof checker like Lean to verify that an AI meets that specification. But unlike in mathematics, where Lean can verify a proof and we only need to check its premises and conclusion to trust it, alignment and safety are very fuzzy and almost certainly cannot be fully specified.

More fundamentally, if we want humans to remain in control of the future, we have to understand the systems shaping it, otherwise we will just end up being like a dog with the AI as our owner. Some people at frontier labs actively want this future, because they believe it is the only option. But after thinking about it for a bit, as much as the free food would be nice, I realized that I personally would rather not be a dog.

**"Even if staying in control requires understanding, we shouldn't want to stay in control."** The argument here is that AI is the next step in the universe's evolution and will eventually have better judgment than us, moral judgment included, so we shouldn't try to stop it from taking control. This view is held by people like Rich Sutton, who [argues](https://www.ipam.ucla.edu/abstract/?tid=21731) that AI can be seen as "the inevitable next big step in the development of the universe," and Larry Page, who [reportedly](https://www.nytimes.com/2023/12/03/technology/ai-openai-musk-page-altman.html) called Elon Musk a "specieist" for taking the human side.

With this view, I simply disagree. I am a humanist. I don't care what the supposed "intended evolution of the universe" is. I want humans to remain in control. But even if you disagree with me, I assume you still don't want the AIs taking over to be misaligned. So before thinking about any kind of handoff, we need at least one AI that we understand well enough to trust. Right now we are nowhere close to that goal.

{% include figure.liquid path="assets/img/2027-04-30-age-of-understanding/comic-12.jpg" class="img-fluid" %}

## Part III: Towards a Science of Understanding the Un-understandable {#part-iii-towards-a-science-of-understanding-the-un-understandable}

### Every Lens Everywhere All at Once {#every-lens-everywhere-all-at-once}

> *“It is important to draw wisdom from many different places. If you take it from only one place, it becomes rigid and stale. Understanding others, the other elements and the other nations will help you become whole.” — Uncle Iroh, Avatar: The Last Airbender*

At this point, you might be thinking that all I've done so far is say inspirational things (and quote cartoon characters). If this were all as easy as I'm making it sound, someone would have done it already, right?

Well, part of the reason so few people have tried is the excuses discussed in the previous sections. But I suspect there is also a more forgivable reason many researchers shy away from trying to understand these models: perfect observability is paralyzing. Herbert Simon, one of the founders of the field of artificial intelligence, described this problem [in 1971](https://gwern.net/doc/design/1971-simon.pdf): “a wealth of information creates a poverty of attention.” When we can see every weight and every activation, we don't know where to begin, and it feels like the only real answer would be one theory that explains everything at once.

For the same reason, even the people who *are* trying to understand these models have started from completely different places and are mostly disconnected from each other. Some work from the bottom up, trying to build [rigorous mathematical theories](https://doi.org/10.1073/pnas.1907369117) or to reverse-engineer circuits ([mean-field theories of random networks](https://doi.org/10.1103/PhysRevLett.61.259), [learning mechanics](https://arxiv.org/abs/2604.21691), [singular learning theory](https://arxiv.org/abs/2402.02364), [computational mechanics](https://arxiv.org/abs/2405.15943), [mechanistic interpretability](https://transformer-circuits.pub/2021/framework/index.html)), but critics quickly dismiss their work with “this will never scale.” Others work from the top down, studying models through high-level behavior, psychology, or personas ([Bayesian accounts of in-context learning](https://arxiv.org/pdf/2506.17859), [cognitive science](https://arxiv.org/abs/2309.13638), [persona research](https://arxiv.org/abs/2601.10387)), but get written off as “oversimplifying” or guilty of anthropomorphizing. It seems like everyone is trying to find a single Theory of Everything. This is the pre-paradigm stage Kuhn described, where rival schools compete and each researcher “felt forced to build his field anew from its foundations.”

But here’s the thing: we don’t have to choose.

That theory of a toy model will almost definitely never scale to a frontier model on its own. And those higher level views are definitely oversimplifications.

And that's okay.

Our goal is understanding, and as I described earlier, deep understanding means having a mechanistic model. To build a mechanistic model of anything, we *have* to make abstractions, and every abstraction is a simplification. In the process of simplifying, some information will be lost, but hopefully what remains lets us make predictions at a certain scale. The statistician George Box has a [famous line](https://en.wikipedia.org/wiki/All_models_are_wrong) for this: “all models are wrong but some are useful.”

Every mature science works this way, with each level a simplification of the one below it. There is no single “correct” level of abstraction for studying the human brain. Neuroscience studies neurons, cognitive science studies algorithms, and psychology studies behavior. None of them is the one right way to study human intelligence. Each just describes it at a different level.As the neuroscientist David Marr wrote in *Vision* (1982), “trying to understand perception by studying only neurons is like trying to understand bird flight by studying only feathers: it just cannot be done.”

In the same way, nobody tries to predict the side effects of a drug by solving the Schrödinger equation for every electron in a human's body. Quantum physics is the foundation of chemistry, chemistry is the foundation of biology, and biology is the foundation of medicine. Each level makes testable predictions at its own scale and gives us insight into the other levels. Physicist Philip W. Anderson made exactly this point in his 1972 essay *More Is Different*: “at each stage entirely new laws, concepts, and generalizations are necessary.”

We should approach AI in the exact same way. In the spirit of Marr’s levels of analysis, we can study LLMs across a set of complementary lenses, moving from the microscopic level all the way up to the behavioral and philosophical ones:

- **Mathematical functions:** High-dimensional compositions of matrices and nonlinearities that we can study through [approximation theory](https://arxiv.org/abs/1912.10077), [kernel limits](https://arxiv.org/abs/1806.07572), [training dynamics](https://arxiv.org/abs/2103.00065), and [implicit bias](https://arxiv.org/abs/2402.18551).
- **Physical systems:** Huge numbers of interacting parameters described by [scaling laws](https://arxiv.org/abs/2001.08361), [singular learning theory](https://arxiv.org/abs/2308.12108), [statistical mechanics](https://doi.org/10.1146/annurev-conmatphys-031119-050745), and [phase transitions](https://arxiv.org/abs/2402.03902).
- **Probability distributions:** Statistical models that [compress](https://arxiv.org/abs/2309.10668) language, store/update [beliefs about the world](https://arxiv.org/abs/2609.17376), and perform [approximate](https://arxiv.org/abs/2406.00793) [Bayesian inference](https://arxiv.org/abs/2111.02080) in context.
- **Computational systems:** Formal [models of computation](https://arxiv.org/abs/2106.06981) what we can analyze through [formal languages](https://arxiv.org/abs/2311.00208), [complexity theory](https://arxiv.org/abs/2207.00729), and [expressivity bounds](https://arxiv.org/abs/2402.12875).
- **Programs:** Concrete [algorithms](https://arxiv.org/abs/2211.00593) in the weights
- **Brains:** Distributed neural networks on which we can do [lesion studies](https://arxiv.org/abs/2411.02280) and make [comparison](https://doi.org/10.1073/pnas.2105646118)[s](https://doi.org/10.1073/pnas.2105646118) [with real brains](https://doi.org/10.1073/pnas.2105646118).
- **Minds:** [Cognitive systems](https://arxiv.org/abs/2206.14576) that have [theory of mind](https://doi.org/10.1038/s41562-024-01882-z), internal [world models](https://arxiv.org/abs/2210.13382), [uncertainty](https://arxiv.org/abs/2207.05221), [reasoning strategies](https://arxiv.org/abs/2309.13638), and [planning](https://transformer-circuits.pub/2025/attribution-graphs/biology.html).
- **Agents:** Systems that pursue goals, studied through [t](https://arxiv.org/abs/1906.01820)[h](https://arxiv.org/abs/1906.01820)[e goals training gives them](https://arxiv.org/abs/1906.01820), [how long a task they can carry out](https://arxiv.org/abs/2503.14499), and [what they do to protect th](https://arxiv.org/abs/2412.14093)[e](https://arxiv.org/abs/2412.14093) [goals](https://arxiv.org/abs/2412.14093) [that training gives them](https://arxiv.org/abs/2412.14093).
- **Characters:** [Simulated](https://www.lesswrong.com/posts/vJFdjigzmcXMhNTsx/simulators) [personas](https://arxiv.org/abs/2507.21509) viewed as characters in a story, shaped by pretraining data and [post-training objectives](https://alignment.anthropic.com/2026/psm).
- **Philosophical objects:** Concrete ways to test philosophical questions about [introspection](https://arxiv.org/abs/2601.01828), [belief](https://arxiv.org/abs/2405.21030), [consciousness](https://arxiv.org/abs/2308.08708), and [what it means to understand](https://aclanthology.org/2020.acl-main.463).

But it's not enough to simply collect observations across different lenses. Henri Poincaré warned in *Science and Hypothesis* (1902) that “an accumulation of facts is no more a science than a heap of stones is a house.” Right now, AI understanding looks a lot like a heap of stones, with [scaling laws](https://arxiv.org/abs/2001.08361), [toy-model math](https://transformer-circuits.pub/2022/toy_model/index.html), [behavioral evaluations](https://arxiv.org/abs/2212.09251), and countless other observations scattered around. What we are really missing is work that can connet these different theories and observations. For example, maybe a [toy](https://transformer-circuits.pub/2021/framework/index.html) [](https://transformer-circuits.pub/2021/framework/index.html) [theory](https://transformer-circuits.pub/2021/framework/index.html) can only explain [a single attention head](https://arxiv.org/abs/2209.11895), but then maybe another theory can describe [how heads compose into circuits](https://arxiv.org/abs/2211.00593), and another one can make links between those circuits and [reasoning](https://transformer-circuits.pub/2025/attribution-graphs/biology.html) or [persona](https://arxiv.org/abs/2507.21509).

{% include figure.liquid path="assets/img/2027-04-30-age-of-understanding/comic-13.jpg" class="img-fluid" %}

### The Structure of an Artificially Scientific Revolution {#the-structure-of-an-artificially-scientific-revolution}

> *“Change is good.” — Kha’Zix, League of Legends*

Turning AI into a mature science requires three shifts: changing our methods, fixing our institutions, and changing our culture.

#### The Method {#the-method}

First, each of us has to change how we actually do research:

- **Resolve contradictions instead of ignoring them.** In physics or biology, two conflicting results cause a kind of emergency. In AI, if a new paper finds a result that conflicts with the existing literature, it often just claims previous work was wrong, suggests an alternative that scores higher, and moves on, leaving the literature full of unresolved contradictions. For example, after ten years we still do not agree on whether [sharp](https://arxiv.org/abs/1609.04836) [minima](https://arxiv.org/abs/1703.04933) [generalize worse](https://arxiv.org/abs/2310.01770). [Subliminal learning](https://arxiv.org/abs/2507.14805) is a more recent case: it has been [explained](https://www.lesswrong.com/posts/m5XzhbZjEuF9uRgGR/it-s-owl-in-the-numbers-token-entanglement-in-subliminal-1) [in](https://arxiv.org/abs/2509.23886) [at](https://arxiv.org/abs/2602.04863) [least](https://arxiv.org/abs/2604.25779) [ten](https://arxiv.org/abs/2605.23645) [different](https://arxiv.org/abs/2606.00995) [ways](https://arxiv.org/abs/2608.05734), [several](https://arxiv.org/abs/2609.01091) [of](https://arxiv.org/abs/2609.23260) [which](https://arxiv.org/abs/2606.00831) [contradict](https://www.lesswrong.com/posts/uWQMtQyMJ5vEGqr7r/subliminal-learning-happens-at-every-rank-given-the-right) [each other](https://arxiv.org/abs/2610.30884). The papers we need more of are the ones that reconcile conflicting results, as the [double descent paper](https://arxiv.org/abs/1812.11118) did for the bias-variance trade-off. This is the difference between a mature science and an immature one: the first works tirelessly to settle the conflict, and the second adds an eleventh explanation.
- **Be honest about the generality of your claims.** Test your theories across complex and varied settings instead of the cleanest toy case. If an explanation only holds in one narrow regime, say so! An incomplete theory with clear and concrete limitations is something others can actually build on.
- **Study training dynamics, not just finished models.** Most AI research studies only finished models, which throws away what is arguably our biggest advantage: we can watch a model develop from scratch, one training step at a time. Looking at how the field evolved helped us understand how we got here. In the same way, looking at how a model evolved during training can help us understand its final behavior. We need a lot more work tracking how a model evolves from start to finish.
- **Read beyond your own sub-niche.** Too many papers and people restrict their literature reviews to a tiny sub-niche and ignore adjacent disciplines. Now that AI tools make finding literature in other areas nearly effortless, there is no longer an excuse for ignoring links to other subfields. None of us can be an expert in every subfield, but I think we should at least know the biggest breakthroughs outside our own. Best Paper lists are a cheap way to find them: at NeurIPS 2025, the award list included papers showing that [superposition may explain neural scaling laws](https://arxiv.org/abs/2505.10465), and that [RL with verifiable rewards does not expand a model’s reasoning beyond its base model](https://openreview.net/forum?id=4OsgYD7em5). Reading across fields is the only way to build the bridges between them.

#### The Institutions {#the-institutions}

Individual habits will not work if we have a broken incentive structure, though. We also have to rebuild and rethink the institutions that fund, publish, and house the work.

- **Reward and fund understanding for its own sake.** Today’s conferences feel like they demand a new state-of-the-art (SOTA) benchmark score for acceptance. Pushing a benchmark up is also easier than building understanding, so in a fast publishing cycle it produces more papers. Other SOTA papers are also more likely to build on (and cite) them, and citation count and h-index still decide a lot of hiring and funding. If your colleague puts out four SOTA papers a year and you are barely managing one understanding paper, you will be very tempted to follow in their footsteps. For that to change, reviewers and funding bodies need to actively reward explanations, negative results, and replications, even when they do not achieve SOTA performance on some benchmark.
- **Build and fund truly open models for science.** We cannot do real science if we don't have access to model internals. Truly open models, with open weights, open training data, and open intermediate checkpoints, are like particle colliders and giant telescopes: they give us shared instruments that the entire field can run its experiments on. We have to ensure that projects like Ai2’s [OLMo](https://arxiv.org/abs/2402.00838), EleutherAI’s [Pythia](https://arxiv.org/abs/2304.01373), the [Marin](https://marin.community/) project and [Trillium Labs](https://blog.trilliumlabs.org/p/introducing-trillium-labs) are well funded.
- **Publish open problems.** The learning theory conference COLT [has published open p](https://learningtheory.org/colt2026/openproblems.html)[r](https://learningtheory.org/colt2026/openproblems.html)[oble](https://learningtheory.org/colt2026/openproblems.html)[m](https://learningtheory.org/colt2026/openproblems.html)[s](https://learningtheory.org/colt2026/openproblems.html) [for years](https://learningtheory.org/colt2026/openproblems.html). In a mature field, newcomers are handed open puzzles. In ours, they are handed leaderboards. Frontier labs have an important part to play in this. They will probably never share their architectural secrets (although given how incestuous these companies are, I sometimes wonder why), but at almost no competitive cost they can share a living list of the scientific mysteries they want solved. They have done this in the past, with Anthropic’s [recommended research directions](https://alignment.anthropic.com/2025/recommended-directions), OpenAI’s [Requests for Research](https://openai.com/index/requests-for-research-2), and the multi-lab [Open Problems in Mechanistic Interpretability](https://arxiv.org/abs/2501.16496), but lists like these have gotten rarer.
- **Reclaim academia’s true role.** A view I often hear from people at frontier labs is that they don't even read academic research because it is "useless" and "outdated". Despite the [doubts](https://x.com/Michael_J_Black/status/2097585486466327003) many people raise, academia is [not “irrelevant”](https://colinraffel.com/blog/academic-research-does-not-exist-to-serve-industry.html) in AI. It is just trying to do something it was never meant to do: achieve SOTA performance. Universities can’t spend more money than frontier labs on GPUs. But labs rarely have time for the slow work of gaining deep understanding, and that is exactly what academia is built for. So academia should do what it was always supposed to do: science.

#### The Culture {#the-culture}

Finally, we have to give our field the culture of a mature science:

- **Show PhD students that there are alternatives beyond frontier labs and academia.** Many grad students assume that their only options are a frontier lab or academia, causing them to chase SOTA benchmarks to prove their worth. But the choice between frontier labs and academia is outdated: well-funded nonprofits and independent research orgs like [Transluce](https://transluce.org), [Resolution](https://resolution.org/), [Simplex](https://www.simplexaisafety.com), and [EleutherAI](https://www.eleuther.ai/) pay competitively specifically to work on understanding these models. The groups building open models, like Ai2, the [Marin](https://marin.community/) project, and [Trillium Labs](https://blog.trilliumlabs.org/p/introducing-trillium-labs), are another option.

- **Bring in other sciences.** Because LLMs span so many levels of analysis, we need the expertise and knowledge of people from other sciences (psychologists, cognitive scientists, neuroscientists, biologists, etc.), and we need to strip away the myth that they must master coding or transformer math to contribute at their level. Mathematicians, I know many of you are in shambles. Do not despair, we need you too: building clean, comprehensible abstractions is the exact part of theory AI still cannot do. (If you have friends in other fields, please send them this!)

- **Stop all the pointless squabbling.** There is a kind of tribalism in AI research. Each tribe hates and looks down on the others. Everyone fights on Twitter for no reason. But our research has a lot more in common than we think. It is all plagiarizing Schmidhuber! Seriously though, here are some divides that I think we should drop:

  - **Between safety and capabilities.** I find this divide particularly ridiculous. People in capabilities think people in safety are [crazy](https://a16z.com/ai-will-save-the-world/) [doomers](https://time.com/6694432/yann-lecun-meta-ai-interview). People in safety think people in capabilities are [delusional](https://www.windowscentral.com/artificial-intelligence/ai-safety-guru-claims-openai-management-could-spark-global-disaster) [world killers](https://time.com/6266923/ai-eliezer-yudkowsky-open-letter-not-enough/). Very few people on either side are addressing the real problem, which is our lack of understanding. As [others have argued](https://www.off-policy.com/alignment-is-capability), alignment is itself a capability: if a model [reward hacks](https://metr.org/blog/2025-06-05-recent-reward-hacking), it is not doing what we want it to do. And both sides have so much to learn from each other! People in safety often do not keep up with the newest training techniques, [wondering about](https://www.lesswrong.com/posts/f5DKLsTsRRhbipH4r/llm-assistant-personas-seem-increasingly-incoherent-some) the ["split personas"](https://www.lesswrong.com/posts/L23poLi8MRgS6mXYF/rl-creates-split-personas) of current models without realizing that [multi-teacher distillation](https://arxiv.org/abs/2606.30406), which [a growing number](https://rlhfbook.com/teach/course/conversation-01/) of [the top open-weight models](https://arxiv.org/abs/2601.02780) now use, literally distills several different models into one. Meanwhile, people in capabilities have often never heard of useful frames for thinking about LLMs, like [the simulators view](https://www.lesswrong.com/posts/vJFdjigzmcXMhNTsx/simulators), which says that a model plays whatever character its prompt suggests, including that character’s mistakes. This can explain things like why LLMs [mak](https://arxiv.org/abs/2509.09677)[e](https://arxiv.org/abs/2509.09677) [more mistakes](https://arxiv.org/abs/2509.09677) once their own earlier mistakes are in the context.
  - **Between theorists and empiricists.** Theorists think [empiricists are sloppy](https://archives.argmin.net/2017/12/05/kitchen-sinks/). Empiricists think [theorists are useless](https://www.facebook.com/yann.lecun/posts/10154938130592143). But as in other sciences, empiricists find interesting phenomena so that [theorists can explain them](https://arxiv.org/abs/2604.21691).
  - **Between anthropomorphizers and skeptics.** People who anthropomorphize models think that skeptics are in denial about what these systems can do. The skeptics think the anthropomorphizers are deluding themselves by [seeing a mind in a text predictor](https://arxiv.org/abs/2212.03551). But [treating a model like a mind](https://arxiv.org/abs/2206.14576) gives us good intuition for thinking of hypotheses we would not otherwise think of. And having skepticism about that framing is [how we test these hypotheses](https://arxiv.org/abs/2302.08399), so that we do not accept them just because the model sounds human.

  Understanding these systems is hard enough without tribal warfare, and this keeps us from building the bridges we need.

Changing the method, the institutions and the culture all at once sounds like a lot. Maybe that is why so many people, including some of the field’s most respected researchers, have decided that understanding these systems from the inside is impossible, or not worth the effort.

{% include figure.liquid path="assets/img/2027-04-30-age-of-understanding/comic-14.jpg" class="img-fluid" %}

### Okay, Boomer {#okay-boomer}

> *“When a distinguished but elderly scientist states that something is possible, he is almost certainly right. When he states that something is impossible, he is very probably wrong.” — Arthur C. Clarke, Profiles of the Future (1962)*

In 1790, Immanuel Kant declared it "absurd ... to hope that maybe another Newton may some day arise, to make intelligible to us even the genesis of but a blade of grass." In 1859, Charles Darwin published *On the Origin of Species*, explaining natural selection and founding evolutionary biology.

In 1835, Auguste Comte said (referring to the stars) that "we shall never be able by any means to study their chemical composition." In 1859, Gustav Kirchhoff and Robert Bunsen used spectroscopy to read the chemistry of the Sun from its light, founding astrophysics.

In 1888, Simon Newcomb wrote that in astronomy "we do appear to be fast reaching the limits of our knowledge." In 1924, Edwin Hubble proved that Andromeda was an entirely different galaxy beyond the Milky Way, founding modern cosmology.

Today, we hear similar things in AI, with Rich Sutton calling the contents of minds "[irredeemably complex](http://www.incompleteideas.net/IncIdeas/BitterLesson.html)" and Roman Yampolskiy arguing that fully comprehending these systems is [formally impossible](https://arxiv.org/abs/1907.03869). But this shouldn't discourage us. The greatest minds in history have often made the mistake of thinking that the limits of their era are unbreakable laws of nature, only to see those limits broken, with a new science founded in the process.

In 1843, Ada Lovelace wrote that a computing machine "has no pretensions whatever to originate anything. It can do whatever we know how to order it to perform." In 1950, Alan Turing answered her directly, daring to argue that machines could think, leading to the foundation of the field of artificial intelligence.

{% include figure.liquid path="assets/img/2027-04-30-age-of-understanding/comic-15.jpg" class="img-fluid" %}

### Deleted Scenes {#deleted-scenes}

> *“Science cannot move forward without heaps \[of dead monkeys\]!” — Professor Farnsworth, Futurama (“The Prisoner of Benda,” 2010)*

Well… not quite.

When we read history’s classic papers, scientific breakthroughs look completely effortless. It looks like a lone genius simply saw a truth that no one else could see, wrote it down, and moved the world forward. You don't see the countless variants of the transformer that were built and thrown away (the only trace is [a footnote in the paper](https://arxiv.org/pdf/1706.03762)), or its eight authors, one of them a 20-year-old intern, [sleeping in the office to make the deadline](https://time.com/collections/time100-ai/6310653/aidan-gomez/). It's only when you look at the stories behind those papers that you see how difficult and uncertain science actually is.

Alan Turing was no different. Earlier in this post, I traced the birth of artificial intelligence to his 1950 paper, *Computing Machinery and Intelligence*. Although that paper is often considered to be the field’s founding document, I believe the real origin of AI happened a decade earlier, and it wasn't without struggle.

Just twelve years before that paper, Turing himself was a skeptic. In his 1938 PhD thesis, *Systems of Logic Based on Ordinals*, he divided mathematical reasoning into mechanical ingenuity and human intuition, concluding that no formal, rule-bound system could ever eliminate that intuitive leap:

*“In consequence of the impossibility of finding a formal logic which wholly eliminates the necessity of using intuition, we naturally turn to ‘non-constructive’ systems of logic with which not all the steps in a proof are mechanical, some being intuitive.” — Alan Turing, Systems of Logic Based on Ordinals (1938)*

So what changed his mind? In 1939, Britain’s codebreakers at Bletchley Park had to face a problem almost everyone considered impossible: cracking German Naval Enigma, the complex cipher used by the German navy. Frank Birch, head of the German Naval Section, later recalled being told at the beginning that “all German codes were unbreakable” and that “it wasn’t worthwhile putting pundits onto them.”

Only two people thought otherwise: Birch himself, and a young mathematician named Alan Turing. As Turing’s colleague Hugh Alexander recalled in his 1945 official history of Naval Enigma:

*“Birch thought it could be broken because it had to be broken and Turing thought it could be broken because it would be so interesting to break it.”*

What followed was nearly two years with no guarantee of success, broken prototypes, and the constant pressure of U-boats sinking ships in the Atlantic, but, by mid-1941, they were finally reading Naval Enigma. Harry Hinsley, a Bletchley Park veteran who went on to lead the official history of British intelligence in the war, later [estimated](https://www.cdpa.co.uk/UoP/HoC/Lectures/HoC_08e.PDF) that Bletchley Park’s codebreaking brought the defeat of Nazi Germany at least two years closer. It was also one of the earliest real-world applications of what we would now call artificial intelligence. Watching the machines they built cross into intuitive territory seems to have finally broken Turing’s skepticism and planted the seed that machines *could* think. Almost a decade before the 1950 paper, this was the real birth of artificial intelligence in Turing’s mind.

None of that made it into the final paper. On the page, Turing looks like a man who one day simply saw that machines could think. Behind the page are a thesis that leaned the other way and two years of struggle at Bletchley Park which changed his mind. I expect a real science of these models to go the same way. Once someone has done it, it will look obvious. Until then, it will look the way Naval Enigma looked in 1939: a problem that most people thought was impossible.

{% include figure.liquid path="assets/img/2027-04-30-age-of-understanding/comic-16.jpg" class="img-fluid" %}

### Necessity is the Grandmother of Understanding {#necessity-is-the-grandmother-of-understanding}

> *“We can only see a short distance ahead, but we can see plenty there that needs to be done.” — Alan Turing, Computing Machinery and Intelligence (1950)*

There is one more lesson in Turing’s journey. In the trenches of Bletchley Park, Turing had to be an engineer before he could become an AI scientist. He wasn't trying to build a thinking machine. He was trying to build a practical tool to win a war. Only after building it did he pivot towards the scientific quest to understand intelligence.

In a way, the entire field has just replayed Turing’s journey at massive scale. We began with the question “Can machines think?” and we have effectively answered it through sheer engineering, needing far less understanding to do so than anyone expected. That engineering triumph has left us with an Enigma of our own: a black box we built ourselves, now being deployed across every corner of society.

Shallow understanding has carried us this far, but history is clear that it does not scale safely to the real world. What we need now is not just another age of research aimed at pushing benchmarks higher, but a completely different one: an age of understanding.

Understanding these models is genuinely hard, hard enough that many smart people have declared it impossible or intractable, and others plan to hand the problem off to AI. This should not discourage us. History is full of incredibly smart people who were just as certain that other problems were impossible, only to be promptly proved wrong. We must not be lazy. We must not be spoiled. Real science has always been hard and uncertain. If we want humans to remain in control, doing this work ourselves is our only realistic option.

Turning artificial intelligence into a mature science will take coordinated work across every level, connections between levels, and deep changes to our incentives, our craft, and our institutions, but compared to the messy systems other sciences have spent centuries unraveling, these models are far simpler, and we have the best experimental conditions in human history on our side. 

This field was born when two people refused to walk away from an impossible problem, one because it had to be solved, the other because it was too interesting not to. Today, we have another supposedly impossible problem sitting right in front of us. Like the scientists before us, it is time for us to challenge what we were taught, and solve it, by finally building a mature science of neural networks and large language models.

Because it has to be solved.

And because it is far too interesting not to.

{% include figure.liquid path="assets/img/2027-04-30-age-of-understanding/comic-17.jpg" class="img-fluid" %}

{% include figure.liquid path="assets/img/2027-04-30-age-of-understanding/comic-18.jpg" class="img-fluid" %}

{% include figure.liquid path="assets/img/2027-04-30-age-of-understanding/comic-19.jpg" class="img-fluid" %}

## Epilogue: The Hitchhiker's Guide to the Black Box {#epilogue-the-hitchhiker-s-guide-to-the-black-box}

> *“Even the very wise cannot see all ends.” — Gandalf, The Fellowship of the Ring (1954)*

*“Neural networks are black boxes.” — Me, quoting my teachers, at the start of this post*

Well…

While looking into the topics of this post, I’ve read more papers than I ever have, many of them well outside my own corner of the field. I found so many amazing papers that I'd never heard of, and together they give us a lot more understanding than I thought we had.

But those papers are scattered. The Nobel-winning biologist Sydney Brenner [once said](https://www.nobelprize.org/uploads/2018/06/brenner-lecture.pdf) of his field that “we are drowning in a sea of data and starving for knowledge,” and our literature feels the same to me: the results exist, but as I mentioned above, what we lack are the connections between them. One reason is that most people (myself included) simply haven’t heard about a lot of these papers. Usually, that is because it didn’t get SOTA on a benchmark, didn’t come from a lab with good marketing, didn’t go viral on Twitter, or came from a different subfield.

Kuhn wrote that a mature science's research traditions spring from “accepted examples of actual scientific practice.” These are some of my candidates. They are grouped by the ten lenses from “Every Lens Everywhere All at Once” above, which run from the microscopic level up to the behavioral and philosophical ones. Some of them cross between lenses, so I have put each one under the lens it fits best. If you only read one, I would pick one from the lens furthest from your own work. Obviously, the list is far from complete, and I've prioritized breadth over depth to hopefully inspire more connections between approaches. I leave it to you to dig deeper into a particular author's work if you are interested. This is just to give some idea of what's out there:

**Mathematical functions**

- [There Will Be a Scientific Theory of Deep Learning](https://arxiv.org/abs/2604.21691). Simon et al., 2026.
- [Learning without training: The implicit dynamics of in-context learning](https://arxiv.org/abs/2507.16003). Dherin et al., 2025.
- [The Linear Representation Hypothesis and the Geometry of Large Language Models](https://arxiv.org/abs/2311.03658). Park et al., 2024.

**Physical systems**

- [Explaining Neural Scaling Laws](https://arxiv.org/abs/2102.06701). Bahri et al., 2024.
- [Loss Landscape Degeneracy and Stagewise Development in Transformers](https://arxiv.org/abs/2402.02364). Hoogland et al., 2025.

**Probability distributions**

- [Language Modeling Is Compression](https://arxiv.org/abs/2309.10668). Delétang et al., 2024.
- [An Explanation of In-context Learning as Implicit Bayesian Inference](https://arxiv.org/abs/2111.02080). Xie et al., 2022.
- [Transformers Represent Belief State Geometry in their Residual Stream](https://arxiv.org/abs/2405.15943). Shai et al., 2024.

**Computational systems**

- [Transformers Learn Shortcuts to Automata](https://arxiv.org/abs/2210.10749). Liu et al., 2023.
- [What Algorithms can Transformers Learn? A Study in Length Generalization](https://arxiv.org/abs/2310.16028). Zhou et al., 2024.

**Programs**

- [A Mathematical Framework for Transformer Circuits](https://transformer-circuits.pub/2021/framework/index.html). Elhage et al., 2021.
- [Progress measures for grokking via mechanistic interpretability](https://arxiv.org/abs/2301.05217). Nanda et al., 2023.

**Brains**

- [Finding Neurons in a Haystack: Case Studies with Sparse Probing](https://arxiv.org/abs/2305.01610). Gurnee et al., 2023.
- [The LLM Language Network: A Neuroscientific Approach for Identifying Causally Task-Relevant Units](https://arxiv.org/abs/2411.02280). AlKhamissi et al., 2025.
- [The Remarkable Robustness of LLMs: Stages of Inference?](https://arxiv.org/abs/2406.19384). Lad et al., 2025.

**Minds**

- [Embers of autoregression show how large language models are shaped by the problem they are trained to solve](https://doi.org/10.1073/pnas.2322420121). McCoy et al., 2024.
- [The Platonic Representation Hypothesis](https://arxiv.org/abs/2405.07987). Huh et al., 2024.
- [ICLR: In-Context Learning of Representations](https://arxiv.org/abs/2501.00070). Park et al., 2025.

**Agents**

- [Goal Misgeneralization in Deep Reinforcement Learning](https://arxiv.org/abs/2105.14111). Langosco et al., 2022.
- [Frontier Models are Capable of In-context Scheming](https://arxiv.org/abs/2412.04984). Meinke et al., 2024.

**Characters**

- [A psychometric framework for evaluating and shaping personality traits in large language models](https://doi.org/10.1038/s42256-025-01115-6). Serapio-García et al., 2025.
- [Emergent Misalignment: Narrow finetuning can produce broadly misaligned LLMs](https://arxiv.org/abs/2502.17424). Betley et al., 2025.
- [The Assistant Axis: Situating and Stabilizing the Default Persona of Language Models](https://arxiv.org/abs/2601.10387). Lu et al., 2026.

**Philosophical objects**

- [Discovering Latent Knowledge in Language Models Without Supervision](https://arxiv.org/abs/2212.03827). Burns et al., 2023.
- [Looking Inward: Language Models Can Learn About Themselves by Introspection](https://arxiv.org/abs/2410.13787). Binder et al., 2025.

{% include figure.liquid path="assets/img/2027-04-30-age-of-understanding/comic-20.jpg" class="img-fluid" %}
