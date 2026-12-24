import * as THREE from 'three';
import { DISPLAY } from '../../game/art';
import { geometry } from '../../render/models';
import { Shape } from '../../world/build/shape';
import { Prints, words, type P3 } from '../shows/kit';
import { cosy, furnish, K, moves } from './light';
import type { Thing } from './things';
import { BX, BZ, DOOR, HALF, HIGH, INNER, R, RIM, side, TABLE, TURN } from './plan';

const IRON = 0x3f554b, WOOD = 0x8a5a34, DARK = 0x5b3a22, PALE = 0xc49a66, BRASS = 0xd2aa57, PAPER = 0xf3ead6;
/** A point on pane i: `u` metres to the right as seen from inside, `y` over the floor, `d` metres in from the glass. */
export const pane = (i: number, u: number, y: number, d = 0): P3 => { const [c, s] = side(i), r = INNER - d; return [c * r - s * u, y, s * r + c * u]; };
/** Turn for `Shape.at` that makes local +x look into the room from pane i. */
export const inward = (i: number) => { const [c, s] = side(i); return Math.atan2(s, -c); };
/** Where the door is hung, how wide it is and how high. */
export const LEAF = { w: 0.96, h: 2.36, u: -0.48 };
/** The shelf with the six things: pane, height of the board, and where each of them stands on it. */
export const SHELF = { i: 1, y: 1.02, d: 0.36, w: 1.9 };
export const slot = (k: number): P3 => pane(SHELF.i, (k - 2.5) * 0.3, SHELF.y + 0.03, SHELF.d);
export const CHAIR = { x: -1.75, z: 1.12, a: 0.35 };
export const DESK = { i: 2, y: 0.76, d: 0.42 };
/** In front of each of them stands a magnifying glass, or nobody would see what it is: height of its middle over the stand, and its radius. */
export const LENS = { y: 0.125, r: 0.082 };
/** How large a thing is seen through its glass. */
export const magnify = (t: Thing) => 0.128 / Math.max(t.high, ...t.solid.map((l) => 2 * (Math.abs(l[2]) * 0.6 + l[4])));
/** The wet ring of the mug, where the steam comes from. */
export const MUG: P3 = pane(DESK.i, 0.42, DESK.y, 0.34);

export interface Furnished { group: THREE.Group; door: THREE.Group; cardigan: THREE.Object3D; steam: THREE.Mesh; prints: Prints; glass: THREE.Mesh; hands: THREE.Mesh; card: THREE.Mesh; face: THREE.CanvasTexture }

