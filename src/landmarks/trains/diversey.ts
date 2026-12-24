import { M } from '../../game/art';
import type { Room } from '../../render/rooms';
import { Warm } from './furnish';
import type { Box, Sheet } from './kit';
import { apron, board, BRICK, cage, ceiling, COPING, gable, GALV, girder, gooseneck, info, IRONY, LakeKit, lamplit, liftDoor, LIME, line, litter, PALE, plate, planter, rear, rim, roof, screen, seat, sides, signs, WHITE, type Own } from './lakeview';
import type { Station } from './station';

// The station house on the south side of Diversey Parkway with a brick lift shaft at each corner, and the old one of 1900 across the
// street. +x is north, +z east. Heights of the front were measured in photos, the outline is the mapped one.

/** The pavement in front, the lift shafts at both ends of the front, and how high they rise. */
const G0 = 6.72, WEST: Box = [3.78, 7.5, -12.93, -9.6], EAST: Box = [3.78, 7.5, 9.28, 12.3], TOP = 18.1, P = 13.35;
/** Windows and doors of the front, and the piers between them. */
const WINDOWS = [[-9.5, -7.9], [-7.3, -5.5], [4.9, 6.7], [7.35, 9.15]], DOORS = [[-4.8, -2.9], [2.3, 4.2]], PIERS = [[-7.9, -7.3], [-5.5, -4.8], [-2.9, -2.45], [1.85, 2.3], [4.2, 4.9], [6.7, 7.35]];
/** Lamp posts stand every 3.55 m on the line of the railing. */
const LAMPS = Array.from({ length: 36 }, (_, i) => 10.2 + 3.55 * (i - 20));
/** Name boards hang between two lamp posts, at these places along the platforms. */
const BOARDS = [-59.05, -44.85, -30.65, -16.45, 15.55, 61.7];

const shelter = (x: number) => x > -9.9 && x < -5.2, stair = (x: number) => x > -26.2 && x < -21.6, covered = (x: number) => x > 21.4 && x < 57.8;

/** Mesh windbreak with a curved roof, and a bench under heat lamps in it. */
class Shelter extends Warm {
  override build(B: LakeKit) {
    const [x0, x1] = this.box, { y, k, back, deep } = this, D = B.draw, front = back - k * (deep - 0.05), mid = (back + front) / 2, steel = 0xa7afb1;
    for (const x of [x0, x1]) screen(B, [x, y, back], [x, y, front], 0.1, 2.36, { posts: 2 });
    screen(B, [x0, y, back], [x1, y, back], 0.1, 2.36, { posts: 4 });
    // The roof bends down over the platform.
    const arc = [[0.12, 2.46], [-0.45, 2.66], [-0.95, 2.72], [-1.5, 2.66], [-2.1, 2.42]].map(([d, h]) => [back + k * d, y + h]);
    for (let i = 0; i < 4; i++) { const [za, ya] = arc[i], [zb, yb] = arc[i + 1]; roof(B, [[x0 - 0.2, ya, za], [x1 + 0.2, ya, za], [x1 + 0.2, yb, zb], [x0 - 0.2, yb, zb]], steel, 0, 0x8d9598, 0.12, true); for (const x of [x0 - 0.2, x1 + 0.2]) D.beam([x, ya - 0.06, za], [x, yb - 0.06, zb], 0.13, GALV); }
    D.box((x0 + x1) / 2, arc[4][1] - 0.08, arc[4][0], x1 - x0 + 0.5, 0.24, 0.12, steel);
    for (const e of [-0.85, 0.85]) D.box((x0 + x1) / 2 + e, y + 2.32, mid, 1.36, 0.09, 0.3, IRONY, 0, 't');
    const [bx, by, bz] = this.button;
    D.box(bx + 0.02, by, bz, 0.1, 0.24, 0.17, IRONY); D.box(bx - 0.04, by, bz, 0.03, 0.08, 0.08, 0xd8342a, M.LIT);
    seat(B, (x0 + x1) / 2, y, back - k * 0.36, SLATS);
  }
}
const SLATS = 0xb8703f;

