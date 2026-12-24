import * as THREE from 'three';
import type { Room } from '../../render/rooms';
import { U } from '../../render/materials';
import { Shape } from '../../world/build/shape';
import { Ahead, kept } from '../halls/ahead';
import { archWall, bar, column, face3, innerFace, lathe, niche, plate, TAU, type Order } from '../halls/form';
import { HALL, R, WAY, Y } from './plan';
import { H } from './stone';
import { virtue, type Virtue } from './statues';

const { sin, cos, asin, acos, PI } = Math;
const CREAM = 0xe3dccd, PALE = 0xefeae0, GREEN = 0x26352f, ROSSO = 0x7c5247, BLACK = 0x232a30, SIENA = 0xb98a4a, INK = 0x18231f, GOLD = 0xd6a248, BRONZE = 0x7d5f38, NICHE = 0xe0d3bd, OLIVE = 0x4a5138;
const LOW: Order = { shaft: GREEN, shaftCode: H.MARBLE, stone: PALE, stoneCode: H.POLISH, cap: GOLD, capCode: H.GOLD, n: 16, leaf: true }, HIGH: Order = { ...LOW, n: 12 };
/** The marbles of the upper columns, in turn. */
const SHAFTS = [BLACK, ROSSO, GREEN];
const BAY = TAU / 12, HALF = (R.hall * BAY) / 2, SPRING = 13.0;
/** What stands in each bay of the lower wall, counted from the door. */
const BAYS: ('way' | 'door' | 'panel' | Virtue)[] = ['way', 'panel', 'charity', 'door', 'justice', 'panel', 'door', 'panel', 'brothers', 'door', 'fidelity', 'panel'];
/** Marble benches under the panels: angle and radius of the middle of the seat. */
export const BENCHES = BAYS.flatMap((b, i) => (b === 'panel' ? [i * BAY] : []));
export const BENCH_R = 10.92;

/** The round hall, drawn. Its walls and floor are solid from outside.ts on. */
export const ROTUNDA = new Ahead(function* () {
  const S = new Shape();
  // Floor: one disc, inlaid by the material, and the way in.
  lathe(S, [[11.95, Y.floor], [4, Y.floor], [0.01, Y.floor]], CREAM, H.FLOOR, { n: 72 });
  passage(S); yield;
  for (let i = 0; i < 12; i++) { bay(S, BAYS[i], i * BAY); yield; }
  for (let i = 0; i < 12; i++) { const t = (i + 0.5) * BAY, x = cos(t), z = sin(t); column(S, x * 10.45, z * 10.45, Y.floor, 15.9, 0.42, LOW, t); S.at(x * 10.6, 0, z * 10.6, -t); S.box(0, 18.2, 0, 1.0, 0.8, 1.0, PALE, H.POLISH, 'b'); S.at(0, 0, 0); column(S, x * 10.6, z * 10.6, 18.6, 26.2, 0.36, { ...HIGH, shaft: SHAFTS[i % 3] }, t); if (i % 3 === 2) yield; }
  entablatures(S); yield;
  yield* dome(S);
  lamps(S); yield;
  return kept(S);
});

