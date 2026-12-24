import { M } from '../../game/art';
import { cornice, win } from '../exteriors/facade';
import type { Kit, Place } from '../exteriors/kit';
import { arc, strip } from '../exteriors/masonry';
import { bar } from '../exteriors/roofs';
import { B, CUT, G, carved, leaves, tip, wall } from './lakevieweast-kit';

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

/** Charles Netterstrom's house on Aldine Avenue, after photos: a stone stair with turned balusters up to a white porch with scalloped posts, and two stone
 *  children with sheaves of corn at the top. */
export function netterstrom(k: Kit) {
  const p = k.wall(-51.27, -2402.65, -59.04, -2402.56), D = p.draw, W = 0xe9e6dc, S = 0xb9ae98, y = 1.8, z = 1.7, w = 1.5, d = 1.9; const O = 0xa9654a;
  p.box(d / 2, y / 2 - 0.2, z, d, y + 0.4, w * 2, O, B, 'b'); D.box(d / 2, y + 0.04, z, d + 0.16, 0.12, w * 2 + 0.16, S, CUT); leaves(D, 0.08, y + 0.1, z, 1.4, 2.35, 2, 0x5a6484, 0.45); for (const s of [1, -1]) { D.box(0.12, y + 1.4, z + s * 0.98, 0.16, 2.9, 0.2, W, 0, 'kb'); D.box(0.3, y + 1.8, z + s * 1.25, 0.18, 0.4, 0.18, 0xffe2a6, M.LAMP); }
  for (const s of [1, -1]) for (let i = 0; i < 9; i++) D.box(d - 0.12, y + 0.3 + i * 0.31, z + s * (w - 0.12), i % 2 ? 0.2 : 0.27, 0.31, i % 2 ? 0.2 : 0.3, W, 0, 'tb'); D.box(d / 2, y + 3.05, z, d + 0.3, 0.34, w * 2 + 0.3, W); D.quad([d + 0.25, y + 3.2, z + w + 0.25], [d + 0.25, y + 3.2, z - w - 0.25], [0, y + 3.75, z - w - 0.1], [0, y + 3.75, z + w + 0.1], 0x55595a, M.SHINGLE);
  for (let i = 0; i < 5; i++) D.quad([d + 0.17, y + 2.9, z - w + 0.3 + i * 0.6 - 0.28], [d + 0.17, y + 2.9, z - w + 0.3 + i * 0.6 + 0.28], [d + 0.17, y + 2.62, z - w + 0.3 + i * 0.6], [d + 0.17, y + 2.62, z - w + 0.3 + i * 0.6], W, 0, true);
  const n = 10, L = 3; for (let i = 0; i < n; i++) p.box(d + 0.15 + (i * L) / n, (y - (y * (i + 1)) / (n + 1)) / 2 - 0.2, z, L / n + 0.01, y - (y * (i + 1)) / (n + 1) + 0.4, w * 2 - 0.7, S, CUT, 'b');
  for (const s of [1, -1]) { const Z = z + s * (w - 0.18), a = (f: number, h: number) => [d + 0.1 + f * L, y * (1 - f) + h, Z]; bar(D, a(0, 0.85), a(1, 0.85), 0.24, S, CUT); bar(D, a(0, 0.1), a(1, 0.1), 0.22, S, CUT); for (let i = 1; i < 9; i++) { const q = a(i / 9, 0); D.tube([0.12, 0.35, 0.62, 0.8].map((h) => [q[0], q[1] + h, q[2]]), [0.06, 0.12, 0.05, 0.08], 5, S, 0, false); } p.fence(d, Z, d + L, Z, 0, y + 0.8);
    p.box(d + 0.1, y + 0.45, Z, 0.44, 0.9, 0.44, S, CUT, 'b'); p.box(d + 0.1 + L, 0.5, Z, 0.46, 1.4, 0.46, S, CUT, 'b'); D.tube([[d + 0.1 + L, 1.2, Z], [d + 0.1 + L, 1.4, Z], [d + 0.1 + L, 1.65, Z]], [0.1, 0.26, 0.34], 8, 0x2f3230, G); D.ball(d + 0.1 + L, 1.78, Z, 0.36, 0.22, 0.36, 7, 0x5f8f4a, M.FOLIAGE);
    // The child: legs, a round body, arms round the sheaf, a head of curls.
    const x = d + 0.1, b = y + 0.9; for (const e of [0.09, -0.09]) D.tube([[x, b, Z + e], [x, b + 0.4, Z + e * 1.2]], [0.075, 0.1], 6, S); D.ball(x, b + 0.55, Z, 0.17, 0.24, 0.18, 8, S, CUT); D.ball(x + 0.01, b + 0.95, Z, 0.145, 0.16, 0.14, 8, S, CUT); D.ball(x - 0.03, b + 1.02, Z, 0.16, 0.13, 0.16, 7, 0xa79c86, CUT); D.tube([[x, b + 0.7, Z + 0.16], [x + 0.14, b + 0.6, Z + 0.2], [x + 0.18, b + 0.72, Z + 0.05]], [0.055, 0.05, 0.05], 5, S); D.tube([[x, b + 0.7, Z - 0.16], [x + 0.14, b + 0.55, Z - 0.16], [x + 0.18, b + 0.62, Z + 0.02]], [0.055, 0.05, 0.05], 5, S); D.tube([[x + 0.17, b + 0.35, Z + 0.06], [x + 0.17, b + 0.65, Z + 0.05], [x + 0.17, b + 1.02, Z + 0.1]], [0.09, 0.06, 0.15], 6, 0xc2b596, CUT); }
}

