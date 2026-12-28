// Draws the board on one canvas: the squares while playing, then the colours sweeping in. It only draws when
// something changed or is moving, so a board you're thinking about costs nothing.
import { prefersStill } from "@core/session";
import { CROSSED, FILLED, type Cell } from "@shared/bitmap/logic";
import type { Picture } from "@shared/bitmap/types";
import { artCanvas } from "./art";

export interface BoardView {
  size: number;
  cells: readonly Cell[];
  /** Squares a hint just touched. */
  marked: readonly number[];
  /** The row and column to light up, -1 for none. */
  row: number;
  col: number;
  /** Outline the square where they cross. */
  cursor: boolean;
  /** Finished lines, rows first and then columns. A line that becomes finished gets a glint. */
  done: readonly boolean[];
  /** Once it's solved. */
  picture: Picture | undefined;
  /** Let the colours sweep in instead of being there at once. */
  sweep: boolean;
}

const INK_MS = 170;
const GLINT_MS = 520;
/** The sweep: when the last square starts turning, how long a square takes, and the shine that follows. */
const WAVE_MS = 850;
const TURN_MS = 420;
const SHINE_MS = 650;

/** 0 before it starts, 1 when it's over. */
const progress = (now: number, start: number, length: number) => Math.min(1, Math.max(0, (now - start) / length));
const easeOut = (t: number) => 1 - (1 - t) ** 3;

