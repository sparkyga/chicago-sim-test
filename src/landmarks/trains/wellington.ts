import { M } from '../../game/art';
import type { Room } from '../../render/rooms';
import { Warm } from './furnish';
import type { Box, Sheet } from './kit';
import { apron, board, BRICK, cage, ceiling, COPING, gable, GALV, girder, hooded, info, IRONY, LakeKit, lamplit, liftDoor, LIME, line, litter, planter, rear, rim, screen, seat, sides, signs, WHITE, type Own } from './lakeview';
import type { Station } from './station';

// The station house under the tracks on the south side of Wellington Avenue: a glazed hall between two brick wings, with art glass
// behind the panes and a white steel canopy over the pavement. +x is north, +z east.

/** The pavement in front, the platform by the lifts, the lift shafts behind the wings, and how high they rise. */
const G0 = 7.12, P = 13.75, EAST: Box = [-42.4, -38.82, 9.12, 11.82], WEST: Box = [-42.4, -38.82, -11.68, -9.08], TOP = 18.5;
/** Glass front of the hall, and its uprights from east to west. The second and third from each end are the doors. */
const FRONT = -28, UP = [6.1, 4.83, 2.81, 1.75, 0.79, -0.21, -1.21, -2.22, -3.22, -5.27, -6.15];
const LAMPS = [...Array.from({ length: 5 }, (_, i) => -61.4 + 4.4 * i), ...Array.from({ length: 16 }, (_, i) => -4.6 + 4.4 * i)];
const BOARDS = [-59.2, -50.4, -2.4, 15.2, 32.8, 50.4];
/** Eaves at the back of a canopy, the space between its columns, and how far these stand from under the ridge. */
const FAR = (s: number) => (s > 0 ? 12.05 : -11.95), BAY = 4.55, SHIFT = (s: number) => (s > 0 ? -0.55 : -0.42);
const SLATS = 0x5b4138, ALU = 0xc5c9ca;

/** Windbreak of steel frames with mesh, the name of the station along its back, and a bench under heat lamps. */
class Windbreak extends Warm {
  override build(B: LakeKit) {
    const [x0, x1] = this.box, { y, k, back, deep } = this, D = B.draw, front = back - k * (deep - 0.05), mid = (back + front) / 2;
    screen(B, [x0, y, back], [x1, y, back], 0.12, 2.42, { posts: 6, mid: false }); for (const x of [x0, x1]) screen(B, [x, y, back], [x, y, front], 0.12, 2.42, { posts: 2, mid: false });
    // Broad uprights leave narrow windows of mesh.
    B.tiny(() => { for (let i = 0; i <= 8; i++) D.box(x0 + ((x1 - x0) * i) / 8, y + 0.88, back, i % 8 ? 0.17 : 0.1, 1.5, 0.05, 0x8b9497, 0, 'tb'); for (const x of [x0, x1]) for (const f of [0.02, 0.5, 0.98]) D.box(x, y + 1.27, back + (front - back) * f, 0.05, 2.28, 0.15, 0x8b9497, 0, 'tb'); });
    B.tiny(() => { D.tube([[x0 - 0.05, y + 2.45, back], [x1 + 0.05, y + 2.45, back]], [0.05, 0.05], 6, GALV); D.beam([x0, y + 1.62, back - k * 0.02], [x1, y + 1.62, back - k * 0.02], 0.07, GALV); });
    for (const e of [-0.85, 0.85]) D.box((x0 + x1) / 2 + e, y + 2.32, mid, 1.36, 0.09, 0.3, IRONY, 0, 't'); for (const x of [x0, x1]) D.beam([x, y + 2.4, back], [x, y + 2.4, front], 0.07, GALV);
    D.beam([x0, y + 2.4, mid], [x1, y + 2.4, mid], 0.06, GALV);
    const [bx, by, bz] = this.button;
    D.box(bx + 0.02, by, bz, 0.1, 0.24, 0.17, IRONY); D.box(bx - 0.04, by, bz, 0.03, 0.08, 0.08, 0xd8342a, M.LIT);
    seat(B, (x0 + x1) / 2, y, back - k * 0.38, SLATS, 2.4);
  }
}

