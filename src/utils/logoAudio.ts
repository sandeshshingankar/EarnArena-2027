export type LogoStarId = 'topLeft' | 'main' | 'bottomRight';

// 9 distinct piano pitches for E-a-r-n-A-r-e-n-a (bright ascending C-major scale)
export const LETTER_NOTES_HZ: readonly number[] = [
  261.63, // E -> C4
  293.66, // a -> D4
  329.63, // r -> E4
  349.23, // n -> F4
  392.0,  // A -> G4
  440.0,  // r -> A4
  493.88, // e -> B4
  523.25, // n -> C5
  587.33, // a -> D5
];

export const LETTER_NOTE_NAMES: readonly string[] = [
  'C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5', 'D5',
];

let sharedAudioCtx: AudioContext | null = null;
let cachedNoiseBuffer: AudioBuffer | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedAudioCtx || sharedAudioCtx.state === 'closed') {
    sharedAudioCtx = new AudioCtx();
    cachedNoiseBuffer = null;
  }
  if (sharedAudioCtx.state === 'suspended') {
    void sharedAudioCtx.resume().catch(() => {
      // Browser may block resume unless initiated by a user gesture
    });
  }
  return sharedAudioCtx;
}

/**
 * Lazily synthesizes a 2.6-second pink-weighted noise buffer used for both
 * the cinematic riser and the layered stadium crowd-cheer texture.
 */
function getNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (cachedNoiseBuffer && cachedNoiseBuffer.sampleRate === ctx.sampleRate) {
    return cachedNoiseBuffer;
  }
  const length = Math.floor(ctx.sampleRate * 2.6);
  const buffer = ctx.createBuffer(2, length, ctx.sampleRate);

  for (let ch = 0; ch < 2; ch++) {
    const data = buffer.getChannelData(ch);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.969 * b2 + white * 0.153852;
      b3 = 0.8665 * b3 + white * 0.3104856;
      b4 = 0.55 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.016898;
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.095;
      b6 = white * 0.115926;
    }
  }
  cachedNoiseBuffer = buffer;
  return buffer;
}

function createMasterBus(ctx: AudioContext, level = 0.9): AudioNode {
  const compressor = ctx.createDynamicsCompressor();
  compressor.threshold.setValueAtTime(-12, ctx.currentTime);
  compressor.knee.setValueAtTime(18, ctx.currentTime);
  compressor.ratio.setValueAtTime(4.5, ctx.currentTime);
  compressor.attack.setValueAtTime(0.004, ctx.currentTime);
  compressor.release.setValueAtTime(0.18, ctx.currentTime);

  const out = ctx.createGain();
  out.gain.setValueAtTime(level, ctx.currentTime);

  compressor.connect(out);
  out.connect(ctx.destination);
  return compressor;
}

function triggerPianoTone(
  ctx: AudioContext,
  dest: AudioNode,
  freq: number,
  startTime: number,
  duration = 0.98,
  peakGain = 0.25
): void {
  const master = ctx.createGain();
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(Math.min(freq * 10, 7200), startTime);
  filter.frequency.exponentialRampToValueAtTime(Math.max(freq * 2.2, 680), startTime + duration * 0.65);
  filter.Q.setValueAtTime(0.8, startTime);

  master.gain.setValueAtTime(0.0001, startTime);
  master.gain.linearRampToValueAtTime(peakGain, startTime + 0.007);
  master.gain.exponentialRampToValueAtTime(peakGain * 0.45, startTime + 0.14);
  master.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

  filter.connect(master);
  master.connect(dest);

  const partials: Array<{ ratio: number; type: OscillatorType; weight: number; detune?: number }> = [
    { ratio: 1, type: 'triangle', weight: 0.78, detune: 0 },
    { ratio: 1, type: 'sine', weight: 0.45, detune: 2.0 },
    { ratio: 2, type: 'sine', weight: 0.25, detune: -1.4 },
    { ratio: 3, type: 'sine', weight: 0.1, detune: 1.0 },
  ];

  for (const p of partials) {
    const osc = ctx.createOscillator();
    const pGain = ctx.createGain();
    osc.type = p.type;
    osc.frequency.setValueAtTime(freq * p.ratio, startTime);
    if (p.detune) osc.detune.setValueAtTime(p.detune, startTime);
    pGain.gain.setValueAtTime(p.weight, startTime);
    osc.connect(pGain);
    pGain.connect(filter);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.05);
  }
}

