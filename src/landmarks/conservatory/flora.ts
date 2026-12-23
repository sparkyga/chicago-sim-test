import * as THREE from 'three';
import { geometry } from '../../render/models';
import { Shape } from '../../world/build/shape';
import { blend, dice, face3, lathe, mix, TAU, vert, type V3 } from '../halls/form';
import { L } from './leaf';

const { sin, cos, PI, max, min, pow, hypot } = Math;

/** Plant parts written into one buffer: like a Shape, with two leaf coordinates per vertex. */
export class Plant {
  readonly S = new Shape();
  private uv: number[] = [];
  v(p: number[], n: number[], h: number, m: number, a = 0, b = 0) { const l = hypot(n[0], n[1], n[2]) || 1; this.pad(); this.uv.push(a, b); return vert(this.S, p, n[0] / l, n[1] / l, n[2] / l, h, m); }
  tri(a: number, b: number, c: number) { this.S.idx.push(a, b, c); }
  private pad() { while (this.uv.length < this.S.v * 2) this.uv.push(0, 0); }
  /** Move every point made since `from`. */
  bend(from: number, f: (p: [number, number, number]) => [number, number, number]) { const P = this.S.pos.a; for (let i = from * 3; i < this.S.v * 3; i += 3) { const q = f([P[i], P[i + 1], P[i + 2]]); P[i] = q[0]; P[i + 1] = q[1]; P[i + 2] = q[2]; } }
  /** Finished geometry, kept for the visit. */
  done() { this.pad(); const g = geometry(this.S.done()); g.setAttribute('leaf', new THREE.Float32BufferAttribute(this.uv, 2)); g.userData.shared = true; g.computeBoundingSphere(); return g; }
  /** Plain solid parts made with the Shape's own calls. */
  solid(f: (S: Shape) => void) { this.pad(); f(this.S); this.pad(); return this; }

