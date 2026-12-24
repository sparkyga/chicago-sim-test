import * as THREE from 'three';
import type { Pose } from '../../../anim/solve';
import { audio } from '../../../core/audio';
import { M, sign } from '../../../game/art';
import type { Game } from '../../../game/game';
import { lambert } from '../../../render/materials';
import { People, WEAR } from '../../../render/people';
import { Shape } from '../../../world/build/shape';
import { FLOOR } from '../line';
import { SIT } from '../ride';
import { rides } from './deck';
import { abs, clamp, cos, ease, hypot, lane, lead, max, min, mix, PI, sin, span, speaker } from './kit';
import { place, type Month, type Scene } from './month';
import { Loose, Worn } from './worn';

/** The pool between the two gates and beyond: half length, half width, height of its rim and of the water at rest, above the planks. */
const HX = 2.74, HZ = 0.72, RIM = 0.74, WET = 0.57, SLOPE = 0.245 /* 14 degrees */, TILE = 0x3aa7c9, WHITE = 0xf3f1e8;
/** The high chair, and who floats where at rest. */
const CHAIR = { x: -5.15, z: -0.42, up: 1.0 };

/** Walls of the pool with tiles, a ladder at each end, and what lies around it. */
function basin() {
  const S = new Shape(), y = FLOOR, T = 0.07;
  for (const s of [1, -1]) {
    S.quad(...face([-HX, y, s * (HZ + T)], [HX, y, s * (HZ + T)], RIM, s), 0x2f7fb0); S.quad(...face([HX, y + 0.02, s * HZ], [-HX, y + 0.02, s * HZ], RIM - 0.02, s), TILE, M.TILE);
    S.box(0, y + RIM, s * (HZ + T / 2), 2 * HX + 0.24, 0.055, 0.17, WHITE, M.GLOSS);
    S.box(s * (HX + T / 2), y + RIM, 0, 0.17, 0.055, 2 * HZ + 0.2, WHITE, M.GLOSS); S.box(s * (HX + T / 2), y + RIM / 2, 0, T, RIM, 2 * HZ + 2 * T, 0x2f7fb0, 0, 'tb'); S.quad(...(s > 0 ? [[HX, y + 0.02, HZ], [HX, y + 0.02, -HZ], [HX, y + RIM, -HZ], [HX, y + RIM, HZ]] : [[-HX, y + 0.02, -HZ], [-HX, y + 0.02, HZ], [-HX, y + RIM, HZ], [-HX, y + RIM, -HZ]]).reverse() as Q4, TILE, M.TILE);
    for (let i = 0; i < 9; i++) S.box(-HX + 0.34 + i * 0.6, y + 0.36, s * (HZ + T + 0.012), 0.3, 0.3, 0.02, i % 2 ? 0xf2c84b : 0x57b6d8); // painted squares on the outside
    // Ladders, bent tube over the rim.
    for (const d of [0.17, -0.17]) S.tube([[s * (HX + 0.3), y, d], [s * (HX + 0.2), y + 1.02, d], [s * (HX + 0.08), y + 1.1, d], [s * (HX - 0.08), y + 1.02, d], [s * (HX - 0.12), y + 0.4, d]], [0.018, 0.018, 0.018, 0.018, 0.018], 6, 0xc9d0d4, M.METAL); for (const h of [0.26, 0.52]) S.box(s * (HX + 0.27 - h * 0.09), y + h, 0, 0.09, 0.025, 0.34, 0xc9d0d4, M.METAL);
  }
  S.quad([-HX, y + 0.02, HZ], [HX, y + 0.02, HZ], [HX, y + 0.02, -HZ], [-HX, y + 0.02, -HZ], 0x49b8d6, M.TILE); for (const z of [-0.36, 0, 0.36]) S.box(0, y + 0.024, z, 2 * HX - 0.7, 0.006, 0.05, 0x1f5f8a, 0, 'b');
  // The chair of the lifeguard: four legs, rungs, a seat with arms, a parasol.
  const { x, z, up } = CHAIR, W = WHITE; for (const a of [0.3, -0.3]) for (const b of [0.28, -0.28]) S.beam([x + a * 1.35, y, z + b * 1.25], [x + a, y + up + 0.42, z + b], 0.05, W); for (const h of [0.3, 0.62, 0.94]) S.box(x + 0.36 - h * 0.05, y + h, z, 0.045, 0.045, 0.62, W); for (const b of [0.31, -0.31]) { S.box(x, y + 0.6, z + b, 0.72, 0.04, 0.04, W); S.box(x, y + up + 0.66, z + b, 0.62, 0.035, 0.07, W); }
  S.box(x, y + up + 0.41, z, 0.62, 0.05, 0.6, W, M.PLANKS); S.box(x - 0.31, y + up + 0.78, z, 0.045, 0.7, 0.6, W, M.BOARDS); S.box(x + 0.34, y + up + 0.02, z, 0.24, 0.04, 0.56, W);
  S.cyl(x - 0.36, z + 0.3, y + up, y + up + 1.42, 0.016, 0.016, 6, 0xc9d0d4); S.box(x - 0.345, y + up + 0.78, z, 0.02, 0.42, 0.42, 0xd2362c); S.box(x - 0.356, y + up + 0.78, z, 0.012, 0.32, 0.1, W); S.box(x - 0.356, y + up + 0.78, z, 0.012, 0.1, 0.32, W);
  // A ring on the railing, towels, deck chairs in front, a cooler, sandals.
  { const p: number[][] = []; for (let i = 0; i <= 24; i++) { const a = (i / 24) * 2 * PI; p.push([-5.0 + cos(a) * 0.27, y + 0.62 + sin(a) * 0.27, 1.2]); } for (let i = 0; i < 24; i++) S.tube([p[i], p[i + 1]], [0.062, 0.062], 8, i % 6 < 3 ? 0xe8442f : W, M.GLOSS, false); }
  for (const [a, c, d] of [[1.6, 0xe8574a, WHITE], [-0.9, 0x3f8fc0, 0xf2c84b]] as const) for (const s of [a > 0 ? 1 : -1]) { for (let k = 0; k < 6; k++) { S.box(a - 0.3 + k * 0.12, y + 0.86, s * 1.255, 0.12, 0.5, 0.012, k % 2 ? c : d, M.FABRIC); S.box(a - 0.3 + k * 0.12, y + 0.94, s * 1.375, 0.12, 0.34, 0.012, k % 2 ? c : d, M.FABRIC); S.box(a - 0.3 + k * 0.12, y + 1.127, s * 1.315, 0.12, 0.012, 0.13, k % 2 ? c : d, M.FABRIC); } }
  for (const [cx, cz, c] of [[5.5, -0.7, 0xf2c84b], [5.5, 0.7, 0xe8574a]] as const) { // lying back, seen from the side: a long Z of canvas
    const p = [[-0.72, 0.86], [-0.32, 0.36], [0.24, 0.42], [0.78, 0.3]]; for (let i = 0; i < 3; i++) for (let k = 0; k < 5; k++) { const [a, b] = [p[i], p[i + 1]], z0 = cz - 0.27 + k * 0.108, z1 = z0 + 0.108, u = 0.35, m = [mix(a[0], b[0], 0.5) + 0.0, mix(a[1], b[1], 0.5) - 0.03 * u]; for (const [s, e] of [[a, m], [m, b]]) S.quad([cx + s[0], y + s[1], z1], [cx + e[0], y + e[1], z1], [cx + e[0], y + e[1], z0], [cx + s[0], y + s[1], z0], k % 2 ? c : WHITE, M.FABRIC, true); }
    for (const s of [0.29, -0.29]) { S.tube(p.map(([a, b]) => [cx + a, y + b, cz + s]), [0.016, 0.016, 0.016, 0.016], 6, 0xd9dee0, M.METAL); S.tube([[cx - 0.42, y, cz + s], [cx - 0.3, y + 0.38, cz + s]], [0.015, 0.015], 5, 0xd9dee0, M.METAL); S.tube([[cx + 0.62, y, cz + s], [cx + 0.6, y + 0.33, cz + s]], [0.015, 0.015], 5, 0xd9dee0, M.METAL); S.tube([[cx - 0.5, y + 0.6, cz + s * 1.12], [cx + 0.05, y + 0.6, cz + s * 1.12], [cx + 0.12, y + 0.42, cz + s]], [0.016, 0.016, 0.016], 5, WHITE); }
  }
  S.box(6.6, y + 0.19, 0, 0.36, 0.34, 0.5, 0xd8443a, M.GLOSS); S.box(6.6, y + 0.385, 0, 0.38, 0.06, 0.52, WHITE, M.GLOSS); for (const [a, b, c] of [[6.52, -0.1, 0x3f8f5b], [6.68, 0.12, 0xd98a32]]) S.cyl(a, b, y + 0.41, y + 0.6, 0.032, 0.03, 8, c, M.GLOSS);
  for (const [a, b] of [[4.62, 0.98], [4.76, 1.05]]) { S.box(a, y + 0.012, b, 0.24, 0.022, 0.09, 0x3a6f9f); S.beam([a + 0.05, y + 0.03, b - 0.04], [a + 0.05, y + 0.05, b + 0.04], 0.012, 0xf2c84b); }
  // Palms in tubs beside the chair of the lifeguard and at the front, from a garden centre.
  for (const [px, pz, h] of [[-6.62, 0.86, 1.75], [6.62, 1.0, 1.5], [6.62, -1.0, 1.62], [-6.7, -1.02, 1.3]]) { S.cyl(px, pz, y, y + 0.3, 0.15, 0.19, 10, 0xb5603c); S.tube([[px, y + 0.28, pz], [px + 0.05, y + h * 0.6, pz], [px + 0.02, y + h, pz]], [0.04, 0.032, 0.026], 7, 0x8a6a45, M.FABRIC); for (let i = 0; i < 9; i++) { const a = i * 0.698, c = cos(a), n = sin(a), q = (u: number, w: number) => { const r = 0.62 * u, d = 0.2 * u - 0.55 * u * u; return [px + 0.02 + c * r - n * w, y + h + d, pz + n * r + c * w]; }; for (let k = 0; k < 4; k++) { const u0 = k / 4, u1 = (k + 1) / 4, w0 = 0.09 * sin((0.15 + u0 * 0.85) * PI), w1 = 0.09 * sin((0.15 + u1 * 0.85) * PI); S.quad(q(u0, -w0), q(u1, -w1), q(u1, w1), q(u0, w0), i % 2 ? 0x3f8f4b : 0x337a40, 0, true); } } }
  return S;
}
type Q4 = [number[], number[], number[], number[]];
const face = (a: number[], b: number[], h: number, s: number): Q4 => { const q: Q4 = [a, b, [b[0], b[1] + h, b[2]], [a[0], a[1] + h, a[2]]]; return (s > 0) === (b[0] > a[0]) ? q : [q[1], q[0], q[3], q[2]]; };