function passage(S: Shape) {
  const h = WAY.half, x1 = WAY.door - 0.1, y0 = Y.terrace + 0.06, f = innerFace(R.hall, 0), n = 14;
  const P = Array.from({ length: n + 1 }, (_, i) => { const e = PI * (1 - i / n); return f(cos(e) * h, SPRING + sin(e) * h, 0); }), out = (p: number[]) => [x1, p[1], p[2]];
  for (let i = 0; i < n; i++) S.quad(out(P[i]), out(P[i + 1]), P[i + 1], P[i], CREAM, H.PLAIN);
  for (const s of [1, -1]) {
    const a = [P[0][0], y0, s * P[n][2]], b = [x1, y0, s * h], c = [x1, SPRING, s * h], d = [P[0][0], SPRING, s * P[n][2]];
    if (s > 0) S.quad(b, a, d, c, CREAM, H.MARBLE); else S.quad(a, b, c, d, CREAM, H.MARBLE);
    // Bronze leaves folded back against the wall.
    S.at(x1 - 0.62, 0, s * (h - 0.09), 0); S.box(0, 10.34, 0, 1.08, 3.3, 0.09, BRONZE, H.BRONZE);
    for (const y of [9.15, 10.05, 10.95, 11.65]) S.box(0, y + 0.1, -s * 0.055, 0.8, 0.56, 0.05, 0x8a673c, H.BRONZE);
    S.beam([-0.42, 10.0, -s * 0.12], [-0.42, 10.7, -s * 0.12], 0.045, GOLD, H.GOLD); S.at(0, 0, 0);
    // The back of the bronze screen beside the opening.
    const z0 = s > 0 ? WAY.gap : -h, z1 = s > 0 ? h : -WAY.gap;
    S.quad([x1, y0, z0], [x1, y0, z1], [x1, WAY.head, z1], [x1, WAY.head, z0], BRONZE, H.BRONZE);
  }
  S.quad([x1, WAY.head, -h], [x1, WAY.head, h], [x1, WAY.head + 0.34, h], [x1, WAY.head + 0.34, -h], BRONZE, H.BRONZE);
  for (let i = 0; i < n; i++) if (P[i][1] > WAY.head + 0.34 || P[i + 1][1] > WAY.head + 0.34) S.quad([x1, WAY.head + 0.34, P[i][2]], [x1, WAY.head + 0.34, P[i + 1][2]], [x1, P[i + 1][1], P[i + 1][2]], [x1, P[i][1], P[i][2]], 0x2a2018, H.BRONZE);
  S.quad([x1 + 0.2, y0, h], [x1 + 0.2, y0, -h], [P[0][0] - 0.3, y0, -h], [P[0][0] - 0.3, y0, h], GREEN, H.MARBLE);
}

