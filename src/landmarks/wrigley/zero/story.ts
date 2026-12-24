/** Nothing to nothing: what the hand-turned scoreboard shows at each second. Everything here is worked out from the time alone and remembers nothing, so any
 *  moment can be drawn by itself, and a slow phone leaves out pictures and not the story. In pixels of the face, 1280 by 480. */
const { sin, cos, PI, min, max, exp, floor, abs } = Math;

export const W = 1280, H = 480;
/** Ten slots in a row: nine innings and one more. */
export const SLOT = { n: 10, w: 128, y: 34, h: 204, /** The plate in it. */ pw: 104, ph: 154, top: 6 };
/** The lamps for ball, strike and out. */
export const LAMPS = { y: 250, r: 8 };
/** The field of small plates. */
export const FIELD = { cols: 30, rows: 8, y: 264, w: W / 30, h: 27 };
/** When the whole board turns over, plate by plate: from, how long. The same 240 plates, as large as the board. */
export const WAVES = { open: [0.5, 1.7], ten: [98, 2.5], end: [105.7, 1.5] } as const;
export const LENGTH = 113.6, TURN = 0.15;
/** Seconds of the scenes. */
export const AT = { zero: 8, pairs: 16, belt: 26, six: 36, years: 44, sevens: 62, rain: 70, one: 87.2, ten: 98, flag: 100.9, end: 107.4 } as const;

export const slotX = (n: number) => SLOT.w * (n - 0.5);
export const BASE = SLOT.y + SLOT.top + SLOT.ph;

// ---------------------------------------------------------------- how things move
const smooth = (k: number) => { k = min(1, max(0, k)); return k * k * (3 - 2 * k); };
/** From key to key, softly. */
export function keys(t: number, ...l: (readonly [number, number])[]) { if (t <= l[0][0]) return l[0][1]; for (let i = 1; i < l.length; i++) if (t < l[i][0]) { const [a, u] = l[i - 1], [b, v] = l[i]; return u + (v - u) * smooth((t - a) / (b - a)); } return l[l.length - 1][1]; }
/** Something that was hit at `at` swings and comes to rest. */
export const ring = (t: number, at: number, size: number, beats = 2.4, damp = 3.2) => (t < at ? 0 : size * exp(-damp * (t - at)) * sin(2 * PI * beats * (t - at)));

/** A big plate. `rot` leans it about its lower edge in radians, `swing` hangs it crooked from its upper one, `face` turns it a little to the side: -1 left, 1 right. */
export interface Actor { s: string; x: number; y: number; rot: number; swing: number; sx: number; sy: number; face: number; gold: boolean; /** How much of it is still below, 0 to 1. */ down: number; /** Belt around a zero: 1 is an eight. */ belt: number; buckle: boolean; /** Turned about its middle. */ spin: number; /** Turning over from blank: 0 edge on, 1 there. */ flip: number; dim: number }
const actor = (s: string, slot: number, o: Partial<Actor> = {}): Actor => ({ s, x: slotX(slot), y: BASE, rot: 0, swing: 0, sx: 1, sy: 1, face: 0, gold: false, down: 0, belt: 0, buckle: false, spin: 0, flip: 1, dim: 0, ...o });

const HOP = 0.4;
/** Steps from slot to slot: it crouches, leaps, lands and settles. `[second it leaves the ground, slot it goes to]`. */
function walk(t: number, from: number, steps: readonly (readonly [number, number])[], long = HOP) {
  let x = slotX(from), y = 0, sy = 1, rot = 0;
  for (const [at, to] of steps) {
    const a = x, b = slotX(to), way = Math.sign(b - a);
    if (t < at - 0.16) break;
    if (t < at) { const k = smooth((t - at + 0.16) / 0.16); sy = 1 - 0.09 * k; rot = -0.05 * way * k; break; }
    if (t < at + long) { const k = (t - at) / long, e = k * k * (3 - 2 * k) * 0.5 + k * 0.5; x = a + (b - a) * e; y = -4 * 24 * k * (1 - k); sy = 1 + 0.05 * sin(k * PI); rot = way * (0.09 * sin(k * PI) - 0.05 * (1 - k)); return { x, y, sy, rot }; }
    x = b; const q = t - at - long; sy = 1 - 0.10 * exp(-9 * q) * cos(q * 19); rot = 0.05 * way * exp(-6 * q) * cos(q * 15);
  }
  return { x, y, sy, rot };
}
/** Up on the spot: a start, or joy. */
const hop = (t: number, at: number, high = 12, long = 0.26) => (t < at || t > at + long ? 0 : -high * 4 * ((t - at) / long) * (1 - (t - at) / long));

