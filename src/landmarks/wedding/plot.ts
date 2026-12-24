import type { Dress, Foot, Paw, Pose } from './rat';
import type { V3 } from './flesh';
import { AGAIN, beats, DANCE, LONG, MARCH, pace, type Note } from './score';
import { at, AISLE, during, DOWNWARD, ease, EASTWARD, lerp, near, Track, UPWARD, WESTWARD, type Mark } from './walk';

const { sin, cos, min, max, hypot, floor, PI, abs } = Math;
/** The seconds of the show. */
export const T = { in: 0.6, there: 9.4, ribbon: 10.8, flat: 14.8, organ: 16.6, groom: 30.4, bride: 41.6, vows: 55.6, tears: 60.6, ring: 68.4, think: 72.6, dance: 77.6, eyes: 77.6 + DANCE, cat: 95.2, gift: 102.4, nod: 104.2, gone: 109, light: 109.4, open: 111, rice: 115, leave: 119.4, shoe: 127, end: 136 } as const;
/** Where one comes in again after getting up. */
export const SCENES = [0, T.organ, T.groom, T.bride, T.vows, T.ring, T.dance, T.eyes - 1.5, T.light, T.leave] as const;
export const sceneOf = (t: number) => { let s = 0; for (const q of SCENES) if (q <= t) s = q; return s; };

export const GROOM = 0, BRIDE = 1, PRIEST = 2, ORGANIST = 3, PUP = 4, GUEST = 7, GUESTS = 14, CAST = GUEST + GUESTS;
/** How big, and in what. */
export const SIZE = [1.14, 1.02, 0.96, 0.9, 0.62, 0.6, 0.53, ...Array.from({ length: GUESTS }, (_, i) => [0.98, 1.0, 0.93, 1.04, 1.06, 0.92, 1.0, 0.95, 0.9, 1.05, 1.0, 1.0, 0.97, 0.97][i])];
const brown = { fur: 0x7a5f49, belly: 0xd9c7ae }, gray = { fur: 0x74726f, belly: 0xd9d6cf }, dark = { fur: 0x40362f, belly: 0xa8957e }, cream = { fur: 0xc2a884, belly: 0xf0e6d2 }, red = { fur: 0x94603c, belly: 0xe6cfae };
export const LOOKS: Dress[] = [
  { ...brown, wears: ['tails', 'bow'] }, { ...cream, wears: ['veil'] }, { ...gray, old: true, wears: ['cap', 'glasses', 'shawl'], tint: 0x5b3f86 }, { fur: 0x8a6a4c, belly: 0xe2d0b2, wears: ['scarf'], tint: 0xb7433a },
  { ...brown, wears: ['ribbon'], plain: true }, { ...gray, wears: ['bow'], tint: 0x3f6fa8, plain: true }, { ...red, ear: 0xc79a80 },
  // The guests by pairs, from the print up to the gangway: left, right.
  { ...gray, fat: 1.12, wears: ['apron', 'ribbon'], tint: 0xd9a03c, plain: true }, { ...brown, fat: 1.08, wears: ['vest', 'hat'], tint: 0x2f5a48, plain: true }, { ...red, wears: ['bonnet'], tint: 0x6f93b8, plain: true }, { ...dark, wears: ['medals', 'button'], tint: 0x3a5f3f, plain: true },
  { ...dark, wears: ['bow'], tint: 0xd8d2c2, plain: true }, { ...cream, wears: ['flower', 'beads'], plain: true }, { ...brown, wears: ['shawl'], tint: 0x9a3f4a, plain: true }, { ...gray, wears: ['scarf'], tint: 0x3f7fb0, plain: true },
  { ...cream, wears: ['bow'], tint: 0x8c2f3a, plain: true }, { ...red, fat: 1.1, wears: ['vest'], tint: 0x5a4a7a, plain: true }, { ...gray, wears: ['button'], tint: 0xc8453a, plain: true }, { ...brown, wears: ['flower'], plain: true },
  { ...dark, wears: ['bow'], tint: 0xb7332c, plain: true }, { ...brown, wears: ['bow'], tint: 0xb7332c, plain: true },
];
/** The rows, on the sidewalk from just behind the print to its far edge; `RIB` is where the ribbon begins. */
export const pairS = (i: number) => 0.42 + 0.13 * i; const SIDE = 0.185, CANDLE = 0.096; const RIB = 1.33;
/** Two of them unroll the ribbon, two bring the ring. */
const USHER = [12, 13]; export const BEARER = [10, 11]; const FLED = [1, 3, 5];

/** The harmonica lies beside the rows, on the side of whoever looks on. `HARP.s` is its low end. */
export const HARP = { s: 0.545, q: 0.52, long: 0.26, tall: 0.030 };
const key = (step: number) => HARP.s + 0.026 + step * 0.0205;
export const COIN = { r: 0.026, thick: 0.0032, s: 0.325, spun: 0.36 };
/** Beside the right shoe of whoever sits on the step: filled in by the show. */
export const SHOE = { s: 1.13, q: 1.80 };
/** What lies in front of the cat, and where its nose is when it stops. */
export const GIFT = { s: 0.53, q: 0 };
/** The grandfather: middle of the print, and the way his nose points. */
export const PRINT = { yaw: 0.42 };

