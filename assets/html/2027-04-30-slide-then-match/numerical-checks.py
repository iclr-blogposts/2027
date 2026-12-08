"""Numerical checks behind the figure numerical-checks.html.

Each derivation in the figure is written twice, as a torch.autograd.Function and as a jax.custom_vjp, with the
hand-derived sensitivities as its backward pass. Each backward pass is then compared, in float64, against

  1. central finite differences of the test loss  L = sum(sens_Z * f(inputs)),  an oracle that knows no calculus, and
  2. the framework's own autodiff of the same forward pass, built from stock operations.

Run it with no arguments. It prints one line per sensitivity and rewrites the data block of the figure next to it,
so the numbers shown in the figure are exactly the numbers this script produced.
"""
import inspect
import json
import pathlib
import re

import numpy as np

# ------------------------------------------------------ settings -----------------------------------------------------
HERE = pathlib.Path(__file__).resolve().parent
FIGURE = HERE / "numerical-checks.html"      # the figure whose data block is rewritten
SEED = 0                                     # every derivation draws its inputs from this seed
STEP = 1e-6                                  # finite-difference step
TOLERANCE = 1e-6                             # a check passes if the largest absolute difference is below this
GROUPS = ["Basics", "Activations", "Convolution", "Attention", "Mixture of experts", "Losses", "Normalization", "Shapes and routing"]

# ---------------------------------------------------------------------------------------------------------------------
# The derivations. Each entry holds the formula, the hand-derived sensitivities (TeX, for display), the same backward
# pass written twice (a torch.autograd.Function and a jax.custom_vjp), and the random inputs it is checked on.
# Naming follows the post: sens_Z is the upstream sensitivity delta_Z; each backward returns one sensitivity per input,
# or None for an input that is not trained (frozen weights, indices, fixed tables).
# ---------------------------------------------------------------------------------------------------------------------
ENTRIES = []


def entry(**kw):
    ENTRIES.append(kw)


# ====================================================== Basics ======================================================
entry(
    id="linear", title="Linear (rows = tokens)", group="Basics",
    formula=r"Z = XW",
    call=("Linear", "linear"),
    sens=[("X", r"\delta_X = \delta_Z W^{\top}"), ("W", r"\delta_W = X^{\top}\delta_Z")],
    cases=[("", lambda r: dict(X=r((5, 6)), W=r((6, 4))))],
    torch=r'''
import torch

class Linear(torch.autograd.Function):
    @staticmethod
    def forward(ctx, X, W):
        ctx.save_for_backward(X, W)   # what the backward pass will need
        return X @ W                  # forward rule

    @staticmethod
    def backward(ctx, sens_Z):        # sens_Z is the upstream sensitivity
        X, W = ctx.saved_tensors
        sens_X = sens_Z @ W.T         # delta_X = delta_Z W^T   (input sensitivity)
        sens_W = X.T @ sens_Z         # delta_W = X^T delta_Z   (weight sensitivity)
        return sens_X, sens_W
''',
    jax=r'''
import jax

@jax.custom_vjp
def linear(X, W):
    return X @ W

def linear_fwd(X, W):
    return X @ W, (X, W)                  # output, plus residuals for the backward pass

def linear_bwd(res, sens_Z):              # sens_Z is the upstream sensitivity delta_Z
    X, W = res
    return (sens_Z @ W.T, X.T @ sens_Z)   # (input sensitivity, weight sensitivity)

linear.defvjp(linear_fwd, linear_bwd)
''')

entry(
    id="linear_cols", title="Linear (columns = tokens)", group="Basics",
    formula=r"Z = WX",
    call=("LinearCols", "linear_cols"),
    sens=[("W", r"\delta_W = \delta_Z X^{\top}"), ("X", r"\delta_X = W^{\top}\delta_Z")],
    cases=[("", lambda r: dict(W=r((4, 6)), X=r((6, 5))))],
    torch=r'''
import torch

class LinearCols(torch.autograd.Function):
    @staticmethod
    def forward(ctx, W, X):
        ctx.save_for_backward(W, X)
        return W @ X   # the data sits to the right of the weight

    @staticmethod
    def backward(ctx, sens_Z):
        W, X = ctx.saved_tensors
        sens_W = sens_Z @ X.T   # delta_W = delta_Z X^T   (X stays on the right)
        sens_X = W.T @ sens_Z   # delta_X = W^T delta_Z   (W stays on the left)
        return sens_W, sens_X
''',
    jax=r'''
import jax

@jax.custom_vjp
def linear_cols(W, X):
    return W @ X   # the data sits to the right of the weight

def linear_cols_fwd(W, X):
    return W @ X, (W, X)

def linear_cols_bwd(res, sens_Z):
    W, X = res
    return (sens_Z @ X.T, W.T @ sens_Z)   # (delta_W = delta_Z X^T, delta_X = W^T delta_Z)

linear_cols.defvjp(linear_cols_fwd, linear_cols_bwd)
''')

entry(
    id="lora", title="LoRA", group="Basics",
    formula=r"Z = WX + BAX,\quad W\ \text{frozen}",
    call=("LoRA", "lora"),
    sens=[("X", r"\delta_X = W^{\top}\delta_Z + A^{\top}B^{\top}\delta_Z"), ("A", r"\delta_A = B^{\top}\delta_Z X^{\top}"),
          ("B", r"\delta_B = \delta_Z X^{\top}A^{\top}")],
    cases=[("", lambda r: dict(X=r((6, 5)), W=r((4, 6)), A=r((2, 6)), B=r((4, 2))))],
    torch=r'''
import torch

class LoRA(torch.autograd.Function):
    @staticmethod
    def forward(ctx, X, W, A, B):
        ctx.save_for_backward(X, W, A, B)
        return W @ X + B @ A @ X   # columns = tokens, as in the LoRA paper

    @staticmethod
    def backward(ctx, sens_Z):
        X, W, A, B = ctx.saved_tensors
        sens_X = W.T @ sens_Z + A.T @ B.T @ sens_Z   # X fans out into both terms: add
        sens_A = B.T @ sens_Z @ X.T                  # delta_A = B^T delta_Z X^T   (sandwich)
        sens_B = sens_Z @ X.T @ A.T                  # delta_B = delta_Z (AX)^T
        return sens_X, None, sens_A, sens_B          # None: W is frozen
''',
    jax=r'''
import jax

@jax.custom_vjp
def lora(X, W, A, B):
    return W @ X + B @ A @ X   # columns = tokens, as in the LoRA paper

def lora_fwd(X, W, A, B):
    return W @ X + B @ A @ X, (X, W, A, B)

def lora_bwd(res, sens_Z):
    X, W, A, B = res
    sens_X = W.T @ sens_Z + A.T @ B.T @ sens_Z   # X fans out into both terms: add
    sens_A = B.T @ sens_Z @ X.T                  # delta_A = B^T delta_Z X^T   (sandwich)
    sens_B = sens_Z @ X.T @ A.T                  # delta_B = delta_Z (AX)^T
    return (sens_X, None, sens_A, sens_B)        # None: W is frozen

lora.defvjp(lora_fwd, lora_bwd)
''')

entry(
    id="softmax", title="Softmax (each row)", group="Basics",
    formula=r"P = \operatorname{softmax}(S)\ \text{row by row}",
    call=("Softmax", "softmax"),
    sens=[("S", r"\delta_S = P\odot\big(\delta_P - m\,\mathbf 1^{\top}\big),\quad m_i = \langle P_{i,:},\,(\delta_P)_{i,:}\rangle")],
    cases=[("", lambda r: dict(S=r((4, 6))))],
    torch=r'''
import torch

class Softmax(torch.autograd.Function):
    @staticmethod
    def forward(ctx, S):
        P = torch.softmax(S, dim=-1)
        ctx.save_for_backward(P)
        return P

    @staticmethod
    def backward(ctx, sens_P):
        P, = ctx.saved_tensors
        m = (P * sens_P).sum(-1, keepdim=True)   # each row's average blame <p, delta_p>
        return P * (sens_P - m)                  # the softmax shortcut
''',
    jax=r'''
import jax

@jax.custom_vjp
def softmax(S):
    return jax.nn.softmax(S, axis=-1)

def softmax_fwd(S):
    P = jax.nn.softmax(S, axis=-1)
    return P, P

def softmax_bwd(P, sens_P):
    m = (P * sens_P).sum(-1, keepdims=True)   # each row's average blame <p, delta_p>
    return (P * (sens_P - m),)                # the softmax shortcut

softmax.defvjp(softmax_fwd, softmax_bwd)
''')

