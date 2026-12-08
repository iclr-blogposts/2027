---
layout: distill
title: "Hurdles in inference optimization for tabular foundation models."
description: "Like us, If you are also puzzled by the slowness of tabular foundation models then this blog is for you. We measure which hardware regime (compute-bound, memory-bound or overhead-bound) different table shapes fall into, and discuss which optimizations help in each regime using first principles."
date: 2027-04-30
future: true
htmlwidgets: true

# anonymize when submitting
authors:
  - name: Anonymous

# do not fill this in until your post is accepted and you're publishing your camera-ready post!
# authors: ...

# must be the exact same name as your blogpost
bibliography: 2027-04-30-first-principles-tfm-inference.bib

# Add a table of contents to your post.
#   - make sure that TOC names match the actual section names
#     for hyperlinks within the post to work correctly.
toc:
  - name: "A forward pass of TabICL"
  - name: "We measure the ceiling of the GPU first"
  - name: "Small & Narrow tables"
  - name: "Wide Tables"
  - name: "Tall Tables"
  - name: "How rounding-off values effect accuracy?"
  - name: "Conclusion"
# figure captions: the distill template fixes them to dark grey; make them light grey in dark mode
_styles: >
  html[data-theme="dark"] d-article figcaption {
    color: rgba(255, 255, 255, 0.6);
  }
---

*If you are also puzzled by the slowness of tabular foundation models then this blog is for you. We started dissecting the inference of Tabular foundation models and explored if the first principle approach can yield any benefits. We realized that Some tricks worked, some made things worse. Replacing GeLU with ReLU in TabICL <d-cite key="qu2025tabicl"></d-cite> made one kernel 6% faster. But why? Cheap arithmetic is supposed to run free against matrix multiplication. Were we aiming at the wrong bottlenecks?*

Usually a model must be trained on your table before making any predictions on it. Gradient boosting trees spend a few minutes learning your table, creating compressed memory as forests of splits, then answers based on it instantly. On the other hand, tabular foundation models are trained on synthetic data, but infer on real data. It understands your real data in the forward pass itself (in-context learning). This means that at deployment, inference speed is determined by the cost of forward pass on a GPU.

Naturally, one wants to optimize the forward pass on GPUs such that you get the fastest prediction without loosing model's accuracy. To do so, we start with the voyage of writing better kernels. We added different tricks that you learn from tweets, arXiv, and some works; some made things worse.

This happened because the problem was not in the kernels, but in the input table shapes. Different table shapes introduce different problems on the GPU. Tables are two dimensional, and they both introduce their own nuance like TabICL's <d-cite key="qu2026tabiclv2"></d-cite> time complexity grows as $$O(n^2 + nw^2)$$ where $$n$$ is number of rows and $$w$$ is number of columns. TabPFN <d-cite key="hollmann2025tabpfnv2"></d-cite> has a time complexity of $$O(wn^2 + nw^2)$$

From first principle thinking as proposed by Horace He <d-cite key="he2022brrr"></d-cite> GPUs can be either compute-bound, memory bound or overhead. Consider a scenario in which you want to get as fast as you can driving a vehicle. You can drive your vehicle to its maximum speed (compute-bound), but narrow roads create traffic in movement (memory-bound), while waiting on traffic lights and parking are other overhead.

Based on this, we observed that generally tall tables (tables with many rows) are compute-bound, wide tables are memory bound, and small,narrow tables are over-head bound

<div class="only-light">
{% include figure.liquid path="assets/img/2027-04-30-first-principles-tfm-inference/regime_map.png" class="img-fluid" caption="Regime figure. Compute utilization based on labelled rows and feature columns." %}
</div>
<div class="only-dark">
{% include figure.liquid path="assets/img/2027-04-30-first-principles-tfm-inference/regime_map-dark.png" class="img-fluid" caption="Regime figure. Compute utilization based on labelled rows and feature columns." %}
</div>

## A forward pass of TabICL

Consider a table of $$n$$ rows and $$w$$ feature columns.

TabICL's <d-cite key="qu2026tabiclv2"></d-cite> forward pass has three stages - feature embedding, row interaction, and in context learning.

<div class="only-light">
{% include figure.liquid path="assets/img/2027-04-30-first-principles-tfm-inference/stage1.png" class="img-fluid" %}
</div>
<div class="only-dark">
{% include figure.liquid path="assets/img/2027-04-30-first-principles-tfm-inference/stage1-dark.png" class="img-fluid" %}
</div>