/** Shaft of a lift: brick under a red metal cap, with a flight of short pale stones climbing towards the tracks. */
function shaft(B: LakeKit, b: Box, rise: 1 | -1) {
  const D = B.draw, [x0, x1, z0, z1] = b, S = sides(b), w = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, y0 = G0 - 0.4;
  D.box(cx, (y0 + TOP) / 2, cz, x1 - x0, TOP - y0, w, BRICK, M.BRICK, 'tb'); B.block([[x0, z0], [x1, z0], [x1, z1], [x0, z1]], y0, TOP);
  D.box(cx, TOP - 0.17, cz, x1 - x0 + 0.1, 0.38, w + 0.1, COPING); D.box(cx, TOP - 0.4, cz, x1 - x0 + 0.05, 0.08, w + 0.05, 0xc9bfac, 0, 't');
  B.tiny(() => { for (const Q of [S.f, S.k]) for (let i = 0; i < 5; i++) { const j = (Q === S.f) === (rise > 0) ? i : 4 - i; line(D, Q, (w * i) / 5 + 0.03, (w * (i + 1)) / 5 - 0.03, TOP - 1.72 + j * 0.2, TOP - 1.65 + j * 0.2, 0.012, 0xd9d0bd); } });
  B.tiny(() => { liftDoor(D, S.f, w / 2, P); liftDoor(D, S.f, w / 2, 7.23); });
  D.box(x1 + 0.04, G0 + 0.05, cz, 0.06, 0.24, w, LIME, 0, 'k');
}

/** Art glass behind the panes in the middle: veils of red and orange that hang side by side, on fire at the top, wine-red to black further
 *  down and to the west. The colour runs on smoothly inside a veil and jumps from one to the next. */
function glass(B: LakeKit) {
  const D = B.draw, x = FRONT - 0.6, y = G0 + 0.22, n = 23, m = 6, wide = 5.96, high = 3.04, from = 2.78, hot = [0x1f0910, 0x3b0d17, 0x6b1118, 0x9d1719, 0xc4261a, 0xdf441b, 0xec6b1f, 0xf49a2c, 0xf9c961];
  /** Edge i of the veils at height v (0 to 1): they sway, and wander a little into each other. */
  const edge = (i: number, v: number) => (i === 0 || i === n ? i : i + 0.46 * Math.sin(v * 4.4 + i * 1.7) + 0.3 * Math.sin(v * 2.6 - i * 0.8)) * (wide / n);
  const ramp = (k: number) => { const q = Math.min(7.999, Math.max(0, k)), a = hot[q | 0], b = hot[(q | 0) + 1], f = q % 1, c = (s: number) => Math.round(((a >> s) & 255) * (1 - f) + ((b >> s) & 255) * f); return [c(16), c(8), c(0)]; };
  const heat = (i: number, v: number) => { const u = (i + 0.5) / n, dome = Math.max(0, 1.1 - Math.hypot((u - 0.66) / 0.37, (v - 0.08) / 0.66)); return 4 + 1.7 * Math.sin(i * 2.1) + 0.9 * Math.sin(i * 0.9 + v * 5) + 3 * (v - 0.45) - 7 * dome - (i % 5 === 3 ? 1.6 : 0); };
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) {
    const v0 = j / m, v1 = (j + 1) / m, P = (e: number, v: number) => [x, y + high * v, from - edge(e, v)], lo = ramp(heat(i, v0)), hi = ramp(heat(i, v1)), at = D.v * 4;
    D.quad(P(i, v0), P(i + 1, v0), P(i + 1, v1), P(i, v1), 0, M.SIGN, true);
    // Lower corners first, upper ones first on the back.
    [lo, lo, hi, hi, hi, hi, lo, lo].forEach((c, k) => { for (let e = 0; e < 3; e++) D.col.a[at + k * 4 + e] = c[e]; });
  }
  // A row of small flames at the height of the hand.
  B.tiny(() => { for (let i = 0; i < 30; i++) { const z = 2.68 - i * 0.196, h = 0.2 + 0.11 * Math.sin(i * 1.9) + 0.07 * Math.sin(i * 4.1); D.box(x + 0.03, y + 0.66, z, 0.012, h, 0.05, i % 3 ? 0xe8581f : 0xf7b850, M.SIGN, 'k'); } });
}

