---
layout: distill
title: Hurdles in inference optimization for tabular foundation models. Solve them using first principles.
description: Tabular foundation models such as TabICL infer on a new table in a single forward pass, so their deployment speed is the speed of that pass on a GPU. We measure which hardware regime (compute-bound, memory-bound or overhead-bound) different table shapes fall into, and discuss which optimizations help in each regime and which backfire.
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
  - name: A forward pass of TabICL
  - name: We measure the ceiling of the GPU first
  - name: Small and narrow tables
  - name: Wide tables
  - name: Tall tables
  - name: How does rounding off values affect accuracy?
  - name: Conclusion
---

*Some tricks worked, some made things worse. We started on a journey to make tabular foundation models fast. Replacing GeLU with ReLU in TabICL <d-cite key="qu2025tabicl"></d-cite> made one kernel 6% faster. But why? Arithmetic is supposed to be free compared with matrix multiplication. Were we aiming at the wrong bottlenecks?*

Usually a model must be trained on your table before making any predictions on it. Gradient boosting trees spend a few minutes learning your table, creating compressed memory as forests of splits, and then answer based on it instantly. Tabular foundation models, on the other hand, are trained on synthetic data but infer on real data. They understand your real data in the forward pass itself (in-context learning). This means that at deployment, inference speed is determined by the cost of the forward pass on a GPU.

Naturally, one wants to optimize the forward pass on GPUs so that you get the fastest prediction without losing the model's accuracy. To do so, we started on the voyage of writing better kernels. We added different tricks you learn from tweets, arXiv and other works; some made things worse.

This happened because the problem was not in the kernels but in the input table shapes. Different table shapes introduce different problems on a GPU. Tables are two-dimensional, and each dimension introduces its own nuance. For example, the time complexity of TabICLv2 <d-cite key="qu2026tabiclv2"></d-cite> grows as $$O(n^2 + nw^2)$$ where $$n$$ is the number of rows and $$w$$ is the number of columns. TabPFN has time complexity $$O(wn^2 + nw^2)$$.

From the first-principles view proposed by Horace He <d-cite key="he2022brrr"></d-cite>, a GPU workload can be either compute-bound, memory-bound or overhead-bound. Consider a scenario where you want to get somewhere as fast as you can by driving a vehicle. You can drive your vehicle up to its maximum speed (compute-bound), but a narrow road creates traffic (memory-bound), while waiting at traffic lights and parking are other overheads.

Based on this we observed that generally tall tables (tables with many rows) are compute-bound, wide tables are memory-bound and small, narrow tables are overhead-bound.

<div class="only-light">
{% include figure.liquid path="assets/img/2027-04-30-first-principles-tfm-inference/regime_map.png" class="img-fluid" caption="Regime figure. Compute utilization based on labelled rows and feature columns." %}
</div>
<div class="only-dark">
{% include figure.liquid path="assets/img/2027-04-30-first-principles-tfm-inference/regime_map-dark.png" class="img-fluid" caption="Regime figure. Compute utilization based on labelled rows and feature columns." %}
</div>

## A forward pass of TabICL

Consider a table of $$n$$ rows and $$w$$ feature columns.

TabICL's forward pass has three stages: feature embedding, row interaction, and in-context learning.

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

**Feature embedding:** Each cell is embedded into a 128-length vector. Then, for each column, a multi-head attention block (M) is applied to the labelled rows, and in series another multi-head attention block (V) is applied to the labelled and unlabelled rows together.

<div class="only-light">
{% include figure.liquid path="assets/img/2027-04-30-first-principles-tfm-inference/stage2.png" class="img-fluid" %}
</div>
<div class="only-dark">
{% include figure.liquid path="assets/img/2027-04-30-first-principles-tfm-inference/stage2-dark.png" class="img-fluid" %}
</div>

**Row interaction:** Then 4 learnable tokens are added to each row. Four attention layers are applied across columns, including the learnable tokens, to learn inter-feature interactions. Only the learnable tokens are kept for each row and concatenated, making a $$4 \times 128$$ vector and dropping the rest. Hence each row is represented with a 512-length vector.

<div class="only-light">
{% include figure.liquid path="assets/img/2027-04-30-first-principles-tfm-inference/stage3.png" class="img-fluid" %}
</div>
<div class="only-dark">
{% include figure.liquid path="assets/img/2027-04-30-first-principles-tfm-inference/stage3-dark.png" class="img-fluid" %}
</div>

**In-context learning:** After this, labels are added to each row, and 12 masked attention layers are applied, followed by an MLP layer that returns the output probabilities.

Based on this architecture we can see that rows and columns will affect GPUs differently. To measure this we need a ruler.

## We measure the ceiling of the GPU first

To know the maximum speed of the car and the behavior of traffic on the road, we find the roofline <d-cite key="williams2009roofline"></d-cite> plot of our GPU.

