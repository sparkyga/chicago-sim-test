import { all, part, type Part } from '../core/part';
import type { Game } from '../game/game';

/** The neighborhoods, one file each: whatever schools, churches, parks and houses have that the map and the rules do not know. The browser fetches a file before it builds the first block that is
 *  touched by it, see `near.json`. What shows from far beyond the blocks, such as spires and towers with a stand-in (`Standins`), is in files of its own and there from the start. A new part is one line. */
export const PARTS: Record<string, Part<(g: Game) => void>> = {
  lakeviewwest: part(() => import('./hoods/lakeviewwest'), (m) => m.lakeviewwest),
  lakevieweast: part(() => import('./hoods/lakevieweast'), (m) => m.lakevieweast),
  broadway: part(() => import('./hoods/broadway'), (m) => m.broadway),
  wrigleyville: part(() => import('./hoods/wrigleyville'), (m) => m.wrigleyville),
  southport: part(() => import('./hoods/southport'), (m) => m.southport),
  northcenter: part(() => import('./hoods/northcenter'), (m) => m.northcenter),
  bucktown: part(() => import('./hoods/bucktown'), (m) => m.bucktown),
  wickerpark: part(() => import('./hoods/wickerpark'), (m) => m.wickerpark),
  today: part(() => import('./hoods/today'), (m) => m.today),
  spires: part(() => import('./hoods/ukrainian-spires'), (m) => m.spires),
  ukrainian: part(() => import('./hoods/ukrainian'), (m) => m.ukrainian),
  westtown: part(() => import('./hoods/westtown'), (m) => m.westtown),
  gooseisland: part(() => import('./hoods/gooseisland'), (m) => m.gooseisland),
  depaul: part(() => import('./hoods/depaul'), (m) => m.depaul),
  lincolnnorth: part(() => import('./hoods/lincolnnorth'), (m) => m.lincolnnorth),
  lincolnwest: part(() => import('./hoods/lincolnwest'), (m) => m.lincolnwest),
  lincolneast: part(() => import('./hoods/lincolneast'), (m) => m.lincolneast),
  parks: part(() => import('./hoods/parks'), (m) => m.parks),
  oldtown: part(() => import('./hoods/oldtown'), (m) => m.oldtown),
  drive: part(() => import('./hoods/goldcoast-drive'), (m) => m.drive),
  towers: part(() => import('./hoods/goldcoast-towers'), (m) => m.towers),
  goldcoast: part(() => import('./hoods/goldcoast'), (m) => m.goldcoast),
  nearnorth: part(() => import('./hoods/nearnorth'), (m) => m.nearnorth),
  towersnorth: part(() => import('./hoods/towersnorth'), (m) => m.towersnorth),
  towerssouth: part(() => import('./hoods/towerssouth'), (m) => m.towerssouth),
  streetsnorth: part(() => import('./hoods/streetsnorth'), (m) => m.streetsnorth),
  streetssouth: part(() => import('./hoods/streetssouth'), (m) => m.streetssouth),
  cityPlaygrounds: part(() => import('./hoods/playgrounds'), (m) => m.cityPlaygrounds),
};

/** The blocks each part touches, and what it changes in the distance, written down by `node tests/tools/near.mjs`. The build takes it from `hoods/near.json` and leaves out parts whose code is newer than that:
 *  those are loaded before the start, as all of them are while somebody works on the game and in the tests. */
interface Near { x0: number; z0: number; size: number; nx: number; parts: Record<string, { at: number[]; low: Parameters<Game['world']['lowerFar']>[]; lamps: Parameters<Game['world']['lamps']>[] }> }
declare const __NEAR__: Near | undefined;
/** Null: everything is there from the start. The suite `near` puts another one in. */
export const now: { near: Near | null } = { near: typeof __NEAR__ === 'undefined' ? null : __NEAR__ };

/** Fetch what has to be there before the game starts. What is needed within `r` metres of a point comes along, so that the first blocks do not have to wait for it. */
export async function ahead(x = 0, z = 0, r = 0) {
  const first: Promise<unknown>[] = [], N = now.near;
  for (const [n, p] of Object.entries(PARTS)) {
    const a = N?.parts[n]; if (!N || !a) { first.push(p.come()); continue; }
    if (a.at.some((k) => { const s = N.size, u = N.x0 + (k % N.nx) * s, v = N.z0 + Math.floor(k / N.nx) * s; return Math.hypot(Math.max(u - x, 0, x - u - s), Math.max(v - z, 0, z - v - s)) < r; })) p.come().catch(() => {});
  }
  await Promise.all(N ? first : [...first, all()]);
}

export function hoods(g: Game) {
  const W = g.world, names = Object.keys(PARTS), slot = W.slots(names.length, g.sites.list);
  names.forEach((n, i) => {
    const p = PARTS[n], a = now.near?.parts[n], enter = () => slot(i, () => { try { p.it!(g); } catch (e) { console.error(`hood ${n}`, e); } });
    if (!a) { enter(); return; }
    slot(i, () => { for (const q of a.low) W.lowerFar(...q); for (const q of a.lamps) W.lamps(...q); });
    let there = false, way: Promise<void> | null = null;
    const come = () => (there ? null : (way ??= p.come().then(() => { W.late = there = true; enter(); W.late = false; }).catch((e) => { way = null; throw e; })));
    for (const k of a.at) W.need(k, come);
  });
}
