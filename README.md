# Games

Short daily games about cybersecurity and software engineering, with one shared streak. Every daily is the same for everyone and resets at local midnight.

| Game | What you do | Rounds | Max |
|---|---|---|---|
| **Edge Case** | Name the rarest answer you can think of for a prompt. The obvious answer barely scores. | 7 × 25 s | 700 |
| **Spot the Bug** | Read a short snippet and tap the line with the bug, in as few tries as you can. | 5 × 60 s | 500 |
| **Merge Conflict** | Merge equal numbers until one is left. Gaps never fill up, so you can get stuck. | 1 board, no time limit | 100 |
| **Bitmap** | A nonogram: fill the squares the numbers describe and uncover a piece of pixel art. | 1 picture, no time limit | 100 |
| **Race Condition** | Threads with fixed programs share a board. You only pick whose turn it is, so they bump into each other at the right moment. | 1 schedule, no time limit | 100 |
| **Sudo Ku** | A sudoku where every digit from 0 to 7 is a set of `rwx` permissions, and some clues only give away one of them. | 1 grid, no time limit | 100 |
| **Firewall** | It follows one secret rule. Send packets, see what gets blocked, and predict what happens to five new ones. | 1 rule, no time limit | 100 |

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

## Bitmap

Nonograms. The numbers beside each row and above each column are the lengths of its runs of filled squares, in order, with at least one empty square between runs. Solve it and the board lights up as a colour picture with a title, which goes into the player's gallery.

- **Icon** (5 × 5), **Sprite** (10 × 10) and **Poster** (15 × 15): one of each per day. Days walk through the pool, so a picture doesn't come back until all of that size have been used (75 Icons, 74 Sprites and 38 Posters). Practice never shows a daily of today or the week after, and prefers pictures you haven't solved.
- Drag to paint a straight run, right-click or switch to Cross to cross out. Keyboard: arrows, space, X, plus U (undo), H (hint) and C (switch tool).
- **Stuck?** A hint clears mistakes if there are any, or else fills in what the easiest line gives away and says why. It costs 10 of the 100 points, down to 20. Undo is free.

The board is one canvas (`apps/bitmap/src/boardPainter.ts`) that only draws when something changes or moves. Finished pictures get their scenery, light, shadow and dark holes from `shared/bitmap/render.ts`, so a drawing is just letters and a scene name.

Every picture is hand-drawn in `shared/bitmap/pictures/`, and the tests solve each one line by line: if a picture would ever need a guess, they fail.

## Race Condition

A puzzle about scheduling. Two or three threads stand on a small board, each with a fixed program of arrows. The player can't change the programs, only decide who takes the next step.

- A step into a wall, the edge, a closed gate or another thread doesn't move anyone, but it's used up. That's the only way to change where a thread ends up.
- It's solved when every program has finished and every thread is on its own port.
- In **Mutex**, a gate is open only while some thread stands on the pad.

Modes: **Fork** (2 threads, 6 steps each), **Thread Pool** (3 × 5) and **Mutex** (3 × 6 with a gate), each with 180 dailies before a repeat and 60 practice puzzles, which also come mirrored and turned. Controls: tap a thread or its program, or keys 1–3 (or A–C), U (undo), H (hint).

**Stuck?** Undo, restart and rewinding to any block of the schedule are free. A hint rewinds to the last moment that could still work and says whose turn it is; it costs 10 of the 100 points, down to 20.

After solving, the results compare the number of switches between threads with the fewest possible. A rematch lets the player go for that crown; it doesn't change the score.

The puzzles in `shared/race-condition/puzzles.ts` are generated: `node scripts/race-condition-puzzles.mjs` (about half a minute). It keeps a puzzle only if no thread gets home on its own, at most 6% of all orders work (about 1% for three threads), and the gate really is needed. New puzzles change the dailies, so deploy them right after midnight.

## Sudo Ku

A sudoku with file permissions for digits: `r` = 4, `w` = 2, `x` = 1, so 5 is `r-x` and 0 is `---`. Rows, columns and boxes (4 wide, 2 high) hold 0 to 7 once each.

- **Half secrets:** a clue can show single switches instead of a digit. `r·-` can be read and can't be executed, so it's 4 or 6. Players can fill in single switches too, which takes the place of pencil marks.
- **Counting:** every switch is on in exactly half of the digits, so once a row, column or box has four `r`s, the rest has none. The meters show the counts around the cursor, and a meter that has reached half fills in the rest when clicked.

