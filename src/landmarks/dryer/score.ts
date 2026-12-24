import { audio } from '../../core/audio';
import { line, type Notes, Tune } from '../shows/kit';

/** The music of the film: a reed, a plucked bass, bells, and brushes that are really the dryer. 90 beats a minute, 8 to a turn, in G.
 *  His tune is a call of three notes and then room for an answer. There is one in turn 2, and after that not before turn 16. */
const BPM = 90, T = (turn: number, b = 0) => (turn - 1) * 8 + b;

/** A held sound of one's own on the desk: `wire` builds what sounds and hangs it on the envelope. */
function held(at: number, s: number, level: number, attack: number, release: number, pan: number, wire: (c: AudioContext, g: AudioNode, t: number, end: number) => void) {
  const d = audio.desk; if (!d || level < 0.0004) return;
  const { c, out } = d, g = c.createGain(), t = c.currentTime + at, end = t + Math.max(attack + 0.03, s);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(level, t + attack); g.gain.linearRampToValueAtTime(level * 0.76, t + attack + 0.12); g.gain.setValueAtTime(level * 0.76, Math.max(t + attack + 0.121, end)); g.gain.exponentialRampToValueAtTime(level * 0.004, Math.max(t + attack + 0.121, end) + release); g.gain.linearRampToValueAtTime(0, Math.max(t + attack + 0.121, end) + release + 0.02);
  if (pan) { const p = c.createStereoPanner(); p.pan.value = pan; g.connect(p).connect(out); } else g.connect(out);
  wire(c, g, t, Math.max(t + attack + 0.121, end) + release + 0.04);
}
const waves = new WeakMap<BaseAudioContext, Record<string, PeriodicWave>>();
const PARTIALS = { reed: [0, 1, 0.05, 0.46, 0.05, 0.25, 0.04, 0.12, 0.03, 0.06, 0.02, 0.03], other: [0, 1, 0.42, 0.3, 0.2, 0.1, 0.07, 0.03, 0.02] };
function wave(c: AudioContext, name: keyof typeof PARTIALS) { let w = waves.get(c); if (!w) waves.set(c, (w = {})); return (w[name] ??= c.createPeriodicWave(new Float32Array(PARTIALS[name].length), new Float32Array(PARTIALS[name]))); }

/** A reed: hollow, a little breath, and a shake that comes after a while. `slide` ends it on another note. */
export function reed(f: number, s: number, v: number, at: number, who: keyof typeof PARTIALS = 'reed', slide = f) {
  held(at, Math.max(0.06, s * 0.92), v * 0.085, 0.032, 0.09, who === 'reed' ? -0.16 : 0.2, (c, g, t, end) => {
    const o = c.createOscillator(), q = c.createBiquadFilter(), lfo = c.createOscillator(), deep = c.createGain();
    o.setPeriodicWave(wave(c, who)); o.frequency.setValueAtTime(f * 0.985, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.05); if (slide !== f) { o.frequency.setValueAtTime(f, t + 0.06); o.frequency.exponentialRampToValueAtTime(slide, t + Math.max(0.1, s * 0.9)); }
    q.type = 'lowpass'; q.frequency.value = Math.min(5200, f * 5.5); q.Q.value = 0.6;
    lfo.frequency.value = 5.1; deep.gain.setValueAtTime(0, t); deep.gain.setValueAtTime(0, t + 0.18); deep.gain.linearRampToValueAtTime(9, t + 0.5); lfo.connect(deep).connect(o.detune);
    o.connect(q).connect(g); o.start(t); o.stop(end); lfo.start(t); lfo.stop(end);
  });
  audio.hiss(1900, 0.8, v * 0.012, 0.05, at, 0.02);
}
/** A string, plucked with the thumb. */
export function pluck(f: number, s: number, v: number, at: number) {
  const L = v * 0.2; audio.tone(f, L, Math.min(1.1, 0.3 + s * 0.45), 'triangle', at, 0.005); audio.tone(f * 2, L * 0.34, 0.22, 'sine', at, 0.004); audio.tone(f * 3.01, L * 0.12, 0.09, 'sine', at, 0.003); audio.hiss(240, 0.8, L * 0.4, 0.04, at, 0.002, 'lowpass');
}
export function bell(f: number, s: number, v: number, at: number) { const L = v * 0.05; audio.tone(f, L, 0.6 + s * 0.8, 'sine', at, 0.003); audio.tone(f * 2.76, L * 0.22, 0.3, 'sine', at, 0.002); audio.tone(f * 5.4, L * 0.07, 0.1, 'sine', at, 0.002); }