/** Shaft of a lift: brick, a cream cap that steps down at the corners, and at street level the bands of the front. */
function shaft(B: LakeKit, b: Box, outer: 'l' | 'r') {
  const D = B.draw, [x0, x1, z0, z1] = b, S = sides(b), wx = x1 - x0, wz = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  D.box(cx, (G0 - 0.4 + TOP) / 2, cz, wx, TOP - G0 + 0.4, wz, BRICK, M.BRICK, 'tb'); B.block([[x0, z0], [x1, z0], [x1, z1], [x0, z1]], G0 - 0.4, TOP);
  B.fine(() => { for (const k of ['f', 'k', 'l', 'r'] as const) {
    const Q = S[k], w = k === 'f' || k === 'k' ? wz : wx;
    plate(D, Q, -0.04, w + 0.04, P + 3.6, TOP - 0.36, 0.04, LIME, M.CONCRETE); for (const u of [0, w - 0.62]) plate(D, Q, u ? u : -0.04, u ? w + 0.04 : 0.62, P + 2.4, P + 3.6, 0.04, LIME, M.CONCRETE);
    B.tiny(() => { for (const u of [0.62, w - 0.62]) line(D, Q, u - 0.012, u + 0.012, P + 3.6, TOP - 0.36, 0.045, 0x8f8775); line(D, Q, w / 2 - 0.012, w / 2 + 0.012, P + 3.75, TOP - 0.36, 0.045, 0x8f8775); });
    if (k === 'k') { plate(D, Q, 0.42, w - 0.42, P + 2.45, P + 3.6, 0.03, 0xe4e4dd); B.tiny(() => { for (let i = 1; i < 3; i++) line(D, Q, 0.42 + ((w - 0.84) * i) / 3 - 0.015, 0.42 + ((w - 0.84) * i) / 3 + 0.015, P + 2.5, P + 3.6, 0.035, 0xb9bab4); line(D, Q, w / 2 - 0.2, w / 2 + 0.2, P + 3.0, P + 3.12, 0.036, 0x5e6466); liftDoor(D, Q, w / 2, P); liftDoor(D, Q, w / 2, G0 + 0.12); }); continue; }
    if (k !== 'f' && k !== outer) continue;
    plate(D, Q, 0.62, w - 0.62, G0 + 3.98, G0 + 4.26, 0.03, LIME);
    if (k === outer) { plate(D, Q, -0.04, w + 0.04, G0 + 2.55, G0 + 3.05, 0.04, LIME, M.CONCRETE); plate(D, Q, -0.04, w + 0.04, G0 - 0.3, G0 + 0.2, 0.04, 0xbdb4a1); }
    for (const u of [0, w - 0.62]) plate(D, Q, u ? u : -0.04, u ? w + 0.04 : 0.62, G0 + 2.1, G0 + 2.55, 0.04, LIME, M.CONCRETE);
    B.tiny(() => { line(D, Q, 0, w, G0 + 2.88, G0 + 2.9, 0.045, 0x8f8775); for (const u of [0.62, w / 2, w - 0.62]) line(D, Q, u - 0.012, u + 0.012, G0 + 2.55, G0 + 3.05, 0.045, 0x8f8775); });
  } });
  D.box(cx, TOP - 0.22, cz, wx + 0.16, 0.28, wz + 0.16, 0xd9d4c6, 0, 'b'); D.box(cx, TOP - 0.03, cz, wx + 0.24, 0.12, wz + 0.24, 0xe3dfd3);
}

/** Leaf of a street door, standing open: `z` is its plane, from x0 to x1. */
function leaf(B: LakeKit, x0: number, x1: number, z: number, y: number) { const D = B.draw, c = 0x3a3e42; for (const x of [x0 + 0.05, x1 - 0.05]) D.box(x, y + 1.06, z, 0.1, 2.12, 0.05, c); for (const [h, t] of [[0.13, 0.26], [2.05, 0.14], [1.02, 0.07]]) D.box((x0 + x1) / 2, y + h, z, x1 - x0, t, 0.05, h > 1 && h < 1.1 ? 0xaab1b3 : c); B.pane(x0, z, x1, z, y + 0.26, y + 2, false); }

