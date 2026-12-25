// The effects are made here on the spot, in the same key as the tune. The tune is tune.mp3.
import { playTune, quiet } from './music.js';
let ctx = null, out = null, noise = null, tune = null, muted = quiet('foxtrot'); export { rest } from './music.js';
const NOTES = [0, 2, 4, 7, 9], note = (n) => 392 * 2 ** ((NOTES[n % 5] + 12 * Math.floor(n / 5)) / 12);
export function wake() {
  if (!ctx) { ctx = new (window.AudioContext || window.webkitAudioContext)(); out = ctx.createGain(); out.gain.value = muted ? 0 : 1; out.connect(ctx.createDynamicsCompressor()).connect(ctx.destination); noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; tune = playTune(ctx, out, { length: 60.9524, volume: 0.36 }); }
  ctx.resume();
}
export function mute(on) { muted = on; quiet('foxtrot', on); if (out) out.gain.setTargetAtTime(on ? 0 : 1, ctx.currentTime, 0.03); }
export const isMuted = () => muted;
function tone(from, to, length, volume, { type = 'sine', wait = 0 } = {}) { if (!ctx) return; const o = ctx.createOscillator(), v = ctx.createGain(), t = ctx.currentTime + wait; o.type = type; o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(to, t + length); v.gain.setValueAtTime(0.0001, t); v.gain.exponentialRampToValueAtTime(volume, t + 0.01); v.gain.exponentialRampToValueAtTime(0.0001, t + length); o.connect(v).connect(out); o.start(t); o.stop(t + length + 0.02); }
function hiss(length, volume, pitch, { wait = 0, to = pitch, q = 0.9 } = {}) { if (!ctx) return; const n = ctx.createBufferSource(), f = ctx.createBiquadFilter(), v = ctx.createGain(), t = ctx.currentTime + wait; n.buffer = noise; f.type = 'bandpass'; f.frequency.setValueAtTime(pitch, t); f.frequency.exponentialRampToValueAtTime(to, t + length); f.Q.value = q; v.gain.setValueAtTime(0.0001, t); v.gain.exponentialRampToValueAtTime(volume, t + Math.min(0.02, length / 3)); v.gain.exponentialRampToValueAtTime(0.0001, t + length); n.connect(f).connect(v).connect(out); n.start(t, Math.random() * 0.5, length + 0.05); }
const caw = (wait = 0, v = 0.12) => { tone(620, 330, 0.24, v, { type: 'sawtooth', wait }); hiss(0.22, v * 1.4, 1500, { wait, to: 900, q: 2 }); };
export const fx = {
  step: () => hiss(0.05, 0.05, 1900 + Math.random() * 500, { q: 1.4 }),
  cub: (n) => { const f = note(Math.min(14, n)); tone(f, f * 1.005, 0.2, 0.17, { type: 'triangle' }); tone(f * 2, f * 2.4, 0.09, 0.07, { wait: 0.05 }); tone(1100, 1700, 0.07, 0.04, { wait: 0.1 }); },
  home: (n) => { const f = note(Math.min(17, n)); tone(f, f, 0.26, 0.16, { type: 'triangle' }); tone(f * 2, f * 2, 0.16, 0.05); },
  tucked: () => [0, 2, 4, 5].forEach((n, i) => tone(note(n + 2), note(n + 2), 0.34, 0.1, { type: 'triangle', wait: i * 0.07 })),
  build: () => { hiss(0.16, 0.2, 700, { to: 350 }); hiss(0.14, 0.16, 900, { wait: 0.13, to: 500 }); tone(260, 390, 0.12, 0.1, { wait: 0.24 }); }, burst: () => { hiss(0.4, 0.4, 900, { to: 240 }); tone(190, 70, 0.25, 0.25); },
  shadow: () => { caw(0, 0.13); caw(0.28, 0.1); }, swoop: () => hiss(0.55, 0.32, 500, { to: 2400, q: 1.3 }), snatch: () => { caw(0.05, 0.16); tone(900, 1500, 0.12, 0.1, { wait: 0.06 }); tone(1500, 500, 0.3, 0.08, { wait: 0.18 }); }, missed: () => caw(0.15, 0.07),
  safe: () => [4, 7].forEach((n, i) => tone(note(n), note(n), 0.18, 0.1, { type: 'triangle', wait: i * 0.08 })),
  feather: () => [6, 8, 10, 11].forEach((n, i) => tone(note(n), note(n), 0.24, 0.08, { wait: i * 0.05 })), skid: () => hiss(0.13, 0.13, 2600, { to: 1500 }), bump: () => { tone(170, 60, 0.3, 0.4); hiss(0.3, 0.35, 600, { to: 220 }); [4, 2, 0].forEach((n, i) => tone(note(n) / 2, note(n) / 2.03, 0.3, 0.12, { type: 'triangle', wait: 0.3 + i * 0.17 })); tune?.(0.35, 900, 0.1); },
};
export const lively = () => tune?.(1, 18000, 0.3);
