/** What the player can show: small performances with a beginning, a middle and an end. Whole recordings where there are good ones, key poses elsewhere. All of them read from behind,
 *  which is where the player looks from: hands go up or out past the outline of the body, and head and shoulders take part.
 *  Look at them: node tests/tools/strip.mjs out.png --with src/anim/gestures.ts --sides behind,quarter --n 16 move:WAVE */
import { alive, bell, clamp, cut, drift, hand, look, ramp, ring, shoulders, span, sway, tip } from './cut';
import { flow, type Stage } from './flow';
import { clip, clipsReady, type Motion } from './clips';
import { DOING, Sketch } from './modes';
import { move, type Key } from './moves';
import { B, Body, type V3 } from './rig';
import { nudge, pose } from './solve';

const { sin, cos, max, min, PI, exp } = Math;

// ------------------------------------------------------------------- tools --
/** A hand-made pose for every moment, as a movement. */
export function drawn(f: (s: Sketch, t: number) => void, o: { length?: number; top?: (t: number, b: Body) => void } = {}): Motion {
  const S = new Sketch(), b = new Body(), grips: [number, number] = [0.3, 0.3], points: [number, number] = [0, 0];
  return { length: o.length ?? 1, loop: o.length === undefined, grips, points, sample(t, out) { S.rest(); f(S, t); pose(b, S.p); o.top?.(t, b); for (const i of [0, 1] as const) { grips[i] = S.p.grip[i]; points[i] = S.p.point[i]; } out.hips.set(b.hips); out.q.set(b.q); } };
}
/** Which way a bone looks: its own direction x, y, z in the frame of the figure. */
function axis(b: Body, i: number, x: number, y: number, z: number, o: V3): V3 {
  const w = b.w, a = i * 4, X = w[a], Y = w[a + 1], Z = w[a + 2], W = w[a + 3], tx = 2 * (Y * z - Z * y), ty = 2 * (Z * x - X * z), tz = 2 * (X * y - Y * x);
  o[0] = x + W * tx + Y * tz - Z * ty; o[1] = y + W * ty + Z * tx - X * tz; o[2] = z + W * tz + X * ty - Y * tx;
  return o;
}
const P: V3 = [0, 0, 0], T: V3 = [0, 0, 0], E: V3 = [0, 0, 0], U: V3 = [0, 0, 0];
/** Bring a wrist to a place on the head, wherever that is: `at`, the palm and the fingers are given in the frame of the head. */
export function onHead(b: Body, i: 0 | 1, at: V3, palm: V3, tips: V3, k: number, bend: V3 | null = null) {
  if (k <= 0) return;
  const h = B.head * 3;
  axis(b, B.head, at[0], at[1], at[2], U); for (let e = 0; e < 3; e++) U[e] += b.p[h + e];
  axis(b, B.head, palm[0], palm[1], palm[2], P); axis(b, B.head, tips[0], tips[1], tips[2], T);
  hand(b, i, { at: U, palm: P, tips: T, bend, k });
}
/** The open palm to the front, the fingers where they are. */
export function open(b: Body, i: 0 | 1, k: number, palm: V3 = [1, 0, 0]) { if (k > 0) hand(b, i, { palm, tips: axis(b, i ? B.handL : B.handR, 0, -1, 0, T), k }); }

/** How somebody stands before and after: with these the first and the last picture fit to whatever comes before and after. */
export const REST: Key = { t: 0, hip: [0, 0.92, 0], hl: 1, cl: 2, look: [0, 0], R: [0.05, 0.885, 0.265], L: [0.05, 0.885, -0.265], rf: [0.11, 0.115, -9], lf: [0.09, -0.115, 9] };
export const at = (t: number, k: Partial<Key> = {}): Key => ({ ...REST, ...k, t });

// ---------------------------------------------------------------- greetings --
/** The recorded one steps out, puts the free hand on the hip and swings the arm from the shoulder. Once more at the end, then the arm comes down. */
export const WAVE = cut([{ m: 'wave', from: 0.02, to: 2.04 }, { m: 'wave', from: 1.46, to: 2.02, fade: 0.16 }, { m: 'idle', from: 2, to: 2.75, fade: 0.68 }], {
  top: (t, b) => { open(b, 0, span(t, 0.22, 0.42, 2.55, 2.95)); tip(b, -0.1 * span(t, 0.3, 0.7, 2.3, 2.8), -0.06 * bell(t, 0.75, 0.8) + 0.07 * bell(t, 2.35, 0.5), 0.1 * span(t, 0.4, 0.8, 2.2, 2.8)); },
  grip: (t, g) => { g[0] = 0.3 - 0.24 * span(t, 0.2, 0.4, 2.5, 2.9); g[1] = 0.3; },
});

/** A small one, from the elbow: hello there. */
export const WAVE_SMALL = cut([{ m: move([
  at(0), at(0.2, { hip: [0, 0.915, 0.01], cl: 3, look: [-4, 4, 4], R: [0.14, 0.95, 0.31] }), at(0.44, { hip: [0, 0.92, 0.016], cl: 1, cs: 3, look: [-3, 5, 8], R: [0.25, 1.4, 0.31], eR: [-0.35, -0.9, 0.5], pR: [1, 0, 0], fR: [0.05, 1, 0.1], gR: 0.08 }),
  ...[0.72, 0.96, 1.2, 1.44, 1.68].map((t, i) => at(t, { hip: [0, 0.92, 0.016], cl: 1, cs: 3, look: [-3, 4, 8 - i], R: [0.25, 1.4 + (i % 2 ? 0.008 : 0), i % 2 ? 0.27 : 0.355], eR: [-0.35, -0.9, 0.5], pR: [1, 0, 0], fR: [0.05, 1, i % 2 ? -0.35 : 0.42], gR: 0.08 })),
  at(1.95, { hip: [0, 0.918, 0.01], cl: 3, look: [0, -5, 3], R: [0.24, 1.36, 0.3], eR: [-0.35, -0.9, 0.5], pR: [1, 0, 0], fR: [0.1, 1, 0], gR: 0.15 }), at(2.3, { look: [0, -2, 0], R: [0.15, 0.97, 0.3] }), at(2.65), at(3),
]) }], { top: (t, b) => { alive(b, t, 0.7); shoulders(b, 0.08 * span(t, 0.25, 0.5, 1.8, 2.2), 0, 0); } });
/** Over here! Both arms, crossing over the head, on the toes. */
export const WAVE_BIG = cut([{ m: move([
  at(0), at(0.22, { hip: [0, 0.875, 0], hl: 6, cl: 10, look: [0, 4], R: [0.02, 0.86, 0.33], L: [0.02, 0.86, -0.33] }),
  ...[0.55, 0.85, 1.15, 1.45, 1.75, 2.05].map((t, i) => at(t, { hip: [0, 0.93, i % 2 ? 0.012 : -0.012], hl: -2, cl: -4, look: [0, 7, i % 2 ? 3 : -3], R: i % 2 ? [0.12, 1.93, 0.06] : [0.08, 1.8, 0.5], L: i % 2 ? [0.18, 1.93, -0.06] : [0.08, 1.8, -0.5], eR: [0, 0, 1], eL: [0, 0, -1], pR: [1, 0, 0], pL: [1, 0, 0], fR: [0, 1, i % 2 ? -0.5 : 0.35], fL: [0, 1, i % 2 ? 0.5 : -0.35], gR: 0.08, gL: 0.08 })),
  at(2.45, { hip: [0, 0.9, 0], hl: 3, cl: 6, look: [0, -2], R: [0.2, 1.2, 0.42], L: [0.2, 1.2, -0.42] }), at(2.8, { hip: [0, 0.915, 0] }), at(3),
]) }], { top: (t, b) => { alive(b, t, 0.5); shoulders(b, 0.2 * span(t, 0.35, 0.6, 2.0, 2.4)); } });
/** The first one comes most often. */
export const WAVES: readonly Motion[] = [WAVE, WAVE_SMALL, WAVE, WAVE_BIG];

/** Points where the player looks. Whoever plays it sets the aim: radians to the left of where the figure faces, and up. */
export class Pointing implements Motion {
  readonly length = 1; readonly loop = true;
  readonly grips: [number, number] = [0.95, 0.3]; readonly points: [number, number] = [1, 0];
  left = 0; up = 0;
  /** 0 with a finger, the other hand on the hip; 1 with the open hand: that way, please; 2 with a finger, and the other hand keeps the sun out of the eyes. */
  constructor(private kind: 0 | 1 | 2 = 0) { }
  private b = new Body(); private S = new Sketch();
  sample(t: number, out: Pick<Body, 'hips' | 'q'>) {
    const S = this.S.rest(), p = S.p, b = this.b, a = clamp(this.left, -1.9, 1.25), e = clamp(this.up, -0.8, 1.2);
    DOING.stand(S, t * 0.8, 0.021, 0);
    // First the eyes, then the arm: it comes up in a curve, a little too far, and settles. Now and then it says it again.
    const eyes = ramp(t, 0, 0.2), k = ramp(t, 0.1, 0.44), over = 0.09 * ring(t, 0.44, 1.7, 6) * ramp(t, 0.1, 0.44), beat = t % 9.5, jab = t < 1 ? 0 : bell(beat, 1.15, 0.34) + bell(beat, 1.5, 0.34) + bell(beat, 7.9, 0.36), back = span(beat, 3.6, 4.0, 4.9, 5.35) * (t < 1 ? 0 : 1); // over the shoulder: do you see it?
    p.twist = (0.5 * a - 0.12) * k; p.hips[0] = 0.16 * a * k; p.lean = 0.02 + (0.05 - 0.1 * e) * k + 0.03 * jab; p.chest[1] = -0.12 * e * k; p.face = 0; p.look = 0; p.tilt = 0;
    p.hip[0] += 0.03 * k + 0.012 * jab; S.foot(1, 0.1 * k - 0.015, p.feet[1][1], -0.11, 0, 0.08);
    pose(b, p);
    // The arm runs from the shoulder along the aim, a hand's breadth outside the line of sight, so that it shows beside the head.
    const s = B.upperR * 3, c = cos(e + over), l = a - 0.13, r = 0.505 - 0.045 * (1 - k) - 0.05 * jab, dx = cos(l) * c, dy = sin(e + 0.03 + over), dz = -sin(l) * c, h = 1 - k, q = B.handR * 3, w = 0.32 * sin(PI * k);
    U[0] = b.p[q] * h + (b.p[s] + dx * r) * k + 0.1 * w; U[1] = b.p[q + 1] * h + (b.p[s + 1] + dy * r) * k; U[2] = b.p[q + 2] * h + (b.p[s + 2] + dz * r) * k + 0.5 * w;
    const wide = this.kind === 1; T[0] = dx; T[1] = dy; T[2] = dz; P[0] = -0.2 * dx; P[1] = wide ? 0.8 : -0.75; P[2] = wide ? -0.5 : -0.7; E[0] = -0.35; E[1] = -1; E[2] = 0.55;
    hand(b, 0, { at: U, tips: T, palm: P, bend: E, k: ramp(t, 0.06, 0.2) });
    // The other one goes to the hip.
    if (this.kind === 1) hand(b, 1, { at: [p.hip[0] - 0.185, 0.97, -0.03 + p.hip[2]], bend: [-0.35, 0, -1], tips: [0, -0.4, 0.9], palm: [-1, 0, 0], k: ramp(t, 0.25, 0.8) });
    else if (!this.kind) hand(b, 1, { at: [p.hip[0] + 0.015, 1.0, -0.225 + p.hip[2]], bend: [-0.35, 0, -1], tips: [0.75, -0.45, 0.5], palm: [0, 0, 1], k: ramp(t, 0.3, 0.75) });
    look(b, a * (1 - back) - 2.0 * back + 0.05 * drift(t, 0.4), -e * 0.85 * (1 - back) - 0.04 * back - 0.05 * jab, 0.09 * back, eyes);
    if (this.kind === 2) onHead(b, 1, [0.16, 0.13, -0.09], [-0.2, -0.95, 0.1], [0.1, 0.1, 1], ramp(t, 0.3, 0.8) * (1 - span(beat, 3.05, 3.5, 5.45, 5.95) * (t < 1 ? 0 : 1)), [0.1, -0.35, -1]);
    const flat = this.kind === 1; this.grips[0] = flat ? 0.3 - 0.2 * k : 0.3 + 0.65 * k; this.points[0] = flat ? 0 : ramp(t, 0.2, 0.4); this.grips[1] = 0.3 - 0.15 * k;
    out.hips.set(b.hips); out.q.set(b.q);
  }
}

