import { M } from '../../game/art';
import type { Game } from '../../game/game';
import type { Shape } from '../../world/build/shape';
import { dentils } from '../exteriors/facades';
import { cornice, glaze, shellTop, win } from '../exteriors/facade';
import { clearWall, blade, box, group, quarter, SERIF, write, type Draw, type Kit, type Place } from '../exteriors/kit';
import { arc, fan, knob, run, strip, type ZY } from '../exteriors/masonry';
import type { XZ } from '../exteriors/roofs';
import { stoop } from './oldtown-fronts';
import { paintedWall } from './parts';

/** Main streets south of Fullerton Avenue: bays, gables and terra cotta on the rows of shops, after the pictures in the city's landmark reports. The walls themselves are in
 *  world/book/streetssouth.ts. Frame of a front: +x out of the wall, y from the sidewalk, the reader's right is -z. */
const CUT = M.CONCRETE, B = M.BRICK, GLASS = 0x2d373e, IRON = 0x2a2c2d;
const TERRA = 0xe6dfcf;

/** A front between two corners of the map. `top` is the height above the lake at which its walls end; the last number is how high that is over the sidewalk. */
const front = (k: Kit, w: [number, number, number, number], top: number): [Place, Shape, number, number] => { const p = k.wall(...w); return [p, p.draw, Math.hypot(w[2] - w[0], w[3] - w[1]), top + 0.55 - p.y]; };
/** Upright piece of wall in front of the old one, from z0 to z1 and y0 to y1. */
const slab = (D: Shape, z0: number, z1: number, y0: number, y1: number, d: number, color: number, code: number = CUT) => D.box(d / 2, (y0 + y1) / 2, (z0 + z1) / 2, d, y1 - y0, Math.abs(z1 - z0), color, code, 'k');
/** Parapet whose top follows a line of [z, y] points from the reader's right to the left, with a coping. */
function crown(D: Shape, x0: number, x1: number, y0: number, pts: ZY[], color: number, code: number = CUT, cap = color) {
  for (let i = 0; i + 1 < pts.length; i++) {
    const [a, b] = [pts[i], pts[i + 1]]; if (b[0] - a[0] < 0.001) continue;
    D.quad([x1, y0, b[0]], [x1, y0, a[0]], [x1, a[1], a[0]], [x1, b[1], b[0]], color, code); D.quad([x0, y0, a[0]], [x0, y0, b[0]], [x0, b[1], b[0]], [x0, a[1], a[0]], color, code);
  }
  const [r, l] = [pts[0], pts[pts.length - 1]]; D.quad([x1, y0, r[0]], [x0, y0, r[0]], [x0, r[1], r[0]], [x1, r[1], r[0]], color, code); D.quad([x0, y0, l[0]], [x1, y0, l[0]], [x1, l[1], l[0]], [x0, l[1], l[0]], color, code);
  run(D, x0 - 0.05, pts.map(([z, y]): ZY => [z, y + 0.1]), 0.18, x1 - x0 + 0.17, cap);
}
/** Points of a low arch from z0 to z1 that rises from y to y + h. */
const bow = (z0: number, z1: number, y: number, h: number, n = 10): ZY[] => Array.from({ length: n + 1 }, (_, i) => { const f = (i / n) * 2 - 1; return [z0 + ((z1 - z0) * i) / n, y + h * (1 - f * f)]; });
/** Gable of brick or stone on top of a front or before it, with a coping on both slopes. */
function gable(D: Shape, z: number, w: number, y0: number, h: number, x0: number, x1: number, color: number, code: number, cap: number) {
  D.tri([x1, y0, z + w / 2], [x1, y0, z - w / 2], [x1, y0 + h, z], color, code); D.tri([x0, y0, z - w / 2], [x0, y0, z + w / 2], [x0, y0 + h, z], color, code);
  run(D, x0 - 0.05, [[z - w / 2 - 0.1, y0 - 0.02], [z, y0 + h + 0.14], [z + w / 2 + 0.1, y0 - 0.02]], 0.2, x1 - x0 + 0.17, cap);
}
/** Window under a flat arch: glass with bars, and a stone band around its head. */
function low(D: Shape, x: number, z: number, w: number, y0: number, spring: number, rise: number, o: { trim: number; frame: number; cols?: number; band?: number }) {
  const { trim, frame, cols = 3, band = 0.3 } = o, R = (w * w * 0.25 + rise * rise) / (2 * rise), c = spring + rise - R, a0 = Math.asin((spring - c) / R), n = 8;
  fan(D, [[x + 0.02, y0, z + w / 2], [x + 0.02, y0, z - w / 2], ...Array.from({ length: n + 1 }, (_, i) => { const a = Math.PI - a0 - ((Math.PI - 2 * a0) * i) / n; return [x + 0.02, c + Math.sin(a) * R, z + Math.cos(a) * R]; })], GLASS, M.WINDOW);
  arc(D, x, c, z, R, R + band, 0.14, trim, CUT, a0, Math.PI - a0, n);
  for (let i = 0; i <= cols; i++) { const u = z - w / 2 + (w * i) / cols; strip(D, x + 0.05, u - 0.05, u + 0.05, y0, c + Math.sqrt(Math.max(0, R * R - (u - z) ** 2)), frame); }
  strip(D, x + 0.055, z - w / 2, z + w / 2, spring - 0.32, spring - 0.22, frame); D.box(x + 0.09, y0 - 0.08, z, 0.18, 0.16, w + 0.3, trim, CUT, 'k');
}

interface Bay { body: number; trim: number; /** Foot and height of the windows on each floor. */ rows: [number, number][]; frame?: number; /** Round heads in the top row. */ round?: boolean; /** Colour of the panels between the floors. */ panel?: number; /** What closes it: nothing, or a roof that rises to a point by this much. */ up?: number; roof?: number; tail?: number; teeth?: boolean; panes?: number }
/** A bay of pressed metal that hangs on a front, y0 to y1. `ring` holds its corners from the reader's left to the right, both ends at the wall. */
function oriel(p: Place, ring: XZ[], y0: number, y1: number, o: Bay) {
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
const slant = (z: number, w: number, d: number, s = d * 0.85): XZ[] => [[0, z + w / 2], [d, z + w / 2 - s], [d, z - w / 2 + s], [0, z - w / 2]];
const square = (z: number, w: number, d: number): XZ[] => [[0, z + w / 2], [d, z + w / 2], [d, z - w / 2], [0, z - w / 2]];

/** Leaves, garlands and scrolls of terra cotta or pressed metal, painted flat: n of them side by side. */
const garland = (n: number, bg: string, light: string, dark: string, frame = ''): Draw => (c, W, H) => {
  box(c, 0, 0, W, H, bg); const u = W / n; c.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const x = u * (i + 0.5), y = H * 0.36, r = Math.min(u * 0.36, H * 1.1);
    for (const [col, w, o] of [[dark, H * 0.16, H * 0.035], [light, H * 0.12, 0]] as [string, number, number][]) { c.strokeStyle = c.fillStyle = col; c.lineWidth = w; c.beginPath(); c.ellipse(x, y + o, r, H * 0.36, 0, 0.12 * Math.PI, 0.88 * Math.PI); c.stroke(); for (const s of [-1, 1]) { c.beginPath(); c.arc(x + s * r, y + o, H * 0.13, 0, 7); c.fill(); c.lineWidth = w * 0.45; c.beginPath(); c.moveTo(x + s * r, y + o); c.lineTo(x + s * r * 1.05, y + H * 0.45 + o); c.stroke(); c.lineWidth = w; } }
    c.fillStyle = dark; for (let k = -2; k <= 2; k++) { c.beginPath(); c.arc(x + k * r * 0.33, y + H * (0.34 - k * k * 0.055), H * 0.035, 0, 7); c.fill(); }
  }
  if (frame) { c.strokeStyle = frame; c.lineWidth = Math.max(2, H * 0.05); c.strokeRect(c.lineWidth, c.lineWidth, W - c.lineWidth * 2, H - c.lineWidth * 2); }
};
/** Rows of little squares, circles or lozenges in a frame. */
const fret = (n: number, m: number, bg: string, fg: string, kind: 'o' | 'x' = 'x'): Draw => (c, W, H) => {
  box(c, 0, 0, W, H, bg); const u = W / n, v = H / m; c.fillStyle = fg;
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const x = u * (i + 0.5), y = v * (j + 0.5), r = Math.min(u, v) * 0.32; c.beginPath(); if (kind === 'o') c.arc(x, y, r, 0, 7); else { c.moveTo(x, y - r); c.lineTo(x + r, y); c.lineTo(x, y + r); c.lineTo(x - r, y); } c.fill(); }
};
const words = (t: string, fg: string, bg: string, o: { font?: string; weight?: number; pad?: number; stretch?: number } = {}): Draw => (c, W, H) => { box(c, 0, 0, W, H, bg); write(c, t, W / 2, H / 2, W * (1 - (o.pad ?? 0.05) * 2), H * 0.66, fg, { font: o.font ?? SERIF, weight: o.weight ?? 700, stretch: o.stretch }); };

// ------------------------------------------------------------ North, Damen and Milwaukee ----
/** North Avenue Baths, 1921: white terra cotta, five flat arches, fish and scrolls in green, the name in blue on the raised parapet. */
function baths(k: Kit) {
  const [p, D, w, H] = front(k, [-2404.07, 1068.64, -2420.47, 1069.05], 19.2), n = 5, m = 1.0, u = (w - m) / n, green = 0x5f8f78, E = H - 1.7;
  slab(D, -w / 2, w / 2, 3.7, E, 0.16, TERRA); slab(D, -w / 2, w / 2, 0, 0.55, 0.2, 0x2f2f31, M.GLOSS);
  for (let i = 0; i <= n; i++) {
    const z = w / 2 - m / 2 - u * i, e = i % n ? 0.36 : 0.5; slab(D, z - e, z + e, 0.55, 3.8, 0.3, TERRA); slab(D, z - e, z + e, 3.8, E, 0.24, TERRA);
    p.board(0.4, 2.3, (c, W, Y) => { box(c, 0, 0, W, Y, '#e6dfcf'); c.strokeStyle = c.fillStyle = '#5f8f78'; c.lineWidth = W * 0.06; for (const s of [1, -1]) { c.beginPath(); c.moveTo(W / 2, Y / 2 + s * Y * 0.2); c.lineTo(W / 2, Y / 2 + s * Y * 0.47); c.stroke(); for (let j = 0; j < 4; j++) { c.beginPath(); c.arc(W / 2, Y / 2 + s * Y * (0.25 + j * 0.06), W * (0.2 - j * 0.035), s > 0 ? 0 : Math.PI, s > 0 ? Math.PI : 0); c.stroke(); } } c.fillStyle = '#d3cab4'; c.beginPath(); c.ellipse(W / 2, Y / 2, W * 0.42, Y * 0.16, 0, 0, 7); c.fill(); c.fillStyle = '#efe9da'; c.beginPath(); c.ellipse(W / 2, Y / 2, W * 0.33, Y * 0.13, 0, 0, 7); c.fill(); write(c, 'B', W / 2, Y / 2, W * 0.4, Y * 0.15, '#2f4a8c', { font: SERIF }); }, 0.27, 6.5, z, { key: 'pier' });
    for (const s of [1, -1]) strip(D, 0.31, z + s * (e - 0.08) - 0.03, z + s * (e - 0.08) + 0.03, 0.7, 3.6, 0xb9ae98);
    D.box(0.2, E - 0.3, z, 0.4, 0.5, 0.5, 0xd5ccb8, CUT, 'k'); knob(D, 0.36, E - 0.1, z, 0.2, 0.2, green);
  }
  for (let i = 0; i < n; i++) {
    const z = w / 2 - m / 2 - u * (i + 0.5), v = u - 0.74; // ground floor, flat arch, a fish on the keystone, a pair of windows
    glaze(D, 0.05, 0.55, 3.55, z - v / 2, z + v / 2, i === 2 ? 2 : 3, 2, { glass: 0x39444a, bar: 0x2c3a33, seed: i + 3 }); D.box(0.12, 3.62, z, 0.2, 0.2, v, 0xd5ccb8, CUT, 'k'); if (i === 2) { for (const e of [0.5, -0.5]) { D.box(0.12, 1.35, z + e, 0.08, 2.7, 0.94, 0x24382f, 0, 'kb'); strip(D, 0.17, z + e - 0.32, z + e + 0.32, 0.9, 2.45, GLASS, M.WINDOW); D.box(0.2, 1.2, z + e * 0.2, 0.05, 0.5, 0.05, 0xc9a24a, M.METAL); } D.box(0.1, 0.08, z, 0.5, 0.16, 2.2, 0xb9b1a0, CUT, 'kb'); }
    p.board(v, 0.5, garland(2, '#e2dac8', '#f1ecdf', '#8fa892'), 0.19, 4.35, z, { key: 'swag' });
    low(D, 0.16, z, v, 4.95, 7.45, 0.6, { trim: 0xd5ccb8, frame: 0x2f4a40, cols: 3 });
    for (const s of [1, -1]) D.tube([[0.3, 8.5, z + s * 0.06], [0.34, 8.44, z + s * 0.32], [0.32, 8.62, z + s * 0.5], [0.3, 8.82, z + s * 0.36]], [0.07, 0.085, 0.06, 0.02], 5, 0x7f9685, 0); knob(D, 0.32, 8.78, z, 0.1, 0.24, 0xe9d9a8);
    for (const s of [1, -1]) win(D, 0.17, 9.25, z + (s * v) / 4, v / 2 - 0.12, 1.75, { trim: 0xd5ccb8, frame: 0x26302c, cols: 1, rows: 2, lit: (i + s) % 3 === 0 });
  }
  cornice(D, 0.16, E - 0.1, 0, w, 0.5, 0.5, 0xddd4c1, { step: 0.5, code: CUT });
  const t = H - 0.35, c0 = 4.3; crown(D, -0.25, 0.2, E + 0.3, [[-w / 2, t], [-c0 - 0.02, t], ...bow(-c0, c0, t + 0.35, 1.25, 12), [c0 + 0.02, t], [w / 2, t]], TERRA, CUT, 0xd5ccb8);
  for (const s of [1, -1]) D.box(0.02, t + 0.25, s * (w / 2 - 0.4), 0.6, 1.1, 0.7, TERRA, CUT, 'b');
  p.board(8.2, 0.82, words('NORTH AVENUE BATHS', '#2f4a8c', '#e6dfcf'), 0.23, E + 0.98, 0); for (const [s, a] of [[1, 'TURKISH'], [-1, 'RUSSIAN']] as [number, string][]) p.board(2, 0.42, words(a, '#2f4a8c', '#e6dfcf'), 0.23, E + 0.94, s * 5.6);
  for (const s of [1, -1]) D.tube(Array.from({ length: 10 }, (_, i) => [0.24, t + 0.62 + Math.sin(i * 0.9) * 0.16 - i * 0.03, s * (0.35 + i * 0.27)]), Array.from({ length: 10 }, (_, i) => 0.14 - i * 0.01), 5, s > 0 ? green : 0x7ba08a, 0);
  D.ball(0.26, t + 0.75, 0, 0.14, 0.34, 0.3, 8, 0xd9b7a4, 0);
}

/** 1560: a white bay of pressed metal with round windows, and flowers on its crown. The map has the bay in the outline, so this goes around it. */
function n1560(k: Kit) {
  const p = k.wall(-2214.98, 1136.45, -2220.65, 1131.24), D = p.draw, H = 18.9 + 0.55 - p.y, L = (x: number, z: number): XZ => { const [u, , v] = p.local(x, 0, z); return [u, v]; };
  const R = [L(-2217.24, 1134.12), L(-2217.6, 1132.33), L(-2219.12, 1131.25), L(-2220.65, 1131.24)], m = (R[0][1] + R[3][1]) / 2, ring = R.map(([x, z], i): XZ => [i % 3 ? x + 0.12 : x - 0.05, z + (z > m ? 0.1 : -0.02)]);
  oriel(p, ring, 4.5, H + 0.35, { body: 0xddd8ca, trim: 0xf0ecdf, rows: [[5.2, 2.2], [8.55, 2.5]], round: true, frame: 0x8b8678, panel: 0xc9c3b2, up: 0.5, roof: 0xd4cebe });
  for (const [x, z] of ring.slice(1, 3)) { D.cyl(x, z, H + 0.3, H + 1.0, 0.1, 0.06, 6, 0xe6e1d2); knob(D, x, H + 1.15, z, 0.16, 0.2, 0xe6e1d2); }
}