Using this reference, you can relate other kernels to it and find where things throttle.

GPUs have tensor cores, a special unit for matrix multiplication. Create a roofline plot for your tensor performance. I used an RTX PRO 4000 Blackwell, which has 70 streaming multiprocessors.

First you launch the tensor instructions by keeping every operand in registers (to avoid any extra data movement and memory issues) and enforce the GPU at its maximum power. I got 174 TFLOP/s at ~1.82 GHz for my GPU, against a maximum clock of ~3.1 GHz (`nvidia-smi --query-gpu=clocks.max.sm --format=csv`).

After this we run a real kernel using cuBLAS (a library with hand-tuned, best-in-class kernels for matrix multiplication), first with all-zero values and then with random values. You will observe a droop in TFLOP/s (this happens because more transistor switching requires more power <d-cite key="he2024predictable"></d-cite>); mine went from 123 to 88 TFLOP/s. The clock decreases from 1780 MHz with zeros to 1300 MHz with the random data.

<div class="only-light">
{% include figure.liquid path="assets/img/2027-04-30-first-principles-tfm-inference/roofline.png" class="img-fluid" caption="Roofline plot for RTX PRO 4000 Blackwell." %}
</div>
<div class="only-dark">
{% include figure.liquid path="assets/img/2027-04-30-first-principles-tfm-inference/roofline-dark.png" class="img-fluid" caption="Roofline plot for RTX PRO 4000 Blackwell." %}
</div>

Now every kernel you write will be a dot under the roof.

## Small and narrow tables

<div class="only-light">
{% include figure.liquid path="assets/img/2027-04-30-first-principles-tfm-inference/narrow.png" class="img-fluid" %}
</div>
<div class="only-dark">
{% include figure.liquid path="assets/img/2027-04-30-first-principles-tfm-inference/narrow-dark.png" class="img-fluid" %}
</div>

Following the analogy, small, flat cars can run fast and swift on roads. Similarly, small and narrow tables are neither memory-bound nor compute-bound because there is little data in them. When measured on TabICL for a (1024 rows $$\times$$ 8 features) table on our GPU, compute accounted for about 17% of kernel time, memory about 43%, and 39% of the time went to latency.

However, they still need to wait at traffic lights. About a quarter of the time the GPU sat idle waiting for other CPU tasks.

