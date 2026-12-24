import * as THREE from 'three';
import { drawFlag, M, paint, PANE, panel } from '../../game/art';
import { Builder } from '../../game/builder';
import type { Game } from '../../game/game';
import type { Built } from '../../game/sites';
import { Shape } from '../../world/build/shape';
import { C } from '../../world/classes';
import { Ahead, kept, put } from '../halls/ahead';
import { archWall, bar, column, dice, flatFace, innerFace, lathe, niche, outerFace, plate, TAU, vert, type Face, type Order, type Turn } from '../halls/form';
import { cut, RELIEF, type Cut } from './frieze';
import { pic, pics, spot } from './inside';
import { apron, ARC, ARCHES, DEG, ELK, GATE, HALL, IN, NICHES, R, ring, WAY, Y } from './plan';
import { elk, elkShade, group } from './statues';
import { CARVED, GRASS, HALL_LIGHT, O, OUTSIDE } from './stone';

/** Limestone, its paler mouldings, tops black with weather; bronze and iron. */
const LIME = 0xd3c9b8, TRIM = 0xdcd4c5, PALE = 0xe2dacb, SOOT = 0x7f776a, JOINT = 0x8d8475, STEP = 0xcdc6b9, RISE = 0xada698, ROOF = 0x98938a, DOME = 0xc2baac, IRON = 0x24251f, FENCE = 0x3b332a, BRONZE = 0x2a2c26, GREEN = 0x3a4237, LAMP = 0xffdca8;
const ORDER: Order = { shaft: PALE, shaftCode: 0, stone: TRIM, stoneCode: 0, cap: PALE, capCode: 0, n: 10, plain: true };
const { PI, sin, cos, asin, sqrt, max, min, ceil } = Math;

/** Casts a shadow but is not drawn itself. */
const SHADE = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false });
/** The building's frame as an object that is told where the eye is just before it is drawn (three.js asks objects with levels of detail then, but not groups).
 *  So what it hides is right for this very picture, after a jump too. x, y and z are in the building's frame. */
export class Watched extends THREE.Object3D {
  readonly isLOD = true; readonly autoUpdate = true;
  constructor(private look: (x: number, y: number, z: number) => void) { super(); this.position.set(HALL.x, 0, HALL.z); this.rotation.y = HALL.a; }
  update(c: THREE.Camera) { const a = cos(HALL.a), b = sin(HALL.a), x = c.position.x - HALL.x, z = c.position.z - HALL.z; this.look(x * a - z * b, c.position.y, x * b + z * a); }
}

/** What has to be there at once: every wall and floor, inside ones too, the steps, the door. */
export const BODY = new Ahead(function* () {
  const B = new Builder(HALL.x, 0, HALL.z, HALL.a);
  terrace(B); doorway(B.draw); yield;
  walls(B); yield;
  const front = kept(B.draw); yield;
  return { front, solids: B.solids, floors: B.floors };
});
/** The round part comes in two halves, towards the park and away from it: from most places only one can be seen. */
type Halves = [Shape, Shape];
const half = (H: Halves, t: number) => H[cos(t) < -1e-6 ? 1 : 0];
/** A profile turned round the middle, cut where the halves meet. */
function round(H: Halves, prof: [number, number][], h: number, m = 0, o: Turn = {}) { const { n = 72, t0 = 0, t1 = TAU } = o; for (const i of [0, 1]) for (const k of [-TAU, 0, TAU]) { const a = max(t0, (i - 0.5) * PI + k), b = min(t1, (i + 0.5) * PI + k); if (b - a > 1e-6) lathe(H[i], prof, h, m, { ...o, n: max(1, Math.round((n * (b - a)) / (t1 - t0))), t0: a, t1: b }); } }
/** Everything else that is stone. */
export const MASS = new Ahead(function* () {
  const F: Halves = [new Shape(), new Shape()], D = new Shape(), E = new Shape();
  yield* base(F); yield* drum(F); crown(D); yield;
  for (const s of [1, -1]) { wing(D, s); yield; gallery(D, s); yield; }
  west(D); yield; windows(D); yield;
  lathe(E, [[2.75, 39.4], [2.75, 40.1]], TRIM, 0, { n: 36, flip: true }); for (let i = 0; i < 12; i++) { const t = (i * TAU) / 12; E.beam([cos(t) * 2.8, 40.06, sin(t) * 2.8], [0, 40.37, 0], 0.07, 0x7c8078); }
  const mass = kept(D); yield; const front = kept(F[0]); yield; const back = kept(F[1]); yield;
  return { mass, front, back, eye: kept(E), cast: kept(shade()) };
});

/** The memorial as seen from the street. `hidden` says when the eye is in the hall: then only the way in and the steps in front of it are drawn. */
export function outside(g: Game, hidden: () => boolean): Built {
  const K = BODY.get(), drum: THREE.Mesh[] = [], root = new Watched((x, y, z) => {
    const v = !hidden(); for (const o of rest) o.visible = v;
    // Half of the drum is out of sight when all the eye can see of a cylinder lies on the other half.
    const d = Math.hypot(x, z), t = Math.abs(Math.atan2(z, x)), a = d > 17.1 ? Math.acos(17 / d) : PI; if (drum.length) { drum[0].visible = v && (y > 24 || t - a < PI / 2); drum[1].visible = v && (y > 24 || t + a > PI / 2); }
  }), rest: THREE.Object3D[] = [lawn(g)], eye = new THREE.Mesh(new THREE.ConeGeometry(R.eye + 0.1, 0.35, 24, 1, true), PANE);
  eye.position.y = 40.2; eye.renderOrder = 3; rest.push(eye);
  // A dark cloth just inside the door while the hall itself is not there.
  const dark = new THREE.Mesh(new THREE.PlaneGeometry(WAY.half * 2.2, WAY.top - Y.terrace).rotateY(PI / 2), new THREE.MeshBasicMaterial({ color: 0x0e0c0a }));
  dark.material.userData.own = true;
  dark.position.set(WAY.door - 0.35, (WAY.top + Y.terrace) / 2, 0);
  root.add(put(K.front, OUTSIDE), ...rest, dark);
  let whole = false;
  return { root, solids: K.solids, floors: K.floors, update: () => {
    if (!whole && MASS.work(8)) { const q = MASS.get(), o = [put(q.mass, OUTSIDE), put(q.eye, OUTSIDE)]; drum.push(put(q.front, OUTSIDE), put(q.back, OUTSIDE)); whole = true; rest.push(...o); root.add(...o, ...drum, put(q.cast, SHADE, true)); }
    if (whole && !CARVED.done.value && RELIEF.work(5)) { CARVED.art.value = RELIEF.get(); CARVED.done.value = 1; }
    dark.visible = !g.sites.live.has('elks-hall') || !HALL_LIGHT.built;
  } };
}

/** What is only seen close by, in three pieces: elks and lamps at the door, and to each side a group in its niche and a flagpole. */
export const BRONZES = new Ahead(function* () {
  const M = new Shape(), out: THREE.BufferGeometry[] = [];
  for (const s of [1, -1]) {
    const S = new Shape(), t = -s * 10.2 * DEG; pedestal(M, ELK.x, s * ELK.z, ELK.hx, ELK.hz, ELK.foot, ELK.top); elk(M, ELK.x, ELK.top, s * ELK.z, -s, BRONZE, O.BRONZE, 0x7d6438); sconce(M, cos(t) * R.base, 12.25, sin(t) * R.base, t); yield;
    group(S, NICHE.x - 0.95, 9.14, s * NICHE.z, s, BRONZE, O.BRONZE); yield;
    mast(S, 21.75, s > 0 ? 30.54 : -31.48); for (const q of [-3.15, 3.15]) globe(S, NICHE.x, 12.05, s * NICHE.z + q); if (s < 0) stoneSign(S); yield;
    out.push(kept(S)); yield;
  }
  out.push(kept(M)); return out;
});

/** What only matters close by: the bronzes, fence, shrubs and flags. All but the flags come a few milliseconds at a time. */
export function details(g: Game, hidden: () => boolean): Built {
  const green = new Ahead(function* () { const S = new Shape(), T = new Shape(); yield* fences(S, T, g); yield* shrubs(S, g); const a = kept(S); yield; return [a, kept(T)]; });
  const all: THREE.Object3D[] = flags(); let cast = false, bars: THREE.Mesh | null = null;
  // From the middle of the hall nothing of this can be seen through the door. The bars of the fence are thinner than a pixel from further away.
  const root = new Watched((x, _y, z) => { const d = Math.hypot(x, z), v = !hidden() || d > 10.4; for (const o of all) o.visible = v; if (bars) bars.visible = v && d < 85; });
  root.add(...all);
  return { root, update: () => {
    if (!cast && BRONZES.work(6)) { cast = true; const o = BRONZES.get().map((q) => put(q, OUTSIDE)); all.push(...o); root.add(...o); }
    if (cast && !bars && green.work(6)) { const o = green.get().map((q) => { q.userData.shared = false; return put(q, OUTSIDE); }); bars = o[1]; all.push(...o); root.add(...o); }
  } };
}

