// Kopstuk: a quiz show for one room, run by a quizmaster. Seconds are your score: your clock runs
// while you think, right answers add time, and in the final your opponent's answers take it away.

/** A picture or a clip. `src` is a web address, a data: URL, or "idb:<key>" for a file kept in this browser. */
export interface Media {
  kind: "image" | "video" | "youtube";
  src: string;
  /** Optional caption for the screen, e.g. a photo credit. */
  credit?: string;
}

export interface Answer {
  text: string;
  /** Gallery rounds: the photo this answer belongs to. */
  media?: Media;
  /** Puzzle rounds: the four tiles that belong to this link. */
  tiles?: string[];
}

export interface Question {
  id: string;
  prompt: string;
  media?: Media;
  answers: Answer[];
}

/**
 * series  – one answer per question; every third question is worth 10 s. No clock.
 * keys    – name the key words (20 s each) while your clock runs.
 * puzzle  – twelve tiles, three hidden links (30 s each).
 * gallery – a run of photos to name (15 s each).
 * memory  – watch a clip, then name what it was about: 10, 20, 30, 40, 50 s in the order found.
 * final   – two players; every answer you find takes 20 s off your opponent. Empty clock loses.
 */
export type RoundKind = "series" | "keys" | "puzzle" | "gallery" | "memory" | "final";

export interface Round {
  id: string;
  kind: RoundKind;
  title: string;
  questions: Question[];
}

export interface Quiz {
  id: string;
  title: string;
  /** Seconds every player starts with. */
  startSeconds: number;
  rounds: Round[];
}

export interface Player {
  id: string;
  name: string;
  /** Seconds left, as of the last time the clock stopped. */
  seconds: number;
}

/** A found answer: who found it and what it did to the scores, so it can be taken back exactly. */
export interface Found {
  by: string;
  deltas: Record<string, number>;
}

export interface GameState {
  /** Bumped on every change, so a screen can ignore stale messages. */
  rev: number;
  quiz: Quiz;
  players: Player[];
  phase: "play" | "end";
  round: number;
  question: number;
  /** Index into players of whoever has the turn, or -1. */
  active: number;
  /** Epoch ms the active player's clock started, or null when stopped. */
  clockSince: number | null;
  /** Answers found in the current question, by answer index. */
  found: Record<number, Found>;
  /** Answers given away at the end of a question, shown greyed on screen. */
  revealed: boolean;
  /** Gallery: which photo is up. */
  focus: number;
  /** Player ids who opened a question this round, so the next question goes to someone else. */
  starters: string[];
  /** The two players in the final. */
  finalists: string[];
  /** Screen media: playing or paused, and a counter that restarts it from the top when bumped. */
  video: { playing: boolean; restart: number };
  /** Show the question text on screen. */
  showPrompt: boolean;
  /** Last thing that happened, for the screen's sound and flash. */
  cue: { kind: "correct" | "wrong" | "timeout" | "win"; n: number } | null;
  winner: string | null;
}

export interface KindInfo {
  label: string;
  /** What the quizmaster sees under the round title. */
  rule: string;
  /** How many answers a question usually has, for the editor. */
  answers: number;
  clock: boolean;
}

export const KINDS: Record<RoundKind, KindInfo> = {
  series: { label: "Reeks", rule: "Eén antwoord per vraag. Elke derde vraag is 10 s waard. Fout? De volgende speler mag.", answers: 1, clock: false },
  keys: { label: "Sleutelwoorden", rule: "Noem de vier sleutelwoorden: 20 s per woord. Je klok loopt.", answers: 4, clock: true },
  puzzle: { label: "Verbanden", rule: "Twaalf woorden, drie verbanden: 30 s per verband. Je klok loopt.", answers: 3, clock: true },
  gallery: { label: "Fotoronde", rule: "Benoem de foto's: 15 s per foto. Je klok loopt.", answers: 10, clock: true },
  memory: { label: "Videoronde", rule: "Bekijk het fragment en noem de trefwoorden: 10, 20, 30, 40, 50 s in volgorde. Je klok loopt.", answers: 5, clock: true },
  final: { label: "Finale", rule: "Twee spelers. Elk gevonden antwoord kost je tegenstander 20 s. Lege klok = verloren.", answers: 5, clock: true }
};
