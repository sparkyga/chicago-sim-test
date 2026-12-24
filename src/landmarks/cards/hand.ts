import * as THREE from 'three';
import { cone, type Field, melt, onto, soft } from '../../anim/skin';
import type { V3 } from '../../anim/rig';
import { lambert } from '../../render/materials';

/** Hands that are looked at from half a metre: five fingers with three joints each, a palm, nails, a forearm and a rolled-up sleeve.
 *
 *  Frame of a right hand as in anim/rig.ts: the wrist is the origin, fingers hang along -y, the thumb is at +x, the palm faces -z, the elbow is at y = +0.25. A left hand is
 *  the same one in the mirror. One skin of about 1,900 triangles, bent on the graphics card. */

const { sin, cos, PI, min, max, hypot } = Math, TAU = PI * 2;

/** Joints of the four fingers: where they start, how they fan out, three lengths, and how thick they are. */
const FINGERS: { at: V3; fan: number; l: [number, number, number]; r: number }[] = [
  { at: [0.0315, -0.090, 0.0005], fan: 0.07, l: [0.043, 0.026, 0.0235], r: 0.0102 },
  { at: [0.0105, -0.095, 0.0025], fan: 0.012, l: [0.0475, 0.030, 0.0245], r: 0.0104 },
  { at: [-0.0105, -0.0905, 0.0015], fan: -0.05, l: [0.044, 0.028, 0.024], r: 0.0098 },
  { at: [-0.0300, -0.081, -0.0015], fan: -0.13, l: [0.034, 0.0205, 0.021], r: 0.0086 },
];
/** The thumb: its saddle joint near the wrist, the way it points, and the axis it bends about. */
const THUMB = { at: [0.0205, -0.0215, -0.0075] as V3, l: [0.044, 0.034, 0.0285] as const, r: 0.0118 }, TD = new THREE.Vector3(0.62, -0.74, -0.26).normalize(), TX = new THREE.Vector3().crossVectors(TD, new THREE.Vector3(-0.82, -0.15, -0.55)).normalize();
const HAND = 0, FORE = 16, UPPER = 17, BONES = 18, ELBOW = 0.25, SHOULDER = 0.52;

/** How far everything is bent, in radians. Fingers from index to little one: bent at the knuckle, at the middle joint, spread away from the middle finger; the last joint follows
 *  the middle one. Thumb: swung toward the fingers, brought in front of the palm, its two outer joints. */
export interface Grip { k: readonly [number, number, number, number]; m: readonly [number, number, number, number]; s: readonly [number, number, number, number]; t: readonly [number, number, number, number]; /** Last joints of the fingers, as a part of the middle ones. */ e?: number }
export const GRIPS = {
  /** Hangs, does nothing. */
  rest: { k: [0.22, 0.3, 0.38, 0.45], m: [0.38, 0.46, 0.5, 0.5], s: [0.02, 0, 0, -0.03], t: [0.18, 0.25, 0.12, 0.2] },
  /** Flat on the table, fingers together or spread. */
  flat: { k: [0.05, 0.03, 0.04, 0.06], m: [0.08, 0.08, 0.1, 0.12], s: [-0.03, 0, 0.03, 0.08], t: [0.05, 0.02, 0.05, 0.08] },
  fan: { k: [0, -0.02, 0, 0.02], m: [0.1, 0.12, 0.12, 0.14], s: [0.16, 0.03, -0.1, -0.2], t: [-0.28, 0, 0, 0.1] },
  /** Holds the pack as dealers do: it lies across the palm, three fingers along its side, the index at its front, the thumb on top. */
  pack: { k: [0.62, 1.02, 1.02, 0.98], m: [0.85, 0.78, 0.8, 0.8], s: [0.12, 0, -0.02, -0.04], t: [0.42, 0.62, 0.22, 0.42], e: 0.6 },
  /** The thumb pushes the next card over. */
  push: { k: [0.62, 1.02, 1.02, 0.98], m: [0.85, 0.78, 0.8, 0.8], s: [0.12, 0, -0.02, -0.04], t: [0.12, 0.72, 0.1, 0.3], e: 0.6 },
  /** One card or the edge of a cloth between thumb and two fingers. */
  pinch: { k: [0.88, 0.86, 0.7, 0.66], m: [0.52, 0.5, 0.62, 0.66], s: [-0.02, 0, 0.02, 0.02], t: [0.52, 0.62, 0.22, 0.3], e: 0.5 },
  /** Has just let go of it. */
  let: { k: [0.4, 0.42, 0.42, 0.44], m: [0.28, 0.3, 0.36, 0.4], s: [0.06, 0, -0.03, -0.06], t: [0.16, 0.42, 0.06, 0.12] },
  point: { k: [0.16, 1.3, 1.36, 1.38], m: [0.1, 1.55, 1.6, 1.6], s: [0, 0, 0, 0], t: [0.62, 0.72, 0.5, 0.62] },
  fist: { k: [1.45, 1.5, 1.5, 1.45], m: [1.62, 1.66, 1.66, 1.62], s: [0, 0, 0, 0], t: [0.7, 0.8, 0.45, 0.6] },
  /** Open upward, something lies on it. */
  bowl: { k: [0.3, 0.32, 0.34, 0.36], m: [0.34, 0.34, 0.36, 0.4], s: [0.05, 0, -0.04, -0.1], t: [-0.05, 0.42, 0.1, 0.15] },
  /** The pack from above, thumb on one short side and fingers on the other. */
  over: { k: [0.7, 0.72, 0.72, 0.74], m: [0.42, 0.42, 0.42, 0.44], s: [0.02, 0, -0.01, -0.04], t: [0.2, 0.92, 0.12, 0.18], e: 0.6 },
} satisfies Record<string, Grip>;
export type Hold = keyof typeof GRIPS;

