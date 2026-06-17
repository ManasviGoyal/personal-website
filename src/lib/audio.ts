// Lightweight launch-audio engine: radio beeps, engine rumble, whoosh, and
// mission-control voice via the Web Speech API. No external assets required.

let ctx: AudioContext | null = null;
let masterGain: GainNode | null = null;
let unlocked = false;
let mutedFlag = false;

function getCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const AC =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    masterGain = ctx.createGain();
    masterGain.gain.value = 0.9;
    masterGain.connect(ctx.destination);
  }
  return ctx;
}

export function unlockAudio() {
  const c = getCtx();
  if (!c) return;
  if (c.state === "suspended") c.resume();
  unlocked = true;
  // warm up speech synthesis (some browsers need a kick)
  try {
    window.speechSynthesis?.getVoices();
  } catch {
    /* noop */
  }
}

export function setMuted(m: boolean) {
  mutedFlag = m;
  if (masterGain && ctx) {
    masterGain.gain.setTargetAtTime(m ? 0 : 0.9, ctx.currentTime, 0.05);
  }
  if (m) {
    try {
      window.speechSynthesis?.cancel();
    } catch {
      /* noop */
    }
  }
}

export function isMuted() {
  return mutedFlag;
}

function noiseBuffer(c: AudioContext, seconds: number) {
  const len = Math.floor(c.sampleRate * seconds);
  const buf = c.createBuffer(1, len, c.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  return buf;
}

// Short comms beep (radio key-up tone)
export function beep(freq = 920, duration = 0.1, gain = 0.06) {
  const c = getCtx();
  if (!c || !unlocked || mutedFlag || !masterGain) return;
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = "square";
  osc.frequency.value = freq;
  osc.connect(g);
  g.connect(masterGain);
  const now = c.currentTime;
  g.gain.setValueAtTime(0.0001, now);
  g.gain.exponentialRampToValueAtTime(gain, now + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

// Radio static crackle
export function staticBurst(duration = 0.18, gain = 0.03) {
  const c = getCtx();
  if (!c || !unlocked || mutedFlag || !masterGain) return;
  const src = c.createBufferSource();
  src.buffer = noiseBuffer(c, duration);
  const bp = c.createBiquadFilter();
  bp.type = "bandpass";
  bp.frequency.value = 1800;
  bp.Q.value = 0.7;
  const g = c.createGain();
  g.gain.value = gain;
  src.connect(bp);
  bp.connect(g);
  g.connect(masterGain);
  src.start();
  src.stop(c.currentTime + duration);
}

// Deep engine rumble that ramps up
export function rumble(duration = 4, peak = 0.22) {
  const c = getCtx();
  if (!c || !unlocked || mutedFlag || !masterGain) return () => {};
  const src = c.createBufferSource();
  src.buffer = noiseBuffer(c, duration);
  src.loop = true;
  const lp = c.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = 120;
  const g = c.createGain();
  const now = c.currentTime;
  g.gain.setValueAtTime(0.0001, now);
  g.gain.exponentialRampToValueAtTime(peak, now + 1.2);
  src.connect(lp);
  lp.connect(g);
  g.connect(masterGain);
  src.start();
  return () => {
    const t = c.currentTime;
    g.gain.cancelScheduledValues(t);
    g.gain.setValueAtTime(g.gain.value, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.6);
    src.stop(t + 0.7);
  };
}

// Liftoff whoosh
export function whoosh(duration = 1.4, gain = 0.16) {
  const c = getCtx();
  if (!c || !unlocked || mutedFlag || !masterGain) return;
  const src = c.createBufferSource();
  src.buffer = noiseBuffer(c, duration);
  const bp = c.createBiquadFilter();
  bp.type = "bandpass";
  bp.frequency.setValueAtTime(200, c.currentTime);
  bp.frequency.exponentialRampToValueAtTime(2400, c.currentTime + duration);
  bp.Q.value = 0.8;
  const g = c.createGain();
  const now = c.currentTime;
  g.gain.setValueAtTime(0.0001, now);
  g.gain.exponentialRampToValueAtTime(gain, now + 0.2);
  g.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  src.connect(bp);
  bp.connect(g);
  g.connect(masterGain);
  src.start();
  src.stop(now + duration + 0.05);
}

// Looping band-passed noise bed (radio carrier hiss). Returns a stop fn.
function makeHiss(gain = 0.02, freq = 2000, q = 0.6, attack = 0.06) {
  const c = getCtx();
  if (!c || !unlocked || mutedFlag || !masterGain) return () => {};
  const src = c.createBufferSource();
  src.buffer = noiseBuffer(c, 2);
  src.loop = true;
  const bp = c.createBiquadFilter();
  bp.type = "bandpass";
  bp.frequency.value = freq;
  bp.Q.value = q;
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, c.currentTime);
  g.gain.setTargetAtTime(gain, c.currentTime, attack);
  src.connect(bp);
  bp.connect(g);
  g.connect(masterGain);
  src.start();
  return () => {
    const t = c.currentTime;
    g.gain.setTargetAtTime(0.0001, t, 0.08);
    try {
      src.stop(t + 0.4);
    } catch {
      /* noop */
    }
  };
}

// Low ambient radio hiss for the launch console.
export function radioHiss(gain = 0.014) {
  return makeHiss(gain, 1900, 0.5, 0.4);
}

// Squelch chirp — the "kssht" when a radio channel keys up / down.
export function squelch(up = true) {
  const c = getCtx();
  if (!c || !unlocked || mutedFlag || !masterGain) return;
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = "sawtooth";
  const now = c.currentTime;
  osc.frequency.setValueAtTime(up ? 540 : 1500, now);
  osc.frequency.exponentialRampToValueAtTime(up ? 1700 : 480, now + 0.06);
  g.gain.setValueAtTime(0.07, now);
  g.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);
  osc.connect(g);
  g.connect(masterGain);
  osc.start(now);
  osc.stop(now + 0.1);
  staticBurst(0.06, 0.05);
}

// ---- Rocket launch roar: layered low rumble + sub-bass + high crackle ----
export function launchRoar(duration = 2.6) {
  const c = getCtx();
  if (!c || !unlocked || mutedFlag || !masterGain) return () => {};
  const now = c.currentTime;
  const nodes: { stop: () => void }[] = [];

  // 1) deep rumble (lowpassed noise that opens up)
  const rum = c.createBufferSource();
  rum.buffer = noiseBuffer(c, Math.max(2, duration));
  rum.loop = true;
  const lp = c.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.setValueAtTime(70, now);
  lp.frequency.exponentialRampToValueAtTime(360, now + 0.7);
  const rg = c.createGain();
  rg.gain.setValueAtTime(0.0001, now);
  rg.gain.exponentialRampToValueAtTime(0.34, now + 0.45);
  rg.gain.setValueAtTime(0.34, now + duration - 0.5);
  rg.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  rum.connect(lp).connect(rg).connect(masterGain);
  rum.start(now);
  nodes.push({ stop: () => safeStop(rum, c) });

  // 2) sub-bass thump
  const sub = c.createOscillator();
  sub.type = "sine";
  sub.frequency.setValueAtTime(34, now);
  sub.frequency.exponentialRampToValueAtTime(52, now + 1.1);
  const sg = c.createGain();
  sg.gain.setValueAtTime(0.0001, now);
  sg.gain.exponentialRampToValueAtTime(0.2, now + 0.6);
  sg.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  sub.connect(sg).connect(masterGain);
  sub.start(now);
  sub.stop(now + duration + 0.1);

  // 3) high crackle / combustion
  const cr = c.createBufferSource();
  cr.buffer = noiseBuffer(c, Math.max(2, duration));
  cr.loop = true;
  const hp = c.createBiquadFilter();
  hp.type = "highpass";
  hp.frequency.value = 2600;
  const cg = c.createGain();
  cg.gain.setValueAtTime(0.0001, now);
  cg.gain.exponentialRampToValueAtTime(0.06, now + 0.5);
  cg.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  cr.connect(hp).connect(cg).connect(masterGain);
  cr.start(now);
  nodes.push({ stop: () => safeStop(cr, c) });

  const stopAll = () => {
    const t = c.currentTime;
    [rg, sg, cg].forEach((g) => {
      g.gain.cancelScheduledValues(t);
      g.gain.setTargetAtTime(0.0001, t, 0.2);
    });
    nodes.forEach((n) => n.stop());
  };
  window.setTimeout(stopAll, duration * 1000 + 250);
  return stopAll;
}

// ---- Wormhole travel sound: whoosh sweep + rising shimmer chord ----
export function wormholeSound(duration = 2.2) {
  const c = getCtx();
  if (!c || !unlocked || mutedFlag || !masterGain) return () => {};
  const now = c.currentTime;

  const src = c.createBufferSource();
  src.buffer = noiseBuffer(c, Math.max(2, duration));
  src.loop = true;
  const bp = c.createBiquadFilter();
  bp.type = "bandpass";
  bp.Q.value = 1.1;
  bp.frequency.setValueAtTime(280, now);
  bp.frequency.exponentialRampToValueAtTime(3600, now + duration * 0.7);
  bp.frequency.exponentialRampToValueAtTime(700, now + duration);
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, now);
  g.gain.exponentialRampToValueAtTime(0.17, now + 0.4);
  g.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  src.connect(bp).connect(g).connect(masterGain);
  src.start(now);

  [0, 7, 12].forEach((semi) => {
    const o = c.createOscillator();
    o.type = "triangle";
    const base = 220 * Math.pow(2, semi / 12);
    o.frequency.setValueAtTime(base, now);
    o.frequency.exponentialRampToValueAtTime(base * 3, now + duration);
    const og = c.createGain();
    og.gain.setValueAtTime(0.0001, now);
    og.gain.exponentialRampToValueAtTime(0.035, now + 0.6);
    og.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    o.connect(og).connect(masterGain);
    o.start(now);
    o.stop(now + duration + 0.1);
  });

  const stop = () => {
    const t = c.currentTime;
    g.gain.setTargetAtTime(0.0001, t, 0.15);
    safeStop(src, c);
  };
  window.setTimeout(stop, duration * 1000 + 250);
  return stop;
}

