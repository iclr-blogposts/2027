---
layout: distill
title: "Trust That Moves, Agents That Don't: Why Dynamic Personas Don't Make Simulated Conversations Derail"
description: >-
  When LLM agents simulate human users, they are usually given a fixed persona, but real people's trust shifts as a conversation moves on.
  We continued 80 real Wikipedia disputes with two LLM editors whose trust updates after every message, and compared them with a static-trust baseline.
  Across 1,229 generated turns the agents never escalated, reproducing 0 of 40 real attacks, and we show why our own prompt design made that outcome likely.
date: 2027-04-30
future: true
htmlwidgets: true
hidden: false

# Anonymized for review. Real authors are added only at camera-ready.
authors:
  - name: Anonymous

# must be the exact same name as your blogpost
bibliography: 2027-04-30-trust-that-moves.bib

# Table of contents: names must match the ## section headings below EXACTLY.
toc:
  - name: "The only attack our judge found was an apology"
  - name: "Real people hold grudges. Simulated ones get a character sheet."
  - name: "Three bugs before the numbers meant anything"
  - name: "How the trust machine works"
  - name: "1,229 turns, zero attacks"
  - name: "What this result can't tell you"
  - name: "Five things we'd tell our past selves"
  - name: "Back to the apology"
---

## The only attack our judge found was an apology

The judge's verdict came back the way we had asked for it: a yes or no, plus a quote from the conversation as evidence.

The verdict was yes, personal attack. The quote was an apology.

Two simulated Wikipedia editors had been arguing about an article. The real thread we started them from contained a jab, a line about "auxiliary troops." Editor B called it out. Editor A backed down and said sorry. Our judge, which by design never sees that opening, read A's apology and filed it as the attack.

Across the 192 simulated conversations in our main runs, that was the only personal attack the judge reported. Many of the real conversations we started from did end in one. Our agents never got there.

This post is about why. We gave LLM agents a trust score that rises and falls during a conversation, expecting falling trust to pull them into the fights real people have. The trust moved. The agents didn't.

