/** Double Dutch by street numbers. Plain numbers: nothing in here knows a park. */

/** Seconds between two slaps at first, and how much of that is left with every line of eight hops. */
export const BEAT = 60 / 97, QUICKER = 0.96;
/** Division Street, where it begins; every hop is fifty numbers, and Howard Street is the end of the city. */
export const HOME = 1200, HOP = 50, HOWARD = 7600;
/** How far from the slap a press may be, in seconds. */
export const WIDE = 0.11;
/** Presses that show how late this device is, and how much of that the judge forgives at most. */
const FIRST = 8, MOST = 0.09;

/** Where a street that runs aslant really crosses Halsted: between this hop and the next one there is one more slap. */
export const ASLANT: Record<number, string> = { 1550: 'Clybourn', 2400: 'Lincoln', 3100: 'Clark', 3800: 'Broadway' };
/** Every four hundred has a street, and a line. The first three are for whoever still waits. */
export const RHYME: [street: string, line: string][] = [
  ['Madison', 'Madison, Madison, nothing at all,'], ['Kinzie', "Kinzie's four hundred, keep off the wall,"], ['Chicago', "Chicago is eight, and the rope's on the ground,"],
  ['Division', 'Division is twelve, and here Clybourn comes round.'], ['North', 'North is sixteen, now tie up your shoe,'], ['Armitage', "Armitage, twenty, and I'm after you."], ['Fullerton', 'Fullerton, twenty-four, Lincoln cuts in,'],
  ['Diversey', 'Diversey, twenty-eight, Clark, and we spin.'], ['Belmont', 'Belmont is thirty-two, change for the L,'], ['Addison', 'Addison, thirty-six, Broadway as well.'], ['Irving Park', 'Irving Park, forty, the map has an end,'],
  ['Montrose', "Montrose is forty-four, don't stop now, friend."], ['Lawrence', 'Lawrence is forty-eight, way past our bedtime,'], ['Foster', 'Foster is fifty-two. That was the rhyme.'],
];
/** The big street one has reached, and the ones after the rhyme. */
export const street = (n: number) => { const k = Math.floor(n / 400); return k < RHYME.length ? RHYME[k][0] : k < 15 ? 'Bryn Mawr' : k < 16 ? 'Granville' : k < 17 ? 'Devon' : k < 18 ? 'Pratt' : k < 19 ? 'Touhy' : 'Howard'; };

export interface Slap { /** Seconds since the first one. */ t: number; /** The address it is worth. */ at: number; /** One more, for a street that runs aslant. */ extra?: string; /** Seconds until the next one. */ gap: number }
/** All slaps of a whole way north. */
export const SLAPS: Slap[] = (() => {
  const out: Slap[] = []; let t = 0;
  for (let n = HOME + HOP; n <= HOWARD; n += HOP) {
    const gap = BEAT * QUICKER ** Math.floor((n - HOME - HOP) / 400);
    if (ASLANT[n]) { out.push({ t, at: n, gap: gap / 2 }, { t: t + gap / 2, at: n, extra: ASLANT[n], gap: gap / 2 }); } else out.push({ t, at: n, gap });
    t += gap;
  }
  return out;
})();

/** One try. Time is seconds since the first slap that counts. */
export class Skip {
  /** The slap that is waited for. */
  i = 0; over = false; /** All the way. */ done = false;
  /** Why it ended, and when. */
  fault: 'late' | 'early' | null = null; end = 0;
  /** How far off each press was. */
  readonly off: number[] = [];
  private last = -9;
  constructor(readonly judge: Judge = new Judge()) {}

  get address() { return this.i ? SLAPS[this.i - 1].at : HOME; }
  /** The time by which the next press has to have come. */
  get until() { return this.i < SLAPS.length ? SLAPS[this.i].t + WIDE + this.judge.late : Infinity; }

  /** The button went down. True if it is a hop. */
  press(t: number): boolean {
    if (this.over || t - this.last < 0.07) return false; // a key that bounces
    this.run(t); if (this.over) return false;
    const e = t - this.judge.late - SLAPS[this.i].t; this.last = t;
    if (e < -WIDE) { this.stop('early', t); return true; } // the feet come down before the rope does
    this.off.push(e); this.judge.hear(e + this.judge.late); this.i++;
    if (this.i >= SLAPS.length) { this.over = this.done = true; this.end = t; }
    return true;
  }
  /** Time passes. */
  run(t: number) { if (!this.over && t > this.until) this.stop('late', this.until); }
  private stop(f: 'late' | 'early', t: number) { this.over = true; this.fault = f; this.end = t; }
}

/** What this device and this player are late by. The first presses of a session show it, after that it follows slowly. */
export class Judge {
  late = 0; private first: number[] = [];
  hear(off: number) {
    const f = this.first;
    if (f.length < FIRST) { f.push(off); const s = [...f].sort((a, b) => a - b), n = s.length, m = n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; this.late = Math.max(-MOST, Math.min(MOST, m)) * (n / FIRST); return; }
    this.late = Math.max(-MOST, Math.min(MOST, this.late + (off - this.late) * 0.06));
  }
}
