import { audio } from '../../core/audio';

/** Animal sounds, made from tones and noise. L is loudness, already scaled by distance. */
export const VOICES = {
  /** Two long roars, then short grunts. */
  lion(L: number) {
    [[0, 1.5, 1], [1.75, 1.3, 0.9]].forEach(([at, l, k]) => { audio.tone(92, 0.34 * L * k, l, 'sawtooth', at, 0.28, 55); audio.tone(139, 0.12 * L * k, l * 0.8, 'sawtooth', at + 0.05, 0.25, 84); audio.hiss(250, 0.6, 0.4 * L * k, l, at, 0.26, 'bandpass', 150); });
    for (let i = 0; i < 4; i++) { audio.tone(80, 0.24 * L * (1 - i * 0.18), 0.32, 'sawtooth', 3.3 + i * 0.52, 0.05, 56); audio.hiss(210, 0.7, 0.26 * L * (1 - i * 0.18), 0.32, 3.3 + i * 0.52, 0.05); }
  },
  huff(L: number) { for (const at of [0, 0.42]) { audio.hiss(330, 0.6, 0.34 * L, 0.24, at, 0.04, 'bandpass', 190); audio.tone(74, 0.14 * L, 0.2, 'sawtooth', at, 0.03, 58); } },
  /** Harbor seals grumble and snort. */
  seal(L: number) { for (const [at, f] of [[0, 230], [0.34, 250], [0.7, 215]]) audio.tone(f, 0.17 * L, 0.2, 'sawtooth', at, 0.03, f * 0.66); audio.hiss(900, 0.6, 0.2 * L, 0.22, 1.05, 0.02, 'bandpass', 500); },
  /** African penguins bray. */
  penguin(L: number) { for (let i = 0; i < 3; i++) { audio.tone(560, 0.06 * L, 0.12, 'sawtooth', i * 0.42, 0.03, 690); audio.tone(330, 0.11 * L, 0.2, 'sawtooth', i * 0.42 + 0.17, 0.03, 262); } audio.tone(350, 0.13 * L, 0.75, 'sawtooth', 1.3, 0.05, 240); },
  hum(L: number) { audio.tone(92, 0.2 * L, 1.3, 'triangle', 0, 0.3, 84); for (const [k, v] of [[2, 0.1], [3, 0.07], [5, 0.03]]) audio.tone(92 * k, v * L, 1.2, 'triangle', 0, 0.3, 84 * k); audio.hiss(620, 0.7, 0.26 * L, 0.3, 1.25, 0.05, 'bandpass', 300); },
  /** Zebras bark rather than neigh. */
  zebra(L: number) { for (let i = 0; i < 4; i++) { audio.tone(560, 0.07 * L, 0.09, 'sawtooth', i * 0.33, 0.02, 900); audio.tone(840, 0.08 * L, 0.13, 'sawtooth', i * 0.33 + 0.11, 0.02, 470); } },
  whinny(L: number) { for (let i = 0; i < 13; i++) audio.tone(1040 - i * 38, 0.085 * L * (1 - i * 0.045), 0.075, 'sawtooth', i * 0.082, 0.012, 860 - i * 34); audio.hiss(700, 0.8, 0.16 * L, 0.28, 1.2, 0.03, 'bandpass', 380); },
  snort(L: number) { audio.hiss(520, 0.5, 0.42 * L, 0.3, 0, 0.02, 'bandpass', 260); audio.hiss(430, 0.5, 0.3 * L, 0.34, 0.5, 0.03, 'bandpass', 220); audio.tone(66, 0.14 * L, 0.3, 'sawtooth', 0, 0.03, 52); },
  twitter(L: number) { for (let i = 0; i < 10; i++) audio.tone(1500 + ((i * 577) % 900), 0.045 * L, 0.05, 'triangle', i * 0.085, 0.008, 2300 - ((i * 311) % 700)); audio.tone(390, 0.1 * L, 0.6, 'sine', 1.0, 0.1, 330); },
  /** Knuckles, no: cupped hands on the chest. */
  chest(L: number) { for (let i = 0; i < 15; i++) { const k = 0.6 + 0.4 * Math.sin((i / 15) * Math.PI); audio.tone(292 + (i % 2) * 34, 0.34 * L * k, 0.06, 'triangle', 0.35 + i * 0.092, 0.002, 200); audio.hiss(820, 1.2, 0.3 * L * k, 0.035, 0.35 + i * 0.092, 0.002); } },
  hoot(L: number) { for (let i = 0; i < 7; i++) audio.tone(300 + i * 26, 0.08 * L * (0.4 + i * 0.1), 0.17, 'triangle', i * 0.25, 0.05, 390 + i * 40); audio.tone(620, 0.09 * L, 0.5, 'sawtooth', 1.8, 0.06, 900); audio.tone(640, 0.08 * L, 0.45, 'sawtooth', 2.3, 0.05, 860); },
  coo(L: number) { audio.tone(520, 0.12 * L, 0.42, 'sine', 0, 0.08, 780); audio.tone(560, 0.1 * L, 0.38, 'sine', 0.75, 0.07, 720); },
  camel(L: number) { for (let i = 0; i < 6; i++) audio.tone(118 - i * 3, 0.15 * L, 0.2, 'sawtooth', i * 0.16, 0.05, 96 + (i % 2) * 22); audio.hiss(300, 0.6, 0.12 * L, 0.8, 0.1, 0.2); },
  thump(L: number) { for (const at of [0.3, 0.95]) { audio.hiss(300, 0.7, 0.75 * L, 0.13, at, 0.003, 'bandpass', 170); audio.tone(150, 0.3 * L, 0.12, 'triangle', at, 0.003, 62); } audio.hiss(1300, 0.7, 0.2 * L, 0.16, 0, 0.02); audio.hiss(1100, 0.7, 0.16 * L, 0.14, 0.68, 0.02); },
  boom(L: number) { for (const [at, l, k] of [[0, 0.32, 1], [0.5, 0.32, 1], [1.05, 1.3, 1.15]]) { audio.tone(98, 0.24 * L * k, l, 'triangle', at, 0.06, 88); audio.tone(196, 0.13 * L * k, l, 'triangle', at, 0.06, 176); audio.tone(294, 0.07 * L * k, l * 0.9, 'triangle', at, 0.06, 264); } },
  deer(L: number) { audio.tone(236, 0.12 * L, 0.7, 'sawtooth', 0, 0.12, 152); audio.tone(210, 0.1 * L, 0.45, 'sawtooth', 0.95, 0.08, 140); },
  trumpet(L: number) { for (const [at, f, l] of [[0, 466, 0.22], [0.32, 494, 0.3], [0.85, 440, 0.26]]) { audio.tone(f, 0.085 * L, l, 'square', at, 0.03, f * 1.05); audio.tone(f * 2, 0.03 * L, l, 'sawtooth', at, 0.03); } },
  honk(L: number) { for (let i = 0; i < 5; i++) audio.tone(470 - (i % 2) * 70, 0.1 * L, 0.13, 'sawtooth', i * 0.21, 0.02, 390 - (i % 2) * 60); },
  chirp(L: number) { for (let i = 0; i < 6; i++) audio.tone(2300 - (i % 3) * 260, 0.055 * L, 0.09, 'sine', i * 0.13, 0.01, 1500); audio.hiss(1400, 0.4, 0.14 * L, 0.3, 0.9, 0.02, 'bandpass', 500); },
  /** A beaver warns the others with its tail. */
  slap(L: number) { audio.hiss(900, 0.4, 0.6 * L, 0.18, 0.5, 0.002, 'bandpass', 300); audio.tone(120, 0.3 * L, 0.1, 'triangle', 0.5, 0.002, 60); audio.hiss(1500, 0.5, 0.26 * L, 0.5, 0.56, 0.02, 'bandpass', 500); },
  howl(L: number) { audio.tone(340, 0.11 * L, 0.6, 'sine', 0, 0.35, 520); audio.tone(520, 0.13 * L, 1.7, 'sine', 0.75, 0.2, 455); audio.tone(1040, 0.02 * L, 1.6, 'sine', 0.75, 0.2, 910); audio.tone(430, 0.09 * L, 0.7, 'sine', 2.5, 0.1, 300); },
  moo(L: number) { audio.tone(118, 0.2 * L, 1.5, 'sawtooth', 0, 0.35, 156); audio.tone(236, 0.06 * L, 1.4, 'sawtooth', 0, 0.35, 312); audio.tone(150, 0.13 * L, 0.5, 'sawtooth', 1.6, 0.05, 104); },
  bleat(L: number) { audio.play('bleat', L); },
  oink(L: number) { for (const at of [0, 0.3, 0.52]) { audio.tone(168, 0.15 * L, 0.12, 'sawtooth', at, 0.02, 238); audio.hiss(520, 1.1, 0.3 * L, 0.13, at, 0.02); } },
  cluck(L: number) { for (let i = 0; i < 5; i++) audio.tone(i === 4 ? 780 : 560, 0.06 * L, i === 4 ? 0.2 : 0.05, 'square', i * 0.17 + (i === 4 ? 0.06 : 0), 0.01, i === 4 ? 1020 : 420); },
  crow(L: number) { for (const [at, f, l, to] of [[0, 620, 0.12, 700], [0.2, 760, 0.16, 820], [0.42, 820, 0.2, 980], [0.68, 980, 0.75, 520]]) { audio.tone(f, 0.075 * L, l, 'sawtooth', at, 0.03, to); audio.tone(f * 2, 0.02 * L, l, 'square', at, 0.03, to * 2); } },
} as const;
export type Voice = keyof typeof VOICES;
