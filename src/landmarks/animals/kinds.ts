import type { BEASTS } from './beasts';
import type { FOWLS } from './birds';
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
  kind('coyote', 'coyote', 25, 30, 'In Lincoln Park or by the river, on some nights'),
];
export type KindId = keyof typeof FOWLS | keyof typeof BEASTS;
/** How many kinds a save has seen. */
export const spotted = (counts: Record<string, number>) => WILDLIFE.filter((k) => counts[`seen:${k.id}`]).length;

export const BUILDS = {
  pigeon: { water: 0.070, tall: 0.20, long: 0.125, wide: 0.058, span: 0.33, fly: 11, walk: 0.32, how: { flare: 0.85, bob: 1, waddle: 0.045, level: 0.30, beat: 7.2, power: 1.0, stretch: 0.15, trail: 0.3, stride: 1.6, busy: 1.2 } },
  gull: { water: 0.122, tall: 0.27, long: 0.185, wide: 0.072, span: 0.56, fly: 9, walk: 0.38, how: { flare: 0.55, bob: 0.35, waddle: 0.06, level: 0.22, beat: 2.9, power: 0.72, stretch: 0.25, trail: 0.95, stride: 1.6, busy: 0.7 } },
  goose: { water: 0.220, tall: 0.55, long: 0.36, wide: 0.145, span: 0.78, fly: 13, walk: 0.42, grazes: true, how: { bob: 0.4, waddle: 0.10, level: 0.10, beat: 4.2, power: 0.8, stretch: 1, trail: 0.6, stride: 1.35, busy: 0.6 } },
  mallard: { water: 0.112, tall: 0.26, long: 0.20, wide: 0.10, span: 0.46, fly: 13, walk: 0.35, grazes: true, how: { bob: 0.5, waddle: 0.13, level: 0.09, beat: 8.5, power: 0.8, stretch: 0.9, trail: 0.4, stride: 1.4, busy: 0.8 } },
  duckling: { water: 0.034, tall: 0.09, long: 0.055, wide: 0.034, span: 0.05, fly: 3, walk: 0.3, grazes: true, how: { bob: 0.3, waddle: 0.15, level: 0.1, beat: 9, power: 0.5, busy: 1.6 } },
  sparrow: { water: 0.03, tall: 0.09, long: 0.055, wide: 0.026, span: 0.11, fly: 7.5, walk: 0.55, how: { bob: 0, waddle: 0, level: 0.55, beat: 13, power: 1.0, stretch: 0.1, trail: 0.1, leap: 'bound', gallop: 0.05, trot: 0.04, stride: 1.15, reach: 1.5, busy: 2.2 } },
  cardinal: { water: 0.04, tall: 0.13, long: 0.075, wide: 0.034, span: 0.15, fly: 7.5, walk: 0.6, how: { bob: 0, waddle: 0, level: 0.55, beat: 11, power: 1.0, stretch: 0.1, trail: 0.1, leap: 'bound', gallop: 0.05, trot: 0.04, stride: 1.15, reach: 1.5, busy: 1.6 } },
  monarch: { water: 0.01, tall: 0.05, long: 0.035, wide: 0.03, span: 0.07, fly: 1.4, walk: 0.02, how: { bob: 0, beat: 7, level: 0 } },
} satisfies Record<string, Build>;

