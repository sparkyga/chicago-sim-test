import type { Game } from '../../game/game';
import { WEAR, type Folk } from '../../render/people';
import type { Outcome } from './plate';
import { ASSIST, KINDS, pitch, type Kind, type Pitch } from './swing';

/** What a pitch has come to. */
export type Mark = 'homer' | 'hit' | 'out' | 'foul' | 'miss' | 'take';
/** What the boards show of a round. `last` is one word about the last pitch. */
export type View =
  | { mode: 'practice'; marks: Mark[]; hits: number; homers: number; longest: number; last: string }
  | { mode: 'derby'; homers: number; outs: number; longest: number; best: number; last: string }
  | { mode: 'nine'; /** Bases by inning, for those that are over. */ innings: number[]; inning: number; /** This inning has just ended, and `last` says how. */ ended: boolean; balls: number; strikes: number; bases: number; pitcher: string; last: string };

/** Three ways to bat. A round says which pitch comes next, counts, and knows when it is over; everything one sees and hears is in batting.ts. */
export type Mode = 'practice' | 'derby' | 'nine';
/** What a ball in play has come to. `feet` is its length, 0 for one that did not count, `mph` and `up` how it left the bat. */
export interface Result { mark: Mark; bases: number; feet: number; mph: number; up: number; caught: boolean; f: number; r: number; gold: boolean }
/** Ball in the air, or let go, or missed. */
export interface Tally { homers: number; hits: number; longest: number; hardest: number; swings: number; dots: { f: number; r: number; mark: Mark; gold: boolean }[] }

export abstract class Round {
  abstract readonly mode: Mode; abstract readonly title: string; abstract readonly under: string;
  /** Id in the list of games. */
  abstract readonly id: string;
  readonly t: Tally = { homers: 0, hits: 0, longest: 0, hardest: 0, swings: 0, dots: [] };
  over = false; last = '';
  constructor(protected g: Game, protected rnd: () => number) {}
  /** Share of the way that the bat takes by itself, and the part of a pitch's way without the ring. */
  get assist() { return ASSIST.practice as number; }
  get blind() { return 0; }
  /** Slower kinds of pitches come off the bat slower. */
  readonly even: boolean = true;
  abstract next(from: [number, number, number]): Pitch;
  /** A pitch nobody hit. */
  abstract idle(o: Outcome, strike: boolean): void;
  /** A ball in play is over. */
  landed(q: Result) {
    const t = this.t; t.hardest = Math.max(t.hardest, q.mph); t.dots.push({ f: q.f, r: q.r, mark: q.mark, gold: q.gold });
    if (q.mark === 'homer') t.homers += q.gold ? 2 : 1;
    if (q.mark === 'homer' || q.mark === 'hit') { t.hits++; t.longest = Math.max(t.longest, q.feet); }
    this.last = q.mark === 'homer' ? 'HOME RUN' : q.mark === 'foul' ? 'FOUL BALL' : q.mark === 'out' ? (q.caught ? 'CAUGHT' : 'OUT') : ['', 'BASE HIT', 'DOUBLE', 'TRIPLE'][q.bases] || 'BASE HIT';
    this.ball(q);
  }
  protected abstract ball(q: Result): void;
  abstract view(): View;
  abstract note(touch: boolean): string;
  /** What goes into the books. */
  abstract get score(): number;
  /** The big number of the card. */
  abstract big(): { big: string; unit: string; facts: [string, string][]; line: string };
}
const plural = (n: number, one: string, more = `${one}s`) => `${n} ${n === 1 ? one : more}`;

