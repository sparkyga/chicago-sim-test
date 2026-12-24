import * as THREE from 'three';
import { drawFlag, M, paint, PANE, panel, PROP, solid } from '../../game/art';
import { Builder } from '../../game/builder';
import type { Game } from '../../game/game';
import type { Built } from '../../game/sites';
import { Shape } from '../../world/build/shape';
import { C } from '../../world/classes';
import { Ahead, kept, put } from '../halls/ahead';
import { archWall, bar, column, flatFace, innerFace, lathe, niche, outerFace, plate, TAU, type Face, type Order, type Turn } from '../halls/form';
import { frieze, title } from './frieze';
import { apron, ARC, ARCHES, DEG, ELK, HALL, IN, NICHES, R, ring, WAY, Y } from './plan';
import { elk, group } from './statues';
import { ASHLAR, GRASS, HALL_LIGHT } from './stone';

const LIME = 0xd6cdb8, TRIM = 0xe0d8c5, PALE = 0xe6dfcf, STEP = 0xd3ccbc, RISE = 0xb0a897, ROOF = 0x9c988f, DOME = 0xb3b6ab, DARK = 0x4a4438, BRONZE = 0x6b5233, OLD = 0x5a5a40;
const ORDER: Order = { shaft: PALE, shaftCode: 0, stone: TRIM, stoneCode: 0, cap: PALE, capCode: 0, n: 12, plain: true };
const { PI, sin, cos, asin, sqrt, max, min } = Math;

/** Casts a shadow but is not drawn itself. */
const SHADE = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false });
const framed = (o: THREE.Group) => { o.position.set(HALL.x, 0, HALL.z); o.rotation.y = HALL.a; return o; };

/** Everything of the outside that does not depend on the ground around it. */
export const SHELL = new Ahead(function* () {
  const B = new Builder(HALL.x, 0, HALL.z, HALL.a), D = new Shape(), Q = new Shape();
  terrace(B, Q); doorway(B); yield;
  drum(D, Q); yield;
  crown(D, B.draw); yield;
  for (const s of [1, -1]) { wing(D, s); link(B, D, s); yield; }
  west(B, D); yield;
  walls(B);
  B.fence(32.9, 14.5, 32.9, 52, 5, 7.1); B.fence(32.9, -52, 32.9, -14.5, 5, 7.1); yield;
  const front = kept(B.draw), mass = kept(D), round = kept(Q); yield;
  const cast = kept(shade()); yield;
  const band = frieze(); yield;
  return { front, mass, round, cast, band, name: title(), solids: B.solids, floors: B.floors };
});

/** The memorial as seen from the street, and every wall and floor of it, inside ones too. `hidden` says when the
 *  eye is in the hall: then only the way in and the steps in front of it are drawn. */
export function outside(g: Game, hidden: () => boolean): Built {
  const K = SHELL.get(), mass = [put(K.mass, PROP), put(K.round, ASHLAR), K.band, K.name, lawn(g)], eye = new THREE.Mesh(new THREE.ConeGeometry(R.eye + 0.1, 0.35, 24, 1, true), PANE);
  eye.position.y = 40.2; eye.renderOrder = 3;
  // A dark cloth just inside the door while the hall itself is not there.
  const dark = new THREE.Mesh(new THREE.PlaneGeometry(WAY.half * 2, WAY.top - Y.terrace).rotateY(PI / 2), new THREE.MeshBasicMaterial({ color: 0x0e0c0a }));
  dark.material.userData.own = true;
  dark.position.set(WAY.door - 0.35, (WAY.top + Y.terrace) / 2, 0);
  const root = framed(new THREE.Group());
  root.add(put(K.front, PROP), put(K.cast, SHADE, true), ...mass, eye, dark);
  return { root, solids: K.solids, floors: K.floors, update: () => { dark.visible = !g.sites.live.has('elks-hall') || !HALL_LIGHT.built; const v = !hidden(); if (mass[0].visible !== v) for (const o of mass) o.visible = v; } };
}

export const BRONZES = new Ahead(function* () {
  const near = new Shape(), far = new Shape();
  for (const s of [1, -1]) {
    elk(near, ELK.x, ELK.top, ELK.z * s, s, OLD, M.GLOSS); yield;
    rail(near, 24.6, Y.land, 19.3, Y.terrace, s * 3.3); rail(near, 32.2, 5.95, 28.9, Y.land, s * 3.3);
    group(far, ARCH.x - 0.95, ARCH.foot, s * ARCH.z, s, OLD, M.GLOSS); yield;
  }
  windows(far); yield;
  return { near: kept(near), far: kept(far) };
});

