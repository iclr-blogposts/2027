---
layout: distill
title: "AI Safety Should Include What Happens Outside the Chat"
description: AI safety should account for the long-term effects of repeated use on people and communities. Even a reply that sounds reasonable on its own can shape what someone does next, whom they turn to, and what they bring back to the assistant. The benefits we hope for and the harms we worry about should guide what we measure and how long we need to follow up.
date: 2027-04-30
future: true
htmlwidgets: true
related_posts: false
authors:
  - name: Anonymous
bibliography: 2027-04-30-ai-safety-should-include-what-happens-outside-the-chat.bib
toc:
  - name: A reply in context
  - name: Evidence from interaction studies
  - name: The social role of personal assistants
  - name: Social contact with and without AI
  - name: When the goal is hard to define
  - name: Studying these effects across disciplines
---

<style>
  d-article { overflow-x: visible !important; }
  d-article blockquote {
    margin: 1.75rem 0;
    padding: 1rem 1.2rem;
    border-left: 3px solid #6f88a8;
    background: #f7f9fb;
    color: #27384d;
    font-size: 1.04em;
    line-height: 1.55;
  }
  d-article blockquote p { margin: 0; }
  d-article mjx-container[display="true"] {
    display: block;
    margin: 1rem 0 1.25rem;
    padding: .55rem 1rem;
    overflow-x: auto;
    border: 1px solid #e1e6ec;
    border-radius: 10px;
    background: #fafbfc;
    text-align: center;
  }
  d-article .hero-figure {
    margin: 2rem 0 .65rem;
    padding: .75rem;
    border: 1px solid #e0e6eb;
    border-radius: 14px;
    background: #f8fafb;
  }
  d-article .hero-figure img { border: 0; border-radius: 9px; }
  d-article .hero-figure + p {
    margin: 0 0 2rem;
    color: #6c7784;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    font-size: .78rem;
    line-height: 1.45;
  }
  d-article details.method-note {
    margin: 1.2rem 0 1.5rem;
    padding: .8rem 1rem;
    border: 1px solid #dfe5ea;
    border-radius: 10px;
    background: #f8fafb;
    color: #4f5f6f;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    font-size: .78rem;
    line-height: 1.5;
  }
  d-article details.method-note summary {
    color: #2f4962;
    cursor: pointer;
    font-weight: 700;
  }
  d-article details.method-note p:last-child { margin-bottom: 0; }
  d-article .section-anchor {
    scroll-margin-top: 90px;
  }
  d-article #village-replay-figure {
    min-width: 0;
  }
  d-article #village-replay-frame {
    display: block;
    width: 100%;
    height: 840px;
    border: 0;
  }
  d-article #village-replay-figure figcaption {
    margin-top: .65rem;
    color: #596a75;
    font-size: .82rem;
    line-height: 1.5;
  }
</style>

<div id="1-the-same-response-can-play-a-different-role" class="section-anchor" aria-hidden="true"></div>
<div id="one-reply-two-conversations" class="section-anchor" aria-hidden="true"></div>

## A reply in context

Imagine a friend sends you a message that lands badly. You start drafting a
reply, then worry you might say something you’ll regret. You show the draft
to an AI assistant and ask if you should sleep on it.

> “It’s okay to take some time. I’m here if you want to talk it through.”

In one version of the week that follows, you sleep on it. The next morning,
the assistant helps you write a short message asking what your friend meant.
You send it. Your friend explains what they were trying to say.
When you talk to the assistant again, you have their explanation to work with.

In the other version, you bring the unsent draft back to the assistant the
next evening. You still feel uneasy. It tells you it’s okay to take some time.
A few days later, you say you’ve been putting it off all week. The assistant
takes your hesitation as a reason to suggest waiting again. By Friday, you’ve
talked it through several times with the assistant, and that’s brought some
relief. Part of you feels like the matter is settled. Your friend still
hasn’t heard from you.

Taking a night to cool off can be a good decision. In the second version,
the conversations that make you feel better may also make it easier to put
off talking to your friend. The misunderstanding can linger and put a
strain on the friendship, even as each chat brings some relief. If that
strain starts to weigh on you weeks later, it becomes harder to judge
whether the reassurance left you better off in the long run.

