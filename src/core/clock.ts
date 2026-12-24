import { LAT, LON } from '../render/atmosphere';
import type { Settings } from './settings';
import { sunTimes } from './sun';

const TZ = 'America/Chicago';
const HM = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', timeZone: TZ });
const DAY = new Intl.DateTimeFormat('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: TZ });
const PARTS = new Intl.DateTimeFormat('en-US', { year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric', hourCycle: 'h23', timeZone: TZ });

export const clockText = (t: Date) => HM.format(t);
export const dayText = (t: Date) => DAY.format(t);
/** Hour of the day in Chicago, 0 up to 24, with minutes as a fraction. */
export const chicagoHour = (t: Date) => { const p = parts(t); return p.hour + p.minute / 60; };

/** Day of the week in Chicago, 0 for Sunday. */
export const chicagoDay = (t: Date) => { const p = parts(t); return new Date(Date.UTC(p.year, p.month - 1, p.day)).getUTCDay(); };

/** Wall-clock parts in Chicago. */
function parts(t: Date) {
  const o: Record<string, number> = {};
  for (const p of PARTS.formatToParts(t)) if (p.type !== 'literal') o[p.type] = Number(p.value);
  return o as { year: number; month: number; day: number; hour: number; minute: number; second: number };
}

/** The moment a Chicago wall clock shows this. */
export function chicago(year: number, month: number, day: number, hour = 0, minute = 0): Date {
  const want = Date.UTC(year, month - 1, day, hour, minute);
  let t = want + 6 * 3600000;
  for (let i = 0; i < 2; i++) { const p = parts(new Date(t)); t += want - Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute); }
  return new Date(t);
}

const SEASON: Record<string, [number, number]> = { winter: [1, 20], spring: [5, 4], summer: [7, 1], autumn: [10, 20] };
let memo = { k: '', rise: 0, set: 0 };

/** Sunrise and sunset on the Chicago day that contains t. */
export function sunDay(t: Date) {
  const p = parts(t), k = `${p.year}-${p.month}-${p.day}`;
  if (memo.k !== k) memo = { k, ...sunTimes(chicago(p.year, p.month, p.day), LAT, LON) };
  return memo;
}

/** Milliseconds the world has stood still. Its clocks go on where they stopped, and then a little faster until nobody can tell. */
let owed = 0;
/** Called every frame: `stood` seconds without time, or `ran` seconds with it. */
export const pass = (stood: number, ran: number) => { owed = Math.max(0, owed + stood * 1000 - ran * 250); };
/** What the clocks of the world go by. */
export const present = () => (owed ? new Date(Date.now() - owed) : new Date());

/** The time shown in the world: now in Chicago, unless a setting overrides it. */
export function worldTime(now: Date, s: Pick<Settings, 'time' | 'season'>): Date {
  let p = parts(now), t = now;
  const q = SEASON[s.season];
  if (q) { t = chicago(p.year, q[0], q[1], p.hour, p.minute); p = { ...p, month: q[0], day: q[1] }; }
  if (s.time === 'live') return t;
  const sun = sunDay(t), H = 3600000;
  if (s.time === 'morning') return new Date(sun.rise + 1.1 * H);
  if (s.time === 'sunset') return new Date(sun.set - 0.35 * H);
  if (s.time === 'night') return chicago(p.year, p.month, p.day, 22, 15);
  return new Date((sun.rise + sun.set) / 2 - 0.8 * H);
}

/** The day of this year that stands for a season, at the same hour. */
export function seasonDay(t: Date, season: string): Date { const q = SEASON[season], p = parts(t); return q ? chicago(p.year, q[0], q[1], p.hour, p.minute) : t; }

/** The same Chicago day at another hour, such as 21.5. */
export const atHour = (t: Date, hour: number) => { const p = parts(t); return chicago(p.year, p.month, p.day, Math.floor(hour), Math.round((hour % 1) * 60)); };