/** What only matters close by: the elks and rails in front, and the bronzes, windows, fence and flags around. */
export function details(g: Game, hidden: () => boolean): Built {
  const K = BRONZES.get(), S = new Shape();
  fences(S, g);
  const poles = flags(S), root = framed(new THREE.Group()), rest = [put(K.far, PROP), solid(S), ...poles];
  root.add(put(K.near, PROP, true), ...rest);
  return { root, update: () => { const v = !hidden(); if (rest[0].visible !== v) for (const o of rest) o.visible = v; } };
}

/** Rail beside the steps, along x. */
function rail(D: Shape, ax: number, ay: number, bx: number, by: number, z: number) {
  const n = 3;
  for (let i = 0; i <= n; i++) { const k = i / n, x = ax + (bx - ax) * k, y = ay + (by - ay) * k; D.beam([x, y, z], [x, y + 0.95, z], 0.05, DARK); }
  for (const h of [0.95, 0.5]) D.beam([ax, ay + h, z], [bx, by + h, z], 0.05, DARK);
}

/** Plain volumes that stand in for the building in the shadow map. */
function shade() {
  const S = new Shape(), o = { n: 28 };
  lathe(S, [[16.9, 5], [16.9, 9.1], [16.2, 9.1], [16.2, 16.3], [16.7, 16.4], [16.7, 16.9], [13.5, 16.9], [13.5, 26.6], [16, 26.6], [16, 28.5], [17, 28.8], [17, 29.2], [16.1, 29.2], [16.1, 30.2], [15, 30.2], [15, 29.3], [13.7, 29.3], [13.7, 33.2], [11.6, 34.6], [10.2, 35.4], [8.2, 37.2], [5.4, 38.9], [3, 40.1], [0.02, 40.2]], 0, 0, o);
  for (let i = 0; i < 24; i++) { const t = ((i + 0.5) * TAU) / 24; S.cyl(cos(t) * R.cols, sin(t) * R.cols, Y.walk, 26.6, 0.55, 0.5, 6, 0, 0, false); }
  for (const s of [1, -1]) {
    S.box(-11.5, 10.8, s * 29.7, 27.8, 12.4, 11.6, 0); S.box(4.9, 10.8, s * 30.85, 6.2, 12.4, 9.3, 0); S.box(4.1, 17.4, s * 31, 7.3, 1.6, 7.9, 0); S.cyl(4.1, s * 31, 17.6, 20.8, 1.1, 1, 8, 0);
    S.box(-0.4, 13.8, s * 21, 4.4, 1.5, 10.4, 0); for (const x of [1.35, -2.1]) for (const z of [18.35, 20.3, 22.3, 24.25]) S.cyl(x, s * z, Y.terrace, 13, 0.3, 0.26, 6, 0, 0, false);
    S.box(ELK.x - 0.15, 9.1, s * ELK.z, 2.3, 1.6, 2.86, 0);
  }
  S.box(-19.6, 10.8, 0, 11.6, 12.4, 47.8, 0);
  return S;
}

