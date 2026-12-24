import * as THREE from 'three';
import type { Sketch } from '../../anim/modes';
import { audio } from '../../core/audio';
import { Shape } from '../../world/build/shape';
import { DISPLAY, paint, panel, sign, solid } from '../art';
import { blank, part, type Model } from '../models';
import type { Drive, Vehicle } from '../vehicles';
import { Craft, EYES, Lamps, Sprung } from './craft';
import { clamp, type Feel, lag, mix, soft, Spring } from './feel';
import { Door, flip, glass, Hands, lamp, type P, type Rim, rim, sheet, twin } from './kit';
import type { Plan } from './transit';

const { sin, cos, abs, max, min, exp, PI } = Math;
const LAMP = 1, LIT = 8, GLOSS = 10, TAIL = 11, GLOW = 12;
const Y = 0xf6b81a, CHROME = 0xc6cbce, DARK = 0x2c3135, BLACK = 0x17191b, VINYL = 0x7d2f2a, TRIM = 0xd8cfb8, TYRE = 0x1c1c1e, AMBER = 0xff9a1f;
/** Axles, wheels and how wide the car is; hinges of the front doors. */
const AXLE = 1.55, WHEEL = 0.34, ARCH = 0.415, SILL = 0.27, HINGE = { x: 0.93, z: 0.9 }, B_POST = -0.3;
const WHEEL_AT: Rim = { x: 0.36, y: 0.945, z: -0.38, r: 0.2, rake: 0.6 }, HIP = { x: -0.135, y: 0.685, z: -0.38 };

/** Height of the upper edge of the sides, and how far out the metal is at a height. */
const belt = (x: number) => (x > 1 ? 0.98 - 0.09 * soft(1, 2.4, x) : x < -1.6 ? 0.98 - 0.1 * soft(-1.6, -2.45, x) : 0.98);
const out = (x: number, y: number) => { const t = (y - SILL) / 0.71, b = 0.872 + 0.06 * sin(clamp(t * 1.15 + 0.12, 0, 1) * PI) ** 0.8 - 0.03 * max(0, t - 0.8) / 0.2; return b + 0.034 * soft(1, 0.55, y) * (exp(-(((x - AXLE) / 0.5) ** 2)) + exp(-(((x + AXLE) / 0.5) ** 2))) - 0.05 * soft(2.2, 2.42, abs(x)); };
const low = (x: number) => { const d = min(abs(x - AXLE), abs(x + AXLE)); return d < ARCH ? WHEEL + Math.sqrt(ARCH * ARCH - d * d) : SILL; };
/** A piece of the side from x0 to x1. */
function side(x0: number, x1: number): P[][] {
  const X: number[] = []; for (let x = x0; x < x1 - 1e-6; x += 0.12) X.push(x); X.push(x1);
  for (const a of [AXLE, -AXLE]) for (let k = 0; k <= 10; k++) { const x = a - cos((k / 10) * PI) * (ARCH - 1e-4); if (x > x0 && x < x1) X.push(x); if (k % 10 === 0) { const e = a - cos((k / 10) * PI) * (ARCH + 1e-4); if (e > x0 && e < x1) X.push(e); } }
  X.sort((a, b) => a - b);
  return [0, 0.14, 0.3, 0.5, 0.7, 0.86, 0.96, 1].map((t) => X.map((x) => { const y = mix(low(x), belt(x), t); return [x, y, out(x, y) - (t === 1 ? 0.012 : 0)]; }));
}
/** A point of the windows at the side: t from the belt (0) to the edge of the roof (1). */
const pane = (x: number, t: number, o = 0): P => [x, mix(0.985, 1.585, t), mix(0.842, 0.668, t) + o];
const FRONT = (t: number) => mix(1.03, 0.52, t), REAR = (t: number) => mix(-1.64, -1.17, t);

/** Squares along the side, as on every cab of that make. */
function squares(S: Shape, x0: number, x1: number, s: 1 | -1) { const w = 0.1; for (let i = Math.round(x0 / w); i < Math.round(x1 / w); i++) for (let r = 0; r < 2; r++) { const a = max(x0, i * w), b = min(x1, (i + 1) * w), y0 = 0.79 + r * 0.055, y1 = y0 + 0.055, q = (x: number, y: number): P => [x, y, s * (out(x, y) + 0.004)], p = [q(a, y0), q(b, y0), q(b, y1), q(a, y1)]; if (s < 0) p.reverse(); S.quad(p[0], p[1], p[2], p[3], (i + r) & 1 ? 0xf7f5ee : 0x16181a); } }

