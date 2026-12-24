import type { Store } from './save';

/** Real days, by the clock of the device. The clock of the world (core/clock.ts) can be set to noon for good. */

const YMD = new Intl.DateTimeFormat('en-US', { year: 'numeric', month: 'numeric', day: 'numeric', timeZone: 'America/Chicago' }), HOUR = 3600000;
let minute = -1, number = 0;

/** The number of today's date in Chicago: one more with every midnight there. Good for "once a day" and for choosing what is on today. */
export function day(): number {
  const now = Date.now(), m = Math.floor(now / 60000);
  if (m !== minute) { minute = m; number = dayOf(now); }
  return number;
}
/** The number of the day in Chicago at any moment, in milliseconds as `Date.now()` gives them. */
export function dayOf(at: number): number { const [month, d, year] = YMD.format(at).split('/').map(Number); return Date.UTC(year, month - 1, d) / 86400000; }

/** Remember now, in `counts` of the save, under a key of its own such as 'farm:milk'. */
export function stamp(store: Store, key: string) { store.data.counts[key] = Date.now(); store.touch(); }

/** Hours since then: `Infinity` if never, never below 0. A stamp from the future, left by a clock that has been set back since, counts from now on,
 *  or whatever waits for it could stay shut for years. */
export function since(store: Store, key: string): number {
  const at = store.data.counts[key], now = Date.now();
  if (!at) return Infinity;
  if (at > now) { stamp(store, key); return 0; }
  return (now - at) / HOUR;
}
