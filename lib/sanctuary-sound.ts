export type AmbientTheme = "christmas" | "grimoire" | "sanctuary";

let sharedCtx: AudioContext | null = null;
let noiseBufferCache: AudioBuffer | null = null;

interface AmbientEngine {
  theme: AmbientTheme;
  masterGain: GainNode;
  sources: AudioNode[];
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

/** 回傳目前音訊是否已獲手機/瀏覽器解鎖可播放 */
export function isSanctuaryAudioRunning(): boolean {
  return Boolean(sharedCtx && sharedCtx.state === "running");
}

/** 供頁面首次互動（點擊、觸控、按鍵）時解鎖瀏覽器音訊 */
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

/** 產生 4 秒無縫循環白噪音緩衝區 */
function getSharedNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (noiseBufferCache && noiseBufferCache.sampleRate === ctx.sampleRate) {
    return noiseBufferCache;
  }
  const length = ctx.sampleRate * 4;
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  noiseBufferCache = buffer;
  return buffer;
}

function createLoopedNoise(ctx: AudioContext): AudioBufferSourceNode {
  const src = ctx.createBufferSource();
  src.buffer = getSharedNoiseBuffer(ctx);
  src.loop = true;
  return src;
}

/** 單次木柴劈啪聲（針對手機小喇叭優化頻段與清晰度） */
function triggerFireCrackle(ctx: AudioContext, destination: AudioNode) {
  if (ctx.state !== "running") return;
  const now = ctx.currentTime;
  const duration = 0.03 + Math.random() * 0.05;

  const src = ctx.createBufferSource();
  src.buffer = getSharedNoiseBuffer(ctx);
  const offset = Math.random() * 3.5;

  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.setValueAtTime(1200 + Math.random() * 2200, now);
  filter.Q.setValueAtTime(1.5 + Math.random() * 2.0, now);

  const gain = ctx.createGain();
  const peak = 0.14 + Math.random() * 0.22;
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(peak, now + 0.004);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  src.connect(filter);
  filter.connect(gain);
  gain.connect(destination);

  src.start(now, offset, duration + 0.01);
}

/** 遠處小風鈴輕響（稀疏、無旋律、單顆泛音） */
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

  const peak = 0.013 + Math.random() * 0.01;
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

/** 深夜羊皮書翻頁摩擦聲 */
function triggerPageRustle(ctx: AudioContext, destination: AudioNode) {
  if (ctx.state !== "running") return;
  const now = ctx.currentTime;
  const duration = 0.34 + Math.random() * 0.25;

  const src = ctx.createBufferSource();
  src.buffer = getSharedNoiseBuffer(ctx);
  const offset = Math.random() * 3.0;

  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.setValueAtTime(2100, now);
  filter.frequency.exponentialRampToValueAtTime(3300, now + duration * 0.6);
  filter.Q.setValueAtTime(1.4, now);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.065, now + duration * 0.35);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  src.connect(filter);
  filter.connect(gain);
  gain.connect(destination);

  src.start(now, offset, duration + 0.02);
}

