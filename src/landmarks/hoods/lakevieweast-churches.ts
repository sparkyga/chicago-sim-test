import { M } from '../../game/art';
import { cornice, win } from '../exteriors/facade';
import { box, write, type Kit, type Place } from '../exteriors/kit';
import { arc, balusters, lancet, oculus, strip } from '../exteriors/masonry';
import { own } from '../exteriors/house';
import { bar, roofed, square, stage, walls, type XZ } from '../exteriors/roofs';
import { light } from '../exteriors/windows';
import { buttresses, parapet, portal, steeple } from './parts';
import { B, CUT, G, carved, ionic, leaves, tip, verge, wall } from './lakevieweast-kit';

/** Outlines of the churches that are drawn here from the ground up. */
export const RINGS: Record<'resurrection' | 'unitarian' | 'baptist' | 'trinity', XZ[]> = {
  resurrection: [[-535.01, -2437.9], [-534.53, -2422.21], [-531.63, -2422.33], [-531.63, -2422.94], [-511.36, -2423.4], [-511.37, -2421.41], [-498.72, -2421.62], [-499.31, -2443.57], [-513.94, -2443.22], [-513.83, -2438.8], [-532.42, -2438.35], [-532.43, -2438.04]],
  unitarian: [[280.03, -2035.78], [280.38, -2021.9], [283.12, -2021.88], [283.57, -2002.22], [286.01, -2002.34], [286.15, -1999.6], [292.7, -1999.86], [292.57, -2003.05], [297.3, -2003.18], [296.83, -2021.77], [300.04, -2021.89], [299.69, -2036.22]],
  trinity: [[-527.53, -2018.9], [-527.42, -2014.93], [-521.19, -2015.06], [-521.23, -2018.02], [-500.48, -2018.31], [-500.74, -2036.97], [-522.84, -2036.67], [-522.85, -2037.27], [-525.32, -2037.23], [-525.11, -2020.58], [-526.45, -2020.56]],
  baptist: [[-627.95, -1982.34], [-627.82, -1978.26], [-609.2, -1979.07], [-609.96, -1993.66], [-627.55, -1993.01], [-627.21, -1982.36]],
};
/** Brick walls round an outline up to the eaves, solid. */
function shell(p: Place, ring: XZ[], h: number, color: number) { const R = own(p, ring); walls(p.draw, R, -0.8, h, color, B); p.block(R, -0.8, h); }

const SLATE = 0x626c6a, ROOF = M.SHINGLE, WOOD = 0x6a4128, STONE = 0xd8ccb2;

/** Resurrection Lutheran Church on Seminary Avenue, after photos: three round windows under one large arch, a porch of Gothic stone tracery, buttressed
 *  corners, and a cross wing with a gable of its own on School Street. */
