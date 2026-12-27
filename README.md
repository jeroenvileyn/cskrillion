# Games

Short daily games about cybersecurity and software engineering, with one shared streak. Every daily is the same for everyone and resets at local midnight.

| Game | What you do | Rounds | Max |
|---|---|---|---|
| **Edge Case** | Name the rarest answer you can think of for a prompt. The obvious answer barely scores. | 7 × 25 s | 700 |
| **Spot the Bug** | Read a short snippet and tap the line with the bug, in as few tries as you can. | 5 × 60 s | 500 |
| **Merge Conflict** | Merge equal numbers until one is left. Gaps never fill up, so you can get stuck. | 1 board, no time limit | 100 |

There is also a party game: **Kopstuk**, a Dutch-language quiz night with a quizmaster and a big screen (see below).

- **Hub page** at the site root, in the same look as the games: a card per game in a grid that wraps to any number of games (one to four columns by screen width), today's results per mode, a "played today" strip with one pip per game, and a streak that counts any game played. Filters (All / To play / Played today) appear once there are four or more games.
- **Shareable results** as coloured squares.
- **Stats and history** stay in the player's browser (localStorage). There is no backend: no accounts, no scoreboard (for now).

Built with React, TypeScript and Vite, as a static site for GitHub Pages.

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

Every prompt ships with a hand-made answer list sorted into tiers, roughly 10,000 answers across 134 prompts (67 per theme). Matching runs in the browser:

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

It shares Edge Case's look: the same bug hangs over every screen. Each snippet fills the screen in an editor window with a giant countdown behind it; wrong lines shake and the bug flinches, and when the round ends the screen takes the colour of the result. The results page hangs each snippet's bug in the band it landed in (first, second, third try or escaped).

Modes: **Security** (injection, overflows, broken auth, crypto mistakes; each with its CWE), **Logic** (off-by-ones, async traps, floating point, language gotchas), or **Mixed** (three security, two logic).

Each snippet is 4–20 lines in Python, JavaScript/TypeScript, C, Go, Java, PHP, SQL, Bash, Rust or C#, with exactly one bug. Tap a line:

| Found on | Points |
|---|---|
| 🟩 First try | 100 |
| 🟨 Second try | 50 |
| 🟧 Third try | 20 |
| 🟥 Out of tries or out of time | 0 |

After each snippet you see what's wrong, the fixed line, and a link to the CWE. Days walk through the snippet pool, so a snippet doesn't come back in the same mode until the whole pool has been used. There are 27 security and 27 logic snippets: about five weeks of Security or Logic dailies before a repeat.

## Merge Conflict

A number puzzle on a small board. Drag a tile onto a neighbour (or tap one, then the other; arrow keys and Enter work too).

- Equal numbers merge into their sum, on the tile you dropped on. The square you came from stays empty for good.
- Patches (`+3`, `×2`) merge with any number, once. Two patches don't merge with each other.
- The board is solved when one number is left. Every board can be solved.

**Stuck?** Undo and restart are free. A hint shows the next good merge, first undoing merges if you were already in a dead end. When no merges are left, "last good commit" goes back to the last position that could still be solved. A hint or a rollback costs 10 of the 100 points, down to 20. Time is shown but doesn't count. Dailies can be left and resumed.

There are three sizes: Hotfix (3 × 3), Feature (12 tiles) and Monorepo (4 × 4, 15 or 16 tiles), each with 180 daily boards before a repeat and 60 separate practice boards.

The boards in `shared/merge-conflict/boards.ts` are generated: `node scripts/merge-conflict-boards.mjs` builds them backwards from the final number, so they can always be solved, and keeps those with the right number of traps. It takes about a minute. New boards change the dailies, so deploy them right after midnight.

## Kopstuk

A quiz for 2 to 6 players in one room. Your seconds are your score: your clock runs while you think and right answers add time. Players answer out loud; the quizmaster judges.

- **Quizmaster's page** (`#/master`): every answer with a "Juist" button, the clock, turns, score corrections and undo. Shortcuts: space (clock), 1–9 and 0 (approve that answer), J (right), F (wrong), P (pass), N (next question), T (show answers).
- **Big screen** (`#/scherm`): a second window for a TV or projector. It has to run in the same browser as the quizmaster's page, because the two talk over a `BroadcastChannel`; there is no server.
- **Editor** (`#/editor`): make quizzes with uploaded photos and clips, web links or YouTube. Uploads stay in the browser (IndexedDB); "Exporteer" writes a quiz with its uploads to one file, for a backup or another computer.