// ---------------------------------------------------------------- the years
export const FIRST = 1908, LAST = 2015, GOAT = 1945;
/** Second at which the plates show a year: slowly at first, then so fast that nobody can read them. One is held for a beat. */
const YEAR: number[] = (() => { const l = [AT.years + 0.5]; let t = AT.years + 2.4, d = 0.8; for (let y = FIRST + 1; y <= LAST; y++) { l.push(t); if (y === GOAT) { t += 1; d = 0.12; } else { t += d; d = max(0.052, d * (y < GOAT ? 0.89 : 0.975)); } } return l; })();
export const yearAt = (n: number) => YEAR[n];
export const YEARS_END = YEAR[YEAR.length - 1];
const year = (t: number) => { let a = 0, b = YEAR.length - 1; if (t < YEAR[0]) return -1; while (a < b) { const m = (a + b + 1) >> 1; if (YEAR[m] <= t) a = m; else b = m - 1; } return a; };

/** Beats of the organ while everybody stretches: four bars of three. */
export const STRETCH = { from: 63.3, beat: 0.46 };
const lean = (t: number) => { const b = (t - STRETCH.from) / STRETCH.beat; if (b < 0 || b > 12.6) return 0; const bar = floor(b / 3), k = smooth(((b % 3) + 0.15) / 1.5), side = (n: number) => (n < 0 || n > 3 ? 0 : n % 2 ? 1 : -1); return side(bar - 1) + (side(bar) - side(bar - 1)) * k; };

/** Steps of the one: it takes its time, stops at the seventh, goes back, and comes on after all. */
export const STEPS = [[88.7, 2], [89.4, 3], [90.1, 4], [90.8, 5], [91.5, 6], [92.2, 7], [93.75, 6], [95.1, 7], [95.7, 8], [96.3, 9]] as const;
export const TOGETHER = 97.0;
/** When something snaps, squeaks, is hung or goes: for the hands and the sound. */
export const MOMENTS = { hung: 8.3, push: [10.5, 11.7], pat: 13.0, two: 16.4, four: 18.3, away: [21.6, 23.2], seven: 26.2, belt: 28.0, tight: [28.7, 29.35], look: 30.6, near: 31.3, creak: 32.1, snap: 33.0, back: 34.2, gone: 35.0, six: 36.4, turn: [39.7, 41.9], nine: 43.0, blank: 70.05, roof: [71.4, 86.2], rise: 87.4, swap: 108.7 } as const;
const M = MOMENTS;

