---
layout: distill
title: "A second chance, with a limit: when can normalization revive a dead ReLU unit?"
description: Normalization is credited with giving dead ReLU units a second chance at life. We show that whether that chance exists depends on where the normalization takes its statistics. For a Conv-BatchNorm-ReLU channel there is an exact set, fixed by Samuelson's inequality, from which no gradient method can revive the unit and no filter-only reset can either, and a matched CIFAR-10 ablation agrees with this prediction.
date: 2027-04-30
future: true
htmlwidgets: true
hidden: true

mermaid:
  enabled: true
  zoomable: false

authors:
  - name: Anonymous

bibliography: 2027-04-30-second-chance-dead-relu.bib

toc:
  - name: A lesion that never heals
  - name: Dead units and the second chance
  - name: The closed gate
  - name: The exact limit
  - name: Where the second chance comes from
  - name: Check it yourself in a minute
  - name: Which reset works
  - name: The optimizer state is part of the trap
  - name: Where this does not apply
  - name: Takeaways
---

> **Summary.** A dead ReLU unit can get a second chance from normalization, provided the normalization mixes it with units that are still alive. LayerNorm before the ReLU mixes; BatchNorm, which normalizes each channel by itself, never does. For a Conv-BatchNorm-ReLU channel we find an exact region, $$\beta \le -\sqrt{M-1}\,\lvert \gamma\rvert $$, where the gradient vanishes whatever the filter happens to be, and so gradient descent can't revive the unit and neither can a reset that only touches the filter. Resetting the BatchNorm scale and shift does revive it (81.23% vs. 10.00% in a matched CIFAR-10 ablation, 3 seeds).

## A lesion that never heals

The starting point was an experiment we expected to be boring. We trained a small CNN on CIFAR-10 (three blocks of Conv, BatchNorm, ReLU and max-pooling with 32, 64 and 128 channels, then a two-layer classifier) using AdamW with step $$10^{-3}$$ and decoupled weight decay $$0.01$$. At epoch 100 of 200 we zeroed the convolution weights and biases of blocks 2 and 3, left BatchNorm as it was, cleared the optimizer state so stale momentum wouldn't contaminate the new gradients, and kept training.

{% include figure.liquid path="assets/img/2027-04-30-second-chance-dead-relu/fig1_lesion.png" class="img-fluid" alt="Test accuracy over 200 epochs for 3 seeds. Both networks reach about 85 percent. After the lesion at epoch 100, the network without repair sits at exactly 10 percent for the remaining 99 epochs, while the network whose dead layers are redrawn climbs back to about 80 percent." %}
<div class="caption">
  Figure 1. CIFAR-10 test accuracy over 3 seeds (thin lines) with their mean (thick). Orange is the run with no repair, which sits at 10.00% at every epoch from 101 to 199 in every seed. Blue is a triggered-repair system that redraws a layer's filters once the layer has been dead for 3 epochs (it also has dropout and local readout heads); it ends at 80.3 ± 1.5% at epoch 200.
</div>

