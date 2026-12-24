import { CLOTH, EYE, Flesh, FUR, HAIR, METAL, mix, PAPER, PLAIN, SKIN, type Hang, type Ring, type V3 } from './flesh';

const { sin, cos, min, max, hypot, atan2, sqrt, PI } = Math;
/** The bones of a rat that walks upright. */
export const B = { PELVIS: 0, SPINE: 1, CHEST: 2, HEAD: 3, SNOUT: 4, JAW: 5, EAR: 6, EYES: 8, ARM: 9, THIGH: 13, TAIL: 19, CAPE: 24 } as const;
export const BONES = 25;
const TAILS = 5, SEG = 3.3, UP = 2.4, FORE = 2.5, THIGH = 2.4, SHIN = 2.4;
/** Where each bone turns, in centimetres, while the rat stands straight and lets everything hang. x is ahead, z its right. */
const J: V3[] = [[0, 4.4, 0], [0, 6.2, 0], [0, 8.8, 0], [0.1, 12.0, 0], [2.2, 13.9, 0], [1.0, 13.2, 0], [-0.5, 15.1, 1.05], [-0.5, 15.1, -1.05], [1.5, 14.75, 0],
  [0.5, 10.3, 1.6], [0.5, 10.3 - UP, 1.6], [0.5, 10.3, -1.6], [0.5, 10.3 - UP, -1.6],
  [0.1, 4.4, 1.3], [0.1, 4.4 - THIGH, 1.3], [0.1, 4.4 - THIGH - SHIN, 1.3], [0.1, 4.4, -1.3], [0.1, 4.4 - THIGH, -1.3], [0.1, 4.4 - THIGH - SHIN, -1.3],
  ...Array.from({ length: TAILS }, (_, i) => [-1.9 - SEG * i, 2.9, 0] as V3), [-0.6, 12.6, 0]];

// ---------------------------------------------------------------- the body --
export interface Dress { fur: number; belly: number; /** Rounder than others. */ fat?: number; /** White around the nose. */ old?: boolean; wears?: Wear[]; ear?: number; tint?: number; /** Stands farther back: fewer sides, no single toes. */ plain?: boolean }
export type Wear = 'bow' | 'veil' | 'cap' | 'apron' | 'medals' | 'glasses' | 'shawl' | 'hat' | 'scarf' | 'flower' | 'bonnet' | 'vest' | 'ribbon' | 'button' | 'beads' | 'tails';

/** The trunk by height: middle ahead, half width, half depth. */
const TRUNK: [number, number, number, number][] = [[1.5, -0.1, 0, 0], [1.75, -0.1, 1.5, 1.4], [2.9, 0, 2.55, 2.4], [4.6, 0.25, 2.95, 2.85], [6.4, 0.25, 2.75, 2.65], [8.3, 0.1, 2.4, 2.25], [9.9, 0.15, 2.05, 1.95], [11.0, 0.2, 1.65, 1.6], [12.0, 0.3, 1.2, 1.3]];
const trunk = (y: number, fat: number): [number, number, number] => { let i = 1; while (i < TRUNK.length - 1 && TRUNK[i][0] < y) i++; const a = TRUNK[i - 1], b = TRUNK[i], k = max(0, min(1, (y - a[0]) / (b[0] - a[0]))), f = 1 + (fat - 1) * max(0, min(1, (9.5 - y) / 3)); return [a[1] + (b[1] - a[1]) * k, (a[2] + (b[2] - a[2]) * k) * f, (a[3] + (b[3] - a[3]) * k) * f]; };
/** What a height of the trunk hangs on. */
const spine = (y: number): Hang => (y < 4.8 ? [0, 1, 0] : y < 6.6 ? [0, 1, (y - 4.8) / 1.8] : y < 7.4 ? [1, 2, 0] : y < 9.4 ? [1, 2, (y - 7.4) / 2] : y < 10.6 ? [2, 3, 0] : [2, 3, min(1, (y - 10.6) / 1.4)]);
const around = (y: number, fat: number, more = 0, on?: Hang): Ring => { const [x, w, d] = trunk(y, fat); return { at: [x, y, 0], w: w + more, d: d + more, on: on ?? spine(y) }; };
const SKULL: [number, number, number, number][] = [[-1.95, 13.7, 0, 0], [-1.7, 13.75, 0.95, 0.95], [-0.9, 14.0, 1.62, 1.55], [0.2, 14.2, 1.78, 1.68], [1.2, 14.1, 1.5, 1.45], [2.1, 13.85, 1.08, 1.02], [2.9, 13.66, 0.76, 0.7], [3.5, 13.56, 0.5, 0.46], [3.78, 13.55, 0, 0]];

/** The head was drawn a little too small and too high: here it gets its place, with everything on it. */
const BIG = 1.17, LOW = 1.35, onHead = (b: number) => b >= B.HEAD && b <= B.EYES, seat = (p: V3): V3 => [0.1 + (p[0] - 0.1) * BIG, 12 - LOW + (p[1] - 12) * BIG, p[2] * BIG];
for (let i = B.HEAD; i <= B.EYES; i++) J[i] = seat(J[i]);

