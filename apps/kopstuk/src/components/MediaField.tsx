// Adds a photo or clip to a question: upload a file or paste a link (web address or YouTube).
import { useState, type ChangeEvent } from "react";
import { mediaFromUrl } from "@shared/kopstuk/media";
import type { Media } from "@shared/kopstuk/types";
import { storeUpload } from "../files";
import { MediaView } from "./MediaView";

interface Props {
  media: Media | undefined;
  onChange: (media: Media | undefined) => void;
  onError: (message: string) => void;
}

export function MediaField({ media, onChange, onError }: Props) {
  const [link, setLink] = useState("");

  const upload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      onChange(await storeUpload(file));
      onError("");
    } catch (error) {
      onError(`Uploaden mislukt: ${error instanceof Error ? error.message : String(error)}`);
    }
  };

  const useLink = () => {
    const found = mediaFromUrl(link);
    if (!found) return onError("Dat is geen geldige link. Plak een volledig adres dat begint met https://");
    onChange(found);
    onError("");
    setLink("");
  };

  if (media) {
    return (
      <div className="ks-media-field">
        <MediaView media={media} />
        <button className="btn ghost" onClick={() => onChange(undefined)}>
          Verwijder media
        </button>
      </div>
    );
  }

  return (
    <div className="ks-media-field">
      <label className="btn ghost ks-file">
        Upload foto of video
        <input type="file" accept="image/*,video/*" onChange={upload} />
      </label>
      <input type="url" value={link} placeholder="of plak een link (ook YouTube)" aria-label="Link naar foto of video" onChange={e => setLink(e.target.value)} />
      <button className="btn ghost" disabled={!link.trim()} onClick={useLink}>
        Gebruik link
      </button>
    </div>
  );
}
