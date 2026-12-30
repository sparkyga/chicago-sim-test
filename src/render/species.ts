import { C } from '../world/classes';
import { shopping } from '../world/shopping';

/** Trees by species: how each is built, what it wears through the year, and where it grows. Used by grove.ts. */
export const T = { ELM: 0, MAPLE: 1, OAK: 2, LOCUST: 3, PEAR: 4, GINKGO: 5, COTTONWOOD: 6, WILLOW: 7, CRAB: 8, HAWTHORN: 9, SPRUCE: 10, PINE: 11 } as const;
export const NAMES = ['elm', 'maple', 'oak', 'honey locust', 'pear', 'ginkgo', 'cottonwood', 'willow', 'crab apple', 'hawthorn', 'spruce', 'pine'];
/** The first ten lose their leaves. */
export const BROAD = 10, KINDS = 12, VARIANTS = 2;
/** What has become of a tree: grown up, in its first years between two stakes, cut down to a stump, or gone from its pit. */
export const STATE = { GROWN: 0, YOUNG: 1, STUMP: 2, GONE: 3 } as const;
/** Forms of a kind: the variants, then the young tree and the stump. Those two have one shape for all kinds, behind the others in the table of grove.ts. */
export const FORMS = VARIANTS + 2, SHAPES = KINDS * VARIANTS + 2;
/** What is smaller than a tree. In the calendar these come after the trees. BOX stands for boxwood and yew, DAISY for all tall summer flowers,
 *  PLUME for grass in gardens, POT for whatever is planted into pots by the season, BLOOM for the flowers of the prairie. */
export const HERB = { BOX: 0, HYDRANGEA: 1, ROSE: 2, HOSTA: 3, DAISY: 4, PLUME: 5, SHRUB: 6, POT: 7, IVY: 8, CROP: 9, PRAIRIE: 10, REED: 11, BLOOM: 12, MARRAM: 13, WEED: 14, TUFT: 15, PAD: 16, BRUSH: 17, CLOVER: 18, BED: 19 } as const;
export const HERBS = 20, ROWS = KINDS + HERBS;

type V3 = [number, number, number];
/** A shape is made for a crown radius of 1 and a height of 1. Things that should keep their proportions count on this height. */
const TALL = 2.6;

interface Build {
  /** Clumps of leaves in rings: height, how many, distance from the trunk, radius, half height. The first eight are where the big limbs go. */
  rings: [number, number, number, number, number][];
  /** Where the first limbs leave the trunk, and how high the trunk goes on. */
  fork: number; lead: number;
  /** The bend of a limb: how far out and how far up it is halfway. */
  out: number; up: number;
  /** Length of the twigs, and how much they hang. */
  twig: number; hang: number;
  /** Share of the fans of twigs it has: a ginkgo is coarse and nearly empty in winter, an elm a fine net. */
  dense?: number;
}
export const BUILD: Build[] = [
  { rings: [[0.80, 5, 0.64, 0.38, 0.12], [0.89, 3, 0.26, 0.38, 0.10], [0.66, 4, 0.76, 0.27, 0.10], [0.74, 2, 0.22, 0.38, 0.13]], fork: 0.20, lead: 0.36, out: 0.24, up: 0.62, twig: 0.40, hang: 0.25 }, // elm: a vase
  { rings: [[0.57, 5, 0.54, 0.44, 0.16], [0.80, 3, 0.32, 0.44, 0.15], [0.41, 4, 0.56, 0.36, 0.11], [0.68, 2, 0.10, 0.50, 0.18]], fork: 0.25, lead: 0.78, out: 0.45, up: 0.40, twig: 0.36, hang: -0.1, dense: 0.92 }, // maple: round and dense
  { rings: [[0.53, 5, 0.64, 0.38, 0.12], [0.80, 3, 0.36, 0.42, 0.13], [0.38, 3, 0.62, 0.32, 0.09], [0.67, 3, 0.26, 0.42, 0.14]], fork: 0.22, lead: 0.60, out: 0.62, up: 0.22, twig: 0.33, hang: 0, dense: 0.85 }, // oak: spreading, crooked
  { rings: [[0.66, 5, 0.66, 0.34, 0.075], [0.87, 3, 0.32, 0.36, 0.075], [0.50, 4, 0.60, 0.30, 0.065], [0.78, 2, 0.30, 0.32, 0.075]], fork: 0.23, lead: 0.52, out: 0.40, up: 0.48, twig: 0.38, hang: 0.1, dense: 0.72 }, // honey locust: flat, airy layers
  { rings: [[0.40, 5, 0.48, 0.46, 0.17], [0.64, 3, 0.38, 0.48, 0.18], [0.84, 2, 0.12, 0.40, 0.15], [0.27, 4, 0.40, 0.38, 0.10]], fork: 0.13, lead: 0.88, out: 0.34, up: 0.55, twig: 0.34, hang: -0.4 }, // pear: a tight egg
  { rings: [[0.48, 4, 0.60, 0.34, 0.10], [0.70, 4, 0.42, 0.34, 0.11], [0.89, 2, 0.12, 0.28, 0.10], [0.33, 4, 0.50, 0.32, 0.08]], fork: 0.20, lead: 0.93, out: 0.55, up: 0.42, twig: 0.30, hang: -0.1, dense: 0.50 }, // ginkgo: upright, with arms that stick out
  { rings: [[0.62, 5, 0.58, 0.38, 0.12], [0.85, 3, 0.32, 0.38, 0.13], [0.45, 3, 0.68, 0.32, 0.09], [0.74, 3, 0.26, 0.40, 0.14]], fork: 0.28, lead: 0.72, out: 0.40, up: 0.50, twig: 0.37, hang: 0, dense: 0.72 }, // cottonwood: big and ragged
  { rings: [[0.76, 5, 0.46, 0.42, 0.15], [0.87, 2, 0.16, 0.46, 0.12], [0.43, 7, 0.70, 0.36, 0.30]], fork: 0.22, lead: 0.50, out: 0.35, up: 0.70, twig: 0.80, hang: 2.6 }, // willow: hangs to the ground
  { rings: [[0.55, 5, 0.54, 0.44, 0.20], [0.79, 3, 0.30, 0.44, 0.18], [0.42, 3, 0.60, 0.34, 0.14], [0.64, 3, 0.18, 0.44, 0.20]], fork: 0.11, lead: 0.32, out: 0.46, up: 0.44, twig: 0.40, hang: -0.1 }, // crab apple
  { rings: [[0.64, 5, 0.60, 0.40, 0.14], [0.81, 3, 0.28, 0.44, 0.14], [0.45, 4, 0.62, 0.34, 0.11], [0.70, 2, 0.20, 0.44, 0.16]], fork: 0.13, lead: 0.42, out: 0.60, up: 0.34, twig: 0.36, hang: 0.05 }, // hawthorn: layered, flat on top
  { rings: [[0.5, 14, 0, 0.1, 0.1]], fork: 0.3, lead: 0.97, out: 0.5, up: 0.5, twig: 0.1, hang: 0 }, // spruce: see tiers()
  { rings: [[0.50, 5, 0.52, 0.46, 0.085], [0.80, 3, 0.26, 0.42, 0.090], [0.36, 3, 0.56, 0.38, 0.060], [0.93, 1, 0.02, 0.30, 0.080], [0.65, 2, 0.30, 0.50, 0.095]], fork: 0.28, lead: 0.94, out: 0.50, up: 0.34, twig: 0.2, hang: 0 }, // pine: flat pads on bare limbs
];

// ------------------------------------------------------------------ what the city cuts off --
/** Lowest leaves of each kind in its unit shape. */
const LOWEST = BUILD.map((B) => Math.min(...B.rings.map((r) => r[0] - r[4])));
/** Below this share of the height the trunk is stretched a little less, so that it stays in the ground. */
export const KNEE = 0.22;
/** Where a point of the unit shape is when the crown has been lifted by `t`. The same is in the shader of grove.ts. */
export const raise = (y: number, t: number) => y + t * (1 - y) * Math.min(1, y / KNEE);
/** Half the thickness of a trunk in metres, `y` metres above its foot, as it is drawn: for lights and squirrels. */
export function trunkAt(k: number, h: number, y: number, t = 0): number {
  const B = BUILD[k], to = y / h; let u = to;
  if (t && to > 0) { let a = 0, b = to; for (let i = 0; i < 9; i++) { u = (a + b) / 2; if (raise(u, t) < to) a = u; else b = u; } }
  return Math.min(0.42, 0.1 + h * 0.018) * (u < 0.05 ? 1.5 - (0.46 * (u + 0.04)) / 0.09 : u < B.fork ? 1.04 - (0.24 * (u - 0.05)) / (B.fork - 0.05) : Math.max(0.1, 0.8 - (0.7 * (u - B.fork)) / (B.lead - B.fork)));
}
/** Where a tree stands: in a yard or a park, by a street, or on a shopping street. */
export const PLACE = { YARD: 0, STREET: 1, SHOPS: 2 } as const;
/** How far the crown of a tree is lifted, 0 to 0.48. Crews keep about 4.2 m free over a road and 2.5 m over a walk, and take more off old trees and before shops.
 *  At least half of the tree stays crown. A pear is narrow and hides little: it keeps what is over 4.1 m, or it would be a ball on a stick. */