/** Everything that stands still in the lamp room. */
export function furnished(card: THREE.Texture): Furnished {
  const S = new Shape(), group = new THREE.Group(), ring = (r: number, y: number) => Array.from({ length: 8 }, (_, i): P3 => { const a = TURN + (i * Math.PI) / 4; return [Math.cos(a) * r, y, Math.sin(a) * r]; }), prints = new Prints(1024, 512);
  // Floor of narrow boards, kerb, posts and bars, and a ceiling that runs up into the cone.
  const f = ring(R, 0); for (let i = 0; i < 8; i++) S.tri([0, 0, 0], f[(i + 1) % 8], f[i], 0x9a6a40, K.WOOD);
  const rug = Array.from({ length: 28 }, (_, i): P3 => { const a = (i / 28) * Math.PI * 2; return [Math.cos(a) * 2.42, 0.012, Math.sin(a) * 2.42]; }), rug2 = rug.map(([x, , z]): P3 => [x * 0.93, 0.014, z * 0.93]), rug3 = rug.map(([x, , z]): P3 => [x * 0.89, 0.016, z * 0.89]);
  for (let i = 0; i < 28; i++) { const j = (i + 1) % 28; S.tri([0, 0.012, 0], rug[j], rug[i], 0x7d2f2a, K.KNIT); S.quad(rug2[i], rug2[j], rug3[j], rug3[i], 0xd8b878, K.KNIT, true); }
  for (let i = 0; i < 8; i++) {
    const gap = i === DOOR, L = HALF - 0.03, bar = (y: number, h: number, w: number, u0 = -L, u1 = L, c = IRON) => { S.at(0, 0, 0, 0); const m = pane(i, (u0 + u1) / 2, y, w / 2 - 0.02); S.at(m[0], m[1], m[2], inward(i)); S.box(0, 0, 0, w, h, u1 - u0, c, K.IRON); S.at(0, 0, 0, 0); };
    const a = TURN + (i * Math.PI) / 4; S.at(Math.cos(a) * (R - 0.05), 0, Math.sin(a) * (R - 0.05), -a); S.box(0, HIGH / 2, 0, 0.15, HIGH, 0.13, IRON, K.IRON, 'tb'); S.cyl(0, 0, 0, 0.42, 0.13, 0.1, 8, IRON, K.IRON); S.cyl(0, 0, HIGH - 0.5, HIGH, 0.08, 0.16, 8, IRON, K.IRON); S.at(0, 0, 0, 0);
    if (gap) { bar(0.13, 0.26, 0.12, -L, LEAF.u); bar(0.13, 0.26, 0.12, LEAF.u + LEAF.w, L); for (const u of [LEAF.u - 0.03, LEAF.u + LEAF.w + 0.03]) { const m = pane(i, u, 1.21, 0.03); S.at(m[0], m[1], m[2], inward(i)); S.box(0, 0, 0, 0.09, 2.42, 0.06, IRON, K.IRON); S.at(0, 0, 0, 0); } } else bar(0.13, 0.26, 0.12);
    bar(2.42, 0.07, 0.1); bar(5.2, 0.07, 0.09); bar(HIGH - 0.09, 0.18, 0.2);
  }
  const top = ring(R, HIGH), eye = ring(0.42, HIGH + 1.9); for (let i = 0; i < 8; i++) { const j = (i + 1) % 8; S.quad(top[i], top[j], eye[j], eye[i], 0x54463a, K.WOOD); S.beam(top[i], eye[i], 0.09, IRON, K.IRON); S.tri(eye[i], eye[j], [0, HIGH + 1.9, 0], 0x2c2722); }
  table(S); desk(S); shelf(S, prints); chair(S);
  // The plate over the door, to be read from both sides.
  const plate = prints.paint(500, 74, (c, w, h) => { const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#caa257'); g.addColorStop(0.45, '#f1dc9c'); g.addColorStop(1, '#b38a3f'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.strokeStyle = '#5b421a'; c.lineWidth = 3; c.strokeRect(5, 5, w - 10, h - 10); words(c, 'DEPARTMENT OF SMALL THINGS', w / 2, h / 2, w * 0.92, h * 0.56, '#3a2810', 800); });
  { const y0 = 2.5, y1 = 2.78, o = -0.05; prints.quad(plate, pane(DOOR, 0.95, y0, o), pane(DOOR, -0.95, y0, o), pane(DOOR, -0.95, y1, o), pane(DOOR, 0.95, y1, o)); prints.quad(plate, pane(DOOR, -0.95, y0, 0.06), pane(DOOR, 0.95, y0, 0.06), pane(DOOR, 0.95, y1, 0.06), pane(DOOR, -0.95, y1, 0.06)); }
  const body = new THREE.Mesh(geometry(S.done()), furnish()); group.add(body, prints.mesh(0.16));
  // Glass. It mirrors the lamp a little at night.
  const G = new THREE.BufferGeometry(), pos: number[] = [], nrm: number[] = [], idx: number[] = []; for (let i = 0; i < 8; i++) for (const [u0, u1, y0, y1] of i === DOOR ? [[-HALF, LEAF.u, 0.26, 2.42], [LEAF.u + LEAF.w, HALF, 0.26, 2.42], [-HALF, HALF, 2.42, HIGH]] : [[-HALF, HALF, 0.26, HIGH]]) { const k = pos.length / 3, [c, s] = side(i); for (const [u, y] of [[u0, y0], [u1, y0], [u1, y1], [u0, y1]]) { pos.push(...pane(i, u, y)); nrm.push(-c, 0, -s); } idx.push(k, k + 1, k + 2, k, k + 2, k + 3); }
  G.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); G.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3)); G.setIndex(idx);
  const glass = new THREE.Mesh(G, glassy()); glass.renderOrder = 4; group.add(glass);
  // The door, ajar, with a card on a string around its knob.
  const D = new Shape(), door = new THREE.Group(), w = LEAF.w, h = LEAF.h; for (const [y, t] of [[0.09, 0.18], [1.0, 0.07], [h - 0.05, 0.1]]) D.box(0, y, w / 2, 0.045, t, w, IRON, K.IRON); for (const z of [0.045, w - 0.045]) D.box(0, h / 2, z, 0.045, h, 0.09, IRON, K.IRON);
  for (const s of [1, -1]) { D.ball(s * 0.075, 1.0, w - 0.05, 0.034, 0.034, 0.034, 10, BRASS, K.BRASS); D.beam([0, 1, w - 0.05], [s * 0.07, 1, w - 0.05], 0.016, BRASS, K.BRASS); }
  for (const s of [1, -1]) for (const z of [-0.09, 0.09]) D.beam([s * 0.078, 1.03, w - 0.05], [s * 0.05, 0.86, w - 0.16 + z], 0.004, 0xd9c9a3);
  door.add(new THREE.Mesh(geometry(D.done()), furnish())); const dg = new THREE.PlaneGeometry(w - 0.16, h - 0.2).rotateY(Math.PI / 2).translate(0, h / 2, w / 2), pg = new THREE.Mesh(dg, glassy()); pg.renderOrder = 4; door.add(pg);
  const cg = new THREE.PlaneGeometry(0.3, 0.2), cm = cosy('card', { both: true, uniforms: { uMap: { value: card } }, vHead: 'varying vec2 vUv;', vertex: 'vUv = uv;', fHead: 'varying vec2 vUv;\nuniform sampler2D uMap;', color: 'c = texture(uMap, vUv).rgb; glow = c * 0.10;' });
  const front = new THREE.Mesh(cg, cm); front.rotation.y = -Math.PI / 2; front.position.set(-0.056, 0.77, w - 0.16); const back = new THREE.Mesh(cg, cm); back.rotation.y = Math.PI / 2; back.position.set(0.056, 0.77, w - 0.16); door.add(front, back);
  { const p = pane(DOOR, LEAF.u, 0.02, 0.03); door.position.set(p[0], p[1], p[2]); }
  group.add(door); moves(door, group);
  const cardigan = knitted(), steam = vapour(), { hands, face } = clock(); cardigan.position.set(CHAIR.x, 0, CHAIR.z); cardigan.rotation.y = CHAIR.a; steam.position.set(MUG[0], MUG[1] + 0.09, MUG[2]); group.add(cardigan, steam, hands); moves(cardigan, group); moves(steam, group);
  return { group, door, cardigan, steam, prints, glass, hands, card: front, face };
}
/** How far the door stands open, 0 shut to 1. +x of the leaf looks into the room. */
export const swing = (door: THREE.Object3D, k: number) => { door.rotation.y = inward(DOOR) + k * 1.35; };

