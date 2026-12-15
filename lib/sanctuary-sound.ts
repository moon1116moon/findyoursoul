// lib/sanctuary-sound.ts

let sharedCtx: AudioContext | null = null;

/**
 * 取得全站共用的 AudioContext（並自動在互動時喚醒）
 */
export function getSharedAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;

  if (!sharedCtx) {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return null;
    sharedCtx = new AudioCtx();
  }

  if (sharedCtx.state === "suspended") {
    sharedCtx.resume().catch(() => {});
  }

  return sharedCtx;
}

/**
 * 內部共用：彈奏單一溫潤泛音（帶低通濾波，避免刺耳高頻）
 */
function triggerTone(
  ctx: AudioContext,
  freq: number,
  startTime: number,
  duration: number,
  peakGain: number,
  type: OscillatorType = "sine"
) {
  const osc = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, startTime);

  filter.type = "lowpass";
  filter.frequency.setValueAtTime(1600, startTime);

  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.018);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

  osc.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);

  osc.start(startTime);
  osc.stop(startTime + duration + 0.02);
}

/**
 * 1. 封面點擊「推開秘境，開始占卜」時的推門風鈴音
 */
export function playStartChime(enabled: boolean) {
  if (!enabled) return;
  const ctx = getSharedAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  // D 小調五聲音階上行琶音 (D4 - F4 - A4 - D5)
  const notes = [293.66, 349.23, 440.0, 587.33];
  notes.forEach((freq, idx) => {
    triggerTone(ctx, freq, now + idx * 0.075, 0.95, 0.08, "sine");
  });
}

/**
 * 2. 答題選擇選項時的羊皮紙翻頁／豎琴輕撥聲
 * 依題號 (stepIndex) 微微上揚音高，營造越接近真相的儀式感
 */
export function playOptionPluck(enabled: boolean, stepIndex = 0) {
  if (!enabled) return;
  const ctx = getSharedAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const scale = [392.0, 440.0, 493.88, 523.25, 587.33, 659.25];
  const baseFreq = scale[stepIndex % scale.length];

  triggerTone(ctx, baseFreq, now, 0.36, 0.075, "triangle");
  triggerTone(ctx, baseFreq * 2, now + 0.01, 0.22, 0.02, "sine");
}

/**
 * 3. 揭曉最終占卜結果時的神秘和弦共鳴
 */
export function playRevealChord(enabled: boolean) {
  if (!enabled) return;
  const ctx = getSharedAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  // 溫暖神秘的 Cadd9 / Dm9 展開和弦 (D4 - A4 - E5 - F5)
  const chord = [
    { freq: 293.66, delay: 0, gain: 0.07, dur: 1.6 },
    { freq: 440.0, delay: 0.06, gain: 0.065, dur: 1.55 },
    { freq: 659.25, delay: 0.12, gain: 0.055, dur: 1.5 },
    { freq: 698.46, delay: 0.18, gain: 0.05, dur: 1.45 },
  ];

  chord.forEach(({ freq, delay, gain, dur }) => {
    triggerTone(ctx, freq, now + delay, dur, gain, "sine");
  });
}
