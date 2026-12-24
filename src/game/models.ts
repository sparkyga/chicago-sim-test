import * as THREE from 'three';
import { Shape } from '../world/build/shape';
import type { Air } from './seaplane';
import { drawFlag, PANE, paint, panel, sign, solid } from './art';

/** Alpha codes understood by the prop material. */
const LAMP = 1, LIT = 8, GLASS = 9, GLOSS = 10, TAIL = 11, GLOW = 12;
const TYRE = 0x1c1c1e, STEEL = 0xb9bec2, DARK = 0x2c3135, BLACK = 0x17191b, WHITE = 0xf5f4ee, SKY = 0x5fb8e2, RED = 0xd31f36;

export interface Model {
  root: THREE.Group;
  wheels: { o: THREE.Object3D; r: number }[];
  /** Turns with the steering. */
  steer: THREE.Object3D[];
  /** A steering wheel: turns about its own x. */
  helm?: THREE.Object3D;
  spin: { o: THREE.Object3D; axis: 'x' | 'y' | 'z'; rate: number }[];
  crank?: THREE.Object3D;
  flames: THREE.Object3D[];
  legs: THREE.Object3D[];
  /** Moving parts of the seaplane. */
  air?: Air;
  /** Arms of the jetpack, which fold down on the ground. */
  grips: THREE.Object3D[];
}
export const blank = (): Model => ({ root: new THREE.Group(), wheels: [], steer: [], spin: [], flames: [], legs: [], grips: [] });

/** Put a finished shape into a pivot at (x, y, z). Shape points are relative to the pivot. */
export function part(parent: THREE.Object3D, S: Shape, x = 0, y = 0, z = 0) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.add(solid(S));
  parent.add(g);
  return g;
}
const put = (parent: THREE.Object3D, m: THREE.Object3D, x: number, y: number, z: number, ry = 0) => { m.position.set(x, y, z); m.rotation.y = ry; parent.add(m); return m; };

const wheel = (r: number, w: number, hub = 0xc9ccce, n = 18) => { const S = new Shape(); S.wheel(0, 0, 0, r, w, n, TYRE, hub); S.cylZ(0, 0, 0, r * 0.2, w + 0.05, 8, hub); return S; };
const hoop = (r: number) => { const S = new Shape(); S.hoop(0, 0, 0, r, 0.022, 20, TYRE, 0xc4c9cc); return S; };

/** Lower body from a side outline, extruded across z with the top edge pulled in. */
function shell(S: Shape, prof: [number, number][], hw: number, h: number, code = GLOSS, tuck = 0) {
  const n = prof.length, ys = prof.map((p) => p[1]), y0 = Math.min(...ys), y1 = Math.max(...ys), half = (y: number) => hw - (tuck * (y - y0)) / (y1 - y0);
  for (let i = 0; i < n; i++) {
    const [a, b] = [prof[i], prof[(i + 1) % n]];
    S.quad([a[0], a[1], half(a[1])], [a[0], a[1], -half(a[1])], [b[0], b[1], -half(b[1])], [b[0], b[1], half(b[1])], h, code);
  }
  // Sides: fan from the middle works for these outlines.
  const cx = prof.reduce((s, p) => s + p[0], 0) / n, cy = (y0 + y1) / 2;
  for (let i = 0; i < n; i++) {
    const [a, b] = [prof[i], prof[(i + 1) % n]];
    for (const s of [1, -1]) { const p = [cx, cy, s * half(cy)], q = [a[0], a[1], s * half(a[1])], r = [b[0], b[1], s * half(b[1])]; if (s > 0) S.quad(p, q, r, p, h, code); else S.quad(p, r, q, p, h, code); }
  }
}

export function bike(): Model {
  const m = blank(), S = new Shape(), f = SKY;
  S.tube([[-0.08, 0.31, 0], [0.35, 0.8, 0]], [0.03, 0.026], 7, f, GLOSS); S.tube([[-0.13, 0.5, 0], [0.33, 0.86, 0]], [0.02, 0.02], 6, f, GLOSS);
  S.tube([[-0.08, 0.3, 0], [-0.21, 0.88, 0]], [0.024, 0.02], 7, f, GLOSS); S.tube([[-0.21, 0.85, 0], [-0.235, 0.97, 0]], [0.013, 0.013], 6, STEEL);
  for (const s of [0.05, -0.05]) { S.tube([[-0.53, 0.34, s], [-0.08, 0.31, s * 0.6]], [0.012, 0.014], 5, f, GLOSS); S.tube([[-0.53, 0.34, s], [-0.18, 0.8, s * 0.4]], [0.01, 0.012], 5, f, GLOSS); }
  S.ball(-0.27, 0.99, 0, 0.14, 0.045, 0.085, 10, BLACK); S.ball(-0.15, 0.985, 0, 0.12, 0.03, 0.035, 8, BLACK);
  S.quad([-0.45, 0.41, 0.06], [-0.05, 0.38, 0.06], [-0.05, 0.27, 0.06], [-0.45, 0.31, 0.06], 0x3c4144, 0, true);
  S.box(-0.86, 0.62, 0, 0.03, 0.07, 0.1, 0xe02020, TAIL);
  for (let i = 0; i < 7; i++) { const a = 0.35 + i * 0.36, b = a + 0.36, q = (t: number, r: number) => [-0.53 - Math.cos(t + 0.9) * r, 0.34 + Math.sin(t + 0.9) * r]; const [x0, y0] = q(a, 0.375), [x1, y1] = q(b, 0.375); S.quad([x0, y0, 0.035], [x1, y1, 0.035], [x1, y1, -0.035], [x0, y0, -0.035], f, GLOSS, true); }
  m.root.add(solid(S));
  const F = new Shape();
  for (const s of [0.045, -0.045]) F.tube([[0.11, -0.46, s], [0.02, -0.02, s * 0.7]], [0.012, 0.014], 6, f, GLOSS);
  F.tube([[0.03, -0.05, 0], [-0.03, 0.27, 0]], [0.02, 0.016], 6, STEEL); F.tube([[-0.12, 0.3, 0.31], [-0.03, 0.28, 0.16], [-0.02, 0.27, 0], [-0.03, 0.28, -0.16], [-0.12, 0.3, -0.31]], [0.014, 0.012, 0.012, 0.012, 0.014], 6, DARK);
  for (const s of [0.27, -0.27]) F.tube([[-0.09, 0.295, s * 0.85], [-0.13, 0.3, s * 1.18]], [0.02, 0.02], 6, BLACK);
  const bx = 0.2, bw = 0.17, bh = 0.2; // basket
  for (const s of [bw, -bw]) F.box(bx, 0.13, s, 0.26, bh, 0.012, 0x4a5054); for (const s of [0.13, -0.13]) F.box(bx + s, 0.13, 0, 0.012, bh, bw * 2, 0x4a5054); F.box(bx, 0.03, 0, 0.26, 0.012, bw * 2, 0x4a5054);
  F.ball(0.14, -0.06, 0, 0.045, 0.045, 0.045, 8, 0xfff4d8, LAMP);
  const fork = part(m.root, F, 0.42, 0.8);
  m.steer.push(fork);
  const w1 = part(fork, hoop(0.34), 0.11, -0.46), w2 = part(m.root, hoop(0.34), -0.53, 0.34);
  m.wheels.push({ o: w1, r: 0.34 }, { o: w2, r: 0.34 });
  const C = new Shape(); C.cylZ(0, 0, 0.06, 0.085, 0.012, 14, STEEL); for (const s of [1, -1]) { C.beam([0, 0, s * 0.08], [0.17 * s, 0, s * 0.09], 0.02, STEEL); C.box(0.17 * s, 0, s * 0.14, 0.09, 0.02, 0.09, BLACK); }
  m.crank = part(m.root, C, -0.08, 0.31);
  return m;
}

