import * as THREE from 'three';
import type { Sketch } from '../../anim/modes';
import { audio } from '../../core/audio';
import { Shape } from '../../world/build/shape';
import { sign, solid } from '../art';
import { blank, part, type Model } from '../models';
import type { Drive, Vehicle } from '../vehicles';
import { Driver } from './cab';
import { Lamps, Sprung } from './craft';
import { type Feel, lag, mix, soft } from './feel';
import { glass, Hands, lamp, type P, type Rim, rim, sheet, twin } from './kit';
import type { Plan } from './transit';

const { sin, cos, abs, min, PI } = Math;
const LAMP = 1, GLOSS = 10, TAIL = 11, GLOW = 12;
const WHITE = 0xf2f3f1, BLUE = 0x1f62a8, RED = 0xc8102e, DARK = 0x2c3135, BLACK = 0x17191b, STEEL = 0xb9bec2, TYRE = 0x1c1c1e, SEAT = 0x2f5f9e, GREY = 0xc9ccca, FLOOR = 0x5a5f63, YELLOW = 0xf3c10f, AMBER = 0xff9a1f;
const L = 6, HW = 1.27, LOW = 0.44, HIGH = 0.78, WINDOW = [1.22, 2.36] as const;
const WHEEL_AT: Rim = { x: 5.44, y: 1.66, z: -0.62, r: 0.235, rake: 0.95 }, HIP = { x: 5.04, y: 1.32, z: -0.62 };
/** Doors on the right side: where they begin. Each has two leaves. */
const DOORS = [4.02, -0.78], WIDE = 1.3;
const z = (y: number) => HW - 0.05 * soft(0.9, 2.9, y) - 0.02 * soft(0.7, 0.3, y);

