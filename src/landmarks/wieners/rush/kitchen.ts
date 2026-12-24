import * as THREE from 'three';
import { decalMaterial } from '../../../render/materials';
import { Shape } from '../../../world/build/shape';
import { M } from '../../../game/art';
import { dice } from '../../shows/kit';
import { cardAt, cards } from './art';
import { food, S } from './light';
import { mixed, Model, type P3 } from './model';
import { N } from './orders';
import { along, GAP, TOP, TRACK, TUB } from './place';

const { sin, cos, PI } = Math;
/** Size of a pan across the counter and along it, and how deep it is. */
const PAN = { x: 0.31, z: GAP - 0.004, deep: 0.075, rim: 0.022 };
const FACE = 0.15, IN = FACE / (2 * Math.sqrt(3));

/** The counter with a slot for the pans. */
function steel(): Model {
  const s = new Shape(), z0 = along(-1) - GAP / 2 - 0.05, z1 = along(7) + GAP / 2 + 0.02, a = TUB - PAN.x / 2, b = TUB + PAN.x / 2, front = -1.36, back = -0.25;
  s.quad([front, TOP, z1], [a, TOP, z1], [a, TOP, z0], [front, TOP, z0], 0x9aa0a3, S.STEEL); s.quad([b, TOP, z1], [back, TOP, z1], [back, TOP, z0], [b, TOP, z0], 0x9aa0a3, S.STEEL);
  s.box(front - 0.01, TOP - 0.02, (z0 + z1) / 2, 0.02, 0.04, z1 - z0, 0xa8aeb0, S.PAN); s.box(front + 0.02, TOP / 2 - 0.02, (z0 + z1) / 2, 0.03, TOP - 0.04, z1 - z0, 0x8f9598, S.PAN);
  // Splash back up to the sill.
  s.box(back - 0.004, TOP + 0.075, (z0 + z1) / 2, 0.008, 0.15, z1 - z0, 0x9aa0a3, S.PAN);
  return new Model().shape(s);
}
/** A flat cover where there is no pan. On the one that goes along with the tubs lies the paper. */
function cover(): Model { const s = new Shape(); s.box(0, -0.006, 0, PAN.x, 0.02, PAN.z + 0.004, 0x9aa0a3, S.STEEL, 'b'); for (let i = 0; i < 5; i++) { s.at(0.005 * (i % 3) - 0.004, 0, 0.004 * (i % 2), 0.04 * (i % 3) - 0.04); s.box(0, 0.006 + i * 0.0032, 0, 0.21, 0.003, 0.20, i & 1 ? 0xf3e9d2 : 0xfbf6ea, S.PAPER, 'b'); } s.at(0, 0, 0); for (let i = -3; i < 4; i++) for (const e of [-1, 1]) s.box(i * 0.029, 0.0212, e * 0.092, 0.0145, 0.001, 0.0145, 0xd2402f, S.PAPER, 'b'); return new Model().shape(s); }
/** One pan with its rim. */
function pan(): Model {
  const s = new Shape(), x = PAN.x / 2, z = PAN.z / 2, r = PAN.rim, y = 0.006, d = -PAN.deep, c = 0xb9bfc2, q = 0x8d9396;
  for (const [a, b, e, f] of [[-x, x, -z, -z + r], [-x, x, z - r, z], [-x, -x + r, -z + r, z - r], [x - r, x, -z + r, z - r]]) s.box((a + b) / 2, y / 2, (e + f) / 2, b - a, y, f - e, c, S.PAN, 'b');
  const X = x - r, Z = z - r;
  s.quad([X, d, -Z], [X, d, Z], [X, y, Z], [X, y, -Z].map((v) => v), q, S.PAN); s.quad([-X, d, Z], [-X, d, -Z], [-X, y, -Z], [-X, y, Z], q, S.PAN);
  s.quad([-X, d, -Z], [X, d, -Z], [X, y, -Z], [-X, y, -Z], q, S.PAN); s.quad([X, d, Z], [-X, d, Z], [-X, y, Z], [X, y, Z], q, S.PAN);
  s.quad([-X, d, Z], [X, d, Z], [X, d, -Z], [-X, d, -Z], q, S.PAN);
  return new Model().shape(s);
}
const HX = PAN.x / 2 - PAN.rim - 0.002, HZ = PAN.z / 2 - PAN.rim - 0.002;
/** A heap that fills a pan: bumps on a low hill. */
const heap = (m: Model, r: () => number, bumps: number, high: number, a: number, b: number, code: number, fine = 1) => {
  const B = Array.from({ length: bumps }, () => [(r() * 2 - 1) * HX, (r() * 2 - 1) * HZ, 0.012 + r() * 0.022, r()]);
  const h = (x: number, z: number) => { let v = 0; for (const [u, w, s, k] of B) v = Math.max(v, (0.4 + 0.6 * k) * Math.exp(-((x - u) ** 2 + (z - w) ** 2) / (s * s))); return v; };
  const y = (x: number, z: number) => -0.026 + 0.022 * (1 - (x / HX) ** 2 * 0.6) * (1 - (z / HZ) ** 2 * 0.6) + high * h(x, z);
  m.sheet(Math.round(18 * fine), Math.round(16 * fine), (u, v) => { const x = (u * 2 - 1) * HX, z = (1 - v * 2) * HZ; return [x, y(x, z), z]; }, (u, v) => mixed(a, b, h((u * 2 - 1) * HX, (1 - v * 2) * HZ)), code);
  return y;
};
/** What is in the pans, in the frame of the pan. */
const FILL: readonly (() => Model)[] = [
  () => { const m = new Model(), r = dice(2); m.sheet(16, 14, (u, v) => { const x = (u * 2 - 1) * HX, z = (1 - v * 2) * HZ, d = Math.hypot(x, z), a = Math.atan2(z, x); return [x, -0.017 + 0.0045 * sin(d * 95 - a * 2) * Math.exp(-d * 6), z]; }, 0xf6bd10, S.WET); void r; return m; },
  () => { const m = new Model(), r = dice(6), y = heap(m, r, 26, 0.012, 0x0f8f35, 0x22c553, S.NEON), s = new Shape(); for (let i = 0; i < 46; i++) { const x = (r() * 2 - 1) * HX * 0.92, z = (r() * 2 - 1) * HZ * 0.92, a = 0.0055 + r() * 0.0045; s.ball(x, y(x, z) + a * 0.3, z, a * 1.2, a * 0.75, a, 5, r() < 0.4 ? 0x46ee72 : 0x1ccc4e, S.NEON); } return m.shape(s); },
  () => { const m = new Model(), r = dice(9), y = heap(m, r, 22, 0.012, 0xd9dcc6, 0xf4f2e4, S.WET, 0.8), s = new Shape(); for (let i = 0; i < 120; i++) { const x = (r() * 2 - 1) * HX * 0.93, z = (r() * 2 - 1) * HZ * 0.93, a = 0.0085 + r() * 0.005; s.at(x, y(x, z) + a * 0.25 * r(), z, r() * 3); s.box(0, 0, 0, a * 1.2, a, a, r() < 0.3 ? 0xe6edd2 : 0xfffdf4, S.WET, 'b'); } s.at(0, 0, 0); return m.shape(s); },
  () => {
    const m = new Model();
    // Half slices in three rows, like roof tiles.
    for (let j = 0; j < 3; j++) for (let i = 0; i < 6; i++) {
      const R = 0.036, x0 = -HX + 0.022 + i * 0.041, z0 = (j - 1) * 0.077, tip = 0.62, put = (d: number, a: number, q: number): P3 => { const h = sin(a) * d * R; return [x0 + h * cos(tip) * 1.15 - q * sin(tip), -0.028 + h * sin(tip) + q * cos(tip) + j * 0.0004, z0 + cos(a) * d * R]; };
      m.sheet(3, 10, (u, v) => put(0.05 + 0.95 * u, v * PI, 0.006), (u, v) => (u > 0.9 ? 0xbf2519 : u > 0.3 && u < 0.8 && (v * 4) % 1 > 0.25 && (v * 4) % 1 < 0.75 ? 0xf27a50 : 0xe2452e), S.WET); m.sheet(1, 10, (u, v) => put(1, v * PI, 0.006 * (1 - u)), 0xb81f16, S.WET);
    }
    m.sheet(1, 1, (u, v) => [(u * 2 - 1) * HX, -0.036, (1 - v * 2) * HZ], 0x7a1a10, S.WET);
    return m;
  },
  () => {
    const m = new Model(), r = dice(4);
    for (let i = 0; i < 9; i++) { const z = -HZ + 0.013 + i * 0.0268, up = (i % 2) * 0.007 + r() * 0.004, t = (r() - 0.5) * 0.03, L = HX * (0.9 + r() * 0.08); m.sheet(8, 9, (u, v) => { const x = -L * cos(u * PI), k = 0.4 + 0.6 * Math.sqrt(sin(u * PI)), a = v * 2 * PI, c = 0.0142 * k; return [x, -0.022 + up + sin(a) * c * (sin(a) > 0 ? 0.85 : 1), z + cos(a) * c + t * x]; }, (u, v) => (v > 0.12 && v < 0.38 ? mixed(0xbfd070, 0xa5bb52, abs2(v)) : mixed(0x4f6d22, 0x668530, 0.5 + 0.5 * sin(u * 40 + i))), S.WET); }
    m.sheet(1, 1, (u, v) => [(u * 2 - 1) * HX, -0.034, (1 - v * 2) * HZ], 0x33461a, S.WET);
    return m;
  },
  () => {
    const m = new Model(), r = dice(12), y = heap(m, r, 14, 0.008, 0x55701f, 0x7f9a2e, S.WET, 0.7);
    for (let i = 0; i < 44; i++) { const x = (r() * 2 - 1) * HX * 0.8, z = (r() * 2 - 1) * HZ * 0.78, a = r() * 6.3, c = cos(a), q = sin(a), L = 0.022 + r() * 0.006, w = 0.0088 + r() * 0.002, b = 0.004 + r() * 0.004, h = y(x, z) + 0.006 + r() * 0.006; m.sheet(6, 6, (u, v) => { const t = (u * 2 - 1) * L, k = w * Math.sqrt(Math.max(0, sin(Math.min(1, u * 0.92 + 0.08) * PI))), e = v * 2 * PI, o = cos(e) * k + b * (u * 2 - 1) ** 2; return [x + t * c - o * q, h + sin(e) * k, z + t * q + o * c]; }, mixed(0xbdd243, 0x86a92c, r()), S.WET, true); }
    return m;
  },
  () => { const m = new Model(), r = dice(15); heap(m, r, 18, 0.010, 0xcfc9a4, 0xf3eed6, S.BREAD); const s = new Shape(); for (let i = 0; i < 40; i++) { const x = (r() * 2 - 1) * HX * 0.8, z = (r() * 2 - 1) * HZ * 0.8; s.box(x, -0.004, z, 0.003, 0.002, 0.003, r() < 0.5 ? 0x8d8a4e : 0xfffbe8, 0, 'b'); } return m.shape(s); },
];
const abs2 = (v: number) => Math.abs(v - 0.25) * 6;

