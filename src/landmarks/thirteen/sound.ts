import { audio } from '../../core/audio';
import { TOWER } from './plan';

const { min, max, random } = Math;
/** The partials of the church bells, an octave of them lower, and longer. */
const BELL: readonly [part: number, level: number, long: number][] = [[0.5, 0.55, 6.4], [1, 1, 4.6], [1.19, 0.5, 3.2], [1.5, 0.28, 2.4], [2, 0.42, 1.9], [2.75, 0.18, 0.9], [4.1, 0.08, 0.35]];
export const HZ = 185;

/** One stroke of the tower. `dead` is the thirteenth: the blow, and nothing after it. */
export function stroke(dead = false) {
  const L = audio.near(TOWER.x, TOWER.z, 400) * 0.17;
  if (L < 0.001) return;
  for (const [p, v, d] of BELL) audio.tone(HZ * 2 * p, L * v, dead ? 0.16 : d, 'sine', 0, 0.005);
  audio.hiss(900, 0.8, L * 0.5, 0.03, 0, 0.002, 'lowpass');
}

/** What comes before the first stroke: a catch falls, a fan runs up, a wire goes tight. */
export function throat() {
  const L = audio.near(TOWER.x, TOWER.z, 90);
  if (L < 0.01) return;
  audio.hiss(300, 1, 0.5 * L, 0.05); audio.tone(118, 0.12 * L, 0.10, 'triangle', 0, 0.002, 80);
  for (let i = 0; i < 15; i++) audio.hiss(1500 + i * 40, 3, 0.10 * L, 0.02, 0.18 + i * (0.105 - i * 0.0028), 0.002);
  audio.hiss(420, 2, 0.10 * L, 0.8, 0.35, 0.3, 'bandpass', 700); audio.tone(196, 0.02 * L, 0.5, 'sawtooth', 1.15, 0.12, 233, [700, 3]);
}

const SCALE = [0, 2, 5, 7, 9]; // D E G A B
/** Notes of the glass, low to high: D E G A B, twice. */
export const NOTES = [0, 1].flatMap((o) => SCALE.map((n) => 587.33 * 2 ** (o + n / 12)));
let last = 4;
/** A flake that is walked into. `small` from 0 to 1: the smaller, the higher. A tune does not jump about: from the last note at most three to either side. */
export function glass(small: number, pan = 0, level = 1) {
  const want = small * (NOTES.length - 1), i = Math.round(min(last + 3, max(last - 3, want))); last = i === last ? min(NOTES.length - 1, max(0, i + (random() < 0.5 ? 1 : -1))) : i;
  const f = NOTES[last], v = 0.05 * level * (1 - last * 0.045);
  audio.pan = max(-0.8, min(0.8, pan));
  audio.tone(f, v, 0.85 - last * 0.035, 'sine', 0, 0.002); audio.tone(f * 2.76, v * 0.32, 0.26, 'sine', 0, 0.001); audio.tone(f * 5.4, v * 0.12, 0.08, 'sine', 0, 0.001);
  audio.pan = 0;
  return last;
}

/** A honk at a fifth of its speed. What a goose says when somebody stands on it and it has not noticed yet. */
export function honk(i: number) {
  const f = 74 + ((i * 7) % 5) * 5;
  for (const [k, l] of [[1, 0.055], [2, 0.03], [3, 0.018]] as const) audio.tone(f * k, l, 0.55, 'sawtooth', 0, 0.12, f * k * 1.13, [420, 0.9]);
  for (const [k, l] of [[1.45, 0.075], [2.9, 0.04], [4.35, 0.02]] as const) audio.tone(f * k, l, 1.25, 'sawtooth', 0.5, 0.14, f * k * 0.86, [520, 0.8]);
}

/** Winding: half a turn of the crank, with the catch falling on every tooth. `n` counts half turns: the spring gets tighter. */
export function wind(x: number, z: number, n: number) {
  const L = audio.near(x, z, 60);
  if (L < 0.005) return;
  for (let i = 0; i < 6; i++) { audio.hiss(1900 + n * 45, 4, 0.16 * L, 0.02, i * 0.075, 0.001); audio.tone(420 + n * 14, 0.05 * L, 0.03, 'triangle', i * 0.075, 0.001); }
  audio.tone(96 + n * 3, 0.05 * L, 0.36, 'sawtooth', 0.05, 0.1, 104 + n * 3, [300, 1.2]);
}
/** Two drops from the oil can. */
export function oil(x: number, z: number) { const L = audio.near(x, z, 26); if (L < 0.01) return; for (const t of [0, 0.26]) { audio.hiss(2600, 5, 0.12 * L, 0.02, t, 0.001); audio.tone(980, 0.06 * L, 0.05, 'triangle', t, 0.002, 720); } }
/** Big, soft tick, close by. */
export function tick(level = 1) { audio.hiss(1500, 3, 0.20 * level, 0.02, 0, 0.001); audio.tone(620, 0.07 * level, 0.04, 'triangle', 0, 0.001, 480); }
/** Two fingers. */
export function snap(level = 1) { audio.hiss(2300, 1.6, 0.75 * level, 0.035, 0, 0.001); audio.hiss(900, 1.2, 0.35 * level, 0.05, 0.002, 0.001); }
/** A beak that closes on nothing. */
export function clack(L: number) { audio.tone(760, 0.10 * L, 0.03, 'triangle', 0, 0.001, 520); audio.hiss(1700, 3, 0.2 * L, 0.02); }
export function hinge(x: number, z: number, shut = false) {
  const L = audio.near(x, z, 60); if (L < 0.01) return;
  audio.tone(310, 0.018 * L, 0.7, 'sawtooth', 0, 0.2, 520, [1100, 5]); audio.tone(465, 0.012 * L, 0.5, 'sawtooth', 0.35, 0.15, 390, [1500, 5]);
  if (shut) { audio.tone(92, 0.3 * L, 0.14, 'sine', 0.85, 0.002, 60); audio.hiss(500, 1, 0.35 * L, 0.05, 0.85, 0.002, 'lowpass'); }
}
/** The first thing one hears again. */
export function wake() { audio.hiss(260, 0.5, 0.16, 2.6, 0, 0.5, 'bandpass', 520); audio.hiss(900, 0.4, 0.05, 1.8, 0.2, 0.6, 'bandpass', 600); }