/** Ten pitches, and only the longest hit goes into the books. */
export class Practice extends Round {
  readonly mode = 'practice' as const; readonly title = 'Batting practice'; readonly under = ''; readonly id = 'homer';
  readonly marks: Mark[] = []; private bag: Kind[]; private easy: number;
  constructor(g: Game, rnd: () => number, first: boolean, seasoned: boolean) {
    super(g, rnd);
    // Straight ones first, then a mix without a pattern. A round never starts with a trick, and the very first one has more easy ones.
    const bag: Kind[] = first ? ['fastball', 'changeup', 'fastball', 'curveball', 'fastball', 'changeup', 'fastball'] : ['fastball', 'fastball', 'fastball', 'changeup', 'changeup', 'curveball', seasoned ? 'slider' : 'fastball', seasoned ? 'sinker' : 'changeup', seasoned && rnd() < 0.5 ? 'knuckler' : 'fastball'];
    if (!first) for (let i = bag.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [bag[i], bag[j]] = [bag[j], bag[i]]; }
    this.bag = bag; this.easy = 10 - bag.length;
  }
  next(from: [number, number, number]) {
    const n = this.marks.length;
    if (n < this.easy) { const p = pitch('fastball', this.rnd, 0.05, from); p.time *= 1.14; return p; }
    return pitch(this.bag[n - this.easy], this.rnd, 0.16, from);
  }
  idle(o: Outcome) { this.count(o.kind === 'miss' ? 'miss' : 'take'); if (o.kind === 'miss') this.t.swings++; this.last = o.kind === 'miss' ? 'SWUNG THROUGH IT' : 'LET IT GO'; }
  protected ball(q: Result) { this.t.swings++; this.count(q.mark); }
  private count(m: Mark) { this.marks.push(m); if (this.marks.length >= 10) this.over = true; }
  view(): View { const { t } = this; return { mode: 'practice', marks: this.marks, hits: t.hits, homers: t.homers, longest: t.longest, last: this.last }; }
  note(touch: boolean) { const n = this.marks.length, { hits, longest } = this.t; return touch ? `${Math.min(10, n + 1)} of 10, ${plural(hits, 'hit')}` : `Pitch ${Math.min(10, n + 1)} of 10, ${plural(hits, 'hit')}${longest ? `, longest ${longest} ft` : ''}`; }
  get score() { return this.t.longest; }
  big() { const { t } = this; return { big: t.longest ? String(t.longest) : '0', unit: 'ft', facts: [['Hits', `${t.hits} of 10`], ['Home runs', String(t.homers)], ['Hardest', t.hardest ? `${Math.round(t.hardest)} mph` : 'none']] as [string, string][], line: t.longest ? '' : 'Ten pitches, no damage done.' }; }
}

/** Ten outs. Every swing that is no home run is one. */
export class Derby extends Round {
  readonly mode = 'derby' as const; readonly title = 'Home run derby'; readonly under = 'Ten outs. Every swing that is not a home run is one.'; readonly id = 'derby';
  outs = 0; private let = 0;
  /** The next pitch is a gold one. */
  golden = false;
  get assist() { return ASSIST.derby(this.t.homers); }
  /** Harder with every home run up to 25. */
  private get tough() { return Math.min(1, this.t.homers / 25); }
  next(from: [number, number, number]) {
    const h = this.t.homers, x = this.rnd(), kind: Kind = h >= 16 && x < 0.2 ? 'curveball' : h >= 8 && x < 0.45 ? 'changeup' : 'fastball', p = pitch(kind, this.rnd, 0.15 + 0.12 * this.tough, from);
    p.gold = this.golden;
    return p;
  }
  idle(o: Outcome) {
    if (o.kind === 'miss') { this.t.swings++; this.out('SWUNG THROUGH IT'); return; }
    // Waiting is free, but not for ever.
    if (++this.let >= 4) { this.let = 0; this.out('TOO LONG'); } else this.last = 'LET IT GO';
  }
  private out(w: string) { this.outs++; this.last = w; if (this.outs >= 10) this.over = true; }
  protected ball(q: Result) { this.t.swings++; this.let = 0; if (q.mark !== 'homer') this.out(this.last); }
  view(): View { return { mode: 'derby', homers: this.t.homers, outs: this.outs, longest: this.t.longest, best: this.g.games.best('derby') ?? 0, last: this.last }; }
  note(touch: boolean) { const { homers } = this.t; return touch ? `${homers} HR, ${plural(this.outs, 'out')}` : `${plural(homers, 'home run')}, ${plural(this.outs, 'out')}${this.outs === 9 ? ', gold counts double' : ''}`; }
  get score() { return this.t.homers; }
  big() { const { t } = this; return { big: String(t.homers), unit: t.homers === 1 ? 'home run' : 'home runs', facts: [['Longest', t.longest ? `${t.longest} ft` : 'none'], ['Hardest', t.hardest ? `${Math.round(t.hardest)} mph` : 'none'], ['Swings', String(t.swings)]] as [string, string][], line: t.homers ? '' : 'Ten outs in a row. That is also a kind of rhythm.' }; }
}

/** Nine pitchers, one an inning, each with more to throw than the one before. All of them are made up. */
export interface Arm { name: string; line: string; kinds: Kind[]; folk: Folk; scale: number }
const arm = (name: string, line: string, kinds: Kind[], skin: number, hair: number, scale: number, wear = 0): Arm => ({ name, line, kinds, scale, folk: { skin, hair, top: 0x8d9296, low: 0xb3b2ac, accent: 0x5b3a2e, wear: WEAR.cap | wear } });
export const ARMS: Arm[] = [
  arm('Porch Light', 'Always on. Throws two pitches, both of them polite.', ['fastball', 'changeup'], 0xe3ad88, 0x4e3020, 1.0),
  arm('Second Shift', 'Comes in at three, clocks out at eleven.', ['fastball', 'sinker'], 0x9a6038, 0x1f1a19, 1.06),
  arm('Cold Cuts', 'Everything sliced thin.', ['fastball', 'slider', 'changeup'], 0xf3cfb3, 0xa5482a, 1.02),
  arm('The Dentist', 'You will feel a small fastball.', ['fastball', 'curveball', 'sinker'], 0x704327, 0x1f1a19, 1.08),
  arm('Overdue', 'The ball gets there. Not when it said it would.', ['changeup', 'knuckler', 'curveball', 'fastball'], 0xc78a5f, 0xa9a7a3, 0.98),
  arm('Mitten', 'Learned to throw in January.', ['fastball', 'slider', 'sinker', 'curveball'], 0xe3ad88, 0xd8b36a, 1.05, WEAR.longHair),
  arm('Paperwork', 'Works the corners and files everything.', ['fastball', 'slider', 'curveball', 'changeup', 'sinker'], 0x4b2c1c, 0x1f1a19, 1.0),
  arm('The Landlord', 'Nobody stays on base for free.', ['fastball', 'sinker', 'slider', 'curveball', 'changeup'], 0xc78a5f, 0x2c1f18, 1.1),
  arm('Old Weather', 'Six pitches, and a forecast for each of them.', [...KINDS], 0x9a6038, 0xa9a7a3, 1.03),
];

