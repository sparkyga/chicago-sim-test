/** Hands and head of somebody who says a line. The line itself decides: its commas and full stops say when the hands move, and some of its words how. Nobody sees the lips move, so this is what makes it talking. */
import type { Motion } from './clips';
import { bell, clamp, ramp } from './cut';
import { type Key, move } from './moves';
import { B, Body } from './rig';

export type Hands = 'both' | 'right' | 'left' | 'none';
export interface Speech { motion: Motion | null; length: number; /** Turns of the head on top: left, down, to the right. */ nod(t: number, o: [number, number, number]): void }

/** One hand, for the right one; the left one is the mirror image. Place, palm, fingers, and how far it is closed. */
interface Shape { at: [number, number, number]; palm: [number, number, number]; tips: [number, number, number]; grip?: number; point?: boolean }
const HANG: Shape = { at: [0.09, 0.93, 0.25], palm: [-0.35, 0, -0.95], tips: [0.35, -0.95, -0.1], grip: 0.3 };
const SHAPES: Record<string, Shape> = {
  beat: { at: [0.33, 1.09, 0.2], palm: [-0.1, 0.55, -0.8], tips: [0.95, 0.15, -0.2], grip: 0.25 }, offer: { at: [0.33, 1.06, 0.33], palm: [-0.05, 1, -0.1], tips: [0.85, 0.05, 0.45], grip: 0.12 },
  aside: { at: [0.26, 1.13, 0.44], palm: [0.15, 0.75, -0.6], tips: [0.45, 0.2, 0.9], grip: 0.15 }, me: { at: [0.165, 1.2, 0.05], palm: [-1, 0, 0], tips: [0.05, 0.25, -1], grip: 0.2 },
  up: { at: [0.24, 1.42, 0.27], palm: [-0.3, 0, -1], tips: [0.15, 1, 0.05], grip: 0.85, point: true }, there: { at: [0.42, 1.24, 0.34], palm: [0, -0.6, -0.8], tips: [0.9, 0.15, 0.4], grip: 0.8, point: true },
  no: { at: [0.32, 1.08, 0.12], palm: [0.1, -1, 0], tips: [0.9, 0, -0.5], grip: 0.1 }, count: { at: [0.27, 1.23, 0.15], palm: [-0.9, 0.1, -0.35], tips: [0.1, 1, -0.1], grip: 0.8, point: true }, shrug: { at: [0.24, 1.04, 0.37], palm: [0, 1, 0], tips: [0.6, 0, 0.8], grip: 0.1 },
  small: { at: [0.31, 1.16, 0.06], palm: [0, 0, -1], tips: [1, 0.1, 0], grip: 0.3 }, big: { at: [0.28, 1.2, 0.42], palm: [0.1, 0.1, -1], tips: [0.8, 0.45, 0.1], grip: 0.12 },
};
/** Words that ask for a certain hand, the first one that fits. Two hands where the third is true. */
const WORDS: readonly (readonly [RegExp, string, boolean?])[] = [
  [/\b(look up|up there|upstairs|dome|ceiling|glass|roof|sky|clouds?|tower|stairs|in the air|high)\b/i, 'up'], [/\b(small|size of a|thumb|little|tiny|narrow|short)\b/i, 'small', true], [/\b(big|huge|large|whole|everything|all of|every|long|wide|full|miles|hundred|thousand)\b/i, 'big', true],
  [/\b(nobody|never|no idea|not one|nothing|none|neither|no longer|do not|does not|did not|is not|are not|cannot)\b/i, 'no'], [/\b(maybe|perhaps|usually|who knows|i forget|theory|somebody|either|depends)\b/i, 'shrug', true], [/\b(one|two|three|four|five|six|seven|eight|nine|ten|twenty|forty|first|second)\b/i, 'count'],
  [/\b(there|over there|north|south|east|west|down the|up the|across|behind|beside|next to|straight|out on|that way|corner|street|avenue)\b/i, 'there'], [/^(i|we|my|our)\b|\b(i am|i have|i keep|i know|myself|to me)\b/i, 'me'], [/\b(you|your)\b/i, 'offer'],
];
const flip = ([x, y, z]: [number, number, number]): [number, number, number] => [x, y, -z];
/** Seconds one needs for it, spoken without haste. */
export const spoken = (text: string) => clamp(1 + 0.05 * text.length, 2, 5.4);

