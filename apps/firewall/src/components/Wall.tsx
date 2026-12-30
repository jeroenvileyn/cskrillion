// The firewall itself: a brick wall with a face. It opens its mouth for a packet it likes, and lets the rest bounce off.
import { Packet } from "./Packet";
import "./wall.css";

const BRICK = { w: 26, h: 13, gap: 2 };

/** Rows of bricks, every other row shifted by half. */
function bricks(top: number, rows: number, offset: number) {
  return Array.from({ length: rows }, (_, r) =>
    ((r + offset) % 2 ? [-13, 15, 43, 71] : [1, 29, 57]).map(x => {
      const left = Math.max(1, x);
      const right = Math.min(83, x + BRICK.w);
      return <rect key={`${r}-${x}`} x={left} y={top + r * (BRICK.h + BRICK.gap)} width={right - left} height={BRICK.h} rx="2" opacity={0.72 + ((r * 7 + left) % 5) * 0.07} />;
    })
  );
}

interface Props {
  /** The last packet sent. */
  sent?: { id: number; blocked: boolean; n: number };
  /** The packet waiting to be sent. */
  waiting?: number;
}

export function Wall({ sent, waiting }: Props) {
  const mood = !sent ? "idle" : sent.blocked ? "block" : "pass";
  return (
    <div className="fw-scene" data-mood={mood} aria-hidden="true">
      <div className="fw-wire" />
      {waiting !== undefined && (
        <div key={`w${sent?.n ?? 0}`} className="fw-waiting">
          <Packet id={waiting} />
        </div>
      )}
      <svg className="fw-server" viewBox="0 0 48 64">
        <rect x="2" y="2" width="44" height="60" rx="6" />
        <path d="M10 15h20M10 31h20M10 47h20" />
        <circle cx="38" cy="15" r="3" />
        <circle cx="38" cy="31" r="3" />
        <circle cx="38" cy="47" r="3" />
      </svg>
      {sent && (
        <div key={`s${sent.n}`} className="fw-flying">
          <Packet id={sent.id} />
        </div>
      )}
      <svg key={`f${sent?.n ?? 0}`} className="fw-face" viewBox="0 0 84 150">
        <g className="fw-flames">
          <path d="M8 26C4 14 14 12 13 2c10 5 9 12 8 16 5-2 5-7 5-10 8 6 7 12 6 18zM34 26c-4-10 5-14 6-25 11 8 10 15 9 20 4-2 4-5 4-8 7 5 5 9 4 13zM60 26c-4-9 5-10 5-20 9 5 8 11 8 14 3-1 4-4 4-6 5 5 4 9 1 12z" />
        </g>
        <g className="fw-jaw-top">
          <rect className="fw-mortar" x="0" y="24" width="84" height="62" />
          {bricks(26, 4, 0)}
          <circle className="fw-eye" cx="25" cy="50" r="11" />
          <circle className="fw-eye" cx="59" cy="50" r="11" />
          <circle className="fw-pupil" cx="22" cy="52" r="5" />
          <circle className="fw-pupil" cx="56" cy="52" r="5" />
          <path className="fw-brow" d="M12 38l20 6M72 38l-20 6" />
        </g>
        <g className="fw-jaw-bottom">
          <rect className="fw-mortar" x="0" y="86" width="84" height="62" />
          {bricks(88, 4, 1)}
        </g>
        <path className="fw-lip" d="M20 87h44" />
      </svg>
      {sent && (
        <b key={`v${sent.n}`} className="fw-stamp">
          {sent.blocked ? "BLOCKED" : "ALLOWED"}
        </b>
      )}
    </div>
  );
}