/** The zero in the tenth. */
function zero(t: number): Actor | null {
  if (t < M.hung || t > WAVES.ten[0]) return null;
  const z = actor('0', 10, { gold: true, flip: min(1, (t - M.hung) / TURN) });
  // Hung crooked; a hand pushes it, too far, and back again.
  z.swing = t < M.push[0] ? 0.17 + ring(t, M.hung + 0.1, 0.12, 1.7, 2.6) : t < M.push[1] ? keys(t, [M.push[0], 0.17], [M.push[0] + 0.5, -0.07]) + ring(t, M.push[0] + 0.5, -0.02, 2, 3) : keys(t, [M.push[1], -0.07], [M.push[1] + 0.35, 0]) + ring(t, M.push[1] + 0.35, 0.012, 2.4, 3.5);
  // It looks at whoever arrives, and after whoever goes.
  z.face = keys(t, [14.0, 0], [14.5, -1], [15.3, -1], [15.7, 0], [16.9, 0], [17.3, -1], [24.4, -1], [25.0, 0], [26.7, 0], [27.0, -1], [27.6, -1], [27.9, 0], [29.9, 0], [30.3, -0.8], [35.4, -1], [36.0, 0], [36.9, 0], [37.3, -1], [43.5, -1], [44.1, 0], [46.4, 0], [47.0, -0.6], [61.6, -0.6], [62.4, -1], [69.6, -0.6], [70.4, 0], [87.7, 0], [88.1, -1], [97.4, -1], [97.7, 0]);
  z.rot = keys(t, [17.0, 0], [17.5, -0.05], [20.6, -0.05], [21.4, -0.02], [22.8, -0.08], [24.4, -0.08], [25.2, 0], [30.0, 0], [30.4, 0.05], [31.5, 0.05], [31.9, -0.05], [33.0, -0.05], [33.2, 0.03], [34.0, 0], [34.6, -0.09], [35.7, -0.07], [36.4, 0], [37.4, 0], [37.8, -0.07], [39.6, -0.07], [41.9, 0.035], [43.2, 0.035], [44.2, 0], [71.8, 0], [72.6, 0.04], [86.0, 0.04], [86.6, 0], [88.2, 0], [88.5, -0.05], [92.4, -0.08], [93.7, -0.08], [94.2, 0.03], [95.0, 0.03], [95.3, -0.05], [96.7, -0.03], [97.1, -0.07], [97.6, 0]);
  z.rot += ring(t, M.snap, 0.07, 4, 3) + ring(t, TOGETHER, 0.02, 3, 4) + 0.07 * lean(t - 0.42);
  z.y += hop(t, 27.05) + hop(t, 38.35, 10) + hop(t, 88.3, 9) + hop(t, 95.3, 9) + hop(t, TOGETHER + 0.35, 14, 0.3);
  z.sy = keys(t, [25, 1], [25.8, 0.965], [26.6, 1], [29.4, 1], [29.9, 1.045], [32.9, 1.045], [33.1, 0.95], [33.6, 1], [34.6, 1], [35.6, 0.95], [36.7, 0.95], [37.2, 1], [43.2, 1], [44.2, 0.96], [50, 0.97], [61, 0.94], [63.4, 0.94], [63.9, 1], [70, 1], [70.5, 0.96], [72.4, 0.96], [73, 1], [93.8, 1], [94.6, 0.955], [95.1, 0.955], [95.35, 1]);
  // The belt: two tugs, a while of glory, and it gives.
  z.belt = t < M.snap ? keys(t, [M.tight[0], 0], [M.tight[0] + 0.35, 0.5], [M.tight[1], 0.46], [M.tight[1] + 0.4, 1]) - (t > M.creak ? 0.06 * smooth((t - M.creak) / 0.8) * (1 + sin(t * 46)) : 0) : max(0, exp(-7 * (t - M.snap)) * cos((t - M.snap) * 17)) * 0.5 - ring(t, M.snap, 0.12, 3.2, 3);
  z.buckle = t > M.tight[0] - 0.3 && t < M.snap;
  // It gets paler with the years, and comes back.
  z.dim = keys(t, [46, 0], [YEARS_END, 0.42], [62.4, 0.42], [63.6, 0], [70, 0], [70.6, 0.3], [86.4, 0.3], [87.6, 0]);
  return z;
}

/** Up from below, and down again. */
const visit = (t: number, up: number, off: number) => (t < up ? 1 : t < off ? 1 - smooth((t - up) / 0.55) : smooth((t - off) / 0.45));