/** Plain volumes that stand in for the building in the shadow map. */
function shade() {
  const S = new Shape(), o = { n: 28 };
  lathe(S, [[16.9, 5], [16.9, 9.1], [16.2, 9.1], [16.2, 16.3], [16.7, 16.4], [16.7, 16.9], [13.5, 16.9], [13.5, 26.6], [16, 26.6], [16, 28.5], [17, 28.8], [17, 29.2], [16.1, 29.2], [16.1, 30.2], [15, 30.2], [15, 29.3], [13.7, 29.3], [13.7, 33.2], [11.6, 34.6], [10.2, 35.4], [8.2, 37.2], [5.4, 38.9], [3, 40.1], [0.02, 40.2]], 0, 0, o);
  for (let i = 0; i < 24; i++) { const t = ((i + 0.5) * TAU) / 24; S.cyl(cos(t) * R.cols, sin(t) * R.cols, Y.walk, 26.6, 0.55, 0.5, 6, 0, 0, false); }
  for (const s of [1, -1]) {
    S.box(-11.5, 10.8, s * 29.7, 27.8, 12.4, 11.6, 0); S.box(4.9, 10.8, s * 30.85, 6.2, 12.4, 9.3, 0); S.box(4.1, 17.4, s * 31, 7.3, 1.6, 7.9, 0); S.cyl(4.1, s * 31, 17.6, 20.8, 1.1, 1, 8, 0);
    S.box(-0.4, 13.8, s * 21, 4.4, 1.5, 10.4, 0); for (const z of [18.35, 20.3, 22.3, 24.25]) S.cyl(-2.1, s * z, Y.terrace, 13, 0.3, 0.26, 6, 0, 0, false); for (const [a, b] of PIERS) S.box(FRONT - 0.25, 10.6, s * (a + b) / 2, 0.5, 4.2, b - a, 0);
    S.box(ELK.x, 8.9, s * ELK.z, 1.7, 1.2, 2.4, 0); elkShade(S, ELK.x, ELK.top, s * ELK.z, -s);
    { const z = s > 0 ? 30.54 : -31.48, t = -s * 10.2 * DEG; S.cyl(21.75, z, 6.4, 7.05, 1.7, 1.7, 8, 0); S.cyl(21.75, z, 7, 10, 0.62, 0.45, 6, 0); S.cyl(21.75, z, 10, 21.6, 0.17, 0.1, 5, 0); S.box(NICHE.x - 0.9, 10.6, s * NICHE.z, 0.6, 3.0, 1.7, 0); S.at(cos(t) * 16.66, 12.3, sin(t) * 16.66, -t); S.box(0, 0, 0, 0.34, 1.2, 0.34, 0); S.box(-0.25, -0.4, 0, 0.5, 0.08, 0.08, 0); S.at(0, 0, 0); for (const q of [-3.15, 3.15]) S.ball(NICHE.x + 0.5, 12.05, s * NICHE.z + q, 0.2, 0.24, 0.2, 6, 0); }
  }
  S.box(-19.6, 10.8, 0, 11.6, 12.4, 47.8, 0);
  return S;
}
/** Rail beside the steps, along x: two bars on posts. */
function rail(D: Shape, ax: number, ay: number, bx: number, by: number, z: number) {
  const n = 5;
  for (let i = 0; i <= n; i++) { const k = i / n, x = ax + (bx - ax) * k, y = ay + (by - ay) * k; D.beam([x, y, z], [x, y + 0.95, z], 0.05, IRON, O.BRONZE); }
  for (const h of [0.95, 0.78]) { D.beam([ax, ay + h, z], [bx, by + h, z], 0.06, IRON, O.BRONZE); D.beam([bx, by + h, z], [bx - 0.4, by + h, z], 0.06, IRON, O.BRONZE); }
}

/** Two flights of round steps with a landing between them, rails beside them. */
function terrace(B: Builder) {
  const D = B.draw, T = 1.4, up: Turn = { n: 44, t0: -T, t1: T };
  /** Steps in a curve, with a pale edge to each so they read from below. */
  const flight = (r: number, y: number, n: number, run: number, o: Turn) => { for (let i = 0; i < n; i++) { const q = r - run * i, h = y + 0.17 * i; lathe(D, [[q, h - 0.12], [q, h + 0.13]], RISE, 0, o); lathe(D, [[q, h + 0.13], [q + 0.025, h + 0.13], [q + 0.025, h + 0.17], [q - run, h + 0.17]], STEP, 0, o); } };
  lathe(D, [[ARC.terrace, Y.terrace], [R.base - 0.2, Y.terrace]], STEP, M.CONCRETE, up);
  flight(ARC.steps, Y.land, 10, 0.49, up);
  lathe(D, [[ARC.land, 5.2], [ARC.land, Y.land - 0.16]], LIME, O.ROUND, up);
  lathe(D, [[ARC.land, Y.land - 0.16], [ARC.land + 0.07, Y.land - 0.16], [ARC.land + 0.07, Y.land], [ARC.steps, Y.land]], STEP, M.CONCRETE, up);
  flight(ARC.front, Y.land - 1.02, 6, 0.5, { n: 14, t0: -ARC.open, t1: ARC.open });
  apron(B, R.hall - 0.2, Y.terrace, ARC.terrace, Y.terrace, -T, T); apron(B, ARC.terrace, Y.terrace, ARC.steps, Y.land, -T, T); apron(B, ARC.steps, Y.land, ARC.land, Y.land, -T, T); apron(B, ARC.land, Y.land, ARC.front, Y.land - 1.02, -ARC.open, ARC.open);
  for (const s of [1, -1]) {
    // The terrace carries on along the arcade, and the landing in front of the pavilion.
    B.box(3.55, 6.9, s * 21, 3.4, 3.4, 10.2, STEP, M.CONCRETE, 'b');
    B.floors.quad(B.world(-2.6, Y.terrace, s * 15.6), B.world(5.25, Y.terrace, s * 15.6), B.world(5.25, Y.terrace, s * 26.1), B.world(-2.6, Y.terrace, s * 26.1), 0.3);
    B.box(10.2, 6.05, s * 30.7, 4.5, 1.7, 9.3, STEP, M.CONCRETE, 'b');
    // A clipped hedge keeps people off the edge; under it a band of running waves.
    B.box(4.85, Y.terrace + 0.36, s * 22.9, 0.7, 0.72, 6.4, 0x5d7a45, M.FOLIAGE, 'b'); const w: Face = (a, y, o) => [5.26 + o, y, s * 22.9 + 3.2 - a]; for (let i = 0; i < 4; i++) pics(D, w, i * 1.6, (i + 1) * 1.6, 8.16, 8.54, 0, cut('scroll'), O.RELIEF, 1);
    // Walls at the ends of the front steps.
    const t = s * (ARC.open + 0.012), p = (r: number): [number, number] => [cos(t) * r, sin(t) * r];
    for (const [r, y] of [[29.6, 7.35], [30.6, 7.0], [31.6, 6.65], [32.4, 6.3]] as const) { const [x, z] = p(r); D.at(x, 0, z, -t); D.box(0, (y + 5.2) / 2, 0, 1.02, y - 5.2, 0.5, LIME, 0, 'b'); }
    D.at(0, 0, 0);
    B.block([[p(29.1)[0], p(29.1)[1] - 0.25 * s], [p(32.9)[0], p(32.9)[1] - 0.25 * s], [p(32.9)[0], p(32.9)[1] + 0.25 * s], [p(29.1)[0], p(29.1)[1] + 0.25 * s]], 5, 7.35);
    rail(D, 24.6, Y.land, 19.9, Y.terrace, s * 3.3); rail(D, 32.2, 5.95, 28.9, Y.land, s * 3.3); B.fence(24.6, s * 3.3, 19.6, s * 3.3, Y.land - 0.3, Y.terrace + 0.95); B.fence(32.2, s * 3.3, 28.9, s * 3.3, 5.6, Y.land + 0.95);
  }
  ring(B, ARC.land - 0.5, ARC.land, 5, Y.land, { t0: ARC.open, t1: T }); ring(B, ARC.land - 0.5, ARC.land, 5, Y.land, { t0: -T, t1: -ARC.open });
}
/** The way in: a deep moulded arch with its inscription, and the bronze door with both leaves open. */
function doorway(D: Shape) {
  const f = outerFace(R.base, 0), h = WAY.half, y0 = Y.terrace, sp = GATE.spring, a = GATE.out, n = 18, top = 15.42, E = Array.from({ length: n + 1 }, (_, i) => PI * (1 - i / n));
  // Wall over and beside the arch.
  for (let i = 0; i < n; i++) { const p = (e: number) => [cos(e) * a, sp + sin(e) * a], [s0, h0] = p(E[i]), [s1, h1] = p(E[i + 1]); D.quad(f(s0, h0, 0), f(s1, h1, 0), f(s1, top, 0), f(s0, top, 0), LIME, O.ROUND); }
  for (const d of [-1, 1]) { plate(D, f, d > 0 ? a : -3.15, d > 0 ? 3.15 : -a, sp, top, 0, LIME, O.ROUND, 2); plate(D, f, d > 0 ? a : -2.16, d > 0 ? 2.16 : -a, y0 - 0.4, sp, 0, LIME, O.PLAIN); }
  // Splayed sides in three steps, the last one down to the bronze.
  const edge = (r: number, o: number | null) => [[-r, y0], ...E.map((e) => [cos(e) * r, sp - (o === null ? 0.1 : 0) + sin(e) * r]), [r, y0]].map(([s, y]) => (o === null ? [GATE.x, y, -s] : f(s, y, o))), band = (p: number[][], q: number[][], c: number) => { for (let i = 0; i + 1 < p.length; i++) D.quad(q[i], q[i + 1], p[i + 1], p[i], c); };
  band(edge(a, 0), edge(a - 0.1, -0.16), PALE); band(edge(a - 0.1, -0.16), edge(a - 0.18, -0.18), TRIM); band(edge(a - 0.18, -0.18), edge(h + 0.02, null), PALE);
  // Inscription round the arch, a fine line outside it, the keystone.
  const P = (r: number, e: number, o = 0.015) => f(cos(e) * r, sp + sin(e) * r, o), N = 12;
  for (const [n0, e0, e1] of [['arc0', 0.955, 0.56], ['arc1', 0.44, 0.045]] as [Cut, number, number][]) for (let i = 0; i < N; i++) { const p = PI * (e0 + ((e1 - e0) * i) / N), q = PI * (e0 + ((e1 - e0) * (i + 1)) / N); pic(D, [P(2.3, p), P(2.3, q), P(2.72, q), P(2.72, p)], cut(n0), O.RELIEF, [i / N, 0, (i + 1) / N, 1]); }
  for (let i = 0; i < n; i++) D.quad(P(2.93, E[i], 0.012), P(2.93, E[i + 1], 0.012), P(2.97, E[i + 1], 0.012), P(2.97, E[i], 0.012), JOINT);
  { const k = (o: number, q = o) => [f(-0.3, sp + a - 0.04, o), f(0.3, sp + a - 0.04, o), f(0.42, 15.62, q), f(-0.42, 15.62, q)], c = k(0.16), b = k(-0.1, 0); pic(D, c, cut('key'), O.RELIEF); for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; D.quad(b[i], b[j], c[j], c[i], TRIM); } }
  // Bronze: strips at both sides, a half round light above, two leaves folded back.
  const w: Face = (s, y, o) => [GATE.x + o, y, -s], g = WAY.gap, K = 14, S = Array.from({ length: K + 1 }, (_, i) => -h * cos((i / K) * PI)), hi = (s: number) => 12.85 + sqrt(max(0, h * h - s * s));
  pics(D, w, -h, -g, y0, WAY.head, 0, cut('strip'), O.CAST, 1); pics(D, w, g, h, y0, WAY.head, 0, cut('strip'), O.CAST, 1);
  for (let i = 0; i < K; i++) { const q = [[S[i], WAY.head], [S[i + 1], WAY.head], [S[i + 1], hi(S[i + 1])], [S[i], hi(S[i])]]; spot(D, q.map(([s, y]) => w(s, y, 0)), q.map(([s, y]) => [(s + h) / (2 * h), (y - WAY.head) / 2.424]), cut('fan'), O.CAST); }
  bar(D, w, -g, g, WAY.head - 0.05, WAY.head + 0.04, -0.08, 0.05, BRONZE, O.BRONZE); D.ball(GATE.x + 0.07, 12.24, 0, 0.09, 0.17, 0.1, 8, 0x4a4a38, O.BRONZE);
  for (const d of [-1, 1]) {
    bar(D, w, d * g - 0.045, d * g + 0.045, y0, WAY.head, -0.08, 0.05, BRONZE, O.BRONZE);
    const side = [[14.2, y0, -1.68], [GATE.x, y0, -1.68], [GATE.x, 14.5, -1.68], [14.2, 14.5, -1.68]]; if (d > 0) D.quad(side[0], side[1], side[2], side[3], TRIM); else { const m = side.map(([x, y, z]) => [x, y, -z]); D.quad(m[1], m[0], m[3], m[2], TRIM); }
    const A = (y: number) => [GATE.x - 0.06, y, -d * g], Z = (y: number) => [GATE.x - 1.04, y, -d * (g + 0.17)], lo = y0 + 0.1, up = WAY.head - 0.06; pic(D, d > 0 ? [Z(lo), A(lo), A(up), Z(up)] : [A(lo), Z(lo), Z(up), A(up)], cut('leaf'), O.CAST);
    D.beam(Z(lo), Z(up), 0.07, BRONZE, O.BRONZE); D.beam([GATE.x - 0.88, 10.0, -d * (g + 0.06)], [GATE.x - 0.88, 10.5, -d * (g + 0.06)], 0.035, 0x8a7440, O.BRONZE);
  }
  D.quad([11.2, y0 + 0.05, h + 0.1], [R.base + 0.25, y0 + 0.05, h + 0.1], [R.base + 0.25, y0 + 0.05, -h - 0.1], [11.2, y0 + 0.05, -h - 0.1], STEP); D.quad([R.base + 0.25, y0, h + 0.1], [R.base + 0.25, y0, -h - 0.1], [R.base + 0.25, y0 + 0.05, -h - 0.1], [R.base + 0.25, y0 + 0.05, h + 0.1], RISE);
  // Open to the public, says a small stand.
  pic(D, [w(1.72, 9.1, 1.36), w(2.12, 9.1, 1.36), w(2.12, 9.65, 1.28), w(1.72, 9.65, 1.28)], cut('card'), O.SIGN); D.quad(w(2.12, 9.1, 1.35), w(1.72, 9.1, 1.35), w(1.72, 9.65, 1.27), w(2.12, 9.65, 1.27), IRON); for (const s of [1.76, 2.08]) { D.beam(w(s, 8.6, 1.36), w(s, 9.62, 1.23), 0.03, IRON); D.beam(w(s, 8.6, 0.95), w(s, 9.55, 1.21), 0.03, IRON); }
}