export function resurrection(k: Kit) {
  const RED = 0x96493a, p = k.wall(-535.01, -2437.9, -534.53, -2422.21), D = p.draw, E = 7.6; shell(p, RINGS.resurrection, E, RED);
  roofed(p, [-0.3, 0], [-25, 0], 8.05, E - 0.1, 14, SLATE, ROOF, { wall: RED, wallCode: B }); roofed(p, [-30.1, 12.9], [-30.1, -9.2], 6.4, E - 0.1, 13.8, SLATE, ROOF, { wall: RED, wallCode: B });
  // The front stands up over the roof: gable, corners with stone caps, two slim shafts that run up to the tip.
  const X = 0.5, H = 5.6, tipY = 15.3; D.box(X / 2, 4.6, 0, X, 10.4, 15.9, RED, B, 'kt'); wall(D, X, -H, H, 9.8, 10.2, RED); tip(D, X, 0, H, 9.8, tipY - 0.25, RED, B); tip(D, -0.35, 0, -H, 9.8, tipY - 0.25, RED, B); verge(D, 0.08, 0, H + 0.1, 9.75, tipY, 0.62, STONE, CUT);
  for (const s of [1, -1]) {
    p.box(0.55, 4.9, s * 6.9, 1.1, 11, 2.5, RED, B, 'kb'); D.box(-0.6, 9.4, s * 6.9, 1.4, 2, 2.5, RED, B, 'b'); D.box(0.2, 10.45, s * 6.9, 2.1, 0.24, 2.8, STONE, CUT); for (const [u, v] of [[1, 1.05], [1, -1.05], [-0.8, 1.05], [-0.8, -1.05]]) { D.box(u, 10.8, s * 6.9 + v, 0.5, 0.7, 0.5, STONE, CUT, 'b'); square(D, u, s * 6.9 + v, 11.15, 11.75, 0.25, 0.03, STONE, CUT); }
    for (const y of [2.1, 6.4]) lancet(D, 1.12, y, s * 6.9, 0.62, y > 3 ? 2.9 : 1.6, { trim: STONE, ring: 0.2, ears: STONE }); D.box(1.13, 8.7, s * 6.9, 0.16, 0.5, 0.6, STONE, 0, 'k');
    D.box(0.66, 10.2, s * 1.5, 0.34, 8.6, 0.3, STONE, CUT, 'k'); D.box(0.66, 13.9, s * 1.5, 0.44, 0.4, 0.42, STONE, CUT, 'k'); D.box(0.6, 12.2, s * 1.5, 0.3, 4.3, 0.3, STONE, CUT, 'k');
  }
  D.box(0.62, 14.7, 0, 0.4, 1.9, 0.9, STONE, CUT, 'k'); bar(D, [0.6, 15.6, 0], [0.6, 16.9, 0], 0.18, STONE); bar(D, [0.6, 16.4, 0.4], [0.6, 16.4, -0.4], 0.18, STONE);
  arc(D, X, 8.3, 0, 4.3, 4.75, 0.3, 0xa9553f, B, 0, Math.PI, 18); arc(D, X, 8.3, 0, 3.7, 4.3, 0.16, 0x86402f, B, 0, Math.PI, 18); for (const s of [1, -1]) { D.box(X + 0.15, 7, s * 4.5, 0.3, 2.6, 0.45, 0xa9553f, B, 'k'); D.box(X + 0.18, 8.3, s * 4.5, 0.4, 0.3, 0.6, STONE, CUT, 'k'); }
  for (const z of [-2.75, 0, 2.75]) lancet(D, X + 0.02, 5.85, z, 1.75, z ? 3.7 : 4.4, { trim: 0xa9553f, ring: 0.22, glass: 0x4a6a86, sill: STONE, n: 8, lead: 0xc9c2b2 }); D.quad([X + 0.2, 11.2, 0], [X + 0.2, 11.55, -0.35], [X + 0.2, 11.9, 0], [X + 0.2, 11.55, 0.35], STONE); for (const s of [1, -1]) tip(D, X + 0.2, s * 2.15, 0.42, 10.2, 11, STONE);
  // Porch.
  const d = 1.7, W = 4.7; for (const z of [-4.5, -1.5, 1.5, 4.5]) p.box(X + d - 0.25, 2.2, z, 0.5, 4.6, 0.46, STONE, CUT, 'b'); for (const s of [1, -1]) D.box(X + d / 2, 3.95, s * W, d, 0.8, 0.3, STONE, CUT, 'k'); D.box(X + d / 2, 4.42, 0, d + 0.1, 0.3, W * 2 + 0.3, STONE, CUT, 'k'); for (const z of [-3, 0, 3]) { leaves(D, X, 0.75, z, 1.9, 2.4, 2, WOOD, 0.5); for (const s of [1, -1]) D.quad([X + d + 0.02, 3.45, z + s * 1.27], [X + d + 0.02, 4.28, z + s * 1.27], [X + d + 0.02, 4.28, z], [X + d + 0.02, 4.28, z], STONE, CUT, true); }
  for (let i = 0; i < 9; i++) { const z = -4 + i; arc(D, X + d - 0.05, 4.55, z, 0.4, 0.5, 0.12, STONE, 0, 0, Math.PI, 6); D.box(X + d, 5, z + 0.5, 0.14, 0.9, 0.1, STONE, 0, 'k'); } D.box(X + d - 0.05, 5.42, 0, 0.36, 0.16, W * 2 + 0.3, STONE, CUT); for (let i = 0; i <= 12; i++) D.box(X + d - 0.05, 5.68, -4.5 + i * 0.75, 0.16, 0.36, 0.16, STONE, 0, 'tb'); D.box(X + d - 0.05, 5.92, 0, 0.36, 0.14, W * 2 + 0.3, STONE, CUT);
  p.box(X + d / 2, 0.2, 0, d, 1.1, W * 2, 0xbdb3a0, CUT, 'b'); for (let i = 0; i < 4; i++) p.box(X + d + 0.17 + i * 0.33, (0.6 - i * 0.15) / 2 - 0.2, 0, 0.34, 1 - i * 0.15, W * 2, 0xc9c1b0, CUT, 'b');
  // Long sides: round windows between piers. The cross wing toward School Street has three tall lancets over a row of small ones, and the everyday doors.
  for (const s of [1, -1]) { p.frame(-12.5, 0, s * 7.85, -s * Math.PI / 2); for (let i = 0; i < 4; i++) { const z = (i - 1.5) * 5; lancet(D, 0.05, 2.7, z, 1.9, 3.7, { trim: STONE, ring: 0.18, glass: 0x5a7288, ears: STONE, n: 8, lead: 0xb9b2a2 }); } for (let i = 0; i < 5; i++) { const z = (i - 2) * 5; D.box(0.35, 2.4, z, 0.7, 5.6, 0.8, RED, B, 'kb'); D.quad([0.7, 5.2, z + 0.4], [0.7, 5.2, z - 0.4], [0, 6.1, z - 0.4], [0, 6.1, z + 0.4], STONE, CUT); } D.box(0.1, 1, 0, 0.2, 0.3, 23, STONE, CUT, 'k'); D.box(0.12, E - 0.1, 0, 0.36, 0.3, 24, STONE, CUT, 'k'); }
  { const D = k.wall(-511.37, -2421.41, -498.72, -2421.62).draw, x = 0.1; wall(D, x, -6.4, 6.4, 0, E, RED); tip(D, x, 0, 6.4, E, 14.3, RED, B); verge(D, 0, 0, 6.6, E - 0.1, 14.6, 0.5, STONE, CUT); for (const [z, h, y] of [[0, 4.4, 6.9], [-1.9, 3.2, 7], [1.9, 3.2, 7]]) lancet(D, x + 0.02, y, z, 1.05, h, { trim: STONE, ring: 0.2, glass: 0x5a7288, ears: STONE }); D.box(x + 0.1, 6.6, 0, 0.2, 0.26, 6, STONE, CUT, 'k'); for (const z of [-1.7, 0, 1.7]) for (const e of [0.42, -0.42]) lancet(D, x + 0.02, 2.9, z + e, 0.62, 1.9, { trim: STONE, ring: 0.1 }); for (const z of [-4, -1.5, 1.5, 4]) strip(D, x + 0.03, z - 0.6, z + 0.6, 0.3, 1, 0xb9cbd0, M.TILE); oculus(D, x + 0.02, 12.4, 0, 0.34, STONE); for (const z of [5.3]) { D.box(x + 0.1, 1.5, z, 0.2, 3.4, 1.9, STONE, CUT, 'k'); leaves(D, x + 0.22, 0.2, z, 1.3, 2.2, 1, WOOD, 0.4); } }
  p.frame(); // the notice board on the corner, white and Gothic
  const q = k.at(-538.4, -2420.4, -2.35), T = q.draw; for (const s of [1, -1]) q.box(0, 1.6, s * 0.72, 0.16, 3.2, 0.16, 0xece7da, 0, 'b'); q.board(1.3, 1.9, (c, W, h) => { box(c, 0, 0, W, h, '#ece7da'); box(c, W * 0.06, h * 0.04, W * 0.88, h * 0.92, '#23282c'); write(c, 'RESURRECTION', W / 2, h * 0.16, W * 0.78, h * 0.1, '#f4f1e8'); write(c, 'LUTHERAN CHURCH', W / 2, h * 0.3, W * 0.78, h * 0.09, '#f4f1e8'); for (let i = 0; i < 3; i++) write(c, ['SUNDAY 9:30', 'ALL ARE WELCOME', '3309 N SEMINARY'][i], W / 2, h * (0.5 + i * 0.14), W * 0.7, h * 0.07, '#d9d2c0'); }, 0.05, 1.9, 0, { px: 64, both: true }); tip(T, 0.03, 0, 0.86, 2.95, 3.9, 0xece7da); tip(T, -0.03, 0, -0.86, 2.95, 3.9, 0xece7da);
}