// ------------------------------------------------------------------ applause --
/** When the hands meet, and how loud: at first a few in front of the chest, then over the head so that everybody joins in, and a last one. */
export const CLAPS: readonly (readonly [number, number])[] = [[0.3, 0.7], [0.62, 0.85], [0.93, 0.95], [1.3, 1], [1.63, 1], [1.96, 1], [2.29, 1], [2.62, 1], [2.97, 0.9], [3.4, 0.65]];
export const CLAP = drawn((s, t) => {
  const p = s.p, n = CLAPS.length, high = span(t, 0.95, 1.27, 2.62, 2.95), on = ramp(t, 0.02, 0.24), off = ramp(t, 3.5, 3.9), k = on * (1 - off);
  let i = 0; while (i < n - 1 && t > CLAPS[i][0]) i++;
  const a = i ? CLAPS[i - 1][0] : 0, b = CLAPS[i][0], u = clamp((t - a) / (b - a)), wide = (t > CLAPS[n - 1][0] ? 0 : sin(PI * u ** 0.85)) * (0.5 + 0.5 * CLAPS[i][1]) * (i ? 1 : 0.9), side = sin(((t - 0.3) * PI) / 0.66);
  // How hard the knees give: into it within 0.06 s, not from one picture to the next.
  let hit = 0; for (const [c] of CLAPS) if (t > c) { const v = (t - c) / 0.06; hit += v * exp(1 - v); }
  DOING.stand(s, 3, 0.021, 0);
  const x = 0.3 - 0.2 * high, y = 1.19 + 0.66 * high, m = 1 - high;
  s.hand(0, x - 0.02 * wide, y + 0.012 * m + 0.05 * wide * m - 0.05 * wide * high, 0.03 + 0.15 * wide + 0.03 * wide * high).hand(1, x, y - 0.006 * m - 0.012 * wide * m - 0.05 * wide * high, -0.03 - 0.055 * wide * m - 0.18 * wide * high);
  s.bend(0, -0.25 + 0.3 * high, -1, 0.95 + 0.6 * high).bend(1, -0.25 + 0.3 * high, -1, -0.8 - 0.75 * high).palm(0, -0.1 * m, -0.1 * m, -1).palm(1, 0.1 * m, 0.35 * m, 1).tips(0, 0.62 * m, 0.8 + 0.2 * high, -0.1 * m).tips(1, 0.75 * m, 0.65 + 0.35 * high, 0.25 * m);
  if (k < 1) for (const h of [0, 1] as const) { const q = h ? -1 : 1, H = p.hands[h]; H[0] = 0.05 + (H[0] - 0.05) * k; H[1] = 0.865 + (H[1] - 0.865) * k; H[2] = q * 0.265 + (H[2] - q * 0.265) * k + q * 0.07 * sin(PI * k); }
  p.grip[0] = p.grip[1] = 0.3 - 0.2 * k;
  // The whole body claps along: knees and head go with the beat, the weight goes from side to side.
  s.hip(-0.01 * high, 0.9 - (0.014 + 0.016 * high) * hit * k, (0.02 + 0.02 * high) * side * k); p.hips[2] = -0.06 * side * k; p.chest[2] = 0.05 * side * k; p.lean = 0.03 + 0.03 * hit * k - 0.07 * high; p.look = -0.16 * high + 0.14 * hit * k; p.face = 0.1 * side * high; p.tilt = 0.06 * side * k; p.shrug[0][0] = p.shrug[1][0] = 0.06 * wide * k + 0.1 * high;
}, { length: 3.95 });

/** The recorded one throws both arms up and leaps from one foot to the other. */
export const CHEER = cut([{ m: 'cheer', from: 0.12, to: 4.1 }, { m: 'idle', from: 1, to: 1.7, fade: 0.6 }], { top: (t, b) => tip(b, 0, 0.16 * span(t, 0.5, 1.1, 1.5, 2.2)), grip: (t, g) => { g[0] = g[1] = 0.25 + 0.7 * span(t, 0.2, 0.6, 3.4, 4); } });

// ---------------------------------------------------------- without a word --
export const UPSIDE = { fR: [0.55, 0.08, 0.8], fL: [0.55, 0.08, -0.8], pR: [0, 1, 0.05], pL: [0, 1, -0.05], eR: [-0.9, -0.7, -0.1], eL: [-0.9, -0.7, 0.1], gR: 0.08, gL: 0.08 } satisfies Partial<Key>;
export const collars = (up: number, ahead = 0): Key['turn'] => ({ collarR: [ahead, 0, -up], collarL: [-ahead, 0, up] });
/** Shoulders first, then palms, then the head goes to one side and says no. Everything drops at once. */
export const SHRUG = cut([{ m: move([
  at(0), at(0.17, { hip: [-0.008, 0.9, 0.006], hl: 4, cl: 8, look: [12, -8], R: [0.09, 0.86, 0.29], L: [0.09, 0.86, -0.29] }),
  at(0.4, { hip: [-0.02, 0.925, 0], hl: -3, cl: -6, cs: 4, look: [-6, 5, 15], R: [0.21, 1.1, 0.41], L: [0.21, 1.1, -0.41], ...UPSIDE }),
  at(0.55, { hip: [-0.02, 0.92, 0], hl: -2, cl: -5, cs: 3, look: [-3, 3, 12], R: [0.22, 1.055, 0.42], L: [0.22, 1.055, -0.42], ...UPSIDE }),
  at(0.86, { hip: [-0.02, 0.92, 0.006], hl: -2, cl: -5, cs: 3, look: [15, 2, 11], R: [0.22, 1.07, 0.415], L: [0.22, 1.045, -0.425], ...UPSIDE }),
  at(1.12, { hip: [-0.02, 0.92, -0.006], hl: -2, cl: -5, cs: 2, look: [-15, 2, 9], R: [0.22, 1.045, 0.425], L: [0.22, 1.07, -0.415], ...UPSIDE }),
  at(1.38, { hip: [-0.018, 0.92, 0], hl: -2, cl: -4, cs: 2, look: [2, 1, 9], R: [0.21, 1.045, 0.405], L: [0.21, 1.045, -0.405], ...UPSIDE }),
  at(1.6, { hip: [0, 0.9, 0], hl: 4, cl: 9, look: [3, -9, 3], R: [0.1, 0.87, 0.225], L: [0.1, 0.87, -0.225] }),
  at(1.76, { hip: [0, 0.905, 0], hl: 3, cl: 7, look: [2, -6, 1], R: [0.08, 0.89, 0.245], L: [0.08, 0.89, -0.245] }), at(2.2),
]) }], { top: (t, b) => { alive(b, t, 0.7); shoulders(b, 0.42 * span(t, 0.2, 0.42, 1.36, 1.56) + 0.12 * bell(t, 0.44, 0.3) - 0.1 * bell(t, 1.66, 0.4)); } });

/** With one shoulder and one hand: could be, could be not. */
export const SHRUG_HALF = cut([{ m: move([
  at(0), at(0.2, { hip: [0, 0.912, 0.012], cl: 4, look: [14, -4, -4] }), at(0.45, { hip: [-0.012, 0.922, 0.018], cl: -3, cs: 4, look: [16, 4, -12], R: [0.24, 1.1, 0.38], pR: [0, 1, 0.05], fR: [0.6, 0.05, 0.75], eR: [-0.9, -0.7, 0.1], gR: 0.1 }),
  at(0.75, { hip: [-0.012, 0.92, 0.018], cl: -2, cs: 4, look: [4, 3, -13], R: [0.25, 1.07, 0.39], pR: [0, 1, 0.05], fR: [0.6, 0.05, 0.75], eR: [-0.9, -0.7, 0.1], gR: 0.1 }), at(1.05, { hip: [-0.012, 0.92, 0.014], cl: -2, cs: 3, look: [-12, 2, -9], R: [0.25, 1.09, 0.4], pR: [0.1, 1, 0.2], fR: [0.55, 0.05, 0.8], eR: [-0.9, -0.7, 0.1], gR: 0.1 }),
  at(1.4, { hip: [0, 0.91, 0.004], cl: 6, look: [-3, -6, 0], R: [0.12, 0.9, 0.27] }), at(1.8), at(2.2),
]) }], { top: (t, b) => { alive(b, t, 0.7); shoulders(b, 0.34 * span(t, 0.22, 0.42, 1.05, 1.35), 0, 0.1 * span(t, 0.25, 0.5, 1.05, 1.35)); } });

