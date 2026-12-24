import { Builder } from '../../../game/builder';
import type { Prism } from '../../../world/collision';
import { Court, TENNIS, type Group } from '../data';

/** The indoor courts at 2445 North Elston Avenue. Local +x points across Damen Avenue, +z runs south along it; the origin is the
 *  middle of the middle court and y is the floor, just above the highest ground under the building. The outline comes from the map,
 *  ridge, slope and eaves from the 2017 laser scan. Everything inside is made up. */
export const HALL = { x: -2351.232, y: 6.3, z: -694.395, a: 0.0896 };
export const builder = () => new Builder(HALL.x, HALL.y, HALL.z, HALL.a);
export type Spot = [x: number, z: number];

/** Outer corners, each wall from left to right as one sees it from outside: west, five steps of the south side, Damen Avenue, the slanted north side. */
export const OUT: Spot[] = [[-18.12, -22.3], [-17.84, 23.24], [-6.19, 23.24], [-6.19, 29.34], [4.21, 29.34], [4.22, 31.96], [18.82, 31.96], [18.84, -37.89], [4.93, -25.75], [-14.21, -25.66]];
/** The roof: where the ridge runs, how high its top is, and how much it falls per metre. */
export const RIDGE = 0.35, TOP = 10.19, FALL = 0.3317, SKIN = 0.25;
export const roof = (x: number) => TOP - FALL * Math.abs(x - RIDGE);
/** Underside of the roof, which is the ceiling. */
export const deck = (x: number) => roof(x) - SKIN;

/** Inner faces of the walls around the courts, and the corner that is cut off in the northwest. */
export const IN = { x0: -17.55, x1: 18.55, z0: -25.38, z1: 22.94 }, CUT: [Spot, Spot] = [[-17.55, -22.39], [-14.07, -25.38]];
/** The lobby in the slanted corner, its door on Damen Avenue, and the way from it to the courts. */
export const LOBBY = { x0: 11.65, x1: 18.55, z0: -30.9, z1: -25.66, h: 2.92 }, DOOR = { z: -27.9, half: 0.96, h: 2.28 }, PASS = { x0: 16.62, x1: 18.2, h: 2.3 }, VIEW = { x0: 12.35, x1: 15.45, y0: 0.92, y1: 2.35 };

/** From one court to the next, as the sports people recommend it: 4.27 m between the side lines. Half of that is where the curtains hang. */
export const BAY = 15.24, LINE = BAY / 2;
/** The back curtain in the west, and the low wall with a net on it in the east, behind which one walks along the courts. */
export const WEST = -17.0, EAST = 16.7, LOW = 1.05, NETTOP = 3.2, SIDETOP = 3.4, SKIRT = 0.92;
/** A gate in the low wall at the north end of every court. */
export const gate = (z: number): Spot => [z - 7.0, z - 5.6];
/** Lamps: over the lines between the courts, never over a court. */
export const ROWS = [-1.5, -0.5, 0.5, 1.5].map((k) => k * BAY), LAMPS = [-3, -2, -1, 0, 1, 2, 3].map((k) => k * 3.7), GLOW = 5.45;
/** Rafters stand over the same lines. The last one leans against the south wall. */
export const FRAMES = [ROWS[0], ROWS[1], ROWS[2], IN.z1 - 0.14];

/** The three courts, the middle one first: that is where Dev waits. No group in courts.json has this number; it also picks the paint. */
export function group(): Group {
  const id = 100, courts = [0, -BAY, BAY].map((z, i) => {
    const [x, , w] = builder().world(0, 0, z);
    return new Court({ k: TENNIS, x, z: w, a: HALL.a, l: 11.885, w: 5.485, m: [EAST - 11.9, -WEST - 11.9, LINE - 5.485, LINE - 5.485], n: [2, 2], h: Array(9).fill(HALL.y * 100), g: id, f: 0, s: 1 }, 9000 + i);
  });
  return { id, x: HALL.x, z: HALL.z, r: 29, masts: [], courts };
}
/** Metres from the lines to what stops the ball: low wall, back curtain, side curtains. Everything reaches the roof, or a wild one would fly out. */
export const FENCE: [number, number, number, number, number] = [EAST - 11.885, -WEST - 11.885, LINE - 5.485, LINE - 5.485, 9];

/** The part of an outline between two x. */
export function slice(ring: Spot[], x0: number, x1: number): Spot[] {
  let p = ring;
  for (const [s, c] of [[1, x0], [-1, x1]]) {
    const q: Spot[] = [];
    p.forEach((a, i) => { const b = p[(i + 1) % p.length], d = (a[0] - c) * s, e = (b[0] - c) * s; if (d >= 0) q.push(a); if (d > 0 !== e > 0 && d !== e) { const t = d / (d - e); q.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } });
    p = q;
  }
  return p;
}
/** Give the volume that was added last the slope of the roof for its top. */
export function sloped(B: Builder) {
  const p = B.solids.prisms[B.solids.prisms.length - 1] as Prism, [cx, , cz] = B.world(RIDGE, 0, 0);
  p.roof = { cx, cz, ca: Math.sin(B.a), sa: -Math.cos(B.a), off: 0, slope: FALL, top: B.y + TOP, t0: 0, hipk: -1, min: B.y - 5 };
  return B;
}
