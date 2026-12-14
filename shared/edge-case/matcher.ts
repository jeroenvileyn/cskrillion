// Answer normalisation, indexing and typo-tolerant matching against the curated lists.
import { TIER_KEYS } from "./tiers";
import type { Answer, Prompt } from "./types";

/** Lowercase, drop accents, drop filler words, keep only [a-z0-9+#]. */
export function normalize(text: string, strip: readonly string[] = []): string {
  const stripSet = new Set(["the", "a", "an", ...strip]);
  const words = String(text)
    .normalize("NFD").replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .split(/\s+/)
    .filter(Boolean);
  const kept = words.filter(w => !stripSet.has(w.replace(/[^a-z0-9+#]/g, "")));
  return (kept.length ? kept : words).join("").replace(/[^a-z0-9+#]/g, "");
}

/** Optimal string alignment distance (Levenshtein plus adjacent transpositions), capped at max + 1. */
export function distance(a: string, b: string, max: number): number {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prev2: number[] = [];
  let prev: number[] = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const cur: number[] = [i];
    let rowMin = i;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let v = Math.min(prev[j]! + 1, cur[j - 1]! + 1, prev[j - 1]! + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, prev2[j - 2]! + 1);
      cur[j] = v;
      rowMin = Math.min(rowMin, v);
    }
    if (rowMin > max) return max + 1;
    prev2 = prev;
    prev = cur;
  }
  return prev[b.length]!;
}

/** No typos allowed in short keys or anything with digits (HTTP codes, SHA-256…). */
function allowedTypos(key: string): number {
  if (/\d/.test(key) || key.length <= 4) return 0;
  return key.length <= 8 ? 1 : 2;
}

function parseEntry(entry: string): Pick<Answer, "display" | "names"> {
  const names = entry.split("|").map(s => s.trim()).filter(Boolean);
  return { display: names[0] ?? entry, names };
}

export interface PromptIndex {
  keys: Map<string, Answer>;
  answers: Answer[];
  conflicts: { key: string; a: string; b: string }[];
}

export function buildIndex(prompt: Prompt): PromptIndex {
  const keys = new Map<string, Answer>();
  const answers: Answer[] = [];
  const conflicts: PromptIndex["conflicts"] = [];
  for (const tier of TIER_KEYS) {
    const raw = prompt.tiers[tier];
    const list = typeof raw === "string" ? [raw] : raw;
    for (const entry of list) {
      const answer: Answer = { ...parseEntry(entry), tier };
      answers.push(answer);
      for (const name of answer.names) {
        const key = normalize(name, prompt.strip);
        if (!key) continue;
        const existing = keys.get(key);
        if (existing && existing !== answer) conflicts.push({ key, a: existing.display, b: answer.display });
        else keys.set(key, answer);
      }
    }
  }
  return { keys, answers, conflicts };
}

export type MatchResult =
  | { kind: "match"; answer: Answer; exact: boolean }
  | { kind: "ambiguous"; options: string[] }
  | { kind: "none" };

export function match(prompt: Prompt, index: PromptIndex, input: string): MatchResult {
  const base = normalize(input, prompt.strip);
  if (!base) return { kind: "none" };

  const candidates = [base];
  // Filler written without a space ("cosmosdb", "bubblesort", "reactjs").
  for (const suffix of ["js", ...(prompt.strip ?? [])]) {
    if (base.endsWith(suffix) && base.length > suffix.length + 2) candidates.push(base.slice(0, -suffix.length));
  }

  for (const c of candidates) {
    const hit = index.keys.get(c);
    if (hit) return { kind: "match", answer: hit, exact: true };
  }

  let best = Infinity;
  let found = new Set<Answer>();
  for (const c of candidates) {
    for (const [key, answer] of index.keys) {
      const max = Math.min(allowedTypos(key), allowedTypos(c));
      if (max === 0) continue;
      const dist = distance(c, key, max);
      if (dist > max) continue;
      if (dist < best) { best = dist; found = new Set([answer]); }
      else if (dist === best) found.add(answer);
    }
  }
  const options = [...found];
  if (options.length === 1) return { kind: "match", answer: options[0]!, exact: false };
  if (options.length > 1) return { kind: "ambiguous", options: options.map(a => a.display) };
  return { kind: "none" };
}