/** Windows of the base, in degrees from the door on either side. */
const PANES = [30, 44.5, 75];
/** Sides, sill and head of an opening of half width a, and dark glass with iron bars at its back. */
function pane(D: Shape, f: Face, a: number, lo: number, hi: number, deep: number, bars: number[]) {
  const d = -deep; D.quad(f(-a, lo, 0), f(-a, lo, d), f(-a, hi, d), f(-a, hi, 0), PALE); D.quad(f(a, lo, d), f(a, lo, 0), f(a, hi, 0), f(a, hi, d), PALE); D.quad(f(-a, lo, 0), f(a, lo, 0), f(a, lo, d), f(-a, lo, d), TRIM); D.quad(f(-a, hi, d), f(a, hi, d), f(a, hi, 0), f(-a, hi, 0), TRIM);
  plate(D, f, -a, a, lo, hi, d, 0x161c20, O.GLASS); for (const s of [-a + 0.045, 0, a - 0.045]) bar(D, f, s - 0.045, s + 0.045, lo, hi, d, d + 0.06, IRON); for (const y of [lo + 0.045, ...bars, hi - 0.045]) bar(D, f, -a, a, y - 0.045, y + 0.045, d, d + 0.06, IRON);
}
/** The round base: a roll at its foot, six courses of raised blocks with narrow windows, the carved band, a cornice black with weather. */
function* base(H: Halves) {
  const all = { n: 72 }, d1 = 2.16 / R.base, hw = 0.53 / R.base, y0 = 9.87, c = 0.515, back = R.base - 0.05, END = 104 * DEG, b0 = 9.7 * DEG;
  // A fat half-round roll lies along the foot of the wall and ends in a half ball on both sides of the door.
  round(H, Array.from({ length: 9 }, (_, k): [number, number] => { const e = -PI / 2 + (k / 8) * PI; return [R.base + 0.1 + cos(e) * 0.28, 8.87 + sin(e) * 0.28]; }), TRIM, 0, { n: 68, t0: b0, t1: TAU - b0, smooth: true }); round(H, [[R.base + 0.1, 9.15], [R.base, 9.15]], TRIM, 0, { n: 68, t0: b0, t1: TAU - b0 }); for (const s of [1, -1]) H[0].ball(cos(b0) * (R.base + 0.1), 8.87, s * sin(b0) * (R.base + 0.1), 0.28, 0.28, 0.28, 12, TRIM);
  round(H, [[R.base, 7.8], [R.base, y0]], LIME, O.ROUND, { n: 72, t0: d1, t1: TAU - d1 }); round(H, [[R.base, y0], [R.base, 12.95]], LIME, O.ROUND, { n: 30, t0: END, t1: TAU - END });
  /** What is left of a stretch of wall once the windows are taken out, on one side of the door. */
  const left = (a: number, b: number, s: number) => { let L: [number, number][] = [[a, b]]; for (const w of PANES) { const p = w * DEG - hw, q = w * DEG + hw; L = L.flatMap(([u, v]): [number, number][] => (q <= u || p >= v ? [[u, v]] : [[u, min(v, p)], [max(u, q), v]])).filter(([u, v]) => v - u > 0.004); } return L.map(([u, v]): [number, number] => (s > 0 ? [u, v] : [-v, -u])); };
  for (const s of [1, -1]) {
    const span = (y: number, z: number, L: [number, number][]) => { for (const [u, v] of L) round(H, [[back, y], [back, z]], JOINT, 0, { n: max(1, ceil((v - u) / 0.09)), t0: u, t1: v }); };
    span(y0, y0 + c, [s > 0 ? [d1, END] : [-END, -d1]]); span(y0 + c, 12.95, left(d1, END, s));
    for (let j = 0; j < 6; j++) for (let i = 0; i < 28; i++) {
      const m = (i * 4 + (j % 2) * 2) * DEG, u0 = max(d1, m - 2 * DEG), u1 = min(END, m + 2 * DEG); if (u1 - u0 < 0.012) continue;
      for (const [p, q] of j ? left(u0, u1, s) : [s > 0 ? [u0, u1] : [-u1, -u0]]) {
        if (q - p < 0.012) continue;
        const a = p + 0.0013, b = q - 0.0013, lo = y0 + j * c + 0.02, up = y0 + (j + 1) * c - 0.02, P = (t: number, y: number, r: number) => [cos(t) * r, y, sin(t) * r], e = 0.0016, r1 = R.base + 0.015, h = [0xd3c9b8, 0xd8cebd, 0xccc2b0, 0xd5cbbc][(i * 7 + j * 3 + (s > 0 ? 1 : 0)) % 4];
        const D = half(H, m), o = [P(b, lo, back), P(a, lo, back), P(a, up, back), P(b, up, back)], k = [P(b - e, lo + 0.025, r1), P(a + e, lo + 0.025, r1), P(a + e, up - 0.025, r1), P(b - e, up - 0.025, r1)];
        D.quad(k[0], k[1], k[2], k[3], h); for (let n = 0; n < 4; n++) { const v = (n + 1) % 4; D.quad(o[n], o[v], k[v], k[n], h); }
      }
    }
    yield; for (const w of PANES) pane(half(H, w * DEG), outerFace(R.base, s * w * DEG), 0.53, y0 + c, 12.95, 0.32, []);
  }
  round(H, [[15.8, 7.9], [15.8, 16.1]], JOINT, 0, { n: 72, t0: d1, t1: TAU - d1 }); // nothing but stone behind any hairline between two pieces
  const d2 = 3.13 / R.base; round(H, [[R.base, 12.95], [R.base, 13.85]], LIME, O.ROUND, { n: 70, t0: d2, t1: TAU - d2 }); round(H, [[back - 0.01, 12.95], [R.base, 12.95]], JOINT, 0, { n: 72, t0: d1, t1: TAU - d1 }); round(H, [[R.base, y0], [back - 0.01, y0]], JOINT, 0, { n: 72, t0: d1, t1: TAU - d1 });
  // The carved band starts where the arch over the door leaves off: war to the right, peace to the left.
  const f = outerFace(R.base, 0), L = 6.2, S0 = 2.05, END2 = PI * R.base, near = (y: number) => sqrt(3.2 ** 2 - (y - GATE.spring) ** 2), ya = 13.85, yb = 15.42;
  for (const s of [1, -1]) for (let k = 0; k < 8; k++) for (let i = 0; i < 6; i++) {
    const a = S0 + L * (k + i / 6), b = min(END2, S0 + L * (k + (i + 1) / 6)), n = cut(`f${(k % 4) + (s > 0 ? 0 : 4)}` as Cut), rows = k || i > 1 ? 1 : 4; if (a >= END2) continue;
    for (let j = 0; j < rows; j++) {
      const h0 = ya + ((yb - ya) * j) / rows, h1 = ya + ((yb - ya) * (j + 1)) / rows, q = [[max(a, near(h0)), h0], [max(b, near(h0)), h0], [max(b, near(h1)), h1], [max(a, near(h1)), h1]], uv = q.map(([t, y]) => { const u = (t - S0 - L * k) / L; return [s > 0 ? u : 1 - u, (y - ya) / (yb - ya)]; }), p = q.map(([t, y]) => f(s * t, y, 0.02)), D = half(H, (a + b) / 2 / R.base);
      if (s > 0) spot(D, p, uv, n, O.RELIEF); else spot(D, [p[1], p[0], p[3], p[2]], [uv[1], uv[0], uv[3], uv[2]], n, O.RELIEF);
    }
  }
  round(H, [[R.base, 15.42], [16.25, 15.45], [16.25, 15.58], [R.base, 15.62], [R.base, 15.72]], TRIM, 0, all); round(H, [[R.base, 15.72], [16.36, 15.82], [16.54, 15.88], [16.64, 16.0]], TRIM, 0, all); round(H, [[16.64, 16.0], [16.62, 16.12], [16.48, 16.2], [16.3, 16.22]], SOOT, 0, all);
  round(H, [[16.3, 16.22], [16.3, Y.walk - 0.02]], LIME, O.ROUND, all); round(H, [[16.3, Y.walk - 0.02], [16.24, Y.walk], [R.drum - 0.2, Y.walk]], STEP, 0, all); yield;
}

