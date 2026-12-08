---
layout: distill
title: "The Intervention Gap: Why ML Systems Need Causal Thinking, Not Just Bigger Models"
description: Recommenders, rankers, retrieval systems and ad servers all change the behaviour they are trying to predict, yet we train and evaluate them as if they did not, and that mismatch is where the offline-online gap comes from. Through three recent production papers, two from Spotify and one from Pinterest, this post shows where causal fixes pay off in live experiments and where the textbook causal recipe stops working.
date: 2027-04-30
future: true
htmlwidgets: true
authors:
  - name: Anonymous
bibliography: 2027-04-30-causal-inference-in-ml-systems.bib
toc:
  - name: The A/B test that came back flat
  - name: Your model is not a weather forecast
  - name: "Lesson A: The treatment is a playlist, not a coin flip"
  - name: "Lesson B: Would they have played it anyway?"
  - name: "Lesson C: Causal or not, it has to ship"
  - name: Where this still falls apart
  - name: What to do on Monday
  - name: The short version
---

## The A/B test that came back flat

You've trained a new ranker. Offline, it wins on everything. AUC is up, NDCG is up, and the gain survives the second holdout window that the most skeptical person on the team asked for. The launch review takes fifteen minutes. Two weeks later the A/B test comes back flat. Maybe slightly red. Someone says "let's give it another week," and everyone agrees, because nobody has a better idea.

If this has never happened to you, you haven't shipped many recommenders. Spotify's research team wrote it down in one line in a recent post: "a model that wins offline often does not win online"<d-cite key="spotify2026"></d-cite>. People nod at that sentence. Then they go back to tuning offline metrics.

There are two usual responses. The first is to give up on offline evaluation as anything more than a sanity check and let the A/B test decide. Fine, but slow and costly. The second is to assume the model isn't good enough yet. Add features. Add data. Add layers. Sooner or later the offline gains will show up online.

I don't buy the second one. Recommenders, rankers, retrieval systems and ad servers all change the behaviour they're trying to predict. We train them and evaluate them as if they didn't. That mismatch is where the offline-online gap comes from, and you can't fix a causal identification problem with more parameters. A bigger model trained on biased logs learns the bias in more detail.

Three recent papers, two from Spotify and one from Pinterest, make this case better than any argument I could write. Each team took a production problem, framed it causally, and shipped something that won in a live test. Each one also hit a point where the textbook causal recipe stopped working. Those failure points are the part I find most useful, so I'll spend time on them.

## Your model is not a weather forecast

A forecast doesn't change the weather. Your recommender does change what users do. Put a song at the top of someone's playlist and they're more likely to play it. That's the whole point of the product. So the score your model produces isn't a prediction of behaviour that was going to happen anyway. It's a decision, and the decision has an effect. In causal terms, ranking is an intervention, and the thing you care about is the effect of the intervention, not the probability of a click.

This sounds abstract until you think about where your training data came from. Every row in your logs was produced by an earlier version of your own system. Felekis et al.<d-cite key="felekis2026"></d-cite> name three ways that corrupts the data, and the list is worth running through every time you look at a new training set:

- **The deployed policy.** A user can only stream a track they were shown. Your positive labels cluster around whatever the old model liked.
- **Past user behaviour.** What the user did yesterday shaped what they saw today, which shapes what they do tomorrow.
- **Platform filtering.** Eligibility rules, inventory limits, upstream retrieval and a pile of business logic all decide which items ever reach the ranker.

Put those together and the train/serve distribution shift is built into the system itself. In training, the model sees a thin slice of (user, item) pairs that the old policy picked. In serving, it scores a far wider set of candidates, most of which nobody has ever been shown. A new model can look great on the logged slice by learning what the old policy liked, which isn't the same as what users like. Your offline metrics are computed on that same slice, so they reward it. No wonder they don't predict online results. And a more expressive model is better at picking up the old policy's habits, so the gap can get wider as the model gets bigger.

None of this is new, by the way. Schnabel et al.<d-cite key="schnabel2016"></d-cite> titled their ICML 2016 paper "Recommendations as Treatments," and the debiasing literature is large enough to need a survey<d-cite key="luo2023"></d-cite> (Luo et al.). What's new is that several teams have now shown, at production scale, that causal fixes move online metrics when the offline numbers said they wouldn't.