// ---- Planetary dock: short approach burn + comm tone ----
export function dockSound(duration = 2.4) {
  const c = getCtx();
  if (!c || !unlocked || mutedFlag || !masterGain) return () => {};
  const now = c.currentTime;

  const src = c.createBufferSource();
  src.buffer = noiseBuffer(c, Math.max(1.5, duration));
  src.loop = true;
  const bp = c.createBiquadFilter();
  bp.type = "bandpass";
  bp.Q.value = 0.9;
  bp.frequency.setValueAtTime(420, now);
  bp.frequency.exponentialRampToValueAtTime(1800, now + duration * 0.65);
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, now);
  g.gain.exponentialRampToValueAtTime(0.12, now + 0.25);
  g.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  src.connect(bp).connect(g).connect(masterGain);
  src.start(now);

  beep(740, 0.08, 0.05);
  window.setTimeout(() => beep(980, 0.1, 0.045), 600);

  const stop = () => {
    const t = c.currentTime;
    g.gain.setTargetAtTime(0.0001, t, 0.12);
    safeStop(src, c);
  };
  window.setTimeout(stop, duration * 1000 + 200);
  return stop;
}

// ---- Time travel: a smooth wormhole whoosh + rising shimmer (no ticks) ----
export function timeTravelSound(direction: "past" | "future" = "future") {
  const c = getCtx();
  if (!c || !unlocked || mutedFlag || !masterGain) return;
  const now = c.currentTime;
  const dur = 1.4;

  // whoosh sweep through the tunnel
  const src = c.createBufferSource();
  src.buffer = noiseBuffer(c, 2);
  src.loop = true;
  const bp = c.createBiquadFilter();
  bp.type = "bandpass";
  bp.Q.value = 1.1;
  bp.frequency.setValueAtTime(direction === "future" ? 320 : 2800, now);
  bp.frequency.exponentialRampToValueAtTime(2400, now + dur * 0.55);
  bp.frequency.exponentialRampToValueAtTime(direction === "future" ? 2800 : 320, now + dur);
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, now);
  g.gain.exponentialRampToValueAtTime(0.16, now + 0.25);
  g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
  src.connect(bp).connect(g).connect(masterGain);
  src.start(now);
  src.stop(now + dur + 0.1);

  // ethereal shimmer chord that glides with the direction
  [0, 7, 12].forEach((semi) => {
    const o = c.createOscillator();
    o.type = "triangle";
    const base = 261 * Math.pow(2, semi / 12);
    const end = direction === "future" ? base * 2 : base / 1.6;
    o.frequency.setValueAtTime(base, now);
    o.frequency.exponentialRampToValueAtTime(end, now + dur);
    const og = c.createGain();
    og.gain.setValueAtTime(0.0001, now);
    og.gain.exponentialRampToValueAtTime(0.04, now + 0.4);
    og.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    o.connect(og).connect(masterGain);
    o.start(now);
    o.stop(now + dur + 0.1);
  });
}

