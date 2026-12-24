import { manner, type Manner } from '../../anim/quad';

/** How each kind walks, lies and looks about. What is not said here is as in a horse of that size. */
const cat: Partial<Manner> = { lag: 0.18, lies: 'paws', first: 'front', leap: 'race', quick: 1.3, narrow: 0.45, flex: 0.55, tuck: 0.16, low: 0.42, crouch: 0.03, sway: 0.16, roll: 0.05, blade: 0.8, heel: [0.9, 0.8], fold: 0.9, lift: [0.13, 0.11], nod: [0.03, 0.1] };
const bear: Partial<Manner> = { ...cat, lag: 0.17, leap: 'gallop', quick: 1.12, flex: 0.35, tuck: 0.1, low: 0.2, roll: 0.11, sway: 0.2, stride: 1.05, heel: [0.75, 0.6], fold: 1.1, lift: [0.17, 0.10], nod: [0.05, 0.12], sits: 'up', busy: 0.6, swish: 0, narrow: 0.7, turn: 0.8 };
const ape: Partial<Manner> = { lag: 0.70, lies: 'paws', first: 'front', crouch: 0.03, sits: 'up', leap: 'gallop', stride: 1.15, roll: 0.07, sway: 0.16, blade: 0.6, heel: [0.35, 0.75], fold: 0.2, lift: [0.12, 0.10], flex: 0.15, nod: [0.02, 0.06], busy: 0.8, swish: 0, turn: 0.9 };
const low: Partial<Manner> = { ...cat, lag: 0.2, leap: 'bound', flex: 0.75, tuck: 0.2, low: 0.1, roll: 0.10, sway: 0.3, blade: 0.4, stride: 1.1, heel: [0.6, 0.7], lift: [0.2, 0.18] };
const horse: Partial<Manner> = { first: 'front', slack: 0.8, flex: 0.16, tuck: 0.05 };
export const MANNERS: Record<string, Partial<Manner>> = {
  lion: { ...cat, stride: 1.1, tail: 0.1, busy: 0.5, swish: 1.2 }, dog: { ...cat, blade: 0.6, roll: 0.03, busy: 1.3 }, wolf: { ...cat, blade: 0.6, roll: 0.03, busy: 1.1, swish: 0.5 },
  polar: { ...bear, stride: 1.15, sits: 'low' }, bear, gorilla: { ...ape, roll: 0.09 }, chimp: { ...ape, busy: 1.2 }, macaque: { ...ape, stride: 1.2, busy: 2 }, otter: { ...low, trot: 0.75, gallop: 0.95 }, beaver: { ...low, stride: 0.9, roll: 0.13, busy: 0.7 },
  giraffe: { stoop: 0.55, dive: 0.78, first: 'hind', lag: 0.09, stride: 0.98, nod: [0.075, 0.16], roll: 0.02, sway: 0.05, busy: 0.4, lift: [0.09, 0.07], fold: 0.8, blade: 0.6 }, camel: { lag: 0.08, slack: 0.3, stride: 1.02, nod: [0.05, 0.1], roll: 0.05, busy: 0.4, lift: [0.12, 0.09], blade: 0.4 },
  zebra: { ...horse, busy: 0.7, swish: 1.6 }, grevy: { ...horse, busy: 0.7, swish: 1.6 }, pony: { ...horse, quick: 1.04, busy: 0.6, stride: 0.95 }, cow: { lag: 0.24, quick: 0.95, busy: 0.4, nod: [0.04, 0.08], swish: 1.7, roll: 0.045, stride: 0.95 }, deer: { quick: 1.3, slack: 0.4, busy: 0.9, nod: [0.04, 0.12] },
  rhino: { quick: 0.95, lies: 'paws', dive: 0.85, stoop: 0.32, lag: 0.22, busy: 0.4, nod: [0.05, 0.08], stride: 1.0, roll: 0.03, fold: 0.6, lift: [0.13, 0.10], heel: [0.5, 0.45], swish: 0.8 }, goat: { quick: 1.05, busy: 1.1, stride: 0.95, tail: 0.1 }, pig: { quick: 0.88, busy: 1, dive: 0.6, stoop: 0.42, stride: 0.9, fold: 0.7, roll: 0.05, nod: [0.03, 0.06] },
  kangaroo: { ...cat, leap: 'hop', crawl: true, sits: 'up', palms: 0.42, blade: 0, sway: 0, roll: 0, flex: 0.1, tuck: 0, low: 0, stand: 0.30, crouch: 0, heel: [0.3, 0.78], lift: [0.1, 0.12], nod: [0, 0.1], busy: 1, swish: 0.1, trot: 1e9, gallop: 2, stride: 1.3, quick: 1.55, reach: 1.3 },
};
export function mannerOf(kind: string, tall: number): Manner { const g = Math.sqrt(9.81 * tall); return manner({ trot: 0.72 * g, gallop: 1.65 * g, ...MANNERS[kind] }); }