/** Up to heaven, and then the hand comes. It stays there for a while and wipes down over the face. */
export const FACEPALM = (() => {
  const M = move([
    at(0), at(0.24, { hip: [-0.015, 0.925, 0.01], hl: -4, cl: -7, look: [14, 20, 4], R: [0.09, 0.9, 0.3] }),
    at(0.42, { hip: [-0.005, 0.915, 0], hl: 0, cl: 2, look: [6, 8, 0], R: [0.3, 1.3, 0.34], eR: [0.15, -0.6, 0.8], gR: 0.08 }),
    at(0.55, { hip: [0, 0.9, -0.012], hl: 5, cl: 15, look: [0, -14, 0], R: [0.22, 1.42, 0.12], eR: [0.1, -0.5, 1], gR: 0.08 }),
    at(0.68, { hip: [0, 0.893, -0.014], hl: 8, cl: 21, look: [-3, -31, -4], R: [0.24, 1.38, 0.1], eR: [0.1, -0.5, 1], L: [0.09, 0.86, -0.25], gR: 0.08, turn: collars(-4, 4) }),
    at(1.0, { hip: [0, 0.897, -0.012], hl: 7, cl: 19, look: [10, -30, -3], R: [0.24, 1.38, 0.1], eR: [0.1, -0.5, 1], L: [0.08, 0.86, -0.25], gR: 0.08, turn: collars(-4, 4) }),
    at(1.28, { hip: [0, 0.897, -0.008], hl: 7, cl: 19, look: [-11, -31, -3], R: [0.24, 1.38, 0.1], eR: [0.1, -0.5, 1], L: [0.08, 0.86, -0.25], gR: 0.08, turn: collars(-4, 4) }),
    at(1.56, { hip: [0, 0.899, -0.012], hl: 7, cl: 18, look: [8, -30, -2], R: [0.24, 1.38, 0.1], eR: [0.1, -0.5, 1], L: [0.08, 0.86, -0.25], gR: 0.1, turn: collars(-4, 4) }),
    at(1.9, { hip: [0, 0.905, -0.005], hl: 5, cl: 13, look: [0, -18, 0], R: [0.24, 1.32, 0.12], eR: [0, -0.7, 0.8], L: [0.07, 0.87, -0.255], gR: 0.25 }),
    at(2.25, { hip: [0, 0.912, 0], hl: 3, cl: 8, look: [-4, -12, 2], R: [0.22, 1.02, 0.24], L: [0.06, 0.88, -0.26] }), at(2.75, { look: [0, -3, 0] }),
  ]);
  return cut([{ m: M }], { top: (t, b) => { alive(b, t, 0.6); const d = ramp(t, 1.5, 2.0); onHead(b, 0, [0.135 + 0.01 * d, 0.075 - 0.13 * d, 0.05 - 0.01 * d], [-1, 0.05 + 0.2 * d, 0], [-0.05, 0.8, -0.62 + 0.15 * d], span(t, 0.42, 0.55, 1.85, 2.1), [0.1, -0.6, 1]); }, grip: (t, g) => { g[0] = 0.3 - 0.18 * span(t, 0.3, 0.5, 1.7, 2.1); g[1] = 0.3 + 0.4 * span(t, 0.6, 0.9, 1.7, 2.2); } });
})();

/** One foot back, one arm out wide, the other across the waist, as if a curtain had just come down. */
export const BOW = cut([{ m: move([
  at(0), at(0.3, { hip: [-0.01, 0.915, -0.02], hl: -1, cl: -3, look: [0, 9], R: [0.2, 1.14, 0.46], L: [0.1, 0.97, -0.38], pR: [0.3, 0.9, 0], gR: 0.12 }),
  at(0.62, { hip: [-0.05, 0.92, -0.035], hl: -3, cl: -6, cy: 6, look: [0, 14], R: [0.16, 1.52, 0.5], eR: [-0.1, -0.7, 0.8], pR: [0.6, 0.7, 0], L: [0.02, 1.12, -0.52], pL: [0.3, 0.9, -0.1], gR: 0.08, gL: 0.12, rf: [-0.2, 0.15, -34, 24] }),
  at(1.12, { hip: [-0.17, 0.85, -0.035], hl: 46, cl: 70, cy: 5, look: [0, -52], R: [0.13, 0.86, -0.06], eR: [0, -0.4, 1], fR: [0.1, 0.1, -1], pR: [-1, 0.3, 0], L: [-0.02, 1.1, -0.64], eL: [-0.4, 0.4, -1], pL: [-0.2, -1, 0], gR: 0.1, gL: 0.1, rf: [-0.2, 0.15, -34, 20] }),
  at(1.36, { hip: [-0.18, 0.842, -0.035], hl: 50, cl: 76, cy: 5, look: [0, -60], R: [0.13, 0.84, -0.06], eR: [0, -0.4, 1], fR: [0.1, 0.1, -1], pR: [-1, 0.3, 0], L: [-0.05, 1.13, -0.64], eL: [-0.4, 0.4, -1], pL: [-0.2, -1, 0], gR: 0.1, gL: 0.1, rf: [-0.2, 0.15, -34, 20] }),
  at(1.72, { hip: [-0.17, 0.848, -0.035], hl: 47, cl: 71, cy: 5, look: [0, -38], R: [0.13, 0.86, -0.06], eR: [0, -0.4, 1], fR: [0.1, 0.1, -1], pR: [-1, 0.3, 0], L: [-0.02, 1.1, -0.64], eL: [-0.4, 0.4, -1], pL: [-0.2, -1, 0], gR: 0.1, gL: 0.1, rf: [-0.2, 0.15, -34, 20] }),
  at(2.2, { hip: [-0.07, 0.905, -0.025], hl: 9, cl: 13, look: [0, 2], R: [0.24, 1.02, 0.1], L: [0.08, 0.96, -0.4], pR: [-0.6, 0.6, -0.2], rf: [-0.2, 0.15, -34, 26] }),
  at(2.62, { hip: [0, 0.92, 0], hl: 0, cl: -2, look: [0, 8] }), at(2.84, { cl: 3, look: [0, -9] }), at(3.1),
]) }], { top: (t, b) => alive(b, t, 0.6) });

/** Both arms, a look at the right one, a look at the left one, then everything at once until it shakes. And a speck of dust. */
export const FLEX = (() => {
  const wide = { rf: [0.1, 0.19, -18], lf: [0.07, -0.19, 18], gR: 1, gL: 1 } satisfies Partial<Key>, front = (r: number, l = r) => ({ R: [0.03, 1.64 + r, 0.4], L: [0.03, 1.64 + l, -0.4], eR: [0.1, -0.12, 1], eL: [0.1, -0.12, -1], fR: [0, 0.4, -1], fL: [0, 0.4, 1], pR: [-0.4, -1, -0.3], pL: [-0.4, -1, 0.3] }) as Partial<Key>;
  const most = { R: [0.33, 1.05, 0.085], L: [0.33, 1.05, -0.085], eR: [-0.15, 0.15, 1], eL: [-0.15, 0.15, -1], pR: [-0.6, 0, -1], pL: [-0.6, 0, 1], fR: [0.5, -0.5, -0.8], fL: [0.5, -0.5, 0.8] } satisfies Partial<Key>;
  return cut([{ m: move([
    at(0), at(0.32, { ...wide, hip: [-0.01, 0.875, 0], hl: 8, cl: 17, look: [0, -10], R: [0.24, 0.92, 0.2], L: [0.24, 0.92, -0.2], eR: [-0.6, -0.4, 0.9], eL: [-0.6, -0.4, -0.9] }),
    at(0.62, { ...wide, hip: [0.012, 0.912, 0], hl: -4, cl: -10, look: [0, 7], ...front(0.05), turn: collars(6) }), at(0.78, { ...wide, hip: [0.01, 0.905, 0], hl: -3, cl: -8, look: [0, 3], ...front(0) }),
    at(1.12, { ...wide, hip: [0.01, 0.902, 0.02], hs: 3, hl: -3, cl: -7, cs: 7, look: [-66, 5, 6], ...front(0.045, -0.02) }), at(1.3, { ...wide, hip: [0.01, 0.9, 0.02], hs: 3, hl: -3, cl: -7, cs: 6, look: [-66, 3, 6], ...front(-0.02, -0.02) }),
    at(1.48, { ...wide, hip: [0.01, 0.903, 0.022], hs: 3, hl: -3, cl: -7, cs: 8, look: [-64, 7, 7], ...front(0.055, -0.02) }), at(1.68, { ...wide, hip: [0.01, 0.9, 0.012], hl: -3, cl: -7, cs: 4, look: [-40, 6, 3], ...front(0) }),
    at(2.0, { ...wide, hip: [0.01, 0.902, -0.02], hs: -3, hl: -3, cl: -7, cs: -7, look: [66, 5, -6], ...front(-0.02, 0.05) }), at(2.18, { ...wide, hip: [0.01, 0.9, -0.02], hs: -3, hl: -3, cl: -7, cs: -6, look: [66, 3, -6], ...front(-0.02) }),
    at(2.36, { ...wide, hip: [0.01, 0.903, -0.022], hs: -3, hl: -3, cl: -7, cs: -8, look: [62, 6, -7], ...front(-0.02, 0.055) }),
    at(2.62, { ...wide, hip: [0, 0.905, 0], hl: -4, cl: -9, look: [10, 10], R: [0.12, 1.5, 0.52], L: [0.12, 1.5, -0.52], eR: [-0.2, -0.4, 1], eL: [-0.2, -0.4, -1] }),
    at(2.84, { ...wide, hip: [0.035, 0.852, 0], hl: 15, cl: 31, look: [0, 0], ...most, turn: collars(13, 12) }), at(3.0, { ...wide, hip: [0.03, 0.86, 0], hl: 13, cl: 28, look: [0, 3], ...most, turn: collars(12, 12) }),
    at(3.45, { ...wide, hip: [0.03, 0.858, 0], hl: 14, cl: 29, look: [0, 5], ...most, turn: collars(14, 13) }),
    at(3.75, { hip: [0, 0.905, 0], hl: 3, cl: 4, look: [-12, -4], rf: [0.1, 0.19, -18], lf: [0.07, -0.19, 18], R: [0.1, 0.89, 0.28], L: [0.22, 1.2, -0.1], gL: 0.15 }),
    at(3.98, { hip: [0, 0.91, 0.01], cl: 2, cs: -3, look: [-38, -14, 6], rf: [0.1, 0.19, -18], lf: [0.07, -0.19, 18], R: [0.06, 0.89, 0.27], L: [0.13, 1.4, 0.13], eL: [0.4, -0.9, -0.3], fL: [-0.2, 0.2, 1], pL: [-0.3, -1, 0], gL: 0.06 }),
    at(4.1, { hip: [0, 0.91, 0.01], cl: 2, cs: -3, look: [-38, -14, 6], rf: [0.1, 0.19, -18], lf: [0.07, -0.19, 18], R: [0.06, 0.89, 0.27], L: [0.16, 1.42, 0.2], eL: [0.4, -0.9, -0.3], fL: [-0.2, 0.2, 1], pL: [-0.3, -1, 0], gL: 0.06 }),
    at(4.22, { hip: [0, 0.91, 0.01], cl: 2, cs: -3, look: [-36, -14, 6], rf: [0.1, 0.19, -18], lf: [0.07, -0.19, 18], R: [0.06, 0.89, 0.27], L: [0.13, 1.4, 0.13], eL: [0.4, -0.9, -0.3], fL: [-0.2, 0.2, 1], pL: [-0.3, -1, 0], gL: 0.06 }),
    at(4.34, { hip: [0, 0.912, 0.008], cl: 2, cs: -2, look: [-28, -9, 5], rf: [0.1, 0.19, -18], lf: [0.07, -0.19, 18], R: [0.05, 0.89, 0.27], L: [0.17, 1.41, 0.22], eL: [0.4, -0.9, -0.3], fL: [-0.2, 0.2, 1], pL: [-0.3, -1, 0], gL: 0.06 }), at(4.85),
  ]) }], { top: (t, b) => { alive(b, t, 0.5); const q = span(t, 2.75, 2.95, 3.4, 3.6) * 0.011 * sin(t * 67) + 0.005 * sin(t * 59) * span(t, 0.7, 0.8, 2.4, 2.6); if (q) { nudge(b, B.chest, q); nudge(b, B.collarR, 0, 0, q * 2.4); nudge(b, B.collarL, 0, 0, -q * 2.4); nudge(b, B.head, -q); b.solve(); } } });
})();