/** The surface: a sheet that tips as a whole and carries small waves. */
function water() {
  const g = new THREE.PlaneGeometry(2 * HX, 2 * HZ, 44, 12).rotateX(-PI / 2), u = { uTip: { value: new THREE.Vector4() }, uChop: { value: 0 } };
  const move = `float h = transformed.z * uTip.x + transformed.x * uTip.y + uTip.z * sin(transformed.z * 4.36 * 0.5) * 0.5; h += uChop * (0.018 * sin(transformed.x * 5.1 + uTime * 4.3) + 0.014 * sin(transformed.z * 9.0 - uTime * 5.2 + transformed.x * 2.0)); transformed.y += clamp(h, -${(WET - 0.06).toFixed(2)}, 0.34);`;
  const mat = lambert({ name: 'flatcar-water', uniforms: u, vHead: 'uniform vec4 uTip; uniform float uChop; varying vec2 vPool;', vBegin: `vPool = position.xz; ${move}`, fHead: 'varying vec2 vPool; uniform vec4 uTip; uniform float uChop;',
    color: `vec2 q = vPool; float t = uTime; vec2 e = vec2(0.0);
      vec3 N = normalize(vec3(-uTip.y - uChop * (0.09 * cos(q.x * 5.1 + t * 4.3)) - 0.05 * cos(q.x * 11.0 + q.y * 7.0 + t * 3.0), 1.0, -uTip.x - uChop * 0.12 * cos(q.y * 9.0 - t * 5.2 + q.x * 2.0) - 0.05 * sin(q.y * 13.0 - q.x * 5.0 + t * 2.4)));
      float a = sin(q.x * 7.0 + 1.6 * sin(q.y * 6.0 + t * 1.3)) + sin(q.y * 9.0 + 1.7 * sin(q.x * 5.0 - t * 1.1)), web = pow(max(0.0, 1.0 - abs(a) * 0.9), 3.0), f = pow(1.0 - max(dot(N, V), 0.0), 4.0);
      float lane = smoothstep(0.045, 0.02, abs(abs(q.y + 0.05 * sin(q.x * 6.0 + t * 2.0)) - 0.36));
      vec3 deep = mix(vec3(0.06, 0.42, 0.56), vec3(0.02, 0.13, 0.26), lane * 0.55);
      diffuseColor.rgb = deep + vec3(0.18, 0.34, 0.34) * web; glow = (deep * 0.55 + vec3(0.25, 0.5, 0.5) * web * 0.5) * uNight * 0.8 + skyAt(reflect(-V, N)) * (0.06 + 0.7 * f); n = N;`, glow: '' });
  mat.userData.own = true; const m = new THREE.Mesh(g, mat); m.position.y = FLOOR + WET; m.frustumCulled = false; m.receiveShadow = true;
  return { m, u };
}
/** Height of the surface over a place, as in the shader. */
const level = (v: THREE.Vector4, x: number, z: number) => clamp(z * v.x + x * v.y + v.z * sin(z * 2.18) * 0.5, -(WET - 0.06), 0.34);