/** Puts one rat into the flesh, all of it on bones from `base` on. */
export function rat(S: Flesh, base: number, d: Dress) {
  S.base = base; const first = S.v;
  const fat = d.fat ?? 1, n = (k: number) => (d.plain ? Math.max(5, k - 3) : k), on = (b: number): Hang => [b, b, 0], pale = d.belly, skin = 0xd9988c, dark = mix(d.fur, 0x15100d, 0.35);
  S.loft(TRUNK.map(([y, x, w, dd], i) => (i && w ? around(y, fat) : { at: [x, y, 0], w, d: dd, on: spine(y) })), n(10), (p, n) => mix(mix(d.fur, dark, max(0, -n[0]) * 0.5), pale, max(0, min(1, (n[0] - 0.25 - 0.1 * max(0, p[1] - 9)) * 2.4))), FUR);
  // Head: a wedge with cheeks. Nose, teeth, eyes, ears, whiskers.
  S.loft(SKULL.map(([x, y, w, h]) => ({ at: [x, y, 0], w, d: h, on: x > 2.5 ? [B.HEAD, B.SNOUT, 1] : x > 1.6 ? [B.HEAD, B.SNOUT, 0.5] : on(B.HEAD) } as Ring)), n(10), (p, n) => mix(mix(d.fur, dark, max(0, n[1] - 0.3) * 0.7), d.old ? 0xe9e4da : pale, max(0, min(1, max(-n[1] * 1.3 - 0.1, (p[0] - (d.old ? 0.9 : 2.0)) * (d.old ? 0.8 : 0.5))))), FUR, { along: 'x' });
  S.ball([3.82, 13.66, 0], [0.3, 0.27, 0.34], 6, 3, 0xe58f8a, EYE, on(B.SNOUT));
  S.loft([{ at: [0.9, 13.05, 0], w: 0.62, d: 0.25, on: on(B.JAW) }, { at: [2.2, 12.98, 0], w: 0.5, d: 0.24, on: on(B.JAW) }, { at: [3.0, 13.08, 0], w: 0.26, d: 0.16, on: on(B.JAW) }, { at: [3.2, 13.12, 0], w: 0, d: 0, on: on(B.JAW) }], 6, (_p, n) => (n[1] > 0.2 ? 0xb4504e : pale), FUR, { along: 'x' });
  for (const s of [1, -1]) S.box([3.2, 12.95, s * 0.12], [0.1, 0.42, 0.2], 0xf5edd0, PLAIN, on(B.SNOUT));
  for (const [i, s] of [[0, 1], [1, -1]] as const) {
    S.ball([1.62, 14.72, s * 1.06], [0.46, 0.49, 0.32], 8, 4, 0x120b09, EYE, on(B.EYES));
    // An ear is a dish: the back of it fur, the inside thin skin that light comes through.
    const e = B.EAR + i, c: V3 = [-0.62, 16.15, s * 1.75], P = (r: number, k: number, deep: number): V3 => { const a = (k / 9) * 2 * PI, up = cos(a) * r, side = sin(a) * r; return [c[0] + side * 0.62 * 1 + deep, c[1] + up * 0.98 - deep * 0.2, c[2] + s * (up * 0.42 - side * -0.72 * 1) * 0.8]; };
    for (const [o, deep, hex, code] of [[1.36, -0.05, d.ear ?? mix(d.fur, 0x7a5a50, 0.4), SKIN], [1.3, 0.1, 0xe0a095, SKIN]] as const) {
      const f = S.v, mid = S.corner([c[0] - (code === SKIN && hex === 0xe0a095 ? 0.28 : 0.4), c[1] - 0.1, c[2]], [deep > 0 ? 0.9 : -0.9, 0.2, s * 0.35], hex, code, on(e)); void f;
      const rim = Array.from({ length: 9 }, (_, k) => S.corner(P(o, k, deep), [deep > 0 ? 0.75 : -0.7, 0.3 + 0.4 * cos((k / 9) * 2 * PI), s * 0.4], hex, code, on(e)));
      for (let k = 0; k < 9; k++) { const a = rim[k], b = rim[(k + 1) % 9], fwd = (deep > 0) === (s > 0); if (fwd) S.idx.push(mid, a, b); else S.idx.push(mid, b, a); }
    }
    for (let k = d.plain ? 1 : 0; k < (d.plain ? 3 : 4); k++) { const y = 13.65 - k * 0.12, a = (k - 1.4) * 0.28; S.flat([[3.0 - k * 0.12, y + 0.025, s * 0.6], [3.0 - k * 0.12, y - 0.025, s * 0.6], [2.7 + sin(a) * -0.3 - k * 0.35, y - 0.3 + a * -0.9 - 0.01, s * 3.0], [2.7 + sin(a) * -0.3 - k * 0.35, y - 0.3 + a * -0.9, s * 3.0]], 0xe8e0d4, HAIR, on(B.SNOUT)); }
  }
  // Arms hang straight down; paws with four fingers and a thumb of sorts.
  const sleeve = d.wears?.includes('tails') || d.wears?.includes('vest');
  for (const [i, s] of [[0, 1], [1, -1]] as const) {
    const a = B.ARM + i * 2, [x, y] = J[a], z = s * 1.6, R = (dy: number, w: number, h: Hang): Ring => ({ at: [x, y - dy, z], w, d: w * 1.05, on: h });
    S.loft([R(-0.7, 0, on(B.CHEST)), R(-0.35, 0.72, [B.CHEST, a, 0.5]), R(0.4, 0.86, [B.CHEST, a, 0.85]), R(1.5, 0.66, on(a)), R(UP, 0.55, [a, a + 1, 0.5]), R(UP + 1.2, 0.46, on(a + 1)), R(UP + FORE - 0.1, 0.33, on(a + 1))], n(6), d.wears?.includes('tails') ? 0x1d1c22 : d.fur, sleeve && d.wears!.includes('tails') ? CLOTH : FUR);
    const hx = x, hy = y - UP - FORE; if (d.wears?.includes('tails')) S.loft([R(UP + FORE - 0.65, 0.5, on(a + 1)), R(UP + FORE - 0.2, 0.5, on(a + 1))], 6, 0xf2eee4, CLOTH);
    S.ball([hx + 0.02, hy - 0.2, z], [0.34, d.plain ? 0.6 : 0.42, 0.42], n(6), 3, skin, SKIN, on(a + 1));
    for (let f = 0; f < 4 && !d.plain; f++) { const u = (f - 1.5) * 0.2; S.loft([{ at: [hx + 0.12, hy - 0.4, z + u], w: 0.1, d: 0.12, on: on(a + 1) }, { at: [hx + 0.2, hy - 1.0, z + u * 1.25], w: 0, d: 0, on: on(a + 1) }], 3, skin, SKIN); }
  }
  for (const [i, s] of [[0, 1], [1, -1]] as const) {
    const t = B.THIGH + i * 3, [x, y] = J[t], z = s * 1.3, R = (dy: number, w: number, dd: number, h: Hang, ax = 0): Ring => ({ at: [x + ax, y - dy, z], w, d: dd, on: h });
    S.loft([R(-0.9, 0, 0, on(0)), R(-0.4, 1.1, 1.3, [0, t, 0.4]), R(0.6, 1.25, 1.55, [0, t, 0.85], 0.15), R(1.6, 1.0, 1.2, on(t), 0.1), R(THIGH, 0.68, 0.74, [t, t + 1, 0.5]), R(THIGH + 1.2, 0.48, 0.52, on(t + 1)), R(THIGH + SHIN - 0.1, 0.36, 0.4, [t + 1, t + 2, 0.4])], n(7), d.fur, FUR);
    const y0 = y - THIGH - SHIN, k = t + 2;
    S.loft([{ at: [x - 0.75, y0 - 0.25, z], w: 0, d: 0, on: on(k) }, { at: [x - 0.55, y0 - 0.28, z], w: 0.38, d: 0.36, on: on(k) }, { at: [x + 0.4, y0 - 0.36, z], w: 0.46, d: 0.3, on: on(k) }, { at: [x + 1.5, y0 - 0.44, z], w: 0.6, d: 0.22, on: on(k) }, { at: [x + 1.75, y0 - 0.46, z], w: 0, d: 0, on: on(k) }], 6, skin, SKIN, { along: 'x' });
    if (d.plain) S.flat([[x + 1.3, y0 - 0.45, z - 0.6], [x + 1.3, y0 - 0.45, z + 0.6], [x + 2.3, y0 - 0.6, z + 0.7], [x + 2.3, y0 - 0.6, z - 0.7]], skin, SKIN, on(k)); else for (let f = 0; f < 4; f++) { const u = (f - 1.5) * 0.3; S.loft([{ at: [x + 1.45, y0 - 0.48, z + u], w: 0.14, d: 0.15, on: on(k) }, { at: [x + 2.0 - Math.abs(f - 1.5) * 0.16, y0 - 0.5, z + u * 1.15], w: 0.12, d: 0.13, on: on(k) }, { at: [x + 2.4 - Math.abs(f - 1.5) * 0.16, y0 - 0.6, z + u * 1.2], w: 0, d: 0, on: on(k) }], 4, skin, SKIN, { along: 'x' }); }
  }
  // Tail: bare, with rings; it bends at five joints.
  { const T: Ring[] = [{ at: [-1.2, 3.1, 0], w: 0.62, d: 0.62, on: on(0) }]; for (let i = 0; i < TAILS * 2; i++) { const x = -1.9 - (i * SEG) / 2, j = min(TAILS - 1, i >> 1), r = 0.5 * (1 - i / (TAILS * 2 + 0.6)); T.push({ at: [x, 2.9, 0], w: r, d: r, on: i % 2 ? on(B.TAIL + j) : j ? [B.TAIL + j - 1, B.TAIL + j, 0.5] : [0, B.TAIL, 0.7] }); } T.push({ at: [-1.9 - TAILS * SEG, 2.9, 0], w: 0, d: 0, on: on(B.TAIL + TAILS - 1) }); S.loft(T, 5, 0xc79a8e, SKIN, { along: 'x' }); }
  for (const w of d.wears ?? []) WEAR[w](S, d);
  for (let i = first; i < S.v; i++) if (onHead(S.hang[i * 3] - base)) { const q = seat([S.pos[i * 3], S.pos[i * 3 + 1], S.pos[i * 3 + 2]]); S.pos[i * 3] = q[0]; S.pos[i * 3 + 1] = q[1]; S.pos[i * 3 + 2] = q[2]; }
}