// -------------------------------------------------------------- who walks where --
const inward = (side: number) => near(side < 0 ? EASTWARD : WESTWARD, DOWNWARD, 0.42);
const tracks: Track[] = [];
/** Whoever stands nearest to the gangway goes first, as soon as the couple and the train are through. */
export const leaving = (j: number) => T.leave + 4.3 + 0.16 * (6 - (j >> 1)) + (j % 2 ? 0.3 : 0) + (BEARER.includes(j) ? 1.3 : 0);
const add = (i: number, from: [number, number], yaw: number, marks: Mark[]) => { tracks[i] = new Track(SIZE[i], from, yaw, marks); };
/** Up the gangway and out of sight. */
const OUT = 3.7;
{
  const lie = 0;
  add(GROOM, [3.4, 0], DOWNWARD, [{ t: 21.6, to: [[2, 0], [0.24, 0]], by: 30.6 }, { t: 32.4, to: [[0.12, -0.06], [-lie, 0]], by: 33.4 }, { t: 33.5, face: PRINT.yaw }, { t: 39.2, face: UPWARD - 0.5 }, { t: 41.7, to: [[0.02, -0.15], [0.2, -0.062]], by: 43.2 }, { t: 43.4, face: UPWARD }, { t: 53.6, face: DOWNWARD - 0.25 }, { t: T.ring + 1.2, face: UPWARD - 0.35 }, { t: T.dance - 1.5, to: [[COIN.s, -0.02]], by: T.dance - 0.9, step: 3 }, { t: 108.6, to: [[0.36, -0.062]], by: 109.3, step: 3 }, { t: T.leave, to: [[1.2, -0.045], [2.6, -0.045], [OUT, -0.045]], by: T.leave + 11.5 }]);
  add(BRIDE, [2.6, 0], DOWNWARD, [{ t: T.bride, to: [[2, 0], [0.5, 0.02], [0.2, 0.062]], by: 53.4 }, { t: 53.6, face: DOWNWARD + 0.25 }, { t: T.ring + 1.4, face: UPWARD + 0.35 }, { t: T.dance - 1.5, to: [[COIN.s, 0.02]], by: T.dance - 0.9, step: 3 }, { t: 108.6, to: [[0.36, 0.062]], by: 109.3, step: 3 }, { t: T.leave, to: [[1.2, 0.045], [2.6, 0.045], [OUT, 0.045]], by: T.leave + 11.5 }]);
  add(PRIEST, [0.05, -1.5], EASTWARD, [{ t: 44, to: [[-0.12, -0.7], [-0.17, -0.02]], by: 55.4, step: 3.2 }, { t: 55.5, face: UPWARD }, { t: T.leave + 4.4, to: [[-0.05, -0.1], [0.4, 0], [OUT, 0]], by: T.leave + 18 }]);
  add(ORGANIST, [2.2, 0.7], DOWNWARD, [{ t: 12.6, to: [[0.95, 0.62], [key(0) - 0.045, HARP.q]], by: 16.0 }, { t: 16.05, face: UPWARD }, { t: T.leave + 5.4, to: [[0.6, 0.36], [1.8, 0.33], [2.2, 0.05], [OUT, 0]], by: T.leave + 18.6 }]);
  for (let k = 0; k < 3; k++) {
    const b = [0.135, 0.20, 0.27][k], q = [0.03, -0.03, 0.0][k];
    add(PUP + k, [2.6 + b, q], DOWNWARD, [{ t: T.bride, to: [[2 + b, q], [0.5 + b, q + 0.02 * (k < 2 ? 1 : 0)], [0.2 + b, 0.062 + q]], by: 53.4, step: 4.5 }, ...(k < 2 ? [{ t: 57.4, to: [[0.28, [-0.10, -0.12][k]], [[0.24, 0.13][k], -0.205]] as [number, number][], by: 59 }, { t: 59.1, face: near(EASTWARD, UPWARD, 0.25) }] : [{ t: 57.8, to: [[0.34, -0.09], [0.10, -0.14], [0.03, -0.225]] as [number, number][], by: 59.6 }, { t: 59.7, face: near(EASTWARD, UPWARD, 0.25) }]), { t: k < 2 ? T.leave + 1.0 + k * 0.5 : T.shoe - 1.5, to: k < 2 ? [[0.36, 0.0], [1.4, 0], [OUT, 0]] : [[-0.12, 0.05], [0.10, 0.60], [0.70, 1.15], [SHOE.s - 0.04, SHOE.q - 0.36], [SHOE.s - 0.01, SHOE.q - 0.175]], by: k < 2 ? T.leave + 12.6 + k * 0.5 : T.shoe + 3.0 }, ...(k === 2 ? [{ t: T.shoe + 3.1, face: near(EASTWARD, DOWNWARD, 0.12) }, { t: T.shoe + 7.0, to: [[1.75, 1.0], [2.2, 0.3], [3.4, 0.05]] as [number, number][], by: T.end + 1.5 }] : [])]);
  }
  for (let j = 0; j < GUESTS; j++) {
    const i = j >> 1, s = pairS(i), m = j % 2 ? 1 : -1, home: [number, number] = [s, m * SIDE], late = [0, 0.05, 0, 0.09, 0.02, 0.12, 0][i] * (m > 0 ? 1 : 0.5), M: Mark[] = [{ t: T.in + late, to: [[s + 0.35, m * 0.075], [s + 0.06, m * 0.15], home], by: T.there + late }, { t: T.there + 0.1 + late, face: inward(m) }];
    if (USHER.includes(j)) M.push({ t: T.ribbon - 0.8, to: [[1.3, m * 0.2], [RIB + 0.075, m * 0.036]], by: T.ribbon - 0.1 }, { t: T.ribbon - 0.05, face: DOWNWARD }, { t: T.ribbon + 0.1, to: [[0.262 + 0.062, m * 0.036]], by: T.flat, step: 6 }, { t: T.flat + 1.5, to: [[0.27, m * 0.30], [1.1, m * 0.34], home], by: 20.4, step: 6 }, { t: 20.5, face: inward(m) });
    if (BEARER.includes(j)) M.push({ t: 62.4, to: [[s + 0.08, m * 0.3], [2.2, m * 0.2], [2.45, m * 0.045]], by: 67 }, { t: 67.1, face: DOWNWARD }, { t: 68.0, to: [[COIN.s + 0.075, m * 0.045]], by: T.think }, { t: T.think + 0.15, to: [[COIN.s + 0.01, m * 0.098]], by: T.think + 0.75, step: 3 }, { t: T.think + 0.8, face: near(m < 0 ? EASTWARD : WESTWARD, UPWARD, 0.16) }, { t: T.dance + 0.6, to: [[COIN.s - 0.01, m * 0.172]], by: T.dance + 1.4, step: 3 }, { t: T.dance + 1.45, face: near(m < 0 ? EASTWARD : WESTWARD, DOWNWARD, 0.1) });
    if (FLED.includes(j)) M.push({ t: T.eyes + 1.4 + i * 0.12, to: [[s - 0.06, 0.30], [-0.12 + i * 0.07, 0.42 - i * 0.03]], by: T.eyes + 2.9 + i * 0.3, step: 7 }, { t: T.eyes + 3.3 + i * 0.3, face: UPWARD }, { t: T.gone - 0.2 + (2 - i) * 0.3, to: [[0.16, 0.34], [s - 0.02, 0.30], home], by: T.gone + 1.4 + (2 - i) * 0.3, step: 6 }, { t: T.gone + 1.5 + (2 - i) * 0.3, face: inward(m) });
    const at0 = BEARER.includes(j) ? COIN.s : s, go = leaving(j);
    M.push({ t: go, to: [[at0 + 0.12, m * 0.06], [OUT, m * 0.05]], by: go + (OUT - at0) / 0.3 });
    add(GUEST + j, [s + 2.75, m * 0.075], DOWNWARD, M);
  }
}