/** The dryer itself: a shoe that falls once a beat, and cloth that slides. */
export const thump = (v: number, at = 0) => { audio.tone(104, 0.34 * v, 0.15, 'sine', at, 0.004, 47); audio.tone(232, 0.07 * v, 0.06, 'triangle', at, 0.003, 130); audio.hiss(190, 0.7, 0.42 * v, 0.07, at, 0.003, 'lowpass'); };
export const swish = (v: number, at = 0, long = 0.3) => audio.hiss(2300, 0.55, 0.035 * v, long, at, long * 0.45, 'bandpass', 3600);
const tap = (v: number, at = 0) => audio.hiss(4200, 0.9, 0.03 * v, 0.045, at, 0.004);

/** Swung eighths: the second one comes a little late. */
const swing = (n: Notes, k = 0.62): Notes => n.map(([b, p, l, v]) => { const i = Math.floor(b), f = b - i; return [i + (f < 0.5 ? (f / 0.5) * k : k + ((f - 0.5) / 0.5) * (1 - k)), p, l, v]; });
const soft = (n: Notes, v: number): Notes => n.map(([b, p, l, w]) => [b, p, l, w * v]);

const CALL = 'B4:0.5 D5:0.5 G5:1', CALL2 = 'A4:0.5 C5:0.5 E5:1';
const REED: Notes = [
  // 1: while the needle sews. The thread is pulled tight.
  line('D4:0.5 E4:0.5 G4:1 | A4:0.5 G4:0.5 E4:1', T(1, 2), 0.6), line('D4:0.5 F#4:0.5 A4:0.5 C5:0.5', T(1, 6), 0.75),
  // 2: a call and an answer, then both together. 3: a call, and a peg that squeaks.
  line(`${CALL} .:2 | ${CALL2} D5:0.5 C5:0.5 B4:1`, T(2), 1), line(`${CALL} .:2 | ${CALL2}`, T(3), 0.8),
  // 4: something striped drifts away.
  line('G5:1 F#5:0.5 E5:0.5 | D5:1.5 B4:0.5', T(4, 1.5), 0.85),
  // 5, 6: at sea.
  swing(line('D4:0.5 G4:0.5 | B4:0.75 A4:0.25 G4:0.5 B4:0.5 | D5:1 B4:0.5 G4:0.5 | C5:0.75 B4:0.25 A4:0.5 D5:0.5', T(5, 1), 0.95)),
  swing(line('E5:0.75 D5:0.25 C5:0.5 E5:0.5', T(6), 1)), line('D5:0.2 F#5:0.3', T(6, 2.9), 0.7), line('B4:0.4 D5:0.4 G5:0.36', T(6, 3.5), 1.05), line('F#5:0.18 E5:0.18 D5:0.18 B4:0.18 G4:0.5', T(6, 4.95), 0.7), line('G4:0.18', T(6, 6.06), 0.45), line('G4:0.18', T(6, 6.5), 0.45), line('E3:1.1', T(6, 7), 0.8),
  // 7: it shivers.
  line('E4:0.25 F4:0.25 E4:0.25 F4:0.25 E4:0.25 F4:0.25 E4:0.25', T(7, 1.1), 0.5), line('B4:0.2 .:0.3 B4:0.2', T(7, 4.15), 0.5), line('F4:0.25 F#4:0.25 F4:0.25 F#4:0.25', T(7, 4.85), 0.55),
  // 8: up with it, six times; then he gives up, climbs, and goes under.
  ...[0.86, 1.51, 2.16, 2.71, 3.16, 3.56].map((b, i) => line(['E4:0.12 B4:0.28', 'F#4:0.12 B4:0.28', 'G4:0.12 D5:0.28', 'A4:0.12 E5:0.26', 'B4:0.12 E5:0.2', 'B4:0.12 F#5:0.2'][i], T(8, b), 0.8)), line('E3:0.8', T(8, 4.35), 0.7), line('E4:0.08 F#4:0.08 G4:0.08 A4:0.08 B4:0.08 D5:0.08 E5:0.3', T(8, 5.42), 0.8), line('E5:0.4 D5:0.4 B4:0.4 A4:0.4', T(8, 6.1), 0.55),
  // 9: he asks once.
  line(CALL, T(9, 5.7), 0.7),
  // 11: buttons, and a wind that pulls.
  line('E4:0.2 F4:0.2 F#4:0.2 G4:0.2 G#4:0.2 A4:0.2 Bb4:0.2 B4:0.3', T(11, 4.95), 0.7),
  // 12, 13: they have a tune of their own. He answers with his. They shake their heads: mm-mm.
  swing(line('E4:0.5 G4:0.5 A4:0.5 G4:0.5', T(12, 6), 0.55)), swing(line('B3:0.5 E4:0.5 G4:0.5 A4:0.5', T(13), 0.6)), line('B4:0.35 D5:0.35 G5:0.5', T(13, 2.74), 1), line('Bb3:0.3 .:0.16 A3:0.46', T(13, 3.98), 0.75), line('E3:0.25 G3:0.25 B3:0.25 E4:0.25 G4:0.25 B4:0.4', T(13, 6.38), 0.75),
  // 14: up and up, and out.
  line('G3:0.35 .:0.15 A3:0.35 .:0.15 B3:0.35 .:0.15 C4:0.35 .:0.15 D4:0.35 .:0.15 E4:0.35 .:0.15 F#4:0.35', T(14, -0.02), 0.8), line('A4:0.15 Bb4:0.15 B4:0.15 C5:0.15 C#5:0.15', T(14, 3.5), 0.7),
  // 15: as big as it gets, until there is nobody there.
  line('G4:0.5 B4:0.5 D5:1 G5:0.75 F#5:0.25 E5:0.35', T(15, 2.55), 1.1), line('A4:0.25 C5:0.25 E5:0.4', T(15, 6.95), 0.55),
  // 16, 17: two.
  line('B4:0.4 D5:0.4 G5:0.7', T(16, 0.2), 0.95), line('E5:2', T(16, 2.0), 1), line('D5:0.25', T(16, 4.16), 0.8), line('G5:0.12 F#5:0.11 E5:0.11 D5:0.11 C5:0.11 B4:0.11 A4:0.11 G4:0.2', T(16, 5.12), 0.8), line('D5:0.14 E5:0.14 F#5:0.2', T(16, 7.62), 0.8),
  line('G4:0.25 B4:0.25 D5:0.5 G5:1 E5:0.25 D5:0.25 C5:0.25 F#5:0.4', T(17, 2.98), 1),
].flat();
/** The other one. */
const OTHER: Notes = [
  line('E5:0.5 D5:0.5 B4:1 | C5:0.5 E5:0.5 G5:1 F#5:0.5 E5:0.5 D5:1', T(2, 2), 0.85),
  line('E5:0.3 D5:0.3 B4:0.36', T(16, 1.02), 0.9), line('G5:2', T(16, 2.0), 0.95), line('F#5:0.25', T(16, 4.16), 0.75), line('B4:0.3', T(16, 6.25), 0.7), line('B4:0.25 D5:0.25 G5:0.5 B5:1 G5:0.25 F#5:0.25 E5:0.25 A5:0.4', T(17, 2.98), 0.85),
].flat();
const BASS: Notes = [
  line('G2:1 .:1 D3:1 .:1 G2:1 .:1 D2:1 .:1', T(1), 0.7), line('G2:1 D3:1 E2:1 B2:1 A2:1 E3:1 D3:1 G2:1', T(2), 0.9), line('E2:2 .:2 A2:2', T(3), 0.8), line('E2:1', T(3, 6.9), 0.7),
  line('C2:2 G2:2 A2:1', T(4), 0.9), line('E3:0.3', T(4, 5), 0.8), line('F3:0.2', T(4, 5.65), 0.8), line('D3:0.4', T(4, 6.3), 0.85),
  line('.:1 G2:1 D3:1 G2:1 D3:1 G2:0.5 B2:0.5 C3:1 D3:1', T(5), 1), line('C3:1 G2:1', T(6), 1), line('G2:1', T(6, 3.5), 0.9), line('A2:0.4', T(6, 4.66), 0.95), line('D2:0.5', T(6, 5.45), 0.8), line('G2:0.3', T(6, 5.98), 0.9), line('G2:0.3', T(6, 6.42), 0.9),
  line('E2:1 E2:1 .:1 .:1 E2:1 E2:1', T(7, 1), 0.85), line('E3:1 D3:1 C3:1 B2:1 .:1 .:0.5 A2:0.5 G2:1 F#2:0.8', T(8), 1),
  line('C2:2 G2:2 A2:2 E2:2', T(9), 0.7), line('E2:1.5 .:0.5 E2:1.5 .:0.5 D2:1.5 .:0.5 C2:1.5', T(10), 0.85), line('E2:0.6 .:0.4 B1:0.6 .:0.4 E2:0.6 .:0.4', T(11), 0.85), line('E2:0.3', T(11, 7.12), 0.8), line('B2:0.3', T(11, 7.52), 0.8),
  line('E2:1 G2:1 A2:1', T(12, 5), 0.9), line('E2:1 F#2:1 G2:0.7', T(13), 0.95), line('E2:1', T(13, 2.74), 0.8), line('C2:0.8', T(13, 3.98), 0.85), line('A2:0.8', T(13, 5.0), 0.7), line('B2:0.5 G2:1', T(13, 6.38), 0.9),
  line('C2:1 D2:1 E2:1 .:0.3', T(15, 2.55), 1), line('G2:1 E2:0.7', T(16, 0.2), 0.9), line('C2:1 C2:1', T(16, 2.0), 0.9), line('D2:0.5', T(16, 4.16), 0.9), line('G2:1 D3:1', T(16, 6.24), 0.9),
  line('G2:0.8', T(17, 0.98), 1), line('D2:0.6', T(17, 1.98), 0.9), line('G2:0.4', T(17, 2.62), 0.8), line('G2:1 C3:1 D3:1', T(17, 2.98), 0.95), line('G2:1.5', T(17, 7.52), 0.8),
].flat();
const BELLS: Notes = [
  line('G5:0.12 B5:0.12 D6:0.12 G6:1', T(2, 3.55), 0.8),
  // 6: is that somebody?
  line('B5:0.2 D6:0.2 G6:0.8', T(6, 2.42), 0.65),
  // 9: everybody who swims here swims in pairs.
  line('C5+E5:1 B4+D5:1 A4+C5:1 B4+D5:1 | E5+G5:1 .:0 ', T(9, 0.5), 0.75), line('C6+E6:0.5 B5+D6:0.5 C6+E6:0.5', T(9, 4.6), 0.5),
  // 12: eyes, one after the other, then all.
  line('E6:0.3', T(12, 1.95), 0.7), line('G6:0.08 B5:0.07 D6:0.06 A6:0.06 E6:0.06 B6:0.06 G6:0.1', T(12, 2.18), 0.45),
  // 13: the other one’s three notes, and they come down from above.
  line('G6:0.3 D6:0.3 B5:0.3 D6:0.3 G6:0.9', T(13, 5.0), 0.55),
  // 14: quiet.
  line('D6:2', T(14, 5.6), 0.5), line('B5:2', T(14, 7.0), 0.4),
  // 15: from far away, the same three notes.
  line('B5:0.35 D6:0.35 G6:1.2', T(15, 0.95), 0.85), soft(line('G5:0.5 B5:0.5 D6:1 G6:1', T(15, 2.55)), 0.45),
  line('E6:0.1 G6:0.1 C7:1', T(16, 2.1), 0.8), line('G5+B5+D6:1.5', T(16, 6.24), 0.55), line('G6:0.6', T(17, 7.95), 0.25),
].flat();