export function trimmed(k: number, h: number, place: number, state = 0): number {
  if (k >= BROAD || state > STATE.YOUNG || h < 2.5) return 0;
  const m = state ? 2.1 : place === PLACE.SHOPS ? Math.min(6.8, Math.max(2.5, 2.8 + 0.42 * (h - 6))) : place ? Math.min(6.4, Math.max(2.4, 2.6 + 0.34 * (h - 6))) : k === T.CRAB || k === T.HAWTHORN || k === T.WILLOW ? 0 : 2.3;
  const want = Math.min(0.5, (k === T.PEAR && !state ? Math.max(Math.min(m, 4.1), 0.84 * m) : m) / h), low = state ? 0.405 : LOWEST[k];
  return want <= low ? 0 : Math.min(0.48, (want - low) / ((1 - low) * Math.min(1, low / KNEE)));
}
/** Lowest and highest leaf of a tree above its foot, as shares of its height. */
export const crownOf = (k: number, t: number, state = 0): [number, number] => (k < BROAD ? [raise(state ? 0.405 : LOWEST[k], t), 1] : [k === T.SPRUCE ? 0.08 : 0.3, 1]);
/** What a tree on a shopping street measures: up to a seventh lower than in the survey, and narrower. */
export const kept = (h: number, r: number): [number, number] => [h > 8 ? h - Math.min(0.14 * h, 0.4 * (h - 8)) : h, r > 1.4 ? r - Math.min(0.2 * r, 0.6 * (r - 1.4)) : r];

/** Vertices with everything the shader wants to know. Four texels each: place and thickness, normal and shade, the same place at the far end
 *  of the band (where the next, simpler shape takes over) and its thickness, and picture coordinates, kind and how easily
 *  the wind moves it. Leaves have no thickness: there these numbers are the way out from the middle of their clump. */
export interface Shape { v: number[]; n: number }
/** Kinds of corner. Needles have the number of their tier behind the point, two hundredths each. */
export const WOOD = 0, LEAF = 1, TWIG = 2, NEEDLE = 3;

/** One detail level: how many clumps (and whether they are round), limbs and twigs. Every species fills the same places, so that they share one index list. */
export interface Level { lobes: number; fine: boolean; /** Clumps with eight faces instead of twenty. */ plain?: boolean; trunk: [number, number]; main: [number, number, number]; second: [number, number, number]; third: number; cards: number }
export const LEVELS: Level[] = [
  { lobes: 14, fine: true, trunk: [3, 7], main: [8, 3, 4], second: [20, 2, 3], third: 40, cards: 112 },
  { lobes: 14, fine: false, trunk: [2, 5], main: [8, 2, 3], second: [20, 1, 3], third: 0, cards: 58 },
  { lobes: 7, fine: false, trunk: [1, 4], main: [5, 1, 3], second: [0, 1, 3], third: 0, cards: 18 },
  { lobes: 7, fine: false, plain: true, trunk: [1, 3], main: [0, 1, 3], second: [0, 1, 3], third: 0, cards: 0 },
];
const LAST = LEVELS.length - 1;
/** Twigs that stay for the next level grow by this much to fill in for the others. */
const GROW = [1, 1.22, 1.75, 1.75];

const dice = (seed: number) => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const mix = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const unit = (a: V3): V3 => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

// ------------------------------------------------------------------ the ball every clump is made of --
const G = (1 + Math.sqrt(5)) / 2;
const ICO: V3[] = ([[-1, G, 0], [1, G, 0], [-1, -G, 0], [1, -G, 0], [0, -1, G], [0, 1, G], [0, -1, -G], [0, 1, -G], [G, 0, -1], [G, 0, 1], [-G, 0, -1], [-G, 0, 1]] as V3[]).map(unit);
const FACES = [0, 11, 5, 0, 5, 1, 0, 1, 7, 0, 7, 10, 0, 10, 11, 1, 5, 9, 5, 11, 4, 11, 10, 2, 10, 7, 6, 7, 1, 8, 3, 9, 4, 3, 4, 2, 3, 2, 6, 3, 6, 8, 3, 8, 9, 4, 9, 5, 2, 4, 11, 6, 2, 10, 8, 6, 7, 9, 8, 1];
const MID: [number, number][] = [], FINE: number[] = [];
{
  const seen = new Map<number, number>(), mid = (a: number, b: number) => { const k = Math.min(a, b) * 16 + Math.max(a, b); let m = seen.get(k); if (m === undefined) { seen.set(k, (m = 12 + MID.length)); MID.push([a, b]); } return m; };
  for (let i = 0; i < 60; i += 3) { const [a, b, c] = [FACES[i], FACES[i + 1], FACES[i + 2]], x = mid(a, b), y = mid(b, c), z = mid(c, a); FINE.push(a, x, z, b, y, x, c, z, y, x, y, z); }
}

interface Lobe { c: V3; r: number; ry: number; s: number }
interface Limb { a: V3; m: V3; e: V3; r0: number; r1: number }

