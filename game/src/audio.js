// audio.js — tiny synthesized sounds, no audio files. One job: make actions
// feel answered at once. Everything is WebAudio oscillators, created lazily
// on the first user gesture so browsers allow it.

let ctx = null;

function ac() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}

function blip(freq, dur, type = 'sine', vol = 0.08, when = 0) {
  const c = ac();
  if (!c) return;
  const t = c.currentTime + when;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(c.destination);
  o.start(t);
  o.stop(t + dur + 0.02);
}

export const sfx = {
  plant() { blip(320, 0.12, 'triangle', 0.09); blip(480, 0.1, 'sine', 0.06, 0.05); },
  water() { blip(900, 0.08, 'sine', 0.05); blip(700, 0.1, 'sine', 0.05, 0.07); blip(1100, 0.06, 'sine', 0.04, 0.14); },
  harvest() { blip(523, 0.1, 'triangle', 0.09); blip(659, 0.1, 'triangle', 0.09, 0.07); blip(784, 0.16, 'triangle', 0.09, 0.14); },
  coin() { blip(988, 0.09, 'square', 0.05); blip(1319, 0.18, 'square', 0.05, 0.08); },
  refill() { blip(300, 0.3, 'sine', 0.07); blip(420, 0.25, 'sine', 0.06, 0.1); },
  compost() { blip(180, 0.15, 'triangle', 0.09); blip(240, 0.2, 'sine', 0.07, 0.08); blip(320, 0.12, 'triangle', 0.06, 0.16); },
  error() { blip(160, 0.15, 'sawtooth', 0.05); },
  season() { [523, 659, 784, 1047].forEach((f, i) => blip(f, 0.18, 'triangle', 0.08, i * 0.09)); },
  day() { blip(392, 0.12, 'triangle', 0.07); blip(523, 0.18, 'triangle', 0.07, 0.1); },
};