// -------------------------------------------------------------- the clothes --
const chest: Hang = [B.CHEST, B.CHEST, 0], head: Hang = [B.HEAD, B.HEAD, 0];
const WEAR: Record<Wear, (S: Flesh, d: Dress) => void> = {
  bow: (S, d) => { const h = d.tint ?? 0x1a1a1e, x = 1.72, y = 10.9; for (const s of [1, -1]) S.loft([{ at: [x, y, s * 0.15], w: 0, d: 0, u: [0.16, 0, 0], v: [0, 0.22, 0], on: chest }, { at: [x + 0.12, y, s * 1.0], w: 0, d: 0, u: [0.2, 0, 0], v: [0, 0.68, 0], on: chest }, { at: [x + 0.05, y, s * 1.2], w: 0, d: 0, on: chest }], 6, h, CLOTH); S.box([x + 0.12, y, 0], [0.42, 0.42, 0.36], mix(h, 0xffffff, 0.12), CLOTH, chest); S.loft([around(10.75, 1, 0.08), around(11.05, 1, 0.06)], 10, h, CLOTH); },
  /** A paper napkin: over the ears, down the back, to the ground, with a pressed pattern and a scalloped hem. A wreath of clover holds it. */
  veil: (S, d) => {
    const row = (y: number, x: number, w: number, dd: number, on: Hang): Ring => ({ at: [x, y, 0], w, d: dd, on });
    S.loft([row(16.35, -0.4, 0, 0, head), row(16.3, -0.4, 0.95, 0.9, head), row(15.9, -0.5, 1.75, 1.45, head), row(14.6, -0.7, 2.25, 1.75, head), row(12.8, -0.9, 2.5, 2.0, [B.HEAD, B.CHEST, 0.4]), row(10.4, -0.9, 2.75, 2.35, [B.CHEST, B.HEAD, 0.1]), row(7.6, -0.8, 3.25, 3.05, spine(7.6)), row(4.6, -0.9, 3.9, 3.8, spine(4.6)), row(2.2, -1.1, 4.4, 4.5, [0, 0, 0]), row(0.7, -1.3, 4.8, 5.1, [0, 0, 0])], 16, (_p, _n, i, a) => (i === 9 && Math.floor(a * 48) % 2 ? 0xf6dfe4 : 0xfbf7ef), PAPER, { arc: [0.17, 0.83], both: true });
    for (let k = 0; k < 11; k++) { const a = (k / 11) * 2 * PI; S.ball([-0.35 + cos(a) * 1.25, 16.0 + cos(a) * -0.12, sin(a) * 1.5], [0.34, 0.3, 0.34], 5, 3, k % 3 ? 0xfdf8ee : 0xf2b7c4, CLOTH, head); if (k % 2) S.flat([[-0.35 + cos(a + 0.3) * 1.35, 15.85, sin(a + 0.3) * 1.6], [-0.35 + cos(a + 0.1) * 1.75, 15.75, sin(a + 0.1) * 2.0], [-0.35 + cos(a + 0.35) * 1.9, 15.8, sin(a + 0.35) * 2.15], [-0.35 + cos(a + 0.5) * 1.6, 15.9, sin(a + 0.5) * 1.8]], 0x4f8f3e, CLOTH, head); }
    WEAR.beads(S, d);
  },
  cap: (S) => { S.tablet([-0.35, 15.72, 0], 1.75, 0.75, 21, (_p, n, _i, a) => (n[1] > 0.7 ? 0xc8342c : Math.floor(a * 42) % 2 ? 0xd9b04a : 0xb58a2e), METAL, head, 1.12); S.ball([-0.35, 16.5, 0], [0.55, 0.1, 0.55], 8, 3, 0xf1e3b0, METAL, head); },
  apron: (S, d) => { S.loft([8.6, 7, 5, 3.2, 1.9].map((y) => around(y, d.fat ?? 1, 0.16)), 8, 0xf0ece2, CLOTH, { arc: [-0.2, 0.2], both: true }); S.loft([around(8.1, d.fat ?? 1, 0.12), around(8.5, d.fat ?? 1, 0.12)], 12, 0xe4dfd2, CLOTH); S.box([3.05, 4.6, 0], [0.12, 1.3, 1.9], 0xb7433a, CLOTH, spine(4.6)); },
  medals: (S) => { for (const [z, h, m] of [[0.75, 0x2f5fa8, 0xd9b04a], [1.45, 0xb7332c, 0xc9ccd0]] as const) { S.box([1.62 - (z - 0.75) * 0.5, 9.7, -z], [0.12, 0.85, 0.5], h, CLOTH, chest, z * 0.35); S.loft([{ at: [1.7 - (z - 0.75) * 0.5, 9.0, -z], w: 0.42, d: 0.42, u: [0, 0.42, 0], on: chest }, { at: [1.86 - (z - 0.75) * 0.5, 9.0, -z], w: 0.42, d: 0.42, u: [0, 0.42, 0], on: chest }, { at: [1.86 - (z - 0.75) * 0.5, 9.0, -z], w: 0, d: 0, on: chest }], 9, m, METAL); } },
  glasses: (S) => { for (const s of [1, -1]) { const n = 12, x = 2.05, y = 14.62, z = s * 0.98; for (let i = 0; i < n; i++) { const a = (i / n) * 2 * PI, b = ((i + 1) / n) * 2 * PI, q = (t: number, r: number): V3 => [x - s * sin(t) * r * s * 0.35, y + cos(t) * r, z + sin(t) * r]; S.flat([q(a, 0.62), q(b, 0.62), q(b, 0.74), q(a, 0.74)], 0xd9b04a, METAL, head); } S.flat([[2.0, 14.75, s * 0.25], [2.0, 14.65, s * 0.25], [2.05, 14.65, -s * 0.05], [2.05, 14.75, -s * 0.05]], 0xd9b04a, METAL, head); } },
  shawl: (S, d) => { S.loft([around(11.6, 1, 0.16), around(10.6, 1, 0.42), around(9.2, 1, 0.75), around(7.9, 1, 0.72)], 13, (_p, _n, i, a) => ((i + Math.floor(a * 13)) % 2 ? d.tint ?? 0x7a4a86 : mix(d.tint ?? 0x7a4a86, 0xf3d9a0, 0.45)), CLOTH, { arc: [0.06, 0.94], both: true }); S.ball([1.75, 10.3, 0], [0.28, 0.42, 0.42], 7, 4, 0xd9b04a, METAL, chest); },
  /** A thimble. */
  hat: (S) => { S.loft([{ at: [-0.4, 15.75, 0], w: 1.62, d: 1.62, on: head }, { at: [-0.4, 15.9, 0], w: 1.62, d: 1.62, on: head }, { at: [-0.4, 15.95, 0], w: 1.3, d: 1.3, on: head }, { at: [-0.4, 17.9, 0], w: 1.12, d: 1.12, on: head }, { at: [-0.4, 18.25, 0], w: 0.85, d: 0.85, on: head }, { at: [-0.4, 18.35, 0], w: 0, d: 0, on: head }], 14, (_p, _n, i, a) => (i > 1 && i < 5 && (Math.floor(a * 14) + i) % 2 ? 0x9a9da3 : 0xc9ccd0), METAL); },
  scarf: (S, d) => { const h = d.tint ?? 0xb7433a; S.loft([around(11.6, 1, 0.1), around(11.3, 1, 0.48), around(10.7, 1, 0.45), around(10.4, 1, 0.1)], 11, (_p, _n, _i, a) => (Math.floor(a * 22) % 4 < 2 ? h : 0xf0e6d0), CLOTH); S.box([1.95, 9.2, 0.7], [0.22, 2.4, 0.8], h, CLOTH, chest, 0.2); S.box([1.98, 8.2, 0.72], [0.24, 0.35, 0.82], 0xf0e6d0, CLOTH, chest, 0.2); },
  flower: (S) => { for (let k = 0; k < 6; k++) { const a = (k / 6) * 2 * PI; S.ball([0.2 + cos(a) * 0.1, 15.95 + cos(a) * 0.48, 1.35 + sin(a) * 0.48], [0.18, 0.32, 0.32], 5, 3, 0xf6f1e6, CLOTH, head); } S.ball([0.35, 15.95, 1.38], [0.2, 0.26, 0.26], 6, 3, 0xe8b53a, CLOTH, head); },
  bonnet: (S, d) => { const h = d.tint ?? 0x6f93b8; S.loft([{ at: [-2.1, 14.2, 0], w: 0, d: 0, on: head }, { at: [-1.95, 14.3, 0], w: 1.2, d: 1.2, on: head }, { at: [-1.0, 14.6, 0], w: 1.95, d: 1.85, on: head }, { at: [0.1, 14.75, 0], w: 2.15, d: 2.05, on: head }, { at: [0.9, 14.95, 0], w: 2.6, d: 2.5, on: head }], 12, (_p, _n, i) => (i === 4 ? 0xf4efe4 : h), CLOTH, { along: 'x', arc: [-0.32, 0.32], both: true }); S.box([0.7, 12.75, 0], [0.4, 0.35, 0.9], 0xf4efe4, CLOTH, [B.HEAD, B.CHEST, 0.5]); },
  vest: (S, d) => { const h = d.tint ?? 0x2f5a48; S.loft([11.1, 10, 8.4, 6.6, 5.2].map((y) => around(y, d.fat ?? 1, 0.13)), 13, h, CLOTH, { arc: [0.07, 0.93], both: true }); for (let k = 0; k < 3; k++) { const y = 9.4 - k * 1.5, [x, , dd] = trunk(y, d.fat ?? 1); S.ball([x + dd * 0.92, y, 0.9], [0.14, 0.2, 0.2], 5, 3, 0xd9b04a, METAL, spine(y)); } },
  ribbon: (S, d) => { const h = d.tint ?? 0xe06a86; for (const s of [1, -1]) S.loft([{ at: [-0.4, 16.0, s * 0.1], w: 0, d: 0, u: [0.14, 0, 0], v: [0, 0.2, 0], on: head }, { at: [-0.4, 16.25, s * 0.85], w: 0, d: 0, u: [0.22, 0, 0], v: [0, 0.6, 0], on: head }, { at: [-0.4, 16.25, s * 1.05], w: 0, d: 0, on: head }], 6, h, CLOTH); S.ball([-0.4, 16.05, 0], [0.26, 0.26, 0.26], 6, 3, mix(h, 0xffffff, 0.2), CLOTH, head); },
  button: (S, d) => { const h = d.tint ?? 0x3f7fb0; S.tablet([-0.35, 15.75, 0], 1.45, 0.28, 14, h, PLAIN, head); for (const [x, z] of [[-0.6, 0.25], [-0.1, 0.25], [-0.6, -0.25], [-0.1, -0.25]]) S.ball([x, 16.05, z], [0.15, 0.04, 0.15], 5, 2, 0x18252e, PLAIN, head); },
  beads: (S) => { for (let k = 0; k < 9; k++) { const a = (k / 8 - 0.5) * 2.5, [x, w, dd] = trunk(10.7 - cos(a) * 0.9, 1); S.ball([x + cos(a) * (dd + 0.12), 10.8 - cos(a) * 0.95, sin(a) * (w + 0.12)], [0.22, 0.22, 0.22], 6, 3, 0xf4ede2, METAL, chest); } },
  /** Black tie, as the invitation says: a coat with two tails, a white front. */
  tails: (S, d) => { S.loft([11.3, 10, 8.4, 6.8, 5.4].map((y) => around(y, d.fat ?? 1, 0.16)), 13, 0x1d1c22, CLOTH, { arc: [0.1, 0.9], both: true }); for (const a of [0.36, 0.52]) S.loft([5.6, 4.2, 2.6, 1.3].map((y) => around(y, d.fat ?? 1, 0.2 + (5.6 - y) * 0.07)), 3, 0x1d1c22, CLOTH, { arc: [a, a + 0.12], both: true }); S.loft([11.2, 9.8, 8.2, 6.4].map((y) => around(y, d.fat ?? 1, 0.09)), 4, 0xf2eee4, CLOTH, { arc: [-0.08, 0.08] }); for (let k = 0; k < 2; k++) { const y = 9.3 - k * 1.5, [x, , dd] = trunk(y, d.fat ?? 1); S.ball([x + dd + 0.08, y, 0], [0.1, 0.13, 0.13], 5, 3, 0x1d1c22, PLAIN, spine(y)); } },
};