/** The plan of a tree that all its detail levels are drawn from. */
/** A young tree of any kind: a few small clumps round a thin leader. */
const YOUNG: [number, number, number, number, number][] = [[0.60, 5, 0.42, 0.34, 0.085], [0.80, 3, 0.22, 0.32, 0.085], [0.47, 4, 0.40, 0.28, 0.065], [0.70, 2, 0.14, 0.32, 0.085]];
function plan(k: number, variant: number) {
  const young = variant === VARIANTS && k < BROAD, B = young ? { ...BUILD[k], rings: YOUNG, fork: 0.36, lead: 0.92, up: 0.5, out: 0.4, twig: 0.26, hang: -0.2, dense: 0.45 } : BUILD[k], rnd = dice(k * 97 + variant * 1013 + 5), lobes: Lobe[] = [], turn = rnd() * 6.28;
  B.rings.forEach(([y, n, d, r, ry], q) => { for (let i = 0; i < n; i++) { const a = turn + q * 0.9 + ((i + (rnd() - 0.5) * 0.5) / n) * 6.2832, f = d * (0.86 + 0.24 * rnd()), g = 0.86 + 0.26 * rnd(); lobes.push({ c: [Math.cos(a) * f, y + (rnd() - 0.5) * 0.07, Math.sin(a) * f], r: Math.min(r * g, 1.12 - f), ry: ry * g, s: rnd() * 20 }); } });
  for (const l of lobes) l.c[1] = Math.min(l.c[1], 1 - l.ry);
  // The trunk sways a little on its way up.
  const top = B.lead, bow: V3 = [(rnd() - 0.5) * 0.1, 0, (rnd() - 0.5) * 0.1], stem = (y: number): V3 => { const t = Math.max(0, y) / top; return [bow[0] * t * t, y, bow[2] * t * t]; };
  const main: Limb[] = [], second: Limb[] = [], third: Limb[] = [], at = (l: Limb, t: number): V3 => mix(mix(l.a, l.m, t), mix(l.m, l.e, t), t);
  const limb = (a: V3, e: V3, r0: number, r1: number, out: number, up: number): Limb => ({ a, e, m: [a[0] + (e[0] - a[0]) * out, a[1] + (e[1] - a[1]) * up, a[2] + (e[2] - a[2]) * out], r0, r1 });
  for (let i = 0; i < 8; i++) {
    const l = lobes[i], y = Math.min(top * 0.97, B.fork + (top - B.fork) * (B.lead > 0.7 ? Math.max(0, (l.c[1] - 0.36) / 0.6) : (i % 4) / 4) + 0.02 * i / 8);
    main.push(limb(stem(y), [l.c[0], l.c[1] + l.ry * 0.35, l.c[2]], 0.56 - 0.25 * (y / Math.max(top, 0.5)), 0.13, B.out, B.up));
  }
  for (let i = 0; i < 20; i++) {
    const m = main[i % 8], t = 0.34 + 0.2 * Math.floor(i / 8) + 0.1 * rnd(), a = at(m, t), inner = lobes[8 + (i % 6)];
    let e: V3;
    if (i < 6) { // to the clump that has no limb of its own, from the nearest one
      let n = main[0]; for (const q of main) if (Math.hypot(q.e[0] - inner.c[0], q.e[2] - inner.c[2]) + 2 * Math.abs(at(q, 0.45)[1] - inner.c[1]) < Math.hypot(n.e[0] - inner.c[0], n.e[2] - inner.c[2]) + 2 * Math.abs(at(n, 0.45)[1] - inner.c[1])) n = q;
      second.push(limb(at(n, 0.42), [inner.c[0], inner.c[1] + inner.ry * 0.3, inner.c[2]], 0.24, 0.07, 0.5, 0.35));
      continue;
    }
    const d = unit([m.e[0] - m.a[0], 0, m.e[2] - m.a[2]]), s = i % 2 ? 1 : -1, l = 0.24 + 0.16 * rnd(), w = 0.5 + 0.5 * rnd();
    e = [a[0] + (d[0] * w - d[2] * s) * l, a[1] + (m.e[1] - a[1]) * (0.5 + 0.5 * rnd()) + 0.03, a[2] + (d[2] * w + d[0] * s) * l];
    second.push(limb(a, e, 0.22, 0.05, 0.5, 0.35));
  }
  for (let i = 0; i < 40; i++) {
    const p = i < 16 ? main[i % 8] : second[(i - 16) % 20], t = i < 16 ? 0.62 + 0.24 * (i > 7 ? 1 : 0) : 0.5 + 0.2 * rnd(), a = at(p, t), d = unit([p.e[0] - p.a[0], 0, p.e[2] - p.a[2]]), s = rnd() < 0.5 ? 1 : -1, l = 0.13 + 0.12 * rnd();
    third.push(limb(a, [a[0] + (d[0] * 0.8 - d[2] * s) * l, a[1] + (0.03 + 0.05 * rnd()) * (B.hang > 1 ? -1 : 1), a[2] + (d[2] * 0.8 + d[0] * s) * l], 0.085, 0.03, 0.5, 0.4));
  }
  // Two stakes beside a young tree, in the place of its last two branches: as high as a table and a half, 45 cm from it.
  if (young) for (const [i, s] of [[18, 1], [19, -1]]) second[i] = { a: [0.27 * s, -0.03, 0], m: [0.27 * s, 0.16, 0], e: [0.27 * s, 0.35, 0], r0: 0.46, r1: 0.46 };
  // Fans of twigs: at every end, and some along the way. In a mixed order, so that the first few are spread over the whole crown.
  const cards: { a: V3; d: V3; s: V3; l: number }[] = [];
  const fan = (l: Limb, t: number, k0: number) => {
    const a = at(l, t), b = at(l, Math.max(0, t - 0.25)), d0 = unit([a[0] - b[0], (a[1] - b[1]) * TALL, a[2] - b[2]]), lie = rnd() * 6.28;
    const d = unit([d0[0] + 0.5 * Math.cos(lie), d0[1] * 0.8 + 0.25 - B.hang * (0.5 + 0.5 * rnd()), d0[2] + 0.5 * Math.sin(lie)]), side = unit(cross(d, unit([rnd() - 0.5, rnd() - 0.2, rnd() - 0.5])));
    cards.push({ a, d, s: side, l: B.twig * k0 * (0.8 + 0.4 * rnd()) });
  };
  for (const l of main) { fan(l, 0.97, 1); fan(l, 0.97, 0.9); fan(l, 0.76, 0.85); fan(l, 0.58, 0.7); }
  for (const l of second) { fan(l, 0.97, 0.9); fan(l, 0.94, 0.8); fan(l, 0.62, 0.75); }
  for (let i = 0; i < 20; i++) fan(third[i * 2], 0.9, 0.7);
  const order = cards.map((c, i) => [c, (i * 0.618034) % 1] as const).sort((a, b) => a[1] - b[1]).map((q) => q[0]);
  // Pairs of clumps that become one far away.
  const left = lobes.map((_, i) => i), pairs: [number, number][] = [];
  while (left.length > 1) { const i = left.shift()!; let b = 0; left.forEach((j, q) => { const D = (n: number) => Math.hypot(lobes[n].c[0] - lobes[i].c[0], (lobes[n].c[1] - lobes[i].c[1]) * TALL, lobes[n].c[2] - lobes[i].c[2]); if (D(j) < D(left[b])) b = q; }); pairs.push([i, left.splice(b, 1)[0]]); }
  const merged = pairs.map(([i, j]): Lobe => { const a = lobes[i], b = lobes[j], c = mix(a.c, b.c, 0.5), far = Math.hypot(a.c[0] - b.c[0], a.c[2] - b.c[2]) / 2; return { c, r: Math.min((a.r + b.r) * 0.5 + far * 0.62, 1.12 - Math.hypot(c[0], c[2])), ry: (a.ry + b.ry) * 0.5 + Math.abs(a.c[1] - b.c[1]) * 0.42, s: a.s }; });
  const wood = young ? 0.36 : 1; // how thick, compared with what the height asks for
  return { B, wood, lobes, merged, pairs, stem, top, main, second, third, at, cards: order };
}

/** A point on a clump: a ball with dents, never quite round. It hardly leaves the measured crown, or it would reach into houses. */
function skin(l: Lobe, v: V3): V3 {
  const k = 1 + 0.16 * Math.sin(v[0] * 4.1 + l.s) * Math.sin(v[1] * 3.7 + l.s * 2) + 0.10 * Math.sin(v[2] * 6.3 + l.s * 3), x = l.c[0] + v[0] * l.r * k, z = l.c[2] + v[2] * l.r * k, R = Math.hypot(x, z), f = R > 0.92 ? (0.92 + 0.12 * (1 - Math.exp((0.92 - R) / 0.12))) / R : 1;
  return [x * f, l.c[1] + v[1] * l.ry * k, z * f];
}

/** The plainest clump: six corners, turned a little for each, and somewhat larger, because a body with eight faces looks smaller than a ball. */
const OCT: V3[] = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]], OCT_FACES = [0, 2, 4, 0, 5, 2, 1, 4, 2, 1, 2, 5, 0, 4, 3, 0, 3, 5, 1, 3, 4, 1, 5, 3];
const turned = (v: V3, a: number): V3 => [v[0] * Math.cos(a) + v[2] * Math.sin(a), v[1], v[2] * Math.cos(a) - v[0] * Math.sin(a)];
const corner = (l: Lobe, i: number): V3 => { const p = skin(l, turned(OCT[i], l.s)); return [l.c[0] + (p[0] - l.c[0]) * 1.14, l.c[1] + (p[1] - l.c[1]) * 1.10, l.c[2] + (p[2] - l.c[2]) * 1.14]; };
/** Where a direction meets the faces of the plainest clump. */
function onPlain(l: Lobe, d: V3): V3 { const v = turned(d, -l.s), s = Math.abs(v[0]) + Math.abs(v[1]) + Math.abs(v[2]), P = [corner(l, v[0] > 0 ? 0 : 1), corner(l, v[1] > 0 ? 2 : 3), corner(l, v[2] > 0 ? 4 : 5)]; return [0, 1, 2].map((k) => (P[0][k] * Math.abs(v[0]) + P[1][k] * Math.abs(v[1]) + P[2][k] * Math.abs(v[2])) / s) as V3; }

const plans = new Map<number, ReturnType<typeof plan>>();
const planOf = (k: number, v: number) => { let p = plans.get(k * 8 + v); if (!p) plans.set(k * 8 + v, (p = plan(k, v))); return p; };

export const variantOf = (tone: number) => Math.floor(tone * 977) % VARIANTS;
/** This shape of a spruce has lost its lowest boughs, so that one can walk under it. */
export const LIMBED = 1;
/** `n` places along the limbs of a leafy tree with the number `tone` (see `tint` in grove.ts), in its unit shape: crown radius 1, height 1. For lights and birds. */
export function boughs(k: number, tone: number, n: number, lift = 0): V3[] {
  const P = planOf(k, variantOf(tone)), L = [...P.main, ...P.second, ...P.third], len = (l: Limb) => Math.hypot(l.e[0] - l.a[0], l.e[1] - l.a[1], l.e[2] - l.a[2]), all = L.reduce((s, l) => s + len(l), 0), out: V3[] = [];
  for (const l of L) for (let i = 0, m = Math.max(1, Math.round((n * len(l)) / all)); i < m && out.length < n; i++) out.push(P.at(l, 0.12 + (0.86 * (i + 0.5)) / m));
  if (lift) for (const q of out) q[1] = raise(q[1], lift);
  return out;
}

