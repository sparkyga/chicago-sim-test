import type { Shape } from './shape';
import { BOARDS, railing } from './backs';
import { dice } from './look';

/** What people have put on a flat roof. The frame is the middle of the piece, x along the longest wall of the house and z across it, y from the roof. */
type Idx = Shape['idx'];
const LUMBER = [0x8c7759, 0x7a6048, 0x8b857b, 0x6b5442, 0x9a8468], IRON = [0x232527, 0x232527, 0x6f5a45, 0xb9b6ad];

/** A deck of boards w by e with a railing, a table under an umbrella, tubs with plants, and now and then a pergola or a grill. `near`: where small things go that nobody sees from afar, `fine`: and that a phone does without. */
export function deckOn(S: Shape, sd: number, w: number, e: number, near: Idx, fine: Idx, pergola: boolean) {
  const d = (k: number) => dice(sd, 140 + k), main = S.idx, y = 0.24, x = w / 2, z = e / 2, wood = LUMBER[sd % 5], iron = IRON[(sd >> 3) % 4], h = 1.05;
  S.quad([-x, y, z], [x, y, z], [x, y, -z], [-x, y, -z], wood, BOARDS);
  const C = [[-x, z], [x, z], [x, -z], [-x, -z]]; for (let k = 0; k < 4; k++) { const [ax, az] = C[k], [bx, bz] = C[(k + 1) % 4]; S.idx = near; S.quad([ax, -0.02, az], [bx, -0.02, bz], [bx, y, bz], [ax, y, az], wood); S.idx = main; railing(S, near, [ax, y, az], [bx, y, bz], h, iron); }
  const m = d(0) < 0.5 ? 1 : -1, cloth = [0x8a3b33, 0x2f4f63, 0xd9d2c0, 0x4d6048, 0xc9b48a][Math.floor(d(1) * 5)];
  if (pergola && w > 3.2 && e > 2.8) { // over one half of it
    const q = Math.min(3.4, w * 0.5), x0 = m > 0 ? x - q - 0.15 : -x + 0.15, x1 = x0 + q, z1 = Math.min(z - 0.15, 1.6), top = y + 2.35, c = LUMBER[(sd >> 2) % 5];
    for (const a of [x0, x1]) for (const b of [-z1, z1]) S.box(a, (y + top) / 2, b, 0.13, top - y, 0.13, c, 0, 'tb');
    for (const b of [-z1, z1]) S.box((x0 + x1) / 2, top + 0.08, b, q + 0.5, 0.17, 0.07, c); S.idx = near; for (let k = 0; k < 7; k++) S.box(x0 + (q * k) / 6, top + 0.22, 0, 0.06, 0.13, 2 * z1 + 0.5, c, 0, 'b');
  }
  S.idx = fine;
  const tx = -m * x * 0.42, tz = (d(2) - 0.5) * z * 0.5, seat = [0x3b3d3f, 0x8b857b, 0xd8d5cc][sd % 3];
  if (w > 2.4 && e > 2.2) {
    S.box(tx, y + 0.71, tz, 0.95, 0.05, 0.95, seat); S.box(tx, y + 0.35, tz, 0.08, 0.7, 0.08, seat, 0, 'tb');
    for (const o of [-1, 1]) if (z > 1.2) { S.box(tx, y + 0.42, tz + o * 0.85, 0.44, 0.05, 0.42, seat); S.box(tx, y + 0.68, tz + o * 1.05, 0.44, 0.5, 0.04, seat, 0, 'b'); S.box(tx, y + 0.2, tz + o * 0.85, 0.34, 0.4, 0.34, 0x4a4b4b, 0, 'tb'); }
    if (d(3) < 0.4) { S.box(tx, y + 1.25, tz, 0.04, 1.1, 0.04, 0xcfcabd, 0, 'tb'); S.cyl(tx, tz, y + 1.8, y + 2.25, 1.25, 0, 8, cloth, 26, false); }
  }
  for (let k = 0; k < 3; k++) if (d(5 + k) < 0.6) { const a = (k - 1) * x * 0.7, b = (d(8) < 0.5 ? 1 : -1) * (z - 0.25); S.box(a, y + 0.2, b, 0.75, 0.4, 0.32, [0x6b5442, 0x54575a, 0x9a4f38][k], 0, 'b'); S.ball(a, y + 0.52, b, 0.36, 0.24, 0.2, 5, 0x5c6b42, 19); }
  if (d(9) < 0.35) { S.box(m * (x - 0.45), y + 0.75, -z + 0.35, 0.75, 0.4, 0.45, 0x1f2122, 10, 'b'); S.box(m * (x - 0.45), y + 0.3, -z + 0.35, 0.6, 0.55, 0.4, 0x4c4e50, 0, 'tb'); }
  S.idx = main;
}

