import { builder } from '../stand';

/** Where things are behind the order window, in the frame of the hut: +x looks out at Clark Street, +z is to the right of whoever stands there. */
export const HUT = builder();
/** Height of the steel, the line on which the dogs go, the middle of the tubs, and from tub to tub. */
export const TOP = 0.9, TRACK = -0.89, TUB = -0.55, GAP = 0.29;
/** Middle of the counter: the fourth tub. The window is as wide as the counter, 2.65 m. */
export const MID = -8.13;
/** Along the counter: 0 to 6 are the tubs, -1 is where a dog comes from and 7 where the paper closes. */
export const along = (s: number) => MID + (s - 3) * GAP;
/** The sill of the window, and the ground outside. */
export const SILL = 1.07, STREET = -0.33;