// ---------------------------------------------------------------- the pose --
/** A paw: a place on the resting body that goes along with the chest (`c`, centimetres), or a place on the ground plan (`w`, metres). */
export type Paw = { c: V3 } | { w: V3 };
export interface Foot { x: number; z: number; /** Above the ground, centimetres. */ y: number; yaw: number; /** Toes down. */ tip: number }
export interface Pose {
  /** Place on the plan in metres, height of the ground there, and heading: 0 looks along +x, a quarter turn along -z. */ x: number; z: number; y: number; yaw: number;
  /** Height of the hips in centimetres of a rat of size 1, and how far they are ahead of the place. */ hip: number; ahead: number; aside: number;
  lean: number; bend: number; twist: number; roll: number;
  /** Up, left, tilted to the right; kept level whatever the body does. */ head: V3;
  paws: [Paw, Paw]; feet: [Foot | null, Foot | null];
  tail: { up: number; wave: number; amp: number; curl: number };
  /** Ears laid back, 0 to 1, and spread. */ ears: [number, number]; jaw: number; /** 1 open. */ eyes: number; sniff: number; cape: number;
}
export const standing = (): Pose => ({ x: 0, z: 0, y: 0, yaw: 0, hip: 4.15, ahead: 0, aside: 0, lean: 0.06, bend: 0, twist: 0, roll: 0, head: [0, 0, 0], paws: [{ c: [2.5, 7.4, 1.1] }, { c: [2.5, 7.4, -1.1] }], feet: [null, null], tail: { up: 0, wave: 0, amp: 0.25, curl: 0 }, ears: [0, 0], jaw: 0, eyes: 1, sniff: 0, cape: 0 });