export function cab(): Model {
  const m = blank(), S = new Shape(), body = new THREE.Group(); m.root.add(body);
  // ---- metal ----
  for (const [a, b] of [[-2.42, B_POST - 0.004], [HINGE.x + 0.004, 2.36]]) { twin(S, side(a, b), Y, GLOSS); for (const s of [1, -1] as const) squares(S, a < 0 ? -2.3 : HINGE.x, a < 0 ? B_POST : 2.2, s); }
  // Bonnet between two round fenders, and the boot. The corners go round to the nose and the tail.
  const Z = [0.868, 0.82, 0.76, 0.69, 0.635, 0.6, 0.45, 0.22, 0, -0.22, -0.45, -0.6, -0.635, -0.69, -0.76, -0.82, -0.868], crown = (z: number, k: number) => { const a = abs(z); return a > 0.63 ? 0.03 * sin(((0.87 - a) / 0.24) * PI) * k : (0.028 + 0.05 * (1 - (a / 0.63) ** 2)) * k; };
  const nose = (z: number) => 2.485 - 0.115 * (abs(z) / 0.87) ** 4, tail = (z: number) => -2.5 + 0.08 * (abs(z) / 0.87) ** 4;
  sheet(S, Z.map((z) => [1.03, 1.2, 1.5, 1.8, 2.1, 2.3].map((x): P => [x, belt(x) + crown(z, 1), z]).concat([[nose(z) - 0.05, belt(2.4) - 0.012 + crown(z, 0.75), z], [nose(z) - 0.008, belt(2.4) - 0.045 + crown(z, 0.4), z]])), Y, GLOSS);
  sheet(S, Z.map((z) => [[tail(z) + 0.012, belt(-2.45) - 0.045 + crown(z, 0.4), z], [tail(z) + 0.06, belt(-2.45) - 0.012 + crown(z, 0.75), z], ...[-2.3, -2.1, -1.9, -1.72, -1.6].map((x): P => [x, belt(x) + crown(z, 1), z])]), Y, GLOSS);
  const face = (f: (z: number) => number, dir: 1 | -1) => [0.36, 0.45, 0.58, 0.7, 0.79, 0.845].map((y, i) => [...Z].map((z) => (dir > 0 ? z : -z)).map((z): P => [f(z) - dir * (0.03 * (i === 0 ? 1 : 0) + 0.008 * (i === 5 ? 1 : 0)), i === 5 ? belt(dir * 2.4) - 0.045 + crown(z, 0.4) : y, z]));
  sheet(S, face(nose, 1), Y, GLOSS); sheet(S, face(tail, -1), Y, GLOSS);
  for (const [x, f] of [[2.36, nose], [-2.42, tail]] as const) for (const s of [1, -1]) { const G = [0.27, 0.36, 0.45, 0.58, 0.7, 0.79, 0.845].map((y) => [[x, y, s * (out(x, y) - 0.004)], [f(0.868), y, s * 0.868]]); sheet(S, (s > 0) === (x > 0) ? G : G.map((r) => [...r].reverse()), Y, GLOSS); }
  // Roof, its lining, pillars, drip rail.
  const RZ = [0.668, 0.63, 0.52, 0.34, 0.12, -0.12, -0.34, -0.52, -0.63, -0.668], RX = [-1.21, -1.1, -0.8, -0.35, 0.1, 0.42, 0.55], top = (x: number, z: number) => 1.585 + (0.078 * (1 - (abs(z) / 0.668) ** 2.6)) * (0.55 + 0.45 * soft(0.56, 0.3, x) * soft(-1.22, -0.95, x)), edge = (x: number, z: number) => x + (x > 0.5 ? 0.05 : x < -1.2 ? -0.05 : 0) * (1 - (z / 0.668) ** 2);
  sheet(S, RZ.map((z) => RX.map((x): P => [edge(x, z), top(x, z), z])), Y, GLOSS); sheet(S, [...RZ].reverse().map((z) => RX.map((x): P => [edge(x, z), top(x, z) - 0.022, z * 0.985])), TRIM);
  const C: [((t: number) => number), ((t: number) => number), number, number][] = [[(t) => FRONT(t) - 0.055, FRONT, 0, 1], [() => B_POST - 0.085, () => B_POST + 0.004, 0, 1], [REAR, (t) => mix(-1.3, -0.98, t), 0, 1], [(t) => mix(-1.3, -0.98, t), () => B_POST, 0.93, 1], [(t) => mix(-1.3, -0.98, t), () => B_POST, 0, 0.05], [() => B_POST, FRONT, 0.965, 1]];
  for (const [a, b, t0, t1] of C) { const n = 4, G = Array.from({ length: n + 1 }, (_, i) => { const t = mix(t0, t1, i / n); return [pane(a(t), t), pane(b(t), t)]; }), I = G.map((r) => [...r].reverse().map((p): P => [p[0], p[1], p[2] - 0.03])); twin(S, G, Y, GLOSS); twin(S, I, TRIM); }
  for (const s of [1, -1]) { S.tube([[-1.2, 1.588, s * 0.672], [-0.4, 1.594, s * 0.676], [0.5, 1.588, s * 0.672]], [0.012, 0.012, 0.012], 5, CHROME, GLOSS); S.tube([[1.03, 1.0, s * 0.842], [0.525, 1.588, s * 0.67]], [0.016, 0.014], 5, Y, GLOSS); S.tube([[-1.64, 1.0, s * 0.842], [-1.18, 1.588, s * 0.67]], [0.016, 0.014], 5, Y, GLOSS); }
  S.tube([[1.03, 0.995, 0.83], [1.1, 1.03, 0.4], [1.12, 1.045, 0], [1.1, 1.03, -0.4], [1.03, 0.995, -0.83]], Array(5).fill(0.016), 5, CHROME, GLOSS); S.tube([[-1.64, 0.995, 0.83], [-1.7, 1.03, 0.4], [-1.72, 1.045, 0], [-1.7, 1.03, -0.4], [-1.64, 0.995, -0.83]], Array(5).fill(0.016), 5, CHROME, GLOSS);
  // Underside, arches, grille, lamps, bumpers.
  S.quad([-2.3, 0.26, -0.86], [2.3, 0.26, -0.86], [2.3, 0.26, 0.86], [-2.3, 0.26, 0.86], 0x101112);
  for (const a of [AXLE, -AXLE]) { twin(S, [0.55, 0.93].map((z) => Array.from({ length: 11 }, (_, k): P => { const t = PI - (k / 10) * PI; return [a + cos(t) * ARCH, WHEEL + sin(t) * ARCH, z]; })).reverse(), 0x0d0e0f, 0, true); twin(S, [[[a - ARCH, 0.26, 0.55], [a + ARCH, 0.26, 0.55]], [[a - ARCH, 0.76, 0.55], [a + ARCH, 0.76, 0.55]]], 0x0d0e0f); }
  S.box(2.47, 0.66, 0, 0.05, 0.2, 0.62, 0x24282b); for (let i = 0; i < 5; i++) S.box(2.5, 0.585 + i * 0.038, 0, 0.022, 0.011, 0.62, CHROME, GLOSS); for (let i = 0; i < 9; i++) S.box(2.497, 0.66, -0.28 + i * 0.07, 0.018, 0.18, 0.009, CHROME, GLOSS); S.tube([[2.5, 0.555, 0.32], [2.5, 0.765, 0.32], [2.5, 0.765, -0.32], [2.5, 0.555, -0.32], [2.5, 0.555, 0.32]], Array(5).fill(0.012), 5, CHROME, GLOSS, false);
  for (const s of [1, -1]) for (const z of [0.44, 0.665]) { const x = nose(z) + 0.004; S.tube([[x - 0.02, 0.665, s * z], [x + 0.022, 0.665, s * z]], [0.098, 0.092], 16, CHROME, GLOSS); S.disc(x + 0.0235, 0.665, s * z, 0.079, 16, 0xfff5dc, LAMP); }
  for (const s of [1, -1]) { S.box(nose(0.7) + 0.012, 0.51, s * 0.7, 0.02, 0.05, 0.11, 0xb8651a, GLOSS); S.box(tail(0.74) - 0.006, 0.7, s * 0.74, 0.03, 0.15, 0.1, 0xa01818, TAIL); S.box(tail(0.74) - 0.006, 0.585, s * 0.74, 0.03, 0.05, 0.1, 0xb8651a, GLOSS); S.box(tail(0.74) - 0.006, 0.8, s * 0.74, 0.03, 0.03, 0.1, 0xe9ecef); }
  for (const x of [2.6, -2.62]) { const q = Math.sign(x); S.tube([[x - q * 0.3, 0.43, 0.955], [x - q * 0.1, 0.43, 0.9], [x, 0.43, 0.62], [x + q * 0.02, 0.43, 0], [x, 0.43, -0.62], [x - q * 0.1, 0.43, -0.9], [x - q * 0.3, 0.43, -0.955]], Array(7).fill([0.028, 0.062]) as [number, number][], 8, CHROME, GLOSS); for (const z of [0.36, -0.36]) S.tube([[x + q * 0.012, 0.35, z], [x + q * 0.035, 0.43, z], [x + q * 0.012, 0.52, z]], [0.03, 0.036, 0.03], 7, CHROME, GLOSS); }
  S.box(tail(0) - 0.012, 0.62, 0, 0.012, 0.13, 0.26, 0xf0efe8); S.tube([[-2.3, 0.3, 0.52], [-2.58, 0.29, 0.52]], [0.026, 0.026], 8, 0x6c7174);
  S.box(-0.3, 1.735, 0, 0.2, 0.14, 0.6, 0xfff2cf, LIT); S.box(-0.3, 1.664, 0, 0.28, 0.03, 0.66, DARK);
  // ---- inside ----
  const seat = (x: number, w: number, z: number) => { S.box(x, 0.45, z, 0.56, 0.16, w, 0x5c211d); sheet(S, [w / 2, w / 2 - 0.05, 0, 0.05 - w / 2, -w / 2].map((v) => [-0.29, -0.22, 0, 0.22, 0.29].map((u): P => [x + u, 0.6 - 0.05 * (abs(u) / 0.29) ** 4 - 0.05 * (abs(v) / (w / 2)) ** 6, z + v])), VINYL, GLOSS); const G = [w / 2, w / 2 - 0.05, 0, 0.05 - w / 2, -w / 2].map((v) => [0.52, 0.62, 0.84, 1.04, 1.11].map((y): P => [x - 0.2 - 0.09 * (y - 0.52) / 0.59 - 0.05 * (abs(v) / (w / 2)) ** 6 - 0.05 * soft(1.03, 1.11, y), y, z - v])); sheet(S, G, VINYL, GLOSS); sheet(S, G.map((r) => [...r].reverse().map((p): P => [p[0] - 0.11 + 0.1 * soft(1.03, 1.11, p[1]), p[1], p[2]])), 0x5c211d); };
  seat(-0.1, 1.5, 0); seat(-0.98, 1.5, 0);
  S.box(-0.2, 0.3, 0, 2.5, 0.05, 1.68, 0x33302c); S.box(0.2, 0.36, 0, 1.5, 0.09, 0.26, 0x33302c);
  twin(S, [[[B_POST - 0.05, 0.3, 0.83], [-1.35, 0.3, 0.83]], [[B_POST - 0.05, 0.99, 0.82], [-1.35, 0.99, 0.82]]], VINYL); // beside the back seat
  { const D = (z: number) => [[0.985, 0.36, z], [0.8, 0.62, z], [0.66, 0.74, z], [0.62, 0.84, z], [0.64, 0.93, z], [0.72, 0.975, z], [1.06, 1.0, z]] as P[]; sheet(S, [0.8, 0.4, 0, -0.4, -0.8].map(D).map((r) => [...r].reverse()).reverse(), DARK); } // dashboard
  S.tube([[0.655, 0.955, -0.55], [0.655, 0.98, -0.38], [0.655, 0.955, -0.21]], [0.03, 0.05, 0.03], 8, DARK); S.box(0.632, 0.895, -0.38, 0.012, 0.075, 0.3, BLACK); for (const z of [-0.46, -0.38, -0.3]) S.disc(0.625, 0.897, z, 0.031, 12, 0xf5f4ee, 0, -1); S.box(0.62, 0.88, 0.02, 0.05, 0.11, 0.2, 0x3a3f42); S.box(0.594, 0.9, 0.02, 0.004, 0.035, 0.12, 0xff4a30, GLOW); S.box(0.625, 0.86, 0.45, 0.012, 0.1, 0.4, 0x4a4f53); S.tube([[0.63, 0.88, 0.25], [0.63, 0.88, 0.28]], [0.012, 0.012], 6, CHROME);
  S.tube([[WHEEL_AT.x + 0.02, WHEEL_AT.y - 0.02, WHEEL_AT.z], [0.74, 0.7, WHEEL_AT.z]], [0.022, 0.03], 8, DARK); S.tube([[0.44, 0.9, -0.35], [0.4, 0.955, -0.12]], [0.007, 0.006], 5, CHROME); S.ball(0.4, 0.957, -0.11, 0.016, 0.016, 0.016, 7, BLACK);
  S.tube([[0.63, 1.53, 0], [0.6, 1.47, 0]], [0.007, 0.007], 5, CHROME); S.box(0.592, 1.452, 0, 0.018, 0.055, 0.2, BLACK); S.box(0.581, 1.452, 0, 0.004, 0.044, 0.185, 0xb9c8cf, GLOSS);
  for (const [z, w] of [[-0.47, 0.07], [-0.33, 0.1]]) S.box(0.79, 0.4, z, 0.02, 0.09, w, BLACK); // pedals
  body.add(solid(S));
  // ---- windows ----
  const bow = (x0: number, x1: number, k: number) => [0, 0.25, 0.5, 0.75, 1].map((v) => { const z = mix(0.832, -0.832, v); return [0.02, 0.5, 0.98].map((t): P => { const q = 1 - (z / 0.832) ** 2; return [mix(x0, x1, t) + k * q * (1 - 0.35 * t), mix(1.0, 1.588, t) + 0.045 * q * (1 - t) + 0.03 * q * t, z * mix(1, 0.8, t)]; }); });
  body.add(glass((G) => { sheet(G, bow(1.035, 0.525, 0.075), 0xffffff); sheet(G, bow(-1.645, -1.175, -0.065), 0xffffff); twin(G, [[pane(-1.28, 0.05), pane(B_POST - 0.08, 0.05)], [pane(-0.985, 0.94), pane(B_POST - 0.08, 0.94)]], 0xffffff); }));
  for (const s of [1, -1]) { const q = sign('TAXI', 0.52, 0.12, '#16181a', '#fff2cf', 0.9); q.position.set(-0.3 + s * 0.102, 1.735, 0); q.rotation.y = s > 0 ? 0 : PI; body.add(q); }
  const words = paint(512, 128, (c, w, h) => { c.fillStyle = '#16181a'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `800 74px ${DISPLAY}`; c.fillText('CITY CAB CO.', w / 2, h * 0.32, w * 0.96); c.font = `700 40px ${DISPLAY}`; c.fillText('606  \u00b7  OFF DUTY', w / 2, h * 0.78, w * 0.9); });
  for (const s of [1, -1]) { const q = panel(words, 0.66, 0.165); q.position.set(-0.8, 0.62, s * (out(-0.8, 0.62) + 0.006)); q.rotation.y = s > 0 ? -PI / 2 : PI / 2; body.add(q); }
  // ---- doors: made where they are when shut, hung on their hinges ----
  const doors = ([1, -1] as const).map((s) => {
    const D = new Shape(), X = HINGE.x - 0.004, own = (G: P[][]) => (s > 0 ? G : flip(G)); sheet(D, own(side(B_POST + 0.004, X)), Y, GLOSS); squares(D, B_POST + 0.004, X, s);
    const a = (t: number) => FRONT(t) - 0.06, b = () => B_POST + 0.008, bits: [((t: number) => number), ((t: number) => number), number, number][] = [[(t) => a(t) - 0.035, a, 0, 0.96], [b, () => B_POST + 0.045, 0, 0.96], [b, a, 0.91, 0.96], [b, a, 0, 0.04]];
    for (const [p, q, t0, t1] of bits) { const G = [t0, (t0 + t1) / 2, t1].map((t) => [pane(p(t), t, 0.003), pane(q(t), t, 0.003)]); sheet(D, own(G), Y, GLOSS); sheet(D, own(G.map((r) => [...r].reverse().map((v): P => [v[0], v[1], v[2] - 0.028]))), Y, GLOSS); }
    const inner = (x: number, y: number): P => [x, y, out(x, y) - 0.075]; sheet(D, own([0.3, 0.5, 0.75, 0.97].map((y) => [X - 0.01, 0.3, B_POST + 0.01].map((x) => inner(x, y)))), VINYL); D.quad(...(own([[inner(X - 0.01, 0.97), inner(B_POST + 0.01, 0.97)], [[X - 0.01, 0.985, out(X, 0.97) - 0.01], [B_POST + 0.01, 0.985, out(B_POST, 0.97) - 0.01]]]).flatMap((r, i) => (i ? [...r].reverse() : r)) as [P, P, P, P]), VINYL, 0, true);
    sheet(D, own([[[B_POST + 0.004, SILL, out(B_POST, SILL) - 0.07], [B_POST + 0.004, SILL, out(B_POST, SILL)]], [[B_POST + 0.004, 0.97, out(B_POST, 0.97) - 0.07], [B_POST + 0.004, 0.97, out(B_POST, 0.97)]]]), Y, GLOSS, true);
    D.tube([[0.35, 0.74, s * (out(0.3, 0.74) - 0.1)], [0.05, 0.74, s * (out(0, 0.74) - 0.115)], [-0.12, 0.74, s * (out(0, 0.74) - 0.09)]], [[0.02, 0.025], [0.026, 0.03], [0.02, 0.025]], 6, 0x5c211d); D.tube([[0.62, 0.82, s * (out(0.6, 0.8) - 0.085)], [0.52, 0.82, s * (out(0.6, 0.8) - 0.1)]], [0.007, 0.007], 5, CHROME);
    D.tube([[-0.06, 0.735, s * (out(-0.1, 0.73) + 0.004)], [-0.1, 0.735, s * (out(-0.1, 0.73) + 0.03)], [-0.2, 0.735, s * (out(-0.1, 0.73) + 0.03)], [-0.23, 0.735, s * (out(-0.1, 0.73) + 0.004)]], [0.008, 0.01, 0.01, 0.008], 6, CHROME, GLOSS);
    if (s < 0) { D.tube([[0.74, 1.0, -0.87], [0.74, 1.05, -0.95]], [0.009, 0.009], 5, CHROME); D.ball(0.75, 1.09, -0.985, 0.03, 0.055, 0.075, 10, CHROME, GLOSS); D.disc(0.718, 1.09, -0.985, 0.052, 12, 0xb9c8cf, GLOSS, -1); }
    const g = new THREE.Group(), o = new THREE.Group(), w = glass((G) => sheet(G, own([[pane(B_POST + 0.045, 0.04), pane(FRONT(0.04) - 0.095, 0.04)], [pane(B_POST + 0.045, 0.91), pane(FRONT(0.91) - 0.095, 0.91)]]), 0xffffff));
    g.position.set(HINGE.x, 0, s * HINGE.z); o.position.set(-HINGE.x, 0, -s * HINGE.z); o.add(solid(D), w); g.add(o); body.add(g);
    return new Door(g, 1.12, s);
  });
  const helm = rim(body, WHEEL_AT, BLACK, 0.0115, (W) => { for (const a of [0.12, PI - 0.12]) W.beam([0, 0, 0], [0.012, sin(a) * 0.195, cos(a) * 0.195], 0.017, CHROME); W.beam([0, 0, 0], [0.01, -0.19, 0], 0.017, CHROME); W.tube([[0.02, 0, 0], [-0.022, 0, 0]], [0.045, 0.036], 12, BLACK, GLOSS); W.tube(Array.from({ length: 15 }, (_, i) => [-0.008, sin((i / 14) * 2 * PI) * 0.1, cos((i / 14) * 2 * PI) * 0.1]), Array(15).fill(0.004), 5, CHROME, GLOSS, false); });
  const T = new Shape(); T.beam([0, 0, 0], [0, -0.07, 0], 0.003, 0xf5f4ee); for (const [y, w] of [[-0.075, 0.018], [-0.1, 0.028], [-0.128, 0.038]]) T.quad([0, y, 0], [0, y - 0.036, w], [0, y - 0.036, -w], [0, y, 0], 0x3f9b4c, 0, true); T.box(0, -0.172, 0, 0.003, 0.018, 0.012, 0x6b4a2c);
  const tree = part(body, T, 0.59, 1.425, 0);
  const lamps = new Lamps({
    brake: lamp(body, (L) => { for (const s of [1, -1]) L.box(tail(0.74) - 0.01, 0.7, s * 0.74, 0.03, 0.155, 0.105, 0xff2418, GLOW); }), back: lamp(body, (L) => { for (const s of [1, -1]) L.box(tail(0.74) - 0.01, 0.8, s * 0.74, 0.03, 0.034, 0.105, 0xfff8e8, GLOW); }),
    left: lamp(body, (L) => { L.box(nose(0.7) + 0.016, 0.51, -0.7, 0.02, 0.055, 0.115, AMBER, GLOW); L.box(tail(0.74) - 0.01, 0.585, -0.74, 0.03, 0.055, 0.105, AMBER, GLOW); }), right: lamp(body, (L) => { L.box(nose(0.7) + 0.016, 0.51, 0.7, 0.02, 0.055, 0.115, AMBER, GLOW); L.box(tail(0.74) - 0.01, 0.585, 0.74, 0.03, 0.055, 0.105, AMBER, GLOW); }),
  });
  for (const z of [0.79, -0.79]) for (const x of [AXLE, -AXLE]) { const W = new Shape(); W.wheel(0, 0, 0, WHEEL, 0.2, 24, TYRE, 0x2f3336); for (const d of [1, -1]) { W.tube([[0, 0, d * 0.1], [0, 0, d * 0.118]], [0.205, 0.19], 18, 0xf3f1ea); W.tube([[0, 0, d * 0.112], [0, 0, d * 0.135], [0, 0, d * 0.142]], [0.15, 0.12, 0.04], 16, CHROME, GLOSS); for (let i = 0; i < 6; i++) { const a = (i / 6) * PI * 2; W.box(cos(a) * 0.125, sin(a) * 0.125, d * 0.124, 0.022, 0.022, 0.02, DARK); } } const p = new THREE.Group(); p.position.set(x, WHEEL, z); m.root.add(p); if (x > 0) m.steer.push(p); m.wheels.push({ o: part(p, W), r: WHEEL }); }
  new Cab(m, { body, doors, helm, tree }, lamps);
  return m;
}

