import type { Shape } from '../../world/build/shape';

type V = [number, number, number];
const add = (a: V, b: V): V => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], mix = (a: V, b: V, t: number): V => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

/** Where the elbow or knee goes when two bones of these lengths reach from a to b. `hint` says which way it bends. */
function joint(a: V, b: V, l0: number, l1: number, hint: V): V {
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.min(l0 + l1 - 0.002, Math.max(0.05, Math.hypot(d[0], d[1], d[2]))), u = d.map((q) => q / (Math.hypot(d[0], d[1], d[2]) || 1)), t = (l0 * l0 - l1 * l1 + L * L) / (2 * L), h = Math.sqrt(Math.max(0, l0 * l0 - t * t));
  const k = hint[0] * u[0] + hint[1] * u[1] + hint[2] * u[2], p = [hint[0] - k * u[0], hint[1] - k * u[1], hint[2] - k * u[2]], m = Math.hypot(p[0], p[1], p[2]) || 1;
  return [a[0] + u[0] * t + (p[0] / m) * h, a[1] + u[1] * t + (p[1] / m) * h, a[2] + u[2] * t + (p[2] / m) * h];
}

/** How a figure stands. Metres for someone 1.8 m tall: +x forward, +y up, +z to their right. Hands and feet are targets, the rest follows. */
export interface Pose {
  /** Size: 1 is 1.8 m tall. */ k: number;
  hips?: V; /** Middle of the shoulders. */ chest?: V; /** Turn of the head to the left, and nod down, in radians. */ look?: [number, number];
  rh?: V; lh?: V; re?: V; le?: V; rf?: V; lf?: V; /** Which way the knees bend. */ rk?: V; lk?: V;
}
export interface Dress {
  /** Colours of skin, clothes and hair. The same bronze for all of them makes a bronze. */ skin: number; cloth: number; legs?: number; hair?: number; shoe?: number;
  /** Surface code for everything. */ code?: number;
  /** Height of the hem of a coat, skirt or robe, and how far it spreads. */ hem?: number; flare?: number; skirt?: number;
  beard?: boolean; long?: boolean; hat?: (S: Shape, at: V) => void; bulk?: number; sides?: number; bare?: boolean; sleeve?: number;
}

