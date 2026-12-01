---
layout: distill
title: "What Do We Actually Mean by Frequency Bias in Neural Forecasting?"
description: Neural forecasting papers routinely blame frequency bias for high-frequency errors, often citing classical spectral bias. Holding a Transformer fixed and manipulating only the data-generating process, we separate signal power, broadband noise, and latent map complexity to show why these mechanisms should not share one label.
date: 2027-04-30
future: true
htmlwidgets: true
authors:
  - name: Anonymous
bibliography: 2027-04-30-disambiguating-freq-bias-in-tsfm.bib
toc:
  - name: Introduction
  - name: The Data Spectrum Alone Can Organize the Learning Schedule
  - name: Noise Sets a Shrinkage Floor and Stretches the Approach to It
  - name: Manipulating Latent Dynamics Reproduces Map-Level Spectral Bias
  - name: Closing Thoughts
  - name: Appendix
---

## Introduction

When neural time-series forecasters struggle with fast oscillations, papers routinely invoke "frequency bias".<d-cite key="piao2024fredformer,yu2025implicit,sun2025freie"></d-cite> Some explicitly connect this signal-domain observation to classical spectral bias.<d-cite key="yu2025implicit,sun2025freie"></d-cite> At first glance, the connection feels natural. A closer look shows that these two literatures sit on opposite corners of a diagonal. Classical spectral bias is a claim about **learning dynamics on a target function**, stating that neural networks tend to fit low-frequency components of a map before high-frequency ones during training.<d-cite key="rahaman2019spectral,xu2020frequency,basri2019convergence,basri2020frequency"></d-cite> On the contrary, empirical reports in time-series forecasting usually measure **end-state errors on an input or output signal**, where a trained forecaster retains less amplitude or incurs higher error in high-frequency bands. Collapsing both under one label invites misattribution of model behavior, making it easy to mistake properties of the data or the training budget for built-in flaws of the architecture.

Untangling this confusion starts with asking _which_ frequency we actually mean. One axis is the **spectrum of the signal itself**, covering the oscillation frequencies present in the series, how much power each band carries, and its signal-to-noise ratio (SNR). Another is the **forecasting map** from history to future and the complexity of its underlying dynamics. These two axes can move independently. For instance, a pure sinusoid $$x_t=\cos(\omega t+\phi)$$, regardless of how fast it oscillates, satisfies the exact linear recurrence

$$
x_{t+1}=2\cos(\omega)x_t-x_{t-1}
$$

at every frequency $$\omega$$. Rapid oscillation in the observed signal can therefore coexist with a trivial forecasting map. Alongside this distinction, **bias** depends on _when_ we look during training. _How fast_ a component is learned under a finite budget is a different question from _how the model behaves after training converges_. A component that looks missing early in training may simply be slow to optimize, whereas a deficit that persists at convergence reflects what the training objective actually rewards.

To see how each mechanism behaves on its own, we use a simple **patched Transformer**<d-cite key="nie2023patchtst"></d-cite> similar to TimesFM<d-cite key="das2024timesfm"></d-cite>, built from a gated linear unit (GLU) patch encoder, a decoder-only backbone with rotary position embeddings (RoPE), and a linear patch head, trained with next-patch MSE loss using plain SGD. Within each experiment, the architecture, objective, optimizer, and training budget stay completely fixed (full details appear in the Appendix). Instead of modifying the model, we manipulate only the **synthetic data-generating process** and inspect full learning trajectories. Three clear patterns emerge:

1. **Data spectra organize signal-domain schedules.** When spectral power is randomly permuted across tone frequencies, learning speed and fixed-budget error closely track allocated band power, with negligible dependence on frequency position.
2. **Noise moves both the schedule and the learned end state.** Full-spectrum Gaussian noise both lowers the amplitude that an optimal linear forecaster retains and slows the Transformer's convergence toward that level.
3. **Latent map complexity slows learning on its own.** Increasing the nonlinear harmonic order of a latent phase transition slows learning relative to a pure rotation, echoing classical spectral bias along a separate axis from signal power.

Before diving into the experiments, we fix four pieces of notation that keep signal frequency and amplitude/phase error cleanly separated throughout the post:

