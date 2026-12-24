import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import type { Draw, Place } from './kit';
import type { XZ } from './roofs';

/** A hole in a wall that faces +x, from z0 to z1 and y0 to y1, `deep` metres back to what fills it. */
export interface Hole { z0: number; z1: number; y0: number; y1: number; deep?: number }
/** The same by its middle and width. */
export const hole = (z: number, w: number, y0: number, y1: number, deep?: number): Hole => ({ z0: z - w / 2, z1: z + w / 2, y0, y1, deep });

/** A wall that faces +x, from z0 to z1 and y0 to y1, with real holes in it and the four sides of each. Nothing is drawn behind them. */
export function pierced(D: Shape, x: number, z0: number, z1: number, y0: number, y1: number, holes: Hole[], c: number, code = 0, o: { deep?: number; side?: number; sideCode?: number } = {}) {
  const { deep = 0.3, side = c, sideCode = code } = o, cuts = [...new Set([z0, z1, ...holes.flatMap((h) => [h.z0, h.z1])])].filter((z) => z >= z0 && z <= z1).sort((a, b) => a - b);
  const put = (a: number, b: number, v: number[]) => { for (let i = 0; i < v.length; i += 2) if (v[i + 1] - v[i] > 1e-3) D.quad([x, v[i], b], [x, v[i], a], [x, v[i + 1], a], [x, v[i + 1], b], c, code); };
  let from = z0, was: number[] | null = null;
  for (let i = 0; i + 1 < cuts.length; i++) {
    const m = (cuts[i] + cuts[i + 1]) / 2, v = [y0]; for (const h of holes.filter((q) => q.z0 < m && q.z1 > m).sort((a, b) => a.y0 - b.y0)) v.push(Math.max(h.y0, y0), Math.min(h.y1, y1)); v.push(y1);
    if (was && (was.length !== v.length || was.some((q, j) => q !== v[j]))) { put(from, cuts[i], was); from = cuts[i]; }
    was = v;
  }
  if (was) put(from, z1, was);
  for (const h of holes) {
    const X = x - (h.deep ?? deep); D.quad([x, h.y0, h.z0], [X, h.y0, h.z0], [X, h.y1, h.z0], [x, h.y1, h.z0], side, sideCode); D.quad([X, h.y0, h.z1], [x, h.y0, h.z1], [x, h.y1, h.z1], [X, h.y1, h.z1], side, sideCode);
    D.quad([X, h.y1, h.z0], [x, h.y1, h.z0], [x, h.y1, h.z1], [X, h.y1, h.z1], side, sideCode); if (h.y0 > y0) D.quad([X, h.y0, h.z1], [x, h.y0, h.z1], [x, h.y0, h.z0], [X, h.y0, h.z0], side, sideCode);
  }
}

/** Glass in such a hole, with a frame `t` wide and bars. More than six metres up, where nobody comes near, the bars are flat. `cols` and `rows` say where the bars stand, as shares of the width from the reader's left and of the height from the sill. `blind` is how far a pale shade is drawn down. */
export function glazed(D: Shape, x: number, h: Hole, o: { frame?: number; glass?: number; on?: boolean; cols?: number[]; rows?: number[]; t?: number; blind?: number; shade?: number; hopper?: boolean } = {}) {
  const { frame = 0x24272a, glass = 0x33424d, on = false, cols = [], rows = [], t = 0.07, blind = 0, shade = 0xd9ddd8, hopper = false } = o, X = x - (h.deep ?? 0.3), w = h.z1 - h.z0, H = h.y1 - h.y0, m = (h.z0 + h.z1) / 2, high = h.y0 > 6, F = X + (high ? 0.01 : 0.04), up = high ? 'ktblr' : 'ktb', across = high ? 'ktblr' : 'klr';
  D.quad([X, h.y0, h.z1], [X, h.y0, h.z0], [X, h.y1, h.z0], [X, h.y1, h.z1], glass, on ? M.WINDOW : M.GLASS);
  if (blind) D.quad([X + 0.012, h.y1 - H * blind, h.z1], [X + 0.012, h.y1 - H * blind, h.z0], [X + 0.012, h.y1, h.z0], [X + 0.012, h.y1, h.z1], shade, on ? M.WINDOW : 0);
  for (const e of [1, -1]) D.box(F, h.y0 + H / 2, m + (e * (w - t)) / 2, 0.08, H, t, frame, 0, high ? up : e > 0 ? 'ktbr' : 'ktbl'); for (const y of [h.y0 + t / 2, h.y1 - t / 2]) D.box(F, y, m, 0.08, t, w, frame, 0, across);
  for (const q of cols) D.box(F, h.y0 + H / 2, h.z1 - w * q, 0.08, H, t, frame, 0, up); for (const q of rows) D.box(F, h.y0 + H * q, m, 0.08, t, w, frame, 0, across);
  if (hopper && cols.length > 1) { const a = h.z1 - w * cols[0], b = h.z1 - w * cols[1]; D.box(F, h.y0 + H * 0.26, (a + b) / 2, 0.1, t * 1.3, a - b, frame, 0, across); for (const e of [a - t * 0.8, b + t * 0.8]) D.box(F + 0.01, h.y0 + H * 0.13, e, 0.09, H * 0.26, t * 0.8, frame, 0, up); }
}

/** A little ball of eight faces, for bulbs, buds, berries and eyes. */
export function bead(D: Shape, x: number, y: number, z: number, rx: number, ry: number, rz: number, c: number, code = 0) {
  const v = D.v; for (const [a, b, e] of [[0, 1, 0], [0, -1, 0], [1, 0, 0], [0, 0, 1], [-1, 0, 0], [0, 0, -1]]) D.put(x + a * rx, y + b * ry, z + e * rz, a, b, e, c, code);
  for (let i = 0; i < 4; i++) { const p = v + 2 + i, q = v + 2 + ((i + 1) % 4); D.idx.push(v, q, p, v + 1, p, q); }
}

/** One wall of a place, from corner a to corner b the way a reader outside sees them from left to right. It has a frame of its own: +x out of the wall, z from its middle to the reader's left. */
export function face(p: Place, a: XZ, b: XZ) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), t = Math.atan2(-(b[0] - a[0]), -(b[1] - a[1])), mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2, c = Math.cos(t), s = Math.sin(t), to = (x: number, z: number): XZ => [mx + c * x + s * z, mz - s * x + c * z];
  return {
    l, h: l / 2, t, to,
    /** Draw in the frame of this wall from here on, or in one moved and turned from it. */
    go(x = 0, y = 0, z = 0, turn = 0) { const [X, Z] = to(x, z); p.frame(X, y, Z, t + turn); return p.draw; },
    board(w: number, h: number, draw: Draw, x: number, y: number, z: number, o: Parameters<Place['board']>[6] = {}) { const [X, Z] = to(x, z); p.board(w, h, draw, X, y, Z, { ...o, a: t + (o.a ?? 0) }); },
    block(x0: number, x1: number, z0: number, z1: number, y0: number, y1: number) { p.block([to(x0, z0), to(x1, z0), to(x1, z1), to(x0, z1)], y0, y1); },
    /** The same spot as a pool of light. */
    pool(x: number, y: number, z: number, w: number, h: number, o: { c?: number; up?: boolean; round?: boolean } = {}) { const [X, Z] = to(x, z); return { x: X, y, z: Z, w, h, a: t, ...o }; },
  };
}
export type Face = ReturnType<typeof face>;
