import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { dentils } from '../exteriors/facades';
import { box, SERIF, write, type Draw, type Kit, type Place } from '../exteriors/kit';
import { arc, fan, knob, run, strip, type ZY } from '../exteriors/masonry';
import type { XZ } from '../exteriors/roofs';

/** Pieces for the fronts of old streets of shops: pieces of wall, parapets, gables, flat arches, bays of pressed metal. Frame of a front: +x out of the wall, y from the sidewalk, the reader's right is -z. */
const CUT = M.CONCRETE, GLASS = 0x2d373e;

/** A front between two corners of the map. `top` is the height above the lake at which its walls end; the last number is how high that is over the sidewalk. */
export const front = (k: Kit, w: [number, number, number, number], top: number): [Place, Shape, number, number] => { const p = k.wall(...w); return [p, p.draw, Math.hypot(w[2] - w[0], w[3] - w[1]), top + 0.55 - p.y]; };
/** Upright piece of wall in front of the old one, from z0 to z1 and y0 to y1. */
export const slab = (D: Shape, z0: number, z1: number, y0: number, y1: number, d: number, color: number, code: number = CUT) => D.box(d / 2, (y0 + y1) / 2, (z0 + z1) / 2, d, y1 - y0, Math.abs(z1 - z0), color, code, 'k');
/** Parapet whose top follows a line of [z, y] points from the reader's right to the left, with a coping. */
export function crown(D: Shape, x0: number, x1: number, y0: number, pts: ZY[], color: number, code: number = CUT, cap = color) {
  for (let i = 0; i + 1 < pts.length; i++) {
    const [a, b] = [pts[i], pts[i + 1]]; if (b[0] - a[0] < 0.001) continue;
    D.quad([x1, y0, b[0]], [x1, y0, a[0]], [x1, a[1], a[0]], [x1, b[1], b[0]], color, code); D.quad([x0, y0, a[0]], [x0, y0, b[0]], [x0, b[1], b[0]], [x0, a[1], a[0]], color, code);
  }
  const [r, l] = [pts[0], pts[pts.length - 1]]; D.quad([x1, y0, r[0]], [x0, y0, r[0]], [x0, r[1], r[0]], [x1, r[1], r[0]], color, code); D.quad([x0, y0, l[0]], [x1, y0, l[0]], [x1, l[1], l[0]], [x0, l[1], l[0]], color, code);
  run(D, x0 - 0.05, pts.map(([z, y]): ZY => [z, y + 0.1]), 0.18, x1 - x0 + 0.17, cap);
}
/** Points of a low arch from z0 to z1 that rises from y to y + h. */
export const bow = (z0: number, z1: number, y: number, h: number, n = 10): ZY[] => Array.from({ length: n + 1 }, (_, i) => { const f = (i / n) * 2 - 1; return [z0 + ((z1 - z0) * i) / n, y + h * (1 - f * f)]; });
/** Gable of brick or stone on top of a front or before it, with a coping on both slopes. */
export function gable(D: Shape, z: number, w: number, y0: number, h: number, x0: number, x1: number, color: number, code: number, cap: number) {
  D.tri([x1, y0, z + w / 2], [x1, y0, z - w / 2], [x1, y0 + h, z], color, code); D.tri([x0, y0, z - w / 2], [x0, y0, z + w / 2], [x0, y0 + h, z], color, code);
  run(D, x0 - 0.05, [[z - w / 2 - 0.1, y0 - 0.02], [z, y0 + h + 0.14], [z + w / 2 + 0.1, y0 - 0.02]], 0.2, x1 - x0 + 0.17, cap);
}
/** Window under a flat arch: glass with bars, and a stone band around its head. */
export function low(D: Shape, x: number, z: number, w: number, y0: number, spring: number, rise: number, o: { trim: number; frame: number; cols?: number; band?: number }) {
  const { trim, frame, cols = 3, band = 0.3 } = o, R = (w * w * 0.25 + rise * rise) / (2 * rise), c = spring + rise - R, a0 = Math.asin((spring - c) / R), n = 8;
  fan(D, [[x + 0.02, y0, z + w / 2], [x + 0.02, y0, z - w / 2], ...Array.from({ length: n + 1 }, (_, i) => { const a = Math.PI - a0 - ((Math.PI - 2 * a0) * i) / n; return [x + 0.02, c + Math.sin(a) * R, z + Math.cos(a) * R]; })], GLASS, M.WINDOW);
  arc(D, x, c, z, R, R + band, 0.14, trim, CUT, a0, Math.PI - a0, n);
  for (let i = 0; i <= cols; i++) { const u = z - w / 2 + (w * i) / cols; strip(D, x + 0.05, u - 0.05, u + 0.05, y0, c + Math.sqrt(Math.max(0, R * R - (u - z) ** 2)), frame); }
  strip(D, x + 0.055, z - w / 2, z + w / 2, spring - 0.32, spring - 0.22, frame); D.box(x + 0.09, y0 - 0.08, z, 0.18, 0.16, w + 0.3, trim, CUT, 'k');
}