function hall(B: LakeKit, G: number) {
  const D = B.draw, x = FRONT, y0 = G0 + 0.2, bar = G0 + 2.6, y1 = G0 + 3.2, a0 = UP[0], a1 = UP[UP.length - 1], door = (i: number) => i === 1 || i === 8;
  for (let i = 0; i + 1 < UP.length; i++) {
    const b = UP[i], a = UP[i + 1], m = (a + b) / 2, w = b - a;
    B.pane(x, a, x, b, bar, y1, false);
    if (!door(i)) { B.pane(x, a, x, b, y0, bar); D.box(x, (G0 - 0.3 + y0) / 2, m, 0.24, y0 - G0 + 0.3, w, 0xbdb5a4, M.CONCRETE, 'b'); B.block([[x - 0.12, a], [x + 0.12, a], [x + 0.12, b], [x - 0.12, b]], G0 - 0.3, y0); D.box(x, y0 + 0.03, m, 0.1, 0.06, w, ALU); continue; }
    // Two leaves in a white frame, hooked back against the panes beside the door, so that the way in stays wide.
    for (const [z, s] of [[a, 1], [b, -1]]) {
      D.box(x, (G + bar) / 2, z + s * 0.06, 0.16, bar - G, 0.12, ALU, 0, 'tb');
      const q = (d: number, h: number) => [x + 0.1 + d * 0.62, G + h, z - s * d * 0.78], n = (d: number) => q(d, 0);
      for (const d of [0.05, 0.93]) D.beam(q(d, -0.02), q(d, 2.24), 0.1, ALU); for (const [h, t] of [[0.14, 0.24], [2.16, 0.14]]) for (const e of [-0.025, 0.025]) { const u = q(0.05, h - t / 2), v = q(0.93, h - t / 2); D.quad([u[0] + e, u[1], u[2]], [v[0] + e, v[1], v[2]], [v[0] + e, v[1] + t, v[2]], [u[0] + e, u[1] + t, u[2]], ALU, 0, true); }
      D.beam(q(0.12, 1.02), q(0.86, 1.02), 0.05, 0x8c9295); B.pane(n(0.08)[0], n(0.08)[2], n(0.9)[0], n(0.9)[2], G + 0.26, G + 2.1, false); B.fence(n(0)[0], n(0)[2], n(0.95)[0], n(0.95)[2], G - 0.2, G + 2.2);
    }
    D.box(x, G + 2.33, m, 0.16, 0.14, w, ALU);
  }
  for (const [i, z] of UP.entries()) D.box(x, (y0 + y1) / 2, z, i % 10 ? 0.1 : 0.16, y1 - y0, i % 10 ? 0.06 : 0.16, ALU, 0, 'tb');
  for (const h of [bar, y1 - 0.03]) D.box(x, h, (a0 + a1) / 2, 0.11, 0.07, a0 - a1, ALU);
  // The hall stands out from the wings by a pane on either side.
  for (const z of [a0, a1]) { B.pane(x, z, -29.5, z, y0, y1); D.box(-28.75, (G0 - 0.3 + y0) / 2, z, 1.5, y0 - G0 + 0.3, 0.2, 0xbdb5a4, M.CONCRETE, 'b'); for (const h of [y0 + 0.03, bar, y1 - 0.03]) D.box(-28.75, h, z, 1.5, 0.06, 0.09, ALU); }
  glass(B);
}

