---
layout: distill
title: Can LLMs Beat a Simple Ludo Bot?
description: Can language models turn individual legal moves into winning play in a game of Ludo? We evaluate models on handcrafted spots and full games against different baselines, to examine decision-making and performance. The best model, gpt-oss-120b, won 50 of its 100 games against a simple rule-based bot, just matching it.
date: 2027-04-30
future: true
htmlwidgets: true
hidden: true

# Anonymize when submitting
authors:
  - name: Anonymous

# authors:
#   - name: Author Name
#     affiliations:
#       name: Affiliation

# must be the exact same name as your blogpost
bibliography: 2027-04-30-can-llms-beat-a-ludo-bot.bib

# Add a table of contents to your post.
toc:
  - name: TL;DR
  - name: How LudoBench Works
  - name: Experimental Setup
  - name: What we found
    subsections:
      - name: LLMs struggle to beat a simple bot
      - name: Reasoning for the win
      - name: Bigger isn't always better
  - name: Limitations
  - name: Conclusion
---

Code: [anonymous repository](https://anonymous.4open.science/r/ludobench-E9F0/)

Original LudoBench paper: [arXiv](https://arxiv.org/abs/2604.05681)

## TL;DR

Can language models turn individual legal moves into winning play in a game of Ludo? We evaluate models on handcrafted spots and full games against different baselines, to examine decision-making and performance. The best model, gpt-oss-120b, won 50 of its 100 games against a simple rule-based bot, just matching it.

Computers have long surpassed humans in various board games such as Chess, Go, and Backgammon. What about Large Language Models (LLMs) then? You might think that LLMs would play well, right? Turns out, that isn't the case. LLMs tend to perform poorly in most of the games, as documented by various research papers, such as GTBench <d-cite key="duan2024gtbench"></d-cite>, BALROG <d-cite key="paglieri2025balrog"></d-cite>, ChessArena <d-cite key="liu2026chessarena"></d-cite>.

And in Ludo, LLMs struggle to beat even a simple rule-based bot, as our results show. There are LLM benchmarks for most of the popular games, but Ludo had only one, [LudoBench](https://arxiv.org/abs/2604.05681) <d-cite key="jain2026ludobench"></d-cite>, which tested only single positions. So we extended it.

{% include figure.liquid path="assets/img/2027-04-30-can-llms-beat-a-ludo-bot/hero.png" class="img-fluid" %}
<div class="caption">
    How well can an LLM play Ludo?
</div>

We present an extension of LudoBench, a benchmark to evaluate the performance of LLMs in playing Ludo. It builds upon LudoBench where the evaluation of LLMs is done solely based on the handcrafted spots. We further extend this, by including full-game evaluation against a baseline bot and games between LLMs, and testing many more models. These terms are explained in the upcoming parts.

Ludo is particularly interesting because it combines randomness (dice rolls) and complete information (a fully observable game state). Players know the positions of all tokens and the current dice roll, but they must choose a move by weighing its immediate effects against the future outcomes.

A quick reminder of the game rules:

- Setup: Players start with four tokens each, and the highest roller goes first.
- Leave base: Roll a 6 to bring a token out of base onto your start square.
- Move: Choose one legal piece and advance it by the number rolled on dice.
- Capture: Land on an opponent's token on a non-safe square to send it back to their base.
- Safe squares: Tokens on safe squares can't be captured there, and can share it.
- Stacking: Two of your own tokens can't share a non-safe square.
- Home path: Enter your own home path and land exactly on its final square to finish.
- Extra roll: Rolling a 6 gives you an extra chance to roll.
- Win: Be the first to bring all 4 tokens to the home square.

{% include figure.liquid path="assets/img/2027-04-30-can-llms-beat-a-ludo-bot/board.png" class="img-fluid" %}
<div class="caption">
    The Ludo game board: 52 squares numbered 0–51, each player's start square, the safe squares (outlined), and each player's own home path ending in the center. Tokens still in base are numbered −1.
</div>

## How LudoBench Works

We tested how LLMs play Ludo in two settings: single positions, which we call "spots", and full games.

Each spot shows a certain scenario which may happen during gameplay, and the LLM chooses which piece to move in that scenario. We compare its choice against the search player, a strong bot (described in the next section), which is taken to be the standard to match. The LLMs are evaluated on 520 hand-made spots across 12 categories (e.g. capture an opponent, or move to a safe square).

The full game evaluation makes an LLM play against the heuristic bot, a simple rule-based bot. Each LLM plays 100 games against this bot. We chose it as the opponent as it plays at a moderate level of difficulty (better than random, worse than the search player), and has a fixed, consistent strategy.

But why two evaluation methods? Well, each serves a different purpose:

- Spot based evaluations let us create specific situations under which we want to evaluate the model, which may not occur in full games, and check its decision-making.
- Full games allow us to assess how well a model plays overall, based on its win rate, as a result of all its decisions over a game, which the spots can't tell us.

Our benchmark also provides an environment for the models to play in. It simulates the dice, lists the legal moves, and decides the winner in case of the full-game evaluation. It also stores the statistics for analysis.

Every model replies in the same format, with the reason first then the piece. Here is a sample of a response from Claude Sonnet 5.5 on a spot:

```json
{
  "reason": "Moving token 0 from 2 to 4 captures the opponent token on square 4, which is 
             not a safe square, and sends it back to base. Token 1 at 22 would only move 
             to 24 with no benefit.",
  "piece": 0
}
```

The reason comes first so that the model can think through the board before having to decide on a piece.

This response is then checked by the environment, and if valid, it updates the board. If not, in games, it falls back to choosing a random legal move, and records the reply as invalid. In case of spots, the environment checks whether the model agrees with the search player, and invalid replies count as wrong.

{% include figure.liquid path="assets/img/2027-04-30-can-llms-beat-a-ludo-bot/spot_eval.gif" class="img-fluid" %}
<div class="caption">
    How a spot is evaluated: a saved position is loaded, the model picks a token to move, the environment checks that the move is legal, and we compare it with the search player's choice.
</div>

## Experimental Setup

We tested 40 LLMs from many AI companies. 39 of the models were tested on spots, and 29 on full games. The models we tested include small models (run on a laptop, using Ollama), larger open models (run on a GPU cluster), and API models (from NVIDIA, Amazon Bedrock, and OpenRouter). Some frontier models, such as Claude Opus 5.5 and Grok 4.7, answered spots only, because full games were too expensive.

We also ran 1v1 games between four models (gpt-oss-120b, Qwen3 235B, Mistral Large 3, Gemma 3 12B), and four-player games among them, and more four-player games with the heuristic included as one of the players.

Some of the models are reasoning models, meaning they have a hidden step-by-step thinking phase before answering, while others answer directly.

The metrics we used for these experiments are:

- Win rate: the percentage of games the model wins
- Agreement for spots: the percentage of spots where the model picks the same move as the search player
- Invalid move rate: the percentage of replies that aren't a legal move, which include a move that the rules don't allow, a reply in the wrong format, or no answer at all (e.g. if cut off by the length limit)

The baselines and reference in our benchmark are listed below:

- The random bot picks a random legal move.
- The heuristic bot follows a fixed priority list: capture if it can, otherwise move a token into its home path, bring out a new token, move to a safe square, or advance its furthest token.
- The search player looks two moves ahead. For each move it could make, it considers every dice roll the opponent might get and the opponent's best reply to it, then picks the move with the best expected outcome. The diagram below shows how it chooses.

<div class="l-page">
{% include figure.liquid path="assets/img/2027-04-30-can-llms-beat-a-ludo-bot/search_diagram.png" class="img-fluid" %}
</div>
<div class="caption">
    How the search player chooses a move: for each move it could make, it takes the opponent's best reply to every dice roll, averages the resulting agent scores (its rating of the position) over the six rolls, and picks the move with the highest average (move 2 here).
</div>

{% include figure.liquid path="assets/img/2027-04-30-can-llms-beat-a-ludo-bot/meme.jpeg" class="img-fluid" %}
<div class="caption">
    Our three baseline players, from strongest to weakest.
</div>

## What we found

### LLMs struggle to beat a simple bot

The best model, gpt-oss-120b, won 50 of its 100 games against the heuristic bot, just matching it. For comparison, a random bot wins 14% against the heuristic bot, the heuristic bot wins 48% against another heuristic bot, and a search player that looks two moves ahead wins 61%. So the LLMs' win rates seem to fall between those of the random and heuristic bots.

{% include figure.liquid path="assets/img/2027-04-30-can-llms-beat-a-ludo-bot/main_win_rates_blog.png" class="img-fluid" %}
<div class="caption">
    Win rate of each model against the heuristic bot over 100 games. Orange represents reasoning models. Dashed lines represent the random bot, the heuristic bot against itself, and the search player.
</div>

In the 1v1 matches between four models (gpt-oss-120b, Qwen3 235B, Mistral Large 3, Gemma 3 12B), gpt-oss-120b beat every other LLM by a large margin. In these games, the models ranked in about the same order as their win rates against the heuristic bot. When the heuristic bot was included in the 4-player matches, the bot still won the most (42% against gpt-oss-120b's 33%), once again suggesting that none of the LLMs could beat the simple rule-based heuristic bot.

### Reasoning for the win

The four models that reasoned during games were the top four models (as shown in the above figure), winning 40-50% of the games, while no other model won more than 37%. Even a frontier model like Kimi K3.1 won only 20% of games with reasoning off, and on spots, turning on reasoning took its agreement from 66% to 75%, so it would likely have helped in games too, though we didn't test this.

Surprisingly, a small amount of reasoning is enough. For example, of the four reasoning models, three used a low amount of reasoning, while only Nemotron 3.5 Lightning reasoned about 20-30 times as much, and won about the same amount. Increasing the amount of reasoning can improve performance, as shown by Kimi K3.1's spot agreement, which rose a little at each step. Gemma 4 E4B showed a major improvement when reasoning was switched on. But for gpt-oss-20b it backfired, making its spot agreement fall from 77% to 65% to 31%. With medium reasoning it overthought and ended up choosing a worse move, and with high reasoning most answers hit the limit before it picked a move (making it invalid), though most of its valid answers were right. So overall, it seems that just allowing the model to reason improves results, while the amount of reasoning matters much less.

<div class="l-page">
{% include figure.liquid path="assets/img/2027-04-30-can-llms-beat-a-ludo-bot/side_thinking_blog.png" class="img-fluid" %}
</div>
<div class="caption">
    How often each model picked the same move as the search player at each reasoning setting. More reasoning helped Kimi K3.1 and Gemma 4 E4B, but hurt gpt-oss-20b.
</div>

### Bigger isn't always better

The size of a model is its number of parameters and bigger models are usually expected to be smarter but are more expensive. In our experiments, the model's size didn't clearly help. For example, among the Qwen3.5 models, the smallest (0.8B parameters) won as much as the largest (122B), with the win rates fluctuating as the size was increased. Even among the Gemma 4 models, a smaller one (12B) beat the largest one (31B). And Nemotron 3.5 Lightning beat Nemotron 3.5 Super (won twice as many), though it was a quarter the size. But Lightning reasons and Super doesn't, which again agrees with the reasoning pattern. Only gpt-oss showed a small improvement from its size in games. Size did have an effect in one sense though: the two smallest Qwen3.5 models made invalid moves 8-12% of the time, while the rest didn't even cross 2%.

{% include figure.liquid path="assets/img/2027-04-30-can-llms-beat-a-ludo-bot/size_families_blog.png" class="img-fluid" %}
<div class="caption">
    Win rate by model size within two model families. The lines zigzag rather than rise, showing no clear trend with size.
</div>

On the spots, most frontier models were near the top, though they are not necessary to perform well. For example, GLM 5.3 Flash performed at their level though much cheaper, and the open-weight gpt-oss models were also at their level.

## Limitations

In case of spot-based evaluation, the search player might be an imperfect reference, since a model can disagree with it, and still be strategically reasonable.

Due to budget constraints, we made Kimi K3.1 play only 50 of the 100 games that we planned for each model, and some frontier models were only tested on spots, and Claude Opus 5.5 and Grok 4.7 were evaluated only on 130 of the 520 spots.

We also tried providing the previous move history, updated as the game proceeded. But after trying this for a few models, we found that it did not help the model's performance, so we didn't continue with it.

The main limitation was evaluating the reasoning effort only on spots, so its effect on full games remains unevaluated.

## Conclusion

The best model we tested on full games was gpt-oss-120b, which won 50 of the 100 games it played against the heuristic bot, just matching its level, while the search player won 61%. The main factor that made an LLM win more is whether it reasoned, not necessarily its size or cost. With more budget and access to frontier models, we would replay the full games with varying reasoning effort.