// ------------------------------------------------------------ on the ground --
export const A = 0.075;
/** Down: the hips go back, a hand reaches behind, and only then the seat follows. */
export const DOWN: Stage[] = [
  { t: 0, p: () => {} },
  { t: 0.28, p: (s) => { s.hip(-0.1, 0.72, 0.01).hand(0, 0.12, 0.62, 0.3).hand(1, 0.3, 0.68, -0.24).foot(0, 0.02, A, 0.115).foot(1, 0.03, A, -0.115); s.p.lean = 0.5; s.p.look = 0.3; } },
  { t: 0.6, p: (s) => { s.hip(-0.25, 0.36, 0.03).hand(0, -0.38, 0.16, 0.3).hand(1, 0.32, 0.5, -0.2).foot(0, 0.05, 0.095, 0.13, -0.28).foot(1, 0.09, 0.09, -0.13, -0.2).palm(0, 0, -1, 0).tips(0, -0.8, 0, 0.6).bend(0, -1, 0.1, 0.55); s.p.lean = 0.36; s.p.look = 0.2; } },
  { t: 0.84, p: (s) => { s.hip(-0.27, 0.135, 0.01).hand(0, -0.52, A - 0.01, 0.25).hand(1, 0.16, 0.44, -0.2).foot(0, 0.2, A, 0.13).foot(1, 0.24, A, -0.14).palm(0, 0, -1, 0).tips(0, -0.8, 0, 0.6).bend(0, -1, 0.1, 0.55); s.p.seat = true; s.p.lean = 0.02; s.p.look = 0.15; } },
];
/** On one hand, the other arm over a knee. */
export const easy = (s: Sketch) => { s.hip(-0.27, 0.125, 0).hand(0, -0.55, A - 0.01, 0.22).hand(1, 0.16, 0.5, -0.1).foot(0, 0.4, A, 0.17, 0.05, 0.15).foot(1, 0.19, A, -0.13, 0, 0.05).palm(0, 0, -1, 0).tips(0, -0.8, 0, 0.6).bend(0, -1, 0.1, 0.55).palm(1, 0, -1, 0).tips(1, 0.9, -0.6, 0.1); s.p.seat = true; s.p.lean = -0.2; s.p.twist = -0.12; s.p.chest[1] = 0.12; s.p.look = 0.12; s.p.grip[0] = 0.08; };
/** Both hands behind, legs out and crossed at the ankles. */
export const back = (s: Sketch) => { s.hip(-0.25, 0.115, 0).hand(0, -0.62, A - 0.01, 0.25).hand(1, -0.61, A - 0.01, -0.25).foot(0, 0.58, 0.07, 0.035, 1.1, 0.25).foot(1, 0.56, 0.155, -0.005, 1.0, 0.1).palm(0, 0, -1, 0).palm(1, 0, -1, 0).tips(0, -0.95, 0, 0.3).tips(1, -0.95, 0, -0.3).bend(0, -1, 0.1, 0.4).bend(1, -1, 0.1, -0.4); s.p.seat = true; s.p.lean = -0.46; s.p.chest[1] = 0.14; s.p.look = 0.28; s.p.grip[0] = s.p.grip[1] = 0.08; };
/** Cross-legged, one hand in the grass. */
export const crossed = (s: Sketch) => { s.hip(-0.17, 0.125, 0).hand(0, 0.24, 0.1, 0.2).hand(1, 0.17, 0.2, -0.13).foot(0, 0.02, 0.118, -0.12, -0.35, 0.5).foot(1, 0.18, 0.118, 0.1, -0.35, 0.5).palm(0, -0.2, -1, -0.3).tips(0, 0.7, -0.6, -0.3).palm(1, 0, -1, 0.3).tips(1, 0.8, -0.2, 0.6); s.p.edge[0] = s.p.edge[1] = 0.55; s.p.seat = true; s.p.lean = 0.2; s.p.look = 0.62; s.p.face = -0.2; s.p.grip[0] = 0.55; };
/** Arms around the knees. */
export const hug = (s: Sketch) => { s.hip(-0.22, 0.12, 0).hand(0, 0.19, 0.3, 0.05).hand(1, 0.2, 0.335, -0.045).foot(0, 0.17, A, 0.09).foot(1, 0.19, A, -0.09).palm(0, -1, 0, -0.1).palm(1, -1, 0, 0.1).tips(0, 0.1, -0.15, -1).tips(1, 0.1, 0.1, 1).bend(0, -0.2, -0.6, 1).bend(1, -0.2, -0.6, -1); s.p.seat = true; s.p.lean = 0.2; s.p.look = -0.02; s.p.spine[1] = 0.14; s.p.grip[0] = s.p.grip[1] = 0.6; };
export const past = (f: (s: Sketch) => void, more: (s: Sketch) => void) => (s: Sketch) => { f(s); more(s); };
/** Sits down and does not stay like that: leans back with the legs out, looks for something in the grass, hugs the knees, and so on. */
export const SIT = (() => {
  const F = flow([...DOWN, { t: 1.25, p: easy, hold: 6 },
    { t: 1.95, p: (s) => { s.hip(-0.26, 0.12, 0).hand(0, -0.55, A - 0.01, 0.22).hand(1, -0.3, 0.3, -0.36).foot(0, 0.5, 0.1, 0.13, 0.5).foot(1, 0.36, 0.12, -0.12, 0.3).palm(0, 0, -1, 0).tips(0, -0.8, 0, 0.6).bend(0, -1, 0.1, 0.55); s.p.seat = true; s.p.lean = -0.2; s.p.look = 0.3; s.p.face = 0.3; } }, { t: 2.55, p: back, hold: 8 },
    { t: 3.2, p: (s) => { s.hip(-0.22, 0.12, 0).hand(0, -0.1, 0.24, 0.34).hand(1, -0.1, 0.24, -0.34).foot(0, 0.3, 0.12, 0.02, 0.2, 0.2).foot(1, 0.36, 0.17, -0.03, 0.3, 0.2); s.p.seat = true; s.p.lean = 0.05; s.p.look = 0.4; } }, { t: 3.75, p: crossed, hold: 1.4 },
    { t: 4.2, p: past(crossed, (s) => { s.hand(0, 0.21, 0.36, 0.1).palm(0, -0.8, 0.4, -0.3).tips(0, 0.5, 0.7, -0.4); s.p.look = 0.5; s.p.face = -0.05; s.p.grip[0] = 0.65; }), hold: 2.2 }, { t: 4.7, p: past(crossed, (s) => { s.hand(0, 0.36, 0.3, 0.3).palm(0, 0.2, -1, 0).tips(0, 0.9, 0.1, 0.5); s.p.lean = 0.12; s.p.look = 0.2; s.p.face = -0.35; s.p.grip[0] = 0.15; }) }, { t: 5.25, p: past(crossed, (s) => { s.hand(0, 0.17, 0.2, 0.13).palm(0, 0, -1, -0.3).tips(0, 0.8, -0.2, -0.6); s.p.lean = 0.08; s.p.look = 0.05; s.p.face = 0.1; s.p.grip[0] = 0.3; }), hold: 4 },
    { t: 5.95, p: (s) => { s.hip(-0.21, 0.12, 0).hand(0, 0.08, 0.36, 0.26).hand(1, 0.08, 0.36, -0.26).foot(0, 0.14, 0.11, 0.05, -0.1).foot(1, 0.2, 0.12, -0.05, -0.1); s.p.seat = true; s.p.lean = 0.12; s.p.look = 0.2; } }, { t: 6.5, p: hug, hold: 6.5 },
    { t: 7.2, p: (s) => { s.hip(-0.26, 0.125, 0.01).hand(0, -0.36, 0.2, 0.32).hand(1, 0.17, 0.46, -0.12).foot(0, 0.3, 0.09, 0.14).foot(1, 0.19, A, -0.12); s.p.seat = true; s.p.lean = 0; s.p.look = 0.15; s.p.face = -0.3; } }, { t: 7.75, p: easy }], { back: 4,
    top: (t, b) => {
      const k = ramp(t, 1.1, 1.8), u = t < 1.25 ? 0 : (t - 1.25) % 34.6, out = span(u, 7.4, 7.9, 15, 15.4), g = 0.5 + 0.5 * sin(t * 0.7);
      alive(b, t, 0.8 * k, 0.4, true);
      tip(b, k * (0.5 * drift(t * 0.7, 0.35) * (1 - span(u, 16, 16.6, 18.6, 19.2)) + 0.7 * bell(u, 4, 2.2)), k * 0.08 * drift(t * 0.5, 0.8), k * 0.06 * drift(t * 0.4, 0.1));
      if (out) { nudge(b, B.footL, 0.2 * sin(t * 4.4) * out * g); nudge(b, B.footR, 0.09 * sin(t * 4.4 + 0.8) * out * g); b.solve(B.thighR); }
      const rock = span(u, 25.5, 26.4, 31, 31.8) * 0.05 * sin(t * 1.9); if (rock) { nudge(b, B.spine, rock); b.solve(); }
    } });
  return F;
})();

