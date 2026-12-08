---
layout: distill
title: "When will my job start?"
description: >-
  A shop can finish on time and still keep the mill operator waiting. We measured how often jobs missed their announced start times when a repair took twice as long as forecast, and when the forecast ran 50% too long.
date: 2027-04-30
future: true
htmlwidgets: true
authors:
  - name: Anonymous
bibliography: 2027-04-30-when-will-my-job-start.bib
toc:
  - name: "Two jobs and a broken machine"
  - name: "Two forecasts, one repair"
  - name: "What does the scheduler get rewarded for?"
  - name: "Replaying the same outage"
  - name: "Similar finishes, different start times"
  - name: "One queue, two announcements"
  - name: "Why a fixed queue absorbs some forecast error"
  - name: "Does a trained scheduler keep its appointments?"
  - name: "Does the result hold on longer production routes?"
  - name: "Six operations, one extra dependency"
  - name: "What changed when stage four had to wait?"
---

*How repair forecasts change the jobs waiting for a machine*

A shop can finish on time and still keep the mill operator waiting. We measured how often jobs missed their announced start times when a repair took twice as long as forecast, and when the forecast ran 50% too long. On fifteen job-shop benchmarks with variable processing times, the long forecast produced fewer large revisions. On two manufacturing datasets where jobs could start as soon as they were ready, that advantage was uncertain. We also tested what happens when one stage must wait for another, using identical processing times and errors in both versions of the shop. For ReSched, the extra dependency raised the share of large revisions under both forecasts. Whether it widened the gap between forecasts depended on whether the shop waited for its appointments.

## Two jobs and a broken machine

The mill operator was told job A would arrive two hours after a breakdown. It arrives after three. The last job still finishes on time, so the shift-end report shows nothing of that lost hour. Would a different repair forecast have given the operator a more reliable start time?

In a job shop, every job follows a fixed route and each machine handles one operation at a time. Applegate and Cook <d-cite key="source5"></d-cite> asked how soon such a shop could finish all its work. They built feasible schedules and computed lower bounds on the best possible finish; the gap between a schedule and its bound shows how much earlier the shift might end. It says little about when to send an operator to the mill.

Take two jobs. Once the broken machine returns, job A needs one hour on it, two hours on the mill, and three hours on a finishing machine. Job B is ready now and needs six hours on the mill. Work runs to completion once it starts. The dispatcher can put B on the mill immediately or hold the first slot for A, and it picks the order with the earlier predicted finish for the last job. That finish time is the makespan.

Suppose the forecast says the repair takes one hour. A can start preparation at hour 1 and reach the mill at hour 2. B takes over the mill at hour 4 and finishes at hour 10. Putting B first would keep A off the mill until hour 6 and delay A's finish to hour 11, so A gets the first slot.

Now suppose the forecast says three hours. A would reach the mill at hour 4, and holding the mill open that long pushes B's finish to hour 12. If B starts right away, A can take over at hour 6 and finish at hour 11. This time B gets the slot.

## Two forecasts, one repair

The repair actually takes two hours. Read each announcement together with the execution row beneath it. Times are hours since the breakdown.

| Forecast and schedule | A starts preparation | A starts milling | A starts finishing | B starts milling | Last job finishes |
| --- | --- | --- | --- | --- | --- |
| 1-hour forecast, announced | 1 | 2 | 4 | 4 | 10 |
| A first, executed | 2 | 3 | 5 | 5 | 11 |
| 3-hour forecast, announced | 3 | 6 | 8 | 0 | 11 |
| B first, executed | 2 | 6 | 8 | 0 | 11 |

The code tries both mill orders for a repair of duration d. With A first, preparation starts at d and milling at d + 1. At d + 3, A moves to finishing and B starts milling, since the two operations use different machines. B finishes last, at d + 9.

With B first, the mill is busy from hour 0 to hour 6. A has to wait for its own preparation and for B's milling, so it starts milling at max(6, d + 1). Two hours on the mill and three on the finishing machine put the final finish at max(6, d + 1) + 5. The code takes whichever order has the smaller predicted makespan and gives A priority on a tie.

Under the short forecast, A reaches the mill an hour late. The delay passes to A's finishing step and to B's milling step, and counting A's preparation, all four starts move by an hour. Under the long forecast, B keeps its 0-to-6 milling slot. A begins preparation an hour earlier than announced, then waits for B, so its operator can still come to the mill at hour 6. Only one of the four starts moves. Both queues finish at hour 11.

## What does the scheduler get rewarded for?

