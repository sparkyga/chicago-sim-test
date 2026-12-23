import type { Shape } from '../../world/build/shape';
import { loft, mix, sheet, type Ring, type V3 } from '../halls/form';

const { sin, cos } = Math;
/** Frame for a figure: feet at (x, y, z), turned like the player's models (0 faces +x, positive turns towards +z), k times life size. */
class Block {
  constructor(readonly S: Shape, readonly x: number, readonly y: number, readonly z: number, readonly t: number, readonly k: number, readonly h: number, readonly m: number, /** Share of the full number of sides. */ readonly q = 1) {}
  private n = (n: number) => Math.max(5, Math.round(n * this.q));
  p = (q: number[]): V3 => { const c = cos(this.t), s = sin(this.t), k = this.k; return [this.x + (q[0] * c - q[2] * s) * k, this.y + q[1] * k, this.z + (q[0] * s + q[2] * c) * k]; };
  /** Direction only. */
  d = (q: number[]): V3 => { const c = cos(this.t), s = sin(this.t); return [q[0] * c - q[2] * s, q[1], q[0] * s + q[2] * c]; };
  tube(R: (Omit<Ring, 'p'> & { p: number[] })[], n: number, up: number[] = [0, 0, 1], h = this.h) { loft(this.S, R.map((r) => ({ ...r, p: this.p(r.p), a: r.a * this.k, b: (r.b ?? r.a) * this.k })), this.n(n), h, this.m, { up: this.d(up) }); return this; }
  ball(q: number[], rx: number, ry: number, rz: number, n: number, h = this.h) { const c = this.p(q); this.S.at(c[0], c[1], c[2], -this.t); this.S.ball(0, 0, 0, rx * this.k, ry * this.k, rz * this.k, this.n(n), h, this.m); this.S.at(0, 0, 0); return this; }
  beam(a: number[], b: number[], w: number, h = this.h) { this.S.beam(this.p(a), this.p(b), w * this.k, h, this.m); return this; }
  part(q: number[], turn: number, k: number, y = 0) { const c = this.p(q); return new Block(this.S, c[0], c[1] + y, c[2], this.t + turn, this.k * k, this.h, this.m, this.q); }
}