  /** Arching leaf from p: direction, rise, length, droop, half width, segments. Edges hang (fold > 0) or rise. */
  frond(p: V3, az: number, el: number, len: number, droop: number, w: number, n: number, h: number, m: number, o: { cuts?: number; fold?: number; tip?: number; base?: number; round?: number } = {}) {
    const { cuts = 20, fold = 0.35, tip = 0.05, base = 0.25, round = 0.7 } = o, c = cos(az), s = sin(az), P: V3[] = [];
    for (let i = 0; i <= n; i++) { const t = i / n; P.push([p[0] + c * len * t * cos(el) * (1 - 0.12 * t * droop), p[1] + len * (t * sin(el) - droop * t * t * 0.62), p[2] + s * len * t * cos(el) * (1 - 0.12 * t * droop)]); }
    const row: number[][] = P.map((q, i) => {
      const t = i / n, a = P[max(0, i - 1)], b = P[min(n, i + 1)], d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = hypot(d[0], d[1], d[2]) || 1, hr = hypot(d[0], d[2]) / l, up = [-c * d[1] / l, hr, -s * d[1] / l];
      const k = w * (i === n ? tip : max(base * (1 - t), pow(sin(PI * min(1, 0.06 + t * 0.94)), round))), e = (g: number): V3 => [q[0] - s * k * g - up[0] * k * fold, q[1] - up[1] * k * fold, q[2] + c * k * g - up[2] * k * fold];
      const nn = (g: number) => [up[0] - s * g * fold * 1.4, up[1] + 0.12, up[2] + c * g * fold * 1.4], x = t * cuts;
      return [this.v(e(-1), nn(-1), h, m, x, -1), this.v(q, up, h, m, x, 0), this.v(e(1), nn(1), h, m, x, 1)];
    });
    for (let i = 1; i <= n; i++) { const [a, b, c2] = row[i - 1], [d, e, f] = row[i]; this.tri(a, d, e); this.tri(a, e, b); this.tri(b, e, f); this.tri(b, f, c2); }
    return P[n];
  }
  /** Square card centred on p, facing n, with its own -1 to 1 coordinates; `up` is where +1 of the first points. */
  card(p: V3, n: number[], up: number[], r: number, h: number, m: number, k = 1) {
    const l = hypot(n[0], n[1], n[2]) || 1, N = n.map((q) => q / l), d = up[0] * N[0] + up[1] * N[1] + up[2] * N[2], u0 = up.map((q, i) => q - d * N[i]), ul = hypot(u0[0], u0[1], u0[2]) || 1, u = u0.map((q) => q / ul), s = [u[1] * N[2] - u[2] * N[1], u[2] * N[0] - u[0] * N[2], u[0] * N[1] - u[1] * N[0]];
    const at = (a: number, b: number) => this.v([0, 1, 2].map((i) => p[i] + u[i] * a * r * k + s[i] * b * r), N, h, m, a, b), A = at(-1, -1), B = at(-1, 1), C = at(1, 1), D = at(1, -1);
    this.tri(A, B, C); this.tri(A, C, D);
  }
  /** Thin stem or petiole: a flat strip, bent once. */
  strip(a: V3, b: V3, w: number, h: number, sag = 0) {
    const m: V3 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + sag, (a[2] + b[2]) / 2], d = [b[0] - a[0], b[2] - a[2]], l = hypot(d[0], d[1]), s = l < 0.02 ? [1, 0] : [-d[1] / l, d[0] / l], n = [s[1], 0.4, -s[0]];
    const R = [a, m, b].map((q) => [this.v([q[0] - s[0] * w, q[1], q[2] - s[1] * w], n, h, L.PLAIN), this.v([q[0] + s[0] * w, q[1], q[2] + s[1] * w], n, h, L.PLAIN)]);
    for (let i = 1; i < 3; i++) { this.tri(R[i - 1][0], R[i][0], R[i][1]); this.tri(R[i - 1][0], R[i][1], R[i - 1][1]); }
  }
  /** Straight stem, one flat strip. */
  blade(a: V3, b: V3, w: number, h: number) { const n = [0.5, 0.3, 0.8], q = [[-w, a], [w, a], [w, b], [-w, b]].map(([d, p]) => { const k = p as V3; return this.v([k[0] + (d as number) * 0.85, k[1], k[2] - (d as number) * 0.5], n, h, L.PLAIN); }); this.tri(q[0], q[1], q[2]); this.tri(q[0], q[2], q[3]); }
  /** Trunk through points with a radius at each. */
  trunk(P: V3[], r: number[], n: number, h: number, rings = 5) {
    let run = 0;
    const R = P.map((p, i) => { if (i) run += hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1], p[2] - P[i - 1][2]); return Array.from({ length: n + 1 }, (_, j) => { const a = (j / n) * TAU; return this.v([p[0] + cos(a) * r[i], p[1], p[2] + sin(a) * r[i]], [cos(a), 0.05, sin(a)], h, L.BARK, run * rings, j / n); }); });
    for (let i = 1; i < P.length; i++) for (let j = 1; j <= n; j++) { this.tri(R[i - 1][j - 1], R[i][j - 1], R[i][j]); this.tri(R[i - 1][j - 1], R[i][j], R[i - 1][j]); }
  }
  pot(x: number, y: number, z: number, r: number, h: number, col: number, n = 8) { return this.solid((S) => { lathe(S, [[r * 0.72, y], [r * 1.08, y + h]], col, L.PLAIN, { n, cx: x, cz: z }); lathe(S, [[r * 1.05, y + h * 0.93], [0.005, y + h * 0.93]], 0x4a3627, L.PLAIN, { n, cx: x, cz: z }); }); }
}

const PALM = [0x3f7a35, 0x4c8a3a, 0x356b33, 0x5b9440], DEEP = [0x2f6a3a, 0x3b7a3c, 0x27583a, 0x4a8a44];

