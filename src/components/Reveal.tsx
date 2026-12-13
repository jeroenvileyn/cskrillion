import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { buildIndex } from "../../shared/matcher";
import { tierInfo } from "../../shared/tiers";
import type { Prompt, TierKey } from "../../shared/types";
import { depthOf, durationOf, LAYERS, pointsAt, positionAt, prefersStill } from "../game/descent";
import { createField, type Field } from "../game/particles";
import { shuffle, type RoundResult } from "../game/session";
import { Bug } from "./Bug";
import { LayerArt } from "./LayerArt";
import { TierTag } from "./TierTag";
import "./reveal.css";

interface Props {
  prompt: Prompt;
  result: RoundResult;
  roundNumber: number;
  totalRounds: number;
  score: number;
  isLast: boolean;
  onNext: () => void;
}

const PLACE: Record<TierKey, string> = {
  hello: "stdout",
  copy: "the clipboard",
  junior: "the feature branch",
  senior: "the legacy servers",
  root: "kernel space",
  zero: "unmapped memory"
};

/** How many real answers are on show in each layer. */
const SHOWN: Record<TierKey, number> = { hello: 4, copy: 4, junior: 4, senior: 6, root: 6, zero: 1 };

/** Distance from the top of a layer to the resting bug. */
const ANCHOR_PX = 150;
const BUG_PX = 64;
const CAMERA_STIFFNESS = 8;

/** Holding Enter after submitting must not skip the drop or jump to the next round. */
const ignoreHeldKey = (e: KeyboardEvent) => {
  if (e.repeat) e.preventDefault();
};

const toneColor = (tone: string) => getComputedStyle(document.documentElement).getPropertyValue(`--t-${tone}`).trim();