function triggerArenaBrassNote(
  ctx: AudioContext,
  dest: AudioNode,
  freq: number,
  startTime: number,
  duration: number,
  peakGain: number
): void {
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(Math.min(freq * 2.5, 1600), startTime);
  filter.frequency.exponentialRampToValueAtTime(Math.min(freq * 9.5, 6200), startTime + 0.06);
  filter.frequency.exponentialRampToValueAtTime(Math.max(freq * 3.0, 900), startTime + duration);
  filter.Q.setValueAtTime(1.1, startTime);

  const env = ctx.createGain();
  env.gain.setValueAtTime(0.0001, startTime);
  env.gain.linearRampToValueAtTime(peakGain, startTime + 0.022);
  env.gain.exponentialRampToValueAtTime(peakGain * 0.72, startTime + 0.18);
  env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

  filter.connect(env);
  env.connect(dest);

  const detunes = [-9, 0, 9];
  detunes.forEach((d, idx) => {
    const osc = ctx.createOscillator();
    osc.type = idx === 1 ? 'triangle' : 'sawtooth';
    osc.frequency.setValueAtTime(freq, startTime);
    osc.detune.setValueAtTime(d, startTime);
    const g = ctx.createGain();
    g.gain.setValueAtTime(idx === 1 ? 0.52 : 0.28, startTime);
    osc.connect(g);
    g.connect(filter);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.06);
  });
}

function triggerImpactBoom(
  ctx: AudioContext,
  dest: AudioNode,
  startTime: number,
  startFreq = 138,
  endFreq = 40,
  duration = 0.52,
  gainLevel = 0.42
): void {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(startFreq, startTime);
  osc.frequency.exponentialRampToValueAtTime(endFreq, startTime + duration * 0.72);

  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.linearRampToValueAtTime(gainLevel, startTime + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

  osc.connect(gain);
  gain.connect(dest);
  osc.start(startTime);
  osc.stop(startTime + duration + 0.04);

  // Short crisp punch click for arena hit clarity on laptop/phone speakers
  const noise = ctx.createBufferSource();
  noise.buffer = getNoiseBuffer(ctx);
  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.setValueAtTime(240, startTime);
  bp.Q.setValueAtTime(1.1, startTime);
  const nGain = ctx.createGain();
  nGain.gain.setValueAtTime(0.0001, startTime);
  nGain.gain.linearRampToValueAtTime(gainLevel * 0.55, startTime + 0.005);
  nGain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.14);

  noise.connect(bp);
  bp.connect(nGain);
  nGain.connect(dest);
  noise.start(startTime);
  noise.stop(startTime + 0.18);
}

function triggerSparkleCascade(
  ctx: AudioContext,
  dest: AudioNode,
  freqs: readonly number[],
  startTime: number,
  stepSec: number,
  duration: number,
  gainLevel: number
): void {
  freqs.forEach((freq, idx) => {
    const t = startTime + idx * stepSec;
    const osc = ctx.createOscillator();
    const overtone = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, t);

    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(freq * 2, t);
    overtone.detune.setValueAtTime(idx % 2 === 0 ? 5 : -5, t);
    const oGain = ctx.createGain();
    oGain.gain.setValueAtTime(0.16, t);

    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(gainLevel, t + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);

    osc.connect(gain);
    overtone.connect(oGain);
    oGain.connect(gain);
    gain.connect(dest);

    osc.start(t);
    overtone.start(t);
    osc.stop(t + duration + 0.05);
    overtone.stop(t + duration + 0.05);
  });
}

function triggerCrowdCheer(
  ctx: AudioContext,
  dest: AudioNode,
  startTime: number,
  duration: number,
  gainLevel = 0.34
): void {
  const noiseBuf = getNoiseBuffer(ctx);
  const layers = [
    { freq: 540, q: 1.0, weight: 0.48, lfoHz: 6.2 },
    { freq: 1180, q: 1.25, weight: 0.62, lfoHz: 8.7 },
    { freq: 2350, q: 1.4, weight: 0.42, lfoHz: 11.4 },
  ];

  layers.forEach((layer, idx) => {
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    src.loop = true;

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(layer.freq * 0.88, startTime);
    bp.frequency.linearRampToValueAtTime(layer.freq * 1.12, startTime + duration * 0.28);
    bp.frequency.linearRampToValueAtTime(layer.freq * 0.94, startTime + duration);
    bp.Q.setValueAtTime(layer.q, startTime);

    const modGain = ctx.createGain();
    modGain.gain.setValueAtTime(layer.weight * 0.82, startTime);

    // Gentle stadium cheer/clap swell modulation
    const lfo = ctx.createOscillator();
    const lfoDepth = ctx.createGain();
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(layer.lfoHz, startTime);
    lfoDepth.gain.setValueAtTime(layer.weight * 0.22, startTime);
    lfo.connect(lfoDepth);
    lfoDepth.connect(modGain.gain);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.exponentialRampToValueAtTime(gainLevel, startTime + 0.16);
    env.gain.linearRampToValueAtTime(gainLevel * 0.86, startTime + duration * 0.55);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    src.connect(bp);
    bp.connect(modGain);
    modGain.connect(env);
    env.connect(dest);

    const offset = idx * 0.35;
    src.start(startTime, offset);
    lfo.start(startTime);
    src.stop(startTime + duration + 0.05);
    lfo.stop(startTime + duration + 0.05);
  });
}

