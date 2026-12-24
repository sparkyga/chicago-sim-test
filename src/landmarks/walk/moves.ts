/** What he has instead of words. Figure space of `rig.ts`. He turns to us for most of it: then +z, his right, runs along the wall. */
import type { Motion } from '../../anim/clips';
import { type Key, move, type Move } from '../../anim/moves';
import type { V3 } from '../../anim/rig';

const kept = new Map<string, Move>(), once = (name: string, make: () => Move) => () => { let m = kept.get(name); if (!m) kept.set(name, (m = make())); return m; };
const FEET = { rf: [0.05, 0.13, -30], lf: [0.05, -0.13, 30] } as const, HANG: Pick<Key, 'R' | 'L'> = { R: [0.03, 0.9, 0.27], L: [0.03, 0.9, -0.27] };
const HIPS: Pick<Key, 'R' | 'L' | 'eR' | 'eL' | 'fR' | 'fL'> = { R: [0.06, 1.03, 0.2], L: [0.06, 1.03, -0.2], eR: [-0.1, 0, 1], eL: [-0.1, 0, -1], fR: [0, -0.4, -1], fL: [0, -0.4, 1] };
const rest: Key = { t: 0, hip: [0, 0.92, 0], ...FEET, ...HANG };

/** On the edge of something, seen from the side: one ankle on the other knee, and he rubs the foot that has walked since 1961. The seat is at 0. */
export const RUB = once('rub', () => {
  const k: Key[] = [], a: Partial<Key> = { rf: [0.3, 0.02, -70, 10, 0.12], lf: [0.4, -0.1, 4, -28, -0.42], eR: [-0.4, 0.4, 1], eL: [-0.2, 0.2, -1] };
  for (let i = 0; i <= 8; i++) { const s = i % 2 ? 1 : -1, big = i === 4 || i === 5 ? 1 : 0; k.push({ t: i * 0.24 + (i > 4 ? 0.5 : 0), hip: [0, 0.1, 0], hl: 8, cl: 30 - 24 * big, look: [0, big ? 12 : -26], R: [0.36 + 0.05 * s, 0.33 + 0.02 * s, 0.05], L: [0.36 - 0.05 * s, 0.24 - 0.02 * s, -0.04], ...a }); }
  return move(k, { loop: true });
});
/** The same finger from the seat: he has been seen. The seat is at 0; the last pose stays. */
export const SHH = once('shh', () => { const s: Partial<Key> = { lf: [0.36, -0.12, 20, 0, -0.42], rf: [0.36, 0.12, -20, 0, -0.42] }, L: V3 = [-0.14, 0.12, -0.32]; return move([
  { t: 0, hip: [0, 0.1, 0], hl: 8, cl: 30, look: [0, -26], R: [0.36, 0.33, 0.05], L: [0.36, 0.24, -0.04], rf: [0.3, 0.02, -70, 10, 0.12], lf: [0.4, -0.1, 4, -28, -0.42] }, { t: 0.18, hip: [0, 0.12, 0], hl: -6, cl: -14, look: [0, 12], R: [0.3, 0.5, 0.36], L: [0.2, 0.5, -0.36], ...s },
  { t: 0.6, hip: [0, 0.1, 0], cl: -2, look: [0, 4], R: [0.2, 0.3, 0.26], L, ...s }, { t: 0.95, hip: [0, 0.1, 0], cs: -8, cl: 6, look: [0, -4, -10], R: [0.24, 0.5, -0.06], eR: [0, -0.35, 1], fR: [0, 1, -0.02], L, ...s }, { t: 1.9, hip: [0, 0.1, 0], cs: -8, cl: 8, look: [0, -4, -10], R: [0.24, 0.5, -0.06], eR: [0, -0.35, 1], fR: [0, 1, -0.02], L, ...s }, { t: 2.2, hip: [0, 0.1, 0], cl: 2, look: [0, 2], R: [-0.14, 0.12, 0.3], L, ...s }]); });
