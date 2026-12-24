import { audio } from '../../core/audio';
import { line, type Notes, Tune } from '../shows/kit';
import { type Cut, PACE } from './cutter';

/** The pianist in the pit has seen the film twice and improvises. All of it was written for this theatre. */
const RAG = 'E5:0.5 F5:0.5 G5:0.5 C6:1 A5:0.5 G5:1 | E5:0.5 F5:0.5 G5:0.5 E5:1 D5:0.5 C5:1 | D5:0.5 E5:0.5 F5:0.5 B5:1 A5:0.5 F5:1 | E5:0.5 G5:0.5 F5:0.5 D5:0.5 C5:1 G4:1 | A5:0.5 G#5:0.5 A5:0.5 C6:1 A5:0.5 F5:1 | G5:0.5 F#5:0.5 G5:0.5 C6:1 G5:0.5 E5:1 | F5:0.5 E5:0.5 D5:0.5 F5:1 A5:0.5 B5:1 | C6:1 G5:0.5 E5:0.5 C5:2';
const RAG_L = 'C3:1 E4+G4:1 G2:1 E4+G4:1 | C3:1 E4+G4:1 G2:1 E4+G4:1 | D3:1 F4+A4:1 G2:1 F4+B4:1 | C3:1 E4+G4:1 G2:1 F4+B4:1 | F2:1 A3+C4:1 C3:1 A3+C4:1 | E3:1 E4+G4:1 C3:1 E4+G4:1 | D3:1 F4+A4:1 G2:1 F4+B4:1 | C3:1 E4+G4:1 C2+C3:2';
/** Somebody walks about and does not know what stands behind them. */
const STROLL = 'G4:0.5 .:0.5 C5:0.5 .:0.5 E5:0.5 D5:0.5 C5:1 | A4:0.5 .:0.5 D5:0.5 .:0.5 F5:0.5 E5:0.5 D5:1 | B4:0.5 .:0.5 D5:0.5 .:0.5 G5:0.5 F5:0.5 D5:1 | C5:0.5 E5:0.5 D5:0.5 B4:0.5 C5:2', STROLL_L = 'C3:1 G3:1 C3:1 G3:1 | D3:1 A3:1 D3:1 A3:1 | G2:1 D3:1 G2:1 D3:1 | C3:1 G3:1 C3:1 .:1';
/** On tiptoe, in a minor key, with a look over the shoulder in every other bar. */
const CREEP = 'A3:0.5 .:0.5 E4:0.5 .:0.5 A4:0.5 G#4:0.5 A4:1 | F4:0.5 .:0.5 D4:0.5 .:0.5 E4:2 | A3:0.5 .:0.5 E4:0.5 .:0.5 C5:0.5 B4:0.5 C5:1 | B4:0.5 A4:0.5 G#4:0.5 F4:0.5 E4:2', CREEP_L = 'A2:0.5 .:1.5 E3:0.5 .:1.5 | D3:0.5 .:1.5 G#2+E3:2 | A2:0.5 .:1.5 E3:0.5 .:1.5 | E2:0.5 .:0.5 F2:0.5 .:0.5 G#2+E3:2';
const WALTZ = 'G4:1 C5:1 E5:1 | D5:2 B4:1 | A4:1 D5:1 F5:1 | E5:3 | E5:1 G5:1 B5:1 | A5:2 F5:1 | E5:1 D5:1 B4:1 | C5:3', WALTZ_L = 'C3:1 E4+G4:1 E4+G4:1 | G2:1 F4+B4:1 F4+B4:1 | D3:1 F4+A4:1 F4+A4:1 | C3:1 E4+G4:1 E4+G4:1 | C3:1 E4+G4:1 E4+G4:1 | F2:1 A3+C4:1 A3+C4:1 | G2:1 F4+B4:1 F4+B4:1 | C3:1 E4+G4:1 C2:1';

