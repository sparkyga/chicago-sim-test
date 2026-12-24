import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { curtain, mine, volume, win } from '../exteriors/facade';
import type { Kit, Place } from '../exteriors/kit';
import { bar, flat, pitched, roofed, walls, type XZ } from '../exteriors/roofs';
import * as P from './parts';

/** The house of a shoe manufacturer, 1914, by Holabird and Roche, since 1920 a college of the Salvation Army: dark red brick with white stone around every window, two gables,
 *  tall chimneys, a porch with a room over it. The front looks south into the grounds, one like it to Addison Street. */
const B = M.BRICK, CUT = M.CONCRETE, TILE = M.SHINGLE, Q = Math.PI / 2, RED = 0x8c5346, WHITE = 0xd9d4c6, SLATE = 0x5b534f, COPPER = 0x6f9a88, GLASS = 0x2a3338, WOOD = 0x54302c, FOOT = 0.9, E = 9;
const rect = (x0: number, x1: number, z0: number, z1: number): XZ[] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];

/** A group of leaded windows in one white frame: `n` lights wide, two high. */
function lights(D: Shape, x: number, y: number, z: number, n: number, h: number, on = false) {
  const w = n * 0.78; D.box(x + 0.05, y + h / 2, z, 0.1, h + 0.56, w + 0.56, WHITE, CUT, 'k');
  for (const s of [1, -1]) for (let i = 0; i < 3; i++) D.box(x + 0.04, y - 0.1 + (h * (i + 0.25)) / 2.6, z + s * (w / 2 + 0.36), 0.08, 0.3, 0.26, WHITE, CUT, 'k'); // teeth of stone in the brick
  win(D, x + 0.1, y, z, w, h, { cols: n, rows: 2, frame: 0x3a2a26, sill: false, glass: GLASS, lit: on }); D.box(x + 0.16, y + h * 0.56, z, 0.08, 0.12, w, WHITE, 0, 'k'); for (let i = 1; i < n; i++) D.box(x + 0.16, y + h / 2, z - w / 2 + (w * i) / n, 0.08, h, 0.13, WHITE, 0, 'k');
}
/** Bay of three sides with windows on every floor and a white parapet. */
function bay(p: Place, z: number, w: number, d: number, top: number) {
  const c = 1.1, r: XZ[] = [[-0.1, z - w / 2], [0, z - w / 2], [d, z - w / 2 + c], [d, z + w / 2 - c], [0, z + w / 2], [-0.1, z + w / 2]], D = p.draw; walls(D, [...r].reverse(), -0.6, top, RED, B); flat(D, [...r].reverse(), top, WHITE, CUT); p.bump(0, d, z - w / 2 + c / 2, z + w / 2 - c / 2, -0.6, top);
  for (const y of [FOOT - 0.1, 4.65, top - 0.5]) { D.box(d / 2, y, z, d + 0.16, 0.26, w - c * 2 + 0.1, WHITE, CUT); for (const s of [1, -1]) D.beam([d, y, z + s * (w / 2 - c)], [0, y, z + s * w / 2], 0.24, WHITE, CUT); }
  for (const [y, h] of [[FOOT + 0.7, 2.6], [5.5, 2.4]]) { lights(D, d, y, z, 4, h, y > 5); for (const s of [1, -1]) { const a = Math.atan2(c, d), zz = z + s * (w / 2 - c / 2), l = Math.hypot(c, d) * 0.62; for (const [e, o] of [[0.02, WHITE], [0.05, GLASS]] as const) { const u = l / 2 + (o === WHITE ? 0.16 : 0), dx = Math.sin(a) * u * -1, dz = Math.cos(a) * u; const x = d / 2 + Math.cos(a) * e * 0.9 + 0.02, Z = zz + s * e, b = o === WHITE ? 0.2 : 0; const A = [x + dx, 0, Z + s * dz], K = [x - dx, 0, Z - s * dz], q = s > 0 ? [A, K] : [K, A]; D.quad([q[0][0], y - b, q[0][2]], [q[1][0], y - b, q[1][2]], [q[1][0], y + h + b, q[1][2]], [q[0][0], y + h + b, q[0][2]], o, o === WHITE ? CUT : M.GLASS, true); } } }
}
function chimney(p: Place, x: number, z: number, y0: number, y1: number, w = 1.3, l = 1.9) { const D = p.draw; D.box(x, (y0 + y1) / 2, z, w, y1 - y0, l, RED, B, 'b'); for (const [y, e] of [[y1 - 1.3, 0.16], [y1, 0.3]]) D.box(x, y, z, w + e, 0.24, l + e, y > y1 - 1 ? WHITE : RED, y > y1 - 1 ? CUT : B); for (const s of [1, -1]) D.cyl(x, z + s * l * 0.25, y1, y1 + 0.6, 0.22, 0.18, 8, 0xa56a4a); p.block(rect(x - w / 2, x + w / 2, z - l / 2, z + l / 2), y0, y1); }
/** Gabled front of a cross wing in the drawing frame: white coping, kneelers, a pierced stone in the middle. */
function gable(D: Shape, w: number, top: number, attic: boolean) {
  for (const s of [1, -1]) { bar(D, [0.02, E - 0.2, s * (w / 2 + 0.05)], [0.02, top + 0.25, 0], 0.42, WHITE, CUT); D.box(0.02, E - 0.2, s * (w / 2 - 0.05), 0.5, 0.7, 0.7, WHITE, CUT); }
  D.box(0.06, top - 1.6, 0, 0.12, 0.78, 0.78, WHITE, CUT, 'k'); D.box(0.1, top - 1.6, 0, 0.1, 0.34, 0.34, RED, B, 'k'); D.box(0.02, top + 0.4, 0, 0.44, 0.6, 0.5, WHITE, CUT);
  if (attic) lights(D, 0, 9.1, 0, 2, 1.9);
}
export function manor(k: Kit) {
  const p = k.at(205, -2997, 0.4265, 4.9), D = p.draw, W1 = 12.1, W2 = -13.6, R = 14.8;
  volume(p, rect(-17.7, 16.9, -8.5, 8.5), -0.6, E, RED, B, { parapet: 0.1 }); D.box(-0.4, 0.2, 0, 34.8, 1.5, 17.2, WHITE, CUT, 'b');
  // Long roof, and a wing across it at each end with a gable to the south and to the north.
  roofed(p, [-17.7, 0], [16.9, 0], 8.2, E, 14, SLATE, TILE, { wall: RED, wallCode: B, over: 0.3 }); D.box(-0.4, 14.05, 0, 34.6, 0.2, 0.3, COPPER);
  for (const [x, h] of [[W1, 4.8], [W2, 4.1]]) { roofed(p, [x, -8.5], [x, 8.5], h, E, R, SLATE, TILE, { wall: RED, wallCode: B }); D.box(x, R + 0.05, 0, 0.3, 0.2, 16.6, COPPER); }
  for (const s of [1, -1]) {
    const f = (x: number, y = 0) => p.frame(x, y, s * 8.5, -s * Q); // from here +x is out of the wall
    f(W1); gable(D, 9.6, R, true); bay(p, 0, 6, 1.35, 8.6); D.box(0.03, 4.75, 0, 0.12, 0.22, 9.6, WHITE, CUT, 'k');
    f(W2); gable(D, 8.2, R, false); lights(D, 0, 5.6, 0, 4, 2.2, s > 0); for (const z of [1.7, -1.7]) lights(D, 0, 1.6, z, 2, 2.4, z > 0); lights(D, 0, 9.2, 0, 2, 1.7); D.box(0.03, 4.75, 0, 0.12, 0.22, 8.2, WHITE, CUT, 'k');
    // Between them: a chimney up the wall with a niche, windows, two dormers.
    f(-8.4); D.box(0.4, 5.2, 0, 0.8, 11, 2, RED, B, 'b'); p.bump(0, 0.8, -1, 1, -0.5, 10); D.box(0.84, 5.9, 0, 0.1, 2.7, 1.3, WHITE, CUT, 'k'); D.box(0.9, 5.9, 0, 0.08, 2, 0.66, 0x9a9486, CUT, 'k'); D.cyl(0.96, 0, 5.1, 6.6, 0.24, 0.16, 7, WHITE, CUT); pitched(D, [0.95, 0], [0.7, 0], 0.8, 7.2, 8, WHITE, CUT);
    p.frame(); chimney(p, -8.4, s * 8.1, 10, 18.4, 2, 1.2);
    f(-3.4); lights(D, 0, 1.6, 0, 3, 2.5, s > 0); lights(D, 0, 5.6, 0, 3, 2.2); D.box(0.03, 4.75, 0, 0.12, 0.22, 9, WHITE, CUT, 'k'); if (s < 0) { f(4); lights(D, 0, 1.6, 0, 4, 2.5, true); lights(D, 0, 5.6, 0, 4, 2.2); }
    for (const x of [-4.6, 0.6]) { p.frame(x, 0, s * 8.1, -s * Q); D.box(-1.2, 9.9, 0, 2.6, 2.2, 1.9, WOOD, M.BOARDS, 'b'); pitched(D, [0.25, 0], [-3.4, 0], 1.25, 10.8, 12.4, SLATE, TILE, { wall: WOOD, wallCode: M.BOARDS, over: 0.2 }); win(D, 0.1, 9.6, 0, 1.1, 1.1, { cols: 2, rows: 2, trim: WOOD, frame: 0x2a1a18, sill: false }); for (const q of [1, -1]) bar(D, [0.4, 10.7, q * 1.45], [0.4, 12.5, 0], 0.16, WOOD); }
    p.frame();
  }
  // The porch: an arch one drives through, three windows over it, a parapet with a shield.
  p.frame(5.05, 0, 8.5, -Q); { const d = 4.7, w = 4.6, T = 9.1; for (const s of [1, -1]) { D.box(d / 2, 2, s * (w / 2 - 0.45), d, 5.2, 0.9, RED, B, 'b'); p.bump(0, d, s * (w / 2 - 0.45) - 0.45, s * (w / 2 - 0.45) + 0.45, -0.5, 4.6); D.box(d - 0.2, 4.4, s * (w / 2 + 0.05), 0.9, 10, 0.6, RED, B, 'b'); D.box(d - 0.2, 4.9, s * (w / 2 + 0.05), 1, 0.3, 0.7, WHITE, CUT); D.ball(d - 0.2, T + 0.75, s * (w / 2 + 0.05), 0.3, 0.32, 0.3, 8, WHITE, CUT); }
    D.box(d / 2, 6.8, 0, d, 4.4, w, RED, B, 'b'); p.bump(0, d, -w / 2, w / 2, 4.5, T); D.quad([0, 4.6, -w / 2], [d, 4.6, -w / 2], [d, 4.6, w / 2], [0, 4.6, w / 2], 0x8d8778, CUT); D.box(d / 2, T, 0, d + 0.2, 0.3, w + 0.3, WHITE, CUT);
    for (const x of [d, 0.1]) { const sp = 2.6, rw = 1.4, rh = 1.35; for (let i = 0; i < 10; i++) { const a = (Math.PI * i) / 10, b = (Math.PI * (i + 1)) / 10, q = (t: number, e: number, o: number) => [x + o, sp + Math.sin(t) * (rh + e), Math.cos(t) * (rw + e)]; D.quad(q(a, 0, 0.1), q(a, 0.34, 0.1), q(b, 0.34, 0.1), q(b, 0, 0.1), WHITE, CUT, true); D.quad([x, 4.75, Math.cos(a) * rw], [x, 4.75, Math.cos(b) * rw], q(b, 0, 0), q(a, 0, 0), RED, B, true); } }
    for (const s of [1, -1]) D.box(d + 0.04, 1.2, s * 1.56, 0.14, 2.9, 0.34, WHITE, CUT, 'k'); lights(D, d, 5.6, 0, 3, 2.4, true); D.box(d + 0.06, T - 0.55, 0, 0.12, 0.62, 0.62, WHITE, CUT, 'k'); for (const s of [1, -1]) { p.frame(5.05 + s * w / 2, 0, 8.5 + d / 2, s > 0 ? 0 : Math.PI); lights(D, 0, 5.6, 0, 2, 2.2); } p.frame(5.05, 0, 8.5, -Q);
    D.box(0.08, 1.7, 0, 0.12, 2.7, 1.5, 0x3a2620, M.BOARDS, 'k'); D.box(0.06, 1.8, 0, 0.1, 3.1, 1.9, WHITE, CUT, 'k'); D.box(0.13, 1.6, 0, 0.12, 2.5, 1.4, 0x3a2620, M.BOARDS, 'k'); }
  p.frame();
  // Ends: windows in pairs, a chimney at the east.
  for (const s of [1, -1]) { p.frame(s > 0 ? 16.9 : -17.7, 0, 0, s > 0 ? 0 : Math.PI); for (const z of [-5.6, 0, 5.6]) { lights(D, 0, 1.6, z, 3, 2.5, z > 0); lights(D, 0, 5.6, z, 3, 2.2); } D.box(0.03, 4.75, 0, 0.12, 0.22, 17, WHITE, CUT, 'k'); lights(D, 0, 9.6, 0, 2, 1.7); } p.frame(); chimney(p, 15.8, -3, 10, 18.2);
  P.flagpole(k.at(196.5, -2977, 0), { h: 11, flag: 'us' });
}