// ---- Plain spoken announcement (no radio squelch) ----
export function announce(text: string) {
  if (typeof window === "undefined" || !window.speechSynthesis) return;
  if (mutedFlag || !unlocked) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    /* noop */
  }
  const u = new SpeechSynthesisUtterance(text);
  const v = pickVoice();
  if (v) u.voice = v;
  u.rate = 1.0;
  u.pitch = 0.9;
  u.volume = 0.8;
  try {
    window.speechSynthesis.speak(u);
  } catch {
    /* noop */
  }
}

// ---- Background radio glitches (random static / blips / digital stutter) ----
function glitchBurst() {
  const c = getCtx();
  if (!c || !unlocked || mutedFlag || !masterGain) return;
  const now = c.currentTime;
  const osc = c.createOscillator();
  osc.type = "square";
  const g = c.createGain();
  const steps = 5;
  for (let i = 0; i < steps; i++) {
    const tt = now + i * 0.03;
    osc.frequency.setValueAtTime(380 + Math.random() * 2200, tt);
    g.gain.setValueAtTime(i % 2 === 0 ? 0.03 : 0.0001, tt);
  }
  g.gain.setValueAtTime(0.0001, now + steps * 0.03);
  osc.connect(g).connect(masterGain);
  osc.start(now);
  osc.stop(now + steps * 0.03 + 0.02);
}