/** Second Unitarian Church on Barry Avenue, after photos: one steep gable of red brick, green boards along the edges with the rafters showing, a gabled porch
 *  of green timber, a leaded round window high up. */
export function unitarian(k: Kit) {
  const RED = 0x9b5542, GREEN = 0x3d6358, p = k.wall(283.57, -2002.3, 297.3, -2003.05), D = p.draw, E = 4.35, R = 12.7, h = 7.1; shell(p, RINGS.unitarian, E, RED); const slope = (z: number) => R - ((R - E) * Math.abs(z)) / h;
  roofed(p, [0.03, 0], [-19.8, 0], h, E, R, 0x5a5a58, ROOF, { wall: RED, wallCode: B, over: 0.9 }); roofed(p, [-26, 9.9], [-26, -9.9], 7.1, E, 11.4, 0x5a5a58, ROOF, { wall: RED, wallCode: B, over: 0.4 });
  wall(D, 0.06, -6.85, 6.85, 0, E, RED); tip(D, 0.06, 0, h, E, R - 0.1, RED, B);
  for (const s of [1, -1]) { bar(D, [0.95, E - 0.5, s * (h + 0.35)], [0.95, R + 0.05, 0], 0.36, GREEN); bar(D, [0.4, E - 0.55, s * (h + 0.2)], [0.4, R - 0.15, 0], 0.2, GREEN); for (let i = 0; i < 7; i++) { const z = s * (0.7 + i * 0.98); D.box(0.5, slope(z) - 0.5, z, 1, 0.2, 0.16, GREEN, 0, 'k'); } D.box(0.3, 2, s * 6.7, 0.6, 5, 0.6, RED, B, 'kb'); D.box(0.32, 4.3, s * 6.7, 0.7, 0.2, 0.74, STONE, CUT, 'k'); }
  lancet(D, 0.08, 7.6, 0, 1.45, 2.4, { trim: RED, ring: 0.3, glass: 0x46525a, sill: STONE, n: 10, lead: 0xa9a496 }); for (const s of [1, -1]) D.box(0.14, 8.55, s * 1.05, 0.16, 0.36, 0.4, STONE, 0, 'k'); arc(D, 0.1, 9, 0, 1.03, 1.12, 0.12, STONE, 0, 0, Math.PI, 10); D.box(0.12, 1, 0, 0.14, 0.24, 13.7, STONE, CUT, 'k');
  // Porch: brick up to the eaves, timber above, a stair of three steps.
  const Z = 0, d = 3.12, w = 3.25; p.block([[0, -w], [d, -w], [d, w], [0, w]], -0.5, 3); D.box(d / 2, 1.3, Z, d, 3.6, w * 2, RED, B, 'kbt'); roofed(p, [d + 0.65, Z], [-0.2, Z], w + 0.25, 2.85, 6.7, 0x5a5a58, ROOF, { wall: GREEN, over: 0.35 }); for (const s of [1, -1]) { bar(D, [d + 0.95, 2.35, s * (w + 0.62)], [d + 0.95, 6.8, 0], 0.3, GREEN); bar(D, [d + 0.7, 3.1, s * 1.5], [d + 0.7, 5, s * 0.2], 0.15, 0x547a6d); D.box(d + 0.2, 1.2, s * 2.85, 0.5, 3.6, 0.6, RED, B, 'kb'); D.box(d + 0.22, 2.9, s * 2.85, 0.6, 0.2, 0.74, STONE, CUT, 'k'); D.box(d + 0.06, 1.75, s * 1.75, 0.12, 2.1, 0.75, 0x46525a, M.WINDOW, 'k'); D.box(d + 0.1, 2.85, s * 1.75, 0.1, 0.12, 0.85, GREEN, 0, 'k'); D.box(d + 0.1, 0.62, s * 1.75, 0.16, 0.2, 0.95, STONE, CUT, 'k'); }
  D.box(d + 0.7, 3.05, 0, 0.2, 0.22, 5.6, GREEN); D.box(d + 0.7, 4.6, 0, 0.16, 0.18, 2.7, 0x547a6d); for (const z of [-0.6, 0, 0.6]) D.box(d + 0.7, 3.9, z, 0.12, 1.5, 0.12, 0x547a6d); leaves(D, d + 0.02, 0.45, 0, 1.9, 2.15, 2, 0x8a5a30, 0); for (const s of [1, -1]) arc(D, d + 0.1, 1.7, s * 0.02, 0.42, 0.5, 0.05, 0xd9cda8, 0, s > 0 ? -Math.PI / 2 : Math.PI / 2, s > 0 ? Math.PI / 2 : (Math.PI * 3) / 2, 8);
  for (let i = 0; i < 3; i++) p.box(d + 0.3 + i * 0.36, 0.08 - i * 0.08, 0, 0.72, 0.7 - i * 0.16, 3.6 + i * 0.4, 0xc9c1b0, CUT, 'b');
  const q = k.at(298.6, -1996.2, -Math.PI / 2), T = q.draw; for (const s of [1, -1]) q.box(0, 0.8, s * 0.72, 0.13, 1.8, 0.13, GREEN, 0, 'b'); q.board(1.35, 1.1, (c, W, H) => { box(c, 0, 0, W, H, '#3d6358'); box(c, W * 0.05, H * 0.06, W * 0.9, H * 0.88, '#e9e4d3'); write(c, 'SECOND UNITARIAN', W / 2, H * 0.24, W * 0.8, H * 0.13, '#2f4d44'); write(c, 'CHURCH', W / 2, H * 0.42, W * 0.5, H * 0.13, '#2f4d44'); write(c, 'SUNDAYS 9:30 AND 11:15', W / 2, H * 0.68, W * 0.76, H * 0.09, '#5b5b52'); }, 0.09, 1.35, 0, { px: 64, both: true }); T.box(0, 2.02, 0, 0.5, 0.1, 1.9, 0x5a5a58);
}

