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
  if (sharedCtx.state === "suspended") {
    sharedCtx.resume().catch(() => {});
  }
  return sharedCtx;
}

/** 產生 4 秒無縫循環白噪音緩衝區（供爐火、夜雨、翻書與微風共用） */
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

/** 單次木柴劈啪聲 */
function triggerFireCrackle(ctx: AudioContext, destination: AudioNode) {
  const now = ctx.currentTime;
  const duration = 0.025 + Math.random() * 0.045;

  const src = ctx.createBufferSource();
  src.buffer = getSharedNoiseBuffer(ctx);
  const offset = Math.random() * 3.5;

  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.setValueAtTime(1400 + Math.random() * 2400, now);
  filter.Q.setValueAtTime(1.8 + Math.random() * 2.5, now);

  const gain = ctx.createGain();
  const peak = 0.08 + Math.random() * 0.16;
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(peak, now + 0.004);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  src.connect(filter);
  filter.connect(gain);
  gain.connect(destination);

  src.start(now, offset, duration + 0.01);
}

/** 遠處小風鈴輕響（無旋律、僅單顆空靈泛音） */
function triggerDistantChime(ctx: AudioContext, destination: AudioNode) {
  const now = ctx.currentTime;
  const freqs = [1567.98, 1760.0, 2093.0, 2349.32, 2637.02];
  const baseFreq = freqs[Math.floor(Math.random() * freqs.length)];
  const duration = 2.4 + Math.random() * 1.4;

  const osc1 = ctx.createOscillator();
  const osc2 = ctx.createOscillator();
  const gain = ctx.createGain();

  osc1.type = "sine";
  osc1.frequency.setValueAtTime(baseFreq, now);

  osc2.type = "sine";
  osc2.frequency.setValueAtTime(baseFreq * 2.756, now); // 金屬鐘片非整數泛音

  const overtoneGain = ctx.createGain();
  overtoneGain.gain.setValueAtTime(0.18, now);

  const peak = 0.018 + Math.random() * 0.014;
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(peak, now + 0.03);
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
  const now = ctx.currentTime;
  const duration = 0.32 + Math.random() * 0.25;

  const src = ctx.createBufferSource();
  src.buffer = getSharedNoiseBuffer(ctx);
  const offset = Math.random() * 3.0;

  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.setValueAtTime(2200, now);
  filter.frequency.exponentialRampToValueAtTime(3400, now + duration * 0.6);
  filter.Q.setValueAtTime(1.4, now);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.045, now + duration * 0.35);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  src.connect(filter);
  filter.connect(gain);
  gain.connect(destination);

  src.start(now, offset, duration + 0.02);
}

/** 啟動對應主題的純環境白噪音循環 */
export function startAmbientSoundscape(
  enabled: boolean,
  theme: AmbientTheme = "sanctuary"
) {
  if (!enabled) {
    stopAmbientSoundscape();
    return;
  }

  const ctx = getAudioContext();
  if (!ctx) return;

  if (activeAmbient && activeAmbient.theme === theme) {
    return;
  }

  stopAmbientSoundscape();

  const now = ctx.currentTime;
  const masterGain = ctx.createGain();
  masterGain.gain.setValueAtTime(0.0001, now);
  masterGain.gain.exponentialRampToValueAtTime(0.85, now + 1.2);
  masterGain.connect(ctx.destination);

  const sources: AudioNode[] = [];
  const timers: number[] = [];

  if (theme === "christmas") {
    // 1. 溫暖爐火低鳴底噪
    const hearthNoise = createLoopedNoise(ctx);
    const lowpass = ctx.createBiquadFilter();
    lowpass.type = "lowpass";
    lowpass.frequency.setValueAtTime(165, now);

    const hearthGain = ctx.createGain();
    hearthGain.gain.setValueAtTime(0.28, now);

    hearthNoise.connect(lowpass);
    lowpass.connect(hearthGain);
    hearthGain.connect(masterGain);
    hearthNoise.start(now);
    sources.push(hearthNoise);

    // 2. 隨機木柴劈啪聲
    const scheduleCrackle = () => {
      if (!activeAmbient || activeAmbient.masterGain !== masterGain) return;
      triggerFireCrackle(ctx, masterGain);
      if (Math.random() < 0.35) {
        const subTimer = window.setTimeout(
          () => triggerFireCrackle(ctx, masterGain),
          70 + Math.random() * 140
        );
        timers.push(subTimer);
      }
      const nextDelay = 280 + Math.random() * 1100;
      timers.push(window.setTimeout(scheduleCrackle, nextDelay));
    };
    timers.push(window.setTimeout(scheduleCrackle, 350));

    // 3. 遠處隨風輕響的風鈴（每 5～11 秒輕敲 1～2 聲）
    const scheduleChime = () => {
      if (!activeAmbient || activeAmbient.masterGain !== masterGain) return;
      triggerDistantChime(ctx, masterGain);
      if (Math.random() < 0.45) {
        const echoTimer = window.setTimeout(
          () => triggerDistantChime(ctx, masterGain),
          550 + Math.random() * 650
        );
        timers.push(echoTimer);
      }
      const nextDelay = 5200 + Math.random() * 6500;
      timers.push(window.setTimeout(scheduleChime, nextDelay));
    };
    timers.push(window.setTimeout(scheduleChime, 1600));
  } else if (theme === "grimoire") {
    // 1. 深夜細雨聲
    const rainNoise = createLoopedNoise(ctx);
    const rainFilter = ctx.createBiquadFilter();
    rainFilter.type = "bandpass";
    rainFilter.frequency.setValueAtTime(950, now);
    rainFilter.Q.setValueAtTime(0.55, now);

    const rainGain = ctx.createGain();
    rainGain.gain.setValueAtTime(0.11, now);

    rainNoise.connect(rainFilter);
    rainFilter.connect(rainGain);
    rainGain.connect(masterGain);
    rainNoise.start(now);
    sources.push(rainNoise);

    // 2. 偶爾翻動古籍書頁聲
    const schedulePage = () => {
      if (!activeAmbient || activeAmbient.masterGain !== masterGain) return;
      triggerPageRustle(ctx, masterGain);
      const nextDelay = 4500 + Math.random() * 6000;
      timers.push(window.setTimeout(schedulePage, nextDelay));
    };
    timers.push(window.setTimeout(schedulePage, 2200));
  } else {
    // 預設靈魂棲所：星夜微風＋偶爾星芒遠鈴
    const breezeNoise = createLoopedNoise(ctx);
    const breezeFilter = ctx.createBiquadFilter();
    breezeFilter.type = "bandpass";
    breezeFilter.frequency.setValueAtTime(360, now);
    breezeFilter.Q.setValueAtTime(1.2, now);

    const breezeGain = ctx.createGain();
    breezeGain.gain.setValueAtTime(0.14, now);

    breezeNoise.connect(breezeFilter);
    breezeFilter.connect(breezeGain);
    breezeGain.connect(masterGain);
    breezeNoise.start(now);
    sources.push(breezeNoise);

    const scheduleChime = () => {
      if (!activeAmbient || activeAmbient.masterGain !== masterGain) return;
      triggerDistantChime(ctx, masterGain);
      const nextDelay = 6500 + Math.random() * 7500;
      timers.push(window.setTimeout(scheduleChime, nextDelay));
    };
    timers.push(window.setTimeout(scheduleChime, 2400));
  }

  activeAmbient = {
    theme,
    masterGain,
    sources,
    timers,
  };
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
