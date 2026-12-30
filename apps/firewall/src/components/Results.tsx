import { useEffect, useMemo, useState } from "react";
import { Confetti, CountUp } from "@core/components/Effects";
import { recordDaily } from "@core/profile";
import { puzzleNumber } from "@shared/firewall/daily";
import { packetName } from "@shared/firewall/packets";
import { MAX_SCORE, rightCount, rulesLeft, score, seenBy, squares as squaresOf, testsOf } from "@shared/firewall/play";
import { botProbes } from "@shared/firewall/puzzle";
import { MODE_KEYS, type Mode } from "@shared/firewall/rules";
import { modeLabel } from "@shared/games";
import { clock, loadDaily, MODE_TONE, rankFor, shareText, statusOf, type GameState } from "../session";
import { Evidence } from "./Evidence";
import { Packet } from "./Packet";
import "./results.css";

interface Props {
  game: GameState;
  onStart: (mode: Mode, daily: boolean) => void;
  onHome: () => void;
}

/** What the player's evidence was worth, whatever they then predicted. */
function insight(left: number, perfect: boolean): string {
  if (left === 1) return perfect ? "Airtight: your packets left only this rule standing." : "Your packets had already proven it: no other rule fitted what you saw.";
  const others = left === 2 ? "one other rule" : `${left - 1} other rules`;
  return perfect ? `Good instincts: ${others} also fitted what you had seen.` : `From what you had seen, it could also have been ${others}.`;
}

export function Results({ game, onStart, onHome }: Props) {
  const [copyStatus, setCopyStatus] = useState("");
  const { play, mode, day, daily } = game;
  const { rule } = play.puzzle;
  const { points, right, squares, tests, left, bot } = useMemo(
    () => ({ points: score(play), right: rightCount(play), squares: squaresOf(play), tests: testsOf(play), left: rulesLeft(play), bot: botProbes(play.puzzle) }),
    [play]
  );
  const label = modeLabel("firewall", mode);
  const share = shareText(game);
  const next = daily ? MODE_KEYS.find(m => statusOf(loadDaily(m, day)) !== "done") : undefined;
  const perfect = right === tests.length;

  useEffect(() => {
    if (daily) recordDaily({ game: "firewall", day, mode, points, squares, highlights: perfect ? 1 : 0 });
  }, [daily, day, mode, points, squares, perfect]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(share);
      setCopyStatus("Copied!");
    } catch {
      setCopyStatus("Copy failed. Select the text below instead.");
    }
  };

  return (
    <section className="fw-results" data-tone={MODE_TONE[mode]}>
      {perfect && <Confetti />}
      <div className="fw-secret">
        <small>The secret rule</small>
        <p>{rule.text}</p>
      </div>
      <div className="fw-results-main">
        <div>
          <p className="muted">
            {daily ? `Daily #${puzzleNumber(day)}` : "Practice"} · {label}
          </p>
          <p className="fw-score">
            <CountUp value={points} duration={900} />
            <small>/ {MAX_SCORE}</small>
          </p>
          <h1>{rankFor(right, points)}</h1>
          <dl>
            <div>
              <dt>Packets</dt>
              <dd>{play.probes.length}</dd>
            </div>
            <div>
              <dt>Hints</dt>
              <dd>{play.hints || "none"}</dd>
            </div>
            <div>
              <dt>Time</dt>
              <dd>{clock(game.elapsed)}</dd>
            </div>
          </dl>
          <p className="fw-insight">
            {insight(left, perfect)} A computer that always picks the most telling packet needs {bot}.
          </p>
        </div>
        <figure>
          <Evidence label={rule.text} verdict={id => rule.blocks[id]} marked={seenBy(play)} />
          <figcaption>Everything the rule blocks. Outlined: the packets you saw.</figcaption>
        </figure>
      </div>

      <ol className="fw-tests" aria-label="Your predictions">
        {tests.map((id, i) => {
          const ok = play.guesses?.[i] === rule.blocks[id];
          return (
            <li key={id} className={ok ? undefined : "wrong"}>
              <Packet id={id} />
              <span className="sr-only">{packetName(id)}:</span>
              <span className="fw-verdict" data-blocked={rule.blocks[id] === 1}>
                {rule.blocks[id] ? "blocked" : "allowed"}
              </span>
              <small>{ok ? "you got it" : "you missed it"}</small>
            </li>
          );
        })}
      </ol>

      <div className="fw-results-actions">
        <button className="btn primary" onClick={copy}>
          Copy result
        </button>
        {next && (
          <button className="btn" onClick={() => onStart(next, true)}>
            Next: {modeLabel("firewall", next)} →
          </button>
        )}
        <button className="btn ghost" onClick={() => onStart(mode, false)}>
          {daily ? "Practice" : "Another rule"}
        </button>
        <button className="btn ghost" onClick={onHome}>
          Menu
        </button>
        <span className="muted" role="status">
          {copyStatus}
        </span>
      </div>
      <pre className="fw-share">{share}</pre>
    </section>
  );
}
