import type { Court } from './data';

/** Six courts that are more than a court: somebody plays there every day, there are crates to shoot from, a bench and light. Everything else about them follows from this list.
 *  Places are given on the court: along it toward the basket that counts, and to the side where the bench is, both from the middle, in metres. */
export interface Park {
  /** Group of courts in courts.json, and which court and basket of it. */
  id: number; court: number; hoop: number;
  name: string;
  /** Side of the bench, the crates and the board: 1 or -1 across the court. */
  side: 1 | -1;
  /** Are there five crates to shoot from? */
  crates: boolean;
  /** Metres that bench, crates and board stand farther along, where something else is in front of them. */
  along?: number;
  /** Height of the rings, where they hang lower. */
  low?: number;
  /** Courts beside it on which somebody shoots by themselves. */
  others?: number[];
  /** The L runs past it. One hears the ballpark from it. */
  train?: boolean; ballpark?: boolean;
  /** Floodlights that the map does not have. */
  masts?: [number, number][];
  /** Chain-link toward the street: a line of corners, and openings in its first piece, from and to in metres. */
  fence?: { at: [number, number][]; gates?: [number, number][] }[];
}
export const PARKS: Park[] = [
  // Webster Avenue is on the far side of the second court.
  { id: 21, court: 0, hoop: 1, name: 'Oz Park', side: -1, crates: true, fence: [{ at: [[-10.2, -21.5], [11.6, -21.5], [11.6, -17.4]], gates: [[1.4, 3.3]] }, { at: [[-10.2, -21.5], [-10.2, -17.6]] }] },
  // In the middle of the park: no street, and nothing in front of the skyline. A third basket hangs at the side where the bench is.
  { id: 35, court: 0, hoop: 0, name: 'South Field', side: 1, crates: true, along: 2.3, masts: [[6.4, 10.6], [-6.4, -10.6]] },
  // Hill Street runs behind the south rings of the whole row.
  { id: 33, court: 1, hoop: 1, name: 'Seward Park', side: -1, crates: true, others: [2, 3], fence: [{ at: [[15.7, 9.6], [15.7, -44]], gates: [[2.6, 4.5], [34.8, 36.8]] }, { at: [[15.7, 9.6], [11.6, 9.6]] }] },
  // The sidewalk of Hamilton Avenue is right beside the paving, so everything else is on this side of the fence.
  { id: 7, court: 0, hoop: 0, name: 'Audubon School', side: 1, crates: false, low: 2.44, masts: [[-3.2, 9.3], [-6.8, -8.7]], fence: [{ at: [[-6.5, 8.72], [7.1, 8.72]], gates: [[1.2, 3]] }, { at: [[7.1, 8.72], [7.1, 4.6]] }] },
  { id: 20, court: 0, hoop: 1, name: 'Clybourn Park', side: 1, crates: true, train: true, masts: [[6.6, 9.4], [-6.4, -8.4]], fence: [{ at: [[-14.8, 8.6], [-14.8, -7.8]], gates: [[1.1, 2.9]] }] },
  { id: 22, court: 0, hoop: 0, name: 'Inter-American School', side: 1, crates: true, ballpark: true, masts: [[6.4, 10.5], [-6.4, -9.9]], fence: [{ at: [[-16.8, -9.6], [-16.8, 9.8], [-12.6, 9.8]], gates: [[1.2, 3.1]] }] },
];

/** From the way places are given here to the frame of the court. */
export const on = (p: Park, u: number, v: number): [number, number] => [u * (p.hoop ? -1 : 1), v * p.side];
/** How far the paving goes on the side of the bench, from the middle. */
export const edge = (p: Park, c: Court) => c.w + (p.side > 0 ? c.m[2] : c.m[3]);
/** Where things are, on the court. The ball lies where one arrives, two steps nearer to the basket. */
export const LAY = {
  ball: (_p: Park, c: Court): [number, number] => [c.l > 6 ? -0.6 : -1.7, -1.1], pin: (_p: Park, c: Court): [number, number] => [c.l > 6 ? -2.6 : -3.7, -1.2],
  board: (p: Park, c: Court): [number, number] => (p.crates ? [3.4 + (p.along ?? 0), edge(p, c) + 0.75] : [0.6, edge(p, c) - 0.45]), bench: (p: Park, c: Court): [number, number] => (p.crates ? [-1.6 + (p.along ?? 0), edge(p, c) + 0.95] : [-1.6, edge(p, c) - 0.42]),
};
export const spot = (p: Park, c: Court, what: keyof typeof LAY) => c.world(...on(p, ...LAY[what](p, c)));
/** Where the map puts somebody who wants to play here, and what they look at: a point between the basket and the board, so that both are in the picture. */
export function pin(p: Park, c: Court): { name: string; x: number; z: number; look: [number, number] } {
  const [x, z] = spot(p, c, 'pin'), h = c.hoops[p.hoop], [bx, bz] = spot(p, c, 'board'), a = Math.hypot(h.x - x, h.z - z), b = Math.hypot(bx - x, bz - z), k = (n: number) => Math.round(n * 10) / 10;
  return { name: p.name, x: k(x), z: k(z), look: [k(x + ((h.x - x) / a + (bx - x) / b) * 4), k(z + ((h.z - z) / a + (bz - z) / b) * 4)] };
}
