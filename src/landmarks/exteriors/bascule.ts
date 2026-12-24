import { M } from '../../game/art';
import type { Game } from '../../game/game';
import type { Shape } from '../../world/build/shape';
import { C } from '../../world/classes';
import { laced, paving, piles, plate, rivets, strut, weeds } from './crossings';
import { clear, group, type Kit, type Place } from './kit';
import type { XZ } from './roofs';

/** The railroad's lift bridge from 1916, upstream of Ashland Avenue: one leaf of 57 m for three tracks, still at work for the commuter trains. It turned
 *  on its heel at the south bank. Two slabs of concrete balance it on a frame above the tower, and they hang beside the tracks instead of over them, because
 *  the bridge was built standing open while trains ran beneath. Drawn after photographs; the sizes are those of the leaf and what the photographs make of
 *  them. In its frame x runs along the tracks from the heel to the north, z to the east, and y is the height above the lake. */
export const HEEL = { x: -1688.23, z: -244.17, a: 1.8986 };
/** Length of a field of the leaf, and the height of the rails. */
export const P = 9.45, RAIL = 8.3;
const G = M.STEEL, CUT = M.CONCRETE, Q = Math.PI / 2, LOW = 7, HIGH = 16.6, Z = 6.8, STEEL = 0x453b3d, RUST = 0x74503f, BROWN = 0x5e4a46, CEMENT = 0xcbc8bf;
/** The axle on the tower, and round it the frame that carries the slabs. Axle, apex, first upper joint and heel make a parallelogram, so that leaf and frame turn as one. */
const AXLE: XZ = [-18, 23], APEX: XZ = [AXLE[0] + P, AXLE[1] + HIGH - LOW], KNEE: XZ = [-25, 32.4], TAIL: XZ = [-42.4, 26.9], INNER: XZ = [-29.6, 23.7];
const low = (i: number): XZ => [i * P, LOW], high = (i: number): XZ => [i * P, HIGH];
type Bar = [XZ, XZ, number, number, number?];
/** The heavy bars of one side: from, to, width across the bridge, depth. */
const BARS: Bar[] = [
  [low(0), low(6), 0.55, 0.85, BROWN], [high(1), high(5), 0.6, 0.8], [low(0), high(1), 0.6, 0.85], [high(5), low(6), 0.55, 0.7], [high(1), low(2), 0.5, 0.62], [low(2), high(3), 0.5, 0.62], [high(3), low(4), 0.5, 0.62], [low(4), high(5), 0.5, 0.62],
  [APEX, high(1), 0.62, 0.95], [APEX, KNEE, 0.62, 0.95], [KNEE, TAIL, 0.62, 0.9], [APEX, AXLE, 0.62, 0.95], [KNEE, AXLE, 0.5, 0.6], [AXLE, INNER, 0.6, 0.8],
  [AXLE, [-18, 3], 0.75, 0.8, BROWN], [[-28.5, 22], [-28.5, 3], 0.65, 0.7, BROWN], [AXLE, [-0.8, LOW + 0.6], 0.7, 0.9, BROWN],
];
/** More that shows only from close by. */
const MORE: Bar[] = [[KNEE, INNER, 0.5, 0.55], [[-28.9, 21.7], [-17.6, 21.7], 0.55, 0.65, BROWN], [[-28.9, 15.9], [-17.6, 15.9], 0.55, 0.65, BROWN]];
const bars = (S: Shape, z: number, l: Bar[]) => { for (const [a, b, wz, wn, c = STEEL] of l) strut(S, [a[0], a[1], z], [b[0], b[1], z], wz, wn, c, G, true); };
/** Outline of a slab, seen from the east. */
const SLAB: XZ[] = [[-30.2, 25.3], [-44.4, 27], [-44, 22.4], [-40.7, 14.5], [-31.1, 15.1]];

