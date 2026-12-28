import type { Picture } from "@shared/bitmap/types";
import { artUrl } from "../art";

/** A finished picture in full colour, as big as what it's in. */
export function Pixels({ picture }: { picture: Picture }) {
  return <img className="pixels" src={artUrl(picture)} alt={picture.title} draggable={false} />;
}