/** A squeeze bottle that stands on a point; `h` is its size, 1 is 19 cm. */
export function bottle(s: Shape, x: number, y: number, z: number, color: number, h = 1, m: number = S.PLASTIC) {
  const p = (a: number) => [x, y + a * h, z]; s.tube([p(0), p(0.006), p(0.02), p(0.1), p(0.122), p(0.13)], [0.026 * h, 0.031 * h, 0.0325 * h, 0.0325 * h, 0.026 * h, 0.017 * h], 14, color, m); s.tube([p(0.128), p(0.142)], [0.0195 * h, 0.0185 * h], 12, color, m); s.tube([p(0.142), p(0.19)], [0.0125 * h, 0.0035 * h], 10, color, m);
}
/** A steel shaker. */
export function shaker(s: Shape, x: number, y: number, z: number) { const p = (a: number) => [x, y + a, z]; s.tube([p(0), p(0.075)], [0.024, 0.0275], 14, 0xe9eef0, S.PLASTIC); s.tube([p(0.075), p(0.092), p(0.101)], [0.0295, 0.0295, 0.018], 14, 0xaab2b6, S.PAN); }

export interface Tub { group: THREE.Group; fill: THREE.Mesh; card: THREE.Mesh }
/** Everything behind the window that is there all the time: steel, seven pans, a card behind each of them. In the frame of the hut. */
export class Kitchen {
  readonly root = new THREE.Group();
  readonly tubs: Tub[] = [];
  /** The seven tubs and the cover after them, for a rail that runs in a circle; and the cover at the other end of a counter that stands still. */
  rail: THREE.Object3D[] = []; private spare!: THREE.Mesh;
  readonly wet = food('food'); readonly steel = food('steel');
  private sheet = cards();
  readonly faces = decalMaterial(this.sheet, 0.42);