/** Everybody on the big slots at this second, from the back to the front. */
export function cast(t: number): Actor[] {
  const l: Actor[] = [], put = (a: Actor) => { if (a.down < 1) l.push(a); };
  if (t >= M.two && t < 26) {
    // Two and two: they come together, stand close and go together.
    for (const [a, sa, b, sb, up, off] of [['2', 2, '3', 3, M.two, M.away[0]], ['4', 5, '5', 6, M.four, M.away[1]]] as const) {
      const near = keys(t, [up + 1.0, 0], [up + 1.6, 1]), down = visit(t, up, off + 0.35), bob = hop(t, up + 1.75, 7, 0.24) + hop(t, off - 0.1, 8, 0.26);
      put(actor(a, sa, { x: slotX(sa) + 9 * near, y: BASE + bob, rot: 0.05 * near, face: near, down })); put(actor(b, sb, { x: slotX(sb) - 9 * near, y: BASE + hop(t, up + 1.83, 7, 0.24) + hop(t, off - 0.03, 8, 0.26), rot: -0.05 * near, face: -near, down: visit(t, up + 0.07, off + 0.4) }));
    }
  }
  if (t >= M.seven && t < 36) { const w = walk(t, 7, [[M.near, 8], [M.back, 7]]); put(actor('7', 7, { x: w.x, y: BASE + w.y, sy: w.sy, rot: w.rot + keys(t, [31.8, 0], [32.2, 0.06], [33.0, 0.06], [33.15, -0.08], [34.0, -0.06], [34.4, 0]), face: keys(t, [27, 0], [27.4, -0.8], [M.look - 0.3, -0.8], [M.look, 1], [33.3, 1], [34.0, -1]), down: visit(t, M.seven, M.gone) })); }
  if (t >= M.six && t < 44) { const spin = keys(t, [M.turn[0], PI], [M.turn[0] + 0.7, PI * 0.66], [M.turn[0] + 0.95, PI * 0.66], [M.turn[1], 0]); put(actor('9', 9, { y: BASE + hop(t, 38.0, 10), spin, rot: keys(t, [37.3, 0], [37.7, 0.07], [39.4, 0.07], [39.7, 0], [42.4, 0], [42.65, 0.05], [42.9, 0]), face: keys(t, [37.2, 0], [37.5, 1], [39.4, 1], [39.7, 0], [42.2, 0], [42.4, -1]), down: visit(t, M.six, M.nine + 0.15) })); }
  if (t >= YEAR[0] && t < 62.6) {
    const n = year(t), s = String(FIRST + n), was = n > 0 ? String(FIRST + n - 1) : '    ', since = t - YEAR[n], out = t > 61.7 ? 1 - (t - 61.7 - 0) / 0.6 : 1;
    // The last figure turns over with every year, the others when they have to.
    if (out > 0) for (let i = 0; i < 4; i++) put(actor(s[i], 4 + i, { flip: s[i] === was[i] ? 1 : min(1, since / min(TURN, 0.045 + (YEAR[n + 1] ?? 99) - YEAR[n])), down: t > 61.7 ? smooth((t - 61.7 - i * 0.05) / 0.4) : 0, rot: n > 38 && t < YEARS_END ? 0.012 * sin(t * 61 + i * 2) : 0 }));
  }
  if (t >= AT.sevens + 0.3 && t < 70.6) for (let i = 0; i < 7; i++) { const up = AT.sevens + 0.35 + i * 0.09, L = lean(t - i * 0.02); put(actor('7', i + 1, { rot: 0.095 * L, y: BASE - 5 * abs(L) * sin(min(1, abs(L)) * PI), face: L, down: visit(t, up, 69.55 + i * 0.05) })); }
  const z = zero(t);
  if (t >= M.rise && t < WAVES.ten[0]) {
    const w = walk(t, 1, STEPS), stop = t > 92.7 && t < 95 ? 1 : 0;
    put(actor('1', 1, { x: w.x, y: BASE + w.y + hop(t, TOGETHER + 0.35, 14, 0.3), sy: w.sy, rot: w.rot + keys(t, [92.7, 0], [93.0, 0.05], [93.4, -0.03], [94.3, -0.03], [94.7, 0.05], [95.0, 0], [96.8, 0], [TOGETHER, 0.07], [97.5, 0]) + ring(t, TOGETHER, 0.02, 3, 4), face: keys(t, [87.9, 0], [88.3, 1], [93.45, 1], [93.7, -1], [94.35, -1], [94.7, 1], [97.4, 1], [97.7, 0]) * (stop ? 1 : 1), gold: t > TOGETHER, down: visit(t, M.rise, 1e9) }));
  }
  if (z) l.push(z);
  if (t >= WAVES.end[0]) {
    'THE'.split('').forEach((s, i) => put(actor(s, 2 + i))); put(actor('E', 7));
    // Two hands change them over: one goes low, the other high.
    const k = keys(t, [M.swap, 0], [M.swap + 0.75, 1]), a = 4 * k * (1 - k), j = keys(t, [M.swap + 0.12, 0], [M.swap + 0.9, 1]), b = 4 * j * (1 - j), dx = slotX(9) - slotX(8);
    put(actor('N', 9, { x: slotX(9) - dx * j, y: BASE + 16 * b, sx: 1 - 0.05 * b, rot: -0.05 * b + ring(t, M.swap + 0.9, 0.03) })); put(actor('D', 8, { x: slotX(8) + dx * k, y: BASE - 26 * a, sx: 1 + 0.05 * a, rot: 0.10 * a + ring(t, M.swap + 0.75, 0.03) }));
  }
  return l;
}

