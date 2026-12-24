import * as THREE from 'three';
import { M, paint } from '../../game/art';
import type { Builder } from '../../game/builder';
import { lambert } from '../../render/materials';
import { geometry } from '../../render/models';
import { Shape } from '../../world/build/shape';
import { Face, type Hole, type Prints, rod, tone, words } from '../shows/kit';
import { DOOR, IN, POLE, SHOP, WINDOW } from './plan';

const BRICK = 0x8a4f3c, STONE = 0xcdbf9f, WOOD = 0x2d4a3f, DARK = 0x1d2422, BRASS = 0xc9a24a, FOOT = -0.55;
export const D0 = DOOR.z - DOOR.w / 2, D1 = DOOR.z + DOOR.w / 2;

/** The house from outside: brick, a wooden shop front from before the war, two windows over it, a roof. */
export function front(B: Builder, art: Prints) {
  const S = B.draw, W = SHOP.wide, H = SHOP.top, F = new Face(S, 0, 0, 0, 0, 1), { z0, z1, v0, v1 } = WINDOW, holes: Hole[] = [{ u0: D0, u1: D1, v0: FOOT, v1: DOOR.h }, { u0: z0, u1: z1, v0, v1 }, { u0: 1.1, u1: 2.3, v0: 4.45, v1: 6.15 }, { u0: 5.02, u1: 6.22, v0: 4.45, v1: 6.15 }];
  F.wall(0, FOOT, W, 3.05, 0, holes.slice(0, 2), WOOD, M.BOARDS, IN.x0, tone(WOOD, 0.8), 0); F.wall(0, 3.05, W, H, 0, holes.slice(2), BRICK, M.BRICK, 0.2, STONE, M.STONE);
  // Shop front: posts, panels under the window, a board for the name, a moulding.
  for (const u of [0.02, D0 - 0.16, D1 + 0.03, z0 - 0.2, W - 0.24]) F.bar(u, FOOT, u + (u > W - 1 || u < 0.1 ? 0.22 : 0.13), 2.72, 0, 0.06, tone(WOOD, 1.16));
  for (let i = 0; i < 3; i++) { const a = z0 + 0.06 + (i * (z1 - z0)) / 3, b = a + (z1 - z0) / 3 - 0.12; F.bar(a, 0.02, b, v0 - 0.1, 0, 0.03, tone(WOOD, 1.2)); F.bar(a + 0.07, 0.09, b - 0.07, v0 - 0.17, 0.03, 0.04, tone(WOOD, 0.86)); }
  F.bar(z0 - 0.07, v0 - 0.06, z1 + 0.07, v0 + 0.01, 0, 0.11, tone(WOOD, 1.3)); F.bar(0, FOOT, W, FOOT + 0.42, 0, 0.09, 0x6e675a, M.STONE);
  F.bar(0, 2.72, W, 2.8, 0, 0.12, tone(WOOD, 1.3)); F.bar(0, 3.36, W, 3.44, 0, 0.2, tone(WOOD, 1.3)); F.bar(0.1, 2.8, W - 0.1, 3.36, 0, 0.07, DARK);
  art.on(F, art.paint(900, 66, (c, w, h) => { c.fillStyle = '#1f2f29'; c.fillRect(-4, -4, w + 8, h + 8); c.strokeStyle = '#b99a55'; c.lineWidth = 2; c.strokeRect(8, 7, w - 16, h - 14); words(c, 'BARBER', w / 2, h / 2, w * 0.4, h * 0.7, '#e6d29a', 800); words(c, 'SHAVE 25¢', w * 0.15, h / 2, w * 0.17, h * 0.36, '#b99a55', 700); words(c, 'HAIRCUT 75¢', w * 0.85, h / 2, w * 0.17, h * 0.36, '#b99a55', 700); }), 0.2, 2.84, W - 0.2, 3.32, 0.075);
  // Glass bars, and the two windows upstairs with their blinds down: nobody lives there.
  for (const u of [z0, (z0 + z1) / 2 - 0.025, z1 - 0.05]) F.bar(u, v0, u + 0.05, v1, -0.14, -0.06, tone(WOOD, 1.1)); F.bar(z0, v1 - 0.44, z1, v1 - 0.39, -0.14, -0.06, tone(WOOD, 1.1));
  for (const o of holes.slice(2)) { F.rect(o.u0, o.v0, o.u1, o.v1, -0.2, DARK); F.rect(o.u0 + 0.06, o.v0 + 0.62, o.u1 - 0.06, o.v1 - 0.06, -0.19, 0xb9ab86, M.FABRIC); F.rect(o.u0 + 0.06, o.v0 + 0.06, o.u1 - 0.06, o.v0 + 0.62, -0.19, 0x20292c, M.GLASS); F.bar(o.u0, o.v0 + 0.8, o.u1, o.v0 + 0.86, -0.2, -0.13, 0xd8d0bb); for (const u of [o.u0, o.u1 - 0.06]) F.bar(u, o.v0, u + 0.06, o.v1, -0.2, -0.13, 0xd8d0bb); F.bar(o.u0 - 0.1, o.v0 - 0.13, o.u1 + 0.1, o.v0, -0.02, 0.1, STONE, M.STONE); F.bar(o.u0 - 0.14, o.v1, o.u1 + 0.14, o.v1 + 0.26, -0.02, 0.06, STONE, M.STONE); }
  F.bar(0, H - 0.62, W, H - 0.54, 0, 0.09, STONE); for (let i = 0; i < 15; i++) { const u = 0.18 + (i * (W - 0.36)) / 14; F.bar(u - 0.09, H - 0.54, u + 0.09, H - 0.34, 0, 0.14, tone(BRICK, 1.1)); } F.bar(-0.02, H - 0.34, W + 0.02, H - 0.2, 0, 0.24, STONE); F.bar(0, H - 0.2, W, H, -0.3, 0.05, STONE); F.back(0, H - 0.6, W, H, -0.3, tone(BRICK, 0.8), M.BRICK);
  // The other sides stand against the neighbours; only the upper part is seen, and the back on the alley.
  const X = SHOP.deep, side = (ax: number, az: number, bx: number, bz: number, lo: number) => { const l = Math.hypot(bx - ax, bz - az), G = new Face(S, ax, 0, az, (bx - ax) / l, (bz - az) / l); G.rect(0, lo, l, H - 0.12, 0, tone(BRICK, 1.12), M.BRICK); G.bar(0, H - 0.12, l, H, -0.25, 0.03, STONE); G.back(0, H - 0.6, l, H - 0.1, -0.25, tone(BRICK, 0.8), M.BRICK); return G; };
  side(X, 0, 0, 0, FOOT); side(0, W, X, W, FOOT); const A = side(X, W, X, 0, FOOT);
  A.bar(2.0, -0.05, 3.0, 2.1, 0, 0.05, 0x4a3b30); A.bar(1.9, 2.1, 3.1, 2.26, 0, 0.09, STONE); A.bar(4.4, 1.1, 5.7, 2.2, 0, 0.03, 0x20292c, M.GLASS); for (let i = 0; i < 6; i++) A.bar(4.45 + i * 0.24, 1.1, 4.48 + i * 0.24, 2.2, 0.03, 0.06, DARK); A.bar(2.42, 2.5, 2.58, 2.64, 0, 0.2, DARK); A.bar(2.44, 2.47, 2.56, 2.5, 0.05, 0.18, 0xffe2b0, M.LAMP);
  // Roof.
  const top = H - 0.6; S.quad([0.3, top, W - 0.25], [X - 0.25, top, W - 0.25], [X - 0.25, top, 0.25], [0.3, top, 0.25], 0x9c968a, M.CONCRETE); S.box(20, top + 0.5, 3.4, 1.5, 1, 1.2, 0xa7adaf, M.LOUVER, 'b'); S.cyl(27, 5.4, top, top + 1.1, 0.22, 0.22, 10, 0x8a5a48); for (const x of [6, 13]) S.cyl(x, 1.4, top, top + 0.5, 0.06, 0.06, 7, 0x6a6e70);
  B.block([[0, 0], [X, 0], [X, W], [0, W]], IN.top + 0.05, top); B.block([[0, 0], [0.25, 0], [0.25, W], [0, W]], top, H); B.block([[X - 0.25, 0], [X, 0], [X, W], [X - 0.25, W]], top, H); B.block([[0, 0], [X, 0], [X, 0.25], [0, 0.25]], top, H); B.block([[0, W - 0.25], [X, W - 0.25], [X, W], [0, W]], top, H);
  // What stops people below: the front, both sides, and everything behind the back room.
  for (const [a, b] of [[0, D0], [D1, W]]) B.block([[0, a], [IN.x0, a], [IN.x0, b], [0, b]], FOOT, IN.top); B.block([[0, D0], [IN.x0, D0], [IN.x0, D1], [0, D1]], DOOR.h, IN.top);
  B.block([[0, 0], [X, 0], [X, IN.z0], [0, IN.z0]], FOOT, IN.top); B.block([[0, IN.z1], [X, IN.z1], [X, W], [0, W]], FOOT, IN.top); B.block([[IN.x1, 0], [X, 0], [X, W], [IN.x1, W]], FOOT, IN.top);
  // A step of stone, worn in the middle, and what the pole hangs on.
  B.floor(-0.34, D0 - 0.2, IN.x0, D1 + 0.2, -0.03, 0xa39a87, M.STONE, 0.4);
  F.bar(POLE.z - 0.07, POLE.y - 0.5, POLE.z + 0.07, POLE.y + 0.52, 0.05, 0.09, BRASS, M.METAL); for (const s of [-1, 1]) { const y = POLE.y + s * 0.44; S.beam([-0.08, y, POLE.z], [-0.2, y, POLE.z], 0.035, BRASS); S.ball(-0.2, y + s * 0.13, POLE.z, 0.06, 0.06, 0.06, 12, 0xd9dee0, M.METAL); S.cyl(-0.2, POLE.z, Math.min(y, y + s * 0.09), Math.max(y, y + s * 0.09), 0.098, 0.098, 16, 0xd9dee0, M.METAL); }
  rod(S, [[-0.05, 2.62, 0.12], [-0.05, FOOT + 0.3, 0.12]], 0.035, 0x57605c);
}