If a scheduler earns its reward from the last job's finish, the two mill orders look equally good once the two-hour repair is over. The operator who expected A at hour 2 would score them differently. Can a learned policy see that difference in its reward?

Zhang and colleagues' 2020 policy <d-cite key="source1"></d-cite> builds a schedule one operation at a time. Each reward records the change in a lower bound on the final makespan. At a discount factor of one, the intermediate bounds cancel in the sum, so for a given instance the total reward is a constant minus the makespan. Two schedules that finish together earn the same reward even when they differ in how many appointments they keep.

Zhang and colleagues' 2024 improvement heuristic <d-cite key="source2"></d-cite> starts from a complete schedule and learns which operations to swap. Earliest and latest start times help it find the operations that constrain the finish, and a swap earns a positive reward when it improves the best makespan so far. Both papers study static schedules. For our repair experiments we ran the 2020 graph policy and ReSched, the transformer from Xiao and colleagues <d-cite key="source12"></d-cite>, which scores feasible assignments with attention between operations and machines. With greedy decoding and the [released 10 × 10 job-shop weights](https://github.com/XiangjieXiao/ReSched/blob/4d1fda8ab4d78d1cd9664de28f3f77d88620f309/ckpt/REINFORCE/JSSP/Old-JSSP-10x10.pth), our adapter reproduced all 300 starts from the authors' implementation on three test instances without outages.

Wu, Storer, and Chang <d-cite key="source3"></d-cite> compared makespan and schedule stability on a single machine in 1993. One of their stability measures compares revised starts with the original plan. We use a later reference point: the machine has already failed and the dispatcher has issued a new schedule. A large change to yesterday's plan can still give the operator an accurate appointment today.

Elmachtoub and Grigas <d-cite key="source10"></d-cite> evaluate the decision made from a prediction against the optimal decision under the realized costs. In the mill example, both queues reach the shortest possible finish of 11 hours, so their excess makespan is zero. Their fractions of changed starts are 1 and ¼. The analogy is about the choice of objective: repair duration enters our model through machine availability, whereas their formulation predicts costs.

## Replaying the same outage

The first experiment uses orb01 through orb10 from the OR-Library <d-cite key="source11"></d-cite> job-shop data. We kept each job's route and processing times and simulated the breakdowns. That let us replay the same machine failure, down to when it began and how long it lasted, while changing only the estimate the dispatcher saw.

Each instance has 10 jobs with 10 operations each. We first scheduled them without a breakdown. The greedy rule that produced this baseline also handled the repair, and every reported change in finish time uses that baseline as its denominator.

Adams, Balas, and Zawack <d-cite key="source4"></d-cite> built schedules by sequencing a bottleneck machine, then improving the order on machines they had already considered. Here the machine order has a second use. Once a dispatcher has chosen it, we can hold it fixed and see how much of the timing error the queue absorbs.

Our greedy rule picks the operation that can start soonest. Ties go to the job with the most processing time remaining, then to the lowest job index. At 25%, 50%, and 75% of the baseline makespan, we found the two machines with operations starting nearest that point, breaking ties by job and operation index. Each machine failed just before its selected start. Repairs lasted about 10% or 30% of baseline makespan, rounded to an even number of time units so the half-duration forecast was a whole number. That gives twelve outages per instance.

For a repair lasting d, the dispatcher sees d/2, d, or 1.5d. It leaves work already underway in place, orders the pending operations, and announces their start times. The machine returns after d under every forecast, and the queues stay as announced. In this first experiment, a job starts as soon as its machine and preceding step allow. Later we also test a shop that waits for the announced time.

Vieira, Herrmann, and Lin <d-cite key="source6"></d-cite> separate when a shop reschedules from how it builds the new schedule. Our failure triggers one revision. When the repair ends, the shop follows the queue it already announced; a second round of dispatching at recovery would give it another chance to move appointments.

After planning and again after execution, the code checks the order of operations within each job, sorts the occupied intervals on each machine to catch overlaps, and verifies that no operation uses the failed machine during the repair.

## Similar finishes, different start times

For each outage we measured the change in makespan as a percentage of the undisrupted makespan. We also counted pending operations that started earlier or later than announced and divided by the number pending. Each outage counts equally within its instance, and each of the ten instances counts equally in the mean.

| Repair forecast | Mean increase in makespan | Mean share of pending operations with a changed start |
| --- | --- | --- |
| Half the actual duration | 12.223% | 50.83% |
| Correct duration | 10.387% | 0.00% |
| One and a half times the actual duration | 12.221% | 36.76% |

