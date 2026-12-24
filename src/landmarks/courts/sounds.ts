import { audio } from '../../core/audio';

const r = Math.random;
/** Ball sports, made of a few notes and some noise. `v` is the speed of the touch, `n` how near it is. */
export const sound = {
  bounce(v: number, n: number) { const k = Math.min(1, v / 7) * n; if (k < 0.01) return; audio.tone(108 + r() * 10, 0.28 * k, 0.09, 'sine', 0, 0.002, 64); audio.tone(330 + r() * 30, 0.10 * k, 0.07, 'triangle', 0, 0.002, 240); audio.hiss(480, 0.8, 0.30 * k, 0.05, 0, 0.001); }, // the upper part is for small speakers
  rim(v: number, n: number) { const k = Math.min(1, 0.25 + v / 5) * n; audio.tone(418 + r() * 30, 0.11 * k, 0.42, 'triangle', 0, 0.001); audio.tone(1105 + r() * 60, 0.045 * k, 0.3, 'sine', 0, 0.001); audio.hiss(900, 1.4, 0.10 * k, 0.05, 0, 0.001); },
  board(v: number, n: number) { const k = Math.min(1, 0.3 + v / 6) * n; audio.tone(172, 0.22 * k, 0.13, 'triangle', 0, 0.002, 118); audio.hiss(640, 1, 0.28 * k, 0.07, 0, 0.001); },
  post(v: number, n: number) { audio.tone(232, 0.12 * Math.min(1, v / 5) * n, 0.5, 'triangle', 0, 0.001); },
  /** Chain-link gives and rattles. */
  fence(v: number, n: number) { const k = Math.min(1, 0.2 + v / 9) * n; for (let i = 0; i < 6; i++) audio.tone(1500 + r() * 1500, 0.018 * k, 0.07 + r() * 0.1, 'triangle', i * 0.022 + r() * 0.015, 0.001); audio.hiss(3600, 0.9, 0.13 * k, 0.2, 0, 0.004); audio.hiss(320, 0.8, 0.2 * k, 0.08, 0, 0.002); },
  /** `how`: 0 nothing but net, 1 off the board, 2 after some dancing on the ring. */
  net(n: number, chain: boolean, how = 0) {
    if (chain) { const m = how === 2 ? 5 : how ? 7 : 9; for (let i = 0; i < m; i++) audio.tone(2300 + r() * 2300 - how * 350, 0.028 * n, 0.10 + r() * 0.12, 'triangle', i * (how === 2 ? 0.034 : 0.02) + r() * 0.012, 0.001); audio.hiss(5600 - how * 900, 0.8, 0.12 * n, 0.26, 0, 0.02); } else if (how === 2) audio.hiss(2500, 0.6, 0.18 * n, 0.24, 0, 0.05, 'bandpass', 1000); else if (how) audio.hiss(3200, 0.6, 0.22 * n, 0.18, 0, 0.03, 'bandpass', 1300); else { audio.hiss(4300, 0.55, 0.3 * n, 0.15, 0, 0.018, 'bandpass', 1500); audio.hiss(6500, 0.8, 0.07 * n, 0.09, 0.03, 0.01); }
  },
  hands(n = 1) { audio.hiss(620, 0.8, 0.26 * n, 0.05, 0, 0.002); },
  /** Both palms on a ball that arrives. */
  slap(n = 1) { audio.hiss(1250, 0.9, 0.34 * n, 0.035, 0, 0.001); audio.hiss(560, 0.8, 0.3 * n, 0.06, 0.008, 0.001); audio.tone(150, 0.10 * n, 0.05, 'triangle', 0, 0.001, 100); },
  /** Rubber on dry paving. */
  squeak(n = 1) { const f = 1750 + r() * 500; audio.tone(f, 0.035 * n, 0.07, 'sawtooth', 0, 0.008, f * 1.22); audio.tone(f * 1.5, 0.016 * n, 0.06, 'triangle', 0.01, 0.008, f * 1.7); audio.hiss(2600, 2.2, 0.06 * n, 0.06, 0, 0.006); },
  /** A hand on the ring, and the whole basket behind it. */
  dunk(good: boolean, n = 1) { audio.tone(196, 0.24 * n, 0.5, 'triangle', 0, 0.001, 150); audio.tone(418, 0.14 * n, 0.6, 'triangle', 0.01, 0.001); audio.hiss(500, 0.8, (good ? 0.4 : 0.25) * n, 0.12, 0, 0.001); if (!good) audio.tone(612, 0.10 * n, 0.3, 'triangle', 0.02, 0.001); },
  /** Plastic crate: a ball taken out of it, or the crate set down. */
  crate(n = 1) { audio.tone(265 + r() * 40, 0.09 * n, 0.05, 'triangle', 0, 0.001, 190); audio.hiss(1500, 1.4, 0.16 * n, 0.035, 0, 0.001); audio.hiss(820, 1.2, 0.12 * n, 0.05, 0.03, 0.001); },
  tick(n = 1) { audio.hiss(3400, 4, 0.10 * n, 0.018, 0, 0.001); audio.tone(1900, 0.022 * n, 0.02, 'square', 0, 0.001); },
  /** The bell of a kitchen timer. */
  ring(n = 1) { for (let i = 0; i < 13; i++) { audio.tone(2093, 0.055 * n, 0.16, 'triangle', i * 0.052, 0.001); audio.tone(3130, 0.026 * n, 0.12, 'sine', i * 0.052, 0.001); } },
  /** Three tones before it begins, the last one higher. */
  count(last: boolean) { audio.tone(last ? 1047 : 698, last ? 0.13 : 0.10, last ? 0.4 : 0.14, 'triangle', 0, 0.004); },
  /** A new best, quietly. */
  chord(n = 1) { [392, 494, 587, 784].forEach((f, i) => audio.tone(f, 0.05 * n, 1.5, 'triangle', i * 0.035, 0.03)); },
  /** A bit of chalk on paving. */
  chalk(n = 1) { for (let i = 0; i < 2; i++) audio.hiss(2900 + r() * 500, 1.6, 0.10 * n, 0.12, i * 0.2, 0.03, 'bandpass', 2300); },
  /** Racket on ball: a dull one is off the middle of the strings. */
  strings(clean: number, n: number) { const f = 520 + 170 * clean; audio.tone(f, 0.20 * n, 0.075, 'triangle', 0, 0.001, f * 0.62); audio.hiss(1500 + 700 * clean, 1.1, 0.22 * n * (0.5 + 0.5 * clean), 0.045, 0, 0.001); },
  felt(v: number, n: number) { const k = Math.min(1, v / 7) * n; if (k < 0.01) return; audio.tone(235 + r() * 20, 0.16 * k, 0.05, 'triangle', 0, 0.001, 150); audio.hiss(860, 0.9, 0.18 * k, 0.035, 0, 0.001); },
  whoosh(n = 1) { audio.hiss(700, 0.7, 0.07 * n, 0.16, 0, 0.05, 'bandpass', 1500); },
  tape(n: number) { audio.tone(150, 0.12 * n, 0.09, 'sine', 0, 0.003, 90); audio.hiss(520, 0.7, 0.42 * n, 0.14, 0, 0.004); },
};
