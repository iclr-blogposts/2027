---
layout: distill
title: "One Token Is All You Need to Decide"
description: Many production uses of LLMs are really classification problems in disguise, yet we still pay for multi-token generation and output parsing. We walk through a simple recipe that makes a generative model answer with exactly one label token and show what it buys in accuracy and latency.
date: 2027-04-30
future: true
htmlwidgets: true
hidden: true

mermaid:
  enabled: true
  zoomable: true

authors:
  - name: Anonymous

bibliography: 2027-04-30-one-token-decisions.bib

toc:
  - name: TL;DR
  - name: Why Not Just Generate, or Use an Encoder?
  - name: The One-Token Recipe
  - name: What It Buys You
    subsections:
      - name: Accuracy
      - name: Latency
  - name: Limits and Practical Notes
  - name: Conclusion
---

## TL;DR

- **The problem.** Many LLM calls are really decisions: pick one option from a list given in the request, as in intent routing, topic routing, or moderation.
- **The recipe.** Write the options in the prompt and give each one a single-token key, such as a letter A, B, C. Compute the loss only at the answer position, and at inference read a single token to get the answer. Keys are not tied to fixed labels, so a new set of options needs no retraining.
- **The result.** On the same 31B model, reading one token is 1.7–2.9× faster than generating the label, with accuracy from 1.7 points lower to 3 points higher, and the answer is always well-formed. Through an API gateway the median latency is 0.52–0.64 s, with accuracy close to frontier models.

## Why Not Just Generate, or Use an Encoder?

Jev <d-cite key="typesafe2026systemone"></d-cite> made decision models a known product category. Not every LLM call needs long reasoning; many just need to pick one option, fast and reliably. Many open decision models have followed, and their methods are spread across papers and model cards, each with its own readout: an extra output head, a dedicated architecture, reasoning first and answering after, or reading a single token <d-cite key="ren2026openjev"></d-cite>, an idea that earlier classification work had already used <d-cite key="berdichevsky2025salsa"></d-cite>. Reading one token is not a new idea. This post shows that it is enough in practice: a decoder trained to answer with one option key comes close to frontier models in accuracy, at lower latency, on a stock inference engine. We also look at when it is faster and when it is not.

The older options each have a cost. Standard encoder classifiers <d-cite key="devlin2019bert,liu2019roberta"></d-cite> are fast, but their output head is fixed to one label set, so a new label or a new menu of options means retraining. Generating the label name and parsing it is slow, since the cost grows with the length of the label (left side of the figure below). Constrained decoding <d-cite key="geng2023grammar,willard2023outlines,dong2024xgrammar"></d-cite> fixes format errors, but it still writes out the whole label, and the constraint itself can hurt reasoning <d-cite key="tam2024letmespeak"></d-cite>.

## The One-Token Recipe

<div class="l-page">
  <iframe src="{{ 'assets/html/2027-04-30-one-token-decisions/recipe.html' | relative_url }}" frameborder="0" scrolling="no" height="800px" width="100%"></iframe>
</div>
<div class="caption">Same model, same prompt. Left: the label is generated token by token and parsed. Right: each option in the prompt is tagged with a one-token key, and the answer is read from a single forward pass. Click an example or Replay.</div>

Every option gets a key, and every key is exactly one token. The key can be a reserved token that is already in the model's vocabulary but never used (such as `<unusedN>`), a new special token, or simply a letter code. Letters need nothing new, since the model already knows them; when there are more options than letters, two-letter codes (AA, AB, …) work too, as long as each code is still a single token.

A key must not be tied to a label. Keys are given in the order the options appear, and across the many tasks and sources in the training data the option lists and their order differ, so the same key ends up in front of many different labels. If your data always lists the options in the same order, shuffle them. We do not want the model to learn that one key means one label. If it did, it would only know the labels it saw in training, and at inference time there will always be labels it has never seen. The label text stays in the prompt, so the model has to read the option list to find the right key. This is how we keep the generalization of a decoder LLM.