/** Through the door: a foot goes in, one ducks under the edge of the roof and slides behind the wheel. */
export const IN: Plan = {
  time: 0.6, beside: [0.05, 1.22, 0.55], land: [0.0, 1.2, -0.35, [0.18, 0.98]],
  hip: { a: 0.08, b: 0.92, via: [[0.06, 0.84, 1.02], [-0.04, 0.72, 0.66]] }, near: { a: 0.62, b: 0.98, via: [[0.3, 0.46, 0.96], [0.46, 0.5, 0.66]] }, far: { a: 0.02, b: 0.5, via: [[0.4, 0.5, 0.86]] },
  hold: { a: 0.35, b: 0.95, via: [[0.2, 0.9, 0.8]] }, reach: { a: 0.12, b: 0.62, via: [[0.25, 1.0, 0.7]] }, bow: [[0.2, 0.3, 0.1, 0.45], [0.5, 0.62, 0.22, 0.25], [0.8, 0.25, 0.08, 0.08], [1, 0, 0, 0]], down: 0.95,
};

/** Somebody at the wheel of a car: both hands on it, a foot on the pedals, a trunk that goes with the bends. */
export abstract class Driver extends Craft {
  protected readonly bob = new Spring(); protected readonly fore = new Spring(); protected readonly side = new Spring(); protected foot = 0;
  constructor(m: Model, protected hands: Hands, protected springs: Sprung, protected lamps: Lamps) { super(m); }
  /** Tyres that lose their hold: braking for all they are worth, or a bend as tight as they can. */
  protected slides(f: Feel) { return f.air > 0.02 ? 0 : max(soft(0.7, 1, f.brake) * soft(4, 9, abs(f.v)) * 0.85, 0.45 * soft(7.2, 8.8, abs(f.c))); }
  reset(_f: Feel) { this.hands.reset(); this.springs.reset(); for (const s of [this.bob, this.fore, this.side]) s.set(0); }
  /** Far more on the wheel than on the road, but never more than two hands can do at once. */
  protected helm(steer: number, most = 2.7, half = 0.13) { return (most * steer) / (abs(steer) + half); }