/** 1542 N Damen, 1912: dark tiles on a steep roof around the corner, and two gables striped in white and red that end blunt. */
function schulz(k: Kit) {
  const [p, D, w, H] = front(k, [-2286.91, 1168.17, -2287.21, 1144.35], 6.2 + 7.7), tile = 0x3b3532, l = 0xd3cab8, h = 2.7, c = 1.3, S: XZ[] = [[0.35, -w / 2 - 1.6], [0.35, w / 2 - 0.2], [-c, w / 2 + 1.2], [-17, w / 2 + 1.55]], T: XZ[] = [[-1.5, -w / 2 - 1.6], [-1.5, w / 2 - 0.9], [-2.4, w / 2 - 0.45], [-17, w / 2 - 0.3]];
  for (let i = 0; i < 3; i++) { const [a, b, d, e] = [S[i], S[i + 1], T[i + 1], T[i]]; D.quad([b[0], H, b[1]], [a[0], H, a[1]], [e[0], H + h, e[1]], [d[0], H + h, d[1]], tile, M.SHINGLE); D.beam([a[0], H - 0.08, a[1]], [b[0], H - 0.08, b[1]], 0.24, 0x9aa3a6); D.beam([e[0], H + h, e[1]], [d[0], H + h, d[1]], 0.16, tile); }
  D.quad([-17, H + h, -w / 2 - 1.6], [-17, H + h, w / 2 - 0.3], [-1.5, H + h, w / 2 - 0.9], [-1.5, H + h, -w / 2 - 1.6], 0x8a847a); D.quad([-17, H - 0.3, -w / 2 - 1.6], [-17, H - 0.3, w / 2 + 1.5], [-17, H + h, w / 2 - 0.3], [-17, H + h, -w / 2 - 1.6], 0x7d6457, B); D.quad([0.3, H - 0.3, -w / 2 - 1.6], [-17, H - 0.3, -w / 2 - 1.6], [-17, H + h, -w / 2 - 1.6], [-1.5, H + h, -w / 2 - 1.6], 0x7d6457, B); p.block([[0, -w / 2 - 1.6], [0, w / 2], [-17, w / 2], [-17, -w / 2 - 1.6]], H - 0.3, H + h);
  const stripes: Draw = (q, W, Y) => { box(q, 0, 0, W, Y, '#8a4438'); const n = 5, u = W / n; for (let i = 0; i < n; i++) { box(q, u * i + u * 0.2, Y * 0.04, u * 0.6, Y * 0.92, '#dcd5c5'); for (let j = 0; j < 4; j++) box(q, u * i + u * 0.36, Y * (0.2 + j * 0.2), u * 0.28, Y * 0.03, '#8a4438'); } };
  for (const z of [-2.6, -7.4]) {
    const g: ZY[] = [[z - 2.2, H + 0.75], [z - 1.15, H + 2.55], [z - 0.6, H + 2.95], [z + 0.6, H + 2.95], [z + 1.15, H + 2.55], [z + 2.2, H + 0.75]]; crown(D, -1.4, 0.42, H - 0.1, g, 0x8a4438, B, l); p.board(2.3, 2.3, stripes, 0.44, H + 1.25, z, { key: 'stripes' }); for (const s of [1, -1]) { p.board(0.9, 1.05, stripes, 0.44, H + 0.6, z + s * 1.65, { key: 'narrow' }); D.box(0.2, H + 0.4, z + s * 2.35, 0.6, 1.2, 0.4, 0x8a4438, B, 'b'); D.box(0.2, H + 1.05, z + s * 2.35, 0.72, 0.14, 0.52, l, CUT); }
  }
  for (const y of [3.95, 4.75]) D.box(0.08, y, 0, 0.16, 0.18, w, l, CUT, 'k');
}
/** 1623 N Damen: a gable that swings up on the left, a clay medallion in it, garlands over the shop. */
function n1623(k: Kit) {
  const [p, D, w, H] = front(k, [-2267.85, 967.14, -2267.49, 979.80], 15.6), c = 0xa36b56, d = 0x8a4c3d, z = w / 2 - 4.1;
  D.tri([0.12, H - 0.5, z + 4.0], [0.12, H - 0.5, z - 4.0], [0.12, H + 2.6, z], c, B); D.tri([-0.3, H - 0.5, z - 4.0], [-0.3, H - 0.5, z + 4.0], [-0.3, H + 2.6, z], c, B);
  const line: ZY[] = [[z - 4.1, H + 0.55], [z - 3.3, H + 0.2], [z - 2.6, H + 0.65], [z, H + 2.75], [z + 2.6, H + 0.65], [z + 3.3, H + 0.2], [z + 4.0, H + 0.55]]; run(D, -0.35, line, 0.24, 0.62, d, CUT); slab(D, z - 4.0, z + 4.0, H - 0.6, H + 0.3, 0.12, c, B);
  for (const [r0, r1, x, col] of [[0, 0.95, 0.04, 0x96503f], [0.95, 1.18, 0.12, d], [0.4, 0.52, 0.1, d]]) arc(D, 0.12, H + 0.45, z, r0, r1, x, col, 0, 0, Math.PI * 2, 18); D.ball(0.2, H + 0.45, z, 0.1, 0.3, 0.3, 8, d, 0);
  dentils(D, 0.08, H - 0.15, -w / 2 + 0.2, z - 4.2, d, 0.55, 0.3); D.box(0.1, H + 0.2, (-w / 2 + z - 4.1) / 2, 0.4, 0.2, w / 2 + z - 4.1, d, CUT);
  slab(D, -w / 2, w / 2, 3.95, 4.75, 0.14, d); for (const s of [z + 2.7, z - 2.7]) p.board(1.9, 0.6, garland(1, '#8a4c3d', '#a8644f', '#6d382c'), 0.16, 4.36, s, { key: 'swag' }); for (const e of [w / 2 - 0.25, z - 4.15, -w / 2 + 0.25]) { slab(D, e - 0.25, e + 0.25, 0, 4.0, 0.2, d); D.box(0.12, 0.3, e, 0.26, 0.6, 0.56, 0xc9b9a4, CUT, 'kb'); }
}
/** Old advertisements on side walls that stand over a low neighbor. */
function signs(k: Kit) {
  for (const [w, y, z, ww, h, text] of WALLS) { const p = k.wall(...w, y); paintedWall(p.frame(0, 0, z), { y: h, w: ww, h: ww * 0.55, seed: ww, text }); p.frame(); }
}
/** The wall, the height of the street, how far from its middle, the width, the height of its middle, the words. */
const WALLS: [[number, number, number, number], number, number, number, number, string[]][] = [
  [[-1951.67, 1395.78, -1935.05, 1376.1], 5.6, -6, 11, 9, ['MILWAUKEE AVENUE', 'WORK CLOTHES', 'MADE TO LAST SINCE 1879']],
  [[-2009.77, 1361.94, -1985.31, 1333.18], 5.6, -8, 9.5, 11.3, ['THE BEST SOFA', 'ON THE AVENUE', 'IS THE ONE YOU SIT ON']],
];

// ------------------------------------------------------------ Division and Wood ----
/** 1757 W Division, 1891: a round corner of cream metal, two more bays, and a frieze of pendants along both streets. */
function wood(k: Kit) {
  const y = 5.75, p = k.at(-1846, 1873, 0, y), H = 17.7 + 0.55 - y, cream = 0xd3c59c, red = 0x7c3f33, frame = 0x2f3d39, at = (l: number[][]): XZ[] => l.map(([x, z]) => [x + 1846, z - 1873]);
  const bay = { body: cream, trim: red, rows: [[4.85, 2.3], [8.55, 2.2]] as [number, number][], frame, panel: 0xded2ac, tail: 0.25, panes: 1.4, roof: 0x5b4a42, teeth: false };
  oriel(p, at([[-1845.9, 1873.1], [-1846.1, 1871.75], [-1848.4, 1871.5], [-1849.85, 1872.9], [-1849.85, 1875.4], [-1848.1, 1876.1]]), 4.25, H - 1.25, bay);
  oriel(p, at([[-1833.4, 1873.1], [-1833.9, 1871.75], [-1837.2, 1871.8], [-1837.75, 1873.15]]), 4.25, H - 1.25, bay);
  oriel(p, at([[-1848.0, 1885.6], [-1849.0, 1886.4], [-1848.95, 1889.2], [-1847.9, 1890.0]]), 4.25, H - 1.25, bay);
  const pendants: Draw = (c, W, Y) => { box(c, 0, 0, W, Y, '#7c3f33'); const n = 7, u = W / n; for (let i = 0; i < n; i++) { const x = u * (i + 0.5); c.fillStyle = '#d9cca6'; c.beginPath(); c.moveTo(x - u * 0.45, 0); c.lineTo(x + u * 0.45, 0); c.lineTo(x + u * 0.45, Y * 0.62); c.lineTo(x + u * 0.16, Y * 0.8); c.lineTo(x + u * 0.16, Y); c.lineTo(x - u * 0.16, Y); c.lineTo(x - u * 0.16, Y * 0.8); c.lineTo(x - u * 0.45, Y * 0.62); c.fill(); box(c, x - u * 0.13, Y * 0.2, u * 0.26, Y * 0.34, '#7c3f33'); } };
  for (const w of [[-1833.4, 1871.7, -1848.4, 1871.45], [-1849.9, 1872.9, -1849.75, 1876.0], [-1848.25, 1876.0, -1847.62, 1910.67], [-1848.4, 1871.45, -1849.9, 1872.9]] as [number, number, number, number][]) { // cornice and frieze follow the wall, with a step out at the bays
    const q = k.wall(...w, y), l = Math.hypot(w[2] - w[0], w[3] - w[1]), n = Math.max(1, Math.round(l / 5)); q.draw.box(-0.25, H - 0.62, 0, 0.62, 1.3, l + 0.06, cream, 0, 'k'); for (let i = 0; i < n; i++) q.board(l / n, 1.2, pendants, 0.085, H - 0.66, l / 2 - (l * (i + 0.5)) / n, { key: `pendants${Math.round(l / n)}`, px: 56 });
    q.draw.box(0.1, H + 0.1, 0, 0.8, 0.26, l + 0.5, red, 0); q.draw.box(0.02, H - 0.12, 0, 0.4, 0.16, l + 0.2, red, 0, 'k');
  }
  const f = k.wall(-1825.78, 1872.9, -1832.6, 1872.2, y); blade(f, '*TAVERN', { z: -1.2, y: 4.6, h: 5.2, d: 0.85, body: 0x5a2f28, css: '#5a2f28', color: '#f2ead6', gap: 1.4, edge: 0xcdb27a });
}

// ------------------------------------------------------------ Ashland Avenue at the Polish Triangle ----
const COPPER = 0x74a892, PATINA = 0x8fbda8;
/** 1229 N Ashland, white terra cotta of 1911: round heads on the second floor, three slim shafts of windows above, a tall parapet with tracery. */
function bank1229(k: Kit) {
  const c = 0xe6e0d1, l = 0xd0c8b5, side = (w: [number, number, number, number], n: number) => {
    const [p, D, W, H] = front(k, w, 22), u = W / n, T = H - 2.1;
    slab(D, -W / 2, W / 2, 5.0, H - 0.1, 0.05, c); slab(D, -W / 2, W / 2, 4.15, 5.1, 0.24, c); slab(D, -W / 2, W / 2, 8.55, 9.25, 0.16, c); slab(D, -W / 2, W / 2, 11.7, 12.6, 0.12, c); slab(D, -W / 2, W / 2, T - 0.35, H, 0.16, c); if (W > 3) p.board(W - 0.4, 0.5, fret(Math.round(W * 1.6), 1, '#e6e0d1', '#b9ae96', 'o'), 0.26, 4.65, 0);
    for (let i = 0; i <= n; i++) { const z = W / 2 - u * i, e = i % n ? 0.3 : 0.28; slab(D, Math.max(-W / 2, z - e), Math.min(W / 2, z + e), 5.1, H - 0.2, 0.3, c); if (i % n) { knob(D, 0.3, 8.75, z, 0.24, 0.34, l, 6); knob(D, 0.36, H + 0.35, z, 0.16, 0.5, l, 5); } }
    for (let i = 0; i < n; i++) {
      const z = W / 2 - u * (i + 0.5), h = u / 2 - 0.3, two = i % 2 === 0;
      if (two) { for (const s of [1, -1]) low(D, 0.08, z + (s * h) / 2, h - 0.36, 5.45, 7.75, 0.32, { trim: l, frame: 0x6b4a3a, cols: 1, band: 0.2 }); for (const e of [-h + 0.04, 0, h - 0.04]) D.cyl(0.22, z + e, 5.3, 7.75, 0.1, 0.09, 6, l, CUT, false); } else low(D, 0.08, z, 2 * h - 0.4, 5.45, 7.7, 0.5, { trim: l, frame: 0x6b4a3a, cols: 2, band: 0.22 });
      for (const [a, b] of [[9.35, 2.3], [12.7, T - 13.1]]) { for (const [v, q] of [[-h * 0.68, h * 0.42], [0, h * 0.72], [h * 0.68, h * 0.42]]) { win(D, 0.06, a, z + v, q, b, { trim: l, frame: 0xd9d2c2, cols: 1, rows: 2, sill: false, lit: (i + Math.round(a)) % 3 === 0 }); strip(D, 0.13, z + v - q / 2, z + v + q / 2, a + b * 0.68, a + b * 0.74, 0xd9d2c2); } for (const v of [-h * 0.4, h * 0.4]) slab(D, z + v - 0.09, z + v + 0.09, a - 0.1, a + b + 0.15, 0.2, c); D.box(0.12, a - 0.08, z, 0.24, 0.16, 2 * h, l, CUT, 'k'); }
      for (const v of [-0.66, -0.22, 0.22, 0.66]) { const q = z + v * h; strip(D, 0.18, q - h * 0.15, q + h * 0.15, T + 0.2, H - 0.75, l, CUT); arc(D, 0.16, H - 0.75, q, 0, h * 0.15, 0.02, l, CUT, 0, Math.PI, 6); }
    }
    D.box(0.14, H + 0.05, 0, 0.6, 0.24, W + 0.1, l, CUT);
  };
  side([-1438.29, 1729.22, -1438.08, 1740.19], 3); side([-1438.08, 1740.19, -1435.05, 1743.27], 1);
}
/** 1239: rough pale stone, a bay that the map has in its outline, a little copper gable over it and a round copper turret with a crown at the side. */
function n1239(k: Kit) {
  const p = k.wall(-1438.2, 1707.12, -1438.1, 1714.2), D = p.draw, H = 16.8 + 0.55 - p.y, w = 7.0, z = -w / 2 + 1.35, x = 0.1, r = 1.3, n = 14;
  D.cyl(x, z, H - 0.35, H + 0.15, r + 0.1, r + 0.35, n, COPPER, 0); for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; D.box(x + Math.cos(a) * (r + 0.22), H + 0.05, z + Math.sin(a) * (r + 0.22), 0.16, 0.22, 0.16, 0x587f6e, 0); }
  D.cyl(x, z, H + 0.15, H + 1.9, r, r, n, COPPER, 0); D.cyl(x, z, H + 0.75, H + 0.95, r + 0.07, r + 0.07, n, PATINA, 0); for (let i = 0; i < n; i++) { const a = ((i + 0.5) / n) * Math.PI * 2; D.box(x + Math.cos(a) * (r + 0.02), H + 1.35, z + Math.sin(a) * (r + 0.02), 0.2, 0.55, 0.2, 0x4f7565, 0); }
  D.cyl(x, z, H + 1.9, H + 2.2, r + 0.05, r + 0.38, n, PATINA, 0); for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; D.box(x + Math.cos(a) * (r + 0.25), H + 2.35, z + Math.sin(a) * (r + 0.25), 0.24, 0.32, 0.3, PATINA, 0); }
  gable(D, 0.75, 2.5, H + 0.1, 1.5, -0.3, 0.75, COPPER, 0, PATINA); arc(D, 0.78, H + 0.35, 0.75, 0.0, 0.42, 0.05, 0x5d8a77, 0, 0, Math.PI, 8); D.quad([-0.3, H, w / 2 - 0.4], [-0.3, H, -0.6], [-1.6, H + 1.9, -0.6], [-1.6, H + 1.9, w / 2 - 0.4], 0x3f4146, M.SHINGLE); D.tri([-1.6, H, w / 2 - 0.4], [-0.3, H, w / 2 - 0.4], [-1.6, H + 1.9, w / 2 - 0.4], 0x3f4146); D.quad([-1.6, H, -0.6], [-1.6, H, w / 2 - 0.4], [-1.6, H + 1.9, w / 2 - 0.4], [-1.6, H + 1.9, -0.6], 0x3f4146);
  for (const e of [w / 2 - 0.25]) { D.box(0, H + 0.1, e, 0.6, 1.3, 0.5, 0xb5b0a4, M.HEWN, 'b'); D.box(0, H + 0.8, e, 0.7, 0.14, 0.62, 0xc9c4b8, CUT); }
}