/** Brick wings, side and back walls, roof and ceiling. Over the stairs the roof stays open up to the platform. */
function body(B: LakeKit, S: Sheet, st: Station, G: number) {
  const D = B.draw, y0 = G0 - 0.4, y1 = G0 + 3.42, art = st.cells(S), tile = 0xe9e6dc, a0 = UP[0], a1 = UP[UP.length - 1];
  // The front of each wing: brick, a bed of ground cover behind a low kerb, and above it the end of the white canopy.
  for (const [z0, z1] of [[a0, 13.1], [-11.65, a1]]) {
    B.wall(-29.72, z0, -29.72, z1, y0, y1, 0.24, BRICK, M.BRICK); D.box(-29.7, y1 + 0.08, (z0 + z1) / 2, 0.34, 0.18, z1 - z0, 0xd9d9d1);
    const c0 = Math.max(z0, -11.3) + 0.35, c1 = Math.min(z1, 12.7) - 0.35, m = (c0 + c1) / 2, w = c1 - c0;
    D.box(-29.3, G0 + 0.08, m, 0.56, 0.24, w, 0xc6bfae, M.CONCRETE, 'b'); D.box(-29.3, G0 + 0.21, m, 0.42, 0.03, w - 0.14, 0x40342b, 0, 'b'); B.block([[-29.6, c0], [-29.02, c0], [-29.02, c1], [-29.6, c1]], y0, G0 + 0.34);
    B.tiny(() => { const n = Math.round(w / 0.42); for (let i = 0; i < n; i++) D.ball(-29.31 + 0.05 * Math.sin(i * 2.3), G0 + 0.2, c0 + 0.25 + ((w - 0.5) * i) / (n - 1), 0.19, 0.17 + 0.05 * Math.sin(i * 3.7), 0.23, 5, i % 3 ? 0x3f6b34 : 0x55823f, M.FOLIAGE, -0.1, 1); });
  }
  for (const z of [12.98, -11.53]) { B.wall(-42.28, z, -29.72, z, y0, y1, 0.24, BRICK, M.BRICK); D.box(-36, y1 + 0.05, z, 12.9, 0.1, 0.34, COPING); }
  B.wall(-42.28, -11.65, -42.28, 13.1, y0, y1, 0.24, BRICK, M.BRICK); D.box(-42.28, y1 + 0.05, 0.72, 0.34, 0.1, 24.9, COPING);
  for (const z of [12.3, -10.9]) { D.box(-29.46, G0 + 2.86, z, 0.24, 0.3, 0.42, IRONY, 0, 'k'); D.box(-29.42, G0 + 2.7, z, 0.18, 0.04, 0.34, 0xffe9c2, M.LAMP, 't'); }
  // White glazed brick inside: the hall keeps its corners by the street, further in it is open to the wings.
  for (const z of [a0 - 0.05, a1 + 0.05]) { B.wall(-34.9, z, -29.6, z, G - 0.1, y1, 0.2, tile, M.BRICK); D.box(-32.2, G + 0.12, z, 5.4, 0.24, 0.24, 0x7f8482); }
  B.tiny(() => { const top = y1 - 0.16, skin = (p: number[], q: number[]) => D.quad([p[0], G, p[1]], [q[0], G, q[1]], [q[0], top, q[1]], [p[0], top, p[1]], tile, M.BRICK, true); skin([-42.14, -11.4], [-42.14, 12.85]); for (const [z, a, b] of [[12.84, a0, 12.85], [-11.39, -11.4, a1]]) { skin([-42.14, z], [-29.86, z]); skin([-29.86, a], [-29.86, b]); } });
  // Roof in pieces around the two stair wells, white ribbed steel below it.
  for (const [u0, u1, v0, v1] of [[-42.4, FRONT, a1 - 0.05, a0 + 0.05], [-42.4, -29.6, a0, 9.2], [-42.4, -36.2, 9.2, 13.1], [-36.2, -29.6, 11.65, 13.1], [-42.4, -29.6, -9.2, a1], [-42.4, -36.2, -11.65, -9.2]] as const) {
    B.fine(() => D.quad([u0, y1 + 0.02, v1], [u1, y1 + 0.02, v1], [u1, y1 + 0.02, v0], [u0, y1 + 0.02, v0], 0x9b978e, M.CONCRETE)); ceiling(B, [u0, u1, v0, v1], y1 - 0.16, 0.3);
    const w = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]].map(([a, b]) => B.world(a, y1 + 0.02, b)); B.floors.quad(w[0], w[1], w[2], w[3], 0.2);
  }
  for (const [z, s] of [[9.2, 1], [-9.2, -1]]) { for (const e of [z, z + s * 2.44]) D.box(-32.9, y1 - 0.07, e, 6.6, 0.2, 0.1, 0xd9d9d1); D.box(-36.2, y1 - 0.07, z + s * 1.22, 0.1, 0.2, 2.44, 0xd9d9d1); for (const e of [z + s * 0.02, z + s * 2.42]) screen(B, [-36.2, y1 + 0.1, e], [-30.1, y1 + 0.1, e], 0, P - 0.5 - y1, { posts: 4 }); screen(B, [-36.2, y1 + 0.1, z], [-36.2, y1 + 0.1, z + s * 2.44], 0, P - 0.5 - y1, { posts: 2 }); }
  // Steel: beams along the ceiling, white columns, and long lights.
  for (const u of [-39.4, -36.3, -33, -30]) D.box(u, y1 - 0.24, 0, 0.16, 0.2, 18.2, 0xdcdcd4, 0, 't');
  for (const [u, z] of [[-36.3, 6.1], [-36.3, -6.15], [-39.4, 3], [-39.4, -3]]) { B.column(u, z, G, y1 - 0.2, 0.13, 0xebebe5, 0, 10); D.cyl(u, z, G, G + 0.22, 0.24, 0.24, 10, 0xb9b8ae, M.CONCRETE); }
  B.tiny(() => { for (const u of [-40.8, -37.8, -34.6, -31.4]) for (let i = 0; i < 5; i++) D.box(u, y1 - 0.2, -4.8 + i * 2.4, 0.2, 0.05, 1.5, 0xfff6e2, M.LIT, 't'); for (const z of [7.6, -7.6]) D.box(-37.8, y1 - 0.2, z, 0.2, 0.05, 1.5, 0xfff6e2, M.LIT, 't'); });
  // Which stair leads where, the lines on this map, posters.
  for (const [z, i] of [[7.4, 0], [-7.4, 1]] as const) { S.hang(art.foot[i], -36.24, G + 2.62, z, -1, 0, 1.75, 0.42); S.hang(art.foot[i], -36.2, G + 2.62, z, 1, 0, 1.75, 0.42); }
  S.hang(art.map, -42.1, G + 1.6, 1.4, 1, 0, 1.15, 1.3); S.hang(art.map, -42.1, G + 1.6, -1.4, 1, 0, 1.15, 1.3);
  B.tiny(() => { for (const [z, c] of [[5.2, 0x2f6d86], [-5.2, 0xb23a30]]) { D.box(-42.1, G + 1.6, z, 0.05, 1.3, 1.8, 0x2f3436, 0, 'k'); D.box(-42.07, G + 1.6, z, 0.02, 1.14, 1.64, c, 0, 'k'); D.box(-42.055, G + 1.4, z, 0.02, 0.1, 1.2, 0xf1ede2, 0, 'k'); D.box(-42.055, G + 1.2, z, 0.02, 0.06, 0.8, 0xf1ede2, 0, 'k'); } });
}

