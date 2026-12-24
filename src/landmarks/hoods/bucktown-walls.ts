import { M } from '../../game/art';
import type { Game } from '../../game/game';
import type { Shape } from '../../world/build/shape';
import { arc, lancet } from '../exteriors/masonry';
import { each, mine } from '../exteriors/facade';
import type { Kit, Place } from '../exteriors/kit';
import { flat, type XZ } from '../exteriors/roofs';
import { IRON, rnd } from '../exteriors/townhouses';

const B = M.BRICK, CUT = M.CONCRETE, ST = M.STONE, BARS = 40; // upright bars of iron, drawn on one sheet
/** Walls whose windows a photograph shows one by one. The book gives brick and height, `bare` takes the windows of the rules away, and this puts others there. */
export interface Front {
  /** Every wall from one end to the other as the reader sees it, one letter a bay: s one window, d two, t three, q four, n a narrow one, `.` plain brick. A number behind says how often it repeats. */
  walls: (string | undefined)[];
  /** Sill of the first storey, from one storey to the next, how many, how high a window is; the last storey may differ. */
  sill: number; storey: number; floors: number; win: number;
  brick: number; trim: number; frame: number; top: number;
  /** Width of one sash, and of the brick or stone between two of them. */
  sash?: number; gap?: number;
  /** Piers between bays: width, how far they stand out, how far over the top of the wall. */
  pier?: [number, number, number];
  /** Heads: a stone lintel, an arch of brick, a stone arch over the last storey only. */
  head?: 'stone' | 'brick' | 'last'; bands?: number[];
  /** Height of a base of rough stone, and whether it has windows. */
  base?: number; low?: boolean; stone?: number;
  /** Small blocks of stone between the heads of the first storey instead of a lintel; round heads for the windows of the basement. */
  ears?: boolean; vaults?: boolean;
  /** Bars in a sash, across and down. */
  bars?: [number, number];
  /** Leave out windows: wall, storey (-1 the basement), place along the wall in metres from its middle toward +z, how wide. */
  not?: [number, number, number, number][];
}
const UNIT: Record<string, number> = { s: 2.6, n: 1.9, d: 4, t: 5.4, q: 6.8, '.': 1.6 }, COUNT: Record<string, number> = { s: 1, n: 1, d: 2, t: 3, q: 4 };
const spell = (t: string) => t.replace(/([a-z.])(\d+)/g, (_, c: string, n: string) => c.repeat(+n));

export function strip(g: Game, ring: XZ[]) { g.world.clearing(ring.map(([x, z], i) => { const a = ring[(i + ring.length - 1) % ring.length], b = ring[(i + 1) % ring.length], u = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(u[0], u[1]) || 1; return [x + (u[1] / l) * -0.6, z + (u[0] / l) * 0.6]; }), { trees: false, furniture: false, cars: false, bare: true, doors: true }); }

/** Glass with its frame and bars as flat strips. From afar the strips are left out first and dark glass stays. */
function lights(S: Shape, x: number, y: number, z: number, w: number, h: number, cols: number, rows: number, frame: number, on: boolean) {
  const q = (a: number, b: number, c: number, d: number, e: number, color: number, m = 0) => S.quad([x + e, c, b], [x + e, c, a], [x + e, d, a], [x + e, d, b], color, m), r = w / 2; q(z - r, z + r, y, y + h, 0.025, 0x2c353b, on ? M.WINDOW : M.GLASS);
  for (let i = 0; i <= cols; i++) { const u = z - r + (w * i) / cols, e = i % cols ? 0.075 : 0.05; q(u - e, u + e, y, y + h, 0.05, frame); } for (let i = 1; i < rows; i++) { const v = y + (h * i) / rows; q(z - r, z + r, v - 0.045, v + 0.045, 0.055, frame); }
}
/** An arch of brick over a window: a low curve, `w` wide. */
function low(S: Shape, y: number, z: number, w: number, color: number, code: number) { const r = w * 0.72, a = Math.acos(w / 2 / r); arc(S, 0, y - Math.sin(a) * r, z, r, r + 0.34, 0.07, color, code, a, Math.PI - a, 6); }