/** Noises, as somebody with a sewing box would make them. `at` seconds from now. */
export function noise(name: string, v: number, at = 0, k = 0) {
  const { tone, hiss } = { tone: audio.tone.bind(audio), hiss: audio.hiss.bind(audio) };
  switch (name) {
    case 'tick': tone(2650 + k * 120, 0.022 * v, 0.05, 'sine', at, 0.002); hiss(5400, 1.4, 0.03 * v, 0.02, at, 0.002); break;
    case 'pull': hiss(1700, 1.1, 0.07 * v, 0.36, at, 0.2, 'bandpass', 5200); tone(620, 0.03 * v, 0.34, 'triangle', at + 0.26, 0.006, 590); break;
    case 'squeak': tone(k ? 1180 : 1420, 0.03 * v, 0.13, 'triangle', at, 0.03, k ? 1390 : 1190); tone(k ? 2380 : 2860, 0.008 * v, 0.1, 'sine', at, 0.03, k ? 2800 : 2400); break;
    case 'peg': hiss(1900, 2, 0.2 * v, 0.03, at, 0.001); tone(760, 0.09 * v, 0.06, 'triangle', at, 0.002, 420); break;
    case 'slide': tone(1050, 0.05 * v, 0.62, 'sine', at, 0.03, 230); tone(2100, 0.01 * v, 0.5, 'sine', at, 0.03, 460); break;
    case 'land': tone(190, 0.16 * v, 0.16, 'sine', at, 0.004, 80); hiss(900, 0.6, 0.12 * v, 0.12, at, 0.01); break;
    case 'boing': tone(175, 0.11 * v, 0.22, 'sine', at, 0.006, 330); tone(350, 0.03 * v, 0.16, 'triangle', at, 0.006, 640); break;
    case 'flap': hiss(850 + k * 160, 0.6, 0.07 * v, 0.13, at, 0.05, 'bandpass', 1500); break;
    case 'surf': hiss(420, 0.5, 0.11 * v, 1.2, at, 0.8, 'lowpass', 900); break;
    case 'whoomp': hiss(260, 0.6, 0.5 * v, 0.42, at, 0.03, 'lowpass', 110); hiss(2100, 0.7, 0.14 * v, 0.08, at + 0.05, 0.01); break;
    case 'zip': for (let i = 0; i < 26; i++) { const q = i / 26; hiss(1500 + 2600 * q, 3.5, 0.08 * v * (0.6 + 0.4 * q), 0.022, at + q * 0.62, 0.002); } tone(120, 0.02 * v, 0.62, 'sawtooth', at, 0.02, 260, [2600, 3]); break;
    case 'thunder': hiss(95, 0.5, 0.75 * v, 1.9, at, 0.03, 'lowpass', 42); hiss(420, 0.6, 0.1 * v, 0.9, at + 0.04, 0.05, 'lowpass', 120); break;
    case 'tin': { const f = [1319, 1568, 1760, 1976, 2349, 2637][k % 6]; tone(f, 0.032 * v, 0.17, 'sine', at, 0.002); tone(f * 1.52, 0.016 * v, 0.09, 'triangle', at, 0.002); hiss(5200, 1.6, 0.03 * v, 0.018, at, 0.001); break; }
    case 'bubble': tone(380 + k * 90, 0.045 * v, 0.07, 'sine', at, 0.01, 900 + k * 120); break;
    case 'song': tone([196, 165, 220, 147][k], 0.06 * v, 1.5, 'sine', at, 0.3, [147, 196, 165, 98][k]); tone([392, 330, 440, 294][k], 0.014 * v, 1.3, 'triangle', at + 0.05, 0.35, [294, 392, 330, 196][k]); break;
    case 'back': tone(330, 0.075 * v, 0.24, 'triangle', at, 0.012); tone(165, 0.1 * v, 0.26, 'sine', at, 0.012); hiss(420, 0.6, 0.05 * v, 0.3, at, 0.06, 'lowpass'); break;
    case 'pop': tone(330 + k * 110, 0.14 * v, 0.1, 'sine', at, 0.003, 780 + k * 200); hiss(1500, 1, 0.06 * v, 0.03, at, 0.001); break;
    case 'fall': tone(520, 0.05 * v, 0.26, 'triangle', at, 0.01, 150); hiss(500, 0.6, 0.12 * v, 0.14, at + 0.2, 0.01, 'lowpass'); break;
    case 'suck': hiss(330, 0.9, 0.12 * v, 0.25, at, 1.05, 'bandpass', 1900); break;
    case 'gulp': tone(300, 0.2 * v, 0.22, 'sine', at, 0.01, 76); tone(150, 0.12 * v, 0.1, 'sine', at + 0.2, 0.006, 330); hiss(400, 0.7, 0.12 * v, 0.1, at, 0.01, 'lowpass'); break;
    case 'match': hiss(4300, 0.9, 0.1 * v, 0.14, at, 0.02, 'bandpass', 2600); hiss(1700, 0.5, 0.13 * v, 0.6, at + 0.13, 0.03, 'bandpass', 700); break;
    case 'fire': hiss(360, 0.5, 0.3 * v, 0.55, at, 0.08, 'lowpass', 900); for (let i = 0; i < 5; i++) hiss(2600, 2, 0.05 * v, 0.02, at + 0.3 + i * 0.31, 0.001); break;
    case 'crackle': hiss(2300 + k * 300, 2, 0.05 * v, 0.018, at, 0.001); break;
    case 'card': hiss(3300, 1.1, 0.13 * v, 0.035, at, 0.002); hiss(1300, 1, 0.1 * v, 0.05, at + 0.03, 0.003); break;
    case 'shake': hiss(1200, 0.7, 0.05 * v, 0.09, at, 0.03, 'bandpass', 800 + k * 700); break;
    case 'mesh': tone(480, 0.03 * v, 0.4, 'triangle', at, 0.25, 940); hiss(2800, 2, 0.05 * v, 0.3, at, 0.25); break;
    case 'air': hiss(620, 0.4, 0.018 * v, 1.6, at, 1.1, 'bandpass', 480); break;
    case 'puff': hiss(700, 0.5, 0.05 * v, 0.2, at, 0.02, 'lowpass', 300); break;
    case 'fwip': hiss(800, 1.6, 0.22 * v, 0.15, at, 0.03, 'bandpass', 4200); break;
    case 'roll': hiss(1100, 0.8, 0.07 * v, 0.42, at, 0.2, 'bandpass', 2200); break;
    case 'squeeze': tone(860, 0.07 * v, 0.1, 'sawtooth', at, 0.012, 1520, [2100, 1.4]); tone(1500, 0.06 * v, 0.12, 'sawtooth', at + 0.13, 0.012, 940, [2100, 1.4]); break;
    case 'ding': tone(1568, 0.17 * v, 2.2, 'sine', at, 0.002); tone(3136, 0.05 * v, 1.4, 'sine', at, 0.002); tone(4704, 0.022 * v, 0.7, 'sine', at, 0.002); hiss(6000, 1, 0.04 * v, 0.02, at, 0.001); break;
  }
}