function front(B: LakeKit, S: Sheet, st: Station, G: number) {
  const from = -9.55, foot = G0 - 0.32;
  B.wall(7.38, from, 7.38, 9.25, foot, 10.46, 0.24, BRICK, M.BRICK, [...WINDOWS.map(([a, b]): [number, number, number, number] => [a - from, b - from, 0.52, G0 + 2.55 - foot]), ...DOORS.map(([a, b]): [number, number, number, number] => [a - from, b - from, G - foot - 0.02, G0 + 2.55 - foot])]);
  // The rest without shadows of its own.
  // White soffit over the way in, part of the shade it lies in.
  B.draw.box(9.35, 10.5, -0.35, 3.7, 0.12, 19.7, WHITE, 0, 'b'); B.draw.quad([7.5, 10.44, -10.2], [11.2, 10.44, -10.2], [11.2, 10.44, 9.5], [7.5, 10.44, 9.5], 0xdededa);
  const w = [[7.5, -10.2], [11.2, -10.2], [11.2, 9.5], [7.5, 9.5]].map(([x, z]) => B.world(x, 10.56, z)); B.floors.quad(w[0], w[1], w[2], w[3], 0.12);
  B.tiny(() => trim(B, S, st, G));
}
function trim(B: LakeKit, S: Sheet, st: Station, G: number) {
  const D = B.draw, Q = sides([-1.7, 7.5, -12.9, 12.3]).f, U = (z: number) => 12.3 - z, from = -9.55, dark = 0x3a3e42;
  // Limestone: one band over the openings, coming down at every pier, and a base course.
  plate(D, Q, -0.04, 25.24, G0 + 2.55, G0 + 3.05, 0.04, LIME, M.CONCRETE);
  for (const [a, b] of PIERS) plate(D, Q, U(b), U(a), G0 + 2.1, G0 + 2.55, 0.04, LIME);
  for (const [a, b] of [[-12.9, -4.8], [-2.9, 2.3], [4.2, 12.3]]) plate(D, Q, U(b), U(a), G0 - 0.3, G0 + 0.2, 0.04, 0xbdb4a1);
  B.tiny(() => {
    line(D, Q, U(9.3), U(-9.6), G0 + 2.88, G0 + 2.9, 0.045, 0x8f8775);
    for (const z of [...PIERS.flat(), -9.5, 9.15, -1.2, 0.6]) line(D, Q, U(z) - 0.012, U(z) + 0.012, G0 + 2.55, G0 + 3.05, 0.045, 0x8f8775);
    for (const z of [-2.2, 1.6]) { D.box(7.53, G0 + 1.42, z, 0.03, 0.26, 0.2, 0xd9a62b, 0, 'k'); D.box(7.55, G0 + 1.44, z, 0.02, 0.14, 0.09, 0x23282a, 0, 'k'); }
  });
  D.box(7.4, 10.5, (from + 9.25) / 2, 0.36, 0.1, 9.25 - from, COPING);
  // Tall windows down to the base.
  for (const [a, b] of WINDOWS) {
    const m = (a + b) / 2, y0 = G0 + 0.2, y1 = G0 + 2.55, w = b - a;
    B.pane(7.36, a, 7.36, b, y0, y1);
    for (const z of [a + 0.035, b - 0.035]) D.box(7.38, (y0 + y1) / 2, z, 0.12, y1 - y0, 0.07, dark, 0, 'tb'); for (const y of [y0 + 0.04, y1 - 0.04]) D.box(7.38, y, m, 0.12, 0.08, w, dark);
    B.tiny(() => { D.box(7.38, (y0 + y1) / 2, m, 0.09, y1 - y0 - 0.1, 0.05, 0xb4babb, 0, 'tb'); D.box(7.38, y0 + 0.72, m, 0.09, 0.05, w - 0.1, 0xb4babb); });
  }
  // Doors at the back of a short recess, both leaves open.
  for (const [a, b] of DOORS) {
    const m = (a + b) / 2, x = 6.62, y1 = G0 + 2.55;
    for (const z of [a - 0.06, b + 0.06]) B.wall(x, z, 7.27, z, G - 0.1, 9.86, 0.12, BRICK, M.BRICK);
    D.box((x + 7.27) / 2, (y1 + 9.86) / 2, m, 7.27 - x, 9.86 - y1, b - a, 0x6a6a68, 0, 't');
    D.box(x, G + 2.18, m, 0.1, 0.1, b - a, dark); B.pane(x, a, x, b, G + 2.23, y1, false);
    for (const [z, s] of [[a, 1], [b, -1]]) { D.box(x, (G + y1) / 2, z + s * 0.04, 0.1, y1 - G, 0.08, dark, 0, 'tb'); leaf(B, x + 0.04, x + 0.92, z + s * 0.13, G); }
  }
  // The ribs of the white soffit over the way in, lamps in it, and the name on a board below.
  B.tiny(() => { for (let x = 7.7; x < 11.1; x += 0.24) D.quad([x - 0.016, 10.434, -10.2], [x + 0.016, 10.434, -10.2], [x + 0.016, 10.434, 9.5], [x - 0.016, 10.434, 9.5], 0x8d918f); });
  B.tiny(() => { for (let i = 0; i < 6; i++) { const z = -8.6 + i * 3.3; D.box(9.0, 10.41, z, 0.24, 0.06, 0.9, 0xb9bdbb, 0, 't'); D.box(9.0, 10.37, z, 0.18, 0.03, 0.8, 0xfff2d8, M.LAMP, 't'); } });
  const c = signs(S, st); S.hang(c.front, 9.24, G0 + 3.22, -0.49, 1, 0, 1.86, 0.72, true); for (const e of [-0.6, 0.6]) D.beam([9.2, G0 + 3.58, -0.49 + e], [9.2, 10.44, -0.49 + e], 0.035, GALV); D.box(9.2, G0 + 3.22, -0.49, 0.04, 0.76, 1.9, 0x2b2422);
  // Floodlights on the corners of the shafts.
  for (const z of [EAST[3] - 0.3, WEST[2] + 0.3]) { D.box(7.62, G0 + 3.0, z, 0.24, 0.32, 0.42, IRONY, 0, 'k'); D.box(7.66, G0 + 2.82, z, 0.18, 0.04, 0.34, 0xffe9c2, M.LAMP, 't'); }
}

