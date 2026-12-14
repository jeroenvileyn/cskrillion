// The games in the arcade. Light on purpose: the hub imports this without pulling in any game data.

export type GameId = "edge-case" | "spot-the-bug";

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
    path: "edge-case/"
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
    path: "spot-the-bug/"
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