/** Nine at-bats: balls, strikes and fouls, and a field full of people who do not want one to get on. Bases count. */
export class Nine extends Round {
  readonly mode = 'nine' as const; readonly title = 'Nine at-bats'; readonly under = 'One an inning, nine pitchers. Bases count.'; readonly id = 'nine'; readonly even = false;
  inning = 0; balls = 0; strikes = 0; bases = 0; readonly innings: number[] = []; walks = 0; outs = 0; strikeouts = 0;
  /** What has just ended this at-bat, if something has. */
  done: 'hit' | 'out' | 'walk' | 'strikeout' | null = null;
  get arm() { return ARMS[Math.min(8, this.inning)]; }
  get assist() { return ASSIST.nine(Math.min(8, this.inning)); }
  /** In the last inning the ring is there only for the last 45 % of the way. */
  get blind() { return 0.55 * (Math.min(8, this.inning) / 8); }
  next(from: [number, number, number]) {
    const { rnd } = this, k = this.arm.kinds, kind = rnd() < 0.36 ? k[0] : k[Math.floor(rnd() * k.length)], strike = rnd() < 0.75 - 0.15 * (this.inning / 8), p = pitch(kind, rnd, 0.24, from);
    this.done = null;
    p.r = strike ? 0.24 * (2 * rnd() - 1) : (rnd() < 0.5 ? 1 : -1) * (0.27 + 0.12 * rnd()); p.y = 0.8 + (strike ? 0.27 : 0.4) * (2 * rnd() - 1);
    return p;
  }
  idle(o: Outcome, strike: boolean) {
    if (o.kind === 'miss') { this.t.swings++; this.strikes++; this.last = 'SWUNG THROUGH IT'; } else if (strike) { this.strikes++; this.last = 'STRIKE'; } else { this.balls++; this.last = 'BALL'; }
    if (this.strikes > 2) { this.strikeouts++; this.last = o.kind === 'miss' ? 'STRUCK OUT' : 'STRUCK OUT LOOKING'; this.end('strikeout', 0); } else if (this.balls > 3) { this.walks++; this.last = 'WALK'; this.end('walk', 1); }
  }
  protected ball(q: Result) { this.t.swings++; if (q.mark === 'foul') { if (this.strikes < 2) this.strikes++; return; } if (!q.bases) this.outs++; this.end(q.bases ? 'hit' : 'out', q.bases); }
  private end(what: NonNullable<Nine['done']>, bases: number) { this.done = what; this.bases += bases; this.innings.push(bases); this.inning++; this.balls = this.strikes = 0; if (this.inning > 8) this.over = true; }
  /** What has just happened belongs to the pitcher it happened to, until the next one is announced. */
  view(): View { const ended = !!this.done && !this.over, inning = this.inning - (ended ? 1 : 0); return { mode: 'nine', innings: this.innings, inning, ended, balls: this.balls, strikes: this.strikes, bases: this.bases, pitcher: ARMS[Math.min(8, inning)].name, last: this.last }; }
  note(touch: boolean) {
    const ended = !!this.done && !this.over, n = Math.min(9, this.inning + (ended ? 0 : 1)), c = `${this.balls}-${this.strikes}`, b = plural(this.bases, 'base');
    return ended ? `Inning ${n}, ${b}` : touch ? `Inning ${n}, ${c}, ${b}` : `Inning ${n}, count ${c}, ${b}`;
  }
  get score() { return this.bases; }
  big() { const { t } = this; return { big: String(this.bases), unit: this.bases === 1 ? 'base' : 'bases', facts: [['Hits', String(t.hits)], ['Home runs', String(t.homers)], ['Walks', String(this.walks)], ['Strikeouts', String(this.strikeouts)], ['Hardest', t.hardest ? `${Math.round(t.hardest)} mph` : 'none']] as [string, string][], line: this.bases ? '' : 'Nine up, nine down. The other side sends flowers.' }; }
}
