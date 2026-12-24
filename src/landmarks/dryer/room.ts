import * as THREE from 'three';
import { DISPLAY, M, paint, panel, PROP } from '../../game/art';
import type { Builder } from '../../game/builder';
import { lambert } from '../../render/materials';
import { geometry } from '../../render/models';
import { Shape } from '../../world/build/shape';
import { dice, Face, type P3, type Prints, rod, tone, words } from '../shows/kit';
import { type Kind, PAIR, sock, SOCK_AT_REST } from './cast';
import { type Pen, PI } from './cloth';
import { BOARD, CHAIR, CHAIRS, DOOR, DOWN, dryerAt, GLASS, MIDDLE, PITCH, ROOM, SEVEN, UP, WASH, Z0, Z1 } from './plan';
import { note } from './row';

const STEEL = 0xc6ccd0, CHROME = 0xe9edf0, DARK = 0x2a2f34, TEAL = 0x2f9a9c, WHITE = 0xf4f5f0, WALL = 0xe6ece2, TILES = 0x8cc7bd, ORANGE = 0xec7a2c;
type C = CanvasRenderingContext2D;
const N = Z0 + 0.12, S1 = Z1 - 0.12;

/** One column of two dryers, its face at x = 0 looking along -x, the middle of it at z = 0. The doors are not on it. */
function stack(): Shape {
  const S = new Shape(), F = new Face(S, 0, 0, 0, 0, 1), hw = PITCH / 2, n = 28;
  F.bar(-hw, 0, hw, 0.13, -0.3, -0.05, DARK, 0, 'lrb');
  for (const cy of [UP, DOWN]) {
    // Front with a round hole in it: from the hole out to the edge of the plate.
    const lo = cy - 0.42, hi = cy + 0.42, edge = (a: number): [number, number] => { const c = Math.cos(a), s = Math.sin(a), k = Math.min(hw / Math.max(1e-6, Math.abs(c)), 0.42 / Math.max(1e-6, Math.abs(s))); return [Math.max(-hw, Math.min(hw, c * k)), Math.max(lo, Math.min(hi, cy + s * k))]; };
    const at: number[] = [...Array.from({ length: n }, (_, i) => (i / n) * PI * 2), ...[[1, 1], [-1, 1], [-1, -1], [1, -1]].map(([x, y]) => (Math.atan2(y * 0.42, x * hw) + PI * 2) % (PI * 2))].sort((a, b) => a - b), R = 0.305;
    at.forEach((a, i) => { const b = at[(i + 1) % at.length]; if (Math.abs(a - b) < 1e-4) return; const [u0, v0] = edge(a), [u1, v1] = edge(b); S.quad(F.p(Math.cos(a) * R, cy + Math.sin(a) * R), F.p(u0, v0), F.p(u1, v1), F.p(Math.cos(b) * R, cy + Math.sin(b) * R), STEEL); });
    F.bar(-hw, lo - 0.0, -hw + 0.012, hi, 0, 0.012, tone(STEEL, 0.72)); F.bar(hw - 0.012, lo, hw, hi, 0, 0.012, tone(STEEL, 0.72));
    // Coins and heat, on a strip above the door.
    const v = hi - 0.005; F.bar(-hw, v, hw, v + 0.125, -0.02, 0.022, TEAL); F.bar(-0.2, v + 0.03, 0.02, v + 0.095, 0.022, 0.028, DARK); F.bar(0.14, v + 0.02, 0.27, v + 0.105, 0.022, 0.06, CHROME); F.bar(0.16, v + 0.055, 0.25, v + 0.066, 0.06, 0.075, tone(STEEL, 0.6)); F.disc(0.345, v + 0.062, 0.02, 0.032, 10, 0x4a3a30);
  }
  return S;
}
/** The door of a dryer: a ring of chrome on a hinge at z = 0, its middle at z = REACH. */
export const REACH = 0.36, SEEN = GLASS - 0.016;
function door(): Shape {
  const S = new Shape(), F = new Face(S, 0, 0, 0, 0, 1);
  F.ring(REACH, 0, GLASS, 0.335, 0.012, 0.06, CHROME, 0, 0, 1, 60); F.ring(REACH, 0, SEEN, GLASS + 0.004, 0.02, 0.05, DARK, 0, 0, 1, 60);
  F.bar(-0.02, -0.07, 0.05, 0.07, 0.0, 0.045, STEEL); F.bar(REACH + 0.3, -0.05, REACH + 0.355, 0.05, 0.05, 0.085, DARK);
  return S;
}
/** A top loader against a wall behind it at x = 0; one stands in front of it at x > 0. */
function washer(): Shape {
  const S = new Shape(), x = 0.36, w = 0.68;
  S.box(x, 0.5, 0, 0.66, 0.84, w, WHITE, 0, 'b'); S.box(x, 0.05, 0, 0.6, 0.1, w - 0.04, DARK, 0, 'tb'); S.box(x + 0.03, 0.925, 0, 0.56, 0.02, w - 0.02, tone(WHITE, 0.93), 0, 'b'); S.box(x + 0.06, 0.945, 0, 0.42, 0.022, 0.5, WHITE, 0, 'b'); S.box(x + 0.275, 0.95, 0, 0.02, 0.02, 0.16, tone(STEEL, 0.8));
  // Sloped back with a dial, a slide for coins and a stripe.
  S.quad([0.2, 0.92, w / 2], [0.2, 0.92, -w / 2], [0.1, 1.2, -w / 2], [0.1, 1.2, w / 2], TEAL); S.quad([0.02, 1.2, w / 2], [0.1, 1.2, w / 2], [0.1, 1.2, -w / 2], [0.02, 1.2, -w / 2], WHITE);
  for (const s of [1, -1]) S.quad([0.02, 0.92, (s * w) / 2], [0.2, 0.92, (s * w) / 2], [0.1, 1.2, (s * w) / 2], [0.02, 1.2, (s * w) / 2], WHITE, 0, true);
  S.tube([[0.15, 1.05, -0.2], [0.185, 1.062, -0.2]], [0.042, 0.036], 12, CHROME); S.box(0.17, 1.04, 0.13, 0.05, 0.085, 0.2, STEEL); S.box(0.205, 1.03, 0.13, 0.05, 0.014, 0.15, tone(STEEL, 0.65)); S.box(0.7, 0.62, 0, 0.012, 0.03, w - 0.06, TEAL);
  return S;
}
/** A shell of orange plastic, bent in both directions. The seat is 0.44 high; it looks along +x. */
function shell(S: Shape, z: number) {
  const P: [number, number][] = [[0.235, 0.405], [0.2, 0.435], [0.06, 0.428], [-0.09, 0.425], [-0.175, 0.45], [-0.225, 0.54], [-0.25, 0.66], [-0.262, 0.77], [-0.258, 0.8]], m = 8;
  const at = (i: number, j: number): P3 => { const u = (j / m) * 2 - 1, e = u * u, back = Math.min(1, Math.max(0, (i - 3) / 3)), w = 0.225 - 0.035 * Math.max(0, i - 6) - (i === 0 ? 0.03 : 0); return [P[i][0] + 0.055 * e * back, P[i][1] + 0.05 * e * (1 - back) * (i ? 1 : 0.5) - (i > 7 ? 0.04 * e : 0), z + u * w]; };
  for (let i = 0; i + 1 < P.length; i++) for (let j = 0; j < m; j++) S.quad(at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1), i > 4 ? ORANGE : tone(ORANGE, 0.94));
}