| Symbol                                                                                                   | Meaning                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| -------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| $$L,k$$                                                                                                  | Context length (512) and patch size                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| $$b$$                                                                                                    | Normalized tone frequency in cycles per patch                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| $$Z_b$$                                                                                                  | Complex coefficient at band $$b$$ recovered by projecting a patch onto the tone basis<d-footnote>For a patch containing a sinusoidal tone \(A_b\cos(2\pi b n/k + \phi_b)\), projecting onto the cosine/sine basis at frequency \(b\) yields \(Z_b = A_b e^{i\phi_b}\), whose magnitude \(\lvert Z_b\rvert = A_b\) gives the amplitude and whose angle \(\arg(Z_b) = \phi_b\) gives the phase. With multiple tones present, we recover all \(Z_b\) jointly by inverting the full basis (see Appendix).</d-footnote> |
| $$\Delta k_b=\lvert Z_{\mathrm{pred},b}-Z_{\mathrm{target},b}\rvert/\lvert Z_{\mathrm{target},b}\rvert$$ | Normalized complex coefficient error (captures both amplitude and phase; following Fredformer, the symbol $$k$$ here is not the patch size)                                                                                                                                                                                                                                                                                                                                                                        |

## The Data Spectrum Alone Can Organize the Learning Schedule

Prior work has already suspected that spectral amplitude drives the error profile in neural forecasting. In particular, Fredformer observed that real-world time series typically follow red spectra, where low frequencies carry far more energy than high ones, and showed in a three-frequency experiment that shifting relative amplitudes shifts a model's frequency behavior.<d-cite key="piao2024fredformer"></d-cite> And their response was architectural. Specifically, they transformed inputs into the frequency domain via DFT, normalized sub-frequency patches independently to equalize band magnitudes, and modeled each band separately.

Rather than jumping straight to architectural fixes, we expand Fredformer's three-frequency observation into a systematic controlled study while leaving the model untouched. In real-world corpora, tone frequency and spectral power are tightly entangled, so a high-frequency deficit could reflect either an inductive preference of the network or a straightforward energy effect.

To pull those two factors apart, we randomly permute the pairing between powers and frequencies while holding the model fixed (512-sample context, 64-sample patches). Letting $$b_j$$ be the fixed tone frequencies, $$P_j$$ their allocated powers, and $$\phi_j$$ independent random phases per window, each noise-free training window sums 32 deterministic sinusoids

$$
x(t) = \sum_{j=1}^{32}\sqrt{2P_j}\cos(2\pi b_j t / k + \phi_j)
$$

with fixed total signal power. Eight power levels span a $$128\times$$ ratio (four tones per level), and each run draws a fresh random permutation pairing $$b_j$$ with power levels. Held-out probes come from the same generator with a different seed.

Results in Figure 1 make the pattern immediately clear. In the left panel, the eight learning curves separate into evenly spaced tiers by **allocated power**. The loudest level already drops below $$\Delta k = 0.5$$ by the first checkpoint at 128 steps, while the weakest lags roughly two orders of magnitude behind. Turning to the right panel, plotting final error at 32k steps against tone frequency shows horizontal bands of color rather than a frequency slope. Across all 96 band–run measurements, final $$\Delta k$$ correlates at **−0.992 (Spearman) with log power**, compared with just **−0.090 with tone frequency**.

{% include figure.liquid path="assets/img/2027-04-30-disambiguating-freq-bias-in-tsfm/power.png" class="img-fluid" alt="Learning curves by allocated power and final errors by tone frequency for the power-allocation experiment." %}

_Figure 1. Allocated power organizes learning regardless of frequency position. **(a)** Mean coefficient error by power level in the noise-free permutation study; the dashed line marks $$\Delta k=0.5$$. **(b)** Final error by tone frequency, colored by power level, with horizontal lines marking per-level means._

In fact, this ordering follows directly from gradient descent on orthogonal components. Over a 512-sample context, our 32 sinusoidal tones are nearly orthogonal. Under MSE loss, each component's gradient magnitude and Hessian eigenvalue scale directly with its power $$P$$, acting as an implicit feature weighting. In the linear-readout limit, relative error decays as $$\exp(-\eta P t)$$, so the time to reach a fixed error threshold should scale as $$t\propto P^{-1}$$.

Figure 2 tests this prediction by plotting the time to reach $$\Delta k \leq 0.5$$ against band power on a log-log scale. Fitting a power law to the mean threshold times yields

$$
t \propto P^{-1.083}, \qquad R^2 = 0.999.
$$

