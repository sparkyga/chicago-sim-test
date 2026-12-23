import { Builder } from '../../game/builder';

/** Middle of the ship. Local +x points at the bow (northwest), +z to starboard (the lake). y is the ground floor.
 *  Outline, deck heights, funnels, cabin and bridge follow OpenStreetMap and the 2017 laser scan. */
export const SHIP = { x: 2137.92, y: 3.8, z: 720.986, a: 2.52026 };
export const builder = () => new Builder(SHIP.x, SHIP.y, SHIP.z, SHIP.a);

/** Half width of the deck by distance from the middle. */
const WIDE: [number, number][] = [[-51.25, 5.2], [-50.7, 7.0], [-49.4, 8.6], [-47, 10.6], [-44, 11.8], [-40, 12.5], [-35, 13.1], [-30, 13.55], [-25, 13.85], [-20, 14.0], [-15, 14.05], [-10, 14.0], [-5, 13.9], [0, 13.7], [5, 13.4], [10, 13.05], [15, 12.7], [20, 12.2], [25, 11.45], [30, 10.6], [35, 9.55], [40, 8.05], [44, 6.25], [47, 4.5], [49.5, 2.6], [50.8, 1.2], [51.3, 0]];
/** Height of the lower deck above the ground floor. It rises toward both ends, as on a real ship. */
const SHEER: [number, number][] = [[-51.3, 3.32], [-48, 3.26], [-44, 3.22], [-40, 3.13], [-36, 3.07], [-32, 3.01], [-28, 2.94], [-24, 2.91], [-20, 2.9], [20, 2.9], [24, 2.92], [28, 2.99], [32, 3.08], [36, 3.22], [40, 3.37], [44, 3.52], [48, 3.6], [51.3, 3.64]];
const at = (t: [number, number][], x: number) => {
  if (x <= t[0][0]) return t[0][1];
  for (let i = 1; i < t.length; i++) if (x <= t[i][0]) { const [a, b] = [t[i - 1], t[i]], f = (x - a[0]) / (b[0] - a[0]); return a[1] + (b[1] - a[1]) * f; }
  return t[t.length - 1][1];
};
export const half = (x: number) => at(WIDE, x);
export const low = (x: number) => at(SHEER, x);
/** The raised main deck: height above the ground floor, ends, and half width. */
export const MAIN = 3.6, AFT = -47.4, FORE = 47.2;
const DECK: [number, number][] = [[-47.4, 4.6], [-44, 5.0], [-41, 5.7], [-38, 6.7], [-34, 7.6], [-29, 8.1], [16, 8.1], [19, 7.4], [23, 6.5], [28, 6.0], [33, 5.3], [37, 4.3], [41, 3.3], [44, 2.6], [47.2, 1.6]];
export const inner = (x: number) => (x < AFT - 1e-6 || x > FORE + 1e-6 ? 0 : at(DECK, x));

/** Funnels: middle, outer and inner radius, top. Each holds a spiral stair whose doors face the bow. */
export const FUNNELS = [-1.75, -22.3], R1 = 2.65, R0 = 1.9, TOP = 11.3;

/** Where walls open in the hull: from, to, and which side (1 is starboard). */
export const GATES: [number, number, number][] = [[3.6, 11.2, 1], [3.6, 11.2, -1], [-17.6, -11.2, 1]];
/** Ground floor rooms, as x ranges. The rest of the hull is closed. */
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

/** How far the hull leans in at the ground, more at the bow. */
export const lean = (x: number) => 0.32 + 1.5 * Math.max(0, Math.min(1, (x - 18) / 32)) ** 1.6 * Math.min(1, half(x) / 5) + 0.5 * Math.max(0, Math.min(1, (-x - 38) / 13));

export type Edge = { x: number; z: number; nx: number; nz: number; side: number };
/** The whole outline as one loop, left to right as seen from outside: middle of the stern, starboard, bow, port. */
export function loop(): Edge[] {
  const cuts = GATES.flatMap(([a, b]) => [a, b]), X = stations(-51.25, 51.3, [...cuts, HALL[0], HALL[1], CHANGE[1], SHOP[0], SHOP[1]]), star = X.map((x) => [x, half(x)]), port = [...X].reverse().map((x) => [x, -half(x)]);
  const P = [[-51.25, 0], ...star.slice(0, -1), [51.3, 0], ...port.slice(1)], n = P.length;
  return P.map(([x, z], i) => { const a = P[(i + n - 1) % n], b = P[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return { x, z, nx: -(b[1] - a[1]) / l, nz: (b[0] - a[0]) / l, side: i === 0 ? 0 : i <= star.length ? 1 : -1 }; });
}
/** Is this stretch of the outline an opening? */
export const gate = (a: Edge, b: Edge) => a.side !== 0 && b.side !== 0 && a.side === b.side && GATES.some(([x0, x1, s]) => s === a.side && Math.min(a.x, b.x) >= x0 - 1e-6 && Math.max(a.x, b.x) <= x1 + 1e-6);
