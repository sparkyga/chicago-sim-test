/** The other half of the signal: an orange hand as big as a car. It walks on two fingers and feels its way with the thumb, because it has no eyes either. */
import type { Ink } from './ink';

type P2 = [number, number];
/** Joints: wrist, heel of the hand, knuckles, then three points for each finger beyond its knuckle, and the thumb. */
interface Shape { cuff: P2; wrist: P2; palm: P2; f: [P2, P2, P2, P2][]; thumb: [P2, P2, P2] }
const { sin, cos, min, max, hypot, PI, abs, exp } = Math;

/** As in every lamp: palm to us, fingers up. */
const HALT: Shape = { cuff: [0, -0.1], wrist: [0, 0.35], palm: [0, 1.05], f: [[[0.36, 1.35], [0.4, 1.7], [0.42, 1.98], [0.43, 2.2]], [[0.13, 1.45], [0.14, 1.88], [0.14, 2.2], [0.14, 2.45]], [[-0.11, 1.42], [-0.13, 1.85], [-0.14, 2.14], [-0.15, 2.36]], [[-0.34, 1.3], [-0.39, 1.62], [-0.42, 1.85], [-0.44, 2.04]]], thumb: [[0.34, 0.75], [0.66, 1.05], [0.84, 1.36]] };
/** Closed: it has been looked at. */
const FIST: Shape = { cuff: [-1.0, 1.2], wrist: [-0.72, 0.98], palm: [-0.15, 0.62], f: [[[0.3, 0.72], [0.52, 0.5], [0.34, 0.27], [0.12, 0.34]], [[0.2, 0.6], [0.4, 0.36], [0.2, 0.18], [0.02, 0.28]], [[0.02, 0.5], [0.16, 0.28], [0.0, 0.14], [-0.14, 0.26]], [[-0.14, 0.44], [-0.06, 0.24], [-0.2, 0.13], [-0.3, 0.26]]], thumb: [[0.1, 0.9], [0.42, 0.86], [0.56, 0.62]] };
const WALK: Shape = { cuff: [-0.95, 2.35], wrist: [-0.62, 2.02], palm: [-0.12, 1.55], f: [[[0.2, 1.36], [0.4, 0.8], [0.3, 0.35], [0.3, 0.1]], [[0.0, 1.26], [0.1, 0.7], [0, 0.35], [0, 0.1]], [[-0.22, 1.24], [-0.36, 0.94], [-0.2, 0.74], [-0.02, 0.82]], [[-0.42, 1.3], [-0.6, 1.06], [-0.48, 0.86], [-0.32, 0.92]]], thumb: [[0.18, 1.78], [0.62, 1.86], [0.98, 1.66]] };
const copy = (s: Shape): Shape => JSON.parse(JSON.stringify(s)) as Shape;
/** Knuckle, tip and the lengths of a finger: where its two joints are. It bends ahead at the first and back at the second, like a leg. */
function leg(k: P2, tip: P2, bend: number, out: [P2, P2, P2, P2]) {
  const a = 0.62, b = 0.66, dx = tip[0] - k[0], dy = tip[1] - k[1], d = min(a + b - 0.01, hypot(dx, dy)), l = hypot(dx, dy) || 1, u = (a * a - b * b + d * d) / (2 * d), h = Math.sqrt(max(0, a * a - u * u)) * bend, x = dx / l, y = dy / l;
  out[0] = [k[0], k[1]]; out[1] = [k[0] + x * u - y * h, k[1] + y * u + x * h]; const e: P2 = [k[0] + x * d, k[1] + y * d]; out[3] = e; out[2] = [out[1][0] + (e[0] - out[1][0]) * 0.58 + 0.03 * bend, out[1][1] + (e[1] - out[1][1]) * 0.58];
}

export class Hand {
  S = 0; v = 0; private readonly now = copy(HALT); private readonly goal = copy(HALT); private feet: { at: number; from: number; to: number; t: number }[] = [{ at: 0, from: 0, to: 0, t: 1 }, { at: 0, from: 0, to: 0, t: 1 }];
  mode: 'halt' | 'walk' | 'fist' | 'feel' | 'think' = 'halt';
  /** For `feel`: where the first finger is wanted, along the wall and up. */
  readonly touch: P2 = [1, 1]; private t = 0; size = 1; private bob = 0;
  onstep: (() => void) | null = null;
  put(S: number, mode: Hand['mode'] = 'halt') { this.S = S; this.v = 0; this.mode = mode; for (const [i, f] of this.feet.entries()) { f.at = f.from = f.to = S + (i ? -0.1 : 0.25); f.t = 1; } this.aim(0); Object.assign(this.now, copy(this.goal)); this.size = 1; }