const glassy = () => cosy('glass', { both: true, clear: true, vertex: '', color: /* glsl */ `float f = pow(1.0 - abs(dot(n, V)), 3.0); alpha = 0.05 + 0.5 * f; c = vec3(0.0); vec3 r = reflect(-V, n), q = uLamp.xyz - p; float s = max(dot(r, normalize(q)), 0.0);
  glow = mix(vec3(0.55, 0.65, 0.66), vec3(0.30, 0.22, 0.14), uNight) * (0.25 + f) + vec3(1.0, 0.70, 0.36) * uLamp.w * (pow(s, 420.0) * 0.55 + pow(s, 24.0) * 0.07); alpha = min(1.0, alpha + 0.5 * pow(s, 420.0));` });

function table(S: Shape) {
  const x = BX + RIM, z = BZ + RIM, y = TABLE;
  S.box(0, y - 0.035, 0, x * 2, 0.06, z * 2, 0x7b5232, K.WOOD, 't'); S.box(0, y - 0.13, 0, x * 2 - 0.16, 0.14, z * 2 - 0.16, DARK, K.WOOD, 't');
  // Drawers with brass knobs all around: one for each neighbourhood.
  for (const s of [1, -1]) for (let i = 0; i < 8; i++) { const u = (i - 3.5) * 0.31; S.box(s * (x - 0.077), y - 0.13, u, 0.012, 0.105, 0.285, WOOD, K.WOODZ); S.ball(s * (x - 0.06), y - 0.13, u, 0.013, 0.013, 0.013, 6, BRASS, K.BRASS); S.box(u, y - 0.13, s * (z - 0.077), 0.285, 0.105, 0.012, WOOD, K.WOOD); S.ball(u, y - 0.13, s * (z - 0.06), 0.013, 0.013, 0.013, 6, BRASS, K.BRASS); }
  for (const a of [1, -1]) for (const b of [1, 0, -1]) { const X = a * (x - 0.17), Z = b * (z - 0.17); S.box(X, y - 0.24, Z, 0.11, 0.12, 0.11, DARK, K.WOOD); S.tube([[X, y - 0.3, Z], [X, y - 0.36, Z], [X, y - 0.42, Z], [X, 0.3, Z], [X, 0.12, Z], [X, 0.09, Z], [X, 0.02, Z]], [0.05, 0.036, 0.055, 0.034, 0.028, 0.044, 0.034], 12, DARK, K.WOOD); S.ball(X, 0.026, Z, 0.036, 0.026, 0.036, 8, BRASS, K.BRASS); }
  // The rail the lamp runs on, held by little brass posts.
  const o = 0.055, c = [[x + o, z + o], [-x - o, z + o], [-x - o, -z - o], [x + o, -z - o]]; c.forEach((p, i) => { const q = c[(i + 1) % 4]; S.beam([p[0], y - 0.03, p[1]], [q[0], y - 0.03, q[1]], 0.018, BRASS, K.BRASS); S.ball(p[0], y - 0.03, p[1], 0.017, 0.017, 0.017, 8, BRASS, K.BRASS); for (let k = 0; k < 4; k++) { const t = (k + 0.5) / 4, X = p[0] + (q[0] - p[0]) * t, Z = p[1] + (q[1] - p[1]) * t; S.beam([X, y - 0.03, Z], [X * 0.965, y - 0.05, Z * 0.965], 0.012, BRASS, K.BRASS); } });
}