type M9 = number[];
const I: M9 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
const mul = (a: M9, b: M9): M9 => [a[0] * b[0] + a[1] * b[3] + a[2] * b[6], a[0] * b[1] + a[1] * b[4] + a[2] * b[7], a[0] * b[2] + a[1] * b[5] + a[2] * b[8], a[3] * b[0] + a[4] * b[3] + a[5] * b[6], a[3] * b[1] + a[4] * b[4] + a[5] * b[7], a[3] * b[2] + a[4] * b[5] + a[5] * b[8], a[6] * b[0] + a[7] * b[3] + a[8] * b[6], a[6] * b[1] + a[7] * b[4] + a[8] * b[7], a[6] * b[2] + a[7] * b[5] + a[8] * b[8]];
export const ry = (a: number): M9 => { const c = cos(a), s = sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
export const rz = (a: number): M9 => { const c = cos(a), s = sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
export const rx = (a: number): M9 => { const c = cos(a), s = sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
export const turn = (m: M9, v: V3 | number[]): V3 => [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]];
export { mul };
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], times = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k], dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
/** A limb that rests along -y and points along `d` now, its bend towards `pole`; `s` 1 bends ahead, -1 back. */
const aim = (d: V3, pole: V3, s: number): M9 => { const p = sub(pole, times(d, dot(pole, d))), l = hypot(p[0], p[1], p[2]) || 1, X = times(p, s / l), Y = times(d, -1), Z: V3 = [X[1] * Y[2] - X[2] * Y[1], X[2] * Y[0] - X[0] * Y[2], X[0] * Y[1] - X[1] * Y[0]]; return [X[0], Y[0], Z[0], X[1], Y[1], Z[1], X[2], Y[2], Z[2]]; };
function reach(from: V3, to: V3, a: number, b: number, pole: V3): [V3, V3, V3] {
  let d = sub(to, from), l = hypot(d[0], d[1], d[2]) || 1e-6; d = times(d, 1 / l); l = max(Math.abs(a - b) + 0.05, min(a + b - 0.02, l));
  const p = sub(pole, times(d, dot(pole, d))), pl = hypot(p[0], p[1], p[2]) || 1, x = (a * a - b * b + l * l) / (2 * l), h = sqrt(max(0, a * a - x * x)), mid = add(add(from, times(d, x)), times(p, h / pl)), end = add(from, times(d, l));
  return [times(sub(mid, from), 1 / a), times(sub(end, mid), 1 / b), end];
}

