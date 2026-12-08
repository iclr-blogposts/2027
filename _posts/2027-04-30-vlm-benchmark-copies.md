---
layout: distill
title: "How VLM Benchmarks Copy Each Other"
description: >-
  We checked 58 vision-language benchmarks (138,987 questions total) for reused images and questions: inside a standard 8-test leaderboard suite, 28% of questions share an image with another test in that same 8-test group, mostly word-for-word copies taken from the hardest questions of older benchmarks. Once you re-weight that 8-test average so copied questions aren't counted twice, two-thirds of the 284 models on a major public VLM leaderboard change rank. Worse, when two benchmarks ask the exact same copied question on the same image, small changes in how multiple-choice options are typed flip 5% to 40% of answers on open models, and still flip 3.7% to 4.4% on Claude Opus 5.5 with extended thinking turned on.
date: 2027-04-30
future: true
htmlwidgets: true

authors:
  - name: Anonymous

bibliography: 2027-04-30-vlm-benchmark-copies.bib

toc:
  - name: "1. How 58 benchmarks share images"
    subsections:
      - name: "Two kinds of sharing"
      - name: "Why blind deduplication fails"
  - name: "2. The sieve effect: copied questions are the hard ones"
    subsections:
      - name: "What happens on the OpenCompass leaderboard"
  - name: "3. Option formatting flips answers on copied questions"
    subsections:
      - name: 'The "nan" placeholder options'
      - name: "The image copy matters less than the option format"
  - name: "4. Conclusion: keep the benchmarks, count each question once"

_styles: >
  d-article {
    overflow-x: visible;
  }
  .distill-widget {
    border-top: 1px solid rgba(37, 34, 29, 0.13);
    border-bottom: 1px solid rgba(37, 34, 29, 0.13);
    padding: 8px 0;
    margin: 22px 0 26px 0;
    background: transparent;
  }
  .distill-widget iframe {
    display: block;
    width: 100%;
    border: 0;
  }
  .margin-note {
    font-family: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    font-size: 12.4px;
    line-height: 1.5;
    color: #5b554c;
    border-left: 2px solid #dcd5c8;
    padding-left: 12px;
    margin: 4px 0 16px 0;
  }
  .margin-note strong {
    color: #25221d;
    display: block;
    margin-bottom: 2px;
    font-size: 11.5px;
    text-transform: uppercase;
    letter-spacing: 0.04em;
  }
  .takeaway-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 12px;
    margin: 20px 0 26px 0;
    font-family: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  }
  .takeaway-card {
    background: #f7f5f0;
    border: 1px solid #ddd7cc;
    border-radius: 10px;
    padding: 13px 15px;
    font-size: 13.4px;
    line-height: 1.48;
    color: #4f4a42;
  }
  .takeaway-card .num {
    font-size: 21px;
    font-weight: 750;
    color: #25221d;
    letter-spacing: -0.02em;
    font-variant-numeric: tabular-nums;
    margin-bottom: 3px;
  }
  .takeaway-card .num span {
    color: #246bce;
  }
  d-article table {
    font-family: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    font-size: 13px;
    font-variant-numeric: tabular-nums;
  }
  d-article img[src*="fig_visual_twins_simple"],
  d-article img[src*="fig_copies_harder_clean"] {
    border: 0 !important;
    box-shadow: none !important;
    background: transparent !important;
  }
  .ee-666 {
    position: relative;
    border-bottom: 1px dotted #9b9387;
    cursor: help;
  }
  .ee-666::after {
    content: attr(data-tip);
    position: absolute;
    left: 50%;
    bottom: calc(100% + 7px);
    transform: translateX(-50%) translateY(4px);
    background: #1e1d1b;
    color: #f5f0e8;
    font: 400 12px/1.4 Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    padding: 6px 10px;
    border-radius: 7px;
    white-space: nowrap;
    box-shadow: 0 6px 20px rgba(0, 0, 0, 0.22);
    opacity: 0;
    pointer-events: none;
    transition: opacity 0.14s ease, transform 0.14s ease;
    z-index: 50;
  }
  .ee-666:hover::after, .ee-666:focus::after {
    opacity: 1;
    transform: translateX(-50%) translateY(0);
  }
  .paren-tip {
    position: relative;
    border-bottom: 1.5px dashed #246bce;
    color: inherit;
    cursor: help;
  }
  .paren-tip::before,
  .paren-tip::after {
    position: absolute;
    top: calc(100% + 9px);
    width: 192px;
    padding: 10px 12px;
    font: 500 12px/1.48 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
    white-space: pre;
    text-align: left;
    opacity: 0;
    visibility: hidden;
    pointer-events: none;
    transition: opacity 0.15s ease, transform 0.15s ease, visibility 0.15s;
    z-index: 60;
    box-sizing: border-box;
  }
  .paren-tip::before {
    content: attr(data-ai2d);
    right: 50%;
    background: #ffffff;
    color: #3d3932;
    border: 1px solid #d8d2c5;
    border-right: 1px solid #e5e0d5;
    border-radius: 9px 0 0 9px;
    box-shadow: -6px 10px 24px rgba(37, 34, 29, 0.13);
    transform: translateY(4px);
  }
  .paren-tip::after {
    content: attr(data-mmstar);
    left: 50%;
    background: #f4f8ff;
    color: #163d7a;
    border: 1px solid #c3d7f7;
    border-left: none;
    border-radius: 0 9px 9px 0;
    box-shadow: 6px 10px 24px rgba(37, 34, 29, 0.13);
    transform: translateY(4px);
  }
  .paren-tip:hover::before,
  .paren-tip:focus::before,
  .paren-tip:hover::after,
  .paren-tip:focus::after {
    opacity: 1;
    visibility: visible;
    transform: translateY(0);
  }
  .term-tip {
    position: relative;
    border-bottom: 1.5px dotted #246bce;
    cursor: help;
  }
  .term-tip::after {
    content: attr(data-tip);
    position: absolute;
    left: 50%;
    bottom: calc(100% + 8px);
    transform: translateX(-50%) translateY(4px);
    width: 296px;
    background: #ffffff;
    color: #25221d;
    border: 1px solid #d4cec2;
    border-left: 3px solid #246bce;
    border-radius: 8px;
    padding: 9px 12px;
    font: 400 12.2px/1.48 Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    white-space: pre-line;
    text-align: left;
    box-shadow: 0 10px 26px rgba(37, 34, 29, 0.16);
    opacity: 0;
    visibility: hidden;
    pointer-events: none;
    transition: opacity 0.14s ease, transform 0.14s ease, visibility 0.14s;
    z-index: 65;
    box-sizing: border-box;
  }
  .term-tip:hover::after,
  .term-tip:focus::after {
    opacity: 1;
    visibility: visible;
    transform: translateX(-50%) translateY(0);
  }