/** A small desk with what a maker of small things leaves lying about. */
function desk(S: Shape) {
  const { i, y, d } = DESK, m = pane(i, 0, 0, d); S.at(m[0], 0, m[2], inward(i));
  S.box(0, y - 0.02, 0, 0.62, 0.04, 1.5, WOOD, K.WOODZ); for (const a of [0.26, -0.26]) for (const b of [0.69, -0.69]) S.beam([a, 0, b], [a, y - 0.04, b], 0.05, DARK, K.WOOD); S.box(0, y - 0.1, 0, 0.54, 0.12, 1.36, DARK, K.WOODZ);
  // A sheet with a street plan, a knife, tweezers, glue and a row of houses that wait for their street.
  S.quad([0.24, y + 0.003, 0.12], [0.24, y + 0.003, -0.42], [-0.16, y + 0.003, -0.46], [-0.16, y + 0.003, 0.08], PAPER, K.PAPER); for (let k = 0; k < 5; k++) { const z = -0.38 + k * 0.1; S.quad([0.21, y + 0.005, z + 0.03], [0.21, y + 0.005, z], [-0.13, y + 0.005, z - 0.02], [-0.13, y + 0.005, z + 0.01], 0xc8b68e, K.PAPER); }
  for (let k = 0; k < 9; k++) S.box(0.12 - (k % 3) * 0.012, y + 0.012, -0.55 - k * 0.018, 0.02, 0.016 + ((k * 7) % 4) * 0.004, 0.013, [PALE, WOOD, 0xd9b98a, DARK][k % 4], K.WOOD);
  S.beam([0.18, y + 0.01, 0.2], [0.06, y + 0.01, 0.26], 0.007, 0xb9bfc2, K.BRASS); S.beam([0.181, y + 0.012, 0.215], [0.06, y + 0.012, 0.262], 0.006, 0xb9bfc2, K.BRASS); S.cyl(-0.18, 0.18, y, y + 0.08, 0.03, 0.03, 12, 0x4a6d74, K.GLOSS); S.cyl(-0.18, 0.18, y + 0.08, y + 0.11, 0.012, 0.007, 8, 0xd9d2c0, K.PLAIN);
  // Pencils in a tin, a magnifying glass on a stand.
  S.cyl(-0.2, -0.62, y, y + 0.1, 0.036, 0.036, 12, 0x9aa3a5, K.BRASS); for (let k = 0; k < 6; k++) { const a = k * 1.05; S.beam([-0.2 + Math.cos(a) * 0.012, y + 0.02, -0.62 + Math.sin(a) * 0.012], [-0.2 + Math.cos(a) * 0.034, y + 0.16 + (k % 3) * 0.015, -0.62 + Math.sin(a) * 0.034], 0.007, [0xd9a93c, 0xb5402f, 0x3f6a86, 0x3f7d4f][k % 4]); }
  // The mug.
  const z = 0.42, x = d - 0.34; S.at(0, 0, 0, 0); const g = pane(i, 0.42, y, 0.34); void z; void x; S.at(g[0], g[1], g[2], inward(i)); S.tube([[0, 0, 0], [0, 0.09, 0]], [0.036, 0.04], 16, 0x2f5d7c, K.GLOSS, false); S.cyl(0, 0, 0, 0.004, 0.036, 0.036, 16, 0x2f5d7c, K.GLOSS); S.tube([[0, 0.09, 0], [0, 0.05, 0]], [0.036, 0.034], 16, 0xe9e2d0, K.GLOSS, false); S.cyl(0, 0, 0.066, 0.07, 0.034, 0.034, 16, 0x2b1710, K.GLOSS); S.tube([[0, 0.075, -0.038], [0, 0.08, -0.064], [0, 0.05, -0.072], [0, 0.022, -0.056], [0, 0.02, -0.036]], [0.006, 0.006, 0.006, 0.006, 0.006], 6, 0x2f5d7c, K.GLOSS);
  S.at(0, 0, 0, 0);
}