// A clump becomes one tier of a spruce: vertex 0 of the ball is the tip, 3 its opposite, the five around each make notches and points of the rim.
const TURNED = ICO.map((v) => { const y = ICO[0], x = unit(cross(y, [0, 0, 1])), z = cross(x, y); return [v[0] * x[0] + v[1] * x[1] + v[2] * x[2], v[0] * y[0] + v[1] * y[1] + v[2] * y[2], v[0] * z[0] + v[1] * z[1] + v[2] * z[2]] as V3; });
interface Tier { c: V3; r: number; y0: number; y1: number; turn: number }
function tiers(variant: number, n: number): Tier[] {
  const rnd = dice(313 + variant * 71);
  const low = variant === LIMBED ? 0.17 : 0.05;
  return Array.from({ length: n }, (_, i) => { const t = i / n, r = (1 - t) ** 0.88 * (0.90 + 0.16 * rnd()), y0 = low + t * (0.95 - low); return { c: [(rnd() - 0.5) * 0.05, 0, (rnd() - 0.5) * 0.05], r, y0, y1: Math.min(1, y0 + 0.125 + 0.06 * (1 - t) + (n < 14 ? 0.06 : 0)), turn: rnd() * 6 }; });
}
/** Place of a vertex of the ball on a tier: how far out (0 to 1), which way, and whether it is on the under side. */
function tierAt(j: number): [number, number, boolean] {
  const one = (i: number) => { const v = TURNED[i], a = Math.atan2(v[2], v[0]); return { a, y: v[1], tip: i === 0, foot: i === 3, up: v[1] > 0 }; };
  if (j < 12) { const o = one(j); return o.tip ? [0, 0, false] : o.foot ? [0, 0, true] : [o.up ? 0.72 : 1, o.a, false]; }
  const [p, q] = MID[j - 12].map(one), a = p.tip || p.foot ? q.a : q.tip || q.foot ? p.a : Math.atan2(Math.sin(p.a) + Math.sin(q.a), Math.cos(p.a) + Math.cos(q.a));
  return p.tip || q.tip ? [0.38, a, false] : p.foot || q.foot ? [0.55, a, true] : p.up && q.up ? [0.64, a, false] : !p.up && !q.up ? [0.93, a, false] : [0.80, a, false];
}
const onTier = (t: Tier, [f, a, under]: [number, number, boolean]): V3 => [t.c[0] + Math.cos(a + t.turn) * f * t.r, under ? t.y0 + 0.02 + 0.03 * (1 - f) : t.y1 - f * (t.y1 - t.y0) - 0.045 * f ** 5 * (0.4 + t.r), t.c[2] + Math.sin(a + t.turn) * f * t.r];

/** One species in one detail level. */
export function broadleaf(k: number, variant: number, level: number): Shape {
  const L = LEVELS[level], P = planOf(k, variant), v: number[] = [], B = P.B;
  const put = (p: V3, r: number, n: V3, shade: number, q: V3, r2: number, a: number, b: number, kind: number, flex: number) => v.push(p[0], p[1], p[2], r, n[0], n[1], n[2], shade, q[0], q[1], q[2], r2, a, b, kind, flex);
  // Leaves. The shade tells how deep in the crown a point is: dark inside and below, bright on top.
  const mid = B.rings.reduce((s, r) => s + r[0] * r[1], 0) / 14;
  const leaf = (l: Lobe, d: V3, to: V3, i: number, p = skin(l, d)) => {
    const c = unit([p[0], (p[1] - mid) * TALL + 0.25, p[2]]), n = unit([d[0] * 0.62 + c[0] * 0.5, d[1] * 0.62 + c[1] * 0.5 + 0.1, d[2] * 0.62 + c[2] * 0.5]);
    const deep = Math.min(1, Math.hypot(p[0], (p[1] - mid) * TALL * 0.8, p[2]) / 0.95);
    put(p, d[0], n, Math.min(1, 0.30 + 0.42 * deep * deep + 0.28 * (d[1] * 0.5 + 0.5) + 0.14 * (p[1] - mid)), to, d[1], d[2], i, LEAF, 0.25 + 0.75 * p[1] * p[1]);
  };
  const lobes = level > 1 ? P.merged : P.lobes, stump = variant === VARIANTS + 1, none = (n: number) => { for (let i = 0; i < n; i++) put([0, 0, 0], 0, [0, 1, 0], 1, [0, 0, 0], 0, 0, 0, WOOD, 0); };
  if (stump) { // nothing but a foot with a flat top, which has 9 as its number, so that it gets the color of cut wood
    const N = broadCount(level), rows = level ? level > 1 ? [[-0.1, 2.9, 0], [1, 2.3, 1]] : [[-0.1, 2.9, 0], [1, 2.3, 9], [1, 0, 9]] : [[-0.1, 3.0, 0], [1, 2.3, 1], [1, 2.3, 9], [1, 0, 9]], side = L.trunk[1];
    none(N.wood); for (const [y, r, i] of rows) for (let q = 0; q < side; q++) { const a = (q / side) * 6.2832 + 0.3; put([0, y, 0], r, [Math.cos(a), 0, Math.sin(a)], 1, [0, y, 0], r, q / side, i, WOOD, 0); }
    none(N.all - N.wood - rows.length * side); return { v, n: v.length / 16 };
  }
  if (k === T.SPRUCE) {
    const mine = tiers(variant, level > 1 ? 7 : 14), next = level === 1 ? tiers(variant, 7) : mine;
    if (L.plain) mine.forEach((t) => OCT.forEach((d, j) => { const a = Math.atan2(d[2], d[0]), s: [number, number, boolean] = j === 2 ? [0, 0, false] : j === 3 ? [0, 0, true] : [1, a, false], p = onTier(t, s); put(p, 0, s[2] ? [0, -1, 0] : unit([Math.cos(a + t.turn) * (0.3 + s[0]), 0.55, Math.sin(a + t.turn) * (0.3 + s[0])]), s[2] ? 0.15 : 0.18 + 0.82 * s[0], p, 0, (a + t.turn) / 6.2832, s[2] ? 2 : 1 - s[0], NEEDLE, p[1] * p[1] * 0.5); }));
    else    mine.forEach((t, i) => { for (let j = 0; j < (L.fine ? 42 : 12); j++) {
      const s = tierAt(j), p = onTier(t, s), a = s[1] + t.turn, to = level === 1 ? onTier(next[i >> 1], s) : j < 12 ? p : mix(onTier(t, tierAt(MID[j - 12][0])), onTier(t, tierAt(MID[j - 12][1])), 0.5);
      put(p, 0, s[2] ? [0, -1, 0] : unit([Math.cos(a) * (0.3 + s[0]), 0.55, Math.sin(a) * (0.3 + s[0])]), s[2] ? 0.15 : 0.18 + 0.82 * Math.max(0, (s[0] - 0.45) / 0.55) ** 0.8, to, 0, a / 6.2832, s[2] ? 2 : 1 - s[0], NEEDLE + i * 0.02, p[1] * p[1] * 0.5);
    } });
  } else if (L.plain) lobes.forEach((l, i) => OCT.forEach((d, j) => { const p = corner(l, j); leaf(l, turned(d, l.s), p, i, p); }));
  else lobes.forEach((l, i) => {
    const pair = level === 1 ? P.merged[P.pairs.findIndex((q) => q.includes(i))] : null, ico = ICO.map((d) => skin(l, d));
    ICO.forEach((d, j) => leaf(l, d, pair ? skin(pair, d) : level === 2 ? onPlain(l, d) : ico[j], i));
    if (L.fine) for (const [a, b] of MID) leaf(l, unit(mix(ICO[a], ICO[b], 0.5)), mix(ico[a], ico[b], 0.5), i);
  });
  // Wood. Thickness counts in trunk radii, so that limbs stay round whatever the tree measures.
  const thick = P.wood, tube = (pts: V3[], r: number[], r2: number[], n: number, bend: number) => pts.forEach((p, i) => {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], u = unit([b[0] - a[0], (b[1] - a[1]) * TALL, b[2] - a[2]]), s = unit(Math.abs(u[1]) > 0.95 ? cross(u, [1, 0, 0]) : cross(u, [0, 1, 0])), t = cross(s, u);
    for (let q = 0; q < n; q++) { const c = Math.cos((q / n) * 6.2832 + bend), e = Math.sin((q / n) * 6.2832 + bend); put(p, r[i] * thick, [s[0] * c + t[0] * e, s[1] * c + t[1] * e, s[2] * c + t[2] * e], 1, p, r2[i] * thick, q / n, i, WOOD, i ? 0.2 * p[1] * p[1] : 0.2 * p[1] * p[1]); }
  });
  { const f = P.B.fork, low = [-0.04, Math.min(P.top, 0.6)], h = [[-0.04, 0.05, f, P.top], [-0.04, f, P.top], low, low][level], w = [[1.5, 1.04, 0.80, 0.10], [1.2, 0.80, 0.10], [1.1, 0.30], [1.1, 0.30]][level]; tube(h.map(P.stem), w, w, L.trunk[1], 0.3); }
  const limbs = (S: Limb[], [n, seg, side]: [number, number, number], stay: boolean) => { for (let i = 0; i < n; i++) { if (k === T.SPRUCE) { tube(Array.from({ length: seg + 1 }, (): V3 => [0, 0.5, 0]), Array(seg + 1).fill(0), Array(seg + 1).fill(0), side, 0); continue; } const l = S[i], t = Array.from({ length: seg + 1 }, (_, q) => q / seg), r = t.map((q) => l.r0 + (l.r1 - l.r0) * q); tube(t.map((q) => P.at(l, q)), r, stay ? r : r.map(() => 0), side, i); } };
  limbs(P.main, L.main, level > 0 || true); limbs(P.second, L.second, level === 0); limbs(P.third, [L.third, 1, 3], false);
  // Twigs
  const next = LEVELS[Math.min(LAST, level + 1)].cards, g0 = GROW[level], g1 = GROW[Math.min(LAST, level + 1)];
  for (let i = 0; i < L.cards; i++) {
    const c = P.cards[i], n = unit([c.a[0] + c.d[0] * 0.5, 0.7 + (c.a[1] - mid), c.a[2] + c.d[2] * 0.5]), w = 0.46, q = (a: number, b: number, g: number): V3 => [c.a[0] + (c.d[0] * b + c.s[0] * a * w * 2) * c.l * g, c.a[1] + ((c.d[1] * b + c.s[1] * a * w * 2) * c.l * g) / TALL, c.a[2] + (c.d[2] * b + c.s[2] * a * w * 2) * c.l * g];
    const F = [[-0.5, -0.04], [0.5, -0.04], [0.5, 1], [-0.5, 1]] as const, most = k === T.WILLOW ? 1.20 : 1.10;
    /** Twigs stay within the measured crown, or they would reach into houses. */
    const held = (g: number) => { const P4 = F.map(([a, b]) => q(a, b, g)), f = Math.min(1, most / Math.max(...P4.map((p) => Math.hypot(p[0], p[2])))); return P4.map((p): V3 => [p[0] * f, p[1], p[2] * f]); }, now = held(g0), then = held(g1);
    const has = ((i * 0.7548777) % 1) < (B.dense ?? 1); // the others have no size
    F.forEach(([a, b], e) => { const p = has ? now[e] : c.a; if (!has) then[e] = c.a; put(p, 0, n, 0.62 + 0.38 * Math.min(1, Math.hypot(c.a[0], c.a[2]) + Math.max(0, c.a[1] - mid)), i < next ? then[e] : c.a, 0, a + 0.5, b, TWIG, 0.3 + 0.9 * p[1] * p[1]); });
  }
  return { v, n: v.length / 16 };
}
/** Corners of a level: those of the clumps, and all. */
function broadCount(level: number) {
  const L = LEVELS[level], wood = L.lobes * (L.fine ? 42 : L.plain ? 6 : 12), of = ([n, seg, side]: readonly number[]) => n * (seg + 1) * side;
  return { wood, all: wood + of([1, ...L.trunk]) + of(L.main) + of(L.second) + of([L.third, 1, 3]) + L.cards * 4 };
}
/** Triangles of a level, the same for every species: clumps first, then trunk and limbs from thick to thin, then twigs. */
export function broadIndex(level: number) {
  const L = LEVELS[level], idx: number[] = [], F = L.fine ? FINE : L.plain ? OCT_FACES : FACES, per = L.fine ? 42 : L.plain ? 6 : 12;
  let o = 0;
  for (let i = 0; i < L.lobes; i++, o += per) for (const f of F) idx.push(o + f);
  const wood = idx.length, tube = (seg: number, n: number) => { for (let s = 0; s < seg; s++) for (let q = 0; q < n; q++) { const a = o + s * n + q, b = o + s * n + ((q + 1) % n); idx.push(a, b + n, b, a, a + n, b + n); } o += (seg + 1) * n; };
  tube(...L.trunk); for (let i = 0; i < L.main[0]; i++) tube(L.main[1], L.main[2]);
  const thin = idx.length;
  for (let i = 0; i < L.second[0]; i++) tube(L.second[1], L.second[2]);
  const finest = idx.length;
  for (let i = 0; i < L.third; i++) tube(1, 3);
  const twigs = idx.length;
  for (let i = 0; i < L.cards; i++, o += 4) idx.push(o, o + 1, o + 2, o, o + 2, o + 3);
  return { idx, n: o, wood, thin, finest, twigs };
}