/** Twenty-four plain columns, behind them the drum with its tall windows, a band of discs, seated figures in panels, and over them the ring with the inscription. */
function* drum(H: Halves) {
  for (let i = 0; i < 24; i++) {
    const t = (i + 0.5) * 15 * DEG, x = cos(t) * R.cols, z = sin(t) * R.cols, T = { n: 14, cx: x, cz: z }, D = half(H, t);
    D.at(x, 0, z, -t); D.box(0, 17.05, 0, 1.62, 0.3, 1.62, TRIM, 0, 'b'); D.box(0, 26.48, 0, 1.42, 0.24, 1.42, PALE, 0, 't'); D.at(0, 0, 0);
    lathe(D, [[0.74, 17.2], [0.79, 17.3], [0.74, 17.42], [0.63, 17.46], [0.6, 17.54], [0.575, 17.62]], TRIM, 0, { ...T, smooth: true }); lathe(D, [[0.565, 17.62], [0.568, 19.6], [0.54, 23], [0.485, 25.8]], PALE, 0, { ...T, smooth: true });
    lathe(D, [[0.485, 25.8], [0.535, 25.84], [0.535, 25.92], [0.485, 25.96], [0.485, 26.08], [0.6, 26.24], [0.69, 26.33], [0.69, 26.37]], TRIM, 0, T); if (i % 8 === 7) yield;
  }
  const r = 13.44, w = 0.85, hw = w / r, all = { n: 72 };
  for (let k = 0; k < 12; k++) {
    const t = k * 30 * DEG, f = outerFace(r, t), hi = 21.6, D = half(H, t); lathe(half(H, t + 15 * DEG), [[r, 16.8], [r, hi]], LIME, O.ROUND, { n: 5, t0: t + hw, t1: t + 30 * DEG - hw }); plate(D, f, -w, w, 16.8, 17.0, 0, LIME); pane(D, f, w, 17.0, hi, 0.38, [18.55, 20.08]);
    for (const d of [-1, 1]) bar(D, f, d > 0 ? w : -w - 0.36, d > 0 ? w + 0.36 : -w, 16.9, 21.95, -0.02, 0.07, TRIM); bar(D, f, -w, w, hi, 21.95, -0.02, 0.07, TRIM); bar(D, f, -w - 0.4, w + 0.4, 21.95, 22.03, -0.02, 0.11, PALE);
  }
  yield; round(H, [[12.95, 16.8], [12.95, 29.3]], JOINT, 0, all); round(H, [[r, 21.6], [r, 22.32], [13.51, 22.32]], LIME, O.ROUND, all);
  for (let k = 0; k < 24; k++) {
    const t = k * 15 * DEG, f = outerFace(13.5, t), h = 7.5 * DEG * 13.5, D = half(H, t); pics(D, f, -h, h, 22.32, 23.08, 0, cut('discs'), O.RELIEF, 3);
    pics(D, f, -0.86, 0.86, 23.95, 25.65, 0.03, cut(`p${(k * 3) % 4}` as Cut), O.RELIEF, 2); for (const [a, b, y, z] of [[-0.99, 0.99, 23.82, 23.95], [-0.99, 0.99, 25.65, 25.78], [-0.99, -0.86, 23.95, 25.65], [0.86, 0.99, 23.95, 25.65]]) bar(D, f, a, b, y, z, 0, 0.09, TRIM); pics(D, outerFace(13.5, t + 7.5 * DEG), -0.34, 0.34, 23.95, 25.65, 0.03, cut('palm'), O.RELIEF, 1);
    // Ceiling between the columns: a rose in a sunk square, a long panel under the beam.
    const q = (p: number, s: number, y: number) => [cos(t) * p + sin(t) * s, y, sin(t) * p - cos(t) * s]; pic(D, [q(13.96, -0.45, 26.94), q(13.96, 0.45, 26.94), q(14.86, 0.45, 26.94), q(14.86, -0.45, 26.94)], cut('soffit'), O.RELIEF); { const u = t + 7.5 * DEG; D.at(cos(u) * 14.4, 26.78, sin(u) * 14.4, -u); D.box(0, 0, 0, 1.0, 0.34, 0.7, TRIM, 0, 'tfk'); D.at(0, 0, 0); } D.quad(q(15.12, -1.05, 26.59), q(15.12, 1.05, 26.59), q(15.68, 1.05, 26.59), q(15.68, -1.05, 26.59), 0xb5a98f);
  }
  yield;
  round(H, [[13.5, 23.08], [13.64, 23.14], [13.72, 23.28], [13.72, 23.36], [13.58, 23.44], [13.5, 23.46]], TRIM, 0, all); round(H, [[13.5, 23.46], [13.5, 26.02]], LIME, 0, all); round(H, [[13.5, 26.02], [13.62, 26.06], [13.68, 26.2], [13.92, 26.36], [13.92, 26.96]], TRIM, 0, all);
  const low = { n: 72, flip: true }; round(H, [[14.92, 26.95], [13.9, 26.95]], 0xc6baa1, 0, low); round(H, [[14.9, 26.6], [14.9, 26.96]], TRIM, 0, low); round(H, [[15.9, 26.6], [14.9, 26.6]], TRIM, 0, low);
  round(H, [[15.9, 26.6], [15.9, 26.95], [15.95, 26.97], [15.95, 27.32], [16.03, 27.37], [16.03, 27.43], [15.92, 27.47]], TRIM, 0, all); round(H, [[15.92, 27.47], [15.92, 28.36]], 0xd2c6b2, 0, all);
  for (const [n, a] of [['words0', 69.5], ['words1', -13.5]] as [Cut, number][]) for (let i = 0; i < 24; i++) { const h = (83 / 48) * DEG * 15.93, t = (a - ((i + 0.5) * 83) / 24) * DEG; pics(half(H, t), outerFace(15.93, t), -h, h, 27.55, 28.27, 0.01, cut(n), O.RELIEF, 1, [i / 24, 0, (i + 1) / 24, 1]); }
  round(H, [[15.92, 28.36], [16.06, 28.42], [16.06, 28.5], [16.1, 28.5], [16.1, 28.76], [16.36, 28.78]], TRIM, 0, all); for (let i = 0; i < 260; i++) { const t = (i - 129.5) * 0.9 * DEG, D = half(H, t); D.at(cos(t) * 16.2, 28.63, sin(t) * 16.2, -t); D.box(0, 0, 0, 0.22, 0.24, 0.15, PALE, 0, 'tk'); D.at(0, 0, 0); }
  round(H, [[16.36, 28.78], [16.46, 28.84], [16.86, 28.92], [16.95, 29.02]], TRIM, 0, all); round(H, [[16.95, 29.02], [16.98, 29.14], [16.86, Y.eave - 0.02], [16.2, Y.eave + 0.04]], SOOT, 0, all); yield;
}

/** Parapet, attic, the stepped rings and the low stone dome with its skylight. */
function crown(D: Shape) {
  const all = { n: 72 }, S = 13.3, cy = 26.72;
  lathe(D, [[16.2, Y.eave], [16.2, 30.18]], LIME, O.ROUND, all); lathe(D, [[16.2, 30.18], [16.16, 30.25], [14.95, 30.25], [14.95, 30.08], [15.05, 30.05], [15.05, 29.3]], SOOT, 0, all); lathe(D, [[15.05, 29.3], [13.6, 29.3]], ROOF, 0, all);
  lathe(D, [[13.62, 29.3], [13.62, 32.36]], LIME, O.ROUND, all); lathe(D, [[13.62, 32.36], [13.7, 32.42], [13.76, 32.6], [13.9, 32.74], [13.92, 32.94]], TRIM, 0, all); lathe(D, [[13.92, 32.94], [13.85, 33.14], [12.45, 33.2]], SOOT, 0, all);
  for (const [r, a, b] of [[12.45, 33.2, 34.1], [11.65, 34.1, 34.75], [10.95, 34.75, 35.4]]) { lathe(D, [[r, a], [r, b - 0.04]], 0xb0a795, O.ROUND, all); lathe(D, [[r, b - 0.04], [r - 0.05, b], [r - 0.8, b]], 0x9a907d, 0, all); }
  lathe(D, Array.from({ length: 9 }, (_, i): [number, number] => { const r = 10.15 - (i / 8) * 7.1; return [r, cy + sqrt(S * S - r * r)]; }), DOME, O.ROUND, { n: 72, smooth: true });
  lathe(D, [[3.05, 39.55], [3.05, 40.1], [2.75, 40.1]], TRIM, 0, { n: 36 });
}

