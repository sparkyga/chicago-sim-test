import * as THREE from 'three';
import { M, PANE, solid } from '../../game/art';
import { Builder } from '../../game/builder';
import type { Game } from '../../game/game';
import type { Built } from '../../game/sites';
import { geometry } from '../../render/models';
import { U } from '../../render/materials';
import { Shape } from '../../world/build/shape';
import { dice, Face, type Print, Prints, rod, tone } from '../shows/kit';
import { picnic, picnicSeats } from '../shows/furniture';
import { shell } from '../shows/shell';
import * as T from './signs';

/** Street corner of the lot nearest the taller building next door; local +x points at Clark Street, +z runs south.
 *  y is the floor inside. The building's outline comes from the 2017 laser scan: 11.5 by 7.9 m. */
export const AT = { x: 520.27, y: 7.7, z: -1124.32, a: 0.33556 };
const RED = 0xb9271b, WALL = 0x9a8072, SEAM = 0x54443c, TRIM = 0x2e2825, STEEL = 0xb4babd, DARK = 0x3b3f42, TABLE = 0xb8322a;
const N = -9.8, S0 = -1.9, BACK = -8.4, TH = 0.25, ROOF = 2.92, CEIL = 2.6;

/** Tables: local x, z and turn. The first two stand in front, with room between them for the window, the others in the yard behind. */
export const TABLES: [number, number, number][] = [[3.0, -5.3, Math.PI / 2], [3.0, -11.4, Math.PI / 2], [-14.2, -3.2, 0], [-14.2, -7.2, 0], [-17.6, -5.2, 0]];
export const builder = () => new Builder(AT.x, AT.y, AT.z, AT.a);
export const seats = () => TABLES.flatMap(([x, z, a]) => picnicSeats(x, z, a));

