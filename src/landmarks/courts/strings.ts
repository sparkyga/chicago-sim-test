import { audio } from '../../core/audio';

const r = Math.random, { min, max } = Math;
/** In a hall every sound comes back twice, softer and duller. */
let hall = 0;
const echo = (f: (n: number, at: number, dull: number) => void, n: number) => { f(n, 0, 1); if (hall) { f(n * 0.2 * hall, 0.11, 0.7); f(n * 0.09 * hall, 0.23, 0.5); } };

/** Tennis and pickleball, made of a few notes and some noise. `n` is how near it is. */
export const strings = {
  /** 1 in a hall, 0 outside. */
  room(k: number) { hall = k; },
  /** Racket on ball: crisp when it was perfect, full when it was good, dull when it was off the middle. `v` is how hard. */
  hit(q: number, perfect: boolean, v: number, n: number) {
    if (n < 0.004) return;
    const k = 0.55 + 0.45 * min(1, v);
    echo((l, at, d) => {
      if (perfect) { audio.tone(705 * d, 0.24 * l * k, 0.085, 'triangle', at, 0.001, 430 * d); audio.tone(1410 * d, 0.07 * l * k, 0.05, 'sine', at, 0.001, 1100 * d); audio.hiss(2350 * d, 1.3, 0.3 * l * k, 0.04, at, 0.001); } else if (q > 0.45) { const f = 540 + 120 * q; audio.tone(f * d, 0.21 * l * k, 0.075, 'triangle', at, 0.001, f * 0.62 * d); audio.hiss((1450 + 600 * q) * d, 1.1, 0.24 * l * k, 0.045, at, 0.001); } else { audio.tone((300 + 160 * q) * d, 0.2 * l * k, 0.07, 'triangle', at, 0.001, 190 * d); audio.hiss(760 * d, 0.9, 0.26 * l * k, 0.05, at, 0.001); }
    }, n);
  },
  /** A paddle: hollow, and higher when it is hit well. */
  paddle(q: number, perfect: boolean, v: number, n: number) {
    if (n < 0.004) return;
    const f = perfect ? 1180 : 900 + 160 * q, k = 0.6 + 0.4 * min(1, v);
    echo((l, at, d) => { audio.tone(f * d, 0.17 * l * k, 0.045, 'square', at, 0.001, f * 0.86 * d); audio.tone(f * 0.5 * d, 0.13 * l * k, 0.06, 'triangle', at, 0.001, f * 0.42 * d); audio.hiss(2600 * d, 1.6, 0.16 * l * k, 0.02, at, 0.001); }, n);
  },
  /** The ball on the ground: hard court, clay, snow, or the hollow one. */
  bounce(v: number, n: number, on: 'hard' | 'clay' | 'snow' | 'hollow') {
    const k = min(1, v / 7) * n;
    if (k < 0.008) return;
    echo((l, at, d) => {
      if (on === 'hollow') { audio.tone((620 + r() * 30) * d, 0.12 * l, 0.04, 'triangle', at, 0.001, 520 * d); audio.hiss(1900 * d, 1.2, 0.1 * l, 0.02, at, 0.001); } else if (on === 'snow') { audio.hiss(420, 0.6, 0.22 * l, 0.07, at, 0.004); audio.tone(150, 0.08 * l, 0.05, 'sine', at, 0.002, 100); } else { const c = on === 'clay' ? 0.72 : 1; audio.tone((235 + r() * 20) * c * d, 0.16 * l, 0.05, 'triangle', at, 0.001, 150 * c * d); audio.hiss((on === 'clay' ? 520 : 860) * d, 0.9, 0.18 * l, on === 'clay' ? 0.055 : 0.035, at, 0.001); }
    }, k);
  },
  /** The band of the net, and the wire that hums after it. */
  tape(n: number, hard = 1) { audio.tone(150, 0.13 * n, 0.09, 'sine', 0, 0.003, 90); audio.hiss(520, 0.7, 0.42 * n, 0.14, 0, 0.004); audio.tone(92, 0.05 * n * hard, 0.5, 'triangle', 0.01, 0.01, 84); },
  /** Wind screen or chain link behind the court. */
  fence(n: number) { audio.hiss(1700, 0.8, 0.2 * n, 0.22, 0, 0.004, 'bandpass', 900); for (let i = 0; i < 4; i++) audio.tone(1500 + r() * 1400, 0.012 * n, 0.08, 'triangle', 0.02 + i * 0.03, 0.001); },
  whoosh(hard: number, n = 1) { audio.hiss(560 + 300 * hard, 0.7, (0.05 + 0.05 * hard) * n, 0.15, 0, 0.05, 'bandpass', 1300 + 700 * hard); },
  /** Soles on a hard court when somebody stops short. */
  squeak(n: number) { const f = 1500 + r() * 700; audio.tone(f, 0.035 * n, 0.07, 'sawtooth', 0, 0.012, f * 1.22); audio.hiss(2600, 3, 0.04 * n, 0.07, 0, 0.01); },
  /** Feet that slide on clay. */
  slide(n: number, long: number) { audio.hiss(900, 0.5, 0.11 * n, max(0.12, min(0.5, long)), 0, 0.04, 'bandpass', 480); },
  step(n: number, on: 'hard' | 'clay' | 'snow' | 'hollow') { if (on === 'snow') audio.play('step-soft', n); else if (on === 'clay') audio.hiss(420 + r() * 160, 0.6, 0.3 * n, 0.07, 0, 0.008); else audio.play('step', n * 0.7); },
  /** Two or three people on the bench. */
  clap(n: number, times = 2) { for (let i = 0; i < times; i++) for (const o of [0, 0.045 + r() * 0.03]) audio.hiss(1400 + r() * 600, 1.1, 0.16 * n, 0.045, i * 0.27 + o, 0.001); },
  /** The ball against a hand or a racket that just plays with it. */
  tap(n: number) { audio.tone(420, 0.08 * n, 0.05, 'triangle', 0, 0.001, 300); audio.hiss(1100, 1, 0.08 * n, 0.03, 0, 0.001); },
  toss(n: number) { audio.hiss(900, 0.6, 0.03 * n, 0.12, 0, 0.03); },
  /** A point, softly: up when it is mine, down when it is not. */
  point(mine: boolean) { const f = mine ? [523, 659] : [392, 330]; f.forEach((v, i) => audio.tone(v, 0.032, 0.28, 'triangle', i * 0.09, 0.006)); },
};