We do have one causal tool everyone already uses: the A/B test. It's the right tool for measuring a change. It's also slow. You often need weeks to get enough power on the metrics leadership cares about. It burns traffic, and some of your users get the worse variant. And it answers exactly one question per test. It says nothing about the hundred policies you didn't try.

Here's the odd part. Most production systems already collect randomised data outside their A/B tests. There are long-running holdbacks that measure whether a surface is worth having at all. There are small exploration slices and randomised logging added for debugging. In most places that data produces one number on a dashboard and then sits there. It almost never goes back into training or offline evaluation, even though it's exactly the counterfactual data causal methods need. Two of the three papers below are, at heart, about using it.

## Lesson A: The treatment is a playlist, not a coin flip

Causal inference courses teach you with simple treatments. Drug or placebo. Email or no email. Ten percent off or full price. Propensity scores, average treatment effects, all the identification proofs assume the treatment is a switch.

In a recommender, the treatment is the item. A song. A product page. A video. A whole generated playlist. These are high-dimensional objects, and you usually represent them with an embedding learned from co-occurrence.

The Spotify blog has an example that made this click for me. You want to know how product reviews affect sales. The tone of a review drives sales. The writing style doesn't. But suppose people who write in a particular style also tend to like the brand. Now a model reading raw review text can use style as a shortcut, and its estimate of how reviews drive sales is off.

Item embeddings have the same problem. Some directions in the vector say whether a user will enjoy the item. Others record who got shown the item in the past, which is a fingerprint of the old recommender. Both are mixed into the same vector. The model has no way to pull them apart.

The textbook answer to confounding is "condition on the confounders." Rankers already do that without anyone thinking about it, because user features sit right next to item features. A companion paper by Corcoll et al.<d-cite key="corcoll2026"></d-cite> in *npj Artificial Intelligence* shows why that isn't enough when the treatment is high-dimensional. The non-causal parts of the item act as a stand-in for the user. On training data everything looks properly adjusted. Deploy a new policy, change which items get shown, and the link between those non-causal features and the user breaks. So do your predictions. "But we already include user features" is a common reply in design reviews. This paper explains why it doesn't settle anything.

Felekis, O'Riordan, Corcoll and Gilligan-Lee<d-cite key="felekis2026"></d-cite> turn this into something you could add to a production model. They learn an item representation that tells you as much as possible about the outcome given the user, and as little as possible about the user. Formally it's a mutual-information objective with one weight balancing the two terms, and they prove the optimum throws out the confounder-driven, non-causal information. Mutual information is a pain to estimate, so they optimise a variational bound built from contrastive estimators. In practice, per the blog, the penalty is an adversarial critic that tries to guess the user from the item representation, plus a gradient reversal layer that trains the encoder to make the guess hard. The critic only exists at training time. Serving cost: zero.

The headline test ran on a production ranker behind Spotify's personalised playlists, with millions of users. Same capacity as the production model. Offline, the two tied. Online, the causal version increased track streams by 0.75%, cut skips by 0.61% and increased minutes played by 0.50%, and the confidence intervals exclude zero on all three. For scale, the authors say that's about the same gain the current production ranker, a ground-up rebuild, got over the model before it.

The controlled experiments tell the same story with cleaner numbers. They took KuaiRand, planted a shortcut feature that was correlated with the user during training and random at test time, and watched what happened. A standard DeepFM baseline fell from 0.725 to 0.691 AUC. The same architecture with the causal objective went from 0.722 to 0.721.

Stop on that offline tie for a second. If the team had used offline metrics to decide what to ship, this model looks like a dud. It might never get an A/B slot. Its advantage only shows up under the shift that deployment causes, and logged offline evaluation can't see that shift, by construction. Also, nobody made the ranker bigger. One extra loss term on a model they already had.

## Lesson B: Would they have played it anyway?

The second paper asks a question most recommenders never ask. The usual objective is "maximise the chance the user engages with what we show." It doesn't care whether the user would have engaged without us.

