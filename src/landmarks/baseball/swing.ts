import { launch, MPH, type Ball } from './flight';

/** Pitches, and what a swing makes of them, for every game with a bat. Only numbers in here: nothing is drawn and no place is known.
 *  Places are given from the back tip of home plate: `f` metres toward centre field, `r` metres to the right of that line, `y` metres above the ground.
 *  Seconds, metres, mph, degrees. A `side` is 1 for a right-hander, who stands to the left of the plate and pulls to the left, and -1 for a left-hander. */
export type Side = 1 | -1;
const { abs, hypot, max, min, PI } = Math, D = PI / 180;
/** Straight lines between points. */
export const lerp = (x: number, P: readonly (readonly [number, number])[]) => { if (x <= P[0][0]) return P[0][1]; for (let i = 1; i < P.length; i++) if (x <= P[i][0]) { const [a, b] = P[i - 1], [c, d] = P[i]; return b + ((d - b) * (x - a)) / (c - a); } return P[P.length - 1][1]; };
/** About -1 to 1, rarely near the ends. */
export const bell = (r: () => number) => (r() + r() + r()) * (2 / 3) - 1;

// ------------------------------------------------------------------ the bat --
/** Seconds from the button to the ball, and how far in front of the tip of the plate they meet. */
export const SWING = 0.11, MEET = 0.75;
/** Where the bat waits when nobody moves it, and how far it can be moved: to the sides, up and down. It glides there at `glide` per second. */
export const MARK = { x: 0, y: 0.80, dx: 0.26, dy: 0.30, glide: 14 };
/** Share of the full exit speed by how early or late, for a baseball and for the big slow ball. Beyond the last one the bat meets nothing. */
export const TIMING: Record<'hard' | 'big', readonly (readonly [number, number])[]> = {
  hard: [[0.010, 1], [0.030, 0.915], [0.060, 0.74], [0.100, 0.52], [0.135, 0.32]],
  big: [[0.015, 1], [0.045, 0.92], [0.090, 0.75], [0.150, 0.50], [0.200, 0.32]],
};
/** How far the bat may be off (along it, across it), how forgiving it is, and where the ball goes. */
export const BAT = {
  hard: { dx: 0.20, dy: 0.10, wx: 0.13, wy: 0.085, at: 0.02, up: 16, lift: 420, side: -16, pull: 520 },
  big: { dx: 0.26, dy: 0.15, wx: 0.17, wy: 0.13, at: 0.01, up: 13, lift: 290, side: -14, pull: 380 },
};
/** Within this many seconds, and near the middle of the barrel, a hit is flush and gets a little more. */
export const FLUSH = 0.006;
export interface Hit { /** mph */ v: number; /** Degrees above level, and to the right of centre field. */ up: number; side: number; /** Backspin, radians a second. */ spin: number; flush: boolean }

/** A swing. `late` seconds after the right moment. `dx`, `dy`: ball minus bat, to the right and up, after the assist has taken its share. `r`: how far to the right the pitch is.
 *  Early pulls. Under the ball lifts it, over it makes a grounder. Null is a miss. */
export function contact(late: number, dx: number, dy: number, r: number, speed: number, rnd: () => number, make: 'hard' | 'big' = 'hard', side: Side = 1): Hit | null {
  const B = BAT[make], P = TIMING[make], e = abs(late);
  if (e > P[P.length - 1][0] || abs(dx) > B.dx || abs(dy) > B.dy) return null;
  const q = hypot(dx / B.wx, (dy - B.at) / B.wy), clean = max(0.3, 1 - 0.5 * max(0, q - 0.35) ** 1.25), flush = e < FLUSH && q < 0.3, up = B.up + B.lift * dy + 3.5 * bell(rnd);
  return { v: speed * lerp(e, P) * clean * (flush ? 1.05 : 1) * (1 + 0.02 * bell(rnd)), up, side: side * (B.side + B.pull * late + 30 * r * side + 3.5 * bell(rnd)), spin: max(-160, min(330, 60 + 7.42 * up)), flush };
}
/** The ball as it leaves the bat at x, y, z. `aim` is the heading from home over second base. */
export function off(h: Hit, x: number, y: number, z: number, aim: number, make: 'hard' | 'big' = 'hard'): Ball {
  const side = max(-95, min(95, h.side)) * D;
  return launch(x, y, z, aim, h.v * MPH, max(-35, min(80, h.up)) * D, side, h.spin, max(-0.35, min(0.35, side * 0.3)), make);
}
/** The bat is drawn this share of the way to the ball by itself. `h` is the number of home runs so far in a derby, `inning` 0 to 8. */
export const ASSIST = { practice: 0.6, derby: (h: number) => 0.6 - 0.25 * min(1, h / 25), nine: (inning: number) => 0.6 - 0.15 * (inning / 8), park: 0.5 };
/** Exit speed of a swing with everything right, before the kind of pitch. */
export const SPEED = 105;