// ------------------------------------------------------------------------- through the year --
/** Leaves by day of the year: colour (sRGB) and how full the crown is, 0 to 1. `bits` is what clings to the twigs when the crown is
 *  open: buds, last leaves, small fruit. Days between two entries are mixed. */
type Year = [day: number, leaf: number, full: number, bits: number, much: number][];
const YEARS: Year[] = [
  [[0, 0x7a6a44, 0, 0x6b4a34, 0], [92, 0xabc25f, 0, 0x7d4a3a, 0.35], [112, 0xa6c86a, 0.25, 0xa6c86a, 0.6], [135, 0x97bf6e, 1, 0x97bf6e, 0.3], [190, 0x79b54c, 1, 0x79b54c, 0], [262, 0x8ebb58, 1, 0x96bb58, 0], [290, 0xd8b040, 0.95, 0xd8b040, 0.4], [308, 0xc99a3a, 0.3, 0xb08a3a, 0.5], [322, 0x9a7a3a, 0, 0x8a6a3a, 0.08], [345, 0x7a6a44, 0, 0x6b4a34, 0]], // elm: yellow
  [[0, 0x8a3a2a, 0, 0x7a3a30, 0], [84, 0xb04a3a, 0, 0xa83a34, 0.55], [108, 0xc0a050, 0.15, 0xb85040, 0.6], [130, 0x9dc46e, 1, 0x9dc46e, 0.3], [190, 0x71ab49, 1, 0x71ab49, 0], [258, 0x82b54c, 1, 0x90b54c, 0], [280, 0xcf7034, 1, 0xcf7034, 0.4], [296, 0xc4502f, 0.9, 0xc4502f, 0.5], [312, 0xb0402a, 0.2, 0x9a3f2a, 0.4], [324, 0x8a3a2a, 0, 0x7a3a30, 0.04], [345, 0x8a3a2a, 0, 0x7a3a30, 0]], // maple: orange to red
  [[0, 0xa07848, 0, 0x8a6844, 0.20], [95, 0xa07848, 0, 0x8a6844, 0.10], [118, 0xafc563, 0.2, 0xb8b060, 0.5], [142, 0x9cc16f, 1, 0x9cc16f, 0.3], [190, 0x669c43, 1, 0x669c43, 0], [275, 0x82ab49, 1, 0x8a8040, 0], [300, 0xa8602f, 1, 0xa8602f, 0.6], [320, 0x9a6a3c, 0.5, 0x9a6a3c, 0.8], [338, 0xa07848, 0, 0x8a6844, 0.24]], // oak: russet, and keeps some leaves all winter
  [[0, 0x7a6840, 0, 0x4a3426, 0], [118, 0xa9c86a, 0, 0xabc25f, 0.3], [138, 0xa1c86a, 0.85, 0xa1c86a, 0.4], [158, 0xa1c86a, 1, 0xa1c86a, 0.1], [190, 0x9cc56d, 1, 0x9cc56d, 0], [262, 0xa6c86a, 1, 0xa6c86a, 0], [282, 0xecc53e, 0.95, 0xecc53e, 0.5], [298, 0xdcae38, 0.25, 0xc8a038, 0.5], [312, 0xb08a3a, 0, 0x4a3426, 0.14], [340, 0x7a6840, 0, 0x4a3426, 0.01]], // honey locust: light green, early gold, long pods
  [[0, 0x7a3a2a, 0, 0x6a4030, 0], [96, 0xf4f1ea, 0.1, 0xf4f1ea, 0.8], [106, 0xf7f4ee, 0.95, 0xf7f4ee, 1], [118, 0xa2c66c, 0.9, 0xa6c86a, 0.5], [130, 0x8bbe5f, 1, 0x8bbe5f, 0], [190, 0x68a248, 1, 0x68a248, 0], [288, 0x71a248, 1, 0x7a5a38, 0], [306, 0x9c3a34, 1, 0x9c3a34, 0.5], [322, 0x8a2c34, 0.8, 0x8a2c34, 0.6], [340, 0x7a3a2a, 0.1, 0x7a3a2a, 0.35], [352, 0x7a3a2a, 0, 0x6a4030, 0]], // pear: white in April, the last to turn
  [[0, 0xb0a050, 0, 0x6a5a40, 0], [112, 0xa3c86a, 0.1, 0xa3c86a, 0.4], [135, 0x9cc56d, 1, 0x9cc56d, 0.2], [190, 0x98c26e, 1, 0x98c26e, 0], [285, 0xa5c86a, 1, 0xa5c86a, 0], [304, 0xf4cf3a, 1, 0xf4cf3a, 0.4], [314, 0xf2c838, 0.9, 0xf2c838, 0.4], [318, 0xe8bc38, 0.05, 0xe0b438, 0.2], [326, 0xb0a050, 0, 0x6a5a40, 0]], // ginkgo: all gold, then all down at once
  [[0, 0x8a7a40, 0, 0x6a5a40, 0], [108, 0xbec652, 0.05, 0xa87a50, 0.5], [130, 0xa0c76b, 0.9, 0xa0c76b, 0.4], [150, 0x92bd6a, 1, 0xf0eee6, 0.3], [190, 0x85b75d, 1, 0x85b75d, 0], [270, 0xa8c66a, 1, 0xa8c66a, 0], [288, 0xe0b83c, 0.85, 0xe0b83c, 0.5], [306, 0xc09838, 0.15, 0xb08a38, 0.4], [318, 0x8a7a40, 0, 0x6a5a40, 0.03]], // cottonwood
  [[0, 0xb8a848, 0, 0xb8a848, 0.12], [80, 0xc7d23e, 0, 0xc9d345, 0.45], [98, 0xa7c86a, 0.5, 0xa7c86a, 0.8], [118, 0xa2c86a, 1, 0xa2c86a, 0.4], [190, 0x9dc36f, 1, 0x9dc36f, 0.2], [300, 0xa3bc4b, 1, 0xa3bc4b, 0.3], [322, 0xd0b840, 0.7, 0xd0b840, 0.5], [338, 0xc0a840, 0.05, 0xb8a848, 0.35], [350, 0xb8a848, 0, 0xb8a848, 0.12]], // willow: first out, last down
  [[0, 0x6a3a30, 0, 0x9a3028, 0.15], [70, 0x6a3a30, 0, 0x7a3028, 0.05], [108, 0xe8a0b4, 0.1, 0xc85070, 0.7], [122, 0xf0b4c6, 1, 0xf0a8c0, 1], [134, 0xd8a8b0, 0.9, 0xe8b8c4, 0.6], [146, 0x88b364, 1, 0x88b364, 0], [190, 0x75aa52, 1, 0x75aa52, 0], [270, 0x91b354, 1, 0xb84030, 0.3], [292, 0xc89038, 0.8, 0xb83028, 0.5], [310, 0xa07038, 0.1, 0xb83028, 0.55], [330, 0x6a3a30, 0, 0xa83028, 0.30], [352, 0x6a3a30, 0, 0x9a3028, 0.17]], // crab apple: pink in May, red fruit into winter
  [[0, 0x6a5038, 0, 0x983828, 0.10], [70, 0x6a5038, 0, 0x7a3828, 0.05], [118, 0xa6c86a, 0.3, 0xa6c86a, 0.5], [134, 0xa2bf73, 1, 0xf4f2ea, 0.6], [150, 0x9dbd75, 1, 0x94bc68, 0.2], [164, 0x89b95f, 1, 0x89b95f, 0], [190, 0x73ad4c, 1, 0x73ad4c, 0], [275, 0x8f9630, 1, 0xb84030, 0.2], [294, 0xd08030, 0.85, 0xc03828, 0.4], [310, 0xb06030, 0.1, 0xb03828, 0.4], [330, 0x6a5038, 0, 0xa83828, 0.24], [352, 0x6a5038, 0, 0x983828, 0.12]], // hawthorn: white in late May
  [[0, 0x45714c, 1, 0, 0], [135, 0x588a5a, 1, 0, 0], [160, 0x74a070, 1, 0, 0], [220, 0x4e8052, 1, 0, 0]], // spruce, with light new shoots
  [[0, 0x4a6a4a, 1, 0, 0], [150, 0x668a56, 1, 0, 0], [220, 0x54764c, 1, 0, 0]], // pine
  // Smaller things. Here `full` is how far a plant has grown, and `bits` are its flowers.
  [[0, 0x5f7446, 1, 0, 0], [95, 0x647a45, 1, 0, 0], [130, 0x86ab55, 1, 0, 0], [175, 0x6b9447, 1, 0, 0], [320, 0x657f48, 1, 0, 0]], // boxwood, yew
  [[0, 0x7a5a40, 0, 0xa88a68, 0.75], [88, 0x7a5a40, 0, 0x9a7a58, 0.5], [104, 0x9cc066, 0.1, 0x9cc066, 0], [135, 0x86b055, 1, 0xa8c878, 0], [172, 0x78a54e, 1, 0xc8dca0, 0.5], [186, 0x78a54e, 1, 0xf2f0e4, 1], [240, 0x7aa450, 1, 0xf0e4d8, 1], [268, 0x88a24e, 1, 0xe2b8b4, 1], [300, 0xa89048, 0.8, 0xc49a80, 0.95], [318, 0x8a6a40, 0.1, 0xb8936c, 0.85], [328, 0x7a5a40, 0, 0xae8e6a, 0.8]], // hydrangea: white, then rosy, then dry heads all winter
  [[0, 0x6a4a3a, 0, 0xa03a28, 0.10], [100, 0x8a5a40, 0.1, 0x8a5a40, 0], [130, 0x7da353, 1, 0x7da353, 0], [150, 0x6f9c4c, 1, 0xd84a5c, 0.6], [165, 0x6f9c4c, 1, 0xd84a5c, 1], [215, 0x6c964a, 1, 0xd84a5c, 0.5], [285, 0x7c9048, 1, 0xd05060, 0.45], [312, 0x8a7a48, 0.6, 0xb04a40, 0.2], [335, 0x6a4a3a, 0, 0xa03a28, 0.12]], // rose
  [[0, 0x8a7a50, 0, 0, 0], [112, 0x9cc46a, 0, 0x9cc46a, 0], [138, 0x92bd68, 1, 0x92bd68, 0], [180, 0x84b060, 1, 0xc8b4e0, 0.2], [205, 0x84b060, 1, 0xc4b0dc, 0.8], [232, 0x8cb060, 1, 0xb8a4c8, 0], [285, 0xc8b858, 0.9, 0, 0], [305, 0xb09a58, 0.35, 0, 0], [318, 0x8a7a50, 0, 0, 0]], // hosta: gone in winter
  [[0, 0x7a6448, 0, 0x5a4634, 0.7], [84, 0x7a6448, 0, 0x5a4634, 0.5], [92, 0x8a9a54, 0, 0, 0], [140, 0x86ae58, 0.55, 0, 0], [176, 0x7ca452, 1, 0xf0b838, 0.35], [196, 0x7ca452, 1, 0xf0b030, 1], [245, 0x86a452, 1, 0xe8a030, 0.8], [282, 0x9a9450, 1, 0x8a6a3c, 0.8], [312, 0x7a6448, 0.4, 0x5a4634, 0.75], [335, 0x7a6448, 0, 0x5a4634, 0.75]], // tall summer flowers, their dark heads left standing for the birds
  [[0, 0xc4ac7c, 0.92, 0xd8c8a0, 0.8], [76, 0xbca474, 0.85, 0xd0c098, 0.5], [84, 0x9aa858, 0, 0, 0], [135, 0x8fb55e, 0.6, 0, 0], [185, 0x88ae5a, 1, 0, 0], [240, 0x98ae60, 1, 0xd8b8a0, 0.8], [290, 0xc0a868, 1, 0xe0cca4, 1], [330, 0xc4ac7c, 0.96, 0xd8c8a0, 0.9]], // garden grass: tan and upright until March
  [[0, 0x7a5a48, 0, 0xa03028, 0.12], [92, 0xa0b868, 0, 0xe8c840, 0.15], [112, 0x98bc64, 0.35, 0xc8a0d8, 0.4], [128, 0x8cb45c, 1, 0xc4a0d4, 0.7], [142, 0x80a854, 1, 0xc8b0d0, 0], [262, 0x7ea04e, 1, 0, 0], [284, 0xb84a34, 1, 0xa03028, 0.2], [300, 0xc03c30, 0.9, 0xa83028, 0.3], [314, 0x9a4030, 0.1, 0xa83028, 0.3], [322, 0x7a5a48, 0, 0xa03028, 0.2]], // lilac, burning bush and the like
  [[0, 0x4f7048, 1, 0xb03028, 0.35], [68, 0x4f7048, 0.9, 0xb03028, 0.2], [78, 0x8ab060, 0.4, 0, 0], [100, 0x86ae5c, 0.8, 0xf0c840, 0.9], [118, 0x86ae5c, 1, 0xe05058, 1], [136, 0x86ae5c, 0.8, 0xe88098, 0.5], [150, 0x7aa854, 1, 0xe070a0, 0.8], [250, 0x7aa854, 1, 0xe070a0, 0.9], [264, 0x8a9a50, 1, 0xe08a30, 0.8], [272, 0x7f9450, 1, 0xd87828, 1], [310, 0x8a8a50, 0.9, 0xb86a30, 0.8], [325, 0x4f7048, 0.9, 0xb03028, 0.35]], // pots: bulbs, petunias, mums, evergreen boughs with berries
  [[0, 0x586c40, 1, 0, 0], [100, 0x5c7442, 1, 0, 0], [135, 0x7ea050, 1, 0, 0], [200, 0x688c48, 1, 0, 0], [310, 0x647c44, 1, 0, 0]], // ivy, pachysandra
  [[0, 0x8a7450, 0, 0, 0], [118, 0x98c068, 0, 0, 0], [150, 0x8cb85c, 0.45, 0, 0], [190, 0x78a850, 1, 0xd84830, 0.3], [230, 0x7aa450, 1, 0xd84030, 0.9], [280, 0x98a050, 1, 0xd86a28, 0.7], [300, 0x9a8a50, 0.6, 0xb06030, 0.3], [318, 0x8a7450, 0.25, 0, 0], [330, 0x8a7450, 0, 0, 0]], // vegetables
  [[0, 0xb89c74, 0.80, 0xc8b088, 0.5], [84, 0xb09470, 0.62, 0xc0a880, 0.3], [96, 0x9a9a58, 0.12, 0, 0], [130, 0x90b05c, 0.40, 0, 0], [180, 0x90ae5e, 0.85, 0xa8a868, 0.3], [235, 0xa0a860, 1, 0xb09070, 1], [275, 0xb48c5c, 1, 0xb88c68, 1], [310, 0xb8946a, 0.95, 0xc0a07c, 0.8], [345, 0xb89c74, 0.85, 0xc8b088, 0.6]], // bluestem and its kin
  [[0, 0xbca47c, 0.95, 0x8a6a48, 0.7], [90, 0xb49c74, 0.80, 0x9a7a58, 0.4], [104, 0x9aa85c, 0.30, 0, 0], [150, 0x84aa58, 0.90, 0, 0], [195, 0x80a454, 1, 0x7a5230, 1], [270, 0xa0a45c, 1, 0x7a5230, 1], [305, 0xbca474, 1, 0x7a5434, 0.95], [340, 0xbca47c, 0.96, 0x86643f, 0.8]], // reeds and cattails
  [[0, 0x7a6448, 0.4, 0x5a4634, 0.5], [96, 0x8a9a54, 0, 0, 0], [138, 0x86a858, 0.4, 0xc8a0d8, 0.2], [170, 0x80a454, 0.85, 0xe0a0c4, 0.7], [195, 0x80a454, 1, 0xd080b8, 1], [225, 0x88a454, 1, 0xf0c040, 1], [262, 0x98a054, 1, 0xa878c8, 0.9], [288, 0x9a8a58, 0.9, 0x8a6a48, 0.7], [320, 0x7a6448, 0.6, 0x5a4634, 0.6]], // flowers of the prairie: pink, gold, violet
  [[0, 0xc8b484, 0.9, 0, 0], [95, 0xbcac7c, 0.8, 0, 0], [140, 0xa4b878, 0.9, 0, 0], [200, 0xa0b478, 1, 0xd0bc8c, 0.5], [280, 0xb8b078, 1, 0xd4c090, 0.9], [330, 0xc8b484, 0.95, 0xd0bc8c, 0.4]], // beach grass
  [[0, 0x9a8460, 0.5, 0x8a7050, 0.4], [92, 0x90a85c, 0.1, 0, 0], [128, 0x86b058, 0.6, 0xf0c830, 0.7], [170, 0x80a854, 1, 0xe8e4d8, 0.4], [250, 0x8ca654, 1, 0xd8c890, 0.5], [300, 0xa89858, 0.9, 0x9a8058, 0.6], [335, 0x9a8460, 0.6, 0x8a7050, 0.5]], // weeds
  [[0, 0xa09a6c, 0.85, 0, 0], [92, 0x9aa062, 0.7, 0, 0], [115, 0x8cb45c, 0.8, 0, 0], [140, 0x84b85a, 1, 0, 0], [250, 0x92b262, 1, 0, 0], [308, 0x94aa62, 1, 0, 0], [335, 0xa09a6c, 0.9, 0, 0]], // a tuft of lawn
  [[0, 0x8a7a50, 0, 0, 0], [120, 0x9a7a50, 0, 0, 0], [145, 0x86a858, 0.8, 0, 0], [170, 0x74a054, 1, 0xf4f0ec, 0.3], [215, 0x74a054, 1, 0xf4f0ec, 0.45], [262, 0x8a9a50, 1, 0xf4e4e8, 0.1], [292, 0xa89048, 0.7, 0, 0], [312, 0x8a7a50, 0, 0, 0]], // water lilies
  [[0, 0x7a5a48, 0, 0x8a4a34, 0.10], [96, 0x9ab864, 0, 0xa0c068, 0.35], [118, 0x90b85c, 0.8, 0x90b85c, 0.3], [150, 0x7ea852, 1, 0x7ea852, 0], [275, 0x86a050, 1, 0x86a050, 0], [300, 0xb09a48, 0.8, 0xb09a48, 0.3], [322, 0x9a8a48, 0.15, 0x8a4a34, 0.25], [334, 0x7a5a48, 0, 0x8a4a34, 0.14]], // undergrowth: first green in spring and last in fall
  [[0, 0x857a58, 0.12, 0, 0], [96, 0x7ea858, 0.6, 0, 0], [140, 0x74a852, 1, 0xf0ece4, 0.8], [185, 0x74a852, 1, 0xf0ece4, 0.55], [262, 0x7aa854, 1, 0xf0ece4, 0.15], [310, 0x86a05a, 0.8, 0, 0], [338, 0x857a58, 0.2, 0, 0]], // clover
  [[0, 0x7a6448, 0, 0, 0], [92, 0x86a858, 0.1, 0, 0], [108, 0x7ea456, 0.8, 0xe04a54, 0.6], [122, 0x7ea456, 1, 0xe8505a, 1], [138, 0x8aa858, 0.7, 0xf0a848, 0.3], [152, 0x78a452, 0.5, 0xe070a0, 0.4], [182, 0x74a050, 1, 0xe070a0, 1], [262, 0x7c9c50, 1, 0xe08a30, 0.9], [300, 0x8a8a50, 0.9, 0xc87028, 0.8], [318, 0x8a7448, 0.4, 0x7a5a3a, 0.5], [332, 0x7a6448, 0.08, 0, 0], [340, 0x7a6448, 0, 0, 0]], // flower beds: tulips, summer flowers, mums, bare soil
];
const rgb = (h: number) => [(h >> 16) & 255, (h >> 8) & 255, h & 255];
/** What species `k` wears on a day: [r, g, b, full, r, g, b, bits], each 0 to 255. */
export function wears(k: number, day: number): number[] {
  const Y = YEARS[k], n = Y.length;
  let i = n - 1;
  while (i > 0 && Y[i][0] > day) i--;
  const a = Y[i], b = Y[(i + 1) % n], end = i + 1 < n ? b[0] : 366, from = !a[2] && day < 150 ? Math.max(a[0], end - 16) : a[0], t = Math.min(1, Math.max(0, (day - from) / Math.max(1, end - from))); // nothing stirs until two weeks before the first leaves
  const m = (p: number[], q: number[]) => p.map((v, j) => v + (q[j] - v) * t);
  return [...m(rgb(a[1]), rgb(b[1])), (a[2] + (b[2] - a[2]) * t) * 255, ...m(rgb(a[3]), rgb(b[3])), (a[4] + (b[4] - a[4]) * t) * 255];
}
/** Days that two trees of a kind can be apart. */
export const SPREAD = 11;
/** The whole year as a picture: a column for every two days, two rows per species, trees first. */
export const CAL = 183;
export function calendar() {
  const d = new Uint8Array(CAL * ROWS * 2 * 4);
  for (let k = 0; k < ROWS; k++) for (let x = 0; x < CAL; x++) { const w = wears(k, x * 2 + 1); d.set(w.slice(0, 4).map(Math.round), (k * 2 * CAL + x) * 4); d.set(w.slice(4).map(Math.round), ((k * 2 + 1) * CAL + x) * 4); }
  return d;
}

