import { ALL, GOLDEN, JUNK, KINDS, TASTE, WATERS, HOURS, type Hour, type Junk, type Kind, type Rod, type Taste, type Water } from './kinds';

/** Everything outside that decides what bites. */
export interface Env {
  water: Water;
  /** 0 up to 12: 0 is the first of January, 6.5 the middle of July. */
  month: number;
  hour: Hour;
  /** First or last hour of daylight. */
  gilded: boolean;
  /** 0 to 1. */
  rain: number; snow: number; cloud: number;
  /** Metres per second. */
  wind: number;
  /** Snow falls or lies. */
  white: boolean;
}

/** What the odds want to know about the player so far. */
export interface Past { casts: number; kinds: Record<string, unknown> }

/** Something on the hook: a fish, or a boot. */
export interface Catch { kind: Kind | null; junk: Junk | null; /** Inches. */ len: number; /** Pounds. */ lb: number }

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
/** Bell curve, middle 0, spread 1. */
export const bell = (rnd: () => number) => Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(6.28319 * rnd());

/** A row of twelve monthly values read between the middles of the months. */
function monthly(row: number[], m: number) {
  const u = m - 0.5 + 12, i = Math.floor(u), f = u - i;
  return row[i % 12] * (1 - f) + row[(i + 1) % 12] * f;
}

const BOTTOM = new Set(['catfish', 'bullhead', 'carp', 'sturgeon']), ROUGH = new Set(['salmon', 'bass']);

/** How keen a kind is right now, relative to the others. 0 means it is not here. */
export function keen(q: Kind, e: Env, r?: Rod, sign = 0): number {
  let w = q.in[WATERS.indexOf(e.water)];
  if (!w) return 0;
  w *= ((monthly(q.months, e.month) / 9) * (q.hours[HOURS.indexOf(e.hour)] / 9)) ** 0.8; // the bend keeps one kind from taking over
  if (!w) return 0;
  if (e.rain > 0.1) w *= BOTTOM.has(q.id) ? 1.4 : q.turtle ? 0.2 : 1;
  if (q.turtle && e.cloud > 0.7) w *= 0.5;
  if (e.water === 'lake' && e.wind > 6 && ROUGH.has(q.fight)) w *= 1.25; // waves push bait fish against the rocks
  if (e.cloud > 0.7 && q.fight === 'burst') w *= 1.2;
  if (r) for (const t in r.tempt) if (TASTE[t as Taste](q)) w *= r.tempt[t as Taste]!;
  // Next to a sign of fish the better ones turn up a little more often.
  return w * (1 + 0.35 * sign * (q.xp >= 20 ? 1 : 0));
}

/** Everything that may bite now, the likeliest first, as shares of 1. */
export function table(e: Env, r?: Rod, sign = 0): [Kind, number][] {
  const l = KINDS.map((q) => [q, keen(q, e, r, sign)] as [Kind, number]).filter((p) => p[1] > 0), sum = l.reduce((s, p) => s + p[1], 0);
  return l.map(([q, w]) => [q, w / sum] as [Kind, number]).sort((a, b) => b[1] - a[1]);
}

/** Chance of the golden fish on one cast. Early and late light, flat water, a good rod, knowing many kinds and
 *  plain persistence all help. */
export function goldenChance(e: Env, r: Rod, past: Past) {
  const known = KINDS.filter((q) => past.kinds[q.id]).length / KINDS.length, calm = e.wind < 3.2 && e.rain < 0.1 && e.snow < 0.1;
  return Math.min(1 / 100, (1 / 1000) * (e.gilded ? 2.2 : 1) * (calm ? 1.35 : 1) * r.gold * (1 + 1.1 * known) * (1 + Math.min(1.2, past.casts / 900)));
}

/** Length and weight. `lift` moves the middle up, in steps of the spread. */
export function sizeOf(q: Kind, rnd: () => number, lift = 0): { len: number; lb: number } {
  const z = clamp(bell(rnd) + lift, -2.4, 3.3), [a, m, b] = q.len, len = z < 0 ? m * (a / m) ** (-z / 2.4) : m * (b / m) ** (z / 3.3);
  return { len, lb: q.lb * (len / m) ** 3.1 * (0.93 + 0.14 * rnd()) };
}

/** Share of bites that are not alive. */
const TRASH = 0.06;

/** Who takes the bait. `sign` is 0..1: how close the bobber lies to rings, a shadow, posts or weeds. */
export function draw(e: Env, r: Rod, past: Past, rnd: () => number, sign = 0): Catch {
  if (rnd() < goldenChance(e, r, past)) return { kind: GOLDEN, junk: null, ...sizeOf(GOLDEN, rnd) };
  const pick = <T>(l: [T, number][]) => { let u = rnd() * l.reduce((s, p) => s + p[1], 0); for (const [q, w] of l) if ((u -= w) <= 0) return q; return l[l.length - 1][0]; };
  const l = table(e, r, sign);
  if (!l.length || rnd() < TRASH * (1 - 0.6 * sign)) { const j = pick(JUNK.map((q) => [q, q.in[WATERS.indexOf(e.water)]])); return { kind: null, junk: j, len: 0, lb: j.lb }; }
  const q = pick(l);
  return { kind: q, junk: null, ...sizeOf(q, rnd, 0.4 * sign) };
}

/** Seconds from the splash of the bobber to the real bite. Usually 4 to 15, never more than 25. */
export function patience(e: Env, r: Rod, rnd: () => number, sign = 0) {
  const busy = KINDS.reduce((s, q) => s + keen(q, e, r), 0), slow = clamp((26 / Math.max(1, busy)) ** 0.3, 0.8, 1.35);
  return clamp((7 + 14 * rnd() ** 1.15) * slow * (1 - 0.36 * sign), 2.4, 25);
}

/** XP for landing it. `first` is the first of its kind. */
export function worth(c: Catch, first: boolean) {
  const q = c.kind;
  if (!q) return 1;
  if (q === GOLDEN) return first ? q.xp : 250;
  return Math.max(1, Math.round(q.xp * clamp((c.len / q.len[1]) ** 1.3, 0.75, 1.7))) * (first ? 3 : 1);
}

export const count = (past: Past) => ALL.filter((q) => past.kinds[q.id]).length;
