// Every packet there is, in one picture: a row per colour, a column per shape, and the eight ports in each cell.
import type { MouseEvent } from "react";
import { COLORS, packetId, PACKETS, packetName, PORTS, SHAPES } from "@shared/firewall/packets";
import { Packet } from "./Packet";
import "./evidence.css";

interface Props {
  /** 1 blocked, 0 let through, undefined unknown. */
  verdict: (id: number) => number | undefined;
  /** Packets to put a ring around. */
  marked?: readonly number[];
  selected?: number;
  onPick?: (id: number) => void;
  label: string;
}

export function Evidence({ verdict, marked, selected, onPick, label }: Props) {
  const pick = (e: MouseEvent) => {
    const id = (e.target as HTMLElement).closest<HTMLElement>("[data-id]")?.dataset.id;
    if (id !== undefined) onPick?.(Number(id));
  };
  const known = Array.from({ length: PACKETS }, (_, id) => id).filter(id => verdict(id) !== undefined);
  return (
    <div className={onPick ? "fw-evidence can-pick" : "fw-evidence"} onClick={onPick && pick}>
      <p className="sr-only">
        {label}. {known.length < PACKETS && known.map(id => `${packetName(id)}: ${verdict(id) ? "blocked" : "allowed"}`).join("; ")}
      </p>
      <div className="fw-map" aria-hidden="true">
        {COLORS.map((color, c) =>
          SHAPES.map((shape, s) => (
            <div key={color + shape} className="fw-kind" data-color={color}>
              <Packet id={packetId([c, s, 0])} port={false} />
              {PORTS.map((n, p) => {
                const id = packetId([c, s, p]);
                const v = verdict(id);
                const classes = [v === undefined ? "" : v ? "drop" : "pass", marked?.includes(id) ? "marked" : "", selected === id ? "selected" : ""];
                return (
                  <i key={n} data-id={id} className={classes.filter(Boolean).join(" ") || undefined}>
                    {n}
                  </i>
                );
              })}
            </div>
          ))
        )}
      </div>
      <p className="fw-legend" aria-hidden="true">
        <i className="pass">5</i> allowed <i className="drop">5</i> blocked
      </p>
    </div>
  );
}