# ==================================================== Activations ====================================================
# Notation as in the post: phi is the scalar activation, Phi applies it to every entry of an array.
entry(
    id="relu", title="ReLU", group="Activations",
    formula=r"Z = XW,\quad A = \Phi(Z),\quad \phi(z) = \max(0, z)",
    call=("ReLULayer", "relu_layer"),
    sens=[("X", r"\delta_X = \delta_Z W^{\top},\quad \delta_Z = \delta_A\odot\mathbf 1[Z>0]"), ("W", r"\delta_W = X^{\top}\delta_Z")],
    cases=[("", lambda r: dict(X=r((5, 6)), W=r((6, 4))))],
    torch=r'''
import torch

class ReLULayer(torch.autograd.Function):
    @staticmethod
    def forward(ctx, X, W):
        Z = X @ W
        ctx.save_for_backward(X, W, Z)
        return Z.clamp(min=0)       # A = max(0, Z), entry by entry

    @staticmethod
    def backward(ctx, sens_A):
        X, W, Z = ctx.saved_tensors
        sens_Z = sens_A * (Z > 0)   # phi' is 1 where z > 0, else 0: inactive units get no blame
        sens_X = sens_Z @ W.T       # input sensitivity
        sens_W = X.T @ sens_Z       # weight sensitivity
        return sens_X, sens_W
''',
    jax=r'''
import jax, jax.numpy as jnp

@jax.custom_vjp
def relu_layer(X, W):
    return jnp.maximum(X @ W, 0)          # A = max(0, Z), entry by entry

def relu_layer_fwd(X, W):
    Z = X @ W
    return jnp.maximum(Z, 0), (X, W, Z)

def relu_layer_bwd(res, sens_A):
    X, W, Z = res
    sens_Z = sens_A * (Z > 0)             # phi' is 1 where z > 0, else 0: inactive units get no blame
    return (sens_Z @ W.T, X.T @ sens_Z)   # (input sensitivity, weight sensitivity)

relu_layer.defvjp(relu_layer_fwd, relu_layer_bwd)
''')

entry(
    id="gelu", title="GELU", group="Activations",
    formula=r"Z = XW,\quad A = \Phi(Z),\quad \phi(z) = \tfrac{z}{2}\big(1 + \operatorname{erf}(z/\sqrt2)\big)",
    call=("GELULayer", "gelu_layer"),
    sens=[("X", r"\delta_X = \delta_Z W^{\top},\quad \delta_Z = \delta_A\odot\Phi'(Z)"), ("W", r"\delta_W = X^{\top}\delta_Z")],
    cases=[("", lambda r: dict(X=r((5, 6)), W=r((6, 4))))],
    torch=r'''
import math, torch

def phi(Z):    # GELU: z times the standard normal CDF
    return 0.5 * Z * (1 + torch.erf(Z / math.sqrt(2)))

def dphi(Z):   # its single-variable derivative: the CDF, plus z times the density
    cdf = 0.5 * (1 + torch.erf(Z / math.sqrt(2)))
    return cdf + Z * torch.exp(-Z ** 2 / 2) / math.sqrt(2 * math.pi)

class GELULayer(torch.autograd.Function):
    @staticmethod
    def forward(ctx, X, W):
        Z = X @ W
        ctx.save_for_backward(X, W, Z)
        return phi(Z)

    @staticmethod
    def backward(ctx, sens_A):
        X, W, Z = ctx.saved_tensors
        sens_Z = sens_A * dphi(Z)   # the same step as ReLU: only phi' changed
        sens_X = sens_Z @ W.T       # input sensitivity
        sens_W = X.T @ sens_Z       # weight sensitivity
        return sens_X, sens_W
''',
    jax=r'''
import math, jax, jax.numpy as jnp
from jax.scipy.special import erf

def phi(Z):    # GELU: z times the standard normal CDF
    return 0.5 * Z * (1 + erf(Z / math.sqrt(2)))

def dphi(Z):   # its single-variable derivative: the CDF, plus z times the density
    cdf = 0.5 * (1 + erf(Z / math.sqrt(2)))
    return cdf + Z * jnp.exp(-Z ** 2 / 2) / math.sqrt(2 * math.pi)

@jax.custom_vjp
def gelu_layer(X, W):
    return phi(X @ W)

def gelu_layer_fwd(X, W):
    Z = X @ W
    return phi(Z), (X, W, Z)

def gelu_layer_bwd(res, sens_A):
    X, W, Z = res
    sens_Z = sens_A * dphi(Z)             # the same step as ReLU: only phi' changed
    return (sens_Z @ W.T, X.T @ sens_Z)   # (input sensitivity, weight sensitivity)

gelu_layer.defvjp(gelu_layer_fwd, gelu_layer_bwd)
''')

entry(
    id="swiglu", title="SwiGLU", group="Activations",
    formula=r"G = XW_g,\quad U = XW_u,\quad H = \Phi(G)\odot U,\quad \phi(z) = \frac{z}{1 + e^{-z}}",
    call=("SwiGLU", "swiglu"),
    sens=[("X", r"\delta_X = \delta_G W_g^{\top} + \delta_U W_u^{\top}"),
          ("W_g", r"\delta_{W_g} = X^{\top}\delta_G,\quad \delta_G = \delta_H\odot U\odot\Phi'(G)"),
          ("W_u", r"\delta_{W_u} = X^{\top}\delta_U,\quad \delta_U = \delta_H\odot\Phi(G)")],
    cases=[("", lambda r: dict(X=r((5, 6)), W_g=r((6, 4)), W_u=r((6, 4))))],
    torch=r'''
import torch

class SwiGLU(torch.autograd.Function):
    @staticmethod
    def forward(ctx, X, W_g, W_u):
        G, U = X @ W_g, X @ W_u
        sig = torch.sigmoid(G)
        A = G * sig                                 # Swish: phi(z) = z / (1 + e^-z)
        ctx.save_for_backward(X, W_g, W_u, G, U, sig, A)
        return A * U

    @staticmethod
    def backward(ctx, sens_H):
        X, W_g, W_u, G, U, sig, A = ctx.saved_tensors
        dphi = sig * (1 + G * (1 - sig))            # Swish's single-variable derivative
        sens_G = sens_H * U * dphi                  # Hadamard: every factor crosses unchanged
        sens_U = sens_H * A
        sens_X = sens_G @ W_g.T + sens_U @ W_u.T    # input sensitivity: X feeds both layers, so add
        return sens_X, X.T @ sens_G, X.T @ sens_U   # then the two weight sensitivities
''',
    jax=r'''
import jax

def _forward(X, W_g, W_u):
    G, U = X @ W_g, X @ W_u
    sig = jax.nn.sigmoid(G)
    A = G * sig                                     # Swish: phi(z) = z / (1 + e^-z)
    return A * U, (X, W_g, W_u, G, U, sig, A)

@jax.custom_vjp
def swiglu(X, W_g, W_u):
    return _forward(X, W_g, W_u)[0]

def swiglu_bwd(res, sens_H):
    X, W_g, W_u, G, U, sig, A = res
    dphi = sig * (1 + G * (1 - sig))                # Swish's single-variable derivative
    sens_G = sens_H * U * dphi                      # Hadamard: every factor crosses unchanged
    sens_U = sens_H * A
    sens_X = sens_G @ W_g.T + sens_U @ W_u.T        # input sensitivity: X feeds both layers, so add
    return (sens_X, X.T @ sens_G, X.T @ sens_U)     # then the two weight sensitivities

swiglu.defvjp(_forward, swiglu_bwd)
''')

# ====================================================== Losses ======================================================
def _dist(r, n):
    import numpy as np
    y = np.abs(r((n,)))
    return y / y.sum()


entry(
    id="ce", title="Cross-entropy + softmax", group="Losses",
    formula=r"\mathcal L = -\langle y,\, \log p\rangle,\quad p = \operatorname{softmax}(s),\quad \langle y, \mathbf 1\rangle = 1",
    call=("CrossEntropy", "cross_entropy"),
    sens=[("s", r"\delta_s = p - y")],
    cases=[("", lambda r: dict(s=r((7,)), y=_dist(r, 7)))],
    torch=r'''
import torch

class CrossEntropy(torch.autograd.Function):
    @staticmethod
    def forward(ctx, s, y):   # y: target distribution, sums to 1
        p = torch.softmax(s, dim=-1)
        ctx.save_for_backward(p, y)
        return -(y * torch.log(p)).sum()

    @staticmethod
    def backward(ctx, sens_L):   # sens_L is a single number (1 when L is the loss)
        p, y = ctx.saved_tensors
        return sens_L * (p - y), None   # prediction minus target; None: y is data
''',
    jax=r'''
import jax, jax.numpy as jnp

@jax.custom_vjp
def cross_entropy(s, y):   # y: target distribution, sums to 1
    return -(y * jnp.log(jax.nn.softmax(s))).sum()

def cross_entropy_fwd(s, y):
    p = jax.nn.softmax(s)
    return -(y * jnp.log(p)).sum(), (p, y)

def cross_entropy_bwd(res, sens_L):   # sens_L is a single number (1 when L is the loss)
    p, y = res
    return (sens_L * (p - y), None)   # prediction minus target; None: y is data

cross_entropy.defvjp(cross_entropy_fwd, cross_entropy_bwd)
''')