/** White steel canopy over the pavement: ribbed sheet on a row of round columns. */
function porch(B: LakeKit, S: Sheet, st: Station) {
  const D = B.draw, y = G0 + 3.68, u0 = -29.58, u1 = -24, v0 = -9.35, v1 = 9.25, beam = 0xe4e4dd, c = signs(S, st);
  D.box((u0 + u1) / 2, y + 0.05, (v0 + v1) / 2, u1 - u0, 0.1, v1 - v0, 0xe9e9e2, 0, 'b'); D.quad([u0, y, v0], [u1, y, v0], [u1, y, v1], [u0, y, v1], 0xdededa); D.box(u1 + 0.02, y + 0.09, (v0 + v1) / 2, 0.26, 0.26, v1 - v0 + 0.1, 0xefefe9);
  const w = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]].map(([a, b]) => B.world(a, y + 0.1, b)); B.floors.quad(w[0], w[1], w[2], w[3], 0.12);
  B.tiny(() => { for (let z = v0 + 0.16; z < v1; z += 0.3) D.quad([u0, y - 0.006, z - 0.025], [u1, y - 0.006, z - 0.025], [u1, y - 0.006, z + 0.025], [u0, y - 0.006, z + 0.025], 0x8f9290); });
  B.fine(() => {
    D.box(-26.05, y - 0.17, (v0 + v1) / 2, 0.24, 0.32, v1 - v0 - 0.2, beam); D.box(-29.4, y - 0.12, (v0 + v1) / 2, 0.2, 0.22, v1 - v0 - 0.2, beam);
    for (const z of [8.9, 5.7, 1.9, -1.9, -5.7, -8.9]) {
      B.column(-26.05, z, G0 + 0.4, y - 0.3, 0.135, 0xf0f0ea, 0, 12); D.cyl(-26.05, z, G0 - 0.2, G0 + 0.42, 0.29, 0.27, 12, 0xb7b6ad, M.CONCRETE); B.post(-26.05, z, 0.28, G0 - 0.2, G0 + 0.42); D.box(-27.7, y - 0.1, z, 3.2, 0.2, 0.14, beam, 0, 't');
      B.tiny(() => { for (const h of [2.55, 2.75]) D.cyl(-26.05, z, G0 + h, G0 + h + 0.05, 0.155, 0.155, 12, 0xc9c9c2); D.box(-26.05, y - 0.38, z, 0.36, 0.05, 0.36, beam); });
    }
    B.tiny(() => { for (const z of [7.3, 3.8, 0, -3.8, -7.3]) { D.box(-27.6, y - 0.05, z, 0.24, 0.08, 1.2, 0xc6c9c7, 0, 't'); D.box(-27.6, y - 0.1, z, 0.18, 0.03, 1.1, 0xfff2d8, M.LAMP, 't'); } });
    S.hang(c.front, -24.86, G0 + 3.0, -1.3, 1, 0, 1.55, 0.6, true); D.box(-24.9, G0 + 3.0, -1.3, 0.04, 0.64, 1.59, 0x2b2422); for (const e of [-0.5, 0.5]) D.beam([-24.9, G0 + 3.3, -1.3 + e], [-24.9, y, -1.3 + e], 0.035, GALV);
  });
}