interface Look { right: number[][]; left: number[][]; /** Trousers instead of a robe. */ legs?: boolean; hood?: boolean; bun?: boolean; cloak?: boolean; nod?: number; bow?: number }
/** Someone standing, 1.8 m tall at k = 1, in a long robe or in working clothes. Arms are given as elbow and hand. */
function figure(b: Block, o: Look) {
  const L = o.bow ?? 0, at = (y: number, x = 0) => [x + L * Math.max(0, y - 0.9) ** 1.5, y, 0];
  if (o.legs) for (const s of [1, -1]) {
    b.tube([{ p: [0.02 + s * 0.05, 0.03, s * 0.1], a: 0.05, b: 0.12 }, { p: [s * 0.05, 0.1, s * 0.1], a: 0.05 }, { p: [s * 0.045, 0.46, s * 0.1], a: 0.07 }, { p: [0, 0.94, s * 0.085], a: 0.095, b: 0.105 }], 9);
  } else b.tube([{ p: [0, 0, 0], a: 0.3, b: 0.26, fold: 0.1, k: 9 }, { p: [0.01, 0.3, 0], a: 0.265, b: 0.225, fold: 0.1, k: 9, ph: 0.4 }, { p: [0, 0.66, 0], a: 0.225, b: 0.18, fold: 0.07, k: 9, ph: 0.9 }, { p: [0, 0.96, 0], a: 0.17, b: 0.135, fold: 0.03, k: 9, ph: 1.2 }], 27);
  b.tube([{ p: at(0.9), a: 0.165, b: 0.13 }, { p: at(1.04), a: 0.15, b: 0.115 }, { p: at(1.24), a: 0.185, b: 0.135 }, { p: at(1.38), a: 0.2, b: 0.115 }, { p: at(1.46), a: 0.13, b: 0.085 }, { p: at(1.52), a: 0.06, b: 0.06 }, { p: at(1.6, 0.01), a: 0.052, b: 0.052 }], 14);
  const n = o.nod ?? 0, hd = at(1.69, 0.03), hx = hd[0], hy = hd[1] - n * 0.03;
  b.ball([hx, hy, 0], 0.092, 0.122, 0.082, 12); b.ball([hx + 0.045, hy - 0.05 - n * 0.02, 0], 0.06, 0.066, 0.056, 9); b.ball([hx + 0.092, hy - 0.012 - n * 0.02, 0], 0.017, 0.026, 0.013, 6);
  if (o.hood) b.tube([{ p: [hx - 0.13, hy - 0.42, 0], a: 0.22, b: 0.09 }, { p: [hx - 0.09, hy - 0.2, 0], a: 0.14, b: 0.12 }, { p: [hx - 0.035, hy + 0.0, 0], a: 0.108, b: 0.115 }, { p: [hx - 0.02, hy + 0.11, 0], a: 0.075, b: 0.085 }, { p: [hx - 0.02, hy + 0.15, 0], a: 0.01 }], 12);
  else { b.ball([hx - 0.022, hy + 0.028, 0], 0.098, 0.112, 0.094, 12); if (o.bun) b.ball([hx - 0.125, hy + 0.02, 0], 0.05, 0.05, 0.05, 8); }
  for (const [s, a] of [[1, o.right], [-1, o.left]] as const) {
    const sh = at(1.385); sh[2] = s * 0.19;
    const e = a[0], w = a[1];
    b.tube([{ p: sh, a: 0.068 }, { p: [mix(sh[0], e[0], 0.55), mix(sh[1], e[1], 0.55), mix(sh[2], e[2], 0.55)], a: 0.062 }, { p: e, a: 0.056 }], 9);
    b.ball(e, 0.054, 0.054, 0.054, 7);
    b.tube([{ p: e, a: o.legs ? 0.046 : 0.066 }, { p: [mix(e[0], w[0], 0.55), mix(e[1], w[1], 0.55), mix(e[2], w[2], 0.55)], a: o.legs ? 0.043 : 0.074 }, { p: [mix(e[0], w[0], 0.62), mix(e[1], w[1], 0.62), mix(e[2], w[2], 0.62)], a: 0.034 }, { p: w, a: 0.03 }], 8);
    b.ball(w, 0.042, 0.042, 0.034, 7);
  }
  if (o.cloak) {
    // Hangs from the shoulders to the ground behind, in deep folds.
    const rows = [[1.44, 0.17, -0.055], [1.2, 0.26, -0.15], [0.7, 0.33, -0.23], [0.02, 0.4, -0.3]].map(([y, w, x]) => Array.from({ length: 13 }, (_, i) => { const u = (i / 12) * 2 - 1; return b.p([x + (1 - u * u) * -0.07 + cos(i * 2.1) * 0.022 * (1.5 - y), y, u * w]); })).reverse();
    sheet(b.S, rows, b.h, b.m); sheet(b.S, rows, b.h, b.m, { flip: true });
  }
}