export function createPainter(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d")!;
  let view: BoardView | null = null;
  let frame = 0;
  let inkedAt = new Map<number, number>();
  let glints: { line: number; start: number }[] = [];
  let solvedAt = -Infinity;
  /** Read from the page on every update, not on every frame. */
  let colours = { tone: "", text: "", muted: "", line: "", panel: "" };
  let tile: { key: string; image: HTMLCanvasElement } | null = null;

  /** Edge of a row or column in canvas pixels. The canvas has a margin of one square all around. */
  const edge = (i: number) => Math.round(((i + 1) * canvas.width) / (view!.size + 2));

  /** A filled square, drawn once per size and colour and then copied. */
  function tileImage(side: number, tone: string): HTMLCanvasElement {
    const key = `${side} ${tone}`;
    if (tile?.key === key) return tile.image;
    const image = document.createElement("canvas");
    image.width = image.height = side;
    const c = image.getContext("2d")!;
    const gap = Math.max(1, side * 0.05);
    const inner = side - gap * 2;
    c.beginPath();
    c.roundRect(gap, gap, inner, inner, side * 0.14);
    c.clip();
    c.fillStyle = tone;
    c.fillRect(0, 0, side, side);
    const light = c.createLinearGradient(0, 0, side, side);
    light.addColorStop(0, "#ffffff59");
    light.addColorStop(0.5, "#ffffff00");
    light.addColorStop(1, "#00000038");
    c.fillStyle = light;
    c.fillRect(0, 0, side, side);
    c.fillStyle = "#ffffff66";
    c.fillRect(gap, gap, inner, Math.max(1, side * 0.06));
    c.fillStyle = "#00000040";
    c.fillRect(gap, side - gap - side * 0.09, inner, side * 0.09);
    tile = { key, image };
    return image;
  }

  function drawBoard(v: BoardView, now: number): boolean {
    const { tone, text, muted, line, panel } = colours;
    const [from, to] = [edge(0), edge(v.size)];
    const side = edge(1) - from;
    let moving = false;

    ctx.fillStyle = panel;
    ctx.beginPath();
    ctx.roundRect(from, from, to - from, to - from, side * 0.14);
    ctx.fill();
    // Blocks of five, like a chessboard: easier to count than lines alone.
    ctx.fillStyle = "#ffffff07";
    for (let y = 0; y < v.size; y += 5) {
      for (let x = 0; x < v.size; x += 5) {
        if ((x + y) % 2 === 0) ctx.fillRect(edge(x), edge(y), edge(Math.min(v.size, x + 5)) - edge(x), edge(Math.min(v.size, y + 5)) - edge(y));
      }
    }
    ctx.fillStyle = tone;
    ctx.globalAlpha = 0.11;
    if (v.row >= 0) ctx.fillRect(from, edge(v.row), to - from, edge(v.row + 1) - edge(v.row));
    if (v.col >= 0) ctx.fillRect(edge(v.col), from, edge(v.col + 1) - edge(v.col), to - from);

    for (let i = 0; i <= v.size; i++) {
      const five = i % 5 === 0 || i === v.size;
      const width = five ? Math.max(2, side * 0.05) : 1;
      ctx.fillStyle = five ? tone : line;
      ctx.globalAlpha = five ? 0.42 : 1;
      ctx.fillRect(edge(i) - width / 2, from, width, to - from);
      ctx.fillRect(from, edge(i) - width / 2, to - from, width);
    }
    ctx.globalAlpha = 1;

    const image = tileImage(side, tone);
    v.cells.forEach((cell, i) => {
      if (!cell) return;
      const [x, y] = [edge(i % v.size), edge(Math.floor(i / v.size))];
      const t = progress(now, inkedAt.get(i) ?? -Infinity, INK_MS);
      if (t < 1) moving = true;
      if (cell === FILLED) {
        const s = side * (0.45 + 0.55 * easeOut(t) + 0.12 * Math.sin(Math.PI * t));
        ctx.drawImage(image, x + (side - s) / 2, y + (side - s) / 2, s, s);
      } else if (cell === CROSSED) {
        const r = side * 0.17 * easeOut(t);
        const [cx, cy] = [x + side / 2, y + side / 2];
        ctx.strokeStyle = muted;
        ctx.globalAlpha = 0.75;
        ctx.lineWidth = Math.max(1.5, side * 0.06);
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(cx - r, cy - r);
        ctx.lineTo(cx + r, cy + r);
        ctx.moveTo(cx + r, cy - r);
        ctx.lineTo(cx - r, cy + r);
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
    });

    // A glint runs along every line that was just finished.
    glints = glints.filter(g => now - g.start < GLINT_MS);
    ctx.fillStyle = "#fff";
    for (const g of glints) {
      moving = true;
      const head = progress(now, g.start, GLINT_MS) * (v.size + 4) - 2;
      for (let k = 0; k < v.size; k++) {
        const near = 1 - Math.abs(head - k) / 2;
        if (near <= 0) continue;
        const [x, y] = g.line < v.size ? [k, g.line] : [g.line - v.size, k];
        ctx.globalAlpha = near * 0.6;
        ctx.fillRect(edge(x), edge(y), edge(x + 1) - edge(x), edge(y + 1) - edge(y));
      }
    }
    ctx.globalAlpha = 1;

    ctx.strokeStyle = text;
    const outline = (i: number, width: number) => {
      ctx.lineWidth = width;
      ctx.strokeRect(edge(i % v.size) + width / 2, edge(Math.floor(i / v.size)) + width / 2, side - width, side - width);
    };
    for (const i of v.marked) outline(i, Math.max(2, side * 0.06));
    if (v.cursor && v.row >= 0) outline(v.row * v.size + v.col, Math.max(3, side * 0.1));
    return moving;
  }

  /** The finished picture; while it sweeps in, squares turn over one diagonal after another. */
  function drawPicture(v: BoardView, picture: Picture, now: number): boolean {
    const art = artCanvas(picture);
    const n = v.size + 2;
    ctx.imageSmoothingEnabled = false;
    const age = now - solvedAt;
    if (age >= WAVE_MS + TURN_MS) {
      ctx.drawImage(art, 0, 0, canvas.width, canvas.height);
      const shine = progress(age, WAVE_MS + TURN_MS, SHINE_MS);
      if (shine >= 1) return false;
      const at = shine * 2.6 - 0.4;
      const light = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
      for (const [offset, alpha] of [[-0.12, 0], [0, 0.5], [0.12, 0]] as const) {
        light.addColorStop(Math.min(1, Math.max(0, at / 2 + offset)), `rgb(255 255 255 / ${at / 2 + offset > 0 && at / 2 + offset < 1 ? alpha : 0})`);
      }
      ctx.fillStyle = light;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      return true;
    }

    drawBoard({ ...v, marked: [], row: -1, col: -1, cells: v.cells.map(c => (c === FILLED ? c : 0)) }, now);
    const turn = (i: number) => progress(age, (((i % n) + Math.floor(i / n)) / (2 * n - 2)) * WAVE_MS, TURN_MS);
    const isFilled = (i: number) => {
      const [x, y] = [(i % n) - 1, Math.floor(i / n) - 1];
      return x >= 0 && y >= 0 && x < v.size && y < v.size && v.cells[y * v.size + x] === FILLED;
    };
    // Scenery first, so the squares that pop up are drawn over it.
    for (const pass of [false, true]) {
      for (let i = 0; i < n * n; i++) {
        const t = turn(i);
        if (!t || isFilled(i) !== pass) continue;
        const [sx, sy] = [i % n, Math.floor(i / n)];
        const [x, y] = [edge(sx - 1), edge(sy - 1)];
        const [w, h] = [edge(sx) - x, edge(sy) - y];
        const grow = pass ? 0.4 * Math.sin(Math.PI * t) * w : 0;
        ctx.globalAlpha = pass ? 1 : t;
        ctx.drawImage(art, sx, sy, 1, 1, x - grow / 2, y - grow / 2, w + grow, h + grow);
        if (pass && t < 1) {
          ctx.fillStyle = "#fff";
          ctx.globalAlpha = (1 - t) * 0.9;
          ctx.fillRect(x - grow / 2, y - grow / 2, w + grow, h + grow);
        }
      }
    }
    ctx.globalAlpha = 1;
    return true;
  }

  function draw() {
    frame = 0;
    if (!view || !canvas.width) return;
    const now = performance.now();
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const moving = view.picture ? drawPicture(view, view.picture, now) : drawBoard(view, now);
    if (moving) schedule();
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(draw);
  }

  const resize = () => {
    const side = Math.round(canvas.clientWidth * Math.min(window.devicePixelRatio, 2));
    if (side === canvas.width) return;
    canvas.width = canvas.height = side;
    // Setting the size clears the canvas: draw now rather than show a gap.
    draw();
  };
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);

  return {
    update(next: BoardView) {
      const now = performance.now();
      const still = prefersStill();
      if (view && !still && !next.picture) {
        const before = view;
        next.cells.forEach((c, i) => {
          if (c !== before.cells[i]) inkedAt.set(i, now);
        });
        next.done.forEach((d, i) => {
          if (d && !before.done[i]) glints.push({ line: i, start: now });
        });
      }
      if (next.picture && !view?.picture) {
        solvedAt = next.sweep && !still ? now : -Infinity;
        inkedAt = new Map();
        glints = [];
      }
      view = next;
      const css = getComputedStyle(canvas);
      const colour = (name: string) => css.getPropertyValue(name).trim();
      colours = { tone: colour("--tone"), text: colour("--text"), muted: colour("--muted"), line: colour("--line"), panel: colour("--panel") };
      schedule();
    },
    destroy() {
      cancelAnimationFrame(frame);
      observer.disconnect();
    }
  };
}