/** Pavers out to the kerb, the planter in the middle, bins and bicycle stands. */
function pavement(B: LakeKit) {
  const D = B.draw, y = G0;
  B.floor(-29.6, -11.4, -22.9, 13.1, y, 0xc6a799, M.STONE, 0.45); D.box(-22.83, y - 0.2, 0.85, 0.16, 0.42, 24.5, 0xc9c5ba, M.CONCRETE, 'b');
  B.tiny(() => { for (const z of [-9.8, -6.2, 6.2, 9.8]) D.box(-26.2, y + 0.002, z, 6.6, 0.01, 0.24, 0x7c6a62, 0, 'b'); });
  B.tiny(() => {
  planter(B, [-23.72, -22.95, -1.2, 1.8], y, 0.56, 7);
  // The same across the street, with hostas in it.
  planter(B, [-9.55, -8.3, -2.9, 1.9], 7.03, 0.42, 6);
  litter(B, -23.3, y, 7.7); litter(B, -23.3, y, -7.8);
  for (const z of [10.0, 11.2, 12.4]) { const q = (d: number, h: number) => [-27.9 + d, y + h, z]; D.tube([q(-0.36, 0), q(-0.36, 0.62), q(-0.25, 0.8), q(0, 0.88), q(0.25, 0.8), q(0.36, 0.62), q(0.36, 0)], Array(7).fill(0.03), 6, 0x24282a, 0, false); B.block([[-28.28, z - 0.04], [-27.52, z - 0.04], [-27.52, z + 0.04], [-28.28, z + 0.04]], y, y + 0.88); }
  });
}