function shelf(S: Shape, prints: Prints) {
  const { i, y, d, w } = SHELF, m = pane(i, 0, 0, d); S.at(m[0], 0, m[2], inward(i));
  for (const h of [0.08, 0.4, 0.72, y]) S.box(0, h, 0, 0.34, 0.03, w, h === y ? WOOD : DARK, K.WOODZ); for (const s of [1, -1, 0]) S.box(-0.01, y / 2, s * (w / 2 - 0.015), 0.32, y, 0.03, DARK, K.WOOD); S.box(-0.16, y / 2, 0, 0.012, y - 0.1, w - 0.04, DARK, K.WOODZ);
  // Boxes, rolls of plans and books below.
  let e = 5; const r = () => (e = (e * 16807) % 2147483647) / 2147483647; for (const [h, top] of [[0.095, 0.27], [0.415, 0.27], [0.735, 0.24]]) for (const s of [0, 1]) { let z = s ? 0.03 : -w / 2 + 0.05; const end = z + w / 2 - 0.1; while (z < end - 0.05) { const k = r(), t = k < 0.62 ? 0.022 + r() * 0.03 : 0.12 + r() * 0.08; if (z + t > end) break; const H = k < 0.62 ? top * (0.62 + r() * 0.34) : top * (0.35 + r() * 0.4), c = [0x7a3b2e, 0x2f4f5e, 0x8a7a4a, 0x3f5a40, 0xb08a52, 0x5a3f5a, 0xcbb994][Math.floor(r() * 7)]; S.box(0.02, h + H / 2, z + t / 2, 0.24, H, t - 0.003, c, k < 0.62 ? K.PLAIN : K.WOODZ); z += t; } }
  S.at(0, 0, 0, 0);
  // A turned stand under each of the six, and its label.
  ['DUCK', 'HOT DOG', 'BASEBALL', 'QUEEN', 'UMBRELLA', 'LEFT BOOT'].forEach((t, k) => {
    const p = slot(k); S.cyl(p[0], p[2], SHELF.y + 0.015, SHELF.y + 0.03, 0.05, 0.043, 20, DARK, K.WOOD);
    const [c, e] = side(SHELF.i), n = 28, at = (a: number, r: number, o: number): P3 => [p[0] - e * Math.cos(a) * r - c * o, p[1] + LENS.y + Math.sin(a) * r, p[2] + c * Math.cos(a) * r - e * o]; for (let i = 0; i < n; i++) { const a = (i / n) * 2 * Math.PI, b = ((i + 1) / n) * 2 * Math.PI; S.beam(at(a, LENS.r, 0.012), at(b, LENS.r, 0.012), 0.009, BRASS, K.BRASS); } S.beam([p[0] - c * 0.012, p[1], p[2] - e * 0.012], at(-Math.PI / 2, LENS.r, 0.012), 0.012, BRASS, K.BRASS); S.beam(at(-Math.PI / 2, LENS.r + 0.002, 0.012), at(-Math.PI / 2, LENS.r + 0.025, 0.012), 0.02, BRASS, K.BRASS);
    const l = prints.paint(150, 40, (c, W, H) => { c.fillStyle = '#efe4c8'; c.fillRect(0, 0, W, H); c.strokeStyle = '#8a7447'; c.lineWidth = 2; c.strokeRect(3, 3, W - 6, H - 6); words(c, t, W / 2, H / 2, W * 0.86, H * 0.62, '#3a2a18', 700); }), u = (k - 2.5) * 0.3, q = SHELF.d + 0.172;
    prints.quad(l, pane(i, u - 0.055, SHELF.y - 0.014, q), pane(i, u + 0.055, SHELF.y - 0.014, q), pane(i, u + 0.055, SHELF.y + 0.014, q), pane(i, u - 0.055, SHELF.y + 0.014, q));
  });
}

