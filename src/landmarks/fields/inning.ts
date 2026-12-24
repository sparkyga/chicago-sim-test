import type { Met, Way } from '../baseball/catch';
import { back, type Diamond } from '../baseball/plate';
import { bags, type Field } from './plan';

/** One inning of 16-inch softball, the way it is played in Chicago since 1887: a ball like a melon, no gloves, one step from the pitcher, and here four fielders and ghosts on the bases, because everybody else is late.
 *  Rules and numbers only. */
const { hypot, min } = Math;
/** Seconds from the bat to first base, and from each base to the next. */
export const FIRST = 3.3, NEXT = 2.9;
/** Seconds from the hands of a fielder to the throw, how fast it flies, how long it takes to pick up what was dropped. */
export const HANDLE = 0.85, THROW = 22, FUMBLE = 1.1;
/** How they field: metres a second, seconds before they start, reach, height. */
export const LEGS = { speed: 4.4, notice: 0.55, reach: 1, high: 2.45 };
/** Share of the flies and of the hard low ones that they drop. */
export const DROPS = { fly: 0.12, liner: 0.45 };
/** Where the four of them stand: metres toward second base and to the right. They are short, so there is a lot of grass. */
export const FOUR = (p: Field): [number, number][] => { const k = p.base / 18.29, far = typeof p.line === 'number' ? p.line : 60, d = min(47, far * 0.72); return [[17.5 * k, 13 * k], [23 * k, -8.5 * k], [d * 0.93, -d * 0.40], [d * 0.93, d * 0.38]]; };
/** The runs after which the other side goes home. */
export const MERCY = 20;

/** When a runner is at base n (1 to 4) if they do not stop. */
export const reaches = (n: number) => FIRST + (n - 1) * NEXT;

export type Call = 'homer' | 'windows' | 'path' | 'foul' | 'caught' | 'first' | 'safe';
/** What becomes of a hit, worked out the moment it leaves the bat. */
export interface Play {
  call: Call;
  /** Bases that are safe without a risk. */
  bases: number;
  /** One more, if one dares: seconds after the hit at which the throw will be there, as anybody would expect it, and as it really comes. */
  dare: { base: number; seen: number; comes: number } | null;
  /** Somebody had it in the hands and let it fall. */
  dropped: boolean;
  /** Seconds after the hit when it is in somebody's hands, and where they throw it: 1 to 4, or 0 for nowhere. */
  pick: number; to: number;
  /** When it is clear what has come of it. */
  clear: number;
}
export interface Facts { homer: boolean; foul: boolean; under: boolean; mph: number; up: number; got: Met | null; way: Way }
const bell = (r: () => number) => (r() + r() + r()) * (2 / 3) - 1;

/** `rnd` decides about dropped balls and wild throws. */
export function rule(p: Field, d: Diamond, h: Facts, rnd: () => number): Play {
  const down = h.way.down?.t ?? h.way.end.t, end = (call: Call, bases: number, clear: number, pick = 0): Play => ({ call, bases, dare: null, dropped: false, pick, to: 0, clear }), m = h.got, slip = rnd(), wild = rnd(), off = bell(rnd);
  if (h.homer) return p.over === 'out' ? end('windows', 0, down) : p.over === 'single' ? end('path', 1, down) : end('homer', 4, down);
  const air = !!m && !m.hops, liner = h.mph > 62 && h.up < 18 && !!m && m.t < 1.7, drops = air && slip < (liner ? DROPS.liner : DROPS.fly);
  if (h.foul) return air && !drops ? end('caught', 0, m!.t, m!.t) : end('foul', 0, min(down, 1.4));
  if (air && !drops) return end('caught', 0, m!.t, m!.t);
  if (h.under || !m) return end('safe', 2, reaches(2) + 0.2);
  // Where it lies, how soon somebody has it, and when a throw could be at each of the bases.
  const pick = m.t + (drops ? FUMBLE : 0), [f, r] = back(d, m.x, m.z), B = bags(p), there = (n: number) => pick + HANDLE + hypot(B[n - 1][0] - f, B[n - 1][1] - r) / THROW;
  if (there(1) < reaches(1)) return { call: 'first', bases: 0, dare: null, dropped: drops, pick, to: 1, clear: there(1) };
  let n = 1; while (n < 4 && reaches(n + 1) + 0.25 < there(n + 1)) n++;
  // Nobody can say for sure how good the throw will be: a third of a second either way, and one of seven goes wide.
  const left = n < 4 ? there(n + 1) - reaches(n + 1) : -9, dare = left > -0.9 ? { base: n + 1, seen: there(n + 1), comes: there(n + 1) + 0.4 * off + (wild < 0.14 ? 1.4 : 0) } : null;
  return { call: 'safe', bases: n, dare, dropped: drops, pick, to: n < 4 ? n + 1 : 0, clear: reaches(n) };
}

export class Inning {
  outs = 0; runs = 0; balls = 0; strikes = 0;
  /** Ghosts on first, second and third. */
  on: [boolean, boolean, boolean] = [false, false, false];
  hits = 0; homers = 0; longest = 0; hardest = 0; walks = 0; dared = 0; left = 0;
  readonly dots: { f: number; r: number; kind: 'homer' | 'hit' | 'out' | 'foul' }[] = [];
  get over() { return this.outs >= 3 || this.runs >= MERCY; }

  private fresh() { this.balls = this.strikes = 0; }
  private out() { this.outs++; this.fresh(); if (this.over) this.left = this.on.filter(Boolean).length; }
  /** One more strike. A foul never is the third. True if that is an out. */
  strike(foul = false) { if (foul && this.strikes > 1) return false; if (++this.strikes < 3) return false; this.out(); return true; }
  /** One wide. True if it is a walk; ghosts move up only where they are pushed. */
  ball() { if (++this.balls < 4) return false; this.walks++; this.fresh(); let i = 0; while (i < 3 && this.on[i]) i++; if (i === 3) this.runs++; else this.on[i] = true; return true; }
  /** The batter is safe at base `n`, and every ghost has gone as many bases. Gives the runs. */
  safe(n: number) {
    let home = n > 3 ? 1 : 0; const on: [boolean, boolean, boolean] = [false, false, false];
    this.on.forEach((q, i) => { if (!q) return; if (i + n > 2) home++; else on[i + n] = true; });
    if (n < 4) on[n - 1] = true;
    this.on = on; this.runs += home; this.hits++; if (n > 3) this.homers++; this.fresh();
    return home;
  }
  /** The batter is out in the field. A ghost on third comes home after a fly that was caught `deep` metres away, and everybody moves up when the ball went to first. Gives the runs. */
  caught(deep: number) { this.out(); if (this.over || !this.on[2] || deep < 34) return 0; this.on[2] = false; this.runs++; return 1; }
  grounded() { this.out(); if (this.over) return 0; const home = this.on[2] ? 1 : 0; this.on = [false, this.on[0], this.on[1]]; this.runs += home; return home; }
  /** The batter dared and was tagged at base `n`: the ghosts had gone on in the meantime. */
  tagged(n: number) { let home = 0; const on: [boolean, boolean, boolean] = [false, false, false]; this.on.forEach((q, i) => { if (!q) return; if (i + n - 1 > 2) home++; else on[i + n - 1] = true; }); this.on = on; this.hits++; this.out(); if (this.outs < 3) this.runs += home; return this.outs < 3 ? home : 0; }
}