/** An air mattress along x: tubes side by side, a pillow at the head, -x. */
function mattress(a: number, b: number) {
  const S = new Shape(); for (let i = 0; i < 5; i++) S.tube([[-0.88, 0, (i - 2) * 0.128], [-0.84, 0, (i - 2) * 0.128], [0.86, 0, (i - 2) * 0.128], [0.9, 0, (i - 2) * 0.128]], [0.03, 0.068, 0.068, 0.03], 9, i % 2 ? a : b, M.GLOSS); S.tube([[-0.76, 0.075, -0.31], [-0.76, 0.075, -0.28], [-0.76, 0.075, 0.28], [-0.76, 0.075, 0.31]], [0.03, 0.068, 0.068, 0.03], 10, a, M.GLOSS); return S;
}
function duck() { const S = new Shape(); S.ball(0, 0, 0, 0.1, 0.07, 0.075, 12, 0xf6c62e, M.GLOSS); S.ball(0.065, 0.085, 0, 0.05, 0.05, 0.046, 10, 0xf6c62e, M.GLOSS); S.ball(0.118, 0.078, 0, 0.028, 0.012, 0.022, 7, 0xe8702a, M.GLOSS); for (const s of [1, -1]) S.ball(0.095, 0.103, 0.026 * s, 0.008, 0.009, 0.006, 5, 0x1a1a1a, M.GLOSS); S.ball(-0.1, 0.035, 0, 0.035, 0.03, 0.03, 6, 0xf6c62e, M.GLOSS); return S; }
const shades = (S: Shape) => { for (const s of [1, -1]) S.ball(0.108, 0.108, 0.04 * s, 0.018, 0.021, 0.029, 8, 0x16181a, M.GLOSS); S.beam([0.12, 0.113, -0.015], [0.12, 0.113, 0.015], 0.008, 0x16181a); for (const s of [1, -1]) S.beam([0.105, 0.112, 0.066 * s], [0.0, 0.112, 0.112 * s], 0.008, 0x16181a); };
const cross = (S: Shape) => { S.ball(0.045, 0.13, 0.055, 0.1, 0.045, 0.045, 8, 0xd8342a); for (const [w, h] of [[0.014, 0.05], [0.05, 0.014]]) S.box(0.138, 0.13, 0.055, 0.012, h, w, WHITE); S.tube([[0.1, 0.24, 0.05], [0.158, 0.02, 0.0], [0.1, 0.24, -0.05]], [0.004, 0.004, 0.004], 4, 0xf2c84b); S.box(0.165, 0.005, 0, 0.018, 0.02, 0.045, 0xe8d8a0, M.METAL); };
/** Straw, with a wide brim: she has it over her face. */
const straw = (S: Shape) => { S.tube([[0.13, 0.05, 0], [0.145, 0.06, 0]], [[0.2, 0.2], [0.19, 0.19]], 18, 0xdfc07a, M.FABRIC); S.tube([[0.145, 0.06, 0], [0.225, 0.075, 0]], [[0.105, 0.1], [0.085, 0.08]], 14, 0xdfc07a, M.FABRIC); S.tube([[0.15, 0.06, 0], [0.17, 0.064, 0]], [[0.108, 0.103], [0.103, 0.099]], 14, 0xd8443a, 0, false); };

