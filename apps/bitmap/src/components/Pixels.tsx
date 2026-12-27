import type { CSSProperties } from "react";
import { PALETTE, type Picture } from "@shared/bitmap/types";

/** A finished picture in full colour. Size it with --px, the size of one pixel. */
export function Pixels({ picture }: { picture: Picture }) {
  const size = picture.rows.length;
  // Drawn as one background per pixel row: a gallery of these stays light.
  return (
    <span className="pixels" role="img" aria-label={picture.title} style={{ "--n": size } as CSSProperties}>
      {picture.rows.map((row, y) => (
        <i
          key={y}
          style={{
            background: `linear-gradient(90deg, ${[...row]
              .map((c, x) => `${PALETTE[c] ?? "transparent"} ${(x / size) * 100}% ${((x + 1) / size) * 100}%`)
              .join(", ")})`
          }}
        />
      ))}
    </span>
  );
}
