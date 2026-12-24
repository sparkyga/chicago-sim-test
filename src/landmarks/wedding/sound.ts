import { audio } from '../../core/audio';
import { BEARER, GUEST, GUESTS, steps, T, TRIP, whereIs } from './plot';
import { AGAIN, beats, DANCE, hertz, MARCH, pace, WALTZ, type Note } from './score';
import { catAt } from './stage';

const { max, min, random, floor, PI } = Math;
/** A reed: a little breath, two tones that are not quite one, and it dies as soon as he is off it. */
function reed(f: number, s: number, v: number, at: number) {
  const L = 0.034 * v; for (const [k, q] of [[1, 1], [1.004, 0.7]] as const) { audio.tone(f * k, L * q, s * 0.9, 'sawtooth', at, 0.03, f * k, [f * 2.4, 0.9]); audio.tone(f * k, L * q * 0.55, max(0.08, s * 0.35), 'square', at, max(0.03, s * 0.55), f * k * 0.996, [f * 3.1, 1.1]); }
  audio.hiss(f * 3, 1.2, 0.006 * v, s * 0.5, at, 0.02);
}
/** A comb of steel: the tooth and its overtone, that is all. */
function tooth(f: number, v: number, at: number) { audio.tone(f, 0.050 * v, 1.5, 'sine', at, 0.002); audio.tone(f * 3.98, 0.016 * v, 0.35, 'sine', at, 0.001); audio.tone(f * 8.6, 0.006 * v, 0.07, 'sine', at, 0.001); }
/** Said by a rat. `to` above 1 asks. */
export function squeak(f: number, s: number, to: number, v = 1, at = 0) { audio.tone(f, 0.030 * v, s, 'triangle', at, 0.018, f * to, [f * 1.4, 1.3]); audio.tone(f * 1.99, 0.010 * v, s * 0.7, 'sine', at, 0.014, f * 1.99 * to); audio.hiss(f * 1.8, 3, 0.006 * v, s * 0.5, at, 0.01); }