/** Two flights of round steps with a landing between them. */
function terrace(B: Builder, Q: Shape) {
  const D = B.draw, T = 1.4, up: Turn = { n: 44, t0: -T, t1: T };
  /** Steps in a curve, with a pale edge to each so they read from below. */
  const flight = (r: number, y: number, n: number, run: number, o: Turn) => { for (let i = 0; i < n; i++) { const q = r - run * i, h = y + 0.17 * i; lathe(D, [[q, h - 0.12], [q, h + 0.13]], RISE, 0, o); lathe(D, [[q, h + 0.13], [q + 0.025, h + 0.13], [q + 0.025, h + 0.17], [q - run, h + 0.17]], STEP, 0, o); } };
  lathe(D, [[ARC.terrace, Y.terrace], [R.base - 0.2, Y.terrace]], STEP, M.CONCRETE, up);
  flight(ARC.steps, Y.land, 10, 0.49, up);
  lathe(Q, [[ARC.land, 5.2], [ARC.land, Y.land - 0.16]], LIME, 0, up);
  lathe(D, [[ARC.land, Y.land - 0.16], [ARC.land + 0.07, Y.land - 0.16], [ARC.land + 0.07, Y.land], [ARC.steps, Y.land]], STEP, M.CONCRETE, up);
  flight(ARC.front, Y.land - 1.02, 6, 0.5, { n: 14, t0: -ARC.open, t1: ARC.open });
  apron(B, R.hall - 0.2, Y.terrace, ARC.terrace, Y.terrace, -T, T); apron(B, ARC.terrace, Y.terrace, ARC.steps, Y.land, -T, T); apron(B, ARC.steps, Y.land, ARC.land, Y.land, -T, T); apron(B, ARC.land, Y.land, ARC.front, Y.land - 1.02, -ARC.open, ARC.open);
  for (const s of [1, -1]) {
    // The terrace carries on along the arcade, and the landing in front of the pavilion.
    B.box(3.55, 6.9, s * 21, 3.4, 3.4, 10.2, STEP, M.CONCRETE, 'b');
    B.floors.quad(B.world(-2.6, Y.terrace, s * 15.6), B.world(5.25, Y.terrace, s * 15.6), B.world(5.25, Y.terrace, s * 26.1), B.world(-2.6, Y.terrace, s * 26.1), 0.3);
    B.box(10.2, 6.05, s * 30.7, 4.5, 1.7, 9.3, STEP, M.CONCRETE, 'b');
    // Low wall that keeps people off the edge.
    B.box(5.05, Y.terrace + 0.3, s * 22.9, 0.42, 0.6, 6.4, TRIM); B.box(5.05, Y.terrace + 0.66, s * 22.9, 0.58, 0.12, 6.56, PALE);
    // Walls at the ends of the front steps.
    const t = s * (ARC.open + 0.012), p = (r: number): [number, number] => [cos(t) * r, sin(t) * r];
    for (const [r, y] of [[29.6, 7.35], [30.6, 7.0], [31.6, 6.65], [32.4, 6.3]] as const) { const [x, z] = p(r); D.at(x, 0, z, -t); D.box(0, (y + 5.2) / 2, 0, 1.02, y - 5.2, 0.5, LIME, 0, 'b'); }
    D.at(0, 0, 0);
    B.block([[p(29.1)[0], p(29.1)[1] - 0.25 * s], [p(32.9)[0], p(32.9)[1] - 0.25 * s], [p(32.9)[0], p(32.9)[1] + 0.25 * s], [p(29.1)[0], p(29.1)[1] + 0.25 * s]], 5, 7.35);
    B.fence(24.6, s * 3.3, 19.3, s * 3.3, Y.land - 0.3, Y.terrace + 0.95); B.fence(32.2, s * 3.3, 28.9, s * 3.3, 5.6, Y.land + 0.95);
  }
  ring(B, ARC.land - 0.5, ARC.land, 5, Y.land, { t0: ARC.open, t1: T }); ring(B, ARC.land - 0.5, ARC.land, 5, Y.land, { t0: -T, t1: -ARC.open });
}

/** The way in: frame, hood, deep sides and the bronze screen with its doors. */
function doorway(B: Builder) {
  const D = B.draw;
  const f = outerFace(R.base, 0), h = WAY.half, w = 0.5;
  bar(D, f, -h - w, -h, Y.terrace, WAY.top, 0, 0.2, PALE); bar(D, f, h, h + w, Y.terrace, WAY.top, 0, 0.2, PALE); bar(D, f, -h - w, h + w, WAY.top, WAY.top + w, 0, 0.2, PALE, 0, 3);
  bar(D, f, -h - w - 0.25, h + w + 0.25, WAY.top + w, WAY.top + w + 0.2, 0, 0.3, TRIM, 0, 3);
  const x0 = WAY.door, x1 = sqrt(R.base ** 2 - h * h), y0 = Y.terrace, y1 = WAY.top;
  D.quad([x0, y0, -h], [x1, y0, -h], [x1, y1, -h], [x0, y1, -h], LIME, M.STONE); D.quad([x1, y0, h], [x0, y0, h], [x0, y1, h], [x1, y1, h], LIME, M.STONE); D.quad([x1, y1, -h], [x1, y1, h], [x0, y1, h], [x0, y1, -h], TRIM);
  D.quad([x0 - 3.4, y0 + 0.05, h], [x1 + 0.2, y0 + 0.05, h], [x1 + 0.2, y0 + 0.05, -h], [x0 - 3.4, y0 + 0.05, -h], STEP);
  screen(D, x0);
}

