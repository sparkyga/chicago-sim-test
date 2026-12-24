import { audio } from '../../../core/audio';
import { line, organ, Tune } from '../../shows/kit';
import { AT, hoist, LAST, FIRST, MOMENTS as M, order, rain, STEPS, STRETCH, turning, wave, WAVES, yearAt, YEARS_END } from './story';

/** The noises of the scoreboard: steel plates on steel hooks, a belt, an organ, rain on tin. `L` is how loud it is where the player sits. */
const rnd = Math.random;
/** From left to right as the slots hang, a quarter of the way to either side. */
const side = (x: number, f: () => void) => { audio.pan = Math.max(-1, Math.min(1, x)) * 0.35; f(); audio.pan = 0; };

/** A big plate falls on its hooks. */
export function clack(v = 1, x = 0, at = 0, pitch = 1) { side(x, () => { const p = pitch * (0.96 + rnd() * 0.08); audio.hiss(1700 * p, 0.9, 0.34 * v, 0.045, at, 0.001); audio.tone(612 * p, 0.10 * v, 0.13, 'triangle', at, 0.001, 540 * p); audio.tone(1490 * p, 0.045 * v, 0.17, 'sine', at, 0.001); audio.tone(2330 * p, 0.018 * v, 0.1, 'sine', at, 0.001); audio.tone(150, 0.12 * v, 0.06, 'sine', at, 0.002, 90); }); }
/** A small one turns over. */
const tick = (v: number, at: number, p = 1) => { audio.hiss(2900 * p * (0.8 + rnd() * 0.4), 1.6, 0.13 * v, 0.022, at, 0.001); audio.tone(1080 * p * (0.9 + rnd() * 0.25), 0.024 * v, 0.045, 'triangle', at, 0.001); };
/** Several in the space of a frame: more of them are louder, not more notes. */
function ticks(n: number, v: number, p = 1) { if (n <= 0) return; const k = Math.min(3, n), l = Math.min(1.5, 0.7 + 0.18 * n) * v; for (let i = 0; i < k; i++) tick(l * (i ? 0.7 : 1), 0.012 + rnd() * 0.035, p); }
/** A hinge that nobody has oiled since 1937. */
const squeak = (long: number, v: number, f = 1) => { for (let t = 0, i = 0; t < long; i++) { const d = 0.10 + rnd() * 0.09, a = (780 + 260 * (t / long) + 120 * Math.sin(i * 1.7)) * f; audio.tone(a, 0.020 * v, d, 'sawtooth', t, 0.02, a * (1.04 + rnd() * 0.10), [a * 2.6, 2.2]); audio.tone(a * 1.5, 0.007 * v, d * 0.9, 'sine', t, 0.02, a * 1.58); t += d * 0.92; } };
const thud = (v: number, at = 0) => { audio.tone(96, 0.2 * v, 0.13, 'sine', at, 0.003, 52); audio.hiss(260, 0.7, 0.12 * v, 0.06, at, 0.002, 'lowpass'); };

/** Four bars to stretch to: a tune of our own on the organ of the ballpark. */
const waltz = new Tune([
  line('E5:1.5 F5:0.5 E5:1 | C5:2 G4:1 | A4:1 C5:1 D5:1 | C5:3', 0, 1),
  line('C3:1 E4+G4:0.7 .:0.3 E4+G4:0.7 .:0.3 | A2:1 E4+A4:0.7 .:0.3 E4+A4:0.7 .:0.3 | F2:1 F4+A4:0.7 .:0.3 G2:1 | C3:1 E4+G4:0.7 .:0.3 E4+G4:1', 0, 0.55),
], 60 / STRETCH.beat, (f, s, v, at) => organ(f, s, v * 1.05, at));

/** Two hands, alone in a ballpark: the scoreboard answers, then the upper deck. */
export function clap(v = 1) { audio.play('clap', 0.8 * v); for (const [at, l, f] of [[0.28, 0.11, 1150], [0.55, 0.055, 800], [0.92, 0.024, 600]] as const) audio.hiss(f, 0.8, l * v, 0.09, at, 0.004); }
/** Somebody up there claps back. Once. */
export function answer() { audio.hiss(1250, 1, 0.13, 0.07, 0, 0.002); for (const [at, l, f] of [[0.21, 0.06, 900], [0.47, 0.034, 700], [0.83, 0.016, 520]] as const) audio.hiss(f, 0.8, l, 0.1, at, 0.006); }
/** The switch of the floodlights. */
export const lamps = (on: boolean) => { audio.tone(on ? 74 : 62, 0.16, 0.22, 'sine', 0, 0.003, 44); audio.hiss(900, 0.8, 0.12, 0.05, 0, 0.001); audio.tone(120, 0.012, on ? 0.5 : 0.25, 'square', 0.02, 0.01, 120, [700, 2]); };

