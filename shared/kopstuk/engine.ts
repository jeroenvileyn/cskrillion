// The rules, as pure functions on the game state. The quizmaster's page is the only place that calls
// these; the screen just draws whatever state it is sent. `now` is passed in so tests can control time.
import { newId, playable } from "./quiz";
import { KINDS, type Found, type GameState as State, type Question, type Quiz, type Round } from "./types";

export function newGame(quiz: Quiz, names: string[], now = Date.now()): State {
  const players = names.map(name => ({ id: newId(), name, seconds: quiz.startSeconds }));
  const s: State = {
    rev: 1,
    quiz: playable(quiz),
    players,
    phase: "play",
    round: 0,
    question: 0,
    active: -1,
    clockSince: null,
    found: {},
    revealed: false,
    focus: 0,
    starters: [],
    finalists: [],
    video: { playing: false, restart: 0 },
    showPrompt: true,
    cue: null,
    winner: null
  };
  return openQuestion(s, now, true);
}

export const currentRound = (s: State): Round | undefined => s.quiz.rounds[s.round];
export const currentQuestion = (s: State): Question | undefined => currentRound(s)?.questions[s.question];

/** Seconds left on a player's clock right now, counting a running clock. */
export function secondsLeft(s: State, index: number, now = Date.now()): number {
  const p = s.players[index];
  if (!p) return 0;
  if (index !== s.active || s.clockSince === null) return p.seconds;
  return Math.max(0, p.seconds - Math.max(0, now - s.clockSince) / 1000);
}

/** Players who can take a turn in this round: the finalists in the final, everyone otherwise. */
export function eligible(s: State): number[] {
  const all = s.players.map((_, i) => i);
  if (currentRound(s)?.kind !== "final") return all;
  return all.filter(i => s.finalists.includes(s.players[i]!.id));
}

/** Value of the next answer found in the current question, for the quizmaster's buttons. */
export function answerValue(s: State, answerIndex: number): number {
  const kind = currentRound(s)?.kind;
  switch (kind) {
    case "series":
      return (s.question + 1) % 3 === 0 ? 10 : 0;
    case "keys":
      return 20;
    case "puzzle":
      return 30;
    case "gallery":
      return 15;
    case "memory":
      return s.found[answerIndex] ? 0 : 10 * (Object.keys(s.found).length + 1);
    case "final":
      return 20;
    default:
      return 0;
  }
}

function bump(s: State, patch: Partial<State>): State {
  return { ...s, ...patch, rev: s.rev + 1 };
}

/** Writes the running clock into the active player's seconds and stops it. */
function settle(s: State, now: number): State {
  if (s.clockSince === null || s.active < 0) return { ...s, clockSince: null };
  const players = s.players.map((p, i) => (i === s.active ? { ...p, seconds: Math.max(0, Math.round(secondsLeft(s, i, now) * 10) / 10) } : p));
  return { ...s, players, clockSince: null };
}

const roundHasClock = (s: State) => {
  const r = currentRound(s);
  return !!r && KINDS[r.kind].clock;
};

export function startClock(s: State, now = Date.now()): State {
  if (s.phase !== "play" || s.active < 0 || s.clockSince !== null || !roundHasClock(s)) return s;
  if ((s.players[s.active]?.seconds ?? 0) <= 0) return s;
  return bump(s, { clockSince: now });
}

export function stopClock(s: State, now = Date.now()): State {
  if (s.clockSince === null) return s;
  return bump(settle(s, now), {});
}

export function toggleClock(s: State, now = Date.now()): State {
  return s.clockSince === null ? startClock(s, now) : stopClock(s, now);
}

/** Hands the turn to a player. A running clock keeps running, now on their time. */
export function setActive(s: State, index: number, now = Date.now()): State {
  if (index === s.active || !s.players[index]) return s;
  const running = s.clockSince !== null;
  const settled = settle(s, now);
  const next = bump(settled, { active: index });
  return running ? startClock({ ...next, clockSince: null }, now) : next;
}