/** A person, about 900 triangles. */
export function person(S: Shape, p: Pose, d: Dress) {
  const { k } = p, c = d.code ?? 0, n = d.sides ?? 9, w = d.bulk ?? 1, { skin, cloth } = d, legs = d.legs ?? cloth, hair = d.hair ?? skin, hips = p.hips ?? [0, 0.96, 0], chest = p.chest ?? add(hips, [0.01, 0.49, 0]), q = (v: V): number[] => [v[0] * k, v[1] * k, v[2] * k];
  const tube = (pts: V[], r: (number | [number, number])[], col: number, m = n, caps = true) => S.tube(pts.map(q), r.map((e) => (typeof e === 'number' ? e * k : [e[0] * k, e[1] * k] as [number, number])), m, col, c, caps);
  const ball = (v: V, a: number, b: number, e: number, col: number, lo = -1, hi = 1) => S.ball(v[0] * k, v[1] * k, v[2] * k, a * k, b * k, e * k, n + 1, col, c, lo, hi);
  // Trunk, neck, head.
  const waist = mix(hips, chest, 0.33), rib = mix(hips, chest, 0.7);
  tube([add(hips, [0, -0.1, 0]), hips, waist, rib, add(chest, [0, -0.01, 0]), add(chest, [0.005, 0.075, 0])], [[0.12 * w, 0.09 * w], [0.158 * w, 0.112 * w], [0.142 * w, 0.106 * w], [0.178 * w, 0.125 * w], [0.17 * w, 0.1 * w], [0.062, 0.06]], cloth, n + 2);
  const neck = add(chest, [0.015, 0.05, 0]), [yaw, nod] = p.look ?? [0, 0], up: V = [Math.sin(nod) * 0.2 * Math.cos(yaw), Math.cos(nod) * 0.2, -Math.sin(nod) * 0.2 * Math.sin(yaw)], head = add(neck, up), f: V = [Math.cos(yaw) * Math.cos(nod), -Math.sin(nod), -Math.sin(yaw)], sd: V = [Math.sin(yaw), 0, Math.cos(yaw)];
  const face = (x: number, y: number, z: number): V => [head[0] + f[0] * x + sd[0] * z, head[1] + y + f[1] * x, head[2] + f[2] * x + sd[2] * z];
  tube([neck, mix(neck, head, 0.6)], [0.058, 0.052], skin, 7, false);
  ball(head, 0.098, 0.125, 0.088, skin);
  ball(face(0.092, -0.012, 0), 0.02, 0.026, 0.015, skin); ball(face(0.055, -0.075, 0), 0.05, 0.045, 0.05, skin); // nose, jaw
  ball(face(-0.024, 0.014, 0), 0.1, 0.127, 0.097, hair, 0.5, 1); ball(face(-0.036, 0.002, 0), 0.083, 0.115, 0.094, hair, -0.75, 0.9); // the forehead stays free
  if (d.beard) ball(face(0.045, -0.105, 0), 0.058, 0.075, 0.06, hair);
  if (d.long) tube([face(-0.05, 0.04, 0), face(-0.085, -0.14, 0), face(-0.1, -0.33, 0)], [[0.09, 0.07], [0.1, 0.05], [0.06, 0.03]], hair, 8);
  d.hat?.(S, face(0, 0.06, 0).map((e) => e * k) as V);
  // Arms: shoulder, elbow, wrist, hand.
  const sl = d.sleeve ?? 1;
  for (const [s, hand, hint] of [[1, p.rh ?? [0.06, 0.84, 0.27], p.re ?? [-1, -0.2, 0.5]], [-1, p.lh ?? [0.06, 0.84, -0.27], p.le ?? [-1, -0.2, -0.5]]] as [number, V, V][]) {
    const sh = add(chest, [0, -0.015, s * 0.185 * w]), el = joint(sh, hand, 0.3, 0.27, hint), wr = mix(el, hand, 0.86);
    ball(sh, 0.061 * w, 0.061 * w, 0.061 * w, cloth);
    tube([sh, mix(sh, el, 0.5), el], [0.062 * w, 0.056 * w, 0.046 * w], cloth, 8); ball(el, 0.047 * w, 0.047 * w, 0.047 * w, cloth);
    tube([el, mix(el, wr, 0.4), wr], [0.046 * w, 0.044 * w, 0.032], sl > 0.5 ? cloth : skin, 8);
    ball(hand, 0.04, 0.052, 0.034, skin);
  }
  // Legs: hip, knee, ankle, foot.
  for (const [s, foot, hint] of [[1, p.rf ?? [0.02, 0, 0.1], p.rk ?? [1, 0, 0.1]], [-1, p.lf ?? [0.02, 0, -0.1], p.lk ?? [1, 0, -0.1]]] as [number, V, V][]) {
    const h = add(hips, [0, -0.04, s * 0.085]), an = add(foot, [-0.02, 0.09, 0]), kn = joint(h, an, 0.432, 0.405, hint);
    tube([h, mix(h, kn, 0.45), kn], [0.088 * w, 0.08 * w, 0.058 * w], legs, 8); ball(kn, 0.06 * w, 0.062 * w, 0.06 * w, legs);
    tube([kn, mix(kn, an, 0.32), an], [0.057 * w, 0.06 * w, 0.038], d.bare ? skin : legs, 8);
    tube([add(foot, [-0.075, 0.04, 0]), add(foot, [0.03, 0.05, s * 0.005]), add(foot, [0.17, 0.028, s * 0.02])], [[0.036, 0.04], [0.046, 0.05], [0.036, 0.026]], d.shoe ?? legs, 8);
  }
  if (d.hem !== undefined) { const e = d.flare ?? 1.3, m = (hips[1] + d.hem) / 2; tube([add(waist, [0, 0.02, 0]), hips, [hips[0] - 0.01, m, hips[2]], [hips[0] - 0.02, d.hem, hips[2]]], [[0.148 * w, 0.112 * w], [0.172 * w, 0.13 * w], [0.18 * w * e, 0.145 * w * e], [0.19 * w * e * 1.1, 0.16 * w * e * 1.1]], d.skirt ?? cloth, n + 3); }
}

/** A cloak from the shoulders to near the ground, open in front. Drawn from both sides, so give it the thin shape. */
export function cloak(T: Shape, k: number, chest: V, hem: number, color: number, code: number, spread = 0.42) {
  const N = 9, at = (i: number, r: number, y: number): number[] => { const a = Math.PI * (0.62 + (0.76 * i) / N * 1.0) - Math.PI * 0.0, f = 1 + 0.1 * Math.sin(i * 2.4); return [(chest[0] - 0.02 + Math.cos(a) * r * f) * k, y * k, (chest[2] + Math.sin(a) * 0) * k + Math.cos((i / N) * Math.PI) * r * 0.95 * f * k]; };
  for (let i = 0; i < N; i++) for (const [r0, y0, r1, y1] of [[0.2, chest[1] + 0.05, 0.27, chest[1] - 0.35], [0.27, chest[1] - 0.35, spread, hem]]) T.quad(at(i, r1, y1), at(i + 1, r1, y1), at(i + 1, r0, y0), at(i, r0, y0), color, code);
}