// -------------------------------------------------------------------------------- twigs --
/** A fan of twigs as a picture, growing up from the middle of the lower edge: how much twig covers a point (red), small leaves or buds
 *  along it (green), fruit (blue) and the upper side, where snow stays (alpha). */
export const FAN = 256;
export function twigs() {
  const N = FAN, d = new Uint8Array(N * N * 4), rnd = dice(41), max = (i: number, v: number) => { if (v > d[i]) d[i] = v; };
  const dot = (x: number, y: number, r: number, ch: number, squash = 1, a = 0) => { const c = Math.cos(a), s = Math.sin(a), R = Math.ceil(r + 2); for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) { const u = i * c + j * s, w = (-i * s + j * c) / squash, X = Math.round(x) + i, Y = Math.round(y) + j; if (X < 1 || Y < 0 || X >= N - 1 || Y >= N - 1) continue; max((Y * N + X) * 4 + ch, 255 * Math.min(1, Math.max(0, r - Math.hypot(u, w) + 0.6))); } };
  const line = (x: number, y: number, a: number, l: number, w: number, depth: number) => {
    const n = Math.ceil(l), bend = (rnd() - 0.5) * 0.7;
    let px = x, py = y, b = a;
    const kids = depth ? 4 + Math.floor(rnd() * 3) : 0, at = Array.from({ length: kids }, (_, i) => Math.floor(n * (0.22 + (0.72 * (i + rnd() * 0.6)) / kids)));
    for (let i = 0; i <= n; i++) {
      const r = w * (1 - 0.6 * (i / n)), R = Math.ceil(r + 1.5);
      for (let j = -R; j <= R; j++) for (let q = -R; q <= R; q++) {
        const X = Math.round(px) + q, Y = Math.round(py) + j; if (X < 1 || Y < 0 || X >= N - 1 || Y >= N - 1) continue;
        const v = 255 * Math.min(1, Math.max(0, r + 0.5 - Math.hypot(X - px, Y - py))), o = (Y * N + X) * 4;
        max(o, v); if (Y > py + r * 0.1) max(o + 3, v);
      }
      const k = at.indexOf(i);
      if (k >= 0) line(px, py, b + (k % 2 ? 1 : -1) * (0.45 + 0.5 * rnd()), l * (0.32 + 0.3 * rnd()) * (1 - 0.35 * (i / n)), Math.max(0.55, w * 0.62), depth - 1);
      if (depth < 2 && i % 9 === 4 && rnd() < 0.75) dot(px + (rnd() - 0.5) * 7, py + (rnd() - 0.5) * 7, 3.2 + 1.8 * rnd(), 1, 0.55, rnd() * 3);
      if (!depth && i > n - 2 && rnd() < 0.55) dot(px, py, 2.6, 2);
      b += (bend / n); px += Math.sin(b); py += Math.cos(b);
    }
  };
  line(N / 2, 0, 0, N * 0.86, 2.9, 3);
  line(N / 2, 0, -0.42, N * 0.80, 2.2, 3); line(N / 2, 0, 0.45, N * 0.76, 2.2, 3);
  return d;
}

