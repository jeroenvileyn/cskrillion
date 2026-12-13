# Edge Case

Rare-answer trivia for hackers and engineers. Each game has 7 prompts with 25 seconds per prompt. Only one answer is accepted per prompt, and the rarer it is, the more it scores.

Pick a mode: **Cybersecurity**, **Software Engineering**, or **Combined** (themes alternate). Each day's daily is the same for everyone and resets at local midnight. Practice mode picks prompts at random.

- **Daily scoreboard.** Players choose a nickname and their daily score goes on that day's scoreboard, with an all-time ranking per mode.
- **Streaks and stats.** Current and best streak, average, best score and Zero-Days found, kept in the browser.
- **Shareable results.** Copy the coloured-squares summary, now with your placing.

Built with React, TypeScript and Vite. The game is a static site (GitHub Pages). The scoreboard is a small Cloudflare Worker with a D1 (SQLite) database. Without the Worker, the game still works without a scoreboard.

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

### How the scoreboard stays fair

- **The server re-scores every submission.** The browser sends only the accepted answers. The Worker works out that day's prompts itself and scores the answers with the same code as the game, so an edited score in the browser changes nothing.
- **Only today's daily counts.** That's the player's local date, and the server accepts UTC ±1 day to cover every time zone. Each browser gets one submission per daily per mode; the first run stands. Practice games never count.
- **Nicknames are unique** regardless of case, spaces or punctuation (`Neo` = `n.e.o`). They're limited to 2–16 letters, digits, spaces and `_ - .`, and a short blocklist rejects obvious slurs.
- **Writes are rate-limited** per IP (30 an hour by default).

What it can't stop: someone could look answers up while playing, or script fake submissions with fresh browser ids. For a fun site game that's acceptable. If it becomes a problem, Cloudflare Turnstile is the next step.

## Run it locally

```
npm install
npm run db:init    # creates the local scoreboard database (once)
npm run dev        # game on http://localhost:5173, scoreboard API on http://localhost:8787
```

`npm run dev:web` runs the game alone, without the scoreboard API. The local API uses a local SQLite copy under `.wrangler/` and needs no Cloudflare account.

## Deploy

There are two parts: the **scoreboard API** on Cloudflare, and the **game** on GitHub Pages.

### 1. The scoreboard API (Cloudflare Worker + D1, free tier)

```
npx wrangler login                 # opens a browser to sign in to (or create) a Cloudflare account
npx wrangler d1 create edgecase    # prints a database_id
```

1. Paste that `database_id` into [wrangler.toml](wrangler.toml).
2. Add your site to `ALLOWED_ORIGINS` there, for example `"https://example.com,http://localhost:5173"`. Use the origin only: no path, no trailing slash.
3. Create the tables and deploy:

```
npm run db:init:remote
npm run deploy:api                 # prints the API URL, e.g. https://edgecase-api.<you>.workers.dev
```

To check it's running, open `<API URL>/api/health`; it should show `{"ok":true}`.

### 2. The game (GitHub Pages)

The workflow in [.github/workflows/pages.yml](.github/workflows/pages.yml) runs the tests, builds and publishes on every push to `main`. One-time setup in this repository on GitHub:

1. **Settings → Pages → Build and deployment → Source:** pick **GitHub Actions**.
2. **Settings → Secrets and variables → Actions → Variables:** add `VITE_API_URL` with the API URL from step 1.
3. *Recommended:* let the workflow redeploy the Worker too, so the game and the scoreboard always use the same prompt list. In the Cloudflare dashboard, create an API token from the **Edit Cloudflare Workers** template. Add it as the repository **secret** `CLOUDFLARE_API_TOKEN`, and your Cloudflare account id as the **variable** `CLOUDFLARE_ACCOUNT_ID`.
4. Push to `main`, or run the workflow by hand from the **Actions** tab.

**Where it shows up:** if your domain is set as the custom domain of your user site (the `<username>.github.io` repository), every project site is served under it. This game then appears at `https://your-domain/cskrillion/`, and you can link to it from your main site. To use a different path, set a `VITE_BASE` variable (for example `/edgecase/`) and rename the repository to match. To serve it from its own subdomain instead (for example `play.your-domain`), set that as this repository's custom domain, add the CNAME record at Combell, and set `VITE_BASE` to `/`.

Either way, the origin players see must be in `ALLOWED_ORIGINS`, or the scoreboard calls are blocked.

### Moderation

Remove a player and all their scores:

```
npx wrangler d1 execute edgecase --remote --command "DELETE FROM scores WHERE client_id IN (SELECT client_id FROM players WHERE nickname = 'BadName'); DELETE FROM players WHERE nickname = 'BadName';"
```

List today's top Combined players:

```
npx wrangler d1 execute edgecase --remote --command "SELECT p.nickname, s.points, s.answers FROM scores s JOIN players p USING (client_id) WHERE s.day = date('now') AND s.mode = 'combined' ORDER BY s.points DESC LIMIT 20;"
```

## Project layout

```
shared/          game data and logic, used by the browser and the Worker
  prompts/       curated prompt data (cyber.ts, software.ts)
  daily.ts       daily seeding and prompt selection
  matcher.ts     normalisation + typo-tolerant matching
  scoring.ts     server-side re-scoring of a daily
  nickname.ts    nickname rules
  api.ts         API request/response types
src/             React app (components/, game/)
worker/          scoreboard API: app.ts (routes), index.ts (Worker entry), schema.sql
tests/           vitest: data integrity, matcher, scoreboard API (on node:sqlite)
```

## Adding prompts or answers

Add entries to `shared/prompts/cyber.ts` or `shared/prompts/software.ts`. Each answer is written as `"Display name|alias|alias"`. The optional `strip` list names filler words to ignore.

Then run:

```
npm test
```

It checks for exactly one Zero-Day per prompt, no empty tiers, no two answers that normalise to the same key, and that every answer matches itself.

Adding or removing prompts changes which prompts the dailies pick. Deploy such changes **right after midnight**. The Worker scores against its own copy of the prompt list, so it must be redeployed at the same time as the site. The workflow does that if `CLOUDFLARE_API_TOKEN` is set; otherwise run `npm run deploy:api` yourself. If the two disagree, that day's submissions are scored against the wrong prompts.