| Round | Worth |
|---|---|
| Reeks: one answer per question, no clock | 10 s for every third question |
| Sleutelwoorden: four key words | 20 s each |
| Verbanden: twelve tiles, three links | 30 s each |
| Fotoronde: name the photos | 15 s each |
| Videoronde: key words about a clip | 10, 20, 30, 40, 50 s in the order found |
| Finale: the two players with the most seconds | 20 s off the opponent per answer; an empty clock loses |

The rules are pure functions in `shared/kopstuk/engine.ts`. Imported files are untrusted: `readQuiz` in `quiz.ts` copies only known fields, and `media.ts` decides which addresses may be shown. The sample quiz (`sample.ts`) loads its media from Wikimedia Commons, so it needs an internet connection.

## Run it locally

```
npm install
npm run dev        # hub on http://localhost:5173
```

The games are at `/edge-case/`, `/spot-the-bug/`, `/merge-conflict/` and `/kopstuk/`.

## Deploy (GitHub Pages)

The workflow in [.github/workflows/pages.yml](.github/workflows/pages.yml) runs the tests, builds and publishes on every push to `main`. One-time setup in this repository on GitHub:

1. **Settings → Pages → Build and deployment → Source:** pick **GitHub Actions**.
2. Push to `main`, or run the workflow by hand from the **Actions** tab.

**Where it shows up:** if your domain is set as the custom domain of your user site (the `<username>.github.io` repository), every project site is served under it, at `https://your-domain/<repository-name>/`. Rename this repository to `games` to get `https://your-domain/games/`, with the games at `/games/edge-case/` and `/games/spot-the-bug/`; link to it from your main site. To use another path, set a `VITE_BASE` variable to match. To serve it from its own subdomain instead (for example `play.your-domain`), set that as this repository's custom domain, add the CNAME record at Combell, and set `VITE_BASE` to `/`.

## Project layout

```
apps/
  index.html, hub/     the games hub (site root)
  edge-case/           Edge Case: index.html + src/ (React; game/descent.ts drives the drop animation)
  spot-the-bug/        Spot the Bug: index.html + src/ (React)
  merge-conflict/      Merge Conflict: index.html + src/ (React)
  kopstuk/             Kopstuk: index.html + src/ (React; live.ts syncs the two windows, files.ts keeps uploads)
core/                  browser code shared by every game: profile (history, streaks), the Bug mascot,
                       particles (canvas effects), effects, styles.css (every page)
shared/                game logic without React (also what the tests import)
  games.ts             the list of games, their modes and launch days
  daily.ts             dates and seeded randomness
  edge-case/           prompts, matcher, tiers, daily selection, scoring
  spot-the-bug/        snippets (security.ts, logic.ts), daily selection, scoring
  merge-conflict/      rules (board.ts), solver, board generator and pools, scoring
  kopstuk/             rules, quiz files, media links, sample quiz
tests/                 vitest: Edge Case data, matcher and descent, Spot the Bug snippets, Merge Conflict boards, Kopstuk rules
```

## Adding content

**Edge Case prompts or answers:** add entries to the files in `shared/edge-case/prompts/` (`cyber*.ts` and `software*.ts`; a new file also needs adding to `prompts/index.ts`). Each answer is written as `"Display name|alias|alias"`. The optional `strip` list names filler words to ignore.

**Player suggestions:** answers that weren't on the list show up on the results screen with a "suggest" link. It opens a pre-filled GitHub issue (template in `.github/ISSUE_TEMPLATE/answer-suggestion.yml`, labelled `answer suggestion`) with the prompt id and the answer. Add the good ones to the right tier in the prompt file and close the issue.

**Spot the Bug snippets:** add to `shared/spot-the-bug/snippets/security.ts` or `logic.ts`. `bug` is text that appears on the buggy line and on no other line (a list when several lines count). Security bugs need a `cwe`.

Then run:

```
npm test
```

It checks, among other things: one Zero-Day per prompt and no clashing answers; for snippets, that every `bug` marker matches exactly one line and that the bug line isn't duplicated elsewhere in the snippet.

Adding or removing prompts or snippets changes which ones the dailies pick, so a player halfway through today's daily would see different rounds. Deploy such changes **right after midnight**.

## Adding a game

1. Add it to `shared/games.ts`: id, title, tagline, modes, launch day, max score, and its look on the hub (`format`, `tone`, `logo`, `art`). That's all the hub needs; it has no per-game code.
2. Put its logic in `shared/<game>/`.
3. Add `apps/<game>/index.html` + `src/`, and the page to `build.rollupOptions.input` in [vite.config.ts](vite.config.ts).
4. Call `recordDaily` from `@core/profile` when a daily is finished; the hub and the shared streak pick it up from there and from `shared/games.ts`. For the shared look, reuse `@core/components/Bug` and `@core/particles`.

A game without dailies goes in `PARTY_GAMES` in `shared/games.ts` instead, and skips step 4.