The fitted exponent closely tracks the predicted inverse-power law. Across the $$128\times$$ ladder, the weakest band learns roughly two orders of magnitude more slowly than the loudest.<d-footnote>Adam and AdamW rescale each parameter using running estimates of its squared gradient. This per-parameter adaptive scaling may change the power–time relation, so production forecasters need not follow \(t\propto1/P\).</d-footnote>

<div style="max-width: 60%; margin: 0 auto;">
{% include figure.liquid path="assets/img/2027-04-30-disambiguating-freq-bias-in-tsfm/power-fit.png" class="img-fluid" alt="Log-log power-law fit of times to reach the coefficient-error threshold." %}
</div>

_Figure 2. Learning-schedule timing follows a near-inverse power law. Time to reach $$\Delta k \leq 0.5$$ vs. band power in the noise-free study; marker shapes denote runs and the dashed line shows the power-law fit. The loudest level reaches threshold by the first checkpoint at 128 steps._

## Noise Sets a Shrinkage Floor and Stretches the Approach to It

This brings us to an obvious paradox. If band power simply sets _how fast_ a band is learned, why do large time-series foundation models (TSFMs) trained for massive step budgets still exhibit persistent high-frequency deficits?

One potential factor is **observation noise**. A tempting explanation is Bayesian optimal shrinkage—under squared loss, a forecaster should suppress unpredictable high-frequency noise toward the conditional mean. Yet observation noise is rarely confined to high frequencies; it is more often **broadband white noise** spread evenly across the spectrum.<d-cite key="kay1993estimation,bigdelyshamlo2015prep"></d-cite> Even so, white noise sitting on a red spectrum still creates a disparate **SNR** across bands, because signal power decays while noise power stays flat. Any estimator trained to discount that noise should retain less of a weak band. The question is how much attenuation this statistical effect predicts, and whether a trained Transformer shows only that much.

To separate optimal shrinkage from unfinished optimization, we need a concrete "yardstick". Because noiseless tone sums obey a linear recurrence, we can solve for the optimal zero-mean linear forecaster on the exact same noisy training windows. This **Wiener filter** (derived in the Appendix) is trained to discount observation noise, so it shrinks noisy bands toward zero, and that shrinkage stays baked into its weights even when evaluated on a clean context.<d-footnote>The Wiener reference is optimal among zero-mean linear predictors fit to the same finite training corpus. It is neither a universal floor for nonlinear architectures nor the optimum of the clean-probe task; its role is to expose the SNR-dependent end state of an estimator trained under noise.</d-footnote> Attenuation matching the dashed reference line therefore reflects the statistical end state of learning under noise, whereas error above it that is still falling at the end of training reflects an unfinished optimization schedule.

To remove the power effect from Section 2 and test whether a uniform SNR affects all frequencies equally, we first equalize the power of all 32 tones and add independent Gaussian white noise to both context and target at four doses, from zero up to equal noise and signal RMS. Every band within a run now shares the same nominal SNR, and we evaluate both the Transformer and the corpus-matched Wiener filter on identical clean-context and noisy-context probes.<d-footnote>Evaluating against noisy targets would penalize the model for irreducible noise. We therefore score both probes against clean targets: clean-context probes test whether the model learned the underlying deterministic tones, while noisy-context probes preserve the noisy training input distribution to control for train/test distribution shift.</d-footnote>

Figure 3 shows how the two effects separate. In panel (a), clean-context error drops steadily for every noise level, yet the Transformer (solid) stays above the Wiener reference (dashed) throughout training. At equal noise and signal RMS, final clean-context error reaches **$$\Delta k = 0.18$$ versus $$0.11$$ for the reference**, meaning that more than half of the observed attenuation is already built into an SNR-matched linear solution while the remainder is still unrecovered at 32k steps. Panel (b) confirms the same ordering when the probe context preserves the noisy training distribution. Turning to panel (c), we measure how many steps each noise level takes to bring its clean-probe error within 0.2 of its own Wiener reference ($$\Delta k \leq \Delta k_{\mathrm{ref}} + 0.2$$). This reveals a **$$7.1\times$$ slowdown**, from **1.8k steps without noise to 12.8k steps at equal noise and signal RMS**. That slowdown is notable because input noise alone would ordinarily speed convergence in a linear readout; in a patched Transformer, the delay likely reflects both the need to pool across noisy patches and added gradient variance from target noise.<d-footnote>In a simple linear readout, adding input white noise increases curvature (\(C\_{xx} + \sigma^2 I\)) and speeds convergence to the shrunk optimum. In our patched Transformer, however, each 64-sample patch sees a tone at per-patch SNR \(\gamma = kP/(2\sigma^2) = 1\) at equal noise and signal RMS, whereas the full 512-sample context sees \(8\gamma\), forcing the model to learn cross-patch pooling before it can denoise. Target noise also adds gradient variance under plain SGD; separating the two would require adding noise to the context or target alone.</d-footnote>

