// Lightweight offline Web Audio API engine: gentle chimes, water drops & cozy ambient white noise.
let audioCtx = null;
const activeAmbients = new Map();

function getContext() {
  if (typeof window === "undefined") return null;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) audioCtx = new Ctx();
  if (audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playCompleteChime() {
  const ctx = getContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now + i * 0.14);
    gain.gain.setValueAtTime(0.0001, now + i * 0.14);
    gain.gain.exponentialRampToValueAtTime(0.18, now + i * 0.14 + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.14 + 0.9);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + i * 0.14);
    osc.stop(now + i * 0.14 + 0.95);
  });
}

export function playSoftTap() {
  const ctx = getContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "triangle";
  osc.frequency.setValueAtTime(420, now);
  osc.frequency.exponentialRampToValueAtTime(560, now + 0.05);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.06, now + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.09);
}

export function playWaterDrop() {
  const ctx = getContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  [0, 0.085].forEach((offset, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    const startFreq = idx === 0 ? 340 : 480;
    const endFreq = idx === 0 ? 740 : 960;
    osc.frequency.setValueAtTime(startFreq, now + offset);
    osc.frequency.exponentialRampToValueAtTime(endFreq, now + offset + 0.09);
    gain.gain.setValueAtTime(0.0001, now + offset);
    gain.gain.exponentialRampToValueAtTime(0.14, now + offset + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.13);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + offset);
    osc.stop(now + offset + 0.14);
  });
}

function createNoiseBuffer(ctx, mode) {
  const sampleRate = ctx.sampleRate;
  const length = sampleRate * 3;
  const buffer = ctx.createBuffer(1, length, sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < length; i++) {
    const white = Math.random() * 2 - 1;
    if (mode === "fire") {
      last = (last + 0.02 * white) / 1.02;
      const crackle = Math.random() > 0.9994 ? (Math.random() - 0.5) * 0.55 : 0;
      data[i] = last * 3.1 + crackle;
    } else if (mode === "wind") {
      last = (last + 0.06 * white) / 1.06;
      const sway = 0.65 + 0.35 * Math.sin((i / sampleRate) * 0.9);
      data[i] = last * 2.0 * sway;
    } else {
      last = (last + 0.04 * white) / 1.04;
      data[i] = last * 2.2;
    }
  }
  return buffer;
}

export function setAmbientSound(type, enabled, volume = 0.6) {
  const existing = activeAmbients.get(type);
  if (!enabled) {
    if (existing) {
      try {
        existing.gain.gain.cancelScheduledValues(existing.ctx.currentTime);
        existing.gain.gain.setTargetAtTime(0.0001, existing.ctx.currentTime, 0.12);
        setTimeout(() => {
          try {
            existing.sources.forEach((s) => {
              s.stop();
              s.disconnect();
            });
          } catch {}
        }, 420);
      } catch {}
      activeAmbients.delete(type);
    }
    return;
  }

  const baseGain = type === "purr" ? 0.12 : type === "fire" ? 0.18 : 0.15;
  const targetGain = Math.max(0.01, baseGain * Math.max(0.1, Math.min(1, volume)));

  if (existing) {
    try {
      existing.gain.gain.setTargetAtTime(targetGain, existing.ctx.currentTime, 0.1);
    } catch {}
    return;
  }

  const ctx = getContext();
  if (!ctx) return;

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, ctx.currentTime);
  gain.gain.setTargetAtTime(targetGain, ctx.currentTime, 0.3);
  gain.connect(ctx.destination);

  const sources = [];

  if (type === "purr") {
    // Warm rhythmic cat purr (26Hz fundamental + soft 52Hz overtone modulated by gentle breathing LFO)
    const osc1 = ctx.createOscillator();
    osc1.type = "triangle";
    osc1.frequency.value = 26;
    const osc2 = ctx.createOscillator();
    osc2.type = "sine";
    osc2.frequency.value = 52;

    const lfo = ctx.createOscillator();
    lfo.type = "sine";
    lfo.frequency.value = 0.38; // slow cozy cat breath cycle
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 0.4;

    const purrBus = ctx.createGain();
    purrBus.gain.value = 0.65;
    lfo.connect(lfoGain);
    lfoGain.connect(purrBus.gain);

    const lowpass = ctx.createBiquadFilter();
    lowpass.type = "lowpass";
    lowpass.frequency.value = 140;

    osc1.connect(lowpass);
    osc2.connect(lowpass);
    lowpass.connect(purrBus);
    purrBus.connect(gain);

    osc1.start();
    osc2.start();
    lfo.start();
    sources.push(osc1, osc2, lfo);
  } else {
    const source = ctx.createBufferSource();
    source.buffer = createNoiseBuffer(ctx, type);
    source.loop = true;

    const filter1 = ctx.createBiquadFilter();
    const filter2 = ctx.createBiquadFilter();
    if (type === "fire") {
      filter1.type = "lowpass";
      filter1.frequency.value = 520;
      filter2.type = "peaking";
      filter2.frequency.value = 180;
      filter2.gain.value = 4;
    } else if (type === "wind") {
      filter1.type = "bandpass";
      filter1.frequency.value = 460;
      filter1.Q.value = 1.4;
      filter2.type = "lowpass";
      filter2.frequency.value = 1400;
    } else {
      filter1.type = "bandpass";
      filter1.frequency.value = 900;
      filter1.Q.value = 0.5;
      filter2.type = "lowpass";
      filter2.frequency.value = 2400;
    }

    source.connect(filter1);
    filter1.connect(filter2);
    filter2.connect(gain);
    source.start();
    sources.push(source);
  }

  activeAmbients.set(type, { sources, gain, ctx });
}

export function stopAllAmbientSounds() {
  Array.from(activeAmbients.keys()).forEach((k) => setAmbientSound(k, false));
}

export function setRainSound(enabled) {
  setAmbientSound("rain", enabled, 0.7);
}
