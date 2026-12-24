import { SPOT } from '../jobs/dibs';

/** The block was drawn up when the space lay 3.5 m farther east: everything keeps its place around the chair. */
export const DX = SPOT.x + 1040.85;
/** Where the player sits: in the lawn chair of the quest "Dibs", facing the street. */
export const SEAT = { x: SPOT.x - 0.1, z: SPOT.z, yaw: -Math.PI + 0.12, h: 0.4 };
/** Everything goes out from here. */
export const MIDDLE = { x: SPOT.x - 0.1, z: SPOT.z + 0.1 };
export const ID = 'july';

/** Seconds of the show. */
export const T = {
  /** The ring goes out, and how long it takes. */ out: 4, wide: 14,
  firefly: 19, hello: 19.6, shovel: 25, ice: 33.3, city: 42, food: 46.6, small: 56, flake: 129, does: 130.6, back: 133, closed: 146.5, end: 148.5, over: 151,
} as const;
/** How far July reaches, in metres: at first, at its widest, and what is left at one's feet at the end. */
export const R = { still: 0.8, wide: 60, feet: 0.85 };
/** Radius of the ring as far as `k` of its way: slow at first. */
export const going = (k: number) => R.still + (R.wide - R.still) * Math.pow(Math.min(1, Math.max(0, k)), 2.35);

/** The seven other spaces that are kept free, and what keeps them. North curb and south curb. `a` turns the thing: +x of it is where somebody on it looks. */
export type ThingId = 'kitchen' | 'piano' | 'bar' | 'plank' | 'recliner' | 'ironing' | 'stroller';
export interface Space { id: ThingId; x: number; z: number; a: number; /** Where it stands in the months without snow: on the lawn beside the steps of a house. */ porch: readonly [x: number, z: number, a: number] }
const S = -Math.PI / 2, N = Math.PI / 2;
export const SPACES: readonly Space[] = [
  { id: 'kitchen', x: -1067 + DX, z: -2708.3, a: S + 0.35, porch: [-1060.2, -2718.9, S + 0.2] },
  { id: 'piano', x: -1054 + DX, z: -2708.2, a: S + 0.2, porch: [-1051.4, -2718.9, S] },
  { id: 'bar', x: -1028 + DX, z: -2708.2, a: S - 0.35, porch: [-1029.6, -2718.9, S - 0.2] },
  { id: 'plank', x: -1071 + DX, z: -2701.1, a: N, porch: [-1070, -2690.4, N] },
  { id: 'recliner', x: -1058 + DX, z: -2701.2, a: N - 0.5, porch: [-1058.6, -2690.9, N - 0.3] },
  { id: 'ironing', x: -1040.6 + DX, z: -2701, a: 0.05, porch: [-1038.9, -2690.4, 0.05] },
  { id: 'stroller', x: -1028 + DX, z: -2701.1, a: N + 0.5, porch: [-1028.7, -2690.4, N + 0.2] },
];
export const space = (id: ThingId) => SPACES.find((s) => s.id === id)!;
/** A point beside a thing, in its own frame: ahead of it and to its right. */
export const beside = (s: { x: number; z: number; a: number }, u: number, v: number): [number, number] => { const c = Math.cos(s.a), q = Math.sin(s.a); return [s.x + u * c + v * q, s.z - u * q + v * c]; };

/** Only there while it is the other season. */
export const COOLER = { x: SPOT.x + 1.2, z: SPOT.z + 0.98, a: S - 0.42, h: 0.42 };
export const GRILL = { x: -1036.9 + DX, z: -2703.4, a: 0.5 };
/** What there is to eat, and what the children have drawn on the street. */
export const TABLE = { x: -1044.7 + DX, z: -2702.6, a: 0.12 }, CHALK = { x: -1043.1 + DX, z: -2706.2, a: 0.1 };
/** On a front lawn across the street: the sprinkler of July is the frozen fountain of January. */
export const SPRINKLER = { x: -1044.6 + DX, z: -2698.6 };
/** The street where no car drives in the meantime. */
export const SHUT = [-1090, -990, -2710, -2699.3] as const;
export const FAR = 80;
