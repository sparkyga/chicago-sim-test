import { all, type Part } from '../core/part';
import type { Game } from '../game/game';

/** Modules that register when somebody comes near. The browser fetches the file of each before it builds the first block that is touched by it, so clearings, floors and doors are there from the first moment. */
export type Parts = Record<string, Part<(g: Game) => void>>;

/** The blocks each of them touches, and what it changes in the distance, as `NEAR=1 node tests/sim/run.mjs near` has written it into `near.json`. The build leaves out those whose code is newer than that: they are loaded before
 *  the start, as all of them are while somebody works on the game and in the tests. So is what shows from far beyond the blocks, such as towers with a stand-in (`Standins`). */
interface Near { x0: number; z0: number; size: number; nx: number; parts: Record<string, { at: number[]; far: Far[] }> }
type Far = { [K in 'lowerFar' | 'greenFar' | 'lamps' | 'lamp']: [K, ...Parameters<Game['world'][K]>] }['lowerFar' | 'greenFar' | 'lamps' | 'lamp'];
declare const __NEAR__: Near | undefined;
/** Null: everything is there from the start. The suite `near` puts another one in. */
export const now: { near: Near | null } = { near: typeof __NEAR__ === 'undefined' ? null : __NEAR__ };

/** Fetch what has to be there before the game starts. What is needed within `r` metres of a point comes along, so that the first blocks do not have to wait for it. */
export async function ahead(lists: Parts[], x = 0, z = 0, r = 0) {
  const first: Promise<unknown>[] = [], N = now.near;
  for (const [n, p] of lists.flatMap((l) => Object.entries(l))) {
    const a = N?.parts[n]; if (!N || !a) { first.push(p.come()); continue; }
    if (a.at.some((k) => { const s = N.size, u = N.x0 + (k % N.nx) * s, v = N.z0 + Math.floor(k / N.nx) * s; return Math.hypot(Math.max(u - x, 0, x - u - s), Math.max(v - z, 0, z - v - s)) < r; })) p.come().catch(() => {});
  }
  await Promise.all(N ? first : [...first, all()]);
}

/** Register all of a list, now or when they come: in the order they stand in, whichever comes first. */
export function enter(g: Game, list: Parts) {
  const W = g.world, names = Object.keys(list), slot = W.slots(names.length, g.sites.list);
  names.forEach((n, i) => {
    const p = list[n], a = now.near?.parts[n], go = () => slot(i, () => { try { p.it!(g); } catch (e) { console.error(`part ${n}`, e); } });
    if (!a) { go(); return; }
    slot(i, () => { for (const [k, ...q] of a.far) (W[k] as (...q: unknown[]) => void)(...q); });
    // A file that is gone for good, see core/part.ts, leaves its houses as the rules have them.
    let there = false, way: Promise<void> | null = null;
    const come = () => (there ? null : (way ??= p.come().then(() => { W.late = there = true; go(); W.late = false; }).catch((e) => { if (p.gone) { there = true; return; } way = null; throw e; })));
    for (const k of a.at) W.need(k, come);
  });
}
