// Harbour sound, synthesised live: gulls, water, reel clicks, the ledger bell.
let ctx = null;
export function wakeAudio() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; } }
  if (ctx && ctx.state === 'suspended') ctx.resume();
}
function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  if (!ctx) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator(), g = ctx.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(ctx.destination);
  osc.start(t0); osc.stop(t0 + dur + 0.02);
}
function noiseBurst(dur, gain = 0.08, delay = 0) {
  if (!ctx) return;
  const t0 = ctx.currentTime + delay;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource(); src.buffer = buf;
  const g = ctx.createGain(); g.gain.value = gain;
  const filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 900;
  src.connect(filter).connect(g).connect(ctx.destination);
  src.start(t0);
}
export function playEvent(name) {
  if (!ctx) return;
  if (name === 'cast') tone(700, 0.35, 'sine', 0.05, 240);
  else if (name === 'splash') noiseBurst(0.3, 0.1);
  else if (name === 'bite') { tone(1180, 0.12, 'triangle', 0.14); tone(1560, 0.16, 'triangle', 0.14, null, 0.1); }
  else if (name === 'hook') tone(320, 0.2, 'square', 0.06, 520);
  else if (name === 'telegraph') tone(880, 0.1, 'sine', 0.07, 660);
  else if (name === 'surge') { noiseBurst(0.5, 0.12); tone(180, 0.45, 'sawtooth', 0.05, 90); }
  else if (name === 'snap') { tone(1400, 0.18, 'square', 0.1, 200); noiseBurst(0.2, 0.1); }
  else if (name === 'catch') [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.28, 'triangle', 0.12, null, i * 0.09));
  else if (name === 'buy') { tone(988, 0.15, 'triangle', 0.1); tone(1318, 0.2, 'triangle', 0.1, null, 0.08); }
  else if (name === 'ledger') [392, 392, 523].forEach((f, i) => tone(f, 0.5, 'sine', 0.12, null, i * 0.35));
  else if (name === 'weather') noiseBurst(0.8, 0.05);
  else if (name === 'miss') tone(440, 0.25, 'sine', 0.06, 300);
}
export function reelClick() { tone(2100, 0.03, 'square', 0.025); }
