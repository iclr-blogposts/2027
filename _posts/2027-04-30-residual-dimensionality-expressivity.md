---
layout: distill
title: "How Residual Connections Buy Expressivity: A Dimensionality-Expansion View of Multi-Stream Residuals"
description: >-
  Standard Transformers lock the residual stream and every sublayer to the same width, tying inter-layer expressivity directly to sublayer compute. We propose a dimensionality-expansion view of multi-stream residuals: these architectures buy expressivity at low cost by widening the residual state while keeping attention and FFN blocks narrow, replacing prohibitive dense projections with structured dimensionality bridges. Using an interleaved convolution lens as our analytical tool, we dissect the Hyper-Connections (HC) family—showing how it compresses, expands, and mixes the widened highway via a 1D convolution, a 1D transposed convolution, and a sliding linear map, where coordinate weight sharing and linear mixing cap its expressivity—and show how variants such as Qwen's Gated Residual fit naturally as a special case that drops highway mixing to expand the read convolution across channels.
date: 2027-04-30
future: true
htmlwidgets: true

# Anonymized for double-blind review
authors:
  - name: Anonymous

bibliography: 2027-04-30-residual-dimensionality-expressivity.bib

toc:
  - name: Buying Expressivity Without Widening Sublayers
    subsections:
      - name: Three Dimensionality Maps That Cannot Be Dense
      - name: Our Core Thesis and the Convolution Analytical Lens
  - name: Low-Cost Width Expansion in the HC Family
    subsections:
      - name: Measuring Read and Write Expressivity via 1D Convolutions
      - name: Exact Equivalence in Six Lines of PyTorch
  - name: Expressivity Versus Stability Inside the Widened Highway
    subsections:
      - name: Stream Mixing in the HC Family as a Sliding Linear Map
      - name: Why Birkhoff Constraints Stabilize Depth Yet Cap Mixing Expressivity
  - name: Special Cases and Extensions on the Expressivity Frontier
    subsections:
      - name: Qwen Gated Residual as an Expanded-Read Special Case
      - name: Comparing Multi-Stream Residuals Along One Frontier
  - name: Open Questions on Multi-Stream Residual Expressivity