// ------------------------------------------------------------------- shape --
const dirOf = (fan: number): V3 => [sin(fan), -cos(fan), 0];
const along = (p: V3, d: V3, l: number): V3 => [p[0] + d[0] * l, p[1] + d[1] * l, p[2] + d[2] * l];

let made: { right: THREE.BufferGeometry; left: THREE.BufferGeometry } | null = null;
function shape() {
  if (made) return made;
  const pos: number[] = [], nrm: number[] = [], col: number[] = [], rig: number[] = [], idx: number[] = [];
  const F: Field[] = [];
  // The hand without its fingers: long bones, the ball of the thumb, the heel.
  FINGERS.forEach((f) => { const d = dirOf(f.fan), w: V3 = [f.at[0] * 0.56, -0.006, f.at[2] * 0.4]; F.push(cone(w, [f.at[0], f.at[1] + 0.004, f.at[2] - 0.0012], 0.0145, f.r * 1.2)); F.push(cone(f.at, along(f.at, d, f.l[0] * 0.55), f.r * 1.12, f.r)); });
  const T1 = along(THUMB.at, TD.toArray() as V3, THUMB.l[0]), T2 = along(THUMB.at, TD.toArray() as V3, THUMB.l[0] + THUMB.l[1] * 0.5);
  F.push(cone([0.013, -0.018, -0.008], along(THUMB.at, TD.toArray() as V3, THUMB.l[0] * 0.62), 0.0172, 0.0132), cone([-0.021, -0.02, -0.0065], [-0.026, -0.066, -0.006], 0.0135, 0.0115), cone([0, 0.09, 0], [0, 0.0, 0], 0.0225, 0.0215), cone([0.011, 0.09, 0], [0.008, -0.012, 0], 0.0185, 0.0175), cone([-0.011, 0.09, 0], [-0.009, -0.012, 0], 0.0185, 0.0165));
  const palm = melt(0.013, ...F), flesh = melt(0.013, ...F, cone(THUMB.at, T1, 0.0168, 0.0125), cone(T1, T2, 0.0122, 0.0112)), e = 0.0012;
  const slope = (f: Field, p: V3): V3 => { const g: V3 = [f(p[0] + e, p[1], p[2]) - f(p[0] - e, p[1], p[2]), f(p[0], p[1] + e, p[2]) - f(p[0], p[1] - e, p[2]), f(p[0], p[1], p[2] + e) - f(p[0], p[1], p[2] - e)], l = hypot(...g) || 1; return [g[0] / l, g[1] / l, g[2] / l]; };
  const point = (p: V3, n: V3, c: readonly number[], a: number, b: number, w: number) => { pos.push(...p); nrm.push(...n); col.push(c[0], c[1], c[2], c[3] ?? 0); rig.push(a, b, w); return pos.length / 3 - 1; };
  // Colours: factors on the skin. Inside a hand is paler and redder, knuckles are darker, tips a little pink.
  const tint = (n: V3, knuckle = 0, tip = 0): number[] => { const inside = max(0, -n[2]); return [1 + 0.05 * inside + 0.03 * tip, 1 - 0.02 * inside - 0.07 * knuckle - 0.05 * tip, 1 - 0.01 * inside - 0.09 * knuckle - 0.04 * tip]; };
  const band = (R: number[][]) => { for (let j = 1; j < R.length; j++) { const a = R[j - 1], b = R[j], n = a.length; for (let i = 0; i < n; i++) { const k = (i + 1) % n; idx.push(a[i], b[k], b[i], a[i], a[k], b[k]); } } };
  const lid = (r: number[], p: V3, n: V3, c: number[], bone: number) => { const m = point(p, n, c, bone, bone, 1); r.forEach((_, i) => idx.push(r[i], r[(i + 1) % r.length], m)); };

  // Palm and wrist: rings shrunk onto the flesh.
  // Toward the fingers they follow the arc of the knuckles, and the last ones close the webs between them.
  const N = 24, rows: number[][] = [], arc = (x: number) => { const f = FINGERS; if (x >= f[0].at[0]) return f[0].at[1] + (x - f[0].at[0]) * 0.5; for (let i = 1; i < 4; i++) if (x >= f[i].at[0]) { const k = (x - f[i].at[0]) / (f[i - 1].at[0] - f[i].at[0]); return f[i].at[1] + (f[i - 1].at[1] - f[i].at[1]) * k; } return f[3].at[1] - (x - f[3].at[0]) * 0.7; };
  const V = [[0.052, 0, 0.036, 0.026], [0.03, 0, 0.034, 0.026], [0.01, 0, 0.034, 0.026], [-0.008, 0, 0.038, 0.026], [-0.024, 0, 0.044, 0.026], [-0.041, 0.2, 0.05, 0.026], [-0.058, 0.45, 0.05, 0.026], [-0.074, 0.8, 0.05, 0.024], [-0.09, 1, 0.046, 0.022], [-0.097, 1, 0.043, 0.017], [-0.102, 1, 0.041, 0.010], [-0.105, 1, 0.039, 0.003]];
  V.forEach(([y, bow, wide, thick]) => { rows.push(Array.from({ length: N }, (_, i) => { const a = (i / N) * TAU, x = cos(a) * wide, p = onto(palm, [x, y + bow * (arc(x) + 0.09), sin(a) * thick], 9), n = slope(flesh, p), c = tint(n, p[1] < -0.08 && n[2] > 0.5 ? 0.5 : 0);
      if (p[1] > -0.02) return point(p, n, c, HAND, FORE, min(1, max(0, (0.03 - p[1]) / 0.045)));
      // What lies past a knuckle goes with that finger, and the ball of the thumb with the thumb.
      let b = 1, near = 1e9; FINGERS.forEach((f, i) => { const d = Math.abs(p[0] - f.at[0]); if (d < near) { near = d; b = 1 + i * 3; } }); const f = FINGERS[(b - 1) / 3], q = dirOf(f.fan), past = soft(-0.009, 0.007, (p[0] - f.at[0]) * q[0] + (p[1] - f.at[1]) * q[1]);
      const u: V3 = [p[0] - THUMB.at[0], p[1] - THUMB.at[1], p[2] - THUMB.at[2]], s = u[0] * TD.x + u[1] * TD.y + u[2] * TD.z, off = hypot(u[0] - TD.x * s, u[1] - TD.y * s, u[2] - TD.z * s), ball = soft(-0.004, 0.026, s) * soft(0.03, 0.013, off);
      return ball > past ? point(p, n, c, 13, HAND, ball) : point(p, n, c, b, HAND, past); })); });
  band(rows);

  /** A finger from its root inside the palm to the tip. Its frame: `d` along, `u` to the back of the finger, `s` across. */
  const finger = (at: V3, d: V3, u: V3, l: readonly number[], r: number, bone: number, root: number, thumb = false) => {
    const s: V3 = [d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0]], total = l[0] + l[1] + l[2], a1 = l[0], a2 = l[0] + l[1], n = 11, R: number[][] = [];
    // Where the rings are, how thick there, and which joints they belong to.
    const T = [root, thumb ? 0.015 : -0.002, a1 * 0.3, a1 * 0.55, a1 - 0.0075, a1 - 0.0005, a1 + 0.0065, a1 + l[1] * 0.5, a2 - 0.006, a2, a2 + 0.0055, a2 + l[2] * 0.42, a2 + l[2] * 0.68, total - 0.006, total - 0.0028, total - 0.0007];
    const thick = (t: number) => { const q = t / total, b = r * (1.05 - 0.2 * q) * (1 + 0.075 * Math.exp(-(((t - a1) / 0.007) ** 2)) + 0.05 * Math.exp(-(((t - a2) / 0.006) ** 2)) - 0.03 * sin(min(1, t / a1) * PI)), end = total - t; return end < 0.0085 ? b * Math.sqrt(max(0.02, 1 - ((0.0085 - end) / 0.0085) ** 2)) : b; };
    for (const t of T) {
      const w = t === root ? r * 0.45 : thick(t) * (thumb ? 1.04 : 1), c = along(at, d, t), flat = t > a2 + 0.004 ? 0.86 : 0.95, soft1 = min(1, max(0, (t - a1 + 0.0085) / 0.017)), soft2 = min(1, max(0, (t - a2 + 0.007) / 0.014)), soft0 = t === root ? 0 : min(1, max(0, thumb ? (t - 0.004) / 0.018 : (t + 0.007) / 0.016));
      const [A, B, k] = t < a1 * 0.6 ? [bone, HAND, soft0] : t < (a1 + a2) / 2 ? [bone + 1, bone, soft1] : [bone + 2, bone + 1, soft2];
      const kn = max(Math.exp(-(((t - a1) / 0.006) ** 2)), 0.8 * Math.exp(-(((t - a2) / 0.005) ** 2))), tip = min(1, max(0, (t - a2 - l[2] * 0.2) / 0.01));
      R.push(Array.from({ length: n }, (_, i) => {
        const a = (i / n) * TAU, x = cos(a), y = sin(a), pad = y < 0 && t > a2 + 0.004 ? 1.12 : 1; let p: V3 = [c[0] + (s[0] * x + u[0] * y * flat * pad) * w, c[1] + (s[1] * x + u[1] * y * flat * pad) * w, c[2] + (s[2] * x + u[2] * y * flat * pad) * w], m: V3 = [s[0] * x + u[0] * y, s[1] * x + u[1] * y, s[2] * x + u[2] * y];
        const close = total - t; if (close < 0.0085) { const v = 0.9 * (1 - close / 0.0085); m = [m[0] * (1 - v) + d[0] * v, m[1] * (1 - v) + d[1] * v, m[2] * (1 - v) + d[2] * v]; const q = hypot(...m); m = [m[0] / q, m[1] / q, m[2] / q]; }
        if (t > root && t < a1 * 0.4) { p = onto(flesh, p, 7); m = slope(flesh, p); }
        return point(p, m, tint([0, 0, y], y > 0.3 ? kn : 0.25 * kn, tip), A, B, k);
      }));
    }
    band(R); lid(R[R.length - 1], along(at, d, total + 0.0002), d, tint([0, 0, 0], 0, 1), bone + 2);
    // The nail, a little pale curved plate.
    const nail: number[][] = []; for (const [f, w] of [[0.34, 0.5], [0.46, 0.74], [0.7, 0.78], [0.87, 0.62]] as const) { const t = a2 + l[2] * f, h = thick(min(t, total - 0.007)), c = along(at, d, t); nail.push([-1, -0.5, 0, 0.5, 1].map((q) => { const a = PI / 2 - q * w, x = cos(a), y = sin(a), o = h * (thumb ? 1.04 : 1) + 0.0003; return point([c[0] + (s[0] * x + u[0] * y * 0.875) * o, c[1] + (s[1] * x + u[1] * y * 0.875) * o, c[2] + (s[2] * x + u[2] * y * 0.875) * o], [s[0] * x + u[0] * y, s[1] * x + u[1] * y, s[2] * x + u[2] * y], f > 0.8 ? [1.16, 1.24, 1.32] : f < 0.4 ? [1.12, 1.12, 1.14] : [1.1, 0.98, 1.0], bone + 2, bone + 2, 1); })); }
    for (let j = 1; j < 4; j++) for (let i = 1; i < 5; i++) idx.push(nail[j - 1][i - 1], nail[j][i], nail[j][i - 1], nail[j - 1][i - 1], nail[j - 1][i], nail[j][i]);
  };
  FINGERS.forEach((f, i) => finger(f.at, dirOf(f.fan), [0, 0, 1], f.l, f.r, 1 + i * 3, -0.012));
  { const d = TD.toArray() as V3, b = new THREE.Vector3().crossVectors(TX, TD).normalize().negate(); finger(THUMB.at, d, b.toArray() as V3, THUMB.l, THUMB.r, 13, -0.002, true); }

  // The forearm, and the sleeve that is rolled up over the elbow. A fourth number in the colour picks cloth.
  const tube = (st: readonly (readonly [y: number, a: number, b: number])[], cloth: boolean, w: (y: number) => [number, number, number]) => {
    const n = 16, R = st.map(([y, a, b], j) => Array.from({ length: n }, (_, i) => { const t = (i / n) * TAU, prev = st[max(0, j - 1)], next = st[min(st.length - 1, j + 1)], tilt = -(next[1] - prev[1]) / ((next[0] - prev[0]) || 1e-3), m: V3 = [cos(t), tilt, sin(t)], q = hypot(...m), folds = cloth ? 1 + 0.02 * sin(t * 3 + y * 90) : 1, [A, B, k] = w(y); return point([cos(t) * a * folds, y, sin(t) * b * folds], [m[0] / q, m[1] / q, m[2] / q], cloth ? [1, 1, 1, 1] : tint([0, 0, 0]), A, B, k); }));
    band([...R].reverse());
  };
  tube([[0.049, 0.0302, 0.0229], [0.075, 0.0318, 0.0262], [0.11, 0.0372, 0.0335], [0.15, 0.0425, 0.0405], [0.19, 0.0445, 0.0435]], false, () => [FORE, FORE, 1]);
  const at = (y: number): [number, number, number] => [FORE, UPPER, min(1, max(0, (ELBOW + 0.03 - y) / 0.06))];
  tube([[0.172, 0.043, 0.042], [0.168, 0.0545, 0.0535], [0.178, 0.0585, 0.0575], [0.196, 0.0575, 0.0565], [0.204, 0.0535, 0.0525]], true, at); // two turns of the cuff
  tube([[0.198, 0.056, 0.055], [0.206, 0.0595, 0.0585], [0.228, 0.0585, 0.0585], [0.25, 0.0585, 0.0605], [0.275, 0.058, 0.06], [0.32, 0.0625, 0.0625], [0.4, 0.068, 0.068], [0.47, 0.0725, 0.0725], [0.53, 0.068, 0.068], [0.565, 0.045, 0.045], [0.575, 0.01, 0.01]], true, at);

  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3)); g.setAttribute('tint', new THREE.Float32BufferAttribute(col, 4)); g.setAttribute('rig', new THREE.Float32BufferAttribute(rig, 3)); g.setIndex(idx);
  const left = new THREE.BufferGeometry(); for (const k of ['position', 'normal', 'tint', 'rig']) left.setAttribute(k, g.getAttribute(k));
  left.setIndex(idx.map((_, i) => idx[i - (i % 3) + [0, 2, 1][i % 3]]));
  return (made = { right: g, left });
}