/** Feather palm: a ringed trunk and a crown of long leaves. */
export function palm(p: Plant, x: number, y: number, z: number, H: number, seed: number, o: { len?: number; n?: number; r?: number; lean?: number; /** Plain shape for the shadow map. */ rough?: boolean } = {}) {
  const r = dice(seed), { len = 3.6, n = 17, r: R = 0.17, lean = 0.4 } = o, a = r() * TAU, tx = cos(a) * lean, tz = sin(a) * lean, P: V3[] = [0, 0.12, 0.5, 1].map((k): V3 => [x + tx * k * k, y + H * k, z + tz * k * k]);
  p.trunk(P, [R * 1.7, R * 1.05, R * 0.95, R * 0.85], o.rough ? 4 : 8, 0x8a7a66, 4);
  const top = P[3];
  p.trunk([top, [top[0], top[1] + 0.7, top[2]]], [R * 0.95, R * 0.45], 7, 0x6f9a4a, 0.3);
  for (let i = 0; i < n; i++) { const k = i / n, az = i * 2.4 + r() * 0.4, el = mix(1.25, -0.15, pow(k, 0.8)); p.frond([top[0], top[1] + 0.55, top[2]], az, el, len * (0.85 + 0.25 * r()), mix(0.35, 0.8, k), len * 0.135, o.rough ? 2 : 5, PALM[Math.floor(r() * 4)], L.FEATHER, { cuts: 20, fold: 0.55, base: 0.1, round: 0.5, tip: 0.2 }); }
}
/** Fan palm. */
export function fanPalm(p: Plant, x: number, y: number, z: number, H: number, seed: number, size = 1) {
  const r = dice(seed), lean = (r() - 0.5) * 0.5;
  p.trunk([[x, y, z], [x + lean * 0.3, y + H * 0.6, z], [x + lean, y + H, z]], [0.2, 0.15, 0.14], 7, 0x6e5a46, 9);
  for (let i = 0; i < 13; i++) {
    const az = i * 2.4 + r() * 0.5, el = mix(1.2, -0.35, i / 13), l = (1.0 + r() * 0.3) * size, c = cos(az), s = sin(az), a: V3 = [x + lean, y + H, z], e: V3 = [a[0] + c * cos(el) * l, a[1] + sin(el) * l, a[2] + s * cos(el) * l], col = DEEP[Math.floor(r() * 4)], R = 0.78 * size, N = 7;
    p.strip(a, e, 0.018, 0x7d9a4a, 0.06);
    // Pleated blade opening away from the stalk.
    const t = el - 0.45, f = [c * cos(t), sin(t), s * cos(t)], u = [-c * sin(t), cos(t), -s * sin(t)], w = [-s, 0, c], C = p.v(e, u, col, L.FAN, 3.5, 0), rim = Array.from({ length: N + 1 }, (_, j) => { const b = (j / N - 0.5) * 4.0, q = R * (0.82 + 0.18 * cos(b)); return p.v([0, 1, 2].map((k) => e[k] + (f[k] * cos(b) + w[k] * sin(b)) * q - u[k] * 0.16 * R * Math.abs(sin(b))), u, col, L.FAN, j * 2.4, 1); });
    for (let j = 0; j < N; j++) p.tri(C, rim[j + 1], rim[j]);
  }
}
/** The old fiddle-leaf fig under the lantern: grey stems that split low, and big leathery leaves. */
export function fig(p: Plant, x: number, y: number, z: number, H: number) {
  const r = dice(1891), tips: V3[] = [];
  p.trunk([[x, y, z], [x + 0.05, y + 0.5, z], [x, y + 2.1, z + 0.05]], [0.62, 0.40, 0.34], 9, 0x8d8272, 1.4);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU + r() * 0.5, s = 1.3 + r() * 1.5, m: V3 = [x + cos(a) * s * 0.55, y + H * (0.40 + 0.08 * r()), z + sin(a) * s * 0.55], e: V3 = [x + cos(a) * s * 1.5, y + H * (0.70 + 0.2 * r()), z + sin(a) * s * 1.35];
    p.trunk([[x + cos(a) * 0.12, y + 1.7, z + sin(a) * 0.12], m, e], [0.20, 0.13, 0.05], 6, 0x94897a, 1.2);
    tips.push(m, e);
    for (let k = 0; k < 2; k++) { const b = a + (r() - 0.5) * 2, q: V3 = [m[0] + cos(b) * 1.5, m[1] + 1.1 + r() * 1.3, m[2] + sin(b) * 1.5]; p.trunk([m, q], [0.08, 0.03], 5, 0x94897a, 1.2); tips.push(q); }
  }
  tips.push([x, y + H * 0.93, z]); p.trunk([[x, y + 2, z], [x + 0.2, y + H * 0.92, z]], [0.22, 0.04], 6, 0x94897a, 1.2);
  for (const t of tips) for (let i = 0; i < 30; i++) {
    const a = r() * TAU, e = r() * 1.5 - 0.35, d = 0.25 + r() * 1.25, q: V3 = [t[0] + cos(a) * cos(e) * d, t[1] + sin(e) * d * 0.9, t[2] + sin(a) * cos(e) * d];
    p.card(q, [cos(a) * 0.45, 0.85, sin(a) * 0.45], [cos(a), 0.1 - r() * 0.7, sin(a)], 0.22 + r() * 0.08, [0x4a7f38, 0x5b9140, 0x3b6d36, 0x6fa24c][i % 4], L.FIDDLE, 1.35);
  }
}
/** Banana: a soft stem and wide torn leaves. */
export function banana(p: Plant, x: number, y: number, z: number, H: number, seed: number) {
  const r = dice(seed);
  p.trunk([[x, y, z], [x, y + H, z]], [0.17, 0.10], 7, 0x8fa05a, 0.7);
  for (let i = 0; i < 9; i++) p.frond([x, y + H - 0.1, z], i * 2.4 + r(), mix(1.35, 0.35, i / 9), 2.1 + r() * 0.5, 0.75, 0.33, 5, [0x5f9a3f, 0x74ab48, 0x4e8a3a][i % 3], L.BLADE, { cuts: 9, fold: -0.25, base: 0.06, round: 0.45, tip: 0.3 });
}
/** Tree fern: dark fibrous trunk, wide lace on top. */
export function treeFern(p: Plant, x: number, y: number, z: number, H: number, seed: number) {
  const r = dice(seed), l = (r() - 0.5) * 0.7;
  p.trunk([[x, y - 0.3, z], [x + l * 0.4, y + H * 0.6, z], [x + l, y + H, z]], [0.17, 0.12, 0.13], 7, 0x4a3a2c, 12);
  for (let i = 0; i < 14; i++) p.frond([x + l, y + H, z], i * 2.4 + r() * 0.4, mix(1.1, 0.2, i / 14), 2.0 + r() * 0.5, 0.75, 0.46, 5, [0x5d9a45, 0x4b8a3d, 0x6eaa50][i % 3], L.FEATHER, { cuts: 24, fold: 0.22, base: 0.1, round: 0.6, tip: 0.05 });
}
/** Cycad: a stump with stiff arching leaves, and a cone. */
export function cycad(p: Plant, seed = 5, n = 17) {
  const r = dice(seed);
  p.trunk([[0, -0.25, 0], [0, 0.42, 0]], [0.21, 0.17], 8, 0x5a4a38, 14);
  for (let i = 0; i < n; i++) p.frond([0, 0.4, 0], i * 2.4, mix(1.2, 0.12, i / n), 1.15 + r() * 0.2, 0.42, 0.17, 2, [0x2f6338, 0x3a7340, 0x28562f][i % 3], L.FEATHER, { cuts: 30, fold: -0.35, base: 0.3, round: 0.4, tip: 0.3 });
  p.solid((S) => lathe(S, [[0.1, 0.4], [0.13, 0.52], [0.09, 0.7], [0.01, 0.78]], 0xb98a4a, L.PLAIN, { n: 7 }));
}