Vlontzos, Gustafsson, O'Riordan and Gilligan-Lee<d-cite key="vlontzos2026"></d-cite> start from a simple point: impressions are scarce. Show something to a person who'd have found it on their own and you've gained nothing, and you've used a slot that could have changed what someone else did. Causal people call these users always-takers. The paper's example is the fan who checks an artist's new releases every week. Recommend that artist's new album to them and the logs record a win, because they stream it. They were going to stream it regardless. A model trained on stream probability loves these users. They're the easiest people in the world to predict.

To answer "would they have done it anyway?" you need data on what people do without the recommendation. Spotify already had that data: a holdback where a small random fraction of eligible (user, content) pairs don't get the recommendation. The authors take the existing production model, a multi-task network with a shared trunk, and bolt on a second head trained on the holdback data to predict organic streams. That makes it a Deep Twin Network. Treated examples only train the treated head. Holdback examples only train the holdback head. Both send gradients through the shared trunk. Because the holdback is randomised, you don't need a propensity model. No new logging, no new infrastructure.

You'd expect the next step to be: subtract one head from the other, call it the treatment effect, done. This is where it gets interesting, and it's the paper's main contribution. You can't subtract them, because the two outcomes aren't measured the same way. For treated users, a stream counts only if it happens within a short window after the impression. For holdback users, a stream counts if it happens within two days, because organic discovery is slow and a short window would miss most of it. The two heads predict different things. Their difference doesn't mean anything clean. And there's more: the authors find about a 30% gap between backend servings, which produce the holdback labels, and client-side impressions, which produce the treated labels. The two groups aren't even drawn from the same population.

Their fix is refreshingly low-tech. Each head still means something on its own, so use them as two separate gates. Show the recommendation only if the treated head says a stream is likely and the holdback head says an organic stream is unlikely. Gate one keeps recommendations that work. Gate two drops the always-takers. Tune both thresholds offline on randomised data to hit an impression target without hurting consumption.

The A/B test ran for two weeks on Spotify's Home surface with millions of users. Against targeting on the treated head alone, the two-gate policy cut recommendation impressions by 7%, and consumption of recommended content and the satisfaction guardrails didn't move by a statistically significant amount. I appreciated that the authors don't oversell it. A 7% cut means roughly 93% of what the production model was showing was already incremental. That fits a surface where the recommendation is one of the few ways a casual listener ever hears about new content. You can only remove as much waste as there was. As a bonus, joint training made the treated head better calibrated, which matters when your whole policy is a pair of thresholds.

Two things here travel well beyond music. First, holdback data is sitting unused in many production systems. The experiment already ran, often for months. The only question is whether anyone feeds it back into the model. Second, the attribution-window mismatch will bite anyone whose treated and control outcomes come through different logging paths or different time windows. That's most real systems I can think of. Standard CATE methods were built and benchmarked on datasets where outcomes are measured identically. They won't warn you. They'll just give you a wrong number with a confidence interval attached.

## Lesson C: Causal or not, it has to ship

The third paper moves up the stack, to a decision most people don't think of as causal at all. Big recommenders are cascades. Candidate generators feed a light ranker, which feeds a heavy ranker. At the top, something has to decide which candidate generators to call for each request. That's a treatment decision. Calling a generator changes what the user eventually sees, and it costs compute every single time.

Hou et al.<d-cite key="hou2026"></d-cite> look at one of these decisions at Pinterest: whether to trigger the shopping candidate generators during early retrieval. If you've been saving pins of the same lamp for a week, shopping results help. If you're browsing for kitchen ideas with no plan to buy anything, they're noise. The authors treat triggering as a treatment and learn a policy that depends on the user and the context. The model is a deep multi-task network that predicts outcomes and uplift for several events at once, trained with a doubly robust pseudo-outcome plus calibrated outcome losses to keep training stable. Randomised logging gives them counterfactual coverage, so they see triggered and untriggered requests across the whole population. The model runs in parallel with the remote retrieval calls, so it adds no end-to-end latency.

If I had to pick one thing from this paper for other teams to copy, it's the offline replay. They built a linear-time replay to choose thresholds and forecast what the policy would do, and they report that its forecasts match online results very closely. That's the piece everything else rests on. Once you trust your replay, you can pick an operating point offline and expect it to hold up after launch. Without it, you're back to "let's give it another week."