/** Wrong or "pass": the turn moves on to the next player who can play. */
export function pass(s: State, now = Date.now()): State {
  const order = eligible(s);
  if (order.length < 2) return s;
  const at = order.indexOf(s.active);
  const next = order[(at + 1) % order.length]!;
  return { ...setActive(s, next, now), cue: { kind: "wrong", n: (s.cue?.n ?? 0) + 1 } };
}

/** Gallery: leaves this photo for later and shows the next one still open. The turn stays. */
export function skipPhoto(s: State): State {
  const q = currentQuestion(s);
  if (!q || currentRound(s)?.kind !== "gallery") return s;
  return bump(s, { focus: nextOpen(q, s.found, s.focus), cue: { kind: "wrong", n: (s.cue?.n ?? 0) + 1 } });
}

function nextOpen(q: Question, found: Record<number, Found>, from: number): number {
  for (let step = 1; step <= q.answers.length; step++) {
    const i = (from + step) % q.answers.length;
    if (!found[i]) return i;
  }
  return from;
}

export function markCorrect(s: State, answerIndex: number, now = Date.now()): State {
  const round = currentRound(s);
  const q = currentQuestion(s);
  const player = s.players[s.active];
  if (s.phase !== "play" || !round || !q || !player || !q.answers[answerIndex] || s.found[answerIndex]) return s;

  const running = s.clockSince !== null;
  let next = settle(s, now);
  const value = answerValue(next, answerIndex);
  const deltas: Record<string, number> = {};
  if (round.kind === "final") {
    // Never more than the opponent has left, so taking the answer back restores the exact score.
    for (const p of next.players) if (p.id !== player.id && next.finalists.includes(p.id)) deltas[p.id] = -Math.min(value, p.seconds);
  } else if (value) {
    deltas[player.id] = value;
  }
  const players = next.players.map(p => (p.id in deltas ? { ...p, seconds: p.seconds + deltas[p.id]! } : p));
  const found = { ...next.found, [answerIndex]: { by: player.id, deltas } };
  next = { ...next, players, found, cue: { kind: "correct", n: (s.cue?.n ?? 0) + 1 } };

  if (round.kind === "gallery") next.focus = nextOpen(q, found, answerIndex);

  // The final ends as soon as a finalist's clock is empty.
  if (round.kind === "final") {
    const out = players.find(p => next.finalists.includes(p.id) && p.seconds <= 0);
    if (out) return finish(bump(next, {}), player.id);
  }

  const allFound = Object.keys(found).length >= q.answers.length;
  next = bump(next, {});
  return running && !allFound ? { ...next, clockSince: now } : next;
}

/** Takes back a found answer and the seconds it moved. */
export function unmark(s: State, answerIndex: number): State {
  const f = s.found[answerIndex];
  if (!f) return s;
  const players = s.players.map(p => (p.id in f.deltas ? { ...p, seconds: Math.max(0, p.seconds - f.deltas[p.id]!) } : p));
  const found = { ...s.found };
  delete found[answerIndex];
  return bump(s, { players, found, phase: "play", winner: null });
}

export function adjust(s: State, playerId: string, delta: number, now = Date.now()): State {
  const settled = s.clockSince !== null ? settle(s, now) : s;
  const players = settled.players.map(p => (p.id === playerId ? { ...p, seconds: Math.max(0, Math.round(p.seconds + delta)) } : p));
  const next = bump(settled, { players });
  return s.clockSince !== null ? { ...next, clockSince: now } : next;
}

/** Called a few times a second: an empty clock stops, and in the final it decides the game. */
export function tick(s: State, now = Date.now()): State {
  if (s.clockSince === null || s.active < 0 || secondsLeft(s, s.active, now) > 0) return s;
  const out = s.players[s.active]!;
  const next = bump(settle(s, now), { cue: { kind: "timeout", n: (s.cue?.n ?? 0) + 1 } });
  if (currentRound(s)?.kind === "final") {
    const other = s.finalists.find(id => id !== out.id);
    if (other) return finish(next, other);
  }
  return next;
}

function finish(s: State, winner: string): State {
  return { ...s, phase: "end", winner, clockSince: null, cue: { kind: "win", n: (s.cue?.n ?? 0) + 1 } };
}