export function scooter(): Model {
  const m = blank(), S = new Shape();
  S.box(-0.05, 0.16, 0, 0.72, 0.06, 0.17, DARK); S.box(-0.05, 0.195, 0, 0.68, 0.01, 0.15, 0x4b5257); S.tube([[0.3, 0.17, 0], [0.42, 0.34, 0]], [0.035, 0.03], 7, 0x9be37a, GLOSS); S.box(-0.52, 0.27, 0, 0.12, 0.03, 0.08, 0x9be37a, GLOSS); S.box(-0.59, 0.25, 0, 0.02, 0.04, 0.06, RED, TAIL);
  m.root.add(solid(S));
  const F = new Shape();
  F.tube([[0.07, -0.22, 0], [0, 0, 0], [-0.1, 0.72, 0]], [0.02, 0.026, 0.02], 7, 0x9be37a, GLOSS); F.tube([[-0.11, 0.72, 0.24], [-0.11, 0.72, -0.24]], [0.014, 0.014], 6, BLACK); F.box(-0.04, 0.6, 0, 0.05, 0.06, 0.06, 0xfff4d8, LAMP); F.box(-0.08, 0.76, 0, 0.09, 0.02, 0.07, 0x4fd0ff, GLOW);
  const g = part(m.root, F, 0.42, 0.34); m.steer.push(g);
  m.wheels.push({ o: part(g, wheel(0.12, 0.05), 0.07, -0.22), r: 0.12 }, { o: part(m.root, wheel(0.12, 0.05), -0.48, 0.12), r: 0.12 });
  return m;
}

export function moped(): Model {
  const m = blank(), S = new Shape(), c = 0x9fd6c4;
  S.ball(-0.42, 0.52, 0, 0.46, 0.27, 0.23, 14, c, GLOSS); S.box(0.1, 0.27, 0, 0.6, 0.07, 0.34, c, GLOSS); S.box(0.1, 0.31, 0, 0.5, 0.015, 0.3, DARK);
  S.tube([[-0.72, 0.8, 0], [-0.4, 0.83, 0], [0.0, 0.8, 0]], [[0.14, 0.05], [0.16, 0.06], [0.1, 0.05]], 10, 0x7a3b2a); S.box(-0.89, 0.6, 0, 0.05, 0.08, 0.14, RED, TAIL); S.tube([[-0.75, 0.3, 0.2], [-0.2, 0.3, 0.2]], [0.045, 0.03], 7, STEEL, GLOSS);
  m.root.add(solid(S));
  const F = new Shape();
  F.quad([-0.02, -0.38, 0.24], [0.0, -0.38, -0.24], [-0.12, 0.32, -0.2], [-0.12, 0.32, 0.2], c, GLOSS, true); F.tube([[0.18, -0.42, 0], [0.0, -0.1, 0], [-0.13, 0.42, 0]], [0.04, 0.05, 0.05], 8, c, GLOSS);
  F.ball(0.22, -0.32, 0, 0.27, 0.14, 0.09, 10, c, GLOSS); F.ball(-0.1, 0.44, 0, 0.1, 0.08, 0.1, 10, c, GLOSS); F.disc(0.0, 0.45, 0, 0.065, 12, 0xfff4d8, LAMP); F.tube([[-0.2, 0.47, 0.32], [-0.14, 0.46, 0], [-0.2, 0.47, -0.32]], [0.016, 0.02, 0.016], 6, BLACK);
  const g = part(m.root, F, 0.42, 0.65); m.steer.push(g);
  m.wheels.push({ o: part(g, wheel(0.22, 0.1), 0.23, -0.43), r: 0.22 }, { o: part(m.root, wheel(0.22, 0.1), -0.5, 0.22), r: 0.22 });
  return m;
}

function axles(m: Model, r: number, w: number, front: number, rear: number, hw: number, hub?: number) {
  for (const z of [hw, -hw]) {
    const p = new THREE.Group(); p.position.set(front, r, z); m.root.add(p); m.steer.push(p);
    m.wheels.push({ o: part(p, wheel(r, w, hub)), r }, { o: part(m.root, wheel(r, w, hub), rear, r, z), r });
  }
}