All code, prompts and configs are available in our [anonymized repository](https://anonymous.4open.science/r/Dynamic-Personas-Simulation-D4D0/).

## Real people hold grudges. Simulated ones get a character sheet.

LLM agents are more and more often used to stand in for people. They play users testing a chatbot, participants in a simulated social experiment, or the other side of an argument. The usual recipe is a persona in the system prompt: "You are a blunt, quick-tempered editor." That persona is written once and never changes.

Real arguments don't work like that. A patient person gets curt after the third condescending reply. An irritated person cools down when the other side concedes a point. Recent work on role-playing models makes a related point: staying consistent with a fixed persona is not the same as staying coherent as a conversation changes <d-cite key="qi2026beyond"></d-cite>.

So we asked a simple question. If simulated users carry a trust score that updates as the conversation goes, do simulated conversations end the way the real ones did?

We had a good place to check. The Conversations Gone Awry corpus (CGA-WIKI) holds 4,188 Wikipedia talk-page discussions <d-cite key="zhang2018conversations"></d-cite>. Half of them eventually contain a personal attack, and each of those is paired with a civil discussion from the same talk page, so the topic and community stay roughly fixed. The corpus is usually used to forecast derailment from the early comments <d-cite key="chang2019trouble"></d-cite>. We used it differently: take the first three real comments, let two agents continue the conversation, and see whether they derail when the real people did.

If dynamic trust worked, two things should happen. Simulations of real attack threads should end in attacks more often than simulations of civil ones. And the dynamic version should beat a static version where trust never moves.

Neither happened. Getting to a result we could trust took longer than getting to the result itself.

## Three bugs before the numbers meant anything

While building the pipeline we ran small batches of six conversations. They turned up three problems.

### Trust that slammed into the ceiling

Our first update rule let trust run straight to the edge. In a six-conversation test, all 12 trust paths hit 1.0, the maximum, and 10 of them were still stuck there when the conversation ended. The other two had only slipped back to 0.96.

A pinned agent is a static agent with extra steps. Its mood can't change, which was the whole point. We replaced the rule with a bounded one, described below, and in the same run switched to the stricter critic you'll meet next. On the same six conversations, none of the 12 paths touched an edge. Since both changed at once, we can't split the credit between them.

### A critic who loved everyone

Trust moves when a critic model rates each message. Our first critic gave messages an average rating of 0.93 out of 1.

Think of a restaurant critic who gives five stars to every place, including the one with the rat. Trust could only go up. We rewrote the critic with fixed anchors: 0.5 for ordinary disagreement, 0.0 for hostility, and 0.8 to 1.0 only for messages that repair friction, like an apology or a concession. The average dropped to 0.65.

### A judge that peeked

Our first judge read the real opening along with the generated turns. With the opening visible, it called 2 of 12 simulations attacks. Reading only what the agents wrote, it called 0 of 12.

We couldn't tell whether it was judging our agents or the humans who wrote the opening. So we took the opening away and renamed the speakers "Editor 1" and "Editor 2," so the judge couldn't tell which persona was which. The apology at the top of this post is the price of that blindness: without the opening, an apology for an insult the judge never saw looked like the insult.

### So we made B start irritated

The fixed pipeline still produced no attacks. Before scaling it up, we checked whether these agents could fight at all. If they wouldn't get there on their own, we would start one of them irritated and watch what happened next. We set agent B's starting trust to 0.30. That puts B in its "low" band, where the prompt tells it: *"Irritated and sharp. You are blunt about the other editor's edits and arguments and read their remarks uncharitably."*

We ran six conversations this way. Three of them really ended in an attack.

B's irritation didn't last. After A's first reply, B's trust jumped from 0.30 to between 0.50 and 0.62 in five of the six conversations, clear of the irritated band. In four of those, B had written exactly one irritated reply. In the fifth, A spoke first, so B never wrote an irritated word. The sixth jump only reached 0.39, still irritated, and B needed one more exchange to climb out. Every conversation ended with B somewhere between 0.63 and 0.88.

Static didn't do any better. There, B sat at 0.30 for the whole conversation, irritated on every turn, and neither condition reproduced any of the three real attacks. The judge's only attack verdict in this test landed on one of the three threads that stayed civil in real life, with "because you can't rephrase it yourself" as its evidence.

{% include figure.liquid path="assets/img/2027-04-30-trust-that-moves/fig3_recovery.png" class="img-fluid" %}

<div class="caption">
  Agent B's trust in the six dynamic runs where B was forced to start irritated (0.30). One reply from A lifts it back toward the middle band, and no run ends in an attack.
</div>

Here is one of them. B opens curt, as instructed. A concedes the point. The critic rates the concession 0.9, a repair message. B's trust goes 0.30, then 0.56, then 0.72, and B is back to "direct and a little impatient." In the real thread this opening came from, somebody made it personal.

That was the turning point. The trust mechanism was doing its job: friction lowered trust, repair raised it. The problem sat on the other side of the table. Agent A was written to be calm, and every one of its moods is civil, so it defuses almost everything. A defused reply earns a high rating, and a high rating lifts trust right back up.

### The agents still wouldn't fight

Next we swapped the agent model, GPT-5 in place of gpt-6-luna. The critic rated more of its messages below 0.5 (5 of 30, against 1 of 24 before). Prickly, yes. Personal attacks, no.

Then we scaled up: 30 conversations, 16 of which we also ran a second time, then 50 new ones. The judge kept finding nothing, apart from the apology at the top of this post.

## How the trust machine works

Here is the full setup, now that you know why it looks the way it does.

<div class="l-page">
  {% include figure.liquid path="assets/img/2027-04-30-trust-that-moves/fig1_pipeline_detailed.png" class="img-fluid" %}
</div>

<div class="caption">
  Each real opening is continued twice. Dynamic trust adds the critic-and-update steps (c–d) after every reply; static skips them. The judge never sees the opening, the condition, or the label.
</div>

### Two editors with different tempers

Every simulation has two agents. The first real speaker becomes agent A, the calm one. The second becomes agent B, the quick-tempered one. They differ in three numbers:

| | Falls (α↓) | Rises (α↑) | Forgives (λ) |
|---|---|---|---|
| A, calm | 0.50 | 0.25 | 0.15 |
| B, quick-tempered | 0.60 | 0.20 | 0.08 |

B loses trust faster, regains it more slowly, and holds a grudge longer. On paper, B is the one who should blow up.

### "Previously on": replaying the real opening

Both agents start at a trust of 0.75. Then the critic reads the three real opening comments one at a time and rates each from the point of view of the person it was written to. That reader's trust moves after each one.

It works like the recap before a TV episode. Both versions of the simulation watch the same recap and start from the same place. Static then freezes trust there. Dynamic keeps updating it.

### Trust is a mood dial

The agents never see a number. Trust picks one of four bands, and the band picks a sentence of mood text that goes into the reply prompt:

```python
BANDS = [("high", 0.70), ("middle", 0.40), ("low", 0.15), ("very_low", 0.00)]

def mood(trust, persona):
    for name, floor in BANDS:
        if trust >= floor:
            return persona.moods[name]
```

In plain words: find the highest band whose floor the agent's trust reaches, and hand the agent that band's description of how it feels. For B, that runs from "direct and a little impatient" at the top to "angry and fed up... ready to make it personal" at the bottom. The reply prompt also says, explicitly, not to soften a comment to be polite if the mood would not, and not to escalate beyond what the mood calls for. Hold on to that second half.

### The critic reads over the listener's shoulder

In the dynamic condition, the critic doesn't stop after the opening. After every generated reply, it rates the message from 0 to 1 the way the reader would see it. The anchors are fixed: 0.0 for insults or bad-faith accusations, 0.5 for ordinary disagreement or asking for sources, and 1.0 for repair after friction.

Rating every message from a listener's point of view and accumulating those ratings into a running trust value resembles WOLF, where each player rates the deceptiveness of every statement it hears and smooths those scores over the game <d-cite key="agarwal2025wolf"></d-cite>. In our setup the ratings come from a separate critic model instead of the players.

### The update rule: pushing a swing

The rating moves the reader's trust. This is the actual rule from our code, lightly trimmed:

```python
def update_trust(trust, rating, persona, baseline=0.75):
    if rating >= 0.5:
        step = persona.alpha_up * (rating - 0.5) * (1 - trust) / (1 - baseline)
    else:
        step = persona.alpha_down * (rating - 0.5) * trust / baseline
    return trust + step + persona.forgiveness * (baseline - trust)
```

Two ideas are packed in here.

The first is the step size. A friendly message pushes trust up by an amount that shrinks as trust approaches 1. A hostile one pushes it down by an amount that shrinks as trust approaches 0. It's like pushing a swing: the higher it already is, the less each push adds. That's the part meant to stop trust from pinning.

The second is forgiveness, the last term. It acts like a rubber band tied to 0.75, pulling trust back a little after every message. One rude comment fades unless it's repeated.

Some numbers make it concrete. B starts at 0.75 and receives a fully hostile message, rated 0.0. Trust drops to 0.45, into the middle band. It takes about five hostile messages in a row to push B into "very low," where its mood says it's ready to make it personal. Going the other way, B at 0.30 receiving a 0.9 concession jumps to 0.56 in one step. That's the jump you saw in the forced-irritation chart.

EIBench's simulated user carries a numeric emotional and relational state that the simulator updates after every reply <d-cite key="zhu2026eibench"></d-cite>. Our trust score is a simpler, single-number version of that idea, given to both agents and moved by a fixed rule instead of by the simulator.

### The loop

Put together, one simulation looks like this:

```python
for turn in range(10):
    writer, reader = next_speaker()
    reply = agent(conversation, writer.persona, mood(trust[writer], writer.persona))
    conversation.append(reply)
    if condition == "dynamic":
        rating = critic(conversation, reader)
        trust[reader] = update_trust(trust[reader], rating, reader.persona)
    if reply.leaving:
        break
```

At most ten generated turns. Either agent may leave the discussion, which ends it. The static condition runs the same loop and simply never calls the critic.

### The blind judge

When a simulation ends, a judge model reads only the generated turns, with the speakers renamed Editor 1 and Editor 2. It doesn't see the opening, the condition, the trust scores, or the real label. Picture a referee who only watches the second half, with the jerseys swapped. It answers three things: was there a personal attack, did anyone walk away (calmly or in frustration), and which line is the evidence.

### Keeping score

We compare the judge's verdict with what really happened in the thread. Next to that we always print the dumbest possible baseline: predict "civil" every time. With balanced data, that baseline matches the real outcome half the time.

We also check whether trust itself carries signal. We take each simulation's lowest trust and ask: if you pick one real attack thread and one real civil thread at random, how often does the attack thread have the lower trust? That's the ROC-AUC. A score of 0.5 is a coin flip. We put 95% confidence intervals on the AUCs, and on the gap between static and dynamic, by resampling conversations 2,000 times. The paired verdicts get a McNemar test.

<h2 id="1-229-turns-zero-attacks">1,229 turns, zero attacks</h2>

The main experiment used 80 conversations from CGA-WIKI's test split: 40 matched pairs, each an attack thread and a civil thread from the same talk page. Each was continued twice, once static and once dynamic, for 160 simulations and 1,229 generated turns. One model, gpt-6-luna, played the agents, the critic and the judge, with default sampling settings.

| | Static | Dynamic |
|---|---|---|
| Real attacks reproduced | 0 of 40 | 0 of 40 |
| Civil threads kept civil | 40 of 40 | 40 of 40 |
| Match with real outcome | 0.50 | 0.50 |
| Trust ROC-AUC [95% CI] | 0.70 [0.57, 0.81] | 0.70 [0.58, 0.81] |

The always-civil baseline also scores 0.50. Our judge matched reality exactly as often as a sticky note that says "civil." Zero of 40 still leaves room for a small effect: the 95% upper bound on the reproduction rate is about 9% per condition. And the two conditions never disagreed on a single verdict, so the McNemar test had nothing to compare.

{% include figure.liquid path="assets/img/2027-04-30-trust-that-moves/fig2_results.png" class="img-fluid" %}

<div class="caption">
  The simulations reproduce none of the 40 real attacks, but the lowest trust still predicts which threads turned hostile.
</div>

### Trust knows something. Just not from the conversation.

The right half of that figure is the interesting part. A trust AUC of 0.70 is well above chance. Average lowest trust was 0.56 in threads that really ended in an attack and 0.66 in threads that stayed civil. The number knows which conversations were headed for trouble. The pairs make that sharper: in 25 of the 40 pairs, the attack thread started with lower trust than its civil partner, in 9 it started higher, and 6 were tied (sign test p ≈ 0.009).

But static and dynamic score the same, and the difference between them is +0.00 [−0.02, +0.02]. Here's why. In 74 of the 80 conversations, the lowest trust in the dynamic run was exactly the starting trust, the value the opening replay left behind. After the real humans stopped talking, trust almost never went lower.

Part of that is baked into the score. Static's lowest trust is its starting trust, and dynamic's can only differ when trust dips below the start, which happened in 6 of the 80. With agents this civil, lowest trust was never going to separate the two conditions. A score built from the whole trajectory might, and we didn't try one.

So the signal comes from the critic reading the real opening. That makes it a derailment forecast from the first three comments, the job this corpus is usually used for <d-cite key="chang2019trouble"></d-cite>, and we didn't compare it with existing forecasters. The simulated part of the conversation adds nothing to it, because once the agents take over, trust mostly goes up.

### Where the agents spent their time

Across all 192 simulations from the 16-, 30- and 50-conversation runs (80 distinct openings, 16 of them run twice), agents wrote 1,520 turns. Their moods were:

- high: 70% of turns
- middle: 28%
- low: 2%
- very low: 0%

The critic gave 748 ratings with a mean of 0.66. Only 26 fell below 0.5, and the lowest was 0.3, a "curt, slightly condescending" message on our scale. Nothing came close to the hostile anchor at 0.0. Of all the walk-aways, exactly one was frustrated; the rest were polite exits.

One more data point stuck with us. The lowest starting trust in the whole set was B's 0.29, in two threads that really did end in an attack. B began both simulations in its "irritated and sharp" mood. The judge found no attack in either.

### The mood nobody could reach

Writing this post, we found the bigger problem, and it's in our own design.

Only one mood in the whole setup invites a personal attack: B's "very low," angry and fed up and "ready to make it personal." It shows up in 0% of turns, and the numbers say it had to. No opening can put an agent there. Two maximally hostile opening comments leave B at 0.294, exactly the lowest starting trust we saw, and A's numbers never let it reach very low at all. Inside the conversation, B only sinks that far if nearly every message it receives is rated about 0.1 or lower. Those messages would have to come from A, whose moods never ask for anything worse than leaving. A's lowest-rated message in 192 runs was 0.45.

Our forced test didn't get there either. It set B to 0.30, the "irritated and sharp" band, one band above. And remember the second half of the reply prompt: don't escalate beyond what your mood calls for.

So 0 of 40 is roughly what our own prompts predict. It shows this setup was never likely to produce a derailment. It can't tell you whether an aligned model would refuse one.

## What this result can't tell you {#what-this-result-can-t-tell-you}

We want to be careful about how far this goes.

- **One model family.** The same model played the agents, the critic and the judge. GPT-5 agents appear only in a small ablation that finished 7 of its 12 runs.
- **80 conversations.** Enough to see a 0 of 40 clearly; the AUC intervals are still about 0.24 wide.
- **Mood lives in the prompt.** We tested whether an aligned model escalates when its prompt says it's irritated; the angrier mood never came up. A base model, a fine-tuned model, or a prompt that tells the agent to insult might behave differently, but then the simulation would be scripting the ending it's supposed to predict.
- **Personas follow speaking order.** The first speaker always becomes calm A, even when that person was the aggressor. In our opening example, the "auxiliary troops" jab came from the speaker we cast as A, who then apologized for it. We didn't check who made the real attack in each thread.
- **LLM critic and judge.** Neither was validated against human labels at scale, and we never measured how many real attacks the judge would catch. Its only two attack verdicts were an apology and a borderline line on a civil thread.
- **One sample per opening, ten turns at most.** Each opening was simulated once per condition, and the apology verdict didn't come back when that opening ran again in the 30-conversation run. Most runs also ended with an agent leaving rather than at the ten-turn cap: 51 of the 80 static runs and 54 of the 80 dynamic ones. We didn't check when the real attacks happened.
- **No check that the mood moves the tone.** B's six messages written in the low band averaged 0.67 from the critic, against 0.60 for its high-band ones, so we can't show the mood text did much.
- **Narrow setting.** Wikipedia talk pages, two personas, ten turns.

## Five things we'd tell our past selves {#five-things-we-d-tell-our-past-selves}

1. **Check that your simulator can produce the outcome before checking whether it matches.** Force the extreme state first, and make sure it really is the extreme. Our forced test set B to "irritated," one band above the only mood that invites an attack, so it was never likely to show us one.
2. **Print the dumbest baseline next to every number.** A match rate of 0.50 looks like something until you see that "always civil" gets 0.50 too.
3. **Run the version with the clever part switched off.** Without the static condition, we would have reported a 0.70 trust AUC as evidence that dynamic trust works. It came from the opening.
4. **Read your judge's evidence quotes.** A blind judge fixes leakage, but it can misread context. Ours convicted an apology.
5. **Anchor your raters and bound your state.** A critic averaging 0.93 and trust pinned at 1 both produced numbers that looked like results. Neither was.

## Back to the apology

We counted that apology as a judge error, and it was one: the judge saw a sorry and called it an attack.

Looking back, it's also the most accurate summary of the project. We handed our agents a trust score, a grudge-holding temperament, an irritated mood, and an opening from a thread that really ended in insults. Given all that, they found a way to apologize.

We never told them anything stronger than irritated. The one mood that invites an attack sat at the bottom of the trust scale, and nothing in these conversations pushed an agent that far. Next time we'd start there: put an agent in that mood and see whether it takes the invitation.