/** A horse standing square or stepping, 1.6 m at the shoulder when k is 1. About 700 triangles. */
export function horse(S: Shape, k: number, color: number, code: number, o: { step?: number; mane?: number; head?: number } = {}) {
  const q = (v: V): number[] => v.map((e) => e * k), n = 9, { step = 0, mane = color, head: hd = 0 } = o, t = (p: V[], r: (number | [number, number])[], c = color, m = n) => S.tube(p.map(q), r.map((e) => (typeof e === 'number' ? e * k : [e[0] * k, e[1] * k] as [number, number])), m, c, code);
  t([[-1.0, 1.32, 0], [-0.86, 1.3, 0], [-0.5, 1.27, 0], [0, 1.22, 0], [0.45, 1.24, 0], [0.75, 1.32, 0], [0.86, 1.36, 0]], [[0.1, 0.14], [0.24, 0.27], [0.28, 0.32], [0.29, 0.32], [0.27, 0.33], [0.2, 0.26], [0.1, 0.14]], color, 12);
  const poll: V = [1.32 + hd * 0.1, 2.12 - hd * 0.35, 0], nose: V = [1.68 - hd * 0.12, 1.72 - hd * 0.5, 0];
  t([[0.62, 1.38, 0], [0.86, 1.68, 0], [1.1, 1.94 - hd * 0.2, 0], poll], [[0.2, 0.3], [0.13, 0.23], [0.1, 0.17], [0.085, 0.12]]);
  t([[poll[0] - 0.05, poll[1] + 0.02, 0], [poll[0] + 0.1, poll[1] - 0.08, 0], [(poll[0] + nose[0]) / 2 + 0.03, (poll[1] + nose[1]) / 2, 0], nose], [[0.09, 0.1], [0.1, 0.13], [0.07, 0.09], [0.055, 0.065]]);
  for (const s of [1, -1]) S.beam(q([poll[0] - 0.02, poll[1] + 0.06, s * 0.055]), q([poll[0] - 0.03, poll[1] + 0.2, s * 0.07]), 0.05 * k, color, code);
  t([[0.66, 1.7, 0], [0.9, 2.0, 0], [1.24, 2.2 - hd * 0.3, 0]], [[0.03, 0.09], [0.035, 0.1], [0.03, 0.06]], mane, 6);
  t([[-1.0, 1.4, 0], [-1.16, 1.32, 0], [-1.22, 0.95, 0], [-1.16, 0.55, 0]], [0.04, 0.075, 0.09, 0.03], mane, 7);
  // Legs with their joints; `step` lifts the near fore and the off hind.
  for (const s of [1, -1]) {
    const f = s > 0 ? step : 0, h = s < 0 ? step : 0;
    t([[0.6, 1.2, s * 0.15], [0.62 + f * 0.28, 0.66 + f * 0.12, s * 0.15], [0.62 + f * 0.1, 0.16 + f * 0.24, s * 0.15], [0.68 + f * 0.06, 0.05 + f * 0.22, s * 0.15]], [0.13, 0.06, 0.042, 0.06], color, 7);
    t([[-0.72, 1.22, s * 0.16], [-0.62 + h * 0.18, 0.86, s * 0.17], [-0.86 + h * 0.24, 0.56 + h * 0.06, s * 0.16], [-0.8 + h * 0.2, 0.16 + h * 0.08, s * 0.16], [-0.74 + h * 0.2, 0.05 + h * 0.06, s * 0.16]], [0.19, 0.12, 0.06, 0.042, 0.06], color, 7);
  }
}

