/** The numbers behind w2-baseball.md and w2-ballhawk.md, tried out with made-up players (new: 60 ms off and does not aim; okay: 37 ms, aims 7 times of 10, 8 cm off;
 *  good: 25 ms, 5.5 cm; ace: 17 ms, 4 cm). Not game code: take the numbers over into src/landmarks/baseball/. Units: seconds, metres, mph, degrees. */

const lerp = (x: number, P: [number, number][]) => { if (x <= P[0][0]) return P[0][1]; for (let i = 1; i < P.length; i++) if (x <= P[i][0]) { const [a, b] = P[i - 1], [c, d] = P[i]; return b + ((d - b) * (x - a)) / (c - a); } return P[P.length - 1][1]; };
const bell = (r: () => number) => (r() + r() + r()) * (2 / 3) - 1; // about -1 to 1, rarely near the ends

/** Share of the full exit speed by how early or late, for a hardball and for the big slow ball. */
export const TIMING: Record<'hard' | 'big', [number, number][]> = {
  hard: [[0.010, 1], [0.030, 0.915], [0.060, 0.74], [0.100, 0.52], [0.135, 0.32]],
  big: [[0.015, 1], [0.045, 0.92], [0.090, 0.75], [0.150, 0.50], [0.200, 0.32]],
};
/** How far the bat may be off (along it, across it), how forgiving it is, where the ball goes. */
const BALL = {
  hard: { dx: 0.20, dy: 0.10, wx: 0.13, wy: 0.085, at: 0.02, up: 16, lift: 420, side: -16, pull: 520 },
  big: { dx: 0.26, dy: 0.15, wx: 0.17, wy: 0.13, at: 0.01, up: 13, lift: 290, side: -14, pull: 380 },
};
export interface Out { v: number; up: number; side: number; spin: number; flush: boolean }
/** A swing. `late` seconds after the right moment. `dx`, `dy`: ball minus bat, to the right and up, after the assist has taken its share. `r`: how far outside the pitch is.
 *  For a right-hander; mirror `r`, `dx` and `side` for a left-hander. Null is a miss. */
export function contact(late: number, dx: number, dy: number, r: number, speed: number, rnd: () => number, kind: 'hard' | 'big' = 'hard'): Out | null {
  const B = BALL[kind], P = TIMING[kind], e = Math.abs(late);
  if (e > P[P.length - 1][0] || Math.abs(dx) > B.dx || Math.abs(dy) > B.dy) return null;
  const q = Math.hypot(dx / B.wx, (dy - B.at) / B.wy), clean = Math.max(0.3, 1 - 0.5 * Math.max(0, q - 0.35) ** 1.25), flush = e < 0.006 && q < 0.3, up = B.up + B.lift * dy + 3.5 * bell(rnd);
  return { v: speed * lerp(e, P) * clean * (flush ? 1.05 : 1) * (1 + 0.02 * bell(rnd)), up, side: B.side + B.pull * late + 30 * r + 3.5 * bell(rnd), spin: Math.max(-160, Math.min(330, 60 + 7.42 * up)), flush };
}
/** The assist takes this share of the way from the bat to the ball by itself. `h` is the number of home runs so far in a derby, `inning` 0 to 8. */
export const ASSIST = { practice: 0.6, derby: (h: number) => 0.6 - 0.25 * Math.min(1, h / 25), nine: (inning: number) => 0.6 - 0.15 * (inning / 8), park: 0.5 };

/** Pitches: seconds from hand to bat, fall in m/s² with the spin counted in, bend to the side in the middle of the way (negative comes back away from a right-hander), share of the exit speed. */
export const PITCH = {
  fastball: { time: 0.66, fall: 5.5, bend: 0, speed: 1 }, sinker: { time: 0.70, fall: 8.5, bend: 0.12, speed: 0.98 }, slider: { time: 0.76, fall: 8, bend: -0.42, speed: 0.96 },
  changeup: { time: 0.85, fall: 9.4, bend: 0.05, speed: 0.95 }, curveball: { time: 0.97, fall: 13.4, bend: -0.24, speed: 0.93 }, knuckler: { time: 1.08, fall: 9, bend: 0, speed: 0.95 /* wobbles 8 cm, never twice the same */ },
};

/** Strikeout: what a batter at the box expects, and how well they see. */
export class Hitter {
  t = 0.62; x = 0; y = 0.8;
  constructor(readonly n: number) {}
  /** Batters come by age. The first one sees next to nothing and swings at anything and hits softly, the tenth is somebody's uncle. A pitch that hangs (let go more than 20 ms off) is seen better. */
  eye(hang: number) { return Math.min(0.95, Math.min(0.75, 0.05 * this.n) + 0.35 * hang); }
  get power() { return Math.min(84, 54 + 3 * this.n); }
  /** Decide and swing at a pitch that takes `t` and crosses at x, y. Null: lets it go. */
  swing(t: number, x: number, y: number, hang: number, strikes: number, rnd: () => number) {
    const e = this.eye(hang), g = () => 1.7 * bell(rnd), px = x + (this.x - x) * (1 - e) * 0.6 + 0.04 * g(), py = y + (this.y - y) * (1 - e) * 0.6 + 0.04 * g(), good = Math.abs(px) < 0.30 && py > 0.44 && py < 1.16;
    const go = rnd() < (good ? (strikes > 1 ? 0.95 : 0.8) : strikes > 1 ? 0.3 : 0.12), young = Math.max(0, 1 - this.n / 9), late = (this.t - t) * (1 - e) + (0.03 + 0.06 * young) * g(), dx = (x - this.x) * (1 - e) * 0.75 + (0.03 + 0.05 * young) * g(), dy = (y - this.y) * (1 - e) * 0.45 + 0.018 + (0.02 + 0.03 * young) * g();
    // What was seen is remembered: 0.55 of the way from what was expected.
    this.t += (t - this.t) * 0.55; this.x += (x - this.x) * 0.55; this.y += (y - this.y) * 0.55;
    if (!go) return null;
    return Math.abs(late) > 0.115 || Math.abs(dx) > 0.17 || Math.abs(dy) > 0.075 ? ('miss' as const) : contact(late, dx, dy, 0, this.power, rnd);
  }
}
/** The player's four pitches: seconds, drop below a straight line and break to the side at the box. */
export const THROW = { heater: { t: 0.56, drop: 0, side: 0 }, letup: { t: 0.80, drop: 0.12, side: 0 }, curve: { t: 0.72, drop: 0.50, side: 0.12 }, slider: { t: 0.64, drop: 0.12, side: 0.42 } };
/** Letting go `e` seconds off: below 20 ms the pitch goes where it was aimed; above that it hangs: slower by up to 12 % and drawn up to 80 % of the way to the middle. */
export const hang = (e: number) => Math.max(0, Math.min(1, (Math.abs(e) - 0.02) / 0.05));