/** Side and back walls, roof, ceiling, the wing at the back, and walls round the foot of the stairs. */
function body(B: LakeKit, S: Sheet, st: Station, G: number) {
  const D = B.draw, y0 = G0 - 0.4, y1 = 10.36, art = st.cells(S);
  for (const [z, s] of [[12.12, 1], [-12.74, -1]]) {
    B.wall(-1.7, z, 3.78, z, y0, y1, 0.24, BRICK, M.BRICK, [[4.05, 5.15, G - y0, G - y0 + 2.4]]);
    B.pane(2.35, z, 3.45, z, G, G + 2.4); D.box(2.9, G + 1.2, z, 0.06, 2.4, 0.1, 0x3a3e42, 0, 'tb'); for (const h of [0.05, 2.35]) D.box(2.9, G + h, z, 1.1, 0.1, 0.1, 0x3a3e42);
    D.box(1.04, y1 + 0.05, z, 5.5, 0.1, 0.36, COPING);
    // The yard the stairs start in.
    B.wall(-7, z + s * 0.4, -1.82, z + s * 0.4, y0, y1 - 0.05, 0.22, BRICK, M.BRICK); D.box(-4.4, y1, z + s * 0.4, 5.3, 0.1, 0.34, COPING);
    const i = s > 0 ? 9.86 : -10.46; B.wall(-6.6, i, -1.82, i, y0, y1 - 0.05, 0.16, BRICK, M.BRICK); D.box(-4.2, y1, i, 4.9, 0.1, 0.28, COPING);
  }
  B.wall(-1.7, -12.86, -1.7, 12.24, y0, y1, 0.24, BRICK, M.BRICK, [[0.16, 2.06, G - y0, G - y0 + 2.5], [23.06, 24.96, G - y0, G - y0 + 2.5]]); D.box(-1.7, y1 + 0.05, -0.31, 0.36, 0.1, 25.2, COPING);
  // Flat roof with a white ceiling of narrow strips.
  B.fine(() => D.quad([-1.6, 10.3, 12.1], [7.3, 10.3, 12.1], [7.3, 10.3, -12.7], [-1.6, 10.3, -12.7], 0x9a978f, M.CONCRETE)); ceiling(B, [-1.58, 7.26, -12.7, 12.1], 9.82);
  const w = [[-1.7, -12.8], [7.4, -12.8], [7.4, 12.2], [-1.7, 12.2]].map(([x, z]) => B.world(x, 10.3, z)); B.floors.quad(w[0], w[1], w[2], w[3], 0.4);
  B.tiny(() => { for (let i = 0; i < 9; i++) for (const x of [0.3, 5.3]) { const z = -10.6 + i * 2.6; if (x > 3 && Math.abs(z + 0.3) > 9) continue; D.box(x, 9.8, z, 0.5, 0.04, 1.15, 0xfff6e2, M.LIT, 't'); } });
  // Offices behind, under the tracks.
  D.box(-6.68, (y0 + 10.1) / 2, -0.08, 9.75, 10.1 - y0, 13.05, BRICK, M.BRICK, 'tb'); B.block([[-11.55, -6.6], [-1.8, -6.6], [-1.8, 6.45], [-11.55, 6.45]], y0, 10.1); D.box(-6.68, 10.15, -0.08, 9.95, 0.12, 13.25, COPING, 0, 'b'); D.quad([-11.6, 10.22, 6.5], [-1.7, 10.22, 6.5], [-1.7, 10.22, -6.65], [-11.6, 10.22, -6.65], 0x97948c, M.CONCRETE);
  const R = sides([-11.55, -1.8, -6.6, 6.45]); B.tiny(() => { for (const u of [2.2, 7]) for (const Q of [R.l, R.r]) plate(D, Q, u, u + 0.9, G0 + 2.3, G0 + 2.9, 0.03, 0x5b5f5e, M.LOUVER); plate(D, R.k, 5.4, 6.4, G0, G0 + 2.15, 0.04, 0x6a4038); });
  // Inside: which stair leads where, the lines on this map, and waste bins.
  for (const [z, i] of [[11.17, 0], [-11.75, 1]] as const) S.hang(art.foot[i], -1.55, G + 2.72, z, 1, 0, 1.75, 0.42);
  S.hang(art.map, -1.55, G + 1.55, 7.6, 1, 0, 1.15, 1.3); S.hang(art.map, -1.55, G + 1.55, -8.2, 1, 0, 1.15, 1.3);
  B.tiny(() => { for (const z of [-5.2, -1.4, 2.4]) { D.box(-1.56, G + 1.6, z, 0.05, 1.3, 1.8, 0x2f3436, 0, 'k'); D.box(-1.53, G + 1.6, z, 0.02, 1.14, 1.64, z > 0 ? 0xb23a30 : z > -3 ? 0x2f6d86 : 0xc48a34, 0, 'k'); D.box(-1.515, G + 1.42, z, 0.02, 0.1, 1.2, 0xf1ede2, 0, 'k'); D.box(-1.515, G + 1.22, z, 0.02, 0.06, 0.8, 0xf1ede2, 0, 'k'); } });
}

/** Pavers and planters out to the kerb, bins, posts that keep cars off. */
function pavement(B: LakeKit) {
  const D = B.draw, y = G0 + 0.035;
  B.floor(7.45, -13.1, 11.35, 12.5, y, 0xbfb0a2, M.STONE, 0.4); D.box(11.42, y - 0.18, -0.3, 0.16, 0.38, 25.6, 0xc9c5ba, M.CONCRETE, 'b');
  B.tiny(() => { for (const z of [-10.7, -4.9, 0.9, 6.7]) D.box(9.4, y + 0.002, z, 3.8, 0.01, 0.26, 0x6b6460, 0, 'b'); });
  B.tiny(() => {
  for (const [z0, z1] of [[8.5, 10.4], [5.7, 7.9], [-7.6, -5.4], [-10.5, -8.6]]) planter(B, [9.95, 11.15, z0, z1], y, 0.52, 3);
  // A low bed along the brick between the doors.
  D.box(7.85, y + 0.09, -0.3, 0.72, 0.22, 3.6, 0xc4beb0, M.CONCRETE, 'b'); D.box(7.85, y + 0.205, -0.3, 0.56, 0.02, 3.44, 0x40342b, 0, 'b'); B.tiny(() => { for (let i = 0; i < 9; i++) D.ball(7.8 + 0.08 * Math.sin(i * 3), y + 0.2, -1.85 + i * 0.39, 0.16, 0.2 + 0.06 * Math.sin(i * 2), 0.17, 5, i % 2 ? 0x58793f : 0x6d8c48, M.FOLIAGE, -0.1, 1); });
  B.block([[7.49, -2.1], [8.21, -2.1], [8.21, 1.5], [7.49, 1.5]], y - 0.2, y + 0.4);
  litter(B, 10.2, y, -2.4); litter(B, 10.2, y, 1.9);
  // Concrete drive beside the east shaft.
  B.floor(-6.8, 12.62, 10.0, 17.4, 6.77, 0xc9c4b8, M.CONCRETE, 0.3);
  for (const [x, z] of [[2.2, 12.95], [3.0, 12.95], [2.2, -13.55], [3.0, -13.55]]) { D.cyl(x, z, G0 - 0.2, G0 + 0.95, 0.09, 0.09, 8, 0xd9b22a); B.post(x, z, 0.1, G0 - 0.2, G0 + 0.95); }
  });
}

