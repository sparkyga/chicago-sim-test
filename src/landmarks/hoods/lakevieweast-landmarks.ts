import { M } from '../../game/art';
import { cornice, win } from '../exteriors/facade';
import type { Kit, Place } from '../exteriors/kit';
import { arc, strip } from '../exteriors/masonry';
import { bar } from '../exteriors/roofs';
import { CUT, G, carved, leaves, tip, wall } from './lakevieweast-kit';

/** One of the copper bays of the Vautravers Building: three sides, two storeys, green. */
function copperBay(p: Place, z: number, w: number, y0: number, y1: number, d = 1.05) {
  const GR = 0x4d8577, DK = 0x2f5a50, r = w / 2, e = r - 0.75, D = p.draw, pts: [number, number][] = [[0, z + r], [d, z + e], [d, z - e], [0, z - r]];
  for (let i = 0; i < 3; i++) { const [a, b] = [pts[i], pts[i + 1]], x = (a[0] + b[0]) / 2, c = (a[1] + b[1]) / 2, l = Math.hypot(b[0] - a[0], b[1] - a[1]), t = Math.atan2(-(b[0] - a[0]), -(b[1] - a[1])); const h = y1 - y0; p.frame(x, 0, c, t); const S = p.draw; S.quad([0, y0, l / 2], [0, y0, -l / 2], [0, y1, -l / 2], [0, y1, l / 2], GR); for (const f of [0, 1]) { win(S, 0.02, y0 + 0.75 + (f * h) / 2, 0, Math.max(0.55, l - 0.45), 2.2, { cols: 1, rows: 2, frame: 0x1f2322, sill: false, lit: f !== i % 2 }); S.box(0.06, y0 + 0.3 + (f * h) / 2, 0, 0.1, 0.5, l - 0.3, DK, 0, 'k'); } for (const y of [y0 + h / 2 - 0.1, y1 - 0.2, y0 + 0.02]) S.box(0.1, y, 0, 0.3, 0.2, l + 0.16, GR, 0, 'k'); S.box(0.16, y1 + 0.1, 0, 0.5, 0.26, l + 0.4, GR, 0, 'k'); }
  p.frame(); for (const y of [y0, y1 + 0.2]) for (let i = 0; i < 3; i++) { const q = [0, y, z], a = [pts[i][0], y, pts[i][1]], b = [pts[i + 1][0], y, pts[i + 1][1]]; if (y === y0) D.quad(q, q, a, b, DK, 0, true); else D.quad(q, q, b, a, GR, 0, true); } p.block(pts, y0, y1);
}
export function vautravers(k: Kit) {
  const S = 0xb9b3a4, p = k.wall(-309.7, -2706.6, -323.95, -2706.5), D = p.draw, W = 7.1; wall(D, 0.05, -W, W, -0.4, 12.1, S, M.STONE);
  copperBay(p, 5.7, 2.6, 4.3, 11.2); copperBay(p, -1.7, 3.3, 4.3, 11.2); cornice(D, 0.05, 11.3, 0, 14.3, 0.7, 0.8, 0x4d8577, { step: 0.5 }); D.box(0.3, 12.35, -1.7, 0.6, 0.7, 2, 0x4d8577); D.ball(0.3, 12.95, -1.7, 0.25, 0.3, 0.25, 7, 0x4d8577);
  const z = 2.4, y = 1.2; for (const f of [4.95, 8.3]) { win(D, 0.06, f, z, 1, 2.1, { cols: 1, rows: 2, trim: 0xa9a392, head: 0.25, lit: f > 6 }); win(D, 0.06, f, -5.2, 1.1, 2.1, { cols: 1, rows: 2, trim: 0xa9a392, head: 0.25, lit: f < 6 }); } for (const u of [5.6, -0.9, -2.7, -5.4]) { win(D, 0.06, 1.7, u, 1.15, 2, { cols: 1, rows: 2, trim: 0xa9a392, head: 0.28, lit: u > 0 }); strip(D, 0.07, u - 0.5, u + 0.5, 0.2, 0.8, 0x2a2f31, G); }
  D.box(0.35, 2.2, z, 0.7, 4.4, 3, S, M.STONE, 'kb'); arc(D, 0.7, 2.75, z, 0.75, 1.15, 0.12, 0xc9c3b3, CUT, 0, Math.PI, 10); strip(D, 0.72, z - 0.75, z + 0.75, y, 2.75, 0x2a2624); arc(D, 0.68, 2.75, z, 0, 0.75, 0.05, 0x2a2624, 0, 0, Math.PI, 10); leaves(D, 0.72, y, z, 1.2, 1.55, 2, 0x2e2b22, 0); p.board(2.3, 0.4, carved('VAUTRAVERS', '#b9b3a4'), 0.72, 4.1, z, { px: 80 }); tip(D, 0.71, z, 1.5, 4.4, 5, S, CUT); for (const s of [1, -1]) bar(D, [0.75, 4.4, z + s * 1.6], [0.75, 5.05, z], 0.16, 0xc9c3b3);
  p.box(1.3, y / 2 - 0.2, z, 1.2, y + 0.4, 2.2, 0xb9b3a4, CUT, 'b'); for (let i = 0; i < 5; i++) p.box(2.05 + i * 0.3, (y - 0.2 * (i + 1)) / 2 - 0.2, z, 0.32, y - 0.2 * (i + 1) + 0.4, 2.2, 0xb9b3a4, CUT, 'b'); for (const s of [1, -1]) { D.box(0.8, 2.9, z + s * 1.25, 0.14, 0.42, 0.18, 0xffe2a6, M.LAMP); D.box(0.8, 3.15, z + s * 1.25, 0.2, 0.08, 0.24, 0x24282a, G); }
}