Modes: **Guest** (4 × 4, digits 0–3, only `w` and `x`), **User** (8 × 8) and **Root** (8 × 8, few digits, can't be solved without counting). Pick a cell, or drag or Shift-click for several. Keyboard: arrows, 0–7, R/W/X (on, off, unknown), Backspace, U (undo), H (hint).

**Stuck?** No puzzle needs a guess. A hint clears mistakes if there are any, or else fills in the easiest next step and explains it. It costs 10 of the 100 points, down to 20. Undo and restart are free. Cells that break a rule turn red.

`shared/sudo-ku/puzzles.ts` holds 60 base puzzles per mode for the dailies and 30 for practice, made by `node scripts/sudo-ku-puzzles.mjs` (about 20 seconds). `disguise` in `daily.ts` then shuffles rows, columns and switches with the date as its seed, so a base puzzle that comes back looks new. New puzzles change the dailies, so deploy them right after midnight.

## Firewall

A game about finding a hidden rule by experiment. A packet has a colour (4), a shape (4) and a port (1–8), so there are 128. The firewall blocks some of them, always by the same secret rule.

1. The player gets one allowed and one blocked packet, then sends packets of their own. The map shows everything known so far, and the counter shows how many possible rules still fit.
2. When they think they know the rule, they predict what happens to five new packets. After that there's no going back to sending.

| Mode | Rule | Possible rules | Free packets |
|---|---|---|---|
| **Home Router** | One condition | 43 | 6 |
| **Office** | Two conditions, "and" or "or" | 464 | 10 |
| **Bank** | One condition, and another one for a single colour or shape | 1456 | 14 |

The points start at 100. Every packet after the free ones costs 5 and every hint 10, down to 20. Five right predictions pay all of it, four 60%, three 30% and fewer 10%. A player who always sends the most telling packet can prove the rule within the free ones.

All rules are listed by `shared/firewall/rules.ts`; there's no pool to generate. `testPackets` in `puzzle.ts` picks the five to predict so that nearly every wrong rule gets at least one of them wrong, and swaps a packet the player already sent for one that behaves the same. Changing the rules changes the dailies, so deploy that right after midnight; a daily somebody already started keeps its rule.

Keyboard: R/B/Y/W (colour), C/S/T/D (shape), 1–8 (port), Enter (send), H (hint).

## Run it locally

```
npm install
npm run dev        # hub on http://localhost:5173
```

The games are at `/edge-case/`, `/spot-the-bug/`, `/merge-conflict/`, `/bitmap/`, `/race-condition/`, `/sudo-ku/` and `/firewall/`.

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
  bitmap/              Bitmap: index.html + src/ (React)
  race-condition/      Race Condition: index.html + src/ (React)
  sudo-ku/             Sudo Ku: index.html + src/ (React)
  firewall/            Firewall: index.html + src/ (React)
core/                  browser code shared by every game: profile (history, streaks), the Bug mascot,
                       particles (canvas effects), effects, styles.css (every page)
shared/                game logic without React (also what the tests import)
  games.ts             the list of games, their modes and launch days
  daily.ts             dates and seeded randomness
  edge-case/           prompts, matcher, tiers, daily selection, scoring
  spot-the-bug/        snippets (security.ts, logic.ts), daily selection, scoring
  merge-conflict/      rules (board.ts), solver, board generator and pools, scoring
  bitmap/              rules and line solver (logic.ts), hints and painting (play.ts), the pictures
  race-condition/      rules, solver, puzzle generator and pools, scoring
  sudo-ku/             grid, step-by-step solver, puzzle generator and pools, playing and hints
  firewall/            packets, every possible rule, picking the packets to predict, scoring
tests/                 vitest: Edge Case data, matcher and descent, Spot the Bug snippets, Merge Conflict boards, Bitmap pictures, Race Condition and Sudo Ku puzzles, Firewall rules
```

## Keeping it light

The pages have a lot of decoration, so it has to stay cheap. Animate only `transform` and `opacity`, don't put a CSS `filter` around something that moves, use `content-visibility: auto` for animated art below the fold, and let canvas code stop its loop when nothing moves (`core/particles.ts` does).

## Adding content

**Edge Case prompts or answers:** add entries to the files in `shared/edge-case/prompts/` (`cyber*.ts` and `software*.ts`; a new file also needs adding to `prompts/index.ts`). Each answer is written as `"Display name|alias|alias"`. The optional `strip` list names filler words to ignore.

**Player suggestions:** answers that weren't on the list show up on the results screen with a "suggest" link. It opens a pre-filled GitHub issue (template in `.github/ISSUE_TEMPLATE/answer-suggestion.yml`, labelled `answer suggestion`) with the prompt id and the answer. Add the good ones to the right tier in the prompt file and close the issue.

**Bitmap pictures:** add a line to `icons.ts`, `sprites.ts` or `posters.ts` in `shared/bitmap/pictures/`. Rows are separated by `/`, `.` is empty and letters are colours from the palette in `shared/bitmap/types.ts`; the optional last argument is the scene behind it. Run the tests: they catch wrong sizes and pictures that can't be solved by logic (usually fixed by thickening thin diagonal parts). New pictures change the order of the dailies, so deploy them right after midnight; a daily somebody already started keeps its picture.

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