To optimize this scenario, you need to improve the scheduling (the traffic lights). To do so, you can either remove several traffic lights or sync them together so that you do not have to stop at every crossing. Removing the manager sync or fusing small kernels into one can be considered the former. Using [CUDA Graphs](https://developer.nvidia.com/blog/cuda-graphs/) <d-cite key="gray2019cudagraphs"></d-cite>, which launch your kernels at once, can be considered the latter.

## Wide tables

<div class="only-light">
{% include figure.liquid path="assets/img/2027-04-30-first-principles-tfm-inference/wide.png" class="img-fluid" %}
</div>
<div class="only-dark">
{% include figure.liquid path="assets/img/2027-04-30-first-principles-tfm-inference/wide-dark.png" class="img-fluid" %}
</div>

Wide cars take more space on the road, which increases traffic, hence memory-bound. We measured a 1024 rows $$\times$$ 100 features table on TabICL and found that 73% of kernel time was memory-bound. The element-wise reads of the entire rows $$\times$$ features $$\times$$ 128 activation tensor for arithmetic tasks like LayerNorm in stage 1, RoPE in stage 2, and LayerNorm in stage 3 run at 100% memory bandwidth without L2 cache reuse. These arithmetic tasks are cheap but are memory-throttled (i.e., they need to cover less distance but are traffic-bound).

Fusing cheap arithmetic operations into other tasks to avoid multiple memory reads works best in this type of scenario. Folding LayerNorm into the following projection and RoPE into the QKV epilogue removes multiple memory reads.

## Tall tables

<div class="only-light">
{% include figure.liquid path="assets/img/2027-04-30-first-principles-tfm-inference/tall.png" class="img-fluid" %}
</div>
<div class="only-dark">
{% include figure.liquid path="assets/img/2027-04-30-first-principles-tfm-inference/tall-dark.png" class="img-fluid" %}
</div>

A bus requires less road width but is slow due to its weight. Similarly, a tall table requires lots of operations to complete, hence is slow. Remember that the time complexity is proportional to $$n^2$$. We measured TabICL on a 32,768 rows $$\times$$ 8 features table and observed that 64% of the forward pass was compute-bound. 60% of the entire forward pass ran utilizing 84% of the CUDA cores and tensor cores each. In wide tables most of the throttle came from cheap arithmetic (CUDA-core tasks), while here attention requires boosting.

To optimize, you need to make your bus engine better. One way to do this is to do less work using a KV cache <d-cite key="pope2023scaling"></d-cite>, where you store the K and V tensors in a cache because they are needed multiple times.

FlashAttention <d-cite key="dao2022flashattention"></d-cite> is another way to optimize, by avoiding repeated input-output by tiling the matrix multiplication and fusing softmax so the attention matrix is not written to global memory at each step.

We observed something absurd here. At the start we said that replacing GeLU with ReLU made one kernel 6% faster. This shouldn't happen, because CUDA-core tasks run in parallel with tensor-core tasks, and since the tensor-core tasks are the whole burden, the CUDA-core tasks should hide inside them. Then why did removing some cheap arithmetic make the kernel faster?

To understand this we did some microbenchmarking. We ran multiply-and-accumulate on CUDA cores in parallel with matrix multiplication on tensor cores, which made the kernel ~2$$\times$$ slower than the matrix-multiplication-only kernel. Running the exp function (`MUFU.EX2`) in parallel with matrix multiplication did not change the speed. Then we glued multiply-and-accumulate together with exp (GELU-like) and ran it with matrix multiplication again, which made the kernel ~2$$\times$$ slower.

`MUFU.EX2` has a different pipeline to run on and therefore does not hinder tensor cores. For multiply-and-accumulate, either they share the same pipeline (not confirmed, as there is no official documentation for this) or the synchronization of multiply-and-accumulate hinders tensor cycles.

This is opposite to the FlashAttention-4 <d-cite key="zadouri2026flashattention4"></d-cite> optimization, where they deliberately compute softmax's exp as a Horner-method polynomial on CUDA cores for about 20--25% of entries, instead of running them on the side pipeline. They did this on datacenter Blackwell (B200/GB200), which has asynchronous matrix multiply-and-accumulate, therefore it works there. Cheap arithmetic is not cheap for cards with no asynchronous matrix multiply-and-accumulate operations.

Another optimization is to lower the precision by rounding off the values to the extent accuracy allows.

## How does rounding off values affect accuracy?

Rounding off is like jettisoning cargo from your vehicle so that you can increase your speed, but this comes at a cost.

Lowering the precision of each stage of TabICL independently from fp64 to fp16 introduced final logit errors of 0.056, 0.203 and 0.018, which makes it look harmless. But when the errors from stage 1 and stage 2 were fed into stage 3 running at the original precision (fp64), the error was amplified for some of the predictions. We also observed that these errors amplify more on low-feature tables than on high-feature tables, as you can see in the chart below.

<div class="only-light">
{% include figure.liquid path="assets/img/2027-04-30-first-principles-tfm-inference/amplification.png" class="img-fluid" %}
</div>
<div class="only-dark">
{% include figure.liquid path="assets/img/2027-04-30-first-principles-tfm-inference/amplification-dark.png" class="img-fluid" %}
</div>

Precision also depends on the operands: for a row, the same query multiplies every key. So rounding only the query injects one shared, rank-1 perturbation across the keys, but this error gets absorbed by softmax, being shift-invariant. However, rounding the keys introduces an independent per-key perturbation, which is not absorbed by softmax. We also found that stage 1 of TabICL was sharper compared to the other stages, as its key-error to query-error ratio was ~8--11$$\times$$ across all feature sizes, while the other stages had lower ratios.

Also, quantization requires alignment between the errors of training rows and test rows. The one published attempt, Kübler et al. (2026) <d-cite key="kuebler2026attentionquant"></d-cite>, finds that the target that matters is the attention, not the weights or the KV cache as in LLMs, and that FP8 attention quantization reaches "no relevant accuracy loss" on TabPFN-v3 and TabICLv2, but only after aligning the quantization error between the test rows and the training rows, without which "the accuracy drops drastically."

| Width | Train rows only | Test rows only | Both | Train + Test if additive |
|-------|-----------------|----------------|--------|--------------------------|
| f8    | 0.0071 | 0.0126 | 0.0145 | 0.0197 |
| f32   | 0.0040 | 0.0082 | 0.0081 | 0.0123 |
| f100  | 0.0019 | 0.0038 | 0.0042 | 0.0057 |

This table shows that rounding the test rows hurts more than rounding the training rows. When both are rounded, the errors are not additive.

## Conclusion

If you want to speed up tabular foundation models, the important thing to understand is that the bottlenecks have to be figured out based on the shape of the tables. Often, I see researchers and other folks interested in speeding up their PyTorch code try things out blindly without an understanding of what regime they are in.

Different table shapes are in different regimes and require different ways to optimize.

<div class="only-light">
{% include figure.liquid path="assets/img/2027-04-30-first-principles-tfm-inference/conclusion.png" class="img-fluid" %}
</div>
<div class="only-dark">
{% include figure.liquid path="assets/img/2027-04-30-first-principles-tfm-inference/conclusion-dark.png" class="img-fluid" %}
</div>
