import { M } from '../../game/art';
import type { Game } from '../../game/game';
import type { Shape } from '../../world/build/shape';
import { clear, type Place } from './kit';
import { flat, walls, type XZ } from './roofs';

/** A mapped building that is drawn by hand from its outline: walls, base, cornice and rows of windows on every side. */

/** World outline into the frame of a place, in the order that puts the outside on the right-hand side of every edge. */
export function own(p: Place, ring: XZ[]): XZ[] {
  let a = 0; ring.forEach(([x, z], i) => { const [u, v] = ring[(i + 1) % ring.length]; a += x * v - u * z; });
  return (a > 0 ? [...ring].reverse() : ring).map(([x, z]) => { const [u, , v] = p.local(x, 0, z); return [u, v]; });
}
/** Turn the drawing frame to the middle of every edge in turn: +x points out of the wall, `l` is its length. */
export function along(p: Place, R: XZ[], f: (l: number, i: number) => void, y = 0) { R.forEach((a, i) => { const b = R[(i + 1) % R.length]; p.frame((a[0] + b[0]) / 2, y, (a[1] + b[1]) / 2, Math.atan2(-(b[0] - a[0]), -(b[1] - a[1]))); f(Math.hypot(b[0] - a[0], b[1] - a[1]), i); }); p.frame(); }

export interface Pane { w: number; h: number; trim: number; /** Panes across and down. */ grid?: [number, number]; arch?: boolean; /** Stone above and below. */ lintel?: number; key?: boolean; glass?: number; on?: boolean; frame?: number }
/** Window facing +x with its sill at y: glass, frame and bars, a stone sill and lintel, or a round top. */
export function pane(D: Shape, x: number, y: number, z: number, o: Pane) {
  const { w, h, trim, grid = [2, 2], arch, lintel = trim, key, glass = 0x2b343b, on = false, frame = trim } = o, r = w / 2, foot = arch ? h - r : h, code = on ? M.WINDOW : M.GLASS, X = x + 0.02;
  D.quad([X, y, z + r], [X, y, z - r], [X, y + foot, z - r], [X, y + foot, z + r], glass, code);
  D.box(x + 0.08, y - 0.09, z, 0.18, 0.18, w + 0.4, lintel, 0, 'k');
  for (const s of [1, -1]) D.box(x + 0.035, y + foot / 2, z + s * r, 0.09, foot, 0.1, frame, 0, 'ktb');
  if (arch) {
    const N = 6; for (let i = 0; i < N; i++) { const a = (Math.PI * i) / N, b = (Math.PI * (i + 1)) / N, q = (t: number, e: number, u: number) => [u, y + foot + Math.sin(t) * e, z + Math.cos(t) * e]; D.quad(q(a, 0, X), q(b, 0, X), q(b, r, X), q(a, r, X), glass, code, true); D.quad(q(b, r - 0.04, x + 0.09), q(b, r + 0.2, x + 0.09), q(a, r + 0.2, x + 0.09), q(a, r - 0.04, x + 0.09), lintel); D.quad(q(b, r + 0.2, x + 0.09), q(b, r + 0.2, x), q(a, r + 0.2, x), q(a, r + 0.2, x + 0.09), lintel); }
  } else D.box(x + 0.06, y + h + 0.12, z, 0.14, 0.26, w + 0.3, lintel, 0, 'k');
  if (key) D.box(x + 0.09, y + h + 0.16, z, 0.2, 0.42, 0.24, lintel, 0, 'k');
  for (let i = 1; i < grid[0]; i++) { const u = z - r + (w * i) / grid[0]; D.quad([x + 0.045, y, u + 0.025], [x + 0.045, y, u - 0.025], [x + 0.045, y + foot, u - 0.025], [x + 0.045, y + foot, u + 0.025], frame); }
  for (let i = 1; i < grid[1] + (arch ? 1 : 0); i++) { const v = y + (foot * i) / grid[1], t = !arch && i * 2 === grid[1] ? 0.05 : 0.025; D.quad([x + 0.05, v - t, z + r], [x + 0.05, v - t, z - r], [x + 0.05, v + t, z - r], [x + 0.05, v + t, z + r], frame); }
}