/** Flat on the back, on something that floats: head at -x. In the frame of somebody who looks ahead. */
const lying = (t: number, k: number): Pose => ({ hip: [0, 0.12, 0], lean: -1.47, hips: [0, -1.45, 0], hands: [[-0.12, 0.1 + 0.01 * sin(t * 0.7), 0.42 + 0.03 * sin(t * 0.5 + k)], [k ? -0.2 : -0.72, k ? 0.3 : 0.16, k ? -0.03 : -0.2]], palm: [[0, -1, 0], k ? [0, -1, 0] : [0, 1, 0]], tips: [[1, -0.3, 0.6], k ? [0.2, 0, 1] : [-0.4, 0, 1]], seat: true, feet: [[0.86, 0.13, 0.1], [k ? 0.5 : 0.85, k ? 0.16 : 0.13, -0.1]], toe: [0.9, k ? 0 : 0.8], look: -0.02, face: 0.2 * sin(t * 0.21 + k), out: [0.3, 0.3] });

/** A swimming pool as long as the car, and somebody who sees to it that nobody runs. */
export function july(g: Game): Month {
  const root = new THREE.Group(), world = new THREE.Group(), people = new People(3, 160, 160), pool = water(), toys = new Loose([mattress(0xf2c84b, WHITE), mattress(0xe8574a, 0xf6b0a0), mattress(0x3f8fc0, WHITE), duck()]), mats = toys.list, [, , ring, bird] = toys.list, shade = rides((() => { const S = new Shape(), n = 8; for (let i = 0; i < n; i++) { const p = (k: number, r: number, h: number) => { const a = (k / n) * 2 * PI; return [cos(a) * r, h, sin(a) * r]; }; S.quad(p(i + 1, 0.62, 0), p(i, 0.62, 0), p(i, 0.32, 0.17), p(i + 1, 0.32, 0.17), i % 2 ? 0xd8342a : WHITE, M.FABRIC, true); S.quad(p(i + 1, 0.32, 0.17), p(i, 0.32, 0.17), [0, 0.24, 0], [0, 0.24, 0], i % 2 ? 0xd8342a : WHITE, M.FABRIC, true); } return S; })(), true, true);
  const board = sign('NO RUNNING. NO DIVING. NO STANDING NEAR DOORS.', 1.75, 0.2, '#f6f3ea', '#1f5f8a', 0.35); board.rotation.y = -PI / 2; board.position.set(1.2, FLOOR + 0.84, 1.272); board.scale.setScalar(1);
  shade.position.set(CHAIR.x - 0.36, FLOOR + CHAIR.up + 1.42, CHAIR.z + 0.3); shade.rotation.z = 0.14; root.add(rides(basin(), false, true), pool.m, toys.mesh, shade, board); world.add(people.root);
  const skin = [0x9a6038, 0xf0c4a4, 0x704327], guard = people.add({ x: 0, y: -99, z: 0, mode: 'sit', phase: 0.2, keen: true, folk: { skin: skin[0], hair: 0x1f1a19, top: 0xd8342a, low: 0xd8342a, accent: WHITE, wear: WEAR.shorts | WEAR.barefoot } });
  const lie = [people.add({ x: 0, y: -99, z: 0, mode: 'sit', phase: 0.5, keen: true, folk: { skin: skin[1], hair: 0xa5482a, top: 0x2f7f8f, low: 0x2f7f8f, accent: WHITE, wear: WEAR.shorts | WEAR.barefoot | WEAR.longHair } }), people.add({ x: 0, y: -99, z: 0, mode: 'sit', phase: 0.9, keen: true, folk: { skin: skin[2], hair: 0x1f1a19, top: skin[2], low: 0xe0a93b, accent: WHITE, wear: WEAR.shorts | WEAR.barefoot } })];
  const worn = new Worn([{ p: guard, bone: 'head', draw: shades }, { p: guard, bone: 'chest', draw: cross }, { p: lie[0], bone: 'head', draw: straw }, { p: lie[1], bone: 'head', draw: shades }]); world.add(worn.mesh);
  const say = speaker(g, 'Lifeguard', { hz: 128, quick: 1.05 }), tip = pool.u.uTip.value;
  /** Tilt across and along with their speeds, the second wave, and how rough it is. */
  let ax = 0, vx = 0, az = 0, vz = 0, s2 = 0, v2 = 0, chop = 0.3, whistle = 0, ran = 0, point = 0, look = 0, slop = 0, wasIn = false, spin = 0;
  const float = [{ x: 1.72, z: 0.24, v: 0, w: 0 }, { x: -1.72, z: -0.2, v: 0, w: 0 }, { x: 0, z: 0.02, v: 0, w: 0 }, { x: 0.2, z: -0.5, v: 0, w: 0 }], F = new THREE.Vector3();

  guard.pose = (t: number): Pose => {
    const P: Pose = { hip: [-0.06, 0.5, 0], lean: -0.1 + 0.02 * sin(t * 0.6), hands: [[0.24, 0.63, 0.24], [0.24, 0.63, -0.24]], palm: [[0, -1, 0], [0, -1, 0]], tips: [[1, -0.15, 0], [1, -0.15, 0]], seat: true, feet: [[0.42, 0.06, 0.16], [0.42 + 0.03 * sin(t * 1.4), 0.09 + 0.03 * sin(t * 1.4), -0.14]], toe: [0, 0.2], grip: [0.3, 0.3], hold: [1, 1], point: [0, 0], face: look, look: 0.32, knee: [0.25, 0.25] };
    lead(P, 0, [0.46, 1.06, 0.12], point, { palm: [0, -0.4, 1], tips: [1, -0.25, 0], grip: 0.9 }); P.point = [point, 0]; lead(P, 1, [0.17, 1.17, -0.04], whistle > 0 ? span(1.2 - whistle, 0, 1.2, 0.2) : 0, { palm: [-1, 0, 0.2], tips: [0, 0.6, 1], grip: 0.8 }); return P;
  };
  lie.forEach((p, i) => { p.pose = (t: number) => lying(t, i); });
  const swims = (s: Scene) => s.trip?.seat === 0;

  return {
    id: 7, root, world, tones: [0xffd060, 0xff5a3c, 0x4fd6e0, 0xffd060, 0xff8fb0], light: 0xffd8a0, wave: 0.25, sits: 'Sit',
    free: (x, z) => { if (abs(x) < HX + 0.34) return abs(z) > HZ + 0.27; if (x < -4.45) return z > 0.12 && z < 1.02 && x > -6.35; if (x > 4.75) return abs(z) < 0.3 && x < 6.3; return !lane(x) || abs(z) < 1.1; },
    seats: SEATS,
    does: (s) => (s.halt && s.stood > 0.5 ? null : s.out > 0 || s.trip!.seat >= 0 ? null : abs(s.me.x) < HX + 0.9 && abs(s.me.z) < 1.2 ? { label: 'Get in', act: () => s.sit(0) } : null),
    seated: (n, s) => { const now = n === 0; if (now !== wasIn) { audio.play('splash', 0.5); chop = 1; if (now) say(s, 'in', 'Shoes off next time.'); wasIn = now; } if (now && !s.trip?.outside) g.player.pitch = 0.12; },
    step: (dt, s) => {
      const on = s.trip!, fast = g.input.held('ShiftLeft', 'ShiftRight') && on.seat < 0 && hypot(...g.input.move()) > 0.5; ran = fast ? ran + dt : 0;
      if (ran > 0.35 && whistle <= 0) { ran = -6; whistle = 1.2; for (const [t, l] of [[0, 0.16], [0.24, 0.4]]) { audio.tone(2350, 0.06, l + 0.12, 'square', t, 0.01, 2400); audio.tone(2790, 0.05, l + 0.12, 'sine', t, 0.01); } g.hud.line('Lifeguard', 'No running.', 2.6); }
      if (s.halt) return; const first = on.from === s.last;
      if (first && s.since > 8.6) say(s, 'hello', 'Deep end in front, shallow end behind. In the curve it is the other way around.');
      if (s.last === 'fullerton' && s.since > 16) say(s, 'rule', 'No diving. No ball games. No getting off in the pool.');
      if (s.last === 'armitage' && s.since > 24 && s.since < 32) say(s, 'curve', 'Curve. Everybody hold on to something that floats.');
      if (s.last === 'armitage' && s.since > 92) say(s, 'back', 'Same water every year. Hardly any left.');
    },
    pose: (dt, s) => { if (!swims(s)) return false; const t = s.fleet.clock; g.avatar.update(dt, 'ride', 0, { pose: { ...SIT, hip: [-0.1, 0.5, 0], lean: -0.62, hands: [[-0.02, 0.5 + 0.02 * sin(t), 0.44], [-0.02, 0.5 + 0.02 * sin(t + 1), -0.44]], palm: [[0, -1, 0], [0, -1, 0]], tips: [[1, -0.2, 0.5], [1, -0.2, -0.5]], feet: [[0.78, 0.5, 0.1], [0.74, 0.55 + 0.03 * sin(t * 0.8), -0.1]], toe: [0.8, 0.8], look: 0.2 } }); return true; },
    update: (dt, s) => {
      const far = s.tr.near > 170; root.visible = s.tr.near < 220; for (const p of people.all) p.hidden = far; board.visible = s.tr.near < 60;
      // The water leans against the curve and against the brakes, swings back past the middle and comes to rest after a while. A second wave runs across.
      if (dt > 0) {
        const n = Math.ceil(min(dt, 0.1) / 0.02), h = min(dt, 0.1) / n; let hard = 0;
        for (let i = 0; i < n; i++) { const wx = clamp(s.curve * 0.155, -SLOPE, SLOPE), wz = clamp(-s.push * 0.05, -0.075, 0.075); vx += ((wx - ax) * 30 - vx * 1.15) * h; ax = clamp(ax + vx * h, -0.34, 0.34); vz += ((wz - az) * 7 - vz * 0.7) * h; az = clamp(az + vz * h, -0.1, 0.1); v2 += ((ax - s2) * 78 - v2 * 1.3 - s2 * 30) * h; s2 = clamp(s2 + v2 * h, -0.3, 0.3); }
        hard = abs(vx) + abs(vz) * 1.4; chop += (0.22 + 0.5 * min(1, s.tr.v / 14) + min(1.6, hard * 2) - chop) * (1 - Math.exp(-2.2 * dt));
        // Over the rim it goes, and down into the street.
        if (!far && abs(ax) > 0.2 && (slop -= dt) < 0) { slop = 0.05; for (let i = 0; i < 3; i++) { F.set((Math.random() - 0.5) * 5, FLOOR + RIM + 0.06, Math.sign(ax) * (HZ + 0.1)).applyMatrix4(s.m); const c = cos(s.q.a), e = sin(s.q.a), o = Math.sign(ax) * (0.8 + Math.random()); g.fx.add(F.x, F.y, F.z, c * s.tr.v * 0.8 + e * o, 0.9 + Math.random(), -e * s.tr.v * 0.8 + c * o, 0.8, 0.09, 0xbfe8f4, 0.7, 0.05, 9); } if (Math.random() < 0.12) audio.play('splash', 0.22 * (s.trip ? 1 : audio.near(s.q.x, s.q.z, 60))); }
        if (s.trip) audio.loop('water', min(0.16, 0.012 + hard * 0.09), 0.9 + min(0.5, hard * 0.4));
        for (const f of float) { const half = f === float[3] ? 0.1 : 0.36, lx = f === float[3] ? 0.1 : 0.92; f.w += (ax * 9.8 * 0.5 - f.w * 1.9 + (Math.random() - 0.5) * chop * 0.5) * dt * (f === float[3] ? 1.3 : 0.7); f.z = clamp(f.z + f.w * dt, -HZ + half, HZ - half); if (abs(f.z) > HZ - half - 0.001) f.w *= -0.35; f.v += (-az * 9.8 * 0.6 - f.v * 0.9) * dt; f.x = clamp(f.x + f.v * dt, -HX + lx, HX - lx); }
        // Three in a row, end to end, and nobody goes through anybody.
        const [a, b, c] = float; a.x = max(a.x, 0.95); b.x = min(b.x, -0.95); c.x = clamp(c.x, b.x + 1.86, a.x - 1.86); spin += dt * (0.2 + abs(ax) * 4);
        if (whistle > 0) whistle -= dt; const busy = ran < 0 ? 1 : 0; if (ran < 0) ran = min(0, ran + dt); point += ((ran < -3.6 ? 1 : 0) - point) * (1 - Math.exp(-6 * dt));
        const to = s.trip && hypot(s.me.x - CHAIR.x, s.me.z - CHAIR.z) < 9 && (busy || sin(s.since * 0.31) > 0) ? clamp(-Math.atan2(s.me.z - CHAIR.z, max(0.1, s.me.x - CHAIR.x)), -1, 1) : 0.4 * sin(s.since * 0.4); look += (to - look) * (1 - Math.exp(-3 * dt));
      }
      // At the last stop somebody pulls the plug.
      const dry = s.tr.halt === s.tr.line.halts.length - 1 || s.gone > 0 ? ease(((s.gone > 0 ? 99 : s.stood) - 4) / 8.5) : 0, low = dry * (WET - 0.03); pool.m.position.y = FLOOR + WET - low; ax *= 1 - dry * 0.1;
      if (dry > 0 && dry < 1 && dt > 0 && !far) {
        say(s, 'out', 'Everybody out. The street gets it back now.');
        for (let i = 0; i < 2; i++) { F.set((Math.random() - 0.5) * 0.3, FLOOR - 0.4, (Math.random() - 0.5) * 0.3).applyMatrix4(s.m); g.fx.add(F.x, F.y, F.z, 0, -1.5, 0, 1.1, 0.1, 0xbfe8f4, 0.75, 0.05, 9); }
        if (s.trip || audio.near(s.q.x, s.q.z, 50) > 0.05) { audio.loop('water', 0.09, 0.7); if (dry > 0.8 && Math.random() < dt * 9) audio.tone(130 + 260 * Math.random(), 0.05 * (dry - 0.6) * 2, 0.16, 'sine', 0, 0.02, 420 + 300 * Math.random()); }
      }
      tip.set(ax * (1 - dry), az * (1 - dry), (s2 - ax) * 0.9 * (1 - dry), 0); pool.u.uChop.value = chop * (1 - 0.7 * dry);
      const on = (m: THREE.Object3D, f: { x: number; z: number }, h: number) => { const y = FLOOR + WET + level(tip, f.x, f.z) + 0.012 * chop * sin(s.fleet.clock * 3.1 + f.x * 2); m.position.set(f.x, max(FLOOR + 0.07, y - low + h), f.z); m.rotation.set(-Math.atan(ax) * (1 - dry), 0, Math.atan(az) * (1 - dry), 'YXZ'); };
      on(mats[0], float[0], 0.02); on(mats[1], float[1], 0.02); on(ring, float[2], 0.02); on(bird, float[3], 0.03); bird.rotation.y = spin; toys.done();
      place(guard, s, CHAIR.x - 0.02, CHAIR.z, 0, CHAIR.up - 0.04); lie.forEach((p, i) => { const f = float[i]; place(p, s, f.x, f.z, 0, mats[i].position.y - FLOOR + 0.03); });
      SEATS[0][0] = float[2].x - 0.12; SEATS[0][1] = float[2].z; SEATS[0][3] = ring.position.y - FLOOR - 0.36; if (s.trip?.seat === 0) { s.trip.x = SEATS[0][0]; s.trip.z = SEATS[0][1]; }
      people.update(g.stage.camera.position); worn.update(people);
    },
    peek: () => ({ tilt: ax, along: az, floats: float.map((f) => f.z), level: pool.m.position.y - FLOOR }),
    dispose: () => { people.dispose(); worn.dispose(); toys.dispose(); }
  };
}
/** The mattress that is free, which floats, and two deck chairs. */
const SEATS: [number, number, number, number][] = [[0, 0.02, 0, 0.08], [5.24, -0.7, PI, -0.12], [5.24, 0.7, PI, -0.12]];