/** He sits and swings his legs, hands beside him. The seat is at 0. */
export const DANGLE = once('dangle', () => move([0, 1, 2].map((i) => ({ t: i * 0.95, hip: [0, 0.1, 0] as V3, hl: -6, cl: 4 + 4 * (i % 2), look: [0, i % 2 ? 6 : -4] as [number, number], R: [-0.16, 0.12, 0.24] as V3, L: [-0.16, 0.12, -0.24] as V3, pR: [0, -1, 0] as V3, pL: [0, -1, 0] as V3, rf: [i % 2 ? 0.62 : 0.3, 0.09, -4, -10, i % 2 ? -0.22 : -0.42], lf: [i % 2 ? 0.3 : 0.62, -0.09, 4, -10, i % 2 ? -0.42 : -0.22] })), { loop: true }));
/** Off the seat: hands down, a push, and he is on his feet, knees soft. It begins on the seat at `h` and ends on the ground. */
export const HOP = (h: number) => once(`hop${h.toFixed(2)}`, () => move([
  { t: 0, hip: [0, h + 0.1, 0], hl: 0, cl: 8, R: [-0.05, h + 0.12, 0.26], L: [-0.05, h + 0.12, -0.26], rf: [0.42, 0.1, -4, -8, h - 0.4], lf: [0.4, -0.1, 4, -8, h - 0.42], look: [0, -10] },
  { t: 0.22, hip: [-0.04, h + 0.08, 0], hl: 18, cl: 30, R: [-0.1, h + 0.1, 0.27], L: [-0.1, h + 0.1, -0.27], rf: [0.34, 0.1, -4, 0, h - 0.5], lf: [0.32, -0.1, 4, 0, h - 0.52], look: [0, -22] },
  { t: 0.42, hip: [0.26, Math.max(0.95, h * 0.75 + 0.3), 0], hl: 6, cl: 6, R: [0.1, h + 0.5, 0.5], L: [0.1, h + 0.5, -0.5], rf: [0.36, 0.1, -4, 25, 0.12], lf: [0.3, -0.1, 4, 25, 0.1], look: [0, -10] },
  { t: 0.56, hip: [0.32, 0.7, 0], hl: 28, cl: 40, R: [0.6, 0.9, 0.4], L: [0.6, 0.9, -0.4], rf: [0.42, 0.12, -10], lf: [0.36, -0.12, 10], look: [0, -8] },
  { t: 0.86, hip: [0.36, 0.95, 0], hl: -4, cl: -6, R: [0.36, 0.9, 0.3], L: [0.36, 0.9, -0.3], look: [0, 6] },
  { t: 1.1, hip: [0.36, 0.92, 0], hl: 0, cl: 0, R: [0.39, 0.9, 0.27], L: [0.39, 0.9, -0.27] },
]))();
/** Up onto a ledge at `h`, seen from the side: a swing of the arms, knees to the chest, and he stands on it. */
export const JUMP = (h: number) => once(`jump${h.toFixed(2)}`, () => move([
  { t: 0, hip: [0, 0.92, 0], ...FEET, rf: [0.08, 0.11, -8], lf: [0.02, -0.11, 8], ...HANG },
  { t: 0.24, hip: [-0.06, 0.66, 0], hl: 34, cl: 46, R: [-0.5, 0.9, 0.24], L: [-0.5, 0.9, -0.24], look: [0, 16] },
  { t: 0.42, hip: [0.12, 0.96 + h * 0.3, 0], hl: 6, cl: 2, R: [0.44, 1.62 + h * 0.3, 0.2], L: [0.44, 1.62 + h * 0.3, -0.2], rf: [0.08, 0.11, -8, 50, 0.04], lf: [0.02, -0.11, 8, 50, 0.04], look: [0, 10], snap: true },
  { t: 0.62, hip: [0.4, 0.66 + h, 0], hl: 30, cl: 36, R: [0.86, 1.1 + h, 0.24], L: [0.86, 1.1 + h, -0.24], rf: [0.5, 0.11, -8, 0, h + 0.12], lf: [0.44, -0.11, 8, 0, h + 0.12] },
  { t: 0.76, hip: [0.44, 0.62 + h, 0], hl: 36, cl: 46, R: [0.9, 0.92 + h, 0.3], L: [0.9, 0.92 + h, -0.3], rf: [0.54, 0.11, -8, 0, h], lf: [0.48, -0.11, 8, 0, h] },
  { t: 1.05, hip: [0.5, 0.94 + h, 0], hl: -2, cl: -4, R: [0.5, 0.9 + h, 0.3], L: [0.5, 0.9 + h, -0.3], rf: [0.54, 0.11, -8, 0, h], lf: [0.48, -0.11, 8, 0, h] },
  { t: 1.25, hip: [0.5, 0.92 + h, 0], R: [0.53, 0.9 + h, 0.27], L: [0.53, 0.9 + h, -0.27], rf: [0.54, 0.11, -8, 0, h], lf: [0.48, -0.11, 8, 0, h] },
]))();
/** A finger where a mouth would be. Up on the toes, and the whole body says it. */
export const HUSH = once('hush', () => move([rest,
  { t: 0.16, hip: [0, 0.86, 0], cl: 8, R: [0.3, 1.1, 0.34], L: [0.05, 0.92, -0.4], eR: [0, -0.4, 1] },
  { t: 0.42, hip: [0, 0.94, -0.04], cs: -6, R: [0.24, 1.35, -0.06], L: [0, 0.98, -0.5], eR: [0, -0.35, 1], fR: [0, 1, -0.02], rf: [0.05, 0.13, -30, 18], lf: [0.05, -0.13, 30, 18], look: [0, 4, -8] },
  { t: 0.62, hip: [0, 0.9, -0.03], cs: -8, cl: 10, R: [0.24, 1.31, -0.06], L: [0, 0.96, -0.46], eR: [0, -0.35, 1], fR: [0, 1, -0.02], rf: [0.05, 0.13, -30], lf: [0.05, -0.13, 30], look: [0, -4, -10] },
  { t: 1.35, hip: [0, 0.9, -0.03], cs: -8, cl: 12, R: [0.24, 1.31, -0.06], L: [0, 0.96, -0.46], eR: [0, -0.35, 1], fR: [0, 1, -0.02], look: [0, -4, -10] },
  { ...rest, t: 1.75 }]));