  update(dt: number) {
    if (dt <= 0) return; this.t += dt; this.S += this.v * dt;
    // Feet: a finger that is too far behind takes a step, one at a time.
    const stride = 0.34 + 0.2 * abs(this.v), quick = 0.16 + 0.1 / (0.6 + abs(this.v)), [a, b] = this.feet;
    for (const f of this.feet) if (f.t < 1) { f.t = min(1, f.t + dt / quick); const k = f.t * f.t * (3 - 2 * f.t); f.at = f.from + (f.to - f.from) * k; if (f.t === 1) this.onstep?.(); }
    if (this.mode !== 'halt' && this.mode !== 'fist' && a.t === 1 && b.t === 1) { const rest = [0.32, -0.02], off = this.feet.map((f, i) => this.S + rest[i] - f.at), i = abs(off[0]) > abs(off[1]) ? 0 : 1; if (abs(off[i]) > (abs(this.v) > 0.15 ? stride * 0.5 : 0.1)) { const f = this.feet[i]; f.from = f.at; f.to = this.S + rest[i] + (abs(this.v) > 0.15 ? Math.sign(this.v) * stride * 0.62 : 0); f.t = 0; } }
    if (this.mode === 'halt' || this.mode === 'fist') for (const [i, f] of this.feet.entries()) { f.at = f.from = f.to = this.S + (i ? -0.02 : 0.32); f.t = 1; }
    this.aim(dt);
    const e = 1 - exp(-dt * (this.mode === 'fist' ? 22 : this.mode === 'walk' ? 26 : 9)), n = this.now, g = this.goal, to = (p: P2, q: P2, k = e) => { p[0] += (q[0] - p[0]) * k; p[1] += (q[1] - p[1]) * k; };
    to(n.cuff, g.cuff, e * 0.5); to(n.wrist, g.wrist, e * 0.7); to(n.palm, g.palm, e); n.f.forEach((f, i) => f.forEach((p, j) => to(p, g.f[i][j]))); n.thumb.forEach((p, i) => to(p, g.thumb[i]));
  }
  private aim(dt: number) {
    const { goal: g, mode: m, t } = this;
    if (m === 'halt' || m === 'fist') { const s = m === 'halt' ? HALT : FIST; Object.assign(g, copy(s)); if (m === 'fist') { const q = 0.012 * sin(t * 43); g.palm[0] += q; g.wrist[0] += q; } return; }
    const s = copy(WALK), lift = (i: number) => { const f = this.feet[i]; return f.t < 1 ? sin(f.t * PI) * (0.14 + 0.09 * abs(this.v)) : 0; };
    this.bob += ((lift(0) + lift(1)) * 0.3 - this.bob) * (1 - exp(-dt * 14)); const lean = min(0.22, this.v * 0.08), b = this.bob;
    const move = (p: P2, x: number, y: number) => { p[0] += x; p[1] += y; };
    if (m === 'feel') { move(s.palm, 0.05, 0.12); move(s.wrist, -0.05, 0.2); move(s.cuff, -0.1, 0.25); for (const f of s.f) for (const p of f) move(p, 0.05, 0.12); move(s.thumb[1], -0.1, 0.1); move(s.thumb[2], -0.2, 0.2); }
    for (const p of [s.palm, s.wrist, s.cuff, ...s.thumb]) move(p, lean, b); for (const f of s.f) for (const p of f) move(p, lean, b);
    // The thumb goes ahead and pats the wall.
    if (m === 'walk') { const a = sin(t * 5.2); move(s.thumb[1], 0.02 * a, 0.09 * a); move(s.thumb[2], 0.06 * a + 0.05, 0.2 * a); }
    const legs = m === 'walk' ? [0, 1] : [1, 2]; // whoever feels stands on the two behind
    legs.forEach((i, k) => leg(s.f[i][0], [this.feet[k].at - this.S - (m === 'walk' ? 0 : 0.2), 0.11 + lift(k)], 1, s.f[i]));
    if (m === 'feel') { const k = s.f[0][0], q = 0.03 * sin(t * 9); leg(k, [this.touch[0] - this.S + q, this.touch[1] + 0.05 * sin(t * 6.1)], 1, s.f[0]); }
    if (m === 'think') { const d = (o: number) => max(0, sin(t * 7 - o)) * 0.16; leg(s.f[0][0], [0.62, 0.11 + d(1.6)], 1, s.f[0]); s.f[3] = [s.f[3][0], [-0.62, 1.0], [-0.72, 0.55], [-0.66, 0.13 + d(0)]]; }
    Object.assign(g, s);
  }