/** A swing in two parts: when, and where the bat was. `off` is ball minus bat after the assist; null for a ball the bat could not have reached. */
export function verdict(late: number, dx: number, dy: number, hit: Hit | null, make: 'hard' | 'big' = 'hard', side: Side = 1): { when: string; where: string } {
  const e = abs(late), T = TIMING[make], B = BAT[make], word = late < 0 ? 'early' : 'late';
  if (hit?.flush) return { when: 'Flush', where: '' };
  const when = e <= T[0][0] ? 'On time' : `${e <= T[1][0] ? 'A hair' : e <= T[2][0] ? 'A little' : e <= T[3][0] ? 'Too' : 'Way too'} ${word}`;
  // The ball higher than the bat: the bat went under it. The best place is a little under the middle, so that is not worth a word.
  const u = (dy - B.at) / B.wy, a = (side * dx) / B.wx;
  const up = u > 0.95 ? 'well under it' : u > 0.42 ? 'under it' : u < -0.95 ? 'well over it' : u < -0.36 ? 'on top of it' : '', along = a > 0.85 ? 'off the end' : a < -0.85 ? 'off the hands' : '';
  if (!hit) return { when, where: e > T[T.length - 1][0] ? '' : abs(dy) > B.dy ? (dy > 0 ? 'under it' : 'over it') : abs(dx) > B.dx ? 'out of reach' : '' };
  return { when, where: abs(u) * 1.1 >= abs(a) ? up || along : along || up };
}
/** Both parts as one line. */
export const say = (v: { when: string; where: string }) => (v.where ? (v.when === 'On time' ? `On time, ${v.where}` : `${v.when}, ${v.where}`) : v.when);

// -------------------------------------------------------------- the pitches --
export type Kind = 'fastball' | 'sinker' | 'slider' | 'changeup' | 'curveball' | 'knuckler';
/** Seconds from hand to bat, fall in m/s² with the spin counted in, bend to the side in the middle of the way (negative comes back away from a right-hander),
 *  share of the exit speed; how the ball turns on its way (turns a second about the axes to the right, up, and along the way), and a colour for ring and trail. */
export interface Throw { name: string; time: number; fall: number; bend: number; speed: number; turn: [number, number, number]; tint: [number, number, number] }
export const PITCH: Record<Kind, Throw> = {
  fastball: { name: 'Fastball', time: 0.66, fall: 5.5, bend: 0, speed: 1, turn: [-9, 0, 0], tint: [0.97, 0.96, 0.92] },
  sinker: { name: 'Sinker', time: 0.70, fall: 8.5, bend: 0.12, speed: 0.98, turn: [-5, 6, 0], tint: [1, 0.46, 0.42] },
  slider: { name: 'Slider', time: 0.76, fall: 8, bend: -0.42, speed: 0.96, turn: [2, 0, 9], tint: [0.60, 0.90, 0.56] },
  changeup: { name: 'Change-up', time: 0.85, fall: 9.4, bend: 0.05, speed: 0.95, turn: [-4, 2, 0], tint: [0.55, 0.83, 1] },
  curveball: { name: 'Curveball', time: 0.97, fall: 13.4, bend: -0.24, speed: 0.93, turn: [8, 1, 0], tint: [1, 0.62, 0.74] },
  knuckler: { name: 'Knuckleball', time: 1.08, fall: 9, bend: 0, speed: 0.95, turn: [0.25, 0.1, 0], tint: [0.80, 0.70, 1] },
};
export const KINDS = Object.keys(PITCH) as Kind[];
/** The underhand lob of the 16-inch game: only gravity, slower the higher it goes. */
export const LOB: Throw = { name: 'Lob', time: 1.3, fall: 9.81, bend: 0, speed: 1, turn: [1.1, 0.2, 0], tint: [0.97, 0.96, 0.92] };

