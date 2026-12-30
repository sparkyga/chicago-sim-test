import type { Kit } from '../exteriors/kit';
import { CUT, gardenWall, shrubs } from './lincolneast-kit';
import { portal } from './parts';

/** The town houses of the seventies on Lincoln Avenue turn their yards to the street behind high walls of the same dark brick, open where the walks go in (street photos of September and November 2022). */
const DARK = 0x7a4a3c, CAP = 0x6a4438;
export function rowsWest(k: Kit) {
  gardenWall(k, [796.3, 74.7], [861.3, 137.0], { h: 2.1, c: DARK, cap: CAP, piers: false, gates: [5.5, 19.5, 33.5, 47.5, 61.5, 75.5].map((s): [number, number] => [s, 1.8]) });
  for (let i = 0; i < 6; i++) { const s = 15 + i * 14, x = 794.6 + 0.722 * s, z = 75.6 + 0.692 * s; shrubs(k, [x, z], [x + 4.3, z + 4.2], 4, 0.7); }
}
export const rowsNorth = (k: Kit) => gardenWall(k, [757.3, 37.3], [781.8, 60.9], { h: 2.1, c: DARK, cap: CAP, piers: false, gates: [[13, 2], [27, 2]] });
/** 2145 N Clark: a low wall of the brick of the house, with flowers over it (street photo of March 2024). */
export const clark2145 = (k: Kit) => gardenWall(k, [1004.9, -173.3], [1017.4, -149.9], { h: 1.2, c: 0xa86c50, cap: 0x9a6248, piers: false, gates: [[7, 1.8], [19, 1.8]] });

/** 401 W Dickens: a villa set across its corner, long stairs up to a door between columns, a pediment, the middle of the roof edge raised (street photo of March 2024). */
export function dickens401(k: Kit) {
  const p = k.wall(909.37, 1.69, 906.19, -1.39, 7.3), st = 0xb8b0a0, D = p.draw;
  portal(p, { doors: 1, w: 1.7, h: 3, arch: 'flat', columns: true, gable: 1.1, steps: 2, trim: st, door: 0x24282a, d: 0.8 });
  D.box(-0.2, 11.2, 0, 1, 1.1, 4.9, st, CUT); D.box(-0.1, 11.8, 0, 1.4, 0.2, 5.3, st, CUT); D.box(-0.1, 10.75, 0, 1.3, 0.2, 5.1, st, CUT); // the raised middle of the parapet
}
/** Doors for four wide houses whose fronts stand behind a yard, so that the rules find no way in. */
export const doorsCleveland = (k: Kit) => { portal(k.wall(724.1, -444.35, 724.23, -441.76), { doors: 1, w: 1.2, h: 2.5, arch: 'flat', gable: 0.7, steps: 0.9, trim: 0xd9d7d0, door: 0x7a2f28, d: 0.4 }); };
export const doorSchool = (k: Kit) => { portal(k.wall(727.03, -200.93, 727.36, -184.47), { doors: 1, w: 1.3, h: 2.6, arch: 'round', steps: 1, trim: 0xc9bfa9, d: 0.4 }); };
export const doorsDayton = (k: Kit) => { const p = k.wall(15.8, 484.69, 14.85, 450.1); for (const z of [-8.6, 8.6]) portal(p, { doors: 1, z, w: 1.2, h: 2.3, arch: 'flat', steps: 0.3, trim: 0x6a5a4c, door: 0x26282b, d: 0.35, lamps: false }); };