/** One twelfth of the wall: the lower part with its arch, niche or panel, and the painting above. */
function bay(S: Shape, kind: (typeof BAYS)[number], t: number) {
  const f = innerFace(R.hall, t), y0 = Y.floor, y1 = 15.92, arch = kind === 'way' || kind === 'door', trim: [number, number, number, number] = [0.3, 0.07, PALE, H.POLISH];
  if (arch) {
    archWall(S, f, -HALF, HALF, y0, y1, { a: WAY.half, y0, spring: SPRING, deep: kind === 'door' ? 0.42 : 0, trim, side: PALE, sideCode: H.POLISH }, CREAM, H.MARBLE);
    for (const s of [-1, 1]) bar(S, f, s > 0 ? WAY.half + 0.3 : -2.5, s > 0 ? 2.5 : -WAY.half - 0.3, y0, y0 + 0.34, 0, 0.08, GREEN, H.MARBLE);
    if (kind === 'door') bronze(S, (s, y, o) => f(s, y, o - 0.42));
  } else if (kind === 'panel') {
    plate(S, f, -HALF, HALF, y0, y1, 0, CREAM, H.MARBLE, 5);
    bar(S, f, -2.5, 2.5, y0, y0 + 0.34, 0, 0.08, GREEN, H.MARBLE, 4);
    bar(S, f, -1.72, 1.72, 10.3, 15.1, 0, 0.06, PALE, H.POLISH, 4); bar(S, f, -1.56, 1.56, 10.46, 14.94, 0.06, 0.09, GOLD, H.GOLD, 4); plate(S, f, -1.5, 1.5, 10.52, 14.88, 0.1, SIENA, H.NAMES, 4);
    // A gilded laurel wreath over the name, and a marble bench below.
    for (let i = 0; i < 30; i++) for (const q of [-1, 1]) {
      const e = PI * -0.5 + q * (0.16 + (i / 29) * 2.72), w = (o: number, r: number, k: number): number[] => { const c = cos(e + q * k), n = sin(e + q * k); return f(c * r, 12.98 + n * r, o); }, d = i % 2 ? 0.13 : -0.11;
      const A = w(0.12, 0.8, 0), Z = w(0.17, 0.8 + d, 0.21), L = w(0.19, 0.8 + d * 0.62 + 0.035, 0.1), M = w(0.13, 0.8 + d * 0.62 - 0.035, 0.1);
      S.quad(A, M, Z, L, i % 3 ? GOLD : 0xb7863a, H.GOLD, true);
    }
    const b = innerFace(BENCH_R + 0.24, t);
    bar(S, b, -1.1, 1.1, y0 + 0.36, y0 + 0.45, -0.02, 0.46, PALE, H.POLISH, 3); for (const s of [-0.8, 0.8]) bar(S, b, s - 0.12, s + 0.12, y0, y0 + 0.36, 0.05, 0.38, PALE, H.POLISH);
  } else {
    const a = 1.32, foot = 10.05, sp = 13.15;
    archWall(S, f, -HALF, HALF, y0, y1, { a, y0: foot, spring: sp, deep: 0.12, trim, side: PALE, sideCode: H.POLISH }, CREAM, H.MARBLE);
    niche(S, f, a, foot, sp, 0.12, NICHE, H.MATTE, NICHE, H.MATTE);
    const rim = [f(-a, foot, 0.02), ...Array.from({ length: 13 }, (_, k) => f(-cos((k / 12) * PI) * a, foot, -0.1 - sin((k / 12) * PI) * a * 0.86)), f(a, foot, 0.02)];
    for (let i = 1; i < rim.length; i++) face3(S, f(0, foot, 0.02), rim[i], rim[i - 1], PALE, H.POLISH);
    // A shell in the half dome, a pediment on two dark half columns, a sill, and a tablet under it.
    for (let i = 1; i < 8; i++) { const e = (i / 8) * PI; let p = f(-cos(e) * a * 0.985, sp, -0.12 - sin(e) * a * 0.86 * 0.985); for (let k = 1; k <= 5; k++) { const v = (k / 5) * (PI / 2) * 0.97, q = f(-cos(e) * a * cos(v) * 0.985, sp + sin(v) * a * 0.985, -0.12 - sin(e) * a * 0.86 * cos(v) * 0.985); S.beam(p, q, 0.05, PALE, H.POLISH); p = q; } }
    for (const s of [-1, 1]) { bar(S, f, s * 1.9 - 0.17, s * 1.9 + 0.17, foot, 14.55, 0, 0.2, BLACK, H.MARBLE); bar(S, f, s * 1.9 - 0.23, s * 1.9 + 0.23, 14.55, 14.72, 0, 0.26, GOLD, H.GOLD); bar(S, f, s * 1.9 - 0.23, s * 1.9 + 0.23, foot, foot + 0.12, 0, 0.26, PALE, H.POLISH); }
    bar(S, f, -2.2, 2.2, 14.72, 14.95, 0, 0.3, PALE, H.POLISH, 3); S.quad(f(-2.2, 14.95, 0.24), f(2.2, 14.95, 0.24), f(0, 15.72, 0.24), f(0, 15.72, 0.24), PALE, H.POLISH, true); for (const s of [-1, 1]) S.beam(f(s * 2.24, 14.99, 0.26), f(0, 15.78, 0.26), 0.13, PALE, H.POLISH);
    bar(S, f, -a - 0.36, a + 0.36, foot - 0.2, foot, 0, 0.2, PALE, H.POLISH, 3);
    bar(S, f, -2.5, 2.5, y0, y0 + 0.34, 0, 0.08, GREEN, H.MARBLE, 4); bar(S, f, -1.1, 1.1, y0 + 0.5, foot - 0.32, 0, 0.05, GREEN, H.MARBLE, 2);
    const r = R.hall + 0.45, x = cos(t) * r, z = sin(t) * r;
    lathe(S, [[0.62, foot], [0.62, foot + 0.1], [0.54, foot + 0.14]], INK, H.MARBLE, { n: 16, cx: x, cz: z }); lathe(S, [[0.54, foot + 0.14], [0.01, foot + 0.14]], INK, H.MARBLE, { n: 16, cx: x, cz: z });
    virtue(S, kind, x, foot + 0.14, z, t + PI, GOLD, H.GOLD);
  }
  // Flat pilasters behind the columns.
  for (const s of [-1, 1]) bar(S, f, s > 0 ? HALF - 0.44 : -HALF, s > 0 ? HALF : -HALF + 0.44, y0, y1, 0, 0.09, PALE, H.POLISH);
  // Upper wall with its painting.
  const g = innerFace(R.hall, t), w = 1.26 * (R.hall / 11.32), a0 = 18.95, a1 = 25.85;
  plate(S, g, -HALF, -w, 17.7, 26.3, 0, CREAM, H.MARBLE, 2); plate(S, g, w, HALF, 17.7, 26.3, 0, CREAM, H.MARBLE, 2); plate(S, g, -w, w, 17.7, a0, 0, CREAM, H.MARBLE, 3); plate(S, g, -w, w, a1, 26.3, 0, CREAM, H.MARBLE, 3);
  plate(S, g, -w, w, a0, a1, 0.08, 0xffffff, H.PAINTING, 5);
  for (const s of [-1, 1]) bar(S, g, s > 0 ? w : -w - 0.1, s > 0 ? w + 0.1 : -w, a0 - 0.1, a1 + 0.1, 0, 0.15, GOLD, H.GOLD);
  bar(S, g, -w, w, a0 - 0.1, a0, 0, 0.15, GOLD, H.GOLD, 3); bar(S, g, -w, w, a1, a1 + 0.1, 0, 0.15, GOLD, H.GOLD, 3);
}