/** Something over and over from one second to another, with holes in it where the hands are off the keys. */
function vamp(from: number, to: number, bpm: number, over: string, under: string, hush: [number, number][], loud = 1): Notes {
  const one = [...line(over, 0, loud), ...line(under, 0, loud * 0.62)], long = Math.max(...one.map((n) => n[0] + n[2])), out: Notes = [], k = 60 / bpm;
  for (let b = 0; from + b * k < to; b += Math.ceil(long / 4) * 4) for (const [a, n, l, v] of one) { const t = from + (a + b) * k; if (t < to - 0.05 && !hush.some(([p, q]) => t >= p && t < q)) out.push([t, n, Math.min(l * k, to - t), v]); }
  return out;
}
const chord = (t: number, notes: string, s: number, v = 1): Notes => line(`${notes}:${s}`, 0, v).map(([, n, l, q]) => [t, n, l, q]);

/** The music for a film, made for its cuts: hands off the keys whenever something hits somebody, a chord when it lands. */
export function pit(c: Cut, level: () => number): Tune {
  const at = (w: string) => c.noises.filter((n) => n[1] === w).map((n) => n[0]), out: Notes = [], hush: [number, number][] = [...at('hit').map((t): [number, number] => [t - 0.05, t + 1.0]), ...at('law').map((t): [number, number] => [t - 0.05, t + 2.4]), ...at('pot').map((t): [number, number] => [t - 1.3, t + 3.2])];
  const cards = c.shots.filter((s) => s.card), scene = (n: number) => { const l = c.shots.filter((s) => s.take === n); return l.length ? [l[0].at, l.at(-1)!.at + l.at(-1)!.s] : null; };
  out.push(...line('G4:0.5 A4:0.5 B4:0.5 C5:0.5 D5:0.5 E5:0.5 G5:1 E5:0.5 C5:1.5', 0, 1).map(([b, n, l, v]): [number, number, number, number] => [0.5 + b * 0.42, n, l * 0.42, v]), ...line('G2+G3:3 C3+E4:1 G3+B3+F4:1 C3+E4+G4:2', 0, 0.7).map(([b, n, l, v]): [number, number, number, number] => [0.5 + b * 0.42, n, l * 0.42, v]));
  const crack = at('crack')[0], down = at('down')[0];
  for (let n = 0; n < 6; n++) {
    const s = scene(n); if (!s) continue; const house = crack !== undefined && crack >= s[0] && crack < s[1];
    const lion = at('chin').find((t) => t >= s[0] && t < s[1]);
    if (lion) { // creeping, and a lullaby from the moment it is comfortable
      const near = Math.min(...at('met').filter((t) => t > s[0])); out.push(...vamp(s[0], near, 132, CREEP, CREEP_L, [...hush, ...at('scare').map((t): [number, number] => [t - 0.05, t + 1.1])]));
      for (let t = near + 0.2, i = 0; t < lion - 0.5; t += 0.32, i++) out.push([t, [45, 51][i % 2], 0.2, 0.55]); out.push(...vamp(lion + 0.5, s[1] - 0.6, 118, WALTZ, WALTZ_L, hush, 0.7));
    } else if (!house) out.push(...vamp(s[0], s[1] - 0.6, 176, RAG, RAG_L, hush));
    else {
      out.push(...vamp(s[0], crack - 0.1, 126, STROLL, STROLL_L, hush, 0.9));
      // A tremolo that grows until the house is there. Then nothing at all, and then a waltz for somebody with a sandwich.
      for (let t = crack + 0.35, i = 0; t < down - 0.02; t += 0.075, i++) { const v = 0.22 + 0.75 * ((t - crack) / (down - crack)) ** 1.6; out.push([t, [44, 50, 53, 59][i % 4] + (t > crack + (down - crack) * 0.6 ? 3 : 0), 0.12, v]); if (i % 8 === 0) out.push([t, 32, 0.5, v * 0.9]); }
      out.push(...chord(down, 'C2+G2+C3', 1.6, 1.3), ...vamp(down + 1.25, s[1] - 0.6, 150, WALTZ, WALTZ_L, hush, 0.75));
    }
    out.push(...chord(s[1] - 0.45, 'G3+B3+F4', 0.35, 0.8), ...chord(s[1] + 0.05, 'C3+E4+G4+C5', 1.8, 0.8));
  }
  for (const t of at('hit')) out.push(...chord(t + 1.02, 'C3+Eb4+Gb4', 0.4, 0.7)); for (const t of at('law')) out.push(...chord(t + 1.95, 'C2+C3+G3', 0.9, 1)); for (const t of at('pot')) out.push(...chord(t + 1.35, 'Bb3+D4+F4', 0.5, 0.5), ...chord(t + 2.05, 'A3+C4+Eb4', 0.5, 0.5), ...chord(t + 2.85, 'C2+C3+G3', 0.9, 0.9));
  const inner = cards.slice(1, -1); inner.forEach((s, i) => { if (s.s < 1.6) { out.push(...chord(s.at + 0.02, i % 2 ? 'G5+B5' : 'E5+C6', 0.2, 0.9), ...chord(s.at + 0.26, i % 2 ? 'G5+B5' : 'E5+C6', 0.4, 0.9)); return; } if (c.shots[c.shots.indexOf(s) - 1]?.card || s.at < 6) out.push(...chord(s.at + 0.15, 'F3+A3+C4+F4', 0.9, 0.55), ...chord(s.at + 1.1, 'G3+B3+D4+G4', 1.0, 0.55)); });
  const end = cards.at(-1)!; out.push(...line('C5:0.5 E5:0.5 G5:0.5 A5:0.5 G5:0.5 E5:0.5 D5:0.5 B4:0.5 C5+E5+C6:3', 0, 1).map(([b, n, l, v]): [number, number, number, number] => [end.at + 0.2 + b * 0.36, n, l * 0.4, v]), ...line('C3+G3:2 F3+A3:1 G2+F3:1 C2+C3+G3:3', 0, 0.8).map(([b, n, l, v]): [number, number, number, number] => [end.at + 0.2 + b * 0.36, n, l * 0.4, v]));
  return new Tune([out], 60, (f, s, v, t) => { const L = v * level() * 0.10; audio.tone(f, L, Math.min(0.9, 0.2 + s * 0.9), 'triangle', t, 0.004); audio.tone(f * 2.003, L * 0.35, Math.min(0.5, 0.14 + s * 0.4), 'sine', t, 0.003); audio.tone(f * 4.01, L * 0.1, 0.07, 'sine', t, 0.002); });
}