/** On the back in the grass, hands under the head, one foot on the other knee and never quite still. Now and then a cloud looks like something. */
export const LIE = (() => {
  const flat = (s: Sketch) => { s.hip(-0.32, 0.115, 0).hand(0, -0.9, 0.075, 0.1).hand(1, -0.9, 0.075, -0.1).bend(0, 0.25, -0.1, 1).bend(1, 0.25, -0.1, -1).palm(0, 0.2, 1, 0).palm(1, 0.2, 1, 0).tips(0, -0.15, 0.1, -1).tips(1, -0.15, 0.1, 1); s.p.seat = true; s.p.lean = -1.42; s.p.hips[1] = -1.02; s.p.look = -1.1; s.p.grip[0] = s.p.grip[1] = 0.12; };
  const over = (s: Sketch) => { flat(s); s.foot(0, 0.13, A, 0.1, 0, 0.1).foot(1, 0.02, 0.51, 0.13, 0.35, 0.5); s.p.knee[1] = 1.25; };
  const F = flow([...DOWN,
    { t: 1.35, p: (s) => { s.hip(-0.3, 0.12, 0).hand(0, -0.62, A - 0.01, 0.28).hand(1, -0.6, A - 0.01, -0.28).foot(0, 0.16, A, 0.11).foot(1, 0.18, A, -0.11).palm(0, 0, -1, 0).palm(1, 0, -1, 0).tips(0, -0.5, 0, 0.9).tips(1, -0.5, 0, -0.9).bend(0, -1, 0.1, 0.6).bend(1, -1, 0.1, -0.6); s.p.seat = true; s.p.lean = -0.72; s.p.hips[1] = -0.2; s.p.look = 0.2; } },
    { t: 1.95, p: (s) => { s.hip(-0.32, 0.115, 0).hand(0, -0.52, 0.1, 0.4).hand(1, -0.5, 0.1, -0.4).foot(0, 0.14, A, 0.11).foot(1, 0.16, A, -0.11); s.p.seat = true; s.p.lean = -1.3; s.p.hips[1] = -0.8; s.p.look = -0.6; } },
    { t: 2.55, p: (s) => { flat(s); s.foot(0, 0.13, A, 0.1, 0, 0.1).foot(1, 0.16, A, -0.12); } }, { t: 3.15, p: over, hold: 8.5 },
    { t: 3.8, p: (s) => { over(s); s.hand(0, -0.58, 0.6, 0.12).palm(0, 0.1, 0.1, -1).tips(0, 0.1, 1, 0).bend(0, 0.4, -0.5, 1); s.p.look = -1.25; s.p.face = -0.05; s.p.point[0] = 1; s.p.grip[0] = 0.9; }, hold: 3.6 }, { t: 4.6, p: over, hold: 5.5 },
    { t: 5.3, p: (s) => { flat(s); s.foot(0, 0.13, A, 0.1, 0, 0.1).foot(1, 0.16, A, -0.12); } }, { t: 5.95, p: (s) => { flat(s); s.foot(1, 0.13, A, -0.1, 0, 0.1).foot(0, 0.02, 0.51, -0.13, 0.35, 0.5); s.p.knee[0] = 1.25; }, hold: 9 }, { t: 6.65, p: (s) => { flat(s); s.foot(0, 0.13, A, 0.1, 0, 0.1).foot(1, 0.16, A, -0.12); } }, { t: 7.3, p: over }], { back: 7,
    top: (t, b) => {
      const k = ramp(t, 2.6, 3.4), L = F.length - F.at(7), u = t < F.at(7) ? -1 : (t - F.at(7)) % L, other = u > 19.6 && u < 28.8, up = span(u, 8.9, 9.6, 12.4, 13.0), f = k * (0.5 + 0.5 * sin(t * 0.43 + 1)) * sin(t * 5.2);
      nudge(b, B.chest, 0.02 * k * sin(t * 1.5)); tip(b, k * (0.3 * drift(t * 0.5, 0.35) * (1 - up)), 0.05 * k * drift(t * 0.4, 0.8), 0);
      nudge(b, other ? B.footR : B.footL, 0.24 * f); nudge(b, other ? B.shinR : B.shinL, 0.06 * f); b.solve(B.thighR);
      if (up) { const w = u * 2.3, h = B.handR * 3; hand(b, 0, { at: [b.p[h] + 0.05 * cos(w) * up, b.p[h + 1], b.p[h + 2] + 0.06 * sin(w) * up], tips: [0.1, 1, 0], palm: [0, 0, -1] }); }
    } });
  return F;
})();

/** Shoulders over the hands, toes far behind; `d` from 0 with straight arms to 1 with the chest just above the ground, `sag` for hips that give up first. */
export function plank(s: Sketch, d: number, sag = 0) {
  const h = 0.58 - 0.41 * d, a = Math.asin((h - 0.13) / 1.27), c = cos(a), x = -0.768;
  s.hip(x + 0.85 * c + 0.01, max(0.115, 0.13 + 0.85 * sin(a) - 0.12 * sag * (1 - 0.6 * d)), 0); s.p.seat = true; s.p.lean = PI / 2 - a - 0.06 * sag; s.p.hips[1] = 0.66 * s.p.lean + 0.3 * sag; s.p.spine[1] = -0.04; s.p.chest[1] = 0.04 - 0.1 * sag; s.p.look = 0.45 - 0.3 * d;
  for (const i of [0, 1] as const) { const z = i ? -1 : 1; s.hand(i, 0.42, 0.055, z * 0.25).palm(i, 0, -1, 0).tips(i, 1, 0, -z * 0.12).bend(i, -0.75, 0.25, z * (0.35 + 0.5 * d)).foot(i, x, 0.13, z * 0.09, -1.25); s.p.grip[i] = 0.06; }
}
/** Back with the feet and down on the hands. */
export const PLANKED: Stage[] = [{ t: 0, p: () => {} }, { t: 0.3, p: (s) => { s.hip(-0.12, 0.56, 0).hands(0.36, 0.3, 0.24).foot(0, 0.0, 0.115, 0.11, -0.35).foot(1, 0, 0.115, -0.11, -0.35); s.p.lean = 0.95; s.p.look = 0.2; } },
  { t: 0.52, p: (s) => { s.hip(-0.08, 0.4, 0).hands(0.42, 0.055, 0.25).foot(0, -0.03, 0.12, 0.11, -0.7).foot(1, -0.03, 0.12, -0.11, -0.7).palm(0, 0, -1, 0).palm(1, 0, -1, 0).tips(0, 1, 0, -0.12).tips(1, 1, 0, 0.12); s.p.lean = 1.2; s.p.look = 0.1; } },
  { t: 0.72, p: (s) => { s.hip(0.0, 0.52, 0).hands(0.42, 0.055, 0.25).foot(0, -0.42, 0.24, 0.1, -1.1).foot(1, -0.42, 0.24, -0.1, -1.1).palm(0, 0, -1, 0).palm(1, 0, -1, 0).tips(0, 1, 0, -0.12).tips(1, 1, 0, 0.12); s.p.seat = true; s.p.lean = 1.3; s.p.hips[1] = 0.5; s.p.look = 0.3; } }, { t: 0.92, p: (s) => plank(s, 0.06) }, { t: 1.1, p: (s) => plank(s, 0) }];
/** Ten of them, each a little harder than the one before. The last one is a matter of opinion. */
export const PUSHUPS = (() => {
  // Ends of the way up, with how much they shake there.
  const N: [number, number][] = [[0.95, 0], [1.88, 0], [2.8, 0], [3.74, 0], [4.72, 0], [5.76, 0.1], [6.9, 0.25], [8.2, 0.5], [9.8, 0.9]], END = 15.4;
  const work = drawn((s, T) => {
    const t = T % END; let d = 0, sag = 0, q = 0, flat = 0;
    if (t < 9.8) { let i = 0; while (t >= N[i][0]) i++; const a = i ? N[i - 1][0] : 0, [e, w] = N[i], u = (t - a) / (e - a), low = 0.42 - 0.1 * w; d = ramp(u, 0, low) * (1 - ramp(u, low + 0.06, 1)); sag = 0.25 * w + 0.5 * w * ramp(u, 0.5, 0.75) * (1 - ramp(u, 0.85, 1)); q = w * (u > low ? 1 : 0.3); } else { // half way up, and no farther
      d = t < 11.5 ? 0.55 * ramp(t, 9.8, 10.2) + 0.45 * ramp(t, 9.8, 10.3) - 0.42 * span(t, 10.4, 10.95, 11.2, 11.5) : t < 13.7 ? 1 : 1 - ramp(t, 13.8, 14.9); sag = 0.4 + 0.5 * span(t, 10.4, 11, 14.2, 15.2) - 0.4 * ramp(t, 14.6, 15.4); q = 1.3 * span(t, 10.4, 10.6, 11.2, 11.4) + 0.5 * span(t, 13.8, 14, 14.8, 15.2); flat = span(t, 11.35, 11.6, 13.5, 13.9);
    }
    plank(s, d + 0.07 * flat, sag); const j = 0.012 * q * sin(T * 71) + 0.008 * q * sin(T * 47); s.p.hip[1] += j; s.p.lean += j; s.p.hip[2] += 0.01 * q * sin(T * 11); s.p.tilt = 0.3 * j;
    if (flat) { s.p.hip[1] += (0.13 - s.p.hip[1]) * flat; s.p.lean += (1.57 - s.p.lean) * flat; s.p.hips[1] += (1.03 - s.p.hips[1]) * flat; s.p.look += 0.2 * flat; s.p.face = 0.9 * flat; s.p.chest[1] -= 0.03 * flat * sin(t * 7); }
  });
  return cut([{ m: flow(PLANKED) }, { m: work, from: 0, to: 60 * END, fade: 0.05 }], { back: 1, grip: [0.06, 0.06] });
})();