/** Anshe Emet on Pine Grove Avenue, after photos: a white portico between plain brick piers, an inscribed band, a balustrade, a brick gable with the star. */
export function ansheEmet(k: Kit) {
  const RED = 0x96543f, WHITE = 0xe6decd, p = k.wall(186.42, -3472.88, 176.51, -3495.58), D = p.draw, T = 1.5, W = 12.35, m = 7.5, y = 1;
  for (const s of [1, -1]) { p.box(T / 2, 5.9, s * ((W + m) / 2), T, 13.2, W - m, RED, B, 'kb'); D.box(T + 0.03, 7, s * 10, 0.08, 7.6, 2.6, 0x874936, B, 'k'); for (const [h, t] of [[2.4, 0.2], [11.1, 0.34]]) D.box(T + 0.06, h, s * 10, 0.16, t, 5, WHITE, CUT, 'k'); lancet(D, T + 0.02, 0.9, s * 9.4, 0.8, 1.35, { trim: WHITE, ring: 0.12 }); }
  D.box(T / 2 + 0.2, 10.35, 0, T + 0.4, 1.9, m * 2, WHITE, CUT, 'k'); p.board(13.4, 0.7, carved('MINE HOUSE SHALL BE A HOUSE OF PRAYER FOR ALL PEOPLES', '#ddd5c4'), T + 0.43, 10.2, 0, { px: 60 }); cornice(D, T, 11.25, 0, W * 2, 0.7, 0.75, WHITE, { step: 0.9, code: CUT, ends: 0.2 });
  balusters(D, T - 0.05, -W + 3.2, W - 3.2, 12, 1.15, WHITE, 0.5); for (const z of [-W + 1.6, W - 1.6]) D.box(T - 0.1, 12.55, z, 0.6, 1.2, 3.2, WHITE, CUT, 'k'); for (const z of [-4.6, 0, 4.6]) D.box(T - 0.05, 12.55, z, 0.6, 1.2, 1, WHITE, CUT, 'k');
  wall(D, 0.05, -m, m, 0, 9.5, RED); p.box(T / 2 + 0.3, y / 2 - 0.3, 0, T + 0.6, y + 0.6, m * 2, 0xcfc6b4, CUT, 'b'); for (let i = 0; i < 5; i++) p.box(T + 0.77 + i * 0.33, (y - 0.17 * (i + 1)) / 2 - 0.2, 0, 0.34, y - 0.17 * (i + 1) + 0.4, m * 2 - 0.6, 0xcfc6b4, CUT, 'b');
  for (const z of [-6.75, -2.3, 2.3, 6.75]) ionic(p, 0.98, z, y, 9.4, 0.5, WHITE, 0.4);
  for (const z of [-4.5, 0, 4.5]) { D.box(0.15, 2.7, z, 0.3, 3.9, 2.9, WHITE, CUT, 'k'); D.box(0.35, 4.75, z, 0.7, 0.24, 3.3, WHITE, CUT, 'k'); leaves(D, 0.32, y, z, 2, 2.5, 2, 0x4a3426, 0.55); D.box(0.12, 6, z, 0.16, 1.1, 2.5, WHITE, CUT, 'k'); for (const e of [-0.8, 0.8]) win(D, 0.06, 7.5, z + e, 0.75, 0.85, { cols: 2, rows: 2, trim: WHITE, surround: 0.14, sill: false, lit: e > 0 }); }
  D.quad([0.2, 11.9, 9.4], [0.2, 11.9, -9.4], [0.2, 16.4, 0], [0.2, 16.4, 0], RED, B); for (const s of [1, -1]) { bar(D, [0.4, 11.95, s * 10], [0.4, 16.7, 0], 0.62, 0x2f3b36); D.quad([0.2, 11.9, s * 9.7], [0.2, 16.65, 0], [-16, 16.65, 0], [-16, 11.9, s * 9.7], 0x3f4644, 0, true); }
  D.quad([-16, 11.9, -9.4], [-16, 11.9, 9.4], [-16, 16.4, 0], [-16, 16.4, 0], RED, B); oculus(D, 0.24, 13.9, 0, 0.78, WHITE, { ring: 0.22, glass: 0xd9cfba, code: CUT }); for (const t of [0, Math.PI]) for (let i = 0; i < 3; i++) { const q = (j: number) => { const a = t + Math.PI / 2 + (j * Math.PI * 2) / 3; return [0.42, 13.9 + Math.sin(a) * 0.62, Math.cos(a) * 0.62]; }; bar(D, q(i), q(i + 1), 0.08, 0x8a7f68); }
  for (const s of [1, -1]) D.box(T + 0.35, 2.7, s * 7.7, 0.16, 0.5, 0.16, 0x24282a, G);
}