export function startRadioGlitch() {
  if (typeof window === "undefined") return () => {};
  let active = true;
  const tick = () => {
    if (!active) return;
    if (!mutedFlag && unlocked) {
      const r = Math.random();
      if (r < 0.4) staticBurst(0.05 + Math.random() * 0.12, 0.02 + Math.random() * 0.03);
      else if (r < 0.66) beep(560 + Math.random() * 1500, 0.04 + Math.random() * 0.06, 0.02);
      else if (r < 0.82) glitchBurst();
      else squelch(Math.random() > 0.5);
    }
    window.setTimeout(tick, 480 + Math.random() * 1500);
  };
  window.setTimeout(tick, 300);
  return () => {
    active = false;
  };
}

function safeStop(node: AudioScheduledSourceNode, c: AudioContext) {
  try {
    node.stop(c.currentTime + 0.45);
  } catch {
    /* already stopped */
  }
}

let cachedVoice: SpeechSynthesisVoice | null = null;
function pickVoice(): SpeechSynthesisVoice | null {
  if (typeof window === "undefined" || !window.speechSynthesis) return null;
  if (cachedVoice) return cachedVoice;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;
  // Prefer a clear English male-ish voice for the mission-control feel
  cachedVoice =
    voices.find((v) => /en(-|_)US/i.test(v.lang) && /male|david|daniel|fred|google us/i.test(v.name)) ||
    voices.find((v) => /en/i.test(v.lang)) ||
    voices[0];
  return cachedVoice;
}

// Mission-control transmission: squelch up -> band-passed voice over a hiss
// bed -> squelch down. Sounds like a keyed radio channel rather than plain TTS.
export function comms(text: string, opts?: { beep?: boolean }) {
  if (typeof window === "undefined" || !window.speechSynthesis) return;
  if (mutedFlag || !unlocked) return;
  if (opts?.beep !== false) {
    squelch(true);
    staticBurst(0.16, 0.05);
  }
  const u = new SpeechSynthesisUtterance(text);
  const v = pickVoice();
  if (v) u.voice = v;
  // lower + slightly slower = more "comms" than assistant
  u.rate = 0.92;
  u.pitch = 0.5;
  u.volume = 0.8;

  let stopBed: (() => void) | null = null;
  let ended = false;
  const finish = () => {
    if (ended) return;
    ended = true;
    stopBed?.();
    stopBed = null;
    staticBurst(0.18, 0.04);
    squelch(false);
  };
  u.onstart = () => {
    // gritty carrier hiss only while the voice is transmitting
    stopBed = makeHiss(0.04, 1700, 0.8, 0.02);
  };
  u.onend = finish;
  u.onerror = finish;

  window.setTimeout(() => {
    try {
      window.speechSynthesis.speak(u);
    } catch {
      finish();
    }
  }, 140);
}

export function cancelComms() {
  try {
    window.speechSynthesis?.cancel();
  } catch {
    /* noop */
  }
}
