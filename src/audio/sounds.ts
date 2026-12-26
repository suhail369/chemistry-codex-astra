let context: AudioContext | undefined;
let activated = false;
export function unlock() {
  activated = true;
  if (localStorage.muted === "true" || !window.AudioContext) return;
  try {
    context ??= new AudioContext();
    if (context.state === "suspended") void context.resume().catch(() => {});
  } catch {
    /* Feedback remains visual on devices without Web Audio. */
  }
}
if (typeof window !== "undefined") {
  for (const event of ["pointerdown", "keydown", "click"])
    window.addEventListener(event, unlock, { capture: true });
}
const tones = {
  right: [440],
  "not-yet": [195],
  "light-up": [659, 988, 1318, 1976],
  passed: [523, 659, 880],
};
export function play(s: keyof typeof tones) {
  if (!activated || !context || localStorage.muted === "true") return;
  const ctx = context;
  tones[s].forEach((hz, i) => {
    const start = ctx.currentTime + i * (s === "passed" ? 0.165 : 0.075);
    const end = start + (s === "not-yet" ? 0.14 : s === "right" ? 0.21 : 0.39);
    const osc = ctx.createOscillator(),
      gain = ctx.createGain();
    osc.frequency.setValueAtTime(hz, start);
    osc.frequency.exponentialRampToValueAtTime(
      hz * (s === "right" ? 1.65 : s === "not-yet" ? 0.65 : 1),
      end,
    );
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(
      s === "light-up" ? 0.075 : 0.17,
      start + 0.012,
    );
    gain.gain.exponentialRampToValueAtTime(0.0001, end);
    osc.connect(gain).connect(ctx.destination);
    osc.start(start);
    osc.stop(end);
  });
}