Some recovery seemed guaranteed. Block 1 was intact, the classifier was still training, and AdamW had 99 more epochs to work with. (The blue system in Figure 1 differs in more than the repair, with dropout and readout heads; the matched test is in [Which reset works](#which-reset-works).)

Instead the unrepaired network stayed at 10.00% until the end, in every seed, with zero variance across them. It had collapsed to predicting a single class for every image, and since the CIFAR-10 test set holds 1,000 images per class, that is exactly 10.00%.

Nothing about this was vanishing gradients, and AdamW hadn't lost track of anything either. The gradient reaching the dead blocks was exactly zero, from our first check onward.

This post works out why. The answer bears on a claim from Lyle et al. (NeurIPS 2024) <d-cite key="lyle2024normalization"></d-cite>: that normalization gives dead units a "second chance". We'd argue the second chance hinges on which axis the normalization pools its statistics over. Concretely, we

1. derive an exact dead set for a Conv-BatchNorm-ReLU channel, a cone that comes out of Samuelson's inequality and inside which every filter receives zero gradient ([The exact limit](#the-exact-limit));
2. explain why putting LayerNorm in front of the ReLU sidesteps it while BatchNorm can't, with a small script that runs on a CPU ([Where the second chance comes from](#where-the-second-chance-comes-from));
3. test what follows for resets: in a matched CIFAR-10 ablation over 3 seeds, a filter-only redraw stays stuck at 10.00%, and a reset that writes the BatchNorm scale and shift gets 81.23 ± 0.70% ([Which reset works](#which-reset-works)).

We aren't claiming that shift-dead channels are common in trained networks, and on LayerNorm we stay within the mechanism Lyle et al. already lay out. The contribution here is narrower, an exact boundary plus one controlled experiment that matches it.

## Dead units and the second chance

Units that no longer respond to their input have been reported under several names, as dying ReLUs <d-cite key="lu2020dying"></d-cite>, as filters collapsed by BatchNorm <d-cite key="zhou2020bn,ioffe2015batch"></d-cite>, and as dormant neurons in deep RL <d-cite key="sokar2023dormant"></d-cite>. Most fixes are some form of triggered reset: ReDo recycles units whose activation falls under a threshold <d-cite key="sokar2023dormant"></d-cite>, continual backpropagation reinitialises low-utility units <d-cite key="dohare2024loss"></d-cite>, and periodic resets throw away whole layers and reinitialise them <d-cite key="nikishin2022primacy"></d-cite>.

Three recent papers set up most of how we think about the problem.

ReDo (Sokar et al., ICML 2023) <d-cite key="sokar2023dormant"></d-cite> defines neuron $$i$$ as $$\tau$$-dormant if its average activation, normalised by the average over its layer, is no more than $$\tau$$. Their reset fits in two lines of Algorithm 1, "Reinitialize input weights of neuron i" and "Set outgoing weights of neuron i to 0".

Lyle et al. (NeurIPS 2024) <d-cite key="lyle2024normalization"></d-cite> noticed that when layer normalization precedes the nonlinearity, any one unit's pre-activation also shows up in the normalized values of every other unit in the layer. Proposition 1 in their paper makes this exact for RMSNorm, showing the derivative of one unit's output with respect to another's pre-activation is nonzero; "normalization effectively gives dead ReLU units a second chance at life," as they put it.

Gradients arriving by that route are "much smaller than those that would typically backpropagate to the unit". Adam and RMSProp normalise them back up, though, which is enough for the unit to creep back toward the active regime.

GraMa (Liu et al., NeurIPS 2025) <d-cite key="liu2025measure"></d-cite> changes the measurement itself. With normalization and residual branches in the network, they argue, activation statistics no longer tell you whether a neuron can learn, because "Normalization techniques modify the distribution of neuron outputs before they pass through activation functions." Gradient magnitude is what they track instead. They report that "Neuron loss of learning capacity is irreversible" and reset the neurons they flag the way ReDo does (fresh incoming weights, zeroed outgoing ones). A side remark of theirs turned out to matter for us: "although LayerNorm layers contain only two learnable parameters, they tend to be quite inactive", and the official implementation resets those parameters too.

All three are about units that have stopped contributing. What none of them pins down is when a dead unit's gradient is exactly zero as opposed to merely small, whether every normalization scheme offers the second chance, and which parameters a reset actually has to write. Our lesion answers each of these.

## The closed gate

Take one channel $$u$$ of a Conv-BatchNorm-ReLU block and push a batch through it. The convolution gives a value $$y_u(i)$$ at each position $$i$$, meaning one pixel of one sample. BatchNorm in train mode subtracts the batch mean, divides by the batch standard deviation (plus a small offset $$\nu > 0$$) and applies a scale $$\gamma_u$$ and shift $$\beta_u$$, and then the ReLU:

$$
\hat y_u(i) = \frac{y_u(i) - \bar y_u}{\sqrt{\sigma_u^2 + \nu}}, \qquad
z_u(i) = \gamma_u\, \hat y_u(i) + \beta_u, \qquad
a_u(i) = \max\{0, z_u(i)\}.
$$

```mermaid
flowchart LR
    X["input x"] --> C["conv, W = 0<br/>y = constant"]
    C --> B["BatchNorm<br/>ŷ = 0, z = β ≤ 0"]
    B --> R["ReLU<br/>a = 0, slope 0<br/>so gradient back = 0"]
    R --> N["rest of the network"]
```
<div class="caption">
  Figure 2. The closed gate. Whatever path the loss takes back to the channel's filter, scale or shift, it crosses the ReLU's slope, which is 0 on every entry.
</div>

Zero the filter, as the lesion does, and the convolution returns one constant everywhere. Batch variance is then zero, $$\hat y_u = 0$$ at every position, and all that comes out of BatchNorm is the shift, $$z_u \equiv \beta_u$$. With a shift at or below zero, the ReLU emits 0 for every entry of every batch.

The argument doesn't need every lesioned channel to sit in $$D_W$$. In block 2, block 3's zeroed weights pass nothing back, so all 64 channels get zero gradient whatever the sign of their $$\beta_u$$. For block 3's 128 channels we rely on the log: as reported below, the gradients of all 192 zeroed channels were 0 from our first check onward. A zero filter also gives those channels the same constant output for every image, so they carry no information about the input either way.

A silent forward pass doesn't make the channel dead by itself; the backward pass does. Every path from the loss to the filter, scale and shift runs through the ReLU, whose slope at $$z_u$$ is 0,<d-footnote>PyTorch's autodiff takes \(\mathrm{ReLU}'(0) = 0\). When \(\beta_u < 0\) no convention is needed at all, as the ReLU is flat on a whole neighbourhood.</d-footnote> so the gradient with respect to all three of them is zero. We'll call this the weight-dead set:

$$
D_W(u) = \{\, W_u = 0,\ \beta_u \le 0 \,\}.
$$

The zero gradient on its own is folklore <d-cite key="lu2020dying"></d-cite>, and people have studied invariant sets of SGD before <d-cite key="chen2023stochastic,ziyin2024symmetry"></d-cite>. What interests us is the optimizer step that comes next. Given a zero gradient and a zero optimizer state, AdamW updates

$$
\theta \leftarrow \theta - \eta \left( \frac{\hat m}{\sqrt{\hat v} + \epsilon} + \kappa\, \theta \right),
$$

with both moment estimates stuck at zero, so decoupled decay can do nothing except scale $$\theta$$ by $$1 - \eta\kappa \in [0, 1]$$. A zero filter stays zero, a non-positive shift stays non-positive, and the channel can't get out. Plain SGD gives the same result, as does heavy-ball momentum if the step size is under a threshold. We logged one unrepaired run where the gradients of all 192 zeroed channels read 0 from step 400 (our first check after the lesion) through step 5,050.

That zero is also why block 1, which we never touched, quit learning. On the way back, backpropagation multiplies the error by each layer's weights; block 2's zeroed filters pass back nothing, and block 1 never hears from the loss.

Past block 3, every image produces the same input. A classifier fed identical inputs can do no better than always predict one class $$k$$, worth 10.00%, and no sequence of gradient steps will open the channel again.

## The exact limit

Of course a zero filter is artificial; trained networks rarely land on filters that are exactly zero. The more useful thing to ask is whether a channel can be dead for *any* filter.

It can, and the boundary is exact. The tool is Samuelson's inequality <d-cite key="samuelson1968deviant"></d-cite>, which says that in any list of $$m$$ numbers, no entry is more than $$\sqrt{m-1}$$ standard deviations away from the mean. What BatchNorm's $$\hat y_u$$ measures is distance from the batch mean in standard deviations, so for every filter and every batch

$$
\lvert \hat y_u(i)\rvert  < \sqrt{M - 1},
$$

with $$M$$ the largest number of entries normalised per channel (batch size × height × width). No filter can then produce an output above $$\lvert \gamma_u\rvert \sqrt{M-1} + \beta_u$$. When that quantity is at most zero, the ReLU is closed on every entry, for every filter and every batch, which gives the shift-dead set:

$$
D_S(u) = \{\, \beta_u \le -\sqrt{M-1}\, \lvert \gamma_u\rvert  \,\}.
$$

On the (scale, shift) plane this set is a cone, and there's no room to enlarge it, since for a shift anywhere above the boundary some input can put a single entry near $$\sqrt{M-1}$$ standard deviations from the mean and open the ReLU. Zhou et al. <d-cite key="zhou2020bn"></d-cite> found a BatchNorm-ReLU "non-trainable region" in this same plane, under a Gaussian model. $$D_S$$ is the exact version: finite batch, no distributional assumption. Table 1 places a few points against the cone, for $$M = 32{,}768$$.

| State ($$M = 32{,}768$$) | Boundary $$-\sqrt{M-1}\,\lvert \gamma\rvert $$ | Largest possible output $$\lvert \gamma\rvert \sqrt{M-1} + \beta$$ | Status |
|---|---|---|---|
| Ablation: $$\gamma = 0.01,\ \beta = -2$$ | −1.81 | −0.19 | provably dead |
| Heuristic: $$\gamma = 0.01,\ \beta = -3\lvert \gamma\rvert $$ | −1.81 | 1.78 | off on most entries, not provably dead |
| Just outside: $$\gamma = 0.01,\ \beta = -6\lvert \gamma\rvert $$ | −1.81 | 1.75 | off almost everywhere, not provably dead |
| After a BatchNorm reset: $$\gamma = 1,\ \beta = 0$$ | −181 | 181 | alive |

<div class="caption">
  Table 1. The ablation's presets placed against the cone. Samuelson's inequality gives \(\lvert \hat y\rvert < \sqrt{M-1}\), so the most any filter and batch can get out of BatchNorm is \(\lvert \gamma\rvert \sqrt{M-1} + \beta\); if that's \(\le 0\), filter, scale and shift all get exactly 0 gradient and redrawing only the filter is useless. For reference, \(\sqrt{2 \ln M} \approx 4.6\) is roughly the largest of \(M\) Gaussian draws, so a channel outside the cone with \(\beta\) far below \(-\lvert \gamma\rvert \sqrt{2 \ln M}\) is inactive almost everywhere without being provably dead.
</div>

Normal training doesn't come anywhere near the cone. Block 2 of our CNN has $$M = 128 \cdot 16 \cdot 16 = 32{,}768$$, hence $$\sqrt{M-1} \approx 181$$, and $$D_S$$ asks for $$\beta_u \le -181\,\lvert \gamma_u\rvert $$ (block 3's factor is $$\approx 90.5$$).

A Gaussian model would put the largest of $$M$$ normalised entries at only about $$\sqrt{2 \ln M} \approx 4.6$$. Going from 4.6 to 181 is the price of a bound that has to survive every filter and every batch.

Units with $$-181\lvert \gamma_u\rvert  < \beta_u \le -3\lvert \gamma_u\rvert $$ are inactive on most entries without being provably dead. In one toy check, $$\beta_u = -3\lvert \gamma_u\rvert $$ still let through a filter gradient of about $$1.7 \times 10^{-2}$$.

Practically, then, reaching $$D_S$$ takes a small scale, and small scales do show up. With BatchNorm, ReLU, Adam and weight decay together, many BatchNorm scales drop below $$10^{-3}$$ in magnitude <d-cite key="mehta2019implicit"></d-cite>; network slimming goes further and adds an $$L_1$$ penalty whose whole job is to push them to zero <d-cite key="liu2017learning"></d-cite>.

For a channel inside $$D_S$$ the earlier argument goes through word for word: zero gradient into filter, scale and shift, and no way for AdamW to leave from a zero optimizer state.<d-footnote>This needs the weight decay on the shift to be no larger than the decay on the scale. Equal decay, the usual default, satisfies it.</d-footnote>

The set doesn't depend on the filter at all, so no map that changes only the filter (a filter-only redraw of any size included) gets the channel out. Leaving takes a write to the BatchNorm scale and shift, or to their optimizer state.

## Where the second chance comes from

We don't think this contradicts Lyle et al.'s second chance, and seeing why helps clarify what their mechanism actually requires.

The mechanism is *mixing across units*. Layer normalization takes its statistics over the units of one sample, which means a dead unit's pre-activation $$h_i$$ enters the normalized values of its live neighbours $$j$$, and gradient flows back to $$h_i$$ through them. Their words: "This mixing step allows gradients to propagate through a pre-activation even if the unit is saturated", "provided layer normalization is applied prior to the nonlinearity".

BatchNorm's mixing runs along the other axis. Each channel is normalised separately, across the batch; channel $$u$$'s convolution output only reaches BatchNorm channel $$u$$, which only reaches its own ReLU. Samples are mixed, but only inside the channel, and all those paths go through one and the same closed ReLU. With no live unit available to carry gradient back, there is no second chance.

You can see the gap with a zero filter, too. Under BatchNorm it produces a constant output and, with $$\beta_u \le 0$$, drops the unit into $$D_W$$. Under LayerNorm the statistics are computed over the channels of a single sample, so even at $$W_u = 0$$ the normalized value moves from sample to sample and the channel output isn't constant (the toy run below shows it).

Back to the second question, then. The deciding factor is which axis the statistics are pooled over. Normalizing each sample across units, ahead of the ReLU, builds the cross-unit paths Lyle et al. describe. Normalizing each channel across the batch builds none, and a channel below the Samuelson cone stays dead.

Training does behave differently on the two sides. Just outside the cone, at $$\beta_u = -6\lvert \gamma_u\rvert $$, plain training brought the block back in one seed out of three and a filter-only redraw got it partway (61.68 ± 3.66%, 35–44 active channels), whereas inside the cone neither one changed anything.

It's worth keeping three regimes of inactivity apart (Table 2).

| Regime | Output | Gradient | Can training alone revive it? |
|---|---|---|---|
| Dormant ($$\tau$$-dormant <d-cite key="sokar2023dormant"></d-cite>) | small | small, nonzero | sometimes |
| Silent <d-cite key="he2025silent"></d-cite> | 0 | 0 | not at this step |
| Dead (in the dead set, from a zero optimizer state) | 0 | 0 at every later step | no, only a reset |

<div class="caption">
  Table 2. Three regimes of an inactive unit. A channel is permanently dead only if it is in the dead set and starts from a zero optimizer state.
</div>

He and Liu <d-cite key="he2025silent"></d-cite> use "silent" for a unit showing "simultaneous zero forward propagation and zero gradients", and point out that "a neuron with zero forward output may still actively learn via non-zero gradients". What the dead set adds is the next step: under its assumptions a silent BatchNorm channel doesn't get un-silenced.

This lines up with choices already made in the plasticity literature. In reinforcement learning, Lyle et al. write "We found that batch normalization and L2 regularization interfere with learning" and "By default, we typically use layer normalization rather than batch normalization" <d-cite key="lyle2025disentangling"></d-cite>. The deep RL architectures GraMa studies, BRO-net for one, use LayerNorm as well. Supervised vision networks are a different story, many still use BatchNorm, and they are where this result applies.

## Check it yourself in a minute

The whole mechanism reproduces on a CPU in roughly a minute. The script builds two Conv-norm-ReLU blocks with 32 and 64 channels and feeds random 16×16 inputs in batches of 128 (giving $$M = 32{,}768$$ for block 2, same as the CNN). It then trains 50 AdamW steps from a fresh optimizer state and reports how much gradient reaches block 2.

```python
import torch, torch.nn as nn
torch.manual_seed(0)

def make(norm):
    # "bn" = BatchNorm; "ln" = LayerNorm over (C, H, W) of one sample
    if norm == "bn":
        N = lambda c: nn.BatchNorm2d(c)
    else:
        N = lambda c: nn.GroupNorm(1, c)
    blocks = nn.ModuleList(
        nn.ModuleDict({"conv": nn.Conv2d(i, o, 3, padding=1),
                       "norm": N(o)})
        for i, o in [(3, 32), (32, 64)])
    return blocks, nn.Linear(64, 10)

def forward(blocks, head, x):
    for b in blocks:
        x = torch.relu(b["norm"](b["conv"](x)))
    return head(x.mean((2, 3)))

def train(norm, setup, steps=50):
    blocks, head = make(norm)
    with torch.no_grad():
        setup(blocks[1])
    params = [*blocks.parameters(), *head.parameters()]
    opt = torch.optim.AdamW(params, lr=1e-3, weight_decay=0.01)
    for _ in range(steps):
        x = torch.randn(128, 3, 16, 16)
        y = torch.randint(0, 10, (128,))
        opt.zero_grad()
        loss = nn.functional.cross_entropy(forward(blocks, head, x), y)
        loss.backward()
        opt.step()
    # gradient into the first 32 filters of block 2 at the last step
    return blocks[1]["conv"].weight.grad[:32].abs().sum().item()

def shift_dead(b):
    # beta = -2 <= -181 * gamma, with M = 128*16*16
    b["norm"].weight.fill_(0.01)
    b["norm"].bias.fill_(-2.0)

def filter_only(b):
    shift_dead(b)
    nn.init.kaiming_normal_(b["conv"].weight)

def bn_reset(b):
    shift_dead(b)
    b["norm"].weight.fill_(1.0)
    b["norm"].bias.fill_(0.0)

def zero(b, n):
    # zero the first n filters, shift -0.1
    b["conv"].weight[:n].zero_()
    b["conv"].bias[:n].zero_()
    b["norm"].bias[:n].fill_(-0.1)

runs = [("BN, shift-dead, filter-only redraw", "bn", filter_only),
        ("BN, shift-dead, BN reset",           "bn", bn_reset),
        ("BN, 32 of 64 filters zeroed",        "bn", lambda b: zero(b, 32)),
        ("LN, 32 of 64 filters zeroed",        "ln", lambda b: zero(b, 32)),
        ("LN, all 64 filters zeroed",          "ln", lambda b: zero(b, 64))]
for name, norm, setup in runs:
    print(f"{name:36s} {train(norm, setup):.3e}")
```

With `torch.manual_seed(0)`, `1` and `2` (random inputs, PyTorch 2.11, CPU) it prints the values in Table 3.

| Setting | Gradient into block 2 at step 50 |
|---|---|
| BatchNorm, shift-dead, filter-only redraw | 0 in all three seeds |
| BatchNorm, shift-dead, BatchNorm reset | 3.1 to 3.4 |
| BatchNorm, 32 of 64 filters zeroed, the rest alive | 0 in all three seeds |
| LayerNorm, 32 of 64 filters zeroed, the rest alive | 3.7 to 11.2 |
| LayerNorm, all 64 filters zeroed | 0 in all three seeds |

<div class="caption">
  Table 3. Gradient reaching block 2 after 50 AdamW steps of the script, seeds 0, 1 and 2. A 0 means the channel's ReLU is closed on every entry.
</div>

We also counted activations (not in the snippet): within the 50 steps, 16 to 20 of the 32 zeroed LayerNorm channels output something positive on at least one entry, against 0 of 32 for BatchNorm.

The bottom three rows carry the argument. The zeroed LayerNorm channels share a normalization with live channels, pick up gradient through them and start firing; the same channels under BatchNorm never open. Zero out the entire layer and LayerNorm has nobody left to mix with, at which point it stays closed too.

None of this is a benchmark: random data, two blocks, 50 steps. It exists so the mechanism can be watched rather than taken on faith.

On a real BatchNorm network the check is a single line per layer. Take $$M$$ as batch size × height × width of the layer's output; any channel where `beta <= -sqrt(M - 1) * abs(gamma)` sits in the shift-dead set, and nothing short of writing `gamma` and `beta` (or their optimizer state) will bring it back.

## Which reset works

If the cone is right, a filter-only reset can't revive a shift-dead channel and a reset that writes BatchNorm can, and a matched ablation tests both. We trained the three-block CNN for 20 epochs (80.67 ± 0.62% test accuracy, same AdamW settings, no dropout) and then pushed every block-2 channel into $$D_S$$ by setting $$\gamma_u = 0.01$$ and $$\beta_u = -2 \le -181\lvert \gamma_u\rvert $$, filters untouched.<d-footnote>This state is constructed, built specifically to test the claim. How realistic it is gets discussed in the last section.</d-footnote> From that checkpoint (one per seed) each arm writes either the filter, or the BatchNorm scale, shift and running statistics ($$\gamma_u = 1$$, $$\beta_u = 0$$), or both, then trains 10 epochs on identical batches with the optimizer state cleared.

{% include figure.liquid path="assets/img/2027-04-30-second-chance-dead-relu/fig4_resets.png" class="img-fluid" alt="Bar chart of final accuracy for six arms. Shift-dead with filter-only redraw: 10.00. Shift-dead with stale AdamW state: 10.00. Shift-dead with BatchNorm-only reset: 81.23. Shift-dead with filter plus BatchNorm: 79.98. Zero filter with no redraw: 10.00. Zero filter with filter redraw: 80.66." %}
<div class="caption">
  Figure 3. Matched ablation: CIFAR-10 test accuracy after 10 epochs, mean ± SD over 3 seeds. Orange arms stay at chance, blue arms recover; the dotted line is chance (10%).
</div>

Redrawing only the filter left the block dead, which is what the cone says should happen (Figure 3). Not one block-2 channel had a positive BatchNorm output at any epoch in any of the three seeds; block 2's gradient was 0, all 64 channels remained in $$D_S$$, and test accuracy read 10.00%.

Resetting BatchNorm alone turned all 64 channels back on, reaching 81.23 ± 0.70%. Also writing a new filter gave 79.98 ± 0.28%, so for this lesion the old filter can be kept.

The weight-dead lesion needs only a filter redraw. Skip it and every channel stays in $$D_W$$ with zero gradient and 10.00% accuracy; do it and the channels leave $$D_W$$ and the network gets to 80.66 ± 0.50%.

The two sets therefore want different repairs. $$D_W$$ is missing its filter, and redrawing one fixes it, while in $$D_S$$ the filter is beside the point and the reset has to reach BatchNorm. Writing the filter and the BatchNorm affine parameters together, with their optimizer state cleared, handles either.

The cone also sorts published reset rules by whether they can escape $$D_S$$. Port ReDo's reset to a BatchNorm network without touching the affine parameters and you get a filter-only map, which can't. That says more about how ReDo transfers than about ReDo, since the networks it was designed and tested on (the Nature DQN CNN, the IMPALA ResNet, SAC's MLP) have no BatchNorm in them.

Continual backpropagation's official BatchNorm-aware code <d-cite key="dohare2024loss"></d-cite> resets the BatchNorm scale and shift, exactly what $$D_S$$ demands. Shrink-and-perturb <d-cite key="ash2020warm"></d-cite> touches every parameter, BatchNorm's included, so it gets out as well.

GraMa reports resetting LayerNorm parameters as an empirical finding, "leading to performance improvements that warrant further analysis." The cone is one such analysis for BatchNorm: when what holds a unit dead is its normalization parameters, the reset has to write them.

Leaving the dead set is needed for revival but doesn't guarantee it. If the *upstream* block is dead, the convolution sees zeros everywhere, a freshly drawn $$W_u$$ still produces a constant, and the channel stays shut.

## The optimizer state is part of the trap

Every result so far assumed a zero optimizer state. That assumption carries real weight.

Channels that die during normal training don't begin from zero. Adam's first moment keeps a nonzero trace of old gradients, and geometric decay never brings it all the way back to 0,<d-footnote>In float32, 0.9 times the smallest subnormal number rounds back to itself, so the moment never quite hits zero.</d-footnote> so the unit drifts for a while; the absorbing-set result only holds after an optimizer-state reset, as in the lesion runs or right after a redraw-and-reset. In a toy example a stale first moment moved a zero filter in one zero-gradient step, opening 49% of positions at $$\beta_u = -0.01$$.

The real network was different: stale state moved dead channels without reviving them. Keeping the AdamW state from pre-training let 14–23 of the 64 channels leave $$D_S$$ during the first epoch (impossible from a zero state), but none activated, and accuracy never moved off 10.00%.

Drop any one assumption and the result can fail. In toy examples, each of these was enough for a channel to escape on its own: a stale moment, coupled $$L_2$$ decay inside Adam (one step takes $$\beta_u = -5 \times 10^{-4}$$ to $$\beta_u = +4.98 \times 10^{-4}$$), heavy-ball momentum above its step-size threshold, a skip connection added before the ReLU, or a LeakyReLU.

## Where this does not apply

We see five limits.

*Skip connections.* Put the same lesion behind a skip connection in ResNet-18 and the network isn't trapped, because the skip carries signal around the dead branch: it reaches 92.34 ± 0.32% without repair and never goes below 91.1% after the lesion (91.63 ± 0.44% with repair). The trap needs a whole block with no way around. Extending the dead set to residual blocks, where the skip path would also have to be dead, is the obvious next step.

*Exact zeros only.* Everything here is about units that are exactly dead. A $$\tau$$-dormant unit in ReDo's sense has a small but nonzero activation, gets a small nonzero gradient, and isn't covered; neither is a unit at $$\beta_u = -6\lvert \gamma_u\rvert $$, inactive almost everywhere yet outside the cone. How slowly such nearly-dead units recover we don't know.

*Other normalizations and activations.* Eval-mode BatchNorm, LayerNorm, PReLU and LeakyReLU fall outside the theorem. Eval-mode BatchNorm, for instance, outputs a constant whose sign is set by the running statistics.

*Floating point.* The statements are for exact arithmetic. Exactly on the boundary $$\beta_u = -\sqrt{M-1}\lvert \gamma_u\rvert $$, a float32 BatchNorm with one outlier entry can return a positive output (as large as $$4.5 \times 10^{-4}$$ at $$m = 2048$$), so in practice the cone only closes with a small margin.

*Scale of the evidence.* One CNN, CIFAR-10, 3 seeds, and a shift-dead state we built ourselves. The theorem says what must happen under its assumptions and the experiment shows those assumptions can hold inside a real training loop; neither shows that shift-dead channels are common. The one-line check above makes the next step cheap, scanning trained BatchNorm networks for channels inside the cone.

## Takeaways

Our first network never recovered, and the reason was a gradient of exactly zero, not a merely tiny one. Three conclusions follow.

1. On the dead set of a Conv-BatchNorm-ReLU channel the gradient is zero, and from a zero optimizer state SGD, heavy ball (below its step-size threshold) and AdamW all leave it there. Recovery takes a reset; gradient steps can't do it.
2. Whether normalization offers a second chance depends on where its statistics come from. Per-sample normalization across units, before the ReLU, lets gradient reach a dead unit via live ones <d-cite key="lyle2024normalization"></d-cite>. BatchNorm's per-channel statistics don't, and below $$\beta_u = -\sqrt{M-1}\,\lvert \gamma_u\rvert $$ the channel is dead for every filter.
3. A reset has to write the parameters that are actually holding the unit dead. A zero filter only needs a filter redraw. The shift-dead cone needs the BatchNorm scale and shift written: 81.23% against 10.00% for a filter-only redraw in our CIFAR-10 ablation, 3 seeds. Writing filter and BatchNorm affine parameters and clearing their optimizer state covers both.

All of this supports measuring gradients over activations <d-cite key="liu2025measure"></d-cite>. An exactly-zero gradient flags a closed channel, and the cone says when that zero is there to stay.

Plenty is still open. We'd like to know how often trained networks fall into the shift-dead cone without anyone putting them there, whether LayerNorm has some analogue of the cone once every unit in a layer has died, and how near the boundary a unit can sit before plain training stops being able to pull it back.