export function stand(g: Game): Built {
  const B = builder(), D = B.draw, lit = new Prints(1536, 1024), dull = new Prints(1024, 1400), pane = new Shape();
  const base = { h: 0x877064, m: M.BRICK }, brick = { h: WALL, m: M.BRICK }, inner = { h: 0xf0ead9, m: M.TILE };

  // Front wall: door, a window onto the room, and the window you order through. u runs north from the south corner.
  const door = { u0: 0.5, u1: 1.55, v0: -0.4, v1: 2.12 }, view = { u0: 2.0, u1: 4.05, v0: 0.92, v1: 2.12 }, order = { u0: 4.75, u1: 7.4, v0: 1.04, v1: 2.12 };
  const front = shell(B, [0, S0], [0, N], -0.45, ROOF, TH, brick, inner, [door, view, order], { edge: { h: 0xe8dcc0 }, low: 0, top: CEIL }), F = front.out;
  const side = { u0: 4.9, u1: 7.2, v0: 1.0, v1: 2.12 };
  const north = shell(B, [0, N], [BACK, N], -0.45, ROOF, TH, brick, inner, [], { low: 0, top: CEIL }).out;
  shell(B, [BACK, N], [BACK, S0], -0.45, ROOF, TH, null, inner, [], { low: 0, top: CEIL });
  const south = shell(B, [BACK, S0], [0, S0], -0.45, ROOF, TH, brick, inner, [side], { edge: { h: 0xe8dcc0 }, low: 0, top: CEIL }).out;
  // A course of darker brick at the foot.
  F.bar(0, -0.45, door.u0, 0.8, 0, 0.03, base.h, base.m); F.bar(door.u1, -0.45, 7.9, 0.8, 0, 0.03, base.h, base.m); F.bar(door.u1, 0.8, 7.9, 0.86, 0, 0.05, 0xb9a898);
  north.bar(0, -0.45, 8.4, 0.8, 0, 0.03, base.h, base.m); south.bar(0, -0.45, 8.4, 0.8, 0, 0.03, base.h, base.m);
  // Frames and glass. `bar` has no back, and these are seen from inside as well.
  const both = (f: Face, u0: number, v0: number, u1: number, v1: number, d0: number, d1: number) => { f.bar(u0, v0, u1, v1, d0, d1, TRIM); f.back(u0, v0, u1, v1, d0, TRIM); };
  for (const [f, o, mull] of [[F, view, 2], [F, order, 0], [south, side, 2]] as const) {
    const w = 0.07;
    both(f, o.u0 - w, o.v0 - w, o.u1 + w, o.v0 + 0.02, -0.1, 0.045); both(f, o.u0 - w, o.v1 - 0.02, o.u1 + w, o.v1 + w, -0.1, 0.045); both(f, o.u0 - w, o.v0, o.u0 + 0.02, o.v1, -0.1, 0.045); both(f, o.u1 - 0.02, o.v0, o.u1 + w, o.v1, -0.1, 0.045);
    for (let i = 1; i < mull; i++) { const u = o.u0 + ((o.u1 - o.u0) * i) / mull; both(f, u - 0.025, o.v0, u + 0.025, o.v1, -0.12, -0.05); }
    if (mull) { const G = new Face(pane, f.x, f.y, f.z, f.rx, f.rz); G.rect(o.u0, o.v0, o.u1, o.v1, -0.09, 0xffffff); }
  }
  // One sliding pane stands half open in the order window. It is a thing of its own: whoever works there pushes it up, see rush.ts.
  const hatch = new THREE.Group(), slide = new Shape(), edge = new Shape(), E = new Face(edge, F.x, F.y, F.z, F.rx, F.rz);
  new Face(slide, F.x, F.y, F.z, F.rx, F.rz).rect(6.35, order.v0, order.u1, order.v1, -0.12, 0xffffff); E.bar(6.31, order.v0, 6.36, order.v1, -0.15, -0.09, TRIM); E.back(6.31, order.v0, 6.36, order.v1, -0.15, TRIM);
  { const q = new THREE.Mesh(geometry(slide.done()), PANE); q.renderOrder = 3; hatch.name = 'hatch'; hatch.add(q, solid(edge)); }
  // Door frame, and the leaf folded back against the inside of the south wall.
  both(F, door.u0 - 0.07, 0, door.u0 + 0.02, 2.19, -0.12, 0.045); both(F, door.u1 - 0.02, 0, door.u1 + 0.07, 2.19, -0.12, 0.045); both(F, door.u0, 2.1, door.u1, 2.19, -0.12, 0.045);
  D.box(-0.8, 1.05, S0 - 0.33, 1.02, 2.06, 0.045, TRIM); D.box(-0.8, 1.45, S0 - 0.357, 0.66, 0.85, 0.012, 0x32414a, M.GLASS); D.box(-1.2, 1.02, S0 - 0.39, 0.03, 0.26, 0.05, STEEL);
  // Shelf under the order window and a step at the door.
  D.box(0.2, 1.0, -7.98, 0.42, 0.05, 2.75, STEEL); B.block([[0, -9.35], [0.4, -9.35], [0.4, -6.6], [0, -6.6]], 0.85, 1.05);
  for (const z of [-6.8, -9.15]) D.beam([0.05, 0.72, z], [0.36, 0.97, z], 0.035, DARK);
  B.floor(-0.02, -3.6, 0.7, -2.25, -0.09, 0xb5ada0, M.CONCRETE, 0.3);

  // Brown metal roof edge all round, leaning out over the windows, with a rib every step, and the lit yellow sign in the middle of the front.
  F.bar(-0.06, 2.34, 7.96, 3.4, -0.26, 0, SEAM); F.back(-0.06, 2.34, 7.96, 3.4, -0.26, SEAM);
  const lid = (f: Face, u0: number, u1: number, o0: number, o1: number) => {
    const lo = 0.72, hi = 0.16, a = f.p(u0 - lo * o0, 2.36, lo), b = f.p(u1 + lo * o1, 2.36, lo), c = f.p(u1 + hi * o1, 3.42, hi), d = f.p(u0 - hi * o0, 3.42, hi);
    B.thin.quad(a, b, c, d, SEAM, M.GLOSS); D.quad(f.p(u0, 2.36, 0), f.p(u1, 2.36, 0), b, a, 0x3c322d, 0, true); B.thin.quad(d, c, f.p(u1, 3.42, -0.05), f.p(u0, 3.42, -0.05), 0x3f342e);
    for (let i = 0, n = Math.round((u1 - u0) / 0.52); i <= n; i++) { const u = u0 + ((u1 - u0) * i) / n; D.beam(f.p(u, 2.36, lo + 0.015), f.p(u, 3.42, hi + 0.015), 0.045, 0x483a33); }
  };
  lid(F, 0, 7.9, 1, 1); lid(north, 0, 8.4, 1, 0); lid(south, 0, 8.4, 0, 1);
  B.block([[-0.26, N - 0.06], [0.6, N - 0.06], [0.6, S0 + 0.06], [-0.26, S0 + 0.06]], 2.36, 3.4);
  F.bar(2.2, 2.3, 5.7, 3.36, 0.1, 0.78, 0x2a2422); lit.on(F, lit.paint(960, 280, T.band), 2.27, 2.36, 5.63, 3.3, 0.8);
  // Tubes under the edge, and an amber lamp on the bricks beside every window.
  for (const [u0, u1] of [[2.0, 4.05], [4.75, 7.4]]) F.bar(u0, 2.24, u1, 2.31, 0.24, 0.34, 0xf4f6ee, M.LIT, 'fb');
  for (const u of [0.24, 1.78, 4.4, 7.68]) { F.bar(u - 0.09, 1.62, u + 0.09, 1.92, 0.02, 0.16, 0xffc25a, M.LAMP); F.bar(u - 0.11, 1.92, u + 0.11, 1.96, 0, 0.18, 0x3a2c1c); F.bar(u - 0.11, 1.58, u + 0.11, 1.62, 0, 0.18, 0x3a2c1c); }

  // Roof: a flat slab to stand on, with the hood stack, a cooler and ducts on it.
  const roof = (x0: number, x1: number, z0: number, z1: number, lo: number, hi: number, under = false) => { D.quad([x0, hi, z1], [x1, hi, z1], [x1, hi, z0], [x0, hi, z0], 0xc9c3b6, M.CONCRETE); if (under) D.quad([x0, lo, z0], [x1, lo, z0], [x1, lo, z1], [x0, lo, z1], 0xffffff); B.block([[x0, z0], [x1, z0], [x1, z1], [x0, z1]], lo, hi); };
  roof(BACK, 0, N, S0, CEIL, ROOF, true);
  D.quad([BACK, 2.2, N], [BACK, 2.2, S0], [BACK, ROOF, S0], [BACK, ROOF, N], WALL, M.BRICK);
  for (const [a, b, c, d] of [[BACK, N, 0, N + 0.16], [BACK, S0 - 0.16, 0, S0], [BACK, N, BACK + 0.16, S0]]) D.box((a + c) / 2, ROOF + 0.09, (b + d) / 2, Math.abs(c - a), 0.18, Math.abs(d - b), SEAM);
  // Store room behind, lower than the rest.
  D.box((-11.5 + BACK) / 2, 0.9, (N + S0) / 2, 11.5 + BACK, 2.7, S0 - N, 0x8f7769, M.BRICK, 'fbt'); roof(-11.5, BACK, N, S0, -0.45, 2.25);
  const rear = new Face(D, -11.5, 0, N, 0, 1);
  rear.bar(1.2, -0.15, 2.2, 1.95, 0, 0.03, 0x7a2a22); rear.bar(1.12, 1.95, 2.28, 2.03, 0, 0.06, 0xe9dcc0); D.box(-11.62, 1.75, N + 4.6, 0.24, 0.4, 0.9, 0x9ba2a5, M.LOUVER);
  D.cyl(-7.9, -6.0, ROOF, ROOF + 0.35, 0.5, 0.42, 10, 0x9ba2a5); B.column(-7.9, -6.0, ROOF + 0.3, ROOF + 2.0, 0.24, 0xa9b0b3, 0, 10); D.tube([[-7.9, ROOF + 2.0, -6.0], [-7.9, ROOF + 2.12, -6.0]], [0.38, 0.38], 10, 0x8d9497); D.cyl(-7.9, -6.0, ROOF + 2.12, ROOF + 2.34, 0.38, 0.05, 10, 0x8d9497);
  B.box(-4.4, ROOF + 0.5, -4.0, 1.9, 0.95, 1.3, 0xa7adaf, M.LOUVER); D.cyl(-4.4, -4.0, ROOF + 0.975, ROOF + 1.02, 0.5, 0.5, 14, 0x4a5053);
  D.box(-3.2, ROOF + 0.3, -7.4, 5.6, 0.42, 0.5, 0xb3b9bb); D.box(-6.0, ROOF + 0.3, -6.4, 0.5, 0.42, 2.4, 0xb3b9bb);

  // Pole sign beside the sidewalk, readable from both ways along Clark: the ring with the dog in it, a letter board below, bulbs round the edge.
  B.column(3.35, -3.35, -0.5, 7.0, 0.1, 0x3a2a24, 0, 10); D.box(3.15, 5.45, -3.35, 2.1, 3.1, 0.62, 0xd9b23a); D.box(3.35, -0.2, -3.35, 0.5, 0.25, 0.5, 0x9b958a, M.CONCRETE);
  for (const s of [1, -1]) { for (const e of [-1.02, 1.02]) D.box(3.15 + e, 5.45, -3.35 + s * 0.33, 0.1, 3.16, 0.08, 0x9c3a2a); for (const e of [-1.54, 1.54]) D.box(3.15, 5.45 + e, -3.35 + s * 0.33, 2.14, 0.1, 0.08, 0x9c3a2a); for (let i = 0; i < 12; i++) for (const e of [-1.02, 1.02]) D.ball(3.15 + e, 4.03 + i * 0.258, -3.35 + s * 0.4, 0.045, 0.045, 0.045, 6, 0xffb648, M.LAMP); for (let i = 1; i < 8; i++) for (const e of [-1.54, 1.54]) D.ball(2.13 + i * 0.255, 5.45 + e, -3.35 + s * 0.4, 0.045, 0.045, 0.045, 6, 0xffb648, M.LAMP); }
  const sign = lit.paint(400, 612, T.pole);
  lit.quad(sign, [2.18, 3.96, -3.025], [4.12, 3.96, -3.025], [4.12, 6.94, -3.025], [2.18, 6.94, -3.025]); lit.quad(sign, [4.12, 3.96, -3.675], [2.18, 3.96, -3.675], [2.18, 6.94, -3.675], [4.12, 6.94, -3.675]);

  const nk = dull.paint(230, 290, T.noKetchup);
  inside(B, dull, nk);
  yard(B);

  // Signs on the outside.
  lit.on(F, lit.paint(420, 70, T.plate('ORDER HERE', '#c4261a', '#fbf1d3')), 5.35, 1.93, 6.8, 2.13, 0.05); // low enough to be read under the awning
  lit.on(F, lit.paint(300, 110, T.neon), 2.35, 1.62, 3.7, 2.04, -0.075); F.back(2.35, 1.62, 3.7, 2.04, -0.08, 0x2b2f33);
  dull.on(F, nk, 4.17, 1.0, 4.63, 1.58, 0.012);
  dull.on(north, dull.paint(760, 120, T.back), 1.2, 1.15, 5.4, 1.75, 0.012);

  const glass = new THREE.Mesh(geometry(pane.done()), PANE);
  glass.renderOrder = 3;
  const [rx, , rz] = B.world(-4.25, 0, (N + S0) / 2), [px, , pz] = B.world(2.54, 0, -6.2), [yx, , yz] = B.world(-15.8, 0, -6.6);
  // The light outside fades out over the last steps instead of ending in a line on the pavement.
  const patio = { x: px, z: pz, a: AT.a, hx: 4.4, hz: 8.2, y0: AT.y - 0.6, y1: AT.y + 4.8, color: 0xffdf9e, level: 0, keep: 1, soft: 2.6 }, garden = { x: yx, z: yz, a: AT.a, hx: 5.6, hz: 8.6, y0: AT.y - 0.6, y1: AT.y + 5.8, color: 0xffcf8a, level: 0, keep: 1, soft: 2.8 };
  return B.built({
    extra: [lit.mesh(1), dull.mesh(), glass, hatch],
    rooms: [{ x: rx, z: rz, a: AT.a, hx: 4.17, hz: 3.92, y0: AT.y - 0.05, y1: AT.y + CEIL + 0.02, color: 0xfff1d6, level: 0.92, keep: 0.2 }, patio, garden],
    update: () => { const n = U.uNight.value; patio.level = n * 0.42; garden.level = n * 0.24; if (g.stage.conditions.rain > 0.9) garden.level *= 0.6; },
  });
}

