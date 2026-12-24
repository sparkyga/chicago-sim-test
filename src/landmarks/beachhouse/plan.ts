import { Builder } from '../../game/builder';

/** Middle of the ship. Local +x points at the bow (northwest), +z to starboard (the lake). y is the ground floor.
 *  Outline, deck heights, funnels, cabin and bridge follow OpenStreetMap and the 2017 laser scan. */
export const SHIP = { x: 2137.92, y: 3.8, z: 720.986, a: 2.52026 };
export const builder = () => new Builder(SHIP.x, SHIP.y, SHIP.z, SHIP.a);

/** Half width of the deck by distance from the middle. */
const WIDE: [number, number][] = [[-51.25, 5.2], [-50.7, 7.0], [-49.4, 8.6], [-47, 10.6], [-44, 11.8], [-40, 12.5], [-35, 13.1], [-30, 13.55], [-25, 13.85], [-20, 14.0], [-15, 14.05], [-10, 14.0], [-5, 13.9], [0, 13.7], [5, 13.4], [10, 13.05], [15, 12.7], [20, 12.2], [25, 11.45], [30, 10.6], [35, 9.55], [40, 8.05], [44, 6.25], [47, 4.5], [49.5, 2.6], [50.8, 1.2], [51.3, 0]];
/** Half width of the ground floor. Its walls stand back under the deck, which reaches out over them on posts. */
const WALL: [number, number][] = [[-48.3, 3.4], [-47.7, 5.3], [-46.4, 7.1], [-44, 8.6], [-40, 9.6], [-35, 10.2], [-30, 10.65], [-25, 10.95], [-20, 11.1], [-15, 11.15], [-10, 11.1], [-5, 11], [0, 10.8], [5, 10.5], [10, 10.15], [15, 9.8], [20, 9.3], [25, 8.55], [30, 7.7], [35, 6.6], [39, 5.2], [42, 3.7], [44, 2.3], [45, 1.1], [45.3, 0]];
export const STERN = -48.3, STEM = 45.3;
/** Height of the lower deck above the ground floor. It rises toward both ends, as on a real ship. */
const SHEER: [number, number][] = [[-51.3, 3.32], [-48, 3.26], [-44, 3.22], [-40, 3.13], [-36, 3.07], [-32, 3.01], [-28, 2.94], [-24, 2.91], [-20, 2.9], [20, 2.9], [24, 2.92], [28, 2.99], [32, 3.08], [36, 3.22], [40, 3.37], [44, 3.52], [48, 3.6], [51.3, 3.64]];
const at = (t: [number, number][], x: number) => {
  if (x <= t[0][0]) return t[0][1];
  for (let i = 1; i < t.length; i++) if (x <= t[i][0]) { const [a, b] = [t[i - 1], t[i]], f = (x - a[0]) / (b[0] - a[0]); return a[1] + (b[1] - a[1]) * f; }
  return t[t.length - 1][1];
};
export const half = (x: number) => at(WIDE, x);
export const wall = (x: number) => (x < STERN - 1e-6 || x > STEM + 1e-6 ? 0 : at(WALL, x));
export const low = (x: number) => at(SHEER, x);
/** Underside of the lower deck where it reaches out over the walk around the building. */
export const under = (x: number) => low(x) - 0.25;
/** The raised main deck: height above the ground floor, ends, and half width. */
export const MAIN = 3.6, AFT = -47.4, FORE = 47.2;
const DECK: [number, number][] = [[-47.4, 4.6], [-44, 5.0], [-41, 5.7], [-38, 6.7], [-34, 7.6], [-29, 8.1], [16, 8.1], [19, 7.4], [23, 6.5], [28, 6.0], [33, 5.3], [37, 4.3], [41, 3.3], [44, 2.6], [47.2, 1.6]];
export const inner = (x: number) => (x < AFT - 1e-6 || x > FORE + 1e-6 ? 0 : at(DECK, x));

/** Top of the white band around the raised deck: level with its floor amidships, a little higher at the stern, a bulwark at the bow. */
const RIM: [number, number][] = [[-47.4, 4.02], [-38, 3.84], [-28, 3.7], [14, 3.7], [20, 3.78], [28, 4.05], [36, 4.45], [47.2, 4.95]];
export const rim = (x: number) => at(RIM, x);
/** The railing across the stern. Behind it is only roof. */
export const BACK = -38;

/** Funnels: middle, outer and inner radius, top. Each holds a spiral stair whose doors face the bow. */
export const FUNNELS = [-1.75, -22.3], R1 = 2.65, R0 = 1.9, TOP = 11.3;

/** The blue stairs outside, on both sides: foot, top, middle line and width, and where they reach the raised deck. */
export const STAIR = { x0: 12.7, x1: 17.9, z: 10.95, w: 1.5, deck: 19.3, gap: 1.3 };

/** On the park side the lower deck is open to guests: three lanes of mini golf (lawn/deckgolf.ts). `x0` is the end of it toward the stern, `x` the middle of the
 *  steps that lead down to it from the raised deck. Forward it goes on to the outer stairs. */
export const LANES = { x0: -35.4, x: -33 };

/** Where the walls are open: from, to, and which side (1 is starboard). */
export const GATES: [number, number, number][] = [[3.6, 11.2, 1], [3.6, 11.2, -1], [-17.6, -11.2, 1]];
/** Ground floor rooms, as x ranges. The rest is closed. */
export const HALL: [number, number] = [0.2, 12.2], CHANGE: [number, number] = [12.2, 21.6], SHOP: [number, number] = [-20.35, -8.4];
/** Height of the openings, and of the ceiling, which is the underside of the lower deck. */
export const HEAD = 2.3, CEIL = 2.65;

/** Points along the hull from one x to another, close together where it bends. Extra points can be forced in. */
export function stations(x0: number, x1: number, extra: number[] = []) {
  const out = new Set<number>([x0, x1, ...extra.filter((x) => x > x0 && x < x1)]);
  let x = x0;
  while (x < x1) { const k = Math.abs(x); x += k > 47 ? 0.75 : k > 40 ? 1.3 : 2.1; if (x < x1 - 0.4 && ![...out].some((e) => Math.abs(e - x) < 0.4)) out.add(Math.round(x * 100) / 100); }
  return [...out].sort((a, b) => a - b);
}

export type Edge = { x: number; z: number; nx: number; nz: number; side: number };
/** An outline as one loop, left to right as seen from outside: middle of the stern, starboard, bow, port. */
export function loop(f = half, x0 = -51.25, x1 = 51.3): Edge[] {
  const cuts = GATES.flatMap(([a, b]) => [a, b]), X = stations(x0, x1, [...cuts, HALL[0], HALL[1], CHANGE[1], SHOP[0], SHOP[1]]), star = X.map((x) => [x, f(x)]), port = [...X].reverse().map((x) => [x, -f(x)]);
  const P = [[x0, 0], ...star.slice(0, -1), [x1, 0], ...port.slice(1)], n = P.length;
  return P.map(([x, z], i) => { const a = P[(i + n - 1) % n], b = P[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return { x, z, nx: -(b[1] - a[1]) / l, nz: (b[0] - a[0]) / l, side: i === 0 ? 0 : i <= star.length ? 1 : -1 }; });
}
/** Is this stretch of the outline an opening? */
export const gate = (a: Edge, b: Edge) => a.side !== 0 && b.side !== 0 && a.side === b.side && GATES.some(([x0, x1, s]) => s === a.side && Math.min(a.x, b.x) >= x0 - 1e-6 && Math.max(a.x, b.x) <= x1 + 1e-6);
