import { audio } from '../../core/audio';
import type { Ball, What } from './ball';
import type { Note, Round } from './rules';

/** What one hears of the machine: steel on wood, three chimes, a knocker, reels, coils. All of it is made here; `level` is how near one stands. */
let level = 1;
const L = (v: number) => 2.2 * v * level;

/** The ball while it rolls: noise from the wood that gets brighter with its speed, and the rattle of the wires on the L. Two loops of its own on the desk. */
class Roll {
  private wood: GainNode | null = null; private wire!: GainNode; private low!: BiquadFilterNode; private ring!: BiquadFilterNode; private beat!: OscillatorNode; private all: AudioScheduledSourceNode[] = [];
  private make() {
    const d = audio.desk; if (!d) return false;
    const { c, out } = d, n = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), a = n.getChannelData(0);
    let brown = 0; for (let i = 0; i < a.length; i++) { const w = Math.random() * 2 - 1; brown = brown * 0.93 + w * 0.25; a[i] = brown * 0.8 + w * 0.12; }
    for (let i = 0; i < 400; i++) { const k = i / 400; a[a.length - 400 + i] = a[a.length - 400 + i] * (1 - k) + a[i] * k; } // so that it closes without a click
    const src = () => { const s = c.createBufferSource(); s.buffer = n; s.loop = true; s.loopStart = 400 / c.sampleRate; s.loopEnd = 2; s.start(); this.all.push(s); return s; }, gain = () => { const g = c.createGain(); g.gain.value = 0; g.connect(out); return g; };
    this.wood = gain(); this.low = c.createBiquadFilter(); this.low.type = 'bandpass'; this.low.Q.value = 0.8; src().connect(this.low).connect(this.wood);
    this.wire = gain(); this.ring = c.createBiquadFilter(); this.ring.type = 'bandpass'; this.ring.Q.value = 7; this.ring.frequency.value = 2900;
    const chop = c.createGain(); chop.gain.value = 0.55; this.beat = c.createOscillator(); this.beat.type = 'square'; this.beat.frequency.value = 20; const deep = c.createGain(); deep.gain.value = 0.4; this.beat.connect(deep).connect(chop.gain); this.beat.start(); this.all.push(this.beat);
    src().connect(this.ring).connect(chop).connect(this.wire);
    return true;
  }
  /** Every frame, with the balls there are. */
  set(balls: readonly Ball[]) {
    let v = 0, w = 0;
    for (const b of balls) { const s = Math.hypot(b.vx, b.vy); if (b.at === 'play' && b.z <= 0.001) v = Math.max(v, s); else if (b.at === 'track') w = Math.max(w, s); }
    if (!this.wood && (v + w < 0.02 || !this.make())) return;
    const t = audio.desk!.c.currentTime;
    this.wood!.gain.setTargetAtTime(level * 0.055 * Math.min(1, v / 1.6) ** 1.1, t, 0.02); this.low.frequency.setTargetAtTime(170 + 330 * Math.min(2.6, v), t, 0.03);
    this.wire.gain.setTargetAtTime(level * 0.24 * Math.min(1, w / 0.8), t, 0.02); this.beat.frequency.setTargetAtTime(6 + 26 * w, t, 0.03);
  }
  stop() { const w = this.wood; if (!w) return; this.wood = null; const t = audio.desk!.c.currentTime; for (const g of [w, this.wire]) g.gain.setTargetAtTime(0, t, 0.04); for (const s of this.all) s.stop(t + 0.4); this.all = []; }
}
export const roll = new Roll();

/** A bar of steel over a box: E, G and C, for tens, hundreds and thousands. */
const chime = (f: number, v: number, at = 0) => { audio.tone(f, L(0.11 * v), 0.85, 'sine', at, 0.002); audio.tone(f * 2.76, L(0.035 * v), 0.3, 'sine', at, 0.001); audio.tone(f * 5.4, L(0.014 * v), 0.1, 'sine', at, 0.001); audio.hiss(3400, 1.4, L(0.03 * v), 0.02, at, 0.001); };
const BARS = [659.3, 784, 1046.5];
let last = 0;
/** A drum moves on by one: its click, and the bar that belongs to it. */
export function drum(i: number) {
  audio.hiss(1500 - i * 140, 1.6, L(0.13), 0.022, 0, 0.001); audio.tone(190, L(0.05), 0.03, 'triangle', 0, 0.001, 120);
  const t = performance.now(); if (t - last < 60) return; last = t; // a hammer cannot strike more often
  chime(BARS[Math.min(2, i)], i > 2 ? 1.15 : 0.85); if (i > 2) chime(BARS[0], 0.6, 0.05);
}
/** A piece of wood that strikes the side of the box: something great has happened. */
export const knock = (at = 0, v = 1) => { audio.tone(210, L(0.5 * v), 0.07, 'sine', at, 0.001, 95); audio.hiss(900, 0.7, L(0.7 * v), 0.045, at, 0.001, 'lowpass'); audio.hiss(2600, 1, L(0.2 * v), 0.015, at, 0.001); };
/** An electromagnet pulls: a dull blow, a little iron in it. */
const coil = (v: number, f = 120) => { audio.tone(f, L(0.3 * v), 0.06, 'sine', 0, 0.001, f * 0.5); audio.hiss(700, 0.8, L(0.32 * v), 0.03, 0, 0.001, 'lowpass'); audio.hiss(2400, 1.5, L(0.07 * v), 0.018, 0, 0.001); };
export const flipper = (up: boolean) => { if (up) coil(0.75, 138); else { audio.hiss(500, 0.9, L(0.16), 0.028, 0, 0.001, 'lowpass'); audio.tone(96, L(0.08), 0.03, 'sine', 0, 0.001, 70); } };

