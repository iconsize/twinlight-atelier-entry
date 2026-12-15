// Synthesized WebAudio cues for Twinlight Atelier: no audio files, no network.
let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, delay, dur, type = 'sine', gain = 0.16) {
  if (muted) return;
  const ac = ensureContext();
  if (!ac) return;
  const t = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  amp.gain.setValueAtTime(0.0001, t);
  amp.gain.exponentialRampToValueAtTime(gain, t + 0.015);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

export function playFound(streak) {
  const base = 660 + Math.min(streak, 6) * 60;
  tone(base, 0, 0.18, 'sine', 0.18);
  tone(base * 1.5, 0.07, 0.24, 'sine', 0.16);
  tone(base * 2, 0.14, 0.3, 'triangle', 0.1);
}
export function playWrong() { tone(160, 0, 0.22, 'sawtooth', 0.07); tone(120, 0.05, 0.26, 'sawtooth', 0.06); }
export function playHint() { tone(1180, 0, 0.16, 'sine', 0.1); tone(1560, 0.09, 0.22, 'sine', 0.09); }
export function playClick() { tone(520, 0, 0.08, 'triangle', 0.08); }
export function playClear() { [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.11, 0.34, 'triangle', 0.15)); }
export function playTimeUp() { [392, 330, 262].forEach((f, i) => tone(f, i * 0.16, 0.3, 'sine', 0.13)); }