export interface Row extends Pane { y: number; /** Metres from one window to the next. */ step: number; /** Edges without this row. */ off?: number[]; /** Only on these edges. */ only?: number[]; min?: number }
export interface Skin {
  /** Height of the walls. */ h: number; wall: number; code?: number; base?: [number, number, number?]; rows?: Row[];
  /** Bands round the building: bottom, height, how far out, colour. */ bands?: [number, number, number, number][];
  /** Stones at the corners. */ quoins?: number; /** Flat roof. */ roof?: number; /** Edges that stay bare. */ bare?: number[]; foot?: number;
}
/** Everything on the walls of an outline, and the block people bump into. */
export function skin(p: Place, R: XZ[], o: Skin) {
  const D = p.draw, { h, code = M.BRICK, foot = -1.2 } = o, n = R.length;
  walls(D, R, foot, h, o.wall, code); if (o.roof !== undefined) flat(D, R, h - 0.02, o.roof); p.block(R, foot, h);
  // Which corners stick out: bands run on round those.
  const cv = R.map((q, i) => { const a = R[(i + n - 1) % n], b = R[(i + 1) % n]; return (q[0] - a[0]) * (b[1] - q[1]) - (q[1] - a[1]) * (b[0] - q[0]) < 0; });
  along(p, R, (l, i) => {
    if (l < 0.3 || o.bare?.includes(i)) return;
    const j = (i + 1) % n, band = (y: number, t: number, d: number, c: number, m = 0) => { const a = cv[i] ? d : 0, b = cv[j] ? d : 0; D.box(d / 2, y + t / 2, (a - b) / 2, d, t, l + a + b, c, m, 'k'); };
    if (o.base) { const [t, c, d = 0.14] = o.base; band(foot, t - foot, d, c, M.CONCRETE); }
    for (const [y, t, d, c] of o.bands ?? []) band(y, t, d, c, t > 0.3 ? M.CONCRETE : 0);
    if (o.quoins !== undefined && l > 2) for (const s of [1, -1]) if (cv[s > 0 ? i : j]) for (let k = 0, y = (o.base?.[0] ?? 0) + 0.3; y < h - 1.4; k++, y += 0.62) D.box(0.035, y, s * (l / 2 - (k % 2 ? 0.26 : 0.4)), 0.09, 0.5, (k % 2 ? 0.52 : 0.8) + 0.08, o.quoins, 0, 'k');
    (o.rows ?? []).forEach((w, e) => {
      if (w.off?.includes(i) || (w.only && !w.only.includes(i)) || l < (w.min ?? w.w + 1)) return;
      const m = Math.max(1, Math.floor((l - 0.7) / w.step)); for (let k = 0; k < m; k++) pane(D, 0, w.y, -l / 2 + (l * (k + 0.5)) / m, { ...w, on: w.on || (k * 7 + i * 3 + e * 5) % 11 < 3 });
    });
  });
}

/** Balusters and a rail between short posts, along the edges of a flat roof. */
export function balustrade(p: Place, R: XZ[], y: number, h: number, stone: number, skip: number[] = []) {
  const D = p.draw;
  along(p, R, (l, i) => {
    if (l < 0.6 || skip.includes(i)) return;
    D.box(-0.12, y + 0.08, 0, 0.36, 0.16, l + 0.2, stone); D.box(-0.12, y + h - 0.08, 0, 0.4, 0.16, l + 0.2, stone);
    const m = Math.max(1, Math.round(l / 4)); for (let k = 0; k <= m; k++) D.box(-0.12, y + h / 2, -l / 2 + (l * k) / m, 0.46, h, 0.5, stone, 0, 'b');
    const q = Math.max(1, Math.round(l / 0.5)); for (let k = 0; k < q; k++) D.box(-0.12, y + h / 2, -l / 2 + (l * (k + 0.5)) / q, 0.14, h - 0.3, 0.16, stone, 0, 'tb');
  });
}

/** Take the mapped building off the map (`at`: the average of its corners; `r` reaches into the chunk that holds it), with its doors and the trees that the survey saw in its walls. */
export function vacate(g: Game, ring: XZ[], at?: XZ, r = 4) {
  const X = ring.map((q) => q[0]), Z = ring.map((q) => q[1]), c: XZ = at ?? [(Math.min(...X) + Math.max(...X)) / 2, (Math.min(...Z) + Math.max(...Z)) / 2];
  clear(g, c[0], c[1], r, { trees: false, furniture: false, buildings: true });
  g.world.clearing(ring.map(([x, z]) => { const l = Math.hypot(x - c[0], z - c[1]) || 1; return [x + ((x - c[0]) / l) * 1.6, z + ((z - c[1]) / l) * 1.6]; }), { furniture: false, cars: false, doors: true });
}
