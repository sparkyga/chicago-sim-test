import { M } from '../../../game/art';
import type { Shape } from '../../../world/build/shape';
import { SERIF, write, type Draw, type Place } from '../../exteriors/kit';
import type { ZY } from '../../exteriors/masonry';

/** What the ready-made pieces share: colours, arches, doors, cut letters. All of it is drawn on a wall that faces +x: y up, z along it, the reader's right is -z. */
export const B = M.BRICK, ST = M.STONE, CUT = M.CONCRETE, G = M.GLOSS, Q = Math.PI / 2, TAU = Math.PI * 2;
/** Limestone, cream terra cotta, red and yellow brick, slate, copper gone green, black iron. */
export const SAND = 0xd6cbb2, CREAM = 0xe3d9c0, RED = 0x9a5543, BUFF = 0xc2a677, SLATE = 0x59636b, GREEN = 0x7fa893, IRON = 0x24282a, PALE = 0xb9b4a8;
export const rnd = (n: number) => { const v = Math.sin(n * 12.9898 + 4.1) * 43758.5453; return v - Math.floor(v); };

export type Arch = 'flat' | 'round' | 'pointed' | 'tudor';
/** How far the crown is over the springing, as a share of the width. */
export const RISE = { flat: 0, round: 0.5, pointed: 0.866, tudor: 0.3 } as const;
/** The line of an arch `w` wide that springs at `y`, from its foot at +z over the top to the one at -z. */
export function bow(kind: Arch, z: number, w: number, y: number, n = 8): ZY[] {
  const r = w / 2; if (kind === 'flat') return [[z + r, y], [z - r, y]];
  return Array.from({ length: n + 1 }, (_, i): ZY => {
    const f = i / n, s = f < 0.5 ? 1 : -1, g = f < 0.5 ? f * 2 : (1 - f) * 2; // g: from a foot to the crown
    if (kind === 'round') return [z + Math.cos(f * Math.PI) * r, y + Math.sin(f * Math.PI) * r];
    if (kind === 'pointed') { const a = (g * Math.PI) / 3; return [z + s * (w * Math.cos(a) - r), y + w * Math.sin(a)]; }
    const u = Math.cos(g * Q); return [z + s * u * r, y + w * RISE.tudor * (0.3 * (1 - u) + 0.7 * Math.sqrt(1 - u ** 4))];
  });
}
const V = (x: number, [z, y]: ZY) => [x, y, z];
/** Wall from z0 to z1 and y0 to y1 with an arched opening down to `sill`, its jambs `deep`. */
export function pierced(D: Shape, x: number, z0: number, z1: number, y0: number, y1: number, line: ZY[], sill: number, deep: number, color: number, code: number, jamb = color) {
  const a = line[0], b = line[line.length - 1], f = (p: ZY, q: ZY, r: ZY, s: ZY) => D.quad(V(x, p), V(x, q), V(x, r), V(x, s), color, code), g = (p: ZY, q: ZY) => D.quad(V(x, p), V(x - deep, p), V(x - deep, q), V(x, q), jamb);
  if (b[0] > z0 + 0.01) f([b[0], y0], [z0, y0], [z0, y1], [b[0], y1]); if (z1 > a[0] + 0.01) f([z1, y0], [a[0], y0], [a[0], y1], [z1, y1]); if (sill > y0 + 0.01) f([a[0], y0], [b[0], y0], [b[0], sill], [a[0], sill]);
  for (let i = 0; i + 1 < line.length; i++) { f(line[i], line[i + 1], [line[i + 1][0], y1], [line[i][0], y1]); g(line[i], line[i + 1]); } g([a[0], sill], a); g(b, [b[0], sill]);
}
/** Moulding round an opening, `t` wide and `d` proud, from `foot` up and over. `thin` leaves out the edge nobody sees from the street. */
export function moulding(D: Shape, x: number, kind: Arch, z: number, w: number, foot: number, spring: number, t: number, d: number, color: number, n = 8, thin = false) {
  for (const s of [1, -1]) D.box(x + d / 2, (foot + spring) / 2, z + s * (w / 2 + t / 2), d, spring - foot, t, color, 0, 'ktb');
  if (kind === 'flat') { D.box(x + d / 2, spring + t / 2, z, d, t, w + t * 2, color, 0, 'k'); return; }
  const a = bow(kind, z, w, spring, n), b = bow(kind, z, w + t * 2, spring, n); for (let i = 0; i < n; i++) { D.quad(V(x + d, a[i]), V(x + d, b[i]), V(x + d, b[i + 1]), V(x + d, a[i + 1]), color); if (!thin) D.quad(V(x, b[i]), V(x, b[i + 1]), V(x + d, b[i + 1]), V(x + d, b[i]), color); }
}
/** Glass or louvers that fill an opening. */
export function filled(D: Shape, x: number, line: ZY[], sill: number, color: number, code: number) {
  const n = line.length - 1; D.quad(V(x, [line[0][0], sill]), V(x, [line[n][0], sill]), V(x, line[n]), V(x, line[0]), color, code);
  for (let i = 0, j = n; j - i > 1; i++, j--) D.quad(V(x, line[i]), V(x, line[j]), V(x, line[j - 1]), V(x, line[i + 1]), color, code);
}
/** Two leaves with panes in their upper half, `h` high. */
export function leaves(D: Shape, x: number, z: number, w: number, y: number, h: number, color: number, lit = true) {
  const f = (e: number, a: number, b: number, lo: number, hi: number, c: number, m = 0) => D.quad([x + e, y + lo, z + b], [x + e, y + lo, z + a], [x + e, y + hi, z + a], [x + e, y + hi, z + b], c, m), r = w / 2;
  f(0, -r, r, 0, h, color, M.BOARDS); f(0.03, -0.02, 0.02, 0, h, 0x1d1b19);
  for (const s of [1, -1]) { const [a, b] = s > 0 ? [w * 0.09, r - w * 0.07] : [w * 0.07 - r, -w * 0.09]; f(0.02, a, b, h * 0.46, h * 0.92, 0x2c353b, lit ? M.WINDOW : M.GLASS); D.box(x + 0.05, y + h * 0.42, z + s * w * 0.045, 0.06, 0.3, 0.05, 0xb9a066, G, 'kbt'); }
}
/** Letters cut into stone: a dark hollow with a light lower edge, on an empty ground. Several lines with \n. */
export const carved = (t: string, ink = '#4d463a', edge = '#f6efdd', font = SERIF): Draw => (c, W, H) => {
  c.clearRect(0, 0, W, H); const l = t.split('\n'), h = H / l.length, e = Math.max(1, h * 0.035);
  l.forEach((s, i) => { if (edge) write(c, s, W / 2 + e, h * (i + 0.5) + e, W * 0.97, h * 0.78, edge, { font, weight: 700 }); write(c, s, W / 2, h * (i + 0.5), W * 0.97, h * 0.78, ink, { font, weight: 700 }); });
};
/** Pixels per metre for a sign of this width: sharp enough close by, never more than a street sign of the game has. */
export const fine = (w: number) => Math.min(110, 560 / w);
/** Letters of a name, `h` high, as wide as they get but not wider than `max`. */
export const wide = (t: string, h: number, max = 99) => Math.min(max, Math.max(...t.split('\n').map((s) => s.length)) * h * 0.74);
export const letters = (p: Place, t: string, x: number, y: number, z: number, w: number, h: number, ink?: string, edge?: string, font?: string) => p.board(w, h, carved(t, ink, edge, font), x, y, z, { on: true, cut: true, px: fine(w), key: `cut:${t}:${w.toFixed(1)}:${h.toFixed(2)}:${ink ?? ''}` });