/** A dog, half a metre at the shoulder when k is 1. */
export function dog(S: Shape, k: number, color: number, code: number, o: { sit?: boolean; shaggy?: boolean } = {}) {
  const q = (v: V): number[] => v.map((e) => e * k), t = (p: V[], r: (number | [number, number])[]) => S.tube(p.map(q), r.map((e) => (typeof e === 'number' ? e * k : [e[0] * k, e[1] * k] as [number, number])), 8, color, code), sit = o.sit ? 1 : 0, g = o.shaggy ? 1.3 : 1;
  t([[-0.3, 0.42 - sit * 0.26, 0], [-0.18, 0.44 - sit * 0.2, 0], [0.12, 0.45, 0], [0.24, 0.5, 0]], [0.07 * g, 0.12 * g, 0.13 * g, 0.09 * g]);
  t([[0.2, 0.5, 0], [0.29, 0.66, 0]], [0.09 * g, 0.075 * g]);
  S.ball(0.32 * k, 0.7 * k, 0, 0.095 * g * k, 0.09 * g * k, 0.085 * g * k, 8, color, code); t([[0.36, 0.69, 0], [0.5, 0.66, 0]], [0.055, 0.035]); S.ball(0.51 * k, 0.672 * k, 0, 0.018 * k, 0.018 * k, 0.018 * k, 6, 0x1c1a18, code);
  for (const s of [1, -1]) {
    t([[0.29, 0.76, s * 0.06], [0.27, 0.85, s * 0.075]], [0.04, 0.012]);
    t([[0.16, 0.42, s * 0.075], [0.17, 0.2, s * 0.08], [0.18, 0.02, s * 0.08], [0.22, 0.015, s * 0.08]], [0.06 * g, 0.035 * g, 0.03, 0.025]);
    if (sit) t([[-0.22, 0.2, s * 0.09], [-0.08, 0.16, s * 0.12], [-0.12, 0.02, s * 0.12], [-0.02, 0.015, s * 0.12]], [0.09, 0.07, 0.035, 0.025]); else t([[-0.24, 0.4, s * 0.075], [-0.3, 0.2, s * 0.08], [-0.27, 0.02, s * 0.08], [-0.23, 0.015, s * 0.08]], [0.07 * g, 0.036 * g, 0.03, 0.025]);
  }
  t([[-0.3, 0.44 - sit * 0.3, 0], [-0.42, 0.56 - sit * 0.2, 0], [-0.4, 0.68 - sit * 0.1, 0]], [0.03 * g, 0.03 * g, 0.012]);
}

/** A bird on its feet: heron, stork, eagle, by proportions. `wing` opens the wings, 0 folded to 1 spread. */
export function bird(S: Shape, T: Shape, k: number, color: number, code: number, o: { leg?: number; neck?: V[]; bill?: number; wing?: number; beak?: number; fat?: number } = {}) {
  const { leg = 0.5, neck = [[0.16, 0.18, 0], [0.24, 0.42, 0], [0.2, 0.62, 0]], bill = 0.26, wing = 0, beak = color, fat = 1 } = o, q = (v: V): V => [v[0] * k, (v[1] + leg) * k, v[2] * k];
  S.tube([[-0.42, 0.02, 0], [-0.24, 0.06, 0], [0, 0.1, 0], [0.18, 0.17, 0]].map((v) => q(v as V)), [0.02 * k, 0.1 * fat * k, 0.145 * fat * k, 0.06 * fat * k], 9, color, code);
  S.tube([[0.1, 0.13, 0] as V, ...neck].map(q), [0.09 * fat * k, ...neck.map((_, i) => (0.055 - i * 0.008) * fat * k)], 7, color, code);
  const h = neck[neck.length - 1], H = q([h[0] + 0.02, h[1] + 0.02, h[2]]);
  S.ball(H[0], H[1], H[2], 0.062 * fat * k, 0.052 * fat * k, 0.048 * fat * k, 7, color, code); S.tube([[H[0] + 0.04 * k, H[1], H[2]], [H[0] + (0.05 + bill) * k, H[1] - 0.03 * k, H[2]]], [0.022 * fat * k, 0.004 * k], 5, beak, code);
  for (const s of [1, -1]) {
    S.tube([q([-0.02, 0.02, s * 0.05]), [0.02 * k, (leg * 0.5) * k, s * 0.055 * k], [0, 0.01, s * 0.055 * k]], [0.018 * k, 0.012 * k, 0.012 * k], 5, beak, code); S.box(0.05 * k, 0.01 * k, s * 0.055 * k, 0.16 * k, 0.02 * k, 0.06 * k, beak, code);
    const tip = q([-0.3 + wing * 0.1, 0.05 + wing * 0.55, s * (0.13 + wing * 0.75)]), r = q([0.14, 0.16, s * 0.07]), b = q([-0.36, 0.02 + wing * 0.12, s * (0.1 + wing * 0.25)]), m = q([0.1 + wing * 0.06, 0.12 + wing * 0.4, s * (0.17 * fat + wing * 0.42)]);
    T.quad(r, m, tip, b, color, code);
  }
}