/** Closed bronze doors under a fan of bars. */
function bronze(S: Shape, f: (s: number, y: number, o: number) => number[]) {
  const y0 = Y.floor, h = WAY.half, top = 12.0;
  plate(S, f, -h, h, y0, SPRING + h, 0, 0x5a4630, H.BRONZE);
  bar(S, f, -h, h, top, top + 0.26, 0, 0.12, BRONZE, H.BRONZE);
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const c = s * 0.72, y = y0 + 0.14 + i * 0.8; bar(S, f, c - 0.62, c + 0.62, y, y + 0.7, 0, 0.05, BRONZE, H.BRONZE); bar(S, f, c - 0.46, c + 0.46, y + 0.13, y + 0.57, 0.05, 0.08, 0x8a673c, H.BRONZE); }
  for (const s of [-0.1, 0.1]) bar(S, f, s - 0.02, s + 0.02, 10.1, 10.8, 0.08, 0.14, GOLD, H.GOLD);
  for (let i = 1; i < 8; i++) { const e = (i / 8) * PI; S.beam(f(0, top + 0.6, 0.05), f(cos(e) * h * 0.97, SPRING + sin(e) * h * 0.97 - (1 - sin(e)) * 0.35, 0.05), 0.05, BRONZE, H.BRONZE); }
}

/** The two rings of mouldings that carry the upper columns and the dome. */
function entablatures(S: Shape) {
  const o = { n: 72, flip: true };
  lathe(S, [[R.hall, 15.9], [9.95, 15.9]], PALE, H.POLISH, o);
  lathe(S, [[9.95, 15.9], [9.95, 16.1], [9.9, 16.12], [9.9, 16.36], [9.84, 16.4], [9.84, 16.48], [9.95, 16.5]], PALE, H.POLISH, o);
  lathe(S, [[9.95, 16.5], [9.95, 17.3]], INK, H.WORDS, o);
  lathe(S, [[9.95, 17.3], [9.84, 17.32], [9.84, 17.38]], GOLD, H.GOLD, o);
  lathe(S, [[9.84, 17.38], [9.8, 17.5], [9.62, 17.56], [9.6, 17.62], [9.6, 17.72], [9.68, 17.8], [R.hall, 17.8]], PALE, H.POLISH, o);
  lathe(S, [[R.hall, 26.2], [10.2, 26.2]], PALE, H.POLISH, o);
  lathe(S, [[10.2, 26.2], [10.2, 26.55], [10.14, 26.58], [10.14, 26.7], [10.2, 26.72]], PALE, H.POLISH, o);
  lathe(S, [[10.2, 26.72], [10.2, 27.35]], CREAM, H.POLISH, o);
  lathe(S, [[10.2, 27.35], [10.08, 27.4], [10.08, 27.48]], GOLD, H.GOLD, o);
  lathe(S, [[10.08, 27.48], [9.97, 27.6], [9.95, 27.78], [10.9, 27.95], [10.9, 28.2]], PALE, H.POLISH, o);
  for (let i = 0; i < 120; i++) { const t = (i * TAU) / 120; S.at(cos(t) * 9.79, 17.44, sin(t) * 9.79, -t); S.box(0, 0, 0, 0.16, 0.12, 0.26, GOLD, H.GOLD, 'tf'); }
  S.at(0, 0, 0);
  // Gilt roses on the band under the dome.
  for (let i = 0; i < 48; i++) { const t = ((i + 0.5) * TAU) / 48, f = innerFace(10.2, t), p = (k: number, r: number) => f(sin(k * TAU / 10) * r, 27.035 + cos(k * TAU / 10) * r, 0.03); for (let k = 0; k < 5; k++) S.quad(p(2 * k - 1, 0.075), f(0, 27.035, 0.05), p(2 * k + 1, 0.075), p(2 * k, 0.19), GOLD, H.GOLD); }
}