const NICHE = { x: 8.0, z: 30.85, half: 4.65, a: 1.65, foot: 8.62, spring: 12.98 };
/** String course and parapet of the low walls: plain stone, black on top. */
function ledge(D: Shape, f: Face, a: number, b: number) {
  bar(D, f, a, b, 13.42, 13.54, 0, 0.1, TRIM); bar(D, f, a, b, 13.54, 13.63, 0, 0.16, SOOT); coping(D, f, a, b);
}
/** Top of a wall, and the back of the parapet as seen from the roof. */
function coping(D: Shape, f: Face, a: number, b: number) { bar(D, f, a, b, 16.62, 16.85, -0.45, 0.01, 0xc4b9a1); D.quad(f(b, 16.55, -0.45), f(a, 16.55, -0.45), f(a, 16.85, -0.45), f(b, 16.85, -0.45), LIME); }
/** One wing: a long low block with a pavilion at its park end, a deep niche in its front, steps and a stone tripod on its roof. s is 1 to the south. */
function wing(D: Shape, s: number) {
  const z0 = 26.2, z1 = 35.5, top = 16.7, x0 = -25.4, x1 = NICHE.x, zi = 23.9, { a, foot, spring: sp, half } = NICHE, cz = s * NICHE.z;
  const side: Face = flatFace(s > 0 ? x0 : x1, s * z1, s > 0 ? 0 : PI), L = x1 - x0, face = flatFace(x1, cz, -PI / 2);
  plate(D, side, 0, L, 5, top, 0, LIME, O.FLAT); ledge(D, side, 0, L);
  archWall(D, face, -half, half, 5, top, { a, y0: foot, spring: sp, deep: 0.3, side: PALE, sideCode: 0, n: 18 }, LIME, O.FLAT, 1); niche(D, face, a, foot, sp, 0.3, 0xc9bda3, 0, 0xd2c7af, 0, 14);
  // The string course climbs over the arch as a hood; an impost at either side.
  const g = (r: number, e: number, o: number) => face(cos(e) * r, sp + sin(e) * r, o), e0 = asin(0.52 / 2.3), N = 18;
  for (let i = 0; i < N; i++) { const p = PI - e0 - ((PI - 2 * e0) * i) / N, q = PI - e0 - ((PI - 2 * e0) * (i + 1)) / N; for (const [r0, r1, o0, o1, c] of [[2.2, 2.32, 0, 0.1, TRIM], [2.32, 2.41, 0.1, 0.16, SOOT]]) { D.quad(g(r0, p, o1), g(r0, q, o1), g(r1, q, o1), g(r1, p, o1), c); D.quad(g(r0, p, o0), g(r0, q, o0), g(r0, q, o1), g(r0, p, o1), c); if (r1 > 2.4) D.quad(g(r1, p, o1), g(r1, q, o1), g(r1, q, 0), g(r1, p, 0), c); } }
  for (const d of [-1, 1]) { const u = (p: number, q: number): [number, number] => (d > 0 ? [p, q] : [-q, -p]); for (const [y, z, o, c] of [[13.42, 13.54, 0.1, TRIM], [13.54, 13.63, 0.16, SOOT]]) bar(D, face, ...u(2.24, half), y, z, 0, o, c); bar(D, face, ...u(a - 0.02, 2.36), 12.74, 12.88, -0.25, 0.1, TRIM); bar(D, face, ...u(a - 0.05, 2.4), 12.88, 12.97, -0.25, 0.15, PALE); }
  coping(D, face, -half, half);
  // It stands on a plinth with a band of running waves along the top; steps lead up to it from the terrace.
  for (const d of [-1, 1]) { const u = (p: number, q: number): [number, number] => (d > 0 ? [p, q] : [-q, -p]), [a0, a1] = u(2.15, half + 0.12); bar(D, face, a0, a1, 5, 8.14, 0, 0.12, LIME, O.FLAT, 1); bar(D, face, a0, a1, 8.14, 8.6, 0, 0.14, TRIM); for (let k = 0; k < 2; k++) pics(D, face, a0 + ((a1 - a0) * k) / 2, a0 + ((a1 - a0) * (k + 1)) / 2, 8.2, 8.54, 0.15, cut('scroll'), O.RELIEF, 1); }
  { const out = flatFace(s > 0 ? x0 : x1, s * z1, s > 0 ? 0 : PI), from = s > 0 ? L - 12 : 0; bar(D, out, from, from + 12, 5, 8.6, 0, 0.12, LIME, O.FLAT, 2); for (let k = 0; k < 4; k++) pics(D, out, from + k * 3, from + k * 3 + 3, 8.2, 8.54, 0.13, cut('scroll'), O.RELIEF, 1); }
  // Granite under the bronze, a pedestal with wreaths before it, a round bench at its foot.
  D.box(x1 - 0.7, 8.88, cz, 1.46, 0.52, a * 2, 0x5f4b48, 0, 'bk'); D.box(x1 + 0.2, 7.7, cz, 0.62, 1.84, 4.0, TRIM, 0, 'bk'); D.box(x1 + 0.22, 8.57, cz, 0.74, 0.1, 4.1, PALE, 0, 'bk'); const w: Face = (q, y, o) => [x1 + 0.52 + o, y, cz - q]; for (const q of [-1.6, 1.6]) pics(D, w, q - 0.23, q + 0.23, 7.95, 8.41, 0, cut('wreath'), O.RELIEF, 1);
  D.box(x1 + 0.85, 6.96, cz, 0.7, 0.14, 4.9, TRIM, 0, 'b'); D.tube([[x1 + 0.8, 7.22, cz - 2.3], [x1 + 0.8, 7.22, cz + 2.3]], [0.22, 0.22], 10, PALE);
  // Wall towards the gallery and the court, the back of the pavilion over the wing.
  const xc = -2.5, inner = flatFace(s > 0 ? x1 : xc, s * z0, s > 0 ? PI : 0), court = flatFace(s > 0 ? xc : -13.8, s * zi, s > 0 ? PI : 0), end = flatFace(xc, s > 0 ? z0 : -zi, -PI / 2);
  for (const [q, l] of [[inner, x1 - xc], [court, 11.3], [end, z0 - zi]] as [Face, number][]) { plate(D, q, 0, l, 5, top, 0, LIME, O.FLAT); ledge(D, q, 0, l); }
  D.box((x0 + xc) / 2, 16.3, s * (zi + z1) / 2, xc - x0, 0.6, z1 - zi, ROOF, 0, 'bfklr'); D.box((xc + x1) / 2, 16.3, s * (z0 + z1) / 2, x1 - xc, 0.6, z1 - z0, ROOF, 0, 'bfklr');
  for (const x of [-19.5, -12, -6]) { D.box(x, 16.85, s * 30.6, 2.6, 0.5, 1.7, TRIM, 0, 'b'); D.box(x, 17.13, s * 30.6, 2.3, 0.08, 1.4, 0x394449, O.GLASS, 'b'); }
  const cx = 4.1; for (const [y, h, a0, b0, c, m] of [[16.75, 0.32, 6.9, 8.2, TRIM, 0], [17.07, 0.1, 7.1, 8.4, SOOT, 0], [17.17, 0.4, 5.5, 6.7, LIME, O.FLAT], [17.57, 0.36, 4.0, 4.6, LIME, O.FLAT], [17.93, 0.52, 2.0, 2.1, TRIM, 0]]) D.box(cx, y + h / 2, cz, a0, h, b0, c, m, 'b');
  tripod(D, cx, 18.45, cz);
}
/** Stone bowl on four lion legs with rams' heads, garlands between them. */
function tripod(D: Shape, x: number, y: number, z: number) {
  const T = { n: 14, cx: x, cz: z }, c = 0xd3c5a8, ball = (p: number[], a: number, b: number, d: number, n: number) => D.ball(p[0], p[1], p[2], a, b, d, n, c); lathe(D, [[0.34, y], [0.3, y + 0.12], [0.22, y + 0.3], [0.2, y + 0.6], [0.32, y + 0.75]], c, 0, T); lathe(D, [[0.3, y + 0.7], [0.55, y + 0.85], [0.72, y + 1.12], [0.76, y + 1.32], [0.84, y + 1.4], [0.84, y + 1.48], [0.7, y + 1.5], [0.55, y + 1.36], [0.02, y + 1.3]], c, 0, T);
  for (let i = 0; i < 4; i++) {
    const t = PI / 4 + (i * PI) / 2, u = cos(t), v = sin(t), P = (r: number, h: number, s = 0) => [x + u * r - v * s, y + h, z + v * r + u * s]; D.tube([P(0.74, 0.05), P(0.6, 0.12), P(0.6, 0.4), P(0.74, 0.8), P(0.76, 1.12)], [0.11, 0.1, 0.1, 0.17, 0.12], 7, c); ball(P(0.86, 1.22), 0.14, 0.17, 0.14, 7); ball(P(0.98, 1.1), 0.08, 0.1, 0.08, 6); for (const d of [-1, 1]) ball(P(0.86, 1.22, d * 0.16), 0.09, 0.1, 0.06, 6);
    for (let k = 1; k < 5; k++) { const e = t + (k / 5) * (PI / 2); ball([x + cos(e) * 0.76, y + 1.12 - sin((k / 5) * PI) * 0.24, z + sin(e) * 0.76], 0.09, 0.08, 0.09, 5); }
  }
}

function window(D: Shape, f: Face, s: number, y: number, w: number, h: number) {
  bar(D, f, s - w / 2 - 0.2, s + w / 2 + 0.2, y - 0.18, y, 0, 0.18, PALE); bar(D, f, s - w / 2 - 0.2, s + w / 2 + 0.2, y + h, y + h + 0.24, 0, 0.14, PALE);
  for (const k of [-1, 1]) bar(D, f, s + k * (w / 2 + 0.1) - 0.1, s + k * (w / 2 + 0.1) + 0.1, y, y + h, 0, 0.1, PALE);
  plate(D, f, s - w / 2, s + w / 2, y, y + h, 0.03, 0x232a2c, O.GLASS);
  bar(D, f, s - 0.04, s + 0.04, y, y + h, 0.03, 0.07, IRON); for (const k of [1 / 3, 2 / 3]) bar(D, f, s - w / 2, s + w / 2, y + h * k - 0.035, y + h * k + 0.035, 0.03, 0.07, IRON);
}
/** All the plain windows: along the wings, on the courts and at the back. */
function windows(D: Shape) {
  for (const s of [1, -1]) {
    const side = flatFace(s > 0 ? -25.4 : 8, s * 35.5, s > 0 ? 0 : PI), court = flatFace(s > 0 ? -2.5 : -13.8, s * 23.9, s > 0 ? PI : 0);
    for (let i = 0; i < 8; i++) window(D, side, s > 0 ? 2.6 + i * 2.95 : 30.8 - i * 2.95, 9.6, 1.5, 3.9);
    for (let i = 0; i < 3; i++) window(D, court, 2.2 + i * 3.4, 9.6, 1.5, 3.9);
  }
  const back = flatFace(-25.4, -35.5, PI / 2), mid = flatFace(-26.1, -7.6, PI / 2);
  for (const z of [16, 19.4, 22.8, 26.2, 29.6, 33]) for (const s of [1, -1]) window(D, back, s * z + 35.5, 9.6, 1.5, 3.9);
  for (const z of [2.9, 12.3]) window(D, mid, z, 9.6, 1.7, 3.9);
}
/** Middles of the five openings in the front of a gallery, metres from the axis of the building, and half their width. */
const OPEN = [17.25, 19.2, 21.15, 23.1, 25.05], HALF = 0.55, FRONT = 1.6;
/** The pieces of wall between them. */
const PIERS = [15.9, ...OPEN.flatMap((c) => [c - HALF, c + HALF]), 26.2].reduce<[number, number][]>((o, z, i, a) => (i % 2 ? o : [...o, [z, a[i + 1]]]), []);
/** Gallery between rotunda and pavilion: to the park five tall openings with glass above and doors folded back below, to the court four columns. One can walk through. */
function gallery(D: Shape, s: number) {
  const za = 15.9, zb = 26.2, m = (za + zb) / 2, l = zb - za, x = FRONT, w: Face = s > 0 ? (q, y, o) => [x + o, y, zb - q] : (q, y, o) => [x + o, y, -za - q];
  for (const [a, b] of PIERS) { const c = s * (a + b) / 2; D.box(x - 0.25, 10.55, c, 0.5, 4.22, b - a, LIME, O.FLAT, 'tb'); D.box(x - 0.2, 12.48, c, 0.5, 0.12, b - a - 0.12, TRIM, 0); D.box(x - 0.2, 8.72, c, 0.52, 0.28, b - a, TRIM, 0, 'b'); }
  for (const c of OPEN) {
    const z = s * c; D.quad([x - 0.24, 11.22, z + HALF], [x - 0.24, 11.22, z - HALF], [x - 0.24, 12.66, z - HALF], [x - 0.24, 12.66, z + HALF], 0x2a3a42, O.GLASS, true);
    for (const y of [11.16, 12.6]) D.box(x - 0.22, y, z, 0.12, 0.14, HALF * 2, IRON, O.BRONZE); D.box(x - 0.22, 11.9, z, 0.08, 1.4, 0.06, IRON, O.BRONZE, 'tb');
    for (const d of [-1, 1]) { const e = z + d * (HALF - 0.05); D.box(x - 0.22, 10.6, e, 0.12, 4.0, 0.1, IRON, O.BRONZE, 'tb'); for (const u of [0.3, 0.76]) D.box(x - u, 9.9, e - d * 0.03, 0.05, 2.46, 0.05, IRON, O.BRONZE, 'tb'); for (const y of [8.75, 9.6, 11.06]) D.box(x - 0.53, y, e - d * 0.03, 0.46, 0.08, 0.05, IRON, O.BRONZE); }
  }
  plate(D, w, 0, l, 12.66, 13.42, 0.02, TRIM); bar(D, w, 0, l, 13.42, 13.52, 0, 0.16, TRIM); bar(D, w, 0, l, 13.52, 13.62, 0, 0.24, SOOT); plate(D, w, 0, l, 13.62, 14.36, -0.06, LIME, O.FLAT); bar(D, w, 0, l, 14.3, 14.42, -0.5, -0.04, 0xc4b9a1);
  D.quad([x + 0.02, 12.66, s * za], [x + 0.02, 12.66, s * zb], [x - 0.5, 12.66, s * zb], [x - 0.5, 12.66, s * za], TRIM, 0, true); D.quad([x - 0.5, 12.6, s * za], [x - 0.5, 12.6, s * zb], [x - 0.5, 14.36, s * zb], [x - 0.5, 14.36, s * za], LIME, 0, true);
  for (const z of [18.35, 20.3, 22.3, 24.25]) column(D, -2.1, s * z, Y.terrace, 12.9, 0.3, ORDER);
  D.box(-2.1, 13.3, s * m, 0.72, 0.8, l, TRIM); D.box(-2.22, 13.78, s * m, 1.0, 0.16, l, PALE); D.box(-2.1, 14.1, s * m, 0.5, 0.52, l, LIME); D.box(-0.38, 13.7, s * m, 3.4, 0.35, l, ROOF); D.box(-0.38, 8.35, s * m, 4.3, 0.5, l, STEP, M.CONCRETE, 'b');
  // Low wall and glass on the court side.
  D.quad([-2.06, 9.55, s > 0 ? zb : -za], [-2.06, 9.55, s > 0 ? za : -zb], [-2.06, 12.92, s > 0 ? za : -zb], [-2.06, 12.92, s > 0 ? zb : -za], 0x1c2a30, O.GLASS, true); for (let i = 0; i <= 10; i++) D.box(-2.06, 11.2, s * (za + (l * i) / 10), 0.08, 3.4, 0.06, IRON, O.BRONZE, 'tb'); D.box(-2.06, 11.16, s * m, 0.08, 0.1, l, IRON, O.BRONZE);
  D.box(-2.1, 9.05, s * m, 0.24, 0.9, l, LIME); D.box(-2.1, 9.55, s * m, 0.36, 0.1, l, PALE);
}