/** Bus stop west of the front: a dark shelter with a vaulted roof and a lit poster, and the sign at the kerb. */
function busStop(B: LakeKit) {
  const D = B.draw, y = 6.7, x0 = 9.28, x1 = 10.42, z0 = -17.55, z1 = -13.85, c = 0x24292c;
  for (const z of [z0, (z0 + z1) / 2, z1]) for (const x of [x0, x1]) { if (x === x1 && z === (z0 + z1) / 2) continue; D.box(x, y + 1.18, z, 0.09, 2.4, 0.09, c, 0, 'tb'); B.post(x, z, 0.07, y - 0.2, y + 2.3); }
  B.pane(x0, z0, x0, z1, y + 0.18, y + 2.2); D.box(x0, y + 0.2, (z0 + z1) / 2, 0.06, 0.06, z1 - z0, c);
  const arc = [[-0.14, 2.32], [0.18, 2.58], [0.62, 2.66], [1.06, 2.58], [1.38, 2.32]].map(([d, h]) => [x0 + d - 0.05, y + h]);
  for (let i = 0; i < 4; i++) roof(B, [[arc[i][0], arc[i][1], z0 - 0.2], [arc[i + 1][0], arc[i + 1][1], z0 - 0.2], [arc[i + 1][0], arc[i + 1][1], z1 + 0.2], [arc[i][0], arc[i][1], z1 + 0.2]], 0x3a4145, M.GLOSS, 0x596064, 0.06);
  for (const z of [z0 - 0.19, z1 + 0.19]) D.quad([arc[0][0], y + 2.28, z], [arc[4][0], y + 2.28, z], [arc[3][0], y + 2.58, z], [arc[1][0], y + 2.58, z], c, 0, true);
  D.box((x0 + x1) / 2, y + 1.2, z0, 1.05, 1.9, 0.16, c); B.tiny(() => { for (const e of [0.09, -0.09]) D.box((x0 + x1) / 2, y + 1.2, z0 + e, 0.88, 1.66, 0.01, e > 0 ? 0xdfe6df : 0xe8d9a8, M.SIGN); }); B.tiny(() => { const m = (x0 + x1) / 2; for (const [k, h, t, c2] of [[1, 1.36, 0.7, 0x3f7f6a], [1, 0.72, 0.1, 0x2b3236], [-1, 1.5, 0.62, 0xb4523a], [-1, 1.0, 0.24, 0x2f5f7c], [-1, 0.66, 0.08, 0x2b3236]]) D.box(m, y + h, z0 + k * 0.1, 0.64, t, 0.012, c2, M.SIGN); }); B.block([[x0, z0 - 0.1], [x1, z0 - 0.1], [x1, z0 + 0.1], [x0, z0 + 0.1]], y - 0.2, y + 2.2);
  D.box(x0 + 0.24, y + 0.48, (z0 + z1) / 2 + 0.3, 0.32, 0.05, 2.2, 0x7d8588); for (const e of [-0.8, 0.8]) D.box(x0 + 0.22, y + 0.24, (z0 + z1) / 2 + 0.3 + e, 0.05, 0.46, 0.05, c); B.block([[x0 + 0.05, z0 + 1.0], [x0 + 0.4, z0 + 1.0], [x0 + 0.4, z1 - 0.4], [x0 + 0.05, z1 - 0.4]], y, y + 0.5);
  // The sign stands between two planters.
  const sx = 10.75, sz = -8.1; D.cyl(sx, sz, y - 0.2, y + 2.95, 0.035, 0.035, 6, 0x9aa2a5); D.box(sx + 0.05, y + 2.6, sz, 0.04, 0.66, 0.42, 0x2f6fb0); D.box(sx + 0.05, y + 2.12, sz, 0.04, 0.26, 0.42, 0xf1f1ec); B.post(sx, sz, 0.06, y - 0.2, y + 2.9);
}

