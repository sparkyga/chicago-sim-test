import { M } from '../../game/art';
import { mine } from '../exteriors/facade';
import { box, label, SANS, SERIF, write, type Kit } from '../exteriors/kit';
import { arc } from '../exteriors/masonry';
import { flat, inset, walls, type XZ } from '../exteriors/roofs';
import { BLACK, CUT, sheet, win } from './northcenter-homes';
import { stretches } from './parts/parks';

/** The lot at Clark Street and Wrightwood Avenue: until January 2026 a low row of shops, since March a building site. Photographs of that summer. */
export const LOT: XZ[] = [[526.2, -1091.5], [534.6, -1063], [566.6, -1075.2], [566, -1079.6], [535.2, -1106.2], [525.6, -1101.5]];
/** 2600 N Clark: the shafts of the stairs and the lift, built of grey blocks to their full height, before anything else stands round them; a fence hung with green cloth. */
export function clark2600(k: Kit) {
  const g = 0xa9a8a3, joint = 0x9a9994;
  for (const [x, z, w, d, h, first] of [[543.5, -1077.5, 3.4, 7.2, 18.6, 1.2], [539.5, -1086.5, 3.1, 3.3, 18.9, 0], [535.6, -1096.4, 3.2, 6.4, 17.6, 2.4]] as const) {
    const p = k.at(x, z, 0.3), D = p.draw; D.box(0, h / 2 - 0.4, 0, w, h + 0.8, d, g, CUT, 'b'); p.block([[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]], -0.6, h); for (let y = 2.8; y < h; y += 2.9) D.box(0, y, 0, w + 0.03, 0.05, d + 0.03, joint, CUT, 'tb');
    // Doorways to floors that are not there yet, one over the other, each a little aside.
    for (const [a, X, wide] of [[0, w / 2, d], [Math.PI, w / 2, d], [Math.PI / 2, d / 2, w]] as const) { p.frame(Math.cos(a) * X, 0, -Math.sin(a) * X, a); for (let f = 0; f < 5; f++) { const y = 0.3 + f * 3.4, e = a ? (f % 2 ? 0.16 : -0.16) * wide : (f % 2 ? 0.27 : 0.2) * wide; if (y + 2.2 < h - 0.4 && (a !== Math.PI / 2 || f === 4) && y >= first - 1.2) { sheet(D, 0.03, y, y + 2.15, e - 0.5, e + 0.5, 0x2b2a28); D.box(0.03, y + 2.25, e, 0.06, 0.2, 1.4, 0xbdbcb6, CUT, 'k'); } } } p.frame();
  }
  // Earth, stacks of blocks, a low wall that has begun.
  const p = k.at(550, -1080, 0.3), D = p.draw, at = (x: number, z: number) => p.local(x, 0, z), stack = (x: number, z: number, n: number, c: number) => { const [u, , v] = at(x, z), y = p.under(u, v); for (let i = 0; i < n; i++) { D.box(u + (i % 2) * 1.35, y + 0.55 + (i > 1 ? 1.1 : 0), v, 1.2, 1.05, 1.0, c, CUT, 'b'); } p.bump(u - 0.6, u + 2, v - 0.5, v + 0.5, y - 0.2, y + 1.1); };
  stack(553, -1079, 3, 0xb4b3ad); stack(549, -1086, 4, 0xb4b3ad); stack(541, -1068.5, 2, 0xb98a5a); { const [u, , v] = at(556.5, -1076), y = p.under(u, v); D.box(u, y + 0.5, v, 0.3, 1.4, 6, g, CUT, 'b'); p.bump(u - 0.15, u + 0.15, v - 3, v + 3, y - 0.2, y + 1.2); for (const e of [-2.6, 0, 2.6]) for (const s of [0.07, -0.07]) D.box(u + s, y + 1.6, v + e, 0.03, 0.9, 0.03, 0x7a4a32, 0, 'tb'); }
  // The fence: posts, green cloth on wire, banners at the corner, one leaf open toward Wrightwood Avenue.
  const { runs, point } = stretches(LOT, { closed: true, gates: [[548, -1068.1]], gap: 3.4 }), T = p.thin, q = (s: number): [number, number, number] => { const [x, z] = point(s), [u, , v] = at(x, z); return [u, p.under(u, v), v]; };
  for (const [a, b] of runs) { const n = Math.max(1, Math.round((b - a) / 3)); for (let i = 0; i < n; i++) { const u = q(a + ((b - a) * i) / n), v = q(a + ((b - a) * (i + 1)) / n), up = (w: number[], e: number) => [w[0], w[1] + e, w[2]]; T.quad(up(u, 0.12), up(v, 0.12), up(v, 1.82), up(u, 1.82), 0x24493a, M.FABRIC); D.cyl(u[0], u[2], u[1] - 0.1, u[1] + 2, 0.035, 0.035, 5, 0x9aa1a3, 0, false); D.beam(up(u, 1.92), up(v, 1.92), 0.045, 0x9aa1a3, 0, 0); p.fence(u[0], u[2], v[0], v[2], Math.min(u[1], v[1]) - 0.3, Math.max(u[1], v[1]) + 1.95); } }
}
/** What hangs on that fence toward the crossing: a white and an orange board; barriers of concrete before it. */
export function clarkBoards(k: Kit) {
  const [a, b] = [LOT[3], LOT[4]], w = k.wall(a[0], a[1], b[0], b[1]), D = w.draw, sign = (z: number, l: number, h: number, bg: string, fg: string, lines: string[]) => w.board(l, h, (c, W, H) => { box(c, 0, 0, W, H, bg); lines.forEach((t, i) => write(c, t, W / 2, (H * (i + 0.5)) / lines.length, W * 0.9, (H / lines.length) * 0.62, fg, { font: SANS, weight: 800 })); }, 0.1, w.under(0, z) + 1.05, z, { on: true, px: 48 });
  k.cast = 0; sign(13, 2.7, 1.3, '#eceae4', '#33383a', ['48 HOMES', 'SHOPS BELOW']); sign(9.8, 1.7, 1.3, '#d8622c', '#ffffff', ['GATE 1']); sign(-6, 2.4, 1.1, '#eceae4', '#a4332c', ['HARD HATS', 'ONLY']); for (let i = 0; i < 5; i++) { const z = -14 + i * 3.1, y = w.under(1.1, z); D.box(1.1, y + 0.2, z, 0.6, 0.4, 2.9, 0xc9c6bd, CUT, 'b'); D.box(1.1, y + 0.6, z, 0.26, 0.5, 2.9, 0xc9c6bd, CUT, 'b'); w.bump(0.85, 1.35, z - 1.45, z + 1.45, y - 0.2, y + 0.85); } for (const z of [3.2, 4.6]) { const y = w.under(1.1, z); D.box(1.1, y + 0.45, z, 0.5, 0.9, 1.2, 0xd8622c, 0, 'b'); w.bump(0.85, 1.35, z - 0.6, z + 0.6, y - 0.2, y + 0.9); }
}
/** 2701 N Clark, the old Leon hotel: in 2026 it got a fourth floor of dark metal and glass, a step behind the brick, and flats below. Photographs of that summer, when it was a frame. */
export function link(k: Kit) {
  const RING: XZ[] = [[475.52, -1283.78], [481.05, -1271.09], [507.97, -1282.76], [502.28, -1295.85]], p = k.at(491.7, -1283.3, 0, 6.56), D = p.draw, r = mine(p, inset(RING, 0.7)), y0 = 12.1, y1 = 15.7, dark = 0x2c3033;
  walls(D, r, y0, y1, dark, 0); flat(D, r, y1 - 0.05, 0xb9b7b0, CUT); p.block(r, y0, y1); r.forEach((a, i) => { const b = r[(i + 1) % r.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); p.frame((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, Math.atan2(-(b[0] - a[0]), -(b[1] - a[1]))); D.box(0.08, y1, 0, 0.5, 0.26, l + 0.4, 0x1f2224); if (i < 2) for (let j = 0, n = Math.round(l / 2.6); j < n; j++) win(D, y0 + 0.6, -l / 2 + (l * (j + 0.5)) / n, 1.75, 2.35, { c: 0, f: BLACK, n: 2, one: true, sill: false }, 0.02); }); p.frame(); const e = mine(p, inset(RING, 0.12)); for (const i of [0, 1]) { const a = e[i], b = e[i + 1]; p.fence(a[0], a[1], b[0], b[1], y0 - 0.3, y0 + 0.9); }
}

/** What sticks up from the row between Drummond Place and Diversey Parkway. Its shops change often and keep the made-up names of the rules. In the frame of a front +x points to the street. */
export function clarkRow(k: Kit) {
  const st = 0xcfc7b4, black = 0x26282b;
  { const w = k.wall(453.3, -1334.2, 456.3, -1326.8), D = w.draw, l = 8, y = 12, c = 0x9c6b4a; for (const s of [1, -1]) { D.box(-0.15, y + 0.5, s * (l / 2 - 0.75), 0.45, 1.1, 1.5, c, M.BRICK, 'b'); D.box(-0.15, y + 1.1, s * (l / 2 - 0.75), 0.6, 0.14, 1.62, st, CUT); for (const e of [-0.5, 0.5]) { D.box(-0.15, y + 1.38, s * (l / 2 - 0.75) + e, 0.45, 0.45, 0.45, c, M.BRICK, 'b'); D.box(-0.15, y + 1.63, s * (l / 2 - 0.75) + e, 0.55, 0.1, 0.55, st, CUT); } } for (const v of [7.6, 10.9]) D.box(0.05, v, 0, 0.1, 0.2, l, st, CUT, 'k'); }
  { const w = k.wall(450.5, -1341.2, 453.3, -1334.2), D = w.draw, l = 7.5, y = 8.6; D.box(-0.05, y + 0.1, 0, 0.4, 0.26, l, black); arc(D, -0.1, y, 0, 0, 1.15, 0.2, 0xb9a886, M.BRICK, 0, Math.PI, 12); arc(D, -0.1, y, 0, 1.12, 1.4, 0.42, black, 0, 0, Math.PI, 14); D.disc(0.14, y + 0.55, 0, 0.42, 12, black); D.disc(0.16, y + 0.55, 0, 0.24, 10, 0x8d8874); for (const s of [1, -1]) D.box(-0.05, y + 0.3, s * 1.9, 0.4, 0.3, 1.2, black); }
  { const w = k.wall(441, -1369.4, 444.95, -1355.27), D = w.draw, l = 14.7, y = 7.7, c = 0xa98f66; for (const [a, h] of [[9.6, 0.5], [4.2, 1.0]]) { D.box(-0.15, y + h / 2, 0, 0.45, h, a, c, M.BRICK, 'b'); D.box(-0.15, y + h + 0.06, 0, 0.6, 0.14, a + 0.14, st, CUT); } D.box(0.05, 6.95, 0, 0.1, 0.18, l - 0.8, st, CUT, 'k'); }
  { const w = k.wall(438.2, -1381.6, 440.8, -1369.9), D = w.draw, l = 12, y = 4.3, tc = 0xdedacb; D.box(-0.1, y + 0.35, 0, 0.5, 0.8, l, tc, CUT, 'b'); D.box(-0.1, y + 0.95, 0, 0.4, 0.5, l * 0.5, tc, CUT, 'b'); D.box(0.0, y + 0.78, 0, 0.7, 0.12, l + 0.1, tc, CUT); for (let i = 0; i < 26; i++) { const z = -l / 2 + 0.25 + i * 0.46, u = Math.abs(z) < l * 0.25 ? 1.2 : 0.84; D.quad([0.12, y + u, z + 0.17], [0.12, y + u, z - 0.17], [0.02, y + u + 0.26, z], [0.02, y + u + 0.26, z], 0xc9c4b2, CUT, true); } }
}
/** 2628: fluted piers round the door, the carved name, a window under a green cloth. */
export function readingRoom(k: Kit) {
const w = k.wall(514.3, -1145.1, 511.9, -1150.8), D = w.draw, l = 6.1, c = 0xc3bdaf; D.box(0.06, 0.4, 0, 0.12, 0.9, l, 0x9d978a, CUT, 'kb'); D.box(0.08, 1.7, 1.45, 0.3, 3.4, 2.3, c, CUT, 'kb'); for (const s of [1, -1]) for (let i = 0; i < 3; i++) D.box(0.26, 1.65, 1.45 + s * (0.74 + i * 0.14), 0.08, 3.0, 0.08, 0xaaa496, CUT, 'tbk'); sheet(D, 0.24, 0, 2.6, 0.87, 2.03, 0x5a3f2c); sheet(D, 0.25, 1.0, 2.1, 1.1, 1.8, 0x3f4a50, M.WINDOW); win(D, 1.0, -1.55, 1.7, 1.5, { c, t: 0.14, code: CUT, f: BLACK, n: 3, one: true }); D.quad([0.08, 3.1, -0.5], [0.95, 2.45, -0.5], [0.95, 2.45, -2.6], [0.08, 3.1, -2.6], 0x2f5a46, M.FABRIC, true); w.board(4.6, 0.3, label('CHRISTIAN SCIENCE READING ROOM', '#7f796b', '#b8b2a4', { font: SERIF, weight: 700, pad: 0.05 }), 0.03, 4.05, 0, { px: 90 });
}
