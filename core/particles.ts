// Canvas effects shared by the games: code glyphs that drift (and streak when the camera moves fast), and bursts of debris.
const GLYPHS = [..."01{}<>;/#$*&=!"];
const GLYPH_COUNT = 64;
/** The glyphs drift so slowly that this looks the same as full speed, at a fraction of the work. */
const DRIFT_MS = 50;

interface Glyph { x: number; y: number; z: number; char: string }
interface Shard { x: number; y: number; vx: number; vy: number; size: number; life: number; color: string }

export interface Field {
  /** The camera moved down by this many pixels. */
  shift(dy: number): void;
  burst(x: number, y: number, color: string, count: number): void;
  setColor(color: string): void;
  destroy(): void;
}

/** The current value of a tier colour, for drawing on the canvas. */
export const toneColor = (tone: string) => getComputedStyle(document.documentElement).getPropertyValue(`--t-${tone}`).trim();

/** Pass 0 glyphs for bursts only, where drifting digits would get in the way. */
export function createField(canvas: HTMLCanvasElement, glyphCount = GLYPH_COUNT): Field {
  const ctx = canvas.getContext("2d")!;
  let width = 0, height = 0, color = "#7d8da1", moved = 0, speed = 0, last = performance.now(), frame = 0, timer = 0;
  let shards: Shard[] = [];

  const resize = () => {
    const ratio = Math.min(window.devicePixelRatio, 1.25);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  };
  resize();
  const onResize = () => {
    resize();
    wake();
  };
  window.addEventListener("resize", onResize);

  const glyphs: Glyph[] = Array.from({ length: glyphCount }, (_, i) => ({
    x: Math.random(),
    y: Math.random() * height,
    z: 0.3 + Math.random() * 0.9,
    char: GLYPHS[i % GLYPHS.length]!
  }));

  /** Draws the next frame as soon as possible, for when something fast is going on. */
  function wake() {
    clearTimeout(timer);
    timer = 0;
    if (!frame) frame = requestAnimationFrame(tick);
  }

  function tick(now: number) {
    frame = 0;
    const dt = Math.min(Math.max(now - last, 0) / 1000, 0.1);
    last = now;
    speed += (moved - speed) * 0.3;
    ctx.clearRect(0, 0, width, height);

    ctx.fillStyle = ctx.strokeStyle = color;
    for (const g of glyphs) {
      const span = height + 80;
      g.y -= moved * g.z + 14 * g.z * dt;
      g.y = ((((g.y + 40) % span) + span) % span) - 40;
      const x = g.x * width;
      const streak = speed * g.z * 2.5;
      ctx.globalAlpha = 0.28 * Math.min(g.z, 1);
      if (Math.abs(streak) > 10) {
        ctx.lineWidth = g.z * 2;
        ctx.beginPath();
        ctx.moveTo(x, g.y);
        ctx.lineTo(x, g.y + streak);
        ctx.stroke();
      } else {
        ctx.font = `${Math.round(9 + g.z * 8)}px monospace`;
        ctx.fillText(g.char, x, g.y);
      }
    }

    shards = shards.filter(s => (s.life -= dt) > 0);
    for (const s of shards) {
      s.vy += 900 * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt - moved;
      ctx.globalAlpha = Math.min(1, s.life * 2);
      ctx.fillStyle = s.color;
      ctx.fillRect(s.x, s.y, s.size, s.size);
    }
    ctx.globalAlpha = 1;
    moved = 0;
    // Full speed only while something moves fast; otherwise drift lazily, or stop when there's nothing to draw.
    if (shards.length || Math.abs(speed) > 0.5) wake();
    else if (glyphCount) timer = window.setTimeout(wake, DRIFT_MS);
  }
  wake();

  return {
    shift(dy) {
      moved += dy;
      wake();
    },
    setColor: c => { color = c; },
    burst(x, y, c, count) {
      if (!shards.length) last = performance.now();
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const force = 80 + Math.random() * 420;
        shards.push({
          x: x + (Math.random() - 0.5) * 90, y,
          vx: Math.cos(angle) * force, vy: Math.sin(angle) * force - 140,
          size: 2 + Math.random() * 6, life: 0.5 + Math.random() * 0.7, color: c
        });
      }
      wake();
    },
    destroy() {
      cancelAnimationFrame(frame);
      clearTimeout(timer);
      window.removeEventListener("resize", onResize);
    }
  };
}