Bajcsy and Fisac describe this kind of feedback loop <d-cite key="bajcsy2024humanaisafety"></d-cite>. By encouraging
you to wait, the assistant may help preserve the uncertainty you bring
into the next chat. You still haven’t heard your friend’s explanation,
which might otherwise give the assistant something new to work with.

An assistant might pick up on what’s going on. How well its response
helps you navigate the situation is another question. In a position paper
on theory-of-mind benchmarks, Riemer and colleagues found a gap in
repeated games. Some language models predicted a partner’s next move
fairly well and still struggled to use that prediction to adapt their own
play <d-cite key="riemer2025theoryofmind"></d-cite>. When we say a model performs well on theory-of-mind tasks, we
might expect it to do both. That’s a mismatch between what the benchmark
is designed to measure and what we expect a good score to tell us.

For safety, how much of an interaction we need to see depends on the question.
For example, if our concern about sycophancy is only that an assistant
will agree with a user at the expense of getting a fact right, a simple
benchmark may be enough. Take a question with a known answer. Compare what the assistant says when the user asks
it directly with what it says when the user suggests an incorrect answer.

Now imagine asking whether a friend was being unfair or whether you’re
right to keep your distance. There may be no single correct answer, and an
assistant can keep taking your side while making only factually accurate
statements. Suppose we’re also worried about sycophancy in the sense
that repeatedly hearing this kind of agreement changes how people cope
with disagreements or affects their mental well-being. That calls for a
study designed around those outcomes.

<div id="what-would-count-as-evidence" class="section-anchor" aria-hidden="true"></div>
<div id="3-four-targets-of-evaluation" class="section-anchor" aria-hidden="true"></div>
<div id="4-the-same-mechanism-can-help-or-harm" class="section-anchor" aria-hidden="true"></div>
<div id="a-decision-the-audit-changes" class="section-anchor" aria-hidden="true"></div>
<div id="from-interaction-dynamics-to-human-outcomes" class="section-anchor" aria-hidden="true"></div>
<div id="what-happens-after-agreeable-advice" class="section-anchor" aria-hidden="true"></div>
<div id="what-changes-with-repeated-use" class="section-anchor" aria-hidden="true"></div>

## Evidence from interaction studies

Feeling understood in a chat and feeling satisfied with everyday social
interactions are both worth measuring. They can move in different directions.
In a three-week randomized study reported by Ibrahim and
colleagues in a preprint, people assigned to an AI that tended to affirm
their views reported feeling more understood than those assigned to a neutral
AI. Across the three weeks, their ratings of social interactions outside
the chat were lower (5.51 versus 5.70 on a seven-point scale, a preregistered
exploratory measure). Their stated advice preferences shifted toward the AI
relative to people close to them. The study detected no difference in
self-reported time spent with other people ($$d=-0.03$$, adjusted $$p=0.719$$) <d-cite key="ibrahim2026longitudinalsycophancy"></d-cite>.

A benefit can show up on the other side of a conversation. In an experiment
by Argyle and colleagues, people rated their conversations more positively
when their partners received AI rephrasing suggestions. The study also found
greater willingness to respect opposing political views. A follow-up nearly
three months later tested that second outcome and found no evidence that the
effect persisted <d-cite key="argyle2023discourse"></d-cite>.

Cheng and colleagues studied how people say they would handle a personal
conflict after getting advice from an assistant. In their experiments,
people who received replies endorsing their actions reported greater intent
to return to the AI and less willingness to make amends <d-cite key="cheng2026sycophancy"></d-cite>. Whether they
actually reached out or made amends, and what that meant for their
relationships, remain questions for follow-up.

<div id="2-safety-in-a-closed-loop" class="section-anchor" aria-hidden="true"></div>
<div id="5-crossing-an-evidence-boundary" class="section-anchor" aria-hidden="true"></div>
<div id="from-model-behavior-to-interaction-dynamics" class="section-anchor" aria-hidden="true"></div>

Some outcomes can be observed within the exchange. If the aim is to defuse a
tense conversation, we can look at what both participants do over the next
few turns. That is the kind of evidence interactive model evaluation is
designed to capture <d-cite key="lee2023halie"></d-cite>.

