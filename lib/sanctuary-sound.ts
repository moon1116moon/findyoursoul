export type AmbientTheme = "christmas" | "grimoire" | "sanctuary";

let sharedCtx: AudioContext | null = null;
let noiseBufferCache: AudioBuffer | null = null;

interface AmbientEngine {
  theme: AmbientTheme;
  masterGain: GainNode;
  timers: number[];
}

let activeAmbient: AmbientEngine | null = null;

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
  return sharedCtx;
}

export function isSanctuaryAudioRunning(): boolean {
  return Boolean(sharedCtx && sharedCtx.state === "running");
}

export async function unlockSanctuaryAudio(): Promise<boolean> {
  const ctx = getAudioContext();
  if (!ctx) return false;
  if (ctx.state === "suspended") {
    try {
      await ctx.resume();
    } catch {
      return false;
    }
  }
  return ctx.state === "running";
}

function getSharedNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (noiseBufferCache && noiseBufferCache.sampleRate === ctx.sampleRate) {
    return noiseBufferCache;
  }
  const length = ctx.sampleRate * 2;
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  noiseBufferCache = buffer;
  return buffer;
}

/** 單顆乾燥木柴「劈啪」火星爆裂聲（短促清脆、無任何持續馬達底噪） */
function triggerFirePop(ctx: AudioContext, destination: AudioNode) {
  if (ctx.state !== "running") return;
  const now = ctx.currentTime;
  const isLoudPop = Math.random() < 0.25;
  const duration = isLoudPop
    ? 0.014 + Math.random() * 0.016
    : 0.006 + Math.random() * 0.01;

  const src = ctx.createBufferSource();
  src.buffer = getSharedNoiseBuffer(ctx);
  const offset = Math.random() * 1.8;

  // 高通濾波：徹底切掉 1600Hz 以下所有轟轟聲，只留清脆木頭爆裂高頻
  const highpass = ctx.createBiquadFilter();
  highpass.type = "highpass";
  highpass.frequency.setValueAtTime(1700 + Math.random() * 1800, now);

  const bandpass = ctx.createBiquadFilter();
  bandpass.type = "bandpass";
  bandpass.frequency.setValueAtTime(2600 + Math.random() * 2400, now);
  bandpass.Q.setValueAtTime(1.2 + Math.random() * 1.5, now);

  const gain = ctx.createGain();
  const peak = isLoudPop
    ? 0.16 + Math.random() * 0.14
    : 0.05 + Math.random() * 0.08;

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(peak, now + 0.0015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  src.connect(highpass);
  highpass.connect(bandpass);
  bandpass.connect(gain);
  gain.connect(destination);

  src.start(now, offset, duration + 0.005);
}

/** 遠處稀疏小風鈴輕響 */
function triggerDistantChime(ctx: AudioContext, destination: AudioNode) {
  if (ctx.state !== "running") return;
  const now = ctx.currentTime;
  const freqs = [1567.98, 1760.0, 2093.0, 2349.32, 2637.02];
  const baseFreq = freqs[Math.floor(Math.random() * freqs.length)];
  const duration = 2.6 + Math.random() * 1.4;

  const osc1 = ctx.createOscillator();
  const osc2 = ctx.createOscillator();
  const gain = ctx.createGain();

  osc1.type = "sine";
  osc1.frequency.setValueAtTime(baseFreq, now);

  osc2.type = "sine";
  osc2.frequency.setValueAtTime(baseFreq * 2.756, now);

  const overtoneGain = ctx.createGain();
  overtoneGain.gain.setValueAtTime(0.15, now);

  const peak = 0.013 + Math.random() * 0.009;
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(peak, now + 0.04);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc1.connect(gain);
  osc2.connect(overtoneGain);
  overtoneGain.connect(gain);
  gain.connect(destination);

  osc1.start(now);
  osc2.start(now);
  osc1.stop(now + duration + 0.05);
  osc2.stop(now + duration + 0.05);
}

/** 窗櫺單滴夜雨輕敲聲 */
function triggerRainDrop(ctx: AudioContext, destination: AudioNode) {
  if (ctx.state !== "running") return;
  const now = ctx.currentTime;
  const duration = 0.045;
  const startFreq = 900 + Math.random() * 700;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(startFreq, now);
  osc.frequency.exponentialRampToValueAtTime(startFreq * 1.45, now + duration);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.018 + Math.random() * 0.015, now + 0.005);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  gain.connect(destination);
  osc.start(now);
  osc.stop(now + duration + 0.01);
}

/** 深夜羊皮書翻頁摩擦聲 */
function triggerPageRustle(ctx: AudioContext, destination: AudioNode) {
  if (ctx.state !== "running") return;
  const now = ctx.currentTime;
  const duration = 0.28 + Math.random() * 0.2;

  const src = ctx.createBufferSource();
  src.buffer = getSharedNoiseBuffer(ctx);
  const offset = Math.random() * 1.4;

  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.setValueAtTime(2400, now);
  filter.frequency.exponentialRampToValueAtTime(3600, now + duration * 0.6);
  filter.Q.setValueAtTime(1.6, now);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.045, now + duration * 0.35);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  src.connect(filter);
  filter.connect(gain);
  gain.connect(destination);

  src.start(now, offset, duration + 0.02);
}