/** The station house of 1900: dark brick and terra cotta under the tracks on the north side of the street, long out of use. */
function old(B: LakeKit) {
  const b: Box = [28.05, 37.42, -6.9, 0.4], D = B.draw, [x0, x1, z0, z1] = b, g = 6.7, top = 10.52, brick = 0x66392f, terra = 0x5a3a30, light = 0xb9ab93, green = 0x24493a, Q = sides(b);
  D.box((x0 + x1) / 2, (g - 0.4 + top) / 2, (z0 + z1) / 2, x1 - x0, top - g + 0.4, z1 - z0, brick, M.BRICK, 'tb'); B.block([[x0, z0], [x1, z0], [x1, z1], [x0, z1]], g - 0.4, top); D.quad([x0, top, z1], [x1, top, z1], [x1, top, z0], [x0, top, z0], 0x7d776c, M.CONCRETE);
  B.tiny(() => {
  // The front on the street: pilasters, two arched windows and a door between them, a heavy cornice.
  const F = Q.k, w = z1 - z0;
  plate(D, F, 0, w, g - 0.3, g + 0.42, 0.12, 0x8b8172, M.STONE); plate(D, F, 0, w, g + 2.78, g + 3.06, 0.1, terra); plate(D, F, 0, w, g + 3.06, g + 3.4, 0.05, brick, M.BRICK); plate(D, F, -0.1, w + 0.1, g + 3.4, g + 3.52, 0.22, terra); plate(D, F, -0.22, w + 0.22, g + 3.52, g + 3.66, 0.38, 0x6d4a3d);
  B.tiny(() => { for (let u = 0.14; u < w; u += 0.36) plate(D, F, u, u + 0.14, g + 3.26, g + 3.4, 0.17, terra); });
  for (const u of [0.3, 2.35, 4.95, 7.0]) { plate(D, F, u - 0.17, u + 0.17, g + 0.42, g + 2.5, 0.1, terra); plate(D, F, u - 0.23, u + 0.23, g + 2.5, g + 2.78, 0.14, 0x6d4a3d); plate(D, F, u - 0.22, u + 0.22, g + 0.42, g + 0.58, 0.14, 0x6d4a3d); }
  const arch = (c: number, r: number, sill: number, spring: number, glass: number, code: number) => {
    const n = 10, q = (i: number, e: number, o: number) => { const a = (Math.PI * i) / n; return F(c - Math.cos(a) * e, g + spring + Math.sin(a) * e, o); };
    for (let i = 0; i < n; i++) { D.quad(q(i, r, 0.09), q(i, r + 0.2, 0.09), q(i + 1, r + 0.2, 0.09), q(i + 1, r, 0.09), light, 0, true); D.quad(q(i, r + 0.2, 0.09), q(i, r + 0.2, 0), q(i + 1, r + 0.2, 0), q(i + 1, r + 0.2, 0.09), light, 0, true); D.quad(F(c, g + spring, 0.03), q(i + 1, r, 0.03), q(i, r, 0.03), F(c, g + spring, 0.03), glass, code, true); }
    for (const s of [-1, 1]) plate(D, F, c + s * (r + 0.1) - 0.1, c + s * (r + 0.1) + 0.1, g + sill, g + spring, 0.09, light);
    plate(D, F, c - 0.13, c + 0.13, g + spring + r - 0.04, g + spring + r + 0.36, 0.15, 0xc9bca4);
  };
  for (const c of [1.32, 5.98]) { arch(c, 0.5, 0.95, 1.95, 0x8f958c, M.WINDOW); line(D, F, c - 0.5, c + 0.5, g + 0.95, g + 1.95, 0.03, 0x2b343b, M.WINDOW); plate(D, F, c - 0.78, c + 0.78, g + 0.82, g + 0.95, 0.16, light); for (const y of [0.98, 1.45, 1.93]) line(D, F, c - 0.5, c + 0.5, g + y - 0.035, g + y + 0.035, 0.04, green); for (const u of [-0.46, 0.46]) line(D, F, c + u - 0.045, c + u + 0.045, g + 0.95, g + 1.95, 0.04, green); }
  arch(3.65, 0.62, 0.1, 1.98, 0x8f958c, M.WINDOW); line(D, F, 3.03, 4.27, g + 0.1, g + 1.98, 0.03, 0x1f3d31); for (const u of [3.34, 3.96]) { line(D, F, u - 0.21, u + 0.21, g + 1.05, g + 1.85, 0.036, 0x2b343b, M.GLASS); line(D, F, u - 0.21, u + 0.21, g + 0.3, g + 0.9, 0.036, 0x2b5442); } line(D, F, 3.62, 3.68, g + 0.1, g + 1.98, 0.036, 0x14251e); plate(D, F, 2.9, 4.4, g - 0.2, g + 0.1, 0.5, 0xa79f90, M.CONCRETE);
  // The sides: windows with flat arches, green sashes and pale sills.
  for (const [R, us] of [[Q.r, [1.7, 5.1, 6.7]], [Q.l, [2.4, 4.8, 7.2]]] as const) { plate(D, R, 0, x1 - x0, g - 0.3, g + 0.3, 0.06, 0x8b8172, M.STONE); for (const u of us) { const v = u === 1.7 ? 0.62 : 0.42; plate(D, R, u - v - 0.1, u + v + 0.1, g + 2.52, g + 2.76, 0.03, 0x7a463a); line(D, R, u - v, u + v, g + 0.98, g + 2.52, 0.012, green); for (const [a, b2] of [[1.06, 1.7], [1.78, 2.42]]) line(D, R, u - v + 0.08, u + v - 0.08, g + a, g + b2, 0.02, 0x2b343b, M.GLASS); plate(D, R, u - v - 0.14, u + v + 0.14, g + 0.85, g + 0.98, 0.09, light); } }
  });
}