/** Solid of an outline in the plane at z, `t` thick. */
function cast(D: Shape, c: XZ[], z: number, t: number, color: number, code: number) {
  const v = (p: XZ, s: number) => [p[0], p[1], z + (s * t) / 2];
  for (let i = 1; i + 1 < c.length; i++) { D.quad(v(c[0], 1), v(c[i], 1), v(c[i + 1], 1), v(c[i + 1], 1), color, code); D.quad(v(c[0], -1), v(c[i + 1], -1), v(c[i], -1), v(c[i], -1), color, code); }
  c.forEach((p, i) => { const q = c[(i + 1) % c.length]; D.quad(v(p, -1), v(q, -1), v(q, 1), v(p, 1), color, code); });
}
/** What shows from far away, too: the bars and the slabs. */
export function basculeFar(S: Shape) {
  S.at(HEEL.x, 0, HEEL.z, HEEL.a);
  for (const z of [-Z, Z]) { bars(S, z, BARS); cast(S, SLAB, z, 1.9, CEMENT, CUT); }
}
/** The house for whoever worked the bridge: brick on a concrete floor as high as the tracks, a hipped roof, a rusty fence as far as the tower. */
function hut(p: Place) {
  const D = p.draw, x = -44.5, z = 11.3, g = Math.min(p.under(x, z + 4), 6), e = 11.7, r = 13.4, L = 5.5, W = 2.5, brick = 0x7d4a3d, roof = 0x6b645c; p.box(x, (g + 8.3) / 2 - 0.4, z, L * 2, 9.1 - g, W * 2, 0x958f82, CUT, 'tb'); p.box(x, 10, z, L * 2 - 0.1, 3.4, W * 2 - 0.1, brick, M.BRICK, 'tb'); D.box(x, 8.36, z, L * 2 + 0.12, 0.16, W * 2 + 0.12, 0xb5b0a3, CUT); D.box(x, e - 0.08, z, L * 2 + 0.9, 0.16, W * 2 + 0.9, 0x57483f, G);
  const A = [[x - L - 0.45, e, z - W - 0.45], [x + L + 0.45, e, z - W - 0.45], [x + L + 0.45, e, z + W + 0.45], [x - L - 0.45, e, z + W + 0.45]], R = [[x - L + 2.3, r, z], [x + L - 2.3, r, z]]; D.quad(A[3], A[2], R[1], R[0], roof, M.SHINGLE); D.quad(A[1], A[0], R[0], R[1], roof, M.SHINGLE); D.quad(A[0], A[3], R[0], R[0], roof, M.SHINGLE); D.quad(A[2], A[1], R[1], R[1], roof, M.SHINGLE); D.box(x + 3, 13.6, z - 1, 0.5, 1.6, 0.5, brick, M.BRICK, 'b');
  const pane = (X: number, Z: number, a: number) => { const c = Math.cos(a), s = Math.sin(a), b = (o: number, w: number, h: number, t: number, col: number, code = 0, y = 9.95) => D.box(X + s * o, y, Z + c * o, Math.abs(c) > 0.5 ? w : t, h, Math.abs(c) > 0.5 ? t : w, col, code); b(0.03, 1.15, 1.75, 0.1, 0xb5b0a3, CUT); b(0.07, 0.9, 1.5, 0.08, 0x2f3840, M.WINDOW); b(0.12, 0.92, 0.07, 0.04, 0x9b968a); b(0.1, 1.3, 0.14, 0.22, 0xb5b0a3, CUT, 9.02); };
  for (const u of [-3.4, 0, 3.4]) { pane(x + u, z + W - 0.05, 0); if (u) pane(x + u, z - W + 0.05, Math.PI); } pane(x + L - 0.05, z, Q); pane(x - L + 0.05, z, -Q); D.box(x + 1.2, g + 1.05, z + W + 0.03, 1, 2.1, 0.08, 0x4a4f50, G);
  const h = (u: number) => p.under(u, z - 0.6); for (let i = 0; i < 5; i++) { const a = x + L + i * 2.4, u = (h(a) + h(a + 2.4)) / 2; D.box(a + 1.2, u + 1.15, z - 0.6, 2.36, 2.5, 0.08, i % 2 ? 0x8a5238 : 0x7a4932, M.CORRUGATED); } p.fence(x + L, z - 0.6, x + L + 12, z - 0.6, 3, 8);
}
function bascule(k: Kit) {
  const p = k.at(HEEL.x, HEEL.z, HEEL.a, 0), D = p.draw, across = (x: number, y: number, w: number, h: number, c = STEEL) => D.box(x, y, 0, w, h, Z * 2 - 0.5, c, G), at = (a: XZ, b: XZ, f: number): XZ => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
  /** Zigzag and struts that hold the two sides together along a bar, `n` fields of it. */
  const tie = (a: XZ, b: XZ, n: number, w = 0.13, c = RUST) => { for (let i = 0; i <= n; i++) { const q = at(a, b, i / n); if (i && i < n) across(q[0], q[1], 0.3, 0.34, c); if (i === n) break; const r = at(a, b, (i + 1) / n); for (const e of [1, -1]) D.beam([q[0], q[1], e * (Z - 0.3)], [r[0], r[1], -e * (Z - 0.3)], w, c, G); } };
  for (const z of [-Z, Z]) {
    const o = Math.sign(z); bars(D, z, MORE);
    // Posts of plates and lacing, and plates where bars meet.
    for (let i = 1; i < 6; i++) laced(D, [i * P, LOW + 0.4, z], [i * P, HIGH - 0.35, z], 0.46, 0.4, STEEL, RUST);
    for (const [x, y, w, h, t] of [[low(0)[0], LOW + 0.5, 1.7, 1.7, 0.72], [low(2)[0], LOW + 0.55, 1.5, 1.35, 0.68], [low(4)[0], LOW + 0.55, 1.5, 1.35, 0.68], [low(6)[0] - 0.3, LOW + 0.4, 1.2, 1.2, 0.68]]) plate(D, [[x - w, y - h], [x + w, y - h], [x + w * 0.55, y + h * 0.9], [x - w * 0.55, y + h * 0.9]], z, t, BROWN);
    for (const [q, w, h] of [[high(1), 1.6, 1.4], [high(3), 1.4, 1.2], [high(5), 1.3, 1.2]] as [XZ, number, number][]) plate(D, [[q[0] - w, q[1] + 0.42], [q[0] - w * 0.5, q[1] - h], [q[0] + w * 0.5, q[1] - h], [q[0] + w, q[1] + 0.42]], z, 0.74, STEEL);
    plate(D, [[APEX[0] - 1.9, APEX[1] + 0.5], [APEX[0] - 1.5, APEX[1] - 1.7], [APEX[0] + 0.7, APEX[1] - 1.5], [APEX[0] + 1, APEX[1] + 0.1], [APEX[0] + 0.2, APEX[1] + 0.75]], z, 0.78, STEEL); plate(D, [[KNEE[0] - 1.9, KNEE[1] - 0.6], [KNEE[0] - 1, KNEE[1] - 1.7], [KNEE[0] + 1.3, KNEE[1] - 1.7], [KNEE[0] + 1.8, KNEE[1] + 0.45], [KNEE[0] - 0.4, KNEE[1] + 0.5]], z, 0.76, STEEL);
    plate(D, [[AXLE[0] - 1.9, AXLE[1] - 1.1], [AXLE[0] + 1.6, AXLE[1] - 1.4], [AXLE[0] + 1.7, AXLE[1] + 1], [AXLE[0] - 0.6, AXLE[1] + 1.7], [AXLE[0] - 1.9, AXLE[1] + 0.7]], z, 0.9, BROWN); for (const [q, r] of [[AXLE, 0.62], [APEX, 0.42], [high(1), 0.42], [[0, LOW + 0.55], 0.55]] as [XZ, number][]) D.tube([[q[0], q[1], z - 0.62], [q[0], q[1], z + 0.62]], [r, r], 14, RUST, G);
    for (const [a, b, wz, wn] of [BARS[0], BARS[1], BARS[2], BARS[8], BARS[9]]) rivets(D, [a[0], a[1], z], [b[0], b[1], z], wz, wn, STEEL, 0.62);
    // The long arm between tower and leaf, with which a motor pushed the bridge up.
    strut(D, [-20, 16.7, z - o * 0.95], [P, HIGH - 0.05, z - o * 0.95], 0.5, 0.55, STEEL, G, true);
    // Machine room in the tower: bars crossed in three fields, and larger crosses below it.
    for (let i = 0; i < 3; i++) { const a = -28.5 + i * 3.5, b = a + 3.5; strut(D, [a, 16.1, z], [b, 21.5, z], 0.36, 0.36, BROWN); strut(D, [a, 21.5, z], [b, 16.1, z], 0.34, 0.36, BROWN); if (i) strut(D, [a, 16, z], [a, 21.6, z], 0.4, 0.34, BROWN); }
    strut(D, [-28.4, 9.6, z], [-18.1, 15.6, z], 0.36, 0.4, BROWN); strut(D, [-28.4, 15.6, z], [-18.1, 9.6, z], 0.34, 0.4, BROWN); strut(D, [-28.5, 12.6, z], [-9.2, 14.6, z], 0.3, 0.32, RUST);
    // Ivy on the legs of the tower.
    for (const [x, h, n] of [[-18, 13.5, 34], [-28.5, 9, 18]]) for (let i = 0; i < n; i++) { const f = i / n, a = i * 2.4, r = 0.62 * (1 - f * 0.4); D.ball(x + Math.cos(a) * r, 3 + f * (h - 3), z + Math.sin(a) * r, 0.5, 0.62, 0.5, 5, i % 3 ? 0x557b38 : 0x648a42, M.IVY); }
    // Rain has drawn dark streaks down the slabs. Old scribbles under fresh paint, and a stub of the frame above.
    for (const e of [0.965, -0.965]) for (let i = 0; i < 19; i++) { const f = (i + 0.5) / 19, x = -43.6 + f * 13, t = 26.75 - f * 1.55, l = 1.6 + ((i * 7) % 11) * 0.75, w = 0.16 + ((i * 5) % 4) * 0.13; D.quad([x - w, t, z + e], [x + w, t, z + e], [x + w * 0.3, Math.max(15.6, t - l), z + e], [x - w * 0.3, Math.max(15.6, t - l), z + e], i % 3 ? 0xa6a299 : 0x8f8b82, CUT, true); }
    for (const s of [0.97, -0.97]) for (const [x, y, w, h, c] of [[-35.2, 23.9, 6, 0.9, 0xe3e1da], [-38.4, 19.5, 2.8, 4.4, 0xdedcd5], [-33.8, 17.6, 1.6, 2.4, 0xb4b1a8]]) D.box(x, y, z + s, w, h, 0.03, c, CUT);
    strut(D, [-36.2, 28.6, z], [-36.2, 25.9, z], 0.4, 0.4, STEEL); for (const [x, y] of [[-44.2, 24], [-31, 20]]) D.box(x, y, z, 0.1, 2.2, 1.4, 0xb2aea3, CUT);
  }
  hut(p);
  // Frames between the two sides, high enough for the trains.
  for (let i = 1; i < 6; i++) { across(i * P, HIGH, 0.5, 0.55); across(i * P, HIGH - 2.3, 0.26, 0.3, RUST); for (let j = 0; j < 8; j++) { const a = -Z + 0.4 + (j * (Z * 2 - 0.8)) / 8, b = a + (Z * 2 - 0.8) / 8; D.beam([i * P, HIGH - (j % 2 ? 0.3 : 2.3), a], [i * P, HIGH - (j % 2 ? 2.3 : 0.3), b], 0.1, RUST, G); } for (const e of [1, -1]) D.beam([i * P, HIGH - 2.3, e * (Z - 2)], [i * P, HIGH - 4.2, e * (Z - 0.2)], 0.16, RUST, G); }
  tie(high(1), high(5), 4); tie(APEX, high(1), 4); tie(APEX, KNEE, 3); tie(KNEE, at(KNEE, TAIL, 0.75), 3); tie(AXLE, APEX, 2); for (const [q, w, h] of [[APEX, 0.6, 0.7], [KNEE, 0.55, 0.6], [AXLE, 0.7, 0.8], [INNER, 0.5, 0.6], [[-28.5, 21.7], 0.5, 0.6], [[-28.5, 15.9], 0.5, 0.6], [[-18, 15.9], 0.6, 0.7]] as [XZ, number, number][]) across(q[0], q[1], w, h);
  D.box(-23.2, 16.35, 0, 10, 0.24, Z * 2 - 0.6, 0x4a3f3c, G); D.box(-23.2, 18.2, -1.2, 5.4, 3.4, 5, 0x6b5547, M.CORRUGATED, 'b'); D.tube([[-20, 17.4, 3.6], [-20, 17.4, 4.2]], [1.05, 1.05], 20, RUST, G); D.tube([[-20, 17.4, -5.2], [-20, 17.4, 5.6]], [0.16, 0.16], 8, STEEL, G);
  // The floor: beams under every joint, planks along both sides with a railing of pipes, and a third track that leads nowhere yet.
  for (let i = 0; i <= 12; i++) D.box(i * (P / 2), LOW - 0.12, 0, 0.42, i % 2 ? 0.8 : 1.3, Z * 2 - 0.6, BROWN, G); for (const x of [-35, -30.1, -25.2, -20.3, -15.4, -10.5, -5.6, 60, 64.5, 69]) D.box(x, LOW - 0.1, 0, 0.4, 1, 13, BROWN, G);
  for (const z of [3.15, 4.65]) strut(D, [-36, LOW + 0.45, z], [71, LOW + 0.45, z], 0.36, 0.95, BROWN); for (const z of [-6.3, 6.3]) { strut(D, [-36, LOW + 0.2, z], [-0.8, LOW + 0.2, z], 0.4, 1.5, BROWN, G, true); strut(D, [57.6, LOW + 0.1, z], [71, LOW + 0.1, z], 0.45, 1.7, BROWN, G, true); }
  for (let i = 0; i < 182; i++) D.box(-36.2 + i * 0.6, 8.02, 3.9, 0.24, 0.2, 2.6, [0x6b5a4a, 0x5f5146, 0x7a6754][i % 3], M.BOARDS, 'blr'); for (const z of [3.18, 4.62]) D.box(17.6, RAIL - 0.12, z, 108, 0.13, 0.07, 0x8c5b40, M.GLOSS, 'b');
  for (const z of [-5.7, 5.95]) { D.box(17.5, 8.07, z, 107, 0.07, 0.95, 0x8a7d6b, M.PLANKS, 'b'); const e = z < 0 ? -6.22 : 6.42; for (let i = 0; i <= 44; i++) D.beam([-36 + i * 2.43, 8, e], [-36 + i * 2.43, 9.18, e], 0.06, RUST, G); for (const h of [8.62, 9.16]) D.beam([-36, h, e], [70.9, h, e], 0.055, RUST, G); p.fence(-36, e, 70.9, e, 7.4, 9.2); }
  p.floors.quad(p.world(-36, 8.1, -6.2), p.world(71, 8.1, -6.2), p.world(71, 8.1, 6.4), p.world(-36, 8.1, 6.4), 0.9);
  // What it stands on: the end of the embankment, footings of the tower, the pier at the heel, the pier where the tip comes down.
  for (const [x, l, y0, y1, w] of [[-36.8, 1.8, 2.4, 7.7, 15.4], [-0.6, 4.4, -1.6, 6, 17], [57.2, 3.6, -1.6, 6.1, 16.6], [71.6, 1.8, 3, 7.7, 15.4]]) { p.box(x, (y0 + y1) / 2, 0.1, l, y1 - y0, w, 0xaaa597, CUT, 'b'); D.box(x, y1 - 0.2, 0.1, l + 0.3, 0.42, w + 0.3, 0xbcb7a9, CUT); }
  for (const z of [-Z, Z]) { for (const x of [-18, -28.5]) { const g = Math.min(4.4, p.under(x, z)); D.box(x, g + 0.2, z, 2.2, 1.2, 2, 0xaaa597, CUT, 'b'); p.block([[x - 0.6, z - 0.55], [x + 0.6, z - 0.55], [x + 0.6, z + 0.55], [x - 0.6, z + 0.55]], g - 0.5, 22); } D.box(0, 6.35, z, 1.9, 0.7, 1.3, STEEL, G); D.box(56.6, 6.4, z, 1.3, 0.6, 1.2, STEEL, G); }
  // North of the river walls hold the embankment as far as the next street, with ballast right up to them.
  const F = paving(k); for (const [o, x1] of [[-1, 121], [1, 115]]) {
    const n = Math.round((x1 - 71.6) / 4.5), l = (x1 - 71.6) / n, z = WALL * o, top = (x: number) => p.under(x, 5 * o) + 0.02;
    for (let i = 0; i < n; i++) {
      const a = 71.6 + i * l, b = a + l, m = a + l / 2, y = Math.max(top(a), top(b)) + 0.3, g = p.under(m, z + o * 1.4) - 0.8; p.box(m, (g + y) / 2, z, l, y - g, 0.5, i % 2 ? 0xa39e91 : 0xaca799, CUT, 'b'); D.box(m, y - 0.12, z, l, 0.26, 0.66, 0xb9b4a6, CUT); D.box(a, (g + y) / 2 - 0.1, z + o * 0.27, 0.1, y - g - 0.3, 0.04, 0x8b8679, CUT);
      const q = [p.world(a, top(a), 6.2 * o), p.world(b, top(b), 6.2 * o), p.world(b, top(b), z), p.world(a, top(a), z)] as const; F.quad(...q, C.BALLAST); k.floors.quad(...q, 0.3, C.BALLAST);
    }
  }
  F.done();
  // Solid: both sides of the leaf, the frame, the slabs, and what hangs over the rails: the cross frames and the machine room.
  for (let i = 1; i < 6; i++) p.block([[i * P - 0.25, -Z], [i * P + 0.25, -Z], [i * P + 0.25, Z], [i * P - 0.25, Z]], HIGH - 2.45, HIGH + 0.3); p.block([[-28.2, -Z], [-18.2, -Z], [-18.2, Z], [-28.2, Z]], 16.2, 19.9);
  for (const z of [-Z, Z]) { p.fence(0, z, 56.7, z, 6.4, 9.6); p.fence(P, z, P * 5, z, 9.6, 17); p.fence(0.6, z, P, z, 9.6, 12); p.fence(P * 5, z, 56, z, 9.6, 12); p.fence(-17.5, z, -7, z, 21, 33); p.fence(-29, z, -17, z, 15.6, 33); p.fence(-3, z, 8.6, z, 17, 24); p.fence(-8, z, -3, z, 24, 32); p.block([[-44.4, z - 0.95], [-30.2, z - 0.95], [-30.2, z + 0.95], [-44.4, z + 0.95]], 14.5, 27); }
  for (const [x, z, r, h] of [[4.4, -9.6, 1, 2.3], [4.2, 9.9, 1.1, 2.4], [6.4, -9.2, 0.7, 1.7], [51.4, -9.7, 1, 2.1], [51, 9.8, 0.9, 2]]) { const [X, , Y] = p.world(x, 0, z); piles(k, X, Y, r, h, Math.round(x * 7 + z)); }
  p.frame(); weeds(D, -35, -6, -8.4, 8.4, (x, z) => p.under(x, z), 90, 16, 0.6);
}
/** How far from the middle the walls of the embankment stand. */
const WALL = 10;
/** Register the bridge: the thin legs that the map puts under its tracks go, and the slopes of the embankment around it become walls. */
export function bascules(g: Game) {
  const c = Math.cos(HEEL.a), n = Math.sin(HEEL.a), w = (x: number, z: number): XZ => [HEEL.x + c * x + n * z, HEEL.z - n * x + c * z], ring = (x0: number, x1: number, z: number) => [w(x0, -z), w(x1, -z), w(x1, z), w(x0, z)];
  g.world.clearing(ring(-37, 72, 9.4), { posts: true }); g.world.clearing(ring(-46, -29, 9.4), { furniture: false, cars: false });
  const lower = (x0: number, x1: number, z0: number, z1: number, top: number) => { const B = [w(x0, z0), w(x1, z0), w(x1, z1), w(x0, z1)], X = B.map((q) => q[0]), Y = B.map((q) => q[1]); g.world.lower([Math.min(...X), Math.min(...Y), Math.max(...X), Math.max(...Y)], (a, b) => { const x = c * (a - HEEL.x) - n * (b - HEEL.z), z = n * (a - HEEL.x) + c * (b - HEEL.z); return x > x0 && x < x1 && z > z0 && z < z1 ? top : 1e4; }); };
  lower(-36, -10, -9, 9, 3.2); lower(72, 121, -14, -7.2, 5.1); lower(72, 115, 7.2, 14, 4.5);
  { const [hx, hz] = w(-44.5, 11.2); clear(g, hx, hz, 5, { trees: true, furniture: false, buildings: true }); }
  const [x, z] = w(8, 0); group(g, 'bascule', x, z, 'chunk', bascule);
}
