import { audio } from '../../core/audio';
import { line, type Notes, organ, Tune } from '../shows/kit';

/** The organist's piece: a flourish, eight bars of foxtrot, a big last chord. Written for this theatre. */
export function overture(level: () => number): Tune {
  const run = line('C4:0.25 E4:0.25 G4:0.25 Bb4:0.25 C5:0.25 E5:0.25 G5:0.25 Bb5:0.25 A5+F5+C5:2', 0, 0.8), low = line('C3:2 F2+C3:2', 0, 0.9), at = 4;
  const tune = line('A4:1 C5:0.5 F5:1 E5:0.5 D5:1 | C5:1.5 A4:0.5 C5:2 | Bb4:1 D5:0.5 G5:1 F5:0.5 E5:1 | D5:1.5 Bb4:0.5 D5:2 | C5:0.5 D5:0.5 E5:0.5 F5:0.5 G5:1 E5:1 | F5:0.5 G5:0.5 A5:1 F5:1 D5:1 | C5:1 F5:1 E5:0.5 D5:0.5 E5:1 | F5:3 .:1', at, 1);
  const alto = line('F4:2 A4:2 | A4:2 F4:2 | G4:2 Bb4:2 | Bb4:2 G4:2 | E4:2 Bb4:2 | A4:2 A4:1 F4:1 | A4:2 Bb4:2 | A4:3 .:1', at, 0.45);
  const oom = line('F2:1 A3+C4:1 C3:1 A3+C4:1 | F2:1 A3+C4:1 C3:1 A3+C4:1 | G2:1 Bb3+D4:1 D3:1 Bb3+D4:1 | G2:1 Bb3+D4:1 D3:1 Bb3+D4:1 | C3:1 Bb3+E4:1 G2:1 Bb3+E4:1 | F2:1 A3+C4:1 D3:1 A3+D4:1 | C3:1 A3+C4:1 C3:1 Bb3+E4:1 | F2:1 A3+C4:1 F2:1 .:1', at, 0.55);
  const last: Notes = line('C5+E5+G5+Bb5:1 F5+A5+C6:3.4', at + 32, 0.9).concat(line('C3+G3+E4:1 F2+C3+A3+C4:3.4', at + 32, 0.8));
  return new Tune([run, low, tune, alto, oom, last], 132, (f, s, v, t) => organ(f, s, v * level(), t));
}

/** A section of music at its own speed, placed at a second of the film and cut off at another. */
const place = (from: number, to: number, bpm: number, parts: Notes[], hush: [number, number][] = []): Notes => parts.flat().map(([b, n, l, v]) => [from + (b * 60) / bpm, n, (l * 60) / bpm, v] as [number, number, number, number]).filter(([t]) => t < to - 0.05 && !hush.some(([a, b]) => t >= from + a && t < from + b));

const GOAT = 'E5:0.5 G5:0.5 E5:0.5 C5:0.5 | D5:0.5 E5:0.5 D5:0.5 A4:0.5 | C5:0.5 .:0.5 C5:0.5 E5:0.5 | G5:1 .:1 | A5:0.5 G5:0.5 E5:0.5 G5:0.5 | F5:0.5 E5:0.5 D5:0.5 F5:0.5 | E5:0.5 C5:0.5 D5:0.5 B4:0.5 | C5:1 .:1';
const GOAT_L = 'C3:1 E4+G4:1 | D3:1 F4+A4:1 | C3:1 E4+G4:1 | G2:1 E4+G4:1 | F2:1 A3+C4:1 | D3:1 F4+A4:1 | G2:1 F4+B4:1 | C3:1 E4+G4:1';
const CREEP = 'A4:0.5 .:0.5 C5:0.5 .:0.5 | E5:0.5 .:0.5 D#5:0.5 E5:0.5 | F5:0.5 .:0.5 D5:0.5 .:0.5 | B4:0.5 C5:0.25 B4:0.25 A4:0.5 .:0.5 | A4:0.5 .:0.5 C5:0.5 .:0.5 | E5:0.5 .:0.5 G#5:0.5 .:0.5 | A5:0.5 G#5:0.5 E5:0.5 D#5:0.5 | E5:1 .:1';
const CREEP_L = 'A2:0.5 .:0.5 E3:0.5 .:0.5 | A2:0.5 .:0.5 E3:0.5 .:0.5 | D3:0.5 .:0.5 A2:0.5 .:0.5 | E3:0.5 .:0.5 G#2:0.5 .:0.5 | A2:0.5 .:0.5 E3:0.5 .:0.5 | C3:0.5 .:0.5 E3:0.5 .:0.5 | D3:1 D#3:1 | E3:1 E2:1';
const MARCH = 'C5:0.75 C5:0.25 F5:1 F5:1 A5:1 | G5:0.75 F5:0.25 E5:1 D5:1 C5:1 | Bb4:0.75 Bb4:0.25 D5:1 F5:1 G5:1 | E5:0.5 D5:0.5 E5:0.5 G5:0.5 F5:2', MARCH_L = 'F2:1 A3+C4:1 C3:1 A3+C4:1 | C3:1 Bb3+E4:1 G2:1 Bb3+E4:1 | Bb2:1 Bb3+D4:1 G2:1 Bb3+D4:1 | C3:1 Bb3+E4:1 F2:1 A3+C4:1';
const WALTZ = 'E4:2 G4:1 | A4:2 C5:1 | B4:1 A4:1 G4:1 | C5:3', WALTZ_L = 'C3:1 E3+G3:1 E3+G3:1 | F2:1 A3+C4:1 A3+C4:1 | G2:1 F3+B3:1 F3+B3:1 | C3:1 E3+G3:1 E3+G3:1';
const twice = (s: string) => `${s} | ${s}`;

