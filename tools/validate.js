// Checks the curated prompt data: run with `node tools/validate.js`.
// - every prompt has exactly one Zero-Day answer and at least one answer in every other tier
// - no two answers in a prompt normalise to the same key (that would make one of them unreachable)
// - prompt ids are unique
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const root = path.join(__dirname, "..");
const ctx = { window: {}, globalThis: {} };
vm.createContext(ctx);
for (const file of ["js/matcher.js", "js/data/cyber.js", "js/data/software.js"]) {
  vm.runInContext(fs.readFileSync(path.join(root, file), "utf8"), ctx, { filename: file });
}
const M = ctx.window.EdgeCaseMatcher;
const prompts = ctx.window.EDGECASE_PROMPTS;

let errors = 0;
const fail = msg => { errors++; console.error("✗ " + msg); };
const ids = new Set();

for (const p of prompts) {
  if (ids.has(p.id)) fail(`duplicate prompt id ${p.id}`);
  ids.add(p.id);
  if (typeof p.tiers.zero !== "string") fail(`${p.id}: zero must be a single answer string`);
  for (const t of M.TIERS) {
    const list = p.tiers[t.key];
    if (!list || (Array.isArray(list) && list.length === 0)) fail(`${p.id}: tier "${t.key}" is empty`);
  }
  const index = M.buildIndex(p);
  for (const c of index.conflicts) fail(`${p.id}: "${c.a}" and "${c.b}" both normalise to "${c.key}"`);
  // Every display name must match itself.
  for (const a of index.answers) {
    const r = M.match(p, index, a.display);
    if (r.answer !== a) fail(`${p.id}: "${a.display}" does not match itself`);
  }
}

const counts = {};
for (const p of prompts) counts[p.theme] = (counts[p.theme] || 0) + 1;
console.log(`${prompts.length} prompts (${Object.entries(counts).map(([k, v]) => `${k}: ${v}`).join(", ")})`);
if (errors) { console.error(`${errors} problem(s) found`); process.exit(1); }
console.log("✓ data OK");