/** Everything that happens between two frames, `a` and `b` seconds into the story. */
export function hear(a: number, b: number, L = 1) {
  const at = (s: number) => a < s && b >= s, slot = (n: number) => (n - 5.5) / 5;
  audio.loop('wind', (0.05 + 0.05 * Math.sin(b * 0.37)) * L, 0.75);
  if (!waltz || b <= a) return;
  // Small plates, and the big waves.
  const calm = b > AT.years && b < 62 ? 0.8 : b > AT.sevens && b < 70 ? 0.5 : 0.85; ticks(turning(a, b), calm * L);
  const k = wave(b); if (k) { const [w, long] = WAVES[k]; let n = 0; for (let i = 0; i < 240; i++) { const s = w + order(k, Math.floor(i / 30), i % 30) * long; if (s > a && s <= b) n++; } ticks(n, (k === 'ten' ? 1.25 : 0.8) * L, k === 'ten' ? 0.8 + 0.55 * ((b - w) / long) : 1); if (k === 'ten' && n) audio.hiss(420 + 500 * ((b - w) / long), 0.7, 0.05 * L, 0.1, 0, 0.03); }
  // The years: the last figure falls every time, and in the end it is one roar of steel.
  for (let n = 0; n <= LAST - FIRST; n++) if (at(yearAt(n))) { const s = Math.max(0, n - 40) / 67; clack((n < 38 ? 0.62 : 0.34) * L, 0.1, 0, 1 + s * 0.35); if (n > 38) audio.hiss(500 + 900 * s, 0.6, (0.05 + 0.10 * s) * L, 0.12, 0, 0.02); if (n === 37) { audio.play('bleat', 0.35 * L); } }
  if (at(YEARS_END + 0.06)) { audio.tone(196, 0.03 * L, 1.6, 'sine', 0, 0.01); audio.tone(519, 0.014 * L, 1.1, 'sine', 0, 0.01); }
  // One after the other.
  if (at(M.hung)) { clack(L, slot(10)); squeak(0.5, 0.25 * L, 0.8); }
  for (const s of M.push) if (at(s + 0.05)) squeak(0.42, 0.55 * L, s === M.push[0] ? 1 : 1.2);
  if (at(M.push[1] + 0.36)) clack(0.4 * L, slot(10), 0, 1.2);
  for (const s of [M.pat + 0.1, M.pat + 0.34]) if (at(s)) audio.hiss(520, 0.8, 0.12 * L, 0.05, 0, 0.003);
  for (const [s, x] of [[M.two + 0.5, 2.5], [M.four + 0.5, 5.5]] as const) if (at(s)) { clack(0.8 * L, slot(x)); clack(0.8 * L, slot(x), 0.075, 1.08); }
  for (const [s, x] of [[M.two + 1.85, 2.5], [M.four + 1.85, 5.5]] as const) if (at(s)) { clack(0.3 * L, slot(x), 0, 1.3); clack(0.3 * L, slot(x), 0.09, 1.4); }
  for (const [s, x] of [[M.away[0] + 0.75, 2.5], [M.away[1] + 0.75, 5.5]] as const) if (at(s)) { clack(0.5 * L, slot(x), 0, 0.8); clack(0.5 * L, slot(x), 0.06, 0.85); }
  if (at(M.seven + 0.5)) clack(0.8 * L, slot(7)); if (at(27.05 + 0.26)) clack(0.3 * L, slot(10), 0, 1.4);
  for (const s of M.tight) if (at(s)) for (let i = 0; i < 5; i++) audio.tone(210 + i * 34 + rnd() * 20, 0.022 * L, 0.06, 'sawtooth', i * 0.065, 0.01, 260 + i * 40, [900, 2]);
  if (at(M.near + 0.4)) clack(0.7 * L, slot(8)); if (at(M.back + 0.4)) clack(0.6 * L, slot(7), 0, 0.92); if (at(M.gone + 0.45)) clack(0.45 * L, slot(7), 0, 0.8);
  if (b > M.creak && b < M.snap && rnd() < 0.24) audio.tone(180 + rnd() * 160, 0.02 * L, 0.05, 'sawtooth', 0, 0.008, 300, [1000, 2]);
  if (at(M.snap)) side(slot(10), () => { audio.hiss(3200, 0.7, 0.42 * L, 0.05, 0, 0.001); audio.tone(880, 0.10 * L, 0.16, 'triangle', 0, 0.001, 170); audio.tone(1900, 0.03 * L, 0.25, 'sine', 0.42, 0.001); audio.tone(1420, 0.02 * L, 0.2, 'sine', 0.61, 0.001); });
  if (at(M.six + 0.5)) clack(0.8 * L, slot(9)); if (at(M.turn[0])) squeak(M.turn[1] - M.turn[0], L); if (at(M.turn[1])) clack(0.7 * L, slot(9)); if (at(M.nine + 0.6)) clack(0.5 * L, slot(9), 0, 0.8);
  if (b > STRETCH.from && b < 69.6) waltz.play(b - STRETCH.from, L); else if (b < STRETCH.from) waltz.rewind();
  for (let i = 0; i < 7; i++) if (at(AT.sevens + 0.8 + i * 0.09)) clack(0.45 * L, slot(i + 1), 0, 1 + i * 0.03);
  // Rain: a hush, and single drops on tin.
  const wet = rain(b);
  if (wet > 0) { audio.loop('rain', 0.30 * wet * L); if (rnd() < (b - a) * 9 * wet) { const f = 900 + rnd() * 1900; side(rnd() * 2 - 1, () => { audio.tone(f, (0.008 + 0.016 * rnd()) * L, 0.07, 'sine', 0, 0.001, f * 0.82); audio.hiss(f * 1.6, 3, 0.02 * L, 0.02, 0, 0.001); }); } }
  if (at(M.roof[0] + 0.55)) { audio.hiss(700, 0.6, 0.16 * L, 0.12, 0, 0.03); thud(0.3 * L, 0.05); }
  for (let i = 0; i < 7; i++) if (at(72.4 + 1.75 * i + 2.5)) { const f = [880, 784, 659, 587, 523, 440, 392][i]; audio.tone(f, 0.05 * L, 0.7, 'sine', 0, 0.002, f * 0.995); audio.tone(f * 2.01, 0.014 * L, 0.3, 'sine', 0, 0.002); }
  // Steps of steel, no hurry.
  if (at(M.rise + 0.5)) clack(0.8 * L, slot(1), 0, 0.9);
  for (const [s, n] of STEPS) if (at(s + 0.4)) { clack(0.85 * L, slot(n), 0, 0.9); thud(0.8 * L); }
  if (at(97.0)) { clack(0.5 * L, slot(9.5), 0, 1.2); audio.tone(523, 0.045 * L, 1.4, 'sine', 0.02, 0.004); audio.tone(784, 0.03 * L, 1.3, 'sine', 0.06, 0.004); }
  if (at(97.65)) { clack(0.5 * L, slot(9)); clack(0.5 * L, slot(10), 0.02, 1.1); }
  // A rope through a block, and its hook against the mast.
  const h = hoist(b); if (h > 0 && h < 1) { const q = Math.floor(b / 0.42); if (q !== Math.floor(a / 0.42)) { audio.tone(310 + 40 * (q % 2), 0.016 * L, 0.16, 'sawtooth', 0, 0.03, 350 + 30 * (q % 2), [1100, 3]); audio.hiss(1500, 0.9, 0.03 * L, 0.2, 0, 0.06); if (q % 2) audio.tone(1870, 0.020 * L, 0.34, 'sine', 0.05, 0.001); } } else if (at(AT.flag + 4.25)) { audio.tone(1870, 0.04 * L, 0.6, 'sine', 0, 0.001); audio.hiss(600, 0.6, 0.12 * L, 0.14, 0.1, 0.03); }
  if (at(M.swap + 0.75)) clack(0.9 * L, slot(9)); if (at(M.swap + 0.93)) clack(0.9 * L, slot(8), 0, 1.06);
}
/** Begin again. */
export const rewind = () => waltz.rewind();