// ----------------------------------------------------------------- what they do --
export interface Candle { x: number; y: number; z: number; /** 0 out, 1 burning. */ lit: number; on: boolean }
export interface Grain { x: number; y: number; z: number; spin: number; on: boolean }
/** Everything that is not a rat, as it is at a second. */
export interface Props {
  candles: Candle[]; rice: Grain[];
  /** The ribbon lies from `from` down to `to`; the rest is still on the roll. */ ribbon: { from: number; to: number; roll: number; spin: number }; caps: [number, number, number, number][];
  coin: { x: number; y: number; z: number; /** Upright 1, flat 0. */ up: number; roll: number; turn: number; /** Turned to show its face. */ show: number; on: boolean };
  gift: { s: number; q: number; y: number; bow: number; lid: number; rind: number; on: boolean; held: boolean };
  /** How far the last pup is rolled up in the train. */ bundle: number; cap: { x: number; y: number; z: number; on: boolean };
}
const paw = (p: Pose, i: 0 | 1, to: V3, k = 1) => { const a = p.paws[i], c: V3 = 'c' in a ? a.c : to; p.paws[i] = { c: [lerp(c[0], to[0], k), lerp(c[1], to[1], k), lerp(c[2], to[2], k)] }; };
const both = (p: Pose, to: V3, k = 1) => { paw(p, 0, to, k); paw(p, 1, [to[0], to[1], -to[2]], k); };
const beside = (n: number, t: number, every: number, long: number) => { const u = (t + n * 1.37) % every; return u < long ? sin((u / long) * PI) : 0; };
/** Everybody breathes, blinks and sniffs, each in their own time. */
function alive(p: Pose, n: number, t: number, still: number) {
  const k = 1 - still; p.sniff = (t * 9 + n * 2.1) * (0.4 + 0.6 * beside(n, t, 3.1, 1.2)) * k; p.hip += 0.05 * sin(t * 4.2 + n) * k;
  const b = (t * 0.9 + n * 0.77) % 2.6; if (b < 0.13) p.eyes *= 1 - k; p.ears = [p.ears[0] + 0.35 * beside(n, t, 4.7, 0.22) * k, p.ears[1] + 0.3 * beside(n + 3, t, 5.3, 0.2) * k];
  p.tail.wave += t * 1.1 * k + n; p.head[1] += 0.10 * sin(t * 0.7 + n * 1.9) * k; p.head[0] += 0.03 * sin(t * 1.3 + n) * k;
}
/** Turns the head towards a place on the plan, as far as a neck goes. */
function look(p: Pose, x: number, z: number, up: number, k: number) { const a = Math.atan2(-(z - p.z), x - p.x), d = near(0, a - p.yaw, 1); p.head[1] = lerp(p.head[1], max(-1.25, min(1.25, d)), k); p.head[0] = lerp(p.head[0], up, k); }
function lookAt(p: Pose, s: number, q: number, up: number, k: number) { const [x, z] = at(s, q); look(p, x, z, up, k); }
const bow = (p: Pose, k: number) => { p.lean += 0.62 * k; p.bend += 0.45 * k; p.head[0] -= 0.55 * k; p.hip -= 0.35 * k; paw(p, 0, [2.6, 7.6, 0.2], k); paw(p, 1, [0.2, 6.4, -2.6], k); p.ears[0] += 0.4 * k; p.ears[1] += 0.4 * k; };
/** Into the tail, which comes round in front for it. */
const weep = (p: Pose, k: number, t: number, n: number) => { const s = sin(t * 11 + n) * 0.5 + 0.5; both(p, [2.7, 11.3, 0.5], k); p.head[0] = lerp(p.head[0], -0.42, k); p.bend += (0.16 + 0.05 * s) * k; p.eyes = lerp(p.eyes, 0.08, k); p.hip += 0.12 * s * k; p.ears[0] += 0.75 * k; p.ears[1] += 0.75 * k; p.tail.up = lerp(p.tail.up, 0.85, k); p.tail.curl = lerp(p.tail.curl, 1.02 * (n % 2 ? 1 : -1), k); p.tail.amp *= 1 - k; };
const cheer = (p: Pose, k: number, t: number, n: number) => { const s = abs(sin(t * 6.4 + n * 1.3)); paw(p, 0, [1.4, 13.6 + s, 2.9], k); paw(p, 1, [1.4, 13.6 + s, -2.9], k); p.jaw = max(p.jaw, 0.7 * k); p.head[0] += 0.25 * k; p.hip += 0.42 * s * k; };
/** Nobody moves a whisker. */
const stiff = (p: Pose, k: number) => { p.ears[0] = lerp(p.ears[0], -0.12, k); p.ears[1] = lerp(p.ears[1], -0.12, k); p.eyes = lerp(p.eyes, 1.22, k); p.hip += 0.12 * k; p.lean = lerp(p.lean, -0.05, k); };
const talk = (t: number, a: number, b: number) => (t > a && t < b ? abs(sin((t - a) * 15)) * (0.5 + 0.5 * sin((t - a) * 6.1 + 1)) : 0);