/** What is heard and seen in the same moment: beat, noise, loudness, kind. */
export type Sound = readonly [beat: number, name: string, level: number, kind?: number];
export const SOUNDS: readonly Sound[] = ([
  ...Array.from({ length: 24 }, (_, i): Sound => [T(1, 0.25 + i * 0.24), 'tick', i % 2 ? 0.6 : 1, i % 5]), [T(1, 0.98), 'puff', 1.1], [T(1, 1.6), 'puff', 1.1], [T(1, 6.2), 'pull', 1], [T(1, 7.25), 'puff', 0.8],
  [T(2, 1.32), 'puff', 0.7], [T(2, 2.62), 'puff', 0.7], [T(2, 3.36), 'squeak', 0.7, 0], [T(2, 4.75), 'flap', 1.4, 0], [T(2, 5.1), 'flap', 1.2, 2], [T(2, 6.1), 'squeak', 0.9, 1], [T(2, 7.05), 'squeak', 1.1, 0],
  ...Array.from({ length: 7 }, (_, i): Sound => [T(3, i + 0.02), 'squeak', 1.15 * 0.8 ** i, i % 2]), [T(3, 1.25), 'pull', 0.5],
  [T(4, 0.1), 'surf', 1], [T(4, 3), 'surf', 0.8], [T(4, 5.3), 'surf', 0.7], ...[5.0, 5.65, 6.47].map((b, i): Sound => [T(4, b), 'squeak', 0.8, i % 2]), [T(4, 6.96), 'peg', 1], [T(4, 7.0), 'slide', 1],
  [T(5, 0.34), 'land', 1], [T(5, 0.5), 'boing', 0.7], ...[1.7, 2.2, 2.7, 3.2, 3.6, 4.1, 4.6, 5.1, 5.5, 6, 6.5, 7, 7.5].map((b, i): Sound => [T(5, b), 'flap', 0.8, i % 3]), [T(5, 2), 'surf', 0.5], [T(5, 5.5), 'surf', 0.5],
  ...Array.from({ length: 5 }, (_, i): Sound => [T(6, i * 0.5), 'flap', 0.7 + 0.05 * i, i % 3]), ...[3.74, 3.86, 3.98].map((b, i): Sound => [T(6, b), 'tick', 0.9, i]), [T(6, 4.62), 'fwip', 0.6], [T(6, 5.0), 'flap', 1.1, 0], [T(6, 5.3), 'flap', 1, 1], [T(6, 5.98), 'puff', 1.5], [T(6, 6.42), 'puff', 1.5], [T(6, 6.84), 'fall', 0.7], [T(6, 7.42), 'flap', 1.7, 2], [T(6, 7.5), 'surf', 0.9],
  [T(7, 0.35), 'whoomp', 1], [T(7, 2.0), 'zip', 1], [T(7, 2.95), 'thunder', 0.8], [T(7, 4.9), 'zip', 1.1], [T(7, 5.85), 'thunder', 1], [T(7, 7.05), 'tin', 1.5, 0], [T(7, 7.62), 'tin', 1.5, 1], [T(7, 7.9), 'tin', 1, 4],
  ...Array.from({ length: 58 }, (_, i): Sound => [T(8, 0.12 + i * 0.125 + ((i * 7) % 5) * 0.012), 'tin', ((i * 5) % 7 < 4 ? 0.9 : 0.35) * Math.min(1, 0.5 + i * 0.03) * (i > 50 ? 0.5 : 1), (i * 5 + (i >> 2)) % 6]), [T(8, 3.4), 'thunder', 0.7], [T(8, 5.86), 'land', 0.6], ...[7.15, 7.27, 7.39, 7.51].map((b, i): Sound => [T(8, b), 'bubble', 1.2, i % 3]),
  ...[0.4, 1.1, 1.5, 3.7, 6.2, 7.3].map((b, i): Sound => [T(9, b), 'bubble', 0.6, (i * 2) % 3]),
  [T(10, 0.4), 'song', 0.9, 0], [T(10, 2.9), 'song', 1.2, 1], ...[6.0, 6.55, 7.1].map((b): Sound => [T(10, b), 'back', 1]),
  [T(11, 3.0), 'pop', 1, 0], [T(11, 4.0), 'pop', 1.1, 1], [T(11, 4.45), 'fall', 1], [T(11, 4.8), 'suck', 1], [T(11, 6.55), 'gulp', 1], [T(11, 7.12), 'peg', 0.35], [T(11, 7.52), 'peg', 0.35],
  [T(12, 2.98), 'match', 1], [T(12, 4.72), 'fire', 1], ...[5.6, 6.3, 6.5, 7.2, 7.7].map((b, i): Sound => [T(12, b), 'crackle', 1, i % 3]),
  [T(13, 0.36), 'card', 1], [T(13, 0.76), 'card', 1], [T(13, 1.16), 'card', 1], [T(13, 2.04), 'card', 0.8], ...[2.98, 3.1, 3.22].map((b, i): Sound => [T(13, b), 'tick', 0.9, i]), ...[3.98, 4.23, 4.48, 4.73].map((b, i): Sound => [T(13, b), 'shake', 1.2, i % 2]), ...[0.6, 2.3, 3.6, 5.8, 6.6].map((b, i): Sound => [T(13, b), 'crackle', 0.9, i % 3]),
  ...[0.1, 0.85, 1.6, 2.35].map((b): Sound => [T(14, b), 'flap', 0.5, 1]), [T(14, 3.2), 'mesh', 1], [T(14, 3.85), 'pop', 0.9, 2], [T(14, 4.8), 'puff', 1], [T(14, 4.9), 'air', 1], [T(14, 6.6), 'air', 0.8],
  [T(15, 0.95), 'puff', 1.3], [T(15, 2.5), 'puff', 1], [T(15, 5.86), 'puff', 1.2], ...[0.5, 0.75, 1.0, 1.25, 1.5, 1.75].map((b): Sound => [T(16, b), 'puff', 0.45]),
  [T(16, 4.5), 'boing', 0.6], [T(16, 4.96), 'land', 0.9], [T(16, 5.2), 'roll', 1], [T(16, 6.0), 'fwip', 1], [T(16, 7.72), 'boing', 0.7],
  [T(17, 0.98), 'boing', 1], [T(17, 1.98), 'boing', 0.8], [T(17, 2.62), 'land', 0.6], ...Array.from({ length: 13 }, (_, i): Sound => [T(17, 2.8 + i * 0.25), 'tick', i % 2 ? 0.6 : 1, i % 5]), [T(17, 6.42), 'squeeze', 1], [T(17, 7.04), 'land', 0.7], [T(17, 7.52), 'ding', 1],
] as Sound[]).sort((a, b) => a[0] - b[0]);