$$
\begin{aligned}
U &= \operatorname{Lin}(c) \in \mathbb{R}^{n \times 128} \\
M &= \operatorname{MAB}_1(V_I, U_{\text{train}}, U_{\text{train}}) \in \mathbb{R}^{k \times 128} \\
V &= \operatorname{MAB}_2(U, M, M) \in \mathbb{R}^{n \times 128} \\
W, B &= \operatorname{Lin}(V) \in \mathbb{R}^{n \times 128}
\end{aligned}
$$

MAB denotes a multihead attention block.

**Feature embedding:** Each cell is embedded into a 128 length vector. Then for each column, a multi-head attention block (M) is applied for the labeled rows, then in series another multi-head attention (V) is applied on labeled and unlabeled rows altogether. This stage has a time complexity of $$O(nwk)$$

<div class="only-light">
{% include figure.liquid path="assets/img/2027-04-30-first-principles-tfm-inference/stage2.png" class="img-fluid" %}
</div>
<div class="only-dark">
{% include figure.liquid path="assets/img/2027-04-30-first-principles-tfm-inference/stage2-dark.png" class="img-fluid" %}
</div>

**Row interaction:** Then 4 learnable tokens are added to each row. Then 3 attentions are applied across columns including the learnable tokens to learn inter feature interactions. Then only the learnable tokens are kept for each row and concatenated, making a $$4 \times 128$$ vector, dropping rest. Hence, each row is represented with a 512 length vector. This stage costs $$O(nw^2)$$

<div class="only-light">
{% include figure.liquid path="assets/img/2027-04-30-first-principles-tfm-inference/stage3.png" class="img-fluid" %}
</div>
<div class="only-dark">
{% include figure.liquid path="assets/img/2027-04-30-first-principles-tfm-inference/stage3-dark.png" class="img-fluid" %}
</div>

**In-context Learning:** After this, labels are added on each training rows, and 12 transformer block is applied followed by an MLP layer to return the output's probability. This stage add time complexity of $$O(n^2)$$

Based on this architecture, we can see that rows & columns will affect differently on GPUs. Other tabular foundation models have different arrangements of transformer blocks, but they also affect GPUs based on rows and columns of the input tables. To measure this, we need a ruler.

## We measure the ceiling of the GPU first

To know the maximum speed of the car and the behavior of traffic on the road, we find the roofline <d-cite key="williams2009roofline"></d-cite> plot of our GPU.In the roofline plot you put arithmetic intensity on the x-axis and FLOPs per second on the y-axis, both on log scales. The best a kernel can do is

$$P_{\max} = \min\left(P_{\text{peak}},\; I \times B\right),$$

where $$P_{\text{peak}}$$ is the peak compute rate, $$B$$ is the memory bandwidth, and $$I$$ is the arithmetic intensity. We get two lines: a slanted memory line ($$I \times B$$) and a flat compute line ($$P_{\text{peak}}$$). They meet at the ridge point, $$I^{*} = P_{\text{peak}}/B$$. A kernel with intensity below $$I^{*}$$ is memory-bound; above it, compute-bound.

Using this reference, you can make the relation with other kernels and find where things are throttled.

GPUs have tensor cores, a special unit for matrix multiplication. Create a roofline plot for your tensor performance. I used RTX PRO 4000 Blackwell which has 70 streaming multiprocessors.

First, you launch the tensors by putting every instruction into the register (to avoid any extra movement and memory issue) and enforce the GPU at its maximum power. I got 174 TFLOP/s at ~1.82 GHz for my GPU, against a maximum clock of ~3.1 GHz (`nvidia-smi --query-gpu=clocks.max.sm --format=csv`)

After this we run a real kernel using cuBLAS (a library with hand-tuned best kernels for matrix multiplication). First run with all 0 values and then with random values. You will observe a droop in TFLOP/s (this happens because more transistor switching requires more power <d-cite key="he2024predictable"></d-cite>) (mine from 123 $$\rightarrow$$ 88 TFLOP/s). The clock decreases from 1780 MHz in zeroes to 1300 MHz in the random data.