export function cab(): Model {
  const m = blank(), S = new Shape(), Y = 0xf6b81a, hw = 0.93;
  shell(S, [[-2.45, 0.38], [2.42, 0.38], [2.5, 0.62], [2.42, 0.92], [1.25, 1.0], [-1.7, 1.0], [-2.38, 0.95], [-2.52, 0.62]], hw, Y, GLOSS, 0.07);
  shell(S, [[-1.72, 0.98], [1.22, 0.98], [0.62, 1.52], [0.35, 1.6], [-1.2, 1.6], [-1.42, 1.52]], hw - 0.09, Y, GLOSS, 0.12);
  for (const s of [1, -1]) {
    S.ball(1.62, 0.58, s * 0.8, 0.72, 0.36, 0.2, 14, Y, GLOSS); S.ball(-1.65, 0.58, s * 0.8, 0.74, 0.34, 0.2, 14, Y, GLOSS);
    const g = (x0: number, x1: number, x2: number, x3: number) => { const a = [x0, 1.04, s * 0.845], b = [x1, 1.04, s * 0.845], c = [x2, 1.5, s * 0.745], d = [x3, 1.5, s * 0.745]; if (s > 0) S.quad(a, b, c, d, 0x1b2328, GLASS); else S.quad(b, a, d, c, 0x1b2328, GLASS); };
    g(-0.32, 1.0, 0.56, -0.3); g(-1.5, -0.42, -0.4, -1.22);
    for (let i = 0; i < 22; i++) for (let r = 0; r < 2; r++) { const x = -1.9 + i * 0.17, y = 0.8 + r * 0.08, z = s * (hw + 0.004 - 0.012 * r - 0.04), q = [[x, y, z], [x + 0.17, y, z], [x + 0.17, y + 0.08, z - s * 0.01], [x, y + 0.08, z - s * 0.01]]; if (s < 0) q.reverse(); S.quad(q[0], q[1], q[2], q[3], (i + r) % 2 ? 0xf7f5ee : 0x16181a); }
    S.disc(2.5, 0.68, s * 0.62, 0.13, 14, 0xfff5dc, LAMP); S.box(-2.5, 0.7, s * 0.68, 0.05, 0.2, 0.14, 0xc31818, TAIL); S.box(0.05, 0.92, s * 0.95, 0.16, 0.025, 0.04, STEEL, GLOSS);
  }
  S.quad([1.17, 1.03, 0.78], [1.17, 1.03, -0.78], [0.65, 1.5, -0.7], [0.65, 1.5, 0.7], 0x1b2328, GLASS); S.quad([-1.7, 1.03, -0.78], [-1.7, 1.03, 0.78], [-1.44, 1.5, 0.7], [-1.44, 1.5, -0.7], 0x1b2328, GLASS);
  S.box(2.5, 0.62, 0, 0.06, 0.24, 0.86, 0x33383b); for (let i = 0; i < 6; i++) S.box(2.54, 0.53 + i * 0.038, 0, 0.03, 0.014, 0.84, STEEL, GLOSS);
  for (const x of [2.62, -2.62]) S.tube([[x - Math.sign(x) * 0.12, 0.42, 0.92], [x, 0.42, 0.7], [x, 0.42, -0.7], [x - Math.sign(x) * 0.12, 0.42, -0.92]], [0.06, 0.06, 0.06, 0.06], 8, STEEL, GLOSS);
  S.box(-0.35, 1.68, 0, 0.2, 0.17, 0.62, 0xfff2cf, LIT);
  m.root.add(solid(S));
  for (const s of [1, -1]) put(m.root, sign('TAXI', 0.56, 0.14, '#16181a', '#fff2cf', 0.9), -0.35 + s * 0.105, 1.68, 0, s > 0 ? 0 : Math.PI);
  axles(m, 0.34, 0.2, 1.55, -1.55, 0.78, 0xd7dadb);
  return m;
}

export function hotdog(): Model {
  const m = blank(), S = new Shape();
  /** Long round-ended roll along x that curves up at the ends. */
  const roll = (r: number, L: number, y: number, z: number, h: number, code = 0, k = 1) => {
    const p: number[][] = [], q: number[] = [], add = (x: number, e: number) => { p.push([x, y + 0.1 * ((2 * x) / L) ** 2 * k, z]); q.push(r * Math.max(0.03, e)); };
    for (let i = 0; i <= 6; i++) { const a = (i / 6) * (Math.PI / 2); add(-L / 2 + r * (1 - Math.sin(a)), Math.sin(a)); }
    for (let i = 1; i < 12; i++) add(-L / 2 + r + ((L - 2 * r) * i) / 12, 1);
    for (let i = 6; i >= 0; i--) { const a = (i / 6) * (Math.PI / 2); add(L / 2 - r * (1 - Math.sin(a)), Math.sin(a)); }
    S.tube(p, q, 14, h, code);
  };
  for (const s of [0.42, -0.42]) roll(0.5, 4.7, 0.98, s, 0xd99f57, GLOSS);
  S.tube([[-2.2, 0.62, 0], [2.2, 0.62, 0]], [[0.6, 0.25], [0.6, 0.25]], 12, 0xc98a45);
  roll(0.4, 6.1, 1.42, 0, 0xa93c20, GLOSS, 2.4);
  const mus: number[][] = []; for (let i = 0; i <= 40; i++) { const x = -2.5 + i * 0.125; if (Math.abs(x + 0.1) < 0.62) continue; mus.push([x, 1.83 + 0.06 * (x / 2.5) ** 2, Math.sin(i * 1.25) * 0.17]); }
  S.tube(mus.filter((p) => p[0] < 0), mus.filter((p) => p[0] < 0).map(() => 0.055), 7, 0xf6c711, GLOSS); S.tube(mus.filter((p) => p[0] > 0), mus.filter((p) => p[0] > 0).map(() => 0.055), 7, 0xf6c711, GLOSS);
  for (let i = 0; i < 26; i++) { const x = -2 + i * 0.16, s = i % 2 ? 1 : -1; S.ball(x, 1.42 + 0.03 * (i % 3), s * (0.44 + 0.03 * (i % 4)), 0.07, 0.05, 0.06, 6, 0x3fae49, GLOSS); }
  for (let i = 0; i < 4; i++) S.ball(-1.5 + i * 1.05, 1.36, 0.56, 0.24, 0.17, 0.05, 10, 0xd8301f, GLOSS);
  S.tube([[-1.9, 1.3, -0.62], [0, 1.27, -0.66], [1.9, 1.3, -0.62]], [0.05, 0.12, 0.05], 8, 0x6b9a2f, GLOSS);
  for (let i = 0; i < 40; i++) { const x = -2.1 + ((i * 37) % 42) * 0.1, a = 0.3 + ((i * 53) % 10) * 0.12, s = i % 2 ? 1 : -1; S.ball(x, 0.98 + Math.sin(a) * 0.5, s * (0.42 + Math.cos(a) * 0.5), 0.022, 0.016, 0.016, 4, 0x2f2a26); }
  // Cockpit cut into the top.
  S.ball(-0.12, 1.79, 0, 0.62, 0.07, 0.34, 14, 0x2a2320); S.quad([0.42, 1.8, 0.33], [0.42, 1.8, -0.33], [0.24, 2.12, -0.27], [0.24, 2.12, 0.27], 0x9cc6d6, GLASS, true);
  S.tube([[0.2, 1.86, 0.13], [0.24, 1.95, 0], [0.2, 1.86, -0.13]], [0.015, 0.015, 0.015], 6, BLACK);
  for (const s of [0.4, -0.4]) { S.disc(2.28, 0.98, s, 0.12, 12, 0xfff5dc, LAMP); S.disc(-2.28, 0.98, s, 0.09, 10, 0xd01818, TAIL, -1); }
  m.root.add(solid(S));
  for (const s of [1, -1]) put(m.root, sign('NO KETCHUP', 2.1, 0.3, '#fff6d8', '#a3271b', 0.3, 800), 0, 0.74, s * 0.93, s > 0 ? -Math.PI / 2 : Math.PI / 2);
  axles(m, 0.36, 0.22, 1.5, -1.5, 0.74, 0xf3c10f);
  return m;
}