// ----------------------------------------------------------------- bending --
const M1 = new THREE.Matrix4(), M2 = new THREE.Matrix4(), Q1 = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), Q3 = new THREE.Quaternion(), E1 = new THREE.Vector3(1, 1, 1), V1 = new THREE.Vector3(), ZX = new THREE.Vector3(1, 0, 0), ZY = new THREE.Vector3(0, 1, 0), ZZ = new THREE.Vector3(0, 0, 1), MIRROR = new THREE.Matrix4().makeScale(1, 1, -1);

/** One arm from the shoulder down, right or left. */
export class Hand {
  readonly mesh: THREE.Mesh;
  /** Bones as the shader wants them: from the pose it was drawn in to where they are. */
  private bones = Array.from({ length: BONES }, () => new THREE.Matrix4());
  /** Joints of the fingers in the frame of the hand (of a right one). */
  private joints = Array.from({ length: BONES }, () => new THREE.Matrix4());
  /** The wrist: everything held is placed against it. In the frame of a left hand the palm faces +z. */
  readonly wrist = new THREE.Matrix4();
  private now: number[]; private want: number[]; private rate = 12;

  constructor(readonly side: 0 | 1, skin: number, cloth: number) {
    const g = shape(), color = (h: number) => new THREE.Color().setHex(h, THREE.SRGBColorSpace);
    const mat = lambert({ name: 'magic-hand', uniforms: { uB: { value: this.bones }, uSkin: { value: color(skin) }, uCloth: { value: color(cloth) } },
      vHead: `attribute vec4 tint;\nattribute vec3 rig;\nuniform mat4 uB[${BONES}];\nvarying vec4 vTint;`,
      vNormal: 'mat4 hand = uB[int(rig.x + 0.5)] * rig.z + uB[int(rig.y + 0.5)] * (1.0 - rig.z); vec3 objectNormal = normalize(mat3(hand) * normal);',
      vBegin: 'transformed = (hand * vec4(position, 1.0)).xyz; vTint = tint;',
      fHead: 'varying vec4 vTint;\nuniform vec3 uSkin;\nuniform vec3 uCloth;',
      color: 'diffuseColor.rgb = mix(uSkin * vTint.rgb, uCloth, step(0.5, vTint.a)) * (0.74 + 0.36 * max(0.0, dot(n, vec3(0.32, 0.86, 0.4))) + 0.1 * n.y); float edge = pow(1.0 - abs(dot(n, V)), 2.5); glow = diffuseColor.rgb * vec3(1.0, 0.62, 0.48) * edge * 0.16 * (1.0 - vTint.a);',
    });
    mat.userData.own = true;
    this.mesh = new THREE.Mesh(side ? g.left : g.right, mat); this.mesh.frustumCulled = false; this.mesh.name = `hand-${side ? 'left' : 'right'}`; this.mesh.userData.keep = true;
    this.now = Hand.flat(GRIPS.rest); this.want = [...this.now]; this.curl();
  }
  private static flat(g: Grip) { return [...g.k, ...g.m, ...g.s, ...g.t, g.e ?? 0.72]; }