/** The block behind: offices, and the reception room in the middle under a hipped roof. */
function west(D: Shape) {
  const x0 = -25.4, top = 17.4, f = flatFace(x0, -35.5, PI / 2);
  plate(D, f, 0, 71, 5, top - 0.7, 0, LIME, O.FLAT); ledge(D, f, 0, 71);
  const m = flatFace(-26.1, -7.6, PI / 2);
  for (const [p, q] of [[flatFace(-24, -7.6, PI), 0], [flatFace(-26.1, 7.6, 0), 0]] as const) { plate(D, p, q, q + 2.1, 5, top - 0.7, 0, LIME, O.FLAT); }
  archWall(D, m, 0, 15.2, 5, top - 0.7, { a: 1.2, y0: 9.6, spring: 12.4, s: 7.6, deep: 0.3, trim: [0.3, 0.1, PALE, 0] }, LIME, O.FLAT, 1); ledge(D, m, 0, 15.2);
  plate(D, m, 6.3, 8.9, 9.6, 13.65, -0.28, 0x232a2c, O.GLASS);
  // Roof, and the walls of the two courts.
  D.box(-19.6, 16.3, 0, 11.6, 0.6, 47.8, ROOF, 0, 'bfklr');
  for (const s of [1, -1]) {
    const c = flatFace(-13.8, s > 0 ? 23.9 : -10.4, -PI / 2); plate(D, c, 0, 13.5, 5, top - 0.7, 0, LIME, O.FLAT); ledge(D, c, 0, 13.5);
    D.quad(...(s > 0 ? [[-13.8, 7.4, 23.9], [-2.4, 7.4, 23.9], [-2.4, 7.4, 9], [-13.8, 7.4, 9]] : [[-13.8, 7.4, -9], [-2.4, 7.4, -9], [-2.4, 7.4, -23.9], [-13.8, 7.4, -23.9]]) as [number[], number[], number[], number[]], 0x7f9f5a, M.MOWN);
    D.quad([-2.5, 5, s > 0 ? 15.9 : -23.9], [-2.5, 5, s > 0 ? 23.9 : -15.9], [-2.5, 8.6, s > 0 ? 23.9 : -15.9], [-2.5, 8.6, s > 0 ? 15.9 : -23.9], LIME, O.FLAT);
  }
  const a = [-25.2, 17.05, -10], b = [-25.2, 17.05, 10], c = [-17, 17.05, 10], d = [-17, 17.05, -10], p = [-21.1, 18.6, -6.5], q = [-21.1, 18.6, 6.5];
  D.quad(a, b, q, p, DOME); D.quad(c, d, p, q, DOME); D.quad(b, c, q, q, DOME); D.quad(d, a, p, p, DOME);
}
/** Grass over the bare ground in front of the wings and beside them, in the same green as the parks. */
function lawn(g: Game) {
  const B = new Builder(HALL.x, 0, HALL.z, HALL.a), pos: number[] = [], nrm: number[] = [], idx: number[] = [], X1 = 32.7, N = 12;
  const y = (x: number, z: number) => { const [X, , Z] = B.world(x, 0, z); return g.world.surface(X, Z).y + 0.05; };
  const from = (z: number) => (z < 26 ? sqrt(29.36 ** 2 - z * z) : max(12.44, sqrt(max(0, 29.36 ** 2 - z * z))));
  const strip = (s: number, zs: number[], x0: (z: number) => number, x1 = X1, n = N) => zs.forEach((z, i) => {
    for (let k = 0; k <= n; k++) { const x = x0(z) + ((x1 - x0(z)) * k) / n; pos.push(x, y(x, s * z), s * z); nrm.push(0, 1, 0); if (!i || !k) continue; const q = pos.length / 3 - 1, p = q - n - 1; if (s > 0) idx.push(q - 1, q, p, q - 1, p, p - 1); else idx.push(p - 1, p, q, p - 1, q, q - 1); }
  });
  const side = [35.4, 37.5, 39.5, 41.5, 43.5, 45.5, 47.5, 49.5, 51.5];
  for (const s of [1, -1]) {
    strip(s, [13.6, 15, 16.5, 18, 19.5, 21, 22.5, 24, 25.9], from); strip(s, [25.9, 26, 27.5, 29.2, 31, 33, 35.4], (z) => (z < 25.95 ? from(z) : max(12.44, sqrt(max(0, 29.36 ** 2 - z * z))))); strip(s, side, () => 12.44);
    // South of the building a driveway takes the outer half.
    strip(s, s > 0 ? side.slice(0, 5) : side, () => (s > 0 ? -21 : -24), 12.44, 18);
  }
  const m = new THREE.BufferGeometry();
  m.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); m.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3)); m.setAttribute('cls', new THREE.BufferAttribute(new Uint8Array(pos.length / 3).fill(C.LAWN), 1)); m.setIndex(idx);
  const o = new THREE.Mesh(m, GRASS);
  o.receiveShadow = true;
  return o;
}
/** Stone pedestal: a spreading foot, a panelled block, mouldings on top. */
function pedestal(S: Shape, x: number, z: number, hx: number, hz: number, y0: number, y1: number) {
  const slope = (a: number, b: number, u: number, v: number, c: number) => { const p = (d: number, y: number) => [[x + hx + d, y, z + hz + d], [x + hx + d, y, z - hz - d], [x - hx - d, y, z - hz - d], [x - hx - d, y, z + hz + d]], P = p(u, a), Q = p(v, b); for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; S.quad(P[i], P[j], Q[j], Q[i], c); } }, q = y1 - 0.42;
  slope(y0, y0 + 0.34, 0.14, 0.14, TRIM); slope(y0 + 0.34, y0 + 0.62, 0.14, -0.1, TRIM); slope(y0 + 0.62, q, -0.1, -0.1, LIME); slope(q, q + 0.04, -0.1, -0.03, PALE); slope(q + 0.04, q + 0.16, -0.03, 0.14, TRIM); slope(q + 0.16, q + 0.24, 0.14, 0.14, PALE); slope(q + 0.24, y1, 0.14, 0.02, TRIM);
  S.quad([x - hx - 0.02, y1, z + hz + 0.02], [x + hx + 0.02, y1, z + hz + 0.02], [x + hx + 0.02, y1, z - hz - 0.02], [x - hx - 0.02, y1, z - hz - 0.02], TRIM);
  const m = (y0 + 0.62 + q) / 2, h = min(0.26, (q - y0 - 0.68) / 2), w: Face = (s, y, o) => [x + hx - 0.1 + o, y, z - s]; if (h > 0.1) pics(S, w, -0.9, 0.9, m - h, m + h, 0.015, cut('plaque'), O.SIGN, 1);
}
/** Lantern beside the door: black iron with a crown of thorns, on a curled arm. */
function sconce(S: Shape, x: number, y: number, z: number, t: number) {
  const c = 0.46, m = O.BRONZE; S.at(x, y, z, -t); S.tube([[0, -0.3, 0], [0.2, -0.62, 0], [0.42, -0.6, 0], [c, -0.36, 0]], [0.06, 0.05, 0.05, 0.08], 6, IRON, m); S.box(0.03, -0.25, 0, 0.06, 0.4, 0.16, IRON, m);
  S.cyl(c, 0, -0.4, -0.28, 0.09, 0.2, 6, IRON, m); S.cyl(c, 0, -0.28, 0.24, 0.15, 0.17, 6, LAMP, O.LAMP); S.cyl(c, 0, 0.24, 0.36, 0.24, 0.17, 6, IRON, m);
  for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU, u = cos(a), v = sin(a); S.beam([c + u * 0.17, -0.3, v * 0.17], [c + u * 0.19, 0.26, v * 0.19], 0.03, IRON, m); S.tube([[c + u * 0.2, 0.3, v * 0.2], [c + u * 0.3, 0.5, v * 0.3], [c + u * 0.27, 0.78, v * 0.27]], [0.028, 0.022, 0.005], 5, IRON, m, false); } S.tube([[c, 0.34, 0], [c, 0.6, 0], [c, 0.98, 0]], [0.06, 0.03, 0.005], 6, IRON, m, false); S.at(0, 0, 0);
}
/** Round lantern in a cage, hanging from a scrolled arm beside a niche. */
function globe(S: Shape, x: number, y: number, z: number) {
  const m = O.BRONZE, c = x + 0.5; S.tube([[x, y + 0.5, z], [x + 0.2, y + 0.62, z], [x + 0.42, y + 0.6, z], [c, y + 0.42, z]], [0.07, 0.05, 0.05, 0.03], 6, IRON, m); S.box(x + 0.03, y + 0.45, z, 0.07, 0.36, 0.2, IRON, m); S.ball(c, y, z, 0.2, 0.23, 0.2, 10, LAMP, O.LAMP); S.cyl(c, z, y + 0.18, y + 0.34, 0.16, 0.04, 8, IRON, m); S.ball(c, y - 0.27, z, 0.05, 0.07, 0.05, 6, IRON, m);
  for (let i = 0; i < 4; i++) { const a = (i / 4) * PI, u = cos(a), v = sin(a), P = (e: number) => [c + u * sin(e) * 0.215, y + cos(e) * 0.245, z + v * sin(e) * 0.215]; for (let k = 0; k < 10; k++) S.beam(P((k / 10) * TAU), P(((k + 1) / 10) * TAU), 0.018, IRON, m); }
  for (const h of [-0.1, 0.1]) for (let k = 0; k < 10; k++) { const a = (k / 10) * TAU, b = ((k + 1) / 10) * TAU; S.beam([c + cos(a) * 0.205, y + h, z + sin(a) * 0.205], [c + cos(b) * 0.205, y + h, z + sin(b) * 0.205], 0.018, IRON, m); }
}
/** Flagpole on a tall green bronze foot: a white eight-sided plinth, a drum with little eagles, a vase with leaves. */
function mast(S: Shape, x: number, z: number) {
  const m = O.BRONZE, L = 0x4a5142, T = { n: 16, cx: x, cz: z }, o8: Turn = { n: 8, t0: PI / 8, t1: TAU + PI / 8, cx: x, cz: z }; lathe(S, [[3.05, 5.2], [3.05, 6.3], [2.98, 6.38], [0.5, 6.38]], 0xe4e0d4, 0, o8);
  lathe(S, [[2.05, 6.38], [2.0, 6.46], [1.75, 6.5], [1.62, 6.56], [1.62, 6.92], [1.74, 6.96], [1.74, 7.04], [0.9, 7.08]], GREEN, m, o8); lathe(S, [[0.85, 7.04], [0.85, 7.34], [0.74, 7.4], [0.74, 7.48], [0.5, 7.54]], GREEN, m, T);
  lathe(S, [[0.42, 7.5], [0.38, 7.62], [0.46, 7.72], [0.6, 7.95], [0.66, 8.25], [0.65, 8.6], [0.56, 8.8], [0.42, 8.9]], GREEN, m, { ...T, smooth: true }); lathe(S, [[0.42, 8.9], [0.5, 8.94], [0.5, 9.0], [0.36, 9.05], [0.4, 9.14], [0.58, 9.3], [0.6, 9.42], [0.44, 9.5], [0.36, 9.56], [0.36, 9.9], [0.4, 9.96], [0.4, 10.02], [0.2, 10.06]], GREEN, m, T);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU, u = cos(a), v = sin(a), b = a + PI / 8; S.ball(x + u * 1.7, 6.82, z + v * 1.7, 0.13, 0.2, 0.13, 6, L, m); S.ball(x + u * 1.8, 7.04, z + v * 1.8, 0.08, 0.08, 0.08, 5, L, m); S.ball(x + u * 0.62, 8.48, z + v * 0.62, 0.1, 0.12, 0.1, 6, L, m); S.ball(x + u * 0.5, 9.3, z + v * 0.5, 0.12, 0.14, 0.12, 5, L, m);
    S.tube([[0.5, 7.66], [0.68, 7.98], [0.72, 8.3]].map(([r, y]) => [x + cos(b) * r, y, z + sin(b) * r]), [0.09, 0.12, 0.03], 5, L, m, false);
  }
  lathe(S, [[0.17, 10.0], [0.17, 14], [0.13, 18], [0.085, 21.4]], 0x4b4136, m, { n: 10, cx: x, cz: z, smooth: true }); S.ball(x, 21.55, z, 0.2, 0.2, 0.2, 10, 0xb99a4c, m);
}
const SIGN = { x: 28.4, z: -40.6, a: 0.25 };
/** Dark stone with the name in plain letters, near the corner of the lawn. */
function stoneSign(S: Shape) {
  const { x, z, a } = SIGN, c = cos(a), s = sin(a), P = (u: number, y: number) => [x + c * 0.225 - s * u, y, z - s * 0.225 - c * u];
  S.at(x, 0, z, a); S.box(0, 6.05, 0, 0.75, 0.9, 6.1, TRIM, 0, 'b'); S.box(0, 7.35, 0, 0.42, 1.75, 5.9, 0x232427, O.PLAIN, 'b'); S.at(0, 0, 0); pic(S, [P(-2.75, 6.7), P(2.75, 6.7), P(2.75, 7.9), P(-2.75, 7.9)], cut('sign'), O.SIGN);
}