function triggerCinematicRiser(
  ctx: AudioContext,
  dest: AudioNode,
  startTime: number,
  duration: number,
  pitchFrom = 196,
  pitchTo = 587.33,
  gainLevel = 0.2
): void {
  // Filtered noise sweep rising into the arena hit
  const noise = ctx.createBufferSource();
  noise.buffer = getNoiseBuffer(ctx);
  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.setValueAtTime(260, startTime);
  bp.frequency.exponentialRampToValueAtTime(4200, startTime + duration);
  bp.Q.setValueAtTime(2.0, startTime);

  const nGain = ctx.createGain();
  nGain.gain.setValueAtTime(0.0001, startTime);
  nGain.gain.exponentialRampToValueAtTime(gainLevel * 1.15, startTime + duration * 0.96);
  nGain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration + 0.03);

  noise.connect(bp);
  bp.connect(nGain);
  nGain.connect(dest);
  noise.start(startTime);
  noise.stop(startTime + duration + 0.06);

  // Rising synth tension glide
  const osc = ctx.createOscillator();
  const lp = ctx.createBiquadFilter();
  const sGain = ctx.createGain();
  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(pitchFrom, startTime);
  osc.frequency.exponentialRampToValueAtTime(pitchTo, startTime + duration);
  lp.type = 'lowpass';
  lp.frequency.setValueAtTime(340, startTime);
  lp.frequency.exponentialRampToValueAtTime(3600, startTime + duration);

  sGain.gain.setValueAtTime(0.0001, startTime);
  sGain.gain.exponentialRampToValueAtTime(gainLevel * 0.52, startTime + duration * 0.95);
  sGain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration + 0.02);

  osc.connect(lp);
  lp.connect(sGain);
  sGain.connect(dest);
  osc.start(startTime);
  osc.stop(startTime + duration + 0.05);
}

export function playLetterNote(index: number, muted: boolean): void {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const freq = LETTER_NOTES_HZ[index % LETTER_NOTES_HZ.length];
  triggerPianoTone(ctx, ctx.destination, freq, ctx.currentTime, 0.95, 0.25);
}

/**
 * Energetic, original arena-style golden star sound:
 * short rising whoosh -> punchy mini arena hit + brass pop -> subtle cheer lift + sparkle.
 * Taps 1..4 on the main star escalate pitch slightly to build hype toward tap #5.
 */
