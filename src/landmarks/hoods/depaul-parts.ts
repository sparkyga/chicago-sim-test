import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import type { Kit, Place } from '../exteriors/kit';
import type { XZ } from '../exteriors/roofs';
import type { Panel } from './goldcoast-kit';
import { house, rnd, type House } from '../exteriors/townhouses';

/** Parts for the big buildings of the campus: many windows, seen from the street, so each is made of few flat pieces. A wall faces +x, z runs to the reader's left. */
export const B = M.BRICK, ST = M.STONE, CUT = M.CONCRETE, Q = Math.PI / 2;
export const face = (S: Shape, x: number, z0: number, z1: number, y0: number, y1: number, c: number, code = 0) => S.quad([x, y0, z1], [x, y0, z0], [x, y1, z0], [x, y1, z1], c, code);
export interface Pane { cols?: number; rows?: number; frame?: number; glass?: number; arch?: boolean; trim?: number; sill?: boolean; head?: number; ring?: number; seed?: number; lit?: number; x?: number }
/** A window, its sill at y: panes, flat bars, a sill and what is over it. 10 to 30 triangles. */
export function light(S: Shape, y: number, z: number, w: number, h: number, o: Pane = {}) {
  const { cols = 1, rows = 2, frame = 0x2c2a28, glass = 0x36444c, arch = false, trim = 0xd6cfbf, sill = true, head = 0, ring = 0, seed = 0, lit = 0.4, x = 0 } = o, r = w / 2, foot = arch ? h - r : h, m = rnd(y * 3.1 + z * 1.7 + seed) < lit ? M.WINDOW : M.GLASS, t = w > 2 ? 0.1 : 0.065, N = 6;
  const P = (i: number, e: number, d: number) => { const a = (Math.PI * i) / N; return [x + d, y + foot + Math.sin(a) * e, z + Math.cos(a) * e]; };
  face(S, x + 0.03, z - r - 0.07, z + r + 0.07, y - 0.05, y + (arch ? foot : h + 0.06), frame); face(S, x + 0.045, z - r, z + r, y, y + foot, glass, m);
  if (arch) for (let i = 0; i < N; i++) { const c = [x + 0.045, y + foot, z]; S.quad(c, c, P(i + 1, r, 0.045), P(i, r, 0.045), glass, m); if (!ring) S.quad(P(i, r, 0.04), P(i, r + 0.09, 0.04), P(i + 1, r + 0.09, 0.04), P(i + 1, r, 0.04), frame); }
  for (let i = 1; i < cols; i++) { const u = z - r + (w * i) / cols; face(S, x + 0.06, u - t / 2, u + t / 2, y, y + foot + (arch ? Math.sqrt(Math.max(0, r * r - (u - z) ** 2)) : 0), frame); }
  for (let i = 1; i < rows + (arch ? 1 : 0); i++) { const v = y + (foot * i) / rows; face(S, x + 0.065, z - r, z + r, v - t / 2, v + t / 2, frame); }
  if (ring) { if (arch) for (let i = 0; i < N; i++) { S.quad(P(i, r, 0.12), P(i, r + ring, 0.12), P(i + 1, r + ring, 0.12), P(i + 1, r, 0.12), trim, CUT); if (w > 2.4) S.quad(P(i, r + ring, 0.12), P(i, r + ring, 0), P(i + 1, r + ring, 0), P(i + 1, r + ring, 0.12), trim, CUT); } for (const e of [1, -1]) S.box(x + 0.06, y + foot / 2, z + e * (r + ring / 2), 0.12, foot, ring, trim, CUT, w > 2.4 ? 'ktb' : 'ktblr'); }
  // From the street one sees the front of a sill and one of its flat sides.
  if (head) S.box(x + 0.05, y + h + head / 2 + 0.04, z, 0.1, head, w + 0.4, trim, CUT, 'klrt');
  if (sill) S.box(x + 0.08, y - 0.1, z, 0.18, 0.18, w + 0.3 + ring * 2, trim, CUT, y > 2.5 ? 'klrt' : 'klrb');
}
/** Band along the whole wall. */
export const course = (S: Shape, y: number, l: number, h: number, c: number, d = 0.12, x = 0) => S.box(x + d / 2, y, 0, d, h, l + d * 2, c, CUT, 'k');
/** Middles of `n` windows on a wall `l` long. */
export const spots = (l: number, n: number, edge = 0) => Array.from({ length: n }, (_, i) => -l / 2 + edge + ((l - edge * 2) * (i + 0.5)) / n);
/** Body of a building that stands free: every wall is drawn by `front`. */
export const body = (k: Kit, o: Omit<House, 'to'>, front: (S: Shape, l: number, i: number, p: Place) => void) => house(k, { ...o, to: [[1, 0], [-1, 0], [0, 1], [0, -1], [0.7, 0.7], [-0.7, 0.7], [0.7, -0.7], [-0.7, -0.7]] }, front);
/** Outline moved to the frame of a place that is not turned. */
export const near = (ring: XZ[], x: number, z: number) => ring.map(([a, b]): XZ => [a - x, b - z]);
/** `front` takes back a third of the colour of strong brick. Houses between others that the rules draw should keep theirs: this gives what comes out as `c`. */
export const brick = (c: number) => { const v = [(c >> 16) & 255, (c >> 8) & 255, c & 255], g = v[0] * 0.36 + v[1] * 0.5 + v[2] * 0.14; return v.reduce((s, q) => (s << 8) | Math.max(0, Math.min(255, Math.round(g + (q - g) / 0.68))), 0); };
/** Clipped shrubs or a bed of ivy in a front garden, from u0 to u1 along a front, `x` metres before it. */
export function bush(q: Panel, u0: number, u1: number, x: number, h: number, c = 0x4a6f3a) {
  const n = Math.max(1, Math.round((u1 - u0) / 0.75)), w = (u1 - u0) / n; for (let i = 0; i < n; i++) { const e = 0.85 + rnd(i * 3.7 + x + u0) * 0.3; q.go(u0 + w * (i + 0.5), x).ball(0, h * 0.4 * e, 0, 0.42, h * 0.6 * e, w * 0.62, 6, i % 3 ? c : 0x557a40, M.FOLIAGE); } return q;
}