---

You're shown a black-and-white school worksheet: hand-drawn arrows connect a hawk, snake, mouse, cricket, and a patch of grass above a middle-school science question; *Which organisms will be most directly affected by a decrease in the amount of grass?* That diagram originally came from `AI2D` <d-cite key="kembhavi2016ai2d"></d-cite> (back from 2016), then turned up again a few years later in `MathVista` <d-cite key="lu2024mathvista"></d-cite>, in `MMStar` <d-cite key="chen2024mmstar"></d-cite> <span class="paren-tip" tabindex="0" data-ai2d="In AI2D:&#10;Options:&#10;A. Insects&#10;B. Hawk and snake&#10;C. Snake and raccoon&#10;D. Mouse and cricket" data-mmstar="In MMStar:&#10;Choices:&#10;(A) Insects&#10;(B) Hawk and snake&#10;(C) Snake and raccoon&#10;(D) Mouse and cricket">with parentheses added around the choice letters</span>, and lastly in `OCRBench v2` <d-cite key="fu2025ocrbenchv2"></d-cite>. All grading today's frontier VLMs on the same patch of grass.

Moreover, if we pass that exact image into a vision-language model twice, once with the four choices on separate lines and once with all four typed on one line, the model flips its answer surprisingly often.

Click around the tabs below to visualize examples of how images get reused across benchmarks:

<div class="l-page" style="margin: 22px 0 26px 0;">
  <iframe src="{{ 'assets/html/2027-04-30-vlm-benchmark-copies/fig1_shared_examples.html' | relative_url }}" frameborder="0" scrolling="no" height="630px" width="100%" style="display:block;border:0;background:#ffffff;"></iframe>
  <div class="caption">
    <strong>Figure 1.</strong> Two ways benchmarks end up with the same image. <em>Left:</em> six benchmarks pull the same four-dog park photo from Microsoft COCO <d-cite key="lin2014coco"></d-cite> and write their own questions. <em>Right:</em> three benchmarks reuse the same <code>AI2D</code> food-web diagram and ask the same question word for word, only changing how the choices are laid out (click <em>Try another example</em> to see a 4-benchmark <code>MMMU</code> copy and the opening food-web worksheet).
  </div>
</div>

Most past work on benchmark leakage asks whether test images snuck into pretraining corpora <d-cite key="mayilvahanan2024does,mayilvahanan2025search,udandarao2024zeroshot,yang2025vlbootstrapping,mmdetect2025,park2026contamination"></d-cite>, or whether years of reusing the same test set inflate scores <d-cite key="recht2019imagenet"></d-cite>. Here we investigate something much simpler: *how much are VLM benchmarks just copying items from each other?*

Hence, we evaluated 58 public VLM benchmarks (`138,987` questions total) and matched every image and question pair across all of them. From there we re-weighted the published table of 284 models on the OpenCompass VLM Leaderboard <d-cite key="duan2024vlmevalkit"></d-cite>, and ran item-by-item experiments on open weights (`Qwen3.5` <d-cite key="qwen2026qwen35"></d-cite>, `LLaVA` <d-cite key="liu2024llava15"></d-cite>, plus six others) as well as `Claude Opus 5.5` to watch what happens when a model sees the same copied question in two different benchmark wrappers.

---

## 1. How 58 benchmarks share images

If you glance at a recent VLM technical report, you'll usually see a big table spanning `AI2D`, `ScienceQA` <d-cite key="lu2022scienceqa"></d-cite>, `MMBench` <d-cite key="liu2024mmbench"></d-cite>, `MMMU` <d-cite key="yue2024mmmu"></d-cite>, `MMMU-Pro` <d-cite key="yue2025mmmupro"></d-cite>, `OCRBench` <d-cite key="liu2023ocrbench"></d-cite>, `OlympiadBench` <d-cite key="he2024olympiadbench"></d-cite>, `EMMA` <d-cite key="hao2025emma"></d-cite>, `ZeroBench` <d-cite key="roberts2025zerobench"></d-cite>, `CharXiv` <d-cite key="wang2024charxiv"></d-cite>, `OmniDocBench` <d-cite key="ouyang2025omnidocbench"></d-cite>, and a dozen others, treated as if each column were a fresh sample.

We checked how much of each benchmark is actually original by hashing and comparing all `138,987` item images at two levels: **exact copies** (identical byte files or lossless re-saves) and **near-identical copies** (resized or re-compressed files matched via perceptual hashes and an SSCD copy-detection network <d-cite key="pizzi2022sscd"></d-cite>).

| Benchmark group | Benchmarks | Questions | Shared images (near-identical) | Shared images (exact copy) |
| :--- | :---: | :---: | :---: | :---: |
| **OpenCompass core** (default 8-test leaderboard) | 8 | 12,986 | **28.3%** | 16.4% |
| **Popular 16** (most cited in recent model reports) | 16 | 36,072 | **17.7%** | 11.7% |
| **Full OpenCompass** (all 21 leaderboard datasets) | 21 | 58,925 | **15.8%** | 11.1% |
| **All 58 benchmarks** | 58 | 138,987 | **15.3%** | 11.2% |

Notice how the smallest group in that table has the worst overlap. In the 8-benchmark OpenCompass core suite, `28.3%` of questions share an image with at least one other benchmark in that suite, almost twice the `15.3%` rate across all 58 benchmarks. Why? Because the most popular "all-in-one" suites get averaged right next to the older benchmarks they pulled items out of. In the right-hand column, `11.1%` to `16.4%` of questions are byte- or pixel-exact duplicates.

Several recent benchmarks collect entirely new images: `CharXiv`, `OmniDocBench`, `RealWorldQA` <d-cite key="xai2024realworldqa"></d-cite>, and `ZeroBench` show `0%` image overlap with the other 57 benchmarks we evaluated. Most of the older and composite benchmarks share far more. Counting each image once across all 58 benchmarks, over 5,000 images appear in at least two benchmarks, and 62 appear in four or more; the four-dog photo from Figure 1 is the only one that appears in six. In `MMStar`, `95%` of the images come from earlier tests. Even a brand-new 2025 reasoning benchmark like `EMMA` <d-cite key="hao2025emma"></d-cite> gets `33%` of its questions from other benchmarks in our set, including <span class="ee-666" tabindex="0" data-tip="Not intentional, we promise!">666</span> exact image copies from `MathVision` <d-cite key="wang2024mathvision"></d-cite>, 160 from `MathVista`, and 65 from `OlympiadBench`.