/** Come on: the whole arm, twice, from low to over the shoulder. */
export const COME = once('come', () => move([rest,
  { t: 0.25, hip: [0, 0.9, 0.03], cs: 8, R: [0.1, 1.25, 0.66], eR: [0, -1, 0.2], fR: [0, 0.2, 1] }, { t: 0.5, hip: [0, 0.92, -0.04], cs: -8, R: [0.1, 1.52, 0.2], eR: [0, 0, 1], fR: [0, 0.6, -1] },
  { t: 0.75, hip: [0, 0.9, 0.03], cs: 8, R: [0.1, 1.22, 0.66], eR: [0, -1, 0.2], fR: [0, 0.2, 1] }, { t: 1.0, hip: [0, 0.92, -0.05], cs: -10, R: [0.1, 1.54, 0.16], eR: [0, 0, 1], fR: [0, 0.6, -1] },
  { ...rest, t: 1.35 }]));
/** There, on the ground: an arm that goes out and down, three times, the last time with the whole body. Then he looks up and waits. */
export const DOWN = once('down', () => move([rest,
  { t: 0.22, hip: [0, 0.92, -0.02], R: [0.12, 1.3, 0.46], eR: [0, 0.6, 1], fR: [0, 0.2, 1] }, { t: 0.38, hip: [0, 0.88, 0.02], cs: 6, R: [0.1, 0.98, 0.56], eR: [0, 0.6, 1], fR: [0, -1, 0.35], look: [0, -14, 6] },
  { t: 0.62, hip: [0, 0.92, -0.02], R: [0.12, 1.26, 0.48], eR: [0, 0.6, 1], fR: [0, 0, 1] }, { t: 0.78, hip: [0, 0.87, 0.02], cs: 8, R: [0.1, 0.94, 0.56], eR: [0, 0.6, 1], fR: [0, -1, 0.35], look: [0, -14, 8] },
  { t: 1.05, hip: [0, 0.93, -0.04], cs: -6, R: [0.12, 1.42, 0.44], eR: [0, 0.6, 1], fR: [0, 0.4, 1], look: [0, 8, 0] }, { t: 1.24, hip: [0, 0.78, 0.05], cs: 20, cl: 14, R: [0.12, 0.72, 0.6], L: [0.02, 1.02, -0.5], eR: [0, 0.6, 1], fR: [0, -1, 0.25], look: [0, -20, 14] },
  { t: 1.9, hip: [0, 0.78, 0.05], cs: 20, cl: 14, R: [0.12, 0.7, 0.6], L: [0.02, 1.02, -0.5], eR: [0, 0.6, 1], fR: [0, -1, 0.25], look: [0, 10, -4] },
  { t: 2.4, hip: [0, 0.92, 0], ...HIPS }, { t: 3.4, hip: [0, 0.92, 0.02], ...HIPS, look: [0, 4, 8] }, { ...rest, t: 3.8 }]));
