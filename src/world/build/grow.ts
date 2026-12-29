import type { FacadeGeo } from './facades';
import type { Pack } from '../format';
import { loadPack } from '../format';
import type { Clearing, NearJob } from '../worker';
import { buildCover, soil } from './cover';
import { buildDrift, type DriftGeo } from './drift';
import type { GroundGeo, HeightGrid, Laid } from './ground';
import type { Paths } from './leads';
import type { Instances } from './plants';
import type { PlotGeo } from './plot';
import type { Posts } from './props';
import { withHouses } from './plan';
import { buildSprigs, type SprigGeo } from './sprigs';
import { fencesOf, madeIn, type Fence } from './fences';
import { buildYards, greensOf } from './yards';

/** What a chunk is asked for, one bit each: what stands and lies there; yards and small plants, which are only seen from close by; and the blanket of snow, only in winter. */
export const WANT = { BASE: 1, GREEN: 2, SNOW: 4, ALL: 7 } as const;

/** What grows on a chunk, what people put into their yards, and the snow on it. */
export interface Grown {
  /** Balls around ground, water, walls, street furniture and snow: middle and radius, see mesh.ts. */
  balls?: (number[] | null)[];
  cover: Uint8Array | null; drift: DriftGeo | null; sprigs: SprigGeo | null;
  /** `segs`: fences one cannot walk through, two ends, bottom, top, and 1 if nobody sees through it. */
  yards: { geo: PlotGeo | null; segs: Float32Array };
}

/** What a clearing says of a pen (`world.enclose`): only yards and small plants stay out. */
export const PEN = 4096;
/** Mark of a clearing without the walls and slabs that the map has in the banks beside streets. */
export const BANKS = 16384;
/** Mark of a clearing up on the roofs: chimneys, vents and coolers stay out of it. */
export const ROOFS = 32768;
/** Steep pieces of a bank that the map takes for wall become lawn. */
export const TURF = 65536;
/** Fences of the map and by rule (fences.bin) end at the edge of the ring. */
export const FENCES = 131072;

/** Gardens and hedges of the whole map, read once. The file also says where on the world the first chunk begins. */
let greens: Promise<Pack | null> | null = null;
const greensFrom = (url: string) => (greens ??= loadPack(url).catch((e) => { console.warn(e); greens = null; return null; }));

/** Fences and walls of the whole map, the same way. Without them the houses still have theirs. */
let fences: Promise<Pack | null> | null = null;
export const fencesFrom = (url: string) => (fences ??= loadPack(url).catch((e) => { console.warn(e); fences = null; return null; }));

/** Comes after everything else, because it stays out of its way. Adds what is solid in yards to `posts`. `doors`, `pads` and `feet`: the front doors, the porches before them and those at the back, see houseTrim.ts. */
export async function grow(p: Pack, j: NearJob, H: HeightGrid, ground: GroundGeo, trees: Instances, posts: Posts, steps: number[], doors: number[], pads: number[], feet: number[], laid: Laid, paths: Paths, decks: Float32Array | null = null, walls: FacadeGeo | null = null, plan: Uint8Array | null = withHouses(p, j.size, pads), mapped?: Fence[]): Promise<Grown> {
  const want = j.want ?? WANT.ALL, size = j.size, over: number[] = [], shops: number[] = [];
  if (walls && !j.cover) for (let t = 0; t < walls.idx.length; t += 3) { // the triangle of a shop window that has its foot on the ground: see the wall flags in render/walls.ts
    const f = walls.inf[walls.idx[t] * 4 + 1]; if ((f & 27) !== 26 || f & 64) continue;
    const v = [0, 1, 2].map((k) => walls.idx[t + k]).filter((i) => walls.uv[i * 4 + 1] < 30); if (v.length !== 2) continue;
    const [a, b] = v, n = walls.nrm.length / (walls.pos.length / 3), nx = walls.nrm[a * n], nz = walls.nrm[a * n + 2], l = Math.hypot(nx, nz); if (l < 60) continue;
    shops.push(walls.pos[a * 3], walls.pos[a * 3 + 2], walls.pos[b * 3], walls.pos[b * 3 + 2], nx / l, nz / l);
  }
  if (decks && !j.cover) for (let i = 0; i < decks.length; i += 11) { // see decks.ts: x, z, y of three corners. Only what one can walk under
    const T = decks.subarray(i, i + 9), x = (T[0] + T[3] + T[6]) / 3, z = (T[1] + T[4] + T[7]) / 3;
    if ((T[2] + T[5] + T[8]) / 3 - H.at(x, z) > 2.4) over.push(T[0], T[1], T[3], T[4], T[6], T[7]);
  }
  const cover = j.cover ?? (plan && buildCover(plan, trees, size, over, shops)), out: Grown = { cover, drift: null, sprigs: null, yards: { geo: null, segs: new Float32Array(0) } };
  if (!(want & (WANT.GREEN | WANT.SNOW))) return out;
  const swept = (j.clear ?? []).filter((c) => c.what & 8192).map((c) => Array.from({ length: c.ring.length / 2 }, (_, i): [number, number] => [c.ring[i * 2], c.ring[i * 2 + 1]]));
  const [, u, v] = /(\d+)_(\d+)\.bin/.exec(j.url) ?? [], map = await greensFrom(j.url.replace(/c\/[^/]*$/, 'green.bin')), lines = await fencesFrom(j.url.replace(/c\/[^/]*$/, 'fences.bin'));
  if (!map) { if (want & WANT.SNOW) out.drift = buildDrift(p, size, H, ground, [], swept); return out; }
  const x0 = map.m.x0 + Number(u) * size, z0 = map.m.z0 + Number(v) * size, G = greensOf(map.a, size, x0, z0);
  // Places that only leave out platforms or parked cars do not mind a garden. Lawn laid over bare earth is common ground: no yards, no fences.
  const free = (j.clear ?? []).filter((c: Clearing) => c.what & ~(20 | ROOFS | TURF | FENCES)), yards = buildYards(p, plan, size, laid, trees, posts, steps, doors, pads, feet, paths, free, G, mapped ?? fencesOf(lines, size, x0, z0, (j.clear ?? []).filter((c: Clearing) => c.what & FENCES).map((c: Clearing) => c.ring)), madeIn(lines, size, x0, z0), x0, z0);
  if (want & WANT.SNOW) out.drift = buildDrift(p, size, H, ground, yards.walks, swept);
  if (!(want & WANT.GREEN)) { if (j.cover) out.cover = null; return out; } // the ground is as it was
  if (cover) soil(cover, yards.beds);
  out.sprigs = buildSprigs(p, plan, size, laid, cover, yards.walks, free, G, yards.sown, x0, z0);
  out.yards = { geo: yards.geo, segs: new Float32Array(yards.segs) };
  return out;
}