/** 啟動純淨無底噪的環境音效 */
export async function startAmbientSoundscape(
  enabled: boolean,
  theme: AmbientTheme = "sanctuary"
): Promise<boolean> {
  if (!enabled) {
    stopAmbientSoundscape();
    return false;
  }

  const ctx = getAudioContext();
  if (!ctx) return false;

  if (ctx.state === "suspended") {
    try {
      await ctx.resume();
    } catch {
      return false;
    }
  }

  if (ctx.state !== "running") {
    return false;
  }

  if (activeAmbient && activeAmbient.theme === theme) {
    return true;
  }

  stopAmbientSoundscape();

  const now = ctx.currentTime;
  const masterGain = ctx.createGain();
  masterGain.gain.setValueAtTime(0.95, now);
  masterGain.connect(ctx.destination);

  const timers: number[] = [];

  if (theme === "christmas") {
    // 1. 清脆木柴火星爆裂聲（完全無連續底噪）
    const scheduleFire = () => {
      if (!activeAmbient || activeAmbient.masterGain !== masterGain) return;
      triggerFirePop(ctx, masterGain);

      // 偶爾連續 2～3 聲細碎劈啪
      if (Math.random() < 0.45) {
        timers.push(
          window.setTimeout(
            () => triggerFirePop(ctx, masterGain),
            45 + Math.random() * 90
          )
        );
      }
      if (Math.random() < 0.2) {
        timers.push(
          window.setTimeout(
            () => triggerFirePop(ctx, masterGain),
            140 + Math.random() * 140
          )
        );
      }

      const nextDelay = 240 + Math.random() * 1200;
      timers.push(window.setTimeout(scheduleFire, nextDelay));
    };
    timers.push(window.setTimeout(scheduleFire, 120));

    // 2. 遠處稀疏風鈴（每 14～25 秒偶爾輕敲一聲）
    const scheduleChime = () => {
      if (!activeAmbient || activeAmbient.masterGain !== masterGain) return;
      triggerDistantChime(ctx, masterGain);
      if (Math.random() < 0.2) {
        timers.push(
          window.setTimeout(
            () => triggerDistantChime(ctx, masterGain),
            850 + Math.random() * 850
          )
        );
      }
      const nextDelay = 14000 + Math.random() * 11000;
      timers.push(window.setTimeout(scheduleChime, nextDelay));
    };
    timers.push(window.setTimeout(scheduleChime, 4800));
  } else if (theme === "grimoire") {
    // 1. 窗櫺偶爾雨滴輕敲
    const scheduleRain = () => {
      if (!activeAmbient || activeAmbient.masterGain !== masterGain) return;
      triggerRainDrop(ctx, masterGain);
      const nextDelay = 350 + Math.random() * 1400;
      timers.push(window.setTimeout(scheduleRain, nextDelay));
    };
    timers.push(window.setTimeout(scheduleRain, 300));

    // 2. 偶爾翻動古籍書頁聲
    const schedulePage = () => {
      if (!activeAmbient || activeAmbient.masterGain !== masterGain) return;
      triggerPageRustle(ctx, masterGain);
      const nextDelay = 6500 + Math.random() * 8000;
      timers.push(window.setTimeout(schedulePage, nextDelay));
    };
    timers.push(window.setTimeout(schedulePage, 2600));
  } else {
    // 預設靈魂棲所：安靜星夜裡極稀疏的遠處風鈴
    const scheduleChime = () => {
      if (!activeAmbient || activeAmbient.masterGain !== masterGain) return;
      triggerDistantChime(ctx, masterGain);
      const nextDelay = 12000 + Math.random() * 12000;
      timers.push(window.setTimeout(scheduleChime, nextDelay));
    };
    timers.push(window.setTimeout(scheduleChime, 2200));
  }

  activeAmbient = {
    theme,
    masterGain,
    timers,
  };

  return true;
}

/** 停止環境音效 */
export function stopAmbientSoundscape() {
  if (!activeAmbient) return;
  const engine = activeAmbient;
  activeAmbient = null;

  engine.timers.forEach((id) => window.clearTimeout(id));

  const ctx = sharedCtx;
  if (ctx) {
    const now = ctx.currentTime;
    try {
      engine.masterGain.gain.cancelScheduledValues(now);
      engine.masterGain.gain.setValueAtTime(
        Math.max(engine.masterGain.gain.value, 0.0001),
        now
      );
      engine.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);
    } catch {}

    window.setTimeout(() => {
      try {
        engine.masterGain.disconnect();
      } catch {}
    }, 400);
  }
}

function playSoftPluck(
  ctx: AudioContext,
  freq: number,
  startOffset: number,
  duration: number,
  peakGain: number
) {
  if (ctx.state === "suspended") {
    ctx.resume().catch(() => {});
  }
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