/** Seen from the side at the end of a wall: a toe goes out into the dark, and back, like from cold water. */
export const TOE = once('toe', () => move([
  { ...rest, rf: [0.08, 0.1, -8], lf: [0, -0.1, 8] },
  { t: 0.35, hip: [-0.04, 0.88, -0.05], cl: 10, R: [-0.2, 1.05, 0.46], L: [-0.24, 1.1, -0.46], rf: [0.3, 0.09, -4, 20, 0.12], look: [0, -24] },
  { t: 0.7, hip: [0.02, 0.84, -0.06], cl: 14, R: [-0.3, 1.1, 0.5], L: [-0.34, 1.16, -0.5], rf: [0.62, 0.08, -4, 34, 0.03], look: [0, -28] },
  { t: 0.95, hip: [0.03, 0.83, -0.06], cl: 15, R: [-0.3, 1.12, 0.5], L: [-0.34, 1.18, -0.5], rf: [0.66, 0.08, -4, 30, 0.02], look: [0, -28] },
  { t: 1.12, hip: [-0.2, 0.9, -0.04], cl: -16, hl: -8, R: [0.3, 1.4, 0.4], L: [0.26, 1.42, -0.4], rf: [0.16, 0.1, -4, 0, 0.36], look: [0, 6], late: 0.6 },
  { t: 1.32, hip: [-0.18, 0.89, -0.05], cl: -8, R: [0.1, 1.2, 0.42], L: [0.06, 1.2, -0.42], rf: [0.24, 0.1, -4, -10, 0.24] }, { t: 1.44, hip: [-0.18, 0.89, -0.05], cl: -8, R: [0.1, 1.18, 0.42], L: [0.06, 1.2, -0.42], rf: [0.12, 0.1, -4, 14, 0.24] }, { t: 1.56, hip: [-0.18, 0.89, -0.05], cl: -6, R: [0.1, 1.14, 0.4], L: [0.06, 1.16, -0.4], rf: [0.24, 0.1, -4, -10, 0.2] },
  { t: 1.95, hip: [-0.05, 0.92, 0], ...HANG, rf: [0.02, 0.1, -8] }]));
