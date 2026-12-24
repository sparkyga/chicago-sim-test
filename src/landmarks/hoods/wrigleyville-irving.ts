import { M } from '../../game/art';
import { curtain, each, mine, volume, win } from '../exteriors/facade';
import { box, write, type Kit } from '../exteriors/kit';
import type { XZ } from '../exteriors/roofs';
import type { Shape } from '../../world/build/shape';
import { pole } from './wrigleyville-civic';

const B = M.BRICK, Q = Math.PI / 2;
export const YOUTH: XZ[] = [[-460.25, -3816.13], [-459.44, -3775.3], [-450.77, -3775.43], [-451.79, -3816.33]];
export const STAND: XZ[] = [[-443.08, -3817.85], [-442.71, -3809.53], [-437.94, -3809.62], [-438.22, -3816.23], [-439.25, -3818.02]];

/** Broadway Youth Center, 1023 W Irving Park, 2021, by Wheeler Kearns: a narrow house in a patchwork of red brick, smooth, ribbed and speckled, small windows as if thrown at it, and a tall room of glass at the top of the corner. */
export function youth(k: Kit) {
  const p = k.at(-455.5, -3796, 0, 4.76), D = p.draw, H = 16.3, red = 0xa85f52, R = mine(p, YOUTH), pale = 0xe4ded2, frame = 0x4a4f50;
  volume(p, R, -0.6, H, red, B, { roof: 0xb0aca2, parapet: 0.6 });
  /** A field of the patchwork: ribs of brick on end, or dark brick with light heads sticking out of it. */
  const rib = (S: Shape, z0: number, z1: number, y0: number, y1: number, c: number) => { S.box(0.03, (y0 + y1) / 2, (z0 + z1) / 2, 0.06, y1 - y0, z1 - z0, c, 0, 'k'); const n = Math.round((z1 - z0) / 0.42); for (let i = 0; i < n; i++) S.box(0.09, (y0 + y1) / 2, z0 + ((z1 - z0) * (i + 0.5)) / n, 0.08, y1 - y0, 0.17, c, 0, 'ktb'); };
  const speck = (S: Shape, z0: number, z1: number, y0: number, y1: number) => { S.box(0.04, (y0 + y1) / 2, (z0 + z1) / 2, 0.08, y1 - y0, z1 - z0, 0x6c3a34, B, 'k'); const m = Math.round((y1 - y0) / 0.42), n = Math.round((z1 - z0) / 0.5); for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) if ((i * 7 + j * 5 + ((i * j) % 3)) % 4 < 2) { const y = y0 + ((y1 - y0) * (i + 0.5)) / m, z = z0 + ((z1 - z0) * (j + (i % 2 ? 0.7 : 0.3))) / n; S.quad([0.11, y - 0.09, z + 0.13], [0.11, y - 0.09, z - 0.13], [0.11, y + 0.09, z - 0.13], [0.11, y + 0.09, z + 0.13], 0xc58a78); } };
  const hole = (S: Shape, z: number, y: number, w: number, h: number, on = false) => win(S, 0.1, y, z, w, h, { cols: w > 1.6 ? Math.round(w / 1.3) : 1, rows: 1, frame, trim: red, sill: false, surround: 0.07, lit: on });
  each(p, R, (S, l, i) => {
    if (i === 3) { // Irving Park Road: east is at +z
      speck(S, 0.4, l / 2, 0.1, 9.9); rib(S, -l / 2, 0.4, 0.1, 6.9, 0xa0594d); rib(S, -l / 2, 0.4, 9.9, H, 0xa9655a); rib(S, 0.4, l / 2, 14.9, H, 0x9a5349);
      S.box(0.12, 12.4, 1.7, 0.1, 5.1, l / 2 - 1.7 + 1.75, pale, 0, 'k'); curtain(S, 0.18, 10.1, 14.7, 0.15, l / 2 - 0.05, 3, 3, { seed: 3, lit: 0.8, glass: 0x4d6b62, bar: pale }); S.box(0.22, 12.4, 2.2, 0.14, 0.36, l / 2 - 0.1, pale, 0, 'k');
      S.box(0.12, 8.4, -0.9, 0.1, 1.8, 5.6, pale, 0, 'k'); curtain(S, 0.18, 7.65, 9.15, -3.55, 1.75, 4, 1, { seed: 8, lit: 0.7, glass: 0x4d6b62, bar: pale });
      hole(S, -2.7, 4.6, 0.8, 1.3, true); hole(S, -0.9, 4.6, 0.8, 1.3); S.box(0.2, 1.5, -2.6, 0.14, 2.9, 2.1, 0x33383a, 0, 'k'); curtain(S, 0.28, 0.2, 2.8, -3.5, -1.7, 2, 1, { seed: 4, lit: 0.9, glass: 0x5a655f, bar: 0x33383a }); S.box(0.8, 3.1, -2.6, 1.6, 0.16, 2.6, 0x33383a, 0, 'k');
    } else if (i === 2) { // the long side toward the hot dogs: the street is at -z
      speck(S, -l / 2, -l / 2 + 2.6, 0.1, 9.9); S.box(0.12, 12.4, -l / 2 + 1.6, 0.1, 5.1, 3.2, pale, 0, 'k'); curtain(S, 0.18, 10.1, 14.7, -l / 2 + 0.05, -l / 2 + 3, 2, 3, { seed: 5, lit: 0.8, glass: 0x4d6b62, bar: pale }); S.box(0.22, 12.4, -l / 2 + 1.5, 0.14, 0.36, 3, pale, 0, 'k');
      rib(S, -l / 2 + 7, -l / 2 + 15, 6.6, 13.2, 0xa0594d); rib(S, 4, 14, 0.1, 6.6, 0xa9655a); rib(S, 9, l / 2, 9.8, H, 0x9a5349);
      for (const [z, y, w] of [[-16, 1.6, 1], [-13, 4.8, 1], [-15, 8, 1], [-10, 1.6, 1.5], [-8, 5, 1], [-11, 8.2, 1.4], [-6, 11.2, 1], [-3, 1.6, 1], [-1, 4.8, 1.4], [-4, 8.2, 1], [1, 11.4, 1.2], [3, 8, 1], [5, 1.8, 1], [7, 5, 1], [6, 11.2, 1], [10, 8.2, 1.4], [12, 1.6, 1.5], [13, 11.4, 1], [15, 4.9, 1], [17, 8, 1], [18, 1.6, 1]]) hole(S, z, y, w, w > 1.1 ? 1.1 : 1.4, (z + y) % 2 > 0.9);
    } else for (const y of [1.6, 5, 8.3, 11.6]) for (let z = -l / 2 + 2.5; z < l / 2 - 1.5; z += 4.3) hole(S, z, y, 1, 1.4);
  });
  // Rail on the roof, a planter by the door.
  p.frame(); for (let i = 0; i < 4; i++) { const a = R[i], b = R[(i + 1) % 4]; for (const y of [H + 0.5, H + 0.95]) D.beam([a[0], y, a[1]], [b[0], y, b[1]], 0.05, 0x9aa0a2); const n = Math.round(Math.hypot(a[0] - b[0], a[1] - b[1]) / 1.6); for (let j = 0; j < n; j++) D.box(a[0] + ((b[0] - a[0]) * j) / n, H + 0.5, a[1] + ((b[1] - a[1]) * j) / n, 0.05, 1, 0.05, 0x9aa0a2, 0, 'b'); }
  const q = k.wall(-451.79, -3816.33, -460.25, -3816.13, 4.76); q.box(0.9, 0.2, 2, 1.3, 0.8, 3.8, 0x98584c, B, 'b'); for (let i = 0; i < 7; i++) q.draw.ball(0.9 + (i % 2 ? 0.2 : -0.2), 0.85, 0.5 + i * 0.5, 0.42, 0.4 + (i % 3) * 0.12, 0.42, 6, 0x5f7f3e, M.FOLIAGE);
}
/** A sausage in its bun with everything on it, painted from memory. */
function dog(c: CanvasRenderingContext2D, x: number, y: number, s: number, a: number) {
  c.save(); c.translate(x, y); c.rotate(a); const e = (q: string, u: number, v: number, w: number, h: number) => { c.fillStyle = q; c.beginPath(); c.ellipse(u, v, w, h, 0, 0, 7); c.fill(); };
  e('#d9964a', 0, 0, s, s * 0.3); e('#4f8a3c', 0, -s * 0.12, s * 0.9, s * 0.18); e('#b8382c', 0, -s * 0.05, s * 1.06, s * 0.14); c.strokeStyle = '#f5d53c'; c.lineWidth = s * 0.07; c.beginPath(); for (let i = 0; i <= 16; i++) c.lineTo(-s * 0.9 + (i / 16) * s * 1.8, -s * 0.07 + (i % 2 ? s * 0.07 : -s * 0.07)); c.stroke(); e('#e7ab5c', 0, s * 0.17, s * 0.97, s * 0.2); c.restore();
}
/** Byron's, 1017 W Irving Park: a white hut with a glass front under yellow signs, tables with a parasol beside it, the trains behind. */
export function byrons(k: Kit) {
  const p = k.at(-440.5, -3814, 0, 4.61), D = p.draw, R = mine(p, STAND), H = 3.7, white = 0xece8dd, steel = 0x8e9698, yellow = '#f3cf2e', ink = '#1d1a18';
  volume(p, R, -0.5, H, white, B, { parapet: 0.5, roof: 0x8b887f });
  each(p, R, (S, l, i) => {
    if (i === 0) p.board(4.4, 2.3, (c, w, h) => { box(c, 0, 0, w, h, '#b8332a'); box(c, w * 0.012, h * 0.025, w * 0.976, h * 0.95, yellow); write(c, "BYRON'S", w * 0.3, h * 0.2, w * 0.5, h * 0.22, ink); write(c, 'CHICAGO HOT DOGS', w * 0.34, h * 0.4, w * 0.56, h * 0.1, '#b8332a'); dog(c, w * 0.62, h * 0.7, w * 0.22, -0.4); }, 0.06, 1.95, 0.6, { on: true, px: 60 });
    else if (i === 3 || i === 4) { S.box(0.05, 1.45, 0, 0.1, 3, l, steel, 0, 'k'); curtain(S, 0.12, 0.75, 2.6, -l / 2 + 0.1, l / 2 - 0.1, Math.max(2, Math.round(l / 0.9)), 1, { seed: i, lit: 1, glass: 0x5f6c68, bar: steel }); }
    else if (i === 2) { S.box(0.05, 1.4, 1.4, 0.1, 2.2, 1, 0x8f3a2e, 0, 'k'); win(S, 0.03, 1.2, -1.4, 1.6, 1.2, { cols: 2, rows: 1, frame: steel, trim: white }); }
  });
  // Front signs: the name, a strip under it, an upright board on a steel frame over the roof.
  const q = k.wall(-439.25, -3818.02, -443.08, -3817.85, 4.61), F = q.draw; F.box(0.3, 3.75, 0, 0.5, 1.25, 3.7, 0xd9b42a); for (const s of [0, 1]) q.board(3.6, 1.15, (c, w, h) => { box(c, 0, 0, w, h, yellow); write(c, "Byron's", w / 2, h / 2, w * 0.86, h * 0.72, ink, { italic: true, weight: 900 }); }, s ? 0.04 : 0.57, 3.75, 0, { a: s ? Math.PI : 0, px: 60, key: 'nm' });
  q.board(3.2, 0.62, (c, w, h) => { box(c, 0, 0, w, h, '#f4f0e6'); write(c, 'WE ARE OPEN', w / 2, h / 2, w * 0.9, h * 0.66, '#c32f28'); }, 0.32, 2.78, 0, { px: 60 });
  for (const z of [1.5, 0.3]) { F.beam([-0.5, H - 0.2, z], [-0.5, 7.6, z], 0.12, 0x24272a); F.beam([-2.4, H - 0.2, z], [-0.5, 7.4, z], 0.08, 0x24272a); } for (const y of [4.8, 6, 7.2]) F.beam([-0.5, y, 1.5], [-0.5, y, 0.3], 0.07, 0x24272a);
  F.box(0.35, 6.2, 1.3, 0.35, 2.8, 1.7, 0xd9b42a); for (const [x, a] of [[0.54, 0], [0.16, Math.PI]]) q.board(1.62, 2.7, (c, w, h) => { box(c, 0, 0, w, h, yellow); dog(c, w * 0.5, h * 0.22, w * 0.36, 0.1); write(c, 'HOT DOGS', w / 2, h * 0.48, w * 0.88, h * 0.14, '#c32f28'); write(c, "BYRON'S", w / 2, h * 0.67, w * 0.88, h * 0.16, ink); write(c, 'PARK IN REAR', w / 2, h * 0.86, w * 0.84, h * 0.09, ink); }, x, 6.2, 1.3, { a, px: 60, key: 'up' });
  // Tables beside it, one under a blue parasol.
  for (const [x, z, sun] of [[4.6, -1.6, 1], [4.8, 1.8, 0]]) { const y = p.under(x, z), t = 0x9a7a54; p.box(x, y + 0.74, z, 0.75, 0.07, 1.8, t, M.BOARDS); for (const s of [1, -1]) { D.box(x + s * 0.68, y + 0.45, z, 0.28, 0.06, 1.8, t, M.BOARDS); for (const e of [0.65, -0.65]) D.beam([x + s * 0.55, y, z + e], [x + s * 0.12, y + 0.72, z + e], 0.07, 0x6e5840); } if (sun) { D.cyl(x, z, y, y + 2.5, 0.03, 0.03, 6, 0xd8d8d0); D.cyl(x, z, y + 2.1, y + 2.6, 1.25, 0.05, 8, 0x4f9ad0, M.FABRIC); } }
  pole(p, 3.4, -3.7, 5.2, Q);
}