function chair(S: Shape) {
  const { x, z, a } = CHAIR; S.at(x, 0, z, a); S.cyl(0, 0, 0.45, 0.485, 0.21, 0.22, 20, WOOD, K.WOOD); for (const [u, v] of [[0.15, 0.15], [0.15, -0.15], [-0.15, 0.15], [-0.15, -0.15]]) S.beam([u * 1.25, 0, v * 1.25], [u, 0.46, v], 0.034, DARK, K.WOOD); for (const v of [0.15, -0.15]) S.beam([0.17, 0.2, v * 1.1], [-0.17, 0.2, v * 1.1], 0.02, DARK, K.WOOD);
  const back: P3[] = [], arc: P3[] = []; for (let i = 0; i <= 10; i++) { const t = (i / 10) * Math.PI; back.push([-0.19 - Math.sin(t) * 0.08, 0.485 + Math.sin(t) ** 0.6 * 0.5, Math.cos(t) * 0.21]); } arc.push(...back); S.tube(arc, arc.map(() => 0.014), 8, WOOD, K.WOOD); for (const v of [-0.11, -0.037, 0.037, 0.11]) S.beam([-0.16, 0.48, v], [-0.255, 0.955 - Math.abs(v) * 0.55, v * 1.15], 0.014, WOOD, K.WOOD); S.at(0, 0, 0, 0);
}