/** Where the shoe is silent: in the white, for the only time. */
const HUSH = [T(14, 4.2), T(15, 0.9)];
/** Bars where the brushes swing. */
const BRUSH = [[T(2), T(3)], [T(5, 1), T(6, 5.9)], [T(8), T(8, 4)], [T(12, 5), T(13, 3)], [T(16, 0.2), T(16, 4.4)], [T(17, 3), T(17, 6.3)]];

/** The band and the box of noises. Knows where in the film it is only from the turn of the drum. */
export class Score {
  private band = [new Tune([REED], BPM, (f, s, v, t) => reed(f, s, v * this.level(), t)), new Tune([OTHER], BPM, (f, s, v, t) => reed(f, s, v * this.level(), t, 'other')), new Tune([BASS], BPM, (f, s, v, t) => pluck(f, s, v * this.level(), t)), new Tune([BELLS], BPM, (f, s, v, t) => bell(f, s, v * this.level(), t))];
  private i = 0; private beat = -1;
  constructor(private level: () => number) {}

  /** From here on: what lies before is not played any more. */
  rewind(turns = 0) { const b = turns * 8; this.i = SOUNDS.findIndex((s) => s[0] >= b); if (this.i < 0) this.i = SOUNDS.length; this.beat = Math.ceil(b * 2 - 1e-6) - 1; for (const t of this.band) t.rewind(); }