/** 1560 N Damen: scrolls under the cornice and a wooden gable on the roof, seen best from the platform. */
function n1560d(k: Kit) {
  const [, D, w, H] = front(k, [-2288.04, 1117.67, -2287.9, 1103.38], 18.5), c = 0xcfc3a6; gable(D, -1.5, 3.6, H + 0.5, 2.2, -1.2, 0.35, 0xa39a86, M.BOARDS, 0x3a3c3e); D.box(-0.4, H + 0.42, -1.5, 1.6, 0.2, 3.9, c, 0);
  const n = Math.round(w / 0.62); for (let i = 0; i < n; i++) { const z = w / 2 - (w * (i + 0.5)) / n; D.tube([[0.1, H - 1.0, z], [0.32, H - 0.85, z], [0.26, H - 0.6, z], [0.55, H - 0.32, z]], [0.07, 0.11, 0.09, 0.12], 5, c, 0); } D.box(0.12, H - 1.12, 0, 0.24, 0.16, w, c, 0, 'k');
}
/** 853 W North: ledges in dark blue on a pale blue wall, and an arrow full of yellow bulbs that swings around and points at the door. */
function arrow(k: Kit) {
  const [p, D, w] = front(k, [-24.52, 1022.85, -51.41, 1023.0], 0), H = 6.95, dark = 0x3f4d70; for (const [y, h, d] of [[H - 0.1, 0.3, 0.5], [4.4, 0.25, 0.4]]) D.box(d / 2, y, 0, d, h, w + 0.1, dark, 0, 'k'); for (let i = 0; i <= 6; i++) { const z = w / 2 - 0.35 - ((w - 0.7) * i) / 6; if (i % 6 === 0) D.box(0.14, 2.3, z, 0.28, 4.2, 0.5, 0x7d89ab, CUT, 'kb'); D.box(0.22, 4.15, z, 0.44, 0.4, 0.7, dark, 0, 'k'); }
  const sign: Draw = (c, W, Y) => { // a bent band from the top left to a head that points down left
    const line = (q: number): [number, number] => { const a = -1.25 + q * 2.35, r = 0.42; return [W * (0.2 + Math.cos(a) * r * 1.05), Y * (0.44 + Math.sin(a) * r * 0.93)]; }, P = Array.from({ length: 15 }, (_, i) => line(i / 14)), body = () => { c.beginPath(); P.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); }, head = () => { const [x, y] = P[14]; c.beginPath(); c.moveTo(x - W * 0.36, y + Y * 0.13); c.lineTo(x - W * 0.3, y - Y * 0.13); c.lineTo(x + W * 0.18, y + Y * 0.12); c.closePath(); };
    c.lineJoin = 'miter'; for (const [col, t] of [['#8f6d14', 0.33], ['#e3b522', 0.29]] as [string, number][]) { c.strokeStyle = c.fillStyle = col; c.lineWidth = W * t; body(); c.stroke(); head(); c.fill(); c.lineWidth = W * (t - 0.27); c.stroke(); }
    c.fillStyle = '#fff2b8'; for (let i = 0; i < 27; i++) for (const s of [-1, 0, 1]) { const [x, y] = line(i / 26), [u, v] = line(i / 26 + 0.01), l = Math.hypot(u - x, v - y) || 1; c.beginPath(); c.arc(x - ((v - y) / l) * s * W * 0.085, y + ((u - x) / l) * s * W * 0.085, W * 0.02, 0, 7); c.fill(); }
    const [x, y] = P[14]; for (const [a, b] of [[-0.24, 0.06], [-0.2, 0.0], [-0.12, 0.06], [-0.1, 0.03], [0, 0.07]]) { c.beginPath(); c.arc(x + W * a, y + Y * b, W * 0.02, 0, 7); c.fill(); }
  };
  p.board(1.9, 2.9, sign, 1.25, 4.9, 5, { a: Math.PI / 2, both: true, cut: true, px: 90 }); for (const y of [5.9, 4.0]) D.beam([0, y, 5], [0.75, y, 5], 0.08, 0xb98f22);
}

// ------------------------------------------------------------ 1500 block of Milwaukee ----
/** Peoples Gas Light & Coke Company, 1924: the look of a bank, columns before dark glass, a shell on the roof. */
function gas(k: Kit) {
  const [p, D, w, H] = front(k, [-2122.45, 1215.68, -2133.81, 1205.96], 11.2), c = 0xd3c8b2, dark = 0x23352f, in_ = w / 2 - 1.7;
  for (const s of [1, -1]) { slab(D, s * (w / 2 - 0.65) - 0.65, s * (w / 2 - 0.65) + 0.65, 0, H - 1.0, 0.45, c); D.box(0.26, H - 1.42, s * (w / 2 - 0.65), 0.56, 0.4, 1.4, 0xc4b89f, CUT, 'k'); D.box(0.26, 0.25, s * (w / 2 - 0.65), 0.56, 0.5, 1.4, 0xa89f8d, CUT, 'kb');
    const z = s * (in_ - 0.1); D.cyl(0.36, z, 0.5, H - 1.75, 0.34, 0.29, 12, c, CUT, false); D.cyl(0.36, z, 0, 0.28, 0.46, 0.46, 12, 0xb8ad98, CUT); D.cyl(0.36, z, 0.28, 0.5, 0.42, 0.35, 12, c, CUT); D.box(0.36, H - 1.52, z, 0.76, 0.2, 0.86, c, CUT); for (const e of [1, -1]) D.tube([[0.72, H - 1.66, z + e * 0.4], [0.02, H - 1.66, z + e * 0.4]], [0.17, 0.17], 8, 0xc4b89f, CUT); }
  const g = in_ - 0.5; slab(D, -in_ - 0.3, in_ + 0.3, H - 1.42, H - 0.95, 0.3, 0xc4b89f); slab(D, -g, g, H - 2.2, H - 1.42, 0.14, c); p.board(2 * g - 0.4, 0.55, words('THE PEOPLES GAS LIGHT & COKE COMPANY', '#7d725e', '#d3c8b2', { weight: 400 }), 0.16, H - 1.8, 0);
  glaze(D, 0.08, 0.55, H - 2.2, -g, g, 8, 2, { glass: 0x3b474b, bar: dark, seed: 4, wide: 0.14 }); slab(D, -g, g, 0, 0.55, 0.16, dark, M.GLOSS); slab(D, -g, g, 2.35, 2.75, 0.14, dark, M.GLOSS); for (const e of [-0.9, 0, 0.9]) slab(D, e - 0.06, e + 0.06, 0, 2.4, 0.18, dark, M.GLOSS);
  dentils(D, 0.5, H - 0.72, -w / 2, w / 2, 0xd8ceb9, 0.36, 0.2); cornice(D, 0.1, H - 0.95, 0, w - 0.5, 0.75, 0.7, c, { code: CUT, ends: 0.2 }); D.box(0, H - 0.05, 0, 0.5, 0.42, w, c, CUT, 'b');
  shellTop(D, -0.1, H + 0.2, 0, 0.85, 0.4, 0xd8ceb9, 0xb8ab92, c, 10, 1.25); for (const s of [1, -1]) { D.box(0.05, H + 0.3, s * 1.5, 0.4, 0.3, 1.4, c, CUT, 'b'); D.tube(Array.from({ length: 9 }, (_, i) => { const a = i * 0.7, r = 0.34 * (1 - i / 11); return [0.12, H + 0.72 + Math.sin(a) * r, s * (2.2 + Math.cos(a) * r)]; }), Array(9).fill(0.09), 5, c, CUT); }
}
/** 1524: three floors of a green metal bay beside the gas company. */
function n1524(k: Kit) {
  const [p, , w, H] = front(k, [-2134.11, 1205.96, -2139.35, 1201.46], 21.4);
  oriel(p, slant(w / 2 - 1.75, 3.2, 1.05), 4.9, H - 1.4, { body: 0x2f6452, trim: 0x3d7a65, rows: [[5.7, 1.9], [8.9, 1.9], [12, 1.8]], panel: 0xcbbf9a, frame: 0xd8cda8 });
}
/** 1562 and 1564, Charles Seegers, 1878: two grey metal bays of two floors, each under a small gable, on dark brown brick. */
function n1562(k: Kit) {
  const [p, D, w] = front(k, [-2220.6, 1131.2, -2232.4, 1121.5], 0), Z = 0x8f979b, L = 0xb3babc; for (const s of [1, -1]) { const z = s * w * 0.25 - 1.7; oriel(p, slant(z, 3, 0.95), 5.2, 12.2, { body: Z, trim: L, rows: [[5.9, 2], [9.3, 2]], panel: 0x7e868a, frame: 0x3c4245, tail: 0.5 }); D.tri([0.96, 12.25, z + 0.8], [0.96, 12.25, z - 0.8], [0.96, 13.1, z], L); for (const e of [1, -1]) D.beam([0.9, 12.25, z + e * 0.85], [0.9, 13.15, z], 0.14, Z); D.quad([0.96, 12.25, z + 0.8], [0.96, 13.1, z], [0, 13.1, z], [0, 12.25, z + 0.8], Z, 0, true); D.quad([0.96, 13.1, z], [0.96, 12.25, z - 0.8], [0, 12.25, z - 0.8], [0, 13.1, z], Z, 0, true); }
}
/** 1514 at Honore, 1902: a dark green bay with eight sides on the corner, cream mouldings. */
function n1514(k: Kit) {
  const p = k.at(-2111.2, 1224.9, 0), D = p.draw, V = 0x2c5a4d, C = 0xcdbf8e, r = 1.55, n = 8; p.block(Array.from({ length: 8 }, (_, i): XZ => [Math.cos(-(i / 8) * Math.PI * 2) * r, Math.sin(-(i / 8) * Math.PI * 2) * r]), 4.2, 13); D.cyl(0, 0, 3.6, 4.3, 0.7, r, n, V, M.GLOSS); D.cyl(0, 0, 4.3, 12.7, r, r, n, V, M.GLOSS, false); for (const [y, t, o] of [[4.3, 0.25, 0.12], [7.55, 0.16, 0.08], [8.35, 0.16, 0.08], [11.3, 0.16, 0.08], [12.6, 0.4, 0.3]]) D.cyl(0, 0, y, y + t, r + o, r + o, n, y > 12 ? V : C); D.cyl(0, 0, 13, 13.5, r + 0.1, 0.4, n, V);
  for (let i = 0; i < 8; i++) { const a = ((i + 0.5) / 8) * Math.PI * 2; if (Math.cos(a - 0.71 * Math.PI / 2 + Math.PI / 2) < -0.4) continue; p.frame(Math.cos(a) * r * 0.924, 0, -Math.sin(a) * r * 0.924, a); for (const y of [5, 8.75]) { D.box(0.03, y + 1.15, 0, 0.06, 2.4, 0.92, C, 0, 'k'); strip(D, 0.07, -0.36, 0.36, y + 0.08, y + 2.22, GLASS, i % 2 ? M.WINDOW : M.GLASS); strip(D, 0.08, -0.36, 0.36, y + 1.12, y + 1.2, V); } p.frame(); }
}
/** 1547, 2006: two rows of black balconies on strips of grey stone. */
function n1547(k: Kit) {
  const [p, D, w] = front(k, [-2174.55, 1144.01, -2164.6, 1153.02], 0); for (const z of [w * 0.2, -w * 0.2]) { slab(D, z - 1.35, z + 1.35, 4.2, 17.2, 0.1, 0xb9b5aa); for (let f = 0; f < 4; f++) { const y = 4.9 + f * 3.25; win(D, 0.1, y, z, 1.9, 2.4, { cols: 2, rows: 1, frame: IRON, sill: false, lit: (f + (z > 0 ? 1 : 0)) % 3 === 0 }); D.box(0.6, y - 0.12, z, 1.1, 0.14, 2.5, IRON); for (let i = 0; i <= 10; i++) D.beam([1.1, y, z - 1.2 + i * 0.24], [1.1, y + 1, z - 1.2 + i * 0.24], i % 10 ? 0.03 : 0.05, IRON); D.beam([1.1, y + 1, z - 1.2], [1.1, y + 1, z + 1.2], 0.05, IRON); for (const s of [1, -1]) D.beam([0.1, y + 1, z + s * 1.2], [1.1, y + 1, z + s * 1.2], 0.05, IRON); } } void p;
}
/** 1540, from 1877: a cast iron storefront, the year in stone, an oval in the parapet. */
function n1540(k: Kit) {
  const [p, D, w, H] = front(k, [-2168.62, 1176.42, -2174.23, 1171.65], 21.8), red = 0x74332c, iron = 0x6b2d28, t = 0xcbbd9e;
  crown(D, -0.3, 0.08, H - 0.6, [[-1.7, H + 0.75], [1.7, H + 0.75]], red, B, t); for (const e of [-1, 1]) { D.box(0, H + 0.35, e * (w / 2 - 0.4), 0.5, 0.9, 0.8, red, B, 'b'); D.box(0, H + 0.85, e * (w / 2 - 0.4), 0.6, 0.14, 0.92, t, CUT); }
  D.tube([[0.04, H + 0.1, 0], [0.18, H + 0.1, 0]], [[0.32, 0.45], [0.26, 0.38]], 12, t, CUT); p.board(1.15, 0.42, words('1877', '#6b5c42', '#cbbd9e'), 0.13, 8.06, 0);
  D.box(0.16, 3.95, 0, 0.32, 0.5, w, iron, 0, 'k'); D.box(0.26, 4.3, 0, 0.5, 0.16, w + 0.1, iron, 0, 'k'); dentils(D, 0.3, 3.95, -w / 2, w / 2, 0x82403a, 0.45, 0.14);
  for (const z of [-w / 2 + 0.2, -1.25, 1.25, w / 2 - 0.2]) { D.cyl(0.2, z, 0.35, 3.3, 0.13, 0.11, 8, iron, M.GLOSS, false); D.box(0.2, 0.18, z, 0.36, 0.36, 0.36, iron, 0, 'kb'); D.tube([[0.2, 3.3, z], [0.2, 3.5, z], [0.2, 3.7, z]], [0.12, 0.2, 0.26], 8, 0x82403a, 0); }
}
/** The Bell of 1912, a movie house of one floor: cream and blue, two round doorways, a cartouche. */
function bell(k: Kit) {
  const [p, D, w, H] = front(k, [-2158.43, 1158.67, -2146.77, 1168.52], 12.8), c = 0xe6dcc6, blue = 0x86aec4, g = 3.9;
  slab(D, -w / 2, w / 2, 4.35, H, 0.14, c); for (const s of [1, -1]) { slab(D, s * g, s * (w / 2), 0, 4.4, 0.14, c); slab(D, s * (g + 0.12), s * (g + 0.75), 0.6, 4.9, 0.2, blue); slab(D, s * (w / 2 - 0.75), s * (w / 2 - 0.15), 0.6, 4.9, 0.2, blue); slab(D, s * g, s * (w / 2), 0, 0.6, 0.24, 0x5d7f96);
    const z = s * (g + 1.85), r = 0.82; D.quad([0.17, 0.05, z + r], [0.17, 0.05, z - r], [0.17, 2.7, z - r], [0.17, 2.7, z + r], GLASS, M.WINDOW); arc(D, 0.15, 2.7, z, 0, r, 0.02, GLASS, M.WINDOW, 0, Math.PI, 10); arc(D, 0.12, 2.7, z, r, r + 0.24, 0.16, 0xd2c5a8, CUT, 0, Math.PI, 12); for (const e of [1, -1]) D.box(0.2, 1.35, z + e * (r + 0.12), 0.16, 2.7, 0.24, 0xd2c5a8, CUT, 'kb'); strip(D, 0.2, z - 0.05, z + 0.05, 0.05, 2.7, 0x2b3a34); strip(D, 0.2, z - r, z + r, 2.6, 2.75, 0x2b3a34); D.tube([[0.16, 3.62, z], [0.32, 3.72, z]], [0.2, 0.12], 6, 0xd2c5a8, CUT); }
  glaze(D, 0.05, 0.5, 4.35, -g, g, 8, 3, { glass: 0x35403f, bar: 0x2f4238, seed: 9, wide: 0.12 }); slab(D, -g, g, 0, 0.5, 0.12, 0x2f4238); slab(D, -g, g, 4.25, 4.55, 0.24, 0xd2c5a8);
  for (const z of [-5.6, -2.6, 2.6, 5.6]) { D.tube([[0.14, 5.35, z], [0.22, 5.35, z]], [0.34, 0.3], 14, 0xcdb27a, CUT); D.ball(0.22, 5.35, z, 0.08, 0.17, 0.17, 8, 0x8a7443, 0); } for (const z of [-4.1, 0, 4.1]) slab(D, z - 0.95, z + 0.95, 5.05, 5.65, 0.17, blue);
  cornice(D, 0.14, H - 0.95, 0, w, 0.4, 0.4, 0xd2c5a8, { step: 0.55, code: CUT }); crown(D, -0.25, 0.16, H - 0.6, [[-w / 2, H - 0.1], [-2.3, H - 0.1], ...bow(-2.2, 2.2, H + 0.6, 0.35, 6), [2.3, H - 0.1], [w / 2, H - 0.1]], c, CUT, 0xd2c5a8); p.board(3.3, 0.5, words('BELL THEATER', '#5d6f7c', '#e6dcc6'), 0.19, H + 0.3, 0);
}