entry(
    id="entropy", title="Entropy of a softmax", group="Losses",
    formula=r"H = -\langle p,\, \log p\rangle,\quad p = \operatorname{softmax}(s)",
    call=("Entropy", "entropy"),
    sens=[("s", r"\delta_s = -p\odot(\log p + H\,\mathbf 1)")],
    cases=[("", lambda r: dict(s=r((7,))))],
    torch=r'''
import torch

class Entropy(torch.autograd.Function):
    @staticmethod
    def forward(ctx, s):
        p = torch.softmax(s, dim=-1)
        H = -(p * torch.log(p)).sum()
        ctx.save_for_backward(p, H)
        return H

    @staticmethod
    def backward(ctx, sens_H):
        p, H = ctx.saved_tensors
        return sens_H * -p * (torch.log(p) + H)   # zero at the uniform distribution
''',
    jax=r'''
import jax, jax.numpy as jnp

@jax.custom_vjp
def entropy(s):
    p = jax.nn.softmax(s)
    return -(p * jnp.log(p)).sum()

def entropy_fwd(s):
    p = jax.nn.softmax(s)
    H = -(p * jnp.log(p)).sum()
    return H, (p, H)

def entropy_bwd(res, sens_H):
    p, H = res
    return (sens_H * -p * (jnp.log(p) + H),)   # zero at the uniform distribution

entropy.defvjp(entropy_fwd, entropy_bwd)
''')

# ==================================================== Convolution ===================================================
_CONV_TORCH = r'''
import torch
import torch.nn.functional as F

def conv(A, B, shape):
    """Zero-padded convolution A * B, cropped around its center to `shape` (1D, 2D or 3D)."""
    n = A.dim()
    op = (F.conv1d, F.conv2d, F.conv3d)[n - 1]   # these correlate, so flip B to convolve
    full = op(A[None, None], flip(B)[None, None], padding=tuple(k - 1 for k in B.shape))[0, 0]
    return full[tuple(slice((f - s) // 2, (f - s) // 2 + s) for f, s in zip(full.shape, shape))]

def flip(A):
    return A.flip(tuple(range(A.dim())))   # reverse every axis (2D: rotate by 180 degrees)
'''
_CONV_JAX = r'''
import jax, jax.numpy as jnp
from jax.scipy.signal import convolve

def conv(A, B, shape):
    """Zero-padded convolution A * B, cropped around its center to `shape` (any dimension)."""
    full = convolve(A, B, mode="full")
    return full[tuple(slice((f - s) // 2, (f - s) // 2 + s) for f, s in zip(full.shape, shape))]

def flip(A):
    return jnp.flip(A)   # reverse every axis (2D: rotate by 180 degrees)
'''

entry(
    id="conv", title="Convolution (1D, 2D, 3D)", group="Convolution",
    formula=r"Z = K * I,\quad Z_p = \textstyle\sum_a K_a I_{p-a}\ \ (\text{zero-padded}),\quad \tilde B_a = B_{-a}",
    call=("Conv", "convolution"),
    sens=[("K", r"\delta_K = \delta_Z * \tilde I"), ("I", r"\delta_I = \delta_Z * \tilde K")],
    cases=[("1D", lambda r: dict(K=r((3,)), I=r((9,)))),
           ("2D", lambda r: dict(K=r((3, 5)), I=r((6, 7)))),
           ("3D", lambda r: dict(K=r((3, 3, 3)), I=r((4, 5, 4))))],
    torch=_CONV_TORCH + r'''
class Conv(torch.autograd.Function):
    @staticmethod
    def forward(ctx, K, I):
        ctx.save_for_backward(K, I)
        return conv(K, I, I.shape)   # Z = K * I, the same size as I

    @staticmethod
    def backward(ctx, sens_Z):
        K, I = ctx.saved_tensors
        sens_K = conv(sens_Z, flip(I), K.shape)   # delta_Z * flip(I), at the filter's offsets
        sens_I = conv(sens_Z, flip(K), I.shape)   # delta_Z * flip(K): the rotated kernel
        return sens_K, sens_I
''',
    jax=_CONV_JAX + r'''
@jax.custom_vjp
def convolution(K, I):
    return conv(K, I, I.shape)   # Z = K * I, the same size as I

def convolution_fwd(K, I):
    return conv(K, I, I.shape), (K, I)

def convolution_bwd(res, sens_Z):
    K, I = res
    sens_K = conv(sens_Z, flip(I), K.shape)   # delta_Z * flip(I), at the filter's offsets
    sens_I = conv(sens_Z, flip(K), I.shape)   # delta_Z * flip(K): the rotated kernel
    return (sens_K, sens_I)

convolution.defvjp(convolution_fwd, convolution_bwd)
''')

entry(
    id="conv_strided", title="Strided convolution (1D)", group="Convolution",
    formula=r"Z = S\,(K * I),\quad Z_p = (K * I)_{sp},\quad S^{\top}\text{: insert } s-1 \text{ zeros between entries}",
    call=("StridedConv", "strided_conv"),
    sens=[("K", r"\delta_K = (S^{\top}\delta_Z) * \tilde I"), ("I", r"\delta_I = (S^{\top}\delta_Z) * \tilde K")],
    cases=[("", lambda r: dict(K=r((3,)), I=r((10,))))],
    torch=_CONV_TORCH + r'''
STRIDE = 2

class StridedConv(torch.autograd.Function):
    @staticmethod
    def forward(ctx, K, I):
        ctx.save_for_backward(K, I)
        return conv(K, I, I.shape)[::STRIDE]   # S: keep every s-th output

    @staticmethod
    def backward(ctx, sens_Z):
        K, I = ctx.saved_tensors
        up = torch.zeros_like(I)
        up[::STRIDE] = sens_Z   # S^T delta_Z: put the zeros back in
        sens_K = conv(up, flip(I), K.shape)
        sens_I = conv(up, flip(K), I.shape)   # zeros in, then convolve: a transposed convolution
        return sens_K, sens_I
''',
    jax=_CONV_JAX + r'''
STRIDE = 2

@jax.custom_vjp
def strided_conv(K, I):
    return conv(K, I, I.shape)[::STRIDE]   # S: keep every s-th output

def strided_conv_fwd(K, I):
    return conv(K, I, I.shape)[::STRIDE], (K, I)

def strided_conv_bwd(res, sens_Z):
    K, I = res
    up = jnp.zeros_like(I).at[::STRIDE].set(sens_Z)   # S^T delta_Z: put the zeros back in
    sens_K = conv(up, flip(I), K.shape)
    sens_I = conv(up, flip(K), I.shape)   # zeros in, then convolve: a transposed convolution
    return (sens_K, sens_I)

strided_conv.defvjp(strided_conv_fwd, strided_conv_bwd)
''')
# ===================================================== Attention ====================================================
entry(
    id="scores", title="Attention scores", group="Attention",
    formula=r"S = \tau\, QK^{\top},\quad \tau = 1/\sqrt{d_k}",
    call=("Scores", "scores"),
    sens=[("Q", r"\delta_Q = \tau\,\delta_S K"), ("K", r"\delta_K = \tau\,\delta_S^{\top}Q")],
    cases=[("", lambda r: dict(Q=r((5, 4)), K=r((5, 4))))],
    torch=r'''
import torch

class Scores(torch.autograd.Function):
    @staticmethod
    def forward(ctx, Q, K):   # rows = tokens
        ctx.save_for_backward(Q, K)
        tau = Q.shape[-1] ** -0.5
        return tau * Q @ K.T

    @staticmethod
    def backward(ctx, sens_S):
        Q, K = ctx.saved_tensors
        tau = Q.shape[-1] ** -0.5
        sens_Q = tau * sens_S @ K     # K^T was on the right: it crosses back as K
        sens_K = tau * sens_S.T @ Q   # Q crosses on the left; the transpose undoes itself
        return sens_Q, sens_K
''',
    jax=r'''
import jax

@jax.custom_vjp
def scores(Q, K):   # rows = tokens
    return Q.shape[-1] ** -0.5 * Q @ K.T

def scores_fwd(Q, K):
    return Q.shape[-1] ** -0.5 * Q @ K.T, (Q, K)

def scores_bwd(res, sens_S):
    Q, K = res
    tau = Q.shape[-1] ** -0.5
    sens_Q = tau * sens_S @ K     # K^T was on the right: it crosses back as K
    sens_K = tau * sens_S.T @ Q   # Q crosses on the left; the transpose undoes itself
    return (sens_Q, sens_K)

scores.defvjp(scores_fwd, scores_bwd)
''')

entry(
    id="values", title="Attention values", group="Attention",
    formula=r"O = PV",
    call=("Values", "values"),
    sens=[("P", r"\delta_P = \delta_O V^{\top}"), ("V", r"\delta_V = P^{\top}\delta_O")],
    cases=[("", lambda r: dict(P=r((5, 5)), V=r((5, 4))))],
    torch=r'''
import torch

class Values(torch.autograd.Function):
    @staticmethod
    def forward(ctx, P, V):
        ctx.save_for_backward(P, V)
        return P @ V

    @staticmethod
    def backward(ctx, sens_O):
        P, V = ctx.saved_tensors
        sens_P = sens_O @ V.T   # delta_P = delta_O V^T
        sens_V = P.T @ sens_O   # delta_V = P^T delta_O
        return sens_P, sens_V
''',
    jax=r'''
import jax

@jax.custom_vjp
def values(P, V):
    return P @ V

def values_fwd(P, V):
    return P @ V, (P, V)

def values_bwd(res, sens_O):
    P, V = res
    return (sens_O @ V.T, P.T @ sens_O)   # (delta_P = delta_O V^T, delta_V = P^T delta_O)

values.defvjp(values_fwd, values_bwd)
''')

