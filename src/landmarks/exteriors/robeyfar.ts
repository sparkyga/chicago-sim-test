import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { knob, shaped, tier } from './masonry';
import { flat, inset, walls, type XZ } from './roofs';

/** The tower at the six corners, twelve storeys from 1929, measured in two photographs and the laser survey: window columns in green metal
 *  strips, two, then three by three between broad piers; a level parapet; and over the narrow end a front section with a cap, a lantern and a mast. */
export const B = M.BRICK, CUT = M.CONCRETE, G = M.GLOSS, STONE = 0xb4aca0, PALE = 0xc9c1b2, METAL = 0x6f7b75, PANE = 0x1d2327, DIM = 0x353d41, BLACK = 0x1b1d1f, IRON = 0x5a5958, GREEN = 0x6c8580, css = '#b4aca0';
export const RY = 6.1, HX = -2338, HZ = 1040;
/** The narrow end, Milwaukee Avenue, two walls over the roofs next door, North Avenue. The end is 3.1 m wide in the photographs; the map has the corner a metre
 *  further out. That is the face of the piers; `R` is the wall behind them, where the windows are. */
export const FACE: XZ[] = [[-2324.24, 1046.22], [-2323.21, 1043.26], [-2340.34, 1028.42], [-2351.5, 1041.33], [-2351.28, 1047.07]], DEEP = 0.22, R = inset(FACE, DEEP).map(([x, z]): XZ => [x - HX, z - HZ]);
export const go = (a: XZ, b: XZ, d: number, o = 0): XZ => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), x = (b[0] - a[0]) / l, z = (b[1] - a[1]) / l; return [a[0] + x * d - z * o, a[1] + z * d + x * o]; };
/** The front section, up to its shoulders and above them. */
export const front = (d: number): XZ[] => [R[0], R[1], go(R[1], R[2], d), go(R[0], R[4], d)];
/** Heights over the sidewalk. */
export const BASE = 9.43, SILL = 9.6, STOREY = 3.36, SASH = 1.79, SPRING = 42.6, CROWN = 43.2, DECK = 44, WALL = 44.45, NARROW = 44.8, BROAD = 45.42, SHOULDER = 49.2, TOP = 50.2;
/** Width and middles of the window columns from the narrow end, and where the broad piers of the base stand. */
export const COL = 1.1, NORTH = [1, 2.8, 5.7, 7.4, 9.1, 11.9, 13.6, 15.3, 18.1, 19.8, 21.5, 24.3, 26.05], MILWAUKEE = [0.9, 2.6, 5.2, 6.9, 8.6, 11.3, 13, 14.7, 17.35, 19.05, 20.75], NP = [4.3, 10.5, 16.7, 22.9], MP = [3.9, 10, 16.1];
export const AX: XZ = [12.17, 4.01], TURN = Math.atan2(R[1][0] - R[0][0], R[0][1] - R[1][1]) + Math.PI / 8;

/** Bronze cap, glazed lantern, cone and mast. Close by the lantern is a room of its own, see landmarks/table. */
export function cap(S: Shape, near: boolean) {
  const [x, z] = AX, o = { turn: TURN };
  if (near) { shaped(S, x, z, 8, [[2.02, 50.1], [1.27, 54.35], [0.82, 55.65]], IRON, 0x8f8f88, { ...o, code: 0, w: 0.09 }); return; }
  tier(S, x, z, 50.1, 54.35, 2.02, 1.27, 8, IRON, 0, o); tier(S, x, z, 54.35, 55.65, 1.27, 0.82, 8, IRON, 0, o); tier(S, x, z, 56.6, 58.1, 0.58, 0.58, 8, 0xffe2a6, M.LAMP, o); crown(S, false);
}
/** What holds the glass of the lantern and what is on top of it, in the frame of the tower: `at(HX, RY, HZ)`. */
export function crown(S: Shape, near: boolean) {
  const [x, z] = AX, o = { turn: TURN }, at = (i: number, r: number, y: number) => [x + Math.cos(TURN + (i * Math.PI) / 4) * r, y, z + Math.sin(TURN + (i * Math.PI) / 4) * r];
  tier(S, x, z, 55.6, 56.6, 0.7, 0.68, 8, GREEN, G, { ...o, cap: true }); tier(S, x, z, 58.1, 58.24, 0.76, 0.78, 8, GREEN, G, { ...o, foot: true });
  tier(S, x, z, 58.24, 58.75, 0.78, 0.5, 8, 0x5f6259, 0, o); tier(S, x, z, 58.75, 59.75, 0.5, 0.07, 8, 0x5f6259, 0, o); S.cyl(x, z, 59.6, 66.9, 0.075, 0.035, 5, 0x6d6a62, G, false); knob(S, x, 67, z, 0.19, 0.19, 0x6d6a62, 6);
  if (near) { for (let i = 1; i < 8; i += 2) { const [a, y, b] = at(i, 0.93, 55.5); S.box(a, y, b, 0.2, 0.75, 0.2, GREEN, G); } knob(S, x, 66.45, z, 0.13, 0.13, 0x6d6a62); }
}
export const FOOT: [number, number, number] = [HX, RY, HZ];
/** The tower from far away, instead of the mapped box. What is painted on it stands well off the walls, or it flickers. */
export function robeyFar(S: Shape) {
  S.at(HX, RY, HZ, 0); walls(S, R, 0, WALL, STONE); flat(S, R, WALL, 0x8f8a7e); walls(S, front(4.72), WALL, TOP - 0.4, STONE); flat(S, front(4.72), TOP - 0.4, 0x8f8a7e); cap(S, false);
  const col = (a: XZ, b: XZ, s: number, o: number) => { const u = go(a, b, s - 0.55, o), v = go(a, b, s + 0.55, o), [p, q] = o > 0 ? [u, v] : [v, u]; S.quad([p[0], BASE, p[1]], [q[0], BASE, q[1]], [q[0], CROWN, q[1]], [p[0], CROWN, p[1]], 0x59605f, M.WINDOW); };
  for (const s of NORTH) col(R[0], R[4], s, -0.7); for (const s of MILWAUKEE) col(R[1], R[2], s, 0.7); col(R[0], R[1], 1.43, 0.7);
  for (const [i, n] of [[2, 4], [3, 1]]) { const a = R[i], b = R[(i + 1) % 5], l = Math.hypot(b[0] - a[0], b[1] - a[1]), at = (d: number, y: number) => { const q = go(a, b, d, 0.7); return [q[0], y, q[1]]; }; for (let j = 0; j < n; j++) for (let h = 1; h < 10; h++) { const d = (l * (j + 0.5)) / n, y = SILL + STOREY * h; S.quad(at(d - 0.6, y), at(d + 0.6, y), at(d + 0.6, y + 1.8), at(d - 0.6, y + 1.8), 0x3a4146, (j * 3 + h * 5) % 7 < 2 ? M.WINDOW : 0); } }
}