  /** Close or open the hand. `rate` is how quickly: about 12 in calm, 40 for a flick. */
  grip(g: Hold | Grip, rate = 12) { this.want = Hand.flat(typeof g === 'string' ? GRIPS[g] : g); this.rate = rate; }
  /** Between two of them. */
  mix(a: Hold, b: Hold, k: number, rate = 40) { const x = Hand.flat(GRIPS[a]), y = Hand.flat(GRIPS[b]); this.want = x.map((v, i) => v + (y[i] - v) * k); this.rate = rate; }
  snap() { this.now = [...this.want]; this.curl(); }
  update(dt: number) { const k = 1 - Math.exp(-this.rate * dt); for (let i = 0; i < this.now.length; i++) this.now[i] += (this.want[i] - this.now[i]) * k; this.curl(); }

  private curl() {
    const J = this.joints, n = this.now;
    for (let i = 0; i < 4; i++) {
      const f = FINGERS[i], b = 1 + i * 3, a = [n[i], n[4 + i], n[4 + i] * n[16]];
      Q1.setFromAxisAngle(ZZ, f.fan + n[8 + i] * 1); Q2.setFromAxisAngle(ZX, a[0]); J[b].compose(V1.set(...f.at), Q1.multiply(Q2), E1);
      for (const k of [1, 2]) { Q2.setFromAxisAngle(ZX, a[k]); J[b + k].copy(J[b + k - 1]).multiply(M1.compose(V1.set(0, -f.l[k - 1], 0), Q2, E1)); }
    }
    // The thumb: its bones are drawn along TD.
    Q1.setFromAxisAngle(ZZ, -n[12]); Q2.setFromAxisAngle(ZY, n[13]); J[13].compose(V1.set(...THUMB.at), Q1.premultiply(Q2), E1);
    for (const k of [1, 2]) { Q3.setFromAxisAngle(TX, n[13 + k]); J[13 + k].copy(J[12 + k]).multiply(M1.compose(V1.copy(TD).multiplyScalar(THUMB.l[k - 1]), Q3, E1)); }
  }