const DR = 10.9, DY = 28.2;
/** Coffered dome: five rows of twenty-four, olive inside, gilded roses, and the ring round the skylight. */
function* dome(S: Shape) {
  const at = (t: number, e: number, d = 0) => [cos(t) * cos(e) * (DR + d), DY + sin(e) * (DR + d), sin(t) * cos(e) * (DR + d)], e0 = 0.13, de = 0.215, top = e0 + de * 5, eye = acos(R.eye / DR);
  const belt = (a: number, b: number, n: number, h: number, m: number) => { const p: [number, number][] = Array.from({ length: n + 1 }, (_, i) => { const e = a + ((b - a) * i) / n; return [cos(e) * DR, DY + sin(e) * DR]; }); lathe(S, p, h, m, { n: 72, flip: true, smooth: true }); };
  belt(0, e0, 2, PALE, H.PLAIN); belt(top, eye - 0.028, 2, PALE, H.PLAIN); belt(eye - 0.028, eye, 1, GOLD, H.GOLD);
  lathe(S, [[R.eye, DY + sin(eye) * DR], [R.eye, 39.45]], GOLD, H.GOLD, { n: 48, flip: true });
  for (let r = 0; r < 5; r++) for (let i = 0; i < 24; i++) {
    if (!i) yield;
    const t0 = (i * TAU) / 24, dt = TAU / 24, y0 = e0 + r * de, k = 0.6 + 0.1 * r, back = [OLIVE, 0x4c5440, 0x525b45, 0x59624a, 0x606a50][r];
    const rect = (inset: number, d: number) => [at(t0 + dt * inset, y0 + de * inset, d), at(t0 + dt * inset, y0 + de * (1 - inset), d), at(t0 + dt * (1 - inset), y0 + de * (1 - inset), d), at(t0 + dt * (1 - inset), y0 + de * inset, d)];
    const A = rect(0, 0), B = rect(0.13, 0), C = rect(0.17, 0.2 * k), D = rect(0.27, 0.2 * k), E = rect(0.3, 0.36 * k);
    for (const [p, q, h, m] of [[A, B, PALE, H.PLAIN], [B, C, 0xd3bd8f, H.MATTE], [C, D, GOLD, H.GOLD], [D, E, 0xbfa673, H.MATTE]] as const) for (let j = 0; j < 4; j++) { const u = (j + 1) % 4; S.quad(q[j], q[u], p[u], p[j], h, m); }
    S.quad(E[0], E[3], E[2], E[1], back, H.MATTE);
    const w = 0.17 * cos(y0 + de / 2) + 0.07;
    // A gilded rose, as a low pyramid.
    const corner = (a: number, u: number) => at(t0 + dt * (0.5 + a * 0.13), y0 + de * (0.5 + u * 0.13), 0.34 * k), [p0, p1, p2, p3] = [corner(-1, -1), corner(1, -1), corner(1, 1), corner(-1, 1)], tip = at(t0 + dt / 2, y0 + de / 2, 0.34 * k - w * 1.4);
    for (const [p, q] of [[p0, p1], [p1, p2], [p2, p3], [p3, p0]]) S.quad(p, q, tip, tip, GOLD, H.GOLD);
  }
}