// ---- small plants, one mesh each, set many times ----
export const fernClump = (p: Plant, n = 8) => { const r = dice(3); for (let i = 0; i < n; i++) p.frond([0, 0.03, 0], i * 2.4 + r() * 0.3, mix(1.25, 0.45, i / n), 0.78 + r() * 0.3, 0.85, 0.135, 2, [0x5f9c46, 0x4b8a3e, 0x79ae55][i % 3], L.FEATHER, { cuts: 15, fold: 0.15, base: 0.35, round: 0.6 }); };
/** Big heart-shaped leaves on stalks. */
export const aroid = (p: Plant) => { const r = dice(17); for (let i = 0; i < 8; i++) { const a = i * 2.4 + r() * 0.4, h = 0.40 + r() * 0.65, d = 0.22 + (i / 8) * 0.5, e: V3 = [cos(a) * d, h, sin(a) * d]; p.strip([cos(a) * 0.04, 0, sin(a) * 0.04], e, 0.012, 0x6b9048, 0.12); p.card([e[0] + cos(a) * 0.17, e[1] - 0.07, e[2] + sin(a) * 0.17], [cos(a) * 0.55, 0.8, sin(a) * 0.55], [cos(a), -0.55, sin(a)], 0.19 + r() * 0.07, [0x3f7f42, 0x4f9048, 0x34703c][i % 3], L.HEART, 1.15); } };
/** Cane with a tuft of strap leaves; the leaf colour is the plant's own. */
export const cane = (p: Plant) => { const r = dice(29); p.trunk([[0, 0, 0], [0.03, 0.95, 0]], [0.035, 0.028], 4, 0x8d7f66, 16); for (let i = 0; i < 11; i++) p.frond([0.03, 0.82 + 0.015 * i, 0], i * 2.4, mix(0.15, 1.3, i / 11), 0.55 + r() * 0.15, 0.6, 0.055, 2, blend(0xa83244, 0x6f9a3a, r()), L.BLADE, { cuts: 0, fold: -0.2, base: 0.6 }); };
/** Bromeliad: a rosette with a bright heart. */
export const bromeliad = (p: Plant) => { for (let i = 0; i < 11; i++) p.frond([0, 0.02, 0], i * 2.4, mix(0.5, 1.2, i / 11), 0.42, 0.35, 0.05, 1, i > 6 ? 0xd8432f : 0x5a8f45, L.BLADE, { cuts: 0, fold: -0.35, base: 0.8 }); };