/** Where the organist is on his instrument: at every note on its key, and between them on the way to the next. */
function organ(p: Pose, u: number, N: Note[], t: number) {
  let i = 0; while (i + 1 < N.length && N[i + 1].t <= u) i++;
  const a = N[i], b = N[min(N.length - 1, i + 1)], gap = max(0.05, b.t - a.t), far = abs(b.step - a.step), go = min(gap * 0.8, 0.13 + 0.05 * far), e = b === a ? 0 : ease(u, b.t - go, b.t), s = lerp(key(a.step), key(b.step), e), dir = Math.sign(b.step - a.step) || 1, land = max(0, 1 - (u - a.t) / 0.16), way = (b.step - a.step) * 0.0205, L = 0.021, n = max(1, Math.round(abs(way) / L)), ph = e * n;
  const [x, z] = at(s, HARP.q), up = b.jump ? sin(ease(u, b.t - go, b.t) * PI) : 0, run = e > 0 && e < 1 ? 1 : 0;
  // While a long note sounds he leans on it and looks ahead for the next one.
  p.x = x; p.z = z; p.yaw = near(UPWARD, DOWNWARD, dir > 0 ? 0 : 1); const face = i > 0 && Math.sign(a.step - N[i - 1].step || 1) !== dir ? ease(u, a.t + 0.06, a.t + 0.24) : 1; p.yaw = lerp(near(dir > 0 ? DOWNWARD : UPWARD, EASTWARD, 1), dir > 0 ? UPWARD : DOWNWARD, 1); p.yaw = near(dir > 0 ? DOWNWARD : UPWARD, dir > 0 ? UPWARD : DOWNWARD, face);
  const y = 100 * up * 0.052 / p_size; p.hip = 4.1 - 1.15 * land * (a.jump ? 1.25 : 0.7) + y + 0.2 * run; p.lean = 0.08 + 0.42 * run * (1 - up) - 0.16 * land; p.bend = 0.22 * land; p.roll = 0.2 * sin(ph * PI) * run + 0.12 * land * (i % 2 ? 1 : -1);
  p.feet = [0, 1].map((f): Foot => { const m = f ? -1 : 1, st = max(0, min(n, 2 * floor((ph + f) / 2) + (1 - f))), u2 = min(1, max(0, ((ph + f) % 2) - 1)), q = run ? min(1, (st - 1 + (((ph + f) % 2) > 1 ? 1 : 0) * u2 * 2) / n) : e >= 1 ? 1 : 0, ss = lerp(key(a.step), key(b.step), min(1, max(0, b.jump ? e : run ? q : e))), [fx, fz] = at(ss, HARP.q), k = SIZE[ORGANIST] * 0.01; return { x: fx + sin(p.yaw) * m * 1.15 * k, z: fz + cos(p.yaw) * m * 1.15 * k, y: y * 1.0 + (run && !b.jump ? sin(u2 * PI) * 1.1 : 0), yaw: p.yaw, tip: up * 0.6 }; }) as [Foot, Foot];
  const flap = 0.5 + 0.5 * sin(t * 21); const wide = max(up, run * 0.5, land * 0.6); paw(p, 0, [1.6 + run, 8.2 + 5.2 * wide + 1.6 * flap * run, 2.2 + 2.2 * wide]); paw(p, 1, [1.6 + run, 8.2 + 5.2 * wide + 1.6 * (1 - flap) * run, -2.2 - 2.2 * wide]);
  p.head[0] = -0.25 + 0.4 * up; p.jaw = 0.35 + 0.25 * sin(t * 13); p.tail.up = 0.35 + 0.5 * up; p.tail.wave = t * 7; p.tail.amp = 0.5; p.ears = [0.35 * run + 0.4 * up, 0.35 * run + 0.4 * up];
  if (a.wrong) { // that was not it. He looks at his feet, then at the key beside it
    const k = during(u, a.t + 0.22, b.t - go, 0.12); p.head[0] = lerp(p.head[0], -0.75, k); p.ears = [0.9 * k, 0.9 * k]; p.jaw *= 1 - k; both(p, [0.8, 12.6, 1.9], k); p.eyes = lerp(1, 1.25, k);
  }
}
/** The second in which the last pup steps on the train. */
export const TRIP = 46.4;
const p_size = SIZE[ORGANIST];

const candleHand = (p: Pose, k: number) => { paw(p, 0, [3.2, 9.0, 0.35], k); paw(p, 1, [3.2, 8.2, -0.35], k); };
/** Seconds when somebody puts a candle down, and takes it up again to go. */
const down = (j: number) => T.there + 0.55 + (j % 5) * 0.09, relit = (j: number) => T.light + 0.15 * (j >> 1) + (j % 2) * 0.07, off = (j: number) => leaving(j) - 0.75;
const quiet = (t: number) => during(t, T.eyes, T.gone - 0.2, 0.12, 0.5);