/** Plain base with its carved band, 24 columns on top of it, and the heavy eaves they carry. */
function drum(D: Shape, Q: Shape) {
  const e = asin(WAY.half / R.base), open = { n: 72, t0: e, t1: TAU - e }, all = { n: 72 };
  const pl = asin(4.75 / 16.9);
  lathe(D, [[16.9, 7.5], [16.9, 9.16], [16.42, 9.16]], TRIM, 0, { n: 66, t0: pl, t1: TAU - pl });
  lathe(D, [[16.42, 8.3], [16.42, 9.5], [16.32, 9.6], [R.base, 9.62]], TRIM, 0, open);
  lathe(Q, [[R.base, 9.62], [R.base, 13.1]], LIME, 0, open);
  lathe(D, [[R.base, 13.1], [16.32, 13.12], [16.32, 13.28], [R.base, 13.3], [R.base, WAY.top]], TRIM, 0, open);
  lathe(D, [[R.base, WAY.top], [R.base, 14.9], [16.32, 14.92], [16.32, 15.08], [R.base, 15.1]], TRIM, 0, all);
  lathe(Q, [[R.base, 15.1], [R.base, 16.1]], LIME, 0, all);
  lathe(D, [[R.base, 16.1], [16.38, 16.14], [16.38, 16.3], [16.62, 16.44], [16.72, 16.62], [16.72, 16.8], [16.6, Y.walk], [R.drum - 0.1, Y.walk]], TRIM, 0, all);
  for (let i = 0; i < 24; i++) { const t = ((i + 0.5) * TAU) / 24; column(D, cos(t) * R.cols, sin(t) * R.cols, Y.walk, 26.6, 0.56, ORDER, t); }
  lathe(D, [[R.drum, Y.walk], [R.drum, 17.5], [R.drum - 0.06, 17.56]], TRIM, 0, all); lathe(Q, [[R.drum - 0.06, 17.56], [R.drum - 0.06, 26.9]], LIME, 0, all);
  // Tall blind panels behind the columns.
  for (let i = 0; i < 24; i++) { const q = outerFace(R.drum - 0.06, (i * TAU) / 24); bar(D, q, -0.95, 0.95, 18.4, 25.4, 0, 0.09, TRIM); plate(D, q, -0.72, 0.72, 18.63, 25.17, 0.1, 0xc6bda7); }
  lathe(D, [[14.75, 27.0], [14.75, 26.6], [15.92, 26.6], [15.92, 27.35], [16.0, 27.38], [16.0, 27.46], [15.86, 27.5], [15.86, 28.35], [16.1, 28.42], [16.1, 28.6]], TRIM, 0, { n: 72 });
  lathe(D, [[R.drum - 0.1, 26.9], [14.8, 26.9]].reverse() as [number, number][], LIME, 0, { n: 72, flip: true });
  lathe(D, [[16.1, 28.6], [16.72, 28.72], [16.98, 28.9], [16.98, 29.12], [16.9, Y.eave - 0.05], [16.1, Y.eave]], TRIM, 0, { n: 72 });
  for (let i = 0; i < 120; i++) { const t = (i * TAU) / 120; D.at(cos(t) * 16.34, 28.53, sin(t) * 16.34, -t); D.box(0, 0, 0, 0.5, 0.2, 0.4, PALE, 0, 'tk'); }
  D.at(0, 0, 0);
}

/** Parapet, attic, the stepped rings and the low dome with its skylight. */
function crown(D: Shape, E: Shape) {
  const all = { n: 72 }, S = 13.3, cy = 26.72;
  lathe(D, [[16.1, Y.eave], [16.1, 30.05], [16.2, 30.08], [16.2, 30.25], [14.95, 30.25], [14.95, 30.08], [15.05, 30.05], [15.05, 29.3]], TRIM, 0, all);
  lathe(D, [[15.05, 29.3], [13.6, 29.3]], ROOF, 0, all);
  lathe(D, [[13.65, 29.3], [13.65, 32.75], [13.85, 32.85], [13.85, 33.2], [12.45, 33.2]], LIME, 0, all);
  lathe(D, [[12.45, 33.2], [12.45, 34.1], [11.65, 34.1], [11.65, 34.75], [10.95, 34.75], [10.95, 35.4], [10.2, 35.4]], TRIM, 0, all);
  const dome: [number, number][] = Array.from({ length: 7 }, (_, i) => { const r = 10.15 - (i / 6) * 7.1; return [r, cy + sqrt(S * S - r * r)]; });
  lathe(D, dome, DOME, 0, { n: 72, smooth: true });
  for (let i = 0; i < 24; i++) for (let k = 0; k < 6; k++) { const t = (i * TAU) / 24, a = dome[k], b = dome[k + 1]; D.beam([cos(t) * a[0], a[1], sin(t) * a[0]], [cos(t) * b[0], b[1], sin(t) * b[0]], 0.12, 0xa3a69b); }
  lathe(D, [[3.05, 39.55], [3.05, 40.1], [2.75, 40.1]], TRIM, 0, { n: 36 });
  lathe(E, [[2.75, 39.4], [2.75, 40.1]], TRIM, 0, { n: 36, flip: true });
  for (let i = 0; i < 12; i++) { const t = (i * TAU) / 12; E.beam([cos(t) * 2.8, 40.06, sin(t) * 2.8], [0, 40.37, 0], 0.07, 0x7c8078); }
}