/** 1462: the whole front one square bay of grey pressed metal, full of garlands. */
function n1462(k: Kit) {
  const [p, D, w, H] = front(k, [-2037.54, 1288.72, -2042.68, 1283.96], 18.0), v = w - 1.5, c = 0xe3ded2, l = 0xf0ece2, T = H + 0.5, red = 0x7d2f2a;
  oriel(p, slant(0, v, 0.75, 0.8), 4.55, T, { body: c, trim: l, rows: [[5.35, 2.1], [8.75, 2.1]], panes: 1.5, frame: 0x1f2224, panel: 0xd9d3c5, tail: 0.35 }); for (let i = 0; i < 9; i++) D.box(0.7, 4.42, -v / 2 + 0.75 + ((v - 1.5) * i) / 8, 0.16, 0.24, 0.22, red, 0, 'kt');
  p.board(v - 1.7, 0.72, garland(3, '#e3ded2', '#7d2f2a', '#25272a', '#f0ece2'), 0.81, 8.05, 0); p.board(v - 1.7, 0.95, fret(9, 4, '#e3ded2', '#2b2e31', 'x'), 0.81, T - 1.05, 0); p.board(v - 1.7, 0.34, garland(3, '#e3ded2', '#25272a', '#25272a'), 0.82, 11.3, 0);
  for (const e of [-1, 1]) { knob(D, 0.5, T + 0.2, e * (v / 2 - 0.1), 0.16, 0.26, l); D.box(0.2, H - 0.2, e * (w / 2 - 0.3), 0.4, 1.8, 0.5, l, CUT, 'k'); for (const y of [5.4, 6.9, 8.6, 10.1]) D.box(0.06, y, e * (w / 2 - 0.35), 0.12, 0.3, 0.7, l, CUT, 'k'); }
}
/** 1474, front of 1913: brown brick, two rows of four panes, a panel of brick teeth and a parapet with raised shoulders. */
function n1474(k: Kit) {
  const [, D, w, H] = front(k, [-2066.75, 1263.79, -2072.05, 1259.18], 18.9), c = 0x866a5b, l = 0xc0b5a0, frame = 0x2c4149; slab(D, -w / 2, w / 2, 4.2, H - 0.1, 0.1, c, B);
  rows(D, 0.1, [4.95, 8.55].map((y) => ({ y, h: 2.35, at: [[0, w - 1.5]], cols: 4, trim: l, frame }))); for (const s of [1, -1]) { D.box(0.14, 6.0, s * (w / 2 - 0.35), 0.2, 9.4 - 4.2, 0.5, 0x7a5f52, B, 'k'); D.box(0.16, 11.35, s * (w / 2 - 0.55), 0.14, 0.3, 0.9, l, CUT, 'k'); }
  for (const y of [7.75, 11.2]) D.box(0.13, y, 0, 0.26, 0.2, w, l, CUT, 'k'); dentils(D, 0.12, H - 0.75, -w / 2 + 0.7, w / 2 - 0.7, 0x6f564a, 0.5, 0.26);
  crown(D, -0.25, 0.14, H - 0.4, [[-w / 2, H + 0.1], [-w / 2 + 0.9, H + 0.1], [-w / 2 + 0.92, H + 0.55], [-1.6, H + 0.55], [-1.58, H + 0.75], [1.58, H + 0.75], [1.6, H + 0.55], [w / 2 - 0.92, H + 0.55], [w / 2 - 0.9, H + 0.1], [w / 2, H + 0.1]], c, B, l); for (const e of [-0.7, 0.7]) D.box(0.2, H + 0.5, e, 0.1, 0.45, 0.3, l, CUT, 'k');
}
/** 1478: smooth pale stone, windows in two pairs, carved arches under them, a deep black cornice that ends in scrolls. */
function n1478(k: Kit) {
  const [, D, w, H] = front(k, [-2072.34, 1258.27, -2077.65, 1253.65], 18.9), c = 0xd6ccb4, l = 0xc4b99f, dark = 0x26282b, frame = 0x33474f; slab(D, -w / 2, w / 2, 4.2, H - 0.2, 0.1, c);
  const at: [number, number][] = [2.45, 1.25, -1.25, -2.45].map((z) => [z * (w / 7.4), 0.8]); rows(D, 0.1, [{ y: 5.2, h: 2.2, at, trim: l, frame }, { y: 9.0, h: 2.1, at, trim: l, frame }]);
  for (const s of [1, -1]) { const z = s * 1.85 * (w / 7.4); arc(D, 0.1, 6.55, z, 1.25, 1.5, 0.12, l, CUT, 0.75, Math.PI - 0.75, 8); D.box(0.16, 8.05, z, 0.16, 0.3, 0.26, l, CUT, 'k'); for (const e of [-1.05, 1.05]) strip(D, 0.14, z + e - 0.03, z + e + 0.03, 8.9, 11.2, frame); } for (const y of [4.95, 8.75, 11.5]) D.box(0.12, y, 0, 0.24, 0.14, w, l, CUT, 'k');
  D.box(0.16, H - 1.0, 0, 0.3, 1.1, w, dark, 0, 'k'); for (let i = 0; i < 7; i++) { const z = w / 2 - (w * (i + 0.5)) / 7; D.box(0.45, H - 0.75, z, 0.5, 0.5, 0.3, 0x34373b, 0, 'k'); D.box(0.33, H - 1.25, z, 0.1, 0.3, 0.55, 0x3a3e42, 0, 'k'); } D.box(0.5, H - 0.32, 0, 1.0, 0.36, w + 0.2, dark, 0, 'k'); D.box(0.55, H - 0.08, 0, 1.15, 0.16, w + 0.3, 0x34373b, 0);
  for (const s of [1, -1]) { D.box(0.4, H - 0.95, s * (w / 2 - 0.05), 0.75, 1.3, 0.36, dark, 0, 'k'); D.tube([[0.72, H - 1.65, s * (w / 2 - 0.23)], [0.72, H - 1.65, s * (w / 2 + 0.13)]], [0.26, 0.26], 8, 0x34373b, 0); }
}
/** 1521, from 1910: white glazed brick, dark steel windows across both bays, green brackets under a parapet that swings up twice. */
function n1521(k: Kit) {
  const [, D, w, H] = front(k, [-2117.58, 1193.07, -2107.13, 1202.09], 19.7), c = 0xdfe0da, green = 0x6f9a80, frame = 0x2b2f30, u = w / 2, E = H - 1.0; slab(D, -w / 2, w / 2, 4.1, H - 0.3, 0.1, c);
  for (const s of [1, -1]) { const z = (s * u) / 2; for (const y of [5.0, 9.0]) { D.box(0.13, y - 0.1, z, 0.26, 0.14, u - 1.0, 0xb9bdb4, CUT, 'k'); win(D, 0.1, y, z, u - 1.3, 2.75, { trim: c, frame, cols: 5, rows: 2, sill: false, bar: 0.1, lit: y > 6 === s > 0 }); strip(D, 0.17, z - u / 2 + 0.65, z + u / 2 - 0.65, y + 1.95, y + 2.05, frame); }
    crown(D, -0.25, 0.14, E, [[z - u / 2, H + 0.05], [z - u / 2 + 0.55, H + 0.05], [z - u / 2 + 0.6, H + 0.3], ...bow(z - u / 2 + 0.7, z - 0.75, H + 0.3, 0.25, 4), [z - 0.7, H + 1.15], [z + 0.7, H + 1.15], ...bow(z + 0.75, z + u / 2 - 0.7, H + 0.3, 0.25, 4), [z + u / 2 - 0.6, H + 0.3], [z + u / 2 - 0.55, H + 0.05], [z + u / 2, H + 0.05]], c, CUT, green); }
  D.box(0.24, E - 0.3, 0, 0.3, 0.22, w, green, 0, 'k'); for (const z of [w / 2 - 0.35, 0, -w / 2 + 0.35]) { D.box(0.24, E - 0.75, z, 0.32, 1.1, 0.42, green, 0, 'k'); D.box(0.2, E - 1.6, z, 0.2, 0.6, 0.26, green, 0, 'k'); } for (let i = 1; i < 10; i++) if (i !== 5) D.box(0.2, E - 0.55, w / 2 - (w * i) / 10, 0.18, 0.3, 0.14, green, 0, 'k');
}
/** 1440, from the 1880s: red piers with stone caps, stepped stone hoods, flat arches a floor higher, a grey metal cornice with small gables. */
function n1440(k: Kit) {
  const [, D, w, H] = front(k, [-1985.31, 1333.18, -1990.62, 1328.72], 19.9), red = 0x7f3a30, t = 0xc9bda6, iron = 0x4c4f4d, dark = 0x3d403f, frame = 0x2a2522, at = [w * 0.31, 0, -w * 0.31], q = 0.52, T = H - 1.75;
  slab(D, -w / 2, w / 2, 4.1, T, 0.08, red, B);
  for (const [i, z] of at.entries()) {
    win(D, 0.1, 4.75, z, 1.0, 2.25, { trim: t, frame, cols: 1, rows: 2, sill: false, lit: i === 1 }); win(D, 0.1, 8.35, z, 1.0, 1.95, { trim: t, frame, cols: 1, rows: 2, lit: i === 0 }); win(D, 0.1, 11.42, z, 0.85, T - 11.5, { trim: red, frame: 0xb9b6ac, cols: 1, rows: 2, sill: false });
    for (const s of [1, -1]) { D.box(0.17, 6.95, z + s * (q + 0.14), 0.18, 0.7, 0.28, t, CUT, 'k'); D.box(0.17, 7.4, z + s * (q - 0.08), 0.18, 0.5, 0.4, t, CUT, 'k'); D.box(0.17, 10.35, z + s * (q + 0.1), 0.18, 0.45, 0.24, t, CUT, 'k'); strip(D, 0.1, z + s * 0.72 - 0.05, z + s * 0.72 + 0.05, 11.35, T, 0x4a241f); }
    D.box(0.17, 7.6, z, 0.18, 0.5, 0.8, t, CUT, 'k'); D.box(0.19, 7.68, z, 0.24, 0.46, 0.26, t, CUT, 'k'); arc(D, 0.08, 9.62, z, 0.85, 1.22, 0.18, t, CUT, 0.95, Math.PI - 0.95, 8);
    D.tri([0.3, T + 0.42, z + 0.6], [0.3, T + 0.42, z - 0.6], [0.3, T + 0.72, z], 0x5d6160); run(D, 0.18, [[z - 0.65, T + 0.42], [z, T + 0.76], [z + 0.65, T + 0.42]], 0.08, 0.16, iron);
  }
  const P = [w / 2 - 0.2, w * 0.155, -w * 0.155, -w / 2 + 0.2]; for (const [i, z] of P.entries()) { const e = i % 3 === 0 ? 0.4 : 0.62; slab(D, z - e / 2, z + e / 2, 7.05, 10.45, 0.2, red, B); D.box(0.13, 10.55, z, 0.26, 0.34, e + 0.08, t, CUT, 'k'); D.box(0.11, 6.92, z, 0.22, 0.22, e + 0.06, t, CUT, 'k'); }
  D.box(0.12, 11.3, 0, 0.24, 0.16, w, t, CUT, 'k'); slab(D, -w / 2, w / 2, T, H - 0.35, 0.2, iron); D.box(0.16, T + 0.08, 0, 0.32, 0.18, w, dark, 0, 'k'); dentils(D, 0.34, H - 0.62, -w / 2 + 0.2, w / 2 - 0.2, 0x5d6160, 0.24, 0.12);
  for (const z of P) { D.box(0.36, H - 0.7, z, 0.5, 0.66, 0.26, iron, 0, 'k'); D.box(0.28, H - 1.25, z, 0.3, 0.55, 0.2, dark, 0, 'k'); } D.box(0.42, H - 0.22, 0, 0.9, 0.3, w + 0.16, dark, 0); D.box(0.48, H - 0.02, 0, 1.0, 0.12, w + 0.24, iron, 0);
}
/** 1302, from 1914: on both end piers a stone panel with two flowers on stems. */
function n1302(k: Kit) {
  const [, D, w, H] = front(k, [-1633.22, 1634.24, -1638.52, 1629.78], 19.3), t = 0xb9afa0;
  for (const s of [1, -1]) { const z = s * (w / 2 - 0.42); D.box(0.1, H - 1.75, z, 0.2, 1.5, 0.62, t, CUT, 'k'); D.box(0.16, H - 0.95, z, 0.32, 0.26, 0.86, t, CUT, 'k'); D.box(0.15, H - 2.6, z, 0.3, 0.36, 0.44, t, CUT, 'k'); for (const e of [0.16, -0.16]) { D.tube([[0.18, H - 1.3, z + e], [0.3, H - 1.3, z + e]], [0.17, 0.12], 8, 0xc9c0b0, CUT); D.box(0.23, H - 1.85, z + e * 0.6, 0.08, 0.9, 0.08, 0xc9c0b0, CUT, 'k'); } }
}
/** Zuehlke's house, 1891: a rounded bay of red metal, which the map has in its outline. */
function n1439(k: Kit) {
  const p = k.wall(-1968.91, 1320.66, -1963.3, 1324.98), H = 21.5 + 0.55 - p.y, L = (x: number, z: number): XZ => { const [u, , v] = p.local(x, 0, z); return [u, v]; }, a = L(-1966.63, 1322.51), b = L(-1963.3, 1324.98), zm = (a[1] + b[1]) / 2, r = (a[1] - b[1]) / 2, d = 0.25 + Math.max(L(-1966.49, 1323.88)[0], L(-1964.68, 1325.27)[0]);
  const ring: XZ[] = Array.from({ length: 6 }, (_, i) => { const t = (Math.PI * i) / 5; return [Math.sin(t) ** 0.6 * d, zm + Math.cos(t) * (r + 0.12)]; });
  oriel(p, ring, 4.55, H - 0.05, { body: 0xb4b9b6, trim: 0xcdd0ca, rows: [[5.4, 2.0], [8.7, 2.0], [12.0, 1.9]], frame: 0x5a6163, panel: 0xa7adab, roof: 0x9fa5a3 });
  const D = p.draw; run(D, d + 0.05, [[zm - 1.0, 7.75], [zm, 8.35], [zm + 1.0, 7.75]], 0.14, 0.12, 0xcdd0ca); for (let i = 0; i < 9; i++) { const t = (Math.PI * (i + 0.5)) / 9; D.box(Math.sin(t) ** 0.6 * (d + 0.05), H + 0.3, zm + Math.cos(t) * r, 0.2, 0.45, 0.2, 0xcdd0ca); }
}
/** Niederman, furniture and carpets: a storefront of white terra cotta from 1922 under the brick of 1886. */
function n1459(k: Kit) {
  const [p, D, w] = front(k, [-2021.21, 1274.85, -2010.48, 1284.99], 20.8), y = 4.75, c = 0xe3dac6;
  slab(D, -w / 2, w / 2, 3.55, y, 0.26, c); for (const s of [1, -1]) { slab(D, s * (w / 2 - 0.62), s * (w / 2), 0, 3.6, 0.26, c); p.board(0.4, 3.2, fret(1, 9, '#d6ccb4', '#9b8e72', 'o'), 0.28, 1.95, s * (w / 2 - 0.31), { key: 'rose' }); }
  cornice(D, 0.26, y - 0.1, 0, w, 0.34, 0.34, 0xd2c8b0, { code: CUT, ends: 0.05 }); p.board(5.2, 0.72, words('NIEDERMAN', '#4f7396', '#e3dac6', { weight: 400 }), 0.28, 4.13, 0); for (const s of [1, -1]) p.board(3.4, 0.6, garland(2, '#e3dac6', '#cdbf9f', '#8f8265'), 0.28, 4.13, s * 4.6, { key: 'swag' });
  strip(D, 0.03, -w / 2 + 0.6, w / 2 - 0.6, 2.85, 3.55, 0x2b2d2f, M.GLOSS);
}
/** 1463, from 1929: pale stone with waves and the sun cut into it. */
function n1463(k: Kit) {
  const [p, D, w, H] = front(k, [-2026.51, 1270.27, -2021.78, 1274.22], 13.2), c = 0xcfc9ba; slab(D, -w / 2, w / 2, 4.2, H - 0.2, 0.16, c); slab(D, -w / 2, -w / 2 + 0.5, 0, 4.2, 0.2, c); slab(D, w / 2 - 0.5, w / 2, 0, 4.2, 0.2, c);
  glaze(D, 0.18, 4.95, 7.0, -1.35, 1.35, 3, 2, { glass: 0x3b474e, bar: 0x2b2d2f, seed: 2 });
  for (const s of [1, -1]) p.board(1.25, 2.3, (a, W, Y) => { box(a, 0, 0, W, Y, '#c3bcab'); a.save(); if (s < 0) { a.translate(W, 0); a.scale(-1, 1); } a.strokeStyle = '#e4dfd2'; a.lineWidth = W * 0.035; for (let i = 0; i < 9; i++) { a.beginPath(); a.moveTo(W, 0); a.lineTo(W - W * 1.7 * Math.sin(i * 0.19), Y * 0.95 * Math.cos(i * 0.19)); a.stroke(); } a.fillStyle = '#e4dfd2'; a.beginPath(); a.arc(W, 0, W * 0.32, 0, 7); a.fill(); for (const [q, r, col] of [[0.98, 0.62, '#8e8778'], [1, 0.55, '#dcd6c8'], [1.02, 0.4, '#b4ad9c']] as [number, number, string][]) { a.fillStyle = col; a.beginPath(); a.arc(W * 0.35, Y * q, W * r, 0, 7); a.fill(); } a.lineWidth = W * 0.08; a.strokeStyle = '#8e8778'; for (const [u, v, r] of [[0.62, 0.42, 0.16], [0.4, 0.26, 0.12]]) { a.beginPath(); a.arc(W * u, Y * v, W * r, 0.4, 5.2); a.stroke(); } a.restore(); a.strokeStyle = '#8e8778'; a.lineWidth = 3; a.strokeRect(2, 2, W - 4, Y - 4); }, 0.18, 5.95, s * 2.2, { px: 90 });
  crown(D, -0.3, 0.16, H - 0.5, [[-w / 2, H - 0.15], [-1.7, H - 0.15], [-1.69, H + 0.25], [-0.9, H + 0.25], [-0.89, H + 0.6], [0.89, H + 0.6], [0.9, H + 0.25], [1.69, H + 0.25], [1.7, H - 0.15], [w / 2, H - 0.15]], c); for (const z of [-0.45, 0, 0.45]) slab(D, z - 0.1, z + 0.1, H - 0.9, H + 0.4, 0.24, 0xddd7c9);
}
/** Fitzgerald's house by Frederick Schock, 1895: yellow brown brick, a row of wreaths, a dark green bay. */
function n1467(k: Kit) {
  const [p, D, w, H] = front(k, [-2032.94, 1265.89, -2027.34, 1270.67], 17.3), g = 0x2f4238, z = -w / 2 + 2.0;
  oriel(p, slant(z, 3.3, 1.0), 4.7, H - 2.15, { body: g, trim: 0x3d5447, rows: [[5.4, 2.0], [8.5, 1.65]], frame: 0x24332b, panel: 0x3a5044, roof: 0x24332b });
  p.board(w - 0.5, 0.62, (c, W, Y) => { box(c, 0, 0, W, Y, '#94714f'); c.strokeStyle = '#d9c39a'; c.lineWidth = Y * 0.12; for (let i = 0; i < 6; i++) { const x = (W * (i + 0.5)) / 6; c.beginPath(); c.arc(x, Y * 0.52, Y * 0.27, -1.1, Math.PI + 1.1); c.stroke(); } }, 0.06, H - 1.35, 0);
  const u = w / 2 - 1.7; shellTop(D, 0.02, H - 2.85, u, 0.62, 0.2, 0xc09a6c, 0xa67f55, 0xb58f63, 8); D.box(0.12, H - 2.92, u, 0.24, 0.16, 1.7, 0xb58f63, CUT, 'k');
}