export interface Bay { body: number; trim: number; /** Foot and height of the windows on each floor. */ rows: [number, number][]; frame?: number; /** Round heads in the top row. */ round?: boolean; /** Colour of the panels between the floors. */ panel?: number; /** What closes it: nothing, or a roof that rises to a point by this much. */ up?: number; roof?: number; tail?: number; teeth?: boolean; panes?: number }
/** A bay of pressed metal that hangs on a front, y0 to y1. `ring` holds its corners from the reader's left to the right, both ends at the wall. */
export function oriel(p: Place, ring: XZ[], y0: number, y1: number, o: Bay) {
  const D = p.draw, { body, trim, rows, frame = trim, panel = body, tail = 0.7, panes = 1.25 } = o, zm = (ring[0][1] + ring[ring.length - 1][1]) / 2, xm = ring[0][0];
  ring.slice(0, -1).forEach((q, i) => {
    const r = ring[i + 1], l = Math.hypot(r[0] - q[0], r[1] - q[1]); if (l < 0.05) return;
    p.frame((q[0] + r[0]) / 2, 0, (q[1] + r[1]) / 2, Math.atan2(-(r[0] - q[0]), -(r[1] - q[1])));
    strip(D, 0, -l / 2, l / 2, y0, y1, body);
    for (const [y, t, d] of [[y0 + 0.1, 0.24, 0.12], ...rows.flatMap(([a, b]) => [[a - 0.12, 0.14, 0.1], [a + b + 0.12, 0.14, 0.08]]), [y1 - 0.5, 0.12, 0.1], [y1 - 0.08, 0.2, 0.26]]) D.box(d / 2, y, 0, d, t, l + d * 0.5, trim, 0, 'k');
    if (o.teeth !== false) dentils(D, 0.1, y1 - 0.27, -l / 2, l / 2, trim, 0.32, 0.16);
    for (const e of [-1, 1]) D.box(0.03, (y0 + y1) / 2, e * (l / 2 - 0.05), 0.06, y1 - y0, 0.1, trim, 0, 'ktb');
    const n = Math.max(1, Math.round((l - 0.3) / panes)), u = (l - 0.24) / n;
    rows.forEach(([a, b], j) => {
      if (l > 0.55) for (let c = 0; c < n; c++) {
        const z = -l / 2 + 0.12 + u * (c + 0.5), w = Math.min(u - 0.16, 1.5); if (w < 0.24) continue;
        const arch = !!o.round && j === rows.length - 1, r = w / 2, s = a + b - r;
        if (arch) { fan(D, [[0.03, a, z + r], [0.03, a, z - r], ...Array.from({ length: 7 }, (_, i) => { const t = (1 - i / 6) * Math.PI; return [0.03, s + Math.sin(t) * r, z + Math.cos(t) * r]; })], GLASS, M.WINDOW); arc(D, 0, s, z, r, r + 0.09, 0.07, frame, 0, 0, Math.PI, 6); }
        else strip(D, 0.03, z - r, z + r, a, a + b, GLASS, (c + j + i) % 3 ? M.GLASS : M.WINDOW);
        const h = arch ? b - r : b; for (const e of [-1, 1]) strip(D, 0.06, z + e * r - 0.045, z + e * r + 0.045, a, a + h, frame); strip(D, 0.055, z - r, z + r, a + b * 0.5 - 0.03, a + b * 0.5 + 0.03, frame); if (!arch) strip(D, 0.06, z - r, z + r, a + b - 0.05, a + b + 0.03, frame);
      }
      const v = j + 1 < rows.length ? rows[j + 1][0] - 0.3 : 0, g = a + b + 0.3; if (v - g > 0.3 && l > 0.5) strip(D, 0.03, -l / 2 + 0.16, l / 2 - 0.16, g, v, panel);
    });
  });
  p.frame();
  // Foot: it draws in to the wall. Top: a lid or a pointed roof.
  const low = (q: XZ, f: number): number[] => [xm + (q[0] - xm) * f, y0 - tail, zm + (q[1] - zm) * (0.35 + 0.65 * f)], at = (q: XZ, y: number, o2 = 0): number[] => [q[0] + (q[0] > xm + 0.05 ? o2 : 0), y, q[1] + Math.sign(q[1] - zm) * o2];
  for (let i = 0; i + 1 < ring.length; i++) {
    const a = ring[i], b = ring[i + 1]; D.quad(low(a, 0.15), low(b, 0.15), at(b, y0), at(a, y0), trim);
    if (o.up) D.tri(at(a, y1, 0.22), at(b, y1, 0.22), [xm + 0.12, y1 + o.up, zm], o.roof ?? trim, M.GLOSS); else D.tri(at(a, y1, 0.2), at(b, y1, 0.2), [xm, y1 + 0.12, zm], o.roof ?? trim);
  }
  if (o.up) knob(D, xm + 0.12, y1 + o.up + 0.12, zm, 0.12, 0.24, trim);
  p.block(ring, y0 - tail * 0.5, y1);
}
/** Corners of a bay: slanted, square or round, `w` wide and `d` deep around z. */
export const slant = (z: number, w: number, d: number, s = d * 0.85): XZ[] => [[0, z + w / 2], [d, z + w / 2 - s], [d, z - w / 2 + s], [0, z - w / 2]];
export const square = (z: number, w: number, d: number): XZ[] => [[0, z + w / 2], [d, z + w / 2], [d, z - w / 2], [0, z - w / 2]];