export type Virtue = 'charity' | 'justice' | 'brothers' | 'fidelity';
/** Gilded figure for a niche inside, facing the middle. */
export function virtue(S: Shape, kind: Virtue, x: number, y: number, z: number, t: number, h: number, m: number) {
  const b = new Block(S, x, y, z, t, 1.42, h, m, 0.85);
  if (kind === 'charity') {
    // A shawl round a child, and a loaf held out.
    figure(b, { right: [[0.12, 1.08, 0.33], [0.2, 0.92, 0.42]], left: [[0.16, 1.12, -0.32], [0.42, 1.14, -0.2]], hood: true, nod: 1 });
    b.ball([0.47, 1.2, -0.19], 0.1, 0.055, 0.065, 9);
    figure(b.part([0.16, 0, 0.36], -0.35, 0.6), { right: [[0.12, 1.12, 0.26], [0.3, 1.2, 0.16]], left: [[0.1, 1.1, -0.28], [0.22, 1.32, -0.3]], nod: -1.5 });
  } else if (kind === 'justice') {
    // Scales in one hand, the sword at rest in the other.
    figure(b, { right: [[0.06, 1.16, 0.4], [0.26, 1.02, 0.42]], left: [[0.1, 1.42, -0.42], [0.22, 1.66, -0.46]], cloak: true, bun: true });
    b.beam([0.27, 0.02, 0.43], [0.27, 1.08, 0.43], 0.045).beam([0.27, 1.08, 0.33], [0.27, 1.08, 0.53], 0.035).ball([0.27, 1.22, 0.43], 0.03, 0.07, 0.03, 6);
    b.beam([0.22, 1.7, -0.7], [0.22, 1.7, -0.2], 0.022);
    for (const q of [-0.69, -0.21]) { for (const [dx, dz] of [[0.07, 0], [-0.05, 0.06], [-0.05, -0.06]]) b.beam([0.22, 1.7, q], [0.22 + dx, 1.42, q + dz], 0.008); b.ball([0.22, 1.41, q], 0.095, 0.03, 0.095, 10); }
  } else if (kind === 'brothers') {
    // Two workmen, an arm round each other's shoulders, right hands clasped.
    figure(b.part([0, 0, 0.23], -0.5, 1), { legs: true, right: [[0.2, 1.1, 0.3], [0.3, 1.08, 0.02]], left: [[0.0, 1.32, -0.42], [-0.1, 1.42, -0.62]] });
    figure(b.part([0, 0, -0.23], 0.5, 1), { legs: true, right: [[0.0, 1.3, 0.42], [-0.08, 1.4, 0.6]], left: [[0.2, 1.1, -0.3], [0.3, 1.08, -0.02]] });
  } else {
    // Hand on heart, and a dog that is not going anywhere.
    figure(b, { right: [[0.12, 1.12, 0.34], [0.17, 1.27, 0.06]], left: [[0.05, 1.08, -0.32], [0.14, 0.84, -0.4]], cloak: true });
    const d = b.part([0.2, 0, -0.42], 0.15, 1);
    d.tube([{ p: [-0.2, 0.05, 0], a: 0.12, b: 0.1 }, { p: [-0.15, 0.2, 0], a: 0.14, b: 0.14 }, { p: [-0.02, 0.42, 0], a: 0.115, b: 0.12 }, { p: [0.05, 0.56, 0], a: 0.085, b: 0.09 }, { p: [0.08, 0.66, 0], a: 0.07 }], 11);
    d.ball([0.11, 0.71, 0], 0.085, 0.075, 0.07, 9).ball([0.2, 0.685, 0], 0.065, 0.04, 0.04, 7);
    for (const s of [1, -1]) { d.tube([{ p: [0.06, 0.4, s * 0.075], a: 0.045 }, { p: [0.09, 0.02, s * 0.075], a: 0.032 }], 7).ball([0.12, 0.025, s * 0.075], 0.05, 0.025, 0.032, 6).ball([0.07, 0.72, s * 0.08], 0.03, 0.06, 0.018, 6); d.ball([-0.1, 0.12, s * 0.12], 0.13, 0.12, 0.06, 8); }
    d.tube([{ p: [-0.27, 0.07, 0], a: 0.035 }, { p: [-0.42, 0.05, 0.1], a: 0.03 }, { p: [-0.5, 0.05, 0.24], a: 0.014 }], 6);
  }
}

/** Bronze group in the front niche of a wing: brotherhood to the south, home and country to the north. */
export function group(S: Shape, x: number, y: number, z: number, s: number, h: number, m: number) {
  const b = new Block(S, x, y, z, 0, 1.72, h, m, 0.6);
  if (s > 0) figure(b, { right: [[0.12, 1.3, 0.42], [0.2, 1.42, 0.62]], left: [[0.12, 1.3, -0.42], [0.2, 1.42, -0.62]], hood: true, cloak: true, nod: 0.6 });
  else {
    figure(b, { right: [[0.08, 1.62, 0.36], [0.1, 1.98, 0.32]], left: [[0.18, 1.1, -0.34], [0.36, 1.06, -0.12]], cloak: true, bun: true });
    b.beam([0.1, 0.6, 0.34], [0.1, 2.5, 0.31], 0.035).ball([0.1, 2.53, 0.31], 0.04, 0.05, 0.04, 7);
    const rows = [1.72, 1.98, 2.24, 2.46].map((q, i) => Array.from({ length: 7 }, (_, j) => b.p([0.08 - j * 0.03 + sin(j * 1.7 + i) * 0.03, q - j * 0.07, 0.31 - j * 0.12])));
    sheet(S, rows, h, m); sheet(S, rows, h, m, { flip: true });
  }
  for (const q of [1, -1]) {
    const c = b.part([0.3, 0, q * 0.5], q * -0.35, 0.72);
    figure(c, s > 0 ? { legs: q > 0, right: [[0.1, 1.24, 0.34], [0.12, 1.5, 0.3 - q * 0.1]], left: [[0.1, 1.24, -0.34], [0.12, 1.5, -0.3 - q * 0.1]], nod: -1 } : { legs: q > 0, right: [[0.1, 1.1, 0.32], [0.3, 1.16, 0.12]], left: [[0.1, 1.1, -0.32], [0.3, 1.16, -0.12]], nod: 0.5 });
  }
}

