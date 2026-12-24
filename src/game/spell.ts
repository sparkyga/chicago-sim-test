import { atHour, seasonDay } from '../core/clock';
import { conditions, type LiveData } from '../core/live';
import type { Settings } from '../core/settings';
import type { Conditions } from '../render/atmosphere';

/** What a show may lay over the real hour, weather and season. Whatever is left out stays as it is. */
export interface Charm {
  id: string;
  /** Hour of the day in Chicago, such as 20.17. */
  hour?: number;
  weather?: Settings['weather'];
  /** Without a weather of its own, spring, summer and autumn take the snow away. */
  season?: Settings['season'];
  /** False: only the sky changes. Snow, wet, leaves and lawns stay as they are, for whoever changes those with `g.patch`. */
  land?: boolean;
}

const DAY = 86400000, YEAR = 365;
const mix = (a: number, b: number, k: number) => a + (b - a) * k;

/** A moment on the way from one hour and day to another. The hour goes the short way round, by the sun and not by the clock, which jumps in March and November.
 *  The days go the short way through the year too, but from winter to summer always through spring and from summer to winter through autumn. */
export function between(a: Date, b: Date, k: number): Date {
  if (k <= 0) return a;
  if (k >= 1) return b;
  const t = a.getTime(), all = b.getTime() - t, h = ((((all + DAY / 2) % DAY) + DAY) % DAY) - DAY / 2;
  let n = Math.round((all - h) / DAY) % YEAR;
  if (n > 0 && n - YEAR > -120) n -= YEAR; else if (n < -120) n += YEAR;
  return new Date(t + h * k + Math.round(n * k) * DAY);
}

/** Two conditions mixed. What falls stops in the first half and begins in the second, or drops would turn into flakes in the air, and snow would fall on green lawns. */
export function blend(a: Conditions, b: Conditions, k: number): Conditions {
  if (k <= 0) return a;
  if (k >= 1) return b;
  const f = (n: 'cloud' | 'snowCover' | 'wet') => mix(a[n], b[n], k), fall = (n: 'rain' | 'snow') => mix(a[n], b[n], b[n] < a[n] ? Math.min(1, 2 * k) : Math.max(0, 2 * k - 1));
  const deep = (q: Conditions) => q.snowDepth ?? q.snowCover * 0.11, high = (q: Conditions) => q.waves ?? Math.hypot(...q.wind) * 0.55; // the lake follows the wind when nobody has measured it
  return {
    time: between(a.time, b.time, k), cloud: f('cloud'), rain: fall('rain'), snow: fall('snow'), snowCover: f('snowCover'), wet: f('wet'),
    snowDepth: a.snowDepth === undefined && b.snowDepth === undefined ? undefined : mix(deep(a), deep(b), k),
    visibility: 1 / mix(1 / Math.max(1, a.visibility), 1 / Math.max(1, b.visibility), k), // haze grows evenly
    wind: [mix(a.wind[0], b.wind[0], k), mix(a.wind[1], b.wind[1], k)], thunder: k < 0.5 ? a.thunder : b.thunder,
    waves: a.waves === undefined && b.waves === undefined ? undefined : mix(high(a), high(b), k),
    plants: a.plants || b.plants ? between(a.plants ?? a.time, b.plants ?? b.time, k) : undefined,
    turning: { from: a.turning?.from ?? a.time, to: b.turning?.to ?? b.time, k },
  };
}

/** The truth with a charm over it. */
export function charmed(q: Conditions, c: Charm, d: Pick<LiveData, 'weather' | 'waves'>): Conditions {
  let time = c.season && c.season !== 'live' ? seasonDay(q.time, c.season) : q.time;
  if (c.hour !== undefined) time = atHour(time, c.hour);
  const w = c.weather && c.weather !== 'live' ? conditions(time, d.weather, d.waves, { weather: c.weather }) : { ...q, time };
  if (!c.weather && c.season && c.season !== 'live' && c.season !== 'winter' && (q.snow || q.snowCover)) Object.assign(w, { snow: 0, snowCover: 0, snowDepth: undefined, wet: 0 });
  return c.land === false ? { ...w, snowCover: q.snowCover, snowDepth: q.snowDepth, wet: q.wet, plants: q.plants ?? q.time } : w;
}

/** Another hour, weather or season for a while, over whatever clock, forecast and settings say. One at a time: the latest one wins.
 *  Everything that asks `stage.conditions` sees it. What has to do with the real day asks `g.truth`. */
export class Spell {
  private c: Charm | null = null;
  /** What was seen when the fade began, and how far it has come. */
  private from: Conditions | null = null;
  private k = 1; private fade = 0; private left = Infinity; private back = 0;
  private last: Conditions | null = null;

  constructor(private data: () => Pick<LiveData, 'weather' | 'waves'>) {}

  /** The one that is on, also while it comes. On its way out it does not count any more. */
  get on(): string | null { return this.c?.id ?? null; }
  /** On its way in or out. */
  get busy() { return this.k < 1; }

  /** Lay it over the world. `seconds`: how long until it ends by itself, `fade`: how long it takes to come, and to go then. Casting the same one again changes it. */
  cast(c: Charm, o: { seconds?: number; fade?: number } = {}) {
    this.back = o.fade ?? 4; this.left = o.seconds ?? Infinity; this.c = { ...c };
    this.turn(this.back);
  }

  /** Take it away in `fade` seconds. With an id only if that one is still on, so that a show cannot end what another one has cast since. */
  end(id?: string, fade = 4) {
    if (!this.c || (id !== undefined && this.c.id !== id)) return;
    this.c = null; this.left = Infinity;
    this.turn(fade);
  }

  /** Away at once, without a fade: a teleport, or somebody has turned the settings. */
  drop() { this.c = null; this.from = null; this.k = 1; this.left = Infinity; this.last = this.of = null; }

  private turn(fade: number) { this.from = this.last; this.fade = fade; this.k = fade > 0 ? 0 : 1; this.of = null; }
  /** The truth that `last` was made from, or null when it has to be made anew. */
  private of: Conditions | null = null;

  /** Time passes. */
  update(dt: number) {
    if (this.c && (this.left -= dt) <= 0) this.end(this.c.id, this.back);
    if (this.k < 1) { this.k = Math.min(1, this.k + dt / this.fade); this.of = null; }
  }

  /** What the world looks like when this is the truth. Without a spell that is the truth itself, the same object; with one it is made every frame while it fades, and otherwise when the truth is new. */
  over(q: Conditions): Conditions {
    if (!this.c && !this.from) return (this.last = q);
    if (this.of === q && this.last) return this.last;
    this.of = q;
    const to = this.c ? charmed(q, this.c, this.data()) : q, s = this.k * this.k * (3 - 2 * this.k);
    if (this.k >= 1) this.from = null;
    return (this.last = this.from ? blend(this.from, to, s) : to);
  }
}