/** The bones of one rat now, in a table for the graphics card, and the places other things hang on. */
export class Body {
  /** Palms on the plan, in metres. */ readonly palm: [V3, V3] = [[0, 0, 0], [0, 0, 0]];
  readonly skull = { r: I, at: [0, 0, 0] as V3 }; readonly back = { r: I, at: [0, 0, 0] as V3 };
  /** The ankles as they came out, for the suite: how far each is from where the pose wanted it. */ off = 0;
  constructor(readonly table: Float32Array, readonly base: number, readonly size: number) {}

  private bone(i: number, r: M9, at: V3, p: Pose, sy = 1) {
    // `at` is where its joint is now, in centimetres of the rat's own size, turned with the world, measured from its place.
    const k = this.size * 0.01, T = this.table, o = (this.base + i) * 16, j = J[i], q = [r[0], r[1] * sy, r[2], r[3], r[4] * sy, r[5], r[6], r[7] * sy, r[8]], b = turn(q, j);
    T[o] = q[0] * k; T[o + 1] = q[1] * k; T[o + 2] = q[2] * k; T[o + 3] = p.x + (at[0] - b[0]) * k;
    T[o + 4] = q[3] * k; T[o + 5] = q[4] * k; T[o + 6] = q[5] * k; T[o + 7] = p.y + (at[1] - b[1]) * k;
    T[o + 8] = q[6] * k; T[o + 9] = q[7] * k; T[o + 10] = q[8] * k; T[o + 11] = p.z + (at[2] - b[2]) * k;
  }
  /** The flame that lights this one: place on the plan and strength. */
  flame(x: number, y: number, z: number, s: number) { const T = this.table; for (let i = 0; i < BONES; i++) { const o = (this.base + i) * 16 + 12; T[o] = x; T[o + 1] = y; T[o + 2] = z; T[o + 3] = s; } }
  hide() { this.table.fill(0, this.base * 16, (this.base + BONES) * 16); }

