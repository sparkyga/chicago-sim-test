import type { Game } from '../game/game';
import { audio } from './audio';

/** Speech without voices: one soft tone for every syllable, down at a full stop, up at a question mark. Never words, never louder than footsteps. */

/** How somebody sounds. */
export interface Voice {
  /** Pitch: 95 a deep voice, 200 a high one, 300 a child. */
  hz: number;
  /** Left out, a warm hum that small loudspeakers carry too. */
  wave?: OscillatorType;
  /** Hoarse, 0 to 1. */
  rough?: number;
  /** 1.3 talks fast, 0.7 takes their time. */
  quick?: number;
}

/** One tone: when it begins, how long it sounds, pitch at both ends as a share of the voice, loudness, and how open the mouth is. */
export interface Note { at: number; long: number; from: number; to: number; loud: number; open: number }

/** How open the mouth is for a vowel: the colour of the tone. */
const OPEN: Record<string, number> = { a: 1, e: 0.72, i: 0.5, o: 0.42, u: 0.25, y: 0.5 };
/** The vowels of a word that are heard, one for each syllable. */
function vowels(word: string): string[] {
  const w = word.toLowerCase().normalize('NFD').replace(/[^a-z\d]/g, ''), l = w.replace(/([^aeiouylr\d]|[aeiouy][lr])e$/, '$1').replace(/([^aeiouylrsxzcgh\d]|[aeiouy][lr])es$/, '$1').replace(/([^aeiouytd\d])ed$/, '$1');
  return (l.match(/[aeiouy]+|\d/g) ?? w.match(/[aeiouy]|\d/g) ?? ['e']).map((g) => (/\d/.test(g) ? 'e' : g[0]));
}