Pick any square in the grid below to inspect a pair of benchmarks and read the actual questions they ask on shared images:

<div class="l-page" style="margin: 22px 0 26px 0;">
  <iframe src="{{ 'assets/html/2027-04-30-vlm-benchmark-copies/interactive_overlap_explorer.html' | relative_url }}" frameborder="0" scrolling="no" height="1560px" width="100%" style="display:block;border:0;background:#ffffff;"></iframe>
</div>

### Two kinds of sharing

Comparing the question strings attached to each shared image pair splits cross-benchmark reuse into two very different cases. First, **shared photo pools** are mostly harmless: older VQA datasets like `POPE` <d-cite key="li2023pope"></d-cite>, `MME` <d-cite key="fu2023mme"></d-cite>, `OK-VQA` <d-cite key="marino2019okvqa"></d-cite>, `A-OKVQA` <d-cite key="schwenk2022aokvqa"></d-cite>, and `CV-Bench` <d-cite key="tong2024cambrian"></d-cite> all sampled everyday photos out of Microsoft COCO. When two of them land on the same picture of four dogs on a lawn, `86%` of the time the questions have nothing to do with each other (*Is there a dog in the image?* vs. *What are the dogs getting?*).

Then you have **copied questions**, where the exact same test item gets counted twice. Composite suites and follow-up releases (`MMStar`, `MMMU-Pro`, `MM-Vet v2` <d-cite key="yu2024mmvetv2"></d-cite>, `OCRBench`, `MMT-Bench` <d-cite key="ying2024mmtbench"></d-cite>, `EMMA`) pull full items (image, question, and ground-truth answer) straight out of earlier benchmarks. Within this group, `88%` to `99%` of shared images ask the exact same question as the dataset they came from. Since the Hugging Face parquet files rarely include a `source_id` column pointing back to the original item, when averaging benchmark tables together, we don't see the overlap.

### Why blind deduplication fails

At first we wondered why nobody just runs an image embedding model over their evaluation suite and drops near-duplicates automatically. We tried doing roughly that with a copy-detection model, looked through the high-similarity pairs by hand, and quickly saw why automated visual dedup makes a mess:

<div class="l-page">
  {% include figure.liquid path="assets/img/2027-04-30-vlm-benchmark-copies/fig2_visual_twins.png" class="img-fluid" %}
  <div class="caption">
    <strong>Figure 2.</strong> Three pairs that look nearly identical to an image copy detector. <em>Left:</em> the same diagram and question with larger bold labels pasted on. <em>Middle:</em> two unrelated Statista charts sharing a color theme. <em>Right:</em> paired textbook diagrams where shifting a few dots flips the answer.
  </div>
</div>

1. **Edited labels on copied `AI2D` diagrams.** On 49 diagrams borrowed from `AI2D` into `MMStar`, the underlying drawing and answer stay identical, except `MMStar` overlays large bold `A–F` boxes on top of `AI2D`'s tiny letters. Some models read the bigger letters better. Lower-resolution models like `LLaVA` actually lose 15 accuracy points on these 49 items because the bigger white label boxes cover up arrow tips nearby.
2. **Unrelated charts from the same website.** `ChartQA` <d-cite key="masry2022chartqa"></d-cite> scraped bar charts off Statista, and `OCRBench` reuses `ChartQA` items, so both contain Statista charts. One chart plots cruise ship passengers; the other plots European plastic recycling. They share Statista's blue-and-gray bars and layout, so copy detectors score them above <span class="term-tip" tabindex="0" data-tip="Cosine similarity (value ranges from 0 to 1): measures how closely two image-embedding vectors align (1.00 = identical; 0 = not similar at all).">0.92 cosine similarity</span> even though throwing one out would delete a totally unrelated test question.
3. **Paired science diagrams where the answer reverses.** `ScienceQA`, `MMBench`, and `MMStar` include textbook "twin" diagrams, like seven dots on the left side of a membrane (net movement *right*) paired with seven on the right (net movement *left*). Visual embeddings treat them as near-duplicates.

