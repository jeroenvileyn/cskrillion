# Games

Short daily games about cybersecurity and software engineering, with one shared nickname, streak and scoreboard. Every daily is the same for everyone and resets at local midnight.

| Game | What you do | Rounds | Max |
|---|---|---|---|
| **Edge Case** | Name the rarest answer you can think of for a prompt. The obvious answer barely scores. | 7 × 25 s | 700 |
| **Spot the Bug** | Read a short snippet and tap the line with the bug, in as few tries as you can. | 5 × 60 s | 500 |

- **Hub page** at the site root: one card per game, today's results, and a streak that counts any game played.
- **Daily scoreboard** per game and mode, plus an all-time ranking. Players pick a nickname once; it's shared by every game.
- **Shareable results** as coloured squares, with your placing.

Built with React, TypeScript and Vite. The games are a static site (GitHub Pages). The scoreboard is a small Cloudflare Worker with a D1 (SQLite) database. Without the Worker, the games still work without a scoreboard.

## Edge Case

Modes: **Cybersecurity**, **Software Engineering**, or **Combined** (themes alternate). Only one answer is accepted per prompt, and the rarer it is, the more it scores.

| Tier | Points |
|---|---|
| Zero-Day (exactly one hand-picked answer per prompt) | 100 |
| Root Access | 85 |
| Senior | 60 |
| Junior | 30 |
| Copy-Paste (the "clever" answer everybody gives) | 15 |
| Hello World (the obvious answer) | 10 |
| Timeout | 0 |

Every prompt ships with a hand-made answer list sorted into tiers, roughly 5,000 answers across 31 prompts. Matching runs in the browser:

- Case, accents and punctuation are ignored, and so is filler like "the", or a prompt's `strip` words ("sort" in "bubble sort", "Amazon" in "Amazon S3").
- Aliases count: "JS", "XSS", "postgres", "k8s".
- Small typos are forgiven: none for answers of 4 characters or fewer or answers containing digits, 1 for up to 8 characters, 2 for longer ones. If a typo is equally close to two answers, the player is asked to be more specific.

An answer that isn't on the list is rejected ("Not in the database"). Wrong answers carry no penalty.

### The drop

The home page is the surface of the same stack the answers fall through: scroll down and the bug drops through every tier. The typed example uses a prompt that is not in the game, so it never spoils a round.

The question page is the first frame of the drop: same floor, bug in the same spot (`ANCHOR_PX` and `--screen-layer` are shared), so a submitted answer falls from where it hung.

After each round the page becomes the stack, one full-height layer per tier, with Hello World at the top and Zero-Day at the bottom. A bug carrying your answer breaks through the floors, slows in every layer and stops in yours. Real answers to the prompt sit in the layer they belong to, and after landing you can scroll (or "Dig deeper") to see what was below. Click or press Enter to skip. With "reduce motion" on, the result shows at once.

The results page opens with a drop log: one thread per round, hanging at the depth it reached.

Layers, floors and the bug share `apps/edge-case/src/components/stack.css` between the home page and the drop. Timing lives in `apps/edge-case/src/game/descent.ts`, the layer backdrops in `apps/edge-case/src/components/LayerArt.tsx`, and the number of answers shown per layer in `apps/edge-case/src/components/Reveal.tsx`.

## Spot the Bug

Modes: **Security** (injection, overflows, broken auth, crypto mistakes; each with its CWE), **Logic** (off-by-ones, async traps, floating point, language gotchas), or **Mixed** (three security, two logic).

Each snippet is 4–20 lines in Python, JavaScript/TypeScript, C, Go, Java, PHP, SQL, Bash, Rust or C#, with exactly one bug. Tap a line:

| Found on | Points |
|---|---|
| 🟩 First try | 100 |
| 🟨 Second try | 50 |
| 🟧 Third try | 20 |
| 🟥 Out of tries or out of time | 0 |

After each snippet you see what's wrong, the fixed line, and a link to the CWE. Scoring is on tries, not speed, so the server can check every score. Days walk through the snippet pool, so a snippet doesn't come back in the same mode until the whole pool has been used. There are 27 security and 27 logic snippets: about five weeks of Security or Logic dailies before a repeat.

## How the scoreboard stays fair

- **The server re-scores every submission.** The browser sends only what the player did (Edge Case: the accepted answers; Spot the Bug: the lines clicked). The Worker works out that day's prompts or snippets itself and scores them with the same code as the game, so an edited score in the browser changes nothing.
- **Only today's daily counts.** That's the player's local date, and the server accepts UTC ±1 day to cover every time zone. Each browser gets one submission per daily per game and mode; the first run stands. Practice games never count. A round left open (reload, quit) counts as missed, so you can't peek and come back.
- **Nicknames are unique** regardless of case, spaces or punctuation (`Neo` = `n.e.o`). They're limited to 2–16 letters, digits, spaces and `_ - .`, and a short blocklist rejects obvious slurs.
- **Writes are rate-limited** per IP (30 an hour by default).

What it can't stop: someone could look answers up while playing, or script fake submissions with fresh browser ids. For a fun site game that's acceptable. If it becomes a problem, Cloudflare Turnstile is the next step.

## Run it locally

```
npm install
npm run db:init    # creates the local scoreboard database (once)
npm run dev        # hub on http://localhost:5173, scoreboard API on http://localhost:8787
```

The games are at `/edge-case/` and `/spot-the-bug/`. `npm run dev:web` runs the site alone, without the scoreboard API. The local API uses a local SQLite copy under `.wrangler/` and needs no Cloudflare account.