export function bus(): Model {
  const m = blank(), S = new Shape(), body = new THREE.Group(); m.root.add(body);
  // Sides: a panel below the windows, one above, posts between. The right one has gaps for the doors.
  const win = Array.from({ length: 7 }, (_, i): [number, number] => [-5.62 + i * 1.6, -4.12 + i * 1.6]), wall = (s: 1 | -1, x0: number, x1: number, y0: number, y1: number, h: number, code = GLOSS, o = 0) => {
    const ys = y1 - y0 > 0.5 ? [y0, y0 + 0.12, (y0 + y1) / 2, y1] : [y0, y1], G = ys.map((y) => [[x0, y, s * (z(y) + o)], [x1, y, s * (z(y) + o)]] as P[]); sheet(S, s > 0 ? G : G.map((r) => [...r].reverse()), h, code); if (!o) { const I = ys.map((y) => [[x1, y, s * (z(y) - 0.045)], [x0, y, s * (z(y) - 0.045)]] as P[]); sheet(S, s > 0 ? I : I.map((r) => [...r].reverse()), GREY); }
  };
  for (const s of [1, -1] as const) {
    const gaps = s > 0 ? DOORS.map((x) => [x, x + WIDE]) : [], spans = (a: number, b: number) => { const out: [number, number][] = []; let x = a; for (const [p, q] of [...gaps].sort((u, v) => u[0] - v[0])) { if (p > x) out.push([x, Math.min(p, b)]); x = q; } if (x < b) out.push([x, b]); return out; };
    for (const [a, b] of spans(-L, 5.86)) { // around the wheels the lower edge goes up in an arch
      const X = [a, b]; for (const w of [3.35, -3.1]) for (let k = 0; k <= 10; k++) { const x = w - cos((k / 10) * PI) * 0.6; if (x > a && x < b) X.push(x); }
      X.sort((p, q) => p - q); const low = (x: number) => { for (const w of [3.35, -3.1]) { const d = abs(x - w); if (d < 0.5999) return Math.max(0.35, 0.48 + Math.sqrt(0.36 - d * d)); } return 0.35; };
      const G = [0, 0.35, 0.7, 1].map((t) => X.map((x): P => { const y = mix(low(x), WINDOW[0], t); return [x, y, s * z(y)]; })); sheet(S, s > 0 ? G : G.map((r) => [...r].reverse()), WHITE, GLOSS); sheet(S, (s > 0 ? G.map((r) => [...r].reverse()) : G).map((r) => r.map((p): P => [p[0], p[1], p[2] - s * 0.045])), GREY);
      wall(s, a, b, 0.66, 0.88, BLUE, GLOSS, 0.004); wall(s, a, b, 0.9, 0.96, RED, GLOSS, 0.004); wall(s, a, b, WINDOW[1], 2.62, WHITE);
      let x = a; for (const [p, q] of win) { if (q <= a + 0.01 || p >= b - 0.01) continue; if (p > x) wall(s, x, p, WINDOW[0], WINDOW[1], 0x24292c); x = q; } if (x < b) wall(s, x, b, WINDOW[0], WINDOW[1], 0x24292c);
    }
    for (const [p, q] of gaps) wall(s, p, q, 2.42, 2.62, WHITE);
    for (const w of [3.35, -3.1]) { const A = [0.7, 1.24].map((v) => Array.from({ length: 11 }, (_, k): P => { const t = PI - (k / 10) * PI; return [w + cos(t) * 0.6, 0.48 + sin(t) * 0.6, s * v]; })); sheet(S, A, 0x121314, 0, true); S.quad([w - 0.6, 0.36, s * 0.7], [w + 0.6, 0.36, s * 0.7], [w + 0.6, 1.08, s * 0.7], [w - 0.6, 1.08, s * 0.7], 0x121314, 0, true); }
  }
  // Roof with round shoulders, its lining with two rows of lamps, front, back, what lies on top.
  const R: [number, number][] = [[1.222, 2.62], [1.2, 2.74], [1.13, 2.85], [0.98, 2.93], [0.5, 2.975], [0, 2.985]], prof = [...R, ...[...R].reverse().slice(1).map(([a, y]): [number, number] => [-a, y])];
  sheet(S, prof.map(([a, y]) => [-L, -5.7, 0, 5.55, 5.86].map((x): P => [x, y - 0.05 * soft(5.5, 5.9, abs(x)), a])), WHITE, GLOSS); sheet(S, [...prof].reverse().map(([a, y]) => [-L + 0.05, 0, 5.7].map((x): P => [x, y - 0.06, a * 0.97])), 0xe3e2dc);
  for (const s of [1, -1]) S.box(-0.4, 2.8, s * 0.86, 9.6, 0.03, 0.16, 0xfff6df, 8);
  { const back = prof.map(([a, y]): P => [-L, y - 0.05, a]); for (let i = 1; i < back.length; i++) S.quad([-L, 2.62, 0], back[i - 1], back[i], [-L, 2.62, 0], WHITE, GLOSS); }
  const B = (y0: number, y1: number, w0: number, w1: number, h: number, c = GLOSS, o = 0) => S.quad([-L - o, y0, -w0], [-L - o, y0, w0], [-L - o, y1, w1], [-L - o, y1, -w1], h, c);
  B(0.35, 1.5, 1.25, 1.23, WHITE); B(2.4, 2.62, 1.222, 1.222, WHITE); for (const s of [1, -1]) S.quad([-L, 1.5, s > 0 ? 1.0 : -1.23], [-L, 1.5, s > 0 ? 1.23 : -1.0], [-L, 2.4, s > 0 ? 1.222 : -1.0], [-L, 2.4, s > 0 ? 1.0 : -1.222], 0x24292c); S.quad([-L + 0.045, 0.4, 1.2], [-L + 0.045, 0.4, -1.2], [-L + 0.045, 1.5, -1.2], [-L + 0.045, 1.5, 1.2], GREY); B(0.66, 0.88, 1.25, 1.25, BLUE, GLOSS, 0.004); B(0.9, 0.96, 1.24, 1.24, RED, GLOSS, 0.004); for (let i = 0; i < 5; i++) S.box(-L - 0.012, 1.08 + i * 0.05, 0, 0.02, 0.022, 1.5, 0x6c7174);
  const front = (y: number) => 6.06 - 0.11 * soft(1.1, 2.9, y) - 0.04 * soft(0.75, 0.35, y), F = (ys: number[], h: number, zs = [1.262, 1.2, 1.02, 0.6, 0, -0.6, -1.02, -1.2, -1.262]) => sheet(S, ys.map((y) => zs.map((q): P => [front(y) - 0.2 * soft(1.0, 1.27, abs(q)), y, q * (z(y) / HW)])), h, GLOSS);
  F([0.35, 0.7, 1.13], WHITE); F([2.42, 2.62, 2.8, 2.92], 0x1a1d20); F([0.66, 0.88], BLUE); { const zs = [1.262, 1.2, 1.02, 0.6, 0, -0.6, -1.02, -1.2, -1.262]; sheet(S, [0.665, 0.875].map((y) => zs.map((q): P => [front(y) - 0.2 * soft(1.0, 1.27, abs(q)) + 0.005, y, q])), BLUE, GLOSS); }
  for (const s of [1, -1]) { twin(S, [[[5.86, WINDOW[0] - 0.09, 1.25], [front(1.13) - 0.2, WINDOW[0] - 0.09, 1.25]], [[5.86, 2.42, 1.222], [front(2.42) - 0.2, 2.42, 1.222]]], 0x24292c); void s; }
  for (const s of [1, -1]) { S.tube([[6.02, 0.72, s * 0.86], [6.075, 0.72, s * 0.86]], [0.13, 0.12], 16, STEEL, GLOSS); S.disc(6.078, 0.72, s * 0.86, 0.105, 16, 0xfff5dc, LAMP); S.box(5.995, 0.72, s * 1.08, 0.06, 0.12, 0.12, 0xb8651a, GLOSS); S.box(-L - 0.012, 0.96, s * 1.08, 0.03, 0.3, 0.15, 0xa01818, TAIL); S.box(-L - 0.012, 1.24, s * 1.08, 0.03, 0.14, 0.15, 0xb8651a, GLOSS); S.tube([[5.95, 2.5, s * 1.2], [6.18, 2.42, s * 1.36], [6.2, 2.2, s * 1.4]], [0.018, 0.016, 0.014], 6, BLACK); S.box(6.17, 2.02, s * 1.4, 0.07, 0.4, 0.2, BLACK); S.box(6.13, 2.02, s * 1.4, 0.012, 0.35, 0.165, 0xb9c8cf, GLOSS); }
  S.box(6.06, 0.44, 0, 0.12, 0.18, 2.3, 0x3a4045); S.box(-L - 0.05, 0.44, 0, 0.12, 0.18, 2.36, 0x3a4045); S.box(-1.5, 3.05, 0, 3.4, 0.2, 1.7, 0xe5e6e3); S.box(2.6, 3.02, 0, 0.9, 0.12, 0.9, 0xd8dad6); S.quad([-L, 0.34, -1.2], [6, 0.34, -1.2], [6, 0.34, 1.2], [-L, 0.34, 1.2], 0x101112);
  // Floor: low in front, two steps up behind the second door; seats, poles, the driver's box.
  S.box(1.9, LOW - 0.03, 0, 7.8, 0.05, 2.42, FLOOR); S.box(-4.0, HIGH - 0.03, 0, 4.0, 0.05, 2.42, FLOOR); S.box(-2.02, (LOW + HIGH) / 2, 0, 0.04, HIGH - LOW, 2.42, YELLOW); S.box(5.0, HIGH, -0.62, 1.9, 0.06, 1.16, FLOOR); S.box(4.06, 0.62, -0.62, 0.05, 0.34, 1.16, GREY); S.quad([4.05, LOW, -0.04], [5.95, LOW, -0.04], [5.95, HIGH + 0.02, -0.04], [4.05, HIGH + 0.02, -0.04], GREY);
  for (const w of [3.35, -3.1]) for (const s of [1, -1]) S.box(w, 0.8, s * 0.96, 1.26, 0.62, 0.52, GREY);
  const seat = (x: number, y: number, q: number, d = 1) => { S.box(x, y + 0.42, q, 0.42, 0.06, 0.44, SEAT); S.quad([x - 0.2 * d, y + 0.44, q + 0.21], [x - 0.2 * d, y + 0.44, q - 0.21], [x - 0.29 * d, y + 1.0, q - 0.2], [x - 0.29 * d, y + 1.0, q + 0.2], SEAT, 0, true); S.quad([x - 0.245 * d, y + 0.44, q + 0.22], [x - 0.245 * d, y + 0.44, q - 0.22], [x - 0.335 * d, y + 1.02, q - 0.21], [x - 0.335 * d, y + 1.02, q + 0.21], GREY, 0, true); S.box(x, y + 0.2, q, 0.05, 0.4, 0.05, DARK); };
  for (const x of [1.6, 0.8, -0.2, -1.0]) for (const q of [-0.94, -0.48]) seat(x, LOW, q); for (const q of [0.94, 0.48]) { seat(1.9, LOW, q); seat(1.1, LOW, q); }
  for (const x of [-2.5, -3.3, -4.1, -4.9]) for (const q of [-0.94, -0.48, 0.94, 0.48]) seat(x, HIGH, q); for (const q of [-0.94, -0.47, 0, 0.47, 0.94]) seat(-5.6, HIGH, q);
  for (const [x, q] of [[3.9, 0.45], [2.55, 0.3], [2.55, -0.3], [0.45, 0.35], [0.45, -0.25], [-0.85, 0.35], [-1.9, 0.3], [-1.9, -0.3], [-3.6, 0.28], [-3.6, -0.28]]) S.tube([[x, x < -2 ? HIGH : LOW, q], [x, 2.9, q]], [0.017, 0.017], 7, YELLOW, GLOSS);
  for (const q of [0.52, -0.52]) S.tube([[3.8, 2.42, q], [-5.4, 2.42, q]], [0.015, 0.015], 6, STEEL, GLOSS);
  // Where the driver sits: chair on a post, dashboard, screen behind, fare box.
  S.box(HIP.x + 0.03, HIP.y - 0.14, HIP.z, 0.48, 0.1, 0.5, DARK); S.box(HIP.x - 0.24, HIP.y + 0.2, HIP.z, 0.1, 0.66, 0.46, DARK); S.box(HIP.x - 0.26, HIP.y + 0.64, HIP.z, 0.08, 0.2, 0.26, DARK); S.tube([[HIP.x, HIGH, HIP.z], [HIP.x, HIP.y - 0.18, HIP.z]], [0.09, 0.06], 8, BLACK);
  sheet(S, [-0.04, -0.3, -0.62, -0.94, -1.18].map((q) => [[5.62, HIGH, q], [5.6, 1.16, q], [5.56, 1.34, q], [5.68, 1.46, q], [5.96, 1.42, q]] as P[]).map((r) => [...r].reverse()), DARK); S.box(5.93, 1.1, 0.55, 0.1, 0.62, 1.2, 0x3a4045); S.quad([5.66, 1.452, -0.38], [5.66, 1.452, -0.86], [5.6, 1.375, -0.86], [5.6, 1.375, -0.38], BLACK); for (const q of [-0.5, -0.62, -0.74]) S.disc(5.605, 1.408, q, 0.036, 12, 0xf5f4ee, 0, -1);
  S.tube([[WHEEL_AT.x + 0.015, WHEEL_AT.y - 0.025, WHEEL_AT.z], [5.62, 1.38, WHEEL_AT.z]], [0.03, 0.05], 8, DARK); S.box(5.36, 1.02, 0.1, 0.24, 1.14, 0.22, 0x5b6166); S.box(5.36, 1.62, 0.1, 0.2, 0.06, 0.18, 0x2f3438); S.box(5.25, 1.55, 0.1, 0.012, 0.06, 0.13, 0x66e0ff, GLOW);
  for (const [q, w] of [[-0.72, 0.1], [-0.52, 0.09]]) S.box(5.56, HIGH + 0.1, q, 0.02, 0.13, w, BLACK);
  body.add(solid(S));
  body.add(glass((G) => {
    const W = [1.14, 1.75, 2.41]; sheet(G, W.map((y) => [1.24, 1.02, 0.6, 0, -0.6, -1.02, -1.24].map((q): P => [front(y) - 0.2 * soft(1.0, 1.27, abs(q)) - 0.012, y, q * (z(y) / HW)])), 0xffffff);
    for (const s of [1, -1] as const) for (const [p, q] of win) { if (s > 0 && DOORS.some((d) => q > d + 0.2 && p < d + WIDE - 0.2)) continue; const g = [WINDOW[0], WINDOW[1]].map((y) => [[p, y, s * (z(y) - 0.012)], [q, y, s * (z(y) - 0.012)]] as P[]); sheet(G, s > 0 ? g : g.map((r) => [...r].reverse()), 0xffffff); }
    G.quad([-L - 0.002, 1.5, -1], [-L - 0.002, 1.5, 1], [-L - 0.002, 2.4, 1], [-L - 0.002, 2.4, -1], 0xffffff); G.quad([4.06, 1.3, -1.18], [4.06, 1.3, -0.08], [4.06, 2.3, -0.08], [4.06, 2.3, -1.18], 0xffffff);
  }));
  { const q = sign('151  LAKEFRONT', 1.9, 0.27, '#ffb52e', '#101214', 1.3); q.position.set(front(2.68) + 0.006, 2.68, 0); body.add(q); } for (const s of [1, -1]) { const q = sign('151', 0.6, 0.2, '#ffb52e', '#101214', 1.3); q.position.set(3.2, 2.5, s * (z(2.5) + 0.006)); q.rotation.y = s > 0 ? -PI / 2 : PI / 2; body.add(q); }
  // Two leaves a door. They swing out a little and slide apart.
  const leaves = DOORS.map((x) => [0, 1].map((k) => {
    const D = new Shape(), w = WIDE / 2 - 0.012, y0 = 0.4, y1 = 2.4, b = 0.055, q = (a0: number, a1: number, c0: number, c1: number, h: number) => { for (const d of [1, -1]) { const o = d > 0 ? 0.012 : -0.022, p = [[a0, c0, z(c0) + o], [a1, c0, z(c0) + o], [a1, c1, z(c1) + o], [a0, c1, z(c1) + o]]; if (d < 0) p.reverse(); D.quad(p[0], p[1], p[2], p[3], h, GLOSS); } };
    q(0, b, y0, y1, 0x33393d); q(w - b, w, y0, y1, 0x33393d); q(b, w - b, y0, y0 + 0.09, 0x33393d); q(b, w - b, y1 - 0.09, y1, 0x33393d); q(b, w - b, 1.24, 1.3, 0x33393d); D.tube([[k ? b + 0.03 : w - b - 0.03, 1.0, z(1) - 0.05], [k ? b + 0.03 : w - b - 0.03, 1.6, z(1.6) - 0.05]], [0.012, 0.012], 6, YELLOW, GLOSS);
    const g = new THREE.Group(); g.position.set(x + 0.006 + k * (WIDE / 2), 0, 0); g.add(solid(D), glass((G) => G.quad([b, y0 + 0.09, z(0.5)], [w - b, y0 + 0.09, z(0.5)], [w - b, y1 - 0.09, z(2.3)], [b, y1 - 0.09, z(2.3)], 0xffffff))); body.add(g); return g;
  }));
  const helm = rim(body, WHEEL_AT, BLACK, 0.014, (W) => { for (const a of [PI / 2, PI / 2 + 2.1, PI / 2 - 2.1]) W.beam([0, 0, 0], [0, sin(a) * 0.23, cos(a) * 0.23], 0.02, 0x3a3f42); W.tube([[0.02, 0, 0], [-0.018, 0, 0]], [0.05, 0.045], 12, BLACK, GLOSS); });
  const lamps = new Lamps({
    brake: lamp(body, (Q) => { for (const s of [1, -1]) Q.box(-L - 0.016, 0.96, s * 1.08, 0.03, 0.31, 0.155, 0xff2418, GLOW); Q.box(-L - 0.012, 2.52, 0, 0.03, 0.05, 0.4, 0xff2418, GLOW); }), back: lamp(body, (Q) => { for (const s of [1, -1]) Q.box(-L - 0.012, 0.74, s * 1.08, 0.03, 0.09, 0.15, 0xfff8e8, GLOW); }),
    left: lamp(body, (Q) => { Q.box(5.998, 0.72, -1.08, 0.065, 0.125, 0.125, AMBER, GLOW); Q.box(-L - 0.016, 1.24, -1.08, 0.03, 0.145, 0.155, AMBER, GLOW); }), right: lamp(body, (Q) => { Q.box(5.998, 0.72, 1.08, 0.065, 0.125, 0.125, AMBER, GLOW); Q.box(-L - 0.016, 1.24, 1.08, 0.03, 0.145, 0.155, AMBER, GLOW); }),
  });
  for (const q of [1.08, -1.08]) for (const x of [3.35, -3.1]) { const W = new Shape(); W.wheel(0, 0, 0, 0.48, 0.3, 24, TYRE, 0x55595c); for (const d of [1, -1]) { W.tube([[0, 0, d * 0.15], [0, 0, d * 0.175]], [0.28, 0.25], 18, 0xc2c7ca, GLOSS); W.tube([[0, 0, d * 0.16], [0, 0, d * 0.205]], [0.11, 0.1], 12, 0x8a8f92, GLOSS); for (let i = 0; i < 8; i++) { const a = (i / 8) * PI * 2; W.box(cos(a) * 0.19, sin(a) * 0.19, d * 0.178, 0.035, 0.035, 0.02, DARK); } } const p = new THREE.Group(); p.position.set(x, 0.48, q); m.root.add(p); if (x > 0) m.steer.push(p); m.wheels.push({ o: part(p, W), r: 0.48 }); }
  new Bus(m, { body, leaves, helm }, lamps);
  return m;
}