/** The pole: red, white and blue go up for ever behind the glass. `turn` winds it on, `on` is its lamp. */
export function pole() {
  const map = paint(64, 256, (c, w, h) => { c.fillStyle = '#f5efe0'; c.fillRect(0, 0, w, h); for (const [col, at] of [['#c5282f', 0], ['#23539a', 0.5]] as const) for (let k = -1; k < 3; k++) { c.fillStyle = col; const y = (k + at) * h * 0.5; c.beginPath(); c.moveTo(0, y); c.lineTo(w, y - h * 0.5); c.lineTo(w, y - h * 0.5 + h * 0.125); c.lineTo(0, y + h * 0.125); c.fill(); } });
  map.wrapS = map.wrapT = THREE.RepeatWrapping; map.colorSpace = THREE.SRGBColorSpace;
  const on = { value: 0 }, shift = { value: 0 }, m = lambert({ name: 'barber-pole', uniforms: { uOn: on, uShift: shift }, fHead: 'uniform float uOn;', vHead: 'uniform float uShift;', color: 'float e = 0.45 + 0.55 * max(dot(n, V), 0.0); glow = diffuseColor.rgb * uOn * e * 1.25;', glow: '' }, { map }), was = m.onBeforeCompile;
  m.onBeforeCompile = (s, r) => { was.call(m, s, r); s.vertexShader = s.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\nvMapUv = vec2(uv.x * 2.0, uv.y * 1.6 + uShift);'); };
  m.userData.own = true;
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(0.083, 0.083, 0.72, 20, 1, true), m); mesh.position.set(-0.2, POLE.y, POLE.z);
  return { mesh, on, turn: (d: number) => { shift.value = (shift.value + d) % 1; } };
}

