# Edge Case

Rare-answer trivia for hackers and engineers. Each game has 7 prompts with 25 seconds per prompt. Only one answer is accepted per prompt, and the rarer it is, the more it scores.

Pick a mode: **Cybersecurity**, **Software Engineering**, or **Combined** (themes alternate). Each day's daily is the same for everyone. Practice mode picks prompts at random.

## Scoring

Rarity is **curated**: every prompt ships with a hand-made answer list sorted into tiers. Player answers don't change it.

| Tier | Points |
|---|---|
| Zero-Day (exactly one hand-picked answer per prompt) | 100 |
| Root Access | 85 |
| Senior | 60 |
| Junior | 30 |
| Copy-Paste (the "clever" answer everybody gives) | 15 |
| Hello World (the obvious answer) | 10 |
| Timeout | 0 |

The maximum score is 700. Wrong answers carry no penalty. Answers are matched with aliases plus a small typo tolerance (none for answers of 4 characters or fewer, or answers containing digits).

## Run it

It's a static site with no build step. Serve the folder, for example:

```
python -m http.server 8123
```

Then open http://localhost:8123.

## Adding prompts

Prompts live in `js/data/cyber.js` and `js/data/software.js`. Each answer is a string written as `"Display name|alias|alias"`. The optional `strip` list names filler words to ignore, such as `"sort"` in "bubble sort".

Run the data check after editing:

```
node tools/validate.js
```

It checks for exactly one Zero-Day per prompt, no empty tiers, and no two answers that normalise to the same key.