/** The belt in the air after it has given: how long since, or -1. */
export const flying = (t: number) => (t >= M.snap && t < M.snap + 0.9 ? t - M.snap : -1);

/** How hard it rains on the board. */
export const rain = (t: number) => keys(t, [AT.rain + 0.2, 0], [AT.rain + 2, 1], [85.2, 1], [86.8, 0]);

// ---------------------------------------------------------------- lamps
export interface Drop { x: number; y: number; color: number; r: number; /** Splash at the bottom: seconds since, or -1. */ wet: number }
/** x of every lamp: three balls, two strikes, two outs. */
export const LAMP: readonly (readonly [x: number, color: number])[] = [[338, 0], [362, 0], [386, 0], [662, 1], [686, 1], [938, 2], [962, 2]];
/** Which are on. Two strikes: one who left, and one who was somebody else. */
export function lit(t: number, i: number) { if (t > AT.rain + 0.6 && t < WAVES.ten[0]) return t < falls(i)[0]; if (t >= WAVES.ten[0]) return false; return i === 3 ? t > M.gone + 0.6 : i === 4 ? t > M.nine + 0.6 : false; }
const ORDER = [2, 5, 0, 3, 6, 1, 4];
/** When a lamp comes loose, and how long it falls. */
const falls = (i: number): [number, number] => [72.4 + 1.75 * ORDER.indexOf(i), 2.5];
/** Lamps on their way down, as slow as drops on a window. */
export function drops(t: number): Drop[] {
  const l: Drop[] = [];
  if (t < 72 || t > 87) return l;
  LAMP.forEach(([x, color], i) => { const [a, d] = falls(i), k = (t - a) / d; if (k < 0 || t > a + d + 0.45) return; const e = k < 1 ? k * k * 0.6 + k * 0.4 : 1; l.push({ x: x + 5 * sin(k * 7 + i), y: LAMPS.y + (H - 12 - LAMPS.y) * e, color, r: LAMPS.r, wet: k < 1 ? -1 : t - a - d }); });
  return l;
}

// ---------------------------------------------------------------- the small plates
/** Pictures the field can show, each plate a piece of it. */
export const PIC = { blank: 0, title: 1, zeros: 2, left: 3, right: 4, rain: 5, now: 6, goat: 7 } as const;
const cell = (r: number, c: number) => r * FIELD.cols + c, fuzz = (i: number) => { const v = sin(i * 127.1 + 3.7) * 43758.5; return v - floor(v); };
/** Where the zeros of 107 years hang: row by row from the third, the last ones in the middle. */
export const PLACES: number[] = Array.from({ length: LAST - FIRST }, (_, i) => (i < 90 ? cell(2 + floor(i / 30), i % 30) : cell(5, 6 + i - 90)));
/** Below the zeros of 1945: for one beat a goat looks out of 8 by 4 plates. It had a ticket. */
export const GOATS: number[] = Array.from({ length: 32 }, (_, i) => cell(4 + floor(i / 8), 11 + (i % 8)));
/** For every plate what it turns to, and when. */
const PLAN: [number, number][][] = (() => {
  const l: [number, number][][] = Array.from({ length: 240 }, () => []), all = (f: (r: number, c: number, i: number) => [number, number] | null) => { for (let i = 0; i < 240; i++) { const e = f(floor(i / 30), i % 30, i); if (e) l[i].push(e); } };
  all((r, c) => (r < 4 ? [2.5 + c * 0.034 + r * 0.03, PIC.title] : [4.5 + c * 0.034 + (r - 4) * 0.03, PIC.title])); all((r, c) => [7.0 + c * 0.018 + r * 0.02, PIC.blank]);
  PLACES.forEach((i, n) => { if (FIRST + n + 1 === GOAT) l[i].push([YEAR[n + 1], PIC.goat], [YEAR[n + 2] - 0.12, PIC.zeros]); else l[i].push([YEAR[n + 1] + 0.03, PIC.zeros]); });
  for (const i of GOATS) l[i].push([YEAR[GOAT - FIRST] + 0.05 + 0.012 * (i % 30 - 11), PIC.goat], [YEAR[GOAT - FIRST + 1] - 0.16, PIC.blank]);
  for (const e of l) e.sort((a, b) => a[0] - b[0]);
  for (let bar = 0; bar < 4; bar++) for (const i of PLACES) l[i].push([STRETCH.from + bar * 3 * STRETCH.beat + 0.30 + fuzz(i) * 0.16, bar % 2 ? PIC.right : PIC.left]);
  for (const i of PLACES) l[i].push([69.0 + fuzz(i) * 0.2, PIC.zeros], [M.blank + fuzz(i * 3) * 0.5, PIC.blank]);
  all((r, c) => [71.6 + c * 0.03 + r * 0.03, PIC.rain]); all((_r, _c, i) => [86.0 + fuzz(i) * 0.6, PIC.blank]);
  all((r, c) => [AT.one + c * 0.012 + r * 0.02, PIC.now]); all(() => [WAVES.ten[0] + 1, PIC.blank]);
  return l;
})();
/** What a small plate shows: the picture before, the one after, and how far it has turned. Packed into one number, so that one can compare: from * 256 + to * 16 + step. */
export function plate(i: number, t: number): number { const l = PLAN[i]; let k = l.length - 1; while (k >= 0 && l[k][0] > t) k--; if (k < 0) return 0; const a = k ? l[k - 1][1] : 0, b = l[k][1], q = (t - l[k][0]) / TURN; return a === b || q >= 1 ? b * 272 : a * 256 + b * 16 + 1 + floor(q * 5); }
/** How many small plates turn between two moments, for the sound. */
export function turning(from: number, to: number) { let n = 0; for (const l of PLAN) for (const [at] of l) if (at > from && at <= to) n++; return n; }