const hopper: Frame['how'] = { leap: 'bound', quick: 1.05, lies: 'paws', first: 'front', busy: 2.6, swish: 0, blade: 0.4, sway: 0.1, roll: 0, nod: [0, 0.05], turn: 1.1, narrow: 1, gallop: 0.05, trot: 0.04, crouch: 0.02, low: 0.05 };
const dog: Frame['how'] = { lag: 0.18, leap: 'race', lies: 'paws', first: 'front', narrow: 0.5, flex: 0.50, tuck: 0.16, low: 0.35, crouch: 0.03, sway: 0.12, roll: 0.03, blade: 0.6, heel: [0.9, 0.8], lift: [0.15, 0.12], nod: [0.03, 0.1], swish: 0.3, busy: 1.1, stoop: 0.2 };
export const FRAMES = {
  squirrel: { tall: 0.12, long: 0.115, wide: 0.046, walk: 0.8, run: 4.6, pin: [-0.066, 0.060], how: { ...hopper, flex: 0.75, tuck: 0.24, stand: 0.16, stride: 1.25, reach: 1.7, lift: [0.35, 0.3], heel: [0.6, 1.0], fold: 0.4 } },
  rabbit: { tall: 0.17, long: 0.150, wide: 0.076, walk: 0.7, run: 7.0, pin: [-0.09, 0.080], how: { ...hopper, busy: 0.9, quick: 0.92, flex: 0.75, tuck: 0.26, stand: 0.30, stride: 1.1, reach: 1.8, lift: [0.3, 0.3], heel: [0.5, 1.1], fold: 0.4 } },
  rat: { tall: 0.075, long: 0.095, wide: 0.036, walk: 0.7, run: 3.4, pin: [-0.06, 0.040], how: { ...hopper, trot: 0.35, gallop: 1.9, quick: 0.82, flex: 0.55, tuck: 0.18, stand: 0.1, stride: 1.2, reach: 1.3, lift: [0.3, 0.3], heel: [0.5, 0.9], fold: 0.3 } },
  coyote: { tall: 0.66, long: 0.44, wide: 0.12, walk: 1.3, run: 7.0, pin: [-0.29, 0.490], how: { lag: 0.18, trot: 1.75, gallop: 4.3, leap: 'race', quick: 1.35, lies: 'paws', first: 'front', narrow: 0.3, flex: 0.50, tuck: 0.16, low: 0.40, crouch: 0.03, sway: 0.12, roll: 0.03, blade: 0.6, heel: [0.9, 0.8], lift: [0.14, 0.11], nod: [0.03, 0.1], swish: 0.4, busy: 1 } },
  labrador: { tall: 0.60, long: 0.44, wide: 0.13, walk: 1.2, run: 6.5, pin: [-0.27, 0.48], hound: true, how: { ...dog, trot: 1.6, gallop: 3.7, tail: 0.10 } },
  shepherd: { tall: 0.66, long: 0.46, wide: 0.12, walk: 1.2, run: 7.0, pin: [-0.29, 0.49], hound: true, how: { ...dog, trot: 1.6, gallop: 3.7, narrow: 0.3 } },
  beagle: { tall: 0.40, long: 0.29, wide: 0.085, walk: 1.0, run: 5.0, pin: [-0.17, 0.31], hound: true, how: { ...dog, trot: 1.3, gallop: 3.0, quick: 1.06, tail: 0.55, busy: 1.4 } },
  terrier: { tall: 0.36, long: 0.25, wide: 0.08, walk: 1.0, run: 4.6, pin: [-0.15, 0.28], hound: true, how: { ...dog, trot: 1.15, gallop: 2.8, quick: 1.06, tail: 0.75, busy: 1.7 } },
  cat: { tall: 0.27, long: 0.20, wide: 0.055, walk: 0.5, run: 4.0, pin: [-0.13, 0.22], neat: true, how: { ...dog, trot: 0.95, gallop: 2.2, narrow: 0.92, low: 0.55, crouch: 0.05, sway: 0.16, roll: 0.05, blade: 1.3, lift: [0.13, 0.1], nod: [0.02, 0.05], swish: 0.35, busy: 0.4, stoop: 0 } },
} satisfies Record<string, Frame>;

/** Number of the first look of every kind, in the order the tables are built (see looks.ts). */
const COUNT: Record<KindId, number> = { pigeon: 4, gull: 2, goose: 1, mallard: 3, sparrow: 1, cardinal: 1, monarch: 1, squirrel: 2, rabbit: 1, rat: 1, coyote: 1, labrador: 3, shepherd: 1, beagle: 1, terrier: 2, cat: 1 };
const number = (kinds: KindId[]) => { let n = 0; return kinds.map((k) => { const at = n; n += COUNT[k]; return [k, at] as const; }); };
/** Four-legged ones are counted from a hundred here, and from nought in their own table. */
export const BEAST = 100;
export const LOOKS = Object.fromEntries([...number(['pigeon', 'gull', 'goose', 'mallard', 'sparrow', 'cardinal', 'monarch']), ...number(['squirrel', 'rabbit', 'rat', 'coyote', 'labrador', 'shepherd', 'beagle', 'terrier', 'cat']).map(([k, n]) => [k, n + BEAST] as const)]) as Record<KindId, number>;