entry(
    id="sink", title="Attention sink (gpt-oss)", group="Attention",
    formula=r"q_i = \operatorname{softmax}\big([\,S_{i,:},\ \sigma\,]\big),\quad P_{i,:} = \text{the first } N \text{ entries of } q_i",
    call=("Sink", "sink"),
    sens=[("S", r"\delta_S = P\odot\big(\delta_P - m\,\mathbf 1^{\top}\big)"),
          ("sigma", r"\delta_\sigma = -\textstyle\sum_i m_i\, q_{i,\sigma}")],
    cases=[("", lambda r: dict(S=r((5, 5)), sigma=r(())))],
    torch=r'''
import torch

class Sink(torch.autograd.Function):
    @staticmethod
    def forward(ctx, S, sigma):   # sigma: one learned logit, shared by every row
        q = torch.softmax(torch.cat([S, sigma.expand(S.shape[0], 1)], dim=-1), dim=-1)
        ctx.save_for_backward(q)
        return q[:, :-1]   # drop the sink's column

    @staticmethod
    def backward(ctx, sens_P):
        q, = ctx.saved_tensors
        P, q_sink = q[:, :-1], q[:, -1:]         # q_sink: the mass the sink took in each row
        m = (P * sens_P).sum(-1, keepdim=True)   # the dropped column has sensitivity 0
        sens_S = P * (sens_P - m)                # the softmax shortcut, unchanged
        sens_sigma = -(m * q_sink).sum()         # one sigma serves every row: add the shares
        return sens_S, sens_sigma
''',
    jax=r'''
import jax, jax.numpy as jnp

def _q(S, sigma):   # sigma: one learned logit, shared by every row
    column = jnp.full((S.shape[0], 1), sigma)
    return jax.nn.softmax(jnp.concatenate([S, column], axis=-1), axis=-1)

@jax.custom_vjp
def sink(S, sigma):
    return _q(S, sigma)[:, :-1]   # drop the sink's column

def sink_fwd(S, sigma):
    q = _q(S, sigma)
    return q[:, :-1], q

def sink_bwd(q, sens_P):
    P, q_sink = q[:, :-1], q[:, -1:]          # q_sink: the mass the sink took in each row
    m = (P * sens_P).sum(-1, keepdims=True)   # the dropped column has sensitivity 0
    sens_S = P * (sens_P - m)                 # the softmax shortcut, unchanged
    sens_sigma = -(m * q_sink).sum()          # one sigma serves every row: add the shares
    return (sens_S, sens_sigma)

sink.defvjp(sink_fwd, sink_bwd)
''')


def _rope_inputs(r):
    import numpy as np
    theta = r((5, 3))
    theta = np.concatenate([theta, theta], axis=-1)       # each pair of coordinates shares one angle
    return dict(X=r((5, 6)), cos=np.cos(theta), sin=np.sin(theta))


entry(
    id="rope", title="Rotary embedding (RoPE)", group="Attention",
    formula=r"Y = c\odot X + s\odot(XR^{\top}),\quad c = \cos\theta,\ s = \sin\theta,\quad R\ \text{rotate-half}\ (R^{\top} = -R)",
    call=("RoPE", "rope"),
    sens=[("X", r"\delta_X = c\odot\delta_Y - (s\odot\delta_Y)R^{\top}")],
    cases=[("", _rope_inputs)],
    torch=r'''
import torch

def rotate_half(X):   # R: (x1, x2) -> (-x2, x1), with R^T = -R
    x1, x2 = X.chunk(2, dim=-1)
    return torch.cat([-x2, x1], dim=-1)

class RoPE(torch.autograd.Function):
    @staticmethod
    def forward(ctx, X, cos, sin):   # rows = tokens; cos, sin: fixed tables
        ctx.save_for_backward(cos, sin)
        return cos * X + sin * rotate_half(X)

    @staticmethod
    def backward(ctx, sens_Y):
        cos, sin = ctx.saved_tensors
        sens_X = cos * sens_Y - rotate_half(sin * sens_Y)   # R^T = -R: RoPE run backwards
        return sens_X, None, None
''',
    jax=r'''
import jax, jax.numpy as jnp

def rotate_half(X):   # R: (x1, x2) -> (-x2, x1), with R^T = -R
    x1, x2 = jnp.split(X, 2, axis=-1)
    return jnp.concatenate([-x2, x1], axis=-1)

@jax.custom_vjp
def rope(X, cos, sin):   # rows = tokens; cos, sin: fixed tables
    return cos * X + sin * rotate_half(X)

def rope_fwd(X, cos, sin):
    return cos * X + sin * rotate_half(X), (cos, sin)

def rope_bwd(res, sens_Y):
    cos, sin = res
    sens_X = cos * sens_Y - rotate_half(sin * sens_Y)   # R^T = -R: RoPE run backwards
    return (sens_X, None, None)

rope.defvjp(rope_fwd, rope_bwd)
''')

entry(
    id="head", title="Attention head (end to end)", group="Attention",
    formula=r"Q = XW_Q,\ \ K = XW_K,\ \ V = XW_V,\ \ S = \tau\,QK^{\top},\ \ P = \operatorname{softmax}(S),\ \ O = PV",
    call=("AttentionHead", "attention_head"),
    sens=[("X", r"\delta_X = \delta_Q W_Q^{\top} + \delta_K W_K^{\top} + \delta_V W_V^{\top}"),
          ("W_Q", r"\delta_{W_Q} = X^{\top}\delta_Q,\quad \delta_Q = \tau\,\delta_S K"),
          ("W_K", r"\delta_{W_K} = X^{\top}\delta_K,\quad \delta_K = \tau\,\delta_S^{\top}Q"),
          ("W_V", r"\delta_{W_V} = X^{\top}\delta_V,\quad \delta_V = P^{\top}\delta_O")],
    cases=[("", lambda r: dict(X=r((5, 8)), W_Q=r((8, 4)), W_K=r((8, 4)), W_V=r((8, 4))))],
    torch=r'''
import torch

class AttentionHead(torch.autograd.Function):
    @staticmethod
    def forward(ctx, X, W_Q, W_K, W_V):   # rows = tokens
        Q, K, V = X @ W_Q, X @ W_K, X @ W_V
        tau = Q.shape[-1] ** -0.5
        P = torch.softmax(tau * Q @ K.T, dim=-1)
        ctx.save_for_backward(X, W_Q, W_K, W_V, Q, K, V, P)
        return P @ V

    @staticmethod
    def backward(ctx, sens_O):
        X, W_Q, W_K, W_V, Q, K, V, P = ctx.saved_tensors
        tau = Q.shape[-1] ** -0.5
        sens_V = P.T @ sens_O   # step 1: through O = PV
        sens_P = sens_O @ V.T
        sens_S = P * (sens_P - (P * sens_P).sum(-1, keepdim=True))   # step 2: the softmax shortcut
        sens_Q = tau * sens_S @ K                                    # step 3: through the scores
        sens_K = tau * sens_S.T @ Q
        # step 4: X fans out three ways
        sens_X = sens_Q @ W_Q.T + sens_K @ W_K.T + sens_V @ W_V.T
        return sens_X, X.T @ sens_Q, X.T @ sens_K, X.T @ sens_V
''',
    jax=r'''
import jax

def _forward(X, W_Q, W_K, W_V):   # rows = tokens
    Q, K, V = X @ W_Q, X @ W_K, X @ W_V
    P = jax.nn.softmax(Q.shape[-1] ** -0.5 * Q @ K.T, axis=-1)
    return P @ V, (X, W_Q, W_K, W_V, Q, K, V, P)

@jax.custom_vjp
def attention_head(X, W_Q, W_K, W_V):
    return _forward(X, W_Q, W_K, W_V)[0]

def attention_head_bwd(res, sens_O):
    X, W_Q, W_K, W_V, Q, K, V, P = res
    tau = Q.shape[-1] ** -0.5
    sens_V = P.T @ sens_O   # step 1: through O = PV
    sens_P = sens_O @ V.T
    sens_S = P * (sens_P - (P * sens_P).sum(-1, keepdims=True))   # step 2: the softmax shortcut
    sens_Q = tau * sens_S @ K                                     # step 3: through the scores
    sens_K = tau * sens_S.T @ Q
    sens_X = sens_Q @ W_Q.T + sens_K @ W_K.T + sens_V @ W_V.T   # step 4: X fans out three ways
    return (sens_X, X.T @ sens_Q, X.T @ sens_K, X.T @ sens_V)

attention_head.defvjp(_forward, attention_head_bwd)
''')

