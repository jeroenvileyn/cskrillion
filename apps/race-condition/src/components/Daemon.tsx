// The little creature that stands for a thread. Shape and colour both tell the threads apart.
import type { ReactNode } from "react";
import type { Op } from "@shared/race-condition/rules";

const BODY: ReactNode[] = [
  <rect x="19" y="19" width="62" height="62" rx="16" />,
  <circle cx="50" cy="50" r="33" />,
  <path d="M50 27 78 73H22Z" strokeWidth="18" strokeLinejoin="round" />
];

/** Where the face sits: lower on the triangle. */
const FACE_Y = [47, 47, 57];
const LOOK: Record<Op, [number, number]> = { U: [0, -3.5], D: [0, 3.5], L: [-3.5, 0], R: [3.5, 0] };

export function ShapeOutline({ thread }: { thread: number }) {
  return <g className="rc-shape">{BODY[thread]}</g>;
}

export type Mood = "running" | "home" | "lost";

export function Daemon({ thread, facing, mood = "running" }: { thread: number; facing?: Op; mood?: Mood }) {
  const [dx, dy] = facing ? LOOK[facing] : [0, 0];
  const y = FACE_Y[thread]!;
  return (
    <svg className="rc-daemon" viewBox="0 0 100 100" data-thread={thread} aria-hidden="true">
      <g className="rc-body">{BODY[thread]}</g>
      {mood === "running" && (
        <>
          <g fill="#fff">
            <circle cx="39" cy={y} r="8.5" />
            <circle cx="61" cy={y} r="8.5" />
          </g>
          <g className="rc-pupils" fill="#0b0f14" style={{ transform: `translate(${dx}px, ${dy}px)` }}>
            <circle cx="39" cy={y} r="4.5" />
            <circle cx="61" cy={y} r="4.5" />
          </g>
        </>
      )}
      {mood !== "running" && (
        <g fill="none" stroke="#0b0f14" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
          {mood === "home" ? (
            <path d={`M32 ${y + 3}q7-10 14 0M54 ${y + 3}q7-10 14 0M42 ${y + 14}q8 7 16 0`} />
          ) : (
            <path d={`M34 ${y - 5}l9 9m0-9l-9 9M57 ${y - 5}l9 9m0-9l-9 9M43 ${y + 18}q7-6 14 0`} />
          )}
        </g>
      )}
    </svg>
  );
}