/** Hands on his hips, and one foot counts the seconds. */
export const CROSS = once('cross', () => move([0, 1, 2, 3, 4].map((i) => ({ t: i * 0.3, hip: [0, 0.915, -0.03] as V3, hs: 3, cs: -3, ...HIPS, look: [0, i === 2 ? 6 : 2, 8] as [number, number, number], rf: [0.08, 0.17, -40, i % 2 ? -24 : 0], lf: [0.02, -0.13, 25] })), { loop: true }));
/** On the spot: he cannot stand, he has only ever walked. Small steps in place, seen from the side. */
export const TREAD = once('tread', () => move([0, 1, 2].map((i) => { const u = i % 2; return { t: i * 0.42, hip: [0, 0.9, 0] as V3, cl: 4, look: [0, 2] as [number, number], aR: [u ? 34 : -30, 6, 0.8] as V3, aL: [u ? -30 : 34, 6, 0.8] as V3, rf: [0.06, 0.1, -6, u ? 0 : 34, u ? 0 : 0.12], lf: [0.02, -0.1, 6, u ? 34 : 0, u ? 0.12 : 0] }; }), { loop: true }));
/** Somebody waves: the arm straight up and wide. */
export const WAVE = once('wave', () => { const k: Key[] = [rest]; for (let i = 0; i < 5; i++) k.push({ t: 0.3 + i * 0.22, hip: [0, 0.92, -0.03], cs: -5, R: [0.05, 1.72, i % 2 ? 0.24 : 0.6], eR: [0, -0.2, 1], fR: [0, 1, i % 2 ? -0.3 : 0.4], look: [0, 6, i % 2 ? -6 : 0] }); k.push({ ...rest, t: 1.6 }); return move(k); });
/** Something is behind him: a jump, arms out. */
export const JOLT = once('jolt', () => move([{ ...rest, rf: [0.08, 0.1, -8], lf: [0, -0.1, 8] }, { t: 0.1, hip: [0, 0.8, 0], cl: 14, R: [0.1, 0.95, 0.3], L: [0.1, 0.95, -0.3] },
  { t: 0.24, hip: [0.02, 1.08, 0], cl: -12, R: [0.3, 1.66, 0.52], L: [0.22, 1.7, -0.52], rf: [0.24, 0.16, -8, 30, 0.16], lf: [-0.14, -0.16, 8, 30, 0.16], look: [0, 10], snap: true }, { t: 0.42, hip: [0.02, 0.8, 0], cl: 16, R: [0.34, 1.3, 0.46], L: [0.3, 1.34, -0.46], rf: [0.24, 0.14, -8], lf: [-0.14, -0.14, 8] },
  { t: 0.75, hip: [0.02, 0.9, 0], cl: 6, R: [0.2, 1.05, 0.3], L: [0.2, 1.05, -0.3] }]));
/** That was close: the back of a hand over the forehead, and a shake of it. */
export const PHEW = once('phew', () => move([rest, { t: 0.35, hip: [0, 0.9, 0.02], cs: 6, cl: 4, R: [0.2, 1.62, -0.12], eR: [0, 0.3, 1], fR: [0, 0.3, -1], look: [0, 4, 8] }, { t: 0.75, hip: [0, 0.88, -0.02], cs: -4, cl: 8, R: [0.22, 1.62, 0.24], eR: [0, 0.3, 1], fR: [0, 0.3, -1], look: [0, -6, -6] },
  { t: 0.95, hip: [0, 0.88, 0], cl: 10, R: [0.14, 1.02, 0.6], eR: [0, 0, 1], fR: [0, -1, 0.8], look: [0, -10, 0], late: 2 }, { t: 1.4, hip: [0, 0.93, 0], cl: -4, ...HANG, look: [0, 6] }, { ...rest, t: 1.7 }]));