// ------------------------------------------------------------ 1200 and 1300 blocks ----
/** 1391: four floors behind a flat bay of painted metal, beside a strip of brick. */
function n1391(k: Kit) {
  const [p, , w, H] = front(k, [-1848.72, 1422.69, -1843.43, 1427.14], 20.1);
  oriel(p, square(w / 2 - 2.4, 4.5, 0.3), 4.35, H - 0.35, { body: 0xb08a82, trim: 0xc29b92, rows: [[5.0, 2.1], [8.3, 2.1], [11.6, 2.1]], panes: 1.05, frame: 0xb08d55, panel: 0xa37d76, tail: 0.1 });
}
/** Friend's house, 1894: rough limestone, a pointed gable over the left pair of windows. */
function n1389(k: Kit) {
  const [, D, w, H] = front(k, [-1842.88, 1427.95, -1837.44, 1432.56], 17.5), z = w / 2 - 1.95, c = 0xb0a897;
  gable(D, z, 3.3, H - 0.1, 2.3, -0.35, 0.16, c, M.HEWN, 0xc2baa8); knob(D, -0.1, H + 2.6, z, 0.17, 0.3, 0xc2baa8); D.box(0.1, H - 0.35, 0, 0.2, 0.3, w, 0xc2baa8, CUT, 'k'); for (const e of [w / 2 - 0.3, z - 1.9, -w / 2 + 0.3]) { D.box(-0.05, H + 0.2, e, 0.55, 0.7, 0.55, c, M.HEWN, 'b'); D.box(-0.05, H + 0.6, e, 0.66, 0.12, 0.66, 0xc2baa8, CUT); }
}
/** 1360, on the corner of Wood Street: stone posts with balls on the corners of the cornice. */
function n1360(k: Kit) {
  const [, D, w, H] = front(k, [-1786.40, 1502.72, -1792.00, 1497.94], 17.2);
  for (const [x, z] of [[0.05, w / 2 - 0.35], [0.05, -w / 2 + 0.35], [-22.6, w / 2 - 0.35]]) { D.box(x, H + 0.25, z, 0.75, 1.1, 0.75, 0xb9ac92, CUT, 'b'); D.box(x, H + 0.85, z, 0.95, 0.16, 0.95, 0xcabda2, CUT); D.tube([[x, H + 0.9, z], [x, H + 1.15, z], [x, H + 1.35, z], [x, H + 1.75, z]], [0.36, 0.2, 0.3, 0.02], 8, 0xcabda2, CUT); }
  for (const s of [1, -1]) D.box(0.12, 2.0, s * (w / 2 - 0.2), 0.24, 4.0, 0.4, IRON, M.GLOSS, 'kb'); D.box(0.16, 3.95, 0, 0.32, 0.4, w, IRON, M.GLOSS, 'k');
}
/** C. Schroeder, 1885: the name in a half circle of red clay over the middle window. */
function n1323(k: Kit) {
  const [p, D, , H] = front(k, [-1691.74, 1556.97, -1686.44, 1561.58], 18.0), t = 0xcdbd9c, y = H - 0.95, r = 1.0;
  D.box(0.06, H - 0.1, 0, 0.3, 2.3, 3.0, 0x8a5241, B, 'b'); crown(D, -0.2, 0.22, H + 1.0, [[-1.5, H + 1.15], [1.5, H + 1.15]], 0x8a5241, B, t); D.box(0.26, H + 0.5, 0, 0.16, 1.1, 0.9, t, CUT, 'k');
  p.board(2 * r, r, (c, W, Y) => { box(c, 0, 0, W, Y, '#8a4433'); write(c, '1885', W / 2, Y * 0.36, W * 0.5, Y * 0.24, '#d9b48f', { font: SERIF }); write(c, 'C. SCHROEDER', W / 2, Y * 0.76, W * 0.86, Y * 0.24, '#d9b48f', { font: SERIF }); }, 0.24, y + r / 2, 0, { px: 110 });
  arc(D, 0.2, y, 0, r, r + 0.36, 0.14, t, CUT, 0, Math.PI, 12); for (const s of [1, -1]) { D.box(0.24, y - 0.2, s * (r + 0.28), 0.22, 0.4, 0.75, t, CUT, 'k'); knob(D, 0.36, y - 0.42, s * (r + 0.45), 0.14, 0.16, 0x4a403a); for (const e of [0.12, 0.34, 0.56]) D.box(0.08, y - 1.6, s * (r + e - 0.02), 0.16, 2.5, 0.12, 0x7f4837, B, 'kb'); }
}
/** Rabinovitch & Ogus, milliners: glass across the whole front, green tiles around it, flowers on a bowed parapet. */
function n1308(k: Kit) {
  const [p, D, w, H] = front(k, [-1644.88, 1624.40, -1650.33, 1619.78], 20.1), g = 0x86a894, i = w / 2 - 0.95, E = H - 1.4;
  slab(D, -w / 2, w / 2, 3.9, 4.75, 0.2, TERRA); slab(D, -w / 2, w / 2, 8.2, 8.75, 0.2, TERRA); slab(D, -w / 2, w / 2, 12.0, E, 0.2, TERRA); for (const s of [1, -1]) { slab(D, s * i, s * (w / 2), 0, E, 0.24, TERRA); for (const [a, b] of [[4.75, 8.2], [8.75, 12.0]]) slab(D, s * (i - 0.14), s * i, a, b, 0.18, g, M.GLOSS); p.board(0.4, 1.9, garland(1, '#dfe0cf', '#86a894', '#b06d63'), 0.26, E - 1.0, s * (w / 2 - 0.47), { key: 'drop' }); }
  for (const [a, b] of [[4.75, 8.2], [8.75, 12.0]]) { glaze(D, 0.06, a + 0.12, b - 0.12, -i, i, 5, 3, { glass: 0x323c43, bar: IRON, seed: a }); for (const y of [a + 0.06, b - 0.06]) D.box(0.09, y, 0, 0.18, 0.14, 2 * i, g, M.GLOSS, 'k'); }
  dentils(D, 0.24, E - 0.32, -w / 2, w / 2, 0xd5ccb8, 0.42, 0.24); D.box(0.2, E - 0.08, 0, 0.44, 0.22, w + 0.1, 0xd5ccb8, CUT, 'k'); crown(D, -0.25, 0.18, E, [[-w / 2, E + 0.75], [-w / 2 + 0.7, E + 0.75], ...bow(-w / 2 + 0.75, w / 2 - 0.75, E + 0.8, 1.0, 10), [w / 2 - 0.7, E + 0.75], [w / 2, E + 0.75]], TERRA, CUT, 0xd5ccb8);
  p.board(3.6, 1.05, (c, W, Y) => { box(c, 0, 0, W, Y, '#e6dfcf'); for (let n = -7; n <= 7; n++) for (let j = 0; j < 3; j++) { const x = W / 2 + n * W * 0.062, y = Y * (0.86 - (1 - (n / 8) ** 2) * 0.24 * j); c.fillStyle = (n + j) % 3 ? '#86a894' : '#b5746a'; c.beginPath(); c.ellipse(x, y, W * 0.026, Y * 0.085, n * 0.2, 0, 7); c.fill(); } c.fillStyle = '#efe9da'; c.beginPath(); c.ellipse(W / 2, Y * 0.52, W * 0.1, Y * 0.36, 0, 0, 7); c.fill(); c.strokeStyle = '#b5746a'; c.lineWidth = 3; c.stroke(); write(c, 'R·O', W / 2, Y * 0.52, W * 0.14, Y * 0.3, '#5d7f6c', { font: SERIF }); }, 0.2, E + 0.75, 0);
}

// ------------------------------------------------------------ the department stores ----
/** A front that is drawn whole above the shops: `rows` of windows from left to right. */
interface Row { y: number; h: number; /** Middles along the wall and widths. */ at: [number, number][]; cols?: number; arch?: boolean; trim: number; frame: number; head?: number; lit?: number }
function rows(D: Shape, x: number, R: Row[]) {
  R.forEach((r, j) => r.at.forEach(([z, w], i) => {
    const on = (i * 5 + j * 3) % (r.lit ?? 4) === 0;
    if (r.arch) { const q = w / 2, s = r.y + r.h - q; strip(D, x + 0.02, z - q, z + q, r.y, s, GLASS, on ? M.WINDOW : M.GLASS); arc(D, x, s, z, 0, q, 0.02, GLASS, on ? M.WINDOW : M.GLASS, 0, Math.PI, 8); arc(D, x, s, z, q, q + 0.26, 0.14, r.trim, CUT, 0, Math.PI, 10); for (const e of [-q, q]) strip(D, x + 0.05, z + e - 0.05, z + e + 0.05, r.y, s, r.frame); strip(D, x + 0.055, z - q, z + q, s - 0.35, s - 0.27, r.frame); D.box(x + 0.09, r.y - 0.09, z, 0.18, 0.18, w + 0.3, r.trim, CUT, 'k'); }
    else win(D, x, r.y, z, w, r.h, { trim: r.trim, frame: r.frame, cols: r.cols ?? 1, rows: 2, head: r.head ?? 0, lit: on, bar: (r.cols ?? 1) > 2 ? 0.11 : 0.055 });
  }));
}
/** n windows of one width, evenly over a wall. */
const even = (W: number, n: number, w: number, edge = 0.6): [number, number][] => Array.from({ length: n }, (_, i) => [W / 2 - edge - ((W - edge * 2) * (i + 0.5)) / n, w]);

