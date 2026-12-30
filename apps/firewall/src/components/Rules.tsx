// How to play, on the home page and in the dialog during a game.
import { FREE_PROBES, HELP_COST, PROBE_COST } from "@shared/firewall/play";
import { packetId } from "@shared/firewall/packets";
import { MODE_KEYS, type Mode } from "@shared/firewall/rules";
import { modeLabel } from "@shared/games";
import { Packet } from "./Packet";
import "./rules.css";

type Sample = [id: number, verdict: "✓" | "✗" | "?"];
const p = (color: number, shape: number, port: number) => packetId([color, shape, port - 1]);

const STEPS: { title: string; text: string; samples: Sample[] }[] = [
  {
    title: "Send packets",
    text: "Pick a colour, a shape and a port. The firewall lets the packet through or blocks it, always by the same secret rule. You get two examples to start.",
    samples: [[p(1, 0, 3), "✓"], [p(0, 2, 6), "✗"]]
  },
  {
    title: "Change one thing at a time",
    text: "Blocked? Send nearly the same packet again. If only the port changed and now it gets through, the port matters.",
    samples: [[p(0, 2, 6), "✗"], [p(0, 2, 5), "✓"]]
  },
  {
    title: "Watch the counter",
    text: "It shows how many possible rules still fit what you've seen. A good packet rules out about half of them. At one, you have all the proof you need.",
    samples: [[p(2, 1, 6), "✗"], [p(3, 3, 6), "✗"]]
  },
  {
    title: "Predict five packets",
    text: "Think you've got it? Say what happens to five new packets. All five right pays everything, four pays 60% and three pays 30%.",
    samples: [[p(3, 0, 8), "?"], [p(1, 1, 1), "?"]]
  }
];

export const RULE_KINDS: Record<Mode, { kind: string; example: string }> = {
  home: { kind: "One condition, about the colour, the shape or the port.", example: "Blocks a packet if it's red or blue." },
  office: { kind: "Two conditions about different things, joined by “and” or “or”.", example: "Blocks a packet if it's yellow, or if it's on an even port." },
  bank: { kind: "One condition, except for one colour or one shape that gets a condition of its own.", example: "Blocks circles. But if it's red, it blocks even ports instead." }
};

export function Rules({ mode }: { mode?: Mode }) {
  return (
    <div className="fw-rules">
      <ol>
        {STEPS.map(s => (
          <li key={s.title}>
            <div className="fw-samples" aria-hidden="true">
              {s.samples.map(([id, v]) => (
                <span key={id}>
                  <Packet id={id} />
                  <b className="fw-verdict" data-blocked={v === "?" ? undefined : v === "✗"}>
                    {v}
                  </b>
                </span>
              ))}
            </div>
            <div>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </div>
          </li>
        ))}
      </ol>
      <div className="fw-kinds">
        <h3>What a rule can look like</h3>
        <dl>
          {MODE_KEYS.filter(m => !mode || m === mode).map(m => (
            <div key={m}>
              <dt>{modeLabel("firewall", m)}</dt>
              <dd>
                {RULE_KINDS[m].kind} <i>{RULE_KINDS[m].example}</i> <span>{FREE_PROBES[m]} free packets.</span>
              </dd>
            </div>
          ))}
        </dl>
        <p>
          A condition about ports is even, odd, or a run like “above 5”. After the free packets, each one costs {PROBE_COST} points. <b>Stuck?</b> A hint tells you
          something true about the rule for {HELP_COST} points. The order you send packets in never matters.
        </p>
      </div>
    </div>
  );
}
