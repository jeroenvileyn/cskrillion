// The game in progress. The quizmaster's page owns it; the screen, a second window of the same browser, follows along.
import { useCallback, useEffect, useRef, useState } from "react";
import { tick } from "@shared/kopstuk/engine";
import type { GameState } from "@shared/kopstuk/types";
import { readStored, writeStored } from "./browserStorage";

const KEY = "kopstuk:game";
const TICK_MS = 100;

type Message = { type: "state"; state: GameState } | { type: "hello" };

const channel = new BroadcastChannel("kopstuk");
const send = (message: Message) => channel.postMessage(message);

function onMessage(handle: (message: Message) => void): () => void {
  const listener = (e: MessageEvent<Message>) => handle(e.data);
  channel.addEventListener("message", listener);
  return () => channel.removeEventListener("message", listener);
}

export const loadGame = () => readStored<GameState | null>(KEY, null);

/** Saves the game and sends it to any open screen. */
export function publishGame(state: GameState): void {
  writeStored(KEY, state);
  send({ type: "state", state });
}

export type Act = (move: (state: GameState) => GameState) => void;

/** On the quizmaster's page: the game, and the one way to change it. */
export function useGame(): [GameState | null, Act] {
  const [state, setState] = useState(loadGame);
  const latest = useRef(state);

  const act = useCallback<Act>(move => {
    const before = latest.current;
    if (!before) return;
    const after = move(before);
    if (after === before) return;
    latest.current = after;
    setState(after);
    publishGame(after);
  }, []);

  // A screen that just opened asks for the state.
  useEffect(() => onMessage(m => m.type === "hello" && latest.current && send({ type: "state", state: latest.current })), []);

  const running = state !== null && state.clockSince !== null;
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => act(s => tick(s)), TICK_MS);
    return () => clearInterval(id);
  }, [running, act]);

  return [state, act];
}

/** On the screen: the latest state, read-only. */
export function useLiveGame(): GameState | null {
  const [state, setState] = useState(loadGame);
  useEffect(() => {
    const stop = onMessage(m => m.type === "state" && setState(m.state));
    send({ type: "hello" });
    return stop;
  }, []);
  return state;
}