/** Upright piano in the pit, following the cuts of the film. Beats are seconds. */
export function pit(level: () => number): Tune {
  const parts = [
    place(0.5, 3.8, 120, [line('G4:0.5 A4:0.5 B4:0.5 C5:1 E5:0.5 G5:1.5', 0, 1), line('G2+D3:1.5 C3+E4+G4:3', 0, 0.7)]),
    place(3.8, 14.8, 160, [line(twice(GOAT), 0, 1), line(twice(GOAT_L), 0, 0.6)], [[6.9, 7.8], [9.3, 10.2]]),
    place(16.4, 19.2, 100, [line('E4+G4+C5:2 D4+F4+B4:2', 0, 0.55)]),
    place(19.4, 30.0, 112, [line(twice(CREEP), 0, 0.9), line(twice(CREEP_L), 0, 0.7)], [[8.9, 9.9]]),
    place(31.6, 33.6, 100, [line('C4+Eb4+Gb4+A4:2.6', 0, 0.55)]),
    place(33.7, 41.3, 126, [line(twice(CREEP), 0, 0.9), line(twice(CREEP_L), 0, 0.7)], [[1.2, 1.85], [2.6, 3.15], [5.6, 6.6]]),
    place(42.6, 50.2, 126, [line(MARCH, 0, 1), line(MARCH_L, 0, 0.65)]),
    place(50.4, 53.4, 160, [line('G5:0.5 E5:0.5 C5:0.5 A4:0.5 G4:0.5 .:1.0 C5+E5+G5:1.5', 0, 0.8)]),
    place(53.4, 55.8, 80, [line('A3+C4+F4:1.5 G3+B3+F4:1.6', 0, 0.55)]),
    place(55.9, 63.0, 104, [line(WALTZ, 0, 1), line(WALTZ_L, 0, 0.5)]),
    place(63.2, 69.0, 176, [line(GOAT, 0, 1.1), line(GOAT_L, 0, 0.8), line(GOAT.replace(/5:/g, '6:').replace(/4:/g, '5:'), 0, 0.35)]),
    place(69.2, 71.6, 100, [line('C4+E4+G4+C5:3', 0, 0.6)]),
    place(71.7, 73.6, 160, [line('E5:0.5 G5:0.5 E5:0.5 C5:0.5 D5:0.5 E5:0.5 D5:0.5', 0, 0.8), line('C3:1 E4+G4:1 D3:1 F4+A4:1', 0, 0.5)]),
    place(73.9, 75.0, 120, [line('G4+B4+F5:0.9 C4+E4+G4+C5:1.2', 0, 1), line('G2:0.9 C2+C3:1.2', 0, 1)]),
    place(76.4, 77, 120, [line('C2+C3:1', 0, 0.8)]),
  ];
  return new Tune(parts, 60, (f, s, v, t) => { const L = v * level() * 0.11; audio.tone(f, L, Math.min(0.9, 0.22 + s * 0.9), 'triangle', t, 0.004); audio.tone(f * 2.003, L * 0.35, Math.min(0.5, 0.14 + s * 0.5), 'sine', t, 0.003); audio.tone(f * 3.99, L * 0.10, 0.07, 'square', t, 0.002); });
}

/** Noises that somebody in the pit makes with whatever is at hand. */
export function noise(name: string, v: number) {
  switch (name) {
    case 'munch': for (const [f, t] of [[2300, 0], [1500, 0.09]]) audio.hiss(f, 0.9, 0.20 * v, 0.055, t); break;
    case 'boing': audio.tone(150, 0.16 * v, 0.5, 'sine', 0, 0.01, 520); audio.tone(300, 0.06 * v, 0.4, 'triangle', 0.03, 0.01, 900); break;
    case 'whiff': audio.hiss(700, 1.6, 0.24 * v, 0.3, 0, 0.06, 'bandpass', 3000); audio.tone(900, 0.05 * v, 1.2, 'sine', 0.2, 0.02, 190); break;
    case 'sniff': for (const t of [0, 0.22, 0.4]) audio.hiss(2600, 1.4, 0.10 * v, 0.1, t, 0.04); break;
    case 'burp': audio.tone(118, 0.14 * v, 0.34, 'sawtooth', 0, 0.02, 66); audio.hiss(240, 1.2, 0.08 * v, 0.3, 0, 0.02); break;
    default: audio.play(name, v);
  }
}