/** Standing lamps beside the doors. */
export const LAMPS = [0, 3, 6, 9].flatMap((i) => [-1, 1].map((s): [number, number] => { const t = i * BAY + s * asin(2.12 / 10.7); return [cos(t) * 10.7, sin(t) * 10.7]; }));
function lamps(S: Shape) {
  for (const [x, z] of LAMPS) {
    const o = { n: 10, cx: x, cz: z };
    lathe(S, [[0.2, Y.floor], [0.2, 8.76], [0.08, 8.84], [0.04, 9.0], [0.035, 9.9], [0.06, 9.95], [0.035, 10.0], [0.03, 10.55], [0.09, 10.62], [0.24, 10.8], [0.25, 10.84]], BRONZE, H.BRONZE, o);
    lathe(S, [[0.235, 10.83], [0.15, 10.93], [0.01, 10.97]], 0xffc070, H.GLOW, { ...o, smooth: true });
  }
}

/** Light for people in the hall: a box to the walls below, and narrower ones above that stay inside the masonry,
 *  because whatever is in a box gets its light, the outside of the dome too. */
export function hallRooms(): Room[] {
  const base = { x: HALL.x, z: HALL.z, a: HALL.a, color: 0xffe0ba, level: 0.62, keep: 0 };
  return [{ ...base, hx: R.hall, hz: R.hall, y0: 8.4, y1: 16.6 }, { ...base, hx: 9.4, hz: 9.4, y0: 16.6, y1: 33 }, { ...base, hx: 6.2, hz: 6.2, y0: 33, y1: 36.4 }];
}

/** Daylight seen in the air under the skylight: a slanting shaft for the sun, and a faint wide one for the sky. */
export function shaft() {
  const n = 28, pos: number[] = [], idx: number[] = [];
  for (const k of [0, 1]) for (let i = 0; i <= n; i++) { const t = (i / n) * TAU, q = pos.length / 3; pos.push(cos(t), k * 2, sin(t), cos(t), k * 2 + 1, sin(t)); if (i) idx.push(q - 2, q - 1, q + 1, q - 2, q + 1, q); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
    uniforms: { uSun: { value: new THREE.Vector3(0, 1, 0) }, uSunCol: U.uSunCol, uSkyMid: U.uSkyMid, uTime: U.uTime, uLen: { value: 31 }, uFade: { value: 1 } },
    vertexShader: `uniform vec3 uSun; uniform float uLen; varying vec3 vN, vV; varying float vK, vSky;
      void main() { float sky = step(1.5, position.y), k = position.y - sky * 2.0; vec3 d = sky > 0.5 ? vec3(0.0, 1.0, 0.0) : uSun; float r = sky > 0.5 ? mix(2.6, 6.2, k) : 2.55;
        vec3 p = vec3(position.x * r, 39.4, position.z * r) - d * (sky > 0.5 ? 30.6 : uLen) * k; vN = normalize(cross(vec3(-position.z, 0.0, position.x), d)); vec4 w = modelMatrix * vec4(p, 1.0); vV = cameraPosition - w.xyz; vN = mat3(modelMatrix) * vN; vK = k; vSky = sky; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `uniform vec3 uSunCol, uSkyMid; uniform float uTime, uFade; varying vec3 vN, vV; varying float vK, vSky;
      void main() { float f = abs(dot(normalize(vN), normalize(vV))), a = pow(f, 1.8) * smoothstep(0.0, 0.05, vK) * (1.0 - smoothstep(0.55, 1.0, vK) * (vSky > 0.5 ? 1.0 : 0.75)); gl_FragColor = vec4((vSky > 0.5 ? uSkyMid * 0.035 : uSunCol * 0.05 * uFade) * a, 1.0);
        #include <colorspace_fragment>
      }`,
  }));
  m.material.userData.own = true; m.frustumCulled = false; m.renderOrder = 6;
  return m;
}

/** How far the sun's shaft runs from the skylight before it meets the wall or the floor. `s` is towards the sun in the hall's frame. */
export function shaftLength(s: THREE.Vector3) {
  const down = 30.9 / Math.max(0.05, s.y), flat = Math.hypot(s.x, s.z);
  return Math.min(down, flat > 1e-3 ? 11.3 / flat : down);
}