/** Left, right, left: at a curb, with the whole trunk, up on his toes for the last one. Seen from the front. */
export const CURB = once('curb', () => { const g = (t: number, e: number, up = 0): Key => ({ t, hip: [0, 0.92 + up, 0.05 * e], cs: 13 * e, look: [0, 0, 16 * e], R: [0.05, e > 0 ? 1.52 : 0.96, e > 0 ? 0.3 : 0.3], eR: [0, 0.2, 1], fR: e > 0 ? [0, 0.5, -1] : null, L: [0.05, e < 0 ? 1.52 : 0.96, -0.3], eL: [0, 0.2, -1], fL: e < 0 ? [0, 0.5, 1] : null, rf: [0.05, 0.13, -30, up * 200], lf: [0.05, -0.13, 30, up * 200] }); return move([rest, g(0.3, -1), g(0.8, -1), g(1.1, 1), g(1.6, 1), g(1.9, -1, 0.05), g(2.3, -1, 0.05), { ...rest, t: 2.6 }]); });
/** A flower out of a painted row: he bends to it, pulls once, twice, and has it. Seen from the side. `ahead` it stands, `up` from his feet. */
export const PICK = once('pick', () => { const g = (t: number, x: number, y: number, o: Partial<Key> = {}): Key => ({ t, hip: [0.02, 0.81, 0], hl: 26, cl: 40, look: [0, -8], R: [0.6 + x, 0.84 + y, 0.1], fR: [0.9, -0.3, 0], L: [-0.05, 1.0, -0.4], rf: [0.24, 0.1, -8], lf: [-0.2, -0.1, 8, 20], ...o });
  return move([{ ...rest, rf: [0.08, 0.1, -8], lf: [0, -0.1, 8] }, g(0.45, 0, 0), g(0.7, -0.03, 0.06), g(0.85, 0, 0), g(1.1, -0.06, 0.1, { hip: [-0.08, 0.76, 0] }), g(1.26, -0.34, 0.62, { hip: [-0.22, 0.9, 0], hl: -6, cl: -14, L: [0.1, 1.3, -0.5], late: 2, look: [0, 12] }), g(1.6, -0.22, 0.86, { hip: [-0.1, 0.92, 0], hl: 0, cl: -2, fR: [0.2, 1, 0], look: [0, -8], rf: [0.08, 0.1, -8], lf: [0, -0.1, 8] }), g(2.3, -0.22, 0.86, { hip: [-0.02, 0.92, 0], hl: 0, cl: 4, fR: [0.2, 1, 0], look: [0, -14], rf: [0.08, 0.1, -8], lf: [0, -0.1, 8] })]); });
/** He walks with it, and holds it as one holds a full glass. On top of walking. */
export const CARRY = once('carry', () => move([{ t: 0, hip: [0, 0.92, 0], R: [0.36, 1.2, 0.1], fR: [0.35, 1, 0], ...FEET, L: [0.03, 0.9, -0.27] }, { t: 1, hip: [0, 0.92, 0], R: [0.36, 1.23, 0.1], fR: [0.35, 1, 0] }, { t: 2, hip: [0, 0.92, 0], R: [0.36, 1.2, 0.1], fR: [0.35, 1, 0] }], { loop: true }));
/** He smooths what he does not wear, breathes in, and holds it out as far as his arm goes. The last pose is held. */
export const OFFER = once('offer', () => move([
  { ...rest, rf: [0.08, 0.1, -8], lf: [0, -0.1, 8], R: [-0.2, 0.96, 0.2] }, { t: 0.4, hip: [0, 0.92, 0], cl: 14, look: [0, -30], R: [-0.24, 1.0, 0.2], L: [0.16, 1.24, -0.08] }, { t: 0.62, hip: [0, 0.92, 0], cl: 14, look: [0, -30], R: [-0.24, 1.0, 0.2], L: [0.16, 1.04, -0.08] },
  { t: 1.05, hip: [-0.02, 0.97, 0], cl: -10, look: [0, 8], R: [-0.24, 1.02, 0.2], L: [-0.05, 0.95, -0.28], rf: [0.08, 0.1, -8, 14], lf: [0, -0.1, 8, 14] },
  { t: 1.5, hip: [0.1, 0.84, 0], hl: 10, cl: 20, look: [0, 14], R: [0.68, 1.32, 0.08], fR: [1, 0.7, 0], L: [-0.24, 1.02, -0.24], rf: [0.3, 0.1, -8], lf: [-0.16, -0.1, 8, 14] },
  { t: 2.2, hip: [0.1, 0.83, 0], hl: 10, cl: 22, look: [0, 16], R: [0.68, 1.3, 0.08], fR: [1, 0.7, 0], L: [-0.24, 1.02, -0.24], rf: [0.3, 0.1, -8], lf: [-0.16, -0.1, 8, 14] }]));
