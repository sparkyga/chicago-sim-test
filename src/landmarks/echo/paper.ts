import { day } from '../../core/days';
import type { Game } from '../../game/game';
import { PLACES } from '../../game/places';
import { QUESTS } from '../../game/quests';
import { KINDS } from '../fishing/kinds';
import { draw } from './draw';
import { edition, printed, type Page, type Place } from './edition';
import { STAMP, type Desk } from './lines';

/** What the city has to offer the paper right now. Modules add to the lists while they register, so ask when it is needed. */
export const desk = (g: Game): Desk => ({
  quests: QUESTS, games: g.games.list, news: g.news.list, fish: KINDS, hoods: g.atlas.hoods.length, places: PLACES.length, year: new Date(day() * 86400000).getUTCFullYear(),
  courses: g.races.list.map((c) => ({ id: c.id, slot: c.key ?? `race:${c.id}`, name: c.name, kind: c.kind, medals: c.medals, x: c.at.x, z: c.at.z })),
});

/** Today's page, as it lies in that box. */
export const today = (g: Game, box: Place): Page => edition(g.store.data, desk(g), { day: day(), box, weather: g.live.data.weather });
/** The player has seen this page. */
export function seen(g: Game, p: Page) { if (printed(g.store.data, day(), p.main)) g.store.touch(); }

/** Looks after what has no date of its own: when a best result falls, or a list gets longer, the time goes into the save. What was there before the paper came has no date and counts as old. */
export function watch(g: Game) {
  let was: Record<string, number> | null = null, t = 0;
  const now = (): Record<string, number> => { const d = g.store.data; return { ...d.best, hoods: d.hoods.length, places: d.places.length, keys: d.keys.length, door: d.door ? 1 : 0 }; };
  return (dt: number) => {
    if ((t -= dt) > 0) return; t = 0.5;
    const n = now(), c = g.store.data.counts;
    if (was) for (const k in n) if (n[k] !== was[k] && n[k]) { c[STAMP + k] = Date.now(); g.store.touch(); }
    was = n;
  };
}

/** The page as a picture to keep, always the large sheet. */
export const picture = (p: Page) => draw(p, 'sheet', 1200, 1.6, 790);