  draw(ink: Ink) {
    const n = this.now, k = this.size, L = (a: P2, b: P2, r: number, q = r, g = 0) => ink.line(a[0] * k, a[1] * k, b[0] * k, b[1] * k, r * k, q * k, g * k, g * k), G = 0.045;
    const finger = (i: number, r: number, g = G) => { const f = n.f[i]; ink.limb(); L(f[0], f[1], r, r * 0.92, 0); ink.r[ink.n * 4 - 1] = g * k; L(f[1], f[2], r * 0.92, r * 0.86, g); L(f[2], f[3], r * 0.86, r * 0.76, g); };
    finger(3, 0.115); finger(2, 0.125);
    ink.limb(); L(n.cuff, n.wrist, 0.2, 0.25); L(n.wrist, n.palm, 0.27, 0.32); for (const i of [0, 1, 2, 3]) L(n.palm, n.f[i][0], 0.26, 0.15);
    finger(1, 0.14); finger(0, 0.14);
    ink.limb(); L([(n.wrist[0] + n.palm[0]) / 2, (n.wrist[1] + n.palm[1]) / 2], n.thumb[0], 0.2, 0.17); L(n.thumb[0], n.thumb[1], 0.17, 0.14, G); L(n.thumb[1], n.thumb[2], 0.14, 0.115, G);
    return ink;
  }
}
/** Numbers as in the lamp, one metre high, 0 at the lower left. */
const SEG: Record<string, P2[]> = { a: [[0, 1], [0.5, 1]], b: [[0.5, 1], [0.5, 0.5]], c: [[0.5, 0.5], [0.5, 0]], d: [[0, 0], [0.5, 0]], e: [[0, 0.5], [0, 0]], f: [[0, 1], [0, 0.5]], g: [[0, 0.5], [0.5, 0.5]] }, NUM = ['abcdef', 'bc', 'abged', 'abgcd', 'fgbc', 'afgcd', 'afgedc', 'abc', 'abcdefg', 'abcdfg'];
/** Draw one. North is to the left as one looks at the wall, so it is turned round. */
export function digit(ink: Ink, n: number, x: number, y: number, k = 1) { for (const s of NUM[n]) { const [a, b] = SEG[s]; ink.limb().line(x + (0.25 - a[0]) * k, y + a[1] * k, x + (0.25 - b[0]) * k, y + b[1] * k, 0.075 * k, 0.075 * k); } return ink; }

/** The one from the blue square, who has been watching: the fastest of them all. Leans ahead when it goes. `wave` 0 to 1, `spin` turns the wheel. */
export function racer(ink: Ink, t: number, lean: number, wave: number, k = 0.92) {
  const L = (ax: number, ay: number, bx: number, by: number, r: number, q = r, g = 0) => ink.line(ax * k, ay * k, bx * k, by * k, r * k, q * k, g * k, g * k), X = 0.22 * lean, w = 0.34 * sin(t * 11) * wave, G = 0.03;
  ink.limb(); L(-0.06, 0.42, 0.36, 0.42, 0.5 - 0.5 + 0.05, -0.05); // wheel: middle and a point on the rim
  ink.limb(); L(0.46, 0.13, 0.55, 0.13, 0.05, -0.045); ink.limb(); L(-0.02, 0.62, 0.36, 0.6, 0.1, 0.09, G); L(0.36, 0.6, 0.47, 0.26, 0.085, 0.07, G); L(0.47, 0.22, 0.62, 0.2, 0.055, 0.05, G);
  ink.limb(); L(-0.04, 0.66, -0.02 + X, 1.12, 0.115, 0.135, G);
  const push = lean * sin(t * 9); ink.limb(); if (wave > 0.05) { L(0.02 + X, 1.17, 0.24 + X, 1.36 * wave + 1.0 * (1 - wave), 0.062, 0.06, 0); L(0.24 + X, 1.36 * wave + 1.0 * (1 - wave), 0.3 + X + w, 1.72 * wave + 0.8 * (1 - wave), 0.06, 0.06, G); } else { L(0.02 + X, 1.17, -0.14 + X * 0.6 + 0.08 * push, 0.92, 0.062, 0.06, 0); L(-0.14 + X * 0.6 + 0.08 * push, 0.92, 0.12 + 0.22 * push, 0.78 - 0.06 * abs(push), 0.06, 0.06, G); }
  ink.limb().dot((0.03 + X * 1.35) * k, 1.5 * k, 0.165 * k, G * k);
  return ink;
}
void cos;