export function fronts(k: Kit, ring: XZ[], y: number, o: Front, more?: (S: Shape, l: number, i: number, p: Place) => void) {
  const c = ring[0], p = k.at(c[0], c[1], 0, y), R = mine(p, ring), { sash = 1.05, gap = 0.16, head = 'stone', bands = [], base = 0, low: cellar = false, stone = o.trim, bars = [1, 2], not = [], ears = false, vaults = false } = o;
  // The survey has some parts of these houses lower than they are: what is missing is filled up, a finger behind the mapped walls.
  flat(p.draw, R, o.top - 0.3, 0x8f8b82, CUT); p.block(R, -0.5, o.top - 0.3);
  each(p, R, (S, l, i) => {
    S.quad([-0.03, 0, l / 2], [-0.03, 0, -l / 2], [-0.03, o.top, -l / 2], [-0.03, o.top, l / 2], o.brick, B, true);
    const t = o.walls[i % o.walls.length]; if (l < 1.2) return;
    const lit = (n: number) => rnd(n * 7.3 + i * 3.1 + c[0]) > 0.62;
    if (base) { S.quad([0.07, -1, l / 2 + 0.07], [0.07, -1, -l / 2 - 0.07], [0.07, base, -l / 2 - 0.07], [0.07, base, l / 2 + 0.07], stone, ST); S.box(0.1, base + 0.06, 0, 0.2, 0.24, l + 0.2, o.trim, CUT, 'k'); }
    for (const b of bands) S.box(0.06, b, 0, 0.12, 0.26, l + 0.12, o.trim, CUT, 'kb');
    S.box(0.02, o.top + 0.05, 0, 0.44, 0.22, l + 0.3, o.trim, CUT);
    if (t) {
      const cs = [...spell(t)], sum = cs.reduce((a, q) => a + UNIT[q], 0), e = l / sum; let u = l / 2; // the reader's left is +z
      cs.forEach((q, j) => {
        const w = UNIT[q] * e, z = u - w / 2, n = COUNT[q] ?? 0; u -= w;
        if (o.pier && j && !(q === '.' && cs[j - 1] === '.')) { const [pw, pd, up] = o.pier, h = o.top + up; S.box(pd / 2, (base + h) / 2, z + w / 2, pd, h - base, pw, o.brick, B, 'kbt'); S.box(pd / 2, h + 0.1, z + w / 2, pd + 0.2, 0.24, pw + 0.16, o.trim, CUT, 'kb'); }
        if (!n) return;
        const s = Math.min(sash, (w - 0.7 - gap * (n - 1)) / n), W = s * n + gap * (n - 1);
        for (let f = cellar && base > 1.2 ? -1 : 0; f < o.floors; f++) {
          if (not.some(([a, b, m, r]) => a === i && b === f && Math.abs(m - z) < (W + r) / 2)) continue;
          const v = f < 0 ? base - (vaults ? 0.75 : 1.05) : o.sill + o.storey * f, h = f < 0 ? 0.8 : o.win, last = f === o.floors - 1, curve = f >= 0 && (head === 'brick' || head === 'last' && last && n > 1);
          if (f < 0 && vaults) { for (let m = 0; m < n; m++) lancet(S, 0.02, v, z + W / 2 - s / 2 - m * (s + gap), s * 0.86, 1.75, { trim: o.trim, ring: 0.17, d: 0, n: 5, lead: 0, sill: 0 }); continue; }
          const x = f < 0 ? 0.07 : 0, one = gap >= 0.3;
          if (one) for (let m = 0; m < n; m++) lights(S, x, v, z + W / 2 - s / 2 - m * (s + gap), s, h, bars[0], f < 0 ? 1 : bars[1], o.frame, lit(j * 5 + f * 11)); else lights(S, x, v, z, W, h, n * bars[0], f < 0 ? 1 : bars[1], o.frame, lit(j * 5 + f * 11));
          S.box(x + 0.08, v - 0.09, z, 0.18, 0.18, W + 0.3, o.trim, CUT, 'kblr'); if (f < 0) continue;
          if (curve && head === 'brick') for (let m = 0; m < n; m++) low(S, v + h + 0.02, z + W / 2 - s / 2 - m * (s + gap), s + 0.1, 0x6e3b2e, B); else if (curve) low(S, v + h, z, W + 0.3, o.trim, CUT); else if (ears && !f) { for (let m = 0; m <= n; m++) S.box(0.05, v + h + 0.02, z + W / 2 + gap / 2 - m * (s + gap), 0.1, 0.5, Math.min(0.42, gap * 0.8), o.trim, CUT, 'k'); } else S.box(0.05, v + h + 0.13, z, 0.1, 0.26, W + 0.3, o.trim, CUT, 'ktlr');
        }
      });
    }
    more?.(S, l, i, p);
  });
  p.frame(); return p;
}