/** Socks that hang on the line, knitted from the same wool as in the film. The red-striped one is only there until its pair is found. */
const HUNG: readonly (Kind | null)[] = [{ body: 'bee' }, { body: 'rose' }, { body: 'gray', tip: 'violet', old: true }, { body: 'mint' }, PAIR, { body: 'berry' }, { body: 'argyle', tip: 'orange' }, { body: 'yellow', tip: 'violet' }, { body: 'sea' }, { body: 'moss' }, { body: 'plum' }, { body: 'night' }];
export const STRIPED = 4;
/** One sock as it hangs, without a face: here they are only socks. */
export function hanging(p: Pen, kind: Kind, i: number): HTMLCanvasElement { return p.still(120, 170, (q) => { sock(q, { ...SOCK_AT_REST, x: i % 2 ? 42 : 78, y: 14, s: 0.92, dir: i % 2 ? -1 : 1, turn: PI, hung: 1, nod: -0.16 - 0.1 * (i % 3), curl: -0.1, face: 0 }, { ...kind, eye: 'none' }, 6); }); }

/** Lamps whose light can be switched. */
export const tubes = (on: { value: number }) => { const m = lambert({ name: 'tube', uniforms: { uOn: on }, fHead: 'uniform float uOn;', color: 'diffuseColor.rgb = vec3(0.86, 0.90, 0.90);\nglow = vec3(0.90, 0.97, 1.0) * 1.45 * uOn;', glow: '' }); m.userData.own = true; return m; };

export interface Fittings { stacks: THREE.InstancedMesh; doors: THREE.InstancedMesh; washers: THREE.InstancedMesh; tubes: THREE.Mesh; blinds: THREE.Mesh; paper: THREE.Mesh; leaf: THREE.Mesh; shade: THREE.Mesh; /** Painting that can wait: one at a time, one for a frame. */ later: (() => void)[] }