/** In by the front door, up the step, around the fare box and into the driver's seat. */
const IN: Plan = {
  time: 0.78, beside: [4.67, 1.72, 1.2], land: [4.67, 1.7, -1.1, [4.75, 1.62]], only: 0,
  hip: { a: 0.04, b: 0.95, via: [[4.67, 1.3, 1.1], [4.72, 1.42, 0.5], [4.86, 1.45, -0.2]] }, near: { a: 0.28, b: 0.98, via: [[4.75, 0.72, 1.2], [4.85, 0.98, 0.25]] }, far: { a: 0.04, b: 0.72, via: [[4.7, 0.62, 1.2], [4.9, 0.9, 0.4]] },
  hold: { a: 0.5, b: 0.98 }, reach: { a: 0.45, b: 0.92 }, bow: [[0.2, 0.2, 0.06, 1.35], [0.6, 0.16, 0, 0.9], [0.85, 0.12, 0, 0.2], [1, 0, 0, 0]],
};

export class Bus extends Driver {
  plan = IN; gaze = -0.12; brow = [0.155, 0.195] as const; hop = null; half: [number, number] = [6.1, 1.3]; pipe = [-6.08, 0.5, -0.95] as const;
  private k = 0; private want = 0; private knee = 0; private hit = 0;
  constructor(m: Model, private o: { body: THREE.Object3D; leaves: THREE.Object3D[][]; helm: THREE.Object3D }, lamps: Lamps) { super(m, new Hands(WHEEL_AT, [0.3, PI - 0.3], 1.25, 0.2), new Sprung(o.body, { dive: 0.0042, lean: 0.0085, hz: 1.05, firm: 0.32, room: 0.09, cy: 0.6 }), lamps); }
  doorway(_side: 1 | -1, open: boolean) { const w = open ? 1 : 0; if (w !== this.want) { this.want = w; audio.hiss(2600, 0.6, 0.14, 0.35, 0, 0.02, 'bandpass', 1400); } }
  move(f: Feel, dt: number, _V: Vehicle, _q: Drive) {
    const { o } = this;
    this.springs.update(f, dt); this.lamps.update(f, dt); this.slip = this.slides(f) * 0.7;
    this.k += (this.want - this.k) * lag(dt, 0.09); this.knee += (this.want - this.knee) * lag(dt, 0.2); // it kneels to let people in
    o.body.position.y -= 0.055 * this.knee; o.body.rotation.x += 0.028 * this.knee;
    if (f.live) o.body.position.y += 0.0014 * sin(f.t * 62) * (1 - soft(0, 3, abs(f.v)));
    const e = soft(0, 1, this.k); o.leaves[0].forEach((l, i) => { l.position.z = 0.075 * soft(0, 0.3, this.k); l.position.x = DOORS[0] + 0.006 + i * (WIDE / 2) + (i ? 0.6 : -0.6) * e; });
    this.hands.update(this.helm(f.steer, 3.0, 0.16), dt, 7.5); o.helm.rotation.x = -this.hands.turn;
    this.frame.take(this.model.root).inner(o.body);
  }
  sit(f: Feel, s: Sketch, dt: number) {
    const p = this.drives(f, s, dt, HIP.x, HIP.y, HIP.z, HIGH + 0.03, 5.47, { lean: 0.02, knees: 0.1, apart: 0.11 });
    this.hit += ((f.horn < 0.5 ? 1 : 0) - this.hit) * lag(dt, 0.05); this.hands.off[0] = this.hit;
    if (this.hit > 0.01) { const h = p.hands[0], k = this.hit; h[0] = mix(h[0], WHEEL_AT.x - 0.03, k); h[1] = mix(h[1], WHEEL_AT.y + 0.045, k); h[2] = mix(h[2], WHEEL_AT.z + 0.01, k); p.grip[0] = mix(p.grip[0], 0.4, k); }
    void min;
  }
}