/** Which wave runs at this second, and how far each plate of it is. */
export const wave = (t: number): keyof typeof WAVES | null => { for (const k of ['open', 'ten', 'end'] as const) { const [a, d] = WAVES[k]; if (t >= a && t < a + d + TURN) return k; } return null; };
/** Second at which a plate of a wave turns, as a share of the whole. The great one starts where the two of them stand. */
export const order = (k: keyof typeof WAVES | 'close', r: number, c: number) => (k === 'ten' ? min(1, (abs(c - 25.5) + 2.2 * r) / 41.4) : k === 'end' ? (c + r) / 36 : (c + 2 * r) / 43);

// ---------------------------------------------------------------- hands
export type Grip = 'flat' | 'hold' | 'point' | 'open';
/** A hand that comes out of the board: where its middle is, in pixels, how it is turned (0 is fingers up, positive leans right), left or right, and how it is held. */
export interface Hand { x: number; y: number; a: number; left: boolean; grip: Grip; /** 0 behind the board, 1 out. */ out: number; /** A hand with an umbrella. */ roof?: boolean }
const reach = (t: number, a: number, b: number, d = 0.5) => smooth((t - a) / d) * (1 - smooth((t - b) / d));
/** Everybody's hands at this second: at most three pairs. */
export function hands(t: number): Hand[] {
  const l: Hand[] = [], low = BASE + 8, put = (h: Hand) => { if (h.out > 0.01) l.push(h); };
  // Straightening the zero: at its lower right corner, then the left one, then a pat.
  if (t > 9.5 && t < 14.6) {
    const e = reach(t, 9.7, 13.6), p = keys(t, [M.push[0], 0], [M.push[0] + 0.5, 1], [11.3, 1], [M.push[1], 0.5], [M.push[1] + 0.35, 0.1]);
    put({ x: slotX(10) + keys(t, [9.7, -58], [M.push[0], -52], [M.push[0] + 0.5, -20], [11.2, -14], [11.6, 34], [M.push[1], 44], [M.push[1] + 0.35, 28], [12.7, 34], [M.pat, 10]), y: low + 2 - 6 * p + hop(t, M.pat, 9, 0.2) + hop(t, M.pat + 0.24, 9, 0.2), a: keys(t, [10, 0.35], [11.1, 0.3], [11.6, 0.02], [12.6, 0.04], [M.pat, 0.1]), left: false, grip: t > 12.6 ? 'open' : 'flat', out: e });
  }
  /** Two hands that bring a plate up, or take it away. */
  const bring = (at: number, slots: readonly number[], off = 1e9) => slots.forEach((s, i) => { const e = reach(t, at - 0.3, at + 0.75, 0.42) + reach(t, off - 0.25, off + 0.28, 0.3); put({ x: slotX(s) + (i ? 20 : -20), y: low + 6 + 150 * 0.0, a: i ? -0.25 : 0.25, left: !i, grip: 'hold', out: e }); });
  bring(M.two, [2, 3]); bring(M.four, [5, 6]);
  if (t > 25 && t < 28) { const e = reach(t, M.seven - 0.3, M.seven + 0.7, 0.42); put({ x: slotX(7) + 14, y: low + 6, a: -0.2, left: false, grip: 'hold', out: e }); }
  // Two hands and a belt: they pull from both sides.
  if (t > 27.4 && t < 30.6) {
    const e = reach(t, 27.6, 29.9, 0.5), tug = keys(t, [28.45, 0], [M.tight[0], 0.2], [M.tight[0] + 0.35, 1], [M.tight[1], 0.7], [M.tight[1] + 0.4, 1.35], [29.9, 1.2]);
    for (const s of [-1, 1]) put({ x: slotX(10) + s * (34 + 9 * tug) - 5, y: SLOT.y + SLOT.top + SLOT.ph * 0.53 + 30, a: s > 0 ? 0.12 : 0.2, left: s < 0, grip: 'hold', out: e });
  }
  // The six is turned the right way up.
  if (t > 35.8 && t < 43.2) {
    put({ x: slotX(9) - 14, y: low + 6, a: 0.2, left: true, grip: 'hold', out: reach(t, M.six - 0.3, M.six + 0.75, 0.42) });
    const e = reach(t, 38.9, 42.2, 0.5), s = PI - keys(t, [M.turn[0], PI], [M.turn[0] + 0.7, PI * 0.66], [M.turn[0] + 0.95, PI * 0.66], [M.turn[1], 0]), a = PI * 0.62 + s * 0.42, r = 52;
    put({ x: slotX(9) + r * cos(a), y: SLOT.y + SLOT.top + SLOT.ph / 2 + r * sin(a) + 14, a: keys(s, [0, 0.5], [PI, -0.45]), left: false, grip: 'hold', out: e });
  }
  // An umbrella for the zero.
  if (t > M.roof[0] - 0.2 && t < M.roof[1] + 0.8) put({ x: slotX(10) + 45, y: low + 4 + 1.5 * sin(t * 1.3), a: 0.06 + 0.03 * sin(t * 1.1), left: false, grip: 'hold', out: reach(t, M.roof[0], M.roof[1], 0.8), roof: true });
  // THE EDN: a finger that thinks about it, then both.
  if (t > 107.2 && t < 111) {
    put({ x: keys(t, [107.6, slotX(8) + 30], [108.0, slotX(8) + 2], [M.swap, slotX(8) + 2], [M.swap + 0.75, slotX(9) + 2]), y: low + 4 - 26 * (() => { const k = keys(t, [M.swap, 0], [M.swap + 0.75, 1]); return 4 * k * (1 - k); })(), a: 0.1, left: false, grip: t < 108.25 ? 'point' : 'hold', out: reach(t, 107.4, 109.75, 0.45) });
    put({ x: keys(t, [M.swap + 0.12, slotX(9)], [M.swap + 0.9, slotX(8)]), y: low + 10 + 16 * (() => { const k = keys(t, [M.swap + 0.12, 0], [M.swap + 0.9, 1]); return 4 * k * (1 - k); })(), a: -0.1, left: true, grip: 'hold', out: reach(t, 108.05, 109.9, 0.4) });
  }
  return l;
}
/** How far the umbrella is up. */
export const roof = (t: number) => reach(t, M.roof[0], M.roof[1], 0.8);
/** How far the white flag is up its mast. */
export const hoist = (t: number) => { const k = min(1, max(0, (t - AT.flag) / 4.2)); return k * 0.7 + smooth(k) * 0.3 + (k > 0 && k < 1 ? 0.008 * sin(t * 11) : 0); };