/** Under tubes nothing throws a hard shadow, but it is darker where things meet: soft shade on floor, walls and ceiling, all of it in one mesh. */
class Shade {
  private pos: number[] = []; private col: number[] = []; private idx: number[] = [];
  /** Four corners around, and how dark each of them is. */
  quad(q: readonly P3[], a: readonly number[]) { const k = this.pos.length / 3; q.forEach((v, i) => { this.pos.push(...v); this.col.push(0.02, 0.05, 0.06, a[i]); }); if (a[0] + a[2] > a[1] + a[3]) this.idx.push(k, k + 1, k + 2, k, k + 2, k + 3); else this.idx.push(k + 1, k + 2, k + 3, k + 1, k + 3, k); }
  /** Under something that stands on the floor: dark below it, gone `soft` metres farther out. */
  under(x0: number, z0: number, x1: number, z1: number, soft: number, a: number, y = 0.006) { const X = [x0 - soft, x0, x1, x1 + soft], Z = [z0 - soft, z0, z1, z1 + soft], on = (i: number, j: number) => (i % 3 && j % 3 ? a : 0); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) this.quad([[X[i], y, Z[j + 1]], [X[i + 1], y, Z[j + 1]], [X[i + 1], y, Z[j]], [X[i], y, Z[j]]], [on(i, j + 1), on(i + 1, j + 1), on(i + 1, j), on(i, j)]); }
  mesh() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 4)); g.setIndex(this.idx); const m = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }); m.userData.own = true; const o = new THREE.Mesh(g, m); o.renderOrder = 1; return o; }
}