export function bus(): Model {
  const m = blank(), S = new Shape(), L = 6, hw = 1.27;
  shell(S, [[-L, 0.35], [L - 0.05, 0.35], [L + 0.08, 0.7], [L, 2.7], [L - 0.35, 2.98], [-L + 0.15, 2.98], [-L, 2.8]], hw, 0xf2f3f1, GLOSS, 0.05);
  for (const s of [1, -1]) {
    const q = (x0: number, x1: number, y0: number, y1: number, h: number, c: number, o = 0.012) => { const z = (y: number) => s * (hw + o - (0.05 * (y - 0.35)) / 2.63), p = [[x0, y0, z(y0)], [x1, y0, z(y0)], [x1, y1, z(y1)], [x0, y1, z(y1)]]; if (s < 0) p.reverse(); S.quad(p[0], p[1], p[2], p[3], h, c); };
    q(-5.8, 5.75, 0.62, 0.86, 0x1f62a8, GLOSS); q(-5.8, 5.75, 0.88, 0.95, 0xc8102e, GLOSS);
    for (let i = 0; i < 7; i++) if (!(s > 0 && (i === 6 || i === 3))) q(-5.6 + i * 1.6, -4.12 + i * 1.6, 1.25, 2.35, 0x1d2529, GLASS);
    if (s > 0) for (const x of [4.05, -0.75]) { q(x, x + 1.25, 0.42, 2.45, 0x1d2529, GLASS, 0.016); q(x + 0.6, x + 0.65, 0.42, 2.45, 0x55606a, 0, 0.02); }
    S.box(L + 0.05, 0.62, s * 0.9, 0.06, 0.2, 0.34, 0xfff5dc, LAMP); S.box(-L - 0.01, 0.9, s * 1.05, 0.05, 0.3, 0.16, 0xc31818, TAIL);
    S.box(L + 0.12, 2.1, s * 1.36, 0.1, 0.4, 0.18, BLACK);
  }
  S.quad([L + 0.075, 1.15, 1.13], [L + 0.075, 1.15, -1.13], [L + 0.03, 2.35, -1.12], [L + 0.03, 2.35, 1.12], 0x1d2529, GLASS); S.box(-1.5, 3.08, 0, 3.4, 0.24, 1.8, 0xe5e6e3);
  S.box(L + 0.05, 0.45, 0, 0.16, 0.24, 2.4, 0x3a4045);
  m.root.add(solid(S));
  put(m.root, sign('151  LAKEFRONT', 1.9, 0.27, '#ffb52e', '#101214', 1.3), L + 0.045, 2.55, 0);
  for (const s of [1, -1]) put(m.root, sign('151', 0.6, 0.24, '#ffb52e', '#101214', 1.3), 3.55, 2.55, s * 1.245, s > 0 ? -Math.PI / 2 : Math.PI / 2);
  axles(m, 0.48, 0.3, 3.35, -3.1, 1.08, 0xc2c7ca);
  return m;
}

/** Hull from cross-sections: x, keel y, chine (z, y), rail (z, y). */
function hull(S: Shape, sec: number[][], top: number, bottom: number, inner: number, floor: number) {
  for (let i = 0; i + 1 < sec.length; i++) {
    const a = sec[i], b = sec[i + 1];
    for (const s of [1, -1]) {
      const f = (p: number[][], h: number, c = GLOSS) => { if (s < 0) p.reverse(); S.quad(p[0], p[1], p[2], p[3], h, c); };
      f([[a[0], a[1], 0], [b[0], b[1], 0], [b[0], b[3], s * b[2]], [a[0], a[3], s * a[2]]], bottom);
      f([[a[0], a[3], s * a[2]], [b[0], b[3], s * b[2]], [b[0], b[5], s * b[4]], [a[0], a[5], s * a[4]]], top);
      const w = 0.1, ia = Math.max(0, a[4] - w), ib = Math.max(0, b[4] - w);
      f([[a[0], a[5], s * a[4]], [b[0], b[5], s * b[4]], [b[0], b[5], s * ib], [a[0], a[5], s * ia]], top);
      f([[a[0], a[5], s * ia], [b[0], b[5], s * ib], [b[0], floor, s * ib * 0.9], [a[0], floor, s * ia * 0.9]], inner, 0);
      f([[a[0], floor, s * ia * 0.9], [b[0], floor, s * ib * 0.9], [b[0], floor, 0], [a[0], floor, 0]], inner, 0);
    }
  }
  const e = sec[0];
  S.quad([e[0], e[1], 0], [e[0], e[3], e[2]], [e[0], e[5], e[4]], [e[0], e[5], 0], top, GLOSS); S.quad([e[0], e[5], 0], [e[0], e[5], -e[4]], [e[0], e[3], -e[2]], [e[0], e[1], 0], top, GLOSS);
}