const ARCH = { x: 8.0, z: 30.85, half: 4.65, a: 1.5, foot: 8.62, spring: 13.9 };
/** One wing: a long low block with a pavilion at its park end, and the bronze group in its niche. s is 1 to the south. */
function wing(D: Shape, s: number) {
  const z0 = 26.2, z1 = 35.5, top = 17, x0 = -25.4, x1 = ARCH.x, zi = 23.9;
  const side: Face = flatFace(s > 0 ? x0 : x1, s * z1, s > 0 ? 0 : PI), L = x1 - x0;
  // Long outer side, and the front with its arch.
  plate(D, side, 0, L, 5, top - 0.7, 0, LIME, M.STONE); band(D, side, 0, L);
  const face = flatFace(x1, s * ARCH.z, -PI / 2);
  archWall(D, face, -ARCH.half, ARCH.half, 5, top - 0.7, { a: ARCH.a, y0: ARCH.foot, spring: ARCH.spring, deep: 0.35, trim: [0.36, 0.1, PALE, 0], side: TRIM, sideCode: 0 }, LIME, M.STONE, 1);
  band(D, face, -ARCH.half, ARCH.half);
  niche(D, face, ARCH.a, ARCH.foot, ARCH.spring, 0.35, 0xb7ad98, 0, 0xc9bfa9, 0);
  D.box(x1 - 0.9, ARCH.foot - 0.4, s * ARCH.z, 2.2, 0.8, 3.2, TRIM, 0, 'b');
  bar(D, face, -0.22, 0.22, ARCH.spring + ARCH.a - 0.05, ARCH.spring + ARCH.a + 0.75, 0, 0.24, PALE);
  // Inner side towards the arcade and the court, and the back of the pavilion above the wing.
  const inner = flatFace(s > 0 ? x1 : -2.5, s * z0, s > 0 ? PI : 0), xc = -2.5;
  plate(D, inner, 0, x1 - xc, 5, top - 0.7, 0, LIME, M.STONE); band(D, inner, 0, x1 - xc);
  const court = flatFace(s > 0 ? xc : -13.8, s * zi, s > 0 ? PI : 0);
  plate(D, court, 0, 11.3, 5, top - 0.7, 0, LIME, M.STONE); band(D, court, 0, 11.3);
  const end = flatFace(xc, s > 0 ? z0 : -zi, -PI / 2);
  plate(D, end, 0, z0 - zi, 5, top - 0.7, 0, LIME, M.STONE); band(D, end, 0, z0 - zi);
  // Roofs, with a skylight or two.
  D.box((x0 + xc) / 2, 16.3, s * (zi + z1) / 2, xc - x0, 0.6, z1 - zi, ROOF, 0, 'bfklr'); D.box((xc + x1) / 2, 16.3, s * (z0 + z1) / 2, x1 - xc, 0.6, z1 - z0, ROOF, 0, 'bfklr');
  for (const x of [-19.5, -12, -6]) { D.box(x, 16.85, s * 30.6, 2.6, 0.5, 1.7, TRIM, 0, 'b'); D.box(x, 17.13, s * 30.6, 2.3, 0.08, 1.4, 0x394449, M.GLASS, 'b'); }
  // Small stepped dome with a lantern on the pavilion.
  const cx = 4.1, cz = s * 31, T = { n: 24, cx, cz };
  D.box(cx, 17.15, cz, 7.3, 1.2, 7.9, TRIM, 0, 'b');
  lathe(D, [[3.45, 17.7], [3.45, 18.1], [3.05, 18.1], [2.5, 18.48], [1.7, 18.8], [1.2, 18.9]], DOME, 0, T);
  lathe(D, [[1.05, 18.8], [1.05, 19.12], [0.9, 19.18], [0.9, 20.22]], TRIM, 0, { ...T, n: 16 }); lathe(D, [[0.9, 20.22], [1.1, 20.3], [1.1, 20.46], [0.75, 20.62], [0.4, 20.82], [0.02, 20.9]], DOME, 0, { ...T, n: 16 });
  for (let i = 0; i < 8; i++) { const t = (i * TAU) / 8; D.at(cx + cos(t) * 0.9, 19.7, cz + sin(t) * 0.9, -t); D.box(0, 0, 0, 0.06, 0.72, 0.34, 0x3a3a34, M.LOUVER, 'k'); }
  D.at(0, 0, 0);
}