<div class="only-light">
{% include figure.liquid path="assets/img/2027-04-30-first-principles-tfm-inference/roofline.png" class="img-fluid" %}
</div>
<div class="only-dark">
{% include figure.liquid path="assets/img/2027-04-30-first-principles-tfm-inference/roofline-dark.png" class="img-fluid" %}
</div>

Now every kernel you will write will be a dot under the roof.

## Small & Narrow tables {#small-narrow-tables}

<div class="only-light">
{% include figure.liquid path="assets/img/2027-04-30-first-principles-tfm-inference/narrow.png" class="img-fluid" %}
</div>
<div class="only-dark">
{% include figure.liquid path="assets/img/2027-04-30-first-principles-tfm-inference/narrow-dark.png" class="img-fluid" %}
</div>

Following the analogy, flat and small cars can run fast and swift on roads. Similarly small & Narrow tables are neither memory bound nor compute bound due to the lesser data in it. When measured on TabICL for (1024 rows $$\times$$ 8 features) the table on our GPU, the compute charged about 17% of the kernel time, memory took about 43% with 39% of the time going in latency.

However, they still need to wait at traffic lights. About a quarter of total time the GPU sat idle waiting for other CPU tasks.

To optimize this scenario, you need to improve the scheduling ( traffic lights). To do so, you can either remove several traffic lights or sync them so that you do not have to stop at every crossing. Removing the manager sync or fusing small kernels into one can be considered as the former. Or you can use [CUDA-Graphs](https://developer.nvidia.com/blog/cuda-graphs/) <d-cite key="gray2019cudagraphs"></d-cite>, which launches your kernels at once, which can be considered as latter optimization.

## Wide Tables

<div class="only-light">
{% include figure.liquid path="assets/img/2027-04-30-first-principles-tfm-inference/wide.png" class="img-fluid" %}
</div>
<div class="only-dark">
{% include figure.liquid path="assets/img/2027-04-30-first-principles-tfm-inference/wide-dark.png" class="img-fluid" %}
</div>

Running wide cars take more space on the roads that increases traffic, hence memory bound. We measure for 1024 rows $$\times$$ 100 features table on TabICL and found that 73% of kernel time was memory bound. The element wise reading of entire rows $$\times$$ features $$\times$$ 128 activation vector for arithmetic tasks like LayerNorm in stage-1, ROPE in stage-2, and LayerNorm in stage-3 runs at 100% memory bandwidth without L2 cache reuse. These arithmetic tasks are cheap but are memory throttled (i.e they need to cover less distance but are traffic bound).

Fusion of cheap arithmetic operations into another tasks to avoid multiple memory reads works best in this type of scenario. Folding LayerNorm into the following projection and ROPE into the QKV epilogue removes multiple memory reads.

## Tall Tables

<div class="only-light">
{% include figure.liquid path="assets/img/2027-04-30-first-principles-tfm-inference/tall.png" class="img-fluid" %}
</div>
<div class="only-dark">
{% include figure.liquid path="assets/img/2027-04-30-first-principles-tfm-inference/tall-dark.png" class="img-fluid" %}
</div>

A bus requires less width of the road, but is slow due to its weight. Similarly a tall table requires many operations to get completed and hence is slow. Recall that the time complexity was $$\propto n^2$$. We measured in TabICL for the 32,768 rows $$\times$$ 8 features table and observed that 64% of the forward pass was compute-bound. 60% of the entire forward pass ran, utilizing 84% of CUDA cores and tensor cores each. In wide tables most of the throttle came from cheap arithmetic (CUDA tasks) while here attention requires boosting.

To optimize, you need to improve your bus engine. One way to do this is to do less work using KV cache <d-cite key="pope2023scaling"></d-cite> where you store KV tensors in the cache due to its multiple time requirement. For tabular foundation models, the labeled(context) rows are required repeatedly, hence they can be cached.

FlashAttention <d-cite key="dao2022flashattention"></d-cite> is another way to optimize, by avoiding multiple input-output by tiling matrix multiplication and fusing softmax to avoid writing the matrix to global memory at each step of multiplication in attention.

We observed something absurd here. You know, at the beginning we said that replacing Gelu with ReLU made a kernel 6% faster. This should not happen because CUDA tasks are running in parallel with tensor tasks, and since tensor tasks are the whole burden, CUDA tasks should hide inside them. Then why did removing some cheap arithmetic make the kernel faster.

To understand this, we did some microbenching. We ran multiply-and-accumulate on CUDA in parallel with matrix multiplication on Tensor cores, which made the kernel ~2$$\times$$ slower compared to only matrix multiplication kernel. Then running exp function (`mufu.EX2`) in parallel to matrix multiplication does not change any speed. Then we glued multiply-and-accumulate with exp (GELU like) and ran with matrix multiplication again. making kernel ~2$$\times$$ slower.

`mufu.EX2` have different pipeline to run therefore does not hinder tensor cores, however, for multiply-and-accumulate task, either they share the same pipeline (not confirmed as there is no original doc for this) or synchronization of multiply-and-accumulate hinders tensor cycles.

This is opposite to FlashAttention-4 <d-cite key="zadouri2026flashattention4"></d-cite> optimization where they deliberately compute softmax's exp as Horner-method polynomial on CUDA cores for few entries, instead of running them on its side pipeline. They did this on datacenter Blackwell (B200/GB200) which has asynchronous matrix multiply-and-accumulate, therefore it works there. Cheap arithmetic is not cheap for cards with no asynchronous matrix-multiply-and-accumulate operations.

Other optimization can be to lower the precision by rounding off the values to the extent the accuracy allows.

## How rounding-off values effect accuracy?

Rounding off is like jettisoning your vehicle so that you can increase your speed, but this comes at a cost.

Lowering the precision of each stage of TabICL independently of fp64 to fp16 introduced 0.056, 0.203, and 0.018 final logit errors, which seem harmless. But when the errors from stage 1 and stage 2 were fed into stage-3 running at original precision fp64, the error was amplified for some of the predictions. We also observed that these errors amplify more in low feature tables than in high feature tables, as you can see in the chart below.

<div class="only-light">
{% include figure.liquid path="assets/img/2027-04-30-first-principles-tfm-inference/amplification.png" class="img-fluid" %}
</div>
<div class="only-dark">
{% include figure.liquid path="assets/img/2027-04-30-first-principles-tfm-inference/amplification-dark.png" class="img-fluid" %}
</div>

Precision also depends on the operands for a row, the same query multiplies every key. So, rounding only query injects one shared, rank-1 perturbation across key, but this error somewhat gets absorbed by softmax, being shift-invariant. However, rounding key introduces an independent per-key perturbation which is not absorbed by softmax. We also found that stage-1 of TabICL was sharper compared to other stages, since its key-error to query-error ratio was ~8--11$$\times$$ in all feature sizes, while other stages had a lower ratio.

In addition, quantization requires alignment between errors in training rows and in test rows. The one published attempt, Kübler et al. (2026) <d-cite key="kuebler2026attentionquant"></d-cite>, finds that the target that matters is the attention, not the weights or the KV cache as in LLMs, and that FP8 attention quantization reaches "no relevant accuracy loss" on TabPFN-v3 and TabICLv2, but only after aligning the quantization error between the test rows and the training rows, without which "the accuracy drops drastically."

| Width | Train rows only | Test rows only | Both | Train + Test if additive |
|---|---|---|---|---|
| 8 | 0.0071 | 0.0126 | 0.0145 | 0.0197 |
| 32 | 0.0040 | 0.0082 | 0.0081 | 0.0123 |
| 100 | 0.0019 | 0.0038 | 0.0042 | 0.0057 |

This table shows the maximum absolute error, when only test, only train, or both were rounded from fp64 to fp16. Rounding the test rows hurts more than rounding the training rows. When both are rounded, the errors are not additive. Even in the 32 feature, rounding Both ( 0.0081 ) produces a lower error than rounding Test rows only ( 0.0082 )

## Conclusion

If you want to speed up the tabular foundation models, an important thing to understand is the bottlenecks are to be figured out based on the shape of the tables.
Often, I see researchers and other folks interested in speeding up their PyTorch code trying things out blindly without an understanding of what regime you are in.

Different tables shapes are in different regimes, required different ways to optimize.

<div class="only-light">
{% include figure.liquid path="assets/img/2027-04-30-first-principles-tfm-inference/conclusion.png" class="img-fluid" %}
</div>
<div class="only-dark">
{% include figure.liquid path="assets/img/2027-04-30-first-principles-tfm-inference/conclusion-dark.png" class="img-fluid" %}
</div>
