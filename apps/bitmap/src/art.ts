// Finished pictures as tiny canvases and images, made once each. CSS scales them up without blurring.
import { artSize, renderArt } from "@shared/bitmap/render";
import type { Picture } from "@shared/bitmap/types";

const canvases = new Map<Picture, HTMLCanvasElement>();
const urls = new Map<Picture, string>();

export function artCanvas(picture: Picture): HTMLCanvasElement {
  let canvas = canvases.get(picture);
  if (!canvas) {
    canvas = document.createElement("canvas");
    canvas.width = canvas.height = artSize(picture);
    const ctx = canvas.getContext("2d")!;
    const image = ctx.createImageData(canvas.width, canvas.height);
    image.data.set(renderArt(picture));
    ctx.putImageData(image, 0, 0);
    canvases.set(picture, canvas);
  }
  return canvas;
}

export function artUrl(picture: Picture): string {
  let url = urls.get(picture);
  if (!url) urls.set(picture, (url = artCanvas(picture).toDataURL()));
  return url;
}