export const WOOL = 0x4f6b57;
/** The cardigan over the back of the chair, in the frame of the chair. */
function knitted(): THREE.Object3D {
  const S = new Shape(), W = 9, sheet = (x: (u: number, v: number) => number, y0: number, y1: number, half: (v: number) => number, dir: number) => {
    const at = (i: number, j: number): P3 => { const u = (i / W) * 2 - 1, v = j / 7; return [x(u, v) + 0.008 * Math.sin(u * 9 + v * 4) * v, y1 + (y0 - y1) * v + 0.012 * Math.cos(u * 6) * v - 0.03 * u * u * (1 - v), u * half(v)]; };
    for (let j = 0; j < 7; j++) for (let i = 0; i < W; i++) { const q = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)]; if (dir > 0) S.quad(q[0], q[3], q[2], q[1], j > 5 ? 0x42594a : WOOL, K.KNIT); else S.quad(q[0], q[1], q[2], q[3], j > 5 ? 0x42594a : WOOL, K.KNIT); }
  };
  sheet((u, v) => -0.292 - 0.05 * v + 0.035 * u * u, 0.38, 1.0, (v) => 0.2 + 0.05 * v, -1); sheet((u, v) => -0.225 + 0.02 * v + 0.03 * u * u, 0.62, 1.0, (v) => 0.2 + 0.03 * v, 1);
  for (let i = 0; i < W; i++) { const u0 = (i / W) * 2 - 1, u1 = ((i + 1) / W) * 2 - 1, y = (u: number) => 1.0 - 0.03 * u * u, a = (u: number, x: number, h: number): P3 => [x + 0.035 * u * u, y(u) + h, u * 0.2]; S.quad(a(u0, -0.292, 0), a(u0, -0.258, 0.018), a(u1, -0.258, 0.018), a(u1, -0.292, 0), WOOL, K.KNIT, true); S.quad(a(u0, -0.258, 0.018), a(u0, -0.225, 0), a(u1, -0.225, 0), a(u1, -0.258, 0.018), WOOL, K.KNIT, true); }
  // Its sleeves hang down, one of them almost to the floor.
  for (const [s, l] of [[1, 0.5], [-1, 0.62]]) { S.tube([[-0.262, 0.965, s * 0.2], [-0.27, 0.86, s * 0.262], [-0.268, 0.7, s * 0.278], [-0.262, 1 - l, s * 0.272]], [[0.05, 0.034], [0.056, 0.036], [0.05, 0.032], [0.042, 0.028]], 10, WOOL, K.KNIT, true); S.tube([[-0.262, 1.002 - l, s * 0.272], [-0.262, 0.95 - l, s * 0.27]], [[0.038, 0.027], [0.036, 0.026]], 10, 0x42594a, K.KNIT, true); }
  for (let i = 0; i < 3; i++) S.ball(-0.198, 0.9 - i * 0.1, 0.03, 0.006, 0.011, 0.011, 8, 0xe9dcc0, K.GLOSS);
  return new THREE.Mesh(geometry(S.done()), furnish(true));
}

/** Steam over the mug: two soft ribbons. */
function vapour() {
  const g = new THREE.PlaneGeometry(0.09, 0.26, 1, 10).translate(0, 0.13, 0), m = cosy('steam', { both: true, clear: true, vHead: 'varying vec2 vUv;', vertex: 'vUv = uv; P.x += 0.018 * sin(uv.y * 7.0 - uTime * 1.5) * uv.y; vec3 e = normalize(vec3(viewMatrix[0][0], 0.0, viewMatrix[2][0])); P = e * P.x + vec3(0.0, P.y, 0.0);', fHead: 'varying vec2 vUv;', color: 'float x = (vUv.x - 0.5) * 2.0, w = vnoise(vec2(vUv.x * 5.0 + 3.0, vUv.y * 4.0 - uTime * 0.9)); alpha = smoothstep(0.75, 0.0, abs(x + 0.5 * (w - 0.5))) * smoothstep(0.0, 0.12, vUv.y) * (1.0 - vUv.y) * w * 0.55; c = vec3(1.0); glow = vec3(0.15);' });
  m.depthWrite = false; const o = new THREE.Mesh(g, m); o.renderOrder = 5; o.frustumCulled = false; return o;
}

