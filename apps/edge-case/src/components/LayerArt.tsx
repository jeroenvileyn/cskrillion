import type { CSSProperties, ReactNode } from "react";
import type { TierKey } from "@shared/edge-case/types";

/** Moving backdrop for each layer of the stack. Purely decorative. */
export function LayerArt({ tier }: { tier: TierKey }) {
  return (
    <div className={`art art-${tier}`} aria-hidden="true">
      {ART[tier]}
    </div>
  );
}

const delay = (seconds: number) => ({ animationDelay: `${seconds}s` });

const HELLOS = ['print("Hello, World!")', 'console.log("Hello, World!")', 'fmt.Println("Hello, World!")', 'puts "Hello, World!"', "echo Hello, World!"];

const COMMITS: [x: number, y: number, message: string][] = [
  [180, 90, "initial commit"],
  [180, 230, "fix"],
  [360, 330, "fix fix"],
  [360, 450, "pls work"],
  [180, 560, 'revert "pls work"'],
  [840, 160, "add feature"],
  [1020, 270, "remove feature"],
  [1020, 420, "wip"],
  [840, 540, "merge conflict"]
];

const HEX = Array.from({ length: 22 }, (_, row) => {
  const bytes = Array.from({ length: 28 }, (_, i) => ((row * 73 + i * i * 31 + 65) % 256).toString(16).padStart(2, "0"));
  return `0x${(0xdead0000 + row * 28).toString(16)}  ${bytes.join(" ")}`;
});

const ART: Record<TierKey, ReactNode> = {
  // Every language's first program, scrolling past forever.
  hello: HELLOS.map((line, i) => (
    <div key={line} className="ticker" style={{ animationDuration: `${50 + i * 12}s`, animationDirection: i % 2 ? "reverse" : "normal" }}>
      {`${line}   `.repeat(12)}
    </div>
  )),
  // The same window, pasted over and over.
  copy: Array.from({ length: 9 }, (_, i) => (
    <div key={i} className="paste" style={{ "--i": i, ...delay(i * 0.22) } as CSSProperties}>
      <i />
      <i />
      <i />
    </div>
  )),
  // A branch history that has seen better days.
  junior: (
    <svg viewBox="0 0 1200 640" preserveAspectRatio="xMidYMid slice">
      <path className="branch" d="M180 0V640M180 230C180 290 360 270 360 330V450C360 510 180 500 180 560" />
      <path className="branch" d="M840 0V640M840 160C840 220 1020 210 1020 270V420C1020 480 840 480 840 540" />
      {COMMITS.map(([x, y, message], i) => (
        <g key={message} className="commit" style={delay(i * 0.35)}>
          <circle cx={x} cy={y} r="9" />
          <text x={x + 20} y={y + 5}>
            {message}
          </text>
        </g>
      ))}
    </svg>
  ),
  // Racks nobody dares to reboot.
  senior: Array.from({ length: 48 }, (_, i) => (
    <div key={i} className="unit">
      <b style={delay(((i * 7) % 5) / 2)} />
      <b style={delay(((i * 3) % 7) / 3)} />
    </div>
  )),
  // CPU protection rings, centred on ring 0.
  root: [3, 2, 1, 0].map(ring => (
    <div key={ring} className="ring" style={{ "--ring": ring } as CSSProperties}>
      <span>ring {ring}</span>
    </div>
  )),
  zero: HEX.map((line, i) => (
    <div key={i} className="hex" style={delay(((i * 5) % 11) / 3)}>
      {line}
    </div>
  ))
};