/** 啟動對應主題的純環境白噪音循環（回傳是否已成功啟動） */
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

  // 若手機瀏覽器尚未允許自動播放，先不要建立空轉的節點，等首次觸碰再啟動
  if (ctx.state !== "running") {
    return false;
  }

  if (activeAmbient && activeAmbient.theme === theme) {
    return true;
  }

  stopAmbientSoundscape();

  const now = ctx.currentTime;
  const masterGain = ctx.createGain();
  masterGain.gain.setValueAtTime(0.0001, now);
  masterGain.gain.exponentialRampToValueAtTime(0.95, now + 0.8);
  masterGain.connect(ctx.destination);

  const sources: AudioNode[] = [];
  const timers: number[] = [];

  if (theme === "christmas") {
    // 1A. 深沉爐火底鳴
    const deepNoise = createLoopedNoise(ctx);
    const lowpass = ctx.createBiquadFilter();
    lowpass.type = "lowpass";
    lowpass.frequency.setValueAtTime(210, now);

    const deepGain = ctx.createGain();
    deepGain.gain.setValueAtTime(0.32, now);

    deepNoise.connect(lowpass);
    lowpass.connect(deepGain);
    deepGain.connect(masterGain);
    deepNoise.start(now);
    sources.push(deepNoise);

    // 1B. 溫暖火苗沙沙聲（讓手機喇叭也聽得見爐火燃燒感）
    const emberNoise = createLoopedNoise(ctx);
    const emberFilter = ctx.createBiquadFilter();
    emberFilter.type = "bandpass";
    emberFilter.frequency.setValueAtTime(460, now);
    emberFilter.Q.setValueAtTime(0.9, now);

    const emberGain = ctx.createGain();
    emberGain.gain.setValueAtTime(0.11, now);

    emberNoise.connect(emberFilter);
    emberFilter.connect(emberGain);
    emberGain.connect(masterGain);
    emberNoise.start(now);
    sources.push(emberNoise);

    // 2. 隨機木柴劈啪聲
    const scheduleCrackle = () => {
      if (!activeAmbient || activeAmbient.masterGain !== masterGain) return;
      triggerFireCrackle(ctx, masterGain);
      if (Math.random() < 0.4) {
        const subTimer = window.setTimeout(
          () => triggerFireCrackle(ctx, masterGain),
          70 + Math.random() * 140
        );
        timers.push(subTimer);
      }
      const nextDelay = 260 + Math.random() * 980;
      timers.push(window.setTimeout(scheduleCrackle, nextDelay));
    };
    timers.push(window.setTimeout(scheduleCrackle, 150));

    // 3. 遠處稀疏風鈴（每 12～24 秒偶爾輕敲一聲）
    const scheduleChime = () => {
      if (!activeAmbient || activeAmbient.masterGain !== masterGain) return;
      triggerDistantChime(ctx, masterGain);
      if (Math.random() < 0.2) {
        const echoTimer = window.setTimeout(
          () => triggerDistantChime(ctx, masterGain),
          800 + Math.random() * 900
        );
        timers.push(echoTimer);
      }
      const nextDelay = 12000 + Math.random() * 12000;
      timers.push(window.setTimeout(scheduleChime, nextDelay));
    };
    timers.push(window.setTimeout(scheduleChime, 4500));
  } else if (theme === "grimoire") {
    // 1. 深夜細雨聲
    const rainNoise = createLoopedNoise(ctx);
    const rainFilter = ctx.createBiquadFilter();
    rainFilter.type = "bandpass";
    rainFilter.frequency.setValueAtTime(1050, now);
    rainFilter.Q.setValueAtTime(0.55, now);

    const rainGain = ctx.createGain();
    rainGain.gain.setValueAtTime(0.15, now);

    rainNoise.connect(rainFilter);
    rainFilter.connect(rainGain);
    rainGain.connect(masterGain);
    rainNoise.start(now);
    sources.push(rainNoise);

    // 2. 偶爾翻動古籍書頁聲
    const schedulePage = () => {
      if (!activeAmbient || activeAmbient.masterGain !== masterGain) return;
      triggerPageRustle(ctx, masterGain);
      const nextDelay = 6000 + Math.random() * 8000;
      timers.push(window.setTimeout(schedulePage, nextDelay));
    };
    timers.push(window.setTimeout(schedulePage, 2400));
  } else {
    // 預設靈魂棲所：星夜微風＋稀疏星芒遠鈴
    const breezeNoise = createLoopedNoise(ctx);
    const breezeFilter = ctx.createBiquadFilter();
    breezeFilter.type = "bandpass";
    breezeFilter.frequency.setValueAtTime(420, now);
    breezeFilter.Q.setValueAtTime(1.1, now);

    const breezeGain = ctx.createGain();
    breezeGain.gain.setValueAtTime(0.18, now);

    breezeNoise.connect(breezeFilter);
    breezeFilter.connect(breezeGain);
    breezeGain.connect(masterGain);
    breezeNoise.start(now);
    sources.push(breezeNoise);

    const scheduleChime = () => {
      if (!activeAmbient || activeAmbient.masterGain !== masterGain) return;
      triggerDistantChime(ctx, masterGain);
      const nextDelay = 14000 + Math.random() * 12000;
      timers.push(window.setTimeout(scheduleChime, nextDelay));
    };
    timers.push(window.setTimeout(scheduleChime, 5000));
  }

  activeAmbient = {
    theme,
    masterGain,
    sources,
    timers,
  };

  return true;
}

/** 淡出並停止環境白噪音 */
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
      engine.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.55);
    } catch {}

    window.setTimeout(() => {
      engine.sources.forEach((node) => {
        try {
          if ("stop" in node && typeof node.stop === "function") {
            (node as AudioBufferSourceNode).stop();
          }
          node.disconnect();
        } catch {}
      });
      try {
        engine.masterGain.disconnect();
      } catch {}
    }, 620);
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
