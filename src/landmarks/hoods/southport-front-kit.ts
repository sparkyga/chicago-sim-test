import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { win, type Win } from '../exteriors/facade';
import type { Kit, Place } from '../exteriors/kit';
import { roofed, stage, type XZ } from '../exteriors/roofs';
import { sides } from './southport-tied';

/** Parts for fronts that are laid over the walls of the map, for houses the rules cannot draw: a wall of its own colour, round windows, open loggias, gables, round bays. The page of such a house says `made`.
 *  A front is seen from the street: `u` are metres from its left end, `y` metres over the ground, `x` out of the wall. */
export const B = M.BRICK, CUT = M.CONCRETE, ROCK = M.STONE, IRON = 0x23262a, Q = Math.PI / 8, DARK = 0x272a2d, WHITE = 0xe2dfd6, CREAM = 0xc6bca4;
export class Front {
  readonly p: Place; readonly l: number; x = 0.1;
  constructor(readonly k: Kit, a: XZ, b: XZ, down = 0) { const mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2, l = Math.hypot(b[0] - a[0], b[1] - a[1]); this.l = l; this.p = k.wall(...a, ...b, k.ground(mx - ((b[1] - a[1]) / l) * 1.5, mz + ((b[0] - a[0]) / l) * 1.5) - down); }
  get S(): Shape { return this.p.draw; }
  z(u: number) { return this.l / 2 - u; }
  /** A flat field. */
  sheet(u0: number, u1: number, y0: number, y1: number, c: number, m = 0, x = this.x) { this.S.quad([x, y0, this.z(u0)], [x, y0, this.z(u1)], [x, y1, this.z(u1)], [x, y1, this.z(u0)], c, m); return this; }
  /** A field with sides, so that it stands on the wall of the map. */
  skin(u0: number, u1: number, y0: number, y1: number, c: number, m: number = B, x = this.x, back = -0.02) { const S = this.S, a = this.z(u0), b = this.z(u1); this.sheet(u0, u1, y0, y1, c, m, x); S.quad([back, y0, a], [x, y0, a], [x, y1, a], [back, y1, a], c, m); S.quad([x, y0, b], [back, y0, b], [back, y1, b], [x, y1, b], c, m); S.quad([x, y1, a], [x, y1, b], [back, y1, b], [back, y1, a], c, m); if (y0 > 0.6) S.quad([back, y0, a], [back, y0, b], [x, y0, b], [x, y0, a], c, m); return this; }
  /** A line of stone, metal or wood along the front, `d` deep, its middle at y. */
  line(u0: number, u1: number, y: number, h: number, c: number, d = 0.14, m = 0) { this.S.box(this.x + d / 2 - 0.02, y, this.z((u0 + u1) / 2), d, h, u1 - u0, c, m, 'k'); return this; }
  win(us: number | number[], y: number, w: number, h: number, o: Win = {}) { for (const u of [us].flat()) win(this.S, this.x, y, this.z(u), w, h, { cols: 1, rows: 2, frame: DARK, trim: CREAM, lit: (u * 7 + y * 3) % 5 > 3, ...o }); return this; }
  /** A group of `n` round-headed windows side by side under stone. */
  arches(u: number, y: number, w: number, h: number, n: number, o: Win = {}) { for (let i = 0; i < n; i++) this.win(u + (i - (n - 1) / 2) * (w + 0.16), y, w, h, { arch: true, cols: 1, rows: 2, surround: 0.1, ...o }); return this; }
  door(u: number, y: number, w = 1.05, h = 2.2, c = 0x4a3226, glass = true) { const S = this.S, z = this.z(u); S.box(this.x + 0.03, y + h / 2, z, 0.1, h, w, c, 0, 'k'); if (glass) this.sheet(u - w * 0.3, u + w * 0.3, y + h * 0.42, y + h * 0.88, 0x2c353b, M.WINDOW, this.x + 0.09); S.box(this.x + 0.1, y + 1, z - w * 0.36, 0.05, 0.12, 0.05, 0xb9a878); return this; }
  /** The gable end of a roof over the wall, a slanted board or stone along its edges. */
  gable(u0: number, u1: number, y: number, top: number, c: number, m: number, edge?: number, w = 0.24, x = this.x) { const S = this.S, a = this.z(u0), b = this.z(u1), t = (a + b) / 2; S.tri([x, y, a], [x, y, b], [x, top, t], c, m); if (edge !== undefined) for (const e of [a, b]) S.beam([x + 0.06, y, e], [x + 0.06, top + 0.05, t], w, edge); return this; }
  /** A pitched roof from the front to `deep` metres behind it, where the survey saw a flat one. */
  roof(u0: number, u1: number, y: number, top: number, deep: number, c: number, wall: number, code: number = B, over = 0.35) { roofed(this.p, [this.x, this.z((u0 + u1) / 2)], [-deep, this.z((u0 + u1) / 2)], (u1 - u0) / 2, y, top, c, M.SHINGLE, { wall, wallCode: code, over }); return this; }
  /** Iron railing before the wall. */
  rail(u0: number, u1: number, y: number, x = this.x + 0.12, h = 0.95, c = IRON) { const S = this.S, a = this.z(u0), b = this.z(u1), n = Math.round((u1 - u0) / 0.16); for (const v of [y + 0.08, y + h]) S.box(x, v, (a + b) / 2, 0.05, 0.045, u1 - u0, c); for (let i = 0; i <= n; i++) { const z = a + ((b - a) * i) / n; S.quad([x, y + 0.08, z + 0.011], [x, y + 0.08, z - 0.011], [x, y + h, z - 0.011], [x, y + h, z + 0.011], c, 0, true); } return this; }
  /** An opening into a loggia: dark, a glass door at its back, a railing. `arch`: metres its round head rises. */
  loggia(u0: number, u1: number, y0: number, y1: number, arch = 0, trim = CREAM, rail = true) {
    const S = this.S, x = this.x, m = (u0 + u1) / 2, w = u1 - u0, n = 10, P = (i: number, e: number, d: number) => { const a = (Math.PI * i) / n; return [x + d, y1 - arch + Math.sin(a) * (arch + e), this.z(m) + Math.cos(a) * (w / 2 + e)]; }; this.sheet(u0, u1, y0, y1 - arch, 0x1f1d1c, 0, x + 0.02);
    if (arch) for (let i = 0; i < n; i++) { const c = [x + 0.02, y1 - arch, this.z(m)]; S.quad(c, c, P(i + 1, 0, 0.02), P(i, 0, 0.02), 0x1f1d1c); S.quad(P(i, 0, 0.12), P(i, 0.3, 0.12), P(i + 1, 0.3, 0.12), P(i + 1, 0, 0.12), trim, CUT, true); S.quad(P(i, 0.3, 0.12), P(i, 0.3, 0), P(i + 1, 0.3, 0), P(i + 1, 0.3, 0.12), trim, CUT, true); }
    const g = Math.min(w * 0.6, 2.6); this.sheet(m - g / 2, m + g / 2, y0, Math.min(y1 - arch * 0.6, y0 + 2.2), 0x2c363b, 0, x + 0.035); for (let i = 0; i <= Math.max(1, Math.round(g / 0.9)); i++) { const e = m - g / 2 + (g * i) / Math.max(1, Math.round(g / 0.9)); this.sheet(e - 0.04, e + 0.04, y0, Math.min(y1 - arch * 0.6, y0 + 2.2), DARK, 0, x + 0.045); } if (rail) this.rail(u0, u1, y0, x + 0.09); this.line(u0 - 0.15, u1 + 0.15, y0 - 0.08, 0.16, trim, 0.2, CUT); return this;
  }
  /** Balconies over each other between two piers of brick, `d` deep, open to the street: floors at `ys`, piers up to `top`. */
  stack(u0: number, u1: number, ys: number[], top: number, d: number, brick: number, slab: number, o: { pier?: number; solid?: boolean; doors?: number; from?: number } = {}) {
    const p = this.p, S = this.S, { pier = 0.6, solid = false, doors = 0x2f3a40, from = 0 } = o, zc = this.z((u0 + u1) / 2), w = u1 - u0;
    for (const u of [u0 + pier / 2, u1 - pier / 2]) { S.box(d - pier / 2, (from + top) / 2 - (from ? 0 : 0.3), this.z(u), pier, top - from + (from ? 0 : 0.6), pier, brick, B); if (from < 1) p.block([[d - pier, this.z(u) - pier / 2], [d, this.z(u) - pier / 2], [d, this.z(u) + pier / 2], [d - pier, this.z(u) + pier / 2]], -0.3, top); }
    ys.forEach((y, i) => { S.box(d / 2, y - 0.14, zc, d + 0.04, 0.28, w, slab, CUT, ''); p.block([[0, zc - w / 2], [d, zc - w / 2], [d, zc + w / 2], [0, zc + w / 2]], y - 0.28, y); const h = (ys[i + 1] ?? top) - y; this.sheet(u0 + 0.3, u1 - 0.3, y, y + Math.min(2.35, h - 0.35), 0x23211f, 0, this.x + 0.03); const g = w - 1.4, n = Math.max(2, Math.round(g / 0.95)); this.sheet((u0 + u1) / 2 - g / 2, (u0 + u1) / 2 + g / 2, y + 0.05, y + Math.min(2.25, h - 0.45), doors, i % 2 ? 0 : M.WINDOW, this.x + 0.05); for (let j = 0; j <= n; j++) { const e = (u0 + u1) / 2 - g / 2 + (g * j) / n; this.sheet(e - 0.045, e + 0.045, y + 0.05, y + Math.min(2.25, h - 0.45), DARK, 0, this.x + 0.065); }
      if (solid) { S.box(d - 0.12, y + 0.48, zc, 0.24, 0.96, w - pier * 2, brick, B); S.box(d - 0.12, y + 1, zc, 0.32, 0.1, w - pier * 2, slab, CUT); } else this.rail(u0 + pier, u1 - pier, y, d - 0.12); for (const e of [u0 + 0.05, u1 - 0.05]) { S.beam([0.1, y + 0.95, this.z(e)], [d - pier, y + 0.95, this.z(e)], 0.05, IRON); for (let q = 0.3; q < d - pier; q += 0.3) S.beam([q, y, this.z(e)], [q, y + 0.95, this.z(e)], 0.02, IRON); } }); return this;
  }
  /** Steps up to a door, `w` wide, from the sidewalk side, with a landing. */
  steps(u: number, y: number, w: number, c: number, code: number = CUT, x = this.x, rail = true) { const p = this.p, S = this.S, z = this.z(u), run = Math.max(0.6, y * 1.45), d = x + 1; p.floor(x - 0.1, z - w / 2, d, z + w / 2, y, c, code, 0.24); if (y > 0.4) S.box((x + d) / 2, y / 2 - 0.2, z, d - x, y - 0.1, w, c, code, 'kt'); p.stairs(d + run, 0, z, d, y, z, w, c, code); if (rail && y > 0.5) for (const s of [1, -1]) { S.beam([d + run, 0.9, z + (s * w) / 2], [d, y + 0.9, z + (s * w) / 2], 0.05, IRON); for (let i = 0; i <= 4; i++) { const f = i / 4; S.beam([d + run * (1 - f), y * f, z + (s * w) / 2], [d + run * (1 - f), y * f + 0.9, z + (s * w) / 2], 0.025, IRON); } } return this; }
  /** A round bay of brick, eight sides of which five are seen, a window on each. */
  bay(u: number, x: number, r: number, y0: number, y1: number, rows: [number, number][], c: number, code: number, o: { trim?: number; frame?: number; wide?: number; band?: number[] } = {}) {
    const p = this.p, z = this.z(u), t = { turn: Q }, { trim = CREAM, frame = DARK, wide = 0.6, band = [] } = o; stage(this.S, x, z, y0, y1, r, r, 8, c, code, t);
    sides(p, x, z, r, (D, w, i) => { for (const [a, b] of rows) win(D, 0.02, a, 0, w * wide, b - a, { cols: 1, rows: 2, frame, trim, head: 0.2, lit: (i + a) % 3 > 1.5 }); for (const y of band) D.box(0.05, y, 0, 0.16, 0.2, w + 0.1, trim, CUT, 'k'); }); p.block(Array.from({ length: 8 }, (_, i): XZ => [x + Math.cos(Q + i * 2 * Q) * r, z + Math.sin(Q + i * 2 * Q) * r]), y0 < 1 ? -0.5 : y0, y1); return this;
  }
  /** A low dome of tin on a bay, or a cone. */
  cap(u: number, x: number, r: number, y: number, h: number, c: number, line: number, cone = false, code: number = 0) { const S = this.S, z = this.z(u), t = { turn: Q }; stage(S, x, z, y, y + 0.35, r + 0.15, r + 0.4, 8, line, 0, t); stage(S, x, z, y + 0.35, y + 0.5, r + 0.42, r + 0.42, 8, line, 0, { turn: Q, cap: true }); if (cone) stage(S, x, z, y + 0.5, y + 0.5 + h, r + 0.3, 0.06, 8, c, code, { turn: Q, cap: true }); else { stage(S, x, z, y + 0.5, y + 0.5 + h * 0.6, r + 0.2, r * 0.8, 8, c, code, t); stage(S, x, z, y + 0.5 + h * 0.6, y + 0.5 + h, r * 0.8, r * 0.3, 8, c, code, { turn: Q, cap: true }); } return this; }
}