/** Counter, kitchen and everything that hangs on the walls. */
function inside(B: Builder, dull: Prints, nk: Print) {
  const D = B.draw, r = dice(9);
  B.floor(BACK + TH, N + TH, -TH, S0 - TH, 0, 0xe4dcc8, M.CHECKER, 0.3);
  // The L-shaped counter keeps guests in the front corner.
  const count = (x0: number, z0: number, x1: number, z1: number) => { D.box((x0 + x1) / 2, 0.5, (z0 + z1) / 2, x1 - x0, 1.0, z1 - z0, RED, M.TILE, 't'); D.box((x0 + x1) / 2, 1.03, (z0 + z1) / 2, x1 - x0 + 0.08, 0.06, z1 - z0 + 0.08, STEEL); B.block([[x0, z0], [x1, z0], [x1, z1], [x0, z1]], 0, 1.06); };
  count(-5.5, -6.7, -4.95, S0 - TH); count(-4.95, -6.7, -TH, -6.15);
  // On the counter.
  D.box(-3.4, 1.16, -6.45, 0.42, 0.2, 0.38, 0x2f3437); D.box(-3.4, 1.31, -6.5, 0.36, 0.16, 0.06, 0x20303a, M.SIGN); // register
  D.box(-2.45, 1.15, -6.4, 0.16, 0.18, 0.2, STEEL); D.box(-2.45, 1.25, -6.4, 0.1, 0.02, 0.15, 0xffffff); // napkins
  for (const [x, c] of [[-2.05, 0xf2c010], [-1.95, 0xf2c010], [-1.85, 0x2f9e48]] as const) { D.cyl(x, -6.42, 1.06, 1.2, 0.028, 0.026, 8, c); D.cyl(x, -6.42, 1.2, 1.26, 0.022, 0.005, 8, c); }
  D.cyl(-1.2, -6.35, 1.06, 1.26, 0.07, 0.075, 12, 0xcfe0e4); D.box(-1.2, 1.12, -6.35, 0.07, 0.05, 0.06, 0x7d9a62); // tips
  // The ketchup lives in a locked case.
  D.box(-5.2, 1.08, -4.9, 0.34, 0.04, 0.34, DARK); D.box(-5.2, 1.62, -4.9, 0.34, 0.04, 0.34, DARK); for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) D.box(-5.2 + a * 0.16, 1.35, -4.9 + b * 0.16, 0.02, 0.5, 0.02, DARK);
  D.cyl(-5.2, -4.9, 1.1, 1.32, 0.045, 0.045, 10, 0xb3281c, M.GLOSS); D.cyl(-5.2, -4.9, 1.32, 1.42, 0.035, 0.014, 10, 0xb3281c, M.GLOSS); D.cyl(-5.2, -4.9, 1.42, 1.46, 0.016, 0.016, 8, 0xf6f2e8);
  D.box(-5.025, 1.3, -4.9, 0.02, 0.07, 0.055, 0xd1a93a); D.tube([[-5.02, 1.33, -4.918], [-5.02, 1.375, -4.9], [-5.02, 1.33, -4.882]], [0.006, 0.006, 0.006], 5, 0x9aa0a2);
  dull.quad(dull.paint(260, 70, T.plate('IN AN EMERGENCY, LEAVE', '#fdfaf0', '#b3281c')), [-5.0, 1.645, -4.76], [-5.0, 1.645, -5.04], [-5.0, 1.72, -5.04], [-5.0, 1.72, -4.76]); D.box(-5.012, 1.683, -4.9, 0.018, 0.085, 0.3, 0xfdfaf0);

  // Grill along the back wall, coals glowing under the grate, hood above.
  D.box(-7.78, 0.42, -5.6, 0.72, 0.84, 2.5, STEEL); D.box(-7.42, 0.62, -5.6, 0.03, 0.26, 2.3, DARK); for (let i = 0; i < 5; i++) D.cylZ(-7.39, 0.74, -6.5 + i * 0.45, 0.028, 0.05, 8, 0x20211f);
  for (let i = 0; i < 26; i++) D.box(-7.8 + (r() - 0.5) * 0.5, 0.848, -5.6 + (r() - 0.5) * 2.2, 0.05 + r() * 0.06, 0.02, 0.05 + r() * 0.06, r() < 0.5 ? 0xd8481a : 0x8a2a12, r() < 0.6 ? M.LIT : 0);
  for (let i = 0; i < 25; i++) D.box(-7.8, 0.9, -6.78 + i * 0.0983, 0.6, 0.014, 0.018, 0x26282a);
  for (let i = 0; i < 11; i++) D.tube([[-7.98, 0.93, -6.62 + i * 0.115], [-7.78, 0.935, -6.62 + i * 0.115]], [0.0155, 0.0155], 7, i % 3 ? 0xa23c1f : 0x7f2a15, M.GLOSS);
  for (let i = 0; i < 6; i++) D.tube([[-7.98, 0.93, -5.1 + i * 0.12], [-7.76, 0.935, -5.1 + i * 0.12]], [0.022, 0.022], 7, 0x8f3218, M.GLOSS);
  for (let i = 0; i < 5; i++) D.box(-7.62, 0.925, -6.5 + i * 0.16, 0.16, 0.03, 0.09, 0xd9a05a);
  B.block([[BACK, -9.55], [-7.4, -9.55], [-7.4, -4.3], [BACK, -4.3]], 0, 1.0);
  D.quad([-7.2, 1.72, -4.25], [-7.2, 1.72, -6.95], [-7.7, 2.6, -6.6], [-7.7, 2.6, -4.6], STEEL); D.quad([-8.15, 1.72, -4.25], [-7.2, 1.72, -4.25], [-7.7, 2.6, -4.6], [-8.15, 2.6, -4.6], STEEL); D.quad([-7.2, 1.72, -6.95], [-8.15, 1.72, -6.95], [-8.15, 2.6, -6.6], [-7.7, 2.6, -6.6], STEEL); D.quad([-8.15, 1.74, -6.95], [-7.2, 1.74, -6.95], [-7.2, 1.74, -4.25], [-8.15, 1.74, -4.25], 0x55595b); D.box(-7.6, 1.725, -5.6, 0.12, 0.03, 1.6, 0xffe2b0, M.LIT); D.box(-7.19, 1.76, -5.6, 0.02, 0.1, 2.72, tone(STEEL, 0.8));
  // Fryer.
  D.box(-7.78, 0.45, -7.75, 0.72, 0.9, 1.2, 0xc3c9cb); for (const z of [-8.0, -7.5]) { D.box(-7.74, 0.905, z, 0.42, 0.02, 0.36, 0xb98324, M.GLOSS); D.box(-7.74, 0.98, z, 0.36, 0.14, 0.3, 0x8b9194); for (let i = 0; i < 9; i++) D.box(-7.74 + (r() - 0.5) * 0.28, 1.055, z + (r() - 0.5) * 0.22, 0.07, 0.012, 0.012, 0xefc565); D.beam([-7.56, 1.02, z], [-7.26, 1.12, z], 0.025, DARK); }
  // Along the north wall: trays of buns with poppy seeds, and boxes. The seven toppings are where they are needed, under the order window (rush/kitchen.ts).
  D.box(-4.7, 0.45, -9.22, 4.4, 0.9, 0.62, STEEL); D.box(-4.7, 0.915, -9.2, 4.44, 0.03, 0.68, tone(STEEL, 1.1)); B.block([[-7.4, -9.55], [-2.5, -9.55], [-2.5, -8.88], [-7.4, -8.88]], 0, 0.95);
  for (let t = 0; t < 4; t++) { const x = -6.3 + t * 0.72; D.box(x, 0.955, -9.2, 0.62, 0.05, 0.5, 0x9a6b45, M.BOARDS); for (let k = 0; k < (t === 2 ? 1 : 2); k++) for (let i = 0; i < 4; i++) for (const z of [-0.12, 0.12]) D.box(x - 0.21 + i * 0.14, 1.012 + k * 0.062, -9.2 + z, 0.118, 0.058, 0.215, (i + k) % 3 ? 0xd59a50 : 0xe0aa5e); }
  D.box(-3.2, 1.06, -9.24, 0.5, 0.26, 0.4, 0xb98d5c); D.box(-3.2, 1.195, -9.24, 0.06, 0.006, 0.4, 0xd9c49a); D.box(-2.78, 1.0, -9.2, 0.26, 0.14, 0.26, 0xf4efe4);
  // Cooler with a lit front, shelves with cups.
  D.box(-7.75, 1.0, -2.75, 0.78, 2.0, 0.9, 0xc4261a); D.box(-7.355, 1.1, -2.75, 0.02, 1.6, 0.78, 0xdfeef2, M.SIGN); for (let i = 0; i < 4; i++) for (let k = 0; k < 6; k++) D.cyl(-7.4 + 0.075, -3.05 + k * 0.12, 0.4 + i * 0.38, 0.58 + i * 0.38, 0.035, 0.03, 6, [0xf6d63c, 0xd8432f, 0x3f8f5b, 0x8b5a2b][(i + k) % 4]); B.block([[BACK, -3.2], [-7.36, -3.2], [-7.36, S0 - TH], [BACK, S0 - TH]], 0, 2);
  D.box(-4.4, 1.62, -9.4, 3.6, 0.035, 0.3, STEEL); for (let i = 0; i < 16; i++) D.cyl(-6.0 + i * 0.22, -9.4, 1.64, 1.64 + 0.14 + (i % 3) * 0.05, 0.036, 0.045, 7, i % 4 ? 0xfaf6ea : 0xd8432f);

  // Boards over the counter, posters and pens on the walls.
  const m1 = dull.paint(470, 300, T.menu), m2 = dull.paint(470, 300, T.chart);
  const board = (x0: number, x1: number, z: number, p: typeof m1) => { D.box((x0 + x1) / 2, 2.17, z - 0.03, Math.abs(x1 - x0) + 0.06, 0.8, 0.05, DARK); dull.quad(p, [x0, 1.79, z], [x1, 1.79, z], [x1, 2.55, z], [x0, 2.55, z]); };
  board(-3.35, -2.05, -6.38, m1); board(-1.8, -0.5, -6.38, m2);
  D.box(-5.25, 2.17, -3.7, 0.05, 0.8, 1.36, DARK); dull.quad(m1, [-5.215, 1.79, -3.05], [-5.215, 1.79, -4.35], [-5.215, 2.55, -4.35], [-5.215, 2.55, -3.05]);
  const scr = dull.paint(620, 400, T.scribbles), IN = S0 - TH - 0.012;
  // Written walls: left and right of the side window, and under it.
  const cut = (p: typeof scr, a: number, b: number, c: number, d: number) => ({ l: p.l + (p.r - p.l) * a, r: p.l + (p.r - p.l) * b, b: p.b + (p.t - p.b) * c, t: p.b + (p.t - p.b) * d });
  const wall = (x0: number, x1: number, y0: number, y1: number, p: typeof scr) => dull.quad(p, [x0, y0, IN], [x1, y0, IN], [x1, y1, IN], [x0, y1, IN]);
  wall(-0.26, -1.18, 0.02, 2.58, cut(scr, 0, 0.36, 0, 1)); wall(-1.18, -3.52, 0.02, 0.98, cut(scr, 0.1, 1, 0, 0.6)); wall(-3.52, -4.94, 0.02, 2.58, cut(scr, 0.4, 1, 0, 1));
  const rule = dull.paint(300, 300, T.rules);
  dull.quad(rule, [-3.75, 1.2, IN - 0.02], [-4.55, 1.2, IN - 0.02], [-4.55, 2.0, IN - 0.02], [-3.75, 2.0, IN - 0.02]);
  // Inside of the front wall, between the windows.
  const Q = -TH - 0.012;
  dull.quad(cut(scr, 0.3, 0.7, 0, 0.6), [Q, 0.02, -5.95], [Q, 0.02, -3.52], [Q, 0.9, -3.52], [Q, 0.9, -5.95]); dull.quad(nk, [Q - 0.01, 1.05, -6.08], [Q - 0.01, 1.05, -5.98], [Q - 0.01, 1.2, -5.98], [Q - 0.01, 1.2, -6.08]);
  // Ceiling lights.
  for (const [x, z] of [[-2.6, -4.1], [-2.6, -7.9], [-6.3, -4.0], [-6.3, -7.6]]) { D.box(x, CEIL - 0.03, z, 1.3, 0.05, 0.36, 0xfff6e2, M.LIT); D.box(x, CEIL - 0.015, z, 1.42, 0.03, 0.48, 0xdedad0); }
}