/** Everything in the laundry that stands still. */
export function room(B: Builder, art: Prints, pen: Pen, on: { value: number }, striped: boolean): Fittings {
  const later: (() => void)[] = [], S = B.draw, W = new Face(S, ROOM.x0, 0, S1, 0, -1), A = new Face(S, 0, 0, N, 1, 0), up = ROOM.top, x0 = ROOM.x0, x1 = ROOM.x1, r = dice(77);
  // Floor, walls with tiles to the elbow, ceiling with its seams.
  B.floor(-0.1, Z0, x1 + 0.7, Z1, 0, 0xc9cfc0, M.TILE, 0.3);
  const walls: [Face, number, number][] = [[A, x0, x1], [new Face(S, 0, 0, S1, -1, 0), -x1, -x0]];
  for (const [F, a, b] of walls) { F.rect(a, 0.1, b, 1.18, 0, TILES, M.TILE); F.bar(a, 1.18, b, 1.23, 0, 0.02, TEAL); F.rect(a, 1.23, b, up, 0, WALL); F.bar(a, 0, b, 0.1, 0, 0.018, DARK); }
  const K = new Face(S, x1, 0, 0, 0, 1), z0 = MIDDLE - 2.5 * PITCH, z1 = MIDDLE + 2.5 * PITCH; // the wall that the dryers stand in
  K.rect(N, 2.02, S1, up, 0, WALL); K.bar(z0 - 0.02, 1.985, z1 + 0.02, 2.05, 0, 0.05, TEAL); for (const [a, b] of [[N, z0], [z1, S1]]) { K.rect(a, 0.1, b, 1.18, 0, TILES, M.TILE); K.bar(a, 1.18, b, 1.23, 0, 0.02, TEAL); K.rect(a, 1.23, b, 2.035, 0, WALL); K.bar(a, 0, b, 0.1, 0, 0.018, DARK); }
  W.rect(0, HEADS, S1 - N, up, 0, WALL);
  S.quad([x0 - 0.3, up, N], [x1, up, N], [x1, up, S1], [x0 - 0.3, up, S1], 0xeef0ea); for (let i = 1; i < 11; i++) S.quad([x0 + i * 1.2 - 0.012, up - 0.006, N], [x0 + i * 1.2 + 0.012, up - 0.006, N], [x0 + i * 1.2 + 0.012, up - 0.006, S1], [x0 + i * 1.2 - 0.012, up - 0.006, S1], 0xb9bfba); for (let i = 1; i < 8; i++) S.quad([x0, up - 0.006, N + i * 1.1 - 0.012], [x1, up - 0.006, N + i * 1.1 - 0.012], [x1, up - 0.006, N + i * 1.1 + 0.012], [x0, up - 0.006, N + i * 1.1 + 0.012], 0xb9bfba);
  B.block([[x1, N], [x1 + 0.7, N], [x1 + 0.7, S1], [x1, S1]], 0, up); B.block([[x0, Z0 - 0.5], [x1, Z0 - 0.5], [x1, N], [x0, N]], 0, up); B.block([[x0, S1], [x1, S1], [x1, Z1 + 0.5], [x0, Z1 + 0.5]], 0, up);

  // Machines.
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), one = new THREE.Vector3(1, 1, 1);
  const stacks = new THREE.InstancedMesh(geometry(stack().done()), PROP, 5), doors = new THREE.InstancedMesh(geometry(door().done()), PROP, 10), washers = new THREE.InstancedMesh(geometry(washer().done()), PROP, WASH.n * 2);
  for (let i = 0; i < 5; i++) stacks.setMatrixAt(i, m.makeTranslation(x1, 0, MIDDLE + (i - 2) * PITCH));
  for (let i = 0; i < 10; i++) { const d = dryerAt(i + 1); doors.setMatrixAt(i, m.makeTranslation(x1, d.y, d.z - REACH)); }
  for (let i = 0; i < WASH.n; i++) for (const [k, z, a] of [[0, N, -PI / 2], [1, S1, PI / 2]] as const) washers.setMatrixAt(i * 2 + k, m.compose(new THREE.Vector3(WASH.x + i * WASH.gap, 0, z), q.setFromAxisAngle(Y, a), one));
  for (const [a, b] of [[N, N + 0.72], [S1 - 0.72, S1]]) B.block([[WASH.x - 0.36, a], [WASH.x + (WASH.n - 0.5) * WASH.gap + 0.02, a], [WASH.x + (WASH.n - 0.5) * WASH.gap + 0.02, b], [WASH.x - 0.36, b]], 0, 1.05);
  for (const o of [stacks, doors, washers]) { o.receiveShadow = true; o.computeBoundingSphere(); }
  for (const F of [A]) { rod(S, [F.p(WASH.x - 0.4, 1.36, 0.05), F.p(WASH.x + 4.3, 1.36, 0.05)], 0.018, 0xc07a4a, 0, 6); rod(S, [F.p(WASH.x - 0.4, 1.42, 0.05), F.p(WASH.x + 4.3, 1.42, 0.05)], 0.018, STEEL, 0, 6); }

  // Five orange shells on one rail.
  for (const z of CHAIRS) { B.thin.at(CHAIR.x, 0, z); shell(B.thin, 0); S.beam([CHAIR.x - 0.06, 0.3, z - 0.08], [CHAIR.x + 0.02, 0.42, z - 0.12], 0.025, DARK); S.beam([CHAIR.x - 0.06, 0.3, z + 0.08], [CHAIR.x + 0.02, 0.42, z + 0.12], 0.025, DARK); }
  B.thin.at(0, 0, 0, 0);
  { const a = CHAIRS[0] - 0.24, b = CHAIRS[4] + 0.24; S.box(CHAIR.x - 0.06, 0.28, (a + b) / 2, 0.07, 0.05, b - a, DARK); for (const z of [CHAIRS[0] + 0.31, CHAIRS[3] + 0.31]) { S.box(CHAIR.x - 0.06, 0.14, z, 0.05, 0.26, 0.05, DARK); S.box(CHAIR.x - 0.03, 0.015, z, 0.44, 0.03, 0.06, DARK); } B.block([[CHAIR.x - 0.26, a], [CHAIR.x + 0.2, a], [CHAIR.x + 0.2, b], [CHAIR.x - 0.26, b]], 0, 0.44); B.block([[CHAIR.x - 0.28, a], [CHAIR.x - 0.2, a], [CHAIR.x - 0.2, b], [CHAIR.x - 0.28, b]], 0.4, 0.8); }

  // A table to fold on, two carts, a basket somebody forgot.
  { const x = 3.4, z = 34.2; S.box(x, 0.9, z, 2.3, 0.05, 0.86, 0xf3efe2); S.box(x, 0.865, z, 2.34, 0.02, 0.9, ORANGE); for (const [a, b] of [[1.02, 0.34], [1.02, -0.34], [-1.02, 0.34], [-1.02, -0.34]]) S.box(x + a, 0.43, z + b, 0.05, 0.86, 0.05, STEEL); S.box(x, 0.2, z, 2.0, 0.03, 0.7, 0xd9dcd6); B.block([[x - 1.17, z - 0.45], [x + 1.17, z - 0.45], [x + 1.17, z + 0.45], [x - 1.17, z + 0.45]], 0, 0.93);
    for (let i = 0; i < 4; i++) S.box(x + 0.62, 0.945 + i * 0.045, z + 0.02 * (i % 2), 0.42, 0.04, 0.34, [0x3d7fd6, 0xfaf4e4, 0xd9476a, 0x9fc4e8][i], M.FABRIC); S.box(x - 0.75, 0.97, z - 0.2, 0.17, 0.24, 0.1, 0xf08a2e); S.box(x - 0.75, 1.1, z - 0.2, 0.06, 0.04, 0.05, 0x3d7fd6); }
  const cart = (x: number, z: number, a: number, load: number) => { S.at(x, 0, z, a); B.thin.at(x, 0, z, a); for (const [u, w] of [[0.3, 0.2], [0.3, -0.2], [-0.3, 0.2], [-0.3, -0.2]]) { S.wheel(u, 0.055, w, 0.055, 0.03, 10, DARK, STEEL); S.box(u, 0.27, w, 0.022, 0.36, 0.022, CHROME); } for (const y of [0.18, 0.45, 0.76]) for (const w of [0.24, -0.24]) S.box(0, y, w, 0.76, 0.02, 0.02, CHROME); for (const y of [0.18, 0.45, 0.76]) for (const u of [0.38, -0.38]) S.box(u, y, 0, 0.02, 0.02, 0.5, CHROME); for (const [u, w] of [[0.38, 0.24], [0.38, -0.24], [-0.38, 0.24], [-0.38, -0.24]]) S.box(u, 0.6, w, 0.02, 0.32, 0.02, CHROME);
    for (const w of [0.24, -0.24]) B.thin.quad([-0.38, 0.45, w], [0.38, 0.45, w], [0.38, 0.76, w], [-0.38, 0.76, w], 0xb9c0c4, M.CHAINLINK); for (const u of [0.38, -0.38]) B.thin.quad([u, 0.45, -0.24], [u, 0.45, 0.24], [u, 0.76, 0.24], [u, 0.76, -0.24], 0xb9c0c4, M.CHAINLINK); S.box(0, 0.45, 0, 0.74, 0.015, 0.46, tone(STEEL, 0.9)); for (const w of [0.2, -0.2]) S.box(-0.38, 1.25, w, 0.022, 0.98, 0.022, CHROME); S.box(-0.38, 1.74, 0, 0.03, 0.03, 0.42, CHROME);
    for (let i = 0; i < load; i++) S.ball(-0.18 + r() * 0.36, 0.5 + i * 0.045, -0.1 + r() * 0.2, 0.17, 0.075, 0.13, 8, [0x3a9f6a, 0xf0c04a, 0xd9476a, 0xf6f0e0][i % 4], M.FABRIC); S.at(0, 0, 0, 0); B.thin.at(0, 0, 0, 0); B.post(x, z, 0.36, 0, 0.8); };
  cart(8.6, 34.4, 0.5, 4); cart(6.4, 38.9, -0.35, 0);

  // Money, soap, a sink, a door.
  { const F = A; F.bar(1.15, 0.86, 1.72, 1.7, 0, 0.26, STEEL); F.bar(1.17, 1.44, 1.7, 1.68, 0.26, 0.275, 0xd8b23a); F.bar(1.25, 1.2, 1.5, 1.27, 0.26, 0.3, DARK); F.bar(1.3, 0.94, 1.56, 1.08, 0.26, 0.34, tone(STEEL, 0.8)); F.disc(1.6, 1.24, 0.025, 0.272, 10, 0xd83a2a, M.LIT); B.block([[1.15, N], [1.72, N], [1.72, N + 0.26], [1.15, N + 0.26]], 0.8, 1.72);
    F.bar(2.2, 0.7, 2.95, 1.72, 0, 0.24, 0xe2574a); art.on(F, art.paint(150, 200, soap), 2.24, 0.74, 2.91, 1.68, 0.252); B.block([[2.2, N], [2.95, N], [2.95, N + 0.25], [2.2, N + 0.25]], 0.65, 1.74);
    art.on(F, art.paint(150, 96, note(['OUT OF CHANGE.', 'OUT OF PATIENCE.'], '#fbf6e2', '#b3231c')), 1.12, 1.76, 1.78, 2.16, 0.02);
    K.bar(N + 0.35, 0, N + 1.35, 2.1, 0, 0.03, 0x8a969a); K.bar(N + 0.28, 2.1, N + 1.42, 2.18, 0, 0.06, TEAL); K.bar(N + 1.2, 0.95, N + 1.25, 1.15, 0.03, 0.08, CHROME); art.on(K, art.paint(120, 72, note(['STAFF.', 'THERE IS NONE.'], '#fbf6e2', '#23304f')), N + 0.6, 1.4, N + 1.1, 1.7, 0.042);
    K.bar(S1 - 1.3, 0.62, S1 - 0.35, 0.95, 0, 0.55, 0xe9ebe6); K.bar(S1 - 1.24, 0.7, S1 - 0.41, 0.951, 0.06, 0.5, 0xb4bab8, 0, 'flrb'); for (const u of [S1 - 1.2, S1 - 0.45]) K.bar(u - 0.03, 0, u + 0.03, 0.62, 0.1, 0.16, STEEL); rod(S, [K.p(S1 - 0.83, 1.12, 0.02), K.p(S1 - 0.83, 1.14, 0.16), K.p(S1 - 0.83, 1.05, 0.2)], 0.014, CHROME, 0, 7); B.block([[x1 - 0.55, S1 - 1.3], [x1, S1 - 1.3], [x1, S1 - 0.35], [x1 - 0.55, S1 - 0.35]], 0, 0.96);
    S.cyl(x1 - 0.4, S1 - 1.62, 0, 0.3, 0.13, 0.16, 12, 0xf0c04a); rod(S, [[x1 - 0.4, 0.1, S1 - 1.62], [x1 - 0.05, 1.5, S1 - 1.75]], 0.014, 0xc99a5a, 0, 6); art.on(K, art.paint(190, 96, (c, w, h) => { c.fillStyle = '#23304f'; c.fillRect(-4, -4, w + 8, h + 8); words(c, 'NOT RESPONSIBLE', w / 2, h * 0.32, w * 0.88, h * 0.34, '#fbf6e2'); words(c, 'FOR SOCKS', w / 2, h * 0.7, w * 0.88, h * 0.42, '#f2b63a'); }), MIDDLE - 0.8, 2.22, MIDDLE + 0.8, 2.84, 0.02); }

  // Number plates, and what one sees through the glass of a dryer that rests.
  const rest = art.paint(150, 150, drumAtRest);
  for (let i = 1; i <= 10; i++) { const d = dryerAt(i), f = Math.floor((i - 1) / 2) % 5, p = art.paint(34, 34, (c, w, h) => { c.fillStyle = '#fbf6e2'; c.fillRect(-4, -4, w + 8, h + 8); words(c, String(i), w / 2, h / 2, w * 0.9, h * 0.94, '#1f3550', 900); }); K.bar(d.z - 0.4, d.y + 0.425, d.z - 0.29, d.y + 0.53, 0.02, 0.026, DARK); art.on(K, p, d.z - 0.393, d.y + 0.43, d.z - 0.297, d.y + 0.525, 0.032); if (i !== 7) art.on(K, rest, d.z - GLASS, d.y - GLASS, d.z + GLASS, d.y + GLASS, 0.03 + f * 0); }

  K.disc(SEVEN.z + 0.345, SEVEN.y + 0.477, 0.021, 0.035, 10, 0xffc23c, M.LIT); // this one is running

  // The line of those who wait, over the washers on the north wall.
  { const a = WASH.x - 0.55, b = WASH.x + 4.35, v = (u: number) => 2.16 - 0.08 * Math.sin(((u - a) / (b - a)) * PI), pts: P3[] = Array.from({ length: 13 }, (_, i) => { const u = a + ((b - a) * i) / 12; return A.p(u, v(u), 0.22); }); rod(S, pts, 0.006, 0xf3e6c4, 0, 5); for (const u of [a, b]) A.bar(u - 0.03, 2.12, u + 0.03, 2.2, 0, 0.24, STEEL);
    HUNG.forEach((k, i) => { const u = a + 0.24 + (i * (b - a - 0.48)) / (HUNG.length - 1), w = 0.33, h = 0.468, y = v(u); if (k && (i !== STRIPED || striped)) art.on(A, art.paint(120, 170, (c) => { const at = c.getTransform(); later.push(() => { c.save(); c.setTransform(at); c.drawImage(hanging(pen, k, i), 0, 0, 120, 170); c.restore(); }); }), u - w / 2, y - h + 0.03, u + w / 2, y + 0.03, 0.2 + (i % 2) * 0.012); for (const e of [-0.006, 0.012]) A.bar(u + e - 0.004 - (i % 2 ? 0.055 : -0.055) * 0.8, y - 0.035, u + e + 0.004 - (i % 2 ? 0.055 : -0.055) * 0.8, y + 0.035, 0.214, 0.238, 0xe3b26a); });
    A.bar(WASH.x + 0.55, 2.36, WASH.x + 3.2, 2.74, 0, 0.03, DARK); art.on(A, art.paint(390, 54, (c, w, h) => { c.fillStyle = '#fbf6e2'; c.fillRect(-4, -4, w + 8, h + 8); words(c, 'SOCKS WITHOUT A PARTNER. BE PATIENT.', w / 2, h / 2, w * 0.95, h * 0.62, '#1f3550', 800); }), WASH.x + 0.58, 2.38, WASH.x + 3.17, 2.72, 0.035); }
  // What it costs, over the washers on the other side.
  { const F = walls[1][0], u = -(WASH.x + 1.8); F.bar(u - 0.86, 1.62, u + 0.86, 2.62, 0, 0.03, DARK); art.on(F, art.paint(330, 190, (c, w, h) => { c.fillStyle = '#23304f'; c.fillRect(-4, -4, w + 8, h + 8); const L = [['WASH', '3.00'], ['DRY', '.25'], ['STARING', 'FREE']]; L.forEach(([l, p], i) => { const y = h * (0.2 + 0.3 * i); c.font = `800 ${h * 0.24}px ${DISPLAY}`; c.textBaseline = 'middle'; c.fillStyle = '#fbf6e2'; c.textAlign = 'left'; c.fillText(l, w * 0.06, y); c.fillStyle = i === 2 ? '#f2b63a' : '#8ad2ea'; c.textAlign = 'right'; c.fillText(p, w * 0.94, y); if (i < 2) { c.fillStyle = 'rgba(251,246,226,0.25)'; c.fillRect(w * 0.06, y + h * 0.145, w * 0.88, 2); } }); }), u - 0.83, 1.65, u + 0.83, 2.59, 0.035); }
  // Frame of the notice board. The cards are on a sheet of their own, they change.
  { const F = walls[1][0], u = -BOARD.x; F.bar(u - BOARD.w / 2 - 0.05, BOARD.y - BOARD.h / 2 - 0.05, u + BOARD.w / 2 + 0.05, BOARD.y + BOARD.h / 2 + 0.05, 0, 0.035, 0x7a5436); }

  // Lamps in two rows.
  const T = new Shape(); for (const z of [MIDDLE - 1.9, MIDDLE + 1.9]) for (const x of [2.0, 5.1, 8.2, 11.3]) { S.box(x, up - 0.045, z, 2.5, 0.07, 0.3, 0xd9ddd8, 0, 'tb'); for (const e of [-0.07, 0.07]) T.tube([[x - 1.18, up - 0.07, z + e], [x + 1.18, up - 0.07, z + e]], [0.02, 0.02], 7, 0xffffff); T.quad([x - 1.25, up - 0.055, z - 0.15], [x + 1.25, up - 0.055, z - 0.15], [x + 1.25, up - 0.055, z + 0.15], [x - 1.25, up - 0.055, z + 0.15], 0xffffff); }
  const lamps = new THREE.Mesh(geometry(T.done()), tubes(on));
  // Blinds hang from the head of the windows: their height is the scale.
  const V = new Shape(), J = new Face(V, 0.24, 0, 0, 0, 1); for (const [p, w] of [[Z0 + 0.06, DOOR.z - DOOR.w / 2 - 0.08], [DOOR.z + DOOR.w / 2 + 0.08, Z1 - 0.06]]) for (let i = 0; i < 26; i++) { const y0 = -i / 26, y1 = -(i + 0.86) / 26; V.quad(J.p(p, y1, 0.012), J.p(w, y1, 0.012), J.p(w, y0, -0.008), J.p(p, y0, -0.008), i % 2 ? 0xe9e4d2 : 0xe0dac6); V.quad(J.p(w, y1, 0.004), J.p(p, y1, 0.004), J.p(p, y0, -0.016), J.p(w, y0, -0.016), 0xd9d3c0); }
  const blinds = new THREE.Mesh(geometry(V.done()), PROP); blinds.position.y = 2.44;
  const paper = panel(paint(330, 116, (c, w, h) => note(['SUN FADES COLORS'], '#fbf6e2', '#b3231c')(c, w, h)), 0.98, 0.34, 0, true); paper.rotation.y = PI; paper.position.set(0.2, 1.2, 34.0);
  const Q = new Shape(), D = new Face(Q, 0, 0, 0, 0, 1), dw = DOOR.w - 0.06; for (const [a, b, c, d] of [[0, 0.03, 0.08, 2.16], [dw - 0.08, 0.03, dw, 2.16], [0.08, 0.03, dw - 0.08, 0.2], [0.08, 2.06, dw - 0.08, 2.16], [0.08, 0.98, dw - 0.08, 1.06]]) { D.bar(a, b, c, d, -0.02, 0.02, 0xb9c0c4); D.back(a, b, c, d, -0.02, 0xb9c0c4); } D.bar(dw - 0.2, 0.86, dw - 0.05, 1.18, 0.02, 0.05, CHROME);
  const leaf = new THREE.Mesh(geometry(Q.done()), PROP); leaf.position.set(0.18, 0, DOOR.z - DOOR.w / 2 + 0.03);
  const D0 = new Shade(), wx0 = WASH.x - 0.34, wx1 = WASH.x + (WASH.n - 0.5) * WASH.gap, e = 0.006;
  D0.under(wx0, N - 0.5, wx1, N + 0.62, 0.34, 0.5); D0.under(wx0, S1 - 0.62, wx1, S1 + 0.5, 0.34, 0.5); D0.under(x1 - 0.02, z0, x1 + 0.4, z1, 0.5, 0.52); // washers, dryers
  for (const [z, d] of [[N, 1], [S1, -1]] as const) { D0.quad([[x0, e, z], [x1, e, z], [x1, e, z + d * 0.45], [x0, e, z + d * 0.45]], [0.3, 0.3, 0, 0]); D0.quad([[x0, up - e, z + d * 0.9], [x1, up - e, z + d * 0.9], [x1, up - e, z], [x0, up - e, z]], [0, 0, 0.17, 0.17]); D0.quad([[x0, up, z + d * e], [x1, up, z + d * e], [x1, up - 0.75, z + d * e], [x0, up - 0.75, z + d * e]], [0.2, 0.2, 0, 0]); for (const [x, k] of [[x1, -1], [x0, 1]] as const) D0.quad([[x, 0.1, z + d * e * 2], [x + k * 0.7, 0.1, z + d * e * 2], [x + k * 0.7, up, z + d * e * 2], [x, up, z + d * e * 2]], [0.2, 0, 0, 0.2]); }
  D0.quad([[x1, e, N], [x1, e, S1], [x1 - 0.45, e, S1], [x1 - 0.45, e, N]], [0.26, 0.26, 0, 0]); D0.quad([[x1, up - e, N], [x1, up - e, S1], [x1 - 0.9, up - e, S1], [x1 - 0.9, up - e, N]], [0.17, 0.17, 0, 0]); D0.quad([[x1 - e, up, N], [x1 - e, up, S1], [x1 - e, up - 0.75, S1], [x1 - e, up - 0.75, N]], [0.2, 0.2, 0, 0]); for (const [z, d] of [[N, 1], [S1, -1]] as const) D0.quad([[x1 - e * 2, 0.1, z], [x1 - e * 2, 0.1, z + d * 0.7], [x1 - e * 2, up, z + d * 0.7], [x1 - e * 2, up, z]], [0.2, 0, 0, 0.2]);
  D0.under(CHAIR.x - 0.16, CHAIRS[0] - 0.12, CHAIR.x + 0.12, CHAIRS[4] + 0.12, 0.3, 0.42); D0.under(2.5, 33.95, 4.3, 34.45, 0.4, 0.34); D0.under(8.45, 34.25, 8.75, 34.55, 0.34, 0.36); D0.under(6.25, 38.75, 6.55, 39.05, 0.34, 0.36); D0.under(1.2, N, 2.9, N + 0.12, 0.3, 0.3);
  return { stacks, doors, washers, tubes: lamps, blinds, paper, leaf, shade: D0.mesh(), later };
}
/** Where the glass of the street front ends and the wall inside goes on. */
const HEADS = 2.7;

