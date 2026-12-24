import { audio } from '../../core/audio';

const { min, max, random: r } = Math;
/** Golf, made of a few notes and some noise. `L` is how near it is, 0 to 1. */
export const golf = {
  /** The putter: a tap is a tick, a long putt a knock. */
  putt(s: number, L = 1) { audio.tone(1240 - 260 * s, (0.07 + 0.1 * s) * L, 0.035 + 0.03 * s, 'triangle', 0, 0.001, 760 - 180 * s); audio.hiss(2300 - 700 * s, 1.6, (0.14 + 0.34 * s) * L, 0.03, 0, 0.001); if (s > 0.35) audio.tone(205, 0.07 * s * L, 0.05, 'sine', 0, 0.002, 130); },
  wall(f: number, L = 1) { audio.tone(560 + f * 150 + r() * 30, 0.10 * min(1, f / 1.4) * L, 0.05, 'triangle', 0, 0.001, 400); audio.hiss(1500, 1.4, 0.28 * min(1, f / 1.6) * L, 0.035, 0, 0.001); },
  /** It falls in and rattles, each knock sooner and softer than the one before. */
  cup(L = 1) { let t = 0; for (let i = 0; i < 5; i++) { const q = 0.62 ** i; audio.tone(470 - i * 22 + r() * 14, 0.12 * q * L, 0.055, 'triangle', t, 0.001, 330); audio.hiss(900, 1.2, 0.16 * q * L, 0.03, t, 0.001); t += 0.095 * 0.72 ** i; } audio.tone(168, 0.10 * L, 0.16, 'sine', 0.01, 0.004, 128); },
  lip(L = 1) { audio.tone(780, 0.07 * L, 0.05, 'triangle', 0, 0.001, 590); audio.tone(520, 0.04 * L, 0.09, 'triangle', 0.05, 0.001, 440); },
  hop(f: number, L = 1) { audio.hiss(500, 0.9, 0.12 * min(1, f) * L, 0.04); },
  pipe(L = 1) { audio.hiss(260, 2, 0.14 * L, 0.34, 0, 0.05); audio.tone(142, 0.03 * L, 0.3, 'triangle', 0, 0.05, 118); },
  off(L = 1) { audio.hiss(900, 0.6, 0.08 * L, 0.1); },
  /** Club on ball: pure, thin (a high click) or fat (mostly ground). `big` is 0 for a wedge, 1 for a driver. */
  strike(how: 'pure' | 'thin' | 'fat', big: number, L = 1) {
    if (how === 'pure') { audio.tone(980 + 620 * big, 0.15 * L, 0.05 + 0.05 * big, 'triangle', 0, 0.001, 620 + 240 * big); audio.hiss(2100 + 700 * big, 1.3, 0.55 * L, 0.04, 0, 0.001); audio.tone(3100, 0.03 * big * L, 0.12, 'sine', 0, 0.001); }
    else if (how === 'thin') { audio.tone(1900 + 300 * big, 0.12 * L, 0.03, 'square', 0, 0.001, 1500); audio.hiss(3400, 2, 0.42 * L, 0.025, 0, 0.001); }
    else { audio.hiss(230, 0.8, 0.8 * L, 0.10, 0, 0.002, 'lowpass'); audio.tone(620, 0.08 * L, 0.035, 'triangle', 0.012, 0.001, 380); audio.hiss(1500, 0.6, 0.12 * L, 0.12, 0.02, 0.01); }
  },
  /** The club through the air. */
  swish(k: number, L = 1) { audio.hiss(420, 0.7, 0.17 * k * L, 0.17, 0, 0.11, 'bandpass', 1500); },
  /** Down on the grass. */
  land(L: number) { audio.hiss(300, 0.8, 0.5 * L, 0.09); },
  net(L: number) { audio.hiss(900, 0.7, 0.35 * L, 0.25); },
  /** One soft chord for a new best. Nobody claps. */
  best() { [392, 494, 587, 784].forEach((f, i) => audio.tone(f, [0.05, 0.045, 0.045, 0.022][i], 2.1, 'sine', i * 0.03, 0.14)); audio.tone(196, 0.05, 2.3, 'triangle', 0, 0.16); },
  /** The freight elevator: a door, two and a half seconds of motor, a stop. */
  lift(seconds: number) { audio.hiss(700, 0.7, 0.3, 0.35, 0, 0.12, 'bandpass', 320); audio.tone(84, 0.14, 0.12, 'square', 0.36, 0.004, 60); audio.tone(56, 0.13, seconds, 'sawtooth', 0.5, 0.25, 60); audio.hiss(150, 0.8, 0.4, seconds, 0.5, 0.3, 'lowpass'); for (let t = 0.8; t < seconds; t += 0.42) audio.hiss(900, 2, 0.05, 0.04, t, 0.002); audio.tone(70, 0.2, 0.2, 'square', seconds + 0.1, 0.004, 44); audio.tone(1568, 0.06, 0.7, 'sine', seconds + 0.45); },
};
void max;
