import { M } from '../../game/art';
import type { Way } from './art';
import * as Z from './beasts';
import type { Kit } from './kit';
import type { P2 } from './life';
import { apply, Body, rest } from './motion';
import { Beast, COAT, freeze } from './rig';

const CAP = 0xd6cebc, IRON = 0x2f3a36;

/** Finger post: for every arm a place and a point on the path that leads there. The arms are above everyone's head. */
export function fingers(k: Kit, x: number, z: number, arms: [Way, number, number][]) {
  const S = k.S, y = k.y(x, z), H = 2.2 + arms.length * 0.27, X = x - k.x0, Z = z - k.z0, green = 0x1f3d33, w = 1.3, b = 0.105, t = 0.024, i0 = 0.05, e = i0 + w, tip = e + 0.14;
  S.cyl(X, Z, y - 0.3, y + H, 0.055, 0.05, 8, IRON); S.cyl(X, Z, y - 0.3, y + 0.35, 0.1, 0.085, 8, IRON); S.ball(X, y + H + 0.06, Z, 0.085, 0.1, 0.085, 8, CAP, M.STONE);
  arms.forEach(([name, tx, tz], i) => {
    const l = Math.hypot(tx - x, tz - z), d: P2 = [(tx - x) / l, (tz - z) / l], n: P2 = [d[1], -d[0]], Y = y + H - 0.15 - i * 0.27, p = (u: number, v: number, s: number) => k.p(x + d[0] * u + n[0] * s * t, Y + v, z + d[1] * u + n[1] * s * t);
    S.quad(p(e, -b, 1), p(i0, -b, 1), p(i0, 0, 1), p(tip, 0, 1), green); S.quad(p(tip, 0, 1), p(i0, 0, 1), p(i0, b, 1), p(e, b, 1), green);
    S.quad(p(i0, -b, -1), p(e, -b, -1), p(tip, 0, -1), p(i0, 0, -1), green); S.quad(p(i0, 0, -1), p(tip, 0, -1), p(e, b, -1), p(i0, b, -1), green);
    S.quad(p(i0, b, -1), p(e, b, -1), p(e, b, 1), p(i0, b, 1), green); S.quad(p(e, b, -1), p(tip, 0, -1), p(tip, 0, 1), p(e, b, 1), green);
    S.quad(p(tip, 0, -1), p(e, -b, -1), p(e, -b, 1), p(tip, 0, 1), green); S.quad(p(e, -b, -1), p(i0, -b, -1), p(i0, -b, 1), p(e, -b, 1), green);
    for (const s of [1, -1]) { const u = i0 + w / 2 + 0.02, o = (t + 0.009) * s; k.letters(x + d[0] * u + n[0] * o, Y, z + d[1] * u + n[1] * o, n[0] * s, n[1] * s, 1.26, `to-${name}`, false); }
  });
  k.B.post(X, Z, 0.09, y - 0.5, y + 2.2);
}

/** The way in from the east: the name on the edge of the canopy, and a lion in bronze in front of it. */
export function eastGate(k: Kit) {
  const n: P2 = [0.9797, -0.2006], y = 9.02;
  k.letters(1461.21 + n[0] * 0.2, y + 0.46, -218.43 + n[1] * 0.2, ...n, 7.2, 'zoo', true, 0.86, [0.27, 0.73]); k.letters(1461.21 + n[0] * 0.08, y + 0.46, -218.43 + n[1] * 0.08, -n[0], -n[1], 7.2, 'zoo', true, 0.86, [0.27, 0.73]);
  const r: P2 = [n[1], -n[0]], p = (u: number, v: number, d: number) => k.p(1461.21 + r[0] * u + n[0] * d, y + v, -218.43 + r[1] * u + n[1] * d);
  for (const v of [0.02, 0.9]) k.S.beam(p(-3.66, v, 0.14), p(3.66, v, 0.14), 0.13, IRON); for (const u of [-3.6, 3.6]) k.S.beam(p(u, 0, 0.14), p(u, 0.9, 0.14), 0.13, IRON);
  k.letters(1461.21 + n[0] * 0.03, 8.75, -218.43 + n[1] * 0.03, ...n, 2.4, 'free', true, 0.42);
  statue(k, 1472, -221, 0.3);
}

/** A lion on a plinth. */
function statue(k: Kit, x: number, z: number, a: number) {
  const S = k.S, y = k.y(x, z), X = x - k.x0, Z = z - k.z0, b = Z_LION(), q = new Body(b), beast = new Beast(b.model, 0), H = 1.15, bronze = 0x7c6440;
  S.at(X, y, Z, a); S.box(0, 0.12, 0, 2.7, 0.72, 1.3, CAP, M.STONE, 'b'); S.box(0, 0.8, 0, 2.4, 0.66, 1.02, 0xb7ab93, M.STONE, 'b'); S.box(0, H - 0.02, 0, 2.52, 0.1, 1.14, CAP, M.STONE); S.at(0, 0, 0, 0);
  apply(beast, q, { ...rest(), neck: 0.16, head: 0.06, tail: -0.35, tyaw: 0.3, nyaw: 0.3 }, { phase: 0.18, amp: 0.7, t: 2 });
  const m = freeze(beast, 1.12, 0), c = Math.cos(a), s = Math.sin(a), k0 = S.v;
  for (let i = 0; i < m.v; i++) {
    const [px, py, pz, nx, ny, nz] = [m.pos[i * 3], m.pos[i * 3 + 1], m.pos[i * 3 + 2], m.nrm[i * 3], m.nrm[i * 3 + 1], m.nrm[i * 3 + 2]], dark = m.col[i * 4 + 3] === COAT.EYE || m.col[i * 4] < 120 ? 0.72 : 1;
    S.pos.push(X + px * c + pz * s, y + H + 0.03 + py, Z - px * s + pz * c); S.nrm.push((nx * c + nz * s) * 127, ny * 127, (-nx * s + nz * c) * 127, 0);
    S.col.push(((bronze >> 16) & 255) * dark, ((bronze >> 8) & 255) * dark, (bronze & 255) * dark, M.GLOSS); S.v++;
  }
  for (const i of m.idx) S.idx.push(k0 + i);
  const f = (u: number, v: number): P2 => [X + u * c + v * s, Z - u * s + v * c];
  k.B.block([f(-1.26, -0.57), f(1.26, -0.57), f(1.26, 0.57), f(-1.26, 0.57)], y - 0.5, y + H + 0.03); k.B.block([f(-0.9, -0.28), f(1.2, -0.28), f(1.2, 0.28), f(-0.9, 0.28)], y + H, y + H + 1.1);
}
const Z_LION = () => Z.lion(true, 0.75);