With the correct repair estimate, every job started when announced, yet the outage still raised makespan by 10.387% on average. An exact prediction let the shop keep its appointments even though the shift ran longer.

Under the two inaccurate forecasts, mean makespan increases differed by just 0.0023 percentage points (paired 95% interval −0.81 to +0.77). Starts differed far more: the short forecast moved 14.07 percentage points more of them (11.30 to 16.50). We computed both intervals by resampling whole instances 10,000 times and keeping each instance's outages together.

All ten instances had more changed starts under the short forecast on average, with gaps from 5.71 points on orb08 to 18.70 on orb09. The makespans were more mixed. The short-forecast queue finished earlier in 32 outages, tied in 44, and finished later in 44. Those counts give every finish one vote, while the mean also reflects how far apart the finishes were.

On orb01 the undisrupted schedule finished at time 1,359. Machine 2 failed at time 338 with 76 operations pending, and the repair took 136 time units. A forecast of 68 moved 15 starts and finished at 1,309. A forecast of 204 moved eight starts and finished at 1,306. Both beat the undisrupted baseline, because rescheduling the unfinished jobs improved on the original greedy order.

## One queue, two announcements

A repair estimate does two jobs. It helps the dispatcher decide who goes first, and it sets when each start is announced. We can change only the second. Take the queues chosen under the short forecast and announce them twice, once for each estimate. Run them once at the true repair duration and score both announcements against that execution. Do the same for the queues chosen under the long forecast.

| Forecast used to choose the queues | Starts announced with a short forecast | Starts announced with a long forecast |
| --- | --- | --- |
| Short forecast | 50.83% changed | 55.44% changed |
| Long forecast | 26.77% changed | 36.76% changed |

Following the diagonal reproduces the original result: when each forecast is free to change the queue, 50.83% of starts move under the short forecast and 36.76% under the long one. Reading across a row gives the opposite ordering. On the short-forecast queues, the long announcement raises the rate from 50.83% to 55.44%; on the long-forecast queues, it raises it from 26.77% to 36.76%. To explain the diagonal, we have to account for who went first.

<p><img src="{{ '/assets/img/2027-04-30-when-will-my-job-start/figure-1.png' | relative_url }}" alt="Within either fixed queue, the long repair announcement changes a larger share of operation start times." style="display: block; width: 100%; max-width: 600px; height: auto; margin: 0 auto;"></p>

*Figure 1. Each line follows one set of machine queues. On both lines, announcing the starts with the long forecast moves the point right, meaning more operations missed their start times.*

Return to the orb01 outage. The short-forecast queues finish at 1,309 whichever announcement the operator receives. Announcing them with the long estimate raises the count of missed starts from 15 to 55 out of 76, though the repair and the order on the mill are the same in both runs.

## Why a fixed queue absorbs some forecast error

Put B first again and let the actual repair last five hours. A needs one hour of preparation after the repair. A four-hour estimate would get A to the mill at hour 5, while B still has an hour to go. A six-hour estimate would get it there at hour 7, an hour after B leaves. Estimates of four, five, and six hours therefore put A on the mill at hours 6, 6, and 7, so its milling start as a function of repair duration d is s(d) = max(6, d + 1).

The flat part is time A would spend waiting for B anyway. At d = 5 that spare time runs out, and beyond it every hour of repair delay adds an hour to A's mill appointment. The argument extends to a larger shop if there is one outage, processing times are known, machine orders stay fixed, and operations start as soon as possible.

Trace the chains of operations that must finish before a given operation can start. A chain that depends on the repaired machine finishes at b + d for some constant b; among all such chains, take the largest b. The remaining chains do not depend on the repair and have a latest finish time of a. The earliest feasible start is max(a, b + d). If only one kind of chain reaches the operation, that term alone sets its start.

The maximum of these two functions is nondecreasing and convex. For forecasts that are equally short and long, with 0 ≤ h ≤ d, this gives

0 ≤ s(d) − s(d − h) ≤ s(d + h) − s(d).

The left difference is how late the operation runs against a short announcement; the right difference is how early it runs against a long one. On the same queues, the first can be no larger than the second. We check the inequality for every pending operation in the fixed-duration replay.

A move along the diagonal can put a different job ahead of A. That changes how long A waits for the mill, and so changes a or b. The inequality compares points on one start-time function, while the diagonal can compare two different functions.

The bound also holds when the shop ignores small changes. Across the 10 original instances, 31.09% of starts under the short forecast and 24.26% under the long forecast moved by more than 5% of the baseline makespan. Keeping the short-forecast queues fixed gave 31.09% and 37.33%.