{% include figure.liquid path="assets/img/2027-04-30-disambiguating-freq-bias-in-tsfm/snr.png" class="img-fluid" alt="Clean and noisy probe learning curves with Wiener references, plus time to approach each reference across four noise doses." %}

_Figure 3. Noise changes both the learned end state and the approach to it. Solid curves show the Transformer and dashed lines show the Wiener reference. **(a)** Clean context to clean target. **(b)** Noisy context to clean target. The zero-noise reference is omitted from the logarithmic axes. **(c)** Mean time to clean-probe $$\Delta k\leq\Delta k_{\mathrm{ref}}+0.2$$; faint points show individual seeds and all 96 band–run measurements reach the criterion._

Instead of equal power across frequency bands, real corpora have one broadband noise floor sitting underneath an uneven red spectrum. What happens when we hold noise fixed and restore the $$128\times$$ power ladder? To test this while still controlling for frequency position, we train two mirrored corpora at a single white-noise variance calibrated so the weakest band has per-patch SNR $$\gamma = 1$$. The **red** arm places loud tones at low frequencies, while the **anti-red** arm reverses the assignment and places loud tones at high frequencies.

Stepping through Figure 4 makes both mechanisms visible at once. In panel (a), the dashed Wiener floor drops monotonically with band power, from **0.11** at the weakest level to **0.001** at the loudest. Even a fully converged linear forecaster on a red corpus therefore acts as a low-pass filter dictated purely by data power and noise. At the same time, the red and anti-red Transformer curves sit almost directly on top of each other (differing by at most **0.02** in final clean $$\Delta k$$, with a residual frequency correlation of **0.036**), confirming that frequency position plays no role. Turning to panel (b), the excess error above the reference ($$\Delta k - \Delta k_{\mathrm{ref}}$$) also falls steeply with band power, from **0.54** (red) and **0.52** (anti-red) at the weakest level down to **0.02** at the loudest. At 32k steps, weak bands therefore carry both a higher shrinkage floor and a much larger unfinished gap.

{% include figure.liquid path="assets/img/2027-04-30-disambiguating-freq-bias-in-tsfm/snr-power.png" class="img-fluid" alt="Final clean-context error and excess error over the Wiener reference across eight power levels for red and anti-red assignments." %}

_Figure 4. At fixed noise, band power sets both the linear shrinkage floor and the Transformer's unfinished gap. **(a)** Final clean-context $$\Delta k$$ for red and anti-red, with the level-matched Wiener reference. **(b)** Excess error over the reference, $$\Delta k - \Delta k_{\mathrm{ref}}$$. Each Transformer mean pools four bands and three seeds; red and anti-red differ by at most 0.02._

Put together, steep red spectra and broadband noise impose a double penalty on high-frequency bands, raising their shrinkage floor while stretching their approach to it. How steep are those ladders in real forecasting corpora? Directly retraining production TSFMs from scratch to track band-wise trajectories lies outside our controlled study, so we run a descriptive check on Electricity, Traffic, Solar, and M4 Hourly from the Monash archive.<d-cite key="godahewa2021monash"></d-cite> In Figure 5a, all four exhibit clear red-spectrum decay on our 64-sample patch grid. Panel (b) quantifies the per-series strongest-to-weakest band power ratio across 32 bands, and every median sits well above our $$128\times$$ synthetic ladder, ranging from **497** in Traffic and **1,774** in Electricity to **32,148** in Solar and **42,783** in M4 Hourly. Under spectra that steep, weak high-frequency bands could remain stranded on the slow tail of their schedule even under large pretraining budgets.

{% include figure.liquid path="assets/img/2027-04-30-disambiguating-freq-bias-in-tsfm/real-spectrum.png" class="img-fluid" alt="Average patch-grid spectra and per-series strongest-to-weakest band power ratios for four Monash datasets." %}

