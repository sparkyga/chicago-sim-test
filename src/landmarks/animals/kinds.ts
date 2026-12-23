import { BEASTS } from './beasts';
import { FOWLS } from './birds';
import type { Build, Frame } from './moves';

/** Animals that live in the city, and what seeing one for the first time is worth. */
export interface Kind {
  id: string;
  /** As in "Spotted: coyote". */ name: string;
  xp: number;
  /** Close enough for a good look, in metres. */ sight: number;
  /** Where to look, for the journal, while it has not been seen. */ hint: string;
}
const kind = (id: string, name: string, xp: number, sight: number, hint: string): Kind => ({ id, name, xp, sight, hint });

export const WILDLIFE: Kind[] = [
  kind('pigeon', 'pigeon', 5, 12, 'On any sidewalk'),
  kind('sparrow', 'house sparrow', 5, 7, 'At street corners, by day'),
  kind('gull', 'ring-billed gull', 5, 22, 'On the beaches'),
  kind('squirrel', 'squirrel', 5, 12, 'Under big trees'),
  kind('goose', 'Canada goose', 5, 18, 'On park lawns'),
  kind('mallard', 'mallard', 10, 18, 'On ponds, spring to fall'),
  kind('rabbit', 'cottontail', 15, 16, 'On lawns, at dusk and dawn'),
  kind('cardinal', 'cardinal', 15, 14, 'Something red in the parks'),
  kind('monarch', 'monarch butterfly', 15, 8, 'In gardens, in summer'),
  kind('rat', 'rat', 15, 11, 'In alleys, at night'),
  kind('coyote', 'coyote', 25, 42, 'In Lincoln Park or by the river, on some nights'),
];
export type KindId = keyof typeof FOWLS | keyof typeof BEASTS;
/** How many kinds a save has seen. */
export const spotted = (counts: Record<string, number>) => WILDLIFE.filter((k) => counts[`seen:${k.id}`]).length;

export const BUILDS = {
  pigeon: { body: 0.100, hip: 0.070, water: 0.070, tall: 0.20, long: 0.125, wide: 0.058, tilt: 0.30, beat: 7.2, power: 1.0, fly: 11, walk: 0.32, bob: 1, peck: [-0.45, -1.02, -0.5, 0.35] },
  gull: { body: 0.153, hip: 0.112, water: 0.122, tall: 0.27, long: 0.185, wide: 0.072, tilt: 0.22, beat: 2.9, power: 0.72, fly: 9, walk: 0.38, bob: 0.3, peck: [-0.45, -0.83, -0.5, 0.35] },
  goose: { body: 0.360, hip: 0.260, water: 0.285, tall: 0.62, long: 0.36, wide: 0.145, tilt: 0.10, beat: 4.2, power: 0.8, fly: 13, walk: 0.42, bob: 0.4, peck: [-0.30, -1.50, -0.42, 0.80] },
  mallard: { body: 0.155, hip: 0.100, water: 0.112, tall: 0.26, long: 0.20, wide: 0.10, tilt: 0.09, beat: 8.5, power: 0.8, fly: 13, walk: 0.35, bob: 0.5, peck: [-0.45, -0.69, -0.5, 0.35] },
  duckling: { body: 0.047, hip: 0.030, water: 0.034, tall: 0.09, long: 0.055, wide: 0.034, tilt: 0.1, beat: 9, power: 0.5, fly: 3, walk: 0.3, bob: 0.3, peck: [-0.45, -0.69, -0.5, 0.35] },
  sparrow: { body: 0.053, hip: 0.037, water: 0.03, tall: 0.09, long: 0.055, wide: 0.026, tilt: 0.55, beat: 13, power: 1.0, fly: 7.5, walk: 0.55, bob: 0, peck: [-1.0, -0.62, -0.25, 0.15], hops: true },
  cardinal: { body: 0.071, hip: 0.050, water: 0.04, tall: 0.13, long: 0.075, wide: 0.034, tilt: 0.55, beat: 11, power: 1.0, fly: 7.5, walk: 0.6, bob: 0, peck: [-1.0, -0.62, -0.25, 0.15], hops: true },
  monarch: { body: 0.012, hip: 0.011, water: 0.01, tall: 0.05, long: 0.035, wide: 0.03, tilt: 0, beat: 7, power: 1.15, fly: 1.4, walk: 0.02, bob: 0, peck: [0, 0, 0, 0] },
} satisfies Record<string, Build>;

export const FRAMES = {
  squirrel: { body: 0.075, tall: 0.12, long: 0.115, wide: 0.046, hips: -0.066, leg: 0.070, walk: 0.8, run: 4.6, step: [5, 12], bounds: true, leap: 0.6 },
  rabbit: { body: 0.100, tall: 0.17, long: 0.150, wide: 0.076, hips: -0.09, leg: 0.095, walk: 0.7, run: 7.0, step: [4.6, 13], bounds: true, leap: 0.62 },
  rat: { body: 0.048, tall: 0.075, long: 0.095, wide: 0.036, hips: -0.06, leg: 0.045, walk: 0.7, run: 3.4, step: [2.6, 8], bounds: false, leap: 0.3 },
  coyote: { body: 0.500, tall: 0.66, long: 0.44, wide: 0.12, hips: -0.29, leg: 0.50, walk: 1.3, run: 7.0, step: [2.1, 4.6], bounds: false, leap: 0.16 },
} satisfies Record<string, Frame>;

const first = (sets: Record<string, unknown[]>) => { let n = 0; return Object.fromEntries(Object.entries(sets).map(([k, l]) => { const at = n; n += l.length; return [k, at]; })); };
/** Number of the first look of every kind, in the order the tables are built. */
export const LOOKS = { ...first(FOWLS), ...first(BEASTS) } as Record<KindId, number>;
