// The players: whose turn it is, their seconds, and corrections by hand.
import { adjust, currentRound, eligible, secondsLeft, setActive, setFinalists } from "@shared/kopstuk/engine";
import type { GameState } from "@shared/kopstuk/types";
import type { Act } from "../live";
import { useNow, wholeSeconds } from "./useNow";

const CORRECTIONS = [-10, -1, 1, 10];

export function HostPlayers({ state, act }: { state: GameState; act: Act }) {
  const running = state.clockSince !== null;
  const now = useNow(running);
  const inPlay = eligible(state);
  const isFinal = currentRound(state)?.kind === "final";

  /** The newly chosen player replaces the finalist who was picked first. */
  const promote = (id: string) => act(s => setFinalists(s, [...s.finalists.slice(-1), id]));

  return (
    <section className="ks-card ks-players" aria-label="Kandidaten">
      <p className="muted small">Klik op een naam om die kandidaat de beurt te geven.</p>
      {state.players.map((p, i) => {
        const active = i === state.active;
        const canPlay = inPlay.includes(i);
        return (
          <div key={p.id} className={["ks-player", active && "active", active && running && "running", !canPlay && "out"].filter(Boolean).join(" ")}>
            <button className="ks-player-turn" aria-pressed={active} disabled={!canPlay} onClick={() => act(s => setActive(s, i))}>
              <span>{p.name}</span>
              <b>{wholeSeconds(secondsLeft(state, i, now))}</b>
            </button>
            <div className="ks-actions">
              {CORRECTIONS.map(d => (
                <button key={d} className="btn ghost ks-mini" aria-label={`${p.name} ${d} seconden`} onClick={() => act(s => adjust(s, p.id, d))}>
                  {d > 0 ? `+${d}` : `−${-d}`}
                </button>
              ))}
              {isFinal && !canPlay && (
                <button className="btn ghost ks-mini" onClick={() => promote(p.id)}>
                  Naar finale
                </button>
              )}
            </div>
          </div>
        );
      })}
    </section>
  );
}