/** Child with a fish held up in both arms, for the park fountain. */
export function boy(S: Shape, x: number, y: number, z: number, t: number, h: number, m: number) {
  const b = new Block(S, x, y, z, t, 0.66, h, m, 0.7);
  figure(b, { legs: true, right: [[0.16, 1.5, 0.24], [0.3, 1.72, 0.12]], left: [[0.16, 1.5, -0.24], [0.3, 1.72, -0.12]], bow: -0.1, nod: -1.5 });
  b.tube([{ p: [0.08, 1.8, 0], a: 0.02 }, { p: [0.24, 1.84, 0], a: 0.09, b: 0.13 }, { p: [0.5, 1.86, 0], a: 0.1, b: 0.15 }, { p: [0.74, 1.93, 0], a: 0.05, b: 0.07 }, { p: [0.92, 2.04, 0], a: 0.02, b: 0.14 }], 9);
}

/** Bull elk lying on its plinth beside the way in. Head end towards the door, face turned to whoever comes up the steps. s is 1 south of the door. */
export function elk(S: Shape, x: number, top: number, z: number, s: number, h: number, m: number) {
  const STONE = 0xd9d1be, y0 = 8.3;
  S.box(x - 0.15, (y0 + top) / 2 - 0.06, z, 2.3, top - y0 - 0.12, 2.86, STONE, 0, 'b'); S.box(x - 0.15, y0 + 0.2, z, 2.5, 0.42, 3.0, 0xe0d8c5, 0, 'b'); S.box(x - 0.15, top - 0.08, z, 2.52, 0.16, 3.06, 0xe6dfcf, 0);
  // Body lies along the plinth: forward is towards the door.
  const b = new Block(S, x - 0.12, top, z + s * 0.12, s > 0 ? -Math.PI / 2 : Math.PI / 2, 1, h, m), T = -s * 0.75;
  /** Neck and head turn towards the street from the shoulder on. */
  const f = (q: number[], k = 1): number[] => { const t = T * k, X = q[0] - 0.62; return [0.62 + X * cos(t) - q[2] * sin(t), q[1], X * sin(t) + q[2] * cos(t)]; };
  b.tube([{ p: [-1.2, 0.36, 0], a: 0.1 }, { p: [-1.08, 0.42, 0], a: 0.27, b: 0.28 }, { p: [-0.78, 0.45, 0], a: 0.36, b: 0.4 }, { p: [-0.3, 0.46, 0], a: 0.38, b: 0.42 }, { p: [0.15, 0.5, 0], a: 0.37, b: 0.43 }, { p: [0.45, 0.6, 0], a: 0.33, b: 0.42 }, { p: f([0.72, 0.8, 0], 0.4), a: 0.25, b: 0.33 }, { p: f([0.9, 1.05, 0], 0.75), a: 0.19, b: 0.25 }, { p: f([1.03, 1.28, 0]), a: 0.145, b: 0.18 }, { p: f([1.13, 1.44, 0]), a: 0.115, b: 0.125 }], 16);
  // Mane: a ruff under the neck.
  b.tube([{ p: f([0.7, 0.55, 0], 0.4), a: 0.16, b: 0.12, fold: 0.14, k: 6 }, { p: f([0.95, 0.72, 0], 0.7), a: 0.17, b: 0.15, fold: 0.16, k: 6 }, { p: f([1.09, 0.98, 0]), a: 0.13, b: 0.13, fold: 0.16, k: 6 }, { p: f([1.13, 1.24, 0]), a: 0.08 }], 18);
  b.tube([{ p: f([1.02, 1.47, 0]), a: 0.09, b: 0.1 }, { p: f([1.16, 1.49, 0]), a: 0.118, b: 0.125 }, { p: f([1.34, 1.42, 0]), a: 0.09, b: 0.1 }, { p: f([1.52, 1.33, 0]), a: 0.066, b: 0.075 }, { p: f([1.64, 1.27, 0]), a: 0.062, b: 0.062 }, { p: f([1.69, 1.255, 0]), a: 0.03 }], 12);
  // Everybody pats the nose.
  { const q = b.p(f([1.655, 1.29, 0])); S.ball(q[0], q[1], q[2], 0.066, 0.05, 0.066, 9, 0xb78f45, m); }
  for (const e of [1, -1]) {
    const q = b.p(f([1.25, 1.51, e * 0.092])); S.ball(q[0], q[1], q[2], 0.02, 0.02, 0.02, 6, 0x1d1a14, m);
    b.tube([{ p: f([1.07, 1.56, e * 0.1]), a: 0.03, b: 0.02 }, { p: f([1.0, 1.62, e * 0.2]), a: 0.05, b: 0.018 }, { p: f([0.95, 1.66, e * 0.29]), a: 0.008 }], 6);
    const beam: [number[], number][] = [[[1.1, 1.58, 0.06], 0.036], [[1.0, 1.75, 0.18], 0.034], [[0.82, 1.98, 0.36], 0.031], [[0.7, 2.2, 0.46], 0.026], [[0.72, 2.4, 0.44], 0.012]];
    b.tube(beam.map(([p, a]) => ({ p: f([p[0], p[1], p[2] * e]), a })), 7);
    for (const [p, r, w] of [[[1.06, 1.65, 0.11], [1.38, 1.74, 0.16], 0.024], [[1.0, 1.75, 0.18], [1.3, 1.92, 0.3], 0.024], [[0.84, 1.96, 0.35], [1.1, 2.15, 0.5], 0.022], [[0.72, 2.16, 0.45], [0.95, 2.36, 0.6], 0.02]] as [number[], number[], number][]) b.tube([{ p: f([p[0], p[1], p[2] * e]), a: w }, { p: f([mix(p[0], r[0], 0.6), mix(p[1], r[1], 0.45), mix(p[2], r[2], 0.6) * e]), a: w * 0.8 }, { p: f([r[0], r[1], r[2] * e]), a: 0.006 }], 6);
    // Haunch, and legs folded beside the body.
    b.ball([-0.68, 0.36, e * 0.27], 0.4, 0.34, 0.17, 12);
    b.tube([{ p: [-0.42, 0.18, e * 0.36], a: 0.1 }, { p: [-0.12, 0.09, e * 0.45], a: 0.066 }, { p: [-0.55, 0.075, e * 0.5], a: 0.05 }, { p: [-0.78, 0.07, e * 0.5], a: 0.052 }, { p: [-0.9, 0.05, e * 0.5], a: 0.04 }], 8);
  }
  b.tube([{ p: [0.4, 0.34, s * -0.24], a: 0.12, b: 0.15 }, { p: [0.78, 0.2, s * -0.34], a: 0.075 }, { p: [0.4, 0.075, s * -0.4], a: 0.05 }, { p: [0.22, 0.055, s * -0.4], a: 0.052 }], 8);
  b.tube([{ p: [0.4, 0.34, s * 0.24], a: 0.12, b: 0.15 }, { p: [0.8, 0.24, s * 0.3], a: 0.075 }, { p: [1.12, 0.1, s * 0.28], a: 0.05 }, { p: [1.3, 0.06, s * 0.27], a: 0.056 }, { p: [1.42, 0.04, s * 0.27], a: 0.035 }], 8);
  b.tube([{ p: [-1.18, 0.5, 0], a: 0.06 }, { p: [-1.3, 0.36, 0], a: 0.03 }], 7);
}
