// Short synthesized sounds, so the game needs no audio files.
let ctx: AudioContext | null = null;

/** Call from a click: browsers only allow sound after the page was touched. */
export function unlockSound(): void {
  ctx ??= new AudioContext();
  void ctx.resume();
}

function tone(freq: number, start: number, length: number, type: OscillatorType = "sine", gain = 0.2) {
  if (!ctx) return;
  const t = ctx.currentTime + start;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(gain, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + length);
  osc.connect(g).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + length + 0.05);
}

export function playCue(kind: "correct" | "wrong" | "timeout" | "win"): void {
  switch (kind) {
    case "correct":
      tone(880, 0, 0.18);
      tone(1320, 0.09, 0.3);
      break;
    case "wrong":
      tone(220, 0, 0.25, "square", 0.08);
      break;
    case "timeout":
      tone(180, 0, 0.7, "sawtooth", 0.12);
      break;
    case "win":
      [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.14, 0.4, "triangle", 0.18));
      break;
  }
}

/** A soft tick for the last seconds of a clock. */
export function playTick(): void {
  tone(1500, 0, 0.04, "square", 0.03);
}
