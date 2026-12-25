import { M } from '../../game/art';
import type { Game } from '../../game/game';
import type { Shape } from '../../world/build/shape';
import type { Kit, Place } from '../exteriors/kit';
import type { XZ } from '../exteriors/roofs';
import { BARS, CUT, House, IRON, rail, sheet, TILT, win, type Win } from './northcenter-homes';
import { strip } from './bucktown-walls';

/** What the houses of Bucktown have in common, for blocks drawn house by house: new fronts of glass and brick, stairs on narrow front yards, balconies. In the frame of a front +x points
 *  to the street, +z to the reader's left. */
export type Wall = readonly [number, number, number, number];
export const mid = ([a, b, c, d]: Wall): XZ => [(a + c) / 2, (b + d) / 2];
/** The front of a house on the map as a `House`: whatever is added to it stands in the frame of its middle. */
export function onto(k: Kit, w: Wall, d: number, edge: number) { const l = Math.hypot(w[2] - w[0], w[3] - w[1]); return new House(k, ...mid(w), l, d, edge, Math.atan2(-(w[2] - w[0]), -(w[3] - w[1])) - TILT); }
/** Take the windows of the rules off one wall. */
export function bare(g: Game, [a, b, c, d]: Wall) { const l = Math.hypot(c - a, d - b), x = (d - b) / l, z = -(c - a) / l; strip(g, [[a, b], [c, d], [c + x * 0.8, d + z * 0.8], [a + x * 0.8, b + z * 0.8]]); }

export const DARK = 0x1f2226;
/** Panes in dark frames: `n` across, with a lower light if `foot` is given. */
export function glass(S: Shape, z: number, w: number, y: number, h: number, n: number, o: { foot?: number; f?: number; x?: number; grid?: [number, number]; seed?: number } = {}) {
  const { foot = 0, f = DARK, x = 0, grid, seed = 0 } = o, u = w / n; S.box(x + 0.02, y + h / 2, z, 0.1, h + 0.12, w + 0.12, f, 0, 'k');
  for (let i = 0; i < n; i++) { const a = z - w / 2 + u * i + 0.05, b = a + u - 0.1, lit = (Math.sin((i + 1) * 12.9 + y * 7.7 + z * 3.1 + seed) * 43758.5) % 1; for (const [p, q] of foot ? [[y + 0.05, y + foot - 0.04], [y + foot + 0.04, y + h - 0.05]] : [[y + 0.05, y + h - 0.05]]) { sheet(S, x + 0.085, p, q, a, b, 0x47565e, Math.abs(lit) < 0.35 ? M.WINDOW : M.GLASS); if (grid) { for (let j = 1; j < grid[0]; j++) { const s = a + ((b - a) * j) / grid[0]; sheet(S, x + 0.095, p, q, s - 0.02, s + 0.02, f); } if (q - p > 1) for (let j = 1; j < grid[1]; j++) { const s = p + ((q - p) * j) / grid[1]; sheet(S, x + 0.095, s - 0.02, s + 0.02, a, b, f); } } } }
}
/** A balcony set into the front, drawn flat: dark glass at its back, the edge of its floor, a rail of bars or of glass. */
export function loggia(S: Shape, T: Shape, z: number, w: number, y: number, h: number, o: { edge?: number; rail?: number; clear?: boolean; n?: number; lid?: number; green?: boolean } = {}) {
  const { edge = 0x3a3c3f, rail: r = DARK, clear = false, n = Math.max(2, Math.round(w / 1.3)), lid = 0x15171a, green = false } = o; sheet(S, 0.03, y, y + h, z - w / 2, z + w / 2, lid);
  for (let i = 0; i < n; i++) { const c = w / n, a = z - w / 2 + c * i; sheet(S, 0.045, y + 0.12, y + h - 0.55, a + 0.07, a + c - 0.07, 0x39444b, i % 3 === 1 ? M.WINDOW : M.GLASS); }
  S.box(0.09, y - 0.06, z, 0.18, 0.2, w, edge, 0, 'k'); S.box(0.17, y + 1.03, z, 0.05, 0.05, w, r, 0, 'k');
  if (clear) S.quad([0.17, y + 0.08, z + w / 2], [0.17, y + 0.08, z - w / 2], [0.17, y + 1, z - w / 2], [0.17, y + 1, z + w / 2], 0x8fa3aa, M.GLASS); else T.quad([0.17, y + 0.05, z + w / 2], [0.17, y + 0.05, z - w / 2], [0.17, y + 1, z - w / 2], [0.17, y + 1, z + w / 2], r, BARS);
  if (green) { S.box(0.26, y + 0.9, z, 0.18, 0.2, w * 0.8, 0x33363a, 0, 'k'); S.box(0.27, y + 1.1, z, 0.24, 0.24, w * 0.78, 0x6d8a4b, M.FOLIAGE, 'k'); }
}
/** A frame of stone or metal round an opening, as many new houses have it. */
export function frame(S: Shape, z: number, w: number, y: number, h: number, c: number, t = 0.24, d = 0.14) { for (const s of [1, -1]) { S.box(d / 2, y + h / 2, z + s * (w / 2 + t / 2), d, h + t * 2, t, c, CUT, 'k'); S.box(d / 2, y + h / 2 + s * (h / 2 + t / 2), z, d, t, w, c, CUT, 'k'); } }

