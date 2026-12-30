import type { Kit } from '../exteriors/kit';
import { gardenWall, shrubs } from './lincolneast-kit';

/** The town houses of the seventies on Lincoln Avenue turn their yards to the street behind high walls of the same dark brick, open where the walks go in (street photos of September and November 2022). */
const DARK = 0x7a4a3c, CAP = 0x6a4438;
export function rowsWest(k: Kit) {
  gardenWall(k, [796.3, 74.7], [861.3, 137.0], { h: 2.1, c: DARK, cap: CAP, piers: false, gates: [8, 22, 36, 50, 64, 78].map((s): [number, number] => [s, 1.8]) });
  for (let i = 0; i < 6; i++) { const s = 15 + i * 14, x = 794.6 + 0.722 * s, z = 75.6 + 0.692 * s; shrubs(k, [x, z], [x + 4.3, z + 4.2], 4, 0.7); }
}
export const rowsNorth = (k: Kit) => gardenWall(k, [750.1, 30.4], [781.8, 60.9], { h: 2.1, c: DARK, cap: CAP, piers: false, gates: [[9, 2], [23, 2], [37, 2]] });
/** 2145 N Clark: a low wall of the brick of the house, with flowers over it (street photo of March 2024). */
export const clark2145 = (k: Kit) => gardenWall(k, [1004.9, -173.3], [1017.4, -149.9], { h: 1.2, c: 0xa86c50, cap: 0x9a6248, piers: false, gates: [[7, 1.8], [19, 1.8]] });