const soap = (c: C, w: number, h: number) => { c.fillStyle = '#e2574a'; c.fillRect(-4, -4, w + 8, h + 8); words(c, 'SOAP', w / 2, 20, w * 0.7, 30, '#fff3d6', 900); const L = [['SUDS', '#3d7fd6'], ['MORE', '#f2b63a'], ['LESS', '#3aa469'], ['BLUE', '#5a6fd0'], ['WHITE', '#f4f0e4'], ['LOUD', '#e0438a']]; L.forEach(([s, col], i) => { const x = 14 + (i % 3) * 43, y = 42 + Math.floor(i / 3) * 74; c.fillStyle = '#1d2226'; c.fillRect(x - 3, y - 3, 42, 62); c.fillStyle = col; c.fillRect(x + 3, y + 6, 30, 46); c.fillStyle = 'rgba(255,255,255,0.85)'; c.beginPath(); c.arc(x + 18, y + 30, 14, 0, 7); c.fill(); words(c, s, x + 18, y + 30, 25, 12, '#23304f', 900); c.fillStyle = '#c9ced2'; c.fillRect(x + 8, y + 61, 20, 5); }); };
/** A drum that stands still behind dark glass. */
const drumAtRest = (c: C, w: number, h: number) => { const R = w / 2; c.clearRect(-4, -4, w + 8, h + 8); c.save(); c.beginPath(); c.arc(R, R, R, 0, 7); c.clip(); const g = c.createRadialGradient(R, R * 1.1, 6, R, R, R); g.addColorStop(0, '#3a434b'); g.addColorStop(0.55, '#20262c'); g.addColorStop(1, '#0e1216'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(4,6,8,0.8)'; for (const [q, n, s] of [[0.3, 10, 1.6], [0.5, 18, 2], [0.7, 26, 2.4], [0.88, 34, 2.8]]) for (let i = 0; i < n; i++) { const a = (i / n) * PI * 2 + q; c.beginPath(); c.arc(R + Math.cos(a) * R * q, R + Math.sin(a) * R * q, s, 0, 7); c.fill(); } c.fillStyle = '#4a545d'; c.save(); c.translate(R, R); c.rotate(2.3); c.beginPath(); c.moveTo(-7, -R); c.lineTo(7, -R); c.lineTo(3, -R * 0.35); c.lineTo(-3, -R * 0.35); c.fill(); c.restore(); c.strokeStyle = 'rgba(230,242,250,0.5)'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.arc(R, R, R * 0.8, 3.5, 4.3); c.stroke(); c.lineWidth = 3; c.beginPath(); c.arc(R, R, R * 0.8, 4.45, 4.6); c.stroke(); c.restore(); };