Image similarity alone cannot separate a true duplicate from a shared chart template or a paired science test, so any reliable deduplication has to match the image, the question text, and the ground-truth answer together.

---

## 2. The sieve effect: copied questions are the hard ones

Counting a few hundred items twice in a leaderboard average would cancel out if those repeated items were drawn uniformly from the older datasets. To check whether they are, we ran `Qwen3.5-9B`, `LLaVA-1.5-7B`, and six other open VLMs across all `43,384` items of 14 widely used benchmarks. On shared COCO photos where each benchmark wrote its own question, model accuracy stayed within `0.5` percentage points of unshared photos.

Copied questions look completely different because of how curated benchmarks are constructed. When authors build suites like `MMStar` <d-cite key="chen2024mmstar"></d-cite> or `MMMU-Pro` <d-cite key="yue2025mmmupro"></d-cite>, they first filter out items that text-only LLMs or older VLMs can already answer. For a standalone benchmark, filtering out easy questions is a reasonable design choice. The problem starts when a leaderboard averages that filtered benchmark alongside the older benchmarks it borrowed from: the questions counted twice are specifically the hardest ones in each source benchmark, where models score `7` to `39` percentage points lower than on the rest of the dataset:

<div class="l-body-outset">
  {% include figure.liquid path="assets/img/2027-04-30-vlm-benchmark-copies/fig3_copies_harder.png" class="img-fluid" %}
  <div class="caption">
    <strong>Figure 3.</strong> Accuracy on copied questions minus the rest of the same benchmark (<span class="term-tip" tabindex="0" data-tip="95% confidence interval: range covering the true value 95% of the time when we repeatedly resample the test items.">95% bootstrap CIs</span>). <em>Top:</em> items copied out of <code>SEED-Bench</code> <d-cite key="li2024seedbench"></d-cite>, <code>MMMU</code>, <code>AI2D</code>, <code>ScienceQA</code>, <code>MMBench</code>, and <code>MathVista</code> are much harder than the items left behind. <em>Bottom:</em> inside <code>MMStar</code>, borrowed items are easier than its newly added questions.
  </div>
</div>

Every source benchmark in the top panel of Figure 3 falls well below zero for both models: accuracy on copied items is `20` to `39` percentage points lower on `SEED-Bench` and `16` to `23` percentage points lower on `MMMU`, while `LLaVA-1.5-7B` drops `28` to `31` percentage points on the copied subsets of `AI2D` and `ScienceQA`. In the bottom panel, `MMStar` shifts to `+10` percentage points on both models because its remaining items, which we could not match to another benchmark in this figure, are even harder than the filtered questions it borrowed from earlier benchmarks, whereas in `MMMU-Pro` the items we matched to `MMMU` are about as hard as the ones we could not match.

Counting those copied questions twice shifts a pooled benchmark score by:

$$
\Delta S = r \cdot (\Delta_{\text{hard}} + \delta_{\text{wrap}})
$$

where $$\Delta S$$ is the shift in the pooled score from counting copied items twice, $$r$$ is the fraction of items in the suite that are repeated copies, $$\Delta_{\text{hard}}$$ is the accuracy difference between copied items and unique items on the source benchmarks, and $$\delta_{\text{wrap}}$$ is any additional accuracy shift caused by reformatting the prompt wrapper. Across the eight benchmarks plotted in Figure 3 ($$r = 12.4\%$$), double-counting lowers pooled accuracy by `2.5` to `3.2` percentage points for every model we evaluated, and deduplicating reverses the <span class="term-tip" tabindex="0" data-tip="Macro average: simple unweighted mean across benchmark scores, giving every benchmark equal weight regardless of how many questions it has.">macro average</span> ordering between `Qwen3.5-9B` and `Qwen2.5-VL-7B`.

### What happens on the OpenCompass leaderboard

To see how much double-counting shifts real model rankings, we pulled the published table for all 284 models on the OpenCompass VLM Leaderboard (evaluated with `VLMEvalKit` <d-cite key="duan2024vlmevalkit"></d-cite>). Its headline score is a plain unweighted mean over eight benchmarks: `MMBench`, `MMStar`, `MMMU`, `MathVista`, `OCRBench`, `AI2D`, `HallusionBench` <d-cite key="guan2024hallusionbench"></d-cite>, and `MM-Vet` <d-cite key="yu2024mmvet"></d-cite>.

