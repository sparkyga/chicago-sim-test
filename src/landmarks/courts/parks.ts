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
  /** Height of the rings, where they hang lower. */
  low?: number;
  /** Floodlights that the map does not have. */
  masts?: [number, number][];
}
export const PARKS: Park[] = [
  { id: 21, court: 0, hoop: 1, name: 'Oz Park', side: -1, crates: true },
  { id: 35, court: 0, hoop: 0, name: 'South Field', side: 1, crates: true, masts: [[0, 10.4], [0, -10.4]] },
  { id: 33, court: 1, hoop: 1, name: 'Seward Park', side: -1, crates: true },
  { id: 7, court: 0, hoop: 0, name: 'Audubon School', side: 1, crates: false, low: 2.44, masts: [[-3.2, 9.3], [-6.8, -8.7]] },
  { id: 20, court: 0, hoop: 1, name: 'Clybourn Park', side: 1, crates: true, masts: [[0, 8.6], [0, -8.2]] },
  { id: 22, court: 0, hoop: 0, name: 'Inter-American School', side: 1, crates: true, masts: [[0, 10.2], [0, -10.2]] },
];

/** From the way places are given here to the frame of the court. */
export const on = (p: Park, u: number, v: number): [number, number] => [u * (p.hoop ? -1 : 1), v * p.side];
/** How far the paving goes on the side of the bench, from the middle. */
export const edge = (p: Park, c: Court) => c.w + (p.side > 0 ? c.m[2] : c.m[3]);
/** Where things are, on the court. The ball lies where one arrives, two steps nearer to the basket. */
export const LAY = {
  ball: (_p: Park, c: Court): [number, number] => [c.l > 6 ? -0.6 : -1.7, -1.1], pin: (_p: Park, c: Court): [number, number] => [c.l > 6 ? -2.6 : -3.7, -1.2],
  board: (p: Park, c: Court): [number, number] => [c.l > 6 ? 3.4 : 1.4, edge(p, c) + 0.75], bench: (p: Park, c: Court): [number, number] => [c.l > 6 ? -1.6 : -2.4, edge(p, c) + 0.95],
};
export const spot = (p: Park, c: Court, what: keyof typeof LAY) => c.world(...on(p, ...LAY[what](p, c)));
/** Where the map puts somebody who wants to play here, and what they look at: a point between the basket and the board, so that both are in the picture. */
export function pin(p: Park, c: Court): { name: string; x: number; z: number; look: [number, number] } {
  const [x, z] = spot(p, c, 'pin'), h = c.hoops[p.hoop], [bx, bz] = spot(p, c, 'board'), a = Math.hypot(h.x - x, h.z - z), b = Math.hypot(bx - x, bz - z), k = (n: number) => Math.round(n * 10) / 10;
  return { name: p.name, x: k(x), z: k(z), look: [k(x + ((h.x - x) / a + (bx - x) / b) * 4), k(z + ((h.z - z) / a + (bz - z) / b) * 4)] };
}