/** Leaves, garlands and scrolls of terra cotta or pressed metal, painted flat: n of them side by side. */
export const garland = (n: number, bg: string, light: string, dark: string, frame = ''): Draw => (c, W, H) => {
  box(c, 0, 0, W, H, bg); const u = W / n; c.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const x = u * (i + 0.5), y = H * 0.36, r = Math.min(u * 0.36, H * 1.1);
    for (const [col, w, o] of [[dark, H * 0.16, H * 0.035], [light, H * 0.12, 0]] as [string, number, number][]) { c.strokeStyle = c.fillStyle = col; c.lineWidth = w; c.beginPath(); c.ellipse(x, y + o, r, H * 0.36, 0, 0.12 * Math.PI, 0.88 * Math.PI); c.stroke(); for (const s of [-1, 1]) { c.beginPath(); c.arc(x + s * r, y + o, H * 0.13, 0, 7); c.fill(); c.lineWidth = w * 0.45; c.beginPath(); c.moveTo(x + s * r, y + o); c.lineTo(x + s * r * 1.05, y + H * 0.45 + o); c.stroke(); c.lineWidth = w; } }
    c.fillStyle = dark; for (let k = -2; k <= 2; k++) { c.beginPath(); c.arc(x + k * r * 0.33, y + H * (0.34 - k * k * 0.055), H * 0.035, 0, 7); c.fill(); }
  }
  if (frame) { c.strokeStyle = frame; c.lineWidth = Math.max(2, H * 0.05); c.strokeRect(c.lineWidth, c.lineWidth, W - c.lineWidth * 2, H - c.lineWidth * 2); }
};
export const words = (t: string, fg: string, bg: string, o: { font?: string; weight?: number; pad?: number; stretch?: number } = {}): Draw => (c, W, H) => { box(c, 0, 0, W, H, bg); write(c, t, W / 2, H / 2, W * (1 - (o.pad ?? 0.05) * 2), H * 0.66, fg, { font: o.font ?? SERIF, weight: o.weight ?? 700, stretch: o.stretch }); };