_Figure 5. Red-spectrum range varies substantially across four Monash datasets. We sampled 64 series per dataset and up to 32 non-overlapping, complete, nonconstant 512-sample windows per series. **(a)** Hann-windowed periodograms are power-normalized within each window, grouped into 32 unit-width bands spanning $$0<b\leq32$$ cycles per 64-sample patch, and averaged per series, then across series. **(b)** Each point is the strongest-to-weakest band power ratio for one series; black dashes show medians and the dashed line marks a ratio of 128. Each M4 series contributes one window, so its ratio comes from a single periodogram._

## Manipulating Latent Dynamics Reproduces Map-Level Spectral Bias

We now turn to the complexity of the **target forecasting map** from history to future. Classical spectral bias predicts that neural networks fit lower-frequency components of a target function before higher-frequency ones.<d-footnote>Spectral analysis of a function does not require a Fourier basis; orthogonal polynomials, for example, can play an analogous role, though prior spectral-bias work favors Fourier bases for their orthogonality and analytical convenience. Unlike theoretical studies that perform an explicit Fourier decomposition of the learned function, we use held-out forecasting error on signals of controlled map complexity as a practical proxy.</d-footnote> To see whether that same behavior appears in our fixed next-patch Transformer, we need a way to tweak the complexity of the forecasting rule while keeping the signal-domain confounders from the previous two sections under control.

The key idea is that an **observed signal** and the **implications it carries** can be separated. Think of describing an event in English, where _"the sun rises in the east"_ and _"the sun rises in the west"_ differ by a single word on the surface yet carry completely different implications. In time-series signals, **modulation** achieves an analogous separation, using a base oscillation (the **carrier frequency**) to convey an underlying latent rule. Because the power-allocation experiment showed that any shift in signal power immediately dominates the learning schedule, we encode the latent rule into the **phase** through **phase modulation**, whose constant envelope keeps total signal power fixed even as we vary the underlying dynamics.<d-footnote>While phase modulation keeps total signal power constant, it does not confine energy strictly to the carrier; weak harmonics and a DC component can remain. Figure 6 quantifies their total off-carrier power in a one-carrier diagnostic.</d-footnote>

To make the latent rule itself as simple and controllable as possible, we use a **circle map** to drive each oscillator's phase:

$$
x_i(t)=A_i\cos\theta_i(t),\qquad
\theta_i(t+1)=\theta_i(t)+\omega_i+
\sum_{j=1}^{m}\gamma_j\sin(j\theta_i(t)+\phi_j).
$$

Each training and probe window sums three such oscillators at carriers $$b=2.5,4.5,6.5$$ (with 512-sample context and 16-sample patches) and independent initial phases per window; probes reuse the same map parameters with a different generator seed. Each oscillator has a single scalar phase state $$\theta_i(t)$$, and the harmonic order $$m$$ directly controls the Fourier spectrum of the latent phase transition. At $$m=0$$, the rule is a pure linear rotation; at $$m=1,2,3$$, we add higher nonlinear harmonics while holding total power and RMS phase modulation fixed (with paired initialization and batch order across map orders within each seed).

<div>
  <iframe
    src="{{ 'assets/html/2027-04-30-disambiguating-freq-bias-in-tsfm/phase-map.html' | relative_url }}"
    title="Interactive circle-map phase-modulation explorer"
    frameborder="0"
    scrolling="no"
    loading="lazy"
    height="280px"
    width="100%"
  ></iframe>
</div>

Before looking at the learning curves, it is worth pausing on one conceptual caveat. There is no single universal measure of "map complexity." Using harmonic order $$m$$ gives us a clean, interpretable knob, though not an absolute scale. Whether a single high-frequency latent harmonic is inherently more complex than a superposition of many low-frequency ones is not obvious. Our goal here is simply to turn a well-defined latent spectral knob and check whether the learning trajectory responds in the direction classical spectral bias predicts.

Figure 6 illustrates what this knob actually changes on a single carrier ($$b=2.5$$). On the surface in panel (a), the waveforms across $$m=0,1,2,3$$ look nearly indistinguishable. Under the hood in panel (b), the derivative of the latent phase transition grows progressively more wrinkled as higher harmonics enter. Crucially, panel (c) shows that total off-carrier power stays under 1% at every order and actually _decreases_ across the modulated arms (0.64%, 0.47%, 0.21%), so higher $$m$$ does not mean a broader observed signal spectrum.