/** Iron fence along the sidewalk on a low kerb: close bars with their tips bent outwards. The gates stand open in the middle. */
function* fences(S: Shape, T: Shape, g: Game) {
  const B = new Builder(HALL.x, 0, HALL.z, HALL.a), X = 32.9, y = (z: number) => { const [x, , q] = B.world(X, 0, z); return g.world.surface(x, q).y; };
  for (const s of [1, -1]) {
    let q: number[] | null = null;
    for (let i = 0; i <= 18; i++) {
      const z = s * (9.4 + i * 2.36), p = [X, y(z), z]; S.box(X, p[1] + 1.05, z, 0.1, 2.1, 0.1, FENCE, O.BRONZE, 'b'); S.box(X, p[1] + 2.13, z, 0.14, 0.06, 0.14, FENCE, O.BRONZE);
      if (q) {
        for (const k of [0.42, 1.72]) S.beam([X, q[1] + k, q[2]], [X, p[1] + k, z], 0.05, FENCE, O.BRONZE);
        for (let j = 1; j < 15; j++) { const k = j / 15, h = q[1] + (p[1] - q[1]) * k, e = q[2] + (z - q[2]) * k; T.box(X, h + 1.16, e, 0.02, 1.56, 0.02, FENCE, O.BRONZE, 'tb'); T.beam([X, h + 1.94, e], [X + 0.24, h + 2.24, e], 0.02, FENCE, O.BRONZE); }
        if (i > 2) { const [a, b] = s > 0 ? [p, q] : [q, p]; S.quad([33.2, a[1] - 0.3, a[2]], [33.2, b[1] - 0.3, b[2]], [33.16, b[1] + 0.3, b[2]], [33.16, a[1] + 0.3, a[2]], TRIM); S.quad([33.16, a[1] + 0.3, a[2]], [33.16, b[1] + 0.3, b[2]], [32.7, b[1] + 0.34, b[2]], [32.7, a[1] + 0.34, a[2]], PALE); }
      }
      q = p;
    }
    // The open leaf of the gate behind the fence, with its cross bars.
    const a = s * 9.7, b = s * 14.0, ya = y(a) + 0.12, yb = y(b) + 0.12, x = 32.62; for (const [u, v] of [[0, 0], [1.75, 1.75], [0, 1.75], [1.75, 0], [0.9, 0.9]]) S.beam([x, ya + u, a], [x, yb + v, b], 0.06, FENCE, O.BRONZE); for (const [z, h] of [[a, ya], [b, yb], [(a + b) / 2, (ya + yb) / 2]]) S.beam([x, h, z], [x, h + 1.75, z], 0.06, FENCE, O.BRONZE);
    yield;
  }
}
/** Small trees of many stems, two in front of the niches and two beside the steps: place, height, half width. One sees through them. */
export const AIRY = [[14.3, -28.4, 4.6, 3.2], [15.0, 28.0, 4.8, 3.3], [28.0, -16.6, 4.3, 3.0], [28.0, 16.6, 4.2, 3.0]];
function airy(S: Shape, x: number, y: number, z: number, h: number, r: number, seed: number) {
  const d = dice(seed), at = (a: number, q: number, k: number) => [x + cos(a) * q * r, y + k * h, z + sin(a) * q * r];
  for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU + d() * 0.5, q = 0.55 + 0.3 * d(), t = 0.72 + 0.2 * d(), m = at(a, q * 0.42, 0.4 + 0.08 * d()); S.tube([at(a, 0.03, -0.04), at(a, q * 0.14, 0.18), m, at(a, q, t)], [0.075, 0.055, 0.04, 0.012], 4, 0x5d4c3c, 0, false); for (const e of [-0.55, 0.6]) S.tube([m, at(a + e * 0.6, q * 0.8, t * 0.82), at(a + e, q * 1.1, t * 0.9)], [0.03, 0.02, 0.008], 3, 0x5d4c3c, 0, false); for (const e of [-0.9, -0.2, 0.3, 0.95]) S.beam(at(a, q * 0.8, t * 0.86), at(a + e * 0.5, q * (1.25 - Math.abs(e) * 0.2), t * (0.95 + e * 0.1)), 0.016, 0x5d4c3c); }
  // Leaves: small blades in tufts all through a crown that is wider than high. Lit as if they lay on it, or half of them would be black.
  for (let i = 0; i < 150; i++) {
    const a = i * 2.4 + d() * 0.5, q = Math.sqrt((i + 0.5) / 150), k = 0.44 + 0.56 * sqrt(max(0, 1 - q * q * 0.9)) * (0.55 + 0.45 * d()), p = at(a, q, k), n = [cos(a) * 0.5 * q, 0.85, sin(a) * 0.5 * q], c = [0x7f9a4e, 0x6f8c45, 0x8ea65a, 0x64803f][i % 4];
    for (let j = 0; j < 4; j++) {
      const e = a + (j - 1.5) * 1.3 + d() * 0.8, l = 0.28 + 0.24 * d(), w = 0.09 + 0.05 * d(), t = d() * 0.8 - 0.4, f = d() * PI, u = cos(e), v = sin(e), cf = cos(f) * w, sf = sin(f) * w, m = [p[0] + (d() - 0.5) * 0.4, p[1] + (d() - 0.5) * 0.3, p[2] + (d() - 0.5) * 0.4], P = [[m[0] - v * cf, m[1] + sf, m[2] + u * cf], [m[0] + v * cf, m[1] - sf, m[2] - u * cf], [m[0] + u * l, m[1] + t * l, m[2] + v * l]], o = S.v;
      for (const g of P) vert(S, g, n[0], n[1], n[2], c, O.LEAF); S.idx.push(o, o + 1, o + 2, o, o + 2, o + 1);
    }
  }
}
/** Low shrubs along the foot of the landing, round bushes at the sign. */
function* shrubs(S: Shape, g: Game) {
  const B = new Builder(HALL.x, 0, HALL.z, HALL.a), bush = (x: number, z: number, r: number, h: number, c: number) => { const [X, , Z] = B.world(x, 0, z); S.ball(x, g.world.surface(X, Z).y + h * 0.35, z, r, h * 0.75, r, 8, c, M.FOLIAGE); }, n = (i: number) => (((i * 7919) % 101) / 101);
  for (const s of [1, -1]) for (let i = 0; i < 13; i++) { const t = s * (28.5 + i * 3.1) * DEG, r = ARC.land + 0.75 + n(i) * 0.4; bush(cos(t) * r, sin(t) * r, 0.5 + n(i + 4) * 0.25, 0.75 + n(i + 9) * 0.35, i % 3 ? 0x64833f : 0x55743c); }
  for (const [x, z] of [[29.4, -36.9], [27.5, -44.2]]) bush(x, z, 1.05, 1.5, 0x47663a);
  yield; for (const [i, [x, z, h, r]] of AIRY.entries()) { const [X, , Z] = B.world(x, 0, z); airy(S, x, g.world.surface(X, Z).y, z, h, r, 11 + i * 17); yield; }
}

