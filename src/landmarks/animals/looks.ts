import type { FowlBones } from '../../anim/fowl';
import type { Skeleton } from '../../anim/skeleton';
import { BEASTS } from './beasts';
import { FOWLS } from './birds';
import { BEAST } from './kinds';
import type { Look } from './skin';

/** Shapes and bones of everybody who lives in the city, made when first asked for. */
export type Shape = Look & { bones: FowlBones | Skeleton };
const birds = Object.values(FOWLS).flat() as (() => Shape)[], beasts = Object.values(BEASTS).flat() as (() => Shape)[], made = new Map<number, Shape>();
export function lookOf(n: number): Shape { let s = made.get(n); if (!s) made.set(n, (s = n < BEAST ? birds[n]() : beasts[n - BEAST]())); return s; }
export const allBirds = () => birds.map((_, i) => lookOf(i));
export const allBeasts = () => beasts.map((_, i) => lookOf(i + BEAST));