## Deploy

There are two parts: the **scoreboard API** on Cloudflare, and the **site** on GitHub Pages.

### 1. The scoreboard API (Cloudflare Worker + D1, free tier)

```
npx wrangler login                 # opens a browser to sign in to (or create) a Cloudflare account
npx wrangler d1 create games       # prints a database_id
```

1. Paste that `database_id` into [wrangler.toml](wrangler.toml).
2. Add your site to `ALLOWED_ORIGINS` there, for example `"https://example.com,http://localhost:5173"`. Use the origin only: no path, no trailing slash.
3. Create the tables and deploy:

```
npm run db:init:remote
npm run deploy:api                 # prints the API URL, e.g. https://games-api.<you>.workers.dev
```

To check it's running, open `<API URL>/api/health`; it should show `{"ok":true}`.

### 2. The site (GitHub Pages)

The workflow in [.github/workflows/pages.yml](.github/workflows/pages.yml) runs the tests, builds and publishes on every push to `main`. One-time setup in this repository on GitHub:

1. **Settings → Pages → Build and deployment → Source:** pick **GitHub Actions**.
2. **Settings → Secrets and variables → Actions → Variables:** add `VITE_API_URL` with the API URL from step 1.
3. *Recommended:* let the workflow redeploy the Worker too, so the site and the scoreboard always use the same prompts and snippets. In the Cloudflare dashboard, create an API token from the **Edit Cloudflare Workers** template. Add it as the repository **secret** `CLOUDFLARE_API_TOKEN`, and your Cloudflare account id as the **variable** `CLOUDFLARE_ACCOUNT_ID`.
4. Push to `main`, or run the workflow by hand from the **Actions** tab.

**Where it shows up:** if your domain is set as the custom domain of your user site (the `<username>.github.io` repository), every project site is served under it, at `https://your-domain/<repository-name>/`. Rename this repository to `games` to get `https://your-domain/games/`, with the games at `/games/edge-case/` and `/games/spot-the-bug/`; link to it from your main site. To use another path, set a `VITE_BASE` variable to match. To serve it from its own subdomain instead (for example `play.your-domain`), set that as this repository's custom domain, add the CNAME record at Combell, and set `VITE_BASE` to `/`.

Either way, the origin players see must be in `ALLOWED_ORIGINS`, or the scoreboard calls are blocked.

### Moderation

Remove a player and all their scores:

```
npx wrangler d1 execute games --remote --command "DELETE FROM scores WHERE client_id IN (SELECT client_id FROM players WHERE nickname = 'BadName'); DELETE FROM players WHERE nickname = 'BadName';"
```

List today's top Spot the Bug (Mixed) players:

```
npx wrangler d1 execute games --remote --command "SELECT p.nickname, s.points, s.answers FROM scores s JOIN players p USING (client_id) WHERE s.game = 'spot-the-bug' AND s.day = date('now') AND s.mode = 'mixed' ORDER BY s.points DESC LIMIT 20;"
```

## Project layout

```
apps/
  index.html, hub/     the games hub (site root)
  edge-case/           Edge Case: index.html + src/ (React; game/descent.ts drives the drop animation)
  spot-the-bug/        Spot the Bug: index.html + src/ (React)
core/                  browser code shared by every game: profile (nickname, streaks), API client,
                       Leaderboard, Nickname, effects, styles.css (every page), kit.css (Spot the Bug, hub)
shared/                logic used by the browser *and* the Worker
  games.ts             the list of games, their modes and launch days
  daily.ts             dates and seeded randomness
  scorers.ts           server-side scoring for every game
  nickname.ts, api.ts  nickname rules, API types
  edge-case/           prompts, matcher, tiers, daily selection, scoring
  spot-the-bug/        snippets (security.ts, logic.ts), daily selection, scoring
worker/                scoreboard API: app.ts (routes), index.ts (Worker entry), schema.sql
tests/                 vitest: Edge Case data, matcher and descent, Spot the Bug snippets, scoreboard API (on node:sqlite)
```

## Adding content

**Edge Case prompts or answers:** add entries to `shared/edge-case/prompts/cyber.ts` or `software.ts`. Each answer is written as `"Display name|alias|alias"`. The optional `strip` list names filler words to ignore.

**Spot the Bug snippets:** add to `shared/spot-the-bug/snippets/security.ts` or `logic.ts`. `bug` is text that appears on the buggy line and on no other line (a list when several lines count). Security bugs need a `cwe`.

Then run:

```
npm test
```

It checks, among other things: one Zero-Day per prompt and no clashing answers; for snippets, that every `bug` marker matches exactly one line and that the bug line isn't duplicated elsewhere in the snippet.

Adding or removing prompts or snippets changes which ones the dailies pick. Deploy such changes **right after midnight**. The Worker scores against its own copy, so it must be redeployed at the same time as the site. The workflow does that if `CLOUDFLARE_API_TOKEN` is set; otherwise run `npm run deploy:api` yourself. If the two disagree, that day's submissions are scored against the wrong content.

## Adding a game

1. Add it to `shared/games.ts` (id, title, modes, launch day, max score).
2. Put its logic in `shared/<game>/` and add a branch to `shared/scorers.ts` so the Worker can score it.
3. Add `apps/<game>/index.html` + `src/`, and the page to `build.rollupOptions.input` in [vite.config.ts](vite.config.ts).
4. Use `@core/profile` (`recordDaily`, `getSubmission`), `@core/api` (`submitScore` with your `game` id) and `<Leaderboard game="…">`; the hub picks it up from `shared/games.ts`.