/** As on every door in the world: straight, arms down. Seen from the front. */
export const STAND = once('stand', () => move([{ t: 0, hip: [0, 0.92, 0], R: [0, 0.92, 0.33], L: [0, 0.92, -0.33], rf: [0.05, 0.1, -10], lf: [0.05, -0.1, 10] }, { t: 1, hip: [0, 0.92, 0], R: [0, 0.92, 0.33], L: [0, 0.92, -0.33], rf: [0.05, 0.1, -10], lf: [0.05, -0.1, 10] }], { loop: true }));
/** The one on the other door reaches out and knocks. `e` 1 to his right, -1 to his left. */
export const KNOCK = (e: 1 | -1) => once(`knock${e}`, () => { const s = STANDING, H = (t: number, z: number, o: Partial<Key> = {}): Key => ({ t, hip: [0, 0.92, 0.02], cs: 4, R: [0.1, 1.42, z], eR: [0, -1, 0.1], fR: [0, 0.25, 1], gR: 1, L: [0, 0.92, -0.33], look: [0, 0, 8], ...o });
  return move([s, H(0.4, 0.56), H(0.62, 0.5), H(0.7, 0.66, { snap: true }), H(0.82, 0.54), H(0.9, 0.66, { snap: true }), H(1.02, 0.54), H(1.1, 0.66, { snap: true }), H(1.5, 0.58), { ...s, t: 1.9 }], { mirror: e < 0 }); })();
const STANDING: Key = { t: 0, hip: [0, 0.92, 0], R: [0, 0.92, 0.33], L: [0, 0.92, -0.33], rf: [0.05, 0.1, -10], lf: [0.05, -0.1, 10] };
/** Both arms up: thirty metres in three seconds. The seat is at 0. */
export const WHEE = once('whee', () => move([0, 1, 2].map((i) => ({ t: i * 0.2, hip: [0, 0.1, 0] as V3, hl: -10, cl: -14, look: [0, 14] as [number, number], R: [-0.12, 0.94 + 0.04 * (i % 2), 0.3] as V3, L: [-0.02, 0.98 - 0.04 * (i % 2), -0.3] as V3, fR: [-0.4, 1, 0] as V3, fL: [-0.2, 1, 0] as V3, rf: [0.62, 0.09, -4, -20, -0.05], lf: [0.6, -0.09, 4, -20, -0.12] })), { loop: true }));
/** Somebody on a seat: hands on the knees, at the pictures. The seat is at 0. */
export const SEATED = once('seated', () => move([{ t: 0, hip: [0, 0.1, 0], cl: 2, R: [0.3, 0.24, 0.16], L: [0.3, 0.24, -0.16], rf: [0.45, 0.1, -4, 0, -0.45], lf: [0.45, -0.1, 4, 0, -0.45] }, { t: 1, hip: [0, 0.1, 0], cl: 3, R: [0.3, 0.24, 0.16], L: [0.3, 0.24, -0.16], rf: [0.45, 0.1, -4, 0, -0.45], lf: [0.45, -0.1, 4, 0, -0.45] }], { loop: true }));

/** Which hand has a finger out, and when, in seconds of the move. */
export const FINGER = new Map<Motion, [1 | 2, number, number]>();
export const fingers = () => { if (!FINGER.size) { FINGER.set(HUSH(), [1, 0.2, 1.55]); FINGER.set(DOWN(), [1, 0.12, 2.1]); FINGER.set(SHH(), [1, 0.72, 2]); } return FINGER; };