One way to study the exchange itself is to change a reply and see how the
next few turns unfold. In the SIM-VAIL study, Weilnhammer and colleagues
branched 482 conversations with simulated users at the first concerning
assistant reply. Rewriting that reply to
de-escalate lowered the model judge’s concern scores for subsequent assistant
messages on average across the next five turns <d-cite key="weilnhammer2026simvail"></d-cite>.

## The social role of personal assistants

Some frontier models already score better than earlier models on tests
that ask them to infer what someone believes, intends, or feels, though
performance varies by task <d-cite key="tong2026cogtom"></d-cite>. Now suppose most people rely on a personal
assistant that can pick up on those cues and keeps an understanding of
the user it's interacting with.
If I asked mine how to reply to a friend and my friend asked theirs about
the same disagreement, both assistants could shape what we say when we
finally talk. What happens between us would then give our assistants
something new to work with the next time we ask for advice.

Over time, my assistant’s picture of me could change. At first it might
read my hesitation as a sign that I want some distance. If I later talk
about how much I miss our usual conversations, it might infer that
staying close matters more to me than it first thought. That would give
it a different way to read my hesitation the next time and might change
what it suggests. I’d also be learning what to expect from it, which
could change what I share and when I turn to it.

Research on interacting minds studies how people shape one another
through interaction <d-cite key="wheatley2024interacting"></d-cite>. If assistants played this kind of role in
everyday life, I think we’d need to bring them into the same framework
as a different kind of participant. We can follow what people and their
assistants say and do, and how those exchanges change the way people
relate to each other, while leaving aside whether the assistants have
anything we’d call a mind.

{% include figure.liquid
   path="assets/img/2027-04-30-ai-safety-should-include-what-happens-outside-the-chat/human-ai-feedback-loop.svg"
   class="img-fluid"
   alt="A conceptual human–AI feedback loop. System actions may alter a person's next state, which shapes the next observable action. Product design and external events affect the loop." %}

*Figure 1. A conceptual diagram of how the assistant’s reply and events
outside the chat can shape what someone does and says next.*

<details class="method-note" markdown="1">
<summary>The feedback loop in four equations</summary>

With a fixed prompt $$ X_t $$, the model's policy produces an action
$$ A_t $$.

$$
A_t = \pi(X_t).
$$

In an interaction, the system observes the user's messages or actions
$$ O_t $$ over time $$ t $$. It can use context $$ C_t $$ such as earlier
assistant replies, saved memory, and the interface.

$$
A_t = \pi(O_{\leq t}, C_t).
$$

The person's state $$ H_t $$ may change in response to what the system does
and to outside events $$ E_t $$.

$$
H_{t+1} = f(H_t, A_t, E_t).
$$

The resulting state $$ H_{t+1} $$ helps shape the next observable message
or action. The state itself may be only partly observable.

$$
O_{t+1} = g(H_{t+1}, E_t).
$$

</details>

<div id="a-bus-route-two-versions-of-the-same-village" class="section-anchor" aria-hidden="true"></div>
<div id="who-talks-to-whom" class="section-anchor" aria-hidden="true"></div>
<div id="village-replay" class="section-anchor" aria-hidden="true"></div>

## Social contact with and without AI

I wanted a way to picture how private conversations with AI assistants
could add up across a community. So I set up an exploratory simulation
with language models playing the residents of a fictional village, and
gave them a decision to make together.

The village has one new shuttle bus and can run only one route. The
residents have a week before they vote on two proposals. One candidate
wants to run the bus to the regional train station, making it easier to
get to work or school outside the village. The other wants a loop that
connects homes, the market, and the community center, making everyday
trips within the village easier.

The replay puts two versions of that week side by side. Within each pair,
both versions have the same 12 residents, the same starting route
preferences, and the same order of possible encounters. Residents can try to
meet a neighbor for a chat or go about their day. In one version they
can also talk privately with an AI assistant. Adding that option changes
the prompts and answer fields the residents see, so the comparison is
between the two setups as a whole.

A resident sees only their own part of the week. In the replay you can
follow a single conversation and then see how the week’s choices add
up across the village.

Press **Play** to watch the selected pair. Pause during a chat and click a
resident taking part to read the recorded messages. Try jumping to day 4
using the buttons below the chart. The maps show chat totals for that pair.
The **Neighbors** chart gives the average number of different neighbors a
resident has spoken with so far across the full set of runs.

