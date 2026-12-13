// Calendar days and seeded randomness, shared by every game, the browser and the scoreboard API.

export function isDayKey(value: unknown): value is string {
  return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(`${value}T00:00:00Z`));
}

/** Local calendar date as YYYY-MM-DD. Dailies follow the player's own midnight. */
export function todayKey(d = new Date()): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/** UTC calendar date as YYYY-MM-DD (what the server sees). */
export function utcDayKey(d = new Date()): string {
  return d.toISOString().slice(0, 10);
}

/** Whole days from a to b (both YYYY-MM-DD). */
export function daysBetween(a: string, b: string): number {
  return Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / 86400000);
}

export function addDays(day: string, n: number): string {
  return utcDayKey(new Date(Date.parse(`${day}T00:00:00Z`) + n * 86400000));
}

/** Daily number, counting the launch day as #1. */
export function puzzleNumber(launchDay: string, day: string = todayKey()): number {
  return daysBetween(launchDay, day) + 1;
}

// ---------- seeded randomness ----------
export function hashString(s: string): number {
  let h = 1779033703 ^ s.length;
  for (let i = 0; i < s.length; i++) {
    h = Math.imul(h ^ s.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  return h >>> 0;
}

export function mulberry32(seed: number): () => number {
  let a = seed;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function seeded(seed: string): () => number {
  return mulberry32(hashString(seed));
}

export function shuffle<T>(list: readonly T[], rand: () => number = Math.random): T[] {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

/**
 * Picks `count` items for day number `dayIndex` (0, 1, 2…) so that nothing repeats until the whole pool
 * has been used: the days walk through a shuffled copy of the pool, reshuffled for every pass.
 */
export function cyclePick<T>(pool: readonly T[], count: number, dayIndex: number, salt: string): T[] {
  if (pool.length === 0) return [];
  const want = Math.min(count, pool.length);
  const picked: T[] = [];
  let position = Math.max(0, dayIndex) * want;
  while (picked.length < want) {
    const pass = Math.floor(position / pool.length);
    const order = shuffle(pool, seeded(`${salt}|pass${pass}`));
    const item = order[position % pool.length]!;
    // Where one pass ends and the next begins, the same item could come up twice in one day: skip it.
    if (!picked.includes(item)) picked.push(item);
    position++;
  }
  return picked;
}