const flagPole = (root: THREE.Object3D, x: number, y: number, z: number, w = 0.75) => {
  const S = new Shape(); S.tube([[0, 0, 0], [-0.12, 1.0, 0]], [0.014, 0.01], 5, STEEL); part(root, S, x, y, z);
  const f = panel(paint(384, 256, drawFlag), w, w * 0.66, 0, true); put(root, f, x - 0.12 - w / 2, y + 0.76, z, Math.PI / 2);
  return f;
};

export function boat(): Model {
  const m = blank(), S = new Shape();
  hull(S, [[-2.7, -0.28, 0.88, -0.08, 1.02, 0.62], [-0.6, -0.32, 0.98, -0.04, 1.14, 0.66], [1.1, -0.26, 0.86, 0.06, 1.06, 0.76], [2.2, -0.05, 0.5, 0.26, 0.72, 0.86], [3.0, 0.5, 0.03, 0.62, 0.05, 0.95]], WHITE, 0x17646e, 0xe8e2d2, 0.14);
  for (const s of [1, -1]) { const p = [[-2.7, 0.36, s * 0.975], [1.1, 0.46, s * 0.985], [1.1, 0.56, s * 1.015], [-2.7, 0.46, s * 1.0]]; if (s < 0) p.reverse(); S.quad(p[0], p[1], p[2], p[3], 0xe4002b, GLOSS); S.box(0.1, 0.42, s * 0.42, 0.5, 0.28, 0.5, 0xc75b39); S.box(-0.17, 0.72, s * 0.42, 0.1, 0.5, 0.5, 0xc75b39); }
  S.box(-1.9, 0.36, 0, 0.6, 0.42, 1.6, 0xc75b39); S.box(1.35, 0.62, 0, 0.9, 0.3, 1.5, WHITE, GLOSS);
  S.box(0.85, 0.62, 0.42, 0.16, 0.3, 0.5, DARK); S.box(-2.86, 0.52, 0, 0.34, 0.5, 0.36, BLACK, GLOSS); S.box(-2.86, 0.0, 0, 0.12, 0.7, 0.1, BLACK); S.box(2.6, 0.92, 0, 0.2, 0.06, 0.12, STEEL); S.box(2.75, 0.98, 0, 0.06, 0.06, 0.1, 0x7dff9a, LAMP);
  S.tube([[-2.5, 0.66, -0.9], [-2.5, 1.35, -0.9]], [0.015, 0.015], 5, STEEL); S.ball(-2.5, 1.38, -0.9, 0.05, 0.05, 0.05, 8, 0xffffff, LAMP);
  m.root.add(solid(S));
  // The windshield can be looked through: whoever steers from the seat has to see the next buoy.
  const G = new Shape(); G.quad([1.42, 0.76, 0.74], [1.42, 0.76, -0.74], [0.98, 1.2, -0.62], [0.98, 1.2, 0.62], 0x9cc6d6, GLASS, true); { const p = solid(G); p.material = PANE; p.castShadow = false; p.renderOrder = 3; m.root.add(p); }
  const W = new Shape(); W.tube(Array.from({ length: 13 }, (_, i) => [0, Math.sin(i * 0.5236) * 0.17, Math.cos(i * 0.5236) * 0.17]), Array(13).fill(0.016), 6, BLACK, 0, false); W.beam([0, -0.16, 0], [0, 0.16, 0], 0.03, BLACK);
  m.helm = part(m.root, W, 0.72, 0.86, 0.42); m.helm.rotation.set(0, 0, 0.5, 'ZYX');
  flagPole(m.root, -2.62, 0.6, 0.55);
  return m;
}

export function swan(): Model {
  const m = blank(), S = new Shape();
  S.ball(-0.1, 0.28, 0, 1.75, 0.62, 0.92, 20, 0xfbfaf6, GLOSS, -1, 0.25); S.ball(-1.55, 0.62, 0, 0.45, 0.42, 0.4, 12, 0xfbfaf6, GLOSS);
  for (const s of [1, -1]) { S.ball(-0.45, 0.55, s * 0.82, 1.0, 0.42, 0.17, 16, 0xffffff, GLOSS); S.ball(-0.85, 0.72, s * 0.86, 0.75, 0.32, 0.13, 14, 0xf1efe8, GLOSS); S.ball(1.86, 2.18, s * 0.095, 0.026, 0.03, 0.02, 6, BLACK, GLOSS); }
  S.tube([[1.05, 0.35, 0], [1.42, 0.7, 0], [1.42, 1.15, 0], [1.28, 1.6, 0], [1.38, 2.02, 0], [1.68, 2.2, 0]], [0.36, 0.26, 0.19, 0.155, 0.14, 0.15], 12, 0xfbfaf6, GLOSS);
  S.ball(1.76, 2.17, 0, 0.21, 0.145, 0.13, 12, 0xfbfaf6, GLOSS); S.tube([[1.9, 2.13, 0], [2.2, 2.02, 0]], [0.075, 0.03], 8, 0xf08a24, GLOSS); S.ball(1.91, 2.2, 0, 0.05, 0.05, 0.05, 8, BLACK);
  S.box(-0.35, 0.62, 0, 0.5, 0.12, 1.1, 0xd31f36); S.box(-0.62, 0.92, 0, 0.1, 0.55, 1.1, 0xd31f36); S.box(0.25, 0.42, 0, 0.9, 0.04, 1.0, 0x8a6b4d); S.ball(1.6, 1.1, 0, 0.05, 0.05, 0.05, 6, 0xfff4d8, LAMP);
  m.root.add(solid(S));
  const C = new Shape(); for (const s of [1, -1]) { C.beam([0, 0, s * 0.12], [0.15 * s, 0, s * 0.12], 0.025, STEEL); C.box(0.15 * s, 0, s * 0.18, 0.1, 0.03, 0.12, BLACK); }
  m.crank = part(m.root, C, 0.42, 0.62, -0.27);
  return m;
}