entry(
    id="mha", title="Multi-head attention (batched, with output projection)", group="Attention",
    formula=r"Y = [\,O_1 \mid \cdots \mid O_h\,]\,W_O,\quad O_i = \operatorname{softmax}\big(\tau\,Q_iK_i^{\top}\big)V_i,\quad \text{for every sequence in the batch}",
    call=("MultiHeadAttention", "multi_head_attention"),
    sens=[("X", r"\delta_X = \textstyle\sum_i \big(\delta_{Q_i}W_Q^{(i)\top} + \delta_{K_i}W_K^{(i)\top} + \delta_{V_i}W_V^{(i)\top}\big)"),
          ("W_Q", r"\delta_{W_Q^{(i)}} = \textstyle\sum_b X_b^{\top}\,\delta_{Q_i,b}"),
          ("W_K", r"\delta_{W_K^{(i)}} = \textstyle\sum_b X_b^{\top}\,\delta_{K_i,b}"),
          ("W_V", r"\delta_{W_V^{(i)}} = \textstyle\sum_b X_b^{\top}\,\delta_{V_i,b}"),
          ("W_O", r"\delta_{W_O} = \textstyle\sum_b O_{\mathrm{cat},b}^{\top}\,\delta_{Y,b}")],
    cases=[("", lambda r: dict(X=r((2, 5, 8)), W_Q=r((3, 8, 4)), W_K=r((3, 8, 4)), W_V=r((3, 8, 4)), W_O=r((12, 8))))],
    torch=r'''
import torch

T = lambda A: A.transpose(-1, -2)   # transpose the last two axes; batch and heads ride along

class MultiHeadAttention(torch.autograd.Function):
    @staticmethod
    def forward(ctx, X, W_Q, W_K, W_V, W_O):
        # X: (batch, N, d);  W_Q, W_K, W_V: (heads, d, d_head)
        Xh = X[:, None]                          # copy X to every head
        Q, K, V = Xh @ W_Q, Xh @ W_K, Xh @ W_V   # (batch, heads, N, d_head)
        tau = Q.shape[-1] ** -0.5
        P = torch.softmax(tau * Q @ T(K), dim=-1)
        O_cat = (P @ V).transpose(1, 2).flatten(2)   # merge heads: (batch, N, heads * d_head)
        ctx.save_for_backward(X, W_Q, W_K, W_V, W_O, Q, K, V, P, O_cat)
        return O_cat @ W_O

    @staticmethod
    def backward(ctx, sens_Y):
        X, W_Q, W_K, W_V, W_O, Q, K, V, P, O_cat = ctx.saved_tensors
        Xh, tau = X[:, None], Q.shape[-1] ** -0.5
        sens_W_O = (T(O_cat) @ sens_Y).sum(0)   # shared by the batch: add
        # split the heads again
        sens_O = (sens_Y @ W_O.T).unflatten(2, V.shape[1::2]).transpose(1, 2)
        sens_V = T(P) @ sens_O                  # steps 1 to 3 as for one head,
        sens_P = sens_O @ T(V)                  # for all heads and sequences at once
        sens_S = P * (sens_P - (P * sens_P).sum(-1, keepdim=True))
        sens_Q = tau * sens_S @ K
        sens_K = tau * T(sens_S) @ Q
        # X fans out to every head: add
        sens_X = (sens_Q @ T(W_Q) + sens_K @ T(W_K) + sens_V @ T(W_V)).sum(1)
        weight = lambda sens: (T(Xh) @ sens).sum(0)   # weights are shared by the batch: add
        return sens_X, weight(sens_Q), weight(sens_K), weight(sens_V), sens_W_O
''',
    jax=r'''
import jax

T = lambda A: A.swapaxes(-1, -2)   # transpose the last two axes; batch and heads ride along

def _forward(X, W_Q, W_K, W_V, W_O):   # X: (batch, N, d);  W_Q, W_K, W_V: (heads, d, d_head)
    Xh = X[:, None]                          # copy X to every head
    Q, K, V = Xh @ W_Q, Xh @ W_K, Xh @ W_V   # (batch, heads, N, d_head)
    P = jax.nn.softmax(Q.shape[-1] ** -0.5 * Q @ T(K), axis=-1)
    # merge heads: (batch, N, heads * d_head)
    O_cat = (P @ V).swapaxes(1, 2).reshape(*X.shape[:2], -1)
    return O_cat @ W_O, (X, W_Q, W_K, W_V, W_O, Q, K, V, P, O_cat)

@jax.custom_vjp
def multi_head_attention(X, W_Q, W_K, W_V, W_O):
    return _forward(X, W_Q, W_K, W_V, W_O)[0]

def multi_head_attention_bwd(res, sens_Y):
    X, W_Q, W_K, W_V, W_O, Q, K, V, P, O_cat = res
    Xh, tau = X[:, None], Q.shape[-1] ** -0.5
    sens_W_O = (T(O_cat) @ sens_Y).sum(0)   # shared by the batch: add
    b, h, n, d = V.shape
    sens_O = (sens_Y @ W_O.T).reshape(b, n, h, d).swapaxes(1, 2)   # split the heads again
    sens_V = T(P) @ sens_O                                         # steps 1 to 3 as for one head,
    sens_P = sens_O @ T(V)   # for all heads and sequences at once
    sens_S = P * (sens_P - (P * sens_P).sum(-1, keepdims=True))
    sens_Q = tau * sens_S @ K
    sens_K = tau * T(sens_S) @ Q
    # X fans out to every head: add
    sens_X = (sens_Q @ T(W_Q) + sens_K @ T(W_K) + sens_V @ T(W_V)).sum(1)
    weight = lambda sens: (T(Xh) @ sens).sum(0)   # weights are shared by the batch: add
    return (sens_X, weight(sens_Q), weight(sens_K), weight(sens_V), sens_W_O)

multi_head_attention.defvjp(_forward, multi_head_attention_bwd)
''')

# ================================================ Mixture of experts ================================================
def _combine_inputs(r):
    import numpy as np
    D = np.zeros((3, 6))
    D[[0, 1, 2], [1, 3, 4]] = 1.0             # this expert serves tokens 1, 3 and 4 of 6
    return dict(Y=r((3, 4)), r=r((3,)), D=D)


entry(
    id="combine", title="MoE combine (one expert)", group="Mixture of experts",
    formula=r"\mathrm{Out} = D^{\top}\big((r\mathbf 1^{\top})\odot Y\big),\quad D\text{: 0/1 rows picking this expert's tokens}",
    call=("Combine", "combine"),
    sens=[("Y", r"\delta_Y = (r\mathbf 1^{\top})\odot D\,\delta_{\mathrm{Out}}"),
          ("r", r"\delta_r = (D\,\delta_{\mathrm{Out}}\odot Y)\,\mathbf 1")],
    cases=[("", _combine_inputs)],
    torch=r'''
import torch

class Combine(torch.autograd.Function):
    @staticmethod
    def forward(ctx, Y, r, D):   # Y: expert output, r: router weights, D: 0/1 gather matrix
        ctx.save_for_backward(Y, r, D)
        return D.T @ (r[:, None] * Y)   # weight each row, then scatter it back to its token

    @staticmethod
    def backward(ctx, sens_Out):
        Y, r, D = ctx.saved_tensors
        g = D @ sens_Out           # D^T crosses back as D: gather this expert's rows
        sens_Y = r[:, None] * g    # the blame of the tokens it served, scaled by trust
        sens_r = (g * Y).sum(-1)   # row by row: <what the expert produced, the blame>
        return sens_Y, sens_r, None
''',
    jax=r'''
import jax

@jax.custom_vjp
def combine(Y, r, D):               # Y: expert output, r: router weights, D: 0/1 gather matrix
    return D.T @ (r[:, None] * Y)   # weight each row, then scatter it back to its token

def combine_fwd(Y, r, D):
    return D.T @ (r[:, None] * Y), (Y, r, D)

def combine_bwd(res, sens_Out):
    Y, r, D = res
    g = D @ sens_Out           # D^T crosses back as D: gather this expert's rows
    sens_Y = r[:, None] * g    # the blame of the tokens it served, scaled by trust
    sens_r = (g * Y).sum(-1)   # row by row: <what the expert produced, the blame>
    return (sens_Y, sens_r, None)

combine.defvjp(combine_fwd, combine_bwd)
''')

