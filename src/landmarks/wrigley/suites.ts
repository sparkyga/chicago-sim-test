import { M } from '../../game/art';
import { PAINT, UP, frames, shade, type Kit } from './kit';
import { UPSTAIRS, WALKS, at, out } from './plan';
import { minus } from './ring';
import { bayWidth } from './seats';

/** The boxes that hang under the front of the upper deck: suites on both sides, the press box behind the plate. Nobody gets in, but one sees into the press box. */
export const PRESS = { k0: 22, k1: 31, s: 0.15, y: 15.75 };
const SUITES = { s: 0.95, y: 15.95, back: 7.2 }, HEAD = 19.2, TOP = 20.3;

export function suites(K: Kit, soffit: (k: number, s: number) => number) {
  const D = K.draw, cream = shade(PAINT.cream, 0.92), green = shade(PAINT.steel, 0.95), under = shade(PAINT.cream, 0.55), B = SUITES.back;
  const upright = (k: number, s: number, y0: number, y1: number, w: number, c: number) => { const [nx, nz] = out(Math.min(51.9, k)); K.strip(K.p(k, s, y0), K.p(k, s, y1), w, [-nx, 0, -nz], c); };
  const shell = (k0: number, k1: number, s: number, y: number) => {
    K.face(k0, k1, s, y, y + 0.5, cream, M.CONCRETE).face(k0, k1, s, HEAD, (k) => soffit(k, s) + 0.02, green).face(k0, k1, s - 0.04, y + 0.06, y + 0.14, green);
    K.sheet(k0, k1, s, B, y, under, M.BOARDS, true).face(k0, k1, B, y, TOP, shade(PAINT.cream, 0.5), M.CONCRETE, true);
    // Above them the stairs to the upper deck come through.
    const w = (k: number) => 1.32 / bayWidth(k, 5.5), stairs = UPSTAIRS.filter((k) => k > k0 && k < k1);
    for (const [a, b] of minus(k0, k1, stairs.map((k) => [k - w(k), k + w(k)]))) K.face(a, b, B, TOP, (k) => soffit(k, B) + 0.02, shade(PAINT.cream, 0.5), M.CONCRETE, true);
    for (const k of stairs) K.end(k - w(k), WALKS.upper.s1 - 0.1, B, TOP - 0.1, soffit, shade(PAINT.cream, 0.45), M.CONCRETE, true).end(k + w(k), WALKS.upper.s1 - 0.1, B, TOP - 0.1, soffit, shade(PAINT.cream, 0.45), M.CONCRETE);
    K.mass(k0, k1, s, B, y, 20.2);
    for (let k = k0; k < k1; k++) { const [x, z] = at(k + 0.5, 3), p = K.w(x, y - 0.03, z); D.quad([p[0] - 0.34, p[1], p[2] - 0.12], [p[0] + 0.34, p[1], p[2] - 0.12], [p[0] + 0.34, p[1], p[2] + 0.12], [p[0] - 0.34, p[1], p[2] + 0.12], 0xfff2d8, M.LAMP); }
  };
  // Suites: dark glass between green posts, warm light behind some of it after dark.
  for (const [k0, k1] of [[6, PRESS.k0], [PRESS.k1, 47]]) {
    const { s, y } = SUITES, sill = y + 0.95;
    shell(k0, k1, s, y);
    K.face(k0, k1, s, y + 0.5, sill, green, M.BOARDS).face(k0, k1, s + 0.05, sill, HEAD + 0.08, 0x263638, M.GLASS);
    for (let k = k0; k <= k1; k++) {
      K.bar(K.p(k, s - 0.02, y + 0.5), K.p(k, s - 0.02, HEAD), 0.2, green);
      if (k < k1) for (let i = 0; i < 4; i++) { const a = k + i / 4; if (i) upright(a, s + 0.02, sill, HEAD, 0.07, green); if ((k * 5 + i * 3) % 7 < 4) K.face(a + 0.025, a + 0.225, s - 0.01, sill + 0.08, HEAD - 0.08, 0x3f3423, M.TAIL); }
    }
    for (const e of frames(k0, k1).slice(1).map((v, i) => [frames(k0, k1)[i], v])) K.strip(K.p(e[0], s - 0.04, HEAD - 0.62), K.p(e[1], s - 0.04, HEAD - 0.62), 0.06, UP, green);
  }
  // Closed ends, and the sides of the press box where it stands out from the suites.
  K.end(5.975, SUITES.s, B, SUITES.y, soffit, cream, M.CONCRETE).end(47.025, SUITES.s, B, SUITES.y, soffit, cream, M.CONCRETE, true);
  for (const [a, b] of [[5.975, 6], [47, 47.025]]) K.face(a, b, SUITES.s, SUITES.y, (k) => soffit(k, SUITES.s) + 0.02, cream, M.CONCRETE).sheet(a, b, SUITES.s, B, SUITES.y, under, M.BOARDS, true).face(a, b, B, SUITES.y, (k) => soffit(k, B) + 0.02, cream, M.CONCRETE, true);
  const { k0, k1, s, y } = PRESS, desk = y + 1.2, room = 4.4, warm = 0x6a5a42;
  K.end(k0, s, SUITES.s + 0.1, y, soffit, cream, M.CONCRETE).end(k1, s, SUITES.s + 0.1, y, soffit, cream, M.CONCRETE, true);
  K.end(k0, SUITES.s, B, y, SUITES.y + 0.01, cream, M.CONCRETE).end(k1, SUITES.s, B, y, SUITES.y + 0.01, cream, M.CONCRETE, true);
  // Press box: open windows over a long desk with screens, a lit room behind.
  shell(k0, k1, s, y);
  K.face(k0, k1, s, y + 0.5, desk, green, M.BOARDS).sheet(k0, k1, s, s + 0.85, desk, PAINT.wood, M.BOARDS).face(k0, k1, room, y + 0.3, HEAD, warm, M.TAIL).sheet(k0, k1, s, room, HEAD, shade(warm, 1.2), M.TAIL, true).sheet(k0, k1, s + 0.85, room, y + 0.35, 0x4c463c).face(k0, k1, s + 0.85, y + 0.35, desk, shade(green, 0.7), 0, true);
  K.end(k0, s, room, y + 0.3, HEAD, warm, M.TAIL, true).end(k1, s, room, y + 0.3, HEAD, warm, M.TAIL);
  for (let k = k0; k <= k1; k++) {
    K.bar(K.p(k, s + 0.02, y + 0.5), K.p(k, s + 0.02, HEAD), 0.2, green);
    if (k === k1) break;
    upright(k + 0.5, s + 0.02, desk, HEAD, 0.08, green);
    const w = bayWidth(k, 0.8);
    for (let i = 0; i < 3; i++) { const u = k + (0.75 + i * ((w - 1.5) / 2)) / w; K.boxK(u, s + 0.42, desk + 0.08, desk + 0.42, 0.05, 0.56, 0x23282a, 0, false, ''); K.boxK(u, s + 0.46, desk + 0.1, desk + 0.4, 0.02, 0.5, 0x5c8fb0, M.SIGN, false, ''); K.boxK(u + 0.02, s + 1.35, y + 0.35, y + 1.25, 0.46, 0.46, [0x33403c, 0x3f4a56, 0x4a3b34][(k + i) % 3], 0, false, 'b'); }
  }
}