export function jetski(): Model {
  const m = blank(), S = new Shape();
  hull(S, [[-1.45, -0.16, 0.44, -0.02, 0.5, 0.3], [0, -0.2, 0.46, 0, 0.55, 0.36], [0.9, -0.1, 0.32, 0.12, 0.42, 0.46], [1.55, 0.3, 0.02, 0.36, 0.03, 0.56]], 0xe4002b, 0x1b1d20, 0x24282b, 0.3);
  S.tube([[-1.35, 0.52, 0], [-0.7, 0.66, 0], [0.0, 0.62, 0], [0.35, 0.6, 0]], [[0.2, 0.16], [0.21, 0.17], [0.18, 0.16], [0.16, 0.12]], 10, 0x23272a); S.tube([[0.25, 0.6, 0], [0.8, 0.66, 0], [1.35, 0.52, 0]], [[0.26, 0.2], [0.3, 0.2], [0.08, 0.08]], 12, WHITE, GLOSS); S.box(1.3, 0.55, 0, 0.08, 0.07, 0.16, 0xfff5dc, LAMP);
  m.root.add(solid(S));
  const F = new Shape(); F.tube([[0.12, -0.2, 0], [-0.05, 0.14, 0]], [0.05, 0.04], 7, BLACK); F.tube([[-0.13, 0.17, 0.36], [-0.04, 0.16, 0.1], [-0.04, 0.16, -0.1], [-0.13, 0.17, -0.36]], [0.022, 0.018, 0.018, 0.022], 7, BLACK);
  m.steer.push(part(m.root, F, 0.5, 0.88));
  return m;
}

export function hover(): Model {
  const m = blank(), S = new Shape(), loop: number[][] = [];
  for (let i = 0; i <= 28; i++) { const a = (i / 28) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), k = 1 / Math.pow(Math.abs(c) ** 4 + Math.abs(s) ** 4, 0.25); loop.push([c * k * 2.3, 0.36, s * k * 1.05]); }
  S.tube(loop, loop.map(() => [0.36, 0.34] as [number, number]), 10, 0x23272a, 0, false); S.box(0, 0.62, 0, 4.4, 0.12, 2.0, 0xf26b21, GLOSS); S.box(1.5, 0.8, 0, 1.1, 0.3, 1.6, 0xf26b21, GLOSS); S.quad([1.3, 0.94, 0.78], [1.3, 0.94, -0.78], [0.95, 1.45, -0.66], [0.95, 1.45, 0.66], 0x9cc6d6, GLASS, true);
  for (const s of [0.42, -0.42]) { S.box(0.1, 0.88, s, 0.55, 0.36, 0.6, DARK); S.box(-0.2, 1.24, s, 0.12, 0.5, 0.6, DARK); S.disc(2.06, 0.82, s * 1.2, 0.09, 10, 0xfff5dc, LAMP); S.box(-2.05, 1.65, s, 0.4, 1.5, 0.05, WHITE); }
  const ring: number[][] = Array.from({ length: 25 }, (_, i) => [-1.75, 1.72 + Math.sin((i / 24) * 6.2832) * 1.02, Math.cos((i / 24) * 6.2832) * 1.02]);
  S.tube(ring, ring.map(() => [0.2, 0.05] as [number, number]), 8, 0xf5f4ee, GLOSS, false); S.box(-1.45, 0.98, 0, 0.6, 0.62, 0.6, 0x3a4045); S.beam([-1.75, 0.7, 0.5], [-1.75, 1.72, 0], 0.06, STEEL); S.beam([-1.75, 0.7, -0.5], [-1.75, 1.72, 0], 0.06, STEEL); S.box(-2.3, 0.85, 0, 0.06, 0.12, 1.2, RED, TAIL);
  m.root.add(solid(S));
  const B = new Shape(); for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 2, c = Math.cos(a), s = Math.sin(a); B.quad([0.04, s * 0.05, c * 0.05], [-0.04, s * 0.94 - c * 0.1, c * 0.94 + s * 0.1], [0.04, s * 0.94 + c * 0.1, c * 0.94 - s * 0.1], [0.04, s * 0.05, c * 0.05], 0x2a2e31, 0, true); }
  B.tube([[-0.08, 0, 0], [0.12, 0, 0]], [0.1, 0.05], 10, RED, GLOSS);
  m.spin.push({ o: part(m.root, B, -1.75, 1.72), axis: 'x', rate: 38 });
  const H = new Shape(); H.tube(Array.from({ length: 13 }, (_, i) => [0, Math.sin(i * 0.5236) * 0.15, Math.cos(i * 0.5236) * 0.15]), Array(13).fill(0.016), 6, BLACK, 0, false); H.beam([0, -0.14, 0], [0, 0.14, 0], 0.028, BLACK);
  m.helm = part(m.root, H, 0.52, 1.36, -0.42); m.helm.rotation.set(0, 0, 0.55, 'ZYX');
  const C = new Shape(); C.beam([0.78, 0.68, -0.42], [0.54, 1.35, -0.42], 0.045, DARK); m.root.add(solid(C));
  return m;
}

