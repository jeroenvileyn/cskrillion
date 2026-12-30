import { useEffect, useRef, useState } from "react";
import { packetId } from "@shared/firewall/packets";
import { prefersStill } from "../session";
import { Packet } from "./Packet";
import { Wall } from "./Wall";

/** The example in the hero: blocks yellow, and everything above port 6. */
const SENT = ([[1, 0, 3], [2, 0, 3], [2, 3, 5], [0, 1, 4], [0, 1, 7], [3, 2, 6], [3, 2, 8]] as const).map(([c, s, n]) => ({
  id: packetId([c, s, n - 1]),
  blocked: c === 2 || n > 6
}));
const PACE_MS = 1900;
const HOLD_MS = 4200;

/** Sends the same few packets on a loop, but only while it's on screen. Decorative: hidden from screen readers. */
export function Demo() {
  const [n, setN] = useState(() => (prefersStill() ? SENT.length : 0));
  const [visible, setVisible] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const done = n === SENT.length;

  useEffect(() => {
    const observer = new IntersectionObserver(([e]) => setVisible(Boolean(e?.isIntersecting)));
    observer.observe(root.current!);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!visible || prefersStill()) return;
    const id = setTimeout(() => setN(done ? 0 : n + 1), done ? HOLD_MS : PACE_MS);
    return () => clearTimeout(id);
  }, [n, done, visible]);

  return (
    <div ref={root} className="fw-demo" aria-hidden="true">
      <Wall sent={n ? { ...SENT[n - 1]!, n } : undefined} waiting={SENT[n]?.id} />
      <ul>
        {SENT.map((s, i) => (
          <li key={s.id} className={i < n ? "shown" : undefined}>
            <Packet id={s.id} />
            <b className="fw-verdict" data-blocked={s.blocked}>
              {s.blocked ? "✗" : "✓"}
            </b>
          </li>
        ))}
      </ul>
      <p className={done ? "solved" : undefined}>{done ? "Yellow, or above port 6." : "What's the rule?"}</p>
    </div>
  );
}