Goren and Sabuncuoglu <d-cite key="source8"></d-cite> sum absolute changes in completion times, which gives larger deviations more weight. Bean and colleagues' matchup scheduling <d-cite key="source7"></d-cite> looks for a future point at which to rejoin the plan. Our waiting rule instead bars early starts at every appointment. Sabuncuoglu and Bayiz <d-cite key="source9"></d-cite> found that congestion and the distribution of work across machines also affect scheduling performance under breakdowns.

## Does a trained scheduler keep its appointments?

We tested the [10-job, 10-machine checkpoint](https://github.com/zcaicaros/L2D/tree/7b2efbb1ffc960260b16952f2bed68e500765bf0/SavedNetwork) from Zhang and colleagues' Learning to Dispatch (L2D) on twelve further OR-Library instances: abz5–abz9, ft06, ft10, ft20 and yn1–yn4. L2D and greedy faced the same 144 outages with the same work in progress, and for each set of queues a dispatcher chose, we tried all three announcements.

L2D ranks each job's next operation. We included the repair forecast in its completion-time bounds and placed its first choice in the earliest feasible slot. With the released weights and no outage, we reproduced all 236 starts from the authors' simulator on abz5, ft06, and ft10.

Under the short forecast L2D missed 46.26% of starts, and under the long one 33.18%. The paired gap was 13.09 points (95% interval 9.96 to 15.88). Greedy's gap was 19.46 points, from 48.24% to 28.78%. Under the long forecast L2D missed more appointments than greedy, which narrowed its gap.

<p><img src="{{ '/assets/img/2027-04-30-when-will-my-job-start/figure-2.png' | relative_url }}" alt="Figure 2, described below" style="display: block; width: 100%; max-width: 600px; height: auto; margin: 0 auto;"></p>

*Figure 2. Each pair shows how many more starts each dispatcher missed under the short repair estimate, averaged over the outages in one instance. Both dispatchers had a positive gap on all twelve instances, and L2D's exceeded greedy's on ft10.*

Holding L2D's queues fixed reversed the comparison. On its short-forecast queues, 46.26% of starts moved under the short announcement and 50.26% under the long one. Its long-forecast queues gave 19.85% and 33.18%. L2D's mean makespan increases were 15.22% and 14.64% under the short and long forecasts, compared with 12.09% and 12.03% for greedy.

On fifteen more instances (la21–la25 and swv01–swv10), three L2D checkpoints, ReSched, and greedy faced the same 180 outages. With known processing times and immediate starts, the short-minus-long gap was 14.47–15.78 points for L2D, 20.11 for ReSched, and 21.81 for greedy. We then varied each pending operation's duration by one fifth of its nominal time, rounding the adjustment down, and gave every policy the same four draws and their sign reversals. ReSched's gap fell to 0.33 points and L2D's to 0.16–0.22. Counting only changes larger than 5% of baseline makespan told a different story for ReSched: its gap was still 15.32 points (95% paired interval 13.28 to 17.50).

## Does the result hold on longer production routes?

Dafna Levy's production log <d-cite key="source13"></d-cite> let us replace simulated variation with elapsed times. We estimated durations from January medians for each part, activity, and machine, then took three nonoverlapping segments from each of 51 later work orders. Pending work used its recorded durations. Across 96 outages in eight reconstructed shops, ReSched missed 77.90% of starts under either forecast when executed immediately. For changes above 5% of the baseline makespan, the short-minus-long gap was −3.60 points (95% paired interval −8.13 to +0.62).

Oladipupo Olaitan's historical manufacturing file <d-cite key="source14"></d-cite> lists arrival and stage-time requirements by product model. It omits operation start and finish timestamps. We planned all 356 May items with six populated stages using February–March medians for each model and stage. We treated each stage as a single shared resource and ran them in column order. Grouping consecutive items into 59 shops of six or seven gave 708 simulated outages. Pending operations took the times listed in the file. We also ran just the first three stages of each item, recalculating the shorter shop's baseline and outage times.

On the full routes, ReSched missed 88.36% of starts under the short estimate and 87.22% under the long one when jobs started as soon as they were ready. Large revisions were nearly as frequent under either forecast, at 58.98% and 59.65%. The gap was −0.68 points (95% interval −4.33 to +2.93). For the same items' first three stages, it was −1.87 points. Running the last three stages shifted the gap by +1.19 points (paired interval −2.64 to +4.98). The six-stage intervals for L2D and greedy also spanned zero.

<p><img src="{{ '/assets/img/2027-04-30-when-will-my-job-start/figure-3.png' | relative_url }}" alt="Figure 3, described below" style="display: block; width: 100%; max-width: 600px; height: auto; margin: 0 auto;"></p>

*Figure 3. A point to the right of zero means the long forecast produced fewer large start changes under ReSched. The intervals resample whole shops 10,000 times. The last two rows follow the same orders.*

Once the shop waited for each announced slot, 55.74% of starts on the six-stage routes moved substantially under the short forecast and 22.13% under the long one. That reliability cost time: under the long forecast, waiting raised the makespan increase from 13.46% to 24.83% above baseline. Every May item matched its historical median on the first two stages, and extending the route also changed the errors. We needed a way to vary one without the other.

## Six operations, one extra dependency

Suppose an item has to visit six stations. Does it matter that the fourth operation must wait for the third? We used the 59 Olaitan shops to build two versions of each outage. In one, the item followed its usual six-operation chain. In the other, we cut the link between operations three and four at the moment of failure, so the second three-operation chain could proceed as soon as its machine was available. This is a simulation intervention; in a real part, the fourth operation may physically require the third.

Both versions kept all six operations with their machines, planned durations, and work in progress. The failed machine, repair time, and undisrupted reference schedule were identical, and a dispatcher could reconsider the unfinished queues after the failure. We counted changes for the same pending operations in both versions, including under the rule that bars starts before an announced appointment.

For this test we replaced the May time requirements with controlled errors. Each pending operation's nominal time went up or down by exactly 20%. We drew four sets of signs and reversed each set once, giving eight realizations per outage, so every pending operation was 20% short four times and 20% long four times. Within each pair, the same operation received the same sign and duration in both versions, and the code checked those matches one by one. The workloads come from Olaitan's file; the errors are deliberately synthetic.

Our main outcome was the percentage of pending starts that moved by more than 5% of the common baseline makespan. For each shop, we calculated the rate under a short forecast minus the rate under a long forecast. We then subtracted the two-chain gap from the six-operation gap. A positive difference means that adding the dependency widened the long forecast's advantage. The paired 95% intervals resample all 59 shops with replacement 10,000 times. Outages and error draws within a shop stay together.

## What changed when stage four had to wait?

When ReSched started work as soon as it was ready, adding the link raised the large-revision rate under the short forecast from 45.70% to 48.52%. Under the long forecast, it rose almost as much, from 46.16% to 49.08%. The change in the short-minus-long gap was −0.11 percentage points (95% paired interval −0.37 to +0.16). In these shops, the longer chain made appointments less reliable under both forecasts, with little change in their relative performance.

When ReSched had to honor each earliest appointment, adding the link raised the short-forecast rate from 44.60% to 47.56%. The long-forecast rate barely moved, from 3.54% to 3.64%. The forecast gap widened by 2.86 points (2.21 to 3.50). L2D and greedy also showed wider gaps under the waiting rule, by 1.02 and 1.55 points. With immediate starts, their gaps narrowed by 0.69 and 1.12 points. A near-zero change under immediate execution was specific to ReSched.

<p><img src="{{ '/assets/img/2027-04-30-when-will-my-job-start/figure-4.png' | relative_url }}" alt="Figure 4, described below" style="display: block; width: 100%; max-width: 600px; height: auto; margin: 0 auto;"></p>

*Figure 4. Effect of requiring stage four to wait for stage three. Points show the change in the short-minus-long gap for large start revisions. Whiskers are paired 95% bootstrap intervals. Values use unrounded rates.*

Two further checks show why the definition of route length matters. Running the actual six stages rather than just the first three, with matched percentage errors, changed ReSched's immediate-start gap by +0.01 points (from −1.09 to +1.18). That comparison also adds work and machines. Splitting each of the three visits into two equal, separately schedulable pieces instead changed the gap by +1.75 points (−0.13 to +3.99), scoring only starts of original visits. The halves shared their parent's relative error. As a check, forcing both halves to stay together and honoring only the original appointment reproduced every original start and finish in 12,744 test replays.

Writing one visit as two steps need not move the appointment at all. Giving another job a turn between those steps can move it. Requiring one operation to finish before another may begin is a different constraint, and its effect depended on whether the shop waited for its appointments. With ReSched, adding the link changed the short-minus-long gap by −0.11 points when jobs started as soon as they were ready (interval −0.37 to +0.16) and widened it by 2.86 points when the shop honored each appointment (2.21 to 3.50).