entry(
    id="gate", title="MoE clamped SwiGLU (gpt-oss)", group="Mixture of experts",
    formula=r"M = (\hat U + 1)\odot\Phi(\hat G),\quad \hat G = \min(G,\ell),\quad \hat U = \mathrm{clip}(U,-\ell,\ell),\quad \phi(g) = g\,\sigma(\alpha g)",
    call=("Gate", "gate"),
    sens=[("G", r"\delta_G = \mathbf 1[G<\ell]\odot\Phi'(\hat G)\odot(\hat U + 1)\odot\delta_M"),
          ("U", r"\delta_U = \mathbf 1[\lvert U\rvert<\ell]\odot\Phi(\hat G)\odot\delta_M")],
    cases=[("", lambda r: dict(G=6 * r((6, 4)), U=6 * r((6, 4))))],
    note="clamped",
    torch=r'''
import torch

ALPHA, LIMIT = 1.702, 7.0

class Gate(torch.autograd.Function):
    @staticmethod
    def forward(ctx, G, U):
        Gh, Uh = G.clamp(max=LIMIT), U.clamp(-LIMIT, LIMIT)
        sig = torch.sigmoid(ALPHA * Gh)
        ctx.save_for_backward(G, U, Gh, Uh, sig)
        return (Uh + 1) * Gh * sig   # phi(g) = g * sigmoid(alpha g)

    @staticmethod
    def backward(ctx, sens_M):
        G, U, Gh, Uh, sig = ctx.saved_tensors
        dphi = sig + ALPHA * Gh * sig * (1 - sig)         # phi', a single-variable derivative
        sens_G = (G < LIMIT) * dphi * (Uh + 1) * sens_M   # a clamped entry gets no blame
        sens_U = (U.abs() < LIMIT) * Gh * sig * sens_M
        return sens_G, sens_U
''',
    jax=r'''
import jax, jax.numpy as jnp

ALPHA, LIMIT = 1.702, 7.0

def _forward(G, U):
    Gh, Uh = jnp.minimum(G, LIMIT), jnp.clip(U, -LIMIT, LIMIT)
    sig = jax.nn.sigmoid(ALPHA * Gh)
    return (Uh + 1) * Gh * sig, (G, U, Gh, Uh, sig)   # phi(g) = g * sigmoid(alpha g)

@jax.custom_vjp
def gate(G, U):
    return _forward(G, U)[0]

def gate_bwd(res, sens_M):
    G, U, Gh, Uh, sig = res
    dphi = sig + ALPHA * Gh * sig * (1 - sig)         # phi', a single-variable derivative
    sens_G = (G < LIMIT) * dphi * (Uh + 1) * sens_M   # a clamped entry gets no blame
    sens_U = (jnp.abs(U) < LIMIT) * Gh * sig * sens_M
    return (sens_G, sens_U)

gate.defvjp(_forward, gate_bwd)
''')

entry(
    id="moe", title="MoE block (gpt-oss, end to end)", group="Mixture of experts",
    formula=r"\mathrm{Out} = \textstyle\sum_e D_e^{\top}\big((r_e\mathbf 1^{\top})\odot Y_e\big),\quad R = \text{softmax over each token's top-}k\ \text{of}\ L = XW_r + \mathbf 1 b_r^{\top}",
    call=("MoE", "moe"),
    sens=[("X", r"\delta_X = \delta_L W_r^{\top} + \textstyle\sum_e D_e^{\top}\delta_{X_e}"),
          ("W_r", r"\delta_{W_r} = X^{\top}\delta_L,\quad \delta_L = R\odot(\delta_R - m\,\mathbf 1^{\top})"),
          ("b_r", r"\delta_{b_r} = \delta_L^{\top}\mathbf 1"),
          ("W", r"\delta_{W_e} = X_e^{\top}\delta_{H_e},\quad \delta_{H_e} = \delta_G\Pi_g^{\top} + \delta_U\Pi_u^{\top}"),
          ("b", r"\delta_{b_e} = \delta_{H_e}^{\top}\mathbf 1"),
          ("W2", r"\delta_{W'_e} = M^{\top}\delta_{Y_e},\quad \delta_{Y_e} = (r_e\mathbf 1^{\top})\odot D_e\,\delta_{\mathrm{Out}}"),
          ("b2", r"\delta_{b'_e} = \delta_{Y_e}^{\top}\mathbf 1")],
    cases=[("", lambda r: dict(X=r((7, 6)), W_r=r((6, 4)), b_r=r((4,)), W=3 * r((4, 6, 10)), b=r((4, 10)),
                               W2=r((4, 5, 6)), b2=r((4, 6))))],
    note="moe",
    torch=r'''
import torch

TOP_K, ALPHA, LIMIT = 2, 1.702, 7.0

def expert(X_e, W, b, W2, b2):   # one expert, keeping what the backward pass reads
    H = X_e @ W + b
    G, U = H[:, ::2], H[:, 1::2]   # gpt-oss interleaves gate (even) and up (odd) columns
    Gh, Uh = G.clamp(max=LIMIT), U.clamp(-LIMIT, LIMIT)
    sig = torch.sigmoid(ALPHA * Gh)
    M = (Uh + 1) * Gh * sig
    return H, G, U, Gh, Uh, sig, M, M @ W2 + b2

class MoE(torch.autograd.Function):
    @staticmethod
    def forward(ctx, X, W_r, b_r, W, b, W2, b2):   # W, b, W2, b2: one slice per expert
        L = X @ W_r + b_r                          # router logits, tokens x experts
        mask = torch.zeros_like(L, dtype=torch.bool).scatter(1, L.topk(TOP_K).indices, True)
        # softmax over the top k, 0 elsewhere
        R = torch.softmax(L.masked_fill(~mask, -torch.inf), dim=-1)
        Out = X.new_zeros(X.shape[0], W2.shape[-1])
        for e in range(L.shape[1]):
            idx = mask[:, e].nonzero()[:, 0]   # D_e: the tokens routed to expert e
            Y = expert(X[idx], W[e], b[e], W2[e], b2[e])[-1]
            Out = Out.index_add(0, idx, R[idx, e, None] * Y)
        ctx.save_for_backward(X, W_r, W, b, W2, b2, R, mask)
        return Out

    @staticmethod
    def backward(ctx, sens_Out):
        X, W_r, W, b, W2, b2, R, mask = ctx.saved_tensors
        sens_X, sens_R = torch.zeros_like(X), torch.zeros_like(R)
        sens_W, sens_b, sens_W2, sens_b2 = (torch.zeros_like(A) for A in (W, b, W2, b2))
        for e in range(R.shape[1]):
            idx = mask[:, e].nonzero()[:, 0]   # top-k: a fixed mask on the way back
            H, G, U, Gh, Uh, sig, M, Y = expert(X[idx], W[e], b[e], W2[e], b2[e])
            g = sens_Out[idx]              # D_e delta_Out: gather
            sens_Y = R[idx, e, None] * g   # step 1: through the combine
            sens_R[idx, e] = (g * Y).sum(-1)
            sens_W2[e], sens_b2[e] = M.T @ sens_Y, sens_Y.sum(0)   # step 2: through the expert
            sens_M = sens_Y @ W2[e].T
            sens_H = torch.zeros_like(H)
            dphi = sig + ALPHA * Gh * sig * (1 - sig)
            # delta_G, back in the even columns
            sens_H[:, ::2] = (G < LIMIT) * dphi * (Uh + 1) * sens_M
            # delta_U, back in the odd columns
            sens_H[:, 1::2] = (U.abs() < LIMIT) * Gh * sig * sens_M
            sens_W[e], sens_b[e] = X[idx].T @ sens_H, sens_H.sum(0)
            sens_X.index_add_(0, idx, sens_H @ W[e].T)   # D_e^T: scatter-add back to the tokens
        # step 3: softmax shortcut; 0 where R is 0
        sens_L = R * (sens_R - (R * sens_R).sum(-1, keepdim=True))
        sens_X += sens_L @ W_r.T                         # step 4: X also feeds the router: add
        return sens_X, X.T @ sens_L, sens_L.sum(0), sens_W, sens_b, sens_W2, sens_b2
''',
    jax=r'''
import jax, jax.numpy as jnp

TOP_K, ALPHA, LIMIT = 2, 1.702, 7.0

def expert(X_e, W, b, W2, b2):   # one expert, keeping what the backward pass reads
    H = X_e @ W + b
    G, U = H[:, ::2], H[:, 1::2]   # gpt-oss interleaves gate (even) and up (odd) columns
    Gh, Uh = jnp.minimum(G, LIMIT), jnp.clip(U, -LIMIT, LIMIT)
    sig = jax.nn.sigmoid(ALPHA * Gh)
    M = (Uh + 1) * Gh * sig
    return H, G, U, Gh, Uh, sig, M, M @ W2 + b2

def _forward(X, W_r, b_r, W, b, W2, b2):                # W, b, W2, b2: one slice per expert
    L = X @ W_r + b_r                                   # router logits, tokens x experts
    mask = L >= jnp.sort(L, axis=-1)[:, -TOP_K, None]   # each token's top k
    # softmax over the top k, 0 elsewhere
    R = jax.nn.softmax(jnp.where(mask, L, -jnp.inf), axis=-1)
    Out = jnp.zeros((X.shape[0], W2.shape[-1]))
    for e in range(L.shape[1]):
        idx = jnp.nonzero(mask[:, e])[0]   # D_e: the tokens routed to expert e
        Y = expert(X[idx], W[e], b[e], W2[e], b2[e])[-1]
        Out = Out.at[idx].add(R[idx, e, None] * Y)
    return Out, (X, W_r, W, b, W2, b2, R, mask)

@jax.custom_vjp
def moe(X, W_r, b_r, W, b, W2, b2):
    return _forward(X, W_r, b_r, W, b, W2, b2)[0]

def moe_bwd(res, sens_Out):
    X, W_r, W, b, W2, b2, R, mask = res
    sens_X, sens_R = jnp.zeros_like(X), jnp.zeros_like(R)
    sens_W, sens_b, sens_W2, sens_b2 = (jnp.zeros_like(A) for A in (W, b, W2, b2))
    for e in range(R.shape[1]):
        idx = jnp.nonzero(mask[:, e])[0]   # top-k: a fixed mask on the way back
        H, G, U, Gh, Uh, sig, M, Y = expert(X[idx], W[e], b[e], W2[e], b2[e])
        g = sens_Out[idx]              # D_e delta_Out: gather
        sens_Y = R[idx, e, None] * g   # step 1: through the combine
        sens_R = sens_R.at[idx, e].set((g * Y).sum(-1))
        sens_W2 = sens_W2.at[e].set(M.T @ sens_Y)   # step 2: through the expert
        sens_b2 = sens_b2.at[e].set(sens_Y.sum(0))
        sens_M = sens_Y @ W2[e].T
        dphi = sig + ALPHA * Gh * sig * (1 - sig)
        sens_H = jnp.zeros_like(H)
        # delta_G, even columns
        sens_H = sens_H.at[:, ::2].set((G < LIMIT) * dphi * (Uh + 1) * sens_M)
        # delta_U, odd columns
        sens_H = sens_H.at[:, 1::2].set((jnp.abs(U) < LIMIT) * Gh * sig * sens_M)
        sens_W = sens_W.at[e].set(X[idx].T @ sens_H)
        sens_b = sens_b.at[e].set(sens_H.sum(0))
        sens_X = sens_X.at[idx].add(sens_H @ W[e].T)   # D_e^T: scatter-add back to the tokens
    # step 3: softmax shortcut; 0 where R is 0
    sens_L = R * (sens_R - (R * sens_R).sum(-1, keepdims=True))
    sens_X = sens_X + sens_L @ W_r.T                   # step 4: X also feeds the router: add
    return (sens_X, X.T @ sens_L, sens_L.sum(0), sens_W, sens_b, sens_W2, sens_b2)

moe.defvjp(_forward, moe_bwd)
''')

