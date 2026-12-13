import { useState } from "react";
import { MODES, puzzleNumber, rankFor, shareText, totalScore, type GameState } from "../game/session";
import { TierTag } from "./TierTag";

export function Results({ game, onHome }: { game: GameState; onHome: () => void }) {
  const [copyStatus, setCopyStatus] = useState("");
  const max = game.prompts.length * 100;
  const total = totalScore(game.results);
  const label = MODES[game.mode].label;
  const share = shareText(game);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(share);
      setCopyStatus("Copied!");
    } catch {
      setCopyStatus("Copy failed. Select the text above instead.");
    }
  };

  return (
    <section className="screen">
      <p className="muted">{game.daily ? `Daily #${puzzleNumber()} · ${label}` : `Practice · ${label}`}</p>
      <div className="score-line">
        <span className="score">{total}</span>
        <span className="muted">/ {max}</span>
      </div>
      <p className="rank">{rankFor(total / max)}</p>

      <table className="results">
        <thead>
          <tr>
            <th>#</th>
            <th>Prompt</th>
            <th>Your answer</th>
            <th>Tier</th>
            <th>Pts</th>
          </tr>
        </thead>
        <tbody>
          {game.results.map((r, i) => {
            const prompt = game.prompts.find(p => p.id === r.promptId) ?? game.prompts[i];
            return (
              <tr key={i}>
                <td className="num">{i + 1}</td>
                <td className="prompt-cell">{prompt?.prompt}</td>
                <td>
                  {r.answer ?? "—"}
                </td>
                <td>
                  <TierTag tier={r.tier} />
                </td>
                <td className="num">{r.points}</td>
              </tr>
            );
          })}
        </tbody>
      </table>

      <pre className="share">{share}</pre>
      <div className="actions">
        <button className="btn primary" onClick={copy}>
          Copy result
        </button>
        <button className="btn ghost" onClick={onHome}>
          Back to menu
        </button>
        <span className="muted">{copyStatus}</span>
      </div>
    </section>
  );
}
