// Edge Case — game flow: mode select, 7 timed rounds, reveal, results and share.
(function () {
  "use strict";

  const M = window.EdgeCaseMatcher;
  const PROMPTS = window.EDGECASE_PROMPTS;
  const ROUNDS = 7;
  const ROUND_SECONDS = 25;
  const LAUNCH_DATE = new Date(2026, 11, 13); // puzzle #1
  const MODES = {
    cyber:    { label: "Cybersecurity",        themes: ["cyber"] },
    software: { label: "Software Engineering", themes: ["software"] },
    combined: { label: "Combined",             themes: ["cyber", "software"] }
  };

  const $ = sel => document.querySelector(sel);
  const el = (tag, cls, text) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
  };

  // ---------- seeded randomness (same daily set for everyone) ----------
  function hashString(s) {
    let h = 1779033703 ^ s.length;
    for (let i = 0; i < s.length; i++) {
      h = Math.imul(h ^ s.charCodeAt(i), 3432918353);
      h = (h << 13) | (h >>> 19);
    }
    return h >>> 0;
  }
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function shuffle(list, rand) {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function todayKey() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }
  function puzzleNumber() {
    const d = new Date(); d.setHours(0, 0, 0, 0);
    return Math.round((d - LAUNCH_DATE) / 86400000) + 1;
  }

  // Combined mode alternates themes, starting with cyber: C S C S C S C.
  function pickPrompts(mode, rand) {
    const themes = MODES[mode].themes;
    const pools = Object.fromEntries(themes.map(t => [t, shuffle(PROMPTS.filter(p => p.theme === t), rand)]));
    const picked = [];
    for (let i = 0; picked.length < ROUNDS; i++) {
      const pool = pools[themes[i % themes.length]];
      if (pool.length) picked.push(pool.shift());
      if (themes.every(t => pools[t].length === 0)) break;
    }
    return picked;
  }

  // ---------- persistence for the daily ----------
  const storeKey = (mode) => `edgecase:daily:${todayKey()}:${mode}`;
  function loadDaily(mode) {
    try { return JSON.parse(localStorage.getItem(storeKey(mode))); } catch { return null; }
  }
  function saveDaily(game) {
    if (!game.daily) return;
    try { localStorage.setItem(storeKey(game.mode), JSON.stringify({ results: game.results })); } catch { /* storage full or blocked */ }
  }

  // ---------- state ----------
  let game = null;
  let timer = null;

  function show(screen) {
    for (const s of document.querySelectorAll(".screen")) s.hidden = s.id !== screen;
  }

  function startGame(mode, daily) {
    const rand = daily ? mulberry32(hashString(`${todayKey()}|${mode}`)) : Math.random;
    const prompts = pickPrompts(mode, rand);
    game = {
      mode, daily, prompts,
      indexes: prompts.map(p => M.buildIndex(p)),
      results: [],
      round: 0
    };

    if (daily) {
      const saved = loadDaily(mode);
      if (saved && Array.isArray(saved.results)) {
        // A round that was started but never finished (page reload) counts as a timeout.
        game.results = saved.results.map(r => r.pending ? { ...r, pending: false, tier: "miss", points: 0 } : r);
        game.round = game.results.length;
        saveDaily(game);
      }
    }
    if (game.round >= game.prompts.length) return showResults();
    startRound();
  }

  function startRound() {
    const prompt = game.prompts[game.round];
    game.results[game.round] = { promptId: prompt.id, pending: true, tier: "miss", points: 0, answer: null };
    saveDaily(game);
    game.attempts = [];
    game.deadline = Date.now() + ROUND_SECONDS * 1000;

    $("#round-label").textContent = `Round ${game.round + 1} / ${game.prompts.length}`;
    $("#round-theme").textContent = prompt.theme === "cyber" ? "Cybersecurity" : "Software Engineering";
    $("#round-theme").dataset.theme = prompt.theme;
    $("#round-score").textContent = `${totalScore()} pts`;
    $("#prompt-text").textContent = prompt.prompt;
    $("#feedback").textContent = "";
    $("#feedback").className = "feedback";
    $("#attempts").replaceChildren();
    const input = $("#answer-input");
    input.value = "";
    input.disabled = false;
    show("screen-round");
    input.focus();

    clearInterval(timer);
    tick();
    timer = setInterval(tick, 100);
  }

  function tick() {
    const left = Math.max(0, game.deadline - Date.now());
    $("#timer-fill").style.width = `${(left / (ROUND_SECONDS * 1000)) * 100}%`;
    $("#timer-fill").classList.toggle("low", left < 6000);
    $("#timer-text").textContent = Math.ceil(left / 1000);
    if (left <= 0) finishRound(null);
  }

  function submitAnswer() {
    const input = $("#answer-input");
    const text = input.value.trim();
    if (!text || input.disabled) return;
    const prompt = game.prompts[game.round];
    const result = M.match(prompt, game.indexes[game.round], text);
    const fb = $("#feedback");

    if (result.answer) return finishRound(result.answer, text);

    if (result.ambiguous) {
      fb.textContent = `Close to several answers (${result.ambiguous.slice(0, 3).join(", ")}). Be more specific.`;
    } else {
      fb.textContent = "Not in the database. Try another answer.";
      const chip = el("li", "attempt", text);
      $("#attempts").append(chip);
    }
    fb.className = "feedback bad";
    input.classList.remove("shake"); void input.offsetWidth; input.classList.add("shake");
    input.select();
  }

  function finishRound(answer, typed) {
    clearInterval(timer);
    $("#answer-input").disabled = true;
    const tier = answer ? M.TIER_BY_KEY[answer.tier] : M.MISS;
    game.results[game.round] = {
      promptId: game.prompts[game.round].id,
      answer: answer ? answer.display : null,
      typed: typed || null,
      tier: tier.key,
      points: tier.points
    };
    saveDaily(game);
    showReveal(answer, tier);
  }

  function sample(list, n) {
    return shuffle(list, Math.random).slice(0, n);
  }

  function showReveal(answer, tier) {
    const prompt = game.prompts[game.round];
    const index = game.indexes[game.round];

    $("#reveal-prompt").textContent = prompt.prompt;
    const badge = $("#reveal-tier");
    badge.textContent = tier.name;
    badge.dataset.tier = tier.key;
    $("#reveal-answer").textContent = answer ? answer.display : "—";
    $("#reveal-points").textContent = `+${tier.points}`;
    $("#reveal-blurb").textContent = tier.blurb;

    const list = $("#reveal-others");
    list.replaceChildren();
    for (const key of ["zero", "root", "senior"]) {
      const t = M.TIER_BY_KEY[key];
      const answers = index.answers.filter(a => a.tier === key && a !== answer);
      if (!answers.length) continue;
      const row = el("li", "other-row");
      const tag = el("span", "tier-tag", t.name);
      tag.dataset.tier = key;
      row.append(tag, el("span", "other-answers", sample(answers, key === "zero" ? 1 : 3).map(a => a.display).join(", ")));
      list.append(row);
    }

    $("#next-btn").textContent = game.round + 1 >= game.prompts.length ? "See results" : "Next round";
    show("screen-reveal");
    $("#next-btn").focus();
  }

  function totalScore() {
    return game.results.reduce((s, r) => s + (r && !r.pending ? r.points : 0), 0);
  }

  function nextRound() {
    game.round++;
    if (game.round >= game.prompts.length) showResults();
    else startRound();
  }

  function shareText() {
    const head = game.daily
      ? `Edge Case #${puzzleNumber()} · ${MODES[game.mode].label}`
      : `Edge Case (practice) · ${MODES[game.mode].label}`;
    const squares = game.results.map(r => (M.TIER_BY_KEY[r.tier] || M.MISS).emoji).join("");
    return `${head}\n${squares}\n${totalScore()}/${game.prompts.length * 100}`;
  }

  function showResults() {
    const max = game.prompts.length * 100;
    const total = totalScore();
    $("#results-title").textContent = game.daily ? `Daily #${puzzleNumber()} · ${MODES[game.mode].label}` : `Practice · ${MODES[game.mode].label}`;
    $("#results-score").textContent = total;
    $("#results-max").textContent = `/ ${max}`;
    $("#results-rank").textContent = rankFor(total / max);

    const body = $("#results-rows");
    body.replaceChildren();
    game.results.forEach((r, i) => {
      const prompt = game.prompts.find(p => p.id === r.promptId) || game.prompts[i];
      const tier = M.TIER_BY_KEY[r.tier] || M.MISS;
      const tr = el("tr");
      const tag = el("span", "tier-tag", tier.name);
      tag.dataset.tier = tier.key;
      const tierCell = el("td"); tierCell.append(tag);
      tr.append(el("td", "num", String(i + 1)), el("td", "prompt-cell", prompt.prompt), el("td", null, r.answer || "—"), tierCell, el("td", "num", String(r.points)));
      body.append(tr);
    });

    $("#share-preview").textContent = shareText();
    $("#copy-status").textContent = "";
    show("screen-results");
  }

  function rankFor(ratio) {
    if (ratio >= 0.9) return "Zero-Day Hunter";
    if (ratio >= 0.7) return "Principal Engineer";
    if (ratio >= 0.5) return "Senior Engineer";
    if (ratio >= 0.3) return "Junior Dev";
    if (ratio > 0) return "Intern";
    return "404: Score Not Found";
  }

  function renderHome() {
    const container = $("#mode-buttons");
    container.replaceChildren();
    for (const [mode, cfg] of Object.entries(MODES)) {
      const saved = loadDaily(mode);
      const done = saved && saved.results && saved.results.length >= ROUNDS && saved.results.every(r => !r.pending);
      const card = el("div", "mode-card");
      card.dataset.theme = mode;
      card.append(el("h3", null, cfg.label));
      const started = saved && saved.results && saved.results.length > 0;
      const daily = el("button", "btn primary", done ? "View today's result" : started ? "Continue daily" : "Play daily");
      daily.addEventListener("click", () => startGame(mode, true));
      const practice = el("button", "btn ghost", "Practice (random)");
      practice.addEventListener("click", () => startGame(mode, false));
      card.append(daily, practice);
      container.append(card);
    }
    $("#daily-number").textContent = `Daily #${puzzleNumber()}`;

    const legend = $("#tier-legend");
    legend.replaceChildren();
    for (const t of M.TIERS) {
      const li = el("li");
      const tag = el("span", "tier-tag", t.name);
      tag.dataset.tier = t.key;
      li.append(tag, el("span", "legend-pts", `${t.points} pts`), el("span", "legend-blurb", t.blurb));
      legend.append(li);
    }
    show("screen-home");
  }

  // ---------- wiring ----------
  $("#answer-form").addEventListener("submit", e => { e.preventDefault(); submitAnswer(); });
  $("#next-btn").addEventListener("click", nextRound);
  $("#home-btn").addEventListener("click", renderHome);
  $("#quit-btn").addEventListener("click", () => {
    if (game && game.daily && !confirm("Leave? This round will count as a timeout.")) return;
    clearInterval(timer);
    renderHome();
  });
  $("#share-btn").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(shareText());
      $("#copy-status").textContent = "Copied!";
    } catch {
      $("#copy-status").textContent = "Copy failed. Select the text above instead.";
    }
  });

  renderHome();
})();