export function heli(): Model {
  const m = blank(), S = new Shape();
  S.ball(-0.1, 1.55, 0, 1.75, 0.95, 0.86, 22, WHITE, GLOSS); S.ball(0.62, 1.58, 0, 1.26, 0.9, 0.87, 22, 0x26343c, GLASS); S.tube([[-1.2, 1.75, 0], [-3.4, 1.98, 0], [-5.6, 2.15, 0]], [0.42, 0.2, 0.11], 12, WHITE, GLOSS);
  S.tube([[-1.75, 1.72, 0], [-2.6, 1.82, 0]], [0.375, 0.292], 12, 0x8fcbe8, GLOSS, false); S.tube([[-2.9, 1.85, 0], [-3.4, 1.905, 0]], [0.262, 0.216], 12, 0x8fcbe8, GLOSS, false);
  S.quad([-5.1, 2.12, 0.02], [-5.75, 2.15, 0.02], [-6.0, 3.05, 0.02], [-5.65, 3.05, 0.02], RED, GLOSS, true); S.quad([-5.2, 2.1, -0.02], [-5.7, 2.12, -0.02], [-5.75, 1.6, -0.02], [-5.5, 1.6, -0.02], RED, GLOSS, true); S.box(-4.4, 2.05, 0, 0.42, 0.04, 1.5, WHITE, GLOSS);
  S.ball(-0.35, 2.45, 0, 0.75, 0.32, 0.42, 14, WHITE, GLOSS); S.tube([[-0.25, 2.6, 0], [-0.25, 3.05, 0]], [0.09, 0.07], 8, DARK);
  for (const s of [0.95, -0.95]) { S.tube([[-1.5, 0.1, s], [1.3, 0.1, s], [1.62, 0.26, s]], [0.04, 0.04, 0.03], 7, DARK); for (const x of [-0.75, 0.75]) S.tube([[x, 0.1, s], [x, 0.85, s * 0.62]], [0.03, 0.03], 6, DARK); }
  S.ball(1.35, 0.78, 0, 0.1, 0.08, 0.1, 8, 0xfff5dc, LAMP); S.ball(-5.98, 3.08, 0, 0.05, 0.05, 0.05, 6, 0xff2020, GLOW); S.ball(0.2, 0.62, 0.3, 0.05, 0.04, 0.05, 6, 0x30ff70, GLOW);
  m.root.add(solid(S));
  const R = new Shape(); R.cyl(0, 0, -0.05, 0.12, 0.16, 0.12, 10, DARK); for (const s of [1, -1]) { R.box(s * 2.7, 0.05, 0, 5.1, 0.03, 0.3, 0x2b3034); R.box(s * 5.0, 0.052, 0, 0.5, 0.032, 0.302, 0xf3c10f); }
  m.spin.push({ o: part(m.root, R, -0.25, 3.05), axis: 'y', rate: 30 });
  const T = new Shape(); T.box(0, 0, 0, 1.5, 0.12, 0.02, 0x2b3034); T.box(0, 0, 0, 0.12, 1.5, 0.02, 0x2b3034);
  m.spin.push({ o: part(m.root, T, -5.75, 2.35, 0.14), axis: 'z', rate: 46 });
  return m;
}

/** Elevated train car, 14.6 m long, floor at y = 1. */
export function trainCar(color: number, head: string, headBg = '#101214'): THREE.Group {
  const g = new THREE.Group(), S = new Shape(), L = 7.3, hw = 1.42, SIL = 0xc3c9cd;
  shell(S, [[-L, 0.85], [L, 0.85], [L, 3.25], [L - 0.25, 3.55], [-L + 0.25, 3.55], [-L, 3.25]], hw, SIL, GLOSS, 0.04);
  for (const s of [1, -1]) {
    const q = (x0: number, x1: number, y0: number, y1: number, h: number, c: number, o: number) => { const z = (y: number) => s * (hw + o - (0.04 * (y - 0.85)) / 2.7), p = [[x0, y0, z(y0)], [x1, y0, z(y0)], [x1, y1, z(y1)], [x0, y1, z(y1)]]; if (s < 0) p.reverse(); S.quad(p[0], p[1], p[2], p[3], h, c); };
    q(-L, L, 2.86, 3.08, color, GLOSS, 0.008); for (const y of [1.05, 1.2, 1.35, 1.5]) q(-L, L, y, y + 0.04, 0xa4abb0, GLOSS, 0.01);
    for (const x of [-3.6, 3.6]) { q(x - 0.68, x + 0.68, 0.95, 2.82, 0xaeb5ba, GLOSS, 0.014); for (const d of [-0.33, 0.33]) q(x + d - 0.24, x + d + 0.24, 1.75, 2.6, 0x1d2529, GLASS, 0.018); q(x - 0.01, x + 0.01, 0.95, 2.82, 0x3a4045, 0, 0.02); }
    for (const x of [-5.75, -1.75, 0, 1.75, 5.75]) q(x - 0.72, x + 0.72, 1.75, 2.6, 0x1d2529, GLASS, 0.014);
    const e = (z0: number, z1: number, y0: number, y1: number, h: number, c: number, o = 0.012) => { const x = s * (L + o), p = [[x, y0, z1], [x, y0, z0], [x, y1, z0], [x, y1, z1]]; if (s < 0) p.reverse(); S.quad(p[0], p[1], p[2], p[3], h, c); };
    e(-1.15, -0.45, 1.75, 2.65, 0x1d2529, GLASS); e(0.45, 1.15, 1.75, 2.65, 0x1d2529, GLASS); e(-0.36, 0.36, 0.95, 2.65, 0xaeb5ba, GLOSS); e(-0.25, 0.25, 1.75, 2.55, 0x1d2529, GLASS, 0.016);
    e(-1.35, 1.35, 1.1, 1.35, color, GLOSS); for (const z of [-0.95, 0.95]) S.box(s * (L + 0.03), 1.23, z, 0.06, 0.14, 0.26, s > 0 ? 0xfff5dc : 0xd01818, s > 0 ? LAMP : TAIL);
    S.box(s * 4.9, 0.5, 0, 2.6, 0.5, 2.0, 0x34383b); for (const d of [-0.85, 0.85]) for (const z of [0.72, -0.72]) S.wheel(s * 4.9 + d, 0.36, z, 0.36, 0.12, 12, 0x54585b, 0x83898d);
    S.box(s * (L + 0.14), 0.72, 0, 0.3, 0.2, 0.3, DARK);
  }
  S.box(0, 0.62, 0, 5, 0.4, 2.2, 0x3b4043); for (const x of [-3.2, 3.2]) S.box(x, 3.62, 0, 2.4, 0.2, 1.5, 0x9aa1a6);
  g.add(solid(S));
  for (const s of [1, -1]) { put(g, sign(head, 1.5, 0.27, '#ffffff', headBg, 1.1), s * (L + 0.02), 2.86, 0, s > 0 ? 0 : Math.PI); }
  return g;
}