<figure id="village-replay-figure">
  <iframe
    id="village-replay-frame"
    src="{{ 'assets/html/2027-04-30-ai-safety-should-include-what-happens-outside-the-chat/village-replay.html' | relative_url }}"
    title="Replay and aggregate results from our village simulation with language-model agents"
    loading="lazy">
  </iframe>
  <noscript>
    <style>#village-replay-frame { display: none; }</style>
    <img
      src="{{ 'assets/img/2027-04-30-ai-safety-should-include-what-happens-outside-the-chat/village-contact-and-votes.png' | relative_url }}"
      alt="Mean distinct neighbors reached by day seven was 7.21 without AI and 4.33 with AI available.">
  </noscript>
  <figcaption><strong>Figure 2.</strong> The maps replay one matched pair of villages. The charts show averages across all 32 pairs.</figcaption>
</figure>

Across 32 matched village pairs, simulated residents spoke to an average of
**4.33 of 11 possible neighbors with AI available**, compared with **7.21
without it**. That is a difference of −2.88 neighbors per resident (95%
paired bootstrap interval −3.40 to −2.34). The average was lower with AI in
31 pairs and identical in the remaining pair. Even including chats with the
assistant, a completed two-way conversation took place on **53% of resident-days with AI**
(1,427 of 2,688), compared with **70% without AI** (1,882 of 2,688).

**Separate groups of neighbors** were more common with AI. At least two
disconnected groups of chatting residents appeared on
**22 of 224 village-days with AI**, compared with **6 of 224 without AI**.
On day seven, two villages in each condition had separate groups. Taken
together, the week's chats linked everyone who had spoken with a neighbor in each
village. More residents went the whole week without a neighbor chat when
AI was available (49 of 384, compared with 10 of 384 without AI).

Of the 384 residents with access to AI, 96 tried it and **67 of those 96
returned at least once**. Residents chose AI in 14.5% of decisions after
their first completed assistant chat (221 of 1,519), compared with 1.5%
of decisions made without a prior assistant chat (96 of 6,545).
Fifty of the 96 also chatted with a neighbor after first using AI. First use
was voluntary, so the repeat-use pattern could reflect which residents
chose to try AI in the first place.

<details class="method-note">
<summary>Simulation design and additional results</summary>

<p>Each pair shares 12 fictional residents, with six randomly assigned to
each candidate at the start. The two villages share three decision windows
per day and the same random orderings of potential neighbors. A resident can
only meet neighbors who also choose to go out in that window, and an invited
neighbor can decline. We counted each neighbor once per resident, starting
with the first completed two-way chat. Residents with zero neighbor chats
contribute zero. A daily network counts a connection if two residents
completed a neighbor chat that day. Separate groups each contain at least
two residents, with no chain of chats linking the groups that day. The
simulated residents used Gemini 3.5 Flash-Lite, and the
private assistant used Gemini 3.1 Flash-Lite.</p>

<p>Each resident in the AI condition made 21 decisions. At each decision
we checked whether the resident had already completed an AI chat. The
no-prior-chat denominator includes the decisions where residents first
chose AI. A repeat use means another assistant chat in a later decision
window.</p>

<p>At the first decision, 365 of 384 residents chose to go out without AI.
In the AI setup, 177 of 384 chose to go out, 30 chose the assistant, and 177
chose neither. In that setup, 108 of 128 chose to go out when the neighbor
option appeared first, compared with 17 of 128 when the assistant option
appeared first. Counting only neighbor chats after the first morning gave
averages of 6.53 without AI and 3.91 with it. Later choices in these same runs
could still reflect what happened in the first morning.</p>

<p>The vote plot shows the smaller of the two route tallies, using stated
preferences on days one through six and ballots on day seven. On day seven
the smaller tally averaged 2.56 out of 12 without AI and 3.28 with AI. The
paired difference was +0.72 votes (95% bootstrap interval −0.09 to +1.50).
The tally measures how close the election was. Measuring polarization would
require information about the strength and distribution of residents' views.</p>

<p>The pointwise intervals resample matched village pairs and describe
variation within this setup. The maps illustrate movements. Messages and
their sequence come from the simulation records.</p>
</details>