/** Stairs that turn on a narrow front yard: a landing before the door at `y`, then down along the wall toward `dir` (1 the reader's left). */
export function aside(h: House, z: number, y: number, dir: 1 | -1, o: { w?: number; color?: number; iron?: number; code?: number; run?: number; solid?: number } = {}) {
  const { w = 1.1, color = 0x33363a, iron = IRON, code = 0, run = y * 1.45, solid } = o, p = h.p, S = h.S, a = z - dir * 0.65, b = z + dir * 0.65, e = b + dir * run, x = w / 2 + 0.05, g = p.under(x, e);
  p.floor(0.02, Math.min(a, b), w + 0.05, Math.max(a, b), y, color, code, 0.12); p.stairs(x, y, b, x, g, e, w, color, code); for (const s of [a, b]) S.box(w, y / 2 - 0.1, s, 0.07, y, 0.07, iron, 0, 'tb');
  if (solid !== undefined) { S.quad([w + 0.03, -0.3, b], [w + 0.03, -0.3, e], [w + 0.03, g, e], [w + 0.03, y - 0.1, b], solid, M.BRICK, true); S.box(w / 2, y / 2 - 0.25, z, w, y + 0.1, 1.3, solid, M.BRICK, 'b'); }
  rail(p, [0.04, y, a], [w + 0.02, y, a], 0.95, iron); rail(p, [w + 0.02, y, a], [w + 0.02, y, b], 0.95, iron, { posts: false }); rail(p, [w + 0.02, y, b], [w + 0.02, g + 0.05, e], 0.95, iron); p.block([[0, a], [0, b], [w, b], [w, a]], -0.4, y - 0.2); return h;
}
/** A landing before a raised door with steps to the street, two posts and a small gable: the way up to half of the cottages. */
export function perch(h: House, z: number, y: number, o: { w?: number; d?: number; color?: number; post?: number; roof?: number; iron?: number; run?: number; skirt?: number; code?: number; gable?: boolean } = {}) {
  const { w = 1.6, d = 1.15, color = 0x8d7a63, post = 0xf0eee6, roof = 0x5b5d60, iron = post, run = y * 1.35, skirt = color, code = M.PLANKS, gable = true } = o, a = z + w / 2, b = z - w / 2;
  h.porch(a, b, d, y, { floor: color, skirt, posts: gable ? [a - 0.1, b + 0.1] : [], post, pw: 0.13, h: 2.25, rail: iron, gap: [a - 0.12, b + 0.12] }); if (gable) h.hood(z, w, d, y + 2.5, 0.62, { roof, trim: post, over: 0.14 }); h.steps(d, z, w - 0.3, y, color, { run, rail: iron, code }); return h;
}
/** A small roof on two brackets over a door, or a cloth awning. */
export function hood(S: Shape, T: Shape, z: number, w: number, y: number, d: number, c: number, cloth = false) { if (cloth) { T.quad([0.04, y + 0.7, z + w / 2], [d, y, z + w / 2], [d, y, z - w / 2], [0.04, y + 0.7, z - w / 2], c, M.FABRIC); T.quad([d, y - 0.18, z + w / 2], [d, y - 0.18, z - w / 2], [d, y, z - w / 2], [d, y, z + w / 2], c, M.FABRIC); } else { S.box(d / 2, y + 0.06, z, d, 0.12, w, c, 0, 'k'); for (const s of [1, -1]) S.beam([d * 0.8, y, z + s * (w / 2 - 0.1)], [0.03, y - d * 0.6, z + s * (w / 2 - 0.1)], 0.05, c); } }
export { BARS, CUT, House, IRON, rail, sheet, win, type Place, type Win };
