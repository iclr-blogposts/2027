---
layout: distill
title: "Reusing a Text-LLM Megakernel for Streaming TTS: What Transferred and What Broke"
description: "Persistent megakernels make batch-one LLM decoding fast by removing launch overhead. I took one written for a 0.6B text model and ran both transformer stages of a streaming codec-language-model TTS system through it, with a 20-line kernel diff. The latency numbers mostly landed, but quality did not: every clip gains a spurious syllable, and the model never stops on its own."
date: 2027-04-30
future: true
htmlwidgets: true

authors:
  - name: Anonymous

bibliography: 2027-04-30-megakernel-reuse-streaming-tts.bib

toc:
  - name: Why batch-one TTS is a launch-overhead problem
  - name: Three facts that make reuse possible
  - name: Results on one RTX 5090
    subsections:
      - name: Where the time goes
      - name: Most of the latency win came from ordinary engineering
  - name: What the quality checks show
  - name: When does this transfer
  - name: What I would do differently
---

## Why batch-one TTS is a launch-overhead problem

A voice agent can't answer until the slowest model in its cascade produces its first output. For text-to-speech (TTS) I watch two numbers. *Time to first chunk* (TTFC) is the delay before any audio can play. The *real-time factor* (RTF) is compute time per second of audio, and it has to stay well below 1 or the stream develops gaps.

Codec-language-model TTS turns both into a decoding problem. Qwen3-TTS-12Hz <d-cite key="qwen3tts"></d-cite> emits one 16-codebook codec frame per 80 ms of audio. A 28-layer *talker* transformer reads the summed embeddings of the previous frame plus one text embedding and predicts codebook 0. A 5-layer *code predictor* then fills codebooks 1–15, one autoregressive step per codebook. At batch size one, each of those steps is a small memory-bound matrix-vector product, and most of the wall clock goes to the gaps between kernel launches. Persistent megakernels fuse a whole forward pass into one launch, which is why people built them for LLM decoding <d-cite key="hazymegakernel,mpk,alpindale"></d-cite>.

The question I wanted answered was narrow. If I refuse to write a new kernel, how far does a megakernel tuned for a text model get a speech model, and what breaks along the way?

## Three facts that make reuse possible

I started from an open-source megakernel for Qwen3-0.6B decoding <d-cite key="alpindale"></d-cite>, itself derived from MegaQwen <d-cite key="megaqwen"></d-cite>. It runs 128 persistent blocks of 512 threads with in-kernel grid barriers and is reported at about 1,000 tokens/s on an RTX 5090. The unmodified upstream benchmark gave me about 1,036 tokens/s on the card I rented, so the starting point reproduced.

None of what follows is clever. It is mostly about shapes lining up.

1. Same shape. The Qwen3-TTS talker has the Qwen3-0.6B backbone <d-cite key="qwen3"></d-cite>: hidden size 1,024, 28 layers, 16 query and 8 KV heads of dimension 128, MLP width 3,072. What differs is the vocabulary (3,072 codec ids instead of 151,936 text tokens), an untied output head, a RoPE base of 10<sup>6</sup>, and a multimodal RoPE configuration that comes back to bite later. The vocabulary size is a compile-time constant, so I made it overridable and built a TTS variant. The RoPE cos/sin tables are computed on the host, so the base change needed no kernel edit.
2. Depth is a runtime argument. The kernel loops over `num_layers` layers, and `num_layers` is passed at launch. The code predictor has the same per-layer shape as the talker, so I packed its five layers into the same weight layout, gave it its own small KV cache, and called the same compiled binary with `num_layers=5`. Its 15 group-specific embeddings and output heads (2,048 entries each) stay in PyTorch between kernel calls, and the kernel's fixed-size LM head is fed a dummy matrix. It isn't pretty, but it works.
3. A tiny input hook. A TTS decode step consumes a sum of 17 embeddings (16 codebooks plus one text token), so there is no single token id to look up. A separate embedding kernel before every step would add a launch and a dependency per frame. Instead, a negative id now tells the kernel to read a buffer that Python has already filled:

```c
const __nv_bfloat16 *embed_row =
  (input_token_id >= 0) ? embed_weight + input_token_id * HIDDEN_SIZE
                        : hidden_buffer;
```

The same expression goes in at both of the kernel's entry points (persistent and direct decode). Counting the `#ifndef` guard for the vocabulary size, the whole diff against upstream is 14 added and 6 removed lines in a file of about 1,600 lines, comments included. Ordinary token ids behave exactly as before, so the text model still builds and runs from the same source.

The fiddly work was outside the kernel. The talker is primed with an 8-step sequence: three role tokens, four fused codec-tag steps, and the first text token together with codec BOS. Correct conditioning required matching the official generation code exactly, down to three "thinking" codec ids that are easy to miss.

## Results on one RTX 5090