The results: shopping triggers down by up to 85%, shopping sessions held neutral, total sessions up 0.26%, Pin saves up 1.10%, and a noticeable drop in infrastructure cost. Read that again. They stopped calling most of a group of retrieval sources and engagement went up. You only find that by asking a causal question. A predictive model would happily tell you that people who see shopping content engage with shopping content.

Doubly robust uplift estimation has been around for a while, so the estimator isn't what makes this paper. The recipe is. Randomised logging so the counterfactual is identifiable. An uplift model trained on that data. An offline replay checked against real online outcomes. Drop the last part and your causal model is one more offline number that may or may not survive contact with production, which is exactly where we started.

## Where this still falls apart

I don't want to make this sound solved. It isn't.

**Identification.** Most causal estimators applied to logs assume unconfoundedness: once you condition on what you observed, whether an item was shown is independent of how the user would have responded. Production logs never quite meet that bar. Policies depend on features nobody logged, on upstream systems with their own state, on business rules that change every quarter. Notice that two of the three papers above lean on randomisation, a holdback in one, randomised logging in the other, so they don't have to rely on the assumption. The first paper gets around it another way, by aiming for better generalisation under shift rather than full identification. When teams do make causal claims from purely observational data, almost nobody runs a sensitivity analysis to ask how much hidden confounding it would take to flip the answer. Even fewer report one.

**Evaluation.** You never observe the counterfactual, so there's no ground truth to score a causal model against. Off-policy estimators like inverse propensity scoring and doubly robust methods help, but they need logged propensities and enough overlap between the logging policy and the one you're evaluating, and they inherit whatever confounding is in the logs. Which means we often grade causal fixes with the same biased tools the fixes are supposed to replace. The Felekis et al. result is the cautionary tale: by offline metrics, the better model was indistinguishable from the baseline. The Pinterest replay shows a way out, but building one and validating it against online results is months of unglamorous engineering, and most teams haven't done it.

**People.** This might be the hardest one. In many companies, the people who know causal inference sit on an experimentation or data science team. They own the A/B platform, the holdbacks, the statistics. The people who build models sit somewhere else, optimise offline metrics, and ship through A/B tests. The two groups meet at the launch review, after the model is already built. They're rarely in the room when someone writes the training objective, decides what to log, or designs the offline eval. Two of these three papers came out of a dedicated causal inference group working directly on production models. I doubt that's a coincidence.

Which leaves me with a question I can't answer yet. Right now, causal reasoning in ML systems is mostly a patch applied after the fact. Debias the logs. Reweight the training set. Adjust the metric. The work above points toward building it in from day one: log propensities and keep randomised slices by default, put incrementality into the objective, and treat offline evaluation as something you have to validate against real interventions, not something you get to assume. Will that become normal? It depends less on new estimators and more on whether teams start treating causal data collection as a cost of running a recommender, the same way they treat monitoring.

## What to do on Monday

You don't need a research lab for any of this. Start with four habits.

**Log propensities and keep a holdback, even when it feels like wasted traffic.** Record the probability each item had of being shown. Keep a small randomised slice where the policy is perturbed or turned off. Every method in this post needs that data, and you can't collect it retroactively.

**Measure incrementality, not just engagement.** For each surface, ask how much of its engagement would have happened without it. If you have a holdback, you can estimate that this week.

**Test your offline replay before you trust it.** Take five past A/B tests. Run them through the replay. Does it get the direction right? Roughly the size? If not, fix the replay before you use it to pick models.

**Attach a sensitivity check to every causal claim from observational data.** One sentence on how much unobserved confounding would change your conclusion tells a reviewer more than another decimal place on the estimate.

## The short version

Recommenders spend all their effort predicting what users will do, then use those predictions to change what users do. That's the gap. A bigger model trained on its predecessor's logs just learns its predecessor's habits more faithfully. The Spotify and Pinterest teams got their wins by treating each ranking and retrieval decision as the intervention it is: an item representation that held up when the distribution moved, a recommendation slot no longer wasted on someone who'd have found the album anyway, and a retrieval call skipped when it wouldn't help. None of them needed a bigger model. They asked a causal question, went and got the data to answer it, and built an evaluation loop they could believe. I'd bet the next real gains in these systems come from teams doing the same.
