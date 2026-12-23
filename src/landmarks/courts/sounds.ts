import { audio } from '../../core/audio';

const r = Math.random;
/** Ball sports, made of a few notes and some noise. `v` is the speed of the touch, `n` how near it is. */
export const sound = {
  bounce(v: number, n: number) { const k = Math.min(1, v / 7) * n; if (k < 0.01) return; audio.tone(108 + r() * 10, 0.28 * k, 0.09, 'sine', 0, 0.002, 64); audio.tone(330 + r() * 30, 0.10 * k, 0.07, 'triangle', 0, 0.002, 240); audio.hiss(480, 0.8, 0.30 * k, 0.05, 0, 0.001); }, // the upper part is for small speakers
  rim(v: number, n: number) { const k = Math.min(1, 0.25 + v / 5) * n; audio.tone(418 + r() * 30, 0.11 * k, 0.42, 'triangle', 0, 0.001); audio.tone(1105 + r() * 60, 0.045 * k, 0.3, 'sine', 0, 0.001); audio.hiss(900, 1.4, 0.10 * k, 0.05, 0, 0.001); },
  board(v: number, n: number) { const k = Math.min(1, 0.3 + v / 6) * n; audio.tone(172, 0.22 * k, 0.13, 'triangle', 0, 0.002, 118); audio.hiss(640, 1, 0.28 * k, 0.07, 0, 0.001); },
  post(v: number, n: number) { audio.tone(232, 0.12 * Math.min(1, v / 5) * n, 0.5, 'triangle', 0, 0.001); },
  net(n: number, chain: boolean) {
    if (chain) { for (let i = 0; i < 7; i++) audio.tone(2300 + r() * 2300, 0.028 * n, 0.10 + r() * 0.12, 'triangle', i * 0.022 + r() * 0.012, 0.001); audio.hiss(5600, 0.8, 0.12 * n, 0.26, 0, 0.02); } else audio.hiss(3900, 0.6, 0.26 * n, 0.17, 0, 0.025, 'bandpass', 1500);
  },
  hands(n = 1) { audio.hiss(620, 0.8, 0.26 * n, 0.05, 0, 0.002); },
  /** Racket on ball: a dull one is off the middle of the strings. */
  strings(clean: number, n: number) { const f = 520 + 170 * clean; audio.tone(f, 0.20 * n, 0.075, 'triangle', 0, 0.001, f * 0.62); audio.hiss(1500 + 700 * clean, 1.1, 0.22 * n * (0.5 + 0.5 * clean), 0.045, 0, 0.001); },
  felt(v: number, n: number) { const k = Math.min(1, v / 7) * n; if (k < 0.01) return; audio.tone(235 + r() * 20, 0.16 * k, 0.05, 'triangle', 0, 0.001, 150); audio.hiss(860, 0.9, 0.18 * k, 0.035, 0, 0.001); },
  whoosh(n = 1) { audio.hiss(700, 0.7, 0.07 * n, 0.16, 0, 0.05, 'bandpass', 1500); },
  tape(n: number) { audio.tone(150, 0.12 * n, 0.09, 'sine', 0, 0.003, 90); audio.hiss(520, 0.7, 0.42 * n, 0.14, 0, 0.004); },
};
