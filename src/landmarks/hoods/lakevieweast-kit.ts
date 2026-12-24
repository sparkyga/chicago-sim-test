import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { win } from '../exteriors/facade';
import { box, write, type Draw, type Place } from '../exteriors/kit';
import { strip } from '../exteriors/masonry';
import { bar } from '../exteriors/roofs';

/** Pieces that several buildings of this part share. Everything faces +x, the reader's right is -z. */
export const B = M.BRICK, CUT = M.CONCRETE, G = M.GLOSS;

/** Greek key in flat strips, `h` high, `n` turns: along the wall to the reader's right from z, or up from y. */
export function key(D: Shape, x: number, y: number, z: number, h: number, n: number, color: number, up = false) {
  const s = h / 7; for (let i = 0; i < n; i++) for (const [a0, b0, a1, b1] of [[0, 0, 1, 7], [1, 6, 7, 7], [6, 2, 7, 6], [3, 2, 6, 3], [3, 3, 4, 5], [1, 0, 8, 1]]) { const a = (i * 8 + a0) * s, b = (i * 8 + a1) * s; if (up) strip(D, x, z + b0 * s, z + b1 * s, y + a, y + b, color); else strip(D, x, z - b, z - a, y + b0 * s, y + b1 * s, color); }
}
/** Ionic column on a square plinth: a fluted shaft and two scrolls that look at the street. */
export function ionic(p: Place, x: number, z: number, y0: number, y1: number, r: number, color: number, plinth = r) {
  const D = p.draw, c = y1 - r * 0.9; D.box(x, y0 + plinth / 2, z, r * 2.7, plinth, r * 2.7, color, CUT, 'b'); D.cyl(x, z, y0 + plinth, y0 + plinth + r * 0.4, r * 1.25, r * 1.1, 12, color, 0, false); D.cyl(x, z, y0 + plinth + r * 0.4, c, r, r * 0.88, 14, color, CUT, false);
  for (let i = -3; i <= 3; i++) { const a = i * 0.42, u = (e: number, y: number, q: number) => [x + Math.cos(a + e) * q, y, z + Math.sin(a + e) * q]; D.quad(u(0.06, y0 + plinth + r, r + 0.015), u(-0.06, y0 + plinth + r, r + 0.015), u(-0.06, c - r * 0.3, r * 0.89 + 0.015), u(0.06, c - r * 0.3, r * 0.89 + 0.015), 0x8f877a); }
  D.box(x, y1 - r * 0.13, z, r * 2.5, r * 0.26, r * 2.5, color); D.box(x, y1 - r * 0.45, z, r * 2, r * 0.42, r * 2.2, color, 0, 'tb'); for (const s of [1, -1]) D.tube([[x - r * 1.05, y1 - r * 0.72, z + s * r * 1.12], [x + r * 1.05, y1 - r * 0.72, z + s * r * 1.12]], [r * 0.45, r * 0.45], 9, color);
  p.post(x, z, r, y0, y1);
}
/** Two or more leaves of a school door with a strip of glass in each, under a light. */
export function leaves(D: Shape, x: number, y: number, z: number, w: number, h: number, n: number, color: number, light = 0.7) {
  strip(D, x + 0.02, z - w / 2 - 0.08, z + w / 2 + 0.08, y, y + h + (light ? light + 0.12 : 0) + 0.08, 0x2a2826); if (light) win(D, x + 0.02, y + h + 0.08, z, w, light, { cols: n, rows: 1, sill: false, lit: true, frame: color });
  for (let i = 0; i < n; i++) { const c = z - w / 2 + (w * (i + 0.5)) / n; strip(D, x + 0.05, c - w / n / 2 + 0.03, c + w / n / 2 - 0.03, y + 0.02, y + h, color); strip(D, x + 0.07, c - 0.09, c + 0.09, y + h * 0.42, y + h * 0.85, 0x20282c, G); D.box(x + 0.1, y + h * 0.46, c + (i % 2 ? 1 : -1) * (w / n / 2 - 0.14), 0.06, 0.34, 0.05, 0xc9a24a, G); }
}
/** Letters cut into stone: a dark edge above, a light one below. */
export const carved = (t: string, stone: string, ink = '#6f675a', font = "Georgia, 'Times New Roman', serif"): Draw => (c, W, H) => { box(c, 0, 0, W, H, stone); write(c, t, W / 2, H / 2 + H * 0.03, W * 0.95, H * 0.62, '#fffaf0', { font, weight: 700 }); write(c, t, W / 2, H / 2, W * 0.95, H * 0.62, ink, { font, weight: 700 }); };
/** Coping up one slope of a gable, down the other: half width, foot and tip. */
export const verge = (D: Shape, x: number, z: number, half: number, y0: number, y1: number, w: number, color: number, code = 0) => { for (const s of [1, -1]) bar(D, [x, y0, z + s * half], [x, y1, z], w, color, code); };
/** Triangle of wall under a gable. */
export const tip = (D: Shape, x: number, z: number, half: number, y0: number, y1: number, color: number, code = 0) => D.quad([x, y0, z + half], [x, y0, z - half], [x, y1, z], [x, y1, z], color, code);
/** A flat wall from z0 to z1 with its brick. */
export const wall = (D: Shape, x: number, z0: number, z1: number, y0: number, y1: number, color: number, code: number = B) => strip(D, x, z0, z1, y0, y1, color, code);
/** School window in flat strips, a dozen triangles: stone round it, frame, glass, bars. */
export function classroom(D: Shape, y: number, z: number, w: number, h: number, frame: number, trim: number, lit: boolean, cols = 3) {
  strip(D, 0.03, z - w / 2 - 0.22, z + w / 2 + 0.22, y - 0.24, y + h + 0.26, trim, CUT); strip(D, 0.05, z - w / 2 - 0.08, z + w / 2 + 0.08, y - 0.06, y + h + 0.06, frame); strip(D, 0.07, z - w / 2, z + w / 2, y, y + h, 0x35414a, lit ? M.WINDOW : G);
  for (let i = 1; i < cols; i++) { const u = z - w / 2 + (w * i) / cols; strip(D, 0.085, u - 0.05, u + 0.05, y, y + h, frame); } strip(D, 0.09, z - w / 2, z + w / 2, y + h * 0.52, y + h * 0.52 + 0.07, frame);
}