/** Moeller Brothers, 1895: limestone, nine windows a floor, round ones at the top, a heavy dark cornice. */
function moeller(k: Kit) {
  const [, D, w, H] = front(k, [-1575.54, 1682.09, -1590.06, 1669.33], 25), c = 0xaea696, l = 0xc3bbaa, dark = 0x2b2c2e;
  slab(D, -w / 2, w / 2, 4.15, H - 0.2, 0.1, c, M.STONE); for (const [y, h, d] of [[4.3, 0.4, 0.26], [8.75, 0.3, 0.2], [9.4, 0.2, 0.26], [13.1, 0.3, 0.2], [13.75, 0.2, 0.26], [17.6, 0.24, 0.24]]) D.box(d / 2, y, 0, d, h, w, l, CUT, 'k');
  const at = even(w, 9, 1.15, 0.5); rows(D, 0.1, [{ y: 5.35, h: 2.9, at, trim: l, frame: dark, head: 0.24 }, { y: 9.75, h: 2.8, at, trim: l, frame: dark, head: 0.24 }, { y: 14.1, h: 2.75, at, trim: l, frame: dark, arch: true }]);
  cornice(D, 0.1, H - 1.35, 0, w, 1.15, 1.25, dark, { step: 1.0, ends: 0.35 }); for (const s of [1, -1]) D.box(0.35, H - 0.75, s * (w / 2 - 0.2), 0.9, 1.6, 0.4, dark, 0, 'k');
}
/** Palatine Building, 1913: two floors of white terra cotta, red brick over them, white bands under and over the last floor. */
function palatine(k: Kit) {
  const c = 0xdcd5c5, red = 0x874538, frame = 0x26282a;
  for (const [w, n] of [[[-1607.33, 1655.94, -1613.23, 1650.86], 3], [[-1613.23, 1650.86, -1633.38, 1673.86], 10]] as [[number, number, number, number], number][]) {
    const [, D, W, H] = front(k, w, 34.4); slab(D, -W / 2, W / 2, 3.9, 8.7, 0.16, c); slab(D, -W / 2, W / 2, 8.7, H - 0.3, 0.1, red, B);
    const at = even(W, n, 1.25, 0.5), u = (W - 1) / n; rows(D, 0.16, [{ y: 5.0, h: 2.75, at: even(W, n, u - 0.55, 0.5), cols: 3, trim: c, frame }]); rows(D, 0.1, Array.from({ length: 6 }, (_, i) => ({ y: 9.55 + i * 3.02 + (i === 5 ? 0.45 : 0), h: 1.85, at, trim: c, frame })));
    for (const [y, h, d] of [[4.05, 0.3, 0.34], [8.6, 0.4, 0.42], [24.35, 0.45, 0.3], [24.8, 0.14, 0.44], [H - 1.75, 0.3, 0.3]]) D.box(d / 2, y, 0, d, h, W + d * 0.5, c, CUT, 'k'); slab(D, -W / 2, W / 2, H - 1.5, H - 0.35, 0.18, c); D.box(0.3, H - 0.25, 0, 0.75, 0.26, W + 0.7, c, CUT);
  }
}
/** Iverson's, 1911 and 1919: tan brick, broad windows of dark steel on both streets, a parapet that steps up over every pier. */
function iverson(k: Kit) {
  const c = 0xb08a64, l = 0xcdbfa3, frame = 0x2a2f31;
  for (const [w, n] of [[[-1722.13, 1558.41, -1737.73, 1545.18], 5], [[-1741.83, 1581.58, -1722.13, 1558.41], 7]] as [[number, number, number, number], number][]) {
    const [, D, W, H] = front(k, w, 25), u = (W - 0.8) / n; slab(D, -W / 2, W / 2, 4.2, H - 0.1, 0.1, c, B);
    rows(D, 0.1, [5.35, 9.85, 14.3].map((y, j) => ({ y, h: j === 2 ? 2.7 : 3.0, at: even(W, n, u - 1.05, 0.4), cols: 4, trim: l, frame })));
    for (const y of [5.15, 9.65, 14.1]) D.box(0.16, y, 0, 0.14, 0.2, W, l, CUT, 'k'); D.box(0.14, H - 1.35, 0, 0.26, 0.18, W + 0.1, l, CUT, 'k');
    for (let i = 0; i <= n; i++) { const z = Math.max(-W / 2 + 0.45, Math.min(W / 2 - 0.45, W / 2 - 0.4 - u * i)); D.box(-0.05, H + 0.15, z, 0.46, 0.75, 0.9, c, B, 'b'); D.box(-0.05, H + 0.58, z, 0.58, 0.14, 1.04, l, CUT); D.box(0.16, H - 1.0, z, 0.1, 0.5, 0.5, l, CUT, 'k'); }
  }
}
/** Wieboldt's, 1897 to 1922: red piers from the shops to the cornice, white panels between the floors, three windows to a bay, green capitals. */
function wieboldt(k: Kit) {
  for (const [q, n] of [[[-1613.55, 1625.18, -1606.96, 1631.12], 2], [[-1606.96, 1631.12, -1586.44, 1648.36], 6], [[-1586.44, 1648.36, -1577.4, 1656.18], 3], [[-1577.4, 1656.18, -1574.68, 1658.37], 1]] as [[number, number, number, number], number][]) wieboldtBay(k, q, n);
}
/** A stretch of it: the front is not quite straight. */
function wieboldtBay(k: Kit, wall: [number, number, number, number], n: number) {
  const [, D, w, H] = front(k, wall, 24.8), red = 0x93423a, white = 0xddd6c6, green = 0x5f8a78, frame = 0x2a2c2e, u = w / n, y0 = 5.2, T = H - 1.35;
  slab(D, -w / 2, w / 2, 3.95, y0, 0.24, white); D.box(0.2, y0, 0, 0.4, 0.2, w + 0.1, white, CUT, 'k'); slab(D, -w / 2, w / 2, y0, H - 0.2, 0.08, white);
  const at = Array.from({ length: n }, (_, i) => w / 2 - u * (i + 0.5)), F = [y0 + 0.35, y0 + 4.75, y0 + 9.1];
  for (const [j, y] of F.entries()) for (const [i, z] of at.entries()) { const h = 3.0, g = u - 0.85; strip(D, 0.1, z - g / 2, z + g / 2, y - 0.1, y + h + 0.1, red); for (const e of [-1, 0, 1]) win(D, 0.12, y, z + (e * g) / 3, g / 3 - 0.2, h, { trim: red, frame, cols: 1, rows: 2, sill: false, lit: (i * 3 + j + e) % 5 === 0 }); }
  for (let i = 0; i <= n; i++) { const z = Math.max(-w / 2 + 0.36, Math.min(w / 2 - 0.36, w / 2 - u * i)); slab(D, z - 0.36, z + 0.36, y0, T, 0.3, red); D.box(0.22, y0 + 0.25, z, 0.44, 0.5, 0.9, white, CUT, 'k'); D.box(0.26, T - 0.35, z, 0.42, 0.7, 0.95, green, 0, 'k'); knob(D, 0.46, T - 0.5, z + 0.3, 0.16, 0.2, green); knob(D, 0.46, T - 0.5, z - 0.3, 0.16, 0.2, green); }
  slab(D, -w / 2, w / 2, T, T + 0.45, 0.34, red); cornice(D, 0.1, T + 0.4, 0, w, 0.95, 0.85, red, { step: 0.7, ends: 0.02 }); D.box(-0.05, H - 0.1, 0, 0.5, 0.3, w, red, 0, 'b');
}
/** Krause's, 1898: pressed metal from end to end. A row of broad windows, twelve narrow ones under little pediments, brackets, four low gables. */
function krause(k: Kit) {
  const [, D, w, H] = front(k, [-1714.45, 1538.19, -1692.5, 1556.96], 18.5), sage = 0x7f9585, pale = 0xb4b8bd, green = 0x34604c, frame = 0x4a3a36, u = w / 4; slab(D, -w / 2, w / 2, 4.1, H - 0.1, 0.1, sage); D.box(0.16, 4.25, 0, 0.32, 0.3, w, green, 0, 'k');
  for (let b = 0; b < 4; b++) {
    const c = w / 2 - u * (b + 0.5); rows(D, 0.1, [{ y: 4.85, h: 2.1, at: [[c, u - 0.75]], cols: 5, trim: pale, frame }]); D.box(0.16, 7.15, c, 0.24, 0.26, u - 0.5, pale, 0, 'k'); D.box(0.14, 7.75, c, 0.12, 0.3, u - 0.7, green, 0, 'k');
    for (const e of [-1, 0, 1]) { const z = c + e * (u * 0.295); win(D, 0.12, 8.15, z, 0.95, 2.15, { trim: pale, frame, cols: 1, rows: 1, surround: 0.2, lit: (b * 3 + e) % 4 === 0 }); D.box(0.2, 10.62, z, 0.26, 0.14, 1.75, pale, 0, 'k'); D.tri([0.26, 10.69, z + 0.85], [0.26, 10.69, z - 0.85], [0.26, 11.08, z], pale); run(D, 0.1, [[z - 0.95, 10.68], [z, 11.16], [z + 0.95, 10.68]], 0.1, 0.24, pale); D.box(0.2, 7.98, z, 0.24, 0.16, 1.6, pale, 0, 'k'); }
    gable(D, c, 3.5, H - 0.05, 0.95, -0.2, 0.75, green, 0, 0x3d6f58);
  }
  for (let b = 0; b <= 4; b++) { const z = Math.max(-w / 2 + 0.24, Math.min(w / 2 - 0.24, w / 2 - u * b)); slab(D, z - 0.24, z + 0.24, 4.4, 11.4, 0.26, pale); for (const y of [7.2, 7.95]) D.box(0.2, y, z, 0.4, 0.14, 0.62, pale, 0, 'k'); }
  D.box(0.14, 11.5, 0, 0.28, 0.22, w, pale, 0, 'k'); slab(D, -w / 2, w / 2, 11.6, H - 0.95, 0.14, 0x93a797); D.box(0.42, H - 0.2, 0, 0.94, 0.32, w + 0.3, green, 0); dentils(D, 0.34, H - 0.48, -w / 2, w / 2, green, 0.4, 0.2); const n = 17; for (let i = 0; i < n; i++) { const z = w / 2 - 0.2 - ((w - 0.4) * i) / (n - 1); D.box(0.36, H - 0.75, z, 0.55, 0.8, 0.24, green, 0, 'k'); D.box(0.24, H - 1.25, z, 0.26, 0.35, 0.2, green, 0, 'k'); }
}
/** 1550 N Milwaukee: rows of wide windows from 1919 with two narrow ones in the middle, a white pediment on the parapet. */
function n1550(k: Kit) {
  const [, D, w, H] = front(k, [-2186.69, 1160.77, -2197.69, 1151.65], 20.9), c = 0x7a3d35, l = 0xcdc3ae, frame = 0x2f4a48; slab(D, -w / 2, w / 2, 4.2, H - 0.1, 0.1, c, B);
  rows(D, 0.1, [4.95, 8.45, 11.95].map((y) => ({ y, h: 2.2, at: [[w / 2 - 3.1, 4.6]], cols: 4, trim: l, frame }))); rows(D, 0.1, [4.95, 8.45, 11.95].map((y) => ({ y, h: 2.2, at: [[-w / 2 + 3.1, 4.6]], cols: 4, trim: l, frame }))); rows(D, 0.1, [4.95, 8.45, 11.95].map((y) => ({ y, h: 2.1, at: [[0.85, 0.75], [-0.85, 0.75]], trim: l, frame })));
  for (const y of [4.75, 7.45, 10.95]) D.box(0.13, y, 0, 0.26, 0.16, w, l, CUT, 'k'); for (const s of [1, -1]) for (const y of [7.8, 11.3]) D.box(0.14, y, s * 1.6, 0.14, 0.3, 0.4, l, CUT, 'k');
  D.box(0.16, H - 0.65, 0, 0.32, 0.9, w, l, CUT, 'k'); dentils(D, 0.3, H - 1.0, -w / 2, w / 2, l, 0.45, 0.2); D.box(0.2, H - 0.12, 0, 0.7, 0.2, w + 0.2, l, CUT); gable(D, 0, 4.4, H - 0.05, 1.2, -0.25, 0.3, l, CUT, 0xdad1bd); knob(D, 0, H + 1.5, 0, 0.18, 0.34, l); for (const s of [1, -1]) { D.box(0, H + 0.3, s * (w / 2 - 0.4), 0.6, 0.7, 0.7, l, CUT, 'b'); D.box(0, H + 0.68, s * (w / 2 - 0.4), 0.72, 0.12, 0.82, l, CUT); }
}

// ------------------------------------------------------------ Division Street ----
/** 1201 N Dearborn: two streets of pale terra cotta, green panels between the floors, a garland over every pier. */
function dearborn(k: Kit) {
  const c = 0xd6cdb9, l = 0xe2dac8, green = 0x4c5a4c, side = (w: [number, number, number, number], n: number) => {
    const [p, D, L, H] = front(k, w, 16.2), u = L / n, T = H - 0.1;
    slab(D, -L / 2, L / 2, 3.75, 4.35, 0.2, c); slab(D, -L / 2, L / 2, T - 1.75, T, 0.2, c);
    for (let i = 0; i <= n; i++) { const z = L / 2 - u * i; slab(D, Math.max(-L / 2, z - 0.5), Math.min(L / 2, z + 0.5), i % n ? 3.75 : 0, T - 1.7, 0.26, c); if (i % n) { D.box(0.34, T - 1.25, z, 0.24, 0.9, 0.62, l, CUT, 'k'); knob(D, 0.46, T - 1.7, z, 0.24, 0.42, l, 6); } }
    for (let i = 0; i < n; i++) { const z = L / 2 - u * (i + 0.5), h = u / 2 - 0.5;
      for (const [a, b] of [[4.35, 6.25], [6.95, T - 1.75]]) { const m = 3; for (let j = 0; j < m; j++) { const v = z - h + ((2 * h) * (j + 0.5)) / m; win(D, 0.05, a + 0.08, v, (2 * h) / m - 0.16, b - a - 0.16, { frame: 0x272b2c, cols: 2, rows: 2, sill: false, lit: (i * 3 + j) % 5 === 0 }); } }
      slab(D, z - h, z + h, 6.25, 6.95, 0.12, green, M.GLOSS); p.board(2 * h - 0.5, 0.55, fret(8, 1, '#4c5a4c', '#64745f'), 0.14, 6.6, z, { key: 'panel' }); slab(D, z - h + 0.25, z + h - 0.25, T - 1.35, T - 0.75, 0.24, l); }
    cornice(D, 0.1, T - 0.35, 0, L, 0.5, 0.4, l, { code: CUT, ends: 0.15 }); for (let i = 0; i <= n * 3; i++) D.box(0.35, T + 0.16, L / 2 - (L * i) / (n * 3), 0.28, 0.26, 0.4, l, CUT, 'b');
  };
  side([1672.07, 1738.18, 1672.46, 1774.55], 6); side([1672.46, 1774.55, 1712.76, 1774.11], 7);
}
/** A round door on the reader's left and a round window beside it, with one ring of rough stone over both. */
function doorways(D: Shape, w: number, c: number) {
  const u = w / 4 - 0.05, r = u - 0.3; for (const s of [1, -1]) { arc(D, 0.03, 2.5, s * u, r, r + 0.34, 0.14, c, M.HEWN, 0, Math.PI, 10); arc(D, 0.03, 2.5, s * u, 0, r, 0.03, s > 0 ? 0x3a2c22 : GLASS, s > 0 ? 0 : M.WINDOW, 0, Math.PI, 8); strip(D, 0.06, s * u - r, s * u + r, s > 0 ? 0 : 1.1, 2.5, s > 0 ? 0x4a3527 : GLASS, s > 0 ? 0 : M.WINDOW); }
  strip(D, 0.09, -u - 0.05, -u + 0.05, 1.1, 2.5 + r, 0x2b2f33); strip(D, 0.09, -u - r, -u + r, 2.45, 2.57, 0x2b2f33);
}
/** 47 to 51 E Division, row houses of the 1880s: a curved arch, a black bay under a gable with rays, one under a pointed roof. */
function rowEast(k: Kit) {
  const iron = 0x2b2f33, light = 0x3d4349, stone = 0xb09160;
  {
    const [p, D, w, H] = front(k, [1932.91, 1791.77, 1926.72, 1792.15], 16.9), z = -0.75; D.box(0.1, H - 2.0, 0, 0.2, 3.5, w, iron, M.SHINGLE, 'k'); win(D, 0.2, H - 3.2, w / 2 - 0.95, 0.85, 1.6, { trim: light, frame: light, cols: 1, head: 0.14 });
    oriel(p, slant(z, 3.3, 1.05), 4.5, H - 0.4, { body: iron, trim: light, rows: [[5.3, 2.1], [8.7, 1.9]], frame: 0x4a5057, panel: 0x363c42 }); gable(D, z, 3.6, H - 0.35, 2.7, -0.1, 0.95, iron, 0, light);
    for (let i = 1; i < 8; i++) { const a = (Math.PI * i) / 8; D.beam([1.0, H - 0.15, z], [1.0, H - 0.15 + Math.sin(a) * 1.45, z + Math.cos(a) * 1.05], 0.07, 0x565d64); } arc(D, 0.96, H - 0.15, z, 0, 0.36, 0.06, light, 0, 0, Math.PI, 8); knob(D, 0.4, H + 2.7, z, 0.12, 0.3, light);
  }
  {
    const [p, D, w, H] = front(k, [1926.72, 1791.99, 1921.57, 1792.19], 16.9), z = -0.7;
    oriel(p, slant(z, 3.1, 1.05), 4.5, H - 0.1, { body: iron, trim: light, rows: [[5.3, 2.1], [8.6, 1.9]], frame: 0x4a5057, panel: 0x363c42, up: 2.4, roof: 0x414b57 });
    doorways(D, w, 0xa87058);
  }
  {
    const [p, D, , H] = front(k, [1937.39, 1791.62, 1932.91, 1791.77], 16.9), z = 0, y = H - 1.75, r = 1.15;
    D.box(0.08, H - 1.2, z, 0.16, 3.6, 3.2, stone, M.HEWN, 'k'); arc(D, 0.14, y, z, 0, r, 0.03, GLASS, M.WINDOW, 0, Math.PI, 10); strip(D, 0.17, -r, r, y - 1.0, y, GLASS, M.WINDOW); arc(D, 0.12, y, z, r, r + 0.34, 0.16, 0xc0a270, CUT, 0, Math.PI, 14); for (const e of [-r, -0.4, 0.4, r]) strip(D, 0.2, e - 0.05, e + 0.05, y - 1.0, y + Math.sqrt(Math.max(0, r * r - e * e)), iron); strip(D, 0.2, -r, r, y - 0.06, y + 0.06, iron);
    D.tri([0.26, y + r + 0.18, 0.75], [0.26, y + r + 0.18, -0.75], [0.26, y + r + 1.35, 0], 0xc0a270, CUT); D.tri([-0.1, y + r + 0.18, -0.75], [-0.1, y + r + 0.18, 0.75], [-0.1, y + r + 1.35, 0], 0xc0a270, CUT); run(D, -0.12, [[-0.85, y + r + 0.1], [0, y + r + 1.42], [0.85, y + r + 0.1]], 0.16, 0.44, 0xc0a270, CUT); knob(D, 0.1, y + r + 1.6, 0, 0.13, 0.26, 0xc0a270);
    oriel(p, slant(z, 2.9, 0.85), 4.5, y - 1.15, { body: iron, trim: light, rows: [[5.3, 1.9]], frame: 0x4a5057 }); doorways(D, 4.48, 0xc0a270);
    for (let i = 0; i <= 12; i++) D.beam([0.82, y - 1.05, -1.0 + i / 6], [0.82, y - 0.35, -1.0 + i / 6], 0.035, iron); D.beam([0.82, y - 0.33, -1.05], [0.82, y - 0.33, 1.05], 0.06, iron);
  }
}