  /** Call every frame with the turns of the drum since the film began. Everything is sent a moment ahead of its time. */
  play(turns: number) {
    const s = (turns * 8 * 60) / BPM, k = 60 / BPM, ahead = 0.12, L = this.level();
    for (const t of this.band) t.play(s);
    for (; this.i < SOUNDS.length && SOUNDS[this.i][0] * k < s + ahead; this.i++) { const [b, n, v, kind] = SOUNDS[this.i], late = s - b * k; if (late < 0.2) noise(n, v * L, Math.max(0, -late), kind ?? 0); }
    // The shoe on every beat, twice as fast when hearts do it; cloth in between.
    while ((this.beat + 1) * 0.5 * k < s + ahead) {
      const b = ++this.beat * 0.5, at = b * k - s; if (at < -0.2 || b >= 17 * 8 - 0.3) continue;
      const t = Math.max(0, at), fast = b >= T(15, 0.9) && b < T(16), half = b % 1 !== 0;
      if (!(b >= HUSH[0] && b < HUSH[1]) && (!half || fast)) thump(L * (fast ? (half ? 0.45 : 0.6) : 0.62), t);
      if (BRUSH.some(([a, e]) => b >= a && b < e)) { if (half) tap(L, t + 0.08); else if (b % 2 === 1) swish(L * 1.5, t); else tap(L * 0.7, t); }
    }
  }
}