/** Whatever is at hand in the pit: a drum, a slide whistle, a bell without a cow. */
export function effect(what: string, n = 0, k = 1) {
  switch (what) {
    case 'whoosh': audio.hiss(500, 1.4, 0.16 * k, 0.24, 0, 0.09, 'bandpass', 1900); break;
    case 'hit': audio.play('bump', 0.7 * k); audio.tone(620, 0.14 * k, 0.09, 'triangle', 0, 0.001, 430); if (n === 0) audio.tone(260, 0.1 * k, 1.3, 'sine', 0.12, 0.05, 1250); else audio.tone(190, 0.14 * k, 0.5, 'sine', 0.03, 0.01, 520); break;
    case 'law': audio.play('bump', 0.7 * k); audio.tone(880, 0.12 * k, 0.5, 'triangle', 0, 0.001, 860); audio.tone(1330, 0.05 * k, 0.4, 'sine', 0, 0.001); audio.tone(950, 0.07 * k, 0.8, 'sine', 0.62, 0.05, 170); break;
    case 'thud': audio.tone(74, 0.42 * k, 0.32, 'sine', 0, 0.002, 44); audio.hiss(150, 0.7, 0.45 * k, 0.16, 0, 0.002, 'lowpass'); break;
    case 'pop': audio.play('pop', 0.9 * k); break;
    case 'crack': for (const t of [0, 0.11, 0.3]) { audio.hiss(1500, 1.6, 0.3 * k, 0.06, t, 0.001); audio.tone(300 - t * 200, 0.1 * k, 0.06, 'triangle', t, 0.001, 180); } audio.play('creak', 0.8 * k); break;
    case 'down': audio.tone(58, 0.6 * k, 0.9, 'sine', 0, 0.002, 32); audio.hiss(170, 0.5, 0.9 * k, 0.6, 0, 0.002, 'lowpass'); audio.hiss(2400, 0.4, 0.2 * k, 1.1, 0.02, 0.01); break;
    case 'pot': audio.tone(1080, 0.2 * k, 0.4, 'triangle', 0, 0.001, 1060); audio.tone(1630, 0.09 * k, 0.3, 'sine', 0, 0.001); audio.hiss(2600, 1.2, 0.16 * k, 0.09, 0.42, 0.001); audio.tone(300, 0.07 * k, 1.2, 'sine', 0.2, 0.06, 240); break;
    case 'pull': for (let i = 0; i < 17; i++) audio.hiss(1900 + 300 * (i % 2), 3, 0.09 * k, 0.03, i * 0.122, 0.001); break;
    case 'scare': audio.play('roar', 0.4 * k); audio.tone(300, 0.12 * k, 0.55, 'sine', 0.05, 0.02, 1500); audio.hiss(700, 1.6, 0.12 * k, 0.5, 0.75, 0.1, 'bandpass', 2600); break;
    case 'yawn': audio.tone(210, 0.1 * k, 1.5, 'sawtooth', 0, 0.3, 90, [500, 1.2]); audio.hiss(420, 0.8, 0.12 * k, 1.3, 0.1, 0.4); break;
    case 'chin': audio.tone(70, 0.3 * k, 0.3, 'sine', 0, 0.003, 46); audio.tone(196, 0.08 * k, 0.5, 'triangle', 0.35, 0.02, 180); break;
    case 'snore': for (const t of [0, 1.7]) { audio.hiss(180, 1.2, 0.2 * k, 0.8, t, 0.35); audio.tone(900, 0.03 * k, 0.6, 'sine', t + 0.85, 0.1, 620); } break;
    case 'hole': audio.tone(420, 0.11 * k, 0.75, 'sine', 0, 0.06, 1240); break;
  }
}
/** What one hears on the lot: wood on straw hat, and nobody in a pit. */
export function real(what: string, n = 0) {
  switch (what) {
    case 'whoosh': audio.hiss(420, 1.2, 0.2, 0.22, 0, 0.08, 'bandpass', 1300); break;
    case 'hit': audio.tone(n === 2 ? 170 : 240, 0.28, 0.09, 'triangle', 0, 0.001, 130); audio.hiss(900, 0.9, 0.4, 0.05, 0, 0.001); break;
    case 'law': audio.tone(420, 0.2, 0.14, 'triangle', 0, 0.001, 390); audio.hiss(900, 0.9, 0.36, 0.05, 0, 0.001); break;
    case 'pot': audio.tone(760, 0.16, 0.1, 'triangle', 0, 0.001, 700); audio.hiss(2600, 1.2, 0.25, 0.1, 0.44, 0.001); break;
    case 'pop': audio.hiss(1300, 1.2, 0.08, 0.05); break;
    case 'hole': break;
    default: effect(what, n, 1);
  }
}
/** A crank, a claw and a loose screw: one picture. */
export const crank = (i: number, k = 1) => { audio.hiss(i % 2 ? 2300 : 1750, 2.6, 0.035 * k, 0.026, 0, 0.001); if (i % 8 === 0) audio.tone(210, 0.012 * k, 0.05, 'triangle', 0, 0.002, 160); };
void PACE;