/** The parish house of Trinity on Barry Avenue, after photos: two stone doorways under round heads with the old name, corner blocks a storey head higher. */
export function parishHouse(k: Kit) {
  const RED = 0x99533e, LIME = 0xd3c8b0, p = k.wall(-461.55, -2017.45, -451.8, -2017.68), D = p.draw, H = 13.4; wall(D, 0.06, -1.1, 1.1, 0, H, RED);
  for (const f of [0, 1, 2, 3]) win(D, 0.07, 1.4 + f * 3.15, 0, 1.5, 1.8, { cols: 2, rows: 2, frame: 0xe9e6dc, trim: LIME, lit: f % 2 > 0 });
  for (const s of [1, -1]) { const z = s * 3.1; for (const e of [1, -1]) { D.box(0.3, 1.6, z + e * 1.15, 0.6, 3.4, 0.3, LIME, CUT, 'kb'); D.cyl(0.72, z + e * 0.92, 0.2, 2.9, 0.17, 0.15, 9, LIME, CUT); } D.box(0.42, 3.05, z, 0.9, 0.34, 2.8, LIME, CUT, 'k'); arc(D, 0.1, 3.2, z, 0, 1.25, 0.5, LIME, CUT, 0, Math.PI, 12); arc(D, 0.1, 3.2, z, 1.25, 1.5, 0.62, 0xc2b69c, CUT, 0, Math.PI, 12); strip(D, 0.09, z - 1.05, z + 1.05, 0, 2.9, 0x3a2f2a); leaves(D, 0.1, 0.12, z, 1.5, 2.2, 1, 0xcfc3b4, 0.4); p.board(1.7, 0.6, carved(s > 0 ? 'TRINITY CHURCH' : 'PARISH HOUSE', '#d3c8b0'), 0.62, 3.62, z, { px: 80, cut: false }); D.box(0.7, 0, z, 1.4, 0.24, 2.6, 0xc9c1b0, CUT, 'b'); }
  for (const [x, z] of [[-464.2, -2020], [-449.3, -2020.3]]) { const E = k.at(x, z, 0.02, p.y).draw; E.box(0, H + 1.1, 0, 5.3, 2.4, 5.9, RED, B, 'b'); E.box(0, H + 2.35, 0, 5.5, 0.2, 6.1, LIME, CUT); E.box(0, H + 0.2, 0, 5.45, 0.24, 6.05, LIME, CUT); }
}
/** 2801 North Seminary, after photos: the ground floor is pale stone between bands of brick, and the door sits under a round arch with the number in it. */
export function seminary2801(k: Kit) {
  const S = 0xd6cbb5, p = k.wall(-512.33, -1428.34, -512.29, -1411.72), D = p.draw, l = 16.6; strip(D, 0.05, -2.1, 2.1, 0, 4.1, S, CUT); D.box(0.2, 4.25, 0, 0.4, 0.5, 4.6, S, CUT, 'k'); arc(D, 0.06, 2.35, 0, 1, 1.45, 0.2, 0xe2d8c3, CUT, 0, Math.PI, 12); for (const s of [1, -1]) D.box(0.16, 1.2, s * 1.22, 0.2, 2.4, 0.45, 0xe2d8c3, CUT, 'kb'); arc(D, 0.06, 2.35, 0, 0, 1, 0.06, 0x39434a, M.WINDOW, 0, Math.PI, 12); leaves(D, 0.08, 0.15, 0, 1.5, 2.1, 1, 0x6b4a2c, 0); p.board(0.8, 0.36, (c, W, H) => { c.clearRect(0, 0, W, H); c.fillStyle = '#e9dcae'; c.font = `700 ${H}px Georgia, serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('2801', W / 2, H * 0.55); }, 0.16, 2.7, 0, { px: 80, cut: true }); D.box(0.1, 0.35, 0, 0.16, 0.9, l, S, CUT, 'k'); D.box(0.7, 0, 0, 1.4, 0.26, 2.6, 0xc9c1b0, CUT, 'b');
}