/** On hands and knees. It says what goats say, scratches the ground, eats a little of Chicago, and then has one of its moments: first one leg, then the other. */
export const GOAT_BLEATS: readonly number[] = [0.75, 3.1], GOAT_ROUND = 11.5;
export const goat = (from = 0) => {
  const stand = (s: Sketch) => { s.hip(-0.24, 0.485, 0).hand(0, 0.2, 0.095, 0.15).hand(1, 0.17, 0.095, -0.15).bend(0, -0.8, 0.1, 0.45).bend(1, -0.8, 0.1, -0.45).palm(0, -1, -0.2, 0).palm(1, -1, -0.2, 0).tips(0, 0.1, -1, 0).tips(1, 0.1, -1, 0).foot(0, -0.655, 0.07, 0.11, -1.45).foot(1, -0.655, 0.07, -0.11, -1.45); s.p.seat = true; s.p.lean = 1.5; s.p.hips[1] = 0.94; s.p.spine[1] = -0.04; s.p.look = -0.75; s.p.grip[0] = s.p.grip[1] = 1; };
  const down = flow([{ t: 0, p: () => {} }, { t: 0.24, p: (s) => { s.hip(-0.08, 0.66, 0).hands(0.3, 0.5, 0.2).foot(0, -0.04, 0.1, 0.12, -0.25).foot(1, -0.2, 0.15, -0.12, -0.8); s.p.lean = 0.95; s.p.look = 0.1; s.p.grip[0] = s.p.grip[1] = 0.8; } },
    { t: 0.42, p: (s) => { s.hip(-0.16, 0.52, 0).hand(0, 0.24, 0.13, 0.17).hand(1, 0.22, 0.13, -0.17).foot(0, -0.42, 0.14, 0.12, -1.2).foot(1, -0.6, 0.08, -0.12, -1.4); s.p.seat = true; s.p.lean = 1.3; s.p.hips[1] = 0.7; s.p.look = -0.2; s.p.grip[0] = s.p.grip[1] = 1; } }, { t: 0.58, p: stand }]);
  const round = drawn((s, T) => {
    const t = (T + from) % GOAT_ROUND, p = s.p; stand(s);
    const say = (a: number) => span(t, a - 0.12, a, a + 0.5, a + 0.68), b = say(0.75) + say(3.1) + say(10), eat = span(t, 4.1, 4.7, 7, 7.5), chew = eat * sin(t * 17) + (1 - eat) * span(t, 7.5, 7.6, 8.4, 8.6) * sin(t * 13);
    const paw = span(t, 1.75, 1.85, 2.75, 2.85), w = (((t - 1.75) / 0.5) % 1 + 1) % 1, k0 = t > 8.7 && t < 9.25 ? (t - 8.7) / 0.55 : -1, k1 = t > 9.2 && t < 9.75 ? (t - 9.2) / 0.55 : -1, side = drift(t * 1.4, 0.3);
    // The head: thrown up and trembling, down in the grass, or somewhere to the side.
    p.look += -0.6 * b + 1.9 * eat + 0.06 * chew; p.tilt = 0.1 * b * sin(t * 82) + 0.1 * side * (1 - eat); p.face = 0.7 * drift(t * 0.9, 0.6) * (1 - b) * (1 - eat) + 0.16 * eat * sin(t * 1.9);
    p.chest[1] = 0.3 * eat - 0.1 * b; p.spine[1] += 0.14 * eat; p.hip[2] = 0.016 * side; p.hips[0] = 0.08 * side + 0.07 * span(t, 3.3, 3.4, 4, 4.1) * sin(t * 30);
    if (eat) for (const i of [0, 1] as const) p.hands[i][2] += (i ? -0.05 : 0.05) * eat;
    if (paw) { const u = w < 0.45 ? w / 0.45 : 1 - (w - 0.45) / 0.55; p.hands[0][0] += 0.16 * (0.6 - u) * paw; p.hands[0][1] += (w > 0.45 ? 0.12 * sin(PI * u) : 0) * paw; p.look += 0.35 * paw; p.hip[2] -= 0.02 * paw; }
    for (const [u, i] of [[k0, 0], [k1, 1]] as const) if (u >= 0) { // one hind leg shoots out, the rest leans against it
      const draw = bell(u, 0.18, 0.4), kick = ramp(u, 0.26, 0.48) * (1 - ramp(u, 0.62, 1)), F = p.feet[i], z = i ? -1 : 1;
      F[0] += 0.22 * draw - 0.38 * kick; F[1] += 0.16 * draw + 0.72 * kick; p.toe[i] += 0.5 * draw + 0.15 * kick; p.hip[0] += 0.05 * kick; p.hip[1] += 0.03 * kick; p.hips[2] -= z * 0.2 * kick; p.lean += 0.08 * kick; p.look -= 0.35 * kick; p.face += z * 0.2 * kick;
    }
  });
  return cut([{ m: down }, { m: round, from: 0.58, to: 0.58 + GOAT_ROUND * 60, fade: 0.12 }], { back: 1, grip: [1, 1] });
};
export const GOAT = goat();

/** Up again, for whoever is told to go on: the weight comes over the feet, a hand helps, the legs push. From sitting, from lying, and from hands and knees or a plank. */
const legsUp: Stage[] = [
  { t: 0.24, p: (s) => { s.hip(-0.17, 0.33, 0.01).hand(0, -0.2, 0.17, 0.27).hand(1, 0.3, 0.42, -0.17).foot(0, 0.02, 0.115, 0.13, -0.4).foot(1, 0.1, A, -0.13, 0).palm(0, 0, -1, 0).tips(0, -0.5, -0.4, 0.6); s.p.seat = true; s.p.lean = 0.78; s.p.look = -0.1; } },
  { t: 0.42, p: (s) => { s.hip(-0.07, 0.64, 0).hand(0, 0.0, 0.52, 0.3).hand(1, 0.24, 0.66, -0.22).foot(0, 0, 0.09, 0.12, -0.18).foot(1, 0.07, A, -0.12); s.p.lean = 0.6; s.p.look = -0.12; } }, { t: 0.62, p: (s) => { s.hip(0.01, 0.89, 0); s.p.lean = 0.1; } },
];
const later = (l: Stage[], by: number) => l.map((k) => ({ ...k, t: k.t + by }));
export const RISE = flow([{ t: 0, p: (s) => { s.hip(-0.25, 0.14, 0.01).hand(0, -0.42, 0.085, 0.26).hand(1, 0.18, 0.44, -0.16).foot(0, 0.12, A, 0.13).foot(1, 0.12, A, -0.13).palm(0, 0, -1, 0).tips(0, -0.8, 0, 0.6); s.p.seat = true; s.p.lean = 0.18; s.p.look = 0.1; } }, ...legsUp]);
export const RISE_LYING = flow([{ t: 0, p: (s) => { s.hip(-0.32, 0.118, 0).hand(0, -0.86, 0.12, 0.4).hand(1, -0.86, 0.12, -0.4).foot(0, 0.12, A, 0.12).foot(1, 0.14, A, -0.12).bend(0, 0.1, -0.2, 1).bend(1, 0.1, -0.2, -1); s.p.seat = true; s.p.lean = -1.3; s.p.hips[1] = -0.85; s.p.look = -0.7; } }, { t: 0.2, p: (s) => { s.hip(-0.3, 0.12, 0).hand(0, -0.46, 0.1, 0.36).hand(1, -0.4, 0.2, -0.36).foot(0, 0.12, A, 0.13).foot(1, 0.12, A, -0.13); s.p.seat = true; s.p.lean = -0.95; s.p.hips[1] = -0.35; s.p.look = 0.4; } }, { t: 0.4, p: (s) => { s.hip(-0.26, 0.14, 0).hand(0, -0.42, 0.085, 0.27).hand(1, 0.16, 0.42, -0.18).foot(0, 0.12, A, 0.13).foot(1, 0.12, A, -0.13).palm(0, 0, -1, 0).tips(0, -0.8, 0, 0.6); s.p.seat = true; s.p.lean = 0.05; s.p.look = 0.2; } }, ...later(legsUp, 0.38)]);
export const RISE_PRONE = flow([{ t: 0, p: (s) => { s.hip(-0.12, 0.6, 0).hands(0.32, 0.075, 0.2).foot(0, -0.5, 0.2, 0.11, -1.0).foot(1, -0.5, 0.2, -0.11, -1.0).palm(0, 0, -1, 0).palm(1, 0, -1, 0).tips(0, 1, 0, 0).tips(1, 1, 0, 0); s.p.seat = true; s.p.lean = 1.3; s.p.hips[1] = 0.5; s.p.look = -0.1; } },
  { t: 0.2, p: (s) => { s.hip(-0.12, 0.47, 0).hand(0, 0.3, 0.12, 0.2).hand(1, 0.24, 0.42, -0.16).foot(0, -0.2, 0.15, 0.12, -0.8).foot(1, 0.1, A, -0.12).palm(0, 0, -1, 0).tips(0, 0.6, -0.8, 0); s.p.seat = true; s.p.lean = 1.05; s.p.look = -0.2; } }, { t: 0.42, p: (s) => { s.hip(-0.03, 0.68, 0).hand(0, 0.12, 0.56, 0.28).hand(1, 0.2, 0.68, -0.22).foot(0, -0.05, 0.11, 0.12, -0.4).foot(1, 0.1, A, -0.12); s.p.lean = 0.6; s.p.look = -0.12; } }, { t: 0.62, p: (s) => { s.hip(0.02, 0.89, 0); s.p.lean = 0.1; } }]);

// ------------------------------------------------------------------ dances --
/** The recorded dances are loops of a second or two. Told one after the other, each a few times and a few times the other way round, nobody can say where they begin again.
 *  [name, times, times mirrored, how fast] */
const PROGRAM: readonly (readonly [string, number, number, number])[] = [['groove', 4, 3, 1], ['twist', 4, 3, 1], ['pony', 3, 2, 1], ['salsa', 2, 2, 1], ['cabbage', 3, 2, 1.05], ['egyptian', 3, 2, 1]];
/** The n-th time one dances it begins with the n-th dance, and goes on with the next ones. */
export const DANCE: Motion[] = PROGRAM.map((_, n) => {
  let built: Motion | null = null;
  const build = () => { const l = [...PROGRAM.slice(n), ...PROGRAM.slice(0, n)].flatMap(([m, a, b, speed]) => { const d = clip(m).length; return [{ m, from: 0, to: a * d, speed, fade: 0.42 }, { m, from: d * 0.5, to: d * (0.5 + b), speed, mirror: true, fade: 0.36 }]; }); return cut(l, { back: 0, top: (t, b) => tip(b, 0.16 * drift(t * 1.1, 0.4), 0.05 * drift(t * 0.9, 0.7), 0.05 * drift(t, 0.2)), grip: [0.45, 0.45] }); };
  return { length: 1, loop: true, grips: [0.45, 0.45], sample(t, o) { (clipsReady() ? (built ??= build()) : build()).sample(t, o); } };
});

/** Arms up, down to the toes, hands behind the head: the recorded ones, with a breath in between. */
export const STRETCH = cut([{ m: 'stretch', from: 0.55, to: 3.3 }, { m: 'toes', from: 0.35, to: 1.75, speed: 0.75, fade: 0.55 }, { m: 'yawn', from: 0.35, to: 2.9, speed: 0.92, fade: 0.5 }, { m: 'idle', from: 1, to: 1.6, fade: 0.5 }], { grip: (t, g) => { g[0] = g[1] = 0.25 - 0.15 * span(t, 0.6, 1.2, 2, 2.8); } });