/** The former Swedish Baptist church at Clifton and Barry, after photos: a hipped slate roof with a cupola, a gable with a round window toward Barry Avenue,
 *  and on the corner a square tower whose slate spire has small dormers and turrets of green copper. */
export function swedishBaptist(k: Kit) {
  const RED = 0xa8452f, GREEN = 0x3c5f50, SL = 0x5c6366, p = k.wall(-609.96, -1993.66, -627.55, -1993.01), D = p.draw, E = 9.2, W = 8.8; shell(p, RINGS.baptist, E, RED);
  roofed(p, [-0.2, 0], [-14.2, 0], W, E, 12.8, SL, ROOF, { hipA: 6.5, hipB: 6.5, wall: RED, over: 0.35 });
  for (const [x, z, a, l] of [[0, 0, 0, W * 2], [-7.2, -W, Math.PI / 2, 14.6], [-7.2, W, -Math.PI / 2, 14.6]]) { p.frame(x, 0, z, a); D.box(0.2, E - 0.05, 0, 0.5, 0.4, l + 0.5, GREEN, 0, 'k'); D.box(0.1, 1.1, 0, 0.16, 0.3, l, STONE, CUT, 'k'); if (a) for (const y of [2.1, 5.9]) for (const u of [-4.6, -2.3, 0, 2.3, 4.6]) lancet(D, 0.04, y, u, 1.05, 2.2, { trim: 0x8c3a28, ring: 0.2, sill: STONE, lead: 0x2f4a40 }); }
  p.frame(); { // the gable toward Barry Avenue
    const z = 0.4, h = 3.7; wall(D, 0.12, z - h, z + h, 0, E, RED); tip(D, 0.12, z, h, E, 12.9, RED, B); for (const s of [1, -1]) { bar(D, [0.35, E - 0.15, z + s * (h + 0.4)], [0.35, 13.15, z], 0.34, GREEN); D.quad([0.4, 13.2, z], [0.4, E, z + s * (h + 0.4)], [-6, E, z + s * (h + 0.4)], [-6, 13.2, z], SL, ROOF, true); }
    oculus(D, 0.14, 10, z, 1.05, 0x8c3a28, { ring: 0.24, glass: 0x4a5a62 }); for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 4; bar(D, [0.22, 10 - Math.sin(a), z - Math.cos(a)], [0.22, 10 + Math.sin(a), z + Math.cos(a)], 0.07, GREEN); }
    for (const e of [-2.1, 0, 2.1]) { lancet(D, 0.14, 5.6, z + e, 1.5, 2, { trim: STONE, ring: 0.16, sill: STONE, lead: 0x2f4a40 }); win(D, 0.12, 2.2, z + e, 1.5, 2.2, { cols: 1, rows: 2, frame: GREEN, trim: STONE, head: 0.28 }); } for (const u of [6.2]) for (const y of [2.2, 5.7]) for (const e of [-0.75, 0.75]) win(D, 0.05, y, u + e, 1, 2, { cols: 1, rows: 2, frame: GREEN, trim: STONE, head: 0.26, lit: e > 0 }); for (const e of [-3, -1, 1, 3]) strip(D, 0.16, z + e - 0.5, z + e + 0.5, 0.15, 0.85, 0x2c353b, G);
  }
  { const x = -7.2, y = 12.8; square(D, x, 0, y - 0.8, y + 0.9, 0.55, 0.55, GREEN); stage(D, x, 0, y + 0.9, y + 2, 0.95, 0.04, 4, SL, ROOF, { turn: Math.PI / 4 }); }
  // The tower: a pair of doors round the corner, small windows in threes, then the spire.
  const x = -2.5, z = -W + 2.55, h = 2.75; p.box(x, 5, z, h * 2 + 0.3, 11.6, h * 2 + 0.3, RED, B, 'b'); for (const [y, t, o] of [[1.1, 0.3, 0.12], [7.7, 0.2, 0.1], [10.6, 0.5, 0.42]] as const) D.box(x, y, z, (h + 0.15 + o) * 2, t, (h + 0.15 + o) * 2, y > 10 ? GREEN : STONE, 0);
  stage(D, x, z, 10.85, 12, h * 1.62, h * 1.3, 4, SL, ROOF, { turn: Math.PI / 4 }); stage(D, x, z, 12, 18.6, h * 1.3, 0.05, 4, SL, ROOF, { turn: Math.PI / 4 }); D.cyl(x, z, 18.4, 19.4, 0.1, 0.03, 5, GREEN);
  for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 2; p.frame(x + Math.cos(a) * (h + 0.15), 0, z - Math.sin(a) * (h + 0.15), a); if (i === 0 || i === 1) { for (const e of [-1.2, 0, 1.2]) win(D, 0.04, 8.1, e, 0.7, 1.5, { cols: 1, rows: 1, frame: GREEN, trim: STONE, head: 0.2, lit: !e }); arc(D, 0.02, 2.9, 0, 1.25, 1.65, 0.2, STONE, CUT, 0, Math.PI, 12); for (const s of [1, -1]) D.box(0.12, 1.4, s * 1.45, 0.24, 3, 0.4, STONE, CUT, 'k'); arc(D, 0.04, 2.9, 0, 0, 1.22, 0.05, 0x3c4a50, M.WINDOW, 0, Math.PI, 10); leaves(D, 0.04, 0.25, 0, 2.2, 2.5, 2, GREEN, 0); D.box(0.5, 0, 0, 1, 0.5, 3, 0xc9c1b0, CUT, 'b'); for (const e of [-0.6, 0.6]) win(D, 0.04, 5.2, e, 0.75, 1.7, { cols: 1, rows: 2, frame: GREEN, trim: STONE, head: 0.2 }); }
    D.box(-0.75, 12.35, 0, 0.9, 1.5, 2.5, GREEN, 0, 'kb'); for (const e of [-0.8, 0, 0.8]) D.box(-0.29, 12.4, e, 0.04, 1.1, 0.5, 0x24302c, G, 'k'); D.quad([-0.1, 13.1, 1.45], [-0.1, 13.1, -1.45], [-1.6, 14.4, 0], [-1.6, 14.4, 0], SL, ROOF); for (const s of [1, -1]) D.quad([-0.1, 13.1, s * 1.45], [-1.6, 14.4, 0], [-2.1, 13.1, s * 1.45], [-2.1, 13.1, s * 1.45], SL, ROOF, true);
    p.frame(x, 0, z, a + Math.PI / 4); D.cyl(h * 1.18, 0, 11.4, 13.1, 0.42, 0.42, 8, GREEN); D.cyl(h * 1.18, 0, 13.1, 13.9, 0.55, 0.04, 8, GREEN); }
  p.frame();
}

