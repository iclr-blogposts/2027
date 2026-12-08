---
layout: distill
title: Turning Hardware Peak FP8 FLOP/s into End-to-End Training Throughput
description: >-
  How much of a GPU's peak FP8 throughput translates into training tokens per second?
  We follow a full training step to examine how kernel fusion, model size, context parallelism, and hardware features affect that speedup.
  On eight GB200 GPUs at 4K context, Qwen3.5-27B processes 1.35 times as many tokens per second with FP8 as with BF16 when each precision is tuned separately.
date: 2027-04-30
future: true
htmlwidgets: true
authors:
  - name: Anonymous
bibliography: 2027-04-30-fp8-training-throughput.bib
toc:
  - name: Motivation
  - name: "Overview of an FP8 Training Step: The Quantization Bottleneck"
  - name: How Kernel Fusion Reduces Quantization Overhead
  - name: FP8 Attention and Context Parallelism
  - name: Speedup Scaling Law of Low-precision Training
  - name: Hardware Features That Improve FP8 Training Throughput
_styles: |
  .fp8-step { width: 100%; min-width: 0; max-width: 1200px; margin: 0 auto; }
  .fp8-step, .cp-figure { color-scheme: light dark; }
  html[data-theme="light"] :is(.fp8-step, .cp-figure) { color-scheme: light; }
  html[data-theme="dark"] :is(.fp8-step, .cp-figure) { color-scheme: dark; }
  .fp8-flow img, .cp-figure iframe { color-scheme: inherit; }
  .fp8-storage { width: 100%; max-width: 960px; margin: 0 auto; }
  .fp8-flow { overflow-x: auto; overscroll-behavior-x: contain; }
  .fp8-flow:focus-visible { outline: 2px solid #4fa9b1; outline-offset: 2px; }
  .fp8-flow img { display: block; width: 100%; max-width: none; height: auto; }
  #fp8-weight-preparation { max-width: 900px; --fp8-read-width: 1200px; }
  .fp8-figure-tools { display: flex; justify-content: space-between; align-items: baseline; gap: 1em; margin-bottom: 6px; font: inherit; font-size: 14px; }
  .fp8-figure-tools label { display: inline-flex; gap: .4em; align-items: center; margin: 0; color: var(--global-text-color); cursor: pointer; }
  .fp8-figure-tools input { margin: 0; accent-color: #007d58; }
  @media screen { .fp8-step:has(.fp8-figure-tools input:checked) .fp8-flow img { min-width: var(--fp8-read-width, 2160px); } }
  @media print { .fp8-figure-tools { display: none; } }
  .fp8-step + .fp8-step, .fp8-step + .fp8-storage { margin-top: 18px; }
  .fp8-storage table { display: table; width: 100%; table-layout: fixed; border-collapse: collapse; color: var(--global-text-color); font-size: 15px; line-height: 1.45; }
  .fp8-storage caption { caption-side: top; padding: 0 0 8px; color: inherit; text-align: left; font-size: 1.1rem; font-weight: 650; }
  .fp8-storage th, .fp8-storage td { padding: 8px; text-align: left; vertical-align: top; border-bottom: 1px solid var(--global-divider-color, #8b9d97); }
  .fp8-storage thead { background: rgba(79, 169, 177, .13); }
  .fp8-storage col:first-child { width: 25%; }
  .fp8-storage col:nth-child(2) { width: 18%; }
  @media (max-width: 600px) {
    .fp8-storage table { font-size: 13px; }
    .fp8-storage th, .fp8-storage td { padding: 6px 4px; }
    .fp8-storage col:first-child { width: 27%; }
    .fp8-storage col:nth-child(2) { width: 20%; }
  }
  .cp-figure { container: cpfigure / inline-size; width: 100%; max-width: 920px; margin: 0 auto; }
  /* Two rows of matching SVG panels. Reserve their aspect ratio plus the controls and headings. */
  .cp-figure iframe { display: block; width: 100%; border: 0; clip-path: inset(0 round 12px); height: calc(210px + (100cqw - 42px) * 140 / 350); }
  @container cpfigure (max-width: 560px) {
    .cp-figure iframe { height: calc(240px + (100cqw - 24px) * 126 / 166); }
  }
  .cp-figure + .cp-figure { margin-top: 18px; }
  .cp-composition iframe { height: 500px; }
  @container cpfigure (max-width: 660px) { .cp-composition iframe { height: 466px; } }
  @container cpfigure (max-width: 480px) { .cp-composition iframe { height: 438px; } }
  .scaling-figure iframe { height: 360px; }
  @container cpfigure (max-width: 620px) { .scaling-figure iframe { height: 370px; } }
  @container cpfigure (max-width: 480px) { .scaling-figure iframe { height: 388px; } }
  .hardware-mechanisms iframe { height: 310px; }
  @container cpfigure (max-width: 735px) { .hardware-mechanisms iframe { height: 565px; } }
  @container cpfigure (max-width: 475px) { .hardware-mechanisms iframe { height: 700px; } }
  @container cpfigure (max-width: 345px) { .hardware-mechanisms iframe { height: 740px; } }
  .cp-figure + h2 { margin-top: 1rem; }
---

## Motivation

On a single Hopper H100 SXM, dense 8-bit floating-point (FP8) matrix multiplication peaks at 1.98 quadrillion floating-point operations per second (PFLOP/s), twice the bfloat16 (BF16) peak <d-cite key="nvidiaHopper"></d-cite>. Each Blackwell GPU in a GB200 system peaks at 5 PFLOP/s in FP8, again twice its BF16 peak of 2.5 PFLOP/s <d-cite key="nvidiaGB200"></d-cite>. On Rubin, the gap grows to about 4.4×, with 17.5 PFLOP/s in FP8 and 4 PFLOP/s in BF16 <d-cite key="nvidiaRubin"></d-cite>. AWS Trainium3 also has hardware support for eight-bit matrix multiplication through microscaled FP8 (MXFP8) <d-cite key="awsTrainium3"></d-cite>. Given this much arithmetic throughput, how much sooner can we finish training a language model on the same number of tokens?

Megatron Core supports FP8 training through NVIDIA Transformer Engine, which provides the scaling recipes and quantization kernels <d-cite key="nvidiaMegatronPrecision"></d-cite>. To find out how much FP8 speeds up training, we need to follow those operations through a full step, see where time goes, and test changes at different points along the way. We use PithTrain because its design favors minimal indirection <d-cite key="lai2026pithtrain"></d-cite>. This makes it easier to adjust where quantization happens, which operations are fused, or how tensors move between GPUs, and then measure the effect on the full training step.

Moving the linear layers to FP8 still leaves the matrix multiplications inside the attention core. NVIDIA provides a closed-source FP8 attention backend in cuDNN for both the forward and backward passes <d-cite key="nvidiaCudnnAttention"></d-cite>. In a 1.67B-parameter pretraining experiment, the cuDNN FP8 configuration gave higher validation loss than the BF16/FP32 attention reference. The authors proposed Delta-Matching and recovered the reference level of validation loss in the same experiment <d-cite key="tang2026deltamatching"></d-cite>. We therefore use their kernel as our FP8 attention core.

With PithTrain and Delta-Matching, we build an end-to-end pipeline for distributed model training with native 8-bit computation. We measure how kernel fusion, model size, and communication across GPUs affect the time per training step. These end-to-end measurements show when the hardware's FP8 throughput advantage translates into training time savings.

## Overview of an FP8 Training Step: The Quantization Bottleneck

Imagine we’re pretraining Qwen3.5-27B on eight GB200 GPUs. Blackwell’s peak throughput for FP8 matrix multiplication is twice its BF16 peak, so we want to use FP8 to cut our training time. Once we fix the token budget and the number of tokens per step, we know how many steps we’ll run. So let’s look inside one step and see where FP8 can save us time.

First, let’s look at the weights in each FP8 linear layer. The layer has an FP32 master weight matrix that AdamW updates, so we need an FP8 copy for the forward pass. Take the MLP’s down projection as an example. Fully sharded data parallelism (FSDP) splits its weight matrix across our eight GPUs. Each GPU finds the largest weight magnitude in each of its 128 × 128 tiles and rounds that maximum to BF16. The GPUs share the maxima so they can all derive the same tile scales. Each GPU uses those scales to encode its BF16-rounded weights in FP8. FSDP gathers the codes when the layer needs them.

A tile scale tells the GPU how to interpret a weight. With a scale of 0.25, an FP8 value of 2 represents 0.5. After AdamW updates the weights, the GPUs recalculate the codes and scales. The matrix multiply reads its own copy of the scales. In this implementation, fused AdamW never triggers a refresh of that copy, so the multiply keeps using the first set. The following diagram illustrates how a linear layer’s FP32 weight shards become an FP8 matrix for the forward pass and how each GPU prepares its transpose for the backward pass.

<figure class="l-page fp8-step" id="fp8-weight-preparation">
  <div class="fp8-figure-tools">
    <label><input type="checkbox" aria-controls="fp8-weights-canvas"> Enlarge labels</label>
    <a href="{{ 'assets/img/2027-04-30-fp8-training-throughput/training-weights.svg' | relative_url }}">Open weight-preparation SVG</a>
  </div>
  <div class="fp8-flow" role="region" tabindex="0" id="fp8-weights-canvas" aria-label="Shared FP8 weight preparation, scroll horizontally for detail">
    <img src="{{ 'assets/img/2027-04-30-fp8-training-throughput/training-weights.svg' | relative_url }}" alt="Each rank finds the FP32 magnitude maximum of its part of each 128 × 128 weight tile and rounds the maximum to BF16. An FSDP MAX all-reduce combines the maxima. The ranks derive power-of-two scales and quantize BF16-rounded weights to E4M3. Each gather packs the weight and its transpose. Both layouts reuse the E8M0 scales packed at the first gather.">
  </div>
</figure>

Now let’s follow a batch of tokens through the whole model. The embedding gives each token a BF16 vector. The first three decoder blocks use Gated DeltaNet to carry information from earlier tokens in a recurrent state. The fourth uses grouped-query attention, so each token can attend to earlier tokens directly. In both kinds of block, an MLP then transforms each token’s vector. After 16 of these four-block groups, the model normalizes the vectors and projects them to vocabulary scores to compute the next-token loss.

Where does quantization enter that forward pass? The vectors passed from block to block stay in BF16, while the large projections inside each block multiply in FP8. The GPU therefore has to scale and round fresh activations as it moves through the model. In the 16 grouped-query attention blocks, the query, key and value projections share one input conversion. Their outputs form new tensors, so the attention core prepares its own FP8 operands. All 64 blocks also prepare FP8 inputs for the MLP and add its output back to the BF16 residual stream.

<figure class="l-page fp8-step" id="fp8-training-step-diagram">
  <div class="fp8-figure-tools">
    <label><input type="checkbox" aria-controls="fp8-forward-canvas"> Enlarge labels</label>
    <a href="{{ 'assets/img/2027-04-30-fp8-training-throughput/training-forward.svg' | relative_url }}">Open forward-pass SVG</a>
  </div>
  <div class="fp8-flow" role="region" tabindex="0" id="fp8-forward-canvas" aria-label="Forward pass operator diagram, scroll horizontally for detail">
    <img src="{{ 'assets/img/2027-04-30-fp8-training-throughput/training-forward.svg' | relative_url }}" alt="Embedding feeds three Gated DeltaNet decoder blocks followed by one grouped-query attention block, each with its own norms, residuals and MLP. After sixteen groups, the hidden state passes through final RMSNorm, the vocabulary head and cross-entropy.">
  </div>
</figure>

Now start at the other end of the model. We first compute how the next-token loss changes with each vocabulary score. The vocabulary head and final normalization carry that gradient back to the last decoder block. Since the MLP ran last in each block, backward visits it first. In each group of four blocks, we work back through the grouped-query attention block and then the three Gated DeltaNet blocks. After 16 groups, the gradient reaches the token embedding.

Along the way, each FP8 projection uses the incoming gradient twice. It quantizes that gradient and multiplies by the weights to pass a BF16 gradient to the preceding operation. Pairing that same gradient with the activations saved during forward gives the projection an FP32 gradient for its own weights. The following diagram traces the activation gradients back to the embedding and the weight gradients through FSDP to the AdamW update.

<figure class="l-page fp8-step" id="fp8-backward-pass">
  <div class="fp8-figure-tools">
    <label><input type="checkbox" aria-controls="fp8-backward-canvas"> Enlarge labels</label>
    <a href="{{ 'assets/img/2027-04-30-fp8-training-throughput/training-backward.svg' | relative_url }}">Open backward-pass SVG</a>
  </div>
  <div class="fp8-flow" role="region" tabindex="0" id="fp8-backward-canvas" aria-label="Backward pass operator diagram, scroll horizontally for detail">
    <img src="{{ 'assets/img/2027-04-30-fp8-training-throughput/training-backward.svg' | relative_url }}" alt="Backward visits each four-block group in reverse, starting each block with its MLP. During each microbatch’s backward pass, FSDP reduce-scatters each group’s gradients in FP32. The ranks accumulate their reduced shards for AdamW.">
  </div>
</figure>

Each GPU has gradients from its own tokens. As a group of layers finishes backward, FSDP sums the contributions from all eight GPUs and gives each GPU the part for the weights it owns. This is *reduce-scatter*. Each GPU accumulates its share over four small batches, or *microbatches*, before AdamW updates the weights. The table tracks what stays in memory until backward or the optimizer update.

<div class="l-page fp8-storage">
  <table id="fp8-training-storage">
    <caption>Tensor storage in the Qwen3.5-27B training run (eight GB200 GPUs)</caption>
    <colgroup><col><col><col></colgroup>
    <thead><tr><th scope="col">Tensor</th><th scope="col">Format</th><th scope="col">Use during the step</th></tr></thead>
    <tbody>
      <tr><th scope="row">Master weights</th><td>FP32</td><td>AdamW updates each GPU’s local shard.</td></tr>
      <tr><th scope="row">Compute weights</th><td>FP8 E4M3 or BF16</td><td>Eligible weights use E4M3, an eight-bit number format. FSDP gathers them alongside BF16 parameters. Each GPU builds its transposed weights locally.</td></tr>
      <tr><th scope="row">Linear block scales</th><td>FP32 / E8M0</td><td>Weights keep FP32 tile scales and packed E8M0 copies. E8M0 uses one byte per power-of-two scale. Activations and gradients store only these one-byte scales.</td></tr>
      <tr><th scope="row">Saved activations</th><td>BF16 / FP8 E4M3</td><td>BF16 residuals and transposed FP8 inputs with their block scales.</td></tr>
      <tr><th scope="row">Saved statistics and labels</th><td>FP32 / INT64</td><td>Reciprocal norms, GDN log gates, attention log-sum-exp, loss statistics, and target IDs.</td></tr>
      <tr><th scope="row">Linear input gradient (dX)</th><td>BF16</td><td>The FP8 matrix multiply accumulates in FP32 and writes dX in BF16.</td></tr>
      <tr><th scope="row">Weight gradient (dW)</th><td>FP32 reduced shard</td><td>Eligible projections and the head write FP32 gradients. FSDP widens other BF16 gradients for reduce-scatter during backward. Reduced shards accumulate across microbatches.</td></tr>
      <tr><th scope="row">AdamW moments (m, v)</th><td>FP32 each</td><td>Running averages of gradients and squared gradients, kept in pinned CPU memory between GPU updates.</td></tr>
    </tbody>
  </table>
</div>

In profiles of the separately tuned 27B runs, linear matrix multiplies took 3.55 seconds per GPU in BF16 and 2.08 seconds in FP8, a 1.70× speedup. The step also spends time preparing inputs, communicating gradients and updating weights, so the end-to-end gain was smaller. Across the full step, throughput rose from 5,713 to 7,707 tokens/s/GPU, or **1.35×**. How much of the input preparation could we save by having an operation write its output directly in FP8?

## How Kernel Fusion Reduces Quantization Overhead

When one kernel writes a BF16 activation to GPU memory and the next reads it to quantize it, the handoff costs four bytes per value. If only the quantizer needs the stored tensor, fusing the two operations can avoid that round trip. The fused kernel rounds to BF16 in registers, quantizes the values, and writes them in FP8 along with their block scales. We can estimate what that saves at two points in Qwen3.5-27B for one 4,096-token sequence.

- In the forward pass, the RMSNorm after the token mixer produces the 4,096 × 5,120 input shared by the MLP’s gate and up projections. Quantizing it inside RMSNorm could avoid up to **80 MiB** of reads and writes per decoder block.
- In the backward pass, the attention output gate produces a 4,096 × 6,144 gradient, `dO`. Quantizing it in the gate’s backward kernel could avoid up to **96 MiB** per grouped-query attention block.

We tested the same idea in SwiGLU on H200. The MLP’s down projection needs the product `SiLU(gate) × up` in FP8. Fusing SwiGLU with its quantizer lets the GPU skip the BF16 write and reread, saving 272 MiB per layer for one 4,096-token sequence at 27B. Backward produces two gradients of the same size, one for the gate and one for the up projection, so fusing their quantization saves twice as much, 544 MiB. The fused and separate kernels produced identical FP8 values and scales on the shapes we tested.

How much does that save over a training step? For each model, we trained on 4,096-token sequences with and without the two SwiGLU fusions, keeping the rest of its H200 setup fixed. The table gives the logical bytes fusion saves per GPU per step and the measured drop in tokens/s/GPU when we switch it off. At 27B, each GPU processes four sequences per step and replays SwiGLU in 24 checkpointed layers during backward. At 272 MiB per sequence per layer, those replays account for 25.5 GiB of the 229.5 GiB saved.

| Model | Traffic saved per GPU per step | Throughput loss without fusion |
| --- | ---: | ---: |
| 2B | 54 GiB | 0.44% |
| 4B | 108 GiB | 0.58% |
| 9B | 144 GiB | 1.14% |
| 27B | 229.5 GiB | 1.38% |

At 2B, the 0.44% difference falls within the 1.60% spread between two runs with fusion enabled. At 27B, the SwiGLU kernels themselves ran 1.57× faster in forward and 1.65× faster in backward. The rest of the step still had to run, so switching off those two fusions cost 1.38% of end-to-end throughput.

## FP8 Attention and Context Parallelism

Modern LLMs can learn to use tools by mid-training on long, high-quality examples of agents at work. Imagine a research agent that reads a dozen sources and bases its answer on a fact from its first search. To learn that connection, the model needs the search result and the final answer in the same training example. Qwen3.5-27B supports a native context window of 256K tokens <d-cite key="qwen2026qwen35,qwen35modelSpec"></d-cite>, and NVIDIA Nemotron 3 supports up to 1M tokens natively <d-cite key="nvidia2025nemotron3"></d-cite>. At these lengths, the activations for even one training example can exceed the memory of a single GPU.

Let’s look at one Qwen3.5 decoder layer during a long-context training step. With *context parallelism* (CP), eight GPUs can split a 256K-token sequence into 32K tokens each. A query near the end still needs keys and values from earlier tokens on other GPUs. The GPUs pass blocks of keys and values around a ring so each GPU can compute attention for its local queries. Delta-Matching uses FP8 for the attention matrix multiplies and for the keys and values sent around the ring. Each value takes one byte on the wire, plus its share of a block scale. BF16 takes two bytes per value. What does that buy us over a full decoder layer?

First we fix the sequence at 256K tokens and vary the number of GPUs. Then we fix the GPU count at eight and vary the sequence length. We divide the full sequence length by the time for forward and backward together. Each timing is the median of six visits, using the slowest GPU in each visit. Both decoder runs keep the projections and MLP in BF16, so we can see how much of the attention speedup reaches the layer.
{: #cp-throughput-intro}

<figure class="l-page cp-figure">
  <iframe
    title="Context-parallel throughput at fixed sequence length and fixed CP degree"
    aria-describedby="cp-throughput-intro"
    src="{{ 'assets/html/2027-04-30-fp8-training-throughput/cp-sweeps.html' | relative_url }}"
    width="100%" height="561"
  ></iframe>
</figure>

Head dimension changes the outcome. At 256K tokens, FP8 speeds up the full decoder layer at every CP degree shown on both H100 and GB200 when each head has 256 channels. With 128 channels on H100, the layer slows down at all five settings. Now hold eight H100s fixed and increase the sequence from 64K to 1M tokens. With 256-wide heads, the layer speedup grows from **1.07× to 2.48×**. With 128-wide heads at 1M, forward is 1.25× faster, but backward takes 2.61× as long. Together the two passes deliver only 0.47× the BF16 throughput.

Where do the 256-wide heads save time? Each bar breaks down attention’s forward and backward passes. The time above it is the mean across sampled GPUs. A GPU can compute on one block while NCCL transfers another, so the plot counts that time once in the overlap segment.
{: #cp-breakdown-intro}

<figure class="l-page cp-figure cp-composition" id="cp-time-composition">
  <iframe
    title="CP attention time breakdown at head dimension 256"
    aria-describedby="cp-breakdown-intro"
    src="{{ 'assets/html/2027-04-30-fp8-training-throughput/cp-time-composition.html' | relative_url }}"
    width="100%" height="500"
  ></iframe>
</figure>

At 256K tokens on eight H100s, the largest saving comes from compute alone, which falls from **898 to 670 ms** per sampled GPU. Communication alone falls from **39 to 6 ms**. At 1M tokens, compute-only time falls from **22.35 to 10.88 seconds** per sampled GPU.

By carrying roughly half as many bytes, FP8 key/value blocks not only save raw communication time but also allow more flexible compute-communicate overlapping. Each GPU can receive the next block while its Tensor Cores work on the current one. A smaller block is easier to deliver before the GPU needs it. Across the four sampled H100s at 1M tokens, **14% of total NCCL time overlapped compute in BF16, compared with 90% in FP8**. Time spent on communication alone fell from **6.45 seconds to 64 ms** per sampled GPU on average.

## Speedup Scaling Law of Low-precision Training

Now let’s look at end-to-end training speedup with FP8 projections and Delta-Matching attention. As the model gets larger, how does FP8 reduce training time? Start with Qwen3.5-0.8B and Qwen3.5-2B. Both models have 24 decoder blocks, so a token still passes through the same number of MLPs. What changes is the size of the matrix each MLP multiplies. At 0.8B, the up projection takes 1,024 input features to 3,584 outputs. At 2B, it takes 2,048 inputs to 6,144 outputs. For that projection we quantize **2× as many input values per token** and do **3.43× as many multiply-adds**. Once the GPU has converted one input to FP8, it can use that value across all 6,144 output channels. A wider projection therefore gives the FP8 Tensor Cores more work per input value we quantize.

To see how that advantage translates into training tokens per second, we compare five model sizes from 0.8B to 27B. The matched line shows what happens when we switch from BF16 to FP8 plus Delta-Matching and keep the training settings fixed within each pair. The separately tuned line shows what happens when we tune the settings for each precision. We benchmark on synthetic token batches. For each precision, we take the median throughput over steps 7–12 in each run and average the two repeats. Speedup is the ratio of FP8 to BF16 throughput.
{: #scaling-intro}

<figure class="l-page cp-figure scaling-figure" id="model-speedup">
  <iframe
    title="End-to-end FP8 training speedup by Qwen3.5 model size"
    aria-describedby="scaling-intro"
    src="{{ 'assets/html/2027-04-30-fp8-training-throughput/model-speedup.html' | relative_url }}"
    width="100%" height="360"
  ></iframe>
</figure>

Start with the 4K runs. Going from 0.8B to 2B raises the matched speedup from 1.085× to 1.235× on H200 and from 1.129× to 1.224× on GB200. By 9B, the gains reach 1.35× and 1.37×. The H200 profiles show why that difference matters. In the separately tuned runs, the linear matrix multiplies were about 1.7× faster at both 0.8B and 9B. At 0.8B that saved 56 ms per GPU in a step (142 to 86 ms). At 9B it saved 806 ms (2,009 to 1,203 ms).

On GB200 at 4K, matched speedup drops from 1.371× at 9B to 1.342× at 27B. The extra weight gathers at 27B help explain the drop. At 9B, the four GPUs keep the decoder weights they gathered for forward and reuse them in backward. At 27B, the eight GPUs free the gathered weights after forward to save memory, so they must gather them a second time for backward. The 27B run also moves AdamW moments between CPU and GPU each step. In the tuned 27B profiles, those optimizer transfers alone took about 660 ms per GPU in both BF16 and FP8.

At 64K with ring context parallelism, matched speedup rises across all five sizes on both platforms, reaching 1.409× on H200 and 1.327× on GB200 at 27B. These runs measure time for a fixed number of tokens. At 27B, the largest same-step training-loss difference between FP8 and BF16 was 0.185 on H200 and 0.366 on GB200.

The empirical scaling law we observe across these five Qwen3.5 sizes is that end-to-end FP8 speedup tends to grow with projection width. Each quantized input feeds more multiply-adds, so wider projections give the FP8 Tensor Cores more work per conversion. How far the speedup grows depends on how much time we can also save on quantization, weight gathers, and optimizer transfers. As those costs shrink and matrix multiplication dominates the step, the hardware sets the limit. At peak throughput, H200 and GB200 can each perform dense FP8 matrix multiplies about twice as fast as BF16.

## Hardware Features That Improve FP8 Training Throughput

In the end, we use FP8 to speed up training because of what the GPU can do with it. On Hopper, for example, one Tensor Core instruction can cover 32 positions along a dot product in FP8, compared with 16 in BF16. The faster the multiply finishes, the less time the GPU has to get its next inputs ready. In attention, that means reusing results across gradients, loading one tile while another computes, and preparing the softmax weights for the next multiply.
{: #hardware-mechanisms-intro}

<figure class="l-page cp-figure hardware-mechanisms" id="hardware-mechanisms">
  <iframe
    title="GPU Features for Faster End-to-End FP8 Training"
    aria-describedby="hardware-mechanisms-intro"
    src="{{ 'assets/html/2027-04-30-fp8-training-throughput/hardware-mechanisms.html' | relative_url }}"
    width="100%" height="310"
  ></iframe>
</figure>

Attention backward uses some intermediate results more than once. On H100 with 256-wide heads, one FP8 kernel repeats two matrix multiplies to reconstruct the score gradients it needs for the query gradient, dQ. Another saves those gradients in strips and reads them back when needed. On the same prepared inputs, switching to the reuse schedule cut backward time from **60.33 to 16.76 ms**. BF16 took 27.61 ms. At 1M tokens across four H100s, changing how the strips were scheduled cut forward and backward attention time from 46.11 to 23.11 seconds. Blackwell offers another way to reuse work. Two thread blocks can cooperate on a tile using on-chip Tensor Memory (TMEM). The kernel for 256-wide heads reconstructs a tile of attention probabilities once. Its transpose contributes to the value gradient, and the same probabilities help form the score gradient used for the key gradient.

The next tile also has to arrive before the Tensor Cores run out of work. The Tensor Memory Accelerator (TMA) makes that possible by loading a tile into shared memory while another group of threads computes on the current tile. We tested this on GB200 in the attention forward pass with 128-wide heads. Restricting the pipeline to a single query stage barely changed the number of bytes read from GPU memory, but Tensor Core activity fell from **34.8% to 20.2%** and kernel time rose from 1.68 to 2.92 ms. Keeping more query stages in flight kept the Tensor Cores active for a larger fraction of the pass.

Once the tile arrives, preparing its values can become the bottleneck. Blackwell’s Tensor Cores apply block scales inside the FP8 matrix multiply, which saves separate scaling work. Reconstructing softmax probabilities still requires exponentials. In one GB200 backward kernel with 128-wide heads, the pass that computes the softmax gradient correction reached **85.2% of nominal scalar exponentiation throughput** while using just 0.265% of peak DRAM throughput. As FP8 matrix multiplies get faster, the Tensor Cores need their next inputs sooner. Future GPUs that can also deliver tiles, apply scales, and compute softmax probabilities faster can turn more of that peak throughput into shorter training steps.