{% include figure.liquid path="assets/img/2027-04-30-disambiguating-freq-bias-in-tsfm/map-instrument.png" class="img-fluid" alt="Waveforms, phase-map derivatives, and off-carrier power for four latent map orders." %}

_Figure 6. The map-order intervention illustrated for one training carrier at $$b=2.5$$. **(a)** First 64 waveform samples, vertically offset by map order. **(b)** Derivative of the latent phase transition. **(c)** Off-carrier power from Hann-windowed 16,384-sample records. It is under 1% at every map order and decreases across the modulated arms (0.64%, 0.47%, 0.21%), so higher latent order does not imply greater observed spectral spread in this diagnostic. Training sums three widely spaced carriers at 2.5, 4.5, and 6.5 cycles per patch._

Because these small off-carrier components make single-tone coefficients incomplete, we evaluate the full predicted waveform using target-power-normalized MSE and variance explained. Walking through Figure 7 from left to right shows a consistent slowdown with latent order. In panel (a), all four arms continue improving through 32k steps, yet separate cleanly by $$m$$. In panel (b), threshold times on the 128-step checkpoint grid separate the endpoints clearly. At normalized MSE $$\leq 0.02$$, the pure rotation ($$m=0$$) finishes in **384–512 steps**, intermediate orders ($$m=1,2$$) overlap at **512–640 steps**, and the highest order ($$m=3$$) takes **768 steps**. That is roughly a twofold spread in learning time, compared with the hundredfold range across the power ladder. Turning to panel (c), final error separates all four orders monotonically, with variance explained dropping from **0.9997** at $$m=0$$ to **0.9994**, **0.9989**, and **0.9964** at $$m=1,2,3$$ across tightly clustered seeds. Paired with Figure 6c, this ordering is telling. Among the modulated maps, $$m=3$$ carries the _least_ off-carrier power, yet learns slowest and ends with the highest error, running opposite to the observed spectral spread.

{% include figure.liquid path="assets/img/2027-04-30-disambiguating-freq-bias-in-tsfm/map.png" class="img-fluid" alt="Learning curves, threshold times, and final errors as latent phase-map order increases." %}

_Figure 7. Final error separates all four latent map orders, while threshold timing most clearly separates the endpoints. **(a)** Held-out normalized MSE; faint curves show seeds and solid curves show means. **(b)** Time to three thresholds on the 128-step checkpoint grid. **(c)** Final normalized MSE. Small marks show seeds and black dashes show means._

Phase modulation remains an imperfect isolation device. While the latent transition grows strictly more complex with $$m$$, the observable forecasting map composes phase inference, the latent transition, and a cosine readout, and nonuniform phase density introduces small DC offsets (see Appendix). Even with those caveats, turning this second axis reproduces the qualitative slowdown predicted by classical spectral bias without touching the model architecture or training recipe.

## Closing Thoughts

Across three controlled experiments with the model and training recipe held fixed, manipulating only band power, broadband noise, and latent harmonic order in the data-generating process was enough to produce distinct spectral error profiles. That brings us back to the two ends of the diagonal from the Introduction. **Input signal frequency** and **target map frequency** are different objects, and an end-state deficit in the signal domain can reflect finite-budget optimization or SNR-dependent shrinkage learned from data, both of which are distinct from map-level spectral bias.

Beyond terminology, these trajectories highlight how strongly training data shapes both learning dynamics and fixed-budget end-state behavior. In language modeling, synthetic examples, data curation, mixture design, and curricula all shape what a model learns and how quickly it learns it.<d-cite key="gunasekar2023textbooks,wang2023selfinstruct,xie2023doremi,li2024datacomplm,fan2023irreducible"></d-cite> Time-series modeling shows a similar interest in synthetic pretraining, augmentation, and cross-domain synthetic representation learning.<d-cite key="dooley2023forecastpfn,ansari2024chronos,fu2024synthetic"></d-cite> Our controlled experiments illustrate why these choices matter: spectral properties of the data govern both the optimization clock and the learned end state.

Several open questions remain. Measuring band-wise SNR and convergence in real-world corpora is still needed to test whether production TSFMs are genuinely schedule-limited at high frequencies. If they are, an intriguing direction for future work is whether spectrally balanced synthetic pretraining or frequency-aware curricula can help models cross those slow schedules before seeing real data. Until then, the next time a forecaster struggles with fast oscillations, the most useful question isn't whether it has a "frequency bias" but _which_ frequency we are measuring, and _when_ in training we are looking.