_styles: >
  .fig-block {
    margin: 26px 0 30px;
  }
  .fig-svg-frame {
    padding: 8px 4px;
    border-top: 1px solid #e6ebf1;
    border-bottom: 1px solid #e6ebf1;
    background: #ffffff;
  }
  .fig-svg-frame figure { margin: 0; }
  .fig-svg-frame img {
    display: block;
    width: 100%;
    height: auto;
  }
  d-article mjx-container[display="true"] {
    overflow-x: auto;
    overflow-y: hidden;
    max-width: 100%;
  }
  .table-wide { overflow-x: auto; margin: 18px 0 24px; }
  .table-wide table { width: 100%; font-size: 13.5px; }
  .fig-caption {
    margin-top: 10px;
    font-size: 13.2px;
    line-height: 1.58;
    color: #6c757d;
  }
  .fig-caption strong { color: #24292e; font-weight: 650; }
  .margin-note {
    font-size: 13px;
    line-height: 1.58;
    color: #616b74;
    border-left: 2px solid #9ab4d0;
    padding: 4px 0 4px 14px;
    margin: 16px 0 20px;
  }
  .margin-note strong { color: #365273; }
  .pill {
    display: inline-block;
    font-size: 11.2px;
    font-weight: 600;
    padding: 2px 8px;
    border-radius: 99px;
    white-space: nowrap;
  }
  .pill-rose  { background: #fbf2f3; color: #965c66; }
  .pill-blue  { background: #f0f4f8; color: #365273; }
  .pill-lav   { background: #f4f1f8; color: #5a4b75; }
  .pill-slate { background: #f4f6f9; color: #55606d; }
---

## Buying Expressivity Without Widening Sublayers

In a standard ResNet <d-cite key="he2016deep"></d-cite> or Transformer, every sublayer reads from and writes back to the same $$C$$-dimensional residual stream:

$$
x_{l+1} = x_l + F(x_l), \qquad x_l \in \mathbb{R}^C,\quad F: \mathbb{R}^C \to \mathbb{R}^C.
$$

Because the residual state and the sublayer share the same width $$C$$, inter-layer expressivity is locked to sublayer compute. Early lexical features, intermediate syntactic structure, and late task representations all compete for the same $$C$$ coordinates. Widening the whole network from $$C$$ to $$NC$$ relieves that bottleneck directly, at the cost of multiplying the parameters and FLOPs of every attention and FFN block by $$N^2$$.

**Multi-stream residual** architectures break this coupling: keep each heavy sublayer $$F$$ at width $$C$$, and widen only the residual highway carried across layers to $$N$$ parallel streams ($$\mathbb{R}^{NC}$$). Throughout this post, we use *multi-stream residuals* as the umbrella term for this design class—centered primarily on the **Hyper-Connections (HC) family**, including HC <d-cite key="zhu2025hyperconnections"></d-cite>, Manifold-Constrained Hyper-Connections (mHC) <d-cite key="xie2025mhc"></d-cite>, and mHC-lite <d-cite key="yang2026mhclite"></d-cite>, as well as specialized multi-stream variants such as Qwen's **Gated Residual (GR)** <d-cite key="qiu2026qwen38next"></d-cite> (and related depth-stream extensions <d-cite key="pagliardini2024denseformer,xiao2025muddformer,kimi2026attnres"></d-cite>). All of them pursue the same goal: buying richer residual expressivity—easing the tension between gradient propagation and representation collapse in deep networks <d-cite key="zhu2025hyperconnections"></d-cite>—without paying the $$O(N^2)$$ compute blow-up inside $$F$$.

### Three Dimensionality Maps That Cannot Be Dense

Decoupling residual width from sublayer width immediately raises a structural problem. Once the highway carries an expanded state in $$\mathbb{R}^{NC}$$ while $$F$$ operates in $$\mathbb{R}^C$$, every sublayer must execute three dimensionality-handling maps:

1. **Compress to read** ($$\mathbb{R}^{NC} \to \mathbb{R}^C$$): project the widened state down into an input for $$F$$.
2. **Expand to write** ($$\mathbb{R}^C \to \mathbb{R}^{NC}$$): project the output of $$F$$ back into the widened state.
3. **Transform the highway** ($$\mathbb{R}^{NC} \to \mathbb{R}^{NC}$$): mix information inside the widened residual itself.

Parameterizing these three bridges with unstructured dense matrices—$$W_{\text{down}} \in \mathbb{R}^{C \times NC}$$, $$W_{\text{up}} \in \mathbb{R}^{NC \times C}$$, and $$W_{\text{mix}} \in \mathbb{R}^{NC \times NC}$$—would give full linear expressivity in $$\mathbb{R}^{NC}$$, yet cost $$O(NC^2)$$ and $$O(N^2 C^2)$$ parameters and FLOPs per layer, erasing the entire advantage of keeping $$F$$ narrow.

<aside class="l-gutter margin-note">
  <strong>Concrete scale:</strong> At width C = 4096 with N = 4 streams, an unstructured dense map on the residual highway requires N<sup>2</sup>C<sup>2</sup> &#x2248; <strong>268M parameters per sublayer</strong>. In the HC family, the mixing matrix uses <strong>16 scalars</strong>—smaller by a factor of C<sup>2</sup> &#x2248; 1.67 &times; 10<sup>7</sup>.
</aside>

<div class="l-page fig-block">
  <div class="fig-svg-frame">
    {% include figure.liquid path="assets/img/2027-04-30-residual-dimensionality-expressivity/fig1-dimensionality-bridge.svg" class="img-fluid" %}
  </div>
  <div class="fig-caption">
    <strong>Figure 1.</strong> (a) Standard single-stream residuals lock highway capacity and sublayer compute to width C. (b) Naive widening expands both to N&middot;C at quadratic O(N<sup>2</sup>C<sup>2</sup>) sublayer cost. (c) Under our dimensionality-expansion view, multi-stream residuals keep F narrow and buy expressivity through a low-cost dimensionality bridge—realized in the HC family via 1D convolution, 1D deconvolution, and a sliding linear map at O(N<sup>2</sup>) cost.
  </div>
</div>

### Our Core Thesis and the Convolution Analytical Lens

**Our core proposal is a dimensionality-expansion view of multi-stream residuals:** multi-stream architectures are structured ways of buying residual **expressivity** along the frontier between a 0-parameter scalar skip ($$O(1)$$) and dense projections ($$O(N^2 C^2)$$). Every design in this family chooses how much effective state dimensionality to carry and where to spend its limited projection degrees of freedom.

To analyze this expressivity–cost trade-off rigorously, **we introduce an interleaved convolution–deconvolution formulation as our main analytical tool**:

- **Dissecting the HC family (Sections 2–3).** Re-indexing the $$N$$ streams along the feature axis turns the HC family's read, write, and mixing operators into a 1D convolution, a 1D transposed convolution (deconvolution), and a sliding linear map. Through this medium, we can read off directly *how* the HC family affords an $$N\times$$ wider state at $$O(N^2)$$ cost—and *where its expressivity hits a ceiling* due to full coordinate weight sharing and coordinate-blind linear mixing.
- **Understanding special cases and variants (Section 4).** Applying the same convolution ruler to Qwen's 4-stream Gated Residual (GR) <d-cite key="qiu2026qwen38next"></d-cite> reveals it as a targeted special case within the same framework: GR sets highway mixing to the identity ($$H_{\text{res}} = I$$) and reallocates its expressivity budget into expanding the read convolution across channels.

---

## Low-Cost Width Expansion in the HC Family

We begin with our primary subject: the **HC family** <d-cite key="zhu2025hyperconnections,xie2025mhc,yang2026mhclite"></d-cite>. In standard stream notation, an $$N$$-stream state $$X_l \in \mathbb{R}^{N \times C}$$ (typically $$N = 4$$) is updated around each sublayer $$F$$ via per-token read weights $$H_{\text{pre}} \in \mathbb{R}^{1 \times N}$$, write weights $$H_{\text{post}} \in \mathbb{R}^{1 \times N}$$, and a stream-mixing matrix $$H_{\text{res}} \in \mathbb{R}^{N \times N}$$:

$$
X_{l+1} = H_{\text{res}} X_l + H_{\text{post}}^\top F(H_{\text{pre}} X_l).
$$

In vanilla HC <d-cite key="zhu2025hyperconnections"></d-cite>, all three coefficient tensors combine learned static biases with token-dependent projections using $$\tanh$$ scaling; mHC <d-cite key="xie2025mhc"></d-cite> switches to nonnegative sigmoid read/write gates ($$H_{\text{pre}} = \sigma(\cdot)$$, $$H_{\text{post}} = 2\sigma(\cdot)$$) and projects $$H_{\text{res}}$$ onto doubly stochastic matrices via Sinkhorn–Knopp iterations.

### Measuring Read and Write Expressivity via 1D Convolutions

In matrix form, $$X_l$$ clearly stores $$N\times$$ more state than $$x_l \in \mathbb{R}^C$$, yet it is less obvious what representational freedom $$H_{\text{pre}}$$ and $$H_{\text{post}}$$ retain relative to dense $$C \times NC$$ projections. Our convolution lens makes that comparison exact. Interleave the $$N$$ stream copies of each coordinate $$c$$ into a single $$NC$$-dimensional vector $$v_l \in \mathbb{R}^{NC}$$:

$$
v_l[c \cdot N + i] = X_l[i, c], \qquad c \in \{0, \dots, C-1\},\quad i \in \{0, \dots, N-1\}.
$$

This partitions $$v_l$$ into $$C$$ local windows $$v_l^{(c)} \triangleq v_l[cN : (c+1)N] \in \mathbb{R}^N$$, where window $$c$$ holds the $$N$$ expanded sub-dimensions belonging to feature coordinate $$c$$. Because the HC family never mixes distinct coordinates $$c \neq c'$$ outside $$F$$, its dimensionality compression and expansion reduce to non-overlapping 1D convolutions with `kernel_size = stride = N`:

- **Dimensionality compression ($$\mathbb{R}^{NC} \to \mathbb{R}^C$$) via `Conv1d`.** With kernel $$h_{\text{pre}} \in \mathbb{R}^N$$, each length-$$N$$ window collapses to one scalar input for $$F$$:

  $$
  \begin{aligned}
  u_c &= \sum_{i=0}^{N-1} h_{\text{pre}, i}\, v_l[cN + i] = (H_{\text{pre}} X_l)_c, \\
  u &= \operatorname{Conv1d}(v_l;\, h_{\text{pre}},\, \text{stride}=N).
  \end{aligned}
  $$

- **Dimensionality expansion ($$\mathbb{R}^C \to \mathbb{R}^{NC}$$) via `ConvTranspose1d`.** With kernel $$h_{\text{post}} \in \mathbb{R}^N$$, each output coordinate $$o_c = F(u)_c$$ expands back into its length-$$N$$ window:

  $$
  \begin{aligned}
  \Delta v[cN + i] &= h_{\text{post}, i}\, o_c = \bigl(H_{\text{post}}^\top o\bigr)_{i, c}, \\
  \Delta v &= \operatorname{ConvTranspose1d}(F(u);\, h_{\text{post}},\, \text{stride}=N).
  \end{aligned}
  $$

Together with the highway operator $$\operatorname{Mix}_{H_{\text{res}}}(v_l)$$, one HC-family step is algebraically identical to

$$
\begin{aligned}
X_{l+1} &= H_{\text{res}} X_l + H_{\text{post}}^\top F(H_{\text{pre}} X_l) \\
\Longleftrightarrow\quad
v_{l+1} &= \operatorname{Mix}_{H_{\text{res}}}(v_l) + \operatorname{Deconv}_{h_{\text{post}}}\!\Bigl(F\bigl(\operatorname{Conv}_{h_{\text{pre}}}(v_l)\bigr)\Bigr).
\end{aligned}
$$

Expressing the dimensionality bridge through this convolution medium pinpoints **the HC family's core expressivity bargain**. Generating $$h_{\text{pre}}$$ and $$h_{\text{post}}$$ dynamically per token—akin to HyperNetworks <d-cite key="ha2017hypernetworks"></d-cite> and Dynamic Convolution <d-cite key="chen2020dynamic"></d-cite>—buys an $$NC$$-dimensional memory while spending only $$N$$ dynamic weights on read and $$N$$ on write (versus $$NC^2$$ for dense projections). The price of that $$C^2\times$$ savings is **strict window locality** and **100% weight sharing across all $$C$$ coordinates**: coordinate $$c = 0$$ and coordinate $$c = 4095$$ must read from and write back to the $$N$$ streams in the exact same ratio.

<figure class="l-page fig-block">
  <iframe
    src="{{ 'assets/html/2027-04-30-residual-dimensionality-expressivity/dim-bridge-walkthrough.html' | relative_url }}"
    frameborder="0"
    scrolling="no"
    height="365px"
    width="100%"
  ></iframe>
  <figcaption class="fig-caption">
    <strong>Figure 2.</strong> How the HC family compresses &#x211D;<sup>NC</sup> &rarr; &#x211D;<sup>C</sup> and expands back via 1D convolution and deconvolution (N = 4, C = 4). Sliding one length-N kernel across every window c drops projection cost from O(NC<sup>2</sup>) to O(N), while tying all C coordinates to identical routing weights.
  </figcaption>
</figure>

### Exact Equivalence in Six Lines of PyTorch

The equivalence holds under three exact conditions: (i) $$v_l$$ is interleaved as $$v_l[cN + i] = X_l[i, c]$$, (ii) `conv1d` and `conv_transpose1d` use non-overlapping `kernel_size = stride = N`, and (iii) the highway map is linear:

{% highlight python %}
import torch
import torch.nn.functional as F

N, C = 4, 16
x = torch.randn(N, C)                 # x[i, c]: stream i, coordinate c
h_pre, h_post = torch.rand(N), torch.rand(N)
H_res = torch.rand(N, N)
f = torch.tanh                        # any C -> C sublayer

# 1. HC-family stream notation
ref = H_res @ x + h_post[:, None] * f(h_pre @ x)[None, :]

# 2. Dimensionality bridge via interleaved 1D convolutions
v = x.T.reshape(1, 1, N * C)
u = F.conv1d(v, h_pre.view(1, 1, N), stride=N)             # NC -> C
dv = F.conv_transpose1d(f(u), h_post.view(1, 1, N), stride=N)  # C -> NC
m = F.conv1d(v, H_res.view(N, 1, N), stride=N)             # NC -> NC
m = m.transpose(1, 2).reshape(1, 1, N * C)
out = (m + dv).view(C, N).T

assert torch.allclose(out, ref, atol=1e-6)                 # True
{% endhighlight %}

---

## Expressivity Versus Stability Inside the Widened Highway

Widening the residual state to $$\mathbb{R}^{NC}$$ raises a natural question: how much additional expressivity can the model gain by transforming $$\mathbb{R}^{NC} \to \mathbb{R}^{NC}$$ along the skip path itself?

### Stream Mixing in the HC Family as a Sliding Linear Map

In our interleaved representation $$v_l$$, the HC family's mixing term $$H_{\text{res}} X_l$$ applies the exact same $$N \times N$$ linear map to every length-$$N$$ coordinate window:

$$
m^{(c)} = H_{\text{res}}\, v_l^{(c)}, \qquad c = 0, 1, \dots, C-1.
$$

Geometrically, $$H_{\text{res}}$$ is **a single $$N \times N$$ linear map (no hidden layer, bias, or activation) sliding across all $$C$$ non-overlapping windows with shared weights**—equivalently, the block-diagonal operator $$I_C \otimes H_{\text{res}}$$ on $$v_l$$.<d-footnote>In 1D convolution terms, as in the PyTorch snippet above, this is an <em>N</em>-filter strided <code>Conv1d</code> (<code>kernel_size = stride = N</code>) whose <em>N</em> outputs are interleaved back into each window; reshaped as <em>X</em><sub><em>l</em></sub><sup>&#x22A4;</sup> &isin; &#x211D;<sup><em>C</em>&times;<em>N</em></sup>, it is a shared pointwise (1&times;1) linear projection <code>nn.Linear(N, N, bias=False)</code> across all <em>C</em> coordinates.</d-footnote> This factorization drops the highway transition cost from $$N^2 C^2$$ to $$N^2$$, while creating a sharp tension between **expressivity** and **depth stability**.

### Why Birkhoff Constraints Stabilize Depth Yet Cap Mixing Expressivity

On the **stability** side, the skip path has no nonlinearity or normalization between layers, so stacking $$L$$ sublayers composes $$L$$ sliding linear maps directly on every window $$c$$:

$$
v_L^{(c)} = \left(\prod_{l=0}^{L-1} H_{\text{res}}^{(l)}\right) v_0^{(c)} + \sum_{l=0}^{L-1} \left(\prod_{k=l+1}^{L-1} H_{\text{res}}^{(k)}\right) \Delta v_l^{(c)}.
$$

In unconstrained HC <d-cite key="zhu2025hyperconnections"></d-cite>, singular values drifting even slightly away from $$1$$ compound exponentially with $$L$$, triggering severe instabilities at frontier scale <d-cite key="xie2025mhc"></d-cite>. **mHC** <d-cite key="xie2025mhc"></d-cite> and **mHC-lite** <d-cite key="yang2026mhclite"></d-cite> resolve this by restricting $$H_{\text{res}}$$ to the **Birkhoff polytope** of doubly stochastic matrices (via 20 Sinkhorn–Knopp iterations in mHC, or explicit convex combinations of the $$N!$$ permutation matrices in mHC-lite), guaranteeing spectral norm $$\le 1$$ and closure under depth composition.

<figure class="l-page fig-block">
  <iframe
    src="{{ 'assets/html/2027-04-30-residual-dimensionality-expressivity/sliding-map-check.html' | relative_url }}"
    frameborder="0"
    scrolling="no"
    height="315px"
    width="100%"
  ></iframe>
  <figcaption class="fig-caption">
    <strong>Figure 3.</strong> Stability–expressivity trade-off of the HC family's &#x211D;<sup>NC</sup> &rarr; &#x211D;<sup>NC</sup> sliding linear map across 24 layers (N = 4, C = 4). Unconstrained maps (Sinkhorn = 0) diverge exponentially with depth; Birkhoff projection bounds the norm across depth while keeping stream and convolution outputs identical.
  </figcaption>
</figure>

On the **expressivity** side, however, once $$H_{\text{res}}$$ is doubly stochastic, purely linear, and tied identically across all $$C$$ feature coordinates, its per-token expressive power is tightly bounded. Empirical measurements by Zhao et al. <d-cite key="zhao2026howdoesmhc"></d-cite> across all 86 sublayers (43 layers) of a trained DeepSeek-V4-Flash model reflect this exact ceiling:

| Measurement on DeepSeek-V4-Flash (mHC) <d-cite key="zhao2026howdoesmhc"></d-cite> | Expressivity interpretation via our sliding-map lens |
| :--- | :--- |
| Effective streams read (~2.0) and written (~1.8) are small; 87–90% of tokens in a sequence share the same dominant stream. | Even with dynamic per-token generation, a coordinate-shared $$O(N)$$ projection settles into a small set of sublayer-level routing patterns. |
| Fixing $$H_{\text{res}}$$ in the first 22 layers to dataset averages raises perplexity by only 0.2%. | A single $$N \times N$$ linear map shared across all $$C$$ features is too coarse for fine token-dependent feature interaction; early mixing acts mostly as static stream organization. |
| Replacing $$H_{\text{res}}$$ in the last 21 layers with the identity $$I$$ raises perplexity by only 1.9%. | Once features populate the widened $$\mathbb{R}^{NC}$$ highway, deeper layers draw most of their expressive benefit from reading and writing across the expanded state rather than extra linear mixing. |

Although these numbers come from a single trained model, the structural lesson is striking: **inside the HC family, the bulk of the expressivity gain comes from widening the residual state ($$C \to NC$$) and reading/writing across it**, whereas the coordinate-blind linear sliding map $$H_{\text{res}}$$ contributes limited dynamic expressivity per token while adding memory traffic and Sinkhorn overhead.

---

## Special Cases and Extensions on the Expressivity Frontier

If $$H_{\text{res}}$$ hits an early expressivity ceiling while the shared $$O(N)$$ read convolution forces all $$C$$ coordinates to use identical weights, a natural design move presents itself: **what if a multi-stream residual drops $$H_{\text{res}}$$ altogether and spends its expressivity budget on expanding the read convolution instead?**

### Qwen Gated Residual as an Expanded-Read Special Case

That exact trade-off is realized by **Gated Residual (GR)** in Qwen3.8-Next <d-cite key="qiu2026qwen38next"></d-cite>. Like mHC, GR widens the residual highway into $$N = 4$$ parallel streams $$R_1, \dots, R_N \in \mathbb{R}^C$$. Around each sublayer $$F$$, however, GR makes three targeted choices:

1. **Identity highway skip ($$H_{\text{res}} = I$$):** GR removes the $$N \times N$$ branch-mixing matrix completely, eliminating Sinkhorn normalization and saving a full HBM read of the widened state during decoding.
2. **Coordinate-varying gated read:** Each stream is normalized independently via per-stream RMSNorm, $$\widehat{R}_i = \operatorname{RMSNorm}(R_i; \gamma_i)$$, and a low-rank bottleneck ($$r = C/8$$) predicts an **element-wise read gate** $$G \in (0, 1)^{N \times C}$$ across both streams and channels <d-cite key="qiu2026qwen38next"></d-cite>:

   $$
   u = \frac{1}{N} \sum_{i=1}^{N} G_i \odot \widehat{R}_i.
   $$

3. **Shared scalar write:** The sublayer output $$o = F(u)$$ is written back through one data-dependent scalar per stream, $$R'_i = R_i + s_i\, o$$ with $$s = 2\sigma(\cdot) \in \mathbb{R}^N$$.

Viewed through our convolution lens, **GR is a clean special case of multi-stream dimensionality expansion**—rooted in the same element-wise gating lineage as Highway Networks <d-cite key="srivastava2015highway"></d-cite>, now applied directly to an $$N$$-stream highway:

- **Write stays a shared `Deconv1d`** of length $$N$$ ($$O(N)$$ degrees of freedom, identical to mHC).
- **Mix simplifies to the identity** ($$H_{\text{res}} = I$$).
- **Read expands from a shared `Conv1d` into a coordinate-varying (locally connected) 1D convolution:** instead of tying one length-$$N$$ kernel $$h_{\text{pre}} \in \mathbb{R}^N$$ across all $$C$$ windows, window $$c$$ receives its own length-$$N$$ read kernel $$\frac{1}{N} G[:, c] \in \mathbb{R}^N$$, lifting coordinate weight sharing so different feature dimensions selectively pull from different streams!

Controlled ablations on 25B-A3B MoE models trained on 560B tokens in Qiu et al. <d-cite key="qiu2026qwen38next"></d-cite> directly corroborate what our expressivity framework predicts: widening to $$N = 4$$ streams with static weights already improves average benchmark accuracy by $$+1.58$$ points over single-stream pre-norm; dynamic mHC adds another $$+1.98$$ points (54.47 average); and **GR reaches 54.66 average accuracy (and slightly lower loss, 1.590 vs. 1.594) with $$H_{\text{res}}$$ completely removed**. Crucially, their component ablations confirm an asymmetry between read and write: expanding **read** from per-stream scalars to per-stream-and-channel weights improves quality, whereas applying the same channel-wise expansion to **write** or re-introducing **$$H_{\text{res}}$$** yields negligible extra gain <d-cite key="qiu2026qwen38next"></d-cite>.

### Comparing Multi-Stream Residuals Along One Frontier

Alongside width-stream designs (the HC family and Qwen GR), a related branch of multi-stream residuals expands the accessible state **along depth** rather than persistent width: **DenseFormer** <d-cite key="pagliardini2024denseformer"></d-cite> and **Attention Residuals (AttnRes)** <d-cite key="kimi2026attnres"></d-cite> interleave prior layer outputs $$\{h_0, \dots, h_l\}$$ (or $$B$$ block summaries) and read them with a growing-length 1D convolution, while **MUDDFormer** <d-cite key="xiao2025muddformer"></d-cite> further widens the read convolution from $$1$$ output filter to $$M = 4$$ parallel filters for $$Q, K, V$$, and residual paths.

Placing the HC family, Qwen GR, and depth-stream variants on one coordinate system reveals how every practical multi-stream residual factorizes the space below the prohibitive $$O(N^2 C^2)$$ dense ceiling.

<figure class="l-page fig-block">
  <iframe
    src="{{ 'assets/html/2027-04-30-residual-dimensionality-expressivity/expressivity-spectrum.html' | relative_url }}"
    frameborder="0"
    scrolling="no"
    height="385px"
    width="100%"
  ></iframe>
  <figcaption class="fig-caption">
    <strong>Figure 4.</strong> Multi-stream residual architectures along our dimensionality–expressivity frontier, inspected through their effective read convolution kernels. Notice the contrast between the HC family (uniform horizontal stripes from coordinate-tied read kernels plus N&times;N mixing) and Qwen GR (coordinate-varying read kernels with H<sub>res</sub> = I).
  </figcaption>
</figure>

<div class="l-page table-wide" markdown="1">

| Architecture | Effective State Dim | Read / Write / Mix DOF | How Expressivity Is Bought (Convolution Lens) | Stability Mechanism |
| :--- | :--- | :--- | :--- | :--- |
| **Single-Stream ResNet** <d-cite key="he2016deep"></d-cite> | $$C$$ | $$0 / 0 / 0$$ | <span class="pill pill-slate">Baseline</span> Fixed scalar $$[1]$$ tied across $$C$$ | Exact identity skip |
| **HC Family (HC / mHC / mHC-lite)** <d-cite key="zhu2025hyperconnections,xie2025mhc,yang2026mhclite"></d-cite> | $$N \cdot C$$ | $$O(N) / O(N) / O(N^2)$$ | <span class="pill pill-rose">Width + Mixing</span> Shared length-$$N$$ conv/deconv + sliding $$N \times N$$ linear map | Birkhoff polytope in mHC / mHC-lite |
| **Qwen Gated Residual (GR)** <d-cite key="qiu2026qwen38next"></d-cite> | $$N \cdot C$$ | $$O(NC)\text{ via rank }r / O(N) / 0$$ | <span class="pill pill-blue">Expanded Read</span> Drops $$H_{\text{res}}$$ ($$=I$$); expands read `Conv1d` across $$C$$ | Identity skip + per-stream RMSNorm + sigmoid gate |
| **Depth Streams (DenseFormer / AttnRes / MUDD)** <d-cite key="pagliardini2024denseformer,kimi2026attnres,xiao2025muddformer"></d-cite> | $$(l+1)C$$ or $$BC$$ | $$O(L)$$ to $$O(ML) / 0 / 0$$ | <span class="pill pill-lav">Depth Support</span> Growing-length read `Conv1d` (and $$M$$ filters in MUDD) | Softmax / normalized depth weights |
| **Dense Projections (Upper Bound)** | $$N \cdot C$$ | $$O(NC^2) / O(NC^2) / O(N^2C^2)$$ | <span class="pill pill-slate">Dense Ceiling</span> Unstructured $$W_{\text{down}}, W_{\text{up}}, W_{\text{mix}}$$ | Explicit spectral control |

</div>

---

## Open Questions on Multi-Stream Residual Expressivity

Viewing multi-stream residuals—centered on the HC family and special cases like Qwen GR—through **dimensionality expansion for expressivity** leaves four concrete questions open:

1. **Why is read expressivity worth more than write or mixing expressivity?** Both DeepSeek-V4-Flash diagnostics on mHC <d-cite key="zhao2026howdoesmhc"></d-cite> and Qwen3.8-Next ablations on GR <d-cite key="qiu2026qwen38next"></d-cite> point in the same direction: expanding read selectivity across channels pays off, whereas per-channel write gates and dynamic $$N \times N$$ linear mixing add little once streams are normalized and gated at the read side. A theoretical account of this read–write asymmetry in pre-norm backbones is still missing.
2. **What is the most hardware-efficient parameterization of coordinate-varying read convolutions?** GR parameterizes its $$N \times C$$ read gate via a dense rank-$$C/8$$ bottleneck over the concatenated streams, costing $$O(NC \cdot r)$$ parameters per sublayer. Finding sparser or more structured parameterizations between $$O(N)$$ (mHC) and $$O(NCr)$$ (GR) could retain feature-level selectivity at near-zero parameter overhead.
3. **When does highway mixing ($$H_{\text{res}} \neq I$$) become necessary again?** Removing $$H_{\text{res}}$$ works cleanly at $$N = 4$$ when every sublayer writes to all streams via learned scalars $$s \in \mathbb{R}^N$$. Whether larger stream counts ($$N \gg 4$$) or ultra-deep models benefit from a lightweight—potentially nonlinear yet norm-preserving—sliding window map remains open.
4. **Width streams ($$NC$$) versus depth streams ($$BC$$) under equal HBM traffic:** Persistent multi-stream highways (the HC family and GR) carry $$N$$ streams at every token step, whereas Block AttnRes <d-cite key="kimi2026attnres"></d-cite> caches $$B$$ depth summaries. Mapping their exact expressivity-per-byte frontier across context lengths and decoding regimes will help determine how next-generation models allocate residual bandwidth.
