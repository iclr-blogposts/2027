---
layout: distill
title: "Why don't JEPAs collapse?"
description: >-
  Joint-embedding predictive architectures (JEPAs) learn representations without labels or pixel reconstruction.
  However, models can cheat by outputting a constant vector to achieve zero loss, effectively collapsing the model.
  Collapse remains one of the biggest pitfalls for these architectures and this post compares the implicit and explicit ways JEPAs prevent it.
  We strip the architecture down to a single weight to show why a stop-gradient alone still collapses, how a predictor turns collapse into a per-feature
  noise filter, and how explicit loss regularizers like VICReg and SIGReg move that constraint back into the objective.
date: 2027-04-30
future: true
htmlwidgets: true

authors:
  - name: Anonymous

bibliography: 2027-04-30-why-dont-jepas-collapse.bib

toc:
  - name: Why a stop-gradient alone isn't enough
  - name: What the predictor does
  - name: Collapse, one direction at a time
  - name: What the EMA target adds
  - name: Writing the rule into the loss
  - name: The same switches on a small network
  - name: What to take away

_styles: >
  .jepa-diagram-wrap {
    margin: 24px 0 10px;
    padding: 16px;
    background: #fff;
    border: 1px solid #e4e2dd;
    border-radius: 6px;
  }
  svg.jepa-diagram {
    display: block;
    max-width: 100%;
    height: auto;
    margin: 0 auto;
  }
  svg.jepa-diagram text { font-family: -apple-system, "Helvetica Neue", Arial, sans-serif; font-size: 13px; fill: #1a1a1a; }
  svg.jepa-diagram .soft { fill: #6b6b6b; font-size: 12px; }
  svg.jepa-diagram rect { fill: #fff; stroke: #1a1a1a; stroke-width: 1.2; }
  svg.jepa-diagram .wire { stroke: #1a1a1a; stroke-width: 1.2; fill: none; }
  svg.jepa-diagram .warm { stroke: #d9622b; fill: #d9622b; }
  .jepa-caption {
    font-family: -apple-system, "Helvetica Neue", Arial, sans-serif;
    font-size: 13.5px;
    line-height: 1.5;
    color: var(--global-text-color-light, #6b6b6b);
    margin: 10px auto 26px;
  }
  .jepa-caption b { color: var(--global-text-color, #1a1a1a); font-weight: 600; }
  .jepa-note {
    font-family: -apple-system, "Helvetica Neue", Arial, sans-serif;
    font-size: 14px;
    line-height: 1.55;
    color: var(--global-text-color-light, #6b6b6b);
    border-left: 2px solid var(--global-divider-color, #e4e2dd);
    padding: 2px 0 2px 14px;
    margin: 18px 0 22px;
  }
  details.deriv {
    font-family: -apple-system, "Helvetica Neue", Arial, sans-serif;
    font-size: 14px;
    line-height: 1.55;
    margin: 8px 0 22px;
  }
  details.deriv summary {
    cursor: pointer;
    color: var(--global-text-color-light, #6b6b6b);
    display: inline-block;
    padding: 2px 0;
    text-decoration: underline;
    text-underline-offset: 3px;
  }
  details.deriv .deriv-body {
    margin-top: 10px;
    padding: 12px 16px;
    background: var(--global-code-bg-color, #f7f6f3);
    border: 1px solid var(--global-divider-color, #e4e2dd);
    border-radius: 6px;
  }
  details.deriv .deriv-body p:last-child { margin-bottom: 0; }
  .jepa-iframe-box { margin: 22px 0 6px; }
  .jepa-iframe-box iframe { display: block; width: 100%; border: 0; }
  .jepa-table-wrap { width: 100%; overflow-x: auto; margin: 22px 0 10px; }
  .jepa-table {
    border-collapse: collapse;
    margin: 0 auto;
    font-family: -apple-system, "Helvetica Neue", Arial, sans-serif;
    font-size: 14.5px;
    width: auto;
  }
  .jepa-table th, .jepa-table td {
    padding: 7px 14px;
    text-align: left;
    border-bottom: 1px solid var(--global-divider-color, #e4e2dd);
  }
  .jepa-table th { font-weight: 600; border-bottom: 1px solid #bdbab2; }
  .jepa-table td.num, .jepa-table th.num { text-align: right; font-variant-numeric: tabular-nums; }
  .jepa-table tr.muted td { color: var(--global-text-color-light, #6b6b6b); }
  .jepa-code-out {
    font-family: "SF Mono", Menlo, Consolas, monospace;
    font-size: 13px;
    line-height: 1.5;
    color: var(--global-text-color-light, #6b6b6b);
    background: var(--global-code-bg-color, #f7f6f3);
    border: 1px solid var(--global-divider-color, #e4e2dd);
    border-radius: 6px;
    padding: 10px 14px;
    margin: -10px 0 22px;
    overflow-x: auto;
  }
---

A joint-embedding predictive architecture (JEPA) learns without labels and without pixel reconstruction. It does this by constructing two views of the same input (ex. two crops of the same photo or two consecutive frames in a video). An encoder then turns each into an embedding, and a small predictor guesses one embedding from the other. During training the objective pushes the predictor's guess closer to the target.

<div class="l-body">
  <div class="jepa-diagram-wrap">
    <svg class="jepa-diagram" viewBox="0 0 680 190" width="680" role="img" aria-label="Diagram of a JEPA">
      <defs><marker id="ah" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="#1a1a1a"/></marker></defs>
      <text x="8" y="52">view 1</text>
      <path class="wire" d="M56,48 H98" marker-end="url(#ah)"/>
      <rect x="100" y="28" width="96" height="40" rx="4"/><text x="148" y="53" text-anchor="middle">encoder</text>
      <path class="wire" d="M196,48 H298" marker-end="url(#ah)"/>
      <text x="247" y="40" text-anchor="middle" class="soft">embedding</text>
      <rect x="300" y="28" width="96" height="40" rx="4"/><text x="348" y="53" text-anchor="middle">predictor</text>
      <path class="wire" d="M396,48 H520 V78" marker-end="url(#ah)"/>
      <text x="456" y="40" text-anchor="middle" class="soft">guess</text>
      <rect x="470" y="80" width="100" height="36" rx="4"/><text x="520" y="103" text-anchor="middle">distance</text>
      <text x="8" y="152">view 2</text>
      <path class="wire" d="M56,148 H98" marker-end="url(#ah)"/>
      <rect x="100" y="128" width="96" height="40" rx="4"/><text x="148" y="153" text-anchor="middle">encoder</text>
      <text x="148" y="184" text-anchor="middle" class="soft">or its slow EMA copy</text>
      <path class="wire" d="M196,148 H520 V118" marker-end="url(#ah)"/>
      <text x="247" y="140" text-anchor="middle" class="soft">target</text>
      <path class="wire warm" d="M352,138 l-8,20 M362,138 l-8,20" stroke-width="2"/>
      <text x="372" y="172" class="soft" style="fill:#d9622b">stop-gradient</text>
    </svg>
  </div>
  <div class="jepa-caption"><b>Figure 1.</b> An example JEPA diagram. Stop-gradient keeps gradients from reaching the target branch. EMA swaps the lower encoder for a slowly updated copy of the upper one.</div>
</div>

However, there is an obvious cheat that the model can exploit. If the encoder outputs the exact same embedding for every input, then every guess is trivially right and the loss is zero. We call this collapse where the encoder has learned nothing and achieves a trivial loss. Yet, the methods that circumvent this (BYOL<d-cite key="grill2020byol"></d-cite>, SimSiam<d-cite key="chen2020simsiam"></d-cite> and I-JEPA<d-cite key="assran2023ijepa"></d-cite>) add nothing to the loss to penalise collapse.

Ask around why, and the usual response you get likely involves the target branch. A stop-gradient blocks gradients from flowing into the target embedding and/or the target embedding comes from an EMA of the encoder. The story here goes that since the encoder cannot drag its own target to a constant, it cannot collapse.

To test this, we trained a linear encoder on noisy pairs of vectors, toggling the stop-gradient, EMA target and a linear predictor. At the end, we print the spread of the embeddings with zero meaning collapse.

```python
import copy, torch
from torch import nn

def train(stop_gradient, predictor, ema=False, steps=3000):
    torch.manual_seed(0)
    enc = nn.Linear(8, 4, bias=False)
    pred = nn.Linear(4, 4, bias=False) if predictor else nn.Identity()
    target = copy.deepcopy(enc) if ema else enc
    opt = torch.optim.SGD([*enc.parameters(), *pred.parameters()], lr=0.05)
    for _ in range(steps):
        x = torch.randn(256, 8)
        view1 = x + 0.5 * torch.randn_like(x)
        view2 = x + 0.5 * torch.randn_like(x)
        z2 = target(view2)
        if stop_gradient:
            z2 = z2.detach()
        loss = (pred(enc(view1)) - z2).pow(2).sum(1).mean()
        opt.zero_grad(); loss.backward(); opt.step()
        if ema:
            for t, e in zip(target.parameters(), enc.parameters()):
                t.data.mul_(0.99).add_(e.data, alpha=0.01)
    return enc(x).std(0).mean().item()   # how spread out the embeddings are


print(f"{train(stop_gradient=False, predictor=False):.4f}")
print(f"{train(stop_gradient=True,  predictor=False):.4f}")
print(f"{train(stop_gradient=True,  predictor=False, ema=True):.4f}")
print(f"{train(stop_gradient=True,  predictor=True):.4f}")
```

<pre class="jepa-code-out">0.0000    # no stop-gradient, no predictor
0.0000    # stop-gradient
0.0015    # stop-gradient and EMA target
0.7251    # stop-gradient and predictor</pre>

Taking a look at the four numbers, a stop-gradient on its own doesn't help much with preventing collapse. Adding an EMA target only slows the fall. The winning combination uses a stop-gradient and a predictor, without an EMA target at all. Chen and He saw the exact same thing on ImageNet, where SimSiam trains fine without an EMA target and fails the moment you remove either the stop-gradient or the predictor.<d-cite key="chen2020simsiam"></d-cite>

Figure 2 runs an interactive version in your browser. Each point has two real features (A, B) that divide the data into four groups, plus a third noise feature. A good encoder should keep the four colours separated and ignore noise.

<div class="l-page jepa-iframe-box">
  <iframe src="{{ 'assets/html/2027-04-30-why-dont-jepas-collapse/fig2-toy.html' | relative_url }}" frameborder="0" scrolling="no" height="416px" width="100%"></iframe>
</div>
<div class="jepa-caption"><b>Figure 2.</b> A linear JEPA training live. Untick the predictor and watch the cloud shrink to a point. Press reset to start again from new random weights.</div>

Pause to think about how strange this is. Even with a predictor and a stop-gradient the global minimum is still outputting all zeros. A stop-gradient alone rolls straight there. A predictor alone rolls straight there. Yet when we have both, the model doesn't roll there anymore.

Why is this the case? To see what is actually going on, it helps to take a look under the hood.

## Why a stop-gradient alone isn't enough

Suppose our encoder is simply a single weight $$w$$ and that each view has a shared signal with variance $$s$$ plus an independent view noise with variance $$n$$ (like random crop or lighting changes).

```text
view 1:  x₁ = signal + noise₁    →    embedding:  w x₁
view 2:  x₂ = signal + noise₂    →    embedding:  w x₂
```

Without a predictor or a stop-gradient, gradient descent minimizes the squared difference $$(w x_1 - w x_2)^2$$. Subtracting the two views gives an expected loss of $$2 n w^2$$. Since the noise variance is fixed, gradient descent minimizes the loss by moving $$w$$ to 0.

Adding the stop-gradient, the optimizer treats $$w_{\text{frozen}} x_2$$ as a constant and only differentiates through $$w x_1$$. With this new loss, setting $$w = 0$$ provides a worse solution than some optimal $$w$$ so gradient descent moves $$w$$ towards a nonzero value.

Yet, we saw earlier that even with a stop-gradient, JEPA still collapsed. This can be attributed to the fact that both views are noisy. Observe that when $$x_1$$ is large, some of it is real signal and some is random noise that won't repeat in $$x_2$$. Therefore, the best linear prediction of $$w_{\text{frozen}} x_2$$ from $$x_1$$ shrinks the weight to $$(s / (s + n))\, w_{\text{frozen}}$$. Each step pulls $$w$$ down toward that smaller value, and over time $$w$$ will still shrink to zero. Adding a stop-gradient slows down this collapse which matches the collapse Chen and He saw in SimSiam without a predictor.<d-cite key="chen2020simsiam"></d-cite>

Nevertheless, detaching the target still changed something fundamental. Instead of performing gradient descent on one fixed loss surface, using stop-gradients makes each step take a gradient on a new temporary loss with a new target. To keep $$w$$ from shrinking, there just needs to be another weight to absorb that $$s / (s + n)$$ scaling factor. That is the predictor's job.

## What the predictor does

If we give the predictor a single weight, $$p$$, now the temporary loss at each step compares the guess $$p w x_1$$ against the frozen target $$w_{\text{frozen}} x_2$$. Averaged over data, the two weights move according to:

$$
\frac{dw}{dt} = -2 p w g, \qquad \frac{dp}{dt} = -2 w^2 g, \qquad g = p(s + n) - s = (s + n)\!\left(p - \frac{s}{s + n}\right)
$$

<details class="deriv">
  <summary>Show the 3-line derivation</summary>
  <div class="deriv-body">
    <p>Since $$x_1 = \text{signal} + \text{noise}_1$$ and $$x_2 = \text{signal} + \text{noise}_2$$ with independent zero-mean noise, we have $$\mathbb{E}[x_1^2] = s + n$$ and $$\mathbb{E}[x_1 x_2] = s$$. Differentiating the frozen-target loss $$L_t(w, p) = \mathbb{E}[(p w x_1 - w_{\text{frozen}} x_2)^2]$$ while holding $$w_{\text{frozen}}$$ fixed:</p>
    <p>$$\frac{\partial L_t}{\partial w} = 2 p^2 w (s + n) - 2 p w_{\text{frozen}} s, \qquad \frac{\partial L_t}{\partial p} = 2 p w^2 (s + n) - 2 w w_{\text{frozen}} s$$</p>
    <p>Setting $$w_{\text{frozen}} = w$$ and taking negative gradients gives $$dw/dt = -2 p w g$$ and $$dp/dt = -2 w^2 g$$, where $$g = p(s + n) - s$$.</p>
  </div>
</details>

Everything turns on the sign of $$g$$, which measures how far $$p$$ is from the optimal shrinkage factor $$s / (s + n)$$:

- **When $$p$$ starts too small** ($$g < 0$$), $$p$$ climbs toward $$s / (s + n)$$ and $$w$$ actually *grows* alongside it.
- **When $$p$$ starts too large** ($$g > 0$$), both $$p$$ and $$w$$ shrink together, turning training into a race between $$p$$ settling and $$w$$ hitting zero.
- **The moment $$p$$ reaches $$s / (s + n)$$** ($$g = 0$$), the predictor is handling the entire denoising shrinkage on its own. Keeping $$w$$ right where it is already minimizes the temporary frozen-target loss, so both weights stop moving.

Removing the stop-gradient breaks this. Even when $$p$$ sits at $$s / (s + n)$$, the prediction error is still non-zero because of view noise. Once the optimizer can differentiate through the target again, it sees that shrinking $$w$$ shrinks both guess and target together, driving the remaining noise error toward zero, so $$w$$ collapses anyway.

<div class="l-body jepa-iframe-box">
  <iframe src="{{ 'assets/html/2027-04-30-why-dont-jepas-collapse/fig3-phase.html' | relative_url }}" frameborder="0" scrolling="no" height="536px" width="100%"></iframe>
</div>
<div class="jepa-caption"><b>Figure 3.</b> The one-weight encoder and one-weight predictor, with signal variance 1. Each curve is a training run from an open dot to a filled one; click to start a new run. Collapsed runs are in orange.</div>

We can see that with weight decay at zero, most starting points land safely on the dashed line without collapsing. The only runs that collapse start in the top-left corner, where the predictor $$p$$ is much larger than the encoder $$w$$, so $$w$$ runs out of room and hits zero before $$p$$ can drop down to the dashed line.

There is a neat shortcut for seeing which starts survive: without weight decay, $$w^2$$ and $$p^2$$ always rise or fall by the exact same amount, so $$w^2 - p^2$$ never changes along a curve (both $$w(dw/dt)$$ and $$p(dp/dt)$$ equal $$-2 p w^2 g$$). Try clicking anywhere in Figure 3 to drop new starts, or untick stop-gradient to observe how every blue curve flips to orange.

<div class="jepa-note"><b>Why no single loss surface can produce these arrows.</b> On any true loss surface $$L(w, p)$$, nudging $$p$$ must affect $$w$$'s update by the exact same amount that nudging $$w$$ affects $$p$$'s update (both are the same mixed second derivative of $$L$$). Here they do not match: at $$w = 0.8$$, $$p = 0.3$$ and $$n = 0.25$$, the first is 0.40 and the second is 2.00.</div>

Real training also adds weight decay, which gently pulls every weight toward zero at rate $$\eta$$. Drag the weight decay slider in Figure 3 above zero and the entire dashed line of resting places collapses to a single stable dot (where $$w = p$$), while starts too close to zero fall into collapse. That surviving dot exists only if:

$$
\frac{s^2}{s + n} \ge 2\eta
$$

<details class="deriv">
  <summary>Show where this cutoff comes from</summary>
  <div class="deriv-body">
    <p>With weight decay, a non-zero resting point satisfies both $$-2 p w g - \eta w = 0$$ and $$-2 w^2 g - \eta p = 0$$. Dividing the first by $$w$$ gives $$\eta = -2 p g$$. Substituting that into the second gives $$-2 w^2 g = -2 p^2 g$$, so $$w = p$$ (for positive weights).</p>
    <p>Plugging $$g = p(s + n) - s$$ into $$-2 p g = \eta$$ yields a quadratic in $$p$$:</p>
    <p>$$2(s + n) p^2 - 2 s p + \eta = 0$$</p>
    <p>This quadratic has real solutions only when its discriminant is non-negative: $$4 s^2 - 8 (s + n)\eta \ge 0$$, which rearranges to $$s^2 / (s + n) \ge 2\eta$$.</p>
  </div>
</details>

We can read the left side as the signal's clarity, $$s / (s + n)$$, times its size, $$s$$. A direction is valid when the two views agree well. A noisy direction falls under it, leaving $$w = 0$$ as the only resting place. You can test this directly in Figure 3: set weight decay to 0.05 (with $$s = 1$$), and the cutoff lands at $$n = 9$$. Integrating the equations puts $$w$$ at 0.051 for $$n = 9$$, and drag $$n$$ past 9 to watch the surviving dot vanish completely ($$w = 0$$ at $$n = 9.5$$).

This one-weight model is the smallest slice of the linear networks analyzed by Tian, Chen and Ganguli<d-cite key="tian2021understanding"></d-cite>, who showed that weight decay turns collapse into a stable resting place and that each direction survives only while its view noise stays below a cutoff. In a real encoder, each weight stands for one direction in the input. What happens when some directions are clean and others are noisy?

## Collapse, one direction at a time

A multi-dimensional encoder treats each input direction much like our single weight treated $$x$$. If no direction survives, we have total collapse. If only some directions survive, the embeddings flatten onto a lower-dimensional line or plane, known as dimensional collapse.<d-cite key="jing2021dimensional"></d-cite>

While dimensional collapse may sound bad, it's also how JEPAs learn invariance. In Figure 2, with the stop-gradient and predictor on, the encoder stops reading the pure-noise nuisance feature. We can view this as a dimension collapsing in a useful way. The problem here is that during training the model only observes the difference in the two views, so it can't tell a nuisance apart from a useful feature that happens to be noisy. In video JEPAs, this exact bias shows up as temporal feature collapse where fast motion looks noisy from frame to frame. As a result, standard training keeps the static background and suppresses moving objects. Other approaches like MotionJEPA tackle this through forcing the model to encode motion through predicting the difference in consecutive frame embeddings.<d-cite key="karmann2026motionjepa"></d-cite>

We can see that a model trained with the stop gradient and predictor kept B at noise 0.5 in all five runs, dropped it in three of five at 1.0, and dropped it in all five from 2.0 upward. Once B dies, the cloud flattens into a line and the four groups merge into two.

<div class="l-page jepa-iframe-box">
  <iframe src="{{ 'assets/html/2027-04-30-why-dont-jepas-collapse/fig4-noise.html' | relative_url }}" frameborder="0" scrolling="no" height="444px" width="100%"></iframe>
</div>
<div class="jepa-caption"><b>Figure 4.</b> The same model with a slider for the view noise on feature B.</div>

Feel free to try this experiment yourself: press Run, drag the noise on B up to 2.5, wait for the cloud to flatten, and pull the slider back down to 0.5 (where B survived before). You can see that B stays dead. Across ten runs, both with and without an EMA target, feature B collapsed every time and never recovered.

Even though $$w$$ never reaches exact zero during training, high noise drags the predictor weight $$p$$ down near zero right alongside it. Once $$p$$ is tiny, the pull back from clean views ($$2 p s$$ in $$dw/dt = -2 p w g - \eta w$$) is weaker than weight decay ($$\eta$$). Lowering the noise later can't overcome the drag, so $$w$$ stays near zero.

We actually see this in Tian et al.'s stability result<d-cite key="tian2021understanding"></d-cite>, though it is not guaranteed in every architecture. Switch the squared error to a normalised cosine loss and weights can escape collapse<d-cite key="bao2023normalization"></d-cite>, and in practice Li, Efros and Pathak watched SimSiam recover from partial collapse during training.<d-cite key="li2022collapse"></d-cite>

## What the EMA target adds

So far, you may have noticed that we have barely mentioned the EMA target. It turns out that small models don't actually need it. In our linear models it never changed whether a run collapsed, and we see that SimSiam trains on ImageNet without one.<d-cite key="chen2020simsiam"></d-cite> So why is it still used in larger ViT runs like I-JEPA? Tian et al. found that dropping it requires a larger predictor learning rate and results in a slight drop in accuracy.<d-cite key="tian2021understanding"></d-cite> Moving the target slowly likely gives a nonlinear predictor time to stay close to its optimal prediction, something our tiny linear model didn't struggle with. Both I-JEPA<d-cite key="assran2023ijepa"></d-cite> and V-JEPA 2<d-cite key="assran2025vjepa2"></d-cite> treat an EMA target as essential for large ViTs.

## Writing the rule into the loss

Everything so far avoids collapse indirectly, through training dynamics. Nothing in the loss actually penalizes collapse, so the training loss doesn't tell you much. What if we penalized collapse directly within the loss?

<details class="deriv">
  <summary>Where do SimCLR and DINO fit in?</summary>
  <div class="deriv-body">
    <p>Two other well-known self-supervised families prevent collapse in different ways. <b>Contrastive methods</b> like SimCLR<d-cite key="chen2020simclr"></d-cite> pull two views of the same image together while explicitly pushing embeddings of different images apart, which requires large batches or memory banks of negative pairs. <b>Self-distillation methods</b> like DINO<d-cite key="caron2021dino"></d-cite> also use a stop-gradient and an EMA teacher, then center the teacher's outputs and sharpen them. Regularizers like VICReg and SIGReg skip negatives and teacher heuristics altogether and directly shape the embedding cloud in the loss.</p>
  </div>
</details>

VICReg<d-cite key="bardes2021vicreg"></d-cite> achieves this with two extra terms with one pushing the spread of each embedding dimension above a floor and the other penalizing correlation between dimensions. Once these terms are in the loss, the stop-gradient is no longer needed, and a collapsed encoder stops minimizing the objective.

<details class="deriv">
  <summary>Show the VICReg loss terms</summary>
  <div class="deriv-body">
    <p>VICReg adds two penalties to the prediction loss across each batch of embeddings:</p>
    <p>$$\mathcal{L} = \lambda \cdot \text{prediction} + \mu \cdot \text{mean}\!\left(\max(0, 1 - \text{std}_j)\right) + \nu \cdot \text{mean}\!\left(\text{cov}_{i \neq j}^2\right)$$</p>
    <p>The variance hinge stops any dimension from shrinking below 1 and the covariance term stops dimensions from copying the same feature. Because we're balancing three separate weights here ($$\lambda$$, $$\mu$$, $$\nu$$), an untuned run can keep a high spread while still flattening onto a few directions as we will see in Table 1.</p>
  </div>
</details>

LeJEPA<d-cite key="balestriero2025lejepa"></d-cite> goes one step further to argue that when you don't know the downstream task in advance, the safest shape for the embeddings is an isotropic Gaussian. It may be helpful to visualize this as a round cloud with equal spread in every direction. Their regularizer, SIGReg, measures how far the embeddings stray from that round cloud.

However, checking the shape of a cloud in high dimensionality becomes quite difficult, so SIGReg checks its 1D shadows instead. By the Cramér-Wold theorem, if a cloud looks like a standard bell curve from every angle, it is a round Gaussian. At each step, SIGReg picks random lines, projects the batch onto each one (like casting a 1D shadow), and scores how far each shadow strays from a bell curve using the Epps-Pulley test. The average score across lines gets added to the prediction loss with a single weight.

<details class="deriv">
  <summary>Show how the Epps-Pulley test works</summary>
  <div class="deriv-body">
    <p>Projecting a batch of $$N$$ embeddings onto one random line gives $$N$$ numbers $$u_1, \dots, u_N$$. Binning them into a histogram is hard to differentiate cleanly, so the Epps-Pulley test compares their empirical characteristic function against a standard Gaussian's instead:</p>
    <p>$$T(u) = N \int \left|\frac{1}{N}\sum_{k=1}^{N} e^{i t u_k} - e^{-t^2 / 2}\right|^2 e^{-t^2 / 2}\,dt$$</p>
    <p>In practice (and in Figures 5 and 6), this integral is computed numerically on evenly spaced points from $$t = -5$$ to $$5$$ with the trapezoid rule. It's smooth, fast, differentiable, and drops to zero only when the 1D shadow matches a standard bell curve.</p>
  </div>
</details>

<div class="l-page jepa-iframe-box">
  <iframe src="{{ 'assets/html/2027-04-30-why-dont-jepas-collapse/fig5-sigreg.html' | relative_url }}" frameborder="0" scrolling="no" height="416px" width="100%"></iframe>
</div>
<div class="jepa-caption"><b>Figure 5.</b> SIGReg's test on four clouds of 256 points: a round cloud, a cloud with one direction gone, two clumps, and a single point. The blue line is the chosen direction, the histogram is the cloud projected onto it, and the black curve is the target Gaussian. The right panel plots the test statistic across all angles, with the dashed line at its average.</div>

Try clicking the presets and dragging the direction slider in Figure 5. For the **round cloud**, the shadow matches the bell curve at every angle. With **one direction gone**, the shadow looks almost passable from some angles and then collapses into a sharp spike when the line points across the flat side. That's why SIGReg averages over many random lines per step (256 by default in the paper).

The **two clumps** preset shows why SIGReg asks for a bell curve instead of just spread. The two clumps have roughly the same variance along both axes and almost zero correlation, satisfying VICReg's variance and covariance terms. However, SIGReg catches them right away, because projecting across the gap creates a two-peaked shadow instead of a bell curve.

In Figure 6, we turn off both the stop-gradient and the predictor and switch SIGReg on. The encoder is trained to match the two views directly, while SIGReg pushes the embeddings into a round cloud. After running, you can see that the cloud stays spread out. Because training is back to plain gradient descent, you can now actually watch the loss value to see how the run is doing.

<div class="l-page jepa-iframe-box">
  <iframe src="{{ 'assets/html/2027-04-30-why-dont-jepas-collapse/fig6-loss.html' | relative_url }}" frameborder="0" scrolling="no" height="474px" width="100%"></iframe>
</div>
<div class="jepa-caption"><b>Figure 6.</b> The toy with the two loss-based options added. The variance and covariance terms follow VICReg, and the SIGReg weight trades the regulariser against prediction.</div>

Figure 6 also shows what SIGReg doesn't prevent. With high enough noise on B, SIGReg will still let B go just as the predictor did. If predicting a noisy feature costs more than the penalty for flattening it, the model drops it.

The crucial difference is that a dropped feature can come back. B can recover if we decrease the noise enough since the loss penalty keeps pushing outward on a flat cloud for as long as it stays flat. Repeating our ten-run high-then-low noise sequence from Figure 4 shows the contrast cleanly:

<div class="jepa-table-wrap">
<table class="jepa-table">
<tr><th>What is switched on</th><th class="num">Runs that dropped B</th><th class="num">Runs where B came back</th></tr>
<tr><td>stop-gradient, predictor</td><td class="num">10 of 10</td><td class="num">0 of 10</td></tr>
<tr><td>stop-gradient, predictor, EMA target</td><td class="num">10 of 10</td><td class="num">0 of 10</td></tr>
<tr><td>SIGReg</td><td class="num">10 of 10</td><td class="num">10 of 10</td></tr>
</table>
</div>

<div class="jepa-note">Our toy uses the paper's Epps-Pulley statistic at a much smaller scale, with a 2D embedding and 8 random directions per step.</div>

## The same switches on a small network

Linear toy models can be misleading, so we tested the same combinations on a small nonlinear network consisting of a three-layer encoder trained on 8 by 8 handwritten digits. To create the two views of each digit, we randomly shifted the image by at most one pixel, blanked out a 3 by 3 patch, and added pixel noise. We ran each setting across ten random seeds and counted a run as collapsed if its held-out embedding spread fell below 5% of where the untrained network started.

<div class="jepa-table-wrap">
<table class="jepa-table">
<tr><th>What is switched on</th><th class="num">Runs collapsed</th><th class="num">Spread</th><th class="num">Effective rank</th><th class="num">Probe accuracy</th></tr>
<tr class="muted"><td>untrained encoder</td><td class="num"></td><td class="num">1.00</td><td class="num">25.6</td><td class="num">0.94</td></tr>
<tr><td>nothing</td><td class="num">10 of 10</td><td class="num">0.004</td><td class="num">6.1</td><td class="num">0.58</td></tr>
<tr><td>stop-gradient</td><td class="num">10 of 10</td><td class="num">0.013</td><td class="num">10.5</td><td class="num">0.64</td></tr>
<tr><td>stop-gradient, EMA target</td><td class="num">10 of 10</td><td class="num">0.018</td><td class="num">12.5</td><td class="num">0.72</td></tr>
<tr><td>predictor</td><td class="num">10 of 10</td><td class="num">0.001</td><td class="num">2.2</td><td class="num">0.09</td></tr>
<tr><td>stop-gradient, predictor</td><td class="num">0 of 10</td><td class="num">1.20</td><td class="num">17.3</td><td class="num">0.94</td></tr>
<tr><td>stop-gradient, predictor, EMA target</td><td class="num">0 of 10</td><td class="num">1.29</td><td class="num">16.9</td><td class="num">0.93</td></tr>
<tr><td>variance and covariance terms</td><td class="num">0 of 10</td><td class="num">43</td><td class="num">4.6</td><td class="num">0.83</td></tr>
<tr><td>SIGReg</td><td class="num">0 of 10</td><td class="num">44</td><td class="num">22.1</td><td class="num">0.96</td></tr>
</table>
</div>
<div class="jepa-caption"><b>Table 1.</b> Medians over ten runs. Spread is the mean standard deviation per dimension divided by the untrained encoder's (~0.023). Effective rank estimates how many of the 32 embedding dimensions are actively used.</div>

<details class="deriv">
  <summary>Show the exact training setup and metrics</summary>
  <div class="deriv-body">
    <p><b>Training setup.</b> Every row uses the same three-layer encoder (32-dimensional output) trained for 3,000 steps with plain SGD (<code>lr = 0.05</code>, weight decay <code>1e-4</code>) across 10 random seeds on scikit-learn's 1,797 digit images (8 by 8 pixels). We used default settings with no tuning: EMA decay <code>0.99</code>, SIGReg weight <code>0.05</code>, and VICReg's paper weights <code>(25, 25, 1)</code>.</p>
    <p><b>Metrics.</b> Effective rank takes the singular values $$\sigma_k$$ of the centred embeddings, normalizes them into probabilities $$p_k = \sigma_k / \sum_j \sigma_j$$, and computes $$\exp(-\sum_k p_k \log p_k)$$. It equals 1 if all embeddings sit on a single line, and 32 if they spread evenly across all 32 dimensions. Because 8 by 8 digits are easy enough that a linear probe on raw pixels gets 0.98 and an untrained encoder already gets 0.94, probe accuracy here mainly checks whether training destroyed information, and since nothing was tuned, Table 1 is meant to show which settings collapse rather than rank the surviving ones.</p>
  </div>
</details>

We see the exact same pattern in the nonlinear network. Without an explicit regularizer, every setting missing either the stop-gradient or the predictor collapsed. Both loss-based methods avoided collapse, though the untuned variance-and-covariance terms still flattened onto a few directions (effective rank 4.6 vs. 22.1 for SIGReg). Among collapsed runs, the highest remaining spread was 2.1% of the untrained network, while among surviving runs the lowest was 94%.

## What to take away

There are two fundamentally different ways a JEPA avoids collapse:

- **Implicitly (stop-gradient + predictor).** Weight decay collapses directions where views disagree too much, and the predictor prevents this collapse from spreading to directions where views agree. Exactly which features survive and which features are dropped depends on the weight decay and initialization. The limitation is that you can't tell when collapse happens through the training loss, so you have to monitor embedding spread or rank directly.
- **Explicitly (VICReg, SIGReg).** Here, dimensional collapse becomes an explicit trade-off in the objective. Because training is plain gradient descent again, LeJEPA's authors report that the training loss tracks downstream accuracy closely enough for model selection.<d-cite key="balestriero2025lejepa"></d-cite> The role of the predictor is more for mapping context to a different target, such as a masked patch or a future frame, rather than to prevent collapse.

We're seeing these tradeoffs appear in world models like LeWorldModel<d-cite key="maes2026leworldmodel"></d-cite> which cuts six loss weights down to one by pairing future-embedding prediction with a Gaussian regulariser, and H-JEPA<d-cite key="zhang2026hjepa"></d-cite> which extends the same idea across hierarchical timescales. $$\lambda$$-JEPA shows that placement still matters even with an explicit regularizer by finding that putting it only after a projection head can still let dimensional collapse hide inside the backbone.<d-cite key="demirel2026lambdajepa"></d-cite> VISReg also highlights a limit in the loss itself, showing that SIGReg's gradient can fade when embeddings collapse severely.<d-cite key="wu2026visreg"></d-cite>

Quick disclaimer: everything we ran here is small (a 2D linear toy and 1,797 tiny digit images), so the claims about large-scale models come from the cited papers and we have not tested them at scale.
