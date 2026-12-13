import { useEffect, useRef, useState, type FormEvent } from "react";
import { checkNickname, NICK_MAX } from "../../shared/nickname";
import { ApiFailure, changeNickname, scoreboardEnabled } from "../game/api";
import { clientId, getNickname, setNickname } from "../game/profile";

interface Props {
  /** Why we're asking: shown as the heading. */
  reason: "first" | "change" | "join";
  onDone: (nickname: string | null) => void;
}

const TITLES = {
  first: "Pick a hacker handle",
  change: "Change your nickname",
  join: "Join the scoreboard"
} as const;

export function Nickname({ reason, onDone }: Props) {
  const current = getNickname();
  const [text, setText] = useState(current ?? "");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => inputRef.current?.focus(), []);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const check = checkNickname(text);
    if (!check.ok) return setError(check.reason);
    if (check.nickname === current) return onDone(current);
    setBusy(true);
    setError(null);
    try {
      const nickname = scoreboardEnabled ? (await changeNickname(clientId(), check.nickname)).nickname : check.nickname;
      setNickname(nickname);
      onDone(nickname);
    } catch (err) {
      setError(err instanceof ApiFailure ? err.message : "Something went wrong. Try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="screen narrow">
      <h1>{TITLES[reason]}</h1>
      <p className="lead">
        {scoreboardEnabled
          ? "Your nickname shows on the daily scoreboard next to your score. It's tied to this browser, so use the same browser to keep your streak."
          : "Your nickname appears on your shared results."}
      </p>
      <form className="answer-form" onSubmit={submit} autoComplete="off">
        <span className="caret">@</span>
        <input
          ref={inputRef}
          className="answer-input"
          value={text}
          maxLength={NICK_MAX}
          placeholder="e.g. zero_cool"
          aria-label="Nickname"
          spellCheck={false}
          onChange={e => {
            setText(e.target.value);
            setError(null);
          }}
        />
        <button className="btn primary" type="submit" disabled={busy}>
          {busy ? "Saving…" : "Save"}
        </button>
      </form>
      <p className="feedback bad" role="status">
        {error}
      </p>
      <p className="muted small">2–16 characters: letters, digits, spaces, _ - and . Be nice: offensive names get removed.</p>
      <button className="btn ghost small-btn" onClick={() => onDone(current)}>
        {reason === "change" ? "Cancel" : "Skip, play without the scoreboard"}
      </button>
    </section>
  );
}
