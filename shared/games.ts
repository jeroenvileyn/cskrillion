// The games in the arcade. Light on purpose: the hub imports this without pulling in any game data.

export type GameId = "edge-case" | "spot-the-bug" | "merge-conflict" | "bitmap" | "race-condition" | "sudo-ku" | "firewall";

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
  },
  bitmap: {
    id: "bitmap",
    title: "Bitmap",
    tagline: "Fill the squares the numbers describe. Get it right and the pixel art lights up.",
    launchDay: "2026-12-27",
    modes: [
      { key: "icon", label: "Icon" },
      { key: "sprite", label: "Sprite" },
      { key: "poster", label: "Poster" }
    ],
    maxScore: 100,
    path: "bitmap/",
    format: "1 picture per size · no time limit",
    tone: "#ffb547",
    logo: ["bit", "map", ".png"],
    art: ["■■■□■", "3 1", "0b11101", "□■□■□", "1 1 1", "■□■■■"]
  },
  "race-condition": {
    id: "race-condition",
    title: "Race Condition",
    tagline: "Every thread runs its own fixed program. You only pick whose turn it is, so make them collide just right.",
    launchDay: "2026-12-28",
    modes: [
      { key: "fork", label: "Fork" },
      { key: "pool", label: "Thread Pool" },
      { key: "mutex", label: "Mutex" }
    ],
    maxScore: 100,
    path: "race-condition/",
    format: "1 schedule per size · no time limit",
    tone: "#35d6f0",
    logo: ["race", "||", "condition"],
    art: ["A: → → ↓ ←", "B: ↑ ↑ ← ↓", "yield();", "mutex.lock()", "C: ↓ → → ↑", "works on my machine"]
  },
  "sudo-ku": {
    id: "sudo-ku",
    title: "Sudo Ku",
    tagline: "Sudoku with file permissions. Every digit is a set of r, w and x, and some clues only give away one of them.",
    launchDay: "2026-12-28",
    modes: [
      { key: "guest", label: "Guest" },
      { key: "user", label: "User" },
      { key: "root", label: "Root" }
    ],
    maxScore: 100,
    path: "sudo-ku/",
    format: "1 grid per size · no time limit",
    tone: "#c3f53b",
    logo: ["$ ", "sudo", " ku"],
    art: ["-rwxr-xr-x", "chmod 755", "r·- → 4 or 6", "Permission denied", "drwx------", "umask 022"]
  },
  firewall: {
    id: "firewall",
    title: "Firewall",
    tagline: "It follows one secret rule. Send packets, see what gets blocked, and work out what it's thinking.",
    launchDay: "2026-12-30",
    modes: [
      { key: "home", label: "Home Router" },
      { key: "office", label: "Office" },
      { key: "bank", label: "Bank" }
    ],
    maxScore: 100,
    path: "firewall/",
    format: "1 rule per size · no time limit",
    tone: "#ff7a45",
    logo: ["fire", "[wall]", ""],
    art: ["DROP tcp :8", "● 3 → allowed", "▲ 7 → blocked", "default deny", "iptables -L", "if red, unless…"]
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