/** 21 to 35 E Division, limestone row houses that mirror each other: arches, a gable, two round doorways, a gable, arches; then a bay of ochre brick. */
function rowStone(k: Kit) {
  const c = 0xb5ac9b, l = 0xc4bbaa, dark = 0x2b2f33, T = 18.4, stone = { body: c, trim: l, frame: 0x26282a, panel: c, teeth: false, tail: 0, roof: 0x34383b, panes: 1.3 };
  for (const [w, s, g] of [[[1850.5, 1794.28, 1842.73, 1794.52], -1, 0], [[1881.6, 1793.61, 1874.75, 1793.7], 1, 0], [[1855.69, 1794.01, 1850.5, 1794.28], -1, 1], [[1874.75, 1793.7, 1868.36, 1793.79], 1, 1]] as [[number, number, number, number], number, number][]) {
    const [p, D, W, H] = front(k, w, T), bw = Math.min(3.3, W - 2.2), z = s * (W / 2 - bw / 2 - 0.15), y1 = 8.35, round: XZ[] = Array.from({ length: 6 }, (_, i) => { const t = (Math.PI * i) / 5; return [Math.sin(t) ** 0.7 * 0.95, z + (Math.cos(t) * bw) / 2]; });
    oriel(p, g ? round : slant(z, bw, 0.95), -0.3, y1, { ...stone, rows: [[1.7, 2.5], [5.4, 2.1]] });
    const d = -s * (W / 2 - 0.95); D.box(0.35, 4.75, d, 0.7, 0.18, 1.8, l, CUT); for (const e of [-0.7, 0.7]) D.box(0.25, 4.45, d + e, 0.5, 0.45, 0.2, l, CUT, 'k'); for (let i = 0; i <= 6; i++) D.box(0.66, 5.1, d - 0.8 + i * 0.267, 0.07, 0.5, 0.07, l, 0); D.box(0.66, 5.4, d, 0.12, 0.1, 1.8, l, CUT); // stone balcony over the door
    slab(D, -W / 2, W / 2, y1 + 0.2, H - (g ? 0.3 : 1.15), 0.1, c);
    if (g) { gable(D, z * 0.55, W - 0.7, H - 0.7, 3.0, -0.4, 0.12, c, CUT, l); for (const e of [-0.62, 0.62]) win(D, 0.12, 9.4, z * 0.55 + e, 1.0, 1.8, { trim: l, frame: dark, cols: 1, head: 0.16 }); knob(D, -0.1, H + 2.6, z * 0.55, 0.14, 0.24, l); }
    else { for (const e of [-1, 0, 1]) { const u = z * 0.45 + e * 1.5; arc(D, 0.1, 10.1, u, 0.45, 0.68, 0.12, l, CUT, 0, Math.PI, 8); arc(D, 0.1, 10.1, u, 0, 0.45, 0.02, GLASS, M.WINDOW, 0, Math.PI, 8); strip(D, 0.12, u - 0.45, u + 0.45, 8.9, 10.1, GLASS, M.WINDOW); strip(D, 0.14, u - 0.03, u + 0.03, 8.9, 10.5, dark); D.cyl(0.2, u + 0.75, 8.9, 10.05, 0.09, 0.08, 6, l, CUT); } }
    for (let i = 0; i <= 14; i++) { const u = z - bw / 2 + 0.3 + ((bw - 0.6) * i) / 14; D.beam([0.82, y1 + 0.1, u], [0.82, y1 + 0.75, u], 0.03, dark); } D.beam([0.82, y1 + 0.75, z - bw / 2 + 0.25], [0.82, y1 + 0.75, z + bw / 2 - 0.25], 0.05, dark);
  }
  {
    const [, D, W, H] = front(k, [1866.97, 1792.88, 1856.31, 1793.25], T); // the double house in the middle
    slab(D, -2.7, 2.7, 0, 8.3, 0.12, c); for (const s of [1, -1]) { const z = s * 1.32; arc(D, 0.12, 2.75, z, 0.98, 1.3, 0.2, l, M.HEWN, 0, Math.PI, 12); arc(D, 0.12, 2.75, z, 0, 0.98, 0.02, 0x1e2022, 0, 0, Math.PI, 10); strip(D, 0.14, z - 0.98, z + 0.98, 0, 2.75, 0x1e2022); strip(D, 0.17, z - 0.5, z + 0.5, 0.9, 3.1, 0x4c3426); strip(D, 0.13, z - 1.15, z + 1.15, 5.3, 7.6, 0x1e2022); win(D, 0.14, 5.5, z, 0.9, 2.0, { frame: 0x34383b, cols: 1, trim: l, sill: false }); D.box(0.4, 5.1, z, 0.7, 0.16, 2.5, l, CUT); D.box(0.4, 0.45, z, 0.8, 0.9, 1.9, 0x9d9585, CUT, 'kb'); }
    for (const z of [-2.55, 0, 2.55]) { D.cyl(0.42, z, 5.2, 7.2, 0.2, 0.17, 8, l, CUT); D.box(0.36, 7.4, z, 0.6, 0.4, 0.6, l, CUT); } D.box(0.28, 7.85, 0, 0.5, 0.5, 5.9, c, CUT, 'k'); D.box(0.16, H - 0.25, 0, 0.32, 0.4, W, l, CUT, 'k');
  }
  {
    const [p, D, , H] = front(k, [1888.78, 1790.62, 1884.36, 1790.74], 17.8), L = (x: number, z: number): number[] => { const [u, , v] = p.local(x, 0, z); return [u + 0.15, H + 0.05, v]; }, q = [L(1889.0, 1790.4), L(1884.2, 1790.5), L(1881.2, 1793.5), L(1881.4, 1796), L(1889.0, 1796)], t = [-2.6, H + 2.5, -0.9];
    q.forEach((a, n) => D.tri(a, q[(n + 1) % 5], t, 0x4d5660, M.SHINGLE)); knob(D, -2.6, H + 2.75, -0.9, 0.14, 0.36, 0x4d6a5c); for (const e of [-0.8, 0.8]) D.tube([[0.02, H - 0.95, e], [0.08, H - 0.95, e]], [[0.24, 0.36], [0.22, 0.34]], 12, 0x39434a, M.GLOSS);
  }
}

// ------------------------------------------------------------ Lincoln Avenue and Clark Street ----
/** 1853 N Lincoln: black metal bays on both long sides of the wedge. */
function wedge(k: Kit) {
  for (const [w, z] of [[[1161.21, 394.75, 1178.76, 411.2], -3.4], [[1189.89, 391.17, 1161.84, 391.87], 6.5]] as [[number, number, number, number], number][]) {
    const [p, D, , H] = front(k, w, 22.6); oriel(p, slant(z, 3.4, 1.0), 5.2, H - 1.9, { body: 0x25282a, trim: 0x34383b, rows: [[6.0, 1.9], [9.6, 1.9]], frame: 0x454a4e, panel: 0x2f3336, roof: 0x25282a });
    D.box(0.35, 2.1, z, 0.7, 0.25, 2.0, 0xd8ccb0, CUT, 'k'); for (const e of [-0.8, 0.8]) D.box(0.35, 1.0, z + e, 0.5, 2.1, 0.3, 0xd8ccb0, CUT, 'kb'); strip(D, 0.05, z - 0.62, z + 0.62, 0, 2.0, 0x33291f);
  }
}
/** 2103 to 2117 N Clark by Joseph Lyman Silsbee, 1898: a big arch on the corner, then gable after gable, all steep, with slate between them. */
function silsbee(k: Kit) {
  const stone = 0x86594a, trim = 0x9c7462, slate = 0x545458;
  {
    const [, D, w, H] = front(k, [1063.47, -39.0, 1067.51, -29.51], 19.1), z = 1.2; arc(D, 0.04, 2.9, z, 1.5, 2.2, 0.3, trim, M.HEWN, 0, Math.PI, 14); arc(D, 0.04, 2.9, z, 0, 1.5, 0.04, 0x231f1d, 0, 0, Math.PI, 12); strip(D, 0.08, z - 1.5, z + 1.5, 0, 2.9, 0x231f1d); for (const s of [1, -1]) D.box(0.2, 1.45, z + s * 1.85, 0.4, 2.9, 0.7, trim, M.HEWN, 'kb'); strip(D, 0.1, z - 0.6, z + 0.6, 0.6, 3.1, 0x4c3426);
    gable(D, z, 6.4, H - 0.3, 4.2, -0.4, 0.14, stone, B, trim); for (const e of [-0.65, 0.65]) { const u = z + e; strip(D, 0.17, u - 0.45, u + 0.45, H - 0.2, H + 1.2, GLASS, M.WINDOW); arc(D, 0.14, H + 1.2, u, 0, 0.45, 0.03, GLASS, M.WINDOW, 0, Math.PI, 8); arc(D, 0.14, H + 1.2, u, 0.45, 0.65, 0.1, trim, CUT, 0, Math.PI, 8); }
    for (const e of [w / 2 - 0.35, -w / 2 + 0.35]) { D.box(-0.05, H + 0.4, e, 0.7, 1.5, 0.7, stone, B, 'b'); D.box(-0.05, H + 1.2, e, 0.84, 0.16, 0.84, trim, CUT); }
  }
  const R: [number, number, number, number][] = [[1061.29, -44.35, 1063.63, -39.91], [1059.44, -49.78, 1061.29, -44.35], [1056.82, -54.5, 1059.44, -49.78], [1055.19, -59.63, 1056.82, -54.5], [1052.18, -64.9, 1055.19, -59.63], [1050.61, -69.73, 1052.18, -64.9]];
  R.forEach((w, i) => {
    const [p, D, W, H] = front(k, w, 18.7), s = i % 2 ? 1 : -1, z = s * (W / 2 - 1.75), body = i % 2 ? 0x9a6a55 : stone; // a gable over the bay, a slope of slate beside it
    gable(D, z, 3.4, H - 0.4, 3.3, -0.5, 0.2, body, B, trim); win(D, 0.2, H + 0.1, z, 0.95, 1.35, { trim, frame: 0x26282a, cols: 1, head: 0.18 }); knob(D, -0.1, H + 3.15, z, 0.13, 0.22, trim);
    D.quad([0.05, H - 0.05, W / 2], [0.05, H - 0.05, -W / 2], [-2.0, H + 1.9, -W / 2], [-2.0, H + 1.9, W / 2], slate, M.SHINGLE); D.quad([-2.0, H - 0.2, -W / 2], [-2.0, H - 0.2, W / 2], [-2.0, H + 1.9, W / 2], [-2.0, H + 1.9, -W / 2], 0x6b5a50); for (const e of [W / 2, -W / 2]) D.tri([0.05, H - 0.05, e], [-2.0, H - 0.05, e], [-2.0, H + 1.9, e], body, B), D.tri([-2.0, H - 0.05, e], [0.05, H - 0.05, e], [-2.0, H + 1.9, e], body, B);
    oriel(p, slant(z, 2.9, 0.8), -0.3, 7.7, { body, trim, rows: [[1.6, 2.2], [4.9, 2.0]], frame: 0x26282a, panel: body, teeth: false, tail: 0, roof: slate, panes: 1.2 });
    const d = -z + s * 0.1; if (Math.abs(d) < W / 2) { // the front door under its arch, up some steps
      const v = -s * (W / 2 - 0.95); arc(D, 0.03, 3.0, v, 0.62, 0.95, 0.16, trim, CUT, 0, Math.PI, 8); arc(D, 0.05, 3.0, v, 0, 0.62, 0.02, GLASS, M.WINDOW, 0, Math.PI, 8); strip(D, 0.05, v - 0.62, v + 0.62, 0.9, 3.0, 0x2a201c);
      D.box(0.08, 2.05, v, 0.08, 2.0, 0.94, i % 2 ? 0x4a2c22 : 0x2f2622, M.BOARDS, 'kb'); D.box(0.11, 2.4, v, 0.05, 0.95, 0.5, 0x46525a, M.WINDOW, 'k'); D.box(0.14, 2.0, v + s * 0.36, 0.05, 0.12, 0.05, 0xb9964e, M.GLOSS, 'k'); stoop(p, v, 1.0, 1.3, trim, { land: 0.3, run: 1.2, rail: null });
    }
  });
}
/** 1908 to 1914 N Clark, cream stone of the 1870s: a slate mansard with iron cresting, pointed gables at both ends and in the middle. 1918 beside it in red. */
function clark1908(k: Kit) {
  const cream = 0xcdb98f, slate = 0x4a4b50, iron = 0x26282a, trim = 0xb09a72;
  /** Mansard on a front, `deep` metres back: slope, flat top, both ends. `gaps` are the places of the gables on it. */
  const mansard = (p: Place, D: Shape, w: number, E: number, h: number, deep: number, color: number) => {
    D.quad([0.2, E, w / 2], [0.2, E, -w / 2], [-1.0, E + h, -w / 2], [-1.0, E + h, w / 2], color, M.SHINGLE); D.quad([-deep, E + h, w / 2], [-1.0, E + h, w / 2], [-1.0, E + h, -w / 2], [-deep, E + h, -w / 2], 0x8d877d); D.quad([-deep, E - 0.2, -w / 2], [-deep, E - 0.2, w / 2], [-deep, E + h, w / 2], [-deep, E + h, -w / 2], color);
    for (const s of [1, -1]) { const a = [0.2, E, (s * w) / 2], b = [-1.0, E + h, (s * w) / 2], c = [-deep, E + h, (s * w) / 2], d = [-deep, E, (s * w) / 2]; if (s > 0) D.quad(a, b, c, d, 0x9a8a70); else D.quad(d, c, b, a, 0x9a8a70); }
    D.box(0.22, E + 0.02, 0, 0.5, 0.3, w + 0.2, iron, 0); D.box(-1.0, E + h + 0.05, 0, 0.2, 0.18, w, iron, 0); p.block([[0, -w / 2], [0, w / 2], [-deep, w / 2], [-deep, -w / 2]], E, E + h);
    for (let i = 0; i <= Math.round(w / 0.45); i++) { const z = -w / 2 + (w * i) / Math.round(w / 0.45); D.beam([-1.0, E + h + 0.1, z], [-1.0, E + h + 0.75, z], 0.03, iron); } D.beam([-1.0, E + h + 0.72, -w / 2], [-1.0, E + h + 0.72, w / 2], 0.045, iron);
  };
  const point = (D: Shape, z: number, w: number, E: number, h: number) => { gable(D, z, w, E - 0.1, h, -1.4, 0.42, cream, CUT, iron); knob(D, 0.2, E + h + 0.5, z, 0.09, 0.42, iron); };
  const chimney = (D: Shape, z: number, y: number, x = -2.6) => { D.box(x, y + 0.6, z, 0.9, 1.9, 1.3, 0xd2c08f, CUT, 'b'); D.box(x, y + 1.6, z, 1.1, 0.2, 1.5, cream, CUT); D.cyl(x, z, y + 1.7, y + 2.1, 0.2, 0.17, 8, 0x8a8478); };
  const over = (D: Shape, z: number, w: number, y: number, h: number) => low(D, 0.03, z, w, y, y + h - 0.45, 0.45, { trim, frame: iron, cols: 3, band: 0.24 });
  {
    const [p, D, w] = front(k, [1215.25, 348.49, 1212.46, 342.68], 17.9), E = 8.95, z = w / 2 - 1.95; mansard(p, D, w, E, 3.1, 9, slate); point(D, z, 3.9, E, 3.3);
    strip(D, 0.45, z - 0.5, z + 0.5, E + 0.5, E + 1.1, GLASS, M.WINDOW); D.tri([0.45, E + 1.1, z + 0.5], [0.45, E + 1.1, z - 0.5], [0.45, E + 1.95, z], GLASS, M.WINDOW); run(D, 0.42, [[z - 0.62, E + 1.1], [z, E + 2.15], [z + 0.62, E + 1.1]], 0.16, 0.12, trim); D.box(0.48, E + 0.42, z, 0.14, 0.14, 1.3, trim, 0, 'k');
    over(D, z, 2.5, 5.3, 2.7); oriel(p, slant(z, 3.6, 1.0), -0.2, 4.7, { body: iron, trim: 0x34383b, rows: [[1.4, 2.5]], frame: 0x4a4e50, tail: 0, roof: 0x5d7a6c }); chimney(D, -w / 2 + 0.8, E + 3.1);
  }
  {
    const [p, D, w] = front(k, [1211.79, 341.89, 1204.54, 325.65], 21.4), E = 8.95, z = -w / 2 + 1.8; mansard(p, D, w, E, 3.1, 11, slate); point(D, z, 3.2, E, 3.0); win(D, 0.42, E + 0.5, z, 0.85, 1.1, { trim, frame: iron, cols: 1, head: 0.18 }); over(D, z, 2.1, 5.3, 2.6);
    oriel(p, slant(z, 3.2, 0.95), -0.2, 4.7, { body: 0xe6e0d2, trim: 0xf0ebdf, rows: [[1.4, 2.5]], frame: 0xf0ebdf, tail: 0, roof: 0x4d6a5c });
    const m = w / 2 - 6.0; point(D, m, 2.8, E, 2.7); for (const e of [-0.5, 0.5]) { strip(D, 0.45, m + e - 0.32, m + e + 0.32, E + 0.1, E + 1.2, GLASS, M.WINDOW); arc(D, 0.42, E + 1.2, m + e, 0, 0.32, 0.03, GLASS, M.WINDOW, 0, Math.PI, 6); } D.tube([[-0.4, E + 3.0, m], [-0.4, E + 3.9, m], [-0.4, E + 5.0, m]], [0.5, 0.16, 0.02], 6, slate, 0);
    for (const e of [w / 2 - 3.0, -3.2]) { D.box(-0.3, E + 1.1, e, 0.9, 1.5, 0.9, slate, M.SHINGLE, 'kb'); win(D, 0.15, E + 0.5, e, 0.6, 1.0, { trim: iron, frame: iron, cols: 1 }); gable(D, e, 1.1, E + 1.8, 0.7, -0.8, 0.18, slate, M.SHINGLE, iron); }
    for (const e of [w / 2 - 1.7, -0.2, -w / 2 + 5.5]) D.box(0.25, 4.72, e, 0.5, 0.26, 2.9, 0x3c3f41, 0, 'k'); chimney(D, w / 2 - 6.0 - 3.2, E + 3.1); chimney(D, -w / 2 + 0.6, E + 3.1);
  }
  {
    const [p, D, w] = front(k, [1202.92, 324.68, 1199.92, 318.41], 22.3), E = 12.85, red = 0x8f4635, pink = 0xb8897a, z = -w / 2 + 2.6; D.quad([0.15, E, w / 2], [0.15, E, -w / 2], [-1.6, E + 3.2, -w / 2], [-1.6, E + 3.2, w / 2], 0x35373b, M.SHINGLE); D.quad([-1.6, E - 0.2, -w / 2], [-1.6, E - 0.2, w / 2], [-1.6, E + 3.2, w / 2], [-1.6, E + 3.2, -w / 2], 0x35373b); for (const s of [1, -1]) { const a = [0.15, E, (s * w) / 2], b = [-1.6, E + 3.2, (s * w) / 2], c = [-1.6, E, (s * w) / 2]; if (s > 0) D.tri(a, b, c, red, B); else D.tri(c, b, a, red, B); }
    oriel(p, slant(z, 3.3, 0.85), -0.2, E, { body: red, trim: pink, rows: [[1.6, 2.4], [5.3, 2.4], [9.1, 2.3]], frame: iron, panel: red, tail: 0, teeth: false, roof: 0x35373b });
    gable(D, z, 3.5, E - 0.05, 3.4, -1.0, 0.9, red, B, 0x35373b); arc(D, 0.9, E + 0.95, z, 0, 0.85, 0.03, GLASS, M.WINDOW, 0, Math.PI, 10); strip(D, 0.93, z - 0.85, z + 0.85, E + 0.2, E + 0.95, GLASS, M.WINDOW); arc(D, 0.9, E + 0.95, z, 0.85, 1.15, 0.12, pink, CUT, 0, Math.PI, 10); strip(D, 0.96, z - 0.05, z + 0.05, E + 0.2, E + 1.8, iron);
    const u = w / 2 - 1.5; D.box(-0.2, E + 0.7, u, 0.8, 1.9, 1.7, red, B, 'kb'); gable(D, u, 1.9, E + 1.6, 1.5, -1.0, 0.25, red, B, 0x35373b); strip(D, 0.23, u - 0.45, u + 0.45, E + 0.15, E + 1.4, GLASS, M.WINDOW); arc(D, 0.2, E + 1.4, u, 0, 0.45, 0.03, GLASS, M.WINDOW, 0, Math.PI, 8); arc(D, 0.2, E + 1.4, u, 0.45, 0.65, 0.12, pink, CUT, 0, Math.PI, 8);
  }
}
/** 2256 N Orchard, where Lincoln cuts the corner: two sage green bays with skirts of slate, and the red fire escape between them. */
function orchard(k: Kit) {
  const [p, D, w, H] = front(k, [299.62, -383.12, 299.43, -397.29], 21.8), red = 0x8e3b30, slate = 0x5d625e;
  for (const s of [1, -1]) {
    const z = s * (w / 2 - 2.0), ring = slant(z, 3.3, 1.05); oriel(p, ring, 4.45, H - 0.75, { body: 0xb9bda3, trim: 0x7f9a80, rows: [[5.4, 2.0], [8.9, 2.0], [12.3, 1.7]], frame: 0x2c302c, panel: slate, teeth: false });
    for (const y of [7.75, 11.25]) for (let i = 0; i < 3; i++) { const a = ring[i], b = ring[i + 1], o = (q: XZ, e: number): number[] => [q[0] > 0.1 ? q[0] + e : q[0], y + (e > 0.1 ? 0 : 0.85), q[1] + Math.sign(q[1] - z) * e]; D.quad(o(a, 0.28), o(b, 0.28), o(b, 0.04), o(a, 0.04), slate, M.SHINGLE); }
  }
  for (let f = 0; f < 3; f++) { const y = 5.0 + f * 3.45; D.box(0.6, y, 0, 1.1, 0.08, 4.6, red, 0); for (const h of [0.5, 1.0]) { D.beam([1.12, y + h, -2.3], [1.12, y + h, 2.3], 0.04, red); for (const s of [1, -1]) D.beam([0.1, y + h, s * 2.3], [1.12, y + h, s * 2.3], 0.04, red); } for (let i = 0; i <= 16; i++) D.beam([1.12, y, -2.3 + i * 0.2875], [1.12, y + 1.0, -2.3 + i * 0.2875], 0.025, red); if (f < 2) { const s = f % 2 ? 1 : -1; for (const x of [0.35, 0.95]) D.beam([x, y, s * 1.7], [x, y + 3.45, -s * 1.3], 0.07, red); for (let i = 1; i < 12; i++) { const t = i / 12; D.box(0.65, y + 3.45 * t, s * (1.7 - 3.0 * t), 0.6, 0.03, 0.2, red, 0); } } }
  for (const z of [w / 2 - 0.35, -w / 2 + 0.35]) { D.box(0.08, 0.4, z, 0.3, 0.9, 0.75, 0x4a4d50, M.HEWN, 'kb'); D.box(0.08, 2.1, z, 0.26, 0.3, 0.75, 0x4a4d50, M.HEWN, 'k'); }
}
/** 2350 N Clark, 1925: round windows in cream terra cotta behind an iron rail, brick between striped piers above, vases on a balustrade. */
function n2350(k: Kit) {
  const [p, D, w, H] = front(k, [812.29, -548.73, 805.4, -564.61], 18.9), c = 0xe0d9ca, l = 0xcbc2ae, a = [-w / 2 + 0.35, -w / 2 + 5.2, w / 2 - 5.2, w / 2 - 0.35], E = H - 1.55;
  slab(D, -w / 2, w / 2, 3.75, 7.75, 0.16, c); slab(D, -w / 2, w / 2, 7.75, E, 0.12, 0x7a5848, B); slab(D, -w / 2, w / 2, E - 0.45, H - 0.6, 0.2, c); p.board(w - 1, 0.42, garland(12, '#e0d9ca', '#efe9db', '#a59a82'), 0.22, E - 0.2, 0);
  a.forEach((z, i) => { const o = i % 3 ? 0.3 : 0.35; slab(D, z - o, z + o, 0, 7.8, 0.34, c); if (i % 3) for (let j = 0; j < 6; j++) slab(D, z - o, z + o, 7.95 + j * 0.42, 8.2 + j * 0.42, 0.2, c); else slab(D, z - o, z + o, 7.8, E, 0.3, c); p.board(0.4, 3.0, fret(1, 9, '#cbc2ae', '#9f947d', 'o'), 0.36, 6.0, z, { key: 'strip' }); });
  D.box(0.2, 7.72, 0, 0.36, 0.22, w, l, CUT, 'k'); D.box(0.55, 4.0, 0, 1.1, 0.2, w - 0.2, l, CUT); for (let i = 0; i < 9; i++) D.box(0.45, 3.78, w / 2 - 0.6 - ((w - 1.2) * i) / 8, 0.8, 0.28, 0.22, l, CUT, 'k');
  for (const [z, n] of [[(a[2] + a[3]) / 2, 2], [0, 3], [(a[0] + a[1]) / 2, 2]] as [number, number][]) for (let i = 0; i < n; i++) { const u = z + ((n - 1) / 2 - i) * 1.75, r = 0.58; strip(D, 0.19, u - r, u + r, 4.15, 6.35, GLASS, i % 2 ? M.WINDOW : M.GLASS); arc(D, 0.17, 6.35, u, 0, r, 0.02, GLASS, M.WINDOW, 0, Math.PI, 8); arc(D, 0.16, 6.35, u, r, r + 0.24, 0.12, l, CUT, 0, Math.PI, 10); for (const e of [-r, 0, r]) strip(D, 0.22, u + e - 0.05, u + e + 0.05, 4.15, 6.35, 0xf0ebdf); strip(D, 0.225, u - r, u + r, 6.28, 6.4, 0xf0ebdf); for (const t of [0.8, 1.57, 2.34]) D.beam([0.215, 6.35, u], [0.215, 6.35 + Math.sin(t) * r, u + Math.cos(t) * r], 0.04, 0xf0ebdf); }
  for (const [z, q] of [[a[3] - 1.35, 1.6], [a[2] + 1.1, 0.7], [a[2] - 1.4, 1.5], [a[1] + 1.4, 1.5], [a[1] - 1.1, 0.7], [a[0] + 1.35, 1.6]]) win(D, 0.13, 8.15, z, q, 1.45, { trim: l, frame: 0xe9e3d6, cols: q > 1 ? 2 : 1, rows: 2, lit: q > 1.55 });
  cornice(D, 0.16, H - 0.95, 0, w, 0.55, 0.4, c, { step: 0.5, code: CUT, ends: 0.1 }); D.box(0.1, H - 0.45, 0, 0.34, 0.2, w, c, CUT); D.box(0.1, H + 0.42, 0, 0.36, 0.16, w, c, CUT); const n = Math.round(w / 0.42); for (let i = 0; i < n; i++) D.cyl(0.1, w / 2 - (w * (i + 0.5)) / n, H - 0.36, H + 0.36, 0.1, 0.07, 5, l, CUT, false);
  for (const z of a) { D.box(0.1, H + 0.05, z, 0.5, 1.1, 0.6, c, CUT, 'b'); D.box(0.1, H + 0.66, z, 0.62, 0.14, 0.72, c, CUT); knob(D, 0.1, H + 1.05, z, 0.14, 0.32, 0x3a3f3d); }
  for (let i = 0; i <= Math.round(w / 0.3); i++) { const z = -w / 2 + 0.15 + ((w - 0.3) * i) / Math.round(w / 0.3); D.beam([1.05, 4.1, z], [1.05, 5.0, z], 0.03, IRON); } D.beam([1.05, 5.0, -w / 2 + 0.1], [1.05, 5.0, w / 2 - 0.1], 0.05, IRON); for (const s of [1, -1]) D.beam([0.2, 5.0, s * (w / 2 - 0.1)], [1.05, 5.0, s * (w / 2 - 0.1)], 0.05, IRON);
}
/** 2024 N Clark: red tiles between two curved parapets, a round door in the middle. */
function studios(k: Kit) {
  const [, D, w, H] = front(k, [1105.32, 103.22, 1095.13, 81.5], 21.2), c = 0xd5c9ae, tile = 0x96483a, g = [-4.6, 4.6], R = 1.75;
  slab(D, -w / 2, w / 2, 3.55, 4.4, 0.18, c); for (const z of [-w / 2 + 0.5, -4.6 - R, -4.6 + R, 0, 4.6 - R, 4.6 + R, w / 2 - 0.5]) slab(D, z - 0.24, z + 0.24, 4.4, H - 0.2, 0.18, c);
  for (const [a, b] of [[-w / 2 + 0.4, g[0] - R], [g[0] + R, g[1] - R], [g[1] + R, w / 2 - 0.4]]) { D.quad([0.35, H - 0.1, b], [0.35, H - 0.1, a], [-1.7, H + 2.1, a], [-1.7, H + 2.1, b], tile, M.TILE); D.quad([-1.7, H - 0.3, a], [-1.7, H - 0.3, b], [-1.7, H + 2.1, b], [-1.7, H + 2.1, a], 0x8a8072); D.box(0.2, H - 0.18, (a + b) / 2, 0.5, 0.2, b - a, c, CUT); }
  for (const z of g) { crown(D, -1.7, 0.2, H - 0.4, [[z - R, H + 0.9], [z - R + 0.5, H + 0.95], [z - R + 0.52, H + 1.5], ...bow(z - R + 0.7, z + R - 0.7, H + 1.95, 0.65, 8), [z + R - 0.52, H + 1.5], [z + R - 0.5, H + 0.95], [z + R, H + 0.9]], c, CUT, 0xe0d6bf); for (const e of [-0.55, 0.55]) { arc(D, 0.06, H - 1.0, z + e, 0.4, 0.56, 0.1, 0xe0d6bf, CUT, 0, Math.PI, 8); arc(D, 0.06, H - 1.0, z + e, 0, 0.4, 0.02, GLASS, M.WINDOW, 0, Math.PI, 8); } D.box(0.24, H + 0.6, z, 0.12, 1.0, 0.7, 0xe0d6bf, CUT, 'k'); }
  for (const s of [1, -1]) crown(D, -1.9, 0.2, H - 0.4, s > 0 ? [[w / 2 - 0.42, H + 2.35], [w / 2, H + 2.35]] : [[-w / 2, H + 2.35], [-w / 2 + 0.42, H + 2.35]], c);
  arc(D, 0.1, 2.5, 0, 0.75, 1.15, 0.2, 0xe0d6bf, CUT, 0, Math.PI, 12); for (const s of [1, -1]) D.box(0.2, 1.25, s * 0.95, 0.2, 2.5, 0.4, 0xe0d6bf, CUT, 'kb'); arc(D, 0.08, 2.5, 0, 0, 0.75, 0.03, GLASS, M.WINDOW, 0, Math.PI, 8); strip(D, 0.12, -0.75, 0.75, 0, 2.5, 0x4a3527);
}

