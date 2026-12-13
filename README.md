# Edge Case

Rare-answer trivia for hackers and engineers. Each game has 7 prompts with 25 seconds per prompt. Only one answer is accepted per prompt, and the rarer it is, the more it scores.

Pick a mode: **Cybersecurity**, **Software Engineering**, or **Combined** (themes alternate). Each day's daily is the same for everyone. Practice mode picks prompts at random.

The home page is the surface of the same stack the answers fall through: scroll down and the bug drops through every tier. The typed example uses a prompt that is not in the game, so it never spoils a round.

Built with React, TypeScript and Vite. It's a fully static site: no server, no API keys, nothing that costs money to run.

## Scoring

| Tier | Points |
|---|---|
| Zero-Day (exactly one hand-picked answer per prompt) | 100 |
| Root Access | 85 |
| Senior | 60 |
| Junior | 30 |
| Copy-Paste (the "clever" answer everybody gives) | 15 |
| Hello World (the obvious answer) | 10 |
| Timeout | 0 |

The maximum score is 700. Wrong answers carry no penalty.

### How an answer is judged

Every prompt ships with a hand-made answer list sorted into tiers, roughly 5,000 answers across 31 prompts. Matching runs in the browser:

- Case, accents and punctuation are ignored, and so is filler like "the", or a prompt's `strip` words ("sort" in "bubble sort", "Amazon" in "Amazon S3").
- Aliases count: "JS", "XSS", "postgres", "k8s".
- Small typos are forgiven: none for answers of 4 characters or fewer or answers containing digits, 1 for up to 8 characters, 2 for longer ones. If a typo is equally close to two answers, the player is asked to be more specific.

An answer that isn't on the list is rejected ("Not in the database").

### The drop

The question page is the first frame of the drop: same floor, bug in the same spot (`ANCHOR_PX` and `--screen-layer` are shared), so a submitted answer falls from where it hung.

After each round the page becomes the stack, one full-height layer per tier, with Hello World at the top and Zero-Day at the bottom. A bug carrying your answer breaks through the floors, slows in every layer and stops in yours. Real answers to the prompt sit in the layer they belong to, and after landing you can scroll (or "Dig deeper") to see what was below. Click or press Enter to skip. With "reduce motion" on, the result shows at once.

The results page opens with a drop log: one thread per round, hanging at the depth it reached.

Layers, floors and the bug share `src/components/stack.css` between the home page and the drop. Timing lives in `src/game/descent.ts`, the layer backdrops in `src/components/LayerArt.tsx`, and the number of answers shown per layer in `src/components/Reveal.tsx`.

## Run it

```
npm install
npm run dev        # http://localhost:5173
```

## Deploy

```
npm run build      # outputs static files to dist/
```

Upload `dist/` to any static host, such as GitHub Pages, Netlify, Cloudflare Pages or your own web server. `npm run preview` serves the build locally to check it first. If the game lives in a subfolder of your site, set `base` in `vite.config.ts` (for example `base: "/edgecase/"`).

## Project layout

```
shared/          game data and logic
  prompts/       curated prompt data (cyber.ts, software.ts)
  matcher.ts     normalisation + typo-tolerant matching
  tiers.ts       tier names, points, emoji
src/             React app (components/, game/session.ts)
tests/           vitest: data integrity, matcher, descent
```

## Adding prompts or answers

Add entries to `shared/prompts/cyber.ts` or `shared/prompts/software.ts`. Each answer is written as `"Display name|alias|alias"`. The optional `strip` list names filler words to ignore.

Then run:

```
npm test
```

It checks for exactly one Zero-Day per prompt, no empty tiers, no two answers that normalise to the same key, and that every answer matches itself.

Changing the prompt list changes which prompts each daily picks, so make such changes before launch or accept that dailies shift.