  /** Sitting: hips at x, y, z, the feet on a floor at `floor`, pedals at `px`. */
  protected drives(f: Feel, s: Sketch, dt: number, x: number, y: number, z: number, floor: number, px: number, o: { lean?: number; knees?: number; apart?: number } = {}) {
    const p = s.rest().p;
    if (f.down === 0) this.bob.v -= min(2, f.hit * 0.25);
    this.bob.x = clamp(this.bob.x - f.jolt * 0.35 - f.bump * 0.15, -0.05, 0.05);
    const bob = this.bob.to(0, 2.4, 0.4, dt), fore = this.fore.to(clamp(-f.a * 0.0095, -0.07, 0.12), 1.7, 0.5, dt), out = this.side.to(clamp(f.c * 0.011, -0.13, 0.13), 1.5, 0.55, dt);
    s.hip(x, y + max(0, bob) * 0.7, z + out * 0.12); p.seat = true;
    p.lean = (o.lean ?? -0.06) + fore * 1.5 - min(0, bob) * 1.6; p.hips[1] = -0.12; p.spine[1] = 0.08 - min(0, bob) * 2; p.chest[1] = 0.04;
    // Thrown out of the bend, and the head works against it.
    p.chest[2] = out * 1.5; p.spine[2] = out * 0.8; p.hips[2] = out * 0.3; p.twist = clamp(this.hands.turn * 0.05, -0.12, 0.12);
    this.hands.hold(s);
    // Right foot between gas and brake, left foot flat on the floor.
    this.foot += ((f.brake > 0.15 ? 1 : 0) - this.foot) * lag(dt, 0.05);
    const gas = 0.32 + 0.3 * max(0, f.gas) * (f.flat ? 1 : 0.6), a = o.apart ?? 0.1;
    s.foot(0, px - 0.03 * max(0, f.gas) + 0.01 * this.foot, floor + 0.08, z + mix(a, a - 0.13, this.foot), mix(0.62 - gas, 0.42 - 0.22 * f.brake, this.foot), 0.02); s.foot(1, px - 0.12, floor + 0.075, z - a - 0.04, 0.12, 0.12); p.knee[0] = o.knees ?? 0.08; p.knee[1] = (o.knees ?? 0.08) + 0.06;
    this.floor = null; this.holds(s, 0.535, p.lean + 0.4, dt);
    // Backing out one looks over the shoulder.
    const back = this.head(f, s, dt, { down: 0.02, level: -0.2 }); p.tilt = clamp(-out * 1.6 - f.roll * 0.5, -0.3, 0.3);
    if (back) { p.twist += -0.35 * (1 - EYES.k); }
    return p;
  }
}

