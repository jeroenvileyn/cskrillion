import { useEffect, useState, type CSSProperties } from "react";
import { Bug } from "@core/components/Bug";
import { Confetti, CountUp } from "@core/components/Effects";
import { recordDaily } from "@core/profile";
import { modeLabel } from "@shared/games";
import { MAX_SCORE, puzzleNumber } from "@shared/spot-the-bug/daily";
import { highlight } from "../highlight";
import { isComplete, LANG_LABEL, MODE_TONE, rankFor, scored, shareText, toneFor, totalScore, TRY_LABEL, type GameState } from "../session";
import "./results.css";

interface Props {
  game: GameState;
  onHome: () => void;
  onReplay: () => void;
}

/** Bands of the catch log, top to bottom: the sooner you found it, the higher the bug hangs. */
const BANDS = [1, 2, 3, 0] as const;
const bandOf = (tries: number) => BANDS.indexOf(tries as 0 | 1 | 2 | 3);

export function Results({ game, onHome, onReplay }: Props) {
  const [copyStatus, setCopyStatus] = useState("");
  const [open, setOpen] = useState<number | null>(null);

  const rounds = scored(game);
  const total = totalScore(game);
  const label = modeLabel("spot-the-bug", game.mode);
  const ranked = game.daily && isComplete(game);
  const firstTry = rounds.filter(r => r.tries === 1).length;
  const squares = rounds.map(r => r.square).join("");
  const share = shareText(game);
  const ratio = total / MAX_SCORE;

  useEffect(() => {
    if (ranked) recordDaily({ game: "spot-the-bug", day: game.day, mode: game.mode, points: total, squares, highlights: firstTry });
  }, [ranked, total, squares, firstTry]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(share);
      setCopyStatus("Copied!");
    } catch {
      setCopyStatus("Copy failed. Select the text below instead.");
    }
  };

  return (
    <>
      <section className="sb-banner" data-tone={ratio >= 0.5 ? MODE_TONE[game.mode] : "try0"}>
        {ranked && ratio >= 0.7 && <Confetti />}
        <div className="sb-banner-head">
          <div>
            <p className="muted">{game.daily ? `Daily #${puzzleNumber(game.day)} · ${label}` : `Practice · ${label}`}</p>
            <p className="sb-banner-score">
              <CountUp value={total} duration={1000} />
              <small>/ {MAX_SCORE}</small>
            </p>
            <p className="sb-banner-rank">{rankFor(ratio)}</p>
          </div>
          <div className="sb-banner-side">
            <p>
              <b>{firstTry}</b> found first try
            </p>
            <p>
              <b>{rounds.filter(r => r.tries === 0).length}</b> escaped
            </p>
          </div>
        </div>

        <div className="catch" style={{ "--bands": BANDS.length } as CSSProperties} aria-hidden="true">
          {BANDS.map(t => (
            <div key={t} className="catch-band" data-tone={toneFor(t)}>
              {TRY_LABEL[t]}
            </div>
          ))}
          <div className="catch-bugs">
            {rounds.map((r, i) => (
              <div key={i} className="catch-bug" data-tone={toneFor(r.tries)} style={{ "--depth": bandOf(r.tries), "--i": i } as CSSProperties}>
                <div className="catch-thread" />
                <div className={r.tries ? "catch-body" : "catch-body escaped"}>
                  <Bug />
                </div>
                <span className="catch-label">
                  <b>{r.points}</b>
                  <span>{game.snippets[i]!.title}</span>
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="sb-banner-actions">
          <span className="squares">{squares}</span>
          <button className="btn primary" onClick={copy}>
            Copy result
          </button>
          <button className="btn ghost" onClick={onReplay}>
            Practice round
          </button>
          <button className="btn ghost" onClick={onHome}>
            Menu
          </button>
          <span className="muted" role="status">
            {copyStatus}
          </span>
        </div>
      </section>

      <section className="sb-recap">
        <h2>Snippet by snippet</h2>
        <ol className="sb-rows">
          {rounds.map((r, i) => {
            const s = game.snippets[i]!;
            const expanded = open === i;
            return (
              <li key={s.id} className="sb-row" data-tone={toneFor(r.tries)}>
                <button className="sb-row-head" onClick={() => setOpen(expanded ? null : i)} aria-expanded={expanded}>
                  <span className="sb-row-no">{i + 1}</span>
                  <span className="sb-row-title">
                    {s.title}
                    <small>
                      {LANG_LABEL[s.lang]} · {s.cwe ?? "logic bug"}
                    </small>
                  </span>
                  <span className="try-tag" data-tone={toneFor(r.tries)}>
                    {TRY_LABEL[r.tries as 0 | 1 | 2 | 3]}
                  </span>
                  <span className="sb-row-points">+{r.points}</span>
                  <span className="sb-row-chevron" aria-hidden="true">
                    {expanded ? "−" : "+"}
                  </span>
                </button>
                {expanded && (
                  <div className="sb-row-body">
                    <p>{s.explanation}</p>
                    <div className="verdict-fix">
                      <span>fix</span>
                      <code>{highlight(s.fix, s.lang)}</code>
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ol>
        <pre className="sb-share">{share}</pre>
      </section>
    </>
  );
}
