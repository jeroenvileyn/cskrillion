import "./bug.css";

/** The game's mascot, hanging head down. Takes its colour from the current text colour. */
export function Bug() {
  return (
    <svg className="bug" viewBox="0 0 64 64" aria-hidden="true">
      <g className="bug-legs" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20 28 10 23 6 14M19 37H6M21 45l-9 5-3 9" />
        <path d="M44 28l10-5 4-9M45 37h13M43 45l9 5 3 9" />
        <path d="M27 14 22 5M37 14l5-9" />
      </g>
      <path d="M22 22a10 10 0 0 1 20 0z" fill="currentColor" />
      <rect x="18" y="24" width="28" height="34" rx="14" fill="currentColor" />
      <path
        transform="rotate(180 32 41)"
        d="m26 35 5 5-5 5M34 46h6"
        fill="none"
        stroke="var(--bg)"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