/** Every solid of the building: the hall inside, the dome over it and the blocks around. */
function walls(B: Builder) {
  const h = WAY.half;
  for (const z of [30.54, -31.48]) { B.block(Array.from({ length: 8 }, (_, i): [number, number] => { const t = PI / 8 + (i * TAU) / 8; return [21.75 + cos(t) * 3.02, z + sin(t) * 3.02]; }), 4.8, 6.38); B.post(21.75, z, 1.7, 6.3, 7.05); B.post(21.75, z, 0.66, 7, 10); B.post(21.75, z, 0.16, 10, 21.5); }
  ring(B, R.hall, R.base, 4.5, Y.walk, { gap: h });
  for (const s of [1, -1]) {
    B.block([[WAY.door - 0.1, s * WAY.gap], [GATE.x + 0.06, s * WAY.gap], [GATE.x + 0.06, s * (h + 0.1)], [WAY.door - 0.1, s * (h + 0.1)]], 8, WAY.top);
    B.block([[-25.4, s * 23.9], [-2.5, s * 23.9], [-2.5, s * 26.2], [NICHE.x, s * 26.2], [NICHE.x, s * 35.5], [-25.4, s * 35.5]], 4.5, 17);
    B.block([[0.5, s * 27.1], [7.7, s * 27.1], [7.7, s * 34.9], [0.5, s * 34.9]], 17, 18.2);
    { const x = ELK.hx + 0.06, z = ELK.hz + 0.06; B.block([[ELK.x - x, s * (ELK.z - z)], [ELK.x + x, s * (ELK.z - z)], [ELK.x + x, s * (ELK.z + z)], [ELK.x - x, s * (ELK.z + z)]], ELK.foot - 1, ELK.top + 0.95); }
    // Pedestal and bench in front of the niche; the pieces of wall between the openings of the gallery, the columns and the low wall behind it, its roof; the court.
    B.block([[NICHE.x, s * 28.4], [NICHE.x + 1.1, s * 28.4], [NICHE.x + 1.1, s * 33.3], [NICHE.x, s * 33.3]], 5, 7.4); B.block([[NICHE.x, s * 28.85], [NICHE.x + 0.52, s * 28.85], [NICHE.x + 0.52, s * 32.85], [NICHE.x, s * 32.85]], 5, NICHE.foot);
    for (const [a, b] of PIERS) B.block([[FRONT - 0.5, s * a], [FRONT, s * a], [FRONT, s * b], [FRONT - 0.5, s * b]], 8, 13); for (const z of [18.35, 20.3, 22.3, 24.25]) B.post(-2.1, s * z, 0.36, Y.terrace, 13);
    B.block([[-2.22, s * 15.9], [-1.98, s * 15.9], [-1.98, s * 26.2], [-2.22, s * 26.2]], 8.5, 13); B.block([[-2.6, s * 15.9], [1.9, s * 15.9], [1.9, s * 26.2], [-2.6, s * 26.2]], 12.9, 14.55); B.block([[-13.8, s * 7.8], [-2.5, s * 12], [-2.5, s * 23.9], [-13.8, s * 23.9]], 5, 7.4);
    B.fence(32.9, s * 9.4, 32.9, s * 52, 5, 7.8);
  }
  B.block([[R.hall - 0.1, -h - 0.05], [R.base, -h - 0.05], [R.base, h + 0.05], [R.hall - 0.1, h + 0.05]], WAY.top, Y.walk);
  B.block([[WAY.door - 0.12, -h], [GATE.x + 0.06, -h], [GATE.x + 0.06, h], [WAY.door - 0.12, h]], WAY.head, WAY.top);
  { const c = cos(SIGN.a), q = sin(SIGN.a), p = (u: number, v: number): [number, number] => [SIGN.x + u * c + v * q, SIGN.z - u * q + v * c]; B.block([p(-0.4, -3.1), p(0.4, -3.1), p(0.4, 3.1), p(-0.4, 3.1)], 5, 8.22); }
  B.block([[-26.1, -7.6], [-26.1, 7.6], [-25.4, 7.6], [-25.4, 23.9], [-13.8, 23.9], [-13.8, -23.9], [-25.4, -23.9], [-25.4, -7.6]], 4.5, 17);
  ring(B, R.hall, R.drum, Y.walk, 28.3);
  ring(B, R.drum, 16.95, 26.65, Y.eave); ring(B, 15.0, 16.15, Y.eave, 30.25);
  for (let i = 0; i < 24; i++) { const t = ((i + 0.5) * TAU) / 24; B.post(cos(t) * R.cols, sin(t) * R.cols, 0.62, Y.walk, 26.65); }
  for (const [x, z] of AIRY) B.post(x, z, 0.28, 5, 7.6);
  // The round room itself: floor, the eight pieces of wall between the arches with what stands before them, the ledge, the columns on it.
  apron(B, 0, Y.floor, R.hall + 0.35, Y.floor);
  const p = (t: number, u: number, v: number): [number, number] => [cos(t) * u - sin(t) * v, sin(t) * u + cos(t) * v], W = IN.wall;
  for (let i = 0; i < 8; i++) {
    const a = ARCHES[i] * DEG, b = (ARCHES[(i + 1) % 8] + (i === 7 ? 360 : 0)) * DEG, e = asin(1.31 / W), n = 5, arc = Array.from({ length: n + 1 }, (_, k): [number, number] => { const t = a + e + ((b - a - 2 * e) * k) / n; return [cos(t) * W, sin(t) * W]; });
    B.block([...arc, p(b, 11.5, -1.31), p(a, 11.5, 1.31)], Y.floor - 0.3, 14.3);
    if (i === 3 || i === 4) { const f = innerFace(W, (a + b) / 2), q = (s: number, o: number): [number, number] => { const v = f(s, 0, o); return [v[0], v[2]]; }; B.block([q(-1.25, -0.1), q(1.0, -0.1), q(1.0, 0.6), q(-1.25, 0.6)], Y.floor - 0.2, 11); }
  }
  for (const t of Object.values(NICHES)) { const f = innerFace(W, t * DEG), q = (s: number, o: number): [number, number] => { const v = f(s, 0, o); return [v[0], v[2]]; }; B.block([q(-1.27, -0.1), q(1.27, -0.1), q(1.27, 0.8), q(-1.27, 0.8)], Y.floor - 0.2, 13.2); for (const s of [-1.84, 1.84]) B.post(...q(s, 0.6), 0.32, Y.floor - 0.2, 10.4); B.post(...q(1.36, 0.95), 0.12, Y.floor - 0.2, 10.2); }
  ring(B, W, R.hall, 14.3, IN.ledge);
  for (let i = 0; i < 24; i++) { const t = ((i + 0.5) * TAU) / 24; B.post(cos(t) * IN.cols, sin(t) * IN.cols, 0.42, IN.ledge, IN.beam); }
  ring(B, 9.3, R.hall, IN.beam, 25.9);
  // Dome: rings that step inwards under the round of it, then a lid. The outside is walked on its true slope.
  const inn = (y: number) => max(y < 36.6 ? 4.5 : 0, y < IN.dy ? IN.dome : sqrt(max(0, IN.dome ** 2 - (y - IN.dy) ** 2)));
  for (const [y0, y1, r] of [[25.9, 28.2, 11.5], [28.2, 33.2, 13.85], [33.2, 34.1, 12.45], [34.1, 34.75, 11.65], [34.75, 35.4, 10.95], [35.4, 36.6, 8.9], [36.6, 37.7, 7.3], [37.7, 38.7, 5.4]]) for (let y = y0; y < y1 - 0.01; y += 1.25) { const t = min(y1, y + 1.25), q = inn(t); if (q < r - 0.3) ring(B, q, r, y, t); }
  ring(B, 0, 3.0, 39.2, 40.1);
  const D = [10.2, 8.6, 7, 5, 3.05], up = (r: number) => 26.74 + sqrt(13.3 ** 2 - r * r);
  for (let i = 0; i < 4; i++) apron(B, D[i + 1], up(D[i + 1]), D[i], up(D[i]), 0, TAU, 0.3);
}
/** The national flag to the south, the city's to the north. */
function flags() {
  const out: THREE.Object3D[] = [];
  const usa = paint(380, 200, (c, w, h) => {
    for (let i = 0; i < 13; i++) { c.fillStyle = i % 2 ? '#f4f1ea' : '#b22234'; c.fillRect(0, (h * i) / 13, w, h / 13 + 1); }
    c.fillStyle = '#2f3a63'; c.fillRect(0, 0, w * 0.4, (h * 7) / 13);
    c.fillStyle = '#fff'; for (let r = 0; r < 9; r++) for (let k = 0; k < (r % 2 ? 5 : 6); k++) { c.beginPath(); c.arc(w * 0.4 * ((k + (r % 2 ? 1 : 0.5)) / 6), ((h * 7) / 13) * ((r + 0.7) / 9.4), 3.4, 0, 7); c.fill(); }
  });
  for (const [z, t] of [[30.54, usa], [-31.48, paint(380, 200, drawFlag)]] as const) {
    const m = panel(t, 2.9, 1.55, 0, true); m.geometry.dispose();
    const G = new THREE.PlaneGeometry(2.9, 1.55, 14, 1).translate(1.45, 0, 0), q = G.getAttribute('position') as THREE.BufferAttribute;
    for (let i = 0; i < q.count; i++) { const k = q.getX(i); q.setZ(i, sin(k * 2.6) * 0.09 * k); q.setY(i, q.getY(i) - k * k * 0.03); }
    G.computeVertexNormals(); m.geometry = G; m.castShadow = true; m.position.set(21.85, 20.3, z); m.rotation.y = -0.35; out.push(m);
  }
  return out;
}