export function playStarSparkle(star: LogoStarId, muted: boolean, streak = 1): void {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const bus = createMasterBus(ctx, 0.88);
  const now = ctx.currentTime;
  const buildSemitones = star === 'main' ? Math.min(Math.max(streak - 1, 0), 3) * 2 : 0;
  const mult = Math.pow(2, buildSemitones / 12);

  if (star === 'topLeft') {
    triggerCinematicRiser(ctx, bus, now, 0.12, 330, 659.25, 0.11);
    triggerImpactBoom(ctx, bus, now + 0.11, 150, 58, 0.24, 0.2);
    triggerArenaBrassNote(ctx, bus, 659.25, now + 0.11, 0.36, 0.12);
    triggerArenaBrassNote(ctx, bus, 987.77, now + 0.11, 0.36, 0.09);
    triggerSparkleCascade(ctx, bus, [1318.51, 1975.53, 2637.02], now + 0.12, 0.032, 0.42, 0.09);
    return;
  }

  if (star === 'bottomRight') {
    triggerCinematicRiser(ctx, bus, now, 0.12, 293.66, 587.33, 0.11);
    triggerImpactBoom(ctx, bus, now + 0.11, 145, 55, 0.26, 0.22);
    triggerArenaBrassNote(ctx, bus, 587.33, now + 0.11, 0.38, 0.13);
    triggerArenaBrassNote(ctx, bus, 880.0, now + 0.11, 0.38, 0.1);
    triggerSparkleCascade(ctx, bus, [1174.66, 1760.0, 2349.32], now + 0.12, 0.03, 0.45, 0.09);
    return;
  }

  // Main star energetic mini-victory hype hit (scales slightly upward taps 1 -> 4)
  const hitAt = now + 0.16;
  triggerCinematicRiser(ctx, bus, now, 0.17, 220 * mult, 523.25 * mult, 0.16);
  triggerImpactBoom(ctx, bus, hitAt, 148 * Math.min(mult, 1.2), 46, 0.36, 0.32);
  triggerArenaBrassNote(ctx, bus, 293.66 * mult, hitAt, 0.54, 0.13);
  triggerArenaBrassNote(ctx, bus, 440.0 * mult, hitAt, 0.54, 0.12);
  triggerArenaBrassNote(ctx, bus, 587.33 * mult, hitAt, 0.58, 0.13);
  triggerCrowdCheer(ctx, bus, hitAt, 0.72, 0.16 + Math.min(streak, 4) * 0.025);
  triggerSparkleCascade(
    ctx,
    bus,
    [1174.66 * mult, 1479.98 * mult, 1760.0 * mult, 2349.32 * mult],
    hitAt + 0.02,
    0.03,
    0.5,
    0.095
  );
}

/**
 * Special original arena victory fanfare (~2.35s) triggered when the main golden
 * star is tapped 5 times consecutively:
 * 1) Short rising cinematic build
 * 2) Powerful sub-bass celebratory hit + wide original arena brass chord
 * 3) Layered stadium crowd-cheer swell
 * 4) Golden high sparkle cascade
 */
export function playArenaVictoryFanfare(muted: boolean): void {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const bus = createMasterBus(ctx, 0.92);
  const now = ctx.currentTime;
  const hitAt = now + 0.44;

  // 1. Short rising cinematic build + tension double-pulse
  triggerCinematicRiser(ctx, bus, now, 0.44, 146.83, 587.33, 0.25);
  triggerImpactBoom(ctx, bus, now + 0.18, 92, 46, 0.16, 0.16);
  triggerImpactBoom(ctx, bus, now + 0.32, 108, 52, 0.15, 0.22);

  // 2. Powerful celebratory arena hit + wide original Dmaj9 open brass chord
  triggerImpactBoom(ctx, bus, hitAt, 152, 38, 0.68, 0.5);
  const mainChord = [
    { freq: 146.83, gain: 0.16, dur: 1.55 }, // D3 foundation
    { freq: 220.0,  gain: 0.13, dur: 1.5  }, // A3 fifth
    { freq: 293.66, gain: 0.14, dur: 1.55 }, // D4 octave
    { freq: 369.99, gain: 0.11, dur: 1.5  }, // F#4 bright third
    { freq: 440.0,  gain: 0.12, dur: 1.55 }, // A4 fifth
    { freq: 659.25, gain: 0.09, dur: 1.6  }, // E5 celebratory lift
  ];
  mainChord.forEach((n) => triggerArenaBrassNote(ctx, bus, n.freq, hitAt, n.dur, n.gain));

  // Secondary uplifting accent punch for unmistakable victory energy
  const liftAt = hitAt + 0.36;
  triggerImpactBoom(ctx, bus, liftAt, 130, 44, 0.4, 0.24);
  triggerArenaBrassNote(ctx, bus, 440.0, liftAt, 1.25, 0.11);
  triggerArenaBrassNote(ctx, bus, 587.33, liftAt, 1.32, 0.13);
  triggerArenaBrassNote(ctx, bus, 739.99, liftAt, 1.3, 0.1);
  triggerArenaBrassNote(ctx, bus, 880.0, liftAt, 1.38, 0.11);

  // 3. Layered stadium crowd-cheer sensation swelling cleanly under the chord
  triggerCrowdCheer(ctx, bus, hitAt - 0.04, 1.95, 0.32);

  // 4. Golden sparkle cascade soaring over the victory chord and crowd
  triggerSparkleCascade(
    ctx,
    bus,
    [1174.66, 1479.98, 1760.0, 2349.32, 2637.02, 3520.0],
    hitAt + 0.04,
    0.055,
    0.92,
    0.09
  );
  triggerSparkleCascade(
    ctx,
    bus,
    [1760.0, 2349.32, 2959.96, 3520.0],
    liftAt + 0.12,
    0.06,
    0.85,
    0.075
  );
}
