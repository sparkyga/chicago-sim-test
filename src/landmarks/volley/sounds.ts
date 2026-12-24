import { audio } from '../../core/audio';

const r = Math.random;
/** Beach volleyball, made of a few notes and some noise. `n` is how near it is, 0 to 1. */
export const sound = {
  /** Two forearms: one dull thump right after the other. */
  pass(q: number, n: number) { if (n < 0.01) return; for (const [at, k] of [[0, 1], [0.028, 0.7]]) { audio.tone(190 + r() * 16, 0.24 * k * n, 0.07, 'sine', at, 0.002, 104); audio.hiss(840 + 260 * q, 0.8, 0.46 * k * n, 0.045, at, 0.001); } },
  /** Fingertips. */
  set(n: number) { if (n < 0.01) return; audio.tone(392 + r() * 30, 0.12 * n, 0.06, 'triangle', 0, 0.002, 300); audio.hiss(1900, 0.8, 0.3 * n, 0.04, 0, 0.003); audio.hiss(950, 0.8, 0.2 * n, 0.05, 0.06, 0.008); },
  /** An open hand on the ball. */
  hit(v: number, n: number) { if (n < 0.01) return; const k = 0.5 + 0.5 * v; audio.hiss(1450 + 800 * v, 0.8, 1.15 * k * n, 0.05, 0, 0.001); audio.hiss(3300, 0.7, 0.5 * k * v * n, 0.018, 0, 0.001); audio.tone(300 + 110 * v, 0.34 * k * n, 0.09, 'triangle', 0, 0.001, 128); audio.tone(94, 0.2 * k * n, 0.12, 'sine', 0, 0.002, 60); },
  tip(n: number) { if (n < 0.01) return; audio.tone(330, 0.13 * n, 0.06, 'triangle', 0, 0.002, 240); audio.hiss(1100, 0.8, 0.34 * n, 0.04, 0, 0.002); },
  /** Hands in the way of a hard one. */
  block(n: number) { if (n < 0.01) return; audio.hiss(1200, 0.9, 0.5 * n, 0.06, 0, 0.001); audio.tone(210, 0.32 * n, 0.12, 'triangle', 0, 0.001, 96); audio.hiss(700, 0.9, 0.3 * n, 0.06, 0.03, 0.001); },
  /** The ball lands in sand, or in snow. */
  sand(v: number, n: number, snow: boolean) { const k = Math.min(1, v / 13) * n; if (k < 0.01) return; audio.hiss(snow ? 950 : 420, 0.6, 0.4 * k, 0.13, 0, 0.004, 'lowpass', snow ? 420 : 170); audio.tone(82, 0.24 * k, 0.09, 'sine', 0, 0.002, 52); audio.hiss(2600, 0.5, 0.07 * k, 0.2, 0.03, 0.03); },
  step(k: number, n: number, snow: boolean) { const v = k * n; if (v < 0.012) return; audio.hiss(snow ? 1500 + r() * 500 : 620 + r() * 260, 0.6, (snow ? 0.2 : 0.24) * v, snow ? 0.1 : 0.08, 0, 0.012); },
  /** A dive: cloth and sand. */
  dive(n: number) { if (n < 0.01) return; audio.hiss(560, 0.5, 0.2 * n, 0.36, 0, 0.03, 'lowpass', 210); audio.hiss(2400, 0.5, 0.12 * n, 0.45, 0.05, 0.08); audio.tone(92, 0.13 * n, 0.12, 'sine', 0.03, 0.004, 54); },
  net(v: number, n: number) { const k = Math.min(1, 0.35 + v / 18) * n; if (k < 0.01) return; audio.hiss(520, 0.7, 0.4 * k, 0.16, 0, 0.005); audio.hiss(2900, 0.7, 0.12 * k, 0.3, 0.02, 0.03); audio.tone(118, 0.12 * k, 0.12, 'sine', 0, 0.004, 78); },
  /** "Mine": two notes, whistled. */
  mine(n: number) { if (n < 0.01) return; audio.tone(1480, 0.034 * n, 0.07, 'sine', 0, 0.012, 1560); audio.tone(1865, 0.038 * n, 0.12, 'sine', 0.1, 0.014, 1790); },
  /** The rings meet: hardly there, and brighter when it was the very moment. */
  now(perfect: boolean) { if (perfect) { audio.tone(1175, 0.045, 0.14, 'sine', 0, 0.003); audio.tone(1568, 0.04, 0.22, 'sine', 0.045, 0.003); } },
  /** A handful of people who like it. */
  claps(people: number, n: number, long = 1.3) { if (n < 0.01) return; for (let p = 0; p < people; p++) { const every = 0.21 + r() * 0.07; for (let t = r() * 0.25; t < long * (0.6 + 0.4 * r()); t += every * (0.93 + 0.14 * r())) audio.hiss(1250 + p * 130 + r() * 250, 1.2, (0.12 + 0.05 * r()) * n, 0.04, t, 0.001); } },
  /** One flat clap of two hands. */
  five(n: number) { if (n < 0.01) return; audio.hiss(1400, 0.8, 1.3 * n, 0.05, 0, 0.001); audio.tone(420, 0.2 * n, 0.06, 'triangle', 0, 0.001, 210); },
  fire(n: number) { if (n < 0.01) return; audio.hiss(2200 + r() * 1800, 1.6, (0.08 + 0.16 * r()) * n, 0.02 + r() * 0.03, 0, 0.001); },
};