/** Nine of them, then the hands on the knees until there is air again. */
export const JACKS = (() => {
  const pant = drawn((s, t) => { const q = sin(t * 5.6), p = s.p; s.hip(-0.13, 0.8 + 0.006 * q, 0).hand(0, 0.17, 0.52, 0.185).hand(1, 0.17, 0.52, -0.185).palm(0, -0.75, -0.6, 0).palm(1, -0.75, -0.6, 0).tips(0, 0.5, -0.85, -0.2).tips(1, 0.5, -0.85, 0.2).foot(0, 0.02, A, 0.17, 0, 0.12).foot(1, 0, A, -0.17, 0, 0.12); p.lean = 0.86 + 0.035 * q; p.look = -0.3 + 0.12 * q + 0.35 * bell(t, 1.5, 1.4); p.face = 0.3 * drift(t * 1.3, 0.2); p.shrug[0][0] = p.shrug[1][0] = 0.1 + 0.05 * q; p.grip[0] = p.grip[1] = 0.45; });
  let built: Motion | null = null;
  const build = () => { const d = clip('jacks').length; return cut([{ m: 'jacks', from: 0, to: 9 * d }, { m: pant, from: 0, to: 3.6, fade: 0.45 }], { back: 0, grip: [0.25, 0.25] }); };
  return { length: 1, loop: true, grips: [0.25, 0.25], sample(t, o) { (clipsReady() ? (built ??= build()) : build()).sample(t, o); } } as Motion;
})();

/** Beats of the guitar: 0.47 s each. The tune is in game/emotes.ts. */
export const BEAT = 0.47, BARS = 28;
/** How far up the neck the left hand is, beat by beat. */
const NECK = [0, 1, 0, 2, 0, 1, 3, 2];
/** Air guitar: a riff with the head, two windmills, a solo with the back bent, and one jump at the end. `from` is the beat it begins with. */
export const guitar = (from = 0) => drawn((s, T) => {
  const p = s.p, t = max(0, T - 0.3) + from * BEAT, b = (t / BEAT) % BARS, half = b * 2, tick = b - Math.floor(b), hit = exp(-tick * 5.5), sway = sin((b * PI) / 2);
  const riff = b < 8 ? 1 : b >= 12 && b < 16 ? 1 : 0, mill = b >= 8 && b < 12 ? 1 : 0, round = span(b, 7.7, 8.15, 11.8, 12.2), solo = span(b, 15.6, 16.4, 25, 25.7), leap = b >= 25.6 && b < 27.2 ? (b - 25.6) / 1.6 : -1, land = b >= 27.2 ? 1 - ramp(b, 27.2, 27.95) : 0, air = leap >= 0 ? sin(PI * leap) : 0, squat = (leap >= 0 ? bell(leap, 0, 0.36) : 0) + bell(b, 25.45, 0.6) + 0.9 * land * exp(-(b - 27.2) * 2.4);
  // The body: wide, knees loose, the head goes with every beat.
  s.hip(-0.02 - 0.05 * solo, 0.86 - 0.025 * hit * (1 - solo) - 0.05 * solo - 0.13 * squat + 0.3 * air, 0.045 * sway); p.hips[2] = -0.09 * sway; p.chest[2] = 0.07 * sway; p.hips[0] = -0.25; p.twist = -0.22 + 0.06 * sin(b * PI);
  p.lean = 0.12 + (0.16 * hit * riff + 0.12 * mill) - 0.42 * solo + 0.1 * squat; p.chest[1] = -0.16 * solo; p.look = (0.1 + 0.62 * hit) * riff + 0.2 * mill - 0.5 * solo - 0.2 * air; p.tilt = 0.1 * sway + 0.14 * solo * sin(b * 0.9); p.face = 0.35 * (riff + mill) + 0.1 * solo;
  s.foot(0, 0.05, A + 0.3 * air, 0.23, -0.5 * air, 0.35).foot(1, 0.02 + 0.1 * air, A + 0.3 * air + 0.02 * max(0, sin(b * 2 * PI)) * riff, -0.24, -0.4 * air + 0.22 * max(0, sin(b * 2 * PI)) * riff, 0.3);
  if (air) { p.feet[0][0] -= 0.26 * air; p.feet[0][1] += 0.12 * air; p.feet[1][0] += 0.2 * air; }
  // The neck of the guitar runs from the belly out to the left and up; on the solo it comes up higher.
  const cx = p.hip[0] + 0.2 + 0.36 * sin(p.lean) * 0.4, cy = p.hip[1] + 0.13, up = 0.32 + 0.38 * solo + 0.2 * air, nx = 0.36, nz = -0.86, l = Math.hypot(nx, up, nz), fret = (0.3 + 0.16 * (0.5 + 0.5 * sin(b * 2.3)) + 0.025 * sin(b * 12)) * solo + (0.45 + 0.035 * (NECK[Math.floor(b) % 8] + (NECK[Math.floor(b + 1) % 8] - NECK[Math.floor(b) % 8]) * ramp(tick, 0.72, 1))) * (1 - solo), h = fret + 0.1;
  s.hand(1, cx + (nx / l) * h, cy + (up / l) * h - 0.03, (nz / l) * h).palm(1, -0.25, 0.7, 0.65).tips(1, 0.35, 0.55, 0.75).bend(1, 0.15, -1, -0.55); p.grip[1] = 0.62 + 0.12 * sin(b * 12) * solo;
  // The other one: down on the beat and up in between, faster in the solo, or right round.
  const beat = solo > 0.5 ? cos(half * 4 * PI) : cos(half * PI), wide = 0.085 - 0.045 * solo, sx = p.hip[0] + 0.25, sy = cy - 0.02 + wide * beat;
  s.hand(0, sx, sy, 0.13).palm(0, -0.9, 0, -0.45).tips(0, 0.1, -0.5, -0.85).bend(0, -0.35, -0.7, 1);
  if (round) { const a = (b - 8) * PI + 0.35, S = p.hip[1] + 0.43, H = p.hands[0], k = round, to = (from: number, v: number) => from + (v - from) * k; s.hand(0, to(H[0], p.hip[0] + 0.06 + 0.46 * sin(a)), to(H[1], S - 0.46 * cos(a)), to(H[2], 0.3)).palm(0, -0.9 * (1 - k) - 0.1 * k, 0, to(-0.45, -1)).tips(0, to(0.1, sin(a)), to(-0.5, -cos(a)), to(-0.85, 0.15)).bend(0, to(-0.35, -0.2), to(-0.7, -0.4), 1); p.shrug[0][0] = 0.15 * k * max(0, -cos(a)); }
  p.grip[0] = 0.75;
});
export const GUITAR = guitar();

/** A robot: one joint after the other, at once, and then nothing. Every row is a beat of half a second: head turn, head down, chest turn, bow, hips, then for the right and the left arm forward, out and elbow. An elbow below zero is bent as well, but the forearm hangs from it. */
export const STEPS: readonly (readonly number[])[] = [
  [0, 0, 0, 0, 0, 0, 8, 90, 0, 8, 90], [40, 0, 0, 0, 0, 0, 8, 90, 0, 8, 90], [40, 0, 0, 0, 0, 0, 8, 90, 90, 8, 90], [-40, 0, 0, 0, 0, 90, 8, 90, 0, 8, 90], [-40, 0, 35, 0, 0, 90, 8, 90, 0, 8, 90], [0, 0, 35, 0, 0, 90, 8, 0, 0, 8, 90], [0, 0, -35, 0, 0, 90, 8, 0, 0, 8, 90], [0, 20, -35, 25, 0, 0, 90, 90, 0, 8, 90],
  [0, 20, -35, 25, 0, 0, 90, 90, 0, 90, 90], [0, 0, 0, 0, 0, 0, 90, 90, 0, 90, 90], [0, 0, 0, 0, 0, 0, 90, -90, 0, 90, 90], [25, 0, 0, 0, 0, 0, 90, -90, 0, 90, -90], [25, 0, 0, 0, 30, 0, 90, 90, 0, 90, -90], [-25, 0, 0, 0, -30, 0, 90, -90, 0, 90, 90], [0, 35, 0, 40, 0, 0, 90, -90, 0, 90, -90], [0, 35, 0, 40, 0, 0, 8, 10, 0, 8, 10],
];
/** `from` is the row it begins with. */
export const robot = (from = 0) => drawn(() => {}, { top: (T, b) => {
  const beat = 0.5, k = T / beat, i = Math.floor(k), u = (k - i) * beat, n = STEPS.length, a = STEPS[(i + from + n - 1) % n], c = STEPS[(i + from) % n], D = PI / 180, first = i ? 1 : 0;
  // Out in a tenth of a second at an even pace, and a small shudder when it stops.
  const g = min(1, u / 0.13), r = u > 0.13 ? 0.05 * exp(-(u - 0.13) * 22) * sin((u - 0.13) * 95) : 0, v = (e: number) => { const p = a[e] * first; return (p + (c[e] - p) * (g + r)) * D; };
  const drop = 0.018 * (1 + sin(k * PI));
  sway(b, 0, -0.03 - drop * 0.4 - 0.05 * (v(3) / 0.7), 0);
  nudge(b, 0, 0, v(4)); nudge(b, B.spine, -v(3) * 0.55, v(2) * 0.4 - v(4) * 0.5); nudge(b, B.chest, -v(3) * 0.45, v(2) * 0.6 - v(4) * 0.5); nudge(b, B.neck, -v(1) * 0.4 + v(3) * 0.4, (v(0) - v(2)) * 0.4); nudge(b, B.head, -v(1) * 0.6 + v(3) * 0.4, (v(0) - v(2)) * 0.6);
  for (const s of [0, 1] as const) { // arms anew from hanging straight: turned inward, forward, out, elbow
    const U = (s ? B.upperL : B.upperR) * 4, z = s ? -1 : 1, e = 5 + s * 3, was = a[e + 2] * first, now = c[e + 2], to = (p: number, q: number) => (p + (q - p) * (g + r)) * D; b.q.fill(0, U, U + 12); b.q[U + 3] = b.q[U + 7] = b.q[U + 11] = 1; b.q.fill(0, U - 4, U); b.q[U - 1] = 1;
    nudge(b, U / 4, 0, z * to(was < 0 ? 90 : 0, now < 0 ? 90 : 0)); nudge(b, U / 4, v(e), 0, 0); nudge(b, U / 4, 0, 0, -z * v(e + 1)); nudge(b, U / 4 + 1, max(0, to(Math.abs(was), Math.abs(now))), 0, 0);
  }
  b.solve();
} });
export const ROBOT = robot();