  /** Made in steps, a tub at a time: whoever walks up to the hut should not notice. */
  *make(): Generator<void> {
    const { root, wet } = this;
    this.faces.userData.own = true;
    root.add(new THREE.Mesh(steel().geometry(), this.steel));
    const P = pan().geometry();
    for (let i = 0; i < N; i++) {
      yield;
      const g = new THREE.Group(), fill = new THREE.Mesh(FILL[i]().geometry(), wet), card = new THREE.Mesh(prism(i), this.faces);
      g.position.set(TUB, TOP, along(i)); card.position.set(0.215, 0.085, 0);
      g.add(new THREE.Mesh(P, this.steel), fill, card); root.add(g);
      this.tubs.push({ group: g, fill, card });
    }
    const c = cover().geometry(), last = new THREE.Mesh(c, this.steel); this.spare = new THREE.Mesh(c, this.steel);
    for (const m of [last, this.spare]) { m.position.set(TUB, TOP, 0); root.add(m); }
    this.rail = [...this.tubs.map((t) => t.group), last]; this.home(false);
    root.name = 'kitchen';
  }
  /** How empty a tub is, from 0 to 1. What lies in it stays longer at the far wall, where nobody reaches: it leans there more and more, until one sees the bottom in front. Mustard is flat
   *  and only sinks, and of salt nobody has ever used up a tub. */
  level(i: number, k: number) {
    const f = this.tubs[i].fill, a = i === 0 || i === 6 ? 0 : 0.27 * k, x = HX, y = -0.026;
    f.rotation.z = a; f.position.set(x - x * cos(a) + y * sin(a), (i === 0 ? -0.040 : i === 6 ? 0 : -0.012) * k + y - x * sin(a) - y * cos(a), 0);
  }
  /** Turn a card: 0 shows its picture, 1 that nobody ordered it, 2 the back. In between it turns. */
  turn(i: number, face: number) { this.tubs[i].card.rotation.z = -0.42 + (face * PI * 2) / 3; }
  /** Everything on its place in a row; for a rail that runs, only what is not on it goes away. */
  home(tall: boolean) { this.rail.forEach((o, i) => { o.position.z = along(i); o.visible = true; }); this.spare.position.z = along(-1); this.spare.visible = !tall; }
  dispose() { this.sheet.dispose(); }
}
/** A bar with three sides, turned about its length. The first side looks at whoever works here. */
function prism(i: number) {
  const pos: number[] = [], nrm: number[] = [], uv: number[] = [], idx: number[] = [], w = (GAP - 0.05) / 2;
  [i, 7, 8].forEach((c, f) => {
    // Side f looks along the angle a, measured from -x toward +y going back.
    const a = PI - (f * PI * 2) / 3, n = [cos(a), sin(a)], t = [-n[1], n[0]], [l, r, b, u] = cardAt(c), k = f * 4;
    // Seen from outside: up is the way in which the angle falls.
    for (const [s, q] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { pos.push(n[0] * IN - t[0] * q * FACE / 2, n[1] * IN - t[1] * q * FACE / 2, s * w); nrm.push(n[0], n[1], 0); uv.push(s < 0 ? l : r, q < 0 ? b : u); }
    idx.push(k, k + 1, k + 2, k, k + 2, k + 3);
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  return g;
}

/** Sheet of paper under a dog, and round it: `k` 0 lies flat, 1 is closed. */
export class Paper {
  readonly mesh: THREE.Mesh;
  private pos: Float32Array; private nrm: Int8Array; private k = -1;
  private static U = 14; private static V = 20;
  constructor(mat: THREE.Material) {
    const U = Paper.U, V = Paper.V, n = (U + 1) * (V + 1), g = new THREE.BufferGeometry(), col = new Uint8Array(n * 4), idx: number[] = [];
    // The checks are in the corners: every cell has its own four, or the colours would run into each other.
    const m = U * V * 4; this.pos = new Float32Array(m * 3); this.nrm = new Int8Array(m * 4); const c4 = new Uint8Array(m * 4); void col; void n;
    for (let i = 0; i < U; i++) for (let j = 0; j < V; j++) { const k = (i * V + j) * 4, edge = Math.min(i, U - 1 - i, j, V - 1 - j) < 2, h = edge && (i + j) & 1 ? 0xd2402f : 0xfaf4e4; for (let e = 0; e < 4; e++) c4.set([(h >> 16) & 255, (h >> 8) & 255, h & 255, S.PAPER], (k + e) * 4); idx.push(k, k + 1, k + 2, k, k + 2, k + 3); }
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('normal', new THREE.BufferAttribute(this.nrm, 4, true).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('pcol', new THREE.BufferAttribute(c4, 4, true)); g.setIndex(idx);
    this.mesh = new THREE.Mesh(g, mat); this.mesh.frustumCulled = false;
    this.fold(0);
  }
  private at(u: number, v: number, k: number, o: number[]) {
    // Rolled up by the same amount everywhere, as paper does, the near side a little ahead of the far one, and pinched at the ends.
    const s = (u - 0.5) * 0.225, z = (v - 0.5) * 0.31, side = s < 0 ? Math.min(1, k * 1.35) : Math.max(0, k * 1.35 - 0.35), end = Math.max(0, Math.abs(v - 0.5) * 2 - 0.72) / 0.28, R = 0.0405 * (1 - 0.62 * side * end), c = side / R + 0.9, a = s * c;
    o[0] = sin(a) / c; o[1] = 0.0012 + (1 - cos(a)) / c + side * 0.004 * (s < 0 ? 0 : 1) + side * end * 0.018 + 0.010 * (1 - k) * end * end; o[2] = z * (1 - 0.05 * k);
  }
  fold(k: number) {
    if (k === this.k) return; this.k = k;
    const U = Paper.U, V = Paper.V, { pos, nrm } = this, a = [0, 0, 0], b = [0, 0, 0], c = [0, 0, 0], d = [0, 0, 0];
    for (let i = 0; i < U; i++) for (let j = 0; j < V; j++) {
      const o = (i * V + j) * 4; this.at(i / U, (j + 1) / V, k, a); this.at((i + 1) / U, (j + 1) / V, k, b); this.at((i + 1) / U, j / V, k, c); this.at(i / U, j / V, k, d);
      pos.set(a, o * 3); pos.set(b, o * 3 + 3); pos.set(c, o * 3 + 6); pos.set(d, o * 3 + 9);
      const x = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], y = [d[0] - b[0], d[1] - b[1], d[2] - b[2]], n = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]], l = Math.hypot(n[0], n[1], n[2]) || 1;
      for (let e = 0; e < 4; e++) for (let q = 0; q < 3; q++) nrm[(o + e) * 4 + q] = (n[q] / l) * 127;
    }
    this.mesh.geometry.getAttribute('position').needsUpdate = true; this.mesh.geometry.getAttribute('normal').needsUpdate = true;
  }
}

/** One hot dog in its paper, with whatever has been put on it. */
export class Dog {
  readonly group = new THREE.Group();
  readonly paper: Paper;
  readonly tops: THREE.Mesh[] = [];
  readonly plain: THREE.Mesh;
  constructor(wet: THREE.Material, sheet: THREE.Material, made: { plain: THREE.BufferGeometry; tops: THREE.BufferGeometry[] }) {
    this.paper = new Paper(sheet);
    this.plain = new THREE.Mesh(made.plain, wet); this.plain.position.y = 0.002;
    this.group.add(this.paper.mesh, this.plain);
    for (let i = 0; i < N; i++) { const t = new THREE.Mesh(made.tops[i], wet); t.position.y = 0.002; t.visible = false; this.tops.push(t); this.group.add(t); }
    this.group.position.set(TRACK, TOP, along(-1));
  }
}
void M;
