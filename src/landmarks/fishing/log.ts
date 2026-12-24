import type { FishLog } from '../../core/save';
import { DARES } from './dares';
import { ALL, GOLDEN, JUNK, KINDS, RODS } from './kinds';
import { worth, type Catch, type Env } from './odds';

/** The lifetime log: what a catch adds to it, and which milestones it reaches. */

export const known = (l: FishLog) => ALL.filter((q) => l.kinds[q.id]).length;
const n = (l: FishLog, id: string) => l.kinds[id]?.n ?? 0, SALMON = ['coho', 'chinook', 'steelhead', 'brown', 'laker'];

/** Milestones that follow from the log alone. Rods (kinds.ts) and clothes (game/looks.ts) name them as their need. */
const MARKS: [string, (l: FishLog) => boolean][] = [
  ['three', (l) => l.landed >= 3],
  ['five', (l) => l.landed >= 5],
  ['kinds5', (l) => known(l) >= 5],
  ['kinds10', (l) => known(l) >= 10],
  ['kinds15', (l) => known(l) >= 15],
  ['ten', (l) => KINDS.some((q) => !q.turtle && (l.kinds[q.id]?.lb ?? 0) >= 10)],
  ['perch5', (l) => n(l, 'perch') >= 5],
  ['goby10', (l) => n(l, 'goby') >= 10],
  ['salmon', (l) => SALMON.some((id) => n(l, id) > 0)],
  ['burbot', (l) => n(l, 'burbot') > 0],
  ['turtle', (l) => KINDS.some((q) => q.turtle && n(l, q.id) > 0)],
  ['golden', (l) => n(l, GOLDEN.id) > 0],
];

/** How far along a milestone is, for the journal: '3 of 5', or nothing. */
export function progress(l: FishLog, mark: string): string {
  const k = known(l), of = (a: number, b: number) => `${Math.min(a, b)} of ${b}`;
  return ({ three: of(l.landed, 3), five: of(l.landed, 5), kinds5: of(k, 5), kinds10: of(k, 10), kinds15: of(k, 15), perch5: of(n(l, 'perch'), 5), goby10: of(n(l, 'goby'), 10) } as Record<string, string>)[mark] ?? '';
}

export interface Entry {
  xp: number;
  /** First of its kind. */
  first: boolean;
  /** Longer than any of this kind before. */
  record: boolean;
  /** Milestones just reached. */
  marks: string[];
}

const mark = (l: FishLog, now: number) => { const out: string[] = []; for (const [id, ok] of MARKS) if (!l.got[id] && ok(l)) { l.got[id] = now; out.push(id); } return out; };

/** Write a catch into the log. */
export function enter(l: FishLog, c: Catch, e: Pick<Env, 'white'>, now: number): Entry {
  if (!c.kind) { const id = c.junk!.id; l.junk[id] = (l.junk[id] ?? 0) + 1; return { xp: worth(c, false), first: false, record: false, marks: [] }; }
  const id = c.kind.id, was = l.kinds[id], first = !was, len = Math.round(c.len * 10) / 10, lb = Math.round(c.lb * 100) / 100, record = !first && len > was.len;
  l.landed++;
  l.kinds[id] = was ? { n: was.n + 1, len: Math.max(was.len, len), lb: Math.max(was.lb, lb), at: was.at } : { n: 1, len, lb, at: now };
  const marks = mark(l, now);
  if (e.white && !c.kind.turtle && !l.got.snow) { l.got.snow = now; marks.push('snow'); }
  return { xp: worth(c, first), first, record, marks };
}

/** Chicago calendar day, for counting days. */
const DAY = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Chicago', year: 'numeric', month: '2-digit', day: '2-digit' });
export function cast(l: FishLog, now: number) { l.casts++; const d = DAY.format(now); if (l.day !== d) { l.day = d; l.days++; } }

/** Longest and heaviest of all. */
export function best(l: FishLog) {
  let long: [string, number] | null = null, heavy: [string, number] | null = null;
  for (const q of ALL) { const r = l.kinds[q.id]; if (!r || q.turtle) continue; if (!long || r.len > long[1]) long = [q.name, r.len]; if (!heavy || r.lb > heavy[1]) heavy = [q.name, r.lb]; }
  return { long, heavy };
}

/** Repair whatever a damaged save file may hold, so the rest can rely on the types. */
export function tidy(l: FishLog) {
  const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? v : 0), rec = (v: unknown): Record<string, unknown> => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : {});
  for (const k of ['casts', 'landed', 'lost', 'days'] as const) l[k] = Math.floor(num(l[k]));
  if (typeof l.day !== 'string') l.day = '';
  const kinds = rec(l.kinds), junk = rec(l.junk), got = rec(l.got);
  l.kinds = {}; l.junk = {}; l.got = {};
  for (const q of ALL) { const r = rec(kinds[q.id]); if (num(r.n) >= 1) l.kinds[q.id] = { n: Math.floor(num(r.n)), len: num(r.len), lb: num(r.lb), at: num(r.at) || Date.now() }; }
  for (const q of JUNK) if (num(junk[q.id]) >= 1) l.junk[q.id] = Math.floor(num(junk[q.id]));
  for (const k in got) if (num(got[k])) l.got[k] = num(got[k]);
  mark(l, Date.now());
  { const s = rec(l.smelt); l.smelt = { night: typeof s.night === 'string' ? s.night : '', n: Math.floor(num(s.n)), best: Math.floor(num(s.best)) }; }
  { const d = rec(l.dares); l.dares = {}; for (const q of DARES) if (num(d[q.id])) l.dares[q.id] = num(d[q.id]); l.struck = (Array.isArray(l.struck) ? l.struck : []).filter((id, i, a) => l.dares[id] && a.indexOf(id) === i); }
  const r = RODS.find((q) => q.id === l.rod);
  if (!r || (r.need && !l.got[r.need])) l.rod = 'cane';
  if (l.view !== 'first') l.view = 'third';
  if (l.tackle !== 'lure') l.tackle = 'bobber';
  l.holes = (Array.isArray(l.holes) ? l.holes : []).filter((h) => Array.isArray(h) && h.length === 3 && h.every((v) => typeof v === 'number' && Number.isFinite(v))).slice(-3);
  return l;
}
