// Making, checking and cleaning up quizzes.
import { isAllowedSrc } from "./media";
import { KINDS, type Answer, type Media, type Question, type Quiz, type Round, type RoundKind } from "./types";

export const DEFAULT_SECONDS = 60;
export const MAX_SECONDS = 999;
export const TILES_PER_LINK = 4;

const MAX_ITEMS = 200;
const MAX_TEXT = 1000;

export const newId = () => Math.random().toString(36).slice(2, 10);

// ---------- blanks for the editor ----------

export function blankAnswer(kind: RoundKind): Answer {
  return kind === "puzzle" ? { text: "", tiles: Array<string>(TILES_PER_LINK).fill("") } : { text: "" };
}

export function blankQuestion(kind: RoundKind): Question {
  return { id: newId(), prompt: "", answers: Array.from({ length: KINDS[kind].answers }, () => blankAnswer(kind)) };
}

export function blankRound(kind: RoundKind): Round {
  return { id: newId(), kind, title: KINDS[kind].label, questions: [blankQuestion(kind)] };
}

export function blankQuiz(): Quiz {
  return { id: newId(), title: "Nieuwe quiz", startSeconds: DEFAULT_SECONDS, rounds: (Object.keys(KINDS) as RoundKind[]).map(blankRound) };
}

// ---------- playing ----------

/** The quiz without half-filled parts: empty answers, questions without answers and rounds without questions are left out. */
export function playable(quiz: Quiz): Quiz {
  const rounds = quiz.rounds
    .map(r => ({
      ...r,
      questions: r.questions.map(q => ({ ...q, answers: q.answers.filter(a => a.text.trim()) })).filter(q => q.answers.length > 0)
    }))
    .filter(r => r.questions.length > 0);
  return { ...quiz, rounds };
}

// ---------- reading a quiz file ----------

type Json = Record<string, unknown>;

function object(value: unknown, what: string): Json {
  if (typeof value !== "object" || value === null || Array.isArray(value)) throw new Error(`${what} ontbreekt of klopt niet`);
  return value as Json;
}

function list(value: unknown, what: string): unknown[] {
  if (!Array.isArray(value) || value.length > MAX_ITEMS) throw new Error(`${what} ontbreekt of is te lang`);
  return value;
}

function text(value: unknown, what: string): string {
  if (typeof value !== "string" || value.length > MAX_TEXT) throw new Error(`${what} ontbreekt of is te lang`);
  return value;
}

function readMedia(value: unknown): Media {
  const m = object(value, "Media");
  const { kind, src } = m;
  if (kind !== "image" && kind !== "video" && kind !== "youtube") throw new Error("Onbekend soort media");
  if (typeof src !== "string" || !isAllowedSrc(src)) throw new Error("Media met een ongeldig adres");
  return m.credit === undefined ? { kind, src } : { kind, src, credit: text(m.credit, "Bronvermelding") };
}

function readAnswer(value: unknown): Answer {
  const a = object(value, "Antwoord");
  const answer: Answer = { text: text(a.text, "Antwoord") };
  if (a.media !== undefined) answer.media = readMedia(a.media);
  if (a.tiles !== undefined) answer.tiles = list(a.tiles, "Woorden").map(t => text(t, "Woord"));
  return answer;
}

function readQuestion(value: unknown): Question {
  const q = object(value, "Vraag");
  const question: Question = { id: newId(), prompt: text(q.prompt, "Vraag"), answers: list(q.answers, "Antwoorden").map(readAnswer) };
  if (q.media !== undefined) question.media = readMedia(q.media);
  return question;
}

function readRound(value: unknown): Round {
  const r = object(value, "Ronde");
  if (typeof r.kind !== "string" || !Object.hasOwn(KINDS, r.kind)) throw new Error("Onbekend soort ronde");
  return { id: newId(), kind: r.kind as RoundKind, title: text(r.title, "Titel van de ronde"), questions: list(r.questions, "Vragen").map(readQuestion) };
}

export function clampSeconds(value: unknown): number {
  const n = Math.round(Number(value));
  return Number.isFinite(n) ? Math.min(MAX_SECONDS, Math.max(1, n)) : DEFAULT_SECONDS;
}

/** Reads an untrusted quiz file. Copies only the known fields, gives everything new ids, and throws when it isn't a quiz. */
export function readQuiz(value: unknown): Quiz {
  const q = object(value, "Quiz");
  return { id: newId(), title: text(q.title, "Titel"), startSeconds: clampSeconds(q.startSeconds), rounds: list(q.rounds, "Rondes").map(readRound) };
}