export function Reveal({ prompt, result, roundNumber, totalRounds, score, isLast, onNext }: Props) {
  const tier = tierInfo(result.tier);
  const depth = depthOf(result.tier);

  const [landed, setLanded] = useState(prefersStill);
  const [reached, setReached] = useState(landed ? depth : 0); // layer the bug is in; 0 = surface
  const [viewing, setViewing] = useState(0); // layer the camera is on
  const scrollRef = useRef<HTMLDivElement>(null);
  const payloadRef = useRef<HTMLDivElement>(null);
  const markerRef = useRef<HTMLSpanElement>(null);
  const pointsRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const skipRef = useRef<HTMLButtonElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const field = useRef<Field | null>(null);
  const lastScroll = useRef(0);

  const layers = useMemo(() => {
    const { answers } = buildIndex(prompt);
    return LAYERS.map(layer => {
      const all = answers.filter(a => a.tier === layer.key);
      const others = all.filter(a => a.display !== result.answer);
      return { ...layer, total: all.length, names: shuffle(others).slice(0, SHOWN[layer.key]).map(a => a.display) };
    });
  }, [prompt, result.answer]);

  const layerHeight = () => scrollRef.current!.querySelector<HTMLElement>(".stratum")!.offsetHeight;

  useEffect(() => {
    if (prefersStill()) return;
    const f = createField(canvasRef.current!);
    field.current = f;
    return () => {
      f.destroy();
      field.current = null;
    };
  }, []);

  useEffect(() => field.current?.setColor(toneColor(LAYERS[viewing - 1]?.key ?? "hello")), [viewing]);

  // The fall. Moves things directly, so React only re-renders when a floor breaks.
  useLayoutEffect(() => {
    const scroller = scrollRef.current!;
    const payload = payloadRef.current!;
    const height = layerHeight();

    const place = (bug: number, speed: number) => {
      payload.style.transform = `translateY(calc(${bug} * var(--layer) + ${ANCHOR_PX}px))`;
      payload.style.setProperty("--speed", String(Math.min(speed / 3, 1)));
      pointsRef.current!.textContent = `+${depth === 0 ? 0 : pointsAt(bug)}`;
    };

    if (landed) {
      place(depth, 0);
      setReached(depth);
      scroller.scrollTop = depth * height;
      nextRef.current?.focus({ preventScroll: true });
      if (depth > 0) {
        field.current?.burst(scroller.clientWidth / 2, ANCHOR_PX + BUG_PX, toneColor(result.tier), depth * 18);
      }
      return;
    }

    place(0, 0);
    scroller.scrollTop = 0;
    skipRef.current?.focus({ preventScroll: true });
    let start: number | null = null;
    let last = 0;
    let bug = 0;
    let camera = 0;
    let shake = 0;
    let floors = 0;
    let frame = requestAnimationFrame(function tick(now) {
      start ??= last = now;
      const dt = Math.max((now - last) / 1000, 0.001);
      last = now;
      const position = positionAt(now - start, depth);
      place(position, Math.abs(position - bug) / dt);
      bug = position;
      // The camera trails behind, so the bug visibly dives ahead and gets caught up with.
      camera += (bug - camera) * (1 - Math.exp(-dt * CAMERA_STIFFNESS));
      shake *= Math.exp(-dt * 8);

      const broken = Math.min(depth, Math.floor(bug + (ANCHOR_PX + BUG_PX) / height));
      if (broken > floors) {
        floors = broken;
        shake = 1;
        setReached(broken);
        field.current?.burst(scroller.clientWidth / 2, (broken - camera) * height, toneColor(LAYERS[broken - 1]!.key), 34);
      }
      scroller.scrollTop = camera * height + Math.sin(now / 16) * shake * 12;

      if (now - start >= durationOf(depth) && Math.abs(bug - camera) < 0.004) setLanded(true);
      else frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [landed, depth, result.tier]);

  const onScroll = () => {
    const { scrollTop } = scrollRef.current!;
    const position = scrollTop / layerHeight();
    field.current?.shift(scrollTop - lastScroll.current);
    lastScroll.current = scrollTop;
    markerRef.current!.style.top = `${Math.min(100, (position / LAYERS.length) * 100)}%`;
    setViewing(Math.min(LAYERS.length, Math.round(position)));
  };

  const goTo = (layer: number) =>
    scrollRef.current!.scrollTo({ top: layer * layerHeight(), behavior: prefersStill() ? "auto" : "smooth" });

  const atBottom = viewing >= LAYERS.length;

  return (
    <div
      className={landed ? "dive landed" : "dive"}
      data-tone={LAYERS[reached - 1]?.key ?? "miss"}
      data-tier={result.tier}
      onClick={() => setLanded(true)}
    >
      <div
        ref={scrollRef}
        className="dive-scroll"
        onScroll={onScroll}
        tabIndex={landed ? 0 : -1}
        role="region"
        aria-label="Answers by rarity"
      >
        <div className="dive-world">
          <section className="stratum surface" data-tone="miss">
            <div className="stratum-head">
              <h2>localhost</h2>
              <p>$ ./drop-bug --answer "{result.answer ?? ""}"</p>
            </div>
          </section>

          {layers.map((layer, i) => {
            const level = i + 1;
            const state = level === depth ? "home" : level < depth ? "passed" : "deeper";
            return (
              <section
                key={layer.key}
                className={`stratum ${state}${reached >= level ? " breached" : ""}${viewing >= level ? " seen" : ""}`}
                data-tone={layer.key}
              >
                <LayerArt tier={layer.key} />
                <div className="stratum-floor" />
                <div className="stratum-head">
                  <h2>{layer.name}</h2>
                  <p>{PLACE[layer.key]}</p>
                  <p>
                    {layer.total} {layer.total === 1 ? "answer" : "answers"} at this depth
                  </p>
                </div>
                {landed && state === "deeper" && <div className="stratum-worth">+{layer.points}</div>}
                <ul className={`finds finds-${layer.key}`}>
                  {layer.names.map((name, n) => (
                    <li key={name} style={{ "--n": n } as CSSProperties}>
                      <span>{name}</span>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
          <div className="bedrock" aria-hidden="true">
            EOF
          </div>

          <div ref={payloadRef} className="payload">
            {landed && depth > 0 && <div className="shockwave" aria-hidden="true" />}
            <div className="swing">
              <div className="thread" />
              <Bug />
            </div>
            <div className="payload-answer">{result.answer ?? "No answer"}</div>
            <div ref={pointsRef} className="payload-points" aria-hidden={!landed} />
            {landed && (
              <div className="verdict">
                <TierTag tier={result.tier} big />
                <p>{tier.blurb}</p>
              </div>
            )}
          </div>
        </div>
      </div>

      <canvas ref={canvasRef} className="dive-field" aria-hidden="true" />
      {landed && result.tier === "zero" && <div className="alarm" aria-hidden="true" />}

      <div className="dive-hud">
        <span className="dive-round">
          {roundNumber}/{totalRounds}
        </span>
        <span>{prompt.prompt}</span>
      </div>

      <nav className="gauge" aria-label="Jump to a tier">
        <span ref={markerRef} className="gauge-marker" aria-hidden="true" />
        {LAYERS.map((layer, i) => (
          <button
            key={layer.key}
            className={reached > i ? "gauge-step passed" : "gauge-step"}
            data-tone={layer.key}
            disabled={!landed}
            aria-label={`Go to ${layer.name}`}
            onClick={() => goTo(i + 1)}
          >
            <span>{layer.name}</span>
          </button>
        ))}
      </nav>

      <div className="dock">
        {landed ? (
          <>
            <span className="dock-score">
              <b>{score}</b> pts so far
            </span>
            {depth < LAYERS.length && (
              <button className="btn ghost" onClick={() => goTo(atBottom ? depth : viewing + 1)}>
                {atBottom ? "Back to my bug ↑" : "Dig deeper ↓"}
              </button>
            )}
            <button ref={nextRef} className="btn primary" onClick={onNext} onKeyDown={ignoreHeldKey}>
              {isLast ? "See results" : "Next round"}
            </button>
          </>
        ) : (
          <button ref={skipRef} className="btn ghost" onKeyDown={ignoreHeldKey}>
            Skip
          </button>
        )}
      </div>

      <span className="sr-only" role="status">
        {landed ? `${tier.name}, ${result.points} points` : ""}
      </span>
    </div>
  );
}