/** Ends the game now, e.g. when there is no final: the player with the most seconds wins. */
export function endGame(s: State, now = Date.now()): State {
  const settled = settle(s, now);
  const best = [...settled.players].sort((a, b) => b.seconds - a.seconds)[0];
  return bump(finish(settled, best?.id ?? ""), {});
}

/** The two players with the most seconds. */
export function topTwo(s: State): string[] {
  return [...s.players].sort((a, b) => b.seconds - a.seconds).slice(0, 2).map(p => p.id);
}

export function setFinalists(s: State, ids: string[], now = Date.now()): State {
  const next = bump(settle(s, now), { finalists: ids.slice(0, 2) });
  return next.active >= 0 && !eligible(next).includes(next.active) ? { ...next, active: pickStarter(next) } : next;
}

/** Who opens a question: in a series the next player along, otherwise the player with the fewest seconds who hasn't had a go this round. */
function pickStarter(s: State): number {
  const order = eligible(s);
  if (!order.length) return -1;
  const kind = currentRound(s)?.kind;
  if (kind === "series") {
    if (s.active < 0) return order[0]!;
    const at = order.indexOf(s.active);
    return order[(at + 1) % order.length]!;
  }
  const fresh = kind === "final" ? order : order.filter(i => !s.starters.includes(s.players[i]!.id));
  const pool = fresh.length ? fresh : order;
  return pool.reduce((best, i) => (s.players[i]!.seconds < s.players[best]!.seconds ? i : best), pool[0]!);
}

function openQuestion(s: State, now: number, newRound: boolean): State {
  let next: State = { ...settle(s, now), found: {}, revealed: false, focus: 0, video: { playing: false, restart: s.video.restart + 1 } };
  if (newRound) {
    next.starters = [];
    if (currentRound(next)?.kind === "final" && next.finalists.length < 2) next.finalists = topTwo(next);
  }
  // A series goes round the table from the first player; other rounds start with whoever is behind.
  const active = pickStarter(newRound && currentRound(next)?.kind === "series" ? { ...next, active: -1 } : next);
  const starter = next.players[active];
  if (starter && !next.starters.includes(starter.id)) next.starters = [...next.starters, starter.id];
  next = { ...next, active };
  return bump(next, {});
}

/** Jumps to a question. Moving past the last question of a round opens the next round. */
export function goTo(s: State, round: number, question: number, now = Date.now()): State {
  const rounds = s.quiz.rounds;
  if (!rounds.length) return s;
  let r = round;
  let q = question;
  if (q < 0) {
    r -= 1;
    q = (rounds[r]?.questions.length ?? 1) - 1;
  } else if (q >= (rounds[r]?.questions.length ?? 0)) {
    r += 1;
    q = 0;
  }
  if (r < 0 || r >= rounds.length) return s;
  return openQuestion({ ...s, round: r, question: q, phase: "play", winner: null }, now, r !== s.round);
}

export const nextQuestion = (s: State, now = Date.now()) => goTo(s, s.round, s.question + 1, now);
export const prevQuestion = (s: State, now = Date.now()) => goTo(s, s.round, s.question - 1, now);

export const toggleReveal = (s: State) => bump(s, { revealed: !s.revealed });
export const togglePrompt = (s: State) => bump(s, { showPrompt: !s.showPrompt });
export const setFocus = (s: State, focus: number) => bump(s, { focus });
export const playVideo = (s: State, playing: boolean) => bump(s, { video: { ...s.video, playing } });
export const restartVideo = (s: State) => bump(s, { video: { playing: true, restart: s.video.restart + 1 } });

// ---------- puzzle tiles ----------

function hash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return h >>> 0;
}

/** The puzzle's tiles in a fixed shuffled order (the same on every screen), each with the link it belongs to. */
export function puzzleTiles(q: Question): { tile: string; group: number }[] {
  const tiles = q.answers.flatMap((a, group) => (a.tiles ?? []).filter(t => t.trim()).map(tile => ({ tile, group })));
  let seed = hash(q.id) || 1;
  const rand = () => {
    seed = (Math.imul(seed, 1103515245) + 12345) >>> 0;
    return seed / 2 ** 32;
  };
  for (let i = tiles.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [tiles[i], tiles[j]] = [tiles[j]!, tiles[i]!];
  }
  return tiles;
}