/** Iron fence along a line of the world, with an opening of `[from, to]` metres wherever one goes in. Posts every 2.4 m, thin bars between. `foot` is a low wall of stone under it. */
export function railing(k: Kit, line: XZ[], gaps: [number, number][] = [], o: { h?: number; foot?: number; color?: number; posts?: number } = {}) {
  const { h = 1.25, foot = 0, color = IRON, posts } = o, p = k.at(line[0][0], line[0][1]), S = p.draw, T = p.thin; let at = 0;
  for (let i = 0; i + 1 < line.length; i++) {
    const [ax, , az] = p.local(line[i][0], 0, line[i][1]), [bx, , bz] = p.local(line[i + 1][0], 0, line[i + 1][1]), l = Math.hypot(bx - ax, bz - az), P = (d: number, u: number) => { const x = ax + ((bx - ax) * d) / l, z = az + ((bz - az) * d) / l; return [x, p.under(x, z) + u, z]; };
    let from = 0; const cut = gaps.map(([a, b]) => [a - at, b - at]).filter(([a, b]) => b > 0 && a < l).sort((a, b) => a[0] - b[0]);
    for (const [a, b] of [...cut, [l, l]]) {
      const to = Math.max(from, Math.min(l, a)), L = to - from; if (L > 0.4) {
        const n = Math.max(1, Math.round(L / 2.4));
        for (let j = 0; j <= n; j++) { const q = P(from + (L * j) / n, 0); if (posts !== undefined && (j === 0 || j === n || j % 2 === 0)) { S.box(q[0], q[1] + (foot + h) / 2, q[2], 0.42, foot + h + 0.2, 0.42, posts, CUT, 'b'); S.box(q[0], q[1] + foot + h + 0.14, q[2], 0.56, 0.16, 0.56, posts, CUT, 'b'); } else S.box(q[0], q[1] + foot + h / 2, q[2], 0.07, h + 0.12, 0.07, color, 0, 'b'); }
        for (let j = 0; j < n; j++) {
          const d0 = from + (L * j) / n, d1 = from + (L * (j + 1)) / n, q0 = P(d0, foot), q1 = P(d1, foot);
          for (const u of [0.12, h - 0.14]) S.beam([q0[0], q0[1] + u, q0[2]], [q1[0], q1[1] + u, q1[2]], 0.035, color);
          if (foot) S.beam([q0[0], q0[1] - foot / 2, q0[2]], [q1[0], q1[1] - foot / 2, q1[2]], foot, posts ?? 0xbdb4a2, CUT);
T.quad([q0[0], q0[1] + 0.05, q0[2]], [q1[0], q1[1] + 0.05, q1[2]], [q1[0], q1[1] + h, q1[2]], [q0[0], q0[1] + h, q0[2]], color, BARS);
          p.fence(q0[0], q0[2], q1[0], q1[2], Math.min(q0[1], q1[1]) - foot - 0.2, Math.max(q0[1], q1[1]) + h);
        }
      }
      from = Math.max(from, b);
    }
    at += l;
  }
}
/** Pole with a flag that hangs in light wind; `h` metres high. */
export function pole(k: Kit, x: number, z: number, h = 8) {
  const p = k.at(x, z), D = p.draw; D.cyl(0, 0, -0.1, 0.35, 0.3, 0.26, 10, 0xb9b3a4, CUT); D.cyl(0, 0, 0.3, h, 0.075, 0.045, 8, 0xc9cdd0, M.GLOSS); D.ball(0, h + 0.08, 0, 0.11, 0.11, 0.11, 8, 0xc9a24a, M.GLOSS); p.post(0, 0, 0.12, 0, h);
  flag(p.thin, 0.06, h - 0.25, 0, 2.3, 1.3);
}
/** The flag itself, with waves in it: 13 stripes and a blue field. It hangs from (x, y) and blows toward +x. */
export function flag(T: Shape, x: number, y: number, z: number, w: number, h: number) {
  const n = 6, P = (i: number, v: number) => [x + (w * i) / n, y - h * v - (i / n) ** 1.6 * 0.22, z + Math.sin(i * 1.15) * 0.09 * (i / 2)];
  for (let i = 0; i < n; i++) for (let j = 0; j < 7; j++) { const blue = i < 2.4 && j < 4; T.quad(P(i, (j + 1) / 7), P(i + 1, (j + 1) / 7), P(i + 1, j / 7), P(i, j / 7), blue ? 0x2f3a63 : j % 2 ? 0xeee8dc : 0xb23a3a, M.FABRIC); }
}