Out of `MMStar`'s `1,500` items, `941` (`63%`) are copied directly from the other benchmarks in that eight-benchmark suite. Meanwhile, top models on the table frequently sit `0.01` to `0.20` points apart.

When we re-weight the 8-benchmark average by each benchmark's fraction of unique (non-duplicated) items so overlapping slices aren't counted twice, two-thirds of the 284 models move up or down, including 11 of the Top 25. Several familiar head-to-head orderings flip (`GPT-5`, `GPT-5-mini`, `InternVL3-38B`, `Step-1o`, `GPT-4.5`, `Qwen2-VL-72B`, `Claude 3.5 Sonnet`):

| Official Ranks | Official Winner | Winner After Re-Weighting | Official Lead → Re-Weighted Lead |
| :---: | :--- | :--- | :---: |
| **#5 vs. #6** | `JT-VL-Chat-V3.0` (79.89) | **`GPT-5-20250807`** (#5) | +0.01 → **−0.50** |
| **#8 vs. #9** | `BlueLM-2.6-3B` (78.38) | **`GPT-5-mini-20250807`** (#9) | +0.39 → **−0.19** |
| **#8 vs. #10** | `BlueLM-2.6-3B` (78.38) | **`InternVL3-38B`** (#10) | +0.60 → **−0.02** |
| **#8 vs. #11** | `BlueLM-2.6-3B` (78.38) | **`Step-1o`** (#8) | +0.69 → **−0.21** |
| **#20 vs. #23** | `R-4B` (75.53) | **`GPT-4.5`** (#21) | +0.24 → **−0.07** |
| **#26 vs. #27** | `Qwen2.5-VL-32B` (74.79) | **`Qwen2-VL-72B`** (#26) | +0.01 → **−0.15** |
| **#73 vs. #74** | `LLaVA-OneVision-72B` (68.01) | **`Claude3.5-Sonnet`** (#72) | +0.10 → **−0.23** |

Hover over any row in the Top-25 plot below (or toggle the weighting rules at the top) to see how individual rankings move:

<div class="l-page" style="margin: 22px 0 26px 0;">
  <iframe src="{{ 'assets/html/2027-04-30-vlm-benchmark-copies/interactive_opencompass_top25.html' | relative_url }}" frameborder="0" scrolling="no" height="730px" width="100%" style="display:block;border:0;background:#ffffff;"></iframe>
</div>

Why do `BlueLM-2.6-3B`, `JT-VL-Chat-V3.0`, and `R-4B` slip down while `GPT-5`, `Step-1o`, and `GPT-4.5` climb? Each model that drops has an unusually high `MMStar` score relative to its other seven benchmarks, so giving `MMStar`'s borrowed `63%` slice full weight counted those items twice. We also checked that this isn't an artifact of one weighting choice. The toggle above offers three rules: *Count copied items once* (down-weight only `MMStar`'s borrowed `63%`), *Discount both copies* (also down-weight the originals in the source benchmarks), and *Drop MMStar* (average the other seven). Under all three, `BlueLM-2.6-3B` and `R-4B` drop `3` to `5` places and `Step-1o` and `GPT-4.5` climb `2` to `3`.

---

## 3. Option formatting flips answers on copied questions

On `2,107` copied question pairs from our overlap map, we fed models the **exact same image** under both benchmarks' text prompts to check whether a VLM gives the same answer to both copies of the question. The table below tracks right ↔ wrong flip rates (scoring `1` under one benchmark's wrapper and `0` under the other):

| What changed (on the exact same image) | Pairs | `LLaVA-1.5-7B` (right ↔ wrong) | `Qwen3.5-0.8B` (right ↔ wrong) | `Qwen3.5-9B` (right ↔ wrong) | `Claude Opus 5.5` (right ↔ wrong) |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **Exact same prompt** (sanity check) | 58 | 0.0% | 0.0% | 0.0% | 0.0% |
| **Option layout only** (`A: x, B: y` vs. one per line) | 904 | **19.1%** | **16.8%** | **7.9%** | **4.4%** |
| **Shuffled option order** (same choices, new letters) | 920 | **21.5%** | **27.2%** | **8.5%** | **3.7%** |
| **`"nan"` placeholder options** (extra `C: nan, D: nan` choices) | 225 | **18.2%** | **40.4%** | **5.3%** | **4.0%** |
| *For comparison: same prompt, different copy of image* | 5,904 | *3.3%* | *7.6%* | *5.1%* | — |