/** Trinity, the Swedish Lutheran church of 1896 at Seminary and Barry, later Church of the Valley, now homes, after photos: a tall corner tower with four
 *  gables and a spire of green copper, a small slate turret at the other end of the front, pointed windows in stone hoods. */
export function trinity(k: Kit) {
  const RED = 0xa04a37, GR = 0x86b09c, SL = 0x6a6d6c, p = k.wall(-525.32, -2037.23, -525.11, -2020.58), D = p.draw, E = 8.8, R = 16.2, m = -0.6, h = 8.6, TRIM = 0xd9cfb8; shell(p, RINGS.trinity, E, RED);
  roofed(p, [-0.3, m], [-24.7, m], h, E - 0.1, R - 0.3, SL, ROOF, { wall: RED, wallCode: B }); roofed(p, [-18.2, -10.6], [-18.2, m], 5.2, E - 0.1, 14.2, SL, ROOF, { wall: RED, wallCode: B });
  // The front: gable with a green copper coping, one great window, small square ones beside it.
  D.box(0.2, 4.2, m, 0.5, 10, h * 2 - 0.6, RED, B, 'kt'); tip(D, 0.45, m, h, E, R, RED, B); tip(D, -0.35, m, -h, E, R, RED, B); verge(D, 0.05, m, h + 0.1, E, R + 0.25, 0.7, RED, B); verge(D, 0.05, m, h + 0.1, E + 0.38, R + 0.65, 0.3, GR);
  light(D, 0.46, 6.6, m, 3.6, 6.2, { pointed: true, trim: TRIM, plain: 0x4c5d68 }); for (const u of [-0.6, 0.6]) D.box(0.54, 8.2, m + u, 0.06, 3.2, 0.1, TRIM, 0, 'ktb'); D.box(0.54, 8.3, m, 0.06, 0.1, 3.6, TRIM, 0, 'k'); for (const u of [3.6, 4.8, -3.6, -4.8]) win(D, 0.46, 8.4, m + u, 0.75, 1.3, { cols: 1, rows: 1, trim: TRIM, head: 0.16, frame: 0x2a2c2e }); D.box(0.55, 5.9, m, 0.2, 0.26, h * 2 - 0.6, TRIM, CUT, 'k'); D.box(0.55, 1.5, m, 0.24, 0.3, h * 2 - 0.6, TRIM, CUT, 'k'); D.box(0.5, 0.5, m, 0.2, 1.9, h * 2 - 0.6, 0xb9ad96, M.STONE, 'k');
  light(D, 0.46, 2.4, m + 3.7, 2.4, 3.3, { pointed: true, trim: TRIM, plain: 0x4c5d68 }); portal(p, { x: 0.45, z: m - 2.2, w: 2, h: 3.6, arch: 'pointed', gable: 2.2, steps: 0.7, lamps: true, trim: TRIM, door: 0x2b2d30, d: 0.8 });
  // Tower on the corner of the two streets, and the turret.
  const [tx, , tz] = p.local(-524.35, 0, -2018), w = 6.2; steeple(p, { x: tx, z: tz, w, h: 16, top: 'gables', rise: 14.5, copper: true, roof: GR, wall: RED, trim: TRIM, arch: 'pointed', bells: 2, open: 3.1, bands: [1.5, 8.2, 10.2], piers: true, tip: 1.6 });
  for (const a of [0, Math.PI / 2]) { p.frame(tx + (Math.cos(a) * w) / 2, 0, tz - (Math.sin(a) * w) / 2, a); light(D, 0.04, 2.3, 0, 2.3, 5.2, { pointed: true, trim: TRIM, plain: 0x4c5d68 }); for (const u of [-0.62, 0.62]) win(D, 0.04, 8.7, u, 0.8, 1.15, { cols: 1, rows: 1, trim: TRIM, sill: false, frame: 0x2a2c2e }); for (const s of [1, -1]) { D.box(0.35, 1.2, s * 2.72, 0.7, 3.6, 0.8, RED, B, 'kb'); D.quad([0.7, 3, s * 2.72 + 0.4], [0.7, 3, s * 2.72 - 0.4], [0.2, 4, s * 2.72 - 0.4], [0.2, 4, s * 2.72 + 0.4], TRIM, CUT); } }
  p.frame(); steeple(p, { x: -0.8, z: 7.3, w: 2.6, h: 11.2, top: 'gables', rise: 5.6, roof: SL, wall: RED, trim: TRIM, arch: 'pointed', bells: 1, open: 1.9, bands: [5.9], tip: 0.7 });
  // Barry Avenue: the cross gable with steps of stone on its shoulders, windows and piers.
  const q = k.wall(-521.23, -2018.02, -500.48, -2018.31), F = q.draw, c = q.local(...p.world(-18.2, 0, 0))[2]; wall(F, 0.12, c - 5.3, c + 5.3, 0, E, RED); tip(F, 0.12, c, 5.3, E, 14.6, RED, B); verge(F, 0, c, 5.5, E + 0.1, 15, 0.5, RED, B); verge(F, 0.02, c, 5.5, E + 0.4, 15.35, 0.22, GR);
  light(F, 0.14, 5, c, 2.8, 6, { pointed: true, trim: TRIM, plain: 0x4c5d68 }); for (const u of [-3.4, 3.4]) light(F, 0.14, 2.4, c + u, 1.3, 3.6, { pointed: true, trim: TRIM, plain: 0x4c5d68 }); F.box(0.2, 1.4, 0, 0.3, 0.3, 20.6, TRIM, CUT, 'k'); for (const u of [c + 7.6, c + 10.6, c - 7.2]) if (Math.abs(u) < 9.4) light(F, 0.03, 2.4, u, 1.6, 4.4, { pointed: true, trim: TRIM, plain: 0x4c5d68 });
  buttresses(q, { at: [c + 5.3, c - 5.3, c + 9.1], h: 7.4, d: 0.8, t: 0.7, wall: RED, trim: TRIM }); const n = k.wall(-500.74, -2036.97, -522.84, -2036.67), N = n.draw; for (let i = 0; i < 4; i++) light(N, 0.03, 2.6, -8 + i * 5.2, 1.7, 4.4, { pointed: true, trim: TRIM, plain: 0x4c5d68 });
}
/** The parish hall beside it: an arched window in the middle, a curved parapet over that, balusters on both sides of it. */
export function baptistHall(k: Kit) {
  const p = k.wall(-597.86, -1994.29, -609.96, -1993.66), D = p.draw, H = 8.8, BR = 0x80503f; wall(D, 0.06, -6.05, 6.05, 0, H, BR); D.box(0.12, 1.5, 0, 0.2, 0.3, 12.1, STONE, CUT, 'k'); D.box(0.22, H - 0.7, 0, 0.45, 0.34, 12.3, 0x3c5f50, 0, 'k');
  for (const z of [-4.1, -1.3, 1.5]) { win(D, 0.06, 2, z, 1.9, 2.3, { cols: 1, rows: 1, frame: 0x26302c, trim: STONE, head: 0.24, lit: z > 0 }); strip(D, 0.08, z - 0.8, z + 0.8, 0.3, 1.1, 0x2c353b, G); } for (const z of [4.4, -4.4]) win(D, 0.06, 5.4, z, 1.9, 1.7, { cols: 1, rows: 1, frame: 0x26302c, trim: STONE, head: 0.24 }); lancet(D, 0.06, 5.1, 0, 2.7, 2.9, { trim: STONE, ring: 0.28, sill: STONE, n: 12, lead: 0x2f4a40, glass: 0x5a7484 });
  parapet(p, { x: -0.1, y: H - 0.1, w: 5.4, h: 1.7, shape: 'curved', wall: BR, trim: STONE, medallion: true }); for (const s of [1, -1]) balusters(D, -0.1, s > 0 ? 2.8 : -6, s > 0 ? 6 : -2.8, H, 0.8, STONE, 0.45);
  D.box(0.25, 1.4, 4.5, 0.5, 3.6, 2.4, STONE, CUT, 'kb'); leaves(D, 0.5, 0.15, 4.5, 1.3, 2.3, 2, 0x3c5f50, 0.4);
}
