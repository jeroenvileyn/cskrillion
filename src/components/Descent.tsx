import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { tierInfo } from "../../shared/tiers";
import type { TierKey } from "../../shared/types";
import { depthOf, LAYERS, pointsAt, positionAt } from "../game/descent";
import type { RoundResult } from "../game/session";
import { TierTag } from "./TierTag";

/** Every layer fills the stage exactly when the bug rests in it. */
const STAGE_PX = 420;
const BUG_PX = 104;

const SCENERY: Record<TierKey, { place: string; lines: string[] }> = {
  hello: {
    place: "stdout",
    lines: ['print("Hello, World!")', "echo it works", "<h1>My first page</h1>", "exit code 0", 'console.log("here")', "10 GOTO 10"]
  },
  copy: {
    place: "the clipboard",
    lines: ["Ctrl+C  Ctrl+V", "// source: first search result", "// no idea why this works", "answer accepted, 4.2k votes", "final_v2_FINAL.js", "sudo !!"]
  },
  junior: {
    place: "the feature branch",
    lines: ["// TODO: clean this up", 'git commit -m "fix"', 'git commit -m "fix fix"', "works on my machine", "catch (e) { }", "password = \"admin\""]
  },
  senior: {
    place: "the legacy code",
    lines: ["// do not touch (2009)", "git blame", "it's always DNS", "kubectl rollout undo", "LGTM", "deprecated since v1.2"]
  },
  root: {
    place: "kernel space, ring 0",
    lines: ["# whoami", "uid=0(root) gid=0(root)", "insmod rootkit.ko", "cat /etc/shadow", "chmod u+s /bin/sh", "audit log: empty"]
  },
  zero: {
    place: "unmapped memory",
    lines: ["CVE-????-?????", "0x41414141 0x41414141", "patch: none", "known exploits: 1 (you)", "segfault at 0x0", "severity: 10.0"]
  }
};

/** Holding Enter after submitting must not skip the drop or jump to the next round. */
export const ignoreHeldKey = (e: KeyboardEvent) => {
  if (e.repeat) e.preventDefault();
};

const prefersStill = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function Descent({ result, onLanded }: { result: RoundResult; onLanded: () => void }) {
  const tier = tierInfo(result.tier);
  const depth = depthOf(result.tier);

  const [landed, setLanded] = useState(() => depth === 0 || prefersStill());
  const [reached, setReached] = useState(landed ? depth : 0); // layer the bug is in; 0 = surface
  const worldRef = useRef<HTMLDivElement>(null);
  const markerRef = useRef<HTMLSpanElement>(null);
  const pointsRef = useRef<HTMLDivElement>(null);
  const skipRef = useRef<HTMLButtonElement>(null);

  // Moves the scene directly, so React only re-renders when a layer is breached.
  useLayoutEffect(() => {
    const place = (position: number) => {
      worldRef.current!.style.transform = `translateY(${-position * STAGE_PX}px)`;
      markerRef.current!.style.top = `${(position / LAYERS.length) * 100}%`;
      pointsRef.current!.textContent = `+${pointsAt(position)}`;
      setReached(Math.floor(position + BUG_PX / STAGE_PX));
    };
    if (landed) {
      place(depth);
      return;
    }
    place(0);
    skipRef.current?.focus({ preventScroll: true });
    let start: number | null = null;
    let frame = requestAnimationFrame(function tick(now) {
      start ??= now;
      const position = positionAt(now - start, depth);
      place(position);
      if (position >= depth) setLanded(true);
      else frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [landed, depth]);

  useEffect(() => {
    if (landed) onLanded();
  }, [landed, onLanded]);

  const current = LAYERS[reached - 1]?.key ?? "miss";

  return (
    <div
      className={landed ? "descent landed" : "descent"}
      data-tone={current}
      style={{ "--stage": `${STAGE_PX}px`, "--bug-y": `${BUG_PX}px` } as CSSProperties}
      onClick={() => setLanded(true)}
    >
      <div ref={worldRef} className="world" aria-hidden="true">
        <div className="layer" data-tone="miss">
          <span className="layer-name">localhost</span>
          <span className="layer-place">~/edgecase $ ./drop-bug</span>
        </div>
        {LAYERS.map((l, i) => (
          <div key={l.key} className={reached > i ? "layer breached" : "layer"} data-tone={l.key}>
            <div className="layer-floor" />
            <span className="layer-name">{l.name}</span>
            <span className="layer-place">{SCENERY[l.key as TierKey].place}</span>
            {SCENERY[l.key as TierKey].lines.map(line => (
              <code key={line} className="scenery">
                {line}
              </code>
            ))}
          </div>
        ))}
      </div>

      <div className="thread" aria-hidden="true" />
      {landed && depth > 0 && <div className="shockwave" aria-hidden="true" />}

      <div className="payload">
        <Bug />
        <div className="reveal-answer">{result.answer ?? "No answer"}</div>
        <div ref={pointsRef} className="reveal-points" aria-hidden={!landed} />
        {landed && (
          <div className="verdict">
            <TierTag tier={result.tier} big />
            <p>{tier.blurb}</p>
          </div>
        )}
      </div>

      <div className="gauge" aria-hidden="true">
        {LAYERS.map((l, i) => (
          <span key={l.key} className={reached > i ? "gauge-step passed" : "gauge-step"} data-tone={l.key} />
        ))}
        <span ref={markerRef} className="gauge-marker" />
      </div>

      {!landed && (
        <button ref={skipRef} className="btn ghost skip" onKeyDown={ignoreHeldKey}>
          Skip
        </button>
      )}
      <span className="sr-only" role="status">
        {landed ? `${tier.name}, ${result.points} points` : ""}
      </span>
    </div>
  );
}

function Bug() {
  return (
    <svg className="bug" viewBox="0 0 64 64" aria-hidden="true">
      <g className="bug-legs" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20 28 10 23 6 14M19 37H6M21 45l-9 5-3 9" />
        <path d="M44 28l10-5 4-9M45 37h13M43 45l9 5 3 9" />
        <path d="M27 14 22 5M37 14l5-9" />
      </g>
      <path d="M22 22a10 10 0 0 1 20 0z" fill="currentColor" />
      <rect x="18" y="24" width="28" height="34" rx="14" fill="currentColor" />
      <path transform="rotate(180 32 41)" d="m26 35 5 5-5 5M34 46h6" fill="none" stroke="var(--bg)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
