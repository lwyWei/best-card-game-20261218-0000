// Synthesized sound only — no external audio files, no network.
let ctx = null;
let muted = false;
export function toggleMute() { muted = !muted; return muted; }
export function isMuted() { return muted; }

function tone(freq, dur, type = 'sine', gain = 0.12, when = 0) {
  if (muted) return;
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    const t = ctx.currentTime + when;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type; osc.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(g).connect(ctx.destination);
    osc.start(t); osc.stop(t + dur);
  } catch { /* sound is decoration */ }
}

export const cardSounds = {
  drawCard: () => tone(660, 0.09, 'triangle', 0.07),
  playCard: () => { tone(392, 0.12, 'triangle'); tone(587, 0.16, 'triangle', 0.1, 0.07); },
  attackHit: () => { tone(160, 0.18, 'sawtooth', 0.14); tone(90, 0.24, 'square', 0.08, 0.03); },
  cardDies: () => tone(220, 0.35, 'sawtooth', 0.08),
  healLife: () => { tone(523, 0.14); tone(784, 0.2, 'sine', 0.1, 0.1); },
  winFanfare: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.32, 'triangle', 0.13, i * 0.13)),
  lossToll: () => [392, 330, 262].forEach((f, i) => tone(f, 0.4, 'sine', 0.12, i * 0.2)),
  turnBell: () => tone(880, 0.12, 'sine', 0.06),
};