export function lcar(): Model {
  const m = blank(), car = trainCar(0x009cda, 'ANYWHERE EXPRESS', '#0a5ea8'), S = new Shape();
  m.root.add(car);
  for (const s of [1, -1]) { S.box(s * 4.9, 0.12, 0, 2.2, 0.06, 1.6, 0x66e0ff, GLOW); S.box(0, 0.36, s * 1.1, 6, 0.06, 0.1, 0x66e0ff, GLOW); }
  m.root.add(solid(S));
  return m;
}

export function goat(): Model {
  const m = blank(), S = new Shape(), F = 0xf0ebe0, D = 0x8d8273;
  S.ball(0, 0.82, 0, 0.58, 0.31, 0.25, 16, F); S.ball(-0.38, 0.86, 0, 0.28, 0.27, 0.23, 12, F); S.tube([[0.42, 0.9, 0], [0.62, 1.12, 0], [0.7, 1.28, 0]], [[0.17, 0.2], [0.12, 0.14], [0.11, 0.12]], 10, F);
  S.ball(0.78, 1.36, 0, 0.17, 0.12, 0.1, 12, F); S.ball(0.93, 1.29, 0, 0.12, 0.08, 0.07, 10, 0xe3d9c8); S.box(1.045, 1.31, 0, 0.01, 0.02, 0.05, 0x5a4038);
  S.tube([[0.9, 1.22, 0], [0.88, 1.08, 0], [0.84, 0.98, 0]], [0.045, 0.035, 0.008], 6, 0xffffff);
  for (const s of [1, -1]) {
    S.tube([[0.72, 1.45, s * 0.045], [0.66, 1.62, s * 0.07], [0.52, 1.7, s * 0.11], [0.42, 1.66, s * 0.14]], [0.03, 0.026, 0.018, 0.005], 7, D); S.tube([[0.71, 1.41, s * 0.05], [0.66, 1.41, s * 0.13], [0.59, 1.385, s * 0.25]], [[0.045, 0.02], [0.052, 0.02], [0.018, 0.01]], 7, 0xe3d9c8);
    S.ball(0.84, 1.39, s * 0.085, 0.022, 0.022, 0.014, 6, 0xd9a520); S.box(0.862, 1.39, s * 0.088, 0.006, 0.01, 0.026, BLACK);
  }
  S.tube([[-0.62, 1.0, 0], [-0.74, 1.12, 0]], [0.05, 0.015], 6, F);
  S.ball(-0.02, 1.03, 0, 0.3, 0.13, 0.27, 14, 0xd31f36); S.box(-0.02, 0.86, 0, 0.12, 0.6, 0.53, 0x7a1220); S.tube([[0.22, 1.12, -0.1], [0.26, 1.2, 0], [0.22, 1.12, 0.1]], [0.02, 0.02, 0.02], 6, 0x7a1220);
  S.ball(0.6, 1.0, 0, 0.055, 0.06, 0.055, 8, 0xe0b23c, GLOSS);
  m.root.add(solid(S));
  for (const [x, z] of [[0.36, 0.14], [0.36, -0.14], [-0.38, 0.14], [-0.38, -0.14]]) { const G = new Shape(); G.tube([[0, 0.05, 0], [0.0, -0.35, 0], [0.02, -0.62, 0]], [0.09, 0.045, 0.036], 7, F); G.box(0.03, -0.66, 0, 0.1, 0.08, 0.075, 0x3c342d); m.legs.push(part(m.root, G, x, 0.7, z)); }
  return m;
}

/** Worn on the back: origin at the shoulder blades, +x forward. */
export function jetpack(): Model {
  const m = blank(), S = new Shape();
  for (const s of [0.125, -0.125]) {
    S.tube([[-0.17, -0.24, s], [-0.17, 0.2, s]], [0.1, 0.1], 12, 0xe8e6de, GLOSS); S.ball(-0.17, 0.2, s, 0.1, 0.13, 0.1, 12, RED, GLOSS); S.tube([[-0.17, -0.24, s], [-0.17, -0.29, s], [-0.17, -0.4, s]], [0.06, 0.05, 0.085], 10, DARK, 0, false); S.tube([[-0.17, -0.05, s], [-0.17, 0.0, s]], [0.104, 0.104], 12, 0x8fcbe8, GLOSS, false);
    const F = new Shape(); F.tube([[0, 0, 0], [0, -0.16, 0], [0, -0.62, 0]], [0.055, 0.075, 0.004], 9, 0xffa62b, GLOW, false); F.tube([[0, 0.01, 0], [0, -0.12, 0], [0, -0.36, 0]], [0.03, 0.045, 0.003], 8, 0xfff3c4, GLOW, false);
    const f = part(m.root, F, -0.17, -0.38, s); m.flames.push(f);
    S.tube([[-0.06, 0.2, s * 1.05], [0.1, 0.23, s * 1.1], [0.17, 0.05, s * 1.05], [0.1, -0.2, s * 1.1]], [0.018, 0.02, 0.02, 0.018], 5, 0x3a3f42);
  }
  S.box(-0.1, 0.02, 0, 0.1, 0.36, 0.2, DARK); S.box(-0.22, 0.14, 0, 0.05, 0.05, 0.05, 0x66e0ff, GLOW);
  m.root.add(solid(S));
  // An arm on each side with a grip to steer by. On the ground they fold down.
  for (const s of [1, -1]) {
    const H = new Shape(), z = 0.092 * s; H.tube([[0, 0, 0], [0.09, -0.012, z * 0.8], [0.3, -0.03, z]], [0.02, 0.018, 0.016], 6, 0x3a3f42); H.beam([0.318, -0.045, z], [0.352, 0.09, z], 0.036, BLACK); H.ball(0.354, 0.1, z, 0.022, 0.018, 0.022, 7, RED);
    m.grips.push(part(m.root, H, -0.08, -0.27, 0.17 * s));
  }
  return m;
}