/** A line as tones, always the same for the same words. */
export function tones(text: string, quick = 1): { notes: Note[]; seconds: number } {
  const notes: Note[] = [], beat = 0.158 / Math.min(2.5, Math.max(0.4, quick));
  let at = 0, first = 0, h = 7;
  const chance = () => (h = (h * 16807) % 2147483647) / 2147483647;
  /** The end of a sentence bends its melody: the voice sinks along the way, and at the end it falls or rises. */
  const end = (mark: string) => {
    const l = notes.length - first, up = mark.includes('?'), loud = mark.includes('!');
    if (!l) return;
    for (let i = 0; i < l; i++) { const n = notes[first + i], k = (up ? 1 : 1.1 - (0.2 * i) / Math.max(1, l - 1)) * (loud ? 1.08 : 1); n.from *= k; n.to *= k; if (loud) n.loud *= 1.12; }
    const last = notes[first + l - 1], long = up || !loud ? 1.35 : 1.1;
    last.to = last.from * (up ? 1.42 : 0.74); at += last.long * (long - 1); last.long *= long;
    first = notes.length;
  };
  for (const [, word, stop, comma] of text.matchAll(/([\p{L}\p{N}'’]+)|([.?!…]+)|([,;:–—()"“”]|\s-\s)/gu)) {
    if (stop) { end(stop); at += beat * 2.1; continue; }
    if (comma) { if (notes.length > first) at += beat * 0.8; continue; }
    for (const c of word) h = (h * 31 + c.charCodeAt(0)) % 2147483646 + 1;
    vowels(word).forEach((v, i, all) => {
      const strong = !i && (all.length > 1 || word.length > 3), long = beat * (strong ? 1.12 : 0.88) * (0.9 + 0.2 * chance()), p = (strong ? 1.07 : 0.97) + (chance() - 0.5) * 0.13;
      notes.push({ at, long: long * 0.9, from: p * 1.02, to: p * 0.97, loud: strong ? 1 : 0.78, open: OPEN[v] });
      at += long;
    });
    at += beat * 0.12;
  }
  end('.');
  const last = notes[notes.length - 1];
  return { notes, seconds: last ? last.at + last.long + 0.08 : 0 };
}

/** Loudness of a voice at level 1: measured at -43 LUFS, where one's own steps on paving have -41 (tests/browser/murmur.cjs). The waves differ in what the
 *  ear makes of them. */
const PEAK = 0.0145, SOFT: Partial<Record<OscillatorType, number>> = { sine: 0.82, square: 0.7, sawtooth: 1.1 };
let hum: PeriodicWave | null = null, hums: unknown = null;

/** Puts a line on the air. One string for all of it, so that nothing begins or ends with a jolt. `most` seconds: it hurries if it would take longer.
 *  Gives the loudness knob too, or null when nobody listens. */
function sing(text: string, v: Voice, level: number, most = Infinity, pan = 0): { seconds: number; knob: GainNode | null } {
  const { notes, seconds } = tones(text, v.quick), k = Math.min(1, most / seconds), long = seconds * k, d = audio.on ? audio.desk : null;
  if (!d || !notes.length) return { seconds: long, knob: null };
  const { c, out } = d, t0 = c.currentTime + 0.03, hz = Math.min(700, Math.max(50, v.hz)), rough = Math.min(1, Math.max(0, v.rough ?? 0));
  const o = c.createOscillator(), env = c.createGain(), mouth = c.createBiquadFilter(), knob = c.createGain();
  if (v.wave && v.wave !== 'custom') o.type = v.wave; else {
    if (hums !== c) { hum = c.createPeriodicWave(new Float32Array(7), new Float32Array([0, 1, 0.5, 0.36, 0.2, 0.11, 0.06])); hums = c; }
    o.setPeriodicWave(hum!);
  }
  env.gain.value = 0; o.frequency.value = hz * notes[0].from;
  mouth.type = 'lowpass'; mouth.Q.value = 1;
  // Small mouths have higher colours.
  const colour = (open: number) => (420 + 900 * open) * (0.8 + hz / 700);
  mouth.frequency.value = colour(notes[0].open);
  const peak = PEAK * ((v.wave && SOFT[v.wave]) ?? 1);
  knob.gain.value = level;
  for (let i = 0; i < notes.length; i++) {
    const n = notes[i], t = t0 + n.at * k, l = n.long * k, next = notes[i + 1], rest = !next || next.at - n.at - n.long > 0.09; // tones run into each other, but not across a breath
    o.frequency.setTargetAtTime(hz * n.from, t, 0.012); o.frequency.setTargetAtTime(hz * n.to, t + l * 0.3, l * 0.28);
    mouth.frequency.setTargetAtTime(colour(n.open), t, 0.025);
    env.gain.setTargetAtTime(peak * n.loud, t, 0.018); env.gain.setTargetAtTime(rest ? 0 : peak * n.loud * 0.12, t + l * (rest ? 0.75 : 0.62), 0.03);
  }
  const over = t0 + long;
  o.connect(env).connect(mouth);
  let tail: AudioNode = mouth;
  if (rough) {
    // A hoarse voice flutters.
    const shake = c.createGain(), lfo = c.createOscillator(), depth = c.createGain();
    lfo.frequency.value = 27 + hz * 0.03; depth.gain.value = 0.3 * rough; shake.gain.value = 1 - 0.3 * rough;
    lfo.connect(depth).connect(shake.gain); mouth.connect(shake); tail = shake;
    lfo.start(t0); lfo.stop(over + 0.25);
  }
  if (pan && c.createStereoPanner) { const side = c.createStereoPanner(); side.pan.value = pan; tail.connect(knob).connect(side).connect(out); } else tail.connect(knob).connect(out);
  o.start(t0); o.stop(over + 0.25);
  o.onended = () => knob.disconnect();
  return { seconds: long, knob };
}

/** Say something without words. Gives the seconds it takes, also when nobody can hear it. */
export function murmur(text: string, v: Voice, level = 1): number { return sing(text, v, Math.min(1, Math.max(0, level))).seconds; }

/** The same from one side, -1 the left ear and 1 the right one, and it can be broken off in the middle of a word. */
export function utter(text: string, v: Voice, level = 1, pan = 0): { seconds: number; stop: () => void } {
  const { seconds, knob } = sing(text, v, level, Infinity, pan);
  return { seconds, stop: () => { if (knob) knob.gain.setTargetAtTime(0, knob.context.currentTime, 0.015); } };
}

/** How far one hears somebody talk, in metres. */
const EAR = 24;
/** Lines from a place, until they are over: they fade when the player walks off. */
const lines: { knob: GainNode; at: readonly [number, number]; until: number; near: number }[] = [];
let follows: Game | null = null;
function follow() {
  for (let i = lines.length - 1; i >= 0; i--) {
    const l = lines[i], t = l.knob.context.currentTime, near = audio.near(l.at[0], l.at[1], EAR);
    if (t > l.until) lines.splice(i, 1); else if (Math.abs(near - l.near) > 0.01) { l.near = near; l.knob.gain.setTargetAtTime(near, t, 0.08); }
  }
}

/** Seconds a line stays on the screen. */
export const reading = (text: string) => Math.max(2.4, 1.2 + 0.055 * text.length);

/** Somebody speaks: the line on the screen, and a murmur that is quieter from farther away. At most two short sentences.
 *  Gives the seconds the line stays, for whatever comes next. */
export function talk(g: Game, who: string, text: string, v: Voice, at?: readonly [x: number, z: number]): number {
  const s = reading(text);
  g.hud.line(who, text, s);
  const near = at ? audio.near(at[0], at[1], EAR) : 1, { knob } = sing(text, v, near, s - 0.3);
  if (knob && at) { if (follows !== g) { follows = g; g.each.push(follow); } lines.push({ knob, at, until: knob.context.currentTime + s, near }); }
  return s;
}