export function speech(text: string, hands: Hands, still?: Motion | null): Speech {
  let seed = 7; for (let i = 0; i < text.length; i++) seed = (seed * 31 + text.charCodeAt(i)) % 2147483647;
  const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647, L = spoken(text), parts = text.split(/(?<=[.,:;?!])\s+/).filter(Boolean), all = parts.reduce((a, p) => a + p.length + 8, 0);
  const keys: Key[] = [], nods: [number, number][] = [], shakes: [number, number][] = [], tilts: [number, number, number][] = [];
  const side = (s: Shape, i: 0 | 1, by = 0): Partial<Key> => { const a: [number, number, number] = [s.at[0] + 0.03 * by, s.at[1] + 0.05 * by, s.at[2]]; return i ? { L: flip(a), pL: flip(s.palm), fL: flip(s.tips), gL: s.grip ?? 0.25 } : { R: a, pR: s.palm, fR: s.tips, gR: s.grip ?? 0.25 }; };
  const key = (t: number, r: Shape, l: Shape, k: Partial<Key> = {}, by = 0) => { if (!keys.length || t > keys[keys.length - 1].t + 0.09) keys.push({ t, hip: [0, 0.92, 0], cl: 2, ...side(r, 0, by), ...side(l, 1, by), ...k }); };
  const soft = (s: Shape): Shape => ({ ...s, at: [HANG.at[0] + (s.at[0] - HANG.at[0]) * 0.55, HANG.at[1] + (s.at[1] - HANG.at[1]) * 0.55, HANG.at[2] + (s.at[2] - HANG.at[2]) * 0.55] });
  let t = 0.12, main: 0 | 1 = hands === 'left' ? 1 : hands === 'right' ? 0 : rnd() < 0.7 ? 0 : 1, last = '';
  key(0, HANG, HANG);
  for (const p of parts) {
    const d = ((p.length + 8) / all) * (L - 0.3), hit = t + Math.min(0.42, d * 0.36), found = WORDS.find(([r]) => r.test(p)), name = found && found[1] !== last ? found[1] : last === 'beat' ? 'offer' : 'beat', two = hands === 'both' && (!!found?.[2] || rnd() < 0.22), s = SHAPES[name], o = two ? s : HANG, end = /[.?!]$/.test(p), way = main ? 1 : -1;
    if (hands !== 'none') {
      const twist = way * -(3 + 5 * rnd()), a = main && !two ? o : s, b = main || two ? s : o;
      key(hit, a, b, { cy: twist, cl: 4 + 2 * rnd(), cs: (rnd() - 0.5) * 4 }, 0.5 + 0.5 * rnd());
      if (name === 'no') { const q = { ...s, at: [s.at[0], s.at[1], s.at[2] + 0.2] as [number, number, number] }; key(hit + 0.28, main && !two ? o : q, main || two ? q : o, { cy: -twist, cl: 4 }); } else if (d > 1.3) { key(hit + 0.3, a, b, { cy: twist * 0.6, cl: 3 }, -0.7); key(hit + 0.62, a, b, { cy: twist, cl: 5 }, 0.5); }
      if (end) key(t + d, main && !two ? HANG : soft(s), main || two ? soft(s) : HANG, { cl: 2 });
    }
    if (name === 'no' || /\bno\b/i.test(p)) shakes.push([hit, 0.7]); else nods.push([hit + 0.05, 0.8 + 0.5 * rnd()]);
    if (/\?$/.test(p) || name === 'shrug') tilts.push([hit, Math.min(1.4, d), rnd() < 0.5 ? 1 : -1]); else if (rnd() < 0.35) tilts.push([hit, Math.min(1.2, d), rnd() < 0.5 ? 0.6 : -0.6]);
    if (hands === 'both' && end && rnd() < 0.45) main = main ? 0 : 1;
    last = name; t += d;
  }
  key(L, HANG, HANG); keys.push({ t: Math.max(L + 0.35, keys[keys.length - 1].t + 0.35), hip: [0, 0.92, 0], cl: 2, ...side(HANG, 0), ...side(HANG, 1) });
  const end = keys[keys.length - 1].t, m = hands === 'none' ? null : move(keys), motion = m && (hands !== 'both' && still ? held(m, still, hands === 'right' ? 1 : 0) : m);
  return { motion, length: end, nod(u, o) {
    let left = 0, down = 0, tilt = 0;
    for (const [at, k] of nods) down += 0.1 * k * bell(u, at, 0.42) + 0.05 * k * bell(u, at + 0.36, 0.34);
    for (const [at, k] of shakes) if (u > at - 0.15 && u < at + 0.85) left += 0.15 * k * Math.sin((u - at) * 13) * bell(u, at + 0.32, 1.05);
    for (const [at, d, k] of tilts) tilt += 0.13 * k * ramp(u, at - 0.1, at + 0.2) * (1 - ramp(u, at + d - 0.2, at + d + 0.2));
    if (u > L) down += 0.12 * bell(u, L + 0.22, 0.5); // that was it
    o[0] = left; o[1] = down; o[2] = tilt;
  } };
}

/** Movement `m` with one arm (0 right, 1 left) taken from another one: the hand that holds something goes on holding it. */
export function held(m: Motion, still: Motion, side: 0 | 1): Motion {
  const b = new Body(), from = (side ? B.collarL : B.collarR) * 4, grips: [number, number] = [0.3, 0.3], points: [number, number] = [0, 0];
  return { get length() { return m.length; }, loop: m.loop, grips, points, sample(t, o) {
    m.sample(t, o); still.sample(t, b); o.q.set(b.q.subarray(from, from + 16), from);
    for (const i of [0, 1] as const) { const w = i === side ? still : m; grips[i] = w.grips?.[i] ?? 0.3; points[i] = w.points?.[i] ?? 0; }
  } };
}