/** The sculpture beside it: an open ring, mirror glass in changing colours on both faces and black steel around it, on a concrete slab. */
function ring(B: LakeKit) {
  const D = B.draw, x = 29.1, z = 3.3, g = 6.7, n = 24, r = 1.36, cy = g + 2.06, tint = [0xd6c440, 0xb7c550, 0x8db35f, 0x5b9c86, 0xdccf6c, 0xc9a63c, 0x7f6787, 0x9dbd52, 0x4d8f8c, 0xe2d780];
  D.box(x, g + 0.09, z, 2.6, 0.32, 3.2, 0xb4b0a6, M.CONCRETE, 'b'); D.box(x, g + 0.33, z, 1.0, 0.2, 1.5, 0x9d998f, M.CONCRETE, 'b'); D.box(x, g + 0.52, z, 0.5, 0.26, 0.9, 0x24282b, 0, 'b'); B.block([[x - 1.3, z - 1.6], [x + 1.3, z - 1.6], [x + 1.3, z + 1.6], [x - 1.3, z + 1.6]], g - 0.2, g + 0.24); B.block([[x - 0.4, z - 1.6], [x + 0.4, z - 1.6], [x + 0.4, z + 1.6], [x - 0.4, z + 1.6]], g + 0.2, g + 3.6);
  // It winds a little sideways and gets narrower on the way, so its two ends pass each other at the top.
  const q = (i: number, e: number, o: number) => { const t = i / n, a = 1.95 + t * Math.PI * 2 * 0.97, w = 0.3 - 0.13 * t; return [x + o * (0.17 - 0.04 * t) + (t - 0.5) * 0.62, cy + Math.sin(a) * (r + e * w), z + Math.cos(a) * (r + e * w)]; }, black = 0x26292c;
  for (let i = 0; i < n; i++) {
    const c = tint[(i * 3) % 10], d = tint[(i * 3 + 4) % 10];
    for (const o of [1, -1]) { D.quad(q(i, -0.9, o), q(i, 0.9, o), q(i + 1, 0.9, o), q(i + 1, -0.9, o), black, 0, true); D.quad(q(i + 0.05, -0.74, o * 1.06), q(i + 0.05, 0.74, o * 1.06), q(i + 0.95, 0.74, o * 1.06), q(i + 0.95, -0.74, o * 1.06), o > 0 ? c : d, M.GLOSS, true); }
    for (const e of [-0.9, 0.9]) D.quad(q(i, e, -1), q(i, e, 1), q(i + 1, e, 1), q(i + 1, e, -1), black, 0, true);
  }
  for (const i of [0, n]) D.quad(q(i, -0.9, -1), q(i, 0.9, -1), q(i, 0.9, 1), q(i, -0.9, 1), black, 0, true);
}