/** Everything one hears, by the second of the show. Tells itself what lies between the last picture and this one. */
export class Sound {
  private last = -1; private due = 0; private paw = 0; private rolled = 0;
  /** From here on, without catching up on what was before. */
  from(t: number) { this.last = t; }
  play(t: number, quiet: boolean) {
    const a = this.last, d = t - a; this.last = t; if (d <= 0 || d > 0.5 || quiet) return;
    const was = (s: number) => a < s && t >= s, ahead = 0.1, notes = (N: Note[], t0: number, voice: (n: Note, late: number) => void) => { for (const n of N) { const s = t0 + n.t; if (a + ahead < s && t + ahead >= s) voice(n, max(0, s - t)); } };
    const blow = (n: Note, at: number) => { const h = n.wrong ? 1 : 0; reed(hertz(n.step, 60, h), n.long, 1, at); reed(hertz(n.step + 2, 60, h), n.long, 0.72, at); audio.hiss(900, 1.2, 0.012, 0.03, at); };
    notes(MARCH, T.organ, blow); notes(AGAIN, T.bride + 0.15, blow);
    notes(WALTZ, T.dance, (n, at) => { tooth(hertz(n.step, 72), 0.95, at); tooth(hertz(n.step - 2, 72), 0.55, at + 0.012); if (n.step === 0 || n.step === 4) tooth(hertz(n.step - 7, 60), 0.5, at); });
    // Feet. So many and so small that one only hears that there are some.
    if ((this.due -= d) < 0) { const n = steps(a, t); if (n) { this.due = 0.034; audio.hiss(3100 + random() * 1700, 1.8, 0.0035 * min(3, n) ** 0.7, 0.018, 0, 0.002); } }
    if ((t > T.organ + 13.6 && t < T.groom + 5) || (t > T.bride + 13.6 && t < T.vows + 3)) if (floor(t * 2.8) !== floor(a * 2.8)) audio.hiss(floor(t * 2.8) % 2 ? 1900 : 1300, 1.4, 0.008, 0.14, 0, 0.05); // out of breath
    if (t > T.ribbon && t < T.flat && floor(t * 11) !== floor(a * 11)) audio.hiss(2300, 0.9, 0.010, 0.07, 0, 0.02); if (was(T.flat + 0.75) || was(T.flat + 0.87)) { audio.tone(1900, 0.03, 0.06); audio.tone(2870, 0.018, 0.05); }
    // The groom: me. Him. And whoever has something to say about the train.
    if (was(37.5)) squeak(2100, 0.13, 1.12); if (was(37.8)) squeak(2350, 0.12, 1.1); if (was(38.65)) squeak(1900, 0.12, 1.05); if (was(38.9)) squeak(1750, 0.3, 0.72);
    if (was(TRIP + 0.05)) { squeak(3300, 0.2, 0.6, 1.3); audio.hiss(1500, 0.8, 0.02, 0.35, 0.15, 0.05); } if (was(55.2)) squeak(3100, 0.12, 1.3);
    // Squeak. Squeak? Squeak.
    if (was(57.15)) { squeak(1500, 0.16, 1.05, 1.2); squeak(1560, 0.34, 0.74, 1.2, 0.2); } if (was(58.75)) { squeak(1480, 0.14, 1.04, 1.1); squeak(1560, 0.4, 1.5, 1.1, 0.18); } if (was(64)) { squeak(1520, 0.2, 1.1, 1.3); squeak(1620, 0.22, 1.05, 1.3, 0.26); squeak(1580, 0.55, 0.62, 1.3, 0.52); }
    if (t > T.tears && t < T.ring - 0.8 && floor(t * 4.6) !== floor(a * 4.6)) { const f = 2300 + random() * 1500; squeak(f, 0.09 + random() * 0.12, 0.8, 0.30 + random() * 0.3); if (random() < 0.12) audio.hiss(1200, 0.7, 0.014, 0.2, 0.05, 0.02, 'bandpass', 500); }
    // The ring comes on its edge, falls, and sings on its rim until it lies.
    if (t > T.ring - 0.4 && t < T.think) { const p = whereIs(GUEST + BEARER[0], t), q = whereIs(GUEST + BEARER[0], a); this.rolled += Math.hypot(p.x - q.x, p.z - q.z); if (this.rolled > 0.018) { this.rolled = 0; audio.tone(5200 + random() * 500, 0.006, 0.03); audio.hiss(4200, 2.4, 0.007, 0.03); } }
    if (was(T.think + 3.32)) for (let i = 0, s = 0; i < 26; i++) { audio.tone(4180 + i * 14, 0.030 * 0.93 ** i, 0.09, 'sine', s, 0.002); audio.tone(6350, 0.014 * 0.92 ** i, 0.05, 'sine', s, 0.001); s += 0.095 * 0.89 ** i + 0.012; }
    const u = t - T.dance; if (u > 0 && u < DANCE) { const k = pace(u), n = beats(u) * 4, m = beats(a - T.dance) * 4; if (floor(n) !== floor(m)) audio.tone(6900, 0.0035 * k, 0.05); if (floor(n / 4) !== floor(m / 4) && k > 0.05) audio.hiss(5200, 3, 0.004, 0.09, 0, 0.03); }
    // Fourteen candles at once, and then nothing.
    if (was(T.eyes)) { audio.hiss(700, 0.5, 0.10, 0.35, 0, 0.012, 'bandpass', 260); audio.hiss(2600, 0.8, 0.03, 0.12); }
    if (t > T.eyes + 0.1 && t < T.nod + 7) { const c = catAt(t); this.paw += c.pace * d; if (this.paw > 0.17) { this.paw = 0; audio.hiss(150 + random() * 40, 0.8, 0.11, 0.09, 0, 0.012, 'lowpass'); audio.hiss(900, 0.7, 0.008, 0.05, 0.01); } }
    if (was(T.gift + 0.02)) { audio.hiss(420, 0.9, 0.06, 0.08); audio.hiss(2400, 1.0, 0.014, 0.10, 0.02); }
    if (was(T.nod + 0.2)) for (let i = 0; i < 16; i++) audio.tone(27, 0.055, 0.05, 'sawtooth', i * 0.042, 0.01, 26, [190, 1.1]); // half a purr
    for (let j = 0; j < GUESTS; j++) { const s = T.light + 0.15 * (j >> 1) + (j % 2) * 0.07; if (was(s)) { audio.hiss(3000 + j * 90, 1.2, 0.010, 0.05); audio.hiss(900, 0.7, 0.008, 0.16, 0.02, 0.04); } }
    if (was(T.open + 0.5)) audio.hiss(3400, 1.1, 0.02, 0.3, 0, 0.1); if (was(T.open + 1.3)) audio.hiss(500, 0.8, 0.04, 0.1);
    if ((t > 113.3 && t < T.rice - 0.2) || (t > T.rice + 1.8 && t < T.leave + 0.8)) if (floor(t * 9) !== floor(a * 9)) squeak(1900 + random() * 1700, 0.08 + random() * 0.08, 1 + random() * 0.4, 0.55);
    for (let j = 0; j < GUESTS; j++) if (was(T.rice + ((j * 5) % 14) * 0.17 + 0.62)) audio.tone(5200 + (j % 5) * 420, 0.014, 0.025, 'triangle');
    if (was(T.shoe + 3.75)) { audio.tone(1750, 0.032, 0.07); audio.tone(2610, 0.02, 0.05); } if (was(T.shoe + 4.3)) { squeak(3000, 0.10, 1.2, 1); squeak(3250, 0.14, 1.25, 1, 0.16); }
    void PI;
  }
}
