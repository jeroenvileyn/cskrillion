/** Link back to the games hub, which sits one folder up from every game. */
export function ArcadeLink() {
  return (
    <a className="arcade-link" href="../" title="All games" aria-label="All games">
      ←<span className="hide-narrow"> Games</span>
    </a>
  );
}
