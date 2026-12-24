import { dice } from '../shows/kit';

/** The part of the wall that is played on, in windows. */
export const WIDE = 12, HIGH = 28;
export type Way = 0 | 1 | 2 | 3;
/** Up, right, down, left. Rows count upwards, as floors do. */
const STEP: [number, number][] = [[0, 1], [1, 0], [0, -1], [-1, 0]];
/** Windows a second at first, how much quicker with every five cars, and at most. */
const SPEED = 5, MORE = 1.25, TOP = 10;

/** A train on a wall. Whatever leaves on one side comes in on the other, that is why it is called the Loop. Every passenger adds a car. Nothing in here knows a tower. */
export class Loop {
  /** The windows of the train, front first. */
  readonly train: number[];
  way: Way = 0;
  /** Where somebody waits, or -1 when there is no window left to wait in. */
  rider: number;
  /** It stands until it is told where to go first. */
  going = false; over = false;
  private left = 0; private turns: Way[] = []; private roll: () => number;

  /** `low`: nobody waits below this row, where thumbs are on an upright phone. */
  constructor(seed = 1, private low = 0) {
    this.roll = dice(1 + (Math.abs(Math.floor(seed)) % 2147483646));
    this.train = [Loop.at(5, 9)]; this.rider = Loop.at(5, 17);
  }
  static at = (x: number, y: number) => ((y + HIGH) % HIGH) * WIDE + ((x + WIDE) % WIDE);
  static next(c: number, w: Way) { const [x, y] = STEP[w]; return Loop.at((c % WIDE) + x, Math.floor(c / WIDE) + y); }

  get cars() { return this.train.length - 1; }
  get full() { return this.rider < 0; }
  /** Windows a second. */
  get speed() { return Math.min(TOP, SPEED * MORE ** Math.floor(this.cars / 5)); }

  /** Turn, at the next window. What is pressed quickly one after the other all counts, a window each. */
  turn(w: Way) {
    if (this.over) return;
    const from = this.turns.at(-1) ?? this.way;
    if (!this.going) { this.going = true; this.way = w; this.left = 0.5; return; }
    if (w === from || ((w + 2) % 4 === from && this.cars > 0) || this.turns.length > 2) return;
    this.turns.push(w);
  }

  /** Let time pass. `each` hears of every window the train enters, and whether somebody got on. */
  run(dt: number, each?: (got: boolean) => void) {
    if (!this.going || this.over) return;
    // Counted in windows, so that a change of speed never makes one longer or shorter than it should be.
    this.left -= dt * this.speed;
    while (this.left <= 1e-9 && !this.over) { const got = this.step(); if (this.over) return; each?.(got); this.left += 1; }
  }

  private step(): boolean {
    this.way = this.turns.shift() ?? this.way;
    const { train: T } = this, to = Loop.next(T[0], this.way), got = to === this.rider;
    // The last car leaves its window in the same moment, unless one is added.
    const i = T.indexOf(to);
    if (i >= 0 && (got || i < T.length - 1)) { this.over = true; return false; }
    if (!got) T.pop();
    T.unshift(to);
    if (got) { this.rider = this.wait(); if (this.rider < 0) this.over = true; }
    return got;
  }

  /** The next one waits in some dark window, not right in front of the train. */
  private wait(): number {
    const on = new Set(this.train), free: number[] = [], h = this.train[0], ahead = new Set([1, 2].map((n) => { let c = h; for (let i = 0; i < n; i++) c = Loop.next(c, this.way); return c; }));
    for (let c = 0; c < WIDE * HIGH; c++) if (!on.has(c)) free.push(c);
    const far = free.filter((c) => !ahead.has(c) && c >= this.low * WIDE), l = far.length ? far : free;
    return l.length ? l[Math.floor(this.roll() * l.length)] : -1;
  }
}