# =================================================== Normalization ==================================================
entry(
    id="batchnorm", title="BatchNorm (normalize)", group="Normalization",
    formula=r"\hat X = (X - \mu)\,r,\quad r = (v + \varepsilon)^{-1/2},\quad \mu, v\text{: mean and variance of each column over the batch}",
    call=("BatchNorm", "batchnorm"),
    sens=[("X", r"\delta_X = r\,\big(C\,\delta - \tfrac1B\langle\delta,\,\hat x\rangle\,\hat x\big)\ \text{per column},\quad C = I - \tfrac1B\mathbf 1\mathbf 1^{\top}")],
    cases=[("", lambda r: dict(X=r((8, 4))))],
    torch=r'''
import torch

EPS = 1e-5

class BatchNorm(torch.autograd.Function):
    @staticmethod
    def forward(ctx, X):   # rows = batch; the learned scale and shift are left out
        Xc = X - X.mean(0)
        r = (Xc.pow(2).mean(0) + EPS).rsqrt()
        Xh = r * Xc
        ctx.save_for_backward(Xh, r)
        return Xh

    @staticmethod
    def backward(ctx, sens_Xh):
        Xh, r = ctx.saved_tensors
        g = sens_Xh
        # center, then remove the part along Xh
        return r * (g - g.mean(0) - Xh * (g * Xh).mean(0))
''',
    jax=r'''
import jax, jax.numpy as jnp

EPS = 1e-5

def _forward(X):   # rows = batch; the learned scale and shift are left out
    Xc = X - X.mean(0)
    r = (jnp.square(Xc).mean(0) + EPS) ** -0.5
    return r * Xc, (r * Xc, r)

@jax.custom_vjp
def batchnorm(X):
    return _forward(X)[0]

def batchnorm_bwd(res, sens_Xh):
    Xh, r = res
    g = sens_Xh
    # center, then remove the part along Xh
    return (r * (g - g.mean(0) - Xh * (g * Xh).mean(0)),)

batchnorm.defvjp(_forward, batchnorm_bwd)
''')

entry(
    id="rmsnorm", title="RMSNorm (gpt-oss)", group="Normalization",
    formula=r"y = r\,x,\quad r = \big(\tfrac1d\langle x,\, x\rangle + \varepsilon\big)^{-1/2}\quad \text{for each token } x",
    call=("RMSNorm", "rmsnorm"),
    sens=[("X", r"\delta_x = r\,\big(\delta_y - \tfrac1d\langle\delta_y,\,y\rangle\,y\big)")],
    cases=[("", lambda r: dict(X=r((5, 6))))],
    torch=r'''
import torch

EPS = 1e-5

class RMSNorm(torch.autograd.Function):
    @staticmethod
    def forward(ctx, X):   # rows = tokens; the learned scale is left out
        r = (X.pow(2).mean(-1, keepdim=True) + EPS).rsqrt()
        Y = r * X
        ctx.save_for_backward(Y, r)
        return Y

    @staticmethod
    def backward(ctx, sens_Y):
        Y, r = ctx.saved_tensors
        return r * (sens_Y - (sens_Y * Y).mean(-1, keepdim=True) * Y)
''',
    jax=r'''
import jax, jax.numpy as jnp

EPS = 1e-5

def _forward(X):   # rows = tokens; the learned scale is left out
    r = (jnp.square(X).mean(-1, keepdims=True) + EPS) ** -0.5
    return r * X, (r * X, r)

@jax.custom_vjp
def rmsnorm(X):
    return _forward(X)[0]

def rmsnorm_bwd(res, sens_Y):
    Y, r = res
    return (r * (sens_Y - (sens_Y * Y).mean(-1, keepdims=True) * Y),)

rmsnorm.defvjp(_forward, rmsnorm_bwd)
''')

# ================================================ Shapes and routing ================================================
entry(
    id="heads", title="Split into heads (reshape)", group="Shapes and routing",
    formula=r"X_h = \pi(X),\quad \pi\text{: reshape } N\times hd \to N\times h\times d,\ \text{then swap the first two axes}",
    call=("SplitHeads", "split_heads"),
    sens=[("X", r"\delta_X = \pi^{-1}(\delta_{X_h})")],
    cases=[("", lambda r: dict(X=r((5, 12))))],
    torch=r'''
import torch

HEADS = 3

class SplitHeads(torch.autograd.Function):
    @staticmethod
    def forward(ctx, X):   # (N, heads * d) -> (heads, N, d)
        return X.unflatten(1, (HEADS, -1)).transpose(0, 1)

    @staticmethod
    def backward(ctx, sens_Xh):
        return sens_Xh.transpose(0, 1).flatten(1)   # crosses reversed: merge the heads
''',
    jax=r'''
import jax

HEADS = 3

@jax.custom_vjp
def split_heads(X):   # (N, heads * d) -> (heads, N, d)
    return X.reshape(X.shape[0], HEADS, -1).swapaxes(0, 1)

def split_heads_fwd(X):
    # nothing to keep for the way back
    return X.reshape(X.shape[0], HEADS, -1).swapaxes(0, 1), None

def split_heads_bwd(_, sens_Xh):
    # crosses reversed: merge the heads
    return (sens_Xh.swapaxes(0, 1).reshape(sens_Xh.shape[1], -1),)

split_heads.defvjp(split_heads_fwd, split_heads_bwd)
''')

entry(
    id="bias", title="Bias broadcast (copy forward, sum backward)", group="Shapes and routing",
    formula=r"Z = XW + \mathbf 1\, b^{\top}",
    call=("LinearBias", "linear_bias"),
    sens=[("X", r"\delta_X = \delta_Z W^{\top}"), ("W", r"\delta_W = X^{\top}\delta_Z"), ("b", r"\delta_b = \delta_Z^{\top}\mathbf 1")],
    cases=[("", lambda r: dict(X=r((5, 6)), W=r((6, 4)), b=r((4,))))],
    torch=r'''
import torch

class LinearBias(torch.autograd.Function):
    @staticmethod
    def forward(ctx, X, W, b):
        ctx.save_for_backward(X, W)
        return X @ W + b   # b is copied to every token

    @staticmethod
    def backward(ctx, sens_Z):
        X, W = ctx.saved_tensors
        sens_b = sens_Z.sum(0)   # copy forward, sum backward: every token adds its blame
        return sens_Z @ W.T, X.T @ sens_Z, sens_b
''',
    jax=r'''
import jax

@jax.custom_vjp
def linear_bias(X, W, b):
    return X @ W + b   # b is copied to every token

def linear_bias_fwd(X, W, b):
    return X @ W + b, (X, W)

def linear_bias_bwd(res, sens_Z):
    X, W = res
    sens_b = sens_Z.sum(0)   # copy forward, sum backward: every token adds its blame
    return (sens_Z @ W.T, X.T @ sens_Z, sens_b)

linear_bias.defvjp(linear_bias_fwd, linear_bias_bwd)
''')


def _embed_inputs(r):
    import numpy as np
    return dict(ids=np.array([2, 0, 5, 2, 4]), table=r((7, 4)))      # token 2 is used twice