export interface Pitch {
  kind: Kind | 'lob';
  /** Seconds from the hand to the place where it is hit. */
  time: number;
  /** Where it comes over the plate. */
  y: number; r: number;
  /** The hand that lets it go: f, y, r. */
  from: [number, number, number];
  /** Where a knuckleball is in its wobble; never twice the same. */
  seed?: number;
  /** The last ball of a derby: gold, and it counts double. */
  gold?: boolean;
}
export const styleOf = (p: Pitch): Throw => (p.kind === 'lob' ? LOB : PITCH[p.kind]);
/** Where a pitcher's hand lets go when nobody says anything else: 1.25 m ahead of the rubber. The bodies in moves.ts give the exact place. */
export const HAND: [number, number, number] = [17.2, 1.87, -0.38];

/** One pitch of a kind. `w` is how far from the middle it may come, to the sides and up and down; `y` the middle. */
export function pitch(kind: Kind, rnd: () => number, w = 0.16, from = HAND, y = 0.84): Pitch {
  return { kind, time: PITCH[kind].time * (1 + 0.04 * bell(rnd)), y: y + w * (2 * rnd() - 1), r: w * (2 * rnd() - 1), from, seed: rnd() * 60 };
}
/** A lob from `from` that comes to y, r and goes up to `top` on its way. The higher, the longer it takes. */
export function lobbed(top: number, y: number, r: number, from: [number, number, number]): Pitch {
  const g = LOB.fall, t = Math.sqrt((2 * max(0.05, top - from[1])) / g) + Math.sqrt((2 * max(0.05, top - y)) / g);
  return { kind: 'lob', time: t, y, r, from };
}

/** Where a pitch is `t` seconds after it left the hand, written into `out` as f, y, r. It flies on past the plate. */
export function along(p: Pitch, t: number, out: [number, number, number]) {
  const q = styleOf(p), [F, Y, R] = p.from, u = t / p.time, up = (p.y - Y + 0.5 * q.fall * p.time * p.time) / p.time, c = u > 1 ? 4 * (1 - u) : 4 * u * (1 - u);
  out[0] = F + (MEET - F) * u;
  out[1] = Y + up * t - 0.5 * q.fall * t * t;
  if (out[1] < 0.05 && u > 1) { // behind the plate it hops, lower each time
    const d = (up + Math.sqrt(up * up + 2 * q.fall * (Y - 0.05))) / q.fall; let v = 0.38 * (q.fall * d - up), s = t - d;
    while (v > 0.3 && s > v / 4.905) { s -= v / 4.905; v *= 0.38; }
    out[1] = 0.05 + (v > 0.3 ? max(0, v * s - 4.905 * s * s) : 0);
  }
  out[2] = R + (p.r - R) * u + q.bend * c;
  if (p.kind === 'knuckler') { const s = p.seed ?? 0, w = 0.08 * min(1, c * 1.6); out[1] += w * (Math.sin(t * 9.1 + s) * 0.7 + Math.sin(t * 15.7 + s * 2.3) * 0.4); out[2] += w * (Math.sin(t * 7.3 + s * 1.7) * 0.8 + Math.sin(t * 13.1 + s * 0.6) * 0.4); }
  return out;
}
/** Which way a pitch breaks at the end, compared with a fastball: an angle in the picture of the batter, 0 to the right and a quarter turn up, and how strongly (0 to 1).
 *  A fastball breaks nowhere. */
export function breaks(p: Pitch): { a: number; k: number } {
  const q = styleOf(p);
  if (p.kind === 'lob' || p.kind === 'fastball') return { a: 0, k: 0 };
  if (p.kind === 'knuckler') return { a: -PI / 2 + Math.sin((p.seed ?? 0) * 3.1) * 0.9, k: 0.5 };
  const x = -4 * q.bend, y = -0.5 * (q.fall - PITCH.fastball.fall) * p.time * p.time;
  return { a: Math.atan2(y, x), k: min(1, hypot(x, y) / 1.6) };
}