export const wellington: Own = {
  kit: (p) => new LakeKit(p, 'square'),
  deck: [0xa28d74, M.PLANKS, 0xbfbfb6, WHITE],
  lane: 1.7,
  stairs(B, st) {
    for (const s of st.plan.stairs) {
      const p = st.plan.plats[s.to], [, b] = s.up, top = st.height(p, b[3], b[4]), G = st.plan.floor, h = G + (top - G) * 0.55, z = b[1];
      cage(B, [[-30, h, z], [-25.6, h, z], [-19.6, top, z]], 2, 2.3, true);
      B.mouths.push(z > 0 ? [-42.6, -38.4, 8.9, 12] : [-42.6, -38.4, -12, -8.9]);
    }
  },
  canopy(B, st, p) {
    const s = p.lo !== undefined ? 1 : -1;
    apron(B, st, p); rim(B, st, p); girder(B, st, p, -22.6, -7.2);
    for (const r of p.roofs) gable(B, st, p, r, { near: 0.02, far: () => FAR(s), eave: 2.8, rise: 0.92, bay: BAY, shift: SHIFT(s), col: 0.26, gutter: 0xd6d9d8 });
  },
  names(B, S, st, p) {
    const c = signs(S, st), s = p.lo !== undefined ? 1 : -1, art = st.cells(S), i = st.plan.plats.indexOf(p), D = B.draw;
    for (const x of LAMPS) if (x > p.from + 0.6 && x < p.to - 0.6) { const r = rear(st, p, x); hooded(B, x, r.y, r.z - s * 0.06, -s); }
    // The lift is south of everything but the first two boards.
    for (const x of BOARDS) { const r = rear(st, p, x), way = x < -42 ? s < 0 : s > 0; board(B, S, x > 40 ? c.plain : way ? c.right : c.left, c.plain, x, r.y, r.z - s * 0.06, s, 3.5, 1.7); }
    for (const x of [LAMPS[1], LAMPS[8], LAMPS[16]]) { const r = rear(st, p, x); S.hang(c.post[i], x + 0.01, r.y + 1.42, r.z - s * 0.17, 0, -s, 0.34, 0.62, true); }
    // The same plates on some of the columns, read from both directions.
    for (const [a, b] of p.roofs) for (const k of [2, 4, 6]) { const n = Math.round((b - a) / BAY), x = a + ((b - a) * k) / n, r = rear(st, p, x), z = (r.e + s * 0.02 + FAR(s)) / 2 + s * SHIFT(s); for (const e of [1, -1]) S.hang(c.post[i], x + e * 0.145, r.y + 1.5, z, e, 0, 0.32, 0.58); }
    const w = new Windbreak(st, p), [x0, x1, z0, z1] = w.box, bz = s > 0 ? z1 : z0; S.hang(s > 0 ? c.right : c.left, (x0 + x1) / 2, w.y + 1.98, bz - s * 0.07, 0, -s, 3.3, 0.56); D.box((x0 + x1) / 2, w.y + 1.98, bz, 3.36, 0.62, 0.1, 0x43494e); S.hang(c.plain, (x0 + x1) / 2, w.y + 1.98, bz + s * 0.07, 0, s, 3.3, 0.56);
    { const r = rear(st, p, -34); info(B, S, art.map, -34, r.y, r.z - s * 0.34, -s); }
    // Posters on the railing by the stairs, and the signs that hang from the canopy.
    for (const [x, k] of [[-27.4, 0x5b7f3a], [-23.2, 0x274a63]]) { const r = rear(st, p, x), z = r.z - s * 0.14; D.box(x, r.y + 1.15, z, 1.35, 1.5, 0.05, 0x2f3436); B.tiny(() => { D.box(x, r.y + 1.15, z - s * 0.03, 1.2, 1.35, 0.02, k); D.box(x, r.y + 1.52, z - s * 0.045, 0.95, 0.2, 0.02, 0xf3ecd8); D.box(x, r.y + 0.96, z - s * 0.045, 0.7, 0.42, 0.02, k === 0x274a63 ? 0xc9d3d6 : 0xd97b35); D.box(x, r.y + 0.62, z - s * 0.045, 0.9, 0.07, 0.02, 0xf3ecd8); }); }
    const q = rear(st, p, -20), e = q.e + s * 1.05; S.hang(c.out[s > 0 ? 0 : 1], -20.6, q.y + 2.42, e, 1, 0, 1.15, 0.34, true); for (const u of [-0.4, 0.4]) D.beam([-20.62, q.y + 2.58, e + u], [-20.62, q.y + 2.9, e + u], 0.03, GALV);
    S.hang(c.lift, -37.6, q.y + 2.42, e, 1, 0, 1.0, 0.26, true); for (const u of [-0.35, 0.35]) D.beam([-37.62, q.y + 2.54, e + u], [-37.62, q.y + 2.9, e + u], 0.03, GALV);
    const [bx, by, b2] = w.button; S.hang(art.heat!, bx - 0.05, by + 0.28, b2, -1, 0, 0.42, 0.1);
  },
  furnish(B, st, p) {
    const s = p.lo !== undefined ? 1 : -1;
    for (const x of [-54.8, -15.9, 8.6, 26.2, 43.8]) { const r = rear(st, p, x); seat(B, x, r.y, r.z - s * 0.42, SLATS); }
    for (const x of [-46.4, -31.4, -7.9, 11, 37.2]) { const r = rear(st, p, x); litter(B, x, r.y, r.z - s * 0.42); }
  },
  warm: (st, p) => new Windbreak(st, p),
  house(B, S, st, G) {
    const [a, b, c, d] = st.plan.house.box; B.floor(a, c, b, d, G, 0x8f9a99, M.FABRIC, 0.55); B.floor(-29.6, UP[UP.length - 1], FRONT + 0.1, UP[0], G, 0x8f9a99, M.FABRIC, 0.55);
    // Little of this throws a shadow of its own: it lies under the tracks and under its canopy.
    B.fine(() => pavement(B)); B.tiny(() => hall(B, G)); porch(B, S, st);
    body(B, S, st, G); shaft(B, EAST, 1); shaft(B, WEST, -1);
  },
  rooms(st, G): Room[] {
    const { a } = st.plan, box = (x0: number, x1: number, z0: number, z1: number, keep: number, level: number): Room => { const [x, z] = st.world((x0 + x1) / 2, (z0 + z1) / 2); return { x, z, a, hx: (x1 - x0) / 2, hz: (z1 - z0) / 2, y0: G - 0.3, y1: G + 3.2, color: 0xfff0d8, level, keep }; };
    // The middle with its glass front, and everything. A passing train takes one of the three lit boxes there can be: then only the wings go dark.
    return [lamplit(st, 1.6), box(-42.1, FRONT - 0.06, -6.08, 6.03, 0.5, 0.3), box(-42.1, -29.66, -11.45, 12.9, 0.5, 0.3)];
  },
  clear(g, st) {
    const q = (b: Box): [number, number][] => [[b[0], b[2]], [b[1], b[2]], [b[1], b[3]], [b[0], b[3]]].map(([x, z]) => st.world(x, z));
    g.world.clearing(q([-10, -7.4, -3.4, 2.4]), { furniture: false, cars: false }); // the legs of the elevated track count as furniture
    g.world.clearing(q([-31, -21.6, -24, 24]), { furniture: false, cars: false });
    g.world.clearing(q([-29, -18.6, -12, 13.4]), { trees: false, furniture: false }); // no parking; the legs of the elevated track stay
  },
};