export const MUMFORD: XZ[] = [[145.33, -2957.2], [146.4, -2957.2], [146.49, -2948.21], [214.01, -2949.19], [214.02, -2950.41], [220.72, -2950.51], [220.63, -2958.13], [214.69, -2958.03], [214.6, -2965.49], [208.04, -2965.39], [208.07, -2969.51], [203.96, -2969.55], [204.07, -2965.43], [156.68, -2964.89], [156.56, -2969.16], [152.75, -2969.03], [152.71, -2964.77], [146.62, -2964.81], [146.73, -2959.03], [145.35, -2958.88]];
/** Mumford Hall, opened up in 2009 by Harding Partners: a long low house of grey brick whose ground floor is all glass toward the lawns, with a hall under a thin white roof in front of it. */
export function mumford(k: Kit) {
  const y = 4.66, p = k.at(180, -2957, 0, y), wall = 0x817d76, white = 0xe9e7e0, H = 6.9, pane = 0x5d6f70;
  volume(p, mine(p, MUMFORD), -0.6, H, wall, B, { roof: 0x7f9a5f, parapet: 0.35 }); // grass grows on its roof
  for (const [ax, az, bx, bz, hall] of [[204.07, -2965.43, 156.68, -2964.89, 1], [146.49, -2948.21, 214.01, -2949.19, 0]]) {
    const q = k.wall(ax, az, bx, bz, y), D = q.draw, l = Math.hypot(bx - ax, bz - az), n = Math.round(l / 1.5); D.box(0.04, 1.75, 0, 0.08, 3.3, l - 1, white, 0, 'k');
    curtain(D, 0.1, 0.25, 3.25, -l / 2 + 0.7, l / 2 - 0.7, n, 1, { seed: ax, lit: 0.75, glass: pane, bar: white }); D.box(0.3, 3.5, 0, 0.7, 0.2, l - 0.6, white, 0, 'k'); D.box(0.05, H - 0.1, 0, 0.3, 0.2, l, 0x5f5c57, 0, 'k');
    // Windows upstairs in groups, some panes yellow or blue.
    for (let i = 0, z = -l / 2 + 2.5; z < l / 2 - 3; i++) { const w = [3.6, 2.2, 3.6, 1.4][i % 4]; win(D, 0.03, 4.35, z + w / 2, w, 1.55, { cols: Math.round(w / 1.2), rows: 1, frame: 0xd9d6cc, sill: false, lit: i % 3 === 0 }); if (i % 2) D.box(0.09, 5.12, z + 0.42, 0.04, 1.4, 0.66, i % 4 === 1 ? 0xd9b23a : 0x3a6fae, M.GLOSS, 'k'); z += w + [2.6, 3.2, 1.8, 3][i % 4]; }
    if (!hall) continue;
    const d = 5, w = 21, c = -4; q.bump(0, d, c - w / 2, c + w / 2, -0.5, 3.8); D.box(d / 2 + 0.4, 3.78, c, d + 1.6, 0.26, w + 2, white); D.box(d / 2, 0, c, d + 0.3, 0.5, w + 0.3, 0xb9b5aa, CUT, 'b');
    q.frame(d, 0, c); curtain(D, 0, 0.25, 3.65, -w / 2, w / 2, 16, 1, { seed: 3, lit: 0.9, glass: pane, bar: white }); for (const s of [1, -1]) { q.frame(d / 2, 0, c + s * w / 2, -s * Q); curtain(D, 0, 0.25, 3.65, -d / 2, d / 2, 4, 1, { seed: 5 + s, lit: 0.9, glass: pane, bar: white }); } q.frame();
    for (let i = 0; i < 4; i++) { D.cyl(d * 0.45, c - 7.5 + i * 5, 3.9, 4.25, 0.75, 0.7, 12, white); D.cyl(d * 0.45, c - 7.5 + i * 5, 4.25, 4.3, 0.62, 0.62, 12, 0xbfd4d8, M.GLASS); } // round skylights
  }
}