export const diversey: Own = {
  kit: (p) => new LakeKit(p, 'diamond'),
  deck: [0xa28d74, M.PLANKS, 0xbfbfb6, WHITE],
  stairs(B, st) {
    for (const s of st.plan.stairs) {
      const p = st.plan.plats[s.to], [a, b] = s.up, top = st.height(p, b[3], b[4]), G = st.plan.floor, h = G + (top - G) * 0.5, e = Math.sign(a[1]);
      cage(B, [[-4.4, G + ((h - G) * 1) / 8.4, a[1]], [-11.8, h, a[1]], [-13.6, h, a[1]], [-22, top, a[1]]], 2);
      // The roof goes on over the landing at the head, open towards the platform.
      const y = top + 2.64, z0 = a[1] - 1.21, z1 = a[1] + 1.21; roof(B, [[-22, y, z0], [-23.5, y, z0], [-23.5, y, z1], [-22, y, z1]], PALE, M.CORRUGATED, 0xa9b0b2, 0.07, true); for (const z of [a[1] - 1.07, a[1] + 1.07]) { B.draw.beam([-23.4, top, z], [-23.4, top + 2.55, z], 0.09, GALV); B.draw.beam([-22, top + 2.53, z], [-23.4, top + 2.53, z], 0.13, GALV); B.post(-23.4, z, 0.07, top, top + 2.5); }
      // The lift lands beside the platform: a flat white roof on posts, and no railing where the shaft closes the edge.
      B.mouths.push([3.3, 7.7, e > 0 ? 8.9 : -13.2, e > 0 ? 12.6 : -9.2]);
    }
  },
  canopy(B, st, p) {
    const D = B.draw, s = p.lo !== undefined ? 1 : -1, y = st.height(p, 2, s * 9), z0 = s * 8.75, z1 = s > 0 ? 12.55 : -13.2;
    apron(B, st, p); rim(B, st, p); girder(B, st, p, 11.4, 23.8);
    D.box(2.15, y + 2.62, (z0 + z1) / 2, 3.3, 0.24, Math.abs(z1 - z0), WHITE); for (const z of [z1 - s * 0.2, z0 + s * 1.2]) { D.beam([0.72, y, z], [0.72, y + 2.5, z], 0.12, WHITE); B.post(0.72, z, 0.08, y, y + 2.5); }
    const w = [[0.5, z0], [3.8, z0], [3.8, z1], [0.5, z1]].map(([x, z]) => B.world(x, y + 2.74, z)); B.floors.quad(w[0], w[1], w[2], w[3], 0.2);
    B.fine(() => D.box(2.1, y + 2.48, (z0 + z1) / 2, 0.2, 0.05, 1.2, 0xfbf5e6, M.LAMP, 't'));
    for (const r of p.roofs) gable(B, st, p, r, { near: 0.02, far: (x) => rear(st, p, x).z + s * 0.02, eave: 2.86, rise: 0.78, bay: 5.7, shift: 0.22 });
    // Boarded-up stair that used to lead down to the old station house.
    const q = rear(st, p, 30), k = [28.2, 32.6], zi = q.z - s * 1.32, zo = q.z - s * 0.06, m = (zi + zo) / 2, b = 0x46342e;
    B.box((k[0] + k[1]) / 2, q.y + 1.2, m, k[1] - k[0], 2.4, Math.abs(zo - zi), b, 0, 'b'); B.tiny(() => { for (let x = k[0]; x <= k[1] + 0.01; x += 1.1) D.box(x, q.y + 1.2, m, 0.07, 2.4, Math.abs(zo - zi) + 0.05, 0x32251f, 0, 'tb'); D.box(k[0] - 0.03, q.y + 1.5, m, 0.02, 0.5, 0.42, 0xe8e4da); D.box(k[0] - 0.035, q.y + 1.56, m, 0.02, 0.2, 0.3, 0xd9b22a); });
  },
  names(B, S, st, p) {
    const c = signs(S, st), s = p.lo !== undefined ? 1 : -1, art = st.cells(S), D = B.draw, i = st.plan.plats.indexOf(p);
    for (const x of LAMPS) if (x > p.from + 1 && x < p.to - 1 && !shelter(x) && !stair(x) && !covered(x) && !(x > 0 && x < 8.4)) { const r = rear(st, p, x); gooseneck(B, x, r.y, r.z - s * 0.05, -s); }
    // The lift is towards +x from the south end and towards -x from the street. Who looks at a board has the back of the platform before them.
    for (const x of BOARDS) { const r = rear(st, p, x), way = x < 2 ? s < 0 : s > 0; board(B, S, x > 50 ? c.plain : way ? c.right : c.left, c.plain, x, r.y, r.z - s * 0.05, s); }
    for (const x of [38.4]) { const r = rear(st, p, x); board(B, S, c.plain, c.plain, x, r.y, r.z - s * 0.3, s, 2.6, 1.9); }
    for (const x of [LAMPS[4], LAMPS[12], LAMPS[21], LAMPS[34]]) { const r = rear(st, p, x); S.hang(c.post[i], x + 0.02, r.y + 1.42, r.z - s * 0.13, 0, -s, 0.34, 0.62, true); }
    for (const x of [-19.95]) { const r = rear(st, p, x); info(B, S, art.map, x, r.y, r.z - s * 0.34, -s); }
    // The way out, on the roof over the head of the stairs, and the lift.
    const r = rear(st, p, -23), z = s * (s > 0 ? 10.02 : 10.62); D.box(-22.75, r.y + 2.34, z, 1.2, 0.38, 0.05, 0x15181a); S.hang(c.out[s > 0 ? 0 : 1], -22.75, r.y + 2.34, z - s * 0.03, 0, -s, 1.15, 0.34);
    D.box(-23.56, r.y + 2.28, s * 11.45, 0.04, 0.37, 0.82, 0xd8d6cf); S.hang(c.exit, -23.59, r.y + 2.28, s * 11.45, -1, 0, 0.8, 0.35);
    const l = rear(st, p, 0.6); for (const x of [0.46, 3.84]) S.hang(c.lift, x, l.y + 2.62, s * 9.4, x < 2 ? -1 : 1, 0, 1.0, 0.26);
    const [bx, by, bz] = new Shelter(st, p).button; S.hang(art.heat!, bx - 0.05, by + 0.28, bz, -1, 0, 0.42, 0.1);
  },
  furnish(B, st, p) {
    const s = p.lo !== undefined ? 1 : -1;
    for (const x of [-52, -37.6, 18.95, 44, 50.6]) { const r = rear(st, p, x); if (x === 18.95) { seat(B, x - 1.9 + 0.6, r.y, r.z - s * 0.42, SLATS); continue; } seat(B, x, r.y, r.z - s * 0.42, SLATS); }
    for (const x of [-49.6, -28.4, -4.2, 11.9, 25.4, 47.3]) { const r = rear(st, p, x); litter(B, x, r.y, r.z - s * 0.42); }
  },
  warm: (st, p) => new Shelter(st, p),
  house(B, S, st, G) {
    B.floor(-1.72, -12.9, 7.5, 12.3, G, 0xb3b2a5, M.FABRIC, 0.55); for (const [a, b, c, d] of st.plan.yard) B.floor(a, c, b, d, G, 0xb0aca2, M.CONCRETE, 0.55);
    front(B, S, st, G); body(B, S, st, G); shaft(B, EAST, 'r'); shaft(B, WEST, 'l'); busStop(B); old(B); B.fine(() => pavement(B)); B.tiny(() => ring(B));
  },
  rooms(st, G): Room[] { const { a } = st.plan, [x, z] = st.world(2.9, -0.3); return [lamplit(st, 2.37 /* down to the pale strip round the shafts */), { x, z, a, hx: 4.4, hz: 12.4, y0: G - 0.3, y1: G + 3.5, color: 0xfff0d6, level: 0.3, keep: 0.42 }]; },
  clear(g, st) {
    const q = (b: Box): [number, number][] => [[b[0], b[2]], [b[1], b[2]], [b[1], b[3]], [b[0], b[3]]].map(([x, z]) => st.world(x, z));
    g.world.clearing(q([-3, 11.6, -26, 26]), { furniture: false, cars: false }); // trees that would hide the shafts
    g.world.clearing(q([-6.9, 7, 12.5, 17.6]), { furniture: false });
    g.world.clearing(q([7, 13.2, -19.4, 13.6]), { trees: false });
    g.world.clearing(q([27.4, 38, -7.5, 5.4]), { furniture: false }); // not the furniture: the legs of the elevated track count as that
  },
};