/** Cornice and string course at the top of the low walls. */
function band(D: Shape, f: Face, a: number, b: number) {
  bar(D, f, a, b, 13.55, 13.8, 0, 0.08, TRIM); bar(D, f, a, b, 16.25, 16.45, 0, 0.16, TRIM); bar(D, f, a - 0.12, b + 0.12, 16.45, 16.72, -0.2, 0.36, TRIM); bar(D, f, a, b, 16.72, 17.05, -0.45, 0.04, PALE);
  // The back of the parapet, seen from the roof.
  D.quad(f(b, 16.55, -0.45), f(a, 16.55, -0.45), f(a, 17.05, -0.45), f(b, 17.05, -0.45), PALE);
  bar(D, f, a, b, 8.35, 8.62, 0, 0.1, TRIM);
}

function window(D: Shape, f: Face, s: number, y: number, w: number, h: number) {
  bar(D, f, s - w / 2 - 0.2, s + w / 2 + 0.2, y - 0.18, y, 0, 0.18, PALE); bar(D, f, s - w / 2 - 0.2, s + w / 2 + 0.2, y + h, y + h + 0.24, 0, 0.14, PALE);
  for (const k of [-1, 1]) bar(D, f, s + k * (w / 2 + 0.1) - 0.1, s + k * (w / 2 + 0.1) + 0.1, y, y + h, 0, 0.1, PALE);
  plate(D, f, s - w / 2, s + w / 2, y, y + h, 0.03, 0x232a2c, M.GLASS);
  bar(D, f, s - 0.04, s + 0.04, y, y + h, 0.03, 0.07, DARK); for (const k of [1 / 3, 2 / 3]) bar(D, f, s - w / 2, s + w / 2, y + h * k - 0.035, y + h * k + 0.035, 0.03, 0.07, DARK);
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

/** Open arcade between rotunda and wing: four columns to the park, four to the court. */
function link(B: Builder, D: Shape, s: number) {
  const za = 15.9, zb = 26.2, m = (za + zb) / 2, l = zb - za;
  for (const x of [1.35, -2.1]) {
    for (const z of [18.35, 20.3, 22.3, 24.25]) { column(D, x, s * z, Y.terrace, 12.9, 0.3, { ...ORDER, n: 10 }); B.post(x, s * z, 0.36, Y.terrace, 13); }
    D.box(x, 13.3, s * m, 0.72, 0.8, l, TRIM); D.box(x + (x > 0 ? 0.12 : -0.12), 13.78, s * m, 1.0, 0.16, l, PALE); D.box(x, 14.2, s * m, 0.5, 0.7, l, LIME);
  }
  D.box(-0.38, 13.7, s * m, 3.4, 0.35, l, ROOF); D.box(-0.38, 8.35, s * m, 4.3, 0.5, l, STEP, M.CONCRETE, 'b');
  // Low wall on the court side.
  D.box(-2.1, 9.05, s * m, 0.24, 0.9, l, LIME); B.block([[-2.22, s * za], [-1.98, s * za], [-1.98, s * zb], [-2.22, s * zb]], 8.5, 9.6); D.box(-2.1, 9.55, s * m, 0.36, 0.1, l, PALE);
  B.block([[-2.6, s * za], [1.9, s * za], [1.9, s * zb], [-2.6, s * zb]], 12.9, 14.55);
}

/** The block behind: offices, and the reception room in the middle under a hipped roof. */
function west(B: Builder, D: Shape) {
  const x0 = -25.4, top = 17, f = flatFace(x0, -35.5, PI / 2);
  plate(D, f, 0, 71, 5, top - 0.7, 0, LIME, M.STONE); band(D, f, 0, 71);
  const m = flatFace(-26.1, -7.6, PI / 2);
  for (const [p, q] of [[flatFace(-24, -7.6, PI), 0], [flatFace(-26.1, 7.6, 0), 0]] as const) { plate(D, p, q, q + 2.1, 5, top - 0.7, 0, LIME, M.STONE); }
  archWall(D, m, 0, 15.2, 5, top - 0.7, { a: 1.2, y0: 9.6, spring: 12.4, s: 7.6, deep: 0.3, trim: [0.3, 0.1, PALE, 0] }, LIME, M.STONE, 1); band(D, m, 0, 15.2);
  plate(D, m, 6.3, 8.9, 9.6, 13.65, -0.28, 0x232a2c, M.GLASS);
  // Roof, and the walls of the two courts.
  D.box(-19.6, 16.3, 0, 11.6, 0.6, 47.8, ROOF, 0, 'bfklr');
  for (const s of [1, -1]) {
    const c = flatFace(-13.8, s > 0 ? 23.9 : -10.4, -PI / 2); plate(D, c, 0, 13.5, 5, top - 0.7, 0, LIME, M.STONE); band(D, c, 0, 13.5);
    B.block([[-13.8, s * 7.8], [-2.5, s * 12], [-2.5, s * 23.9], [-13.8, s * 23.9]], 5, 7.4);
    D.quad(...(s > 0 ? [[-13.8, 7.4, 23.9], [-2.4, 7.4, 23.9], [-2.4, 7.4, 9], [-13.8, 7.4, 9]] : [[-13.8, 7.4, -9], [-2.4, 7.4, -9], [-2.4, 7.4, -23.9], [-13.8, 7.4, -23.9]]) as [number[], number[], number[], number[]], 0x7f9f5a, M.MOWN);
    D.quad([-2.5, 5, s > 0 ? 15.9 : -23.9], [-2.5, 5, s > 0 ? 23.9 : -15.9], [-2.5, 8.6, s > 0 ? 23.9 : -15.9], [-2.5, 8.6, s > 0 ? 15.9 : -23.9], LIME, M.STONE);
  }
  const a = [-25.2, 17.05, -10], b = [-25.2, 17.05, 10], c = [-17, 17.05, 10], d = [-17, 17.05, -10], p = [-21.1, 18.6, -6.5], q = [-21.1, 18.6, 6.5];
  D.quad(a, b, q, p, DOME); D.quad(c, d, p, q, DOME); D.quad(b, c, q, q, DOME); D.quad(d, a, p, p, DOME);
}

/** Bronze frame across the way in with an open double door under a grille. */
function screen(D: Shape, x: number) {
  const f = flatFace(x, WAY.half, -PI / 2), w = WAY.half * 2, y = Y.terrace, k = WAY.half - WAY.gap;
  bar(D, f, 0, k, y, WAY.top, -0.1, 0.06, BRONZE, M.GLOSS); bar(D, f, w - k, w, y, WAY.top, -0.1, 0.06, BRONZE, M.GLOSS); bar(D, f, k, w - k, WAY.head, WAY.head + 0.34, -0.1, 0.1, BRONZE, M.GLOSS); bar(D, f, k, w - k, WAY.top - 0.2, WAY.top, -0.1, 0.06, BRONZE, M.GLOSS);
  for (let i = 1; i < 6; i++) bar(D, f, k + ((w - 2 * k) * i) / 6 - 0.03, k + ((w - 2 * k) * i) / 6 + 0.03, WAY.head + 0.34, WAY.top - 0.2, -0.05, 0.03, BRONZE, M.GLOSS);
  for (let i = 1; i < 5; i++) bar(D, f, k, w - k, WAY.head + 0.34 + (1.96 * i) / 5 - 0.03, WAY.head + 0.34 + (1.96 * i) / 5 + 0.03, -0.05, 0.03, BRONZE, M.GLOSS);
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

/** Iron fence along the sidewalk. */
function fences(D: Shape, g: Game) {
  const B = new Builder(HALL.x, 0, HALL.z, HALL.a);
  for (const s of [1, -1]) {
    let last: number[] | null = null;
    for (let z = 14.6; z <= 51.8; z += 2.33) {
      const [X, , Z] = B.world(32.9, 0, s * z), y = g.world.surface(X, Z).y, p = [32.9, y, s * z];
      D.box(p[0], y + 0.62, p[2], 0.07, 1.24, 0.07, DARK, 0, 'b');
      if (last) for (const k of [0.2, 0.7, 1.15]) D.beam([last[0], last[1] + k, last[2]], [p[0], p[1] + k, p[2]], 0.045, DARK);
      last = p;
    }
  }
}

/** Every solid of the building: the hall inside, the dome over it and the blocks around. */
function walls(B: Builder) {
  const h = WAY.half;
  for (const z of [30.54, -31.48]) { B.post(21.75, z, 0.5, 5, 7); B.post(21.75, z, 0.12, 7, 18.4); }
  ring(B, R.hall, R.base, 4.5, Y.walk, { gap: h });
  for (const s of [1, -1]) {
    B.block([[WAY.door - 0.1, s * WAY.gap], [WAY.door + 0.08, s * WAY.gap], [WAY.door + 0.08, s * (h + 0.1)], [WAY.door - 0.1, s * (h + 0.1)]], 8, WAY.top);
    B.block([[-25.4, s * 23.9], [-2.5, s * 23.9], [-2.5, s * 26.2], [ARCH.x, s * 26.2], [ARCH.x, s * 35.5], [-25.4, s * 35.5]], 4.5, 17);
    B.block([[0.5, s * 27.1], [7.7, s * 27.1], [7.7, s * 34.9], [0.5, s * 34.9]], 17, 18.2);
    B.block([[ELK.x - 1.4, s * 1.72], [ELK.x + 1.05, s * 1.72], [ELK.x + 1.05, s * 4.72], [ELK.x - 1.4, s * 4.72]], 8, ELK.top + 0.9);
  }
  B.block([[R.hall - 0.1, -h - 0.05], [R.base, -h - 0.05], [R.base, h + 0.05], [R.hall - 0.1, h + 0.05]], WAY.top, Y.walk);
  B.block([[WAY.door - 0.12, -h], [WAY.door + 0.1, -h], [WAY.door + 0.1, h], [WAY.door - 0.12, h]], WAY.head, WAY.top);
  B.block([[-26.1, -7.6], [-26.1, 7.6], [-25.4, 7.6], [-25.4, 23.9], [-13.8, 23.9], [-13.8, -23.9], [-25.4, -23.9], [-25.4, -7.6]], 4.5, 17);
  ring(B, R.hall, R.drum, Y.walk, 28.3);
  ring(B, R.drum, 16.95, 26.65, Y.eave); ring(B, 15.0, 16.15, Y.eave, 30.25);
  for (let i = 0; i < 24; i++) { const t = ((i + 0.5) * TAU) / 24; B.post(cos(t) * R.cols, sin(t) * R.cols, 0.62, Y.walk, 26.65); }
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

/** Two poles by the front lawn: the national flag and the city's. */
function flags(D: Shape) {
  const out: THREE.Object3D[] = [];
  const usa = paint(380, 200, (c, w, h) => {
    for (let i = 0; i < 13; i++) { c.fillStyle = i % 2 ? '#f4f1ea' : '#b22234'; c.fillRect(0, (h * i) / 13, w, h / 13 + 1); }
    c.fillStyle = '#2f3a63'; c.fillRect(0, 0, w * 0.4, (h * 7) / 13);
    c.fillStyle = '#fff'; for (let r = 0; r < 9; r++) for (let k = 0; k < (r % 2 ? 5 : 6); k++) { c.beginPath(); c.arc(w * 0.4 * ((k + (r % 2 ? 1 : 0.5)) / 6), ((h * 7) / 13) * ((r + 0.7) / 9.4), 3.4, 0, 7); c.fill(); }
  });
  for (const [z, t] of [[30.54, usa], [-31.48, paint(380, 200, drawFlag)]] as const) {
    const x = 21.75;
    lathe(D, [[0.5, 5.6], [0.5, 6.35], [0.34, 6.4], [0.34, 6.6], [0.1, 6.7]], TRIM, 0, { n: 12, cx: x, cz: z });
    D.cyl(x, z, 6.6, 18.4, 0.09, 0.05, 8, 0xd9dad6); D.ball(x, 18.5, z, 0.13, 0.13, 0.13, 8, 0xc9a24a, M.GLOSS);
    const m = panel(t, 2.9, 1.55, 0, true);
    m.geometry.dispose();
    const G = new THREE.PlaneGeometry(2.9, 1.55, 14, 1).translate(1.45, 0, 0), q = G.getAttribute('position') as THREE.BufferAttribute;
    for (let i = 0; i < q.count; i++) { const k = q.getX(i); q.setZ(i, sin(k * 2.6) * 0.09 * k); q.setY(i, q.getY(i) - k * k * 0.03); }
    G.computeVertexNormals();
    m.geometry = G; m.castShadow = true;
    m.position.set(x + 0.08, 17.4, z); m.rotation.y = -0.35;
    out.push(m);
  }
  return out;
}