/** A small clock on the desk. It is ten minutes slow. */
function clock() {
  const e = document.createElement('canvas'); e.width = e.height = 160; const face = new THREE.CanvasTexture(e); face.colorSpace = THREE.SRGBColorSpace;
  const p = pane(DESK.i, 0.05, DESK.y, 0.3), S = new Shape(); S.at(p[0], p[1], p[2], inward(DESK.i)); S.tube([[-0.035, 0.075, 0], [0.03, 0.075, 0]], [0.068, 0.068], 22, BRASS, K.BRASS); for (const s of [1, -1]) S.beam([0, 0.03, s * 0.03], [0, 0, s * 0.055], 0.014, BRASS, K.BRASS); S.ball(0, 0.152, 0, 0.012, 0.012, 0.012, 8, BRASS, K.BRASS);
  const hands = new THREE.Mesh(geometry(S.done()), furnish()), f = new THREE.Mesh(new THREE.CircleGeometry(0.06, 28), cosy('dial', { uniforms: { uMap: { value: face } }, vHead: 'varying vec2 vUv;', vertex: 'vUv = uv;', fHead: 'varying vec2 vUv;\nuniform sampler2D uMap;', color: 'c = texture(uMap, vUv).rgb; gloss = 0.3;' }));
  // The dial's own place is worked into its corners, so that the light falls on it where it is.
  f.geometry.rotateY(Math.PI / 2).translate(0.0315, 0.075, 0).rotateY(inward(DESK.i)).translate(p[0], p[1], p[2]); hands.add(f); return { hands, face };
}
export function setClock(t: THREE.CanvasTexture, hour: number) {
  const c = (t.image as HTMLCanvasElement).getContext('2d')!, a = (k: number, l: number, w: number) => { c.lineWidth = w; c.beginPath(); c.moveTo(80, 80); c.lineTo(80 + Math.sin(k * Math.PI * 2) * l, 80 - Math.cos(k * Math.PI * 2) * l); c.stroke(); };
  c.fillStyle = '#f6efdc'; c.fillRect(0, 0, 160, 160); c.fillStyle = '#2a2320'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `700 24px ${DISPLAY}`; for (let i = 1; i <= 12; i++) c.fillText(String(i), 80 + Math.sin((i / 6) * Math.PI) * 62, 82 - Math.cos((i / 6) * Math.PI) * 62); c.strokeStyle = '#2a2320'; c.lineCap = 'round'; a((hour / 12) % 1, 32, 6); a(hour % 1, 50, 4); t.needsUpdate = true;
}

/** The green lamp on its rail: foot at the origin, the shade hangs over the table toward -x. */
export const BULB: P3 = [-0.42, 0.62, 0];
export function lampShape(): THREE.Mesh {
  const S = new Shape(), g = 0x1f6b4a; S.box(0.0, 0.0, 0, 0.05, 0.05, 0.09, BRASS, K.BRASS); for (const z of [0.03, -0.03]) S.cyl(0, z, -0.045, -0.02, 0.014, 0.014, 10, BRASS, K.BRASS);
  const arm: P3[] = [[0, 0.02, 0], [0.03, 0.25, 0], [0.02, 0.52, 0], [-0.06, 0.7, 0], [-0.2, 0.77, 0], [-0.34, 0.75, 0], [-0.42, 0.69, 0]]; S.tube(arm, arm.map(() => 0.011), 10, BRASS, K.BRASS); S.ball(0.02, 0.5, 0, 0.018, 0.018, 0.018, 8, BRASS, K.BRASS);
  const [x, y] = BULB, n = 24, ring = [[0.03, 0.075], [0.06, 0.062], [0.105, 0.03], [0.135, -0.012]]; for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) { const p = (a: number, k: number): P3 => [x + Math.cos(a) * ring[k][0], y + ring[k][1], Math.sin(a) * ring[k][0]], a = (i / n) * Math.PI * 2, b = ((i + 1) / n) * Math.PI * 2; S.quad(p(a, j + 1), p(a, j), p(b, j), p(b, j + 1), g, K.GLOSS); const q = (a: number, k: number): P3 => [x + Math.cos(a) * (ring[k][0] - 0.004), y + ring[k][1] - 0.004, Math.sin(a) * (ring[k][0] - 0.004)]; S.quad(q(b, j + 1), q(b, j), q(a, j), q(a, j + 1), 0xfff0cf, K.GLOW); }
  S.cyl(x, 0, y + 0.07, y + 0.1, 0.03, 0.02, 12, BRASS, K.BRASS); S.ball(x, y + 0.01, 0, 0.028, 0.034, 0.028, 12, 0xfff3d6, K.GLOW); S.beam([x + 0.07, y + 0.02, 0.05], [x + 0.07, y - 0.09, 0.05], 0.003, BRASS, K.BRASS); S.ball(x + 0.07, y - 0.095, 0.05, 0.007, 0.007, 0.007, 6, BRASS, K.BRASS);
  return new THREE.Mesh(geometry(S.done()), furnish());
}