<div class="caption">
  A flip counts only pairs where one version is answered right (<code>1</code>) and the other wrong (<code>0</code>); picking two different wrong letters doesn't count. For <code>Claude Opus 5.5</code>, we ran all 2,107 pairs with extended thinking at high effort through Claude Code in headless mode, one question per session with no tools, so both versions never appeared together.
</div>

In rows 2 and 3, both benchmarks pass the exact same image and question stem. Simply switching from one choice per line (`A. Yes` / `B. No`) to single-line inline choices (`Options: A: Yes, B: No`) in the exact same A-B-C-D order, or permuting which letter goes with which answer, flips `16.8%` to `27.2%` of outcomes on smaller/older models. Strong `7B–9B` open models (`Qwen3.5-9B`, `LLaVA-OneVision-7B` <d-cite key="li2024llavaonevision"></d-cite>, `InternVL3-8B` <d-cite key="zhu2025internvl3"></d-cite>) still flip `8%` to `10%` of the time, and `Claude Opus 5.5` with extended thinking still flips on `4.4%` of layout pairs (`40/904`) and `3.7%` of shuffled pairs (`34/920`).

Those layout flips also introduce a consistent directional bias. Across the `896` layout-only pairs comparing `MMStar`'s single-line choices against the source benchmark's multi-line choices on the identical image, single-line formatting lowers accuracy by `1.0` to `3.3` percentage points (`−1.9` percentage points on `Qwen3.5-9B`, `−1.0` on `LLaVA-1.5-7B`, and `−3.3` on `Qwen3.5-0.8B`), exceeding the gap between `#5` and `#7` on OpenCompass.

Rotating choice letters across four passes on purpose, the way `MMBench`'s <span class="term-tip" tabindex="0" data-tip="CircularEval: MMBench evaluation rule that rotates the 4 answer choices across 4 passes and only marks the question right if the model gets every rotation right.">CircularEval</span> does, is a genuinely useful stress test because it catches models that default to option `A` or `C` when uncertain. Unplanned template mismatches across benchmarks are different. When `MMStar` formats choices on one line with colons (`A: x, B: y`) while `AI2D` or `ScienceQA` places each choice on its own line (`A. x`), or when `VLMEvalKit` and `lmms-eval` <d-cite key="zhang2025lmmseval"></d-cite> wrap the same dataset in different prompt templates, a `1` to `3` percentage point formatting swing gets folded directly into headline visual accuracy.

### The "nan" placeholder options

Inspecting those flipped prompts also surfaced a table-export artifact in `MMStar` <d-cite key="chen2024mmstar"></d-cite>. When 2-choice or 3-choice items were exported through a 4-column table, blank cells got written out literally as `"nan"` (`Options: A: Yes, B: No, C: nan, D: nan`). That shows up on `139` of `MMStar`'s `1,500` items (`9.3%`).

Capable frontier VLMs and recent `9B` models are largely unaffected: `Claude Opus 5.5` never selected `"nan"` and flipped on `4.0%` of these pairs, about its rate for layout changes alone, and `Qwen3.5-9B` flipped on `5.3%` while selecting `"nan"` under `1%` of the time. The effect is concentrated in smaller or older open models <span class="term-tip" tabindex="0" data-tip="Log-likelihood scoring: picking whichever answer choice the model assigns the highest next-token probability, rather than generating a text response.">scored via log-likelihood</span> (`40.4%` flips on `Qwen3.5-0.8B` and `18.2%` on `LLaVA-1.5-7B`, where `"nan"` is selected as the winning answer `6%–8%` of the time), which can distort small-model baselines and scaling curves unless dummy options are stripped first. You can step through real examples from all three categories below:

<div class="l-page" style="margin: 22px 0 26px 0;">
  <iframe src="{{ 'assets/html/2027-04-30-vlm-benchmark-copies/interactive_copy_flips.html' | relative_url }}" frameborder="0" scrolling="no" height="820px" width="100%" style="display:block;border:0;background:#ffffff;"></iframe>