/** Moth orchid in a pot: strap leaves and two arching sprays. The flowers take the colour of the plant. */
export const orchid = (p: Plant) => {
  const r = dice(41);
  p.pot(0, 0, 0, 0.07, 0.13, 0xa8603f, 7);
  for (let i = 0; i < 4; i++) p.frond([0, 0.12, 0], i * 1.7 + 0.3, 0.3, 0.22, 0.3, 0.036, 1, 0x3f7a40, L.BLADE, { cuts: 0, fold: -0.3, base: 0.7 });
  for (const s of [0, 1]) {
    const a = s * 2.6 + 0.4, top: V3 = [cos(a) * 0.1, 0.5 + s * 0.06, sin(a) * 0.1], end: V3 = [cos(a) * 0.34, 0.44 + s * 0.07, sin(a) * 0.34];
    p.strip([0, 0.12, 0], top, 0.005, 0x5f7a3a, 0.02); p.strip(top, end, 0.005, 0x5f7a3a, 0.05);
    for (let i = 0; i < 6; i++) { const k = i / 5, q: V3 = [mix(top[0], end[0], k), mix(top[1], end[1], k) + 0.05 * sin(PI * k) - 0.01, mix(top[2], end[2], k)], b = a + (i % 2 ? 1 : -1) * 0.75; p.card([q[0] + cos(b) * 0.025, q[1], q[2] + sin(b) * 0.025], [cos(b), 0.25 + r() * 0.2, sin(b)], [0, 1, 0], 0.052 - 0.012 * k, 0xffffff, L.ORCHID); }
  }
};
/** Orchids in a hanging slatted basket, roots and all. */
export const basket = (p: Plant) => {
  const r = dice(53);
  for (const s of [-1, 1]) { const y = 0; p.solid((S) => { S.box(0, y, s * 0.1, 0.24, 0.05, 0.022, 0x7a5a3c, L.PLAIN); S.box(s * 0.1, y, 0, 0.022, 0.05, 0.2, 0x7a5a3c, L.PLAIN); }); }
  for (let i = 0; i < 4; i++) p.strip([(i % 2 ? 0.1 : -0.1), 0.08, (i > 1 ? 0.1 : -0.1)], [0, 0.62, 0], 0.003, 0x8c8c86);
  for (let i = 0; i < 4; i++) { const a = i * 1.6; p.frond([0, 0.07, 0], a, 0.1, 0.3, 0.5, 0.032, 1, 0x5f9a4c, L.BLADE, { cuts: 0, fold: -0.2, base: 0.7 }); p.strip([cos(a) * 0.05, 0, sin(a) * 0.05], [cos(a) * 0.1, -0.3 - r() * 0.2, sin(a) * 0.1], 0.004, 0xc9c7b0); }
  for (const s of [0, 1, 2]) { const a = s * 2.1 + 0.6, e: V3 = [cos(a) * 0.36, 0.02, sin(a) * 0.36]; p.strip([0, 0.09, 0], e, 0.004, 0x6f8a44, 0.12); for (let i = 0; i < 5; i++) { const k = 0.3 + i * 0.17, b = a + (i % 2 ? 0.8 : -0.8); p.card([e[0] * k + cos(b) * 0.02, 0.09 + 0.11 * sin(PI * k) - 0.07 * k, e[2] * k + sin(b) * 0.02], [cos(b), 0.35, sin(b)], [0, 1, 0], 0.045, 0xffffff, L.ORCHID); } }
};