Reading the letter in front of an option is not new; it is a common way to score multiple-choice questions <d-cite key="robinson2023leveraging"></d-cite>. Without training, it has two known problems. The letter the model reads out often disagrees with the answer it writes out <d-cite key="wang2024myanswer"></d-cite>, and reordering the options changes the answer <d-cite key="zheng2024large,pezeshkpour2023order"></d-cite>. We train the model for this readout, with keys that never stand for a fixed label, similar in spirit to Xue et al. <d-cite key="xue2024strengthened"></d-cite> for multiple-choice questions. After training, both problems become much smaller for our model: the one-token and generated answers agree on 92–99% of rows, and shuffling the options changes accuracy by at most 1.5 points.

The loss is computed at one position only: the position where the answer key should appear. With a gold label it is cross-entropy; with a teacher model it is a KL term to the teacher's probabilities over the keys.

At inference we run one forward pass and read the score of each option key at the answer position. Taking the highest score gives the answer. This is the same as letting the model output exactly one token: in our implementation we set `max_tokens=1` and allow only the option keys. Normalizing the scores instead gives a probability for every option. The four steps and a code sketch are below.

In short, with options $$c_1,\dots,c_K$$ and their keys $$[o_1],\dots,[o_K]$$ written in the prompt $$x$$:

1. **One-token keys.** Tag each option $$c_k$$ with a key $$[o_k]$$ (a reserved token or a letter code), so every answer is exactly one token.
2. **Keys not tied to labels.** No key always goes with the same option. Varied option lists do this naturally; if the order is fixed, shuffle it.
3. **One-position loss.** The loss is taken only at the answer position, where $$P_\theta$$ is the softmax over this prompt's keys only. With a gold label, use cross-entropy. With a teacher, use KL from the teacher's distribution $$q$$ over the options to the model's distribution over this prompt's keys:
   $$\mathcal{L}_{\text{CE}} = -\log P_\theta([o_{y}] \mid x), \qquad \mathcal{L}_{\text{KL}} = \mathrm{KL}\big(q \,\|\, P_\theta([o_{\cdot}] \mid x)\big)$$
4. **Restricted argmax.** One forward pass, argmax over this prompt's keys only:
   $$\hat{k} = \arg\max_k P_\theta([o_k] \mid x)$$
   The output can never be malformed, and the same scores give a probability for every option.

If you use reserved tokens, make their embedding and output rows trainable. Plain LoRA <d-cite key="hu2022lora"></d-cite> leaves them frozen, and untrained they point in nearly the same direction <d-cite key="land2024fishing"></d-cite>. Serving needs nothing special: a stock inference engine <d-cite key="kwon2023efficient,zheng2023sglang"></d-cite> with `max_tokens=1` and the allowed tokens limited to the keys.

The same readout covers three question types. A *choice* question picks one of the listed options. A *yes/no* question is a choice between two options, false and true, and returns the probability of true. A *score* question rates on a scale of 2 to 10 ordered levels, with one key per level. One request can ask several questions about the same state. They run in parallel, one forward pass each, and since the state comes first in every prompt, a prefix cache computes it only once.

A minimal sketch in PyTorch:

```python
keys = [chr(ord("A") + i) for i in range(len(options))]  # A, B, C, ... in option order
# reserved tokens (<unusedN>) or two-letter codes (AA, AB, ...) also work, as long as each key is a single token
prompt = f"Message: {text}\n\nOptions:\n" + "\n".join(f"{k}: {o}" for k, o in zip(keys, options)) \
         + "\n\nReply with only the key of the best option."
ids = tok.apply_chat_template([{"role": "user", "content": prompt}], add_generation_prompt=True, return_tensors="pt")
key_ids = [tok.encode(k, add_special_tokens=False) for k in keys]
assert all(len(k) == 1 for k in key_ids)                  # every key must be ONE token
key_ids = [k[0] for k in key_ids]                         # check it is the token the model emits after the template

logits = model(ids).logits[0, -1]                         # one forward pass
scores = logits[key_ids]                                  # only this prompt's keys
loss = F.cross_entropy(scores[None], torch.tensor([gold]))  # training: one position
# or, with a teacher: F.kl_div(scores.log_softmax(-1), teacher_probs, reduction="sum")
pred = options[scores.argmax()]                           # inference: never malformed
probs = scores.softmax(-1)                                # a distribution over options
```

