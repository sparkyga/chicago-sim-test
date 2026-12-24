import * as B from './beasts';
import type { Habits } from './life';
import { Body, bonesOf } from './body';
import { coarse, type Model } from './rig';

/** A kind of animal: how it looks, lives and answers. */
export interface Kind extends Habits {
  /** As in "Say hello to the ...". */ name: string;
  /** Full name on the sign, and one short true thing about it. */ sign: string; fact: string;
  /** Goes inside at night, in the cold, or only when it is both. */ in?: 'night' | 'cold' | 'both' | 'frost';
  /** Looks by number: different sexes, colours and sizes. */ look: (() => B.Breed)[];
  size?: number[];
}

const G = 'grazer', P = 'prowler', kind = (k: Kind) => k;

export const KINDS = {
  lion: kind({ name: 'lion', sign: 'African lion', fact: 'A roar carries up to five miles.', look: [() => B.lion(true), () => B.lion(false)], way: P, speed: 0.95, r: 1.05, roam: 0.35, acts: [['lie', 5, 14, 40], ['sit', 2, 8, 20], ['stand', 1, 3, 7], ['graze', 1, 3, 6], ['sleep', 2, 20, 40]], voice: 'lion', range: 420, hello: 'roar', bold: 0.25 }),
  seal: kind({ name: 'seal', sign: 'Harbor seal', fact: 'Its nose is shut at rest. Breathing in takes effort.', look: [() => B.seal(), () => B.seal(0x6f7476), () => B.seal(0xa39c8e)], size: [1, 0.92, 1.05], way: 'seal', speed: 1.7, r: 0.7, roam: 0, acts: [['swim', 1, 99, 99]], voice: 'seal', range: 45, hello: 'bark' }),
  penguin: kind({ name: 'penguin', sign: 'African penguin', fact: 'Brays like a donkey.', look: [() => B.penguin()], in: 'night', way: 'waddler', speed: 0.42, r: 0.24, roam: 0.5, acts: [['stand', 4, 3, 10], ['preen', 2, 3, 7]], voice: 'penguin', range: 40, hello: 'flap', bold: 0.5 }),
  giraffe: kind({ name: 'giraffe', sign: 'Giraffe', fact: 'Seven neck bones, the same number as you.', look: [() => B.giraffe()], size: [1, 0.86], in: 'night', way: G, speed: 1.15, r: 1.3, roam: 0.55, acts: [['browse', 3, 6, 16], ['stand', 3, 4, 10], ['graze', 1, 5, 9]], voice: 'hum', range: 26, hello: 'bow', bold: 0.55 }),
  zebra: kind({ name: 'zebra', sign: 'Plains zebra', fact: 'No two have the same stripes.', look: [() => B.zebra()], size: [1, 0.95], in: 'both', way: G, speed: 1.05, r: 1.05, roam: 0.45, acts: [['graze', 5, 6, 18], ['stand', 2, 3, 8]], voice: 'zebra', range: 45, hello: 'toss', bold: 0.3 }),
  polar: kind({ name: 'polar bear', sign: 'Polar bear', fact: 'The skin under the white fur is black.', look: [() => B.polarBear()], owl: true, way: P, speed: 0.95, r: 1.05, roam: 0.6, acts: [['stand', 2, 3, 7], ['sit', 3, 6, 16], ['lie', 2, 10, 24], ['graze', 1, 3, 6]], voice: 'huff', range: 40, hello: 'rear', bold: 0.45, float: 1.08 }),
  rhino: kind({ name: 'rhino', sign: 'Eastern black rhino', fact: 'The horns are keratin, like fingernails.', look: [() => B.rhino()], in: 'both', way: G, speed: 0.8, r: 1.45, roam: 0.45, acts: [['graze', 4, 8, 20], ['stand', 2, 4, 10], ['lie', 1, 16, 30]], voice: 'snort', range: 32, hello: 'toss', bold: 0.3 }),
  dog: kind({ name: 'painted dog', sign: 'African painted dog', fact: 'Packs sneeze to vote on when to set out.', look: [() => B.paintedDog()], size: [1, 0.94, 1.04], way: P, speed: 1.5, r: 0.55, roam: 0.65, acts: [['stand', 2, 2, 6], ['sit', 1, 4, 10], ['lie', 2, 8, 20], ['graze', 2, 2, 5]], voice: 'twitter', range: 40, hello: 'nod', bold: 0.5 }),
  macaque: kind({ name: 'macaque', sign: 'Japanese macaque', fact: 'Some troops in Japan soak in hot springs.', look: [() => B.macaque()], size: [1, 0.9, 1.1, 0.8, 0.95], way: 'ape', speed: 0.8, r: 0.36, roam: 0.4, acts: [['sit', 5, 6, 20], ['chew', 3, 6, 14], ['stand', 1, 2, 5]], voice: 'coo', range: 36, hello: 'hoot', bold: 0.3 }),
  gorilla: kind({ name: 'gorilla', sign: 'Western lowland gorilla', fact: 'Every nose print is different.', look: [() => B.gorilla(true), () => B.gorilla(false)], in: 'both', way: 'ape', speed: 0.8, r: 0.75, roam: 0.3, acts: [['sit', 5, 10, 26], ['chew', 4, 8, 20], ['stand', 1, 3, 6], ['lie', 1, 12, 24]], voice: 'chest', range: 60, hello: 'beat', bold: 0.35 }),
  chimp: kind({ name: 'chimpanzee', sign: 'Chimpanzee', fact: 'Fishes for termites with a stick.', look: [() => B.chimp()], size: [1, 0.92, 0.75, 1.05], in: 'both', way: 'ape', speed: 1, r: 0.5, roam: 0.45, acts: [['sit', 4, 6, 18], ['chew', 3, 6, 14], ['stand', 1, 2, 6]], voice: 'hoot', range: 70, hello: 'hoot', bold: 0.4 }),
  grevy: kind({ name: 'Grevy’s zebra', sign: 'Grevy’s zebra', fact: 'The largest wild member of the horse family.', look: [() => B.grevy()], size: [1, 0.96, 0.9], in: 'frost', way: G, speed: 1.1, r: 1.15, roam: 0.45, acts: [['graze', 5, 6, 18], ['stand', 2, 3, 8]], voice: 'zebra', range: 45, hello: 'toss', bold: 0.3 }),
  camel: kind({ name: 'camel', sign: 'Bactrian camel', fact: 'The humps store fat, not water.', look: [() => B.camel()], size: [1, 0.93], way: G, speed: 0.9, r: 1.25, roam: 0.35, acts: [['stand', 3, 4, 10], ['chew', 4, 14, 34], ['graze', 2, 6, 14]], voice: 'camel', range: 40, hello: 'nod', bold: 0.4 }),
  kangaroo: kind({ name: 'kangaroo', sign: 'Red kangaroo', fact: 'The largest living marsupial.', look: [() => B.kangaroo(), () => B.kangaroo(0.88, 0x9a8a7c)], in: 'both', way: 'hopper', speed: 0.9, r: 0.7, roam: 0.45, acts: [['graze', 5, 6, 16], ['sit', 3, 4, 10], ['lie', 2, 12, 26]], voice: 'thump', range: 26, hello: 'hop', bold: 0.3 }),
  ostrich: kind({ name: 'ostrich', sign: 'Ostrich', fact: 'Its eye is bigger than its brain.', look: [() => B.ostrich()], size: [1, 0.92], in: 'cold', way: 'strider', speed: 1.35, r: 0.8, roam: 0.6, acts: [['stand', 3, 3, 9], ['graze', 4, 4, 10], ['preen', 1, 3, 7]], voice: 'boom', range: 60, hello: 'spread', bold: 0.5 }),
  deer: kind({ name: 'deer', sign: 'Père David’s deer', fact: 'Died out in China. A herd in England saved it.', look: [() => B.deer(true), () => B.deer(false)], way: G, speed: 1, r: 1, roam: 0.4, acts: [['graze', 5, 6, 18], ['stand', 2, 3, 8], ['chew', 2, 14, 30]], voice: 'deer', range: 40, hello: 'call', bold: 0.2 }),
  swan: kind({ name: 'swan', sign: 'Trumpeter swan', fact: 'The heaviest bird native to North America.', look: [() => B.swan()], size: [1.25, 1.15, 1.2], way: 'swan', speed: 0.42, r: 0.7, roam: 0.7, acts: [['float', 4, 4, 12], ['graze', 2, 3, 6], ['preen', 1, 4, 8]], voice: 'trumpet', range: 70, hello: 'flap', bold: 0.5, float: 0 }),
  flamingo: kind({ name: 'flamingo', sign: 'Chilean flamingo', fact: 'Hatches gray. The pink comes from food.', look: [() => B.flamingo(), () => B.flamingo(0xf4b2a4), () => B.flamingo(0xee8474)], size: [1, 0.94, 1.04, 0.9], in: 'cold', way: 'strider', speed: 0.5, r: 0.42, roam: 0.3, acts: [['one', 5, 10, 30], ['stand', 2, 3, 8], ['graze', 4, 5, 12], ['preen', 2, 4, 9]], voice: 'honk', range: 50, hello: 'flap', bold: 0.15 }),
  otter: kind({ name: 'otter', sign: 'North American river otter', fact: 'Can stay under water for eight minutes.', look: [() => B.otter()], way: P, speed: 1.1, r: 0.34, roam: 0.8, acts: [['stand', 3, 1, 4], ['graze', 2, 1, 3], ['lie', 1, 5, 12]], voice: 'chirp', range: 32, hello: 'nod', bold: 0.6, float: 0.25 }),
  beaver: kind({ name: 'beaver', sign: 'American beaver', fact: 'Its front teeth never stop growing.', look: [() => B.beaver()], owl: true, way: P, speed: 0.5, r: 0.36, roam: 0.45, acts: [['graze', 4, 5, 14], ['stand', 2, 3, 8], ['lie', 1, 10, 20]], voice: 'slap', range: 36, hello: 'slap', bold: 0.4, float: 0.30 }),
  wolf: kind({ name: 'red wolf', sign: 'Red wolf', fact: 'Lives wild only in North Carolina.', look: [() => B.redWolf()], size: [1, 0.94], way: P, speed: 1.35, r: 0.6, roam: 0.6, acts: [['stand', 2, 3, 8], ['sit', 1, 5, 12], ['lie', 2, 10, 24], ['graze', 2, 2, 6]], voice: 'howl', range: 260, hello: 'howl', bold: 0.35 }),
  bear: kind({ name: 'black bear', sign: 'American black bear', fact: 'Eats up to 20,000 calories a day in fall.', look: [() => B.blackBear()], size: [1, 0.92], way: P, speed: 0.85, r: 0.85, roam: 0.45, acts: [['graze', 4, 5, 14], ['sit', 3, 6, 16], ['lie', 2, 14, 30], ['stand', 1, 3, 7]], voice: 'huff', range: 36, hello: 'rear', bold: 0.35 }),
  cow: kind({ name: 'cow', sign: 'Cow', fact: 'One stomach, four parts.', look: [() => B.cow(), () => B.cow(0xa8663c, false)], size: [1, 0.95], way: G, speed: 0.75, r: 1.1, roam: 0.35, acts: [['graze', 5, 8, 20], ['stand', 2, 4, 10], ['chew', 3, 14, 34]], voice: 'moo', range: 90, hello: 'call', bold: 0.5 }),
  goat: kind({ name: 'goat', sign: 'Goat', fact: 'Sees almost all the way around itself.', look: [() => B.goat(), () => B.goat(0x8a6a4a, 0x2f2620), () => B.goat(0xf1ede2, 0xe9e3d4)], size: [1, 0.9, 1.05], way: G, speed: 0.95, r: 0.46, roam: 0.55, acts: [['graze', 4, 3, 10], ['stand', 3, 2, 7], ['chew', 1, 8, 18]], voice: 'bleat', range: 50, hello: 'nod', bold: 0.8 }),
  pig: kind({ name: 'pig', sign: 'Pig', fact: 'Barely sweats. Hence the mud.', look: [() => B.pig(), () => B.pig(0xcf9484)], size: [1, 0.88], in: 'frost', way: G, speed: 0.65, r: 0.6, roam: 0.45, acts: [['graze', 5, 4, 12], ['stand', 2, 3, 7], ['lie', 3, 14, 30]], voice: 'oink', range: 40, hello: 'nod', bold: 0.6 }),
  pony: kind({ name: 'pony', sign: 'Pony', fact: 'A horse under 14.2 hands, about 4 ft 10.', look: [() => B.pony(), () => B.pony(0xd8c39a, 0xf2ead8, 0xf2ead8)], size: [1, 0.94], way: G, speed: 1, r: 0.9, roam: 0.4, acts: [['graze', 5, 6, 16], ['stand', 3, 3, 9]], voice: 'whinny', range: 60, hello: 'toss', bold: 0.6 }),
  chicken: kind({ name: 'chicken', sign: 'Chicken', fact: 'Descends from a jungle bird of Southeast Asia.', look: [() => B.chicken(0xc77a33, true), () => B.chicken(), () => B.chicken(0x8a4a2a), () => B.chicken(0xcfc4ae)], in: 'night', way: 'strider', speed: 0.55, r: 0.2, roam: 0.6, acts: [['graze', 6, 2, 6], ['stand', 3, 1, 4], ['preen', 1, 2, 5]], voice: 'cluck', range: 30, hello: 'flap', bold: 0.4, shy: 1.15 }),
} as const;
export type KindId = keyof typeof KINDS;
export const KIND_IDS = Object.keys(KINDS) as KindId[];
export const kindOf = (id: KindId): Kind => KINDS[id];

const made = new Map<string, Body>();
/** The body of one look of a kind. Made once, then shared. */
export function body(id: KindId, look: number): Body {
  const L = kindOf(id).look, k = look % L.length, key = `${id}${k}`;
  let b = made.get(key);
  if (!b) made.set(key, (b = new Body(id, L[k]())));
  return b;
}
const plain = new Map<string, Model>();
/** The same animal with about a third of the sides, for looking at from afar. */
export function far(id: KindId, look: number): Model {
  const L = kindOf(id).look, k = look % L.length, key = `${id}${k}`;
  let m = plain.get(key);
  if (!m) plain.set(key, (m = coarse(0.5, () => { const b = L[k](); bonesOf(id, b); return b.model; })));
  return m;
}
/** Everything that can be made ahead of time, a little per frame. */
export const LOOKS = KIND_IDS.flatMap((id) => kindOf(id).look.map((_, i) => [id, i] as const));

/** Is this kind outside now? */
export function out(id: KindId, night: boolean, cold: boolean) { const w = kindOf(id).in; return !(w === 'both' ? night || cold : w === 'night' ? night : w === 'cold' ? cold : w === 'frost' ? night && cold : false); }