</div>

Browsing the cards in that viewer, most of the flipped items are plain object counts, basic yes/no checks, or grade-school science diagrams that switch between `1` and `0` solely because `A, B, C, D` sit on one line instead of four, or because the choice letters were permuted.

### The image copy matters less than the option format

We also tested the opposite swap across `5,904` duplicate-image pairs, holding the text prompt fixed word-for-word while substituting the resized or re-encoded copy of the image stored by the other benchmark:

<div class="l-body-outset">
  {% include figure.liquid path="assets/img/2027-04-30-vlm-benchmark-copies/fig4_dup_swap.png" class="img-fluid rounded z-depth-1" %}
  <div class="caption">
    <strong>Figure 4.</strong> Right ↔ wrong flip rates on <code>Qwen3.5-9B</code> (with <span class="term-tip" tabindex="0" data-tip="95% confidence interval: range covering the true value 95% of the time when we repeatedly resample the test items.">95% bootstrap CIs</span>). <em>Top:</em> changing option layout or choice order on the identical image flips 8% of answers. <em>Bottom:</em> holding the prompt fixed and swapping in another benchmark’s copy of the image flips just 3% when pixel dimensions are close, rising to 9%–10% when resolution changes sharply.
  </div>
</div>

Across all `5,904` image swaps, answers flip on only `3.3%` of pairs for `LLaVA-1.5-7B` and `5.1%` for `Qwen3.5-9B`, shifting overall accuracy by under `0.5` percentage points. Breaking `Qwen3.5-9B`'s results down by image size in the bottom panel of Figure 4, swapping in a copy of similar pixel dimensions flips just `3%` of predictions, less than half the `8%` flip rate from reformatting options on the exact same image. Flips reach `9%–10%` only when the other benchmark's copy has substantially lower or higher resolution, since <span class="term-tip" tabindex="0" data-tip="Dynamic-resolution ViT: vision encoder that splits higher-resolution images into more visual patch tokens instead of shrinking every image to one fixed size.">dynamic-resolution ViT encoders</span> split larger images into more visual tokens (useful on tiny chart numbers or diagram labels). Even a large resolution change produces roughly the same `8%–10%` flip rate as changing option line breaks on the identical image, and both remain well below the `27%` flip rate of asking an unrelated question on the same photo. Most cross-benchmark disagreement on copied items comes from option templates and large resolution changes rather than JPEG re-compression.

---

## 4. Conclusion: keep the benchmarks, count each question once

Over the past few years, the VLM community has released an expansive set of benchmarks, built so quickly and in such volume that no researcher can realistically keep track of where every shared diagram or prompt template originated. That rapid growth pushed VLM evaluation forward, by exposing shortcomings in various capabilities, yet averaging overlapping suites into a single headline score now counts hundreds of filtered hard questions twice (or more) and introduces ambiguity over where a model's improvements actually come from. That matters because the gaps researchers/practitioners compare are tiny: in our runs, counting copies twice lowered pooled accuracy by `2.5` to `3.2` points, while top models on OpenCompass often sit `0.01` to `0.20` points apart.

Three practical changes can bring us closer to better VLM evaluation:

1. **Deduplicate or re-weight before averaging.** When computing a multi-benchmark suite score, keep full weight on primary source benchmarks (`MMMU`, `MathVista`, `AI2D`, `MMBench`) and down-weight repeated items inside composite suites (`MMStar`, `MMMU-Pro`, `MMT-Bench`, `EMMA`), or report composite suites separately outside the macro average.
2. **Normalize multiple-choice prompt templates in eval harnesses.** Toolkits like `VLMEvalKit` and `lmms-eval` can strip literal `"nan"` dummy options at load time and use one shared option template across multiple-choice benchmarks, keeping robustness checks (like circular choice rotation) as a separate reported metric.
3. **Ship `(source_dataset, source_id)` columns in new benchmark tables.** Recording item provenance directly in Hugging Face parquet files makes cross-benchmark overlap trivial to audit automatically.

A few limitations. Our overlap map only covers the 58 benchmarks we collected, so copies from benchmarks outside that set go uncounted. On OpenCompass we only had the published per-benchmark scores, so re-weighting adjusts whole benchmarks instead of removing the exact copied items.