/** Tables, fence and lights around the building. */
function yard(B: Builder) {
  const D = B.draw;
  for (const [x, z, a] of TABLES) picnic(B, x, x > 0 ? -0.2 : -0.12, z, a, TABLE);
  // Bins.
  for (const [x, z] of [[1.0, -4.4], [-12.6, -9.0]]) { B.column(x, z, -0.25, 0.72, 0.27, 0x3f4a44, M.LOUVER, 12); D.cyl(x, z, 0.72, 0.8, 0.3, 0.26, 12, 0x2f3733); }
  // Board fence around the yard, with a gate to the alley.
  const fence = (ax: number, az: number, bx: number, bz: number) => { B.wall(ax, az, bx, bz, -0.4, 1.62, 0.06, 0x9a6b45, M.BOARDS); const l = Math.hypot(bx - ax, bz - az), n = Math.round(l / 2.2); for (let i = 0; i <= n; i++) D.box(ax + ((bx - ax) * i) / n, 0.65, az + ((bz - az) * i) / n, 0.11, 2.1, 0.11, 0x7d5536); };
  fence(-19.8, -13.6, -19.8, -8.4); fence(-19.8, -6.2, -19.8, -0.1); fence(-19.8, -0.1, -11.6, -0.1);
  // Bulbs on a wire between four poles.
  const P: [number, number][] = [[-12.3, -11.4], [-19.3, -11.0], [-19.3, -1.0], [-12.3, -1.0]];
  for (const [x, z] of P) { D.cyl(x, z, -0.4, 3.0, 0.045, 0.04, 7, DARK); B.post(x, z, 0.06, -0.4, 3); }
  const wire = (a: [number, number], b: [number, number]) => { const n = 12, at = (i: number) => { const f = i / n; return [a[0] + (b[0] - a[0]) * f, 2.95 - Math.sin(f * Math.PI) * 0.55, a[1] + (b[1] - a[1]) * f]; }; rod(D, Array.from({ length: n + 1 }, (_, i) => at(i)), 0.007, 0x20211f, 0, 4); for (let i = 1; i < n; i++) { const p = at(i); D.ball(p[0], p[1] - 0.06, p[2], 0.032, 0.042, 0.032, 8, 0xffe6b0, M.LAMP); } };
  wire(P[0], P[1]); wire(P[1], P[2]); wire(P[2], P[3]); wire(P[3], P[0]); wire(P[0], P[2]);
  // Lamps over the door and between the windows.
  for (const z of [-2.95, -6.3, -9.5]) { D.box(0.12, 2.27, z, 0.2, 0.05, 0.3, DARK); D.box(0.13, 2.238, z, 0.15, 0.012, 0.24, 0xffe9c0, M.LAMP); }
}