## Appendix

### Architecture and optimization

All studies use a patched Transformer with a simple GLU patch encoder, a two-layer decoder-only Transformer backbone (four attention heads, RoPE, and RMS normalization), and a linear patch predictor. The context contains 512 samples; the signal-domain studies use patch size $$k=64$$, hidden dimension 128, batch size 256, and learning rate 0.04, while the latent-map study uses $$k=16$$, hidden dimension 64, batch size 128, and learning rate 0.01. Models are trained with next-patch MSE loss for 32,768 (32k) plain SGD steps, using three seeds and checkpoints every 128 steps. Each training corpus contains 4,096 windows; probes contain 512 held-out windows.

### Signal generation and coefficient recovery

Signal tones start on the grid $$b=0.5,1.5,\ldots,31.5$$ cycles per patch and receive independent jitter in $$[-0.25,0.25]$$. Total signal power is 0.5. In the power study, relative band weights follow $$1,2,4,\ldots,128$$ and are randomly permuted across tones in each seed. All 32 tones have independent phases and no observation noise.

The noise-dose study assigns equal power to every tone and uses noise/signal RMS ratios $$0,0.25,0.5,1$$. Training noise is independently sampled for each context and target. The fixed-noise red/anti-red control reuses the power ladder with $$\sigma=0.125$$ in both arms, calibrated to give the weakest level per-patch SNR $$\gamma=1$$.

For each noise arm, the Wiener reference is the optimal zero-mean linear predictor under independent white noise on context $$\tilde{x}$$ and target $$\tilde{y}$$,

$$
W_\sigma
=\arg\min_W \mathbb{E}\left[\lVert W^\top\tilde{x}-\tilde{y}\rVert_2^2\right]
=(C_{xx}+\sigma^2I)^{-1}C_{xy}.
$$

We compute this full 512-to-64 linear system numerically from the raw second moments of the same 4,096 clean training windows by adding $$\sigma^2I$$ to the context covariance (using a pseudoinverse for the zero-noise arm). In a scalar per-band picture with band power $$P_b$$, patch size $$k$$, per-patch SNR $$\gamma_b=kP_b/(2\sigma^2)$$, and $$N=L/k=8$$ context patches available for coherent estimation, the clean-probe Wiener shrinkage factor is approximately

$$
s_b\approx\frac{N\gamma_b}{1+N\gamma_b},
\qquad
\Delta k_{\mathrm{ref},b}\approx 1-s_b.
$$

Noisy probes are regenerated with the same seed used during model evaluation. Figure 3c uses a common margin of 0.2 so every band–run measurement reaches the criterion within the training budget.

A 64-sample patch has exactly enough real degrees of freedom to recover 32 complex tone coefficients. We jointly invert the full cosine/sine basis and compute

$$
\Delta k_b=\frac{|Z_{\mathrm{pred},b}-Z_{\mathrm{target},b}|}{|Z_{\mathrm{target},b}|}.
$$

Clean probes contain clean context and clean target; noisy probes add noise only to the context while retaining a clean target. All threshold times are first-hitting times on the 128-step checkpoint grid. In the power study, excluding the loudest level, which reaches $$\Delta k\leq0.5$$ by the first checkpoint, changes the fitted exponent from 1.083 to 1.078.

### Latent phase maps

The latent-map study uses carriers $$b=2.5,4.5,6.5$$ cycles per patch and modulation scale $$\beta=0.1$$. For $$m>0$$, every active harmonic has

$$
\gamma_j=\beta\sqrt{\frac{2}{m}},\qquad j=1,\ldots,m,
$$

which fixes RMS phase modulation across map orders. Harmonic phases are shared between training and probe corpora. Each window is RMS-normalized to power 0.5, and the generator asserts positive phase advance to prevent locking. The recurrence is evaluated in float64 before casting observations to float32.

Normalized MSE in Figure 7 is waveform MSE divided by target power 0.5. Variance explained is computed against the variance of each held-out target patch. Figure 6 is a separate one-carrier diagnostic at $$b=2.5$$. Off-carrier power excludes nine FFT bins centered on the realized fundamental of the Hann-windowed record. For the modulated maps, nonuniform phase density also induces DC components approximately 29–39 dB below the carrier.