  put(p: Pose) {
    const k = this.size * 0.01, Y = ry(p.yaw), go = (r: M9, a: number, b: number, at: V3): V3 => add(at, turn(r, sub(J[b], J[a]))), own = (w: V3): V3 => [(w[0] - p.x) / k, (w[1] - p.y) / k, (w[2] - p.z) / k];
    const hip = turn(Y, [p.ahead, p.hip, p.aside]);
    const R0 = mul(Y, mul(rx(p.roll), mul(rz(-p.lean), ry(p.twist)))), R1 = mul(R0, rz(-p.bend * 0.45)), R2 = mul(R1, mul(rz(-p.bend * 0.55), mul(rx(-p.roll * 0.5), ry(-p.twist * (p.lean > 1 ? 0 : 0.5)))));
    const a1 = go(R0, 0, 1, hip), a2 = go(R1, 1, 2, a1), a3 = go(R2, 2, 3, a2);
    this.bone(0, R0, hip, p); this.bone(1, R1, a1, p); this.bone(2, R2, a2, p);
    this.back.r = R2; this.back.at = [p.x + a2[0] * k, p.y + a2[1] * k, p.z + a2[2] * k];
    const H = mul(Y, mul(ry(p.head[1]), mul(rz(p.head[0]), rx(p.head[2])))); this.bone(B.HEAD, H, a3, p);
    this.skull.r = H; this.skull.at = [p.x + a3[0] * k, p.y + a3[1] * k, p.z + a3[2] * k];
    this.bone(B.SNOUT, mul(H, mul(rz(0.10 * sin(p.sniff * 2.3)), ry(0.07 * sin(p.sniff * 1.7)))), go(H, 3, B.SNOUT, a3), p);
    this.bone(B.JAW, mul(H, rz(-0.55 * p.jaw)), go(H, 3, B.JAW, a3), p); this.bone(B.EYES, H, go(H, 3, B.EYES, a3), p, max(0.1, p.eyes));
    for (const i of [0, 1]) { const s = i ? -1 : 1, e = p.ears[i]; this.bone(B.EAR + i, mul(H, mul(rz(e * 0.95), mul(rx(s * e * 0.35), ry(s * 0.35 * e)))), go(H, 3, B.EAR + i, a3), p); }
    this.bone(B.CAPE, mul(R2, rz(p.cape)), go(R2, 2, B.CAPE, a2), p);
    for (const i of [0, 1]) {
      const s = i ? -1 : 1, a = B.ARM + i * 2, at = go(R2, 2, a, a2), w = p.paws[i], to = 'c' in w ? add(a2, turn(R2, sub(w.c, J[2]))) : own(w.w);
      const [d, f, end] = reach(at, to, UP, FORE, turn(R2, [-0.8, -0.5, s * 0.75])), A = aim(d, f, 1), F = aim(f, turn(R2, [0.2, 0.9, 0.05 * s]), 1);
      this.bone(a, A, at, p); this.bone(a + 1, F, add(at, times(d, UP)), p);
      const t = add(end, times(f, 0.55)); this.palm[i] = [p.x + t[0] * k, p.y + t[1] * k, p.z + t[2] * k];
    }
    this.off = 0;
    for (const i of [0, 1]) {
      const s = i ? -1 : 1, t = B.THIGH + i * 3, at = go(R0, 0, t, hip), F = p.feet[i], fy = F ? F.yaw : p.yaw - s * 0.18, tip = F?.tip ?? 0;
      const to = F ? add(own([F.x, p.y, F.z]), [0, 0.68 + F.y, 0]) : turn(Y, [-0.35, 0.68, s * 1.45]), FR = mul(ry(fy), rz(-tip));
      to[1] += sin(max(0, tip)) * 1.7; const pole = turn(ry(fy), [1, 0.15, 0]);
      const [d, f, end] = reach(at, to, THIGH, SHIN, pole);
      this.bone(t, aim(d, pole, 1), at, p); this.bone(t + 1, aim(f, pole, 1), add(at, times(d, THIGH)), p); this.bone(t + 2, FR, end, p);
      this.off = max(this.off, hypot(end[0] - to[0], end[1] - to[1], end[2] - to[2]) * k * 100);
    }
    // The tail falls to the ground and lies there, or is held up.
    let at = go(R0, 0, B.TAIL, hip); const T = p.tail;
    for (let i = 0; i < TAILS; i++) {
      const r = 0.45 - i * 0.07, h = p.yaw + p.twist * 0.3 + PI + T.curl * (i - 0.5) + T.amp * sin(T.wave - i * 0.95) * (0.35 + i * 0.25), want = T.up * (i < 1 ? -0.15 : 0.55 + i * 0.16), fall = max(-0.95, min(0.9, (r - at[1]) / SEG)), dy = max(fall < 0 ? Math.asin(fall) : 0.0, T.up > 0.02 ? want * min(1, T.up * 1.4) + Math.asin(fall) * (1 - min(1, T.up)) : -9), e = at[1] < r ? Math.asin(fall) : dy;
      const d: V3 = [cos(h) * cos(e), sin(e), -sin(h) * cos(e)], X = times(d, -1), side: V3 = [sin(h), 0, cos(h)], U: V3 = [X[1] * side[2] - X[2] * side[1], X[2] * side[0] - X[0] * side[2], X[0] * side[1] - X[1] * side[0]], s = -1;
      this.bone(B.TAIL + i, [X[0], U[0] , s * side[0], X[1], U[1], s * side[1], X[2], U[2], s * side[2]], at, p); at = add(at, times(d, SEG));
    }
  }
}
export const headingTo = (dx: number, dz: number) => atan2(-dz, dx);