| Metric | Result | Target |
|---|---|---|
| TTFC, first complete codec frame | 50.5 ms | < 90 ms |
| TTFC, streaming, mean of 3 runs | 81.6 ms | < 90 ms |
| TTFC, streaming, all runs and text lengths | 78–98 ms | < 90 ms |
| RTF, non-streaming / streaming | 0.175 / 0.234 | < 0.3 |
| Code predictor, PyTorch | 179 ms/frame (RTF ≥ 2.24) | n/a |
| Code predictor, reused megakernel | 9.8 ms greedy (18.3×) / 10.9 ms sampled (16.4×) | n/a |

Setup: batch size 1, bf16 weights, CUDA 12.8, PyTorch 2.7+, one rented RTX 5090. Timings use `time.perf_counter()` with `torch.cuda.synchronize()` barriers and exclude warm-up. The first-frame TTFC and the non-streaming RTF come from a single 50-frame test utterance (greedy talker, sampled code predictor, vocoder excluded from RTF). The streaming numbers are the mean of 3 runs after one warm-up run. I didn't keep per-run logs, so there is no median, and some streaming runs did go over 90 ms. The 2.24 baseline counts only the predictor (179 ms per 80 ms frame), so it is a lower bound.

The code predictor is what blew the RTF budget. A frame needs 15 dependent predictor steps, and in PyTorch each step was about 70 separate kernel launches across the five layers. On the reused kernel each step is one launch, and RTF fell from at least 2.24 to 0.175.

For scale, the Qwen3-TTS report gives a 97 ms first-packet latency and RTF 0.288 for the same 0.6B 12 Hz model at concurrency 1 <d-cite key="qwen3tts"></d-cite>. That comes from an internal vLLM-based engine <d-cite key="vllm"></d-cite> on unspecified hardware with a 4-frame (320 ms) packet. The hardware and the packet size both differ, and so does where the clock stops, so I don't read my numbers as a speedup over theirs.

### Where the time goes

{% include figure.liquid path="assets/img/2027-04-30-megakernel-reuse-streaming-tts/frame-budget.png" class="img-fluid" %}
<div class="caption">Steady-state compute per 80 ms frame (about 15 ms). The code predictor's 15 sequential launches still dominate.</div>

Time to the first frame breaks down as tokenize 2.3 ms, embedding build 7.2 ms, prefill 24.9 ms, first talker step 3.1 ms, and first code-predictor pass 13.0 ms, for 50.5 ms total. Prefill is the biggest single term because it is eight sequential single-token steps at about 3 ms each. In steady state, roughly 11 of the 15 ms per frame belong to the code predictor.

### Most of the latency win came from ordinary engineering

{% include figure.liquid path="assets/img/2027-04-30-megakernel-reuse-streaming-tts/ttfc-trajectory.png" class="img-fluid" %}
<div class="caption">Streaming TTFC after each change (log scale). Intermediate values are approximate single measurements.</div>

The first streaming number I wrote down was 35,932 ms. The frame loop built a list of every frame (up to 2,048) before handing anything to the audio side. Here is what got it down, in order:

- Turning that list into a generator: about 1,096 ms.
- Warming up the vocoder, whose first call cost 834 ms against 38 ms warm: about 192 ms.
- Warming up the *sampling* path (top-k, softmax, multinomial). I had warmed argmax, which leaves sampling cold. The first sampled predictor call cost 107 ms against 13 ms warm. After that: about 92 ms.
- Batching the text-projection calls (14 ms down to 7 ms) and caching the constant role, special-token, and codec-tag embeddings (about 6 ms): 81.6 ms.

Streaming TTFC only tracks first-frame latency because the first frame goes out as its own 80 ms chunk instead of waiting for a full 10-frame chunk.

Streaming against streaming, 35,932 ms to 81.6 ms is about 440×. You could also divide the same 35,932 ms by the 50.5 ms first-frame number and get 711×, but those two clocks stop at different places. I wouldn't quote 711×.

## What the quality checks show

I scored the five audio files released with the code on a CPU. Because generation doesn't stop on its own (more on that below), I also made trimmed copies: Silero VAD <d-cite key="silerovad"></d-cite>, 250 ms kept after the last speech segment, a fade-out, and one gain step toward −16 LUFS. Intelligibility comes from two deterministic CTC recognizers fine-tuned on LibriSpeech, HuBERT-Large <d-cite key="hubert"></d-cite> and wav2vec 2.0 Large <d-cite key="wav2vec2"></d-cite>, with greedy decoding and Whisper's text normalizer <d-cite key="whisper"></d-cite>. Naturalness comes from UTMOS <d-cite key="utmos"></d-cite> and DNSMOS P.835 <d-cite key="dnsmos"></d-cite>. Only two of the five samples have their input text recorded, and I have no audio from the reference implementation, so every number here is absolute.

I started with Whisper large-v3 for WER and dropped it. Five repeated runs with the default temperature fallback gave pooled WER anywhere from 0.27 to 1.33 on the same two files. A metric that swings that much between runs can't tell you whether a kernel change helped or hurt.