  /** Put the arm into place: frames of the hand, the forearm and the upper arm, as the bones of anim/rig.ts have them. */
  place(hand: THREE.Matrix4, fore: THREE.Matrix4, upper: THREE.Matrix4) {
    const { bones: B, joints: J, side } = this;
    this.wrist.copy(hand); M2.copy(hand); if (side) M2.multiply(MIRROR);
    B[HAND].copy(M2);
    for (let i = 0; i < 5; i++) for (let k = 0; k < 3; k++) { const b = 1 + i * 3 + k; rest(b, V1); B[b].copy(M2).multiply(J[b]); if (i < 4) { Q1.setFromAxisAngle(ZZ, -FINGERS[i].fan); B[b].multiply(M1.makeRotationFromQuaternion(Q1)); } B[b].multiply(M1.makeTranslation(-V1.x, -V1.y, -V1.z)); }
    B[FORE].copy(fore); if (side) B[FORE].multiply(MIRROR); B[FORE].multiply(M1.makeTranslation(0, -ELBOW, 0));
    B[UPPER].copy(upper); if (side) B[UPPER].multiply(MIRROR); B[UPPER].multiply(M1.makeTranslation(0, -SHOULDER, 0));
  }
  /** The tip of a finger (0 thumb, 1 index … 4 little one), in the frame of the group. */
  tip(f: number, out: THREE.Vector3) { const b = f ? 3 + (f - 1) * 3 : 15; rest(b, V1); out.copy(V1); if (f) { const q = FINGERS[f - 1], d = dirOf(q.fan); out.addScaledVector(V1.set(d[0], d[1], -0.3), q.l[2] * 0.85); } else out.addScaledVector(TD, THUMB.l[2] * 0.85); return out.applyMatrix4(this.bones[b]); }
  /** A corner as the shader puts it, for pictures and checks without a browser. */
  bent() {
    const g = this.mesh.geometry, P = g.getAttribute('position'), N = g.getAttribute('normal'), R = g.getAttribute('rig'), n = P.count, pos = new Float32Array(n * 3), nrm = new Float32Array(n * 3), a = new THREE.Vector3(), b = new THREE.Vector3();
    for (let i = 0; i < n; i++) { const w = R.getZ(i), A = this.bones[R.getX(i)], B = this.bones[R.getY(i)]; a.fromBufferAttribute(P, i).applyMatrix4(A).multiplyScalar(w).addScaledVector(b.fromBufferAttribute(P, i).applyMatrix4(B), 1 - w).toArray(pos, i * 3); a.fromBufferAttribute(N, i).transformDirection(A).multiplyScalar(w).addScaledVector(b.fromBufferAttribute(N, i).transformDirection(B), 1 - w).normalize().toArray(nrm, i * 3); }
    return { P: pos, N: nrm };
  }
}
/** Where a joint is in the pose the hand is drawn in. */
function rest(b: number, o: THREE.Vector3) {
  const i = Math.floor((b - 1) / 3), k = (b - 1) % 3;
  if (i < 4) { const f = FINGERS[i], d = dirOf(f.fan), l = k > 1 ? f.l[0] + f.l[1] : k ? f.l[0] : 0; return o.set(f.at[0] + d[0] * l, f.at[1] + d[1] * l, f.at[2]); }
  return o.set(...THUMB.at).addScaledVector(TD, k > 1 ? THUMB.l[0] + THUMB.l[1] : k ? THUMB.l[0] : 0);
}