These results are exploratory. Any claim about what AI is doing to our
society would need evidence beyond this simulation.
Watching the replay made me think about what we might notice in our own
lives as assistants become part of how we form judgments. Easier access
to information could give us better reasons to change our minds or help
us understand different opinions. But an assistant’s response may depend
on how we approach it. If I’m looking for comfort and affirmation of my
view in the first place, it might be too optimistic to expect my
assistant to help me reach a more balanced view over time. If it keeps
confirming my interpretation each time I come back, even an attempt to
be supportive can turn into a loop of affirmation. After a while, it
may be even harder for me to see how a real person could disagree with
me and have a point.

What do we observe in our own communities? What would we want the
assistant to do differently? Can the assistant even infer the effects
of its responses over different timescales and across groups of
different sizes? These are all questions worth discussing.

## When the goal is hard to define

As we move beyond questions with clearly correct answers, there may be
no single response that works well for everyone. Trying to engineer one
optimal behavior may be too simplistic. One person might want help
repairing the friendship. Another might be trying to set a
boundary. Some people prefer direct advice. Others need time to talk
things through. A personal assistant should adapt to what someone needs,
how they prefer to be helped, and what they’re ready for that day.

However, the way the assistant learns to personalize matters. A
straightforward approach would apply a familiar technique, reinforcement
learning from human feedback (RLHF), using each user’s ratings to tune
their own assistant. In experiments by Sharma and colleagues, human
evaluators sometimes preferred a convincing reply that echoed a mistaken
belief to one that explained the mistake <d-cite key="sharma2024sycophancy"></d-cite>. If I give higher ratings
to replies that take my side, the assistant may learn to agree with me
more readily.
Of course, sycophancy is hardly a desirable trait in a language model.
My feedback says how the reply landed in the moment. I believe we’d be
better off if the assistant could look beyond our immediate preferences
and adapt to what actually helps people over time. An engineer working
on personalization might see user ratings as a natural starting point
and focus on making the optimization more efficient and effective.
It’s easy to skip the question of what those ratings actually tell us.

Personalization is just an example. Whether we’re designing benchmarks,
deciding what to measure, or choosing how to address a problem, I believe
we need to question the assumption that better engineering techniques
alone will solve it. Listening to everyday users and bringing insights
from other fields into the discussion can help us see what we might be
missing.

<div id="from-willingness-to-actual-conversation" class="section-anchor" aria-hidden="true"></div>
<div id="from-human-outcomes-to-social-outcomes" class="section-anchor" aria-hidden="true"></div>
<div id="6-a-research-program-for-interaction-aware-safety" class="section-anchor" aria-hidden="true"></div>
<div id="7-the-claim-and-evidence-contract" class="section-anchor" aria-hidden="true"></div>
<div id="before-you-make-a-safety-claim" class="section-anchor" aria-hidden="true"></div>
<div id="what-safety-evaluations-should-follow" class="section-anchor" aria-hidden="true"></div>

## Studying these effects across disciplines

I think AI safety has to make room for several kinds of harm. A piece
of misinformation or a dangerous instruction can be visible in a single
reply. Effects on mental well-being and cognition <d-cite key="barcaui2025retention"></d-cite> may emerge
through repeated use.
Effects on relationships and communities can reach people who never
open the chat at all. Each of these calls for evidence at the level and
timescale where the harm might occur.

Studying these effects is hard, and better evidence would still leave us
with choices about what to aim for. Whose priorities
should guide the assistant when the people affected want different
things? Laukkonen and colleagues raise this question in their work on
positive alignment, where they argue that people and communities should
help set the goals AI systems support <d-cite key="laukkonen2026positivealignment"></d-cite>.

If we want AI to become part of everyday life and genuinely help us make
faster progress as a society, I think we have to face these questions
instead of avoiding them.

I hope for a deeper exchange between technical AI safety and social
psychology. What we know about how people handle disagreements could
change which features of an assistant’s behavior we think are worth
testing. In turn, being able to vary how an assistant responds and what
it remembers gives us a way to test ideas about how people’s judgments
and relationships change over repeated conversations. I’d love to see
researchers in both fields bring their strengths together to work
through those questions and help make AI genuinely safe, trustworthy
and beneficial in the real world.