## What It Buys You

### Accuracy

The recipe is not tied to one model. In principle it applies to any open decoder LLM, for example gpt-oss or Gemma-4 at 26B and 31B; here we report a 31B model trained with the recipe above on existing decision datasets. Besides the gold labels, we also distill from stronger models: at the answer position, the model learns their probabilities over the option keys.

We test on three tasks. Intent routing is an internal set of 587 requests, each routed to one of 12 topics whose definitions are written in the prompt (about 1,200 prompt tokens). Voice end-of-turn detection has 353 call transcripts: has the speaker finished, or will they keep talking? SST-2 is the public sentiment set (872 reviews). The baselines are eight frontier models, three of which think before answering (GPT-5, Gemini-2.5-Pro, Gemini-Pro-3.1). Every model gets the same inputs and is called through the same API gateway, so the serving path is the same for all of them. We also include Jev on SST-2 and voice. The main metrics are accuracy and latency; latency is in the next section.

Accuracy is close to the best frontier models: 86.4 vs. 87.7 on intent routing, 96.7 vs. 96.8 on SST-2, and 94.3 vs. 97.2 on voice. Open decision models we ran with their authors' own code land in the same range: 77.5–87.1 on intent, 95.5–96.9 on SST-2, and 92.6–95.8 on voice (see the Accuracy view of the figure in the next section).

### Latency

<div class="l-page">
  <iframe src="{{ 'assets/html/2027-04-30-one-token-decisions/latency.html' | relative_url }}" frameborder="0" scrolling="no" height="640px" width="100%"></iframe>
</div>
<div class="caption">End-to-end latency per request, median (bar) and p95 (whisker). Switch tasks, switch to Accuracy for each model's accuracy, or to accuracy vs. latency to see the Pareto frontier. The Accuracy view also includes six open decision models, run on our own GPU with each author's released decision code (accuracy only, so they have no latency). Jev is shown on SST-2 and voice only.</div>

Through the gateway, our model answers in about 0.5–0.6 s at the median on all three tasks, and the number barely moves from task to task. However long the label names are, the model outputs a single letter key. What still varies is reading the prompt. Intent routing is a little slower (0.64 s) because its prompt is the longest: the 12 topic definitions add about 1,000 tokens.

To check whether the speed comes from the one-token readout or simply from a different model and network, we ran one more experiment. We served the same 31B model ourselves on one H200 GPU, one request at a time, with no gateway, and answered the same rows in two ways: read one token, or generate the label from the same chat prompt the frontier models received.

<table class="onetok-table">
  <thead>
    <tr>
      <th rowspan="2">Task</th>
      <th rowspan="2">Label length<br>(tokens)</th>
      <th colspan="2">Read one token</th>
      <th colspan="2">Generate the label</th>
      <th rowspan="2">Speed-up</th>
    </tr>
    <tr>
      <th>ms</th><th>Acc. (%)</th>
      <th>ms</th><th>Acc. (%)</th>
    </tr>
  </thead>
  <tbody>
    <tr><td>SST-2</td><td>2.0</td><td>30</td><td>96.6</td><td>53</td><td>96.6</td><td><strong>1.7×</strong></td></tr>
    <tr><td>Voice end-of-turn</td><td>6.5</td><td>43</td><td>94.1</td><td>125</td><td>95.8</td><td><strong>2.9×</strong></td></tr>
    <tr><td>Intent routing</td><td>5.5</td><td>90</td><td>86.4</td><td>175</td><td>83.1</td><td><strong>2.0×</strong></td></tr>
  </tbody>
</table>
<div class="caption"><strong>Same model, two ways to answer.</strong> Median latency per request (ms) and accuracy for one 31B model served on a single H200 GPU, batch size 1, no gateway. Label length is the mean number of tokens the model writes when it generates the label. Median prompt length: SST-2 ≈130 tokens, voice ≈410, intent ≈1,200–1,400. Prefix caching is off in both modes, so both read the full prompt.</div>

