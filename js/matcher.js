// Answer normalisation, indexing and fuzzy matching against the curated lists.
(function (root) {
  "use strict";

  const TIERS = [
    { key: "zero",   name: "Zero-Day",    points: 100, emoji: "🟥", blurb: "The one hand-picked answer. Nobody saw that coming." },
    { key: "root",   name: "Root Access", points: 85,  emoji: "🟪", blurb: "A true deep cut." },
    { key: "senior", name: "Senior",      points: 60,  emoji: "🟦", blurb: "Rare. You've been around." },
    { key: "junior", name: "Junior",      points: 30,  emoji: "🟩", blurb: "Solid, but plenty of people said it." },
    { key: "copy",   name: "Copy-Paste",  points: 15,  emoji: "🟨", blurb: "Thought you were clever? So did everyone else." },
    { key: "hello",  name: "Hello World", points: 10,  emoji: "⬜", blurb: "The first thing everyone types." }
  ];
  const MISS = { key: "miss", name: "Timeout", points: 0, emoji: "⬛", blurb: "No accepted answer in time." };
  const TIER_BY_KEY = Object.fromEntries(TIERS.map(t => [t.key, t]));

  // Lowercase, drop accents, drop filler words, keep only [a-z0-9+#].
  function normalize(text, strip) {
    const stripSet = new Set(["the", "a", "an", ...(strip || [])]);
    const words = String(text)
      .normalize("NFD").replace(/[̀-ͯ]/g, "")
      .toLowerCase()
      .replace(/&/g, " and ")
      .split(/\s+/)
      .filter(Boolean);
    const kept = words.filter(w => !stripSet.has(w.replace(/[^a-z0-9+#]/g, "")));
    const joined = (kept.length ? kept : words).join("");
    return joined.replace(/[^a-z0-9+#]/g, "");
  }

  // Optimal string alignment distance (Levenshtein + adjacent transpositions).
  function distance(a, b, max) {
    if (Math.abs(a.length - b.length) > max) return max + 1;
    const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
    for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) {
      let rowMin = Infinity;
      for (let j = 1; j <= b.length; j++) {
        const cost = a[i - 1] === b[j - 1] ? 0 : 1;
        let v = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, d[i - 2][j - 2] + 1);
        d[i][j] = v;
        if (v < rowMin) rowMin = v;
      }
      if (rowMin > max) return max + 1;
    }
    return d[a.length][b.length];
  }

  function allowedTypos(key) {
    if (/\d/.test(key) || key.length <= 4) return 0;
    return key.length <= 8 ? 1 : 2;
  }

  function parseEntry(entry) {
    const parts = entry.split("|").map(s => s.trim()).filter(Boolean);
    return { display: parts[0], names: parts };
  }

  // Build a lookup for one prompt: normalised key -> answer.
  function buildIndex(prompt) {
    const keys = new Map();
    const answers = [];
    const conflicts = [];
    for (const tier of TIERS) {
      let list = prompt.tiers[tier.key] || [];
      if (typeof list === "string") list = [list];
      for (const entry of list) {
        const answer = { ...parseEntry(entry), tier: tier.key };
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

  // Returns { answer } on a match, { ambiguous: [...] } when a typo is too close to several answers, or {}.
  function match(prompt, index, input) {
    const base = normalize(input, prompt.strip);
    if (!base) return {};
    const candidates = [base];
    // Filler written without a space ("cosmosdb", "bubblesort", "reactjs").
    for (const suffix of ["js", ...(prompt.strip || [])]) {
      if (base.endsWith(suffix) && base.length > suffix.length + 2) candidates.push(base.slice(0, -suffix.length));
    }

    for (const c of candidates) {
      const hit = index.keys.get(c);
      if (hit) return { answer: hit, exact: true };
    }

    let best = Infinity;
    let found = new Set();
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
    if (found.size === 1) return { answer: [...found][0], exact: false };
    if (found.size > 1) return { ambiguous: [...found].map(a => a.display) };
    return {};
  }

  const api = { TIERS, MISS, TIER_BY_KEY, normalize, distance, buildIndex, match };
  root.EdgeCaseMatcher = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