| Sample | WER (HuBERT CTC) | UTMOS (trimmed) | DNSMOS OVRL (trimmed) | Non-speech tail in original file |
|---|---|---|---|---|
| short (5 words) | 0.20 | 3.19 | 2.92 | 2.7 s (68%) |
| e2e test (10 words) | 0.50 | 3.54 | 2.90 | 0.0 s (0%) |
| medium (30 words) | n/a | 3.62 | 3.54 | 12.6 s (53%) |
| long (52 words) | n/a | 4.00 | 3.42 | 21.7 s (52%) |
| streaming demo | n/a | 3.67 | 3.19 | 26.8 s (86%) |

<div>
<p><em>short (5 words)</em></p>
<audio controls preload="none" src="{{ 'assets/img/2027-04-30-megakernel-reuse-streaming-tts/demo_short_trimmed.wav' | relative_url }}"></audio>
<p><em>e2e test (10 words)</em></p>
<audio controls preload="none" src="{{ 'assets/img/2027-04-30-megakernel-reuse-streaming-tts/tts_e2e_test_trimmed.wav' | relative_url }}"></audio>
<p><em>medium (30 words)</em></p>
<audio controls preload="none" src="{{ 'assets/img/2027-04-30-megakernel-reuse-streaming-tts/demo_medium_trimmed.wav' | relative_url }}"></audio>
<p><em>long (52 words)</em></p>
<audio controls preload="none" src="{{ 'assets/img/2027-04-30-megakernel-reuse-streaming-tts/demo_long_trimmed.wav' | relative_url }}"></audio>
<p><em>streaming demo</em></p>
<audio controls preload="none" src="{{ 'assets/img/2027-04-30-megakernel-reuse-streaming-tts/tts_streaming_demo_trimmed.wav' | relative_url }}"></audio>
</div>

The clips above are the trimmed copies. On the raw files, whole-file UTMOS falls to 1.42–3.58 and DNSMOS OVRL to 2.27–3.37.

Scores on the speech itself are middling to decent, with the two shortest clips at the bottom. Two problems remain, and neither is subtle.

The first is spurious syllables. Both CTC models agree exactly: pooled WER is 6/15 = 0.40 on the two known texts, on original and trimmed files alike, with no deleted words. Each clip opens with one inserted syllable ("hello *chir*, how are you", "hello *ber*, this is"). The remaining errors are "TTS" coming out as "t t s" and "megakernel" as "megacernel". I suspect those two are at least partly the recognizers' fault, since LibriSpeech has no word like "megakernel". The inserted syllables are the model's.

The second is that the model doesn't stop. Every sample with a known word count ends exactly at its frame cap, which I set heuristically at twice the frames implied by 2.5 words per second. In other words, the model never emitted end-of-speech in any of these files. Of 104.6 s of released audio, 63.8 s (61%) is non-speech after the utterance. That tail isn't clean silence either. Its RMS sits between −48 and −34 dBFS, two files contain short bursts of babble, and UTMOS on 10-second windows of the tail drops to about 1.2–1.5. Trimming fixes the samples. It doesn't fix the generator.

I took two shortcuts that could explain both. One is positional: the kernel implements 1-D RoPE <d-cite key="roformer"></d-cite>, while the talker is configured for multimodal RoPE with sections [24, 20, 20] <d-cite key="qwen2vl"></d-cite>. With text-only input the three position streams coincide, which is why I assumed I could skip it. I'm less sure of that now. The other is that the official generation code suppresses certain special token ids and mine doesn't. I haven't run the ablation that separates the two, so treat this as a hypothesis, not a diagnosis.

## When does this transfer

The reuse worked because three conditions happened to hold:

- The auxiliary transformer has the same per-layer shape as the main one, so one weight layout and one set of compiled tile sizes fit both.
- Depth is a runtime argument, not a template parameter.
- Everything that differs between the stages (input embedding, vocabulary-specific heads, RoPE tables) lives outside the fused layer loop.

If the hidden size or head layout differs, you need a second build. That costs a compile, nothing worse. The positional case is the dangerous one. If the positional scheme differs inside attention, as it does here, the reused kernel runs fast and is quietly wrong, which I'd take as a worse outcome than a build failure.

Reuse also leaves the sequential structure alone. Each frame still pays for 15 dependent predictor launches, and prefill is still eight single-token steps. Batching the prefill into one multi-token pass and fusing the predictor's per-group loop (embedding lookup, head, sampling) into the kernel are the obvious next cuts.

## What I would do differently

Check the shapes before writing a kernel. Here the kernel I needed already existed, and the work turned out to be a 20-line diff plus a lot of Python plumbing.

Warm up every code path you will actually run. I warmed argmax, shipped sampling, and paid 107 ms on the first call before I noticed.

Pick a deterministic quality metric before optimizing anything. I lost time staring at Whisper numbers that changed every run.

And I would write the end-of-speech test first. Latency is easy to measure and easy to quote, and this pipeline hits its latency targets while still not knowing when to stop talking.
