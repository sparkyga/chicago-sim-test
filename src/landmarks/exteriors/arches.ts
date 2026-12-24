import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import type { Kit, Place } from './kit';
import type { XZ } from './roofs';

export const Q = Math.PI / 2;
/** Outline of a round-headed opening from its foot on the reader's left over the top to the right: [across, up]. `foot` is the height of the springing. */
const outline = (r: number, foot: number, n: number, from = 0): XZ[] => { const o: XZ[] = foot > from ? [[r, from]] : []; for (let i = 0; i <= n; i++) { const a = (Math.PI * i) / n; o.push([r * Math.cos(a), foot + r * Math.sin(a)]); } if (foot > from) o.push([-r, from]); return o; };

/** Band round an arch on a wall that faces +x: `r` is the opening, `w` the band, and it stands from x to x + d. Without jambs it is only the arch. */
export function ring(D: Shape, x: number, y: number, z: number, r: number, w: number, foot: number, d: number, c: number, code = 0, o: { n?: number; jambs?: boolean } = {}) {
  const { n = 12, jambs = true } = o, a = outline(r, foot, n, jambs ? 0 : foot), b = outline(r + w, foot, n, jambs ? 0 : foot), P = (e: number, [s, v]: XZ) => [x + e, y + v, z + s];
  for (let i = 0; i + 1 < a.length; i++) {
    D.quad(P(d, b[i]), P(d, a[i]), P(d, a[i + 1]), P(d, b[i + 1]), c, code);
    D.quad(P(0, b[i]), P(d, b[i]), P(d, b[i + 1]), P(0, b[i + 1]), c, code); D.quad(P(d, a[i]), P(0, a[i]), P(0, a[i + 1]), P(d, a[i + 1]), c, code);
  }
}
/** Filling of such an opening: glass, or a stone field. */
export function fill(D: Shape, x: number, y: number, z: number, r: number, foot: number, c: number, code = 0, n = 10) {
  if (foot > 0) D.quad([x, y, z + r], [x, y, z - r], [x, y + foot, z - r], [x, y + foot, z + r], c, code);
  for (let i = 0; i < n; i++) { const a = (Math.PI * i) / n, b = (Math.PI * (i + 1)) / n, m = [x, y + foot, z]; D.quad(m, m, [x, y + foot + r * Math.sin(b), z + r * Math.cos(b)], [x, y + foot + r * Math.sin(a), z + r * Math.cos(a)], c, code); }
}
/** Round-headed window: glass with bars, in a band of stone. `h` is the whole height. */
export function lancet(D: Shape, x: number, y: number, z: number, w: number, h: number, o: { trim?: number; band?: number; d?: number; glass?: number; code?: number; bars?: number; sill?: boolean; n?: number } = {}) {
  const { trim = 0xddd6c6, band = 0.18, d = 0.12, glass = 0x39443f, code = M.GLASS, bars = Math.max(1, Math.round(h / 1.1)), sill = true, n = 8 } = o, r = w / 2, foot = h - r;
  fill(D, x + 0.03, y, z, r, foot, glass, code, n); if (band) ring(D, x, y, z, r, band, foot, d, trim, 0, { n });
  if (w > 0.8) D.box(x + 0.045, y + h / 2, z, 0.03, h, 0.05, 0x23292a, 0, 'ktb'); for (let i = 1; i <= bars; i++) D.box(x + 0.045, y + (foot * i) / bars, z, 0.03, 0.05, w, 0x23292a, 0, 'klr');
  if (sill) D.box(x + 0.1, y - 0.09, z, 0.24, 0.18, w + band * 2 + 0.16, trim, 0, 'k');
}
/** Row of little arches or teeth hanging under a string course, along a wall that faces +x, from z0 to z1. */
export function corbels(D: Shape, x: number, y: number, z0: number, z1: number, c: number, code = 0, o: { step?: number; h?: number; d?: number; course?: number } = {}) {
  const { step = 0.75, h = 0.55, d = 0.18, course } = o, l = z1 - z0, n = Math.max(2, Math.round(l / step));
  D.box(x + d / 2, y + 0.12, (z0 + z1) / 2, d, 0.24, l, c, code, 'k');
  for (let i = 0; i < n; i++) D.box(x + d / 2, y - h / 2, z0 + (l * (i + 0.5)) / n, d, h, (l / n) * 0.46, c, code, 'kt');
  if (course !== undefined) D.box(x + d / 2 + 0.05, y + 0.36, (z0 + z1) / 2, d + 0.1, 0.24, l + 0.1, course, 0, 'k');
}
/** Stones that alternate long and short up a corner or a door jamb, on a wall that faces +x. `s` says to which side they grow. */
export function quoins(D: Shape, x: number, y: number, z: number, h: number, s: 1 | -1, c: number, o: { a?: number; b?: number; t?: number; d?: number } = {}) {
  const { a = 0.62, b = 0.34, t = 0.42, d = 0.07 } = o, n = Math.max(1, Math.round(h / t));
  for (let i = 0; i < n; i++) { const w = i % 2 ? b : a; D.box(x + d / 2, y + (h * (i + 0.5)) / n, z + (s * w) / 2, d, h / n - 0.02, w, c, 0, 'k'); }
}
/** Double plank door with iron straps, in a frame: `r` is half its width. */
export function planks(D: Shape, x: number, y: number, z: number, r: number, h: number, wood: number, iron = 0x24282a) {
  D.box(x + 0.02, y + h / 2, z, 0.04, h, r * 2, iron, 0, 'k');
  for (const s of [1, -1]) {
    D.box(x + 0.06, y + h / 2, z + (s * r) / 2, 0.06, h - 0.08, r - 0.05, wood, M.BOARDS, 'k'); D.box(x + 0.12, y + h * 0.46, z + s * 0.1, 0.06, 0.24, 0.05, 0xc9a24a, M.GLOSS);
    for (const e of [0.16, 0.5, 0.84]) { const Y = y + h * e, w = r * 0.62, t = h * 0.055, Z = z + s * (r - 0.06), T = z + s * (r - w); D.quad([x + 0.1, Y, s > 0 ? Z : T], [x + 0.1, Y - t, (Z + T) / 2], [x + 0.1, Y, s > 0 ? T : Z], [x + 0.1, Y + t, (Z + T) / 2], iron); }
  }
}
/** Lantern on a bracket, with its middle at y. */
export function lantern(D: Shape, x: number, y: number, z: number, k = 1, c = 0x24282a) {
  D.beam([x, y + 0.42 * k, z], [x + 0.36 * k, y + 0.42 * k, z], 0.05 * k, c); D.box(x + 0.36 * k, y, z, 0.2 * k, 0.4 * k, 0.2 * k, 0xffd999, M.LAMP); D.box(x + 0.36 * k, y + 0.23 * k, z, 0.3 * k, 0.06 * k, 0.3 * k, c); D.box(x + 0.36 * k, y - 0.23 * k, z, 0.24 * k, 0.06 * k, 0.24 * k, c); D.cyl(x + 0.36 * k, z, y + 0.26 * k, y + 0.46 * k, 0.12 * k, 0.02, 6, c);
}
/** A screen of round arches on a wall that faces +x: from z0 to z1 and y0 to y1, its front at x, `d` deep, open behind. `at` are the middles of the arches. */
export function arcade(D: Shape, x: number, d: number, z0: number, z1: number, y0: number, y1: number, at: number[], r: number, spring: number, c: number, code = 0, n = 10) {
  const face = (a: number, b: number, lo: number, hi: number) => D.quad([x, lo, b], [x, lo, a], [x, hi, a], [x, hi, b], c, code), S = [...at].sort((a, b) => a - b); let z = z0;
  for (const m of S) {
    face(z, m - r, y0, y1); z = m + r;
    D.quad([x, y0, m - r], [x - d, y0, m - r], [x - d, spring, m - r], [x, spring, m - r], c, code); D.quad([x - d, y0, m + r], [x, y0, m + r], [x, spring, m + r], [x - d, spring, m + r], c, code);
    for (let i = 0; i < n; i++) { const a = (Math.PI * i) / n, b = (Math.PI * (i + 1)) / n, za = m + r * Math.cos(a), zb = m + r * Math.cos(b), ya = spring + r * Math.sin(a), yb = spring + r * Math.sin(b); D.quad([x, ya, za], [x, yb, zb], [x, y1, zb], [x, y1, za], c, code); D.quad([x, ya, za], [x - d, ya, za], [x - d, yb, zb], [x, yb, zb], c, code); }
  }
  face(z, z1, y0, y1);
  D.quad([x - d, y1, z1], [x, y1, z1], [x, y1, z0], [x - d, y1, z0], c, code); D.quad([x - d, y0, z1], [x, y0, z1], [x, y1, z1], [x - d, y1, z1], c, code); D.quad([x, y0, z0], [x - d, y0, z0], [x - d, y1, z0], [x, y1, z0], c, code);
}
/** Plain window without a surround, set into a wall that faces +x: glass, a dark frame, and a sill if a colour is given. */
export function opening(D: Shape, x: number, y: number, z: number, w: number, h: number, o: { frame?: number; sill?: number; on?: boolean; nx?: number; ny?: number; glass?: number } = {}) {
  const { frame = 0x2a2522, sill, on = false, nx = 1, ny = 2, glass = 0x33404a } = o;
  D.box(x + 0.02, y + h / 2, z, 0.04, h + 0.1, w + 0.1, frame, 0, 'k'); D.box(x + 0.045, y + h / 2, z, 0.03, h - 0.04, w - 0.06, glass, on ? M.WINDOW : M.GLASS, 'ktblr');
  for (let i = 1; i < nx; i++) D.box(x + 0.065, y + h / 2, z - w / 2 + (w * i) / nx, 0.03, h, 0.06, frame, 0, 'ktb'); for (let i = 1; i < ny; i++) D.box(x + 0.065, y + (h * i) / ny, z, 0.03, 0.06, w, frame, 0, 'klr');
  if (sill !== undefined) D.box(x + 0.08, y - 0.1, z, 0.2, 0.16, w + 0.3, sill, 0, 'k');
}
/** What is paved is a floor too: feet stand on it, and no small plants come up through it. */
const paved = (p: Place, a: number[], b: number[], c: number[], d: number[], color: number, code: number) => { p.draw.quad(a, b, c, d, color, code); const w = (q: number[]) => p.world(q[0], q[1], q[2]); p.floors.quad(w(a), w(b), w(c), w(d)); };
/** Paving along the foot of a wall that faces +x, `d` metres deep. Between many a sidewalk and its houses the map has a strip of grass. */
export function apron(p: Place, z0: number, z1: number, d: number, c = 0xcdc5b4) { const n = Math.max(1, Math.round((z1 - z0) / 2)), P = (x: number, i: number) => { const z = z0 + ((z1 - z0) * i) / n; return [x, p.under(Math.max(0.3, x), z) + 0.025, z]; }; for (let i = 0; i < n; i++) paved(p, P(-0.05, i + 1), P(d, i + 1), P(d, i), P(-0.05, i), c, M.CONCRETE); }
/** A walk laid on the ground straight out from a wall that faces +x, from x0 to x1. `up` is how far it lies over the ground: grass at the foot of a building needs more than a street. */
export function path(p: Place, x0: number, x1: number, z0: number, z1: number, c = 0xcdc5b4, code: number = M.CONCRETE, up = 0.03) { const n = Math.max(1, Math.round(x1 - x0)), P = (i: number, z: number) => { const x = x0 + ((x1 - x0) * i) / n; return [x, p.under(x, z) + up, z]; }; for (let i = 0; i < n; i++) if (z1 - z0 > 0.5) paved(p, P(i, z1), P(i + 1, z1), P(i + 1, z0), P(i, z0), c, code); else p.draw.quad(P(i, z1), P(i + 1, z1), P(i + 1, z0), P(i, z0), c, code); }
/** Paved ground between four corners in world [x, z], in order round the edge. It follows the ground in cells of about a metre and a half. */
export function pave(k: Kit, [a, b, c, d]: XZ[], color = 0xcdc5b4, code: number = M.CONCRETE) {
  const p = k.at(a[0], a[1], 0, k.y), l = (q: number[], r: number[]) => Math.max(1, Math.round(Math.hypot(r[0] - q[0], r[1] - q[1]) / 1.5)), n = Math.max(l(a, b), l(d, c)), m = Math.max(l(a, d), l(b, c));
  const P = (i: number, j: number) => { const u = i / n, v = j / m, q = [0, 1].map((e) => (a[e] * (1 - u) + b[e] * u) * (1 - v) + (d[e] * (1 - u) + c[e] * u) * v); return [q[0] - a[0], k.ground(q[0], q[1]) - k.y + 0.03, q[1] - a[1]]; };
  // Face up whichever way round the corners were given: a sheet that faces down throws its shadow on itself.
  const up = (b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0]) > 0; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const q = [P(i, j), P(i, j + 1), P(i + 1, j + 1), P(i + 1, j)]; if (!up) q.reverse(); paved(p, q[0], q[1], q[2], q[3], color, code); }
}