<style>
  .onetok-table { border-collapse: collapse; margin: 1.2em auto 0.4em; font-size: 0.92em; }
  .onetok-table th, .onetok-table td { padding: 0.35em 0.9em; border: none; text-align: right; }
  .onetok-table th:first-child, .onetok-table td:first-child { text-align: left; }
  .onetok-table thead tr:first-child th { border-top: 2px solid currentColor; }
  .onetok-table thead tr:last-child th, .onetok-table thead th[rowspan] { border-bottom: 1px solid currentColor; }
  .onetok-table thead th[colspan] { text-align: center; border-bottom: 1px solid rgba(128,128,128,.5); }
  .onetok-table tbody tr:last-child td { border-bottom: 2px solid currentColor; }
</style>

Reading one token is 1.7× faster on SST-2, 2.9× on voice, and 2.0× on intent routing. The gain comes from the decode steps saved, so it grows with the label length (2.0 tokens on SST-2, 6.5 on voice). We turned the prefix cache off in both modes so that both read the full prompt. With the cache on, the gap on intent shrinks to 1.1×, because its generate prompt starts with the same long topic definitions for every request, which the cache skips. Accuracy is within 2 points either way on SST-2 and voice, and 3 points higher with one token on intent. The model itself is fast (30–90 ms here); most of the 0.5 s seen through the gateway is network and gateway overhead. A same-backbone comparison was also reported for Open-Jev (4.9×) <d-cite key="ren2026openjev"></d-cite>; here we show how the gain depends on the label length.

## Limits and Practical Notes

**Only fixed answers.** The model can only pick from the options it is given: one choice, a yes/no, or a score. It cannot write a reply, extract a span of text, or fill in a tool argument. Any reasoning has to happen inside a single forward pass, with no visible chain of thought.

**The latency gap shrinks under load.** The latencies above were measured one request at a time. In an earlier load test with an older model on a different task, the one-token readout had the lower median latency at every arrival rate, but its relative advantage shrank as the server got close to capacity (from about 40% to 20% at the median), and at batch size 32 the two had about the same throughput. This is likely because, when the generated label is only a few tokens long, most of the work under load is reading the prompt, and both approaches pay for that.

**Some tasks stay hard.** The figure below shows 18 models on 10 real enterprise decision tasks. On some of them, such as multi-turn planning and routing under instruction constraints, every model does only moderately well. A faster readout does not change that; these tasks have to be improved through model training or better training data.

<div class="l-page">
  <iframe src="{{ 'assets/html/2027-04-30-one-token-decisions/task_spread.html' | relative_url }}" frameborder="0" scrolling="no" height="600px" width="100%"></iframe>
</div>
<div class="caption">Accuracy of 18 public decision models on 10 enterprise decision tasks. Each dot is one model; the black tick is the median. Most tasks score high for most models; on the three orange tasks the median model is below 75% and even the best model reaches at most about 80%.</div>

## Conclusion

We described a simple recipe for turning a generative LLM into a decision model: write the options in the prompt, give each one a single-token key, train at the one answer position, and read the answer from one forward pass. On the same model, reading one token was 1.7–2.9× faster than generating the label, with accuracy from 1.7 points lower to 3 points higher, and the answer is always well-formed. The readout does not make a model know more; tasks that are hard for every model still have to be improved through training and data. A natural next step is multi-label decisions, trained against a soft target over the option keys, motivated by recent analysis of LLM multi-label classification <d-cite key="ma2025multilabel"></d-cite>.

<script>
  // Size each figure iframe to its content, so there is no empty gap above the caption.
  document.querySelectorAll("iframe").forEach(function (f) {
    function fit() {
      try {
        var d = f.contentDocument;
        if (!d || !d.body) return;
        var cs = d.defaultView.getComputedStyle(d.body);
        var h = d.body.getBoundingClientRect().height + parseFloat(cs.marginTop) + parseFloat(cs.marginBottom);
        if (h > 0) f.style.height = Math.ceil(h) + "px";
      } catch (e) {}
    }
    f.addEventListener("load", function () {
      fit();
      try {
        new ResizeObserver(fit).observe(f.contentDocument.body);
      } catch (e) {}
    });
    fit();
  });
</script>
