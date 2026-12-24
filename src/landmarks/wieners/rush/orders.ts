/** What people order at the window, and in which order it comes. Written by hand: chance makes patterns that nobody can hum. */

/** The seven toppings, from left to right on the counter and one after the other on a hot dog. */
export const TUBS = ['mustard', 'relish', 'onion', 'tomato', 'pickle', 'peppers', 'salt'] as const;
export const N = TUBS.length;

export interface Order {
  /** One letter for each tub: x is ordered, . is not. */
  line: string;
  /** What Ro calls: the first time in a shift, and short after that. */
  long: string; short: string;
  /** 0 for everything, then harder and harder. */
  level: number;
}
/** What one dog gets. `red`: somebody adds "and ketchup". Then hands off, unless it is a child, who gets it. */
export interface Job { order: Order; red?: 'and' | 'kid' }

const o = (level: number, line: string, short: string, more = ''): Order => ({ level, line, short, long: more.startsWith('Everything') ? more : `${short}${more && ' '}${more}` });
/** All 24, from easy to hard: one thing left out; two neighbours, or hardly anything; two apart; only a few, and none where one expects it. */
export const ORDERS: readonly Order[] = [
  o(0, 'xxxxxxx', 'Everything.'),
  o(1, 'xx.xxxx', 'No onion.', 'Everything, no onion.'),
  o(1, 'xxxxx.x', 'No peppers.', 'Everything, no peppers.'),
  o(1, 'xxx.xxx', 'No tomato.', 'Everything, no tomato.'),
  o(1, 'x.xxxxx', 'No relish.', 'Everything, no relish. It glows.'),
  o(1, 'xxxxxx.', 'No salt.', 'Everything, no salt. They are salty enough.'),
  o(1, '.xxxxxx', 'No mustard.', 'Everything, no mustard. I did not ask.'),
  o(2, 'xxxx..x', 'No pickle, no peppers.', 'Everything, hold the pickle, hold the peppers.'),
  o(2, 'xx..xxx', 'No onion, no tomato.', 'They have a date.'),
  o(2, 'x......', 'Just mustard.', 'They are from out of town.'),
  o(2, '.......', 'Plain.', 'Nothing. Hands off.'),
  o(2, 'xx.....', 'Mustard and relish.', 'Then stop.'),
  o(2, '..xxxx.', 'Onion to peppers.', 'That is a salad.'),
  o(3, 'xx.xx.x', 'No onion, no peppers.', 'They have a meeting.'),
  o(3, 'x.xxx.x', 'No relish, no peppers.', 'Nothing small and green.'),
  o(3, 'x.x.x.x', 'Every other one.', 'From the mustard on.'),
  o(3, 'x.xx.xx', 'No relish, no pickle.', 'One cucumber was too many.'),
  o(3, 'xxx.x.x', 'No tomato, no peppers.', 'Nothing red, nothing hot.'),
  o(3, 'x..xx..', 'Mustard, tomato, pickle.', 'They wrote it down.'),
  o(4, '.x..xx.', 'Only what is green.'),
  o(4, 'x..x..x', 'Mustard, tomato, salt.', 'Like a waltz.'),
  o(4, '.x.x.x.', 'Relish, tomato, peppers.', 'The other half.'),
  o(4, '..x.x.x', 'Onion, pickle, salt.', 'Only what crunches.'),
  o(4, '.xx.xx.', 'Relish, onion. Pickle, peppers.'),
];
export const EVERYTHING = ORDERS[0];
const PLAIN = ORDERS.find((q) => q.line === '.......')!, MUSTARD = ORDERS.find((q) => q.line === 'x......')!;

/** Dogs in one round of the tune, a blues of twelve bars. It ends with everything, so that there is something to look forward to. */
export const CHORUS = 6;
const PLAN = [[0, 1, 1, 1, 1], [1, 2, 1, 2, 2], [1, 2, 3, 1, 3], [2, 3, 3, 2, 3], [3, 4, 2, 4, 3], [4, 3, 4, 3, 4]];
/** From this dog on, counted from 0, the slip is turned over as soon as the dog moves. */
export const BLIND = 12;

/** Deals out the orders of a shift. Every level goes round before one of it comes again. */
export class Chart {
  private heaps: Order[][] = [];
  /** The next dogs with a red bottle, and the next one for a child. */
  private red = 9; private kid = 15; private kids = 0; private last: Order | null = null;
  /** `rnd` gives 0 to 1. `first`: nobody here has ever done this. */
  constructor(private rnd: () => number, private first = false) {}

  private heap(level: number) {
    const h = (this.heaps[level] ??= []);
    if (!h.length) { h.push(...ORDERS.filter((q) => q.level === level)); for (let i = h.length - 1; i > 0; i--) { const j = Math.floor(this.rnd() * (i + 1)); [h[i], h[j]] = [h[j], h[i]]; } }
    return h;
  }

  /** The next one of a level, but not the one that has just been. */
  private deal(level: number) { const h = this.heap(level); let o = h.pop()!; if (o === this.last) { const p = this.heap(level).pop()!; this.heaps[level].push(o); o = p; } return o; }

  /** The job for dog number `n`, counted from 0. Ask for one after the other. */
  job(n: number): Job { const j = this.next(n); this.last = j.order; return j; }
  private next(n: number): Job {
    if (this.first && n < 3) return { order: EVERYTHING };
    // The first thing ever left out is the onion: a hole in the middle of the tune.
    if (this.first && n === 3) { const h = this.heap(1); return { order: h.splice(h.indexOf(ORDERS[1]), 1)[0] }; }
    if (n === this.kid) { this.kid += 9 + Math.floor(this.rnd() * 5); this.red = Math.max(this.red, n + 2); const o = this.kids++ % 2 ? MUSTARD : PLAIN; return { order: o === this.last ? (o === PLAIN ? MUSTARD : PLAIN) : o, red: 'kid' }; }
    const order = n % CHORUS === CHORUS - 1 ? EVERYTHING : this.deal(PLAN[Math.min(PLAN.length - 1, Math.floor(n / CHORUS))][n % CHORUS]);
    // Now and then somebody says it. Never on a plain one: there it is always a child.
    if (n < this.red || order === PLAIN) return { order };
    this.red = n + 4 + Math.floor(this.rnd() * 4);
    if (this.red === this.kid) this.red++;
    return { order, red: 'and' };
  }
  /** Another one that is just as hard. */
  other(j: Job): Job { const l = ORDERS.filter((q) => q.level === j.order.level && q !== j.order); return { order: l.length ? l[Math.floor(this.rnd() * l.length)] : j.order }; }
}