/** The motor and the warm air: G and D, and a wide soft noise. Goes on until nobody is near. */
export class Hum {
  private on: { g: GainNode; stop: () => void } | null = null; private last = 0;
  set(v: number) {
    const d = audio.desk; if (!d) return;
    if (!this.on) {
      if (v < 0.004) return;
      const { c, out } = d, g = c.createGain(), all: AudioScheduledSourceNode[] = []; g.gain.value = 0; g.connect(out);
      for (const [f, l] of [[98, 0.05], [146.8, 0.022], [196.4, 0.010]]) { const o = c.createOscillator(), q = c.createGain(); o.frequency.value = f; q.gain.value = l; o.connect(q).connect(g); o.start(); all.push(o); }
      const n = c.createBuffer(1, c.sampleRate * 3, c.sampleRate), w = n.getChannelData(0); let b = 0; for (let i = 0; i < w.length; i++) { b = 0.97 * b + 0.03 * (Math.random() * 2 - 1); w[i] = b * 3; }
      const s = c.createBufferSource(), q = c.createGain(); s.buffer = n; s.loop = true; q.gain.value = 0.06; s.connect(q).connect(g); s.start(); all.push(s);
      this.on = { g, stop: () => { for (const o of all) o.stop(); g.disconnect(); } };
    }
    if (Math.abs(v - this.last) > 0.004 || v === 0) this.on.g.gain.setTargetAtTime(v, d.c.currentTime, 0.12);
    this.last = v;
    if (v < 0.004) { const o = this.on; this.on = null; this.last = 0; setTimeout(o.stop, 900); }
  }
}