/** Open stairs up along a wall `h` high, w to both sides of the middle. The frame is the foot of the wall: x out of it, z along it. */
export function stairUp(S: Shape, sd: number, w: number, h: number, near: Idx) {
  const c = LUMBER[sd % 5], o = sd & 4 ? 1 : -1, r = Math.min(w * 2 - 1, h * 1.15), a = -o * (w - 0.1), b = a + o * r, top = h + 0.24, main = S.idx, e = Math.max(b, b + o * 0.9) , f = Math.min(b, b + o * 0.9);
  S.quad([0.06, -0.1, a], [0.96, -0.1, a], [0.96, top, b], [0.06, top, b], c, 61, true); S.quad([0.02, top, e], [0.98, top, e], [0.98, top, f], [0.02, top, f], c, BOARDS, true);
  railing(S, near, [0.96, 0, a], [0.96, top, b], 0.9, c); railing(S, near, [0.96, top, e], [0.96, top, f], 1, c); S.idx = near; S.quad([0.97, -0.25, a], [0.97, top - 0.15, b], [0.97, top + 0.1, b], [0.97, 0, a], c, 0, true); S.idx = main;
  S.box(0.92, top / 2 - 0.1, b + o * 0.84, 0.12, top + 0.2, 0.12, c, 0, 'tb');
}

/** Panels in rows, tilted towards `sx, sz`, which is where the south lies in this frame. */
export function solar(S: Shape, w: number, e: number, sx: number, sz: number) {
  const across = Math.abs(sz) > Math.abs(sx), run = across ? e : w, wide = (across ? w : e) / 2, s = Math.sign(across ? sz : sx), n = Math.floor(run / 1.5);
  for (let k = 0; k < n; k++) {
    const a = -run / 2 + (k + 0.5) * (run / n), P = (u: number, v: number, y: number) => (across ? [u, y, a + v] : [a + v, y, u]), lo = 0.5 * s, hi = -0.45 * s, q = across === s > 0 ? 1 : -1;
    S.quad(P(-q * wide, lo, 0.14), P(q * wide, lo, 0.14), P(q * wide, hi, 0.46), P(-q * wide, hi, 0.46), 0x141c2e, 10, true); S.quad(P(q * wide, hi, 0), P(-q * wide, hi, 0), P(-q * wide, hi, 0.46), P(q * wide, hi, 0.46), 0x8d9092, 0, true);
  }
}

/** An old aerial for television on its mast. */
export function aerial(S: Shape, sd: number) {
  const h = 2.4 + 1.2 * dice(sd, 160), c = 0x8b8d8c; S.box(0, h / 2, 0, 0.045, h, 0.045, c, 0, 'tb'); S.box(0, h - 0.1, 0, 1.3, 0.03, 0.03, c);
  for (let k = 0; k < 6; k++) S.box(-0.6 + k * 0.24, h - 0.08, 0, 0.02, 0.02, 1.25 - k * 0.14, c, 0, 'b');
}