/** Everything at one second: the poses into `P`, the rest comes back. */
export function play(t: number, P: Pose[]): Props {
  const still = quiet(t), W = beats(t - T.dance), swing = t > T.dance && t < T.eyes ? sin((W * PI) / 1.5) * pace(t - T.dance) : 0;
  const out: Props = { candles: [], rice: [], ribbon: { from: RIB, to: RIB, roll: 1, spin: 0 }, caps: [], coin: { x: 0, y: 0, z: 0, up: 1, roll: 0, turn: 0, show: 0, on: false }, gift: { s: GIFT.s, q: GIFT.q, y: 0, bow: 0, lid: 0, rind: 0, on: false, held: false }, bundle: 0, cap: { x: 0, y: 0, z: 0, on: false } };
  for (let i = 0; i < CAST; i++) P[i] = tracks[i].pose(t);
  const pose = P as (Pose & { pace: number; way: number })[];
  const cs = t < T.eyes ? 0 : 1;

  // ---- groom
  { const p = pose[GROOM], flat = during(t, 34.0, 36.8, 0.7, 0.6), out1 = during(t, 34.9, 36.3, 0.35);
    lookAt(p, 0, 0, -0.55, during(t, 30.8, 33.8, 0.3)); if (during(t, 31.0, 32.3) > 0) { p.head[2] = 0.35 * sin((t - 31) * 3) * during(t, 31, 32.4); paw(p, 0, [2.8, 11.2, 0.6], during(t, 31.0, 32.2)); }
    if (flat > 0) { // down into the print, arms and legs where they go
      p.hip = lerp(p.hip, 1.75, flat); p.ahead = -1.4 * flat; p.lean = lerp(p.lean, 1.55, flat); p.twist = 0; p.head[0] = lerp(p.head[0], -0.24 + 0.08 * sin(t * 3), flat); p.jaw = 0; const k = SIZE[GROOM] * 0.01;
      const hand = (s: number): Paw => { const u = lerp(5.5, 6.6, out1), v = lerp(1.6, 5.2, out1); return { w: [p.x + (u * cos(p.yaw) + s * v * sin(p.yaw)) * k, 0.004, p.z + (-u * sin(p.yaw) + s * v * cos(p.yaw)) * k] }; };
      if (flat > 0.5) p.paws = [hand(1), hand(-1)]; else both(p, [4.5, 9, 1.4], flat * 2);
      p.feet = p.feet.map((f, i) => { const s = i ? -1 : 1, u = -5.6, v = lerp(1.6, 3.4, out1); return { x: lerp(f!.x, p.x + (u * cos(p.yaw) + s * v * sin(p.yaw)) * k, flat), z: lerp(f!.z, p.z + (-u * sin(p.yaw) + s * v * cos(p.yaw)) * k, flat), y: 0, yaw: p.yaw - s * 0.45 * flat, tip: 1.2 * flat }; }) as [Foot, Foot];
      p.eyes = 1 - 0.0 * flat; p.head[1] += 0.25 * sin((t - 35) * 5) * during(t, 35.4, 36.2, 0.2); p.tail.up = 0; p.tail.curl = 0; p.tail.amp *= 1 - flat;
    }
    { const me = during(t, 37.4, 38.4, 0.2), him = during(t, 38.4, 39.6, 0.2); paw(p, 0, [2.6, 9.3, 0.2], me); paw(p, 0, [4.6, 5.6, 1.4], him); lookAt(p, 0.35, 0.2, 0.15, me); look(p, 0.03, 0, -0.75, him); p.lean += 0.25 * him; p.jaw = max(p.jaw, talk(t, 37.5, 38.1), talk(t, 38.6, 39.3)); }
    if (t > 43.4 && t < 53.6) { lookAt(p, 1.2, 0, 0.1, 1); p.hip += 0.25 * during(t, 44, 53) * abs(sin(t * 3)); both(p, [2.6, 7.2, 0.7], 1); p.tail.up = 0.4; p.tail.amp = 0.5; p.tail.wave = t * 5; } }
  // ---- bride
  { const p = pose[BRIDE]; if (t > T.bride && t < 54) { both(p, [3.0, 8.0, 0.4], 1); p.head[0] = 0.02 - 0.1 * during(t, 52, 54); }
    if (t > 50.2 && t < 53.2) { p.head[0] += 0.0; } }
  // ---- the two in front of the officiant
  if (t > 53.6 && t < T.dance - 0.2) for (const [i, o, m] of [[GROOM, BRIDE, -1], [BRIDE, GROOM, 1]] as const) {
    const p = pose[i], q = pose[o], peek = during(t, 57 + i, 58.6 + i, 0.25) + during(t, 63 + i * 0.5, 66.5, 0.4); look(p, q.x, q.z, i ? 0.22 : -0.1, min(1, peek)); p.head[2] = 0.18 * m * min(1, peek) * (i ? 1 : -1);
    if (t > 54.4 && t < T.ring + 1) { const k = ease(t, 54.4, 55), mid = at(0.19, 0); p.paws[i ? 0 : 1] = k > 0.5 ? { w: [mid[0], 0.062, mid[1]] } : p.paws[i ? 0 : 1]; }
    // The ring: at it, at the paw, at it, at each other.
    const u = t - T.think; if (u > -2 && u < 4) { lookAt(p, COIN.s + 0.1, 0, -0.1, 1); if (i) { paw(p, 0, [4.2, 8.6, -0.3], during(t, T.think + 0.3, T.think + 3.2)); p.head[0] = -0.35 * during(u, 0.9, 1.6, 0.15) - 0.1; } else p.head[0] = -0.4 * during(u, 0.9, 1.6, 0.15) - 0.1; const k = during(u, 1.9, 3.0, 0.2); look(p, q.x, q.z, 0.05, k); if (!i) { paw(p, 0, [1.8, 9.8, 3.6], during(u, 2.1, 3.0, 0.2)); paw(p, 1, [1.8, 9.8, -3.6], during(u, 2.1, 3.0, 0.2)); } }
  }
  // ---- the officiant
  { const p = pose[PRIEST]; p.lean += 0.16; p.bend += 0.34; p.head[0] += 0.02; p.hip -= 0.25; paw(p, 0, [2.6, 7.4, 0.7]); paw(p, 1, [2.6, 7.4, -0.7]);
    const a = during(t, 57.0, 58.2, 0.2), b = during(t, 58.6, 59.7, 0.2), c = during(t, 63.9, 65.2, 0.25); // Squeak. Squeak? Squeak.
    p.bend -= 0.30 * max(a, b, c); paw(p, 0, [3.2, 12.2, 1.5], a); paw(p, 0, [3.0, 10.2, 3.2], b); paw(p, 1, [3.0, 10.2, -3.2], b); both(p, [2.2, 13.0, 3.0], c); p.head[2] = 0.32 * b; p.head[0] += 0.18 * a + 0.1 * b + 0.28 * c; p.jaw = max(talk(t, 57.15, 57.75), talk(t, 58.75, 59.35), talk(t, 64.0, 65.0)); p.eyes = 1 - 0.85 * during(t, 65.3, 66.6, 0.3);
    if (t > T.ring && t < T.eyes) { lookAt(p, COIN.s, 0, -0.05, 1); p.roll += swing * 0.09; } }
  // ---- the organist
  { const p = pose[ORGANIST], u = t - T.organ, v = t - (T.bride + 0.15);
    const on = t > 16.0 && t < T.leave + 5.35, back = ease(t, T.leave + 4.8, T.leave + 5.3);
    if (on) { // on the harmonica from now on, 3 cm up
      const [x, z] = at(key(0), HARP.q); p.x = x; p.z = z; p.y = HARP.tall; p.yaw = UPWARD;
      if (back > 0) { const [x0, z0] = at(key(0) - 0.045, HARP.q); p.x = lerp(x, x0, back); p.z = lerp(z, z0, back); p.y = HARP.tall * (1 - ease(back, 0.4, 1)) + 0.015 * sin(back * PI); p.feet = [null, null]; }
      else if (u >= -0.6 && u < 0) { const k = ease(u, -0.6, 0), [x0, z0] = at(key(0) - 0.045, HARP.q); p.x = lerp(x0, x, k); p.z = lerp(z0, z, k); p.y = HARP.tall * ease(u, -0.6, -0.25) + 0.03 * sin(k * PI); p.feet = [null, null]; both(p, [2, 12.5, 2.6], 1 - k); }
      else if (u < LONG + 0.3) organ(p, max(0, u), MARCH, t);
      else if (v >= -0.2 && v < LONG + 0.2) organ(p, max(0, v), AGAIN, t);
      else { // out of breath, hands on his knees; then he listens like everybody else
        p.feet = [null, null]; p.yaw = near(UPWARD, WESTWARD, 0.9); const puff = max(during(t, T.organ + LONG + 0.3, T.groom + 7, 0.3, 2), during(t, T.bride + LONG + 0.2, T.vows + 5, 0.3, 2)), s = 0.5 + 0.5 * sin(t * 9); p.lean += (0.42 + 0.06 * s) * puff; p.bend += (0.3 + 0.14 * s) * puff; both(p, [2.6, 4.6 + s * 0.3, 1.6], puff); p.jaw = 0.55 * puff * (0.5 + 0.5 * s); p.head[0] += -0.1 * puff; p.roll += swing * 0.1;
      }
    } }
  // ---- three pups and a train
  for (let k = 0; k < 3; k++) { const p = pose[PUP + k]; if (t > T.bride - 1 && t < 56.6) { p.paws = [{ c: [3.4, 10.4, 0.9] }, { c: [3.4, 10.4, -0.9] }]; p.lean += 0.05; p.head[0] += 0.12; } }
  { const p = pose[PUP + 2], a = TRIP, fall = ease(t, a, a + 0.32) * (1 - ease(t, 55.0, 55.7)), wrap = ease(t, a + 0.35, a + 1.9) * (1 - ease(t, 54.1, 55.0));
    if (fall > 0) { const k = SIZE[PUP + 2]; p.lean = lerp(p.lean, 1.5, fall); p.hip = lerp(p.hip, 2.6, fall) + sin(ease(t, a, a + 0.32) * PI) * 1.5; p.ahead = -4 * fall; const spin = (ease(t, a + 0.3, a + 2.0) * 3 + ease(t, 53.9, 55.0) * 2) * 2 * PI; p.twist = spin; p.head = [lerp(p.head[0], 0.15, fall), 0.0, spin]; p.jaw = 0.6 * during(t, a, a + 0.9, 0.1); void k;
      p.feet = [0, 1].map((i): Foot => { const s = i ? -1 : 1, r = 0.8, u = -8.6, v = s * r * cos(spin), h = SIZE[PUP + 2] * 0.01; return { x: lerp(p.feet[i]!.x, p.x + (u * cos(p.yaw) + v * sin(p.yaw)) * h, fall), z: lerp(p.feet[i]!.z, p.z + (-u * sin(p.yaw) + v * cos(p.yaw)) * h, fall), y: lerp(p.feet[i]!.y, 1.9 + s * r * sin(spin) + 0.8 * sin(t * 17 + i * 2) * (1 - wrap), fall), yaw: p.yaw, tip: 1.3 * fall }; }) as [Foot, Foot]; both(p, [1.6, 7.2, 0.9], fall); p.tail.up = 0; }
    out.bundle = wrap; const dizzy = during(t, 55.6, 57.6, 0.2); p.roll += 0.22 * sin(t * 7) * dizzy; p.head[2] += 0.4 * sin(t * 7 + 1) * dizzy; p.head[1] += 0.5 * sin(t * 5) * dizzy; }
  for (let k = 0; k < 3; k++) { const p = pose[PUP + k]; if (t > 57 && t < T.leave + 1) { lookAt(p, t > T.ring ? COIN.s : -0.17, 0, 0.18, 1); p.roll += swing * 0.14 * (k % 2 ? -1 : 1); if (t > T.eyes + 0.4 && t < T.gone) { p.hip -= 0.9 * still; both(p, [1.6, 13.2, 1.4], still); } } }

  // ---- fourteen guests with candles
  for (let j = 0; j < GUESTS; j++) {
    const n = GUEST + j, p = pose[n], i = j >> 1, m = j % 2 ? 1 : -1, d = down(j), up = off(j), set = during(t, d - 0.3, d + 0.5, 0.3, 0.35), take = during(t, up - 0.5, up + 0.5, 0.35, 0.45), hold = t < d + 0.02 || t > up ? 1 : 0;
    if (hold) candleHand(p, 1); const stoop = max(set, take); if (stoop > 0) { p.lean += 0.42 * stoop; p.bend += 0.32 * stoop; p.hip -= 0.9 * stoop; p.head[0] -= 0.25 * stoop; candleHand(p, 1); }
    if (t > d + 0.6 && t < up - 0.5) {
      const row = m; let s0 = 0.9, q0 = 0, h = 0, k = 1; // whom they watch
      if (t < T.organ) s0 = lerp(RIB, 0.3, ease(t, T.ribbon, T.flat)); else if (t < T.groom) { s0 = HARP.s + 0.13; q0 = HARP.q; h = 0.06; if (t > 21.8 + (3.4 - pairS(i)) / 0.36 && t < 23.2 + (3.4 - pairS(i)) / 0.36) { s0 = pairS(i); q0 = 0; } } else if (t < T.bride) { s0 = 0; h = -0.12; } else if (t < 53.4) { s0 = max(0.2, 2.6 - (t - T.bride) * 0.205); } else if (t < T.ring) { s0 = -0.17; } else if (t < T.eyes) { s0 = max(COIN.s, 2.3 - (t - 68) * 0.45); } else if (t < T.gone) { s0 = 2.6 - 1.7 * ease(t, T.cat, T.gift); h = 0.12; k = ease(t, T.eyes, T.eyes + 0.25); } else { s0 = 0.36; }
      lookAt(p, s0, q0, h, k * (p.pace > 0.3 ? 0.4 : 1));
      if (hold === 0 && p.pace < 0.2) { const c = beside(n, t, 6.3, 1.4); both(p, [2.4, 7.0 + (n % 3) * 0.35, 0.6 + (n % 2) * 0.4], 1); paw(p, 0, [2.9, 12.0, 0.8], c * (1 - still) * (t < T.tears ? 1 : 0)); }
      bow(p, during(t, 39.9 + (i % 3) * 0.05, 41.0 + (i % 4) * 0.1, 0.35)); 
      const cry = during(t, T.tears - 0.2 + ((j * 5) % 7) * 0.12, T.ring + 0.4 - ((j * 3) % 5) * 0.1, 0.45); if (cry > 0 && p.pace < 0.2) weep(p, cry, t, n);
      const joy = max(during(t, 113.3 + (j % 4) * 0.08, T.rice - 0.1, 0.2), t > T.rice + 1.6 ? during(t, T.rice + 1.6, T.leave + 1.5, 0.3) * 0.8 : 0); if (joy > 0) cheer(p, joy, t, n);
      p.roll += swing * 0.12 * row; p.tail.curl += swing * 0.4;
      if (still > 0) { stiff(p, still); if (j === 6) { const f = ease(t, T.eyes + 0.5, T.eyes + 1.0) * (1 - ease(t, T.gone, T.gone + 0.7)); p.lean = lerp(p.lean, -1.5, f); p.hip = lerp(p.hip, 2.4, f); p.head = [lerp(p.head[0], 1.45, f), lerp(p.head[1], 0, f), 0]; p.eyes = 1 - f; both(p, [3.4, 9.5, 1.2], f); p.jaw = 0.5 * f; p.feet = p.feet.map((q, e) => ({ ...q!, y: 4.2 * f, tip: -0.9 * f, x: q!.x + cos(p.yaw) * 0.045 * f, z: q!.z - sin(p.yaw) * 0.045 * f, yaw: q!.yaw + e * 0 })) as [Foot, Foot]; } // one of them has decided to be dead
        else if (j % 3 === 2) { const f = still; p.hip -= 0.8 * f; both(p, [1.7, 13.0, 1.3], f); } }
      { const r = T.rice + ((j * 5) % 14) * 0.17, k = during(t, r - 0.35, r + 0.35, 0.28, 0.3); if (k > 0) { paw(p, 0, t < r ? [0.4, 12.6, 3.0] : [4.6, 12.2, 1.0], t < r ? k : 1 - ease(t, r + 0.12, r + 0.4)); p.lean += (t < r ? -0.12 : 0.14) * k; } }
    }
    if (USHER.includes(j)) { // the ribbon
      const push = during(t, T.ribbon - 0.05, T.flat + 0.1, 0.15), fix = during(t, T.flat + 0.2, T.flat + 1.3, 0.25); if (push > 0) { p.lean += 0.46 * push; p.bend += 0.12 * push; p.hip -= 0.5 * push; p.head[0] = 0.12; const f = t * 13; paw(p, 0, [4.6, 7.0 + sin(f) * 0.7, 0.9], push); paw(p, 1, [4.6, 7.0 - sin(f) * 0.7, -0.9], push); } if (fix > 0) { p.lean += 0.7 * fix; p.hip -= 1.1 * fix; p.bend += 0.3 * fix; both(p, [4.2, 6.4, 0.6], fix); p.head[0] = -0.4 * fix; } }
    if (BEARER.includes(j) && t > 67.5) { const push = during(t, 67.6, T.think + 0.1, 0.2), u = t - T.think; if (push > 0) { p.lean += 0.34 * push; both(p, [4.4, 7.6 + sin(t * 9 + j) * 0.5, m * -0.2 + 0.7], push); p.head[0] = 0.1; }
      if (u > 0 && u < 4) { lookAt(p, COIN.s, 0, -0.45, during(u, 0, 1.2, 0.2)); lookAt(p, 0.2, 0.06, 0.0, during(u, 1.2, 2.0, 0.2)); if (j === BEARER[0]) paw(p, 0, [0.9, 14.2 + 0.35 * sin(t * 16), 1.2], during(u, 0.8, 2.6, 0.25)); else { paw(p, 0, [3.0, 10.4, 1.6], during(u, 1.1, 2.4)); paw(p, 1, [3.0, 10.4, -1.6], during(u, 1.1, 2.4)); } const tip = during(u, 2.75, 3.6, 0.2); both(p, [4.6, 8.4, 0.7], tip); p.lean += 0.35 * tip; }
      const spin = during(t, T.dance - 0.2, T.dance + 0.5, 0.15); if (spin > 0) { p.lean += 0.6 * spin; p.hip -= 1.0 * spin; paw(p, 0, [4.4, 5.8, 2.2 * sin((t - T.dance) * 6)], spin); paw(p, 1, [4.4, 5.8, -0.8 + 2.2 * sin((t - T.dance) * 6)], spin); } }
    // His or her candle.
    const lit = t < T.eyes ? 1 : t < relit(j) ? 0 : ease(t, relit(j), relit(j) + 0.25), [cx, cz] = at(pairS(i) + (BEARER.includes(j) ? 0 : 0), m * CANDLE);
    out.candles.push({ x: cx, y: 0, z: cz, lit, on: true }); if (hold) out.candles[j].on = false; // in the paws: whoever draws it knows where they are
  }

  // ---- the ribbon, held down with two bottle caps the ushers had with them
  { const k = t < T.ribbon + 0.1 ? 0 : min(1, (t - T.ribbon - 0.1) / (T.flat - T.ribbon - 0.1)), to = lerp(RIB, 0.262, t >= T.flat ? 1 : k); out.ribbon = { from: RIB + 0.03, to, roll: 1 - (RIB - to) / (RIB - 0.262), spin: (RIB - to) / 0.02 };
    for (const m of [-1, 1]) { const [x, z] = at(0.276, m * 0.040), a = ease(t, T.flat + 0.45 + (m > 0 ? 0.12 : 0), T.flat + 0.75 + (m > 0 ? 0.12 : 0)); out.caps.push([x, 0.05 * (1 - a), z, a]); } }

  // ---- the coin
  { const c = out.coin, roll = pose[GUEST + BEARER[0]], roll2 = pose[GUEST + BEARER[1]]; if (t > 67.4) {
      c.on = true; const tip = T.think + 2.95, s = (t < T.think ? null : COIN.s), mx = (roll.x + roll2.x) / 2, mz = (roll.z + roll2.z) / 2, [ex, ez] = at(COIN.s, 0);
      if (s === null) { c.x = mx - AISLE.gx * 0.075; c.z = mz - AISLE.gz * 0.075; } else { c.x = ex; c.z = ez; } const gone = hypot(c.x - ex, c.z - ez); c.roll = gone / COIN.r; c.up = 1; c.show = ease(t, T.think + 0.75, T.think + 1.35);
      // It falls over, and rings on its rim before it lies.
      if (t > tip) { const u = t - tip, f = min(1, (u / 0.42) ** 2); c.up = 1 - f; if (u > 0.42) c.up = 0.12 * Math.exp(-(u - 0.42) * 5) * abs(cos((u - 0.42) * 16)); } c.y = lerp(COIN.thick / 2, COIN.r, sin((c.up * PI) / 2)); c.turn = (beats(t - T.dance) / 6) * 2 * PI;
    } }
  // ---- the dance: on the coin, closed, and the coin turns them
  if (t > T.dance - 0.95 && t < 108.8) {
    const k = ease(t, T.dance - 0.95, T.dance - 0.5) * (1 - ease(t, 108.1, 108.6)), u = t - T.dance, a = out.coin.turn, [cx, cz] = at(COIN.s, 0), w = pace(u), half = 0.017, sway = u > 0 && t < T.eyes ? sin((W * PI) / 1.5) : 0, bob = u > 0 && t < T.eyes ? abs(sin((W * PI) / 3)) : 0, dip = during(t, T.dance + 11.4, T.dance + 14.6, 0.9, 1.0);
    for (const [i, m] of [[GROOM, -1], [BRIDE, 1]] as const) {
      const p = pose[i], h = EASTWARD + PI / 2 + a, dx = -m * sin(h), dz = -m * cos(h), sz = SIZE[i] * 0.01, apart = 0.044 * during(u, 4.9, 7.5, 0.6), r = half + 0.006 * (i ? 1 : 0) + (i ? apart : 0), twirl = i ? ease(u, 5.3, 6.9) * 2 * PI : 0;
      // `h` points along the coin; one stands on either side of its middle, and they face each other.
      const yaw = Math.atan2(dz, -dx) + twirl; p.x = lerp(p.x, cx + dx * r, k); p.z = lerp(p.z, cz + dz * r, k); p.y = COIN.thick * k * (i ? 1 - ease(apart, 0.004, 0.02) : 1); p.yaw = near(p.yaw, yaw, k);
      const tap = (f: number) => (u > 0 && t < T.eyes ? max(0, sin((W * PI) / 1.5 + (f ? PI : 0))) * 0.75 * w : 0); p.feet = [0, 1].map((f): Foot => { const s = f ? -1 : 1, v = s * 0.95 * sz, b = -0.6 * sz; return { x: p.x + b * cos(p.yaw) + v * sin(p.yaw), z: p.z - b * sin(p.yaw) + v * cos(p.yaw), y: tap(f) * k, yaw: p.yaw, tip: 0.1 * tap(f) }; }) as [Foot, Foot];
      p.hip = 4.25 + 0.2 * bob; p.lean = -0.10 + 0.02 * sway; p.bend = 0.06; p.twist = 0; p.roll = 0.15 * sway * m * w; p.ahead = -0.9; p.tail = { up: 0.3 + 0.15 * w, wave: W * 1.2 + i * 2, amp: 0.4, curl: 0.5 * m };
      const q = m; void q; const spinning = i ? during(u, 5.2, 7.0, 0.3) : 0; p.head = [i ? 0.22 : -0.16, 0, 0.12 * sway * m]; p.eyes = 1 - 0.9 * during(t, T.dance + 7.6, T.dance + 13.2, 0.5); if (spinning) p.head[0] = 0.1;
      // One pair of paws held out to the side, the other round the partner.
      if (k > 0.5) { const high = 0.083 + 0.045 * during(u, 5.0, 7.1, 0.4), side = 0.045 * (1 - during(u, 5.0, 7.1, 0.4) * 0.8), gx = cx - Math.cos(h) * side * -1, gz = cz + Math.sin(h) * side * -1; const j = i ? 1 : 0; const mid = apart * 0.55, sb = -sin(h), cb = -cos(h); p.paws[j] = { w: [gx + sb * mid, high + 0.006 * sway + COIN.thick, gz + cb * mid] }; if (!spinning) p.paws[1 - j] = { c: i ? [4.0, 10.6, 1.9] : [4.3, 8.2, -1.7] }; else paw(p, (1 - j) as 0 | 1, [1.5, 8, 3], 1); }
      if (dip > 0 && t < T.eyes) { if (i) { p.lean = lerp(p.lean, -0.62, dip); p.bend -= 0.25 * dip; p.head[0] = lerp(p.head[0], 0.75, dip); p.hip -= 0.35 * dip; } else { p.lean = lerp(p.lean, 0.5, dip); p.hip -= 0.45 * dip; p.head[0] = lerp(p.head[0], -0.2, dip); } }
      if (still > 0) { p.eyes = 1 + 0.2 * still; lookAt(p, 3, 0, 0.1 + 0.25 * ease(t, T.cat + 3, T.gift), still); p.ears = [-0.1, -0.1]; if (t > T.cat) p.hip += 0.03 * sin(t * 40) * during(t, T.cat, T.gift); } // they tremble a little
    }
  }
  if (cs && t > 108.6) for (const [i, o] of [[GROOM, BRIDE], [BRIDE, GROOM]] as const) { const p = pose[i], q = pose[o]; if (t < T.leave) { p.yaw = near(p.yaw, UPWARD, ease(t, 109.3, 109.8)); p.feet = t > 109.3 ? [null, null] : p.feet; const k = during(t, 110.6, T.rice, 0.3); lookAt(p, GIFT.s, 0, -0.45, k); if (t > 113.2) { cheer(p, during(t, 113.2, 114.6, 0.25) * 0.9, t, i * 2); } look(p, q.x, q.z, i ? 0.2 : -0.1, during(t, T.rice + 1.2, T.leave, 0.3)); if (t > T.rice) { p.eyes = 1 - 0.7 * beside(i, t, 1.1, 0.3); } } }

  // ---- the parcel the cat has brought
  { const G = out.gift; G.on = t > T.cat - 1; G.held = t < T.gift; G.bow = ease(t, T.open + 0.5, T.open + 1.0); G.lid = ease(t, T.open + 1.2, T.open + 1.8); G.rind = ease(t, T.open + 1.9, T.open + 2.5); if (t > T.leave + 0.5) { G.on = t < T.leave + 0.5; }
    const g = pose[GROOM], pull = during(t, T.open - 0.4, T.open + 2.6, 0.4); if (pull > 0) { g.lean += 0.5 * pull; g.hip -= 0.6 * pull; both(g, [4.6, 6.6 + 1.5 * sin((t - T.open) * 5) * pull, 0.8], pull); } }
  // ---- rice, one grain each
  for (let j = 0; j < GUESTS; j++) {
    const r = T.rice + ((j * 5) % 14) * 0.17, u = t - r, p = pose[GUEST + j], long = 0.62, k = min(1, max(0, u / long)), hx = p.x + cos(p.yaw) * 0.035, hz = p.z - sin(p.yaw) * 0.035, [ex, ez] = at(0.36 + (((j * 7) % 5) - 2) * 0.02, (((j * 3) % 7) - 3) * 0.017), y0 = 0.125, hop = u > long ? max(0, 0.02 * Math.exp(-(u - long) * 6) * abs(sin((u - long) * 14))) : 0;
    out.rice.push({ x: lerp(hx, ex, k), z: lerp(hz, ez, k), y: k < 1 ? lerp(y0, 0.002, k) + 0.52 * k * (1 - k) : 0.002 + hop, spin: u * 13 + j, on: u > 0 });
  }
  // ---- the smallest one comes back
  { const p = pose[PUP + 2], a = T.shoe + 3.4; if (t > T.shoe - 5) { p.head[0] += 0.1; paw(p, 0, [1.6, 13.2 + sin(t * 9) * 0.6, 2.6], during(t, T.shoe - 4.4, T.shoe - 1.9, 0.25)); lookAt(p, 2.6, 0, 0.1, during(t, T.shoe - 5, T.shoe - 1.6, 0.3)); const carry = t < a ? 1 : 0, [x, z] = at(SHOE.s - 0.015, SHOE.q - 0.108); if (t > T.shoe - 1.5) { if (carry) both(p, [3.2, 8.4, 1.0], 1); const k = during(t, a - 0.4, a + 0.5, 0.35); p.lean += 0.55 * k; p.hip -= 0.8 * k; both(p, [4.2, 6.4, 0.9], k); if (t > a + 0.4) { p.head[0] = lerp(p.head[0], 0.75, during(t, a + 0.5, a + 2.7, 0.3)); bow(p, during(t, a + 1.7, a + 2.6, 0.3)); p.jaw = talk(t, a + 0.9, a + 1.25); } } out.cap = { on: t > T.shoe - 1.5, x: carry ? p.x + cos(p.yaw) * 0.028 : x, y: carry ? lerp(0.042, 0.0, ease(t, a - 0.4, a)) : 0, z: carry ? p.z - sin(p.yaw) * 0.028 : z }; if (carry) { const k = ease(t, a - 0.35, a); out.cap.x = lerp(out.cap.x, x, k); out.cap.z = lerp(out.cap.z, z, k); } } }

  for (let i = 0; i < CAST; i++) { const wave = pose[i].tail.wave; alive(P[i], i, t, still); if (pose[i].pace > 0.5) P[i].tail.wave = wave; }
  return out;
}
/** Feet on the way that touch the ground in between two seconds, for the patter: how many. */
export const steps = (a: number, b: number) => { let n = 0; const P: Pose[] = []; for (let i = 0; i < CAST; i++) { const p = tracks[i].pose(a), q = tracks[i].pose(b); P.push(q); if (q.pace > 0.2 && floor(p.way * 2) !== floor(q.way * 2)) n++; } return n; };
/** Where somebody is, without their pose. */
export const whereIs = (i: number, t: number) => tracks[i].pose(t);