// -------------------------------------------------------------------------- where they grow --
const hash = (a: number, b: number) => { let n = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263)) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
const pick = (list: [number, number][], h: number) => { let s = 0; for (const [, w] of list) s += w; h *= s; for (const [k, w] of list) if ((h -= w) < 0) return k; return list[0][0]; };
const STREET: [number, number][] = [[T.LOCUST, 26], [T.MAPLE, 24], [T.ELM, 17], [T.PEAR, 11], [T.GINKGO, 9], [T.OAK, 6], [T.COTTONWOOD, 2], [T.HAWTHORN, 2], [T.CRAB, 3]];
/** Before shops: small leaves and light shade, or narrow crowns. */
const SHOPS: [number, number][] = [[T.LOCUST, 48], [T.GINKGO, 20], [T.PEAR, 18], [T.ELM, 9], [T.MAPLE, 5]];
const PARK: [number, number][] = [[T.ELM, 22], [T.OAK, 24], [T.MAPLE, 18], [T.LOCUST, 9], [T.COTTONWOOD, 8], [T.GINKGO, 3], [T.CRAB, 5], [T.HAWTHORN, 6]];
const YARD: [number, number][] = [[T.MAPLE, 30], [T.LOCUST, 14], [T.ELM, 14], [T.COTTONWOOD, 9], [T.CRAB, 10], [T.PEAR, 8], [T.OAK, 8], [T.HAWTHORN, 4]];
const WATER = new Set<number>([C.LAKE, C.POND, C.RIVER]), ROAD = new Set<number>([C.STREET, C.PAINT_WHITE, C.PAINT_YELLOW, C.PAINT_GREEN]), WALK = new Set<number>([C.SIDEWALK]), PARKLAND = new Set<number>([C.GRASS, C.MEADOW, C.WOODS, C.TRAIL, C.PATH, C.SAND, C.PITCH]);
const HARD = new Set<number>([C.PAVED, C.PLAZA, C.PARKING, C.SERVICE, C.SIDEWALK]), FAST = new Set<number>([C.HIGHWAY, C.WALL]);
/** Where somebody walks or drives: no skirt of a fir lies on it. */
const WAYS = new Set<number>([C.PATH, C.TRAIL, C.STEPS, C.PAVED, C.PLAZA, C.ALLEY, C.SERVICE, C.PARKING, C.BOARDWALK]);
const RING = Array.from({ length: 8 }, (_, i) => [Math.cos(i * 0.785), Math.sin(i * 0.785)]);