// ------------------------------------------------- with something in hand --
/** The flag that goes up after a win, out of the back pocket: high over the head, from one side to the other, then around the shoulders. `FLAG(t)` is how far it is out. */
export const FLAG = (t: number) => ramp(t, 0.42, 0.95);
/** `up` and `on`: seconds high over the head and around the shoulders. */
export const fly = (up = 5, on = 4.4, quick = 3.3) => {
  const high = (s: Sketch) => { s.hip(-0.01, 0.915, 0).hand(0, -0.05, 1.77, 0.45).hand(1, -0.05, 1.77, -0.45).bend(0, 0.1, -0.5, 1).bend(1, 0.1, -0.5, -1).palm(0, 1, 0.1, -0.3).palm(1, 1, 0.1, 0.3).tips(0, 0, 1, 0.25).tips(1, 0, 1, -0.25).foot(0, 0.02, A, 0.15, 0, 0.12).foot(1, -0.02, A, -0.15, 0, 0.12); s.p.lean = -0.06; s.p.look = -0.3; s.p.shrug[0][0] = s.p.shrug[1][0] = 0.12; s.p.grip[0] = s.p.grip[1] = 1; };
  const cape = (s: Sketch) => { s.hip(0.01, 0.92, 0).hand(0, -0.11, 1.4, 0.58).hand(1, -0.11, 1.4, -0.58).bend(0, -0.3, -1, 0.3).bend(1, -0.3, -1, -0.3).palm(0, 0.3, -1, 0).palm(1, 0.3, -1, 0).tips(0, 0.1, 0.1, 1).tips(1, 0.1, 0.1, -1).foot(0, 0.04, A, 0.16, 0, 0.15).foot(1, -0.04, A, -0.16, 0, 0.15); s.p.lean = -0.07; s.p.look = -0.16; s.p.grip[0] = s.p.grip[1] = 1; };
  const F = flow([{ t: 0, p: () => {} },
    { t: 0.32, p: (s) => { s.hip(0, 0.9, -0.02).hand(0, -0.15, 0.93, 0.17).bend(0, -0.8, 0, 1).tips(0, 0.1, -1, -0.2).palm(0, 1, 0, 0).hand(1, 0.12, 0.92, -0.26); s.p.lean = 0.05; s.p.twist = -0.25; s.p.face = -0.35; s.p.look = 0.3; s.p.grip[0] = 0.6; } },
    { t: 0.58, p: (s) => { s.hip(0.01, 0.89, 0).hand(0, 0.22, 1.02, 0.36).hand(1, 0.28, 1.05, -0.12).palm(1, 0, 0, 1); s.p.lean = 0.08; s.p.twist = -0.05; s.p.look = 0.3; s.p.grip[0] = s.p.grip[1] = 1; } },
    { t: 0.86, p: (s) => { s.hip(0.01, 0.86, 0).hand(0, 0.4, 1.12, 0.38).hand(1, 0.4, 1.12, -0.38); s.p.lean = 0.12; s.p.look = 0.1; s.p.grip[0] = s.p.grip[1] = 1; } },
    { t: 1.18, p: (s) => { high(s); s.p.hip[1] += 0.02; s.p.hands[0][1] += 0.05; s.p.hands[1][1] += 0.05; s.foot(0, 0.02, A + 0.04, 0.15, -0.35, 0.12).foot(1, -0.02, A + 0.04, -0.15, -0.35, 0.12); } }, { t: 1.4, p: high, hold: up },
    { t: 1.85, p: (s) => { s.hip(-0.02, 0.9, 0).hand(0, -0.06, 1.62, 0.5).hand(1, -0.06, 1.62, -0.5).bend(0, 0, -0.8, 1).bend(1, 0, -0.8, -1).foot(0, 0.03, A, 0.155, 0, 0.13).foot(1, -0.03, A, -0.155, 0, 0.13); s.p.lean = -0.02; s.p.look = -0.05; s.p.grip[0] = s.p.grip[1] = 1; } }, { t: 2.2, p: cape, hold: on },
    { t: 2.6, p: (s) => { cape(s); s.hip(-0.01, 0.87, 0).hand(0, 0.02, 1.36, 0.55).hand(1, 0.02, 1.36, -0.55); s.p.lean = 0.04; } }, { t: 3.0, p: high }], { back: 5,
    top: (t, b) => {
      const u = t < 1.4 ? -1 : (t - 1.4) % (F.length - F.at(5)), hi = u < 0 ? 0 : ramp(t, 1.4, 2) * (1 - ramp(u, up - 0.3, up + 0.1) + ramp(u, up + on + 0.8, up + on + 1.2)), lo = u < 0 ? 0 : span(u, up + 0.8, up + 1.4, up + on + 0.2, up + on + 0.7), q = sin(t * quick), r = sin(t * quick - 0.5);
      if (hi > 0.01) { sway(b, 0, -0.022 * hi * (0.5 + 0.5 * cos(t * 2 * quick)), 0.055 * q * hi); nudge(b, B.spine, 0, 0, 0.1 * r * hi); nudge(b, B.chest, 0, 0, 0.12 * r * hi); nudge(b, B.collarR, 0, 0, 0.1 * r * hi); nudge(b, B.collarL, 0, 0, 0.1 * r * hi); nudge(b, B.head, 0, 0, -0.08 * r * hi); b.solve(); }
      if (lo > 0.01) { const w = sin(t * 1.7); sway(b, 0, 0, 0.02 * w * lo); nudge(b, B.spine, 0, 0.16 * w * lo); nudge(b, B.chest, 0, 0.2 * w * lo); nudge(b, B.head, 0, 0.12 * w * lo); nudge(b, B.collarR, 0, 0.1 * lo * sin(t * 3.1), -0.07 * lo * sin(t * 3.1)); nudge(b, B.collarL, 0, -0.1 * lo * sin(t * 3.1 + 1), 0.07 * lo * sin(t * 3.1 + 1)); b.solve(); }
      alive(b, t, 0.5);
    } });
  return F;
};
export const FLY = fly();

/** A picture of oneself: three tries, each with another idea for the free hand, a look at the result, a nod, and again. */
export const CLICKS: readonly number[] = [2.0, 4.0, 6.0];
/** `pick` are the three ideas: a hand on the hip, a wave, two fingers, a hand behind the head, a kiss. */
export const selfie = (pick: readonly [number, number, number]) => {
  const out = (s: Sketch, x = 0) => { s.hand(0, 0.385, 1.6 + x, 0.29).bend(0, 0.2, -1, 0.6).palm(0, -0.93, -0.12, -0.32).tips(0, -0.1, 0.96, -0.24).foot(0, 0.03, A, 0.12, 0, 0.12).foot(1, -0.03, A, -0.12, 0, 0.1); s.p.grip[0] = 0.42; s.p.look = -0.12; s.p.face = -0.22; s.p.lean = -0.05; };
  const one = (s: Sketch) => { out(s); s.hip(0, 0.9, -0.045).hand(1, 0.02, 1.0, -0.27).bend(1, -0.35, 0, -1).tips(1, 0.75, -0.45, 0.5).palm(1, 0, 0, 1); s.p.hips[2] = 0.1; s.p.chest[2] = -0.08; s.p.tilt = 0.2; s.p.twist = 0.14; s.p.grip[1] = 0.15; s.p.knee[1] = 0.1; };
  const two = (s: Sketch) => { out(s, 0.04); s.hip(-0.01, 0.905, 0.04).hand(1, 0.02, 1.76, -0.4).bend(1, 0, -0.4, -1).palm(1, 1, 0.1, 0.2).tips(1, 0, 1, -0.3); s.p.hips[2] = -0.09; s.p.chest[2] = 0.08; s.p.tilt = -0.16; s.p.twist = 0.1; s.p.grip[1] = 0.04; };
  const three = (s: Sketch) => { out(s, -0.09); s.hip(-0.06, 0.84, 0).hand(1, -0.12, 1.36, -0.42).bend(1, 0.2, -1, -0.5).palm(1, 0.1, -0.2, 1).tips(1, -1, 0.35, -0.2); s.p.lean = 0.2; s.p.look = -0.34; s.p.tilt = 0.12; s.p.grip[1] = 0.95; s.p.point[1] = 1; };
  const four = (s: Sketch) => { out(s, 0.02); s.hip(-0.02, 0.9, 0.05).hand(1, -0.08, 1.57, -0.16).bend(1, 0.1, 0.2, -1).palm(1, 0.8, 0, 0.5).tips(1, -0.3, 0.2, 0.9); s.p.hips[2] = -0.08; s.p.chest[2] = -0.06; s.p.tilt = 0.17; s.p.lean = -0.09; s.p.grip[1] = 0.3; };
  const five = (s: Sketch) => { out(s, -0.04); s.hip(-0.03, 0.885, -0.02).hand(1, 0.19, 1.4, -0.05).bend(1, 0.1, -1, -0.5).palm(1, -0.9, 0.3, 0.2).tips(1, 0, 0.8, 0.5); s.p.lean = 0.1; s.p.look = -0.26; s.p.tilt = -0.14; s.p.twist = 0.18; s.p.grip[1] = 0.12; };
  const [A1, A2, A3] = pick.map((k) => [one, two, three, four, five][k]);
  const check = (s: Sketch) => { s.hip(0.005, 0.905, 0.02).hand(0, 0.29, 1.2, 0.1).bend(0, -0.35, -1, 0.4).palm(0, -0.8, 0.55, -0.12).tips(0, 0.45, 0.82, -0.3).hand(1, 0.27, 1.17, -0.05).bend(1, -0.35, -1, -0.5).palm(1, -0.2, -0.4, 1).tips(1, 0.55, 0.7, 0.45); s.p.lean = 0.06; s.p.look = 0.78; s.p.face = -0.05; s.p.grip[0] = 0.5; s.p.grip[1] = 0.7; s.p.point[1] = 1; };
  const F = flow([{ t: 0, p: () => {} },
    { t: 0.3, p: (s) => { s.hip(0, 0.905, -0.015).hand(0, 0.075, 0.9, 0.215).bend(0, -0.9, 0, 0.7).tips(0, 0.3, -1, -0.25); s.p.look = 0.3; s.p.face = -0.2; s.p.grip[0] = 0.5; } }, { t: 0.62, p: (s) => { s.hand(0, 0.3, 1.16, 0.14).bend(0, -0.35, -1, 0.4).palm(0, -0.85, 0.5, -0.12).tips(0, 0.4, 0.85, -0.3); s.p.look = 0.62; s.p.grip[0] = 0.5; } },
    { t: 1.1, p: A1, hold: 1.3 }, { t: 1.75, p: A2, hold: 1.35 }, { t: 2.4, p: A3, hold: 1.35 }, { t: 2.95, p: check, hold: 2.3 }, { t: 3.5, p: A1 }], { back: 3,
    top: (t, b) => {
      const L = F.length - F.at(3), u = t < 1.1 ? 0 : (t - 1.1) % L, c = F.at(6) - 1.1; let snap = 0;
      for (const k of CLICKS) snap += bell(u + 1.1, k, 0.3); // still for the moment that counts
      alive(b, t, 0.9 * (1 - snap)); if (u > c) tip(b, 0, 0.12 * bell(u, c + 1.5, 0.3) + 0.12 * bell(u, c + 1.85, 0.3), 0);
    } });
  return F;
};
export const SELFIE = selfie([0, 1, 2]);
/** Seconds after which the pictures begin again. */
export const SELFIE_ROUND = SELFIE.length - SELFIE.at(3);