/** Fronts without a tree before them. */
const OPEN = [[-2404.07, 1068.64, -2420.47, 1069.05], [-2214.98, 1136.45, -2220.65, 1131.24], [-2122.45, 1215.68, -2139.35, 1201.46], [-2168.62, 1176.42, -2174.23, 1171.65], [-2158.43, 1158.67, -2146.77, 1168.52], [-1996.82, 1323.64, -2002.73, 1318.56],
  [-2037.54, 1288.72, -2042.68, 1283.96], [-2032.94, 1265.89, -2010.48, 1284.99], [-1968.91, 1320.66, -1963.3, 1324.98], [-1848.72, 1422.69, -1837.44, 1432.56], [-1691.74, 1556.97, -1686.44, 1561.58], [-1644.88, 1624.40, -1650.33, 1619.78], [1937.39, 1791.62, 1921.57, 1792.19], [1888.78, 1792, 1842.73, 1794.5], [-2267.85, 967.14, -2267.49, 979.80], [1050.61, -69.73, 1067.51, -29.51], [-1438.8, 1700, -1438.08, 1742], [812.29, -548.73, 805.4, -564.61], [1215.25, 348.49, 1202, 320], [-1825.78, 1872.2, -1849.6, 1872], [-1849.6, 1872, -1848.6, 1892], [299.62, -383.12, 299.43, -397.29], [-1575.54, 1682.09, -1590.06, 1669.33], [-1607.33, 1655.94, -1613.23, 1650.86], [-1722.13, 1558.41, -1737.73, 1545.18], [-2186.69, 1160.77, -2197.69, 1151.65], [-2286.91, 1158, -2287.21, 1144.35], [-28, 1022.85, -40, 1023], [-2066.75, 1263.79, -2077.65, 1253.65], [-1613.55, 1625.18, -1574.68, 1658.37], [-1714.45, 1538.19, -1692.5, 1556.96], [-2117.58, 1193.07, -2107.13, 1202.09], [-1985.31, 1333.18, -1990.62, 1328.72]];

/** Main streets south of Fullerton Avenue: what is added by hand, see world/book/streetssouth.ts for the walls themselves. */
export function streetssouth(g: Game) {
  // The map has a tree before every second house. The fronts one comes to see stay in sight.
  for (const [ax, az, bx, bz] of OPEN) { const l = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / l, uz = (bz - az) / l, q = (x: number, z: number, d: number, e: number): [number, number] => [x - uz * d + ux * e, z + ux * d + uz * e]; g.world.clearing([q(ax, az, 0.5, -2.5), q(bx, bz, 0.5, 2.5), q(bx, bz, 8, 2.5), q(ax, az, 8, -2.5)], { furniture: false, cars: false }); }
  clearWall(g, 1050.61, -69.73, 1067.51, -29.51, 4, { trees: false, furniture: false, doors: true }); // the row by Silsbee has doors and steps of its own
  quarter(g, 'ss:milwaukeeave', -1980, 1330, [
    ['ss:northbaths', -2412, 1068, 230, baths], ['ss:damen1623', -2267, 973, 190, n1623], ['ss:damen1560', -2288, 1110, 200, n1560d], ['ss:damen1542', -2287, 1156, 200, schulz], ['ss:avenuewalls', -1966, 1362, 200, signs],
    ['ss:milwaukee1560', -2218, 1133, 200, n1560],
    ['ss:milwaukee1500', -2145, 1190, 230, gas, n1514, n1524, n1540, n1550, n1521, bell], ['ss:milwaukee1547', -2185, 1143, 210, n1547, n1562],
    ['ss:milwaukee1450', -2017, 1300, 230, n1462, n1474, n1478, n1459, n1463, n1467, n1439, n1440],
    ['ss:milwaukee1380', -1843, 1428, 200, n1391, n1389], ['ss:milwaukee1360', -1790, 1500, 180, n1360],
    ['ss:milwaukee1310', -1668, 1590, 220, n1323, n1308, n1302], ['ss:milwaukee1280', -1600, 1665, 230, moeller, palatine], ['ss:milwaukee1336', -1732, 1562, 220, iverson], ['ss:milwaukee1285', -1594, 1642, 240, wieboldt], ['ss:milwaukee1330', -1703, 1548, 220, krause],
  ]);
  group(g, 'ss:orchard2256', 299, -390, 200, orchard);
  group(g, 'ss:divisionwood', -1842, 1880, 220, wood);
  group(g, 'ss:north853', -38, 1022, 180, arrow);
  group(g, 'ss:clark2350', 809, -556, 200, n2350);
  quarter(g, 'ss:polishtriangle', -1438, 1722, [['ss:ashland1229', -1437, 1735, 220, bank1229], ['ss:ashland1239', -1438, 1714, 220, n1239]]);
  quarter(g, 'ss:divisioneast', 1800, 1780, [['ss:dearborn1201', 1692, 1760, 220, dearborn], ['ss:division49e', 1929, 1791, 190, rowEast], ['ss:division29e', 1864, 1792, 200, rowStone]]);
  quarter(g, 'ss:lincolnclark', 1140, 250, [['ss:lincoln1853', 1172, 396, 200, wedge], ['ss:clark2024', 1098, 93, 200, studios], ['ss:clark2105', 1060, -50, 200, silsbee], ['ss:clark1908', 1208, 335, 200, clark1908]]);
}