/** Rough boulder with flat faces, about 1 m across at scale 1. */
export const boulder = (S: Shape, seed = 4, code = 0) => {
  const r = dice(seed), t = (1 + Math.sqrt(5)) / 2, V: V3[] = ([[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]] as V3[]).map(([x, y, z]) => { const k = (0.36 + r() * 0.2) / 1.9; return [x * k * 1.15, y * k * 0.9, z * k]; });
  for (const [a, b, c] of [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]]) face3(S, V[a], V[b], V[c], [0x8d887c, 0x9b9587, 0x7e796e][(a + b + c) % 3], code);
};

/** Flowers for the show house and the garden. Every one takes its colour from where it is set. */
export const tulips = (p: Plant) => { const r = dice(61); for (let i = 0; i < 5; i++) { const a = i * 2.4, d = i ? 0.11 + 0.07 * r() : 0, x = cos(a) * d, z = sin(a) * d, h = 0.32 + r() * 0.1; p.blade([x, 0, z], [x, h, z], 0.007, 0x6f9a4e); if (i < 4) p.frond([x, 0, z], a + 0.8, 1.1, 0.3, 0.3, 0.036, 1, 0x5d8f5a, L.BLADE, { cuts: 0, fold: -0.5, base: 0.7 }); cup(p, x, h, z, 0.044, 0.088, a); } };
function cup(p: Plant, x: number, y: number, z: number, R: number, H: number, t: number) { for (let j = 0; j < 3; j++) { const a = t + (j / 3) * TAU, b = a + TAU / 3, m = (a + b) / 2, A = p.v([x, y, z], [cos(m), -0.4, sin(m)], 0xffffff, L.PETAL, 0, 0), B = p.v([x + cos(a) * R, y + H * 0.4, z + sin(a) * R], [cos(a), 0.1, sin(a)], 0xffffff, L.PETAL, 0.3, 0.4), C = p.v([x + cos(b) * R, y + H * 0.4, z + sin(b) * R], [cos(b), 0.1, sin(b)], 0xffffff, L.PETAL, 0.7, 0.4), D = p.v([x + cos(m) * R * 0.75, y + H, z + sin(m) * R * 0.75], [cos(m), 0.4, sin(m)], 0xffffff, L.PETAL, 0.5, 1); p.tri(A, B, C); p.tri(B, D, C); } }
/** Rounded cushion of leaves and flowers, 1 m across at scale 1. */
export const cushion = (p: Plant, h = 0.30, leaf = 0x3f7038, N = 8) => { const R = 2, ring: number[][] = []; for (let i = 0; i <= R; i++) { const f = (i / R) * (PI / 2) * 0.96, r = cos(f) * 0.5, y = sin(f) * h; ring.push(Array.from({ length: N }, (_, j) => { const a = (j / N) * TAU + i * 0.3, k = 1 + 0.07 * sin(j * 2.1 + i); return p.v([cos(a) * r * k, y - 0.03, sin(a) * r * k], [cos(a) * r * 2, y * 1.6 + 0.15, sin(a) * r * 2], leaf, L.CUSHION, cos(a) * (0.62 - y * 0.3 - i * 0.18), sin(a) * (0.62 - y * 0.3 - i * 0.18)); })); } for (let i = 1; i <= R; i++) for (let j = 0; j < N; j++) { const k = (j + 1) % N; p.tri(ring[i - 1][j], ring[i][j], ring[i][k]); p.tri(ring[i - 1][j], ring[i][k], ring[i - 1][k]); } };
/** The same with fewer sides, for the beds in the park. */
export const mound = (p: Plant) => cushion(p, 0.30, 0x3f7038, 6);
/** A clump of tulips in the park: three upright cards, the flowers cut out by the shader. */
export const row = (p: Plant) => { for (let k = 0; k < 3; k++) { const a = k * 1.047 + 0.3, c = cos(a), s = sin(a), o = [-0.03, 0.04, 0.0][k], n = [-s * 0.5, 0.8, c * 0.5], q = [[-0.33, 0, 0, 0], [0.33, 0, 3, 0], [0.33, 0.44, 3, 1], [-0.33, 0.44, 0, 1]].map(([e, y, u, w]) => p.v([c * e - s * o, y - 0.02, s * e + c * o], n, 0x5d8f5a, L.ROW, u + k * 3, w)); p.tri(q[0], q[1], q[2]); p.tri(q[0], q[2], q[3]); } };
/** Chrysanthemum: a dome of full round heads. */
export const mum = (p: Plant) => { cushion(p, 0.36, 0x4a7040); const n = 14; for (let i = 0; i < n; i++) { const k = (i + 0.5) / n, f = Math.acos(1 - k * 0.92), a = i * 2.4, d: V3 = [sin(f) * cos(a), cos(f), sin(f) * sin(a)]; p.card([d[0] * 0.49, d[1] * 0.385 + 0.015, d[2] * 0.49], d, [cos(a), 0.2, sin(a)], 0.11, 0xffffff, L.HEAD); } };
/** Poinsettia in a foil pot. */
export const poinsettia = (p: Plant) => { const r = dice(71); p.pot(0, 0, 0, 0.1, 0.17, 0xc9a24a, 6); for (let i = 0; i < 6; i++) { const a = i * 2.4, d = i ? 0.13 + 0.05 * r() : 0, y = 0.44 - d * 0.55 + r() * 0.03, n = [cos(a) * d * 2.6, 1, sin(a) * d * 2.6]; p.card([cos(a) * d, y, sin(a) * d], n, [cos(a), 0, sin(a)], 0.135, 0xffffff, L.STAR); if (i < 6) p.card([cos(a + 0.5) * 0.19, 0.29, sin(a + 0.5) * 0.19], [cos(a) * 0.9, 0.8, sin(a) * 0.9], [cos(a + 0.5), -0.5, sin(a + 0.5)], 0.1, 0x2f6637, L.HEART); } };