/** The ball meets something, `v` metres a second. */
export function touch(what: What, id: string, v: number) {
  const k = Math.min(1, v / 1.8), q = k ** 1.2;
  audio.pan = 0;
  switch (what) {
    case 'wood': if (v > 0.06) { audio.hiss(620 + 500 * k, 1.1, L(0.42 * q + 0.02), 0.03, 0, 0.001); audio.tone(300 + 120 * k, L(0.12 * q), 0.035, 'triangle', 0, 0.001, 190); } break;
    case 'steel': case 'flap': if (v > 0.06) { audio.tone(2350, L(0.035 * q + 0.003), 0.11, 'sine', 0, 0.001); audio.tone(3870, L(0.02 * q), 0.06, 'sine', 0, 0.001); audio.hiss(3000, 1.6, L(0.08 * q), 0.018, 0, 0.001); } break;
    case 'rubber': if (v === 9) coil(0.9, 150); else if (v > 0.06) audio.tone(170 + 60 * k, L(0.22 * q + 0.01), 0.06, 'sine', 0, 0.002, 110); break;
    case 'bat': if (v > 0.08) audio.tone(150 + 70 * k, L(0.2 * q + 0.01), 0.05, 'sine', 0, 0.001, 90); break;
    case 'tank': coil(1.1, 104); audio.tone(520, L(0.05), 0.09, 'triangle', 0, 0.002, 390); break; // there is water in it
    case 'star': audio.tone(1320, L(0.05), 0.05, 'square', 0, 0.001, 880); audio.hiss(1700, 1.2, L(0.25), 0.035, 0, 0.001); break;
    case 'gate': if (v > 0.1) { audio.hiss(1100, 1.5, L(0.25 * q + 0.03), 0.045, 0, 0.001); audio.tone(420, L(0.09 * q), 0.05, 'triangle', 0, 0.001, 300); } break;
    case 'cup': if (id === 'in') { audio.tone(130, L(0.3), 0.09, 'sine', 0, 0.001, 70); audio.hiss(500, 0.8, L(0.35), 0.05, 0, 0.001, 'lowpass'); } else audio.hiss(900, 1.4, L(0.1), 0.02, 0, 0.001); break;
    case 'on': audio.hiss(2100, 2, L(0.16), 0.05, 0, 0.002); audio.tone(640, L(0.05), 0.08, 'triangle', 0, 0.002, 900); break;
    case 'drop': audio.hiss(620, 0.9, L(0.4 * k + 0.1), 0.04, 0, 0.001, 'lowpass'); audio.tone(190, L(0.15), 0.05, 'sine', 0, 0.001, 110); break;
    case 'ball': audio.tone(4300, L(0.05 * k + 0.01), 0.07, 'sine', 0, 0.001); audio.hiss(4200, 2, L(0.1 * k), 0.012, 0, 0.001); break;
    case 'plunge': audio.hiss(420, 0.8, L(0.5), 0.05, 0, 0.001, 'lowpass'); audio.tone(720, L(0.05), 0.26, 'triangle', 0, 0.002, 520); break;
    case 'out': audio.hiss(260, 0.8, L(0.45), 0.24, 0.02, 0.01, 'lowpass'); break;
  }
}
/** Something the rules have to say. */
export function told(n: Note, r: Round) {
  if (n.what === 'letin' || n.what === 'game') { knock(); knock(0.17); knock(0.34); } else if (n.what === 'goat' || n.what === 'stars') { [0, 1, 2, 2].forEach((b, i) => chime(BARS[b], 0.8, 0.06 + i * 0.09)); } else if (n.what === 'l' && n.i === 2) knock(); else if (n.what === 'inning') { audio.hiss(1300, 1.3, L(0.2), 0.03, 0.12, 0.001); audio.hiss(1000, 1.3, L(0.2), 0.03, 0.24, 0.001); } else if (n.what === 'drain' && r.ball >= 1) audio.tone(196, L(0.07), 0.34, 'triangle', 0.16, 0.01, 147); else if (n.what === 'shove') { audio.tone(74, L(0.4), 0.13, 'sine', 0, 0.003, 46); audio.hiss(240, 0.7, L(0.4), 0.09, 0, 0.004, 'lowpass'); } else if (n.what === 'kick') { if (n.i) { knock(0, 0.7); audio.tone(74, L(0.3), 0.12, 'sine', 0, 0.002, 46); } else coil(1, 110); } else if (n.what === 'serve') { audio.hiss(330, 0.8, L(0.35), 0.16, 0.05, 0.02, 'lowpass'); audio.tone(980, L(0.03), 0.06, 'sine', 0.24, 0.001); } else if (n.what === 'two') { knock(0, 0.8); }
}
/** Before the first ball: all drums go back to nothing. */
export const reset = () => { for (let i = 0; i < 9; i++) audio.hiss(1400 - i * 30, 1.6, L(0.13), 0.022, 0.05 + i * 0.045, 0.001); coil(0.8, 90); };
/** A whistle with a pea in it, out on the street. */
export const whistle = (v = 1) => { for (const [at, s] of [[0, 0.32], [0.42, 0.75]]) for (let i = 0; i < s / 0.032; i++) { const k = i % 2 ? 1 : 0.35; audio.tone(2480 + (i % 2) * 120, 0.055 * v * k, 0.034, 'sine', at + i * 0.032, 0.006); audio.tone(2610, 0.02 * v * k, 0.034, 'sine', at + i * 0.032, 0.006); } };
/** A wooden lid as wide as a table. */
export const lid = (v = 1) => { audio.tone(92, 0.55 * v, 0.2, 'sine', 0, 0.002, 48); audio.hiss(420, 0.7, 0.8 * v, 0.09, 0, 0.002, 'lowpass'); audio.hiss(1500, 1, 0.14 * v, 0.03, 0.012, 0.001); audio.tone(120, 0.18 * v, 0.1, 'sine', 0.11, 0.002, 70); };
export const swing = (v = 1) => { audio.tone(150, 0.05 * v, 0.55, 'sawtooth', 0, 0.12, 230, [420, 3]); audio.hiss(300, 0.8, 0.18 * v, 0.5, 0, 0.2, 'lowpass'); };
export const rap = (v = 1) => { for (const at of [0, 0.19, 0.5]) { audio.tone(168, 0.13 * v, 0.06, 'sine', at, 0.001, 110); audio.hiss(760, 0.9, 0.2 * v, 0.03, at, 0.001, 'lowpass'); } };
export const slot = (v = 1) => { audio.hiss(2100, 1.5, 0.12 * v, 0.11, 0, 0.03, 'bandpass', 1300); audio.hiss(900, 1, 0.2 * v, 0.025, 0.12, 0.001); };
export const bolts = (v = 1) => { for (const at of [0, 0.3, 0.52]) { audio.hiss(1700, 1.6, 0.16 * v, 0.07, at, 0.02); audio.tone(240, 0.12 * v, 0.05, 'triangle', at + 0.08, 0.001, 160); } };
/** The motor of the pole needs oil. */
export const squeak = (v: number) => { audio.tone(1240, 0.022 * v, 0.13, 'triangle', 0, 0.05, 1490, [1500, 4]); audio.tone(1120, 0.014 * v, 0.1, 'triangle', 0.2, 0.04, 1010, [1300, 4]); };
export const draught = (v = 1) => { audio.hiss(900, 0.6, 0.09 * v, 0.24, 0, 0.09, 'bandpass', 1700); for (let i = 0; i < 5; i++) audio.tone(2600 + i * 170, 0.007 * v, 0.03, 'sine', 0.02 + i * 0.035, 0.001); };
/** How near one is to the machine: 1 when playing. */
export const hear = (v: number) => { level = v; };

/** A radio in the corner, very low: a slow tune of our own through a small loudspeaker. Ask it every frame. */
const BASS = [98, 123.5, 146.8, 110, 130.8, 146.8, 82.4, 98], TUNE: (readonly [number, number])[] = [[0, 392], [1.5, 440], [2, 493.9], [4, 587.3], [6, 493.9], [7, 440], [8, 392], [10, 329.6], [11.5, 392], [12, 440], [14, 370]];
let radioT = -1, step = 0;
export function radio(dt: number, v: number) {
  if (v < 0.02) { radioT = -1; return; }
  if (radioT < 0) { radioT = 0; step = 0; }
  radioT += dt; const beat = 0.5, band = [1150, 1.1] as const;
  while (step * beat < radioT) { const b = step % 16; audio.tone(BASS[(step >> 1) % 8] * 2, 0.02 * v, 0.3, 'triangle', 0, 0.01, undefined, band); for (const [at, f] of TUNE) if (at >= b && at < b + 1) audio.tone(f, 0.024 * v, 0.8, 'sawtooth', (at - b) * beat, 0.05, f, band); if (b % 2) audio.hiss(4200, 1, 0.006 * v, 0.05); step++; }
}
