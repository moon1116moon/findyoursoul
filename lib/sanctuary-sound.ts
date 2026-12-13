let sharedCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!AudioCtx) return null;

  if (!sharedCtx) {
    sharedCtx = new AudioCtx();
  }
  if (sharedCtx.state === "suspended") {
    sharedCtx.resume().catch(() => {});
  }
  return sharedCtx;
}

function playSoftPluck(
  ctx: AudioContext,
  freq: number,
  startOffset: number,
  duration: number,
  peakGain: number
) {
  const now = ctx.currentTime + startOffset;

  const osc = ctx.createOscillator();
  const overtone = ctx.createOscillator();
  const gain = ctx.createGain();
  const overtoneGain = ctx.createGain();

  osc.type = "triangle";
  osc.frequency.setValueAtTime(freq, now);

  overtone.type = "sine";
  overtone.frequency.setValueAtTime(freq * 2, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(peakGain, now + 0.018);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  overtoneGain.gain.setValueAtTime(0.0001, now);
  overtoneGain.gain.exponentialRampToValueAtTime(peakGain * 0.25, now + 0.012);
  overtoneGain.gain.exponentialRampToValueAtTime(0.0001, now + duration * 0.55);

  osc.connect(gain);
  overtone.connect(overtoneGain);
  overtoneGain.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  overtone.start(now);
  osc.stop(now + duration + 0.03);
  overtone.stop(now + duration * 0.6 + 0.03);
}

/** 推開秘境封面頁時的輕柔啟程音 */
export function playStartChime(enabled: boolean) {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  playSoftPluck(ctx, 392.0, 0, 0.75, 0.055);
  playSoftPluck(ctx, 587.33, 0.09, 0.9, 0.045);
}

/** 點選選項時的泛音撥弦（隨題號沿五聲音階微幅升調） */
export function playOptionPluck(enabled: boolean, stepIndex: number) {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const pentatonic = [329.63, 392.0, 440.0, 523.25, 587.33, 659.25, 783.99];
  const freq = pentatonic[Math.min(stepIndex, pentatonic.length - 1)];
  playSoftPluck(ctx, freq, 0, 0.68, 0.06);
}

/** 揭曉命定結果時的溫柔三音和弦 */
export function playRevealChord(enabled: boolean) {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  playSoftPluck(ctx, 392.0, 0, 1.45, 0.05);
  playSoftPluck(ctx, 493.88, 0.11, 1.55, 0.045);
  playSoftPluck(ctx, 587.33, 0.22, 1.75, 0.05);
}