/** The door, on its hinge at z = 0 with its outside at x = 0; the slot, and who looks through it. */
export function door() {
  const S = new Shape(), F = new Face(S, 0, 0, 0, 0, 1), G = new Face(S, 0.06, 0, DOOR.w, 0, -1), w = DOOR.w - 0.02, C = 0x7c2a24, y = 1.52, u0 = 0.27, u1 = 0.71;
  F.wall(0.01, 0.01, w, DOOR.h - 0.02, 0, [{ u0, u1, v0: y - 0.045, v1: y + 0.045 }], C, M.BOARDS, 0.06, DARK); G.wall(0.03, 0.01, w, DOOR.h - 0.02, 0, [{ u0: DOOR.w - u1, u1: DOOR.w - u0, v0: y - 0.045, v1: y + 0.045 }], tone(C, 0.7), M.BOARDS);
  for (const [a, b, c, d] of [[0.12, 0.14, 0.45, 0.78], [0.54, 0.14, 0.86, 0.78]]) { F.bar(a, b, c, d, 0, 0.018, tone(C, 1.2)); F.bar(a + 0.05, b + 0.05, c - 0.05, d - 0.05, 0.018, 0.03, tone(C, 0.9)); }
  F.bar(0.01, 0.01, w, 0.1, 0, 0.022, BRASS, M.METAL); F.bar(u0 - 0.03, y - 0.075, u1 + 0.03, y - 0.047, 0, 0.022, BRASS, M.METAL); F.bar(u0 - 0.03, y + 0.047, u1 + 0.03, y + 0.075, 0, 0.022, BRASS, M.METAL);
  S.ball(-0.06, 0.98, w - 0.1, 0.03, 0.03, 0.03, 10, BRASS, M.METAL); S.ball(0.12, 0.98, w - 0.1, 0.03, 0.03, 0.03, 10, BRASS, M.METAL); S.tube([[-0.05, 0.98, w - 0.1], [0.12, 0.98, w - 0.1]], [0.011, 0.011], 8, BRASS);
  const P = new Shape(), Q = new Face(P, 0, 0, 0, 0, 1); Q.bar(u0 - 0.01, y - 0.05, u1 + 0.01, y + 0.05, 0.002, 0.014, 0x9a7a3a, M.METAL);
  // Two eyes, and brows that have seen a lot of haircuts.
  const E = new Shape(); for (const s of [-1, 1]) { const z = 0.49 + s * 0.058; E.ball(0.045, y - 0.006, z, 0.018, 0.0165, 0.025, 12, 0xf1ece0); E.ball(0.028, y - 0.006, z, 0.004, 0.0095, 0.0095, 10, 0x2a1c14); E.ball(0.0245, y - 0.002, z - 0.003, 0.002, 0.003, 0.003, 6, 0xffffff, M.LIT); E.box(0.03, y + 0.026, z, 0.02, 0.02, 0.066, 0x4a4540); E.box(0.036, y - 0.031, z, 0.02, 0.022, 0.07, 0xc0906c); }
  E.box(0.05, y - 0.005, 0.49, 0.02, 0.09, 0.05, 0xc99a74); E.box(0.075, y, 0.49, 0.01, 0.1, 0.46, 0x8e6549);
  return { leaf: geometry(S.done()), plate: geometry(P.done()), eyes: geometry(E.done()), slide: u1 - u0 + 0.03 };
}