/** So many cells of the 2 m map around a block have a say in what a tree in it is: nobody looks farther than 17 metres. */
export const EDGE = 9;
/** Three numbers of its own for every tree, from 0 to 1. The distant list keeps places to 2 cm and the detailed one to 4 mm, so only the square
 *  of 4 m counts, together with the measures of the tree, which both know exactly. Few trees stand on whole metres, so the lines run there. */
export function own(x: number, z: number, h: number, r: number): [number, number, number] {
  const a = Math.round(h * 5) * 331 + Math.floor(x / 4), b = Math.round(r * 20) * 197 + Math.floor(z / 4);
  return [hash(a, b), hash(b + 77, a), hash(a + 5003, b - 911)];
}

/** The species of the tree at a spot. The map knows sizes but no species, so this follows from place and shape. The same answer comes for the
 *  detailed tree and for its distant stand-in, because both ask the 2 m map that is always there. */
export const speciesAt = (x: number, z: number, h: number, r: number, cls: (x: number, z: number) => number) => treeAt(x, z, h, r, cls) & 15;
/** The same with its place (see PLACE) times 16. */
export function treeAt(x: number, z: number, h: number, r: number, cls: (x: number, z: number) => number): number {
  const shops = shopping(x, z), road = shops || by(ROAD, x, z, cls);
  return sort(x, z, h, r, cls, road, shops) + 16 * (shops ? PLACE.SHOPS : road ? PLACE.STREET : PLACE.YARD);
}
const by = (S: Set<number>, x: number, z: number, cls: (x: number, z: number) => number) => { x = Math.floor(x) + 0.5; z = Math.floor(z) + 0.5; return RING.some(([c, s]) => S.has(cls(x + c * 3, z + s * 3)) || S.has(cls(x + c * 6, z + s * 6))); };
/** Is there a road within six metres? For the workers, which know their own chunk only. */
export const roadside = (x: number, z: number, cls: (x: number, z: number) => number) => by(ROAD, x, z, cls);
function sort(x: number, z: number, h: number, r: number, cls: (x: number, z: number) => number, road: boolean, shops: boolean): number {
  h = Math.round(h * 5) / 5; r = Math.round(r * 20) / 20;
  const [p, q] = own(x, z, h, r), slim = h / (2 * r); x = Math.floor(x) + 0.5; z = Math.floor(z) + 0.5; const here = cls(x, z);
  const around = (d: number, S: Set<number>) => { let n = 0; for (const [c, s] of RING) if (S.has(cls(x + c * d, z + s * d))) n++; return n; };
  const wet = around(9, WATER) + around(16, WATER), park = (PARKLAND.has(here) ? 4 : 0) + around(10, PARKLAND);
  if (wet > 2 && !road) { if (h < 16 && slim < 1.35 && p < 0.55) return T.WILLOW; if (p > 0.55) return T.COTTONWOOD; }
  // Firs belong into parks and back yards: not on paving, not beside a ramp, not before the front of a house.
  if (h > 5 && !road && slim > 1.25 && slim < 3 && r < 4.6 && q < (park > 6 ? 0.30 : 0.24) && !HARD.has(here) && !around(5, WALK) && !around(2.5, WALK) && !around(Math.min(r, 3.5) + 0.5, WAYS) && !around(1.4, WAYS) && !around(4, FAST) && !around(8, FAST) && (park > 6 || !around(9, ROAD) && !around(12, ROAD))) // their skirts would cover the walk to a door
    return h > 9 && p < 0.35 ? T.PINE : T.SPRUCE;
  if (h < 6.5 && r > 1.2 && !road && p < 0.72) return q < 0.62 ? T.CRAB : T.HAWTHORN;
  if (road) {
    if (slim > 1.7 && q < 0.6) return p < 0.55 ? T.PEAR : T.GINKGO;
    // Whole blocks were planted at one time, mostly with one kind. Later replacements are mixed.
    const block = hash(Math.floor((x + z * 0.13) / 118) + 900, Math.floor((z - x * 0.13) / 104) - 300), kind = pick(shops ? SHOPS : STREET, q < 0.68 ? block : p);
    return kind === T.PEAR && r > 5 ? (shops ? T.LOCUST : T.MAPLE) : kind === T.CRAB && h > 8 ? T.LOCUST : kind;
  }
  if (slim > 2.6) return p < 0.6 ? T.GINKGO : T.PEAR; // slim and upright
  if (h < 4) return p < 0.5 ? T.CRAB : T.HAWTHORN;
  const kind = pick(park > 5 ? PARK : YARD, p);
  return (kind === T.CRAB || kind === T.HAWTHORN) && h > 9 ? (q < 0.5 ? T.OAK : T.MAPLE) : kind;
}
