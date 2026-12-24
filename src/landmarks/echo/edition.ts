import type { Weather } from '../../core/live';
import type { Save } from '../../core/save';
import { dayOf } from '../../core/days';
import { ads, facts, FILLER, GOAT, NO_ADS, NOTHING, PAST, TRUE, type Ad, type Desk, type Fact } from './lines';

/** What is on the front page today. The same save on the same day gives the same page; when the player makes news in between, there is a late edition. */
export interface Page {
  no: number; date: string; year: number;
  /** The box it came from. */
  box: string;
  late: boolean;
  main: Fact; more: Pick<Fact, 'id' | 'key' | 'head' | 'story' | 'print'>[];
  weather: string; ads: string[]; correction: string;
  /** A headline of this day, long ago. */
  past: readonly [number, string] | null;
}
export interface Place { name: string; x: number; z: number }

/** Remembered in `counts` of the save, all of it numbers: the day of the last page, its main headline, the first one of that day, and that of the day before. */
const DAY = 'echo:day', MAIN = 'echo:main', FIRST = 'echo:first', LAST = 'echo:last';

/** A number from words, the same every time. */
export function hash(t: string): number { let h = 2166136261; for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13; return h >>> 0; }

/** Counted as news for so many days. */
const FRESH_DAYS = 3;
/** Farther than this an ad is from another part of town. */
const NEARBY = 1500;

const LONG = new Intl.DateTimeFormat('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });

/** The weather in one line, the real one. */
export function forecast(w: Weather | null, day: number): string {
  const one = (l: string[]) => l[hash(`w${day}`) % l.length];
  if (!w) return one(['Weather: look up.', 'The weather did not answer the phone.', 'There will be weather. Dress for it.']);
  const t = Math.round(w.temp), d = `${t}`;
  if (w.kind === 'storm') return `${d} and thunder. It is not about you.`;
  if (w.kind === 'snow') return one([`${d} and snow. Move your chair out.`, `${d} and snowing. The lake started it.`]);
  if (w.kind === 'rain') return one([`${d} and rain. Page 2 will keep your head dry.`, `${d} and wet. This paper is not.`]);
  if (w.kind === 'fog') return `${d} and fog. The skyline is there, we asked.`;
  if (w.wind >= 18) return one([`${d} and windy. You noticed.`, `${d} and windy. Hold on to this page.`]);
  if (t <= 5) return one([`${d}. That is the whole number.`, `${d}. It is a dry cold, says nobody.`]);
  if (t <= 32) return one([`${d}. Cooler by the lake. Also away from it.`, `${d}. Hat weather. We mean it.`]);
  if (t >= 90) return one([`${d}. The lake is open.`, `${d}. Stand next to something large.`]);
  if (t >= 65) return w.kind === 'clear' ? one([`${d} and clear. Why are you reading?`, `${d} and sunny. Do not get used to it.`]) : one([`${d}. Cooler by the lake.`, `${d} and nobody complains. Yet.`]);
  return one([`${d}. Jacket on, jacket off.`, `${d}. Cooler by the lake.`, `${d}. Both seasons today.`]);
}

const fresh = (f: Fact, day: number) => f.at > 0 && dayOf(f.at) > day - FRESH_DAYS;

/** Everything on the page, without remembering anything. `day` is `day()` of core/days.ts. */
export function edition(d: Save, K: Desk, o: { day: number; box: Place; weather: Weather | null }): Page {
  const { day, box } = o, c = d.counts, was = c[DAY] === day ? c[LAST] : c[MAIN], all = facts(d, K), rank = (key: string) => hash(`${key}|${day}`);
  // The greatest of the last days, or the newest of the great ones. If nothing is new, something from the drawer, another one every day.
  const news = all.filter((f) => fresh(f, day)).sort((a, b) => b.w - a.w || b.at - a.at || rank(a.key) - rank(b.key)), old = all.filter((f) => !fresh(f, day)).sort((a, b) => Number(b.w > 1) - Number(a.w > 1) || rank(a.key) - rank(b.key));
  const line = [...news, ...old], main = line.find((f) => hash(f.key) !== was) ?? line[0] ?? NOTHING;
  const more: Page['more'] = [], add = (f: Page['more'][number]) => { if (more.length < 2 && f.id !== main.id && f.head !== main.head && !more.some((m) => m.id === f.id)) more.push(f); };
  for (const f of [...news].sort((a, b) => b.at - a.at)) add(f);
  for (const f of old) add(f);
  if (main !== NOTHING) for (const f of [...FILLER].sort((a, b) => rank(a.key) - rank(b.key))) add(f);

  const first = c[DAY] === day ? c[FIRST] : undefined, year = new Date(day * 86400000).getUTCFullYear(), date = new Date(day * 86400000), key = `${date.getUTCMonth() + 1}-${date.getUTCDate()}`;
  return {
    no: day - 719, date: LONG.format(date), year, box: box.name, late: first !== undefined && first !== hash(main.key), main, more,
    weather: forecast(o.weather, day), ads: choose(ads(d, K), box, day).map((a) => a.text),
    correction: was !== undefined && was === hash('k:door') ? GOAT : TRUE[(day + hash(box.name)) % TRUE.length],
    past: PAST[key] ?? null,
  };
}

/** Three small ads: from close by first, and one for a secret among them as long as there is any. */
export function choose(all: Ad[], box: Place, day: number): Pick<Ad, 'id' | 'text'>[] {
  const far = (a: Ad) => (a.x === undefined ? Infinity : Math.hypot(a.x - box.x, a.z! - box.z)), rank = (a: Ad) => hash(`${a.id}|${day}|${box.name}`);
  const l = [...all].sort((a, b) => Number(far(a) > NEARBY) - Number(far(b) > NEARBY) || rank(a) - rank(b)), open = l.filter((a) => !a.secret).slice(0, 2), out: Pick<Ad, 'id' | 'text'>[] = [...open, ...l.filter((a) => a.secret).slice(0, 3 - open.length)];
  for (const a of l) if (out.length < 3 && !out.includes(a)) out.push(a);
  for (let i = 0; out.length < 3; i++) out.push({ id: `none${i}`, text: NO_ADS[(day + i) % NO_ADS.length] });
  return out;
}

/** The player has seen it: tomorrow there will be another headline. */
export function printed(d: Save, day: number, main: Fact): boolean {
  const c = d.counts, h = hash(main.key);
  if (c[DAY] !== day) { if (c[MAIN] !== undefined) c[LAST] = c[MAIN]; c[DAY] = day; c[FIRST] = c[MAIN] = h; return true; }
  if (c[MAIN] === h) return false;
  c[MAIN] = h; return true;
}