entry(
    id="embed", title="Embedding lookup (gather forward, scatter-add backward)", group="Shapes and routing",
    formula=r"E = D\,T,\quad D\text{: one-hot row per token (0/1)}",
    call=("Embedding", "embedding"),
    sens=[("table", r"\delta_T = D^{\top}\delta_E")],
    cases=[("", _embed_inputs)],
    torch=r'''
import torch

class Embedding(torch.autograd.Function):
    @staticmethod
    def forward(ctx, ids, table):
        ctx.save_for_backward(ids, table)
        return table[ids]   # D T: gather one row per token

    @staticmethod
    def backward(ctx, sens_E):
        ids, table = ctx.saved_tensors
        # D^T: scatter-add into the rows used
        sens_table = torch.zeros_like(table).index_add_(0, ids, sens_E)
        return None, sens_table   # None: ids are indices
''',
    jax=r'''
import jax, jax.numpy as jnp

@jax.custom_vjp
def embedding(ids, table):
    return table[ids]   # D T: gather one row per token

def embedding_fwd(ids, table):
    return table[ids], (ids, table)

def embedding_bwd(res, sens_E):
    ids, table = res
    sens_table = jnp.zeros_like(table).at[ids].add(sens_E)   # D^T: scatter-add into the rows used
    return (None, sens_table)                                # None: ids are indices

embedding.defvjp(embedding_fwd, embedding_bwd)
''')


# ---------------------------------------------------------------------------------------------------------------------
# The checks. Both frameworks get the same inputs and the same upstream sensitivity.
# ---------------------------------------------------------------------------------------------------------------------
def finite_differences(f, args, k, sens_out):
    """Sensitivity of L = sum(sens_out * f(*args)) to args[k], one entry at a time. f maps NumPy arrays to a NumPy array."""
    x = args[k].astype(float)
    out = np.zeros_like(x)
    for i in np.ndindex(x.shape):
        up, down = x.copy(), x.copy()
        up[i] += STEP
        down[i] -= STEP
        L = lambda v: np.sum(sens_out * f(*args[:k], v, *args[k + 1:]))
        out[i] = (L(up) - L(down)) / (2 * STEP)
    return out


def check_torch(code, name, args, checked, sens_out):
    """Returns (ours, autograd) for the inputs listed in `checked`, plus the forward pass as a NumPy function."""
    import torch

    scope = {}
    exec(code, scope)
    Function = scope[name]
    tensors = [torch.tensor(a, requires_grad=k in checked) for k, a in enumerate(args)]
    wanted = [tensors[k] for k in checked]
    seed = torch.tensor(sens_out)

    class PlainContext:                       # lets the same forward pass run as ordinary, autograd-tracked operations
        def save_for_backward(self, *tensors):
            pass

    ours = torch.autograd.grad(Function.apply(*tensors), wanted, seed)                    # runs our backward
    stock = torch.autograd.grad(Function.forward(PlainContext(), *tensors), wanted, seed)  # runs autograd's
    with torch.no_grad():
        forward = lambda *a: Function.forward(PlainContext(), *map(torch.tensor, a)).numpy()
        return [g.numpy() for g in ours], [g.numpy() for g in stock], forward


def check_jax(code, name, args, checked, sens_out):
    """The same three things for the jax.custom_vjp version."""
    import jax
    import jax.numpy as jnp

    jax.config.update("jax_enable_x64", True)
    scope = {}
    exec(code, scope)
    function = scope[name]
    arrays = [jnp.asarray(a) for a in args]
    seed = jnp.asarray(sens_out)

    ours = jax.vjp(function, *arrays)[1](seed)          # runs our backward
    stock = jax.vjp(function.fun, *arrays)[1](seed)     # function.fun is the undecorated forward: runs JAX's autodiff
    forward = lambda *a: np.asarray(function.fun(*map(jnp.asarray, a)))
    return [np.asarray(ours[k]) for k in checked], [np.asarray(stock[k]) for k in checked], forward


def run():
    records, worst = [], 0.0
    for e in sorted(ENTRIES, key=lambda e: GROUPS.index(e["group"])):
        rows, notes = [], []
        for label, make_inputs in e["cases"]:
            rng = np.random.default_rng(SEED)
            inputs = make_inputs(rng.standard_normal)
            names, args = list(inputs), list(inputs.values())
            checked = [names.index(n) for n, _ in e["sens"]]
            results = {}
            for framework, check, name in (("torch", check_torch, e["call"][0]), ("jax", check_jax, e["call"][1])):
                code = e[framework]
                if framework == "torch":      # the upstream sensitivity: random, shaped like the output
                    import torch
                    scope = {}
                    exec(code, scope)
                    shape = scope[name].apply(*map(torch.tensor, args)).shape
                    sens_out = np.random.default_rng(SEED + 1).standard_normal(tuple(shape))
                ours, stock, forward = check(code, name, args, checked, sens_out)
                fd = [finite_differences(forward, args, k, sens_out) for k in checked]
                results[framework] = [(o.shape, float(np.abs(o - f).max()), float(np.abs(o - s).max()))
                                      for o, f, s in zip(ours, fd, stock)]
            for j, (n, tex) in enumerate(e["sens"]):
                shape = results["torch"][j][0]
                assert shape == results["jax"][j][0] == args[checked[j]].shape, (e["id"], n)
                row = dict(name="sens_" + n, tex=tex, case=label, shape=list(shape))
                for framework in ("torch", "jax"):
                    _, vs_fd, vs_auto = results[framework][j]
                    assert vs_fd < TOLERANCE and vs_auto < TOLERANCE, (e["id"], n, framework, vs_fd, vs_auto)
                    row[framework] = dict(fd=vs_fd, auto=vs_auto)
                    worst = max(worst, vs_fd, vs_auto)
                    print(f"{e['id']:13s} {label:3s} {framework:5s} {row['name']:11s} {str(tuple(shape)):12s} "
                          f"vs finite differences {vs_fd:.1e}   vs autodiff {vs_auto:.1e}")
                rows.append(row)
            if e.get("note") == "clamped":    # report how many entries sit on a clamp, so the kinks are known to be exercised
                G, U = args
                hit = int((G >= 7).sum()), int((np.abs(U) >= 7).sum())
                assert min(hit) > 0, "no clamp is active: rescale the inputs"
                notes.append(f"{hit[0]} of {G.size} gate entries and {hit[1]} of {U.size} up entries are clamped in this draw.")
            if e.get("note") == "moe":
                notes.append(moe_note(e, args))
        records.append(dict(id=e["id"], title=e["title"], group=e["group"], formula=e["formula"],
                            torch=e["torch"].strip("\n"), jax=e["jax"].strip("\n"), rows=rows, notes=notes))
    return records, worst


def moe_note(e, args):
    """How many gate/up entries were clamped and how the router spread the tokens, for the MoE block's inputs."""
    import torch
    scope = {}
    exec(e["torch"], scope)
    X, W_r, b_r, W, b, W2, b2 = map(torch.tensor, args)
    L = X @ W_r + b_r
    mask = torch.zeros_like(L, dtype=torch.bool).scatter(1, L.topk(scope["TOP_K"]).indices, True)
    gate = up = total = 0
    for k in range(L.shape[1]):
        idx = mask[:, k].nonzero()[:, 0]
        H, G, U = scope["expert"](X[idx], W[k], b[k], W2[k], b2[k])[:3]
        gate, up, total = gate + int((G >= scope["LIMIT"]).sum()), up + int((U.abs() >= scope["LIMIT"]).sum()), total + G.numel()
    assert min(gate, up) > 0, "no clamp is active: rescale the inputs"
    return (f"{X.shape[0]} tokens, {L.shape[1]} experts, top {scope['TOP_K']}; tokens per expert: "
            f"{', '.join(str(int(n)) for n in mask.sum(0))}. {gate} of {total} gate entries and {up} of {total} up entries are "
            f"clamped in this draw, so the clamps are exercised.")


def versions():
    import jax
    import torch
    return dict(torch=torch.__version__.split("+")[0], jax=jax.__version__, numpy=np.__version__)


if __name__ == "__main__":
    records, worst = run()
    data = dict(step=STEP, seed=SEED, tolerance=TOLERANCE, versions=versions(), entries=records,
                harness=dict(fd=inspect.getsource(finite_differences), torch=inspect.getsource(check_torch),
                             jax=inspect.getsource(check_jax)))
    count = sum(len(r["rows"]) for r in records)
    print(f"\n{count} sensitivities in {len(records)} derivations, in both frameworks. Largest difference anywhere: {worst:.1e}")
    if FIGURE.exists():
        page = FIGURE.read_text(encoding="utf-8")
        block = "/*DATA-BEGIN*/" + json.dumps(data, ensure_ascii=False).replace("</", "<\\/") + "/*DATA-END*/"
        page, n = re.subn(r"/\*DATA-BEGIN\*/.*?/\*DATA-END\*/", lambda m: block, page, flags=re.S)
        assert n == 1, "data block not found in the figure"
        FIGURE.write_text(page, encoding="utf-8")
        print(f"updated {FIGURE.name}")
