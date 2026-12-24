import { audio } from '../../core/audio';
import { line, organ, Tune } from '../shows/kit';

/** The organ in the booth: tin pipes, a paper roll, and as little rehearsal as possible. Everything on the roll was written for it. */
const pipe = (level: () => number) => (f: number, s: number, v: number, t: number) => organ(f, s, v * level(), t);

/** Four bars, before every game. */
export const hello = (level: () => number) => new Tune([
  line('G4:0.5 C5:0.5 E5:0.5 G5:0.5 | A5:0.5 G5:0.5 E5:1 | F5:0.5 D5:0.5 B4:0.5 D5:0.5 | C5:0.5 G4+E5:0.5 C5:0.75', 0, 0.8),
  line('C3:0.5 E4+G4:0.5 G2:0.5 E4+G4:0.5 | C3:0.5 E4+G4:0.5 A2:0.5 E4+A4:0.5 | D3:0.5 F4+A4:0.5 G2:0.5 F4+B4:0.5 | C3:0.5 G2:0.5 C3+E4:0.75', 0, 0.5),
], 168, pipe(level));
/** She has won. Again. */
export const bird = (level: () => number) => new Tune([
  line('E5:0.33 F5:0.33 G5:0.34 C6:1 A5:0.5 C6:0.5 G5:1 | E5:0.33 F5:0.33 G5:0.34 E5:0.5 D5:0.5 C5:1.5', 0, 0.9),
  line('C3:0.5 E4+G4:0.5 F2:0.5 F4+A4:0.5 F2:0.5 F4+A4:0.5 C3:0.5 E4+G4:0.5 | C3:0.5 E4+G4:0.5 G2:0.5 F4+B4:0.5 C3+E4+G4:1.5', 0, 0.55),
], 172, pipe(level));
/** Nobody has. */
export const nobody = (level: () => number) => new Tune([line('E4+G4:0.7 D#4+F#4:1.3', 0, 0.8), line('.:0.7 B2:1.3', 0, 0.6)], 132, pipe(level));

/** The tune at the far end of the roll. The paper is as new there; the bellows are not ready for it. */
const CUT = 4.35, SAG = 0.75;
export const visitor = (level: () => number) => new Tune([
  line('D5:0.75 D5:0.25 G5:1 B5:1 A5:0.5 G5:0.5 | A5:0.75 F#5:0.25 D5:1 E5:0.5 F#5:0.5 G5:1 | B5:0.75 C6:0.25 D6:1 C6:0.5 B5:0.5 A5:1 | G5+B5+D6:3', 0, 1),
  line('B4:1 D5:1 G5:1 F#5:1 | F#5:1 A4:1 C5:1 B4:1 | G5:1 B5:1 A5:1 F#5:1 | D5:3', 0, 0.5),
  line('G2:0.5 B3+D4:0.5 D3:0.5 B3+D4:0.5 G2:0.5 B3+D4:0.5 D3:0.5 C4+D4:0.5 | D3:0.5 C4+F#4:0.5 A2:0.5 C4+F#4:0.5 D3:0.5 C4+F#4:0.5 G2:0.5 B3+D4:0.5 | G2:0.5 B3+D4:0.5 D3:0.5 B3+D4:0.5 D3:0.5 C4+F#4:0.5', 0, 0.5),
], 138, (f, s, v, t) => { const L = v * level(); if (wind > CUT) return; if (wind > CUT - SAG) { const k = (wind - CUT + SAG) / SAG; for (const [m, q] of [[1, 1], [2, 0.3]] as const) audio.tone(f * m * (1 - 0.10 * k), L * 0.075 * q * (1 - 0.5 * k), 1.3, 'sine', t, 0.02, f * m * 0.52); return; } organ(f, s, L, t); });
/** Seconds into that tune, told by whoever plays it. */
let wind = 0;
export const blow = (t: number) => { wind = t; };
/** The last of the air. */
export const wheeze = (L: number) => { audio.hiss(900, 0.8, 0.12 * L, 1.7, 0, 0.1, 'bandpass', 240); audio.tone(196, 0.05 * L, 1.5, 'sine', 0, 0.05, 61); audio.play('click', 0.4 * L); };
export const RUNS = CUT;

/** Bill on glass. */
export const tock = (L: number) => { audio.tone(1240, 0.16 * L, 0.05, 'triangle', 0, 0.001, 820); audio.tone(420, 0.14 * L, 0.07, 'sine', 0, 0.001, 300); audio.hiss(3200, 1.2, 0.10 * L, 0.025, 0, 0.001); };
/** A lamp of the visitor's. */
export const set = (L: number) => { audio.tone(660, 0.09 * L, 0.09, 'triangle', 0, 0.002, 640); audio.hiss(1800, 1.4, 0.07 * L, 0.03, 0, 0.001); audio.tone(880, 0.03 * L, 0.25, 'sine', 0.03); };
/** A wheel with numbers goes on by one: hers is well oiled. */
export const wheel = (L: number, dry = false) => { for (let i = 0; i < 5; i++) audio.hiss(2600 - i * 200, 2, 0.06 * L, 0.02, i * 0.07, 0.001); if (dry) { audio.tone(1480, 0.035 * L, 0.55, 'sawtooth', 0.05, 0.12, 2050); audio.tone(1960, 0.03 * L, 0.5, 'sawtooth', 0.5, 0.1, 1300); } audio.tone(240, 0.12 * L, 0.08, 'triangle', dry ? 1.05 : 0.38, 0.002, 160); };
