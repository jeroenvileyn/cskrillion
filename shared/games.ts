// The games in the arcade. Light on purpose: the hub imports this without pulling in any game data.

export type GameId = "edge-case" | "spot-the-bug" | "merge-conflict";

export interface GameMode {
  key: string;
  label: string;
}

export interface GameInfo {
  id: GameId;
  title: string;
  tagline: string;
  /** Daily #1. */
  launchDay: string;
  modes: GameMode[];
  maxScore: number;
  /** Folder under the site root, e.g. "edge-case/". */
  path: string;
  /** How a daily goes, shown on the hub, e.g. "7 prompts · 25 s each". */
  format: string;
  /** The game's colour on the hub: any CSS colour, usually a variable from core/styles.css. */
  tone: string;
  /** The logo, split around the part drawn in the game's colour. */
  logo: [before: string, accent: string, after: string];
  /** A few short lines that drift behind the game's card on the hub. Decorative. */
  art: string[];
}

export const GAMES: Record<GameId, GameInfo> = {
  "edge-case": {
    id: "edge-case",
    title: "Edge Case",
    tagline: "Name the rarest answer you can think of. The obvious one barely scores.",
    launchDay: "2026-12-13",
    modes: [
      { key: "cyber", label: "Cybersecurity" },
      { key: "software", label: "Software Engineering" },
      { key: "combined", label: "Combined" }
    ],
    maxScore: 700,
    path: "edge-case/",
    format: "7 prompts · 25 s each",
    tone: "var(--cyber)",
    logo: [">_ edge", "case", ""],
    art: ["Name a port below 1024", "$ 31337", "> Zero-Day +100", "Name a sorting algorithm", "$ bogosort", "> Root Access +85"]
  },
  "spot-the-bug": {
    id: "spot-the-bug",
    title: "Spot the Bug",
    tagline: "Five snippets, one bug each. Tap the broken line in as few tries as you can.",
    launchDay: "2026-12-14",
    modes: [
      { key: "security", label: "Security" },
      { key: "logic", label: "Logic" },
      { key: "mixed", label: "Mixed" }
    ],
    maxScore: 500,
    path: "spot-the-bug/",
    format: "5 snippets · 3 tries · 60 s each",
    tone: "var(--accent)",
    logo: ["spot", "_the_", "bug"],
    art: ["strcpy(buf, input);", "if (age > 18)", "yaml.load(data)", "for (i = 0; i <= n; i++)", "md5($password)", "res.redirect(req.query.next)"]
  },
  "merge-conflict": {
    id: "merge-conflict",
    title: "Merge Conflict",
    tagline: "Merge equal numbers until one is left. Gaps never fill, so mind where you merge.",
    launchDay: "2026-12-27",
    modes: [
      { key: "hotfix", label: "Hotfix" },
      { key: "feature", label: "Feature" },
      { key: "monorepo", label: "Monorepo" }
    ],
    maxScore: 100,
    path: "merge-conflict/",
    format: "1 board per size · no time limit",
    tone: "var(--t-root)",
    logo: ["merge", "><", "conflict"],
    art: ["8 + 8 → 16", "git merge feature", "×2", "<<<<<<< HEAD", "+3", "CONFLICT (content)"]
  }
};

export const GAME_IDS = Object.keys(GAMES) as GameId[];

export function isGameId(value: unknown): value is GameId {
  return typeof value === "string" && value in GAMES;
}

export function isGameMode(game: GameId, mode: unknown): mode is string {
  return typeof mode === "string" && GAMES[game].modes.some(m => m.key === mode);
}

export function modeLabel(game: GameId, mode: string): string {
  return GAMES[game].modes.find(m => m.key === mode)?.label ?? mode;
}

/** Games for a group in one room. No daily puzzle, score or streak, so they stay out of GAMES. */
export type PartyGame = Pick<GameInfo, "title" | "tagline" | "path" | "format" | "tone" | "logo" | "art">;

export const PARTY_GAMES: PartyGame[] = [
  {
    title: "Kopstuk",
    tagline: "A quiz night with a quizmaster and a big screen. Your seconds are your score. In Dutch.",
    path: "kopstuk/",
    format: "2–6 players · 6 rounds · photos and video",
    tone: "#ffb547",
    logo: ["kop", "stuk", ""],
    art: ["Juist! +20 s", "3 verbanden", "Nog 10 seconden…", "Wie is dit?", "Fout. Volgende!", "−20 s"]
  }
];