export class Cab extends Driver {
  plan = IN; gaze = -0.1; brow = [0.145, 0.19] as const; hop = null; half: [number, number] = [2.6, 0.95]; pipe = [-2.62, 0.3, 0.52] as const;
  private readonly swing = new Spring(); private readonly sway = new Spring();
  constructor(m: Model, private o: { body: THREE.Object3D; doors: Door[]; helm: THREE.Object3D; tree: THREE.Object3D }, lamps: Lamps) {
    super(m, new Hands(WHEEL_AT), new Sprung(o.body, { dive: 0.0052, lean: 0.0068, hz: 1.45, firm: 0.34, room: 0.07, cy: 0.42 }), lamps);
    for (const d of o.doors) { d.onshut = () => audio.play('door', 0.8); d.onopen = () => audio.play('click', 0.5); }
  }
  doorway(side: 1 | -1, open: boolean) { this.o.doors[side > 0 ? 0 : 1].open(open); }
  move(f: Feel, dt: number, _V: Vehicle, _q: Drive) {
    const { o } = this;
    this.springs.update(f, dt); this.lamps.update(f, dt); this.slip = this.slides(f); for (const d of o.doors) d.update(dt);
    if (f.live) o.body.position.y += 0.0008 * sin(f.t * 80) * (1 - soft(0, 3, abs(f.v)));
    this.hands.update(this.helm(f.steer), dt); o.helm.rotation.x = -this.hands.turn;
    o.tree.rotation.set(-this.sway.to(clamp(f.c * 0.09, -0.9, 0.9), 1.5, 0.09, dt), 0, this.swing.to(clamp(-f.a * 0.09, -0.9, 0.9), 1.5, 0.09, dt)); // always hangs straight down in what it feels
    this.frame.take(this.model.root).inner(o.body);
  }
  sit(f: Feel, s: Sketch, dt: number) { this.drives(f, s, dt, HIP.x, HIP.y, HIP.z, 0.325, 0.66); this.press(f, s, dt); }
  /** The horn is in the middle of the wheel. */
  private hit = 0;
  private press(f: Feel, s: Sketch, dt: number) {
    this.hit += ((f.horn < 0.42 ? 1 : 0) - this.hit) * lag(dt, 0.045); this.hands.off[0] = this.hit;
    if (this.hit < 0.01) return;
    const p = s.p, h = p.hands[0], k = this.hit, c = cos(WHEEL_AT.rake), n = sin(WHEEL_AT.rake);
    h[0] = mix(h[0], WHEEL_AT.x - 0.05 * c - 0.02 * n, k); h[1] = mix(h[1], WHEEL_AT.y + 0.05 * n + 0.01, k); h[2] = mix(h[2], WHEEL_AT.z + 0.01, k); p.grip[0] = mix(p.grip[0], 0.45, k);
  }
}
